// «PELOTA EN CASA», CON LA CÁMARA (28 dic 2026, la auditoría; el autor: «auditar todo, imaginándote que saliera este juego online para que todo funcionara
// perfectamente»). Con la web compilada en el 5190, desde la portada y tocando de verdad, en el móvil tumbado (844 × 390) y en el ordenador (1280 × 720):
//  K1 · SIN PERMISO PARA LA CÁMARA —o sin cámara—, el partido pasa a ser uno como los demás: lo dice, la pantalla de «ponte delante» se quita sola, y se juega: en el
//       móvil, la palanca y los botones a la vista, y arrastrando la palanca el pelotari se mueve; en el ordenador, con las flechas. Antes decía «juega con los botones»
//       y la palanca seguía escondida: en el móvil no había forma de moverse;
//  K2 · CON CÁMARA pero sin que se vea a nadie, la pantalla de «ponte delante» lleva «Empezar ya», y tocándolo se empieza;
//  K3 · AL SALIR DEL PARTIDO, LA CÁMARA SE APAGA: ninguna pista queda encendida;
//  K4 · ANTES DE JUGAR, «¡A jugar!» está a la vista sin arrastrar la pantalla, aunque haya que explicar cómo se juega con la cámara.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (sin compilar) · FOTOS=carpeta · SOLO=movil|ordenador
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = (t) => { mal.push(t); console.log('  MAL', t); };
async function caso(nom, vw, vh, tactil, conCam) {
  const que = `${nom}, ${conCam ? 'con cámara y nadie delante' : 'sin permiso para la cámara'}`, ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: tactil, isMobile: tactil, locale: 'es-ES' }), p = await ctx.newPage();
  p.on('pageerror', e => { const t = `${que}: ${String(e.message || e).slice(0, 260)}`; if (!errores.includes(t)) errores.push(t); });
  // (la cámara, de mentira: o no da permiso, o da una imagen lisa sin nadie. __calibra: la pantalla de «ponte delante», que en las pruebas no sale)
  await p.addInitScript((conCam) => { localStorage.setItem('herripilota-mando-noofrecer', '1'); window.__calibra = true; window.__pistas = []; const md = navigator.mediaDevices || {}; if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: md });
    md.getUserMedia = async () => { window.__pedida = (window.__pedida || 0) + 1; if (!conCam) throw new DOMException('Permission denied', 'NotAllowedError'); const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d'); let n = 0; setInterval(() => { x.fillStyle = `rgb(60,70,${80 + (n++ % 9)})`; x.fillRect(0, 0, 640, 480); }, 60); const s = c.captureStream(15); window.__pistas.push(...s.getTracks()); return s; }; }, conCam);
  const foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/camara-${nom}-${conCam ? 'nadie' : 'sin'}-${n}.png` }); };
  const toca = async (sel) => { const c = await p.evaluate(async (sel) => { const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).at(-1); if (!e) return null; let q = e.getBoundingClientRect(); if (q.left < 0 || q.right > innerWidth || q.bottom > innerHeight) { e.scrollIntoView({ block: 'nearest', inline: 'center' }); await new Promise(r => setTimeout(r, 500)); q = e.getBoundingClientRect(); } return [q.left + q.width / 2, q.top + q.height / 2]; }, sel); if (!c) return false; if (tactil) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); return true; };
  const espera = async (f, ms, a = null) => { try { await p.waitForFunction(f, a, { timeout: ms, polling: 200 }); return true; } catch (e) { return false; } };
  try {
    await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(2200); await toca('.hp-jugar');
    if (!(await espera(() => !!document.querySelector('.pm-pant [data-a=camara]') && !document.querySelector('#hp-inicio'), 90000))) return M(`K1 ${que}: «Pelota en casa» no está en el menú`);
    await p.waitForTimeout(1500); await toca('.pm-pant [data-a=camara]');
    if (!(await espera(() => !!document.querySelector('.lg-root:not(.out) [data-a=ok]'), 60000))) return M(`K1 ${que}: «Pelota en casa» no abre la elección de pelotari`);
    await p.waitForTimeout(1500); await toca('.lg-root:not(.out) [data-a=ok]');
    if (!(await espera(() => !!window.__game?.pelotaMatch && !!document.querySelector('.pel-go:not(.alt)'), 300000))) return M(`K1 ${que}: no llega a la pantalla de antes de jugar`);
    await p.waitForTimeout(1500); await foto('1-antes');
    // (el botón de jugar, a la vista sin tener que arrastrar: la explicación de la cámara lo empujaba fuera de la pantalla en el móvil)
    // (se mide cuando la ventana ha acabado de entrar: entra subiendo, y con la máquina cargada, a los 1500 ms aún le quedaban unos píxeles)
    await espera(() => { const e = [...document.querySelectorAll('.pel-go:not(.alt)')].find(x => x.getClientRects().length), y = e?.getBoundingClientRect().top; const quieto = y != null && y === window.__yBoton; window.__yBoton = y; window.__quieto = quieto ? (window.__quieto || 0) + 1 : 0; return window.__quieto >= 4; }, 30000);
    { const d = await p.evaluate(() => { const e = [...document.querySelectorAll('.pel-go:not(.alt)')].find(x => x.getClientRects().length), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 1, r.top + r.height / 2)); return { fuera: Math.round(r.bottom - innerHeight), tapado: !(t && (e.contains(t) || t.contains(e))) }; }); if (d.fuera > 0 || d.tapado) M(`K4 ${que}: antes de jugar, «¡A jugar!» no está a la vista (${d.fuera > 0 ? `${d.fuera} px por debajo de la pantalla` : 'tapado'})`); }
    await toca('.pel-go:not(.alt)');
    if (!(await espera(() => window.__pedida > 0, 60000))) return M(`K1 ${que}: al pulsar «Jugar» no se pide la cámara`);
    if (conCam) {
      if (!(await espera(() => !!document.querySelector('.pel-cal .pel-cal-ya')?.getClientRects().length, 20000))) M(`K2 ${que}: no sale la pantalla de «ponte delante» con «Empezar ya»`);
      await p.waitForTimeout(1500); await foto('2-ponte'); await toca('.pel-cal .pel-cal-ya');
      if (!(await espera(() => !document.querySelector('.pel-cal') && !!window.__game.pelotaMatch.game && !document.querySelector('.pel-go:not(.alt)'), 30000))) M(`K2 ${que}: «Empezar ya» no empieza el partido`);
      if (!(await p.evaluate(() => window.__pistas.some(t => t.readyState === 'live')))) M(`K2 ${que}: la cámara no está encendida jugando`);
    } else {
      // (el aviso, visto de verdad y sin tapar los botones de arriba: se mira en cada imagen desde aquí, que dura unos segundos)
      const aviso = await espera(() => { const e = [...document.querySelectorAll('.pcam-msg')].find(x => /cámara/i.test(x.textContent)); if (!e) return false; const r = e.getBoundingClientRect(), o = +getComputedStyle(e.closest('.pcam')).opacity, m = document.querySelector('.pm-btn')?.getBoundingClientRect(); window.__avisoCam = { w: Math.round(r.width), y: Math.round(r.top), o, clase: e.closest('.pcam').className, tapa: !!m && r.width > 0 && r.top < m.bottom && r.left < m.right }; return r.width > 40 && o > 0.5 && !window.__avisoCam.tapa; }, 20000);
      if (!aviso) M(`K1 ${que}: no se ve el aviso de que se juega sin cámara (${JSON.stringify(await p.evaluate(() => window.__avisoCam || null))})`); await foto('2b-aviso');
      if (!(await espera(() => !document.querySelector('.pel-cal'), 15000))) M(`K1 ${que}: la pantalla de «ponte delante» no se quita sola`);
      await p.waitForTimeout(800); await foto('2-aviso');
      if (!(await espera(() => { const g = window.__game?.pelotaMatch?.game; return !!g && ['serveWait', 'servePrep', 'rally'].includes(g.phase) && !document.querySelector('.pel-go:not(.alt)'); }, 120000))) M(`K1 ${que}: el partido no empieza`);
      await foto('3-partido');
      const v = await p.evaluate(() => { const ve = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 20 && r.height > 20 && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.1; }; return { palanca: ve('.pel-stick'), botones: ve('.pel-btns'), casa: !!document.querySelector('.pel-root.con-camara') }; });
      if (v.casa) M(`K1 ${que}: el partido sigue como si la cámara te viera`); if (tactil && !v.palanca) M(`K1 ${que}: la palanca no está a la vista`); if (!v.botones && tactil) M(`K1 ${que}: los botones de los golpes no están a la vista`);
      // (moverse: con el dedo en la palanca o con la flecha, y unos pasos del juego dados aquí, que el ordenador de la prueba va lento)
      const donde = () => p.evaluate(() => { const y = window.__game.pelotaMatch.game.players.you; return [y.x, y.z]; });
      const pasos = (n) => p.evaluate((n) => { const rt = window.__rt, G = window.__game; for (let i = 0; i < n; i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); } }, n);
      // (con la pelota en juego: en el saque, cada uno está en su sitio)
      const enJuego = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; Ma.cere = null; g.autoplay = true; for (let i = 0; i < 1800 && g.phase !== 'rally'; i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); } g.autoplay = false; return g.phase === 'rally'; }); if (!enJuego) M(`K1 ${que}: no se llega al peloteo`);
      const a = await donde(); let c = null;
      if (tactil) { c = await p.evaluate(() => { const r = document.querySelector('.pel-stick')?.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2, r.width] : [110, innerHeight - 100, 110]; }); const cdp = await ctx.newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c[0] + c[2] * 0.45, y: c[1] }] }); await pasos(50); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await p.keyboard.down('ArrowRight'); await pasos(50); await p.keyboard.up('ArrowRight'); }
      const z = await donde(), d = Math.hypot(z[0] - a[0], z[1] - a[1]); console.log(`  ${que}: el pelotari se ha movido ${d.toFixed(1)} m`); if (!(d > 0.5)) M(`K1 ${que}: moviendo ${tactil ? 'la palanca' : 'la flecha'} el pelotari no se mueve (${d.toFixed(2)} m)`);
    }
    // K3: salir, por el menú del partido, como cualquiera
    for (const x of ['.pm-btn', '.pm-salir', '[data-pel-yes]']) { await p.waitForTimeout(500); if (!(await p.evaluate((x) => { const e = [...document.querySelectorAll(x)].find(q => q.getClientRects().length); e?.click(); return !!e; }, x))) M(`K3 ${que}: para salir, «${x}» no está a la vista`); }
    if (!(await espera(() => !window.__game?.pelotaMatch, 60000))) M(`K3 ${que}: el partido no se cierra al salir`);
    const viva = await p.evaluate(() => window.__pistas.filter(t => t.readyState === 'live').length); if (viva) M(`K3 ${que}: al salir del partido la cámara sigue encendida`);
    console.log(`  ${que}: hecho`);
  } catch (e) { M(`${que}: ${String(e.message || e).split('\n')[0].slice(0, 200)}`); } finally { await ctx.close(); }
}
const L = [['movil', 844, 390, true, false], ['ordenador', 1280, 720, false, false], ['movil', 844, 390, true, true]].filter(c => !process.env.SOLO || c[0] === process.env.SOLO);
for (let i = 0; i < L.length; i += 2) await Promise.all(L.slice(i, i + 2).map(c => caso(...c)));
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(mal.length || errores.length ? 1 : 0);
