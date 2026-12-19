const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ WD: {} });
vm.runInContext(readFileSync(path.join(root, 'src/flow-hybrid.js'), 'utf8'), context, { filename: 'src/flow-hybrid.js' });
const { normalize, calculate } = context.WD.flowHybrid;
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
const state = (v, unit = 'W') => ({ state: v, attributes: { unit_of_measurement: unit, device_class: 'power' } });
const states = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [ids[k], x && typeof x === 'object' ? x : state(x)]));
const model = (c = base(), v = values, policy = {}) => {
  const n = normalize(c);
  assert.equal(n.mode, 'hybrid');
  return calculate(n, states(v), policy).model;
};
const w = (m, k) => m[k].valueW;

// Die 15 kanonischen AC-Referenzen der unveränderten Victron-Testseite.
// Alte synthetische WR-Vorzeichen ausschließlich an der Eingabegrenze umkehren.
const html = readFileSync(path.join(root, 'test/flow-victron.html'), 'utf8');
const fixture = JSON.parse(html.match(/^const fixture = (\{[\s\S]*?\n\});$/m)[1]);
assert.equal(fixture.cases.length, 15);
assert.deepEqual(fixture.cases.map(c => c.id), Array.from({ length: 15 }, (_, i) => 'L' + String(i + 1).padStart(2, '0')));
for (const c of fixture.cases) test('Victron ' + c.id + ': ' + c.description, () => {
  const i = c.inputW, e = c.expectedW;
  const m = model(base(), { pv: i.acPv, pv2: i.dcPvInput, mppt: i.mpptOutput, ac: -i.inverterAc,
    dc: -i.inverterDc, grid: i.grid, battery: i.battery });
  assert.equal(w(m, 'home'), e.acHome);
  assert.equal(w(m, 'pvCombined'), e.pvCombinedInputReference);
  assert.equal(w(m, 'mpptDifference'), e.mpptDifference);
  assert.equal(w(m, 'inverterDifference'), e.inverterDifference);
  assert.equal(w(m, 'dcResidual'), i.dcResidual);
  assert.equal(m.lines.inverterAc.direction, i.inverterAc === 0 ? 'idle' : i.inverterAc < 0 ? 'inverter-to-ac' : 'ac-to-inverter');
  assert.equal(m.lines.inverterDc.direction, i.inverterDc === 0 ? 'idle' : i.inverterDc < 0 ? 'dc-to-inverter' : 'inverter-to-dc');
  assert.equal(w(m, 'sourceAttribution'), null);
  assert.equal(w(m, 'verifiedInverterLoss'), null);
});

