// LA SOMBRA DE LO QUE NO SE MUEVE DE SU SITIO: el público de pie y las sillas y la nevera de la contracancha (31 dic 2026; el autor: «las sombras deben ser realistas»). En el móvil
// no daban ninguna y parecían flotar; en el ordenador, el público tampoco. Ahora, cada persona echa la suya —cabeza, hombros, brazos y piernas— y cada silla la de sus patas, hacia donde
// la de los pelotaris (la misma luz: luzPartido, game/fronton.js). Como no se mueven, se dibujan una sola vez en una textura del trozo de suelo que ocupan, y en cada imagen solo se pone
// esa textura: cuesta lo mismo con diez personas que con cien, y donde se juntan dos sombras no se ve más oscuro. Si la luz gira —al empezar, hacia los focos—, se vuelve a dibujar.
// Y si alguien del público se va un rato, su sombra se va con él: se quita de la textura y, mientras anda, se dibuja aparte, donde está en cada imagen (sombra-anda).
import * as THREE from 'three';
import { BORDE_GLSL, SOL_PARS, materialSombra } from './sombraCuerpo.js';

const CM = 0.025, MARGEN = 0.5;   // (metros por punto de la textura)
// A y B: una persona, A = (x, alto, z, hacia dónde mira), B.w = 0; una pieza recta —una pata, un asiento—, sus dos esquinas, B.w = 1
const CAJA = `
attribute vec4 aA; attribute vec4 aB; uniform vec3 uDir[2]; uniform vec2 uAncha; varying vec2 vXZ; varying vec4 vA; varying vec4 vB;
bool nadie() { return aB.w < 0.5 && aA.y <= 0.0; }   // (el que se ha ido)
void caja() {
  bool pieza = aB.w > 0.5; vec2 c0 = pieza ? aA.xz : aA.xz - 0.34, c1 = pieza ? aB.xz : aA.xz + 0.34, m0 = c0 - 0.18, m1 = c1 + 0.18; float alto = pieza ? aB.y : aA.y;
  for (int l = 0; l < 2; l++) { vec2 o = -uDir[l].xz / uDir[l].y * alto; float g = 0.07 + alto / uDir[l].y * (l == 0 ? uAncha.x : uAncha.y) / uDir[l].y; m0 = min(m0, c0 + o - g); m1 = max(m1, c1 + o + g); }
  vXZ = mix(m0, m1, position.xy); vA = aA; vB = aB;
}`;
const V_HAZ = `${CAJA}
uniform vec4 uTrozo;
void main() { caja(); gl_Position = nadie() ? vec4(2.0, 2.0, 2.0, 1.0) : vec4((vXZ - uTrozo.xy) / uTrozo.zw * 2.0 - 1.0, 0.0, 1.0); }`;
const TAPA = `
${BORDE_GLSL}
uniform vec3 uDir[2]; uniform vec2 uAncha; varying vec2 vXZ; varying vec4 vA; varying vec4 vB;
float palo(vec2 p, float x, float y0, float y1, float r, float w) { return (1.0 - smoothstep(r - w, r + w, length(vec2(p.x - x, p.y - clamp(p.y, y0, y1))))) * min(1.0, r / w * 1.2); }
float junta(float a, float b) { return 1.0 - (1.0 - a) * (1.0 - b); }
// (la persona, vista desde la luz: a un lado y a otro de su eje, y a la altura por la que pasa el rayo)
float persona(vec3 L, float ancha) {
  float e = max(length(L.xz), 1e-3), h = vA.y, k = h / 1.72; vec2 u = L.xz / e, q = vA.xz - vXZ; float s = dot(q, u), w = borde(s / e, ancha), an = mix(0.55, 1.0, abs(dot(u, vec2(sin(vA.w), cos(vA.w)))));
  vec2 p = vec2(abs(q.x * u.y - q.y * u.x), s * L.y); h *= e;
  float o = junta(palo(p, 0.0, h * 0.9, h * 0.93, 0.105 * mix(1.0, k, 0.5), w), palo(p, 0.0, h * 0.8, h * 0.9, 0.055 * k, w));
  o = junta(junta(o, palo(p, 0.075 * an * k, h * 0.53, h * 0.77, 0.115 * k, w)), palo(p, 0.21 * an * k, h * 0.45, h * 0.76, 0.042 * k, w));
  return junta(o, palo(p, 0.085 * an * k, h * 0.02, h * 0.5, 0.068 * k, w)) * llega(s / e);
}
// (una pieza recta: la sombra es el rectángulo de abajo, el de arriba corrido por la luz y lo que barre entre los dos)
float pieza(vec3 L, float ancha) {
  vec2 v = -L.xz / L.y, o0 = v * vA.y, o1 = v * vB.y, m = (vB.xz - vA.xz) * 0.5, c = (vA.xz + vB.xz) * 0.5, lo = vA.xz + min(o0, o1), hi = vB.xz + max(o0, o1), d = o1 - o0; float l = max(length(d), 1e-4); vec2 u = d / l, n = vec2(-u.y, u.x);
  float medio = abs(n.x) * m.x + abs(n.y) * m.y, y = mix(vA.y, vB.y, clamp(dot(vXZ - c - o0, u) / l, 0.0, 1.0)), w = borde(y / L.y, ancha); vec2 a = min(vXZ - lo, hi - vXZ);
  return smoothstep(-w, w, min(min(a.x, a.y), medio - abs(dot(vXZ - c - o0, n)))) * min(1.0, min(medio, min(hi.x - lo.x, hi.y - lo.y) * 0.5) / w * 1.2) * llega(y / L.y);
}
vec3 tapado() {
  bool recta = vB.w > 0.5; float o0 = recta ? pieza(uDir[0], uAncha.x) : persona(uDir[0], uAncha.x), o1 = recta ? pieza(uDir[1], uAncha.y) : persona(uDir[1], uAncha.y), pie;
  if (recta) { vec2 a = max(max(vA.xz - vXZ, vXZ - vB.xz), 0.0); pie = (1.0 - smoothstep(0.0, 0.17, length(a))) * step(vA.y, 0.02); }
  else { vec2 q = vXZ - vA.xz, f = vec2(sin(vA.w), cos(vA.w)); vec2 z = vec2(abs(q.x * f.y - q.y * f.x) - 0.1, dot(q, f) - clamp(dot(q, f), -0.05, 0.14)); pie = 1.0 - smoothstep(0.02, 0.22, length(z)); }
  return vec3(o0, o1, pie);
}`;
const F_HAZ = `${TAPA}
void main() { gl_FragColor = vec4(tapado(), 1.0); }`;
// (y en el suelo: la textura entera, o la de los que andan, cada uno en su sitio)
const V_SUELO = `
#include <common>
#ifdef CON_MAPA
#include <shadowmap_pars_vertex>
#endif
varying vec3 vP;
void alSuelo(vec3 transformed) {
  vP = transformed; gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  #ifdef CON_MAPA
  vec3 transformedNormal = normalMatrix * vec3(0.0, 1.0, 0.0); vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  #include <shadowmap_vertex>
  #endif
}`, F_SUELO = `${SOL_PARS}
uniform vec2 uK; varying vec3 vP;
vec4 enSuelo(vec3 o) { return vec4(0.012, 0.014, 0.03, 1.0 - (1.0 - dot(o.rg, uK) * solEn(vP)) * (1.0 - 0.42 * o.b * o.b)); }`;
const V_PON = `${V_SUELO}
uniform vec4 uTrozo; uniform float uY; varying vec2 vT;
void main() { vT = position.xy; alSuelo(vec3(uTrozo.x + uTrozo.z * position.x, uY, uTrozo.y + uTrozo.w * position.y)); }`, F_PON = `${F_SUELO}
uniform sampler2D uTex; varying vec2 vT;
void main() { gl_FragColor = enSuelo(texture2D(uTex, vT).rgb); }`;
const V_ANDA = `${V_SUELO}${CAJA}
void main() { caja(); alSuelo(vec3(vXZ.x, aB.x, vXZ.y)); }`, F_ANDA = `${F_SUELO}${TAPA}
void main() { gl_FragColor = enSuelo(tapado()); }`;
const CUADRO = [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], CARAS = [0, 2, 1, 0, 3, 2], SUELO = 0.014, ANDAN = 40;   // (ANDAN: cuántos, como mucho, andando a la vez)
const repetida = (n) => { const g = new THREE.InstancedBufferGeometry(), A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CUADRO), 3)); g.setIndex(CARAS); g.setAttribute('aA', A); g.setAttribute('aB', B); g.instanceCount = n; return { g, A, B }; };

