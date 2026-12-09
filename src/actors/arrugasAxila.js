// LAS ARRUGAS DE LA CAMISETA EN LAS AXILAS (10 dic 2026; el autor: «Ponte con las arrugas de las axilas»; antes, «las arrugas en
// las axilas, todo lo quiero perfecto»). Una camiseta de verdad se arruga donde la tela se encoge o tira, y en la axila depende
// de hacia dónde va el brazo:
//  · brazo arriba (la celebración, el gancho, la volea): el costado tira hacia la axila y salen pliegues largos que bajan de la
//    axila hacia la cintura, por delante y por detrás; la manga se recoge en anillos sobre el hombro;
//  · brazo adelante o cruzado (la derecha, el saque): se cierra el pliegue de delante de la axila (la tela se junta en pliegues
//    que salen de la axila hacia el pecho) y por detrás tira hacia el omóplato;
//  · brazo atrás (el armado): al revés, se junta por detrás y tira por delante.
// Aquí no se pintan unas arrugas fijas: se mide, en cada punto de la camiseta alrededor de la axila y en cada imagen, cuánto se
// encoge o se estira la tela con la postura de ese momento (con los mismos huesos y pesos que la mueven), en dos direcciones: la
// que sale de la axila hacia fuera y la que la rodea. Y salen dos familias de pliegues:
//  · los que salen de la axila como los radios de una rueda: donde la tela se encoge al rodear la axila, o donde tira hacia fuera
//    (al estirarse una tela, se encoge de lado y se arruga a lo largo);
//  · los que la rodean como anillos: donde se encoge hacia fuera (la manga que se recoge) o tira al rodearla.
// Los pliegues se dibujan en la luz de la tela (su relieve, unos milímetros, y un poco más de sombra en el fondo de cada pliegue),
// no en la forma de la malla; con la postura de reposo no hay ninguno. Se apagan de lejos, donde serían más finos que la pantalla.
//
// Al cargar el modelo (arrugasAxila, una vez): el fondo de cada axila (donde se juntan el costado, que mira hacia fuera, y la cara
// interna de la manga, que mira hacia el cuerpo, como en tools/pelotari-axilas.mjs); alrededor, la tela desplegada en un plano con
// el fondo en el centro (un mapa exponencial: cada punto, a su distancia por la superficie y en su dirección desde el fondo, con
// delante hacia +x y hacia el centro del cuerpo hacia +y en los dos lados); y en cada punto, cómo cambia el peso de cada uno de
// sus huesos al moverse por la superficie (lo que hace que la piel se estire al moverse los huesos). Cada imagen (en la tarjeta
// gráfica): el estiramiento en las dos direcciones, con los huesos de esa imagen.
// EN OBRAS (9 dic 2026, noche): el estiramiento ya se mide bien, pero los pliegues aún no se ven como una tela de verdad; el juego no los
// pone salvo con globalThis.__arrugas (glbChar.js, loadMeshy), para probarlos con tools/pelotari-arrugas-ver.mjs.
import * as THREE from 'three';

