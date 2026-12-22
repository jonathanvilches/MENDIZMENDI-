// LA CARGA DE HERRI PILOTA, COMO EN EL MÓVIL (sustituye a las dos pruebas de carga que se pasaban desde la carpeta de pruebas temporales):
//  · C1: la web publicada, por su dirección de Herri Pilota (/herri-pilota/), en el ordenador (1280×720) y en el móvil tumbado (844×390):
//    del inicio al menú y a un partido libre, sin errores en la página
//  · C2: del menú de pelota al frontón de otro pueblo, sin que asome nunca la pantalla de carga de Herriz Herri (el autor, 14 dic 2026: «la
//    pantalla de carga del otro juego»; volvió a pasar después y se arregló dos veces más)
//  · C3: el móvil que hace de mando nunca enseña nada de Herriz Herri —«En el pueblo», la mochila, el mapa, el perro, el encierro—: en la portada, en
//    los menús, mientras se prepara el partido y jugando (el autor, 22 dic 2026: «Aún sale esto. Hay que desvincular un juego de otro»)
// Uso: node tools/prueba-carga.mjs [carpeta]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal [...]» y «errores [...]» vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-carga', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const prepara = async (W, H, n) => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => errores.push(`${n}: ${e.message.slice(0, 200)}`));
  await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    // (C3: lo que ve el móvil, cada 50 ms, desde que se abre la página)
    window.__ctxs = {}; setInterval(() => { try { const c = window.__mando?.ctx; if (c) window.__ctxs[c.m + ' «' + (c.tit || '') + '»'] = 1; } catch (e) { /* cargando */ } }, 50); }); return p; };
const mando = async (p, n) => { const l = Object.keys(await p.evaluate(() => window.__ctxs)), m = l.filter(x => !/^(menu|ventana|pelota|pasaka|panel) /.test(x) || /pueblo|Herriz Herri/i.test(x)); console.log(n, 'mando:', l.join(', ')); if (!l.length) M(`${n}: el móvil no recibe nada`); if (m.length) M(`${n} C3: el móvil enseña lo del otro juego: ${m.join(', ')}`); };
const alMenu = async (p) => { await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); };
// C1
for (const [W, H] of [[1280, 720], [844, 390]]) {
  const n = `C1 ${W}×${H}`, p = await prepara(W, H, n);
  await p.goto(BASE + '/herri-pilota/', { timeout: 300000 }); await alMenu(p);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  let juego = false; for (let i = 0; i < 300; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), Ma = window.__game?.pelotaMatch; if (Ma?.game && q('[data-pel-go]')) { q('[data-pel-go]').click(); return 'J'; } if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') { juego = true; break; } await p.waitForTimeout(500); }
  if (!juego) M(`${n}: no llega al partido`); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/c1-${W}.jpg`, type: 'jpeg', quality: 70 });
  console.log(n, juego ? 'partido en marcha' : 'SIN PARTIDO'); await mando(p, n); await p.close();
}
// C2
{ const n = 'C2 otro pueblo', p = await prepara(844, 390, n);
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await alMenu(p);
  await p.evaluate((id) => window.__exit(null, { pelota: id }), process.env.ID || 'leitza');
  let asoma = 0, llega = false; for (let k = 0; k < 90; k++) {
    const s = await p.evaluate(() => { const L = document.getElementById('loading'), vis = (e) => !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.02;
      // (lo que se ve de verdad: la pantalla de carga de Herriz Herri puede estar debajo de la portada de Herri Pilota, tapada; asoma si en
      // el centro o en las esquinas de la pantalla lo de encima es ella)
      const encima = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9], [0.1, 0.9], [0.9, 0.1]].some(([x, y]) => { const e = document.elementFromPoint(innerWidth * x, innerHeight * y); return !!e && !!L && L.contains(e); });
      return { load: vis(L) && !L.classList.contains('hidden') && encima, menu: !!document.querySelector('.pm-pant'), pueblo: window.__game?.def?.id }; });
    if (s.load) { asoma++; if (asoma === 1) await p.screenshot({ path: `${OUT}/c2-asoma.jpg`, type: 'jpeg', quality: 70 }); }
    if (s.menu && s.pueblo && k > 3) { llega = true; break; } await p.waitForTimeout(400); }
  if (asoma) M(`${n}: asoma la pantalla de carga de Herriz Herri (${asoma} veces)`); if (!llega) M(`${n}: no llega al menú del otro pueblo`);
  console.log(n, llega ? 'llega' : 'NO LLEGA', 'pantalla de carga vista', asoma); await mando(p, n); await p.close(); }
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores.slice(0, 8)));
await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
