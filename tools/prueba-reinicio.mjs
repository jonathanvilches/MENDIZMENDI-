// Prueba de QUE EL JUEGO NO SE REINICIA SOLO EN MITAD DE UN CAMPEONATO (28 dic 2026, noche; el autor: «al jugar la final, al empezar a jugar el circuito y empezar la
// final, se ha reiniciado solo»). A los 15 s de abrir, Herri Pilota se bajaba por detrás piezas de Herriz Herri que no usa —el fútbol, el encierro, los minijuegos,
// Pamplona—, y si una no llegaba —una versión recién publicada, que borra las de antes, o la red del móvil un momento caída— la página se recargaba entera, se estuviera
// jugando o no. Un jugador nuevo, de toque en toque, del menú al Circuito y al partido:
//  · R1 desde que se abre hasta que se saca, el juego no pide ninguna pieza de Herriz Herri;
//  · R2 con las piezas que quedan por bajar perdidas (404) desde que se entra al Circuito, llega al saque y juega sin recargarse, y nada queda apuntado en «Última recarga sola»;
//  · R3 en pleno partido falla una pieza: ni se recarga ni se para; de vuelta en el menú, sigue sin recargarse por ella;
//  · R4 en la portada, lo de siempre: si lo que falta es lo que se acaba de tocar (Ajustes), se carga la versión nueva;
//  · R5 se pierde la imagen al empezar la ronda (el móvil sin memoria) y vuelve: el juego vuelve a ESE campeonato, con la ronda por jugar, no al menú.
// Uso: node tools/prueba-reinicio.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada: sin compilar no hay piezas, y solo vale R5). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-reinicio', BASE = process.env.URL || 'http://127.0.0.1:5190', WEB = /:5190/.test(BASE), PAG = BASE + (WEB ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), SOLO = process.env.SOLO || '', t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); }, seg = () => Math.round((Date.now() - t0) / 1000) + ' s';
const HERRIZ = /\/assets\/(futbol|encierro|encierroTex|mini3d|pamplona)-[\w-]+\.js/;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const abre = async (falta = null) => {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }), p = await ctx.newPage(), E = { p, ctx, navega: 0, falta, pedidas: [], perdidas: [] };
  p.on('pageerror', e => errores.push(String(e.message).slice(0, 200))); p.on('framenavigated', f => { if (f === p.mainFrame()) E.navega++; }); p.on('request', r => { if (HERRIZ.test(r.url())) E.pedidas.push(r.url().split('/').pop()); });
  await p.addInitScript(() => { for (const m of ['herripilota-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no'); localStorage.setItem(m + 'pelota-repe', '0'); localStorage.setItem(m + 'pelota-duracion', 'rapido'); } });
  if (WEB) await p.route(/\/assets\/.*\.(js|css)$/, r => { if (E.falta?.test(r.request().url())) { E.perdidas.push(r.request().url().split('/').pop()); return r.fulfill({ status: 404, body: '' }); } return r.continue(); });
  await p.goto(PAG, { timeout: 300000 }); await p.waitForFunction(() => !!document.querySelector('.hp-jugar') && !document.querySelector('#hp-inicio.hp-carga') && !!document.querySelector('.pm-pant'), null, { timeout: 300000 }); await p.waitForTimeout(1200); E.navega = 0; return E; };
const espera = async (p, f, ms, arg) => p.waitForFunction(f, arg, { timeout: ms, polling: 200 }).then(() => true, () => false);
const pulsa = (p, q) => p.evaluate((q) => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); e?.click(); return !!e; }, q);
const alMenu = async (p) => { await pulsa(p, '.hp-jugar'); await espera(p, () => !document.getElementById('hp-inicio'), 20000); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); };
const alCircuito = async (p, d) => { if (!(await pulsa(p, '.pm-pant [data-a=circuito]')) || !(await espera(p, () => !!document.querySelector('.cx-duelo'), 30000))) { M(`${d}: no se abre El Circuito`); return false; } await p.waitForTimeout(700); return true; };
// (hasta que hay partido montado, tocando lo que haya que tocar, como lo haría quien juega)
const alPartido = async (E, d) => { const p = E.p; for (let i = 0; i < 260 && !E.navega; i++) { if (await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).pop(); if (window.__game?.pelotaMatch?.game) return true; (q('[data-pel-go]') || q('.lg-root:not(.out) .c3-jugar') || q('.lg-root:not(.out) [data-a=play]') || q('[data-a=ok]'))?.click(); return false; }).catch(() => false)) return true; await p.waitForTimeout(500); }
  M(E.navega ? `${d}: el juego se ha recargado solo antes de empezar el partido` : `${d}: no se llega al partido`); return false; };
