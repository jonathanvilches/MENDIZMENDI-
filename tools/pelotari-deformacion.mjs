// LA PIEL DEL PELOTARI EN TODAS SUS POSTURAS (9 dic 2026, noche; el autor: «Haz una revisión general y corrige todos los errores que
// veas en el cuerpo»). Un partido de Herri Pilota en piloto automático y después los gestos de tu pelotari (celebrar, bailar y cada
// movimiento suelto que tenga), a 30 imágenes por segundo; cada pocas imágenes, en la malla del cuerpo tal como la deja la piel
// (cada punto, con los huesos que le tocan y sus pesos), cada triángulo comparado con su tamaño en reposo:
//  · APLASTADO: menos de un 40 % de su área —la piel que se pliega sobre sí misma: un codo o una rodilla que se chafan, la axila que
//    se pellizca, el pliegue del culo, la muñeca que se retuerce como un caramelo—;
//  · ESTIRADO: más del doble —la piel que se tensa como una goma: el hombro con el brazo arriba, la nalga al agacharse—.
// Cada triángulo es de la zona del hueso que más pesa en su primer punto. Dice, por zonas, cuánta piel sale mal (en cm², la peor
// imagen y en qué movimiento) y guarda en un json los peores momentos, para verlos de cerca. Los hombros, aproximados: en el juego
// llevan además la piel de centros de giro (pielCentros.js), que aquí no se cuenta.
// Uso: node tools/pelotari-deformacion.mjs [segundos de partido] [json]   (servidor en 5173; URL=… si no)   SEED=7 · CADA=2
import { chromium } from 'playwright-core';
import { writeFileSync } from 'fs';
const SEG = +(process.argv[2] || 40), OUT = process.argv[3] || null, CADA = +(process.env.CADA || 2), URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message));
if (process.env.SEED) await p.addInitScript((n) => { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED);
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', seen: { heroBenat: true, dog: true } })); });
await p.goto(`${URL}/?app=pilota`, { timeout: 300000 });
await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(2000);
await p.click('.pm-pant [data-tab=jugar]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-a=libre]');
for (let i = 0; i < 300; i++) {
  const e = await p.evaluate(() => { const q = (s) => document.querySelector(s), M = window.__game?.pelotaMatch;
    if (M?.game) return 'JUEGO'; if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); else if (q('.pel-panel [data-pel-go]')) q('.pel-panel [data-pel-go]').click(); return ''; });
  if (e === 'JUEGO') break; await p.waitForTimeout(500);
}
await p.waitForTimeout(4000);
await p.evaluate(() => { const m = window.__game.pelotaMatch, g = m.game; if (g.phase === 'intro') g.start(); window.__rt && (window.__rt.active = false); g.autoplay = true; g.target = 99; g.toServe(); });
// (lo que se mide, en la página: la malla del cuerpo en reposo una vez —áreas y zona de cada triángulo— y, en cada muestra, la piel)
await p.evaluate(() => {
  const D = window.__def = { prep(ch) {
    if (ch.__def) return ch.__def; const L = [];
    ch.root.traverse(o => { if (!o.isSkinnedMesh || !/^cuerpo/.test(o.name)) return;
      const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, idx = g.index ? g.index.array : null, n = P.count, nt = idx ? idx.length / 3 : n / 3;
      const pos = new Float32Array(P.array.length); for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); }
      const tri = idx ? Uint32Array.from(idx) : Uint32Array.from({ length: n }, (_, i) => i), a0 = new Float32Array(nt), zona = new Uint16Array(nt);
      const area = (q, i0, i1, i2) => { const ax = q[i1 * 3] - q[i0 * 3], ay = q[i1 * 3 + 1] - q[i0 * 3 + 1], az = q[i1 * 3 + 2] - q[i0 * 3 + 2], bx = q[i2 * 3] - q[i0 * 3], by = q[i2 * 3 + 1] - q[i0 * 3 + 1], bz = q[i2 * 3 + 2] - q[i0 * 3 + 2];
        const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx; return 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz); };
      // (en reposo, con su bindMatrix; la escala de ahora se saca en cada muestra de la mediana de todos los triángulos, que casi todos
      // están como en reposo)
      const e = o.bindMatrix.elements, pw = new Float32Array(pos.length);
      for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; pw[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; pw[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pw[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
      for (let t = 0; t < nt; t++) { a0[t] = area(pw, tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]); let bw = -1, bj = 0; const v = tri[t * 3]; for (let c = 0; c < 4; c++) { const w = SW.getComponent(v, c); if (w > bw) { bw = w; bj = SI.getComponent(v, c); } } zona[t] = bj; }
      L.push({ o, pos, tri, a0, zona, n, nt, si: SI, sw: SW, area, nombres: o.skeleton.bones.map(x => x.name.replace(/^mixamorig:?/, '')) }); });
    return ch.__def = L; },
  mide(ch) { const L = D.prep(ch), res = {};
    for (const M of L) { const { o, pos, tri, a0, zona, n, nt, si, sw } = M, sk = o.skeleton, nb = sk.bones.length;
      ch.root.updateMatrixWorld(true);
      // (cada hueso: mundo · inversa de reposo · bindMatrix, en un solo array)
      const Mb = new Float32Array(nb * 16), T = o.bindMatrix.clone(), tmp = T.clone();
      for (let j = 0; j < nb; j++) { tmp.multiplyMatrices(sk.bones[j].matrixWorld, sk.boneInverses[j]).multiply(T); Mb.set(tmp.elements, j * 16); }
      const q = M.q || (M.q = new Float32Array(pos.length)), SI = si.array, SW = sw.array;
      for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let X = 0, Y = 0, Z = 0;
        for (let c = 0; c < 4; c++) { const w = SW[i * 4 + c]; if (!w) continue; const k = SI[i * 4 + c] * 16;
          X += w * (Mb[k] * x + Mb[k + 4] * y + Mb[k + 8] * z + Mb[k + 12]); Y += w * (Mb[k + 1] * x + Mb[k + 5] * y + Mb[k + 9] * z + Mb[k + 13]); Z += w * (Mb[k + 2] * x + Mb[k + 6] * y + Mb[k + 10] * z + Mb[k + 14]); }
        q[i * 3] = X; q[i * 3 + 1] = Y; q[i * 3 + 2] = Z; }
      const rr = M.rr || (M.rr = new Float32Array(nt));
      for (let t = 0; t < nt; t++) rr[t] = a0[t] < 1e-12 ? 1 : M.area(q, tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]) / a0[t];
      const mu = []; for (let t = 0; t < nt; t += 97) mu.push(rr[t]); mu.sort((x, y) => x - y); const s = mu[mu.length >> 1] || 1;
      for (let t = 0; t < nt; t++) { if (a0[t] < 1e-12) continue; const r = rr[t] / s;
        if (r >= 0.4 && r <= 2) continue; const z = M.nombres[zona[t]], R = res[z] || (res[z] = { ap: 0, es: 0, min: 9, max: 0 });
        if (r < 0.4) R.ap += a0[t] * s * 1e4; else R.es += a0[t] * s * 1e4; if (r < R.min) R.min = r; if (r > R.max) R.max = r; } }
    for (const z in res) { const R = res[z]; R.ap = +R.ap.toFixed(2); R.es = +R.es.toFixed(2); R.min = +R.min.toFixed(2); R.max = +R.max.toFixed(1); }
    return res; } };
});
const muestras = [];
const etiqueta = `(ch) => ch._ge ? ch._ge.n + ':' + ch._ge.fase : (ch.oneShot?.name || ch.currentName || '')`;
// ---- el partido
const N = Math.round(SEG * 30);
for (let k = 0; k < N; k++) {
  const r = await p.evaluate(([k, CADA, et]) => { const m = window.__game.pelotaMatch, g = m.game; if (!m.active) return null; const E = eval(et);
    if (m.hud.panelEl) m.hud.closePanel?.(); if (m.replay) m.endReplay?.();
    (window.__game.pelotaTick || ((d) => m.update(d)))(1 / 30);
    if (k % CADA) return [];
    const out = []; for (const who of ['you', 'rival']) { const ch = m.o[who]?.rig?.char; if (!ch) continue; out.push({ who, mov: E(ch), fase: g.phase, zonas: window.__def.mide(ch) }); }
    return out; }, [k, CADA, etiqueta]);
  if (!r) break; for (const x of r) muestras.push({ k, t: +(k / 30).toFixed(2), ...x });
}
// ---- los gestos de tu pelotari: celebrar, bailar y cada movimiento suelto (sin el partido: el pelotari solo)
const gestos = await p.evaluate(() => { const m = window.__game.pelotaMatch, r = m.o.you.rig, ch = r.char; m.game.autoplay = false; window.__rigY = r;
  return Object.keys(ch.actions || {}).filter(n => !/^(Idle|Ready|Walk|Run|Sprint|Still|Lateral|Shuffle)/.test(n)); });
