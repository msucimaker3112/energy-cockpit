// Design contract only (EC-HEATING-CONTRACT-001, issue #253).
// No Home Assistant API, DOM, card registration, service calls or shared product code.
const asObject = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const isRef = v => typeof v === 'string' && /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(v);
const canon = u => ({l:'L', m3:'m³', 'm^3':'m³'}[u] || u);
const NUMERIC = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/;
const ENERGY=['Wh','kWh','MWh'];
const POWER=['W','kW','MW'];
const TEMP=['°C','°F','K'];
const role=(units,domains=['sensor'],negative=false)=>({units,domains,negative});
const ROLES = Object.freeze({
  temperature:role(TEMP,['sensor'],true),
  temperature_set:role(TEMP,['sensor','number','input_number'],true),
  power:role(POWER),
  power_set:role(POWER,['sensor','number','input_number']),
  energy:role(ENERGY),
  oil:role(['L']),
  gas:role(['m³',...ENERGY]),
  gas_tank_fuel:role(['m³','L','kg',...ENERGY]),
  oil_volume:role(['L']),
  gas_tank_volume:role(['m³','L','kg']),
  water_volume:role(['L','m³']),
  percent:role(['%']),
  height:role(['mm','cm','m']),
  switch_status:{domains:['switch','binary_sensor','input_boolean'],text:true,values:['on','off']},
  text_status:{domains:['sensor','select','input_select','binary_sensor','switch'],text:true},
});
const result=(status,entity=null,detail=null)=>({status,entity,value:null,unit:null,detail});
const numeric=v=>typeof v==='number' && Number.isFinite(v)?v:
  typeof v==='string' && NUMERIC.test(v) && Number.isFinite(Number(v))?Number(v):null;
function accepts(id,state,kind){
  const r=ROLES[kind];
  if(!r || !isRef(id) || !r.domains.includes(id.split('.')[0]))return false;
  return !!state && (r.text || r.units.includes(canon(state.attributes?.unit_of_measurement)));
}
export function readRole(ref,states,kind){
  if(ref===undefined || ref===null || ref==='') return result('unconfigured');
  if(!isRef(ref))return result('invalid',null,'entity_id');
  const s=states?.[ref], r=ROLES[kind];
  if(!r || !r.domains.includes(ref.split('.')[0]))return result('invalid',ref,'domain');
  if(!s)return result('missing',ref);
  if(s.state===null || s.state===undefined || ['unknown','unavailable',''].includes(s.state))return result('unavailable',ref);
  if(!accepts(ref,s,kind))return result('invalid',ref,'unit');
  if(r.text){
    if(typeof s.state!=='string'||!s.state.trim()||(r.values&&!r.values.includes(s.state)))return result('invalid',ref,'state');
    return {status:'valid',entity:ref,value:s.state,unit:null,detail:null};
  }
  const value=numeric(s.state);
  if(value===null||(!r.negative&&value<0)||(kind==='percent'&&value>100))return result('invalid',ref,'range_or_number');
  return {status:'valid',entity:ref,value,unit:canon(s.attributes.unit_of_measurement),detail:null};
}
const configured=v=>v!==undefined&&v!==null&&v!=='';
const valid=r=>r?.status==='valid';
const staticQuantity=(v,kind)=>{
  const o=asObject(v), q=numeric(o.value), r=ROLES[kind], unit=canon(o.unit);
  if(!r||!r.units.includes(unit)||q===null||q<=0)return result('invalid',null,'capacity_or_volume');
  return {status:'valid',entity:null,value:q,unit,detail:'configured'};
};
const quantity=(v,states,kind)=>typeof v==='string'?readRole(v,states,kind):configured(v)?staticQuantity(v,kind):result('unconfigured');
const POSITIVE=(r)=>valid(r)&&r.value>0;
const derived=(value,unit,detail)=>({status:'valid',entity:null,value,unit,detail});
const fields=(cfg,states,spec)=>Object.fromEntries(Object.entries(spec)
  .filter(([name])=>configured(cfg?.[name])).map(([name,kind])=>[name,readRole(cfg[name],states,kind)]));
const kinds=['oil','gas','heat_pump'];
const heatKind=cfg=>kinds.includes(cfg?.heat_source?.kind)?cfg.heat_source.kind:null;
const tankKind=cfg=>heatKind(cfg)==='oil'?'oil_volume':
  heatKind(cfg)==='gas'&&cfg.heat_source.supply==='tank'?'gas_tank_volume':null;
