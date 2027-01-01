import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../dist/energy-cockpit.js', import.meta.url), 'utf8');
const el = new Map();
const sandbox = {
  window: { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), customCards: [] },
  document: { createElement: () => ({ style: {}, content: {} }), addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] },
  navigator: { userAgent: '', language: 'de-DE' },
  customElements: { get: () => el.get('energy-cockpit-flow-card'), define: (n, c) => el.set(n, c) },
  HTMLElement: class {
    constructor() { this._a = new Map(); this.style = { setProperty() {}, removeProperty() {} }; }
    getAttribute(k) { return this._a.get(k) ?? null; }
    setAttribute(k, v) { this._a.set(k, v); }
    attachShadow() { return (this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }); }
    getBoundingClientRect() { return { width: 1000, top: 0 }; }
  },
  CustomEvent: class {},
  requestAnimationFrame: () => 0,
  cancelAnimationFrame() {},
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  localStorage: { getItem: () => null, setItem() {} },
  Intl, Date, Math, JSON, Object, Array, Number, String, Boolean, RegExp, Set, Map, WeakMap, Promise, Error, URL, console, setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 },
};
vm.runInNewContext(code, sandbox);
const Card = el.get('energy-cockpit-flow-card');

test('threshold_w configures active threshold for 3D routes without altering default 10W', () => {
  const run = (cfg) => {
    const c = new Card();
    c.setConfig(Object.assign({ style: '3d', pv: { entity: 'sensor.pv' }, grid: { entity: 'sensor.grid' } }, cfg));
    const calls = {};
    c._link = (k, active) => { calls[k] = active; };
    c._routes3d({ bats: [], gImp: 5, gExp: 0, p1Home: 5, p2Home: 0, p1Bat: 0, p1Exp: 0, p2Exp: 0, pv2Bat: 0 });
    return calls;
  };
  assert.equal(run({}).pv, false);
  assert.equal(run({ threshold_w: 1 }).pv, true);
  assert.equal(run({ threshold_w: 1 }).grid, true);
});
