// Worker na lokalnym http z KV w pamięci, do testu donna.sh i aplikacji bez Cloudflare.
// Uruchom: TOKEN=cos node narzedzia/serwer-lokalny.mjs [port] [origin]   (domyślnie 8787)
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import worker from '../worker/src/index.js';

export function uruchomWorker({ token, origin = 'https://oliver-dolski.github.io', port = 0 }) {
  const m = new Map();
  const kv = { get: async (k, t) => (m.has(k) ? (t === 'json' ? JSON.parse(m.get(k)) : m.get(k)) : null), put: async (k, v) => void m.set(k, v) };
  const env = { TOKEN: token, ALLOWED_ORIGIN: origin, DANE: kv, MARGINES_MS: 0 };
  const serwer = http.createServer(async (req, res) => {
    const czesci = [];
    for await (const c of req) czesci.push(c);
    const body = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(czesci);
    const r = await worker.fetch(new Request(`http://127.0.0.1${req.url}`, { method: req.method, headers: req.headers, body }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
  return new Promise((ok) => serwer.listen(port, '127.0.0.1', () => ok({ serwer, env, kv: m, url: `http://127.0.0.1:${serwer.address().port}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.env.TOKEN) throw new Error('ustaw TOKEN');
  const { url } = await uruchomWorker({ token: process.env.TOKEN, port: Number(process.argv[2] || 8787), origin: process.argv[3] });
  console.log(`worker lokalnie: ${url}`);
}
