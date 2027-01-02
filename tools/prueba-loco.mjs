// EL JUGADOR LOCO: que el partido no se quede parado NUNCA, se toque lo que se toque. El autor, 31 dic 2026: «Mejorar fluidez porque se me ha vuelto a parar». Partidos de verdad en el navegador,
// a cámara rápida, con alguien que lo toca todo a destiempo: el menú, el descanso, la pelota, la repetición, el golpe mantenido; que gira el móvil, que sale de la aplicación y vuelve. Y se mira:
//  · L1 que no pase medio minuto de juego sin que cambie nada (la fase, el tanteo, la ventana, la pelota…);
//  · L2 que el vigía del partido (pelota/match.js, vigia) no haya tenido que desatascar nada: cada vez que lo hace, el jugador ha visto el juego quieto un rato;
//  · L3 que nada detenga el motor en pleno juego (runtime.js, holds): lo que llega tarde se prepara sin parar (prepara);
//  · L4 ningún error.
//   URL=http://127.0.0.1:5190 [SEG=150] [SEMILLA=1] [MODO=circuito|libre|entreno] node tools/prueba-loco.mjs [carpeta de fotos]      Acaba con «mal [] errores []»
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 150), MODO = process.env.MODO || 'libre', OUT = process.argv[2] || ''; let s = +(process.env.SEMILLA || 1) * 7919 + 13; const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const T0 = { width: 844, height: 390 }, p = await b.newPage({ viewport: T0, hasTouch: true, isMobile: true }), errores = [], mal = [], t0 = Date.now(), reloj = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(() => { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); }
  let oculto = false; Object.defineProperty(document, 'hidden', { get: () => oculto, configurable: true }); window.__oculta = (v) => { oculto = v; document.dispatchEvent(new Event('visibilitychange')); if (v) dispatchEvent(new Event('blur')); }; });
