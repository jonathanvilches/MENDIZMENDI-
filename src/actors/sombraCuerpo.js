// LA SOMBRA DE CADA FIGURA, CON SU FORMA (31 dic 2026; el autor: «Y las sombras deben ser realistas, sobre todo la de los pelotaris»). En el móvil era un disco gris bajo
// el cuerpo y una mancha bajo cada pie; en el ordenador, un borrón sin brazos ni piernas (cinco centímetros por punto). Ahora la sombra es la del cuerpo: la cabeza, el
// tronco, los brazos, las manos, las piernas y los pies, tal como están en esa imagen, echados en el suelo —y en la pared izquierda, si se arrima— hacia donde da la luz del
// partido. Suave y gradual (el autor, el mismo día: «todas las sombras que sean suaves y graduales»): nace en los pies y, cuanto más alto está lo que la da, más ancho es su borde y más
// floja llega (BORDE); con el sol, una; bajo techo o con los focos, dos y más anchas. Donde ya hay sombra —la de la pared, la de una casa—, solo queda lo que oscurece el propio cuerpo junto al suelo. Igual en el móvil y en el ordenador.
// No se dibuja la figura otra vez: el cuerpo son dieciocho piezas redondeadas que siguen a sus huesos, y cada punto del suelo mira si alguna le tapa la luz. Un solo dibujo por
// figura, del tamaño de su sombra. La coloca glbChar.js (repasaSombras) al final de cada imagen, con la postura ya definitiva. tools/prueba-sombras.mjs
import * as THREE from 'three';
import { QUALITY } from '../util/quality.js';

