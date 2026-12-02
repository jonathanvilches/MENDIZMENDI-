// (copia para el juego de investigacion/pelotaris-nuevos/visor/cor.js: la usa actors/glbChar.js con el cuerpo nuevo)
// LA PIEL CON CENTROS DE GIRO (1 dic 2026; el autor: «el hombro se aplasta», y luego, con la de cuaterniones duales,
// «bultos»). Técnica de Le y Hodgins (2016, «Real-time skeletal skinning with optimized centers of rotation»):
//  - la piel de siempre mezcla las matrices de los huesos y, donde un punto va a medias entre la clavícula y el brazo, al
//    subir el brazo el punto se va hacia dentro: el hombro se hunde;
//  - la de cuaterniones duales mezcla los giros y no se hunde, pero gira cada punto alrededor de la articulación y lo que
//    queda entre los dos huesos se hincha como una bola;
//  - aquí cada punto gira con la mezcla de los giros (no se hunde) alrededor de SU centro de giro, que se mueve con la piel
//    de siempre (no se hincha). El centro de cada punto es la media de la malla que va con los mismos huesos y en la misma
//    proporción que él (la parecida pesa más), calculada una vez en reposo.
// Solo en la zona de los hombros (26 cm alrededor de la cabeza de cada húmero); el resto del cuerpo, como siempre.
const PARS = /* glsl */`
#ifdef USE_SKINNING
attribute vec4 corCentro;
uniform vec2 uCentros;
vec4 corQuat( mat3 m ) {
  float t = m[0][0] + m[1][1] + m[2][2]; float s;
  if ( t > 0.0 ) { s = sqrt( t + 1.0 ) * 2.0; return vec4( ( m[1][2] - m[2][1] ) / s, ( m[2][0] - m[0][2] ) / s, ( m[0][1] - m[1][0] ) / s, 0.25 * s ); }
  if ( m[0][0] > m[1][1] && m[0][0] > m[2][2] ) { s = sqrt( 1.0 + m[0][0] - m[1][1] - m[2][2] ) * 2.0; return vec4( 0.25 * s, ( m[1][0] + m[0][1] ) / s, ( m[2][0] + m[0][2] ) / s, ( m[1][2] - m[2][1] ) / s ); }
  if ( m[1][1] > m[2][2] ) { s = sqrt( 1.0 + m[1][1] - m[0][0] - m[2][2] ) * 2.0; return vec4( ( m[1][0] + m[0][1] ) / s, 0.25 * s, ( m[2][1] + m[1][2] ) / s, ( m[2][0] - m[0][2] ) / s ); }
  s = sqrt( 1.0 + m[2][2] - m[0][0] - m[1][1] ) * 2.0; return vec4( ( m[2][0] + m[0][2] ) / s, ( m[2][1] + m[1][2] ) / s, 0.25 * s, ( m[0][1] - m[1][0] ) / s );
}
vec4 corQ( mat4 M ) { return normalize( corQuat( mat3( M ) / length( M[0].xyz ) ) ); }
vec3 corRot( vec4 q, vec3 v ) { vec3 t = 2.0 * cross( q.xyz, v ); return v + q.w * t + cross( q.xyz, t ); }
#endif
`;
const BASE = /* glsl */`
#include <skinbase_vertex>
#ifdef USE_SKINNING
  vec4 crQ = vec4( 0.0, 0.0, 0.0, 1.0 );
  if ( corCentro.w > 0.5 ) {
    // (el giro mezclado, todos en el hemisferio del hueso que más pesa)
    vec4 q0 = corQ( boneMatX ), q1 = corQ( boneMatY ), q2 = corQ( boneMatZ ), q3 = corQ( boneMatW );
    vec4 ref = q0; float wm = skinWeight.x;
    if ( skinWeight.y > wm ) { ref = q1; wm = skinWeight.y; } if ( skinWeight.z > wm ) { ref = q2; wm = skinWeight.z; } if ( skinWeight.w > wm ) { ref = q3; }
    if ( dot( ref, q0 ) < 0.0 ) q0 = - q0; if ( dot( ref, q1 ) < 0.0 ) q1 = - q1; if ( dot( ref, q2 ) < 0.0 ) q2 = - q2; if ( dot( ref, q3 ) < 0.0 ) q3 = - q3;
    crQ = normalize( skinWeight.x * q0 + skinWeight.y * q1 + skinWeight.z * q2 + skinWeight.w * q3 );
  }
#endif
`;
const NORMAL = /* glsl */`
#ifdef USE_SKINNING
  float crF = corCentro.w > 1.5 ? uCentros.x : uCentros.y;
  vec3 crN0 = objectNormal;
  #ifdef USE_TANGENT
    vec3 crT0 = objectTangent;
  #endif
  %SKINNORMAL%
  if ( corCentro.w > 0.5 ) {
    objectNormal = normalize( mix( objectNormal, mat3( bindMatrixInverse ) * corRot( crQ, mat3( bindMatrix ) * crN0 ), crF ) );
    #ifdef USE_TANGENT
      objectTangent = normalize( mix( objectTangent, mat3( bindMatrixInverse ) * corRot( crQ, mat3( bindMatrix ) * crT0 ), crF ) );
    #endif
  }
#endif
`;
const POS = /* glsl */`
#ifdef USE_SKINNING
  vec3 crP0 = transformed;
  %SKINNING%
  if ( corCentro.w > 0.5 ) {
    vec4 cW = bindMatrix * vec4( corCentro.xyz, 1.0 );
    vec3 cL = ( boneMatX * cW * skinWeight.x + boneMatY * cW * skinWeight.y + boneMatZ * cW * skinWeight.z + boneMatW * cW * skinWeight.w ).xyz;
    vec3 pW = ( bindMatrix * vec4( crP0, 1.0 ) ).xyz;
    transformed = mix( transformed, ( bindMatrixInverse * vec4( corRot( crQ, pW - cW.xyz ) + cL, 1.0 ) ).xyz, crF );
  }
#endif
`;
/** Calcula el centro de giro de cada punto de la zona de los hombros (atributo corCentro: xyz y w = 1 si lo tiene). */
export function centrosHombro(mesh, THREE, RADIO = 0.26, SIG = 0.1, otras = []) {
  const g = mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = pos.count, sk = mesh.skeleton;
  const idx = g.index ? g.index.array : Array.from({ length: n }, (_, i) => i);
  const X = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix); X[3 * i] = v.x; X[3 * i + 1] = v.y; X[3 * i + 2] = v.z; }
  const cab = [], izq = []; for (const lado of ['Left', 'Right']) { const b = sk.bones.findIndex(o => o.name.replace(/[:]/g, '').endsWith(lado + 'Arm')); if (b >= 0) { cab.push(new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[b].clone().invert())); izq.push(lado === 'Left'); } }
  const zona = new Uint8Array(n);
  for (let i = 0; i < n; i++) for (const c of cab) { const dx = X[3 * i] - c.x, dy = X[3 * i + 1] - c.y, dz = X[3 * i + 2] - c.z; if (dx * dx + dy * dy + dz * dz < RADIO * RADIO) zona[i] = 1; }
  // (pesos de cada punto, dispersos: hueso -> peso)
  const W = i => { const o = new Map(); for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > 0) o.set(si.getComponent(i, c), (o.get(si.getComponent(i, c)) || 0) + w); } return o; };
  const Wv = new Array(n); for (let i = 0; i < n; i++) if (zona[i]) Wv[i] = W(i);
  // triángulos de la zona: área, centro y pesos medios
  const T = [];
  for (let f = 0; f < idx.length; f += 3) {
    const a = idx[f], b = idx[f + 1], c = idx[f + 2]; if (!zona[a] && !zona[b] && !zona[c]) continue;
    const ax = X[3 * b] - X[3 * a], ay = X[3 * b + 1] - X[3 * a + 1], az = X[3 * b + 2] - X[3 * a + 2], bx = X[3 * c] - X[3 * a], by = X[3 * c + 1] - X[3 * a + 1], bz = X[3 * c + 2] - X[3 * a + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, area = 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
    const m = new Map(); for (const k of [a, b, c]) for (const [bn, w] of (Wv[k] || W(k))) m.set(bn, (m.get(bn) || 0) + w / 3);
    T.push({ area, c: [(X[3 * a] + X[3 * b] + X[3 * c]) / 3, (X[3 * a + 1] + X[3 * b + 1] + X[3 * c + 1]) / 3, (X[3 * a + 2] + X[3 * b + 2] + X[3 * c + 2]) / 3], m });
  }
  // (y los de las otras piezas con el mismo esqueleto)
  for (const o of otras) {
    if (o === mesh || o.skeleton !== sk) continue;
    const go = o.geometry, po = go.attributes.position, io = go.index ? go.index.array : Array.from({ length: po.count }, (_, i) => i), so = go.attributes.skinIndex, wo = go.attributes.skinWeight;
    const Y = new Float32Array(po.count * 3); for (let i = 0; i < po.count; i++) { v.fromBufferAttribute(po, i).applyMatrix4(o.bindMatrix); Y[3 * i] = v.x; Y[3 * i + 1] = v.y; Y[3 * i + 2] = v.z; }
    const cerca = i => cab.some(c => (Y[3 * i] - c.x) ** 2 + (Y[3 * i + 1] - c.y) ** 2 + (Y[3 * i + 2] - c.z) ** 2 < RADIO * RADIO);
    for (let f = 0; f < io.length; f += 3) {
      const a = io[f], b = io[f + 1], c = io[f + 2]; if (!cerca(a) && !cerca(b) && !cerca(c)) continue;
      const ax = Y[3 * b] - Y[3 * a], ay = Y[3 * b + 1] - Y[3 * a + 1], az = Y[3 * b + 2] - Y[3 * a + 2], bx = Y[3 * c] - Y[3 * a], by = Y[3 * c + 1] - Y[3 * a + 1], bz = Y[3 * c + 2] - Y[3 * a + 2];
      const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, area = 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
      const m = new Map(); for (const k of [a, b, c]) for (let q = 0; q < 4; q++) { const w = wo.getComponent(k, q); if (w > 0) m.set(so.getComponent(k, q), (m.get(so.getComponent(k, q)) || 0) + w / 3); }
      T.push({ area, c: [(Y[3 * a] + Y[3 * b] + Y[3 * c]) / 3, (Y[3 * a + 1] + Y[3 * b + 1] + Y[3 * c + 1]) / 3, (Y[3 * a + 2] + Y[3 * b + 2] + Y[3 * c + 2]) / 3], m });
    }
  }
  // por cada pareja de huesos: los puntos y los triángulos que van con los dos
  const parV = new Map(), parT = new Map(), clave = (j, k) => j < k ? j * 4096 + k : k * 4096 + j;
  for (let i = 0; i < n; i++) if (zona[i]) { const e = [...Wv[i]]; for (let p = 0; p < e.length; p++) for (let q = p + 1; q < e.length; q++) if (e[p][1] * e[q][1] > 1e-5) { const K = clave(e[p][0], e[q][0]); if (!parV.has(K)) parV.set(K, []); parV.get(K).push(i); } }
  T.forEach((t, ti) => { const e = [...t.m]; for (let p = 0; p < e.length; p++) for (let q = p + 1; q < e.length; q++) if (e[p][1] * e[q][1] > 1e-5) { const K = clave(e[p][0], e[q][0]); if (!parT.has(K)) parT.set(K, []); parT.get(K).push(ti); } });
  const num = new Float64Array(n * 3), den = new Float64Array(n), s2 = SIG * SIG;
  for (const [K, vs] of parV) {
    const ts = parT.get(K); if (!ts) continue; const j = Math.floor(K / 4096), k = K % 4096;
    const tj = new Float64Array(ts.length), tk = new Float64Array(ts.length);
    ts.forEach((ti, q) => { tj[q] = T[ti].m.get(j) || 0; tk[q] = T[ti].m.get(k) || 0; });
    for (const i of vs) {
      const wj = Wv[i].get(j), wk = Wv[i].get(k), pv = wj * wk;
      let sx = 0, sy = 0, sz = 0, sd = 0;
      for (let q = 0; q < ts.length; q++) {
        const d = wj * tk[q] - wk * tj[q], s = pv * tj[q] * tk[q] * Math.exp(-d * d / s2) * T[ts[q]].area;
        if (s === 0) continue; const c = T[ts[q]].c; sx += s * c[0]; sy += s * c[1]; sz += s * c[2]; sd += s;
      }
      num[3 * i] += sx; num[3 * i + 1] += sy; num[3 * i + 2] += sz; den[i] += sd;
    }
  }
  const out = new Float32Array(n * 4), inv = mesh.bindMatrixInverse; let cuantos = 0;
  for (let i = 0; i < n; i++) if (den[i] > 1e-12) { v.set(num[3 * i] / den[i], num[3 * i + 1] / den[i], num[3 * i + 2] / den[i]).applyMatrix4(inv); out[4 * i] = v.x; out[4 * i + 1] = v.y; out[4 * i + 2] = v.z; let mejor = 0, dmin = 1e9; cab.forEach((c, ci) => { const d = (X[3 * i] - c.x) ** 2 + (X[3 * i + 1] - c.y) ** 2 + (X[3 * i + 2] - c.z) ** 2; if (d < dmin) { dmin = d; mejor = ci; } }); out[4 * i + 3] = izq[mejor] ? 2 : 1; cuantos++; }
  g.setAttribute('corCentro', new THREE.BufferAttribute(out, 4));
  return cuantos;
}
// (la fuerza de los centros en cada hombro, x el izquierdo e y el derecho: entera salvo con el brazo arriba del todo)
export const CENTROS = { value: null };
/** La piel de un material con centros de giro donde el punto los tenga (corCentro.w = 1), y la de siempre en el resto. */
export function pielCentros(m, THREE) {
  if (!m || m.userData.centros) return m;
  m.userData.centros = true;
  const K = THREE.ShaderChunk, prev = m.onBeforeCompile, clave = m.customProgramCacheKey;
  if (!CENTROS.value) CENTROS.value = new THREE.Vector2(1, 1);
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.uniforms.uCentros = CENTROS;
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + PARS)
      .replace('#include <skinbase_vertex>', BASE).replace('#include <skinnormal_vertex>', NORMAL.replace('%SKINNORMAL%', K.skinnormal_vertex.replace('#ifdef USE_SKINNING', '').replace(/#endif\s*$/, '')))
      .replace('#include <skinning_vertex>', POS.replace('%SKINNING%', K.skinning_vertex.replace('#ifdef USE_SKINNING', '').replace(/#endif\s*$/, '')));
  };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|centros'; };
  m.needsUpdate = true;
  return m;
}
