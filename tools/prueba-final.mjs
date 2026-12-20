// Prueba del FINAL de los partidos de pelota: que un partido se acabe, que «Volver al menú» vuelva al menú y que después se pueda
// empezar otro. Tres casos, en el móvil tumbado (844×390): un partido libre con su final de verdad (el apretón de manos, el baile y
// los mejores tantos), una partida de «El rey de la pista» entera (con sus cambios de rival) y un partido que se deja a medias desde
// la pausa («Salir» › «Sí»).
// (El autor, 20 dic 2026: «Se me ha vuelto a parar». Con la publicación 179, la limpieza del final de TODOS los partidos daba un error
// —«reyIds is not defined», game/fronton.js— y el juego no volvía al menú; las pruebas de entonces —carga-otro, juez-cerca-web y
// prueba-botones— no acababan ningún partido y no lo vieron. Desde ese día se pasa también esta antes de cada publicación.)
// Uso: node tools/prueba-final.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada, por defecto); SOLO=libre|rey|salir.
//      Acaba con «mal [...]» (lo que no ha ido) y «errores [...]» (de la página): las dos listas tienen que salir vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-final', BASE = process.env.URL || 'http://127.0.0.1:5190';
mkdirSync(OUT, { recursive: true });
const CASOS = [{ n: 'libre', a: 'libre', real: true }, { n: 'rey', a: 'rey' }, { n: 'salir', a: 'libre', salir: true }].filter(c => !process.env.SOLO || c.n === process.env.SOLO);
const mal = [], errores = [];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

for (const C of CASOS) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${C.n}: ${e.message.slice(0, 200)}`));
  const M = (que) => { mal.push(`${C.n}: ${que}`); console.log('  MAL', C.n, que); };
  const foto = (n) => p.screenshot({ path: `${OUT}/${C.n}-${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => { });
  await p.addInitScript((real) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0');
    localStorage.setItem('herrizherri-pelota-duracion', 'rapido');
    // (el final de verdad, como lo ve el que juega: la mano, el baile y los mejores tantos, que las pruebas automáticas se saltan)
    if (real) window.__manos = window.__baile = window.__hl = true; }, !!C.real);
  // ---- ayudas ----
  const est = () => p.evaluate(() => { const G = window.__game, Ma = G?.pelotaMatch, g = Ma?.game, pm = document.querySelector('.pm-pant');
    return { partido: !!Ma, fase: g?.phase || '', sc: g ? `${g.score.you}-${g.score.rival}` : '', salida: !!Ma?.cere || !!Ma?.hud?.root?.classList.contains('sale'), resumen: !!document.querySelector('[data-pel-cont]'),
      menu: !!pm && getComputedStyle(pm).display !== 'none' && pm.getClientRects().length > 0, casillas: document.querySelectorAll('.pm-mos .pm-t').length, cargando: !!G?.pelotaLoading,
      vigia: (window.__errors || []).slice(-4).map(x => String(x).slice(0, 160)) }; });
  // (el partido en tiempo de juego, sin esperar al reloj: el ordenador de pruebas dibuja despacio. Y de paso, lo que haya que tocar para
  // seguir: la chapa, el material, una ventana con su botón)
  const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return;
    for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
    rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
  // (hasta el menú de pelota y, de ahí, al partido: Jugar › la casilla del modo › al frontón › ¡A jugar!)
  const alPartido = async (donde) => {
    await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400);
    if (!(await p.evaluate((a) => { const e = document.querySelector(`[data-a=${a}]`); if (e) e.click(); return !!e; }, C.a))) { M(`${donde}: no está la casilla «${C.a}» en el menú`); return false; }
    for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J';
      if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; });
      if (e === 'J') break; await p.waitForTimeout(500); }
    if (!(await p.evaluate(() => !!window.__game?.pelotaMatch?.game))) { M(`${donde}: el partido no empieza`); return false; }
    await p.evaluate(() => document.querySelector('[data-pel-go]')?.click());
    for (let i = 0; i < 160; i++) { const s = await est(); if (/^serve|rally/.test(s.fase) && !s.salida) return true; await corre(1); await p.waitForTimeout(60); }
    M(`${donde}: no se llega al saque (${JSON.stringify(await est()).slice(0, 200)})`); return false; };
  const alMenu = async (donde) => {
    for (let i = 0; i < 90; i++) { const s = await est(); if (s.menu && !s.partido && s.casillas >= 6) return true; await p.waitForTimeout(1000); }
    const s = await est(); M(`${donde}: no se vuelve al menú (${JSON.stringify(s).slice(0, 260)})`); await foto('no-vuelve'); return false; };

  try {
    console.log(`— ${C.n}`);
    await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
    if (!(await alPartido('primer partido'))) { await foto('no-empieza'); await ctx.close(); continue; }
    await foto('0-partido');
    if (C.salir) {   // ---- se deja a medias: la pausa › Salir › Sí ----
      await p.evaluate(() => document.querySelector('.pm-btn')?.click()); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('.pm-salir')?.click()); await p.waitForTimeout(600);
      if (!(await p.evaluate(() => { const e = document.querySelector('[data-pel-yes]'); if (e) e.click(); return !!e; }))) M('salir: no sale la pregunta de «¿Seguro?»');
    } else {   // ---- se juega hasta el final: tu pelotari gana cada tanto en cuanto hay peloteo ----
      await p.evaluate((libre) => { const g = window.__game.pelotaMatch.game; g.autoplay = true; if (libre) g.score.you = Math.max(g.score.you, g.target - 1);
        const up = g.update.bind(g); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point('you', 'bote'); return g.events; } return ev; }; }, C.a === 'libre');
      let fin = false, ult = '';
      for (let i = 0; i < 420 && !fin; i++) {
        // (el motor es el mismo todo el partido en el rey de la pista; en los demás, también: el arreglo de arriba se queda puesto)
        const s = await est(); const k = `${s.fase} ${s.sc}`; if (k !== ult) { ult = k; console.log('  ', i, k); }
        if (s.resumen) { fin = true; break; }
        if (!s.partido) { M('el partido se ha ido sin enseñar el resumen'); break; }
        await corre(1); await p.waitForTimeout(C.a === 'rey' ? 250 : 60);
      }
      if (!fin) { M(`no se llega al resumen (${JSON.stringify(await est()).slice(0, 220)})`); await foto('no-resumen'); }
      else { await p.waitForTimeout(800); await foto('1-resumen'); await p.evaluate(() => document.querySelector('[data-pel-cont]')?.click()); }
    }
    // ---- de vuelta al menú, y otro partido ----
    if (await alMenu(C.salir ? 'tras salir' : 'tras «Volver al menú»')) {
      await p.waitForTimeout(1500); await foto('2-menu');
      if (await alPartido('segundo partido')) await foto('3-otro');
    }
    const s = await est(); if (s.vigia.length) M(`avisos del juego: ${s.vigia.join(' | ').slice(0, 300)}`);
  } catch (e) { M(`la prueba se ha cortado: ${String(e?.message || e).slice(0, 200)}`); await foto('corte'); }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1));
process.exit(mal.length || errores.length ? 1 : 0);
