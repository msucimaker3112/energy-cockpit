const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// #239: Preise je Monat (*_monthly) und frühere Preise (*_history) für einen Tag
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: { addEventListener() {} }, document: { addEventListener() {} }, navigator: { userAgent: '' }, setTimeout() {}, clearTimeout() {} });
vm.runInContext(readFileSync(path.join(root, 'src/common.js'), 'utf8'), context, { filename: 'src/common.js' });
vm.runInContext('globalThis.WD = WD', context);
const { WD } = context;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('Monatsliste: gilt ab dem Monat, nach dem letzten Eintrag weiter, davor der heutige Preis', () => {
  const mon = WD.priceMonthly({ '2026-11': 8.2, '2026-10': 7.5, kaputt: 3, '2026-12': '9,1' });
  assert.equal(mon.length, 3);
  near(WD.priceOn('2026-09-30', [], mon, 0.06), 0.06);
  near(WD.priceOn('2026-10-01', [], mon, 0.06), 0.075);
  near(WD.priceOn('2026-11-15', [], mon, 0.06), 0.082);
  near(WD.priceOn('2027-02-01', [], mon, 0.06), 0.091);
});

test('Historie: gilt bis einschließlich until, danach der heutige Preis', () => {
  const hist = WD.priceHist([{ until: '2026-06', ct: 30 }, { until: '2025-12-31', ct: 28 }, { until: '2026-08', ct: 'x' }]);
  assert.equal(hist.length, 2);
  near(WD.priceOn('2025-12-31', hist, [], 0.34), 0.28);
  near(WD.priceOn('2026-06-30', hist, [], 0.34), 0.30);
  near(WD.priceOn('2026-07-01', hist, [], 0.34), 0.34);
});

test('Monatsliste hat Vorrang, vor ihrem ersten Monat greift die Historie', () => {
  const hist = WD.priceHist([{ until: '2026-03', ct: 10 }]), mon = WD.priceMonthly({ '2026-05': 7 });
  near(WD.priceOn('2026-02-10', hist, mon, 0.05), 0.10);
  near(WD.priceOn('2026-04-10', hist, mon, 0.05), 0.05);
  near(WD.priceOn('2026-05-10', hist, mon, 0.05), 0.07);
});

test('Ohne Angaben bleibt alles beim heutigen Preis', () => {
  assert.equal(WD.priceMonthly(undefined).length, 0);
  assert.equal(WD.priceHist(null).length, 0);
  near(WD.priceOn('2026-12-26', [], [], 0.06), 0.06);
});
