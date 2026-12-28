// Prueba de EL CIRCUITO, el campeonato por el que se empieza (28 dic 2026, la auditoría; el autor: «auditar todo, imaginándote que saliera este juego online para que
// todo funcionara perfectamente, que todo tuviera un sentido, un flujo correcto»). Un jugador nuevo, en el móvil tumbado, de toque en toque como lo haría él:
//  · T1 el menú le lleva al Circuito, que dice qué ronda toca y en qué frontón («Cuartos en …»);
//  · T2 gana, y el botón le lleva a la ronda siguiente; cierra el juego y, al volver, sigue en esa ronda;
//  · T3 cierra el juego a mitad de un partido: el torneo sigue donde estaba, con el mismo rival;
//  · T4 gana la final: sale campeón y el Circuito le ofrece el torneo siguiente;
//  · T5 pierde: el botón no le dice «Seguir con el torneo», y el Circuito marca con un aspa la ronda en que cayó, sin dar por ganadas las de después.
// Uso: node tools/prueba-circuito.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-circuito', BASE = process.env.URL || 'http://127.0.0.1:5190', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
await p.addInitScript(() => { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no'); localStorage.setItem(m + 'pelota-repe', '0'); localStorage.setItem(m + 'pelota-duracion', 'rapido'); } });
const foto = (n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => { });
const est = () => p.evaluate(() => { const Ma = window.__game?.pelotaMatch, g = Ma?.game; return { partido: !!g, fase: g?.phase || '', salida: !!Ma?.cere || !!Ma?.hud?.root?.classList.contains('sale'), resumen: !!document.querySelector('[data-pel-cont]') }; });
// (el tiempo del partido, sin esperar al reloj)
const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
  rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
const pulsa = (q) => p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); e?.click(); return !!e; }, q);
const espera = async (f, ms, arg) => p.waitForFunction(f, arg, { timeout: ms, polling: 250 }).then(() => true, () => false);
const entra = async () => { await p.goto(PAG, { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 120000 }); await p.waitForTimeout(1200); await pulsa('.hp-jugar'); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); };
const alCircuito = async (d) => { if (!(await p.evaluate(() => !!document.querySelector('.cx-duelo')))) { if (!(await pulsa('.pm-pant [data-a=circuito]'))) { M(`${d}: el menú no tiene «El Circuito»`); return null; } if (!(await espera(() => !!document.querySelector('.cx-duelo'), 30000))) { M(`${d}: no se abre «El Circuito»`); return null; } await p.waitForTimeout(900); } return circuito(); };
const circuito = () => p.evaluate(() => { const t = (s) => (document.querySelector(s)?.innerText || '').trim().replace(/\s+/g, ' '); return { torneo: t('.cx-t'), sede: t('.cx-sede'), rondas: [...document.querySelectorAll('.cx-rondas li')].map(l => l.className || '-'), rival: t('.cx-lado.rv .gx-nm'), res: t('.cx-res'), boton: t('.cx-duelo .c3-jugar') }; });
const juega = async (d, gana) => {   // (del Circuito al saque, tocando lo que haya que tocar)
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).pop(); if (window.__game?.pelotaMatch?.game) return true; (q('[data-pel-go]') || q('.lg-root:not(.out) .c3-jugar') || q('.lg-root:not(.out) [data-a=play]') || q('[data-a=ok]'))?.click(); return false; })) break; await p.waitForTimeout(700); }
  let ok = false; for (let i = 0; i < 300 && !ok; i++) { const s = await est(); ok = /^serve|rally/.test(s.fase) && !s.salida; if (!ok) { await corre(1); await p.waitForTimeout(60); } } if (!ok) { await foto(d + '-atasco'); M(`${d}: no se llega al saque`); return ''; }
  if (gana == null) { await corre(15); return 'a medias'; }
  await p.evaluate((gana) => { const g = window.__game.pelotaMatch.game, w = gana ? 'you' : 'rival', up = g.update.bind(g); g.autoplay = true; g.score[w] = Math.max(g.score[w], g.target - 1); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point(w, 'bote'); return g.events; } return ev; }; }, gana);
  for (let i = 0; i < 300; i++) { const s = await est(); if (s.resumen) { await p.waitForTimeout(900); await foto(d + '-final'); const bt = await p.evaluate(() => document.querySelector('[data-pel-cont]').innerText.trim()); await pulsa('[data-pel-cont]'); await espera(() => !window.__game?.pelotaMatch, 60000); await p.waitForTimeout(2500); return bt; } if (!s.partido) break; await corre(1); await p.waitForTimeout(60); }
  M(`${d}: el partido no acaba`); return ''; };
try {
  // T1
  await entra(); let c = await alCircuito('T1'); await foto('1-circuito'); if (!c) throw new Error('sin Circuito');
  if (c.rondas.join() !== 'on,-,-') M(`T1 un torneo por empezar marca las rondas ${c.rondas.join()}`); if (!/^Cuartos en \S/.test(c.sede)) M(`T1 no dice en qué frontón van los cuartos: «${c.sede}»`); const torneo = c.torneo;
  // T2
  let bt = await juega('T2', true); if (bt && !/seguir con el torneo/i.test(bt)) M(`T2 al ganar los cuartos, el botón dice «${bt}»`);
  await entra(); c = await alCircuito('T2'); await foto('2-tras-ganar'); if (c && (c.rondas.join() !== 'ya,on,-' || c.torneo !== torneo || !/^Semis en \S/.test(c.sede))) M(`T2 al volver tras ganar los cuartos: ${JSON.stringify(c)}`); const rival = c?.rival;
  // T3
  await juega('T3', null); await entra(); c = await alCircuito('T3'); await foto('3-a-medias'); if (c && (c.rondas.join() !== 'ya,on,-' || c.rival !== rival)) M(`T3 al cerrar a mitad de las semifinales, contra ${rival}: ${JSON.stringify(c)}`);
  // T4
  await juega('T4s', true); await entra(); c = await alCircuito('T4'); if (c && (c.rondas.join() !== 'ya,ya,on' || c.sede.toLowerCase() !== torneo.toLowerCase().replace('torneo de ', 'final en '))) M(`T4 la final no es en el pueblo del torneo: ${JSON.stringify(c)}`);
  bt = await juega('T4f', true); if (/torneo/i.test(bt)) M(`T4 al ganar la final, el botón dice «${bt}»`); await foto('4-campeon');
  await entra(); c = await alCircuito('T4'); await foto('4-circuito'); if (c && (!/campe/i.test(c.res) || c.rondas.join() !== 'ya,ya,ya' || !/siguiente/i.test(c.boton))) M(`T4 campeón: ${JSON.stringify(c)}`);
  // T5
  await pulsa('.cx-duelo .c3-jugar'); await p.waitForTimeout(2000); bt = await juega('T5', false); if (/torneo/i.test(bt)) M(`T5 a quien acaban de eliminar el botón le dice «${bt}»`);
  await entra(); c = await alCircuito('T5'); await foto('5-eliminado'); if (c && (c.rondas.join() !== 'no,-,-' || !/cuartos/i.test(c.res) || !/siguiente/i.test(c.boton))) M(`T5 eliminado en cuartos: ${JSON.stringify(c)}`);
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); await foto('parado'); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
