const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ WD: {} });
for (const file of ['src/flow-hybrid.js', 'src/flow-hybrid-view.js']) {
  vm.runInContext(readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const { project, label } = context.WD.flowHybridView;
const ids = { pv: 'sensor.ec_test_pv_ac_w', pv2: 'sensor.ec_test_pv_dc_in_w', mppt: 'sensor.ec_test_mppt_out_w',
  ac: 'sensor.ec_test_wr_ac_w', dc: 'sensor.ec_test_wr_dc_w', grid: 'sensor.ec_test_grid_w',
  battery: 'sensor.ec_test_battery_w', home: 'sensor.ec_test_home_ac_w' };
const base = () => ({
  pv: { entity: ids.pv, coupling: 'ac' },
  pv2: { entity: ids.pv2, coupling: 'dc' },
  grid: { entity: ids.grid },
  battery: { power: ids.battery },
  inverter: { entity: ids.ac, dc_entity: ids.dc, mppt_entity: ids.mppt }
});
const values = { pv: 800, pv2: 1000, mppt: 970, ac: 350, dc: 370, grid: 0, battery: 600 };
const states = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [ids[k], { state: String(x),
  attributes: { unit_of_measurement: 'W', device_class: 'power' } }]));
const view = (c = base(), v = values, options = {}) => project(c, states(v), options);
const byTile = (v, key) => v.tiles.find(t => t.key === key);
const byLine = (v, key) => v.lines.find(t => t.key === key);
const format = (n) => n + ' W';

// Unveränderte kanonische Referenzfälle; keine neue Sollwertberechnung im UI-Test.
const html = readFileSync(path.join(root, 'test/flow-victron.html'), 'utf8');
const fixture = JSON.parse(html.match(/^const fixture = (\{[\s\S]*?\n\});$/m)[1]);
assert.equal(fixture.cases.length, 15);
for (const c of fixture.cases) test('Ansichtsvertrag ' + c.id + ': ' + c.description, () => {
  const i = c.inputW, e = c.expectedW;
  const v = view(base(), { pv: i.acPv, pv2: i.dcPvInput, mppt: i.mpptOutput, ac: -i.inverterAc,
    dc: -i.inverterDc, grid: i.grid, battery: i.battery });
  assert.equal(v.mode, 'hybrid');
  assert.equal(v.home.valueW, e.acHome);
  assert.equal(v.pvTotal.valueW, e.pvCombinedInputReference);
  assert.equal(byTile(v, 'battery').valueW, i.battery);
  assert.equal(byLine(v, 'mppt').valueW, i.mpptOutput);
  assert.equal(byLine(v, 'battery').direction, i.battery === 0 ? 'idle' : i.battery > 0 ? 'dc-to-battery' : 'battery-to-dc');
  assert.equal(byLine(v, 'inverterAc').direction, i.inverterAc === 0 ? 'idle' : i.inverterAc < 0 ? 'inverter-to-ac' : 'ac-to-inverter');
  assert.equal(byLine(v, 'inverterDc').direction, i.inverterDc === 0 ? 'idle' : i.inverterDc < 0 ? 'dc-to-inverter' : 'inverter-to-dc');
  assert.equal(v.sourceMix, null);
  assert.equal(v.tiles.length, 4);
  assert.equal(v.tiles.some(t => t.key.startsWith('inverter')), false);
});

