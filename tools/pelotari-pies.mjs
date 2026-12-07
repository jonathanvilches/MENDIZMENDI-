// Los PIES de los movimientos del pelotari nuevo (7 dic 2026; el autor: «el movimiento de los pies también es importante»):
// por movimiento, lo peor de cada cosa —con el pie (L/R) y el instante—: lo que se mete en el suelo (cm), lo que se dobla el
// tobillo hacia arriba y hacia abajo respecto a la espera (grados), lo que se doblan los dedos y lo que resbala el pie plano
// de un fotograma al siguiente (cm a 30 f/s). Con los movimientos como los deja el juego al cargar (pelotari-posturas.html,
// __pies). Uso: node tools/pelotari-pies.mjs [regex]   (servidor en 5173; URL=… si no; MODELO=… si no es pelotari_nuevo)
import { chromium } from 'playwright-core';
const re = process.argv[2] || 'Full$';
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 400, height: 500 } });
await p.goto(`${URL}/tools/pelotari-posturas.html?m=${process.env.MODELO || 'pelotari_nuevo'}`, { timeout: 300000 });
await p.waitForFunction(() => window.__listo, null, { timeout: 300000 });
const r = await p.evaluate((re) => window.__pies(re), re);
console.log('espera: tobillo', r.ref.tobL, r.ref.tobR, ' dedos', r.ref.dedL);
const f = (x) => `${String(x[0]).padStart(5)}${x[1] ? ' ' + x[1] + '@' + x[2] : '      '}`;
console.log('movimiento'.padEnd(20), 'suelo cm'.padEnd(13), 'tob arriba'.padEnd(13), 'tob abajo'.padEnd(13), 'dedos'.padEnd(13), 'resbala cm');
for (const x of r.out) console.log(x.clip.padEnd(20), f(x.dentro).padEnd(13), f(x.tobArriba).padEnd(13), f(x.tobAbajo).padEnd(13), f(x.dedos).padEnd(13), f(x.resbala));
await b.close();
