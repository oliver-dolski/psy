// Generuje ikona-180.png i ikona-512.png z narzedzia/ikona.html (WebKit z Playwright, jak w testach E2E).
// Uruchom: PLAYWRIGHT_BROWSERS_PATH=0 node narzedzia/ikony.mjs
import { webkit } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const katalog = fileURLToPath(new URL('..', import.meta.url));
const przegladarka = await webkit.launch();
for (const rozmiar of [180, 512]) {
  const s = await przegladarka.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: rozmiar / 512 });
  await s.goto('file://' + katalog + 'narzedzia/ikona.html');
  await s.screenshot({ path: `${katalog}ikona-${rozmiar}.png` });
  await s.close();
}
await przegladarka.close();
console.log('ikony zapisane');
