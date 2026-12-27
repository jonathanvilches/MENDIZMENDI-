// SIN CONEXIÓN (27 dic 2026; auditoría, el autor: «imaginándote que saliera este juego online, para que todo funcionara perfectamente»). La página de descarga dice que el juego
// instalado se juega sin internet. Aquí se comprueba con la web compilada (5190), que es la que lleva el trabajador que guarda los archivos (sw.js):
//  R1 · con red: se abre, se juega el principio de un partido libre y se vuelve; el trabajador queda puesto;
//  R2 · sin red: se vuelve a abrir la dirección del juego —la de siempre, no la que estaba abierta—, sale la portada, se llega al menú y se empieza otro partido;
//  R3 · sin red, el mando del móvil lo dice con palabras y no se queda «preparando» para siempre;
//  R5 · la primera visita no baja cientos de archivos de más por detrás;
//  R4 · y lo que no se haya bajado nunca —otro frontón— no deja la pantalla colgada: o se juega, o lo dice y se vuelve al menú.
// (Con «localhost» y no 127.0.0.1: el juego solo pone al trabajador con https o en localhost.) Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const BASE = process.env.URL || 'http://localhost:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, locale: 'es-ES' });
const abre = async () => { const p = await ctx.newPage(); p.on('pageerror', e => { const t = String(e.message || e).slice(0, 240); if (!errores.includes(t)) errores.push(t); }); return p; };
await ctx.addInitScript(() => { const L = localStorage; L.setItem('herripilota-lang', 'es'); L.setItem('herripilota-mando-noofrecer', '1'); L.setItem('herripilota-comentarios', 'no'); });
const foto = async (p, n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/sinred-${n}.png` }); };
const alMenu = async (p) => { await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant [data-a=libre]', { timeout: 120000 }); await p.waitForTimeout(900); };
const juega = async (p) => { await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } const g = window.__game?.pelotaMatch?.game; return !!g && g.phase === 'serveWait'; }, null, { timeout: 200000, polling: 300 }); };
try {
  let p = await abre(); await p.goto(BASE + '/herri-pilota/', { timeout: 120000 }); await alMenu(p); await p.evaluate(() => document.querySelector('.pm-pant [data-a=libre]').click()); await juega(p); console.log('  R1 con red: partido empezado');
  const sw = await p.evaluate(async () => { const r = await Promise.race([navigator.serviceWorker?.ready, new Promise(s => setTimeout(() => s(null), 60000))]); return r ? r.active?.state : 'no hay'; }); console.log('  R1 trabajador:', sw); if (sw !== 'activated' && sw !== 'activating') M(`R1 el trabajador que guarda el juego no queda puesto (${sw})`);
  // (lo que aún esté guardando: hasta que deje de crecer)
  let n0 = -1; await p.waitForTimeout(9500); for (let k = 0; k < 40; k++) { const n = await p.evaluate(async () => { let n = 0; for (const c of await caches.keys()) n += (await (await caches.open(c)).keys()).length; return n; }); if (n === n0 && n > 60 && k > 3) break; n0 = n; await p.waitForTimeout(1500); } console.log('  R1 archivos guardados:', n0);
  // (R5: ni de golpe ni de más: a quien abre Herri Pilota no se le baja el código de los pueblos, el fútbol y los minijuegos de Herriz Herri; eran 1.966 archivos, 13 MB)
  { const R = await p.evaluate(async () => { let n = 0; for (const c of await caches.keys()) for (const r of await (await caches.open(c)).keys()) if (/\.js$/.test(new URL(r.url).pathname)) n++; return n; }); console.log(`  R5 código guardado de antemano: ${R} archivos`); if (R > 120) M(`R5 la primera visita guarda ${R} archivos de código: demasiadas peticiones para un móvil`); }
  // (y sin la memoria del propio navegador, que taparía lo que el trabajador no ha guardado: otro día ya no está)
  { const cdp = await ctx.newCDPSession(p); await cdp.send('Network.clearBrowserCache'); await cdp.detach(); } await p.close();
  // R2
  await ctx.setOffline(true); p = await abre(); await p.goto(BASE + '/herri-pilota/', { timeout: 60000 }).catch(e => M('R2 sin red, la dirección del juego no abre: ' + String(e.message).split('\n')[0]));
  await foto(p, '1-portada'); await alMenu(p); await foto(p, '2-menu'); await p.evaluate(() => document.querySelector('.pm-pant [data-a=libre]').click()); await juega(p); await p.waitForTimeout(1500); await foto(p, '3-partido'); console.log('  R2 sin red: portada, menú y partido'); await p.close();
  // R3 (desde la sala del uno contra uno, que es donde hace falta)
  p = await abre(); await p.goto(BASE + '/herri-pilota/', { timeout: 60000 }); await alMenu(p); await p.evaluate(() => document.querySelector('.pm-pant [data-a=dos]').click()); await p.waitForSelector('.sd [data-sd=mando]', { timeout: 60000 }); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('.sd [data-sd=mando]').click());
  let est = ''; const vistos = new Set(); for (let k = 0; k < 40; k++) { est = await p.evaluate(() => (document.querySelector('.mnd-est')?.textContent || '').trim()); if (est) vistos.add(est); if (/internet|conexi/i.test(est)) break; await p.waitForTimeout(500); } await foto(p, '4-mando'); console.log(`  R3 el mando, sin red: ${JSON.stringify([...vistos])}`); if (!/internet|conexi/i.test(est)) M(`R3 sin red, el mando del móvil no dice que falta internet: ${JSON.stringify([...vistos])}`); await p.close();
  // R4: el Labrit, que no se ha pisado
  p = await abre(); await p.goto(BASE + '/herri-pilota/', { timeout: 60000 }); await alMenu(p); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=frontones]').click()); await p.waitForTimeout(1500); await foto(p, '5-frontones');
  await p.evaluate(() => { const e = [...document.querySelectorAll('.lg-root:not(.out) button')].filter(x => x.getClientRects().length).find(x => /jugar aqu/i.test(x.textContent)); e?.click(); });
  const r = await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]']) if (q(s)) { q(s).click(); break; } const g = window.__game?.pelotaMatch?.game; if (g && g.phase === 'serveWait') return 'partido'; const t = document.body.innerText; return /sin conexi|no se ha podido|sin internet/i.test(t) ? 'aviso: ' + t.match(/[^\n]*(sin conexi|no se ha podido|sin internet)[^\n]*/i)[0].slice(0, 160) : false; }, null, { timeout: 100000, polling: 400 }).then(h => h.jsonValue(), () => 'colgado');
  await foto(p, '6-otro-fronton'); console.log('  R4 un frontón sin bajar, sin red:', r); if (r === 'colgado') M('R4 sin red, un frontón que no se ha bajado deja la pantalla colgada'); await p.close();
} catch (e) { M('la prueba no ha podido seguir: ' + String(e.message || e).split('\n')[0].slice(0, 200)); const pg = ctx.pages().at(-1); if (pg) await foto(pg, 'x'); }
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
