// (VER) LA PIEL DEL PELOTARI EN TODAS SUS POSTURAS (9 dic 2026, noche; el autor: «Haz una revisión general y corrige todos los errores que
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
import { writeFileSync, mkdirSync } from 'fs';
const SEG = 0, OUT = process.argv[2] || '/tmp/def-ver', CADA = +(process.env.CADA || 2), URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^DBG/.test(m.text())) console.log(m.text()); });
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

// ---- VER: cada caso —gesto@segundo—, la piel pintada: roja donde se aplasta (menos del 40 %), naranja (40-60 %), azul donde se
// estira (más del doble), celeste (1,6-2); gris lo demás. Cuatro vistas del cuerpo: delante, detrás, izquierda y derecha
const CASOS = (process.env.CASOS || 'Rodillas@1.9').split(';').filter(Boolean).map(x => x.split('@'));
await p.evaluate(() => { const m = window.__game.pelotaMatch; m.game.autoplay = false; window.__rigY = m.o.you.rig; window.__camC = window.__rt.camera.clone(); window.__rt.active = false;
  document.querySelectorAll('.pel-hud,.hud,[class*=pel-]').forEach(e => e.style && (e.style.visibility = 'hidden')); });
for (const [nombre, seg] of CASOS) {
  await p.evaluate(([nombre, seg]) => { const r = window.__rigY, c = r.char; for (let i = 0; i < 20; i++) r.update(1 / 30, 0, true, 0);
    if (nombre === 'celebrar') r.doCheer(); else if (nombre === 'bailar') r.doDance(); else if (nombre !== 'quieto') c.playOnce(nombre);
    const n = Math.round(+seg * 30); for (let i = 0; i < n; i++) r.update(1 / 30, 0, true, 0); }, [nombre, seg]);
  const vistas = async (fich) => { await p.evaluate((Z) => { const rt = window.__rt, c = window.__camC, T = window.__THREE, o = window.__game.pelotaMatch.o.you.obj, v = o.getWorldPosition(new T.Vector3()), q = o.getWorldQuaternion(new T.Quaternion());
      const W = 420, H = 560, cv = document.createElement('canvas'); cv.width = W * 4; cv.height = H; const x = cv.getContext('2d'); window.__verCv = cv;
      const r = rt.renderer, sz = r.getSize(new T.Vector2()); r.setSize(W, H, false); c.aspect = W / H; c.fov = Z; c.updateProjectionMatrix();
      [0, 180, 90, -90].forEach((a, k) => { const fw = new T.Vector3(Math.sin(a * Math.PI / 180), 0, Math.cos(a * Math.PI / 180)).applyQuaternion(q);
        c.position.copy(v).addScaledVector(fw, 3.4); c.position.y += 1.0; c.lookAt(v.x, v.y + 0.85, v.z); r.render(rt.scene, c); x.drawImage(r.domElement, k * W, 0, W, H); });
      r.setSize(sz.x, sz.y, false); }, +(process.env.FOV || 24));
    const data = await p.evaluate(() => window.__verCv.toDataURL('image/jpeg', 0.88)); writeFileSync(fich, Buffer.from(data.split(',')[1], 'base64')); };
  await vistas(`${OUT}/real_${nombre}_${seg}.jpg`);
  const info = await p.evaluate(() => { const T = window.__THREE, rt = window.__rt, ch = window.__rigY.char, D = window.__def, zonas = D.mide(ch), L = D.prep(ch);
    const g0 = window.__verG; if (g0) { g0.parent.remove(g0); g0.geometry.dispose(); }
    const grupo = new T.Group(); window.__verG = grupo; const mats = [];
    for (const M of L) { const { tri, nt, q, rr } = M; const pos = new Float32Array(nt * 9), col = new Float32Array(nt * 9);
      const mu = []; for (let t = 0; t < nt; t += 97) mu.push(rr[t]); mu.sort((x, y) => x - y); const s = mu[mu.length >> 1] || 1;
      for (let t = 0; t < nt; t++) { const r = rr[t] / s, c = r < 0.4 ? [1, 0.1, 0.1] : r < 0.6 ? [1, 0.6, 0.1] : r > 2 ? [0.1, 0.3, 1] : r > 1.6 ? [0.3, 0.85, 1] : [0.72, 0.72, 0.72];
        for (let k = 0; k < 3; k++) { const v = tri[t * 3 + k]; pos.set([q[v * 3], q[v * 3 + 1], q[v * 3 + 2]], t * 9 + k * 3); col.set(c, t * 9 + k * 3); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
      const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); M.o.updateMatrixWorld(true); mesh.matrixAutoUpdate = false;
      // (de donde lo deja la cuenta a donde lo pinta el juego: cuatro puntos de la piel con la cuenta de three —getVertexPosition, en el
      // mundo— y la transformación afín que los lleva)
      { const n = M.n, ids = [0, n >> 2, n >> 1, (3 * n) >> 2].map(i => Math.min(n - 1, i)), A = new T.Matrix4(), Bm = new T.Matrix4(), v = new T.Vector3();
        const w = ids.map(i => M.o.localToWorld(M.o.getVertexPosition(i, new T.Vector3()))), c = ids.map(i => [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]]);
        A.set(w[0].x, w[1].x, w[2].x, w[3].x, w[0].y, w[1].y, w[2].y, w[3].y, w[0].z, w[1].z, w[2].z, w[3].z, 1, 1, 1, 1);
        Bm.set(c[0][0], c[1][0], c[2][0], c[3][0], c[0][1], c[1][1], c[2][1], c[3][1], c[0][2], c[1][2], c[2][2], c[3][2], 1, 1, 1, 1);
        mesh.matrix.copy(A.multiply(Bm.invert())); }
      grupo.add(mesh); M.o.visible = false; }
    rt.scene.add(grupo); ch.root.traverse(o => { if (o.isMesh && !/^cuerpo/.test(o.name)) o.userData.__v = o.visible, o.visible = false; });
    if (!window.__dbgDicho) { window.__dbgDicho = true; grupo.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(grupo), pj = window.__game.pelotaMatch.o.you.obj.getWorldPosition(new T.Vector3());
      console.log('DBG caja', JSON.stringify(bb.min), JSON.stringify(bb.max), 'jugador', JSON.stringify(pj), 'modo', L.map(M => M.o.bindMode + ' ' + M.o.name + ' vis ' + M.o.visible).join(',')); }
    return zonas; });
  await vistas(`${OUT}/ver_${nombre}_${seg}.jpg`);
  // (y el cuerpo de verdad otra vez, para el caso siguiente)
  await p.evaluate(() => { const ch = window.__rigY.char, D = window.__def; for (const M of D.prep(ch)) M.o.visible = true; ch.root.traverse(o => { if (o.userData.__v != null) { o.visible = o.userData.__v; delete o.userData.__v; } }); const g = window.__verG; if (g) { g.parent.remove(g); window.__verG = null; } });
  if (process.env.PEORES) { const peores = await p.evaluate(() => { const D = window.__def, ch = window.__rigY.char, out = [];
      for (const M of D.prep(ch)) { const { tri, nt, rr, a0, pos, si, sw, nombres } = M; const mu = []; for (let t = 0; t < nt; t += 97) mu.push(rr[t]); mu.sort((x, y) => x - y); const s = mu[mu.length >> 1] || 1;
        const L = []; for (let t = 0; t < nt; t++) if (rr[t] / s > 8 || rr[t] / s < 0.03) L.push(t); L.sort((x, y) => rr[y] - rr[x]);
        for (const t of L.slice(0, 12)) { const vs = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]; out.push({ malla: M.o.name, r: +(rr[t] / s).toFixed(1), area0: a0[t].toExponential(2), puntos: vs.map(v => ({ v, p: [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]].map(x => +x.toFixed(4)), w: [0, 1, 2, 3].map(c => [nombres[si.getComponent(v, c)], +sw.getComponent(v, c).toFixed(2)]).filter(x => x[1] > 0) })) }); }
        out.push({ malla: M.o.name, cuantos: L.length }); }
      return out; });
    for (const x of peores) console.log('PEOR', JSON.stringify(x)); }
  const top = Object.entries(info).map(([z, R]) => [z, R.ap + R.es, R]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([z, , R]) => `${z} ap ${R.ap} (x${R.min}) es ${R.es} (x${R.max})`).join(' | ');
  console.log(nombre, seg, '→', top);
}
await b.close();
