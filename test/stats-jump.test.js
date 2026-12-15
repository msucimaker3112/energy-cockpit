const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Ausreißerfilter für Gesamtzähler (#175, #70): jump_limit_kw
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: { addEventListener() {} }, document: { addEventListener() {} }, navigator: { userAgent: '' }, setTimeout() {}, clearTimeout() {} });
vm.runInContext(readFileSync(path.join(root, 'src/common.js'), 'utf8'), context, { filename: 'src/common.js' });
vm.runInContext('globalThis.WD = WD', context);
const { WD } = context;
const day = (y, m, d) => new Date(y, m - 1, d).getTime();
const hass = (rows) => { const calls = []; return { calls, callWS: async (p) => { calls.push(p); return JSON.parse(JSON.stringify(rows)); } }; };
const req = (period, types = ['change']) => ({ type: 'recorder/statistics_during_period', period, types, statistic_ids: ['s'] });

test('Ohne jump_limit_kw bleibt alles wie bisher', async () => {
  const h = hass({ s: [{ start: day(2026, 12, 1), change: 5000 }] });
  const r = await WD.statCall(h, {}, req('month'));
  assert.equal(h.calls[0].period, 'month');
  assert.equal(r.s[0].change, 5000);
});

test('Monat kommt aus Tageswerten, ein Sprung zählt nicht', async () => {
  const h = hass({ s: [{ start: day(2026, 11, 30), change: 10 }, { start: day(2026, 12, 1), change: 12 }, { start: day(2026, 12, 2), change: 5800 }, { start: day(2026, 12, 3), change: 8 }] });
  const r = await WD.statCall(h, { jump_limit_kw: 30 }, req('month'));
  assert.equal(h.calls[0].period, 'day');
  assert.equal(r.s.length, 2);
  assert.equal(r.s[0].start, day(2026, 11, 1)); assert.equal(r.s[0].change, 10);
  assert.equal(r.s[1].start, day(2026, 12, 1)); assert.equal(r.s[1].change, 20);
});

test('Tageswerte: Grenze ist Limit mal 24 Stunden', async () => {
  const h = hass({ s: [{ start: day(2026, 12, 1), change: 719 }, { start: day(2026, 12, 2), change: 721 }] });
  const r = await WD.statCall(h, { jump_limit_kw: 30 }, req('day'));
  assert.equal(r.s[0].change, 719); assert.equal(r.s[1].change, 0);
});

test('Stundenwerte: Grenze ist das Limit selbst', async () => {
  const h = hass({ s: [{ start: 1, change: 29.9 }, { start: 2, change: 80 }] });
  const r = await WD.statCall(h, { jump_limit_kw: 30 }, req('hour', ['change', 'state']));
  assert.equal(r.s[0].change, 29.9); assert.equal(r.s[1].change, 0);
});

test('Anfragen ohne change werden nicht angefasst', async () => {
  const h = hass({ s: [{ start: 1, mean: 99999 }] });
  const r = await WD.statCall(h, { jump_limit_kw: 30 }, req('month', ['mean']));
  assert.equal(h.calls[0].period, 'month'); assert.equal(r.s[0].mean, 99999);
});
