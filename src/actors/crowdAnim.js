// Público del frontón animado de verdad (18 de noviembre de 2026; el autor: «prefiero que haya menos gente más definida
// y que se vean los movimientos exactos de cómo se levantan y cómo celebran»).
// Antes (crowd3d.js) cada espectador era una de dos figuras fijas, sentado o celebrando, y pasaba de una a otra de golpe.
// Aquí cada figura conserva su esqueleto: la malla lleva en cada vértice sus huesos y sus pesos, y el movimiento va en
// una textura pequeña, una fila por cuadro y tres puntos por hueso (su matriz). El sombreador mezcla dos cuadros, así
// que todos los espectadores de una figura se dibujan en una sola llamada y cada uno va por su cuadro: sentado mirando
// el juego, levantándose, celebrando con el puño, saltando con los brazos en alto o aplaudiendo de pie, aplaudiendo sin
// levantarse y sentándose otra vez. Todos los movimientos se calculan al cargar, hueso a hueso, sobre el reposo del
// personaje: al levantarse, los pies se quedan clavados en el suelo (la pierna, por trigonometría), el cuerpo se echa
// hacia delante, la cadera avanza sobre los pies y sube. Los 16 más cercanos del móvil (60 en el ordenador) van con la
// figura entera; los demás, con una más ligera que conserva la cara y se mueve igual.
// Página de prueba, solo en desarrollo: tools/prueba-publico.html (tiras de cuadros de cada movimiento y una grada).
import * as THREE from 'three';
import { nuevoSimplificador } from '../util/simplificador.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GlbChar, loadMeshy, MESHY_GAIT, sharpMap, sueltaModelos } from './glbChar.js';
import { figure, nFigs, cabezaPublico, cuadrillaDe, reparte, jovenes, nuevasCuadrillas, pintaCamiseta, CAMI_GLSL, CAMI_COL, camiUniforms, CUADRILLA_PILOTA, TINTE_GLSL, TINTE_VERT, TINTE_VERT_MAIN, tinteUniforms, cargaTinte } from './crowdSprites.js';
import { crowd3d, pixels, conPiel, LUZ_PROPIA } from './crowd3d.js';
import { QUALITY } from '../util/quality.js';
import { primerChoque, preparaRayos } from '../util/rayoRapido.js';
import { Llegadas } from './genteLlega.js';

const FPS = 15, FPS_QUIETO = 5;   // cuadros guardados por segundo (entre uno y otro, la mezcla la hace el sombreador)
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _ax = new THREE.Vector3(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const uT = { value: 0 };   // el reloj del público, el mismo para todos sus materiales
// (adónde mira el público: la pelota, seguida con algo de retraso —uMiraA— y con más —uMiraB—; cada espectador, entre las dos. group.mira)
const uMiraA = { value: new THREE.Vector3(0, 1, 20) }, uMiraB = { value: new THREE.Vector3(0, 1, 20) };

// gira un hueso alrededor de un eje del personaje (no del hueso), sobre la postura que tenga en ese momento
function gira(root, bone, eje, ang) {
  if (!bone || !ang) return;
  _qa.identity(); for (let b = bone; b && b !== root; b = b.parent) _qa.premultiply(b.quaternion);
  bone.quaternion.multiply(_qb.setFromAxisAngle(_ax.copy(eje).applyQuaternion(_qa.invert()), ang));
}
// la pierna en su plano: la cadera a «dy» por encima del tobillo y a «dz» por detrás; devuelve el ángulo del muslo
// (0, hacia abajo; π/2, hacia delante) y cuánto se dobla la rodilla, con la rodilla siempre hacia delante
function pierna(dy, dz, L1, L2) {
  const d = Math.min(L1 + L2 - 1e-4, Math.max(Math.abs(L1 - L2) + 1e-4, Math.hypot(dy, dz)));
  const psi = Math.atan2(dz, dy), del = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const gam = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
  return [psi + del, Math.PI - gam];
}

const SKIN_DECL = `
attribute vec4 aHueso; attribute vec4 aPeso; attribute vec3 aAnim; attribute vec4 aEquipo; attribute vec2 aRopa;
uniform highp sampler2D uHuesos; uniform float uT; uniform vec3 uQuieto;
varying vec2 vRopa; varying vec3 vEquipo;
mat4 huesoM(float k, float f) {
  int x = int(k + 0.5) * 3, y = int(f + 0.5);
  vec4 a = texelFetch(uHuesos, ivec2(x, y), 0), b = texelFetch(uHuesos, ivec2(x + 1, y), 0), c = texelFetch(uHuesos, ivec2(x + 2, y), 0);
  return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0);
}
mat4 pielM(float f) { return aPeso.x * huesoM(aHueso.x, f) + aPeso.y * huesoM(aHueso.y, f) + aPeso.z * huesoM(aHueso.z, f) + aPeso.w * huesoM(aHueso.w, f); }
attribute vec2 aMira; uniform vec3 uMiraA; uniform vec3 uMiraB; uniform vec3 uCuello; uniform vec3 uCabL; uniform vec4 uCabH;
float cabW() { float w = 0.0;
  for (int k = 0; k < 4; k++) { float h = aHueso[k], p = aPeso[k];
    if (abs(h - uCabH.x) < 0.5 || abs(h - uCabH.y) < 0.5 || abs(h - uCabH.z) < 0.5) w += p; else if (abs(h - uCabH.w) < 0.5) w += 0.5 * p; }
  return w; }
mat3 cabRot(vec2 g) { float cy = cos(g.x), sy = sin(g.x), cp = cos(g.y), sp = sin(g.y);
  return mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cp, -sp, 0., sp, cp); }
`;
// (aAnim: cuadro de antes, cuadro de después y cuánto de cada uno; con el tercero negativo, sentado y tranquilo: el
// cuadro lo pone el reloj, con el desfase de cada uno en el primero, y no hay que mandar nada a la tarjeta)
const SKIN_NORMAL = `#include <beginnormal_vertex>
  float cA = aAnim.x, cB = aAnim.y, cT = aAnim.z;
  if (cT < 0.0) { float cu = mod(uT * uQuieto.z + aAnim.x, uQuieto.y), q0 = uQuieto.x + aAnim.y * uQuieto.y; cA = q0 + floor(cu); cB = q0 + mod(floor(cu) + 1.0, uQuieto.y); cT = fract(cu); }   // (aAnim.y: su manera de estar sentado, 1b)
  mat4 skM = pielM(cA) * (1.0 - cT) + pielM(cB) * cT;
  // (LA CABEZA, QUE SIGUE LA PELOTA, como los botilleros —fronton.js sigueBola—: sobre el cuello y en la malla sin mover, antes de la
  // postura; hacia los lados hasta 60° y un poco arriba o abajo. aMira: cuánto mira —0, distraído o andando— y con cuánto retraso)
  mat3 cabR = mat3(1.0);
  #ifdef USE_INSTANCING
  if (aMira.x > 0.001) {
    mat3 iR = transpose(mat3(instanceMatrix)); float s2 = dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
    vec3 dM = iR * (mix(uMiraA, uMiraB, aMira.y) - instanceMatrix[3].xyz) / s2 - uCabL; float hM = length(dM.xz);
    vec2 gM = vec2(clamp(atan(dM.x, dM.z), -1.05, 1.05), clamp(atan(dM.y, hM) * 0.5, -0.18, 0.12)) * aMira.x * smoothstep(0.2, 0.5, hM);
    float wM = cabW(); if (wM > 0.001) cabR = cabRot(gM * wM);
  }
  #endif
  objectNormal = normalize(mat3(skM) * (cabR * objectNormal));
  vRopa = aEquipo.a * aRopa; vEquipo = aEquipo.rgb;`;
// (la camiseta colorada o azul de los de un bando: lo que va pegado a los huesos del tronco, con la luz y las arrugas de
// la tela de su figura; la cara, los brazos y las piernas, como son. El autor, 29 nov 2026: «gente de rojo y de azul
// defendiendo a sus pelotaris con el color de la camiseta»)
const EQ_FRAG = `{ float kEq = smoothstep(0.35, 0.75, vRopa.x);
  if (kEq > 0.0) { float lEq = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(diffuseColor.rgb, vEquipo * (0.45 + 1.6 * lEq), kEq); } }
  #include <roughnessmap_fragment>`;
const EQ_LUZ = `{ float kEq = smoothstep(0.35, 0.75, vRopa.x);
  if (kEq > 0.0) totalEmissiveRadiance = mix(totalEmissiveRadiance, vEquipo * dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)) * 1.7, kEq); }
  #include <lights_fragment_begin>`;
// (el público de Herri Pilota, crowdSprites.js aficionPilota: LA CAMISETA DE LOS PELOTARIS en los jóvenes de las cuadrillas —el autor,
// 13 dic: «quiero que haya vecinos que lleven las camisetas de los pelotaris»—, la de juego de Baiko de 2025 que lleva el pelotari
// (camisetaReal.js): roja o azul, el camuflaje digital del mismo color más oscuro del pecho a la raya y la raya dorada a la altura de
// las axilas, en el tronco; las mangas, lisas y cortas. Dónde va, tools/ropa-publico.mjs (atributo _ROPA y, en la malla, ropaY0, ropaH,
// ropaRaya y ropaX); la tela, con las arrugas y las sombras de la prenda de debajo, relativa a su claridad media (uRopaRef), para que
// el rojo y el azul salgan iguales en todos. De lejos, los puntos del camuflaje se funden en su tono medio, como en la de verdad)
const CAMI_DECL = CAMI_GLSL;
// (y SOLO LA CAMISETA —el autor, 13 dic: «que los vecinos que tengan solo las camisetas»—: lo que asoma bajo la manga corta, de piel;
// vRopa.y, tools/ropa-publico.mjs _BRAZO. Primero la piel y encima la camiseta, para que no quede raya entre las dos)
// (cPre y ePre: el color de antes de teñir la prenda, que es el de la textura con sus luces)
const EQ_FRAG2 = `{ float lT = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), kPi = pielK(vRopa.y);
  if (kPi > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, pielAf(dot(cPre, vec3(0.2126, 0.7152, 0.0722))), kPi);
  float kEq = smoothstep(0.35, 0.75, vRopa.x) * (1.0 - kPi);
  if (kEq > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, camisetaAf(vEquipo, lT), kEq); }
  #include <roughnessmap_fragment>`;
const EQ_LUZ2 = `{ float lT = dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)), kPi = pielK(vRopa.y);
  if (kPi > 0.0) totalEmissiveRadiance = mix(totalEmissiveRadiance, pielAf(dot(ePre, vec3(0.2126, 0.7152, 0.0722)) / ${LUZ_PROPIA.toFixed(3)}) * ${LUZ_PROPIA.toFixed(3)}, kPi);
  float kEq = smoothstep(0.35, 0.75, vRopa.x) * (1.0 - kPi);
  if (kEq > 0.0) totalEmissiveRadiance = mix(totalEmissiveRadiance, camisetaAf(vEquipo, dot(totalEmissiveRadiance, vec3(0.2126, 0.7152, 0.0722)) / ${LUZ_PROPIA.toFixed(3)}) * ${LUZ_PROPIA.toFixed(3)}, kEq); }
  #include <lights_fragment_begin>`;
// (cada vecino de Herri Pilota con su pelo, su prenda de arriba y su pantalón: crowdSprites.js TINTE_GLSL. Antes de la camiseta de
// las cuadrillas, que va encima: de la prenda de los jóvenes de una cuadrilla, solo se ven teñidas las mangas largas de debajo)
const TINTE_FRAG = `diffuseColor.rgb = tinteAf(diffuseColor.rgb, vMapUv, 1.0);\n`;
const TINTE_LUZ = `totalEmissiveRadiance = tinteAf(totalEmissiveRadiance, vEmissiveMapUv, ${LUZ_PROPIA.toFixed(3)});\n`;
const SKIN_POS = `#include <begin_vertex>
  transformed = (skM * vec4(uCuello + cabR * (transformed - uCuello), 1.0)).xyz;
  vOclu = mix(0.6, 1.0, smoothstep(0.08, 0.62, transformed.y));`;
// EL VOLUMEN DEL PÚBLICO (14 dic 2026, noche; el autor: «el público hace movimientos muy básicos y parecen en 2D»). Con su luz propia y el
// cielo, de frente salían del mismo color por todas partes, como recortables. Ahora, encima de la luz del sitio: una luz principal desde
// arriba y un lado, fija respecto a la cámara, que aclara lo que mira hacia ella y oscurece los costados; los bordes, algo más oscuros,
// que recortan la figura; y de las rodillas para abajo, la sombra del banco de delante y del propio cuerpo (vOclu, por la altura de cada
// punto de la figura ya movida: sentado o de pie)
const VOLUMEN = `{ vec3 nV = normalize(normal), vV = normalize(vViewPosition);
  float kF = dot(nV, normalize(vec3(-0.45, 0.78, 0.45)));
  float forma = mix(0.64, 1.12, smoothstep(-0.4, 0.9, kF)), borde = mix(0.78, 1.0, smoothstep(0.04, 0.5, abs(dot(nV, vV))));
  outgoingLight *= forma * borde * vOclu; }
  #include <opaque_fragment>`;
function conEsqueleto(m, tex, quieto, clave, color = false, ropa = null, tinte = null, cab = null) {
  conPiel(m); const prev = m.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    prev?.call(this, sh, r);
    sh.uniforms.uHuesos = { value: tex }; sh.uniforms.uT = uT; sh.uniforms.uQuieto = { value: quieto };
    Object.assign(sh.uniforms, { uMiraA, uMiraB, uCuello: { value: cab?.cuello || new THREE.Vector3() }, uCabL: { value: cab?.L || new THREE.Vector3() }, uCabH: { value: cab?.H || new THREE.Vector4(-9, -9, -9, -9) } });
    if (ropa) Object.assign(sh.uniforms, camiUniforms(ropa));
    if (tinte) Object.assign(sh.uniforms, tinteUniforms(tinte));
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vOclu;\n' + SKIN_DECL + (ropa ? '\nvarying vec3 vRest;' : '') + (tinte ? '\n' + TINTE_VERT : '')).replace('#include <beginnormal_vertex>', SKIN_NORMAL).replace('#include <begin_vertex>', (ropa ? '\nvRest = position;\n' : '') + (tinte ? TINTE_VERT_MAIN + '\n' : '') + SKIN_POS);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRopa; varying vec3 vEquipo;' + (ropa ? '\n' + CAMI_DECL : '') + (tinte ? '\n' + TINTE_GLSL : '')).replace('#include <roughnessmap_fragment>', (ropa ? 'vec3 cPre = diffuseColor.rgb;\n' : '') + (tinte ? TINTE_FRAG : '') + (ropa ? EQ_FRAG2 : EQ_FRAG));
    // (los de lejos, sin textura: su color, también como luz propia, como en crowd3d)
    if (color) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * ' + LUZ_PROPIA.toFixed(2) + ';');
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', (ropa ? 'vec3 ePre = totalEmissiveRadiance;\n' : '') + (tinte ? TINTE_LUZ : '') + (ropa ? EQ_LUZ2 : EQ_LUZ));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOclu;').replace('#include <opaque_fragment>', VOLUMEN);
  };
  m.customProgramCacheKey = () => clave + (ropa ? '|camiAf' : '|eq') + (tinte ? '|tinte' : '') + '|vol';
  // (para que runtime.subePoco y upload encuentren la textura de los huesos y la suban con las demás)
  m.uniforms = { uHuesos: { value: tex } }; if (tinte) m.uniforms.uTinte = { value: tinte.tex };
  return m;
}

