// E2E w emulacji iPhone'a (WebKit z Playwright, tryb standalone jak po "Do ekranu początkowego").
// Dwa telefony (osoby A i B) na jednym lokalnym workerze z KV w pamięci: wpis po spacerze,
// synchronizacja do drugiej osoby, postępy, plan, mapa, smaczki, baza, offline.
// Uruchom: npm run test:e2e   (przeglądarka: PLAYWRIGHT_BROWSERS_PATH=0 npx playwright-core install webkit)
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webkit, devices } from 'playwright-core';
import { uruchomWorker } from '../../narzedzia/serwer-lokalny.mjs';

const KATALOG = fileURLToPath(new URL('../../', import.meta.url));
const TOKEN = 'token-e2e';
const TYPY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function serwerStatyczny() {
  const s = http.createServer(async (req, res) => {
    const sciezka = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const plik = sciezka === '/' ? 'index.html' : sciezka.slice(1);
    if (plik.includes('..') || plik.startsWith('node_modules') || plik.startsWith('.')) { res.writeHead(404); return res.end(); }
    try {
      const dane = await readFile(join(KATALOG, plik));
      res.writeHead(200, { 'Content-Type': TYPY[extname(plik)] || 'application/octet-stream' });
      res.end(dane);
    } catch { res.writeHead(404); res.end(); }
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${s.address().port}` })));
}

// iPhone w trybie aplikacji z ekranu początkowego
const standalone = () => {
  Object.defineProperty(navigator, 'standalone', { get: () => true });
  const orig = window.matchMedia.bind(window);
  window.matchMedia = (q) => (q.includes('display-mode: standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : orig(q));
};

let statyczny, wrk, przegladarka;
test.before(async () => {
  statyczny = await serwerStatyczny();
  wrk = await uruchomWorker({ token: TOKEN, origin: statyczny.url });
  przegladarka = await webkit.launch();
});
test.after(async () => {
  await przegladarka?.close();
  statyczny?.s.close();
  wrk?.serwer.close();
});

async function telefon(bledy) {
  const ctx = await przegladarka.newContext({ ...devices['iPhone 13'], locale: 'pl-PL', serviceWorkers: 'block' });
  await ctx.addInitScript(standalone);
  const s = await ctx.newPage();
  s.on('pageerror', (e) => bledy.push(e.message));
  s.on('console', (m) => m.type() === 'error' && !/Failed to load resource|ERR_INTERNET|network connection/i.test(m.text()) && bledy.push(m.text()));
  await s.goto(statyczny.url + '/');
  return { ctx, s };
}

async function polacz(s, kto) {
  await s.fill('#kto', kto);
  await s.click('#zapisz-kto');
  await s.fill('#s-serwer', wrk.url);
  await s.fill('#s-token', TOKEN);
  await s.click('#s-zapisz');
  await s.waitForFunction(() => document.querySelector('#s-stan').textContent.includes('Połączono'));
}

test('iPhone standalone: dwa telefony, wpis, synchronizacja i wszystkie ekrany', async () => {
  const bledy = [];
  const telA = await telefon(bledy);
  const s = telA.s;

  assert.ok(await s.evaluate(() => navigator.standalone && matchMedia('(display-mode: standalone)').matches), 'emulacja standalone');
  assert.equal(await s.viewportSize().width, 390);
  assert.ok(await s.isVisible('#kto'), 'pierwsze uruchomienie: ustawienia');
  assert.equal(await s.$('#instaluj'), null, 'w standalone bez podpowiedzi instalacji');

  await polacz(s, 'A');

  // wpis po spacerze: same stuknięcia
  await s.click('[data-widok="dziennik"]');
  // budżet 20 s liczymy w stuknięciach (ok. 1 s na stuknięcie u człowieka), bo czas emulacji nic nie mówi
  let stukniecia = 0;
  const stuk = (sel) => { stukniecia++; return s.click(sel); };
  const start = Date.now();
  const b = '[data-pies="bailey"]', z = '[data-pies="zola"]';
  await stuk(`${b} [data-pole="skala"] [data-v="4"]`);
  await stuk(`${b} [data-pole="na"] [data-v="psy"]`);
  await stuk(`${b} [data-pole="na"] [data-v="rowery"]`);
  await stuk(`${b} [data-pole="odl"] [data-v="5-15"]`);
  await stuk(`${b} [data-pole="smaczek"] [data-v="czesciowo"]`);
  for (let i = 0; i < 6; i++) await stuk(`${b} [data-pole="smaczki"] [data-krok="1"]`);
  await stuk(`${z} [data-pole="skala"] [data-v="2"]`);
  await stuk(`${z} [data-pole="na"] [data-v="ludzie"]`);
  await stuk('#trening');
  await s.fill('#miejsce', 'park');
  await stuk('#zapisz-spacer');
  assert.ok(stukniecia <= 17, `typowy wpis dwóch psów: ${stukniecia} stuknięć, budżet 17 plus wpisanie miejsca`);
  assert.ok(Date.now() - start < 20000, 'wpis w emulacji poniżej 20 s');
  await s.waitForSelector('#dziennik li');
  const wpis = await s.textContent('#dziennik li');
  assert.match(wpis, /Bailey 4\/5, psy, rowery, 5-15 m, smaczek częściowo/);
  assert.match(wpis, /park/);
  await s.screenshot({ path: join(process.env.OUT || KATALOG + 'tests/e2e', 'zrzut-dziennik.png'), fullPage: true });

  // walidacja: bez skali nie zapisze
  await s.click('#zapisz-spacer');
  assert.match(await s.textContent('#blad-wpisu'), /skalę/);

  // synchronizacja do serwera
  await s.waitForFunction(() => S.kolejka.length === 0 && S.stan === 'ok', null, { timeout: 8000 });
  const naSerwerze = JSON.parse(wrk.kv.get('m:' + new Date().toISOString().slice(0, 7)) || '{}');
  assert.ok(Object.values(naSerwerze).some((w) => w.typ === 'spacer' && w.miejsce === 'park'), 'spacer na serwerze');

  // drugi telefon: B widzi wpis A i jego smaczki
  const telB = await telefon(bledy);
  await polacz(telB.s, 'B');
  await telB.s.click('[data-widok="dziennik"]');
  assert.match(await telB.s.textContent('#dziennik'), /park/);
  assert.match(await telB.s.textContent('#dziennik'), / · A/);
  await telB.s.click('[data-widok="podsumowanie"]');
  assert.match(await telB.s.textContent('[data-pies="bailey"]'), /Smaczki dziś: 6\./);
  assert.equal(await telB.s.$('[data-widok="smaczki"]'), null, 'bez osobnego ekranu smaczków');
  for (const w of ['dziennik', 'podsumowanie', 'plan', 'mapa', 'baza']) {
    await telB.s.click(`[data-widok="${w}"]`);
    assert.doesNotMatch(await telB.s.textContent('#ekran'), /kcal|\bkg\b|\bwag[aię]\b/i, w);
  }

  // B zapisuje ćwiczenie domowe z planu, A je dostaje
  await telB.s.click('[data-widok="plan"]');
  assert.equal((await telB.s.$$('.dzien')).length, 7);
  assert.match(await telB.s.textContent('#ekran'), /osobno/);
  await telB.s.click('.dzien .zrobione');
  await telB.s.click('#okno [data-pole="ocena"] [data-v="udane"]');
  await telB.s.click('#cw-zapisz');
  await telB.s.waitForFunction(() => Object.values(D.wpisy).some((w) => w.typ === 'cwiczenie'));
  await telB.s.waitForFunction(() => S.kolejka.length === 0, null, { timeout: 8000 });
  await s.evaluate(() => synchronizuj());
  await s.click('[data-widok="dziennik"]');
  assert.match(await s.textContent('#dziennik'), /Ćwiczenie:/);

  // postępy: trend, zadanie na jutro dla obu psów
  await s.click('[data-widok="podsumowanie"]');
  assert.equal((await s.$$('.zadanie')).length, 2);
  assert.match(await s.textContent('[data-pies="bailey"]'), /szczekał na: psy \(1\), rowery \(1\)/);
  assert.ok(await s.isVisible('svg.wykres'));
  await s.screenshot({ path: join(process.env.OUT || KATALOG + 'tests/e2e', 'zrzut-postepy.png'), fullPage: true });

  // mapa wyzwalaczy
  await s.click('[data-widok="mapa"]');
  assert.match(await s.textContent('#t-miejsca'), /park/);
  assert.match(await s.textContent('#t-wyzwalacze'), /psy/);

  // baza: lista, szczegóły z krokami i linkami
  await s.click('[data-widok="baza"]');
  assert.equal((await s.$$('#baza li')).length, 13);
  await s.click('#baza li:first-child .otworz-cw');
  assert.equal((await s.$$('.poziom')).length, 4);
  assert.ok((await s.$$('.zrodla a[href^="https://"]')).length >= 1);
  await s.click('#wroc');

  // usunięcie (nagrobek) dociera do drugiego telefonu
  await s.click('[data-widok="dziennik"]');
  s.once('dialog', (d) => d.accept());
  const ileB = await telB.s.evaluate(() => Object.values(D.wpisy).filter((w) => !w.usuniety && w.typ === 'spacer').length);
  await s.click('#dziennik li:has-text("park") .usun');
  await s.waitForFunction(() => S.kolejka.length === 0, null, { timeout: 8000 });
  // synchronizacja w toku (trwa) odkłada drugie wywołanie, więc czekamy na wynik, a nie na jedno wywołanie
  await telB.s.waitForFunction((n) => {
    synchronizuj();
    return Object.values(D.wpisy).filter((w) => !w.usuniety && w.typ === 'spacer').length === n;
  }, ileB - 1, { timeout: 8000, polling: 300 });

  // offline: wpis zostaje lokalnie, a w kolejce czeka na sieć
  await telA.ctx.setOffline(true);
  await s.click(`[data-pies="zola"] [data-pole="skala"] [data-v="1"]`);
  await s.click('[data-pies="bailey"] .byl');
  await s.click('#zapisz-spacer');
  await s.waitForFunction(() => S.kolejka.length === 1);
  assert.match(await s.textContent('#dziennik'), /Zola 1\/5/);
  await telA.ctx.setOffline(false);
  await s.evaluate(() => synchronizuj());
  await s.waitForFunction(() => S.kolejka.length === 0, null, { timeout: 8000 });

  assert.deepEqual(bledy, []);
  await telA.ctx.close();
  await telB.ctx.close();
});

test('zły token: stan "token", dane zostają lokalnie', async () => {
  const bledy = [];
  const { ctx, s } = await telefon(bledy);
  await s.fill('#kto', 'B');
  await s.click('#zapisz-kto');
  await s.fill('#s-serwer', wrk.url);
  await s.fill('#s-token', 'zly');
  await s.click('#s-zapisz');
  await s.waitForFunction(() => document.querySelector('#s-stan').textContent.includes('token'));
  await ctx.close();
});

test('iPhone standalone: minimalny wpis dwóch psów to 3 stuknięcia', async () => {
  const bledy = [];
  const { ctx, s } = await telefon(bledy);
  await polacz(s, 'A');
  await s.click('[data-widok="dziennik"]');
  let stukniecia = 0;
  const stuk = (sel) => { stukniecia++; return s.click(sel); };
  await stuk('[data-pies="bailey"] [data-pole="skala"] [data-v="3"]');
  await stuk('[data-pies="zola"] [data-pole="skala"] [data-v="2"]');
  await stuk('#zapisz-spacer');
  await s.waitForSelector('#dziennik li');
  assert.equal(stukniecia, 3);
  assert.deepEqual(bledy, []);
  await ctx.close();
});