test('Altkarte: kein Darstellungsmodell und keine Änderung der Konfiguration', () => {
  const c = { pv: { entity: ids.pv }, style: '3d', compact: 'auto' };
  const before = JSON.stringify(c);
  assert.equal(view(c).mode, 'standard');
  assert.equal(JSON.stringify(c), before);
});
test('vier Kacheln in freigegebenen Positionen, Haus mittig', () => {
  const v = view();
  assert.equal(byTile(v, 'pv').slot, 'pv-top');
  assert.equal(byTile(v, 'pv2').slot, 'pv-bottom');
  assert.equal(byTile(v, 'grid').slot, 'grid-top');
  assert.equal(byTile(v, 'battery').slot, 'battery-bottom');
  assert.equal(v.home.slot, 'center');
});
test('PV-Rollen statt Feldreihenfolge bestimmen Position', () => {
  const c = base(); [c.pv, c.pv2] = [c.pv2, c.pv];
  const v = view(c);
  assert.equal(byTile(v, 'pv2').slot, 'pv-top');
  assert.equal(byTile(v, 'pv').slot, 'pv-bottom');
  assert.equal(v.pvTotal.valueW, 1800);
});
test('zwei AC-PV ohne DC-MPPT bleiben als zwei AC-Quellen erkennbar', () => {
  const c = base(); c.pv2.coupling = 'ac'; delete c.inverter.mppt_entity;
  const v = view(c);
  assert.equal(byTile(v, 'pv2').coupling, 'ac');
  assert.equal(byLine(v, 'ac-pv2').to, 'ac-bus');
  assert.equal(byLine(v, 'mppt'), undefined);
});
test('nur Eingang: 1000 W Kachel, kein erfundener DC-Buswert', () => {
  const c = base(); delete c.inverter.mppt_entity;
  const v = view(c);
  assert.equal(byTile(v, 'pv2').valueW, 1000);
  assert.equal(byTile(v, 'pv2').point, 'pv-input');
  assert.equal(byTile(v, 'pv2').details.length, 1);
  assert.equal(byLine(v, 'mppt').valueW, null);
  assert.equal(byLine(v, 'mppt').showValue, false);
  assert.equal(byLine(v, 'mppt').active, false);
});
test('nur Ausgang: 970 W und richtige Entität, kein erfundener Eingang', () => {
  const c = base(); delete c.pv2.entity;
  const v = view(c);
  const t = byTile(v, 'pv2');
  assert.equal(t.valueW, 970);
  assert.equal(t.point, 'mppt-output');
  assert.equal(t.entity, ids.mppt);
  assert.equal(t.details.length, 1);
  assert.equal(t.details[0].point, 'mppt-output');
  assert.equal(byLine(v, 'mppt').displayW, 970);
});
test('beide Messstellen einzeln, nicht doppelt addieren', () => {
  const v = view();
  assert.equal(byTile(v, 'pv2').valueW, 1000);
  assert.equal(byTile(v, 'pv2').details[1].valueW, 970);
  assert.equal(v.pvTotal.valueW, 1800);
  assert.equal(label(v.pvTotal, format), '≈ 1800 W');
});
test('berechneter Eingang: gültiger gemessener Ausgang ist Hauptwert', () => {
  const c = base(); c.inverter.calculated = ['pv2'];
  const t = byTile(view(c), 'pv2');
  assert.equal(t.entity, ids.mppt);
  assert.equal(label(t, format), '970 W');
  assert.equal(label(t.details[0], format), '≈ 1000 W');
});
test('gültige Null und fehlender Eingang unterscheiden', () => {
  const zero = byTile(view(base(), { ...values, pv2: 0 }), 'pv2');
  assert.equal(label(zero, format), '0 W');
  assert.equal(zero.point, 'pv-input');
  const missing = byTile(view(base(), { ...values, pv2: 'unavailable', mppt: 'unknown' }), 'pv2');
  assert.equal(label(missing, format), '—');
  assert.equal(missing.point, null);
});
test('0 W Netz: gültig und keine Animation; fehlendes Netz: unbekannt', () => {
  const idle = byLine(view(), 'grid');
  assert.equal(label(idle, format), '0 W');
  assert.equal(idle.animate, false);
  assert.equal(idle.forward, null);
  const missing = byLine(view(base(), { ...values, grid: 'unknown' }), 'grid');
  assert.equal(label(missing, format), '—');
  assert.equal(missing.active, false);
  assert.equal(missing.direction, 'unknown');
});
test('berechnete Anschlusswerte auch ohne bestätigte Messzeiten animieren, ≈ erhalten', () => {
  const c = base(); c.inverter.calculated = ['pv', 'mppt', 'ac', 'dc', 'grid', 'battery'];
  const v = view(c, { ...values, grid: 150 });
  for (const key of ['ac-pv', 'mppt', 'inverterAc', 'inverterDc', 'grid', 'battery']) {
    const l = byLine(v, key);
    assert.equal(l.timing, 'unverified', key);
    assert.equal(l.approximate, true, key);
    assert.equal(l.active, true, key);
    assert.equal(l.animate, true, key);
    assert.equal(l.forward, true, key);
    assert.ok(label(l, format).startsWith('≈ '), key);
  }
  assert.equal(v.sourceMix, null);
});
test('gemessene Anschlüsse und berechnete Richtungswechsel animieren gleich', () => {
  const c = base(); c.inverter.calculated = ['ac', 'mppt', 'pv'];
  const v = view(c, { ...values, grid: -100, ac: -350, dc: -300, battery: -600 });
  for (const key of ['grid', 'inverterAc', 'inverterDc', 'battery']) {
    const l = byLine(v, key);
    assert.equal(l.animate, true, key);
    assert.equal(l.forward, false, key);
  }
  assert.equal(byLine(v, 'battery').approximate, false);
  assert.equal(byLine(v, 'inverterAc').approximate, true);
});
test('Null, negative PV, fehlende und ausdrücklich zeitlich ungültige Werte bleiben ohne Animation', () => {
  const c = base(); c.inverter.calculated = ['pv', 'mppt', 'ac', 'dc', 'battery'];
  const v = view(c, { ...values, pv: -20, mppt: 'unknown', ac: 0, dc: 370, battery: 600 }, {
    policy: { nowMs: 10000, maxAgeMs: 1000, sampleTimes: { [ids.dc]: 8000, [ids.battery]: 11000 } }
  });
  for (const key of ['ac-pv', 'mppt', 'inverterAc', 'inverterDc', 'battery', 'grid']) {
    const l = byLine(v, key);
    assert.equal(l.animate, false, key);
    assert.equal(l.active, false, key);
    assert.equal(l.forward, null, key);
  }
  assert.equal(byLine(v, 'inverterAc').valueW, 0);
  assert.equal(byLine(v, 'inverterDc').status, 'stale');
  assert.equal(byLine(v, 'battery').status, 'future_time');
  delete c.inverter.mppt_entity;
  assert.equal(byLine(view(c), 'mppt').animate, false);
});
test('vollständige gesplittete Nettoanschlüsse animieren, unvollständige oder zeitlich unpassende nicht', () => {
  const c = base();
  c.grid = { power_import: 'sensor.imp', power_export: 'sensor.exp' };
  c.battery = { power_charge: 'sensor.charge', power_discharge: 'sensor.discharge' };
  const st = states(values);
  for (const [id, n] of Object.entries({ imp: 500, exp: 200, charge: 100, discharge: 500 }))
    st['sensor.' + id] = { state: String(n), attributes: { unit_of_measurement: 'W' } };
  const v = project(c, st);
  assert.equal(byLine(v, 'grid').animate, true);
  assert.equal(byLine(v, 'grid').forward, true);
  assert.equal(byLine(v, 'battery').animate, true);
  assert.equal(byLine(v, 'battery').forward, false);
  assert.equal(byLine(v, 'battery').approximate, true);
  const mismatch = project(c, st, { policy: { nowMs: 1000, maxSkewMs: 100,
    sampleTimes: { 'sensor.imp': 100, 'sensor.exp': 400 } } });
  assert.equal(byLine(mismatch, 'grid').status, 'time_mismatch');
  assert.equal(byLine(mismatch, 'grid').animate, false);
  delete st['sensor.charge'];
  const missing = project(c, st);
  assert.equal(byLine(missing, 'battery').valueW, null);
  assert.equal(byLine(missing, 'battery').animate, false);
});
test('Richtungswechsel an Netz, WR-AC, WR-DC und Akku', () => {
  const v = view(base(), { ...values, grid: -100, ac: -350, dc: -300, battery: -600 });
  assert.equal(byLine(v, 'grid').forward, false);
  assert.equal(byLine(v, 'inverterAc').forward, false);
  assert.equal(byLine(v, 'inverterDc').forward, false);
  assert.equal(byLine(v, 'battery').forward, false);
  assert.equal(label(byTile(v, 'battery'), format), '600 W');
  assert.equal(byTile(v, 'battery').direction, 'discharging');
});
test('nur direkter DC-Ladefall: Haus bleibt AC-Hauswert', () => {
  const v = view(base(), { pv: 0, pv2: 1000, mppt: 950, battery: 950, ac: 0, dc: 0, grid: 600 });
  assert.equal(label(v.home, format), '≈ 600 W');
  assert.equal(byLine(v, 'inverterAc').active, false);
  assert.equal(byLine(v, 'mppt').valueW, 950);
  assert.equal(byLine(v, 'battery').valueW, 950);
  assert.equal(v.sourceMix, null);
});
test('gemessene Hausleistung hat Vorrang, auch 0', () => {
  const c = base(); c.home = { entity: ids.home };
  const v = view(c, { ...values, home: 0 });
  assert.equal(label(v.home, format), '0 W');
  assert.equal(v.home.entity, ids.home);
  assert.equal(v.home.approximate, false);
});
test('fehlende Pflichtmessung: kein Rückfall auf alte Hausrechnung', () => {
  const v = view(base(), { ...values, ac: 'unknown' });
  assert.equal(v.home.valueW, null);
  assert.equal(label(v.home, format), '—');
});
test('compact:auto erst bei bekannter Kartenbreite aktivieren, unter 600 sicher sperren', () => {
  const c = { ...base(), compact: 'auto' };
  assert.equal(view(c).mode, 'pending');
  assert.equal(view(c, values, { width: 0 }).mode, 'pending');
  assert.equal(view(c, values, { width: 599 }).mode, 'unsupported');
  assert.equal(view(c, values, { width: 600 }).mode, 'hybrid');
  assert.equal(view({ ...c, compact: false }, values, { width: 304 }).mode, 'hybrid');
});
test('3D entspricht dem normalen Messpunktvertrag; kompakt, grid:inverter und ungültiger Block sind keine Altkarte', () => {
  assert.deepEqual(view({ ...base(), style: '3d' }), view());
  assert.equal(view({ ...base(), style: '3d', compact: 'auto' }, values, { width: 599 }).mode, 'unsupported');
  assert.equal(view({ ...base(), style: '3d', compact: 'auto' }, values, { width: 600 }).mode, 'hybrid');
  for (const c of [{ ...base(), compact: true },
    { ...base(), inverter: { ...base().inverter, grid: 'inverter' } }]) {
    const v = view(c);
    assert.equal(v.mode, 'unsupported');
    assert.equal(v.tiles, undefined);
  }
  assert.equal(view({ ...base(), inverter: {} }).mode, 'invalid');
});
test('Minimalblock: keine künstlichen PV-, Netz- oder Akku-Kacheln', () => {
  const v = view({ inverter: { entity: ids.ac } }, { ac: 0 });
  assert.equal(v.tiles.length, 0);
  assert.equal(v.home.valueW, null);
  assert.equal(byLine(v, 'inverterAc').valueW, 0);
  assert.equal(byLine(v, 'inverterDc').showValue, false);
});

