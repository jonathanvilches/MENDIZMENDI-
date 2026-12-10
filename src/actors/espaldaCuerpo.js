// LA ESPALDA DEL PELOTARI NUEVO, EN V (6 dic 2026, el autor: «el personaje actual tiene más músculo en el riñón, en la parte
// de los riñones, que en la parte de la espalda, que en la musculatura de la espalda»). La malla de Meshy tiene el tronco como
// un barril: a la altura de los riñones es casi tan ancho como en los hombros y abulta por detrás y por los lados, y la
// espalda alta —dorsales y trapecio— queda plana. Al cargar el modelo, en la postura con que se pegó la piel, cada punto del
// tronco se acerca o se aleja del eje de la columna según su altura:
//  · en los riñones (de la cadera a algo más de un tercio del tronco), la cintura un 14 % más estrecha y la parte de atrás un
//    16 % más plana;
//  · en la espalda alta (de la mitad a los omóplatos), los dorsales un 9 % más anchos y la espalda un 11 % más llena por detrás.
// Los brazos, el cuello y las piernas no se tocan (lo que pesa en sus huesos). Las normales se quedan como estaban: el
// cambio es suave y, recalculadas, salían costuras en los cortes de la textura.
import * as THREE from 'three';

const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// (una campana de a a d que vale 1 entre b y c)
const campana = (h, a, b, c, d) => h <= a || h >= d ? 0 : h < b ? liso((h - a) / (b - a)) : h > c ? 1 - liso((h - c) / (d - c)) : 1;

export function espaldaEnV(mesh) {
  const g = mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = mesh.skeleton;
  if (!pos || !si || !sw || !sk || g.userData?.espaldaV != null || globalThis.__sinEspaldaV) return false;
  const idx = {}; sk.bones.forEach((b, i) => { idx[b.name.replace(/^mixamorig:?/, '')] = i; });
  const P = (n) => idx[n] == null ? null : new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[idx[n]].clone().invert());
  const cad = P('Hips'), hi = P('LeftArm'), hd = P('RightArm'), sp = [P('Spine'), P('Spine1'), P('Spine2')].filter(Boolean);
  if (!cad || !hi || !hd || !sp.length) return false;
  const y0 = cad.y, y1 = (hi.y + hd.y) / 2, alto = y1 - y0; if (!(alto > 0)) return false;
  // (el eje de la columna a cada altura: x en medio de los hombros; z, el de los huesos de la espalda)
  const ejes = [cad, ...sp].sort((a, b) => a.y - b.y), xc = (hi.x + hd.x) / 2;
  const zEje = (y) => { if (y <= ejes[0].y) return ejes[0].z; for (let i = 1; i < ejes.length; i++) if (y <= ejes[i].y) { const u = (y - ejes[i - 1].y) / (ejes[i].y - ejes[i - 1].y); return ejes[i - 1].z + (ejes[i].z - ejes[i - 1].z) * u; } return ejes[ejes.length - 1].z; };
  // (hacia dónde mira: la punta del pie, por delante del tobillo)
  const pie = P('LeftFoot'), punta = P('LeftToeBase'), frente = pie && punta && punta.z < pie.z ? -1 : 1;
  // (lo que no es tronco: brazos, cuello y cabeza, piernas)
  const fuera = new Set(Object.entries(idx).filter(([n]) => /(Arm|ForeArm|Hand|Neck|Head|UpLeg|Leg|Foot|Toe|Deltoid)/.test(n)).map(([, i]) => i));
  const bind = mesh.bindMatrix, inv = mesh.bindMatrixInverse, v = new THREE.Vector3(); let n = 0;
  for (let i = 0; i < pos.count; i++) {
    let wf = 0; for (let k = 0; k < 4; k++) if (fuera.has(si.getComponent(i, k))) wf += sw.getComponent(i, k);
    if (wf > 0.35) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind);
    const h = (v.y - y0) / alto; if (h < -0.05 || h > 1.02) continue;
    const k = 1 - wf / 0.35, rin = campana(h, -0.02, 0.1, 0.32, 0.5) * k, alta = campana(h, 0.42, 0.58, 0.82, 0.98) * k;
    if (!rin && !alta) continue;
    const zc = zEje(v.y), atras = (v.z - zc) * frente < 0;
    const sx = 1 - 0.14 * rin + 0.09 * alta, sz = atras ? 1 - 0.16 * rin + 0.11 * alta : 1 - 0.05 * rin;
    v.x = xc + (v.x - xc) * sx; v.z = zc + (v.z - zc) * sz;
    v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); n++;
  }
  pos.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); g.userData = { ...(g.userData || {}), espaldaV: n };
  return n;
}

