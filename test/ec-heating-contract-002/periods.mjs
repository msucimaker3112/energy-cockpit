// Isolated proposal for one common period selector and read-only statistics.
// Native measurement units from matching Recorder metadata; no cross-unit totals.
// 'change' rows are already Recorder statistics, never inferred from raw state deltas.
import { readRole } from '../ec-heating-contract-001/contract.mjs';

const PERIODS = ['today','week','month','year'];
const BUCKET_MS = 300_000;
const finite = x => typeof x === 'number' && Number.isFinite(x);
const canon = unit => ({ l:'L', m3:'m³', 'm^3':'m³' }[unit] || unit);
const E = ['Wh','kWh','MWh'];
const UNITS = { oil:['L'], gas:['m³',...E], gas_tank_fuel:['m³','L','kg',...E], energy:E };
const timestamp = v => finite(v) ? v : typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(v) ? Date.parse(v) : NaN;
const result = (status, {value=null,unit=null,source=null,detail=null}={}) => ({status,value,unit,source,detail});

function civilKey(date, fmt) {
  const parts=Object.fromEntries(fmt.formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]));
  return Date.UTC(parts.year,parts.month-1,parts.day);
}

// Earliest instant of the requested civil day. Explicit IANA time zone, with DST;
// do not assume a day is always 24h. Binary search over the bounded UTC neighborhood.
function midnight(day,fmt) {
  let lo=day-36*3600_000, hi=day+36*3600_000;
  while(hi-lo>1) {
    const mid=Math.floor((lo+hi)/2);
    if(civilKey(mid,fmt)<day)lo=mid; else hi=mid;
  }
  if(civilKey(hi,fmt)!==day)throw new RangeError('civil day skipped');
  return hi;
}
export function periodWindow(period, nowMs, zone) {
  if(!PERIODS.includes(period)||!finite(nowMs)||typeof zone!=='string'||!zone)throw new RangeError('period/time/zone');
  const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,calendar:'gregory',year:'numeric',month:'2-digit',day:'2-digit'});
  let day=civilKey(nowMs,fmt), date=new Date(day);
  if(period==='week')day-=((date.getUTCDay()+6)%7)*86400_000; // ISO Monday
  if(period==='month')day=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1);
  if(period==='year')day=Date.UTC(date.getUTCFullYear(),0,1);
  const start=midnight(day,fmt);
  const end=Math.floor(nowMs/BUCKET_MS)*BUCKET_MS;
  if(start%BUCKET_MS!==0)throw new RangeError('non-aligned calendar boundary');
  return {period,zone,start,end:Math.max(start,end),asOf:nowMs,bucketMs:BUCKET_MS};
}

// Strict proposal: use same-unit, gap-free complete 5-minute Recorder change
// buckets only, with explicitly verified total_increasing counter metadata.
// An incomplete window is not shown as a complete period. No reset inference.
export function sumRecorderChanges(window, rows, meta, kind) {
  const unit=canon(meta?.unit);
  if(!UNITS[kind]?.includes(unit)||meta?.stateClass!=='total_increasing'||meta?.hasSum!==true)
    return result('invalid',{detail:'counter_metadata'});
  if(!window||!finite(window.start)||!finite(window.end)||window.end<window.start||
    window.bucketMs!==BUCKET_MS||window.start%BUCKET_MS||window.end%BUCKET_MS)
    return result('invalid',{detail:'window'});
  if(!Array.isArray(rows)||window.start===window.end||!rows.length)
    return result('missing',{unit,detail:'no_complete_buckets'});
  const selected=new Map();
  for(const row of rows){
    const start=timestamp(row?.start), end=timestamp(row?.end);
    if(!finite(start)||!finite(end))return result('invalid',{unit,detail:'timestamp'});
    if(end<=window.start||start>=window.end)continue; // unrelated older/newer rows
    if(start<window.start||end>window.end||start%BUCKET_MS||end-start!==BUCKET_MS||
       selected.has(start)||!finite(row.change)||row.change<0)
      return result('invalid',{unit,detail:'bucket_or_change'});
    selected.set(start,row.change);
  }
  if(selected.size!==(window.end-window.start)/BUCKET_MS)
    return result('incomplete',{unit,detail:'gap'});
  let value=0;
  // Deterministic order; zero is a legitimate measured value.
  for(let t=window.start;t<window.end;t+=BUCKET_MS){
    if(!selected.has(t))return result('incomplete',{unit,detail:'gap'});
    value+=selected.get(t);
    if(!finite(value))return result('invalid',{unit,detail:'overflow'});
  }
  return result('valid',{value,unit,source:'recorder_change',detail:'complete_buckets'});
}

// For a selected calendar period, a configured direct period sensor remains
// authoritative even if invalid/unavailable. Never silently substitute total,
// another period, or a differently measured source.
export function selectedConsumption({config,states,kind,window,history}) {
  if(!PERIODS.includes(window?.period)||!UNITS[kind])return result('invalid',{detail:'period_or_role'});
  const ref=config?.[window.period];
  if(ref!==undefined&&ref!==null&&ref!==''){
    const r=readRole(ref,states,kind);
    return result(r.status,{value:r.value,unit:r.unit,source:'period_sensor',detail:r.detail});
  }
  const id=config?.total;
  if(typeof id!=='string'||!/^sensor\.[a-z0-9_]+$/.test(id))return result('unconfigured');
  // Counter and metadata must explicitly describe the same configured source.
  if(history?.statisticId!==id||!history.meta)return result('missing',{detail:'no_verified_statistics'});
  return sumRecorderChanges(window,history.rows,history.meta,kind);
}