const HUESOS = ['Hips', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap(s => ['Arm', 'ForeArm', 'Hand', 'HandMiddle1', 'HandMiddle3', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map(h => s + h))];
// (las piezas: de qué punto a qué punto y lo gorda que es en cada uno, en metros, para una figura de 1,80. 'Alto' y 'Coronilla', dentro de la cabeza; 'Costado' y 'Pecho',
// los dos lados del tronco, que no es redondo; 'Talon' y 'Punta', la zapatilla)
const PIEZAS = [['Alto', 'Coronilla', 0.125, 0.12], ['Neck', 'Head', 0.055, 0.06], ['Hips', 'Spine2', 0.12, 0.125], ['LeftArm', 'RightArm', 0.062, 0.062],
  ...['Left', 'Right'].flatMap(s => [[s + 'Costado', s + 'Pecho', 0.1, 0.1], [s + 'Arm', s + 'ForeArm', 0.062, 0.046], [s + 'ForeArm', s + 'Hand', 0.042, 0.032], [s + 'Hand', s + 'HandMiddle3', 0.036, 0.022],
    [s + 'UpLeg', s + 'Leg', 0.095, 0.068], [s + 'Leg', s + 'Foot', 0.066, 0.052], [s + 'Talon', s + 'Punta', 0.042, 0.04]])];
/** Lo ancho que es el borde de una sombra en el suelo, en metros a cada lado, y lo que le queda de fuerza: según lo lejos que está lo que la da y lo ancha que es la luz. Aquí y en sombraQuieta.js */
export const BORDE = 0.045;
export const BORDE_GLSL = `float borde(float lejos, float ancha) { return ${BORDE} + max(lejos, 0.0) * ancha; } float llega(float lejos) { return 1.0 - 0.3 * smoothstep(0.0, 2.4, lejos); }`;
const N = PIEZAS.length, PIES = [N - 8, N - 1], LUCES = 2;

const VERT = `
#include <common>
#ifdef CON_MAPA
#include <shadowmap_pars_vertex>
#endif
uniform vec4 uSuelo; uniform vec4 uMuro; uniform float uY; uniform float uMuroX; varying vec3 vP;
void main() {
  vec3 transformed = position.z < 0.5 ? vec3(mix(uSuelo.x, uSuelo.z, position.x), uY, mix(uSuelo.y, uSuelo.w, position.y)) : vec3(uMuroX, mix(uMuro.x, uMuro.z, position.x), mix(uMuro.y, uMuro.w, position.y));
  vP = transformed; gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  #ifdef CON_MAPA
  vec3 transformedNormal = normalMatrix * (position.z < 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)); vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  #include <shadowmap_vertex>
  #endif
}`;
/** Lo común a toda sombra pintada sobre el suelo (también sombraQuieta.js): cuánto sol le llega ya a ese punto, 0 donde da sombra la pared o una casa */
export const SOL_PARS = `
#include <common>
#ifdef CON_MAPA
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#endif
#ifdef CON_SOL
uniform highp sampler3D uOcl; uniform mat4 uSitio; uniform vec3 uCaja; uniform float uSolK;
#endif
float solEn(vec3 p) {
  float sol = 1.0;
  #ifdef CON_MAPA
  sol = getShadowMask();
  #endif
  #ifdef CON_SOL
  sol *= mix(1.0, texture(uOcl, (uSitio * vec4(p, 1.0)).xyz * uCaja).g, uSolK);
  #endif
  return sol;
}`;
const FRAG = `${SOL_PARS}
${BORDE_GLSL}
uniform vec4 uAB[${N * LUCES}]; uniform vec4 uRT[${N * LUCES}]; uniform mat3 uEje[${LUCES}]; uniform vec2 uLuz[${LUCES}]; uniform vec4 uPieA[2]; uniform vec4 uPieB[2]; uniform vec3 uCadera; uniform float uY; varying vec3 vP;
// (cuánta luz deja pasar el cuerpo: por cada pieza, lo cerca que pasa de ella el rayo que va hacia la luz. uLuz: lo que da esa luz y lo ancha que es)
float pasa(int l, vec3 c) {
  float deja = 1.0;
  for (int i = 0; i < ${N}; i++) { vec4 ab = uAB[l * ${N} + i], rt = uRT[l * ${N} + i]; vec2 d = ab.zw - ab.xy, q = c.xy - ab.xy;
    float s = clamp(dot(q, d) / max(dot(d, d), 1e-6), 0.0, 1.0), r = mix(rt.x, rt.y, s), lejos = mix(rt.z, rt.w, s) - c.z, w = borde(lejos, uLuz[l].y);
    deja *= 1.0 - (1.0 - smoothstep(r - w, r + w, length(q - d * s))) * min(1.0, r / w * 1.2) * smoothstep(-0.12, 0.0, lejos) * llega(lejos); }
  return deja;
}
float juntoA(vec3 a, vec3 b, float r) { vec3 d = b - a; float s = clamp(dot(vP - a, d) / max(dot(d, d), 1e-6), 0.0, 1.0); return 1.0 - smoothstep(0.0, 0.2, length(vP - a - d * s) - r); }
void main() {
  float sol = solEn(vP), quita = 0.0; for (int l = 0; l < ${LUCES}; l++) if (uLuz[l].x > 0.0) quita += uLuz[l].x * (1.0 - pasa(l, uEje[l] * vP));
  // (y lo que el propio cuerpo le quita a la luz que viene de todas partes: junto a las zapatillas y, muy poco, alrededor)
  float pie = max(juntoA(uPieA[0].xyz, uPieB[0].xyz, uPieA[0].w), juntoA(uPieA[1].xyz, uPieB[1].xyz, uPieA[1].w)); vec3 h = vP - uCadera; float lado = max(1.0 - dot(h.xz, h.xz) / 0.36, 0.0), cerca = lado * lado * 0.14 * step(vP.y, uY + 0.01);
  float queda = (1.0 - quita * sol) * (1.0 - 0.42 * pie * pie) * (1.0 - cerca);
  gl_FragColor = vec4(0.012, 0.014, 0.03, 1.0 - queda);
}`;

let GEO = null;
function geo() {   // (dos caras: la del suelo y la de la pared)
  if (GEO) return GEO; GEO = new THREE.BufferGeometry(); GEO.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1]), 3));
  GEO.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7]); return GEO;
}
/** El material de una sombra pintada. La sombra que ya hay en el suelo: en el móvil, la de la textura del sol de la cancha (CON_SOL); en el ordenador, la del mapa de sombras (CON_MAPA) */
export function materialSombra(sup, vertexShader, fragmentShader, uniforms) {
  const conSol = !!sup?.uSolK, mapa = QUALITY !== 'low', u = { ...(mapa ? THREE.UniformsUtils.clone(THREE.UniformsLib.lights) : null), ...uniforms };
  if (conSol) { for (const k of ['uOcl', 'uCaja', 'uSolK']) u[k] = sup[k]; u.uSitio = { value: new THREE.Matrix4() }; }
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, lights: mapa, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, defines: { ...(conSol ? { CON_SOL: 1 } : null), ...(mapa ? { CON_MAPA: 1 } : null) }, side: THREE.DoubleSide });
}
function material(sup) {   // (el de una figura; el programa es el mismo para todas)
  const V4 = (n) => Array.from({ length: n }, () => new THREE.Vector4());
  return materialSombra(sup, VERT, FRAG, { uSuelo: { value: new THREE.Vector4() }, uMuro: { value: new THREE.Vector4() }, uMuroX: { value: 0 }, uY: { value: 0 }, uAB: { value: V4(N * LUCES) }, uRT: { value: V4(N * LUCES) }, uEje: { value: Array.from({ length: LUCES }, () => new THREE.Matrix3()) },
    uLuz: { value: Array.from({ length: LUCES }, () => new THREE.Vector2()) }, uPieA: { value: V4(2) }, uPieB: { value: V4(2) }, uCadera: { value: new THREE.Vector3() } });
}

