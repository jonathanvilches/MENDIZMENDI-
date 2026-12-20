// EL REY DE LA PISTA, DE PRINCIPIO AL PRIMER CAMBIO DE RIVAL (ERRORES-FIJOS.md, R1 y R2). Con la web compilada servida (puerto 5190) o
// URL=…: entra en «El rey de la pista» como lo vería el autor —con la salida antes del partido: window.__vs—, y mira:
//  R1 · los jueces, en sus sillas de la contracancha cuando empieza el juego (el autor, 20 dic 2026, noche: «se quedan los jueces también
//       por medio»: el rey no tiene sorteo de la chapa, que es lo que arranca la salida en fila, y se quedaban en la fila, en la cancha);
//  R2 · ganas un tanto, entra otro rival y, en el pase antes del saque, la pelota va en la palma del nuevo y su brazo hace el balanceo
//       (el autor: «el paso de pelota para sacar no está bien»: se usaban los huesos del que había salido; la pelota flotaba hasta a 5 m).
// node tools/prueba-rey.mjs [carpeta de fotos]   ·   VIEJO=1: con el código de antes, para ver que la prueba lo caza
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190/herri-pilota/', OUT = process.argv[2] || '/tmp/prueba-rey', VIEJO = !!process.env.VIEJO;
mkdirSync(OUT, { recursive: true });
const t0 = Date.now(), mal = [], errores = [];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 } });
p.on('pageerror', e => errores.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|404|net::|AudioContext|WebGL|GL Driver/i.test(m.text())) errores.push(m.text().slice(0, 200)); });
await p.addInitScript((V) => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '0');
  window.__vs = true; window.__reyLento = true; if (V) { window.__huesosViejos = true; window.__reyFilaVieja = true; } }, VIEJO);
const u = URL.includes('?') ? URL : URL + (URL.includes('herri-pilota') ? '' : '?app=pilota');
await p.goto(u, { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar').click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500);
await p.evaluate(() => { document.querySelector('.pm-pant [data-tab=jugar]')?.click(); setTimeout(() => document.querySelector('[data-a=rey]')?.click(), 600); });
// (hasta que se juega: el panel, la salida…)
await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '.pel-toss-go', '.pel-sale-skip']) if (q(s)) { q(s).click(); break; }
  const M = window.__game?.pelotaMatch, g = M?.game; if (!g) return false; g.autoplay = true; return /^serve|rally/.test(g.phase) && M.active && !M.flying; }, null, { timeout: 900000, polling: 250 });
// R1: los jueces, fuera de la cancha (más allá de la línea de la contracancha), no en medio
const R1 = await p.evaluate(() => { const M = window.__game.pelotaMatch, G = window.__game, T = window.__THREE, grp = M.court.group, W2 = 5;
  return (G.pelotaJueces || []).map(j => { const v = grp.worldToLocal(new T.Vector3(j.pos.x, 0, j.pos.z)); return { x: +v.x.toFixed(2), z: +v.z.toFixed(2) }; }).map(v => ({ ...v, dentro: v.x < W2 + 0.3 })); });
await p.screenshot({ path: `${OUT}/r1-jueces.jpg`, type: 'jpeg', quality: 70 });
console.log('R1 jueces', JSON.stringify(R1));
if (!R1.length) mal.push('R1: no hay jueces'); for (const j of R1) if (j.dentro) mal.push(`R1: un juez se queda en la cancha (x ${j.x}, z ${j.z})`);
// R2: un tanto para ti, por el motor (como uno de verdad), y el pase del rival nuevo
await p.waitForFunction(() => window.__game.pelotaMatch.game.phase === 'rally', null, { timeout: 900000, polling: 250 });
const nombre0 = await p.evaluate(() => { const M = window.__game.pelotaMatch, g = M.game, up = g.update; g.update = function (dt, inp) { const r = up.call(this, dt, inp); if (window.__forzar) { const x = window.__forzar; window.__forzar = null; this.point(x, 'bote'); return this.events; } return r; }; window.__forzar = 'you'; return M.names.rival; });
await p.waitForFunction((n0) => { const M = window.__game.pelotaMatch; return M.names.rival !== n0 && M.game.phase === 'serveWait' && !M.rotando; }, nombre0, { timeout: 900000, polling: 300 }).catch(() => mal.push('R2: no entra otro rival tras ganar el tanto'));
const R2 = await p.evaluate(() => { const M = window.__game.pelotaMatch, T = window.__THREE; window.__rt.active = false;
  const R = M.o.rival.rig.char.root; let mano = null; R.traverse(o => { if (!mano && o.isBone && /RightHand$/.test(o.name)) mano = o; });
  const out = { nombre: M.names.rival, f: {} }, v = new T.Vector3(), bw = new T.Vector3();
  for (let i = 0; i < 900; i++) { window.__rt.step(1 / 30, window.__game, window.__rt.input || window.__game.input); const RP = M.ritoInfo?.(); if (!RP) { if (M.game.phase !== 'serveWait') break; continue; }
    if (RP.quien !== 'rival') continue; const f = RP.r.fase; if (f === 'recibido') break; if (f !== 'lleva' && f !== 'balancea') continue;
    mano.getWorldPosition(v); M.court.ball.getWorldPosition(bw); const F = out.f[f] ||= { n: 0, max: 0, ys: [] }; F.n++; F.max = Math.max(F.max, v.distanceTo(bw)); F.ys.push(v.y); }
  for (const F of Object.values(out.f)) { F.max = +F.max.toFixed(2); F.brazo = +(Math.max(...F.ys) - Math.min(...F.ys)).toFixed(2); delete F.ys; }
  window.__rt.active = true; return out; });
await p.screenshot({ path: `${OUT}/r2-pase.jpg`, type: 'jpeg', quality: 70 });
console.log('R2 pase', JSON.stringify(R2));
for (const k of ['lleva', 'balancea']) { const F = R2.f[k]; if (!F?.n) { mal.push(`R2: el rival nuevo no hace «${k}»`); continue; } if (F.max > 0.3) mal.push(`R2: en «${k}» la pelota se va a ${F.max} m de la mano del rival nuevo`); }
if (R2.f.balancea?.n && R2.f.balancea.brazo < 0.12) mal.push(`R2: el brazo del rival nuevo no balancea (${R2.f.balancea.brazo} m)`);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errores)].slice(0, 10))); console.log('tiempo', Math.round((Date.now() - t0) / 1000), 's');
await b.close();
