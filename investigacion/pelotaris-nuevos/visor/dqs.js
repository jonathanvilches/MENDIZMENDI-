// copiado de src/actors/glbChar.js (la piel con cuaterniones duales del juego)
const DQS_PARS = /* glsl */`
#ifdef USE_SKINNING
vec4 dqsQuat( mat3 m ) {
  float t = m[0][0] + m[1][1] + m[2][2]; float s;
  if ( t > 0.0 ) { s = sqrt( t + 1.0 ) * 2.0; return vec4( ( m[1][2] - m[2][1] ) / s, ( m[2][0] - m[0][2] ) / s, ( m[0][1] - m[1][0] ) / s, 0.25 * s ); }
  if ( m[0][0] > m[1][1] && m[0][0] > m[2][2] ) { s = sqrt( 1.0 + m[0][0] - m[1][1] - m[2][2] ) * 2.0; return vec4( 0.25 * s, ( m[1][0] + m[0][1] ) / s, ( m[2][0] + m[0][2] ) / s, ( m[1][2] - m[2][1] ) / s ); }
  if ( m[1][1] > m[2][2] ) { s = sqrt( 1.0 + m[1][1] - m[0][0] - m[2][2] ) * 2.0; return vec4( ( m[1][0] + m[0][1] ) / s, 0.25 * s, ( m[2][1] + m[1][2] ) / s, ( m[2][0] - m[0][2] ) / s ); }
  s = sqrt( 1.0 + m[2][2] - m[0][0] - m[1][1] ) * 2.0; return vec4( ( m[2][0] + m[0][2] ) / s, ( m[2][1] + m[1][2] ) / s, 0.25 * s, ( m[0][1] - m[1][0] ) / s );
}
// (de la matriz de un hueso, su giro, su sitio como parte dual y su escala, que es la misma en los tres ejes)
void dqsDe( mat4 M, out vec4 r, out vec4 d, out float k ) {
  k = length( M[0].xyz ); r = normalize( dqsQuat( mat3( M ) / k ) ); vec3 t = M[3].xyz;
  d = 0.5 * vec4( r.w * t + cross( t, r.xyz ), - dot( t, r.xyz ) );
}
#endif
`;
const DQS_BASE = /* glsl */`
#ifdef USE_SKINNING
  mat4 boneMatX = getBoneMatrix( skinIndex.x );
  mat4 boneMatY = getBoneMatrix( skinIndex.y );
  mat4 boneMatZ = getBoneMatrix( skinIndex.z );
  mat4 boneMatW = getBoneMatrix( skinIndex.w );
  vec4 dqR0, dqD0, dqR1, dqD1, dqR2, dqD2, dqR3, dqD3; float dqK0, dqK1, dqK2, dqK3;
  dqsDe( boneMatX, dqR0, dqD0, dqK0 ); dqsDe( boneMatY, dqR1, dqD1, dqK1 ); dqsDe( boneMatZ, dqR2, dqD2, dqK2 ); dqsDe( boneMatW, dqR3, dqD3, dqK3 );
  // (todos los giros en el mismo hemisferio que el primero: q y -q son el mismo giro, pero mezclados se anulan)
  if ( dot( dqR0, dqR1 ) < 0.0 ) { dqR1 = - dqR1; dqD1 = - dqD1; }
  if ( dot( dqR0, dqR2 ) < 0.0 ) { dqR2 = - dqR2; dqD2 = - dqD2; }
  if ( dot( dqR0, dqR3 ) < 0.0 ) { dqR3 = - dqR3; dqD3 = - dqD3; }
  vec4 dqR = skinWeight.x * dqR0 + skinWeight.y * dqR1 + skinWeight.z * dqR2 + skinWeight.w * dqR3;
  vec4 dqD = skinWeight.x * dqD0 + skinWeight.y * dqD1 + skinWeight.z * dqD2 + skinWeight.w * dqD3;
  float dqK = skinWeight.x * dqK0 + skinWeight.y * dqK1 + skinWeight.z * dqK2 + skinWeight.w * dqK3;
  float dqL = length( dqR ); dqR /= dqL; dqD /= dqL;
#endif
`;
const DQS_NORMAL = /* glsl */`
#ifdef USE_SKINNING
  vec3 dqN = mat3( bindMatrix ) * objectNormal;
  dqN += 2.0 * cross( dqR.xyz, cross( dqR.xyz, dqN ) + dqR.w * dqN );
  objectNormal = mat3( bindMatrixInverse ) * dqN;
  #ifdef USE_TANGENT
    vec3 dqT = mat3( bindMatrix ) * objectTangent;
    dqT += 2.0 * cross( dqR.xyz, cross( dqR.xyz, dqT ) + dqR.w * dqT );
    objectTangent = mat3( bindMatrixInverse ) * dqT;
  #endif
#endif
`;
const DQS_POS = /* glsl */`
#ifdef USE_SKINNING
  vec3 dqP = ( bindMatrix * vec4( transformed, 1.0 ) ).xyz * dqK;
  dqP += 2.0 * cross( dqR.xyz, cross( dqR.xyz, dqP ) + dqR.w * dqP );
  dqP += 2.0 * ( dqR.w * dqD.xyz - dqD.w * dqR.xyz + cross( dqR.xyz, dqD.xyz ) );
  transformed = ( bindMatrixInverse * vec4( dqP, 1.0 ) ).xyz;
#endif
`;
/** La piel de un material mezclada con cuaterniones duales (encima de lo que ya cambie su onBeforeCompile). */
export function pielDQS(m) {
  if (!m || m.userData.dqs) return m;
  m.userData.dqs = true;
  const prev = m.onBeforeCompile, clave = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + DQS_PARS)
      .replace('#include <skinbase_vertex>', DQS_BASE).replace('#include <skinnormal_vertex>', DQS_NORMAL).replace('#include <skinning_vertex>', DQS_POS);
  };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|dqs'; };
  m.needsUpdate = true;
  return m;
}

