// LA ESPALDA DEL PELOTARI NUEVO, EN V (6 dic 2026, el autor: «el personaje actual tiene más músculo en el riñón, en la parte
// de los riñones, que en la parte de la espalda, que en la musculatura de la espalda»). La malla de Meshy tiene el tronco como
// un barril: a la altura de los riñones es casi tan ancho como en los hombros y abulta por detrás y por los lados, y la
// espalda alta —dorsales y trapecio— queda plana. Al cargar el modelo, en la postura con que se pegó la piel, cada punto del
// tronco se acerca o se aleja del eje de la columna según su altura:
//  · en los riñones (de la cadera a algo más de la mitad del tronco), la cintura un 5 % más estrecha y la parte de atrás un 11 % más
//    plana (hasta el 10 dic, un 14 y un 16 %: la cadera sobresalía como un bulto);
//  · en la espalda alta (de la mitad a los omóplatos), los dorsales un 5 % más anchos y la espalda un 8 % más llena por detrás.
// Los brazos, el cuello y las piernas no se tocan (lo que pesa en sus huesos). Las normales se quedan como estaban: el
// cambio es suave y, recalculadas, salían costuras en los cortes de la textura.
import * as THREE from 'three';

const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// (una campana de a a d que vale 1 entre b y c)
const campana = (h, a, b, c, d) => h <= a || h >= d ? 0 : h < b ? liso((h - a) / (b - a)) : h > c ? 1 - liso((h - c) / (d - c)) : 1;

const V_CINTURA = 0.05, V_DORSAL = 0.05, V_CADERA = 0.06, V_LAT = +(globalThis.__vLat ?? 0.2), V_PEC = +(globalThis.__vPec ?? 0.05);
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
    const h = (v.y - y0) / alto; if (h < -0.05 || h > 1.12) continue;
    // (10 dic 2026, el autor, con una foto de frente: «la diferencia entre los dorsales y la cadera es como un bulto y es demasiado». Medido en
    // reposo, de medio ancho: la cadera 16,4 cm, la cintura 13,1 y los dorsales 16,5 —3,5 cm por lado en 12 cm de alto, y la cintura se
    // estrechaba ya desde la cadera, un escalón—. Ahora la cintura, solo un 5 % (unos 15 cm), empezando en nada a la altura de la cadera; los
    // dorsales, un 5 % más; y la espalda, algo menos plana abajo y menos llena arriba. De la cadera a los dorsales, una curva suave)
    // (y los dorsales, ensanchando hasta la axila y fundiéndose con ella —el autor: «los dorsales se funden con la axila. No son como un
    // bulto»—: antes llegaban a lo más ancho a media espalda y volvían a estrecharse antes de la axila, un bulto debajo del brazo; ahora
    // crecen sin parar hasta ella y se apagan solo donde la piel ya va con el brazo)
    const k = 1 - wf / 0.35, rin = campana(h, 0.0, 0.18, 0.3, 0.55) * k, alta = campana(h, 0.36, 0.86, 1.1, 1.3) * (1 - liso(wf / 0.35));
    if (!rin && !alta) continue;
    const zc = zEje(v.y), atras = (v.z - zc) * frente < 0;
    const sx = 1 - V_CINTURA * rin + V_DORSAL * alta, sz = atras ? 1 - 0.11 * rin + 0.08 * alta : 1 - 0.03 * rin;
    v.x = xc + (v.x - xc) * sx; v.z = zc + (v.z - zc) * sz;
    v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); n++;
  }
  // (LA CADERA, POR LOS LADOS. El autor, 10 dic 2026, con la foto de una espalda de verdad: la cintura va derecha al pantalón y la cadera no
  // sobresale por encima. Medido, de medio ancho: la cadera 16,4 cm a su altura y 17 cm 6 cm más abajo, sobre una cintura de 14,5: asomaba
  // como un bulto por debajo del bajo de la camiseta. Ahora, de 2 cm por encima de la cadera a 15 cm por debajo, lo de fuera de cada lado se
  // acerca al centro hasta un 6 %; por dentro de las piernas —la entrepierna— y los brazos, nada)
  const brazo = new Set(Object.entries(idx).filter(([nm]) => /(Arm|ForeArm|Hand)/.test(nm)).map(([, i]) => i));
  for (let i = 0; i < pos.count; i++) {
    let wb = 0; for (let k = 0; k < 4; k++) if (brazo.has(si.getComponent(i, k))) wb += sw.getComponent(i, k);
    if (wb > 0.01) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind);
    const h = (v.y - y0) / alto, cad = campana(h, -0.55, -0.32, -0.05, 0.12); if (!cad) continue;
    const dx = v.x - xc, lat = liso((Math.abs(dx) - 0.06) / 0.06); if (!lat) continue;
    v.x = xc + dx * (1 - V_CADERA * cad * lat); v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); n++;
  }
  // (LOS DORSALES, MÁS ANCHOS QUE EL PECHO. El autor, 10 dic 2026, con un dibujo de anatomía —el pectoral mayor y el dorsal ancho—: «no has
  // corregido que los pectorales son más anchos que los dorsales». En el cuerpo de verdad el dorsal es lo más ancho del tronco: nace en la
  // axila y baja en cuña hasta la cintura, y de frente asoma por detrás del pecho; el pectoral acaba en la axila, metido en ella. Medido en
  // reposo, de medio ancho: la cadera 15,6 cm, la cintura 14,4 y los dorsales 15,5 —ni un centímetro más que la cadera—. Ahora, por detrás
  // y por los lados, los dorsales salen hasta un V_LAT más (lo más, de 27 a 33 cm sobre la cadera, justo bajo la axila; de ahí a la cintura,
  // a menos, en línea, sin escalón); y por delante, junto a la axila, el borde de fuera del pecho se recoge un V_PEC. Lo que va con el
  // brazo se mueve menos cuanto más va con él: así el pecho y el dorsal se funden con la axila, sin arruga. Visto de frente y de espalda
  // con 0, 0,1 y 0,2: con 0,2 la espalda queda en V, lo más ancho bajo la axila y estrechándose hasta la cintura, como en el dibujo)
  const brazoL = new Set(Object.entries(idx).filter(([nm]) => /(Arm|ForeArm|Hand|Deltoid)/.test(nm)).map(([, i]) => i)), piernas = new Set(Object.entries(idx).filter(([nm]) => /(UpLeg|Leg|Foot|Toe|Neck|Head)/.test(nm)).map(([, i]) => i));
  for (let i = 0; i < pos.count; i++) {
    let wa = 0, wl = 0; for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k), w = sw.getComponent(i, k); if (brazoL.has(b)) wa += w; else if (piernas.has(b)) wl += w; }
    if (wa > 0.75 || wl > 0.3) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind);
    const y = v.y - y0, lat = campana(y, 0.1, 0.27, 0.33, 0.41), pec = campana(y, 0.23, 0.29, 0.36, 0.43); if (!lat && !pec) continue;
    const zc = zEje(v.y), u = (v.z - zc) * frente, atras = 1 - liso((u + 0.03) / 0.07), fa = 1 - liso(wa / 0.75), dx = v.x - xc;
    const lado = liso((Math.abs(dx) - 0.07) / 0.06);
    const k = 1 + V_LAT * lat * atras * fa - V_PEC * pec * (1 - atras) * lado * fa;
    if (k === 1) continue;
    v.x = xc + dx * k; v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); n++;
  }
  pos.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); g.userData = { ...(g.userData || {}), espaldaV: n };
  return n;
}

