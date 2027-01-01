// LA MEMORIA DE LOS MENÚS, COMO EN EL IPHONE (1 ene 2027; el autor: «Se ha cerrado inesperado, revisa», con «Último cierre inesperado: lesaka · campeonatos · 263 s»). memoria-pilota.mjs mide los
// partidos; los menús no los medía nadie, y ahí se cerró: cada cara que se probaba en «Tu pelotari» dejaba sus tres imágenes de 1.024 puntos sin soltar (12 MB; con las 22, 290 MB), y cada obra que
// se miraba en «Tu frontón», el reflejo de la sala (6 MB). En un iPhone emulado (844 × 390, a ×3, la calidad baja):
//  MP1 · «Tu pelotari»: probando las caras seguidas, lo guardado en lienzos no pasa de 60 MB en ningún momento, y la última que se toca es la que se ve;
//  MP2 · «Tu frontón»: mirando obras una tras otra, la tarjeta gráfica no se va llenando —lo que queda siempre puesto en el último tercio no pasa en 8 MB a lo del segundo, ni el pico a lo del menú en 35—, y al salir vuelve a lo del menú;
//        (se comparaba con una sola obra, la tercera, y según la pillara recién vaciada o no daba 0 o 20 MB con el mismo juego);
//  MP3 · las demás pantallas del menú: se abren y se cierran dos veces, y la segunda no deja más que la primera.
// (Y al acabar un partido, el menú no carga con lo del partido: memoria-pilota.mjs.)
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5190 (la web compilada, servida) · SOLO=caras|fronton|otras
import { chromium } from 'playwright-core'; import { MEDIDOR } from './medidor-memoria.mjs';
const BASE = (process.env.URL || 'http://127.0.0.1:5190').replace(/\/$/, ''), SOLO = (process.env.SOLO || 'caras,fronton,otras').split(','), mal = [], errores = [], t0 = Date.now();
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), p = await ctx.newPage(); p.setDefaultTimeout(90000);
p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(MEDIDOR, 'low');
await p.addInitScript(() => { for (const [k, v] of [['lang', 'es'], ['mando-noofrecer', '1']]) localStorage.setItem('herripilota-' + k, v); const k = 'herripilota-perfil-v1'; if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, name: 'Ane', coins: 90000, pelotari: { fronton: { pueblo: 'Zugarramurdi', tierra: 'atlantic', hecho: {}, color: {} } } })); });
const MB = (x) => Math.round(x / 1048576), hay = async (limpia) => { if (limpia) { for (let i = 0; i < 2; i++) { await p.evaluate(() => window.gc?.()); await p.waitForTimeout(500); } }
  return p.evaluate(() => { const M = window.__gm, L = window.__canvases.map(w => w.deref()).filter(Boolean); return { gl: M.tex + M.buf + M.rb, lz: L.reduce((a, c) => a + (c.width || 0) * (c.height || 0) * 4, 0) }; }); };
const pulsa = (sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length && !x.closest('.out')); e?.click(); return !!e; }, sel);
const enMenu = () => p.evaluate(() => { const L = [...document.querySelectorAll('.lg-root:not(.out)')].filter(e => e.getClientRects().length); return L.length === 1 && !!L[0].querySelector('.pm-pant'); });
const vuelve = async (t) => { for (let i = 0; i < 5 && !(await enMenu()); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(900); } if (!(await enMenu())) mal.push(`${t}: no se vuelve al menú`); };
await p.goto(BASE + '/?app=pilota&q=low'); await p.waitForSelector('.hp-jugar'); await p.waitForTimeout(1000); await pulsa('.hp-jugar'); await p.waitForSelector('.pm-pant'); await p.waitForTimeout(3000);
const menu = await hay(true); console.log(`menú: gráfica ${MB(menu.gl)} MB, lienzos ${MB(menu.lz)} MB`);