const liso =(a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nom = (b) => b.name.replace(/^mixamorig:?/, '');

/** Prepara las arrugas de las axilas en la malla de la camiseta (atributos arrU, arrR, arrGx, arrGy, arrGz). Devuelve
 *  cuántos puntos tienen arrugas (0 si no encuentra las axilas). */
export function arrugasAxila(mesh, { radio = 0.19, log = null } = {}) {
  const g = mesh.geometry;
  if (g.attributes.arrU) return -1;
  const P = g.attributes.position, Nr = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, n = P.count, sk = mesh.skeleton;
  const I = g.index ? g.index.array : null;
  if (!I || !Nr || !SI || !sk) return 0;
  const B = mesh.bindMatrix, Bn = new THREE.Matrix3().getNormalMatrix(B), v = new THREE.Vector3();
  // ---- los puntos, juntos por sitio (los repetidos de las costuras de la textura, uno), en el espacio de reposo
  const grp = new Int32Array(n), GP = [], GN = [], clave = new Map();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(B);
    const k = Math.round(v.x * 1e5) + ',' + Math.round(v.y * 1e5) + ',' + Math.round(v.z * 1e5);
    let gi = clave.get(k); if (gi === undefined) { gi = GP.length / 3; clave.set(k, gi); GP.push(v.x, v.y, v.z); GN.push(0, 0, 0); }
    grp[i] = gi; v.fromBufferAttribute(Nr, i).applyMatrix3(Bn).normalize(); GN[gi * 3] += v.x; GN[gi * 3 + 1] += v.y; GN[gi * 3 + 2] += v.z;
  }
  const ng = GP.length / 3;
  for (let gi = 0; gi < ng; gi++) { const l = Math.hypot(GN[gi * 3], GN[gi * 3 + 1], GN[gi * 3 + 2]) || 1; GN[gi * 3] /= l; GN[gi * 3 + 1] /= l; GN[gi * 3 + 2] /= l; }
  const rep = new Int32Array(ng).fill(-1); for (let i = 0; i < n; i++) if (rep[grp[i]] < 0) rep[grp[i]] = i;
  const vecS = Array.from({ length: ng }, () => new Set());
  for (let t = 0; t < I.length; t += 3) { const a = grp[I[t]], b = grp[I[t + 1]], c = grp[I[t + 2]]; vecS[a].add(b).add(c); vecS[b].add(a).add(c); vecS[c].add(a).add(b); }
  const vec = vecS.map((s) => Int32Array.from(s));
  // ---- los huesos, en reposo; la escala del modelo (del hombro al codo, unos 28 cm)
  const hueso = (k) => { const j = sk.bones.findIndex((b) => nom(b) === k); return j < 0 ? null : new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[j].clone().invert()); };
  const AL = hueso('LeftArm'), FL = hueso('LeftForeArm'), AR = hueso('RightArm');
  if (!AL || !FL || !AR) return 0;
  const f = AL.distanceTo(FL) / 0.28, R = radio * f;
  const UX = new Float32Array(ng), UY = new Float32Array(ng), DU = new Float32Array(ng).fill(Infinity), LADO = new Int8Array(ng);
  const T1 = new Float32Array(ng * 3), T2 = new Float32Array(ng * 3);
  const X = (gi, k) => GP[gi * 3 + k], Nn = (gi, k) => GN[gi * 3 + k];
  let hechos = 0;
  for (const [L, A, sg] of [['Left', AL, 1], ['Right', AR, -1]]) {
    // ---- el fondo de la axila: cada punto del costado (mira hacia fuera) con el de la cara interna de la manga (mira hacia el
    // cuerpo) más cercano; el fondo, la pareja más alta a menos de 1,5 cm
    const cel = 0.015 * f, ck = (x, y, z) => Math.floor(x / cel) + ',' + Math.floor(y / cel) + ',' + Math.floor(z / cel), Tc = [], Bz = new Map();
    for (let gi = 0; gi < ng; gi++) {
      const x = X(gi, 0) * sg, y = X(gi, 1), z = X(gi, 2), nx = Nn(gi, 0) * sg;
      if (x < 0.05 * f || x > A.x * sg + 0.05 * f || y < A.y - 0.2 * f || y > A.y || Math.abs(z - A.z) > 0.12 * f) continue;
      if (nx > 0.3 && x < A.x * sg - 0.02 * f) Tc.push(gi); else if (nx < -0.3) { const k = ck(X(gi, 0), y, z); (Bz.get(k) || Bz.set(k, []).get(k)).push(gi); }
    }
    let ap = null, ymax = -Infinity;
    for (const t of Tc) {
      const x = X(t, 0), y = X(t, 1), z = X(t, 2); if (y <= ymax) continue;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const L2 = Bz.get((Math.floor(x / cel) + dx) + ',' + (Math.floor(y / cel) + dy) + ',' + (Math.floor(z / cel) + dz)); if (!L2) continue;
        for (const b of L2) if (Math.hypot(X(b, 0) - x, X(b, 1) - y, X(b, 2) - z) < cel && y > ymax) { ymax = y; ap = new THREE.Vector3((x + X(b, 0)) / 2, (y + X(b, 1)) / 2, (z + X(b, 2)) / 2); }
      }
    }
    if (!ap) { log?.(`arrugas: ${L}, no encuentro el fondo de la axila`); continue; }
    // ---- el plano del fondo: su normal (la media de alrededor: mira hacia abajo, al hueco de la axila); +x hacia delante y +y
    // hacia el centro del cuerpo
    const n0 = new THREE.Vector3();
    for (let gi = 0; gi < ng; gi++) if (Math.hypot(X(gi, 0) - ap.x, X(gi, 1) - ap.y, X(gi, 2) - ap.z) < 0.025 * f) n0.add(new THREE.Vector3(Nn(gi, 0), Nn(gi, 1), Nn(gi, 2)));
    if (n0.lengthSq() < 1e-8) n0.set(0, -1, 0); n0.normalize();
    const t1 = new THREE.Vector3(0, 0, 1).addScaledVector(n0, -n0.z).normalize();
    const t2 = new THREE.Vector3(-sg, 0, 0).addScaledVector(n0, n0.x * sg).addScaledVector(t1, sg * t1.x).normalize();
    // ---- el mapa exponencial (Schmidt, Grimm y Wyvill, 2006): por orden de distancia desde el fondo, cada punto en el plano
    // a partir de los vecinos ya puestos (la media, pesada por cercanía, de dónde lo pone cada uno con su dirección), con la
    // dirección llevada de vecino en vecino por la superficie
    const dist = new Float64Array(ng).fill(Infinity), fin = new Uint8Array(ng), par = new Int32Array(ng).fill(-1);
    const ux = new Float32Array(ng), uy = new Float32Array(ng), f1 = new Float32Array(ng * 3), f2 = new Float32Array(ng * 3);
    const heap = []; const push = (gi, d) => { heap.push([d, gi]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
    const marco = (gi, a1, a2) => {   // (la dirección de a1, a2 llevada al plano del punto)
      const nx = Nn(gi, 0), ny = Nn(gi, 1), nz = Nn(gi, 2);
      let d = a1[0] * nx + a1[1] * ny + a1[2] * nz, bx = a1[0] - d * nx, by = a1[1] - d * ny, bz = a1[2] - d * nz, l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
      d = a2[0] * nx + a2[1] * ny + a2[2] * nz; let cx = a2[0] - d * nx, cy = a2[1] - d * ny, cz = a2[2] - d * nz; const e = cx * bx + cy * by + cz * bz; cx -= e * bx; cy -= e * by; cz -= e * bz; l = Math.hypot(cx, cy, cz) || 1;
      f1[gi * 3] = bx; f1[gi * 3 + 1] = by; f1[gi * 3 + 2] = bz; f2[gi * 3] = cx / l; f2[gi * 3 + 1] = cy / l; f2[gi * 3 + 2] = cz / l;
    };
    const semilla = new Uint8Array(ng);
    for (let gi = 0; gi < ng; gi++) {
      const dx = X(gi, 0) - ap.x, dy = X(gi, 1) - ap.y, dz = X(gi, 2) - ap.z;
      if (Math.hypot(dx, dy, dz) > 0.015 * f) continue;
      ux[gi] = dx * t1.x + dy * t1.y + dz * t1.z; uy[gi] = dx * t2.x + dy * t2.y + dz * t2.z;
      marco(gi, [t1.x, t1.y, t1.z], [t2.x, t2.y, t2.z]); semilla[gi] = 1; dist[gi] = Math.hypot(ux[gi], uy[gi]); push(gi, dist[gi]);
    }
    while (heap.length) {
      const [d, gi] = pop(); if (fin[gi] || d > dist[gi]) continue;
      if (!semilla[gi]) {
        // (dónde lo pone cada vecino ya puesto)
        let sx = 0, sy = 0, sw = 0;
        for (const h of vec[gi]) {
          if (!fin[h]) continue;
          const dx = X(gi, 0) - X(h, 0), dy = X(gi, 1) - X(h, 1), dz = X(gi, 2) - X(h, 2), l = Math.hypot(dx, dy, dz); if (l < 1e-9) continue;
          const nd = dx * Nn(h, 0) + dy * Nn(h, 1) + dz * Nn(h, 2), px = dx - nd * Nn(h, 0), py = dy - nd * Nn(h, 1), pz = dz - nd * Nn(h, 2), lp = Math.hypot(px, py, pz) || 1, k = l / lp;
          const a = (px * f1[h * 3] + py * f1[h * 3 + 1] + pz * f1[h * 3 + 2]) * k, b = (px * f2[h * 3] + py * f2[h * 3 + 1] + pz * f2[h * 3 + 2]) * k, w = 1 / (l * l);
          sx += (ux[h] + a) * w; sy += (uy[h] + b) * w; sw += w;
        }
        if (sw > 0) { ux[gi] = sx / sw; uy[gi] = sy / sw; }
        const p = par[gi]; marco(gi, [f1[p * 3], f1[p * 3 + 1], f1[p * 3 + 2]], [f2[p * 3], f2[p * 3 + 1], f2[p * 3 + 2]]);
      }
      fin[gi] = 1;
      if (d > R * 1.4) continue;
      for (const h of vec[gi]) {
        if (fin[h]) continue;
        const nd = d + Math.hypot(X(h, 0) - X(gi, 0), X(h, 1) - X(gi, 1), X(h, 2) - X(gi, 2));
        if (nd < dist[h]) { dist[h] = nd; par[h] = gi; push(h, nd); }
      }
    }
    // ---- lo de este lado: los puntos más cerca de este fondo que del otro, a menos del radio
    let cuantos = 0;
    for (let gi = 0; gi < ng; gi++) {
      if (!fin[gi]) continue; const du = Math.hypot(ux[gi], uy[gi]);
      if (du >= R || du >= DU[gi]) continue;
      DU[gi] = du; UX[gi] = ux[gi] / f; UY[gi] = uy[gi] / f; LADO[gi] = sg; cuantos++;
      for (let k = 0; k < 3; k++) { T1[gi * 3 + k] = f1[gi * 3 + k]; T2[gi * 3 + k] = f2[gi * 3 + k]; }
    }
    hechos += cuantos;
    log?.(`arrugas: ${L}, fondo en ${ap.toArray().map((x) => (x / f).toFixed(3)).join(' ')} (m); ${cuantos} puntos`);
  }
  if (!hechos) return 0;
  // ---- en cada punto de la zona: hacia dónde sale de la axila (en 3D) y cómo cambia el peso de cada uno de sus cuatro huesos al
  // moverse por la superficie (por mínimos cuadrados con los vecinos a dos saltos, pesados por cercanía)
  const wDe = (gi, bone) => { const i = rep[gi]; let s = 0; for (let c = 0; c < 4; c++) if (SI.getComponent(i, c) === bone) s += SW.getComponent(i, c); return s; };
  const aU = new Float32Array(n * 4), aR = new Float32Array(n * 4), gX = new Float32Array(n * 4), gY = new Float32Array(n * 4), gZ = new Float32Array(n * 4);
  const s2 = 2 * (0.012 * f) ** 2, anillo = new Map();
  const vecinos2 = (gi) => { let r = anillo.get(gi); if (r) return r; const s = new Set(vec[gi]); for (const h of vec[gi]) for (const k of vec[h]) s.add(k); s.delete(gi); r = Int32Array.from(s); anillo.set(gi, r); return r; };
  for (let i = 0; i < n; i++) {
    const gi = grp[i]; if (!LADO[gi]) continue;
    const du = Math.hypot(UX[gi], UY[gi]), m = 1 - liso(radio * 0.62, radio, du);
    if (m <= 0) continue;
    aU[i * 4] = UX[gi]; aU[i * 4 + 1] = UY[gi]; aU[i * 4 + 2] = m; aU[i * 4 + 3] = LADO[gi];
    // (la dirección que sale del fondo: la del punto en el plano, llevada a su sitio)
    let rx = UX[gi] * T1[gi * 3] + UY[gi] * T2[gi * 3], ry = UX[gi] * T1[gi * 3 + 1] + UY[gi] * T2[gi * 3 + 1], rz = UX[gi] * T1[gi * 3 + 2] + UY[gi] * T2[gi * 3 + 2];
    const lr = Math.hypot(rx, ry, rz); if (lr > 1e-9) { rx /= lr; ry /= lr; rz /= lr; } else { rx = T1[gi * 3]; ry = T1[gi * 3 + 1]; rz = T1[gi * 3 + 2]; }
    aR[i * 4] = rx; aR[i * 4 + 1] = ry; aR[i * 4 + 2] = rz; aR[i * 4 + 3] = f;
    // (el cambio de cada peso, en el plano del punto)
    const e1 = [T1[gi * 3], T1[gi * 3 + 1], T1[gi * 3 + 2]], e2 = [T2[gi * 3], T2[gi * 3 + 1], T2[gi * 3 + 2]], V = vecinos2(gi);
    for (let c = 0; c < 4; c++) {
      const bone = SI.getComponent(i, c); if (!(SW.getComponent(i, c) > 0)) continue;
      const w0 = wDe(gi, bone); let saa = 0, sab = 0, sbb = 0, saw = 0, sbw = 0;
      for (const h of V) {
        const dx = X(h, 0) - X(gi, 0), dy = X(h, 1) - X(gi, 1), dz = X(h, 2) - X(gi, 2), a = dx * e1[0] + dy * e1[1] + dz * e1[2], b = dx * e2[0] + dy * e2[1] + dz * e2[2];
        const w = Math.exp(-(dx * dx + dy * dy + dz * dz) / s2), dw = wDe(h, bone) - w0;
        saa += w * a * a; sab += w * a * b; sbb += w * b * b; saw += w * a * dw; sbw += w * b * dw;
      }
      const reg = 1e-9 * f * f, det = (saa + reg) * (sbb + reg) - sab * sab; if (!(Math.abs(det) > 1e-20)) continue;
      const ga = ((sbb + reg) * saw - sab * sbw) / det, gb = ((saa + reg) * sbw - sab * saw) / det;
      gX[i * 4 + c] = ga * e1[0] + gb * e2[0]; gY[i * 4 + c] = ga * e1[1] + gb * e2[1]; gZ[i * 4 + c] = ga * e1[2] + gb * e2[2];
    }
  }
  g.setAttribute('arrU', new THREE.BufferAttribute(aU, 4)); g.setAttribute('arrR', new THREE.BufferAttribute(aR, 4));
  g.setAttribute('arrGx', new THREE.BufferAttribute(gX, 4)); g.setAttribute('arrGy', new THREE.BufferAttribute(gY, 4)); g.setAttribute('arrGz', new THREE.BufferAttribute(gZ, 4));
  return hechos;
}

