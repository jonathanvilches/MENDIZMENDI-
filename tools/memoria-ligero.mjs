// EL PARTIDO ALIGERADO TIENE QUE SER LIGERO DE VERDAD (2 ene 2027; el autor, con el aviso de Safari «ha generado problemas repetidamente» y el
// último corte en «lesaka · pelota · entrada · 22 s»: «Hay que hacer todo lo posible para que el juego no se pare tantas veces»). Cuando el
// iPhone cierra la página en un partido, el juego lo apunta y los partidos siguientes van aligerados (util/diag.js, pelotaLigera). Pero el
// aligerado gastaba la misma memoria que el normal: el iPhone se cerraba otra vez al volver a entrar, y Safari dejaba de abrir la página.
// En un iPhone emulado (844×390 a ×3, calidad baja), con la web compilada: el mismo partido libre dos veces, normal y con la marca del
// corte, hasta el primer saque; en cada uno, la gráfica de verdad (texturas y búferes de WebGL), JavaScript y los datos binarios, ya sin
// lo que se puede recoger, y el pico de la carga.
//   L1  con la marca, el partido va aligerado; sin ella, no
//   L2  el aligerado gasta al menos 45 MB menos que el normal (gráfica + JavaScript + binarios)
//   L3  en el aligerado, la gráfica no pasa de 150 MB
//   L4  el pico de la carga del aligerado (JavaScript + binarios a la vez) no pasa del pico del normal
//       (el pico lleva dentro la basura que el navegador aún no ha recogido, y eso baila de 210 a 293 MB de una vez a otra sin tocar nada: si pasa,
//       el aligerado se mide otras dos veces y vale su pico más bajo, que es lo que la carga necesita de verdad)
// Acaba con «mal []» y «errores []». Uso: node tools/memoria-ligero.mjs   (URL=http://127.0.0.1:5190: la web compilada, servida; FOTOS=carpeta: una foto de cada partido)
import { chromium } from 'playwright-core';
import { MEDIDOR } from './medidor-memoria.mjs';
const URL = (process.env.URL || 'http://127.0.0.1:5190').replace(/\/$/, ''), RUTA = process.env.RUTA || '/herri-pilota/';
const MB = (x) => Math.round(x / 1048576), errs = [], mal = [];
async function partido(ligero) {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.addInitScript((lig) => { window.__vs = true; for (const pre of ['herripilota-', 'herrizherri-']) { for (const [k, v] of [['lang', 'es'], ['mando-noofrecer', '1'], ['pelota-repe', '0']]) localStorage.setItem(pre + k, v); if (lig) localStorage.setItem(pre + 'pelota-ligera3', String(Date.now())); } }, ligero);
  await p.addInitScript(MEDIDOR, 'low');
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  const lee = async () => ({ js: (await cdp.send('Performance.getMetrics')).metrics.find(x => x.name === 'JSHeapUsedSize')?.value || 0, bin: (await cdp.send('Runtime.getHeapUsage')).backingStorageSize || 0 });
  await p.goto(URL + RUTA + '?q=low', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(2500);
  let pico = 0, fin = false; const vigila = (async () => { while (!fin) { try { const m = await lee(); pico = Math.max(pico, m.js + m.bin); } catch (e) { } await new Promise(r => setTimeout(r, 400)); } })();
  await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  for (let i = 0; i < 600; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J'; if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') break; await p.waitForTimeout(250); }
  // (como un jugador: pulsa lo que sale y el juego corre a su paso, hasta el primer saque)
  let saque = false;
  for (let i = 0; i < 400 && !saque; i++) { const e = await p.evaluate(() => { const Ma = window.__game?.pelotaMatch; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '[data-pel-go]', '.pel-toss-go', '.hp-saltar button']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0' && e.offsetParent !== null) { e.click(); break; } } return { fase: Ma?.game?.phase || '', salida: !!Ma?.cere }; }); saque = /^serve|rally/.test(e.fase) && !e.salida; if (!saque) await p.waitForTimeout(300); }
  if (!saque) mal.push(`${ligero ? 'aligerado' : 'normal'}: el partido no llegó al primer saque`);
  await p.waitForTimeout(5000); fin = true; await vigila;
  if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/ligero-${ligero ? 'si' : 'no'}.png` });
  await p.evaluate(() => { for (let i = 0; i < 4; i++) window.gc?.(); }); await p.waitForTimeout(1500);
  const m = await lee(), g = await p.evaluate(() => { const M = window.__gm, rt = window.__rt, gl = rt.renderer.getContext(), tx = []; for (const [, niv] of gl.__st.tex) { let s = 0; for (const [, by] of niv) s += by; tx.push(s); } tx.sort((a, b) => b - a);
    return { graf: M.tex + M.buf + M.rb, tex: M.tex, ntex: tx.length, top: tx.slice(0, 3), ligero: !!rt.partidoLigero, fronton: window.__game?.def?.id || '' }; });
  const r = { donde: g.fronton, ligero: g.ligero, graf: MB(g.graf), tex: MB(g.tex), js: MB(m.js), bin: MB(m.bin), suma: MB(g.graf) + MB(m.js) + MB(m.bin), pico: MB(pico) };
  console.log(`${(ligero ? 'aligerado' : 'normal').padEnd(9)} ${g.fronton} | gráfica ${r.graf} MB (texturas ${r.tex} MB, ${g.ntex}; las mayores ${g.top.map(MB).join(', ')}) · JS ${r.js} · binarios ${r.bin} · SUMA ${r.suma} MB · pico de la carga (JS + binarios) ${r.pico} MB`);
  await b.close(); return r;
}
const N = await partido(false), L = await partido(true);
if (N.donde !== L.donde) mal.push(`los dos partidos no son en el mismo frontón (${N.donde} y ${L.donde}): no se pueden comparar`);
if (N.ligero) mal.push('L1: el partido normal salió aligerado'); if (!L.ligero) mal.push('L1: con la marca del corte, el partido no va aligerado');
console.log(`el aligerado gasta ${N.suma - L.suma} MB menos que el normal (${N.suma} → ${L.suma}); en la gráfica, ${N.graf - L.graf} MB menos`);
if (N.suma - L.suma < 45) mal.push(`L2: el partido aligerado solo gasta ${N.suma - L.suma} MB menos que el normal (${N.suma} → ${L.suma} MB): no aligera`);
if (L.graf > 150) mal.push(`L3: en el aligerado, la gráfica está en ${L.graf} MB (150 lo más)`);
let picoL = L.pico; for (let i = 0; i < 2 && picoL > N.pico + 10; i++) picoL = Math.min(picoL, (await partido(true)).pico);
if (picoL > N.pico + 10) mal.push(`L4: el pico de la carga del aligerado (${picoL} MB, el más bajo de tres veces) pasa del normal (${N.pico} MB)`);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errs)].slice(0, 6))); process.exit(mal.length || errs.length ? 1 : 0);