export class SombraQuieta {
  /** court: la cancha; gente: [{ x, y, z, ry, alto }] y piezas: [{ a: [x, y, z], b: [x, y, z] }] (dos esquinas), en sus metros. marcha: quién de la gente no está ahora en su sitio, y por dónde va (sombraDe, crowdAnim.js) */
  constructor(court, gente = [], piezas = [], marcha = null) {
    Object.assign(this, { court, gente, marcha, trozos: [], vez: 0, yaw: new THREE.Euler().setFromQuaternion(court.group.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y }); const G = new Map(), mete = (y, x, z, dato) => { const k = Math.round(y * 20) + (x < 0 ? 'i' : 'd'); if (!G.has(k)) G.set(k, { y, l: [] }); G.get(k).l.push([x, z, ...dato]); return [G.get(k), G.get(k).l.length - 1]; };   // (por alturas del suelo y por lados de la cancha)
    this.quien = gente.map(p => mete(p.y, p.x, p.z, [p.x, p.alto, p.z, p.ry, 0, 0, 0, 0]));
    for (const { a, b } of piezas) mete(0, (a[0] + b[0]) / 2, (a[2] + b[2]) / 2, [...a, 0, ...b, 1]);
    for (const t of G.values()) { const { l } = t; Object.assign(t, repetida(l.length), { alto: Math.max(...l.map(d => d[9] ? d[7] : d[3])), rect: new THREE.Vector4(), tex: null, malla: null }); l.forEach((d, i) => { t.A.array.set(d.slice(2, 6), i * 4); t.B.array.set(d.slice(6), i * 4); }); this.trozos.push(t); }
    this.dir = [new THREE.Vector3(), new THREE.Vector3()]; this.ancha = new THREE.Vector2();
    this.haz = new THREE.ShaderMaterial({ vertexShader: V_HAZ, fragmentShader: F_HAZ, uniforms: { uTrozo: { value: null }, uDir: { value: this.dir }, uAncha: { value: this.ancha } }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  }
  /** En cada imagen. L: la luz del partido (luzPartido); r: el dibujante */
  pon(L, r) {
    let gira = !this.hecha; const M = this.marcha;
    if (M && M.vez !== this.vez) { this.vez = M.vez; gira = true; this.quien.forEach(([t, j], i) => { t.A.array[j * 4 + 1] = M.fuera[i] ? 0 : this.gente[i].alto; t.A.needsUpdate = true; }); }
    for (let i = 0; i < 2; i++) { const d = _d.copy(L.luces[i].dir); d.y = Math.max(0.35, d.y); d.normalize(); if (this.dir[i].dot(d) < 0.99995 || Math.abs(this.ancha.getComponent(i) - L.luces[i].ancha) > 0.004) gira = true; }
    if (gira) { this.hecha = true; for (let i = 0; i < 2; i++) { this.dir[i].copy(L.luces[i].dir); this.dir[i].y = Math.max(0.35, this.dir[i].y); this.dir[i].normalize(); this.ancha.setComponent(i, L.luces[i].ancha); } this.dibuja(r, L.sup); }
    if (M && !this.andan) { const a = this.andan = repetida(ANDAN); a.malla = this.pinta(a.g, 'sombra-anda', materialSombra(L.sup, V_ANDA, F_ANDA, { uDir: { value: this.dir }, uAncha: { value: this.ancha }, uK: { value: new THREE.Vector2() } })); }
    if (M) { const { g, A, B } = this.andan, n = g.instanceCount = Math.min(ANDAN, M.anda.length / 5); for (let k = 0; k < n; k++) { const q = M.anda, j = k * 5; this.court.group.worldToLocal(_d.set(q[j + 1], q[j + 2], q[j + 3])); A.setXYZW(k, _d.x, this.gente[q[j]].alto, _d.z, q[j + 4] - this.yaw); B.setX(k, _d.y + SUELO); } if (n) A.needsUpdate = B.needsUpdate = true; }
    for (const { malla } of this.andan ? [...this.trozos, this.andan] : this.trozos) { const U = malla.material.uniforms; U.uK.value.set(L.luces[0].k, L.luces[1].k); if (U.uSitio) U.uSitio.value.copy(L.sup.uSitio.value).multiply(malla.matrixWorld); }
  }
  pinta(g, name, material) { const m = Object.assign(new THREE.Mesh(g, material), { name, renderOrder: 1, frustumCulled: false, receiveShadow: true }); m.userData.noShadow = true; this.court.group.add(m); m.updateWorldMatrix(true, false); return m; }
  dibuja(r, sup) {
    const largo = Math.max(...this.dir.map(d => Math.hypot(d.x, d.z) / d.y)), antes = r.getRenderTarget(), limpia = r.autoClear, a = r.getClearAlpha(); r.getClearColor(_c); r.autoClear = true; r.setClearColor(0x000000, 0);
    for (const t of this.trozos) {
      if (!t.malla || largo > t.largo) { // (el trozo de suelo que tapan, con algo de más por si la luz gira; si luego baja más que eso, otro más grande)
        t.largo = largo * 1.25; t.tex?.dispose();
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of t.l) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        const m = MARGEN + t.alto * t.largo; t.rect.set(x0 - m, z0 - m, x1 - x0 + 2 * m, z1 - z0 + 2 * m);
        t.tex = new THREE.WebGLRenderTarget(Math.min(2048, Math.ceil(t.rect.z / CM)), Math.min(2048, Math.ceil(t.rect.w / CM)), { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
        if (t.malla) t.malla.material.uniforms.uTex.value = t.tex.texture;
        else { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CUADRO), 3)); g.setIndex(CARAS);
        t.malla = this.pinta(g, 'sombra-quieta', materialSombra(sup, V_PON, F_PON, { uTrozo: { value: t.rect }, uY: { value: t.y + SUELO }, uTex: { value: t.tex.texture }, uK: { value: new THREE.Vector2() } })); } }
      this.haz.uniforms.uTrozo.value = t.rect; const m = new THREE.Mesh(t.g, this.haz), e = new THREE.Scene(); m.frustumCulled = false; e.add(m); r.setRenderTarget(t.tex); r.render(e, CAM);
    }
    r.setRenderTarget(antes); r.autoClear = limpia; r.setClearColor(_c, a);
  }
  quita() { for (const t of this.andan ? [...this.trozos, this.andan] : this.trozos) { t.g.dispose(); t.tex?.dispose(); if (t.malla) { t.malla.parent?.remove(t.malla); t.malla.geometry.dispose(); t.malla.material.dispose(); } } this.trozos = []; this.andan = null; this.haz.dispose(); }
}
const _d = new THREE.Vector3(), _c = new THREE.Color(), CAM = new THREE.Camera();
