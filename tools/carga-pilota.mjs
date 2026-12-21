// LO QUE TARDA HERRI PILOTA EN CARGAR, COMO EN UN IPHONE (21 dic 2026; el autor: «Podemos optimizar la velocidad del juego?»). Con la web
// compilada (docs/ servida en el 5190) y un iPhone emulado (844×390), mide por fases lo que se descarga y lo que tarda:
//  1. la portada (hasta que se ve la imagen y el botón «Jugar» está listo para entrar);
//  2. del «Jugar» al menú;
//  3. del «Partido libre» al primer fotograma del partido (panel, chapa… pulsados en cuanto salen).
// En cada fase: segundos, MB descargados (lo que pesa por la red) y los archivos más grandes. Con RED=4g se frena la red como un 4G normal
// (20 Mbit/s y 60 ms): así se ve lo que espera de verdad alguien con el móvil.
// Uso: node tools/carga-pilota.mjs   (URL=http://127.0.0.1:5190; RED=4g; MAS=n enseña n archivos por fase; LINEA=1, en el orden en que
//      llegan, con el segundo en que acaba cada uno: así se ve qué espera el menú)
import { chromium } from 'playwright-core';
const URL = (process.env.URL || 'http://127.0.0.1:5190').replace(/\/$/, ''), RED = process.env.RED || '', MAS = +(process.env.MAS || 0);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
const p = await ctx.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); });
const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
if (RED === '4g') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 });
let fase = null; const F = new Map(), url = new Map();
cdp.on('Network.requestWillBeSent', e => url.set(e.requestId, e.request.url));
cdp.on('Network.loadingFinished', e => { if (!fase) return; const u = (url.get(e.requestId) || '').replace(/^.*\//, '').replace(/\?.*$/, ''); const f = F.get(fase); f.bytes += e.encodedDataLength; f.n++; f.L.push([e.encodedDataLength, u, (Date.now() - f.t0) / 1000]); });
const empieza = (n) => { fase = n; F.set(n, { t0: Date.now(), bytes: 0, n: 0, L: [] }); };
const acaba = (n) => { F.get(n).t = (Date.now() - F.get(n).t0) / 1000; };
// 1) portada
empieza('portada');
await p.goto(URL + '/herri-pilota/', { timeout: 600000, waitUntil: 'commit' });
await p.waitForFunction(() => { const i = document.querySelector('.hp-fondo'), j = document.querySelector('.hp-jugar'); return i && i.complete && i.naturalWidth > 0 && j; }, null, { timeout: 600000, polling: 50 });
acaba('portada');
// 2) Jugar → menú (se pulsa nada más verse la portada, como haría alguien con prisa)
empieza('Jugar → menú');
await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForFunction(() => { const m = document.querySelector('.pm-pant'); return m && m.getClientRects().length > 0; }, null, { timeout: 600000, polling: 50 });
acaba('Jugar → menú');
await p.waitForTimeout(4000);   // (lo que se baja solo mientras se mira el menú no cuenta para el partido)
// 3) Partido libre → primer fotograma del partido
empieza('Partido libre → partido');
await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(200);
await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
let espera = 0;
for (let i = 0; i < 2400; i++) {
  const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J';
    for (const s of ['[data-pel-go]', '.lg-root:not(.out) .c3-jugar', '[data-a=ok]', '[data-mat-go]']) { const x = q(s); if (x && x.getClientRects().length) { x.click(); return 'c'; } } return ''; });
  if (e === 'J') break; await p.waitForTimeout(100); espera += 0.1;
}
await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
acaba('Partido libre → partido'); fase = null;
for (const [n, f] of F) {
  console.log(`${n.padEnd(26)} ${f.t.toFixed(1).padStart(6)} s · ${(f.bytes / 1048576).toFixed(1).padStart(6)} MB en ${f.n} archivos`);
  if (!process.env.LINEA) f.L.sort((x, y) => y[0] - x[0]); for (const [s, u, t] of f.L.slice(0, MAS || 8)) console.log(`      ${(s / 1048576).toFixed(2).padStart(6)} MB  ${t.toFixed(1).padStart(5)} s  ${u}`);
}
console.log(errs.length ? 'errores: ' + [...new Set(errs)].slice(0, 5).join(' | ') : 'sin errores');
await b.close();
