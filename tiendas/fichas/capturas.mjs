// Las capturas de las fichas de las tiendas (fichas/ficha-tiendas.md, «Gráficos»), hechas con la versión de las tiendas
// (tiendas/www, la de node preparar-web.mjs) a los tamaños que piden:
//  · iPhone de 6,9" (App Store, obligatorio): 2868×1320
//  · iPad de 13" (App Store, si se ofrece en iPad): 2752×2064
//  · teléfono Android (Google Play): 1920×1080
// y el gráfico destacado de Google Play (1024×500) a partir de la portada de las tiendas. En cada aparato: la portada, el
// menú de pelota, las leyendas y un partido en marcha. Salen en fichas/graficos/capturas.
// Uso, desde tiendas/:  node fichas/capturas.mjs        (sirve www/ en el puerto 5191 mientras tanto)
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core'), sharp = req('sharp');
const D = dirname(fileURLToPath(import.meta.url)), RAIZ = resolve(D, '../..'), WWW = resolve(D, '../www'), OUT = join(D, 'graficos/capturas');
if (!existsSync(join(WWW, 'index.html'))) { console.error('Falta tiendas/www: node preparar-web.mjs'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const srv = createServer((q, r) => { let p = decodeURIComponent((q.url || '/').split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = join(WWW, p);
  if (!f.startsWith(WWW) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TIPOS[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => srv.listen(5191, ok));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// (node fichas/capturas.mjs --grafico rehace solo el gráfico destacado, sin navegador; --solo=ipad,android, solo esos aparatos)
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) || '').slice(7).split(',').filter(Boolean);
const APARATOS = process.argv.includes('--grafico') ? [] : [['iphone', 956, 440, 3], ['ipad', 1376, 1032, 2], ['android', 960, 540, 2]].filter(([n]) => !SOLO.length || SOLO.includes(n));
for (const [n, w, h, dpr] of APARATOS) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true });
  await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-pelota-repe', '0'); });
  await p.goto('http://127.0.0.1:5191/', { timeout: 300000 });
  await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${OUT}/${n}-1-portada.jpg`, type: 'jpeg', quality: 90 });
  await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(3000);
  await p.screenshot({ path: `${OUT}/${n}-2-menu.jpg`, type: 'jpeg', quality: 90 });
  // (las leyendas, las inventadas de la app; y se cierra el panel para seguir)
  // (solo se cierra lo que se ha abierto: el menú también es un panel, y un Escape de más vuelve a la portada)
  const capas = () => p.evaluate(() => document.querySelectorAll('.lg-root:not(.out)').length), antes = await capas();
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=leyendas]')?.click()); await p.waitForTimeout(3000);
  await p.screenshot({ path: `${OUT}/${n}-3-leyendas.jpg`, type: 'jpeg', quality: 90 });
  for (let i = 0; i < 4 && await capas() > antes; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(900); }
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), Ma = window.__game?.pelotaMatch; if (Ma?.game && q('[data-pel-go]')) { q('[data-pel-go]').click(); return 'J'; } if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') break; await p.waitForTimeout(500); }
  // (el partido, ya peloteando: el juego juega solo un rato y se saca cuando la pelota está en juego)
  await p.evaluate(() => { const g = window.__game?.pelotaMatch?.game; if (g) g.autoplay = true; });
  for (let i = 0; i < 120; i++) { const f = await p.evaluate(() => window.__game?.pelotaMatch?.game?.phase); if (f === 'rally' && i > 30) break; await p.waitForTimeout(500); }
  if (!await p.evaluate(() => !!window.__game?.pelotaMatch?.game)) { console.error(n, ': el partido no ha empezado, la captura 4 no vale'); process.exitCode = 1; }
  await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/${n}-4-partido.jpg`, type: 'jpeg', quality: 90, timeout: 240000 });
  console.log(n, 'hecho'); await p.close();
}
await b.close(); srv.close();
// (el gráfico destacado de Google Play: la portada de las tiendas a la derecha, entera de alto, y el título a la izquierda,
// sobre el morado de la app, sin pisar a ningún pelotari)
const FONDO = '#12061f', por = await sharp(join(RAIZ, 'src/assets/pelota/fondos/hp/leyendas-tienda.webp')).resize({ height: 500 }).toBuffer(), pm = await sharp(por).metadata();
const x0 = 1024 - pm.width, velo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${FONDO}"/><stop offset="${((x0 + 230) / 1024).toFixed(3)}" stop-color="${FONDO}" stop-opacity=".92"/><stop offset="${((x0 + 420) / 1024).toFixed(3)}" stop-color="${FONDO}" stop-opacity="0"/></linearGradient></defs><rect width="1024" height="500" fill="url(#g)"/></svg>`);
const tit = await sharp(join(RAIZ, 'public/pilota/titulo.webp')).resize({ width: 360 }).png().toBuffer(), tm = await sharp(tit).metadata();
await sharp({ create: { width: 1024, height: 500, channels: 3, background: FONDO } }).composite([{ input: por, left: x0, top: 0 }, { input: velo, left: 0, top: 0 }, { input: tit, left: 40, top: Math.round((500 - tm.height) / 2) }]).png().toFile(join(D, 'graficos/grafico-google-play-1024x500.png'));
console.log('capturas en', OUT);
