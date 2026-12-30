// Prueba de EL CIRCUITO, el campeonato por el que se empieza (28 dic 2026, la auditoría; el autor: «auditar todo, imaginándote que saliera este juego online para que
// todo funcionara perfectamente, que todo tuviera un sentido, un flujo correcto»). Un jugador nuevo, en el móvil tumbado, de toque en toque como lo haría él:
//  · T1 el menú le lleva al Circuito, que dice qué ronda toca y en qué frontón («Cuartos en …»);
//  · T2 gana, y el botón le lleva a la ronda siguiente; cierra el juego y, al volver, sigue en esa ronda;
//  · T3 cierra el juego a mitad de un partido: el torneo sigue donde estaba, con el mismo rival;
//  · T4 gana la final: sale campeón y el Circuito le ofrece el torneo siguiente;
//  · T5 pierde: el botón no le dice «Seguir con el torneo», y el Circuito marca con un aspa la ronda en que cayó, sin dar por ganadas las de después.
//  · T6 el centro de la pantalla se lee y está bien puesto en siete pantallas, también con la página más baja que el móvil (844×345: así la ve el iPhone del autor con sus
//    márgenes): el torneo es lo más grande, nada por debajo de su mínimo, nada cortado, nada encima de nada y «Jugar» lejos del camino de abajo. El autor, 29 dic 2026, con su
//    captura: «El texto ahora se queda muy pequeño, el texto central, por favor. Esta parte mejora la composición y el tamaño de la tipografía».
// Uso: node tools/prueba-circuito.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync, readFileSync } from 'fs';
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
// T6 (d: por empezar o acabado)
const PUEBLOS = [...new Set([...readFileSync(new URL('../src/data/frontones.js', import.meta.url), 'utf8').matchAll(/\blugar: '([^']+)'/g)].map(m => m[1].split(/[,/]/)[0].trim()))];
const PANT = [[844, 390], [844, 345], [667, 331], [932, 430], [1280, 720], [1920, 1080], [390, 844], [320, 568]];
const mide = async (d) => { for (const [W, H] of PANT) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(700);
  const f = await p.evaluate((pueblos) => { const L = [], C = document.querySelector('.cx-centro'); if (!C) return ['no está el centro']; const R = (e) => e.getBoundingClientRect(), pie = innerHeight > innerWidth, W = innerWidth, H = innerHeight;
    // (la letra, tal como se ve: con el aumento de la página en las pantallas grandes)
    const z = (e) => R(e).height / (e.offsetHeight || 1), letra = (e) => parseFloat(getComputedStyle(e).fontSize) * z(e), hijos = [...C.querySelectorAll('.cx-t,.cx-rondas,.cx-info,.cx-res,.cx-sub,.cx-jugar')], t = C.querySelector('.cx-t'), fin = !!C.querySelector('.cx-res');
    const base = pie ? W / 390 : Math.min(H / 345, 2), MIN = { '.cx-t': fin ? 20 : 27, '.cx-rondas li': 11.5, '.cx-info small': 11, '.cx-sede b': 17.5, '.cx-premio b': 17.5, '.cx-vs': 26, '.cx-res': 26, '.cx-sub': 14, '.cx-jugar': 17 };
    for (const [q, m] of Object.entries(MIN)) for (const e of C.querySelectorAll(q)) { const l = letra(e); let pide = m * Math.max(pie ? 0.8 : 1, Math.min(base, 1.7) * 0.86); if (q === '.cx-t' && R(e).width > R(C).width * 0.9) pide = 20; if (l < pide - 0.3) L.push(`${q} a ${l.toFixed(1)} px, y le tocan ${pide.toFixed(1)}`); const g = document.createRange(); g.selectNodeContents(e); if (g.getBoundingClientRect().width > R(e).width + 2) L.push(`${q} cortado: «${e.textContent}»`); }
    if (!fin && !(letra(t) >= Math.max(...[...C.querySelectorAll('.cx-info b:not(.cx-vs),.cx-rondas li')].map(letra)))) L.push('el torneo no es lo más grande');
    const c = R(C), via = R(document.querySelector('.cx-via')), jug = R(C.querySelector('.cx-jugar')); for (const e of hijos) { const r = R(e); if (r.left < c.left - 1 || r.right > c.right + 1) L.push(`${e.className} se sale por los lados`); }
    for (let i = 1; i < hijos.length; i++) if (R(hijos[i]).top < R(hijos[i - 1]).bottom - 1) L.push(`${hijos[i].className} pisa a ${hijos[i - 1].className}`);
    if (!pie) { if (via.top - jug.bottom < 10) L.push(`el botón, a ${Math.round(via.top - jug.bottom)} px del camino de abajo`); for (const k of document.querySelectorAll('.cx-lado>*')) { const r = R(k); if (r.right > c.left + 1 && r.left < c.right - 1) L.push('una carta pisa el centro'); if (r.bottom > via.top + 1) L.push('una carta pisa el camino'); } if (via.bottom > H + 1) L.push('el camino se sale por abajo'); }
    // (y con el nombre de cada pueblo que puede tocar, no solo con el de hoy: «Berrioplano» no cabía en el ordenador)
    const s = C.querySelector('.cx-sede b'); if (s) { const [t0, n0] = [s.textContent, s.style.getPropertyValue('--n')]; for (const n of pueblos) { s.textContent = n; s.style.setProperty('--n', n.length); const g = document.createRange(); g.selectNodeContents(s); const a = g.getBoundingClientRect(), b = R(s); if (a.left < b.left - 1.5 || a.right > b.right + 1.5) L.push(`«${n}» no cabe: ${a.width.toFixed(0)} px en ${b.width.toFixed(0)}`); if (letra(s) < (W < 340 ? 9.5 : 11)) L.push(`«${n}» a ${letra(s).toFixed(1)} px`); } s.textContent = t0; s.style.setProperty('--n', n0); }
    return L; }, PUEBLOS); for (const q of f) M(`T6 ${d} ${W}×${H}: ${q}`); await foto(`6-${d}-${W}x${H}`); } await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); };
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
  if (c.rondas.join() !== 'on,-,-') M(`T1 un torneo por empezar marca las rondas ${c.rondas.join()}`); if (!/^Cuartos en \S/i.test(c.sede)) M(`T1 no dice en qué frontón van los cuartos: «${c.sede}»`); const torneo = c.torneo; await mide('empieza');
  // T2
  let bt = await juega('T2', true); if (bt && !/seguir con el torneo/i.test(bt)) M(`T2 al ganar los cuartos, el botón dice «${bt}»`);
  await entra(); c = await alCircuito('T2'); await foto('2-tras-ganar'); if (c && (c.rondas.join() !== 'ya,on,-' || c.torneo !== torneo || !/^Semis en \S/i.test(c.sede))) M(`T2 al volver tras ganar los cuartos: ${JSON.stringify(c)}`); const rival = c?.rival;
  // T3
  await juega('T3', null); await entra(); c = await alCircuito('T3'); await foto('3-a-medias'); if (c && (c.rondas.join() !== 'ya,on,-' || c.rival !== rival)) M(`T3 al cerrar a mitad de las semifinales, contra ${rival}: ${JSON.stringify(c)}`);
  // T4
  await juega('T4s', true); await entra(); c = await alCircuito('T4'); if (c && (c.rondas.join() !== 'ya,ya,on' || c.sede.toLowerCase() !== torneo.toLowerCase().replace('torneo de ', 'final en '))) M(`T4 la final no es en el pueblo del torneo: ${JSON.stringify(c)}`);
  bt = await juega('T4f', true); if (/torneo/i.test(bt)) M(`T4 al ganar la final, el botón dice «${bt}»`); await foto('4-campeon');
  await entra(); c = await alCircuito('T4'); await foto('4-circuito'); if (c && (!/campe/i.test(c.res) || c.rondas.join() !== 'ya,ya,ya' || !/siguiente/i.test(c.boton))) M(`T4 campeón: ${JSON.stringify(c)}`); if (c) await mide('campeon');
  // T5
  await pulsa('.cx-duelo .c3-jugar'); await p.waitForTimeout(2000); bt = await juega('T5', false); if (/torneo/i.test(bt)) M(`T5 a quien acaban de eliminar el botón le dice «${bt}»`);
  await entra(); c = await alCircuito('T5'); await foto('5-eliminado'); if (c && (c.rondas.join() !== 'no,-,-' || !/cuartos/i.test(c.res) || !/siguiente/i.test(c.boton))) M(`T5 eliminado en cuartos: ${JSON.stringify(c)}`);
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); await foto('parado'); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
