// Público de las gradas (El Sadar, la plaza de toros, balcones): miles de espectadores no caben como personajes 3D
// animados, así que se dibujan una vez los personajes nuevos (los de Meshy, versión ligera: con la camiseta de Osasuna,
// de blanco y rojo de San Fermín, el pastor…), quietos y celebrando, de frente y de espaldas, en una lámina; cada
// espectador es un plano que muestra uno de ellos (de espaldas cuando la cámara lo ve por detrás). Todo el público es
// una sola llamada de dibujo.
import * as THREE from 'three';
import { GlbChar, loadMeshy, MESHY_GAIT } from './glbChar.js';
import { offscreen, offscreenCanvas } from '../util/offscreen.js';
import { QUALITY } from '../util/quality.js';
import { sueltaImagen } from '../util/freeCanvas.js';

const CW = 96, CH = 144;   // proporción de cada dibujo en la lámina
// (y su tamaño de verdad según la calidad: en la media y la alta, más grande; a 96 × 144 el público de cerca se veía borroso)
const TAM = { low: [96, 144], mid: [120, 180], high: [144, 216] };
// conjuntos de público: qué personaje es cada figura
const SETS = {
  futbol: ['osasuna', 'osasuna', 'sanfermin', 'osasuna', 'pastor', 'osasuna', 'pelotari', 'osasuna_fuera'],
  toros: ['sanfermin', 'sanfermin', 'pastor', 'sanfermin', 'sanfermin', 'pastor', 'sanfermin', 'pelotari'],
  // (la afición de los partidos de pelota: chicos y chicas con el polo de su bando, colorado o azul, y pantalón oscuro,
  // para no confundirse con los pelotaris, que van de blanco. La azul es la misma figura con el polo pasado a azul:
  // crowd3d.js, camisetaAzul. Las chicas, el chico del polo con la cabeza y la coleta de chicas.js)
  // (desde el rediseño de noviembre de 2026, el chico y la chica propios de la afición, con la camiseta colorada; la
  // azul, la misma figura con la camiseta pasada a azul)
  // (y, desde el 18 de noviembre de 2026, cuatro vecinos más con su ropa de calle, del estilo de los pelotaris de siempre:
  // el de la txapela, la del pañuelo, el abuelo y la abuela. tools/pelotaris10.mjs)
  // (18 de noviembre de 2026, el autor: «elimina los antiguos espectadores y jueces. Hay que unificar todos los
  // personajes»: la afición es solo la del estilo de los pelotaris de siempre —el de la txapela, la del pañuelo, el
  // abuelo y la abuela—, con su ropa de calle. tools/pelotaris10.mjs)
  // (y cinco más el mismo día, para que la grada no sea toda txapelas: el chico de la sudadera, la chica de la coleta,
  // el de las gafas, la rubia y un niño)
  aficion: [{ meshy: 'aficion_hombre' }, { meshy: 'aficion_mujer' }, { meshy: 'aficion_abuelo' }, { meshy: 'aficion_abuela' },
    { meshy: 'aficion_joven' }, { meshy: 'aficion_chica' }, { meshy: 'aficion_gafas' }, { meshy: 'aficion_rubia' }, { meshy: 'aficion_nino' }],
  // EL PÚBLICO DE HERRI PILOTA (13 dic 2026; el autor: «Los cuerpos de los pelotaris solo los tienen los pelotaris, nadie más» y «Sí, adelante
  // con el público nuevo»): ocho vecinos diseñados enteros en Meshy, cada uno con su cuerpo, su ropa de calle y su altura de verdad
  // (investigacion/gente-fronton/LEEME.md, «Los diez tipos de cuerpo»; las mujeres, con cuerpo de mujer): una niña y un niño, una chica y un
  // chico de quince años, una mujer y un hombre de unos cincuenta, una abuela y un abuelo. Sentarse, levantarse, celebrar y aplaudir los
  // calcula crowdAnim.js sobre su esqueleto, como con los de antes; el andar, el suyo de Meshy
  // (joven: los que van en las cuadrillas con la camiseta de los pelotaris —peso, cuánto salen en ellas—; calle: cuánto salen entre
  // la gente suelta, con su ropa de siempre: también muchos jóvenes, que el autor quiere una grada de gente joven animando)
  // (y las cuadrillas, con la camiseta de su pelotari puesta —15 dic 2026; el autor: «la gente joven, las cuadrillas, van a animar a sus
  // jugadores favoritos. Por lo tanto, hay cuadrillas de chicos y de chicas con camisetas rojas y azules»—: seis jóvenes de Meshy con la camiseta
  // de juego de verdad, cami 1 la colorada y 2 la azul, que solo se sientan en las cuadrillas de su color; los de quince, con su ropa, alguno)
  aficionPilota: [['nina', 0.6, 0.6], ['nino', 0.6, 0.6], ['chica15', 0.8, 1.3], ['chico15', 0.8, 1.3], ['mujer50', 0, 1.0], ['hombre50', 0, 1.0], ['abuela', 0, 0.8], ['abuelo', 0, 0.9],
    ['joven_chico_rojo', 3.4, 0, 1], ['joven_chica_roja', 3, 0, 1], ['joven_rubia_roja', 3, 0, 1], ['joven_chico_azul', 3.4, 0, 2], ['joven_morena_azul', 3, 0, 2], ['joven_chica_azul', 3, 0, 2]]
    .map(([k, joven, calle, cami]) => ({ meshy: 'publico_' + k, joven, calle, cami })),
};
// (EL PÚBLICO DEL MÓVIL QUE YA SE CERRÓ EN UN PARTIDO —2 ene 2027; el autor, con el aviso de Safari «ha generado problemas repetidamente» y
// el último corte apuntado en «lesaka · pelota · entrada · 22 s»: «Hay que hacer todo lo posible para que el juego no se pare tantas veces»—.
// El partido aligerado de después de un corte gastaba la misma memoria que el normal —medido: 515 MB frente a 520— y el iPhone volvía a
// cerrarse al entrar. Cada figura distinta del público son unos 6,5 MB en la tarjeta gráfica —su textura, la de sus colores, la de sus
// movimientos y su fila de retratos— y otros tantos en la memoria de la página. Aquí, ocho de las catorce: la chica y el chico de quince,
// la mujer y el hombre de cincuenta, y un chico y una chica de cada cuadrilla. La misma gente en la grada, con sus colores cada uno)
const LIGEROS = new Set(['chica15', 'chico15', 'mujer50', 'hombre50', 'joven_chico_rojo', 'joven_chica_roja', 'joven_chico_azul', 'joven_chica_azul'].map(k => 'publico_' + k));
SETS.aficionPilotaLigera = SETS.aficionPilota.filter(f => LIGEROS.has(f.meshy));
/** El conjunto del público de Herri Pilota: el de siempre o, en el partido aligerado, el de ocho figuras. */
export const publicoPilota = (ligero) => (ligero ? 'aficionPilotaLigera' : 'aficionPilota');
/** El número de una figura en su conjunto, por su nombre (los cámaras de la tele: fronton.js). */
export const numFigura = (set, meshy) => (SETS[set] || []).findIndex(f => f.meshy === meshy);
/** El alto que se pide para cada retrato del fondo de la grada, si el conjunto tiene el suyo (crowd3d.js, chRetrato). */
export const altoRetrato = (set) => (set === 'aficionPilotaLigera' ? 160 : 0);
// (EN HERRI PILOTA NO SE PINTA NINGUNA CAMISETA. El autor, 15 dic 2026: «no quiero que pintes jerseys o sudaderas con el color de la camiseta.
// Que lleven la camiseta tal cual o que no lleven nada», y de los jóvenes hechos con el cuerpo de los pelotaris y la cabeza de un vecino: «eso
// elimínalo. Si tienes que generar más vecinos, genera más vecinos o duplicar». Las cuadrillas siguen juntas y animando a su pelotari, cada uno
// con su ropa —sin colorado ni azul, PAL_ARRIBA—, hasta que haya vecinos de Meshy que lleven de verdad la camiseta puesta)
const SIN_CAMISETA = new Set(['aficionPilota', 'aficionPilotaLigera']);
// (LA CABEZA DE LOS JÓVENES DE LAS CUADRILLAS, a la proporción del resto de la grada —16 dic 2026; el autor: «los aficionados de rojo tienen la
// cabeza muy pequeña y no siguen la identidad visual del resto»—. Medidos de la coronilla a la barbilla, el chico de las cuadrillas mide 6,5
// cabezas y las chicas 5,7-5,8; los demás adultos de la grada, de 5,3 a 6. Se agranda su hueso de la cabeza, con el pelo, lo justo; sus
// movimientos no tocan la escala de ningún hueso)
const CABEZA = { publico_joven_chico_rojo: 1.15, publico_joven_chico_azul: 1.15, publico_joven_chica_roja: 1.07, publico_joven_morena_azul: 1.07, publico_joven_rubia_roja: 1.07, publico_joven_chica_azul: 1.07 };
/** La cabeza de un espectador a su proporción (root: la figura ya clonada, GlbChar.root) */
export function cabezaPublico(meshy, root) { const k = CABEZA[meshy]; if (!k || !root) return; let h = null; root.traverse(o => { if (!h && o.isBone && /Head$/.test(o.name)) h = o; }); if (h) h.scale.multiplyScalar(k); }
/** ¿Se pinta la camiseta de su bando a los de las cuadrillas de este conjunto? (crowdAnim.js, aEquipo; crowd3d.js, retratos con camiseta) */
export const pintaCamiseta = (set) => !SIN_CAMISETA.has(set);
const cache = new Map();
// sentado en la grada: los muslos hacia delante y las espinillas hacia abajo, con la cadera bajada lo que mide el muslo
// (los ejes son los del personaje: se pasan al espacio de cada hueso con la pose del momento)
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _ax = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0);
function bend(root, bone, angle) {
  _qa.identity(); for (let b = bone; b && b !== root; b = b.parent) _qa.premultiply(b.quaternion);
  bone.quaternion.multiply(_qb.setFromAxisAngle(_ax.copy(_X).applyQuaternion(_qa.invert()), angle));
}
export function sitPose(root, { brazosArriba = false } = {}) {
  // huesos KayKit (upperleg.l…) o de Mixamo (los personajes nuevos: LeftUpLeg…)
  const B = {}; root.traverse(o => { if (o.isBone) B[o.name.replace(/[.:]/g, '').replace(/^mixamorig/, '')] = o; });
  const S = { l: 'Left', r: 'Right' }, up = (s) => B['upperleg' + s] || B[S[s] + 'UpLeg'], lo = (s) => B['lowerleg' + s] || B[S[s] + 'Leg'], arm = (s) => B['upperarm' + s] || B[S[s] + 'Arm'];
  root.updateMatrixWorld(true);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), thigh = up('l') && lo('l') ? up('l').getWorldPosition(a).distanceTo(lo('l').getWorldPosition(b)) : 0.2;
  for (const sd of ['l', 'r']) {
    if (up(sd)) bend(root, up(sd), -Math.PI / 2 + (sd === 'l' ? 0.06 : -0.04));
    if (lo(sd)) bend(root, lo(sd), Math.PI / 2 - 0.08);
  }
  // la cadera baja lo que mide el muslo (en el mundo, y se pasa al espacio de su padre)
  const hips = B.hips || B.Hips;
  if (hips) { hips.getWorldPosition(a); a.y -= thigh * 0.95; hips.position.copy(hips.parent.worldToLocal(a)); }
  // brazos sobre las piernas; o, celebrando el tanto sin levantarse, en alto (algo abiertos y los codos doblados)
  const fore = (s) => B['lowerarm' + s] || B[S[s] + 'ForeArm'];
  for (const sd of ['l', 'r']) if (arm(sd)) {
    if (!brazosArriba) { bend(root, arm(sd), -0.35); continue; }
    bend(root, arm(sd), -2.55); if (fore(sd)) bend(root, fore(sd), -0.45);
  }
  root.updateMatrixWorld(true);
}
// LAS CUADRILLAS (13 dic 2026; el autor: «en los partidos de pelota suele haber aficionados, grupos de gente, chicos y chicas con
// camisetas azules y grupos de chicas y chicos con camisetas rojas, apoyando a sus respectivos pelotaris, distribuidos en diferentes
// partes del frontón» y «quiero que simplemente haya grupos de jóvenes… con camisetas rojas y camisetas azules. La gente mayor… con
// prendas normales»). La grada, en trozos (de 3,6 m de ancho y tres filas en Herri Pilota); cada trozo, una cuadrilla colorada, una azul o gente suelta,
// el mismo para el público animado (crowdAnim.js) y para los retratos del resto de la grada (crowd3d.js), que así siguen la misma
// cuadrilla de una parte a otra. Cada partido, otras (nuevasCuadrillas)
let semillaC = Math.random();
export const nuevasCuadrillas = () => { semillaC = Math.random(); barajas = new Map(); };
// QUE NO HAYA DOS VECINOS IGUALES (el autor, 13 dic 2026: «Y que no haya dos vecinos iguales. Puedes cambiarles el color el pelo la
// chaqueta o los pantalones»). Cada espectador del público de Herri Pilota lleva su color de pelo, de prenda de arriba y de pantalón,
// de estas paletas: ropa de calle, sin colorado ni azul («si se lleva algo rojo o azul, que sea simplemente las camisetas»); el pelo,
// de negro a rubio y cobrizo, con canas desde los cincuenta y blanco o gris en los abuelos. Dónde está cada cosa en cada vecino, la
// imagen *-tinte.webp de tools/tinte-publico.mjs. Las combinaciones de cada vecino se barajan cada partido y se reparten sin repetir
// (tinteDe), entre el público animado (crowdAnim.js) y los retratos del resto de la grada (crowd3d.js)
const PAL_PELO = ['#1b1512', '#33231a', '#4e3424', '#6e4a2f', '#8e6a42', '#b48c55', '#7a3a1e'], PAL_CANAS = ['#5a524b', '#8a847c'], PAL_BLANCO = ['#e2ded6', '#c4bfb6', '#9d978e', '#77716a'];
const PAL_ARRIBA = ['#222224', '#424449', '#7b7c7f', '#b9b7b0', '#e6e1d3', '#cbb68f', '#a87c4e', '#5f4434', '#5c6236', '#2f4b37', '#c99d2e', '#8a6f5a', '#523a52', '#8ea88f'];
const PAL_ABAJO = ['#1d1d1f', '#3b3c40', '#6f7073', '#c3ae87', '#8b8056', '#5b4131', '#3c2c23', '#4f5535', '#d9d0bc'];
const PAL = [...PAL_PELO, ...PAL_CANAS, ...PAL_BLANCO, ...PAL_ARRIBA, ...PAL_ABAJO];
const rango = (a, n) => Array.from({ length: n }, (_, i) => a + i);
const I_PELO = rango(0, PAL_PELO.length), I_CANAS = rango(PAL_PELO.length, PAL_CANAS.length), I_BLANCO = rango(I_CANAS.at(-1) + 1, PAL_BLANCO.length);
const I_ARRIBA = rango(I_BLANCO.at(-1) + 1, PAL_ARRIBA.length), I_ABAJO = rango(I_ARRIBA.at(-1) + 1, PAL_ABAJO.length);
/** Las paletas, en una lista de colores en el espacio de trabajo (lineal), para el sombreador: uPal. */
const TINTE_PAL = (() => { const f = new Float32Array(PAL.length * 3), c = new THREE.Color(); PAL.forEach((h, i) => { c.set(h); f[i * 3] = c.r; f[i * 3 + 1] = c.g; f[i * 3 + 2] = c.b; }); return f; })();
let barajas = new Map();
/** El pelo, la prenda de arriba y el pantalón del siguiente espectador con el vecino «meshy» (números de TINTE_PAL), sin repetir. */
// (evita: los tonos de pelo —grupoPelo— que ya llevan los iguales de al lado; se busca en las próximas cartas de la baraja uno que no lo sea)
export function tinteDe(meshy, evita = null) {
  let b = barajas.get(meshy);
  if (!b?.length) {
    const pelo = /abuel/.test(meshy) ? I_BLANCO : /50/.test(meshy) ? [...I_PELO, ...I_CANAS] : I_PELO;
    b = []; for (const p of pelo) for (const a of I_ARRIBA) for (const c of I_ABAJO) b.push([p, a, c]);
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    barajas.set(meshy, b);
  }
  if (evita?.size) for (let k = b.length - 1; k >= Math.max(0, b.length - 24); k--) if (!evita.has(grupoPelo(b[k][0]))) return b.splice(k, 1)[0];
  return b.pop();
}
// (los tonos de pelo que se distinguen de un vistazo: negro, castaño oscuro, castaño claro, rubio, cobrizo; las canas y el blanco, aparte)
const GRUPO_PELO = [0, 0, 1, 1, 2, 3, 4];
const grupoPelo = (p) => (p >= 0 && p < GRUPO_PELO.length ? GRUPO_PELO[p] : 5 + (p >= PAL_PELO.length + PAL_CANAS.length));
// (los jóvenes de las dos camisetas son tres cuerpos: el chico colorado y el azul, la chica colorada y la morena azul, la rubia colorada y la chica azul)
const CUERPO = { publico_joven_chico_azul: 'publico_joven_chico_rojo', publico_joven_morena_azul: 'publico_joven_chica_roja', publico_joven_chica_azul: 'publico_joven_rubia_roja' };
/**
 * Quién se sienta en cada sitio y con qué colores, SIN DOS IGUALES JUNTOS (16 dic 2026; el autor: «que no parezcan todos iguales»).
 * Una cuadrilla de un color elige entre tres jóvenes, y dos o tres iguales acababan uno al lado del otro: de varias figuras posibles se
 * queda la que tiene a su igual más lejos (así, en una cuadrilla, se alternan), y si aun así hay uno igual a menos de R, con otro tono
 * de pelo. eqDe(i): de qué bando es el sitio i (0, 1 o 2). Devuelve las figuras, los bandos y los colores (tinteDe) de cada sitio.
 */
