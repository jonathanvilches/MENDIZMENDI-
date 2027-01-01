// EL PARTIDO, LIMPIO EN LA TELE (1 ene 2027). El autor, con el móvil duplicado en la tele: «eliminar los controles del mando y que no se vean en la televisión» y «que cuando dupliquemos pantalla
// aparezca el mando móvil y desaparezca en la pantalla». La tele enseña lo mismo que el móvil: o los botones se esconden y se siguen tocando, o el mando es otro móvil (mando/control.js).
// Con la web compilada en el 5190, tocando la pantalla de verdad, en el móvil tumbado (castellano) y de pie (euskera y botones a la izquierda):
//  T1 · Ajustes › Imagen › «Jugar en la tele»: los dos caminos están a la vista, sin desplazar; el interruptor esconde los botones; y el código para el otro móvil sale entero, con «Cerrar» a la vista;
//  T2 · en el partido, con los botones escondidos, no se ve ni la palanca ni ningún botón de golpe; y el marcador y el menú, sí;
//  T3 · y se juega igual: cada botón responde en su sitio, un toque entre ellos vale por el más cercano, la palanca mueve, y todo se suelta al levantar el dedo;
//  T4 · en el menú del partido, «Enseñar los botones» los devuelve y el partido sigue; y «Esconder los botones» los quita otra vez;
//  T5 · con otro móvil de mando, tampoco se ve ningún botón, la pantalla del que se ve en la tele no se apaga, y si se toca sin querer, al volver a usar el mando se van otra vez;
//  T6 · al volver a abrir el juego, los botones están: escondidos solo valen para ese rato.
// Acaba con «mal []» y «errores []».   SOLO=tumbado|pie · FOTOS=carpeta · URL=http://127.0.0.1:5197 (sin compilar)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', SOLO = process.env.SOLO || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function caso(nom, w, h, eu, zurda) {
  const M = (t) => { mal.push(`${nom} ${t}`); console.log(`  MAL ${nom}`, t); };
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'es-ES', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' }), p = await c.newPage(), cdp = await c.newCDPSession(p);
  p.on('pageerror', e => { const t = `${nom}: ${String(e.message || e).slice(0, 260)}`; if (!errores.includes(t)) errores.push(t); });
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: w > h ? { left: 59, right: 59, bottom: 21 } : { top: 59, bottom: 34 } });
  await p.addInitScript(([eu, zurda]) => { const s = (k, v) => localStorage.setItem('herripilota-' + k, v); s('lang', eu ? 'eu' : 'es'); s('pelota-zurda', zurda ? '1' : '0'); s('pelota-repe', '0'); s('comentarios', 'no');
    window.__vs = window.__introDron = window.__entrada = window.__manos = true; window.__sellos = 0;
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__sellos++; const e = new EventTarget(); e.release = async () => { window.__sellos--; e.dispatchEvent(new Event('release')); }; return e; } } }); }, [eu, zurda]);
  const t = (ms) => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/tele-${nom}-${n}.png` }); };
  const espera = async (f, ms, a = null) => { try { await p.waitForFunction(f, a, { timeout: ms, polling: 150 }); return true; } catch (e) { return false; } };
  const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const donde = (sel) => ev((sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1), q = e?.getBoundingClientRect(); return q ? [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height] : null; }, sel);
  const toca = async (sel) => { await ev((sel) => [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }), sel); const q = await donde(sel); if (!q) return false; await p.touchscreen.tap(q[0], q[1]); return true; };
  const abre = async () => { await p.goto(URL + '/?app=pilota&q=low', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await t(2000); await toca('.hp-jugar'); if (!(await espera(() => !!document.querySelector('.pm-pant [data-a=libre]') && !document.querySelector('#hp-inicio'), 90000))) throw new Error('no se llega al menú'); await t(1400); };
  // lo que se ve de los controles: lo que tiene sitio y no está apagado ni él ni lo que lo lleva dentro
  const seVe = () => ev(() => { const ve = (e) => { if (!e.getClientRects().length) return false; let o = 1; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); o *= +s.opacity; if (x === e && s.visibility === 'hidden') return false; } return o > 0.02; };
    return ['.pel-hit', '.pel-cut', '.pel-dejada', '.pel-sprint', '.pel-stickhint', '.pel-knob'].filter(s => { const e = document.querySelector('.pel-root ' + s); return e && ve(e); }); });
  const I = () => ev(() => { const I = window.__game.pelotaMatch.input; return { carga: I.charge?.kind || '', corre: !!I.sprintOn, palo: I.stick.id !== null && I.stick.id !== undefined, x: +(I.stick.x || 0).toFixed(2), y: +(I.stick.y || 0).toFixed(2) }; });
  // (se apagan y se encienden fundiéndose: se les da hasta cuatro segundos, que aquí la pantalla va despacio)
  const hasta = async (f) => { for (let i = 0; i < 20; i++) { const L = await seVe(); if (f(L)) return null; await t(200); } return seVe(); }, botones = (L) => L.filter(x => x !== '.pel-knob' && x !== '.pel-stickhint').length;
  const limpio = async (que) => { const L = await hasta(L => !L.length); if (L) M(`${que}: se ve ${L.join(', ')}`); }, entero = async (que) => { const L = await hasta(L => botones(L) === 4); if (L) M(`${que}: de los cuatro botones se ven ${botones(L)}`); };
  const D = (que) => console.log(`${String(Math.round((Date.now() - t0) / 1000)).padStart(4)} s ${nom}: ${que}`);
  try {
    // T1
    await abre(); await toca('[data-a=ajustes]'); await espera(() => !!document.querySelector('.ajh-pes'), 20000); await t(900); await toca('[data-ajp=imagen]'); await t(400); await toca('.aj-hp [data-aj=tele]'); await espera(() => !!document.querySelector('.ajh-tele'), 9000); await t(900); await foto('1-hoja');
    const dentro = (sel) => ev((sel) => { const e = document.querySelector(sel), q = e?.getBoundingClientRect(); return !!q && q.width > 0 && q.top >= 0 && q.left >= 0 && q.bottom <= innerHeight && q.right <= innerWidth; }, sel);
    if (!(await dentro('#ajSin')) || !(await dentro('.ajt-sin [data-aj=mando]'))) M('T1: los dos caminos para dejar la tele sin botones no están a la vista'); if (await ev(() => { const e = document.querySelector('.ajh-tele'); return e.scrollHeight > e.clientHeight + 1; })) M('T1: la hoja no cabe');
    await toca('.ajt-sin [data-aj=mando]'); if (!(await espera(() => !!document.querySelector('.mnd-qr svg'), 20000))) M('T1: no sale el código para el otro móvil'); await t(600); await foto('2-codigo');
    for (const [s, q] of [['.mnd-qr', 'el código'], ['.mnd-pie [data-close]', '«Cerrar»']]) if (!(await dentro(s))) M(`T1: en el panel del mando, ${q} no se ve entero`);
    { const d = await donde('.mnd-pie [data-close]'), arriba = d && await ev(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[data-close]'), d); if (!arriba) M('T1: «Cerrar» no se puede tocar'); } await toca('.mnd-pie [data-close]'); await t(400); if (await ev(() => !!document.querySelector('.mnd-ov'))) M('T1: «Cerrar» no cierra el panel del mando'); if (!(await ev(() => !!document.querySelector('.ajh-tele')))) M('T1: al cerrar el panel se cierra también la hoja');
    await toca('#ajSin'); await t(300); if (!(await ev(() => document.querySelector('#ajSin').checked && document.documentElement.classList.contains('sin-botones')))) M('T1: el interruptor no esconde los botones');
    for (let i = 0; i < 3 && await ev(() => document.querySelectorAll('.lg-root:not(.out)').length > 1 || !!document.querySelector('.ajh-pes')); i++) { await toca('.lg-root:not(.out) [data-a=cerrar]'); await t(700); }
    D('hoja y panel');
    await toca('.pm-pant [data-a=libre]'); if (!(await espera(() => !!document.querySelector('.lg-root:not(.out) [data-a=ok]'), 60000))) throw new Error('no se abre la elección de pelotari'); await t(1200); await toca('.lg-root:not(.out) [data-a=ok]');
    if (!(await espera(() => !!window.__game?.pelotaMatch && !!document.querySelector('.pel-go:not(.alt)'), 200000))) throw new Error('no llega a la pantalla de antes de jugar'); await t(1200); await toca('.pel-go:not(.alt)');
    // (el sorteo y la entrada, con «Saltar», como quien ya los ha visto)
    let ya = false; for (const hasta = Date.now() + 150000; !ya && Date.now() < hasta;) { ya = await espera(() => { const Ma = window.__game?.pelotaMatch; return Ma?.game?.phase === 'serveWait' && !document.querySelector('.pel-go:not(.alt)') && !document.querySelector('.hp-saltar'); }, 2500); if (!ya) await toca('.hp-saltar button'); } if (!ya) throw new Error('el partido no empieza'); await ev(() => { window.__game.pelotaMatch.cere = null; }); await t(1200);
    D('en el saque');
    // T2
    await limpio('T2: con los botones escondidos'); await foto('3-limpio'); for (const s of ['.pel-score', '.pm-btn']) if (!(await dentro('.pel-root ' + s))) M(`T2: falta ${s}`);
    // T3
    const B = {}; for (const [s, k] of [['.pel-hit', 'hit'], ['.pel-cut', 'cut'], ['.pel-dejada', 'drop'], ['.pel-sprint', 'corre']]) B[k] = await donde('.pel-root ' + s);
    const cerca = (x, y) => Object.entries(B).map(([k, q]) => [Math.hypot(x - q[0], y - q[1]), k]).sort((a, c) => a[0] - c[0]), prueba = async (x, y, k, que) => { await dedo('touchStart', x, y); await t(90); const a = await I(); if (k === 'corre' ? !a.corre : a.carga !== k) M(`T3: ${que} (${Math.round(x)},${Math.round(y)}) no hace lo suyo, ${k}: ${JSON.stringify(a)} · debajo, ${await ev(([x, y]) => document.elementFromPoint(x, y)?.className, [x, y])} · ${await ev(() => window.__game.pelotaMatch.game.phase)}`); await dedo('touchEnd'); await t(90); const z = await I(); if (z.carga || z.corre) M(`T3: ${que}, al levantar el dedo sigue puesto ${JSON.stringify(z)}`); };
    // (con el reloj del partido parado: solo se mira qué se ha pulsado. En pausa no vale: ahí el juego suelta a propósito el golpe que se cargaba)
    await ev(() => { window.__game.pelotaMatch.update = () => true; }); for (const [k, q] of Object.entries(B)) await prueba(q[0], q[1], k, 'el botón');
    let n = 0; for (const [fx, fy] of [[0.97, 0.97], [0.6, 0.97], [0.6, 0.62], [0.97, 0.55], [0.78, 0.7]]) { const x = (zurda ? 1 - fx : fx) * w, y = fy * h, C = cerca(x, y); if (C[1][0] - C[0][0] < 6 || C[0][0] < 20) continue; n++; await prueba(x, y, C[0][1], 'un toque a ciegas'); } if (n < 3) M(`T3: solo se han probado ${n} toques a ciegas`);
    { const x = (zurda ? 0.8 : 0.2) * w, y = 0.75 * h; await dedo('touchStart', x, y); await dedo('touchMove', x + 50, y - 10); await t(90); const a = await I(); if (!a.palo || a.x < 0.5) M(`T3: la palanca escondida no mueve: ${JSON.stringify(a)}`); await limpio('T3: moviendo la palanca'); await dedo('touchEnd'); await t(90); if ((await I()).palo) M('T3: la palanca se queda puesta al levantar el dedo'); }
    await ev(() => { const Ma = window.__game.pelotaMatch; Ma.soltar(); delete Ma.update; });
    D('toques');
    // T4
    // (las filas entran subiendo: hasta que no llegan a su sitio no se mide)
    const quieto = () => { const m = window.__game.pelotaMatch.hud.menuEl; return m.classList.contains('on') && !m.getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity); };
    const menu = async (que) => { await toca('.pel-root .pm-btn'); await espera(quieto, 8000); await foto(que); const q = await ev(() => { const f = document.querySelector('.pm-botones'), L = document.querySelector('.pel-menu .pz-lista'), r = f?.getBoundingClientRect(); return f && { ve: !!r.width && r.bottom <= innerHeight, tx: f.innerText.replace(/\s+/g, ' '), cabe: L.scrollHeight <= L.clientHeight + 1 }; }); if (!q?.ve) M(`T4: en el menú del partido no está la fila de los botones (${JSON.stringify(q)})`); else if (!q.cabe) M('T4: el menú del partido no cabe'); return q?.tx || ''; };
    const a = await menu('4-menu'); if (!(eu ? /Erakutsi/i : /Enseñar/i).test(a)) M(`T4: escondidos, el menú no ofrece enseñarlos: «${a}»`); await toca('.pm-botones'); await entero('T4: después de «Enseñar los botones»'); await foto('5-vuelven'); if (await ev(() => { const Ma = window.__game.pelotaMatch; return Ma.paused || Ma.hud.menuEl.classList.contains('on'); })) M('T4: el partido se queda parado');
    const z = await menu('6-menu'); if (!(eu ? /Ezkutatu/i : /Esconder/i).test(z)) M(`T4: a la vista, el menú no ofrece esconderlos: «${z}»`); await toca('.pm-botones'); await limpio('T4: después de «Esconder los botones»'); await toca('.pel-root .pm-btn'); await t(400); await toca('.pm-botones'); await entero('T4: a la vista otra vez');
    D('menú del partido');
    // T5
    await ev(() => window.__mando.prueba(true)); await limpio('T5: con otro móvil de mando'); await foto('7-otro-movil'); if ((await ev(() => window.__sellos)) !== 1) M('T5: con otro móvil de mando, la pantalla que se ve en la tele se puede apagar');
    await p.touchscreen.tap(w / 2, h * 0.45); await t(200); await ev(() => window.__mando.prueba({ t: 'ej', x: 0.4, y: 0 })); await limpio('T5: tocado sin querer, y otra vez con el mando'); await ev(() => { window.__mando.prueba({ t: 'ej', x: 0, y: 0 }); window.__mando.prueba(false); }); await t(300); if (await ev(() => window.__sellos)) M('T5: sin el móvil de mando, la pantalla sigue sin poder apagarse');
    // T6
    await ev(() => { document.documentElement.classList.add('sin-botones'); }); await abre(); if (await ev(() => document.documentElement.classList.contains('sin-botones'))) M('T6: al volver a abrir el juego, los botones siguen escondidos');
    D('visto');
  } catch (e) { M(String(e.message || e).split('\n')[0].slice(0, 200)); await foto('fallo').catch(() => { }); } finally { await c.close(); }
}
await Promise.all([['tumbado', 844, 390, false, false], ['pie', 390, 844, true, true]].filter(x => !SOLO || x[0] === SOLO).map(x => caso(...x)));
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); process.exit(mal.length || errores.length ? 1 : 0);
