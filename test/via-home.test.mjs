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

function runRoutes(cfg) {
  const c = new Card();
  c.setConfig(Object.assign({ style: '3d', pv: { entity: 'sensor.pv' }, grid: { entity: 'sensor.grid' }, battery: { power: 'sensor.bat' } }, cfg));
  const calls = {};
  c._link = (k, active, forward, color, power) => { calls[k] = { active, forward, color, power }; };
  c._routes3d({
    bats: [{ b: c._c.battery, i: 0, p: 1000, out: null }],
    gImp: 400, gExp: 0, p1Home: 200, p2Home: 0, p1Bat: 600, p1Exp: 0, p2Exp: 0, pv2Bat: 0,
  });
  return calls;
}

test('via_home routes 3D flows via house without changing pv.feed_in_via_home', () => {
  const def = runRoutes({});
  assert.equal(def['r:pv:bat'].active, true);
  assert.equal(def['r:grid:bat'].active, true);
  assert.equal(def.bat.active, false);

  const pvOnly = runRoutes({ pv: { entity: 'sensor.pv', feed_in_via_home: true } });
  assert.equal(pvOnly['r:pv:bat'].active, true);
  assert.equal(pvOnly.pv.power, 200);

  const vh = runRoutes({ via_home: true });
  assert.equal(vh['r:pv:bat'].active, false);
  assert.equal(vh['r:grid:bat'].active, false);
  assert.equal(vh.pv.power, 800);
  assert.equal(vh.bat.active, true);
  assert.equal(vh.bat.forward, false);
  assert.equal(vh.bat.power, 1000);
});
