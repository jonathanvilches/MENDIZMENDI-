// IDA Y VUELTA (27 dic 2026). El autor: «auditar todo, imaginándote que saliera este juego online para que todo funcionara perfectamente, que todo tuviera un sentido,
// un flujo correcto». Con la web compilada en el 5190, como un jugador nuevo, en el móvil tumbado (844 × 390, con el dedo) y en el ordenador (1280 × 720, con ratón):
//  V1 · cada carta y cada pestaña del menú se abre con un toque de verdad en su centro (nada de click()): sale otra pantalla, con su título;
//  V2 · en todas, el botón de volver está arriba a la izquierda, mide 44 px o más y, tocándolo —las veces que haga falta, como mucho tres—, se vuelve al menú: ningún
//       callejón sin salida (la colección de pelotaris era la única que se cerraba con un botón grande abajo);
//  V3 · en cada pantalla, ningún botón a la vista tapado por otra cosa (tools/tapados-pagina.mjs) y nada se sale de lado;
//  V4 · «Tu perfil», sin ningún partido jugado, ofrece «Jugar», y tocarlo lleva a elegir pelotari para un partido (antes: «Juega tu primer partido» y nada que tocar).
//  V5 · «Jugar», en la portada, abre siempre la pestaña de jugar, aunque la última vez se mirara «Campeonatos» (se guardaba para siempre).
//  V6 · en ninguna, el fondo cambia de color de golpe: ni una raya entre dos colores ni una banda con el canto a la vista (tools/cortes-pagina.mjs; 30 dic 2026).
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda capturas) · SOLO=movil|ordenador
import { chromium } from 'playwright-core'; import fs from 'node:fs';
import { TAPADOS } from './tapados-pagina.mjs'; import { CORTES } from './cortes-pagina.mjs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };
// (lo que se abre desde el menú. «Uno contra uno» y «Móvil como mando» no están en la app de las tiendas, pero esta prueba es de la web)
const SITIOS = [['circuito', '[data-a=circuito]'], ['libre', '[data-a=libre]'], ['uno contra uno', '[data-a=dos]'], ['el rey de la pista', '[data-a=rey]'], ['retos', '[data-a=retos]'], ['entreno', '[data-a=entrenar]'], ['tu pelotari', '[data-a=mio]'], ['la colección', '[data-a=pelotaris]'], ['frontones', '[data-a=frontones]'], ['tu frontón', '[data-a=miFronton]'],
  ['pelota en casa', '[data-a=camara]'], ['tu perfil', '[data-a=mio]', '[data-pf="0"]'], ['ajustes', '[data-a=ajustes]'], ['leyendas', '[data-tab=leyendas]']].filter(([n]) => !process.env.QUE || process.env.QUE.split(',').includes(n));   // (QUE=«tu frontón,ajustes»: solo esas)
const ATRAS = '.lg-root:not(.out) .pt-atras, .lg-root:not(.out) .pm-volver';

