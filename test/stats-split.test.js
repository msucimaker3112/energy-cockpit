const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Herkunft des Verbrauchs für Donut und Verlauf (#163): Netzladung der Batterie darf nicht doppelt zählen
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: { addEventListener() {} }, document: { addEventListener() {} }, navigator: { userAgent: '' }, setTimeout() {}, clearTimeout() {} });
vm.runInContext(readFileSync(path.join(root, 'src/common.js'), 'utf8'), context, { filename: 'src/common.js' });
vm.runInContext('globalThis.WD = WD', context);
const { WD } = context;
const cons = (o) => o.pv + o.imp - o.exp - o.chg + o.dis;
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.05, `${a} ist nicht ${b}`);

test('#163: Batterie lädt nachts aus dem Netz, die Segmente summieren sich auf den Verbrauch', () => {
  const o = { pv: 54.4, imp: 476.1, exp: 0.04, chg: 187.7, dis: 172.8 }, c = cons(o), s = WD.sourceSplit(o, c, false, 0);
  near(s.grid, 342.8); near(s.sol, 0); near(s.dis, 172.8); near(s.grid + s.sol + s.dis, c);
});

test('Solarladung der Batterie ändert nichts: Netz bleibt der volle Bezug', () => {
  const o = { pv: 400, imp: 100, exp: 50, chg: 120, dis: 90 }, c = cons(o), s = WD.sourceSplit(o, c, false, 0);
  near(s.grid, 100); near(s.dis, 90); near(s.sol, c - 100 - 90); near(s.gc, 0);
});

test('Ohne Batterie bleibt alles wie bisher', () => {
  const o = { pv: 300, imp: 120, exp: 80, chg: 0, dis: 0 }, c = cons(o), s = WD.sourceSplit(o, c, false, 0);
  near(s.grid, 120); near(s.sol, 220); near(s.dis, 0);
});

test('Mit pv_ac wird nichts abgezogen', () => {
  const o = { pv: 54.4, imp: 476.1, exp: 0.04, chg: 187.7, dis: 172.8 }, c = o.pv + o.imp - o.exp, s = WD.sourceSplit(o, c, true, 0);
  near(s.grid, 476.1); near(s.gc, 0);
});

test('Zweiter Zähler zählt zum Netz dazu', () => {
  const o = { pv: 100, imp: 50, exp: 10, chg: 0, dis: 0 }, s = WD.sourceSplit(o, cons(o) + 30, false, 30);
  near(s.grid, 80); near(s.sol, 90);
});

test('Fehlende Werte rechnen nicht mit NaN', () => {
  const s = WD.sourceSplit({ pv: 10, imp: 5 }, 15, false, 0);
  assert.ok(isFinite(s.grid) && isFinite(s.sol) && isFinite(s.dis));
});

test('Stundenweise gerechnete Netzladung (gc) hat Vorrang vor der Rechnung aus den Summen', () => {
  // Nachts 9 kWh aus dem Netz in die Batterie, tagsüber 4,2 kWh Solar direkt ins Haus: aus den Summen sähe Solar wie 0 aus
  const o = { pv: 4.2, imp: 14.5, exp: 0, chg: 9, dis: 3.2 }, c = cons(o);
  const sum = WD.sourceSplit(o, c, false, 0);
  near(sum.sol, 0);
  const hour = WD.sourceSplit(Object.assign({}, o, { gc: 9 }), c, false, 0);
  near(hour.grid, 5.5); near(hour.sol, 4.2); near(hour.dis, 3.2); near(hour.grid + hour.sol + hour.dis, c);
  near(WD.sourceSplit(Object.assign({}, o, { gc: 9 }), c, true, 0).gc, 0);
});
