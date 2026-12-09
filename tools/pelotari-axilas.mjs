// LAS AXILAS DEL PELOTARI DE RIZOS (9 dic 2026, noche). El autor: «Haz una revisión general y corrige todos los errores que veas en el
// cuerpo»; antes, «las arrugas en las axilas, todo lo quiero perfecto». Medido con tools/pelotari-deformacion.mjs y visto en el partido:
// con el brazo abierto o levantado —armando la derecha, la volea, agachado con los brazos abiertos—, la piel del costado subía con el brazo
// hacia la axila y la raya de la camiseta se torcía hacia arriba. En el modelo los brazos cuelgan pegados al cuerpo y el fondo de la axila
// está solo 8 cm por debajo del hombro; la piel de la bóveda de la axila iba casi entera con el brazo (un 90 %) y la del costado, de golpe,
// con el pecho: todo el giro del brazo lo hacía una franja estrecha que se estiraba como una goma.
// Aquí, en cada lado, en una esfera alrededor del fondo de la axila (medido en la malla: donde se juntan el costado, que mira hacia fuera,
// y la cara interna del brazo, que mira hacia el cuerpo):
//  · cuánto va cada punto con el brazo (brazo, su giro, el deltoides y el antebrazo) y cuánto con el tronco (la espalda y el pecho) se
//    alisa por la superficie de la piel, con lo de fuera de la esfera fijo: el paso del tronco al brazo queda repartido por toda la bóveda,
//    en vez de en una franja, y el estiramiento se reparte;
//  · dentro de lo que va con el brazo, la bóveda lleva más deltoides —que gira la mitad que el brazo—: lo que se estira, a medias.
// La clavícula no se toca (sube el hombro, y la axila con él). Los puntos repetidos de las costuras llevan siempre los mismos pesos. La
// forma de la malla no se toca. La usa tools/pelotari-trasplante.mjs con AXILAS=1 (después del deltoides).
import * as THREE from 'three';

