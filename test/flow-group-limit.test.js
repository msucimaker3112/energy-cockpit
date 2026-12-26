const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

let Card;
vm.runInNewContext(readFileSync(require.resolve('../src/flow-card.js'), 'utf8'), {
  WD: { PAL: {}, TH: 1, themeCss: () => '', D3: { css: '' }, addStrings() {}, registerCard() {} }, HTMLElement: class {},
  customElements: { get() {}, define(name, ctor) { Card = ctor; } }
});

function fixture(limit) {
  const card = Object.create(Card.prototype);
  const rows = [0, 1, 2].map(() => ({ style: {}, classList: { contains: () => false } }));
  const group = { items: [10, 12, 11].map(w => ({ entity: 'sensor.test_' + w, w })) };
  card._gOrd = {};
  card._c = { consumer_groups_limit: limit };
  card._cw = x => x.w;
  card._$ = sel => rows[Number(sel.match(/-(\d+)/)[1])];
  return { card, rows, group };
}

test('Top N: Sprung-Bremse, ausgeblendete Geräte und vollständige Gruppe', () => {
  const { card, rows, group } = fixture(2);
  const update = () => {
    card._sortGroup(0, group);
    return rows.map(r => r.style.display);
  };
  assert.deepEqual(update(), ['none', '', '']);
  // Sprung-Bremse: knapp mehr Leistung überholt nicht, auch nicht nach 10 s
  group.items[0].w = 13;
  card._gOrd[0].t = 0;
  assert.deepEqual(update(), ['none', '', '']);
  // Deutlich mehr (über 10 % und 20 W) überholt, aber erst nach 10 s
  group.items[0].w = 60;
  assert.deepEqual(update(), ['none', '', '']);
  card._gOrd[0].t = 0;
  assert.deepEqual(update(), ['', '', 'none']);
  rows[1].classList.contains = key => key === 'off';
  assert.deepEqual(update(), ['', 'none', '']);
  assert.equal(group.items.length, 3);
  assert.equal(card._gOrd[0].length, 3);
});

test('Ohne gültiges Limit bleiben Sichtbarkeit und bisherige Sortierschwelle erhalten', () => {
  for (const limit of [undefined, 0, -1, 1.5, true]) {
    const { card, rows, group } = fixture(limit);
    card._sortGroup(0, group);
    assert.deepEqual(rows.map(r => r.style.display), [undefined, undefined, undefined]);
    assert.deepEqual(rows.map(r => r.style.order), ['0', '1', '2']);
  }
});
