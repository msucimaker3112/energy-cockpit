/* AC/DC-Leistungsmodell (#145), getrennt von Darstellung und historischen Zählern. */
WD.flowHybrid = (() => {
  const owns = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const object = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
  const entity = (id) => typeof id === 'string' && /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id);
  const provided = (v) => v !== undefined && v !== null && v !== '';
  const yes = (v) => v === true || String(v).toLowerCase() === 'true';
  const roles = ['pv', 'pv2', 'grid', 'battery', 'home', 'ac', 'dc', 'mppt'];
  const IDLE_NOISE_W = 10;
  const missing = (status = 'unconfigured') => ({ valueW: null, status, timing: 'unverified', times: [] });
  const result = (valueW, status, timing, times) => ({ valueW: valueW === 0 ? 0 : valueW, status, timing, times });

  // Ohne inverter-Block wird weder die Alt-Konfiguration verändert noch Hybrid aktiviert.
  function normalize(config, view = 'normal') {
    if (!object(config) || !owns(config, 'inverter')) return { mode: 'standard' };
    const inv = config.inverter;
    if (!object(inv) || !entity(inv.entity)) return { mode: 'invalid', issues: ['inverter.entity'] };
    const grid = inv.grid === undefined ? 'home' : inv.grid;
    if (!['home', 'inverter'].includes(grid)) return { mode: 'invalid', issues: ['inverter.grid'] };
    if (grid !== 'home' || view !== 'normal' || yes(config.compact) || ['immer', 'info'].includes(config.compact)) {
      return { mode: 'unsupported', issues: [grid !== 'home' ? 'inverter.grid' : 'view'] };
    }
    const extra = Array.isArray(config.batteries) ? config.batteries : object(config.batteries) ? Object.values(config.batteries) : [];
    if (yes(config.pv_to_battery) || config.pv_to_battery === 'direkt' ||
        Number(config.pv2?.to_battery) >= 1 || yes(config.pv2?.add_to_home) ||
        config.grid2?.entity || extra.some(b => b?.power || b?.power_charge || b?.power_discharge || b?.soc) ||
        yes(config.battery?.behind_meter)) {
      return { mode: 'unsupported', issues: ['legacy_topology'] };
    }
    const calculated = inv.calculated === undefined ? [] : inv.calculated;
    if (!Array.isArray(calculated) || calculated.some(k => !roles.includes(k))) {
      return { mode: 'invalid', issues: ['inverter.calculated'] };
    }
    const bank = normalizeBatteryBank(config.battery);
    if (bank.mode === 'invalid') return {mode:'invalid',issues:bank.issues};
    // Ein vorhandener Hybrid-Gesamtspeicher behält seine Kennzeichnung.
    if (bank.mode === 'bank' && calculated.includes('battery')) bank.bank.powerCalculated = true;
    const issues = [], sensors = {}, pvRoles = [];
    // Je Rolle entweder ein Netto-Leistungssensor oder (Netz/Speicher) zwei Richtungssensoren.
    const add = (role, id, invert, nonnegative, split = null) => {
      if (id === undefined || id === null || id === '') {
        if (!split) return;
      } else if (!entity(id)) { issues.push(role + '.entity'); return; }
      if (split && split.some(v => v !== null && !entity(v))) { issues.push(role + '.split'); return; }
      sensors[role] = { id: id || null, invert: yes(invert), nonnegative, calculated: calculated.includes(role), split };
    };
    for (const role of ['pv', 'pv2']) {
      const o = config[role];
      if (o === undefined || o === null) continue;
      if (!object(o)) { issues.push(role); continue; }
      const coupling = o.coupling === undefined ? 'ac' : o.coupling;
      if (!['ac', 'dc'].includes(coupling)) { issues.push(role + '.coupling'); continue; }
      if (!provided(o.entity) && coupling === 'ac') continue;
      pvRoles.push({ role, coupling });
      add(role, o.entity, o.invert, true);
    }
    const dc = pvRoles.filter(p => p.coupling === 'dc');
    // In Beta 1 gehört der gemeinsame MPPT-Ausgang zu höchstens einer DC-PV-Rolle.
    if (dc.length > 1) return { mode: 'unsupported', issues: ['multiple_dc_pv'] };
    if (inv.mppt_entity && dc.length !== 1) issues.push('mppt_without_dc_pv');
    if (dc.length && !sensors[dc[0].role] && !inv.mppt_entity) issues.push('dc_pv_without_sensor');
    add('ac', inv.entity, inv.invert, false);
    add('dc', inv.dc_entity, inv.dc_invert, false);
    add('mppt', inv.mppt_entity, inv.mppt_invert, true);
    const addNet = (role, o, primary, positive, negative) => {
      if (!o) return;
      if (!object(o)) { issues.push(role); return; }
      if (o[primary] !== undefined && o[primary] !== null && o[primary] !== '') add(role, o[primary], o.invert, false);
      else if (o[positive] || o[negative]) add(role, null, o.invert, false, [o[positive] || null, o[negative] || null]);
    };
    addNet('grid', config.grid, 'entity', 'power_import', 'power_export');
    addNet('battery', config.battery, 'power', 'power_charge', 'power_discharge');
    add('home', config.home?.entity, false, true);
    const ids = new Set();
    for (const [role, s] of Object.entries(sensors)) {
      for (const id of (s.split || [s.id]).filter(Boolean)) {
        if (ids.has(id)) issues.push('duplicate_entity:' + role);
        ids.add(id);
      }
    }
    if (bank.mode === 'bank') {
      // Kein Modulanschluss darf gleichzeitig eine andere elektrische Rolle darstellen.
      for (const module of bank.modules) for (const id of module.power ? [module.power] : [module.charge,module.discharge].filter(Boolean)) {
        if (ids.has(id)) issues.push('duplicate_entity:battery.modules.'+module.index);
        ids.add(id);
      }
      bank.dependencies.forEach(id=>ids.add(id));
    }
    if (issues.length) return { mode: 'invalid', issues };
    return { mode: 'hybrid', sensors, pvRoles, grid, dependencies: Array.from(ids), ...(bank.mode==='bank'?{bank}:{}) };
  }

  // Zeitangaben müssen vom Aufrufer ausdrücklich als vertrauenswürdige Messzeiten übergeben werden.
  // last_changed / last_updated belegen keine synchrone physikalische Messung.
  function read(states, id, invert, nonnegative, calculated, policy) {
    if (!id) return missing();
    const s = states && owns(states, id) ? states[id] : null;
    if (!object(s)) return missing('unavailable');
    const raw = s.state;
    if (raw === null || raw === undefined || (typeof raw === 'string' && ['', 'unknown', 'unavailable'].includes(raw.trim()))) return missing('unavailable');
    if (s.entity_id !== undefined && s.entity_id !== id) return missing('invalid');
    if (typeof raw !== 'number' && !(typeof raw === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()))) return missing('invalid');
    const a = s.attributes || {};
    const unit = String(a.unit_of_measurement ?? '').trim() || 'W';
    const factors = { W: 1, w: 1, kW: 1000, kw: 1000, MW: 1e6 };
    const factor = factors[unit];
    if (!owns(factors, unit) || (a.device_class && a.device_class !== 'power')) return missing('invalid');
    let value = Number(raw) * factor * (invert ? -1 : 1);
    if (!Number.isFinite(value)) return missing('invalid');
    // Kleine negative Ruhesensorwerte entstehen durch Messrauschen; echte negative PV-/MPPT-/Hauswerte bleiben ungültig.
    if (nonnegative && value < 0) {
      if (value > -IDLE_NOISE_W) value = 0;
      else return missing('invalid');
    }
    const t = policy.sampleTimes && owns(policy.sampleTimes, id) ? policy.sampleTimes[id] : null;
    const timed = Number.isFinite(t) && t >= 0 && Number.isFinite(policy.nowMs);
    if (timed && t > policy.nowMs) return missing('future_time');
    if (timed && Number.isFinite(policy.maxAgeMs) && policy.nowMs - t > policy.maxAgeMs) return missing('stale');
    return result(value, calculated ? 'calculated' : 'measured', timed ? 'timed' : 'unverified', timed ? [t] : []);
  }

  function combine(parts, fn, policy) {
    if (parts.some(p => p.valueW === null)) return missing('incomplete');
    const times = parts.flatMap(p => p.times);
    const skew = times.length > 1 ? Math.max(...times) - Math.min(...times) : 0;
    if (Number.isFinite(policy.maxSkewMs) && skew > policy.maxSkewMs) return missing('time_mismatch');
    const value = fn(parts.map(p => p.valueW));
    if (!Number.isFinite(value)) return missing('invalid');
    const coherent = parts.every(p => p.timing !== 'unverified') && (skew === 0 || Number.isFinite(policy.maxSkewMs));
    return result(value, 'calculated', coherent ? 'coherent' : 'unverified', times);
  }
  function sum(parts, policy) {
    return parts.length === 0 ? result(0, 'absent', 'not-applicable', []) :
      parts.length === 1 ? parts[0] : combine(parts, v => v.reduce((a, b) => a + b, 0), policy);
  }
  function line(p, positive, negative) {
    return { valueW: p.valueW === null ? null : Math.abs(p.valueW),
      status: p.status, timing: p.timing,
      direction: p.valueW === null ? 'unknown' : p.valueW === 0 ? 'idle' : p.valueW > 0 ? positive : negative };
  }

  function calculate(normalized, states, policy = {}) {
    if (normalized.mode !== 'hybrid') return { mode: normalized.mode, model: null };
    const { sensors, pvRoles } = normalized;
    const m = Object.fromEntries(roles.map(role => {
      const s = sensors[role];
      if (!s) return [role, missing()];
      if (!s.split) return [role, read(states, s.id, s.invert, s.nonnegative, s.calculated, policy)];
      // Ein nicht eingetragener Richtungssensor ist keine nachgewiesene Null.
      const parts = s.split.map(id => read(states, id, false, true, s.calculated, policy));
      return [role, combine(parts, ([p, n]) => (p - n) * (s.invert ? -1 : 1), policy)];
    }));
    const batteryBank = normalized.bank ? calculateBatteryBank(normalized.bank,states,policy).model : null;
    if (batteryBank) m.battery = batteryBank.power;
    const acPv = sum(pvRoles.filter(p => p.coupling === 'ac').map(p => m[p.role]), policy);
    const dcRole = pvRoles.find(p => p.coupling === 'dc');
    const q = dcRole ? m[dcRole.role] : missing();
    const mppt = m.mppt;
    // Eingang und Ausgang desselben MPPT sind keine zusätzlichen Erzeuger.
    // Bei zwei Messwerten hat der Eingang Vorrang; ein gemessener Ausgang hat Vorrang vor geschätztem Eingang.
    const useInput = q.valueW !== null && (q.status === 'measured' || mppt.valueW === null || mppt.status !== 'measured');
    const dcGeneration = dcRole ? (useInput || (mppt.status === 'unconfigured' && q.status !== 'unconfigured') ? q : mppt) : missing();
    const dcMeasurement = dcGeneration.valueW === null ? null : useInput ? 'pv-input' : 'mppt-output';
    const pvCombined = sum([
      ...pvRoles.filter(p => p.coupling === 'ac').map(p => m[p.role]),
      ...(dcRole ? [dcGeneration] : [])
    ], policy);

    // AC-Hausbilanz: die DC-PV und Batterieleistung werden hier ausdrücklich nicht addiert.
    let houseCalculated = combine([acPv, m.grid, m.ac], ([s, g, a]) => s + g + a, policy);
    if (houseCalculated.valueW !== null && houseCalculated.valueW < 0) houseCalculated = missing('implausible');
    const home = m.home.valueW !== null && (m.home.status === 'measured' || houseCalculated.valueW === null) ? m.home : houseCalculated;
    const mpptDifference = combine([q, mppt], ([input, output]) => input - output, policy);
    const inverterDifference = combine([m.dc, m.ac], ([d, a]) => d - a, policy);
    const dcResidual = combine([mppt, m.dc, m.battery], ([p, d, b]) => p - d - b, policy);
    // Differenzen sind Diagnosen; ohne belegte Messgrenzen keine Verlust- oder Herkunftsaussage.
    return { mode: 'hybrid', model: { measurements: m, acPv, dcGeneration, dcMeasurement, pvCombined,
      home, houseCalculated, mpptDifference, inverterDifference, dcResidual,
      ...(batteryBank?{batteryBank}:{}),
      sourceAttribution: missing('not_proven'), verifiedInverterLoss: missing('not_proven'),
      lines: {
        grid: line(m.grid, 'grid-to-ac', 'ac-to-grid'),
        mppt: line(mppt, 'pv-to-dc', 'invalid'),
        battery: line(m.battery, 'dc-to-battery', 'battery-to-dc'),
        inverterAc: line(m.ac, 'inverter-to-ac', 'ac-to-inverter'),
        inverterDc: line(m.dc, 'dc-to-inverter', 'inverter-to-dc')
      }
    } };
  }

  // Gemeinsame DC-Batteriebank. batteries (unabhaengige Speicher) bleibt unveraendert.
  const list = v => Array.isArray(v) ? v : object(v) && Object.keys(v).every(k => /^\d+$/.test(k))
    ? Object.keys(v).sort((a,b) => Number(a)-Number(b)).map(k => v[k]) : null;
  const has = (v) => v !== undefined && v !== null && v !== '';
  const auxKeys = ['temp', 'daily_charge', 'daily_discharge', 'reserve_soc', 'max_soc'];
  const extraEntity = x => typeof x==='string'?x:object(x)?x.entity:null;
  const positiveCapacity = v => {
    if (!has(v) || (typeof v !== 'number' && typeof v !== 'string')) return null;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  function normalizeBatteryBank(battery) {
    if (!object(battery) || !has(battery.modules)) return { mode: 'inactive' };
    const rawModules=battery.modules;
    if (!Array.isArray(rawModules) && !object(rawModules)) return {mode:'invalid',issues:['battery.modules']};
    // Formularobjekte koennen Luecken haben. Die Originalnummer bleibt Teil der Modulidentitaet.
    const keys=Object.keys(rawModules);
    if (!keys.every(k=>/^(0|[1-9]\d*)$/.test(k)&&Number.isSafeInteger(Number(k))))
      return {mode:'invalid',issues:['battery.modules']};
    const entries=keys.sort((a,b)=>Number(a)-Number(b)).map(k=>[Number(k),rawModules[k]]);
    const issues = [], dependencies = new Set(), powerIds = new Set();
    function sensor(id, key) {
      if (!has(id)) return null;
      if (!entity(id)) { issues.push(key); return null; }
      dependencies.add(id); return id;
    }
    // Zellsensoren sind reine Zusatzmesswerte. Die numerische Position ist die Zellnummer.
    function cells(raw, key) {
      if (!has(raw)) return [];
      if (!Array.isArray(raw) && !object(raw)) { issues.push(key); return []; }
      const keys=Object.keys(raw);
      if (!keys.every(k=>/^(0|[1-9]\d*)$/.test(k)&&Number.isSafeInteger(Number(k)+1))) { issues.push(key); return []; }
      const out=[], seen=new Set();
      for(const k of keys.sort((a,b)=>Number(a)-Number(b))){
        const value=raw[k], id=object(value)?value.entity:value;
        if(!has(id))continue;
        if(seen.has(id)){issues.push(key+'.duplicate_cell');continue;}
        const e=sensor(id,key+'.'+k);if(e){seen.add(e);out.push({index:Number(k),entity:e});}
      }
      return out;
    }
    function item(raw, key, isModule=false) {
      const o = object(raw) ? raw : {};
      const power = sensor(o.power,key+'.power');
      const charge = sensor(o.power_charge,key+'.power_charge');
      const discharge = sensor(o.power_discharge,key+'.power_discharge');
      const soc = sensor(o.soc,key+'.soc');
      const powerInputs = power ? [power] : [charge,discharge].filter(Boolean);
      for (const id of powerInputs) {
        if (powerIds.has(id)) issues.push(key+'.duplicate_power');
        powerIds.add(id);
      }
      const capacity = positiveCapacity(o.capacity_kwh);
      if (has(o.capacity_kwh) && capacity === null) issues.push(key+'.capacity_kwh');
      const auxiliary = {};
      for (const field of auxKeys) {
        const id = sensor(o[field],key+'.'+field);
        if(id) auxiliary[field] = id;
      }
      let alarm=null;
      if (has(o.alarm)) {
        const a=object(o.alarm)?o.alarm.entity:o.alarm;
        const id=sensor(a,key+'.alarm');
        if (id) alarm=object(o.alarm)?{...o.alarm,entity:id}:id;
      }
      const ex = has(o.extra) ? list(o.extra) : [];
      if (ex === null) issues.push(key+'.extra');
      const extra = [];
      for (const x of ex || []) {
        const a=extraEntity(x);
        if (!has(a)) continue;
        const id = sensor(a,key+'.extra.entity');
        if (id) extra.push(object(x)?{...x,entity:id}:{entity:id});
      }
      const cellVoltages=isModule?cells(o.cell_voltages,key+'.cell_voltages'):[];
      return {name:typeof o.name==='string'?o.name:'',power,charge,discharge,soc,capacity,
        invert:yes(o.invert),calculated:yes(o.calculated),auxiliary,extra,alarm,...(cellVoltages.length?{cellVoltages}:{}),
        presentation:Object.fromEntries(['icon','tap','reserve_pct','max_pct','soc_display'].filter(f=>has(o[f])).map(f=>[f,o[f]]))};
    }
    const bank = item(battery,'battery');
    const modules = [];
    for (const [i,o] of entries) {
      if (o===null || o===undefined || o==='') continue;
      if (!object(o)) { issues.push('battery.modules.'+i); continue; }
      // Leere Editor-Slots (auch mit nur Name/Kapazitaet) erzeugen keine Kachel.
      const active = ['power','power_charge','power_discharge','soc',...auxKeys].some(k=>has(o[k])) ||
        has(object(o.alarm)?o.alarm.entity:o.alarm) ||
        (list(o.extra)||[]).some(x=>has(extraEntity(x)));
      if (!active && !has(o.extra) && !has(o.cell_voltages)) continue;
      const module=item(o,'battery.modules.'+i,true);
      if (active || module.cellVoltages?.length) modules.push({...module,index:i});
    }
    if (issues.length) return {mode:'invalid',issues};
    if (!modules.length) return {mode:'inactive'};
    return {mode:'bank',bank,modules,dependencies:Array.from(dependencies)};
  }
  function calculateBatteryBank(normalized, states, policy={}) {
    if (normalized.mode!=='bank') return {mode:normalized.mode,model:null};
    const reading = (id,invert,nonnegative,calculated) => read(states,id,invert,nonnegative,calculated,policy);
    function power(o) {
      if (o.power) return reading(o.power,o.invert,false,o.calculated||o.powerCalculated);
      if (!o.charge&&!o.discharge) return missing();
      return combine([reading(o.charge,false,true,o.calculated),reading(o.discharge,false,true,o.calculated)],
        ([c,d])=>(c-d)*(o.invert?-1:1),policy);
    }
    function soc(o) {
      if(!o.soc) return missing();
      const raw=states&&owns(states,o.soc)?states[o.soc]:null;
      if(!object(raw)) return missing('unavailable');
      if (raw.entity_id!==undefined&&raw.entity_id!==o.soc) return missing('invalid');
      const a=raw.attributes||{};
      if (String(a.unit_of_measurement??'%').trim()!=='%' || (a.device_class&&a.device_class!=='battery'))
        return missing('invalid');
      // Gemeinsame numerische und Zeitpruefung; keine Umrechnung von Prozent in Watt.
      const adapted={...raw,attributes:{unit_of_measurement:'W',device_class:'power'}};
      const value=read({[o.soc]:adapted},o.soc,false,false,o.calculated,policy);
      return value.valueW!==null&&(value.valueW<0||value.valueW>100)?missing('invalid'):value;
    }
    function measure(o) {
      const out={...o,powerReading:power(o),socReading:soc(o)};
      if(o.cellVoltages?.length){
        const values=o.cellVoltages.map(c=>{
          const s=states&&owns(states,c.entity)?states[c.entity]:null, a=s?.attributes||{}, raw=s?.state;
          const unit=String(a.unit_of_measurement??'').trim();
          // Nur Spannungsmessungen mit eindeutiger Einheit verwenden (keine Leistungswerte).
          const valid=(typeof raw==='number'||typeof raw==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim())) &&
            (!s?.entity_id||s.entity_id===c.entity)&&(!a.device_class||a.device_class==='voltage')&&['V','mV'].includes(unit);
          const n=valid?Number(raw)/(unit==='mV'?1000:1):NaN;
          return {...c,valueV:Number.isFinite(n)&&n>=0?n:null};
        });
        const known=values.filter(c=>c.valueV!==null);
        const complete=known.length===values.length&&known.length>=2;
        const low=complete?Math.min(...known.map(c=>c.valueV)):null,high=complete?Math.max(...known.map(c=>c.valueV)):null;
        out.cells={values,validCount:known.length,deltaMv:complete?(high-low)*1000:null,
          lowest:complete?known.filter(c=>c.valueV===low).map(c=>c.index):[],
          highest:complete?known.filter(c=>c.valueV===high).map(c=>c.index):[]};
      }
      return out;
    }
    const bank=measure(normalized.bank), modules=normalized.modules.map(measure);
    const allPower=modules.map(m=>m.powerReading);
    const sumPower=modules.some(m=>m.power||m.charge||m.discharge)?combine(allPower,v=>v.reduce((a,b)=>a+b,0),policy):missing();
    const caps=modules.map(m=>m.capacity);
    const capSum=caps.every(c=>c!==null)?caps.reduce((a,b)=>a+b,0):null;
    const distinctSoc=new Set(modules.map(m=>m.soc)).size===modules.length;
    const weightedSoc=!modules.some(m=>m.soc)?missing():capSum!==null&&Number.isFinite(capSum)&&distinctSoc?
      combine(modules.map(m=>m.socReading),v=>v.reduce((a,b,i)=>a+b*caps[i],0)/capSum,policy):missing('incomplete');
    // Ein gueltiger Gesamtwert (auch 0) geht vor. Die Modulleistung wird nie hinzuaddiert.
    const prefer=(total,fallback)=>total.valueW!==null?total:
      fallback.valueW!==null?fallback:total.status==='unconfigured'?fallback:total;
    const totalPower=prefer(bank.powerReading,sumPower), totalSoc=prefer(bank.socReading,weightedSoc);
    // Prozent ist eine eigene Groesse im Ausgabevertrag.
    const percent=p=>({valuePct:p.valueW,status:p.status,timing:p.timing,times:p.times});
    return {mode:'bank',model:{power:totalPower,soc:percent(totalSoc),
      capacity:bank.capacity??(Number.isFinite(capSum)?capSum:null),modules:modules.map(m=>({...m,socReading:percent(m.socReading)})),
      aggregatePower:bank.powerReading,aggregateSoc:percent(bank.socReading),
      modulePower:sumPower,moduleSoc:percent(weightedSoc)}};
  }
  return { normalize, calculate, normalizeBatteryBank, calculateBatteryBank };
})();
