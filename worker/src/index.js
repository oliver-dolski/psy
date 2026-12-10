// Synchronizacja dziennika psów: telefony domowników (PWA) oraz Donna (CLI).
// KV na planie Free ma 1000 zapisów i 1000 list dziennie, więc zamiast klucza na wpis
// jest jeden klucz na miesiąc ("m:RRRR-MM", mapa id -> wpis) i "indeks" (miesiąc -> ostatni
// zapis). POST to 1 odczyt indeksu, odczyt i zapis każdego dotkniętego miesiąca, zapis indeksu.
// Słowniki niżej muszą zgadzać się z postepy.js i cwiczenia.js (test w tests/worker.test.mjs).

const LIMIT_BODY = 256 * 1024;
const MAX_WPISOW = 500;
const TYPY = ['spacer', 'cwiczenie', 'pies'];
export const PSY = ['bailey', 'zola'];
export const MAX_KTO = 20;
export const WYZWALACZE = ['ludzie', 'psy', 'rowery', 'auta', 'inne'];
export const ODLEGLOSCI = ['do5', '5-15', '15-30', '30+'];
const SMACZEK = ['tak', 'czesciowo', 'nie'];
const OCENY = ['udane', 'srednio', 'trudne'];

const tekst = (v, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
// kto: imię albo inicjał wpisany w Ustawieniach, po trim niepusty i do MAX_KTO znaków
const kto = (v) => (typeof v === 'string' && v.trim() && v.trim().length <= MAX_KTO ? v.trim() : null);
const liczba = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const calkowita = (v, min, max) => liczba(v, min, max) && Number.isInteger(v);
// formularz może przysłać liczbę jako tekst ("4.5" albo "4,5"), serwer zamienia ją na liczbę
const naLiczbe = (v) => (typeof v === 'string' && v.trim() !== '' ? Number(v.replace(',', '.')) : v);
const brak = (v) => v === undefined || v === null || v === '';

function rownyStalyCzas(a, b) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let roznica = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) roznica |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return roznica === 0;
}

