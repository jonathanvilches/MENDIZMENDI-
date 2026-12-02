// Fotografía al pelotari nuevo en posturas o instantes de golpe (tools/pelotari-posturas.html) y dice dónde quedan
// hombros, codos y manos. Para ajustar las posturas de pelotaMoves.js sin cargar un partido.
// Uso: node tools/pelotari-posturas.mjs <lista.json> <carpeta>   (servidor en 5173; URL=… si no)
//   lista.json: [{ "nombre": "armado", "pose": "Saque", "cambios": { "Rm": [-0.3, 0.9, -0.4] } }, { "nombre": "golpe", "clip": "Hit", "t": 0.1 }]
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const [,, LISTA, OUT = '/tmp/posturas'] = process.argv; mkdirSync(OUT, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, ''), lista = JSON.parse(readFileSync(LISTA, 'utf8'));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 600, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(`${URL}/tools/pelotari-posturas.html?m=${process.env.MODELO || 'pelotari_nuevo'}${process.env.SIN ? '&sin=1' : ''}${process.env.SINMECA ? '&sinmeca=1' : ''}${process.env.LIM ? '&lim=' + process.env.LIM : ''}${process.env.KF ? '&kf=' + process.env.KF : ''}`, { timeout: 300000 });
await p.waitForFunction(() => window.__listo, null, { timeout: 300000 });
if (process.env.CLIPS) console.log((await p.evaluate(() => window.__clips())).join(' '));
for (const o of lista) {
  const r = await p.evaluate((o) => (o.R || o.L ? window.__ajusta(o) : window.__postura(o)), o);
  if (r.error) { console.log(o.nombre, r.error); continue; }
  for (const [v, u] of Object.entries(r.fotos)) writeFileSync(`${OUT}/${o.nombre}-${v}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(o.nombre, JSON.stringify(r.medidas), r.cambios ? 'cambios ' + JSON.stringify({ Rm: r.cambios.Rm, Lm: r.cambios.Lm }) : '');
}
if (errs.length) console.log('errores:', errs.slice(0, 4));
await b.close();