/** De la portada al partido */
async function entra() {
  await p.goto(`${BASE}/?app=pilota&q=low`, { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('.hp-jugar').click());
  await p.waitForSelector('.pm-pant', { timeout: 120000 }); await p.waitForTimeout(1200);
  if (MODO === 'circuito') { await p.evaluate(() => document.querySelector('.pm-pant [data-a=circuito]')?.click()); await p.waitForTimeout(1200); }
  else { await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate((m) => (document.querySelector(`[data-a=${m}]`) || document.querySelector('[data-a=libre]'))?.click(), MODO); }
  for (let i = 0; i < 240; i++) { if (await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return true; for (const s of ['[data-pel-go]', '.lg-root:not(.out) .c3-jugar', '.lg-root:not(.out) [data-a=play]', '.lg-root:not(.out) [data-reto]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return false; })) break; await p.waitForTimeout(350); }
  // (el motor, a mano: se dan los pasos seguidos y se dibuja solo de vez en cuando, muy pequeño)
  await p.evaluate(() => { const rt = window.__rt; if (!rt) return; rt.active = false; rt.renderer.setPixelRatio(0.1); const R = window.__loco ||= { paradas: [], firma: '', quieto: 0, seg: 0, max: 0, vistos: {} };
    const w = rt.warm.bind(rt); if (!rt.__loco) { rt.__loco = true; rt.warm = (o, ...a) => { const h = rt.holds, r = w(o, ...a), m = window.__game?.pelotaMatch; if (rt.holds > h && m && m.t > 0.3 && !document.querySelector('.sport-bg.on.tapa')) R.paradas.push(`${o.name || o.type} a los ${m.t.toFixed(1)} s, en ${m.game?.phase}`); return r; }; }
    clearInterval(window.__marcha); window.__marcha = setInterval(() => { const G = rt.game, M = window.__game?.pelotaMatch, t9 = performance.now(); if (!M?.active) { R.hold = 0; return; } if (rt.holds && M.t > 0.3 && !document.querySelector('.sport-bg.on.tapa')) { if ((R.hold = (R.hold || 0) + 1) === 5) R.paradas.push(`algo que se prepara, más de un tercio de segundo, a los ${M.t.toFixed(1)} s, en ${M.game?.phase}`); } else R.hold = 0; if (M.game && M.game.target > 4 && M.game.mode === 'match') M.game.target = 4;
      let n = 0; while (performance.now() - t9 < 60 && n < (R.dedo ? 3 : 30) && !rt.holds) { rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); n++; R.seg += 1 / 30; R.quieto += 1 / 30; }
      R.k = (R.k || 0) + 1; if (R.k % 12 === 0) { rt.checkCover(); try { rt.subeAlgo(); rt.renderer.render(rt.scene, rt.camera); } catch (e) { /* sin imagen */ } }
      const g = M.game, h = M.hud, f = [g?.phase, g?.score?.you, g?.score?.rival, h?.panelEl?.className || '', M.paused ? 1 : 0, h?.menuEl?.classList.contains('on') ? 1 : 0, M.replay ? 'r' + Math.round(M.replay.i || 0) : '', M.cere?.fase || '', M.flying ? 1 : 0, Math.round(g?.ball?.p.x * 4), Math.round(g?.ball?.p.z * 4), Math.round(g?.players.you.z * 4), Math.round(g?.players.rival.z * 4), M.charlaOn ? 1 : 0].join('|');
      if (f !== R.firma) { R.max = Math.max(R.max, R.quieto); R.firma = f; R.quieto = 0; } const c = `${g?.phase}${M.replay ? ' repe' : ''}${M.cere ? ' cere' : ''}${M.paused ? ' pausa' : ''}${h?.panelEl ? ' ventana' : ''}`; R.vistos[c] = (R.vistos[c] || 0) + 1; }, 70); });
}
/** Una locura cualquiera */
// (con el dedo puesto en un botón, el juego va a su paso de siempre y no a treinta pasos por vuelta: esperando el saque, casi sin cuentas que hacer, en los 0,8 s que se mantiene
// pasaban once del partido, y se apuntaba «golpe cargado sin soltar» con el dedo todavía encima. 31 dic 2026)
async function toca() {
  const q = azar();
  if (q < 0.06) { await p.evaluate(() => window.__oculta(true)); await p.waitForTimeout(200 + azar() * 500); await p.evaluate(() => window.__oculta(false)); return 'sale y vuelve'; }
  if (q < 0.1) { await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300 + azar() * 700); await p.setViewportSize(T0); return 'gira'; }
  if (q < 0.16) { await p.evaluate((v) => { const g = window.__game?.pelotaMatch?.game; if (g) g.autoplay = v; }, azar() < 0.7); return 'juega solo'; }
  // (un botón de los que se ven y se pueden tocar; los de irse, pocas veces; y con el juego en marcha, los de golpear, mantenidos)
  const d = await p.evaluate((r) => { const L = [...document.querySelectorAll('button, [role=button], [data-a], [data-pel-go], [data-pel-cont], .pel-hit, .pel-zone, .pel-skip')].filter(e => { const c = e.getBoundingClientRect(); if (c.width < 8 || c.height < 8 || c.right < 0 || c.bottom < 0 || c.left > innerWidth || c.top > innerHeight) return false; const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.pointerEvents === 'none' || +st.opacity < 0.2) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, c.x + c.width / 2)), Math.min(innerHeight - 1, Math.max(0, c.y + c.height / 2))); return t && (e === t || e.contains(t)); });
    const irse = (e) => /salir|abandon|dejar|menú principal|terminar|al menú|otro mando|móvil/i.test(e.textContent + (e.getAttribute('aria-label') || '')), M = L.filter(e => !irse(e)), D = r[0] < 0.03 || !M.length ? L : M; const e = D[Math.floor(r[1] * D.length)]; if (!e) return null; const c = e.getBoundingClientRect(); return { x: c.x + c.width / 2, y: c.y + c.height / 2, t: (e.className?.baseVal ?? e.className ?? '').toString().slice(0, 30) + ' ' + (e.textContent || '').trim().slice(0, 24) }; }, [azar(), azar()]);
  if (!d) { await p.touchscreen.tap(200 + azar() * 440, 80 + azar() * 220); return 'pantalla'; }
  if (azar() < 0.35) { const c = await cdp, dedo = (v) => p.evaluate((x) => { if (window.__loco) window.__loco.dedo = x; }, v); await dedo(true); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: d.x, y: d.y }] }); await p.waitForTimeout(80 + azar() * 700); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: d.x + azar() * 60 - 30, y: d.y + azar() * 60 - 30 }] }); await c.send('Input.dispatchTouchEvent', { type: azar() < 0.15 ? 'touchCancel' : 'touchEnd', touchPoints: [] }); await dedo(false); return 'mantiene ' + d.t; }
  await p.touchscreen.tap(d.x, d.y); return d.t;
}
const cdp = p.context().newCDPSession(p); let partidos = 0, hechos = []; const total = { seg: 0, max: 0, vistos: {} };
const recoge = async () => { const R = await p.evaluate(() => { const R = window.__loco, e = (window.__errors || []).splice(0); if (!R) return null; const o = { ...R, vistos: { ...R.vistos }, e }; R.paradas = []; R.vistos = {}; R.seg = 0; return o; }).catch(() => null); if (!R) return; total.seg += R.seg; total.max = Math.max(total.max, R.max, R.quieto); for (const [k, n] of Object.entries(R.vistos)) total.vistos[k] = (total.vistos[k] || 0) + n;
  for (const x of R.paradas) mal.push(`L3 el juego se para a esperar a ${x}`); for (const x of R.e) (/pelota parada/.test(x) ? mal : errores).push(/pelota parada/.test(x) ? 'L2 ' + x : x); return R; };
while ((Date.now() - t0) / 1000 < SEG) {
  try { await entra(); } catch (e) { mal.push('no se entra: ' + e.message.split('\n')[0]); break; } partidos++; hechos = [];
  while ((Date.now() - t0) / 1000 < SEG) { let a = ''; try { a = await toca(); } catch (e) { a = 'x ' + e.message.slice(0, 40); } hechos.push(a); await p.waitForTimeout(60 + azar() * 420);
    const st = await p.evaluate(() => { const M = window.__game?.pelotaMatch, R = window.__loco; return { vivo: !!M?.active, q: R?.quieto || 0, firma: R?.firma, holds: window.__rt?.holds, estado: M?.estado?.() }; }).catch(() => ({ vivo: false }));
    if (st.q > 30 && st.vivo) { const menu = st.estado?.menu || st.estado?.ventana || st.estado?.ficha || st.estado?.charla; if (!menu || st.q > 90) { mal.push(`L1 ${Math.round(st.q)} s sin moverse nada (${st.firma}) ${JSON.stringify(st.estado)}; lo último: ${hechos.slice(-8).join(' · ')}`); if (OUT) await p.screenshot({ path: `${OUT}/parado-${mal.length}.png` }); break; } }
    if (!st.vivo) break; }
  await recoge();
}
console.log(`${partidos} partidos, ${Math.round(total.seg)} s de juego en ${reloj()}; lo más quieto, ${total.max.toFixed(1)} s. ${Object.entries(total.vistos).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ')}`);
console.log('mal', JSON.stringify([...new Set(mal)], null, 1)); console.log('errores', JSON.stringify([...new Set(errores)], null, 1)); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
