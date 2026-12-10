// Synchronizacja z serwerem (worker/), wspólnym dla telefonów domowników oraz Donny.
// Aplikacja jest offline-first: wpis idzie najpierw do localStorage (D.wpisy, mapa id -> wpis w formacie API),
// a do kolejki trafia tylko jego id. Wysyłka bierze bieżącą wersję wpisu, więc kilka zmian to jeden POST.
// Bez adresu i tokenu w Ustawieniach nic nie wychodzi z telefonu.
// Usunięcie to nagrobek (usuniety: true), który zostaje lokalnie i na serwerze, żeby drugi telefon też go dostał.

const KLUCZ_SERWER = 'psy-serwer';
const KLUCZ_TOKEN = 'psy-token';
const KLUCZ_SYNC = 'psy-sync';
const PACZKA = 200; // worker przyjmuje do 500 wpisów i 256 KB na żądanie

// Upsert po id z last-write-wins po "zmieniono". Czysta funkcja: testowana w Node (tests/sync.test.js).
function zastosujWpis(mapa, w) {
  if (!w || !w.id || !w.typ || !w.data || typeof w.zmieniono !== 'number') return false;
  const lok = mapa[w.id];
  if (lok && (lok.zmieniono || 0) >= w.zmieniono) return false;
  const { odebrano, ...czysty } = w;
  mapa[w.id] = czysty;
  return true;
}

// Safari przed 15.4 nie ma randomUUID
function noweId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

if (typeof module !== 'undefined') module.exports = { zastosujWpis, noweId };

// ---------- część przeglądarkowa ----------

let S = Object.assign({ kolejka: [], odrzucone: [], znacznik: 0, ostatnio: 0, stan: '' }, (() => {
  try { return typeof window !== 'undefined' && JSON.parse(localStorage.getItem(KLUCZ_SYNC)); } catch { return null; }
})());
const zapiszSync = () => localStorage.setItem(KLUCZ_SYNC, JSON.stringify(S));
const ustawieniaSync = () => ({ serwer: (localStorage.getItem(KLUCZ_SERWER) || '').replace(/\/+$/, ''), token: localStorage.getItem(KLUCZ_TOKEN) || '' });

// zapis wpisu z aplikacji: lokalnie od razu, na serwer w tle
function zapiszWpis(w) {
  w.id ??= noweId();
  w.zmieniono = Math.max(Date.now(), (D.wpisy[w.id]?.zmieniono || 0) + 1);
  D.wpisy[w.id] = w;
  zapisz();
  doKolejki(w.id);
  return w;
}

function usunWpis(id) {
  const w = D.wpisy[id];
  if (!w) return;
  zapiszWpis({ id, typ: w.typ, data: w.data, usuniety: true });
}

function doKolejki(id) {
  if (!S.kolejka.includes(id)) S.kolejka.push(id);
  S.odrzucone = (S.odrzucone || []).filter((x) => x !== id); // poprawiony wpis dostaje drugą szansę
  zapiszSync();
  zaplanujSync();
}

// po podłączeniu serwera wszystko lokalne idzie raz na serwer; serwer bierze nowsze
function wszystkoDoKolejki() {
  S.kolejka = [...new Set([...S.kolejka, ...Object.keys(D.wpisy)])];
  zapiszSync();
}

let trwa = false, ponow = false, zwlokaSync;

function zaplanujSync() {
  clearTimeout(zwlokaSync);
  zwlokaSync = setTimeout(synchronizuj, 1500);
}

async function zapytanie(sciezka, opcje = {}) {
  const { serwer, token } = ustawieniaSync();
  const r = await fetch(serwer + sciezka, { ...opcje, cache: 'no-store', headers: { ...(opcje.headers || {}), Authorization: `Bearer ${token}` } });
  if (!r.ok) {
    const blad = await r.json().then((j) => j?.blad, () => '');
    throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status, blad: String(blad || '') });
  }
  return r.json();
}