const nom = (n) => n.getName().replace(/^mixamorig:?/, '');
const M4 = (a) => new THREE.Matrix4().fromArray(a);
const liso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function axilas(doc, { log = console.log, radio = +(process.env.AXILA_RADIO || 0.13), vueltas = +(process.env.AXILA_VUELTAS || 80), delt = +(process.env.AXILA_DELT || 0.4) } = {}) {
  const R = doc.getRoot();
  const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ib = S.getInverseBindMatrices().getArray();
  const K = M4(J[0].getWorldMatrix()).multiply(M4(Array.from(ib.slice(0, 16)))), Kn = new THREE.Matrix3().getNormalMatrix(K);
  const P = (k) => new THREE.Vector3().setFromMatrixPosition(M4(J[NJ.indexOf(k)].getWorldMatrix()));
  if (NJ.indexOf('LeftDeltoid') < 0) { log('axilas: sin deltoides (DELTOIDES=1 antes)'); return; }
  // ---- todos los puntos del cuerpo (las dos partes de su malla), juntos por sitio: los repetidos de las costuras, uno
  const prims = node.getMesh().listPrimitives(), v = new THREE.Vector3(), nv = new THREE.Vector3();
  const ref = [], clave = new Map(), GP = [], GN = [];
  prims.forEach((p, pi) => { const po = p.getAttribute('POSITION').getArray(), no = p.getAttribute('NORMAL')?.getArray(), n = po.length / 3; const g = new Int32Array(n);
    for (let i = 0; i < n; i++) { v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K); const k = Math.round(v.x * 1e4) + ',' + Math.round(v.y * 1e4) + ',' + Math.round(v.z * 1e4);
      let gi = clave.get(k); if (gi == null) { gi = GP.length / 3; clave.set(k, gi); GP.push(v.x, v.y, v.z); if (no) { nv.set(no[i * 3], no[i * 3 + 1], no[i * 3 + 2]).applyMatrix3(Kn).normalize(); GN.push(nv.x, nv.y, nv.z); } else GN.push(0, 0, 0); }
      g[i] = gi; }
    ref.push(g); });
  const ng = GP.length / 3, vec = Array.from({ length: ng }, () => new Set());
  prims.forEach((p, pi) => { const I = p.getIndices().getArray(), g = ref[pi]; for (let t = 0; t < I.length; t += 3) { const a = g[I[t]], b = g[I[t + 1]], c = g[I[t + 2]]; vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); } });
  // (los pesos de cada grupo, de su primer punto: hueso → peso)
  const prim0 = new Int32Array(ng).fill(-1), idx0 = new Int32Array(ng).fill(-1);
  prims.forEach((p, pi) => { const g = ref[pi]; for (let i = 0; i < g.length; i++) if (prim0[g[i]] < 0) { prim0[g[i]] = pi; idx0[g[i]] = i; } });
  const pesos = Array.from({ length: ng }, (_, gi) => { const p = prims[prim0[gi]], jo = p.getAttribute('JOINTS_0').getArray(), we = p.getAttribute('WEIGHTS_0').getArray(), i = idx0[gi], m = new Map();
    for (let c = 0; c < 4; c++) { const w = we[i * 4 + c]; if (w > 0) m.set(jo[i * 4 + c], (m.get(jo[i * 4 + c]) || 0) + w); } return m; });
  const nuevos = new Map();
  for (const L of ['Left', 'Right']) {
    const sg = L === 'Left' ? 1 : -1, A = P(L + 'Arm'), F = P(L + 'ForeArm');
    const BRAZO = new Set([L + 'Arm', L + 'ArmTwist', L + 'Deltoid', L + 'ForeArm', L + 'ForeArmTwist'].map((k) => NJ.indexOf(k)).filter((k) => k >= 0));
    const TRONCO = new Set(['Spine', 'Spine1', 'Spine2'].map((k) => NJ.indexOf(k)).filter((k) => k >= 0));
    const iArm = NJ.indexOf(L + 'Arm'), iDel = NJ.indexOf(L + 'Deltoid'), iS2 = NJ.indexOf('Spine2');
    // ---- el fondo de la axila: por alturas, lo más afuera del costado (mira hacia fuera) y lo más adentro de la cara interna del brazo
    // (mira hacia el cuerpo); donde se juntan
    // (cada punto del costado con el punto de la cara interna del brazo más cercano: el fondo es la pareja más alta a menos de 1,5 cm)
    const T = [], Bz = new Map(), cel = 0.015, ck = (x, y, z) => `${Math.floor(x / cel)},${Math.floor(y / cel)},${Math.floor(z / cel)}`;
    for (let gi = 0; gi < ng; gi++) { const x = GP[gi * 3] * sg, y = GP[gi * 3 + 1], z = GP[gi * 3 + 2], nx = GN[gi * 3] * sg;
      if (x < 0.05 || x > A.x * sg + 0.05 || y < A.y - 0.2 || y > A.y || Math.abs(z - A.z) > 0.12) continue;
      if (nx > 0.3 && x < A.x * sg - 0.02) T.push(gi); else if (nx < -0.3) { const k = ck(GP[gi * 3], y, z); (Bz.get(k) || Bz.set(k, []).get(k)).push(gi); } }
    let ap = null, ymax = -9;
    for (const t of T) { const x = GP[t * 3], y = GP[t * 3 + 1], z = GP[t * 3 + 2]; if (y <= ymax) continue;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const L2 = Bz.get(`${Math.floor(x / cel) + dx},${Math.floor(y / cel) + dy},${Math.floor(z / cel) + dz}`); if (!L2) continue;
        for (const b of L2) { const d = Math.hypot(GP[b * 3] - x, GP[b * 3 + 1] - y, GP[b * 3 + 2] - z); if (d < cel && y > ymax) { ymax = y; ap = new THREE.Vector3((x + GP[b * 3]) / 2, (y + GP[b * 3 + 1]) / 2, (z + GP[b * 3 + 2]) / 2); } } } }
    if (!ap) { log(`axilas: ${L}, no encuentro el fondo de la axila`); continue; }
    // ---- la zona: la esfera alrededor del fondo, fundida en el borde; lo de fuera, fijo
    const zona = new Float32Array(ng), a0 = new Float32Array(ng);
    for (let gi = 0; gi < ng; gi++) { const d = Math.hypot(GP[gi * 3] - ap.x, GP[gi * 3 + 1] - ap.y, GP[gi * 3 + 2] - ap.z); zona[gi] = 1 - liso(radio * 0.75, radio, d);
      let s = 0; for (const [j, w] of pesos[gi]) if (BRAZO.has(j)) s += w; a0[gi] = s; }
    // ---- cuánto va con el brazo, alisado por la superficie (Jacobi con lo de fuera fijo)
    let a = Float32Array.from(a0);
    for (let it = 0; it < vueltas; it++) { const b = Float32Array.from(a);
      for (let gi = 0; gi < ng; gi++) { const z = zona[gi]; if (!z || !vec[gi].size) continue; let m = 0; for (const h of vec[gi]) m += a[h]; m /= vec[gi].size; b[gi] = a0[gi] * (1 - z) + m * z; }
      a = b; }
    // ---- los pesos nuevos: el brazo, a lo alisado (con más deltoides cerca del fondo); el tronco, el resto; la clavícula, igual
    let tocados = 0, maxd = 0, bov = 0, nb = 0;
    for (let gi = 0; gi < ng; gi++) { if (!zona[gi]) continue; const m0 = pesos[gi]; let sb = 0, st = 0, so = 0; for (const [j, w] of m0) { if (BRAZO.has(j)) sb += w; else if (TRONCO.has(j)) st += w; else so += w; }
      const an = Math.min(1 - so, Math.max(0, a[gi])); if (Math.abs(an - sb) < 0.005 && !(delt > 0)) continue;
      const m = new Map(); for (const [j, w] of m0) if (!BRAZO.has(j) && !TRONCO.has(j)) m.set(j, w);
      // (el brazo: con sus proporciones; si no tenía, el brazo y el deltoides. Y cerca del fondo, el deltoides hasta `delt` de lo del brazo)
      if (an > 0) { if (sb > 1e-6) for (const [j, w] of m0) { if (BRAZO.has(j)) m.set(j, (m.get(j) || 0) + w / sb * an); } else { m.set(iArm, an * 0.6); m.set(iDel, an * 0.4); }
        const cerca = 1 - liso(0.03, radio * 0.8, Math.hypot(GP[gi * 3] - ap.x, GP[gi * 3 + 1] - ap.y, GP[gi * 3 + 2] - ap.z)), dq = m.get(iDel) || 0, obj = delt * an * cerca * zona[gi];
        if (dq < obj) { const falta = obj - dq; let resto = 0; for (const j of BRAZO) if (j !== iDel) resto += m.get(j) || 0; if (resto > 1e-6) { for (const j of BRAZO) if (j !== iDel && m.has(j)) m.set(j, m.get(j) * (1 - falta / resto)); m.set(iDel, obj); } } }
      // (el tronco: con sus proporciones; si no tenía, el último hueso de la espalda)
      const tn = Math.max(0, 1 - so - an); if (tn > 0) { if (st > 1e-6) for (const [j, w] of m0) { if (TRONCO.has(j)) m.set(j, (m.get(j) || 0) + w / st * tn); } else m.set(iS2, (m.get(iS2) || 0) + tn); }
      nuevos.set(gi, m); tocados++; maxd = Math.max(maxd, Math.abs(an - sb));
      if (Math.hypot(GP[gi * 3] - ap.x, GP[gi * 3 + 1] - ap.y, GP[gi * 3 + 2] - ap.z) < 0.03) { bov += an; nb++; } }
    log(`axilas: ${L}, fondo en ${ap.toArray().map((x) => x.toFixed(3)).join(' ')}; ${tocados} puntos; en el fondo, ${(bov / Math.max(1, nb) * 100).toFixed(0)} % con el brazo (lo que más cambia, ${(maxd * 100).toFixed(0)} %)`);
  }
  // ---- de vuelta a cada punto de cada parte: cuatro huesos, los que más pesan, sumando uno
  prims.forEach((p, pi) => { const JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'), jo = JO.getArray(), we = WE.getArray(), g = ref[pi];
    for (let i = 0; i < g.length; i++) { const m = nuevos.get(g[i]); if (!m) continue; const top = [...m].filter(([, w]) => w > 1e-4).sort((x, y) => y[1] - x[1]).slice(0, 4), s = top.reduce((x, [, w]) => x + w, 0) || 1;
      for (let c = 0; c < 4; c++) { jo[i * 4 + c] = top[c] ? top[c][0] : 0; we[i * 4 + c] = top[c] ? top[c][1] / s : 0; } }
    JO.setArray(jo); WE.setArray(we); });
}
