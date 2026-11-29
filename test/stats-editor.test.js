const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Formular der Statistik-Karte ohne Home Assistant: nur Schema und die Umrechnung zwischen YAML und Formular (toData/fromData)
const root = path.resolve(__dirname, '..');
const elements = new Map();
class HTMLElement {
  constructor() { this.style = { setProperty() {}, removeProperty() {} }; }
  attachShadow() { this.shadowRoot = { innerHTML: '', querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {} }; }
  getAttribute() { return null; }
  setAttribute() {}
}
const context = vm.createContext({
  window: { addEventListener() {} },
  document: { addEventListener() {} },
  navigator: { userAgent: '' },
  HTMLElement,
  customElements: { get: (name) => elements.get(name), define: (name, value) => elements.set(name, value) },
  setTimeout() {},
  clearTimeout() {},
});
const load = (file) => vm.runInContext(readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
load('src/common.js');
vm.runInContext('globalThis.WD = WD', context);
load('src/i18n.js');
load('src/wizard.js');
load('src/editor-kit.js');
load('src/stats-editor.js');
const { WD } = context;
const plain = (o) => JSON.parse(JSON.stringify(o));

test('baseload_avg_price is a dropdown with the simple and the import-weighted average', () => {
  const f = WD.statsForm(), field = f.schema.find((s) => s.name === 'baseload_avg_price');
  assert.ok(field, 'field exists');
  assert.deepEqual(plain(field.selector.select.options.map((o) => o.value)), ['avg', 'import']);
  // direkt unter hourly_pricing, wie bisher
  const i = f.schema.findIndex((s) => s.name === 'hourly_pricing');
  assert.equal(f.schema[i + 1].name, 'baseload_avg_price');
});

test('baseload_avg_price: true in YAML shows as the simple average and is written back as boolean true', () => {
  const f = WD.statsForm();
  assert.equal(f.toData({ type: 'x', baseload_avg_price: true }).baseload_avg_price, 'avg');
  const back = f.fromData({ type: 'x', baseload_avg_price: 'avg' });
  assert.equal(back.baseload_avg_price, true);
  assert.equal(typeof back.baseload_avg_price, 'boolean');
});

test('baseload_avg_price: import passes through unchanged in both directions', () => {
  const f = WD.statsForm();
  assert.equal(f.toData({ baseload_avg_price: 'import' }).baseload_avg_price, 'import');
  assert.equal(f.fromData({ baseload_avg_price: 'import' }).baseload_avg_price, 'import');
});

test('clearing the dropdown removes baseload_avg_price, other values stay as written', () => {
  const f = WD.statsForm();
  for (const v of ['', undefined, null]) assert.ok(!('baseload_avg_price' in f.fromData({ title: 'S', baseload_avg_price: v })), JSON.stringify(v));
  // Werte, die die Karte als "aus" behandelt, schreibt das Formular nicht um
  for (const v of [false, 'true', 1]) {
    assert.equal(f.toData({ baseload_avg_price: v }).baseload_avg_price, v);
    assert.equal(f.fromData({ baseload_avg_price: v }).baseload_avg_price, v);
  }
  // ohne die Option: Konfiguration bleibt dasselbe Objekt
  const c = { title: 'S' };
  assert.equal(f.toData(c), c);
  assert.deepEqual(plain(f.fromData(c)), { title: 'S' });
});

test('baseload_import_entity: entity picker only when baseload_avg_price is import, right below it', () => {
  const names = (c) => WD.statsForm(c).schema.map((s) => s.name);
  for (const c of [undefined, {}, { baseload_avg_price: true }, { baseload_avg_price: 'avg' }, { baseload_avg_price: false }, { baseload_avg_price: 'Import' }]) {
    assert.ok(!names(c).includes('baseload_import_entity'), JSON.stringify(c));
  }
  const n = names({ baseload_avg_price: 'import' }), i = n.indexOf('baseload_avg_price');
  assert.equal(n[i + 1], 'baseload_import_entity');
  const field = WD.statsForm({ baseload_avg_price: 'import' }).schema[i + 1];
  assert.deepEqual(plain(field.selector), { entity: { domain: ['sensor'] } });
  // Formular baut nach jeder Änderung neu, damit das Feld erscheint und verschwindet
  assert.equal(WD.statsForm().dynamic, true);
});

test('baseload_import_entity has a label and a helper text', () => {
  const f = WD.statsForm({ baseload_avg_price: 'import' }), s = { name: 'baseload_import_entity' };
  assert.notEqual(f.computeLabel(s), 'baseload_import_entity');
  assert.ok(f.computeHelper(s));
});
