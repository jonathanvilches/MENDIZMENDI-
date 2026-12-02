// Un PARTIDO de verdad con el pelotari nuevo (el autor, 2 dic 2026: «quiero vídeo de un partido»): partido libre mano a
// mano con «?nuevos=1», los dos con la cabeza del juego (piloto automático para ti), avanzado a mano a 30 imágenes por
// segundo y cada imagen con la cámara del juego y todo lo que se ve encima (marcador, rótulos). Guarda un JPEG por imagen
// y al final dice los tantos que ha habido.
// Uso: node tools/pelotari-nuevo-partido.mjs [carpeta] [ancho] [alto] [segundos] [pueblo]   (URL=… si no es el 5173)
//      CLASICO=1: con los pelotaris de siempre
import { chromium } from 'playwright-core';
import { mkdirSync } from 'fs';
const [,, out = '/tmp/partido', W = '1280', H = '720', SEG = '40', town = 'pamplona'] = process.argv; mkdirSync(out, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const movil = +W < 1000;
const p = await b.newPage({ viewport: { width: +W, height: +H }, ...(movil ? { isMobile: true, hasTouch: true } : {}) }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Iñigo', seen: { heroBenat: true, dog: true } })); });
await p.goto(`${URL}/?town=${town}&q=low&weather=clear&skipintro=1&t=12${process.env.CLASICO ? '' : '&nuevos=1'}`, { timeout: 300000 });
await p.waitForFunction(() => window.__game && window.__game.mode === 'play', null, { timeout: 600000 });
await p.evaluate(() => { const G = window.__game; G.fronton.play(G, G.pelotari || G.missions.find(M => M.type === 'pelota')?.host, { target: 22 }); });
await p.waitForSelector('.pel-panel [data-pel-go]', { timeout: 240000 }); await p.evaluate(() => document.querySelector('.pel-panel [data-pel-go]').click());
await p.waitForFunction(() => window.__game.pelotaMatch?.game, null, { timeout: 240000 });
await p.waitForTimeout(4000);
// (sin la llegada en dron ni el sorteo: empieza el partido, sacas tú y juegas solo)
await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); g.autoplay = true; g.server = 'you'; g.toServe(); window.__rt.active = false; });
const N = Math.round(+SEG * 30); let k = 0; const fases = [];
for (; k < N; k++) {
  const f = await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game, rt = window.__rt; if (!m.active) return null; m.update(1 / 30); rt.renderer.render(rt.scene, rt.camera); return `${g.phase} ${g.score?.you ?? ''}-${g.score?.rival ?? ''}`; });
  if (!f) break; fases.push(f);
  await p.screenshot({ path: `${out}/f_${String(k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 });
}
const resumen = []; let ult = ''; fases.forEach((f, i) => { if (f !== ult) { resumen.push(`${i}:${f}`); ult = f; } });
console.log('imágenes', k, '·', resumen.join(' | '), errs.length ? errs.slice(0, 3) : 'sin errores');
await b.close();