test('getrennte Richtungssensoren: kein einzelner Sensor als saldierter Messwert', () => {
  const c = base(); c.grid = { power_import: 'sensor.imp', power_export: 'sensor.exp' };
  const st = states(values);
  st['sensor.imp'] = { state: '500', attributes: { unit_of_measurement: 'W' } };
  st['sensor.exp'] = { state: '200', attributes: { unit_of_measurement: 'W' } };
  const v = project(c, st);
  const grid = byTile(v, 'grid');
  assert.equal(grid.valueW, 300);
  assert.equal(grid.entity, null);
  assert.equal(grid.details[0].entity, null);
  assert.deepEqual(Array.from(grid.details[0].sources), ['sensor.imp', 'sensor.exp']);
  assert.equal(label(grid, format), '≈ 300 W');
});

test('Optionale AC-Beschriftungen ändern weder Bilanz, DC-Wert, Detailwerte noch Flussrichtung',()=>{
  for(const style of ['flach','3d'])for(const sign of [1,-1,0]){
    const c=base();c.style=style;c.inverter.calculated=['ac'];
    const v={...values,ac:sign*350,dc:sign*370};
    const before=view(c,v), shown=view({...c,inverter:{...c.inverter,show_ac_value:true}},v);
    assert.deepEqual(shown,before);
    const hidden=view({...c,inverter:{...c.inverter,show_ac_value:false}},v);
    const ac=byLine(hidden,'inverterAc');assert.equal(ac.showLabel,false);
    assert.equal(ac.showValue,true);
    // Beide Vergleichsobjekte im Test-Kontext erzeugen (die Projektion läuft in einer VM).
    const {showLabel,...rest}=ac;assert.deepEqual(rest,{...byLine(before,'inverterAc')});
    assert.deepEqual(byLine(hidden,'inverterDc'),byLine(before,'inverterDc'));
    assert.deepEqual(hidden.home,before.home);assert.deepEqual(hidden.tiles,before.tiles);
    assert.deepEqual(hidden.dependencies,before.dependencies);
    assert.equal(ac.animate,sign!==0);assert.equal(ac.approximate,true);
  }
  for(const style of ['flach','3d'])for(const pv2Ac of [false,true])for(const calculated of [false,true]){
    const c=base();c.style=style;
    if(pv2Ac){c.pv2.coupling='ac';delete c.inverter.mppt_entity;}
    if(calculated)c.inverter.calculated=['pv','pv2'];
    const before=view(c);
    assert.deepEqual(view({...c,pv:{...c.pv,show_line_value:true},pv2:{...c.pv2,show_line_value:true}}),before);
    for(const roles of [['pv'],['pv2'],['pv','pv2']]){
      const cfg={...c};
      for(const role of roles)cfg[role]={...c[role],show_line_value:false};
      const hidden=view(cfg);
      const expected=JSON.parse(JSON.stringify(before));
      for(const role of roles){
        const line=expected.lines.find(l=>l.key==='ac-'+role);
        if(line)line.showLabel=false;
      }
      assert.deepEqual(JSON.parse(JSON.stringify(hidden)),expected);
    }
  }
});