// LOS MÚSCULOS DE LA ESPALDA, BAJO LA CAMISETA (10 dic 2026; el autor: «hay todavía cosas que podemos mejorar, como los músculos de la
// espalda»). La camiseta de juego va pegada y en un pelotari se marca la espalda: la malla de Meshy la trae lisa, como una tabla. Al cargar
// el modelo, después de la V (espaldaEnV), en la postura con que se pegó la piel, cada punto de la espalda sale o entra unos milímetros
// según dónde está respecto a la columna:
//  · el surco de la columna, por el medio, de la cintura a los omóplatos (3,5 mm en los riñones, 2 mm arriba);
//  · los dos lomos a cada lado del surco en los riñones —los músculos que sujetan la espalda— (4 mm);
//  · los omóplatos, una placa a cada lado (3,5 mm), con su borde de dentro algo hundido (1,5 mm).
// Solo lo que mira hacia atrás y va con el tronco (no los brazos ni las piernas). Las normales no se recalculan enteras (salían costuras en
// los cortes de la textura): se les suma el cambio que el relieve hace en la superficie, contado por posición —los puntos repetidos de cada
// corte, juntos—, un poco exagerado (RELIEVE_LUZ) para que se lea de lejos, con la luz del frontón.
const RELIEVE_LUZ = 1.9;
const gauss = (x, s) => Math.exp(-(x * x) / (s * s));
export function espaldaMusculos(mesh) {
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = mesh.skeleton;
  if (!pos || !nor || !si || !sw || !sk || g.userData?.musculos != null || globalThis.__sinMusculos) return false;
  const idx = {}; sk.bones.forEach((b, i) => { idx[b.name.replace(/^mixamorig:?/, '')] = i; });
  const P = (n) => idx[n] == null ? null : new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[idx[n]].clone().invert());
  const cad = P('Hips'), hi = P('LeftArm'), hd = P('RightArm'), pie = P('LeftFoot'), punta = P('LeftToeBase');
  if (!cad || !hi || !hd) return false;
  const y0 = cad.y, xc = (hi.x + hd.x) / 2, frente = pie && punta && punta.z < pie.z ? -1 : 1;
  const fuera = new Set(Object.entries(idx).filter(([n]) => /(Arm|ForeArm|Hand|Neck|Head|UpLeg|Leg|Foot|Toe|Deltoid)/.test(n)).map(([, i]) => i));
  const bind = mesh.bindMatrix, inv = mesh.bindMatrixInverse, nb = new THREE.Matrix3().getNormalMatrix(bind), v = new THREE.Vector3(), n = new THREE.Vector3();
  // (el relieve en metros, hacia fuera: x, la distancia a la columna; y, la altura sobre la cadera)
  const relieve = (x, y) => {
    const ax = Math.abs(x);
    const surco = -(0.002 + 0.0015 * campana(y, -0.04, 0.02, 0.13, 0.22)) * campana(y, -0.06, 0.0, 0.25, 0.31) * gauss(ax, 0.012);
    const lomos = 0.004 * campana(y, -0.03, 0.02, 0.13, 0.2) * gauss(ax - 0.032, 0.017);
    const omo = 0.0035 * gauss(ax - 0.08, 0.03) * gauss(y - 0.215, 0.045), borde = -0.0015 * gauss(ax - 0.043, 0.01) * campana(y, 0.13, 0.17, 0.25, 0.29);
    return surco + lomos + omo + borde;
  };
  const N = pos.count, antes = new Float32Array(N * 3); for (let i = 0; i < N; i++) { antes[i * 3] = pos.getX(i); antes[i * 3 + 1] = pos.getY(i); antes[i * 3 + 2] = pos.getZ(i); }
  let cuantos = 0;
  for (let i = 0; i < N; i++) {
    let wf = 0; for (let k = 0; k < 4; k++) if (fuera.has(si.getComponent(i, k))) wf += sw.getComponent(i, k);
    if (wf > 0.3) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind); const y = v.y - y0; if (y < -0.08 || y > 0.34) continue;
    n.fromBufferAttribute(nor, i).applyMatrix3(nb).normalize(); const atras = -n.z * frente; if (atras < 0.25) continue;
    const d = relieve(v.x - xc, y) * liso((atras - 0.25) / 0.35) * (1 - wf / 0.3); if (Math.abs(d) < 1e-5) continue;
    v.addScaledVector(n, d).applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); cuantos++;
  }
  if (!cuantos) { g.userData = { ...(g.userData || {}), musculos: 0 }; return 0; }
  // (el cambio de la superficie: normales de cara, por posición, antes y después del relieve)
  const clave = new Int32Array(N), grupos = new Map(); let ng = 0;
  for (let i = 0; i < N; i++) { const k = `${Math.round(antes[i * 3] * 1e4)},${Math.round(antes[i * 3 + 1] * 1e4)},${Math.round(antes[i * 3 + 2] * 1e4)}`; let gi = grupos.get(k); if (gi == null) { gi = ng++; grupos.set(k, gi); } clave[i] = gi; }
  const NA = new Float32Array(ng * 3), ND = new Float32Array(ng * 3), id = g.index ? g.index.array : null, nt = id ? id.length / 3 : N / 3;
  const acum = (A, src, a, b, c) => {
    const ax = src(a, 0), ay = src(a, 1), az = src(a, 2), ux = src(b, 0) - ax, uy = src(b, 1) - ay, uz = src(b, 2) - az, wx = src(c, 0) - ax, wy = src(c, 1) - ay, wz = src(c, 2) - az;
    const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx; for (const q of [a, b, c]) { const gq = clave[q] * 3; A[gq] += cx; A[gq + 1] += cy; A[gq + 2] += cz; } };
  const de0 = (q, e) => antes[q * 3 + e], de1 = (q, e) => e === 0 ? pos.getX(q) : e === 1 ? pos.getY(q) : pos.getZ(q);
  for (let t = 0; t < nt; t++) { const a = id ? id[t * 3] : t * 3, b = id ? id[t * 3 + 1] : t * 3 + 1, c = id ? id[t * 3 + 2] : t * 3 + 2; acum(NA, de0, a, b, c); acum(ND, de1, a, b, c); }
  const t0 = new THREE.Vector3(), t1 = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const gq = clave[i] * 3; t0.set(NA[gq], NA[gq + 1], NA[gq + 2]); t1.set(ND[gq], ND[gq + 1], ND[gq + 2]); if (t0.lengthSq() < 1e-20 || t1.lengthSq() < 1e-20) continue;
    t0.normalize(); t1.normalize(); if (t0.distanceToSquared(t1) < 1e-10) continue;
    n.fromBufferAttribute(nor, i).addScaledVector(t1.sub(t0), RELIEVE_LUZ).normalize(); nor.setXYZ(i, n.x, n.y, n.z);
  }
  pos.needsUpdate = true; nor.needsUpdate = true; g.computeBoundingSphere(); g.userData = { ...(g.userData || {}), musculos: cuantos };
  return cuantos;
}
