// Prueba la web de la app (tiendas/www) antes de subirla a las tiendas (tiendas/LEEME.md): la sirve en el puerto 5190 como
// si fuera la web publicada y le pasa las pruebas del juego de antes de publicar (tools/prueba-carga.mjs, prueba-final.mjs y
// prueba-rey.mjs: arrancar, acabar partidos, El rey de la pista…). Además apunta cualquier archivo que el juego pida y no
// esté en la app: si sale alguno, preparar-web.mjs quitó algo que Herri Pilota sí usa (se saca de su lista FUERA).
// Uso, desde tiendas/ y con el puerto 5190 libre:  node probar-web.mjs   (o solo una: node probar-web.mjs prueba-final)
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)), RAIZ = resolve(D, '..'), WWW = join(D, 'www');
if (!existsSync(join(WWW, 'index.html'))) { console.error('Falta tiendas/www: node preparar-web.mjs'); process.exit(1); }
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const faltan = new Map();
const srv = createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/herri-pilota\//, '/');   // (las pruebas abren /herri-pilota/ o /?app=pilota: las dos, la página de la app)
  if (p.endsWith('/')) p += 'index.html';
  const f = join(WWW, p);
  if (!f.startsWith(WWW) || !existsSync(f) || statSync(f).isDirectory()) {
    if (!/favicon/.test(p)) faltan.set(p, (faltan.get(p) || 0) + 1);
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'Content-Type': TIPOS[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  res.end(readFileSync(f));
});
await new Promise((ok, ko) => { srv.once('error', ko); srv.listen(5190, ok); }).catch(e => { console.error('El puerto 5190 está ocupado: para el otro servidor'); process.exit(1); });
const PRUEBAS = process.argv.slice(2).length ? process.argv.slice(2) : ['prueba-carga', 'prueba-final', 'prueba-rey'];
const res = [];
for (const t of PRUEBAS) {
  console.log(`\n== ${t}`);
  // (sin bloquear: este mismo programa es el que le sirve los archivos a la prueba)
  const out = await new Promise((ok) => { let o = ''; const c = spawn('node', [`tools/${t.replace(/\.mjs$/, '')}.mjs`], { cwd: RAIZ, env: { ...process.env, TIENDA: '1' } }); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', () => ok(o)); });
  const mal = out.match(/^mal (.*)$/m)?.[1], err = out.match(/^errores (.*)$/m)?.[1];
  console.log(out.split('\n').slice(-6).join('\n'));
  res.push({ t, bien: mal === '[]' && (err == null || err === '[]') });
}
srv.close();
console.log('\n== Resultado');
for (const r of res) console.log(`${r.bien ? 'bien' : 'MAL '}  ${r.t}`);
console.log(faltan.size ? `Archivos que el juego pidió y no están en la app (${faltan.size}):\n` + [...faltan].map(([p, n]) => `  ${p} (${n})`).join('\n') : 'Ningún archivo pedido falta en la app.');
process.exit(res.every(r => r.bien) && !faltan.size ? 0 : 1);