const fuelKind=cfg=>heatKind(cfg)==='oil'?'oil':heatKind(cfg)==='gas'?(tankKind(cfg)?'gas_tank_fuel':'gas'):null;
const list=v=>Array.isArray(v)?v: v && typeof v==='object'?
  Object.keys(v).filter(k=>/^(0|[1-9]\d*)$/.test(k)).sort((a,b)=>Number(a)-Number(b)).map(k=>v[k]):[];
const isVisible=o=>Object.keys(o).length>0;
const periods=['today','week','month','year','total'];
function series(cfg,states,kind){
  // Periods overlap. They are never added, and the total is not the period consumption.
  return Object.fromEntries(periods.filter(p=>configured(cfg?.[p])).map(p=>[p,readRole(cfg[p],states,kind)]));
}
function tankModel(cfg,states,kind){
  const t=asObject(cfg), out=fields(t,states,{level:'percent',content:kind,free:kind,height:'height'});
  if(configured(t.capacity))out.capacity=quantity(t.capacity,states,kind);
  if(valid(out.capacity)&&out.capacity.value<=0)out.capacity=result('invalid',out.capacity.entity,'capacity_or_volume');
  const c=out.content,f=out.free;
  // Same canonical native unit only. No mass/volume/energy conversion.
  if(!configured(t.capacity)&&valid(c)&&valid(f)&&c.unit===f.unit&&Number.isFinite(c.value+f.value)&&c.value+f.value>0){
    out.capacity=derived(c.value+f.value,c.unit,'content_plus_free');
  }
  const cap=out.capacity;
  let invalidRelation=false;
  if(valid(c)&&POSITIVE(cap)&&c.unit===cap.unit&&c.value>cap.value)invalidRelation=true;
  if(valid(f)&&POSITIVE(cap)&&f.unit===cap.unit&&f.value>cap.value)invalidRelation=true;
  if(valid(c)&&valid(f)&&POSITIVE(cap)&&c.unit===f.unit&&c.unit===cap.unit&&Math.abs(c.value+f.value-cap.value)>Math.max(.001,cap.value*.02))invalidRelation=true;
  // Prefer valid measured percentage; a configured but failed sensor is not silently overridden.
  if(!configured(t.level)&&valid(c)&&POSITIVE(cap)&&c.unit===cap.unit&&!invalidRelation){
    // Divide first to avoid overflow with huge finite quantities.
    out.level=derived(c.value/cap.value*100,'%','content_over_capacity');
  }
  // >2 percentage-point difference is a diagnostic proposal, not measurement correction.
  const comparable=valid(c)&&POSITIVE(cap)&&c.unit===cap.unit&&!invalidRelation;
  const conflict=valid(out.level)&&comparable&&Math.abs(out.level.value-c.value/cap.value*100)>2;
  return {values:out,warning:invalidRelation?'inconsistent_quantities':conflict?'inconsistent_level':null};
}
export function buildModel(config,states={}){
  const cfg=asObject(config), kind=heatKind(cfg), tk=tankKind(cfg), fk=fuelKind(cfg);
  const groups={};
  if(kind){
    const source=fields(cfg.heat_source,states,{generator_temperature:'temperature',electric_power:'power',status:'text_status'});
    if(isVisible(source))groups.heat_source={kind,values:source};
  }
  if(tk){
    const t=tankModel(cfg.tank,states,tk);
    if(isVisible(t.values))groups.tank=t;
  }
  const circuit=fields(cfg.heating_circuit,states,{supply_temperature:'temperature',return_temperature:'temperature',pump_status:'switch_status',pump_power:'power'});
  if(isVisible(circuit))groups.heating_circuit={values:circuit};
  const sourceConsumption=asObject(cfg.consumption), consumption={};
  if(fk){const f=series(sourceConsumption.fuel,states,fk);if(isVisible(f))consumption.fuel=f;}
  if(kind){
    for(const k of ['electricity','delivered_heat']){
      const s=series(sourceConsumption[k],states,'energy');if(isVisible(s))consumption[k]=s;
    }
  }
  if(isVisible(consumption))groups.consumption=consumption;
  const w=asObject(cfg.hot_water);
  const temps=list(w.temperatures).filter(t=>t&&configured(t.entity))
    .map(t=>({name:typeof t.name==='string'?t.name.trim():'',reading:readRole(t.entity,states,'temperature')}));
  const ww=fields(w,states,{set_temperature:'temperature_set',pump_status:'switch_status',pump_power:'power',pump_energy:'energy'});
  if(configured(w.volume))ww.volume=quantity(w.volume,states,'water_volume');
  if(valid(ww.volume)&&ww.volume.value<=0)ww.volume=result('invalid',ww.volume.entity,'capacity_or_volume');
  if(isVisible(ww)||temps.length)groups.hot_water={values:ww,temperatures:temps};
  const h=asObject(cfg.heater), heater=fields(h,states,{power:'power',set_power:'power_set',status:'text_status'});
  const heaterEnergy=series(h.energy,states,'energy');
  if(isVisible(heater)||isVisible(heaterEnergy))groups.heater={values:heater,energy:heaterEnergy};
  const pv=fields(cfg.pv,states,{generation:'power',surplus:'power',heater_pv_power:'power'});
  if(isVisible(pv))groups.pv={values:pv};
  // Explicit schematic associations only. No real heat/energy path is asserted.
  const links=asObject(cfg.links);
  const associations=[['tank','heat_source','fuel'],['heat_source','heating_circuit','heat'],
    ['heat_source','hot_water','hot_water'],['heater','hot_water','immersion'],['pv','heater','pv']];
  const edges=associations.filter(([a,b,k])=>groups[a]&&groups[b]&&links[k]===true)
    .map(([from,to,type])=>({from,to,type,active:false}));
  return {groups,edges};
}
const field=(path,kind)=>({path,kind,optional:true});
const periodFields=(prefix,kind)=>periods.map(p=>field(prefix+'.'+p,kind));
export function wizardPlan(config){
  const cfg=asObject(config), hk=heatKind(cfg), tk=tankKind(cfg), fk=fuelKind(cfg);
  const steps=[{id:'general',fields:[field('title','text'),field('theme','theme'),field('language','language')]},
    {id:'source',fields:[{...field('heat_source.kind','choice'),choices:['oil','gas','heat_pump',null]}]}];
  if(hk==='gas')steps[1].fields.push({...field('heat_source.supply','choice'),choices:['grid','tank']});
  if(hk){
    steps.push({id:'generator',fields:[field('heat_source.generator_temperature','temperature'),field('heat_source.electric_power','power'),field('heat_source.status','text_status')]});
  }
  if(tk)steps.push({id:'tank',fields:[field('tank.level','percent'),field('tank.content',tk),field('tank.free',tk),{...field('tank.capacity',tk),allowConstant:true},field('tank.height','height')]});
  steps.push({id:'heating_circuit',fields:[field('heating_circuit.supply_temperature','temperature'),field('heating_circuit.return_temperature','temperature'),field('heating_circuit.pump_status','switch_status'),field('heating_circuit.pump_power','power')]});
  if(hk)steps.push({id:'consumption',fields:[...(fk?periodFields('consumption.fuel',fk):[]),...periodFields('consumption.electricity','energy'),...periodFields('consumption.delivered_heat','energy')]});
  steps.push({id:'hot_water',fields:[{...field('hot_water.volume','water_volume'),allowConstant:true},
    {...field('hot_water.temperatures','temperature'),repeatable:true,labelEach:true},field('hot_water.set_temperature','temperature_set'),field('hot_water.pump_status','switch_status'),field('hot_water.pump_power','power'),field('hot_water.pump_energy','energy')]},
  {id:'heater',fields:[field('heater.power','power'),field('heater.set_power','power_set'),field('heater.status','text_status'),...periodFields('heater.energy','energy')]},
  {id:'pv',fields:[field('pv.generation','power'),field('pv.surplus','power'),field('pv.heater_pv_power','power')]},
  {id:'preview',fields:['fuel','heat','hot_water','immersion','pv'].map(k=>field('links.'+k,'boolean'))});
  return steps;
}
// No automatic binding, even for one match; return actual unit-compatible entities only.
// Temporarily unavailable entities remain selectable if registry attributes prove compatibility.
export function wizardCandidates(states,kind){
  return Object.entries(asObject(states)).filter(([id,s])=>accepts(id,s,kind)).map(([id])=>id).sort();
}
// Source change must not mutate or delete dormant groups, other cards' keys, or extensions.
export function changeSource(config,kind,supply){
  if(kind!==null&&!kinds.includes(kind))throw new Error('Unsupported source');
  if(supply!==undefined&&(kind!=='gas'||!['grid','tank'].includes(supply)))throw new Error('Unsupported supply');
  const copy=structuredClone(asObject(config));
  if(kind===null){delete copy.heat_source?.kind;return copy;}
  copy.heat_source={...asObject(copy.heat_source),kind};
  if(kind==='gas'&&supply!==undefined)copy.heat_source.supply=supply;
  return copy;
}
