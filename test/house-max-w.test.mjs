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

test('D3.house scales window lighting with optional maxW parameter', () => {
  const src = { pv: 100, bat: 0, imp: 0 };
  const def200 = D3.house(200, src, 'h1', 'sattel', true, 'Haus');
  const low200 = D3.house(200, src, 'h2', 'sattel', true, 'Haus', 200);
  const countOn = (svg) => (svg.match(/url\(#h\don\)/g) || []).length;
  assert.equal(countOn(def200), 1);
  assert.equal(countOn(low200), 5);
});