console.log('gestos sueltos:', gestos.join(', '));
const pasa = async (nombre, arranca, seg) => {
  await p.evaluate((a) => { const r = window.__rigY; eval(a)(r); }, arranca);
  for (let k = 0; k < Math.round(seg * 30); k++) {
    const r = await p.evaluate(([k, CADA, et]) => { const r = window.__rigY, E = eval(et); r.update(1 / 30, 0, true, 0); if (k % CADA) return null; return { mov: E(r.char), zonas: window.__def.mide(r.char) }; }, [k, CADA, etiqueta]);
    if (r) muestras.push({ k, t: +(k / 30).toFixed(2), who: 'you', fase: 'gesto ' + nombre, ...r, mov: nombre + (r.mov ? ' · ' + r.mov : '') });
  }
};
await pasa('celebrar', '(r) => r.doCheer()', 3.5);
await pasa('bailar', '(r) => r.doDance()', 6);
for (const n of gestos) { const d = await p.evaluate((n) => window.__rigY.char.actions[n]?.getClip().duration || 0, n); if (!(d > 0)) continue;
  await pasa(n, `(r) => r.char.playOnce('${n}')`, Math.min(6, d + 0.3)); }
// ---- el resumen: por zonas, la piel que sale mal (cm², la media por imagen y la peor) y los peores momentos
const Z = {};
for (const s of muestras) for (const [z, R] of Object.entries(s.zonas)) { const A = Z[z] || (Z[z] = { ap: 0, es: 0, n: 0, peorAp: null, peorEs: null });
  A.ap += R.ap; A.es += R.es; A.n++;
  if (!A.peorAp || R.ap > A.peorAp.ap) A.peorAp = { ap: R.ap, min: R.min, t: s.t, k: s.k, who: s.who, fase: s.fase, mov: s.mov };
  if (!A.peorEs || R.es > A.peorEs.es) A.peorEs = { es: R.es, max: R.max, t: s.t, k: s.k, who: s.who, fase: s.fase, mov: s.mov }; }
const tot = muestras.length;
console.log('muestras', tot, errs.length ? 'errores ' + errs.slice(0, 3).join(' | ') : 'sin errores');
console.log('zona                 aplastada cm²/img (peor: cm² · área mínima · momento)        estirada cm²/img (peor: cm² · área máxima · momento)');
for (const [z, A] of Object.entries(Z).sort((a, b) => (b[1].ap + b[1].es) - (a[1].ap + a[1].es))) {
  const f = (P, k, l) => P && P[k] > 0 ? `${P[k].toFixed(1)} · ${l === 'min' ? 'x' + P.min : 'x' + P.max} · ${P.who} ${P.t}s ${P.mov}` : '-';
  console.log(z.padEnd(20), (A.ap / tot).toFixed(2).padStart(6), '(' + f(A.peorAp, 'ap', 'min') + ')'.padEnd(2), ' ', (A.es / tot).toFixed(2).padStart(6), '(' + f(A.peorEs, 'es', 'max') + ')');
}
if (OUT) writeFileSync(OUT, JSON.stringify({ zonas: Z, muestras }, null, 0));
await b.close();
