const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../postepy.js');
const { WYZWALACZE } = require('../cwiczenia.js');
const { spacer, cwiczenie } = require('./dane.js');

test('daty: dodawanie dni i poniedziałek', () => {
  assert.equal(P.dodajDni('2026-12-31', 1), '2027-01-01');
  assert.equal(P.poniedzialek('2026-12-10'), '2026-12-07');
  assert.equal(P.poniedzialek('2026-12-13'), '2026-12-07');
  assert.equal(P.poniedzialek('2026-12-07'), '2026-12-07');
});

test('podsumowanie liczy spacery, średnią, wyzwalacze i smaczek, pomija nagrobki', () => {
  const w = [
    spacer('2026-12-10', { skala: 4, na: ['psy', 'ludzie'], smaczek: 'nie' }, { skala: 2, na: ['psy'] }),
    spacer('2026-12-10', { skala: 2, na: ['psy'], smaczek: 'tak' }, null),
    { ...spacer('2026-12-10', { skala: 5, na: ['auta'] }, null), usuniety: true },
  ];
  const b = P.podsumowanie(w, 'bailey', '2026-12-10', '2026-12-10');
  assert.equal(b.spacery, 2);
  assert.equal(b.srednia, 3);
  assert.deepEqual(b.na[0], ['psy', 2]);
  assert.deepEqual(b.smaczek, { tak: 1, czesciowo: 0, nie: 1 });
  assert.equal(P.podsumowanie(w, 'zola', '2026-12-10', '2026-12-10').spacery, 1);
});

test('trend: spadek skali to "lepiej", wzrost "gorzej", brak danych', () => {
  const w = [];
  for (let i = 0; i < 14; i++) w.push(spacer(P.dodajDni('2026-12-10', -i), { skala: i < 7 ? 2 : 4, na: [] }, { skala: i < 7 ? 4 : 3, na: [] }));
  assert.deepEqual(P.trend(w, 'bailey', '2026-12-10'), { teraz: 2, przed: 4, zmiana: -2, kierunek: 'lepiej' });
  assert.equal(P.trend(w, 'zola', '2026-12-10').kierunek, 'gorzej');
  assert.equal(P.trend([], 'zola', '2026-12-10').kierunek, 'brak danych');
  const r = [spacer('2026-12-10', { skala: 3 }), spacer('2026-12-02', { skala: 3.2 })];
  assert.equal(P.trend(r, 'bailey', '2026-12-10').kierunek, 'bez zmian');
});

test('seria dzienna ma 14 dni i null w dni bez spaceru', () => {
  const s = P.seriaDzienna([spacer('2026-12-10', { skala: 3 })], 'bailey', '2026-12-10');
  assert.equal(s.length, 14);
  assert.equal(s[13].srednia, 3);
  assert.equal(s[0].srednia, null);
});

test('etap z średniej 7 dni', () => {
  const z = (skala) => [spacer('2026-12-10', { skala })];
  assert.equal(P.etap([], 'bailey', '2026-12-10'), 1);
  assert.equal(P.etap(z(5), 'bailey', '2026-12-10'), 1);
  assert.equal(P.etap(z(3), 'bailey', '2026-12-10'), 2);
  assert.equal(P.etap(z(2), 'bailey', '2026-12-10'), 3);
  assert.equal(P.etap(z(1), 'bailey', '2026-12-10'), 4);
});

test('poziom ćwiczenia: awans po 3 udanych, cofnięcie po 2 trudnych, "oba" liczy się dla psa', () => {
  const cw = 'patrz-na-to-lat';
  assert.equal(P.poziomCwiczenia([], 'bailey', cw, '2026-12-10').poziom, 1);
  const udane = [cwiczenie('2026-12-07', cw, 'bailey', 2, 'udane'), cwiczenie('2026-12-08', cw, 'oba', 2, 'udane'), cwiczenie('2026-12-09', cw, 'bailey', 2, 'udane')];
  assert.deepEqual(P.poziomCwiczenia(udane, 'bailey', cw, '2026-12-10'), { poziom: 3, sesje: 3, udaneZRzedu: 3, zmiana: 'awans' });
  assert.equal(P.poziomCwiczenia(udane, 'zola', cw, '2026-12-10').poziom, 2);
  const srednio = [...udane, cwiczenie('2026-12-10', cw, 'bailey', 2, 'srednio')];
  assert.equal(P.poziomCwiczenia(srednio, 'bailey', cw, '2026-12-10').poziom, 2);
  const trudne = [cwiczenie('2026-12-08', cw, 'zola', 3, 'trudne'), cwiczenie('2026-12-09', cw, 'zola', 3, 'trudne')];
  assert.equal(P.poziomCwiczenia(trudne, 'zola', cw, '2026-12-10').zmiana, 'cofniecie');
  assert.equal(P.poziomCwiczenia(trudne, 'zola', cw, '2026-12-10').poziom, 2);
  const max = [4, 4, 4].map((p, i) => cwiczenie('2026-12-0' + (i + 1), cw, 'bailey', p, 'udane'));
  assert.equal(P.poziomCwiczenia(max, 'bailey', cw, '2026-12-10').poziom, 4);
});

test('mapa wyzwalaczy: co, gdzie i z jakiej odległości', () => {
  const w = [
    spacer('2026-12-10', { skala: 4, na: ['rowery'], odl: 'do5' }, { skala: 3, na: ['rowery', 'psy'], odl: '5-15' }, { miejsce: 'park' }),
    spacer('2026-12-09', { skala: 1, na: [] }, null, { miejsce: 'osiedle' }),
    spacer('2026-11-01', { skala: 5, na: ['auta'] }, null, { miejsce: 'stare' }),
  ];
  const m = P.mapaWyzwalaczy(w, '2026-11-11', '2026-12-10', WYZWALACZE);
  assert.deepEqual(m.razem[0], ['rowery', 2]);
  assert.equal(m.odleglosci.do5, 1);
  assert.equal(m.miejsca[0].miejsce, 'park');
  assert.equal(m.miejsca[0].spacery, 1);
  assert.equal(m.miejsca[0].srednia, 3.5);
  assert.ok(!m.miejsca.some((x) => x.miejsce === 'stare'));
});

test('ostatnie miejsca bez powtórzeń, najnowsze pierwsze', () => {
  const w = [spacer('2026-12-01', { skala: 1 }, null, { miejsce: 'park' }), spacer('2026-12-02', { skala: 1 }, null, { miejsce: 'las' }), spacer('2026-12-03', { skala: 1 }, null, { miejsce: 'park' })];
  assert.deepEqual(P.ostatnieMiejsca(w), ['park', 'las']);
});