// LOS MÚSCULOS DE LA ESPALDA, BAJO LA CAMISETA (10 dic 2026; el autor: «hay todavía cosas que podemos mejorar, como los músculos de la
// espalda»). La camiseta de juego va pegada y en un pelotari se marca la espalda: la malla de Meshy la trae lisa, como una tabla. Al cargar
// el modelo, después de la V (espaldaEnV), en la postura con que se pegó la piel, cada punto de la espalda sale o entra unos milímetros
// según dónde está respecto a la columna:
//  · el surco de la columna, por el medio, de la cintura hasta el cuello (3,5 mm en los riñones, 2 mm arriba);
//  · los dos lomos a cada lado del surco en los riñones —los músculos que sujetan la espalda— (4 mm);
//  · los omóplatos, una placa a cada lado (3,5 mm), a la altura de la axila y algo más arriba —hasta el 10 dic iban más abajo, bajo la
//    raya—, con su borde de dentro algo hundido (1,5 mm).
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
    // (el surco, desde 2 cm por encima de la cadera —el bajo de la camiseta va de 1,5 a 3 cm por debajo de ella—: llegaba hasta el bajo y la
    // camiseta se metía en él, un pico hacia arriba en medio de la espalda; la tela, suelta abajo, no marca la columna)
    const surco = -(0.002 + 0.0015 * campana(y, 0.02, 0.06, 0.13, 0.22)) * campana(y, 0.02, 0.08, 0.36, 0.45) * gauss(ax, 0.012);
    const lomos = 0.004 * campana(y, 0.0, 0.04, 0.13, 0.2) * gauss(ax - 0.032, 0.017);
    const omo = 0.0035 * gauss(ax - 0.095, 0.035) * gauss(y - 0.29, 0.06), borde = -0.0015 * gauss(ax - 0.05, 0.01) * campana(y, 0.18, 0.23, 0.35, 0.4);
    return surco + lomos + omo + borde;
  };
  const N = pos.count, antes = new Float32Array(N * 3); for (let i = 0; i < N; i++) { antes[i * 3] = pos.getX(i); antes[i * 3 + 1] = pos.getY(i); antes[i * 3 + 2] = pos.getZ(i); }
  let cuantos = 0;
  for (let i = 0; i < N; i++) {
    let wf = 0; for (let k = 0; k < 4; k++) if (fuera.has(si.getComponent(i, k))) wf += sw.getComponent(i, k);
    if (wf > 0.3) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind); const y = v.y - y0; if (y < -0.08 || y > 0.47) continue;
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