// LA PIEL MEZCLADA DEL HOMBRO (1 dic 2026; el autor: «el hombro se aplasta»). Con la piel de siempre, el casquete del
// hombro —la piel que va a medias con la clavícula y con el brazo— se hunde hacia la articulación al subir el brazo: en el
// gancho, hasta quedarse en un 30 % de su grosor. La de cuaterniones duales la gira alrededor de la articulación, como una
// bola, y no se hunde; pero en la axila, la espalda, el codo y las rodillas hincha. Así que cada punto lleva su mezcla: en
// el casquete del deltoides, la de cuaterniones duales; en el resto, la de siempre; y entre medias, un paso suave y ancho
// (de unos 10 cm) para que las dos coincidan donde se juntan. La mezcla de cada punto se saca de su sitio en reposo
// respecto a la cabeza del húmero: a lo largo del brazo, alrededor (nada del lado de la axila) y la distancia.
const MIX_PARS = /* glsl */`
#ifdef USE_SKINNING
attribute float dqsMezcla;
uniform vec2 uMezclaLR;
#endif
`;
const MIX_NORMAL = /* glsl */`
#ifdef USE_SKINNING
  vec3 mxN0 = objectNormal;
  #ifdef USE_TANGENT
    vec3 mxT0 = objectTangent;
  #endif
  ${'%SKINNORMAL%'}
  vec3 mxNL = objectNormal; objectNormal = mxN0;
  #ifdef USE_TANGENT
    vec3 mxTL = objectTangent; objectTangent = mxT0;
  #endif
  ${'%DQSNORMAL%'}
  objectNormal = normalize( mix( mxNL, objectNormal, mxK ) );
  #ifdef USE_TANGENT
    objectTangent = normalize( mix( mxTL, objectTangent, mxK ) );
  #endif
#endif
`;
const MIX_POS = /* glsl */`
#ifdef USE_SKINNING
  vec3 mxP0 = transformed;
  ${'%SKINNING%'}
  vec3 mxPL = transformed; transformed = mxP0;
  ${'%DQSPOS%'}
  transformed = mix( mxPL, transformed, mxK );
#endif
`;
const _sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** La mezcla de cada punto (0: la piel de siempre; 1: cuaterniones duales), de su sitio en reposo respecto a los hombros. */
export function mezclaHombro(mesh, THREE) {
  const g = mesh.geometry, pos = g.attributes.position, sk = mesh.skeleton, n = pos.count, k = new Float32Array(n);
  const reposo = nombre => { const i = sk.bones.findIndex(b => b.name.replace(/[:]/g, '').endsWith(nombre)); if (i < 0) return null; const M = sk.boneInverses[i].clone().invert(); return [new THREE.Vector3().setFromMatrixPosition(M), i]; };
  const V = THREE.Vector3, p = new V(), q = new V(), rad = new V();
  for (const lado of ['Left', 'Right']) {
    const a = reposo(lado + 'Arm'), e = reposo(lado + 'ForeArm'); if (!a || !e) continue;
    const c0 = a[0], ax = e[0].clone().sub(c0).normalize(), fuera = new V(Math.sign(c0.x) || 1, 0, 0), L = fuera.clone().addScaledVector(ax, -fuera.dot(ax)).normalize();
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix); q.copy(p).sub(c0);
      const t = q.dot(ax); rad.copy(q).addScaledVector(ax, -t); const rn = rad.length(), cph = rn > 1e-9 ? rad.dot(L) / rn : 0, r0 = q.length();
      const v = _sm(-0.18, -0.03, t) * (1 - _sm(0.08, 0.24, t)) * _sm(-0.9, 0.2, cph) * (1 - _sm(0.07, 0.16, rn)) * (1 - _sm(0.10, 0.24, r0));
      if (v > Math.abs(k[i])) k[i] = lado === 'Right' ? v : -v;
    }
  }
  g.setAttribute('dqsMezcla', new THREE.BufferAttribute(k, 1));
  return k;
}
// (la fuerza de la mezcla en cada hombro, que se pone en cada fotograma según la postura del brazo: x el izquierdo, y el derecho)
export const MEZCLA = { value: null };
/** La piel de un material, mezclada punto a punto entre la de siempre y la de cuaterniones duales (atributo dqsMezcla). */
export function pielMezcla(m, THREE) {
  if (!m || m.userData.mezcla) return m;
  m.userData.mezcla = true;
  const K = THREE.ShaderChunk, prev = m.onBeforeCompile, clave = m.customProgramCacheKey;
  const nrm = MIX_NORMAL.replace('%SKINNORMAL%', K.skinnormal_vertex).replace('%DQSNORMAL%', DQS_NORMAL);
  const ps = MIX_POS.replace('%SKINNING%', K.skinning_vertex).replace('%DQSPOS%', DQS_POS);
  if (!MEZCLA.value) MEZCLA.value = new THREE.Vector2(1, 1);
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.uniforms.uMezclaLR = MEZCLA;
    sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + DQS_PARS + MIX_PARS)
      .replace('#include <skinbase_vertex>', DQS_BASE + '\n#ifdef USE_SKINNING\n  float mxK = dqsMezcla > 0.0 ? dqsMezcla * uMezclaLR.y : - dqsMezcla * uMezclaLR.x;\n#endif\n').replace('#include <skinnormal_vertex>', nrm).replace('#include <skinning_vertex>', ps);
  };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|mezcla'; };
  m.needsUpdate = true;
  return m;
}
