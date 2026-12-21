const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({WD:{}});
for(const f of ['flow-hybrid.js','flow-hybrid-view.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f),'utf8'),context);
const {project}=context.WD.flowHybridView;
const {normalize,calculate}=context.WD.flowHybrid;
const power=v=>({state:String(v),attributes:{unit_of_measurement:'W',device_class:'power'}});
const soc=v=>({state:String(v),attributes:{unit_of_measurement:'%',device_class:'battery'}});
function sample(){
 const c={style:'flach',compact:false,pv:{entity:'sensor.pv'},pv2:{entity:'sensor.dc',coupling:'dc'},grid:{entity:'sensor.grid'},inverter:{entity:'sensor.ac',dc_entity:'sensor.wrdc',mppt_entity:'sensor.mppt'},battery:{power:'sensor.bank',soc:'sensor.banksoc',modules:[{power:'sensor.p1',soc:'sensor.s1',capacity_kwh:10},{power:'sensor.p2',soc:'sensor.s2',capacity_kwh:20}]}};
 const s=Object.fromEntries(Object.entries({pv:800,dc:1000,grid:0,ac:350,wrdc:370,mppt:970,bank:600,p1:100,p2:200}).map(([k,v])=>['sensor.'+k,power(v)]));
 s['sensor.banksoc']=soc(65);s['sensor.s1']=soc(20);s['sensor.s2']=soc(80);
 return {c,s};
}
const tile=v=>v.tiles.find(t=>t.key==='battery');
const line=v=>v.lines.find(t=>t.key==='battery');
test('bank aggregate is used exactly once, modules do not enter AC house balance',()=>{
 const {c,s}=sample(),v=project(c,s);
 assert.equal(v.mode,'hybrid');assert.equal(v.tiles.length,4);assert.equal(v.batteryBank.modules.length,2);
 assert.equal(tile(v).valueW,600);assert.equal(line(v).valueW,600);assert.equal(v.batteryBank.soc.valuePct,65);assert.equal(v.home.valueW,1150);
 assert.equal(calculate(normalize(c),s).model.dcResidual.valueW,0);
 assert.equal(v.lines.filter(l=>l.key==='battery').length,1);
});
test('fallback sum and weighted SOC replace missing aggregate but are not summed again',()=>{
 const {c,s}=sample();delete c.battery.power;delete c.battery.soc;
 const v=project(c,s);
 assert.equal(tile(v).valueW,300);assert.equal(tile(v).approximate,true);assert.equal(tile(v).entity,null);
 assert.equal(v.batteryBank.soc.valuePct,60);assert.equal(v.batteryBank.soc.status,'calculated');
 // Seit dem Animations-Hotfix bewegen sich auch gültige berechnete Anschlusswerte.
 assert.equal(line(v).animate,true);assert.equal(line(v).direction,'dc-to-battery');assert.equal(v.home.valueW,1150);
});
test('zero aggregate wins and fallback neither overrides nor adds',()=>{
 const {c,s}=sample();s['sensor.bank']=power(0);s['sensor.banksoc']=soc(0);
 const v=project(c,s);assert.equal(tile(v).valueW,0);assert.equal(v.batteryBank.soc.valuePct,0);assert.equal(line(v).direction,'idle');
});
test('missing module values block fallback',()=>{
 const {c,s}=sample();delete s['sensor.bank'];delete s['sensor.p2'];delete s['sensor.banksoc'];delete s['sensor.s1'];
 const v=project(c,s);assert.equal(tile(v).valueW,null);assert.equal(line(v).direction,'unknown');assert.equal(v.batteryBank.soc.valuePct,null);
});
test('module only SOC makes bank tile without inventing watts',()=>{
 const {c,s}=sample();c.battery={modules:[{soc:'sensor.s1',capacity_kwh:10}]};
 const v=project(c,s);
 assert.equal(tile(v).valueW,null);assert.equal(line(v).showValue,false);assert.equal(v.batteryBank.soc.valuePct,20);
});
test('empty module list does not change standard hybrid projection',()=>{
 const {c,s}=sample();delete c.battery.modules;const before=project(c,s);
 c.battery.modules=[{},null,{name:'empty'}];assert.deepEqual(project(c,s),before);
});
test('3D behält die vier Hauptkacheln und einen einzigen Shunt-Anschluss',()=>{
 const {c,s}=sample(),flat=project(c,s);c.style='3d';
 const v=project(c,s);
 assert.equal(v.mode,'hybrid');assert.equal(v.tiles.length,4);
 assert.deepEqual(v.lines,flat.lines);assert.deepEqual(v.batteryBank,flat.batteryBank);
 assert.equal(v.lines.filter(l=>l.key==='battery').length,1);
 assert.equal(tile(v).valueW,600);assert.equal(v.home.valueW,1150);
 delete c.battery.modules;assert.equal(project(c,s).mode,'hybrid');
});
test('no inverter does not opt into hybrid even if modules configured',()=>{
 const {c,s}=sample();delete c.inverter;assert.equal(project(c,s).mode,'standard');
});
test('module power cannot duplicate external electrical role',()=>{
 const {c,s}=sample();c.battery.modules[0].power=c.grid.entity;
 assert.equal(project(c,s).mode,'invalid');
});
test('invalid module config does not fall back to wrong legacy view',()=>{
 const {c,s}=sample();c.battery.modules=[{power:'invalid'}];assert.equal(project(c,s).mode,'invalid');
});
test('all configured entity dependencies included',()=>{
 const {c,s}=sample();c.battery.modules[0].extra=['sensor.voltage'];const v=project(c,s);
 for(const id of ['sensor.s1','sensor.s2','sensor.banksoc','sensor.p1','sensor.p2','sensor.voltage'])assert.ok(v.dependencies.includes(id));
});
test('calculated aggregate power maintains original inverter calculated contract',()=>{
 const {c,s}=sample();c.inverter.calculated=['battery'];
 const v=project(c,s);assert.equal(tile(v).approximate,true);assert.equal(v.batteryBank.soc.status,'measured');
});

test('3D erhält die Indexlücke und verhindert Teilwerte im Gesamtanschluss',()=>{
 const {c,s}=sample();c.style='3d';
 const [first,second]=c.battery.modules;c.battery={modules:{0:first,2:second}};
 const v=project(c,s);
 assert.deepEqual(Array.from(v.batteryBank.modules,m=>m.index),[0,2]);
 assert.equal(tile(v).valueW,300);assert.equal(v.batteryBank.soc.valuePct,60);
 delete s['sensor.s1'];delete s['sensor.p2'];
 const missing=project(c,s);
 assert.equal(missing.batteryBank.soc.valuePct,null);assert.equal(line(missing).valueW,null);
 assert.equal(missing.batteryBank.modules[1].socReading.valuePct,80);
});
test('3D gibt weder Kurzansicht noch Netz am Wechselrichter frei',()=>{
 const {c,s}=sample();c.style='3d';c.compact=true;
 assert.equal(project(c,s).mode,'unsupported');
 c.compact=false;c.inverter.grid='inverter';assert.equal(project(c,s).mode,'unsupported');
});