const mapDe = (o) => [].concat(o.material)[0]?.map || null;
const seVe = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const PUNTOS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
// el color de la textura bajo cada vértice (para la figura de lejos, que va sin textura)
function colores(o) {
  const g = o.geometry, n = g.attributes.position.count, UV = g.attributes.uv, mat = [].concat(o.material)[0], tx = mat.map, map = tx?.image ? pixels(tx) : null, mc = mat.color || new THREE.Color(1, 1, 1);
  const col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    if (map && UV) {
      const u = UV.getX(i), v = UV.getY(i), x = Math.min(map.w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * map.w)));
      const yy = map.flipY ? 1 - (v - Math.floor(v)) : v - Math.floor(v), y = Math.min(map.h - 1, Math.max(0, Math.floor(yy * map.h)));
      let r = 0, gg = 0, bb = 0;
      for (const [ox, oy] of PUNTOS) { const q = (Math.min(map.h - 1, Math.max(0, y + oy)) * map.w + Math.min(map.w - 1, Math.max(0, x + ox))) * 4; r += map.d[q]; gg += map.d[q + 1]; bb += map.d[q + 2]; }
      c.setRGB(r / 1275, gg / 1275, bb / 1275, THREE.SRGBColorSpace);
    } else c.setRGB(1, 1, 1);
    c.multiply(mc); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  return col;
}
// la figura de lejos: los vértices que, de pie, caen en la misma celda de «cell» metros se juntan en el más cercano al
// centro de la celda, con sus huesos y sus pesos (así se mueve igual que la entera). La textura se conserva: en cada
// celda queda un vértice por isla de la textura (los trozos unidos por triángulos; en las costuras el mismo punto está
// repetido), todos en el mismo sitio, así no se abren grietas, y cada uno con su punto de la textura
// (CALIDAD ABSOLUTA, 16 dic 2026 —el autor: «Calidad absoluta. Se ven fatal»—: la figura de lejos, igual de fina en el móvil que en
// el ordenador; antes, en el móvil, celdas de 6 cm y caras sin ojos. Es una malla por figura, compartida por todos: no gasta memoria)
const CELDA_LEJOS = 0.042;
// LA FIGURA DE LEJOS, SIMPLIFICADA DE VERDAD (16 dic 2026; el autor: «Los espectadores deben verse perfecto de calidad»). Antes se
// juntaban los vértices que caían en la misma celda: el pelo se comía la frente, los ojos se corrían y la cara salía como una
// mancha. Ahora, el simplificador de meshoptimizer: quita los triángulos que menos cambian la forma y la textura, y cada vértice que
// queda es uno de la figura entera, con su punto de la textura, sus huesos y sus pesos tal cual. Es la misma malla con menos
// triángulos —comparte todo con la entera, no gasta memoria—. TRIS_LEJOS, los triángulos que quedan (de unos 12.000)
const TRIS_LEJOS = 3500;   // (con 2.000 ya se notaba en la cara de cerca; con 3.500, casi igual que la entera)
// (TRES FIGURAS POR ESPECTADOR —16 dic 2026, el autor: «revisa la optimización para que vaya más rápido ahora va muy lento»—: la entera
// para los más cercanos, la media de 3.500 para los siguientes y, para los demás, la lejana —unos 2.300—: a esa distancia, en el móvil, una
// figura ocupa menos de 80 puntos de alto y no se distingue de la media. Con dos figuras, el público solo pasaba de 1,4 millones de triángulos)
const TRIS_LEJANA = 1200;   // (con 2.000 ya se notaba en la cara; con 3.500, casi igual que la entera)
// (el simplificador, uno para todas las figuras que se cocinan seguidas y fuera al acabar: su memoria no encoge nunca; util/simplificador.js. Su código, dentro del
// juego y no en una pieza aparte: se pedía justo al preparar el partido y, si no llegaba, la página se recargaba. 28 dic 2026; web/update.js)
let simp = null, simpUsos = 0;
const tomaSimp = () => { simpUsos++; return (simp ||= (() => { const m = nuevoSimplificador(); return m.ready.then(() => m); })()); };
const dejaSimp = () => { if (--simpUsos <= 0) { simpUsos = 0; simp = null; } };
async function lejosFino(geo, posada, tris = TRIS_LEJOS, err = 0.05, flags = []) {
  const pm = tomaSimp();
  try { return lejosFinoCon(await pm, geo, posada, tris, err, flags); } finally { dejaSimp(); }
}
function lejosFinoCon(MS, geo, posada, tris, err, flags) {
  const I0 = geo.index.array, I = I0 instanceof Uint32Array ? I0 : new Uint32Array(I0), U = geo.attributes.uv.array, N = geo.attributes.normal.array, n = U.length / 2;
  // (lo que no debe cambiar al quitar triángulos: el punto de la textura —la cara, los ojos, la boca— y algo la normal —la luz—)
  const at = new Float32Array(n * 5); for (let i = 0; i < n; i++) { at[i * 5] = U[i * 2]; at[i * 5 + 1] = U[i * 2 + 1]; at[i * 5 + 2] = N[i * 3]; at[i * 5 + 3] = N[i * 3 + 1]; at[i * 5 + 4] = N[i * 3 + 2]; }
  const [out] = MS.simplifyWithAttributes(I, posada, 3, at, 5, [1.5, 1.5, 0.4, 0.4, 0.4], null, Math.min(I.length, tris * 3), err, flags);
  const h = new THREE.BufferGeometry(); for (const k in geo.attributes) h.setAttribute(k, geo.attributes[k]);
  h.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(out) : out, 1));
  return h;
}
function simplifica(g, posada, cell, fino = null) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color?.array, RM = g.attributes.aRopaM?.array, U = g.attributes.uv.array, H = g.attributes.aHueso.array, W = g.attributes.aPeso.array, I = g.index.array, n = P.length / 3;
  const isla = new Uint32Array(n); for (let i = 0; i < n; i++) isla[i] = i;
  const raiz = (i) => { while (isla[i] !== i) { isla[i] = isla[isla[i]]; i = isla[i]; } return i; };
  for (let t = 0; t < I.length; t += 3) { const a = raiz(I[t]); isla[raiz(I[t + 1])] = a; isla[raiz(I[t + 2])] = a; }
  const cid = new Uint32Array(n), id = new Uint32Array(n), celdas = new Map(), grupos = new Map(), deCelda = []; let nc = 0, m = 0;
  for (let i = 0; i < n; i++) {
    // (fino: la cabeza, con la celda a la mitad; con la gruesa, los ojos y la boca de la textura se deshacían)
    const ce = fino?.[i] ? cell * 0.5 : cell, k = `${fino?.[i] ? 'f' : ''}${Math.floor(posada[i * 3] / ce)},${Math.floor(posada[i * 3 + 1] / ce)},${Math.floor(posada[i * 3 + 2] / ce)}`;
    let c = celdas.get(k); if (c === undefined) celdas.set(k, c = nc++); cid[i] = c;
    const k2 = c + ':' + raiz(i); let r = grupos.get(k2); if (r === undefined) { grupos.set(k2, r = m++); deCelda.push(c); } id[i] = r;
  }
  const cen = new Float32Array(nc * 3), cnt = new Float32Array(nc), repC = new Int32Array(nc).fill(-1), dC = new Float32Array(nc).fill(Infinity);
  for (let i = 0; i < n; i++) { const c = cid[i]; cnt[c]++; for (let a = 0; a < 3; a++) cen[c * 3 + a] += posada[i * 3 + a]; }
  for (let c = 0; c < nc; c++) for (let a = 0; a < 3; a++) cen[c * 3 + a] /= cnt[c];
  const repG = new Int32Array(m).fill(-1), dG = new Float32Array(m).fill(Infinity), col = new Float32Array(m * 3), cg = new Float32Array(m);
  for (let i = 0; i < n; i++) {
    const c = cid[i], r = id[i], d = (posada[i * 3] - cen[c * 3]) ** 2 + (posada[i * 3 + 1] - cen[c * 3 + 1]) ** 2 + (posada[i * 3 + 2] - cen[c * 3 + 2]) ** 2;
    if (d < dC[c]) { dC[c] = d; repC[c] = i; } if (d < dG[r]) { dG[r] = d; repG[r] = i; }
    cg[r]++; if (C) for (let a = 0; a < 3; a++) col[r * 3 + a] += C[i * 3 + a];
  }
  // (la normal de cada punto, la media de todas las de su celda —de todas sus islas—, no la de un vértice suelto: con la de uno solo, cada
  // triángulo grande tomaba la luz de un trozo distinto y la figura salía a facetas, como de papel; 15 dic 2026, el autor: «Los espectadores
  // deben verse perfectos»)
  const nCel = new Float32Array(nc * 3); for (let i = 0; i < n; i++) { const c = cid[i]; for (let a = 0; a < 3; a++) nCel[c * 3 + a] += N[i * 3 + a]; }
  for (let c = 0; c < nc; c++) { const l = Math.hypot(nCel[c * 3], nCel[c * 3 + 1], nCel[c * 3 + 2]) || 1; for (let a = 0; a < 3; a++) nCel[c * 3 + a] /= l; }
  const pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), uv = new Float32Array(m * 2), hu = new Float32Array(m * 4), pe = new Float32Array(m * 4), rm = RM ? new Float32Array(m * 2) : null;
  for (let r = 0; r < m; r++) {
    const i = repC[deCelda[r]], j = repG[r]; if (rm) { rm[r * 2] = RM[j * 2]; rm[r * 2 + 1] = RM[j * 2 + 1]; }
    pos.set(P.subarray(i * 3, i * 3 + 3), r * 3); nor.set(nCel.subarray(deCelda[r] * 3, deCelda[r] * 3 + 3), r * 3); hu.set(H.subarray(i * 4, i * 4 + 4), r * 4); pe.set(W.subarray(i * 4, i * 4 + 4), r * 4);
    uv.set(U.subarray(j * 2, j * 2 + 2), r * 2); for (let a = 0; a < 3; a++) col[r * 3 + a] /= cg[r];
  }
  const out = [];
  for (let t = 0; t < I.length; t += 3) { const a = id[I[t]], b = id[I[t + 1]], c = id[I[t + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const h = new THREE.BufferGeometry();
  h.setAttribute('position', new THREE.BufferAttribute(pos, 3)); h.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (C) h.setAttribute('color', new THREE.BufferAttribute(col, 3)); h.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  h.setAttribute('aHueso', new THREE.BufferAttribute(hu, 4)); h.setAttribute('aPeso', new THREE.BufferAttribute(pe, 4)); if (rm) h.setAttribute('aRopaM', new THREE.BufferAttribute(rm, 2));
  h.setIndex(m < 65536 ? new THREE.Uint16BufferAttribute(out, 1) : new THREE.Uint32BufferAttribute(out, 1));
  return h;
}

// una figura: su malla con huesos y pesos, la de lejos, la textura con todos sus cuadros y dónde empieza cada movimiento
// (culoObj: la altura del asiento, si se sienta; o 'pie', para el público de los frontones sin asientos ni bancadas. El autor, 28 dic 2026:
// «En los frontones en los que no haya asientos o bancadas, el público estará de pie animando»: los mismos cuerpos y los mismos gestos, con
// los pies en el suelo y sus propias maneras de estar)
async function cocinaFigura(fig, num = 0, culoObj = null) {
  const PIE = culoObj === 'pie'; if (PIE) culoObj = null;
  const gl = await loadMeshy(fig.meshy, true);
  const c = new GlbChar(gl, MESHY_GAIT), root = c.root; cabezaPublico(fig.meshy, root);
  root.scale.setScalar(gl.userData.fit || 1);
  c.update(0.3); root.updateMatrixWorld(true);
  const B = {}, todos = []; root.traverse(o => { if (o.isBone) { B[o.name.replace(/[.:]/g, '').replace(/^mixamorig/, '')] = o; todos.push(o); } });
  const R = todos.map(b => ({ b, p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() }));
  const reposo = () => { for (const r of R) { r.b.position.copy(r.p); r.b.quaternion.copy(r.q); r.b.scale.copy(r.s); } };
  // (la palma que cuelga de otra rama: la chica de quince años trae, al lado de la mano y también hijos del antebrazo, Bone_020 y Bone_019, que
  // llevan la palma; la mano solo lleva los dedos. Al girar la mano, la palma se quedaba quieta, plana, y los dedos se doblaban solos: al
  // aplaudir parecían cruzarse. Esa rama sigue a la mano: el mismo giro, alrededor de la muñeca)
  const _sq = new THREE.Quaternion(), _sp = new THREE.Vector3();
  const SIGUE = ['Left', 'Right'].flatMap(sd => { const an = B[sd + 'ForeArm'], ha = B[sd + 'Hand']; if (!an || !ha) return [];
    return an.children.filter(x => x.isBone && x !== ha).map(b => ({ b, ha, q0h: ha.quaternion.clone(), p0h: ha.position.clone(), q0b: b.quaternion.clone(), p0b: b.position.clone() })); });
  const sigueMano = () => { for (const S of SIGUE) { _sq.copy(S.q0h).invert().premultiply(S.ha.quaternion); S.b.quaternion.copy(S.q0b).premultiply(_sq); S.b.position.copy(S.ha.position).add(_sp.copy(S.p0b).sub(S.p0h).applyQuaternion(_sq)); } };
  // las mallas, con sus huesos numerados seguidos (una sola en los personajes de hoy)
  const ms = []; root.traverse(o => { if (o.isMesh && !o.userData.outline && !/Pestanas/.test(o.name) && seVe(o)) ms.push(o); });
  const vb = [], vbNombre = [], vbSk = [], partes = [], mapas = []; let ropa = null, tinteL = null;
  for (const o of ms) {
    const g0 = o.geometry, n = g0.attributes.position.count, base = vb.length, hu = new Float32Array(n * 4), pe = new Float32Array(n * 4);
    if (o.isSkinnedMesh) {
      const sk = o.skeleton, SI = g0.attributes.skinIndex, SW = g0.attributes.skinWeight;
      // (como el sombreador de three.js: la malla · bindMatrixInverse · hueso · su inversa de reposo · bindMatrix)
      sk.boneInverses = sk.boneInverses.map(m => m.clone());   // (propias de esta figura: los nudillos de los dedos se mueven más abajo)
      sk.bones.forEach((b, j) => { vbNombre.push(b.name); vbSk.push([sk, j]); vb.push(() => _m.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(_m2.multiplyMatrices(b.matrixWorld, sk.boneInverses[j])).multiply(o.bindMatrix)); });
      for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 4; k++) s += SW.getComponent(i, k); s = s || 1; for (let k = 0; k < 4; k++) { hu[i * 4 + k] = base + SI.getComponent(i, k); pe[i * 4 + k] = SW.getComponent(i, k) / s; } }
    } else { vbNombre.push(o.name || ''); vb.push(() => _m.copy(o.matrixWorld)); for (let i = 0; i < n; i++) { hu[i * 4] = base; pe[i * 4] = 1; } }
    const g = new THREE.BufferGeometry();
    // (en números de verdad: los archivos ligeros traen la posición, la normal y la textura comprimidas en enteros)
    const flota = (at, sz) => { const f = new Float32Array(n * sz); for (let i = 0; i < n; i++) for (let k = 0; k < sz; k++) f[i * sz + k] = at.getComponent(i, k); return new THREE.BufferAttribute(f, sz); };
    g.setAttribute('position', flota(g0.attributes.position, 3));
    g.setAttribute('normal', g0.attributes.normal ? flota(g0.attributes.normal, 3) : new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3));
    g.setAttribute('uv', g0.attributes.uv ? flota(g0.attributes.uv, 2) : new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    // (el color bajo cada vértice, solo para las figuras de varias piezas o sin textura, que de lejos van sin ella:
    // leer la textura entera de cada figura eran unos 4 MB por figura en el móvil)
    if (ms.length > 1 || !mapDe(o)) g.setAttribute('color', new THREE.BufferAttribute(colores(o), 3));
    g.setAttribute('aHueso', new THREE.BufferAttribute(hu, 4)); g.setAttribute('aPeso', new THREE.BufferAttribute(pe, 4));
    // (la prenda de arriba, si la trae: tools/ropa-publico.mjs; y la claridad media de la prenda)
    // (con el brazo que va de piel en los de las cuadrillas —_brazo—, en la segunda componente; el color de su piel y la claridad de lo que se pinta)
    if (g0.attributes._ropa) { const rm = new Float32Array(n * 2), ra = g0.attributes._ropa, ba = g0.attributes._brazo; for (let i = 0; i < n; i++) { rm[i * 2] = ra.getX(i); rm[i * 2 + 1] = ba ? ba.getX(i) : 0; }
      g.setAttribute('aRopaM', new THREE.BufferAttribute(rm, 2)); const u = o.userData; ropa = { ref: u.ropaLum || 0.3, y0: u.ropaY0 ?? 0, h: u.ropaH || 1, raya: u.ropaRaya ?? 0.72, x: u.ropaX || 0.15, piel: u.piel || [0.85, 0.42, 0.27], bRef: u.brazoLum || 0.15, brazos: u.brazos }; }
    if (o.userData.tinteL && mapDe(o)) tinteL = o.userData.tinteL;
    g.setIndex(g0.index ? g0.index.clone() : [...Array(n).keys()]);
    partes.push(g); mapas.push(mapDe(o));
  }
  if (!partes.length) throw new Error('figura sin malla: ' + fig.meshy);
  // (dónde está el pelo, la prenda de arriba y el pantalón de cada vecino de Herri Pilota: tools/tinte-publico.mjs; crowdSprites.js tinteDe)
  const txT = tinteL && partes.length === 1 ? await cargaTinte(fig.meshy) : null, tinte = txT ? { tex: txT, L: tinteL } : null;
  const geo = partes.length > 1 ? mergeGeometries(partes, true) : partes[0];
  if (partes.length > 1) partes.forEach(p => p.dispose());

  // ── los cuadros ──
  const filas = [], clips = {};
  const toma = () => { sigueMano(); root.updateMatrixWorld(true); const f = new Float32Array(vb.length * 12); vb.forEach((fn, k) => { const e = fn().elements; f[k * 12] = e[0]; f[k * 12 + 1] = e[4]; f[k * 12 + 2] = e[8]; f[k * 12 + 3] = e[12]; f[k * 12 + 4] = e[1]; f[k * 12 + 5] = e[5]; f[k * 12 + 6] = e[9]; f[k * 12 + 7] = e[13]; f[k * 12 + 8] = e[2]; f[k * 12 + 9] = e[6]; f[k * 12 + 10] = e[10]; f[k * 12 + 11] = e[14]; }); filas.push(f); };
  const graba = (nombre, n, fn, fps = FPS) => { clips[nombre] = { f0: filas.length, n, fps }; for (let k = 0; k < n; k++) { fn(k); toma(); } };
  // las medidas de las piernas, de pie y en reposo
  const wp = (b) => b.getWorldPosition(new THREE.Vector3());
  const H0 = wp(B.Hips), piernas = ['Left', 'Right'].map((s, i) => {
    const up = B[s + 'UpLeg'], lo = B[s + 'Leg'], pie = B[s + 'Foot'], J = wp(up), K = wp(lo), A = wp(pie);
    const L1 = Math.hypot(K.y - J.y, K.z - J.z), L2 = Math.hypot(A.y - K.y, A.z - K.z), thR = Math.atan2(K.z - J.z, J.y - K.y), kR = thR - Math.atan2(A.z - K.z, K.y - A.y);
    return { up, lo, pie, J, A, L1, L2, thR, kR, thS: Math.PI / 2 - (i ? -0.04 : 0.06), kS: Math.PI / 2 - 0.08 };
  });
  const muslo = (piernas[0].L1 + piernas[1].L1) / 2; let BAJA = PIE ? 0 : muslo * 0.95;
  // (sentado, como sitPose de crowdSprites.js: la cadera baja lo que mide el muslo; el tobillo queda donde lo deja esa
  // postura, y de ahí no se mueve hasta estar de pie)
  for (const L of piernas) {
    if (PIE) { L.Asy = L.A.y; L.Asz = L.A.z; L.Ksz = Infinity; continue; }   // (de pie, los pies donde los tiene en reposo: ni avanza ni se sienta)
    const Jy = L.J.y - BAJA, Jz = L.J.z, Ky = Jy - L.L1 * Math.cos(L.thS), Kz = Jz + L.L1 * Math.sin(L.thS);
    L.Asy = Ky - L.L2 * Math.cos(L.thS - L.kS); L.Asz = Kz + L.L2 * Math.sin(L.thS - L.kS); L.Ksz = Kz;   // (Ksz: hasta dónde llega la rodilla sentado)
  }
  // (de pie, delante del asiento: lo que avanza la cadera para quedar encima de los pies)
  const AVANZA = (piernas[0].Asz - piernas[0].A.z + piernas[1].Asz - piernas[1].A.z) / 2, RODILLA = 0.03;   // (RODILLA: lo que puede adelantarse la rodilla al levantarse; ver postura)
  const padre = B.Hips.parent;
  // ── las manos ──
  // Los personajes no tienen huesos en los dedos: hacia dónde mira la palma y hacia dónde apuntan los dedos se mide en la
  // malla sin mover (los vértices de la mano; con los brazos abiertos, la palma mira al suelo) y se sigue con el hueso de
  // la mano. Así se pide «la palma hacia abajo, sobre el muslo» sin depender del reposo del personaje, que trae los
  // antebrazos levantados y las palmas hacia delante: sentados, todos enseñaban las palmas hacia arriba (el autor, 19 de
  // noviembre: «deben estar con las palmas hacia abajo, o apoyadas en las rodillas»)
  const sinPrefijo = (x) => x.replace(/[.:]/g, '').replace(/^mixamorig/, ''), kH = (nm) => vbNombre.findIndex(x => sinPrefijo(x) === nm);
  const aMalla = (nm) => { const k = kH(nm); return k < 0 || !B[nm] ? null : wp(B[nm]).applyMatrix4(vb[k]().clone().invert()); };   // (un hueso, en la malla sin mover)
  const Pg = geo.attributes.position.array, Hg = geo.attributes.aHueso.array, Wg = geo.attributes.aPeso.array;
  const deHueso = (k, min = 0.6) => { const o = []; for (let i = 0; i < Pg.length / 3; i++) { let w = 0; for (let j = 0; j < 4; j++) if (Hg[i * 4 + j] === k) w += Wg[i * 4 + j]; if (w > min) o.push(i); } return o; };
  const arribaG = (() => { const a = aMalla('Head'), b = aMalla('Hips'); return a && b ? a.sub(b).normalize() : new THREE.Vector3(0, 1, 0); })();
  // (los costados de la prenda, del brazo al tronco: el rig de Meshy da al brazo parte del costado, por debajo de la axila y hasta la
  // cadera, y al levantar el brazo —el puño, el salto— el jersey de la mujer y la rebeca de la abuela se estiraban del sobaco a la cadera
  // como un ala, con el bajo en picos. Lo que queda por debajo de la axila y lejos del hueso del brazo pasa al tronco, poco a poco; la mano, no)
  {
    const espina = ['Spine', 'Spine1', 'Spine2'].map(nm => ({ k: kH(nm), p: aMalla(nm) })).filter(e => e.k >= 0 && e.p);
    const iz = aMalla('LeftArm'), de = aMalla('RightArm');
    if (espina.length && iz && de) {
      const q = new THREE.Vector3(), nV = Pg.length / 3, F = new Float32Array(nV), LADO = new Int8Array(nV).fill(-1), ESP = new Int32Array(nV), CAD = [], MAN = [], SH = [], RA = []; let cambia = 0;
      const clave = new Map(), rep = new Int32Array(nV);
      for (let i = 0; i < nV; i++) { const kk = Math.round(Pg[i * 3] * 2e4) + ',' + Math.round(Pg[i * 3 + 1] * 2e4) + ',' + Math.round(Pg[i * 3 + 2] * 2e4); const r0 = clave.get(kk); if (r0 === undefined) { clave.set(kk, i); rep[i] = i; } else rep[i] = r0; }
      const vec = new Map(), une = (x, y) => { if (x === y) return; let A = vec.get(x); if (!A) vec.set(x, A = new Set()); A.add(y); };
      const ix = geo.index.array; for (let t = 0; t < ix.length; t += 3) { const a0 = rep[ix[t]], b0 = rep[ix[t + 1]], c0 = rep[ix[t + 2]]; une(a0, b0); une(b0, a0); une(b0, c0); une(c0, b0); une(a0, c0); une(c0, a0); }
      ['Left', 'Right'].forEach((s, lado) => {
        const Sh = aMalla(s + 'Arm'), E = aMalla(s + 'ForeArm'), Hm = aMalla(s + 'Hand'); if (!Sh || !E || !Hm || !B[s + 'Arm']) return;
        // (todo lo del brazo: el hombro, el brazo, el antebrazo, la mano, los dedos y lo que cuelgue del antebrazo)
        const cadena = new Set(); B[s + 'Arm'].traverse(b => { if (b.isBone) { const k = kH(sinPrefijo(b.name)); if (k >= 0) cadena.add(k); } }); if (kH(s + 'Shoulder') >= 0) cadena.add(kH(s + 'Shoulder'));
        // (los tres tramos —brazo, antebrazo, mano— con su grueso: lo que se apartan de su hueso los vértices de cada uno, a media altura)
        // (la mano y los dedos no se tocan: la mano entera, con lo que cuelgue del antebrazo a su lado —la palma de la chica de quince años—)
        const mano = new Set(); for (const b0 of B[s + 'ForeArm'] ? B[s + 'ForeArm'].children : []) if (b0.isBone) b0.traverse(b => { if (b.isBone) { const k = kH(sinPrefijo(b.name)); if (k >= 0) mano.add(k); } });
        const tramos = [[Sh, E, kH(s + 'Arm')], [E, Hm, kH(s + 'ForeArm')]].map(([a, b, k]) => {
          const ej = b.clone().sub(a), L = ej.length(); ej.normalize(); const ds = [];
          if (k >= 0) for (const i of deHueso(k, 0.7)) { q.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]).sub(a); const t = q.dot(ej); if (t > L * 0.25 && t < L * 0.75) ds.push(q.addScaledVector(ej, -t).length()); }
          ds.sort((x, y) => x - y); return { a, ej, L, r: ds.length >= 8 ? ds[Math.floor(ds.length / 2)] : 0 };
        }).filter(T => T.r > 0);
        if (tramos.length < 2) return; const rA = tramos[0].r; CAD[lado] = cadena; MAN[lado] = mano; SH[lado] = Sh; RA[lado] = rA;
        const cerca = (qq) => { let a = Infinity; for (const T of tramos) { const v = qq.clone().sub(T.a), t = Math.min(T.L, Math.max(0, v.dot(T.ej))); a = Math.min(a, v.addScaledVector(T.ej, -t).length() / T.r); } return a; };
        // (lo que está por debajo de la axila y lejos del brazo —más de dos veces el grueso de su tramo— es del tronco: los costados y el bajo de
        // la prenda. Con los brazos en reposo hacia abajo, el bajo del jersey queda a un palmo del antebrazo y de la mano, y Meshy se lo daba a ellos)
        for (let i = 0; i < Pg.length / 3; i++) {
          let w = 0, wm = 0; for (let j = 0; j < 4; j++) { if (cadena.has(Hg[i * 4 + j])) w += Wg[i * 4 + j]; if (mano.has(Hg[i * 4 + j])) wm += Wg[i * 4 + j]; } if (w <= 0 || wm > 0.3) continue;
          q.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]); const u = q.clone().sub(Sh).dot(arribaG); if (u > -1.0 * rA) continue;
          { const T = tramos[1]; if (q.clone().sub(T.a).dot(T.ej) > T.L * 0.9) continue; }   // (más allá de la muñeca, es la mano)
          const a = cerca(q), f = Math.min(1, Math.max(0, (-u - 1.0 * rA) / (0.6 * rA))) * Math.min(1, Math.max(0, (a - 1.3) / 0.45));
          if (f <= 0) continue;
          if (f > F[i]) { F[i] = f; LADO[i] = lado; let e = 0; espina.forEach((x, k) => { if (Math.abs(q.clone().sub(x.p).dot(arribaG)) < Math.abs(q.clone().sub(espina[e].p).dot(arribaG))) e = k; }); ESP[i] = e; }
        }
      });
      // (y la decisión, suavizada sobre la malla: cada vértice, como la mediana de los que le rodean. Un vértice suelto que se queda con el brazo
      // entre los del costado hacía un pico al levantarlo, y uno de la manga que pasaba al tronco, un hilo colgando del brazo)
      // (lo que no tiene nada del brazo cuenta como tronco si está por debajo de la axila: un vértice del costado rodeado de costado, al tronco)
      const brazoDe = (i) => { let w = 0; for (let j = 0; j < 4; j++) { const kk = Hg[i * 4 + j]; if (CAD.some(C => C && C.has(kk))) w += Wg[i * 4 + j]; } return w; };
      const Fr = new Float32Array(nV), enJuego = [];
      for (let i = 0; i < nV; i++) if (rep[i] === i) {
        if (brazoDe(i) > 0) { enJuego.push(i); continue; }
        q.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]); let g = 1; SH.forEach((Sh, l) => { if (Sh) g = Math.min(g, Math.min(1, Math.max(0, (-q.clone().sub(Sh).dot(arribaG) - 1.0 * RA[l]) / (0.6 * RA[l])))); }); Fr[i] = g;
      }
      for (let i = 0; i < nV; i++) if (brazoDe(rep[i]) > 0) Fr[rep[i]] = Math.max(Fr[rep[i]], F[i]);
      for (let pasada = 0; pasada < 2; pasada++) { const Fn = Fr.slice(); for (const i of enJuego) { const A = vec.get(i); if (!A || A.size < 2) continue; const vs = [Fr[i], ...[...A].map(x => Fr[x])].sort((x, y) => x - y); Fn[i] = vs[Math.floor(vs.length / 2)]; } Fr.set(Fn); }
      for (let i = 0; i < nV; i++) {
        const f = Fr[rep[i]]; if (f <= 0.02) continue;
        let lado = LADO[i] >= 0 ? LADO[i] : LADO[rep[i]]; if (lado < 0) { for (const x of vec.get(rep[i]) || []) if (LADO[x] >= 0) { lado = LADO[x]; break; } } if (lado < 0 || !CAD[lado]) continue;
        const cadena = CAD[lado], mano = MAN[lado], e = espina[LADO[i] >= 0 ? ESP[i] : ESP[rep[i]]] || espina[0];
        const M = new Map(); for (let j = 0; j < 4; j++) M.set(Hg[i * 4 + j], (M.get(Hg[i * 4 + j]) || 0) + Wg[i * 4 + j]);
        for (const [kk, x] of [...M]) if (cadena.has(kk) && !mano.has(kk)) { const dw = x * f; M.set(kk, x - dw); M.set(e.k, (M.get(e.k) || 0) + dw); }
        const top = [...M].filter(x => x[1] > 1e-5).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, x) => a + x[1], 0) || 1;
        for (let j = 0; j < 4; j++) { Hg[i * 4 + j] = top[j] ? top[j][0] : top[0][0]; Wg[i * 4 + j] = top[j] ? top[j][1] / sum : 0; }
        cambia++;
      }
      if (cambia) { geo.attributes.aHueso.needsUpdate = true; geo.attributes.aPeso.needsUpdate = true; }
    }
  }
  // LOS NUDILLOS, EN SU SITIO. Meshy pone las tres articulaciones de cada dedo seguidas y a la misma distancia, en el primer tercio del dedo:
  // la última falange se llevaba más de medio dedo (medido: su piel, de media, una falange y media más allá de su hueso) y al cerrar el puño el
  // dedo se doblaba por la base y seguía recto, como un pico (la mujer de cincuenta) o en garra (el chico de quince años). Cada nudillo va a su
  // sitio en el dedo de la malla —el centro del dedo, a las medidas de una mano de verdad: de la base a la punta, la primera falange casi la
  // mitad, la segunda algo más de un cuarto y la última el resto—, con su hueso y su inversa de reposo movidos a la vez, que en reposo nada
  // cambie. (El autor, 14 dic 2026: «Revisa todo al detalle. No quiero ni un error»)
  const PULGAR = {};
  for (const s of ['Left', 'Right']) {
    for (const d of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
      const bs = [1, 2, 3, 4].map(k => B[s + 'Hand' + d + k]), ks = [1, 2, 3, 4].map(k => kH(s + 'Hand' + d + k));
      if (bs.slice(0, 3).some(b => !b) || ks.slice(0, 3).some(k => k < 0)) continue;
      const H0 = aMalla(s + 'Hand' + d + '1'), H1 = aMalla(s + 'Hand' + d + '2'); if (!H0 || !H1) continue;
      // (su piel: lo que va con sus huesos; sin piel propia —la chica de quince años, la abuela— sus huesos ya van a su medida)
      const P = []; for (let i = 0; i < Pg.length / 3; i++) { let w = 0; for (let j = 0; j < 4; j++) if (ks.includes(Hg[i * 4 + j])) w += Wg[i * 4 + j]; if (w > 0.5) P.push(new THREE.Vector3(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2])); }
      // (el pulgar de la chica de quince años y de la abuela: sin piel propia, y Meshy le puso los huesos en espejo, del lado del meñique y fuera
      // de la mano; al cerrarla, el pulgar de verdad se quedaba tieso y, con él mal puesto, la palma de esas dos miraba al revés. Su piel, por la
      // forma —lejos de la muñeca, que no tire del puño de la manga—, y sus cuatro huesos, en ella)
      let base = null;
      if (P.length < 20 && d === 'Thumb') {
        const Hm = aMalla(s + 'Hand'), Em = aMalla(s + 'ForeArm'), I1 = aMalla(s + 'HandIndex1'), K1 = aMalla(s + 'HandPinky1'), M1 = aMalla(s + 'HandMiddle1');
        if (Hm && Em && I1 && K1 && M1) {
          const ax = Hm.clone().sub(Em).normalize(), u = I1.clone().sub(K1); u.addScaledVector(ax, -u.dot(ax)); const sp = u.length() / 3; u.normalize();
          const hI = M1.clone().sub(Hm).dot(ax), lI = I1.clone().sub(Hm).dot(u), lK = K1.clone().sub(Hm).dot(u), mano = new Set([kH(s + 'Hand'), ...ks]);
          for (const b0 of B[s + 'ForeArm'] ? B[s + 'ForeArm'].children : []) if (b0.isBone) b0.traverse(b => { if (b.isBone) { const k = kH(sinPrefijo(b.name)); if (k >= 0) mano.add(k); } });
          // (los huesos del pulgar, ¿dentro de la mano? Si su punta queda lejos de la piel —fuera de la mano—, Meshy los puso en espejo: se reflejan
          // al otro lado del eje de la mano y su piel es la que queda alrededor de ese pulgar reflejado, hasta su punta)
          const cad = [1, 2, 3, 4].map(k => aMalla(s + 'Hand' + d + k)).filter(Boolean), ptsM = [];
          for (let i = 0; i < Pg.length / 3; i++) { let w = 0; for (let j = 0; j < 4; j++) if (mano.has(Hg[i * 4 + j])) w += Wg[i * 4 + j]; if (w >= 0.5) ptsM.push(i); }
          const cerca = (q, r) => ptsM.filter(i => _v.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]).distanceTo(q) < r).length;
          const espejo = (q) => { const r = q.clone().sub(Hm), l = r.dot(u); return Hm.clone().add(r.addScaledVector(u, -2 * l)); };
          const fuera = cad.length > 2 && cerca(cad[cad.length - 1], sp * 0.5) < 2, eje = fuera ? cad.map(espejo) : cad;
          // (de ese lado, lo que queda más allá del dedo de fuera: por debajo de sus nudillos, todo; a su altura, solo lo que se aparta de él)
          const lado = Math.sign(eje[eje.length - 1].clone().sub(Hm).dot(u)) || 1, lE = Math.abs(lado > 0 ? lI : lK), hK = (lado > 0 ? I1 : K1).clone().sub(Hm).dot(ax);
          const sel = ptsM.filter(i => { _v.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]).sub(Hm); const h = _v.dot(ax), l = _v.dot(u) * lado; if (h < hI * 0.3 || h > hI * 1.25) return false; return l > lE + (h > hK * 0.9 ? sp * 0.4 : 0); });
          if (sel.length >= 10) { PULGAR[s] = new Set(sel); for (const i of sel) P.push(new THREE.Vector3(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]));
            // (su eje, de la base a lo más alejado de la muñeca; la base, donde arranca de la palma)
            const c = new THREE.Vector3(); for (const q of P) c.add(q); c.divideScalar(P.length);
            let far = P[0]; for (const q of P) if (q.distanceTo(Hm) > far.distanceTo(Hm)) far = q;
            const e = far.clone().sub(c).normalize(), pr = P.map(q => _v.copy(q).sub(c).dot(e)).sort((x, y) => x - y);
            base = c.clone().addScaledVector(e, pr[Math.floor(pr.length * 0.03)]); }
        }
      }
      if (P.length < 20) continue;
      if (base) { H0.copy(base); H1.copy(P.reduce((m, q) => q.distanceTo(base) > m.distanceTo(base) ? q : m, P[0])); }
      // (hacia dónde va el dedo: de la base al centro de lo que queda más allá, dos veces)
      let a = H1.clone().sub(H0).normalize();
      for (let it = 0; it < 2; it++) { const c = new THREE.Vector3(); let n = 0; for (const q of P) if (_v.copy(q).sub(H0).dot(a) > 0) { c.add(q); n++; } if (!n) break; a = c.divideScalar(n).sub(H0).normalize(); }
      const ts = P.map(q => _v.copy(q).sub(H0).dot(a)).sort((x, y) => x - y), Lf = ts[Math.floor(ts.length * 0.98)];
      if (!base && !(Lf > H1.distanceTo(H0) * 2.4)) continue;   // (ya a su medida)
      const centro = (f) => { const c = new THREE.Vector3(); let n = 0; for (const q of P) if (Math.abs(_v.copy(q).sub(H0).dot(a) - f * Lf) < Lf * 0.07) { c.add(q); n++; } return n > 2 ? c.divideScalar(n) : H0.clone().addScaledVector(a, f * Lf); };
      // (el pulgar: del arranque en la muñeca, el metacarpiano casi la mitad; los dedos, la primera falange algo menos de la mitad)
      const FR = d === 'Thumb' ? [0.43, 0.73, 0.96] : [0.47, 0.75, 0.96];
      root.updateMatrixWorld(true);
      // (cada nudillo nuevo, en el mundo, con su falange de antes; y cómo estaban los huesos)
      // (el pulgar sin hueso: todo con la mano, que es la que lo lleva ahora)
      const kMa = kH(s + 'Hand'), W = FR.map((f, j) => centro(f).applyMatrix4(vb[base ? kMa : ks[j]]())), antes = bs.map(b => b && b.matrixWorld.clone()), j0 = base ? 0 : 1;
      if (base) W.unshift(centro(0.04).applyMatrix4(vb[kMa]())); else W.unshift(null);
      for (let j = j0; j < 4; j++) { const b = bs[j]; if (!b) continue; b.position.copy(b.parent.worldToLocal(W[j].clone())); b.updateMatrixWorld(true); }
      for (let j = j0; j < 4; j++) { const b = bs[j]; if (!b) continue; const r = R.find(x => x.b === b); if (r) r.p.copy(b.position);
        if (ks[j] >= 0) { const [sk, jj] = vbSk[ks[j]];
          // (en reposo, el pulgar recolocado se mueve como la mano, que es la que llevaba su piel; los demás, como antes de mover el nudillo)
          if (base) { const [skM, jM] = vbSk[kMa]; sk.boneInverses[jj] = new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(B[s + 'Hand'].matrixWorld).multiply(skM.boneInverses[jM]); }
          else sk.boneInverses[jj] = new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(antes[j]).multiply(sk.boneInverses[jj]); } }
    }
  }
  // LOS DEDOS, DESDE CERO, EN TODAS LAS MANOS: la chica de quince años y la abuela traen los huesos de los dedos, pero Meshy dejó toda la mano
  // en el hueso de la mano (o en la palma de al lado), y en los demás la piel de cada dedo no iba con sus falanges (arriba). Cada punto de la mano
  // va con la falange más cercana —su tramo, de un nudillo al siguiente—, mezclado con la de antes en cada nudillo y con la palma en el
  // primero; lo que queda más cerca de la palma sigue como estaba. (El autor, 14 dic 2026: «Y si no lo creas desde cero»)
  for (const s of ['Left', 'Right']) {
    const ma = B[s + 'Hand'], an = B[s + 'ForeArm']; if (!ma || !an) continue;
    const dedosK = new Set(vbNombre.map((x, j) => new RegExp('^' + s + 'Hand(Thumb|Index|Middle|Ring|Pinky)\\d$').test(sinPrefijo(x)) ? j : -1).filter(j => j >= 0));
    const manoK = new Set(); for (const b0 of an.children) if (b0.isBone) b0.traverse(b => { if (b.isBone && !/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(b.name)) { const k = kH(sinPrefijo(b.name)); if (k >= 0) manoK.add(k); } });
    const Hm = aMalla(s + 'Hand'), Em = aMalla(s + 'ForeArm'); if (!Hm || !Em) continue; const ejeM = Hm.clone().sub(Em).normalize();
    const tramos = [], palma = [], deDedo = new Map();
    for (const d of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
      for (let k = 1; k <= 4; k++) { const kk = kH(s + 'Hand' + d + k); if (kk >= 0) deDedo.set(kk, d); }
      const pts = [1, 2, 3, 4].map(k => ({ k: kH(s + 'Hand' + d + k), p: aMalla(s + 'Hand' + d + k) })).filter(x => x.p);
      if (pts.length < 3 || pts.some((x, j) => j < 3 && x.k < 0)) continue;
      if (pts.length === 3) pts.push({ k: -1, p: pts[2].p.clone().sub(pts[1].p).add(pts[2].p) });
      palma.push({ a: Hm, b: pts[0].p });
      for (let j = 0; j < 3; j++) { const a = pts[j].p, b = pts[j + 1].p, e = b.clone().sub(a), L = e.length(); tramos.push({ a, e: e.normalize(), L, k: pts[j].k, prev: j ? pts[j - 1].k : -1, next: j < 2 ? pts[j + 1].k : -1, j, d }); }
    }
    if (tramos.length < 9) continue;
    const dSeg = (q, a, e, L) => { const v = q.clone().sub(a), t = Math.min(L, Math.max(0, v.dot(e))); return [v.addScaledVector(e, -t).length(), t / L]; };
    let pone = 0;
    for (let i = 0; i < Pg.length / 3; i++) {
      // (la mano y, en los que Meshy dio piel a los dedos, también los dedos: con sus nudillos ya en su sitio —arriba—, cada falange se queda
      // con lo suyo; si el punto era de un dedo, solo entre las falanges de ese dedo, que donde se tocan dos dedos no se lleve piel del otro)
      let wm = 0, wd = 0; const porDedo = {}; for (let j = 0; j < 4; j++) { const h = Hg[i * 4 + j], w = Wg[i * 4 + j]; if (manoK.has(h)) wm += w; else if (dedosK.has(h)) { wd += w; porDedo[deDedo.get(h)] = (porDedo[deDedo.get(h)] || 0) + w; } }
      if (wm + wd < 0.5) continue;
      _v.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]); if (_v.clone().sub(Hm).dot(ejeM) < 0) continue;   // (de la muñeca para atrás, nada)
      const suyo = wd > 0.5 ? Object.entries(porDedo).sort((x, y) => y[1] - x[1])[0][0] : PULGAR[s]?.has(i) ? 'Thumb' : null;
      let dp = Infinity; for (const P of palma) { const e = P.b.clone().sub(P.a), L = e.length(); dp = Math.min(dp, dSeg(_v, P.a, e.normalize(), L)[0]); }
      // (la última falange, hasta la punta del dedo de la malla aunque su hueso acabe antes: en la chica de quince años y la abuela el hueso del
      // pulgar se queda a media uña, la punta quedaba más cerca de la palma, se quedaba con ella y al cerrar la mano el pulgar seguía tieso)
      let best = null, db = Infinity, tb = 0; for (const T of tramos) { if (suyo && T.d !== suyo) continue; const [d, t] = dSeg(_v, T.a, T.e, T.j === 2 ? T.L * 3 : T.L); if (d < db) { db = d; best = T; tb = T.j === 2 ? Math.min(1, t * 3) : t; } }
      if (!best) continue;
      // (lo de la palma, justo antes del nudillo de la base: a medias, poco a poco, con su dedo —de nada a la mitad—, que al cerrar la mano
      // la piel de la palma acompañe al dedo; sin ello, en la chica de quince años y en la abuela se abría un agujero junto al nudillo)
      if (!suyo && db >= dp) {
        let T0 = null, d0 = Infinity; for (const T of tramos) if (T.j === 0) { const d = _v.distanceTo(T.a); if (d < d0) { d0 = d; T0 = T; } }
        const t0 = T0 ? _v.clone().sub(T0.a).dot(T0.e) / T0.L : -1; if (!(t0 > -0.3 && t0 <= 0) || d0 > T0.L * 0.6) continue;
        const w0 = 0.5 * (1 + t0 / 0.3), M0 = new Map(); for (let j = 0; j < 4; j++) M0.set(Hg[i * 4 + j], (M0.get(Hg[i * 4 + j]) || 0) + Wg[i * 4 + j] * (1 - w0));
        M0.set(T0.k, (M0.get(T0.k) || 0) + w0);
        const top0 = [...M0].filter(x => x[1] > 1e-4).sort((x, y) => y[1] - x[1]).slice(0, 4), s0 = top0.reduce((x, y) => x + y[1], 0) || 1;
        for (let j = 0; j < 4; j++) { Hg[i * 4 + j] = top0[j] ? top0[j][0] : top0[0][0]; Wg[i * 4 + j] = top0[j] ? top0[j][1] / s0 : 0; }
        pone++; continue;
      }
      // (en el nudillo, a medias con la falange de antes —o con la palma, en el primero— y con la de después, a los dos lados por igual,
      // que el dedo se doble sin pliegue: solo del lado de después, la piel saltaba de golpe de una falange a otra y se rajaba al doblar)
      const z = tb < 0.25 ? 0.5 + 2 * tb : 1, zs = best.next >= 0 && tb > 0.75 ? (tb - 0.75) * 2 : 0, M = new Map();
      if (zs) M.set(best.next, zs);
      if (best.prev < 0 && wm < 0.05) M.set(kH(s + 'Hand'), 1 - z);   // (lo que era del dedo, en el primer nudillo, a medias con la mano)
      else for (let j = 0; j < 4; j++) if (manoK.has(Hg[i * 4 + j])) M.set(Hg[i * 4 + j], (M.get(Hg[i * 4 + j]) || 0) + Wg[i * 4 + j] / (wm || 1) * (1 - z) * (best.prev >= 0 ? 0 : 1));
      if (best.prev >= 0) M.set(best.prev, (M.get(best.prev) || 0) + (1 - z));
      M.set(best.k, (M.get(best.k) || 0) + z - zs);
      const top = [...M].filter(x => x[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, x) => a + x[1], 0) || 1;
      for (let j = 0; j < 4; j++) { Hg[i * 4 + j] = top[j] ? top[j][0] : top[0][0]; Wg[i * 4 + j] = top[j] ? top[j][1] / sum : 0; }
      pone++;
    }
    if (pone) { geo.attributes.aHueso.needsUpdate = true; geo.attributes.aPeso.needsUpdate = true; }
  }
  const MANOS = ['Left', 'Right'].map((s) => {
    const k = kH(s + 'Hand'), mu = aMalla(s + 'Hand'), co = aMalla(s + 'ForeArm'); if (k < 0 || !mu || !co) return null;
    // (solo lo que queda más allá de la muñeca)
    // (con los dedos: los vecinos de Herri Pilota tienen un hueso por falange y en el de la mano solo queda la palma; con ella
    // sola, la comprobación de la almohadilla del pulgar se equivocaba de lado y dejaban las manos en el aire, palma arriba)
    const dedosK = vbNombre.map((x, j) => new RegExp('^' + s + 'Hand(Thumb|Index|Middle|Ring|Pinky)\\d$').test(sinPrefijo(x)) ? j : -1).filter(j => j >= 0);
    // (y la palma de la otra rama, la de la chica de quince años —sigueMano—)
    const ramaK = SIGUE.filter(S => S.ha === B[s + 'Hand']).flatMap(S => [S.b, ...S.b.children.filter(x => x.isBone)]).map(b => kH(sinPrefijo(b.name))).filter(j => j >= 0);
    const eje0 = mu.clone().sub(co).normalize(), pts = [k, ...dedosK, ...ramaK].flatMap(j => deHueso(j)).map(i => new THREE.Vector3(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2])).filter(q => _v.copy(q).sub(mu).dot(eje0) > 0.01); if (pts.length < 8) return null;
    const c = new THREE.Vector3(); for (const q of pts) c.add(q); c.divideScalar(pts.length);
    const f = c.clone().sub(mu).normalize();
    // la palma: de las direcciones perpendiculares a los dedos, aquella en la que la mano es más delgada…
    const u = new THREE.Vector3().crossVectors(f, Math.abs(f.y) < 0.9 ? Y : X).normalize(), w = new THREE.Vector3().crossVectors(f, u);
    let n = null, vmin = Infinity;
    for (let a = 0; a < 180; a += 5) { const d = u.clone().multiplyScalar(Math.cos(a * Math.PI / 180)).addScaledVector(w, Math.sin(a * Math.PI / 180)); let m = 0, m2 = 0; for (const q of pts) { const t = q.dot(d); m += t; m2 += t * t; } const va = m2 / pts.length - (m / pts.length) ** 2; if (va < vmin) { vmin = va; n = d; } }
    // … y del lado del pulgar: la base de la mano abulta hacia la palma (el pulgar y su almohadilla), así que de la base a
    // las puntas se va hacia el dorso (comprobado en pantalla; si la mano es plana, la palma hacia delante)
    const lo = pts.map(q => _v.copy(q).sub(mu).dot(f)), largo = Math.max(...lo), punta = new THREE.Vector3(), base = new THREE.Vector3(); let np = 0, nb = 0;
    pts.forEach((q, j) => { if (lo[j] > largo * 0.7) { punta.add(q); np++; } else if (lo[j] < largo * 0.4) { base.add(q); nb++; } });
    const cur = np && nb ? punta.divideScalar(np).sub(base.divideScalar(nb)).dot(n) : 0;
    if (Math.abs(cur) > largo * 0.02 ? cur > 0 : n.z < 0) n.negate();
    // (si tiene pulgar, manda el pulgar: con la mano en garra en su reposo —el chico de quince años, el abuelo— las puntas de los dedos
    // van hacia la palma, la comprobación de arriba se equivocaba de lado y sentados enseñaban las palmas hacia arriba. En la mano
    // izquierda, con los dedos al frente y el pulgar hacia dentro, la palma es dedos × pulgar; en la derecha, al revés)
    const pul = vbNombre.map((x, j) => new RegExp('^' + s + 'HandThumb\\d$').test(sinPrefijo(x)) ? j : -1).filter(j => j >= 0).flatMap(j => deHueso(j, 0.5));
    if (pul.length > 4) {
      const t = new THREE.Vector3(); for (const i of pul) t.add(_v.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2])); t.divideScalar(pul.length).sub(c);
      t.addScaledVector(f, -t.dot(f)); const pc = new THREE.Vector3().crossVectors(f, t).multiplyScalar(s === 'Left' ? 1 : -1);
      if (t.lengthSq() > 1e-8 && pc.dot(n) < 0) n.negate();
    }
    return { k, f, n, largo: largo * vb[k]().getMaxScaleOnAxis() };
  });
  // (lo que abulta el muslo por encima de su hueso: ahí se apoya la mano)
  const GORDO = ['Left', 'Right'].map((s, i) => {
    const k = kH(s + 'UpLeg'), a = aMalla(s + 'UpLeg'), b = aMalla(s + 'Leg'); if (k < 0 || !a || !b) return piernas[i].L1 * 0.2;
    const ab = b.clone().sub(a), L = ab.length(), ds = []; ab.normalize();
    for (const j of deHueso(k)) { _v.set(Pg[j * 3], Pg[j * 3 + 1], Pg[j * 3 + 2]).sub(a); const t = _v.dot(ab) / L; if (t > 0.55 && t < 0.9) ds.push(_v.addScaledVector(ab, -_v.dot(ab)).length()); }
    ds.sort((x, y) => x - y);   // (cerca de la rodilla: más arriba, los vértices del muslo son también los de la cadera y el pantalón)
    // (los vecinos de Herri Pilota —con dedos—: lo que abulta por delante el pantalón donde va la mano, desde la cadera hasta
    // media pierna; el pantalón corto de la niña es ancho y, con el grosor del muslo junto a la rodilla, las manos se le metían dentro)
    if (vbNombre.some(x => /HandIndex1$/.test(x))) {
      const fr = []; for (const j of deHueso(k, 0.4)) { _v.set(Pg[j * 3], Pg[j * 3 + 1], Pg[j * 3 + 2]).sub(a); const t = _v.dot(ab) / L; if (t > 0.08 && t < 0.7) fr.push(_v.addScaledVector(ab, -_v.dot(ab)).z); }
      fr.sort((x, y) => x - y); if (fr.length > 8) return Math.max(ds.length ? ds[Math.floor(ds.length * 0.5)] / 0.8 : 0, fr[Math.floor(fr.length * 0.92)]) * 0.8 * vb[k]().getMaxScaleOnAxis() + 0.006;
    }
    return ds.length ? ds[Math.floor(ds.length * 0.5)] * vb[k]().getMaxScaleOnAxis() : piernas[i].L1 * 0.2;
  });
  const HB = ['LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'].map(nm => B[nm]).filter(Boolean);
  // (y los huesos que haya entre el antebrazo y la mano —la muñeca de la chica de quince años—, que también se mueven y se mezclan)
  for (const s of ['Left', 'Right']) { const an = B[s + 'ForeArm']; for (let x = B[s + 'Hand']?.parent; x?.isBone && an && x !== an; x = x.parent) if (!HB.includes(x)) HB.push(x); }
  // (y los dedos, falange a falange: el puño cerrado, las manos que cuelgan algo recogidas)
  const DEDOS = ['Left', 'Right'].map(s => ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].map(d => [1, 2, 3, 4].map(k => B[s + 'Hand' + d + k]).filter(Boolean)));
  for (const lado of DEDOS) for (const cad of lado) for (const b of cad) if (!HB.includes(b)) HB.push(b);
  const Q0 = new Map(R.filter(r => HB.includes(r.b)).map(r => [r.b, r.q])), brazosReposo = () => { for (const b of HB) b.quaternion.copy(Q0.get(b)); };
  const _c = new THREE.Vector3(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  // gira un hueso para que lo que apunta a «de» apunte a «a», por el camino más corto (como mucho «max»)
  const apunta = (bone, de, a, max = Math.PI) => { _c.crossVectors(de, a); const s = _c.length(); if (s < 1e-6) return; gira(root, bone, _c.normalize(), Math.min(max, Math.atan2(s, de.dot(a)))); };
  /** Lleva la muñeca del brazo i (0 el izquierdo, 1 el derecho) al punto T: el brazo y el antebrazo, por trigonometría,
   *  con el codo hacia «polo»; la palma, mirando a «palma», y los dedos, hacia «dedos». Todo en las medidas del personaje
   *  de pie y mirando a +z (su izquierda, +x). */
  function manoA(i, T, polo, palma, dedos) {
    const s = i ? 'Right' : 'Left', br = B[s + 'Arm'], an = B[s + 'ForeArm'], ma = B[s + 'Hand'], H = MANOS[i]; if (!br || !an || !ma) return;
    root.updateMatrixWorld(true);
    const S = wp(br), E = wp(an), L1 = S.distanceTo(E), L2 = E.distanceTo(wp(ma));
    const d = T.clone().sub(S), D = Math.min(L1 + L2 - 0.003, Math.max(Math.abs(L1 - L2) + 0.003, d.length())); d.normalize();
    const a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
    const per = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), dB = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(per, Math.sin(a));
    apunta(br, E.sub(S).normalize(), dB); root.updateMatrixWorld(true);
    const E2 = wp(an); apunta(an, wp(ma).sub(E2).normalize(), S.clone().addScaledVector(d, D).sub(E2).normalize()); root.updateMatrixWorld(true);
    if (!H) return;
    // (la muñeca: el primer hueso después del antebrazo. La chica de quince años trae dos más entre el antebrazo y la mano —Bone_020 y
    // Bone_019, con la palma—: girando el de la mano solo se doblaban los dedos, la palma se quedaba plana y al aplaudir las manos se cruzaban)
    let mu = ma; while (mu.parent?.isBone && mu.parent !== an) mu = mu.parent;
    // la palma: el antebrazo y la mano giran sobre el eje del antebrazo (todo en el antebrazo lo retorcía por el codo)
    const eje = wp(ma).sub(wp(an)).normalize(), n = H.n.clone().transformDirection(vb[H.k]()), q = palma.clone();
    n.addScaledVector(eje, -n.dot(eje)); q.addScaledVector(eje, -q.dot(eje));
    // (cuánto en el antebrazo, según lo doblado del codo: con el brazo casi estirado —colgando—, girar el antebrazo retorcía la manga por el codo
    // como un caramelo —la chica de quince años—; la muñeca se lleva casi todo. Con el codo doblado, mitad y mitad, como antes)
    const dobla = eje.angleTo(E2.clone().sub(S).normalize()), parte = 0.5 * Math.min(1, Math.max(0, (dobla - 0.4) / 0.7));
    if (n.lengthSq() > 1e-6 && q.lengthSq() > 1e-6) { n.normalize(); q.normalize(); const ang = Math.atan2(_c.crossVectors(n, q).dot(eje), n.dot(q)); gira(root, an, eje, ang * parte); gira(root, mu, eje, ang * (1 - parte)); root.updateMatrixWorld(true); }
    // y la muñeca: la mano entera, a la orientación pedida (los dedos hacia «dedos» y la palma hacia «palma»). Solo con
    // llevar los dedos por el camino más corto, la palma se iba detrás y acababa mirando arriba o al frente
    if (dedos) {
      const M = vb[H.k](), eje3 = (f, nn) => { const ff = f.clone().normalize(), n2 = nn.clone().addScaledVector(ff, -nn.dot(ff)).normalize(); return new THREE.Matrix4().makeBasis(ff, n2, new THREE.Vector3().crossVectors(ff, n2)); };
      const q4 = new THREE.Quaternion().setFromRotationMatrix(eje3(dedos, palma).multiply(eje3(H.f.clone().transformDirection(M), H.n.clone().transformDirection(M)).transpose()));
      const sn = Math.sqrt(Math.max(0, 1 - q4.w * q4.w)); if (sn > 1e-5) gira(root, mu, _c.set(q4.x, q4.y, q4.z).multiplyScalar((q4.w < 0 ? -1 : 1) / sn), Math.min(1.25, 2 * Math.acos(Math.min(1, Math.abs(q4.w)))));
    }
  }
  /** Dobla los dedos de la mano i hacia la palma: k = 1, el puño cerrado; 0,2, la mano suelta, como cuelga de verdad. */
  function cierra(i, k) {
    const H = MANOS[i]; if (!H || !k) return; root.updateMatrixWorld(true);
    const n = H.n.clone().transformDirection(vb[H.k]()).normalize();
    // (cada dedo, como una bisagra: los tres nudillos sobre el mismo eje, el de la primera falange y la palma. Con el eje de cada falange
    // ya doblada, pasados los 90° el eje se daba la vuelta y la última falange se doblaba hacia atrás)
    DEDOS[i].forEach((cad, d) => { if (!cad.length) return; const A = [1.45, 1.6, 1.05], hijo = cad[1] || cad[0].children.find(x => x.isBone); if (!hijo) return;
      const eje = wp(hijo).sub(wp(cad[0])).normalize().cross(n); if (eje.lengthSq() < 1e-6) return; eje.normalize();
      if (d === 4) return pulgar(i, cad, k, n);
      cad.forEach((b, j) => { if (j > 2) return; gira(root, b, eje, A[j] * k); root.updateMatrixWorld(true); }); });
  }
  // (el pulgar, por fuera del puño: cruzado sobre las segundas falanges del índice y del corazón, como se cierra una mano. Doblándolo solo
  // hacia la palma, se quedaba de lado, tieso, como haciendo «ok»)
  function pulgar(i, cad, k, n) {
    const I = DEDOS[i][0], Mi = DEDOS[i][1]; if (I.length < 3 || Mi.length < 3 || cad.length < 3) return;
    const punta = () => cad[3] ? wp(cad[3]) : wp(cad[2]).multiplyScalar(2).sub(wp(cad[1]));
    // primero, algo doblado por sus dos nudillos, hacia la palma…
    const ej = wp(cad[2]).sub(wp(cad[1])).normalize().cross(n); if (ej.lengthSq() > 1e-6) { ej.normalize(); gira(root, cad[1], ej, 0.3 * k); root.updateMatrixWorld(true); gira(root, cad[2], ej, 0.45 * k); root.updateMatrixWorld(true); }
    // …y desde su base, la punta hacia su sitio: entre las segundas falanges del índice y del corazón, por fuera del puño
    const mid = (c) => wp(c[1]).add(wp(c[2])).multiplyScalar(0.5), a = mid(I), m = mid(Mi), T = a.clone().lerp(m, 0.55);
    const C = new THREE.Vector3(); let nC = 0; for (const c of DEDOS[i].slice(0, 4)) for (const b of c) { C.add(wp(b)); nC++; } C.divideScalar(nC);
    T.addScaledVector(T.clone().sub(C).normalize(), a.distanceTo(m) * 0.55);
    const B0 = wp(cad[0]), de = punta().sub(B0).normalize(), al = T.sub(B0).normalize(), ax = de.clone().cross(al); if (ax.lengthSq() < 1e-8) return;
    gira(root, cad[0], ax.normalize(), Math.atan2(de.clone().cross(al).length(), de.dot(al)) * k); root.updateMatrixWorld(true);
  }
  // Los brazos de una postura, uno a uno (sg: +1 el izquierdo, −1 el derecho):
  // · sobre el muslo, con la palma hacia abajo y los dedos hacia la rodilla (a: cuánto del muslo, desde la cadera)
  //   (las manos de estos personajes son largas, casi como el antebrazo: la muñeca va cerca de la cadera para que los dedos
  //   acaben en la rodilla; «a» la adelanta o la atrasa, y «dentro» la mete hacia el regazo)
  const mMuslo = (a = 0, dentro = 0) => (i) => {
    const sg = i ? -1 : 1, L = piernas[i], H = MANOS[i], J = wp(L.up), K = wp(L.lo), T = J.clone().lerp(K, Math.min(0.42, Math.max(0.06, (L.L1 - (H ? H.largo : L.L1 * 0.6) * 0.95 - 0.02) / L.L1 + a)));
    // (encima del muslo, no hundida en él —medido, se metían hasta un 40 % de su grosor—; y «encima» según el muslo: al levantarse, con el muslo
    // inclinado, subirla en vertical la dejaba dentro)
    const dM = K.clone().sub(J).normalize(), arribaM = V(0, 1, 0).addScaledVector(dM, -dM.y).normalize();
    T.addScaledVector(arribaM, GORDO[i] * 0.95 + 0.018); T.x -= sg * dentro;
    manoA(i, T, V(sg * 0.7, -0.1, -1), arribaM.clone().negate().add(V(sg * 0.1, 0, 0.05)), K.sub(J).normalize().add(V(-sg * (0.12 + dentro * 4), -0.04, 0))); cierra(i, 0.12);
  };
  // · colgando junto al cuerpo, con la palma hacia el muslo
  const mCuelga = () => (i) => { const sg = i ? -1 : 1, S = wp(B[(i ? 'Right' : 'Left') + 'Arm']), L = S.distanceTo(wp(B[(i ? 'Right' : 'Left') + 'ForeArm'])) + wp(B[(i ? 'Right' : 'Left') + 'ForeArm']).distanceTo(wp(B[(i ? 'Right' : 'Left') + 'Hand'])); const fuera = wp(piernas[i].up).x + sg * (GORDO[i] * 1.35 + 0.03), x = sg > 0 ? Math.max(S.x + 0.035, fuera) : Math.min(S.x - 0.035, fuera);   // (por fuera del muslo: en las de cadera ancha, la mano se metía en él)
    manoA(i, V(x, S.y - L * 0.965, S.z + L * 0.1), V(sg * 0.5, 0, -1), V(-sg, 0, 0.1), V(0, -1, 0.15)); cierra(i, 0.24); };   // (los dedos, sueltos y algo doblados, como cuelga una mano de verdad)
  // · con giros sobre el reposo del personaje: bx hacia delante y arriba (negativo), by hacia dentro, bz hacia fuera, fx el
  //   codo (positivo lo estira), fy el antebrazo hacia dentro
  // · aplaudiendo: las manos delante del pecho, palma contra palma, que se abren (ab = 1) y chocan (0); alto: más arriba
  const mPalma = (ab, alto = 0) => (i) => {
    const sg = i ? -1 : 1, S0 = wp(B.LeftArm), S1 = wp(B.RightArm), w = S0.distanceTo(S1) / 2, T = S0.add(S1).multiplyScalar(0.5);
    // (cerradas, palma con palma y sin cruzarse: con la muñeca más adentro y los dedos hacia dentro, en las más estrechas de hombros se cruzaban en aspa)
    // (y algo más altas y cerca del pecho, que los antebrazos suban hacia las manos y la muñeca no tenga que doblarse más de lo que se dobla)
    T.x += sg * w * (0.27 + 0.88 * ab); T.y += w * (-1.12 + 0.4 * alto + sg * 0.04); T.z += w * (1.2 - 0.1 * ab);
    // (los codos, abajo y algo abiertos: los antebrazos suben hacia las manos y los dedos apuntan arriba y adelante, como
    // al aplaudir; con los codos hacia fuera las manos se cruzaban en aspa y no se veía la palmada)
    manoA(i, T, V(sg * 0.55, -1, -0.15), V(-sg, 0.05, 0.25 * ab), V(sg * 0.3 * ab - sg * 0.03, 0.85, 0.5));
  };
  const par = (f0, f1 = f0) => () => { f0(0); f1(1); };
  // (de una postura de brazos a otra, hueso a hueso: sin saltos aunque una se calcule con el punto de la mano y otra con giros)
  const mezcla = (A, Z2, t) => () => { if (t <= 0) return A(); if (t >= 1) return Z2(); A(); const qa = HB.map(b => b.quaternion.clone()); brazosReposo(); Z2(); HB.forEach((b, k) => { const qb = b.quaternion.clone(); b.quaternion.copy(qa[k]).slerp(qb, t); }); };
  /** La postura: u de 0 (sentado) a 1 (de pie); salto y agacha, en metros; brazos: la postura de los brazos (arriba). */
  function postura({ u = 0, salto = 0, agacha = 0, inclina = 0, giro = 0, ladeo = 0, cabeza = 0, cabeceo = 0, brazos = null }) {
    if (PIE) u = 1;
    reposo();
    let dz = AVANZA * suave(0, 0.6, u); const dy = -BAJA * (1 - suave(0.15, 1, u)) - agacha + salto;
    const e = suave(0.3, 1, u), w = agacha ? 0 : suave(0.85, 1, u);
    // (AL LEVANTARSE, LAS RODILLAS NO PASAN DE DONDE ESTABAN SENTADO. El autor, 19 dic 2026: «los vecinos… a veces se levantan, se chocan con
    // la pared, contra las vallas. Estas cosas no pueden fallar». La cadera avanzaba sobre los pies cuando aún estaba baja, y con los tobillos
    // quietos las rodillas salían unos 35 cm hacia delante: en la primera fila atravesaban el antepecho —visto en el Navarra Arena— y en las
    // demás, la butaca de delante —en el Labrit, 133 de 180 la tienen a menos de medio metro—. Ahora la cadera solo avanza lo que deja la
    // rodilla quieta, como se levanta uno entre dos filas: primero sube el culo con el cuerpo echado hacia delante y luego se estiran las piernas)
    // (también de pie, al agacharse para saltar: las rodillas se adelantaban 11 cm; así la cadera va un poco atrás, como en un salto de verdad)
    if (u > 0) {
      const rod = (z) => { let m = -Infinity; for (const L of piernas) { const Ay = L.Asy + (L.A.y - L.Asy) * e + salto, [th] = pierna(L.J.y + dy - Ay, L.Asz - (L.J.z + z), L.L1, L.L2); m = Math.max(m, L.J.z + z + L.L1 * Math.sin(th) - L.Ksz); } return m; };
      if (rod(dz) > RODILLA) { let a = 0, b = dz; for (let k = 0; k < 18; k++) { const c = (a + b) / 2; if (rod(c) > RODILLA) b = c; else a = c; }
        // (y mientras la cadera va retrasada, el cuerpo algo más echado hacia delante, que el peso vaya sobre los pies)
        inclina += 0.35 * (dz - a) / Math.max(1e-3, AVANZA); dz = a; }
    }
    B.Hips.position.copy(padre.worldToLocal(_v.set(H0.x, H0.y + dy, H0.z + dz)));
    for (const L of piernas) {
      const Ay = L.Asy + (L.A.y - L.Asy) * e + salto, Az = L.Asz;
      let [th, ka] = pierna(L.J.y + dy - Ay, Az - (L.J.z + dz), L.L1, L.L2);
      th += (L.thR - th) * w; ka += (L.kR - ka) * w;
      gira(root, L.up, X, -(th - L.thR)); gira(root, L.lo, X, ka - L.kR); gira(root, L.pie, X, (th - ka) - (L.thR - L.kR));
    }
    gira(root, B.Spine, X, inclina * 0.6); gira(root, B.Spine1, X, inclina * 0.4); gira(root, B.Spine, Y, giro); gira(root, B.Spine1, Z, ladeo);
    gira(root, B.Neck, X, -inclina * 0.55 + cabeceo); gira(root, B.Head, Y, cabeza);
    if (brazos) { root.updateMatrixWorld(true); brazos(); }
  }
  // (todo calculado, sin el clip de celebrar del personaje: el suyo es el del pelotari, que se dobla hasta la cintura con
  // el puño abajo, y en la grada parecía una reverencia; además no acababa como empezaba y el bucle daba un salto)
  // cómo se sienta cada figura, para que no estén todos igual: las manos en los muslos, más cerca de la rodilla o recogidas
  // hacia dentro, casi juntas en el regazo
  // (la mano que va hacia la cadera y hacia dentro, no tanto: en el abuelo se metía en la tripa —medido, audita-publico.mjs—)
  const SENT = PIE ? par(mCuelga()) : [par(mMuslo()), par(mMuslo(-0.04, 0.03), mMuslo(0.05)), par(mMuslo(0.06, 0.05)), par(mMuslo(0.05), mMuslo(0, 0.02))][num % 4];
  // (sentado encima del asiento, no metido en él. El autor, 19 de noviembre de 2026: «los aficionados no están sentados
  // encima de las butacas… es como si estuvieran traspasando la butaca». culoObj es la altura del asiento sobre los pies,
  // en las medidas de la figura: ya sentado, se mide lo más bajo del culo y de detrás de los muslos (lo que mueven la
  // cadera y los muslos, de la rodilla para atrás) y la cadera baja o sube lo que falte. Si baja, que es el que tiene las
  // piernas largas, los pies se quedan en el suelo y suben las rodillas; si sube, los pies suben con ella y quedan un
  // poco colgando, como en una silla alta)
  if (culoObj != null) {
    const culo = () => {
      postura({ u: 0, brazos: SENT }); root.updateMatrixWorld(true);
      const ks = new Set(['Hips', 'LeftUpLeg', 'RightUpLeg'].map(kH).filter(k => k >= 0)); if (!ks.size) return null;
      const Mh = vb.map(fn => fn().clone()), zMax = wp(B.Hips).z + 0.12; let b = Infinity;
      for (let i = 0; i < Pg.length / 3; i++) {
        let mk = 0; for (let j = 1; j < 4; j++) if (Wg[i * 4 + j] > Wg[i * 4 + mk]) mk = j;
        if (!ks.has(Hg[i * 4 + mk])) continue;
        let y = 0, z = 0; for (let j = 0; j < 4; j++) { const w = Wg[i * 4 + j]; if (!w) continue; _v.set(Pg[i * 3], Pg[i * 3 + 1], Pg[i * 3 + 2]).applyMatrix4(Mh[Hg[i * 4 + j]]); y += _v.y * w; z += _v.z * w; }
        if (z <= zMax) b = Math.min(b, y);
      }
      return Number.isFinite(b) ? b : null;
    };
    const b = culo();
    if (b != null) { const d = Math.max(-0.12, Math.min(0.16, b - culoObj)); BAJA += d; if (d < 0) for (const L of piernas) L.Asy -= d; }
    reposo();
  }
  // (DE PIE: el peso en una pierna y en la otra, sin mover los pies, y la cabeza que sigue el juego)
  const meceP = (p, o) => postura({ u: 1, agacha: 0.006 + 0.004 * Math.sin(p * 2), ladeo: 0.02 * Math.sin(p), giro: 0.06 * Math.sin(p), cabeza: 0.22 * Math.sin(p), ...o });
  // 1. sentado, mirando el juego: la cabeza sigue la pelota de un lado a otro y el cuerpo respira (4 s, en bucle)
  if (PIE) graba('quieto', 20, (k) => meceP(k / 20 * Math.PI * 2, { brazos: SENT }), FPS_QUIETO);
  else graba('quieto', 20, (k) => { const p = k / 20 * Math.PI * 2; postura({ u: 0, inclina: 0.05 + 0.02 * Math.sin(p * 2), giro: 0.07 * Math.sin(p), cabeza: 0.3 * Math.sin(p), brazos: SENT }); }, FPS_QUIETO);
  // 1b. OTRAS MANERAS DE ESTAR SENTADO (14 dic 2026, noche; el autor: «el público hace movimientos muy básicos»). Todos estaban igual, con
  // las manos en los muslos. Ahora cada uno tiene la suya, y de vez en cuando la cambia: echado hacia delante, con
  // los codos sobre los muslos y las manos juntas, como quien sufre el tanto; echado hacia atrás, apoyado en las manos; y vuelto
  // hacia el de al lado, hablándole y acompañando con la mano. Del mismo largo que «quieto» y justo detrás de él en la tarjeta: el
  // sombreador pone la de cada uno con el reloj, sin mandar nada (aAnim.y, cuál). Todo con las manos donde tocan, sin meterse en el cuerpo
  // (y de pie, en el mismo sitio de la tarjeta: las manos cogidas por delante, las manos atrás —los mayores—, hablando con el de al lado, dando
  // palmas y con el puño en alto)
  const MANERAS = PIE ? ['quietoDelante', 'quietoDetras', 'quietoHablaI', 'quietoHablaD', 'quietoPalmas', 'quietoAnima'] : ['quietoCodos', 'quietoAtras', 'quietoHablaI', 'quietoHablaD'];
  if (!PIE) {
    // · los brazos cruzados: cada mano sobre el brazo del otro lado, la izquierda por encima y un poco más adelante
    // · los codos en los muslos, junto a las rodillas, y las manos juntas delante, colgando entre las rodillas
    const mCodos = (i) => { const sg = i ? -1 : 1, K0 = wp(piernas[0].lo), K1 = wp(piernas[1].lo), w = K0.distanceTo(K1) / 2, C = K0.clone().add(K1).multiplyScalar(0.5);
      manoA(i, C.add(V(sg * Math.min(0.03, w * 0.3), 0.02, 0.1)), V(sg * 0.35, -1, -0.6), V(-sg, -0.25, 0.1), V(-sg * 0.3, -0.45, 1)); cierra(i, 0.45); };
    // · echado hacia atrás, apoyado en las manos, con las palmas en el banco por detrás y por fuera de la cadera y los brazos casi estirados
    // (antes, la barbilla en la mano: de frente, la mano tapaba la cara)
    const mAtras = (i) => { const sg = i ? -1 : 1, J = wp(piernas[i].up);
      manoA(i, J.clone().add(V(sg * (GORDO[i] + 0.09), -GORDO[i] * 0.6, -0.15)), V(sg * 0.35, 0.1, -1), V(0, -1, 0), V(sg * 0.35, 0, -1)); cierra(i, 0.15); };
    // · hablando: la mano del lado del otro sube un poco y acompaña lo que dice, con la palma hacia arriba; la otra, en su muslo
    const mHabla = (lado, g) => (i) => { if (i !== lado) return mMuslo()(i);
      const sg = i ? -1 : 1, S = wp(B[(i ? 'Right' : 'Left') + 'Arm']), L = S.distanceTo(wp(B[(i ? 'Right' : 'Left') + 'ForeArm'])) + wp(B[(i ? 'Right' : 'Left') + 'ForeArm']).distanceTo(wp(B[(i ? 'Right' : 'Left') + 'Hand']));
      manoA(i, S.clone().add(V(sg * L * 0.12, -L * (0.62 - 0.12 * g), L * (0.55 + 0.08 * g))), V(sg * 0.6, -1, -0.3), V(-sg * 0.3, 1, -0.1), V(sg * 0.25, 0.15, 1)); cierra(i, 0.25 + 0.1 * (1 - g)); };
    graba('quietoCodos', 20, (k) => { const p = k / 20 * Math.PI * 2; postura({ u: 0, inclina: 0.5 + 0.02 * Math.sin(p * 2), cabeceo: -0.35, giro: 0.04 * Math.sin(p), cabeza: 0.2 * Math.sin(p), brazos: () => { mCodos(0); mCodos(1); } }); }, FPS_QUIETO);
    graba('quietoAtras', 20, (k) => { const p = k / 20 * Math.PI * 2; postura({ u: 0, inclina: -0.17 + 0.012 * Math.sin(p * 2), cabeceo: 0.1, giro: 0.05 * Math.sin(p), cabeza: 0.3 * Math.sin(p), brazos: () => { mAtras(0); mAtras(1); } }); }, FPS_QUIETO);
    for (const [nombre, lado, sg] of [['quietoHablaI', 0, 1], ['quietoHablaD', 1, -1]])
      graba(nombre, 20, (k) => { const p = k / 20 * Math.PI * 2, g = Math.max(0, Math.sin(p * 2)) * (k < 16 ? 1 : 0); postura({ u: 0, inclina: 0.06, giro: sg * 0.26, cabeza: sg * (0.62 + 0.05 * Math.sin(p * 3)), cabeceo: 0.03 * g, brazos: par(mHabla(lado, g), mHabla(lado, g)) }); }, FPS_QUIETO);
  }
  if (PIE) {
    const brazo = (i) => { const lado = i ? 'Right' : 'Left', S = wp(B[lado + 'Arm']), E = wp(B[lado + 'ForeArm']); return { S, L: S.distanceTo(E) + E.distanceTo(wp(B[lado + 'Hand'])) }; }, cad = () => { const a = wp(piernas[0].up), b = wp(piernas[1].up); return a.add(b).multiplyScalar(0.5); };
    // · las manos cogidas por delante, a la altura del cinturón: una sobre la otra, sin meterse en la tripa
    const mDelante = (i) => { const sg = i ? -1 : 1, { S, L } = brazo(i), C = cad(); manoA(i, V(C.x + sg * 0.035, S.y - L * 0.86, Math.max(S.z, C.z) + GORDO[i] * 1.5 + 0.075 + (i ? 0.03 : 0)), V(sg * 0.8, -0.5, -0.35), V(-sg * 0.15, -0.15, -1), V(-sg * 0.75, -0.65, 0.1)); cierra(i, 0.4); };
    // · las manos atrás, a la altura de los riñones, como los mayores en la plaza
    const mDetras = (i) => { const sg = i ? -1 : 1, { S, L } = brazo(i), C = cad(); manoA(i, V(C.x + sg * 0.05, S.y - L * 0.84, Math.min(S.z, C.z) - GORDO[i] * 1.5 - 0.07 - (i ? 0.03 : 0)), V(sg * 0.85, -0.4, -0.3), V(0, -0.1, -1), V(-sg * 0.7, -0.7, 0)); cierra(i, 0.4); };
    // · hablando con el de al lado: la mano de su lado acompaña lo que dice; la otra, colgando
    const mHabla = (lado, g) => (i) => { if (i !== lado) return mCuelga()(i); const sg = i ? -1 : 1, { S, L } = brazo(i);
      manoA(i, S.clone().add(V(sg * L * 0.12, -L * (0.62 - 0.12 * g), L * (0.55 + 0.08 * g))), V(sg * 0.6, -1, -0.3), V(-sg * 0.3, 1, -0.1), V(sg * 0.25, 0.15, 1)); cierra(i, 0.25 + 0.1 * (1 - g)); };
    // · el puño en alto, a un lado de la cabeza, que sube y baja (como mPuno, abajo)
    const nino = /^publico_ni[nñ]/.test(fig.meshy || ''), mAnima = (c) => (i) => { const sg = i ? -1 : 1, { S, L } = brazo(i);
      manoA(i, S.clone().add(V(sg * L * ((nino ? 0.42 : 0.32) - 0.08 * c), L * ((nino ? 0.74 : 0.56) + (nino ? 0.24 : 0.33) * c), L * (0.12 + 0.04 * c))), V(sg, -0.3, 0.3), V(-sg * 0.5, 0, 1), V(sg * 0.05, 1, 0.1)); cierra(i, 1); };
    graba('quietoDelante', 20, (k) => meceP(k / 20 * Math.PI * 2, { brazos: () => { mDelante(0); mDelante(1); } }), FPS_QUIETO);
    graba('quietoDetras', 20, (k) => meceP(k / 20 * Math.PI * 2, { inclina: 0.03, brazos: () => { mDetras(0); mDetras(1); } }), FPS_QUIETO);
    for (const [nombre, lado, sg] of [['quietoHablaI', 0, 1], ['quietoHablaD', 1, -1]])
      graba(nombre, 20, (k) => { const p = k / 20 * Math.PI * 2, g = Math.max(0, Math.sin(p * 2)) * (k < 16 ? 1 : 0); meceP(p, { giro: sg * 0.26, cabeza: sg * (0.62 + 0.05 * Math.sin(p * 3)), cabeceo: 0.03 * g, brazos: par(mHabla(lado, g), mHabla(lado, g)) }); }, FPS_QUIETO);
    // (las palmas, cinco en cuatro segundos: abierta, a medias, cerrada y otra vez a medias; entre cuadro y cuadro mezcla la tarjeta)
    graba('quietoPalmas', 20, (k) => { const ab = [1, 0.55, 0, 0.6][k % 4]; meceP(k / 20 * Math.PI * 2, { cabeceo: 0.03 * (1 - ab), brazos: par(mPalma(ab, 1)) }); }, FPS_QUIETO);
    // (el puño: sube, tres golpes al aire y baja)
    graba('quietoAnima', 20, (k) => { const a = suave(2, 5, k) * (1 - suave(15, 18, k)), c = k >= 5 && k <= 15 ? 0.5 - 0.5 * Math.cos((k - 5) / 10 * Math.PI * 6) : 0; meceP(k / 20 * Math.PI * 2, { giro: 0.08 * (c - 0.5) * a, brazos: mezcla(par(mCuelga()), par(mCuelga(), mAnima(c)), a) }); }, FPS_QUIETO);
  }
  // 2. levantarse (0,6 s): el cuerpo se echa hacia delante, la cadera avanza sobre los pies y sube; los brazos van ya
  // hacia la celebración de cada uno, para que el paso de una a otra no dé un salto
  // (a los brazos en alto, en dos tiempos: primero sueltan los muslos y caen junto al cuerpo, y luego suben por los lados. De una vez, hueso a
  // hueso, pasaban por delante en horizontal y uno cruzaba la cara)
  const sube = (nombre, P, porAbajo = false) => graba(nombre, 10, (k) => { const x = k / 9, u = x * x * (3 - 2 * x), l = Math.sin(Math.PI * Math.pow(u, 0.65));
    // (y las manos, apoyadas en los muslos mientras se levanta, como quien se empuja, hasta que las piernas casi se estiran: soltándolas antes,
    // con el cuerpo aún echado y las rodillas arriba, los brazos caían rectos y las manos se metían en los muslos)
    if (PIE) return postura({ u: 1, agacha: 0.006 + 1e-4, brazos: mezcla(SENT, P, u) });
    postura({ u, inclina: 0.05 * (1 - u) + 0.5 * l, brazos: porAbajo ? (u < 0.8 ? mezcla(SENT, par(mCuelga()), suave(0.6, 0.8, u)) : mezcla(par(mCuelga()), P, suave(0.8, 1, u))) : mezcla(SENT, P, suave(0.55, 1, u)) }); });
  // 3. el puño al aire: el brazo derecho arriba, que se encoge y se estira; el otro, colgando (0,53 s, en bucle)
  // (los niños, con la cabeza más grande para su cuerpo, levantaban la mano por delante de la cara: el brazo, más abierto
  // hacia fuera y algo menos doblado, que la mano quede encima y a un lado de la cabeza. El autor, 13 dic 2026: «Revisa todos
  // los movimientos de todos los espectadores»)
  const crio = /^publico_ni[nñ]/.test(fig.meshy || '');
  // (y lo mismo en los mayores: el brazo subía por delante de la cara, a un palmo, y la tapaba desde casi cualquier sitio. Ahora sube por
  // fuera, el puño encima y a un lado de la cabeza, como se levanta de verdad. El autor, 13 dic 2026: «No puedes coger ángulos de
  // extremidades… que no sean lógicos, ni tampoco atravesar partes del cuerpo»)
  // (y con el puño cerrado de verdad, el codo doblado y el puño encima y a un lado de la cabeza, que sube y baja: con el brazo estirado hacia
  // delante y la mano abierta, de lado parecía un saludo, no una celebración)
  const mPuno = (c) => (i) => { const sg = i ? -1 : 1, lado = i ? 'Right' : 'Left', S = wp(B[lado + 'Arm']), E = wp(B[lado + 'ForeArm']), L = S.distanceTo(E) + E.distanceTo(wp(B[lado + 'Hand']));
    // (los niños, con la cabeza grande para sus brazos: el puño, más fuera y más arriba, que no se quede encima del pelo)
    const T = S.clone().add(V(sg * L * ((crio ? 0.42 : 0.32) - 0.08 * c), L * ((crio ? 0.74 : 0.56) + (crio ? 0.24 : 0.33) * c), L * (0.12 + 0.04 * c)));
    manoA(i, T, V(sg, -0.3, 0.3), V(-sg * 0.5, 0, 1), V(sg * 0.05, 1, 0.1)); cierra(i, 1); };
  const puno = (c) => par(mCuelga(), mPuno(c));
  sube('subeA', puno(0), true);
  graba('puno', 8, (k) => { const c = 0.5 - 0.5 * Math.cos(k / 8 * Math.PI * 2); postura({ u: 1, agacha: 0.02 * (1 - c) + 1e-4, giro: 0.08 * (c - 0.5), brazos: puno(c) }); });
  // 4. saltando con los brazos en alto, en uve y casi estirados (0,8 s, en bucle)
  // (la uve, abierta y hacia arriba: con poca apertura las manos se juntaban y se cruzaban encima de la cabeza y los brazos iban hacia delante)
  // (y sin subirlos del todo: con los brazos encima de la cabeza, la rebeca de la abuela y las chaquetas se estiraban por las axilas como alas.
  // Por el punto de la mano, como el aplauso: con giros sueltos del hombro, la uve salía cerrada encima de la cabeza o con los brazos en
  // horizontal, uno cruzando por delante de la cara. Cada mano, arriba y abierta hacia su lado —unos 45° de la vertical—, un poco por
  // delante; el codo, hacia fuera y algo atrás; la palma, al frente. Con el salto, los brazos suben y bajan un poco)
  const mUve = (s) => (i) => { const sg = i ? -1 : 1, lado = i ? 'Right' : 'Left', S = wp(B[lado + 'Arm']), E = wp(B[lado + 'ForeArm']), L = S.distanceTo(E) + E.distanceTo(wp(B[lado + 'Hand']));
    const dir = V(sg * (crio ? 0.58 : 0.64), 0.72 + 0.1 * s, 0.2).normalize();
    manoA(i, S.clone().addScaledVector(dir, L * (0.93 + 0.03 * s)), V(sg * 0.65, -0.35, -0.55), V(-sg * 0.25, 0.1, 1), dir); cierra(i, 0.1); };
  const alto = (s) => par(mUve(s));
  sube('subeB', alto(0), true);
  graba('salta', 12, (k) => { const s = Math.sin(k / 12 * Math.PI * 2); postura({ u: 1, salto: Math.max(0, s) * 0.12, agacha: Math.max(0, -s) * 0.06 + 1e-4, ladeo: 0.05 * s, brazos: alto(s) }); });
  // 5. aplaudir: las manos delante del pecho, que se abren y chocan palma contra palma (0,4 s cada palmada, en bucle; se
  // abren despacio y se cierran de golpe, como una palmada de verdad)
  const golpe = (k, n) => { const x = k / n; return x < 0.62 ? Math.sin(x / 0.62 * Math.PI / 2) : Math.cos((x - 0.62) / 0.38 * Math.PI / 2); };   // (0 cerradas … 1 abiertas … 0)
  const palmas = (ab, de_pie = 0) => par(mPalma(ab, de_pie));
  // … de pie, con un pequeño vaivén
  sube('subeC', palmas(1, 1));
  graba('aplaudePie', 8, (k) => { const ab = golpe(k, 8); postura({ u: 1, agacha: 0.014 * (1 - ab) + 1e-4, cabeceo: 0.03 * (1 - ab), brazos: palmas(ab, 1) }); }, 20);
  // … y sin levantarse, echado un poco hacia delante
  graba('entraAp', 5, (k) => { const a = suave(0, 1, k / 4); postura({ u: 0, inclina: PIE ? 0 : 0.05 + 0.07 * a, agacha: PIE ? 0.006 : 0, brazos: mezcla(SENT, palmas(1, PIE ? 1 : 0), a) }); });
  graba('aplaude', 8, (k) => { const ab = golpe(k, 8); postura({ u: 0, inclina: PIE ? 0.015 * (1 - ab) : 0.12 + 0.015 * (1 - ab), agacha: PIE ? 0.006 : 0, cabeceo: 0.03 * (1 - ab), brazos: palmas(ab, PIE ? 1 : 0) }); }, 20);
  // 6. LA VIDA DE LA GRADA (30 nov 2026; el autor: «que durante el partido hubiera gente del público que se levantara y se
  // fuera o se moviera para darle un poco más de vida y realismo»): levantarse sin celebrar, con los brazos colgando; de
  // pie un rato, mirando a un lado y a otro; y andar, con el paso del propio personaje (su clip de andar, si lo tiene)
  sube('subeN', par(mCuelga()), true);
  graba('dePie', 16, (k) => { const p = k / 16 * Math.PI * 2; postura({ u: 1, agacha: 1e-4, giro: 0.06 * Math.sin(p), cabeza: 0.35 * Math.sin(p), brazos: par(mCuelga()) }); }, FPS_QUIETO);
  { const AW = c.actions?.Walk;
    if (AW) { c.mixer.stopAllAction(); reposo(); AW.reset(); AW.setEffectiveWeight(1); AW.setEffectiveTimeScale(1); AW.play(); const D = AW.getClip().duration || 1, NW = 16;
      graba('camina', NW, (k) => { c.mixer.setTime(k / NW * D); }, NW / D); c.mixer.stopAllAction(); reposo(); } }
  // de pie y en reposo, para la figura de lejos: dónde queda cada vértice
  postura({ u: 1, brazos: par(mCuelga()) }); root.updateMatrixWorld(true);
  const Mr = vb.map(fn => fn().clone()), P = geo.attributes.position.array, Hh = geo.attributes.aHueso.array, Ww = geo.attributes.aPeso.array, posada = new Float32Array(P.length), q = new THREE.Vector3(); let talla = 0;   // (talla: lo que mide de pie)
  for (let i = 0; i < P.length / 3; i++) {
    let x = 0, y = 0, z = 0;
    for (let k = 0; k < 4; k++) { const w = Ww[i * 4 + k]; if (!w) continue; q.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(Mr[Hh[i * 4 + k]]); x += q.x * w; y += q.y * w; z += q.z * w; }
    posada[i * 3] = x; posada[i * 3 + 1] = y; posada[i * 3 + 2] = z; if (y > talla) talla = y;
  }
  // (la cabeza: los vértices que mueve sobre todo el hueso de la cabeza o el del cuello)
  const deCabeza = new Set(); vbNombre.forEach((nm, k) => { if (/Head|Neck|head/.test(nm)) deCabeza.add(k); });
  const fino = new Uint8Array(P.length / 3); for (let i = 0; i < fino.length; i++) { let mk = 0; for (let k = 1; k < 4; k++) if (Ww[i * 4 + k] > Ww[i * 4 + mk]) mk = k; fino[i] = deCabeza.has(Hh[i * 4 + mk]) ? 1 : 0; }
  // (la lejana, con más error permitido; se queda en unos 2.300 triángulos —1.600 a 2.900—, lo que dejan las costuras de la textura: cerrándolas
  // —Permissive— bajaba a 1.200 pero la cara y la ropa salían rotas incluso a 12 metros)
  let medio = null, lejos = null; if (!geo.groups.length && geo.attributes.uv) try { medio = await lejosFino(geo, posada, TRIS_LEJOS); lejos = await lejosFino(geo, posada, TRIS_LEJANA, 0.3); } catch (e) { console.warn('figura de lejos', e); }
  lejos ||= simplifica(geo, posada, CELDA_LEJOS, fino); medio ||= lejos;   // (si no se puede, la de antes: celdas de 4,2 cm)
  c.dispose?.();

  const W = vb.length * 3, Hf = filas.length, data = new Float32Array(W * Hf * 4);
  filas.forEach((f, y) => data.set(f, y * W * 4));
  const tex = new THREE.DataTexture(data, W, Hf, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  const quieto = new THREE.Vector3(clips.quieto.f0, clips.quieto.n, FPS_QUIETO);
  clips.maneras = MANERAS.filter(nm => clips[nm] && clips[nm].f0 === clips.quieto.f0 + clips.quieto.n * (MANERAS.indexOf(nm) + 1)).length;
  // (la cabeza que mira: el cuello en la malla sin mover, dónde queda sentado y tranquilo, y los huesos que giran; solo las figuras
  // de una pieza, que en las de varias el pelo va aparte y se quedaría quieto; y con la malla de pie, que el giro es alrededor de su vertical)
  let cab = null; { const kN = kH('Neck'), kC = kH('Head'), cu = aMalla('Neck') || aMalla('Head');
    if (cu && kC >= 0 && partes.length === 1 && arribaG.y > 0.95) { const k = kN >= 0 ? kN : kC, f = filas[clips.quieto.f0], o = k * 12;
      const L = new THREE.Vector3(f[o] * cu.x + f[o + 1] * cu.y + f[o + 2] * cu.z + f[o + 3], f[o + 4] * cu.x + f[o + 5] * cu.y + f[o + 6] * cu.z + f[o + 7], f[o + 8] * cu.x + f[o + 9] * cu.y + f[o + 10] * cu.z + f[o + 11]);
      cab = { cuello: cu, L, H: new THREE.Vector4(kC, kH('HeadTop_End'), kH('HeadFront'), kN) }; } }
  // (los huesos de la camiseta: la espalda, el pecho y los hombros; la cadera no, que es el pantalón)
  // (en cada vértice, cuánto es camiseta: lo que pesan en él los huesos del tronco; también en la figura de lejos)
  const torso = new Float32Array(vb.length); vbNombre.forEach((nm, k) => { if (/^(Spine\d?|Chest|UpperChest)$/.test(sinPrefijo(nm))) torso[k] = 1; else if (/^(Left|Right)Shoulder$/.test(sinPrefijo(nm))) torso[k] = 0.85; });
  for (const gg of new Set([geo, medio, lejos])) { const Hr = gg.attributes.aHueso.array, Wr = gg.attributes.aPeso.array, nr = Hr.length / 4, ro = new Float32Array(nr * 2);
    if (gg.attributes.aRopaM) { ro.set(gg.attributes.aRopaM.array); gg.deleteAttribute('aRopaM'); }   // (la prenda entera, ya calculada)
    else for (let i = 0; i < nr; i++) { let t = 0; for (let k = 0; k < 4; k++) t += Wr[i * 4 + k] * (torso[Hr[i * 4 + k]] || 0); ro[i * 2] = Math.min(1, t); }
    gg.setAttribute('aRopa', new THREE.BufferAttribute(ro, 2)); }
  const mats = mapas.map(map => { const m = new THREE.MeshStandardMaterial(map ? { map, roughness: 0.82, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: LUZ_PROPIA } : { vertexColors: true, roughness: 0.82 }); if (map) sharpMap(m); return conEsqueleto(m, tex, quieto, map ? 'publico-anim-tex' : 'publico-anim-col', !map, ropa, map ? tinte : null, cab); });
  // (la de lejos, con la misma textura que la entera si la figura es de una pieza: la cara la pinta la textura y no se
  // queda en una mancha, que es lo que pasaba con el color por vértice; no gasta más memoria, es la misma imagen)
  const matLejos = mapas.length === 1 && mapas[0] ? mats[0] : conEsqueleto(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), tex, quieto, 'publico-anim-col', true, ropa, null, cab);
  return { nombre: fig.meshy, geo, medio, lejos, mat: mats.length > 1 ? mats : mats[0], matLejos, tex, clips, huesos: vb.length, cuadros: Hf, ropa, tinte, cab, avanza: AVANZA, talla };
}