// EL PANTALÓN, DE TELA Y NO DE PIEL (10 dic 2026; el autor: «toda la parte de los glúteos también hay que mejorarlo»). La malla de Meshy trae
// el pantalón blanco pegado como una piel: la raja entre los glúteos honda y el pliegue de debajo, marcados, como un culo desnudo pintado de
// blanco. La tela no entra en los huecos: va tensa de un glúteo al otro y por encima del pliegue. Al cargar el modelo, en la postura con que
// se pegó la piel, en cada corte horizontal de la parte de atrás —entre la cadera y la entrepierna, donde hay raja— y en cada corte vertical
// —de la cadera al muslo—, lo que queda hundido bajo la línea que va de un bulto al otro (su envolvente) sube hacia ella: un 92 % en la raja
// (hasta 4 cm) y un 85 % en el pliegue (hasta 2,5 cm); queda un hundido suave, el de la tela. Las normales siguen a la forma nueva.
const lineaArriba = (pts) => { // (la envolvente de arriba de unos puntos [a, d], ordenados por a: d(a) por la línea que los cubre)
  pts.sort((p, q) => p[0] - q[0]); const H = [];
  for (const p of pts) { while (H.length >= 2) { const [a1, d1] = H[H.length - 2], [a2, d2] = H[H.length - 1]; if ((a2 - a1) * (p[1] - d1) - (d2 - d1) * (p[0] - a1) >= 0) H.pop(); else break; } H.push(p); }
  return (a) => { if (H.length < 2 || a < H[0][0] || a > H[H.length - 1][0]) return -Infinity; let k = 1; while (k < H.length - 1 && H[k][0] < a) k++; const [a1, d1] = H[k - 1], [a2, d2] = H[k]; return a2 > a1 ? d1 + (d2 - d1) * (a - a1) / (a2 - a1) : Math.max(d1, d2); };
};
export function pantalonLiso(mesh) {
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = mesh.skeleton;
  if (!pos || !nor || !si || !sw || !sk || g.userData?.pantalon != null || globalThis.__sinPantalon) return false;
  const idx = {}; sk.bones.forEach((b, i) => { idx[b.name.replace(/^mixamorig:?/, '')] = i; });
  const P = (n) => idx[n] == null ? null : new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[idx[n]].clone().invert());
  const cad = P('Hips'), hi = P('LeftArm'), hd = P('RightArm'), pie = P('LeftFoot'), punta = P('LeftToeBase');
  if (!cad || !hi || !hd) return false;
  const y0 = cad.y, xc = (hi.x + hd.x) / 2, zc = cad.z, frente = pie && punta && punta.z < pie.z ? -1 : 1;
  const fuera = new Set(Object.entries(idx).filter(([n]) => /(Arm|ForeArm|Hand|Neck|Head|Deltoid)/.test(n)).map(([, i]) => i));
  const bind = mesh.bindMatrix, inv = mesh.bindMatrixInverse, v = new THREE.Vector3(), N = pos.count, R = [];
  for (let i = 0; i < N; i++) {
    let wf = 0; for (let k = 0; k < 4; k++) if (fuera.has(si.getComponent(i, k))) wf += sw.getComponent(i, k);
    if (wf > 0.05) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind); const y = v.y - y0, dx = v.x - xc, d = -(v.z - zc) * frente;
    if (y < -0.3 || y > 0.0 || Math.abs(dx) > 0.17 || d < 0.02) continue; R.push([i, dx, y, d]);
  }
  if (R.length < 50) { g.userData = { ...(g.userData || {}), pantalon: 0 }; return 0; }
  // (cortes cada 5 mm, de 1,5 cm de grueso: horizontales —a lo ancho, solo donde hay raja: puntos en medio— y verticales —a lo alto, por
  // debajo del bajo de la camiseta—)
  const PH = 0.005, cortes = (eje, a0, a1, filtro) => { const C = []; for (let c = a0; c <= a1 + 1e-9; c += PH) { const L = R.filter((r) => Math.abs(r[eje] - c) <= 0.0075 && filtro(r)); C.push({ c, f: L.length > 8 ? lineaArriba(L.map((r) => [r[eje === 2 ? 1 : 2], r[3]])) : null, medio: L.some((r) => Math.abs(r[1]) < 0.008) }); } return C; };
  const HZ = cortes(2, -0.3, 0.0, () => true), VE = cortes(1, -0.17, 0.17, (r) => r[2] < -0.03);
  const leer = (C, c, a) => { const f = (c - C[0].c) / PH, k = Math.max(0, Math.min(C.length - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - k)), A = C[k], B = C[k + 1];
    const va = A.f && (A.medio || C === VE) ? A.f(a) : -Infinity, vb = B.f && (B.medio || C === VE) ? B.f(a) : -Infinity; return Number.isFinite(va) && Number.isFinite(vb) ? va + (vb - va) * t : -Infinity; };
  const antes = new Float32Array(N * 3); for (let i = 0; i < N; i++) { antes[i * 3] = pos.getX(i); antes[i * 3 + 1] = pos.getY(i); antes[i * 3 + 2] = pos.getZ(i); }
  let cuantos = 0;
  for (const [i, dx, y, d] of R) {
    const raja = Math.min(0.04, Math.max(0, leer(HZ, y, dx) - d)) * 0.92 * (1 - liso((Math.abs(dx) - 0.04) / 0.03));
    const pliegue = y < -0.03 ? Math.min(0.025, Math.max(0, leer(VE, dx, y) - d)) * 0.85 : 0;
    const sube = Math.max(raja, pliegue) * campana(y, -0.3, -0.26, -0.01, 0.0) * (1 - liso((Math.abs(dx) - 0.13) / 0.04));
    if (sube < 1e-5) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind); v.z -= frente * sube; v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); cuantos++;
  }
  if (cuantos) { // (las normales, con el cambio de la superficie: normales de cara, por posición, antes y después)
    const clave = new Int32Array(N), grupos = new Map(); let ng = 0;
    for (let i = 0; i < N; i++) { const k = `${Math.round(antes[i * 3] * 1e4)},${Math.round(antes[i * 3 + 1] * 1e4)},${Math.round(antes[i * 3 + 2] * 1e4)}`; let gi = grupos.get(k); if (gi == null) { gi = ng++; grupos.set(k, gi); } clave[i] = gi; }
    const NA = new Float32Array(ng * 3), ND = new Float32Array(ng * 3), id = g.index ? g.index.array : null, nt = id ? id.length / 3 : N / 3;
    const acum = (A, src, a, b, c) => { const ax = src(a, 0), ay = src(a, 1), az = src(a, 2), ux = src(b, 0) - ax, uy = src(b, 1) - ay, uz = src(b, 2) - az, wx = src(c, 0) - ax, wy = src(c, 1) - ay, wz = src(c, 2) - az;
      const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx; for (const q of [a, b, c]) { const gq = clave[q] * 3; A[gq] += cx; A[gq + 1] += cy; A[gq + 2] += cz; } };
    const de0 = (q, e) => antes[q * 3 + e], de1 = (q, e) => e === 0 ? pos.getX(q) : e === 1 ? pos.getY(q) : pos.getZ(q);
    for (let t = 0; t < nt; t++) { const a = id ? id[t * 3] : t * 3, b = id ? id[t * 3 + 1] : t * 3 + 1, c = id ? id[t * 3 + 2] : t * 3 + 2; acum(NA, de0, a, b, c); acum(ND, de1, a, b, c); }
    const t0 = new THREE.Vector3(), t1 = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < N; i++) { const gq = clave[i] * 3; t0.set(NA[gq], NA[gq + 1], NA[gq + 2]); t1.set(ND[gq], ND[gq + 1], ND[gq + 2]); if (t0.lengthSq() < 1e-20 || t1.lengthSq() < 1e-20) continue;
      t0.normalize(); t1.normalize(); if (t0.distanceToSquared(t1) < 1e-10) continue; n.fromBufferAttribute(nor, i).add(t1.sub(t0)).normalize(); nor.setXYZ(i, n.x, n.y, n.z); }
    pos.needsUpdate = true; nor.needsUpdate = true; g.computeBoundingSphere();
  }
  g.userData = { ...(g.userData || {}), pantalon: cuantos };
  return cuantos;
}