for (const [nom, vw, vh, tactil] of [['movil', 844, 390, true], ['ordenador', 1280, 720, false]]) {
  if (process.env.SOLO && process.env.SOLO !== nom) continue;
  console.log(`— ${nom} (${vw} × ${vh})`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: tactil, isMobile: tactil, locale: 'es-ES' }); const p = await ctx.newPage();
  p.on('pageerror', e => { const t = String(e.message || e).slice(0, 300); if (!errores.includes(t)) errores.push(t); });
  await p.addInitScript(() => localStorage.setItem('herripilota-mando-noofrecer', '1'));   // (la pregunta del mando: la mira tools/prueba-estreno.mjs)
  // (tocar de verdad: en el centro de lo que esté encima; si la carta queda fuera de la fila, primero se arrastra a la vista)
  const toca = async (sel) => { const c = await p.evaluate(async (sel) => { const vis = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length), e = vis.at(-1); if (!e) return null; const q = e.getBoundingClientRect(); if (q.left < 0 || q.right > innerWidth) { e.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }); await new Promise(r => setTimeout(r, 500)); } const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, r.left, r.top]; }, sel);
    if (!c) return null; if (tactil) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); return c; };
  // (¿se está en el menú?: su primera pestaña, a la vista y sin nada encima)
  const enMenu = () => p.evaluate(() => { const c = document.querySelector('.pm-pant [data-tab=jugar]'); if (!c || document.querySelector('#hp-inicio')) return false; const r = c.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && c.contains(t); });
  const espera = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await p.waitForTimeout(200); } return false; };
  const abreMenu = async () => { await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(2200); await toca('.hp-jugar'); const ok = await espera(enMenu, 90000); await p.waitForTimeout(1200); return ok; };
  if (!(await abreMenu())) { M(`V1 ${nom}: no se llega al menú`); await ctx.close(); continue; }
  for (const [que, sel, luego] of SITIOS) {
    if (!(await enMenu()) && !(await abreMenu())) { M(`V2 ${nom}: no se puede volver al menú para abrir «${que}»`); break; }
    if (!sel.includes('data-tab')) { await p.evaluate(() => { if (!document.querySelector('.pm-pant [data-tab=jugar].on')) document.querySelector('.pm-pant [data-tab=jugar]')?.click(); }); await p.waitForTimeout(400); }
    if (!(await toca('.pm-pant ' + sel))) { M(`V1 ${nom}: «${que}» no está en el menú`); continue; }
    if (!(await espera(async () => !(await enMenu()), 15000))) { M(`V1 ${nom}: tocar «${que}» no abre nada`); continue; }
    if (luego) { await p.waitForSelector('.lg-root:not(.out) ' + luego, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(500); if (!(await toca('.lg-root:not(.out) ' + luego))) M(`V1 ${nom}: «${que}» no tiene su pestaña`); }
    await p.waitForTimeout(1700); if (FOTOS) await p.screenshot({ path: `${FOTOS}/ida-${nom}-${que.replace(/\s+/g, '-')}.png` });
    const v = await p.evaluate(() => ({ tit: [...document.querySelectorAll('.lg-root:not(.out) h1, .lg-root:not(.out) h2')].filter(e => e.getClientRects().length).map(e => e.textContent.trim().slice(0, 34)).at(-1) || '', ancho: document.documentElement.scrollWidth - innerWidth }));
    if (!v.tit) M(`V1 ${nom}: «${que}» abre una pantalla sin título`); if (v.ancho > 1) M(`V3 ${nom}: «${que}» se sale de lado ${v.ancho} px`);
    { const Q = await p.evaluate(TAPADOS); if (Q.length) M(`V3 ${nom}: en «${que}», botón(es) tapado(s): ${Q.slice(0, 3).join(' · ')}`); }
    { const Q = await p.evaluate(CORTES); if (Q.length) M(`V6 ${nom}: en «${que}», el fondo cambia de color de golpe: ${Q.slice(0, 3).join(' · ')}`); }
    // V4
    if (que === 'tu perfil') { const c = await toca('.lg-root:not(.out) .pf-pant [data-a=jugar]'); if (!c) M(`V4 ${nom}: «Tu perfil», sin partidos, no ofrece «Jugar»`); else if (!(await espera(() => p.evaluate(() => !!document.querySelector('.lg-root:not(.out) .ep2-mini')), 15000))) M(`V4 ${nom}: «Jugar», en el perfil, no lleva a elegir pelotari`); await p.waitForTimeout(900); }
    // V2
    let vuelto = false, veces = 0;
    for (; veces < 3 && !vuelto; veces++) { const c = await toca(ATRAS); if (!c) break; if (c[2] < 43.5 || c[3] < 43.5) M(`V2 ${nom}: en «${que}», el botón de volver mide ${Math.round(c[2])} × ${Math.round(c[3])}`); if (c[4] > vw * 0.12 || c[5] > vh * 0.25) M(`V2 ${nom}: en «${que}», el botón de volver no está arriba a la izquierda (${Math.round(c[4])}, ${Math.round(c[5])})`); vuelto = await espera(enMenu, 9000); }
    if (!vuelto) M(`V2 ${nom}: de «${que}» («${v.tit}») no se vuelve al menú con su botón de volver`);
    console.log(`  ${que}: «${v.tit}»${vuelto ? ` · vuelve al menú${veces > 1 ? ` en ${veces} toques` : ''}` : ''}`);
  }
  // V5
  if ((await enMenu()) || (await abreMenu())) { await toca('.pm-pant [data-tab=camps]'); await p.waitForTimeout(700); await abreMenu(); const on = await p.evaluate(() => document.querySelector('.pm-pant [data-tab].on')?.dataset.tab || ''); if (on !== 'jugar') M(`V5 ${nom}: después de mirar «Campeonatos» y volver a abrir el juego, «Jugar» enseña la pestaña «${on}»`); else console.log('  V5 al volver a abrir el juego, la pestaña «Jugar»'); }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
