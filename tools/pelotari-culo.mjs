// EL CULO DEL PELOTARI DE RIZOS (9 dic 2026). El autor: «Fallaba lo del culo y lo de la espalda… lo demás me gustaba más el que
// teníamos»; «el personaje que tenemos actualmente con todos los movimientos, pero arreglando la parte del culo que está mal».
// En reposo la malla no tiene raja (el culo es liso), pero al agacharse en los golpes salía un pliegue hondo con una raya blanca: los
// pesos de la piel estaban torcidos —en el centro, la pierna derecha mandaba tres veces más que la izquierda— y cambiaban de golpe de
// la cadera a cada pierna, así que cada nalga se iba con su muslo y la tela se doblaba sobre sí misma. Aquí, solo por detrás de la
// pelvis (de media nalga hacia arriba hasta la cintura, sin tocar los muslos ni la parte de delante):
//  1. PESOS SIMÉTRICOS: cada punto se promedia con su gemelo del otro lado, con izquierda y derecha cambiadas; en el centro, mitad y
//     mitad, como un cuerpo de verdad.
//  2. PESOS SUAVES: se alisan entre vecinos, para que el paso de la cadera a la pierna sea gradual y la nalga se estire en vez de
//     doblarse. Los puntos repetidos de las costuras llevan siempre los mismos pesos (no se abre la costura).
// La forma de la malla no se toca. La usa tools/pelotari-trasplante.mjs con CULO=1.
import * as THREE from 'three';

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function culoPesos(doc, { log = console.log, vueltas = +(process.env.CULO_VUELTAS || 40) } = {}) {
  const R = doc.getRoot();
  const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  const espejo = NJ.map((n) => { const m = n.startsWith('Left') ? 'Right' + n.slice(4) : n.startsWith('Right') ? 'Left' + n.slice(5) : n; const k = NJ.indexOf(m); return k < 0 ? NJ.indexOf(n) : k; });
  const p = node.getMesh().listPrimitives()[0];
  const PO = p.getAttribute('POSITION'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0');
  const po = PO.getArray(), jo = JO.getArray(), we = WE.getArray(), I = p.getIndices().getArray(), n = PO.getCount();
  const W = new Float64Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
  // (el centro del cuerpo: el de las caderas, entre los dos muslos)
  const xc = (JP.LeftUpLeg.x + JP.RightUpLeg.x) / 2, yC = JP.Hips.y, zC = JP.Hips.z;
  // (los puntos repetidos, juntos)
  const grupo = new Int32Array(n), clave = new Map(); let ng = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(W[i * 3] * 1e4) + ',' + Math.round(W[i * 3 + 1] * 1e4) + ',' + Math.round(W[i * 3 + 2] * 1e4); let g = clave.get(k); if (g == null) { g = ng++; clave.set(k, g); } grupo[i] = g; }
  const GP = new Float64Array(ng * 3), rep = new Int32Array(ng).fill(-1);
  for (let i = 0; i < n; i++) { const g = grupo[i]; if (rep[g] < 0) { rep[g] = i; GP[g * 3] = W[i * 3]; GP[g * 3 + 1] = W[i * 3 + 1]; GP[g * 3 + 2] = W[i * 3 + 2]; } }
  const vec = Array.from({ length: ng }, () => new Set());
  for (let t = 0; t < I.length; t += 3) { const a = grupo[I[t]], b = grupo[I[t + 1]], c = grupo[I[t + 2]]; vec[a].add(b).add(c); vec[b].add(a).add(c); vec[c].add(a).add(b); }
  // (la zona: detrás de la pelvis, de 24 cm bajo la cadera a 4 cm por encima, a menos de 14 cm del centro; con los bordes fundidos)
  const zona = new Float32Array(ng), BAJO = +(process.env.CULO_BAJO || 0.24), ANCHO = +(process.env.CULO_ANCHO || 0.14);
  // (y la ENTREPIERNA, por abajo y por delante —9 dic 2026, noche: medido con tools/pelotari-deformacion.mjs, en el centro de la entrepierna
  // unos puntos iban solo con la pierna derecha y sus vecinos mitad y mitad, y al abrir las piernas en una zancada esa costura se estiraba
  // hasta 78 veces—: a menos de 6 cm del centro, de 22 cm bajo la cadera a 3 cm bajo ella; ENTRE=0, sin ella)
  const ENTRE = process.env.ENTRE !== '0', zEnt = new Float32Array(ng);
  for (let g = 0; g < ng; g++) { const x = Math.abs(GP[g * 3] - xc), y = GP[g * 3 + 1] - yC, z = GP[g * 3 + 2] - zC;
    const atras = sm((y + BAJO) / 0.04) * sm((0.04 - y) / 0.03) * sm((ANCHO - x) / 0.04) * sm((-z + 0.0) / 0.04);
    const entre = ENTRE ? sm((y + 0.22) / 0.04) * sm((-0.03 - y) / 0.03) * sm((0.06 - x) / 0.03) * sm((z + 0.04) / 0.04) : 0;
    zona[g] = Math.max(atras, entre); zEnt[g] = entre; }
  // (los pesos de cada grupo, enteros: hueso → peso)
  const peso = Array.from({ length: ng }, (_, g) => { const i = rep[g], m = new Map(); for (let c = 0; c < 4; c++) { const w = we[i * 4 + c]; if (w > 0) m.set(jo[i * 4 + c], (m.get(jo[i * 4 + c]) || 0) + w); } return m; });
  const mezcla = (a, b, f) => { const m = new Map(); for (const [j, w] of a) m.set(j, w * (1 - f)); for (const [j, w] of b) m.set(j, (m.get(j) || 0) + w * f); return m; };
  // 1. simétricos: el gemelo de cada punto, el más cercano a su reflejo
  const celda = 0.01, rejilla = new Map(), ck = (x, y, z) => `${Math.floor(x / celda)},${Math.floor(y / celda)},${Math.floor(z / celda)}`;
  for (let g = 0; g < ng; g++) if (zona[g] > 0) { const k = ck(GP[g * 3], GP[g * 3 + 1], GP[g * 3 + 2]); (rejilla.get(k) || rejilla.set(k, []).get(k)).push(g); }
  let sim = 0, lejos = 0; const nuevo = peso.slice();
  for (let g = 0; g < ng; g++) { if (!zona[g]) continue; const x = 2 * xc - GP[g * 3], y = GP[g * 3 + 1], z = GP[g * 3 + 2]; let best = -1, bd = 0.012 ** 2;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const L = rejilla.get(`${Math.floor(x / celda) + dx},${Math.floor(y / celda) + dy},${Math.floor(z / celda) + dz}`); if (!L) continue;
      for (const h of L) { const d = (GP[h * 3] - x) ** 2 + (GP[h * 3 + 1] - y) ** 2 + (GP[h * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = h; } } }
    if (best < 0) { lejos++; continue; }
    const m = new Map(); for (const [j, w] of peso[best]) m.set(espejo[j], w);
    nuevo[g] = mezcla(peso[g], mezcla(peso[g], m, 0.5), zona[g]); sim++; }
  // 2. suaves: entre vecinos, solo dentro de la zona
  let P = nuevo;
  for (let it = 0; it < vueltas; it++) { const Q = P.slice();
    for (let g = 0; g < ng; g++) { if (!zona[g] || !vec[g].size) continue; const m = new Map(); for (const h of vec[g]) for (const [j, w] of P[h]) m.set(j, (m.get(j) || 0) + w / vec[g].size); Q[g] = mezcla(P[g], m, 0.5 * zona[g]); }
    P = Q; }
  // 3. y en la entrepierna, el reparto entre las dos piernas a lo ancho: medido, en el centro se pasaba de una pierna a la otra en 7 mm
  // —un punto, casi entero con la izquierda; el de al lado, con la derecha— y esos triángulos se estiraban decenas de veces al abrir las
  // piernas; y lo mismo al final de la raja del culo. Lo que va con las piernas, repartido entre las dos de 3,5 cm a un lado a 3,5 cm al
  // otro, como la piel de verdad, en toda la línea del centro —delante, abajo y detrás—; más allá de 7 cm del centro, como estaba
  { const iL = NJ.indexOf('LeftUpLeg'), iR = NJ.indexOf('RightUpLeg'), sg = Math.sign(JP.LeftUpLeg.x - xc) || 1, ANCHO_E = +(process.env.ENTRE_ANCHO || 0.035);
    for (let g = 0; g < ng; g++) { const dx = Math.abs(GP[g * 3] - xc), z = Math.max(zEnt[g], zona[g]) * (1 - sm((dx - 0.04) / 0.03)); if (!(z > 0) || iL < 0 || iR < 0) continue; const m = P[g], L0 = m.get(iL) || 0, R0 = m.get(iR) || 0, T = L0 + R0; if (T < 1e-4) continue;
      const u = Math.min(1, Math.max(0, ((GP[g * 3] - xc) * sg + ANCHO_E) / (2 * ANCHO_E))), sL = u * u * (3 - 2 * u), L1 = L0 + (T * sL - L0) * z, R1 = T - L1;
      const q = new Map(m); q.set(iL, L1); q.set(iR, R1); P[g] = q; } }
  // (de vuelta a cuatro huesos por punto, los que más pesan, sumando uno)
  let cambia = 0, maxd = 0;
  for (let i = 0; i < n; i++) { const g = grupo[i]; if (!zona[g]) continue;
    const top = [...P[g]].filter(([, w]) => w > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((a, [, w]) => a + w, 0) || 1;
    const antes = new Map(); for (let c = 0; c < 4; c++) if (we[i * 4 + c] > 0) antes.set(jo[i * 4 + c], we[i * 4 + c]);
    for (let c = 0; c < 4; c++) { jo[i * 4 + c] = top[c] ? top[c][0] : 0; we[i * 4 + c] = top[c] ? top[c][1] / s : 0; }
    let d = 0; for (const [j, w] of top) d += Math.abs(w / s - (antes.get(j) || 0)); for (const [j, w] of antes) if (!top.some(([k]) => k === j)) d += w; maxd = Math.max(maxd, d / 2); cambia++; }
  JO.setArray(jo); WE.setArray(we);
  // (cómo queda el centro: la pierna izquierda y la derecha a media nalga)
  const L = NJ.indexOf('LeftUpLeg'), Rr = NJ.indexOf('RightUpLeg'); let sl = 0, sr = 0, c0 = 0;
  for (let g = 0; g < ng; g++) if (zona[g] > 0.9 && Math.abs(GP[g * 3] - xc) < 0.008 && Math.abs(GP[g * 3 + 1] - yC + 0.12) < 0.04) { sl += P[g].get(L) || 0; sr += P[g].get(Rr) || 0; c0++; }
  log(`culo: ${cambia} puntos con los pesos simétricos y suaves (${sim} con gemelo, ${lejos} sin él; ${vueltas} vueltas; lo que más cambia, ${(maxd * 100).toFixed(0)} %); en el centro, pierna izquierda ${(sl / Math.max(1, c0)).toFixed(2)} y derecha ${(sr / Math.max(1, c0)).toFixed(2)}`);
}