test('Alt-Konfiguration ohne inverter bleibt unberührt', () => {
  const c = { pv: { entity: ids.pv }, pv2: { entity: ids.pv2, add_to_home: true }, style: '3d', compact: 'auto' };
  const before = JSON.stringify(c);
  const n = normalize(c);
  assert.equal(n.mode, 'standard');
  assert.equal(calculate(n, states(values)).model, null);
  assert.equal(JSON.stringify(c), before);
});
test('Nur inverter.entity ist Pflicht; grid default home', () => {
  const n = normalize({ inverter: { entity: ids.ac } });
  assert.equal(n.mode, 'hybrid');
  assert.equal(n.grid, 'home');
  assert.deepEqual(Array.from(n.dependencies), [ids.ac]);
  assert.equal(calculate(n, states({ ac: 0 })).model.home.valueW, null);
});
test('explizit leerer oder fehlerhafter inverter-Block ist kein Standardmodus', () => {
  for (const inverter of [null, {}, { entity: 'invalid' }, { entity: false }]) assert.equal(normalize({ inverter }).mode, 'invalid');
});
test('grid: inverter ist reserviert; unbekannter Wert ungültig', () => {
  const c = base(); c.inverter.grid = 'inverter';
  assert.equal(normalize(c).mode, 'unsupported');
  c.inverter.grid = 'typo'; assert.equal(normalize(c).mode, 'invalid');
});
test('3D nutzt dasselbe Leistungsmodell; Kurzansicht bleibt gesperrt', () => {
  const normal = normalize(base()), threeD = normalize({ ...base(), style: '3d' });
  assert.equal(threeD.mode, 'hybrid');
  assert.deepEqual(calculate(threeD, states(values)), calculate(normal, states(values)));
  for (const options of [{compact: true}, {compact: 'immer'}, {compact: 'info'}, {style: '3d', compact: true}]) {
    const n = normalize({ ...base(), ...options });
    assert.equal(n.mode, 'unsupported');
    assert.equal(calculate(n, states(values)).model, null);
  }
  assert.equal(normalize({ ...base(), compact: 'auto' }, 'compact').mode, 'unsupported');
  assert.equal(normalize({ ...base(), compact: 'auto' }, 'normal').mode, 'hybrid');
});
test('vorhandene, inkompatible AC-Topologie bleibt explizit unsupported', () => {
  for (const o of [{pv_to_battery: 'direkt'}, {pv2: {...base().pv2, to_battery: 1}}, {pv2: {...base().pv2, add_to_home: true}},
    {grid2: {entity: 'sensor.other'}}, {battery: {...base().battery, behind_meter: true}}, {batteries: [{power: 'sensor.other'}]}]) {
    assert.equal(normalize({ ...base(), ...o }).mode, 'unsupported');
  }
});
test('unbekanntes coupling und calculated-Rolle ablehnen', () => {
  const c = base(); c.pv2.coupling = 'ACDC';
  assert.equal(normalize(c).mode, 'invalid');
  c.pv2.coupling = 'dc'; c.inverter.calculated = ['typo'];
  assert.equal(normalize(c).mode, 'invalid');
  c.inverter.calculated = 'dc'; assert.equal(normalize(c).mode, 'invalid');
});
test('keine doppelten Sensorrollen oder zwei DC-Anlagen am selben MPPT', () => {
  const c = base(); c.inverter.mppt_entity = ids.pv2;
  assert.equal(normalize(c).mode, 'invalid');
  c.inverter.mppt_entity = ids.mppt; c.pv.coupling = 'dc';
  assert.equal(normalize(c).mode, 'unsupported');
});
test('MPPT ohne DC-Rolle oder DC-Rolle ohne beide Sensoren nicht still ignorieren', () => {
  const c = base(); delete c.pv2;
  assert.equal(normalize(c).mode, 'invalid');
  c.pv2 = { coupling: 'dc' }; delete c.inverter.mppt_entity;
  assert.equal(normalize(c).mode, 'invalid');
});
test('nur DC-Eingang: PV bekannt, DC-Bus nicht gemessen', () => {
  const c = base(); delete c.inverter.mppt_entity;
  const m = model(c);
  assert.equal(w(m, 'dcGeneration'), 1000);
  assert.equal(m.dcMeasurement, 'pv-input');
  assert.equal(w(m, 'pvCombined'), 1800);
  assert.equal(m.lines.mppt.valueW, null);
  assert.equal(w(m, 'dcResidual'), null);
  assert.equal(w(m, 'home'), 1150);
});
test('nur MPPT-Ausgang: kein erfundener PV-Eingang', () => {
  const c = base(); delete c.pv2.entity;
  const m = model(c);
  assert.equal(m.measurements.pv2.valueW, null);
  assert.equal(w(m, 'dcGeneration'), 970);
  assert.equal(m.dcMeasurement, 'mppt-output');
  assert.equal(w(m, 'pvCombined'), 1770);
  assert.equal(m.lines.mppt.valueW, 970);
  assert.equal(w(m, 'mpptDifference'), null);
});
test('beide DC-Messpunkte: nur PV-Eingang zählt zur Erzeugung', () => {
  const m = model();
  assert.equal(w(m, 'pvCombined'), 1800);
  assert.equal(w(m, 'dcGeneration'), 1000);
  assert.equal(m.dcMeasurement, 'pv-input');
  assert.equal(m.lines.mppt.valueW, 970);
  assert.equal(w(m, 'mpptDifference'), 30);
  assert.equal(w(m, 'dcResidual'), 0);
});
test('gemessener MPPT-Ausgang hat Vorrang vor berechnetem PV-Eingang', () => {
  const c = base(); c.inverter.calculated = ['pv2'];
  const m = model(c);
  assert.equal(w(m, 'dcGeneration'), 970);
  assert.equal(m.dcMeasurement, 'mppt-output');
  assert.equal(m.dcGeneration.status, 'measured');
  assert.equal(m.measurements.pv2.status, 'calculated');
});
test('berechneter MPPT-Ausgang ist als solcher markiert', () => {
  const c = base(); c.inverter.calculated = ['mppt', 'dc'];
  const m = model(c);
  assert.equal(m.dcMeasurement, 'pv-input');
  assert.equal(m.lines.mppt.status, 'calculated');
  assert.equal(m.lines.inverterDc.status, 'calculated');
  assert.equal(m.inverterDifference.status, 'calculated');
});
test('gemessene Null am PV-Eingang ist kein Fallback auf MPPT', () => {
  const m = model(base(), {...values, pv2: 0});
  assert.equal(w(m, 'dcGeneration'), 0);
  assert.equal(m.dcMeasurement, 'pv-input');
  assert.equal(w(m, 'pvCombined'), 800);
  assert.equal(m.dcGeneration.status, 'measured');
});
test('ausgefallener Eingang: noch vorhandener MPPT-Ausgang bleibt nutzbar', () => {
  const m = model(base(), {...values, pv2: 'unavailable'});
  assert.equal(m.measurements.pv2.status, 'unavailable');
  assert.equal(w(m, 'dcGeneration'), 970);
  assert.equal(m.dcMeasurement, 'mppt-output');
  assert.equal(w(m, 'mpptDifference'), null);
});
test('beide DC-Werte unbekannt: keine 0-W-Erzeugung und keine Teilsumme als Gesamtsumme', () => {
  const m = model(base(), {...values, pv2: 'unknown', mppt: null});
  assert.equal(w(m, 'dcGeneration'), null);
  assert.equal(m.dcMeasurement, null);
  assert.equal(w(m, 'pvCombined'), null);
  assert.equal(m.lines.mppt.direction, 'unknown');
  assert.equal(w(m, 'home'), 1150);
});
test('nur DC-PV lädt Batterie; AC-Hausverbrauch bleibt der Netzbezug', () => {
  const c = base(); delete c.pv; c.pv2.entity = ids.pv2;
  const m = model(c, {pv2: 1000, mppt: 950, battery: 950, ac: 0, dc: 0, grid: 600});
  assert.equal(w(m, 'home'), 600);
  assert.equal(w(m, 'pvCombined'), 1000);
  assert.equal(m.lines.battery.direction, 'dc-to-battery');
  assert.equal(m.lines.inverterAc.direction, 'idle');
  assert.equal(w(m, 'sourceAttribution'), null);
});
test('AC-Richtungswechsel und Export: WR-Abgabe ist nicht Hausverbrauch', () => {
  const m = model(base(), {...values, pv: 0, grid: -500, ac: 850, dc: 900, battery: 70});
  assert.equal(w(m, 'home'), 350);
  assert.equal(m.lines.inverterAc.direction, 'inverter-to-ac');
  assert.equal(m.lines.grid.direction, 'ac-to-grid');
  const n = model(base(), {...values, pv: 0, grid: 1000, ac: -700, dc: -650});
  assert.equal(w(n, 'home'), 300);
  assert.equal(n.lines.inverterAc.direction, 'ac-to-inverter');
  assert.equal(n.lines.inverterDc.direction, 'inverter-to-dc');
});
test('fehlender AC-WR-Sensor entwertet nur abhängige Hausbilanz', () => {
  const m = model(base(), {...values, ac: undefined});
  assert.equal(w(m, 'home'), null);
  assert.equal(m.lines.inverterAc.direction, 'unknown');
  assert.equal(w(m, 'dcGeneration'), 1000);
});
test('fehlender Netz-/Batteriesensor wird nicht als 0 behandelt', () => {
  const m = model(base(), {...values, grid: undefined, battery: undefined});
  assert.equal(w(m, 'home'), null);
  assert.equal(m.lines.grid.valueW, null);
  assert.equal(m.lines.battery.valueW, null);
  assert.equal(w(m, 'dcResidual'), null);
});
test('echte Null an Netz und Batterie bleibt idle', () => {
  const m = model(base(), {...values, grid: 0, battery: 0});
  assert.equal(m.lines.grid.direction, 'idle');
  assert.equal(m.lines.battery.direction, 'idle');
  assert.equal(m.lines.grid.valueW, 0);
});
test('gemessener unabhängiger Hauswert hat Vorrang, auch bei 0', () => {
  const c = base(); c.home = { entity: ids.home };
  const m = model(c, {...values, home: 0});
  assert.equal(w(m, 'home'), 0);
  assert.equal(m.home.status, 'measured');
  assert.equal(w(m, 'houseCalculated'), 1150);
});
test('berechneter Haushelfer ersetzt nicht verfügbare bessere AC-Bilanz', () => {
  const c = base(); c.home = { entity: ids.home }; c.inverter.calculated = ['home'];
  assert.equal(w(model(c, {...values, home: 500}), 'home'), 1150);
  const m = model(c, {...values, ac: 'unavailable', home: 500});
  assert.equal(w(m, 'home'), 500);
  assert.equal(m.home.status, 'calculated');
});
test('negative Hausbilanz wird nicht auf 0 geklemmt', () => {
  const m = model(base(), {...values, pv: 0, grid: -500, ac: 100});
  assert.equal(w(m, 'home'), null);
  assert.equal(m.houseCalculated.status, 'implausible');
});
test('Einheiten W/kW/MW und fehlende Einheit', () => {
  const m = model(base(), {...values, pv: state('0.8', 'kW'), dc: state('0.00037', 'MW'), battery: {state: '600', attributes: {}}});
  assert.equal(w(m, 'home'), 1150);
  assert.equal(m.measurements.battery.valueW, 600);
  assert.ok(Math.abs(m.measurements.dc.valueW - 370) < 1e-8);
});
test('ungültige Zustände, Energieeinheiten und nichtendliche Werte werden unbekannt', () => {
  for (const invalid of [true, '', '2 W', '3abc', Infinity, NaN, state('1', 'kWh'), state('1', 'mW'),
    {state:'10', attributes:{unit_of_measurement:'W', device_class:'energy'}}, {state:'1', entity_id:'sensor.other'}]) {
    assert.equal(model(base(), {...values, pv2: invalid}).measurements.pv2.valueW, null);
  }
});
test('Vorzeichen-Normalisierung einschließlich optionaler WR-Invertierung', () => {
  const c = base(); c.pv2.invert = true; c.grid.invert = true; c.battery.invert = true;
  c.inverter.invert = true; c.inverter.dc_invert = true; c.inverter.mppt_invert = true;
  const m = model(c, {...values, pv2: -1000, ac: -350, dc: -370, grid: -200, battery: -600, mppt: -970});
  assert.equal(w(m, 'home'), 1350);
  assert.equal(w(m, 'dcGeneration'), 1000);
  assert.equal(w(m, 'dcResidual'), 0);
  assert.equal(m.lines.battery.direction, 'dc-to-battery');
});
test('positive Solar-Rollen: negative Werte nicht als Erzeugung behandeln', () => {
  const m = model(base(), {...values, pv: -800, pv2: -1000, mppt: -970});
  assert.equal(w(m, 'home'), null);
  assert.equal(w(m, 'dcGeneration'), null);
});
test('zwei AC-PV-Anlagen werden addiert; Kopplung default ac', () => {
  const c = base(); delete c.inverter.mppt_entity; delete c.pv.coupling; delete c.pv2.coupling;
  const m = model(c);
  assert.equal(w(m, 'acPv'), 1800);
  assert.equal(w(m, 'pvCombined'), 1800);
  assert.equal(w(m, 'home'), 2150);
});
test('Netz-Splitsensoren: beide Richtungen erforderlich, Netto-Sensor hat Vorrang', () => {
  const c = base(); c.grid = { power_import: 'sensor.import_w', power_export: 'sensor.export_w' };
  const data = {...states(values), 'sensor.import_w': state(700), 'sensor.export_w': state(200)};
  let m = calculate(normalize(c), data).model;
  assert.equal(m.measurements.grid.valueW, 500);
  assert.equal(m.measurements.grid.status, 'calculated');
  delete data['sensor.export_w']; m = calculate(normalize(c), data).model;
  assert.equal(m.measurements.grid.valueW, null);
  c.grid.entity = ids.grid;
  assert.equal(calculate(normalize(c), data).model.measurements.grid.valueW, 0);
});
test('Batteriesplitsensoren: kein erfundener Entladewert bei fehlender Richtung', () => {
  const c = base(); c.battery = { power_charge: 'sensor.charge_w', power_discharge: 'sensor.discharge_w' };
  const data = {...states(values), 'sensor.charge_w': state(800), 'sensor.discharge_w': state(200)};
  assert.equal(calculate(normalize(c), data).model.measurements.battery.valueW, 600);
  delete c.battery.power_discharge;
  assert.equal(calculate(normalize(c), data).model.measurements.battery.valueW, null);
});
test('keine implizite Zeitqualität aus HA-Zuständen', () => {
  const sample = state(350); sample.last_updated = '2026-01-01T00:00:00Z';
  const m = model(base(), {...values, ac: sample});
  assert.equal(m.home.timing, 'unverified');
  assert.equal(m.measurements.ac.timing, 'unverified');
  assert.equal(m.home.status, 'calculated');
});
test('explizite synthetische Messzeiten: kohärente Bilanz oder unbekannt bei Zeitversatz', () => {
  const sampleTimes = Object.fromEntries(Object.values(ids).map(id => [id, 99000]));
  const policy = {nowMs:100000, maxAgeMs:20000, maxSkewMs:1000, sampleTimes};
  assert.equal(model(base(), values, policy).home.timing, 'coherent');
  sampleTimes[ids.ac] = 95000;
  const m = model(base(), values, policy);
  assert.equal(m.home.status, 'time_mismatch');
  assert.equal(m.lines.inverterAc.valueW, 350);
  assert.equal(w(m, 'home'), null);
});
test('explizit veraltete oder zukünftige Messzeit ist nicht gültig', () => {
  const p = {nowMs:100000, maxAgeMs:20000, sampleTimes:{[ids.ac]:50000}};
  assert.equal(model(base(), values, p).measurements.ac.status, 'stale');
  p.sampleTimes[ids.ac] = 100001;
  assert.equal(model(base(), values, p).measurements.ac.status, 'future_time');
});
test('Formelreste sind keine gemessenen Verluste und keine PV-Quellanteile', () => {
  const m = model(base(), {...values, mppt: 950, battery: 100, dc: 300, ac: 280});
  assert.equal(w(m, 'dcResidual'), 550);
  assert.equal(w(m, 'inverterDifference'), 20);
  assert.equal(w(m, 'sourceAttribution'), null);
  assert.equal(w(m, 'verifiedInverterLoss'), null);
});
test('Konfiguration und Eingangszustände bleiben unverändert', () => {
  const c = base(), data = states(values);
  const before = JSON.stringify([c, data]);
  calculate(normalize(c), data);
  assert.equal(JSON.stringify([c, data]), before);
});
test('DC-PV kann auch die erste PV-Rolle sein, nur MPPT-Ausgang reicht', () => {
  const c = base(); c.pv = { coupling: 'dc' }; delete c.pv2;
  const m = model(c, {mppt: 950, battery: 950, ac: 0, dc: 0, grid: 600});
  assert.equal(w(m, 'dcGeneration'), 950);
  assert.equal(m.dcMeasurement, 'mppt-output');
  assert.equal(w(m, 'pvCombined'), 950);
  assert.equal(w(m, 'home'), 600);
});
test('gemessene 0 W am MPPT-Ausgang bleiben bei ausgefallenem Eingang gültig', () => {
  const m = model(base(), {...values, pv2:'unknown', mppt:0});
  assert.equal(w(m, 'dcGeneration'), 0);
  assert.equal(m.dcMeasurement, 'mppt-output');
  assert.equal(m.lines.mppt.direction, 'idle');
});
test('Eingangsausfall ohne MPPT-Sensor bleibt unavailable, nicht unconfigured', () => {
  const c = base(); delete c.inverter.mppt_entity;
  const m = model(c, {...values, pv2:'unavailable'});
  assert.equal(m.dcGeneration.status, 'unavailable');
  assert.equal(w(m, 'dcGeneration'), null);
});
test('doppelte Entität innerhalb gerichteter Netzwerte wird verhindert', () => {
  const c = base(); c.grid = {power_import:'sensor.same', power_export:'sensor.same'};
  assert.equal(normalize(c).mode, 'invalid');
});
test('kein MPPT-Wert wird aus der AC-WR-Leistung oder Akku-Leistung abgeleitet', () => {
  const c = base(); delete c.inverter.mppt_entity;
  const m = model(c, {...values, pv2:'unavailable'});
  assert.equal(w(m, 'dcGeneration'), null);
  assert.equal(m.lines.mppt.valueW, null);
  assert.equal(w(m, 'dcResidual'), null);
  assert.equal(w(m, 'home'), 1150);
});


test('kleine negative Ruhesensorwerte werden zu 0 W, echte negative PV-Werte bleiben ungültig', () => {
  const c=base(); c.home={entity:ids.home};
  const tiny=model(c,{...values,pv:-1,pv2:-2,mppt:-3,home:-1});
  for (const role of ['pv', 'pv2', 'mppt', 'home']) {
    assert.equal(tiny.measurements[role].valueW, 0);
    assert.equal(tiny.measurements[role].status, 'measured');
  }
  assert.equal(w(tiny,'home'),0);
  const clear=model(c,{...values,pv:-11,pv2:-11,mppt:-11,home:-11});
  assert.equal(clear.measurements.pv.valueW,null); assert.equal(clear.measurements.pv2.valueW,null); assert.equal(clear.measurements.mppt.valueW,null); assert.equal(clear.measurements.home.valueW,null);
});
