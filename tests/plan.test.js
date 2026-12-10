const test = require('node:test');
const assert = require('node:assert/strict');
const { CWICZENIA } = require('../cwiczenia.js');
const P = require('../postepy.js');
const L = require('../plan.js');
const { spacer, cwiczenie } = require('./dane.js');

test('tabele doboru wskazują istniejące ćwiczenia z bazy', () => {
  const ids = new Set(CWICZENIA.map((c) => c.id));
  for (const lista of [...Object.values(L.SPACER_WG_ETAPU), L.DOMOWE]) for (const id of lista) assert.ok(ids.has(id), id);
  for (const id of L.DOMOWE) assert.ok(['dom', 'oba'].includes(CWICZENIA.find((c) => c.id === id).kiedy), id);
});

test('zadanie na jutro: bez danych etap 1, zarządzanie spacerem, osobno', () => {
  const z = L.zadanieNaJutro([], 'bailey', '2026-12-10', CWICZENIA);
  assert.equal(z.data, '2026-12-11');
  assert.equal(z.id, 'zarzadzanie-spacerem');
  assert.equal(z.poziom, 1);
  assert.equal(z.tryb, 'osobno');
  assert.ok(z.krok.length > 10);
});

test('zadanie na jutro rotuje: dziś ćwiczone idzie na koniec kolejki', () => {
  const w = [cwiczenie('2026-12-10', 'zarzadzanie-spacerem', 'bailey', 1, 'udane')];
  assert.equal(L.zadanieNaJutro(w, 'bailey', '2026-12-10', CWICZENIA).id, 'ds-cc-ponizej-progu');
});

test('zadanie na jutro dla spokojniejszego psa pasuje do wyzwalacza i nie jest "razem", gdy drugi pies głośny', () => {
  const w = [];
  for (let i = 0; i < 7; i++) w.push(spacer(P.dodajDni('2026-12-10', -i), { skala: 1, na: ['rowery'] }, { skala: 5, na: ['psy'] }));
  const z = L.zadanieNaJutro(w, 'bailey', '2026-12-10', CWICZENIA);
  assert.notEqual(z.id, L.RAZEM);
  const c = CWICZENIA.find((x) => x.id === z.id);
  assert.ok(!c.wyzwalacze.length || c.wyzwalacze.includes('rowery'));
  assert.ok(z.powod.includes('rowery'));
});

test('plan tygodnia: 7 dni od poniedziałku, osobno dopóki oba psy nie są na etapie 3', () => {
  const plan = L.planTygodnia([], '2026-12-10', CWICZENIA);
  assert.equal(plan.length, 7);
  assert.equal(plan[0].data, '2026-12-07');
  assert.equal(plan[6].data, '2026-12-13');
  assert.ok(plan.every((d) => d.tryb === 'osobno'));
  assert.ok(plan.every((d) => d.psy.bailey.poziom >= 1 && d.psy.zola.poziom >= 1));
  assert.ok(plan.filter((d) => d.rodzaj === 'dom').every((d) => L.DOMOWE.includes(d.psy.bailey.id)));
  const spacerowe = plan.filter((d) => d.rodzaj === 'spacer').map((d) => d.psy.bailey.id);
  assert.ok(new Set(spacerowe).size > 1, 'różne ćwiczenia w dni spacerowe');
});

test('plan tygodnia: sobota razem, gdy oba psy spokojne', () => {
  const w = [];
  for (let i = 0; i < 7; i++) w.push(spacer(P.dodajDni('2026-12-10', -i), { skala: 2, na: [] }, { skala: 1, na: [] }));
  const plan = L.planTygodnia(w, '2026-12-10', CWICZENIA);
  assert.equal(plan[5].tryb, 'razem');
  assert.equal(plan[5].psy.bailey.id, L.RAZEM);
  assert.ok(plan.filter((d, i) => i !== 5).every((d) => d.tryb === 'osobno'));
});

test('ćwiczenia domowe mają poziom dla każdego psa', () => {
  const d = L.cwiczeniaDomowe([cwiczenie('2026-12-09', 'gra-w-imie', 'zola', 3, 'srednio')], '2026-12-10', CWICZENIA);
  assert.ok(d.length >= 6);
  const imie = d.find((x) => x.id === 'gra-w-imie');
  assert.deepEqual(imie.poziomy, { bailey: 1, zola: 3 });
});
