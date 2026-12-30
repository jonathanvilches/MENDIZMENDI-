// Lo que llevan encima todas las superficies de un frontón, sin pintarlas una a una: la sombra suave de sus uniones
// (oclusion.js) y el grano de la materia —la pintura que no es pareja, el cemento con su polvo, el revoco con sus aguas—.
// Las que tienen su dibujo (la pared izquierda, el suelo, las fachadas) solo cogen el grano fino, el que se ve de cerca; las
// que eran de un color liso (las paredes de al lado y del fondo, los petos, el llano de alrededor), también las manchas
// grandes. El grano va por metros, según dónde está cada punto y hacia dónde mira, así que no depende de cómo se cortó
// cada pieza y no hay costuras entre dos que se tocan. Una textura pequeña para todo el juego.
// El mismo grano hace tres cosas, para que vayan a una: el color, que no es parejo; el relieve, con el que la luz se quiebra
// (solo en lo que no trae ya el suyo: relieve.js); y el brillo, más pulido donde la mancha es clara y más mate en los poros
// (29 dic 2026, el autor: «añadir más texturas y realismo a los frontones y a lo que lo rodea»).
import { calculaOclusion, cuentaOclusion, SombraSol, FUERA } from './oclusion.js';
import { ruido, textura } from './relieve.js';

const MANCHAS = 8.6, FINO = 2.3;   // (metros que cubre el grano: el de las manchas y el fino)
let GRANO = null;
/** El grano: en rojo, las manchas grandes; en verde, el fino con sus poros; en azul y en alfa, hacia dónde se inclina el fino. Se hace una vez y vale para todos los frontones */
function grano(T) {
  if (GRANO) return GRANO;
  const N = 256, manchas = ruido(N, N, 3, 5, 41), fino = ruido(N, N, 40, 3, 67), px = new Uint8Array(N * N * 4).fill(255);
  // (cada ruido, estirado a todo el margen: la media, en 128, para que ningún color se aclare ni se oscurezca)
  const lleno = (R) => { let m = 0; for (const v of R) m += v; m /= R.length; let d = 0; for (const v of R) d += (v - m) ** 2; d = Math.sqrt(d / R.length); return (v) => Math.max(0, Math.min(255, 128 + (v - m) / d * 46)); };
  const A = lleno(manchas), B = lleno(fino);
  for (let i = 0; i < N * N; i++) { px[i * 4] = A(manchas[i]); px[i * 4 + 1] = B(fino[i]); }
  const alto = (x, y) => px[(((y + N) % N) * N + (x + N) % N) * 4 + 1] / 255;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (alto(x + 1, y) - alto(x - 1, y)) * 1.6, dy = (alto(x, y + 1) - alto(x, y - 1)) * 1.6, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4; px[i + 2] = Math.round((0.5 - dx / l * 0.5) * 255); px[i + 3] = Math.round((0.5 - dy / l * 0.5) * 255); }
  return (GRANO = textura(T, px, N, N));
}

/** ¿Se trata? A lo que se ilumina; a los focos, los lucernarios y las pantallas, no */
const seTrata = (m) => !!m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && m.toneMapped !== false
  && !(m.emissive && !m.emissiveMap && Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * (m.emissiveIntensity ?? 1) > 0.8);
/** Cuánto grano: [manchas, fino, relieve]. Nada en el metal y lo transparente; poco en lo pulido, y en lo delgado
 *  —pilares, vigas, marcos, barandillas—, que es hierro o madera pintados y no un revoco */
function cuanto(m, delgado) {
  if (m.transparent || m.alphaTest > 0 || (m.metalness ?? 0) > 0.25) return [0, 0, 0];
  const mate = Math.max(0, Math.min(1, ((m.roughness ?? 1) - 0.35) / 0.45));
  if (delgado) return m.map ? [0, 0.06 * mate, 0.1 * mate] : [0.10 * mate, 0.07 * mate, 0.12 * mate];
  return m.map ? [0, 0.10 * mate, 0.34 * mate] : [0.20 * mate, 0.13 * mate, 0.48 * mate];
}

const VERT = `#include <project_vertex>
{ vec4 qS = vec4(transformed, 1.0); vec3 nS = objectNormal;
#ifdef USE_INSTANCING
  qS = instanceMatrix * qS; nS = mat3(instanceMatrix) * nS;
#endif
  qS = modelMatrix * qS; nS = normalize(mat3(modelMatrix) * nS);
#ifdef DOUBLE_SIDED
  nS *= sign(dot(nS, cameraPosition - qS.xyz) + 1e-5);
#endif
  vSitio = (uSitio * vec4(qS.xyz + nS * uCelda, 1.0)).xyz; vHacia = mat3(uSitio) * nS; }`;
