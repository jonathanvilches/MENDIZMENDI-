// node mov.mjs <modelo.glb (en esta carpeta)> <carpeta> <cámaras, p. ej. a,b,c> [paso] [ancho]: un PNG por fotograma y cámara
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const DIR = path.dirname(new URL(import.meta.url).pathname), [F, OUT, CAMS = 'a,b', PASO = '1', W = '640'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(b); }); }).listen(8133);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +W, height: +W } }); p.on('pageerror', e => console.log('error:', e.message)); p.on('console', m => m.type() === 'error' && console.log('consola:', m.text().slice(0, 300)));
await p.goto(`http://127.0.0.1:8133/mov2.html?f=${F}&w=${W}&h=${W}&clip=${process.env.CLIP || ""}&${process.env.Q || ""}`); await p.waitForFunction(() => window.__ok, null, { timeout: 600000 });
const LENTO = +(process.env.LENTO || 1); const n = process.env.N ? +process.env.N : (await p.evaluate(() => window.__n)) * LENTO; const solo = process.env.SOLO ? process.env.SOLO.split(',').map(Number) : null;
let k = 0;
for (let fr = 0; fr < n; fr += +PASO) {
  if (solo && !solo.includes(fr)) continue;
  if (process.env.PARP) { const pat = process.env.PARP.split(','); const st = pat[fr % pat.length]; await p.evaluate(n => window.__lid(n), st === 'm' ? 'Eyelid_Half' : st === 'c' ? 'Eyelid_Closed' : ''); }
  for (const c of CAMS.split(',')) { const d = await p.evaluate(([fr, c]) => window.__set(fr, c), [fr / LENTO, c]); fs.writeFileSync(path.join(OUT, `${c}_${String(k).padStart(4, '0')}.png`), Buffer.from(d.split(',')[1], 'base64')); }
  k++;
}
console.log('hecho', n, 'fotogramas,', k, 'guardados'); await b.close(); srv.close();