export function reparte(spots, set, eqDe, conTinte = true) {
  const n = spots.length, figs = new Int16Array(n), eqs = new Uint8Array(n), tin = new Float32Array(n * 3).fill(-1), cu = new Array(n), R = 2.6, C = new Map();
  const cuerpo = (f) => { const m = figure(set, f)?.meshy || f; return CUERPO[m] || m; };
  const iguales = (i, k, fn) => { const [x, y, z] = spots[i], cx = Math.floor(x / R), cz = Math.floor(z / R);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of C.get(cx + a + ',' + (cz + b)) || []) if (cu[j] === k) fn(j, Math.hypot(x - spots[j][0], y - spots[j][1], z - spots[j][2])); };
  const lejos = (i, k) => { let m = 9; iguales(i, k, (j, d) => { if (d < m) m = d; }); return m; };
  for (let i = 0; i < n; i++) {
    const eq = eqs[i] = eqDe(i); let f = eligeFigura(set, eq), d = lejos(i, cuerpo(f));
    for (let t = 0; t < 6 && d < R; t++) { const g = eligeFigura(set, eq), e = lejos(i, cuerpo(g)); if (e > d) { f = g; d = e; } }
    figs[i] = f; cu[i] = cuerpo(f);
    if (conTinte) { const ev = new Set(); iguales(i, cu[i], (j, dd) => { if (dd < R && tin[j * 3] >= 0) ev.add(grupoPelo(tin[j * 3])); }); tin.set(tinteDe(figure(set, f).meshy, ev), i * 3); }
    const key = Math.floor(spots[i][0] / R) + ',' + Math.floor(spots[i][2] / R); (C.get(key) || C.set(key, []).get(key)).push(i);
  }
  return { figs, eqs, tin };
}
// (en la tarjeta gráfica: cada parte, del color nuevo por la claridad de cada punto con respecto a la media de esa parte —uTinteL—, así
// quedan las arrugas, las sombras y los mechones; uTinte, la imagen de las partes; vTP, vTA, vTB, los tres colores del espectador.
// k: 1 para el color; LUZ_PROPIA para la luz propia, que es el mismo color multiplicado)
// (TINTE_GLSL_M, con las partes ya sabidas —m—: la figura de lejos de la grada de calle, que las lleva en cada vértice)
export const TINTE_GLSL_M = `uniform vec3 uTinteL; varying vec3 vTP; varying vec3 vTA; varying vec3 vTB;
vec3 tinteM(vec3 c, vec3 m, float k) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)) / k;
  if (vTP.r >= 0.0 && m.r > 0.004) c = mix(c, vTP * clamp(pow(l / uTinteL.x, 0.8), 0.3, 1.9) * k, m.r);
  if (vTA.r >= 0.0 && m.g > 0.004) c = mix(c, vTA * clamp(pow(l / uTinteL.y, 0.8), 0.3, 1.9) * k, m.g);
  if (vTB.r >= 0.0 && m.b > 0.004) c = mix(c, vTB * clamp(pow(l / uTinteL.z, 0.8), 0.3, 1.9) * k, m.b);
  return c;
}`;
export const TINTE_GLSL = TINTE_GLSL_M + `
uniform sampler2D uTinte;
vec3 tinteAf(vec3 c, vec2 uv, float k) { return tinteM(c, texture2D(uTinte, uv).rgb, k); }`;
// (las imágenes de las partes de cada vecino, como la textura de Meshy: sin darles la vuelta y sin pasarlas a lineal, que son
// cantidades y no colores; una vez por vecino)
const TINTE_URL = {}; for (const [p, u] of Object.entries(import.meta.glob('../assets/meshy/lod/*-tinte.webp', { eager: true, query: '?url', import: 'default' }))) TINTE_URL[p.split('/').pop().replace('-tinte.webp', '')] = u;
const tintes = new Map();
// (EN EL MÓVIL, A LA MITAD —2 ene 2027, la memoria del partido—: la imagen de las partes solo dice dónde está el pelo, la prenda y el
// pantalón; a 256 px el borde entre una parte y otra se mueve medio punto de la textura del vecino, que en la pantalla del móvil no llega
// a un punto. Eran catorce imágenes de 512 px con sus reducciones, 19 MB en la tarjeta gráfica; así son 5. La imagen original se suelta)
function tinteMovil(tx) {
  const im = tx.image, w = im?.width, h = im?.height; if (!w || w <= 256) return tx;
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.max(1, Math.round(h * 256 / w)); const g = c.getContext('2d'); if (!g) return tx;
  g.drawImage(im, 0, 0, c.width, c.height); tx.image = c; tx.needsUpdate = true; sueltaImagen(im); return tx;
}
export function cargaTinte(meshy) {
  if (!TINTE_URL[meshy]) return Promise.resolve(null);
  if (!tintes.has(meshy)) tintes.set(meshy, new THREE.TextureLoader().loadAsync(TINTE_URL[meshy]).then(tx => { tx.flipY = false; tx.colorSpace = THREE.NoColorSpace; tx.userData.shared = true; return QUALITY === 'low' ? tinteMovil(tx) : tx; }).catch(e => { console.warn('tinte del público', meshy, e); tintes.delete(meshy); return null; }));
  return tintes.get(meshy);
}
// (en el de vértices: de los números del espectador, aTinte, a sus colores; −1, sin teñir)
export const TINTE_VERT = `attribute vec3 aTinte; uniform vec3 uPal[${PAL.length}]; varying vec3 vTP; varying vec3 vTA; varying vec3 vTB;`;
export const TINTE_VERT_MAIN = `vTP = aTinte.x >= 0.0 ? uPal[int(aTinte.x + 0.5)] : vec3(-1.0); vTA = aTinte.y >= 0.0 ? uPal[int(aTinte.y + 0.5)] : vec3(-1.0); vTB = aTinte.z >= 0.0 ? uPal[int(aTinte.z + 0.5)] : vec3(-1.0);`;
export const tinteUniforms = (t) => ({ uTinte: { value: t.tex }, uTinteL: { value: new THREE.Vector3(...t.L) }, uPal: { value: TINTE_PAL } });
export const CAMI_COL = [null, '#d0302c', '#0087ea'];   // (la camiseta de juego de los pelotaris: tools/pelotari-camiseta.mjs)
const hashC = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + semillaC * 1000) * 43758.5453; return x - Math.floor(x); };
/** De qué cuadrilla es el sitio [x, y, z]: 0 ninguna, 1 colorada, 2 azul (parte: cuántos trozos son de cuadrilla). */
// (ancho: el lado del trozo en metros; alto: cuántos metros de grada sube —unas tres filas—. Las de Herri Pilota, grupos grandes de
// quince o veinte, que se vean de lejos: trozos de 3,6 m y tres filas. El autor, 13 dic: «Y más grupos de gente jóvenes, chicos y
// chicas, pero grupos. Con camisetas azules y camisetas rojas»: algo más de la mitad de la grada, en trozos de 3,2 m; y luego: «En vecinos
// necesito muchos más jóvenes, mucho más cuadrillas de jóvenes animando al pelotari»: tres cuartos de la grada)
export const cuadrillaDe = (s, parte = 0.34, ancho = 2.4, alto = 0.95) => { const r = hashC(Math.floor(s[0] / ancho), Math.floor(s[2] / ancho), Math.floor(s[1] / alto)); return r < parte / 2 ? 1 : r < parte ? 2 : 0; };
export const CUADRILLA_PILOTA = [0.75, 3.2, 1.4];
/** Los jóvenes de un conjunto (los que llevan la camiseta en las cuadrillas), por su número. */
export const jovenes = (set) => (SETS[set] || []).map((f, i) => (typeof f === 'object' && f.joven ? i : -1)).filter(i => i >= 0);
const sorteo = (L, peso) => { let t = 0; for (const i of L) t += peso(i); let r = Math.random() * t; for (const i of L) { r -= peso(i); if (r <= 0) return i; } return L[L.length - 1]; };
/** Quién se sienta: con camiseta (eq 1 o 2), uno de los jóvenes; si no, cualquiera, más los mayores (en los conjuntos sin jóvenes, al azar). */
function eligeFigura(set, eq = 0) {
  const L = SETS[set] || SETS.futbol, J = jovenes(set);
  if (!J.length) return Math.floor(Math.random() * L.length);
  return eq ? sorteo(J, i => (L[i].cami && L[i].cami !== eq ? 0 : L[i].joven)) : sorteo(L.map((_, i) => i), i => L[i].calle ?? 1);   // (cami: solo en las cuadrillas de su color)
}
/** El número de la figura en los retratos (crowd3d.js, bakeSet): tras las del conjunto, cada joven con la colorada y con la azul. */
export const indiceCamiseta = (set, f, eq) => { if (!pintaCamiseta(set)) return f; const J = jovenes(set), k = J.indexOf(f); return eq && k >= 0 ? nFigs(set) + k * 2 + eq - 1 : f; };
// (la camiseta de juego en la tarjeta gráfica, la misma para el público animado y para sus retratos: la base del color de su bando,
// el camuflaje del mismo color más oscuro del pecho a la raya, la raya dorada a la altura de las axilas y las mangas lisas; la tela,
// con las arrugas y las sombras de la prenda de debajo. vRest: el punto en la malla de reposo; uRopa*: de tools/ropa-publico.mjs)
export const CAMI_GLSL = `varying vec3 vRest; uniform float uRopaRef, uRopaY0, uRopaH, uRopaRaya, uRopaX, uBrazoRef; uniform vec3 uPiel, uHomL, uCodL, uHomR, uCodR;
// (el brazo desnudo bajo la manga corta: la piel de sus manos, con la luz y el volumen de lo que había debajo. El borde de la manga,
// recto, en cada punto: a qué altura del brazo está, del hombro —0— al codo —1—, en la malla de reposo; la manga, hasta 0,46)
vec3 pielAf(float sombra) { return uPiel * clamp(0.6 + 0.4 * sombra / uBrazoRef, 0.72, 1.12) * 0.95; }
float pielK(float y) { if (y < 0.02) return 0.0; bool izq = vRest.x * uHomL.x > 0.0; vec3 A = izq ? uHomL : uHomR, d = (izq ? uCodL : uCodR) - A;
  float t = dot(vRest - A, d) / dot(d, d), w = max(fwidth(t), 1e-4); return smoothstep(0.02, 0.15, y) * smoothstep(0.46 - w, 0.46 + w, t); }
float afHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float afRuido(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(afHash(i), afHash(i + vec2(1.0, 0.0)), f.x), mix(afHash(i + vec2(0.0, 1.0)), afHash(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 camisetaAf(vec3 eq, float sombra) {
  float m = 1.6 / uRopaH, yN = (vRest.y - uRopaY0) / uRopaH;   // (en metros, para una persona de 1,6 m)
  vec2 p = vec2(vRest.x, vRest.y) * m; float atras = step(vRest.z, 0.0);
  vec2 q = p * vec2(14.0, 62.0) + vec2(0.0, 7.31 * atras);
  float camo = 0.6 * afRuido(q) + 0.28 * afRuido(q * 2.1 + 7.1) + 0.12 * afRuido(q * 4.3 + 3.7);
  float tronco = 1.0 - smoothstep(0.85, 0.95, abs(vRest.x) / uRopaX);
  float d = (yN - uRopaRaya) * 1.6, fw = max(fwidth(d), 1e-5);
  float raya = (1.0 - smoothstep(0.0075 - 0.7 * fw, 0.0075 + 0.7 * fw, abs(d))) * tronco;
  float sobre = smoothstep(0.0095, 0.0125, d) * tronco;
  bool rojo = eq.r > eq.b;
  vec3 pts = eq * (rojo ? vec3(0.706, 0.54, 0.6) : vec3(1.0, 0.315, 0.57));
  vec3 c = mix(eq, pts, smoothstep(0.43, 0.51, camo) * 0.29 * sobre);
  c = mix(c, vec3(0.565, 0.223, 0.0368), raya);
  return c * clamp(sombra / uRopaRef, 0.55, 1.35) * 0.9;
}`;
export const camiUniforms = (ropa) => ({ uRopaRef: { value: ropa.ref }, uRopaY0: { value: ropa.y0 }, uRopaH: { value: ropa.h }, uRopaRaya: { value: ropa.raya }, uRopaX: { value: ropa.x }, uPiel: { value: ropa.piel || [0.85, 0.42, 0.27] }, uBrazoRef: { value: ropa.bRef || 0.15 },
  ...Object.fromEntries(['uHomL', 'uCodL', 'uHomR', 'uCodR'].map((k, i) => [k, { value: new THREE.Vector3(...(ropa.brazos?.slice(i * 3, i * 3 + 3) || [i < 2 ? 1 : -1, 9, 0])) }])) });