if (SOLO.includes('caras')) {
  await pulsa('.pm-pant [data-a=mio]'); await p.waitForSelector('.tp-fig.listo:not(.carga) .p3d'); await p.waitForTimeout(800);
  const C = await p.evaluate(() => [...document.querySelectorAll('.tp-caras [data-cara]')].map(e => e.dataset.cara)); let pico = 0; const va = [];
  // (un toque cada siete décimas, como quien busca la suya; y los tres últimos, sin esperar a que lleguen)
  for (const [i, c] of C.entries()) { await pulsa(`.tp-caras [data-cara="${c}"]`); await p.waitForTimeout(i > C.length - 4 ? 60 : 700); const h = await hay(); pico = Math.max(pico, h.lz); if (i % 4 === 3) va.push(MB(h.lz)); }
  const fin = await p.waitForFunction((c) => { const v = document.querySelector('.tp-fig.listo:not(.carga) .p3d')?.__p3d; return v && !v.cargando && v.id === v.pedido && document.querySelector('.tp-caras [aria-checked=true], .tp-caras .on')?.dataset.cara === c; }, C.at(-1), { timeout: 20000 }).then(() => true, () => false);
  console.log(`MP1 · ${C.length} caras: lienzos ${va.join(' → ')} MB, pico ${MB(pico)}`); if (C.length < 15) mal.push(`MP1: solo ${C.length} caras`);
  if (MB(pico) > 60) mal.push(`MP1: probando caras se guardan hasta ${MB(pico)} MB de lienzos`); if (!fin) mal.push('MP1: la última cara que se toca no es la que se ve');
  await vuelve('tu pelotari');
}
if (SOLO.includes('fronton')) {
  await pulsa('.pm-pant [data-a=miFronton]'); await p.waitForSelector('.mf-root .mf-p'); await p.waitForTimeout(3500); const va = []; let n = 0;
  for (const g of ['cancha', 'gente', 'edificio']) { await pulsa(`.mf-root [data-g=${g}]`); await p.waitForTimeout(300); const P = await p.evaluate(() => [...document.querySelectorAll('.mf-root .mf-p')].map(e => e.dataset.p));
    for (const id of P) { await pulsa(`.mf-root [data-g=${g}]`); if (!(await pulsa(`.mf-root .mf-p[data-p="${id}"]`))) { await pulsa('.mf-root .pt-atras'); await p.waitForTimeout(250); if (!(await pulsa(`.mf-root .mf-p[data-p="${id}"]`))) continue; } await p.waitForTimeout(350);
      const k = await p.evaluate(() => { const L = [...document.querySelectorAll('.mf-root .mf-n, .mf-root .mf-c')].filter(e => e.getClientRects().length), e = L[L.length - 1]; e?.click(); return !!e; }); if (!k) continue; n++; await p.waitForTimeout(1100); va.push((await hay()).gl); } }
  const tercio = Math.floor(va.length / 3), pico = Math.max(...va), sube = Math.min(...va.slice(-tercio)) - Math.min(...va.slice(tercio, -tercio));   // (el valle y no el pico: unas obras piden más que otras, y lo que no se suelta sube el valle)
  console.log(`MP2 · ${n} obras: gráfica ${va.map(MB).join(' → ')} MB`);
  if (n < 9) mal.push(`MP2: solo se han mirado ${n} obras`); if (MB(sube) > 8) mal.push(`MP2: mirando obras, se quedan ${MB(sube)} MB en la gráfica`); if (MB(pico - menu.gl) > 35) mal.push(`MP2: mirando obras, la gráfica llega a ${MB(pico)} MB (en el menú, ${MB(menu.gl)})`);
  await vuelve('tu frontón'); await p.waitForTimeout(1500); const d = await hay(true); console.log(`      de vuelta en el menú: gráfica ${MB(d.gl)} MB, lienzos ${MB(d.lz)} MB`); if (MB(d.gl - menu.gl) > 20) mal.push(`MP2: al salir de «Tu frontón» se quedan ${MB(d.gl - menu.gl)} MB en la gráfica`);
}
if (SOLO.includes('otras')) {
  const P = [['campeonato', 'jugar', 'circuito'], ['partido libre', 'jugar', 'libre'], ['uno contra uno', 'jugar', 'dos'], ['entrenamiento', 'jugar', 'entrenar'], ['colección', 'jugar', 'pelotaris'], ['frontones', 'jugar', 'frontones'], ['retos', 'jugar', 'retos'], ['ajustes', 'jugar', 'ajustes']], tras = [];
  for (let v = 0; v < 2; v++) { const L = []; for (const [n, tab, a] of P) { await pulsa(`.pm-pant [data-tab=${tab}]`); await p.waitForTimeout(150); if (!(await pulsa(`.pm-pant [data-a=${a}]`))) { if (!v) mal.push(`MP3: no está ${n}`); continue; } await p.waitForTimeout(1600); const h = await hay(); L.push(`${n} ${MB(h.gl)}+${MB(h.lz)}`); await vuelve(n); await p.waitForTimeout(400); }
    await p.waitForTimeout(800); tras.push(await hay(true)); console.log(`MP3 · vuelta ${v + 1} (gráfica + lienzos): ${L.join(' · ')} → menú ${MB(tras[v].gl)}+${MB(tras[v].lz)}`); }
  const de = MB(tras[1].gl + tras[1].lz - tras[0].gl - tras[0].lz); if (de > 6) mal.push(`MP3: cada vuelta por las pantallas del menú deja ${de} MB sin soltar`);
}
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); console.log(`${Math.round((Date.now() - t0) / 1000)} s`); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
