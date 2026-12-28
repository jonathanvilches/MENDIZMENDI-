// EL JUGADOR SE VA Y VUELVE (28 dic 2026, la auditoría; el autor: «auditar todo, imaginándote que saliera este juego online para que todo funcionara
// perfectamente»). Con la web compilada en el 5190, un partido libre empezado como un jugador cualquiera, en el móvil tumbado (844 × 390) y en el ordenador:
//  N1 · con la pelota en juego, la página se oculta —una llamada, el móvil que se bloquea, otra pestaña— y vuelve: el partido espera en pausa, con su menú abierto; ni la
//       pelota ni el marcador se han movido; y «Continuar», tocado de verdad, lo sigue donde estaba;
//  N2 · oculta, ni música ni voces: no queda ningún sonido en marcha;
//  N3 · si ya estaba en pausa, o entre tanto y tanto, no pasa nada raro: al volver, lo mismo que había;
//  N4 · si el navegador no deja guardar nada (Safari con las cookies bloqueadas), el juego se abre igual —antes, «No se ha podido cargar»—, la portada lo avisa y se
//       llega a la pantalla de antes de jugar. Y con el almacén lleno, también.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (sin compilar) · FOTOS=carpeta · SOLO=movil|ordenador
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };
async function caso(nom, vw, vh, tactil) {
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: tactil, isMobile: tactil, locale: 'es-ES' }), p = await ctx.newPage();
  p.on('pageerror', e => { const t = `${nom}: ${String(e.message || e).slice(0, 260)}`; if (!errores.includes(t)) errores.push(t); });
  await p.addInitScript(() => { localStorage.setItem('herripilota-mando-noofrecer', '1'); let oc = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => oc }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (oc ? 'hidden' : 'visible') });
    window.__oculta = (v) => { oc = v; document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); }; window.__suenan = []; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!window.__suenan.includes(this)) window.__suenan.push(this); return pl.call(this); }; });
  const foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/interrumpe-${nom}-${n}.png` }); };
  const toca = async (sel) => { const c = await p.evaluate(async (sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1); if (!e) return null; let q = e.getBoundingClientRect(); if (q.left < 0 || q.right > innerWidth || q.bottom > innerHeight) { e.scrollIntoView({ block: 'nearest', inline: 'center' }); await new Promise(r => setTimeout(r, 500)); q = e.getBoundingClientRect(); } return [q.left + q.width / 2, q.top + q.height / 2]; }, sel); if (!c) return false; if (tactil) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); return true; };
  const espera = async (f, ms, a = null) => { try { await p.waitForFunction(f, a, { timeout: ms, polling: 200 }); return true; } catch (e) { return false; } };
  const pasos = (n, hasta = '') => p.evaluate(([n, hasta]) => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; let i = 0; for (; i < n; i++) { if (hasta && g.phase === hasta) break; rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); } return g.phase; }, [n, hasta]);
  const como = () => p.evaluate(() => { const Ma = window.__game.pelotaMatch, g = Ma.game, B = g.ball; return { fase: g.phase, pausa: !!Ma.paused, menu: !!document.querySelector('.pm.on, .pel-menu.on') || !!Ma.hud.menuEl?.classList.contains('on'), bola: [B.x, B.y, B.z].map(v => +(v ?? 0).toFixed(3)), puntos: g.score.you + g.score.rival, reloj: +g.clock.toFixed(3) }; });
  try {
    // (en el móvil, por la página de Herri Pilota; en el ordenador, por el enlace antiguo, el de la página de los dos juegos, que arranca con la música del otro)
    await p.goto(URL + (tactil && /:5190/.test(URL) ? '/herri-pilota/' : '/?app=pilota'), { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(2200); await toca('.hp-jugar');
    if (!(await espera(() => !!document.querySelector('.pm-pant [data-a=libre]') && !document.querySelector('#hp-inicio'), 90000))) return M(`${nom}: no se llega al menú`);
    await p.waitForTimeout(1500); await toca('.pm-pant [data-a=libre]'); if (!(await espera(() => !!document.querySelector('.lg-root:not(.out) [data-a=ok]'), 60000))) return M(`${nom}: no se abre la elección de pelotari`);
    await p.waitForTimeout(1500); await toca('.lg-root:not(.out) [data-a=ok]'); if (!(await espera(() => !!window.__game?.pelotaMatch && !!document.querySelector('.pel-go:not(.alt)'), 300000))) return M(`${nom}: no llega a la pantalla de antes de jugar`);
    await p.waitForTimeout(1200); await toca('.pel-go:not(.alt)'); if (!(await espera(() => { const g = window.__game?.pelotaMatch?.game; return !!g && g.phase === 'serveWait' && !document.querySelector('.pel-go:not(.alt)'); }, 120000))) return M(`${nom}: el partido no empieza`);
    // (hasta el peloteo, con la máquina llevando también a tu pelotari; y desde ahí, sola la página)
    await p.evaluate(() => { const Ma = window.__game.pelotaMatch; Ma.cere = null; Ma.game.autoplay = true; }); let f = ''; for (let i = 0; i < 12 && f !== 'rally'; i++) f = await pasos(120, 'rally'); if (f !== 'rally') return M(`N1 ${nom}: no se llega al peloteo (${f})`);
    await pasos(20); await p.evaluate(() => { window.__game.pelotaMatch.game.autoplay = false; window.__oculta(true); }); const a = await como(); await p.waitForTimeout(1500);
    const suena = await p.evaluate(() => window.__suenan.filter(x => !x.paused && !x.muted && x.volume > 0.01).map(x => `${x.tagName} ${(x.currentSrc || x.src || '(sin nada)').slice(-60)} en ${x.currentTime.toFixed(1)} s`)); if (suena.length) M(`N2 ${nom}: con la página oculta sigue sonando ${suena.join(' · ')}`);
    await p.evaluate(() => window.__oculta(false)); await p.waitForTimeout(700); await foto('1-vuelve'); const z = await como();
    console.log(`  ${nom}: al irse, ${a.fase} con el reloj en ${a.reloj}; al volver, ${z.fase} en ${z.reloj}, pausa ${z.pausa}, menú ${z.menu}`);
    if (!z.pausa || !z.menu) M(`N1 ${nom}: al volver, el partido no espera en pausa con su menú (pausa ${z.pausa}, menú ${z.menu})`);
    if (z.reloj - a.reloj > 0.12 || z.puntos !== a.puntos) M(`N1 ${nom}: mientras no estaba, el partido ha seguido (${(z.reloj - a.reloj).toFixed(2)} s, ${z.puntos - a.puntos} tantos)`);
    if (z.menu) { if (!(await toca('.pm-seguir'))) M(`N1 ${nom}: en el menú no está «Continuar»`); await p.waitForTimeout(600); const s = await como(); if (s.pausa || s.menu) M(`N1 ${nom}: «Continuar» no sigue el partido (pausa ${s.pausa}, menú ${s.menu})`); }
    // N3: en pausa ya, se va y vuelve
    await p.evaluate(() => { const h = window.__game.pelotaMatch.hud; h.abreMenu(true); window.__oculta(true); window.__oculta(false); }); await p.waitForTimeout(400); { const s = await como(); if (!s.pausa || !s.menu) M(`N3 ${nom}: estaba en pausa, se va y vuelve, y ya no lo está`); } await toca('.pm-seguir'); await p.waitForTimeout(500);
    { const s = await como(); if (s.pausa) M(`N3 ${nom}: después de irse en pausa y volver, «Continuar» no sigue el partido`); }
  } catch (e) { M(`${nom}: ${String(e.message || e).split('\n')[0].slice(0, 200)}`); } finally { await ctx.close(); }
}
// N4
async function sinGuardar(como) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, locale: 'es-ES' }), p = await ctx.newPage(), que = como === 'lleno' ? 'con el almacén lleno' : 'sin almacén';
  p.on('pageerror', e => { const t = `${que}: ${String(e.message || e).slice(0, 260)}`; if (!errores.includes(t)) errores.push(t); });
  await p.addInitScript((como) => { if (como === 'lleno') { Storage.prototype.setItem = () => { throw new DOMException('lleno', 'QuotaExceededError'); }; return; } for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { configurable: true, get() { throw new DOMException('prohibido', 'SecurityError'); } }); }, como);
  const toca = async (s) => { const c = await p.evaluate((s) => { const e = [...document.querySelectorAll(s)].filter(x => x.getClientRects().length).at(-1); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s); if (c) await p.touchscreen.tap(...c); return !!c; };
  const llega = async (f, ms) => { try { await p.waitForFunction(f, null, { timeout: ms, polling: 250 }); return true; } catch (e) { return false; } };
  try {
    await p.goto(URL + (/:5190/.test(URL) ? '/herri-pilota/' : '/?app=pilota'), { timeout: 300000 }); if (!(await llega(() => !!document.querySelector('.hp-jugar:not(.espera)'), 90000))) return M(`N4 ${que}: el juego no se abre`);
    await p.waitForTimeout(2500);   // (la portada entra fundiéndose)
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/interrumpe-${como}.png` }); if (como !== 'lleno' && !(await p.evaluate(() => /no deja guardar/i.test(document.querySelector('#hp-inicio')?.innerText || '')))) M(`N4 ${que}: la portada no avisa de que no se guardará`);
    await toca('.hp-jugar'); if (!(await llega(() => !!document.querySelector('.pm-pant [data-a=libre]') && !document.querySelector('#hp-inicio'), 90000))) return M(`N4 ${que}: no se llega al menú`);
    await p.waitForTimeout(1500); await toca('.pm-pant [data-a=libre]'); if (!(await llega(() => !!document.querySelector('.lg-root:not(.out) [data-a=ok]'), 60000))) return M(`N4 ${que}: no se puede elegir pelotari`);
    await p.waitForTimeout(1200); await toca('.lg-root:not(.out) [data-a=ok]'); if (!(await llega(() => !!window.__game?.pelotaMatch && !!document.querySelector('.pel-go:not(.alt)'), 300000))) return M(`N4 ${que}: no se llega al partido`); console.log(`  ${que}: se abre y se llega al partido`);
  } catch (e) { M(`N4 ${que}: ${String(e.message || e).split('\n')[0].slice(0, 200)}`); } finally { await ctx.close(); }
}
if (!process.env.SOLO || process.env.SOLO === 'guardar') await Promise.all([sinGuardar('prohibido'), sinGuardar('lleno')]);
await Promise.all([['movil', 844, 390, true], ['ordenador', 1280, 720, false]].filter(c => !process.env.SOLO || c[0] === process.env.SOLO).map(c => caso(...c)));
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