const _inv = new THREE.Matrix4(), _e = Array.from({ length: LUCES }, () => ({ R: new THREE.Vector3(), U: new THREE.Vector3(), L: new THREE.Vector3() })), _v = new THREE.Vector3(), _o = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 0, 1);
/** La luz de una cancha, para las sombras de todos: lista [{ dir (hacia la luz, en la cancha), k (lo que da), ancha }], grupo (la cancha), muro (x de la pared izquierda, o null) y sup (court.superficie) */
export function luzDeSombras(L) {
  for (let i = 0; i < LUCES; i++) { const l = L.luces[i], E = _e[i]; if (!l) continue; E.L.copy(l.dir); if (E.L.y < 0.35) { E.L.y = 0.35; } E.L.normalize(); E.R.crossVectors(ARRIBA, E.L).normalize(); E.U.crossVectors(E.L, E.R); }
  _inv.copy(L.grupo.matrixWorld).invert(); return L;
}

export class SombraCuerpo {
  /** raiz: la figura (sus huesos y sus mallas) */
  constructor(raiz) {
    this.raiz = raiz; this.B = {}; this.P = {}; raiz.traverse(o => { if (o.isBone) for (const k of HUESOS) if (!this.B[k] && o.name.endsWith(k)) this.B[k] = o; });
    this.vale = ['Hips', 'Spine2', 'Head', 'LeftFoot', 'RightFoot'].every(k => this.B[k]); if (!this.vale) return;
    for (const k of [...HUESOS, 'Alto', 'Coronilla', ...['Left', 'Right'].flatMap(s => ['Costado', 'Pecho', 'Talon', 'Punta'].map(h => s + h))]) this.P[k] = new THREE.Vector3();
    // (en el ordenador, la figura no da además la sombra gruesa: se verían las dos)
    this.daban = []; raiz.traverse(o => { if (o.isMesh && o.castShadow) { o.castShadow = false; o.userData.noShadow = true; this.daban.push(o); } });   // (noShadow: que no se la devuelva actors/people.js)
  }
  /** Colócala bajo la figura tal como está ahora. L: luzDeSombras. Va en la cancha, en sus metros, contados desde el punto del suelo que queda bajo la cadera */
  pon(L) {
    if (!this.malla) { this.malla = new THREE.Mesh(geo(), material(L.sup)); Object.assign(this.malla, { name: 'sombra-cuerpo', figura: this.raiz, renderOrder: 1, frustumCulled: false, receiveShadow: true, matrixAutoUpdate: false }); this.malla.userData.noShadow = true; }
    const M = this.malla, U = M.material.uniforms, { B, P } = this, muro = L.muro == null ? null : L.muro - _o.x; if (M.parent !== L.grupo) L.grupo.add(M);
    B.Hips.updateWorldMatrix(true, true); _o.setFromMatrixPosition(B.Hips.matrixWorld).applyMatrix4(_inv).setY(0);
    M.matrix.makeTranslation(_o); M.matrixWorld.multiplyMatrices(L.grupo.matrixWorld, M.matrix); if (U.uSitio) U.uSitio.value.copy(L.sup.uSitio.value).multiply(M.matrixWorld);
    for (const k of HUESOS) { const b = B[k]; if (b) P[k].setFromMatrixPosition(b.matrixWorld).applyMatrix4(_inv).sub(_o); }
    for (const s of ['Left', 'Right']) { const mano = P[s + 'HandMiddle3']; if (!B[s + 'HandMiddle3']) mano.copy(P[s + 'Hand']).addScaledVector(_v.subVectors(P[s + 'Hand'], P[s + 'ForeArm']).normalize(), 0.15);
      if (!B[s + 'ToeBase']) P[s + 'ToeBase'].copy(P[s + 'Foot']); }
    _v.setFromMatrixColumn(B.Head.matrixWorld, 1).transformDirection(_inv); P.Alto.copy(P.Head).addScaledVector(_v, 0.085); P.Coronilla.copy(P.Head).addScaledVector(_v, 0.165);
    for (const s of ['Left', 'Right']) { P[s + 'Costado'].lerpVectors(P[s + 'UpLeg'], P.Hips, 0.25); P[s + 'Pecho'].lerpVectors(P[s + 'Arm'], P.Spine2, 0.42);
      // (la zapatilla: del tobillo a la punta, a ras del suelo de cada pie)
      const F = P[s + 'Foot'], T = P[s + 'ToeBase'], ta = P[s + 'Talon'], pu = P[s + 'Punta']; _v.subVectors(T, F); const cae = _v.y; _v.y = 0; const l = _v.length() || 1; _v.multiplyScalar(1 / l);
      ta.copy(F).addScaledVector(_v, -0.045); ta.y = Math.max(0.035, F.y + Math.min(cae, -0.06)); pu.copy(T).addScaledVector(_v, 0.085); pu.y = Math.max(0.035, T.y - 0.015); }
    U.uY.value = 0.016; U.uCadera.value.copy(P.Hips); for (let i = 0; i < 2; i++) { const [a, b, r] = PIEZAS[PIES[i]]; U.uPieA.value[i].set(P[a].x, P[a].y, P[a].z, r); U.uPieB.value[i].set(P[b].x, P[b].y, P[b].z, r); }
    // (cada pieza, vista desde cada luz; y hasta dónde llega la sombra, que es lo que se dibuja)
    let x0 = P.Hips.x - 0.6, x1 = P.Hips.x + 0.6, z0 = P.Hips.z - 0.6, z1 = P.Hips.z + 0.6, my = 0, mz0 = 1e9, mz1 = -1e9;
    for (let l = 0; l < LUCES; l++) { const luz = L.luces[l], E = _e[l]; U.uLuz.value[l].set(luz ? luz.k : 0, luz ? luz.ancha : 0); if (!luz) continue; U.uEje.value[l].set(E.R.x, E.R.y, E.R.z, E.U.x, E.U.y, E.U.z, E.L.x, E.L.y, E.L.z);
      for (let i = 0; i < N; i++) { const [a, b, ra, rb] = PIEZAS[i], A = P[a], C = P[b], q = l * N + i; U.uAB.value[q].set(A.dot(E.R), A.dot(E.U), C.dot(E.R), C.dot(E.U)); U.uRT.value[q].set(ra, rb, A.dot(E.L), C.dot(E.L));
        for (let e = 0; e < 2; e++) { const p = e ? C : A, h = Math.max(0, p.y), g = ((e ? rb : ra) + BORDE + 0.01 + h / E.L.y * luz.ancha) / E.L.y, x = p.x - E.L.x * h / E.L.y, z = p.z - E.L.z * h / E.L.y; if (x - g < x0) x0 = x - g; if (x + g > x1) x1 = x + g; if (z - g < z0) z0 = z - g; if (z + g > z1) z1 = z + g;
          if (muro != null && E.L.x > 0.05 && x - g < muro) { const d = (p.x - muro) / E.L.x, y = p.y - E.L.y * d, zz = p.z - E.L.z * d, gg = ((e ? rb : ra) + BORDE + 0.01 + d * luz.ancha) / E.L.x; my = Math.max(my, y + gg); mz0 = Math.min(mz0, zz - gg); mz1 = Math.max(mz1, zz + gg); } } } }
    for (const i of PIES) for (let e = 0; e < 2; e++) { const p = P[PIEZAS[i][e]]; x0 = Math.min(x0, p.x - 0.25); x1 = Math.max(x1, p.x + 0.25); z0 = Math.min(z0, p.z - 0.25); z1 = Math.max(z1, p.z + 0.25); }   // (y lo que oscurece cada zapatilla a su alrededor)
    if (muro != null) x0 = Math.max(x0, muro); U.uSuelo.value.set(x0, z0, x1, z1); U.uMuroX.value = (muro ?? 0) + 0.014; if (my > 0) U.uMuro.value.set(0, mz0, my, mz1); else U.uMuro.value.set(0, 0, 0, 0);
    M.visible = true;
  }
  esconde() { if (this.malla) this.malla.visible = false; }
  quita() { if (this.malla) { this.malla.parent?.remove(this.malla); this.malla.material.dispose(); this.malla = null; } for (const o of this.daban || []) { o.castShadow = true; delete o.userData.noShadow; } this.daban = []; }
}