const cocinados = new Map();
// (EN EL MÓVIL, SOLO LO QUE SE ESTÁ USANDO —2 ene 2027; el autor: «Hay que hacer todo lo posible para que el juego no se pare tantas veces»—.
// Dos cosas se quedaban en la memoria para nada. Una, los modelos de donde sale cada figura: cocinada la figura, de su modelo solo hace
// falta la textura; su malla, su esqueleto y sus movimientos seguían guardados en la caché de modelos, catorce vecinos enteros. Otra, las
// figuras cocinadas para otra altura de asiento: cada frontón con su banco a otra altura dejaba otro juego entero de catorce figuras, y en
// un campeonato por varios frontones se iban sumando hasta que el iPhone cerraba la página)
const soloLoQueSeUsa = () => QUALITY === 'low';
function sueltaCocinadas(F) { for (const f of F) { for (const g of new Set([f.geo, f.medio, f.lejos])) g?.dispose(); f.tex?.dispose(); for (const m of new Set([].concat(f.mat, f.matLejos))) m?.dispose(); } }
/** Las figuras de un conjunto, con sus movimientos; se cocinan una vez y se guardan. */
export function cocinaPublico(set = 'aficion', culoObj = null) {
  const clave = culoObj == null ? set : set + '|' + (culoObj === 'pie' ? 'pie' : culoObj.toFixed(3));   // (sentados a una altura de asiento: culoObj, en cocinaFigura)
  if (soloLoQueSeUsa()) for (const [k, p] of cocinados) if (k !== clave) { cocinados.delete(k); p.then(sueltaCocinadas, () => {}); }
  if (!cocinados.has(clave)) cocinados.set(clave, (async () => {
    const out = []; tomaSimp();
    try { for (let f = 0; f < nFigs(set); f++) { const F = await cocinaFigura(figure(set, f), f, culoObj); out.push(F);
      // (su modelo, fuera en cuanto está cocinada, sin esperar a las demás: así nunca están los catorce a la vez. Su textura sigue en
      // uso, en los materiales de la figura: sueltaModelos no toca lo que lleva lo que se le enseña)
      if (soloLoQueSeUsa()) sueltaModelos([F.nombre], { traverse: (ve) => ve({ material: [].concat(F.mat, F.matLejos) }) });
      await new Promise(r => setTimeout(r)); } }   // (sin bloquear la pantalla)
    finally { dejaSimp(); }
    return out;
  })().catch(e => { cocinados.delete(clave); throw e; }));
  return cocinados.get(clave);
}
/** Una malla de «cap» espectadores de la figura F (la entera o la de lejos), cada uno con su cuadro (aAnim). */
function mallaPublico(F, cap, cerca = true) {
  const g0 = cerca === 'medio' ? F.medio || F.lejos : cerca ? F.geo : F.lejos, g = new THREE.BufferGeometry();
  for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
  g.setIndex(g0.index); for (const gr of g0.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
  const anim = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); anim.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAnim', anim);
  const eq = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); eq.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aEquipo', eq);
  const tin = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(-1), 3); tin.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aTinte', tin);   // (el pelo, la prenda y el pantalón de cada uno)
  const mir = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); mir.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aMira', mir);   // (cuánto sigue la pelota y con cuánto retraso)
  const im = new THREE.InstancedMesh(g, cerca === true ? F.mat : F.matLejos, cap);
  im.setColorAt(0, new THREE.Color(1, 1, 1)); im.count = 0; im.visible = false; im.frustumCulled = false; im.userData.anim = anim; im.userData.eq = eq; im.userData.tin = tin; im.userData.mir = mir;
  return im;
}