// (el relieve y el brillo, antes de contar la luz. A lo lejos el grano se promedia solo y no chispea. GIRO: el grano va girado 37°; derecho, sus filas iban con las de la pared y parecían ladrillos; y donde la mancha es clara asoma más, que si no se le veía repetirse)
const FRAG_N = `#include <normal_fragment_maps>
#ifdef CON_GRANO
  vec3 qH = abs(vHacia); float qA = step(max(qH.x, qH.z), qH.y), qL = (1.0 - qA) * step(qH.z, qH.x);
  vec2 qP = mix(mix(vSitio.xy, vSitio.zy, qL), vSitio.xz, qA); qP = GIRO * qP; vec4 qG = texture2D(uGrano, qP * ${(1 / FINO).toFixed(4)}); float qM = 0.5;
  #ifdef CON_MANCHAS
  qM = texture2D(uGrano, qP * ${(1 / MANCHAS).toFixed(4)}).r;
  #endif
  #ifndef USE_NORMALMAP
  { vec2 q = ((qG.ba * 2.0 - 1.0) * uGranoK.z * (0.25 + 1.5 * qM)) * GIRO; vec3 qN = mix(mix(vec3(q, 0.0), vec3(0.0, q.y, q.x), qL), vec3(q.x, 0.0, q.y), qA); normal = normalize(normal + mat3(viewMatrix) * (qN * mat3(uSitio))); }
  #endif
  #if defined(STANDARD) && !defined(USE_ROUGHNESSMAP)
  roughnessFactor = clamp(roughnessFactor * (1.0 - (qG.g - 0.5) * 0.35), 0.04, 1.0);
  #endif
#endif`;
const FRAG = `#include <aomap_fragment>
{ vec4 qO = texture(uOcl, vSitio * uCaja); float tapa = mix(1.0, qO.r, uOclK), sol = mix(1.0, tapa, uOclSol);
#ifdef CON_SOL
  float claro = mix(1.0, qO.g, uSolK); sol *= claro; reflectedLight.directSpecular *= claro;
#endif
#ifdef CON_GRANO
  float gr = 1.0 + (qG.g - 0.5) * uGranoK.y;
#ifdef CON_MANCHAS
  gr *= 1.0 + (qM - 0.5) * uGranoK.x;
#endif
  tapa *= gr; sol *= gr;
#endif
  reflectedLight.indirectDiffuse *= tapa; reflectedLight.indirectSpecular *= tapa; totalEmissiveRadiance *= tapa;
  reflectedLight.directDiffuse *= sol; reflectedLight.directSpecular *= tapa; }`;
