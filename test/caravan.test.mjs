import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../dist/energy-cockpit.js', import.meta.url), 'utf8');
const sandbox = {
  window: { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), customCards: [] },
  document: { createElement: () => ({ style: {}, content: {} }), addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] },
  navigator: { userAgent: '', language: 'de-DE' },
  customElements: { get: () => null, define() {} },
  HTMLElement: class {},
  CustomEvent: class {},
  requestAnimationFrame: () => 0,
  cancelAnimationFrame() {},
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  localStorage: { getItem: () => null, setItem() {} },
  Intl, Date, Math, JSON, Object, Array, Number, String, Boolean, RegExp, Set, Map, WeakMap, Promise, Error, URL, console, setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 },
};
vm.runInNewContext(code, sandbox);
const D3 = sandbox.WD.D3;

test('D3.house renders caravan model for form caravan without affecting sattel or modern', () => {
  const src = { pv: 200, bat: 100, imp: 50 };
  const sattel = D3.house(350, src, 't1', 'sattel', true, 'Haus');
  const modern = D3.house(350, src, 't2', 'modern', true, 'Haus');
  const caravan = D3.house(350, src, 't3', 'caravan', true, 'Wohnwagen');

  assert.ok(caravan.includes('viewBox='));
  assert.notEqual(caravan, sattel);
  assert.notEqual(caravan, modern);
  assert.ok(caravan.includes('#ef4444'), 'caravan renders rear tail lights');
  assert.ok(caravan.includes('r="11"'), 'caravan renders wheel');
});