/** Cuántas figuras distintas tiene un conjunto de público. */
export const nFigs = (set) => (SETS[set] || SETS.futbol).length;
/** Personaje (Meshy) de la figura i de un conjunto de público: { meshy, chica?, camiseta? }. */
export const figure = (set, i) => { const outs = SETS[set] || SETS.futbol, o = outs[i % outs.length]; return typeof o === 'string' ? { meshy: o } : o; };

/** Lámina de público: { tex, cols, rows } con N personajes quietos (fila de arriba) y celebrando (abajo). */
function crowdAtlas(set = 'futbol', sit = false) {
  const [cw, ch] = TAM[QUALITY] || TAM.high, key = set + (sit ? ':sit' : '') + ':' + cw;
  if (cache.has(key)) return cache.get(key);
  const p = (async () => {
    const N = nFigs(set), cols = N, rows = 4;   // de frente (quieto, celebrando) y de espaldas (quieto, celebrando)
    const atlas = document.createElement('canvas'); atlas.width = cw * cols; atlas.height = ch * rows;
    const g = atlas.getContext('2d');
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff6e8', '#5a5060', 2.2));
    const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(1.5, 3, 4); scene.add(sun);
    const cam = new THREE.PerspectiveCamera(24, cw / ch, 0.1, 30); cam.position.set(0, 0.95, 5.2); cam.lookAt(0, 0.78, 0);
    for (let i = 0; i < N; i++) {
      const gl = await loadMeshy(figure(set, i).meshy, true);
      for (let r = 0; r < rows; r++) {
        const c = new GlbChar(gl, MESHY_GAIT), cheer = r % 2 === 1; cabezaPublico(figure(set, i).meshy, c.root);
        c.root.scale.setScalar(gl.userData.fit || 1);
        // filas 0 y 2: quieto (sentado en la grada) mirando al campo; filas 1 y 3: celebrando (brazos arriba); las dos
        // de abajo, de espaldas (las que se ven desde detrás de la grada)
        if (cheer) c.playOnce?.('Celebrate', 1); c.update(cheer ? 0.45 : 0.3);
        if (!cheer && sit) sitPose(c.root);
        c.root.rotation.y = (i % 3 - 1) * 0.12 + (r >= 2 ? Math.PI : 0);
        scene.add(c.root);
        const R = offscreen(cw, ch, THREE.NeutralToneMapping); R.setClearColor(0x000000, 0); R.clear(); R.render(scene, cam);
        g.drawImage(offscreenCanvas(), i * cw, r * ch);
        scene.remove(c.root); c.dispose();
      }
    }
    const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { tex, cols, rows, n: N };
  })();
  cache.set(key, p); return p;
}