const TRATADO = new WeakMap();   // (material → { suyos: sus uniformes, sh: el sombreador ya hecho }; en userData no: al copiar el material se copiarían las texturas)
/** Trata un material, después de sus propios retoques de sombreador, que se respetan. Otra vez —el mismo, en otra cancha—, solo cambia los uniformes */
function trata(T, m, U, delgado) {
  const ya = TRATADO.get(m); if (ya) { Object.assign(ya.suyos, U); if (ya.sh) Object.assign(ya.sh.uniforms, U); return; }
  const [k1, k2, k3] = cuanto(m, delgado), suyos = { ...U, uGranoK: { value: new T.Vector3(k1, k2, k3) } }, e = { suyos, sh: null }, antes = m.onBeforeCompile, clave = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  const def = (U.uSolK ? '#define CON_SOL\n' : '') + (k2 ? '#define CON_GRANO\n' : '') + (k1 ? '#define CON_MANCHAS\n' : ''); TRATADO.set(m, e);
  m.onBeforeCompile = function (sh, r) { antes?.call(this, sh, r); e.sh = sh; Object.assign(sh.uniforms, suyos);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying highp vec3 vSitio; varying vec3 vHacia; uniform highp mat4 uSitio; uniform float uCelda;').replace('#include <project_vertex>', VERT);
    sh.fragmentShader = def + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying highp vec3 vSitio; varying vec3 vHacia; uniform mediump sampler3D uOcl; uniform sampler2D uGrano; uniform highp mat4 uSitio; uniform vec3 uCaja, uGranoK; uniform float uOclK, uOclSol, uSolK; const mat2 GIRO = mat2(0.8, 0.6, -0.6, 0.8);').replace('#include <normal_fragment_maps>', FRAG_N).replace('#include <aomap_fragment>', FRAG); };
  m.customProgramCacheKey = function () { return (clave ? clave.call(this) : '') + '|sup' + (U.uSolK ? 's' : '') + (k1 ? 2 : k2 ? 1 : 0); };
  m.needsUpdate = true;
}

/** Trata una cancha entera, ya montada (con sus casas y su llano): calcula la sombra de sus uniones y se la pone, con el
 *  grano, a todo lo suyo. Se puede repetir si cambia lo que la rodea (la plaza del pueblo, que se arma al empezar el
 *  partido). sol: cuánto quita también de la luz directa (más si no hay sombras del sol en vivo, en el móvil).
 *  conSol: con la sombra del sol en la misma textura (oclusion.js, SombraSol; el móvil, al aire libre).
 *  aTrozos: la cancha se está viendo mientras se monta («Tu frontón»): sale ya, sin esa sombra, que se va calculando a ratos —avanzaSuperficies— y al acabar aparece poco a poco. */
export function trataSuperficies(T, court, { sol = 0.55, conSol = false, aTrozos = false } = {}) {
  const g = court.group, E = court.extent, cubierto = !!(court.hall || court.labrit), M = cubierto ? 1.5 : 16;
  const alto = cubierto ? Math.min(22, (court.hallH || 14) + 2) : 13;
  g.updateMatrixWorld(true);
  const caja = { x0: E.x0 - M, x1: E.x1 + M, z0: E.z0 - M, z1: E.z1 + M, y0: -0.8, y1: alto, celda: cubierto ? 0.5 : 0.6, conSol: conSol && !cubierto }, va = aTrozos ? cuentaOclusion(T, g, caja) : null, r = va ? nada(T, caja) : calculaOclusion(T, g, caja);
  court.oclusionVa = va ? { va, sol } : null; ponRejilla(T, court, r, sol, conSol);
  const U = court.superficie; U.uOclK.value = va ? 0 : 1;
  const ya = new Map(), t = new T.Vector3(); g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || FUERA.test(o.name || '')) return;
    // (lo delgado: lo que, en dos de sus tres medidas, no llega a 60 cm. Un material es delgado si lo es todo lo que lo lleva)
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(t).multiply(o.scale); const grueso = [Math.abs(t.x), Math.abs(t.y), Math.abs(t.z)].sort((a, b) => a - b)[1];
    for (const m of [].concat(o.material)) if (seTrata(m)) ya.set(m, Math.max(ya.get(m) || 0, grueso)); });
  for (const [m, grueso] of ya) trata(T, m, U, grueso < 0.6);
  r.materiales = ya.size; return r;
}

/** La rejilla de la sombra, a todo lo de la cancha. uSitio: del mundo a los metros de la cancha, desde la esquina de la caja; uCaja: de esos metros a la textura */
function ponRejilla(T, court, r, sol, conSol) {
  const g = court.group; court.oclusion?.tex.dispose(); court.oclusion = r; court.sombraSol = r.rejilla ? new SombraSol(r) : null;
  const sitio = new T.Matrix4().makeTranslation(-r.ox, -r.oy, -r.oz).multiply(new T.Matrix4().copy(g.matrixWorld).invert());
  const U = court.superficie || (court.superficie = { uOcl: { value: null }, uGrano: { value: grano(T) }, uSitio: { value: null }, uCaja: { value: new T.Vector3() }, uCelda: { value: 0 }, uOclK: { value: 1 }, uOclSol: { value: sol }, ...(conSol ? { uSolK: { value: 0 } } : null) });
  U.uOcl.value = r.tex; U.uSitio.value = sitio; U.uCaja.value.set(1 / (r.NX * r.celda), 1 / (r.NY * r.celda), 1 / (r.NZ * r.celda)); U.uCelda.value = r.celda; U.uOclSol.value = sol;
}
/** Una rejilla sin sombra ninguna, mientras se calcula la buena */
function nada(T, { x0, y0, z0, celda, conSol }) {
  const tex = new T.Data3DTexture(new Uint8Array(conSol ? [255, 255] : [255]), 1, 1, 1); tex.format = conSol ? T.RGFormat : T.RedFormat; tex.type = T.UnsignedByteType; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return { tex, celda, NX: 1, NY: 1, NZ: 1, ox: x0, oy: y0, oz: z0, rejilla: null };
}
/** Sigue con la sombra que quedó a medias (aTrozos), como mucho ms milisegundos; y, ya hecha, la va dejando salir. Con ms = Infinity, la acaba de una vez */
export function avanzaSuperficies(T, court, ms, dt = 0) {
  const O = court.oclusionVa, U = court.superficie; if (!U) return;
  if (O) { const fin = performance.now() + ms; let p; do p = O.va.next(); while (!p.done && performance.now() < fin); if (!p.done) return; court.oclusionVa = null; ponRejilla(T, court, p.value, O.sol, !!U.uSolK); }
  if (U.uOclK.value < 1) U.uOclK.value = ms === Infinity ? 1 : Math.min(1, U.uOclK.value + dt / 0.5);
}
