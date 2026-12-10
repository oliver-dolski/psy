const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../smaczki.js');
const { spacer, cwiczenie } = require('./dane.js');

test('smaczki dnia: spacery i ćwiczenia (także "oba"), bez usuniętych i innych dni', () => {
  const w = [
    spacer('2026-12-10', { skala: 2, smaczki: 10 }, { skala: 3, smaczki: 4 }),
    cwiczenie('2026-12-10', 'gra-w-imie', 'oba', 1, 'udane', { smaczki: 6 }),
    cwiczenie('2026-12-09', 'gra-w-imie', 'bailey', 1, 'udane', { smaczki: 50 }),
    { ...spacer('2026-12-10', { skala: 2, smaczki: 99 }), usuniety: true },
  ];
  assert.equal(S.smaczkiDnia(w, 'bailey', '2026-12-10'), 16);
  assert.equal(S.smaczkiDnia(w, 'zola', '2026-12-10'), 10);
  assert.equal(S.smaczkiDnia(w, 'zola', '2026-12-08'), 0);
});
