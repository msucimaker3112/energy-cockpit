import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readRole,buildModel,wizardPlan,wizardCandidates,changeSource} from './contract.mjs';
const ent=(state,unit)=>({state,attributes:unit===undefined?{}:{unit_of_measurement:unit}});
const S={
 'sensor.demo_level':ent('40.5','%'),'sensor.demo_content':ent('1215','L'),'sensor.demo_free':ent('1785','L'),
 'sensor.demo_capacity':ent('3000','L'),'sensor.demo_gas_volume':ent('20','m³'),'sensor.demo_gas_mass':ent('12','kg'),
 'sensor.demo_oil_today':ent('0','L'),'sensor.demo_oil_week':ent('37','L'),'sensor.demo_oil_total':ent('639','L'),
 'sensor.demo_gas_today':ent('2.3','m3'),'sensor.demo_gas_kwh':ent('12','kWh'),
 'sensor.demo_energy':ent('3.2','kWh'),'sensor.demo_thermal':ent('8.0','kWh'),
 'sensor.demo_temp':ent('44.12','°C'),'sensor.demo_cold':ent('-5','°C'),'sensor.demo_return':ent('27.5','°C'),
 'sensor.demo_t1':ent('44.4','°C'),'sensor.demo_t2':ent('55.3','°C'),'sensor.demo_status':ent('Standby'),
 'sensor.demo_power':ent('0','W'),'sensor.demo_pv':ent('2.058','kW'),'sensor.demo_surplus':ent('500','W'),
 'sensor.demo_heater_pv':ent('100','W'),'input_number.demo_set':ent('70','°C'),'input_number.demo_watt':ent('0','W'),
 'switch.demo_pump':ent('off'),'sensor.demo_wrong':ent('45','kWh'),'sensor.demo_unknown':ent('unavailable','°C'),
 'sensor.demo_missing_unit':ent('5'),'sensor.demo_over':ent('101','%'),'sensor.demo_negative':ent('-1','L'),
 'sensor.demo_cap_zero':ent('0','L'),'sensor.demo_infinite':ent('Infinity','W')
};
const src=(kind='oil',supply)=>({heat_source:{kind,...(supply?{supply}:{})}});
const tank=(extra={})=>({...src(),tank:{...extra}});
const group=(cfg,key,states=S)=>buildModel(cfg,states).groups[key];
const wizardIds=c=>wizardPlan(c).map(s=>s.id);
const wizFields=(c,id)=>wizardPlan(c).find(s=>s.id===id)?.fields??[];
const cases=[
 ['minimal config: no empty groups/edges',()=>assert.deepEqual(buildModel({},S),{groups:{},edges:[]})],
 ['source kind alone is not an empty tile',()=>assert.deepEqual(buildModel(src(),S),{groups:{},edges:[]})],
 ['source and heating circuit temperatures separate, not swapped',()=>{const g=buildModel({heat_source:{kind:'oil',generator_temperature:'sensor.demo_temp'},heating_circuit:{supply_temperature:'sensor.demo_cold',return_temperature:'sensor.demo_return'}},S).groups;assert.equal(g.heat_source.values.generator_temperature.value,44.12);assert.equal(g.heating_circuit.values.supply_temperature.value,-5);assert.equal(g.heating_circuit.values.return_temperature.value,27.5);assert.equal(g.heating_circuit.values.pump_power,undefined)}],
 ['valid zero remains zero',()=>assert.equal(readRole('sensor.demo_oil_today',S,'oil').value,0)],
 ['negative temperatures stay valid',()=>assert.equal(readRole('sensor.demo_cold',S,'temperature').value,-5)],
 ['unconfigured separate from missing',()=>{assert.equal(readRole('',S,'oil').status,'unconfigured');assert.equal(readRole('sensor.no_such',S,'oil').status,'missing')}],
 ['unknown and unavailable never zero',()=>{for(const state of ['unknown','unavailable','']){const r=readRole('sensor.x',{'sensor.x':ent(state,'L')},'oil');assert.equal(r.status,'unavailable');assert.equal(r.value,null)}}],
 ['noncanonical numeric string rejected',()=>{for(const state of [' ','2,5','3 L','NaN','Infinity','0x10','2.3.4',true])assert.equal(readRole('sensor.x',{'sensor.x':ent(state,'L')},'oil').status,'invalid')}],
 ['missing and incompatible units rejected',()=>{for(const id of ['sensor.demo_missing_unit','sensor.demo_wrong'])assert.equal(readRole(id,S,'oil').status,'invalid')}],
 ['wrong domain does not masquerade as measurement',()=>assert.equal(readRole('input_number.demo_set',S,'temperature').status,'invalid')],
 ['negative consumption and infinite power rejected',()=>{assert.equal(readRole('sensor.demo_negative',S,'oil').status,'invalid');assert.equal(readRole('sensor.demo_infinite',S,'power').status,'invalid')}],
 ['percent limits incl legitimate zero and hundred',()=>{for(const n of [0,100,-1,101])assert.equal(readRole('sensor.x',{'sensor.x':ent(n,'%')},'percent').status,n>=0&&n<=100?'valid':'invalid')}],
 ['oil with no sensor config hides tank',()=>assert.equal(group(src(),'tank'),undefined)],
 ['measured tank percentage wins',()=>{const t=group(tank({level:'sensor.demo_level',content:'sensor.demo_content',free:'sensor.demo_free'}),'tank');assert.equal(t.values.level.value,40.5);assert.equal(t.values.level.entity,'sensor.demo_level');assert.equal(t.values.capacity.value,3000)}],
 ['compute level with content plus free only',()=>{const t=group(tank({content:'sensor.demo_content',free:'sensor.demo_free'}),'tank');assert.equal(t.values.level.value,40.5);assert.equal(t.values.level.detail,'content_over_capacity');assert.equal(t.values.capacity.detail,'content_plus_free')}],
 ['explicit capacity constant',()=>assert.equal(group(tank({content:'sensor.demo_content',capacity:{value:3000,unit:'L'}}),'tank').values.level.value,40.5)],
 ['explicit capacity sensor',()=>assert.equal(group(tank({content:'sensor.demo_content',capacity:'sensor.demo_capacity'}),'tank').values.level.value,40.5)],
 ['bad measured percent not silently replaced',()=>assert.equal(group(tank({level:'sensor.demo_over',content:'sensor.demo_content',free:'sensor.demo_free'}),'tank').values.level.status,'invalid')],
 ['zero capacity cannot divide',()=>{const t=group(tank({content:'sensor.demo_content',capacity:'sensor.demo_cap_zero'}),'tank');assert.equal(t.values.capacity.status,'invalid');assert.equal(t.values.level,undefined)}],
 ['overfilled amounts diagnosed not clamped',()=>{const t=group(tank({content:'sensor.demo_content',capacity:{value:1000,unit:'L'}}),'tank');assert.equal(t.warning,'inconsistent_quantities');assert.equal(t.values.level,undefined)}],
 ['mismatched measured level and volume flagged',()=>{const t=group(tank({level:'sensor.demo_level',content:'sensor.demo_content',capacity:{value:2000,unit:'L'}}),'tank');assert.equal(t.warning,'inconsistent_level');assert.equal(t.values.level.value,40.5)}],
 ['all-zero amount cannot infer capacity',()=>{const t=group(tank({content:'sensor.demo_oil_today',free:'sensor.demo_oil_today'}),'tank');assert.equal(t.values.capacity,undefined);assert.equal(t.values.level,undefined)}],
 ['finite inputs with overflow do not produce infinity',()=>{const st={'sensor.a':ent('1e308','L'),'sensor.b':ent('1e308','L')};assert.equal(group(tank({content:'sensor.a',free:'sensor.b'}),'tank',st).values.capacity,undefined)}],
 ['gas grid suppresses dormant tank',()=>assert.equal(group({ ...src('gas','grid'),tank:{level:'sensor.demo_level'}},'tank'),undefined)],
 ['gas default grid no implied tank',()=>assert.equal(group({...src('gas'),tank:{level:'sensor.demo_level'}},'tank'),undefined)],
 ['gas grid m3 normalized only for spelling',()=>{const c=group({...src('gas','grid'),consumption:{fuel:{today:'sensor.demo_gas_today'}}},'consumption');assert.deepEqual([c.fuel.today.value,c.fuel.today.unit],[2.3,'m³'])}],
 ['gas energy actual unit preserved',()=>assert.equal(group({...src('gas','grid'),consumption:{fuel:{today:'sensor.demo_gas_kwh'}}},'consumption').fuel.today.unit,'kWh')],
 ['gas tank allows matching measured gas mass',()=>assert.equal(group({...src('gas','tank'),tank:{content:'sensor.demo_gas_mass',capacity:{value:24,unit:'kg'}}},'tank').values.level.value,50)],
 ['gas mass cannot be divided by volume',()=>assert.equal(group({...src('gas','tank'),tank:{content:'sensor.demo_gas_mass',capacity:{value:24,unit:'m³'}}},'tank').values.level,undefined)],
 ['gas volume unit not silently converted to energy',()=>assert.equal(group({...src('gas','tank'),tank:{content:'sensor.demo_gas_volume',capacity:{value:24,unit:'kWh'}}},'tank').values.capacity.status,'invalid')],
 ['heat pump: no tank or fuel; electricity and heat distinct',()=>{const g=buildModel({...src('heat_pump'),tank:{level:'sensor.demo_level'},consumption:{fuel:{today:'sensor.demo_oil_today'},electricity:{today:'sensor.demo_energy'},delivered_heat:{today:'sensor.demo_thermal'}}},S).groups;assert.equal(g.tank,undefined);assert.equal(g.consumption.fuel,undefined);assert.equal(g.consumption.electricity.today.value,3.2);assert.equal(g.consumption.delivered_heat.today.value,8)}],
 ['overlapping periods and total preserved independently',()=>{const f=group({...src(),consumption:{fuel:{today:'sensor.demo_oil_today',week:'sensor.demo_oil_week',total:'sensor.demo_oil_total'}}},'consumption').fuel;assert.deepEqual(Object.keys(f),['today','week','total']);assert.deepEqual([f.today.value,f.week.value,f.total.value],[0,37,639])}],
 ['cumulative counter alone never fabricates periods',()=>{const f=group({...src(),consumption:{fuel:{total:'sensor.demo_oil_total'}}},'consumption').fuel;assert.deepEqual(Object.keys(f),['total']);assert.equal(f.today,undefined)}],
 ['missing configured period not inferred from other periods',()=>{const f=group({...src(),consumption:{fuel:{today:'sensor.absent',week:'sensor.demo_oil_week'}}},'consumption').fuel;assert.equal(f.today.status,'missing');assert.equal(f.today.value,null)}],
 ['optional warmwater no source',()=>{const g=group({hot_water:{volume:{value:500,unit:'L'}}},'hot_water');assert.equal(g.values.volume.value,500);assert.deepEqual(g.temperatures,[]);assert.equal(g.values.level,undefined)}],
 ['one labeled temperature no inferred position',()=>{const g=group({hot_water:{temperatures:[{name:'T1',entity:'sensor.demo_t1'}]}},'hot_water');assert.equal(g.temperatures[0].name,'T1');assert.equal(g.temperatures[0].reading.value,44.4)}],
 ['two sensors and separate setpoint',()=>{const g=group({hot_water:{temperatures:[{name:'T1',entity:'sensor.demo_t1'},{name:'T2',entity:'sensor.demo_t2'}],set_temperature:'input_number.demo_set'}},'hot_water');assert.deepEqual(g.temperatures.map(t=>t.reading.value),[44.4,55.3]);assert.equal(g.values.set_temperature.value,70)}],
 ['HA indexed-object repeat form, blanks ignored, ordering stable',()=>{const g=group({hot_water:{temperatures:{2:{name:'T2',entity:'sensor.demo_t2'},0:{name:'T1',entity:'sensor.demo_t1'},1:{name:'empty'},help:{name:'bad',entity:'sensor.demo_temp'}}}},'hot_water');assert.deepEqual(g.temperatures.map(t=>t.name),['T1','T2'])}],
 ['bad warmwater volume not treated as actual level',()=>assert.equal(group({hot_water:{volume:{value:0,unit:'L'}}},'hot_water').values.volume.status,'invalid')],
 ['heater standby and zero separate from setpoint and energy',()=>{const h=group({heater:{power:'sensor.demo_power',set_power:'input_number.demo_watt',status:'sensor.demo_status',energy:{today:'sensor.demo_energy'}}},'heater');assert.equal(h.values.power.value,0);assert.equal(h.values.set_power.value,0);assert.equal(h.values.status.value,'Standby');assert.equal(h.energy.today.value,3.2)}],
 ['heater electrical energy not shared with fuel',()=>{const g=buildModel({...src(),consumption:{fuel:{today:'sensor.demo_oil_today'}},heater:{energy:{today:'sensor.demo_energy'}}},S).groups;assert.equal(g.consumption.fuel.today.unit,'L');assert.equal(g.heater.energy.today.unit,'kWh')}],
 ['PV generation never becomes surplus or heater share',()=>{const p=group({pv:{generation:'sensor.demo_pv'}},'pv');assert.equal(p.values.generation.unit,'kW');assert.equal(p.values.surplus,undefined);assert.equal(p.values.heater_pv_power,undefined)}],
 ['PV explicit surplus and attribution distinct',()=>{const p=group({pv:{generation:'sensor.demo_pv',surplus:'sensor.demo_surplus',heater_pv_power:'sensor.demo_heater_pv'}},'pv');assert.equal(p.values.surplus.value,500);assert.equal(p.values.heater_pv_power.value,100)}],
 ['pump switch is status only and not a heat flow',()=>{const g=group({heating_circuit:{pump_status:'switch.demo_pump'}},'heating_circuit');assert.equal(g.values.pump_status.value,'off');assert.equal(g.values.pump_power,undefined)}],
 ['only explicit links and visible endpoints',()=>{const cfg={heat_source:{kind:'oil',generator_temperature:'sensor.demo_temp'},tank:{level:'sensor.demo_level'},hot_water:{temperatures:[{entity:'sensor.demo_t1'}]},heater:{power:'sensor.demo_power'},pv:{generation:'sensor.demo_pv'},links:{fuel:true,heat:true,hot_water:true,immersion:true,pv:true}};assert.deepEqual(buildModel(cfg,S).edges.map(e=>e.type),['fuel','hot_water','immersion','pv']);assert.ok(buildModel(cfg,S).edges.every(e=>e.active===false));assert.deepEqual(buildModel({...cfg,links:{}},S).edges,[])}],
 ['no wizard mandatory measurement roles',()=>assert.ok(wizardPlan(src()).every(s=>s.fields.every(f=>f.optional===true)))],
 ['wizard oil tank and L fuel',()=>{assert.ok(wizardIds(src()).includes('tank'));assert.equal(wizFields(src(),'consumption').find(f=>f.path==='consumption.fuel.today').kind,'oil')}],
 ['wizard gas grid versus tank',()=>{assert.ok(!wizardIds(src('gas','grid')).includes('tank'));assert.ok(wizardIds(src('gas','tank')).includes('tank'));assert.equal(wizFields(src('gas','grid'),'consumption')[0].kind,'gas')}],
 ['wizard heat pump removes tank/fuel roles',()=>{assert.ok(!wizardIds(src('heat_pump')).includes('tank'));assert.ok(wizFields(src('heat_pump'),'consumption').every(f=>!f.path.startsWith('consumption.fuel')))}],
 ['wizard hotwater only remains possible',()=>{const w=wizardIds({});assert.ok(w.includes('hot_water')&&w.includes('heater')&&w.includes('pv'));assert.ok(!w.includes('tank')&&!w.includes('consumption'))}],
 ['wizard temperature candidate native units and domains only',()=>{const c=wizardCandidates(S,'temperature');assert.ok(c.includes('sensor.demo_unknown'));assert.ok(!c.includes('sensor.demo_wrong')&&!c.includes('input_number.demo_set'));assert.ok(wizardCandidates(S,'temperature_set').includes('input_number.demo_set'))}],
 ['wizard oil range not used to auto-select gas',()=>{const c=wizardCandidates(S,'oil');assert.ok(c.includes('sensor.demo_oil_today'));assert.ok(!c.includes('sensor.demo_gas_today'));assert.ok(wizardCandidates(S,'gas').includes('sensor.demo_gas_today'))}],
 ['source changes keep dormant config and unknown metadata without mutation',()=>{const original={...src(),tank:{level:'sensor.demo_level'},hot_water:{volume:{value:500,unit:'L'}},extension:{key:'keep'}};const next=changeSource(original,'gas','grid');assert.equal(original.heat_source.kind,'oil');assert.deepEqual(next.tank,original.tank);assert.deepEqual(next.extension,original.extension);assert.equal(group(next,'tank'),undefined);assert.equal(changeSource(next,'oil').heat_source.kind,'oil');assert.deepEqual(changeSource(next,'oil').tank,original.tank)}],
 ['invalid wizard source/supply rejected',()=>{assert.throws(()=>changeSource({},'unknown'));assert.throws(()=>changeSource({},'oil','grid'));assert.throws(()=>changeSource({},'gas','invalid'))}],
 ['skip source keeps dormant configuration but shows only applicable groups',()=>{const c=changeSource({...src(),tank:{level:'sensor.demo_level'},heater:{power:'sensor.demo_power'}},null);const g=buildModel(c,S).groups;assert.equal(g.heat_source,undefined);assert.equal(g.tank,undefined);assert.equal(g.heater.values.power.value,0)}],
 ['model never modifies config or state input',()=>{const c={...src(),tank:{content:'sensor.demo_content',free:'sensor.demo_free'}};const before=structuredClone([c,S]);buildModel(c,S);wizardPlan(c);wizardCandidates(S,'oil');assert.deepEqual([c,S],before)}]
];
for(const [name,fn] of cases)test(name,fn);
