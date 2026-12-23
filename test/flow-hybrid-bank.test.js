const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const ctx = vm.createContext({WD:{}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/flow-hybrid.js'),'utf8'),ctx);
const {normalizeBatteryBank:normalize,calculateBatteryBank:calculate} = ctx.WD.flowHybrid;
const power=(v,unit='W')=>({state:v,attributes:{device_class:'power',unit_of_measurement:unit}});
const soc=v=>({state:v,attributes:{device_class:'battery',unit_of_measurement:'%'}});
const id=(n,f)=>'sensor.module_'+n+'_'+f;
function setup(n) {
  const battery={power:'sensor.bank_power',soc:'sensor.bank_soc',modules:[]};
  const states={'sensor.bank_power':power(600),'sensor.bank_soc':soc(75)};
  for(let i=0;i<n;i++) {
    battery.modules.push({name:'Module '+i,power:id(i,'power'),soc:id(i,'soc'),capacity_kwh:10});
    states[id(i,'power')]=power(200);
    states[id(i,'soc')]=soc(50+i);
  }
  return {battery,states};
}
function model(battery,states,policy={}) {
  const normalized=normalize(battery);
  assert.equal(normalized.mode,'bank');
  return calculate(normalized,states,policy).model;
}
test('without configured modules no new behavior',()=>{
  for(const b of [undefined,{}, {modules:[]},{modules:[{},null,{name:'empty',capacity_kwh:10}]},{modules:{0:{},2:{}}}]) {
    assert.equal(normalize(b).mode,'inactive');
  }
});
for (const n of [1,2,3,4,5,6,12,30]) test('arbitrary module count '+n,()=>{
  const {battery,states}=setup(n), original=JSON.stringify(battery);
  const m=model(battery,states);
  assert.equal(m.modules.length,n);
  assert.equal(m.power.valueW,600);
  assert.equal(m.power.status,'measured');
  assert.equal(m.soc.valuePct,75);
  assert.equal(m.capacity,n*10);
  assert.equal(m.modulePower.valueW,200*n);
  assert.equal(JSON.stringify(battery),original);
});
test('editor object slots preserve numeric order and omit blanks',()=>{
  const n=normalize({modules:{10:{soc:'sensor.a'},2:{soc:'sensor.b'},1:{name:'blank'}}});
  assert.equal(n.mode,'bank');
  assert.deepEqual(Array.from(n.modules,m=>m.index),[2,10]);
});
test('sparse arrays keep slot identity, even after an empty entry',()=>{
  const modules=[];modules[0]={name:'blank'};modules[3]={soc:'sensor.a'};modules[20]={soc:'sensor.b'};
  const n=normalize({modules});
  assert.equal(n.mode,'bank');
  assert.deepEqual(Array.from(n.modules,m=>m.index),[3,20]);
});
test('numeric slot keys must be unambiguous and safely representable',()=>{
  for (const modules of [{'-1':{soc:'sensor.a'}},{'01':{soc:'sensor.a'}},{'9007199254740992':{soc:'sensor.a'}}]) {
    assert.equal(normalize({modules}).mode,'invalid');
  }
});
test('optional auxiliary only module is valid and dependencies include extra',()=>{
  const n=normalize({modules:[{name:'A',temp:'sensor.t',extra:[{entity:'sensor.voltage'},'sensor.current'],alarm:{entity:'sensor.alarm',ok:['off']}}]});
  assert.equal(n.mode,'bank');
  assert.deepEqual(Array.from(n.dependencies),['sensor.t','sensor.alarm','sensor.voltage','sensor.current']);
  assert.equal(calculate(n,{}).model.modules[0].powerReading.valueW,null);
  assert.equal(calculate(n,{}).model.soc.valuePct,null);
});
test('valid aggregate zero wins despite nonzero individual values',()=>{
  const {battery,states}=setup(3);
  states['sensor.bank_power']=power(0);states['sensor.bank_soc']=soc(0);
  const m=model(battery,states);
  assert.equal(m.power.valueW,0);assert.equal(m.soc.valuePct,0);
});
test('no aggregate: full signed power and weighted SOC, including negative values',()=>{
  const {battery,states}=setup(3);delete battery.power;delete battery.soc;
  battery.modules[0].capacity_kwh=20;
  states[id(0,'power')]=power(-0.2,'kW');states[id(1,'power')]=power(100);
  states[id(2,'power')]=power(0);
  states[id(0,'soc')]=soc(25);states[id(1,'soc')]=soc(75);states[id(2,'soc')]=soc(100);
  const m=model(battery,states);
  assert.equal(m.power.valueW,-100);assert.equal(m.power.status,'calculated');
  assert.equal(m.soc.valuePct,56.25);assert.equal(m.soc.status,'calculated');
});
test('lost aggregate falls back to complete module measurements',()=>{
  const {battery,states}=setup(2);states['sensor.bank_power']=power('unavailable');delete states['sensor.bank_soc'];
  const m=model(battery,states);
  assert.equal(m.power.valueW,400);assert.equal(m.soc.valuePct,50.5);
});
test('incomplete module set must not be added as if complete',()=>{
  const {battery,states}=setup(3);delete battery.power;delete battery.soc;
  delete states[id(0,'power')];states[id(2,'soc')]=soc('unknown');
  const m=model(battery,states);
  assert.equal(m.power.valueW,null);assert.equal(m.soc.valuePct,null);
  assert.equal(m.modules[1].powerReading.valueW,200);
});
test('missing capacity prevents aggregate SOC without affecting individual SOC',()=>{
  const {battery,states}=setup(2);delete battery.soc;delete battery.modules[1].capacity_kwh;
  const m=model(battery,states);
  assert.equal(m.soc.valuePct,null);assert.equal(m.modules[1].socReading.valuePct,51);
  assert.equal(m.capacity,null);
});
test('explicit aggregate capacity takes priority',()=>{
  const {battery,states}=setup(2);battery.capacity_kwh=25;
  assert.equal(model(battery,states).capacity,25);
});
test('same power sensor on separate module or bank cannot be counted twice',()=>{
  const {battery}=setup(2);battery.modules[0].power=battery.power;
  assert.equal(normalize(battery).mode,'invalid');
  delete battery.power;battery.modules[1].power=battery.modules[0].power;
  assert.equal(normalize(battery).mode,'invalid');
});
test('shared SOC is not evidence of individual states for weighted derivation',()=>{
  const {battery,states}=setup(2);delete battery.soc;battery.modules[1].soc=battery.modules[0].soc;
  assert.equal(model(battery,states).soc.valuePct,null);
});
test('individual sign inversion and both split directions',()=>{
  const {battery,states}=setup(1);delete battery.power;delete battery.modules[0].power;
  Object.assign(battery.modules[0],{power_charge:'sensor.c',power_discharge:'sensor.d',invert:true});
  states['sensor.c']=power(100);states['sensor.d']=power(400);
  assert.equal(model(battery,states).power.valueW,300);
  delete states['sensor.c'];assert.equal(model(battery,states).power.valueW,null);
});
test('bad SOC units/range and bad power units are not reported as zero',()=>{
  const {battery,states}=setup(2);delete battery.power;delete battery.soc;
  states[id(0,'soc')]=soc(101);states[id(1,'soc')]=power(50);
  states[id(0,'power')]=power(10,'V');
  const m=model(battery,states);
  assert.equal(m.power.valueW,null);assert.equal(m.soc.valuePct,null);
  assert.equal(m.modules[0].socReading.status,'invalid');
  assert.equal(m.modules[1].socReading.status,'invalid');
});
test('invalid configured ids and capacities are flagged',()=>{
  for(const modules of [[{soc:'invalid'}],[{soc:'sensor.s',capacity_kwh:-1}],'oops']) {
    assert.equal(normalize({modules}).mode,'invalid');
  }
});
test('stale or time-mismatched module readings cannot create a complete fallback',()=>{
  const {battery,states}=setup(2);delete battery.power;
  const times={[id(0,'power')]:100,[id(1,'power')]:200};
  assert.equal(model(battery,states,{sampleTimes:times,nowMs:200,maxSkewMs:10}).power.valueW,null);
  assert.equal(model(battery,states,{sampleTimes:times,nowMs:200,maxAgeMs:20}).power.valueW,null);
});

test('cell readings stay separate per pack and never change energy balance',()=>{
  const {battery,states}=setup(3),before=model(battery,states);
  const a=Array.from({length:16},(_,i)=>'sensor.a_cell_'+(i+1));
  battery.modules[0].cell_voltages=a;
  battery.modules[1].cell_voltages={0:'sensor.b_cell_1',2:{entity:'sensor.b_cell_3'}};
  a.forEach((id,i)=>states[id]={state:i===3?'3320':i===9?'3300':'3310',attributes:{unit_of_measurement:'mV',device_class:'voltage'}});
  states['sensor.b_cell_1']={state:3.1,attributes:{unit_of_measurement:'V'}};
  states['sensor.b_cell_3']={state:'3.1',attributes:{unit_of_measurement:'V'}};
  const v=model(battery,states),c=v.modules[0].cells,b=v.modules[1].cells;
  assert.equal(c.validCount,16);assert.ok(Math.abs(c.deltaMv-20)<1e-8);
  assert.deepEqual(Array.from(c.highest),[3]);assert.deepEqual(Array.from(c.lowest),[9]);
  assert.deepEqual(Array.from(b.values,x=>x.index),[0,2]);assert.equal(b.deltaMv,0);
  assert.deepEqual(Array.from(b.highest),[0,2]);assert.deepEqual(Array.from(b.lowest),[0,2]);
  assert.equal(v.modules[2].cells,undefined);assert.equal(v.power.valueW,before.power.valueW);assert.equal(v.soc.valuePct,before.soc.valuePct);
  assert.ok(normalize(battery).dependencies.includes(a[15]));
});
test('cell delta is unknown for incomplete, invalid or singular readings',()=>{
  const m={modules:[{cell_voltages:['sensor.a','sensor.b']}]};
  const s={'sensor.a':{state:3.3,attributes:{unit_of_measurement:'V'}},'sensor.b':{state:3.2,attributes:{unit_of_measurement:'V'}}};
  assert.equal(model(m,s).modules[0].cells.validCount,2);
  for(const bad of [undefined,{state:'unavailable',attributes:{unit_of_measurement:'V'}},{state:'3.2 W',attributes:{unit_of_measurement:'V'}},{state:3.2,attributes:{unit_of_measurement:'W'}},{state:-3.2,attributes:{unit_of_measurement:'V'}}]){
    const c=model(m,{...s,'sensor.b':bad}).modules[0].cells;
    assert.equal(c.values[1].valueV,null);assert.equal(c.deltaMv,null);assert.equal(c.highest.length,0);assert.equal(c.lowest.length,0);
  }
  assert.equal(model({modules:[{cell_voltages:['sensor.a']}]},s).modules[0].cells.deltaMv,null);
  assert.equal(normalize({modules:[{cell_voltages:['sensor.a','sensor.a']}]}).mode,'invalid');
});
