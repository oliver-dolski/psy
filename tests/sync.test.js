const test = require('node:test');
const assert = require('node:assert/strict');
const { zastosujWpis, noweId } = require('../sync.js');

test('upsert po id: nowszy wygrywa, starszy i remis nie, odebrano odpada', () => {
  const m = {};
  assert.ok(zastosujWpis(m, { id: 'a', typ: 'spacer', data: '2026-12-10', zmieniono: 5, odebrano: 9 }));
  assert.equal(m.a.odebrano, undefined);
  assert.ok(!zastosujWpis(m, { id: 'a', typ: 'spacer', data: '2026-12-10', zmieniono: 5, x: 1 }));
  assert.ok(!zastosujWpis(m, { id: 'a', typ: 'spacer', data: '2026-12-10', zmieniono: 4 }));
  assert.ok(zastosujWpis(m, { id: 'a', typ: 'spacer', data: '2026-12-10', zmieniono: 6, usuniety: true }));
  assert.equal(m.a.usuniety, true);
  assert.ok(!zastosujWpis(m, { id: 'b', data: '2026-12-10', zmieniono: 1 }));
});

test('noweId ma format uuid', () => {
  assert.match(noweId(), /^[0-9a-f-]{36}$/);
});
