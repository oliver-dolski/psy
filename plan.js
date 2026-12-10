// Dobór ćwiczeń: zadanie na jutro i plan tygodnia dla każdego psa, ćwiczenia domowe na dni bez spaceru.
// Czyste funkcje na wpisach i bazie CWICZENIA; w przeglądarce korzystają z globali postepy.js.
// Zasada dwóch psów: każdy pracuje osobno, razem dopiero, gdy oba są na etapie 3 lub wyżej.

const P = typeof module !== 'undefined' ? require('./postepy.js') : POSTEPY;

// Ćwiczenia spacerowe według etapu psa (postepy.js, etap): od pracy z dystansu do realnych spacerów.
// Kolejność na liście to pierwszeństwo przy remisie. Zmiana doboru: edytuj tę tabelę.
const SPACER_WG_ETAPU = {
  1: ['zarzadzanie-spacerem', 'ds-cc-ponizej-progu', 'patrz-na-to-lat'],
  2: ['ds-cc-ponizej-progu', 'patrz-na-to-lat', 'engage-disengage', 'bat-mark-and-move'],
  3: ['engage-disengage', 'patrz-na-to-lat', 'bat-mark-and-move', 'awaryjne-zawracanie'],
  4: ['engage-disengage', 'awaryjne-zawracanie', 'bat-mark-and-move', 'dwa-psy-osobno-potem-razem'],
};
const DOMOWE = ['gra-w-imie', 'touch-do-dloni', 'relaks-na-macie', 'szukaj', 'protokol-relaksacji', 'dzwieki-w-domu'];
const RAZEM = 'dwa-psy-osobno-potem-razem';
// tydzień: spacer z ćwiczeniem przeplatany dniem domowym; sobota to jedyna okazja do pracy razem
const SZABLON_TYGODNIA = ['spacer', 'dom', 'spacer', 'dom', 'spacer', 'razem', 'dom'];
const NAZWY_DNI = ['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'nd'];

const cwiczenie = (baza, id) => baza.find((c) => c.id === id);
const obaGotowe = (etapy) => Object.values(etapy).every((e) => e >= 3);

// kandydaci na spacer dla psa: z tabeli etapu, pasujący do głównego wyzwalacza, najdawniej ćwiczone pierwsze
function kandydaciSpacer(wpisy, pies, data, baza, etapy) {
  const wyzw = P.glownyWyzwalacz(wpisy, pies, data);
  let ids = SPACER_WG_ETAPU[etapy[pies]].filter((id) => cwiczenie(baza, id));
  if (!obaGotowe(etapy)) ids = ids.filter((id) => id !== RAZEM);
  const pasuja = ids.filter((id) => {
    const c = cwiczenie(baza, id);
    return !wyzw || !c.wyzwalacze.length || c.wyzwalacze.includes(wyzw);
  });
  return poOstatnim(wpisy, pies, data, pasuja.length ? pasuja : ids);
}

function poOstatnim(wpisy, pies, data, ids) {
  return ids
    .map((id, i) => ({ id, i, ost: P.ostatnioCwiczone(wpisy, pies, id, data) }))
    .sort((a, b) => a.ost.localeCompare(b.ost) || a.i - b.i)
    .map((x) => x.id);
}

function etapyPsow(wpisy, data) {
  return Object.fromEntries(P.PSY.map((p) => [p.id, P.etap(wpisy, p.id, data)]));
}

function pozycja(wpisy, pies, data, baza, id) {
  const c = cwiczenie(baza, id);
  const poz = P.poziomCwiczenia(wpisy, pies, id, data);
  return { id, nazwa: c.nazwa, kiedy: c.kiedy, poziom: poz.poziom, zmiana: poz.zmiana, krok: c.poziomy[poz.poziom - 1].kroki[0] };
}

// Jedno zadanie na jutro dla psa: ćwiczenie spacerowe dopasowane do etapu i wyzwalacza z dziennika.
function zadanieNaJutro(wpisy, pies, data, baza) {
  const etapy = etapyPsow(wpisy, data);
  const id = kandydaciSpacer(wpisy, pies, data, baza, etapy)[0];
  const wyzw = P.glownyWyzwalacz(wpisy, pies, data);
  const z = pozycja(wpisy, pies, data, baza, id);
  const powod = [`etap ${etapy[pies]} z 4`, wyzw ? `najczęściej szczeka na: ${wyzw}` : 'brak szczekania w dzienniku'];
  if (z.zmiana === 'awans') powod.push('3 udane sesje z rzędu, czas na wyższy poziom');
  if (z.zmiana === 'cofniecie') powod.push('dwie trudne sesje, wracamy poziom niżej');
  return { pies, data: P.dodajDni(data, 1), ...z, tryb: id === RAZEM ? 'razem' : 'osobno', powod: powod.join(', ') };
}

// Plan tygodnia od poniedziałku tygodnia zawierającego "data". Każdy pies dostaje ćwiczenie na dzień;
// kolejne dni spacerowe biorą kolejnych kandydatów, żeby tydzień nie był jednym ćwiczeniem.
function planTygodnia(wpisy, data, baza) {
  const pn = P.poniedzialek(data);
  const etapy = etapyPsow(wpisy, data);
  const razemMozna = obaGotowe(etapy) && !!cwiczenie(baza, RAZEM);
  const licznik = {};
  return SZABLON_TYGODNIA.map((rodzaj, i) => {
    const dzien = { data: P.dodajDni(pn, i), nazwa: NAZWY_DNI[i], rodzaj: rodzaj === 'razem' ? 'spacer' : rodzaj, tryb: 'osobno', psy: {} };
    if (rodzaj === 'razem' && razemMozna) dzien.tryb = 'razem';
    for (const p of P.PSY) {
      let id;
      if (dzien.tryb === 'razem') id = RAZEM;
      else {
        const lista = dzien.rodzaj === 'dom' ? poOstatnim(wpisy, p.id, data, DOMOWE.filter((x) => cwiczenie(baza, x))) : kandydaciSpacer(wpisy, p.id, data, baza, etapy).filter((x) => x !== RAZEM);
        const k = `${p.id}-${dzien.rodzaj}`;
        licznik[k] = licznik[k] || 0;
        id = lista[licznik[k]++ % lista.length];
      }
      dzien.psy[p.id] = pozycja(wpisy, p.id, data, baza, id);
    }
    return dzien;
  });
}

// ćwiczenia na dni bez spaceru: domowe i "oba" z bazy, z poziomem każdego psa
function cwiczeniaDomowe(wpisy, data, baza) {
  return baza
    .filter((c) => c.kiedy === 'dom' || c.kiedy === 'oba')
    .map((c) => ({ id: c.id, nazwa: c.nazwa, cel: c.cel, poziomy: Object.fromEntries(P.PSY.map((p) => [p.id, P.poziomCwiczenia(wpisy, p.id, c.id, data).poziom])) }));
}

if (typeof module !== 'undefined') {
  module.exports = { SPACER_WG_ETAPU, DOMOWE, RAZEM, SZABLON_TYGODNIA, zadanieNaJutro, planTygodnia, cwiczeniaDomowe, etapyPsow };
}