// (la fuerza de las arrugas en todo el juego: 1 normal, 0 sin ellas; y su relieve, en metros)
export const ARRUGAS = { value: 1 };
const VERT_PARS = /* glsl */`
#ifdef USE_SKINNING
attribute vec4 arrU; attribute vec4 arrR; attribute vec4 arrGx; attribute vec4 arrGy; attribute vec4 arrGz;
#endif
varying vec4 vArrU; varying vec3 vArrS;
`;
// (el estiramiento de la tela en las dos direcciones con los huesos de ahora: la derivada de la piel, la de siempre —cada punto
// con la mezcla de sus huesos—, a lo largo de cada dirección: la mezcla de los giros más lo que separa a los huesos por lo que
// cambia cada peso; en el espacio de reposo, sin la escala del modelo)
const VERT = /* glsl */`
vArrU = vec4( 0.0 ); vArrS = vec3( 1.0, 1.0, 1.0 );
#ifdef USE_SKINNING
if ( arrU.z > 0.0 ) {
  vec4 aXb = bindMatrix * vec4( position, 1.0 );
  vec3 aQ0 = ( boneMatX * aXb ).xyz, aQ1 = ( boneMatY * aXb ).xyz, aQ2 = ( boneMatZ * aXb ).xyz, aQ3 = ( boneMatW * aXb ).xyz;
  vec3 aQm = skinWeight.x * aQ0 + skinWeight.y * aQ1 + skinWeight.z * aQ2 + skinWeight.w * aQ3;
  mat3 aM = skinWeight.x * mat3( boneMatX ) + skinWeight.y * mat3( boneMatY ) + skinWeight.z * mat3( boneMatZ ) + skinWeight.w * mat3( boneMatW );
  vec3 aN = normalize( mat3( bindMatrix ) * normal ), aRd = arrR.xyz, aCd = normalize( cross( aN, aRd ) );
  vec4 aGr = arrGx * aRd.x + arrGy * aRd.y + arrGz * aRd.z, aGc = arrGx * aCd.x + arrGy * aCd.y + arrGz * aCd.z;
  vec3 aFr = aM * aRd + ( aQ0 - aQm ) * aGr.x + ( aQ1 - aQm ) * aGr.y + ( aQ2 - aQm ) * aGr.z + ( aQ3 - aQm ) * aGr.w;
  vec3 aFc = aM * aCd + ( aQ0 - aQm ) * aGc.x + ( aQ1 - aQm ) * aGc.y + ( aQ2 - aQm ) * aGc.z + ( aQ3 - aQm ) * aGc.w;
  mat3 aBi = mat3( bindMatrixInverse );
  vArrS = vec3( length( aBi * aFr ), length( aBi * aFc ), arrR.w / length( aBi[ 0 ] ) );
  vArrU = arrU;
}
#endif
`;
const FRAG_PARS = /* glsl */`
varying vec4 vArrU; varying vec3 vArrS;
uniform float uArrugas;
// (el relieve de los pliegues, de -1 a 1, en el plano de la axila, en metros: los radios —13 alrededor, ondulados y de largo y
// fuerza distintos, como los de una tela— y los anillos, cada 2,8 cm)
float arrH( vec2 U, float wR, float wC ) {
  float d = length( U ), th = atan( U.y, U.x );
  float ph = 13.0 * th + 0.9 * sin( 2.0 * th + 24.0 * d ) + 0.55 * sin( 5.0 * th + 1.3 );
  float am = 0.62 + 0.38 * sin( 3.0 * th + 1.7 ) * sin( 7.0 * th + 0.4 );
  float lg = 0.135 * ( 0.72 + 0.28 * sin( 4.0 * th + 2.1 ) );
  float hr = sin( ph ) * am * smoothstep( 0.012, 0.035, d ) * ( 1.0 - smoothstep( lg * 0.5, lg, d ) );
  float pc = d * 224.4 + 0.8 * sin( 3.0 * th ) + 0.5 * sin( 5.0 * th + 1.0 );
  float hc = sin( pc ) * ( 0.7 + 0.3 * sin( 2.0 * th + 0.6 ) ) * smoothstep( 0.006, 0.02, d ) * ( 1.0 - smoothstep( 0.06, 0.11, d ) );
  return wR * hr + wC * hc;
}
`;
// (en la luz: el relieve como una normal torcida —Mikkelsen, 2010, con las derivadas de la pantalla— y la sombra del fondo de cada
// pliegue en el color y en la luz propia)
const FRAG = /* glsl */`
#include <normal_fragment_maps>
float arrCav = 1.0; vec3 arrMapa = vec3( -1.0 );
if ( vArrU.z > 0.001 && uArrugas > 0.0 ) {
  vec2 aU = vArrU.xy; float aD = max( length( aU ), 0.004 );
  float aSr = vArrS.x, aSc = vArrS.y;
  float aWr = min( 1.0, smoothstep( 0.02, 0.2, 1.0 - aSc ) + 0.7 * smoothstep( 0.04, 0.35, aSr - 1.0 ) );
  float aWc = min( 1.0, smoothstep( 0.02, 0.2, 1.0 - aSr ) + 0.7 * smoothstep( 0.04, 0.35, aSc - 1.0 ) );
  vec2 aUx = dFdx( aU ), aUy = dFdy( aU ); float aPx = max( length( aUx ), length( aUy ) );
  if ( uArrugas > 1.5 ) { arrMapa = vec3( aWr, aWc, 0.0 ) * vArrU.z + vec3( 0.25 ) * ( 1.0 - vArrU.z ); aWr = 0.0; aWc = 0.0; }
  if ( uArrugas > 2.5 ) arrMapa = mix( vec3( 0.25 ), clamp( vec3( 0.5 + 1.5 * ( aSr - 1.0 ), 0.5 + 1.5 * ( aSc - 1.0 ), 0.5 ), 0.0, 1.0 ), vArrU.z );
  aWr *= vArrU.z * uArrugas * ( 1.0 - smoothstep( 0.15, 0.32, aPx * 13.0 / ( 6.2832 * aD ) ) );
  aWc *= vArrU.z * uArrugas * ( 1.0 - smoothstep( 0.15, 0.32, aPx / 0.028 ) );
  if ( aWr + aWc > 0.005 ) {
    float aE = 0.0012, aH0 = arrH( aU, aWr, aWc );
    vec2 aG = vec2( arrH( aU + vec2( aE, 0.0 ), aWr, aWc ) - aH0, arrH( aU + vec2( 0.0, aE ), aWr, aWc ) - aH0 ) / aE;
    float aK = vArrS.z * 0.0032;
    vec2 aDh = vec2( dot( aG, aUx ), dot( aG, aUy ) ) * aK;
    vec3 aP = - vViewPosition, aSx = dFdx( aP ), aSy = dFdy( aP ), aR1 = cross( aSy, normal ), aR2 = cross( normal, aSx );
    float aDet = dot( aSx, aR1 ) * faceDirection;
    normal = normalize( abs( aDet ) * normal - sign( aDet ) * ( aDh.x * aR1 + aDh.y * aR2 ) );
    arrCav = 1.0 - 0.3 * clamp( - aH0, 0.0, 1.0 );
    diffuseColor.rgb *= arrCav;
  }
}
`;
/** Las arrugas en el material de la camiseta (encima de lo que ya cambie su onBeforeCompile). */
export function pielArrugas(m) {
  if (!m || m.userData.arrugas) return m;
  m.userData.arrugas = true; m.userData.uArrugas = ARRUGAS;
  const prev = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    // (después de la piel, con lo que haya hecho con ella otro sombreador: los huesos de este punto siguen a mano)
    if (!sh.vertexShader.includes('#include <project_vertex>') || !sh.fragmentShader.includes('#include <normal_fragment_maps>') || !sh.fragmentShader.includes('#include <lights_physical_fragment>')) return;
    sh.uniforms.uArrugas = ARRUGAS;
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + VERT_PARS)
      .replace('#include <project_vertex>', VERT + '\n#include <project_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <normal_fragment_maps>', FRAG)
      // (la luz propia, ya leída de su textura —el trozo de la textura lo despliega sharpMap—, justo antes de la luz)
      .replace('#include <lights_physical_fragment>', 'totalEmissiveRadiance *= arrCav; if ( arrMapa.x >= 0.0 ) { totalEmissiveRadiance = arrMapa; diffuseColor.rgb = vec3( 0.0 ); }\n#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|arrugas'; };
  m.needsUpdate = true;
  return m;
}