/**
 * Las dos posturas de los retratos del resto de la grada (crowd3d.js), sacadas de las de aquí (20 de noviembre de 2026;
 * el autor, con la vista de dron sobre la grada: «la posición de reposo no es con las manos en las rodillas, están como
 * medio aplaudiendo, pero tampoco aplauden cuando se genera la acción»). Los retratos se hacían con su propia postura de
 * sentado, que solo bajaba un poco los brazos y dejaba los antebrazos levantados, con las manos delante del pecho; y al
 * celebrar, la del pelotari que celebra. Ahora son estas: sentado y tranquilo, con las manos sobre los muslos (el primer
 * cuadro de «quieto»), y de pie aplaudiendo, con las palmas juntas (el primero de «aplaudePie»), con los pies donde los
 * tenía sentado. Por figura, [{ geometry, map }, { geometry, map }], la malla ya en esa postura; null si alguna figura no
 * se puede (de varias piezas o varios materiales): entonces van las de antes.
 */
// (solo: el número de una figura, para quien necesita una sola —el botillero sentado—: las demás, sin hacer, null. Cada postura es una
// copia entera de la figura; hacerlas todas para usar una dejaba en el iPhone decenas de MB por recoger al empezar el partido)
export function posturasRetrato(set = 'aficion', culoObj = null, solo = null) {
  return cocinaPublico(set, culoObj).then(F => {
    if (F.some(f => f.geo.groups.length || Array.isArray(f.mat) || !f.tex?.image?.data)) return null;
    // (quieto y, para celebrar los tantos, sentado aplaudiendo: con las manos abiertas y con las manos juntas, que crowd3d
    // alterna. El autor, 13 dic 2026: «que aplaudan, que celebren tantos». El cuadro 5 del aplauso es el más abierto, el 0 el de la palmada)
    const ap = F.every(f => f.clips.aplaude);
    return F.map((f, k) => { if (solo != null && k !== solo) return null; const C = f.clips; return (ap ? [C.quieto, { f0: C.aplaude.f0 + 5 }, { f0: C.aplaude.f0 }] : [C.quieto, C.aplaudePie || C.salta]).map(c => ({ geometry: posada(f, c.f0), map: f.mat.map || null, ropa: f.ropa, tinte: f.tinte })); });
  });
}
// la malla de una figura en el cuadro «fila»: lo que hace el sombreador (pielM), aquí en números, una vez
function posada(f, fila) {
  const g0 = f.geo, P = g0.attributes.position.array, N = g0.attributes.normal.array, H = g0.attributes.aHueso.array, Wt = g0.attributes.aPeso.array;
  const D = f.tex.image.data, off = fila * f.tex.image.width * 4, n = P.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], qx = N[i * 3], qy = N[i * 3 + 1], qz = N[i * 3 + 2];
    let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 4; k++) {
      const w = Wt[i * 4 + k]; if (!w) continue;
      const o = off + H[i * 4 + k] * 12;   // (cada hueso, tres puntos de la textura: las tres primeras filas de su matriz)
      x += w * (D[o] * px + D[o + 1] * py + D[o + 2] * pz + D[o + 3]); y += w * (D[o + 4] * px + D[o + 5] * py + D[o + 6] * pz + D[o + 7]); z += w * (D[o + 8] * px + D[o + 9] * py + D[o + 10] * pz + D[o + 11]);
      nx += w * (D[o] * qx + D[o + 1] * qy + D[o + 2] * qz); ny += w * (D[o + 4] * qx + D[o + 5] * qy + D[o + 6] * qz); nz += w * (D[o + 8] * qx + D[o + 9] * qy + D[o + 10] * qz);
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = nx / l; nor[i * 3 + 1] = ny / l; nor[i * 3 + 2] = nz / l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', g0.attributes.uv.clone());
  if (g0.attributes.color) g.setAttribute('color', g0.attributes.color.clone());
  // (y, para la camiseta de los pelotaris en los retratos, la prenda y el punto de reposo de cada vértice)
  if (g0.attributes.aRopa) { g.setAttribute('aRopa', g0.attributes.aRopa.clone()); g.setAttribute('aRest', new THREE.BufferAttribute(P.slice(), 3)); }
  g.setIndex(g0.index.clone()); return g;
}

