// ¿SE MUEVE EXACTAMENTE IGUAL QUE EL DE RIZOS? (10 dic 2026). El autor, con la primera chica: «no veo que las piernas sean iguales. Hay
// movimientos que los veo más raros. Comprueba que son exactamente igual, tanto en las piernas como en todos los gestos y movimientos».
// Carga los dos en la página de posturas (tools/pelotari-posturas.html), cada uno con todos sus movimientos —los clips y los golpes
// enteros que el juego hornea (pelotaMoves)—, los pone en el mismo instante y compara hacia dónde apunta cada tramo del cuerpo —muslo,
// espinilla, brazo, antebrazo, espalda y cuello— y lo que giran desde su reposo los pies, las manos, la cabeza, el pecho y la cadera
// (en esos, Meshy pone la junta en otro sitio y su eje no dice nada), en grados. Y dónde quedan los pies y las manos respecto a la cadera,
// en cm. Saca, por movimiento, la media y lo peor de cada tramo, y lo peor de todo.
// Con FOTOS=carpeta, además, una foto de los dos lado a lado en el peor instante de cada movimiento (de lado y de frente).
// Uso: [URL=http://127.0.0.1:5177] [PASO=0.0667] [CLIPS=regex] [FOTOS=carpeta] node tools/pelotari-compara.mjs <nuevo> [de-rizos]
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'fs';
const [,, NUEVO, RIZOS = 'pelotari_nuevo'] = process.argv;
const URL = (process.env.URL || 'http://127.0.0.1:5177').replace(/\/$/, ''), PASO = +(process.env.PASO || 1 / 15), FILTRO = new RegExp(process.env.CLIPS || '.');
const FOTOS = process.env.FOTOS; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const abre = async (m) => {
  const p = await b.newPage({ viewport: { width: 600, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${URL}/tools/pelotari-posturas.html?m=${m}${process.env.Q || ""}`, { timeout: 300000 }); await p.waitForFunction(() => window.__listo, null, { timeout: 300000 });
  // (los golpes enteros con nombre en castellano los hornea la página sobre el esqueleto de cada uno: no son los del juego. COMPLETOS=1)
  if (process.env.COMPLETOS) await p.evaluate(() => window.__completos());
  // (en el cuerpo: los tramos, como dirección unitaria en el marco de la caja —x a su izquierda, y arriba, z delante—)
  await p.evaluate(() => {
    const { THREE, huesos, caja } = window.__lab, h = (n) => Object.values(huesos).find((b) => b.name.replace(/^mixamorig:?/, '') === n);
    const TR = { muslo: ['UpLeg', 'Leg'], espinilla: ['Leg', 'Foot'], brazo: ['Arm', 'ForeArm'], antebrazo: ['ForeArm', 'Hand'] };
    // (el pie, la mano, la cabeza y la cadera: lo que giran desde su reposo —Meshy pone esas juntas en otro sitio y su eje no dice nada—)
    const GIROS = ['LeftFoot', 'RightFoot', 'LeftHand', 'RightHand', 'Head', 'Hips', 'Spine2'];
    const qM = (n) => caja.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(h(n).getWorldQuaternion(new THREE.Quaternion()));
    window.__postura({ vistas: [], pisa: false }); const q0 = Object.fromEntries(GIROS.map((n) => [n, qM(n).invert()]));
    window.__mide = () => {
      const inv = caja.matrixWorld.clone().invert(), P = (n) => h(n).getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), r = {};
      const dir = (a, b) => P(b).sub(P(a)).normalize().toArray();
      for (const s of ['Left', 'Right']) for (const [k, [a, c]] of Object.entries(TR)) r[k + s[0]] = dir(s + a, s + c);
      r.espalda = dir('Hips', 'Spine2'); r.cuello = dir('Neck', 'Head');
      for (const n of GIROS) r['q' + n] = qM(n).multiply(q0[n]).toArray();
      // (pies y manos respecto a la cadera, en metros, y la altura de la cadera)
      const H = P('Hips'); for (const n of ['LeftFoot', 'RightFoot', 'LeftHand', 'RightHand']) r['pos' + n] = P(n).sub(H).toArray(); r.alturaCadera = H.y;
      return r;
    };
  });
  return { p, errs };
};
const [A, B] = [await abre(RIZOS), await abre(NUEVO)];
const clipsA = await A.p.evaluate(() => window.__clips()), clipsB = new Set((await B.p.evaluate(() => window.__clips())).map((c) => c.split(':')[0]));
const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * 180 / Math.PI;
const qang = (u, v) => 2 * Math.acos(Math.min(1, Math.abs(u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]))) * 180 / Math.PI;
const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) * 100;
const todo = []; let peorTodo = { g: 0 };
for (const c of clipsA) {
  const [nom, dur] = [c.slice(0, c.lastIndexOf(':')), +c.slice(c.lastIndexOf(':') + 1)];
  if (!clipsB.has(nom) || !FILTRO.test(nom)) continue;
  const tramos = {}, pos = {}; let peor = { g: 0 };
  for (let t = 0; t <= dur + 1e-6; t += PASO) {
    const [ma, mb] = await Promise.all([A, B].map((X) => X.p.evaluate(([clip, t]) => { window.__postura({ clip, t, vistas: [] }); return window.__mide(); }, [nom, t])));
    for (const k of Object.keys(ma)) {
      if (k === 'alturaCadera') { (pos.cadera ||= []).push(Math.abs(ma[k] - mb[k]) * 100); continue; }
      if (k.startsWith('pos')) { (pos[k.slice(3)] ||= []).push(dist(ma[k], mb[k])); continue; }
      const g = k.startsWith('q') ? qang(ma[k], mb[k]) : ang(ma[k], mb[k]); (tramos[k.startsWith('q') ? 'giro' + k.slice(1) : k] ||= []).push(g);
      if (g > peor.g) peor = { g, k, t };
    }
  }
  const res = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [+(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1), +Math.max(...v).toFixed(1)]]));
  const r = { clip: nom, dur: +dur.toFixed(2), peor: { tramo: peor.k, grados: +peor.g.toFixed(1), t: +(peor.t || 0).toFixed(2) }, tramos: res(tramos), cm: res(pos) };
  todo.push(r); if (peor.g > peorTodo.g) peorTodo = { g: peor.g, clip: nom, k: peor.k };
  console.log(JSON.stringify(r));
  if (FOTOS && peor.t != null) {
    const f = await Promise.all([A, B].map((X) => X.p.evaluate(([clip, t]) => window.__postura({ clip, t, vistas: ['lado', 'frontal'] }).fotos, [nom, peor.t])));
    for (const [i, X] of ['rizos', 'nuevo'].entries()) for (const [v, u] of Object.entries(f[i])) writeFileSync(`${FOTOS}/${nom}-${v}-${X}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  }
}
// (lo de todos los movimientos juntos: por tramo, la media de las medias y lo peor)
const junta = {};
for (const r of todo) for (const [k, [m, p]] of Object.entries({ ...r.tramos, ...Object.fromEntries(Object.entries(r.cm).map(([k, v]) => ['cm_' + k, v])) })) { const j = (junta[k] ||= { m: 0, n: 0, p: 0 }); j.m += m; j.n++; j.p = Math.max(j.p, p); }
console.log('TODOS', JSON.stringify(Object.fromEntries(Object.entries(junta).map(([k, j]) => [k, [+(j.m / j.n).toFixed(1), +j.p.toFixed(1)]]))));
console.log('PEOR', JSON.stringify(peorTodo), A.errs.length || B.errs.length ? ['errores', ...A.errs, ...B.errs].slice(0, 4) : 'sin errores');
await b.close();