function poprawnaData(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// pole opcjonalne: brak zostaje brakiem, inaczej musi przejść sprawdzenie; zwraca false przy błędzie
function opcjonalne(wej, wyj, pole, sprawdz, zamien = (v) => v) {
  if (brak(wej[pole])) return true;
  const v = zamien(wej[pole]);
  if (!sprawdz(v)) return false;
  wyj[pole] = v;
  return true;
}

function ocenaPsa(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'zla ocena psa';
  const skala = naLiczbe(o.skala);
  if (!calkowita(skala, 1, 5)) return 'zla skala';
  const p = { skala, na: [] };
  if (!brak(o.na)) {
    if (!Array.isArray(o.na) || o.na.length > WYZWALACZE.length || o.na.some((n) => !WYZWALACZE.includes(n))) return 'zle wyzwalacze';
    p.na = [...new Set(o.na)];
  }
  if (!opcjonalne(o, p, 'odl', (v) => ODLEGLOSCI.includes(v))) return 'zla odleglosc';
  if (!opcjonalne(o, p, 'smaczek', (v) => SMACZEK.includes(v))) return 'zly smaczek';
  if (!opcjonalne(o, p, 'smaczki', (v) => calkowita(v, 0, 300), naLiczbe)) return 'zla liczba smaczkow';
  return p;
}

// Zwraca oczyszczony wpis albo tekst błędu. Nieznane pola odpadają, żeby KV nie puchło.
export function waliduj(w, teraz) {
  if (!w || typeof w !== 'object' || Array.isArray(w)) return 'wpis nie jest obiektem';
  if (!tekst(w.id, 64) || !/^[A-Za-z0-9-]+$/.test(w.id)) return 'zle id';
  if (!TYPY.includes(w.typ)) return 'zly typ';
  if (!poprawnaData(w.data)) return 'zla data';
  if (!liczba(w.zmieniono, 0, teraz + 24 * 3600 * 1000)) return 'zle zmieniono';
  const baza = { id: w.id, typ: w.typ, data: w.data, zmieniono: w.zmieniono };
  if (w.usuniety === true) return { ...baza, usuniety: true };

  if (w.typ === 'spacer') {
    if (!kto(w.kto)) return 'zle kto';
    const s = { ...baza, kto: kto(w.kto), trening: w.trening === true, psy: {} };
    if (!opcjonalne(w, s, 'godz', (v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v))) return 'zla godzina';
    if (!opcjonalne(w, s, 'miejsce', (v) => tekst(v, 40), (v) => (typeof v === 'string' ? v.trim() : v))) return 'zle miejsce';
    if (!w.psy || typeof w.psy !== 'object' || Array.isArray(w.psy)) return 'zle psy';
    for (const pies of PSY) {
      if (brak(w.psy[pies])) continue;
      const o = ocenaPsa(w.psy[pies]);
      if (typeof o === 'string') return `${pies}: ${o}`;
      s.psy[pies] = o;
    }
    if (!Object.keys(s.psy).length) return 'spacer bez psa';
    return s;
  }
  if (w.typ === 'cwiczenie') {
    if (!kto(w.kto)) return 'zle kto';
    if (!tekst(w.cwiczenie, 60) || !/^[a-z0-9-]+$/.test(w.cwiczenie)) return 'zle cwiczenie';
    if (![...PSY, 'oba'].includes(w.pies)) return 'zly pies';
    const poziom = naLiczbe(w.poziom);
    if (!calkowita(poziom, 1, 4)) return 'zly poziom';
    const c = { ...baza, kto: kto(w.kto), cwiczenie: w.cwiczenie, pies: w.pies, poziom };
    if (!opcjonalne(w, c, 'ocena', (v) => OCENY.includes(v))) return 'zla ocena';
    if (!opcjonalne(w, c, 'minuty', (v) => liczba(v, 0, 180), naLiczbe)) return 'zle minuty';
    if (!opcjonalne(w, c, 'smaczki', (v) => calkowita(v, 0, 300), naLiczbe)) return 'zla liczba smaczkow';
    if (!opcjonalne(w, c, 'notatka', (v) => tekst(v, 300))) return 'zla notatka';
    return c;
  }
  // pies: ustawienia wspólne dla obu telefonów (waga, zapotrzebowanie, kcal smaczka)
  if (!PSY.includes(w.pies)) return 'zly pies';
  const p = { ...baza, pies: w.pies };
  if (!opcjonalne(w, p, 'waga', (v) => liczba(v, 1, 40), naLiczbe)) return 'zla waga';
  if (!opcjonalne(w, p, 'kcalDzien', (v) => liczba(v, 50, 3000), naLiczbe)) return 'zle kcal dzienne';
  if (!opcjonalne(w, p, 'smaczekKcal', (v) => liczba(v, 0, 100), naLiczbe)) return 'zle kcal smaczka';
  return p;
}

function naglowkiCors(env, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin) {
    h['Access-Control-Allow-Origin'] = env.ALLOWED_ORIGIN;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

async function wczytajJson(env, klucz, domyslnie) {
  return (await env.DANE.get(klucz, 'json')) || domyslnie;
}

// KV jest spójne ostatecznie (do ~60 s między lokalizacjami), więc "teraz" cofamy o margines:
// następna synchronizacja dostanie część wpisów drugi raz, ale żaden nie przepadnie.
// Duplikat jest nieszkodliwy, bo klient robi upsert po id.
async function pobierz(env, od) {
  const teraz = Date.now() - Number(env.MARGINES_MS ?? 60000);
  // Indeks to tylko lista miesięcy, bez pomijania po czasie: równoległe POST-y albo nieświeży odczyt KV
  // potrafią zgubić miesiąc z indeksu lub cofnąć jego czas, a wtedy cały miesiąc znikałby z synchronizacji.
  // Bieżący, poprzedni i '2000-01' (ustawienia psów) czytamy zawsze; odczyty KV na Free są tanie.
  const indeks = await wczytajJson(env, 'indeks', {});
  const d = new Date();
  const mies = (r, m) => new Date(Date.UTC(r, m, 1)).toISOString().slice(0, 7);
  const lista = new Set([...Object.keys(indeks), mies(d.getUTCFullYear(), d.getUTCMonth()), mies(d.getUTCFullYear(), d.getUTCMonth() - 1), '2000-01']);
  const wpisy = [];
  for (const miesiac of lista) {
    const mapa = await wczytajJson(env, 'm:' + miesiac, {});
    for (const w of Object.values(mapa)) if (w.odebrano > od) wpisy.push(w);
  }
  wpisy.sort((a, b) => a.odebrano - b.odebrano);
  return { wpisy, teraz };
}

async function zapiszWpisy(env, nowe) {
  // "odebrano" to czas serwera: GET ?od= filtruje po nim, a nie po zegarze telefonu,
  // więc wpis z opóźnionym zegarem nie przepadnie przy synchronizacji przyrostowej
  const odebrano = Date.now();
  const miesiace = {};
  for (const w of nowe) (miesiace[w.data.slice(0, 7)] ??= []).push(w);
  const indeks = await wczytajJson(env, 'indeks', {});
  let zapisane = 0;
  for (const [miesiac, lista] of Object.entries(miesiace)) {
    const mapa = await wczytajJson(env, 'm:' + miesiac, {});
    let zmiana = false;
    for (const w of lista) {
      const stary = mapa[w.id];
      if (stary && stary.zmieniono >= w.zmieniono) continue; // last-write-wins, remis wygrywa zapisany
      mapa[w.id] = { ...w, odebrano };
      zmiana = true;
      zapisane++;
    }
    if (zmiana) {
      await env.DANE.put('m:' + miesiac, JSON.stringify(mapa));
      // KV nie ma transakcji: równoległy POST może nadpisać ten miesiąc (patrz README, "Znane ryzyko");
      // max chroni przynajmniej przed cofnięciem czasu miesiąca w indeksie
      indeks[miesiac] = Math.max(Number(indeks[miesiac]) || 0, odebrano);
    }
  }
  if (zapisane) await env.DANE.put('indeks', JSON.stringify(indeks));
  return zapisane;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin');
    // przeglądarka z obcej strony nie dostaje nic; curl i CLI nie wysyłają Origin
    if (origin && origin !== env.ALLOWED_ORIGIN) return new Response(null, { status: 403, headers: { Vary: 'Origin' } });
    const h = naglowkiCors(env, origin);
    const odp = (status, dane) => new Response(JSON.stringify(dane), { status, headers: h });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });

    const auth = req.headers.get('Authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!env.TOKEN || !rownyStalyCzas(token, env.TOKEN)) return odp(401, { blad: 'brak autoryzacji' });

    const url = new URL(req.url);
    if (url.pathname !== '/wpisy') return odp(404, { blad: 'nie ma' });

    if (req.method === 'GET') {
      const od = Number(url.searchParams.get('od') || 0);
      if (!Number.isFinite(od) || od < 0) return odp(400, { blad: 'zle od' });
      return odp(200, await pobierz(env, od));
    }
    if (req.method !== 'POST') return odp(405, { blad: 'metoda' });

    if (Number(req.headers.get('Content-Length') || 0) > LIMIT_BODY) return odp(413, { blad: 'za duze' });
    const surowe = await req.arrayBuffer();
    if (surowe.byteLength > LIMIT_BODY) return odp(413, { blad: 'za duze' });
    let body;
    try {
      body = JSON.parse(new TextDecoder().decode(surowe));
    } catch {
      return odp(400, { blad: 'zly JSON' });
    }
    if (!body || !Array.isArray(body.wpisy) || body.wpisy.length > MAX_WPISOW) return odp(400, { blad: 'oczekuje {wpisy:[...]}' });
    const teraz = Date.now();
    const czyste = [];
    for (const [i, w] of body.wpisy.entries()) {
      const c = waliduj(w, teraz);
      if (typeof c === 'string') return odp(400, { blad: `wpis ${i}: ${c}` });
      czyste.push(c);
    }
    return odp(200, { ok: true, zapisane: await zapiszWpisy(env, czyste) });
  },
};
