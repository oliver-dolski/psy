// Worker bez sieci i bez wranglera: handler z worker/src/index.js, KV w pamięci.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import worker, { WYZWALACZE, ODLEGLOSCI, PSY } from '../worker/src/index.js';

const require = createRequire(import.meta.url);

export function kvWPamieci() {
  const m = new Map();
  const licz = { get: 0, put: 0 };
  return {
    m, licz,
    async get(k, typ) { licz.get++; const v = m.get(k); return v === undefined ? null : typ === 'json' ? JSON.parse(v) : v; },
    async put(k, v) { licz.put++; m.set(k, v); },
  };
}

const ORIGIN = 'https://oliver-dolski.github.io';
const TOKEN = 'token-testowy-123';
const noweEnv = () => ({ TOKEN, ALLOWED_ORIGIN: ORIGIN, DANE: kvWPamieci(), MARGINES_MS: 0 });

function zap(env, metoda, sciezka, { body, token = TOKEN, origin, naglowki = {} } = {}) {
  const h = { ...naglowki };
  if (token) h.Authorization = 'Bearer ' + token;
  if (origin) h.Origin = origin;
  if (body !== undefined) h['Content-Type'] = 'application/json';
  return worker.fetch(new Request('https://w.test' + sciezka, { method: metoda, headers: h, body: typeof body === 'string' ? body : body && JSON.stringify(body) }), env);
}
const teraz = () => Date.now();
const spacer = (id, zmieniono, extra = {}) => ({ id, typ: 'spacer', data: '2026-12-10', zmieniono, kto: 'A', trening: true, psy: { bailey: { skala: 3, na: ['psy'], odl: '5-15', smaczek: 'tak', smaczki: 5 } }, ...extra });

test('słowniki workera zgodne z aplikacją', () => {
  const P = require('../postepy.js');
  assert.deepEqual(WYZWALACZE, require('../cwiczenia.js').WYZWALACZE);
  assert.deepEqual(ODLEGLOSCI, P.ODLEGLOSCI.map((o) => o.id));
  assert.deepEqual(PSY, P.PSY.map((p) => p.id));
});

test('401 bez tokenu i ze złym tokenem, bez szczegółów', async () => {
  const env = noweEnv();
  for (const token of [null, 'zly']) {
    const r = await zap(env, 'GET', '/wpisy', { token });
    assert.equal(r.status, 401);
    assert.deepEqual(await r.json(), { blad: 'brak autoryzacji' });
  }
  assert.equal((await zap({ ...env, TOKEN: '' }, 'GET', '/wpisy', { token: '' })).status, 401);
});

test('403 dla obcego Origin, CORS dla GitHub Pages, preflight 204', async () => {
  const env = noweEnv();
  assert.equal((await zap(env, 'GET', '/wpisy', { origin: 'https://zla.strona' })).status, 403);
  const r = await zap(env, 'GET', '/wpisy', { origin: ORIGIN });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  const p = await zap(env, 'OPTIONS', '/wpisy', { origin: ORIGIN, token: null });
  assert.equal(p.status, 204);
  assert.match(p.headers.get('Access-Control-Allow-Headers'), /Authorization/);
  assert.equal((await zap(env, 'GET', '/wpisy')).headers.get('Access-Control-Allow-Origin'), null);
});

test('zapis i odczyt: nieznane pola wycięte, liczby z tekstu, odebrano dopisane', async () => {
  const env = noweEnv();
  const w = spacer('a-1', teraz(), { hakowanie: 'x', psy: { bailey: { skala: '4', na: ['psy', 'psy'], smaczki: '3', obce: 1 } } });
  const r = await zap(env, 'POST', '/wpisy', { body: { wpisy: [w] } });
  assert.deepEqual(await r.json(), { ok: true, zapisane: 1 });
  const { wpisy } = await (await zap(env, 'GET', '/wpisy?od=0')).json();
  assert.equal(wpisy.length, 1);
  assert.equal(wpisy[0].hakowanie, undefined);
  assert.deepEqual(wpisy[0].psy, { bailey: { skala: 4, na: ['psy'], smaczki: 3 } });
  assert.equal(typeof wpisy[0].odebrano, 'number');
});

test('last-write-wins, nagrobek, synchronizacja przyrostowa po od', async () => {
  const env = noweEnv();
  const t = teraz();
  await zap(env, 'POST', '/wpisy', { body: { wpisy: [spacer('x', t)] } });
  const { teraz: znacznik } = await (await zap(env, 'GET', '/wpisy?od=0')).json();
  const starszy = await (await zap(env, 'POST', '/wpisy', { body: { wpisy: [spacer('x', t - 10, { kto: 'B' })] } })).json();
  assert.equal(starszy.zapisane, 0);
  await new Promise((r) => setTimeout(r, 5));
  await zap(env, 'POST', '/wpisy', { body: { wpisy: [{ id: 'x', typ: 'spacer', data: '2026-12-10', zmieniono: t + 1, usuniety: true }] } });
  const { wpisy } = await (await zap(env, 'GET', `/wpisy?od=${znacznik}`)).json();
  assert.equal(wpisy.length, 1);
  assert.equal(wpisy[0].usuniety, true);
  assert.equal(wpisy[0].kto, undefined);
});