// Worker odrzuca całą paczkę, gdy jeden wpis nie przejdzie walidacji ("wpis 3: zla skala").
// Taki wpis odkładamy na bok (zostaje lokalnie) i wysyłamy resztę, żeby nie blokował synchronizacji.
async function wyslijPaczke(paczka) {
  for (;;) {
    try {
      if (paczka.length) await zapytanie('/wpisy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wpisy: paczka }) });
      return;
    } catch (e) {
      const m = e.status === 400 && /^wpis (\d+):/.exec(e.blad);
      if (!m || !paczka[m[1]]) throw e;
      const [zly] = paczka.splice(Number(m[1]), 1);
      S.odrzucone = [...new Set([...(S.odrzucone || []), zly.id])];
    }
  }
}

async function synchronizuj() {
  const { serwer, token } = ustawieniaSync();
  if (!serwer || !token) return null;
  if (trwa) { ponow = true; return null; }
  if (navigator.onLine === false) {
    S.stan = 'offline';
    zapiszSync();
    pokazStanSync();
    return null;
  }
  trwa = true;
  let zmienione = 0;
  try {
    const wyslane = {};
    const doWyslania = S.kolejka.map((id) => D.wpisy[id]).filter(Boolean);
    let bladWysylki = null;
    try {
      for (let i = 0; i < doWyslania.length; i += PACZKA) {
        const paczka = doWyslania.slice(i, i + PACZKA);
        await wyslijPaczke(paczka);
        paczka.forEach((w) => (wyslane[w.id] = w.zmieniono));
      }
    } catch (e) {
      if (e.status === 401 || !e.status) throw e;
      bladWysylki = e; // błąd serwera przy wysyłce nie blokuje pobrania wpisów drugiej osoby
    }
    // co zmieniło się w trakcie wysyłki, zostaje w kolejce na następny raz
    S.kolejka = S.kolejka.filter((id) => D.wpisy[id] && D.wpisy[id].zmieniono !== wyslane[id] && !S.odrzucone.includes(id));

    const odp = await zapytanie(`/wpisy?od=${S.znacznik || 0}`);
    for (const w of odp.wpisy || []) {
      if (zastosujWpis(D.wpisy, w)) {
        zmienione++;
        S.kolejka = S.kolejka.filter((id) => id !== w.id); // serwer ma nowszą wersję
      }
    }
    if (typeof odp.teraz === 'number') S.znacznik = odp.teraz;
    if (zmienione) zapisz();
    S.ostatnio = Date.now();
    S.stan = bladWysylki ? `blad ${bladWysylki.status}` : 'ok';
  } catch (e) {
    S.stan = e.status === 401 ? 'token' : e.status ? `blad ${e.status}` : 'offline';
  } finally {
    trwa = false;
    zapiszSync();
  }
  // nie przerysowuj ekranu pod palcami, gdy ktoś właśnie coś wpisuje
  if (zmienione && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) odswiez();
  pokazStanSync();
  if (ponow) { ponow = false; synchronizuj(); }
  return S.stan;
}

function opisStanuSync() {
  const { serwer, token } = ustawieniaSync();
  if (!serwer || !token) return 'Wyłączona. Dane są tylko na tym telefonie.';
  const czekaja = S.kolejka.length ? ` Czeka na wysłanie: ${S.kolejka.length}.` : '';
  const odrzucone = S.odrzucone?.length ? ` Serwer odrzucił wpisy z błędną wartością (${S.odrzucone.length}).` : '';
  const kiedy = S.ostatnio ? new Date(S.ostatnio).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'jeszcze nie';
  const stan = { ok: 'Połączono.', offline: 'Brak połączenia, spróbuję, gdy wróci sieć.', token: 'Serwer odrzucił token. Sprawdź go.' }[S.stan] || (S.stan ? `Serwer zwrócił błąd (${S.stan.replace('blad ', '')}).` : '');
  return `${stan} Ostatnia synchronizacja: ${kiedy}.${czekaja}${odrzucone}`.trim();
}

function pokazStanSync() {
  const el = document.getElementById('s-stan');
  if (el) el.textContent = opisStanuSync();
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', synchronizuj);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && synchronizuj());
}
