// Los TIRONES de los movimientos del pelotari nuevo (6 dic 2026; el autor: «necesito movimiento más orgánico y fluido»): en
// cada hueso, cuánto cambia de un fotograma al siguiente la velocidad de giro (grados por fotograma, la segunda diferencia del
// giro), con los movimientos tal como los deja el juego al cargar (tools/pelotari-posturas.html, __tirones). Saca, por
// movimiento, el peor (hueso e instante), el percentil 95 y la media. Con los golpes alisados (pelotaMoves.js, alisaTirones),
// ninguno pasa de 30. Para ver un hueso fotograma a fotograma, separando el giro sobre su eje: DETALLE=Clip:Hueso
// Uso: node tools/pelotari-tirones.mjs [regex de movimientos]   (servidor en 5173; URL=… si no; MODELO=… si no es pelotari_nuevo)
import { chromium } from 'playwright-core';
const re = process.argv[2] || 'Full$|^Ready$|^Run$|^Sprint$|^Walk$|^Lateral|^Estirada';
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 400, height: 500 } });
await p.goto(`${URL}/tools/pelotari-posturas.html?m=${process.env.MODELO || 'pelotari_nuevo'}`, { timeout: 300000 });
await p.waitForFunction(() => window.__listo, null, { timeout: 300000 });
if (process.env.DETALLE) { const [clip, hueso] = process.env.DETALLE.split(':'); const r = await p.evaluate(([c, h]) => window.__detalle(c, h), [clip, hueso]);
  console.log(clip, hueso, '(fotograma:eje/resto)', (r || []).map(x => `${x.f}:${x.eje}/${x.resto}`).join(' ')); }
else { const r = await p.evaluate((re) => window.__tirones(re), re);
  for (const x of r.sort((a, b) => b.peor.j - a.peor.j)) console.log(x.clip.padEnd(18), 'peor', String(x.peor.j).padStart(6), (x.peor.hueso || '').padEnd(22), 't', x.peor.t, ' p95', x.p95, ' media', x.media); }
await b.close();
