// Personajes GLB del sistema de personajes 3D (tools/chars genera los .glb con Blender).
// Carga con GLTFLoader, clona con SkeletonUtils, elige Idle/Walk/Run según la velocidad,
// gestiona la cara por visibilidad de mallas (boca, cejas, párpados, manos), el parpadeo,
// la mirada (offset de la textura del ojo) y muelles en los huesos Hair_* y Scarf_*.
import { fillMaterial, sharpMap } from '../engine/charLight.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { loadGLB } from '../util/glb.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { parpadosLuego } from './parpados.js';
import { hdTable } from '../web/hd.js';
import { loadChica } from './chicas.js';   // (solo se usa al cargar un avatar: chicas.js importa de aquí, y al arrancar no se llama)
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';   // modelos de Meshy comprimidos
import { PROPIOS, pelotaMoves, poseArmado, carreraNatural, PRE_GOLPE, GOLPE_T, alisaClip, sigueSuelto } from './pelotaMoves.js';
import { ponDedos, Dedos } from './dedos.js';
import { centrosHombro, pielCentros } from './pielCentros.js';   // (el cuerpo nuevo: la piel del hombro)
import { preparaGiros, mueveGiros } from './girosCuerpo.js';
import { espaldaEnV, espaldaMusculos, pantalonLiso } from './espaldaCuerpo.js';   // (y sus clavículas y huesos de giro)
import { arrugasAxila, pielArrugas } from './arrugasAxila.js';   // (y las arrugas de la camiseta en las axilas)
import { camisetaReal } from './camisetaReal.js';   // (y su camiseta, dibujada píxel a píxel)
import { topesBaja, BAJA, devuelvePie } from './bajaCorre.js';   // (hasta dónde baja la cadera para un golpe, según lo que corre; y qué hace cada pie)
import { duraVuelta, parteVuelta, vueltaMano, topeMano, ARCO } from './manoVuelve.js';   // (la mano, de la pelota a su golpe, por un arco)
// (QUÉ PUNTOS DEL CUERPO NUEVO SON ZAPATILLA —27 dic 2026, «Crea tu pelotari»; el autor, al ver la primera prueba: «Las zapatillas no cogen bien. Lo que es
// solo zapatillas»—. El color tiene que coger la zapatilla entera y nada del pantalón, que cae sobre ella y es de la misma pieza y del mismo blanco. Probado y
// descartado, viéndolo en pantalla: por lo que pesan los huesos del pie —el bajo del pantalón se mueve con el pie: teñía un palmo de pantalón—; por una altura
// fija —dejaba blanca la lengüeta y los cordones—; por piezas sueltas de la malla —pantalón y zapatilla son una sola— y por pliegues entre caras vecinas —la
// malla es tan fina que no hay ninguno marcado—.
// Lo que sí separa es EL BORDE DEL BAJO DEL PANTALÓN: donde la tela acaba, se dobla hacia dentro y queda una tira de caras que miran al suelo. Se busca esa
// tira —las caras que miran abajo, entre el cuarto de la altura del pie y algo por encima del tobillo, y lo que encierran: lo que no se alcanza bajando desde
// la pierna sin cruzarlas— y se apunta su altura todo alrededor del tobillo, en 48 rumbos. Donde la tela descansa lisa sobre la zapatilla no hay tira, y lo que
// sale es una arruga de más arriba o el canto de la suela: el bajo sube poco a poco del talón al empeine, así que se recorre desde el talón, por los dos lados,
// y lo que da un salto no es el bajo; vale lo de los rumbos de al lado. (Hasta el 28 dic se comparaba cada rumbo con la mediana de sus seis vecinos, que solo
// quita las medidas sueltas: en el pie derecho había cuatro seguidas de una arruga y el color subía en pico por el pantalón; el autor, con la foto: «No está
// bien».) Por debajo de esa línea, zapatilla; por encima, pantalón.
// El dato, _zapa, en los puntos del pie: x, cuánto quedan por debajo de la línea —positivo, zapatilla—, en las unidades del modelo; -1 en lo demás; y, lo
// mismo con el canto de la suela, en proporción —0, el suelo; 1, donde acaba la suela, que es más alta en el talón y en la puntera (ZAPA.canto: a cada distancia
// del tobillo hacia delante, en alturas del pie, medida en la textura, donde es azulada)—. Con él, el sombreador de la camiseta tiñe las zapatillas —camisetaReal.js, mzZapaTinte—. Una vez por modelo, al cargarlo; los 46 llevan el mismo cuerpo)
const ZAPA = { pie: 0.5, zona: 0.36, arriba: 0.235, banda: [0.25, 0.11], suela: 0.09, abajo: -0.1, rumbos: 48, sube: 0.05, tope: 0.15, margen: 0.012, minimo: 16, canto: [[-0.62, 0.4], [-0.37, 0.36], [-0.12, 0.33], [0.25, 0.3], [0.37, 0.25], [0.49, 0.215], [1.23, 0.215], [1.36, 0.25], [1.48, 0.36], [1.6, 0.4]] };
const cantoSuela = (d) => { const C = ZAPA.canto; if (d <= C[0][0]) return C[0][1]; for (let i = 1; i < C.length; i++) if (d <= C[i][0]) return C[i - 1][1] + (C[i][1] - C[i - 1][1]) * (d - C[i - 1][0]) / (C[i][0] - C[i - 1][0]); return C[C.length - 1][1]; };
function zapaDato(o) { const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index; if (g.attributes._zapa || !P || !SI || !SW || !I || !o.skeleton) return;
  const N = P.count, a = new Float32Array(N * 2).fill(-1); g.setAttribute('_zapa', new THREE.BufferAttribute(a, 2));
  try {
    // (la altura del pie: de la suela a lo más alto que mueven sus huesos)
    const pie = o.skeleton.bones.map(b => /Foot|ToeBase/.test(b.name)), ys = [];
    for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < 4; k++) if (pie[SI.getComponent(i, k)]) s += SW.getComponent(i, k); if (s > ZAPA.pie) ys.push(P.getY(i)); }
    if (ys.length < 200) return; ys.sort((x, y) => x - y);
    const y0 = ys[0], y1 = ys[Math.floor(ys.length * 0.999)], H = y1 - y0, yZona = y1 + ZAPA.zona * H, yArriba = y1 + ZAPA.arriba * H, yB0 = y0 + ZAPA.banda[0] * H, yB1 = y1 + ZAPA.banda[1] * H;
    // (las caras de la zona, con sus puntos soldados por posición: la malla viene partida por las costuras de la textura)
    const tri = []; for (let t = 0; t < I.count; t += 3) { const p = I.getX(t), q = I.getX(t + 1), r = I.getX(t + 2); if (P.getY(p) < yZona && P.getY(q) < yZona && P.getY(r) < yZona) tri.push(p, q, r); }
    const nT = tri.length / 3, sold = new Map(), w = new Int32Array(N).fill(-1), X = [], Y = [], Z = [];
    for (const v of tri) if (w[v] < 0) { const x = P.getX(v), y = P.getY(v), z = P.getZ(v), k = Math.round(x * 20000) + ',' + Math.round(y * 20000) + ',' + Math.round(z * 20000); let q = sold.get(k); if (q == null) { q = X.length; sold.set(k, q); X.push(x); Y.push(y); Z.push(z); } w[v] = q; }
    // (de cada cara: hacia dónde mira en vertical, su centro y sus vecinas)
    const ny = new Float32Array(nT), cx = new Float32Array(nT), cy = new Float32Array(nT), cz = new Float32Array(nT), ar = new Map(), vec = Array.from({ length: nT }, () => []);
    for (let f = 0; f < nT; f++) { const p = w[tri[f * 3]], q = w[tri[f * 3 + 1]], r = w[tri[f * 3 + 2]], ux = X[q] - X[p], uy = Y[q] - Y[p], uz = Z[q] - Z[p], vx = X[r] - X[p], vy = Y[r] - Y[p], vz = Z[r] - Z[p];
      const nx = uy * vz - uz * vy, n2 = uz * vx - ux * vz, nz = ux * vy - uy * vx; ny[f] = n2 / (Math.hypot(nx, n2, nz) || 1); cx[f] = (X[p] + X[q] + X[r]) / 3; cy[f] = (Y[p] + Y[q] + Y[r]) / 3; cz[f] = (Z[p] + Z[q] + Z[r]) / 3;
      for (const [m, n] of [[p, q], [q, r], [r, p]]) { const k = m < n ? m * 1e6 + n : n * 1e6 + m, L = ar.get(k); if (L) L.push(f); else ar.set(k, [f]); } }
    for (const L of ar.values()) if (L.length === 2) { vec[L[0]].push(L[1]); vec[L[1]].push(L[0]); }
    // (el signo de las normales, por la suela, que mira al suelo)
    let sn = 0; for (let f = 0; f < nT; f++) if (cy[f] < y0 + ZAPA.suela * H) sn += ny[f]; const sg = sn > 0 ? -1 : 1;
    // (la tira del bajo: lo que no se alcanza bajando desde la pierna sin cruzar las caras que miran al suelo)
    const alc = new Uint8Array(nT), pila = []; for (let f = 0; f < nT; f++) if (cy[f] > yArriba) { alc[f] = 1; pila.push(f); }
    while (pila.length) { const f = pila.pop(); for (const h of vec[f]) if (!alc[h]) { alc[h] = 1; if (!(sg * ny[h] < ZAPA.abajo && cy[h] > yB0 && cy[h] < yB1)) pila.push(h); } }
    // (cada pie, con su eje —el centro de la pierna a la altura del tobillo— y la altura del borde en cada rumbo)
    let xm = 0; for (let f = 0; f < nT; f++) xm += cx[f]; xm /= nT || 1;
    const NB = ZAPA.rumbos, eje = [[0, 0, 0], [0, 0, 0]], h = [new Float32Array(NB).fill(9), new Float32Array(NB).fill(9)], lado = (x) => x > xm ? 0 : 1, rumbo = (x, z, L) => (Math.atan2(z - eje[L][1], x - eje[L][0]) + Math.PI) / (2 * Math.PI) * NB;
    for (let f = 0; f < nT; f++) if (cy[f] > y1 - 0.12 * H) { const E = eje[lado(cx[f])]; E[0] += cx[f]; E[1] += cz[f]; E[2]++; } for (const E of eje) { if (!E[2]) return; E[0] /= E[2]; E[1] /= E[2]; }
    for (let f = 0; f < nT; f++) if (!alc[f]) { const L = lado(cx[f]), b = Math.floor(rumbo(cx[f], cz[f], L)) % NB; if (cy[f] < h[L][b]) h[L][b] = cy[f]; }
    for (const hh of h) {
      // (el talón: el tramo más bajo de cinco rumbos seguidos que casan entre sí. Desde él, por los dos lados hasta el empeine, vale el que no sube ni baja más
      // de ZAPA.sube por rumbo —con huecos de por medio, hasta ZAPA.tope—; los demás, con lo de los rumbos de al lado)
      const vale = new Uint8Array(NB), en = (b) => hh[(b + 2 * NB) % NB]; let b0 = -1, alto = 9, n = 0;
      for (let b = 0; b < NB; b++) { let ok = 1, m = 0; for (let k = -2; k <= 2; k++) { if (en(b + k) > 8 || (k > -2 && Math.abs(en(b + k) - en(b + k - 1)) > ZAPA.sube * H)) ok = 0; m += en(b + k) / 5; } if (ok && m < alto) { alto = m; b0 = b; } }
      if (b0 >= 0) for (const dir of [1, -1]) { let v = en(b0), hueco = 1; for (let k = dir > 0 ? 0 : 1; k <= NB / 2; k++) { const b = (b0 + dir * k + NB) % NB; if (hh[b] < 8 && Math.abs(hh[b] - v) <= Math.min(ZAPA.tope, ZAPA.sube * hueco) * H) { if (!vale[b]) n++; vale[b] = 1; v = hh[b]; hueco = 1; } else hueco++; } }
      if (n < ZAPA.minimo) { hh.fill(-9); continue; }
      for (let b = 0; b < NB; b++) if (!vale[b]) { let i0 = 1, i1 = 1; while (!vale[(b - i0 + NB) % NB]) i0++; while (!vale[(b + i1) % NB]) i1++; hh[b] = (hh[(b - i0 + NB) % NB] * i1 + hh[(b + i1) % NB] * i0) / (i0 + i1); } }
    // (y el dato, en cada punto de la zona: cuánto queda por debajo de la línea de su rumbo, con un margen para que el canto de la tela siga blanco)
    const visto = new Uint8Array(N);
    for (const v of tri) if (!visto[v]) { visto[v] = 1; const x = P.getX(v), y = P.getY(v), L = lado(x), hh = h[L]; if (hh[0] < -8) continue; const r = rumbo(x, P.getZ(v), L) - 0.5, b = Math.floor(r), t = r - b, linea = hh[(b + NB) % NB] * (1 - t) + hh[(b + 1 + NB) % NB] * t; a[v * 2] = linea - ZAPA.margen * H - y; a[v * 2 + 1] = (y - y0) / H / cantoSuela((P.getZ(v) - eje[L][1]) / H); }
  } catch (e) { a.fill(-1); console.warn('zapatillas', e); }
}
import { sinCabeza, preparaCabeza } from '../pelota/sinCabeza.js';   // (el cuerpo nuevo: las manos fuera de la cabeza, dentro de su ajuste; armSwing)
import { QUALITY } from '../util/quality.js';
import { makeBlob } from '../util/blob.js';   // (la sombra redonda del cuerpo: _ponSombras)

const cache = new Map();
globalThis.__cacheGlb = cache;
// LA SOMBRA DE CADA PIE (16 dic 2026; el autor: «me sigue pareciendo que los jugadores levitan… un pequeño margen de levitación con respecto al
// suelo»). Medido en el partido: la suela, en el suelo —a ±1 cm—. Lo que faltaba en el móvil, sin sombras de verdad (calidad baja), es lo que
// pega un pie al suelo a la vista: solo había un disco difuso de casi un metro bajo el cuerpo, y nada debajo de los pies. Ahora, en el partido
// —sombrasPies, game/fronton.js—, cada pie lleva la suya: pequeña, alargada como el pie, oscura donde apoya y que se aclara al levantarlo
let SOMBRA_PIES = false, SP_TEX = null, SP_GEO = null;
// CADA SOMBRA, CON SU FIGURA (20 dic 2026; el autor, con dos capturas del móvil: «Hay sombras en los botilleros y por ahí que no tienen mucho
// sentido. Por favor revisa las sombras, cómo funcionan»). Las sombras van sueltas en la escena —pegadas al suelo, no al cuerpo— y cada figura
// colocaba las suyas al moverse; una figura que dejaba de moverse porque la escondían (el botillero de pie cuando vuelve a sentarse: se ve
// el sentado, que es otra figura) dejaba las suyas a la vista donde estaba, junto a las sillas o en mitad de la cancha, sin nadie encima.
// Ahora hay una lista de las figuras con sombra —SP_TODAS— y un repaso en cada fotograma del partido (repasaSombras, game/fronton.js): la
// que no se ha movido en ese fotograma se coloca igual, y si no se ve o ya no está en la escena, sus sombras tampoco. Al apagarlas, se quitan
// todas de la escena en el momento
const SP_TODAS = new Set();
export const sombrasPies = (on) => { SOMBRA_PIES = !!on; if (!on) for (const c of [...SP_TODAS]) c._quitaSombras(); };
// (Y TODAS SE COLOCAN OTRA VEZ AL FINAL DEL FOTOGRAMA, con la postura ya definitiva: al botillero sentado se le endereza la postura después de
// moverse —game/fronton.js, enderezaSentado— y la sombra de cada pie, puesta antes, se quedaba a 33 cm de la zapatilla (medido tal como se
// dibuja: tools/_tmp-ver/_sombras-vistas.mjs). Y la que han escondido después de moverse —el rival, cuando empieza a hablarte tu botillero—
// se esconde en ese mismo fotograma)
export function repasaSombras() { for (const c of [...SP_TODAS]) { if (!c._sp) { SP_TODAS.delete(c); continue; } c._ponSombras(0); } }
const _spA = new THREE.Vector3(), _spB = new THREE.Vector3(), _spR = new THREE.Vector3();
function texPie() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.95)'); r.addColorStop(0.5, 'rgba(0,0,0,0.82)'); r.addColorStop(0.72, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}   // (para medir desde las herramientas cuánto ocupa lo guardado: tools/_tmp-ver)
let loader = null;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _Y = new THREE.Vector3(0, 1, 0), _GV = new THREE.Vector3();
const _qBoca = new THREE.Quaternion(), _ejeBoca = new THREE.Vector3(1, 0, 0);   // (la mandíbula del pelotari base abre girando sobre su X)
// (los huesos que vigila _sinTirones: el tronco, la cabeza, los brazos y las piernas —no los dedos, que mueve dedos.js, ni los
// de giro, que se sacan del brazo al final—; y los del golpe, que cerca del contacto van sueltos)
const LOCO = ['Walk', 'Paseo', 'Run', 'Sprint', 'LateralL', 'LateralR', 'ShuffleL', 'ShuffleR'];   // (los clips de andar y correr)
const PIERNA = /(UpLeg|Leg|Foot|ToeBase)$/, HUESOS_FLUIDOS = /(Hips|Spine\d?|Neck|Head|Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot|ToeBase)$/, DEL_GOLPE = /(Spine\d?|Shoulder|Arm|ForeArm|Hand)$/, TIRON_JUEGO = 28,
  TRONCO = /(Hips|Spine\d?|Neck|Head)$/, TIRON_TRONCO = 9, MUELLE_TRONCO = 17,   // (_sinTirones: el tronco pesa más que un brazo: da menos de sí en una imagen y un salto se le va más despacio)
  PASO_FLUIDO = 0.01, MUELLE_TIRON = 38;   // (_sinTirones: en cuánto se pone al día la velocidad de cada hueso, en segundos, y lo deprisa que se va un salto)
const _sp = new THREE.Quaternion(), _sd = new THREE.Quaternion(), _gd = new THREE.Vector3(), _ge1 = new THREE.Vector3(), _ge2 = new THREE.Vector3();
// (un giro como eje por ángulo, en radianes y por el camino corto; y al revés)
const giroDe = (v, q) => { const s = Math.hypot(q.x, q.y, q.z), k = s < 1e-9 ? 2 * Math.sign(q.w || 1) : 2 * Math.atan2(s * Math.sign(q.w || 1), Math.abs(q.w)) / s; return v.set(q.x * k, q.y * k, q.z * k); };
// (lo que el giro de esta imagen —_gd— se sale de seguir a la velocidad w durante dt, pudiendo frenar hasta «frena»; en v, y su tamaño)
const seSale = (v, w, dt, frena) => { const n = w.lengthSq() * dt, s = n > 1e-9 ? Math.max(1 - frena, Math.min(1, _gd.dot(w) / n)) : 1; return v.copy(_gd).addScaledVector(w, -dt * s).length(); };
const giraEn = (q, v) => { const a = v.length(), k = a < 1e-9 ? 0.5 : Math.sin(a / 2) / a; return q.set(v.x * k, v.y * k, v.z * k, Math.cos(a / 2)); };
// (los pies en el suelo, _pisaSuelo: los movimientos en que el pie más bajo no tiene por qué pisar en cada imagen —la carrera,
// que vuela entre zancada y zancada: ahí pisa lo más bajo de cada zancada—; y en los que el apoyo es otro —la estirada, que
// acaba tumbado; el salto de celebrar, y el de rodillas, que se apoya en ellas—: ahí solo se sube lo que se meta en el suelo)
const PIES_CORRE = /^(Run|Sprint)$/, PIES_AIRE = /^(Estirada|Celebrate2|Victoria)/, _pv = new THREE.Vector3(), _pv2 = new THREE.Vector3(), _pm4 = new THREE.Matrix4();
// nombres de variante: los del encargo nuevo y, como reserva, los antiguos
const ALIAS = { Normal: ['Neutral', 'Normal'], Neutral: ['Neutral', 'Normal'], Happy: ['Smile', 'Happy', 'SmileOpen'], Smile: ['Smile', 'Happy'],
  SmileOpen: ['SmileOpen', 'Happy'], Talk_A: ['TalkA', 'Talk_A'], TalkA: ['TalkA', 'Talk_A'], Talk_O: ['TalkO', 'Talk_O'], TalkO: ['TalkO', 'Talk_O'] };
function variantNames(prefix, name) {
  if (prefix === 'Brow_') return [prefix + name, prefix + (name === 'Happy' || name === 'Surprised' ? 'Normal' : 'Normal')];
  return (ALIAS[name] || [name]).map(n => prefix + n);
}
// solo el cuerpo, la cabeza, el pelo y los accesorios grandes proyectan sombra (los ojos, la boca o las manos no se notan
// en la sombra y cada pieza costaría una llamada de dibujo más)
const SHADOW_PARTS = /^(Body|Head|Hair|Acc_)/;
const FACE_PARTS = /^(Brow|Eye|Glint|Mouth|Nose|Eyelid)/;
const outlines = new Map();
function outlineMat(w) {
  if (!outlines.has(w)) {
    const m = new THREE.MeshBasicMaterial({ color: '#2a1a14', side: THREE.BackSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normal * ${w.toFixed(4)};`); };
    m.customProgramCacheKey = () => 'glbOutline' + w;
    outlines.set(w, m);
  }
  return outlines.get(w);
}

// personajes hechos con Meshy (los sube el usuario): un modelo con su propia textura y unos pocos clips (correr,
// andar, salto completo y celebración). Los que faltan se recortan de esos mismos clips: estar quieto y hablar (el final
// tranquilo de la celebración, de ida y vuelta para que no salte), saludar, celebrar, el impulso, el vuelo y la caída
const MESHY = {}, MESHY_PICS = {};
// (en el archivo único, los de textura a 1024 px: el alias @meshy-full de vite.config.js)
for (const [p, u] of Object.entries(import.meta.glob('@meshy-full/*.glb', { eager: true, query: '?url', import: 'default' }))) MESHY[p.split('/').pop().replace('.glb', '')] = u;
// (solo los retratos de busto y de cuerpo entero: las figuras de la pantalla VS las carga sportCard.js, y así no van dos veces)
for (const [p, u] of Object.entries(import.meta.glob('../assets/meshy/portraits/*_{bust,full}.{png,webp}', { eager: true, query: '?url', import: 'default' }))) MESHY_PICS[p.split('/').pop().replace(/\.(png|webp)$/, '')] = u;
// (y, solo en la web, el de cuerpo entero a 512 × 768 para el perfil, que se ve a 240 px de alto: el de 256 × 384 salía
// ampliado casi al doble en el iPhone; el alias @retratos del archivo único apunta a una carpeta que no existe)
for (const [p, u] of Object.entries(import.meta.glob('@retratos/*_hero.webp', { eager: true, query: '?url', import: 'default' }))) MESHY_PICS[p.split('/').pop().replace('.webp', '')] = u;
hdTable('retratos', MESHY_PICS);   // (archivo único con conexión: el de cuerpo entero, por el grande de la web; src/web/hd.js)
// versión ligera de cada uno (tools/meshy-lod.mjs: ~1/3 de triángulos y textura de 512 px) para cuando salen muchos a la
// vez: vecinos, corredores, futbolistas
const MESHY_LOD = {};
for (const [p, u] of Object.entries(import.meta.glob('../assets/meshy/lod/*.glb', { eager: true, query: '?url', import: 'default' }))) MESHY_LOD[p.split('/').pop().replace('.glb', '')] = u;
// (LOS MOVIMIENTOS QUE SE PRESTAN, SIN EL CUERPO —23 dic 2026; el autor: «va súper lento todo»—. El andar de paseo de pelotaris y jueces es el de Patxi o el de
// Arantxa, y los gestos de Arantxa, los de Nekane: para copiarlos se bajaban los botilleros enteros, 2,5 MB cada uno, aunque no salieran en el partido. Ahora,
// un archivo con su esqueleto y esos movimientos: 67 KB. tools/aligera-glb.mjs, movimientos; si cambian los botilleros, se vuelven a sacar)
const PASOS = {}; for (const [p, u] of Object.entries(import.meta.glob('../assets/meshy/pasos/*.glb', { eager: true, query: '?url', import: 'default' }))) PASOS[p.split('/').pop().replace('.glb', '')] = u;
const presta = (n) => loadChar((!globalThis.__pasosViejos && PASOS[n]) || MESHY_LOD[{ paso_patxi: 'botillero_patxi', paso_arantxa: 'botillero_arantxa', gestos_nekane: 'botillero_nekane' }[n]]);
export const MESHY_NAMES = Object.keys(MESHY);
// (y los vecinos completos, con todos sus triángulos: solo en la web, para el que habla contigo de cerca; vecinoCerca.js)
const VEC_FULL = {};
for (const [p, u] of Object.entries(import.meta.glob('@vecinos-full/*.glb', { eager: true, query: '?url', import: 'default' }))) VEC_FULL[p.split('/').pop().replace('.glb', '')] = u;
export const hayVecinoCompleto = (name) => !!VEC_FULL[name];
// nombre del juego: [clip de origen, desde (s), hasta (s), ida y vuelta, sin subir la cadera (el salto lo hace el juego)]
const MESHY_CUTS = {
  Idle: ['Celebrate', 6.9, 9.3, true], Talk: ['Celebrate', 6.4, 9.3, true], Wave: ['Celebrate', 3.55, 6.1], Celebrate: ['Celebrate', 0.3, 1.75],
  Jump_Start: ['Jump_Full', 0, 0.58, false, true], Jump_Loop: ['Jump_Full', 0.62, 0.95, true, true], Land: ['Jump_Full', 1.05, 1.96, false, true],
  Ready: ['Jump_Full', 0.22, 0.42, true, true], Scared: ['Jump_Full', 1.1, 1.62, false, true], Pick: ['Jump_Full', 1.05, 1.62, false, true], Hit: ['Celebrate', 0.35, 1.05],
  // de pie y quieto, casi sin moverse (una décima de segundo del reposo, despacio): la postura neutra de la pasaka. La de
  // «Ready» es una flexión del salto en bucle y la cadera subía y bajaba 8 cm sin parar; el reposo normal se balancea 22 cm
  Still: ['Celebrate', 6.9, 7.0, true, false, 0.12],
};
// cortes propios de cada personaje (el pelotari trae un golpe con la derecha y un puño en alto en vez de la celebración)
const MESHY_BY = {
  // el explorador (el personaje del jugador): quieto, respirando y mirando alrededor; hablando, de su charla; saludar y
  // golpear, de un gesto de la charla; el salto, de saltar un obstáculo; y recoger algo, agachándose y mirándolo
  explorador: { Idle: ['Breathe', 0.05, 7.8], Still: ['Breathe', 0.1, 0.2, true, false, 0.12], Talk: ['TalkP', 1.3, 6.8], Wave: ['TalkP', 3.0, 4.6],
    Celebrate: ['Hop', 0, 0.62, false, true], Jump_Start: ['Hop', 0, 0.3, false, true], Jump_Loop: ['Hop', 0.3, 0.52, true, true], Land: ['Hop', 0.55, 0.86, false, true],
    Ready: ['Breathe', 0.1, 0.4, true], Scared: ['Hop', 0.55, 0.86, false, true], Pick: ['PickUp', 0.3, 3.5], Hit: ['TalkP', 3.2, 3.9] },
  // la exploradora (la chica del jugador; se elige chico o chica al empezar): trae otras animaciones que él, así que cada
  // gesto sale de la suya. Quieta, el final tranquilo de agacharse y levantarse; hablando, el tramo en que abre los brazos
  // de su pataleta (sin el enfado: ni el pisotón ni los brazos cruzados); saludar y golpear, de la mano en alto; celebrar,
  // su pirueta; el salto, el impulso y la caída del saltito de la mano en alto y, en el aire, la rodilla arriba de la
  // pataleta (la cadera la sube el juego; Meshy no le dio un salto como el de él); asustarse, agacharse; y recoger
  // algo, agacharse a tocar el suelo y levantarse
  exploradora: { Idle: ['Squat', 3.95, 4.73, true], Still: ['Squat', 4.5, 4.6, true, false, 0.12], Talk: ['Stomp', 1.5, 3.4, true], Wave: ['Cheer', 0.1, 1.25],
    Celebrate: ['Spin', 0, 1.3], Jump_Start: ['Cheer', 0.1, 0.4, false, true], Jump_Loop: ['Stomp', 0.76, 0.86, true, true], Land: ['Cheer', 0.62, 1.1, false, true],
    Ready: ['Squat', 4.3, 4.7, true], Scared: ['Squat', 0.15, 1.0], Pick: ['Squat', 0.15, 3.9], Hit: ['Cheer', 0.3, 0.9] },
  // el pastor: quieto y hablando, del principio y el final tranquilos de su charla; el salto, de saltar un obstáculo
  pastor: { Idle: ['TalkP', 7.2, 10.3, true], Talk: ['TalkP', 1.3, 6.8], Wave: ['TalkP', 3.0, 4.6], Celebrate: ['Hop', 0, 0.62, false, true],
    Jump_Start: ['Hop', 0, 0.3, false, true], Jump_Loop: ['Hop', 0.3, 0.55, true, true], Land: ['Hop', 0.6, 0.96, false, true],
    Ready: ['Hop', 0.02, 0.18, true, true], Scared: ['Hop', 0.62, 0.96, false, true], Pick: ['Hop', 0.62, 0.96, false, true], Hit: ['TalkP', 3.2, 3.9], Still: ['TalkP', 7.2, 7.3, true, false, 0.12] },
  // (reposo y postura de pelotari: una décima de segundo de ida y vuelta, despacio, como quien respira y se balancea.
  // Antes la postura era el primer tercio de segundo del golpe en bucle: el brazo subía y bajaba 73° sin parar, como si
  // empezase el gesto una y otra vez; ahora se mueve unos 3°. El gesto de verdad lo ponen el golpe y el brazo atrás)
  pelotari: { Idle: ['Fist', 0, 0.1, true, false, 0.12], Still: ['Fist', 0, 0.1, true, false, 0.12], Talk: ['Fist', 0, 0.12, true, false, 0.25], Ready: ['Slash', 0.02, 0.12, true, false, 0.15], Hit: ['Slash', 0.52, 1.25],
    Celebrate: ['Fist', 0, 1.58], Wave: ['Fist', 0.15, 1.4], Scared: ['Slash', 1.1, 1.5], Pick: ['Slash', 0.1, 0.4] },
};
MESHY_BY.pelotari_rojo = MESHY_BY.pelotari;   // el colorado se mueve igual que el azul
// los pelotaris nuevos (pelota/estiloPelotari.js): sus archivos traen los clips con los mismos nombres que el de siempre
for (const m of ['pelotari_nuevo', 'pelotari_nuevo_rojo', 'pelotari_nueva', 'pelotari_nueva_azul', 'pelotari_nueva2', 'pelotari_nueva2_azul', 'pelotari_nueva3', 'pelotari_nueva3_azul']) MESHY_BY[m] = MESHY_BY.pelotari;
// (el pelotari base, 9 dic 2026, trae además las animaciones de Meshy —M_…, tools/blender/pasar-animaciones.py—, recortadas en
// lo que importa: los clips enteros llevan segundos quieto antes y después. Beber de pie y sentado, aplaudir, secarse el sudor
// y las manos, gritar y patear de enfado, el puño arriba, los brazos arriba y la gran celebración. Con los nombres que el juego
// ya entiende: Celebrate… y Victoria… celebran con los puños cerrados y Seca… es un gesto de entre tantos. El autor, 8 dic:
// «añadir las animaciones de beber agua, de secarse el sudor, de aplaudir, de celebrar, de enfado, de sentarse»)
const CORTES_BASE = { Bebe: ['M_BebePie', 2.2, 7.0], BebeSentado: ['M_BebeSentado', 1.6, 9.6], Aplaude: ['M_Aplaudir', 0.4, 3.6],
  SecaSudor: ['M_SecarSudor', 0.6, 3.2], SecaManos: ['M_SecarManos', 0.6, 4.4], Grito: ['M_Grito', 0.3, 4.8], Pisoton: ['M_EnfadoPisa', 0.3, 3.2],
  CelebratePuno: ['M_PunoArriba', 0, 1.5], CelebrateBrazos: ['M_CelebraBrazos', 0, 1.9], VictoriaGrande: ['M_Victoria', 0.2, 6.0] };
// (y los pelotaris nuevos hechos con su cuerpo, su camiseta y sus movimientos —tools/pelotari-nuevo.sh, 10 dic 2026—: la chica y el chico)
// (10 dic 2026, noche: la chica y el segundo chico, fuera del juego —el autor: «Hay muchísimos errores… No podemos meter estos personajes en
// el juego»—. Los que vengan, con el cuerpo del de rizos y solo su cabeza: tools/pelotari-cabeza.mjs)
// (10 dic 2026, más noche: la chica vuelve, hecha así —el cuerpo, la camiseta y el esqueleto del de rizos tal cual, y solo su cabeza, cosida
// por el cuello de la camiseta con el cuello alisado y a su largo—; el autor: «Pues ya lo tienes… añade esta chica… al juego». Con el mismo
// esqueleto, sus movimientos son los del de rizos ya hechos, montados sobre ella: comoElDeRizos)
// (12 dic 2026: también Maialen —chica2—, hecha igual: el cuerpo, el esqueleto y los movimientos del de rizos y solo su cabeza)
// (y los que vayan entrando, con tools/pelotari-de-plantilla.sh: Iñigo —chico2—, Unai —chico3—, Oihana —chica3—, Garazi —chica4—, Ander —chico4—,
// Mikel —chico5—, Aitor —chico6—, Xabier —chico7—, Jokin —chico8—, Amaia —chica5—, Irati —chica6—, Nahia —chica9—, Miren —chica10—; y el 12 dic
// por la noche, los seis que faltaban: Julen —chico9—, Ekaitz —chico10—, Asier —chico11—, Leire —chica7—, Uxue —chica8— y Nerea —chica11—)
export const NUEVOS_COMO_RIZOS = ['chica1', 'chico1', 'chica2', 'chico2', 'chico3', 'chica3', 'chica4', 'chico4', 'chica5', 'chica6', 'chico5', 'chico6', 'chico7', 'chico8', 'chica9', 'chica10', 'chico9', 'chico10', 'chico11', 'chica7', 'chica8', 'chica11'].flatMap(k => ['pelotari_nuevo_' + k, 'pelotari_nuevo_' + k + '_rojo'])
  ;
for (const m of ['pelotari_nuevo', 'pelotari_nuevo_rojo', ...NUEVOS_COMO_RIZOS]) MESHY_BY[m] = { ...MESHY_BY.pelotari, ...CORTES_BASE };
// (13 dic 2026, por la noche: EL JUEZ Y LA JUEZA DE HERRI PILOTA, los diseñados enteros en Meshy —sus manos, su polo, su proporción—, con los
// movimientos de los pelotaris pasados a su esqueleto (tools/juez-de-meshy.mjs): andan, están de pie y saludan como ellos. El autor, del juez con
// el cuerpo de los pelotaris: «Las manos que sean diseñadas de cero… ya habías generado jueces nuevos», y eligió estos. No son «cuerpo nuevo»
// ni «como el de rizos»: sus clips son los suyos y su malla no lleva los retoques de la espalda del pelotari)
for (const m of ['juez_pilota', 'jueza_pilota']) MESHY_BY[m] = { ...MESHY_BY.pelotari, ...CORTES_BASE };
// los pelotaris de siempre, uno por cada nombre de la plantilla (pelota/aspectos.js: 11 chicos y 11 chicas, el pelotari
// de siempre con el pelo y la cara de cada uno, hechos en Meshy y atados a su mismo esqueleto: tools/pelotaris10.mjs):
// se mueven exactamente como él. (El nombre de la lista viene de cuando eran 10)
export const PELOTARIS10 = ['pelotari_inigo', 'pelotari_unai', 'pelotari_mikel', 'pelotari_aitor', 'pelotari_inaki', 'pelotari_ander', 'pelotari_xabier', 'pelotari_jokin', 'pelotari_ekaitz', 'pelotari_julen', 'pelotari_asier', 'pelotari_oihana', 'pelotari_garazi', 'pelotari_maialen', 'pelotari_amaia', 'pelotari_irati', 'pelotari_nahia', 'pelotari_nerea', 'pelotari_leire', 'pelotari_ane', 'pelotari_miren', 'pelotari_uxue'];
for (const m of PELOTARIS10) MESHY_BY[m] = MESHY_BY.pelotari;
// (y los jueces y el público hechos como ellos, con su mismo esqueleto y sus mismos clips: quietos, saludan y celebran
// como el pelotari; solo en versión ligera, tools/pelotaris10.mjs)
export const GENTE_PELOTA = ['juez_hombre', 'juez_mujer', 'aficion_hombre', 'aficion_mujer', 'aficion_abuelo', 'aficion_abuela',
  'aficion_joven', 'aficion_chica', 'aficion_gafas', 'aficion_rubia', 'aficion_nino'];
for (const m of GENTE_PELOTA) MESHY_BY[m] = MESHY_BY.pelotari;
// (y el público de Herri Pilota, enteros de Meshy: de pie con los brazos caídos, el principio de su «Fist» —tools/juez-clips.mjs—; lo demás
// lo calcula crowdAnim.js sobre su esqueleto)
// (los jóvenes de las cuadrillas con la camiseta de los pelotaris puesta —15 dic 2026; el autor: «Quiero jóvenes con las camisetas de los
// pelotaris. Pero que generes aficionados nuevos»—: tres jóvenes enteros de Meshy —un chico, una chica morena y una rubia— con su camiseta,
// y cada uno también con la del otro color: actors/crowdSprites.js, aficionPilota)
const JOVENES_CAMI = ['joven_chico_azul', 'joven_chico_rojo', 'joven_chica_roja', 'joven_morena_azul', 'joven_chica_azul', 'joven_rubia_roja'];
for (const k of ['nina', 'nino', 'chica15', 'chico15', 'mujer50', 'hombre50', 'abuela', 'abuelo', ...JOVENES_CAMI]) MESHY_BY['publico_' + k] = MESHY_BY.pelotari;
// LOS JUECES NUEVOS (12 dic 2026; el autor: «Per los jueces no quiero estos» y «quiero que diseñes tanto los jueces como los vecinos y
// los botilleros en Meshy y que tengan sus propias animaciones»): el juez y la jueza diseñados enteros en Meshy, de cuerpo de adulto de
// verdad (investigacion/gente-fronton/LEEME.md), con su esqueleto y sus movimientos de la biblioteca de Meshy (tools/gente-de-meshy.sh):
// de pie, «Idle 3», con los brazos sueltos y respirando; saludar, «Wave One Hand», subir la mano, saludar y bajarla en los 2,4 s que da el
// juego (va 1,36 veces más deprisa); charlar, «Stand and Chat»; y su andar y su correr. Levantar el brazo en la falta, señalar el marcador,
// echar la chapa y pasar la pelota los sigue haciendo el juego encima (game/fronton.js)
// (solo en Herri Pilota, con los pelotaris nuevos, de adulto de verdad; en Herriz Herri siguen los del estilo de los pelotaris de siempre,
// juez_hombre y juez_mujer: game/fronton.js, makeJueces)
// (el juez y la jueza diseñados enteros en Meshy, juez_nuevo y jueza_nueva, fuera desde el 13 dic: el autor, «andan como a trompicones. No me
// gustan, no los quiero». Ahora, con el cuerpo de los pelotaris: pelotari_nuevo_juez y pelotari_nuevo_jueza, NUEVOS_COMO_RIZOS; y desde la noche del 13 dic, otra vez los de Meshy: juez_pilota y jueza_pilota)
// LOS BOTILLEROS NUEVOS (12 dic 2026), diseñados enteros en Meshy como los jueces —Patxi, Koldo, Arantxa, Nekane y Ainhoa, con su aspecto de
// siempre (pelota/botilleroRetrato.js)—, con sus movimientos de la biblioteca de Meshy: sentado en su silla («Chair Sit Idle», de hombre o
// de mujer), de pie («Idle 3»), hablando con las manos («Talk with Right Hand Open» y «Talk with Hands Open»), aplaudir sentado («Sitting
// Clap») y lamentarse sentado («Sit Hands on Head Lean Back»). Solo en Herri Pilota (game/fronton.js, makeBotilleros)
export const BOTILLEROS_NUEVOS = ['botillero_patxi', 'botillero_koldo', 'botillero_arantxa', 'botillero_nekane', 'botillero_ainhoa'];
for (const m of BOTILLEROS_NUEVOS) MESHY_BY[m] = { Idle: ['Idle3', 0, 9.9], Still: ['Idle3', 0, 0.1, true, false, 0.12], Talk: ['Habla', 0, 3.7], Habla2: ['Habla2', 0, 3.9],
  // (sentado, de ida y vuelta —pingpong—: el «Chair Sit Idle» no acaba como empieza y cada 10,6 s los brazos y el cuello se recolocaban de golpe
  // —a Nekane, hasta 10° en una sola imagen—; el autor, 15 dic 2026: «uno de los botilleros hace movimientos extraños mientras está sentada»)
  Sienta: ['Sentado', 0, 10.6, true], Aplaude: ['Aplaude', 0, 3.3], Lamenta: ['Lamenta', 0, 4.8] };
// los vecinos (tools/vecinos-glb.mjs: todos traen estar de pie mirando alrededor, Alert, y charlar, Chat): quietos, mirando
// alrededor (el clip entero, que empieza y acaba igual); hablando, su charla entera; saludar, el gesto del principio de
// la charla; asustarse, el respingo de mirar alrededor; y golpear, el golpe con los dos brazos de los que lo traen
// (el clip de charla de Meshy está mal adaptado a estos dos: con él echaban la cabeza hacia atrás, hasta 80°, y se encogían
// un 12-15 %; medido en los 21 vecinos, los demás no pasan del 3 %. Hablan con su reposo, como los que no traen charla)
const CHARLA_MAL = new Set(['abuela_panuelo', 'abuelo']);
// LOS REDISEÑADOS (el autor, 17 de noviembre de 2026: «rehacer todos los personajes del videojuego con la misma identidad de
// diseño» que los pelotaris nuevos): Meshy desde una lámina de cuatro vistas de cada uno en el estilo de los pelotaris
// (proporciones de adulto de verdad, no cabezones), con su esqueleto y sus animaciones de Meshy (andar, correr, estar de
// pie y charlar). A estos no se les achica la cabeza (CABEZA), su charla está bien (CHARLA_MAL) y su versión ligera lleva
// otra textura (tools/meshy-lod-rehorneo.mjs), sin la máscara del pelo para teñirlo (npcGlb.js, tonosDe). Los mismos
// nombres que los de antes: el juego los coloca igual. El juez y la afición del frontón son nuevos
// (18 de noviembre de 2026, el autor: «hay que unificar todos los personajes… deben ser de la misma apariencia», la de
// los pelotaris de siempre, cabezones. Los vecinos rediseñados con cuerpo de adulto desentonaban con ellos: han vuelto
// los de antes, que ya eran de ese estilo y traen sus animaciones. La lista queda vacía; el trato especial sigue
// escrito por si un día se rehace alguno)
// (los queseros sí se han rehecho ese día, en Meshy, como los vecinos de siempre, cabezones y con su ropa detallada: «los queseros igual
// son algo diferentes… adapta los queseros a los personajes que ya tenemos». Traen el esqueleto y las animaciones de la API de Meshy, como los rediseñados)
export const REDISENO = new Set(['quesero', 'quesera', 'campesino', 'campesina', 'panadero', 'panadera']);
const cortesVecino = (src, name = '') => ({
  Idle: ['Alert', 0, 4], Still: ['Alert', 0, 0.1, true, false, 0.12], Ready: ['Alert', 0, 0.3, true], Scared: ['Alert', 1.85, 2.45],
  ...(src.Chat && (REDISENO.has(name) || !CHARLA_MAL.has(name)) ? { Talk: ['Chat', 0, src.Chat.duration], Wave: ['Chat', 0.7, 2.0] } : { Talk: ['Alert', 0.4, 1.8, true] }),
  ...(src.Attack ? { Hit: ['Attack', 0.5, 1.6] } : {}),
  ...(src.WaveH ? { Wave: ['WaveH', 0, src.WaveH.duration] } : {}),   // (los que traen saludar con la mano: ese)
});
MESHY_BY.pastor.Wave = ['Hello', 0.6, 3.7];   // saluda con la mano en alto
// bucle sin fotograma repetido: si el final coincide con el principio, el clip acaba un fotograma antes
// (un movimiento con avance —la estirada corre y se lanza metros—, en su sitio: la cadera conserva su altura y lo que se
// mueve respecto a su primer fotograma por delante y de lado se quita; el sitio del personaje lo lleva el juego)
// (y en el sitio del cuerpo, donde está su cadera en reposo: la estirada empezaba con la cadera a 8 m por delante y el
// cuerpo salía lejos del jugador, fuera de donde lo pone el juego)
function enSuSitio(clip, reposo = null) {
  const k = clip.clone();
  for (const t of k.tracks) {
    if (!/Hips\.position$/.test(t.name)) continue;
    const v = t.values, x0 = reposo ? reposo.x : v[0], z0 = reposo ? reposo.z : v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
  }
  return k;
}
// (un paso que da vueltas y avanza —los pasos de lado del cuerpo nuevo se van 1,3 m de lado en cada vuelta—, sin el
// avance: a cada fotograma se le quita la parte proporcional de lo que se ha ido entre el primero y el último, y queda el
// vaivén de la cadera de un pie al otro. Antes el cuerpo se iba de lado dentro del clip, además de lo que lo mueve el juego,
// y al dar la vuelta volvía de golpe: un salto de más de un metro en una sola imagen)
// (va después de seamless, que quita el último fotograma cuando repite el primero: en estos clips ese último ya vuelve
// al sitio de salida y, contado, el avance salía cero. El avance de una vuelta, lo que va del primero al último más un paso)
// (un ciclo que no cierra —el sprint del cuerpo nuevo acababa con la pierna 59° lejos de como empieza y saltaba en cada
// zancada—: la diferencia entre el último fotograma y el primero se reparte poco a poco a lo largo del ciclo, y el último
// queda igual que el primero; luego seamless quita ese repetido)
function cierraBucle(clip) {
  for (const tr of clip.tracks) {
    const n = tr.times.length, T = n > 2 ? tr.times[n - 1] - tr.times[0] : 0; if (!(T > 0)) continue;
    if (tr.getValueSize() === 4) {
      const q0 = new THREE.Quaternion().fromArray(tr.values, 0), D = q0.multiply(new THREE.Quaternion().fromArray(tr.values, (n - 1) * 4).invert());
      if (D.w < 0) D.set(-D.x, -D.y, -D.z, -D.w);
      for (let i = 0; i < n; i++) { const q = new THREE.Quaternion().fromArray(tr.values, i * 4); q.premultiply(new THREE.Quaternion().slerp(D, (tr.times[i] - tr.times[0]) / T)); q.toArray(tr.values, i * 4); }
    } else if (/Hips\.position$/.test(tr.name)) { const dy = tr.values[1] - tr.values[(n - 1) * 3 + 1]; for (let i = 0; i < n; i++) tr.values[i * 3 + 1] += dy * (tr.times[i] - tr.times[0]) / T; }
  }
  return clip;
}
// (y los saltos de una imagen a la siguiente que traen algunos movimientos de captura —en la estirada, el antebrazo giraba
// 137° de golpe al apoyar las manos para levantarse—: se reparten entre las imágenes de alrededor)
function suavizaSaltos(clip, umbral = 45, ancho = 3) {
  const G = Math.PI / 180;
  for (const tr of clip.tracks) {
    if (tr.getValueSize() !== 4) continue; const n = tr.times.length, v = tr.values;
    for (let i = 1; i < n; i++) {
      const qa = new THREE.Quaternion().fromArray(v, (i - 1) * 4), qb = new THREE.Quaternion().fromArray(v, i * 4);
      if (qa.angleTo(qb) < umbral * G) continue;
      const a = Math.max(0, i - 1 - ancho), b = Math.min(n - 1, i + ancho), A = new THREE.Quaternion().fromArray(v, a * 4), B = new THREE.Quaternion().fromArray(v, b * 4);
      for (let j = a + 1; j < b; j++) A.clone().slerp(B, (j - a) / (b - a)).toArray(v, j * 4);
      i = b;
    }
  }
  return clip;
}
// (y el ciclo suavizado como un bucle, cada fotograma con los de al lado —el último con el primero—: la captura del sprint
// traía un salto de 59° en la pierna en su último paso, que se veía en cada zancada)
function cicloSuave(clip, pasadas = 2) {
  for (const tr of clip.tracks) {
    if (tr.getValueSize() !== 4) continue; const n = tr.times.length; if (n < 4) continue;
    for (let p = 0; p < pasadas; p++) {
      const Q = []; for (let i = 0; i < n; i++) Q.push(new THREE.Quaternion().fromArray(tr.values, i * 4));
      // (si el último repite el primero, el ciclo es de n − 1 y el último se copia del primero al acabar)
      const dup = Q[0].angleTo(Q[n - 1]) < 1e-3, m = dup ? n - 1 : n;
      for (let i = 0; i < m; i++) {
        const a = Q[(i - 1 + m) % m].clone(), b = Q[i], c = Q[(i + 1) % m].clone();
        if (a.dot(b) < 0) a.set(-a.x, -a.y, -a.z, -a.w); if (c.dot(b) < 0) c.set(-c.x, -c.y, -c.z, -c.w);
        a.slerp(c, 0.5); b.clone().slerp(a, 0.5).toArray(tr.values, i * 4);
      }
      if (dup) for (let k = 0; k < 4; k++) tr.values[(n - 1) * 4 + k] = tr.values[k];
    }
  }
  return clip;
}
// LA ESTIRADA, RASA (16 dic 2026; el autor: «Con todo lo que sabemos hay que refinar mucho más movimientos y golpeos de los pelotaris»).
// Medida en el juego (tools/_tmp-ver/mide-estirada.mjs): la de captura saltaba antes de lanzarse —la cadera subía de 0,80 a 0,99 m a los
// 0,15 s— y volaba horizontal a 0,6 m del suelo hasta caer a los 0,54 s: en el partido parecía Superman. Un pelotari que se tira va
// rasante, hacia delante y abajo. Aquí la cadera baja hasta 20 cm en el vuelo (de 0,05 a 0,5 s, con un seno: ni al salir ni al caer cambia
// nada) —el pico queda en 0,86 m y el cuerpo, ya tumbado, a 0,45 m—; los pies y las manos siguen por encima del suelo. Con lo que se
// desliza al caer, en game.js (EST_AV). La altura de la cadera en el clip es la de su esqueleto: se pasa a metros con la del primer
// fotograma, que en el juego son 0,80 m
const RASA = { baja: 0.2, de: 0.05, a: 0.5, cadera0: 0.8 };
function rasa(clip) {
  const k = clip.clone();
  for (const t of k.tracks) {
    if (!/Hips\.position$/.test(t.name)) continue;
    const v = t.values, T = t.times, y0 = v[1], u = y0 * RASA.baja / RASA.cadera0;
    for (let i = 0; i < T.length; i++) { const tt = T[i] - T[0]; if (tt <= RASA.de || tt >= RASA.a) continue; v[i * 3 + 1] -= u * Math.sin(Math.PI * (tt - RASA.de) / (RASA.a - RASA.de)); }
  }
  return k;
}
const caderaReposo = (scene) => { let h = null; scene.traverse(o => { if (!h && o.isBone && /Hips$/.test(o.name)) h = o; }); return h ? h.position.clone() : null; };
// (PASOS DE LADO CORTOS Y DE PIE —22 dic 2026; el autor, por segunda vez: «los pasos laterales tampoco están muy bien. Hacen un movimiento raro,
// como si fuera de breakdance»—. Medido imagen a imagen: el paso de lado de Meshy es una zancada de esgrima —las piernas abiertas más de un metro, la
// cadera a 73 cm, veinte por debajo de la de andar, y el tronco volcado—. Un pelotari se coloca con pasos cortos y casi de pie. Cada hueso se queda
// con la parte k de lo que se aparta de su postura media —la zancada, a algo más de la mitad—, y esa postura media se acerca a la de la guardia —sube:
// más erguido—. Lo que avanza un paso baja igual, y su ritmo sube lo mismo para que el pie apoyado no resbale: LATERAL, update. SIN=__lateralLargo)
const LATERAL = { k: 0.6, sube: 0.6, ritmo: 3.4 };
function pasoCorto(clip, guardia, k = LATERAL.k, sube = LATERAL.sube) {
  const c = clip.clone(), G = {}, A = new THREE.Quaternion(), B = new THREE.Quaternion(), M = new THREE.Quaternion(), N = new THREE.Quaternion(), I = new THREE.Quaternion();
  for (const t of guardia?.tracks || []) G[t.name] = t.values;
  for (const t of c.tracks) { const v = t.values, g = G[t.name];
    if (/\.quaternion$/.test(t.name)) { const n = v.length / 4; let x = 0, y = 0, z = 0, w = 0;
      for (let i = 0; i < n; i++) { const o = i * 4, sg = v[0] * v[o] + v[1] * v[o + 1] + v[2] * v[o + 2] + v[3] * v[o + 3] < 0 ? -1 : 1; x += sg * v[o]; y += sg * v[o + 1]; z += sg * v[o + 2]; w += sg * v[o + 3]; }
      M.set(x, y, z, w).normalize(); N.copy(M); if (g && g.length >= 4) N.slerp(B.fromArray(g, 0), sube);
      for (let i = 0; i < n; i++) { A.fromArray(v, i * 4); B.copy(M).invert().multiply(A); if (B.w < 0) B.set(-B.x, -B.y, -B.z, -B.w); A.copy(I).slerp(B, k); B.copy(N).multiply(A).normalize().toArray(v, i * 4); } }
    else if (/Hips\.position$/.test(t.name)) { const n = v.length / 3, m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m[j] += v[i * 3 + j] / n;
      const y0 = g && g.length >= 3 ? m[1] + (g[1] - m[1]) * sube : m[1]; for (let i = 0; i < n; i++) { v[i * 3] = m[0] + (v[i * 3] - m[0]) * k; v[i * 3 + 1] = y0 + (v[i * 3 + 1] - m[1]) * k; v[i * 3 + 2] = m[2] + (v[i * 3 + 2] - m[2]) * k; } } }
  c.userData = { ...(clip.userData || {}), corto: true }; return c;
}
function sinDeriva(clip) {
  const k = clip.clone();
  for (const t of k.tracks) {
    if (!/Hips\.position$/.test(t.name)) continue;
    const v = t.values, n = v.length / 3, T = t.times; if (n < 3) continue;
    const P = (T[n - 1] - T[0]) + (T[n - 1] - T[n - 2]), dx = (v[n * 3 - 3] - v[0]) * P / (T[n - 1] - T[0]), dz = (v[n * 3 - 1] - v[2]) * P / (T[n - 1] - T[0]);
    for (let i = 0; i < n; i++) { const u = (T[i] - T[0]) / P; v[i * 3] -= dx * u; v[i * 3 + 2] -= dz * u; }
  }
  return k;
}
// el braceo de un clip que da vueltas, suavizado: cada fotograma de los brazos, la media de los de alrededor (cinco, con más
// peso el del centro), dando la vuelta al ciclo; sin tirones ni paradas en seco
// (LO QUE AVANZA UN PASO SIN PATINAR: en un clip de andar o correr en el sitio, lo que va hacia atrás por segundo de clip la punta
// del pie apoyado —la de cada pie en sus imágenes más bajas—, en las medidas del modelo. Con eso, el ritmo del clip a una
// velocidad v es v / v0 y el pie apoyado se queda quieto en el suelo. El autor, 9 dic 2026: «Ajusta como corre». Medido en el
// partido, el cuerpo nuevo corría a 5 m/s dando casi seis pasos por segundo —una persona da unos tres— con el pie de apoyo
// yéndose hacia atrás, como en una cinta: el ritmo salía de una cuenta hecha para el clip de los pelotaris de siempre)
function velocidadPaso(scene, clip) {
  const toes = []; scene.traverse(o => { if (o.isBone && /(Left|Right)ToeBase$/.test(o.name)) toes.push(o); });
  if (toes.length !== 2 || !(clip.duration > 0)) return 0;
  const huesos = []; scene.traverse(o => { if (o.isBone) huesos.push([o, o.quaternion.clone(), o.position.clone()]); });
  const mixer = new THREE.AnimationMixer(scene), act = mixer.clipAction(clip); act.play();
  scene.updateMatrixWorld(true); const inv = scene.matrixWorld.clone().invert(), N = 60, d = clip.duration, P = [[], []];
  for (let i = 0; i < N; i++) { mixer.setTime(d * i / N); scene.updateMatrixWorld(true); toes.forEach((t, k) => P[k].push(t.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv))); }
  act.stop(); mixer.uncacheRoot(scene); for (const [o, q, p] of huesos) { o.quaternion.copy(q); o.position.copy(p); } scene.updateMatrixWorld(true);
  // (la media de lo que va hacia atrás mientras el pie va bajo —en el tercio de abajo de lo que sube y baja—: la carrera de Meshy no
  // tiene apoyo quieto, la punta pasa rozando el suelo a 12 m/s y la mediana de esos instantes daba un ritmo de 2,5 pasos por
  // segundo con zancadas de dos metros)
  const vs = [];
  for (const p of P) { const ys = p.map(v => v.y), lo = Math.min(...ys), y0 = lo + 0.3 * (Math.max(...ys) - lo);
    for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N]; if (a.y < y0 && b.y < y0 && a.z > b.z) vs.push((a.z - b.z) / (d / N)); } }
  return vs.length >= 4 ? vs.reduce((s, x) => s + x, 0) / vs.length : 0;
}
function suavizaBrazos(clip, r = 2) {
  for (const t of clip.tracks) {
    if (!/(Left|Right)(Shoulder|Arm|ForeArm|Hand)\.quaternion$/.test(t.name)) continue;
    const n = t.times.length, v = t.values, out = new Float32Array(v.length); if (n < 2 * r + 2) continue;
    for (let i = 0; i < n; i++) {
      const a = i * 4; let x = 0, y = 0, z = 0, w = 0;
      for (let d = -r; d <= r; d++) {
        const o = (((i + d) % n) + n) % n * 4, k = r + 1 - Math.abs(d), sg = v[o] * v[a] + v[o + 1] * v[a + 1] + v[o + 2] * v[a + 2] + v[o + 3] * v[a + 3] < 0 ? -k : k;
        x += v[o] * sg; y += v[o + 1] * sg; z += v[o + 2] * sg; w += v[o + 3] * sg;
      }
      const L = Math.hypot(x, y, z, w) || 1; out[a] = x / L; out[a + 1] = y / L; out[a + 2] = z / L; out[a + 3] = w / L;
    }
    t.values = out;
  }
}
// LA PALMA DESPUÉS DEL GOLPE (el autor, 2 dic 2026: «La palma de la mano después del golpeo no está bien. Se queda hacia
// el interior»). Medido en los dos pelotaris: en la continuación de la derecha, el golpe de aire, la volea y el gancho el
// antebrazo giraba hacia dentro y la palma acababa mirando al propio pecho; y en la espera de después, a la tripa (el
// nuevo) o a la otra mano (los de siempre). En los golpes de verdad, después de pegar el antebrazo prona: la palma sigue
// hacia el frontis y baja hacia el suelo. Aquí se gira el antebrazo sobre su eje, como la pronación de una persona, lo
// justo para que la palma mire lo más posible hacia «obj» (en los ejes del pelotari: x a su izquierda, y arriba, z
// delante), desde «desde» hasta «lleno» segundos poco a poco y entera después. En el impacto la mano la pone el juego
// sobre la pelota (armSwing). En los de siempre (piel de cuaterniones duales, que aguanta el giro) gira el antebrazo entero
// desde el codo, hasta 100°. En el cuerpo nuevo su piel no aguanta tanto: girando solo la mano el hueso de giro se llevaba
// la mitad y el antebrazo se estrechaba y se doblaba junto a la muñequera (el autor: «cuidado que se te dobla el
// antebrazo»), y girándolo entero desde el codo, con el codo doblado, se torcía también la bisagra del codo, que en un
// brazo de verdad no gira (al girar la palma solo rueda el radio, hacia la muñeca); ahí, como mucho 35°, todo en la mano
// (y la mitad de eso, en el hueso de giro: girosCuerpo.js), sin que ninguna parte se deforme («aún hay curvas raras»)
// (y el autor, 2 dic: «Las palmas de la mano siempre acaban hacia dentro. Nunca giran hacia afuera»: después de pegar,
// hacia fuera, delante y abajo, como en sus fotos de pelotaris (la del Diario Vasco, la de la continuación por encima del
// hombro); y al acabar el golpe vuelve sola a la espera, con las manos sueltas junto a los muslos, como los que esperan en
// esas fotos. Retorcerla hacia fuera también en la espera dejaba la mano girada: «las manos están giradas»)
const PALMA_GOLPE = [-0.35, -0.55, 0.75];
// (el gancho, no: la mano pasa por encima y baja cruzando, y la palma acaba mirando al cuerpo; el autor, 2 dic: «la palma de
// la mano aquí ya mira hacia adentro». Su giro lo lleva su postura, pelotaMoves.js, PASA_GN)
const PALMA_TRAS = /^(Hit|Low|High|Volea|BotePronto|Besagain|SaqueG)(L)?$/;
// Un clip puesto en un instante, sin mezclador. Con AnimationMixer, al llegar al final de un clip de una sola vez el mezclador
// lo da por acabado y, desde entonces, setTime ya no lo mueve: se queda en el principio; y solo escribe en el hueso lo que
// cambia de una vez a la siguiente, así que lo tocado a mano se iba sumando. Eso dejaba quieto el brazo que no pega en el
// gancho del cuerpo nuevo y sumaba giros en otros. Aquí, cada vez, todos los huesos a su reposo y lo que dice el clip encima
function posePara(scene, clip) {
  const huesos = []; scene.traverse(o => { if (o.isBone) huesos.push([o, o.quaternion.clone(), o.position.clone(), o.scale.clone()]); });
  const pistas = [];
  for (const tr of clip.tracks) {
    const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(tr.name), o = THREE.PropertyBinding.findNode(scene, nodeName);
    if (o && o[propertyName]?.fromArray && (propertyName === 'quaternion' || propertyName === 'position' || propertyName === 'scale')) pistas.push([o[propertyName], tr.createInterpolant()]);
  }
  return (t) => { for (const [b, q, p, e] of huesos) { b.quaternion.copy(q); b.position.copy(p); b.scale.copy(e); } for (const [v, it] of pistas) v.fromArray(it.evaluate(Math.min(clip.duration, Math.max(0, t)))); };
}
// LOS PELOTARIS NUEVOS SE MUEVEN EXACTAMENTE COMO EL DE RIZOS (10 dic 2026). El autor: «comprueba que son exactamente igual, tanto en las
// piernas como en todos los gestos y movimientos… Si conseguimos que sean perfectamente iguales, ya tendremos las dos bases para el resto
// de pelotaris». Los golpes del juego se montan sobre el esqueleto de cada uno (pelotaMoves.js): la mano al punto de contacto contado
// desde su cadera, los brazos que se apartan de su cuerpo y de su cabeza, el codo según su reposo… Con otro cuerpo —la chica, con los
// hombros más estrechos— salían otros golpes: hasta 78° en el brazo de la izquierda (tools/pelotari-compara.mjs). Ahora se montan una
// sola vez, sobre el de rizos, y a cada pelotari nuevo se le pasan tal cual, hueso a hueso: en cada fotograma, cada hueso gira en el
// mundo lo mismo que el suyo desde el reposo (con el reposo ya como el suyo: tools/pelotari-reposo.mjs) y la cadera se mueve lo mismo, a
// la escala de su altura de cadera. Los movimientos, las posturas de armado y las bajadas de cada golpe.
function comoElDeRizos(base, scene) {
  const limpio = (n) => n.replace(/^mixamorig:?/, ''), m = new THREE.Matrix4();
  const datos = (sc) => {
    sc.updateMatrixWorld(true); const B = new Map(), orden = []; sc.traverse(o => { if (o.isBone) { B.set(limpio(o.name), o); orden.push(o); } });
    const qW = new Map(), q0 = new Map(), p0 = new Map();
    for (const [n, b] of B) { qW.set(n, new THREE.Quaternion().setFromRotationMatrix(m.extractRotation(b.matrixWorld))); q0.set(n, b.quaternion.clone()); p0.set(n, b.position.clone()); }
    const H = B.get('Hips');
    return { B, orden, qW, q0, p0, H, hW: H ? H.getWorldPosition(new THREE.Vector3()) : null, padreInv: H?.parent ? H.parent.matrixWorld.clone().invert() : new THREE.Matrix4() };
  };
  const S = datos(base.scene), D = datos(scene), kH = S.hW && D.hW && S.hW.y > 1e-4 ? D.hW.y / S.hW.y : 1;
  const qInvS = new Map([...S.qW].map(([n, q]) => [n, q.clone().invert()]));
  const reponS = () => { for (const [n, b] of S.B) { b.quaternion.copy(S.q0.get(n)); b.position.copy(S.p0.get(n)); } base.scene.updateMatrixWorld(true); };
  // (con el de rizos ya colocado: el giro local de cada hueso del nuevo y el sitio de su cadera)
  const qs = new THREE.Quaternion(), qw = new Map();
  const lee = (conQ) => {
    base.scene.updateMatrixWorld(true); qw.clear(); const out = new Map();
    for (const b of D.orden) {
      const n = limpio(b.name), sb = S.B.get(n), pn = b.parent?.isBone ? limpio(b.parent.name) : null;
      const padre = pn && qw.has(pn) ? qw.get(pn) : (b.parent ? new THREE.Quaternion().setFromRotationMatrix(m.extractRotation(b.parent.matrixWorld)) : new THREE.Quaternion());
      let w;
      if (sb) { qs.setFromRotationMatrix(m.extractRotation(sb.matrixWorld)); w = qs.clone().multiply(qInvS.get(n)).multiply(D.qW.get(n)); }
      else w = padre.clone().multiply(D.q0.get(n));
      qw.set(n, w); if (sb && conQ(n)) out.set(b, padre.clone().invert().multiply(w).normalize());
    }
    const dP = S.H.getWorldPosition(new THREE.Vector3()).sub(S.hW).multiplyScalar(kH), hips = D.hW.clone().add(dP).applyMatrix4(D.padreInv);
    return { q: out, hips };
  };
  const clips = base.animations.map((c) => {
    const pistasQ = new Set(), conP = c.tracks.some(t => /Hips\.position$/.test(t.name));
    for (const t of c.tracks) { const r = /^(.*)\.quaternion$/.exec(t.name); if (r) pistasQ.add(limpio(THREE.PropertyBinding.parseTrackName(t.name).nodeName)); }
    const ts = [...new Set(c.tracks.flatMap(t => Array.from(t.times, x => Math.round(x * 1e5) / 1e5)))].sort((a, b) => a - b);
    const pon = posePara(base.scene, c), qs2 = new Map(), ps = new Float32Array(ts.length * 3);
    ts.forEach((t, i) => {
      pon(t); const { q, hips } = lee((n) => pistasQ.has(n));
      for (const [b, qq] of q) { let a = qs2.get(b); if (!a) qs2.set(b, a = new Float32Array(ts.length * 4)); qq.toArray(a, i * 4); }
      hips.toArray(ps, i * 3);
    });
    reponS();
    const tracks = [...qs2].map(([b, a]) => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', ts, a));
    if (conP && D.H) tracks.push(new THREE.VectorKeyframeTrack(D.H.name + '.position', ts, ps));
    const k = new THREE.AnimationClip(c.name, c.duration, tracks); k.userData = { ...(c.userData || {}) }; return k;
  });
  // (las posturas: { q: { hueso: giro local }, pos: sitio de la cadera })
  const postura = (P) => {
    if (!P?.q) return P;
    for (const [nm, q] of Object.entries(P.q)) { const b = S.B.get(limpio(nm)); if (b) b.quaternion.copy(q); }
    if (P.pos && S.H) S.H.position.copy(P.pos);
    const tiene = new Set(Object.keys(P.q).map(limpio)), { q, hips } = lee((n) => tiene.has(n)); reponS();
    const out = { ...P, q: {}, pos: hips }; for (const [b, qq] of q) out.q[b.name] = qq; return out;
  };
  const A = base.userData?.armados, Pr = base.userData?.pre;
  const armados = A ? Object.fromEntries(Object.entries(A).map(([k, P]) => [k, postura(P)])) : null;
  const pre = Pr ? Object.fromEntries(Object.entries(Pr).map(([k, v]) => [k, { ...v, fr: v.fr.map(postura) }])) : null;
  for (const [n, b] of D.B) { b.quaternion.copy(D.q0.get(n)); b.position.copy(D.p0.get(n)); } scene.updateMatrixWorld(true);
  return { animations: clips, armados, pre };
}
// EL ANDAR DE PASEO (15 dic 2026): el andar de un botillero —de Meshy, el de una persona que pasea: erguido, con el talón por delante y
// braceando— pasado a otro esqueleto hueso a hueso en el mundo (comoElDeRizos), y de la cadera solo lo que sube y baja, a la medida de sus
// piernas. Antes se copiaban los giros locales tal cual, y el pie de Arantxa está girado casi media vuelta respecto al de la jueza y el de
// Patxi 30° respecto al del juez: la jueza pisaba con el pie doblado en una bola y el juez iba de puntillas —el autor, con su captura de la
// salida en fila: «Los pies están mal»—. Lo llevan los jueces de Herri Pilota y, fuera del juego, los pelotaris (Paseo)
function andarDePaseo(src, scene, nombre) {
  const w = src?.animations?.find(c => c.name === 'Walk'); let h = null, hS = null;
  scene.traverse(o => { if (!h && o.isBone && /Hips$/.test(o.name)) h = o; }); src?.scene?.traverse(o => { if (!hS && o.isBone && /Hips$/.test(o.name)) hS = o; });
  if (!w || !h?.parent || !hS) return null;
  const w2 = w.clone(); w2.tracks = w2.tracks.filter(t => !/\.scale$/.test(t.name) && (!/\.position$/.test(t.name) || /Hips\.position$/.test(t.name)));
  const c = comoElDeRizos({ scene: src.scene, animations: [w2] }, scene).animations[0]; c.name = nombre;
  scene.updateMatrixWorld(true); const PW = h.parent.matrixWorld, PI = PW.clone().invert(), r0 = h.getWorldPosition(new THREE.Vector3()), v3 = new THREE.Vector3();
  for (const t of c.tracks) if (/Hips\.position$/.test(t.name)) { const v = t.values; for (let j = 0; j < v.length; j += 3) { v3.fromArray(v, j).applyMatrix4(PW); v3.x = r0.x; v3.z = r0.z; v3.applyMatrix4(PI).toArray(v, j); } }
  return c;
}
// (los dos brazos, ang radianes más cerca del cuerpo en todo el clip: cada brazo gira en el hombro alrededor del eje que va de la espalda
// al pecho, con el tronco como en reposo; el sentido, el que acerca el codo al costado. Con hueso 'Shoulder', las clavículas, hacia abajo)
function brazosAlCuerpo(scene, clip, ang, hueso = 'Arm') {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  if (!B.LeftArm || !B.RightArm || !B.LeftForeArm || !B.RightForeArm) return;
  scene.updateMatrixWorld(true);
  const P = (b) => b.getWorldPosition(new THREE.Vector3()), lado = P(B.LeftArm).sub(P(B.RightArm)).normalize(), frente = new THREE.Vector3().crossVectors(lado, new THREE.Vector3(0, 1, 0)).normalize();
  const hijo = { Arm: 'ForeArm', Shoulder: 'Arm' }[hueso];
  for (const [s, k] of [['Left', 1], ['Right', -1]]) {
    const a = B[s + hueso], t = a && clip.tracks.find(x => x.name === a.name + '.quaternion'); if (!t || !a.parent || !B[s + hijo]) continue;
    const dir = P(B[s + hijo]).sub(P(a)), out = hueso === 'Shoulder' ? new THREE.Vector3(0, 1, 0) : lado.clone().multiplyScalar(k);
    // (el sentido que mete el codo hacia dentro; en la clavícula, el que baja el hombro)
    const giro = (sg) => dir.clone().applyAxisAngle(frente, sg * ang).dot(out), sg = giro(1) < giro(-1) ? 1 : -1;
    const qP = a.parent.getWorldQuaternion(new THREE.Quaternion()), eje = frente.clone().applyQuaternion(qP.clone().invert()).normalize();
    const qA = new THREE.Quaternion().setFromAxisAngle(eje, sg * ang), q = new THREE.Quaternion(), v = t.values;
    for (let i = 0; i < v.length; i += 4) q.fromArray(v, i).premultiply(qA).toArray(v, i);
  }
}
// (el taco de la palma —donde toca la pelota: a la vez el taco y la base de los dedos—, en los ejes del hueso de la mano. Una sola cuenta: con ella lleva el
// cuerpo la mano a la pelota —aPalma— y con ella se mide dónde tiene la pelota cada golpe en su impacto —manoImpacto—)
// (los golpes de arriba —el gancho, la volea, el golpe alto y el besagain—: se hacen sitio con la cadera, haceSitio; los demás son «de abajo»)
const DE_ARRIBA = /^(Gancho|Volea|High|Besagain)/;
const TACO = new WeakMap();
function tacoDe(hand, pal) {
  let T = TACO.get(hand); if (T) return T;
  const c0 = pal.c.dot(pal.d), raiz = hand.children.filter(b => b.isBone).map(b => b.position.clone()), mx = Math.max(0, ...raiz.map(p => p.dot(pal.d)));
  const nud = raiz.filter(p => p.dot(pal.d) > 0.6 * mx && p.dot(pal.d) > c0);
  if (nud.length >= 2) {
    T = nud.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(nud.length);
    const t1 = T.dot(pal.d); T.addScaledVector(pal.d, -0.08 * (t1 - c0));   // (con la pelota del juego y la mano en cuna, así la toca a la vez el taco de la palma y la base de los dedos —medido: a 1 mm—)
  } else T = pal.c.clone().addScaledVector(pal.d, 0.75 * Math.max(0, pal.largo - c0));
  T.addScaledVector(pal.n, pal.c.clone().sub(T).dot(pal.n));   // (en el plano de la palma)
  TACO.set(hand, T); return T;
}
// (dónde tiene la mano que pega cada golpe en su impacto, en la raíz del cuerpo —el centro de la palma—: para llevarla a la
// pelota en el partido, ajustaGolpe)
// (Y POR DÓNDE TOCA LA PELOTA —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P25—: «toca» es el taco de la palma en ese impacto, hacia dónde
// mira la palma y su grosor. La pelota que esa mano toca tiene el centro a un radio más el grosor por delante de la palma, no en el centro de la palma: el
// partido arrimaba el cuerpo hasta meter la palma en el centro de la pelota y la mano, para tocarla por fuera, se echaba 8-10 cm atrás: el codo, a 125° en vez
// de los 158° de su gesto. match.js, MANO_A)
const IMP_MAS = globalThis.__derechaVieja ? { Hit: 0.08, HitL: 0.08 } : {};
function manoImpacto(scene, clip, t, izq) {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const H = B[(izq ? 'Left' : 'Right') + 'Hand']; if (!H) return null;
  const PC = (manoImpacto.pal ||= new WeakMap()), pal = PC.has(H) ? PC.get(H) : (PC.set(H, palmaDe(scene, H)), PC.get(H)), guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone()]); });
  posePara(scene, clip)(t); scene.updateMatrixWorld(true);
  const p = pal ? H.localToWorld(pal.c.clone()) : H.getWorldPosition(new THREE.Vector3()); scene.worldToLocal(p);
  let toca = null; if (pal) { const tp = scene.worldToLocal(H.localToWorld(tacoDe(H, pal).clone())), o = scene.worldToLocal(H.getWorldPosition(new THREE.Vector3())), tn = scene.worldToLocal(H.localToWorld(pal.n.clone())).sub(o).normalize(), es = scene.getWorldScale(new THREE.Vector3()).x || 1;
    toca = { p: tp.toArray().map(x => +x.toFixed(4)), n: tn.toArray().map(x => +x.toFixed(4)), g: +(pal.grosor * H.getWorldScale(new THREE.Vector3()).x / es).toFixed(4) }; }
  for (const [o, q, v] of guarda) { o.quaternion.copy(q); o.position.copy(v); } scene.updateMatrixWorld(true);
  return { c: p.toArray().map(x => +x.toFixed(4)), toca };
}
export function palmaFuera(scene, clip, izq, obj, desde = 0, lleno = 0.1, vuelve = false) {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const s = izq ? 'Left' : 'Right', F = B[s + 'ForeArm'], H = B[s + 'Hand'], conGiro = !!B[s + 'ForeArmTwist'];
  if (!F || !H || !F.parent || clip.duration < 0.02) return;
  const pal = palmaDe(scene, H); if (!pal) return;
  const pista = (b) => clip.tracks.findIndex(t => t.name === b.name + '.quaternion');
  const iM = pista(F), iH = pista(H); if (iM < 0 || (conGiro && iH < 0)) return;
  const guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone()]); });
  // (una sola vez y quieto al final: en bucle, el último instante, el del final del clip, leía la postura del principio)
  const pon = posePara(scene, clip);
  scene.updateMatrixWorld(true);
  const raiz = scene.getWorldQuaternion(new THREE.Quaternion()), O = new THREE.Vector3(izq ? -obj[0] : obj[0], obj[1], obj[2]).normalize().applyQuaternion(raiz);
  const n = Math.max(2, Math.round(clip.duration * 30) + 1), T = new Float32Array(n), A = new Float32Array(n), K = new Float32Array(n);
  const e = new THREE.Vector3(), m = new THREE.Vector3(), q = new THREE.Quaternion(), pn = new THREE.Vector3(), po = new THREE.Vector3(), cr = new THREE.Vector3();
  // (primero, cuánto hay que girar en cada fotograma, sin saltos de una vuelta y suavizado; luego se aplica)
  for (let i = 0; i < n; i++) {
    const t = Math.min(clip.duration, i / 30); T[i] = t; pon(t); scene.updateMatrixWorld(true);
    F.getWorldPosition(e); H.getWorldPosition(m); const fa = m.sub(e).normalize();
    pn.copy(pal.n).applyQuaternion(H.getWorldQuaternion(q)); pn.addScaledVector(fa, -pn.dot(fa)); po.copy(O).addScaledVector(fa, -O.dot(fa)); K[i] = po.length();
    let a = 0; if (pn.lengthSq() > 1e-6 && po.lengthSq() > 1e-6) { pn.normalize(); po.normalize(); a = Math.atan2(cr.crossVectors(pn, po).dot(fa), pn.dot(po)); }
    A[i] = a;
  }
  // (hacia dónde se gira: como un antebrazo de verdad después de pegar, pronando —la palma hacia fuera y abajo; en el
  // derecho, giro negativo alrededor del eje del codo a la muñeca—, hasta 100°, dentro de lo que gira un antebrazo; supinando, hacia el
  // pecho, solo un poco, hasta 30°. Con «vuelve», en el último 40 % del clip el giro se va deshaciendo: la mano vuelve
  // a como la trae el movimiento, la de la espera. Lo que pediría más se queda en el tope. Y poco a poco donde la palma casi no puede mirar hacia «obj»: con el
  // antebrazo apuntando hacia ahí, girarlo no la acerca)
  const sg = izq ? -1 : 1, Ap = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let a = A[i] * sg; if (a > 1.2) a -= 2 * Math.PI;
    const t = T[i], u = t <= desde ? 0 : t >= lleno ? 1 : (t - desde) / (lleno - desde), v = Math.min(1, Math.max(0, (K[i] - 0.25) / 0.35));
    const r = vuelve ? Math.min(1, Math.max(0, (t - clip.duration * 0.6) / (clip.duration * 0.4))) : 0;
    Ap[i] = Math.max(-(globalThis.__palmaLim ?? (conGiro ? 0.6 : 1.75)), Math.min(conGiro ? 0.3 : 0.5, a)) * sg * u * u * (3 - 2 * u) * v * v * (3 - 2 * v) * (1 - r * r * (3 - 2 * r));
  }
  // (y suave en el tiempo: hacia delante y hacia atrás, sin tirones)
  const S = Ap.slice(); for (let i = 1; i < n; i++) S[i] += (S[i - 1] - S[i]) * 0.45; for (let i = n - 2; i >= 0; i--) S[i] += (S[i + 1] - S[i]) * 0.45;
  const V = new Float32Array(n * 4), VH = new Float32Array(n * 4), kF = globalThis.__palmaKF ?? (conGiro ? 0 : 1);   // (__palmaLim, __palmaKF: para probar en el visor de posturas)
  const guardaQ = (A, i, q) => { if (i && A[i * 4 - 4] * q.x + A[i * 4 - 3] * q.y + A[i * 4 - 2] * q.z + A[i * 4 - 1] * q.w < 0) A.set([-q.x, -q.y, -q.z, -q.w], i * 4); else A.set([q.x, q.y, q.z, q.w], i * 4); };
  const gira = (b, ax, ang) => { const wq = b.getWorldQuaternion(new THREE.Quaternion()), pq = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(pq.invert().multiply(new THREE.Quaternion().setFromAxisAngle(ax, ang).multiply(wq))); b.updateMatrixWorld(true); };
  for (let i = 0; i < n; i++) {
    const t = T[i], a = S[i];
    pon(t); scene.updateMatrixWorld(true);
    F.getWorldPosition(e); H.getWorldPosition(m); const fa = m.sub(e).normalize();
    gira(F, fa, a * kF); if (kF < 1) gira(H, fa, a * (1 - kF));
    guardaQ(V, i, F.quaternion); if (conGiro) guardaQ(VH, i, H.quaternion);
  }
  for (const [b, qq, p] of guarda) { b.quaternion.copy(qq); b.position.copy(p); } scene.updateMatrixWorld(true);
  clip.tracks[iM] = new THREE.QuaternionKeyframeTrack(F.name + '.quaternion', T, V);
  if (conGiro) clip.tracks[iH] = new THREE.QuaternionKeyframeTrack(H.name + '.quaternion', T.slice(), VH);
  return { T, A: S };
}
// LA MECÁNICA DE UN CUERPO DE VERDAD (el autor, 2 dic 2026: «Que no se traspase el cuerpo con las manos o brazos y que sea
// todo orgánico y mecánicamente lógico a nivel corporal» y «No deformes partes del cuerpo en los movimientos. Ajústalos a
// una mecánica real»). Los golpes sacados de vídeo traen fallos del detector en lo pequeño: la mano metida en el pecho, la
// muñeca doblada de más, el pie torcido de lado o doblado hacia arriba con la pierna en el aire. Al preparar cada
// movimiento, imagen a imagen: (1) la muñeca, como mucho 35° fuera de la línea del antebrazo, casi recta, como en las
// fotos de pelotaris (el autor: «las manos están giradas»); (2) el tobillo, con sus topes
// —el pie hacia arriba 20°, hacia abajo 50°, hacia los lados 12° y de canto 15°— (girar el pie sobre la pierna lo hace la
// cadera, no el tobillo); (3) ni la mano ni el antebrazo ni el codo dentro del tronco: si entran, el brazo se aparta desde
// el hombro lo justo, y suave en el tiempo
const MECA = { muneca: 35, arriba: 20, abajo: 50, lado: 12, canto: 15 };
const _PL = { r: new THREE.Vector3(), a: new THREE.Vector3(), e: new THREE.Vector3(), v: new THREE.Vector3(), k: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion() };   // (la planta en el suelo: _piePlano)
const _TOB = { y: new THREE.Vector3(0, 1, 0), D: new THREE.Quaternion(), i: new THREE.Quaternion(), tw: new THREE.Quaternion(), sw: new THREE.Quaternion(), f: new THREE.Vector3(), lat: new THREE.Vector3(), fs: new THREE.Vector3(), c: new THREE.Vector3(), fN: new THREE.Vector3(), swN: new THREE.Quaternion(), twN: new THREE.Quaternion() };   // (el tobillo en el juego: _tobillos)
// (el tronco, por trozos: para cada hueso de la espalda, la elipse de los puntos de la malla que más mueve, en su espacio)
export function troncoDe(scene) {
  // (de todas las mallas con huesos —el cuerpo, la camiseta, la cabeza—: la mayor no siempre es la del tronco)
  const pts = new Map(), hueso = new Map(), v = new THREE.Vector3();
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
    const sk = mesh.skeleton, g = mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (!P || !si || !sw) return;
    const esp = new Map(sk.bones.map((b, i) => [i, b]).filter(([, b]) => /(Hips|Spine|Spine1|Spine2|Neck)$/.test(b.name)));
    for (let i = 0; i < P.count; i += 2) {
      let wt = 0, mx = 0, ib = -1; for (let k = 0; k < 4; k++) { const j = si.getComponent(i, k), w = sw.getComponent(i, k); if (esp.has(j)) { wt += w; if (w > mx) { mx = w; ib = j; } } }
      if (wt < 0.6) continue; const b = esp.get(ib); v.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).applyMatrix4(sk.boneInverses[ib]);
      if (!pts.has(b)) { pts.set(b, []); hueso.set(b, b); } pts.get(b).push(v.x, v.y, v.z);
    }
  });
  const q = (a, f) => a[Math.min(a.length - 1, Math.max(0, Math.floor(f * (a.length - 1))))], T = [];
  for (const [b, a] of pts) {
    if (a.length < 30) continue;
    const xs = [], ys = [], zs = []; for (let i = 0; i < a.length; i += 3) { xs.push(a[i]); ys.push(a[i + 1]); zs.push(a[i + 2]); }
    xs.sort((m, n) => m - n); ys.sort((m, n) => m - n); zs.sort((m, n) => m - n);
    const cx = (q(xs, 0.03) + q(xs, 0.97)) / 2, cz = (q(zs, 0.03) + q(zs, 0.97)) / 2;
    T.push({ b, cx, cz, rx: (q(xs, 0.97) - q(xs, 0.03)) / 2, rz: (q(zs, 0.97) - q(zs, 0.03)) / 2, y0: q(ys, 0.01), y1: q(ys, 0.99) });
  }
  return T;
}
// (cuánto se mete un punto del mundo, con su grosor r, en el tronco; y hacia dónde se sale: null si está fuera)
const _mi = new THREE.Matrix4(), _lp = new THREE.Vector3();
export function metidoEn(T, p, r) {
  let peor = null;
  for (const t of T) {
    _lp.copy(p).applyMatrix4(_mi.copy(t.b.matrixWorld).invert());
    // (en el espacio del hueso las medidas van con su escala: r, en metros del mundo, se pasa a ese espacio)
    const s = t.b.matrixWorld.getMaxScaleOnAxis(), rr = r / s;
    if (_lp.y < t.y0 - rr || _lp.y > t.y1 + rr) continue;
    const dx = _lp.x - t.cx, dz = _lp.z - t.cz, ax = t.rx + rr, az = t.rz + rr, e = Math.hypot(dx / ax, dz / az);
    if (e >= 1) continue;
    const d = (1 - e) * Math.min(ax, az) * s;
    if (!peor || d > peor.d) { const n = new THREE.Vector3(dx / (ax * ax), 0, dz / (az * az)); if (n.lengthSq() < 1e-12) n.set(0, 0, 1); n.transformDirection(t.b.matrixWorld); peor = { d, n }; }
  }
  return peor;
}
export function mecanicaReal(scene, clip) {
  if (clip.duration < 0.02) return 0;
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const T = scene.userData._tronco ||= troncoDe(scene); if (!T.length) return 0;
  const conGiroBrazo = !!Object.keys(B).find(n => /ForeArmTwist/.test(n));
  const guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone()]); });
  scene.updateMatrixWorld(true);
  // (el reposo: la mano sobre el antebrazo y el pie respecto a la pierna)
  const W = (o) => o.getWorldQuaternion(new THREE.Quaternion()), Pw = (o) => o.getWorldPosition(new THREE.Vector3());
  const lados = ['Left', 'Right'].map(s => ({ s, A: B[s + 'Arm'], F: B[s + 'ForeArm'], H: B[s + 'Hand'], L: B[s + 'Leg'], P: B[s + 'Foot'], D: B[s + 'ToeBase'] })).filter(x => x.A && x.F && x.H);
  for (const x of lados) {
    x.pal = palmaDe(scene, x.H);
    // (la mano en reposo respecto al antebrazo, que es la muñeca recta; y el eje del antebrazo, en su espacio)
    x.qr0 = W(x.F).invert().multiply(W(x.H)); x.eje = Pw(x.H).sub(Pw(x.F)).applyQuaternion(W(x.F).invert()).normalize();
    if (x.L && x.P && x.D && x.P.parent === x.L) { x.qp0 = x.P.quaternion.clone(); x.f0 = x.D.position.clone().applyQuaternion(x.qp0).normalize(); }   // (el pie en reposo, en el espacio de la pierna)
  }
  // (una sola vez y quieto al final: en bucle, el último fotograma leía la postura del principio y el brazo, la muñeca o el
  // pie saltaban al acabar el golpe —la derecha, 130° de una imagen a la siguiente—)
  const pose = posePara(scene, clip);
  const n = Math.max(2, Math.round(clip.duration * 30) + 1), times = new Float32Array(n);
  const ponMundo = (b, qw) => { b.quaternion.copy(W(b.parent).invert().multiply(qw)); b.updateMatrixWorld(true); };
  const rec = new Map(), arm = lados.map(() => new Float32Array(n * 3)); let cambios = 0;
  const guardaQ = (b, i) => { let a = rec.get(b); if (!a) rec.set(b, a = new Float32Array(n * 4)); const q = b.quaternion; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) a.set([-q.x, -q.y, -q.z, -q.w], i * 4); else a.set([q.x, q.y, q.z, q.w], i * 4); };
  const G = Math.PI / 180, yL = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = Math.min(clip.duration, i / 30); times[i] = t; pose(t); scene.updateMatrixWorld(true);
    for (const x of lados) {
      // (1) la muñeca: el giro de la mano respecto al antebrazo, desde su reposo (recta), partido en el que gira sobre el
      // eje del antebrazo (eso es del antebrazo: palmaFuera) y el que la dobla; el que la dobla, como mucho MECA.muneca
      {
        const qF = W(x.F), D = qF.clone().invert().multiply(W(x.H)).multiply(x.qr0.clone().invert()), e = x.eje;
        const dt = D.x * e.x + D.y * e.y + D.z * e.z, tw = new THREE.Quaternion(e.x * dt, e.y * dt, e.z * dt, D.w); if (tw.lengthSq() < 1e-12) tw.identity(); tw.normalize();
        const sw = D.clone().multiply(tw.clone().invert()), a = 2 * Math.acos(Math.min(1, Math.abs(sw.w)));
        if (a > MECA.muneca * G) {
          // (sin meter los dedos en el cuerpo: en el saque del de siempre, la muñeca muy doblada al botar la pelota los apartaba
          // del muslo y, enderezada, la punta de los dedos entraba 6 cm. Si queda más metida, la muñeca se deja como estaba)
          const dedos = () => { if (!x.pal) return 0; let m = 0; for (const [q, r] of [[x.pal.c.clone().applyMatrix4(x.H.matrixWorld), 0.022], [x.pal.c.clone().addScaledVector(x.pal.d, x.pal.largo * 0.9).applyMatrix4(x.H.matrixWorld), 0.015]]) { const k = metidoEn(T, q, r); if (k && k.d > m) m = k.d; } return m; };
          const antes = dedos(), qH0 = x.H.quaternion.clone(), sw2 = new THREE.Quaternion().slerp(sw, MECA.muneca * G / a);
          ponMundo(x.H, qF.multiply(sw2.multiply(tw)).multiply(x.qr0));
          if (dedos() > antes + 0.005) { x.H.quaternion.copy(qH0); x.H.updateMatrixWorld(true); } else cambios++;
        }
      }
      // (2) el tobillo: el giro del pie respecto a la pierna, partido en lo que mueve la punta del pie (arriba-abajo y a
      // los lados) y lo que lo pone de canto; cada uno, dentro de su tope
      if (x.qp0) {
        const D = x.P.quaternion.clone().multiply(x.qp0.clone().invert()), f0 = x.f0;
        const dt = D.x * f0.x + D.y * f0.y + D.z * f0.z, tw = new THREE.Quaternion(f0.x * dt, f0.y * dt, f0.z * dt, D.w); if (tw.lengthSq() < 1e-12) tw.identity(); tw.normalize();
        const sw = D.clone().multiply(tw.clone().invert()), f = f0.clone().applyQuaternion(sw);
        let ca = 2 * Math.atan2(tw.x * f0.x + tw.y * f0.y + tw.z * f0.z, tw.w); if (ca > Math.PI) ca -= 2 * Math.PI; if (ca < -Math.PI) ca += 2 * Math.PI;
        // (los ejes de la pierna: «lat», el de la bisagra del tobillo; hacia la pierna, +y, la punta baja)
        const lat = new THREE.Vector3().crossVectors(f0, yL).normalize(), ld = Math.asin(Math.max(-1, Math.min(1, f.dot(lat))));
        const fs = f.clone().addScaledVector(lat, -f.dot(lat)).normalize(), ab = Math.atan2(new THREE.Vector3().crossVectors(f0, fs).dot(lat), f0.dot(fs));
        const sAb = new THREE.Vector3().crossVectors(f0, yL).dot(lat) > 0 ? 1 : -1;   // (hacia dónde gira la punta al bajar)
        const abC = Math.max(-MECA.arriba * G, Math.min(MECA.abajo * G, ab * sAb)) * sAb, ldC = Math.max(-MECA.lado * G, Math.min(MECA.lado * G, ld)), caC = Math.max(-MECA.canto * G, Math.min(MECA.canto * G, ca));
        if (Math.abs(abC - ab) > 1e-3 || Math.abs(ldC - ld) > 1e-3 || Math.abs(caC - ca) > 1e-3) {
          const fN = f0.clone().applyAxisAngle(lat, abC); const ej = new THREE.Vector3().crossVectors(lat, fN).normalize(); fN.applyAxisAngle(ej, -ldC);
          const swN = new THREE.Quaternion().setFromUnitVectors(f0, fN.normalize()), twN = new THREE.Quaternion().setFromAxisAngle(f0, caC);
          x.P.quaternion.copy(swN.multiply(twN).multiply(x.qp0)); x.P.updateMatrixWorld(true); cambios++;
        }
      }
    }
    // (3) el brazo fuera del tronco: lo más metido de la muñeca, la palma, la punta de los dedos, medio antebrazo y el codo
    // (solo en el cuerpo nuevo, con hueso de giro en el antebrazo: en el de siempre, de cabeza grande y tripa redonda, la elipse
    // del tronco engañaba y el empuje metía el antebrazo 10 cm en la tripa en el gancho; sin él sale limpio)
    if (!globalThis.__sinEmpuje && conGiroBrazo) lados.forEach((x, k) => {
      const S = Pw(x.A);
      const mide = () => {
        const Wm = Pw(x.H), E = Pw(x.F), pts = [[Wm, 0.03], [Wm.clone().lerp(E, 0.5), 0.035], [E, 0.04]];
        if (x.pal) { pts.push([x.pal.c.clone().applyMatrix4(x.H.matrixWorld), 0.022]); pts.push([x.pal.c.clone().addScaledVector(x.pal.d, x.pal.largo * 0.9).applyMatrix4(x.H.matrixWorld), 0.015]); }
        let pe = null; for (const [p, r] of pts) { const m = metidoEn(T, p, r); if (m && (!pe || m.d > pe.d)) pe = { ...m, p }; } return pe;
      };
      for (let it = 0; it < 3; it++) {
        const peor = mide(); if (!peor) break;
        // (con la mano ya cruzada al otro lado del cuerpo, «afuera» por la elipse del tronco es seguir cruzando y arrastrar el
        // antebrazo por la tripa —el gancho del de siempre, 10 cm—: entonces se aparta hacia delante)
        { const C = Pw(B.Spine1 || x.A.parent), lado = S.clone().sub(C), rel = peor.p.clone().sub(C); lado.y = 0; rel.y = 0;
          if (lado.lengthSq() > 1e-8 && rel.dot(lado) < 0) peor.n = new THREE.Vector3(0, 0, 1).transformDirection(scene.matrixWorld); }
        const v = peor.p.clone().sub(S), ax = new THREE.Vector3().crossVectors(v, peor.n), sl = ax.length(); if (sl < 1e-5) break;
        const th = Math.min(0.35, (peor.d + 0.005) / sl); ax.normalize();
        const W0 = W(x.A);
        ponMundo(x.A, new THREE.Quaternion().setFromAxisAngle(ax, th).multiply(W(x.A))); scene.updateMatrixWorld(true);
        // (sin empeorar: con la mano ya cruzada al otro lado —el gancho del de siempre—, «afuera» era seguir cruzando y el
        // antebrazo entraba 10 cm en la tripa. Si al apartarlo otra parte queda más metida, se deshace y se deja como estaba)
        const tras = mide(); if (tras && tras.d >= peor.d - 1e-4) { ponMundo(x.A, W0); scene.updateMatrixWorld(true); break; }
        const loc = ax.clone().transformDirection(_mi.copy(x.A.parent.matrixWorld).invert()).multiplyScalar(th);
        arm[k][i * 3] += loc.x; arm[k][i * 3 + 1] += loc.y; arm[k][i * 3 + 2] += loc.z; cambios++;
      }
    });
    for (const x of lados) { guardaQ(x.H, i); if (x.qp0) guardaQ(x.P, i); }
  }
  if (!cambios) { for (const [b, qq, p] of guarda) { b.quaternion.copy(qq); b.position.copy(p); } scene.updateMatrixWorld(true); return 0; }
  // (el apartado del brazo, suave: lo de cada imagen se reparte a las de alrededor, que empiezan a apartarlo antes y lo
  // devuelven después, sin tirones)
  const suave = arm.map(a => { const o = new Float32Array(a.length); for (let i = 0; i < n; i++) { let wx = 0, wy = 0, wz = 0, ws = 0; for (let d = -4; d <= 4; d++) { const j = i + d; if (j < 0 || j >= n) continue; const w = 5 - Math.abs(d); wx += a[j * 3] * w; wy += a[j * 3 + 1] * w; wz += a[j * 3 + 2] * w; ws += w; }
    // (sin quedarse corto donde hacía falta: como mínimo lo de esa imagen)
    const l0 = Math.hypot(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]), l1 = Math.hypot(wx, wy, wz) / ws, k = l1 > 1e-6 && l0 > l1 ? l0 / l1 : 1; o.set([wx / ws * k, wy / ws * k, wz / ws * k], i * 3); } return o; });
  const recA = lados.map(() => new Float32Array(n * 4));
  for (let i = 0; i < n; i++) {
    pose(times[i]); for (const [b, a] of rec) b.quaternion.fromArray(a, i * 4); scene.updateMatrixWorld(true);
    lados.forEach((x, k) => {
      const v = new THREE.Vector3().fromArray(suave[k], i * 3), l = v.length();
      if (l > 1e-6) { const rq = new THREE.Quaternion().setFromAxisAngle(v.divideScalar(l), l); x.A.quaternion.premultiply(rq); }
      const q = x.A.quaternion, a = recA[k]; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) a.set([-q.x, -q.y, -q.z, -q.w], i * 4); else a.set([q.x, q.y, q.z, q.w], i * 4);
    });
  }
  for (const [b, qq, p] of guarda) { b.quaternion.copy(qq); b.position.copy(p); } scene.updateMatrixWorld(true);
  const pon = (b, a) => { const nm = b.name + '.quaternion', tr = new THREE.QuaternionKeyframeTrack(nm, times.slice(), a), j = clip.tracks.findIndex(x => x.name === nm); if (j >= 0) clip.tracks[j] = tr; else clip.tracks.push(tr); };
  for (const [b, a] of rec) pon(b, a);
  lados.forEach((x, k) => pon(x.A, recA[k]));
  return cambios;
}
// Los dedos abiertos esperando la pelota (el autor, 2 de diciembre de 2026, con sus fotos: el que espera, las manos delante
// de la cintura, abiertas). Solo en los cuerpos con huesos en los dedos, el pelotari nuevo: en su reposo cada dedo va
// doblado unos 20-25° en cada nudillo y la mano parecía medio cerrada. Aquí se estiran hasta dejar «resto» de lo que
// traen (relajados, no tiesos), en los clips que no mueven los dedos: la espera y los golpes hechos a mano. El pulgar,
// solo en sus dos últimas falanges: la primera lo separa de la palma y ya va bien
const DEDOS_ABIERTOS = /^(Ready|Idle|Still|Shuffle[LR]|Low|DejadaBaja|BotePronto|Besagain)L?$/;
export function dedosAbiertos(scene, clips, resto = 0.25) {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  if (!B.RightHandIndex1 || !B.LeftHandIndex1) return 0;
  const guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone()]); });
  scene.updateMatrixWorld(true);
  const Pw = (o) => o.getWorldPosition(new THREE.Vector3()), W = (o) => o.getWorldQuaternion(new THREE.Quaternion());
  const abiertos = [];
  for (const s of ['Right', 'Left']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) {
    const h = [B[s + 'Hand'], B[s + 'Hand' + f + '1'], B[s + 'Hand' + f + '2'], B[s + 'Hand' + f + '3']];
    if (h.some(x => !x)) continue;
    let ultimo = null;   // (el giro del nudillo de antes, en el espacio de su hueso: para la última falange, que no tiene hijo)
    for (let k = 1; k <= 3; k++) {
      const b = h[k], hijo = h[k + 1];
      let R;
      if (hijo) {
        const dP = Pw(b).sub(Pw(h[k - 1])).normalize(), dK = Pw(hijo).sub(Pw(b)).normalize(), eje = dK.clone().cross(dP), a = dK.angleTo(dP);
        if (eje.lengthSq() < 1e-10 || a < 0.01) { ultimo = null; continue; }
        R = new THREE.Quaternion().setFromAxisAngle(eje.normalize(), a * (1 - resto));
        ultimo = R.clone().premultiply(W(b.parent).invert()).multiply(W(b.parent));   // (en el espacio del padre de b)
      } else if (ultimo) R = W(b.parent).multiply(ultimo).multiply(W(b.parent).invert());   // (el mismo giro, una falange más allá)
      else continue;
      if (f === 'Thumb' && k === 1) continue;
      // (el giro en el mundo, pasado al espacio del hueso: nuevo local = padre⁻¹ · R · padre · local)
      const P = W(b.parent); b.quaternion.premultiply(P.clone().invert().multiply(R).multiply(P)); b.updateMatrixWorld(true);
      abiertos.push([b, b.quaternion.clone()]);
    }
  }
  for (const [b, q] of guarda) b.quaternion.copy(q); scene.updateMatrixWorld(true);
  let n = 0;
  for (const c of clips) {
    if (!DEDOS_ABIERTOS.test(c.name) || c.tracks.some(t => /Hand(Index|Middle|Ring|Pinky|Thumb)\d\.quaternion$/.test(t.name))) continue;
    for (const [b, q] of abiertos) c.tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', [0, Math.max(0.01, c.duration)], [...q.toArray(), ...q.toArray()]));
    n++;
  }
  return n;
}
// Nada por debajo del suelo (el autor, 2 dic 2026: «atraviesa el suelo con las manos»). En el cuerpo nuevo, las manos se
// metían en el suelo hasta 27 cm al caer de la estirada y apoyarse para levantarse, y los pies de 1 a 6 cm en la espera y en
// los golpes bajos, con las rodillas dobladas. En cada imagen se mide lo más bajo de la piel de cada mano (y antebrazo) y de
// cada pie y, si queda por debajo del suelo, se sube con el brazo o la pierna doblando el codo o la rodilla —el hombro y la
// cadera se quedan donde están: la altura del cuerpo y el sitio del golpe no cambian—. Lo que se sube se reparte por las
// imágenes de alrededor, sin tirones, y en los que dan vueltas, dando la vuelta al ciclo
const SUELO_BUCLE = /^(Walk|Run|Sprint|Shuffle[LR]|Lateral[LR]|Ready|Idle|Still)$/;
// (en qué punto de su ciclo, de 0 a 1, va más adelantado el pie izquierdo en andar, correr y esprintar: medido en el cuerpo nuevo,
// con la distancia de un pie a otro a lo largo del ciclo; play, para cambiar de uno a otro sin cambiar de paso)
const PASO_PICO = { Walk: 0.25, Run: 0.23, Sprint: 0.0 };
export function sinSuelo(scene, clips, fit = 1) {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const miembros = [];
  for (const s of ['Left', 'Right']) {
    if (B[s + 'Arm'] && B[s + 'ForeArm'] && B[s + 'Hand']) miembros.push({ A: B[s + 'Arm'], F: B[s + 'ForeArm'], H: B[s + 'Hand'], re: new RegExp(s + '(Hand|ForeArm)') });
    if (B[s + 'UpLeg'] && B[s + 'Leg'] && B[s + 'Foot']) miembros.push({ A: B[s + 'UpLeg'], F: B[s + 'Leg'], H: B[s + 'Foot'], re: new RegExp(s + '(Foot|Toe|Leg)'), pie: true });
  }
  if (!miembros.length) return 0;
  // (de cada uno, puntos de su piel pegados a su hueso de más peso —como mucho 60 por hueso—, en el espacio de ese hueso: se
  // miden sin calcular la piel entera, que en el móvil tardaba segundos)
  const mallas = []; scene.traverse(o => { if (o.isSkinnedMesh) mallas.push(o); });
  scene.updateMatrixWorld(true);
  for (const x of miembros) x.pts = [];
  for (const m of mallas) {
    const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, pos = m.geometry.attributes.position, n = pos.count, porHueso = new Map();
    for (let i = 0; i < n; i++) {
      let bk = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bk = si.getComponent(i, k); } }
      const hb = m.skeleton.bones[bk]; if (!hb || !miembros.some(x => x.re.test(hb.name))) continue;
      let l = porHueso.get(bk); if (!l) porHueso.set(bk, l = []); l.push(i);
    }
    for (const [bk, l] of porHueso) {
      const hb = m.skeleton.bones[bk], x = miembros.find(x => x.re.test(hb.name)), paso = Math.max(1, Math.ceil(l.length / 60));
      // (del vértice al hueso, en la postura con que se pegó la piel; y de vuelta, del hueso al mundo con la malla donde está)
      const aHueso = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[bk], m.bindMatrix), aMundo = new THREE.Matrix4().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse);
      for (let j = 0; j < l.length; j += paso) x.pts.push(hb, aMundo, new THREE.Vector3().fromBufferAttribute(pos, l[j]).applyMatrix4(aHueso));
    }
  }
  const guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone()]); });
  const W = (o) => o.getWorldQuaternion(new THREE.Quaternion()), Pw = (o) => o.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3(), mm = new THREE.Matrix4();
  const ponMundo = (b, qw) => { b.quaternion.copy(W(b.parent).invert().multiply(qw)); b.updateMatrixWorld(true); };
  const bajo = (x) => { let y = Infinity; const P = x.pts; for (let j = 0; j < P.length; j += 3) { v.copy(P[j + 2]).applyMatrix4(mm.multiplyMatrices(P[j + 1], P[j].matrixWorld)); if (v.y < y) y = v.y; } return y; };
  const vuelve = (x, qA, qF, qH) => { x.A.quaternion.copy(qA); x.F.quaternion.copy(qF); x.H.quaternion.copy(qH); x.A.updateMatrixWorld(true); };
  // (la mano o el pie, subido «dy» con dos huesos y el hombro quieto: primero se dobla el codo o la rodilla sobre su bisagra lo
  // justo para la nueva distancia, sin girar el antebrazo sobre sí mismo; luego todo el brazo, lo mínimo, hacia el sitio
  // nuevo. Así el codo sigue donde estaba de una imagen a la siguiente, sin vueltas de golpe. Con el brazo o la pierna rectos,
  // la bisagra es la de la última vez que se vio doblado, guardada en el espacio del antebrazo o la espinilla)
  const sube = (x, dy) => {
    const qH = W(x.H), S = Pw(x.A), E = Pw(x.F), H = Pw(x.H), a = S.distanceTo(E), b = E.distanceTo(H), T = H.clone(); T.y += dy;
    const d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, S.distanceTo(T)));
    const eS = S.clone().sub(E), eH = H.clone().sub(E), cur = eS.angleTo(eH), want = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
    const nh = new THREE.Vector3().crossVectors(eS, eH), sn = nh.length() / (a * b || 1);
    if (sn > 0.1) { nh.normalize(); x.nl = nh.clone().applyQuaternion(W(x.F).invert()); } else if (x.nl) nh.copy(x.nl).applyQuaternion(W(x.F)); else nh.set(1, 0, 0).applyQuaternion(W(x.F));
    if (Math.abs(want - cur) > 1e-5) ponMundo(x.F, new THREE.Quaternion().setFromAxisAngle(nh, want - cur).multiply(W(x.F)));
    const H2 = Pw(x.H).sub(S), Tl = T.clone().sub(S);
    if (H2.lengthSq() > 1e-10 && Tl.lengthSq() > 1e-10) ponMundo(x.A, new THREE.Quaternion().setFromUnitVectors(H2.normalize(), Tl.normalize()).multiply(W(x.A)));
    // (y el pie, mirando adonde miraba: la planta no se tuerce y la punta no se clava al doblar la rodilla)
    if (x.pie) ponMundo(x.H, qH);
  };

  const marg = 0.008 / fit; let total = 0;
  for (const clip of clips) {
    if (clip.duration < 0.02) continue;
    const pose = posePara(scene, clip);
    const n = Math.max(2, Math.round(clip.duration * 30) + 1), times = new Float32Array(n); for (let i = 0; i < n; i++) times[i] = clip.duration * i / (n - 1);
    // (1) lo que hay que subir cada uno en cada imagen
    const sub = miembros.map(() => new Float32Array(n)); let algo = false;
    for (let i = 0; i < n; i++) {
      pose(times[i]); scene.updateMatrixWorld(true);
      miembros.forEach((x, k) => {
        let y = bajo(x); if (y >= -marg * 0.5) return;
        const qA = x.A.quaternion.clone(), qF = x.F.quaternion.clone(), qH = x.H.quaternion.clone(); let dy = 0;
        // (si subirlo más no lo saca —el brazo ya estirado, o lo que queda dentro es el codo—, se queda en lo último que ayudó)
        const y00 = y; for (let it = 0; it < 4 && y < -marg * 0.5; it++) { const y0 = y, dy0 = dy; dy = Math.min(dy + marg - y, 2 * (marg - y00)); vuelve(x, qA, qF, qH); sube(x, dy); y = bajo(x); if (y <= y0 + 1e-5) { dy = dy0; break; } }
        vuelve(x, qA, qF, qH); sub[k][i] = dy; algo = true;
      });
    }
    if (!algo) continue;
    // (2) repartido: cada imagen, la media de las de alrededor, sin quedarse corta donde hacía falta. Cuanto más hay que subir,
    // más imágenes antes empieza: al caer de la estirada la mano bajaba 30 cm en una décima y el codo se doblaba de golpe
    const ciclo = SUELO_BUCLE.test(clip.name), m = ciclo ? n - 1 : n;
    const suave = sub.map(a => { let mx = 0; for (const z of a) mx = Math.max(mx, z); const r = Math.max(5, Math.min(14, Math.round(mx * fit / 0.022)));
      const o = new Float32Array(n); for (let i = 0; i < m; i++) { let s = 0, ws = 0; for (let d = -r; d <= r; d++) { let j = i + d; if (ciclo) j = (j + m) % m; else if (j < 0 || j >= n) continue; const w = r + 1 - Math.abs(d); s += a[j] * w; ws += w; } o[i] = Math.max(a[i], s / ws * (r > 5 ? 1.3 : 1.6)); } if (ciclo) o[n - 1] = o[0]; return o; });
    // (3) puesto y guardado: los dos huesos de cada miembro que se ha subido
    const rec = new Map();
    for (let i = 0; i < n; i++) {
      pose(times[i]); scene.updateMatrixWorld(true);
      miembros.forEach((x, k) => {
        if (!sub[k].some(z => z > 0)) return;
        if (suave[k][i] > 1e-6) sube(x, suave[k][i]);
        for (const b of [x.A, x.F, x.H]) { let a = rec.get(b); if (!a) rec.set(b, a = new Float32Array(n * 4)); const q = b.quaternion; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) a.set([-q.x, -q.y, -q.z, -q.w], i * 4); else a.set([q.x, q.y, q.z, q.w], i * 4); }
      });
    }
    for (const [b, a] of rec) { const nm = b.name + '.quaternion', tr = new THREE.QuaternionKeyframeTrack(nm, times.slice(), a), j = clip.tracks.findIndex(t => t.name === nm); if (j >= 0) clip.tracks[j] = tr; else clip.tracks.push(tr); }
    total++;
  }
  for (const [b, q, p] of guarda) { b.quaternion.copy(q); b.position.copy(p); } scene.updateMatrixWorld(true);
  return total;
}
// EL TOBILLO, DENTRO DE LO HUMANO (6 dic 2026, el autor: «asegurarte de que todas las posiciones y movimientos son capaces de
// realizarlas un ser humano… que los ángulos no sean extremados»). En el cuerpo nuevo, en cada imagen de cada clip ya hecho
// —después de sinSuelo, sobre lo que de verdad se ve—, el ángulo entre la espinilla y el pie: de pie, unos 90; una persona,
// de 65 (la punta arriba, con la rodilla muy doblada) a 140 (de puntillas, unos 50° de más). En el saque, al salir tras el
// golpe, el pie de delante se estiraba hasta 167. Si se pasa, el pie gira sobre el tobillo lo que sobra
export function tobilloHumano(scene, clips, [lo, hi] = [65, 140]) {
  const B = {}; scene.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
  const piernas = ['Left', 'Right'].filter(s => B[s + 'Leg'] && B[s + 'Foot'] && B[s + 'ToeBase']).map(s => ({ L: B[s + 'Leg'], F: B[s + 'Foot'], T: B[s + 'ToeBase'] }));
  if (!piernas.length) return 0;
  const guarda = []; scene.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone()]); });
  const Pw = (o) => o.getWorldPosition(new THREE.Vector3()), W = (o) => o.getWorldQuaternion(new THREE.Quaternion()), G = 180 / Math.PI;
  let total = 0;
  for (const clip of clips) {
    if (clip.duration < 0.02) continue;
    const pose = posePara(scene, clip), n = Math.max(2, Math.round(clip.duration * 30) + 1), times = new Float32Array(n);
    for (let i = 0; i < n; i++) times[i] = clip.duration * i / (n - 1);
    const corr = piernas.map(() => new Float32Array(n)); let algo = false;
    for (let i = 0; i < n; i++) {
      pose(times[i]); scene.updateMatrixWorld(true);
      piernas.forEach((x, k) => { const F = Pw(x.F), a = Pw(x.L).sub(F).angleTo(Pw(x.T).sub(F)) * G; if (a > hi) { corr[k][i] = hi - a - 0.5; algo = true; } else if (a < lo) { corr[k][i] = lo - a + 0.5; algo = true; } });
    }
    if (!algo) continue;
    // (girado sobre el eje del tobillo, el perpendicular a la espinilla y al pie: girar «a» grados abre el ángulo «a» grados)
    const rec = piernas.map(() => new Float32Array(n * 4));
    for (let i = 0; i < n; i++) {
      pose(times[i]); scene.updateMatrixWorld(true);
      piernas.forEach((x, k) => {
        const c = corr[k][i];
        if (c) { const F = Pw(x.F), sh = Pw(x.L).sub(F).normalize(), to = Pw(x.T).sub(F).normalize(), ax = new THREE.Vector3().crossVectors(sh, to);
          if (ax.lengthSq() > 1e-8) { const qw = new THREE.Quaternion().setFromAxisAngle(ax.normalize(), c / G).multiply(W(x.F)); x.F.quaternion.copy(W(x.F.parent).invert().multiply(qw)); } }
        const q = x.F.quaternion, a = rec[k]; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) a.set([-q.x, -q.y, -q.z, -q.w], i * 4); else a.set([q.x, q.y, q.z, q.w], i * 4);
      });
    }
    piernas.forEach((x, k) => { if (!corr[k].some(z => z)) return; const nm = x.F.name + '.quaternion', tr = new THREE.QuaternionKeyframeTrack(nm, times.slice(), rec[k]), j = clip.tracks.findIndex(t => t.name === nm); if (j >= 0) clip.tracks[j] = tr; else clip.tracks.push(tr); });
    total++;
  }
  for (const [b, q, p] of guarda) { b.quaternion.copy(q); b.position.copy(p); } scene.updateMatrixWorld(true);
  return total;
}
// CADA MOVIMIENTO, UNA CURVA (22 dic 2026; el autor: «todavía hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos»). Los
// movimientos vienen con 30 posturas por segundo y entre una y otra cada hueso giraba a velocidad fija, así que en cada postura cambiaba de velocidad
// de golpe, treinta veces por segundo: el pecho, bajando el brazo, a 550 grados por segundo, en la siguiente a 1335 y en la otra a 750. A 60 o a 120
// imágenes por segundo eso es lo que se ve de robot. Aquí, al acabar la carga, cada giro se vuelve a dibujar como una curva con inercia —cada instante,
// con lo que hay a su alrededor— y con posturas de sobra: 120 por segundo en los golpes y 60 en lo demás. El tronco, que pesa, más suave; los brazos y
// los pies, menos, para que el golpe siga siendo un latigazo y la pisada no patine. Los extremos no se mueven, y los que dan vueltas, siguen cerrados
const CURVA = { tronco: 0.034, brazo: 0.016, pierna: 0.018, pie: 0.014 };   // (cuánto a cada lado se mira, en s)
function curvaViva(clip, vuelta, fps) {
  const dur = clip.duration; if (!(dur > 0.1) || clip.userData?.pingpong) return clip; const n = Math.max(4, Math.round(dur * fps) + 1), h = dur / (n - 1);
  for (const tr of clip.tracks) { const z = tr.getValueSize(), giro = z === 4; if (!giro && !/\.position$/.test(tr.name) || tr.times.length < 4) continue;
    const v0 = tr.values; let quieto = true; for (let i = z; i < v0.length && quieto; i++) if (Math.abs(v0[i] - v0[i % z]) > 1e-4) quieto = false; if (quieto) continue;
    const s = /(Foot|Toe)/.test(tr.name) ? CURVA.pie : /Leg/.test(tr.name) ? CURVA.pierna : /(Shoulder|Arm|Hand)/.test(tr.name) ? CURVA.brazo : CURVA.tronco;
    const I = tr.createInterpolant(), V = new Float32Array(n * z), O = new Float32Array(n * z), T = new Float32Array(n);
    for (let i = 0; i < n; i++) { T[i] = i * h; V.set(I.evaluate(Math.min(dur, i * h)), i * z); if (giro && i) { let d = 0; for (let k = 0; k < 4; k++) d += V[i * 4 + k] * V[i * 4 - 4 + k]; if (d < 0) for (let k = 0; k < 4; k++) V[i * 4 + k] = -V[i * 4 + k]; } }
    // (una vuelta completa puede acabar con el giro en el otro signo: al dar la vuelta se compara con ese)
    let sg = 1; if (vuelta && giro) { let d = 0; for (let k = 0; k < 4; k++) d += V[k] * V[(n - 1) * 4 + k]; if (d < 0) sg = -1; }
    const m = Math.max(1, Math.ceil(2.6 * s / h)), W = []; let W1 = 0; for (let j = -m; j <= m; j++) { const w = Math.exp(-0.5 * (j * h / s) ** 2); W.push(w); W1 += w; }
    for (let i = 0; i < n; i++) for (let k = 0; k < z; k++) { let q = 0;
      for (let j = -m; j <= m; j++) { let i2 = i + j, x; if (vuelta) { const L = n - 1; let u = 1; if (i2 < 0) { i2 += L; u = sg; } else if (i2 > L) { i2 -= L; u = sg; } x = V[i2 * z + k] * u; }
        else x = i2 < 0 ? 2 * V[k] - V[Math.min(n - 1, -i2) * z + k] : i2 > n - 1 ? 2 * V[(n - 1) * z + k] - V[Math.max(0, 2 * (n - 1) - i2) * z + k] : V[i2 * z + k];
        q += x * W[j + m]; } O[i * z + k] = q / W1; }
    if (giro) for (let i = 0; i < n; i++) { const l = Math.hypot(O[i * 4], O[i * 4 + 1], O[i * 4 + 2], O[i * 4 + 3]) || 1; for (let k = 0; k < 4; k++) O[i * 4 + k] /= l; }
    tr.times = T; tr.values = O; }
  return clip;
}
// CADA VUELTA, CERRADA A CUALQUIER VELOCIDAD DE PANTALLA (22 dic 2026; el autor, en el ordenador: «muchísimos parpadeos»). seamless quita el último
// fotograma cuando repite el primero: a 30 imágenes por segundo, justo; pero a 60, 120 o 240, el paso entero que falta entre el último y el primero
// se daba en una sola imagen —el pie, 13 cm de golpe en cada zancada del esprint, 9 en cada paso de lado, 17 en la carrera de los botilleros, 6 en
// la espera de los jueces—. Al final de la carga, a los movimientos que dan vueltas se les pone ese fotograma: una copia del primero, un paso
// después del último. Lo que no cierra aún así (más o menos de un paso) se reparte a lo largo de la vuelta. La prueba: prueba-ritmo R8
const DA_VUELTAS = /^(Walk|Paseo|Run|Sprint|Lateral[LR]|Shuffle[LR]|Idle\w*|Still|Ready|Talk|Sienta\w*)$/;
function cierraVuelta(clip) {
  if (clip.userData?.pingpong) return clip;
  const G = [], q = (tr, i) => new THREE.Quaternion().fromArray(tr.values, i * 4), dur = clip.duration, L = clip.tracks.filter(tr => tr.times.length > 2 && Math.abs(tr.times[tr.times.length - 1] - dur) < 1e-3);
  if (!L.length) return clip; const paso = Math.min(...L.map(tr => tr.times[tr.times.length - 1] - tr.times[tr.times.length - 2]));
  // (cuánto falta para cerrar —hueco— y cuánto se mueve en un paso —paso medio—, en los giros de todo el cuerpo)
  let hueco = 0, anda = 0; for (const tr of L) if (tr.getValueSize() === 4) { const n = tr.times.length; hueco += q(tr, n - 1).angleTo(q(tr, 0)); anda += (q(tr, 0).angleTo(q(tr, 1)) + q(tr, n - 2).angleTo(q(tr, n - 1))) / 2; }
  const r = anda > 1e-4 ? hueco / anda : 0, falta = r > 0.5, reparte = falta ? Math.max(0, (r - 1) / r) : 1;
  for (const tr of L) { const n = tr.times.length, z = tr.getValueSize(), T = tr.times[n - 1] - tr.times[0], v = tr.values;
    if (z === 4) { const D = q(tr, 0).multiply(q(tr, n - 1).invert()); if (D.w < 0) D.set(-D.x, -D.y, -D.z, -D.w); for (let i = 1; i < n; i++) q(tr, i).premultiply(new THREE.Quaternion().slerp(D, reparte * (tr.times[i] - tr.times[0]) / T)).normalize().toArray(v, i * 4); }
    else for (let k = 0; k < z; k++) { const d = (v[k] - v[(n - 1) * z + k]) * reparte; for (let i = 1; i < n; i++) v[i * z + k] += d * (tr.times[i] - tr.times[0]) / T; } }
  if (!falta) return clip;
  for (const tr of L) { const z = tr.getValueSize(); tr.times = Float32Array.from([...tr.times, dur + paso]); const w = new Float32Array(tr.values.length + z); w.set(tr.values); w.set(tr.values.slice(0, z), tr.values.length); tr.values = w; }
  clip.duration = dur + paso; return clip;
}
function seamless(clip) {
  let dup = 0, all = 0, step = Infinity;
  for (const t of clip.tracks) {
    const n = t.times.length; if (n < 3) continue;
    const vs = t.getValueSize(), v = t.values; all++; step = Math.min(step, t.times[n - 1] - t.times[n - 2]);
    let same = true; for (let k = 0; k < vs; k++) if (Math.abs(v[k] - v[(n - 1) * vs + k]) > 2e-3 * Math.max(1, Math.abs(v[k]))) same = false;
    if (same) dup++;
  }
  // (si sus claves no empiezan en el 0 —la carrera y el andar de Meshy empiezan a las 3 centésimas—, la primera postura se
  // quedaba quieta una imagen al volver a empezar: un tropiezo en cada zancada. Se corre al 0; si el último fotograma repite
  // el primero, el bucle da la vuelta justo ahí, y si no, se añade una copia del primero un paso después del último, para
  // que pase de uno a otro sin pararse)
  const t0 = Math.min(...clip.tracks.map(t => t.times[0]));
  if (t0 > 1e-4 && isFinite(step)) {
    // (cada pista con su propia copia de los tiempos: el cargador de glTF comparte la misma lista entre varias pistas y, sin
    // copiarla, se corría una vez por cada una)
    for (const tr of clip.tracks) { tr.times = Float32Array.from(tr.times); tr.shift(-t0); }
    if (!all || dup < all * 0.7) for (const tr of clip.tracks) {
      const n = tr.times.length, vs = tr.getValueSize(), T = new Float32Array(n + 1), V = new tr.values.constructor(tr.values.length + vs);
      T.set(tr.times); T[n] = tr.times[n - 1] + step; V.set(tr.values); V.set(tr.values.subarray(0, vs), n * vs); tr.times = T; tr.values = V;
    }
    clip.duration = Math.max(...clip.tracks.map(t => t.times[t.times.length - 1])); return clip;
  }
  if (!all || dup < all * 0.7 || !isFinite(step)) return clip;
  const end = clip.duration - step;
  for (const tr of clip.tracks) if (tr.times[tr.times.length - 1] > end + 1e-4) tr.trim(0, end);
  clip.duration = end; return clip;
}
// recorta un clip muestreándolo (así ningún hueso se queda sin pista aunque no tenga claves en ese tramo)
function cutClip(clip, name, t0, t1, flatHips, fps = 30) {
  const n = Math.max(2, Math.round((t1 - t0) * fps) + 1), tracks = [];
  for (const tr of clip.tracks) {
    const I = tr.createInterpolant(), vs = tr.getValueSize(), times = new Float32Array(n), values = new Float32Array(n * vs);
    for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * i / (n - 1); times[i] = t - t0; values.set(I.evaluate(t), i * vs); }
    // la cadera no sube: el salto del clip se quedaría encima del salto del juego (sí baja, al agacharse)
    if (flatHips && /Hips\.position$/.test(tr.name)) { const [x0, y0, z0] = values; for (let i = 0; i < n; i++) { values[i * 3] = x0; values[i * 3 + 1] = Math.min(values[i * 3 + 1], y0); values[i * 3 + 2] = z0; } }
    tracks.push(new tr.constructor(tr.name, times, values));
  }
  return new THREE.AnimationClip(name, t1 - t0, tracks);
}
// (la charla, más tranquila: cada hueso se acerca a su postura media del clip, el cuerpo, la cadera y la cabeza a menos de
// la mitad de su vaivén y los brazos casi enteros. El clip de charlar de Meshy balancea todo el cuerpo de un lado a otro, y
// con la cámara de cerca en las charlas se notaba demasiado: «a veces los personajes se balancean demasiado al hablar»,
// 16 de noviembre de 2026. La media mantiene la postura y el bucle sigue sin salto, porque principio y final se acercan igual)
const _qm = new THREE.Quaternion(), _qa = new THREE.Quaternion();
function calmaClip(clip, kCuerpo = 0.4, kBrazos = 0.8, kHueso = null) {
  for (const tr of clip.tracks) {
    const k = kHueso?.(tr.name) ?? (/(Shoulder|Arm|Hand)/i.test(tr.name) ? kBrazos : kCuerpo), v = tr.values, n = tr.times.length;
    if (/\.quaternion$/.test(tr.name)) {
      let x = 0, y = 0, z = 0, w = 0;
      for (let i = 0; i < n; i++) { const j = i * 4, sg = v[j] * v[0] + v[j + 1] * v[1] + v[j + 2] * v[2] + v[j + 3] * v[3] < 0 ? -1 : 1; x += sg * v[j]; y += sg * v[j + 1]; z += sg * v[j + 2]; w += sg * v[j + 3]; }
      _qm.set(x, y, z, w).normalize();
      for (let i = 0; i < n; i++) { _qa.fromArray(v, i * 4); _qa.copy(_qm.clone().slerp(_qa, k)).toArray(v, i * 4); }
    } else if (/\.position$/.test(tr.name)) {
      const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) m[c] += v[i * 3 + c] / n;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) v[i * 3 + c] = m[c] + (v[i * 3 + c] - m[c]) * k;
    }
  }
  return clip;
}
// LA CHARLA, TRANQUILA. El autor, 20 de noviembre de 2026, por la noche: «Al hablar con los personajes del juego, con los
// vecinos, hacen un movimiento de oscilación demasiado exagerado que no me gusta. Prefiero que estén en reposo o que le
// añadas una animación de hablar que sea mucho más tranquila». La charla de Meshy gira el cuerpo entero de un lado a otro
// (visto de lado, pasaba de perfil a casi de espaldas) y levanta el brazo hacia delante. Cada hueso se queda en su
// postura media y conserva solo una parte de lo que se movía: la cadera (todo el cuerpo) casi nada, las piernas poco, el
// tronco un cuarto y los brazos, el cuello y la cabeza algo más, para que se vea que habla sin que se balancee
// (y de frente: la postura media de esa charla está girada unos 35° hacia un lado, y el vecino no miraba a quien le
// habla. La cadera, el tronco, el cuello y la cabeza se centran en la postura media de su estar de pie, Idle, que mira al
// frente y está derecha; el reposo del esqueleto no vale, que en algunos se echa hacia atrás)
const mediaQ = (v, n, q) => { let x = 0, y = 0, z = 0, w = 0; for (let i = 0; i < n; i++) { const j = i * 4, sg = v[j] * v[0] + v[j + 1] * v[1] + v[j + 2] * v[2] + v[j + 3] * v[3] < 0 ? -1 : 1; x += sg * v[j]; y += sg * v[j + 1]; z += sg * v[j + 2]; w += sg * v[j + 3]; } return q.set(x, y, z, w).normalize(); };
// (y lo mismo su estar de pie, que en los vecinos es la animación «alerta» de Meshy: mira a un lado y a otro girando todo
// el cuerpo, hasta quedarse casi de espaldas, también entre frase y frase de una charla. Algo menos calmado que la charla)
const K_HABLA = (n) => /Hips/.test(n) ? 0.05 : /(Leg|Foot|Toe)/.test(n) ? 0.1 : /Spine/.test(n) ? 0.22 : /(Neck|Head)/.test(n) ? 0.4 : null;
const K_QUIETO = (n) => /Hips/.test(n) ? 0.08 : /(Leg|Foot|Toe)/.test(n) ? 0.12 : /Spine/.test(n) ? 0.25 : /(Neck|Head)/.test(n) ? 0.45 : null;
// (el centro: la postura de quieto, Still, con la cadera mirando al frente. En los vecinos de Meshy, hasta esa primera
// postura de la «alerta» tiene la cadera girada unos 25° y el vecino nunca quedaba de frente a quien le habla)
function centroCharla(clip, scene) {
  const q = {}; for (const t of clip?.tracks || []) if (/(Hips|Spine|Neck|Head)[^.]*\.quaternion$/.test(t.name)) q[t.name] = mediaQ(t.values, t.times.length, new THREE.Quaternion());
  const hk = Object.keys(q).find(k => /Hips\.quaternion$/.test(k)); let hb = null; scene?.traverse(o => { if (!hb && o.isBone && /Hips$/.test(o.name)) hb = o; });
  if (hk && hb?.parent) {
    scene.updateMatrixWorld(true);
    const P = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().copy(scene.matrixWorld).invert(), hb.parent.matrixWorld).decompose(new THREE.Vector3(), P, new THREE.Vector3());
    const rumbo = (ql) => { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(P.clone().multiply(ql)); return Math.atan2(f.x, f.z); };
    const Qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rumbo(hb.quaternion) - rumbo(q[hk]));
    q[hk] = P.clone().invert().multiply(Qy).multiply(P).multiply(q[hk]);
  }
  return q;
}
// (los brazos, aún más quietos: el autor, la misma noche, «los movimientos también de la mano no me gusta. No quiero que
// tenga tanto balanceo, movimiento con la mano, que sea más sutil»: en la charla, un 15 % de lo que movía; de pie, un 30 %)
function calmaHabla(clip, centro, kHueso = K_HABLA, kBrazos = 0.15) {
  calmaClip(clip, 0.25, kBrazos, kHueso);
  for (const tr of clip.tracks) {
    const r = /(Hips|Spine|Neck|Head)[^.]*\.quaternion$/.test(tr.name) && centro?.[tr.name]; if (!r) continue;
    const d = r.clone().multiply(mediaQ(tr.values, tr.times.length, _qm).invert()), v = tr.values;
    for (let i = 0; i < tr.times.length; i++) _qa.fromArray(v, i * 4).premultiply(d).toArray(v, i * 4);
  }
  return clip;
}
// su textura viene a 2048 px (con todo el detalle); en calidad baja (móviles) se usa a 1024 para no agotar la memoria
let MESHY_TEX = 2048;
export const setMeshyTexMax = (px) => { MESHY_TEX = px; };
// personajes que van con su textura completa (2048 px) aunque se reduzcan las demás: el del jugador y el rival del frontón,
// que se ven de cerca. También en calidad baja: a 1024 se veían borrosos y con fallos de color en la cara y la ropa
const FULL_TEX = new Set();
const MESHY_FILL = 0.3;   // cuánto de su color pone de luz propia cada personaje de Meshy
// (EL TONO DE LOS JUECES DE HERRI PILOTA —26 dic 2026; el autor: «Los jueces son muy pálidos y con poco realismo»—: la piel de su textura es más clara que la
// de los pelotaris —254·192·152 frente a 221·168·139— y lleva el rojo a tope: con la luz encima se quemaba y salía de color crema, sin sombras. Su color
// entero baja lo justo para que su piel quede como la de ellos —TONO_JUEZ, en luz; 0,87 en pantalla—, y su luz propia, lo mismo: el polo deja de brillar
// como un rotulador. Lo vigila tools/prueba-jueces.mjs, J5. __juezAntes: como estaba)
const TONO_JUEZ = 0.74;
export const fullTexFor = (name) => FULL_TEX.add(name);
// la textura de los pelotaris, entera (2048 px) en el ordenador; en el móvil, a 1024 como los demás personajes: con los dos a 2048 el partido pasaba
// de 74 MB de texturas y el iPhone pierde la imagen hacia los 65. Es la que tenían en el iPhone hasta octubre de 2026, cuando se cargaban antes de tiempo
// junto al frontón del pueblo. (Aquí, y no en el partido, desde el 28 dic 2026: «Tu pelotari» —web/pelotari3d.js— carga el mismo modelo, y con otra regla
// el primero en cargarlo dejaba al otro con la textura que no era)
export const nitido = (name) => { if (!(QUALITY === 'low' && globalThis.matchMedia?.('(pointer: coarse)').matches)) fullTexFor(name); };
// la textura de una chica (chicas.js) se monta en un lienzo propio: a 2048 solo si es la del jugador (su avatar es una
// chica de ese modelo); si no, como los demás. Antes tomaba el tamaño de la textura del chico, que es de 2048 cuando el
// avatar del jugador es ese mismo chico, y en el iPhone la rival del frontón salía negra: el lienzo de 2048 de más
// (16 MB, y otros tantos en la tarjeta) era lo que faltaba de memoria para subirla bien
const FULL_CHICA = new Set();
export const chicaTexMax = (name) => (FULL_CHICA.has(name) ? 2048 : MESHY_TEX);
// (la textura de Meshy sin mezclar sus piezas: engine/charLight.js)
export { sharpMap };
// la textura pasa siempre por un lienzo (a su tamaño o reducida): subida tal cual desde la imagen del modelo, en algunos
// iPhone los personajes salían negros, sin color; por el lienzo es el camino que siempre ha funcionado en el móvil
// En el iPhone y en Safari la textura llega como imagen normal (util/glb.js), que sube bien tal cual: si no hay que
// reducirla, se queda como está. Copiarla al lienzo dejaba dos copias en memoria (la imagen, que no se puede cerrar como
// un ImageBitmap, y el lienzo): con los pelotaris a 2048 px eran 32 MB de más y el iPhone cerraba el juego al entrar
function shrinkMap(m, max = MESHY_TEX) {
  const t = m.map, img = t?.image; if (!img || !img.width || t.isCanvasTexture) return;
  const S = Math.min(max, img.width), isImg = typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement;
  if (isImg && S >= img.width) return;
  // (si el iPhone no deja crear el lienzo, por memoria, se queda la textura de siempre: mejor que un personaje sin cargar)
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); if (!g) return; g.drawImage(img, 0, 0, S, S);
  const n = new THREE.CanvasTexture(c); n.colorSpace = t.colorSpace; n.flipY = t.flipY; n.wrapS = t.wrapS; n.wrapT = t.wrapT; n.anisotropy = 4;
  // (la original ya no hace falta: el ImageBitmap se cierra y la imagen se vacía, que si no seguía ocupando memoria)
  m.map = n; m.needsUpdate = true; t.dispose(); if (isImg) img.removeAttribute('src'); else img.close?.();
}
// altura de cada personaje (m): una sola para todo el juego, así el mismo modelo se carga una vez aunque salga como
// jugador, como vecino o en un partido
// (lo que se le quita de cuello a cada uno, en metros: loadMeshy)
// (la chica, con el cuerpo del de rizos y su cabeza puesta a su mismo largo de cuello —tools/pelotari-cabeza.mjs—: lo mismo que él)
const CUELLO_MENOS = Object.fromEntries(['pelotari_nuevo', 'pelotari_nuevo_rojo', ...NUEVOS_COMO_RIZOS].map(k => [k, 0.006]));
const MESHY_H = { explorador: 1.45, exploradora: 1.43, sanfermin: 1.6, pastor: 1.6, osasuna: 1.6, osasuna_fuera: 1.6, pelotari: 1.62, pelotari_rojo: 1.62,
  // (los pelotaris nuevos, de 19-20 años: adultos, a la altura de los vecinos jóvenes; pelota/estiloPelotari.js. Con la
  // talla de los pelotaris de verdad, que suelen pasar del 1,80: el autor, 17 de noviembre de 2026, los veía pequeños
  // frente al frontón, de 10 m)
  // (los de siempre: el cuerpo, de la misma talla que el pelotari, 1,62; la altura cuenta también el pelo, y el moño, la
  // coleta alta o los rizos recogidos suben más que sus rizos: lo que mide cada uno de pies a lo alto del pelo,
  // tools/blender/pelotaris10/esqueleto.py)
  pelotari_inigo: 1.64, pelotari_unai: 1.605, pelotari_mikel: 1.595, pelotari_aitor: 1.587, pelotari_inaki: 1.671, pelotari_ander: 1.628, pelotari_xabier: 1.638, pelotari_jokin: 1.574, pelotari_ekaitz: 1.578, pelotari_julen: 1.595, pelotari_asier: 1.628, pelotari_oihana: 1.549, pelotari_garazi: 1.804, pelotari_maialen: 1.624, pelotari_amaia: 1.955, pelotari_irati: 1.793, pelotari_nahia: 1.615, pelotari_nerea: 1.781, pelotari_leire: 1.611, pelotari_ane: 1.716, pelotari_miren: 1.646, pelotari_uxue: 1.649,
  // (los jueces y el público de su mismo estilo: adultos, algo más altos que los pelotaris, que son chavales)
  juez_hombre: 1.76, juez_mujer: 1.7,
  juez_pilota: 1.799, jueza_pilota: 1.787,   // (y desde el 13 dic, los de Herri Pilota, enteros de Meshy con los movimientos de los pelotaris)
  botillero_patxi: 1.77, botillero_koldo: 1.72, botillero_arantxa: 1.66, botillero_nekane: 1.68, botillero_ainhoa: 1.68, aficion_hombre: 1.74, aficion_mujer: 1.66, aficion_abuelo: 1.68, aficion_abuela: 1.6,
  aficion_joven: 1.74, aficion_chica: 1.66, aficion_gafas: 1.72, aficion_rubia: 1.65, aficion_nino: 1.32,
  // (el público de Herri Pilota, a la altura de su tipo de cuerpo: crowdSprites.js, aficionPilota. El autor, 13 dic: «que se note bien quiénes son
  // personas adultas, personas mayores, niños, adolescentes… esa jerarquía, esa escala»: los niños, de seis o siete años, claramente pequeños; los de
  // quince, casi como los mayores; los de cincuenta, los más altos; y los abuelos, algo más bajos, como con la edad)
  publico_nina: 1.18, publico_nino: 1.22, publico_chica15: 1.60, publico_chico15: 1.68, publico_joven_chico_azul: 1.74, publico_joven_chico_rojo: 1.74,
  publico_joven_chica_roja: 1.63, publico_joven_morena_azul: 1.63, publico_joven_chica_azul: 1.65, publico_joven_rubia_roja: 1.65, publico_mujer50: 1.65, publico_hombre50: 1.77, publico_abuela: 1.55, publico_abuelo: 1.67,
  // (el chico nuevo: el cuerpo, de 1,80; desde el 9 dic, con 1,2 cm más de cuello —el autor: «es como si le faltara cuello»; con 3,5 cm,
  // «demasiado cuello, no tiene sentido»—; la altura cuenta los rizos)
  pelotari_nuevo: 1.812, pelotari_nuevo_rojo: 1.812, pelotari_nuevo_chica1: 1.839, pelotari_nuevo_chica1_rojo: 1.839, pelotari_nuevo_chico1: 1.799, pelotari_nuevo_chico1_rojo: 1.799, pelotari_nuevo_chica2: 1.794, pelotari_nuevo_chica2_rojo: 1.794, pelotari_nuevo_chico2: 1.803, pelotari_nuevo_chico2_rojo: 1.803, pelotari_nuevo_chico3: 1.800, pelotari_nuevo_chico3_rojo: 1.800, pelotari_nuevo_chica3: 1.791, pelotari_nuevo_chica3_rojo: 1.791, pelotari_nuevo_chica4: 1.808, pelotari_nuevo_chica4_rojo: 1.808,
  pelotari_nuevo_chico4: 1.822, pelotari_nuevo_chico4_rojo: 1.822, pelotari_nuevo_chica5: 1.851, pelotari_nuevo_chica5_rojo: 1.851, pelotari_nuevo_chica6: 1.832, pelotari_nuevo_chica6_rojo: 1.832,
  pelotari_nuevo_chico5: 1.812, pelotari_nuevo_chico5_rojo: 1.812, pelotari_nuevo_chico6: 1.775, pelotari_nuevo_chico6_rojo: 1.775, pelotari_nuevo_chico7: 1.805, pelotari_nuevo_chico7_rojo: 1.805,
  pelotari_nuevo_chico8: 1.800, pelotari_nuevo_chico8_rojo: 1.800,
  pelotari_nuevo_chico9: 1.798, pelotari_nuevo_chico9_rojo: 1.798, pelotari_nuevo_chico10: 1.818, pelotari_nuevo_chico10_rojo: 1.818, pelotari_nuevo_chico11: 1.793, pelotari_nuevo_chico11_rojo: 1.793, pelotari_nuevo_chica11: 1.820, pelotari_nuevo_chica11_rojo: 1.820, pelotari_nuevo_chica7: 1.806, pelotari_nuevo_chica7_rojo: 1.806, pelotari_nuevo_chica8: 1.809, pelotari_nuevo_chica8_rojo: 1.809,
  pelotari_nuevo_chica9: 1.776, pelotari_nuevo_chica9_rojo: 1.776, pelotari_nuevo_chica10: 1.787, pelotari_nuevo_chica10_rojo: 1.787, pelotari_nueva: 1.74, pelotari_nueva_azul: 1.74, pelotari_nueva2: 1.72, pelotari_nueva2_azul: 1.72, pelotari_nueva3: 1.7, pelotari_nueva3_azul: 1.7,
  // los vecinos (noviembre de 2026; actors/npcGlb.js, VECINOS), en metros. Regla: el explorador (1,45) y la exploradora
  // (1,43) tienen un tamaño intermedio, los adultos son claramente más grandes y los niños del pueblo, más pequeños. El
  // explorador tiene la cabeza muy grande y, con un 13 % más de alto, las mujeres parecían de su misma altura y más
  // delgadas (lo vio el autor el 12 de noviembre): ahora le sacan un 23-25 % y los hombres un 30-34 %. Con la variedad de
  // cada vecino (±3 %), el mayor más bajo mide 1,66 y el niño más alto 1,28. Las puertas de las casas miden 2,4 m
  abuelo_bigote: 1.79, abuelo_barba: 1.81, abuelo: 1.84, abuela_trenzas: 1.72, abuela_mono: 1.71, abuela_panuelo: 1.74,
  // (los niños, desde el 17 de noviembre de 2026, «un poquito más bajos» que los adultos, como pidió el autor, y aún por
  // debajo del explorador: antes medían 1,13-1,24 y parecían muñecos al lado de un adulto)
  nino_moreno: 1.36, nino_rubio: 1.4, nina_pelirroja: 1.34, nina_trenzas: 1.32,
  hombre: 1.93, mujer: 1.81, joven_rubia: 1.8, carpintero: 1.94, carpintera: 1.8, quesero: 1.9, quesera: 1.79,
  panadero: 1.88, panadera: 1.78, campesino: 1.93, campesina: 1.8,   // (el campesino, como el hombre: lo pidió el autor)
  // (los seres de leyenda: la lamia, de la altura de una mujer alta; el Basajaun, un gigante del bosque, como el de antes)
  lamia: 1.9, basajaun: 2.5,   // (la lamia, del tamaño del hombre, como pidió el autor el 17 de noviembre de 2026)
  // (y los del carnaval, de Meshy desde el 17 de noviembre de 2026: mozos altos, con el gorro, la cesta o los cuernos encima.
  // La altura cuenta el gorro, así que el joaldun, con un gorro de cintas que es casi un sexto de su alto y una cabeza más
  // pequeña que la de los vecinos, parecía un niño a su lado: el autor pidió que tuviera el tamaño de un adulto del juego.
  // Con 2,25 su cara queda a la altura de la de un vecino adulto; el Zarratrako, con el mismo problema por su gorro, 2,15)
  joaldun: 2.25, bobo: 1.9, momotxorro: 2.15, zarratrako: 2.15,
  // (el juez del frontón, a la altura de los pelotaris nuevos; npcGlb.js lo varía un poco. La afición, sentada en la grada:
  // algo más bajos que de verdad, para que de pie no se metan en la fila de detrás; crowd3d.js)
  };
// LAS PROPORCIONES, iguales para todos (el autor, 17 de noviembre de 2026: «los personajes no tienen el mismo tamaño de
// cabeza, de cara; hay que unificarlos, estilo joaldun y el campesino»). Medido con los huesos de cada modelo (de la base
// del cráneo, Head, a la coronilla, HeadTop_End; tools/proporciones-personajes.mjs): el campesino mide 4,99 cabezas y el
// joaldun 4,88, pero el hombre, la mujer, los mayores, el explorador y los cuerpos de los trajes, 3,2-3,7 (cabezones), y
// la lamia y el Basajaun, 6,6-6,7 (cabeza pequeña). Hasta tener modelos nuevos de Meshy (la auditoría,
// entrega/personajes/auditoria-estilo.html), el hueso de la cabeza de cada uno se escala para llegar a unas 4,75 cabezas
// los adultos, 4,6 los mayores, 4,3 el explorador y 4,1 los niños (k = (cabezas - 1) / (objetivo - 1)), y después todo el
// personaje para que siga midiendo su altura: así el cuerpo y los hombros crecen lo que encoge la cabeza. Para volver a
// como estaban, PROPORCION = false
const PROPORCION = true;
const SIN_GIRO_CABEZA = new Set(['zarratrako']);
export const CABEZA = {
  hombre: 0.61, carpintero: 0.71, mujer: 0.69, joven_rubia: 0.7, carpintera: 0.71,
  // (los seis rehechos en Meshy el 18 de noviembre de 2026: salieron cabezones, de 3,1 a 4,2 cabezas, y al lado del hombre
  // y la mujer se veía —el autor: «aquí se ve claramente la diferencia entre las proporciones»—. Medidos con
  // tools/proporciones-personajes.mjs y llevados a las 4,75 cabezas de todos los adultos)
  quesero: 0.61, quesera: 0.86, campesino: 0.57, campesina: 0.76, panadero: 0.57, panadera: 0.76,
  abuelo_bigote: 0.69, abuelo_barba: 0.63, abuelo: 0.64, abuela_trenzas: 0.69, abuela_mono: 0.73, abuela_panuelo: 0.69,
  nino_moreno: 0.82, nino_rubio: 0.8, nina_pelirroja: 0.82, nina_trenzas: 0.83,
  // (ni el pelotari ni el explorador y la exploradora: son el mismo personaje, el tuyo, y se quedan como son. El pelotari
  // ya mide 4,3 cabezas y sus golpes, su saque y la vista en primera persona salen de su esqueleto; al explorador se le
  // achicó la cabeza al 67 % y el cuerpo le crecía hasta su altura: dejó de parecerse a sí mismo en el partido, el autor,
  // 17 de noviembre de 2026)
  sanfermin: 0.58, pastor: 0.61, osasuna: 0.59, osasuna_fuera: 0.59,
  // (la lamia, el Bobo y el Basajaun, al revés: cabeza más grande; el Basajaun, gigante, se queda en unas 5,5)
  lamia: 1.52, bobo: 1.27, basajaun: 1.25,
  // (LOS CHICOS DE LAS CUADRILLAS, CON SU CABEZA —15 dic 2026; el autor: «los aficionados de rojo… tienen la cabeza como muy pequeña con
  // respecto al cuerpo y no siguen la misma identidad visual que el resto»—: medidos con los huesos —de la coronilla a los pies, en cabezas
  // de la base del cráneo a la coronilla—, el chico de rojo y el de azul, 8,0, y el resto del público y los botilleros, de 6,0 a 6,6. A unas
  // 6,6, como los demás; la chica de rojo y la morena de azul, de 6,65 a 6,4)
  publico_joven_chico_rojo: 1.25, publico_joven_chico_azul: 1.25, publico_joven_chica_roja: 1.05, publico_joven_morena_azul: 1.05,
};
/** Ritmo de las piernas de los personajes de Meshy según su zancada real (tools/zancada.mjs: andar ~0,92 m/s y correr
 *  ~1,62 m/s a ritmo 1). Andando, su clip de andar (hasta ×2,1); corriendo (desde 3,6 m/s), el de correr (hasta ×2,8). */
export const MESHY_GAIT = { walkAt: 0.15, runAt: 3.6, gait: (v, n) => n === 'Run' ? Math.min(2.8, Math.max(0.8, v / 1.62)) : Math.min(2.1, Math.max(0.4, v / 0.92)) };
/** Velocidades del jugador con un personaje de Meshy (m/s): andar a paso vivo y correr; con ellas los pies casi no
 *  patinan y se distingue bien andar de correr. */
export const MESHY_SPEEDS = { walk: 2.4, run: 5.8 };
/** ¿Está ya cargado (o cargándose) este personaje de Meshy? */
export const loadedMeshy = (name) => cache.has('meshy:' + name);
/** Personaje de Meshy con los clips del juego, escalado a su altura. lod: la versión ligera (para multitudes). */
// (los cuerpos de los vecinos disfrazados, npcGlb.js y trajes.js: llevan su versión ligera y cosas en la mano)
const DEDOS_LIGEROS = new Set(['sanfermin', 'pastor']);
// Los dedos que se doblan (dedos.js), apagados en todos los personajes: el autor, 16 de noviembre de 2026, «no deformes
// los dedos, está quedándote fatal; ya seguirás más adelante». Sin ellos, cada cosa vuelve a como iba antes: la pala y
// la pelota del saque junto a la mano (herramientas.js, glbChar.js), lo que llevan los disfrazados y el bastón de los
// mayores pegado a la mano (agarrar.js devuelve false) y la tarjeta del árbitro sobre la mano abierta. Para retomarlo,
// a true
const CON_DEDOS = false;
// (los golpes reales empiezan 0,3 s antes del instante del golpe: tools/blender/golpes-al-juego.py)
const REAL_GOLPE = 0.3;
// (los golpes de vídeo, apagados desde el 2 dic 2026: abajo, «ninguno de los golpes de vídeo»)
const USA_REALES = false;
// (cuánto antes del golpe se toma la postura de armado: en la derecha y la izquierda de Tabar, el brazo arriba, recto por
// encima de la cabeza, 0,2 s antes de pegar; de ahí baja de latigazo. El autor, 18 de noviembre: «Tabar sube el brazo
// por encima de la cabeza»)
const ARMADO_ANTES = { Hit: 0.2, HitL: 0.2 };
// (un clip con la postura de la primera imagen de otro, quieta: cada pista, con su primer valor)
function clipQuieto(c) {
  const k = new THREE.AnimationClip(c.name, 1, c.tracks.map(t => { const n = t.getValueSize(), v = Array.from(t.values.slice(0, n)); return new t.constructor(t.name, [0, 1], [...v, ...v]); })); k.userData = {}; return k;
}
function recortaReal(clip, nombre, t0) {
  const tracks = clip.tracks.map(tr => { const vs = tr.getValueSize(), i0 = Math.max(0, tr.times.findIndex(t => t >= t0 - 1e-4)); return new tr.constructor(tr.name, tr.times.slice(i0).map(t => t - tr.times[i0]), tr.values.slice(i0 * vs)); });
  return new THREE.AnimationClip(nombre, Math.max(0.05, clip.duration - t0), tracks);
}
// (y las de un clip cada «paso» segundos, de 0 a «hasta»)
function posturasDeClip(scene, clip, hasta, paso) {
  const huesos = []; scene.traverse(o => { if (o.isBone) huesos.push([o, o.quaternion.clone(), o.position.clone()]); });
  const pon = posePara(scene, clip), fr = [];
  for (let i = 0; i * paso <= hasta + 1e-6; i++) { pon(i * paso); const f = { q: {}, pos: new THREE.Vector3() }; for (const [b] of huesos) { f.q[b.name] = b.quaternion.clone(); if (/Hips$/.test(b.name)) f.pos.copy(b.position); } fr.push(f); }
  if (fr.length < 2) fr.push(fr[0]);
  for (const [b, q, p] of huesos) { b.quaternion.copy(q); b.position.copy(p); }
  return fr;
}
// la postura de un clip en un instante, como la de poseArmado (pelotaMoves.js): el giro de cada hueso y el sitio de la cadera
function poseDeClip(scene, clip, t) {
  const huesos = []; scene.traverse(o => { if (o.isBone) huesos.push([o, o.quaternion.clone(), o.position.clone()]); });
  posePara(scene, clip)(t);
  const out = { q: {}, pos: new THREE.Vector3() };
  for (const [b] of huesos) { out.q[b.name] = b.quaternion.clone(); if (/Hips$/.test(b.name)) out.pos.copy(b.position); }
  for (const [b, q, p] of huesos) { b.quaternion.copy(q); b.position.copy(p); }
  return out;
}
// EL CUERPO FIRME DE LOS PELOTARIS NUEVOS. El autor, 17 de noviembre de 2026: «ni el torso ni el hombro se tienen que
// deformar; solo es movimiento de giro, de hombro y de cadera; el cuerpo es un bloque sólido». Su piel es de piezas
// rígidas (tools/blender/piel-rigida.py): cada parte del cuerpo va entera con su hueso, y solo pasa de un hueso al
// siguiente en una franja estrecha en cada articulación. Además:
//  - la franja se mezcla con cuaterniones duales: la articulación gira sin aplastarse ni vaciarse. Con la mezcla de
//    siempre, la de las matrices, un giro grande encoge la unión, como el envoltorio de un caramelo;
//  - las clavículas no mueven piel (van en el bloque del torso): su giro pasa al brazo, que acaba igual de orientado y
//    gira sobre el hombro quieto. Lo hace GlbChar en cada fotograma y loadMeshy en las posturas de armado.
export const PIEL_RIGIDA = /^pelotari_nuev/;
// EL PELOTARI NUEVO DE CUERPO PROPIO (investigacion/pelotaris-nuevos/LEEME.md, «Cuerpo nuevo para el movimiento»; el autor,
// 1 dic 2026: «añádelo al juego»): el chico va con la mezcla de siempre (sus pesos están ajustados para ella; con la de
// cuaterniones duales se hinchan hombro, codo y rodillas), con la piel de centros de giro en los hombros (pielCentros.js:
// ni se hunde ni se hincha al subir el brazo) y con las clavículas y los huesos de giro movidos en cada fotograma
// (girosCuerpo.js). Trae además sus movimientos nuevos: Sprint, LateralR / LateralL (pasos de lado) y EstiradaR /
// EstiradaL (corre, se lanza con la mano por delante, golpea y se levanta).
export const CUERPO_NUEVO = /^pelotari_nuevo/;
// La estirada, para quien la llama (doAct('estirada', 0, 'EstiradaR' o 'EstiradaL')): el clip va en su sitio y el cuerpo lo
// mueve el juego, hacia donde mira, con avance(t) metros a los t segundos del arranque (medido en la cadera del clip: sale
// corriendo a 8 m/s, vuela, cae a los 0,54 s, se desliza y se para a los 1,1 s; al levantarse recula medio metro). Desde el 16 dic, en
// game.js, se desliza la mitad (EST_AV): 1,1 m en vez de 2,3. La mano
// llega a la pelota a los 0,40 s; se queda en el suelo hasta los 1,49 s y está de pie del todo a los 4,38 s.
const AVANCE = [0, 0.81, 1.59, 2.36, 3.11, 3.83, 4.65, 5.26, 5.75, 6.12, 6.35, 6.47, 6.48, 6.48, 6.48, 6.48, 6.48, 6.48, 6.48, 6.48,
  6.47, 6.47, 6.47, 6.45, 6.39, 6.31, 6.24, 6.16, 6.11, 6.08, 6.06, 6.04, 6.01, 5.98, 5.95, 5.92];
export const ESTIRADA = { golpe: 0.40, suelo: 0.54, levanta: 1.49, dura: 4.38,
  avance(t) { const f = Math.max(0, t) * 10, i = Math.min(AVANCE.length - 2, Math.floor(f)), a = Math.min(1, f - i); return AVANCE[i] + (AVANCE[i + 1] - AVANCE[i]) * a; } };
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
// (la sombra, con la misma piel: si no, la sombra del hombro iría por un lado y el hombro por otro)
let sombraDQS = null;
const sombraRigida = () => sombraDQS || (sombraDQS = pielDQS(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })));
// el giro de la clavícula, al brazo: el brazo queda igual de orientado (B = q0⁻¹·qClavícula·qBrazo) y la clavícula en su
// reposo. En una postura guardada ({q: {hueso: giro}}) o en los huesos
// (y el cuello a la cabeza: el cuello va en el bloque del torso y la cabeza gira encima. El autor, 18 de noviembre de 2026:
// «cuello, hombros, torso, core son un bloque sólido y firme»)
const CLAV = [['mixamorigLeftShoulder', 'mixamorigLeftArm'], ['mixamorigRightShoulder', 'mixamorigRightArm'], ['mixamorigNeck', 'mixamorigHead']];
function claviculaPose(pose, q0) {
  for (const [nS, nA] of CLAV) {
    const qs = pose.q[nS], qa = pose.q[nA];
    if (!qs || !qa || !q0[nS]) continue;
    pose.q[nA] = q0[nS].clone().invert().multiply(qs).multiply(qa); pose.q[nS] = q0[nS].clone();
  }
}
export async function loadMeshy(name, lod = false, completo = false) {
  lod = lod && !!MESHY_LOD[name]; completo = completo && !lod && !!VEC_FULL[name];
  const key = 'meshy:' + name + (lod ? ':lod' : completo ? ':full' : ''), height = MESHY_H[name] || 1.5;
  if (!cache.has(key)) cache.set(key, (async () => {
    // (los vecinos, actors/npcGlb.js: sus originales, en src/assets/meshy/vecinos, no se publican; el juego lleva su versión
    // ligera y solo el servidor de desarrollo sirve el original, para sus retratos: tools/meshy-retratos.mjs)
    const g = await loadChar(lod ? MESHY_LOD[name] : completo ? VEC_FULL[name] : MESHY[name] || (import.meta.env.DEV ? `/src/assets/meshy/vecinos/${name}.glb` : MESHY_LOD[name]));
    // (los pelotaris nuevos hechos con el cuerpo del de rizos: sus movimientos, los del de rizos tal cual, montados sobre él; comoElDeRizos.
    // Con globalThis.__sinComoRizos, los suyos, montados sobre su propio esqueleto, como antes, para comparar)
    const comoRizos = NUEVOS_COMO_RIZOS.includes(name) && !globalThis.__sinComoRizos, base = comoRizos ? await loadMeshy('pelotari_nuevo', lod) : null;
    // (las proporciones de todos, CABEZA: la cabeza a su tamaño; sin la escala de la cabeza que traen algunos clips, que
    // la devolvería a 1 en cada fotograma)
    const kCab = PROPORCION ? CABEZA[name] || 1 : 1;
    if (kCab !== 1) { let head = null; g.scene.traverse(o => { if (!head && o.isBone && /Head$/.test(o.name)) head = o; });
      if (head) { head.scale.setScalar(kCab); head.userData.cabK = kCab; for (const a of g.animations) a.tracks = a.tracks.filter(t => !/Head\.scale$/.test(t.name)); } }
    // (EL CUELLO, NO TAN LARGO —9 dic 2026, noche; el autor: «quizá el cuello sea demasiado largo para un prototipo de ser humano»—. Por
    // la tarde se le alargó 1,2 cm —tools/pelotari-trasplante.mjs, CUELLO; antes, «es como si le faltara cuello»—; aquí se le quita parte:
    // la cabeza baja a lo largo del cuello, sin tocar la malla, y la piel de arriba del cuello baja con ella)
    const menos = CUELLO_MENOS[name] || 0;
    if (menos) { let head = null; g.scene.traverse(o => { if (!head && o.isBone && /Head$/.test(o.name)) head = o; });
      if (head?.parent) { head.parent.updateWorldMatrix(true, false); const s = new THREE.Vector3().setFromMatrixScale(head.parent.matrixWorld).y || 1, l = head.position.length(), m = menos / s;
        if (l > m * 3) { head.position.multiplyScalar((l - m) / l); for (const a of g.animations) a.tracks = a.tracks.filter(t => !/Head\.position$/.test(t.name)); } } }
    // (el Zarratrako, con la cabeza quieta respecto al cuerpo: su cara va dentro de las cintas del gorro, que cuelgan del
    // cuerpo, y al girar la cabeza la cara se salía de ellas; lo vio el autor el 17 de noviembre de 2026. Sin el giro de la
    // cabeza de sus animaciones ni el de mirar a quien le habla, GlbChar con sinGiroCabeza)
    const quieta = SIN_GIRO_CABEZA.has(name);
    if (quieta) for (const a of g.animations) a.tracks = a.tracks.filter(t => !/(Head|Neck)\.quaternion$/.test(t.name));
    // (el pelotari: sus movimientos de pelota, hechos sobre su esqueleto en reposo antes de que nada lo mueva, y la postura
    // de armado de cada golpe, que se mezcla mientras llega la pelota; pelotaMoves.js)
    const pel = /^pelotari/.test(name) && !comoRizos ? pelotaMoves(g.scene) : [];
    // (y su carrera, con los pies por debajo del cuerpo y no abiertos en V: carreraNatural, pelotaMoves.js; 20 nov 2026)
    if (pel.length) { const i = g.animations.findIndex(c => c.name === 'Run'); if (i >= 0) g.animations[i] = carreraNatural(g.scene, g.animations[i]); }
    const armados = pel.length ? Object.fromEntries([['Hit', 'Hit', false], ['HitL', 'Hit', true], ['Low', 'Low', false], ['LowL', 'Low', true], ['High', 'High', false], ['HighL', 'High', true], ['Gancho', 'Gancho', false], ['GanchoL', 'Gancho', true], ['Volea', 'Volea', false], ['VoleaL', 'Volea', true], ['Lleva', 'Lleva', false], ['LlevaC', 'LlevaC', false], ['Bota', 'Bota', false], ['Saque', 'Saque', false]].map(([k, c, iz]) => [k, poseArmado(g.scene, c, iz)])) : null;
    // (los golpes reales: movimientos de pelotaris de verdad sacados de vídeo y pasados a su esqueleto en Blender
    // (tools/blender/golpes-al-juego.py, «Real_Hit», «Real_Volea»...). Sustituyen a los hechos a mano de los golpes que
    // traen: el clip del juego empieza en el golpe y la postura de armado es la del pelotari de verdad un poco antes. El
    // autor, 17 de noviembre de 2026: «imitando la postura de los pelotaris»)
    // (desde el 2 de diciembre de 2026, ninguno de los golpes de vídeo: lo de después del impacto, en todos, el hecho a mano,
    // entero hasta volver a la espera —los de vídeo duraban 27 centésimas tras pegar y acababan a medias, la derecha con los
    // dos brazos al frente, y el gancho, 3 centésimas, quieto con los brazos arriba: el autor, «esta posición es imposible
    // que ocurra», «quiero que jugando se aprecien perfectamente todos los golpes»—; y los armados, también los hechos a mano
    // con sus fotos de referencia: el de vídeo de la derecha subía el brazo recto con el tronco doblado hacia delante y el
    // otro brazo colgando, y los demás, tomados a 8 centésimas del golpe, eran casi el impacto. pelotaMoves.js, ARMADO_N)
    const preC = {};   // (la bajada de los golpes de verdad: abajo)
    if (pel.length && USA_REALES) for (const r of g.animations.filter(a => /^Real_HitL?$/.test(a.name))) {
      const n = r.name.slice(5); r.tracks = r.tracks.filter(t => /\.quaternion$/.test(t.name) || /Hips\.position$/.test(t.name));
      if (armados && armados[n]) {
        armados[n] = poseDeClip(g.scene, r, REAL_GOLPE - (ARMADO_ANTES[n] ?? 0.08));
        // (y su bajada, desde ese armado hasta el impacto: el pelotari de verdad, con su cadera; armSwing)
        const lead = ARMADO_ANTES[n] ?? 0.08; preC[n] = [recortaReal(r, n + 'Pre', REAL_GOLPE - lead), lead];
      }
    }
    // (la bajada de cada golpe, del armado al impacto, en posturas cada 1/60 s: el juego la recorre con el tiempo justo hasta
    // el contacto, encima de lo que estén haciendo las piernas; armSwing. Los clips «…Pre» solo sirven para sacarlas)
    const pre = pel.length ? {} : null;
    if (pre) {
      for (let i = pel.length - 1; i >= 0; i--) { const m = /^(.+)Pre$/.exec(pel[i].name); if (m) { if (!preC[m[1]] && PRE_GOLPE[m[1]]) preC[m[1]] = [pel[i], PRE_GOLPE[m[1]]]; pel.splice(i, 1); } }
      for (const [n, [clip, lead]] of Object.entries(preC)) pre[n] = { lead, paso: 1 / 60, fr: posturasDeClip(g.scene, clip, lead, 1 / 60) };
    }
    // (cuerpo firme: las posturas de armado, con la clavícula en su sitio y su giro en el brazo; y la piel con cuaterniones
    // duales. El reposo de cada clavícula, antes de que nada lo mueva)
    const cuerpoNuevo = CUERPO_NUEVO.test(name), rigida = PIEL_RIGIDA.test(name) && !cuerpoNuevo;
    // (sus dedos los mueve dedos.js —abierta, relajada, el puño, la pelota del saque—: sin los de los clips, que los dejaban quietos)
    if (cuerpoNuevo) for (const a of g.animations) a.tracks = a.tracks.filter(t => !/Hand(Index|Middle|Ring|Pinky|Thumb)\d\.quaternion$/.test(t.name));
    // (la espalda en V y no los riñones abultados, en las dos partes de su malla —cuerpo_1 y cuerpo_2—: espaldaCuerpo.js)
    // (y sus músculos bajo la camiseta: el surco de la columna, los lomos y los omóplatos; espaldaMusculos. Antes, el pantalón de tela,
    // tenso por encima de la raja y del pliegue de los glúteos: pantalonLiso)
    if (cuerpoNuevo) g.scene.traverse(o => { if (o.isSkinnedMesh && /^cuerpo(_\d+)?$/.test(o.name)) try { espaldaEnV(o); pantalonLiso(o); espaldaMusculos(o); } catch (e) { console.warn('espalda', e); } });
    if (cuerpoNuevo) g.scene.traverse(o => { if (o.isSkinnedMesh && o.name === 'cuerpo' && !o.geometry.attributes.corCentro) {
      try { centrosHombro(o, THREE, 0.26, 0.1); for (const m of [].concat(o.material)) { pielCentros(m, THREE); m.side = THREE.DoubleSide; } } catch (e) { console.warn('centros del hombro', e); } } });
    if (rigida) {
      const q0 = {}; g.scene.traverse(o => { if (o.isBone && /(Shoulder|Neck)$/.test(o.name)) q0[o.name] = o.quaternion.clone(); });
      if (armados) for (const p of Object.values(armados)) claviculaPose(p, q0);
      if (pre) for (const P of Object.values(pre)) for (const f of P.fr) claviculaPose(f, q0);
      // (y la tela por las dos caras: al cruzar el brazo por delante, el sobaco se pliega sobre sí mismo, como una
      // camiseta de verdad, y por el pliegue asomaba la cara de dentro, que sin pintar era un agujero; pintada, es una
      // arruga de la tela. Lo mismo en la garganta al girar la cabeza)
      g.scene.traverse(o => { if (o.isSkinnedMesh) for (const m of [].concat(o.material)) { pielDQS(m); m.side = THREE.DoubleSide; } });
    }
    // textura nítida también vista de lado (anisotropía); en el móvil se reduce salvo la del personaje del jugador
    // (la camiseta del pelotari nuevo, dibujada píxel a píxel y no en la textura: camisetaReal.js; antes que lo demás, que la usa)
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.geometry?.attributes?._camiseta) zapaDato(o); for (const m of [].concat(o.material)) { if (o.geometry?.attributes?._camiseta) camisetaReal(m, THREE); shrinkMap(m, FULL_TEX.has(name) ? 2048 : MESHY_TEX); sharpMap(m); if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; }
      // luz de relleno propia: la cámara va detrás y el sol suele darle de frente, así que se le veía siempre en sombra.
      // Un poco de su propio color como luz propia lo aclara desde cualquier lado sin tocar el resto de la escena
      if (m.map && m.emissive) { m.emissiveMap = m.map; const tono = /^juez(a)?_pilota$/.test(name) && !globalThis.__juezAntes ? TONO_JUEZ : 1; if (tono < 1) m.color.multiplyScalar(tono); fillMaterial(m, MESHY_FILL * tono); m.needsUpdate = true; } } } });
    // (las arrugas de la camiseta en las axilas, según la postura del brazo: arrugasAxila.js; el autor, 10 dic 2026: «Ponte con
    // las arrugas de las axilas»)
    // (EN OBRAS: de momento solo con globalThis.__arrugas, para probarlas; tools/pelotari-arrugas-ver.mjs)
    if (cuerpoNuevo && globalThis.__arrugas) g.scene.traverse(o => { if (!o.isSkinnedMesh) return; const m = [].concat(o.material).find(x => x.name === 'cuerpo'); if (!m) return;
      try { if (arrugasAxila(o)) pielArrugas(m); } catch (e) { console.warn('arrugas de las axilas', e); } });
    const src = Object.fromEntries(g.animations.map(a => [a.name, a]));
    // (ARANTXA, CON LOS MOVIMIENTOS DE NEKANE —15 dic 2026; el autor: «hay algunos botilleros que no tienen una forma humana, no tienen
    // hombros… Está como deformado»—: su esqueleto de Meshy tiene otro reposo —la espalda de arriba doblada 37° al revés que los demás y las
    // clavículas giradas— y los clips de la biblioteca, hechos para el reposo de siempre, la dejaban sentada con los hombros en las orejas y
    // de pie con los brazos tiesos y abiertos. Ahora lleva los de Nekane, pasados hueso a hueso en el mundo, comoElDeRizos; y su andar, el
    // de Nekane también, andarDePaseo. Con globalThis.__arantxaSuya, los suyos, para comparar)
    if (name === 'botillero_arantxa' && !globalThis.__arantxaSuya) try {
      // (su palma cuelga de unos huesos que Meshy le puso aparte —Bone_016 y Bone_021, hijos del antebrazo y a la altura de la muñeca—, no del
      // hueso de la mano: al doblar la muñeca —la mano en el muslo— los dedos iban y la palma se quedaba en la línea del antebrazo. Ahora cuelgan
      // de la mano, en el mismo sitio)
      const H = {}; g.scene.traverse(o => { if (o.isBone) H[o.name.replace(/^mixamorig:?/, '')] = o; }); g.scene.updateMatrixWorld(true);
      for (const s of ['Left', 'Right']) { const fo = H[s + 'ForeArm'], ha = H[s + 'Hand']; if (fo && ha) for (const c of [...fo.children]) if (c.isBone && c !== ha && /^Bone_/.test(c.name)) ha.attach(c); }
      const b = await presta('gestos_nekane'), limpia = (c) => { const k = c.clone(); k.tracks = k.tracks.filter(t => !/\.scale$/.test(t.name) && (!/\.position$/.test(t.name) || /Hips\.position$/.test(t.name))); return k; };
      const de = ['Idle3', 'Sentado', 'Habla', 'Habla2', 'Aplaude', 'Lamenta'].map(n => b.animations.find(c => c.name === n)).filter(Boolean).map(limpia);
      for (const c of comoElDeRizos({ scene: b.scene, animations: de }, g.scene).animations) src[c.name] = c;
      const w = andarDePaseo(b, g.scene, 'Walk'); if (w) src.Walk = w;
      // (y de pie, los brazos 9° más cerca del cuerpo: la articulación del hombro de su esqueleto está 2,5 cm más afuera que la de Nekane
      // —30 cm de hombro a hombro y 25 en ella— y con los brazos caídos le quedaban separados del cuerpo, las manos a 56 cm una de otra)
      for (const n of ['Idle3', 'Habla', 'Habla2', 'Walk']) if (src[n]) brazosAlCuerpo(g.scene, src[n], 0.16);
      // (y sentada, las clavículas 17° más abajo: con los hombros tan abiertos, al llevar las manos a los muslos se le subían hasta la barbilla
      // —medido sentada: el hombro, 5 % de su altura por encima del cuello; en Nekane, a su altura—)
      if (src.Sentado) brazosAlCuerpo(g.scene, src.Sentado, 0.3, 'Shoulder');
    } catch (e) { console.warn('Arantxa con los movimientos de Nekane', e); }
    // andar y correr dan vueltas: su último fotograma es el mismo que el primero y, al repetirse, esa postura salía dos
    // veces seguidas (un tirón en cada paso). Se quita ese fotograma repetido
    const animations = ['Walk', 'Run'].filter(n => src[n]).map(n => seamless(src[n]));
    // (y en el cuerpo nuevo, su carrera suavizada como un bucle: el pie derecho se quedaba quieto dos imágenes y luego giraba
    // 84° de golpe, un chasquido en cada zancada; cicloSuave)
    if (CUERPO_NUEVO.test(name) || /^juez(a)?_pilota$/.test(name)) { const r = animations.find(c => c.name === 'Run'); if (r) cicloSuave(r, 1); }
    // el futbolista trae su chut: es su golpe (pase y tiro), desde que echa la pierna atrás
    const cuts = { ...MESHY_CUTS, ...(src.Kick ? { Hit: ['Kick', 0.46, 1.15] } : {}), ...(src.Alert && !MESHY_BY[name] ? cortesVecino(src, name) : {}), ...(MESHY_BY[name] || {}) };
    for (const [want, [from, t0, t1, pp, flat, rate]] of Object.entries(cuts)) {
      if (!src[from]) continue;
      const k = cutClip(src[from], want, t0, Math.min(t1, src[from].duration), flat);  k.userData = { ...(pp ? { pingpong: true } : {}), ...(rate ? { rate } : {}) }; animations.push(k);
      // (el de estar sentado de los botilleros, suavizado imagen a imagen: la captura de Meshy trae tirones sueltos de 4-5° en una sola imagen en
      // brazos y cuello —medido en Nekane, tools/_tmp-ver/boti-raro.mjs—, que con el botillero quieto en su silla se ven como un temblor)
      if (want === 'Sienta' && BOTILLEROS_NUEVOS.includes(name)) cicloSuave(k, 3);
    }
    if (!pel.length) {
      const A = (n) => animations.find(c => c.name === n), centro = centroCharla(A('Still') || A('Idle'), g.scene);
      if (A('Talk')) calmaHabla(A('Talk'), centro);
      if (A('Idle') && cuts.Idle?.[0] === 'Alert') calmaHabla(A('Idle'), centro, K_QUIETO, 0.3);
      if (A('Still') && cuts.Still?.[0] === 'Alert') calmaHabla(A('Still'), centro, () => 1, 1);   // (de frente también parado del todo)
    }
    // (EL REPOSO DE LOS JUECES DE HERRI PILOTA, QUIETO —26 dic 2026—: era el corte de una décima de segundo del principio de «Fist», en vaivén y a ritmo 0,12:
    // un balanceo a golpes de todo el cuerpo cada 0,8 s. Ahora, la postura de su primera imagen, quieta; la respiración se la pone el frontón encima
    // —fronton.js, respiraJuez—. __juezAntes: como estaba)
    if (/^juez(a)?_pilota$/.test(name) && !globalThis.__juezAntes) for (const n of ['Idle', 'Still']) { const i = animations.findIndex(c => c.name === n); if (i >= 0) animations[i] = clipQuieto(animations[i]); }
    // (los del pelotari sustituyen a los recortes de los de Meshy; de pie y quieto, su reposo)
    if (pel.length) {
      const nuevos = new Set([...pel.map(c => c.name), 'Still']); for (let i = animations.length - 1; i >= 0; i--) if (nuevos.has(animations[i].name)) animations.splice(i, 1);
      for (const c of pel) { c.userData = {}; animations.push(c); }
      const q = pel.find(c => c.name === 'Idle'); if (q) { const st = q.clone(); st.name = 'Still'; st.userData = {}; animations.push(st); }
      // (la palma después de pegar, hacia fuera, delante y abajo, y de vuelta a la espera al acabar: palmaFuera)
      if (!globalThis.__sinPalmaFuera) for (const c of animations) {
        // (la vuelta a la espera, solo en los que acaban en ella —los hechos aquí, de medio segundo o más—; los sacados de
        // vídeo son cortos y acaban a mitad de la continuación: ahí la palma se queda hacia fuera hasta el final)
        if (PALMA_TRAS.test(c.name)) palmaFuera(g.scene, c, /L$/.test(c.name), PALMA_GOLPE, 0.02, 0.12, c.duration > 0.45);
        // (y en los golpes enteros del cuerpo nuevo, desde su impacto: golpeEntero)
        // (los hechos de nuevo el 23 dic 2026, con la palma ya de cara al frontis: solo lo que le falte, desde que baja el brazo hasta que acaba el
        // recorrido. El autor: «la palma de la mano siempre está mirando hacia el frontis»)
        else if (PROPIOS.has(c.name.replace(/Full$/, ''))) { const G = GOLPE_T[c.name.replace(/Full$/, '')]; if (/Full$/.test(c.name) && G) palmaFuera(g.scene, c, /LFull$/.test(c.name), [0, /^(High|Besagain)/.test(c.name) ? -0.05 : 0.18, 1], G.arma + (G.imp - G.arma) * 0.4, G.imp - 0.04, true); }
        else { const m = /^(Hit|Low|High|Volea|BotePronto|Besagain)(L)?Full$/.exec(c.name), G = m && GOLPE_T[m[1] + (m[2] || '')]; if (G) palmaFuera(g.scene, c, !!m[2], PALMA_GOLPE, G.imp + 0.02, G.imp + 0.12, true); }
      }
      // (y después de pegar, el brazo sigue suelto hacia donde iba y vuelve a la guardia por delante, sin plantarse delante de la
      // cara como un boxeador: sigueSuelto, pelotaMoves.js. El autor, 9 dic 2026: «revisa los golpes, que hacen movimientos raros»)
      if (!globalThis.__sinSigueSuelto) for (const c of animations) { const m = /^(Hit|High|SaqueG)(L)?Full$/.exec(c.name), G = m && GOLPE_T[m[1] + (m[2] || '')];
        if (G && !PROPIOS.has(m[1])) try { sigueSuelto(g.scene, c, !!m[2], G.imp, m[1] === 'High' ? 'alto' : m[1] === 'SaqueG' ? 'saque' : 'baja'); } catch (e) { console.warn('sigueSuelto', c.name, e); } }
      // (y la mecánica de un cuerpo de verdad en todos menos los que dan vueltas —andar, correr, los pasos de lado—, que ya
      // van limpios y no deben perder la vuelta: mecanicaReal)
      if (!globalThis.__sinMecanica) for (const c of animations) if (!/^(Walk|Run|Sprint|Shuffle[LR]|Lateral[LR])$/.test(c.name)) mecanicaReal(g.scene, c);
      // (y con los dedos abiertos esperando y pegando, en los cuerpos que tienen huesos en ellos: dedosAbiertos)
      if (!globalThis.__sinDedos) dedosAbiertos(g.scene, animations);
    }
    // (el cuerpo nuevo: sus movimientos nuevos. Sprint y los pasos de lado dan vueltas; las estiradas, sin el avance de la
    // cadera por el suelo —el sitio del pelotari lo lleva el juego—, solo su altura)
    if (cuerpoNuevo && !comoRizos) for (const n of ['Sprint', 'LateralR', 'LateralL', 'EstiradaR', 'EstiradaL']) {
      if (!src[n]) continue; const k = /^Estirada/.test(n) ? suavizaSaltos(rasa(enSuSitio(src[n], caderaReposo(g.scene)))) : /^Lateral/.test(n) ? sinDeriva(seamless(src[n])) : cicloSuave(seamless(cierraBucle(src[n].clone()))); k.name = n; k.userData = {}; animations.push(k);
    }
    // (los pasos de lado, cortos y de pie: pasoCorto)
    if (!globalThis.__lateralLargo) { const gu = animations.find(c => c.name === 'Ready'); for (let i = 0; i < animations.length; i++) { const c = animations[i]; if (/^Lateral[LR]$/.test(c.name) && !c.userData?.corto) { const k = pasoCorto(c, gu); k.name = c.name; animations[i] = k; } } }
    // (SIN BAILES —22 dic 2026; el autor: «no quiero los bailes»—: ni los de los diez pelotaris de siempre ni el que traiga su propio archivo)
    for (let i = animations.length - 1; i >= 0; i--) if (/^Baile/.test(animations[i].name)) animations.splice(i, 1);
    // (con la cabeza cambiada, la altura se mide con la malla deformada por sus huesos: si no, saldría la de antes)
    if (kCab !== 1) g.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g.scene, kCab !== 1), fit = height / Math.max(0.1, box.max.y - box.min.y);
    // (y nada por debajo del suelo en el cuerpo nuevo: sinSuelo)
    if (cuerpoNuevo && !comoRizos && !globalThis.__sinSuelo) { const t0 = performance.now(); sinSuelo(g.scene, animations, fit); if (globalThis.__midoSuelo) console.log('sinSuelo', Math.round(performance.now() - t0), 'ms'); }
    // (y el tobillo, dentro de lo humano: tobilloHumano)
    if (cuerpoNuevo && !comoRizos && !globalThis.__sinTobillo) { const t0 = performance.now(); const nT = tobilloHumano(g.scene, animations); if (globalThis.__midoSuelo) console.log('tobilloHumano', nT, 'clips', Math.round(performance.now() - t0), 'ms'); }
    // (y los golpes enteros, sin tirones: lo que la palma, la mecánica, el suelo y el tobillo hayan dejado de golpe se reparte en
    // los fotogramas de alrededor —alisaClip, pelotaMoves.js—. El autor, 6 dic 2026: «necesito movimiento más orgánico y fluido»)
    // (y desde el 7 dic, todos sus movimientos, no solo los golpes enteros: la celebración con salto, la de rodillas, la estirada,
    // recoger la pelota o el saque traían tirones de 80 a 178 grados por imagen² —tools/pelotari-tirones.mjs—. El primer y el
    // último fotograma no se tocan: los que dan vueltas, la carrera o la espera, empalman igual)
    if (cuerpoNuevo && pel.length && !globalThis.__sinAlisar) for (const c of animations) alisaClip(c);
    // (los dedos: huesos nuevos en cada falange, para que las manos se doblen y agarren; dedos.js. Después de las posturas de
    // armado, que no deben tocarlos. También en la versión ligera de los vecinos del pueblo, que es la que llevan siempre,
    // y en la de los cuerpos de los disfrazados (DEDOS_LIGEROS), que llevan en la mano el isipu, la escoba o la espada
    // (agarrar.js); no en las demás de las multitudes de la grada y el campo, que no se ven de cerca)
    let dedos = null;
    // (el cuerpo nuevo, sí: trae huesos de verdad en cada falange y pesos para ellos; el autor, 1 dic 2026: «además puede mover
    // los dedos para agarrar la pelota en el saque»)
    // (y los jueces de Herri Pilota, enteros de Meshy: sus dedos también se doblan —de pie, relajados; abierta la mano al marcar—)
    const juezPilota = /^juez(a)?_pilota$/.test(name);
    if ((CON_DEDOS || cuerpoNuevo || juezPilota) && (!lod || !MESHY[name] || DEDOS_LIGEROS.has(name) || cuerpoNuevo || juezPilota)) { let h = null; g.scene.traverse(o => { if (!h && o.isBone && /RightHand$/.test(o.name)) h = o; });
      if (h) { g.scene.updateMatrixWorld(true); try { dedos = ponDedos(g.scene, h.getWorldScale(new THREE.Vector3()).x * fit); } catch (e) { console.warn('dedos', name, e); } } }
    // (el cuerpo nuevo: su correr y su andar duran la mitad que los de los pelotaris de siempre —0,33 y 0,57 s por ciclo,
    // frente a 0,67 y 1,05—: con el mismo ritmo daba nueve pasos por segundo al trote y, a 30 imágenes por segundo, cada una
    // pillaba el brazo en otra fase y parecía que parpadeaba. «ritmo»: lo que se frena para dar los mismos pasos que los
    // demás. Y su braceo va a tirones —sale de golpe y se para tres imágenes—: se suaviza; suavizaBrazos)
    // (y el juez y la jueza de Herri Pilota, enteros de Meshy con los clips de los pelotaris: el mismo ritmo, el mismo braceo y el mismo paso sin
    // patinar que ellos. En la publicación 105 no lo tenían y daban el doble de pasos —el autor: «no andan igual»—)
    // (EL ANDAR DE LOS JUECES —14 dic 2026; el autor: «El chico juez anda raro»—: con el andar de los pelotaris, que es un andar deprisa,
    // a 2,7 m/s, con las rodillas muy dobladas y el pie de atrás muy alto, a paso de paseo —1,4 m/s— parecía un andar de atleta a
    // cámara lenta, agachado y con los brazos colgando. Ahora, el de los botilleros —de Meshy, el de una persona que pasea: erguido, con
    // el talón por delante y braceando—, el de Patxi para el juez y el de Arantxa para la jueza. Del movimiento de la cadera, solo lo
    // que sube y baja, a la medida de sus piernas; el resto, igual que antes —el mismo ritmo sin patinar, velocidadPaso—)
    if (juezPilota && !globalThis.__andarViejo) try {
      const b = await presta(name === 'jueza_pilota' ? 'paso_arantxa' : 'paso_patxi'), w = b.animations.find(c => c.name === 'Walk'), i = animations.findIndex(c => c.name === 'Walk');
      const cad = (sc) => { let h = null; sc.traverse(o => { if (!h && o.isBone && /Hips$/.test(o.name)) h = o; }); return h; }, hJ = cad(g.scene), hB = cad(b.scene);
      // (pasado hueso a hueso en el mundo: andarDePaseo)
      if (w && i >= 0 && hJ && hB) { const c = andarDePaseo(b, g.scene, 'Walk'); if (c) animations[i] = c; }
    } catch (e) { console.warn('andar del juez', e); }
    const pasoPelotari = cuerpoNuevo || juezPilota;
    if (pasoPelotari) for (const c of animations) { const ref = { Run: 0.667, Walk: 1.05 }[c.name]; if (!ref) continue; c.userData = { ...(c.userData || {}), ritmo: Math.min(1, c.duration / ref) }; suavizaBrazos(c); }
    // (y lo que avanza su paso sin patinar, en metros del juego por segundo de clip: velocidadPaso; GlbChar.update pone el ritmo con eso)
    if (pasoPelotari && !globalThis.__ritmoViejo) for (const c of animations) if (c.name === 'Run' || c.name === 'Walk') { const v0 = velocidadPaso(g.scene, c) * fit; if (v0 > 0.5) c.userData = { ...(c.userData || {}), v0 }; }
    // (los golpes enteros del cuerpo nuevo y cuándo llega cada uno a su armado y a su impacto: golpeEntero)
    // (el pelotari nuevo: todo lo del de rizos, pasado a su esqueleto; su paso, a la medida de sus piernas —para que no patine—)
    let armadosF = armados, preF = pre;
    if (comoRizos) {
      const r = comoElDeRizos(base, g.scene); animations.length = 0; animations.push(...r.animations); armadosF = r.armados; preF = r.pre;
      for (const c of animations) if ((c.name === 'Run' || c.name === 'Walk') && c.userData?.v0) { const v0 = velocidadPaso(g.scene, c) * fit; if (v0 > 0.5) c.userData = { ...c.userData, v0 }; }
    }
    // (EL PASEO DE LOS PELOTARIS: andando fuera del juego —la salida en fila, la vuelta a su sitio después de la chapa, ir a dar la mano, ir
    // hasta su botillero—, el andar de los jueces, el de Patxi o, si es una pelotari, el de Arantxa. Con su andar de partido, que es de atleta,
    // a 2,7 m/s, a paso de paseo parecía a cámara lenta: las rodillas dobladas, una patada al aire con el pie de delante y las piernas que se
    // cruzaban —el autor, 15 dic 2026, con su captura de la salida: «Los pies están mal»—. GlbChar.update, paseo)
    if (cuerpoNuevo && !globalThis.__sinPaseo) try {
      const c = andarDePaseo(await presta(/chica|jueza|mujer/.test(name) ? 'paso_arantxa' : 'paso_patxi'), g.scene, 'Paseo');
      if (c) { suavizaBrazos(c); const v0 = velocidadPaso(g.scene, c) * fit; c.userData = { ...(c.userData || {}), ...(v0 > 0.4 ? { v0 } : {}) };
        const k = animations.findIndex(a => a.name === 'Paseo'); if (k >= 0) animations[k] = c; else animations.push(c); }
    } catch (e) { console.warn('paseo', name, e); }
    for (let i = 0; i < animations.length; i++) if (DA_VUELTAS.test(animations[i].name)) { const c = animations[i].clone(); c.userData = { ...(animations[i].userData || {}) }; animations[i] = cierraVuelta(c); }   // (en una copia: los del cargador los comparten varios)
    // (y cada movimiento, una curva: curvaViva. Los que se ven de cerca —pelotaris, jueces y botilleros—; los del público, no, por la memoria)
    if (!globalThis.__sinCurva && (cuerpoNuevo || /^(pelotari|juez|botillero)/.test(name))) { const t0 = performance.now(), GOL = new Set(Object.values(GOLPE_T).map(G => G.full));
      for (let i = 0; i < animations.length; i++) { const c0 = animations[i]; if (c0.duration > 5) continue; const c = c0.clone(); c.userData = { ...(c0.userData || {}) }; animations[i] = curvaViva(c, DA_VUELTAS.test(c.name), GOL.has(c.name) ? 120 : 60); }
      if (globalThis.__midoSuelo) console.log('curvaViva', name, Math.round(performance.now() - t0), 'ms'); }
    const golpes = cuerpoNuevo && (pel.length || comoRizos) ? Object.fromEntries(Object.entries(GOLPE_T).filter(([, G]) => animations.some(a => a.name === G.full))) : null;
    // (LA DERECHA TOCA LA PELOTA ABAJO Y YA HACIA DELANTE —23 dic 2026—. Su impacto estaba marcado ocho centésimas antes: con la mano aún bajando, 26 cm por detrás de
    // la cadera; la pelota se tocaba detrás del cuerpo y la mano la acompañaba hacia atrás. En el mismo movimiento, la mano pasa por abajo y va hacia el frontis
    // justo después: ese es el golpe. IMP_MAS, en segundos; el movimiento no cambia. SIN=__derechaAtras, como antes)
    if (golpes && !globalThis.__derechaAtras) for (const id in IMP_MAS) if (golpes[id]) golpes[id] = { ...golpes[id], imp: +(golpes[id].imp + IMP_MAS[id]).toFixed(3) };
    if (golpes) for (const [id, G] of Object.entries(golpes)) { const c = animations.find(a => a.name === G.full); const m = c && manoImpacto(g.scene, c, G.imp, /L$/.test(id)); if (m) golpes[id] = { ...G, mano: m.c, toca: DE_ARRIBA.test(id) ? null : m.toca }; }   // (toca, solo en los de abajo: los de arriba se arriman como siempre y se apartan con la cadera)
    return { scene: g.scene, animations, userData: { fit, meshy: true, ...(golpes && Object.keys(golpes).length ? { golpes } : {}), ...(quieta ? { sinGiroCabeza: true } : {}), ...(armadosF ? { armados: armadosF, pre: preF } : {}), ...(dedos ? { dedos } : {}), ...(rigida ? { rigida: true } : {}), ...(cuerpoNuevo ? { cuerpoNuevo: true } : {}) } };
  })());
  return cache.get(key);
}
/** SOLTAR DE LA MEMORIA EL MODELO DE UN PERSONAJE QUE YA NO SALE (el autor, 16 dic 2026: «cuando acabo de jugar un partido se reinicia… se
 *  bloquea… esto me pasa continuamente»). Cada modelo se carga una vez y se guarda para siempre (cache): en un campeonato, cada partido trae
 *  un rival nuevo, con su cabeza, sus texturas y sus movimientos pasados a su cuerpo, y nada de eso se soltaba; medido en tres partidos
 *  seguidos (tools/_tmp-ver/fin-real.mjs), cada uno dejaba texturas y mallas en la tarjeta gráfica, y en el iPhone, al acabar uno de ellos,
 *  la página se quedaba sin memoria y se recargaba. Aquí: fuera de la caché lo de esos nombres y, en la tarjeta gráfica, sus mallas y sus
 *  texturas, salvo las que sigan usando otros modelos guardados o lo que hay en escena (escena). Si vuelve a salir, se carga otra vez */
export async function sueltaModelos(names, escena = null) {
  const quitar = new Set(names.filter(Boolean).map(n => 'meshy:' + n)), escenas = new Set();
  for (const k of [...cache.keys()]) { const base = k.replace(/:(lod|full)$/, ''); if (!quitar.has(base) && !quitar.has(k)) continue;
    const v = await cache.get(k)?.catch?.(() => null); cache.delete(k); if (v?.scene) escenas.add(v.scene); }
  if (!escenas.size) return 0;
  // (y la entrada del archivo de esos modelos: la misma escena guardada por su dirección)
  for (const [k, p] of [...cache]) { const v = await p?.catch?.(() => null); if (v?.scene && escenas.has(v.scene)) cache.delete(k); }
  // (lo que sigue en uso: lo de los demás modelos guardados y lo que hay en escena)
  const usado = new Set(), mira = (root) => root?.traverse?.(o => { if (o.geometry) usado.add(o.geometry); for (const m of [].concat(o.material || [])) { usado.add(m); for (const x in m) if (m[x]?.isTexture) usado.add(m[x]); } });
  for (const p of cache.values()) { const v = await p?.catch?.(() => null); if (v?.scene && !escenas.has(v.scene)) mira(v.scene); }
  mira(escena);
  let n = 0;
  for (const S of escenas) S.traverse(o => {
    if (o.geometry && !usado.has(o.geometry)) { o.geometry.dispose(); n++; }
    for (const m of [].concat(o.material || [])) { if (usado.has(m)) continue; for (const x in m) if (m[x]?.isTexture && !usado.has(m[x])) { m[x].dispose(); n++; } m.dispose(); }
    if (o.isSkinnedMesh) o.skeleton?.dispose();
  });
  return n;
}
/** Carga (una sola vez por url) el GLB de un personaje. */
export function loadChar(url) {
  if (!cache.has(url)) {
    if (!loader) { loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder); }
    cache.set(url, loadGLB(loader, url));
  }
  return cache.get(url);
}

// velocidades de referencia de los clips (m/s): el timeScale sale de la velocidad real
const WALK_REF = 4.3, RUN_REF = 7.2;
const FADE = 0.2;
// (LA MEZCLA DE DOS MOVIMIENTOS, SIEMPRE POR EL MISMO LADO —22 dic 2026—. three.js lleva cada hueso de una postura a otra por el camino más corto, y lo
// decide en cada imagen: con el brazo abajo en un movimiento y arriba en el otro —casi media vuelta—, a mitad del cambio el más corto pasaba a ser el del
// otro lado y la mano daba un latigazo de 27 cm en una imagen, al empezar el baile. Aquí el lado se elige al entrar cada movimiento, y se mantiene.
// La prueba: tools/prueba-ritmo.mjs, R7)
function acumulaFirme(accuIndex, weight) {
  const b = this.buffer, o = accuIndex * 4 + 4, M = this._mz, R = this._rep ||= new Map(); let r = R.get(M._quien), x = b[0], y = b[1], z = b[2], w = b[3];
  const ref = r && r[4] >= M._cuadro - 1 ? r : this._sal; if (ref && ref[0] * x + ref[1] * y + ref[2] * z + ref[3] * w < 0) { x = -x; y = -y; z = -z; w = -w; }
  if (!r) R.set(M._quien, r = [0, 0, 0, 0, 0]); r[0] = x; r[1] = y; r[2] = z; r[3] = w; r[4] = M._cuadro;
  const W = this.cumulativeWeight; this.cumulativeWeight = W + weight;
  if (W > 0) {
    const t = weight / (W + weight), ax = b[o], ay = b[o + 1], az = b[o + 2], aw = b[o + 3], d = Math.max(-1, Math.min(1, ax * x + ay * y + az * z + aw * w)); let p = 1 - t, q = t;
    if (Math.abs(d) < 0.9995) { const th = Math.acos(d), s = Math.sin(th); p = Math.sin(p * th) / s; q = Math.sin(q * th) / s; }
    x = ax * p + x * q; y = ay * p + y * q; z = az * p + z * q; w = aw * p + w * q; const l = Math.hypot(x, y, z, w) || 1; x /= l; y /= l; z /= l; w /= l; }
  b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = w; const S = this._sal ||= [0, 0, 0, 1]; S[0] = x; S[1] = y; S[2] = z; S[3] = w;
}
function actualizaCon(...x) { this._mixer._quien = this; return THREE.AnimationAction.prototype._update.apply(this, x); }
const GOLPE_CLIP = /^(Hit|Low|High|Gancho|Volea|Dejada|DejadaBaja|BotePronto|Besagain|SaqueG|Estirada)(L|R)?$/;

// Hasta dónde se estira una pierna para llegar a un sitio que está a «d» (L, lo que mide recta; «suya», lo que la estira su propia animación): los últimos 3 cm, cada vez más
// despacio, y por lejos que quede el sitio se para medio centímetro antes de recta —la rodilla, doblada unos 12°—. Si la animación ya la trae más estirada, hasta ahí (28 dic 2026; _anclaPies y _muevePie)
const ESTIRA = { blanda: 0.03, tope: 0.005 };
function hastaDonde(d, L, suya) {
  const fin = Math.max(L - ESTIRA.tope, Math.min(L - 1e-3, suya)), b = Math.max(L - ESTIRA.blanda, Math.min(fin, suya)), queda = fin - b;
  return d <= b ? d : queda < 1e-5 ? b : b + queda * (1 - Math.exp(-(d - b) / queda));
}

export class GlbChar {
  /**
   * @param {object} gltf resultado de loadChar
   * @param {object} [opt] { timeScale: multiplicador de ritmo (Kike 1.15), walkAt, runAt: velocidades de cambio,
   *   gait(v, 'Walk'|'Run'): ritmo del clip según la velocidad (por defecto v / 4,3 y v / 7,2 como en el encargo) }
   */
  constructor(gltf, opt = {}) {
    this.root = SkeletonUtils.clone(gltf.scene);
    this.armados = gltf.userData?.armados || null;   // (el pelotari: la postura de armado de cada golpe)
    this.preGolpe = gltf.userData?.pre || null;      // (y lo que tarda cada golpe del armado al impacto: armSwing)
    this.golpes = gltf.userData?.golpes || null;     // (el cuerpo nuevo: sus golpes enteros, golpeEntero en armSwing)
    // (los dedos de cada mano y, en la derecha, dónde queda el hueco del puño con el mango; dedos.js)
    this.dedos = gltf.userData?.dedos ? new Dedos(gltf.userData.dedos, null) : null;
    this.agarre = gltf.userData?.dedos?.R?.agarre || null;
    this.agarreL = gltf.userData?.dedos?.L?.agarre || null;
    this.root.name = 'GlbChar'; this.root.userData.glbChar = this;   // (el vigía de las pruebas lo encuentra así)
    this.switches = 0;
    this.opt = { timeScale: 1, walkAt: 0.15, runAt: 3.2, ...opt };
    // vecinos (vary): cada uno con su ritmo de reposo y empezando en un punto distinto del clip; si no, todo el pueblo
    // respiraba y se balanceaba a la vez, como un baile ensayado
    this.vary = !!opt.vary; this.idleRate = this.vary ? 0.86 + Math.random() * 0.28 : 1;
    this.meshes = {};
    this.groups = {};
    this.bones = {};
    this.sockets = {};
    this.root.traverse(o => {
      if (o.isBone) { this.bones[o.name] = o; return; }
      if (o.name.startsWith('Socket_')) this.sockets[o.name] = o;
      if (o.isMesh) { o.frustumCulled = false; o.castShadow = SHADOW_PARTS.test(o.name); if (!o.castShadow) o.userData.noShadow = true; }
      if (o.name && !this.meshes[o.name]) this.meshes[o.name] = o;
      // variantes: nodos con «group» en sus extras (las bocas de dos materiales llegan como grupo)
      const g = o.userData.group;
      if (g) {
        (this.groups[g] = this.groups[g] || []).push(o);
        o.visible = !!o.userData.default;
      }
    });
    // (los párpados del pelotari nuevo —Eyelid_Closed y Eyelid_Half, cada uno un grupo con sus dos mallas— llegan sin la marca de
    // grupo: así nunca se ocultaban y se veían siempre, cerrados y entornados encima de los ojos. El autor, 2 dic 2026: «salen
    // en muchas ocasiones con los ojos cerrados». Se reconocen por su nombre y quedan ocultos salvo al parpadear: _lid)
    // (14 dic 2026: los de Meshy, en muchos personajes, caían fuera de los ojos —en la boca de Nekane, en el bigote de Koldo, medio ojo
    // tapado con un corte en varios pelotaris—: se ocultan y cada personaje lleva los suyos, hechos sobre sus propios ojos; parpados.js)
    // (SIN PÁRPADOS —21 dic 2026; el autor: «Quita los párpados»—: los de Meshy fuera —parpados.js— y, en los modelos que los traen hechos a
    // mano, el abierto se queda siempre puesto —es parte de la cara— y el cerrado y el entornado, fuera; nadie parpadea)
    parpadosLuego(gltf, this);
    { const fuera = []; this.root.traverse(o => { if (/^Eyelid_Open$/.test(o.name)) o.visible = true; else if (/^Eyelid_(Closed|Half)$/.test(o.name)) fuera.push(o); });
      for (const o of fuera) { o.parent?.remove(o); if (this.meshes[o.name] === o) delete this.meshes[o.name]; } this.groups.lid = []; }
    if (!Object.values(this.meshes).some(m => m.isMesh && m.castShadow)) this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; delete o.userData.noShadow; } });
    // (cuerpo firme, loadMeshy PIEL_RIGIDA: la sombra con la misma piel y las clavículas, con su reposo, para pasar su giro
    // al brazo en cada fotograma)
    this.clav = null;
    this.giros = gltf.userData?.cuerpoNuevo ? preparaGiros(this.root) : null;   // (cuerpo nuevo: clavículas y huesos de giro)
    if (gltf.userData?.rigida) {
      this.root.traverse(o => { if (o.isSkinnedMesh && [].concat(o.material).some(m => m?.userData?.dqs)) o.customDepthMaterial = sombraRigida(); });
      this.clav = CLAV.map(([s, a]) => [this.bones[s], this.bones[a]]).filter(([a, b]) => a && b).map(([a, b]) => ({ s: a, a: b, q0: a.quaternion.clone(), qi: a.quaternion.clone().invert() }));
    }
    // mirada: con los huesos Eye_L/Eye_R si los hay; si no, moviendo la textura del ojo (personajes antiguos)
    this.eyeBones = ['Eye_L', 'Eye_R'].map(n => this.bones[n]).filter(Boolean);
    // ojos pintados sobre la cabeza (estilo juguete): el iris se mueve desplazando su textura
    const painted = this.meshes.Eye_L && this.meshes.Eye_L.parent && this.meshes.Eye_L.parent.name === 'Head';
    if (painted) this.eyeBones = [];
    const eye = !this.eyeBones.length && this.meshes.Eye_L;
    if (eye && eye.material) {
      const mat = eye.material.clone();
      if (mat.map) { mat.map = mat.map.clone(); mat.map.needsUpdate = true; }
      // un poco de luz propia: el blanco del ojo se lee blanco aunque la cara quede en sombra (como en un dibujo)
      if (painted && mat.map && mat.emissive) { fillMaterial(mat, 1); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.28; }
      this.eyeMat = mat;
      for (const n of ['Eye_L', 'Eye_R']) if (this.meshes[n]) this.meshes[n].material = mat;
    }
    this.lidOpen = this.groups.lid?.some(m => m.name === 'Eyelid_Open') ? 'Eyelid_Open' : '';
    // piezas de la cara: de lejos se ocultan (miden un par de píxeles) y se recuerdan para volver a mostrarlas
    this.faceMeshes = []; this.root.traverse(o => { if (o.isMesh && FACE_PARTS.test(o.name)) { o.userData.want = o.visible; this.faceMeshes.push(o); } });
    this.faceOn = true;
    this.mixer = new THREE.AnimationMixer(this.root);
    this.actions = {};
    this.clipExtras = {};
    for (const clip of gltf.animations) {
      const a = this.mixer.clipAction(clip);
      // (los golpes del pelotari, una sola vez y quietos al acabar: al volver a la carrera o a la espera, en el fundido, el
      // clip seguía dando vueltas y volvía a empezar, y durante dos décimas se veía medio golpe de fantasma)
      const loop = !/^(Jump_Start|Land|Caught|Roar|Dodge_[LR])$/.test(clip.name) && !(gltf.userData?.armados && GOLPE_CLIP.test(clip.name));
      if (!loop) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      else if (clip.userData?.pingpong) a.setLoop(THREE.LoopPingPong, Infinity);
      this.actions[clip.name] = a;
      this.clipExtras[clip.name] = clip.userData || {};
    }
    this.mixer.addEventListener('finished', e => this._onFinished(e.action));
    this.current = null;
    this.oneShot = null;
    this.speed = 0;
    this.talking = false;
    this.faceLock = 0;
    this.face = { mouth: 'Neutral', brow: 'Normal', hand: 'Open' };
    this.blinkT = 2 + Math.random() * 3;
    this.blinkLeft = 0;
    this.lookTarget = new THREE.Vector2();
    this.look = new THREE.Vector2();
    this.lookT = 1 + Math.random() * 2;
    this.talkT = 0;
    this._initSprings();
    this.headBone = gltf.userData?.sinGiroCabeza ? null : this.bones.Head || this.bones.mixamorigHead || null; this.headYaw = 0;
    this.postBones = [...this.eyeBones, ...this.springs.map(s => s.b), ...(this.headBone ? [this.headBone] : [])];
    for (const b of this.postBones) b.userData.q0 = b.quaternion.clone();
    // (LA BOCA del pelotari base: la mandíbula, tools/blender/boca.py, que abre girando sobre su eje X. Se abre al gritar —el
    // enfado, las celebraciones— y un poco y a golpes al hablar. El autor, 8 dic: «me gustaría que también pudiera mover la boca»)
    this.jaw = this.bones.mixamorigJaw || this.bones.Jaw || null; this.bocaA = 0; this.bocaT = 0;
    if (this.jaw) { this.jaw.userData.q0 = this.jaw.quaternion.clone(); this.postBones.push(this.jaw);
      // (los labios, en el espacio de la cabeza: la mandíbula gira 8,5 cm por detrás de ellos y 3 cm por encima de su línea —boca.py—, y el tapón va casi un centímetro más abajo, al labio de abajo;
      // al beber, la botella va ahí)
      this.root.updateMatrixWorld(true); const J = this.root.worldToLocal(this.jaw.getWorldPosition(new THREE.Vector3()));
      this.labios = this.jaw.parent.worldToLocal(this.root.localToWorld(J.add(new THREE.Vector3(0, -0.038, 0.085))));
      // (y hacia dónde quedan, en la cabeza, delante, arriba y la izquierda del cuerpo: mira hacia +Z, con +X a su izquierda)
      const qi = this.jaw.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), qr = this.root.getWorldQuaternion(new THREE.Quaternion());
      const en = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(qr).applyQuaternion(qi).normalize();
      this.cabezaEjes = { F: en(0, 0, 1), U: en(0, 1, 0), L: en(1, 0, 0) }; }
    // (sin mandíbula —el pelotari nuevo de antes—, la cabeza es su hueso y la boca se busca en su malla la primera vez que bebe: _boca)
    this.cabezaB = this.jaw?.parent || this.headBone;
    if (!this.jaw && this.headBone) { this.root.updateMatrixWorld(true);
      const qi = this.headBone.getWorldQuaternion(new THREE.Quaternion()).invert(), qr = this.root.getWorldQuaternion(new THREE.Quaternion());
      const en = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(qr).applyQuaternion(qi).normalize();
      this.cabezaEjes = { F: en(0, 0, 1), U: en(0, 1, 0), L: en(1, 0, 0) }; }
    if (opt.outline) this._addOutline(opt.outline);
    this.play('Idle', 0);
  }

  // contorno de dibujo (casco invertido) en las mallas grandes, a juego con las minifiguras
  _addOutline(w) {
    const mat = outlineMat(w);
    for (const n of ['Body', 'Head', 'Hair', 'Acc_Scarf']) {
      const m = this.meshes[n];
      if (!m || !m.isSkinnedMesh) continue;
      const o = new THREE.SkinnedMesh(m.geometry, mat);
      o.bind(m.skeleton, m.bindMatrix);
      o.frustumCulled = false; o.userData.outline = true; o.name = n + '_Outline';
      m.parent.add(o);
    }
  }

  get clips() { return Object.keys(this.actions); }

  /** Cambia al clip indicado con fundido. */
  // (fadeK: los que no juegan —botilleros, jueces— funden un clip con otro más despacio, sin cambios bruscos: el autor, 16 dic 2026, «no
  // quiero movimientos rápidos y robóticos»; game/fronton.js)
  play(name, fade = FADE * (this.fadeK || 1), unaVez = false) {
    const a = this.actions[name];
    if (!a) return a;
    // (LO QUE SE HACE UNA VEZ, UNA VEZ —22 dic 2026—. Un gesto —recoger, celebrar, saludar— acababa y, mientras entraba el movimiento siguiente, el
    // clip daba la vuelta y volvía a empezar: en la última imagen la mano saltaba de la postura final a la primera, hasta 80 cm, y se veía medio
    // gesto de fantasma. Solo los golpes se quedaban quietos al acabar. Ahora todo lo que se pide una vez —playOnce— se queda en su última
    // postura; y si ese mismo movimiento se pide luego seguido, vuelve a dar vueltas)
    const N = a._natural ||= [a.loop, a.repetitions, a.clampWhenFinished];
    if (unaVez) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    else if (a.loop !== N[0]) { a.setLoop(N[0], N[1]); a.clampWhenFinished = N[2]; if (this.current === a) a.paused = false; }
    if (this.current === a) return a;
    // (DE UN MOVIMIENTO A OTRO, CON INERCIA —22 dic 2026; el autor: «todavía hay movimientos del pelotari que no son fluidos y orgánicos, son
    // robóticos»—. El paso de un clip a otro lo hacía three.js en línea recta: empezaba y acababa de golpe, y si a mitad de camino tocaba un tercero
    // —de lado, y a correr—, lo que iba girando se paraba en seco: la cadera, de 11 a 6 radianes por segundo en una sola imagen, siete u ocho veces
    // por tanto. Ahora cada movimiento lleva su peso con su velocidad, como un muelle que no rebota (_pesa): el que toca va hacia uno, los demás hacia
    // cero, y si cambia la idea a medias, se da la vuelta poco a poco. Como todos siguen la misma ley, los pesos suman siempre uno. La prueba:
    // tools/prueba-ritmo.mjs, R9)
    const cur = this.current, Ps = this._ps ||= new Map(), wa = a.paused ? 0 : Ps.get(a)?.w || 0, ta = a.time;   // (el que ya había acabado, desde el principio)
    a.reset().play(); this.switches++;
    // (de andar a correr —o a esprintar— y al revés, la zancada sigue por el mismo paso: antes el clip nuevo empezaba siempre por
    // su principio y, en la mezcla, las dos piernas iban a la contra y se juntaban: el pelotari parecía pararse un instante al
    // arrancar a correr —la carrerilla del saque—. PASO_PICO: en qué punto del ciclo va más adelantado el pie izquierdo)
    const n0 = this.currentName, P0 = PASO_PICO[n0], P1 = PASO_PICO[name];
    if (P0 != null && P1 != null && this.current) { const d0 = this.current.getClip().duration, d1 = a.getClip().duration, f = ((this.current.time / d0 - P0 + P1) % 1 + 1) % 1; a.time = f * d1; }
    if (this.vary && /^(Idle|Talk)/.test(name)) a.time = Math.random() * a.getClip().duration;
    if (wa > 0.01) a.time = ta;   // (aún se veía: sigue por donde iba)
    if (!Ps.has(a)) Ps.set(a, { w: 0, v: 0 });
    this.fundW = 3.9 / Math.max(1e-3, fade); if (!cur || fade <= 0) { for (const x of Ps.keys()) if (x !== a) x.enabled = false; Ps.clear(); Ps.set(a, { w: 1, v: 0 }); }
    a.setEffectiveWeight(Ps.get(a).w);
    this.current = a; this.playT = 0;
    this.currentName = name;
    if (!this.faceLock) this._clipFace(name);
    return a;
  }

  /** El peso de cada movimiento en la mezcla: el que toca, hacia uno; los que se van, hacia cero, con su inercia (muelle crítico, exacto a cualquier
   *  velocidad de pantalla). Antes de mixer.update. */
  _pesa(dt) {
    const Ps = this._ps, cur = this.current, Mz = this.mixer, Bz = Mz._bindings; Mz._cuadro = (Mz._cuadro || 0) + 1;
    for (let i = this._firmes || 0; i < Bz.length; i++) { const pm = Bz[i]; if (pm.valueSize === 4 && pm._mixBufferRegion === pm._slerp) { pm._mz = Mz; pm.accumulate = acumulaFirme; } } this._firmes = Bz.length;
    for (let i = this._nAcc || 0; i < Mz._actions.length; i++) Mz._actions[i]._update = actualizaCon; this._nAcc = Mz._actions.length;
    if (!Ps || !cur) return;
    const w = this.fundW, ex = Math.exp(-w * dt); let queda = 0;
    for (const [a, p] of Ps) {
      const m = a === cur ? 1 : 0, x = p.w - m, B = p.v + w * x; p.w = m + (x + B * dt) * ex; p.v = (B - w * (x + B * dt)) * ex;
      if (!m && p.w < 0.004 && p.v <= 0) { queda += p.w; a.enabled = false; Ps.delete(a); } }
    const pc = Ps.get(cur); if (pc) pc.w = Math.min(1, pc.w + queda);
    for (const [a, p] of Ps) if (a.enabled || a === cur) a.setEffectiveWeight(p.w);
  }

  _clipFace(name) {
    const ex = this.clipExtras[name]; if (!ex) return;
    const mouth = ex.mouth || ex.face, brow = ex.brows || ex.brow, hand = ex.hands || ex.hand;
    if (mouth) this.setFace(mouth, brow, hand);
  }

  /** Clip de una sola vez (saludo, celebrar…): al acabar vuelve a la locomoción. */
  /** Un gesto suelto durante secs segundos; con fit, el clip entero acelerado o frenado para caber en ese tiempo (si no,
   *  de un clip largo solo se veía el principio y se cortaba de golpe: el aterrizaje del salto iba «a trozos»). */
  playOnce(name, secs, fit = false, then = null, fade = undefined) {
    const a = this.actions[name];
    if (!a) return;
    const dur = a.getClip().duration;
    this.oneShot = { name, t: secs ?? dur, d: secs ?? dur, then };   // (d: lo que dura, para saber cuánto lleva)
    a.timeScale = fit && secs ? dur / secs : 1;
    if (this.current === a) a.reset().play();   // (el mismo movimiento otra vez, desde el principio: dos golpes seguidos del mismo lado)
    this.play(name, fade, fit || (secs ?? dur) <= dur + 0.02);   // (si se pide más rato de lo que dura —hablar cinco segundos—, sí da vueltas)
  }
  /** Un clip que se mantiene (el vuelo de un salto) hasta que se quite oneShot: sin volver a la locomoción entre medias. */
  hold(name) {
    const a = this.actions[name]; if (!a) return;
    // (ritmo y desfase: cada botillero sentado con su compás y en su punto del clip, para que dos con la misma animación no vayan a la par;
    // el autor, 14 dic 2026: «que no vayan a la par. Que cada uno tenga su propia personalidad». Sin ellos, como siempre)
    a.timeScale = this.ritmo || 1; this.oneShot = { name, t: Infinity, then: null }; const ya = this.current === a; this.play(name);
    if (this.desfase && !ya) a.time = Math.random() * a.getClip().duration;
  }
  // fin del gesto: sigue con el encadenado (el impulso del salto pasa al vuelo) o vuelve a la locomoción
  // (y al acabar un gesto, sin el paso de lado que llevaba antes de empezarlo: la rival celebraba el último tanto, echaba a andar de frente
  // y durante un cuarto de segundo seguía con los pasos laterales de antes del gesto, con los pies resbalando)
  _endOneShot() { const n = this.oneShot?.then; this.oneShot = null; this.latName = null; this.latT = 0; if (n) this.hold(n); }

  _onFinished(action) {
    if (this.oneShot && this.actions[this.oneShot.name] === action) this._endOneShot();
  }

  /** Velocidad horizontal en m/s: elige Idle/Walk/Run y ajusta el ritmo. */
  setSpeed(v) { this.speed = v; }

  setTalking(on) {
    this.talking = on;
    if (on && !this.oneShot) this.play('Talk');
  }

  /** Cara: boca (Neutral, Smile, SmileOpen, Surprised, Scared, TalkA, TalkO, Tired), cejas (Normal, Happy, Angry,
   *  Worried, Surprised) y manos (Open, Fist, Point). Acepta también los nombres antiguos (Normal, Happy, Talk_A…). */
  setFace(mouth, brow, hand) {
    if (mouth) { this.face.mouth = mouth; this._show('mouth', ...variantNames('Mouth_', mouth)); }
    if (brow) { this.face.brow = brow; this._show('brow', ...variantNames('Brow_', brow)); }
    if (hand) {
      this.face.hand = hand;
      this._show('hand_R', 'Hand_R_' + hand) || this._show('hand_R', 'Hand_R_Open');
      this._show('hand_L', 'Hand_L_' + (hand === 'Point' ? 'Open' : hand)) || this._show('hand_L', 'Hand_L_Open');
    }
  }

  /** Mantiene una expresión durante unos segundos aunque cambie el clip. */
  holdFace(mouth, brow, secs = 1.5, hand) {
    this.setFace(mouth, brow, hand);
    this.faceLock = secs;
  }

  _show(group, ...names) {
    const list = this.groups[group]; if (!list) return false;
    const name = names.find(n => list.some(m => m.name === n));
    if (!name) return false;
    for (const m of list) { m.userData.want = m.name === name; m.visible = m.userData.want && this.faceOn; }
    return true;
  }
  /** Cara con detalle (ojos, cejas, boca…) o sin ella cuando el personaje está lejos. */
  setFaceVisible(on) {
    if (this.faceOn === on) return; this.faceOn = on;
    for (const m of this.faceMeshes) m.visible = on && m.userData.want !== false;
  }

  /** Los párpados propios (parpados.js), en cuanto están hechos: [cerrado, entornado]. */
  ponParpados(L) {
    this.groups.lid = L;
    for (const m of L) { m.userData.want = false; m.visible = false; if (this.faceMeshes && !this.faceMeshes.includes(m)) this.faceMeshes.push(m); }
  }

  _lid(name) {
    const list = this.groups.lid;
    if (list) for (const m of list) { m.userData.want = m.name === name; m.visible = m.userData.want && this.faceOn; }
  }

  /** Mirada en [-1,1] (x a la derecha de quien mira, y arriba). */
  lookAt2(x, y) { this.lookTarget.set(x, y); this.lookT = 2; }

  update(dt) {
    dt = Math.min(dt, 0.35);
    // locomoción
    if (this.oneShot && (this.oneShot.t -= dt) <= 0) this._endOneShot();
    if (!this.oneShot) {
      const v = this.speed, ts = this.opt.timeScale;
      let want = this.idleName && this.actions[this.idleName] ? this.idleName : 'Idle', scale = ts;
      const gait = this.opt.gait;
      // paso con margen (histéresis) y un mínimo de 0,25 s en cada uno: a ritmo de trote, justo en el umbral, la figura
      // cambiaba de andar a correr (o de quieta a andar) varias veces por segundo y daba tirones
      // (arrancar es inmediato; lo que espera es frenar a un paso más lento)
      const g0 = this.gaitName || 'Idle', R = { Idle: 0, Walk: 1, Run: 2 };
      // (con el paso medido —velocidadPaso, el cuerpo nuevo—, de andar a correr a 2,3 m/s, como una persona: a 3,6 iba andando a
      // más de 3 m/s con las piernas a toda prisa)
      const v0R = this.actions.Run?.getClip().userData?.v0, v0W = this.actions.Walk?.getClip().userData?.v0;
      // (Y SIN CORRER EN EL AIRE —16 dic 2026; el autor: «al correr hacia el saque la rival parece correr en el aire»—: la carrera del cuerpo
      // nuevo tiene la zancada de un esprint, 7,7 m/s a su ritmo; trotando a 2,5 m/s, con su ritmo más lento, 0,42, el pie de apoyo iba hacia
      // atrás a 3,2 m/s: resbalaba un 30 %, piernas corriendo y cuerpo que no avanza. Ahora anda deprisa hasta 2,9 m/s —su andar, de 2,6 m/s,
      // aguanta hasta un 12 % más de ritmo— y corre desde ahí, a ritmo 0,38 como poco, lo justo para que el pie se quede quieto)
      const runAt = (v0R ? 2.9 : this.opt.runAt) * (g0 === 'Run' ? 0.92 : 1.08), walkAt = this.opt.walkAt * (g0 === 'Idle' ? 2 : 1);
      let gn = v > runAt ? 'Run' : v > walkAt ? 'Walk' : 'Idle';
      this.gaitT = (this.gaitT || 0) + dt;
      if (R[gn] < R[g0] && this.gaitT < 0.3 && v > 0.02) gn = g0;
      if (gn !== g0) { this.gaitName = gn; this.gaitT = 0; }
      // (de lado mirando al frontis, el pelotari se desplaza con pasos laterales en vez de andar de lado)
      // (solo a paso de ajuste, hasta 1,6 m/s, con margen hasta 2: más deprisa, el pelotari corre de verdad; a 2 o 3 m/s los
      // pasos laterales patinaban. Y con margen en el tiempo: entrar de lado es inmediato, pero salir o cambiar de lado
      // espera a llevar 0,25 s en el que está; la marca de lado del partido cambiaba de un fotograma a otro y la figura
      // daba tirones de un clip a otro)
      // (FRENANDO DE LADO, ACABA DE LADO —16 dic 2026; el autor: «Cuidado con estos errores»—: por debajo de 0,4 m/s el partido ya no marca
      // el lado, y en el último medio metro el pelotari cambiaba a andar de frente mientras el cuerpo seguía yendo de lado: piernas que
      // andan hacia delante sin moverse hacia allí. Ya de lado y despacio, sigue de lado hasta pararse)
      const sigueLat = this.latName && !this.lado && v < 0.6;
      // (20 dic 2026: hasta 1,95 m/s para entrar y 2,6 para seguir —antes 1,6 y 2,0—: entre 2 y 3 m/s, de cara al frontis y yendo de lado, salía
      // el andar de frente, piernas hacia delante y cuerpo de lado. Más deprisa ya no va de lado: se gira y corre de cara, match.js LAT_V. Lo
      // que queda por encima de 2 —los últimos instantes antes de pegar, que no se gira— va con los mismos pasos, más rápidos)
      const quiereLat = sigueLat ? this.latName : this.lado && gn !== 'Idle' && v < (globalThis.__lateralViejo ? (this.latName ? 2.0 : 1.6) : this.latName ? 2.6 : 1.95) ? (this.lado > 0 ? (this.actions.LateralL ? 'LateralL' : 'ShuffleL') : (this.actions.LateralR ? 'LateralR' : 'ShuffleR')) : null;
      this.latT = (this.latT || 0) + dt;
      if (gn === 'Idle' || (this.latName && v >= (globalThis.__lateralViejo ? 2.0 : 2.6))) { this.latName = null; this.latT = 0; }   // (pararse o arrancar a correr, al momento)
      else if (quiereLat !== (this.latName || null) && (!this.latName || this.latT > 0.25)) { this.latName = quiereLat; this.latT = 0; }
      const lat = this.latName ? this.actions[this.latName] : null;
      // (los pasos de lado, al ritmo del cuerpo: su paso mide 1 m/s; antes, como poco a 0,7 de ritmo, y frenando a 0,2 m/s los pies iban
      // tres veces más deprisa que el cuerpo. Ahora hasta 0,3)
      if (lat) { const lv = /^Lateral/.test(want = this.latName), kL = lv && lat.getClip().userData?.corto ? LATERAL.k : 1; scale = ts * Math.min(lv ? (kL < 1 ? LATERAL.ritmo : 2.6) : 1.6, Math.max(lv ? 0.3 : 0.7, v / (lv ? 1.0 * kL : 1.3))); }   // (los pies, al paso del cuerpo hasta 2,6 m/s: si no, resbalaban)
      // (el cuerpo nuevo: muy deprisa, su sprint, que va a unos 8 m/s)
      // (en el partido, solo con esprint —el botón, o las arrancadas de la máquina—, match.js; si no, corre normal, recto, por
      // deprisa que vaya. El autor, 2 dic 2026: «solo quiero que el cuerpo se eche hacia adelante cuando es sprint»)
      // (andando fuera del juego, el paseo: el ritmo que deja quieto el pie de apoyo, v / v0)
      // (el paseo, hasta lo que da de sí sin resbalar —1,35 veces su paso—; más deprisa, el andar: antes, volviendo al saque a 2,3 m/s, el paseo
      // a su ritmo más alto dejaba el pie de apoyo resbalando un 14 %. Con margen, para no cambiar de uno a otro en cada imagen)
      else if (gn === 'Walk' && this.paseo && this.actions.Paseo && v < (this.actions.Paseo.getClip().userData?.v0 || 1.46) * (this.current === this.actions.Paseo ? 1.35 : 1.25)) { want = 'Paseo'; const v0P = this.actions.Paseo.getClip().userData?.v0; scale = v0P ? ts * Math.min(1.35, Math.max(0.4, v / v0P)) : ts; }
      else if (gn === 'Run' && this.actions.Sprint && (this.esprint != null ? this.esprint : v > (this.opt.sprintAt || 5.6))) { want = 'Sprint'; scale = ts * Math.max(0.7, v / 8.0); }
      // (con el paso medido, el ritmo que deja quieto el pie de apoyo: v / v0. Corriendo, entre 0,42 —unos 2,5 pasos por segundo al
      // trote— y 0,9; andando, entre 0,24 y 0,95: muy despacio o muy deprisa, algo de más o de menos en vez de pasos a cámara lenta
      // o frenéticos)
      else if (gn === 'Run' && this.actions.Run) { want = 'Run'; scale = v0R ? ts * Math.min(0.9, Math.max(0.38, v / v0R)) : ts * (gait ? gait(v, 'Run') : Math.max(0.6, v / RUN_REF)) / (this.actions.Run.getClip().userData?.zancada || 1) * (this.actions.Run.getClip().userData?.ritmo || 1); }   // (con la zancada alargada, menos pasos: carreraNatural)
      else if (gn !== 'Idle' && this.actions.Walk) { want = 'Walk'; scale = v0W ? ts * Math.min(1.12, Math.max(0.24, v / v0W)) : ts * (gait ? gait(v, 'Walk') : Math.max(0.35, v / WALK_REF)) * (this.actions.Walk.getClip().userData?.ritmo || 1); }
      else if (this.talking && this.actions.Talk) want = 'Talk';
      if (want !== 'Walk' && want !== 'Paseo' && want !== 'Run' && want !== 'Sprint' && !lat) scale *= (this.clipExtras[want]?.rate || 1) * this.idleRate;
      // (los pasos de lado, no: ya van hacia su lado, y al revés andaban hacia el otro)
      else if (this.back && !lat) scale = -scale;   // hacia atrás sin darse la vuelta (el pelotari, mirando al frontis): el paso al revés
      this.play(want);
      // (EL PASO NO CAMBIA DE SENTIDO DE GOLPE —22 dic 2026; el autor: «lo más fluido y armónico posible, evitando movimientos robóticos»—. De
      // andar hacia delante a hacia atrás, el ritmo del paso iba de 0,4 a -0,4 en una imagen y, dudando, volvía a la siguiente: los dos pies y las
      // dos manos, adelante y atrás a la vez. Ahora el ritmo pasa por cero en una décima: el pie que iba frena, se para y vuelve. Acelerar y
      // frenar corriendo queda por debajo de ese tope. La prueba: tools/prueba-ritmo.mjs, R4)
      if (this.current) { if (LOCO.includes(want)) { const de = this._ritmoDe === want ? this._ritmoV : scale, tope = dt * 8; scale = de + Math.max(-tope, Math.min(tope, scale - de)); this._ritmoV = scale; } this._ritmoDe = want; this.current.timeScale = scale; }
      // (AL PARARSE, EL ÚLTIMO PASO SE APAGA —15 dic 2026; el autor: «Todos los movimientos tienen que ser orgánicos y que tengan una
      // lógica»—. El clip de andar que se va fundiendo seguía dando pasos a su ritmo durante el fundido, con el cuerpo ya parado: los
      // pies patinaban en el sitio, 3 cm en una imagen al llegar a la fila de la salida. Ahora su ritmo baja a cero en una décima, el
      // pie que pisaba se queda y el otro acaba de posarse; el anclaje —_anclaPies— da el paso que falte. SIN=__sinFrenoPaso)
      if (gn === 'Idle' && !globalThis.__sinFrenoPaso) for (const k of LOCO) {
        const a = this.actions[k]; if (a && a !== this.current && a.isRunning() && a.getEffectiveWeight() > 0) a.timeScale *= Math.exp(-dt / 0.1); }
    }
    // lo que el ajuste de después (post: el armado del brazo, el encorvado del cansancio, la postura al volante) dejó en los
    // huesos en la imagen anterior, se deshace antes de animar: el mixer solo escribe un hueso cuando su valor cambia de
    // una imagen a otra, así que en un hueso que el clip tiene quieto el ajuste se sumaba imagen tras imagen. Un pelotari
    // cansado, parado o celebrando, acababa con el tronco dando vueltas sobre sí mismo, más deprisa cuanto más cansado
    this._imagen = (this._imagen || 0) + 1;
    // (la cadera que bajó o subió _pisaSuelo, a como estaba: antes que lo de _antesPost, que si hay ajustes la deja aún más atrás)
    if (this._pisa) { this._pisa.h.position.copy(this._pisa.p0); this._pisa = null; }
    // (la postura de paseo de la imagen anterior —_erguido—, deshecha: antes que lo de _antesPost, que deja los huesos como antes del ajuste)
    { const E = this._erg; if (E?.antes.length) { for (const [b, q, ps] of E.antes) { b.quaternion.copy(q); b.position.copy(ps); } E.antes.length = 0; } }
    const A = this._antesPost;
    if (A?.vale) { for (let i = 0; i < A.b.length; i++) { A.b[i].quaternion.copy(A.q[i]); A.b[i].position.copy(A.p[i]); } A.vale = false; }
    // (y el giro de mirada de la imagen anterior —pecho, cuello y cabeza que se adelantan al girar—, deshecho: en un hueso que el clip
    // tiene quieto se sumaba imagen tras imagen y la cabeza acababa dando la vuelta entera)
    if (this._giroHecho) { for (const [b, eje, a] of this._giroHecho) b.quaternion.premultiply(_q.setFromAxisAngle(eje, -a)); this._giroHecho = null; }
    // los huesos que se tocan después del mixer —ojos, cabeza, pelo, mandíbula; y el hombro y el brazo, por la clavícula— vuelven a como los
    // dejó el movimiento la última vez, sin nada encima (al empezar, su base: un clip puede no animarlos)
    // (EL HOMBRO QUIETO, 22 dic 2026; el autor: «había muchísimos parpadeos, los jugadores mantenían los brazos doblados», «no quiero parches,
    // quiero soluciones reales». El mixer solo escribe un hueso si su valor cambia de una imagen a otra. La clavícula se pone en su sitio —girosCuerpo.js— y
    // su giro pasa al brazo; mientras el movimiento tenía el hombro quieto y movía el brazo, el mixer escribía solo el brazo, el giro del hombro se
    // perdía y el brazo entero saltaba 30° —la mano, 50 cm en una imagen al levantarse de la estirada—; y al revés, contaba dos veces. Pasaba en
    // todos los movimientos, y el alisado de tirones lo tapaba a medias. Lo mismo la cabeza: quieta en el movimiento, se iba a su base.
    // La prueba: tools/prueba-ritmo.mjs, R5 y R7)
    let C = this._crudo;
    if (!C || C.n !== this.postBones.length) { const bs = [...new Set([...this.postBones, ...(this.clav || []).flatMap(c => [c.s, c.a]), ...(this.giros?.clav || []).flatMap(c => [c.sh, c.arm])])]; C = this._crudo = { n: this.postBones.length, b: bs, q: bs.map(b => (b.userData.q0 && this.postBones.includes(b) ? b.userData.q0 : b.quaternion).clone()) }; }
    for (let i = 0; i < C.b.length; i++) C.b[i].quaternion.copy(C.q[i]);
    this._pesa(dt); this.mixer.update(dt);
    for (let i = 0; i < C.b.length; i++) C.q[i].copy(C.b[i].quaternion);
    if (this.jaw) {
      const n = this.oneShot?.name || '', grita = /^(Grito|Pisoton|Celebrate|Victoria)/.test(n), habla = !grita && (this.currentName === 'Talk' || this.talking);
      this.bocaT += dt;
      const obj = grita ? 0.20 + 0.04 * Math.sin(this.bocaT * 7) : habla ? 0.03 + 0.07 * Math.max(0, Math.sin(this.bocaT * 12.5)) : 0;
      this.bocaA += (obj - this.bocaA) * Math.min(1, dt * (obj > this.bocaA ? 14 : 8));
      if (this.bocaA > 0.003) this.jaw.quaternion.multiply(_qBoca.setFromAxisAngle(_ejeBoca, this.bocaA));
    }
    // (la botella de agua, mientras bebe, en la mano con que bebe: de pie, la izquierda; sentado, la derecha)
    if (this.trago && (this.trago.t += dt) >= this.trago.d) this.trago = null;
    { const lado = this.manoBebe(); if (lado && !this.botellas?.[lado]) this._botella(lado);
      if (this.botellas) for (const k in this.botellas) this.botellas[k].visible = k === lado;
      if (lado && /^Bebe/.test(this.oneShot?.name || '')) this._beber(this.botellas[lado], lado); }
    // (cuerpo firme: el giro de cada clavícula, al brazo, antes de los ajustes de después, que ya trabajan con el hombro quieto)
    if (this.clav) for (const c of this.clav) { _q.copy(c.qi).multiply(c.s.quaternion); c.a.quaternion.premultiply(_q); c.s.quaternion.copy(c.q0); }
    // (los dedos, hacia la postura que toque: relajados, a medio cerrar corriendo o la que haya pedido el juego)
    if (this.dedos) { if (!this.dedos.listo) this.dedos.liga(this.bones); this.dedos.update(dt, this.gaitName === 'Run'); }
    // vigía: si la acción en curso se ha parado o se ha quedado sin peso (se vería la postura en cruz del modelo), vuelve
    const cur = this.current;
    this.playT = (this.playT || 0) + dt;
    if (cur && this.playT > FADE + 0.1 && (!cur.isRunning() || cur.getEffectiveWeight() < 0.05) && !cur.paused && cur.loop !== THREE.LoopOnce) { cur.reset().setEffectiveWeight(1).play(); for (const x of this._ps?.keys() || []) if (x !== cur) x.enabled = false; this._ps = new Map([[cur, { w: 1, v: 0 }]]); this.fixes = (this.fixes || 0) + 1; }
    // expresión fijada
    if (this.faceLock > 0 && (this.faceLock -= dt) <= 0) {
      this.faceLock = 0;
      this._clipFace(this.currentName);
    }
    // boca al hablar: alterna A/O
    if (this.currentName === 'Talk' && !this.faceLock) {
      this.talkT -= dt;
      if (this.talkT <= 0) {
        this.talkT = 0.09 + Math.random() * 0.12;
        const r = Math.random();
        const m = r < 0.45 ? 'TalkA' : r < 0.8 ? 'TalkO' : 'Neutral';
        this._show('mouth', ...variantNames('Mouth_', m));
      }
    }
    // parpadeo cada 2–5 s durante 120 ms
    if (this.blinkLeft > 0) {
      this.blinkLeft -= dt;
      this._lid(this.blinkLeft > 0.04 && this.blinkLeft < 0.08 ? 'Eyelid_Closed' : this.blinkLeft > 0 ? 'Eyelid_Half' : this.lidOpen);
    } else if ((this.blinkT -= dt) <= 0) {
      this.blinkT = 2 + Math.random() * 3;
      this.blinkLeft = 0.12;
    }
    // mirada: pequeños saltos de la pupila
    if ((this.lookT -= dt) <= 0) {
      this.lookT = 1.2 + Math.random() * 2.5;
      this.lookTarget.set((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.4);
    }
    this.look.lerp(this.lookTarget, Math.min(1, dt * 14));
    if (this.eyeMat && this.eyeMat.map) this.eyeMat.map.offset.set(-this.look.x * 0.035, -this.look.y * 0.025);
    // la cabeza se adelanta a los giros (mira hacia donde va a torcer)
    // (EL GIRO EMPIEZA POR LA MIRADA —15 dic 2026; el autor: «Aprovecha que los pelotaris tienen muchísimos puntos de movimiento y de giro»—:
    // al girarse, la cabeza va por delante, el cuello y el tronco la siguen y la cadera y los pies llegan los últimos. headYaw, repartido de
    // arriba abajo: el pecho una cuarta parte, el cuello otra y la cabeza el resto)
    if (this.headBone && Math.abs(this.headYaw) > 1e-3) {
      const sp = this._giroSp ??= (this.bones.Spine2 || this.bones.mixamorigSpine2 || null), nk = this._giroNk ??= (this.bones.Neck || this.bones.mixamorigNeck || null);
      const kS = sp ? 0.25 : 0, kN = nk ? 0.25 : 0;
      // (alrededor de la vertical del mundo, pasada al espacio de cada hueso: el eje propio de la cabeza no apunta justo arriba y girada
      // sobre él se iba hacia el lado contrario al giro)
      const H = this._giroHecho = [];
      for (const [b, a] of [[sp, this.headYaw * kS], [nk, this.headYaw * kN], [this.headBone, this.headYaw * (1 - kS - kN)]]) if (b?.parent) {
        const eje = _GV.set(0, 1, 0).applyQuaternion(b.parent.getWorldQuaternion(_q).invert()).clone();
        b.quaternion.premultiply(_q.setFromAxisAngle(eje, a)); H.push([b, eje, a]); } }
    for (const b of this.eyeBones) { _q.setFromEuler(_e.set(-this.look.y * 0.18, 0, this.look.x * 0.22)); b.quaternion.multiply(_q); }
    // (cuerpo nuevo: las clavículas a su sitio antes de los ajustes —la mano que va a la pelota y la pelota en la mano se
    // colocan ya con el hombro donde queda—; los huesos de giro, otra vez al final)
    if (this.giros) mueveGiros(this.giros);
    // (cómo quedan los huesos antes de los ajustes, para deshacerlos en la imagen siguiente)
    // (EN TODAS LAS FIGURAS, NO SOLO EN LAS QUE TIENEN post —22 dic 2026; el autor: «revisa todo frame por frame… debe estar todo perfecto»—: a los jueces,
    // los botilleros y los vecinos, el paso que da el pie al girarse —_anclaPies— y la postura de paseo se les sumaban sobre los de la imagen anterior
    // mientras su espera, casi quieta, no escribía el hueso: al juez que se giraba despacio siguiendo la pelota se le subía el pie solo hasta la cadera
    // y bajaba de golpe, 80 cm en una imagen, unas diez veces por minuto. La prueba: prueba-ritmo R5, con todas las figuras)
    {
      let A = this._antesPost;
      if (!A || (this.post && !A.todos)) { const todos = !!this.post, bs = []; this.root.traverse(o => { if (o.isBone && (todos || HUESOS_FLUIDOS.test(o.name))) bs.push(o); }); A = this._antesPost = { b: bs, q: bs.map(o => o.quaternion.clone()), p: bs.map(o => o.position.clone()), vale: false, todos }; }
      for (let i = 0; i < A.b.length; i++) { A.q[i].copy(A.b[i].quaternion); A.p[i].copy(A.b[i].position); }
      A.vale = true;
      if (this.post) this.post(this, dt);   // ajustes encima de la animación (p. ej. el brazo de golpear en la pelota)
    }
    // (los pies en el suelo —el cuerpo con su muelle y cada pie con su pierna— antes del alisado de tirones, que así suaviza
    // también lo que se dobla o estira la rodilla; y después, solo si el alisado ha dejado algún pie dentro del suelo, fuera)
    if (!globalThis.__sinErguido) this._erguido(dt);
    if (this.giros && !globalThis.__sinFlexion) this._flexiona(dt);
    if (this.giros && !globalThis.__sinPisar) this._pisaSuelo(dt);
    if (this.giros && !globalThis.__sinFluido) this._sinTirones(dt);
    if (this.manoFirme) this.manoFirme(dt);   // (la mano del golpe, otra vez en su sitio: lo que el alisado y los pies le hayan movido al cuerpo, ella no lo nota)
    this._dtP = dt; if (!globalThis.__sinAncla) this._anclaPies(dt);
    // (el tobillo a su tope antes de sacar los pies del suelo: girar el pie puede meter la punta, y así la pierna la saca)
    if (this.giros && !globalThis.__sinTobilloJuego) this._tobillos();
    if (this.giros && !globalThis.__sinPiePlano) this._piePlano();
    if (this.giros && !globalThis.__sinPisar) { this._sacaPies(); this._sinParedes(dt); }
    if (this.giros) mueveGiros(this.giros, true);
    this._updateSprings(dt);
    if (SOMBRA_PIES || this._sp) this._sombraPies(dt);
  }
  /** La pelota que lleva en la mano, donde la mano está ahora: lo que se mueva o se gire desde que se calculó su sitio —el alisado, los brazos que se
   *  separan del cuerpo—, la pelota con ella. La llama match.js al dibujarla, con los dos pelotaris ya colocados. (22 dic 2026; el autor: «la pelota no
   *  la tiene agarrada con la mano. La pelota sale y entra de la mano»: antes se ponía a mitad de camino y lo que la mano se movía después la dejaba atrás) */
  bolaAhora() { const B = this._bolaMano; if (B?.w) { B.h.updateWorldMatrix(true, false); B.h.localToWorld(B.w.copy(B.l)); } }
  // (la sombra de cada pie: ver sombrasPies, arriba. _sombraPies, cuando la figura se mueve; _ponSombras, también desde el repaso)
  _sombraPies(dt) { this._ponSombras(dt); }
  _seVe() { for (let o = this.root; o; o = o.parent) if (!o.visible) return false; return true; }
  _quitaSombras() { const S = this._sp; if (S) { for (const m of S.m) { m.parent?.remove(m); m.material.dispose(); } S.cuerpo?.parent?.remove(S.cuerpo); } this._sp = null; SP_TODAS.delete(this); }
  _ponSombras(dt) {
    let S = this._sp;
    if (!SOMBRA_PIES || QUALITY !== 'low') { if (S) this._quitaSombras(); return; }
    let top = this.root, F = top; while (top.parent) { F = top; top = top.parent; }
    if (!top.isScene) { if (S?.m.length) this._quitaSombras(); return; }   // (la figura, fuera de la escena: sus sombras, también)
    // (LA QUE ACABA DE VOLVER A VERSE, CON SU SITIO DE AHORA —29 dic 2026—: a lo escondido el motor no lo recoloca hasta que dibuja —engine/runtime.js, marcaRecolocar—, y
    // preguntarle dónde está daba el sitio de antes: el rival, que vuelve del descanso en la misma imagen en que cambia de sitio, dejaba su sombra en la silla, a 11 m de él)
    if (F.visible && !F.matrixWorldAutoUpdate) { F.matrixWorldAutoUpdate = true; F.updateMatrixWorld(true); }
    if (!S) {
      const B = {}; this.root.traverse(o => { if (o.isBone) for (const k of ['LeftFoot', 'LeftToeBase', 'RightFoot', 'RightToeBase', 'Hips']) if (!B[k] && o.name.endsWith(k)) B[k] = o; });
      if (!B.LeftFoot || !B.RightFoot) { this._sp = { m: [] }; return; }
      SP_TEX ||= texPie(); SP_GEO ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const m = ['Left', 'Right'].map(() => { const x = new THREE.Mesh(SP_GEO, new THREE.MeshBasicMaterial({ map: SP_TEX, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
        x.renderOrder = 1; x.frustumCulled = false; x.userData.noShadow = true; x.name = 'sombra-pie'; x.figura = this.root; return x; });   // (figura: de quién es, para las pruebas)
      S = this._sp = { B, m, base: null, cuerpo: null }; SP_TODAS.add(this);
    }
    if (!S.m.length) return;
    // (LA SOMBRA DEL CUERPO, LA MISMA PARA TODOS LOS QUE PISAN LA CANCHA: tu pelotari y los jueces llevaban su disco suave en el suelo —el de los
    // personajes del juego, util/blob.js— y el rival, los compañeros y el botillero de pie, solo las de los pies: uno parecía apoyado y el otro,
    // flotando. A quien el partido se lo pide —sombraCuerpo, game/fronton.js—, el mismo disco, bajo su cadera)
    if (this.sombraCuerpo && S.cuerpo === null) { S.cuerpo = makeBlob(0.5) || false; if (S.cuerpo) { S.cuerpo.name = 'sombra-cuerpo'; S.cuerpo.figura = this.root; } }
    const vis = this._seVe();
    for (const m of S.m) { if (m.parent !== top) top.add(m); m.visible = vis; }
    const C = S.cuerpo; if (C) { if (C.parent !== top) top.add(C); C.visible = vis && !!this.sombraCuerpo; }
    if (!vis) return;
    const y0 = this.root.getWorldPosition(_spR).y, h = [], P = [];
    for (const s of ['Left', 'Right']) { const F = S.B[s + 'Foot'], T = S.B[s + 'ToeBase'] || F; F.getWorldPosition(_spA); T.getWorldPosition(_spB);
      h.push(Math.min(_spA.y, _spB.y) - y0); P.push([_spA.x, _spA.z, _spB.x, _spB.z]); }
    // (a qué altura queda el hueso del pie cuando apoya: baja al momento con el pie más bajo y sube muy despacio)
    const lo = Math.min(h[0], h[1]); S.base = S.base == null ? lo : Math.min(S.base + (dt || 0) * 0.02, lo);
    for (let i = 0; i < 2; i++) { const m = S.m[i], [ax, az, bx, bz] = P[i], dx = bx - ax, dz = bz - az, L = Math.max(0.06, Math.hypot(dx, dz));
      const k = THREE.MathUtils.clamp(1 - (h[i] - S.base) / 0.16, 0, 1); m.visible = k > 0.03; m.material.opacity = 0.78 * k;
      m.position.set(ax + dx * 0.55, y0 + 0.018, az + dz * 0.55);   /* (a 2 cm: a 6 mm la tapaba el suelo del frontón y no se veía) */ m.rotation.set(0, Math.atan2(dx, dz), 0); m.scale.set(0.22, 1, Math.max(0.36, L * 1.2 + 0.24)); }   // (más grande que la zapatilla —11 por 28 cm—: si no, quedaba escondida debajo y no se veía)
    if (C && C.visible) { (S.B.Hips || this.root).getWorldPosition(_spA); C.position.set(_spA.x, y0 + 0.03, _spA.z); C.scale.set(0.95, 1, 0.95); }   // (del tamaño de la de tu pelotari: actors/player.js)
  }

  // LOS PIES, FIRMES EN EL SUELO (7 dic 2026, el autor: «el jugador al sacar no toca el suelo, va como levitando»; «es muy
  // importante que los pies apoyen en el suelo, ya que son parte del movimiento y de la generación de fuerza de golpeo… En
  // ningún momento se puede ni levitar ni traspasar»). Medido en un saque del partido: botando la pelota, agachado, los dos
  // pies a 4 cm del suelo; armando, de 3 a 10. Lo de antes (sinSuelo al cargar, los ajustes del partido) solo subía lo que se
  // metía en el suelo; lo que quedaba en el aire, en el aire se quedaba. Ahora, en el cuerpo nuevo, al final de cada imagen —con
  // todo lo de encima ya puesto: el golpe, el saque, el pie que se planta—: lo más bajo de la piel de los dos pies (la suela) y,
  // si no está justo en el suelo, el cuerpo entero baja o sube lo que falta desde la cadera, sin tocar las piernas: la postura
  // es la misma y el pie de apoyo pisa. Corriendo, lo más bajo de cada zancada (las últimas seis décimas): el vuelo entre una
  // y otra se queda; en la estirada, el salto de celebrar y el de rodillas, solo se sube lo que se meta (PIES_CORRE, PIES_AIRE).
  // Con un golpe en marcha (golpeEntero), aunque corra por debajo, el pie pisa siempre. Va lo último —después del alisado de
  // tirones, que también gira las piernas— y se deshace al empezar la imagen siguiente, como el resto de ajustes
  // (cuánto pesa ahora la carrera y lo que se apoya en otra cosa, de 0 a 1: lo que el golpe deja de la animación de debajo)
  _vuela() { let c = 0, a = 0, cm = 0; const Z = this._pielPies?.zancada || {};
    for (const n in this.actions) { const x = this.actions[n]; if (!x.isRunning()) continue; const w = x.getEffectiveWeight(); if (PIES_CORRE.test(n)) { c += w; cm += w * (Z[n] || 0); } else if (PIES_AIRE.test(n)) a += w; }   // (sin Object.entries: en cada imagen y por cada personaje, una lista nueva que recoger)
    cm = c > 1e-4 ? cm / c : 0;
    // (con un golpe en marcha —entrando, pegando o saliendo— el pie pisa siempre: el apoyo es parte del golpe)
    // (pero solo lo que manden las piernas del golpe —armSwing, _gePiernas—: corriendo a 4 o 5 m/s, con el brazo aún acabando el
    // golpe, las piernas son las de la carrera y pegar el pie al suelo en cada imagen le quitaba el vuelo de la zancada: la
    // cadera seguía al pie y saltaba hasta 12 cm por imagen². Medido en partido, tools/pelotari-calidad-partido.mjs, 7 dic 2026)
    // (y al pasar de andar a correr, mientras pese más lo de andar, pisa como andando)
    // (y agachado a por una pelota baja, también pisa: se apoya para bajar; sin esto, se quedaba en el aire a media zancada)
    const g = (this._ge ? 1 - Math.min(1, Math.max(0, this._gePiernas ?? 1)) : 1) * (1 - Math.min(1, (this._bajoK || 0) * 1.6)), u = Math.min(1, Math.max(0, (Math.min(1, c) - 0.5) / 0.5));
    c = u * u * (3 - 2 * u) * g; a = Math.min(1 - c, a * g); return { c, a, cm }; }
  // (lo más bajo de la suela de los dos pies, sobre el suelo —el de la raíz del pelotari—, en metros; las pruebas lo miden)
  _alturaPies() {
    const P = this._pielPies || (this._pielPies = this._preparaPies()); if (!P) return null;
    this.root.updateMatrixWorld(true);
    let min = Infinity;
    for (const g of P.mallas) { _pm4.multiplyMatrices(g.m.matrixWorld, g.m.bindMatrixInverse);
      for (let i = 0; i < g.b.length; i++) { _pv.copy(g.v[i]).applyMatrix4(g.b[i].matrixWorld).applyMatrix4(_pm4); if (_pv.y < min) min = _pv.y; } }
    if (!isFinite(min)) return null;
    return min - this.root.getWorldPosition(_pv2).y;
  }
  // (lo más bajo de la suela de cada pie por separado —izquierdo, derecho—, sobre el suelo; para doblar o estirar esa pierna)
  _alturaLados(out) {
    const P = this._pielPies; if (!P) return null;
    let L = Infinity, R = Infinity;
    for (const g of P.mallas) { g.izq ||= g.b.map(b => /Left/.test(b.name)); _pm4.multiplyMatrices(g.m.matrixWorld, g.m.bindMatrixInverse);
      for (let i = 0; i < g.b.length; i++) { _pv.copy(g.v[i]).applyMatrix4(g.b[i].matrixWorld).applyMatrix4(_pm4); if (g.izq[i]) { if (_pv.y < L) L = _pv.y; } else if (_pv.y < R) R = _pv.y; } }
    const y0 = this.root.getWorldPosition(_pv2).y; out[0] = L - y0; out[1] = R - y0; return out;
  }
  // (el pie de un lado, subido —o bajado— dy en vertical con la pierna: la rodilla se dobla o se estira sobre su bisagra lo justo
  // y el muslo apunta al sitio nuevo, la cadera quieta y la planta mirando adonde miraba; como sube en sinSuelo, imagen a imagen.
  // Con la pierna recta, la bisagra es la de la última vez que se vio doblada)
  // (LAS PIERNAS CON FLEXIÓN. El autor, 8 dic 2026, noche, después de jugar: «es como si no tuviera flexibilidad en las piernas, ni en
  // las rodillas, ni en los tobillos. Esto es muy importante porque las piernas, aparte de correr, dan potencia, apoyo». Corriendo,
  // andando y de lado, el cuerpo nuevo iba con las piernas casi rectas, tieso. Ahora, al moverse, la cadera baja unos centímetros
  // y cada pie se queda donde estaba, con su pierna: la rodilla y el tobillo se doblan, como un pelotari, que se mueve agachado y
  // con apoyo. Menos mientras mandan las piernas de un golpe, que traen las suyas. SIN=__sinFlexion, como antes)
  _flexiona(dt = 1 / 30) {
    const FLEX = { Run: 0.075, Sprint: 0.06, Walk: 0.055 }, n = this.currentName || '', lat = /^(Lateral|Shuffle)/.test(n);
    const obj = Math.max(Math.max(0, (FLEX[n] ?? (lat ? 0.06 : 0)) * (this._ge ? 1 - Math.min(1, Math.max(0, this._gePiernas ?? 0)) : 1) - Math.max(0, this._bajo || 0)), this._bajaGolpe || 0);
    // (agachándose para un golpe de abajo, más deprisa: una vez y media más rápido que el muelle de correr)
    this._flex = (this._flex ?? 0) + (obj - (this._flex ?? 0)) * (1 - Math.exp(-dt / ((this._bajaGolpe || 0) > (this._flex ?? 0) ? 0.07 : 0.15)));
    const h = this._flex; if (!(h > 0.003)) return;
    const H = this._caderaB || (this._caderaB = (() => { let r = null; this.root.traverse(o => { if (!r && o.isBone && /Hips$/.test(o.name)) r = o; }); return r; })()); if (!H?.parent) return;
    this.root.updateMatrixWorld(true);
    const v = H.getWorldPosition(this._flexV || (this._flexV = new THREE.Vector3())); v.y -= h; H.position.copy(H.parent.worldToLocal(v));
    this.root.updateMatrixWorld(true); this._muevePie(0, h); this._muevePie(1, h); this.root.updateMatrixWorld(true);
  }
  _muevePie(lado, dy) {
    const PB = this._piernasB || (this._piernasB = ['Left', 'Right'].map(s => { const B = {}; this.root.traverse(o => { if (o.isBone) for (const k of ['UpLeg', 'Leg', 'Foot']) if (!B[k] && new RegExp('(^|[^A-Za-z])' + s + k + '$').test(o.name.replace(/^mixamorig:?/, ' '))) B[k] = o; }); return B.UpLeg && B.Leg && B.Foot ? { A: B.UpLeg, F: B.Leg, H: B.Foot, nl: null } : null; }));
    const x = PB[lado]; if (!x) return;
    const T0 = this._tPie || (this._tPie = { q: new THREE.Quaternion(), q2: new THREE.Quaternion(), S: new THREE.Vector3(), E: new THREE.Vector3(), H: new THREE.Vector3(), T: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), n: new THREE.Vector3() });
    const qH = x.H.getWorldQuaternion(T0.q), S = x.A.getWorldPosition(T0.S), E = x.F.getWorldPosition(T0.E), H = x.H.getWorldPosition(T0.H);
    const a = S.distanceTo(E), b = E.distanceTo(H), T = T0.T.copy(H); T.y += dy; if (a < 1e-4 || b < 1e-4) return;
    // (al alargarla, la misma cuenta que con el pie plantado —hastaDonde—: aquí es donde más se bloqueaba, bajando a pisar el pie que se queda atrás)
    const d = Math.max(Math.abs(a - b) + 1e-4, dy < 0 && !globalThis.__piernaBloquea ? hastaDonde(S.distanceTo(T), a + b, S.distanceTo(H)) : Math.min(a + b - 1e-4, S.distanceTo(T)));
    const eS = T0.a.subVectors(S, E), eH = T0.b.subVectors(H, E), cur = eS.angleTo(eH), want = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
    const nh = T0.n.crossVectors(eS, eH), sn = nh.length() / (a * b);
    const qF = x.F.getWorldQuaternion(new THREE.Quaternion());
    if (sn > 0.1) { nh.normalize(); x.nl = (x.nl || new THREE.Vector3()).copy(nh).applyQuaternion(qF.clone().invert()); } else if (x.nl) nh.copy(x.nl).applyQuaternion(qF); else nh.set(1, 0, 0).applyQuaternion(qF);
    const ponMundo = (o, qw) => { o.quaternion.copy(o.parent.getWorldQuaternion(T0.q2).invert().multiply(qw)); o.updateMatrixWorld(true); };
    if (Math.abs(want - cur) > 1e-5) ponMundo(x.F, new THREE.Quaternion().setFromAxisAngle(nh, want - cur).multiply(qF));
    const H2 = x.H.getWorldPosition(T0.a).sub(S), Tl = T0.b.subVectors(T, S);
    if (H2.lengthSq() > 1e-10 && Tl.lengthSq() > 1e-10) ponMundo(x.A, new THREE.Quaternion().setFromUnitVectors(H2.normalize(), Tl.normalize()).multiply(x.A.getWorldQuaternion(new THREE.Quaternion())));
    ponMundo(x.H, qH.clone());
  }
  // (NADIE RESBALA AL GIRARSE. El autor, 14 dic 2026, noche: «Que todos los personajes del juego hagan movimientos humanos reales. Desde
  // pasarle la pelota, girarse, levantarse, aplaudir, andar, correr… No quiero que nadie resbale o se gire resbalando». Parados, los cuerpos
  // giraban con los pies pegados a la animación de quieto: medido en un partido entero, las puntas de los pies de jueces y pelotaris se
  // deslizaban por el suelo —el juez, siguiendo la pelota con el cuerpo; el pelotari, colocándose o volviéndose al frontis—. Ahora, de pie
  // y sin andar, cada pie se queda donde pisó —sitio y hacia dónde apunta— con la pierna doblándose lo justo, y cuando el cuerpo se ha
  // girado o movido tanto que la pierna se tuerce —un palmo de sitio o 25° de giro—, da un paso: se levanta, va a donde lo pone la
  // animación y vuelve a apoyarse; nunca los dos pies a la vez. Andando, corriendo, en un golpe, saltando o sentado, nada de esto: esos
  // movimientos ya traen sus pasos. SIN=__sinAncla)
  // ANDAR ERGUIDO (16 dic 2026; el autor: «andar más erguido, con las rodillas menos dobladas»). El paso de andar y el paseo traían la pierna
  // de apoyo doblada unos 30° —andando de verdad, unos 15°— y el tronco de algunos cuerpos echado 10° hacia atrás. Mientras anda, con el peso
  // del paso —entra y sale con él, sin saltos—: la cadera sube lo que dejan las piernas (hasta 4 cm) y cada pierna se vuelve a doblar para
  // que el pie siga exactamente donde lo ponía el paso —así no resbala nada nuevo—; y el tronco, a 4° hacia delante, repartido en los tres
  // huesos de la espalda, con la cabeza mirando adonde miraba. Todo se deshace al empezar la imagen siguiente. SIN=__sinErguido
  _erguido(dt) {
    const E = this._erg ||= { s: 0, dh: 0, antes: [], B: null };
    let w = 0; if (!this.oneShot && !this.sentado) for (const k of ['Walk', 'Paseo']) { const a = this.actions[k]; if (a && a.isRunning()) w += a.getEffectiveWeight(); }
    w *= 1 - Math.min(1, (this._bajoK || 0) * 1.6);   // (agachándose a por la pelota, no: enderezaba la espalda justo entonces)
    E.s += (Math.min(1, w) - E.s) * (1 - Math.exp(-Math.max(0, dt) / 0.15));
    if (E.s < 0.02 || !(dt > 0)) { E.dh = 0; return; }
    if (!E.B) { const B = {}; this.root.traverse(o => { if (!o.isBone) return; const n = o.name.replace(/^mixamorig:?/, ''); for (const k of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot']) if (!B[k] && new RegExp('(^|[^A-Za-z])' + k + '$').test(' ' + n)) B[k] = o; }); E.B = B; }
    const B = E.B; if (!B.Hips || !B.Spine || !B.Neck || !B.LeftUpLeg || !B.LeftLeg || !B.LeftFoot || !B.RightUpLeg || !B.RightLeg || !B.RightFoot) return;
    const guarda = (b) => { if (!E.antes.some(x => x[0] === b)) E.antes.push([b, b.quaternion.clone(), b.position.clone()]); };
    const V = THREE.Vector3, Q = THREE.Quaternion, gp = (b) => b.getWorldPosition(new V()), gq = (b) => b.getWorldQuaternion(new Q());
    const giraMundo = (b, eje, a) => { guarda(b); const P = b.parent.getWorldQuaternion(new Q()), l = eje.clone().applyQuaternion(P.clone().invert()); b.quaternion.premultiply(new Q().setFromAxisAngle(l, a)); b.updateMatrixWorld(true); };
    this.root.updateMatrixWorld(true);
    const Y = new V(0, 1, 0), F = new V(0, 0, 1).applyQuaternion(gq(this.root)).setY(0);
    if (F.lengthSq() < 1e-6) return; F.normalize(); const Rl = new V().crossVectors(Y, F).normalize();
    // (1) el tronco: de la cadera al cuello, a 4° hacia delante; lo de los lados, como venía
    // (en dos pasadas: la espalda gira desde encima de la cadera y una sola se quedaba corta)
    for (let pasada = 0; pasada < 2; pasada++) { const T = gp(B.Neck).sub(gp(B.Hips)), tf = T.dot(F), ty = T.dot(Y), tl = T.dot(Rl), r = Math.hypot(tf, ty), fi = Math.atan2(tf, ty);
      const quiere = fi + Math.max(-0.25, Math.min(0.25, (0.07 - fi))) * E.s;
      const D = new V().addScaledVector(Rl, tl).addScaledVector(F, r * Math.sin(quiere)).addScaledVector(Y, r * Math.cos(quiere));
      const eje = new V().crossVectors(T, D), sn = eje.length(), a = Math.atan2(sn, T.dot(D));
      if (sn > 1e-6 && a > 0.002) { eje.multiplyScalar(1 / sn); const Hs = [B.Spine, B.Spine1, B.Spine2].filter(Boolean), qn = gq(B.Neck);
        for (const b of Hs) giraMundo(b, eje, a / Hs.length);
        // (la cabeza, como estaba en el mundo: el cuello deshace lo que ha girado la espalda)
        guarda(B.Neck); B.Neck.quaternion.copy(B.Neck.parent.getWorldQuaternion(new Q()).invert().multiply(qn)); B.Neck.updateMatrixWorld(true); } }
    // (2) la cadera arriba, lo que dejen las dos piernas sin estirarse del todo, y los pies donde estaban
    const piernas = [['LeftUpLeg', 'LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg', 'RightFoot']].map(([u, l, f]) => {
      const S = gp(B[u]), K = gp(B[l]), H = gp(B[f]); return { U: B[u], L: B[l], Fo: B[f], S, K, H, qf: gq(B[f]), l1: S.distanceTo(K), l2: K.distanceTo(H) }; });
    let dmax = 0.04; for (const p of piernas) { const r = p.H.clone().sub(p.S), h2 = r.x * r.x + r.z * r.z, Lm = (p.l1 + p.l2) * 0.993; dmax = Math.min(dmax, Lm * Lm > h2 ? r.y + Math.sqrt(Lm * Lm - h2) : 0); }
    E.dh += (Math.max(0, dmax) * E.s - E.dh) * (1 - Math.exp(-dt / 0.08));
    if (E.dh < 0.001) return;
    { guarda(B.Hips); const H0 = gp(B.Hips).addScaledVector(Y, E.dh); B.Hips.position.copy(B.Hips.parent.worldToLocal(H0)); B.Hips.updateMatrixWorld(true); }
    for (const p of piernas) {
      const S = gp(p.U), K = gp(p.L), T = p.H, l1 = p.l1, l2 = p.l2;
      const dv = new V().subVectors(T, S), D = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, dv.length())); dv.normalize();
      const polo = new V().subVectors(K, S); polo.addScaledVector(dv, -polo.dot(dv)); if (polo.lengthSq() < 1e-8) polo.copy(F); polo.normalize();
      const ca = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))), K2 = S.clone().addScaledVector(dv, l1 * Math.cos(ca)).addScaledVector(polo, l1 * Math.sin(ca)), T2 = S.clone().addScaledVector(dv, D);
      for (const [b, c, quiere] of [[p.U, p.L, K2.clone().sub(S)], [p.L, p.Fo, T2.clone().sub(K2)]]) {
        const desde = gp(c).sub(gp(b)); if (desde.lengthSq() < 1e-10 || quiere.lengthSq() < 1e-10) continue;
        guarda(b); const qw = gq(b).premultiply(new Q().setFromUnitVectors(desde.normalize(), quiere.normalize()));
        b.quaternion.copy(b.parent.getWorldQuaternion(new Q()).invert().multiply(qw)); b.updateMatrixWorld(true); }
      guarda(p.Fo); p.Fo.quaternion.copy(p.L.getWorldQuaternion(new Q()).invert().multiply(p.qf)); p.Fo.updateMatrixWorld(true);
    }
  }
  _anclaPies(dt = 1 / 30) {
    const n = this.currentName || '', os = this.oneShot?.name || '';
    const mueve = this.sentado || /^(Run|Sprint|Walk|Paseo|Lateral|Shuffle|Back|Jog|Estirada|Jump|Land|Sienta|Levanta|Victoria)/.test(n)
      || !!this.oneShot?.golpe || /^(Jump|Land|Estirada|Victoria|Celebrate2|Celebrate3|Sad2|Sienta|Levanta|Hit|Saque|Gancho|Volea|Derecha|Izquierda|Golpe)/.test(os);
    // (y pegando, los pies del golpe: cada uno se queda donde pisa y da su paso —_geAncla, golpeEntero; 23 dic 2026—)
    // (SI EL GOLPE CAMBIA A MEDIAS —de brazo al tocar la pelota, o de idea dos décimas antes—, LOS PIES SIGUEN PLANTADOS —24 dic 2026, tools/prueba-ritmo.mjs R4
    // y R5—: el golpe nuevo arranca con su peso a cero y, la décima que tarda en entrar, el anclaje se soltaba y volvía: el pie iba a donde lo pone la animación y
    // regresaba —hasta 13 cm, a 33-40 m/s la rodilla—. Con un golpe que sustituye a otro, el anclaje del que se va hace de puente hasta que el nuevo llega a su
    // altura, tres décimas y media como mucho. Al acabar un golpe sin otro detrás, como siempre. SIN=__sinPuentePies)
    const egCrudo = this._ge ? Math.min(1, Math.max(0, this._geAncla || 0)) : 0, PU = this._puenteP || (this._puenteP = { ge: null, n: '', eg: 0, t: 0, v: 0 });
    // (un golpe releva a otro: o es otro objeto —el que entra ya tocando— o es el mismo con otro nombre —el que cambia de idea armando—: golpeEntero)
    if (this._ge !== PU.ge || (this._ge && this._ge.n !== PU.n)) { if (this._ge && PU.ge && PU.eg > 0.3 && !globalThis.__sinPuentePies) { PU.t = 0.35; PU.v = PU.eg; } else PU.t = 0; PU.ge = this._ge || null; PU.n = this._ge?.n || ''; }
    if (PU.t > 0) { PU.t -= dt; if (egCrudo >= PU.v || !this._ge) PU.t = 0; }
    const enGolpe = this._ge ? Math.max(egCrudo, PU.t > 0 ? PU.v * Math.min(1, PU.t / 0.1) : 0) : 0; PU.eg = enGolpe;
    const v = this.speed || 0, wq = Math.max(enGolpe, mueve ? 0 : Math.max(0, Math.min(1, 1 - (v - 0.45) / 0.35)) * (1 - Math.min(1, Math.max(0, this._gePiernas ?? 0) * 3)));
    const A = this._anc || (this._anc = { w: 0, pies: null, P: [new THREE.Vector3(), new THREE.Vector3()], Q: [new THREE.Quaternion(), new THREE.Quaternion()], paso: [null, null], hay: false,
      a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), e: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), r0: new THREE.Vector3(), Y: new THREE.Vector3(0, 1, 0) });
    // (AL PARARSE DESPUÉS DE ANDAR O CORRER, LOS PIES SE PLANTAN AL MOMENTO donde pisaban —15 dic 2026; el autor: «Todos los movimientos
    // tienen que ser orgánicos y que tengan una lógica»—. El anclaje entraba poco a poco —una décima larga— y, mientras, el fundido de andar a
    // quieto llevaba los pies de la zancada a la postura de parado: medido paso a paso, 3 cm por imagen, 40 cm en dos décimas, los dos
    // pies patinando. Ahora se quedan donde estaban y el que ha quedado lejos de su sitio da un paso —el paso de asentarse que da
    // cualquiera al pararse—. SIN=__sinFrenoPaso)
    const loco = /^(Run|Sprint|Walk|Paseo|Lateral|Shuffle|Back|Jog)/.test(n), deAndar = A.loco && !loco && !mueve && !globalThis.__sinFrenoPaso; A.loco = loco;
    // (y si aún se estaba soltando de donde pisó antes de andar —dos pasos cortos—, se plantan donde se VEN, no en aquel sitio: el pie saltaba 20 cm. 22
    // dic 2026, prueba-ritmo)
    let recoge = -1; if (deAndar && A.hay && wq > 0.5) { recoge = A.w; A.w = wq; }
    else A.w += (wq - A.w) * (1 - Math.exp(-dt / (wq > A.w ? 0.12 : 0.06)));
    if (!A.pies) A.pies = ['Left', 'Right'].map(s => { const B = {}; this.root.traverse(o => { if (o.isBone) for (const k of ['UpLeg', 'Leg', 'Foot']) if (!B[k] && new RegExp('(^|[^A-Za-z])' + s + k + '$').test(o.name.replace(/^mixamorig:?/, ' '))) B[k] = o; }); return B.UpLeg && B.Leg && B.Foot && B.Leg.parent === B.UpLeg && B.Foot.parent === B.Leg ? B : null; });
    if (!A.pies[0] || !A.pies[1]) return;
    this.root.updateMatrixWorld(true);
    const raiz = this.root.getWorldPosition(A.a), salto = A.hay && raiz.distanceTo(A.r0) > 0.5; A.r0.copy(raiz);
    // (donde los pone la animación y hacia dónde apunta cada pie, solo el giro alrededor de la vertical)
    const yawDe = (q) => { const f = A.e.set(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z); };
    const anim = A.pies.map(B => ({ P: B.Foot.getWorldPosition(new THREE.Vector3()), H: B.Foot.getWorldPosition(new THREE.Vector3()), Q: B.Foot.getWorldQuaternion(new THREE.Quaternion()) }));
    if (A.w < 0.01 || salto || !A.hay) { for (let i = 0; i < 2; i++) { A.P[i].copy(anim[i].P); A.Q[i].copy(anim[i].Q); A.paso[i] = null; } A.hay = true; A.polo = null; if (A.w < 0.01) return; }   // (A.polo: hacia dónde doblaba cada rodilla; sin anclar, se olvida)
    if (recoge >= 0 && !salto) for (let i = 0; i < 2; i++) { A.P[i].lerpVectors(anim[i].P, A.P[i], recoge); A.Q[i].slerpQuaternions(anim[i].Q, A.Q[i], recoge); A.paso[i] = null; }
    // (¿hace falta un paso? el pie que más se ha torcido, si el otro está apoyado)
    // (pegando, a su sitio del golpe, no a donde vaya llevando el cuerpo: _pieMeta; y tocando la pelota, los dos quietos)
    const MP = enGolpe > 0.3 && this._pieMeta ? this._pieMeta : null, quietos = enGolpe > 0.3 && !globalThis.__sinPieMeta && ((MP && MP.tc < 0.05) || (!MP && this._ge?.fase === 'sigue' && this._geDesde < 0.12));
    if (MP) for (let i = 0; i < 2; i++) { const y = anim[i].P.y; anim[i].P.copy(MP.P[i]); anim[i].P.y = y; anim[i].Qm = MP.Q[i]; }
    const err = [0, 1].map(i => { const Qa = anim[i].Qm || anim[i].Q, dx = anim[i].P.x - A.P[i].x, dz = anim[i].P.z - A.P[i].z, dy = Math.atan2(Math.sin(yawDe(Qa) - yawDe(A.Q[i])), Math.cos(yawDe(Qa) - yawDe(A.Q[i])));
      return { d: Math.hypot(dx, dz), g: Math.abs(dy) }; });
    // (y con prisa —menos de tres décimas para pegar—, el segundo pie sale cuando el primero va por la mitad: el saltito con que un pelotari se asienta. Si no,
    // decidido el golpe tarde, al segundo no le daba tiempo y uno de cada diez golpes se daba con los pies juntos; tools/prueba-posturas.mjs, P4)
    const libre = !A.paso[0] && !A.paso[1], medio = !libre && MP && MP.tc < 0.3 ? [0, 1].find(i => A.paso[i] && !A.paso[1 - i] && A.paso[i].t / A.paso[i].dur >= 0.5) : undefined;
    if ((libre || medio !== undefined) && !quietos) {
      const malo = (libre ? [0, 1] : [1 - medio]).filter(i => err[i].d > (MP ? 0.08 : 0.11) || err[i].g > 0.44).sort((i, j) => (err[j].d + err[j].g * 0.25) - (err[i].d + err[i].g * 0.25))[0];
      if (malo != null) A.paso[malo] = { t: 0, dur: MP ? Math.max(0.1, Math.min(0.22, MP.tc * 0.42)) :   /* (con prisa, pasos cortos de tiempo: que a los dos pies les dé tiempo antes de pegar) */ (0.26 + Math.min(0.12, err[malo].d * 0.4)) * (1 - 0.35 * enGolpe), P0: A.P[malo].clone(), Q0: A.Q[malo].clone(), P1: anim[malo].P.clone(), Q1: (anim[malo].Qm || anim[malo].Q).clone(), suave: enGolpe > 0.05,
        // (EL SEGUNDO PIE, A RAS DE SUELO —24 dic 2026, tools/prueba-posturas.mjs P10—: si sale con el primero aún en el aire y sube lo mismo, a media zancada los
        // dos van a 4 o 5 cm del suelo a la vez, y con pocas imágenes por segundo —un móvil lento, la máquina de pruebas cargada— uno de cada veinte golpes se
        // daba así, sin pisar. Sale arrastrándose: 2 cm como mucho, y siempre hay un pie que no pasa de ahí. SIN=__pasoAlto)
        bajo: medio !== undefined && !globalThis.__pasoAlto };
    }
    for (let i = 0; i < 2; i++) {
      const B = A.pies[i], an = anim[i]; let alto = 0;
      const T = A.b, QT = A.q;
      if (A.paso[i]) { const p = A.paso[i]; p.t += dt; const u = Math.min(1, p.t / p.dur), s = u * u * (3 - 2 * u);
        // (ADONDE VA EL PASO, SIN SALTOS —23 dic 2026, tools/prueba-ritmo.mjs R4 y R5—: pegando, el sitio del pie cambia de golpe si cambia el golpe o la cuenta de
        // dónde estará el cuerpo, y el pie, a medio paso, saltaba con él: 30 cm en una imagen, 46 m/s, o iba y venía 11 cm. El paso va a un sitio que sigue al de
        // verdad poco a poco —siete centésimas—; andando o parado, como siempre, al del momento)
        // (el paso que empezó pegando, suave hasta que acaba: al soltarse el golpe a medio paso, el pie saltaba al sitio de andar)
        // (ESTA CUENTA NO SE HACÍA —24 dic 2026—: desde el 23 por la noche, el comentario de arriba iba en la misma línea, delante de ella, y la dejaba
        // comentada. El paso iba al sitio que se pedía al empezarlo y no lo seguía: con el cuerpo moviéndose, el pie acababa lejos de donde tocaba y daba otro
        // paso, y otro. tools/comentario-tapa.mjs, en errores-fijos, busca en todo src/ código detrás de un comentario en su misma línea)
        const kS = (p.suave || enGolpe > 0.05) && p.P1 ? 1 - Math.exp(-Math.max(0, dt) / 0.07) : 1;
        if (!globalThis.__pasoSinSeguir) { (p.P1 ||= an.P.clone()).lerp(an.P, kS); (p.Q1 ||= (an.Qm || an.Q).clone()).slerp(an.Qm || an.Q, kS); }
        T.copy(p.P0).lerp(p.P1, s); T.y = an.P.y; QT.copy(p.Q0).slerp(p.Q1, s); alto = Math.sin(Math.PI * u) * (p.bajo ? 0.02 : 0.065);
        if (u >= 1) { A.P[i].copy(p.P1); A.Q[i].copy(p.Q1); A.paso[i] = null; } else { A.P[i].copy(T); A.Q[i].copy(QT); } }
      else { T.copy(A.P[i]); QT.copy(A.Q[i]); }
      // (la altura, la de la animación —talón que sube, rodilla que baja— más lo que sube el pie al dar el paso; y el pie, con su
      // inclinación de la animación y apuntando adonde quedó apoyado)
      T.y = an.P.y + alto; T.lerp(an.H, 1 - A.w);
      const dYaw = Math.atan2(Math.sin(yawDe(QT) - yawDe(an.Q)), Math.cos(yawDe(QT) - yawDe(an.Q))) * A.w;
      const qPie = A.q2.setFromAxisAngle(A.Y, dYaw).multiply(an.Q);
      // (la pierna, con dos huesos: la cadera quieta, la rodilla en el plano en que ya se doblaba)
      const S = B.UpLeg.getWorldPosition(A.c), K = B.Leg.getWorldPosition(A.d), H = an.H || an.P;
      const l1 = S.distanceTo(K), l2 = K.distanceTo(H); if (l1 < 1e-4 || l2 < 1e-4) continue;
      // (LA PIERNA NO SE BLOQUEA RECTA —28 dic 2026, tools/prueba-ritmo.mjs R4—: con el pie plantado y el cuerpo yéndose, el sitio del pie queda por un momento más lejos
      // de lo que da la pierna; se estiraba del todo y, un centímetro más cerca, la rodilla salía cinco centímetros de golpe —cerca de recta, lo que asoma la rodilla va con la
      // raíz de lo que falta—: doblar, estirar y volver a doblar en tres imágenes al acabar el golpe. Ahora, en los últimos centímetros se estira cada vez más despacio y
      // no llega a bloquearse; hasta donde la estira la propia animación, tal cual. SIN=__piernaBloquea)
      const dv = A.e.subVectors(T, S), D = globalThis.__piernaBloquea ? Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, dv.length())) : Math.max(Math.abs(l1 - l2) + 1e-3, hastaDonde(dv.length(), l1 + l2, S.distanceTo(H))); dv.normalize();
      const polo = new THREE.Vector3().subVectors(K, S); const hs = new THREE.Vector3().subVectors(H, S).normalize(); polo.addScaledVector(hs, -polo.dot(hs));
      // (LA RODILLA NO SALTA CON LA PIERNA RECTA —24 dic 2026, tools/prueba-ritmo.mjs R4 y R5—: hacia dónde dobla la rodilla se sacaba de la postura de la
      // animación —lo que la rodilla se aparta de la línea de la cadera al pie—. Con la pierna de la animación casi recta, eso mide milímetros y su dirección
      // es ruido: si a la vez el pie anclado pedía doblar la pierna —el cuerpo en la postura de un golpe y los pies plantados para otro—, la rodilla saltaba
      // de un lado a otro, 30 o 40 cm de una imagen a la siguiente con el pie quieto (al acabar el gancho, 33-53 m/s). Ahora, cuanto menos se aparta la
      // rodilla de esa línea —de 6 cm para abajo—, más cuenta hacia dónde doblaba en la imagen anterior, guardado respecto al cuerpo; y sin nada, hacia
      // delante. SIN=__poloSuelto)
      // (Y GIRA A SU PASO: aunque la rodilla de la animación se aparte bien de la línea, si un golpe releva a otro el plano en que dobla la pierna cambia
      // de uno a otro en tres o cuatro imágenes —la rodilla, a 48-56 m/s—. De una imagen a la siguiente, ese plano no gira más deprisa que 14 rad/s: la
      // rodilla, a menos de 4 m/s por ese giro. Al empezar a anclar no hay imagen anterior y vale el de la animación tal cual)
      const qR = this.root.getWorldQuaternion(A.q3), pl = polo.length(), ant = (A.r1 ||= new THREE.Vector3()), PA = (A.polo ||= [null, null]), hayAnt = !!PA[i];
      if (hayAnt) ant.copy(PA[i]).applyQuaternion(qR); else ant.set(0, 0, 1).applyQuaternion(qR);
      if (globalThis.__poloSuelto) { if (pl < 1e-4) polo.copy(ant); }
      else if (pl < 1e-4) polo.copy(ant);
      else { const kr = Math.min(1, Math.max(0, (0.06 - pl) / 0.045)); polo.multiplyScalar(1 / pl); if (kr > 0) { if (polo.dot(ant) < 0) polo.copy(ant); else polo.lerp(ant, kr); } }
      polo.addScaledVector(dv, -polo.dot(dv)); if (polo.lengthSq() < 1e-8) polo.copy(ant).addScaledVector(dv, -ant.dot(dv)); polo.normalize();
      const crudo = (A.r2 ||= new THREE.Vector3()).copy(polo);   // (el de la animación, tal cual: al soltarse el anclaje, la rodilla tiene que estar ya ahí)
      if (hayAnt && !globalThis.__poloSuelto && !globalThis.__poloDeGolpe) { ant.addScaledVector(dv, -ant.dot(dv)); if (ant.lengthSq() > 1e-8) { ant.normalize(); const an = ant.angleTo(polo), tope = 14 * Math.max(0, dt);
          if (an > tope && an > 1e-4) { polo.copy(ant).applyQuaternion((A.q4 ||= new THREE.Quaternion()).setFromUnitVectors(ant, polo).slerp(A.q5 ||= new THREE.Quaternion(), 1 - tope / an)).normalize(); } } }
      // (y con el anclaje soltándose —A.w por debajo de un tercio—, vuelve poco a poco al de la animación: si no, al dejar de anclar, la pierna pasaba de golpe
      // de la rodilla «recordada» a la de la animación —35-39 m/s en la última imagen del gancho—)
      if (!globalThis.__poloSuelto && A.w < 0.35) { const kw = Math.max(0, A.w / 0.35); if (crudo.dot(polo) > -0.9) polo.lerp(crudo, 1 - kw * kw * (3 - 2 * kw)).normalize(); else if (kw < 0.5) polo.copy(crudo); }
      PA[i] = (PA[i] || new THREE.Vector3()).copy(polo).applyQuaternion((A.q4 ||= new THREE.Quaternion()).copy(qR).invert());
      const ca = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))), K2 = S.clone().addScaledVector(dv, l1 * Math.cos(ca)).addScaledVector(polo, l1 * Math.sin(ca));
      const T2 = S.clone().addScaledVector(dv, D);
      for (const [b, c, quiere] of [[B.UpLeg, B.Leg, K2.clone().sub(S)], [B.Leg, B.Foot, T2.clone().sub(K2)]]) {
        const desde = c.getWorldPosition(new THREE.Vector3()).sub(b.getWorldPosition(new THREE.Vector3())); if (desde.lengthSq() < 1e-10 || quiere.lengthSq() < 1e-10) continue;
        A.q3.setFromUnitVectors(desde.normalize(), quiere.normalize()); const qw = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(A.q3);
        b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qw)); b.updateMatrixWorld(true);
      }
      B.Foot.quaternion.copy(B.Leg.getWorldQuaternion(A.q3).invert().multiply(qPie)); B.Foot.updateMatrixWorld(true);
    }
  }
  // (EL PIE NUNCA SE TUERCE. El autor, 8 dic 2026, noche, con un vídeo de la repetición: «al final se le acaba torciendo el pie… esto
  // no puede ocurrir, que los pies se le tuerzan». Los movimientos ya traen el tobillo dentro de lo humano —mecanicaReal, al
  // cargarlos—, pero lo que se pone encima en el juego —la mezcla de dos movimientos, la pierna que se dobla o se estira para pisar,
  // el alisado— podía dejar el pie girado de lado respecto a la pierna. Ahora, en cada imagen y lo último en las piernas, el tobillo
  // con sus topes de siempre —MECA: la punta 20° arriba y 50° abajo, 12° a los lados y 15° de canto—; el pie que se pase, a su tope.
  // SIN=__sinTobilloJuego)
  _tobillos() {
    const L = this._tob || (this._tob = (() => {
      const out = []; let sk = null; this.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton?.bones?.some(b => /Foot$/.test(b.name))) sk = o.skeleton; }); if (!sk) return out;
      const bone = (n) => sk.bones.find(b => b.name.replace(/^mixamorig:?/, '') === n);
      for (const s of ['Left', 'Right']) { const Lg = bone(s + 'Leg'), P = bone(s + 'Foot'), D = bone(s + 'ToeBase'); if (!Lg || !P || !D || P.parent !== Lg) continue;
        // (el pie en reposo, en el espacio de la pierna: de las matrices del esqueleto en su postura de partida)
        const iL = sk.bones.indexOf(Lg), iP = sk.bones.indexOf(P), wL = sk.boneInverses[iL].clone().invert(), wP = sk.boneInverses[iP].clone().invert();
        const q0 = new THREE.Quaternion(); wL.invert().multiply(wP).decompose(new THREE.Vector3(), q0, new THREE.Vector3());
        out.push({ P, q0, f0: D.position.clone().applyQuaternion(q0).normalize() }); }
      return out; })());
    if (!L.length) return;
    const G = Math.PI / 180, yL = _TOB.y, M = MECA;
    for (const x of L) {
      const f0 = x.f0, D = _TOB.D.copy(x.P.quaternion).multiply(_TOB.i.copy(x.q0).invert());
      const dt = D.x * f0.x + D.y * f0.y + D.z * f0.z; _TOB.tw.set(f0.x * dt, f0.y * dt, f0.z * dt, D.w); if (_TOB.tw.lengthSq() < 1e-12) _TOB.tw.identity(); _TOB.tw.normalize();
      const sw = _TOB.sw.copy(D).multiply(_TOB.i.copy(_TOB.tw).invert()), f = _TOB.f.copy(f0).applyQuaternion(sw);
      let ca = 2 * Math.atan2(_TOB.tw.x * f0.x + _TOB.tw.y * f0.y + _TOB.tw.z * f0.z, _TOB.tw.w); if (ca > Math.PI) ca -= 2 * Math.PI; if (ca < -Math.PI) ca += 2 * Math.PI;
      const lat = _TOB.lat.crossVectors(f0, yL).normalize(), ld = Math.asin(Math.max(-1, Math.min(1, f.dot(lat))));
      const fs = _TOB.fs.copy(f).addScaledVector(lat, -f.dot(lat)).normalize(), ab = Math.atan2(_TOB.c.crossVectors(f0, fs).dot(lat), f0.dot(fs));
      const sAb = _TOB.c.crossVectors(f0, yL).dot(lat) > 0 ? 1 : -1;
      const abC = Math.max(-M.arriba * G, Math.min(M.abajo * G, ab * sAb)) * sAb, ldC = Math.max(-M.lado * G, Math.min(M.lado * G, ld)), caC = Math.max(-M.canto * G, Math.min(M.canto * G, ca));
      if (Math.abs(abC - ab) > 1e-3 || Math.abs(ldC - ld) > 1e-3 || Math.abs(caC - ca) > 1e-3) {
        const fN = _TOB.fN.copy(f0).applyAxisAngle(lat, abC), ej = _TOB.c.crossVectors(lat, fN).normalize(); fN.applyAxisAngle(ej, -ldC);
        const swN = _TOB.swN.setFromUnitVectors(f0, fN.normalize()), twN = _TOB.twN.setFromAxisAngle(f0, caC);
        x.P.quaternion.copy(swN.multiply(twN).multiply(x.q0)); x.P.updateMatrixWorld(true);
        this._tobFix = (this._tobFix || 0) + 1; this._tobMax = Math.max(this._tobMax || 0, Math.abs(ld - ldC) / G, Math.abs(ca - caC) / G);   // (para las pruebas)
      }
    }
  }
  // (DE PIE, LA PLANTA EN EL SUELO. El autor, 8 dic 2026, noche: «En la postura de reposo le sigue pasando al jugador lo de la pierna, que
  // se le queda levantada la puntera del pie». Parado —ni andando ni corriendo ni en medio de un golpe—, con el pie en el suelo, la
  // punta baja hasta tocarlo: si queda más de 2,5 cm por encima, el pie gira sobre el tobillo hacia abajo, del todo a partir de 5,5,
  // poco a poco entre medias para que no salte. SIN=__sinPiePlano)
  _piePlano() {
    const n = this.currentName || ''; if (/^(Run|Sprint|Walk|Paseo|Lateral|Shuffle|Estirada|Back|Jog)/.test(n)) return;
    if (this._ge && (this._ge.k || 0) > 0.3) return;
    // (cada pie: el tobillo y la punta, y cómo están en la postura de partida del esqueleto —de pie y con la planta en el suelo—: lo
    // inclinada que va la línea del tobillo a la punta y a qué altura queda el tobillo)
    const P = this._planoB || (this._planoB = (() => { const out = []; let sk = null; this.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton?.bones?.some(b => /Toe_End$/.test(b.name))) sk = o.skeleton; }); if (!sk) return out;
      const bone = (nm) => sk.bones.find(b => b.name.replace(/^mixamorig:?/, '') === nm), pos = (b) => new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(b)].clone().invert());
      let suelo = Infinity; for (const s of ['Left', 'Right']) { const E = bone(s + 'Toe_End'); if (E) suelo = Math.min(suelo, pos(E).y); }
      for (const s of ['Left', 'Right']) { const F = bone(s + 'Foot'), E = bone(s + 'Toe_End'); if (!F || !E) continue; const a = pos(F), e = pos(E), r = e.clone().sub(a);
        out.push({ F, E, inc0: Math.asin(Math.max(-1, Math.min(1, r.y / r.length()))), alto0: a.y - suelo }); }
      return out; })());
    if (!P.length) return;
    this.root.updateMatrixWorld(true); const y0 = this.root.getWorldPosition(_PL.r).y, sc = this.root.getWorldScale(_PL.e).y || 1, G = Math.PI / 180;
    for (const x of P) {
      const a = x.F.getWorldPosition(_PL.a), e = x.E.getWorldPosition(_PL.e); if (a.y - y0 > x.alto0 * sc + 0.07) continue;   // (el pie en el aire: nada)
      const v = _PL.v.subVectors(e, a), L = v.length(); if (L < 1e-4) continue;
      // (la puntera, más levantada que con la planta en el suelo: baja hasta 2° de esa, sin saltos —lo que se pase, eso—)
      const inc = Math.asin(Math.max(-1, Math.min(1, v.y / L))), d = inc - x.inc0 - 2 * G; if (d < 1e-3) continue;
      const k = _PL.k.crossVectors(v, _PL.up); if (k.lengthSq() < 1e-10) continue; k.normalize();
      const qW = x.F.getWorldQuaternion(_PL.q), q = _PL.q2.setFromAxisAngle(k, -d).multiply(qW);
      x.F.quaternion.copy(x.F.parent.getWorldQuaternion(_PL.q3).invert().multiply(q)); x.F.updateMatrixWorld(true);
      this._planoFix = (this._planoFix || 0) + 1; this._planoMax = Math.max(this._planoMax || 0, d / G);   // (para las pruebas)
    }
  }
  // (el pie que haya quedado dentro del suelo después del alisado, fuera con su pierna, en el momento)
  _sacaPies() {
    if (globalThis.__sinPieIK || !this._pielPies) return;
    this.root.updateMatrixWorld(true);
    const LD = this._alturaLados(this._ladosV || (this._ladosV = [0, 0])); if (!LD) return;
    let algo = false; for (const k of [0, 1]) if (LD[k] < -0.002) { this._muevePie(k, -LD[k]); algo = true; }
    // (y pegando, el pie que apoya, hasta el suelo —23 dic 2026; el autor, con capturas: «Esto está mal», con el pelotari en cuclillas y los pies en el aire—: al
    // quedarse cada pie donde pisa, con el cuerpo andando por encima, los dos quedaban 4-5 cm en el aire. El que está dando el paso, no. SIN=__sinPosa)
    const gw = this._ge && !globalThis.__sinPosa ? Math.min(1, Math.max(0, (this._geAncla || 0) * 1.4 - 0.2)) : 0, PB = this._posaP ||= [0, 0], dtP = Math.min(0.05, this._dtP || 1 / 60);
    for (const k of [0, 1]) { const obj = gw > 0 && LD[k] > 0.003 && !this._anc?.paso[k] ? Math.min(0.14, LD[k]) * gw : 0; PB[k] += (obj - PB[k]) * (1 - Math.exp(-dtP / 0.035)); if (PB[k] > 0.001) { this._muevePie(k, -Math.min(PB[k], Math.max(0, LD[k]))); algo = true; } }
    if (algo) this.root.updateMatrixWorld(true);
  }
  _pisaSuelo(dt = 1 / 30) {
    if (globalThis.__sinPisar || this._pisado === this._imagen) return; this._pisado = this._imagen;
    const P = this._pielPies || (this._pielPies = this._preparaPies()); if (!P) return;
    const alto = this._alturaPies(); if (alto == null) return;
    // (corriendo, lo que le sobra a su carrera en lo más bajo de la zancada —medido una vez, _preparaPies—: así pisa una vez en
    // cada zancada y vuela entre una y otra, como al correr; y si en este momento el pie va aún más bajo, lo justo para que no
    // se meta. Con una memoria de las últimas zancadas, al arrancar o al pasar de andar a correr, lo de antes dejaba el pie
    // 4-8 cm en el aire unas décimas)
    const { c, a, cm } = this._vuela(), n = Math.max(0, 1 - c - a), zancada = Math.min(cm, alto);
    const meta = Math.max(-0.4, Math.min(0.4, n * alto + c * zancada + a * Math.min(0, alto)));
    // (EL CUERPO NO DA TUMBOS. Medido en partido —tools/pelotari-calidad-partido.mjs—, lo que se bajaba o subía el cuerpo cambiaba de
    // golpe al pasar de la carrera al golpe o al cambiar de pie el más bajo, y la cadera saltaba hasta 44 cm por imagen². Ahora lo
    // sigue con un muelle que llega en unas centésimas, sin rebotar; y si el pie se fuera a meter en el suelo más de un centímetro, lo
    // justo para que no, en el momento)
    // (el muelle, el de siempre en los juegos —estable con cualquier paso de tiempo—, con 4 centésimas de recorrido; y si el pie de
    // apoyo se despega, para bajar el cuerpo hasta el suelo, con 2: el aire que se ve es el que tarda en llegar)
    // (EL CUERPO, SUAVE; LOS PIES, CON LA PIERNA. Medido en partido —7 dic 2026, el mismo peloteo con SEED—: lo que quedaba de saltos
    // de la cadera, de 5 a 10 cm por imagen², era al mezclar dos posturas de piernas —de correr a los pasos de lado, las piernas del
    // golpe encima de las de andar—: la mezcla deja el pie 5-10 cm dentro del suelo aunque ninguna de las dos lo meta, y el cuerpo
    // entero subía y bajaba en una imagen para sacarlo. Ahora el cuerpo sigue lo que le toca con un muelle de una décima, sin
    // saltos, y lo que le falta lo pone la pierna, como en los juegos —pie con cinemática inversa—: el pie que se metería en el
    // suelo sube doblando la rodilla, y el de apoyo que quedaría en el aire baja estirándola. Solo si hace falta más de lo que
    // puede la pierna —8 cm—, el cuerpo, en el momento)
    const F = this._pisaF || (this._pisaF = { d: meta, v: 0 });
    const muelle = (S, meta, tau) => { const om = 2 / tau, x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = S.y - meta, tmp = (S.v + om * ch) * dt; S.v = (S.v - om * tmp) * ex; S.y = meta + (ch + tmp) * ex; };
    // (y en la parada del pelotazo —dt 0—, quietos: como estaban, no a lo de ese instante)
    if (!(dt >= 0) || dt > 0.1) { F.d = meta; F.v = 0; }
    else if (dt > 0) { const om = 2 / (meta > F.d ? 0.07 : 0.1), x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = F.d - meta, tmp = (F.v + om * ch) * dt; F.v = (F.v - om * tmp) * ex; F.d = meta + (ch + tmp) * ex; }
    // (EL CUERPO BAJA Y SUBE CON PESO. Medido en partido —9 dic 2026, tarde, el autor: «hay que intentar pulir los movimientos de
    // pelota»—: parado, andando y en los golpes, la cadera aún saltaba hasta 7-9 cm por imagen² —al agacharse para armar una sotamano,
    // al empalmar el golpe con la espera—, porque el muelle de arriba suaviza solo lo que se corrige para pisar, y la altura que trae
    // la mezcla de posturas cambiaba de una imagen a otra. Ahora, fuera de la carrera y del aire, lo que se suaviza es la altura entera
    // de la cadera —la de la animación menos lo de pisar— con un muelle de 8 centésimas, y lo que le falta o le sobra lo ponen las
    // rodillas —la pierna con cinemática inversa, abajo—: el cuerpo tiene inercia y los pies siguen en el suelo. Corriendo, el rebote
    // de la zancada, como estaba. SIN=__sinCaderaSuave, como antes)
    if (!globalThis.__sinCaderaSuave) {
      const hr = P.h.getWorldPosition(_pv).y - this.root.getWorldPosition(_pv2).y + (this._bajo || 0), T = this._pisaT || (this._pisaT = { y: hr - F.d, v: 0 });
      if (!(dt >= 0) || dt > 0.1) { T.y = hr - F.d; T.v = 0; } else if (dt > 0) muelle(T, hr - meta, 0.08);
      // (cuánto manda: lo que no es carrera ni aire, suavizado, para que al arrancar a correr no cambie de golpe de un muelle a otro)
      this._pisaN = this._pisaN == null || !(dt >= 0) || dt > 0.1 ? n : this._pisaN + (n - this._pisaN) * (1 - Math.exp(-dt / 0.08));
      const w = this._pisaN * this._pisaN * (3 - 2 * this._pisaN); F.d += (hr - T.y - F.d) * w;
      this._pisaHr = hr; }
    const PIE_IK = globalThis.__sinPieIK ? 0.004 : 0.08;
    if (F.d > alto + PIE_IK) { F.d = alto + PIE_IK; if (F.v > 0) F.v = 0; }
    if (n > 0.5 && F.d < alto - PIE_IK) { F.d = alto - PIE_IK; if (F.v < 0) F.v = 0; }
    // (y si la pierna no llega —más de 8 cm—, el muelle de la cadera entera parte de donde ha quedado: sin acumular lo que no pudo hacer)
    if (this._pisaT && this._pisaHr != null) { const yy = this._pisaHr - F.d; if (Math.abs(yy - this._pisaT.y) > 1e-5) { this._pisaT.v *= 0.5; this._pisaT.y = yy; } }
    // (y si baja, nunca tanto que meta en el suelo una mano que va cerca de él —la sotamano, la dejada baja—: antes se volvía a
    // colocar la mano después del alisado de tirones, y en la estirada el antebrazo daba tirones de 137 grados por imagen²)
    let d = F.d;
    if (d > 0) { const MB = this._manosB || (this._manosB = (() => { const l = []; this.root.traverse(o => { if (o.isBone && /(LeftHand|RightHand|HandMiddle4|HandIndex4)$/.test(o.name)) l.push(o); }); return l; })());
      let mh = Infinity; for (const o of MB) { const y = o.getWorldPosition(_pv).y; if (y < mh) mh = y; }
      const libre = mh - this.root.getWorldPosition(_pv2).y - 0.01; if (d > libre) d = Math.max(0, libre); }
    this._pisaInfo = { alto, zancada, c: +c.toFixed(2), a: +a.toFixed(2), d, meta };   // (para las pruebas)
    const M = globalThis.__pies ||= { imagenes: 0, peorAire: 0, peorDentro: 0 }; M.imagenes++;
    if (d > M.peorAire) M.peorAire = +d.toFixed(3); if (-d > M.peorDentro) M.peorDentro = +(-d).toFixed(3);
    if (Math.abs(d) >= 5e-4) {
      const h = P.h; if (!this._pisa) this._pisa = { h, p0: h.position.clone() };
      h.getWorldPosition(_pv); _pv.y -= d; h.position.copy(h.parent.worldToLocal(_pv));
      this.root.updateMatrixWorld(true);
    }
    // (y cada pie, con su pierna: el que se metería, fuera; el más bajo, si debe pisar —no corriendo ni en el aire—, al suelo)
    if (globalThis.__sinPieIK) return;
    const LD = this._alturaLados(this._ladosV || (this._ladosV = [0, 0])); if (!LD) return;
    // (sin saltos de una pierna a otra: las dos bajan lo que le falta al pie más bajo para pisar, cada una con un peso que va de
    // entero —la más baja, o casi igual de baja— a nada —3 cm más alta—; así, al cambiar de pie el más bajo, no se estira una y
    // se recoge la otra de golpe —tirones de 60 grados por imagen² en la rodilla—. Y lo que debe pisar, suavizado en cinco
    // centésimas: al arrancar a correr pasaba de pisar a volar de una imagen a otra. Sacar del suelo el que se mete, siempre en
    // el momento)
    // (estirar para pisar, solo andando o parado: corriendo, el pie más bajo es a menudo el que se levanta para la zancada, y se lo
    // bajaba al suelo para soltarlo después —tirones de 60 a 85 en la rodilla al arrancar—; desde 1,5 m/s, menos, y a 3, nada)
    const rMin = Math.min(LD[0], LD[1]), pis = (n > 0.3 ? Math.min(1, (n - 0.3) / 0.4) : 0) * Math.min(1, Math.max(0, (3 - (this.speed || 0)) / 1.5));
    this._pisaW = this._pisaW == null || !(dt >= 0) || dt > 0.1 ? pis : this._pisaW + (pis - this._pisaW) * (1 - Math.exp(-dt / 0.05));
    const baja = rMin > 0 ? Math.min(rMin, PIE_IK) * this._pisaW : 0;
    const ik = this._pisaInfo.ik = [0, 0];   // (para las pruebas)
    for (const k of [0, 1]) {
      const r = LD[k];   // (ya con el cuerpo en su sitio)
      if (r < -0.002) { this._muevePie(k, ik[k] = -r); continue; }
      const u = Math.max(0, 1 - (r - rMin) / 0.03), w = u * u * (3 - 2 * u);
      if (baja * w > 0.0005) this._muevePie(k, ik[k] = -Math.min(baja * w, r));
    }
    this.root.updateMatrixWorld(true);
  }
  // NI LA MANO NI LA CABEZA NI EL PIE DENTRO DE LAS PAREDES (7 dic 2026, el autor: «En ningún momento se puede… traspasar
  // ninguna de las paredes ni del suelo del frontón»). Medido en partido (tools/pelotari-paredes-partido.mjs): pegado a la
  // pared izquierda, en una sotamano de izquierda la mano entraba 10 cm en ella, y la cabeza 2 en una izquierda. Con las
  // paredes del frontón que pasa el partido (st.paredes, match.js: la izquierda, el frontis y, en el trinquete, la derecha),
  // lo que más se meta de manos, dedos, antebrazos, cabeza y pies aparta el cuerpo entero lo justo, desde la cadera; se
  // deshace al empezar la imagen siguiente, como _pisaSuelo
  // (23 dic 2026: LA PARED PARA AL BRAZO, NO EMPUJA AL CUERPO DE GOLPE. Pegado a la pared izquierda, el brazo largo del gancho la tocaba a la altura del
  // hombro y el cuerpo entero saltaba lo que la mano se metía, hasta 16 cm de una imagen a otra —20 m/s, 1.000 m/s² en la cadera; tools/prueba-ritmo.mjs, R9—.
  // Ahora la cabeza y los pies siguen apartando el cuerpo en el acto —se meten poco y despacio—, pero por la mano y el antebrazo el cuerpo se aparta como un
  // muelle amortiguado, y lo que aún le falte lo cede el brazo: dobla el codo y la mano resbala por la pared, como una de verdad. SIN=__paredVieja: como antes)
  _sinParedes(dt = 0) {
    this._paredN = (this._paredN || 0) + 1;   // (la cuenta de imágenes: codoPared recuerda por qué lado sacó el codo en la anterior)
    const W = this.paredes, E = this._paredE ||= { x: 0, z: 0, vx: 0, vz: 0 }; if (!W || !W.g) { E.x = E.z = E.vx = E.vz = 0; return; }
    const B = this._bParedes || (this._bParedes = (() => { const l = []; this.root.traverse(o => { if (o.isBone && /(Hand|HandMiddle4|HandIndex4|HandPinky4|Head|HeadTop_End|ForeArm|Foot|ToeBase|Toe_End)$/.test(o.name)) l.push([o, /Head(Top_End)?$/.test(o.name) ? 0.1 : 0.03, /(Left|Right)(Hand|ForeArm)/.exec(o.name)?.[1] || null]); }); return l; })());
    const P = this._pielPies; if (!B.length || !P) return;
    // (cuánto se mete: el cuerpo —cabeza y pies— o un brazo; en los ejes del frontón)
    // (y el brazo empieza a ceder BLANDO centímetros antes de tocarla, poco a poco: parado justo en la pared, el codo de un brazo recto se doblaba de golpe)
    const INV = this._invPared ||= new THREE.Matrix4(), BLANDO = 0.06, blando = (d) => d <= -BLANDO ? 0 : d >= BLANDO ? d : (d + BLANDO) ** 2 / (4 * BLANDO);
    const mide = (cual, codo = false) => { let ex = -9, ix = -9, ez = -9;
      for (const [b, r, lado] of B) { if ((cual !== '*' && lado !== cual) || (codo && !/ForeArm$/.test(b.name))) continue; _pv.setFromMatrixPosition(b.matrixWorld).applyMatrix4(INV);
        if (W.x0 != null) ex = Math.max(ex, W.x0 + r - _pv.x);
        if (W.x1 != null) ix = Math.max(ix, _pv.x - (W.x1 - r));
        if (W.z0 != null) ez = Math.max(ez, W.z0 + r - _pv.z); }
      const F = cual && cual !== '*' ? blando : (d) => Math.max(0, d); ex = F(ex); ix = F(ix); return [ex > 0 && ix > 0 ? 0 : ex - ix, F(ez)]; };
    // (un apartado del frontón, al mundo; y el cuerpo entero, desde la cadera)
    const alMundo = (dx, dz) => { const o = W.g.localToWorld(_pv.set(0, 0, 0)).clone(); return W.g.localToWorld(_pv2.set(dx, 0, dz)).sub(o); };
    const aparta = (dx, dz) => { if (Math.abs(dx) < 5e-4 && Math.abs(dz) < 5e-4) return; const dW = alMundo(dx, dz), h = P.h; if (!this._pisa) this._pisa = { h, p0: h.position.clone() };
      h.getWorldPosition(_pv).add(dW); h.position.copy(h.parent.worldToLocal(_pv)); this.root.updateMatrixWorld(true); };
    // (cada hueso, leído de donde ya está recolocado, y el frontón del revés una sola vez: se preguntaba por 16 huesos hasta ocho veces por imagen, subiendo cada
    // vez hasta la raíz del cuerpo y dándole la vuelta otra vez al frontón, que no se mueve. Sale lo mismo; 28 dic 2026)
    this.root.updateMatrixWorld(true); W.g.updateMatrixWorld(true); INV.copy(W.g.matrixWorld).invert();
    const [tx, tz] = mide('*'), M = globalThis.__paredes ||= { imagenes: 0, peor: 0 }; M.imagenes++; if (Math.max(Math.abs(tx), tz) > M.peor) M.peor = +Math.max(Math.abs(tx), tz).toFixed(3);   // (para las pruebas)
    if (globalThis.__paredVieja || !this.manoPared) { aparta(tx, tz); return; }
    const [cx, cz] = mide(null);
    // (el muelle: 22 al apartarse —llega en algo menos de dos décimas—, 8 al volver)
    if (dt > 0) for (const [e, v, t] of [['x', 'vx', tx], ['z', 'vz', tz]]) { const w = Math.abs(t) > Math.abs(E[e]) ? 22 : 8, hoo = dt * w * w, di = 1 / (1 + 2 * dt * w + dt * hoo), x = E[e];
      E[e] = ((1 + 2 * dt * w) * x + dt * E[v] + dt * hoo * t) * di; E[v] = (E[v] + hoo * (t - x)) * di; if (Math.abs(E[e]) < 2e-4 && Math.abs(t) < 5e-4) E[e] = E[v] = 0; }
    aparta(Math.abs(cx) > Math.abs(E.x) || cx * E.x < 0 ? cx : E.x, Math.max(cz, E.z));
    for (const lado of ['Left', 'Right']) { const [rx, rz] = mide(lado); if (Math.abs(rx) > 5e-4 || rz > 5e-4) this.manoPared(lado, alMundo(rx, rz));
      const [qx, qz] = mide(lado, true); if (Math.abs(qx) > 5e-4 || qz > 5e-4) this.codoPared(lado, alMundo(qx, qz)); }
    // (y si aun así algo queda dentro —el brazo ya doblado del todo—, el cuerpo, lo que falte)
    this.root.updateMatrixWorld(true); aparta(...mide('*'));
  }
  // (la suela: de la piel de cada pie, puntos pegados a su hueso de más peso —como mucho 40 por hueso—, en el espacio de ese
  // hueso, como sinSuelo; se miden sin calcular la piel entera)
  _preparaPies() {
    let h = null; const mallas = [], RE = /(Left|Right)(Foot|ToeBase|Toe_End)$/;
    this.root.traverse(o => { if (!h && o.isBone && /Hips$/.test(o.name)) h = o; if (o.isSkinnedMesh) mallas.push(o); });
    if (!h || !mallas.length) return null;
    const out = { h, mallas: [] };
    for (const m of mallas) {
      const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, pos = m.geometry.attributes.position; if (!si || !sw || !pos) continue;
      const porHueso = new Map();
      for (let i = 0; i < pos.count; i++) { let bk = 0, bw = -1; for (let k = 0; k < 4; k++) { const v = sw.getComponent(i, k); if (v > bw) { bw = v; bk = si.getComponent(i, k); } }
        const hb = m.skeleton.bones[bk]; if (!hb || !RE.test(hb.name)) continue; let l = porHueso.get(bk); if (!l) porHueso.set(bk, l = []); l.push(i); }
      if (!porHueso.size) continue;
      const g = { m, b: [], v: [] };
      for (const [bk, l] of porHueso) {
        const hb = m.skeleton.bones[bk], aHueso = new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[bk], m.bindMatrix);
        // (los más bajos en la postura de la piel —de pie, con los pies planos—: la suela; y unos cuantos repartidos por todo el
        // pie, por si se pone de puntillas o apoya el talón)
        const yb = new Map(l.map(j => [j, _pv.fromBufferAttribute(pos, j).applyMatrix4(m.bindMatrix).y]));
        const ord = l.slice().sort((a, b) => yb.get(a) - yb.get(b)), toma = ord.slice(0, 40).concat(ord.filter((_, j) => j % Math.max(1, Math.ceil(ord.length / 16)) === 0));
        for (const j of toma) { g.b.push(hb); g.v.push(new THREE.Vector3().fromBufferAttribute(pos, j).applyMatrix4(aHueso)); }
      }
      out.mallas.push(g);
    }
    if (!out.mallas.length) return null;
    // (y de cada carrera, lo más bajo de la suela en toda su vuelta: lo que le sobra al pisar. Con el clip solo, en 40 instantes;
    // los huesos, como estaban)
    out.zancada = {};
    const guarda = []; this.root.traverse(o => { if (o.isBone) guarda.push([o, o.quaternion.clone(), o.position.clone(), o.scale.clone()]); });
    this._pielPies = out;
    for (const [nm, x] of Object.entries(this.actions || {})) {
      if (!PIES_CORRE.test(nm)) continue; const clip = x.getClip(); if (!clip || clip.duration < 0.05) continue;
      const pon = posePara(this.root, clip); let m = Infinity;
      for (let i = 0; i < 40; i++) { pon(clip.duration * i / 40); const y = this._alturaPies(); if (y != null && y < m) m = y; }
      if (isFinite(m)) out.zancada[nm] = m;
    }
    for (const [b, q, p, e] of guarda) { b.quaternion.copy(q); b.position.copy(p); b.scale.copy(e); }
    this.root.updateMatrixWorld(true);
    return out;
  }

  // SIN TIRONES EN EL PARTIDO (6 dic 2026, de madrugada; el autor: «necesito movimiento más orgánico y fluido»). Medido en
  // partidos jugados, fotograma a fotograma (tools/pelotari-tirones-partido.mjs), los tirones que quedaban no venían de los
  // movimientos sino de empalmarlos y de los ajustes de encima: la mano que va a la pelota, la palma, las manos que se apartan
  // del cuerpo, el golpe que entra o se va, el saque que se coloca. Lo que no da saltos pasa tal cual. Cerca del contacto con la
  // pelota —la bajada y la imagen en que la toca—, los brazos y el tronco tienen el doble de margen, para que la mano llegue a
  // tiempo: solo se alisa un salto de verdad. Lo de aquí se deshace al empezar la imagen siguiente, como el resto de ajustes (_antesPost)
  // (REHECHO EL 22 DIC 2026, SIN NADA QUE PUEDA OSCILAR; el autor, en el ordenador: «había muchísimos parpadeos, los jugadores mantenían los brazos
  // doblados» y «no quiero parches, quiero soluciones reales». El de antes hacía seguir a cada hueso su PROPIO movimiento y le dejaba torcerlo hacia la
  // postura solo hasta un tope: lo que corregía en una imagen era velocidad en la siguiente, se pasaba de largo, volvía y se volvía a pasar. Con las
  // imágenes a ritmo desigual, la mano iba y venía hasta 50 cm alrededor de una postura quieta. Ahora se mira el movimiento que se PIDE, no el que sale:
  //  · cada hueso lleva la velocidad a la que gira su postura; si en una imagen se sale de ella más de lo que da un cuerpo —TIRON_JUEGO grados, contados a
  //    30 imágenes por segundo—, lo que sobra es un salto, y pasa entero a la diferencia entre lo pedido y lo que se ve: en esa imagen no se nota;
  //  · la diferencia se va sola, con un muelle en su punto justo —MUELLE_TIRON: la mitad en 4 centésimas—, calculado exacto para el tiempo que haya
  //    pasado: baja siempre, no se pasa nunca y da igual a cuántas imágenes por segundo vaya la pantalla.
  // Un cambio de dirección de golpe cuenta como salto una sola vez: a la siguiente imagen, su velocidad nueva es la buena —«otra»—. La prueba:
  // tools/prueba-ritmo.mjs)
  _sinTirones(dt) {
    // (en la parada del pelotazo —dt 0—, lo que se ve es el instante del golpe, quieto: la postura tal cual, y al seguir el tiempo sigue desde ahí)
    if (dt === 0 && this._st) { for (const z of this._st) { z.q.copy(z.b.quaternion); z.w.set(0, 0, 0); z.x.set(0, 0, 0); z.v.set(0, 0, 0); z.o = false; } return; }
    if (!(dt > 0) || dt > 0.1) { this._st = null; return; }
    if (!this._st) { const S = this._st = []; this.root.traverse(o => { if (o.isBone && HUESOS_FLUIDOS.test(o.name)) S.push({ b: o, tronco: TRONCO.test(o.name), pierna: PIERNA.test(o.name), golpe: DEL_GOLPE.test(o.name), q: o.quaternion.clone(), w: new THREE.Vector3(), c: new THREE.Vector3(), o: false, x: new THREE.Vector3(), v: new THREE.Vector3() }); }); return; }
    const ge = this._ge, G = ge && this.golpes?.[ge.n], cerca = !!G && ge.t - G.imp > -0.1 && ge.t - G.imp < 0.03;
    const T = TIRON_JUEGO * 900 * Math.PI / 180 * dt * (dt / 2 + PASO_FLUIDO), kw = 1 - Math.exp(-dt / PASO_FLUIDO), frena = Math.min(1, dt / 0.035), ex = Math.exp(-MUELLE_TIRON * dt);
    // (EL TRONCO, CON SU PESO —22 dic 2026; el autor: «movimientos… que no son fluidos y orgánicos, son robóticos»—: con el tope y el muelle de un brazo, si
    // el golpe cambiaba en el último instante el pecho daba tres latigazos seguidos de 1.200 rad/s². Los huesos de la espalda, además, se suman.
    // tools/prueba-ritmo.mjs, R9)
    const TT = T * TIRON_TRONCO / TIRON_JUEGO, exT = Math.exp(-MUELLE_TRONCO * dt);
    // (ANDANDO Y CORRIENDO, LAS PIERNAS SIN ALISAR —15 dic 2026; el autor: «cuando entran los pelotaris al campo… andan raro y siguen
    // vibrando»—: al apoyar el pie, el ajuste que lo pega al suelo —_pisaSuelo— dobla la pierna de golpe, y tiene que verse. Y mientras se apaga el paso
    // al pararse —el fundido de andar a quieto—, igual: si no, el pie avanzaba 3 cm más al pararse. SIN=__sinFrenoPaso)
    let anda = !this.oneShot && /^(Walk|Paseo|Run|Sprint|Lateral|Shuffle)/.test(this.currentName || '');
    if (!anda && !this.oneShot && !globalThis.__sinFrenoPaso) for (const k of LOCO) { const a = this.actions[k]; if (a && a.isRunning() && a.getEffectiveWeight() > 0.02) { anda = true; break; } }
    const M = globalThis.__fluido ||= { imagenes: 0, alisados: 0, peor: 0 }; M.imagenes++;   // (para las pruebas)
    for (const z of this._st) {
      const q = z.b.quaternion;
      // (lo que ha girado la postura desde la imagen anterior, y lo que se sale de su velocidad)
      giroDe(_gd, _sd.copy(z.q).invert().premultiply(q)); z.q.copy(q).normalize();
      // (en una imagen larga cabe frenar, así que vale cualquier punto entre seguir y pararse: sin esto, en 35 milésimas se daba por hecho que el brazo seguía
      // recto y, en pleno golpe, salía hacia el lado contrario)
      let e = seSale(_ge1, z.w, dt, frena);
      if (z.o) { const e2 = seSale(_ge2, z.c, dt, frena); if (e2 < e) { e = e2; _ge1.copy(_ge2); z.w.copy(z.c); } z.o = false; }
      const Tb = z.tronco ? TT : cerca && z.golpe ? T * 2 : T, K = z.tronco ? MUELLE_TRONCO : MUELLE_TIRON, xK = z.tronco ? exT : ex;
      if (e > Tb && !(anda && z.pierna)) {
        z.c.copy(_gd).divideScalar(dt); z.o = true;   // (por si es un cambio de dirección)
        _ge1.multiplyScalar(1 - Tb / e); _gd.sub(_ge1);
        giroDe(z.x, giraEn(_sp, z.x).multiply(giraEn(_sd, _ge1.negate())));
        M.alisados++; const g = e * 180 / Math.PI; if (g > M.peor) M.peor = +g.toFixed(1);
      }
      z.w.lerp(_gd.divideScalar(dt), kw);
      if (z.x.lengthSq() + z.v.lengthSq() < 1e-10) continue;
      _ge2.copy(z.v).addScaledVector(z.x, K);   // (el muelle en su punto justo, exacto: x(t) = (x + (v + k·x)·t)·e^(-k·t))
      z.x.addScaledVector(_ge2, dt).multiplyScalar(xK); z.v.addScaledVector(_ge2, -K * dt).multiplyScalar(xK);
      q.premultiply(giraEn(_sp, z.x));
    }
  }

  // ---- muelles en pelo y pañuelo (después de mixer.update) ----
  _initSprings() {
    this.springs = [];
    for (const [name, b] of Object.entries(this.bones)) {
      if (!/^(Hair_|Scarf_)/.test(name)) continue;
      this.springs.push({ b, ang: new THREE.Vector2(), vel: new THREE.Vector2(), prev: null, tip: new THREE.Vector3() });
    }
  }

  _updateSprings(dt) {
    if (!this.springs.length || dt <= 0) return;
    // con pasos largos (personaje lejano que se anima a saltos) el muelle se descontrolaría: se deja en reposo
    if (dt > 0.06) { for (const s of this.springs) { s.prev = null; s.ang.set(0, 0); s.vel.set(0, 0); } return; }
    const K = 60, D = 8, wp = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    this.root.updateMatrixWorld(true);
    for (const s of this.springs) {
      s.b.getWorldPosition(wp);
      if (!s.prev) { s.prev = wp.clone(); continue; }
      // la inercia empuja el hueso en contra de su aceleración (aprox. con la velocidad)
      const vx = (wp.x - s.prev.x) / dt, vz = (wp.z - s.prev.z) / dt, vy = (wp.y - s.prev.y) / dt;
      s.prev.copy(wp);
      // al espacio local del padre
      s.b.parent.getWorldQuaternion(q).invert();
      const lv = new THREE.Vector3(vx, vy, vz).applyQuaternion(q);
      const fx = -lv.z * 0.9 - lv.y * 0.3, fz = lv.x * 0.9;
      s.vel.x += (fx - K * s.ang.x - D * s.vel.x) * dt;
      s.vel.y += (fz - K * s.ang.y - D * s.vel.y) * dt;
      s.ang.x = THREE.MathUtils.clamp(s.ang.x + s.vel.x * dt, -0.6, 0.6);
      s.ang.y = THREE.MathUtils.clamp(s.ang.y + s.vel.y * dt, -0.6, 0.6);
      q.setFromEuler(e.set(s.ang.x, 0, s.ang.y));
      s.b.quaternion.multiply(q);
    }
  }

  /** Pone una mano ('R' o 'L') en una postura de dedos.js ('abierta', 'relajada', 'carrera', 'puno', 'mango', 'pelota');
   *  null: la de siempre (relajada, o a medio cerrar corriendo). */
  /** La mano con que bebe ahora ('R' o 'L'), o null si no está bebiendo (los dos clips de Meshy: de pie bebe con la
   *  izquierda; sentado, con la derecha) */
  manoBebe() { if (this.trago || this.conBotella) return 'R'; const n = this.oneShot?.name || ''; return n === 'BebeSentado' ? 'R' : /^Bebe/.test(n) ? 'L' : null; }
  /** EL TRAGO, HECHO AQUÍ (el autor, 9 dic 2026: «Ajusta… como bebe agua»). Para el cuerpo sin animación de beber: sentado en el
   *  descanso, con la botella en la derecha —conBotella, match.js—, la lleva a la boca, echa la cabeza un poco atrás y bebe, y la
   *  vuelve a bajar al muslo. Lo hace beberPost, después de la postura sentada (botillero.js), que deja la mano en el muslo. */
  bebe(d = 3.6) { this.trago = { t: 0, d: Math.max(2.2, d) }; }
  /** La boca, en el espacio de la cabeza: de los vértices de la cabeza —los que mueve sobre todo su hueso, sin los párpados—, el
   *  perfil de delante por el medio de la cara, de abajo arriba: la nariz es lo que más sale entre el 15 y el 65 % de la altura;
   *  los labios, el primer bulto por debajo. Una vez, la primera vez que hace falta; vale en cualquier postura. */
  _boca() {
    if (this.labios !== undefined) return this.labios;
    this.labios = null; const head = this.cabezaB, E = this.cabezaEjes; if (!head || !E) return null;
    this.root.updateMatrixWorld(true);
    const inv = head.matrixWorld.clone().invert(), v = new THREE.Vector3(), P = [];
    this.root.traverse(m => {
      if (!m.isSkinnedMesh || !m.skeleton || /lid/i.test(m.name)) return; const hi = m.skeleton.bones.indexOf(head); if (hi < 0) return;
      const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position; if (!si || !sw || !pos) return;
      for (let i = 0; i < pos.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (si.getComponent(i, c) === hi) w += sw.getComponent(i, c); if (w < 0.8) continue;
        v.fromBufferAttribute(pos, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); P.push([v.dot(E.L), v.dot(E.U), v.dot(E.F)]); }
    });
    if (P.length < 80) return null;
    let y0 = Infinity, y1 = -Infinity; for (const p of P) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    const Hh = y1 - y0, xs = P.map(p => p[0]).sort((a, b) => a - b), cx = xs[xs.length >> 1], nb = 60, bin = Hh / nb, zm = new Array(nb).fill(-Infinity);
    for (const [x, y, z] of P) if (Math.abs(x - cx) < Hh * 0.05) { const k = Math.min(nb - 1, Math.floor((y - y0) / bin)); if (z > zm[k]) zm[k] = z; }
    let kn = -1; for (let k = Math.floor(nb * 0.15); k < Math.floor(nb * 0.65); k++) if (zm[k] > -Infinity && (kn < 0 || zm[k] > zm[kn])) kn = k;
    if (kn < 0) return null;
    let kl = -1; for (let k = kn - 3; k > Math.max(1, kn - Math.floor(nb * 0.25)); k--) if (zm[k] > -Infinity && zm[k] >= zm[k - 1] && zm[k] >= zm[k + 1]) { kl = k - 1; break; }
    if (kl < 0) kl = Math.max(0, kn - Math.round(nb * 0.12));
    const y = y0 + (kl + 0.5) * bin, z = (zm[kl] > -Infinity ? zm[kl] : zm[kn] - Hh * 0.04) - Hh * 0.01;
    this.labios = E.L.clone().multiplyScalar(cx).addScaledVector(E.U, y).addScaledVector(E.F, z);
    return this.labios;
  }
  /** Lo que mueve el trago (bebe), encima de todo lo demás: la cabeza, un poco atrás —entre el cuello y la cabeza, que el cuello
   *  no se doble él solo—, y la mano de la botella, hasta la boca. Entra en 0,9 s, bebe y sale en otros 0,9. */
  beberPost() {
    const tr = this.trago; if (!tr) return;
    const B = this.botellas?.R, cab = this.cabezaB, E = this.cabezaEjes; if (!B || !cab || !E) return;
    // (CÓMO BEBE UNA PERSONA SENTADA, DE UNA BOTELLA. El autor, 9 dic 2026: «no tienes en claro cómo una persona humana bebe agua». Antes,
    // la mano iba a la boca por el camino más corto con el codo donde estuviera —sentado, abajo—: el brazo quedaba vertical, el puño por
    // encima de la cabeza y la botella de pie, echando el agua desde arriba. Una persona: se incorpora un poco del respaldo de los
    // muslos; sube la botella con el codo hacia fuera y por debajo del hombro; el tapón en el labio de abajo y la botella por delante
    // de la cara, inclinada —el culo, de unos 15° sobre la horizontal al empezar a unos 45° al acabar, según se vacía—, y a la vez la
    // cabeza se echa atrás —de 8° a 22°—, más que nada el cuello de arriba; el codo sube con la botella hasta casi la altura del hombro;
    // traga dos o tres veces —la cabeza se mece un poco— y la baja al muslo. SIN=__beberViejo, como antes)
    const viejo = !!globalThis.__beberViejo, sube = viejo ? 0.9 : 0.75, baja = viejo ? 0.9 : 0.7, t = tr.t, d = tr.d, s = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    const w = t < sube ? s(t / sube) : t > d - baja ? s((d - t) / baja) : 1, bebe = Math.min(1, Math.max(0, (t - sube) / Math.max(0.1, d - sube - baja)));
    if (w <= 0.001) return;
    const giraM = (b, q) => { const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); b.updateMatrixWorld(true); };
    const qr = this.root.getWorldQuaternion(new THREE.Quaternion()), UP = new THREE.Vector3(0, 1, 0);
    const Fb = new THREE.Vector3(0, 0, 1).applyQuaternion(qr).setY(0).normalize(), Lb = new THREE.Vector3().crossVectors(UP, Fb).normalize();   // (delante y a su izquierda, en horizontal)
    // (se incorpora: el tronco, unos grados hacia atrás, repartidos en la espalda)
    if (!viejo) { const atras = new THREE.Vector3().crossVectors(UP, Fb.clone().negate()).normalize(), a = w * 9 * Math.PI / 180;
      for (const n of ['Spine', 'Spine1', 'Spine2']) { const b = this.bones['mixamorig' + n] || this.bones[n]; if (b) giraM(b, new THREE.Quaternion().setFromAxisAngle(atras, a / 3)); } }
    // (la cabeza atrás; al tragar, se mece un poco —tres veces en lo que dura—)
    const trago = viejo ? 0 : Math.sin(bebe * Math.PI * 6) * 1.5 * Math.min(1, bebe * 8, (1 - bebe) * 8);
    const ang = w * (viejo ? 12 + 12 * bebe : 8 + 14 * s(bebe) + trago) * Math.PI / 180, neck = cab.parent?.isBone ? cab.parent : null;
    const eje = () => E.L.clone().applyQuaternion(cab.getWorldQuaternion(new THREE.Quaternion())).negate();
    if (neck) giraM(neck, new THREE.Quaternion().setFromAxisAngle(eje(), ang * 0.4));
    giraM(cab, new THREE.Quaternion().setFromAxisAngle(eje(), neck ? ang * 0.6 : ang));
    if (viejo) { this._beber(B, 'R', w); return; }
    // (la botella: por delante de la cara y algo hacia el lado de la mano —la derecha—, con el culo subiendo según bebe)
    const el = (15 + 30 * s(bebe)) * Math.PI / 180, haz = Fb.clone().multiplyScalar(0.94).addScaledVector(Lb, -0.34).normalize();
    const culo = haz.multiplyScalar(Math.cos(el)).addScaledVector(UP, Math.sin(el)).normalize();
    // (el codo: hacia fuera y hacia abajo al subirla, y más arriba —casi a la altura del hombro— cuando la botella se levanta)
    const polo = Lb.clone().negate().multiplyScalar(0.8).addScaledVector(UP, -(0.75 - 0.45 * s(bebe))).addScaledVector(Fb, 0.15).normalize();
    // (la muñeca, por debajo de la botella, algo hacia fuera y hacia el cuerpo)
    const muneca = UP.clone().negate().multiplyScalar(0.8).addScaledVector(Lb, -0.45).addScaledVector(Fb, -0.15).normalize();
    this._beber(B, 'R', w, { culo, polo, muneca });
  }
  /** La botella de agua del pelotari, en el hueco de su mano cerrada (dedos.js: el agarre de la botella, o el del mango
   *  de la pala); de plástico blanco, con el tapón azul, de 21 cm. Se crea la primera vez que bebe con esa mano. */
  _botella(lado = 'R') {
    this.botellas ||= {};
    const h = lado === 'L' ? this.bones.mixamorigLeftHand || this.bones.LeftHand : this.bones.mixamorigRightHand || this.bones.RightHand;
    const G = lado === 'L' ? this.agarreL : this.agarre; if (!h || !G) { this.botellas[lado] = new THREE.Group(); return; }
    const B = new THREE.Group(), cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.17, 18), new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.35, transparent: true, opacity: 0.88 }));
    const tapon = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x2a6fd6, roughness: 0.5 }));
    tapon.position.y = 0.105; B.add(cuerpo, tapon);
    h.add(B); h.updateMatrixWorld(true); const ws = h.getWorldScale(new THREE.Vector3()).x || 1; B.scale.setScalar(1 / ws);
    const Y = new THREE.Vector3().fromArray(G.eje), Z = new THREE.Vector3().fromArray(G.n), X = new THREE.Vector3();
    Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
    B.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    // (el tapón sale por el lado del pulgar, hacia la boca al beber)
    B.position.fromArray(G.centro).addScaledVector(Y, (globalThis.__beberViejo ? 0.03 : -0.02) / ws); B.userData.p0 = B.position.clone(); B.userData.eje = Y.clone();   // (9 dic: por la mitad de arriba, a 10 cm del tapón, como se coge para beber; antes, por la de abajo, y bebiendo el puño subía por encima de la frente)
    B.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.botellas[lado] = B;
  }
  /** Bebiendo, como se bebe de una botella: con el tapón en los labios y el culo levantado —hacia delante, hacia arriba y
   *  algo hacia el lado de la mano, respecto a la cara—. La mano va adonde queda así la botella (el brazo se dobla lo
   *  justo, con el codo hacia donde ya iba) y la muñeca la sujeta en esa postura. La animación de Meshy lleva la mano a la
   *  cara, pero su muñeco tiene otro brazo y otra mano: la botella quedaba vertical junto a la oreja, o con el culo más
   *  bajo que el tapón. Entra y sale poco a poco según lo cerca que lleva la animación la mano de ese sitio */
  _beber(B, lado, wFijo = null, o = null) {
    const H = B?.parent, P0 = B?.userData.p0, E = this.cabezaEjes, S = lado === 'L' ? 'Left' : 'Right';
    const A = this.bones['mixamorig' + S + 'Arm'] || this.bones[S + 'Arm'], Fa = this.bones['mixamorig' + S + 'ForeArm'] || this.bones[S + 'ForeArm'];
    if (!H || !P0 || !E || !A || !Fa || !this.cabezaB || !this._boca()) return;
    B.position.copy(P0); this.root.updateMatrixWorld(true);
    const cab = this.cabezaB, qh = cab.getWorldQuaternion(new THREE.Quaternion());
    const F = E.F.clone().applyQuaternion(qh), U = E.U.clone().applyQuaternion(qh), Ld = E.L.clone().applyQuaternion(qh).multiplyScalar(lado === 'L' ? 1 : -1);
    const labios = cab.localToWorld(this.labios.clone());
    // (algo más hacia el lado de la mano que la bebe: con la botella de frente, el puño le tapaba la cara)
    const culo = o?.culo ? o.culo.clone() : F.multiplyScalar(0.72).addScaledVector(U, 0.4).addScaledVector(Ld, 0.55).normalize();   // (del tapón al culo; el trago hecho aquí —beberPost— trae el suyo, en el mundo)
    // (la botella donde debe ir: su eje, el que tiene ahora girado lo mínimo hasta ahí; su tapón —12,5 cm—, en los labios)
    const qB = B.getWorldQuaternion(new THREE.Quaternion()), eje = new THREE.Vector3(0, 1, 0).applyQuaternion(qB);
    const qB2 = new THREE.Quaternion().setFromUnitVectors(eje, culo.clone().negate()).multiply(qB);
    // (y girada sobre su eje para que la muñeca quede donde diga beberPost —por debajo de la botella y algo hacia fuera—: la botella se
    // coge como un vaso o un martillo, de través en el puño, y el antebrazo sube a ella desde abajo. Sin esto, el giro de la mano sobre
    // la botella era el que traía del muslo, la muñeca quedaba encima y el brazo subía vertical por encima de la cabeza)
    if (o?.muneca) { const ax = culo.clone().normalize(), wv = P0.clone().negate().applyQuaternion(B.quaternion.clone().invert()).applyQuaternion(qB2), tv = o.muneca.clone();
      wv.addScaledVector(ax, -wv.dot(ax)); tv.addScaledVector(ax, -tv.dot(ax));
      if (wv.lengthSq() > 1e-10 && tv.lengthSq() > 1e-10) { wv.normalize(); tv.normalize(); const ang = Math.atan2(new THREE.Vector3().crossVectors(wv, tv).dot(ax), wv.dot(tv)); qB2.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, ang)); } }
    const pB2 = labios.clone().sub(new THREE.Vector3(0, 0.125, 0).applyQuaternion(qB2));
    // (y la mano que la lleva así: la botella cuelga de la mano con su giro y su sitio de siempre)
    const ws = H.getWorldScale(new THREE.Vector3()).x || 1;
    const qH2 = qB2.clone().multiply(B.quaternion.clone().invert()), pH2 = pB2.sub(P0.clone().multiplyScalar(ws).applyQuaternion(qH2));
    // (con wFijo —el trago hecho aquí—, lo que diga él; con la animación de Meshy, según lo cerca que lleve la mano de ese sitio)
    const pH = H.getWorldPosition(new THREE.Vector3()), u = Math.min(1, Math.max(0, (0.32 - pH.distanceTo(pH2)) / 0.16)), w = wFijo != null ? wFijo : u * u * (3 - 2 * u);
    if (w <= 0) return;
    const T = pH.clone().lerp(pH2, w), qT = H.getWorldQuaternion(new THREE.Quaternion()).slerp(qH2, w);
    // (el brazo, de dos huesos: el codo, en el plano del hombro, la mano y el codo de ahora)
    const gira = (b, q) => { const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); b.updateMatrixWorld(true); };
    const pA = A.getWorldPosition(new THREE.Vector3()), pE = Fa.getWorldPosition(new THREE.Vector3());
    const l1 = pE.distanceTo(pA), l2 = pH.distanceTo(pE), v = T.clone().sub(pA), d = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, v.length()));
    v.normalize(); const x = (l1 * l1 + d * d - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const pol = o?.polo ? o.polo.clone() : pE.clone().sub(pA); pol.addScaledVector(v, -pol.dot(v)); if (pol.lengthSq() < 1e-10) pol.copy(U).negate(); pol.normalize();   // (el codo: donde ya estaba, o hacia donde diga beberPost)
    const pE2 = pA.clone().addScaledVector(v, x).addScaledVector(pol, h);
    gira(A, new THREE.Quaternion().setFromUnitVectors(pE.clone().sub(pA).normalize(), pE2.clone().sub(pA).normalize()));
    const pE3 = Fa.getWorldPosition(new THREE.Vector3()), pH3 = H.getWorldPosition(new THREE.Vector3());
    gira(Fa, new THREE.Quaternion().setFromUnitVectors(pH3.sub(pE3).normalize(), pA.clone().addScaledVector(v, d).sub(pE3).normalize()));
    // (la muñeca, con la botella en su sitio)
    const pq = H.parent.getWorldQuaternion(new THREE.Quaternion()); H.quaternion.copy(pq.invert().multiply(qT)); H.updateMatrixWorld(true);
  }
  mano(lado, modo) { this.dedos?.pon(lado, modo); }
  /** Cierra (1) la mano derecha alrededor del mango de la herramienta, o la deja (0) como siempre */
  cierraMano(v) { this.mano('R', v ? 'mango' : null); }

  dispose() {
    this._quitaSombras();   // (sus sombras del suelo, fuera de la escena con ella)
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.root);
    if (this.eyeMat) { this.eyeMat.map && this.eyeMat.map.dispose(); this.eyeMat.dispose(); }
    // la textura de los huesos de cada copia (si no, queda una en la memoria gráfica por personaje que se va)
    // (y los materiales propios de esta copia, como el del pelo teñido)
    this.root.traverse(o => { if (o.isSkinnedMesh) { o.skeleton?.dispose(); if (o.material?.userData?.own) o.material.dispose(); } });
  }
}

// ---- personajes GLB elegibles como avatar del jugador ----

export const GLB_AVATARS = {};
// personajes propios (Meshy) elegibles: el sanferminero, el pastor, el futbolista de Osasuna y el pelotari; y las chicas
// (chicas.js: Leire sobre el sanferminero, Nahia sobre el futbolista y Nerea sobre el pelotari), con sus retratos
// (tools/retratos.mjs)
for (const id of ['explorador', 'exploradora', 'sanfermin', 'pastor', 'osasuna', 'pelotari']) if (MESHY[id]) GLB_AVATARS[id] = { meshy: id, ...(id === 'exploradora' ? { ella: true } : {}), bust: MESHY_PICS[id + '_bust'], full: MESHY_PICS[id + '_full'], hero: MESHY_PICS[id + '_hero'] };   // (hero: el grande de la portada)
for (const [id, base] of [['leire', 'sanfermin'], ['nahia', 'osasuna'], ['nerea', 'pelotari']]) if (MESHY[base]) GLB_AVATARS[id] = { meshy: base, chica: 'coleta', bust: MESHY_PICS[id + '_bust'], full: MESHY_PICS[id + '_full'], hero: MESHY_PICS[id + '_hero'] };
/** Si el avatar es una de las chicas (las de chicas.js o la exploradora, con su propio modelo: ella). */
export const avatarIsGirl = (id) => !!(GLB_AVATARS[id]?.chica || GLB_AVATARS[id]?.ella);
export const hasMeshy = (id) => !!MESHY[id];
/** ¿Tiene versión ligera? (los vecinos solo tienen esa en el juego) */
export const hasMeshyLod = (id) => !!MESHY_LOD[id];
/** El retrato de busto de un personaje de Meshy (tools/meshy-retratos.mjs), para las charlas: el de los vecinos. */
export const meshyBust = (id) => MESHY_PICS[id + '_bust'] || null;
/** La altura de un personaje de Meshy en el juego (m). */
export const meshyHeight = (id) => MESHY_H[id] || 1.5;
export const isGlbAvatar = id => !!GLB_AVATARS[id];
// (en Herri Pilota, la app de solo pelota, el explorador del jugador no sale nunca —juega el pelotari de su carta—: su versión
// ligera, 1 MB menos que bajar en el menú; src/web/pilota.js)
const PILOTA_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
// (Y DESDE EL 23 DIC 2026, NI ESO: NADA DEL OTRO JUEGO. El autor: «Sigo viendo al explorador. No debe quedar nada de el otro juego». No se enseñaba,
// pero se bajaba —casi 1 MB—, estaba en la escena, de pie en la cancha, y bastaba una imagen a destiempo para verlo —salió en una captura de la
// repetición—. En Herri Pilota el cuerpo del jugador fuera de los partidos es el pelotari nuevo, el que juega: el mismo archivo que piden después
// los partidos, que así ya está bajado. engine/runtime.js, load; lo vigila tools/prueba-carga.mjs, C8)
export const cuerpoDePilota = () => (PILOTA_APP && MESHY.pelotari_nuevo ? 'pelotari_nuevo' : null);
export const loadGlbAvatar = (id) => {
  const d = GLB_AVATARS[id];
  if (d.meshy && PILOTA_APP && hasMeshyLod(d.meshy) && !d.chica) return loadMeshy(d.meshy, true);
  if (d.meshy) { fullTexFor(d.meshy); if (d.chica) FULL_CHICA.add(d.meshy); return d.chica ? loadChica(d.meshy, d.chica) : loadMeshy(d.meshy); }   // el del jugador, con su textura completa (las chicas, chicas.js)
  return loadChar(d.url);
};

const EXPR = {
  happy: ['Happy', 'Normal'], surprised: ['Surprised', 'Normal'], scared: ['Scared', 'Worried'], worried: ['Normal', 'Worried'],
  sad: ['Tired', 'Worried'], tired: ['Tired', 'Worried'], angry: ['Normal', 'Angry'], thinking: ['Normal', 'Worried'], neutral: ['Normal', 'Normal'],
};

/** Adaptador con la misma interfaz que MinifigRig (update, doWave, doCheer, setExpr, doAct, carry). */
// las piernas del modelo son un 35 % más largas que las del diseño original: cada paso cubre más suelo
const LEGS = 1.3;
// los gestos que se hacen parado (celebrar, la pena, saludar, soplarse la mano, soltar el brazo, hablar): se cortan en
// cuanto echa a andar (GlbRig.update)
const GESTO = /^(Celebrate|Sad|Wave|Sopla|Suelta|Talk|Rodillas|Victoria|Seca|Tacos|Bebe|Grito|Pisoton|Aplaude)/;
export class GlbRig {
  constructor(gltf, id = 'sanfermin') {
    const def = GLB_AVATARS[id] || {};
    this.id = id;
    if (gltf.userData?.meshy) this.speeds = MESHY_SPEEDS;   // el jugador anda y corre a su paso
    this.obj = new THREE.Group();
    // zancada natural de los clips: Walk ≈ 1,0 m/s y Run ≈ 2,5 m/s. Las velocidades del juego (3,3 y 6,8 m/s) son
    // mayores: el ritmo sube con la raíz de la velocidad para que las piernas no se vuelvan frenéticas
    // Walk avanza ~1,15 m por ciclo y Run ~2,5 m/s: el ritmo sigue casi a la velocidad (los pies apenas patinan)
    // personajes de Meshy: el ritmo de las piernas sale de su zancada real (medida con tools/zancada.mjs: el clip de
    // andar avanza ~0,92 m/s y el de correr ~1,62 m/s a ritmo 1), así los pies no patinan. Al paso del juego (3,3 m/s)
    // ya trotan con el clip de correr; andar es para ir despacio. El de correr no pasa de ×2,8 (no se vuelve frenético)
    this.char = gltf.userData?.meshy
      ? new GlbChar(gltf, { outline: 0.006, ...MESHY_GAIT })
      : new GlbChar(gltf, { outline: 0.006, walkAt: 0.2, runAt: 4.6, gait: (v, n) => n === 'Run' ? Math.pow(Math.max(0.3, v) / (2.5 * LEGS), 0.85) : Math.pow(Math.max(0.2, v) / (1.15 * LEGS), 0.8) });
    this.char.root.scale.setScalar(def.scale || gltf.userData?.fit || 1);
    this.obj.add(this.char.root);
    this.wave = 0; this.cheer = 0; this.talking = 0; this.carry = false;
    this.air = 0; this.wasGrounded = true;
    this.roll = 0; this.pitch = 0; this.lastSpeed = 0; this.headYaw = 0;
  }
  update(dt, speed, grounded, turnRate) {
    const c = this.char;
    if (this.wave > 0) this.wave -= dt;
    if (this.cheer > 0) this.cheer -= dt;
    if (this.talking > 0) this.talking -= dt;
    // saltos: impulso al despegar que enlaza con el vuelo (se mantiene todo el tiempo en el aire, sin volver a correr
    // entre medias: antes se reiniciaba cada 0,1 s y el cuerpo daba tirones) y caída al tocar suelo
    if (!grounded) this.air += dt;
    if (this.wasGrounded && !grounded) c.playOnce('Jump_Start', 0.28, true, 'Jump_Loop');
    else if (!grounded && !/^Jump_/.test(c.oneShot?.name || '')) c.hold('Jump_Loop');
    // al caer: el aterrizaje entero y rápido si la caída fue larga; si fue un saltito, se sigue andando sin cortes
    else if (!this.wasGrounded && grounded) { if (this.air > 0.45) c.playOnce('Land', speed > 1 ? 0.3 : 0.45, true); else c.oneShot = null; this.air = 0; }
    this.wasGrounded = grounded;
    // (si echa a correr, los gestos de quieto —celebrar, la pena, saludar— se cortan y entra la carrera: duran más que la
    // pausa entre tanto y tanto, y la figura volvía al saque celebrando o con las manos a la cabeza, como deslizándose)
    // (desde 0,8 m/s, que ya es andar: el partido grabado fotograma a fotograma, noviembre de 2026, enseñó al pelotari
    // volviendo al saque a 5 m/s mientras se soplaba la mano o soltaba el brazo, quieto de piernas)
    if (speed > 0.8 && (this.cheer > 0 || this.wave > 0 || GESTO.test(c.oneShot?.name || ''))) { this.cheer = 0; this.wave = 0; if (GESTO.test(c.oneShot?.name || '')) c.oneShot = null; }
    // (y el golpe: el clip empieza en el impacto y sigue con el brazo hasta medio segundo, de cuerpo entero. Si mientras
    // tanto sale corriendo a recolocarse, a las 15 centésimas del impacto entra la carrera; antes acababa el gesto entero
    // y se iba deslizando de pie más de dos metros)
    // (el saque, no: su brazo sube por encima de la cabeza y baja por fuera; cortado a las 15 centésimas saltaba de arriba a la
    // carrera. Sigue medio segundo, hasta que el brazo ya baja)
    // (y desde el 2 dic 2026, a las 32 centésimas: el partido ya frena al pelotari mientras acaba el gesto, game.js trasGolpe, y
    // así se ve el golpe entero, el gancho también, antes de que entre la carrera)
    if (speed > 1.5 && c.oneShot?.golpe && c.oneShot.d - c.oneShot.t > (c.oneShot.name === 'SaqueG' ? 0.5 : 0.32)) c.oneShot = null;
    // (la estirada: mientras vuela y se desliza el juego lo lleva deprisa y sigue entera; ya levantándose, si echa a correr
    // —el partido lo suelta a los 2,5 s; game.js, EST.libre—, entra la carrera en vez de acabar de levantarse deslizándose)
    if (speed > 1.2 && /^Estirada/.test(c.oneShot?.name || '') && c.oneShot.d - c.oneShot.t > 2.2) c.oneShot = null;
    // (el lamento que esperaba a que se parara: doAct)
    if (this.sadPend > 0 && (this.sadPend -= dt) > 0 && grounded && speed < 0.6 && (this.legSpeed || 0) < 0.6 && !c.oneShot && !(this.cheer > 0)) this.doAct('sad');
    if (grounded && !c.oneShot) {
      if (this.cheer > 0) c.playOnce(this.cheerClip && c.actions[this.cheerClip] ? this.cheerClip : 'Celebrate', this.cheer);
      else if (this.wave > 0 && speed < 1) c.playOnce('Wave', this.wave);
    }
    c.setTalking(this.talking > 0);
    // la velocidad que mueve las piernas se suaviza: medida fotograma a fotograma salta un poco (choques, cuestas,
    // fotogramas desiguales) y el ritmo de los pasos cambiaba de golpe
    this.legSpeed = this.legSpeed == null ? speed : this.legSpeed + (speed - this.legSpeed) * Math.min(1, dt * 10);
    // (parado ya, andando despacio: se para de una vez —con 0,3 las piernas daban aún dos pasos en el sitio con el cuerpo quieto—)
    if (speed < 0.05 && this.legSpeed < 0.6) this.legSpeed = speed;
    c.setSpeed(this.legSpeed);
    // cuerpo vivo: se inclina hacia dentro en las curvas (más cuanto más corre), hacia delante al arrancar
    // y al correr, y la cabeza se adelanta al giro
    if (dt > 0) {
      const tr = grounded ? (turnRate || 0) : 0, cl = THREE.MathUtils.clamp;
      const acc = (this.legSpeed - this.lastSpeed) / dt; this.lastSpeed = this.legSpeed;
      // (el pelotari en el partido sin esprintar, c.esprint === false: recto, sin echarse hacia delante ni inclinarse en las
      // curvas; el autor, 2 dic 2026: «No que se eche el cuerpo hacia adelante y se incline». Con esprint, como siempre)
      const recto = c.esprint === false;
      const wantRoll = recto ? 0 : cl(-tr * Math.min(speed, 7) * 0.028, -0.2, 0.2);
      const wantPitch = recto ? 0 : cl(acc * 0.01, -0.05, 0.09) + (speed > 4.6 ? 0.07 : speed > 0.4 ? 0.02 : 0);
      this.roll += (wantRoll - this.roll) * Math.min(1, dt * 7);
      this.pitch += (wantPitch - this.pitch) * Math.min(1, dt * 5);
      this.headYaw += (cl(tr * 0.24, -0.45, 0.45) - this.headYaw) * Math.min(1, dt * 6);
      c.root.rotation.set(this.pitch, 0, this.roll);
      c.headYaw = this.headYaw;
    }
    c.update(dt);
  }
  doWave() { this.wave = 1.4; this.char.oneShot = null; }
  // (el pelotari celebra de varias maneras, una cada vez: el puño, el salto con los brazos arriba o el aplauso a la grada)
  // (brazos: al ganar el partido, siempre la de los dos brazos en alto. El autor, 22 dic 2026, al quitar los bailes: «deja la celebración de
  // levantamientos de brazos eso sí»)
  // (TIRADO EN EL SUELO, NI CELEBRA NI SE LAMENTA CON EL CUERPO —23 dic 2026—: el tanto se acababa con él aún en la estirada y el gesto, que
  // es de pie, lo levantaba del suelo en una décima: la cadera subía a 10 m/s, 240-340 m/s². Se levanta como siempre y lo dice la cara.
  // La prueba: tools/prueba-ritmo.mjs, R9)
  tirado() { return /^Estirada/.test(this.char.oneShot?.name || ''); }
  doCheer(brazos = false) { if (this.tirado()) { this.char.holdFace('Happy', 'Normal', 2.6); return; }
    const A = this.char.actions, v = (brazos && A.Celebrate2 ? ['Celebrate2'] : ['Celebrate', 'Celebrate2', 'Celebrate3']).filter(n => A[n]); this.cheerClip = v.length > 1 ? v[(this.cheerN = (this.cheerN || 0) + 1) % v.length] : v[0] || 'Celebrate';
    this.cheer = A[this.cheerClip] ? Math.max(1.6, A[this.cheerClip].getClip().duration) : 2; this.char.oneShot = null; this.char.holdFace('Happy', 'Normal', 2.6, 'Fist'); }
  setExpr(name, dur = 2) { const e = EXPR[name] || EXPR.neutral; this.char.holdFace(e[0], e[1], dur); }
  /** Postura en parado (p. ej. 'Ready' en el frontón); null vuelve a Idle. */
  setStance(name) { this.char.idleName = name || null; }
  /** Sentado (en la silla del descanso: match.js) o no. Al sentarse se corta el gesto de pie que estuviera haciendo. */
  sienta(on) {
    on = !!on; if (on && !this.sentado && GESTO.test(this.char.oneShot?.name || '') && !/^Bebe/.test(this.char.oneShot?.name || '')) this.char._endOneShot();
    this.sentado = on; this.char.sentado = on;
  }
  doAct(kind, t = 0.5, golpe = null) {
    const c = this.char;
    // (el pelotari: el golpe que toca, derecha o izquierda, sotamano o de aire, entero desde el armado)
    // (el pelotari con sus golpes: sin fundido, que el clip empieza en el impacto y tiene que verse en esa misma imagen)
    // (el saque tiene su golpe: abajo con el brazo recto y, al acabar, el brazo arriba por encima de la cabeza y el izquierdo
    // junto a la cadera; pelotaMoves.js. El partido lo pide como sotamano, «Low»; se sabe que es el saque porque venía armándolo)
    if (kind === 'hit' && golpe === 'Low' && c.armoSaque > 0 && c.actions.SaqueG) golpe = 'SaqueG';
    // (la bajada hasta el impacto ya la ha hecho armSwing; el clip sigue desde ahí, y lo que quede de la bajada o del armado
    // se va en unas centésimas encima de él. Las piernas entran en tres imágenes: llegando corriendo a un bote pronto, la
    // cadera bajaba 30 cm de una imagen a la siguiente)
    // (el cuerpo nuevo: el golpe entero, del armado a la vuelta, lo lleva armSwing —golpeEntero—; aquí, solo la cara)
    if (kind === 'hit' && c.golpes && golpe !== 'SaqueG' && c.golpes[golpe || 'Hit']) c.holdFace('SmileOpen', 'Angry', 0.9, 'Open');
    else if (kind === 'hit' && c.actions.Hit) { const n = golpe && c.actions[golpe] ? golpe : 'Hit', d = c.armados ? c.actions[n].getClip().duration : t; c.playOnce(n, d, false, null, c.armados ? 0.09 : undefined); if (c.oneShot) c.oneShot.golpe = true; c.holdFace('SmileOpen', 'Angry', d, 'Open'); }
    // (la estirada del cuerpo nuevo: se lanza con la mano por delante, golpea y se levanta; golpe 'EstiradaR' o 'EstiradaL'.
    // Empieza en el impulso, que la carrera de antes ya la hace el juego)
    else if (kind === 'estirada') { const n = golpe && c.actions[golpe] ? golpe : 'EstiradaR'; if (c.actions[n]) { c.playOnce(n, c.actions[n].getClip().duration, false, null, 0.18); c.holdFace('SmileOpen', 'Angry', 1.2, 'Open'); } }
    // (el lamento, de dos maneras: las manos a la cabeza o los brazos en jarra, negando)
    // (en el cuerpo nuevo, solo los brazos en jarra negando: su «manos a la cabeza» lanzaba los brazos hacia delante y dejaba una
    // mano en alto y girada; el autor, 2 dic 2026: «el movimiento que hace cuando falla no es normal»)
    // (y en el cuerpo nuevo, de tres maneras, como en los partidos de verdad: niega con la cabeza, protesta con los brazos
    // abiertos o se dobla con las manos en las rodillas; 5 dic 2026)
    // (y si aún va corriendo, espera a pararse —como mucho segundo y medio—: el lamento empezaba y, corriendo, se cortaba en la
    // imagen siguiente; medido en partido, el brazo daba un tirón de 48 grados por imagen² en ese medio paso de gesto)
    else if (kind === 'sad' && this.tirado()) { this.sadPend = 0; c.holdFace('Tired', 'Worried', 1.8); }   // (en el suelo tras la estirada: solo la cara; tirado, arriba)
    else if (kind === 'sad' && c.actions.Sad && (this.legSpeed || 0) > 0.8) this.sadPend = 1.5;
    else if (kind === 'sad' && c.actions.Sad) { const nuevo = !!c.actions.EstiradaR, k = this.sadN = (this.sadN || 0) + 1; this.sadPend = 0;
      // (los gestos de Meshy —el grito, el pisotón, el puño y los brazos arriba, secarse el sudor y las manos, beber— no salen
      // en el partido: son de cuerpo entero, grabados de pie, y entre tantos y sentados en el descanso hacían movimientos muy
      // raros; el autor, 9 dic: «cuando bebe agua hace movimientos muy raros, cuando se sienta hace movimientos muy raros».
      // Siguen en el modelo para rehacerlos bien)
      const m = 3;
      // (y sin el de los brazos estirados en cruz —Sad—: parecía un avión más que un pelotari que ha perdido el tanto. El autor, 9 dic:
      // «si ves que hay gestos… que están comprometidos porque no conseguimos algo que sea más real, más creíble, lo eliminamos». Quedan
      // la cabeza baja —Sad2— y las manos en las rodillas, cogiendo aire —Rodillas—)
      const n = nuevo ? (c.actions.Rodillas && k % m === 0 ? 'Rodillas' : c.actions.Sad2 ? 'Sad2' : 'Sad') : c.actions.Sad2 ? 'Sad2' : 'Sad'; c.playOnce(n); c.holdFace('Tired', 'Worried', 1.8); }
    // (los gestos de entre tanto y tanto: soplarse la mano, soltar el brazo. Solo si el pelotari los tiene)
    // (y en el cuerpo nuevo, secarse la frente con la muñequera y apretarse los tacos —antes, frotarse y soplarse las manos—)
    // (sentado en el descanso, ninguno: son gestos de pie y de cuerpo entero —soplarse o frotarse las manos, secarse con la muñequera,
    // soltar el brazo— y, debajo de la postura sentada, el cuerpo se retorcía en la silla cada pocos segundos; el autor, 9 dic:
    // «cuando se sienta hace movimientos raros». sienta())
    else if (kind === 'tic') { const v = ['Sopla', 'Seca', 'Tacos', 'Suelta'].filter(n => c.actions[n]); if (v.length && !c.oneShot && !this.sentado) c.playOnce(v[(this.ticN = (this.ticN || 0) + 1) % v.length]); }
    // (beber agua —de pie o sentado en el descanso, con su botella en la mano— y aplaudir: el pelotari base)
    else if (kind === 'bebe' || kind === 'bebeSentado' || kind === 'aplaude') { const n = { bebe: 'Bebe', bebeSentado: 'BebeSentado', aplaude: 'Aplaude' }[kind]; if (c.actions[n]) c.playOnce(n); }
    else if (kind === 'pick') c.playOnce('Land', t);
    else if (kind === 'point') { c.playOnce('Talk', t); c.holdFace('Happy', 'Normal', t, 'Point'); }
    else { c.playOnce('Wave', t); c.holdFace('Happy', 'Normal', t, 'Fist'); }
  }
  dispose() { this.char.dispose(); }
}

// golpe a mano: el brazo derecho se echa atrás mientras llega la pelota (wind) y sale hacia delante al golpear (swing),
// con un giro del pecho; se aplica encima de la animación de cada pelotari
/** La palma de una mano, en el espacio de su hueso: su centro (c), hacia dónde mira (n) y hacia dónde apuntan los dedos
 *  (d). Sale de la propia malla, de los vértices que mueve ese hueso en reposo: el eje más largo va de la muñeca a los
 *  dedos y el más corto es el grosor de la mano. En reposo, con los brazos en cruz, la palma mira al suelo. null si no
 *  se puede saber. Sirve para dejar algo agarrado en la mano de verdad, y no flotando junto a la muñeca. */
export function palmaDe(root, hand) {
  // (con dedos, la palma ya medida al ponérselos, con la mano entera: dedos.js)
  const Pm = hand.userData?.palma; if (Pm) return { c: new THREE.Vector3().fromArray(Pm.c), n: new THREE.Vector3().fromArray(Pm.n), d: new THREE.Vector3().fromArray(Pm.d), largo: Pm.largo, grosor: Pm.grosor };
  let mesh = null; root.traverse(o => { if (!mesh && o.isSkinnedMesh && o.skeleton?.bones.includes(hand)) mesh = o; });
  if (!mesh) return null;
  // (CON HUESOS EN LOS DEDOS —el pelotari nuevo—, la palma sale de ellos. Medida en la malla —lo que mueve la mano: la palma con la
  // muñequera y el arranque del pulgar—, en el pelotari nuevo salía torcida unos 45° —el centro de la palma con la muñequera, el
  // pulgar como si fuera la palma— y con 7 cm de grosor; y la palma que el juego ponía de cara a la pelota no era la palma: la
  // pelota tocaba el canto de la mano o el pulgar. El autor, 9 dic 2026, noche: «La pelota siempre se golpea con la palma de la mano
  // y parte de los dedos». Hacia los dedos, de la muñeca al nudillo del corazón; hacia dónde mira, la perpendicular a la línea de
  // los nudillos, del lado de la punta del pulgar —como en dedos.js—; el centro, a medio camino de la muñeca a los nudillos, y el
  // grosor, lo que sobresale la piel de la palma en su mitad de arriba)
  const pb = palmaHuesos(mesh, hand); if (pb) return pb;
  const ih = mesh.skeleton.bones.indexOf(hand), g = mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const inv = mesh.skeleton.boneInverses[ih], bm = mesh.bindMatrix, v = new THREE.Vector3(), c = new THREE.Vector3(), pts = [];
  for (let i = 0; i < P.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === ih) w += sw.getComponent(i, k);
    if (w < 0.6) continue;
    v.fromBufferAttribute(P, i).applyMatrix4(bm).applyMatrix4(inv); pts.push(v.clone()); c.add(v);
  }
  if (pts.length < 8) return null;
  c.divideScalar(pts.length);
  const C = [0, 0, 0, 0, 0, 0];
  for (const p of pts) { const x = p.x - c.x, y = p.y - c.y, z = p.z - c.z; C[0] += x * x; C[1] += x * y; C[2] += x * z; C[3] += y * y; C[4] += y * z; C[5] += z * z; }
  const por = (a) => new THREE.Vector3(C[0] * a.x + C[1] * a.y + C[2] * a.z, C[1] * a.x + C[3] * a.y + C[4] * a.z, C[2] * a.x + C[4] * a.y + C[5] * a.z);
  const mayor = (fuera) => { let a = new THREE.Vector3(0.61, 0.52, 0.6); for (let i = 0; i < 48; i++) { a = por(a); for (const f of fuera) a.addScaledVector(f, -a.dot(f)); if (a.lengthSq() < 1e-24) break; a.normalize(); } return a; };
  const d = mayor([]), ancho = mayor([d]), n = new THREE.Vector3().crossVectors(d, ancho).normalize();
  if (d.dot(c) < 0) d.negate();   // (los dedos, lejos de la muñeca, que es el origen del hueso)
  // (hacia qué lado mira la palma: hacia donde se doblan las puntas de los dedos, que siempre se curvan hacia ella. Antes
  // se suponía que en reposo la palma mira al suelo, como en la postura en cruz; los pelotaris de Meshy están en reposo
  // con los brazos abajo y la palma hacia delante, el juego la daba al revés y la pelota del saque iba en el dorso de la
  // mano, asomando por el canto y metiéndose entre los dedos; noviembre de 2026. Con los dedos rectos, como antes)
  let lo = Infinity, hi = -Infinity; for (const p of pts) { const t = v.copy(p).sub(c).dot(d); if (t < lo) lo = t; if (t > hi) hi = t; }
  let punta = 0, np = 0, medio = 0, nm = 0;
  for (const p of pts) { const r = v.copy(p).sub(c), t = (r.dot(d) - lo) / Math.max(1e-9, hi - lo), a = r.dot(n); if (t > 0.8) { punta += a; np++; } else if (t > 0.35 && t < 0.6) { medio += a; nm++; } }
  const curva = np && nm ? punta / np - medio / nm : 0;
  if (Math.abs(curva) > 0.02 * (hi - lo)) { if (curva < 0) n.negate(); }
  else if (n.dot(v.set(0, -1, 0).transformDirection(inv)) < 0) n.negate();
  let largo = 0, grosor = 0; for (const p of pts) { largo = Math.max(largo, p.dot(d)); grosor = Math.max(grosor, v.copy(p).sub(c).dot(n)); }
  return { c, n, d, largo, grosor };
}
function palmaHuesos(mesh, hand) {
  const pref = hand.name.replace(/Hand$/, ''), hijo = (n) => { let b = null; hand.traverse(o => { if (!b && o.isBone && o.name === pref + 'Hand' + n) b = o; }); return b; };
  const I = hijo('Index1'), M = hijo('Middle1'), R = hijo('Ring1'), P = hijo('Pinky1') || R, T = hijo('Thumb3') || hijo('Thumb2');
  if (!I || !M || !P || I === P) return null;
  hand.updateWorldMatrix(true, true);
  const loc = (o) => hand.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
  const i = loc(I), m = loc(M), p = loc(P), r = R ? loc(R) : m.clone().lerp(p, 0.5);
  const d = m.clone().normalize(), n = new THREE.Vector3().crossVectors(i.clone().sub(p), m).normalize();
  if (T && loc(T).sub(m).dot(n) < 0) n.negate();
  n.addScaledVector(d, -n.dot(d)).normalize();
  const nud = i.clone().add(m).add(r).add(p).multiplyScalar(0.25), L = nud.dot(d), c = nud.clone().multiplyScalar(0.5), w = new THREE.Vector3().crossVectors(n, d);
  const wa = Math.min(i.dot(w), p.dot(w)), wb = Math.max(i.dot(w), p.dot(w));
  const ih = mesh.skeleton.bones.indexOf(hand), g = mesh.geometry, Pa = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const inv = mesh.skeleton.boneInverses[ih], bm = mesh.bindMatrix, v = new THREE.Vector3(); let grosor = 0;
  if (Pa && si && sw) for (let k = 0; k < Pa.count; k++) {
    let wh = 0; for (let j = 0; j < 4; j++) if (si.getComponent(k, j) === ih) wh += sw.getComponent(k, j);
    if (wh < 0.6) continue;
    v.fromBufferAttribute(Pa, k).applyMatrix4(bm).applyMatrix4(inv); const t = v.dot(d), ww = v.dot(w);
    if (t > 0.45 * L && t < 0.98 * L && ww > wa && ww < wb) grosor = Math.max(grosor, v.sub(c).dot(n));
  }
  if (!(grosor > 0.004 * L / 0.1 && grosor < 0.5 * L)) grosor = 0.15 * L;
  return { c, n, d, largo: L, grosor };
}
/** Los puntos de la malla que mueve una mano (ella y sus dedos, y los tacos que lleve), cada uno pegado al hueso que más
 *  lo mueve: así se sabe dónde está la mano de verdad en cada imagen con un solo producto por punto, sin deformar la malla
 *  entera. [{ b: hueso, p: Float32Array x,y,z en el espacio de ese hueso }], o null si no se puede saber */
// (por malla y hueso de la mano, una vez por modelo: los personajes con el mismo modelo comparten los puntos —solo cambia de quién son los
// huesos—. Antes se recorrían los 100.000 puntos de la malla por cada personaje, la primera vez que tocaba la pelota, en mitad del partido:
// un tirón de la imagen; 21 dic 2026, «El juego tiene que ir súper fluido»)
const manoDeMalla = new WeakMap();
export function manoPuntos(root, hand) {
  const L = [];
  root.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const bs = o.skeleton.bones, jh = bs.indexOf(hand); if (jh < 0) return;
    const P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight; if (!P || !SI || !SW) return;
    let porMano = manoDeMalla.get(o.geometry); if (!porMano) manoDeMalla.set(o.geometry, porMano = new Map());
    let base = porMano.get(jh);
    if (!base) {
      const v = new THREE.Vector3(), sub = new Set(); bs.forEach((b, i) => { for (let x = b; x; x = x.parent) if (x === hand) { sub.add(i); break; } });
      const porHueso = new Map();
      for (let i = 0; i < P.count; i++) {
        let w = 0, dom = -1, dw = 0;
        for (let k = 0; k < 4; k++) { const j = SI.getComponent(i, k), x = SW.getComponent(i, k); if (sub.has(j)) w += x; if (x > dw) { dw = x; dom = j; } }
        if (w < 0.5 || dom < 0) continue;
        v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[dom]);
        let a = porHueso.get(dom); if (!a) porHueso.set(dom, a = []); a.push(v.x, v.y, v.z);
      }
      base = [...porHueso].map(([j, a]) => ({ j, p: new Float32Array(a) })); porMano.set(jh, base);
    }
    for (const { j, p } of base) if (bs[j]) L.push({ b: bs[j], p });
  });
  return L.length ? L : null;
}
/** Aparta una esfera (centro B y radio r, en el mundo) de los puntos de una mano (manoPuntos), empujándola en la
 *  dirección dir (de largo 1) lo justo para que ninguno quede dentro. Mueve B y devuelve cuánto (0 si ya estaba fuera).
 *  Con los huesos ya colocados en esta imagen (matrixWorld al día) */
export function apartaDeMano(L, B, r, dir) {
  let s = 0; const R2 = r * r;
  for (const { b, p } of L) {
    const e = b.matrixWorld.elements;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12] - B.x, wy = e[1] * x + e[5] * y + e[9] * z + e[13] - B.y, wz = e[2] * x + e[6] * y + e[10] * z + e[14] - B.z;
      const a = wx * dir.x + wy * dir.y + wz * dir.z, q = wx * wx + wy * wy + wz * wz - a * a;
      if (q < R2) { const hace = a + Math.sqrt(R2 - q); if (hace > s) s = hace; }
    }
  }
  if (s > 0) B.addScaledVector(dir, s);
  return s;
}
// Las manos no se meten en la cabeza: al levantar los brazos (celebrar, la pena con las manos a la cabeza) la mano de la
// animación atravesaba la cara. Después de la animación, si una mano queda dentro de la cabeza (una esfera entre la base
// del cráneo y los ojos), el brazo gira desde el hombro lo justo para sacarla. Lo deshace solo la imagen siguiente, que
// vuelve a poner la animación (GlbChar, post). globalThis.__manosLibres lo apaga, para comparar
const _mA = new THREE.Vector3(), _mB = new THREE.Vector3(), _mC = new THREE.Vector3(), _mD = new THREE.Vector3(), _mH = new THREE.Vector3(), _mQ = new THREE.Quaternion(), _mP = new THREE.Quaternion();
// (el centro y el radio de la cabeza en el espacio del hueso de la cabeza, con los puntos de la malla que mueve sobre todo
// ese hueso o los que cuelgan de él —ojos, pelo—, en la postura de reposo; el radio, el del 90 % de los puntos más cerca)
function midoCabeza(c, head) {
  const pts = [], v = new THREE.Vector3(), m = new THREE.Matrix4();
  c.root.traverse(o => {
    if (!o.isSkinnedMesh || !o.skeleton) return;
    const bs = o.skeleton.bones, hi = bs.indexOf(head); if (hi < 0) return;
    const deCabeza = new Set(bs.map((b, i) => { for (let x = b; x; x = x.parent) if (x === head) return i; return -1; }).filter(i => i >= 0));
    const P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight; if (!SI || !SW) return;
    m.copy(o.skeleton.boneInverses[hi]).multiply(o.bindMatrix);   // (de la malla en reposo al espacio del hueso de la cabeza)
    const paso = Math.max(1, Math.floor(P.count / 8000));
    for (let i = 0; i < P.count; i += paso) {
      let w = 0; for (let k = 0; k < 4; k++) if (deCabeza.has(SI.getComponent(i, k))) w += SW.getComponent(i, k);
      if (w > 0.6) pts.push(v.fromBufferAttribute(P, i).applyMatrix4(m).clone());
    }
  });
  if (pts.length < 20) return null;
  const cen = new THREE.Vector3(); for (const p of pts) cen.add(p); cen.divideScalar(pts.length);
  const d = pts.map(p => p.distanceTo(cen)).sort((a, b) => a - b);
  return { c: cen, r: d[Math.floor(d.length * 0.9)] };
}
export function apartaManos(c) {
  if (globalThis.__manosLibres) return;
  const B = c.bones || {}, head = c.headBone || B.Head || B.head || B.mixamorigHead; if (!head) return;
  if (c._manos === undefined) {
    const brazo = (L) => {
      const ua = L ? B.upperarml || B.upperarm_l || B.mixamorigLeftArm : B.upperarmr || B.upperarm_r || B.mixamorigRightArm;
      const fa = L ? B.lowerarml || B.lowerarm_l || B.mixamorigLeftForeArm : B.lowerarmr || B.lowerarm_r || B.mixamorigRightForeArm;
      const h = L ? B.handl || B.hand_l || B.mixamorigLeftHand : B.handr || B.hand_r || B.mixamorigRightHand;
      return ua && fa && h ? { ua, fa, h } : null;
    };
    c._manos = [brazo(true), brazo(false)].filter(Boolean); if (!c._manos.length) c._manos = null;
  }
  const M = c._manos; if (!M) return;
  c.root.updateMatrixWorld(true);
  const K = M.length === 2 ? M[0].ua.getWorldPosition(_mA).distanceTo(M[1].ua.getWorldPosition(_mB)) / 0.34 : 1;
  // (la cabeza de verdad, medida una vez en la malla: los puntos que mueve el hueso de la cabeza, en su espacio. Estos
  // personajes son de dibujo, con la cabeza grande: a ojo salía demasiado pequeña)
  if (c._cabeza === undefined) c._cabeza = midoCabeza(c, head);
  const CB = c._cabeza; if (!CB) return;
  head.localToWorld(_mH.copy(CB.c)); const sc = head.getWorldScale(_mD).x, R = CB.r * sc;
  const lim = R + 0.015 * K;
  // (hasta tres pasos: el hombro está pegado a la cabeza y un solo giro no siempre saca la mano del todo, como en la pena
  // con las manos a la cabeza)
  for (const { ua, fa, h } of M) for (let it = 0; it < 3; it++) {
    const hp = h.getWorldPosition(_mA), dir = _mB.copy(hp).sub(fa.getWorldPosition(_mC)).normalize();
    hp.addScaledVector(dir, 0.06 * K);   // (la palma y los dedos, un poco más allá de la muñeca)
    const d = hp.distanceTo(_mH); if (d >= lim) break;
    const s0 = ua.getWorldPosition(_mC), v1 = _mB.copy(hp).sub(s0), v2 = _mD.copy(_mH).sub(s0), L = v1.length();
    const n = v2.cross(v1); if (n.lengthSq() < 1e-10 || L < 1e-4) break; n.normalize();
    const a = Math.min(0.6, (lim - d) / L * 1.3);
    // (el giro, en el mundo, pasado al espacio del hueso: el del padre por delante)
    ua.parent.getWorldQuaternion(_mP); _mQ.setFromAxisAngle(n, a);
    ua.quaternion.premultiply(_mP.clone().invert().multiply(_mQ).multiply(_mP));
    ua.updateMatrixWorld(true);
  }
}

export function armSwing(char, get, { windOnly = false } = {}) {
  if (!char) return;
  const B = {}; char.root.traverse(o => { if (o.isBone) B[o.name] = o; });
  // KayKit (ejes locales conocidos) o Mixamo (los ejes del personaje se pasan al espacio de cada hueso)
  const mix = !B.upperarmr;
  const ua = B.upperarmr || B.mixamorigRightArm, la = B.lowerarmr || B.mixamorigRightForeArm, ch = B.chest || B.mixamorigSpine2; if (!ua) return;
  const sp = B.spine || B.mixamorigSpine1 || B.mixamorigSpine, nk = B.neck || B.mixamorigNeck;
  const q = new THREE.Quaternion(), qc = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3();
  // eje del personaje → espacio local del hueso (con la pose de este fotograma, no la del anterior)
  const local = (bone, axis) => { qc.identity(); for (let b = bone; b && b !== char.root; b = b.parent) qc.premultiply(b.quaternion); return ax.copy(axis).applyQuaternion(qc.invert()); };
  const turn = (bone, axis, a) => bone.quaternion.multiply(q.setFromAxisAngle(mix ? local(bone, axis) : axis, a));
  let w = 0;   // preparación suavizada
  // (el pelotari de Meshy trae la postura de armado de cada golpe: se mezcla entera mientras llega la pelota, de cuerpo
  // entero si está parado y de cintura para arriba si va corriendo, para no frenarle las piernas)
  const AR = char.armados, ABAJO = /(Hips|UpLeg|Leg|Foot|ToeBase)$/, cad = B.mixamorigHips;
  const ARB = AR && Object.fromEntries(Object.entries(AR).map(([k, p]) => [k, Object.entries(p.q).filter(([n]) => B[n]).map(([n, q]) => [B[n], q, ABAJO.test(n)])]));
  let fat = 0, resp = 0;   // el cansancio, suavizado, y la fase de la respiración
  let armUlt = 'Hit';      // (el último armado puesto: el que se quita al golpear)
  // (la bajada de cada golpe, del armado al impacto, con los huesos de este pelotari; y la que está haciendo ahora)
  const PRB = char.preGolpe && Object.fromEntries(Object.entries(char.preGolpe).map(([n, P]) => [n, { lead: P.lead, paso: P.paso, pos: P.fr.map(f => f.pos),
    fr: P.fr.map(f => Object.entries(f.q).filter(([m]) => B[m]).map(([m, q]) => [B[m], q, ABAJO.test(m), /Hips$/.test(m)])) }]));
  let pre = null; const _qp = new THREE.Quaternion(), _pp = new THREE.Vector3();
  const ponPre = (P, prog, k, quieto) => {
    const x = Math.min(P.fr.length - 1.0001, Math.max(0, prog / P.paso)), i = Math.floor(x), u = x - i, A = P.fr[i], Bf = P.fr[i + 1];
    // (la cadera gira aunque llegue corriendo, algo más de la mitad: de ella sale la fuerza del golpe. Las piernas, como el
    // armado: solo parado, que corriendo siguen su zancada)
    for (let j = 0; j < A.length; j++) { const [b, qa, abajo, cadera] = A[j]; _qp.copy(qa).slerp(Bf[j][1], u); b.quaternion.slerp(_qp, k * (cadera ? Math.max(quieto, 0.6) : abajo ? quieto : 1)); }
    if (cad) cad.position.lerp(_pp.copy(P.pos[i]).lerp(P.pos[i + 1], u), k * quieto);
  };
  // EL GOLPE ENTERO, EN EL CUERPO NUEVO. El autor, 3 dic 2026: «que en el juego veamos todos los golpeos completos, más rápido o
  // más despacio, pero completos. Todo cómo se arma el brazo, cómo se golpea, cómo vuelve a su ser». Antes el golpe eran tres
  // piezas sueltas —la postura de armado, la bajada y el clip desde el impacto—, a veces de golpes distintos (armaba y bajaba
  // como una sotamano y pegaba con el clip del bote pronto), y en el instante de pegar el clip entraba fundiéndose con la
  // espera: en la imagen del golpe se le veía recto y con los brazos caídos (medido el 3 dic). Ahora cada golpe es un solo
  // clip entero (pelotaMoves.js, «…Full»: de la espera al armado, el impacto, el seguimiento y la vuelta a la espera), puesto
  // encima de lo que hagan las piernas como el armado de siempre, y recorrido a la velocidad que haga falta: arma (y espera
  // armado) mientras llega la pelota, baja para llegar al impacto justo cuando la toca, y sigue entero hasta la espera.
  //  · st.ge.prep: el golpe que prepara (match.js, armaPara); st.tc: cuánto falta para tocarla; st.swing ≥ 0: ha pegado o
  //    ha fallado; st.golpe: el que ha dado; st.contacto: dónde la ha tocado
  const GE = char.golpes, pistasGE = {}, _gq = new THREE.Quaternion(), _gv = new THREE.Vector3();
  let ge = null, geFuera = null, quietoS = null, velS = null, kAlcance = null, swingAnt = -1, sinCabFallo = false;
  // (LA MANO DEL GOLPE, A LA PELOTA. El autor, 8 dic 2026, noche: «que la pelota salga de la mano justo en el golpeo, que no haya
  // diferencia». Medido en un partido —34 golpes, 100 s—: la derecha y el saque salían bien, con la palma a 5-20 cm del sitio del
  // golpe; la sotamano, la cortada y las dejadas, a 50-150 cm. Esos golpes tienen la mano a unos 35 cm de su lado y 50-65 por
  // delante de los pies, y el juego coloca al pelotari con la pelota a 30 cm de su lado y solo 25 por delante —y a veces le pega
  // antes de llegar, hasta a 1,25 m—; la mano solo se lleva a la pelota si está a menos de 45 cm, para que el brazo no salte.
  // Ahora, mientras baja el golpe —el último tercio de segundo antes de tocarla—, el cuerpo entero se desplaza lo que falta
  // para que la mano de ese golpe llegue al sitio donde la va a tocar —el que calcula el juego, st.cpW—, hasta 70 cm;
  // después del golpe vuelve a su sitio en unas décimas. SIN=__sinAjusteGolpe, como antes)
  const AJUSTE = { max: 0.7, desde: 0.38, hasta: 0.03, vuelve: 0.16 }, ajV = new THREE.Vector3(), ajD = new THREE.Vector3(), ajP = new THREE.Vector3();
  let ajusteHecho = false;
  const ajustaGolpe = (st, dt) => {
    if (!globalThis.__conAjusteGolpe || !cad) return;   // (8 dic, noche: quitado —el cuerpo se arrastraba hacia la pelota y los pies resbalaban—; __conAjusteGolpe lo vuelve a poner)
    const G = ge && GE?.[ge.n];
    if (G?.mano && ge.n !== 'SaqueG' && (ge.fase === 'arma' || ge.fase === 'baja') && st.tc != null && st.cpW && !st.estirada) {
      ajusteHecho = false;
      char.root.updateMatrixWorld(true);
      ajD.copy(st.cpW).sub(char.root.localToWorld(ajP.fromArray(G.mano))); ajD.y = 0;
      const l = ajD.length(); if (l > AJUSTE.max) ajD.multiplyScalar(AJUSTE.max / l);
      const u = Math.min(1, Math.max(0, (AJUSTE.desde - st.tc) / (AJUSTE.desde - AJUSTE.hasta))), w = u * u * (3 - 2 * u) * Math.min(1, ge.k * 1.5);
      ajV.lerp(ajD.multiplyScalar(w), 1 - Math.exp(-dt / 0.04));
    } else if (ge && ge.hecho && !ajusteHecho && st.contacto && G?.mano) { ajusteHecho = true; }   // (en el golpe, se queda donde estaba)
    else ajV.multiplyScalar(Math.exp(-dt / AJUSTE.vuelve));
    char._ajuste = { v: +ajV.length().toFixed(3), d: +ajD.length().toFixed(3), tc: st.tc ?? null, cp: !!st.cpW, f: ge?.fase || null, m: !!(ge && GE?.[ge.n]?.mano) };   // (para las pruebas)
    if (ajV.lengthSq() < 1e-6) { ajV.set(0, 0, 0); return; }
    // (el cuerpo entero, desde la cadera: su sitio en el mundo más el desplazamiento, vuelto a los ejes de su padre)
    cad.getWorldPosition(ajP).add(ajV); cad.parent.worldToLocal(ajP); cad.position.copy(ajP);
  };   // (el golpe que hace y, si empieza otro antes de acabar este, el de antes, que se va; y lo quieto que está, suavizado)
  const pistas = (n) => {
    if (pistasGE[n] !== undefined) return pistasGE[n];
    const G = GE?.[n], a = G && char.actions[G.full]; if (!a) return (pistasGE[n] = null);
    const clip = a.getClip(), L = [], ladoP = /L$/.test(n) || /^Gancho/.test(n) ? 'Left' : 'Right';   // (el brazo que pega, 2; el otro, 1: ponGE)
    for (const tr of clip.tracks) {
      const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(tr.name), b = B[nodeName]; if (!b) continue;
      if (propertyName === 'quaternion') L.push([b, tr.createInterpolant(), ABAJO.test(b.name), /Hips$/.test(b.name), false, /(Shoulder|Arm|Hand)/.test(b.name) ? (b.name.includes(ladoP) ? 2 : 1) : 0]);
      else if (propertyName === 'position' && /Hips$/.test(b.name)) L.push([b, tr.createInterpolant(), true, true, true]);
    }
    return (pistasGE[n] = { G, L, dur: clip.duration });
  };
  // (la postura del golpe en un instante, encima de lo que haya: el tronco y los brazos enteros; las piernas, solo parado —
  // corriendo siguen su zancada—, y la cadera gira aunque corra, de ella sale la fuerza)
  // (LA CADERA, CORRIENDO, SOLO GIRA HACIA EL FRONTIS. Medido en partido —tools/pelotari-calidad-partido.mjs, 7 dic 2026—: rematando
  // un golpe a 5 m/s, la cadera tomaba el 60 % del giro del golpe entero, inclinación incluida, con las piernas de la carrera
  // colgando de ella; al inclinarse, las piernas de correr se levantaban o se hundían —el pie más bajo, de −11 a +27 cm en unas
  // imágenes— y el cuerpo daba tumbos. Ahora, del giro de la cadera del golpe, el de alrededor de la vertical —el que lleva la
  // fuerza hacia el frontis— entra igual; lo que inclina, como las piernas: solo cuando se planta)
  const _gd = new THREE.Quaternion(), _gt = new THREE.Quaternion(), _gs = new THREE.Quaternion(), _gI = new THREE.Quaternion(), _gu = new THREE.Vector3(), _gw = new THREE.Quaternion();
  // (kb: cuánto del golpe toman los brazos —hombro, brazo, antebrazo, mano y dedos—; 1, todo. kt: el peso del tronco, la cadera y las piernas, cuando va
  // más despacio que el de los brazos: avanzaGE)
  const ponGE = (P, t, kB, quieto, kb = 1, kt = kB) => {
    const tt = Math.min(P.dur, Math.max(0, t));
    for (const [b, it, abajo, cadera, pos, brazo] of P.L) {
      // (EL BRAZO QUE PEGA, YA; EL OTRO, CON EL CUERPO —23 dic 2026—: cuando el golpe entra deprisa —al tocar la pelota, o armando con la otra mano; kt—, el
      // brazo que deja de pegar iba a su postura de brazo libre igual de deprisa que el que pega a la suya: medido provocándolo, esa mano a 33-42 m/s
      // respecto a la cadera —tools/prueba-ritmo.mjs, R5: 32—. Sin kt, kt es kB y todo va como siempre. SIN=__brazoLibreYa, como antes)
      const v = it.evaluate(tt), k = (brazo === 2 || (brazo && globalThis.__brazoLibreYa)) && !pos ? kB : kt;
      if (pos) b.position.lerp(_gv.fromArray(v), k * quieto);
      else if (cadera && quieto < 0.999) {
        _gq.fromArray(v); _gd.copy(b.quaternion).invert().multiply(_gq); if (_gd.w < 0) _gd.set(-_gd.x, -_gd.y, -_gd.z, -_gd.w);
        // (el giro, alrededor de la vertical de verdad —en los ejes de la cadera—, no del eje de la cadera: corriendo, la cadera va
        // echada hacia delante y girarla sobre su eje inclinado bajaba una pierna; medido en partido, saliendo del golpe a 3-4 m/s,
        // el pie se metía 10 cm en el suelo y el cuerpo daba un salto de 9 cm por imagen² al corregirlo. Girando sobre la vertical,
        // los pies quedan a la misma altura)
        _gu.set(0, 1, 0).applyQuaternion(b.parent.getWorldQuaternion(_gw).invert()).applyQuaternion(_gw.copy(b.quaternion).invert());
        const pr = _gd.x * _gu.x + _gd.y * _gu.y + _gd.z * _gu.z; _gt.set(_gu.x * pr, _gu.y * pr, _gu.z * pr, _gd.w);
        if (_gt.lengthSq() < 1e-10) _gt.identity(); else _gt.normalize();
        _gs.copy(_gd).multiply(_gw.copy(_gt).invert());
        // (cada parte, de nada a entera, en otro cuaternión: con slerpQuaternions(_gI, _gt, …) sobre el propio _gt, three.js copia
        // primero el de partida encima y salía siempre nada —la cadera del golpe no entraba hasta plantarse del todo, y entonces de
        // golpe: en el saque, el tronco caía 25° en dos imágenes; medido en partido, 8 dic 2026, mediodía: «El saque no está bien»)
        const vieja = globalThis.__caderaVieja ? 0 : 1;   // (SIN=__caderaVieja: como antes, para comparar)
        _gw.identity().slerp(_gt, vieja * k * Math.max(quieto, 0.6)); _gt.copy(_gw); _gw.identity().slerp(_gs, vieja * k * quieto); _gs.copy(_gw);
        b.quaternion.multiply(_gs).multiply(_gt);
      }
      else b.quaternion.slerp(_gq.fromArray(v), k * (cadera ? Math.max(quieto, 0.6) : abajo ? quieto : brazo ? kb : 1));
    }
  };
  // (avanza un golpe: arma, espera armado, baja, pega o falla, sigue y vuelve; devuelve false cuando ya ha acabado)
  // (EL RITMO DE LOS GOLPES, EL DE UN PARTIDO DE VERDAD. El autor, 8 dic 2026, noche: «los golpeos tienen que verse con el mismo
  // ritmo y velocidad que los de un partido de pelota normal». Para llegar a la pelota, el armado iba de 0,7 a 3 veces su
  // velocidad y la bajada de la mitad a tres veces: un brazo a cámara rápida o lenta. Ahora cada golpe va casi a la suya —el
  // armado, de 0,85 a 1,3; la bajada, de 0,85 a 1,25— y lo que se ajusta es cuándo empieza, no lo deprisa que va)
  const RITMO = { arma: [0.85, 1.3], baja: [0.85, 1.25] };
  // (lo más despacio que arma cuando le sobra tiempo —20 dic 2026—: el armado entero en unas seis décimas como mucho, y nunca a menos del
  // 30 % de su ritmo; así el brazo va atrás sin prisa mientras llega la pelota, como un pelotari de verdad, en vez de esperar plantado
  // e inmóvil y armar de golpe. tramo: lo que dura el armado en el clip, en segundos)
  const armaLento = (tramo) => Math.min(RITMO.arma[0], Math.max(0.3, tramo / 0.6));
  const ESPERA_TC = 0.4;   // (con el gesto ya en su impacto y la pelota a menos de esto, en s, el brazo la espera: avanzaGE, «baja»)
  const ALCANZA = 0.1;   // (lo que tarda, como mucho, el brazo que iba tarde en llegar al impacto después de tocar la pelota, en s: a unas tres veces su ritmo)
  const SUELTA_BOLA = 0.05;   // (al botar la pelota, cuánto tarda la mano en soltarla, en s; match.js, SUELTA)
  const PASADA = 0.03, ADELANTO = 0, PRE_MANO = 0.25;   // (desde cuándo, antes de tocarla, va la mano hacia la pelota, en s)
  // (dónde va a tener este golpe la muñeca y el hombro en su impacto, con el cuerpo donde está ahora: se pone el golpe en ese instante, se mira y se
  // deja todo como estaba)
  const guardaImp = [];
  const _arriba = new THREE.Vector3(0, 1, 0);
  let _pw2 = null;
  const enImpacto = (g, P, quieto) => {
    const s = manoDe(g.n) === 'L' || /^Gancho/.test(g.n) ? 'Left' : 'Right', a = B['mixamorig' + s + 'Arm'], h = B['mixamorig' + s + 'Hand']; if (!a || !h) return null;
    P.L.forEach(([b, , , , pos], i) => { const z = guardaImp[i] ||= { q: new THREE.Quaternion(), p: new THREE.Vector3() }; if (pos) z.p.copy(b.position); else z.q.copy(b.quaternion); });
    ponGE(P, P.G.imp, 1, quieto); const I = g.enImp || { h: new THREE.Vector3(), s: new THREE.Vector3() }; h.getWorldPosition(I.h); a.getWorldPosition(I.s); { const pL = B.mixamorigLeftFoot, pR = B.mixamorigRightFoot; if (pL && pR) { I.f ||= [new THREE.Vector3(), new THREE.Vector3()]; I.fq ||= [new THREE.Quaternion(), new THREE.Quaternion()]; pL.getWorldPosition(I.f[0]); pR.getWorldPosition(I.f[1]); pL.getWorldQuaternion(I.fq[0]); pR.getWorldQuaternion(I.fq[1]); } }   // (y dónde pisa: _anclaPies)
    I.c = cad ? cad.getWorldPosition(_pw).y - char.root.getWorldPosition(_pw2 ||= new THREE.Vector3()).y : 0.95;
    { const nk = B.mixamorigNeck; I.t = cad && nk ? nk.getWorldPosition(_pw).sub(cad.getWorldPosition(_pw2)).angleTo(_arriba) : 0.6; }   // (lo que ya va inclinada la espalda en ese gesto: bajaAPor, BAJO.tope)
    P.L.forEach(([b, , , , pos], i) => { const z = guardaImp[i]; if (pos) b.position.copy(z.p); else b.quaternion.copy(z.q); });
    I.sx = 0; I.sz = 0;   // (lo que el cuerpo se aparta en los golpes de abajo con la pelota al pecho: haceSitio)
    return I;
  };
  // (hacerse sitio: el cuerpo se aparta de la pelota que le llega demasiado cerca del hombro; golpeMano)
  const SITIO = { re: globalThis.__derechaVieja ? /^Gancho/ : DE_ARRIBA, max: 0.26, arrima: 0.14, largo: 0.985, entra: 0.06, sale: 0.22, wEntra: 22, wSale: 8, codo: 140 }, _stT = new THREE.Vector3(), _stU = new THREE.Vector3(), _stA = new THREE.Vector3(), _stP = new THREE.Vector3(), _stQ = new THREE.Quaternion(), _stS = new THREE.Vector3(), _stD = new THREE.Vector3(), _stB = new THREE.Vector3();
  const haceSitio = (dt, Q) => {
    const ST = char._sitio ||= { v: new THREE.Vector3(), obj: new THREE.Vector3() }, hip = B.mixamorigHips; if (!hip?.parent) return;
    if (Q) {
      // (cuánto: lo que le falta al hombro, en horizontal, para quedar de la pelota a lo que mide el brazo en su golpe)
      const R = Q.I.h.distanceTo(Q.I.s) * 0.97, v = _stU.copy(Q.I.s).sub(Q.T), vy = v.y; v.y = 0;
      // (con la pelota en la vertical del hombro no hay «al lado contrario»: hacia atrás)
      const atras = _stA.set(0, 0, -1).applyQuaternion(char.root.getWorldQuaternion(_stQ)); atras.y = 0; v.addScaledVector(atras, 0.05);
      let h = v.length() || 1e-6, s = (R * R > vy * vy ? Math.min(SITIO.max, Math.max(0, Math.sqrt(R * R - vy * vy) - h)) : 0) * (Q.w ?? 1); const k = Math.min(1, Q.k * 1.7);
      // (Y SI NI AGACHADO ALCANZA, SE ARRIMA —27 dic 2026; bajaAPor, BAJO.tope—: en los golpes de abajo, con el hombro donde lo va a dejar bajaAPor —hombroBajo— y
      // la pelota donde va a estar cuando el partido acabe de arrimar la figura; lo justo para que el brazo llegue casi estirado —SITIO.largo—, hasta SITIO.arrima.
      // El mismo camino que el apartarse, en el otro sentido. SIN=__sinArrima)
      if (!globalThis.__sinArrima && Q.largo > 0 && Q.abajo && !(s > 0)) { const S = hombroBajo(_stS.copy(Q.I.s)), T = _stD.copy(Q.T);
        if (Q.tc != null) { const f = 1 - (1 + 14 * Q.tc) * Math.exp(-14 * Q.tc), dx = Q.T.x - Q.I.h.x, dz = Q.T.z - Q.I.h.z, l = Math.hypot(dx, dz), m = l > 1e-4 ? f * Math.min(1, 0.9 / l) : 0; T.x -= dx * m; T.z -= dz * m; }
        const u = _stB.copy(S).sub(T), uy = u.y; u.y = 0; const hu = u.length(), Rm = Q.largo * SITIO.largo, d = Rm * Rm > uy * uy ? Math.sqrt(Rm * Rm - uy * uy) - hu : -hu;
        if (d < -0.004 && hu > 1e-4) { v.copy(u); h = hu; s = Math.max(-SITIO.arrima, d); } }
      v.multiplyScalar(s / h);
      // (Y SU GOLPE, EN EL IMPACTO, CON EL CUERPO APARTADO LO QUE DE VERDAD VA A ESTARLO AL TOCARLA —26 dic 2026—. Se le sumaba el sitio entero, pero la cadera va a él
      // con su muelle y, si la pelota llega antes, se queda a medias —13 cm de 23, medido con la pelota a la altura del pecho—: la mano apuntaba contando con el
      // camino entero y se pasaba de la pelota lo que faltaba. Ahora, lo que el muelle habrá recorrido en lo que queda hasta tocarla: su misma cuenta, de una vez.
      // Solo en los golpes de abajo —Q.abajo—: el gancho, la volea y los altos, como estaban. __sitioEntero: como antes)
      const pv = _stP.copy(v); if (Q.abajo && Q.tc != null && Q.tc >= 0 && !globalThis.__sitioEntero && !globalThis.__sitioViejo) { const w = SITIO.wEntra, V = ST.vel, e = Math.exp(-w * Q.tc);
        for (const c of ['x', 'y', 'z']) { const d = ST.v[c] - v[c]; pv[c] = v[c] + (d + ((V ? V[c] : 0) + w * d) * Q.tc) * e; } }
      Q.I.h.add(pv); Q.I.s.add(pv);   // (lo que le falte a la mano se mide desde ahí)
      if (Q.abajo) { Q.I.sx = pv.x; Q.I.sz = pv.z; }   // (para bajaAPor y los pies: el partido arrima la figura hasta que la mano de su golpe —sin apartar— cae en la pelota)
      ST.obj.copy(v).multiplyScalar(k * k * (3 - 2 * k));
    } else ST.obj.set(0, 0, 0);
    // (Y LA CADERA SE APARTA CON INERCIA —23 dic 2026; «arregla el tirón del golpe que cambia de brazo»—. Iba hacia su sitio con un retardo simple de seis
    // centésimas: si el gancho entraba ya cerca de la pelota —otro golpe que pasa a ser gancho al armar o al tocarla—, la cadera arrancaba de golpe a más de
    // 4 m/s; medido en partido, tools/prueba-ritmo.mjs R9, 330-366 m/s² de una centésima y media a la siguiente. Ahora, como un muelle amortiguado: arranca
    // desde parada y frena al llegar; llega en algo menos de dos décimas y vuelve en media. SIN=__sitioViejo, como antes)
    if (globalThis.__sitioViejo) ST.v.lerp(ST.obj, dt > 0 ? 1 - Math.exp(-dt / (Q ? SITIO.entra : SITIO.sale)) : 0);
    else if (dt > 0) { const w = Q ? SITIO.wEntra : SITIO.wSale, V = ST.vel ||= new THREE.Vector3(), fq = 1 + 2 * dt * w, hoo = dt * w * w, hhoo = dt * hoo, di = 1 / (fq + hhoo);
      for (const e of ['x', 'y', 'z']) { const x = ST.v[e], v = V[e], xt = ST.obj[e]; ST.v[e] = (fq * x + dt * v + hhoo * xt) * di; V[e] = (v + hoo * (xt - x)) * di; } }
    if (ST.v.lengthSq() < 1e-8 && (!ST.vel || ST.vel.lengthSq() < 1e-6)) { ST.v.set(0, 0, 0); ST.vel?.set(0, 0, 0); return; }
    hip.parent.updateWorldMatrix(true, false); _stA.copy(hip.position); hip.parent.localToWorld(_stA).add(ST.v); hip.parent.worldToLocal(_stA); hip.position.copy(_stA); hip.updateMatrixWorld(true);
  };
  // (BAJAR A POR LA PELOTA —23 dic 2026; el autor: «es como si a veces golpeara contra el suelo»—. Medido en partido: en la sotamano y en la cortada con la
  // pelota a menos de medio metro del suelo, la palma se quedaba a 20-60 cm de ella: el hombro seguía a 105 cm, el brazo mide 54 y la espalda apenas se
  // inclinaba 15-20°; y las piernas se agachaban después de haber llevado ya la mano. Un pelotari dobla las rodillas y la espalda y baja el hombro. Ahora se
  // mira dónde va a tener el hombro este golpe en su impacto —enImp— y cuánto le falta al brazo para llegar a la pelota, y lo ponen a la vez las piernas
  // —la cadera baja y cada pie se queda donde pisa— y la espalda —se inclina hacia ella—, desde 0,45 s antes; y la mano va después, desde ahí. Vuelve
  // poco a poco al acabar. SIN=__bajaViejo, como antes)
  // (A LA PELOTA BAJA A LA CARRERA, EL TRONCO NO SE TUMBA —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P26—. Medido en partido: de los
  // bajos dados corriendo, entre uno de cada diez y uno de cada cinco se daban con la espalda a 76-84° de la vertical, casi tumbado: la cadera no bajaba de
  // BAJO.min —62 cm, puesto por la rodilla del saque— y todo lo que faltaba lo ponía la espalda, hasta 46° más de los que ya lleva el gesto. Un pelotari
  // dobla más las rodillas. Cuatro cosas, que van juntas —probadas una a una, cada una sola empeoraba otra medida—:
  //  · la espalda, hasta BAJO.tope —70° de la vertical— contando lo de su gesto (enImpacto, I.t). SIN=__sinTope;
  //  · la cadera, en los golpes, hasta BAJO.minGolpe —54 cm—; el saque, como estaba. SIN=__cadVieja;
  //  · se cuenta con lo que el cuerpo se asienta después en el suelo —_pisaSuelo: corriendo y agachado, hasta 12 cm—; sin contarlo se agachaba de más y el
  //    codo se encogía (uno de cada cinco, a menos de 130°). Solo con las piernas de la carrera: plantado no hay asiento que contar. SIN=__sinPisaCuenta;
  //  · y si ni así alcanza el brazo, la cadera se arrima a la pelota hasta un palmo —haceSitio, en el otro sentido—. SIN=__sinArrima.
  // Con las cuatro: ningún bajo a la carrera a más de 75° (de 107), el codo encogido en 1 de 19-29 y la palma, igual de cerca)
  // (el hombro —o cualquier punto del tronco— donde lo deja bajaAPor con su cuenta de la imagen anterior: para arrimarse, haceSitio)
  const _hbP = new THREE.Vector3();
  const hombroBajo = (p) => { const A = char._abajo, e0 = B.mixamorigSpine; if (!A || !A.visto || !e0 || globalThis.__bajaViejo) return p; const P = e0.getWorldPosition(_hbP), u = A.u;
    p.sub(P).applyAxisAngle(A.eje, u < 0 ? BAJO.endereza * u : Math.min(BAJO.tronco * u, A.gMax ?? 9)).add(P); p.y -= (u < 0 ? (A.cadS || 0) * u : (A.cad || 0) * u) + (A.pisa || 0); return p; };
  const _bjS = new THREE.Vector3(), BAJO = { min: BAJA.min, minGolpe: BAJA.minGolpe, max: 0.9, sube: 0.24, endereza: 0.5, cad: BAJA.cad, tronco: 0.8, tope: 1.22, desde: 0.45, wEntra: 25, wSale: 7 }, _bjP = new THREE.Vector3(), _bjA = new THREE.Vector3(), _bjB = new THREE.Vector3(), _bjC = new THREE.Vector3(), _bjQ = new THREE.Quaternion(), _bjR = new THREE.Quaternion(), _bjN = new THREE.Quaternion();
  // (Y EL SAQUE, IGUAL —23 dic 2026—: la mano pasaba por donde estaba la pelota cinco centésimas antes de tocarla y, en el contacto, ya iba 34 cm por encima y
  // 24 de lado; la pelota subía a ella. Siempre lo mismo, en cada tanto. SIN=__saqueManoViejo, como antes)
  const SAQUE_VIEJO = () => !!(globalThis.__saqueManoViejo || globalThis.__bajaViejo);
  const bajaAPor = (dt, Q) => {
    const ST = char._abajo ||= { h: 0, a: 0, vh: 0, va: 0, u: 0, eje: new THREE.Vector3(1, 0, 0) }, hip = B.mixamorigHips, esp = [B.mixamorigSpine, B.mixamorigSpine1, B.mixamorigSpine2].filter(Boolean), cue = B.mixamorigNeck; if (!hip?.parent || !esp.length || !cue) return;
    let oh = 0, oa = 0;
    if (Q) {
      const P = esp[0].getWorldPosition(_bjP), R = Q.largo * 0.96;
      // (Y CONTANDO CON LO QUE EL CUERPO SE VA A ARRIMAR —23 dic 2026—: match.js lo lleva, con un muelle, a donde la mano del golpe cae en la pelota. Sin contarlo, la
      // veía más lejos de lo que iba a estar y se agachaba de más: el brazo, sin sitio, acababa con el codo a 90-110°. Lo que aún le queda por andar, sumado al
      // hombro y a la cintura; lo de lado y de fondo, la altura es cosa de las piernas)
      if (!globalThis.__sinArrimo && Q.tc != null) { const f = 1 - (1 + 14 * Q.tc) * Math.exp(-14 * Q.tc), dx = Q.T.x - Q.I.h.x + (Q.I.sx || 0), dz = Q.T.z - Q.I.h.z + (Q.I.sz || 0), l = Math.hypot(dx, dz), m = l > 1e-4 ? f * Math.min(1, 0.9 / l) : 0; _bjS.set(dx * m, 0, dz * m); } else _bjS.set(0, 0, 0);
      Q.T.sub(_bjS);   // (visto desde el cuerpo de ahora: la pelota, más cerca)
      // (hacia dónde se inclina: la espalda gira de modo que ese hombro vaya hacia la pelota —no la espalda entera hacia ella: con la pelota delante de un pie
      // y pegando con la otra mano, bajaba el hombro contrario—; y nunca hacia atrás, de lado como mucho)
      _bjA.crossVectors(_bjB.copy(Q.I.s).sub(P), _bjC.copy(Q.T).sub(P)); _bjA.y = 0;
      if (_bjA.lengthSq() > 1e-6) { _bjA.normalize(); char.root.getWorldQuaternion(_bjQ); _bjB.set(0, 0, 1).applyQuaternion(_bjQ).setY(0).normalize(); const af = -_bjA.x * _bjB.z + _bjA.z * _bjB.x; if (af > 0) { _bjA.x += af * _bjB.z; _bjA.z -= af * _bjB.x; if (_bjA.lengthSq() > 1e-6) _bjA.normalize(); }
        if (_bjA.lengthSq() > 0.5) { if (ST.u < 0.02 && ST.a < 0.02) ST.eje.copy(_bjA); else ST.eje.lerp(_bjA, 1 - Math.exp(-Math.max(0, dt) / 0.06)).normalize(); } }
      // (cuánto, de 0 a 1: lo justo para que el hombro quede a lo que mide el brazo; si ni así llega, lo que más lo acerque)
      // (la cadera, nunca por debajo de BAJO.min: con el paso largo del saque, la rodilla de atrás se posaba en el suelo. Lo que no baje ella, la espalda)
      const cadE = ST.cad = Math.max(0, Math.min(Q.cad ?? BAJO.cad, (Q.I.c ?? 0.95) - (Q.min ?? BAJO.min)));
      // (Y SI LE QUEDA CERCA, SE LEVANTA —23 dic 2026—: a una pelota a la altura de la cadera con el golpe de la rodilla, el cuerpo se quedaba agachado y el
      // brazo, sin sitio, se encogía: el codo a 90-110° en uno de cada cuatro golpes. u negativa: la cadera sube —lo que den las piernas— y la espalda se
      // endereza, hasta que el brazo cabe largo. SIN=__sinLevanta)
      const cadS = ST.cadS = Math.max(0, Math.min(BAJO.sube, BAJO.max - (Q.I.c ?? 0.95))), gMax = ST.gMax = globalThis.__sinTope ? 9 : Math.max(0.12, BAJO.tope - (Q.I.t ?? 0.6)), giraE = (u) => u < 0 ? BAJO.endereza * u : Math.min(BAJO.tronco * u, gMax), bajaE = (u) => u < 0 ? cadS * u : cadE * u;
      const pisa = ST.pisa = globalThis.__sinPisaCuenta ? 0 : Math.max(-0.1, Math.min(0.3, char._pisaF?.d || 0)) * (1 - Math.min(1, Math.max(0, char._ge?.piernas || 0)));   // (lo que el cuerpo se asienta después en el suelo, con las piernas de la carrera)
      const queda = (u) => { _bjB.copy(Q.I.s).sub(P).applyAxisAngle(ST.eje, giraE(u)).add(P); _bjB.y -= bajaE(u) + pisa; return _bjB.distanceTo(Q.T); };
      let u = 0; if (Q.I.s.y - Q.T.y > 0.3 && queda(0) > R) { let m = queda(0); for (let i = 1; i <= 16; i++) { const d = queda(i / 16); if (d < m) { m = d; u = i / 16; } if (d <= R) { let a = (i - 1) / 16, b = i / 16; for (let q = 0; q < 6; q++) { const c = (a + b) / 2; if (queda(c) <= R) b = c; else a = c; } u = b; break; } } }
      else if (!globalThis.__sinLevanta && Q.I.s.y - Q.T.y > 0.15 && queda(0) < R * 0.985) { const R1 = R * 0.985; let m = queda(0); for (let i = 1; i <= 16; i++) { const d = queda(-i / 16); if (d > m) { m = d; u = -i / 16; } if (d >= R1) { let a = (i - 1) / 16, b = i / 16; for (let q = 0; q < 6; q++) { const c = (a + b) / 2; if (queda(-c) >= R1) b = c; else a = c; } u = -b; break; } } }
      ST.u += (u - ST.u) * (ST.visto ? 1 - Math.exp(-Math.max(0, dt) / 0.05) : 1); ST.visto = true;
      // (y su golpe, en el impacto, ya con el cuerpo ahí: lo que le falte a la mano se mide desde ese hombro)
      for (const p of [Q.I.h, Q.I.s]) { p.sub(P).applyAxisAngle(ST.eje, giraE(ST.u)).add(P); p.y -= bajaE(ST.u) + pisa; }
      const k = Math.min(1, Q.k * 1.9), w = k * k * (3 - 2 * k); oh = bajaE(ST.u) * w; oa = giraE(ST.u) * w;
    } else { ST.visto = false; ST.u = 0; }
    if (dt > 0) { const w = Q ? BAJO.wEntra : BAJO.wSale, fq = 1 + 2 * dt * w, hoo = dt * w * w, hhoo = dt * hoo, di = 1 / (fq + hhoo);
      for (const [x, v, o] of [['h', 'vh', oh], ['a', 'va', oa]]) { const p = ST[x], q = ST[v]; ST[x] = (fq * p + dt * q + hhoo * o) * di; ST[v] = (q + hoo * (o - p)) * di; } }
    char._bajo = ST.h; char._bajoK = Math.max(0, ST.h / BAJO.cad, ST.a / BAJO.tronco); if (Math.abs(ST.h) < 0.002 && Math.abs(ST.a) < 0.004) return;
    // (las piernas: la cadera baja y el pie que pisa, donde estaba; el que va en el aire baja con ella, más cuanto más alto va —28 dic 2026: con el talón arriba, corriendo,
    // el pie pasaba pegado a la cadera y la rodilla daba la vuelta; bajaCorre.js, devuelvePie. SIN=__pieArriba: como estaba—)
    if (Math.abs(ST.h) > 0.002) { char.root.updateMatrixWorld(true); hip.getWorldPosition(_bjA).y -= ST.h; hip.position.copy(hip.parent.worldToLocal(_bjA)); char.root.updateMatrixWorld(true);
      const y0 = char.root.getWorldPosition(_bjB).y; for (const k of [0, 1]) { const B = char._piernasB?.[k], hy = B && !globalThis.__pieArriba ? B.A.getWorldPosition(_bjA).y + ST.h - y0 : 0; char._muevePie(k, B && hy ? devuelvePie(ST.h, B.H.getWorldPosition(_bjA).y + ST.h - y0, hy) : ST.h); } }
    // (la espalda, desde la cintura hacia la pelota, repartida; la cabeza se queda mirando adonde miraba)
    if (Math.abs(ST.a) > 0.004) { cue.getWorldQuaternion(_bjN); for (const b of esp) { b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_bjR).invert(); _bjB.copy(ST.eje).applyQuaternion(_bjR); b.quaternion.premultiply(_bjQ.setFromAxisAngle(_bjB, ST.a / esp.length)); b.updateMatrixWorld(true); }
      cue.parent.getWorldQuaternion(_bjR).invert(); cue.quaternion.slerp(_bjQ.copy(_bjR).multiply(_bjN), 0.8); cue.updateMatrixWorld(true); }
  };
  const manoDe = (n) => /L$/.test(n || '') ? 'L' : 'R';   // (la mano de un golpe: los de la izquierda acaban en L)
  // (EL QUE SE VA, YA EN ESTA IMAGEN. Al cambiar de golpe armando o bajando, el de antes se apartaba a geFuera después de su turno —golpeEntero
  // lo pinta antes que el nuevo—, y en esa imagen no se pintaba ninguno de los dos: el cuerpo volvía de golpe a andar y a la siguiente
  // otra vez al golpe. Medido en partido, 9 dic 2026, con la sotamano de derecha a la de izquierda: la cadera subía 8 cm y bajaba 11 en
  // dos imágenes —19 cm/img²—. Ahora el que se va se pinta en la misma imagen del cambio, antes que el nuevo, como en las siguientes)
  const yaFuera = (st, dt, quieto) => { if (geFuera && !avanzaGE(geFuera, st, dt, null, quieto, true)) geFuera = null; };
  // (de un toque, sin armar: la volea y el gancho, de pie, entran ya a medias en la imagen del contacto —la mano, arriba, en la pelota—; los de
  // abajo, desde cero, que la cadera no baje de golpe)
  const kToque = (n) => /^(Volea|Gancho)/.test(n) ? 0.45 : 0;
  const deGancho = (a, b) => /^Gancho/.test(a) !== /^Gancho/.test(b);
  // (y la cortada y la dejada, lo mismo que el gancho —23 dic 2026—: las pide tu botón, no la pelota. Con otro golpe a medio armar y de la otra mano, no
  // cambiaba, y en el contacto entraba la cortada sin armar, con la mano a un metro de la pelota. Si aún hay tiempo: a menos de 16 centésimas, ya no)
  const dePedido = (a, b, tc) => deGancho(a, b) || (!globalThis.__bajaViejo && (tc == null || tc > 0.16) && /^(Cortada|Dejada)/.exec(a)?.[1] !== /^(Cortada|Dejada)/.exec(b)?.[1]);
  const avanzaGE = (g, st, dt, prep, quieto, fuera) => {
    let G = GE[g.n]; const P = pistas(g.n); if (!P) return false;
    if (!fuera && (g.fase === 'arma' || g.fase === 'baja')) {
      // (ya no le toca —la pelota es de otro, se acabó el tanto—: si apenas había empezado, se deshace; si no, el brazo pasa igual)
      // (ARMANDO, SIEMPRE SE DESHACE —25 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P13—. Con el armado a más de la mitad, el golpe salía
      // entero al aire. Medido en partido: 2-3 de cada 100 golpes eran así —la máquina iba a cogerla de aire, ve que no llega y la deja botar; o corre hacia atrás
      // a por un globo—, con la pelota a 3-7 m, y luego volvía a armar para el golpe de verdad. Quien está armando y ve que la pelota no viene, baja el brazo. Al
      // aire solo sale el que ya bajaba —llegó y no pegó— y el que pides tú con el botón sin pelota —golpeEntero—. SIN=__aireArmando)
      if (!prep && g.alcanza == null) g.fase = (g.fase === 'arma' && !globalThis.__aireArmando) || g.t < G.arma * 0.6 ? 'deshace' : 'pasa';   // (ya la ha tocado y el brazo alcanza: sigue alcanzando)
      // (otro golpe mientras arma —se ve que la pelota llega de otra manera—: el mismo punto de su armado)
      // (otro golpe mientras arma o baja —se ve que la pelota llega de otra manera—: el de ahora se va y el nuevo entra en el
      // mismo punto de su armado, fundiéndose, sin saltos de una postura a otra)
      // (y solo si el otro golpe se mantiene una décima y media: con la pelota justo entre las dos manos, el partido pedía uno y
      // otro —sotamano de derecha y de izquierda— en imágenes seguidas, y el pelotari empezaba a armar cada vez el contrario, con
      // las piernas y la cadera dando tumbos. Medido en partido, tools/pelotari-calidad-partido.mjs, 7 dic 2026)
      // (Y DE UNA MANO A LA OTRA, SOLO AL PRINCIPIO Y SI SE PIDE DE VERDAD. El autor, 9 dic 2026: «revisa los golpes, que hacen movimientos
      // raros». Con la pelota llegándole por el medio del cuerpo, el partido pedía la izquierda y la derecha casi imagen a imagen —medido:
      // sotamano, izquierda y derecha en algo más de un segundo— y a media armada se pasaba de un brazo al otro, con los dos abiertos en
      // cruz. Ahora, cambiar de mano, solo en la primera mitad del armado y si se pide 0,4 s seguidos; bajando el brazo, nunca: el golpe
      // preparado es el que sale —match.js, swingAnim—. De la misma mano, cambiar de altura, como antes)
      // (EL GANCHO, EN CUANTO LO PIDES. 22 dic 2026; el autor: «seguir afinando… el gancho de izquierda a derecha». Medido en partido: apuntando a la
      // derecha con la palanca, dos de cada tres ganchos se armaban como una volea de derecha —cambiar de mano pedía 0,4 s seguidos y solo al
      // principio— y en el contacto saltaba la izquierda, sin armar. Entrar o salir del gancho lo decide tu palanca, no la pelota: en siete
      // centésimas y durante todo el armado)
      else if (prep !== g.n && g.fase === 'arma' && GE[prep] && pistas(prep) && !geFuera && !(manoDe(prep) !== manoDe(g.n) && g.t > G.arma * 0.5 && !dePedido(prep, g.n, st.tc))) {
        if (g.otro !== prep) { g.otro = prep; g.otroT = 0; }
        // (y al pasar de una mano a otra, más despacio —un cuarto de segundo, los dos golpes fundiéndose—: medido, la cadera saltaba 19 cm/img²)
        // (Y AL PASAR DE UNA MANO A LA OTRA, EL BRAZO YA Y EL CUERPO EN UN CUARTO DE SEGUNDO —23 dic 2026; el autor: «arregla el tirón del golpe que cambia de
        // brazo»—. Cazado en partido, tools/prueba-ritmo.mjs, R9: la máquina tenía armado el gancho de izquierda y, una décima antes de tocarla, la jugada
        // pasó a ser una cortada —con la derecha—; el golpe nuevo entraba entero en siete centésimas, a mitad de bajada, y el pecho daba un latigazo de
        // 1.200 rad/s². Provocado a propósito, en cada cambio: de 1.130 a 1.270. Como el que entra al tocar la pelota —rapido, más abajo—: kt)
        if ((g.otroT += dt) >= (dePedido(prep, g.n, st.tc) ? 0.07 : manoDe(prep) !== manoDe(g.n) ? 0.4 : 0.15)) { const otraMano = manoDe(prep) !== manoDe(g.n), lento = otraMano && !deGancho(prep, g.n); geFuera = { ...g, fase: 'arma', lento }; g.t = Math.min(g.t, G.arma) / G.arma * GE[prep].arma; g.n = prep; g.k = 0; g.otro = null; g.lento = lento; if (otraMano && !globalThis.__sinCuerpoDespacio) { g.kt = 0; g.despacio = true; } yaFuera(st, dt, quieto); }
      }
      // (y bajando, también: si el partido ve que la pelota llega de otra manera —más baja: sotamano en vez de derecha—, el golpe
      // cambia en el mismo punto de su bajada, fundiéndose en unas centésimas, y no en el contacto, cuando ya no da tiempo. Medido
      // en partido, 8 dic 2026, noche: el pelotari bajaba una derecha y la pelota, a la altura de la rodilla, salía a un metro de
      // su mano. Si el otro se mantiene una décima —con menos, el partido lo pedía dos imágenes y volvía al de antes, y el cuerpo se
      // agachaba y se levantaba de golpe—, y entrando en un séptimo de segundo)
      // (y solo en la primera mitad de la bajada: medido en partido, la derecha pasaba a sotamano una imagen antes de tocar la pelota y el
      // brazo saltaba 56° de golpe y luego iba a remolque; más tarde, sale el que bajaba y la pelota sale igual de su palma —IMAN—)
      else if (prep !== g.n && g.fase === 'baja' && GE[prep] && pistas(prep) && !geFuera && !globalThis.__sinCambiaBajando && manoDe(prep) === manoDe(g.n) && g.t - G.arma < 0.5 * (G.imp - G.arma)) {
        if (g.otro !== prep) { g.otro = prep; g.otroT = 0; }
        if ((g.otroT += dt) >= 0.08) { const N = GE[prep], f = Math.min(1, Math.max(0, (g.t - G.arma) / Math.max(0.01, G.imp - G.arma)));
          geFuera = { ...g, fase: 'baja' }; g.t = N.arma + f * (N.imp - N.arma); g.n = prep; g.k = 0; g.rapido = false; g.cambio = true; g.otro = null; yaFuera(st, dt, quieto); }
      } else g.otro = null;
    }
    G = GE[g.n]; const tc = st.tc, P2 = pistas(g.n);
    // (EL RITMO DEL GOLPE, SIN CAMBIOS DE GOLPE. El autor, 6 dic 2026: «necesito movimiento más orgánico y fluido». Medido en
    // partido, los últimos tirones eran todos del brazo justo al pegar: bajaba hasta a tres veces su ritmo para llegar a la
    // pelota y, al tocarla, pasaba de golpe a su ritmo normal —el brazo se frenaba en seco en el contacto—. Ahora el ritmo al
    // que se recorre el golpe va hacia el que toca sin saltos —en unas centésimas— y, después de pegar, el brazo sigue con la
    // velocidad que traía y la suelta poco a poco, como uno de verdad que atraviesa la pelota)
    const ritmo = (obj, tau = 0.06) => (g.vel = g.vel == null ? obj : g.vel + (obj - g.vel) * (1 - Math.exp(-dt / tau)));
    if (g.fase === 'arma') {
      // (llega al armado justo cuando tiene que empezar a bajar)
      // (y si la pelota viene de lejos, espera en guardia y arma a su ritmo, a tiempo: antes armaba enseguida y se quedaba
      // quieto con el brazo atrás hasta que llegaba. El autor, 6 dic 2026: «el pelotari tranquilamente se posiciona, arma el
      // brazo… hacia atrás, golpea hacia adelante… no es tan mecánico robótico», «demasiado estático»)
      // (y mientras espera, colocado: cuando ya le falta menos de un segundo para empezar a armar, el golpe hasta su punto de
      // colocación —G.coloca: la cadera y los pies hacia el lado de la mano, el tronco cargado—, y de ahí arma. Antes esperaba
      // con la espera de siempre y se colocaba de golpe al final. El autor, 6 dic 2026: «que se posicione con la derecha o con
      // la izquierda, pero que se posicione de alguna manera para golpear»)
      // (y según el tiempo que da la pelota —el autor, 6 dic 2026: «en los cuadros delanteros, si la velocidad del juego es más
      // rápida, hay que armar el golpeo mucho más rápido. Pero si es un golpeo atrás, da tiempo a marcar la posición… a armar
      // la posición completa»—: con más de 1,2 s hasta el golpe, se coloca antes —hasta 1,6 s antes de armar— y llega al
      // armado completo 2 décimas antes de bajar, y lo sostiene; con algo menos, 1 décima; deprisa, arma y baja seguido)
      const bajada = G.imp - G.arma, t0 = (G.coloca ?? 0) * G.arma;
      // (SOLO COLOCARSE: tú, con la pelota viniendo y sin haber pulsado aún —match.js, soloColoca—, la postura del golpe que te toca —la
      // cadera y los pies hacia el lado de la mano, el tronco cargado—, sin armar el brazo; al pulsar, arma desde ahí. El autor, 8 dic
      // 2026, noche: «que el propio pelotari intuya qué posición va a adoptar para ese golpeo»)
      // (y lo mismo si pulsas antes de que se sepa cuándo la tocarás —la pelota aún lejos, sin contacto a la vista—: colocado y esperando,
      // no con el brazo atrás quieto un segundo entero; cuando ya se sabe, arma a su ritmo para llegar justo. Nunca hacia atrás)
      if ((st.ge?.soloColoca || (tc == null && g.n !== 'SaqueG' && !st.ge?.carga)) && !fuera) { if (g.t < t0) g.t = Math.min(t0, g.t + dt * Math.max(t0, 0.01) / 0.35); g.guardia = false; g.coloca = true; g.vel = null; }
      else {
      // (en el saque, nunca: es un solo movimiento, del bote al golpe, sin pararse con el brazo atrás. El autor, 8 dic 2026: «el
      // saque no está bien»; en el partido se quedaba un cuarto de segundo con los brazos en cruz antes de pegar)
      // (8 dic, noche: algo más y desde antes —0,22 s con más de 1 s por delante, 0,12 con más de 0,6—, que se vea el brazo armado. El
      // autor: «tenemos que ver perfectamente todo el movimiento del pelotari, cómo arma la postura, cómo ejecuta el golpeo»)
      // (y con el ritmo algo más lento —game.js, TEMPO_VER—: 0,3 s con más de 1 s por delante, 0,15 con más de 0,6)
      // (17 dic 2026: SIN SOSTENERLO. El autor, «justo antes de los golpeos se nota un poco de latencia y lentitud»; «me interesa más la
      // fluidez de los golpes». Medido en partido: el brazo llegaba atrás y se quedaba quieto 0,15-0,3 s antes de bajar. Ahora el armado
      // llega justo cuando tiene que empezar a bajar y pasa a la bajada sin pararse, como un pelotari de verdad. SIN=__sostiene, como antes)
      if (g.sostiene == null && tc != null) g.sostiene = !globalThis.__sostiene || g.n === 'SaqueG' ? 0 : tc > 1.0 ? 0.3 : tc > 0.6 ? 0.15 : 0;
      // (Y TÚ, CON EL BOTÓN PULSADO —st.ge.carga, match.js—: arma y espera cargado, con el brazo atrás; baja al soltar. Antes bajaba al
      // primer instante en que la pelota estaba a tu alcance y, si soltabas después, se quedaba quieto en el impacto o pegaba al aire)
      // (y arma para llegar atrás justo al momento justo —st.ge.tcCarga, cuando pasa más cerca de ti, que es cuando sueltas si vas bien—, no
      // al primer instante a tu alcance: así casi no espera con el brazo atrás. Al soltar, la bajada entera en unas centésimas)
      const carga = !!st.ge?.carga && g.n !== 'SaqueG' && !fuera;
      // (y desde que pulsas, ya se mueve —el autor, 17 dic 2026: «que cuando pulsemos el botón de cualquier golpeo el pelotari golpee. Haga el
      // movimiento del golpeo»—: con la pelota lejos, arma algo más despacio —hasta 0,6 de su ritmo— para llegar atrás cuando toca, y llega
      // frenando, sin pararse en seco; sin pelota a la vista, a su ritmo)
      // (19 dic 2026: SIN LLEGAR ANTES DE TIEMPO. El autor: «seguimos mejorando… las posturas de golpeo y movimientos». Medido en partido
      // —tools/_tmp-ver/_sonda-humano.mjs y _analiza-brazogolpe.mjs—: pulsando a los 0,75 s, el brazo armaba al menos al 60 % de su ritmo, llegaba
      // atrás 0,3 s antes de soltar y se quedaba quieto ahí —la mano a menos de 0,35 m/s en 12 de 20 golpes—. Ahora, con la pelota aún lejos,
      // primero se coloca —hasta t0— y arma cuando queda el tiempo justo para hacerlo a buen ritmo, al menos al 45 % del suyo: llega atrás
      // cuando toca soltar)
      if (carga) { const tcC = st.ge.tcCarga ?? tc, quieta = !!globalThis.__cargaQuieta || !!globalThis.__bajaViejo, nat = tcC != null ? (G.arma - g.t) / Math.max(0.04, tcC - (quieta ? 0.03 : bajada)) : 1;
        g.guardia = false; g.coloca = false;
        const ARLc = globalThis.__armaViejo ? 0.45 : armaLento(G.arma - t0);   // (20 dic: como la máquina, echa el brazo atrás sin prisa en vez de esperar plantado)
        if (tcC != null && nat < ARLc && g.t <= t0 + 1e-4) { g.t = Math.min(t0, g.t + dt * Math.max(t0, 0.01) / 0.35); g.coloca = true; g.vel = null; }
        // (Y CON LA PELOTA ENCIMA, EMPIEZA A BAJAR SIN ESPERAR A QUE SUELTES —23 dic 2026—. Esperaba con el brazo atrás del todo y al soltar, a cinco centésimas
        // de tocarla, no le daba tiempo: la mano llegaba tarde y a medio metro. Ahora, en el tiempo de su bajada, baja casi del todo —el 82 %—; al soltar, lo que
        // falta llega con la pelota. Si no sueltas, ahí espera. SIN=__cargaQuieta, como antes)
        else if (!quieta && tcC != null && tcC < Math.max(bajada, (G.arma + bajada * 0.82 - g.t) * 0.7)) { const fin = G.arma + bajada * 0.82, v = Math.min(3, Math.max(0.7, (fin - g.t) / Math.max(0.03, tcC))); if (g.t < fin) g.t = Math.min(fin, g.t + dt * ritmo(v, 0.04)); }
        else if (g.t > G.arma) { /* ya bajando: ahí se queda */ }
        else { const frena = Math.min(1, 0.15 + (G.arma - g.t) / 0.06);
          g.t = Math.min(G.arma, g.t + dt * ritmo(Math.min(RITMO.arma[1], Math.max(ARLc, nat))) * frena); } }
      else if (tc != null && tc <= G.imp - g.t) { g.fase = 'baja'; g.guardia = false; }
      // (20 dic 2026: LA MÁQUINA, SIN QUEDARSE QUIETA COLOCADA. El autor: «sigue mejorando los golpes y movimientos». Medido en partido
      // —_sonda-humano.mjs—: con tiempo de sobra, el rival se colocaba y esperaba quieto —la mano a menos de 0,35 m/s hasta 0,33 s antes de la
      // volea, la cortada o el rebote— y luego armaba de golpe al 85 % de su ritmo. Ahora empieza a armar antes y más despacio —armaLento—,
      // y el brazo va cargando sin pararse hasta que toca bajar. __armaViejo: como antes)
      else { const ARL = globalThis.__armaViejo ? RITMO.arma[0] : armaLento(G.arma - t0), queda = tc != null ? tc - bajada : null, nat = queda != null ? (G.arma - g.t) / Math.max(0.04, queda - (g.sostiene || 0)) : 1.2;
        g.guardia = queda != null && g.t <= t0 + 1e-4 && nat < ARL;
        g.coloca = g.guardia && queda < 1.6;
        if (g.coloca) g.t = Math.min(t0, g.t + dt * Math.max(t0, 0.01) / 0.35);
        if (!g.guardia) g.t = Math.max(g.t > G.arma ? g.t : 0, Math.min(G.arma, g.t + dt * ritmo(Math.min(RITMO.arma[1], Math.max(ARL, nat))))); else g.vel = null; }
      }
    }
    if (g.fase === 'baja' && g.alcanza != null) {
      // (YA LA HA TOCADO Y EL BRAZO IBA TARDE: lo que le falta de la bajada, en unas centésimas —ALCANZA—, y sigue con esa velocidad. Antes
      // saltaba al impacto en una imagen: medido en partido, 17 dic 2026, en 8 de 24 golpes el brazo se teletransportaba hasta 0,3 s de golpe)
      // (a velocidad fija la bajada que queda, y la pasa de largo con ella: el seguimiento arranca con ese impulso y se frena poco a poco —sigue—)
      // (Y COGE ESA VELOCIDAD ACELERANDO, NO DE UNA IMAGEN A OTRA —22 dic 2026; «robóticos»—: pasaba de su ritmo al triple en una sola imagen, y el pecho, de
      // girar a 8 rad/s a girar a 22)
      if (g.alcV == null) g.alcV = Math.max(1, g.vel || 0, (G.imp - g.t) / Math.max(dt || 0.016, g.alcanza));
      g.vel = g.vel == null ? g.alcV : g.vel + (g.alcV - g.vel) * (1 - Math.exp(-dt / 0.022)); g.t += dt * g.vel;
      if (g.t >= G.imp) {
        // (22 dic 2026: EN LA VOLEA Y EL GANCHO, EL SEGUIMIENTO A SU RITMO. Con el impulso de la bajada —hasta tres veces más deprisa— el brazo
        // cruzaba entero en una imagen y no se veía barrer. Pasado el contacto, a 1,15 veces su velocidad, que en ellos ya es la de un latigazo)
        if (/^(Volea|Gancho)/.test(g.n)) g.t = G.imp + (g.t - G.imp) / Math.max(1, g.vel / 1.15);   // (y la velocidad que traía la suelta enseguida: abajo, sigue)
        g.fase = 'sigue'; g.alcanza = null; g.alcV = null; }
    } else if (g.fase === 'baja') {
      // (y baja para llegar al impacto a la vez que la pelota: a su ritmo —de 0,85 a 1,25—; y si la pelota llega antes de lo previsto, más
      // deprisa, hasta tres veces, para llegar con ella: un brazo rápido se ve como un golpe seco, el salto en el contacto no. 17 dic 2026)
      // (y llega con ella, ni antes ni después. Llegaba 12 milésimas antes —ADELANTO— por no llegar tarde, y como la pelota no se da por tocada hasta la
      // imagen siguiente, el cuerpo entero se quedaba quieto una imagen justo al pegar: el pecho, de girar a 19 rad/s a parado y otra vez a 10. En casi todos
      // los golpes. El autor, 22 dic 2026: «todavía hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos». Lo que le pueda faltar
      // al tocarla —de 2 a 7 milésimas, medido— lo acaba a su velocidad: alcanza. La prueba: tools/prueba-ritmo.mjs, R9)
      // (lo que va por detrás de la pelota lo recupera en seis centésimas como poco: en las dos últimas imágenes, por ir tarde unas milésimas, daba un acelerón
      // al doble y volvía a su ritmo en la siguiente; 22 dic 2026)
      // (24 dic 2026: Y LA CUENTA, CON LA IMAGEN DE AHORA DENTRO. «tc» es lo que le falta a la pelota al ACABAR esta imagen —el juego ya ha avanzado su
      // reloj— y g.t es por donde iba el golpe al EMPEZARLA: lo que le queda al golpe son tc más esta imagen. Sin contarla, el golpe se creía siempre una
      // imagen por detrás, corría de más y llegaba a su impacto una imagen ANTES que la pelota —medido: de 10 a 27 milésimas, más cuanto más larga la
      // imagen—; la mano llegaba a la pelota, esperaba ahí esa imagen y luego seguía: con la cadera girando, vista desde el cuerpo, iba, volvía y volvía a ir
      // —de 5 a 8 cm si esa imagen era de 35 milésimas—. tools/prueba-ritmo.mjs, R4 «parpadea», a 60 imágenes a trompicones: una vez cada 40-70 s. SIN=__sinCompas)
      const tq = tc != null ? tc - ADELANTO + (globalThis.__sinCompas ? 0 : dt) : 0;
      const nec = tc != null ? 1 + (G.imp - g.t - tq) / Math.max(0.06, tq) : 1, v = tc != null ? (nec > RITMO.baja[1] && !globalThis.__bajaLenta ? Math.min(3, nec) : Math.min(RITMO.baja[1], Math.max(RITMO.baja[0], nec))) : 1;
      // (y sin tope en el impacto: hasta PASADA más allá, a su velocidad, por si la pelota se da por tocada en la imagen siguiente. La mano sigue yendo a la
      // pelota —enImpacto—; lo que no se corta es el giro del cuerpo)
      g.t = Math.min(G.imp + PASADA, g.t + dt * ritmo(v, nec > RITMO.baja[1] ? 0.025 : 0.04));
      // (Y SI LA PELOTA AÚN VIENE, LA ESPERA —26 dic 2026, auditoría; tools/prueba-ritmo.mjs, R15 y el caso «la pelota llega más tarde»—. El gesto que llegaba a su
      // impacto antes que la pelota la esperaba 12 centésimas, se daba por fallado —«pasa»—, y entonces, con la pelota aún viniendo, se retiraba y volvía a empezar
      // el golpe entero desde cero… con la pelota a 8 centésimas: a tres veces su ritmo, la mano a 30-52 m/s y el pecho a más de 1.000 rad/s². Pasa cuando la pelota
      // tarda más de lo que el gesto contaba —un golpe que cambia de gesto con el brazo ya bajando, una pelota que se frena—. Un pelotari, con el brazo ya en la
      // pelota, la espera: mientras al golpe le falten menos de cuatro décimas, no se da por fallado. __esperaCorta: como antes)
      if (g.t >= G.imp && !(tc != null && tc < ESPERA_TC && !globalThis.__esperaCorta) && (g.espera = (g.espera || 0) + dt) > 0.12) g.fase = 'pasa';   // (llegó y no pegó: sigue igual)
    } else if (g.fase === 'pasa') { g.t += dt * ritmo(Math.max(RITMO.baja[1], (G.imp - g.t) / 0.3)); if (g.t >= G.imp) g.fase = 'sigue'; }   // (al aire: el brazo pasa por el impacto, a su ritmo; y si aún estaba armando —pulsar y soltar sin pelota—, llega en unas tres décimas: el golpe se ve en cuanto sueltas. 17 dic 2026)
    else if (g.fase === 'sigue') g.t += dt * ritmo(g.t < G.imp + 0.35 && g.n !== 'SaqueG' ? 0.85 : 1, g.vel > 1.15 && /^(Volea|Gancho)/.test(g.n) ? 0.035 : 0.12);   // (a su ritmo, también corriendo a por la siguiente; las primeras décimas tras el impacto, algo más pausado —0,85—, que se vea el brazo atravesar la pelota. El autor, 8 dic, noche: «que se vean todas las posturas de golpeo y todos los golpeos»)
    // (y si sale corriendo deprisa, a las dos décimas del contacto el golpe se va: el cuerpo ya se gira hacia donde corre —match.js— y el
    // final del golpe, girado con él, salía de lado)
    // (24 dic 2026: Y CUANDO EMPIEZA A IRSE, SE VA. «Si corre a más de 3 m/s» se miraba en cada imagen: con la velocidad rondando los 3 —la carrera tras
    // el saque—, el golpe se iba en una imagen y volvía en la siguiente, y el brazo, entre su final y el de correr, retrocedía 7-13 cm y volvía a avanzar.
    // tools/prueba-ritmo.mjs, R4 «parpadea», en SaqueG:sigue, a las seis décimas del contacto. SIN=__acabaDuda)
    if (g.fase === 'sigue' && g.t > G.imp + 0.45 && (velS ?? st.speed ?? 0) > 3 && !globalThis.__acabaDuda) g.seVa = true;
    const acaba = (g.fase === 'sigue' && (g.t >= P2.dur || g.seVa || (g.t > G.imp + 0.45 && (velS ?? st.speed ?? 0) > 3))) || g.fase === 'deshace' || fuera;   // (8 dic, noche: el final, hasta 0,45 s tras el impacto aunque arranque a correr —antes 0,32—: que se vea el golpe acabado)   // (el final del golpe y su instante quieto, enteros, aunque salga corriendo: antes se iba a las 2 décimas; el autor, 8 dic, noche: «que se vea en los golpes de un partido real todos los movimientos completos»)
    // (en guardia, lo suyo: la espera; y ya colocado, entra en la postura del golpe en un cuarto de segundo, sin saltos)
    // (ENTRAR Y SALIR DEL GOLPE SIN TIRÓN. El autor, 6 dic 2026: «necesito movimiento más orgánico y fluido». Medido en un
    // partido, fotograma a fotograma, los peores tirones del pelotari eran al empalmar: el golpe entraba encima de la carrera o
    // de la espera a 14 por segundo —en dos fotogramas—, y en el saque, si no le daba tiempo a colocarse, se ponía de lado de
    // golpe. Ahora entra a su ritmo, el que le dé la pelota —llega entero al 60 % de lo que falta para tocarla, entre 5 y 14 por
    // segundo—, y sale en un quinto de segundo; y la mezcla, con arranque y frenada suaves —liso—, no en línea recta)
    const entra = tc != null ? Math.max(5, Math.min(14, 1 / Math.max(0.05, tc * 0.6))) : 6;
    g.k = acaba ? g.k - dt * (fuera ? (g.lento ? 4 : 5) : g.fase === 'deshace' ? 4.5 : 5) : g.guardia && g.fase === 'arma' ? (g.coloca ? Math.min(1, g.k + dt * 4) : Math.max(0, g.k - dt * 5)) : Math.min(1, g.k + dt * (g.rapido ? 12 : g.lento ? 4 : g.cambio ? 7 : entra));
    if (g.lento && g.k >= 1) g.lento = false;
    // (EL GOLPE QUE ENTRA AL TOCAR LA PELOTA —otro del que armaba, o sin haber armado—: EL BRAZO, YA; EL CUERPO, EN UN CUARTO DE SEGUNDO. Entraba entero en
    // ocho centésimas —el gancho y la volea, casi la mitad en una sola imagen— y el pecho daba un latigazo de 1.200 rad/s². 22 dic 2026; el autor:
    // «movimientos… que no son fluidos y orgánicos, son robóticos». tools/prueba-ritmo.mjs, R9)
    if (g.rapido || g.despacio) g.kt = Math.min(1, (g.kt ?? 0) + dt * 4);   // (despacio: el que entra armando con la otra mano; arriba)
    // (SE PLANTA PARA PEGAR. El autor, 5 dic 2026: «que cada golpe… esté perfecto». Llegando corriendo, las piernas seguían su
    // zancada hasta el contacto y la cadera no bajaba: la dejada baja y la sotamano se daban de pie, con los brazos abiertos sin
    // llegar a la pelota. Como un pelotari de verdad, en el último momento se planta: las piernas y la cadera del golpe entran
    // desde una décima antes del contacto y se van un cuarto de segundo después, y vuelve a la carrera)
    // (LOS PIES NO PATINAN. El autor, 6 dic 2026: «el movimiento de los pies también es importante». Medido en partido, los pies
    // apoyados resbalaban de media 9 cm por imagen y hasta 28, y lo peor, justo después de pegar: el pelotari ya se iba a
    // recolocar mientras sus piernas seguían plantadas en la postura del golpe, hasta 4 décimas después. Ahora se planta solo
    // alrededor del contacto —de una décima antes a una después, y deja la postura en otra décima y media—, y menos cuanto más
    // deprisa se mueve: a 3 m/s, nada)
    // (Y EN LOS GOLPES DE ABAJO SE AGACHA, AUNQUE LLEGUE CORRIENDO. Medido en partido, 8 dic 2026, noche: la sotamano se daba a la
    // carrera con las piernas de correr y la cadera a 90 cm —la mano, a la altura de la cintura— y la pelota, a ras de suelo,
    // salía a medio metro de ella. Un pelotari se agacha para la sotamano aunque venga corriendo: en los golpes con la mano por
    // debajo de 75 cm en el impacto —sotamano, dejadas, bote pronto, cortada—, las piernas y la cadera del golpe entran también
    // corriendo, y desde casi medio segundo antes del contacto —durante el armado, frenando y bajando hacia la pelota—, para que
    // llegue agachado. SIN=__sinAgacha, como antes)
    const bajo = !!globalThis.__conAgacha && g.n !== 'SaqueG' && (G.mano?.[1] ?? 1) < 0.75, antes = bajo ? 0.45 : 0.12;   // (8 dic, noche: quitado —«siguen poniendo posturas raras en las piernas»—: con él, la sotamano acababa casi abierta de piernas; __conAgacha lo vuelve a poner)
    const lis = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, sube = lis((g.t - (G.imp - antes)) / antes),
      // (EL GANCHO ACABA CON TODO EL CUERPO —23 dic 2026, los vídeos del autor—: tras pegar, el tronco se va detrás del brazo y el peso pasa a la otra
      // pierna; si no sale corriendo, sus piernas siguen mandando cuatro décimas después del contacto —lo que dura ese final—, no una)
      finG = /^Gancho/.test(g.n) && !globalThis.__ganchoViejo, baja = lis((g.t - (G.imp + (finG ? 0.42 : 0.1))) / (finG ? 0.24 : 0.15));   // (con arranque y frenada suaves)
    let planta = g.fase === 'deshace' ? 0 : (bajo ? 0.95 : 0.85) * sube * (1 - baja) * Math.max(bajo ? 0.95 : 0, 1 - (velS ?? st.speed ?? 0) / 3);   // (con la velocidad suavizada: al frenar, sin saltos)
    // (EN EL SAQUE, LAS PIERNAS DEL GOLPE MANDAN DEL TODO del último paso al golpe. Medido en el partido, 8 dic 2026: con un 13 % de
    // las de andar —a 0,4 m/s, frenando—, la cadera quedaba inclinada distinta y, con los pies en zancada, el de atrás se metía
    // 20 cm en el suelo y el de delante quedaba en el aire: armaba a la pata coja. El autor, con una captura: «Esta postura no
    // está bien». Ahora va casi parado y pisa como en el golpe)
    // (EL SAQUE, EN MARCHA —24 dic 2026; el autor: «todos los pelotaris cuando sacan siguen corriendo… no se paran y golpean. Siguen la inercia del
    // movimiento»; game.js, SAQUE_PEGA_V—: ya no llega casi parado, y unas piernas plantadas con el cuerpo a 2 m/s patinarían. En marcha —a más de
    // 1,5 m/s—, las piernas son las de la carrera, enteras: ni plantadas ni media de cada; el tronco, la cadera que gira y los brazos, los del saque.
    // Por debajo de 0,9 m/s, como estaba. SIN=__saqueParado)
    if (g.n === 'SaqueG' && g.fase !== 'deshace') { const marcha = globalThis.__saqueParado ? 0 : lis(((velS ?? st.speed ?? 0) - 0.9) / 0.6);
      planta = Math.max(planta, lis((g.t - (G.arma - 0.3)) / 0.15) * (1 - lis((g.t - (G.imp + 0.12)) / 0.2))) * (1 - marcha); }
    // (y cuánto mandan las piernas, sin saltos: al cambiar de derecha a sotamano corriendo, la cadera bajaba para agacharse en dos
    // o tres imágenes —saltos de 20 cm/img² en el partido—; ahora va hacia lo que toca en unas centésimas, y sigue al cambiar de golpe)
    // (LAS PIERNAS DEL GOLPE, ENTERAS. El autor, 23 dic 2026, con capturas del partido: «Estas posturas están mal», «están todos mal». Medido en partido: al
    // pegar casi parado —de 0,3 a 1,5 m/s, colocándose—, las piernas del golpe mandaban del 20 al 40 % y el resto era el paso de lado o de andar que llevaba
    // debajo: de la mezcla de dos posturas salían los pies juntos y en fila y el cuerpo «sentado», y la zancada del golpe no se veía nunca. Una persona pega
    // con las piernas del golpe o corriendo, no con media de cada. Ahora, desde que arma hasta dos décimas después de pegar, si va a menos de 1,8 m/s mandan
    // del todo; de ahí a 3,6, cada vez menos; más deprisa, las de la carrera. Y los pies no resbalan: cada uno se queda donde pisa y da su paso cuando le
    // toca —_anclaPies, _geAncla—. SIN=__sinPiernasGolpe)
    // (Y ARMANDO, LOS PIES SE PLANTAN AL FINAL —26 dic 2026, tools/prueba-ritmo.mjs R4—: desde que el golpe se arma de una vez —match.js, citaDe—, el brazo va atrás un
    // segundo antes de pegar, con el pelotari aún corriendo a su sitio; y las piernas del golpe mandaban desde esa primera imagen: los pies, plantados con el cuerpo
    // andando a 2-3 m/s, tenían que ir dando pasitos y la rodilla saltaba 5-6 cm con el juego a trompicones. Un pelotari arma el brazo mientras llega y planta los
    // pies al final: las piernas del golpe entran de 0,75 a 0,5 s antes de tocarla. Sin cita —tú, cargando el golpe—, como estaba. SIN=__piernasPronto)
    // (Y SI LA CITA SE ALEJA DE GOLPE —la pelota que iba a coger de aire la deja botar: de 0,37 a 0,74 s en una imagen; 28 dic 2026, tools/prueba-ritmo.mjs R4—, los pies no se
    // sueltan de golpe: en un cuarto de segundo. Se soltaban en una imagen, a medio paso, y el pie iba y volvía 5 cm. SIN=__citaSuelta)
    if (g.n !== 'SaqueG' && !globalThis.__sinPiernasGolpe) { const vv = velS ?? st.speed ?? 0, cercaYa = tc != null && !globalThis.__piernasPronto ? 1 - lis((tc - 0.5) / 0.25) : 1, cerca = g.cerca = globalThis.__citaSuelta || g.cerca == null ? cercaYa : Math.max(cercaYa, g.cerca - Math.max(0, dt) / 0.25), viva = g.fase === 'arma' ? (g.coloca || g.guardia ? 0 : cerca) : g.fase === 'baja' ? 1 : g.fase === 'sigue' ? 1 - lis((g.t - (G.imp + (finG ? 0.42 : 0.24))) / 0.24) : 0;
      g.ancla = viva * (1 - lis((vv - 1.8) / 1.8)); planta = Math.max(planta, g.ancla); }
    if (g.n !== 'SaqueG' && !globalThis.__sinPlantaSuave) { g.pl = g.pl == null ? planta : g.pl + (planta - g.pl) * (1 - Math.exp(-dt / 0.1)); planta = g.pl; }
    // (y cuánto mandan las piernas del golpe, para los pies: _vuela)
    // (COLOCARSE NO ES ARMAR. El autor, 8 dic 2026, con un vídeo del partido: «antes de golpear y durante todo el partido, el brazo
    // derecho se queda como en una posición que no es la suya». Al colocarse para el golpe que viene —soloColoca, o con el botón
    // pulsado antes de saber cuándo la tocará—, el cuerpo tomaba el golpe hasta su punto de colocación, brazos incluidos: a un 40 %
    // del armado, el brazo que pega iba abierto y doblado hacia fuera mientras corría y esperaba, a veces más de un segundo. Ahora,
    // colocándose, las piernas, la cadera y el tronco van al golpe y los brazos siguen con la carrera o la espera; al empezar a armar
    // de verdad, el brazo entra en una décima. SIN=__colocaBrazo, como antes)
    const kbObj = g.fase === 'arma' && g.coloca && !globalThis.__colocaBrazo ? 0 : 1;
    // (y entra en algo más de una décima —antes 0,08 s de constante, casi de golpe—: el autor, 9 dic 2026, noche, con un vídeo, «de repente
    // el rival se le pone el brazo extendido»)
    g.kb = g.kb == null ? kbObj : g.kb + (kbObj - g.kb) * (1 - Math.exp(-dt / (kbObj > g.kb ? 0.12 : 0.15)));
    g.piernas = 0; if (g.k > 0) { const kk = Math.min(1, Math.max(0, g.k)), ks = kk * kk * (3 - 2 * kk), kt = g.kt == null ? ks : Math.min(ks, g.kt * g.kt * (3 - 2 * g.kt)); g.piernas = kt * Math.max(quieto, planta);
      g.enImp = !fuera && (g.n !== 'SaqueG' || !SAQUE_VIEJO()) && (g.fase === 'arma' || g.fase === 'baja') && tc != null && tc < Math.max(PRE_MANO, globalThis.__bajaViejo ? 0 : BAJO.desde) ? enImpacto(g, P2, g.piernas) : null;
      ponGE(P2, g.t, ks, Math.max(quieto, planta), g.kb, kt); }
    return g.k > 0;
  };
  function golpeEntero(st, dt, quieto) {
    const prep = st.ge?.prep && GE[st.ge.prep] ? st.ge.prep : null, tocado = st.swing >= 0 && st.swing < 0.3;
    // (el golpe siguiente antes de que acabe la vuelta de este: el de antes se va mientras entra el nuevo)
    // (y con la pelota ya encima, antes; y si el de antes pasó al aire —el partido creyó que la tocaba y luego la dejó pasar—, en cuanto toca otro: se quedaba
    // acabando ese, y al tocarla la mano estaba a un metro. 23 dic 2026)
    if (ge && ge.hecho && prep && st.swing < 0 && ge.t > GE[ge.n].imp + (!globalThis.__bajaViejo && st.tc != null && st.tc < 0.4 ? 0.14 : 0.3)) { geFuera = ge; ge = null; }
    else if (ge && !ge.hecho && prep && st.swing < 0 && (ge.fase === 'sigue' || ge.fase === 'pasa') && ge.t > GE[ge.n].imp && st.tc != null && st.tc > 0.05 && ge.n !== 'SaqueG' && !globalThis.__bajaViejo) { geFuera = ge; ge = null; }
    // (Y EL QUE SE ESTABA DESHACIENDO, SI LE VUELVE A TOCAR —26 dic 2026—: hasta ahora esperaba a deshacerse del todo —dos décimas— antes de empezar a armar
    // otra vez desde cero, y llegaba tarde. El mismo golpe sigue armando desde donde iba; si es otro, entra ya mientras el de antes se va. SIN=__aireArmando)
    else if (ge && !ge.hecho && prep && st.swing < 0 && ge.fase === 'deshace' && ge.n !== 'SaqueG' && !globalThis.__aireArmando) { if (ge.n === prep) ge.fase = 'arma'; else { geFuera = ge; ge = null; } }
    // (tú, al pulsar: desde casi la colocación, no desde la espera —el principio del clip—; entra fundiéndose y se ve armar enseguida. 17 dic 2026)
    if (!ge && prep && st.swing < 0) ge = { n: prep, t: st.ge?.carga ? (GE[prep].coloca ?? 0) * GE[prep].arma * 0.7 : 0, fase: 'arma', k: 0 };
    // (al pegar o al fallar)
    if (tocado && !ge?.hecho) {
      // (en el saque, el golpe es el del saque aunque el partido lo pida como sotamano)
      // (y si el que pide el partido es de la misma mano y de la misma familia que el que venía armando —de bote o de aire: derecha,
      // sotamano, golpe alto, bote pronto, besagain, volea—, el armado: la mano se lleva a la pelota. Medido en un partido, 8 dic
      // 2026, noche: el pelotari bajaba una derecha y en las últimas imágenes el partido la decidía sotamano —la pelota llegaba
      // más baja—; en el contacto la derecha a medio bajar se iba y la sotamano entraba desde el impacto, sin peso: la mano, a un
      // metro de la pelota y sin armado. El autor: «que se vea en los golpes de un partido real todos los movimientos completos»)
      const MISMA = /^(Hit|Low|High|BotePronto|Besagain|Volea)$/, fam = (x) => String(x || '').replace(/L$/, ''), lado = (x) => /L$/.test(x || '') || /^Gancho/.test(x || '');
      // (y de la otra mano, también, si ya bajaba el brazo o llevaba medio armado: sale el golpe que se le veía hacer, no el otro brazo
      // de golpe desde el impacto; 9 dic 2026, «revisa los golpes, que hacen movimientos raros». La pelota sale de su palma igual: IMAN)
      const sigueArmado = ge && ge.n !== 'SaqueG' && st.golpe && st.golpe !== ge.n && (ge.fase === 'arma' || ge.fase === 'baja') && (lado(st.golpe) === lado(ge.n) || ge.fase === 'baja' || ge.t > GE[ge.n].arma * 0.5) && MISMA.test(fam(st.golpe)) && MISMA.test(fam(ge.n)) && !globalThis.__sinSigueArmado;
      const n = ge?.n === 'SaqueG' ? 'SaqueG' : sigueArmado ? ge.n : GE[st.golpe] && pistas(st.golpe) ? st.golpe : ge?.n || prep;
      if (n) {
        // (y entra en un instante —ocho centésimas—, no de golpe: con k 1 de entrada, la cadera bajaba 12 cm en una imagen)
        // (sin haber armado: si la ha tocado, al menos el golpe, desde el impacto; si es al aire —pulsar sin pelota—, el golpe entero, desde el
        // principio y deprisa, armado incluido. El autor, 17 dic 2026: «que cuando pulsemos el botón… haga el movimiento del golpeo»)
        if (!ge) ge = st.contacto || n === 'SaqueG' ? { n, t: GE[n].imp, fase: 'sigue', k: kToque(n), rapido: true } : { n, t: (GE[n].coloca ?? 0) * GE[n].arma, fase: 'pasa', k: 0, rapido: true };
        else if (st.contacto) {
          // (la ha tocado: el impacto, ahora; si ha resultado otro golpe del que armaba, ese, desde su impacto)
          if (n !== ge.n) { geFuera = ge; ge = { n, t: GE[n].imp, fase: 'sigue', k: kToque(n), rapido: true }; }
          // (y si le faltaban unas milésimas, a su velocidad, que es lo que tarda: antes, con menos de 0,03 s, saltaba al impacto —en el gancho, 35 cm en una imagen—)
          // (24 dic 2026: y si le falta muy poco —una centésima, contada ya esta imagen: ahora que el golpe va a compás con la pelota, es lo normal en uno de
          // cada dos golpes, porque la pelota se da por tocada en la imagen más cercana a su cita—, ya sigue: pasa por su impacto en esta imagen o en la
          // siguiente, a su ritmo, sin acelerón. Así «sigue» empieza en la imagen del contacto, que es lo que miran los pies —quietos—. Si le falta más
          // —el golpe decidido tarde—, alcanza, como siempre. Lo que le falta se mira ANTES de que el golpe avance esta imagen. __sinCompas: como antes)
          else if (GE[n].imp - ge.t > 0.002 && GE[n].imp - ge.t <= 0.01 + Math.min(0.04, Math.max(0, dt)) * Math.min(1.5, Math.max(0.85, ge.vel ?? 1)) && ge.fase === 'baja' && !globalThis.__sinCompas) { ge.fase = 'sigue'; ge.guardia = false; ge.coloca = false; }
          else if (GE[n].imp - ge.t > 0.002 && (ge.fase === 'arma' || ge.fase === 'baja')) { const f = GE[n].imp - ge.t; ge.fase = 'baja'; ge.alcanza = Math.min(ALCANZA, f > 0.03 ? Math.max(0.035, f / 3) : f); ge.guardia = false; ge.coloca = false; }   // (iba tarde: alcanza en unas centésimas; avanzaGE)
          else { ge.t = Math.max(ge.t, GE[n].imp); ge.fase = 'sigue'; }
        } else if (ge.fase !== 'sigue') ge.fase = 'pasa';
        ge.hecho = true;
      }
    }
    if (geFuera && !avanzaGE(geFuera, st, dt, null, quieto, true)) geFuera = null;
    if (ge && !avanzaGE(ge, st, dt, prep, quieto, false)) ge = null;
    char._ge = ge; char._geF = geFuera;   // (para las pruebas)
    char._gePiernas = Math.max(ge?.piernas || 0, geFuera?.piernas || 0);
    char._geDesde = ge?.fase === 'sigue' ? ge.t - (GE[ge.n]?.imp ?? 0) : 0;
    char._geAncla = ge && ge.n !== 'SaqueG' && ge.fase !== 'deshace' ? Math.min(1, (ge.pl || 0) * (ge.k || 0) * 1.15) * Math.min(1, (ge.ancla || 0) * 5) : 0;   // (y se va poco a poco, sin escalón)   // (los pies del golpe, plantados: _anclaPies)
    char.root.userData.ge = ge ? { n: ge.n, t: +ge.t.toFixed(3), fase: ge.fase, imp: GE[ge.n]?.imp, k: +ge.k.toFixed(2), vel: ge.vel } : null;   // (y las de fuera: tools/pelotari-tirones-partido.mjs)
  }
  // (NADA BAJO EL SUELO, TAMPOCO LA MANO NI LOS DEDOS. El autor, 3 dic 2026, de la estirada: «sigo creyendo que traspasa el
  // suelo». Medido en partido: tumbado tras la estirada, la punta de los dedos de la derecha, 17-24 cm bajo el suelo medio
  // segundo. sinSuelo corrige los clips al cargar, pero sin los dedos —los mueve dedos.js— y sin lo que se pone encima en el
  // partido. Aquí, en cada imagen: si la muñeca baja del suelo, el brazo la sube lo justo; y si los dedos se meten, la muñeca se
  // dobla hacia arriba hasta dejarlos encima)
  // (la punta del dedo corazón: sus huesos los trae el cuerpo nuevo, con su propio nombre; se buscan la primera vez)
  let PUNTA = null;
  const puntas = () => { if (PUNTA) return PUNTA; PUNTA = { R: null, L: null }; char.root.traverse(o => { if (!o.isBone) return; for (const s of ['R', 'L']) { const re = new RegExp((s === 'R' ? 'Right' : 'Left') + 'Hand(Middle)(3|4)$'); if (!PUNTA[s] && re.test(o.name)) PUNTA[s] = o; } }); return PUNTA; };
  const _sr = new THREE.Vector3(), _sh = new THREE.Vector3(), _sf = new THREE.Vector3(), _sd = new THREE.Vector3(), _sa = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0);
  function sueloManos() {
    char.root.updateMatrixWorld(true); char.root.getWorldPosition(_sr); const suelo = _sr.y + 0.01;
    for (const [s, K] of [['R', IKR], ['L', IKL]]) {
      if (!K) continue;
      K.h.getWorldPosition(_sh);
      if (_sh.y < suelo + 0.03) { _sh.y = suelo + 0.03; manoA(K, _sh, 1); char.root.updateMatrixWorld(true); K.h.getWorldPosition(_sh); }
      const P = puntas()[s]; if (!P) continue;
      P.getWorldPosition(_sf);
      if (_sf.y >= suelo) continue;
      _sd.copy(_sf).sub(_sh); const L = _sd.length(); if (L < 1e-3) continue; _sd.divideScalar(L);
      // (la dirección nueva de los dedos: la misma en horizontal, con lo justo hacia abajo para que la punta quede encima del
      // suelo; si apuntaban casi en vertical al suelo, hacia donde va el antebrazo, en horizontal)
      const hz = Math.hypot(_sd.x, _sd.z), yMin = (suelo - _sh.y) / L + 0.04;
      if (hz < 0.15) { K.f.getWorldPosition(_sa); const fx = _sh.x - _sa.x, fz = _sh.z - _sa.z, fl = Math.hypot(fx, fz) || 1; _sa.set(fx / fl, Math.max(0.05, yMin), fz / fl).normalize(); }
      else { const y = Math.min(0.9, Math.max(_sd.y, yMin)), r = Math.sqrt(1 - y * y) / hz; _sa.set(_sd.x * r, y, _sd.z * r); }
      gira(K.h, _sd.clone(), _sa.clone());
    }
  }
  // (para el saque: las posturas de llevar y de botar la pelota, solo los huesos del brazo derecho; y la de ir al saque
  // con la pelota delante del pecho, los dos brazos)
  const BRAZO_D = /Right(Shoulder|Arm|ForeArm|ForeArmTwist|Hand)$/, BRAZOS = /(Left|Right)(Shoulder|Arm|ForeArm|ForeArmTwist|Hand)$/, ARD = {}; let llevaK = 0, llevaCK = 0, botaK = 0, botaT = 0;
  // (la pelota del saque va solo en la mano derecha, también yendo al saque; el autor, 2 dic 2026: «la mano izquierda va
  // agarrando la derecha. Y no es así para nada, simplemente la pelota va en la mano derecha»)
  if (ARB) for (const k of ['Lleva', 'LlevaC', 'Bota']) if (ARB[k]) ARD[k] = ARB[k].filter(([b]) => BRAZO_D.test(b.name));
  // (y los huesos de cada brazo, para llevar la mano a un sitio: hombro, codo y mano)
  const brazo = (s) => { const a = B['mixamorig' + s + 'Arm'], f = B['mixamorig' + s + 'ForeArm'], h = B['mixamorig' + s + 'Hand']; return a && f && h ? { a, f, h } : null; };
  const IKR = brazo('Right'), IKL = brazo('Left');
  let PAL, PALL; const palma = () => PAL !== undefined ? PAL : (PAL = IKR ? palmaDe(char.root, IKR.h) : null);
  const palmaL = () => PALL !== undefined ? PALL : (PALL = IKL ? palmaDe(char.root, IKL.h) : null);
  // (los puntos de cada mano, para que ni la pelota que lleva ni la que golpea se le metan dentro: manoPuntos)
  const PTS = {}; const puntos = (lado) => PTS[lado] !== undefined ? PTS[lado] : (PTS[lado] = (lado === 'R' ? IKR : IKL) ? manoPuntos(char.root, (lado === 'R' ? IKR : IKL).h) : null);
  const _pc = new THREE.Vector3(), _pn = new THREE.Vector3(), _pw = new THREE.Vector3(), _pw0 = new THREE.Vector3(), _pt = new THREE.Vector3(), _pb = new THREE.Vector3(), _ps = new THREE.Vector3();
  // (la mano después del contacto: lo que se movió para tocar la pelota, la mano que fue y el tiempo que lleva; armSwing, más abajo)
  const _sgR = new THREE.Vector3(), _sgO = new THREE.Vector3(), _hmO = new THREE.Vector3(), sigueOff = new THREE.Vector3(), SIGUE_T = 0.22; let sigueK = null, sigueAge = 9, sigueK0 = 1, sigueArco = 0, sigueFalta = 0;
  const sigueHasta = () => sigueFalta > 0.005 ? 0.7 : Math.max(SIGUE_T, sigueArco);   // (hasta cuándo se sigue llevando la mano: lo que dura su vuelta y, si el tope la ha dejado atrás, hasta que alcance)
  const sgB = new THREE.Vector3(), sgF = new THREE.Vector3(), _sgS = new THREE.Vector3(), _sgC = new THREE.Vector3(), sgAnt = new THREE.Vector3(), _sgA = new THREE.Vector3(), _sgRq = new THREE.Quaternion();   // (la vuelta de la mano por un arco: más abajo, sigueArco; sgAnt: dónde se vio en la imagen anterior, desde el hombro y girado con el cuerpo: topeVuelta)
  const sgQa = new THREE.Quaternion(), sgQf = new THREE.Quaternion(), sgDa = new THREE.Quaternion(), sgDf = new THREE.Quaternion(), _sgI = new THREE.Quaternion();   // (y lo que giraron el brazo y el antebrazo para tocarla)
  const _slA = new THREE.Quaternion(), _slF = new THREE.Quaternion();
  const _gvA = new THREE.Vector3(), _gvB = new THREE.Vector3(), _gvC = new THREE.Vector3(), _gqA = new THREE.Quaternion(), _gqB = new THREE.Quaternion();
  // en el golpe, dónde tiene que ir la muñeca para que la palma quede pegada a la pelota por fuera (centro bola, radio r):
  // la palma mirando a la pelota, a su radio más el grosor de la mano. Antes la muñeca iba al centro de la pelota y la
  // pelota quedaba dentro de la mano
  // (EL TACO: dónde se le da a la pelota. El autor, 9 dic 2026, noche: «La pelota siempre se golpea con la palma de la mano y parte de los
  // dedos… se golpea con la parte superior de la palma y la parte un poco de los dedos». En el espacio del hueso de la mano y en el plano de
  // la palma: a la altura de los nudillos —la media de donde arrancan los dedos, sin el pulgar, que arranca mucho más cerca de la muñeca—,
  // un poco hacia la palma. Antes era el centro de la palma, y la pelota quedaba en el hueco de la mano o, yendo hacia ella, en la punta
  // de un dedo)
  const tacoLoc = (K, pal) => tacoDe(K.h, pal);   // (el taco de la palma: tacoDe, arriba, el mismo con que se mide cada golpe)
  const aPalma = (K, pal, bola, r) => {
    if (!pal) return bola;
    K.h.localToWorld(_pc.copy(tacoLoc(K, pal))); _pn.copy(pal.n).transformDirection(K.h.matrixWorld); K.h.getWorldPosition(_pw);
    // (el grosor viene en las medidas del hueso, que en Mixamo van cien veces más grandes: al mundo, con su escala)
    return _pt.copy(bola).addScaledVector(_pn, -(r + pal.grosor * K.h.getWorldScale(_ps).x + 0.0005)).sub(_pc).add(_pw);
  };
  const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _H = new THREE.Vector3(), _n = new THREE.Vector3(), _u = new THREE.Vector3(), _d1 = new THREE.Vector3(), _d2 = new THREE.Vector3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion();
  // gira un hueso (en el mundo) para que la dirección de → a pase a ser la nueva, y lo deja en su giro local
  const gira = (b, de, a) => { _qa.setFromUnitVectors(de, a); b.getWorldQuaternion(_qb); _qa.multiply(_qb); b.parent.getWorldQuaternion(_qb); b.quaternion.copy(_qb.invert().multiply(_qa)); b.updateMatrixWorld(true); };
  // (cuánto va la mano a la pelota, de 0 a 1: entera si desde el hombro —S— se llega con el brazo algo doblado, y si no, según lo que le falta —dl—:
  // hasta 40 cm, entera; a más de 75, nada. Todo seguido, sin umbrales: a 1,31 m no iba y a 1,29 iba entera, y la mano entraba y salía de golpe)
  function cuantoVa(K, S, obj, dl) {
    const L = _S.setFromMatrixPosition(K.a.matrixWorld).distanceTo(_E.setFromMatrixPosition(K.f.matrixWorld)) + _E.distanceTo(_H.setFromMatrixPosition(K.h.matrixWorld)), lis = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    // (y el brazo llega con la palma, no con la muñeca: hasta 10 cm más allá, entera —23 dic 2026—: agachado y con la pelota a mano, la dejaba a medias, a un palmo)
    const da = globalThis.__bajaViejo ? lis((L * 1.08 + 0.15 - S.distanceTo(obj)) / 0.15) : lis((L * 1.08 + 0.42 - S.distanceTo(obj)) / 0.32);
    return lis(Math.max(da * lis((1.45 - dl) / 0.3), Math.min(1, Math.max(0, (0.75 - dl) / 0.35))));
  }
  // (LA MANO Y LA MUÑECA EN EL GOLPE. El autor, 9 dic 2026, noche: «Importante cómo se coloca la mano y la muñeca a la hora del golpeo,
  // porque en cada golpeo la mano se coloca de diferentes maneras», con tres fotos de pelotaris pegando de abajo: el brazo junto al
  // costado, la palma de cara al frontis y algo hacia arriba, los dedos hacia abajo y la mano en cuna, con la pelota en el taco y la
  // base de los dedos. Medido en partido —tools/pelota-golpe-mano.mjs, con la palma ya bien medida, palmaHuesos—: la palma llegaba a
  // la pelota mirando 40-60° al suelo, y en la sotamano de lado o hacia atrás. Ahora, en las últimas décimas antes de tocarla y en el
  // golpe, la mano gira lo justo para que la palma mire hacia donde sale la pelota —el frontis—, más o menos hacia arriba según el
  // golpe (MANO_GOLPE: grados hacia arriba y hacia la derecha del frontón); los dedos, hacia donde los lleve el antebrazo. La muñeca,
  // dentro de lo que dobla una de verdad (MUNECA: hacia atrás, hacia la palma, de lado y girando sobre el antebrazo); si no llega, se
  // queda en el tope. Sin esto: __sinMuneca)
  // (la palma que pide cada golpe: grados hacia arriba y hacia la derecha del frontón)
  // (y en los golpes de abajo y de media altura, como en todas las fotos de golpes de verdad que ha pasado el autor —la derecha baja de
  // Kutxabank, la izquierda baja de Baiko, las tres del 9 dic—: el brazo hacia abajo y delante, casi recto, con la flexura del codo hacia el
  // frontis —la punta del codo atrás— y el antebrazo girado hacia fuera, con su cara de dentro hacia delante; la palma de cara a la pelota,
  // algo hacia arriba, en cuna y los dedos hacia abajo. «abajo»: el codo atrás —polo de manoA— y el antebrazo puede girar hasta 70°)
  const MANO_GOLPE = {
    Low: { arr: 30, abajo: true }, BotePronto: { arr: 30, abajo: true }, SaqueG: { arr: 25, abajo: true }, Saque: { arr: 25, abajo: true },   // (la sotamano y el saque: de abajo arriba, la mano debajo de la pelota)
    Hit: { arr: 20, abajo: true },                                                         // (la derecha y la izquierda, a media altura: de cara al frontis, algo hacia arriba —la pelota sale subiendo—)
    High: { arr: -5 }, Besagain: { arr: 0 }, Volea: { arr: 5 },                            // (por encima del hombro y de aire: de frente)
    Gancho: { arr: -20, der: 35 },                                                         // (el gancho de izquierda: por encima de la pelota, cruzando hacia la derecha)
    Dejada: { arr: 40, abajo: true }, DejadaBaja: { arr: 45, abajo: true },                // (la dejada: blanda, la mano debajo)
    Cortada: { arr: -15 },
  };
  // (la muñeca de un pelotari al pegar: firme y poco doblada —hacia atrás, hacia la palma y de lado—; y el antebrazo, girando sobre su eje
  // como mucho «giro» grados sobre como lo traía el movimiento. El autor, 9 dic 2026, noche: «recuerda no modificar ni deformar los
  // brazos… el húmero, el cúbito y el radio no se deforman. El antebrazo sí que puede girar, igual que el codo y la muñeca, pero no
  // deformarse». Con la mano girada sobre el antebrazo hasta 90°, la piel del antebrazo del cuerpo nuevo se retorcía y se estrechaba
  // junto a la muñequera; aguanta unos 35° —palmaFuera—. Y girando el brazo entero desde el hombro se retorcía la del bíceps —los huesos de
  // giro, girosCuerpo.js—: no se hace. Y con la muñeca doblada 35-46° el antebrazo parecía torcido —el autor: «tengo la sensación de que el
  // antebrazo está torcido o modificado»—: la piel de la muñeca se dobla con el antebrazo. Así que muy poco: la mano se coloca sobre todo
  // con el brazo tal como viene. Al llevar luego la muñeca a la pelota el antebrazo se mueve un poco y la muñeca acaba algo más doblada.
  // Medido en un partido entero —tools/pelota-golpe-mano.mjs, RETORCIDO y «dobla»—)
  const MUNECA = { atras: 10, palma: 12, lado: 6, giro: 15 };
  // LA MUÑECA, DENTRO DE LO QUE DOBLA UNA MUÑECA (16 dic 2026, noche; el autor, con una captura del rival de cerca, con la pelota en la mano y la
  // mano doblada más de 100° sobre el antebrazo: «ese movimiento de muñecas imposible en un ser humano»; y antes: «que todos los movimientos
  // estén bajo control, que en ningún momento… hagan cosas que no son de cuerpo humano»). Cada cosa que mueve el brazo —llevar la pelota,
  // botarla, pasarla, llevar la mano al golpe— deja la mano como venía en el mundo o la gira a su manera, y la muñeca se quedaba con lo que
  // sobrara, sin tope. Al final de todo, ya con los dos brazos puestos y antes de decir dónde va la pelota que lleva, cada muñeca se mide
  // contra su antebrazo —hacia la palma, hacia atrás y de lado— y, si pasa de lo que dobla una persona, la mano vuelve hasta el tope: 75°
  // hacia la palma, 65° hacia atrás, 28° de lado. Dentro de eso no se toca nada. Sin esto: __sinMunecaMax
  const MUNECA_MAX = { palma: 75 * Math.PI / 180, atras: 65 * Math.PI / 180, lado: 28 * Math.PI / 180 };
  const _wA = new THREE.Vector3(), _wB = new THREE.Vector3(), _wD = new THREE.Vector3(), _wN = new THREE.Vector3(), _wS = new THREE.Vector3(), _wT = new THREE.Vector3(), _wQ = new THREE.Quaternion(), _wQ2 = new THREE.Quaternion(), _wQ3 = new THREE.Quaternion();
  function munecaHumana(K, pal) {
    if (!K || !pal?.d || !pal?.n || globalThis.__sinMunecaMax) return;
    K.f.getWorldPosition(_wA); K.h.getWorldPosition(_wB); _wB.sub(_wA); if (_wB.lengthSq() < 1e-8) return; _wB.normalize();   // (el antebrazo, del codo a la muñeca)
    K.h.getWorldQuaternion(_wQ); _wD.copy(pal.d).applyQuaternion(_wQ).normalize(); _wN.copy(pal.n).applyQuaternion(_wQ); _wN.addScaledVector(_wD, -_wN.dot(_wD)); if (_wN.lengthSq() < 1e-8) return; _wN.normalize(); _wS.crossVectors(_wN, _wD);
    // (el antebrazo visto desde la mano: recta, va por los dedos; doblada hacia la palma, se va hacia el dorso; de lado, hacia el canto)
    const aD = _wB.dot(_wD), aN = _wB.dot(_wN), aS = THREE.MathUtils.clamp(_wB.dot(_wS), -1, 1), dev = Math.asin(aS), flex = Math.atan2(-aN, aD);
    const fl = THREE.MathUtils.clamp(flex, -MUNECA_MAX.atras, MUNECA_MAX.palma), dv = THREE.MathUtils.clamp(dev, -MUNECA_MAX.lado, MUNECA_MAX.lado);
    if (fl === flex && dv === dev) return;
    _wT.copy(_wD).multiplyScalar(Math.cos(dv) * Math.cos(fl)).addScaledVector(_wN, -Math.cos(dv) * Math.sin(fl)).addScaledVector(_wS, Math.sin(dv)).normalize();
    _wQ2.setFromUnitVectors(_wT, _wB); _wQ.premultiply(_wQ2); K.h.parent.getWorldQuaternion(_wQ3).invert(); K.h.quaternion.copy(_wQ3.multiply(_wQ)); K.h.updateMatrixWorld(true);
  }
  const _oF = new THREE.Vector3(), _oR = new THREE.Vector3(), _oA = new THREE.Vector3(), _oB = new THREE.Vector3(), _oW = new THREE.Vector3(), _oE = new THREE.Vector3(), _oH = new THREE.Vector3(), _oFa = new THREE.Vector3(), _oP = new THREE.Vector3();
  const _oN = new THREE.Vector3(), _oD = new THREE.Vector3(), _oQ = new THREE.Quaternion(), _oQt = new THREE.Quaternion(), _oH0 = new THREE.Quaternion(), _oQp = new THREE.Quaternion(), _oQd = new THREE.Quaternion();
  const _mW = new THREE.Matrix4(), _mL = new THREE.Matrix4(), _oLd = new THREE.Vector3(), _oLc = new THREE.Vector3();
  // (la palma —N— y los dedos —D— para el golpe gk con la mano K, en el mundo: los dedos siguen el antebrazo tal como está, con la muñeca
  // doblada lo justo —hasta sus topes— para acercar la palma a la que pide el golpe; y girada sobre el antebrazo hacia ella)
  const manoGolpe = (gk) => { const fam = String(gk || '').replace(/L$/, ''); return MANO_GOLPE[fam] || MANO_GOLPE[fam.replace(/[A-Z][a-z]*$/, '')] || MANO_GOLPE.Hit; };
  // (dónde va el codo en los golpes de abajo: detrás —lejos del frontis—, algo hacia fuera y abajo; así la flexura mira al frontis)
  const _oPolo = new THREE.Vector3(), _oPF = new THREE.Vector3(), _oPS = new THREE.Vector3(), _oPA = new THREE.Vector3(), _oPB = new THREE.Vector3();
  const poloCodo = (K, iz, st) => {
    const g = st.paredes?.g; if (g) { g.updateWorldMatrix(true, false); _oPF.set(0, 0, -1).transformDirection(g.matrixWorld); } else { char.root.getWorldQuaternion(_oQ); _oPF.set(0, 0, 1).applyQuaternion(_oQ); }
    _oPF.y = 0; _oPF.normalize(); const O = iz ? IKR : IKL; if (O) { K.a.getWorldPosition(_oPA); O.a.getWorldPosition(_oPB); _oPS.copy(_oPA).sub(_oPB).setY(0); } else _oPS.set(0, 0, 0);
    if (_oPS.lengthSq() > 1e-6) _oPS.normalize();
    // (los golpes hechos de nuevo el 23 dic 2026 ya traen su codo —atrás y hacia dentro, con la palma al frontis—: a esos no se les pone este; sinPolo)
    return _oPolo.copy(_oPF).negate().addScaledVector(_oPS, 0.5).add(_oPA.set(0, -0.4, 0)).normalize();
  };
  const sinPolo = (gk) => PROPIOS.has(String(gk || ''));
  const manoObj = (gk, st, K, N, D) => {
    const M = manoGolpe(gk), g = st.paredes?.g;
    if (g) { g.updateWorldMatrix(true, false); _oF.set(0, 0, -1).transformDirection(g.matrixWorld); _oR.set(1, 0, 0).transformDirection(g.matrixWorld); }
    else { char.root.getWorldQuaternion(_oQ); _oF.set(0, 0, 1).applyQuaternion(_oQ); _oR.set(-1, 0, 0).applyQuaternion(_oQ); }   // (sin frontón, hacia donde mira; en Mixamo, +Z y su derecha −X)
    _oF.y = 0; _oF.normalize(); _oR.y = 0; _oR.normalize();
    let a = (M.arr || 0) * Math.PI / 180; const b = (M.der || 0) * Math.PI / 180;
    N.copy(_oF).multiplyScalar(Math.cos(b)).addScaledVector(_oR, Math.sin(b));
    // (ya golpeada, hacia donde sale de verdad: a la pared, al ancho, alta o baja —match.js, st.sale—; poco a poco en las primeras centésimas,
    // desde la que se esperaba; la altura, entre la del golpe y la de la salida)
    const S = st.sale, sk = S ? Math.min(1, Math.max(0, st.saleK ?? 1)) : 0;
    if (sk > 0) { _oA.set(S.x, 0, S.z); if (_oA.lengthSq() > 1e-6) { _oA.normalize(); N.lerp(_oA, sk); } a += sk * 0.5 * (Math.asin(Math.max(-1, Math.min(1, S.y))) - a); }
    N.y = 0; if (N.lengthSq() < 1e-6) N.copy(_oF); N.normalize().multiplyScalar(Math.cos(a)).setY(Math.sin(a)).normalize();
    char.root.updateMatrixWorld(true); K.f.getWorldPosition(_oE); K.h.getWorldPosition(_oH); _oFa.copy(_oH).sub(_oE).normalize();
    // (la parte de la palma que se puede conseguir girando el antebrazo —de canto a él— y lo que falta, con la muñeca)
    const s0 = N.dot(_oFa); _oP.copy(N).addScaledVector(_oFa, -s0); if (_oP.lengthSq() < 1e-6) return false; _oP.normalize();
    const e = Math.max(-MUNECA.palma, Math.min(MUNECA.atras, Math.asin(Math.max(-1, Math.min(1, s0))) * 180 / Math.PI)) * Math.PI / 180;
    N.copy(_oP).multiplyScalar(Math.cos(e)).addScaledVector(_oFa, Math.sin(e));
    D.copy(_oFa).multiplyScalar(Math.cos(e)).addScaledVector(_oP, -Math.sin(e));
    return true;
  };
  // (cuánto se pasa la muñeca de sus topes con la mano en Q —en el mundo— respecto al antebrazo —_oFa—, y lo que gira sobre él respecto a
  // como venía —_oH0—; en grados, 0 si no se pasa)
  let giroLim = MUNECA.giro;
  const gradoS = (x) => Math.asin(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
  const pasaMuneca = (pal, Q, info) => {
    _oA.copy(pal.n).applyQuaternion(Q); _oB.copy(_oLd).applyQuaternion(Q); _oW.crossVectors(_oA, _oB);
    const ext = gradoS(_oA.dot(_oFa)), lado = gradoS(_oW.dot(_oFa));
    _oQd.copy(_oH0).invert().premultiply(Q); const tw = Math.abs(2 * Math.atan2(_oQd.x * _oFa.x + _oQd.y * _oFa.y + _oQd.z * _oFa.z, _oQd.w)) * 180 / Math.PI, giro = Math.min(tw, 360 - tw);
    if (info) Object.assign(info, { ext: Math.round(ext), lado: Math.round(lado), giro: Math.round(giro) });
    return Math.max(0, ext - MUNECA.atras) + Math.max(0, -ext - MUNECA.palma) + Math.max(0, Math.abs(lado) - MUNECA.lado) + Math.max(0, giro - giroLim - 1);
  };
  // (gira la mano hacia la palma N y los dedos D —en el mundo—, k de 0 a 1, lo más que se pueda sin pasarse de los topes de la muñeca —o
  // sin pasarse más de lo que ya venía—)
  function orientaMano(K, pal, N, D, k, giroMax = MUNECA.giro) {
    if (!K || !pal || !(k > 0.01) || globalThis.__sinMuneca) return; giroLim = giroMax;
    char.root.updateMatrixWorld(true); K.h.getWorldQuaternion(_oH0);
    K.f.getWorldPosition(_oE); K.h.getWorldPosition(_oH); _oFa.copy(_oH).sub(_oE); if (_oFa.lengthSq() < 1e-8) return; _oFa.normalize();
    _oLd.copy(pal.d).addScaledVector(pal.n, -pal.d.dot(pal.n)).normalize(); _oLc.crossVectors(_oLd, pal.n);
    _oW.crossVectors(D, N); _mW.makeBasis(D, N, _oW); _mL.makeBasis(_oLd, pal.n, _oLc).transpose(); _mW.multiply(_mL); _oQt.setFromRotationMatrix(_mW);
    // (lo que pide girar el antebrazo sobre su eje, como mucho MUNECA.giro; lo que dobla la muñeca, entero, y luego sus topes)
    _oQd.copy(_oH0).invert().premultiply(_oQt); if (_oQd.w < 0) _oQd.set(-_oQd.x, -_oQd.y, -_oQd.z, -_oQd.w);
    { const p = _oQd.x * _oFa.x + _oQd.y * _oFa.y + _oQd.z * _oFa.z; _oQp.set(_oFa.x * p, _oFa.y * p, _oFa.z * p, _oQd.w);
      if (_oQp.lengthSq() > 1e-12) { _oQp.normalize(); const tw = 2 * Math.atan2(p >= 0 ? Math.hypot(_oQp.x, _oQp.y, _oQp.z) : -Math.hypot(_oQp.x, _oQp.y, _oQp.z), _oQp.w), lim = giroMax * Math.PI / 180;
        _oQd.multiply(_oQp.invert()); if (Math.abs(tw) > 1e-4) _oQd.multiply(_oQp.setFromAxisAngle(_oFa, Math.max(-lim, Math.min(lim, tw)))); } }
    _oQt.copy(_oQd).multiply(_oH0);
    const v0 = pasaMuneca(pal, _oH0); let lo = 0, hi = Math.min(1, k), tf = hi;
    _oQ.slerpQuaternions(_oH0, _oQt, hi);
    if (pasaMuneca(pal, _oQ) > v0 + 0.5) { for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; _oQ.slerpQuaternions(_oH0, _oQt, m); if (pasaMuneca(pal, _oQ) > v0 + 0.5) hi = m; else lo = m; } tf = lo; _oQ.slerpQuaternions(_oH0, _oQt, lo); }
    if (globalThis.__munDbg) { const iF = {}, iT = {}; pasaMuneca(pal, _oQt, iT); pasaMuneca(pal, _oQ, iF); char._munDbg = { k: +k.toFixed(2), t: +tf.toFixed(2), ang: Math.round(2 * Math.acos(Math.min(1, Math.abs(_oQd.copy(_oH0).invert().premultiply(_oQt).w))) * 180 / Math.PI), pide: iT, queda: iF }; }
    K.h.parent.getWorldQuaternion(_oQp); K.h.quaternion.copy(_oQp.invert().multiply(_oQ)); K.h.updateMatrixWorld(true);
  }
  // (DÓNDE VA LA MUÑECA PARA TOCAR LA PELOTA CON LA PALMA YA GIRADA COMO EN EL GOLPE —24 dic 2026—: aPalma lo cuenta con la mano como está en esa
  // imagen, y al pegar la palma gira hacia el frontis —orientaMano—: en los golpes de abajo, 80° o más, y con ese giro la muñeca tiene que ir 6-9 cm más
  // abajo y más atrás. En el saque el cuerpo se agachaba para la mano sin girar y luego el brazo no llegaba: le faltaban 4 cm aun con la pelota a mano.
  // Se gira un momento, se mide y se deja como estaba. Solo en el saque —bajaAPor—: en los demás golpes al cuerpo lo arrima match.js con su muelle, y
  // agachándolo con esta cuenta el codo de la derecha se quedaba encogido —tools/prueba-posturas.mjs, P3: de 4 a 15 golpes de 280—. __bajaSinGirar: como antes)
  const _agN = new THREE.Vector3(), _agD = new THREE.Vector3(), _agQ = new THREE.Quaternion();
  const aPalmaGirada = (K, pal, bola, r, gk, st) => {
    if (!pal || globalThis.__sinMuneca || globalThis.__bajaSinGirar || !manoObj(gk, st, K, _agN, _agD)) return aPalma(K, pal, bola, r);
    _agQ.copy(K.h.quaternion); orientaMano(K, pal, _agN, _agD, 1, manoGolpe(gk).abajo ? 70 : MUNECA.giro); const T = aPalma(K, pal, bola, r); K.h.quaternion.copy(_agQ); K.h.updateMatrixWorld(true); return T;
  };
  // (EL CODO DEL BRAZO QUE ARMA, DOBLADO. El autor, 9 dic 2026, noche, con un vídeo del partido: «de repente el rival se le pone el brazo
  // extendido y no se le dobla ni nada». Medido —tools/pelota-golpe-mano.mjs—: en cada derecha, el brazo armado iba recto —el codo a más
  // de 160°— casi medio segundo. Como un pelotari de verdad, el brazo arma con el codo doblado y se estira al bajar, como un látigo, hasta
  // llegar recto a la pelota; y mientras espera armado, no se queda de palo: se mueve un poco. Con la mano a su sitio por el hombro, solo
  // acortando el brazo —el codo, hacia donde ya iba—; después del golpe, el del movimiento. SIN=__sinCodoArmado, como antes)
  const CODO = { flex: 38, vive: 4, tau: 0.07 }; let codoK = 0, codoLado = null;
  function codoArmado(st, dt) {
    const g = char._ge, G = g && GE?.[g.n];
    let obj = 0, lado = codoLado;
    if (G && g.n !== 'SaqueG' && !st.estirada && !globalThis.__sinCodoArmado && (g.fase === 'arma' || g.fase === 'baja' || g.fase === 'pasa')) {
      const lis = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, ta = Math.max(0.01, G.arma), ti = Math.max(ta + 0.01, G.imp);
      const f = g.fase === 'arma' ? lis(g.t / ta) : 1 - lis((g.t - ta) / (ti - ta));
      const vive = g.fase === 'arma' && g.t >= ta * 0.98 ? CODO.vive * Math.sin((char._codoT = (char._codoT || 0) + dt) * 2 * Math.PI * 1.3) : 0;
      obj = Math.max(0, (CODO.flex + vive) * f) * Math.min(1, g.k) * (g.kb ?? 1);
      lado = /L$/.test(g.n) || /^Gancho/.test(g.n) ? 'L' : 'R';
    }
    codoK = dt > 0 ? codoK + (obj - codoK) * (1 - Math.exp(-dt / CODO.tau)) : codoK;
    if (lado !== codoLado && obj > 0) { codoLado = lado; codoK = Math.min(codoK, obj); }
    if (codoK < 0.5 || !codoLado) return;
    const K = codoLado === 'L' ? IKL : IKR; if (!K) return;
    char.root.updateMatrixWorld(true); K.a.getWorldPosition(_S); K.f.getWorldPosition(_E); K.h.getWorldPosition(_H);
    const L1 = _S.distanceTo(_E), L2 = _E.distanceTo(_H); if (L1 < 1e-4 || L2 < 1e-4) return;
    const ang = (_d1.copy(_S).sub(_E).normalize()).angleTo(_d2.copy(_H).sub(_E).normalize()) * 180 / Math.PI;   // (el codo ahora: 180, recto)
    const quiere = 180 - codoK; if (ang <= quiere + 0.5) return;
    const th = quiere * Math.PI / 180, r = Math.sqrt(Math.max(1e-6, L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(th)));
    _n.copy(_H).sub(_S); const l0 = _n.length(); if (l0 < 1e-4) return;
    manoA(K, _n.multiplyScalar(r / l0).add(_S), 1);
  }
  // la mano de un brazo, a un punto del mundo (con peso k): dos huesos, el codo hacia donde ya iba; si no llega, estirado hacia él
  // (LA BISAGRA DEL CODO. El autor, 9 dic 2026, noche: «tienes que tener muy claro cómo está toda la musculatura, la parte interior del
  // codo, la parte exterior del codo, cómo está todo orientado para que todo tenga un sentido biomecánico real». El codo es una bisagra:
  // el antebrazo solo se dobla hacia la flexura, alrededor de un eje fijo en el húmero. Medido en un partido entero
  // (tools/pelota-golpe-mano.mjs, ANATOMÍA): el brazo libre, que no toca esto, se doblaba de lado como mucho 12°; el que pega, al llevar la
  // mano a la pelota, más de 15° en un tercio de las imágenes y hasta 83°: la mano llegaba a su sitio, pero el codo se doblaba de lado,
  // como no se dobla ninguno, y el brazo parecía torcido. Ahora, después de llevar la mano, el húmero gira sobre sí mismo —en el hombro—
  // lo justo para que su bisagra quede de canto al plano del brazo, y el antebrazo vuelve a apuntar a la muñeca: el codo, solo doblado
  // hacia su flexura. El eje, sacado del reposo del esqueleto —en cruz, con la flexura hacia delante—. Sin esto: __sinBisagra)
  const BIS = new Map(), _bS = new THREE.Vector3(), _bE = new THREE.Vector3(), _bW = new THREE.Vector3(), _bU = new THREE.Vector3(), _bF = new THREE.Vector3(), _bP = new THREE.Vector3(), _bH = new THREE.Vector3(), _bQ = new THREE.Quaternion(), _bQ2 = new THREE.Quaternion();
  const ejeCodo = (K) => {
    if (BIS.has(K.a)) return BIS.get(K.a); let e = null, sk = null;
    char.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.includes(K.a) && o.skeleton.bones.includes(K.f)) sk = o.skeleton; });
    if (sk) { const M = (b) => sk.boneInverses[sk.bones.indexOf(b)].clone().invert(), pa = new THREE.Vector3().setFromMatrixPosition(M(K.a)), u = new THREE.Vector3().setFromMatrixPosition(M(K.f)).sub(pa).normalize(), qa = new THREE.Quaternion();
      M(K.a).decompose(new THREE.Vector3(), qa, new THREE.Vector3());
      const c = new THREE.Vector3(0, 0, 1).addScaledVector(u, -u.z); if (c.lengthSq() > 1e-6) e = u.clone().cross(c.normalize()).normalize().applyQuaternion(qa.invert()); }
    BIS.set(K.a, e); return e;
  };
  function bisagra(K, k = 1) {
    if (!K || globalThis.__sinBisagra || !(k > 0.01)) return; const hL = ejeCodo(K); if (!hL) return;
    char.root.updateMatrixWorld(true); K.a.getWorldPosition(_bS); K.f.getWorldPosition(_bE); K.h.getWorldPosition(_bW);
    _bU.copy(_bE).sub(_bS).normalize(); _bF.copy(_bW).sub(_bE).normalize(); _bP.crossVectors(_bU, _bF); const sn = _bP.length();
    if (sn < 0.14) return;   // (casi recto —menos de 8°—: no hay plano del brazo; y hasta 20°, poco a poco)
    _bP.divideScalar(sn); K.a.getWorldQuaternion(_bQ); _bH.copy(hL).applyQuaternion(_bQ); _bH.addScaledVector(_bU, -_bH.dot(_bU)); if (_bH.lengthSq() < 1e-6) return; _bH.normalize();
    const lim = 75 * Math.PI / 180, b = Math.max(-lim, Math.min(lim, Math.atan2(_bW.copy(_bH).cross(_bP).dot(_bU), _bH.dot(_bP)))) * Math.min(1, (sn - 0.14) / 0.2) * Math.min(1, k);
    if (Math.abs(b) < 1e-3) return;
    _bQ2.setFromAxisAngle(_bU, b).multiply(_bQ); K.a.parent.getWorldQuaternion(_bQ); K.a.quaternion.copy(_bQ.invert().multiply(_bQ2)); K.a.updateMatrixWorld(true);
    // (el codo no se ha movido —está en el eje del giro—: el antebrazo, otra vez hacia donde apuntaba)
    K.f.getWorldPosition(_bE); K.h.getWorldPosition(_bW); gira(K.f, _bW.sub(_bE).normalize(), _bF.clone());
  }
  const _maQ = new THREE.Quaternion(), _maP = new THREE.Quaternion();
  const _dqA = new THREE.Quaternion();   // (los dedos que se abren al tocar la pelota: golpeMano)
  // (polo: hacia dónde se quiere el codo —una dirección en el mundo, desde el hombro— y cuánto, kp; sin él, donde lo trae el movimiento)
  const _maU = new THREE.Vector3();
  function manoA(K, obj, k, fijaMano = false, polo = null, kp = 0) {
    if (!K) return;
    char.root.updateMatrixWorld(true);
    if (fijaMano) { K.h.getWorldQuaternion(_maQ); manoA(K, obj, k, false, polo, kp); K.h.parent.updateWorldMatrix(true, false); K.h.parent.getWorldQuaternion(_maP); K.h.quaternion.copy(_maP.invert().multiply(_maQ)); K.h.updateMatrixWorld(true); return; }
    K.a.getWorldPosition(_S); K.f.getWorldPosition(_E); K.h.getWorldPosition(_H);
    const L1 = _S.distanceTo(_E), L2 = _E.distanceTo(_H); if (L1 < 1e-4 || L2 < 1e-4) return;
    _n.copy(obj).sub(_S); let dist = _n.length(); if (dist < 1e-4) return; _n.divideScalar(dist);
    // (LA MANO, LA PARTE k DEL CAMINO —22 dic 2026; el autor, en el ordenador: «había muchísimos parpadeos»—. Con k a medias se calculaba el brazo
    // entero en la pelota y se mezclaban los giros del hombro y del codo; con el brazo atrás y la pelota delante, casi a media vuelta, la mezcla
    // cambiaba de lado de una imagen a la siguiente y la mano saltaba hasta 70 cm. Ahora lo que se reparte es el camino de la mano alrededor del
    // hombro, y el brazo va detrás; y el codo se queda en el plano en que ya se doblaba —girado con la mano—, no en el que saliera de proyectarlo)
    _d1.copy(_H).sub(_S); const dh = _d1.length(); if (dh < 1e-4) return; _d1.divideScalar(dh);
    if (k < 1) { _qa.setFromUnitVectors(_d1, _n); _qb.identity().slerp(_qa, Math.max(0, k)); _n.copy(_d1).applyQuaternion(_qb); dist = dh + (dist - dh) * Math.max(0, k); }
    // (EL CODO NO SE CIERRA MÁS QUE EL DE UNA PERSONA —16 dic 2026, noche; el autor: «que todos los movimientos estén bajo control, que en ningún
    // momento se descontrolen o hagan cosas que no son de cuerpo humano»—. Medido en un peloteo de 14 golpes (tools/pelota-golpe-mano.mjs,
    // ANATOMÍA): al llevar la mano a una pelota que pasaba pegada al hombro, el antebrazo se plegaba entero sobre el brazo —el codo, a 172-179°;
    // una persona lo cierra unos 145°— y al soltarla saltaba 109° en una imagen. Aquí no había tope: la mano iba hasta el mismo hombro. Ahora,
    // como en los movimientos horneados (pelotaMoves.js, codoMax): 140° en el cuerpo nuevo, 150° en el de siempre; si la pelota queda más
    // cerca, la mano se queda a esa distancia del hombro, en su misma dirección)
    // (y en el golpe que lo pide —el gancho, SITIO.codo—, alrededor del contacto, más abierto todavía: el brazo largo, como en su golpe, aunque la pelota
    // pase pegada al hombro; la pelota sale de la palma igual —match.js, IMAN—. K.codo, golpeMano)
    const dMin = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(Math.max(GE ? 40 : 30, K.codo || 0) * Math.PI / 180));
    const d = Math.min(L1 + L2 - 1e-3, Math.max(globalThis.__sinCodoMax ? Math.abs(L1 - L2) + 1e-3 : Math.min(dMin, dh), dist)), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    // (con el brazo casi recto no hay plano: manda la bisagra del codo, hacia el lado contrario de la flexura)
    _u.copy(_E).sub(_S); const hL = ejeCodo(K); if (hL) { K.a.getWorldQuaternion(_qa); _maU.copy(_u).divideScalar(L1).cross(_d2.copy(hL).applyQuaternion(_qa)); _u.addScaledVector(_maU, 0.03 * L1); }
    _u.addScaledVector(_d1, -_u.dot(_d1)).applyQuaternion(_qa.setFromUnitVectors(_d1, _n)); _u.addScaledVector(_n, -_u.dot(_n)); if (_u.lengthSq() < 1e-8) _u.set(0, -1, 0).addScaledVector(_n, _n.y); _u.normalize();
    // (hacia el polo, girando alrededor de la línea del hombro a la mano, no en línea recta: con el codo al otro lado, la recta pasaba por el medio y saltaba)
    if (polo && kp > 0.01) { _maU.copy(polo).addScaledVector(_n, -polo.dot(_n)); if (_maU.lengthSq() > 1e-6) { _maU.normalize(); _u.applyQuaternion(_qa.setFromAxisAngle(_n, Math.min(1, kp) * Math.atan2(_d2.crossVectors(_u, _maU).dot(_n), _u.dot(_maU)))); } }
    // el codo nuevo y la mano nueva
    _d1.copy(_E).sub(_S).normalize(); _d2.copy(_n).multiplyScalar(a).addScaledVector(_u, h).normalize();
    gira(K.a, _d1, _d2);
    K.f.getWorldPosition(_E); K.h.getWorldPosition(_H);
    _d1.copy(_H).sub(_E).normalize(); _d2.copy(_S).addScaledVector(_n, d).sub(_E).normalize();
    gira(K.f, _d1, _d2);
    bisagra(K, k);
  }
  // (la mano que toca la pared, a su superficie, doblando el codo lo que haga falta; _sinParedes)
  const _mpO = new THREE.Vector3();
  char.manoPared = (lado, d) => { const K = lado === 'Left' ? IKL : IKR; if (!K) return; const codo = K.codo; K.codo = 0; K.h.getWorldPosition(_mpO).add(d); manoA(K, _mpO, 1, true); K.codo = codo; };
  // (y el codo que la toca, girado alrededor de la línea del hombro a la mano —que se queda donde está— lo justo para salir lo que dice d)
  const _cpS = new THREE.Vector3(), _cpN = new THREE.Vector3(), _cpU = new THREE.Vector3(), _cpV = new THREE.Vector3(), _cpQ = new THREE.Quaternion(), _cpH = new THREE.Quaternion(), _cpP = new THREE.Quaternion();
  char.codoPared = (lado, d) => { const K = lado === 'Left' ? IKL : IKR, e = d.length(); if (!K || e < 1e-5) return; const wn = _cpV.copy(d).divideScalar(e);
    K.a.getWorldPosition(_cpS); K.h.getWorldPosition(_cpN).sub(_cpS); if (_cpN.lengthSq() < 1e-6) return; _cpN.normalize();
    K.f.getWorldPosition(_cpU).sub(_cpS); _cpU.addScaledVector(_cpN, -_cpU.dot(_cpN)); const h = _cpU.length(); if (h < 1e-3) return; _cpU.divideScalar(h);
    wn.addScaledVector(_cpN, -wn.dot(_cpN)); const l = wn.length(); if (l < 0.05) return; wn.divideScalar(l);
    const c0 = Math.min(1, Math.max(-1, _cpU.dot(wn))), c1 = Math.min(1, c0 + e / (h * l)), g = Math.acos(c0) - Math.acos(c1); if (g < 1e-4) return;
    // (Y POR EL LADO EN QUE YA IBA —26 dic 2026, tools/prueba-ritmo.mjs R5 y R13—. Hay dos sitios donde el codo sale lo mismo de la pared: a un lado y a otro de la
    // línea que va hacia fuera. Se iba al más cercano, y con el codo apuntando casi de lleno hacia la pared —el brazo largo del gancho, pegado a la pared
    // izquierda, cuando la mano se dobla contra ella— los dos quedan igual de lejos: de una imagen a otra salía por arriba o por abajo, 30-37 cm de golpe con
    // la mano quieta —el antebrazo, a 33-49 m/s; una puerta de cada cinco—. Ahora, si en la imagen anterior ya lo sacó por un lado, sigue por ese mientras
    // el codo apunte hacia la pared; si viene claro por el otro, por el otro. __codoLados: como antes)
    const sen = _cpS.crossVectors(wn, _cpU).dot(_cpN), natural = sen < 0 ? -1 : 1, viva = K.cpN === (char._paredN || 0) - 1 && !globalThis.__codoLados;
    const ladoC = viva && (c0 < 0 || K.cpL === natural) ? K.cpL : natural; K.cpL = ladoC; K.cpN = char._paredN || 0;
    // (el ángulo del codo desde esa línea, th0; adonde va, ladoC·th1; el giro, por el camino corto)
    let giro = ladoC * Math.acos(c1) - Math.atan2(sen, c0); if (giro > Math.PI) giro -= 2 * Math.PI; else if (giro < -Math.PI) giro += 2 * Math.PI;
    K.h.getWorldQuaternion(_cpH); K.a.getWorldQuaternion(_cpP); _cpQ.setFromAxisAngle(_cpN, giro).multiply(_cpP);
    K.a.quaternion.copy(K.a.parent.getWorldQuaternion(_cpP).invert().multiply(_cpQ)); K.a.updateMatrixWorld(true);
    K.h.quaternion.copy(K.h.parent.getWorldQuaternion(_cpP).invert().multiply(_cpH)); K.h.updateMatrixWorld(true); };
  // tus brazos (la pelota en casa, con la cámara: st.cuerpo, de camaraCuerpo.js, brazos): cada hueso del brazo de tu
  // pelotari apunta hacia donde apunta el tuyo, en su cuerpo (x a su derecha, y arriba, z hacia delante; en Mixamo mira a +Z
  // y su derecha es −X), mezclado sobre la animación y con entrada y salida suaves. Agachado, el tronco se dobla
  let kCu = 0, cuU = null; const _qr = new THREE.Quaternion();
  const enMundo = (v, out) => out.set(-v[0], v[1], v[2]).applyQuaternion(char.root.getWorldQuaternion(_qr)).normalize();
  function brazosCuerpo(cu, dt) {
    kCu = cu ? Math.min(1, kCu + dt * 4) : Math.max(0, kCu - dt * 2.5); if (cu) cuU = cu; if (kCu <= 0.001 || !cuU) return;
    if (sp && cuU.agachado > 0.02) turn(sp, X, cuU.agachado * 0.38 * kCu);
    char.root.updateMatrixWorld(true);
    for (const [s, K] of [['R', IKR], ['L', IKL]]) {
      const b = cuU[s]; if (!K || !b) continue;
      _q0.copy(K.a.quaternion); _q1.copy(K.f.quaternion);
      K.a.getWorldPosition(_S); K.f.getWorldPosition(_E); _d1.copy(_E).sub(_S).normalize(); gira(K.a, _d1, enMundo(b.a, _d2));
      if (b.f) { K.f.getWorldPosition(_E); K.h.getWorldPosition(_H); _d1.copy(_H).sub(_E).normalize(); gira(K.f, _d1, enMundo(b.f, _d2)); }
      const k = kCu * 0.92; K.a.quaternion.slerpQuaternions(_q0, K.a.quaternion.clone(), k); K.f.quaternion.slerpQuaternions(_q1, K.f.quaternion.clone(), k); K.a.updateMatrixWorld(true);
    }
  }
  char.post = (c, dt) => {
    const st = get(); if (!st) return;
    // (el sitio donde tocará la pelota, guardado en el estado de esta imagen: el partido lo da en un vector que reutiliza y la repetición
    // copia el estado de cada imagen sin copiar el vector, así que en la repetición todas las imágenes llevaban el sitio del último golpe y
    // la mano iba hacia otra parte; con su copia, cada imagen lleva el suyo. 9 dic 2026, noche)
    if (st.cpW && !st._cpW) st._cpW = st.cpW.clone();
    // el cansancio se ve: el pelotari se encorva (más parado y entre tanto y tanto, como quien apoya las manos en las
    // rodillas) y respira deprisa, el pecho subiendo y bajando; la cabeza se levanta un poco para seguir mirando al frente
    fat += (Math.max(0, Math.min(1, st.tired || 0)) - fat) * Math.min(1, dt * 2.5);
    if (fat > 0.02) {
      // (la respiración, a su ritmo: de 0,55 a 1 por segundo, como quien recupera el aire —antes de 1,2 a 2,5 por segundo, un jadeo que
      // movía pecho y cabeza a sacudidas, y sentado en el descanso se veía como un tic—)
      resp += dt * (0.55 + fat * 0.45) * Math.PI * 2;
      const quieto = Math.max(0, 1 - (st.speed || 0) / 2.5), doblado = fat * (0.2 + 0.3 * quieto + (st.entre ? 0.4 : 0)), aire = Math.sin(resp) * 0.09 * fat;
      if (sp) turn(sp, X, doblado * 0.5);
      if (ch) turn(ch, X, doblado * 0.5 + aire);
      if (nk) turn(nk, X, -doblado * 0.45 - aire * 0.7);
    }
    // EL GOLPE, DESDE ANTES DEL CONTACTO. El autor, 2 dic 2026: «en los golpeos el cuerpo gira un poco desde la cadera, que
    // es ahí donde se hace la fuerza… me falta fluidez y limpieza en los movimientos… tiene que ser todo orgánico y fluido y
    // coherente con los golpes». Antes, al pegar, el armado se quitaba de golpe y el clip empezaba en el impacto: del brazo
    // atrás al brazo delante en una sola imagen, sin que se viera la cadera tirar del cuerpo. Ahora, cuando el partido sabe
    // cuánto falta para tocar la pelota (st.tc), el cuerpo recorre la bajada de ese golpe (char.preGolpe: del armado al
    // impacto, la cadera gira, el tronco la sigue y el brazo baja el último) con el ritmo justo para llegar al impacto a la
    // vez que ella, empiece cuando empiece: siempre desde el armado, sin saltarse nada. Va encima de las piernas como el
    // armado (si aún corre, las piernas siguen corriendo). Al pegar, el clip del golpe sigue desde el impacto, que es donde
    // acaba la bajada. Y si no se sabe a tiempo, el armado se quita en unas centésimas, no en una imagen
    const golpeando = st.swing >= 0 && st.swing < 0.3;
    // (en la imagen en que se pega, el clip del golpe aún no ha entrado —lo pide doAct después—: el armado se queda como
    // está, y se va desde la siguiente, ya encima del golpe. Si no, esa imagen enseñaba la carrera o la espera de debajo)
    const golpeVa = golpeando && !!c.oneShot?.golpe;
    if (!golpeando || golpeVa) w += ((st.swing >= 0 ? 0 : st.wind || 0) - w) * Math.min(1, dt * (golpeando ? 14 : st.arma === 'Saque' ? 7 : 10));   // (el armado del saque, algo más pausado)
    if (ARB) {
      // (el armado que se quita al golpear es el que tenía puesto, aunque el partido ya diga otro: en el saque, tras el
      // golpe ya no se saca)
      if (!golpeando && !pre && st.swing < 0) armUlt = ARB[st.arma] ? st.arma : 'Hit';
      // (el saque: se planta al botarla y va casi parado; las piernas del armado entran ya, aunque aún se mueva un poco)
      // (y las piernas del golpe, solo parado del todo: a 0,8 m/s ya mandan las de la carrera —antes, hasta 1,5—; el saque, que
      // se da corriendo, como estaba)
      // (y suave: al frenar para pegar, la velocidad baja de 5 m/s a nada en unas imágenes y las piernas del golpe entraban en tres;
      // ahora, siguiendo a la velocidad con una décima de retraso)
      const cual = ARB[armUlt] ? armUlt : 'Hit', quieto0 = Math.max(0, 1 - (st.speed || 0) / (cual === 'Saque' && !(GE?.SaqueG && !globalThis.__saqueParado) ? 3 : GE ? 0.8 : 1.5));   // (el saque del cuerpo nuevo, en marcha: como los demás golpes; abajo)
      // (en la parada del pelotazo —match.js: el tiempo quieto unas imágenes, dt 0—, lo que había: antes se ponía de golpe lo de ese
      // instante —parado del todo— y las piernas del golpe entraban del 44 al 90 % en una imagen, la cadera bajaba 10 cm; 9 dic, tarde)
      quietoS = quietoS == null || !(dt >= 0) || dt > 0.2 ? quieto0 : quietoS + (quieto0 - quietoS) * (1 - Math.exp(-dt / 0.1));
      velS = velS == null || !(dt >= 0) || dt > 0.2 ? (st.speed || 0) : velS + ((st.speed || 0) - velS) * (1 - Math.exp(-dt / 0.1));
      const quieto = quietoS;
      // (el cuerpo nuevo: el golpe entero, golpeEntero. También acaba el que esté haciendo aunque el partido ya no lo pida)
      // (tirándose, la estirada lo hace todo: ni golpe entero, ni bajada, ni armado. El armado seguía mezclándose encima y, con el
      // antebrazo de la estirada a casi media vuelta del suyo, la mezcla cambiaba de lado de una imagen a otra: tirones de 170°)
      if (st.estirada) { ge = null; geFuera = null; pre = null; w = 0; }
      // (el saque también, si el cuerpo trae su golpe entero —SaqueG—: del bote al seguimiento, sin quedarse quieto armado; el
      // autor, 6 dic 2026: «el saque no está bien. Es un poco curioso». Antes, la postura de armado fija hasta el golpe)
      const saqueGE = !!GE?.SaqueG && st.ge?.prep === 'SaqueG';
      const usaGE = !!GE && (!!st.ge || !!ge || !!geFuera) && ((cual !== 'Saque' && !((char.armoSaque || 0) > 0)) || saqueGE || ge?.n === 'SaqueG');
      if (usaGE) { w = 0; pre = null; golpeEntero(st, dt, quieto); }
      ajustaGolpe(st, dt);
      // (la bajada: empieza cuando lo que falta para el contacto cabe en ella)
      if (!usaGE && !pre && PRB && st.preOk && st.tc != null && st.swing < 0) { const n = cual === 'Saque' ? 'SaqueG' : cual, P = PRB[n]; if (P && st.tc <= P.lead) { pre = { P, n, prog: 0, k: w, golpe: false, espera: 0 }; w = 0; } }
      // (si venía armando el saque, el golpe que llega es el del saque: doAct)
      char.armoSaque = cual === 'Saque' && (w > 0.2 || (pre && !pre.golpe)) ? 8 : Math.max(0, (char.armoSaque || 0) - 1);
      if (!usaGE && pre) {
        if (st.swing >= 0) pre.golpe = true;
        if (!pre.golpe) {
          // (a la velocidad que haga falta para llegar al impacto con la pelota, entre algo más despacio y dos veces y media
          // más deprisa que el pelotari de verdad: si llega tarde a empezarla, la hace más rápida, pero entera)
          const falta = pre.P.lead - pre.prog, v = st.tc != null ? Math.min(2.5, Math.max(0.6, falta / Math.max(0.02, st.tc))) : 1;
          pre.prog = Math.min(pre.P.lead, pre.prog + dt * v); pre.k += (1 - pre.k) * Math.min(1, dt * 12);
          if (pre.prog >= pre.P.lead && (pre.espera += dt) > 0.15) pre.golpe = true;   // (no llegó a pegar: se suelta)
        } else if (c.oneShot?.golpe) pre.k *= Math.max(0, 1 - dt * 14);   // (como el armado: desde que el clip del golpe está debajo)
        // (y si el clip del golpe ya acabó sin que se fuera del todo, se va igual: antes se quedaba al 4 % para siempre y los golpes
        // siguientes no hacían su bajada —el partido grabado el 2 dic: «bajada Low… k0.04» durante cien imágenes—)
        else pre.k *= Math.max(0, 1 - dt * 20);
        w = 0; ponPre(pre.P, pre.prog, pre.k, quieto);
        if (pre.golpe && pre.k < 0.01) pre = null;
        char._pre = pre;   // (para las pruebas: tools/pelotari-nuevo-partido.mjs)
      } else if (!usaGE && w > 0.003) { for (const [b, q, abajo] of ARB[cual]) b.quaternion.slerp(q, w * (abajo ? quieto : 1)); if (cad) cad.position.lerp(AR[cual].pos, w * quieto); }
      // el saque: mientras corre, el brazo derecho lleva la pelota en la mano; al botarla, baja con ella
      llevaK += ((st.lleva || 0) - llevaK) * Math.min(1, dt * 12); botaK += ((st.bota || 0) - botaK) * Math.min(1, dt * (st.bota ? 12 : 7));
      llevaCK += ((st.llevaC || 0) - llevaCK) * Math.min(1, dt * 8);
      // (y en cuanto entra el golpe del saque —SaqueG, el de Rekalde—, los brazos son los suyos: llevar la pelota con las dos manos
      // y botarla se iban en medio segundo y, encima del armado, salían los codos levantados de llevarla delante del pecho. El
      // autor, 7 dic, noche: «El saque, que tenías que perfeccionarlo mucho más. La carrerilla del saque y el golpeo»)
      const libreSaque = ge?.n === 'SaqueG' ? 1 - Math.min(1, (ge.k || 0) * 1.5) : 1;
      if (libreSaque < 1) { llevaK *= libreSaque; llevaCK *= libreSaque; botaK *= libreSaque; }
      if (llevaK > 0.01 && ARD.Lleva) for (const [b, q] of ARD.Lleva) b.quaternion.slerp(q, llevaK);
      if (llevaCK > 0.01 && ARD.LlevaC) for (const [b, q] of ARD.LlevaC) b.quaternion.slerp(q, llevaCK * 0.85);
      if (botaK > 0.01 && ARD.Bota) for (const [b, q] of ARD.Bota) b.quaternion.slerp(q, botaK);
      // la mano, a la pelota: en el golpe, el brazo que golpea llega justo al sitio donde está la pelota (st.contacto, en el
      // mundo) y lo suelta enseguida; llevándola o botándola, donde diga el juego (st.manoA)
      codoArmado(st, dt);   // (el codo del brazo que arma, doblado; antes de llevar la mano a la pelota)
      brazosCuerpo(st.cuerpo, dt);   // (con la cámara, tus brazos; antes del contacto con la pelota, que manda en el golpe)
      // (la mano que pega: la del golpe que se está viendo —char._ge—, que puede no ser la que pidió el partido si ya bajaba otro brazo;
      // antes se llevaba a la pelota la del golpe pedido y, si era la otra, la pelota salía a un metro de la mano que pegaba)
      const enSaque = char._ge?.n === 'SaqueG' && !SAQUE_VIEJO(), gkV = char._ge?.n && (char._ge.n !== 'SaqueG' || enSaque) && char._ge.hecho ? char._ge.n : st.golpe || '';
      char.golpeVivo = gkV;
      const izq = /L$/.test(gkV) || /^Gancho/.test(gkV), kC = st.contacto && st.swing >= 0 && st.swing < 0.22 && (enSaque || (!((char.armoSaque || 0) > 0) && char._ge?.n !== 'SaqueG')) && !globalThis.__sinManoDespues ? 1 - st.swing / 0.22 : 0;   // (en el saque, no: la mano iba de un salto al sitio de la pelota)
      // (LA MANO A LA PELOTA, SIN QUE EL BRAZO SALTE. Medido en partido —tools/pelotari-calidad-partido.mjs, 7 dic 2026—: al pegar,
      // la mano iba a la pelota con todo su peso en la misma imagen del contacto; si la mano del golpe estaba lejos —en la
      // estirada, sobre todo—, el brazo entero saltaba hasta ella: tirones de 90 a 170 grados por imagen² en el antebrazo.
      // Ahora, con la mano a menos de 15 cm de la pelota, igual; más lejos, cada vez menos, y a más de 45, nada: mejor que la
      // roce que un brazo que se teletransporta. En la estirada, ninguna: su movimiento ya lleva la mano por delante)
      const nuevoC = kC > 0.02 && (kAlcance == null || st.swing < swingAnt);
      if (nuevoC) { const K0 = izq ? IKL : IKR; if (K0) { K0.h.getWorldPosition(_pw); kAlcance = Math.max(char._ge?.va ?? 0, cuantoVa(K0, K0.a.getWorldPosition(_pb), st.contacto, _pw.distanceTo(st.contacto))); } else kAlcance = 1; }   // (y lo que ya iba a ella en la bajada, sigue)   // (8 dic, noche: hasta 60 cm, entera a menos de 25: «lo bonito de la pelota es el contacto de la mano con la pelota, con los tacos»)
      swingAnt = st.swing ?? -1; if (kC <= 0.02) kAlcance = null;
      // (Y ANTES DEL CONTACTO, LA MANO YA VA A LA PELOTA. El autor, 8 dic 2026, noche: «lo bonito de la pelota es el contacto de la
      // mano con la pelota, con los tacos». En las últimas centésimas de la bajada —desde 14 centésimas antes de tocarla—, la mano
      // del golpe va hacia el sitio donde la tocará, poco a poco, y llega a ella sin saltar; después del contacto, a la pelota de
      // verdad, entera hasta a 40 cm y nada a más de 75)
      // (9 dic 2026, noche: desde 2 décimas antes —antes 14 centésimas— y entera al tocarla, no al 85 %; y aunque la mano esté a más de
      // 75 cm, si desde el hombro se llega: la sotamano de izquierda salía con la pelota a más de un metro de la mano. El autor, con un
      // vídeo: «se tiene que ver en todo momento como la pelota golpea la mano durante el partido»)
      // (20 dic 2026: LLEGA A LA PELOTA SIN ACELERÓN NI FRENAZO. Medido imagen a imagen: el peso con que la mano va al sitio de la pelota subía
      // cada vez más deprisa hasta el contacto —(1 − tc/0,2)²— y lo que corregía lo metía casi todo en las tres últimas imágenes: la mano iba
      // a 5, 8, 4 y 3 m/s, y en la del contacto saltaba el 16 % que faltaba. Ahora sube suave y acaba suave —desde 0,25 s antes—: la
      // corrección va en mitad de la bajada y la mano llega a la pelota a la velocidad de su golpe)
      const gn = char._ge?.n, cpW = st._cpW || st.cpW, preX = st.tc != null ? Math.max(0, 1 - st.tc / PRE_MANO) : 0,
        preK = !kC && !st.estirada && gn && (gn !== 'SaqueG' || enSaque) && (char._ge.fase === 'baja' || char._ge.fase === 'arma') && st.tc != null && cpW && st.tc < PRE_MANO ? Math.min(1, char._ge.k) * preX * preX * (3 - 2 * preX) : 0;
      // (HACERSE SITIO —22 dic 2026; el autor: «todavía hay errores con la posición del hombro y del brazo en el gancho»—. Medido en partido, en
      // el momento de pegar: la pelota llegaba a 44-59 cm del hombro según el instante en que se le da, y el brazo del gancho mide 60: a 44, el codo
      // se quedaba a 87°, la mano pegada al hombro, y después pasaba rozando la barbilla. Un pelotari se echa a un lado para darle con el brazo
      // largo: el cuerpo se aparta de la pelota lo justo —hasta SITIO.max— para que el brazo llegue como en su golpe, desde un cuarto de segundo
      // antes, y vuelve poco a poco después. SIN=__sinSitio)
      { const g0 = char._ge, I0 = g0?.enImp, izS = !!g0 && (/L$/.test(g0.n) || /^Gancho/.test(g0.n)), K0s = izS ? IKL : IKR, palS = K0s && I0 ? (izS ? palmaL() : palma()) : null;
        // (Y LOS GOLPES DE ABAJO, CON LA PELOTA A LA ALTURA DEL PECHO, TAMBIÉN —26 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P14—. La derecha, la
        // izquierda, la cortada y la dejada pegan a 65-75 cm del suelo, con la mano a un palmo del cuerpo; si la pelota llega a un metro o más —jugando tú, a
        // menudo: le das cuando quieres—, la mano subía donde estaba, pegada al hombro: el codo a 45-65° y la cara sin poder mirarla. Un pelotari se echa atrás
        // y le da con el brazo largo. El mismo «hacerse sitio» de los golpes de arriba, entero cuando la pelota llega a un palmo del hombro o más alta y nada
        // por debajo de 42 cm de él: ahí manda bajaAPor, como siempre. SIN=__sinSitioPecho)
        { const Ts = I0 && K0s && palS && preK > 0.02 && !globalThis.__sinSitio ? _stT.copy(aPalma(K0s, palS, cpW, st.bolaR || 0.05)) : null;
          const wS = !Ts ? 0 : SITIO.re.test(g0.n) ? 1 : g0.n === 'SaqueG' || globalThis.__sinSitioPecho ? 0 : ((x) => x * x * (3 - 2 * x))(Math.min(1, Math.max(0, (0.42 - (I0.s.y - Ts.y)) / 0.17)));
          // (y con lo que mide el brazo, para arrimarse si no alcanza —haceSitio—: en los golpes de abajo; el saque, no, que lleva su propia cuenta)
          haceSitio(dt, Ts && (wS > 0.001 || (g0.n !== 'SaqueG' && !SITIO.re.test(g0.n) && !globalThis.__sinArrima)) ? { I: I0, T: Ts, k: preX, w: wS, abajo: !SITIO.re.test(g0.n), tc: st.tc, largo: K0s.a.getWorldPosition(_bjA).distanceTo(K0s.f.getWorldPosition(_bjB)) + _bjB.distanceTo(K0s.h.getWorldPosition(_bjA)) } : null); }
        // (y a por la baja, agachado y con la espalda inclinada: antes de llevar la mano)
        if (!globalThis.__bajaViejo) { const va = I0 && K0s && !st.estirada && (g0.n !== 'SaqueG' || enSaque) && !SITIO.re.test(g0.n) && !kC && st.tc != null && cpW && st.tc < BAJO.desde && (g0.fase === 'baja' || g0.fase === 'arma');
          // (LOS PIES, A DONDE VAN A PEGAR —23 dic 2026—: cada pie va de un paso a su sitio del golpe, contado desde donde estará el cuerpo al tocarla, y ahí se queda.
          // Antes perseguían al cuerpo a pasitos y uno de cada dos golpes se daba con un pie en el aire. _anclaPies. SIN=__sinPieMeta)
          const mt = I0?.f && !st.estirada && !kC && st.tc != null && cpW && st.tc < 0.45 && g0.n !== 'SaqueG' && (g0.fase === 'baja' || g0.fase === 'arma') && (char._geAncla || 0) > (char._pieMeta ? 0.15 : 0.3) && palS && !globalThis.__sinPieMeta;
          if (mt) { const f = 1 - (1 + 14 * st.tc) * Math.exp(-14 * st.tc), T = aPalma(K0s, palS, cpW, st.bolaR || 0.05), dx = T.x - I0.h.x + (I0.sx || 0), dz = T.z - I0.h.z + (I0.sz || 0), l = Math.hypot(dx, dz), m = l > 1e-4 ? f * Math.min(1, 0.9 / l) : 0, X = char._pieMeta0 ||= { P: [new THREE.Vector3(), new THREE.Vector3()], Q: [new THREE.Quaternion(), new THREE.Quaternion()], tc: 0 };
            const vt = st.tc; for (const k of [0, 1]) { X.P[k].copy(I0.f[k]); X.P[k].x += dx * m + (st.vW?.x || 0) * vt; X.P[k].z += dz * m + (st.vW?.z || 0) * vt; X.Q[k].copy(I0.fq[k]); } X.tc = st.tc; char._pieMeta = X; } else char._pieMeta = null;
          // (Y A TODA CARRERA, LA CADERA NO BAJA MÁS QUE ANTES —27 dic 2026, publicación 232; prueba-ritmo, R5 y R16—. Esos 8 cm de más —minGolpe— son para pegar,
          // y se pega frenando: a 1,5-4,7 m/s. Pero el gesto se arma antes, con el pelotari aún esprintando a 8 m/s, y con la cadera tan abajo las piernas de
          // la carrera no caben: una vez de cada diez partidos a trompicones, la rodilla del rival daba un bote —34-36 m/s respecto a la cadera, por encima
          // de ella y hacia fuera en dos imágenes—. Por encima de 6 m/s, los topes de antes —62 cm del suelo y 36 de bajada—; de 6 a 3,5, entra la bajada de más: la
          // cuenta, en actors/bajaCorre.js (topesBaja), con su prueba sin partido —tools/baja-fija.mjs—. SIN=__cadSinV)
          const tb = topesBaja(char.speed, g0?.n === 'SaqueG', !!globalThis.__cadSinV);   // (g0 falta cuando no hay ningún golpe armado: «va» ya lo cuenta)
          bajaAPor(dt, va ? { min: globalThis.__cadVieja ? BAJO.min : tb.min, cad: tb.cad, tc: st.tc, I: I0, T: _stT.copy(g0.n === 'SaqueG' ? aPalmaGirada(K0s, palS, cpW, st.bolaR || 0.05, g0.n, st) : aPalma(K0s, palS, cpW, st.bolaR || 0.05)), k: (1 - st.tc / BAJO.desde) * Math.min(1, g0.k * 1.5), largo: K0s.a.getWorldPosition(_bjA).distanceTo(K0s.f.getWorldPosition(_bjB)) + _bjB.distanceTo(K0s.h.getWorldPosition(_bjA)) } : null); } }
      // (y el codo de ese golpe, abierto alrededor del contacto: de nada, un cuarto de segundo antes, a entero al tocarla, y se va con el contacto; manoA)
      { const g0 = char._ge, si = !!g0 && SITIO.re.test(g0.n) && !globalThis.__sinSitio, wC = !si ? 0 : kC > 0.02 ? Math.min(1, kC * 1.6) : preK > 0 ? preX * preX * (3 - 2 * preX) : 0;
        if (IKL) IKL.codo = 0; if (IKR) IKR.codo = 0; const Kc = si ? (/L$/.test(g0.n) || /^Gancho/.test(g0.n) ? IKL : IKR) : null; if (Kc) Kc.codo = 40 + (SITIO.codo - 40) * wC; }
      // (la mano y la muñeca, colocadas para el golpe que viene: desde 3 décimas antes de tocarla, poco a poco, y entera en el golpe;
      // orientaMano, MANO_GOLPE)
      const gO = gn || st.golpe || '', PRE_MUN = 0.3, preO = !kC && !st.estirada && gn && (char._ge.fase === 'baja' || char._ge.fase === 'arma') && st.tc != null && st.tc < PRE_MUN ? Math.min(1, char._ge.k) * (1 - st.tc / PRE_MUN) ** 2 : 0;
      if (preO > 0.02 || preK > 0.02) { const iz = /L$/.test(gn) || /^Gancho/.test(gn), K = iz ? IKL : IKR, pal = iz ? palmaL() : palma(), MG = manoGolpe(gO), polo = K && MG.abajo && !globalThis.__sinMuneca && !sinPolo(gkV || gO) ? poloCodo(K, iz, st) : null;
        // (LO QUE LE FALTA A SU GOLPE PARA TOCARLA, REPARTIDO EN LA BAJADA —22 dic 2026; el autor, en el ordenador: «había muchísimos parpadeos»—. La mano
        // se llevaba al sitio de la pelota menos lo que ella misma iba a recorrer, con una velocidad sacada de dos imágenes seguidas: a 144 por segundo
        // esa velocidad iba a saltos y la mano, con ella, hasta 70 cm de una imagen a otra. Ahora se sabe dónde va a tener la muñeca este golpe en su
        // impacto —enImp: el mismo golpe, puesto un momento en ese instante—; lo que falta de ahí a la pelota es casi fijo toda la bajada, y se le va
        // sumando al camino del brazo de nada a entero: llega a la pelota justo al tocarla y a la velocidad de su golpe, a cualquier ritmo de imagen)
        const g = char._ge, I = g.enImp;
        if (K) { let w = 0; K.h.getWorldPosition(_pw0); const qa0 = _slA.copy(K.a.quaternion), qf0 = _slF.copy(K.f.quaternion);
          // (23 dic 2026: EN EL GANCHO, LO QUE FALTA SE GIRA ALREDEDOR DEL HOMBRO, NO SE SUMA EN LÍNEA RECTA. Su codo va abierto para pegar largo —SITIO.codo—,
          // así que la mano no puede acercarse al hombro; y si lo que falta es grande —la pelota 40-50 cm más baja o más atrás que su golpe, corriendo hacia
          // atrás a por ella—, el sitio pedido, el del clip más ese trecho, pasaba junto al hombro a mitad de la bajada y la mano daba la vuelta por fuera de
          // un latigazo: hasta 40 cm de una imagen a otra, 39 m/s —tools/prueba-ritmo.mjs, R5—. Ahora se mira cuánto hay que girar —y alargar o encoger— el
          // brazo en el instante del golpe para que la mano esté en la pelota, y ese mismo giro, de nada a entero, se le da al brazo durante toda la bajada:
          // el camino de la mano es el de su golpe, inclinado hacia la pelota, siempre a la distancia del hombro que le toca. __manoBajaRecta: como antes)
          const girada = SITIO.re.test(gn) && !globalThis.__manoBajaRecta;
          // (24 dic 2026: Y SI SU GOLPE YA HA PASADO POR EL IMPACTO Y LA PELOTA AÚN NO SE HA DADO POR TOCADA, LA MANO LLEGA A LA PELOTA A LA VEZ QUE ELLA. El golpe
          // no se para en su impacto —PASADA: sigue hasta 3 centésimas, para que el cuerpo no se quede clavado— y lo que falta se le sumaba al brazo de AHORA:
          // la mano pasaba de largo, hasta 5-8 cm más allá de la pelota, y en la imagen siguiente —la del contacto— volvía a ella para seguir después su
          // camino: un vaivén de ida, vuelta e ida en tres imágenes. Salía con el juego a trompicones, una vez cada 40-70 s de partido: tools/prueba-ritmo.mjs,
          // R4, «parpadea». Ahora, pasado el impacto, el sitio al que va es el de su impacto más lo que falta —la pelota—, y la mano recorre lo que le queda
          // hasta él a velocidad fija, para llegar justo cuando la pelota: de lo que le queda, la parte que toca a esta imagen. (Esperarla quieta en ese
          // sitio tampoco valía: con la cadera girando, vista desde el cuerpo la mano retrocedía.) __manoPasa: como antes)
          const pasado = !!I && g.fase === 'baja' && g.t > (GE[g.n]?.imp ?? 9) && !globalThis.__manoPasa, base = pasado ? I.h : _pw0;
          const falta = () => _pt.copy(aPalma(K, pal, cpW, st.bolaR || 0.05)).sub(I.h), va = () => { _sgO.copy(base).addScaledVector(g.falta, w); if (!girada) return _sgO;
            const l0 = _gvA.copy(I.h).sub(I.s).length(), l1 = _gvB.copy(_gvA).add(g.falta).length(); if (l0 < 1e-3 || l1 < 1e-3) return _sgO;
            _gqB.identity().slerp(_gqA.setFromUnitVectors(_gvA.divideScalar(l0), _gvB.divideScalar(l1)), w); K.a.getWorldPosition(_gvC);
            return _sgO.copy(base).sub(_gvC).applyQuaternion(_gqB).multiplyScalar(1 + (l1 / l0 - 1) * w).add(_gvC); };
          const meta = () => { const p = va(); return pasado && g.manoW && st.tc > 0 && dt > 0 ? _hmO.copy(g.manoW).lerp(p, dt / (st.tc + dt)) : p; };
          if (preK > 0.02 && I) { const f = falta(), u = cuantoVa(K, I.s, _pb.copy(cpW), f.length()), s = dt > 0 ? 1 - Math.exp(-dt / 0.03) : 0;
            if (!g.falta) { g.falta = f.clone(); g.va = u; } else g.va += (u - g.va) * s;
            w = preK * g.va; if (w > 0.002) manoA(K, meta(), 1, false, polo, preO * g.va); }
          // (y la mano, colocada para el golpe: con el antebrazo ya hacia la pelota; luego la muñeca otra vez a su sitio, con la mano como queda)
          const gira1 = pal && preO > 0.02 && manoObj(gO, st, K, _oN, _oD); if (gira1) orientaMano(K, pal, _oN, _oD, preO, MG.abajo ? 70 : MUNECA.giro);
          if (preK > 0.02 && I) { g.falta.lerp(falta(), dt > 0 ? 1 - Math.exp(-dt / 0.03) : 0); if (w > 0.002) manoA(K, meta(), 1, !!gira1, polo, preO * g.va); }
          if (w > 0.002) { const Z = K.suelta ||= { a: new THREE.Quaternion(), f: new THREE.Quaternion(), t: 0 }; Z.a.copy(K.a.quaternion).multiply(qa0.invert()); Z.f.copy(qf0.invert()).multiply(K.f.quaternion); Z.t = 0; K.va = true; }
          if (preK > 0.02 && I) { K.a.updateMatrixWorld(true); K.h.getWorldPosition(g.manoW ||= new THREE.Vector3()); const u = Math.min(1, Math.max(0, (0.15 - st.tc) / 0.12)); firme(K, u * u * (3 - 2 * u) * Math.min(1, w * 1.2));
            if (w > 0.5 && !globalThis.__firmeDonde) { const mt = meta(); if (mt.distanceTo(g.manoW) > 0.015) { (K.quiso ||= new THREE.Vector3()).copy(mt); K.quisoVa = true; } } } } }   // (y si aún no llega a donde va, dicho queda: manoFirme, «quiso»)
      // (20 dic 2026: DESPUÉS DE TOCARLA, LA MANO SIGUE SU GOLPE. El autor: «sigue mejorando los golpes y movimientos». Medido en partido,
      // imagen a imagen —tools/_tmp-ver/_sonda-humano.mjs—: en las bajas, la mano llegaba a la pelota a 4-6 m/s, en las tres imágenes de
      // después iba a menos de 1 m/s —sujeta al sitio del golpe mientras el clip seguía— y luego salía de golpe a 10, a alcanzar al clip:
      // un parón y un latigazo que el golpe no tiene. Ahora, en la imagen del contacto, la palma va a la pelota como siempre; y lo que
      // la mano se ha tenido que mover para tocarla —sigueOff— se le sigue sumando al camino del clip y se va deshaciendo poco a poco, en
      // SIGUE_T: la mano atraviesa la pelota a la velocidad de su golpe, sin parón ni latigazo. __manoSigueVieja: como antes)
      const KS = izq ? IKL : IKR, sigueNuevo = !globalThis.__manoSigueVieja;
      if (sigueNuevo && KS && !nuevoC && sigueK === KS && sigueAge < sigueHasta() && !st.estirada && !(preK > 0.02)) {
        // (22 dic 2026: y si el golpe entró en el propio contacto —un toque, sin armar: el clip pesaba k0, casi nada—, lo que la mano se movió
        // era desde la guardia, no desde el golpe: se va a la vez que entra el clip. Sumado los 0,22 s enteros, la mano subía a la cara y rebotaba)
        KS.va = true; KS.suelta = null; sigueAge += dt; const u = Math.min(1, sigueAge / SIGUE_T), kH = Math.min(1, Math.max(0, char._ge?.k ?? 1)), w = Math.min(1 - u * u * (3 - 2 * u), sigueK0 < 0.9 ? (1 - kH) / (1 - sigueK0) : 1);
        // (23 dic 2026: LO QUE SE DESHACE ES EL GIRO DEL BRAZO, NO UN TRECHO EN LÍNEA RECTA. Se le sumaba a la mano del clip lo que se había movido —sigueOff,
        // en metros— y se iba quitando. Si la imagen del contacto llega tarde —35 ms: el clip ya va 30-40 cm por delante de donde se tocó la pelota—, ese
        // trecho mide casi lo que el brazo, y hacia atrás: con el brazo del clip yendo hacia delante, el sitio pedido pasaba por el mismo hombro, y la mano,
        // que no puede meterse en él, daba la vuelta por fuera de un latigazo —medido en el gancho, a 144 imágenes por segundo y a trompicones: del sitio
        // del golpe a la cadera, 26 cm en una imagen, 34 m/s; tools/prueba-ritmo.mjs, R5—. Ahora se guarda lo que giraron el brazo —visto desde el
        // hombro— y el antebrazo para tocarla, y es ese giro lo que se le sigue sumando al clip y se va deshaciendo: la mano va del sitio del golpe al
        // camino de su golpe por un arco, a su velocidad, sin pasar por el hombro. __manoSigueRecta: como antes)
        // (solo si el golpe ya venía entero: si entró en el propio contacto —sigueK0 bajo—, el brazo del clip en ese instante era el de la guardia y su giro
        // no dice nada del golpe que entra; ahí, como antes, el trecho, que se va con la entrada del clip)
        // (28 dic 2026: Y SI ENTRÓ EN EL PROPIO CONTACTO, LA MANO VUELVE DE LA PELOTA A SU GOLPE POR UN ARCO ALREDEDOR DEL HOMBRO, A LO QUE DA UN BRAZO. Iba en línea
        // recta y en lo que tardaba el clip en entrar —cinco centésimas—: con la pelota abajo y el golpe arriba —el gancho—, o al revés —la cortada—, esa recta pasa
        // junto al hombro, y la mano, que no puede meterse en él, daba la vuelta por fuera de un latigazo: 37-39 m/s, una vez cada seis u ocho minutos de partido
        // cambiando de brazo en todos los golpes —tools/prueba-ritmo.mjs, R5—. Ahora se guarda dónde quedó la mano, vista desde el hombro, y de ahí gira hasta el
        // brazo del clip, sin acercarse; y dura lo que mide ese giro: de cerca, lo de antes; de lejos, hasta tres décimas —actors/manoVuelve.js, con su prueba sin
        // partido: tools/arco-fijo.mjs—. SIN=__manoRectaToque: como antes)
        const recta = globalThis.__manoSigueRecta || sigueK0 < 0.9;
        let obj; if (recta && sigueArco > 0) { KS.a.getWorldPosition(_sgS); KS.h.getWorldPosition(_sgC).sub(_sgS); obj = vueltaMano(_sgO, sgB, sgF, parteVuelta(sigueAge, sigueArco), _sgC).add(_sgS); }
        else if (recta) { KS.h.getWorldPosition(_pw); obj = _sgO.copy(_pw).addScaledVector(sigueOff, w); }
        else { KS.a.quaternion.premultiply(_sgI.identity().slerp(sgDa, w)); KS.f.quaternion.multiply(_sgI.identity().slerp(sgDf, w)); KS.a.updateMatrixWorld(true); obj = KS.h.getWorldPosition(_sgO); }
        // (la muñeca, colocada para el golpe mientras dura el contacto —kC—, como antes; luego vuelve sola a la del clip)
        if (kC > 0.02) { const pal = izq ? palmaL() : palma(), kO = Math.min(1, kC * 1.6), MG = manoGolpe(gkV || gO), polo = MG.abajo && !globalThis.__sinMuneca && !sinPolo(gkV || gO) ? poloCodo(KS, izq, st) : null;
          manoA(KS, obj, 1, false, polo, kO);
          if (pal && !globalThis.__sinMuneca && manoObj(gkV || gO, st, KS, _oN, _oD)) { orientaMano(KS, pal, _oN, _oD, kO, MG.abajo ? 70 : MUNECA.giro); manoA(KS, obj, 1, true, polo, kO); } }
        else if (recta) manoA(KS, obj, 1);
      } else if (sigueK && (sigueAge >= sigueHasta() || st.estirada || preK > 0.02)) sigueK = null;
      if (globalThis.__sondaG) globalThis.__sondaG(char, { gn, gkV, fase: char._ge?.fase, t: +(char._ge?.t ?? -1).toFixed(3), ti: char._ge ? +((char._ge.t - (GE[gn]?.imp ?? 0)) * 1000).toFixed(0) : null, k: +(char._ge?.k ?? -1).toFixed(2), kC: +kC.toFixed(2), preK: +preK.toFixed(2), sAge: +sigueAge.toFixed(3), sK0: +sigueK0.toFixed(2), sig: sigueK ? (sigueK === IKL ? 'L' : 'R') : '', nC: nuevoC ? 1 : 0, izq: izq ? 1 : 0, sw: +(st.swing ?? -1).toFixed(3), tc: st.tc == null ? null : +st.tc.toFixed(3), est: st.estirada ? 1 : 0 });   // (para tools/sonda-ritmo.mjs: el estado de la mano en cada imagen; sin la sonda, nada)
      if (kC > 0.02 && !st.estirada && (kAlcance ?? 1) > 0.01 && (nuevoC || !sigueNuevo || sigueK !== KS)) {
        if (sigueNuevo && KS) { KS.h.getWorldPosition(_sgR); sgQa.copy(KS.a.quaternion); sgQf.copy(KS.f.quaternion); }   // (dónde llevaba la mano el clip, antes de ir a la pelota; y cómo tenía el brazo)
        const K = izq ? IKL : IKR, pal = izq ? palmaL() : palma(), rB = st.bolaR || 0.05, k = Math.min(1, kC * 1.6) * (kAlcance ?? 1); if (K) { K.va = true; K.suelta = null; }
        const MG = manoGolpe(gkV || gO), kO = Math.min(1, kC * 1.6), polo = K && MG.abajo && !globalThis.__sinMuneca && !sinPolo(gkV || gO) ? poloCodo(K, izq, st) : null;
        manoA(K, aPalma(K, pal, st.contacto, rB), k, false, polo, kO);
        const orienta = !!(pal && K) && !globalThis.__sinMuneca && manoObj(gkV || gO, st, K, _oN, _oD);
        if (orienta) { orientaMano(K, pal, _oN, _oD, kO, MG.abajo ? 70 : MUNECA.giro); manoA(K, aPalma(K, pal, st.contacto, rB), k, true, polo, kO); }
        if (k > 0.999 && K && pal) {
          // (al mover el brazo, la mano gira con él y la palma ya no mira a donde miraba: una segunda pasada con la palma
          // de ahora; con la mano ya colocada para el golpe, la mano se queda como está)
          c.root.updateMatrixWorld(true); manoA(K, aPalma(K, pal, st.contacto, rB), 1, orienta, polo, kO);
          // (27 dic 2026, la revisión golpe a golpe: Y SI NO HA LLEGADO, QUEDA DICHO A DÓNDE QUERÍA IR —manoFirme; tools/prueba-posturas.mjs, P24—. A la pelota baja a
          // la carrera el hombro queda alto y el brazo, estirado del todo, se queda a 6-15 cm de su sitio. Después el cuerpo se asienta en el suelo —_pisaSuelo— y baja
          // otros 12 cm: con eso la muñeca ya caía en su sitio, pero manoFirme la devolvía «a donde el golpe la dejó», más arriba y más lejos de la pelota, y el codo
          // se encogía —a 85-125° en más de la mitad de los bajos a la carrera; la palma, a 16-22 cm—. Ahora, si no llega, el sitio firme es al que iba. SIN=__firmeDonde)
          if (nuevoC && !globalThis.__firmeDonde) { c.root.updateMatrixWorld(true); const T = aPalma(K, pal, st.contacto, rB); K.h.getWorldPosition(_pw); if (T.distanceTo(_pw) > 0.015) { (K.quiso ||= new THREE.Vector3()).copy(T); K.quisoVa = true; } }
          // (y si aun así algún dedo queda dentro de la pelota, la mano se retira lo justo, desde la pelota hacia la palma)
          const L = puntos(izq ? 'L' : 'R');
          if (L) { c.root.updateMatrixWorld(true); K.h.localToWorld(_pc.copy(pal.c)); _pn.copy(st.contacto).sub(_pc); const dl = _pn.length();
            // (27 dic 2026, la revisión golpe a golpe: ANTES DE RETIRAR LA MANO, LOS DEDOS SE ABREN. A la pelota muy baja —a un palmo del suelo— el brazo llega justo o le
            // faltan dos o tres centímetros: la pelota queda delante de los dedos, no del taco, y los dedos, recogidos en cuna hacia ella, se le metían dentro; para
            // sacarlos, la mano entera se echaba atrás 6-9 cm y la pelota se tocaba con la punta de los dedos —la palma, a 16-22 cm en uno de cada cinco golpes bajos y
            // en todas las dejadas bajas, cuando tocarla son 11-13—. Un pelotari le da ahí con la base de los dedos y la mano abierta. Ahora los dedos se abren lo justo
            // —a medias o del todo— y solo si aun así entran se retira la mano; después vuelven solos a su cuna, poco a poco. SIN=__dedosDuros)
            if (dl > 0.01) { _pn.divideScalar(dl); let s = apartaDeMano(L, _pb.copy(st.contacto), rB + 0.003, _pn);
              if (s > 0.002 && !globalThis.__dedosDuros) { const D = c.dedos?.lados?.[izq ? 'L' : 'R'], A = D?.poses?.abierta;
                if (D && A) { for (const f of [0.5, 1]) { for (let i = 0; i < D.bs.length; i++) D.bs[i].quaternion.slerp(_dqA.fromArray(A, i * 4), f); K.h.updateMatrixWorld(true); s = apartaDeMano(L, _pb.copy(st.contacto), rB + 0.003, _pn); if (s <= 0.002) break; } D.hecho = null; } }
              if (s > 0.002) { K.h.getWorldPosition(_pw); manoA(K, _pw.addScaledVector(_pn, -s), 1); } } }
        }
        if (K && nuevoC) firme(K, k);   // (solo en la imagen en que la toca: después la pelota ya se ha ido y lo que venía corrigiendo se suelta en una décima)
        if (sigueNuevo && KS && nuevoC) { c.root.updateMatrixWorld(true); KS.h.getWorldPosition(_pw); sigueOff.copy(_pw).sub(_sgR); sigueK = KS; sigueAge = 0; sigueK0 = Math.min(1, Math.max(0, char._ge?.k ?? 1));
          sgDa.copy(KS.a.quaternion).multiply(sgQa.invert()); sgDf.copy(sgQf.invert()).multiply(KS.f.quaternion); }   // (el giro del brazo, en los ejes del hombro; el del antebrazo, en los suyos)
        // (y si el golpe ha entrado en esta misma imagen: dónde queda la mano, vista desde el hombro, y cuánto va a tardar en ir de ahí a su golpe; arriba, «por un arco»)
        if (sigueNuevo && KS && nuevoC) { sigueArco = 0; sigueFalta = 0; const g1 = char._ge, P1 = sigueK0 < 0.9 && g1 && !globalThis.__manoRectaToque ? pistas(g1.n) : null;
          if (P1) { KS.a.getWorldPosition(_sgS); KS.h.getWorldPosition(sgB).sub(_sgS); const I = enImpacto(g1, P1, g1.piernas || 0); if (I) sigueArco = duraVuelta(sgB, sgF.copy(I.h).sub(I.s), (1 - sigueK0) / 12); } }
      }
      // (LA MANO QUE IBA A LA PELOTA Y YA NO PEGA, LA SUELTA POCO A POCO —23 dic 2026—. Si el golpe cambia de brazo al tocarla, la mano que ya iba a ella
      // dejaba de ir en una sola imagen: de la pelota, a 1,7 m, a su golpe bajo, 34 cm de golpe, 41 m/s —tools/prueba-ritmo.mjs, R5—. Ahora lo que habían
      // girado el brazo y el antebrazo para ir a ella se deshace en dos décimas. SIN=__sueltaYa, como antes)
      for (const K of [IKL, IKR]) if (K) { const Z = K.suelta; if (!K.va && Z) { Z.t += dt; const u = Math.min(1, Z.t / 0.2), w = 1 - u * u * (3 - 2 * u); if (w <= 0 || st.estirada || globalThis.__sueltaYa) K.suelta = null;
          else { K.a.quaternion.premultiply(_sgI.identity().slerp(Z.a, w)); K.f.quaternion.multiply(_sgI.identity().slerp(Z.f, w)); K.a.updateMatrixWorld(true); } } K.va = false; }
      // (LOS GOLPES DE ABAJO, AGACHADO LO JUSTO. 20 dic 2026, noche; el autor: «Quiero que ajustes todos los golpes y que mejores lo que
      // veas». Medido en partido, golpe a golpe —tools/_tmp-ver/_mano-pelota.mjs—: en la sotamano, la dejada de abajo, el bote pronto y la
      // cortada, la palma quedaba 40-50 cm por encima de la pelota en el instante del golpe —la pelota a 15-60 cm del suelo y el pelotari
      // de pie: las piernas son las de correr o esperar, y desde el hombro el brazo no llega—, y la pelota que se dibuja subía de un salto
      // hasta la mano —«corrida» 44 cm de mediana, hasta un metro—. Ahora, con el brazo ya llevado a la pelota, lo que aún le falta a la
      // palma para bajar a ella es lo que se agacha el cuerpo: la cadera baja —como mucho 32 cm— y cada pie se queda donde pisa, con la
      // rodilla y el tobillo doblándose (_flexiona); sin abrir las piernas, que era lo que no gustaba del agachado del 8 dic. Entra en las
      // últimas décimas antes de tocarla y se deshace al acabar el golpe. SIN=__sinAgachaGolpe, como antes)
      { let baja = 0; const gB = gn && gn !== 'SaqueG' ? gn : gkV, GB = gB && char.golpes?.[gB];
        if (GB && (GB.mano?.[1] ?? 1) < 0.75 && !st.estirada && !globalThis.__sinAgachaGolpe && globalThis.__bajaViejo) {
          const tg = kC > 0.02 ? st.contacto : st.tc != null && st.tc < 0.45 && cpW ? cpW : null;
          if (tg) { const iz = /L$/.test(gB) || /^Gancho/.test(gB), K = iz ? IKL : IKR, pal = iz ? palmaL() : palma();
            if (K && pal) { c.root.updateMatrixWorld(true); const pw = K.h.localToWorld(_pc.copy(pal.c)), w = kC > 0.02 ? 1 : (() => { const u = Math.min(1, Math.max(0, 1 - st.tc / 0.45)); return u * u * (3 - 2 * u); })();
              baja = Math.min(0.32, Math.max(0, pw.y - tg.y - (st.bolaR || 0.04))) * w; } } }
        char._bajaGolpe = baja; }
      // (y dónde queda la mano derecha, para que el juego dibuje en ella la pelota que lleva)
      // (en la palma, no en la muñeca: su centro y hacia dónde mira, para que la pelota quede agarrada)
      // (o la izquierda, st.manoIzq: con la pala, la paleta o el xare en la derecha, la pelota del saque va en la otra)
      const IKM = st.manoIzq ? IKL : IKR;
      // (los dedos: la pelota del saque, recogida en la mano que la lleva; la que golpea, abierta en el golpe; con la pala, la
      // paleta o el xare, la derecha sigue cerrada en el mango; dedos.js)
      if (c.dedos) {
        // (la pelota sale de la mano al botarla, a las 0,13 s del bote, match.js; el partido sigue dando manoW hasta el golpe
        // y la mano se quedaba cerrada en puño, como si aún la llevara)
        if (st.bota) botaT += dt; else if (!st.manoW || st.lleva || st.llevaC) botaT = 0;
        const conBola = st.manoW && botaT < SUELTA_BOLA;
        const q = { R: null, L: null }; if (conBola) q[st.manoIzq ? 'L' : 'R'] = 'pelota'; if (!conBola && (kC > 0.02 || (((char.armoSaque || 0) > 0 || char._ge?.n === 'SaqueG') && st.swing >= 0 && st.swing < 0.4))) q[izq ? 'L' : 'R'] = 'cuna';   // (con la pelota en la mano, nunca abierta: el autor, 8 dic 2026, noche: «la pelota desde el principio siempre se lleva bien agarrada en la mano»; se abría al empezar a armar y la pelota quedaba encima del puño)
        // (y mientras el brazo baja hacia la pelota, la mano de ese lado ya en cuna: el autor, 9 dic 2026, noche: «se golpea con la parte superior de la palma y la parte un poco de los dedos», con la mano «un poco de cuna»; dedos.js)
        else if (pre && !pre.golpe && !conBola) q[/L$/.test(pre.n) ? 'L' : 'R'] = 'cuna';
        else if (ge && ge.fase !== 'deshace' && !conBola) q[/L$/.test(ge.n) ? 'L' : 'R'] = 'cuna';
        // (armando el golpe, la mano que va a pegar se abre: a la pelota se le da con la palma; con la pelota aún en la mano, no)
        else if (w > 0.25 && !conBola) q[/L$/.test(st.arma || '') ? 'L' : 'R'] = 'cuna';
        // (el pelotari nuevo, celebrando, con los puños cerrados)
        if (GE && /^(Celebrate|Victoria)/.test(c.oneShot?.name || '')) { q.R ||= 'puno'; q.L ||= 'puno'; }
        // (apretándose los tacos, las dos manos abiertas: palma contra palma; fronton.js, tacosLimpio)
        if (GE && /^Tacos/.test(c.oneShot?.name || '')) { q.R ||= 'abierta'; q.L ||= 'abierta'; }
        { const lb = GE && c.manoBebe(); if (lb) q[lb] = c.dedos.lados?.[lb]?.poses?.botella ? 'botella' : 'mango'; }   // (bebiendo, la mano alrededor de la botella)
        if (c.dedos.pedidos.R === 'mango') q.R = 'mango';
        if (st.apreton) q.R = c.dedos.lados?.R?.poses?.apreton ? 'apreton' : 'mango';   // (dándose la mano al acabar: match.js, manosFin)
        if (c.sentado) { const k = GE ? 'abierta' : c.dedos.lados?.R?.poses?.carrera ? 'carrera' : 'relajada'; q.R ||= k; q.L ||= k; }   // (sentado en el descanso, palma contra palma, apretándose los tacos: fronton.js, tacosLimpio. A medio cerrar y separadas parecían garras; el autor, 22 dic 2026)
        c.mano('R', q.R); c.mano('L', q.L);
      }
      c.root.updateMatrixWorld(true); munecaHumana(IKR, palma()); munecaHumana(IKL, palmaL());   // (las dos muñecas, dentro de lo humano)
      if (GE) sueloManos();   // (el cuerpo nuevo: ni la mano ni los dedos bajo el suelo)
      if (st.manoW && IKM) {
        c.root.updateMatrixWorld(true); const p = st.manoIzq ? palmaL() : palma();
        if (p) { IKM.h.localToWorld(st.manoW.copy(p.c)); st.manoN?.copy(p.n).transformDirection(IKM.h.matrixWorld); }
        else { IKM.h.getWorldPosition(st.manoW); st.manoN?.set(0, 0, 0); }
        // (y el centro de la pelota que lleva, apoyada en la palma por fuera: desde el centro de la mano hacia donde mira la
        // palma, lo justo para que ningún punto de la mano, de los dedos ni de los tacos quede dentro. Antes iba a tres
        // cuartos de su radio del centro de la mano y se hundía 4 cm en ella)
        // (con dedos, donde la cogen ellos: metida en el hueco de la mano, como la coge un pelotari; dedos.js, bola. Si la del
        // juego es de otro tamaño, se aparta de la palma lo que cambia el radio)
        const bo = st.bolaW && st.bolaR && c.dedos?.D?.[st.manoIzq ? 'L' : 'R']?.bola;
        if (bo) { IKM.h.localToWorld(st.bolaW.fromArray(bo.c)); if (p && st.manoN) st.bolaW.addScaledVector(st.manoN, st.bolaR - bo.r * IKM.h.getWorldScale(_ps).x); }
        else if (st.bolaW && st.bolaR && p) { st.bolaW.copy(st.manoW); const L = puntos(st.manoIzq ? 'L' : 'R'); if (L) apartaDeMano(L, st.bolaW, st.bolaR + 0.003, st.manoN); else st.bolaW.addScaledVector(st.manoN, st.bolaR + p.grosor * IKM.h.getWorldScale(_ps).x); }
        // (y su sitio, en los ejes de la mano: bolaAhora la pone donde la mano haya quedado de verdad, con todo lo que la mueva después)
        if (st.bolaW && st.bolaW.lengthSq() > 1e-6) { const BS = c._bolaMano ||= { l: new THREE.Vector3(), h: null, w: null }; BS.h = IKM.h; BS.w = st.bolaW; IKM.h.worldToLocal(BS.l.copy(st.bolaW)); }
      }
      return;
    }
    let arm = -2.3 * w, elbow = 1.0 * w, twist = 0.7 * w;   // brazo bien atrás, codo doblado y hombro girado
    if (st.swing >= 0 && windOnly) return;   // el golpe ya lo anima su clip
    if (st.swing >= 0) { const s = st.swing, up = Math.min(1, s / 0.3), back = s < 0.3 ? 1 : Math.max(0, 1 - (s - 0.3) / 0.7);   // latigazo rápido y vuelta
      arm = (-2.3 + 4.3 * up) * back; elbow = 1.0 * (1 - up) * back; twist = (0.7 - 1.4 * up) * back; }
    // en Mixamo el personaje mira a +Z: girar el brazo alrededor de +X lo lleva atrás, de ahí el signo
    if (Math.abs(arm) > 1e-3) turn(ua, X, mix ? -arm * 0.8 : arm);
    if (la && Math.abs(elbow) > 1e-3) turn(la, X, -elbow);
    if (ch && Math.abs(twist) > 1e-3) turn(ch, Y, twist);
    brazosCuerpo(st.cuerpo, dt);
  };
  // (y las manos, fuera de la cabeza: apartaManos, encima de todo lo demás)
  // (y después, ni la mano ni los dedos bajo el suelo: tumbado tras la estirada, apartaManos alejaba de la cabeza la mano que
  // iba por delante y la metía en el suelo; sueloManos)
  // LA CABEZA SIGUE A LA PELOTA (7 dic 2026, de madrugada; el autor: «necesito movimiento más orgánico y fluido»). Un
  // pelotari de verdad no aparta los ojos de la pelota: la sigue con la cabeza cuando va al frontis, cuando vuelve y hasta que
  // la toca. Aquí, al final de cada imagen, en el cuerpo nuevo, el cuello y la cabeza giran hacia ella —el cuello, un tercio;
  // la cabeza, el resto—, como mucho 70° de lo que traía el movimiento, y suave: el peso entra y sale en un cuarto de segundo
  // y la dirección sigue a la pelota con un poco de retraso, como unos ojos que la persiguen. Entre tantos, con la pelota a la
  // espalda —más de 110°— o sin pelota en juego, la cabeza vuelve a lo suyo
  const HD = B.mixamorigHead || B.Head, NK = B.mixamorigNeck || B.Neck;
  const _mf = new THREE.Vector3(), _mb = new THREE.Vector3(), _mh = new THREE.Vector3(), _mq = new THREE.Quaternion(), _mr = new THREE.Quaternion(), _mp = new THREE.Quaternion(), _mI = new THREE.Quaternion();
  let miraW = 0, miraW1 = 0, miraDir = null, miraDir1 = null, delanteCab = null, delantePecho = null, arribaPecho = null; const _mu = new THREE.Vector3(), _mr2 = new THREE.Vector3(); const PE = B.mixamorigSpine2 || B.Spine2, _mt = new THREE.Vector3(), _mc = new THREE.Vector3();
  const giraMundo = (b, D) => { b.parent.getWorldQuaternion(_mp); b.getWorldQuaternion(_mq); b.quaternion.copy(_mp.invert().multiply(D).multiply(_mq)); b.updateWorldMatrix(false, true); };
  function miraPelota(st, dt) {
    // (también en la parada del pelotazo —dt 0—: la cabeza sigue mirando donde miraba. Antes se saltaba y, en esas imágenes, la cabeza
    // volvía a la de la animación y luego otra vez a la pelota: tirones de 40 grados por imagen² en el cuello; 9 dic, tarde)
    if (!HD || !NK || !(dt >= 0)) return;
    // (hacia dónde mira la cara, en el hueso de la cabeza: la del cuerpo en reposo —su postura al hacer la piel, con el modelo
    // mirando hacia +Z—, la primera vez)
    if (!delanteCab) { let sk = null; char.root.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.includes(HD)) sk = o.skeleton; });
      const qh = new THREE.Quaternion(); if (sk) new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(HD)]).invert().decompose(new THREE.Vector3(), qh, new THREE.Vector3());
      delanteCab = new THREE.Vector3(0, 0, 1).applyQuaternion(qh.invert()).normalize();
      // (y hacia dónde mira el pecho, en el último hueso de la espalda: el cuello no gira la cara más allá de lo humano sobre él)
      const qp = new THREE.Quaternion(); if (sk && PE && sk.bones.includes(PE)) new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(PE)]).invert().decompose(new THREE.Vector3(), qp, new THREE.Vector3());
      qp.invert(); delantePecho = PE ? new THREE.Vector3(0, 0, 1).applyQuaternion(qp).normalize() : null; arribaPecho = PE ? new THREE.Vector3(0, 1, 0).applyQuaternion(qp).normalize() : null; return; }
    // (bebiendo, la cabeza va con la animación, echada atrás, con la botella en los labios: glbChar._beber)
    // (LAS MIRADAS DE ENTRE TANTOS —9 dic 2026, el autor: «me gustaría que el personaje pudiera girar el cuello hacia la derecha, hacia
    // la izquierda, hacia arriba y hacia abajo. Y hacia atrás»—: sin pelota en juego, de pie y sin gesto, la cabeza no se queda quieta:
    // cada 1,5-4 s mira a otro sitio —a un lado o al otro, arriba con la cabeza echada atrás, abajo, o al frente—, despacio, como quien
    // espera; sentado en el descanso, igual pero más tranquilo. Con un gesto —celebrar, la pena, beber— la cabeza va con el gesto)
    const gesto = !!char.oneShot && !/^(Idle|Ready|Still)$/.test(char.oneShot.name || ''), bebe = /^Bebe/.test(char.oneShot?.name || '') || !!char.trago;
    const ob = st?.bola, hay = !!ob && ob.visible !== false && !st.entre && !st.estirada && !bebe;
    HD.updateWorldMatrix(true, false); HD.getWorldPosition(_mh); HD.getWorldQuaternion(_mq); _mf.copy(delanteCab).applyQuaternion(_mq);
    let quiere = 0, lento = 0.07;
    // (LA MIRADA LLEGA AL GOLPE ANTES QUE LA PELOTA —24 dic 2026, midiendo golpe por golpe: «la mirada»—. Medido en partido: al pegar, la cara apuntaba a 80° de
    // la pelota en la derecha, la sotamano y la cortada. La cabeza la seguía con una décima de retraso y la pelota llega a 25 m/s: en el contacto aún miraba por
    // donde venía, al frente, y pegaba sin mirar. Un pelotari lleva los ojos al sitio del golpe antes de que llegue la pelota y no los levanta hasta haberle dado.
    // Desde 0,35 s antes del contacto, la mirada va de la pelota al sitio donde la va a tocar —st.cpW, el mismo al que va la mano—, llega a él una décima antes,
    // y se queda una décima después de pegar; luego vuelve a seguir la pelota. SIN=__miradaVieja)
    let kCp = 0; if (hay && !globalThis.__miradaVieja) { const lis = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
      if (st.swing >= 0 && st.swing < 0.3 && (st.contacto || char._miraCp)) { (char._miraCp ||= new THREE.Vector3()); if (st.contacto) char._miraCp.copy(st.contacto); kCp = 1 - lis(st.swing / 0.3); }
      else if (st.swing < 0 && st.cpW && st.tc != null && st.tc < 0.35) { (char._miraCp ||= new THREE.Vector3()).copy(st.cpW); kCp = lis((0.35 - st.tc) / 0.25); } }
    if (hay) { ob.getWorldPosition(_mb); if (kCp > 0) _mb.lerp(char._miraCp, kCp); _mb.sub(_mh); const d = _mb.length();
      // (y con la pelota a la espalda —el rebote—, la cabeza la busca hasta su tope, como quien se gira a mirarla)
      // (SIN LATIGAZOS —9 dic 2026, tarde: medido en partido, cuando el rival pegaba, la pelota cambiaba de dirección de golpe y el cuello
      // daba tirones de 40 grados por imagen²—: la dirección sigue a la pelota en dos tiempos de 4 centésimas, no en uno de 7: tarda lo
      // mismo, pero arranca y frena suave, como unos ojos que la persiguen)
      // (y la cabeza va un poco por detrás de los ojos: 6 centésimas cada tiempo, no 4 —9 dic, noche: con 4, al pasar la pelota cerca y
      // deprisa, la cabeza daba un giro brusco que no hace nadie—)
      if (d > 0.3) { _mb.divideScalar(d); const k = 1 - Math.exp(-dt / 0.06); miraDir1 = miraDir1 ? miraDir1.lerp(_mb, k).normalize() : _mb.clone(); miraDir = miraDir ? miraDir.lerp(miraDir1, k).normalize() : miraDir1.clone(); quiere = _mf.angleTo(miraDir) < 170 * Math.PI / 180 ? 1 : 0; } }
    else if (!gesto && !bebe && !st?.estirada && delantePecho && arribaPecho) {
      const sent = !!char.sentado || !!st?.sentado;
      // (SIN MIRADAS AL AZAR —16 dic 2026; el autor: «que siempre hicieran los mismos movimientos… ningún movimiento fuera por libre, que estuviera
      // todo controlado»—: cada 2,5-5,5 s miraba a un sitio sorteado —a un lado hasta 50°, arriba o abajo—, y en la salida en fila las cabezas se
      // iban a los lados sin motivo. Ahora, sin pelota, al frente, a la altura de los ojos: lo que se mueva la cabeza, lo trae su animación)
      if (!char._ojeoD) { char._ojeoD = [0, 0]; char._ojeo = 1; }
      char._ojeo -= dt;
      // (el giro, sobre el pecho; la altura, sobre el horizonte —9 dic 2026, el autor: «en otros es como si mirara hacia arriba y se quedara
      // sin nuca»—: agachado en la espera, el pecho va inclinado 30-40° y «al frente» del pecho era mirar al suelo; una persona que espera
      // mira a la altura de los ojos, al frontis o a la grada)
      PE.getWorldQuaternion(_mp); _mc.copy(delantePecho).applyQuaternion(_mp); _mc.y = 0; if (_mc.lengthSq() < 1e-6) _mc.set(0, 0, 1); _mc.normalize(); _mu.set(0, 1, 0); _mr2.crossVectors(_mc, _mu).normalize();
      const [yw, pt] = char._ojeoD; _mb.copy(_mc).multiplyScalar(Math.cos(pt) * Math.cos(yw)).addScaledVector(_mr2, Math.cos(pt) * Math.sin(yw)).addScaledVector(_mu, Math.sin(pt)).normalize();
      lento = 0.45; { const k = 1 - Math.exp(-dt / (lento / 2)); miraDir1 = miraDir1 ? miraDir1.lerp(_mb, k).normalize() : _mb.clone(); miraDir = miraDir ? miraDir.lerp(miraDir1, k).normalize() : miraDir1.clone(); } quiere = 0.85; }
    // (y el peso, también en dos tiempos: al empezar o dejar de seguir la pelota, el cuello no arranca de golpe)
    { const k = 1 - Math.exp(-dt / 0.125); miraW1 += (quiere - miraW1) * k; miraW += (miraW1 - miraW) * k; }
    if (miraW < 0.01 || !miraDir) return;
    // (EL CUELLO NO SE DEFORMA —7 dic 2026, noche; el autor: «el cuello no se deforma. Tiene un ligero movimiento»—: la cara mira
    // a la pelota, pero como mucho 60° sobre el pecho, lo que gira una persona sin forzar; más allá, la cabeza se queda en el tope
    // y la pelota la siguen los ojos. Antes, la cabeza del golpe más estos 70° llegaban a 110° y el cuello se retorcía)
    // (a los lados, como mucho 60°; hacia arriba, hasta 70° —el gancho y la volea miran la pelota por encima de la cabeza— y hacia
    // abajo, 45°. Antes, 60° hacia todos lados: el gancho no llegaba a mirar arriba —el autor: «Ni el gancho está bien»—)
    _mt.copy(miraDir);
    if (delantePecho && arribaPecho) { PE.getWorldQuaternion(_mp); _mc.copy(delantePecho).applyQuaternion(_mp); _mu.copy(arribaPecho).applyQuaternion(_mp); _mr2.crossVectors(_mc, _mu).normalize();
      const G = Math.PI / 180, pit = Math.asin(Math.max(-1, Math.min(1, _mt.dot(_mu)))); let yaw = Math.atan2(_mt.dot(_mr2), _mt.dot(_mc));
      // (CON LA PELOTA A LA ESPALDA, HACIA EL LADO POR EL QUE IBA —9 dic 2026, tarde: medido en partido, cuando el rival pegaba desde
      // detrás, la pelota pasaba justo por la espalda y el giro saltaba de +75° a -75° de una imagen a otra: la cabeza oscilaba de un
      // hombro al otro, tirones de 40 grados por imagen² en el cuello—: más allá de 120° a un lado, el lado no cambia hasta que la
      // pelota vuelve por delante)
      if (Math.abs(yaw) < 120 * G) char._miraLado = Math.sign(yaw) || 1;
      else if (char._miraLado && Math.sign(yaw) !== char._miraLado) yaw = char._miraLado * (2 * Math.PI - Math.abs(yaw));
      // (9 dic 2026: a los lados, 75°, y hacia abajo, 50° —lo que gira un cuello sano sin forzar; antes, 60° y 45°—; arriba, 70°)
      // (y por la tarde, con las articulaciones del cuello en su sitio —tools/pelotari-cuello.mjs—: arriba, 60°, y abajo, 45°: lo que
      // dobla una columna cervical sin forzar; más allá, la pelota la siguen los ojos)
      // (9 dic, noche: 70° a los lados, 50° arriba y 40° abajo —con lo de antes, en los topes el cuello se veía forzado y largo—)
      const y2 = Math.max(-70 * G, Math.min(70 * G, yaw)), p2 = Math.max(-40 * G, Math.min(50 * G, pit));
      if (y2 !== yaw || p2 !== pit) _mt.copy(_mc).multiplyScalar(Math.cos(p2) * Math.cos(y2)).addScaledVector(_mr2, Math.cos(p2) * Math.sin(y2)).addScaledVector(_mu, Math.sin(p2)).normalize(); }
    // (el giro de la cara hasta allí, como mucho 70°, y de él, el peso de ahora: un poco el cuello —el 30 %— y el resto la cabeza)
    // (el cuello lleva el 40 % y la cabeza el resto: así se ve girar el cuello y no solo la cabeza sobre él —9 dic 2026—; antes, 30 % y 60 %
    // de un 90 %, y la cara se quedaba a un tercio de la pelota)
    _mr.setFromUnitVectors(_mf, _mt); const ang = 2 * Math.acos(Math.min(1, Math.abs(_mr.w)));
    if (ang > 80 * Math.PI / 180) _mr.copy(_mI.identity().slerp(_mr, (80 * Math.PI / 180) / ang));
    // (y por la tarde, la mitad cada uno: el cuello gira sobre la séptima vértebra y la cabeza sobre la primera, como en una persona)
    // (9 dic, noche: el cuello, el 40 % y la cabeza el resto —con la mitad, al mirar arriba el cuello se estiraba y parecía más largo—)
    giraMundo(NK, _mI.identity().slerp(_mr, miraW * 0.4));
    HD.getWorldQuaternion(_mq); _mf.copy(delanteCab).applyQuaternion(_mq); _mr.setFromUnitVectors(_mf, _mt);
    const ang2 = 2 * Math.acos(Math.min(1, Math.abs(_mr.w))), tope = 80 * Math.PI / 180 * (1 - 0.5 * miraW);
    if (ang2 > tope) _mr.copy(_mI.identity().slerp(_mr, tope / ang2));
    giraMundo(HD, _mI.identity().slerp(_mr, miraW * 0.9));
  }
  // (y la mano sobre el suelo otra vez si el cuerpo baja para pisar, al final de la imagen: _pisaSuelo)
  if (GE) char._sueloManos = sueloManos;
  // (LAS MANOS FUERA DE LA CABEZA, SIN SALTOS. Medido en partido —7 dic 2026, la estirada forzada—: el antebrazo derecho daba
  // tirones de 137 y 159 grados por imagen² cuando el brazo pasaba junto a la cabeza. No era la estirada ni ningún ajuste de
  // aquí: era sinCabeza (match.js), que saca la mano de la cabeza después de todo, cuando el cuerpo ya está alisado, y de una
  // imagen a otra la sacaba o no. En el cuerpo nuevo se hace aquí, con el resto de ajustes y antes del alisado de tirones
  // —_sinTirones—, que reparte en unas imágenes lo que antes era un salto; el partido ya no la llama para él)
  if (GE) char.sinCabezaDentro = true;
  // (TIRARSE A MEDIO GOLPE, SIN QUE EL TRONCO SALTE —22 dic 2026—: el golpe que venía haciendo se quita de una vez, que mezclado con la estirada tiraba del
  // brazo, y el pecho pasaba en una imagen de girado a recto —hasta 1.100 rad/s²—. Lo que llevaba girado se deshace en dos décimas. prueba-ritmo, R9)
  let TRC = null, antesEst = false, tEst = 9; const _tq = new THREE.Quaternion(), _tI = new THREE.Quaternion();
  const troncoSuave = (dt) => {
    TRC ||= ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'].map(n => B['mixamorig' + n]).filter(Boolean).map(b => ({ b, p: b.quaternion.clone(), o: new THREE.Quaternion() }));
    const est = !!get()?.estirada; if (est && !antesEst) { tEst = 0; for (const x of TRC) x.o.copy(x.p).multiply(_tq.copy(x.b.quaternion).invert()); } antesEst = est;
    if (tEst < 0.24) { const k = 1 - tEst / 0.24, w = k * k * (3 - 2 * k); for (const x of TRC) x.b.quaternion.premultiply(_tq.copy(_tI).slerp(x.o, w)); tEst += Math.max(0, dt || 0); }
    for (const x of TRC) x.p.copy(x.b.quaternion);
  };
  // (LA MANO DEL GOLPE, FIRME —26 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P17—: donde el golpe la deja —en la pelota, al tocarla— es donde
  // se ve. Después de colocarla vienen el cuerpo que se asienta en el suelo, el alisado de tirones y los pies: el tronco y el brazo, alisados, se quedaban atrás —7-8 cm
  // cada uno, medido con la pelota a la altura del pecho— y la mano, con ellos: a 25-34 cm de la pelota en la dejada alta, a 16-26 en uno de cada diez golpes de
  // cualquier partido, cuando tocarla son 11-13 —de la palma al centro de la pelota—. Ahora, tras el alisado, la muñeca vuelve al sitio en que el golpe la dejó: de nada,
  // 15 centésimas antes de tocarla, a entera al tocarla; pasado el contacto, lo que venía corrigiendo se suelta en una décima —con el juego a trompicones, seguir
  // firme durante el seguimiento daba un vaivén de 5 cm: tools/prueba-ritmo.mjs, R4—. SIN=__manoSuelta)
  // (EL GANCHO, LA VOLEA, EL GOLPE ALTO Y EL BESAGAIN, COMO ESTABAN: su golpe deja el brazo largo aunque la pelota pase pegada al hombro —SITIO.codo— y entonces el
  // sitio en que queda la mano no es el de la pelota; medido: con la mano firme, la volea pasaba de 13,5 a 16 cm de mediana. Quedan para su propio repaso)
  // (Y CADA MANO ENTRA Y SALE DE ESA FIRMEZA POCO A POCO, en una décima: si el golpe cambia de brazo al tocarla, la mano nueva llega sin armar y es el alisado quien
  // reparte ese salto —tools/prueba-ritmo.mjs, R5: sin esto, 35-51 m/s en una imagen—; y la que deja de pegar se suelta igual)
  const _mfA = new THREE.Vector3(), _mfB = new THREE.Vector3(), MF = [IKL, IKR].map(K => ({ K, w: 0, t: 0, p: new THREE.Vector3(), d: new THREE.Vector3(), hay: false, ge: null, bloq: false })),
    // (Y UN GOLPE NUEVO NO HEREDA LA FIRMEZA DEL ANTERIOR: si la máquina cambia de idea —otro golpe, quizá con el mismo brazo—, la postura salta y ese salto es del
    // alisado; la mano firme primero se suelta —lo que venía corrigiendo se va en una décima, sin seguir a la postura nueva— y luego, si queda tiempo, vuelve a entrar)
    firme = (K, t) => { const g = char._ge; if (SITIO.re.test(g?.n || '')) return; for (const m of MF) if (m.K === K && K) {
      if (m.ge !== g) { if (m.w > 0.05) m.bloq = true; m.ge = g; }
      if (m.bloq) { if (m.w <= 0.05) m.bloq = false; else continue; }
      m.t = Math.max(m.t, t); } };
  char.manoFirme = (dt) => { if (globalThis.__manoSuelta) { topeVuelta(dt); return; } let va = false;
    for (const m of MF) { if (!m.K || !(m.w > 0.002)) { m.hay = false; continue; } if (!va) { char.root.updateMatrixWorld(true); va = true; }
      // (lo que hay que devolverle —de donde la ha dejado el alisado a donde la dejó el golpe—, sin escalones: el sitio en que se toca la pelota no es al milímetro el
      // previsto, y en la imagen del contacto la mano daba un paso atrás de 2-3 cm que antes repartía el alisado: a 240 imágenes por segundo, un vaivén —tools/
      // prueba-ritmo.mjs, «parpadeo»: 1-2 cm, de una a cuatro veces cada medio minuto; ahora, ninguna—. En dos centésimas; y en una imagen larga —el juego a
      // trompicones: ahí el paso atrás llega a 6 cm—, como mucho la mitad de una vez. __firmeSeca: sin repartir)
      m.K.h.getWorldPosition(_mfA); _mfB.copy(m.p).sub(_mfA); if (!m.hay || globalThis.__firmeSeca) { m.d.copy(_mfB); m.hay = true; } else if (m.t > 0) m.d.lerp(_mfB, dt > 0 ? 1 - Math.exp(-dt / Math.max(0.02, 1.5 * dt)) : 1);   // (soltándose —nadie la pide ya—, lo que venía corrigiendo, tal cual: no sigue a la postura de ahora)
      manoA(m.K, _mfA.add(m.d), m.w, true); }
    if (va) char.root.updateMatrixWorld(true); topeVuelta(dt); };
  // (Y LA MANO QUE VUELVE DE LA PELOTA A SU GOLPE, CON TOPE —28 dic 2026; tools/prueba-ritmo.mjs, R5, «tocando la pelota en cualquier sitio alrededor del hombro»—: va
  // por su arco, pero encima se le suman lo que se mueve el propio golpe y lo que devuelve el alisado de tirones del salto a la pelota, y entre todo llegaba a 30-33
  // m/s. Lo último que se hace con ella, sobre lo que se ve: de una imagen a la siguiente no pasa de lo que da un brazo —manoVuelve.js, ARCO.tope—, y si se queda
  // atrás, alcanza a su golpe en unas centésimas. Vista desde el hombro y girada con el cuerpo. SIN=__manoSinTope: como estaba)
  const topeVuelta = (dt) => { sigueFalta = 0; if (!sigueK || !(sigueArco > 0) || !(dt > 0) || globalThis.__manoSinTope) return;
    char.root.updateMatrixWorld(true); sigueK.a.getWorldPosition(_sgS); sigueK.h.getWorldPosition(_sgO).sub(_sgS); char.root.getWorldQuaternion(_sgRq);
    if (sigueAge > 0) { sigueFalta = topeMano(_sgO, _sgA.copy(sgAnt).applyQuaternion(_sgRq), ARCO.tope * dt); if (sigueFalta > 0) { manoA(sigueK, _sgA.copy(_sgO).add(_sgS), 1, true); char.root.updateMatrixWorld(true); } }
    sgAnt.copy(_sgO).applyQuaternion(_sgRq.invert()); };
  const p0 = char.post; char.post = (c, dt) => { for (const m of MF) m.t = 0; p0(c, dt); if (GE) troncoSuave(dt); if (!globalThis.__sinAparta) apartaManos(c); if (GE) { c.paredes = get()?.paredes || null; if (!globalThis.__sinSueloManos) sueloManos(); if (!globalThis.__sinMirada) miraPelota(get(), dt); if (!globalThis.__sinCabeza && !sinCabFallo) try { sinCabeza(THREE, c.root, { suelo: true, hombro: true }); } catch (e) { console.warn('cabeza', e); sinCabFallo = true; } }
    { const paso = dt > 0 ? dt / 0.1 : 0; let va = false; for (const m of MF) { m.w += Math.max(-paso, Math.min(paso, m.t - m.w)); if (m.K && m.w > 0.002) { if (!va) { c.root.updateMatrixWorld(true); va = true; } m.K.h.getWorldPosition(m.p); if (m.K.quisoVa) m.p.copy(m.K.quiso); } if (m.K) m.K.quisoVa = false; } } };   // (los __sin…: para las pruebas) (quiso: a donde el golpe quería llevarla y no llegó; golpeMano)
  // para el juego, la última red: si la pelota que se dibuja (centro B y radio r, en el mundo) queda dentro de una de sus
  // manos, se aparta lo justo, desde el centro de esa palma hacia fuera (si está justo en el centro, hacia donde mira la
  // palma). Mueve B y devuelve cuánto. Lo usa pelota/match.js después de mover a todos
  const _fw = new THREE.Vector3(), _fc = new THREE.Vector3(), _fd = new THREE.Vector3();
  char.fueraDeManos = (Bc, r) => {
    let s = 0;
    for (const lado of ['R', 'L']) {
      const K = lado === 'R' ? IKR : IKL; if (!K) continue;
      K.h.getWorldPosition(_fw); if (_fw.distanceToSquared(Bc) > (0.32 + r) * (0.32 + r)) continue;
      // (la pelota del saque que cogen sus dedos, en su sitio: los dedos la aprietan a propósito, como los de un pelotari, y
      // apartarla la sacaba de la mano; dedos.js, bola)
      const bo = char.dedos?.pedidos?.[lado] === 'pelota' && char.dedos.D?.[lado]?.bola;
      if (bo && K.h.localToWorld(_fc.fromArray(bo.c)).distanceTo(Bc) < 0.5 * r) continue;
      const L = puntos(lado); if (!L) continue;
      const pal = lado === 'R' ? palma() : palmaL();
      if (pal) K.h.localToWorld(_fc.copy(pal.c)); else _fc.copy(_fw);
      _fd.copy(Bc).sub(_fc); const dl = _fd.length();
      if (dl > 0.01) _fd.divideScalar(dl); else if (pal) _fd.copy(pal.n).transformDirection(K.h.matrixWorld); else continue;
      s += apartaDeMano(L, Bc, r, _fd);
    }
    return s;
  };
  // (LA PELOTA PEGADA AL TACO. El autor, 9 dic 2026, noche: «la pelota tiene que golpear directamente en el taco. No puede haber ningún
  // milímetro de distancia en el golpeo». pegaAMano: mueve la esfera —centro Bc y radio r, en el mundo— hacia la palma de esa mano hasta
  // tocar el primer punto de la mano, los tacos incluidos; si por ese camino no toca ninguno, a la palma por fuera. Si ya la toca o está
  // dentro, nada —de dentro la saca fueraDeManos—. Devuelve lo que la ha movido. huecoMano: cuánto le falta para tocarla —negativo si está
  // dentro—, para las pruebas)
  const _pgA = new THREE.Vector3(), _pgD = new THREE.Vector3(), _pgN = new THREE.Vector3(), _pgS = new THREE.Vector3();
  // (la esfera de radio r que sale de S hacia D —unitario—: cuánto avanza hasta tocar el primer punto de la mano; 0 si ya toca al salir,
  // Infinity si por ahí no hay mano)
  // (y en hit, si se pasa, el punto de la mano que toca primero)
  const rayoMano = (L, S, D, r, hit = null) => {
    let t = Infinity; const R2 = r * r;
    for (const { b, p } of L) {
      const e = b.matrixWorld.elements;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i], y = p[i + 1], z = p[i + 2];
        const wx = e[0] * x + e[4] * y + e[8] * z + e[12] - S.x, wy = e[1] * x + e[5] * y + e[9] * z + e[13] - S.y, wz = e[2] * x + e[6] * y + e[10] * z + e[14] - S.z;
        const w2 = wx * wx + wy * wy + wz * wz; if (w2 < R2) { if (hit) hit.set(wx + S.x, wy + S.y, wz + S.z); return 0; }
        const a = wx * D.x + wy * D.y + wz * D.z, q = w2 - a * a;
        if (a > 0 && q < R2) { const tt = a - Math.sqrt(R2 - q); if (tt < t) { t = tt; if (hit) hit.set(wx + S.x, wy + S.y, wz + S.z); } }
      }
    }
    return t;
  };
  const _pgH = new THREE.Vector3(), _pgT = new THREE.Vector3(), _pgF = new THREE.Vector3();
  // (LO QUE SE MIDE UNA VEZ, MEDIDO AL CARGAR —26 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—: los puntos de cada mano,
  // las palmas y el volumen de la cabeza se medían la primera vez que hacían falta —el primer saque, la primera mano arriba—, en mitad del juego: 15 y
  // 20-30 ms de imagen parada, medido. El partido lo pide al cargar: game/fronton.js, preparaPiel)
  char.calienta = () => { try { puntos('R'); puntos('L'); palma(); palmaL(); } catch (e) { /* al usarlo */ } try { preparaCabeza(THREE, char.root); } catch (e) { /* al usarlo */ } };
  char.pegaAMano = (Bc, r, lado) => {
    const K = lado === 'L' ? IKL : IKR, L = puntos(lado), pal = lado === 'L' ? palmaL() : palma(); if (!K || !L) return -1;   // (-1: no se puede; 0: ya la toca)
    char.root.updateMatrixWorld(true);
    // (en el TACO —la parte de arriba de la palma y la base de los dedos, tacoLoc—: la pelota sale de delante de él, a 3 cm de la mano, y va
    // hacia la palma hasta tocar el primer punto de la mano, tacos incluidos; así queda pegada, sin un milímetro de hueco, también con la
    // mano en cuna. Antes iba de donde estuviera la pelota hacia el centro de la palma y en la sotamano tocaba primero la punta de un dedo;
    // y delante del centro de la palma a su grosor, que es lo que más sobresale de ella, quedaba a 7 mm)
    if (pal && !globalThis.__tacoRayo) {
      const sc = K.h.getWorldScale(_pgD).x;
      K.h.localToWorld(_pgA.copy(tacoLoc(K, pal))); _pgN.copy(pal.n).transformDirection(K.h.matrixWorld); _pgF.copy(pal.d).transformDirection(K.h.matrixWorld);
      // (EN LOS TACOS, NO EN UN DEDO —10 dic 2026; el autor: «que la pelota toque la mano al golpear. Toque los tacos»—: con la mano en cuna, en
      // la derecha el anular asomaba por delante del taco y la pelota lo tocaba a él primero, 2,6 cm hacia las puntas. Si lo primero que toca
      // queda más de 1,2 cm hacia los dedos, la pelota se corre ese tanto hacia la muñeca, como mucho 3 cm, y se vuelve a acercar: queda en el
      // taco, con la base de los dedos alrededor)
      let off = 0, t = Infinity;
      for (let it = 0; it < 3; it++) {
        _pgT.copy(_pgA).addScaledVector(_pgF, -off); _pgS.copy(_pgT).addScaledVector(_pgN, pal.grosor * sc + r + 0.03); _pgD.copy(_pgN).negate();
        t = rayoMano(L, _pgS, _pgD, r, _pgH); if (t === Infinity) break;
        const haciaDedos = _pgH.sub(_pgA).dot(_pgF); if (haciaDedos < 0.012 || off >= 0.03) break;
        off = Math.min(0.03, off + haciaDedos - 0.004);
      }
      if (t < Infinity) _pgS.addScaledVector(_pgD, t); else _pgS.copy(_pgT).addScaledVector(_pgN, pal.grosor * sc + r);
      const d = Bc.distanceTo(_pgS); Bc.copy(_pgS); return d < 5e-4 ? 0 : d;
    }
    if (pal) K.h.localToWorld(_pgA.copy(pal.c)); else K.h.getWorldPosition(_pgA);
    _pgD.copy(_pgA).sub(Bc); const dl = _pgD.length(); if (dl < 1e-5) return 0; _pgD.divideScalar(dl);
    const t = rayoMano(L, Bc, _pgD, r); if (t === 0) return 0;
    if (t === Infinity) {   // (por ese camino no hay mano: a la palma, por fuera, a su grosor)
      if (!pal) return 0; _pgN.copy(pal.n).transformDirection(K.h.matrixWorld);
      const s0 = Bc.clone(); Bc.copy(_pgA).addScaledVector(_pgN, pal.grosor * K.h.getWorldScale(_pgS).x + r); return Bc.distanceTo(s0);
    }
    Bc.addScaledVector(_pgD, t); return t;
  };
  // (para las pruebas: con qué parte de la mano toca la pelota —el punto de la mano más cerca de ella—: el hueso y cuánto queda del taco
  // a lo largo de la mano, en cm —positivo hacia las puntas de los dedos, negativo hacia la muñeca—)
  char.dondeToca = (Bc, r, lado) => {
    const K = lado === 'L' ? IKL : IKR, L = puntos(lado), pal = lado === 'L' ? palmaL() : palma(); if (!K || !L || !pal) return null;
    char.root.updateMatrixWorld(true); let m = Infinity, hb = null; const P = new THREE.Vector3(), Q = new THREE.Vector3();
    for (const { b, p } of L) { const e = b.matrixWorld.elements; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2];
      Q.set(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); const d = Q.distanceTo(Bc); if (d < m) { m = d; hb = b; P.copy(Q); } } }
    const T = K.h.localToWorld(tacoLoc(K, pal).clone()), D = pal.d.clone().transformDirection(K.h.matrixWorld);
    return { hueco: m - r, cm: 100 * P.sub(T).dot(D), hueso: hb?.name || '' };
  };
  // (el centro de la palma y hacia dónde mira, en el mundo, para las pruebas: la cámara de frente a la palma)
  char.palmaMundo = (lado) => { const K = lado === 'L' ? IKL : IKR, pal = lado === 'L' ? palmaL() : palma(); if (!K || !pal) return null; char.root.updateMatrixWorld(true);
    return { c: K.h.localToWorld(pal.c.clone()), n: pal.n.clone().transformDirection(K.h.matrixWorld), d: pal.d.clone().transformDirection(K.h.matrixWorld), t: K.h.localToWorld(tacoLoc(K, pal).clone()) }; };
  char.huecoMano = (Bc, r, lado) => {
    const L = puntos(lado); if (!L) return null; char.root.updateMatrixWorld(true); let m = Infinity;
    for (const { b, p } of L) { const e = b.matrixWorld.elements; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2];
      const d = Math.hypot(e[0] * x + e[4] * y + e[8] * z + e[12] - Bc.x, e[1] * x + e[5] * y + e[9] * z + e[13] - Bc.y, e[2] * x + e[6] * y + e[10] * z + e[14] - Bc.z); if (d < m) m = d; } }
    return m - r;
  };
}
