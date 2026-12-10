// narzedzia/donna.sh na lokalnym workerze (KV w pamięci). Wymaga zsh, curl i python3 (macOS).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { uruchomWorker } from '../narzedzia/serwer-lokalny.mjs';

const ex = promisify(execFile);

test('donna.sh dzien i tydzien drukują podsumowanie; token z uprawnieniami 600', { skip: process.platform === 'win32' }, async () => {
  const { url, serwer } = await uruchomWorker({ token: 'tok' });
  try {
    const konfig = await mkdtemp(join(tmpdir(), 'psy-'));
    await writeFile(join(konfig, 'token'), 'tok\n');
    await chmod(join(konfig, 'token'), 0o644);
    const env = { ...process.env, PSY_KONFIG: konfig, PSY_URL: url };
    await assert.rejects(ex('narzedzia/donna.sh', ['dzien'], { env }), /wymagane 600/);
    await chmod(join(konfig, 'token'), 0o600);
    const t = Date.now();
    const wpisy = [
      { id: 'a', typ: 'spacer', data: '2026-12-10', zmieniono: t, kto: 'B', trening: true, psy: { bailey: { skala: 3, na: ['psy'], smaczek: 'tak', smaczki: 4 }, zola: { skala: 1 } } },
      { id: 'b', typ: 'spacer', data: '2026-12-02', zmieniono: t, kto: 'A', psy: { bailey: { skala: 5, na: ['rowery'] } } },
      { id: 'c', typ: 'cwiczenie', data: '2026-12-09', zmieniono: t, kto: 'A', cwiczenie: 'gra-w-imie', pies: 'oba', poziom: 2, ocena: 'udane', smaczki: 5 },
    ];
    await fetch(url + '/wpisy', { method: 'POST', headers: { Authorization: 'Bearer tok', 'Content-Type': 'application/json' }, body: JSON.stringify({ wpisy }) });
    const dzien = (await ex('narzedzia/donna.sh', ['dzien', '2026-12-10'], { env })).stdout;
    assert.match(dzien, /Bailey: 1 spacerów, średnia skala 3.0; szczekał na: psy 1/);
    const tydzien = (await ex('narzedzia/donna.sh', ['tydzien', '2026-12-10'], { env })).stdout;
    assert.match(tydzien, /tydzień wcześniej 5.0, lepiej/);
    assert.match(tydzien, /gra-w-imie, oba, poziom 2, udane/);
    assert.match(tydzien, /dni z treningiem: 2/);
  } finally {
    serwer.close();
  }
});