/**
 * El público sentado del frontón. spots = [[x, y, z, ry], …] (el sitio del sentado, como en crowd3d). Devuelve un grupo
 * con .tick(t, ánimo, zFoco, cámara), .cheer(on, lado, segundos), .listo y .dispose, como crowd3d.
 * kc: cuántos van con la figura entera (los más cercanos a la cámara); el resto, con la de lejos, que se mueve igual.
 */
export function crowdAnim(spots, set = 'aficion', height = 1.24, { kc = null, km = null, asiento = null, vecinos = [], pie = false, bajo = null, llegan = 0 } = {}) {   // (llegan: cuántos, los últimos de spots, no están aún y llegan andando: genteLlega.js. bajo: (sitio) => true para quien tiene el techo encima y de pie no cabe: ese no se levanta nunca)
    // (pie: de pie, sin asientos; ver cocinaFigura)
  const n = spots.length, Q = QUALITY, group = new THREE.Group(), NF = nFigs(set);
  const KC = Math.max(1, kc ?? (Q === 'low' ? 16 : Q === 'mid' ? 40 : 100));
  const KM = Math.max(0, km ?? KC * 2);   // (los siguientes, con la figura media; los demás, con la lejana)
  const figs = new Uint8Array(n), mats = new Float32Array(n * 16), fase = new Float32Array(n), dur = new Float32Array(n), luz = new Float32Array(n);
  const ini = new Float64Array(n).fill(-1), fin = new Float64Array(n).fill(-1), sost = new Float32Array(n), tipo = new Int8Array(n);
  // (cada uno, de un bando o de ninguno. POR CUADRILLAS (13 dic 2026; el autor: «Recuerda poner aficionados con las camisetas
  // rojas y azules. Por cuadrillas que animan a los pelotaris»): la grada, en trozos de unos 2,4 m de ancho y dos filas
  // —cinco o seis asientos—, y cada trozo, una cuadrilla colorada (4 de cada 10), azul (4) o gente suelta con su ropa de
  // calle (2); de una cuadrilla, casi todos con su camiseta. Se levantan y celebran juntos los tantos de su pelotari)
  const equipo = new Uint8Array(n), EQC = [null, new THREE.Color('#d7263d'), new THREE.Color('#2f62d6')], EQC_PILOTA = CAMI_COL.map(c => c && new THREE.Color(c));   // (los de la camiseta de juego de los pelotaris)
  const yawI = new Float32Array(n), kI = new Float32Array(n), yI = new Float32Array(n);
  // (con jóvenes —el público de Herri Pilota—: algo más de un tercio de los trozos, cuadrillas de chicos y chicas con la camiseta de los pelotaris,
  // y en los demás, gente suelta con su ropa; sin ellos, como hasta ahora: casi dos tercios de cada bando, con la prenda teñida)
  nuevasCuadrillas(); const conJ = jovenes(set).length > 0, pinta = pintaCamiseta(set);   // (pinta: crowdSprites.js SIN_CAMISETA)
  // (quién se sienta en cada sitio, sin dos iguales juntos y cada uno con su pelo, su prenda de arriba y su pantalón: crowdSprites.js reparte;
  // los colores, solo con los vecinos de Herri Pilota)
  const Rp = reparte(spots, set, (i) => { const c = conJ ? cuadrillaDe(spots[i], ...CUADRILLA_PILOTA) : cuadrillaDe(spots[i], 0.8); return c && Math.random() < (conJ ? 0.95 : 0.86) ? c : 0; }, conJ);
  figs.set(Rp.figs);
  equipo.set(Rp.eqs); const tin = Rp.tin;
  // (y cómo sigue la pelota: casi todos, unos con más retraso que otros; uno de cada ocho, a lo suyo —hablando, mirando el móvil—)
  const atn = new Float32Array(n * 2); for (let i = 0; i < n; i++) { atn[i * 2] = Math.random() < 0.12 ? 0 : 0.75 + 0.25 * Math.random(); atn[i * 2 + 1] = Math.random(); }
  // (CADA UNO, SU FORMA DE SER, para todo el partido. El autor, 14 dic 2026: «Cada personaje debe tener la calidad máxima e independencia y
  // personalidad». Antes, el gesto de celebrar se sorteaba en cada tanto: el mismo vecino saltaba en uno y en el siguiente aplaudía sentado,
  // sin carácter. Ahora: su ánimo —unos se levantan casi siempre, otros casi nunca—, su gesto de siempre —el que más le sale, con alguna
  // variación— y su reflejo —el que salta al instante y el que se entera tarde, siempre igual—. Los de las cuadrillas, más animados)
  const animo = new Float32Array(n), reflejo = new Float32Array(n), favorito = new Int8Array(n).fill(-1);
  // (su manera de estar sentado —cocinaFigura, 1b—: la de ahora, la de antes y cuándo empezó a cambiar; TV, lo que tarda en cambiar)
  const vari = new Int8Array(n), variA = new Int8Array(n), variT = new Float32Array(n).fill(-99), TV = 1.1;
  // (cuál le sale a cada uno: algo menos de la mitad, con las manos en los muslos; los demás, echados hacia delante o hacia atrás, o hablando)
  // (los brazos cruzados se probaron y no: las manos asomaban por los lados y un antebrazo rozaba el otro)
  const PESO_MANERA = pie ? [0.2, 0.1, 0.12, 0.09, 0.09, 0.26, 0.14] : [0.42, 0.15, 0.13, 0.15, 0.15];   // (de pie: brazos colgando, manos delante, manos atrás, hablando, palmas y puño en alto)
  const sorteaManera = (i, salvo = -1) => { const M = F?.[figs[i]]?.clips?.maneras || 0; if (!M) return 0; let tot = 0; for (let k = 0; k <= M; k++) if (k !== salvo) tot += PESO_MANERA[k];
    let r = Math.random() * tot; for (let k = 0; k <= M; k++) { if (k === salvo) continue; if ((r -= PESO_MANERA[k]) <= 0) return k; } return 0; };
  let proxManera = 4, cambiaHasta = -1;
  for (let i = 0; i < n; i++) { const a = Math.random(); animo[i] = equipo[i] ? 0.35 + 0.65 * a : a; reflejo[i] = 0.05 + Math.pow(Math.random(), 1.6) * 0.85; }
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      fase[i] = Math.random() * 20; dur[i] = 0.75 + Math.random() * 0.5; luz[i] = 0.9 + 0.1 * Math.abs(Math.sin(i * 12.9898));
      // (cada uno, de un tamaño algo distinto; sentado sobre un asiento, se sube o se baja lo que haga falta para que el culo
      // quede justo encima: las figuras se sientan para el tamaño de en medio)
      // (en Herri Pilota, de poco a nada —±2,5 %—: con ±8 % un niño grande quedaba como una abuela pequeña y no se distinguían las edades)
      const s = spots[i], k = conJ ? 0.975 + Math.random() * 0.05 : 0.92 + Math.random() * 0.16; kI[i] = k; yawI[i] = s[3] + (Math.random() - 0.5) * 0.3; yI[i] = s[1] + (asiento != null ? asiento * (1 - k) : 0);
      m4.compose(v.set(s[0], yI[i], s[2]), q.setFromEuler(e.set(0, yawI[i], 0)), s3.setScalar(k * height / 1.5));
      m4.toArray(mats, i * 16);
    } }
  let tardePend = false;
  function llegaTarde() {
    tardePend = false; const tarde = [];
    for (let i = 0; i < n; i++) { const C = F[figs[i]].clips; if (!pz[i] && C.camina && C.subeN && C.dePie && libre(i)) tarde.push(i); }   // (el que viene andando del pueblo ya tiene su camino)
    let quedan = Math.min(6, Math.ceil(n * 0.03));
    for (const i of tarde.sort(() => Math.random() - 0.5).slice(0, 30)) { if (quedan <= 0) break; const q = salida(i); if (!q) continue;
      pz[i] = 3; pt0[i] = 0; pdir[i] = q[0]; plar[i] = q[1]; pdur[i] = 8 + Math.random() * 80; lista.push(i); quedan--; }
  }
  let F = null, cerca = null, medio = null, lejos = null, resp = null, hasta = -1, pend = null, pendTodos = false, pendLado = null, sucio = true, pick = 0, nNear = 0;
  const near = new Int32Array(n);
  group.listo = cocinaPublico(set, pie ? 'pie' : asiento != null ? asiento / (height / 1.5) : null).then(G => {
    F = G; const cuenta = new Array(NF).fill(0); for (let i = 0; i < n; i++) cuenta[figs[i]]++;
    for (let i = 0; i < n; i++) vari[i] = variA[i] = sorteaManera(i);
    cerca = F.map((f, k) => { const im = mallaPublico(f, Math.max(1, Math.min(cuenta[k], KC)), true); group.add(im); return im; });
    medio = F.map((f, k) => { const im = mallaPublico(f, Math.max(1, Math.min(cuenta[k], KM)), 'medio'); group.add(im); return im; });
    lejos = F.map((f, k) => { const im = mallaPublico(f, Math.max(1, cuenta[k]), false); group.add(im); return im; });
    // (LOS QUE LLEGAN TARDE: el autor, 13 dic, «alguno que llegue y se siente». Al empezar, unos pocos de las puntas de las filas aún no han
    // llegado: su asiento, vacío; a lo largo del primer rato del partido llegan por su fila, se vuelven hacia el frontón y se sientan)
    // (se eligen en el primer cuadro, ya con el frontón en la escena: solo los que tienen sitio para llegar por su fila; ver hueco)
    tardePend = true;
  }).catch(err => {
    // (si no se puede, el público de antes, con sus dos posturas)
    console.warn('público animado', err);
    resp = crowd3d(spots, set, height, { sit: !pie, all3d: true, figuras: true, kc }); group.add(resp); return resp.listo;
  });
  const cam = new THREE.Vector3(), frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.4);
  // (dónde estaba y adónde miraba la cámara la última vez que se eligió: ver el corte de cámara en tick)
  const camU = new THREE.Vector3(1e9, 0, 0), dirU = new THREE.Vector3(), camV = new THREE.Vector3(), dirV = new THREE.Vector3();
  // los que se ven, del más cercano a la cámara al más lejano: los KC primeros, con la figura entera
  function elige(camera) {
    camera.getWorldPosition(cam); camera.updateMatrixWorld(); camU.copy(cam); camera.getWorldDirection(dirU);
    frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const cand = [];
    for (let i = 0; i < n; i++) { if (pz[i] === 5) continue; const s = pz[i] === 6 ? sitio.get(i) : spots[i]; sph.center.set(s[0], s[1] + 0.7, s[2]); if (frustum.intersectsSphere(sph)) cand.push([(s[0] - cam.x) ** 2 + (s[1] - cam.y) ** 2 * 0.5 + (s[2] - cam.z) ** 2, i]); }
    cand.sort((a, b) => a[0] - b[0]);
    let otros = nNear !== cand.length; nNear = cand.length;
    for (let k = 0; k < nNear; k++) { if (near[k] !== cand[k][1]) otros = true; near[k] = cand[k][1]; }
    return otros;
  }
  // qué hace cada uno al celebrar: 0 el puño, 1 salta con los brazos arriba, 2 aplaude de pie, 3 aplaude sentado
  const TIPOS = [['subeA', 'puno'], ['subeB', 'salta'], ['subeC', 'aplaudePie'], ['entraAp', 'aplaude']], MZ = 0.15, BAJA_V = 0.8;
  // (de su manera de estar sentado a la de celebrar, y vuelta: desde las manos en los muslos, en un momento; desde echado hacia atrás o hablando,
  // con algo más de calma —0,4 s—, que de una a otra va el brazo de un sitio a otro)
  const mzDe = (i) => vari[i] ? 0.4 : MZ;
  const partes = (i) => { const C = F[figs[i]].clips, [e, l] = TIPOS[tipo[i]]; return [C[e], C[l] || C.salta]; };
  function programa(t, len, todos = false, lado = null) {
    // (cuántos se levantan: en un tanto cualquiera, uno de cada cuatro, y los demás aplauden sentados; en un buen tanto o
    // en la entrega de la txapela, casi toda la grada en pie. Con camiseta: los del bando del que gana el tanto, casi
    // todos en pie; los del otro, sentados y pocos aplauden)
    // (EN EL FRONTÓN SE APLAUDE Y SE JALEA, SENTADO —22 dic 2026; el autor: «el público salta y se levanta demasiado. La gente no se suele levantar tanto
    // en el frontón de su asiento. Suelen aplaudir y jalear»—. Antes, en cada tanto se ponía en pie casi toda la cuadrilla del que lo hacía —el 94 %— y
    // uno de cada cuatro de los demás, y de ellos uno de cada cinco saltaba. Ahora, en un tanto cualquiera se levanta alguno suelto de los suyos y los
    // demás aplauden sentados; en un tantazo, uno de cada tres; y en pie de verdad, y con saltos, solo al acabar el partido —len de 4,4 s o más—.
    // PIE: [los suyos, la gente suelta], en un tanto, en un tantazo y en el tanto del partido. Lo vigila tools/prueba-fijos.mjs, F8)
    const final = len >= 4.4, PIE = pie ? (final ? [0.95, 0.6] : todos ? [0.7, 0.35] : [0.45, 0.15]) : final ? [0.85, 0.4] : todos ? [0.34, 0.1] : [0.08, 0.02], p0 = PIE[1], suyo = lado === 'rojo' ? 1 : lado === 'azul' ? 2 : 0;
    for (let i = 0; i < n; i++) {
      if (pz[i]) continue;   // (el que anda de paseo no celebra)
      const nombre = F[figs[i]].nombre, mayor = /abuel/.test(nombre), peque = /ni[nñ][oa]/.test(nombre);
      if (ini[i] >= 0 && t < fin[i]) {
        // (ya está celebrando: si aún no ha empezado a sentarse, sigue un poco más)
        const [E, L] = partes(i), t2 = t - ini[i] - mzDe(i) - (E.n - 1) / FPS;
        if (t2 < sost[i]) { const lp = L.n / L.fps, mas = Math.max(0, Math.ceil((t2 + len * dur[i] * 0.8 - sost[i]) / lp)) * lp; sost[i] += mas; fin[i] += mas; hasta = Math.max(hasta, fin[i]); }
        continue;
      }
      // (el aplauso, lo primero: de los que se levantan, más de la mitad aplauden de pie y el resto salta o levanta el puño;
      // de los que se quedan sentados, casi todos aplauden. El autor: «casi lo más importante son los aplausos»)
      // (los del otro color, nunca en pie: como mucho aplauden sentados. El autor, 16 dic 2026: «Que se levanten los aficionados correspondientes a la
      // persona que ha realizado el tanto»; antes se levantaba alguno, y en los buenos tantos —grada en pie— casi todos, sin mirar el color)
      const deEl = suyo && equipo[i] === suyo, delOtro = suyo && equipo[i] && equipo[i] !== suyo, p1 = deEl ? PIE[0] : delOtro ? 0 : p0;
      // (lo que se levante, según su ánimo: el tranquilo, la mitad; el que vive el partido, casi siempre)
      const p = Math.min(0.98, p1 * (0.5 + animo[i]));   // (en Herri Pilota, en el tanto de un pelotari se levanta sobre todo su cuadrilla; la gente suelta, menos)
      const r = Math.random(), va = !(bajo && bajo(spots[i])) && Math.random() < p;
      // (su gesto de siempre, según su edad y su ánimo: el niño animado salta; el joven animado, el puño; el mayor, aplaude de pie)
      if (favorito[i] < 0) { const a = animo[i]; favorito[i] = mayor ? (a > 0.85 ? 0 : 2) : peque ? (a > 0.45 ? 1 : a > 0.25 ? 2 : 0) : /15/.test(nombre) ? (a > 0.7 ? 1 : a > 0.4 ? 0 : 2) : (a > 0.75 ? 0 : 2); }
      if (va) tipo[i] = Math.random() < 0.75 ? favorito[i] : mayor ? (r < 0.85 ? 2 : 0) : peque ? (r < 0.5 ? 1 : r < 0.8 ? 2 : 0) : r < 0.55 ? 2 : r < 0.8 ? 0 : 1;
      else if (Math.random() < (delOtro ? 0.12 : 0.92)) tipo[i] = 3; else continue;
      if (tipo[i] === 1 && !final) tipo[i] = 2;   // (saltar, solo al ganar el partido: en un tanto, el que se levanta aplaude de pie)
      if (!F[figs[i]].clips[TIPOS[tipo[i]][1]]) tipo[i] = 1;   // (un personaje sin clip de celebrar)
      const [E, L] = partes(i), lp = L.n / L.fps, e = (E.n - 1) / FPS;
      ini[i] = t + reflejo[i] * (0.8 + 0.4 * Math.random()); sost[i] = Math.max(1, Math.round(len * dur[i] * (0.8 + 0.4 * animo[i]) / lp)) * lp;
      fin[i] = ini[i] + mzDe(i) + e + sost[i] + e / BAJA_V + mzDe(i); hasta = Math.max(hasta, fin[i]);
    }
  }
  // DE PIE, ANIMANDO (28 dic 2026): sin asientos, la gente no está quieta entre tanto y tanto. Cada pocos segundos, unos cuantos de los que se ven
  // —más los de camiseta— arrancan a aplaudir o levantan el puño un momento, cada uno a su tiempo; de saltar, solo al ganar el partido
  let proxRacha = 1.5;
  function racha(t) {
    proxRacha = t + 3.5 + Math.random() * 4; const k = Math.min(nNear, 60);
    for (let q = 0; q < Math.max(2, k * 0.16); q++) { const i = near[Math.floor(Math.random() * nNear)]; if (i == null || pz[i] || ini[i] >= 0 || Math.random() > 0.45 + 0.55 * animo[i]) continue;
      tipo[i] = Math.random() < 0.7 ? 2 : 0; if (!F[figs[i]].clips[TIPOS[tipo[i]][1]]) continue;
      const [E, L] = partes(i), lp = L.n / L.fps, e = (E.n - 1) / FPS; ini[i] = t + Math.random() * 1.2; sost[i] = Math.max(1, Math.round((1.4 + Math.random() * 1.8) / lp)) * lp; fin[i] = ini[i] + mzDe(i) + e + sost[i] + e / BAJA_V + mzDe(i); hasta = Math.max(hasta, fin[i]); }
  }
  // LOS QUE SE LEVANTAN Y SE VAN (30 nov 2026). De vez en cuando, uno de los que se ven se levanta: o se queda de pie un
  // rato y se vuelve a sentar (1), o se va andando (2), su asiento se queda vacío un rato (3) y vuelve por donde se fue y se
  // sienta (4). Nunca en una celebración ni más de tres a la vez. Irse, solo el que está en la punta de su fila y por el lado
  // en el que no tiene a nadie: por su propia fila hacia fuera, sin pasar por delante de nadie (el autor: «ten cuidado
  // porque no sé yo si hay mucho espacio para movimiento»); y desaparece cuando ya no se le ve
  const sombraDe = { fuera: new Uint8Array(n), vez: 0, anda: [] }, ahora = new Uint8Array(n);
  // (LOS QUE LLEGAN DEL PUEBLO —genteLlega.js—: pz 5, aún no ha llegado; 6, viene andando. porLlegar: los que faltan; sitio: dónde está ahora cada uno de ellos)
  let llegadas = null; const porLlegar = new Set(), sitio = new Map();
  const pz = new Int8Array(n), pt0 = new Float64Array(n), pdir = new Int8Array(n), plar = new Float32Array(n), pdur = new Float32Array(n);
  if (llegan) { for (let i = n - llegan; i < n; i++) { pz[i] = 5; porLlegar.add(i); sombraDe.fuera[i] = 1; } sombraDe.vez = 1; }
  const pvis = new Float64Array(n).fill(-99);   // (cuándo se le dibujó andando por última vez)
  let proximo = 5 + Math.random() * 6, forzado = null; const lista = [];
  const GIRO = 0.7, DELANTE = 0.1, VEL = 0.85, LARGO = 14, PG = 0.6;   // (PG: el ritmo de los pasos al girarse)
  // ¿hacia qué lado de su fila no tiene a nadie? (+1, -1 o 0: por ninguno). Los de su fila: a la misma altura, en la misma
  // línea de asientos (a menos de 35 cm hacia delante o hacia atrás)
  function libre(i, crudo = false) {
    // (por el eje de su fila —spots[i][3]—, no por cómo está sentado, que va algo torcido a propósito: ver hueco)
    const y0 = spots[i][3], rx = Math.cos(y0), rz = -Math.sin(y0), fx = Math.sin(y0), fz = Math.cos(y0), si = spots[i]; let mas = true, menos = true;
    // (con los de su fila de este grupo y con los del resto de la grada, los retratos: vecinos)
    const N2 = n + vecinos.length;
    // (con margen: cualquiera a menos de medio metro de su fila —por delante o por detrás— y a su altura le cierra el paso; el autor, 15 dic 2026:
    // «Si una persona de una fila sale, que salga la de los bordes»)
    for (let j = 0; j < N2 && (mas || menos); j++) { if (j === i) continue; const sj = j < n ? spots[j] : vecinos[j - n]; if (Math.abs(sj[1] - si[1]) > 0.3) continue;
      const dx = sj[0] - si[0], dz = sj[2] - si[2], al = dx * rx + dz * rz, cr = dx * fx + dz * fz; if (Math.abs(cr) > 0.5 || Math.abs(al) > LARGO) continue;
      if (al > 0.05) mas = false; else if (al < -0.05) menos = false; }
    if (crudo) return [mas, menos];
    return mas && menos ? (Math.random() < 0.5 ? 1 : -1) : mas ? 1 : menos ? -1 : 0;
  }
  // SIN CHOCAR CON NADA AL ANDAR (19 dic 2026; el autor: «hay que revisar también los movimientos de los vecinos, que a veces se levantan, se
  // chocan con la pared, contra las vallas. Estas cosas no pueden fallar»). Dos fallos, medidos con rayos en cada frontón
  // (tools/_tmp-ver/_vecinos-choques.mjs): el que salía andaba 3 a 5,5 m por su fila sin mirar qué había —en el Jito Alai, dos de las
  // puntas se metían en la barandilla a 60 y 80 cm; en el Labrit, uno en la escalera a 3,4 m—; y andaba hacia donde estaba sentado, que va
  // torcido a propósito hasta 8°, con lo que en cinco metros se desviaba hasta 80 cm, contra su banco o contra la fila de delante. Ahora
  // anda por el eje de la fila, y antes de salir se mira cuánto sitio libre hay por delante de su banco —a la altura del tobillo, de la cadera
  // y del hombro—: anda hasta medio metro antes de lo primero que encuentre, y si no hay ni 2,5 m, no se va: se levanta un rato y se sienta
  // (y con suelo: cada medio metro del camino, un rayo hacia abajo; donde falta el suelo —la grada se acaba, baja una escalera— o hay algo a la
  // altura del banco, se para antes. En el Jito Alai, el de la punta de la fila de arriba seguía andando pasado el final de la grada)
  // (cada rayo mira solo las mallas cuya caja toca su recorrido: con todas, el techo —«sierras», «malla-techo»— hacía cada rayo cuatro veces más caro)
  const rc = new THREE.Raycaster(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3(), _bS = new THREE.Box3(), ABAJO = new THREE.Vector3(0, -1, 0);
  let solidos = null, cajas = null, raizS = null, tapaba = -1;
  const MARGEN = 0.5, PARA_IR = 2.5, LEJOS = 6.5, PASO_SUELO = 0.5;
  // (basta: para saber solo si hay algo en medio —¿se ve a ese que va a echar a andar?—. Se mira primero lo que tapó el rayo anterior, que casi
  // siempre es la misma casa, y se deja en el primer choque. Buscando el más cercano en cada rayo, mirar una cuadrilla paraba la imagen 8-30 ms. 2 ene 2027)
  function rayo(o, d, far, basta = false) {
    _bS.makeEmpty().expandByPoint(o).expandByPoint(_p.copy(o).addScaledVector(d, far)).expandByScalar(0.03);
    if (basta && tapaba >= 0 && cajas[tapaba].intersectsBox(_bS)) { const h = primerChoque([solidos[tapaba]], o, d, far, rc, true); if (h) return h; }
    const L = []; for (let k = 0; k < solidos.length; k++) if (cajas[k].intersectsBox(_bS)) L.push(solidos[k]);
    // (y de cada malla, solo los triángulos de por donde pasa: util/rayoRapido.js. Antes, todos, y cada salida paraba la imagen 400 ms. 25 dic 2026)
    const h = L.length ? primerChoque(L, o, d, far, rc, basta) : null; if (basta && h) tapaba = solidos.indexOf(h.object);
    return h;
  }
  // (las mallas contra las que se mira, con su caja; y sus triángulos, repartidos en cajas para los rayos —util/rayoRapido.js—. Se hace al cargar
  // —group.preparaRayos, desde el partido— y no la primera vez que un espectador mira su fila: medido, 85 ms de imagen parada en pleno peloteo. 26 dic 2026)
  function listaSolidos(raiz) {
    raizS = raiz; const mios = new Set(); group.traverse(o => mios.add(o)); solidos = []; cajas = []; tapaba = -1; raiz.updateMatrixWorld(true);
    // (lo blando —una mata de hierba, un pájaro: userData.blando— no estorba a nadie, y mirarlo mata por mata paraba la imagen. 30 dic 2026)
    raiz.traverse(o => { if (!o.isMesh || mios.has(o) || o.userData.blando || o.isSkinnedMesh || o.isSprite || o.isPoints || o.isLine) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && m.transparent && m.opacity < 0.3) return;
      const bb = new THREE.Box3(); if (o.isInstancedMesh) { o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox); }
      bb.applyMatrix4(o.matrixWorld); solidos.push(o); cajas.push(bb); });
    if (!globalThis.__rayoTarde) preparaRayos(solidos);
  }
  function hueco(i, lado, dbg = null) {
    let raiz = group; while (raiz.parent) raiz = raiz.parent;
    if (raiz === group) return 0;   // (aún fuera de la escena: no se sabe, así que no anda)
    if (raizS !== raiz) listaSolidos(raiz);
    group.updateMatrixWorld();
    const s = spots[i], yr = s[3], fx = Math.sin(yr), fz = Math.cos(yr), sc = kI[i] * height / 1.5, DEL = Math.max(DELANTE, (F[figs[i]].avanza || 0) * sc);
    _w.set(0, 0, 0); group.localToWorld(_w); _d.set(Math.cos(yr) * lado, 0, -Math.sin(yr) * lado); group.localToWorld(_d).sub(_w).normalize();
    let min = LEJOS;
    for (const h of [0.2, 0.85, 1.4]) { _o.set(s[0] + fx * DEL, yI[i] + h * sc, s[2] + fz * DEL); group.localToWorld(_o); const g = rayo(_o, _d, min); if (g && g.distance < min) { min = g.distance; if (dbg) dbg.choca = [h, +min.toFixed(2), g.object.name]; } }
    // el suelo, paso a paso (desde 60 cm por encima de los pies hasta 25 cm por debajo)
    _o.set(s[0] + fx * DEL, yI[i], s[2] + fz * DEL); group.localToWorld(_o); const pie = _o.y;
    for (let x = PASO_SUELO; x < min; x += PASO_SUELO) {
      _w.copy(_o).addScaledVector(_d, x); _w.y = pie + 0.6; const g = rayo(_w, ABAJO, 0.85);
      if (!g || g.point.y < pie - 0.12 || g.point.y > pie + 0.25) { if (dbg) dbg.suelo = [x, g ? +(g.point.y - pie).toFixed(2) : null, g?.object.name || '']; min = Math.max(0, x - PASO_SUELO * 0.5); break; }
    }
    return min;
  }
  // (por qué lado sale y cuánto anda: el lado libre de gente y con sitio; null si por ninguno)
  function salida(i, minimo = PARA_IR) {
    const [mas, menos] = libre(i, true), L = [mas && 1, menos && -1].filter(Boolean); if (L.length > 1 && Math.random() < 0.5) L.reverse();
    for (const d of L) { const h = hueco(i, d); if (h >= minimo) return [d, Math.min(3 + Math.random() * 2.5, h - MARGEN)]; }
    return null;
  }
  function paseaUno(t) {
    const camina = !!F[0]?.clips?.camina, cand = [];
    for (let k = 0; k < nNear; k++) { const i = near[k]; if (!pz[i] && ini[i] < 0 && !(bajo && bajo(spots[i]))) cand.push(i); }
    if (!cand.length) return;
    // (el que se va: uno de las puntas de las filas, si lo hay; si no, el que se levanta un rato)
    const quiereIr = forzado ? forzado === 'va' : Math.random() < 0.45;
    let i = -1, sal = null;
    // (primero, los de las puntas de su fila —libre, sin rayos—; y a esos, como mucho seis, se les mira el sitio con rayos)
    if (quiereIr && camina) { let rayos = 0; for (const k of cand.sort(() => Math.random() - 0.5)) { if (!F[figs[k]].clips.camina) continue; const [m1, m2] = libre(k, true); if (!m1 && !m2) continue;
      if (++rayos > 6) break; const q = salida(k); if (q) { i = k; sal = q; break; } } }
    if (i < 0) i = cand[Math.floor(Math.random() * cand.length)];
    if (!F[figs[i]].clips.subeN) return;
    pz[i] = sal ? 2 : 1; pt0[i] = t; pdir[i] = sal ? sal[0] : 1; plar[i] = sal ? sal[1] : 0;   // (unos pasos fuera de su fila, hasta el pasillo, y se va)
    pdur[i] = 2.5 + Math.random() * 3.5; lista.push(i); forzado = null;
  }
  // (se va: el asiento vacío un rato; al volver, aparece donde desapareció)
  function seVa(i, t, d) { pz[i] = 3; pt0[i] = t; plar[i] = Math.max(1, d); pdur[i] = 10 + Math.random() * 18; out[2] = -2; }
  // (el cuadro y dónde está: a lo largo de la fila, lo que se adelanta y lo que ha girado, de -1 a 1 en cuartos de vuelta)
  const donde = [0, 0, 0];
  function paseo(i, t) {
    const C = F[figs[i]].clips, Sb = C.subeN, Dp = C.dePie, Cm = C.camina, Qc = C.quieto, eS = (Sb.n - 1) / FPS, sc = kI[i] * height / 1.5, W = plar[i] / (VEL * sc);
    // (ANDA POR DELANTE DEL BANCO, NO POR DENTRO. El autor, 15 dic 2026: «que cuando salgan no se choquen entre ellos, ni se atraviesen los bancos».
    // De pie, la cadera está encima de los pies, lo que mide su muslo por delante del asiento —AVANZA, postura—; pero el paso de andar va con los
    // pies debajo del sitio del asiento, y se le ponía solo 10 cm por delante: al echar a andar daba un salto atrás y andaba metido en el banco.
    // Ahora anda por donde estaba de pie, entre su banco y la fila de delante)
    const DEL = Math.max(DELANTE, (F[figs[i]].avanza || 0) * sc);
    // (de pie esperando: entre un cuadro y el siguiente, mezclados —antes, de cinco en cinco por segundo, a saltos—)
    const quieto = Qc.f0 + vari[i] * Qc.n + Math.floor((t * FPS_QUIETO + fase[i]) % Qc.n), fP = (t * FPS_QUIETO + fase[i]) % Dp.n, kP = Math.floor(fP), pie = Dp.f0 + kP, pie2 = Dp.f0 + (kP + 1) % Dp.n, kpie = fP - kP;
    const sube = (x) => { const f = Math.max(0, Math.min(Sb.n - 1, x * FPS)), kk = Math.min(Sb.n - 2, Math.floor(f)); out[0] = Sb.f0 + kk; out[1] = Sb.f0 + kk + 1; out[2] = f - kk; };
    const anda = (x) => { const f = (x * Cm.fps) % Cm.n, kk = Math.floor(f); out[0] = Cm.f0 + kk; out[1] = Cm.f0 + (kk + 1) % Cm.n; out[2] = f - kk; };
    const mezcla = (a, b, k) => { out[0] = a; out[1] = b; out[2] = Math.max(0, Math.min(1, k)); };
    const lento = (x) => x * x * (3 - 2 * x);
    pvis[i] = t; let x = t - pt0[i]; donde[0] = donde[1] = donde[2] = 0;
    const fin = () => { pz[i] = 0; const j = lista.indexOf(i); if (j >= 0) lista.splice(j, 1); out[0] = fase[i]; out[1] = vari[i]; out[2] = -1; };
    if (pz[i] === 1 || pz[i] === 2) {
      if (x < MZ) return mezcla(quieto, Sb.f0, x / MZ); x -= MZ;
      if (x < eS) return sube(x); x -= eS;
      if (pz[i] === 1) {
        if (x < pdur[i]) return mezcla(pie, pie2, kpie); x -= pdur[i];
        if (x < eS / BAJA_V) return sube(eS - x * BAJA_V); x -= eS / BAJA_V;
        if (x < MZ) return mezcla(Sb.f0, quieto, x / MZ); return fin();
      }
      // (SE GIRA DANDO PASOS. El autor, 14 dic 2026, noche: «No quiero que nadie resbale o se gire resbalando». Se volvía hacia el pasillo
      // —un cuarto de vuelta en medio segundo— con los pies quietos de estar de pie, girando sobre ellos; ahora, ya con los pasos de andar,
      // algo más despacio, que siguen sin cortes al echar a andar)
      // (lo que se adelanta, a la par que pasa de estar de pie —con la cadera ya adelantada en su postura— a andar —con los pies bajo su sitio—:
      // la cadera no se mueve ni hacia atrás ni hacia delante)
      if (x < GIRO) { const u = lento(x / GIRO); donde[1] = DEL * Math.min(1, x / 0.15); donde[2] = pdir[i] * u; anda(x * PG); if (x < 0.15) mezcla(pie, out[0], x / 0.15); return; } x -= GIRO;
      donde[1] = DEL; donde[2] = pdir[i];
      if (x < W) { donde[0] = pdir[i] * plar[i] * (x / W); return anda(x + GIRO * PG); }
      return seVa(i, t, plar[i]);
    }
    if (pz[i] === 3) { out[2] = -2; return; }
    // (vuelve: de donde se fue, andando hacia su asiento; se vuelve hacia el frontón y se sienta)
    donde[1] = DEL; donde[2] = -pdir[i];
    if (x < W) { donde[0] = pdir[i] * plar[i] * (1 - x / W); return anda(x); } x -= W;
    // (y al volver, se gira hacia el frontón también dando pasos, y al final se queda de pie para sentarse)
    if (x < GIRO) { const u = 1 - lento(x / GIRO), kP = Math.max(0, (x - (GIRO - 0.15)) / 0.15); donde[1] = DEL * (1 - kP); donde[2] = -pdir[i] * u; anda(W + x * PG); if (kP > 0) mezcla(out[0], pie, kP); return; } x -= GIRO;
    donde[1] = 0; donde[2] = 0;
    if (x < eS / BAJA_V) return sube(eS - x * BAJA_V); x -= eS / BAJA_V;
    if (x < MZ) return mezcla(Sb.f0, quieto, x / MZ); return fin();
  }
  // (el que llega del pueblo: los pasos, con los metros que anda —los pies no resbalan—; al llegar, se queda de pie como los demás y mirando a la cancha)
  const LLEGA = 0.45, vaA = (i) => VEL * kI[i] * height / 1.5;
  function llega(i, t) {
    const C = F[figs[i]].clips, Cm = C.camina, Qc = C.quieto, S = sitio.get(i), v = vaA(i), e = llegadas.va(i, t, S), f = (llegadas.anda / v * Cm.fps + fase[i]) % Cm.n, k = Math.floor(f), y1 = yawI[i], gira = (u) => { S[3] += Math.atan2(Math.sin(y1 - S[3]), Math.cos(y1 - S[3])) * suave(0, 1, u); };
    if (e === 1) { out[0] = Cm.f0 + k; out[1] = Cm.f0 + (k + 1) % Cm.n; out[2] = f - k; gira(1 - llegadas.queda / 1.4); return; }
    const x = (t - llegadas.llego) / LLEGA; S[3] = y1;
    if (x < 1) { out[0] = Cm.f0 + k; out[1] = Qc.f0 + vari[i] * Qc.n + Math.floor((t * FPS_QUIETO + fase[i]) % Qc.n); out[2] = suave(0, 1, x); return; }
    pz[i] = 0; porLlegar.delete(i); sitio.delete(i); out[0] = fase[i]; out[1] = vari[i]; out[2] = -1;
  }
  // el cuadro de cada uno en el momento t → (antes, después, mezcla)
  const out = [0, 0, -1];
  function cuadro(i, t) {
    const C = F[figs[i]].clips, Qc = C.quieto;
    if (ini[i] < 0 || t < ini[i] || t >= fin[i]) { if (ini[i] >= 0 && t >= fin[i]) ini[i] = -1;
      // (cambiando de manera de estar sentado: de una a otra, cuadro a cuadro)
      const xv = t - variT[i]; if (xv >= 0 && xv < TV) { const kq = Math.floor((t * FPS_QUIETO + fase[i]) % Qc.n); out[0] = Qc.f0 + variA[i] * Qc.n + kq; out[1] = Qc.f0 + vari[i] * Qc.n + kq; out[2] = suave(0, 1, xv / TV); return; }
      out[0] = fase[i]; out[1] = vari[i]; out[2] = -1; return; }
    const quieto = Qc.f0 + vari[i] * Qc.n + Math.floor((t * FPS_QUIETO + fase[i]) % Qc.n), [E, L] = partes(i), e = (E.n - 1) / FPS;
    let x = t - ini[i];
    const mz = mzDe(i);
    if (x < mz) { out[0] = quieto; out[1] = E.f0; out[2] = suave(0, 1, x / mz); return; }
    x -= mz;
    if (x < e) { const f = x * FPS, k = Math.floor(f); out[0] = E.f0 + k; out[1] = E.f0 + Math.min(E.n - 1, k + 1); out[2] = f - k; return; }
    x -= e;
    if (x < sost[i]) { const f = (x * L.fps) % L.n, k = Math.floor(f); out[0] = L.f0 + k; out[1] = L.f0 + (k + 1) % L.n; out[2] = f - k; return; }
    x -= sost[i];
    if (x < e / BAJA_V) { const f = (1 - x / (e / BAJA_V)) * (E.n - 1), k = Math.min(E.n - 2, Math.floor(f)); out[0] = E.f0 + k; out[1] = E.f0 + k + 1; out[2] = f - k; return; }
    x -= e / BAJA_V;
    out[0] = E.f0; out[1] = quieto; out[2] = suave(0, 1, x / mz);
  }
  const m4 = new THREE.Matrix4(), tc = new THREE.Color(), pv = new THREE.Vector3(), pq = new THREE.Quaternion(), pe = new THREE.Euler(), ps = new THREE.Vector3();
  group.tick = (t, excite = 1, focus = 0, camera = null) => {
    if (resp) { resp.tick(t, excite, focus, camera); return; }
    uT.value = t;
    if (!F || !camera) return;
    if (tardePend) llegaTarde();
    tUlt = t;
    if (pend != null) { programa(t, pend, pendTodos, pendLado); pend = null; pendTodos = false; pendLado = null; }
    if (pie && t >= proxRacha && nNear) racha(t);
    // (quiénes se ven se mira cada doce cuadros; pero en un corte de cámara, el plano de dron de la grada, la repetición
    // o los planos del tanto, se mira en ese mismo cuadro: si no, la grada salía vacía hasta que tocaba)
    if (pick && (camera.getWorldPosition(camV).distanceToSquared(camU) > 2.25 || camera.getWorldDirection(dirV).dot(dirU) < 0.94)) pick = 0;
    let otros = false; const corte = pick === 0; if ((pick -= 1) <= 0) { pick = 12;
      if (porLlegar.size && llegadas?.listo) { if (corte) { frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); llegadas.corte = true; } ponLlegadas(t, camera); }
      otros = elige(camera); }
    // (todos sentados y tranquilos: su cuadro lo pone el reloj en la tarjeta; no se manda nada)
    if (t >= proximo) { if (t >= hasta + 0.5 && lista.filter(j => pz[j] !== 3).length < 3) paseaUno(t); proximo = t + (forzado ? 0.2 : 14 + Math.random() * 18) / Math.max(1, Math.sqrt(nNear / 60)); }   // (y el que se levanta a estirar las piernas o se va un rato, de tarde en tarde: antes, uno cada 8 s o menos)
    // (el que tiene el asiento vacío vuelve cuando le toca, aunque no se esté redibujando nadie; y mientras nadie anda ni
    // celebra, no se manda nada a la tarjeta)
    // (el que anda y ya no se ve —otro plano, o vuelve a un asiento que no sale en cámara—: se acaba su paseo sin verle. Antes se quedaba
    // «andando» para siempre: ocupaba el sitio de los que se levantan y la grada se recalculaba en cada cuadro)
    for (let k = lista.length - 1; k >= 0; k--) { const i = lista[k]; if (pz[i] === 3 || t - Math.max(pvis[i], pt0[i]) < 0.6) continue;
      if (pz[i] === 2) seVa(i, t, plar[i]); else { pz[i] = 0; lista.splice(k, 1); } }
    let mueve = false; for (const i of porLlegar) if (pz[i] === 6) { mueve = true; break; }
    for (const i of lista) { if (pz[i] === 3 && t - pt0[i] >= pdur[i]) { pz[i] = 4; pt0[i] = t; } if (pz[i] !== 3) mueve = true; }
    // (de vez en cuando, uno de los que se ven cambia de manera de estar sentado: se echa hacia delante o hacia atrás, se vuelve a hablar…)
    if (t >= proxManera && nNear) { proxManera = t + (1.5 + Math.random() * 3) / Math.max(1, Math.sqrt(nNear / 40));
      for (let intento = 0; intento < 6; intento++) { const i = near[Math.floor(Math.random() * nNear)]; if (pz[i] || (ini[i] >= 0 && t < fin[i]) || t - variT[i] < 7) continue;
        variA[i] = vari[i]; vari[i] = sorteaManera(i, vari[i]); variT[i] = t; cambiaHasta = Math.max(cambiaHasta, t + TV); break; } }
    const activo = t < hasta + 0.2 || mueve || t < cambiaHasta + 0.05;
    if (!activo && !otros && !sucio) return;
    sucio = activo; if (pie) { sombraDe.anda.length = 0; ahora.fill(0); }
    for (const im of cerca) im.count = 0; for (const im of medio) im.count = 0; for (const im of lejos) im.count = 0;
    for (let k = 0; k < nNear; k++) {
      const i = near[k], f = figs[i]; let im = k < KC ? cerca[f] : k < KC + KM ? medio[f] : lejos[f];
      if (im.count >= im.instanceMatrix.count && im !== lejos[f]) im = medio[f].count < medio[f].instanceMatrix.count ? medio[f] : lejos[f];
      if (im.count >= im.instanceMatrix.count) continue;
      if (pz[i] === 6) llega(i, t); else if (pz[i]) { paseo(i, t); if (out[2] === -2) continue; } else cuadro(i, t);
      const a = im.userData.anim.array, j = im.count * 3; a[j] = out[0]; a[j + 1] = out[1]; a[j + 2] = out[2];
      const qe = im.userData.eq.array, je = im.count * 4, ce = pinta ? (F[figs[i]].ropa ? EQC_PILOTA : EQC)[equipo[i]] : null; if (ce) { qe[je] = ce.r; qe[je + 1] = ce.g; qe[je + 2] = ce.b; qe[je + 3] = 1; } else qe[je + 3] = 0;
      { const ta = im.userData.tin.array, jt = im.count * 3; ta[jt] = tin[i * 3]; ta[jt + 1] = tin[i * 3 + 1]; ta[jt + 2] = tin[i * 3 + 2]; }   // (número a número: con subarray, una vista nueva de memoria por espectador y por imagen)
      { const am = im.userData.mir.array, jm = im.count * 2; am[jm] = pz[i] ? 0 : vari[i] === 3 || vari[i] === 4 ? 0.12 : atn[i * 2]; am[jm + 1] = atn[i * 2 + 1]; }   // (el que anda mira por dónde va; el que habla, al de al lado)
      tc.setRGB(luz[i], luz[i], luz[i]); im.setColorAt(im.count, tc);
      if (pz[i] === 6) { const S = sitio.get(i); pv.set(S[0], yI[i] - spots[i][1] + S[1], S[2]); ahora[i] = 1; sombraDe.anda.push(i, pv.x, pv.y, pv.z, S[3]); pq.setFromEuler(pe.set(0, S[3], 0)); ps.setScalar(kI[i] * height / 1.5); m4.compose(pv, pq, ps); }
      else if (pz[i] && (donde[0] || donde[1] || donde[2])) { const s = spots[i], yr = s[3], fx = Math.sin(yr), fz = Math.cos(yr), rx = Math.cos(yr), rz = -Math.sin(yr), y0 = yawI[i] + (yr - yawI[i]) * Math.min(1, Math.abs(donde[2]));   // (por el eje de su fila: ver hueco)
        pv.set(s[0] + rx * donde[0] + fx * donde[1], yI[i], s[2] + rz * donde[0] + fz * donde[1]);
        if (pz[i] === 2 && Math.abs(donde[0]) > 1.2) { sph.center.set(pv.x, pv.y + 0.7, pv.z); if (!frustum.intersectsSphere(sph)) { seVa(i, t, Math.abs(donde[0])); continue; } } if (pie) { ahora[i] = 1; sombraDe.anda.push(i, pv.x, pv.y, pv.z, y0 + donde[2] * Math.PI / 2); } pq.setFromEuler(pe.set(0, y0 + donde[2] * Math.PI / 2, 0)); ps.setScalar(kI[i] * height / 1.5); m4.compose(pv, pq, ps); }
      else m4.fromArray(mats, i * 16);
      im.setMatrixAt(im.count++, m4);
    }
    if (pie) { for (const i of lista) if (pz[i] === 3) ahora[i] = 1; for (const i of porLlegar) ahora[i] = 1; if (ahora.some((v, i) => v !== sombraDe.fuera[i])) { sombraDe.fuera.set(ahora); sombraDe.vez++; } }
    for (const capa of [cerca, medio, lejos]) for (const im of capa) { im.visible = im.count > 0; if (im.count) { im.instanceMatrix.needsUpdate = true; im.userData.anim.needsUpdate = true; im.userData.eq.needsUpdate = true; im.userData.tin.needsUpdate = true; im.userData.mir.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
  };
  // (lado: la camiseta del que gana el tanto, 'rojo' o 'azul': los de su bando se levantan; len: cuánto dura, en segundos)
  // (todos: casi toda la grada en pie, en un buen tanto)
  group.cheer = (on, lado = null, len = 1.6, todos = false) => { if (resp) { resp.cheer(on, lado, len); return; } if (on) { pend = Math.max(pend || 0, len); pendTodos ||= todos; if (lado === 'rojo' || lado === 'azul') pendLado = lado; } };
  group.pasea = (tipo = 'va') => { forzado = tipo; proximo = 0; };
  // (a los que les toca, echan a andar; y dónde está ahora cada uno de los que vienen, aunque no se le vea)
  function ponLlegadas(t, camera) {
    if (!F[0]?.clips.camina) return; if (!llegadas.repartido) llegadas.reparte(t); camera.getWorldPosition(cam); llegadas.salen(t, (b) => frustum.intersectsSphere(b), cam);
    for (const i of porLlegar) { let S = sitio.get(i); if (!S) sitio.set(i, S = [0, 0, 0, 0]); const e = llegadas.va(i, t, S); if (e) pz[i] = 6; if (e === 2 && t - llegadas.llego > LLEGA) { pz[i] = 0; porLlegar.delete(i); sitio.delete(i); } }
  }
  /** Busca por dónde puede llegar la gente, a ratos, mientras se carga el partido: con el frontón ya en la escena (los rayos van contra él) */
  group.preparaLlegadas = async () => { if (!llegan) return; group.preparaRayos(); if (!raizS) return; llegadas = new Llegadas(spots, n - llegan, rayo, vaA); while (!llegadas.prepara(10)) await new Promise(r => setTimeout(r)); };
  /** (para las pruebas: cuántos faltan por llegar, cuántos vienen andando ahora, los caminos y dónde está cada uno) */
  group.llegadas = () => llegadas && { faltan: porLlegar.size, andan: [...porLlegar].filter(i => pz[i] === 6).map(i => { const S = [0, 0, 0, 0]; llegadas.va(i, tUlt, S); return [i, ...S]; }), grupos: llegadas.grupos, listo: llegadas.listo, rayo };
  group.preparaRayos = () => { let raiz = group; while (raiz.parent) raiz = raiz.parent; if (raiz !== group && raizS !== raiz) listaSolidos(raiz); };
  // (para las pruebas: cuántos celebran ahora en pie, cuántos de ellos saltando y cuántos aplauden sentados)
  let tUlt = 0; group.celebra = () => { let pie = 0, salta = 0, sent = 0; const enPie = []; for (let i = 0; i < n; i++) if (ini[i] >= 0 && tUlt < fin[i]) { if (tipo[i] === 3) sent++; else { pie++; enPie.push(i); if (tipo[i] === 1) salta++; } } return { n, pie, salta, sent, enPie }; };   // (enPie: quiénes, para mirar si caben: tools/prueba-gradas.mjs)
  // (adónde mira: la pelota —en el mundo—, cada fotograma; las cabezas la siguen con algo de retraso y sin saltos, como los botilleros)
  const _mw = new THREE.Vector3(); let miraIni = false;
  group.mira = (p, dt = 1 / 60) => { if (!p) return; group.updateMatrixWorld(); const q = group.worldToLocal(_mw.copy(p));
    if (!miraIni) { uMiraA.value.copy(q); uMiraB.value.copy(q); miraIni = true; return; }
    for (const [U, k, v] of [[uMiraA, 2.0, 7], [uMiraB, 1.0, 4.5]])   /* (más despacio: sin cabezas que saltan a la vez tras la pelota; el autor, 15 dic 2026, «sencillos balanceos») */ { const d = q.clone().sub(U.value).multiplyScalar(1 - Math.exp(-dt * k)), l = d.length(), max = v * dt; if (l > max) d.multiplyScalar(max / l); U.value.add(d); } };
  // (para las pruebas: dónde se sienta cada uno, hacia dónde mira, su tamaño, lo que adelanta la cadera de pie y por qué lado de su fila puede salir)
  group.diag = () => F && { n, spots: spots.map(s => s.slice(0, 4)), yaw: [...yawI], y: [...yI], sc: [...kI].map(k => k * height / 1.5), del: [...figs].map((f, i) => Math.max(DELANTE, (F[f].avanza || 0) * kI[i] * height / 1.5)), lados: spots.map((s, i) => libre(i, true)), puntas: spots.map((s, i) => { const [a, b] = libre(i, true); if (!a && !b) return null; const r = {}; for (const [d, ok] of [[1, a], [-1, b]]) if (ok) { const dbg = {}; r[d] = [+hueco(i, d, dbg).toFixed(2), dbg]; } return r; }).map((r, i) => r && { i, ...r }).filter(Boolean), vecinos: vecinos.map(v => v.slice(0, 4)), LARGO, plar: [3, 5.5] };
  /** Los que están de pie, para sus sombras (sombraQuieta.js): dónde tienen los pies, hacia dónde miran y lo que miden; null si aún no han llegado sus figuras */
  // (para su sombra, sombraQuieta.js. fuera: quién no está en su sitio, porque anda o se ha ido un rato; vez: cuántas veces ha cambiado eso; anda: de cada uno que anda, su número, dónde está y hacia dónde mira)
  group.sombraDe = () => pie && F ? sombraDe : null;
  group.dePie = () => pie && F ? spots.map((s, i) => ({ x: s[0], y: yI[i], z: s[2], ry: yawI[i], alto: F[figs[i]].talla * kI[i] * height / 1.5 })) : null;
  group.paseos = () => lista.map(i => ({ i, pz: pz[i], dir: pdir[i], largo: +plar[i].toFixed(2), sitio: spots[i].slice(0, 3).map(v => +v.toFixed(2)) }));   // (para las pruebas: window.__grada.pasea('va' | 'rato'))
  group.dispose = () => { resp?.dispose(); for (const capa of [cerca, medio, lejos]) if (capa) for (const im of capa) { im.geometry.dispose(); im.dispose(); } };
  return group;
}