const alSaque = async (E, d) => { const p = E.p; for (let i = 0; i < 90 && !E.navega; i++) { const ok = await p.evaluate(() => { const rt = window.__rt, G = rt.game, Ma = window.__game?.pelotaMatch, g = Ma?.game; if (g && /^serve|rally/.test(g.phase) && !Ma.cere && !Ma.hud?.root?.classList.contains('sale')) return true;
    for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } } rt.active = false; try { for (let i = 0; i < 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } return false; }).catch(() => false); if (ok) return true; await p.waitForTimeout(60); }
  M(E.navega ? `${d}: el juego se ha recargado solo al empezar el partido` : `${d}: no se llega al saque`); return false; };
const recargas = (p) => p.evaluate(() => localStorage.getItem('herripilota-recargas')).catch(() => '?');
try {
  if (WEB && (!SOLO || SOLO === 'piezas')) { const E = await abre(), { p } = E; await alMenu(p);
    // R2 (todas las piezas de código que aún no se han bajado, perdidas: así queda quien tiene la página abierta cuando se publica una versión)
    E.falta = /./; let ok = await alCircuito(p, 'R2') && await alPartido(E, 'R2') && await alSaque(E, 'R2');
    if (ok) { // (y por lo menos 20 s con el partido en marcha: lo que se bajaba por detrás esperaba a que la página tuviera un respiro)
      await p.waitForTimeout(Math.max(0, 42000 - (Date.now() - t0))); if (E.navega) { M('R2: el juego se ha recargado solo en pleno partido'); ok = false; } }
    if (E.pedidas.length) M(`R1: Herri Pilota se baja piezas de Herriz Herri: ${[...new Set(E.pedidas)].join(', ')}`);
    // R3
    if (ok) { await p.evaluate(() => { const e = new Event('vite:preloadError', { cancelable: true }); e.payload = new Error('Failed to fetch dynamically imported module'); window.dispatchEvent(e); }); await p.waitForTimeout(1500);
      if (E.navega) M('R3: en pleno partido falla una pieza y el juego se recarga'); else if (!(await p.evaluate(() => !!window.__game?.pelotaMatch?.game))) M('R3: en pleno partido falla una pieza y el partido se va'); }
    const R = await recargas(p); if (R) M(`R2: queda apuntada una recarga sola: ${R.slice(0, 160)}`); console.log('piezas perdidas en el camino', JSON.stringify(E.perdidas), seg()); await p.screenshot({ path: `${OUT}/1-piezas.jpg`, type: 'jpeg', quality: 70 }).catch(() => {}); await E.ctx.close();
    // R4
    // (la pieza, perdida desde el principio: el juego la baja por adelantado, no llega y no pasa nada; al tocar Ajustes, sí)
    const F = await abre(/pilotaAjustes-[\w-]+\.js/); await F.p.waitForTimeout(16000); if (F.navega) M('R4: en la portada, sin tocar nada, el juego se recarga por una pieza que se bajaba por adelantado'); F.navega = 0; F.perdidas.length = 0;
    await pulsa(F.p, '.hp-aj'); await F.p.waitForTimeout(2500); if (F.perdidas.length && !F.navega) M('R4: en la portada, al tocar Ajustes con la pieza perdida, no se carga la versión nueva'); if (!F.perdidas.length) M('R4: la prueba no ha podido quitar la pieza de Ajustes'); console.log('R4', F.perdidas.join(), F.navega ? 'carga la versión nueva' : 'no se recarga', seg()); await F.ctx.close(); }
  if (!SOLO || SOLO === 'imagen') { const E = await abre(), { p } = E; await alMenu(p);
    if (await alCircuito(p, 'R5') && await alPartido(E, 'R5') && await alSaque(E, 'R5')) {
      const antes = await p.evaluate(() => { const T = window.__game.pelotaMatch?.o?.camp; return T && { kind: T.kind, ronda: T.ronda }; });
      await p.evaluate(() => { const x = window.__renderer.getContext().getExtension('WEBGL_lose_context'); window.__pierde = x; x.loseContext(); setTimeout(() => x.restoreContext(), 600); });
      const vuelve = await espera(p, () => window.__rt && !window.__rt.contextLost && !document.getElementById('hp-inicio') && !window.__game?.pelotaMatch && !!document.querySelector('.cx-duelo, .pm-pant, .lg-root'), 120000); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ circuito: !!document.querySelector('.cx-duelo'), menu: !!document.querySelector('.pm-pant') && !document.querySelector('.cx-duelo'), portada: !!document.getElementById('hp-inicio'), sede: document.querySelector('.cx-sede')?.innerText || '' })); await p.screenshot({ path: `${OUT}/2-imagen.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
      console.log('R5', JSON.stringify(antes), JSON.stringify(r), seg()); if (!vuelve) M('R5: tras perder la imagen, el juego no vuelve'); else if (!r.circuito) M(`R5: tras perder la imagen al empezar la ronda, el juego deja en ${r.portada ? 'la portada' : 'el menú'}, no en el campeonato`);
      // (y desde ahí se juega: la ronda se vuelve a empezar)
      if (r.circuito) { if (await alPartido(E, 'R5 otra vez')) await alSaque(E, 'R5 otra vez'); console.log('R5 otra vez, al saque', seg()); } }
    await E.ctx.close(); }
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