test('klucz na miesiąc: 20 wpisów w jednym POST to 2 zapisy KV', async () => {
  const env = noweEnv();
  const wpisy = Array.from({ length: 20 }, (_, i) => spacer('m' + i, teraz()));
  await zap(env, 'POST', '/wpisy', { body: { wpisy } });
  assert.equal(env.DANE.licz.put, 2);
  assert.deepEqual([...env.DANE.m.keys()].sort(), ['indeks', 'm:2026-12']);
});

test('cwiczenie przechodzi walidację, dawny typ pies jest pomijany bez błędu', async () => {
  const env = noweEnv();
  const t = teraz();
  const r = await zap(env, 'POST', '/wpisy', { body: { wpisy: [
    { id: 'c1', typ: 'cwiczenie', data: '2026-12-10', zmieniono: t, kto: ' B ', cwiczenie: 'gra-w-imie', pies: 'oba', poziom: 2, ocena: 'udane', smaczki: 8, minuty: '5', notatka: 'ok' },
    { id: 'pies-zola', typ: 'pies', data: '2000-01-01', zmieniono: t, pies: 'zola', waga: '7,5', smaczekKcal: 3 },
  ] } });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).zapisane, 1);
  const { wpisy } = await (await zap(env, 'GET', '/wpisy?od=0')).json();
  assert.equal(wpisy.find((w) => w.id === 'pies-zola'), undefined);
  assert.equal(wpisy.find((w) => w.id === 'c1').minuty, 5);
  assert.equal(wpisy.find((w) => w.id === 'c1').kto, 'B', 'kto po trim');
});

test('walidacja: zły wpis odrzuca paczkę z numerem wpisu', async () => {
  const env = noweEnv();
  const t = teraz();
  const zle = [
    [{ ...spacer('z', t), kto: '   ' }, 'zle kto'],
    [{ ...spacer('z', t), kto: 'x'.repeat(21) }, 'zle kto'],
    [{ ...spacer('z', t), kto: 7 }, 'zle kto'],
    [{ ...spacer('z', t), psy: { bailey: { skala: 6 } } }, 'bailey: zla skala'],
    [{ ...spacer('z', t), psy: { bailey: { skala: 2, na: ['koty'] } } }, 'bailey: zle wyzwalacze'],
    [{ ...spacer('z', t), psy: { bailey: { skala: 2, odl: '100' } } }, 'bailey: zla odleglosc'],
    [{ ...spacer('z', t), psy: {} }, 'spacer bez psa'],
    [{ ...spacer('z', t), miejsce: 'x'.repeat(41) }, 'zle miejsce'],
    [{ ...spacer('z', t), data: '2026-02-30' }, 'zla data'],
    [{ ...spacer('z', t), id: 'a b' }, 'zle id'],
    [{ ...spacer('z', t), zmieniono: t + 3 * 86400000 }, 'zle zmieniono'],
    [{ id: 'c', typ: 'cwiczenie', data: '2026-12-10', zmieniono: t, kto: 'A', cwiczenie: 'x', pies: 'oba', poziom: 5 }, 'zly poziom'],
    [{ id: 'c', typ: 'cwiczenie', data: '2026-12-10', zmieniono: t, kto: 'A', cwiczenie: 'x', pies: 'rex', poziom: 1 }, 'zly pies'],
    [{ ...spacer('z', t), typ: 'posilek' }, 'zly typ'],
  ];
  for (const [w, blad] of zle) {
    const r = await zap(env, 'POST', '/wpisy', { body: { wpisy: [spacer('ok', t), w] } });
    assert.equal(r.status, 400, blad);
    assert.deepEqual(await r.json(), { blad: `wpis 1: ${blad}` });
  }
  assert.equal(env.DANE.licz.put, 0);
});

test('limity: rozmiar 413, liczba wpisów, zły JSON, 404, 405', async () => {
  const env = noweEnv();
  assert.equal((await zap(env, 'POST', '/wpisy', { body: 'x'.repeat(300 * 1024) })).status, 413);
  assert.equal((await zap(env, 'POST', '/wpisy', { body: { wpisy: Array(501).fill({}) } })).status, 400);
  assert.equal((await zap(env, 'POST', '/wpisy', { body: '{zly' })).status, 400);
  assert.equal((await zap(env, 'GET', '/inne')).status, 404);
  assert.equal((await zap(env, 'PUT', '/wpisy')).status, 405);
  assert.equal((await zap(env, 'GET', '/wpisy?od=-1')).status, 400);
});

test('równoległe POST-y do różnych miesięcy nie ukrywają miesiąca przed GET', async () => {
  // KV z opóźnieniem: oba POST-y czytają ten sam stary indeks i jeden gubi drugi miesiąc
  const kv = kvWPamieci();
  const pauza = () => new Promise((r) => setTimeout(r, 5));
  const env = { ...noweEnv(), DANE: { ...kv, async get(k, t) { const v = await kv.get(k, t); await pauza(); return v; }, async put(k, v) { await pauza(); return kv.put(k, v); } } };
  const d = new Date();
  const biezacy = d.toISOString().slice(0, 10);
  const poprzedni = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 15)).toISOString().slice(0, 10);
  await Promise.all([zap(env, 'POST', '/wpisy', { body: { wpisy: [spacer('a', teraz(), { data: biezacy })] } }), zap(env, 'POST', '/wpisy', { body: { wpisy: [spacer('b', teraz(), { data: poprzedni })] } })]);
  const ids = (await (await zap(env, 'GET', '/wpisy?od=0')).json()).wpisy.map((w) => w.id).sort();
  assert.deepEqual(ids, ['a', 'b']);
});
