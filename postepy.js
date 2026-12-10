// Postępy psów z dziennika: średnia skala, trend, wyzwalacze, poziomy ćwiczeń, etap pracy.
// Czyste funkcje bez DOM i localStorage: dostają listę wpisów w formacie API (patrz README) i daty ISO.
// Skala spaceru: 1 spokojnie, 5 szczekanie bez przerwy. Mniejsza średnia znaczy postęp.

const PSY = [
  { id: 'bailey', imie: 'Bailey' },
  { id: 'zola', imie: 'Zola' },
];
const ODLEGLOSCI = [
  { id: 'do5', opis: '<5 m' },
  { id: '5-15', opis: '5-15 m' },
  { id: '15-30', opis: '15-30 m' },
  { id: '30+', opis: '>30 m' },
];
const OPIS_SKALI = ['', 'spokojnie', 'lekko', 'kilka szczeknięć', 'mocno', 'bez przerwy'];
// różnica średnich tydzień do tygodnia, poniżej której trend to "bez zmian"
const PROG_TRENDU = 0.3;
// tyle udanych sesji z rzędu na jednym poziomie daje propozycję awansu
const UDANE_DO_AWANSU = 3;

const dataUTC = (iso) => new Date(iso + 'T00:00:00Z');
function dodajDni(iso, n) {
  const d = dataUTC(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function poniedzialek(iso) {
  return dodajDni(iso, -((dataUTC(iso).getUTCDay() + 6) % 7));
}
const zaokr1 = (x) => Math.round(x * 10) / 10;
const zywe = (wpisy) => wpisy.filter((w) => w && !w.usuniety);

// spacery jednego psa w zakresie dat [od, do] włącznie, jako lista {data, miejsce, kto, trening, ...ocena psa}
function spaceryPsa(wpisy, pies, od, doDnia) {
  return zywe(wpisy)
    .filter((w) => w.typ === 'spacer' && w.data >= od && w.data <= doDnia && w.psy?.[pies])
    .map((w) => ({ data: w.data, godz: w.godz, miejsce: w.miejsce || '', kto: w.kto, trening: !!w.trening, ...w.psy[pies] }));
}

function srednia(lista) {
  return lista.length ? zaokr1(lista.reduce((a, x) => a + x, 0) / lista.length) : null;
}

// podsumowanie psa w zakresie dat: liczba spacerów, średnia skala, na co szczekał, czy smaczek działał
function podsumowanie(wpisy, pies, od, doDnia) {
  const s = spaceryPsa(wpisy, pies, od, doDnia);
  const na = {};
  for (const x of s) for (const n of x.na || []) na[n] = (na[n] || 0) + 1;
  const smaczek = { tak: 0, czesciowo: 0, nie: 0 };
  for (const x of s) if (x.smaczek in smaczek) smaczek[x.smaczek]++;
  return {
    spacery: s.length,
    srednia: srednia(s.map((x) => x.skala)),
    spokojne: s.filter((x) => x.skala <= 2).length,
    na: Object.entries(na).sort((a, b) => b[1] - a[1]),
    smaczek,
    treningi: dniTreningowe(wpisy, od, doDnia).length,
  };
}

// dni z flagą "trenowaliśmy" na spacerze albo z ćwiczeniem w domu
function dniTreningowe(wpisy, od, doDnia) {
  const dni = new Set();
  for (const w of zywe(wpisy)) {
    if (w.data < od || w.data > doDnia) continue;
    if ((w.typ === 'spacer' && w.trening) || w.typ === 'cwiczenie') dni.add(w.data);
  }
  return [...dni].sort();
}

// Trend: średnia z ostatnich 7 dni do dnia "data" wobec 7 dni wcześniej.
// Ujemna zmiana to poprawa, bo skala liczy szczekanie.
function trend(wpisy, pies, data) {
  const teraz = podsumowanie(wpisy, pies, dodajDni(data, -6), data).srednia;
  const przed = podsumowanie(wpisy, pies, dodajDni(data, -13), dodajDni(data, -7)).srednia;
  if (teraz == null || przed == null) return { teraz, przed, zmiana: null, kierunek: 'brak danych' };
  const zmiana = zaokr1(teraz - przed);
  const kierunek = zmiana <= -PROG_TRENDU ? 'lepiej' : zmiana >= PROG_TRENDU ? 'gorzej' : 'bez zmian';
  return { teraz, przed, zmiana, kierunek };
}

// średnia skala dzień po dniu (null, gdy dnia bez spaceru) do wykresu
function seriaDzienna(wpisy, pies, data, dni = 14) {
  const wynik = [];
  for (let i = dni - 1; i >= 0; i--) {
    const d = dodajDni(data, -i);
    wynik.push({ data: d, srednia: srednia(spaceryPsa(wpisy, pies, d, d).map((x) => x.skala)) });
  }
  return wynik;
}

// Etap pracy z psem (1-4) ze średniej z 7 dni: im głośniej, tym łatwiejsze ćwiczenia i większy dystans.
// Bez danych zaczynamy od 1, bo poniżej progu bezpieczniej niż za blisko.
function etap(wpisy, pies, data) {
  const s = podsumowanie(wpisy, pies, dodajDni(data, -6), data).srednia;
  if (s == null || s >= 3.5) return 1;
  if (s >= 2.5) return 2;
  if (s >= 1.7) return 3;
  return 4;
}

// najczęstszy wyzwalacz z 14 dni; null, gdy pies na nic nie szczekał
function glownyWyzwalacz(wpisy, pies, data) {
  return podsumowanie(wpisy, pies, dodajDni(data, -13), data).na[0]?.[0] ?? null;
}

// ćwiczenia psa (pies === id albo 'oba') przed datą włącznie, od najnowszego
function sesjeCwiczenia(wpisy, pies, cwiczenie, doDnia) {
  return zywe(wpisy)
    .filter((w) => w.typ === 'cwiczenie' && w.cwiczenie === cwiczenie && (w.pies === pies || w.pies === 'oba') && w.data <= doDnia)
    .sort((a, b) => b.data.localeCompare(a.data) || (b.zmieniono || 0) - (a.zmieniono || 0));
}

// Poziom ćwiczenia: ostatnio zapisany poziom; UDANE_DO_AWANSU udanych sesji z rzędu na nim daje następny.
// "trudne" dwa razy z rzędu cofa o poziom, bo za trudne ćwiczenie uczy psa reagować.
function poziomCwiczenia(wpisy, pies, cwiczenie, doDnia) {
  const s = sesjeCwiczenia(wpisy, pies, cwiczenie, doDnia);
  if (!s.length) return { poziom: 1, sesje: 0, udaneZRzedu: 0, zmiana: null };
  const ost = s[0].poziom;
  const naPoziomie = [];
  for (const x of s) { if (x.poziom !== ost) break; naPoziomie.push(x); }
  let udane = 0;
  for (const x of naPoziomie) { if (x.ocena !== 'udane') break; udane++; }
  if (udane >= UDANE_DO_AWANSU && ost < 4) return { poziom: ost + 1, sesje: s.length, udaneZRzedu: udane, zmiana: 'awans' };
  if (naPoziomie.length >= 2 && naPoziomie[0].ocena === 'trudne' && naPoziomie[1].ocena === 'trudne' && ost > 1) {
    return { poziom: ost - 1, sesje: s.length, udaneZRzedu: 0, zmiana: 'cofniecie' };
  }
  return { poziom: ost, sesje: s.length, udaneZRzedu: udane, zmiana: null };
}

// ostatnia data ćwiczenia dla psa, '' gdy nigdy
function ostatnioCwiczone(wpisy, pies, cwiczenie, doDnia) {
  return sesjeCwiczenia(wpisy, pies, cwiczenie, doDnia)[0]?.data || '';
}

// Mapa wyzwalaczy: co i gdzie, w zakresie dat. Liczy wystąpienia (pies szczekał na X na spacerze w miejscu Y).
function mapaWyzwalaczy(wpisy, od, doDnia, wyzwalacze) {
  const razem = Object.fromEntries(wyzwalacze.map((x) => [x, 0]));
  const odleglosci = Object.fromEntries(ODLEGLOSCI.map((x) => [x.id, 0]));
  const miejsca = {};
  for (const p of PSY) {
    for (const s of spaceryPsa(wpisy, p.id, od, doDnia)) {
      const m = (miejsca[s.miejsce || 'bez miejsca'] ??= { spacery: new Set(), skale: [], na: {} });
      m.skale.push(s.skala);
      m.spacery.add(s.data + s.godz + s.kto);
      for (const n of s.na || []) {
        if (n in razem) razem[n]++;
        m.na[n] = (m.na[n] || 0) + 1;
      }
      if (s.odl in odleglosci && (s.na || []).length) odleglosci[s.odl]++;
    }
  }
  const lista = Object.entries(miejsca)
    .map(([miejsce, m]) => ({
      miejsce,
      spacery: m.spacery.size,
      srednia: srednia(m.skale),
      na: Object.entries(m.na).sort((a, b) => b[1] - a[1]),
    }))
    .sort((a, b) => (b.srednia ?? 0) - (a.srednia ?? 0) || b.spacery - a.spacery);
  return { razem: Object.entries(razem).sort((a, b) => b[1] - a[1]), odleglosci, miejsca: lista };
}

// ostatnie etykiety miejsc, najnowsze pierwsze, do szybkiego wyboru we wpisie
function ostatnieMiejsca(wpisy, ile = 6) {
  const m = [];
  const spacery = zywe(wpisy).filter((w) => w.typ === 'spacer' && w.miejsce).sort((a, b) => (b.zmieniono || 0) - (a.zmieniono || 0));
  for (const w of spacery) if (!m.includes(w.miejsce)) m.push(w.miejsce);
  return m.slice(0, ile);
}

// jeden obiekt dla plan.js: stałe z `const` nie są polami globalThis, więc nie da się ich wziąć z window
const POSTEPY = {
  PSY, ODLEGLOSCI, OPIS_SKALI, PROG_TRENDU, UDANE_DO_AWANSU,
  dodajDni, poniedzialek, spaceryPsa, podsumowanie, dniTreningowe, trend, seriaDzienna, etap,
  glownyWyzwalacz, sesjeCwiczenia, poziomCwiczenia, ostatnioCwiczone, mapaWyzwalaczy, ostatnieMiejsca,
};
if (typeof module !== 'undefined') module.exports = POSTEPY;
