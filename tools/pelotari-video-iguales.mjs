// VÍDEO: LOS PELOTARIS NUEVOS, A LA VEZ QUE EL DE RIZOS (10 dic 2026). El autor: «comprueba que son exactamente igual, tanto en las piernas
// como en todos los gestos y movimientos». Cada pelotari en su página de posturas (tools/pelotari-posturas.html) con los movimientos del
// juego, todos en el mismo instante del mismo movimiento, uno al lado del otro y desde el mismo sitio; con el nombre del movimiento
// arriba y el de cada uno debajo. El mismo catálogo que el vídeo de movimientos del de rizos: moverse, esperar, los golpes —a velocidad
// real y a cámara lenta— y los gestos.
// Uso: [URL=http://127.0.0.1:5177] [MODELOS=pelotari_nuevo,pelotari_nuevo_chica1,pelotari_nuevo_chico1] [NOMBRES="El de rizos,La chica,El chico"]
//      [SOLO=regex de títulos] node tools/pelotari-video-iguales.mjs <carpeta>   → <carpeta>/f_00000.jpg… (y luego ffmpeg)
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'fs';
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5177').replace(/\/$/, '');
const MODELOS = (process.env.MODELOS || 'pelotari_nuevo,pelotari_nuevo_chica1,pelotari_nuevo_chico1').split(',');
const NOMBRES = (process.env.NOMBRES || 'El de rizos,La chica,El chico').split(',');
const SOLO = process.env.SOLO ? new RegExp(process.env.SOLO) : null;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pags = await Promise.all(MODELOS.map(async (m) => {
  const p = await b.newPage({ viewport: { width: 600, height: 720 } }); p.on('pageerror', (e) => console.log('ERR', m, e.message));
  await p.goto(`${URL}/tools/pelotari-posturas.html?m=${m}`, { timeout: 300000 }); await p.waitForFunction(() => window.__listo, null, { timeout: 300000 }); return p;
}));
// (el cuadro lo compone la primera página: su foto y las de los demás, con los rótulos)
await pags[0].evaluate((n) => {
  const C = document.createElement('canvas'); C.width = 1280; C.height = 720; const x = C.getContext('2d');
  const carga = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
  window.__compon = async (fotos, tit, sub, sec) => {
    const im = await Promise.all(fotos.map(carga)); x.fillStyle = '#151a22'; x.fillRect(0, 0, 1280, 720);
    const w = 1280 / im.length, h = w * 700 / 560, y = 92;
    im.forEach((i, k) => { x.drawImage(i, 0, 0, 560, 700, k * w + (w - Math.min(w, 560 * (600 / 700))) / 2, y, Math.min(w, 560 * (600 / 700)), Math.min(h, 600)); });
    x.fillStyle = '#7d8aa0'; x.font = '600 15px DejaVu Sans, sans-serif'; x.fillText(sec.toUpperCase(), 24, 30);
    x.fillStyle = '#ffffff'; x.font = 'bold 32px DejaVu Sans, sans-serif'; x.fillText(tit, 24, 68);
    if (sub) { const ww = x.measureText(tit).width; x.font = '18px DejaVu Sans, sans-serif'; x.fillStyle = '#f2c14e'; x.fillText(sub, 24 + ww + 18, 66); }
    x.font = 'bold 20px DejaVu Sans, sans-serif'; x.fillStyle = '#ffffff'; x.textAlign = 'center';
    n.forEach((t, k) => x.fillText(t, k * w + w / 2, 708)); x.textAlign = 'left';
    return C.toDataURL('image/jpeg', 0.86);
  };
}, NOMBRES);
const dur = Object.fromEntries((await pags[0].evaluate(() => window.__clips())).map((s) => { const i = s.lastIndexOf(':'); return [s.slice(0, i), +s.slice(i + 1)]; }));
// [sección, título, clip, segundos en pantalla, velocidad, en bucle, nota]
const L = [];
for (const [t, c, s] of [['Andar', 'Walk', 2.3], ['Correr', 'Run', 2], ['Esprintar', 'Sprint', 1.7], ['Paso lateral a la derecha', 'LateralR', 1.9], ['Paso lateral a la izquierda', 'LateralL', 1.9]]) L.push(['Moverse', t, c, s, 1, true]);
L.push(['Esperar', 'En guardia, esperando la pelota', 'Ready', 2.4, 1, true]); L.push(['Esperar', 'De pie, quieto', 'Idle', 2.6, 1, true]);
const golpes = [['Derecha', 'HitFull'], ['Izquierda', 'HitLFull'], ['Sotamano de derecha', 'LowFull'], ['Sotamano de izquierda', 'LowLFull'], ['Golpe alto', 'HighFull'], ['Golpe alto de izquierda', 'HighLFull'],
  ['Gancho de izquierda', 'GanchoLFull'], ['Volea de derecha', 'VoleaFull'], ['Volea de izquierda', 'VoleaLFull'], ['Dejada', 'DejadaBajaFull'], ['Bote pronto', 'BoteProntoFull'], ['Besagain', 'BesagainFull'], ['Cortada', 'CortadaFull'], ['Saque', 'SaqueGFull']];
for (const [t, c] of golpes) if (dur[c]) { L.push(['Golpes', t, c, dur[c], 1, false, 'velocidad real']); L.push(['Golpes', t, c, dur[c] * 2, 0.5, false, 'a cámara lenta (½)']); }
if (dur.EstiradaR) L.push(['Golpes', 'Estirada (se lanza a por la pelota)', 'EstiradaR', dur.EstiradaR, 1, false]);
for (const [t, c] of [['Celebra el tanto', 'Celebrate'], ['Celebra con salto', 'Celebrate2'], ['Gana el partido', 'Victoria'], ['Pierde el tanto', 'Sad'], ['Pierde el tanto (otra)', 'Sad2'], ['Saluda', 'Wave'],
  ['Se sopla las manos', 'Sopla'], ['Se seca el sudor', 'Seca'], ['Se aprieta los tacos', 'Tacos'], ['Recoge la pelota', 'Pick'], ['Habla', 'Talk']]) if (dur[c]) L.push(['Gestos', t, c, dur[c], 1, false]);
let k = 0;
for (const [sec, tit, clip, seg, vel, bucle, sub] of L) {
  if (SOLO && !SOLO.test(tit)) continue;
  const n = Math.round(seg * 30), d = dur[clip], ts = [];
  for (let i = 0; i < n; i++) { const t = i / 30 * vel; ts.push(bucle ? t % d : Math.min(t, d - 1e-3)); }
  if (!bucle) for (let i = 0; i < 9; i++) ts.push(d - 1e-3);
  for (const t of ts) {
    const fotos = await Promise.all(pags.map((p) => p.evaluate(([c, t]) => window.__postura({ clip: c, t, vistas: ['frente'] }).fotos?.frente, [clip, t])));
    if (fotos.some((f) => !f)) { console.log('falta', clip); break; }
    const u = await pags[0].evaluate(([f, a, s, sc]) => window.__compon(f, a, s, sc), [fotos, tit, sub || '', sec]);
    writeFileSync(`${OUT}/f_${String(k++).padStart(5, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  }
  console.log(k, tit, sub || '');
}
console.log('listo', k);
await b.close();
