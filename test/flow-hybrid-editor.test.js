const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ WD: { THEME_OPTIONS: [], LANG_OPTIONS: [], defineEditor() {} } });
for (const name of ['src/flow-hybrid.js','src/flow-editor.js']) {
  vm.runInContext(readFileSync(path.join(root,name),'utf8'),context,{filename:name});
}
const { flowForm, flowHybrid } = context.WD;
const plain = x => JSON.parse(JSON.stringify(x));
const field=(f,k)=>f.schema.find(x=>x.name===k);
test('Hybridfelder optional, AC/DC-Kopplung je PV-Rolle',()=>{
  const f=flowForm({});
  for(const key of ['pv','pv2']) {
    assert.deepEqual(plain(field(f,key).schema.find(s=>s.name==='coupling').selector.select.options.map(x=>x.value)),['ac','dc']);
  }
  const inv=field(f,'inverter').schema;
  assert.deepEqual(plain(inv.map(x=>x.name)),['entity','grid','dc_entity','mppt_entity','invert','dc_invert','mppt_invert','show_ac_value','calculated']);
  assert.equal(inv.find(x=>x.name==='calculated').selector.select.multiple,true);
  assert.equal(inv.some(x=>x.required),false);
});
test('AC-Bestandskonfiguration bleibt ohne inverter, auch bei leerem Formularblock',()=>{
  const f=flowForm({});
  const c={pv:{entity:'sensor.pv'},style:'3d',custom_key:'keep'};
  assert.deepEqual(plain(f.fromData(c)),c);
  assert.deepEqual(plain(f.fromData({...c,inverter:{entity:'',dc_entity:null,calculated:[],invert:false}})),c);
  assert.equal(flowHybrid.normalize(f.fromData(c)).mode,'standard');
});
test('Nur inverter.entity aktiviert die vereinbarte Konfiguration, freie optionale Felder werden nicht erzwungen',()=>{
  const f=flowForm({});
  const result=f.fromData({inverter:{entity:'sensor.ac',grid:'',calculated:null,dc_entity:'',mppt_entity:null}});
  assert.deepEqual(plain(result),{inverter:{entity:'sensor.ac'}});
  assert.equal(flowHybrid.normalize(result).mode,'hybrid');
});
test('Nur MPPT-Ausgang und beide Messpunkte bleiben im Editor-Roundtrip erhalten',()=>{
  const f=flowForm({});
  const c={pv2:{coupling:'dc'},inverter:{entity:'sensor.ac',mppt_entity:'sensor.mppt',calculated:['mppt']},extra_key:'keep'};
  assert.deepEqual(plain(f.fromData(c)),c);
  assert.equal(flowHybrid.normalize(f.fromData(c)).mode,'hybrid');
  c.pv2.entity='sensor.dc_pv';
  assert.deepEqual(plain(f.fromData(c)),c);
  assert.equal(flowHybrid.normalize(f.fromData(c)).mode,'hybrid');
});
test('optionale Angabe ohne WR-AC ist noch ungültig, kein heimlicher Standardmodus',()=>{
  const c={inverter:{dc_entity:'sensor.dc'}};
  assert.deepEqual(plain(flowForm(c).fromData(c)),c);
  assert.equal(flowHybrid.normalize(flowForm(c).fromData(c)).mode,'invalid');
});
test('Entfernung des leeren Blocks lässt übrige YAML-Felder unberührt',()=>{
  const c={pv:{entity:'sensor.pv'},grid:{entity:'sensor.grid'},inverter:null,custom_key:{a:true}};
  assert.deepEqual(plain(flowForm(c).fromData(c)),{pv:c.pv,grid:c.grid,custom_key:c.custom_key});
});

test('AC-Beschriftungen standardmäßig an, false bleibt im Hybrid-Editor erhalten',()=>{
  const f=flowForm({});
  const option=field(f,'inverter').schema.find(x=>x.name==='show_ac_value');
  assert.equal(option.default,true);
  assert.ok(option.selector.boolean);
  const c={inverter:{entity:'sensor.ac',dc_entity:'sensor.dc',show_ac_value:false,calculated:['ac']}};
  assert.deepEqual(plain(f.fromData(c)),c);
  assert.equal(flowHybrid.normalize(f.fromData(c)).mode,'hybrid');
  const shown={...c,inverter:{...c.inverter,show_ac_value:true}};
  assert.deepEqual(plain(f.fromData(shown)),{inverter:{entity:'sensor.ac',dc_entity:'sensor.dc',calculated:['ac']}});
  assert.deepEqual(plain(f.fromData({style:'3d',inverter:{show_ac_value:true}})),{style:'3d'});
  assert.deepEqual(plain(f.fromData({style:'3d',inverter:{show_ac_value:false}})),{style:'3d'});
  for(const key of ['pv','pv2']){
    const option=field(f,key).schema.find(x=>x.name==='show_line_value');
    assert.equal(option.default,true);
    assert.ok(option.selector.boolean);
    const config={...c,[key]:{entity:'sensor.pv',coupling:'ac',show_line_value:false}};
    assert.deepEqual(plain(f.fromData(config)),config);
    assert.deepEqual(plain(f.fromData({...config,[key]:{...config[key],show_line_value:true}})),{...c,[key]:{entity:'sensor.pv',coupling:'ac'}});
    assert.deepEqual(plain(f.fromData({style:'3d',[key]:{show_line_value:true}})),{style:'3d'});
  }
});

test('Optionale Hybrid-Optik: alle drei Felder im Editor und Standard opt-out',()=>{
  const f=flowForm({});
  const lines=field(f,'consumer_lines'),groups=field(f,'hybrid_compact_groups'),packs=field(f,'battery').schema.find(x=>x.name==='modules_compact');
  assert.equal(lines.default,'standard');
  assert.deepEqual(plain(lines.selector.select.options.map(x=>x.value)),['standard','compact']);
  for(const x of [groups,packs]){assert.equal(x.default,false);assert.ok(x.selector.boolean);}
  const c={pv:{entity:'sensor.pv'},style:'3d'};
  assert.deepEqual(plain(f.fromData({...c,consumer_lines:'standard',hybrid_compact_groups:false,battery:{modules_compact:false}})),c);
  assert.equal(flowHybrid.normalize(f.fromData(c)).mode,'standard');
});
test('Opt-ins und Paket-Konfiguration bleiben beim Editorwechsel erhalten',()=>{
  const c={inverter:{entity:'sensor.ac'},battery:{power:'sensor.shunt',modules:[{soc:'sensor.pack_soc'}]},custom_key:'keep'};
  const f=flowForm(c);
  const input={...c,consumer_lines:'compact',hybrid_compact_groups:true,battery:{power:'sensor.shunt',modules_compact:true}};
  assert.deepEqual(plain(f.fromData(input)),{...input,battery:{...input.battery,modules:c.battery.modules}});
  const off=f.fromData({...input,consumer_lines:'standard',hybrid_compact_groups:false,battery:{power:'sensor.shunt',modules_compact:false}});
  assert.deepEqual(plain(off),c);
});
