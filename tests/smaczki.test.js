const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../smaczki.js');
const { spacer, cwiczenie } = require('./dane.js');

test('zapotrzebowanie z wagi albo wpisane ręcznie', () => {
  assert.equal(S.zapotrzebowanie({ waga: 8 }), Math.round(70 * Math.pow(8, 0.75) * 1.6));
  assert.equal(S.zapotrzebowanie({ waga: 8, kcalDzien: 420 }), 420);
  assert.equal(S.zapotrzebowanie({}), null);
  assert.equal(S.limitSmaczkow({ kcalDzien: 400 }), 40);
});

test('bilans dnia: spacery i ćwiczenia (także "oba"), procent limitu i przekroczenie', () => {
  const w = [
    spacer('2026-12-10', { skala: 2, smaczki: 10 }, { skala: 3, smaczki: 4 }),
    cwiczenie('2026-12-10', 'gra-w-imie', 'oba', 1, 'udane', { smaczki: 6 }),
    cwiczenie('2026-12-09', 'gra-w-imie', 'bailey', 1, 'udane', { smaczki: 50 }),
    { ...spacer('2026-12-10', { skala: 2, smaczki: 99 }), usuniety: true },
  ];
  const u = { kcalDzien: 400, smaczekKcal: 3 };
  const b = S.bilansDnia(w, 'bailey', '2026-12-10', u);
  assert.deepEqual(b, { data: '2026-12-10', sztuki: 16, kcal: 48, limit: 40, procent: 120, ponad: true });
  assert.equal(S.zostaloSztuk(b, u), 0);
  const z = S.bilansDnia(w, 'zola', '2026-12-10', u);
  assert.equal(z.sztuki, 10);
  assert.equal(S.zostaloSztuk(z, u), 3);
  assert.equal(S.bilansDnia(w, 'zola', '2026-12-10', {}).kcal, null);
});