/**
 * Malla de público: un plano por espectador, orientado hacia `ry`. spots = [[x, y, z, ry], …] (y = pies).
 * Devuelve el InstancedMesh (vacío hasta que la lámina esté lista) con .cheer(on) para que celebren y
 * .tick(t, ánimo, zFoco) para que salten y saluden con la mano (más cuanto más cerca de zFoco, p. ej. los toros).
 */
export function crowdMesh(spots, set = 'futbol', height = 1.45, figs = null, sit = false, { lamina = true } = {}) {
  const geo = new THREE.PlaneGeometry(height * CW / CH, height); geo.translate(0, height / 2, 0);
  const cell = new Float32Array(spots.length * 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, side: THREE.DoubleSide });
  const anim = new Float32Array(spots.length * 3);   // salto (alto), fase y si saluda (agitando la mano)
  const tint = new Float32Array(spots.length * 3);
  for (let i = 0; i < spots.length; i++) { const k = 0.78 + Math.random() * 0.27, w = (Math.random() - 0.5) * 0.08; tint[i * 3] = k * (1 + w); tint[i * 3 + 1] = k; tint[i * 3 + 2] = k * (1 - w); }
  const U = { uCols: { value: 1 }, uRows: { value: 2 }, uCheer: { value: 0 }, uTime: { value: 0 }, uExcite: { value: 0 }, uFocus: { value: 0 }, uWave: { value: -99 } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    // el ánimo crece cerca del foco; quien salta sube y baja, quien saluda alterna los brazos arriba y abajo
    // por detrás (la lámina vista desde atrás) se dibuja la misma figura de espaldas, dos filas más abajo
    // (cada espectador con su tono: unos más a la sombra o con ropa más oscura, otros más claros; antes eran copias)
    sh.fragmentShader = 'uniform float uRows;\nvarying vec3 vTint;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#ifdef USE_MAP\n  vec2 cuv = vMapUv; if (!gl_FrontFacing) cuv.y -= 2.0 / uRows;\n  diffuseColor *= texture2D(map, cuv);\n#endif\n  diffuseColor.rgb *= vTint;');
    sh.vertexShader = 'attribute vec2 aCell;\nattribute vec3 aAnim;\nattribute vec3 aTint;\nvarying vec3 vTint;\nuniform float uCols, uRows, uCheer, uTime, uExcite, uFocus, uWave;\n' + sh.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n  vTint = aTint;\n  float ex = uExcite * (0.35 + 0.65 * exp(-abs(instanceMatrix[3].z - uFocus) / 14.0));\n  float wv = aAnim.z * step(0.15, ex) * step(0.0, sin(uTime * 7.0 + aAnim.y));\n  float ola = uWave > -50.0 ? exp(-pow(mod(atan(instanceMatrix[3].z, instanceMatrix[3].x) - uWave + 9.42478, 6.28318) - 3.14159, 2.0) / 0.05) : 0.0;\n  wv = max(wv, step(0.3, ola));\n#ifdef USE_MAP\n  float row = max(mod(aCell.y + uCheer, 2.0), wv);\n  vMapUv = vec2((uv.x + aCell.x) / uCols, (uv.y + (uRows - 1.0 - row)) / uRows);\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.y += aAnim.x * ex * abs(sin(uTime * 5.5 + aAnim.y)) + ola * 0.5;');
  };
  mat.customProgramCacheKey = () => 'crowdSprite';
  const im = new THREE.InstancedMesh(geo, mat, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  spots.forEach(([x, y, z, ry], i) => {
    const k = 0.9 + Math.random() * 0.2;
    im.setMatrixAt(i, m.compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry + (Math.random() - 0.5) * 0.3, 0)), s.set(k, k, k)));
    cell[i * 2] = Math.floor(Math.random() * 12); cell[i * 2 + 1] = Math.random() < 0.15 ? 1 : 0;   // algunos ya celebran
    const r = Math.random(); anim[i * 3] = r < 0.3 ? 0.18 + Math.random() * 0.14 : 0; anim[i * 3 + 1] = Math.random() * 6.3; anim[i * 3 + 2] = r > 0.55 ? 1 : 0;
  });
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2));
  geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(anim, 3));
  geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3));
  im.visible = false; im.frustumCulled = false;
  // (sin lámina, lamina false: el público que va todo en 3D, crowd3d all3d, solo usa sus datos; dibujar la lámina eran 16
  // retratos y sus texturas subidas a la tarjeta al empezar el partido, sin enseñarse nunca)
  if (lamina) crowdAtlas(set, sit).then(A => { mat.map = A.tex; U.uCols.value = A.cols; U.uRows.value = A.rows; mat.needsUpdate = true; im.visible = true; for (let i = 0; i < spots.length; i++) cell[i * 2] = figs ? figs[i] % A.n : Math.floor(Math.random() * A.n); geo.attributes.aCell.needsUpdate = true; })
    .catch(err => console.warn('público', err));
  im.cheer = (on) => { U.uCheer.value = on ? 1 : 0; };
  im.tick = (t, excite = 1, focus = 0, wave = -99) => { U.uTime.value = t; U.uExcite.value = excite; U.uFocus.value = focus; U.uWave.value = wave; };
  return im;
}
