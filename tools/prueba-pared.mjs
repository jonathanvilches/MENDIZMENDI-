// LA PARED DE REBOTE, ENTERA O FUERA (29 dic 2026; el autor: «Cada vez que la cámara pasa por la pared de rebote, parpadea, se transparenta. Esto hay que corregirlo para que
// no esté todo el rato parpadeando»). Un rato de partido, imagen a imagen, con la cámara de verdad:
//  · R1 la pared nunca se ve a medias: ni transparente ni a medio irse;
//  · R2 con la cámara dentro de la cancha —el primer plano del rival, los planos entre tantos—, la pared está;
//  · R3 con la cámara detrás de ella, no tapa la cancha;
//  · R4 al quitarla o ponerla no cambia nada más: su sombra se queda siempre.
// Con el juego de antes (publicación 244), 145 imágenes a medias en cuatro minutos y el paisaje a la vista detrás del rival.
// Uso: node tools/prueba-pared.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada)   SEG=100 (segundos de partido). Acaba con «mal []» y «errores []».
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs';
const OUT = process.argv[2] || '/tmp/prueba-pared', BASE = process.env.URL || 'http://127.0.0.1:5190', PAG = BASE + (/:5190/.test(BASE) ? '/herri-pilota/?q=low' : '/?app=pilota&q=low'), t0 = Date.now(); mkdirSync(OUT, { recursive: true });
const mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(() => { for (const [k, v] of Object.entries({ lang: 'es', 'mando-noofrecer': '1', comentarios: 'no', 'pelota-repe': '0' })) localStorage.setItem('herripilota-' + k, v); });
try {
  await p.goto(PAG, { timeout: 90000 }); await p.waitForSelector('.hp-jugar', { timeout: 90000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 90000 }); await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('.hp-jugar').click()); await p.waitForSelector('.pm-pant', { timeout: 90000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.pm-pant [data-a=libre]').click());
  await p.waitForFunction(() => { const q = (s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).pop(); if (window.__game?.pelotaMatch?.game) return true; (q('[data-pel-go]') || q('.lg-root:not(.out) .c3-jugar') || q('.lg-root:not(.out) [data-a=play]') || q('[data-a=ok]'))?.click(); return false; }, null, { timeout: 100000, polling: 500 });
  const salida = await p.evaluate(() => { const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game; rt.active = false; for (let i = 0; i < 1800; i++) { for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e) { e.click(); break; } } if (/^serve|rally/.test(g.phase) && !Ma.cere) return true; rt.step(1 / 30, G, rt.input); } return false; });
  if (!salida) throw new Error('no se llega al saque');
  const r = await p.evaluate(async (SEG) => {
    const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, C = Ma.court, V = Ma.cam.position.constructor, P = C.rebMeshes[0], Z = P.position.z - 0.2, eje = C.group.localToWorld(new V(0, 0, 1)).sub(C.group.localToWorld(new V())), d = new V();
    g.autoplay = true; g.target = 99; const R = { n: 0, medias: 0, falta: 0, tapa: 0, sombra: 0, detras: 0, cortes: 0, ej: {} }; let antes = null; const apunta = (k, lc) => { R[k]++; if (!R.ej[k]) R.ej[k] = `${g.phase} a z ${lc.z.toFixed(1)}, y ${lc.y.toFixed(1)}`; };
    // (da sombra: ella o la pieza que la da por ella)
    const som = () => { let s = false; C.group.traverse(o => { if (o.isMesh && o.castShadow && o.visible && /^rebote/.test(o.name)) s = true; }); return s; };
    for (let i = 0; i < SEG * 30; i++) {
      if (Ma.hud?.panelEl) Ma.hud.closePanel(); rt.step(1 / 30, G, rt.input); if (i % 300 === 299) await new Promise(q => setTimeout(q)); if (Ma.replay) continue; R.n++;
      const lc = C.group.worldToLocal(Ma.cam.position.clone()), det = lc.z > Z; Ma.cam.getWorldDirection(d); const alFrontis = d.dot(eje) < 0, enVista = det === alFrontis, m = [].concat(P.material).filter(x => !(x.opacity === 0.16)), op = P.visible ? Math.min(1, ...m.map(x => (x.transparent ? x.opacity : 1))) : 0;
      if (det) R.detras++; if (antes != null && det !== antes) R.cortes++; antes = det; if (!enVista) continue;
      if (op > 0.01 && op < 0.99) apunta('medias', lc); else if (!det && op < 0.01) apunta('falta', lc); else if (det && op > 0.01) apunta('tapa', lc);
      if (!som()) apunta('sombra', lc);
    }
    return R; }, +(process.env.SEG || 100));
  console.log(JSON.stringify(r));
  if (r.n < 1000 || r.detras < 60 || r.cortes < 4) M(`la prueba no ha visto a la cámara pasar por la pared: ${JSON.stringify(r)}`);
  if (r.medias) M(`R1 la pared de rebote, a medias en ${r.medias} imágenes (${r.ej.medias})`); if (r.falta) M(`R2 la cámara mira a la pared y no está, en ${r.falta} imágenes (${r.ej.falta})`); if (r.tapa) M(`R3 la pared tapa la cancha en ${r.tapa} imágenes (${r.ej.tapa})`); if (r.sombra) M(`R4 sin la sombra de la pared en ${r.sombra} imágenes (${r.ej.sombra})`);
  await p.evaluate(() => { window.__rt.active = true; }); await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/partido.jpg`, type: 'jpeg', quality: 75 });
} catch (e) { M('se ha parado: ' + String(e.message || e).slice(0, 200)); }
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores), 'tiempo', Math.round((Date.now() - t0) / 1000), 's'); process.exit(mal.length || errores.length ? 1 : 0);
