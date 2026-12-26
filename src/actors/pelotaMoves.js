// Movimientos de pelota a mano para el pelotari de Meshy (esqueleto de Mixamo), hechos aquí a partir de poses clave: la
// postura de espera, el golpe de derecha y el de izquierda, la sotamano, el golpe de aire, el saque, el desplazamiento
// lateral, celebrar el tanto, lamentarlo, saludar y el reposo. Meshy solo traía correr, andar, un tajo y un puño en alto,
// y de ahí salían recortes que no parecían pelota (noviembre de 2026).
// Cada pose dice, en los ejes del personaje (mira a +Z, +X a su izquierda, +Y arriba; grados y metros):
//   c        cuánto se mueve la cadera
//   H S S1 S2 N Hd LS RS   giro de la cadera, la espalda en tres trozos, el cuello, la cabeza y los hombros, cada uno
//            respecto a su padre (orden YXZ: primero se inclina de lado, luego adelante y al final gira)
//   Lm Rm    dónde va cada mano (la muñeca), contada como si el pecho estuviera en reposo: el pecho la lleva consigo
//   Lc Rc    hacia dónde apunta el codo, igual
//   Lw Rw    cuánto se dobla la muñeca
//   Lt Rt    cuánto gira el antebrazo sobre sí mismo (la palma hacia dentro, hacia abajo…)
//   Lp Rp    cuánto se mueve cada tobillo desde su sitio en reposo, en el suelo
//   Lr Rr    giro de cada pie en el mundo (x: levanta el talón; y: punta afuera o adentro)
// Brazos y piernas se colocan con cinemática inversa de dos huesos: los pies se quedan donde se dice, sin resbalar ni
// meterse en el suelo, y las manos llegan a su sitio. Entre pose y pose, curva suave; se hornea a 30 fotogramas por
// segundo en pistas normales de three.js, sin pesar nada en la descarga: se hacen al cargar el modelo.
import * as THREE from 'three';
import { GOLPES_REALES } from './golpesReales.js';

const G = Math.PI / 180, FPS = 30;
const HUESOS = { H: 'Hips', S: 'Spine', S1: 'Spine1', S2: 'Spine2', N: 'Neck', Hd: 'Head', LS: 'LeftShoulder', RS: 'RightShoulder', LA: 'LeftArm', RA: 'RightArm', LF: 'LeftForeArm', RF: 'RightForeArm', LH: 'LeftHand', RH: 'RightHand',
  LU: 'LeftUpLeg', RU: 'RightUpLeg', LL: 'LeftLeg', RL: 'RightLeg', LP: 'LeftFoot', RP: 'RightFoot', LT: 'LeftToeBase', RT: 'RightToeBase' };
const GIROS = ['H', 'S', 'S1', 'S2', 'N', 'Hd', 'LS', 'RS'];

// ---------- las poses ----------
// (las manos, en el pecho en reposo: el hombro izquierdo está en x 0,18, y 1,04; el brazo entero llega a unos 0,39 m)
const REPOSO = { c: [0, -0.008, 0], S: [2, 0, 0], N: [-1, 0, 0], Lm: [0.215, 0.70, 0.08], Lc: [0.3, -0.2, -1], Rm: [-0.215, 0.70, 0.08], Rc: [-0.3, -0.2, -1], Lr: [0, 6, 0], Rr: [0, -6, 0] };
// (Y DE PIE Y QUIETO, LOS BRAZOS SUELTOS —26 dic 2026; el autor: «El rival espera la pelota para sacar con las palmas hacia atrás. Esas posturas no son muy normales»—.
// El reposo de pie —«Idle»: el que espera a que le pasen la pelota para sacar, el que mira un saque— se hacía con REPOSO a secas: las manos a 21 cm del centro, los
// brazos abiertos en «A», y sin el giro del antebrazo del cuerpo nuevo: las palmas, mirando hacia atrás —medido: −0,8, donde −1 es del todo—. Sus gestos de después
// del tanto —negar, los tacos— sí salían y volvían a un reposo con los brazos sueltos y las palmas hacia los muslos, hecho el 5 de diciembre: había dos reposos.
// Ahora hay uno, este, y el de pie lo usa. Lo vigila tools/prueba-posturas.mjs, PE1)
const REPOSO_SUELTO = { ...REPOSO, Rm: [-0.165, 0.68, 0.06], Rc: [-0.3, -0.2, -1], RtN: 30, Lm: [0.165, 0.68, 0.06], Lc: [0.3, -0.2, -1], LtN: -30 };
// (de espera: rodillas dobladas, el cuerpo adelante, las manos delante de la tripa, los pies abiertos y la cabeza arriba,
// mirando al frontis. Los codos abajo, junto al cuerpo, los antebrazos hacia delante y las palmas una frente a la otra: el
// autor, 2 de diciembre de 2026, «las palmas de las manos hacia adentro, que miren hacia adentro». Antes iban con los codos
// abiertos y las palmas hacia abajo. El cuerpo nuevo lleva su propio giro, LtN/RtN: su mano en reposo está girada de otra
// manera, y con el mismo giro que el de siempre las palmas le miraban arriba)
const ESPERA = { c: [0, -0.11, -0.03], H: [8, 0, 0], S: [10, 0, 0], S1: [6, 0, 0], S2: [4, 0, 0], N: [-10, 0, 0], Hd: [-12, 0, 0],
  Lm: [0.17, 0.9, 0.26], Lc: [0.3, -1, -0.4], Rm: [-0.17, 0.9, 0.26], Rc: [-0.3, -1, -0.4], Lt: 50, Rt: -50, LtN: -10, RtN: 10, Lp: [0.07, 0, 0.05], Rp: [-0.07, 0, -0.05], Lr: [0, 10, 0], Rr: [0, -10, 0] };
const ESPERA_B = { ...ESPERA, c: [0.01, -0.125, -0.03], H: [10, 2, 0], S: [11, 2, 0] };
// (derecha: armado de lado, con el hombro izquierdo hacia el frontis, el brazo derecho atrás y bajo; golpe con el peso
// adelante y la mano abierta a la altura de la rodilla; y el brazo que sigue cruzando el cuerpo)
const ARMADO = { c: [-0.08, -0.14, -0.04], H: [8, -50, 0], S: [10, -20, 6], S1: [6, -12, 0], S2: [4, -8, 0], N: [-8, 36, 0], Hd: [-10, 30, 0],
  Rm: [-0.46, 0.80, -0.22], Rc: [0, -1, -0.4], Rw: 25, Rt: 0, Lm: [0.52, 1.0, 0.16], Lc: [0.2, -1, -0.4], Lp: [0.10, 0, 0.12], Rp: [-0.10, 0, -0.08], Lr: [0, 10, 0], Rr: [0, -35, 0] };
const PASO = { ...ARMADO, c: [-0.06, -0.10, -0.03], H: [8, -30, 0], S: [10, -12, 3], S1: [6, -6, 0], Rm: [-0.40, 0.82, -0.08], Lm: [0.40, 0.96, 0.24], Lp: [0.09, 0.07, 0.05], Lr: [-10, 5, 0] };
const IMPACTO = { c: [0, -0.16, 0.05], H: [10, 8, 0], S: [16, 6, -3], S1: [8, 5, 0], S2: [4, 5, 0], N: [-14, -10, 0], Hd: [-12, -8, 0],
  Rm: [-0.30, 0.74, 0.30], Rc: [-0.4, -1, 0], Rw: 0, Rt: 0, Lm: [0.44, 0.86, -0.18], Lc: [0.4, -1, 0.3], Lp: [0.10, 0, 0.22], Rp: [-0.10, 0.02, -0.08], Lr: [0, 10, 0], Rr: [10, -20, 0] };
// (la derecha, a medio bajar: la cadera ya gira hacia el frontis y el peso pasa al pie de delante; los hombros y el brazo,
// aún atrás. El autor, 2 dic 2026: «el cuerpo gira un poco desde la cadera, que es ahí donde se hace la fuerza»)
const BAJA = { ...ARMADO, c: [-0.04, -0.16, 0.0], H: [9, -26, 0], S: [12, -26, 4], S1: [7, -14, 0], S2: [4, -9, 0], N: [-10, 20, 0], Hd: [-11, 16, 0],
  Rm: [-0.47, 0.76, -0.14], Rc: [0, -1, -0.4], Rw: 20, Lm: [0.50, 0.96, 0.06], Lc: [0.3, -1, -0.1], Lp: [0.10, 0, 0.20], Rp: [-0.10, 0, -0.08], Lr: [0, 10, 0], Rr: [4, -28, 0] };
// (la derecha del pelotari nuevo, como en las fotos que pasó el autor el 2 dic 2026 —«en todos los golpes revisa a fondo
// todas las referencias»—: arma erguido y de lado, con la cadera cerrada, el codo doblado arriba y la mano junto a la cabeza,
// y el otro brazo delante, señalando la pelota; y al bajar abre primero la cadera, el pecho la sigue y el brazo baja el
// último, por detrás. Las manos, calculadas desde la dirección de cada brazo: tools/pelotari-posturas.html, __ajusta)
const ARMADO_N = { ...ARMADO, c: [-0.06, -0.12, -0.04], H: [6, -45, 0], S: [2, -14, 4], S1: [1, -8, 0], S2: [1, -4, 0], N: [-6, 34, 0], Hd: [-8, 28, 0],
  Rm: [-0.351, 1.267, -0.034], Rc: [-1, 0.3, 0], Rw: 20, Rt: -20, Lm: [0.523, 1.028, 0.033], Lc: [0.5, -1, -0.3] };
const PASO_N = { ...ARMADO_N, c: [-0.06, -0.10, -0.03], H: [8, -30, 0], S: [6, -10, 3], S1: [4, -6, 0], Rm: [-0.36, 1.05, -0.06], Rc: [-1, -0.3, -0.2], Lm: [0.42, 0.98, 0.20], Lp: [0.09, 0.07, 0.05], Lr: [-10, 5, 0] };
const BAJA_N = { ...BAJA, c: [-0.04, -0.15, 0.0], H: [8, -10, 0], S: [6, -18, 2], S1: [4, -10, 0], S2: [2, -6, 0], N: [-8, 22, 0], Hd: [-10, 18, 0],
  Rm: [-0.485, 0.914, -0.037], Rc: [-0.3, -1, -0.4], Rw: 20, Rt: -10, Lm: [0.472, 0.902, -0.007], Lc: [0.4, -1, 0.2] };
const SIGUE = { c: [0.07, -0.10, 0.08], H: [6, 45, 0], S: [10, 18, -4], S1: [5, 12, 0], S2: [3, 8, 0], N: [-10, -30, 0], Hd: [-10, -24, 0],
  Rm: [0.12, 1.14, 0.22], Rc: [-1, -0.4, -0.2], Rt: -70, Lm: [0.40, 0.90, -0.15], Lc: [0.4, -1, 0], Lp: [0.10, 0, 0.22], Rp: [-0.07, 0.05, -0.01], Lr: [0, 10, 0], Rr: [32, 0, 0] };
// (sotamano: la pelota baja, casi en el suelo; muy agachado, de abajo arriba)
const ARMADO_B = { ...ARMADO, c: [-0.06, -0.21, -0.05], H: [14, -30, 0], S: [18, -10, 4], S1: [10, -6, 0], N: [-16, 20, 0], Hd: [-16, 18, 0], Rm: [-0.45, 0.80, -0.14], Rc: [0, -1, -0.3], Lm: [0.44, 0.92, 0.20],
  Lp: [0.10, 0, 0.18], Rp: [-0.12, 0, -0.10] };
const IMPACTO_B = { ...IMPACTO, c: [0, -0.24, 0.03], H: [18, -6, 0], S: [22, 0, -2], S1: [10, 0, 0], N: [-20, 0, 0], Hd: [-18, 0, 0], Rm: [-0.30, 0.70, 0.20], Rc: [-0.2, -1, -0.2], Lp: [0.10, 0, 0.20], Rp: [-0.12, 0, -0.10] };
const SIGUE_B = { ...SIGUE, c: [0.04, -0.13, 0.06], H: [8, 30, 0], S: [10, 6, -3], Rm: [-0.10, 1.25, 0.25], Rc: [-1, -0.5, -0.4] };
// (LA FUERZA SALE DE LA CADERA. El autor, 2 dic 2026: «en los golpeos el cuerpo gira un poco desde la cadera, que es ahí
// donde se hace la fuerza». Entre el armado y el golpe, la cadera ya gira hacia el frontis y el peso pasa al pie de
// delante mientras los hombros y el brazo se quedan atrás un instante; luego llegan ellos, de latigazo. Antes todo giraba
// a la vez, como un bloque. Y al acabar, la cadera abierta del todo)
const BAJA_B = { ...ARMADO_B, c: [-0.03, -0.23, -0.01], H: [16, -16, 0], S: [20, -16, 2], S1: [10, -8, 0], S2: [4, -8, 0], N: [-18, 10, 0], Hd: [-17, 9, 0],
  Rm: [-0.46, 0.74, -0.10], Rc: [0, -1, -0.3], Rw: 20, Lm: [0.44, 0.90, 0.04], Lc: [0.3, -1, 0], Lp: [0.10, 0, 0.20], Rp: [-0.12, 0, -0.10], Lr: [0, 10, 0], Rr: [4, -30, 0] };
// (de aire: la pelota alta, por encima del hombro; el brazo arriba y de lado, el cuerpo inclinado a la izquierda)
const ARMADO_A = { ...ARMADO, c: [-0.05, -0.05, -0.03], H: [2, -35, 0], S: [2, -15, -8], S1: [2, -8, -4], N: [-10, 25, 6], Hd: [-14, 20, 0], Rm: [-0.36, 1.32, -0.12], Rc: [-0.6, -0.6, -0.8], Rw: 20,
  Lm: [0.48, 1.08, 0.18], Lc: [0.2, -1, -0.3] };
const IMPACTO_A = { ...IMPACTO, c: [0, -0.06, 0.04], H: [4, 6, 0], S: [6, 6, -8], S1: [3, 4, -4], N: [-16, -6, 4], Hd: [-16, -6, 0], Rm: [-0.30, 1.30, 0.26], Rc: [-1, -0.5, -0.2], Rw: 0 };
const SIGUE_A = { ...SIGUE, c: [0.05, -0.08, 0.06], Rm: [0.08, 1.02, 0.26], Rc: [-1, -0.2, 0] };
// (y el de aire a medio bajar, igual: la cadera por delante y el brazo todavía arriba y atrás)
const BAJA_A = { ...ARMADO_A, c: [-0.03, -0.06, 0.0], H: [3, -18, 0], S: [3, -18, -8], S1: [2, -10, -4], N: [-12, 14, 4], Hd: [-15, 12, 0], Rm: [-0.37, 1.34, -0.04], Rc: [-0.7, -0.5, -0.6], Rw: 12, Lm: [0.47, 1.0, 0.06] };
// (gancho: la pelota alta, por encima del hombro, y el brazo que viene de arriba y de fuera con el codo doblado, en gancho,
// para mandarla abajo y pegada a la pared; el cuerpo gira entero detrás del brazo y la mano acaba en la cadera contraria.
// La mano le pega por encima de la cabeza, con el brazo recto hacia arriba y algo abierto: la pide así el autor,
// noviembre de 2026. Tienen la cabeza grande y el brazo corto: con la mano hacia delante se tapaban la cara)
const IMPACTO_G = { ...IMPACTO, c: [0.02, -0.02, 0.05], H: [2, 8, 0], S: [-2, 5, -10], S1: [2, 3, -5], S2: [1, 2, 0], N: [-18, -16, 6], Hd: [-18, -12, 0],
  Rm: [-0.34, 1.39, -0.02], Rc: [-1, 0.3, -0.2], Rw: -10, Rt: -30, Lm: [0.40, 0.88, -0.10], Lc: [0.5, -1, 0.2] };
const SIGUE_G = { ...SIGUE, c: [0.08, -0.13, 0.08], H: [8, 55, 0], S: [14, 24, -6], S1: [7, 14, 0], S2: [4, 8, 0], N: [-10, -36, 0], Hd: [-8, -26, 0], Rm: [0.10, 0.88, 0.26], Rc: [-0.8, -0.6, 0.1], Rt: -80 };
// (el gancho del pelotari nuevo, de talla de adulto: el autor, 2 de diciembre de 2026, con fotos y el vídeo del gancho de
// Harkaitz Murua, «se deforma demasiado». Con el brazo recto hacia arriba y la cabeza echada 36° atrás, el hombro y el
// cuello se estiraban. Ahora, como en el vídeo: arma con el brazo de lado, el codo a la altura del hombro y el antebrazo
// hacia arriba, y el otro brazo delante para equilibrar; pega con la mano por encima de la cabeza y el codo sin estirar del
// todo, el tronco recto y la cabeza mirando a la pelota, sin echarla atrás; y la mano pasa por encima y cruza al otro lado)
const ARMADO_GN = { ...ARMADO_A, c: [-0.03, -0.05, -0.03], H: [2, -25, 0], S: [0, -12, -6], S1: [0, -6, -3], S2: [0, -3, 0], N: [-6, 18, 4], Hd: [-8, 14, 0],
  Rm: [-0.40, 1.22, -0.10], Rc: [-1, 0.1, -0.3], Rw: 10, Rt: -20, Lm: [0.34, 1.10, 0.30], Lc: [0.6, -1, -0.1] };
// (y la cadera manda, «el movimiento de cadera en pelota es muy importante», el autor, 2 dic 2026: arma con la cadera
// cerrada; al pegar ya está abierta hacia donde va la pelota y el pecho, un poco detrás; después gira entera y el pecho la
// sigue, y el brazo, el último, pasa por delante de la cabeza y baja cruzando hasta la cadera contraria, mientras el otro
// brazo se va atrás, junto al cuerpo: antes el giro lo hacía la espalda —más de 100°— y las dos manos se juntaban
// delante del pecho. Las manos, contadas con el pecho en reposo y sabiendo cuánto gira: van donde se dice en el mundo)
const IMPACTO_GN = { ...IMPACTO, c: [0.02, -0.04, 0.05], H: [3, 18, 0], S: [2, 2, -6], S1: [2, 0, -3], S2: [1, 0, 0], N: [-8, -10, 4], Hd: [-10, -8, 0],
  Rm: [-0.22, 1.36, 0.07], Rc: [-1, 0, 0], Rw: -5, Rt: -30, Lm: [0.25, 1.0, 0.36], Lc: [0.5, -1, 0.1] };
const PASA_GN = { ...IMPACTO_GN, c: [0.04, -0.07, 0.07], H: [5, 38, 0], S: [6, 6, -4], S1: [3, 4, -2], S2: [2, 2, 0], N: [-8, -18, 0], Hd: [-8, -12, 0],
  Rm: [-0.14, 1.34, 0.24], Rc: [-1, -0.2, -0.2], Rw: -10, Rt: 70, Lm: [0.22, 0.86, 0.22], Lc: [0.4, -1, 0.3] };
const SIGUE_GN = { ...SIGUE, c: [0.08, -0.12, 0.08], H: [8, 50, 0], S: [12, 10, -4], S1: [6, 6, 0], S2: [3, 3, 0], N: [-10, -22, 0], Hd: [-8, -16, 0],
  Rm: [-0.10, 0.84, 0.22], Rc: [-0.6, -1, 0], Rw: -10, Rt: 40, Lm: [0.40, 0.80, 0.12], Lc: [0.5, -1, 0.5] };
// (volea: antes del bote y alta, de la altura del hombro para arriba; no hay tiempo de armar, así que es un golpe corto y
// seco, con la mano por encima de la cabeza, el cuerpo erguido y poco recorrido después. Antes era a media altura; la
// pide así el autor, noviembre de 2026, y es como la cuenta el resumen del partido: la de debajo del hombro es «de aire»)
const ARMADO_V = { ...ARMADO, c: [-0.04, -0.04, -0.03], H: [2, -36, 0], S: [-2, -14, -8], S1: [-2, -8, -4], N: [-12, 26, 4], Hd: [-14, 20, 0], Rm: [-0.40, 1.30, -0.14], Rc: [-0.8, 0.1, -0.8], Rw: 15, Lm: [0.46, 1.06, 0.18] };
// (y la del pelotari nuevo, con el codo doblado, como en las fotos: con el brazo recto hacia arriba se estiraba el hombro)
const ARMADO_VN = { ...ARMADO_V, Rm: [-0.38, 1.24, -0.10], Rc: [-1, 0.1, -0.4] };
const IMPACTO_V = { ...IMPACTO, c: [0, -0.02, 0.03], H: [2, 6, 0], S: [-2, 4, -8], S1: [-2, 3, -4], S2: [0, 2, 0], N: [-14, -8, 4], Hd: [-16, -6, 0], Rm: [-0.30, 1.40, 0.04], Rc: [-1, 0.2, -0.3], Rw: 0, Lm: [0.42, 0.92, -0.12] };
const IMPACTO_VN = { ...IMPACTO_V, H: [3, 14, 0], S: [-2, 2, -6], S1: [-2, 1, -3], S2: [0, 1, 0], N: [-10, -8, 4], Hd: [-12, -6, 0], Rm: [-0.26, 1.30, 0.16], Rc: [-1, -0.1, -0.3] };
const SIGUE_V = { ...SIGUE, c: [0.04, -0.07, 0.07], H: [6, 24, 0], S: [8, 10, -2], S1: [4, 7, 0], N: [-12, -18, 0], Hd: [-12, -14, 0], Rm: [-0.08, 1.12, 0.32], Rc: [-0.8, -0.8, -0.1], Rt: -30 };
// (dejada: un toque suave, sin fuerza, para que muera junto al frontis; la mano, a la altura de la cintura, el brazo
// apenas atrás, la muñeca blanda y casi sin recorrido después. Antes se veía como el golpe de la altura de la pelota)
const ARMADO_D = { ...ARMADO, c: [-0.05, -0.12, -0.03], H: [8, -30, 0], S: [12, -12, 3], S1: [6, -6, 0], S2: [3, -4, 0], N: [-10, 24, 0], Hd: [-12, 18, 0], Rm: [-0.40, 0.86, -0.06], Rc: [0, -1, -0.4], Rw: 20, Lm: [0.44, 0.96, 0.20] };
const IMPACTO_D = { ...IMPACTO, c: [0, -0.13, 0.04], H: [9, 4, 0], S: [13, 3, -2], S1: [6, 2, 0], N: [-12, -4, 0], Hd: [-12, -4, 0], Rm: [-0.24, 0.86, 0.30], Rc: [-0.4, -1, -0.1], Rw: -5, Lm: [0.42, 0.88, -0.12] };
const SIGUE_D = { ...IMPACTO_D, c: [0.02, -0.12, 0.05], H: [8, 12, 0], S: [12, 6, -2], Rm: [-0.15, 0.92, 0.36], Rc: [-0.6, -1, -0.1], Rw: -10 };
// (la dejada de abajo: arma como para una sotamano, agachado, y en el último momento solo la acaricia hacia arriba, para que
// muera encima de la chapa; el autor pasó las jugadas básicas, noviembre de 2026)
const IMPACTO_DB = { ...IMPACTO_B, Rm: [-0.26, 0.72, 0.26], Rc: [-0.3, -1, -0.2], Rw: -15 };
const SIGUE_DB = { ...IMPACTO_B, c: [0.01, -0.20, 0.04], H: [14, 2, 0], S: [18, 2, -2], Rm: [-0.20, 0.84, 0.32], Rc: [-0.5, -1, -0.1], Rw: -20 };
// (el bote pronto: le da nada más botar, muy agachado y con un golpe corto, casi parado, que no hay tiempo de más)
const ARMADO_BP = { ...ARMADO_B, c: [-0.04, -0.26, -0.03], H: [18, -24, 0], S: [24, -8, 3], S1: [12, -4, 0], N: [-20, 18, 0], Hd: [-20, 16, 0], Rm: [-0.42, 0.74, -0.06] };
const IMPACTO_BP = { ...IMPACTO_B, c: [0, -0.27, 0.05], H: [20, -4, 0], S: [26, 0, -2], S1: [12, 0, 0], N: [-22, 0, 0], Hd: [-20, 0, 0], Rm: [-0.28, 0.66, 0.28], Rc: [-0.2, -1, -0.2], Rw: 0 };
const SIGUE_BP = { ...IMPACTO_BP, c: [0.02, -0.22, 0.06], H: [16, 10, 0], S: [20, 6, -2], Rm: [-0.18, 0.86, 0.34], Rc: [-0.7, -1, -0.2] };
// (el besagain: de defensa, con la pelota alta y lejos del frontis; el brazo por encima del hombro y el cuerpo echado
// atrás, para devolverla como se pueda)
const ARMADO_BS = { ...ARMADO_A, c: [-0.05, -0.03, -0.06], H: [-4, -30, 0], S: [-8, -12, -6], S1: [-4, -6, -4], N: [-16, 22, 4], Hd: [-20, 16, 0], Rm: [-0.30, 1.38, -0.20], Rc: [-0.7, 0.3, -0.8], Rw: 25 };
const IMPACTO_BS = { ...IMPACTO_A, c: [0, -0.04, -0.02], H: [-2, 4, 0], S: [-6, 4, -6], S1: [-3, 3, -3], N: [-20, -6, 4], Hd: [-22, -4, 0], Rm: [-0.26, 1.40, 0.10], Rc: [-1, 0.3, -0.3], Rw: 0 };
const SIGUE_BS = { ...SIGUE_A, c: [0.03, -0.06, 0.04], H: [4, 20, 0], S: [2, 10, -4], Rm: [-0.06, 1.16, 0.30], Rc: [-0.9, -0.4, 0] };
// (el saque: con la pelota en la izquierda, da un paso, la bota en el suelo y le pega de derecha según sube)
const SAQUE_0 = { ...REPOSO, c: [0, -0.03, 0], S: [6, 0, 0], N: [-6, 0, 0], Lm: [0.10, 0.88, 0.30], Lc: [0.6, -1, -0.4], Rm: [-0.20, 0.76, 0.14] };
const SAQUE_BOTA = { ...PASO, c: [-0.03, -0.10, 0.06], H: [10, -20, 0], S: [16, -10, 0], Lm: [0.16, 0.70, 0.34], Lc: [0.6, -1, -0.2], Rm: [-0.46, 0.84, -0.04], Lp: [0.08, 0.05, 0.16], Lr: [-8, 6, 0] };
// (celebrar: puño arriba dos veces; lamentar: las manos a la cabeza y la cabeza abajo)
// (el puño arriba y abierto hacia fuera, en diagonal: recto hacia arriba, con la cabeza grande y el brazo corto, la mano
// quedaba delante de la cara o metida en el pelo; el autor, 20 de noviembre de 2026)
const PUNO_ARRIBA = { ...REPOSO, c: [0, 0, 0], S: [-6, 0, 2], N: [-10, 0, 0], Hd: [-12, 6, 0], Rm: [-0.40, 1.30, 0.0], Rc: [-1, 0.2, -0.3], Lm: [0.26, 0.80, 0.10] };
const PUNO_ABAJO = { ...REPOSO, c: [0, -0.07, 0.01], S: [12, 0, 0], S1: [4, 0, 0], N: [-6, 0, 0], Rm: [-0.20, 0.90, 0.20], Rc: [-0.4, -1, -0.4], Lm: [0.24, 0.80, 0.14], Lp: [0.04, 0, 0], Rp: [-0.04, 0, 0] };
const CABEZA = { ...REPOSO, c: [0, -0.02, 0], S: [8, 0, 0], N: [14, 0, 0], Hd: [16, 0, 0], Lm: [0.16, 1.30, 0.02], Lc: [1, 0, -0.3], Lw: -20, Rm: [-0.16, 1.30, 0.02], Rc: [-1, 0, -0.3], Rw: -20 };
// (más maneras de celebrar y de lamentar, y los gestos de entre tanto y tanto, para que no hagan siempre lo mismo)
// (los dos brazos arriba, con un salto; y el aplauso a la grada)
const AGACHA = { ...REPOSO, c: [0, -0.13, 0.01], H: [6, 0, 0], S: [10, 0, 0], N: [-8, 0, 0], Rm: [-0.22, 0.74, 0.16], Rc: [-0.6, -1, -0.3], Lm: [0.22, 0.74, 0.16], Lc: [0.6, -1, -0.3] };
// (los dos brazos arriba en V, como se celebra un tanto: abiertos hacia fuera y algo atrás, para que no tapen la cara ni se
// metan en el pelo)
const PUNOS_ARRIBA = { ...REPOSO, c: [0, 0, 0], S: [-8, 0, 0], N: [-10, 0, 0], Hd: [-14, 0, 0], Rm: [-0.42, 1.29, -0.02], Rc: [-1, 0.2, -0.3], Lm: [0.42, 1.29, -0.02], Lc: [1, 0.2, -0.3] };
const SALTO = { ...PUNOS_ARRIBA, c: [0, 0.1, 0], Lp: [0, 0.12, 0], Rp: [0, 0.12, 0], Lr: [18, 6, 0], Rr: [18, -6, 0] };
// (las palmas, delante del pecho: por encima de la cabeza no llegan, que la tienen grande, y se tapaban la cara)
const PALMAS = { ...REPOSO, c: [0, 0, 0], S: [-4, 0, 0], N: [-6, 0, 0], Hd: [-8, 0, 0], Rm: [-0.04, 0.99, 0.27], Rc: [-0.8, -1, 0], Rt: 0, Lm: [0.04, 0.99, 0.27], Lc: [0.8, -1, 0], Lt: 0 };
const PALMAS_ABRE = { ...PALMAS, Rm: [-0.17, 0.97, 0.25], Lm: [0.17, 0.97, 0.25] };
// (los brazos en jarra y la cabeza abajo, negando)
const JARRA = { ...REPOSO, c: [0, -0.01, 0], S: [7, 0, 0], N: [10, 0, 0], Hd: [16, 0, 0], Rm: [-0.19, 0.76, 0.0], Rc: [-1, 0, -0.5], Lm: [0.19, 0.76, 0.0], Lc: [1, 0, -0.5] };
// (soplarse la mano derecha, como hacen los pelotaris entre tanto y tanto; y soltar el brazo, sacudiéndolo a un lado)
const SOPLA = { ...REPOSO, c: [0, -0.01, 0], S: [5, 0, 0], N: [6, 0, 0], Hd: [10, 0, 0], Rm: [-0.03, 1.13, 0.2], Rc: [-1, -0.6, 0], Rt: 20 };
const SUELTA = { ...REPOSO, S: [2, 0, -5], RS: [0, 0, -6], Hd: [4, -14, 0], Rm: [-0.33, 0.68, 0.04], Rc: [-0.6, -0.2, -1] };
// (saludar: la mano arriba, de lado a lado)
const MANO_ARRIBA = { ...REPOSO, S: [-2, 0, 2], Rm: [-0.30, 1.38, 0.08], Rc: [-1, -0.6, 0.2], Hd: [-4, -10, 0] };

// EL SAQUE (el autor, 2 dic 2026, con el vídeo de un entrenamiento de Erik Jaka: «el brazo derecho de saque debe
// estirarse más, no tan recogido. Y el brazo izquierdo hace un movimiento raro»). Antes, con el pecho muy inclinado y
// girado, la mano del armado acababa detrás de la espalda a la altura del hombro y con el codo doblado; y el golpe era la
// sotamano de los demás, que al acabar cruzaba la mano por delante de la cara y llevaba el brazo izquierdo a la espalda.
// Ahora, como en el vídeo: botada la pelota, agachado, el brazo derecho estirado hacia atrás y algo abajo y el izquierdo
// estirado hacia el frontis para equilibrar; el golpe abajo, delante, con el brazo recto; y al acabar el brazo derecho sube
// recto por encima de la cabeza mientras el izquierdo baja junto a la cadera. Las manos, medidas con
// tools/pelotari-posturas.mjs (dirección del brazo desde el hombro, en el cuerpo, y casi todo su largo).
const SAQUE_ARMA = { ...ARMADO_B, c: [-0.03, -0.17, 0], H: [10, -28, 0], S: [16, -11, 3], S1: [8, -6, 0], S2: [4, -4, 0], N: [-16, 20, 0], Hd: [-12, 16, 0],
  Lp: [0.10, 0, 0.20], Rp: [-0.12, 0, -0.10], Lr: [0, 10, 0], Rr: [0, -35, 0], Rm: [-0.495, 0.83, -0.019], Rc: [-0.4, -1, 0.2], Rw: 10, Rt: 0, Lm: [0.496, 1.146, 0.095], Lc: [0.6, -1, 0] };
// (y la cadera tira primero: 6 centésimas antes del golpe ya ha girado casi veinte grados hacia el frontis y el peso va
// adelante, mientras los hombros apenas se mueven y el brazo sigue atrás; el autor, 2 dic 2026: «el cuerpo gira un poco
// desde la cadera, que es ahí donde se hace la fuerza»)
const TIRA_S = { ...SAQUE_ARMA, c: [-0.01, -0.19, 0.03], H: [12, -12, 0], S: [17, -16, 2], S1: [8, -9, 0], S2: [4, -6, 0], N: [-17, 12, 0], Hd: [-14, 10, 0],
  Rm: [-0.50, 0.86, 0.06], Rc: [-0.4, -1, 0.1], Rw: 6, Lm: [0.46, 1.14, 0.17], Rr: [2, -30, 0] };
const IMPACTO_S = { ...SAQUE_ARMA, c: [0, -0.20, 0.06], H: [16, 8, 0], S: [18, 3, -2], S1: [8, 2, 0], S2: [4, 1, 0], N: [-18, -4, 0], Hd: [-16, -4, 0],
  Rm: [-0.37, 1.136, 0.319], Rc: [-0.3, -1, -0.3], Rw: 0, Rt: 0, Lm: [0.381, 1.127, 0.26], Lc: [0.6, -1, 0.2], Lp: [0.12, 0, 0.26], Rp: [-0.12, 0, -0.12], Lr: [0, 10, 0], Rr: [10, -20, 0] };
const SIGUE_S = { ...SAQUE_ARMA, c: [0.03, -0.14, 0.08], H: [10, 24, 0], S: [10, 8, -3], S1: [5, 4, 0], S2: [3, 3, 0], N: [-12, -14, 0], Hd: [-10, -12, 0],
  Rm: [-0.43, 1.249, 0.204], Rc: [-1, -0.4, -0.2], Rw: 0, Rt: -20, Lm: [0.324, 0.763, 0.158], Lc: [0.6, -0.6, -1], Lp: [0.12, 0, 0.26], Rp: [-0.10, 0.04, -0.04], Lr: [0, 10, 0], Rr: [20, -10, 0] };
const FIN_S = { ...SAQUE_ARMA, c: [0.06, -0.08, 0.10], H: [4, 34, 0], S: [4, 10, -2], S1: [2, 4, 0], S2: [2, 2, 0], N: [-6, -20, 0], Hd: [-4, -16, 0],
  Rm: [-0.241, 1.42, 0.027], Rc: [-1, 0, -0.3], Rw: 0, Rt: -40, Lm: [0.301, 0.73, 0.106], Lc: [0.6, -0.4, -1], Lp: [0.12, 0, 0.26], Rp: [-0.06, 0.10, 0.10], Lr: [0, 10, 0], Rr: [30, 0, 0] };
// (y el brazo baja por fuera, por su lado: de arriba a la espera directamente pasaba la mano por delante de la cara)
const LADO_S = { ...SAQUE_ARMA, c: [0.05, -0.10, 0.08], H: [6, 28, 0], S: [6, 8, -2], S1: [3, 3, 0], S2: [2, 2, 0], N: [-8, -16, 0], Hd: [-6, -12, 0],
  Rm: [-0.524, 1.132, -0.114], Rc: [-0.2, -1, -0.3], Rw: 0, Rt: -20, Lm: [0.29, 0.738, 0.138], Lc: [0.6, -0.4, -1], Lp: [0.12, 0, 0.26], Rp: [-0.07, 0.06, 0.07], Lr: [0, 10, 0], Rr: [20, -5, 0] };
const BAJA_S = { ...SAQUE_ARMA, c: [0.02, -0.12, 0.04], H: [8, 18, 0], S: [8, 6, -1], S1: [5, 3, 0], S2: [3, 1, 0], N: [-10, -10, 0], Hd: [-10, -8, 0],
  Rm: [-0.472, 0.911, 0.177], Rc: [-1, -0.6, -0.4], Rw: 0, Rt: -10, Lm: [0.262, 0.785, 0.214], Lc: [0.6, -0.6, -1], Lp: [0.12, 0, 0.26], Rp: [-0.08, 0.02, 0.04], Lr: [0, 10, 0], Rr: [10, -10, 0] };

// LOS GOLPES DEL CUERPO NUEVO, DE NUEVO (el autor, 3 dic 2026: «en la mayoría de golpes el pelotari se prepara como para darle
// de volea. Y no es así»; «que se pueda identificar claramente entre un golpeo normal, una cortada, una volea, un gancho y una
// dejada»; «el brazo va mucho más cerca del cuerpo. Cuando hacemos una cortada, sí que el brazo se aleja un poco más»). Cada
// golpe con su figura, que se reconoce desde la cámara del partido, por detrás y desde arriba:
//  · la derecha (de bote, entre la rodilla y el hombro): como la de Tabar y las fotos, el brazo recto arriba, pegado a la
//    cabeza, con el tronco inclinado; latigazo hasta la rodilla con zancada larga y el otro brazo abierto; sale hacia el frontis.
//    Antes armaba de pie con el codo abierto de lado y la mano junto a la cabeza, como para una volea
//  · la sotamano (de bote y baja): muy agachado, el brazo atrás a la altura de la rodilla; entra por debajo de la pelota y
//    sigue hacia arriba por delante, sin cruzar
//  · el golpe alto (de bote, por encima del hombro): el brazo atrás a la altura del hombro, de lado; sigue cruzando a media altura
//  · la volea (de aire): corta, con la mano arriba, el codo doblado y el otro brazo delante, hacia la pelota; poco recorrido
//  · el gancho (de aire y hacia la derecha): el brazo arriba y de lado, pega por encima de la cabeza y baja cruzando hasta la
//    cadera contraria
//  · la dejada: casi sin armar, la mano delante a la altura de la rodilla con la palma arriba, y se queda delante, suave
//  · la cortada: arma arriba y atrás, por su lado y con el brazo más abierto, y pega hacia abajo, cruzando: acaba abajo,
//    junto a la rodilla contraria, con el cuerpo doblado
// Las manos, calculadas desde la dirección de cada brazo en el cuerpo y la parte de su largo (tools/pelotari-posturas.html,
// __ajusta): ver investigacion/pelotaris-nuevos/golpes-3dic.md
const PIERNA_ARMA = { Lp: [0.10, 0, 0.12], Rp: [-0.10, 0, -0.08], Lr: [0, 10, 0], Rr: [0, -35, 0] };
const PIERNA_IMP = { Lp: [0.10, 0, 0.24], Rp: [-0.10, 0.02, -0.08], Lr: [0, 10, 0], Rr: [10, -20, 0] };
const PIERNA_SIG = { Lp: [0.10, 0, 0.24], Rp: [-0.07, 0.05, -0.01], Lr: [0, 10, 0], Rr: [32, 0, 0] };
// (derecha: como la de Tabar en el vídeo que pasó el autor —«sube el brazo recto por encima de la cabeza con el tronco
// inclinado y lo baja de latigazo hasta la rodilla»— y como sus fotos de pelotaris profesionales: el brazo arriba, pegado a la
// cabeza y no abierto de lado, con el tronco inclinado a su izquierda; el codo baja y la mano queda un instante detrás de la
// cabeza; el brazo, ya estirado, pasa por su lado a la altura de la cadera; pega a la altura de la rodilla, delante del pie, con
// una zancada larga, el tronco doblado y el otro brazo abierto para equilibrar; y sale hacia el frontis a la altura del hombro,
// con el otro brazo abierto a su izquierda, antes de cruzar)
const ZANCADA = { Lp: [0.11, 0, 0.32], Rp: [-0.12, 0, -0.18], Lr: [0, 12, 0], Rr: [6, -30, 0] };
const SIGUE_P = { Lp: [0.11, 0, 0.32], Rp: [-0.09, 0.06, -0.06], Lr: [0, 12, 0], Rr: [34, -5, 0] };
const ARMA_H = { ...ESPERA, ...PIERNA_ARMA, c: [-0.06, -0.16, -0.04], H: [10, -40, 0], S: [12, -12, -12], S1: [6, -8, -6], S2: [3, -4, -2], N: [-8, 26, 6], Hd: [-10, 22, 4],
  Rm: [-0.441, 1.283, -0.117], Rc: [-0.6, 0.2, -0.8], Rw: 15, Rt: -20, Lm: [0.397, 0.934, 0.114], Lc: [0.4, -1, -0.1], Lt: 30 };
const LATI_H = { ...ESPERA, ...PIERNA_ARMA, c: [-0.04, -0.18, 0.0], H: [12, -16, 0], S: [14, -20, -8], S1: [7, -10, -4], S2: [3, -6, 0], N: [-10, 18, 4], Hd: [-12, 14, 2], Lp: [0.11, 0, 0.22],
  Rm: [-0.419, 1.04, -0.045], Rc: [-0.8, -0.2, -0.6], Rw: 20, Rt: -20, Lm: [0.456, 0.979, 0.044], Lc: [0.6, -1, 0.1], Lt: 30 };
const PASA_H = { ...ESPERA, ...ZANCADA, c: [-0.02, -0.22, 0.03], H: [14, -2, 0], S: [18, -12, -4], S1: [9, -6, -2], S2: [4, -4, 0], N: [-14, 8, 2], Hd: [-14, 6, 0],
  Rm: [-0.41, 0.839, 0.213], Rc: [-0.4, -1, -0.4], Rw: 15, Rt: -10, Lm: [0.499, 0.987, -0.032], Lc: [0.6, -0.6, 0.2], Lt: 40 };
const IMP_H = { ...ESPERA, ...ZANCADA, c: [0, -0.24, 0.06], H: [16, 12, 0], S: [22, 6, -4], S1: [10, 4, 0], S2: [4, 3, 0], N: [-18, -8, 0], Hd: [-16, -6, 0],
  Rm: [-0.371, 0.925, 0.31], Rc: [-0.4, -1, 0], Rw: 0, Rt: 0, Lm: [0.504, 1.02, -0.015], Lc: [0.6, -0.4, -0.3], Lt: 40 };
const SIG_H = { ...ESPERA, ...SIGUE_P, c: [0.05, -0.16, 0.08], H: [8, 38, 0], S: [10, 14, -2], S1: [5, 8, 0], S2: [3, 4, 0], N: [-12, -22, 0], Hd: [-10, -18, 0],
  Rm: [-0.41, 1.217, 0.172], Rc: [-1, -0.3, -0.2], Rt: -60, Lm: [0.405, 1.145, 0.214], Lc: [0.6, -0.4, -0.5], Lt: 40 };
const CRUZA_H = { ...ESPERA, ...SIGUE_P, c: [0.06, -0.12, 0.08], H: [6, 48, 0], S: [8, 16, -2], S1: [4, 10, 0], S2: [2, 6, 0], N: [-10, -26, 0], Hd: [-10, -20, 0],
  Rm: [-0.308, 1.122, 0.242], Rc: [-1, -0.5, 0], Rt: -70, Lm: [0.296, 0.939, 0.219], Lc: [0.5, -0.8, -0.3], Lt: 40 };
// (sotamano: como la foto de la zancada casi en el suelo; agachado, el brazo atrás a la altura de la rodilla, entra por debajo de
// la pelota con la zancada larga y sigue hacia arriba por delante, sin cruzar ni taparse la cara. El brazo izquierdo, doblado y por delante, para el equilibrio:
// antes iba recto hacia un lado, como un avión; 5 dic 2026)
const ARMA_B2 = { ...ESPERA, ...PIERNA_ARMA, c: [-0.06, -0.24, -0.05], H: [18, -38, 0], S: [20, -12, 2], S1: [10, -6, 0], S2: [4, -4, 0], N: [-20, 24, 0], Hd: [-18, 20, 0], Lp: [0.10, 0, 0.18], Rp: [-0.12, 0, -0.10],
  Rm: [-0.348, 0.868, 0.231], Rc: [-0.2, -1, -0.4], Rw: 20, Rt: -10, Lm: [0.33, 0.95, 0.24], Lc: [0.5, -1, 0], Lt: 30 };
const BAJA_B2 = { ...ESPERA, ...ZANCADA, c: [-0.03, -0.28, 0.0], H: [20, -14, 0], S: [24, -14, 0], S1: [12, -8, 0], S2: [4, -6, 0], N: [-22, 10, 0], Hd: [-20, 9, 0],
  Rm: [-0.278, 0.898, 0.309], Rc: [0, -1, -0.4], Rw: 20, Lm: [0.36, 0.88, 0.16], Lc: [0.5, -1, 0], Lt: 30 };
const IMP_B2 = { ...ESPERA, ...ZANCADA, c: [0, -0.31, 0.04], H: [24, 0, 0], S: [26, 2, -2], S1: [12, 2, 0], S2: [4, 0, 0], N: [-24, 0, 0], Hd: [-20, 0, 0],
  Rm: [-0.265, 1.006, 0.372], Rc: [-0.2, -1, -0.2], Rw: -10, Rt: 30, Lm: [0.37, 0.86, 0.08], Lc: [0.5, -1, -0.1], Lt: 40 };
const SIG_B2 = { ...ESPERA, ...SIGUE_P, c: [0.03, -0.16, 0.06], H: [10, 26, 0], S: [12, 6, -3], S1: [6, 4, 0], S2: [2, 2, 0], N: [-14, -10, 0], Hd: [-12, -8, 0],
  Rm: [-0.349, 1.24, 0.195], Rc: [-0.6, -1, -0.2], Rw: -10, Rt: 20, Lm: [0.34, 0.88, 0.06], Lc: [0.5, -1, -0.2], Lt: 40 };
// (golpe alto, por arriba: como un lanzamiento. Arma con la mano detrás de la cabeza y el codo alto y atrás, el tronco
// echado un poco atrás y la izquierda delante señalando la pelota; el codo sale primero, por delante, y el brazo se estira
// arriba, por encima del hombro derecho, con el tronco ladeado para subir ese hombro; y baja cruzando por delante. Antes el
// brazo salía recto hacia delante a la altura del hombro, como señalando; 5 dic 2026)
const ARMA_A2 = { ...ESPERA, ...PIERNA_ARMA, c: [-0.05, -0.06, -0.03], H: [0, -45, 0], S: [-6, -15, -4], S1: [-3, -8, -2], S2: [-1, -4, 0], N: [-14, 30, 4], Hd: [-16, 24, 0],
  Rm: [-0.32, 1.38, -0.22], Rc: [-0.6, 0.5, -0.6], Rw: 20, Rt: -10, RtN: 20, Lm: [0.30, 1.22, 0.26], Lc: [0.4, -1, -0.2], Lt: 30 };
const BAJA_A2 = { ...ARMA_A2, c: [-0.03, -0.07, 0.0], H: [2, -15, 0], S: [-2, -4, -8], S1: [-1, -2, -4], S2: [0, -1, 0], N: [-14, 14, 4], Hd: [-16, 12, 0],
  Rm: [-0.40, 1.40, -0.05], Rc: [-0.6, 0.4, 0.4], Rw: 12, Lm: [0.33, 1.05, 0.20], Lc: [0.4, -1, 0], Lp: [0.10, 0, 0.20] };
const IMP_A2 = { ...ESPERA, ...PIERNA_IMP, c: [0, -0.06, 0.04], H: [4, 5, 0], S: [4, 6, -10], S1: [2, 4, -5], S2: [1, 2, 0], N: [-16, -6, 4], Hd: [-16, -6, 0],
  Rm: [-0.38, 1.46, 0.15], Rc: [-1, 0, 0.2], Rw: 0, Rt: 0, RtN: 10, Lm: [0.28, 0.92, 0.12], Lc: [0.4, -1, 0.3], Lt: 40 };
const SIG_A2 = { ...ESPERA, ...PIERNA_SIG, c: [0.05, -0.08, 0.06], H: [6, 35, 0], S: [10, 12, -4], S1: [5, 8, 0], S2: [2, 4, 0], N: [-10, -22, 0], Hd: [-10, -16, 0],
  Rm: [0.0, 1.05, 0.35], Rc: [-0.6, -0.8, -0.2], Rt: -60, RtN: 30, Lm: [0.26, 0.86, 0.02], Lc: [0.5, -0.6, 0.6], Lt: 40 };
// (volea, de aire a media altura: el brazo barre de lado, como en la derecha de verdad. Arma con la mano detrás del hombro y el
// codo doblado, la cadera y los hombros cerrados hacia la derecha y la izquierda delante; el codo tira primero y la mano va
// rezagada; toca al lado y un poco por delante de la cadera, con el cuerpo aún girando, y sigue cruzando por delante. Antes
// tocaba con el brazo recto hacia delante, como señalando; 5 dic 2026)
const ARMA_V2 = { ...ESPERA, ...PIERNA_ARMA, c: [-0.04, -0.07, -0.03], H: [4, -45, 0], S: [2, -15, -4], S1: [1, -8, -2], S2: [0, -4, 0], N: [-8, 30, 4], Hd: [-10, 25, 0],
  Rm: [-0.36, 1.20, -0.30], Rc: [-0.5, -0.4, -0.8], Rw: 15, Rt: -20, RtN: 20, Lm: [0.30, 1.05, 0.30], Lc: [0.5, -1, 0], Lt: 20, Rr: [0, -25, 0] };
const LATI_V2 = { ...ARMA_V2, H: [4, -20, 0], S: [3, -6, -4], S1: [1, -3, -2], N: [-9, 16, 4], Hd: [-11, 13, 0], Rm: [-0.45, 1.12, -0.12], Rc: [-0.3, -0.8, 0.5] };
const IMP_V2 = { ...ESPERA, ...PIERNA_IMP, c: [0, -0.06, 0.04], H: [4, -5, 0], S: [3, 4, -3], S1: [1, 2, -2], S2: [0, 1, 0], N: [-10, 2, 4], Hd: [-12, 2, 0],
  Rm: [-0.50, 1.08, 0.12], Rc: [-0.2, -1, 0.2], Rw: 0, Rt: 0, RtN: 10, Lm: [0.32, 0.92, 0.15], Lc: [0.4, -1, 0.4], Lt: 40 };
const SIG_V2 = { ...ESPERA, ...PIERNA_IMP, c: [0.03, -0.08, 0.06], H: [5, 30, 0], S: [5, 12, -2], S1: [3, 6, 0], S2: [2, 3, 0], N: [-12, -16, 0], Hd: [-12, -12, 0],
  Rm: [-0.05, 1.12, 0.38], Rc: [-0.6, -0.8, -0.2], Rt: -30, RtN: 30, Lm: [0.30, 0.88, 0.0], Lc: [0.4, -1, 0.3], Lt: 40 };
// (gancho: con la derecha, la pelota a la izquierda del cuerpo y a la altura de la cabeza, hacia la pared izquierda, como en el
// vídeo de referencia: arma con la mano alta a la derecha y el codo afuera; el brazo, doblado como un gancho, cruza por delante
// de la cara con el cuerpo girando a la izquierda; toca delante del hombro izquierdo con la palma hacia la pared, y el brazo
// sigue envolviendo por la izquierda. Antes subía el brazo recto por encima de la cabeza; 5 dic 2026)
// (EL GANCHO, SENCILLO Y CORTO. El autor, 8 dic 2026, noche: «El gancho fatal» —el de la tarde, con la mano a la altura de la cara y
// el brazo casi horizontal, como un puñetazo, y el de después, con el brazo estirado por encima de la cabeza—, y del saque: «no sé
// por qué lo complicas tanto. El brazo no gira tanto, no hace tanto movimiento». El gancho de izquierda es de aire, con la mano
// izquierda, desde la pared hacia la derecha, hacia la contracancha, y sale de arriba abajo (game.js). Ahora, sin vueltas, y el brazo
// barriendo de izquierda a derecha (el autor: «El brazo izquierdo sigue todo el movimiento. Barre de izquierda a derecha»), como en la
// animación 3D de Unai Laso que pasó el autor (1 dic 2026): arma con el codo doblado y la mano abierta junto a la cabeza y la cadera
// girada hacia la pared; el brazo se estira mientras barre en horizontal, a la altura del hombro, toca delante del hombro y sigue
// hasta el otro lado, donde acaba estirado a esa altura, mientras el otro brazo se abre hacia su lado para equilibrar y luego baja.
// En la derecha de abajo, y la izquierda, en espejo —GanchoLFull—)
const ARMA_G2 = { ...ESPERA, ...PIERNA_ARMA, c: [-0.03, -0.08, -0.03], H: [4, -25, 0], S: [4, -12, -3], S1: [2, -6, -2], S2: [1, -3, 0], N: [-10, 18, 2], Hd: [-10, 14, 0],
  Rm: [-0.24, 1.26, 0.02], Rc: [-0.8, -0.4, -0.2], Rw: 10, Rt: -20, RtN: 20, Lm: [0.20, 0.92, 0.28], Lc: [0.5, -1, -0.2], Lt: 30, Rr: [0, -25, 0] };
// (y el otro brazo —en el gancho de izquierda, el derecho—. El autor, 8 dic 2026, noche: «En el gancho de izquierda no me gusta
// cómo se queda la mano derecha. Recuerda que todo tienen que ser posturas humanas reales, normales, lógicas». Al pegar se abría
// en horizontal hacia atrás, como un ala, y después se quedaba arriba con el codo echado atrás. Como en la animación: se abre
// un poco al costado para equilibrar, con el codo doblado y la mano a la altura del pecho, y enseguida baja suelto junto a la
// cadera, un poco por delante, con el codo debajo del hombro y casi estirado —no doblado a 90° y metido por detrás del pecho,
// como estaba—; de ahí, a la guardia)
const IMP_G2 = { ...ESPERA, ...PIERNA_IMP, c: [0.02, -0.08, 0.05], H: [5, 8, 0], S: [6, 8, -3], S1: [3, 4, -2], S2: [1, 2, 0], N: [-10, -6, 2], Hd: [-10, -4, 0],
  Rm: [-0.10, 1.12, 0.38], Rc: [-0.3, -1, 0.2], Rw: -5, Rt: -30, RtN: -10, Lm: [0.40, 0.94, 0.16], Lc: [0.5, -1, -0.2], Lt: 30 };
// (Y EL BRAZO ACABA TODO EL RECORRIDO, Y LUEGO VUELVE. El autor, 8 dic 2026, noche: «sueltas el brazo izquierdo y terminas el
// recorrido casi en el lado derecho. Pero termina todo el brazo el recorrido y luego vuelve a su posición. En todas las posturas
// tienes que hacer el movimiento técnico de jugada y luego vuelta a una posición de defensa». Después del contacto, el brazo cruza
// estirado por delante del pecho hasta el otro lado (SIG_G2), acaba bajando junto a esa cadera (FIN_G2), se queda ahí un instante y
// vuelve a la guardia)
const PASA_G2 = { ...ESPERA, ...PIERNA_IMP, c: [0.04, -0.09, 0.07], H: [6, 26, 0], S: [6, 14, -3], S1: [3, 7, -2], S2: [2, 3, 0], N: [-8, -16, 0], Hd: [-8, -12, 0],
  Rm: [0.16, 1.12, 0.38], Rc: [0, -1, 0.3], Rw: -10, Rt: 40, RtN: -10, Lm: [0.30, 0.78, 0.14], Lc: [0.4, -1, -0.1], Lt: 40 };
const SIG_G2 = { ...ESPERA, ...PIERNA_SIG, c: [0.06, -0.10, 0.08], H: [8, 40, 0], S: [8, 18, -2], S1: [4, 9, 0], S2: [2, 4, 0], N: [-6, -22, 0], Hd: [-6, -18, 0],
  Rm: [0.24, 1.10, 0.40], Rc: [0.3, -1, 0.3], Rw: -10, Rt: 40, RtN: 0, Lm: [0.24, 0.70, 0.12], Lc: [0.3, -1, -0.1], Lt: 40 };
const FIN_G2 = { ...SIG_G2, c: [0.06, -0.11, 0.08], H: [8, 52, 0], S: [9, 24, -2], S1: [5, 12, 0], N: [-6, -30, 0], Hd: [-6, -24, 0], Rm: [0.26, 1.06, 0.40] };
// (DE DÓNDE SALEN Y ADÓNDE VUELVEN LOS GOLPES. El autor, 8 dic 2026, con dos capturas del vídeo de los golpes: «Estas posturas
// están mal». Todos los golpes salían de la espera activa y volvían a ella: agachado, los pies muy abiertos y las manos abiertas
// a los lados con las palmas arriba —o, empezando a armar, en las caderas con los codos hacia fuera—. Ahora salen y vuelven a
// una guardia de pelotari: las rodillas algo dobladas, los pies a la anchura de la cadera, el tronco poco inclinado y las manos
// delante, a la altura de la cintura, con los codos abajo; la cabeza, a la pelota)
const GUARDIA = { ...ESPERA, c: [0, -0.08, -0.03], H: [6, 0, 0], S: [8, 0, 0], S1: [5, 0, 0], S2: [3, 0, 0], N: [-10, 0, 0], Hd: [-12, 0, 0],
  Lm: [0.14, 0.90, 0.27], Lc: [0.05, -1, 0.1], Rm: [-0.14, 0.90, 0.27], Rc: [-0.05, -1, 0.1], Lp: [0.07, 0, 0.05], Rp: [-0.07, 0, -0.05] };
// (y de dónde sale el gancho. El autor, 8 dic 2026, con una captura del vídeo: «En el gancho de izquierda no sé por qué parte de
// esta postura. Está mal». Salía de la espera activa —agachado, los pies abiertos y las manos abiertas a los lados, a la altura
// de la cadera—, que es para esperar la pelota, no para un golpe de aire por encima de la cabeza. Ahora sale más erguido, con
// los pies algo menos abiertos, las manos juntas delante del pecho y la cabeza arriba, mirando a la pelota que baja)
const SALE_G2 = { ...GUARDIA, c: [0, -0.07, -0.03], H: [4, 0, 0], S: [6, 0, 0], S1: [4, 0, 0], S2: [2, 0, 0], N: [-14, 0, 0], Hd: [-16, 0, 0], Lp: [0.06, 0, 0.06], Rp: [-0.06, 0, -0.04] };
// (besagain del cuerpo nuevo: de defensa, la pelota alta y lejos del frontis, como el golpe por arriba pero con el cuerpo
// echado atrás y la mano un poco más atrás al tocar. El del cuerpo de siempre subía el brazo recto; 5 dic 2026)
const ARMA_BS2 = { ...ARMA_A2, c: [-0.05, -0.04, -0.06], S: [-12, -15, -4], S1: [-6, -8, -2], S2: [-2, -4, 0] };
const IMP_BS2 = { ...IMP_A2, c: [0, -0.05, -0.02], S: [-6, 6, -10], S1: [-3, 4, -5], Rm: [-0.36, 1.48, 0.06] };
const SIG_BS2 = { ...SIG_A2, c: [0.03, -0.07, 0.04] };
// (el besagain, con la mano lanzada al tocar la pelota: 20 dic 2026; el autor: «Quiero que ajustes todos los golpes y que mejores lo que
// veas», «el golpe alto y el besagain también, aunque cambie la postura del golpeo». Medido en su clip —tools/_tmp-ver/_clip-golpes.mjs—,
// la mano llegaba al contacto frenando —3,6 m/s, cuando venía a 11,5 una centésima antes— y el latigazo de verdad, de 12 m/s, era
// después y hacia abajo, ya sin pelota: la curva, que pasa por cada postura con la dirección de la anterior a la siguiente, iba del
// armado al seguimiento —abajo, junto al cuerpo— y en el contacto, arriba y delante, se paraba. Ahora, tras el contacto, la mano sigue
// hacia el frontis por arriba —arriba y adelante, con más giro de cadera y tronco— antes de bajar: pasa por la pelota lanzada)
const PASA_BS2 = { ...IMP_BS2, c: [0.015, -0.06, 0.01], H: [5, 18, 0], S: [0, 9, -8], S1: [0, 6, -4], S2: [1, 3, 0], N: [-14, -12, 2], Hd: [-14, -10, 0],
  Rm: [-0.30, 1.34, 0.32] };
// (dejada: arma como una derecha corta —la mano atrás junto a la cadera, el codo doblado y la izquierda delante—, baja más el
// cuerpo, toca delante del pie derecho, abajo, con el codo casi estirado, y la mano se queda ahí, acompañando la pelota sin
// seguir el golpe: la amortigua. Antes casi no armaba y desde detrás apenas se veía moverse; 5 dic 2026)
// (16 dic 2026: la mano que pega, más adelante y más abajo, a la pelota —delante del pie, el codo casi estirado, como dice arriba—, y la otra
// más recogida: antes las dos manos quedaban abiertas a los lados a la altura de la cadera, como un portero, y no se veía la caricia)
const ARMA_D2 = { ...ESPERA, c: [-0.04, -0.15, -0.03], H: [10, -35, 0], S: [13, -12, 2], S1: [7, -6, 0], S2: [3, -3, 0], N: [-12, 22, 0], Hd: [-13, 18, 0],
  Rm: [-0.34, 0.90, -0.16], Rc: [-0.3, -1, -0.4], Rw: 15, Rt: -10, RtN: 20, Lm: [0.24, 0.95, 0.27], Lc: [0.35, -1, -0.2], Lt: 30,
  Lp: [0.08, 0, 0.10], Rp: [-0.09, 0, -0.06], Lr: [0, 10, 0], Rr: [0, -22, 0] };
const IMP_D2 = { ...ESPERA, c: [0, -0.22, 0.04], H: [16, -10, 0], S: [18, -2, -2], S1: [9, -1, 0], S2: [3, 0, 0], N: [-18, 6, 0], Hd: [-16, 5, 0],
  Rm: [-0.21, 0.66, 0.42], Rc: [-0.35, -1, -0.2], Rw: -15, Rt: 40, RtN: 0, Lm: [0.25, 0.92, 0.16], Lc: [0.35, -1, -0.1], Lt: 40,
  Lp: [0.09, 0, 0.20], Rp: [-0.09, 0, -0.06], Lr: [0, 10, 0], Rr: [6, -18, 0] };
const SIG_D2 = { ...IMP_D2, c: [0.01, -0.20, 0.05], H: [14, -4, 0], S: [16, 0, -2], S1: [8, 0, 0], N: [-16, 2, 0], Hd: [-15, 2, 0],
  Rm: [-0.19, 0.70, 0.46], Rc: [-0.4, -1, -0.2], Rw: -20, Rt: 50, Lm: [0.24, 0.90, 0.13], Rp: [-0.09, 0.02, -0.04], Rr: [10, -14, 0] };
// (la dejada de abajo: arma como la sotamano pero con el brazo más recogido, y la acaricia hacia arriba)
const ARMA_DB2 = { ...ARMA_B2, Rm: [-0.32, 0.86, 0.16], Rw: 15 };
const IMP_DB2 = { ...IMP_B2, Rm: [-0.255, 0.95, 0.31], Rw: -15 };
const SIG_DB2 = { ...IMP_B2, c: [0.01, -0.20, 0.04], H: [14, 4, 0], S: [18, 2, -2], Rm: [-0.27, 1.02, 0.30], Rc: [-0.5, -1, -0.1], Rw: -20 };
// (cortada)
const ARMA_C = { ...ESPERA, ...PIERNA_ARMA, c: [-0.07, -0.13, -0.04], H: [8, -50, 0], S: [8, -16, 4], S1: [5, -10, 0], S2: [3, -6, 0], N: [-8, 36, 0], Hd: [-10, 30, 0],
  Rm: [-0.458, 1.227, 0.123], Rc: [-0.6, -0.6, -0.6], Rw: 25, Rt: -20, Lm: [0.485, 1.004, 0.064], Lc: [0.4, -1, -0.2], Lt: 30 };
const BAJA_C = { ...ARMA_C, c: [-0.04, -0.15, 0.0], H: [9, -20, 0], S: [12, -22, 4], S1: [7, -12, 0], S2: [4, -8, 0], N: [-10, 20, 0], Hd: [-11, 16, 0],
  Rm: [-0.49, 1.147, 0.183], Rc: [-0.5, -0.8, -0.5], Rw: 15, Lm: [0.446, 0.919, 0.087], Lc: [0.4, -1, 0], Lp: [0.10, 0, 0.22], Rr: [4, -28, 0] };
const IMP_C = { ...ESPERA, ...PIERNA_IMP, c: [0, -0.17, 0.05], H: [12, 6, 0], S: [19, 4, -3], S1: [9, 3, 0], S2: [4, 2, 0], N: [-16, -8, 0], Hd: [-14, -6, 0],
  Rm: [-0.378, 1.087, 0.329], Rc: [-0.6, -1, 0], Rw: -10, Rt: -40, Lm: [0.392, 0.844, 0.096], Lc: [0.4, -1, 0.3], Lt: 40 };
const SIG_C = { ...ESPERA, ...PIERNA_SIG, c: [0.05, -0.19, 0.08], H: [14, 40, 0], S: [24, 12, -4], S1: [10, 8, 0], S2: [4, 4, 0], N: [-20, -22, 0], Hd: [-16, -16, 0],
  Rm: [-0.246, 1.022, 0.369], Rc: [-0.6, -1, 0.2], Rw: -10, Rt: -60, Lm: [0.462, 1.003, 0.116], Lc: [0.6, -0.4, -0.4], Lt: 40 };

// LOS GOLPES, CON SU NOMBRE DE PELOTA, en un solo sitio (el autor, 2 dic 2026: «todos golpes bien nombrados en el código»).
// La clave es la del código: el clip que se recorta (CORTES), su armado (PRE, «…Pre») y lo que pide match.js (golpeDe y el
// tipo de jugada). Con «L» al final, el mismo golpe con la izquierda (en espejo); la estirada lleva «R» o «L». «De bote» es
// después de que la pelota bote; «de aire», sin dejarla botar. Las alturas, en el cuerpo nuevo de 1,80 m (golpeDe).
export const GOLPES = {
  Hit: { nombre: 'Derecha', izq: 'Izquierda', cuando: 'de bote, entre la rodilla y el hombro (de 0,48 a 1,5 m)' },
  Low: { nombre: 'Sotamano', cuando: 'de bote, por debajo de la rodilla: la mano entra por debajo de la pelota' },
  High: { nombre: 'Golpe alto', cuando: 'de bote, por encima del hombro (más de 1,5 m)' },
  Volea: { nombre: 'Volea', cuando: 'de aire, sin dejarla botar, a la altura del hombro o más' },
  Gancho: { nombre: 'Gancho', cuando: 'por encima de la cabeza, el brazo en arco de fuera adentro y la cadera girando' },
  Dejada: { nombre: 'Dejada', cuando: 'un toque corto para que muera junto al frontis' },
  Cortada: { nombre: 'Cortada', cuando: 'arma arriba y atrás, con el brazo más abierto, y pega hacia abajo cruzando: la pelota sale rasa hacia la pared' },
  DejadaBaja: { nombre: 'Dejada de abajo', cuando: 'la dejada con la pelota baja, por debajo de 0,45 m' },
  BotePronto: { nombre: 'Bote pronto', cuando: 'nada más botar, muy agachado y con un golpe corto' },
  Besagain: { nombre: 'Besagain', cuando: 'de defensa, con la pelota alta y lejos del frontis, el cuerpo echado atrás' },
  SaqueG: { nombre: 'Saque', cuando: 'el golpe del saque, después de botar la pelota en el cuadro' },
  Estirada: { nombre: 'Estirada', cuando: 'se lanza con la mano por delante para llegar a una pelota lejos (solo el cuerpo nuevo)' },
};
/** El nombre de pelota de un golpe por su clave del código: 'HitL' → 'Izquierda', 'LowL' → 'Sotamano de izquierda'. */
export function nombreGolpe(clave) {
  const m = /^([A-Za-z]+?)(L|R)?(Pre)?$/.exec(clave || ''), G = m && GOLPES[m[1]];
  if (!G) return clave || '';
  return m[2] === 'L' ? (G.izq || G.nombre + ' de izquierda') : m[2] === 'R' && m[1] === 'Estirada' ? G.nombre + ' de derecha' : G.nombre;
}

// los movimientos: [nombre en el juego, nombre en el archivo, bucle, poses con su tiempo]. Los del juego que empiezan
// en el golpe (la preparación la pone la postura de armado mientras llega la pelota) se recortan del entero
const T = (t, p) => [t, p];
const MOVS = [
  ['Idle', 'Reposo', true, globalThis.__reposoTieso ? [T(0, REPOSO), T(1.6, { ...REPOSO, c: [0.004, -0.012, 0], S2: [-1.5, 0, 0], LS: [0, 0, 1.2], RS: [0, 0, -1.2] }), T(3.2, REPOSO)]
    : [T(0, REPOSO_SUELTO), T(1.6, { ...REPOSO_SUELTO, c: [0.004, -0.012, 0], S2: [-1.5, 0, 0], LS: [0, 0, 1.2], RS: [0, 0, -1.2] }), T(3.2, REPOSO_SUELTO)]],
  ['Ready', 'Preparado', true, [T(0, ESPERA), T(0.4, ESPERA_B), T(0.8, ESPERA)]],
  ['HitFull', 'Derecha', false, [T(0, ESPERA), T(0.16, PASO), T(0.28, ARMADO), T(0.35, BAJA), T(0.42, IMPACTO), T(0.60, SIGUE), T(1.02, ESPERA)]],
  ['LowFull', 'Sotamano', false, [T(0, ESPERA), T(0.16, PASO), T(0.30, ARMADO_B), T(0.38, BAJA_B), T(0.44, IMPACTO_B), T(0.62, SIGUE_B), T(1.05, ESPERA)]],
  ['HighFull', 'Golpe alto', false, [T(0, ESPERA), T(0.14, PASO), T(0.26, ARMADO_A), T(0.33, BAJA_A), T(0.40, IMPACTO_A), T(0.58, SIGUE_A), T(0.98, ESPERA)]],
  ['GanchoFull', 'Gancho', false, [T(0, ESPERA), T(0.16, PASO), T(0.30, ARMADO_A), T(0.37, IMPACTO_G), T(0.56, SIGUE_G), T(1.0, ESPERA)]],
  ['VoleaFull', 'Volea', false, [T(0, ESPERA), T(0.12, PASO), T(0.24, ARMADO_V), T(0.32, IMPACTO_V), T(0.46, SIGUE_V), T(0.84, ESPERA)]],
  ['DejadaFull', 'Dejada', false, [T(0, ESPERA), T(0.14, PASO), T(0.28, ARMADO_D), T(0.36, IMPACTO_D), T(0.52, SIGUE_D), T(0.9, ESPERA)]],
  ['DejadaBajaFull', 'Dejada de abajo', false, [T(0, ESPERA), T(0.16, PASO), T(0.32, ARMADO_B), T(0.41, IMPACTO_DB), T(0.56, SIGUE_DB), T(0.95, ESPERA)]],
  ['BoteProntoFull', 'Bote pronto', false, [T(0, ESPERA), T(0.12, PASO), T(0.26, ARMADO_BP), T(0.34, IMPACTO_BP), T(0.48, SIGUE_BP), T(0.9, ESPERA)]],
  ['BesagainFull', 'Besagain', false, [T(0, ESPERA), T(0.16, PASO), T(0.30, ARMADO_BS), T(0.38, IMPACTO_BS), T(0.58, SIGUE_BS), T(1.0, ESPERA)]],
  ['SaqueGFull', 'Golpe de saque', false, [T(0, ESPERA), T(0.18, SAQUE_ARMA), T(0.26, TIRA_S), T(0.32, IMPACTO_S), T(0.44, SIGUE_S), T(0.64, FIN_S), T(0.78, LADO_S), T(0.94, BAJA_S), T(1.37, ESPERA)]],
  ['Serve', 'Saque', false, [T(0, SAQUE_0), T(0.35, SAQUE_0), T(0.62, SAQUE_BOTA), T(0.86, ARMADO_B), T(0.95, IMPACTO_B), T(1.14, SIGUE), T(1.6, ESPERA)]],
  ['ShuffleR', 'Lateral a la derecha', true, [T(0, ESPERA), T(0.13, { ...ESPERA, c: [-0.05, -0.09, -0.03], Rp: [-0.19, 0.06, -0.05], Rr: [-6, -10, 0] }), T(0.26, { ...ESPERA, c: [-0.05, -0.13, -0.03], Rp: [-0.17, 0, -0.05], Lp: [0.02, 0, 0.05] }),
    T(0.39, { ...ESPERA, c: [0, -0.10, -0.03], Lp: [0.0, 0.06, 0.05], Lr: [-6, 10, 0] }), T(0.52, ESPERA)]],
  ['Celebrate', 'Celebra', false, [T(0, REPOSO), T(0.22, PUNO_ABAJO), T(0.45, PUNO_ARRIBA), T(0.68, PUNO_ABAJO), T(0.92, PUNO_ARRIBA), T(1.15, { ...PUNO_ARRIBA, Rm: [-0.38, 1.26, 0.04] }), T(1.6, REPOSO)]],
  ['Celebrate2', 'Celebra con salto', false, [T(0, REPOSO), T(0.2, AGACHA), T(0.4, SALTO), T(0.62, { ...PUNOS_ARRIBA, c: [0, -0.07, 0.01], S: [2, 0, 0] }), T(0.85, PUNOS_ARRIBA), T(1.05, { ...PUNOS_ARRIBA, Rm: [-0.40, 1.25, 0.02], Lm: [0.40, 1.25, 0.02] }), T(1.25, PUNOS_ARRIBA), T(1.7, REPOSO)]],
  ['Celebrate3', 'Aplaude a la grada', false, [T(0, REPOSO), T(0.3, PALMAS_ABRE), T(0.42, PALMAS), T(0.56, PALMAS_ABRE), T(0.68, PALMAS), T(0.82, PALMAS_ABRE), T(0.94, PALMAS), T(1.08, PALMAS_ABRE), T(1.2, PALMAS), T(1.34, PALMAS_ABRE), T(1.8, REPOSO)]],
  ['Sad2', 'Lamento en jarra', false, [T(0, REPOSO), T(0.4, JARRA), T(0.75, { ...JARRA, Hd: [16, -14, 0] }), T(1.1, { ...JARRA, Hd: [16, 14, 0] }), T(1.45, { ...JARRA, Hd: [16, -10, 0] }), T(1.75, JARRA), T(2.2, REPOSO)]],
  ['Sopla', 'Se sopla la mano', false, [T(0, REPOSO), T(0.35, SOPLA), T(0.6, { ...SOPLA, Rm: [-0.03, 1.12, 0.22], Hd: [12, 0, 0] }), T(0.85, SOPLA), T(1.1, { ...SOPLA, Rm: [-0.03, 1.12, 0.22], Hd: [12, 0, 0] }), T(1.3, SOPLA), T(1.7, REPOSO)]],
  ['Suelta', 'Suelta el brazo', false, [T(0, REPOSO), T(0.3, SUELTA), T(0.42, { ...SUELTA, Rm: [-0.36, 0.72, 0.1] }), T(0.54, { ...SUELTA, Rm: [-0.31, 0.66, -0.02] }), T(0.66, { ...SUELTA, Rm: [-0.36, 0.72, 0.1] }), T(0.78, { ...SUELTA, Rm: [-0.31, 0.66, -0.02] }), T(0.9, { ...SUELTA, Rm: [-0.36, 0.72, 0.1] }), T(1.02, SUELTA), T(1.45, REPOSO)]],
  ['Sad', 'Lamento', false, [T(0, REPOSO), T(0.35, CABEZA), T(0.7, { ...CABEZA, Hd: [16, -12, 0] }), T(1.0, { ...CABEZA, Hd: [16, 12, 0] }), T(1.3, CABEZA), T(1.8, REPOSO)]],
  ['Wave', 'Saluda', false, [T(0, REPOSO), T(0.3, MANO_ARRIBA), T(0.5, { ...MANO_ARRIBA, Rm: [-0.40, 1.34, 0.06] }), T(0.7, MANO_ARRIBA), T(0.9, { ...MANO_ARRIBA, Rm: [-0.40, 1.34, 0.06] }), T(1.1, MANO_ARRIBA), T(1.5, REPOSO)]],
  ['Talk', 'Habla', true, [T(0, REPOSO), T(0.6, { ...REPOSO, Rm: [-0.18, 0.86, 0.26], Rc: [-0.6, -1, -0.3], Hd: [0, -4, 0] }), T(1.2, { ...REPOSO, Lm: [0.18, 0.84, 0.24], Lc: [0.6, -1, -0.3], Hd: [0, 4, 0] }), T(1.8, REPOSO)]],
];
// LOS GESTOS DEL PELOTARI NUEVO (5 dic 2026; el autor: «cuando aplaude no lo hace bien. Y cuando celebra tampoco. Los gestos
// no están bien, revisa todo. No hace falta aplauso»). Los de antes eran del cuerpo de siempre, puestos tal cual: el puño
// subía tieso y bajaba delante del pecho con la mano plana, el salto no despegaba y los brazos se quedaban a media altura,
// las manos a la cabeza con los dedos de punta, las jarras delante de la cadera... y el cuerpo, quieto. Ahora cada gesto
// mueve todo el cuerpo: el tronco y las rodillas acompañan al brazo. Sin aplauso (SIN_NUEVO). Las medidas, como las demás
// posturas, en las del cuerpo de siempre (el hombro a 1,044 de alto y el brazo de 0,388; valor() las pasa al nuevo).
// (LOS PUÑOS Y LAS PALMAS, COMO LOS DE UNA PERSONA. El autor, 5 dic 2026: «cuando levanta los brazos, los antebrazos y los
// puños están mirando hacia la persona, no hacia el exterior». El giro del antebrazo de estas posturas (Rt, Lt) era el del
// cuerpo de siempre y en el nuevo, con hueso de giro, volteaba la mano: con los brazos arriba los puños miraban afuera, al
// tirar del puño la palma miraba atrás y abajo, y en jarras la mano iba detrás de la cadera. Ahora cada una lleva el del
// cuerpo nuevo (RtN, LtN), medido mirando hacia dónde queda la palma (tools/pelotari-posturas.html, palmaD y palmaI): con
// los brazos arriba, los puños hacia la cabeza y el codo un poco doblado y abierto; al cargar el puño junto a la cabeza,
// mirándola; al tirar de él y al gritar, la palma hacia el cuerpo; la mano que se queda en la cintura, mirando al cuerpo; y
// en jarras, la palma apoyada en el costado)
// (el puño: lo carga junto a la cabeza y tira de él hacia abajo, «¡vamos!», doblándose; dos veces, y acaba arriba)
const G_CARGA = { ...REPOSO, c: [0, -0.01, 0], S: [-6, 0, 4], S1: [-3, 0, 2], N: [-4, 0, 0], Hd: [-10, 6, 0],
  Rm: [-0.30, 1.22, 0.02], Rc: [-1, -0.4, 0.4], Rt: -60, RtN: 80, Lm: [0.17, 0.88, 0.15], Lc: [0.6, -0.6, -0.6], LtN: -30 };
const G_TIRA = { ...REPOSO, c: [0, -0.07, 0.015], H: [6, 0, 0], S: [16, 0, -4], S1: [8, 0, -2], S2: [4, 0, 0], N: [6, 0, 0], Hd: [6, -4, 0],
  Rm: [-0.24, 0.93, 0.06], Rc: [-0.3, -0.4, -1], Rt: -60, RtN: 75, Lm: [0.17, 0.88, 0.14], Lc: [0.5, -0.5, -0.8], LtN: -30 };
const G_REBOTE = { ...G_TIRA, c: [0, -0.04, 0.01], S: [6, 0, -2], S1: [3, 0, 0], Hd: [-2, 0, 0], Rm: [-0.28, 1.08, 0.08], Rc: [-1, -0.5, -0.3] };
const G_ARRIBA = { ...REPOSO, c: [0, 0, 0], S: [-8, 0, 2], S1: [-4, 0, 0], N: [-6, 0, 0], Hd: [-16, 4, 0],
  Rm: [-0.24, 1.42, 0.02], Rc: [-1, 0, 0.6], Rt: -40, RtN: 75, Lm: [0.19, 0.86, 0.12], Lc: [0.6, -0.6, -0.6], LtN: -30 };
// (el salto: se agacha, salta de verdad con los dos puños arriba en V, cae doblando las rodillas y grita con los puños)
const G_AGACHA = { ...REPOSO, c: [0, -0.16, 0.02], H: [12, 0, 0], S: [16, 0, 0], S1: [6, 0, 0], N: [-8, 0, 0], Hd: [-6, 0, 0],
  Rm: [-0.20, 0.68, -0.10], Rc: [-0.3, -0.3, -1], RtN: 20, Lm: [0.20, 0.68, -0.10], Lc: [0.3, -0.3, -1], LtN: -20 };
const G_VUELO = { ...REPOSO, c: [0, 0.15, 0], Lp: [0.02, 0.15, 0], Rp: [-0.02, 0.15, 0], Lr: [22, 6, 0], Rr: [22, -6, 0], S: [-8, 0, 0], S1: [-4, 0, 0], N: [-6, 0, 0], Hd: [-18, 0, 0],
  Rm: [-0.31, 1.37, 0.06], Rc: [-1, 0, 0.5], Rt: -30, RtN: 75, Lm: [0.31, 1.37, 0.06], Lc: [1, 0, 0.5], Lt: 30, LtN: -75 };
const G_VUELO2 = { ...G_VUELO, c: [0, 0.11, 0], Lp: [0.02, 0.10, 0], Rp: [-0.02, 0.10, 0], Lr: [14, 6, 0], Rr: [14, -6, 0] };
const G_CAE = { ...REPOSO, c: [0, -0.12, 0.02], H: [10, 0, 0], S: [12, 0, 0], S1: [4, 0, 0], N: [-6, 0, 0], Hd: [-8, 0, 0],
  Rm: [-0.33, 1.30, 0.08], Rc: [-1, 0, 0.5], Rt: -30, RtN: 75, Lm: [0.33, 1.30, 0.08], Lc: [1, 0, 0.5], Lt: 30, LtN: -75 };
const G_GRITA = { ...REPOSO, c: [0, -0.06, 0.01], H: [6, 0, 0], S: [14, 0, 0], S1: [6, 0, 0], N: [2, 0, 0], Hd: [4, 0, 0],
  Rm: [-0.30, 1.00, 0.14], Rc: [-0.5, -1, -0.3], Rt: -60, RtN: 80, Lm: [0.30, 1.00, 0.14], Lc: [0.5, -1, -0.3], Lt: 60, LtN: -80 };
const G_V = { ...G_VUELO, c: [0, -0.02, 0], Lp: [0, 0, 0], Rp: [0, 0, 0], Lr: [0, 6, 0], Rr: [0, -6, 0], S: [-6, 0, 0] };
// (las manos a la cabeza: las palmas apoyadas en ella, los codos abiertos y la cabeza baja)
const G_CABEZA = { ...REPOSO, c: [0, -0.02, -0.01], S: [8, 0, 0], S1: [4, 0, 0], N: [12, 0, 0], Hd: [14, 0, 0],
  Rm: [-0.09, 1.27, -0.04], Rc: [-1, 0.1, 0.5], Rw: 30, Rt: -40, Lm: [0.09, 1.27, -0.04], Lc: [1, 0.1, 0.5], Lw: 30, Lt: 40 };
// (en jarras: las manos en los costados, por encima de la cadera, los codos fuera; la cabeza baja, negando)
const G_JARRA = { ...REPOSO, c: [0.01, -0.01, 0], S: [6, 0, 3], S1: [3, 0, 0], N: [10, 0, 0], Hd: [16, 0, 0],
  Rm: [-0.265, 0.87, -0.055], Rc: [-0.8, 0.1, -1], Rw: 20, Rt: -50, RtN: 40, Lm: [0.265, 0.87, -0.055], Lc: [0.8, 0.1, -1], Lw: 20, Lt: 50, LtN: -40 };
// (al perder el tanto: la cabeza baja y niega, con los brazos sueltos y las palmas mirando a los muslos. Antes, en jarras: las
// manos a la cintura con los codos atrás, y de espaldas, como lo ve la cámara, parecía que echaba los brazos y los codos
// hacia atrás. El autor, 5 dic 2026: «cuando falla hace como un movimiento de echar los brazos atrás, los codos para atrás,
// que no tiene ningún sentido. No me gusta absolutamente nada»)
const REPOSO_N = REPOSO_SUELTO;   // (uno solo: el de arriba, junto a REPOSO)
const G_NIEGA = { ...REPOSO_N, c: [0, -0.015, 0], S: [8, 0, 0], S1: [4, 0, 0], S2: [2, 0, 0], N: [12, 0, 0], Hd: [18, 0, 0] };
// (Y COMO EN LOS PARTIDOS DE VERDAD que pasó el autor el 5 dic 2026 —Altuna III contra Laso y contra Artola, Manomanista
// 2025—: al perder el tanto, a veces protesta con los brazos abiertos, las palmas hacia delante y arriba y la cabeza atrás,
// mirando al techo —Laso, cuando no le dan un bote—, y tras un tanto largo se dobla con las manos en las rodillas, resoplando)
const G_PROTESTA = { ...REPOSO_N, c: [0, -0.01, 0], S: [-4, 0, 0], S1: [-2, 0, 0], N: [-6, 0, 0], Hd: [-16, 0, 0],
  Rm: [-0.40, 0.90, 0.28], Rc: [0, -1, -0.6], RtN: 70, Lm: [0.40, 0.90, 0.28], Lc: [0, -1, -0.6], LtN: -70 };
const G_RODILLAS = { ...REPOSO_N, c: [0, -0.16, -0.06], H: [30, 0, 0], S: [20, 0, 0], S1: [10, 0, 0], S2: [6, 0, 0], N: [-24, 0, 0], Hd: [-20, 0, 0],
  Rm: [-0.2, 0.62, 0.30], Rc: [-0.6, -0.3, -1], RtN: 40, Lm: [0.2, 0.62, 0.30], Lc: [0.6, -0.3, -1], LtN: -40, Lp: [0.08, 0, 0.04], Rp: [-0.08, 0, 0.04] };
// (al ganar el partido, de rodillas, como Altuna III al ganar la final del Manomanista 2025: se deja caer de rodillas con los
// puños cerrados delante y la cabeza baja, levanta los brazos con los puños hacia la cabeza mirando al techo y se levanta con
// los brazos arriba. Las rodillas, en el suelo y debajo de la cadera (el muslo casi vertical); las espinillas, atrás, y los
// pies de puntillas, con los dedos apoyados y el talón arriba. Medido en el cuerpo nuevo: la rodilla a 5-8 cm del suelo, la
// cadera a 0,5 m y el tobillo 35 cm detrás. Antes, con los pies 57 cm atrás y planos, las piernas se estiraban hacia atrás
// abiertas, como en un spagat)
const PIERNAS_RODILLAS = { Lp: [-0.03, 0.02, -0.19], Rp: [0.03, 0.02, -0.19], Lr: [75, 0, 0], Rr: [75, 0, 0] };
const G_RODILLA_PUNOS = { ...REPOSO_N, ...PIERNAS_RODILLAS, c: [0, -0.36, -0.03], H: [10, 0, 0], S: [14, 0, 0], S1: [8, 0, 0], N: [10, 0, 0], Hd: [14, 0, 0],
  Rm: [-0.26, 1.00, 0.26], Rc: [-0.5, -1, -0.3], RtN: 80, Lm: [0.26, 1.00, 0.26], Lc: [0.5, -1, -0.3], LtN: -80 };
const G_RODILLA_ARRIBA = { ...REPOSO_N, ...PIERNAS_RODILLAS, c: [0, -0.33, 0], H: [0, 0, 0], S: [-6, 0, 0], S1: [-3, 0, 0], N: [-8, 0, 0], Hd: [-20, 0, 0],
  Rm: [-0.31, 1.37, 0.06], Rc: [-1, 0, 0.5], RtN: 75, Lm: [0.31, 1.37, 0.06], Lc: [1, 0, 0.5], LtN: -75 };
// (se seca la frente con la muñequera, entre tanto y tanto, como Altuna III, Laso y Artola en los partidos que pasó el autor: el
// antebrazo derecho cruzado delante de la frente, la palma afuera y la cabeza bajando hacia él; la frente se frota contra la
// muñequera, que va de un lado a otro mientras la cabeza gira un poco al revés. Con la muñeca más lejos de la cara, el brazo no
// llegaba y se quedaba estirado hacia delante, como señalando; 5 dic 2026)
const G_SECA = { ...REPOSO_N, S: [6, 0, 0], S1: [3, 0, 0], N: [12, 0, 0], Hd: [18, -8, 0], Rm: [0.05, 1.22, 0.16], Rc: [-1, 0.2, 0.3], RtN: 0 };
const G_SECA2 = { ...G_SECA, Hd: [18, 5, 0], Rm: [-0.01, 1.23, 0.16] };
// (SE APRIETA LOS TACOS —16 dic 2026; el autor: «los pelotaris sí que hacen un movimiento como de tocarse los tacos con una mano…
// como si se apretaran los tacos para pegárselo a la mano, pero nuestros pelotaris a veces hacen un movimiento como que entrecruzan las
// manos»—. Antes se frotaba las palmas y se las soplaba: las manos se metían 3 cm una en otra con los dedos cruzados a 60-80°, medido en su
// malla. Ahora las dos manos suben delante de la tripa, la cabeza baja a mirarlas, y una aprieta tres veces los tacos de la otra, palma
// contra palma. Aquí solo el cuerpo y las manos cerca una de otra, sin tocarse; el contacto exacto —una palma encima de la otra, nada
// dentro— lo pone el partido, imagen a imagen: tacosLimpio, fronton.js)
const G_TACOS = { ...REPOSO_N, S: [6, 0, 0], S1: [3, 0, 0], N: [12, 0, 0], Hd: [18, 0, 0],
  Rm: [-0.08, 0.95, 0.24], Rc: [-0.4, -1, -0.4], RtN: 10, Lm: [0.08, 0.93, 0.24], Lc: [0.4, -1, -0.4], LtN: -10 };
// (se sopla la mano: la palma hacia arriba junto a la boca y la cabeza bajando a ella; luego la sacude)
const G_SOPLA = { ...REPOSO, c: [0, -0.01, 0], S: [6, 0, 0], S1: [3, 0, 0], N: [10, 0, 0], Hd: [14, -10, 0],
  Rm: [-0.06, 1.12, 0.12], Rc: [-0.6, -1, 0], Rt: 60, Rw: -10 };
const G_SACUDE = { ...REPOSO, S: [4, 0, -3], N: [6, 0, 0], Hd: [12, -12, 0], Rm: [-0.24, 0.86, 0.17], Rc: [-0.6, -1, -0.4], Rt: -20 };
// (saluda a la grada: la mano abierta arriba, el codo doblado, de un lado a otro, y el cuerpo girado hacia ella)
// (la mano, al lado de la cabeza y no encima: el codo abierto y algo bajo, el antebrazo de pie y la palma hacia la grada. Antes iba a
// 1,36 m y casi en el centro, y el antebrazo se doblaba por encima de la cabeza, como quien se rasca; y se movía solo 8 cm, casi
// quieta. El autor, 19 dic 2026: «el saludo, el movimiento no está bien»)
const G_SALUDA = { ...REPOSO, S: [-2, -6, 2], S1: [0, -4, 0], Hd: [-6, -10, 0], Rm: [-0.41, 1.23, 0.10], Rc: [-1, -0.7, -0.1], Rt: 10 };
const ola = (P, n, t0, dt, f) => Array.from({ length: n }, (_, i) => T(t0 + i * dt, f(P, i)));
const GESTOS_NUEVO = {
  Celebrate: [T(0, REPOSO), T(0.18, G_CARGA), T(0.36, G_TIRA), T(0.52, G_REBOTE), T(0.70, G_TIRA), T(0.98, G_ARRIBA), T(1.42, G_ARRIBA), T(1.9, REPOSO)],
  Celebrate2: [T(0, REPOSO), T(0.22, G_AGACHA), T(0.42, G_VUELO), T(0.56, G_VUELO2), T(0.70, G_CAE), T(0.90, G_GRITA), T(1.08, G_V), T(1.22, G_V), T(1.42, G_GRITA), T(1.9, REPOSO)],
  // (la protesta, en vez de las manos a la cabeza: abre los brazos, se queda un momento mirando arriba y los deja caer)
  Sad: [T(0, REPOSO_N), T(0.35, G_PROTESTA), T(0.8, { ...G_PROTESTA, Hd: [-18, 4, 0], Rm: [-0.43, 0.93, 0.25], Lm: [0.43, 0.93, 0.25] }), T(1.25, G_PROTESTA), T(1.85, REPOSO_N)],
  Victoria: [T(0, REPOSO_N), T(0.35, G_AGACHA), T(0.8, G_RODILLA_PUNOS), T(1.3, { ...G_RODILLA_PUNOS, Hd: [18, -6, 0] }), T(1.85, G_RODILLA_ARRIBA),
    T(2.7, { ...G_RODILLA_ARRIBA, Hd: [-24, 4, 0], S: [-8, 0, 0] }), T(3.25, G_AGACHA), T(3.75, G_V), T(4.3, REPOSO_N)],
  Tacos: [T(0, REPOSO_N), T(0.4, G_TACOS), T(0.8, { ...G_TACOS, Hd: [20, -3, 0] }), T(1.2, { ...G_TACOS, Hd: [19, 2, 0] }), T(1.55, G_TACOS), T(2.0, REPOSO_N)],
  Seca: [T(0, REPOSO_N), T(0.4, G_SECA), T(0.65, G_SECA2), T(0.9, G_SECA), T(1.15, G_SECA2), T(1.6, REPOSO_N)],
  // (las manos en las rodillas, resoplando: el pecho sube y baja)
  Rodillas: [T(0, REPOSO_N), T(0.45, G_RODILLAS), T(0.85, { ...G_RODILLAS, S: [17, 0, 0], N: [-26, 0, 0] }), T(1.25, G_RODILLAS), T(1.65, { ...G_RODILLAS, S: [17, 0, 0], N: [-26, 0, 0] }), T(2.05, G_RODILLAS), T(2.6, REPOSO_N)],
  // (en jarras, como era: [T(0, REPOSO), T(0.4, G_JARRA), T(0.75, { ...G_JARRA, Hd: [16, -16, 0] }), T(1.1, { ...G_JARRA, Hd: [16, 14, 0] }),
  // T(1.45, { ...G_JARRA, Hd: [16, -10, 0] }), T(1.75, G_JARRA), T(2.2, REPOSO)]; ahora, la cabeza que niega con los brazos sueltos)
  Sad2: [T(0, REPOSO_N), T(0.4, G_NIEGA), T(0.7, { ...G_NIEGA, N: [12, -6, 0], Hd: [18, -16, 0] }), T(1.0, { ...G_NIEGA, N: [12, 5, 0], Hd: [18, 14, 0] }), T(1.3, { ...G_NIEGA, N: [12, -3, 0], Hd: [18, -9, 0] }), T(1.6, G_NIEGA), T(2.1, REPOSO_N)],
  Sopla: [T(0, REPOSO), T(0.35, G_SOPLA), T(0.6, { ...G_SOPLA, Hd: [16, -12, 0] }), T(0.85, G_SOPLA), T(1.05, G_SACUDE),
    ...ola(G_SACUDE, 5, 1.13, 0.08, (P, i) => ({ ...P, Rw: i % 2 ? -30 : 30, Rm: [P.Rm[0], P.Rm[1] + (i % 2 ? 0.015 : -0.015), P.Rm[2]] })), T(1.75, REPOSO)],
  Suelta: [T(0, REPOSO), T(0.25, G_SACUDE), ...ola(G_SACUDE, 8, 0.33, 0.085, (P, i) => ({ ...P, Rw: i % 2 ? -32 : 32, Rm: [P.Rm[0] + (i % 2 ? 0.01 : -0.01), P.Rm[1] + (i % 2 ? 0.02 : -0.02), P.Rm[2]] })), T(1.3, REPOSO)],
  // (el vaivén, girando el antebrazo sobre el codo: la mano va de fuera a dentro unos 12 cm y baja un poco en cada punta)
  Wave: [T(0, REPOSO), T(0.3, G_SALUDA), ...ola(G_SALUDA, 4, 0.5, 0.2, (P, i) => ({ ...P, Rm: [i % 2 ? -0.47 : -0.35, 1.21, i % 2 ? 0.11 : 0.09], Rt: i % 2 ? 22 : -4 })), T(1.5, REPOSO)],
};
// (lo que el cuerpo nuevo no lleva: el aplauso)
const SIN_NUEVO = new Set(['Celebrate3']);
// EL CODO Y EL CUERPO EN LOS GOLPES DEL PELOTARI NUEVO (5 dic 2026; el autor: «todos los golpeos que estén mejor, que sean
// más orgánicos, más movimiento corporal que acompañe el movimiento. Añade movimiento en el codo para darle más mecánica»).
// Medido en cada golpe entero (el ángulo del codo derecho, 180° recto), el codo casi no trabajaba: en la derecha armaba
// a 130°, en el latigazo bajaba solo a 100° y en el sotamano o el bote pronto solo se iba estirando. Ahora, como en un
// latigazo de verdad: arma con el codo doblado, en la bajada el codo va delante y se dobla más con la mano rezagada, se
// estira de golpe al tocar la pelota y vuelve a doblarse en el seguimiento. codo() da a una postura el ángulo de codo
// pedido sin cambiar hacia dónde apunta el brazo desde el hombro (en las medidas del cuerpo de siempre: el hombro en
// REF.RA y el brazo de REF.brazo, REF0; el codo de cada postura, medido después en el cuerpo nuevo). Y gira() da más vuelta a la
// cadera y al tronco (y lo mismo, al revés, al cuello y la cabeza, que siguen mirando a la pelota): más cuerpo al armar y
// al acompañar el golpe.
// (las medidas de REF, que se declara más abajo: aquí hacen falta ya al montar MOVS_NUEVO)
const REF0 = { LA: [0.18, 1.044, 0.002], RA: [-0.18, 1.044, 0.002], brazo: 0.388 };
const codo = (P, grados, lado = 'R') => {
  const h0 = REF0[lado + 'A'], m = P[lado + 'm'], d = m.map((x, i) => x - h0[i]), L = Math.hypot(...d) || 1, quiere = REF0.brazo * Math.sin(grados * Math.PI / 360);
  return { ...P, [lado + 'm']: h0.map((x, i) => +(x + d[i] * quiere / L).toFixed(3)) };
};
const gira = (P, k) => { const o = { ...P }; for (const n of ['H', 'S', 'S1', 'S2', 'N', 'Hd']) if (P[n]) o[n] = [P[n][0], +(P[n][1] * k).toFixed(1), P[n][2]]; return o; };
const mec = (P, grados, k = 1) => codo(gira(P, k), grados);
// LA DERECHA Y LA IZQUIERDA DE VERDAD (5 dic 2026; el autor: «quiero movimientos humanos reales»). El golpe entero, fotograma
// a fotograma, de un pelotari de verdad: la derecha y la izquierda de Tabar en su vídeo de técnica (tools/golpes-reales.mjs,
// golpesReales.js). Arma con el tronco inclinado y el brazo recto por encima de la cabeza, lo baja de latigazo hasta la
// rodilla y sigue con un paso adelante y el cuerpo detrás. Con el ritmo del juego: su armado cae en el del juego (PRE) y su
// contacto, en el impacto (CORTES), y el seguimiento va a nueve décimas del de verdad; entra desde la espera en sus cuatro
// primeros fotogramas y vuelve a ella al acabar. La altura de la cadera, contada desde la de la espera (el del vídeo empieza
// de pie). Los antebrazos, con el giro de la espera.
const mezclaP = (A, B, u) => { const o = { ...B }; for (const k of Object.keys(B)) { const a = A[k], b = B[k]; if (Array.isArray(a) && Array.isArray(b)) o[k] = b.map((x, j) => +(a[j] + (x - a[j]) * u).toFixed(3)); else if (typeof a === 'number' && typeof b === 'number') o[k] = +(a + (b - a) * u).toFixed(2); } return o; };
// (y después del contacto, las manos no más arriba del hombro: al seguir, la de la izquierda cruzaba por delante de la cara)
// EL CUELLO NO SE DEFORMA (7 dic 2026, noche; el autor: «añadir movilidad al cuello, porque si no se te deforma… Tiene un ligero
// movimiento, pero no se deforma»). El cuello y la cabeza del vídeo, sumados, como mucho lo que gira una persona sin forzar
// —45° a cada lado, 28° hacia arriba, 20° hacia abajo y 8° de lado— y repartidos como en el cuerpo: el cuello, algo menos de
// la mitad, y el resto la cabeza, que gira encima de él; así ninguna de las dos juntas se dobla de más. La izquierda de Altuna,
// de la tele, giraba la cabeza 100° sobre el pecho: el cuello se retorcía. (7 dic, noche, después: «seguir mejorando el cuello»;
// antes, 55°, 35°, 25° y 10°, y un tercio el cuello)
const CUELLO_MAX = [[-28, 20], [-45, 45], [-8, 8]], CUELLO_PARTE = 0.4;
// (y sin pararse en seco al llegar al tope: hasta el 60 % del tope, tal cual; de ahí al tope, cada vez más despacio, como un
// cuello que se va estirando. Con el tope duro, la cabeza se quedaba clavada cuatro fotogramas y arrancaba de golpe)
const tope = (v, lo, hi) => { const L = v >= 0 ? hi : -lo, a = Math.abs(v), k = 0.6; if (a <= k * L) return v; return Math.sign(v) * L * (k + (1 - k) * Math.tanh((a / L - k) / (1 - k))); };
const cuelloSano = (o) => { if (!o.N || !o.Hd) return o; const t = [0, 1, 2].map(i => tope(o.N[i] + o.Hd[i], CUELLO_MAX[i][0], CUELLO_MAX[i][1]));
  return { ...o, N: t.map(v => +(v * CUELLO_PARTE).toFixed(1)), Hd: t.map(v => +(v * (1 - CUELLO_PARTE)).toFixed(1)) }; };
const poseReal = (Q, despues = false) => { const o = cuelloSano({ ...ESPERA, ...Q, c: [Q.c[0], +(Q.c[1] + ESPERA.c[1]).toFixed(3), Q.c[2]] });
  if (despues) for (const k of ['Rm', 'Lm']) o[k] = [o[k][0], Math.min(o[k][1], 1.1), o[k][2]];
  return o; };
// (y tras el contacto, la mano que no pega baja a su costado, a la altura de la cadera: con las dos delante del pecho, el
// seguimiento parecía una guardia de boxeo; 5 dic 2026)
const SUELTA_MANO = { L: { Lm: [0.26, 0.80, 0.06], Lc: [0.4, -1, -0.2] }, R: { Rm: [-0.26, 0.80, 0.06], Rc: [-0.4, -1, -0.2] } };
// LAS PIERNAS DE LA DERECHA (7 dic 2026, noche; el autor: «Las piernas están muy estáticas»). Tabar, en su vídeo de técnica,
// pega casi de pie, con las rodillas estiradas y los pies a 15 cm uno del otro, quietos casi todo el golpe; y el pie de delante,
// en el aire 4 cm justo al pegar. En un partido, el pelotari abre la postura, carga el peso atrás al armar, da un paso con el pie
// de delante hacia el frontis mientras baja el brazo —el pie llega al suelo justo antes de pegar— y pasa el peso adelante con las
// rodillas dobladas: la fuerza viene de las piernas y la cadera. Encima del calco, solo las piernas y la cadera (los brazos y el
// tronco, los de Tabar): los pies, 10 cm más abiertos cada uno; el de delante, otros 14 cm en el paso, levantado en arco, y
// plano en el suelo el resto del golpe; el de atrás, como en el vídeo (se levanta de talón y gira al pegar). La cadera, 5 cm
// más baja todo el golpe y 2 o 3 más al pegar; 3 cm atrás al armar y 8 adelante al pegar. En metros; hacia el frontis, +z
const PASO_DER = { abre: 0.10, atras: 0.10, paso: 0.14, arco: 0.06, baja: 0.05, bajaImp: 0.025, carga: 0.03, pasa: 0.08 };
let posturasZ = null; const SIN_PASOS = typeof globalThis !== 'undefined' && !!globalThis.__sinPasos;   // (SIN=__sinPasos: las piernas del vídeo tal cual, para comparar)
const ss1 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const conZancada = (o, f, A, I, pega) => { const Z = PASO_DER, del = pega === 'R' ? 'L' : 'R', atr = pega === 'R' ? 'R' : 'L';
  const e = ss1(f / 6), p0 = A - 3, p1 = I - 1, u = ss1((f - p0) / (p1 - p0)), arco = Math.sin(Math.PI * Math.max(0, Math.min(1, (f - p0) / (p1 - p0))));
  // (después del paso, el pie de delante se queda plantado donde cae: Tabar da su paso después de pegar, 21 cm, y se sumaba
  // al nuestro —un metro entre los pies—; hasta que vuelve, en los últimos cuatro fotogramas, hacia la espera)
  const D = o[del + 'p'], B = o[atr + 'p'], Dr = o[del + 'r'], P = posturasZ, cae = P[p1][del + 'p'][2] + Z.abre + Z.paso;
  const zD = f <= p1 ? D[2] + Z.abre * e + Z.paso * u : cae + (D[2] + Z.abre - cae) * ss1((f - (P.length - 5)) / 4);
  const r = { ...o, [del + 'p']: [D[0], +(D[1] * 0.25 + Z.arco * arco).toFixed(3), +zD.toFixed(3)],
    [del + 'r']: [+(Dr[0] * 0.25).toFixed(1), Dr[1], Dr[2]], [atr + 'p']: [B[0], B[1], +(B[2] - Z.atras * e).toFixed(3)] };
  const lleva = ss1((f - p0) / (I - p0)), suelta = 1 - ss1((f - I - 3) / 8);
  r.c = [o.c[0], +(o.c[1] - Z.baja * e - Z.bajaImp * lleva * (0.5 + 0.5 * suelta)).toFixed(3),
    +(o.c[2] - Z.carga * ss1(f / A) * (1 - lleva) + Z.pasa * lleva * suelta).toFixed(3)];
  return r; };
// LAS PIERNAS DEL SAQUE (7 dic 2026, noche). En el vídeo de Altuna III, la profundidad —hacia el frontis— es lo que peor se mide,
// y sus pasos salían casi en el sitio: a las dos décimas de botar, los pies juntos, uno al lado del otro, de pie (en el partido,
// parado justo después de botar), y al pegar, el de delante solo 11 cm por delante del de atrás. Ahora, andando: mientras bota,
// el izquierdo 12 cm por delante y el derecho 12 por detrás; el paso del derecho, más corto, y el último paso del izquierdo, el
// del golpe, 15 cm más largo: al pegar, 46 cm entre los pies. Cada pie cambia de sitio solo mientras está en el aire (nunca
// apoyado: no patina). Y la cadera, 4 cm más baja al botar —las rodillas, dobladas, como quien bota con fuerza—, 10 cm al pegar
// (desde el 8 dic, mediodía; antes 3 y 5) y 6 cm adelante, cargando el pie de delante
const PASO_SAQUE = { abre: 0.12, corto: 0.08, largo: 0.03, baja: 0.04, bajaPega: 0.06, pasa: 0.06 };
// (Y AL BOTAR, EL CUERPO GIRA HACIA LA CONTRACANCHA Y LUEGO VUELVE PARA PEGAR. El autor, 8 dic 2026: «En el saque cuando botas la
// pelota el cuerpo gira un poco más hacia la contracancha y luego se vuelve para golpear». En el vídeo de Rekalde, la cadera y
// los hombros giraban hacia la contracancha, volvían de frente y volvían a girar antes de pegar: dos medios giros que no se
// ven. Ahora uno solo y claro: desde que bota, la cadera gira hasta 30° hacia la contracancha y los hombros, 45° —cargando, el
// hombro derecho atrás—, se mantiene mientras arma y desenrolla hasta el golpe: la cadera de frente al pegar y los hombros,
// detrás, pasando de largo. La cabeza, al revés que el pecho, sigue mirando la pelota. En grados; hacia la contracancha, menos)
const GIRO_SAQUE = { cadera: -30, hombros: -45, pasa: 25 };
const ESPALDA_REP = { S: 0.45, S1: 0.33, S2: 0.22 };
const SIN_ = (k) => typeof globalThis !== 'undefined' && !!globalThis[k];   // (SIN=__sinGiro, __sinInclina, __sinPie: para comparar)
const giroSaque = (o, f, A, I) => { if (SIN_('__sinGiro')) return o; const G = GIRO_SAQUE, carga = ss1((f - 2) / (A - 4)), vuelve = ss1((f - A) / (I - 1 - A));
  const hy = G.cadera * carga * (1 - vuelve), sy = G.hombros * carga * (1 - vuelve) + G.pasa * vuelve;
  const w = ss1(f / 3) * (1 - ss1((f - I) / 3)), r = { ...o };
  const pon = (k, v) => { const d = w * (v - o[k][1]); r[k] = [o[k][0], +(o[k][1] + d).toFixed(1), o[k][2]]; return d; };
  let extra = pon('H', hy); for (const [k, q] of Object.entries(ESPALDA_REP)) extra += pon(k, sy * q);
  if (f <= I) { r.N = [o.N[0], +(o.N[1] - 0.35 * extra).toFixed(1), o.N[2]]; r.Hd = [o.Hd[0], +(o.Hd[1] - 0.45 * extra).toFixed(1), o.Hd[2]]; }
  return r; };
// (EL ÚLTIMO PASO, ANTES DE ARMAR; Y AGACHADO. El autor, 8 dic 2026, con una captura del brazo atrás: «Esta postura no está
// bien». En el vídeo, el pie izquierdo daba el último paso mientras el brazo subía atrás —con el brazo arriba, el pie todavía en
// el aire, a la pata coja— y el tronco iba casi recto. Rekalde apoya el izquierdo antes, y arma y pega con los dos pies en el
// suelo, en zancada, inclinado hacia la pelota, que le pega abajo. Ahora ese paso, del fotograma 11 al 15 —el doble de rápido—,
// apoyado antes de armar)
// (EL TRONCO, DOBLADO LO JUSTO Y DESDE QUE BOTA; Y AGACHADO CON LAS RODILLAS. El autor, 8 dic 2026, mediodía: «El saque no está
// bien». Medido en el partido, fotograma a fotograma: mientras botaba iba casi recto —16° a 26°— y, al plantarse para armar,
// el tronco caía de golpe hasta 81°, con la cabeza a la altura de la cadera, y pegaba todavía a 60°. Rekalde, a 20 imágenes por
// segundo: desde que bota va agachado, a unos 35°; arma a unos 50°, con las rodillas muy dobladas, y al pegar ya se va
// levantando. En el partido, la inclinación de la cadera del golpe solo entra cuando se planta —con la de andar, recta, hasta
// entonces—: por eso caía de golpe. Ahora la mayor parte de lo que se inclina la cadera en el vídeo la lleva la espalda, que
// entra siempre entera (TRONCO_SAQUE, lo que pasa), y se quita la inclinación de más de esta mañana (8°, 6° y 4°, del paso al
// golpe); al botar y al pegar, unos grados más (CURVA_SAQUE, en grados para toda la espalda, por fotograma del vídeo); y la cadera
// baja más, hasta 10 cm al pegar, con las rodillas dobladas, para que la mano siga llegando abajo)
const TRONCO_SAQUE = { pasa: 0.7, hasta: 26 }, ESPALDA_INC = { S: 0.4, S1: 0.35, S2: 0.25 };
const CURVA_SAQUE = [[0, 0], [6, 3], [12, 3], [15, 3], [18, 0], [21, 8], [23, 10], [26, 2], [28, 0]];
const curvaSaque = (f) => { const K = CURVA_SAQUE; if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * ss1((f - a) / (b - a)); } return K[K.length - 1][1]; };
const pieSaque = (o, f) => { const P = posturasZ; if (!P || f < 11 || f > 22 || SIN_('__sinPie')) return o;
  const g = f <= 15 ? 12 + (f - 11) * 2 : 20, i0 = Math.floor(g), i1 = Math.min(P.length - 1, i0 + 1), u = g - i0;
  const de = (k) => P[i0][k].map((x, j) => +(x + (P[i1][k][j] - x) * u).toFixed(3)), Lp = de('Lp'), Lr = de('Lr');
  return { ...o, Lp: Lp.map((x, j) => +(x + o.Lp[j] - P[f].Lp[j]).toFixed(3)), Lr: Lr.map((x, j) => +(x + o.Lr[j] - P[f].Lr[j]).toFixed(1)) }; };
const conPasoSaque = (o0, f, A, I) => { const Z = PASO_SAQUE, o1 = pieSaque(giroSaque(o0, f, A, I), f), L = o1.Lp, R = o1.Rp, o = { ...o1 };
  if (!SIN_('__sinTronco')) { const T = TRONCO_SAQUE, w = T.pasa * (1 - ss1((f - T.hasta) / 3)), h = o1.H[0] * w, d = h + curvaSaque(f);
    o.H = [+(o1.H[0] - h).toFixed(1), o1.H[1], o1.H[2]];
    for (const [k, q] of Object.entries(ESPALDA_INC)) o[k] = [+(o1[k][0] + d * q).toFixed(1), o1[k][1], o1[k][2]]; }
  const e = ss1(f / 3), dR = -Z.abre * e - Z.corto * ss1((f - 9) / 3), dL = Z.abre * e + Z.largo * ss1((f - 11) / 4);
  const lleva = ss1((f - 13) / (I - 13)), suelta = 1 - ss1((f - I - 2) / 5);
  return { ...o, Lp: [L[0], L[1], +(L[2] + dL).toFixed(3)], Rp: [R[0], R[1], +(R[2] + dR).toFixed(3)],
    c: [o.c[0], +(o.c[1] - (Z.baja * e + Z.bajaPega * lleva) * (0.4 + 0.6 * suelta)).toFixed(3), +(o.c[2] + Z.pasa * lleva * suelta).toFixed(3)] }; };
function golpeReal(R, arma, imp, pega = 'R', entra = 0.12, sigue = null, calco = false, zancada = false) {
  const P = R.posturas, A = R.arma, I = R.imp, n = P.length - 1, fin = imp + (n - I) / R.fps * 0.9;
  const t = (f) => f <= A ? f / A * arma : f <= I ? arma + (f - A) / (I - A) * (imp - arma) : imp + (f - I) / (n - I) * (fin - imp);
  const otra = SUELTA_MANO[pega === 'R' ? 'L' : 'R'];
  // (de la espera a la primera postura del vídeo, en 12 centésimas: antes, en cuatro fotogramas del vídeo —con el tiempo
  // del golpe apretado, 4 centésimas— y el pie saltaba de sitio 27 cm de una imagen a otra; 6 dic 2026. En el saque, en 22:
  // Altuna empieza de lado, girado 80° hacia su derecha, y gira mientras sube el brazo, como quien se carga)
  const tras = (f) => !calco && f > I + 2;
  // (en los calcados, la cadera a la altura del vídeo, con las rodillas apenas dobladas: con la de la espera encima —11 cm más
  // abajo— las rodillas se doblaban todo el golpe y, con los pies abiertos, los muslos salían 30° hacia fuera)
  const real = (Q, d) => { const o = poseReal(Q, d); return calco ? { ...o, c: [Q.c[0], +(Q.c[1] + CALCO_CADERA).toFixed(3), Q.c[2]] } : o; };
  const real0 = real, realZ = (Q, d, f) => { const o = real0(Q, d); if (!zancada || SIN_PASOS) return o; posturasZ = P; return zancada === 'saque' ? conPasoSaque(o, Math.min(f, n), A, I) : conZancada(o, Math.min(f, n), A, I, pega); };
  const pose = (Q, f) => { const tf = t(f); if (tf < entra) { const u = tf / entra; return mezclaP(GUARDIA, realZ(Q, tras(f), f), calco ? u * u * u * (u * (6 * u - 15) + 10) : u * u * (3 - 2 * u)); } const o = realZ(Q, tras(f), f);
    return f > I && !calco ? mezclaP(o, { ...o, ...otra }, Math.min(1, (f - I) / 6)) : o; };
  const ult = pose(P[n], n + 6), extra = (sigue || []).map(([d, q]) => { const { dc, ...resto } = q, o = { ...ult, ...resto };
    if (dc) o.c = ult.c.map((v, j) => +(v + dc[j]).toFixed(3)); return T(+(imp + d).toFixed(3), o); });
  const tFin = sigue ? imp + sigue[sigue.length - 1][0] + 0.36 : fin + 0.24;
  return [...P.map((Q, f) => T(+t(f).toFixed(3), pose(Q, f))), ...extra, T(+tFin.toFixed(3), GUARDIA)];
}
// (la cadera, encima de los pies en los golpes grabados desde la contracancha —el saque de Altuna III y el golpe alto de Erik
// Jaka—: de lado, hacia la cámara o lejos de ella, es la profundidad de la imagen, lo que peor se mide, y salía la cadera
// 30-40 cm fuera de los pies, hacia la contracancha, y luego corriendo 2,7 m/s hacia la pared izquierda justo en el contacto:
// la mano, con el brazo ya estirado, cruzaba de lado 24° en vez de ir al frontis. El autor, 6 dic 2026: «el golpeo no es de
// frente a la pelota, es como de lateral… la fuerza del golpeo viene dada por el movimiento de cadera». Ahora la cadera,
// de lado, en el medio de los pies, con solo una quinta parte de lo que se movía en el vídeo —como mucho 8 cm—; hacia el
// frontis, el paso y el peso que pasa al pie de delante, se queda como en el vídeo)
const CENTRA_CADERA = { SaqueG: true, SaqueR: true, High: true };
const centraCadera = (R) => ({ ...R, posturas: R.posturas.map((Q) => { const mid = (Q.Lp[0] + Q.Rp[0]) / 2;
  return { ...Q, c: [+(mid + Math.max(-0.08, Math.min(0.08, 0.2 * (Q.c[0] - mid)))).toFixed(3), Q.c[1], Q.c[2]] }; }) });
// EL GOLPE, FLUIDO (7 dic 2026, noche; el autor: «Tienes que seguir mejorando el cuello y que el golpe sea más fluido»). El
// esqueleto del vídeo tiembla de un fotograma a otro —el detector no da cada punto exacto—: la cadera daba saltos de
// aceleración y la cabeza, tirones. Se alisa en el tiempo, como un ojo que sigue el movimiento: el tronco, la cadera y el
// giro de los pies, con dos fotogramas a cada lado; el cuello y la cabeza, con tres, que se mueven poco y despacio; las manos y
// los codos, con uno, para no quitar el latigazo; y donde pisa cada pie, tal cual (los pasos los fija piesGolpe)
const K_TRONCO = [1, 4, 6, 4, 1], K_CABEZA = [1, 2, 3, 4, 3, 2, 1], K_MANO = [1, 2, 1];
const KER = { c: K_TRONCO, H: K_TRONCO, S: K_TRONCO, S1: K_TRONCO, S2: K_TRONCO, Lr: K_TRONCO, Rr: K_TRONCO, N: K_CABEZA, Hd: K_CABEZA, Lm: K_MANO, Rm: K_MANO, Lc: K_MANO, Rc: K_MANO };
// (y después de pegar, cuando ya no hay latigazo que guardar y el pelotari recupera andando, el tronco y la cadera con tres
// fotogramas a cada lado: los pasos de vuelta del vídeo daban tirones de cadera)
const CANAL_TRONCO = new Set(['c', 'H', 'S', 'S1', 'S2']);
const suavizaReal = (R) => { const P = R.posturas, n = P.length;
  return { ...R, posturas: P.map((Q, i) => { const o = { ...Q };
    for (const [k, K0] of Object.entries(KER)) { if (!Array.isArray(Q[k])) continue; const K = CANAL_TRONCO.has(k) && R.imp != null && i > R.imp + 3 ? K_CABEZA : K0, r = (K.length - 1) / 2, sum = K.reduce((a, b) => a + b, 0);
      o[k] = Q[k].map((_, j) => +(K.reduce((a, w, m) => a + w * P[Math.max(0, Math.min(n - 1, i + m - r))][k][j], 0) / sum).toFixed(4)); }
    return o; }) }; };
// EL BRAZO LIBRE DEL SAQUE (7 dic 2026, noche; el autor: «El saque, que tenías que perfeccionarlo mucho más»). En el vídeo de
// Rekalde, el brazo izquierdo baja suelto mientras se acerca a la pelota botada, se estira hacia el frontis mientras el derecho se
// va atrás —el contrapeso del armado—, y al bajar el derecho de latigazo vuelve a la cadera. El detector, desde la grada, lo daba
// pegado al hombro y con el codo cambiando de lado de un fotograma a otro: salía doblado y levantado, como un ala. Ese brazo,
// con el codo siempre abajo y hacia fuera y la mano por donde va la de Rekalde (fotogramas del vídeo); lo demás, tal cual
// (8 dic 2026; el autor, otra vez: «el saque no está bien». En el partido, al armar, los dos brazos quedaban estirados en cruz a la
// altura del hombro, como un avión, y el derecho, después de pegar, subía junto a la cara. En el vídeo de Rekalde, el izquierdo
// apunta hacia delante y abajo, siguiendo el tronco inclinado, y el derecho, después de pegar, sigue estirado hacia el frontis a
// la altura de la cabeza mientras él corre detrás de la pelota)
// (y al acabar, el brazo sigue subiendo hasta por encima de la cabeza, casi estirado, como Egiguren en Nájera y Rekalde —los
// vídeos que pasó el autor el 8 dic 2026: «Te dejo más saques»—, no a la altura del hombro)
// (Y AL PEGAR, EL BRAZO ESTIRADO BARRIENDO DESDE ATRÁS. El autor, 8 dic 2026, tarde: «El saque muy mal». Visto de lado y de
// frente en el contacto, el brazo iba encogido, con la mano delante del muslo y el codo atrás, o abierto al costado: el detector
// daba la mano al lado de la cadera. Rekalde y Egiguren pegan con el brazo casi recto, que baja de arriba atrás por el costado y
// pasa por delante del pie de delante a la altura de la rodilla. Ahora la mano, del armado al contacto, por ese camino —contada en
// el pecho, que va inclinado— y el codo apuntando abajo y atrás)
const SAQUE_BAJA = [[45, null], [47, [-0.22, 0.95, -0.75]], [49, [-0.16, 0.42, -0.55]], [50, [-0.12, 0.25, -0.30]], [51, [-0.08, 0.25, 0.05]]], CODO_BAJA = [-0.35, -1, -0.25];
const SAQUE_SIGUE = [[51, [-0.08, 0.25, 0.05]], [53, [-0.20, 1.10, 0.45]], [55, [-0.12, 1.48, 0.42]], [56, [-0.10, 1.66, 0.34]]], CODO_SIGUE = [-0.4, -1, -0.2];
const SAQUE_IZQ = [[28, null], [34, [0.32, 0.78, 0.18]], [41, [0.46, 0.74, 0.30]], [46, [0.48, 0.72, 0.28]], [50, [0.30, 0.80, -0.02]], [56, [0.28, 0.86, 0.10]]], CODO_LIBRE = [0.45, -1, -0.25];
const brazoLibreSaque = (R) => { const P = R.posturas, d = R.desde, ss = (u) => u * u * (3 - 2 * u), lerp = (a, b, u) => a.map((x, j) => +(x + (b[j] - x) * u).toFixed(3));
  const K = SAQUE_IZQ.map(([f, v]) => [f, v || P[f - d].Lm]);
  return { ...R, posturas: P.map((Q, i) => { const f = d + i; if (f <= K[0][0]) return Q;
    let j = 0; while (j < K.length - 2 && f > K[j + 1][0]) j++; const [f0, a] = K[j], [f1, b] = K[j + 1], u = ss(Math.max(0, Math.min(1, (f - f0) / (f1 - f0))));
    const entra = ss(Math.min(1, (f - K[0][0]) / 4));
    const o = { ...Q, Lm: lerp(Q.Lm, f >= f1 ? b : lerp(a, b, u), entra), Lc: lerp(Q.Lc, CODO_LIBRE, entra) };
    // (y el brazo que pega, después del contacto, sigue hacia delante y arriba, hacia el frontis, casi estirado, como el de
    // Rekalde: el detector lo daba recogido, con la mano junto a la cara y el codo doblado, como quien saluda)
    if (f > SAQUE_BAJA[0][0] && f <= SAQUE_SIGUE[0][0] && !SIN_('__sinBaja')) { const S = SAQUE_BAJA.map(([g, v]) => [g, v || P[g - d].Rm]); let k = 0; while (k < S.length - 2 && f > S[k + 1][0]) k++;
      const [g0, A] = S[k], [g1, B] = S[k + 1], w = ss(Math.max(0, Math.min(1, (f - g0) / (g1 - g0)))), e = ss(Math.min(1, (f - S[0][0]) / 2));
      o.Rm = lerp(Q.Rm, f >= g1 ? B : lerp(A, B, w), e); o.Rc = lerp(Q.Rc, CODO_BAJA, e); }
    if (f > SAQUE_SIGUE[0][0]) { const S = SAQUE_SIGUE.map(([g, v]) => [g, v || P[g - d].Rm]); let k = 0; while (k < S.length - 2 && f > S[k + 1][0]) k++;
      const [g0, A] = S[k], [g1, B] = S[k + 1], w = ss(Math.max(0, Math.min(1, (f - g0) / (g1 - g0)))), e = SIN_('__sinBaja') ? ss(Math.min(1, (f - S[0][0]) / 3)) : 1;
      o.Rm = lerp(Q.Rm, f >= g1 ? B : lerp(A, B, w), e); o.Rc = lerp(SIN_('__sinBaja') ? Q.Rc : CODO_BAJA, CODO_SIGUE, ss(Math.min(1, (f - S[0][0]) / 3))); }
    return o; }) }; };
const GR = Object.fromEntries(Object.entries(GOLPES_REALES).map(([k, R]) => [k, suavizaReal(CENTRA_CADERA[k] ? centraCadera(k === 'SaqueR' ? brazoLibreSaque(R) : R) : R)]));
// EL FINAL DE LA DERECHA, SIN LA MANO EN LA CARA (16 dic 2026; el autor: «Con todo lo que sabemos hay que refinar mucho más movimientos y
// golpeos de los pelotaris»). En el vídeo de Tabar, grabado de espaldas, lo hondo se mide mal: después de pegar, la mano del juego subía
// hasta 1,24 m a 15 cm del centro y 30 cm por delante —justo delante de la cara, como quien se la tapa— y se quedaba ahí medio segundo. Desde
// dos fotogramas después del contacto, la mano sigue hacia el frontis por su lado (como mucho a 30 cm del centro) y a la altura del
// pecho y el hombro (1,10 m), en cinco fotogramas sin tirón; el armado y el golpe, tal cual. La izquierda es su espejo (ESPEJO)
const finDerecha = (R) => ({ ...R, posturas: R.posturas.map((Q, f) => { if (f <= R.imp + 2) return Q;
  const s = Math.min(1, (f - R.imp - 2) / 5), u = s * s * (3 - 2 * s), [x, y, z] = Q.Rm;
  return { ...Q, Rm: [+Math.min(x, x + (-0.30 - x) * u).toFixed(3), +Math.min(y, y + (1.10 - y) * u).toFixed(3), z] }; }) });
GR.Hit = finDerecha(GR.Hit);
// LOS GOLPES CALCADOS (7 dic 2026, noche; el autor: «Imita los golpes de las referencias. Hay que calcar los golpes. Movimientos
// de todas las partes del cuerpo»; antes, «No me gusta nada de nada»). La derecha es la de Tabar —la grabación que pasó el autor
// el 18 nov, de espaldas y de cerca— y la izquierda, la suya de la misma grabación, de verdad y no la derecha en espejo; cada
// una, el esqueleto del vídeo fotograma a fotograma —cadera, tronco, hombros, codos, muñecas, rodillas y pies— y a su ritmo, el
// del vídeo. Lo que se les ponía encima y las alejaba del vídeo, fuera: la derecha salía del saque de Altuna III con el brazo
// estirado hacia atrás en el armado, el tronco girado hacia el frontis a la fuerza (deFrente), un final inventado con el brazo
// arriba señalando, los hombros retrasados en el contacto (TORSION), el tronco exagerado (vivoGolpe), el codo y la muñeca a
// mano, la mano llevada en el contacto a un sitio fijo delante de la cadera y la otra mano soltada a su costado. Comparada al
// lado del de verdad, desde la misma cámara: la de verdad dobla el tronco hacia la pelota y la del juego iba derecha)
const CALCO_CADERA = -0.03;
const ritmoReal = (R) => [+(R.arma / R.fps).toFixed(3), +(R.imp / R.fps).toFixed(3)];
// (la izquierda, la derecha calcada en espejo, con el pie derecho delante: el autor da la derecha por buena —«no está mal»— y la
// izquierda no —«no está bien»—. La de Tabar, de espaldas, no convencía; la de Altuna III en la final, de la tele y de lejos,
// salía rota: la cabeza girada 100° sobre el pecho y, al taparle Laso, las rodillas al suelo. Ningún vídeo trae una izquierda
// entera y limpia; la derecha de Tabar, sí, y la izquierda de un pelotari es su derecha con la otra mano —HitLFull, de ESPEJO—)
const [DER_A, DER_I] = SIN_('__derechaVieja') ? ritmoReal(GR.Hit) : [0.62, 0.82], [IZQ_A, IZQ_I] = [DER_A, DER_I];   // (el armado y el contacto de la derecha: DERECHA5, más abajo)
// (y el saque, el de Rekalde —el vídeo que pasó el autor—, calcado igual: el de Altuna III de la tele se cortaba dos fotogramas después
// de pegar y el final era inventado; el de Rekalde sigue hasta que empieza a levantarse, y ahí se queda un momento antes de volver)
// (y después de subir, los brazos bajan sueltos a los costados, como quien echa a correr, y de ahí a la guardia. El autor, 8 dic
// 2026, mediodía: «El saque no está bien». Antes, desde arriba bajaban a la guardia en casi cuatro décimas por delante del
// pecho, con el otro brazo también delante a esa altura: los dos brazos estirados hacia delante, como un sonámbulo)
const [SAQ_A, SAQ_I] = ritmoReal(GR.SaqueR), SIGUE_SAQUE = [[0.18, {}], [0.46, { Rm: [-0.26, 0.80, 0.0], Rc: [-0.3, -1, -0.1], Lm: [0.24, 0.82, 0.16], Lc: [0.3, -1, -0.05] }]];
const ARMA_REAL = { ...Object.fromEntries(Object.entries(GR).map(([k, R]) => [k, poseReal(R.posturas[R.arma])])), SaqueG: poseReal(GR.SaqueR.posturas[GR.SaqueR.arma]) };
// (el saque del cuerpo nuevo, al ritmo del vídeo de Altuna III: el armado y el contacto, a los segundos que van en el vídeo
// desde el primer fotograma que se usa)
// (en el cuerpo nuevo, con hueso de giro en el antebrazo, algunos golpes con sus propias posturas: el gancho, IMPACTO_GN)
// LA ESPERA, VIVA (6 dic 2026, de madrugada; el autor: «aún podemos refinar y hacer mejor los golpes y movimientos mecánicos»
// y «el movimiento de los pies también es importante. Igual que la cadera, los hombros, los codos y las muñecas»). La de siempre
// es un vaivén de 0,8 s —la cadera baja 1,5 cm y vuelve—, igual una y otra vez, como un metrónomo, con los pies planos. En el
// cuerpo nuevo, como los pelotaris esperando la pelota en los partidos de Altuna III: sobre las puntas, con los talones algo
// levantados; un rebote corto en el que bajan la cadera y suben los talones; el peso que pasa de un pie al otro —el que carga,
// con el talón más abajo; el otro, más arriba— y la cadera que se inclina hacia él; el tronco y los hombros que acompañan, los
// codos que respiran y las muñecas sueltas; y la cabeza que sigue el juego. Cada cosa a su ritmo, en un bucle de 2,4 s en el
// que nada coincide. Los pies no cambian de sitio: el talón se levanta pivotando sobre la punta (lo que sube el tobillo y lo
// que se inclina el pie, a la medida de lo que hay del tobillo a la punta, como piesGolpe)
const talon = (h) => +(Math.asin(Math.min(1, h / 0.14)) * 180 / Math.PI).toFixed(1);
const esperaV = ({ dx = 0, dy = 0, roll = 0, giro = 0, mira = 0, codo = 0, mu = 0, tL = 0.02, tR = 0.02 }) => ({ ...ESPERA,
  c: [ESPERA.c[0] + dx, ESPERA.c[1] + dy, ESPERA.c[2]], H: [ESPERA.H[0] - dy * 60, giro * 0.5, roll], S: [ESPERA.S[0] - dy * 40, giro, -roll * 0.6], S2: [ESPERA.S2[0], giro * 0.5, -roll * 0.3],
  N: [ESPERA.N[0], mira * 0.5, -roll * 0.3], Hd: [ESPERA.Hd[0], mira * 0.5, 0],
  Lm: [ESPERA.Lm[0] - codo * 0.3, ESPERA.Lm[1] + codo, ESPERA.Lm[2] + codo * 0.5], Rm: [ESPERA.Rm[0] + codo * 0.3, ESPERA.Rm[1] - codo * 0.6, ESPERA.Rm[2] + codo * 0.4], Lw: mu, Rw: -mu * 0.8,
  Lp: [ESPERA.Lp[0], tL, ESPERA.Lp[2]], Rp: [ESPERA.Rp[0], tR, ESPERA.Rp[2]], Lr: [talon(tL), ESPERA.Lr[1], 0], Rr: [talon(tR), ESPERA.Rr[1], 0] });
const ESPERA_V = esperaV({});
// LA VOLEA Y EL GANCHO, OTRA VEZ, SOLO EN EL CUERPO NUEVO (22 dic 2026; el autor: «tenemos que seguir afinando y mejorando los golpeos, tanto
// de volea como el gancho de izquierda a derecha»). Medidos: la volea armaba con el brazo recto —como saludando— y llegaba a la pelota
// frenando (de 12,5 a 6,8 m/s); el gancho tocaba a 7,4 y corría de verdad (12,9) una décima después, ya sin pelota. Ahora la mano, contada
// desde el hombro en el pecho —hacia: hacia dónde sale el brazo; codo: cuánto se abre—, y el brazo llega lanzado y pasa por la pelota:
//  · la volea arma con el codo doblado a la altura del hombro y la mano detrás de la cabeza; el codo tira primero, el brazo se estira a la
//    altura del hombro, por delante, y acaba cruzando hasta la otra cadera;
//  · el gancho arma igual de doblado pero abierto a su lado, y barre en horizontal, estirado, a la altura del hombro, de lado a lado: acaba
//    todo el recorrido y luego vuelve
const VOLEA_I = 0.35, GANCHO_I = 0.41;   // (el contacto de cada uno, en su clip; CORTES_N)
const GANCHO_A = globalThis.__ganchoViejo ? 0.30 : 0.27;   // (y dónde tiene armado el gancho del cuerpo nuevo; PRE_N)
const hacia = (v, grados, P) => { const l = Math.hypot(...v), d = 0.388 * Math.sin(grados * Math.PI / 360), h = [-0.18, 1.044, 0.002]; return { ...P, Rm: h.map((x, i) => +(x + v[i] / l * d).toFixed(3)) }; };
const ARMA_V3 = hacia([-0.62, 0.66, -0.34], 95, { ...ARMA_V2, H: [4, -48, 0], S: [1, -17, -4], S1: [0, -9, -2], Rc: [-0.8, -0.45, -0.45], Rw: 20 });
const LATI_V3 = hacia([-0.72, 0.52, -0.10], 92, { ...LATI_V2, H: [5, -18, 0], S: [3, -10, -4], S1: [1, -6, -2], Rc: [-0.6, -0.6, 0.35], Rw: 24 });
const IMP_V3 = hacia([-0.40, 0.14, 0.90], 158, { ...IMP_V2, H: [6, -4, 0], S: [5, -3, -4], S1: [2, -2, -2], N: [-12, -5, 4], Hd: [-13, -4, 0], Rc: [-0.5, -0.9, 0.1] });
const PASA_V3 = hacia([-0.12, 0.02, 0.99], 164, { ...IMP_V2, c: [0.015, -0.07, 0.055], H: [7, 10, 0], S: [7, 4, -4], S1: [3, 2, -1], S2: [1, 2, 0], N: [-13, -16, 2], Hd: [-13, -12, 0], Rc: [-0.5, -0.9, 0], Rt: 10, RtN: 20 });
const SIG_V3 = hacia([0.52, -0.42, 0.74], 146, { ...SIG_V2, H: [8, 34, 0], S: [9, 15, -2], S1: [4, 8, 0], S2: [2, 3, 0], N: [-13, -24, 0], Hd: [-12, -18, 0], Rc: [-0.5, -1, -0.1], Rt: 20 });
const FIN_V3 = hacia([0.62, -0.72, 0.52], 128, { ...SIG_V2, c: [0.035, -0.09, 0.06], H: [8, 38, 0], S: [10, 18, -1], S1: [5, 9, 0], S2: [2, 4, 0], N: [-13, -28, 0], Hd: [-12, -20, 0], Rc: [-0.5, -1, -0.2], Rt: 25 });
const ARMA_G3 = hacia([-0.84, 0.40, -0.22], 102, { ...ARMA_G2, H: [4, -34, 0], S: [3, -15, -3], S1: [1, -8, -2], N: [-10, 26, 2], Hd: [-10, 20, 0], Rc: [-0.6, -0.65, -0.45], Rw: 18 });
const LATI_G3 = hacia([-0.92, 0.22, 0.16], 118, { ...ARMA_G2, c: [-0.01, -0.08, 0.01], H: [5, -12, 0], S: [4, -8, -3], S1: [2, -5, -2], S2: [1, -2, 0], N: [-10, 12, 2], Hd: [-10, 9, 0], Rc: [-0.4, -0.9, 0.1], Rw: 20,
  Lm: [0.32, 0.93, 0.22], Lp: [0.10, 0, 0.18], Rp: [-0.10, 0.01, -0.08] });
const IMP_G3 = hacia([-0.52, 0.14, 0.84], 160, { ...IMP_G2, H: [6, -4, 0], S: [6, -3, -3], S1: [3, -2, -2], Rc: [-0.4, -1, 0.1] });
const PASA_G3 = hacia([-0.06, 0.03, 0.99], 166, { ...PASA_G2, H: [6, 16, 0], S: [6, 7, -3], S1: [3, 4, -2], Rt: 10 });
// (22 dic 2026, tarde; el autor: «todavía hay errores con la posición del hombro y del brazo en el gancho»: después de pegar, el brazo se quedaba
// recto y cruzado por delante del pecho a la altura del hombro —164° de codo, como señalando a la derecha—, y por detrás el hombro era un bulto. Un
// gancho baja cruzando hacia la cadera contraria, con el codo ya suelto: la mano acaba a la altura del estómago, no del hombro)
const SIG_G3 = hacia([0.40, -0.24, 0.88], 150, { ...SIG_G2, H: [7, 42, 0], S: [7, 19, -2], S1: [4, 10, 0] });
const FIN_G3 = hacia([0.52, -0.58, 0.62], 132, { ...FIN_G2, H: [7, 52, 0] });
// EL GANCHO, COMO EN LOS VÍDEOS DE PARTIDO (23 dic 2026; el autor, con dos vídeos —un gancho visto desde detrás y otro de lado—: «Te paso dos vídeos
// para mejorar el gancho»). El de antes barría de lado a la altura del hombro, agachado y con los pies plantados. En los dos vídeos, imagen a imagen:
//  · arma de pie, estirado, mirando a la pelota que baja, con el brazo recogido a su lado y la mano a la altura de la oreja;
//  · lo suelta tarde: sube por fuera, estirándose, y le pega arriba y a su lado, con el brazo largo;
//  · y el cuerpo se va detrás del brazo: el tronco se inclina hacia delante y hacia el otro lado, el peso pasa a la pierna contraria y la de su lado se
//    levanta atrás, de contrapeso; el brazo acaba largo, hacia delante y abajo, y el otro se abre atrás. Luego baja la pierna y se levanta.
// Aquí, con la derecha; el de izquierda —el que se juega—, en espejo. Los pies, los suyos: sin las piernas del golpe alto (PIERNAS_REALES).
// SIN=__ganchoViejo: el de antes
const G4 = { Lc: [0.5, -1, -0.2], Lt: 30, Rt: -20, RtN: 20 };
const SUBE_G4 = hacia([-0.72, -0.04, 0.34], 96, { ...ESPERA, ...G4, c: [0, -0.03, -0.03], H: [3, -14, 0], S: [3, -7, -2], S1: [2, -4, -1], S2: [1, -2, 0], N: [-15, 10, 1], Hd: [-16, 8, 0],
  Rc: [-0.4, -0.9, -0.2], Rw: 12, Lm: [0.19, 0.95, 0.27], Lp: [0.06, 0, 0.06], Rp: [-0.06, 0, -0.04], Lr: [0, 10, 0], Rr: [0, -18, 0] });
// (EL BRAZO SALE TARDE —el autor, 23 dic 2026, viéndolo: «que saque el brazo izquierdo más tarde en el golpeo»—: armaba ya con el brazo estirado hacia su
// lado y lo llevaba así hasta la pelota. Ahora arma recogido —el codo doblado casi en ángulo recto, fuera y abajo, y la mano a la altura de la oreja, por su
// lado—, lo aguanta así mientras el cuerpo empieza a girar y lo suelta en la última media décima: el codo va por delante y la mano sale detrás, de latigazo,
// hasta estirarse en la pelota. La mano, siempre por fuera del hombro: por detrás de la cabeza —lo primero que se probó— el camino pasaba pegado a él)
// (Y LE PEGA EN DIAGONAL, A LA ALTURA A LA QUE SE JUEGA. En los vídeos la pelota viene muy alta y el brazo acaba casi vertical; puesto así —la mano a
// 1,78 m—, en el partido fallaba: los ganchos se dan entre 1,4 y 1,8 m —tools/_tmp-gancho-y.mjs—, y para una pelota a 1,4 la mano tenía que bajar 35 cm
// desde lo más alto, pegada al hombro, justo cuando el codo se abre para pegar largo: daba un latigazo de detrás a delante de hasta 32 cm de una imagen
// a otra, 37 m/s —tools/prueba-ritmo.mjs, R5—. Ahora el gesto pega a 1,65 m, con el brazo largo a 40° por encima del hombro; a la pelota más alta sube
// lo que falta —y queda casi vertical, como en los vídeos— y a la más baja, baja, siempre lejos del hombro)
const ARMA_G4 = hacia([-0.70, 0.46, -0.44], 98, { ...ESPERA, ...G4, c: [0.005, 0.02, -0.03], H: [-1, -30, 0], S: [-3, -14, -3], S1: [-2, -8, -2], S2: [-1, -3, 0], N: [-14, 22, 2], Hd: [-13, 16, 0],
  Rc: [-0.8, -0.6, -0.3], Rw: 14, Lm: [0.24, 1.02, 0.26], Lp: [0.055, 0.012, 0.06], Rp: [-0.06, 0.02, -0.05], Lr: [talon(0.012), 10, 0], Rr: [talon(0.02), -25, 0] });
const SUBE2_G4 = hacia([-0.80, 0.52, -0.24], 112, { ...ARMA_G4, c: [0.01, 0.028, -0.005], H: [1, -15, 0], S: [-1, -7, -3], S1: [0, -4, -2], S2: [0, -1, 0], N: [-14, 8, 2], Hd: [-12, 6, 0],
  Rc: [-0.7, -0.7, 0.1], Rw: 10, Lm: [0.30, 0.98, 0.18], Rp: [-0.06, 0.03, -0.07], Rr: [talon(0.03), -22, 0] });
const IMP_G4 = hacia([-0.68, 0.67, 0.30], 168, { ...ARMA_G4, c: [0.016, 0.035, 0.03], H: [3, 0, 0], S: [2, 0, -3], S1: [1, 0, -2], S2: [0, 0, 0], N: [-13, -10, 2], Hd: [-11, -7, 0],
  Rc: [-0.4, -0.8, -0.4], Rw: -5, Rt: -30, RtN: -10, Lm: [0.34, 0.92, 0.10], Lp: [0.06, 0.012, 0.12], Rp: [-0.06, 0.04, -0.09], Lr: [talon(0.012), 10, 0], Rr: [talon(0.04), -20, 0] });
// (después de pegar, la mano ya no se cuenta desde el hombro en reposo: el tronco se vuelca y el brazo sigue largo por delante de la cabeza)
const PASA_G4 = { ...IMP_G4, c: [0.02, 0.0, 0.06], H: [6, 7, 0], S: [6, 4, -2], S1: [3, 2, -1], S2: [2, 1, 0], N: [-20, -8, 0], Hd: [-18, -6, 0],
  Rm: [-0.31, 1.23, 0.455], Rc: [-0.3, -0.9, 0.1], Rw: -10, Rt: 10, RtN: -10, Lm: [0.37, 0.88, 0.04], Lc: [0.5, -1, -0.3], Lp: [0.065, 0, 0.14], Lr: [0, 10, 0], Rp: [-0.075, 0.045, -0.14], Rr: [20, -15, 0] };
// (el autor, el mismo día, viendo la tira: «Igual mejor que no se abalance tanto hacia adelante, porque si no el cuerpo adquiere unas deformaciones que no
// son muy normales», «Se deforma mucho»: con el tronco volcado 69° y girado 56°, la camiseta y la cintura se retorcían. Ahora se vuelca 31° y gira 30°
// —menos de la mitad—, y la pierna de su lado se levanta atrás un palmo, no hasta la cadera)
const SIG_G4 = { ...PASA_G4, c: [0.035, -0.02, 0.09], H: [9, 13, 0], S: [9, 7, -2], S1: [5, 3, 0], S2: [3, 2, 0], N: [-22, -12, 0], Hd: [-19, -9, 0],
  Rm: [0.03, 1.02, 0.70], Rc: [0, -1, 0.2], Rt: 30, RtN: 0, Lm: [0.42, 0.84, -0.06], Lc: [0.7, -0.6, -0.4], Lp: [0.08, 0, 0.17], Rp: [-0.10, 0.09, -0.24], Rr: [32, -10, 0] };
const FIN_G4 = { ...SIG_G4, c: [0.045, -0.04, 0.11], H: [11, 16, 0], S: [11, 8, -2], S1: [6, 4, 0], S2: [3, 2, 0], N: [-24, -14, 0], Hd: [-20, -10, 0],
  Rm: [0.10, 0.82, 0.70], Rc: [0.2, -1, 0.2], Rt: 40, Lm: [0.44, 0.82, -0.10], Rp: [-0.12, 0.14, -0.33], Rr: [40, -10, 0] };
const FIN2_G4 = { ...FIN_G4, c: [0.045, -0.045, 0.11], Rm: [0.12, 0.77, 0.68], Rp: [-0.12, 0.13, -0.32] };
const VUELVE_G4 = { ...ESPERA, ...G4, c: [0.03, -0.07, 0.06], H: [8, 7, 0], S: [8, 3, 0], S1: [4, 2, 0], S2: [2, 1, 0], N: [-17, -6, 0], Hd: [-15, -4, 0],
  Rm: [0.0, 0.80, 0.44], Rc: [0, -1, 0.2], Rt: 20, Lm: [0.30, 0.86, 0.10], Lp: [0.075, 0, 0.12], Rp: [-0.09, 0.05, -0.16], Lr: [0, 10, 0], Rr: [16, -10, 0] };
// LA DERECHA, HECHA DE NUEVO (23 dic 2026; el autor, con capturas del partido: «Estas posturas están mal», «no sé si hay algún movimiento que esté bien,
// están todos mal»). La de antes era el esqueleto sacado del vídeo de Tabar, grabado de espaldas: lo hondo —hacia el frontis— se mide mal desde ahí, y en
// el juego el brazo se doblaba por detrás de la espalda, la mano pasaba pegada a la cadera con el codo atrás, los pies quedaban en fila y el cuerpo, tieso
// después de pegar. Mirado otra vez el vídeo, imagen a imagen, la derecha de verdad es:
//  · se pone de lado —el pecho a la contracancha, el hombro izquierdo al frontis—, el peso atrás; el brazo baja junto a la pierna y sube LARGO por detrás,
//    hasta la altura de la cabeza, con el otro señalando la pelota y el tronco inclinado hacia ella;
//  · el pie izquierdo da un paso largo hacia el frontis y se planta antes de pegar; la cadera abre primero, los hombros la siguen;
//  · el brazo baja de latigazo por FUERA del cuerpo —el codo delante, la mano rezagada— y le pega delante y a su lado, estirado, entre la rodilla y la
//    cadera, con las piernas abiertas y dobladas;
//  · y sigue hacia el frontis, largo, hasta la altura del pecho, mientras el cuerpo gira de cara y el talón de atrás se levanta.
// Cada brazo se dice como se ve —hacia dónde sale del hombro, en la cancha: x a su izquierda, y arriba, z al frontis— y brazoA lo pasa al pecho, que va
// girado e inclinado. Sin ninguna capa encima (propio, en FASES): lo que dice cada postura es lo que se ve
const _bq = new THREE.Quaternion(), _bt = new THREE.Quaternion(), _be = new THREE.Euler(), _bv = new THREE.Vector3();
const brazoA = (lado, v, grados, P) => { _bt.identity(); for (const k of ['H', 'S', 'S1', 'S2']) _bt.multiply(_bq.setFromEuler(_be.set(P[k][0] * Math.PI / 180, P[k][1] * Math.PI / 180, P[k][2] * Math.PI / 180, 'YXZ')));
  _bv.set(...v).normalize().applyQuaternion(_bt.invert()); const h = [lado === 'L' ? 0.18 : -0.18, 1.044, 0.002], d = 0.388 * Math.sin(grados * Math.PI / 360);
  return { ...P, [lado + 'm']: h.map((x, i) => +(x + _bv.getComponent(i) * d).toFixed(3)) }; };
// (y hacia dónde apunta el codo, también como se ve en la cancha)
const poloA = (lado, v, P) => { _bt.identity(); for (const k of ['H', 'S', 'S1', 'S2']) _bt.multiply(_bq.setFromEuler(_be.set(P[k][0] * Math.PI / 180, P[k][1] * Math.PI / 180, P[k][2] * Math.PI / 180, 'YXZ')));
  _bv.set(...v).normalize().applyQuaternion(_bt.invert()); return { ...P, [lado + 'c']: _bv.toArray().map(x => +x.toFixed(3)) }; };
const DOS = (R, gR, L, gL, P) => brazoA('R', R, gR, brazoA('L', L, gL, P));
const D5 = { ...ESPERA, Rc: [-0.5, -0.9, -0.3], Lc: [0.5, -0.9, -0.2], Rw: 0, Rt: -10, RtN: 10, Lt: 30, LtN: -10 };
const SALE_D5 = DOS([-0.35, -0.90, 0.10], 140, [-0.05, -0.55, 0.83], 118, { ...D5, c: [-0.03, -0.09, -0.05], H: [9, -24, 0], S: [10, -7, 0], S1: [5, -4, 0], S2: [2, -2, 0], N: [-12, 13, 0], Hd: [-10, 13, 0],
  Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -35, 0] });
const SUBE_D5 = DOS([-0.52, -0.38, -0.76], 154, [-0.18, -0.48, 0.86], 142, { ...D5, c: [-0.045, -0.105, -0.075], H: [12, -42, 0], S: [14, -11, -1], S1: [7, -6, 0], S2: [3, -3, 0], N: [-13, 21, 0], Hd: [-11, 21, 0],
  Rw: 8, Lp: [0.015, 0.07, 0.17], Rp: [-0.035, 0, -0.15], Lr: [6, -5, 0], Rr: [0, -52, 0] });
const ARMA_D5 = DOS([-0.34, 0.50, -0.80], 152, [-0.26, -0.68, 0.68], 156, { ...D5, c: [-0.035, -0.135, -0.045], H: [15, -50, 0], S: [18, -13, -2], S1: [9, -7, 0], S2: [4, -3, 0], N: [-16, 25, 0], Hd: [-11, 24, 0],
  Rc: [-0.8, -0.5, -0.3], Rw: 14, Lp: [0.02, 0.015, 0.31], Rp: [-0.035, 0, -0.15], Lr: [-4, -8, 0], Rr: [0, -58, 0] });
const BAJA_D5 = DOS([-0.68, 0.02, -0.70], 140, [0.12, -0.76, 0.55], 150, { ...D5, c: [-0.01, -0.165, 0.015], H: [16, -30, 2], S: [18, -16, 1], S1: [9, -9, 1], S2: [4, -4, 0], N: [-17, 17, 0], Hd: [-12, 14, 0],
  Rc: [-0.6, -0.8, 0.1], Rw: 18, Lp: [0.02, 0, 0.33], Rp: [-0.035, 0, -0.15], Lr: [0, 2, 0], Rr: [2, -50, 0] });
// (el codo hacia atrás y hacia dentro, y el antebrazo girado: así la palma mira al frontis al pegar —el autor, 23 dic 2026: «en la mayoría de golpeos la
// palma de la mano siempre está mirando hacia el frontis»—. Medido: con el codo hacia fuera, como iba, la palma quedaba de canto, a unos 70° de él)
const PX = [1.1, 0, -1];
const LATI_D5 = poloA('R', PX, DOS([-0.64, -0.74, -0.22], 148, [0.55, -0.72, 0.18], 148, { ...D5, c: [0.0, -0.18, 0.045], H: [17, -16, 4], S: [20, -11, 3], S1: [10, -6, 1], S2: [4, -3, 0], N: [-18, 7, 0], Hd: [-12, 5, 0],
  Rw: 4, RtN: 75, Lp: [0.02, 0, 0.33], Rp: [-0.035, 0.01, -0.15], Lr: [0, 6, 0], Rr: [5, -40, 0] }));
const IMP_D5 = poloA('R', PX, DOS([-0.42, -0.82, 0.38], 174, [0.76, -0.50, -0.30], 148, { ...D5, c: [0.008, -0.18, 0.072], H: [16, -4, 5], S: [20, -4, 4], S1: [10, -3, 1], S2: [4, -1, 0], N: [-18, -3, 0], Hd: [-12, -4, 0],
  Rw: -6, RtN: 80, Lp: [0.02, 0, 0.33], Rp: [-0.035, 0.02, -0.14], Lr: [0, 8, 0], Rr: [10, -30, 0] }));
const PASA_D5 = poloA('R', PX, DOS([-0.26, -0.58, 0.77], 174, [0.78, -0.48, -0.40], 145, { ...D5, c: [0.018, -0.17, 0.095], H: [15, 10, 3], S: [18, 4, 2], S1: [9, 2, 0], S2: [4, 1, 0], N: [-17, -9, 0], Hd: [-12, -8, 0],
  Rw: -10, RtN: 70, Lp: [0.02, 0, 0.33], Rp: [-0.035, 0.035, -0.12], Lr: [0, 10, 0], Rr: [16, -22, 0] }));
const SIGUE_D5 = DOS([0.08, -0.14, 0.99], 158, [0.74, -0.58, -0.33], 138, { ...D5, c: [0.028, -0.14, 0.125], H: [11, 28, 0], S: [13, 10, 0], S1: [7, 6, 0], S2: [3, 3, 0], N: [-14, -20, 0], Hd: [-13, -16, 0],
  RtN: 45, Lp: [0.02, 0, 0.33], Rp: [-0.035, 0.06, -0.06], Lr: [0, 12, 0], Rr: [30, -8, 0] });
const FIN_D5 = DOS([0.62, -0.26, 0.74], 120, [0.62, -0.76, -0.12], 130, { ...D5, c: [0.03, -0.12, 0.145], H: [9, 38, 0], S: [10, 13, 0], S1: [5, 7, 0], S2: [2, 3, 0], N: [-12, -28, 0], Hd: [-13, -18, 0],
  RtN: 20, Lp: [0.02, 0, 0.33], Rp: [-0.04, 0.075, 0.0], Lr: [0, 12, 0], Rr: [36, 0, 0] });
const VUELVE_D5 = DOS([0.15, -0.68, 0.70], 118, [0.30, -0.72, 0.55], 120, { ...D5, c: [0.02, -0.09, 0.13], H: [8, 14, 0], S: [8, 4, 0], S1: [4, 2, 0], S2: [2, 1, 0], N: [-11, -9, 0], Hd: [-12, -7, 0],
  Lp: [0.01, 0, 0.24], Rp: [-0.02, 0.03, 0.14], Lr: [0, 10, 0], Rr: [8, -5, 0] });
const [D5_A, D5_I] = [DER_A, DER_I];
const DERECHA5 = [T(0, GUARDIA), T(0.20, SALE_D5), T(0.42, SUBE_D5), T(D5_A, ARMA_D5), T(+(D5_A + 0.09).toFixed(3), BAJA_D5), T(+(D5_I - 0.05).toFixed(3), LATI_D5), T(D5_I, IMP_D5), T(+(D5_I + 0.05).toFixed(3), PASA_D5),
  T(+(D5_I + 0.14).toFixed(3), SIGUE_D5), T(+(D5_I + 0.26).toFixed(3), FIN_D5), T(+(D5_I + 0.31).toFixed(3), FIN_D5), T(+(D5_I + 0.54).toFixed(3), VUELVE_D5), T(+(D5_I + 0.82).toFixed(3), GUARDIA)];
// LOS DEMÁS GOLPES, CON EL MISMO CRITERIO (23 dic 2026; «tienes que revisar todo a fondo»). Vistos uno a uno, sin partido: los bajos se daban en cuclillas, con
// los pies a un metro y las rodillas abiertas —«de rana»—; la cortada acababa torcida hacia un lado; los de arriba, agachado, con la cadera a 70 cm para una pelota
// por encima de la cabeza; y la palma, de canto. Cada postura, contada como se ve: cad y hom, hacia dónde miran la cadera y los hombros (grados; −, a su
// derecha); inc, lo que se inclina el tronco; D, el brazo que pega, e I, el otro (hacia dónde salen del hombro y cuánto se abre el codo)
const P5 = ({ c, cad = 0, hom = cad, inc = 20, lado = 0, mira = 0, cae = 20, D, gD, I, gI, px = null, ...q }) => { const r = hom - cad, lim = (x, m) => Math.max(-m, Math.min(m, x)), y = lim(mira - hom, 58), x = lim(cae - inc, 44), f = (v) => +v.toFixed(1);
  const P = DOS(D, gD, I, gI, { ...D5, c, H: [f(inc * 0.32), f(cad), f(lado * 0.4)], S: [f(inc * 0.4), f(r * 0.5), f(lado * 0.4)], S1: [f(inc * 0.2), f(r * 0.3), f(lado * 0.2)], S2: [f(inc * 0.08), f(r * 0.2), 0], N: [f(x * 0.55), f(y * 0.5), 0], Hd: [f(x * 0.45), f(y * 0.5), 0], ...q });
  return px ? poloA('R', px, P) : P; };
const PIES = { carga: { Lp: [0.015, 0.07, 0.16], Rp: [-0.035, 0, -0.14], Lr: [6, -5, 0], Rr: [0, -48, 0] }, paso: { Lp: [0.02, 0.012, 0.30], Rp: [-0.035, 0, -0.14], Lr: [-3, -5, 0], Rr: [0, -52, 0] }, planta: { Lp: [0.02, 0, 0.32], Rp: [-0.035, 0.012, -0.14], Lr: [0, 5, 0], Rr: [5, -40, 0] },
  pega: { Lp: [0.02, 0, 0.32], Rp: [-0.035, 0.03, -0.13], Lr: [0, 8, 0], Rr: [13, -28, 0] }, sigue: { Lp: [0.02, 0, 0.32], Rp: [-0.035, 0.055, -0.07], Lr: [0, 12, 0], Rr: [28, -10, 0] }, fin: { Lp: [0.02, 0, 0.32], Rp: [-0.04, 0.07, -0.01], Lr: [0, 12, 0], Rr: [34, 0, 0] } };
const largo = (Z, k) => ({ ...Z, Lp: [Z.Lp[0], Z.Lp[1], +(Z.Lp[2] * k).toFixed(3)], Rp: [Z.Rp[0], Z.Rp[1], +(Z.Rp[2] * k).toFixed(3)] });
const golpe5 = (A, I, [sale, sube, arma, baja, lati, imp, pasa, sigue, fin], vuelve = VUELVE_D5) => [T(0, GUARDIA), T(+(A * 0.34).toFixed(3), sale), T(+(A * 0.68).toFixed(3), sube), T(A, arma), T(+(A + (I - A) * 0.45).toFixed(3), baja), T(+(A + (I - A) * 0.76).toFixed(3), lati),
  T(I, imp), T(+(I + 0.05).toFixed(3), pasa), T(+(I + 0.14).toFixed(3), sigue), T(+(I + 0.25).toFixed(3), fin), T(+(I + 0.30).toFixed(3), fin), T(+(I + 0.52).toFixed(3), vuelve), T(+(I + 0.78).toFixed(3), GUARDIA)];
// (la sotamano —de la espinilla a la rodilla—: zancada larga hacia el frontis, la rodilla de atrás cerca del suelo, el tronco volcado hacia la pelota y el
// brazo largo que pasa rozando el suelo, con la palma de cara)
// (LA ZANCADA DE LOS BAJOS, LARGA, Y LA RODILLA DE ATRÁS, ABIERTA —24 dic 2026, midiendo golpe por golpe: «las rodillas»—: con los pies a medio metro y la cadera
// 26 cm abajo, la pierna de atrás se plegaba a 59° al armar y 73° al pegar —el talón casi en el culo—: sentado, no en zancada. El pie de atrás va ahora ZA más
// atrás desde que arma hasta que pega, y la cadera, un poco menos hundida —k—: la rodilla de atrás abre a unos 90° y la mano llega igual, que la baja el tronco)
const atras = (Z, d) => ({ ...Z, Rp: [Z.Rp[0], Z.Rp[1], +(Z.Rp[2] - d).toFixed(3)] });
const BAJOS5 = (k = 0.9, ZA = 0.13) => [
  P5({ c: [-0.025, -0.12, -0.04], cad: -22, hom: -34, inc: 28, D: [-0.35, -0.90, 0.10], gD: 140, I: [-0.05, -0.55, 0.83], gI: 118, Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -35, 0] }),
  P5({ c: [-0.04, -0.16 * k, -0.06], cad: -38, hom: -58, inc: 42, D: [-0.52, -0.48, -0.70], gD: 154, I: [-0.18, -0.62, 0.76], gI: 142, Rw: 8, ...PIES.carga }),
  P5({ c: [-0.03, -0.205 * k, -0.02], cad: -45, hom: -66, inc: 52, D: [-0.42, 0.12, -0.90], gD: 155, I: [-0.20, -0.80, 0.56], gI: 152, Rw: 10, RtN: 25, ...atras(largo(PIES.paso, 1.15), ZA) }),
  P5({ c: [-0.01, -0.24 * k, 0.03], cad: -28, hom: -52, inc: 58, lado: 3, D: [-0.62, -0.38, -0.68], gD: 146, I: [0.15, -0.82, 0.50], gI: 150, Rw: 10, RtN: 50, ...atras(largo(PIES.planta, 1.18), ZA) }),
  P5({ c: [0.0, -0.255 * k, 0.06], cad: -14, hom: -34, inc: 60, lado: 6, D: [-0.52, -0.82, -0.22], gD: 156, I: [0.60, -0.70, 0.15], gI: 148, px: PX, Rw: 4, RtN: 75, ...atras(largo(PIES.planta, 1.18), ZA) }),
  P5({ c: [0.008, -0.26 * k, 0.085], cad: -3, hom: -12, inc: 58, lado: 8, D: [-0.36, -0.87, 0.34], gD: 174, I: [0.80, -0.46, -0.30], gI: 148, px: PX, Rw: -6, RtN: 80, ...atras(largo(PIES.pega, 1.18), ZA) }),
  P5({ c: [0.018, -0.24 * k, 0.11], cad: 9, hom: 12, inc: 50, lado: 5, D: [-0.24, -0.62, 0.75], gD: 173, I: [0.80, -0.44, -0.40], gI: 145, px: PX, Rw: -10, RtN: 70, ...atras(largo(PIES.pega, 1.18), ZA) }),
  P5({ c: [0.026, -0.185 * k, 0.135], cad: 25, hom: 42, inc: 36, D: [0.05, -0.18, 0.98], gD: 160, I: [0.74, -0.58, -0.33], gI: 138, RtN: 45, ...largo(PIES.sigue, 1.15) }),
  P5({ c: [0.03, -0.145 * k, 0.15], cad: 35, hom: 57, inc: 27, D: [0.60, -0.24, 0.76], gD: 122, I: [0.62, -0.76, -0.12], gI: 130, RtN: 20, ...largo(PIES.fin, 1.12) })];
const BAJO5 = BAJOS5(), PRONTO5 = BAJO5.map((P, i) => i === 1 ? BAJO5[0] : i === 2 ? P5({ c: [-0.02, -0.17, 0.0], cad: -30, hom: -46, inc: 52, D: [-0.50, -0.50, -0.70], gD: 150, I: [-0.05, -0.80, 0.60], gI: 150, Rw: 8, RtN: 40, ...atras(largo(PIES.paso, 1.1), 0.12) }) : i === 3 ? P5({ c: [-0.005, -0.235, 0.035], cad: -20, hom: -36, inc: 57, D: [-0.52, -0.66, -0.54], gD: 150, I: [0.25, -0.80, 0.45], gI: 150, Rw: 8, RtN: 60, ...atras(largo(PIES.planta, 1.12), 0.12) }) : P);
// (la cortada: arma como la derecha, más abierta, y corta la pelota por fuera, con el brazo de lado a la altura de la cadera; sigue bajo y cruzado, sin torcer el cuerpo)
const CORTADA5 = [
  P5({ c: [-0.03, -0.09, -0.05], cad: -26, hom: -40, inc: 26, D: [-0.45, -0.80, -0.05], gD: 138, I: [-0.05, -0.50, 0.86], gI: 118, Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -35, 0] }),
  P5({ c: [-0.045, -0.11, -0.07], cad: -44, hom: -66, inc: 34, D: [-0.62, -0.10, -0.76], gD: 146, I: [-0.18, -0.50, 0.85], gI: 140, Rw: 8, ...PIES.carga }),
  P5({ c: [-0.035, -0.14, -0.04], cad: -50, hom: -76, inc: 40, D: [-0.50, 0.52, -0.70], gD: 146, I: [-0.22, -0.66, 0.72], gI: 152, Rw: 12, RtN: 20, ...PIES.paso }),
  P5({ c: [-0.01, -0.17, 0.015], cad: -30, hom: -58, inc: 46, lado: 4, D: [-0.86, 0.12, -0.50], gD: 142, I: [0.15, -0.76, 0.56], gI: 150, Rw: 14, RtN: 40, ...PIES.planta }),
  P5({ c: [0.0, -0.19, 0.045], cad: -16, hom: -36, inc: 48, lado: 7, D: [-0.90, -0.42, -0.10], gD: 150, I: [0.55, -0.72, 0.20], gI: 148, px: [0.4, -0.6, -1], Rw: 8, RtN: 65, ...PIES.planta }),
  P5({ c: [0.008, -0.195, 0.072], cad: -5, hom: -14, inc: 47, lado: 9, D: [-0.66, -0.64, 0.40], gD: 172, I: [0.80, -0.44, -0.30], gI: 148, px: [0.6, -0.4, -1], Rw: 0, RtN: 70, ...PIES.pega }),
  P5({ c: [0.018, -0.19, 0.095], cad: 8, hom: 10, inc: 44, lado: 5, D: [-0.30, -0.74, 0.60], gD: 172, I: [0.80, -0.44, -0.38], gI: 145, px: [0.6, -0.2, -1], Rw: 0, RtN: 55, ...PIES.pega }),
  P5({ c: [0.026, -0.165, 0.12], cad: 22, hom: 36, inc: 38, D: [0.28, -0.72, 0.64], gD: 162, I: [0.76, -0.56, -0.30], gI: 138, RtN: 35, ...PIES.sigue }),
  P5({ c: [0.03, -0.14, 0.14], cad: 32, hom: 50, inc: 30, D: [0.62, -0.58, 0.52], gD: 138, I: [0.64, -0.76, -0.10], gI: 130, RtN: 15, ...PIES.fin })];
// (la dejada: el mismo cuerpo, con poco recorrido; la mano acompaña la pelota, blanda, con la palma de cara y algo hacia arriba, y se queda ahí)
const DEJADAS5 = (h, inc, ZA = 0) => [   // (ZA: la zancada de la dejada de abajo, como la de los bajos: atras, BAJOS5)

  P5({ c: [-0.02, -0.09 * h, -0.04], cad: -16, hom: -26, inc: 22, D: [-0.35, -0.90, 0.10], gD: 140, I: [0.0, -0.55, 0.83], gI: 118, Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -30, 0] }),
  P5({ c: [-0.03, -0.12 * h, -0.04], cad: -26, hom: -40, inc: inc * 0.7, D: [-0.46, -0.76, -0.40], gD: 152, I: [-0.05, -0.60, 0.80], gI: 135, RtN: 40, ...PIES.carga }),
  P5({ c: [-0.02, -0.155 * h, -0.01], cad: -30, hom: -44, inc: inc * 0.9, D: [-0.46, -0.72, -0.52], gD: 154, I: [0.05, -0.70, 0.70], gI: 145, Rw: 4, RtN: 55, ...atras(PIES.paso, ZA) }),
  P5({ c: [0.0, -0.17 * h, 0.03], cad: -20, hom: -32, inc: inc * 0.96, lado: 3, D: [-0.44, -0.86, -0.24], gD: 158, I: [0.30, -0.74, 0.55], gI: 146, px: PX, Rw: 0, RtN: 70, ...atras(PIES.planta, ZA) }),
  P5({ c: [0.004, -0.18 * h, 0.05], cad: -13, hom: -22, inc, lado: 5, D: [-0.40, -0.91, 0.05], gD: 162, I: [0.52, -0.72, 0.35], gI: 146, px: PX, Rw: -4, RtN: 78, ...atras(PIES.planta, ZA) }),
  P5({ c: [0.008, -0.185 * h, 0.07], cad: -6, hom: -12, inc, lado: 6, D: [-0.34, -0.86, 0.38], gD: 166, I: [0.64, -0.66, 0.15], gI: 146, px: PX, Rw: -8, RtN: 82, ...atras(PIES.pega, ZA) }),
  P5({ c: [0.012, -0.18 * h, 0.085], cad: -1, hom: -4, inc: inc * 0.97, lado: 4, D: [-0.27, -0.76, 0.58], gD: 166, I: [0.66, -0.66, 0.05], gI: 144, px: PX, Rw: -10, RtN: 80, ...atras(PIES.pega, ZA) }),
  P5({ c: [0.016, -0.16 * h, 0.10], cad: 5, hom: 7, inc: inc * 0.85, D: [-0.18, -0.52, 0.83], gD: 160, I: [0.62, -0.70, 0.0], gI: 140, px: PX, Rw: -10, RtN: 70, ...atras(PIES.pega, ZA) }),
  P5({ c: [0.018, -0.14 * h, 0.11], cad: 8, hom: 11, inc: inc * 0.7, D: [-0.12, -0.44, 0.88], gD: 150, I: [0.56, -0.76, 0.05], gI: 134, RtN: 55, ...PIES.sigue })];
// (los de arriba: de pie, estirado hacia la pelota. Arma con el codo a la altura del hombro y la mano detrás de la cabeza, el otro brazo apuntando a la pelota;
// el codo tira primero, el brazo se estira arriba y por delante, con la palma de cara al frontis, y baja cruzando hacia la otra cadera)
const ALTO5 = [
  P5({ c: [-0.025, -0.05, -0.05], cad: -24, hom: -38, inc: 10, cae: -4, D: [-0.62, -0.62, 0.20], gD: 118, I: [0.0, -0.20, 0.96], gI: 120, Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -35, 0] }),
  P5({ c: [-0.04, -0.045, -0.07], cad: -38, hom: -52, inc: 2, lado: 4, cae: -14, D: [-0.70, 0.25, -0.62], gD: 100, I: [-0.05, 0.12, 0.98], gI: 146, Rc: [-0.8, -0.4, -0.45], Rw: 14, ...PIES.carga, Lp: [0.015, 0.06, 0.12] }),
  P5({ c: [-0.035, -0.04, -0.055], cad: -44, hom: -62, inc: -2, lado: 6, cae: -20, D: [-0.62, 0.58, -0.52], gD: 88, I: [-0.05, 0.32, 0.94], gI: 156, Rc: [-0.9, -0.2, -0.35], Rw: 18, ...largo(PIES.paso, 0.86) }),
  P5({ c: [-0.01, -0.025, 0.0], cad: -28, hom: -46, inc: 0, lado: 0, cae: -20, D: [-0.70, 0.62, -0.34], gD: 96, I: [0.20, 0.0, 0.90], gI: 146, Rc: [-0.85, -0.2, 0.2], Rw: 18, ...largo(PIES.planta, 0.86) }),
  P5({ c: [0.0, -0.01, 0.03], cad: -13, hom: -26, inc: 4, lado: globalThis.__altoRecto ? -5 : -14, cae: -20, D: globalThis.__altoRecto ? [-0.52, 0.84, -0.02] : [-0.66, 0.68, -0.04], gD: 128, I: [0.55, -0.35, 0.65], gI: 140, Rc: [-0.7, -0.3, 0.4], Rw: 10, ...largo(PIES.planta, 0.86) }),
  P5({ c: globalThis.__altoRecto ? [0.008, 0.0, 0.055] : [0.008, 0.02, 0.055], cad: 0, hom: globalThis.__altoRecto ? -4 : -8, inc: globalThis.__altoRecto ? 9 : 6, lado: globalThis.__altoRecto ? -8 : -24, cae: -16, D: globalThis.__altoRecto ? [-0.24, 0.84, 0.48] : [-0.50, 0.70, 0.52], gD: 172, I: [0.70, -0.60, 0.25], gI: 132, Rc: [-0.6, -0.5, 0.2], Rw: -4, ...largo(PIES.pega, 0.88) }),
  P5({ c: [0.018, -0.02, 0.08], cad: 12, hom: 16, inc: 17, lado: globalThis.__altoRecto ? -6 : -12, cae: -4, D: [-0.10, 0.36, 0.93], gD: 172, I: [0.66, -0.72, -0.05], gI: 128, Rc: [-0.5, -0.8, 0], Rw: -8, ...largo(PIES.pega, 0.88) }),
  P5({ c: [0.028, -0.06, 0.11], cad: 26, hom: 40, inc: 25, lado: 0, cae: 6, D: [0.30, -0.30, 0.90], gD: 158, I: [0.62, -0.76, -0.12], gI: 126, Rc: [-0.4, -1, -0.1], ...largo(PIES.sigue, 0.88) }),
  P5({ c: [0.03, -0.085, 0.13], cad: 34, hom: 54, inc: 25, cae: 12, D: [0.62, -0.62, 0.48], gD: 134, I: [0.58, -0.80, -0.08], gI: 126, Rc: [-0.4, -1, -0.2], ...largo(PIES.fin, 0.9) })];
// (EL BESAGAIN, CON SU GESTO. 24 dic 2026, viendo los golpes uno por uno: desde el 23 era el golpe alto con otro nombre —las mismas posturas, medida por medida—.
// El besagain es otro golpe: de defensa, a una pelota alta que viene abierta, con el cuerpo echado atrás y hacia el otro lado; el brazo no sube por encima de la
// cabeza: se abre a un lado, casi estirado, y pega de costado a la altura del hombro y la cabeza, barriendo de fuera adentro, y acaba cruzado por delante del pecho.
// Arma con el brazo abierto atrás, no con la mano detrás de la cabeza)
const BESA5 = [
  P5({ c: [-0.025, -0.05, -0.05], cad: -24, hom: -38, inc: 8, cae: -4, D: [-0.72, -0.52, 0.10], gD: 124, I: [0.0, -0.20, 0.96], gI: 120, Lp: [0.01, 0.03, 0.05], Rp: [-0.03, 0, -0.10], Lr: [12, 0, 0], Rr: [0, -35, 0] }),
  P5({ c: [-0.04, -0.05, -0.07], cad: -38, hom: -58, inc: 0, lado: 2, cae: -10, D: [-0.90, -0.10, -0.20], gD: 124, I: [-0.05, 0.05, 0.99], gI: 148, Rc: [-0.3, -0.9, -0.3], Rw: 14, ...PIES.carga, Lp: [0.015, 0.06, 0.12] }),
  // (armado: el pecho gira hacia la pelota —72° a su derecha— y el brazo queda abierto delante de él, no por detrás de la espalda)
  P5({ c: [-0.04, -0.05, -0.06], cad: -46, hom: -72, inc: -6, lado: -2, cae: -14, D: [-0.92, 0.14, -0.12], gD: 132, I: [0.0, 0.20, 0.98], gI: 156, Rc: [-0.3, -0.9, -0.3], Rw: 20, ...largo(PIES.paso, 0.86) }),
  P5({ c: [-0.015, -0.04, -0.01], cad: -30, hom: -56, inc: -5, lado: -8, cae: -16, D: [-0.88, 0.10, 0.20], gD: 146, I: [0.22, -0.05, 0.95], gI: 146, Rc: [-0.3, -0.9, -0.2], Rw: 16, ...largo(PIES.planta, 0.86) }),
  P5({ c: [-0.005, -0.03, 0.02], cad: -16, hom: -40, inc: -2, lado: -15, cae: -16, D: [-0.76, 0.14, 0.60], gD: 158, I: [0.52, -0.38, 0.68], gI: 140, Rc: [0.0, -0.9, 0.3], Rw: 12, ...largo(PIES.planta, 0.86) }),
  // (contacto: el tronco, 20° hacia el otro lado y aún girado 24° hacia la pelota; el brazo sale por delante del hombro —en su plano, no en cruz— y la mano
  // queda de costado, a la altura de la cabeza: así el hombro no se hunde. El autor, 24 dic 2026, con una captura: «Aquí se produce demasiada deformación en el hombro»)
  // (y el codo, hacia dentro y adelante, con la muñeca algo atrás: la palma, de cara al frontis —44°—; con el codo hacia abajo quedaba de canto, a 57°)
  P5({ c: [0.0, -0.025, 0.045], cad: -2, hom: -24, inc: 2, lado: -20, cae: -12, D: [-0.62, 0.10, 0.78], gD: 168, I: [0.70, -0.60, 0.25], gI: 132, Rc: [0.3, -0.8, 0.6], Rw: 14, ...largo(PIES.pega, 0.88) }),
  P5({ c: [0.012, -0.035, 0.07], cad: 10, hom: 8, inc: 8, lado: -14, cae: -6, D: [-0.30, 0.02, 0.95], gD: 168, I: [0.66, -0.72, -0.05], gI: 128, Rc: [0.1, -0.9, 0.3], Rw: 4, ...largo(PIES.pega, 0.88) }),
  P5({ c: [0.024, -0.06, 0.10], cad: 26, hom: 40, inc: 14, lado: -6, cae: 2, D: [0.34, 0.06, 0.94], gD: 150, I: [0.62, -0.76, -0.12], gI: 126, Rc: [-0.4, -1, -0.1], ...largo(PIES.sigue, 0.88) }),
  P5({ c: [0.03, -0.085, 0.13], cad: 34, hom: 54, inc: 18, cae: 10, D: [0.70, -0.20, 0.68], gD: 130, I: [0.58, -0.80, -0.08], gI: 126, Rc: [-0.4, -1, -0.2], ...largo(PIES.fin, 0.9) })];
const T5 = { Low: [0.44, 0.62], BotePronto: [0.30, 0.44], Cortada: [0.44, 0.62], Dejada: [0.36, 0.50], DejadaBaja: [0.38, 0.54], High: [0.42, 0.62], Besagain: [0.42, 0.62] };
const PROPIO5 = { LowFull: golpe5(...T5.Low, BAJO5), BoteProntoFull: golpe5(...T5.BotePronto, PRONTO5), CortadaFull: golpe5(...T5.Cortada, CORTADA5), DejadaFull: golpe5(...T5.Dejada, DEJADAS5(1, 42)), DejadaBajaFull: golpe5(...T5.DejadaBaja, DEJADAS5(1.25, 58, 0.15)),
  HighFull: golpe5(...T5.High, ALTO5), BesagainFull: golpe5(...T5.Besagain, globalThis.__besagainAlto ? ALTO5 : BESA5) };
const DER_VIEJA = SIN_('__derechaVieja');   // (SIN=__derechaVieja: la del vídeo, para comparar)
const MOVS_NUEVO = {
  Ready: [T(0, ESPERA_V), T(0.26, esperaV({ dx: 0.003, dy: -0.016, roll: 0.5, giro: 1, mira: 2, codo: -0.006, mu: 4, tL: 0.03, tR: 0.03 })),
    T(0.62, esperaV({ dx: 0.012, dy: -0.004, roll: 2, giro: 2, mira: 5, codo: 0.006, mu: -2, tL: 0.009, tR: 0.036 })),
    T(1.0, esperaV({ dx: 0.006, dy: -0.008, roll: 1, giro: 0.5, mira: 3, codo: 0.01, mu: 2, tL: 0.015, tR: 0.024 })),
    T(1.32, esperaV({ dx: -0.007, dy: -0.017, roll: -1, giro: -1.5, mira: -2, codo: -0.005, mu: 5, tL: 0.033, tR: 0.03 })),
    T(1.7, esperaV({ dx: -0.013, dy: -0.005, roll: -2, giro: -2.5, mira: -5, codo: 0.004, mu: -3, tL: 0.038, tR: 0.009 })),
    T(2.08, esperaV({ dx: -0.005, dy: -0.009, roll: -0.8, giro: -1, mira: -2, codo: -0.004, mu: 1, tL: 0.024, tR: 0.015 })), T(2.4, ESPERA_V)],
  // (la derecha y la izquierda, las de verdad; las de antes, hechas a mano con ARMA_H…: [T(0, ESPERA), T(0.28, mec(ARMA_H, 112,
  // 1.25)), T(0.34, mec(LATI_H, 70, 1.2)), T(0.38, mec(PASA_H, 128, 1.1)), T(0.42, mec(IMP_H, 180, 1.15)), T(0.58, mec(SIG_H, 115,
  // 1.25)), T(0.74, mec(CRUZA_H, 92, 1.25)), T(1.08, ESPERA)], y la izquierda, en espejo)
  // (la derecha y la izquierda, calcadas de las de Tabar: LOS GOLPES CALCADOS, más arriba)
  HitFull: DER_VIEJA ? golpeReal(GR.Hit, DER_A, DER_I, 'R', 0.25, null, true, true) : DERECHA5,
  // (la izquierda, la derecha en espejo: ESPEJO, más abajo)
  // (el golpe del saque, el de verdad: el de Altuna III en la semifinal del Manomanista 2025, de la tele. Tras el bote, de
  // lado —el pecho hacia la contracancha, el hombro izquierdo al frontis—, el brazo derecho arriba y atrás con el izquierdo
  // abierto hacia el frontis; le pega de abajo arriba a la altura de la cadera girando hacia el frontis y sigue con el brazo
  // hacia arriba. 6 dic 2026. Y a su ritmo, el del vídeo —armado a 0,32 s y contacto a 0,48—: apretado en 0,18 y 0,32 iba
  // de golpe, sin tiempo para girar; la pelota, del bote a la mano, tarda casi un segundo)
  // (sin mezcla con la espera al empezar: el juego le pone de lado nada más botarla, mientras sube la pelota —glbChar.js,
  // avanzaGE, la colocación—; el autor, 6 dic 2026, comparando con el vídeo: «esta parte, por ejemplo, es muy diferente»)
  SaqueGFull: golpeReal(GR.SaqueR, SAQ_A, SAQ_I, 'R', 0, SIGUE_SAQUE, true, 'saque'),
  LowFull: [T(0, ESPERA), T(0.30, mec(ARMA_B2, 102, 1.25)), T(0.38, mec(BAJA_B2, 76, 1.2)), T(0.44, mec(IMP_B2, 180, 1.15)), T(0.62, mec(SIG_B2, 108, 1.25)), T(1.05, ESPERA)],
  // (el golpe alto, el de verdad desde el 6 dic 2026: el golpe por arriba de Erik Jaka en su entrenamiento, con el móvil en la
  // contracancha bien puesto —tools/golpes-reales.mjs—: espera de lado con el pecho a la contracancha, sube el brazo derecho
  // por encima del hombro, da un paso largo con el izquierdo hacia el frontis y le pega por encima de la cabeza girando la
  // cadera hacia el frontis, empujando con el pie de atrás. El de antes, hecho a mano: [T(0, ESPERA), T(0.26, mec(ARMA_A2, 88,
  // 1.15)), T(0.33, mec(BAJA_A2, 76, 1.1)), T(0.40, mec(IMP_A2, 172, 1.05)), T(0.58, mec(SIG_A2, 118, 1.15)), T(0.98, ESPERA)])
  HighFull: golpeReal(GR.High, 0.26, 0.40, 'R'),
  VoleaFull: [T(0, ESPERA), T(0.24, ARMA_V3), T(0.30, LATI_V3), T(VOLEA_I, IMP_V3), T(VOLEA_I + 0.045, PASA_V3), T(VOLEA_I + 0.13, SIG_V3), T(VOLEA_I + 0.21, FIN_V3), T(VOLEA_I + 0.60, ESPERA)],
  GanchoFull: globalThis.__ganchoViejo ? [T(0, SALE_G2), T(0.30, ARMA_G3), T(0.355, LATI_G3), T(GANCHO_I, IMP_G3), T(GANCHO_I + 0.05, PASA_G3), T(GANCHO_I + 0.13, SIG_G3), T(GANCHO_I + 0.22, FIN_G3), T(GANCHO_I + 0.31, FIN_G3), T(GANCHO_I + 0.66, ESPERA)]
    // (la bajada, en 0,14 s —armado a GANCHO_A—: en 0,11 la mano llegaba a la pelota a 16-17 m/s y, tocándola unas milésimas antes de tiempo, el ajuste
    // final se sumaba y pasaba de 32 m/s respecto a la cadera; tools/prueba-ritmo.mjs, R5)
    : [T(0, SALE_G2), T(0.14, SUBE_G4), T(GANCHO_A, ARMA_G4), T(0.345, SUBE2_G4), T(GANCHO_I, IMP_G4), T(GANCHO_I + 0.055, PASA_G4), T(GANCHO_I + 0.13, SIG_G4), T(GANCHO_I + 0.23, FIN_G4), T(GANCHO_I + 0.34, FIN2_G4), T(GANCHO_I + 0.52, VUELVE_G4), T(GANCHO_I + 0.75, ESPERA)],
  DejadaFull: [T(0, ESPERA), T(0.28, ARMA_D2), T(0.36, IMP_D2), T(0.56, SIG_D2), T(0.74, SIG_D2), T(1.0, ESPERA)],
  BesagainFull: globalThis.__golpesAltosViejos ? [T(0, ESPERA), T(0.30, mec(ARMA_BS2, 88, 1.15)), T(0.38, mec(IMP_BS2, 172, 1.05)), T(0.58, mec(SIG_BS2, 118, 1.15)), T(1.0, ESPERA)]
    : [T(0, ESPERA), T(0.30, mec(ARMA_BS2, 88, 1.15)), T(0.36, mec(IMP_BS2, 172, 1.05)), T(0.43, mec(PASA_BS2, 164, 1.1)), T(0.58, mec(SIG_BS2, 118, 1.15)), T(1.0, ESPERA)],
  DejadaBajaFull: [T(0, ESPERA), T(0.32, ARMA_DB2), T(0.41, IMP_DB2), T(0.58, SIG_DB2), T(0.98, ESPERA)],
  BoteProntoFull: [T(0, ESPERA), T(0.26, mec(ARMA_B2, 100, 1.2)), T(0.31, mec(BAJA_B2, 78, 1.15)), T(0.34, mec(IMP_B2, 176, 1.1)), T(0.50, mec(SIG_B2, 108, 1.2)), T(0.92, ESPERA)],
  // (la cortada solo la tiene el pelotari nuevo: no está en MOVS)
  CortadaFull: [T(0, ESPERA), T(0.28, mec(ARMA_C, 115, 1.2)), T(0.35, mec(BAJA_C, 78, 1.2)), T(0.42, mec(IMP_C, 180, 1.1)), T(0.60, mec(SIG_C, 112, 1.2)), T(1.05, ESPERA)], ...GESTOS_NUEVO };
// (los que solo tiene el cuerpo nuevo, con su nombre en el archivo)
// (los golpes hechos a mano, de la guardia a la guardia —GUARDIA, más arriba—, no de la espera activa)
for (const k of ['LowFull', 'VoleaFull', 'GanchoFull', 'DejadaFull', 'BesagainFull', 'DejadaBajaFull', 'BoteProntoFull', 'CortadaFull'])
  if (MOVS_NUEVO[k] && (DER_VIEJA || !PROPIO5[k])) { const K = MOVS_NUEVO[k].map(([t, p]) => [t, p === ESPERA ? GUARDIA : p]);
    // (y la guardia, quieta un instante —7 centésimas— antes de arrancar: en el primer fotograma los brazos ya iban camino del
    // armado y, vistos de frente, abiertos con las palmas arriba)
    if (K.length > 2 && K[1][0] > 0.15) K.splice(1, 0, [0.07, K[0][1]]);
    // (y al final del recorrido, un instante quieto antes de volver a la guardia —8 centésimas—: el gesto se acaba entero y luego
    // vuelve a la posición de defensa; el autor, 8 dic 2026, noche: «En todas las posturas tienes que hacer el movimiento técnico de
    // jugada y luego vuelta a una posición de defensa por si hay que volver a golpear». El gancho ya lo trae)
    const n = K.length; if (k !== 'GanchoFull' && n > 3 && K[n - 1][1] === GUARDIA && K[n - 1][0] - K[n - 2][0] > 0.3) K.splice(n - 1, 0, [+(K[n - 2][0] + 0.08).toFixed(3), K[n - 2][1]]);
    MOVS_NUEVO[k] = K; }
if (!DER_VIEJA) Object.assign(MOVS_NUEVO, PROPIO5);
// (EL SAQUE, SENCILLO: BOTA Y PEGA. El autor, 8 dic 2026, noche: «El saque, el brazo gira, es muy raro. Y no es tan difícil.
// Sacas con la pelota en la mano derecha, haces la carrerilla, botas, golpeas dando un giro con la cadera, el golpeo es normal, y
// golpeas hacia la izquierda para que la pelota vaya hacia la pared»; y «el brazo no gira tanto, no hace tanto movimiento, no hace
// falta». El calco del vídeo de Rekalde daba al brazo una vuelta entera —atrás, arriba y por debajo, como un molinete—. Ahora, a
// mano y con pocas posturas, como la sotamano: bota con la mano delante y abajo, mirando la pelota; arma corto, la mano atrás junto
// a la cadera y la cadera girada hacia la derecha; baja con el brazo casi estirado y pega abajo, delante del pie izquierdo, con la
// cadera girando hacia el frontis; y sigue hacia la izquierda, hacia la pared, hasta la altura del pecho. Del armado al contacto,
// dos décimas, como antes (SAQ_A, SAQ_I)
// (el brazo izquierdo, suelto. El autor, 8 dic 2026, noche, después de jugar: «en el saque, el pelotari, el brazo izquierdo lo
// tiene que tener más relajado». Iba todo el saque con el codo doblado en ángulo recto y la mano delante del pecho, y al pegar
// se iba atrás con el codo por detrás del cuerpo. Ahora cuelga junto a la cadera, un poco por delante, con el codo debajo del
// hombro y casi estirado, y al pegar se abre algo hacia fuera con el giro de la cadera, sin subir)
const SAQ_BOTA = { ...ESPERA, c: [0, -0.15, 0.02], H: [12, -6, 0], S: [12, -4, 0], S1: [6, -2, 0], S2: [3, 0, 0], N: [-18, 4, 0], Hd: [-18, 4, 0],
  Rm: [-0.16, 0.80, 0.30], Rc: [-0.3, -1, -0.2], Rw: 0, Rt: -20, Lm: [0.24, 0.72, 0.16], Lc: [0.3, -1, -0.1], Lt: 40, Lp: [0.09, 0, 0.12], Rp: [-0.09, 0, -0.10], Lr: [0, 10, 0], Rr: [0, -15, 0] };
const SAQ_PREP = { ...SAQ_BOTA, c: [-0.02, -0.18, 0], H: [14, -18, 0], S: [14, -8, 0], S1: [7, -4, 0], S2: [3, -2, 0], N: [-18, 12, 0], Hd: [-17, 10, 0],
  Rm: [-0.26, 0.84, 0.16], Lm: [0.24, 0.72, 0.16], Lp: [0.10, 0, 0.16], Rp: [-0.10, 0, -0.10] };
const SAQ_ARMA = { ...ESPERA, ...PIERNA_ARMA, c: [-0.05, -0.20, -0.04], H: [16, -35, 0], S: [16, -12, 2], S1: [8, -6, 0], S2: [3, -4, 0], N: [-18, 22, 0], Hd: [-16, 18, 0],
  Lp: [0.10, 0, 0.20], Rp: [-0.12, 0, -0.10], Rm: [-0.348, 0.868, 0.231], Rc: [-0.2, -1, -0.4], Rw: 20, Rt: -10, Lm: [0.25, 0.73, 0.17], Lc: [0.3, -1, -0.1], Lt: 30 };
const SAQ_BAJA = { ...BAJA_B2, c: [-0.03, -0.20, 0.0], H: [16, -14, 0], S: [18, -14, 0], Lm: [0.26, 0.73, 0.15], Lc: [0.3, -1, -0.1] };
const SAQ_IMP = { ...IMP_B2, c: [0, -0.21, 0.04], H: [18, 8, 0], S: [18, 6, -2], S1: [11, 4, 0], S2: [4, 2, 0], N: [-22, -6, 0], Hd: [-20, -4, 0], Lm: [0.28, 0.73, 0.12], Lc: [0.3, -1, -0.1] };
const SAQ_SIG = { ...ESPERA, ...SIGUE_P, c: [0.03, -0.16, 0.06], H: [10, 30, 0], S: [10, 12, -2], S1: [5, 6, 0], S2: [2, 3, 0], N: [-14, -16, 0], Hd: [-12, -12, 0],
  Rm: [0.05, 1.20, 0.32], Rc: [-0.6, -1, -0.2], Rw: -10, Rt: 20, Lm: [0.28, 0.72, 0.10], Lc: [0.3, -1, -0.1], Lt: 40 };
const SAQUE_A_MANO = !SIN_('__saqueViejo');
if (SAQUE_A_MANO) MOVS_NUEVO.SaqueGFull = [T(0, SAQ_BOTA), T(0.25, SAQ_PREP), T(SAQ_A, mec(SAQ_ARMA, 110, 1.1)), T(+(SAQ_A + 0.12).toFixed(3), mec(SAQ_BAJA, 90, 1.1)),
  T(SAQ_I, mec(SAQ_IMP, 175, 1.05)), T(+(SAQ_I + 0.18).toFixed(3), mec(SAQ_SIG, 125, 1.1)), T(+(SAQ_I + 0.27).toFixed(3), mec(SAQ_SIG, 125, 1.1)), T(+(SAQ_I + 0.62).toFixed(3), GUARDIA)];   // (acaba el recorrido hacia la izquierda, se queda un instante y vuelve a la guardia: la posición de defensa)
const SOLO_NUEVO = { CortadaFull: 'Cortada', Rodillas: 'Manos en las rodillas', Victoria: 'De rodillas al ganar', Seca: 'Se seca con la muñequera', Tacos: 'Se aprieta los tacos' };
export const _movs = MOVS;
// (para los laboratorios de gestos —tools/_tmp-ver—: hornear unas poses clave sueltas, con las poses de base a mano)
export const _horneaPrueba = (scene, keys) => { const M = montaje(scene); return M ? hornea(M, 'Prueba', keys, false) : null; };
export const _posesBase = () => ({ REPOSO, REPOSO_N, G_TACOS, G_SOPLA, G_SACUDE, ESPERA });
// (izquierda y lateral a la izquierda: los de la derecha, en espejo)
const ESPEJO = { DejadaBajaFull: ['DejadaBajaLFull', 'Dejada de abajo de izquierda'], BoteProntoFull: ['BoteProntoLFull', 'Bote pronto de izquierda'], BesagainFull: ['BesagainLFull', 'Besagain de izquierda'], GanchoFull: ['GanchoLFull', 'Gancho de izquierda'], VoleaFull: ['VoleaLFull', 'Volea de izquierda'], DejadaFull: ['DejadaLFull', 'Dejada de izquierda'], HitFull: ['HitLFull', 'Izquierda'], LowFull: ['LowLFull', 'Sotamano de izquierda'], HighFull: ['HighLFull', 'Golpe alto de izquierda'], ShuffleR: ['ShuffleL', 'Lateral a la izquierda'] };
// (los cortes del juego: desde el armado, que la postura ya puso mientras llegaba la pelota)
// (desde el impacto: el armado ya lo puso la postura mientras llegaba la pelota, y el golpe se decide en el instante en que
// la pelota sale; si el clip empezaba en el armado, la mano llegaba a la pelota una décima después, cuando ya iba lejos)
const CORTES = { Hit: ['HitFull', 0.42], HitL: ['HitLFull', 0.42], Low: ['LowFull', 0.44], LowL: ['LowLFull', 0.44], High: ['HighFull', 0.40], HighL: ['HighLFull', 0.40],
  Gancho: ['GanchoFull', 0.37], GanchoL: ['GanchoLFull', 0.37], Volea: ['VoleaFull', 0.32], VoleaL: ['VoleaLFull', 0.32], Dejada: ['DejadaFull', 0.36], DejadaL: ['DejadaLFull', 0.36],
  SaqueG: ['SaqueGFull', 0.32],
  DejadaBaja: ['DejadaBajaFull', 0.41], DejadaBajaL: ['DejadaBajaLFull', 0.41], BotePronto: ['BoteProntoFull', 0.34], BoteProntoL: ['BoteProntoLFull', 0.34], Besagain: ['BesagainFull', 0.38], BesagainL: ['BesagainLFull', 0.38] };
// (Y LOS MISMOS GOLPES DESDE EL ARMADO, «…Pre»: el juego los arranca cuando sabe cuánto falta para tocar la pelota, para
// que el brazo baje con la cadera por delante y llegue al impacto a la vez que ella; glbChar.js, armSwing. Lo que tardan
// del armado al impacto, PRE_GOLPE. El armado de cada uno es su primer fotograma: entra sin saltos)
// (y el gancho y la volea, con su armado y su bajada propios desde el 2 de diciembre de 2026: antes armaban como un golpe
// de aire o una derecha y el gancho y la volea no se distinguían hasta después de pegar; match.js los pide al saber que la
// tocará de aire, por encima de la cabeza o a la altura del hombro)
const PRE = { Hit: ['HitFull', 0.28], HitL: ['HitLFull', 0.28], Low: ['LowFull', 0.30], LowL: ['LowLFull', 0.30], High: ['HighFull', 0.26], HighL: ['HighLFull', 0.26], SaqueG: ['SaqueGFull', 0.18],
  Gancho: ['GanchoFull', 0.30], GanchoL: ['GanchoLFull', 0.30], Volea: ['VoleaFull', 0.24], VoleaL: ['VoleaLFull', 0.24] };
export const PRE_GOLPE = Object.fromEntries(Object.entries(PRE).map(([id, [, t0]]) => [id, +(CORTES[id][1] - t0).toFixed(3)]));
// (EL GOLPE ENTERO, SOLO EN EL CUERPO NUEVO. El autor, 3 dic 2026: «que en el juego veamos todos los golpeos completos, más
// rápido o más despacio, pero completos. Todo: cómo se arma el brazo, cómo se golpea, cómo vuelve a su ser». El juego pone el
// clip entero de cada golpe —de la espera al armado, el impacto, el seguimiento y la vuelta a la espera— y lo recorre a la
// velocidad que haga falta para que el impacto caiga justo cuando la mano toca la pelota; glbChar.js, golpeEntero. Aquí,
// cuándo llega cada uno a su armado y a su impacto. El de siempre, el estilo explorador, sigue como estaba: «ni lo tocamos»)
// (y el contacto del besagain del cuerpo nuevo, seis centésimas después del armado desde el 20 dic 2026: BesagainFull en MOVS_NUEVO.
// El cuerpo de antes —Herriz Herri— sigue con el suyo)
const BESA_I = globalThis.__golpesAltosViejos ? 0.38 : 0.36;
const CORTES_N = { Cortada: ['CortadaFull', 0.42], SaqueG: ['SaqueGFull', SAQ_I], Hit: ['HitFull', DER_I], HitL: ['HitLFull', IZQ_I],
  Besagain: ['BesagainFull', BESA_I], BesagainL: ['BesagainLFull', BESA_I],
  Volea: ['VoleaFull', VOLEA_I], VoleaL: ['VoleaLFull', VOLEA_I], Gancho: ['GanchoFull', GANCHO_I], GanchoL: ['GanchoLFull', GANCHO_I] };
const PRE_N = { Gancho: ['GanchoFull', GANCHO_A], GanchoL: ['GanchoLFull', GANCHO_A], Hit: ['HitFull', DER_A], HitL: ['HitLFull', IZQ_A], Dejada: ['DejadaFull', 0.28], DejadaL: ['DejadaLFull', 0.28], DejadaBaja: ['DejadaBajaFull', 0.32], DejadaBajaL: ['DejadaBajaLFull', 0.32],
  BotePronto: ['BoteProntoFull', 0.26], BoteProntoL: ['BoteProntoLFull', 0.26], Besagain: ['BesagainFull', 0.30], BesagainL: ['BesagainLFull', 0.30], Cortada: ['CortadaFull', 0.28],
  SaqueG: ['SaqueGFull', SAQ_A] };   // (el saque del cuerpo nuevo, al ritmo del vídeo de Altuna III; el de siempre sigue en 0,18 y 0,32)
// (los hechos de nuevo el 23 dic 2026, a su ritmo: T5)
export const PROPIOS = new Set(DER_VIEJA ? [] : ['Hit', 'HitL', ...Object.keys(T5).flatMap(k => [k, k + 'L'])]);
if (!DER_VIEJA) for (const [k, [a, i]] of Object.entries(T5)) for (const l of ['', 'L']) { const full = { BotePronto: 'BotePronto' }[k] ? 'BotePronto' + l + 'Full' : k + l + 'Full', id = k + l; if (k === 'Cortada' && l) continue; CORTES_N[id] = [(CORTES[id] || CORTES_N[id] || [full])[0], i]; PRE_N[id] = [CORTES_N[id][0], a]; }
// (LA COLOCACIÓN. El autor, 6 dic 2026: «cuando te posicionas para golpearle a la pelota, que se posicione con la derecha o
// con la izquierda, pero que se posicione de alguna manera para golpear». Mientras espera a que llegue la pelota, en vez de
// la espera de siempre, el golpe hasta este punto de su armado —la cadera y los pies girados hacia el lado de la mano con
// que pegará, el tronco cargado y el brazo empezando a ir atrás—; glbChar.js, avanzaGE. El saque, en su primer fotograma:
// el de Altuna III recién botada, ya de lado y abierto de piernas)
const COLOCA = { def: 0.4, SaqueG: 0 };
export const GOLPE_T = Object.fromEntries(Object.entries({ ...CORTES, ...CORTES_N }).filter(([id]) => PRE[id] || PRE_N[id])   // (el saque también, desde el 6 dic 2026: glbChar.js lo hace entero, del bote al seguimiento)
  .map(([id, [full, imp]]) => [id, { full, arma: (PRE_N[id] || PRE[id])[1], imp, coloca: COLOCA[id] ?? COLOCA.def }]));
// EL BRAZO ESTIRADO Y EN ARCO (6 dic 2026, el autor, tras ver el vídeo de los golpes: «el brazo va en V… no se estira bien
// el brazo, golpea y luego se vuelve a encoger… que se vea todo el movimiento que hace el brazo», «demasiado robótico y
// demasiado estático»). Medido fotograma a fotograma: el codo del que pega iba casi siempre entre 70 y 110°, se estiraba
// uno o dos fotogramas al pegar y, en la derecha, se cerraba hasta 36° justo después; en los vídeos de Tabar y de Altuna III
// va a 155-170° del armado al contacto y, después, no baja de unos 85-130°. Tres cosas, solo en los golpes del cuerpo nuevo:
//  · la mano, de una postura a la siguiente, en arco alrededor del hombro (dirección y distancia por separado): en línea
//    recta pasaba cerca del hombro y el codo se doblaba a mitad del golpe (curvaArco);
//  · un codo mínimo según el momento del golpe —estirado del armado al contacto, sin encogerse en el seguimiento—, que
//    aparta la mano del hombro sin cambiar hacia dónde va (canales Le y Re: el ángulo del codo, 180 = recto; posa);
//  · en los hechos a mano, la cadera y el tronco por delante del brazo, como un latigazo: la cadera llega al giro del golpe
//    unas centésimas antes que el pecho, y el pecho antes que el brazo (ADELANTO). Los sacados de vídeo ya lo traen.
// LAS PIERNAS DE VERDAD EN LOS GOLPES HECHOS A MANO (6 dic 2026, de madrugada; el autor: «hay que afinar más los golpes para
// que sean más orgánicos» y «aún podemos refinar y hacer mejor los golpes y movimientos mecánicos»). Visto fotograma a
// fotograma, en la volea, el gancho, la dejada, la cortada, el besagain y la sotamano —los hechos a mano— las piernas casi no
// se movían: el pie de delante avanzaba 12 cm, la cadera 8, y todo el golpe lo hacía el brazo con el cuerpo plantado. En el
// golpe alto de Erik Jaka, sacado de vídeo, el pie de delante da un paso de 45 cm hacia el frontis antes de pegar, el peso
// pasa a él (la cadera avanza 21 cm y baja 11), la cadera se inclina hacia el pie que carga y el talón de atrás se levanta al
// pegar. Ese movimiento de piernas y cadera pasa aquí a los hechos a mano, llevado a su ritmo (su armado con el armado del
// vídeo y su contacto con el contacto) y sumado a lo suyo: lo que se aparta del primer fotograma del vídeo. Cuánto, según el
// golpe (en los bajos, que ya van agachados y con la zancada hecha, menos, y la cadera baja poco; en el besagain, de defensa, poco). Entra poco a poco al empezar
// y al acabar se deshace con un paso de vuelta a la espera (piesGolpe lo levanta en arco). El giro de la cadera, el suyo
const PIERNAS_REALES = { Volea: 0.5, Gancho: globalThis.__ganchoViejo ? 0.45 : 0, Cortada: 0.9, Besagain: 0.35, Dejada: 0.55, DejadaBaja: 0.35, Low: 0.4, BotePronto: 0.4 };
const PIERNAS_BAJAS = { Low: true, DejadaBaja: true, BotePronto: true };
let _piernasRef = null;
function piernasReales(F, t, D) {
  const k = PIERNAS_REALES[F.tipo]; if (!k) return null;
  if (!_piernasRef) { const R = GR.High, P = R.posturas.map(Q => poseReal(Q)); _piernasRef = { R: P, L: P.map(espejo), A: R.arma, I: R.imp, fps: R.fps }; }
  const P = _piernasRef[F.mano], { A, I, fps } = _piernasRef, n = P.length - 1;
  const f = t <= F.arma ? t / F.arma * A : t <= F.imp ? A + (t - F.arma) / Math.max(0.01, F.imp - F.arma) * (I - A) : Math.min(n, I + (t - F.imp) * fps);
  const i0 = Math.min(n, Math.floor(f)), i1 = Math.min(n, i0 + 1), u = f - i0, liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const w = k * liso(t / 0.12) * (1 - liso((t - (D - 0.4)) / 0.34));
  const d = (ch) => P[i0][ch].map((x, j) => (x + (P[i1][ch][j] - x) * u - P[0][ch][j]) * w);
  const c = d('c'), h = d('H'); c[1] *= PIERNAS_BAJAS[F.tipo] ? 0.2 : 0.5;
  return { c, Lp: d('Lp'), Rp: d('Rp'), H: [h[0] * 0.6, 0, h[2] * 0.6] };
}
// (LA ESTABILIDAD: el tronco más erguido y las piernas más dobladas. El autor, 8 dic 2026, con el vídeo de la animación 3D
// de Unai Laso: «nuestros movimientos están genial, pero hay que perfeccionarlos un poco. Hay que perfeccionar el movimiento
// de las piernas, la estabilidad… un híbrido». En la animación, en todos los golpes, el tronco va casi derecho y lo que baja
// es la cadera, con las rodillas dobladas y la base ancha; aquí el tronco se doblaba hacia delante —45° a 55° al pegar el
// sotamano y la derecha— y la cabeza bajaba hasta la cintura. Ahora, en cada golpe, de lo que el tronco se dobla hacia
// delante más que en la espera, se quita una parte —repartida entre la pelvis y la espalda— y la cadera baja en proporción,
// doblando las rodillas: la mano sigue llegando abajo y el cuerpo queda asentado. No se copia la animación: se corrige lo
// nuestro con ella. SIN=__sinEstable, como antes)
const ESTABLE = { tronco: 0.35, baja: 0, calco: 0 };   // (la cadera, como estaba: 8 dic, noche, el autor, después de jugar: «siguen poniendo posturas raras en las piernas». Bajarla doblaba las rodillas de más en los golpes; antes, baja 0,0022 por grado y 6 cm en los calcados)
function estable(pose, F, t, D, R) {
  const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, w = liso(t / 0.15) * (1 - liso((t - (D - 0.35)) / 0.35));
  if (w < 0.001) return;
  let quita = 0;
  for (const k of ['H', 'S', 'S1', 'S2']) { const ex = pose[k][0] - valor(ESPERA, k, R)[0];
    if (ex > 0) { const d = ex * ESTABLE.tronco * w; pose[k] = [pose[k][0] - d, pose[k][1], pose[k][2]]; quita += d; } }
  // (y en los calcados —la derecha y la izquierda del vídeo—, que pegaban con las piernas casi rectas y la cadera 4 cm más alta
  // que en la espera, la cadera baja además 6 cm: las rodillas se doblan, como en la animación)
  pose.c = [pose.c[0], pose.c[1] - (quita * ESTABLE.baja + (F.calco ? ESTABLE.calco * w : 0)) * (R[ESC]?.kP || 1), pose.c[2]];
}
// (cada golpe entero: su armado, su contacto, la mano que pega y si sale de un vídeo)
const FASES = {};
for (const [id, [full, imp]] of Object.entries({ ...CORTES, ...CORTES_N })) {
  const pre = PRE_N[id] || PRE[id]; if (!pre || FASES[full]) continue;
  FASES[full] = { arma: pre[1], imp, mano: /L$/.test(id) ? 'L' : 'R', propio: PROPIOS.has(id), real: (!DER_VIEJA ? /^$/ : SAQUE_A_MANO ? /^(Hit|HitL|High|HighL)$/ : /^(Hit|HitL|SaqueG|High|HighL)$/).test(id), calco: (!DER_VIEJA ? /^$/ : SAQUE_A_MANO ? /^(Hit|HitL)$/ : /^(Hit|HitL|SaqueG)$/).test(id), tipo: id.replace(/L$/, '') };
}
// (el codo, en grados: en el armado, en el contacto y en el seguimiento. Las dejadas y el bote pronto, más cortos y suaves)
const CODO_GOLPE = { def: [150, 165, 125], Volea: [92, 160, 128], Gancho: [100, 162, 152], Dejada: [130, 158, 120], DejadaBaja: [130, 155, 118], BotePronto: [140, 160, 118], Hit: [140, 160, 118], SaqueG: [140, 160, 118], High: [140, 165, 118] };
// el codo mínimo del brazo que pega en el instante t de un golpe de duración D
function codoGolpe(F, t, D) {
  const [a, i, s] = CODO_GOLPE[F.tipo] || CODO_GOLPE.def, liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  if (t <= F.arma) return a * liso((t - F.arma * 0.3) / (F.arma * 0.7));
  if (t <= F.imp) return a + (i - a) * liso((t - F.arma) / Math.max(0.01, F.imp - F.arma));
  // (después del contacto, el brazo sigue estirado por donde ha pasado la pelota y se relaja poco a poco; al final, libre)
  const t1 = F.imp + 0.08, t2 = F.imp + 0.26, t3 = Math.max(t2 + 0.05, D - 0.1);
  if (t <= t1) return i - 6 * liso((t - F.imp) / 0.08);
  if (t <= t2) return i - 6 + (s - i + 6) * liso((t - t1) / (t2 - t1));
  return s * (1 - liso((t - t2) / (t3 - t2)));
}
// (en los hechos a mano: lo que se adelanta cada parte del cuerpo, en segundos —la cadera la primera—)
// (LA FUERZA SALE DE LA CADERA. El autor, 6 dic 2026: «la fuerza del golpeo viene dada por el movimiento de cadera». Medido
// en cada golpe, la cadera y los hombros giraban a la vez —en la derecha, los hombros incluso antes—. Ahora la cadera va 7
// centésimas por delante, los hombros la siguen poco a poco —la espalda de abajo arriba— y el brazo llega el último; también
// en los de vídeo. Antes: { c: 0.035, H: 0.06, S: 0.045, S1: 0.03, S2: 0.015 }, solo en los hechos a mano)
const ADELANTO = { c: 0.035, H: 0.07, S: 0.035, S1: 0.02, S2: 0.008 };
// (EN LOS DE VÍDEO, SIN ADELANTO: la cadera, a su tiempo, el del vídeo. Adelantada —0,07 y luego 0,12 s, cuando del armado al
// contacto hay 0,14—, en el contacto el pelotari ya estaba de cara al frontis, cuadrado: el golpe salía de frente. El autor,
// 6 dic 2026: «el golpeo no es de frente a la pelota, es como de lateral… la fuerza del golpeo viene dada por el movimiento
// de cadera»; y luego: «los golpes de derecha y de izquierda siguen estando mal». En el vídeo de Altuna III, al pegar, la
// cadera todavía va 30° de lado y gira de cara al frontis después, en el seguimiento. Para que la cadera mande, en vez de
// adelantarla se retrasan los hombros —TORSION, en grados, repartida en la espalda de abajo arriba—: bajando el brazo, la
// cintura sigue torcida y los hombros van detrás de la cadera; después del contacto se sueltan y pasan)
const TORSION = { Hit: 25, SaqueG: 25, High: 18 };
// (Y EL GOLPE DE FRENTE A LA PELOTA. El autor: «el golpeo no es de frente a la pelota, es como de lateral». En el contacto la
// mano iba de lado —25° en la derecha, a un metro del cuerpo; 45 a 58° en la sotamano, la volea y el bote pronto; hacia atrás
// en la cortada y el gancho—. Ahora, alrededor del contacto, la mano pasa por delante de la cadera —30 cm a su lado y 30 por
// delante, a la altura que tuviera— y va hacia el frontis, con la velocidad que llevaba: en el pelotari mirando al frontis
// (z), hacia dónde va la mano que pega, de la derecha —la izquierda, en espejo—: la cortada, hacia la pared izquierda; el
// gancho, de la pared hacia el ancho; las de abajo, algo hacia arriba; las de arriba, algo hacia abajo)
const CONTACTO = { lado: 0.30, delante: 0.30, peso: 1, antes: 0.09, despues: 0.11,
  dir: { def: [0, 0.12, 1], Hit: [0, 0.15, 1], SaqueG: [0, 0.2, 1], Low: [0, 0.35, 1], BotePronto: [0, 0.35, 1], DejadaBaja: [0, 0.4, 1], Dejada: [0, 0.25, 1],
    High: [0, -0.2, 1], Volea: [0, -0.1, 1], Besagain: [0, 0.1, 1], Cortada: [0.2, -0.1, 1], Gancho: [0.5, -0.2, 1] },
  sin: new Set(['Volea', 'Gancho']) };   // (la volea y el gancho, 22 dic 2026: sus posturas ya pasan por la pelota lanzadas; aquí la mano frenaba a 4,5 m/s)
// EL BRAZO QUE NO PEGA, PARA EQUILIBRAR (6 dic 2026, el autor: «también hay que tener en cuenta el brazo izquierdo para
// estabilidad si se golpea con el brazo derecho, y al revés lo mismo»). En el armado va delante, casi estirado y abierto
// hacia la pelota; al bajar el brazo que pega tira hacia atrás y abajo, junto a la cadera, y así gira el pecho; en el
// seguimiento se queda abajo y vuelve a la espera. En el pecho en reposo, desde su hombro (medidas del cuerpo de siempre;
// x hacia su lado, y arriba, z delante). En los de vídeo, con algo menos de peso: el suyo ya se mueve; en el saque, nada: con
// la cámara bien puesta, el izquierdo de Altuna ya hace eso, abierto hacia el frontis al armar y abajo al pegar
const LIBRE = { arma: [0.07, -0.10, 0.34], imp: [0.10, -0.35, -0.09], sig: [0.12, -0.29, 0.06] };
function brazoLibre(F, t, D) {
  const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const t3 = Math.max(F.imp + 0.32, D - 0.1);
  const w = (/^(SaqueG|Hit|Gancho)$/.test(F.tipo) ? 0 : F.real ? 0.75 : 1) *   // (en el gancho, el brazo libre de su postura: abierto hacia su lado mientras barre el otro, como en la animación de Unai Laso)
    (t <= F.arma ? liso((t - F.arma * 0.25) / (F.arma * 0.75)) : t <= F.imp + 0.26 ? 1 : 1 - liso((t - F.imp - 0.26) / (t3 - F.imp - 0.26)));
  // (de una postura a otra en arco alrededor del hombro, como la mano que pega: dirección y distancia por separado)
  const arco = (a, b, u) => { const ra = Math.hypot(...a), rb = Math.hypot(...b), r = ra + (rb - ra) * u, d = a.map((x, j) => x / ra * (1 - u) + b[j] / rb * u), l = Math.hypot(...d) || 1; return d.map(x => x / l * r); };
  const v = t <= F.imp ? arco(LIBRE.arma, LIBRE.imp, liso((t - F.arma) / Math.max(0.01, F.imp - F.arma))) : arco(LIBRE.imp, LIBRE.sig, liso((t - F.imp) / 0.26));
  return { w, v, codo: 140 * (t <= F.imp + 0.1 ? 1 : 0.85) };
}
// MÁS MOVIMIENTO, MÁS ARTICULACIÓN (6 dic 2026, el autor: «hay que añadir más movimiento, más dinamismo, más articulación,
// más flexibilidad»). En cada golpe, lo que la cadera y la espalda se apartan de la espera, más grande —el tronco se tuerce
// más al armar y se destuerce más al pegar—; la cadera, algo más baja, con las rodillas más dobladas; y la muñeca que se
// carga atrás en el armado y restalla al pegar. En los sacados de vídeo, menos: ya traen lo suyo
function vivoGolpe(F, t, D) {
  const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, t3 = Math.max(F.imp + 0.3, D - 0.08);
  return t <= F.arma ? liso((t - F.arma * 0.2) / (F.arma * 0.8)) : t <= F.imp + 0.15 ? 1 : 1 - liso((t - F.imp - 0.15) / (t3 - F.imp - 0.15));
}
// (la muñeca, en grados: cargada atrás en el armado, el latigazo justo después del contacto y suelta al acabar)
function munecaGolpe(F, t, D) {
  const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, A = -32, B = 38;
  if (t <= F.arma) return A * liso((t - F.arma * 0.3) / (F.arma * 0.7));
  if (t <= F.imp + 0.04) return A + (B - A) * liso((t - F.arma) / Math.max(0.01, F.imp + 0.04 - F.arma));
  return B * (1 - liso((t - F.imp - 0.04) / Math.max(0.05, D - 0.1 - F.imp - 0.04)));
}
// (el saque salía con el brazo hacia el lado y los dos brazos en cruz —el autor, 6 dic 2026: «el saque no está bien. Es un
// poco curioso»—, y se apañó llevando la mano más atrás y más arriba. No era el brazo: la cámara de Altuna III no estaba
// delante sino en un lado y girando; tools/golpes-reales.mjs ya lo pasa a los ejes del frontón y el brazo va atrás solo)
// (y la postura de armado de cada golpe, para que el juego la mezcle mientras llega la pelota)
// (y, para el saque, el brazo derecho con la pelota en la mano mientras corre, y el gesto de botarla contra el suelo)
// (el puño que lleva la pelota, mirando hacia dentro y no al suelo; el autor, 5 dic 2026: «cuando agarramos la pelota para el
// saque, el puño mira hacia adentro, no hacia abajo». RtN, solo el cuerpo nuevo: el de siempre «ni lo tocamos»)
const LLEVA = { ...REPOSO, Rm: [-0.21, 0.84, 0.2], Rc: [-0.5, -1, -0.3], RtN: 45 };
const BOTA = { ...REPOSO, Rm: [-0.27, 0.6, 0.3], Rc: [-0.4, -1, -0.2] };
// (y yendo al saque, al trote: la pelota delante del pecho, con la derecha debajo y la izquierda acompañándola, como en
// el vídeo de un saque en Sopelana que pasó el autor, 17 de noviembre de 2026)
// (2 dic: el autor ya no la quiere con las dos manos: «simplemente la pelota va en la mano derecha». La derecha, por delante de
// la cadera, con la pelota; la izquierda bracea con la carrera)
const LLEVA_C = { ...REPOSO, Rm: [-0.20, 0.86, 0.22], Rc: [-0.5, -1, -0.3], RtN: 45 };
export const ARMADOS = { Hit: ARMADO, Low: ARMADO_B, High: ARMADO_A, Gancho: ARMADO_A, Volea: ARMADO_V, Lleva: LLEVA, LlevaC: LLEVA_C, Bota: BOTA, Saque: SAQUE_ARMA };
// (los del cuerpo nuevo que son distintos: MOVS_NUEVO)
const ARMADOS_N = { Hit: DER_VIEJA ? ARMA_REAL.Hit : ARMA_D5, Saque: SAQUE_A_MANO ? mec(SAQ_ARMA, 110, 1.1) : ARMA_REAL.SaqueG, Low: DER_VIEJA ? mec(ARMA_B2, 102, 1.25) : BAJO5[2], High: DER_VIEJA ? ARMA_REAL.High : ALTO5[2], Gancho: mec(ARMA_G2, 95, 1.15), Volea: mec(ARMA_V2, 92, 1.15), Besagain: mec(ARMA_BS2, 88, 1.15) };   // (los del 3 dic: ARMA_H…)

function espejo(p) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    const k2 = k[0] === 'L' && k !== 'L' ? 'R' + k.slice(1) : k[0] === 'R' ? 'L' + k.slice(1) : k;
    if (typeof v === 'number') o[k2] = k[1] === 't' ? -v : v;
    else if (GIROS.includes(k) || k === 'Lr' || k === 'Rr' || k === 'LS' || k === 'RS') o[k2] = [v[0], -v[1], -v[2]];
    else o[k2] = [-v[0], v[1], v[2]];
  }
  return o;
}

// ---------- el esqueleto ----------
function montaje(scene) {
  const B = {};
  scene.traverse(o => { if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); for (const [k, v] of Object.entries(HUESOS)) if (v === n) B[k] = o; } });
  if (Object.keys(HUESOS).some(k => !B[k])) return null;
  scene.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(scene.matrixWorld).invert();
  const R = {};
  for (const [k, b] of Object.entries(B)) {
    const m = new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld), pm = new THREE.Matrix4().multiplyMatrices(inv, b.parent.matrixWorld);
    const P = new THREE.Vector3(), W = new THREE.Quaternion(), s = new THREE.Vector3(), PW = new THREE.Quaternion(), ps = new THREE.Vector3();
    m.decompose(P, W, s); pm.decompose(new THREE.Vector3(), PW, ps);
    R[k] = { b, q0: b.quaternion.clone(), p0: b.position.clone(), P, W, PW, ps: ps.x, M: m };
  }
  // (los huesos de giro del antebrazo, si los tiene: tools/blender/huesos-extra.py; van de la mitad del antebrazo a la muñeca)
  for (const [k, n] of [['LFT', 'LeftForeArmTwist'], ['RFT', 'RightForeArmTwist']]) {
    let b = null; scene.traverse(o => { if (!b && o.isBone && o.name.replace(/^mixamorig:?/, '') === n) b = o; });
    if (b && b.parent === B[k[0] + 'F']) { const m = new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld), P = new THREE.Vector3(), W = new THREE.Quaternion(); m.decompose(P, W, new THREE.Vector3()); R[k] = { b, q0: b.quaternion.clone(), p0: b.position.clone(), P, W, M: m }; }
  }
  const len = (a, z) => R[a].P.distanceTo(R[z].P);
  const L = { LA: [len('LA', 'LF'), len('LF', 'LH')], RA: [len('RA', 'RF'), len('RF', 'RH')], LU: [len('LU', 'LL'), len('LL', 'LP')], RU: [len('RU', 'RL'), len('RL', 'RP')] };
  // (las poses se hicieron sobre el pelotari de siempre, con el hombro a 1,04 y el brazo de 0,39; en un esqueleto de otra
  // talla, como los pelotaris nuevos de 1,84, con el hombro a 1,35, las manos se cuentan desde su hombro y a la medida de
  // su brazo, y lo que baja la cadera y se mueven los pies, a la de sus piernas. Si no, la pelota del saque iba en la
  // cadera y los golpes se daban todos bajos)
  const brazo = (L.LA[0] + L.LA[1] + L.RA[0] + L.RA[1]) / 2, pierna = R.H.P.y;
  R[ESC] = { LA: R.LA.P, RA: R.RA.P, kB: brazo / REF.brazo, kP: pierna / REF.cadera };
  // EL CODO, COMO EL DE UNA PERSONA: solo se dobla hacia delante (hacia la cara de la palma con el brazo colgando). Antes
  // ese lado se sacaba de cómo viene doblado el codo en reposo; en algún modelo de Meshy el reposo viene recto o un poco
  // pasado hacia atrás (la pelotari de la melena, 23° hacia atrás en el brazo derecho) y ese brazo se doblaba al revés en
  // todos los golpes. Ahora, si el reposo no se dobla claramente hacia delante, el lado bueno es el de delante del cuerpo
  const anat = {};
  for (const s of ['L', 'R']) {
    const up = R[s + 'F'].P.clone().sub(R[s + 'A'].P).normalize(), lo = R[s + 'H'].P.clone().sub(R[s + 'F'].P).normalize();
    const delante = new THREE.Vector3(0, 0, 1).addScaledVector(up, -up.z).normalize(), loP = lo.clone().addScaledVector(up, -lo.dot(up));
    const a = loP.length() > 0.12 && loP.clone().normalize().dot(delante) > 0.3 ? loP.normalize() : delante;
    // (y la referencia para medir cuánto gira el húmero sobre sí mismo: el brazo abajo, adelante y afuera, con su cara de
    // delante llevada desde el reposo. Medido desde el reposo, con el brazo cruzando al otro lado en el seguimiento de un
    // golpe la medida daba saltos de 180° y el codo volcaba de un fotograma a otro; lo opuesto a esta referencia, el brazo
    // arriba, atrás y hacia el otro lado, es donde un hombro no llega)
    const ref = new THREE.Vector3(s === 'L' ? 0.5 : -0.5, -0.6, 0.6).normalize();
    const aRef = a.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, ref)); aRef.addScaledVector(ref, -aRef.dot(ref)).normalize();
    anat[s] = { upR: up, aR: a, bisR: new THREE.Vector3().crossVectors(up, a).normalize(), ref, aRef };
  }
  return { B, R, L, inv, scene, anat, cab: volumenCabeza(scene, B.Hd, inv), cuerpo: R.LFT ? volumenCuerpo(scene, B, inv) : null };
}

// EL VOLUMEN DE LA CABEZA, CON EL PELO, para que las manos y los brazos no la atraviesen. El autor, 20 de noviembre de 2026:
// «cuando celebren y levanten las manos no se atraviesen la cabeza, como si fueran personajes humanos de verdad». Tienen la
// cabeza grande y el brazo corto: con los puños arriba, las manos y los antebrazos se metían en el pelo, y en el lamento
// (las manos a la cabeza) entraban hasta media cabeza. Se mide una vez por modelo con los vértices de la cabeza y lo que
// cuelga de ella (pelo incluido), ya con la escala de la cabeza (CABEZA de glbChar), en los ejes del hueso de la cabeza:
// desde el centro de esos vértices, hasta dónde llega la cabeza en cada dirección (24 × 48 direcciones, el más lejano de
// cada una), como un mapa del contorno: sigue el pelo rizado, los moños y las coletas, donde una caja o un elipsoide se
// quedaban cortos o se pasaban. Sin malla (las pruebas sin navegador), null y nada cambia
const CAB_EL = 24, CAB_AZ = 48;
function volumenCabeza(scene, head, inv) {
  if (scene.userData._cab !== undefined) return scene.userData._cab;
  let cab = null;
  try {
    const hm = new THREE.Matrix4().multiplyMatrices(inv, head.matrixWorld), hmInv = hm.clone().invert();
    const pts = [], v = new THREE.Vector3(), w4 = new THREE.Vector4(), j4 = new THREE.Vector4();
    scene.traverse(o => {
      if (!o.isSkinnedMesh || !o.skeleton) return;
      const bones = o.skeleton.bones, deCab = bones.map(b => { for (let p = b; p; p = p.parent) if (p === head) return true; return false; });
      if (!deCab.some(Boolean)) return;
      const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; if (!si || !sw) return;
      const mw = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < pos.count; i++) {
        j4.fromBufferAttribute(si, i); w4.fromBufferAttribute(sw, i);
        let wc = 0; for (let c = 0; c < 4; c++) if (deCab[j4.getComponent(c)]) wc += w4.getComponent(c);
        if (wc < 0.6) continue;
        v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(mw).applyMatrix4(hmInv); pts.push(v.x, v.y, v.z);
      }
    });
    const n = pts.length / 3;
    if (n > 50) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], pts[i * 3 + j]); hi[j] = Math.max(hi[j], pts[i * 3 + j]); }
      const c = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), R = new Float32Array(CAB_EL * CAB_AZ);
      for (let i = 0; i < n; i++) {
        const x = pts[i * 3] - c.x, y = pts[i * 3 + 1] - c.y, z = pts[i * 3 + 2] - c.z, d = Math.hypot(x, y, z); if (d < 1e-6) continue;
        const e = Math.min(CAB_EL - 1, Math.floor((Math.asin(Math.max(-1, Math.min(1, y / d))) / Math.PI + 0.5) * CAB_EL)), az = Math.floor(((Math.atan2(z, x) / (2 * Math.PI)) + 1) % 1 * CAB_AZ) % CAB_AZ;
        if (d > R[e * CAB_AZ + az]) R[e * CAB_AZ + az] = d;
      }
      const e3 = new THREE.Vector3(); hm.decompose(new THREE.Vector3(), new THREE.Quaternion(), e3);
      cab = { c, R, esc: (e3.x + e3.y + e3.z) / 3 };
    }
  } catch (e) { cab = null; }
  scene.userData._cab = cab;
  return cab;
}
// EL CUERPO NO SE ATRAVIESA (5 dic 2026; el autor, con fotos de golpes: «posturas que son inhumanas… tanto el ángulo de codo
// como traspasar el cuerpo humano con alguna extremidad. Estas cosas tienen que ser inviables»). Hasta ahora solo la cabeza
// apartaba los brazos; el tronco, la cadera y los muslos, no: la mano se metía en la cadera, el antebrazo cruzaba el pecho y
// una rodilla entraba en la otra. Como la cabeza, medido una vez por modelo en su malla: el tronco en cuatro trozos —pelvis,
// tripa, pecho bajo y pecho—, cada uno un cilindro de sección elíptica en los ejes de su hueso con los vértices que mueve sobre todo ese hueso
// (del 3 al 97 % de su anchura, fondo y alto: sin los picos de la ropa); y cada muslo y cada espinilla, un cilindro con el
// grosor de su malla. Solo el cuerpo nuevo (con hueso de giro en el antebrazo): el de siempre no se toca
const TRONCO = ['H', 'S', 'S1', 'S2'], PIERNAS = ['LU', 'RU', 'LL', 'RL'];
function volumenCuerpo(scene, B, inv) {
  if (scene.userData._cuerpo !== undefined) return scene.userData._cuerpo;
  let out = null;
  try {
    const acc = Object.fromEntries([...TRONCO, ...PIERNAS].map(k => [k, []]));
    const v = new THREE.Vector3(), w4 = new THREE.Vector4(), j4 = new THREE.Vector4();
    scene.traverse(o => {
      if (!o.isSkinnedMesh || !o.skeleton) return;
      const cual = o.skeleton.bones.map(b => { for (const k of [...TRONCO, ...PIERNAS]) if (B[k] === b) return k; return null; });
      const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; if (!si || !sw) return;
      const mw = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < pos.count; i++) {
        j4.fromBufferAttribute(si, i); w4.fromBufferAttribute(sw, i);
        let mj = -1, mw4 = 0; for (let c = 0; c < 4; c++) if (w4.getComponent(c) > mw4) { mw4 = w4.getComponent(c); mj = j4.getComponent(c); }
        const k = cual[mj]; if (!k || mw4 < 0.5) continue;
        v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(mw); acc[k].push(v.clone());
      }
    });
    const pc = (a, f) => { const s2 = a.slice().sort((x, y) => x - y); return s2[Math.min(s2.length - 1, Math.max(0, Math.round(f * (s2.length - 1))))]; };
    const tronco = [];
    for (const k of TRONCO) {
      if (acc[k].length < 40) continue;
      const m = new THREE.Matrix4().multiplyMatrices(inv, B[k].matrixWorld), mi = m.clone().invert(), e3 = new THREE.Vector3(); m.decompose(new THREE.Vector3(), new THREE.Quaternion(), e3);
      const loc = acc[k].map(p => p.clone().applyMatrix4(mi)), c = new THREE.Vector3(), a = new THREE.Vector3();
      for (const j of ['x', 'y', 'z']) { const vs = loc.map(p => p[j]), lo = pc(vs, 0.03), hi = pc(vs, 0.97); c[j] = (lo + hi) / 2; a[j] = Math.max(1e-4, (hi - lo) / 2); }
      tronco.push({ k, c, a, esc: (e3.x + e3.y + e3.z) / 3 });
    }
    const R0 = (k) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(inv, B[k].matrixWorld));
    const radio = {};
    for (const [k, a, z] of [['LU', 'LU', 'LL'], ['RU', 'RU', 'RL'], ['LL', 'LL', 'LP'], ['RL', 'RL', 'RP']]) {
      // (el grosor, de la parte de abajo del muslo y del medio de la espinilla: arriba, el muslo se junta con la nalga y la
      // cadera —eso ya es la pelvis— y medido entero salía tan gordo que apartaba las manos que solo se apoyan en él)
      if (acc[k].length < 40) continue; const A = R0(a), Z = R0(z), seg = new THREE.Line3(A, Z), q = new THREE.Vector3(), [t0, t1] = k[1] === 'U' ? [0.4, 1] : [0.15, 0.85];
      const ds = acc[k].map(p => { const t = seg.closestPointToPointParameter(p, true); if (t < t0 || t > t1) return null; seg.at(t, q); return q.distanceTo(p); }).filter(d => d != null);
      if (ds.length < 20) continue; radio[k] = pc(ds, 0.7);
    }
    if (tronco.length >= 3 && Object.keys(radio).length === 4) out = { tronco, radio };
  } catch (e) { out = null; }
  scene.userData._cuerpo = out; _cuerpo.vol = out && { tronco: out.tronco.map(t => ({ k: t.k, a: t.a.toArray().map(x => +(x * t.esc).toFixed(3)) })), radio: Object.fromEntries(Object.entries(out.radio).map(([k, r]) => [k, +r.toFixed(3)])) };
  return out;
}
// (lo que se ha apartado del cuerpo al hornear, para la prueba: brazos que se metían en el tronco o las piernas, y piernas
// que se metían una en otra)
export const _cuerpo = { brazos: 0, piernas: 0, pies: 0, rodillas: 0, peorBrazo: 1, peorPierna: 0, vol: null, clip: '', porClip: {} };
const _cl = new THREE.Vector3(), _cq = new THREE.Vector3();
// (cuánto se mete un punto en el cuerpo: menos de 1, dentro; y si se mete, el punto de su superficie hacia el que salir. mats:
// las matrices del tronco ya posado; segs: los muslos y las espinillas ya colocados)
function enCuerpo(C, mats, segs, p, margen, sale) {
  let peor = 1;
  for (const t of C.tronco) {
    const mm = mats[t.k]; if (!mm) continue;
    // (cada trozo, un cilindro de sección elíptica a lo largo de su hueso, con su alto algo pasado para que se solapen y no
    // queden huecos entre trozos: un elipsoide se estrechaba arriba y abajo y el brazo se colaba entre la tripa y el pecho)
    _cl.copy(p).applyMatrix4(mm.inv).sub(t.c); const mg = margen / t.esc;
    if (Math.abs(_cl.y) > t.a.y * 1.35 + mg) continue;
    const n = Math.hypot(_cl.x / (t.a.x + mg), _cl.z / (t.a.z + mg));
    if (n < peor) { peor = n; if (sale) { if (n < 1e-4) _cl.set(0, _cl.y, t.a.z + mg); else { _cl.x /= n; _cl.z /= n; } sale.copy(_cl).add(t.c).applyMatrix4(mm.m); } }
  }
  for (const [k, A, Z] of segs) {
    const r = C.radio[k] + margen; new THREE.Line3(A, Z).closestPointToPoint(p, true, _cq); const d = _cq.distanceTo(p), n = d / r;
    if (n < peor) { peor = n; if (sale) { const dir = d < 1e-5 ? new THREE.Vector3(1, 0, 0) : p.clone().sub(_cq).divideScalar(d); sale.copy(_cq).addScaledVector(dir, r); } }
  }
  return peor;
}
// (la distancia más corta entre dos segmentos)
function distSegs(a0, a1, b0, b1) {
  const u = a1.clone().sub(a0), v = b1.clone().sub(b0), w = a0.clone().sub(b0), A = u.dot(u), Bb = u.dot(v), Cc = v.dot(v), D = u.dot(w), E = v.dot(w), den = A * Cc - Bb * Bb;
  let sN, sD = den, tN, tD = den;
  if (den < 1e-9) { sN = 0; sD = 1; tN = E; tD = Cc; } else { sN = Bb * E - Cc * D; tN = A * E - Bb * D; if (sN < 0) { sN = 0; tN = E; tD = Cc; } else if (sN > sD) { sN = sD; tN = E + Bb; tD = Cc; } }
  if (tN < 0) { tN = 0; sN = Math.min(Math.max(-D, 0), A); sD = A; } else if (tN > tD) { tN = tD; sN = Math.min(Math.max(Bb - D, 0), A); sD = A; }
  const sc = Math.abs(sN) < 1e-9 ? 0 : sN / sD, tc = Math.abs(tN) < 1e-9 ? 0 : tN / tD;
  return w.addScaledVector(u, sc).addScaledVector(v, -tc).length();
}
// (hasta dónde llega la cabeza en una dirección: el mapa, entre sus cuatro casillas más cercanas)
function radioCabeza(cab, x, y, z, d) {
  const fe = (Math.asin(Math.max(-1, Math.min(1, y / d))) / Math.PI + 0.5) * CAB_EL - 0.5, fa = ((Math.atan2(z, x) / (2 * Math.PI)) + 1) % 1 * CAB_AZ - 0.5;
  const e0 = Math.max(0, Math.min(CAB_EL - 1, Math.floor(fe))), e1 = Math.min(CAB_EL - 1, e0 + 1), te = Math.max(0, Math.min(1, fe - e0));
  const a0 = ((Math.floor(fa) % CAB_AZ) + CAB_AZ) % CAB_AZ, a1 = (a0 + 1) % CAB_AZ, ta = fa - Math.floor(fa), R = cab.R;
  // (la casilla más grande de las cuatro pesa algo más: entre dos rizos no se cuela la mano)
  const r00 = R[e0 * CAB_AZ + a0], r01 = R[e0 * CAB_AZ + a1], r10 = R[e1 * CAB_AZ + a0], r11 = R[e1 * CAB_AZ + a1];
  const bil = (r00 * (1 - ta) + r01 * ta) * (1 - te) + (r10 * (1 - ta) + r11 * ta) * te;
  return Math.max(bil, 0.85 * Math.max(r00, r01, r10, r11));
}
// (lo que se ha apartado de la cabeza al hornear, para la prueba)
export const _cabeza = { apartados: 0, peor: 1 };
const _hl = new THREE.Vector3();
// cuánto se mete un punto en la cabeza (menos de 1: dentro) y, si se mete, el punto de la superficie hacia el que salir
function enCabeza(cab, hm, hmInv, p, margen, sale) {
  _hl.copy(p).applyMatrix4(hmInv).sub(cab.c);
  const d = _hl.length(); if (d < 1e-6) return 1;
  const r = radioCabeza(cab, _hl.x, _hl.y, _hl.z, d); if (r <= 0) return 1;
  const lim = r + margen / cab.esc, k = d / lim;
  if (k < 1 && sale) sale.copy(_hl).multiplyScalar(lim / d).add(cab.c).applyMatrix4(hm);
  return k;
}

// (el esqueleto sobre el que se hicieron las poses: hombros, brazo entero y altura de la cadera; montaje, valor)
const ESC = Symbol('escala'), REF = { LA: [0.18, 1.044, 0.002], RA: [-0.18, 1.044, 0.002], brazo: 0.388, cadera: 0.728 };
// ---------- curvas entre poses ----------
const CERO = [0, 0, 0];
// (el giro del antebrazo de siempre: en reposo, el modelo tiene las palmas hacia delante; con 45°, hacia los muslos)
export let GIRO_T = 45;
export const _prueba = { set giro(v) { GIRO_T = v; } };
function valor(p, k, R) {
  // (en el cuerpo nuevo, con hueso de giro en el antebrazo, el giro que la postura da para él, si lo da: ESPERA)
  if ((k === 'Lt' || k === 'Rt') && R?.[k[0] + 'FT'] && p[k + 'N'] != null) return p[k + 'N'];
  if (p[k] != null) {
    const e = R[ESC], v = p[k];
    if (!e || (Math.abs(e.kB - 1) < 0.03 && Math.abs(e.kP - 1) < 0.03)) return v;
    if (k === 'Lm' || k === 'Rm') { const h = k === 'Lm' ? e.LA : e.RA, h0 = k === 'Lm' ? REF.LA : REF.RA; return [0, 1, 2].map(j => h.getComponent(j) + (v[j] - h0[j]) * e.kB); }
    if (k === 'c' || k === 'Lp' || k === 'Rp') return v.map(x => x * e.kP);
    return v;
  }
  if (k === 'Lm') return R.LH.P.toArray(); if (k === 'Rm') return R.RH.P.toArray();
  if (k === 'Lc') return [0.3, -0.3, -1]; if (k === 'Rc') return [-0.3, -0.3, -1];
  if (k === 'Lw' || k === 'Rw' || k === 'Le' || k === 'Re') return 0;
  if (k === 'Lt') return GIRO_T; if (k === 'Rt') return -GIRO_T;
  return CERO;
}
// (Le y Re: el codo mínimo, en grados —180, recto—; 0, libre. Solo los golpes del cuerpo nuevo lo ponen: codoGolpe)
const CANALES = ['c', ...GIROS, 'Lm', 'Rm', 'Lc', 'Rc', 'Lw', 'Rw', 'Lt', 'Rt', 'Lp', 'Rp', 'Lr', 'Rr', 'Le', 'Re'];
// (Hermite con tangentes de Catmull-Rom; en los extremos, quieto, o envuelto si es un bucle)
function curva(keys, t, k, R, loop) {
  const n = keys.length, D = keys[n - 1][0];
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1], h = Math.max(1e-6, t1 - t0), u = Math.min(1, Math.max(0, (t - t0) / h));
  const a = valor(p0, k, R), b = valor(p1, k, R);
  const ant = i > 0 ? keys[i - 1] : loop ? [keys[n - 2][0] - D, keys[n - 2][1]] : null, sig = i + 2 < n ? keys[i + 2] : loop ? [D + keys[1][0], keys[1][1]] : null;
  const tang = (prev, next, here) => (x, j) => { if (!prev || !next) return 0; const pv = [].concat(valor(prev[1], k, R))[j], nv = [].concat(valor(next[1], k, R))[j]; return (nv - pv) / (next[0] - prev[0]) * h; };
  const ma = tang(ant, [t1, p1], a), mb = tang([t0, p0], sig, b);
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const A = [].concat(a), Bv = [].concat(b), out = A.map((x, j) => h00 * x + h10 * ma(x, j) + h01 * Bv[j] + h11 * mb(Bv[j], j));
  return typeof a === 'number' ? out[0] : out;
}
// (la mano de una postura a otra en arco alrededor del hombro, como gira un brazo de verdad: la dirección desde el hombro y
// la distancia, cada una con su curva, en vez de la mano en línea recta. Solo los golpes del cuerpo nuevo: hornea)
function curvaArco(keys, t, k, R, loop) {
  const e = R[ESC], h = e ? (k === 'Lm' ? e.LA : e.RA).toArray() : (k === 'Lm' ? REF.LA : REF.RA);
  const polar = (p) => { const v = valor(p, k, R), d = [v[0] - h[0], v[1] - h[1], v[2] - h[2]], r = Math.hypot(d[0], d[1], d[2]) || 1e-6; return [d[0] / r, d[1] / r, d[2] / r, r]; };
  const n = keys.length, D = keys[n - 1][0];
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1], hh = Math.max(1e-6, t1 - t0), u = Math.min(1, Math.max(0, (t - t0) / hh));
  const a = polar(p0), b = polar(p1);
  const ant = i > 0 ? keys[i - 1] : loop ? [keys[n - 2][0] - D, keys[n - 2][1]] : null, sig = i + 2 < n ? keys[i + 2] : loop ? [D + keys[1][0], keys[1][1]] : null;
  const pa = ant && polar(ant[1]), ps = sig && polar(sig[1]);
  const ma = (j) => ant ? (b[j] - pa[j]) / (t1 - ant[0]) * hh : 0, mb = (j) => sig ? (ps[j] - a[j]) / (sig[0] - t0) * hh : 0;
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const o = a.map((x, j) => h00 * x + h10 * ma(j) + h01 * b[j] + h11 * mb(j));
  const ln = Math.hypot(o[0], o[1], o[2]);
  // (solo si las dos direcciones son del todo opuestas no hay arco que seguir: entonces, en línea recta, como antes)
  if (ln < 0.03) return curva(keys, t, k, R, loop);
  return [h[0] + o[0] / ln * o[3], h[1] + o[1] / ln * o[3], h[2] + o[2] / ln * o[3]];
}

// ---------- colocar el esqueleto en una pose ----------
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const giro = (r, out = new THREE.Quaternion()) => out.setFromEuler(_e.set(r[0] * G, r[1] * G, r[2] * G, 'YXZ'));
// (base ortonormal de un hueso: su dirección y su bisagra)
function base(dir, bis, out) {
  const x = dir.clone().normalize(), z = bis.clone().addScaledVector(x, -x.dot(bis)).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  return out.makeBasis(x, y, z);
}
function mundo(R, k, inv) { const m = new THREE.Matrix4().multiplyMatrices(inv, R[k].b.matrixWorld), P = new THREE.Vector3(), W = new THREE.Quaternion(); m.decompose(P, W, _v); return { P, W, m }; }
// LOS LÍMITES DEL BRAZO HUMANO (grados): el húmero gira sobre sí mismo unos 70-80° hacia dentro y 90° hacia fuera (con
// el omóplato, algo más); el codo se dobla de 0 a 150° y nunca hacia atrás; el antebrazo prona y supina desde la palma
// adelante (supinación completa) hasta la palma atrás (unos 150°); la muñeca, ±70°. El autor, 17 de noviembre de 2026:
// «en ningún momento puedes doblar o girar partes del cuerpo que no sean lógicos u orgánicos»
export const ANATOMIA = { humeroDentro: 80, humeroFuera: 95, codoMax: 150, pronaMax: 150, supinaMax: 10, muneca: 70 };
// (LO QUE PUEDE UNA PERSONA, en el cuerpo nuevo. El autor, 6 dic 2026: «asegurarte de que todas las posiciones y movimientos son
// capaces de realizarlas un ser humano… que los ángulos no sean extremados». Medido en cada golpe, fotograma a fotograma, con
// scratchpad medir-angulos.mjs, se salían: el pie de puntillas hasta 73° —una persona, unos 50: entre la espinilla y el pie, de
// 65 a 140—; la cintura, los hombros girados sobre la cadera hasta 78° —la espalda, sumada, 40 sobre la espera—; la cadera
// doblada hasta 143° al agacharse —132: si no, la cadera sube un poco—; y el brazo hacia atrás del cuerpo hasta 73° —62—)
const HUMANO = { tobillo: [65, 140], espalda: 40, cadera: 132, hombroAtras: 62 };
export const _humano = { tobillo: 0, espalda: 0, cadera: 0, hombro: 0 };
// (lo que va girada hacia dentro la mano del cuerpo nuevo en reposo respecto a la del de siempre, que tiene la palma adelante:
// la espera con las palmas mirándose pide 50° en el de siempre y −10° en el nuevo)
const GIRO_N = 60;
// (lo que se ha corregido al hornear, para la prueba: tools/anatomia-pelotaris.mjs)
export const _anatomia = { brazos: 0, corregidos: 0, peor: 0, codo: 0, sinSolucion: 0, restoPeor: 0 };
const _sw = new THREE.Quaternion(), _a0 = new THREE.Vector3(), _aC = new THREE.Vector3(), _upC = new THREE.Vector3(), _u = new THREE.Vector3(), _pr = new THREE.Vector3();
// giro del húmero (positivo, hacia dentro) con el codo hacia u: el de ahora frente al de la referencia llevada por el camino
// más corto a la dirección de ahora (lo que el brazo tendría sin girar sobre sí mismo), en el pecho en reposo
function giroHumero(an, s, n, u, L1, L2, ln, pqInv) {
  const d = Math.min(L1 + L2 - 1e-4, Math.max(Math.abs(L1 - L2) + 1e-4, ln)), a = Math.min(L1, (L1 * L1 - L2 * L2 + d * d) / (2 * d));   // (como dosHuesos)
  _upC.copy(n).multiplyScalar(a).addScaledVector(u, Math.sqrt(Math.max(0, L1 * L1 - a * a))).normalize().applyQuaternion(pqInv);
  _aC.copy(u).negate().applyQuaternion(pqInv); _aC.addScaledVector(_upC, -_aC.dot(_upC)).normalize();
  _a0.copy(an.aRef).applyQuaternion(_sw.setFromUnitVectors(an.ref, _upC)); _a0.addScaledVector(_upC, -_a0.dot(_upC)).normalize();
  const t = Math.atan2(_pr.crossVectors(_a0, _aC).dot(_upC), _a0.dot(_aC)) / G;
  return s === 'L' ? t : -t;
}
// el polo del codo dentro de lo humano: si el de la pose obliga a girar el húmero más de lo que gira, se rota alrededor de
// la línea hombro-mano hasta el más cercano que sí se puede (el codo hacia donde lo pondría una persona)
// (la corrección del fotograma anterior de cada brazo: se sigue por el mismo lado, sin que el codo salte de un lado al
// otro entre dos fotogramas; hornea la pone a cero al empezar cada movimiento)
const _ant = { L: 0, R: 0 };
function poloHumano(an, s, S, T, pole, L1, L2, pqInv) {
  const n = T.clone().sub(S), ln = Math.max(1e-4, n.length()); n.normalize();
  const fuera = (phi) => { const p = pole.clone().applyAxisAngle(n, phi * G); _u.copy(p).addScaledVector(n, -n.dot(p)); if (_u.lengthSq() < 1e-8) return 1e9; _u.normalize();
    const t = giroHumero(an, s, n, _u, L1, L2, ln, pqInv); return Math.max(0, t - ANATOMIA.humeroDentro) + Math.max(0, -ANATOMIA.humeroFuera - t); };
  const v0 = fuera(0); _anatomia.brazos++; _anatomia.peor = Math.max(_anatomia.peor, v0);
  if (v0 === 0) { _ant[s] = 0; return pole; }
  // (de 5 en 5 grados desde el de la pose, primero por el lado del fotograma anterior; en el primero que vale, el borde
  // exacto entre el último que no valía y él: así el codo se mueve seguido, sin saltos)
  const lados = _ant[s] ? [Math.sign(_ant[s]), -Math.sign(_ant[s])] : [1, -1];
  let best = 0, bestV = v0;
  const busca = (lado) => { for (let i = 1; i <= 36; i++) { const phi = lado * i * 5, v = fuera(phi); if (v < bestV) { bestV = v; best = phi; }
    if (v === 0) { let a = phi - lado * 5, b = phi; for (let j = 0; j < 6; j++) { const m = (a + b) / 2; if (fuera(m) === 0) b = m; else a = m; } best = b; bestV = 0; return true; } } return false; };
  if (_ant[s]) { if (!busca(lados[0])) busca(lados[1]); }
  else { // (sin corrección antes: el lado más cercano)
    let bp = null; for (let i = 1; i <= 36 && bp == null; i++) for (const lado of lados) if (fuera(lado * i * 5) === 0) { bp = lado; break; }
    if (bp != null) busca(bp); else { busca(1); busca(-1); } }
  if (bestV > 0) { _anatomia.sinSolucion++; _anatomia.restoPeor = Math.max(_anatomia.restoPeor, bestV); }
  _anatomia.corregidos++; _ant[s] = best;
  return pole.clone().applyAxisAngle(n, best * G);
}
// EL CODO, SEGUIDO (6 dic 2026, de madrugada; el autor: «necesito movimiento más orgánico y fluido»). Medidos los tirones de
// cada golpe —cuánto cambia de un fotograma al siguiente la velocidad de giro de cada hueso—, los peores eran todos del húmero
// girando sobre su propio eje: 91° de un fotograma a otro en la derecha, 96 en el gancho, 164 en el saque, siempre con el codo
// casi estirado. El codo se dobla hacia el polo de la postura, y con el brazo casi recto, cuando el brazo pasa cerca de la
// dirección del polo, el plano en que se dobla queda en el aire y salta de un lado a otro: el antebrazo y la palma volcaban de
// golpe. Una persona gira el húmero seguido. Ahora el plano del codo de cada brazo parte del del fotograma anterior y se mueve
// hacia el que pide la postura como mucho CODO_SEGUIDO grados por fotograma; hornea lo pone a cero al empezar cada movimiento
const CODO_SEGUIDO = 18, _codoAnt = { L: null, R: null };
function codoSeguido(s, S, T, pole) {
  const n = T.clone().sub(S); if (n.lengthSq() < 1e-10) return pole; n.normalize();
  const u = pole.clone().addScaledVector(n, -n.dot(pole)), prev = _codoAnt[s];
  let out = u.lengthSq() > 1e-10 ? u.normalize() : null;
  if (prev) { const up = prev.clone().addScaledVector(n, -n.dot(prev));
    if (up.lengthSq() > 1e-10) { up.normalize();
      if (!out) out = up;
      else { const ang = Math.atan2(_pr.crossVectors(up, out).dot(n), up.dot(out)) / G;
        if (Math.abs(ang) > CODO_SEGUIDO) out = up.applyAxisAngle(n, Math.sign(ang) * CODO_SEGUIDO * G); } } }
  if (!out) return pole;
  _codoAnt[s] = out.clone(); return out;
}
// dos huesos (brazo y antebrazo, muslo y pierna) hasta un sitio, con el codo o la rodilla hacia el polo
function dosHuesos(S, T, pole, L1, L2) {
  const d = T.clone().sub(S), ln = Math.min(L1 + L2 - 1e-4, Math.max(Math.abs(L1 - L2) + 1e-4, d.length())), n = d.normalize();
  const a = (L1 * L1 - L2 * L2 + ln * ln) / (2 * ln), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const u = pole.clone().addScaledVector(n, -n.dot(pole)); if (u.lengthSq() < 1e-8) u.set(0, 0, 1).addScaledVector(n, -n.z); u.normalize();
  const E = S.clone().addScaledVector(n, a).addScaledVector(u, h), Tc = S.clone().addScaledVector(n, ln);
  return { E, T: Tc, up: E.clone().sub(S).normalize(), lo: Tc.clone().sub(E).normalize(), bis: new THREE.Vector3().crossVectors(u, n).normalize() };
}
// (lo humano, medido en los huesos ya posados: la cadera —el muslo doblado sobre el tronco, en el plano de delante atrás: 0, el
// muslo siguiendo el tronco hacia abajo; 90, horizontal hacia delante con el tronco derecho; la pierna que más—; el tobillo de
// cada pie —entre la espinilla y el pie, 90 de pie—; y cada brazo, lo que va por detrás del plano del cuerpo)
function medidaHumana(M) {
  const { R, scene } = M; scene.updateMatrixWorld(true);
  const w = (k) => R[k].b.getWorldPosition(new THREE.Vector3()), ang = (a, c, d) => Math.acos(Math.max(-1, Math.min(1, a.clone().sub(c).normalize().dot(d.clone().sub(c).normalize())))) / G;
  const H = w('H'), up = w('S2').sub(H).normalize(), fp = w('LU').sub(w('RU')).cross(w('S').sub(H)).normalize();
  const fc = w('LA').sub(w('RA')).cross(w('N').sub(H)).normalize();
  const r = { cadera: 0, tobillo: {}, hombro: {} };
  for (const s of ['L', 'R']) {
    const th = w(s + 'L').sub(w(s + 'U')).normalize(); r.cadera = Math.max(r.cadera, Math.atan2(th.dot(fp), -th.dot(up)) / G);
    r.tobillo[s] = R[s + 'T'] ? ang(w(s + 'L'), w(s + 'P'), w(s + 'T')) : 90;
    const br = w(s + 'F').sub(w(s + 'A')).normalize(); r.hombro[s] = Math.max(0, Math.asin(Math.max(-1, Math.min(1, -br.dot(fc)))) / G);
  }
  return r;
}
// (la mano en el contacto, de frente: se posan las imágenes de alrededor del contacto, se mira dónde va la mano y a qué
// velocidad, y se le pone a cada una un canal K —el sitio en el cuerpo y su peso, en campana alrededor del contacto—: la
// mano camino del frontis por un punto delante de la cadera, a la altura y con la velocidad que llevaba)
function golpeContacto(M, F, poses, times) {
  if (CONTACTO.sin.has(F.tipo)) return;
  const { R, inv } = M, s = F.mano, sg = s === 'L' ? -1 : 1, kB = R[ESC]?.kB || 1, n = poses.length;
  const dentro = []; for (let i = 0; i < n; i++) if (times[i] >= F.imp - 0.25 && times[i] <= F.imp + 0.25) dentro.push(i);
  if (dentro.length < 3) return;
  const mano = {}, cad = {}; for (const i of dentro) { posa(M, poses[i]); M.scene.updateMatrixWorld(true); mano[i] = mundo(R, s + 'H', inv).P; cad[i] = mundo(R, 'H', inv).P; }
  // (en el contacto: dónde está la mano, la cadera, y a qué velocidad va la mano)
  let a = dentro[0], b = dentro[dentro.length - 1]; for (const i of dentro) { if (times[i] <= F.imp) a = i; if (times[i] >= F.imp && b === dentro[dentro.length - 1]) b = i; }
  if (b === a) b = Math.min(dentro[dentro.length - 1], a + 1);
  const u = times[b] > times[a] ? (F.imp - times[a]) / (times[b] - times[a]) : 0, M0 = mano[a].clone().lerp(mano[b], u), C0 = cad[a].clone().lerp(cad[b], u);
  // (la velocidad del tramo recto, como mucho 4,5 m/s: más deprisa, la mano se quedaba sin brazo antes de llegar adonde iba y
  // daba la vuelta alrededor del hombro, de lado)
  const ia = Math.max(dentro[0], a - 1), ib = Math.min(dentro[dentro.length - 1], b + 1), vel = Math.min(4.5 * (R[ESC]?.kB || 1), mano[ib].distanceTo(mano[ia]) / Math.max(1e-3, times[ib] - times[ia]));
  const d0 = CONTACTO.dir[F.tipo] || CONTACTO.dir.def, dir = new THREE.Vector3(d0[0] * (s === 'L' ? -1 : 1), d0[1], d0[2]).normalize();
  const P = new THREE.Vector3(C0.x - sg * CONTACTO.lado * kB, M0.y, C0.z + CONTACTO.delante * kB);
  for (const i of dentro) {
    const dt = times[i] - F.imp, w = CONTACTO.peso * Math.exp(-((dt / (dt < 0 ? CONTACTO.antes : CONTACTO.despues)) ** 2));
    if (w < 0.01) continue;
    const obj = P.clone().addScaledVector(dir, vel * dt);
    poses[i][s + 'K'] = [obj.x, obj.y, obj.z, w];
  }
}
function posa(M, pose) {
  const { R, L, inv, scene } = M;
  for (const r of Object.values(R)) { r.b.quaternion.copy(r.q0); r.b.position.copy(r.p0); }
  // cadera: sitio y giro; espalda, cuello, cabeza y hombros: giro respecto al padre en reposo
  const c = pose.c; R.H.b.position.copy(R.H.p0).add(_v.set(c[0], c[1], c[2]).applyQuaternion(_q.copy(R.H.PW).invert()).divideScalar(R.H.ps || 1));
  for (const k of GIROS) { const r = R[k]; r.b.quaternion.copy(_q.copy(r.PW).invert().multiply(giro(pose[k], _q2)).multiply(r.PW).multiply(r.q0)); }
  scene.updateMatrixWorld(true);
  // piernas: el tobillo donde dice la pose, la rodilla hacia delante (entre la cadera y la punta del pie). Antes que los
  // brazos: estos se apartan de los muslos
  const cad = mundo(R, 'H', inv), giroH = cad.W.clone().multiply(_q.copy(R.H.W).invert()), fwdH = new THREE.Vector3(0, 0, 1).applyQuaternion(giroH); fwdH.y = 0;
  const pie = {}, lado = new THREE.Vector3(1, 0, 0).applyQuaternion(giroH); lado.y = 0; lado.normalize();
  const fh = Math.atan2(fwdH.x, fwdH.z) / G;
  for (const s of ['L', 'R']) {
    const P = R[s + 'P'], [L1, L2] = L[s + 'U'];
    // (y la punta del pie, dentro de lo que gira la cadera: respecto a donde mira la pelvis, hasta 30° hacia dentro y 60° hacia
    // fuera. Del vídeo de la izquierda de Tabar salía el pie derecho mirando 90° a la izquierda, y la rodilla, que lo sigue,
    // cruzaba por delante de la otra pierna; cuerpo nuevo)
    let rp = pose[s + 'r'];
    // (7 dic, noche, el autor: «ten mucho cuidado con la posición de las piernas»: en los calcados, con 60° hacia fuera, la rodilla,
    // que sigue a la punta, se abría hasta 20 cm de la línea de la pierna al recuperar; en ellos, 15° hacia dentro y 35° hacia fuera.
    // Los hechos a mano, como estaban: con el tope nuevo el gancho ya no bajaba a la rodilla —«Antes estaba bien»—)
    if (M.cuerpo) { const rel = ((rp[1] - fh + 540) % 360) - 180, [lo, hi] = _calcoPosa ? (s === 'L' ? [-15, 35] : [-35, 15]) : (s === 'L' ? [-30, 60] : [-60, 30]), rc = Math.max(lo, Math.min(hi, rel));
      if (rc !== rel) { rp = [rp[0], fh + rc, rp[2]]; _cuerpo.pies++; } }
    const Hp = mundo(R, s + 'U', inv).P, T = P.P.clone().add(new THREE.Vector3(...pose[s + 'p']));
    // (la rodilla, hacia la punta del pie: es una bisagra y la espinilla gira poco sobre sí misma. Antes iba entre la punta del
    // pie y hacia donde mira la cadera, y con la cadera muy girada —el armado de la izquierda— la rodilla se iba hasta 28 cm
    // hacia dentro, en X; el autor, 5 dic 2026: «posturas que son inhumanas». En el cuerpo nuevo, casi solo la punta del pie)
    const yawPie = giro([0, rp[1], 0]), punta = new THREE.Vector3(0, 0, 1).applyQuaternion(yawPie);
    const pole = M.cuerpo ? punta.clone().addScaledVector(fwdH.clone().normalize(), 0.25).add(new THREE.Vector3(s === 'L' ? 0.06 : -0.06, 0, 0))
      : fwdH.clone().normalize().add(punta).add(new THREE.Vector3(s === 'L' ? 0.12 : -0.12, 0, 0));
    pie[s] = { Hp, T, pole, L1, L2, rp, yawPie, k: dosHuesos(Hp, T, pole, L1, L2) };
  }
  // (la rodilla no pasa al otro lado del cuerpo: medido en la pelvis, la derecha se queda a su derecha y la izquierda a su
  // izquierda; si cruza, la rodilla se abre hacia su lado —el polo, hacia fuera— hasta quedar en su mitad)
  if (M.cuerpo) for (const s of ['L', 'R']) {
    const f = pie[s], sg = s === 'L' ? 1 : -1;
    for (let it = 0; it < 8 && (f.k.E.clone().sub(cad.P).dot(lado)) * sg < 0.03; it++) {
      if (it === 0) _cuerpo.rodillas++;
      f.pole = f.pole.clone().addScaledVector(lado, sg * 0.5); f.k = dosHuesos(f.Hp, f.T, f.pole, f.L1, f.L2);
    }
  }
  // (y una pierna no se mete en la otra: si el muslo o la espinilla de una entra en los de la otra —con el grosor de su malla—,
  // los dos pies se separan lo justo, hacia los lados de la cadera, y se vuelven a colocar)
  const C = M.cuerpo;
  if (C) for (let it = 0; it < 4; it++) {
    const a = pie.L, b = pie.R, r = C.radio;
    let def = 0;
    for (const [p0, p1, q0, q1, rr] of [[a.Hp, a.k.E, b.Hp, b.k.E, r.LU + r.RU], [a.k.E, a.k.T, b.k.E, b.k.T, r.LL + r.RL], [a.Hp, a.k.E, b.k.E, b.k.T, r.LU + r.RL], [a.k.E, a.k.T, b.Hp, b.k.E, r.LL + r.RU]])
      def = Math.max(def, rr - distSegs(p0, p1, q0, q1));
    if (def <= 0.002) break;
    if (it === 0) { _cuerpo.piernas++; _cuerpo.peorPierna = Math.max(_cuerpo.peorPierna, def); }
    a.T.addScaledVector(lado, def / 2 + 0.005); b.T.addScaledVector(lado, -(def / 2 + 0.005));
    a.k = dosHuesos(a.Hp, a.T, a.pole, a.L1, a.L2); b.k = dosHuesos(b.Hp, b.T, b.pole, b.L1, b.L2);
  }
  for (const s of ['L', 'R']) {
    const U = R[s + 'U'], Lg = R[s + 'L'], P = R[s + 'P'], To = R[s + 'T'], { k, yawPie } = pie[s];
    const { rp } = pie[s];   // (el tobillo dentro de lo humano lo corrige hornea midiendo en los huesos ya posados: medidaHumana)
    const upR = Lg.P.clone().sub(U.P).normalize(), loR = P.P.clone().sub(Lg.P).normalize(), nR = P.P.clone().sub(U.P).normalize();
    const bisR = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), nR).normalize();
    const Ru = base(k.up, k.bis, new THREE.Matrix4()).multiply(base(upR, bisR, _m).transpose()), Rl = base(k.lo, k.bis, new THREE.Matrix4()).multiply(base(loR, bisR, _m).transpose());
    const Wu = new THREE.Quaternion().setFromRotationMatrix(Ru).multiply(U.W), Wl = new THREE.Quaternion().setFromRotationMatrix(Rl).multiply(Lg.W);
    const Wf = giro(rp).multiply(P.W), Wt = yawPie.clone().multiply(To.W);
    U.b.quaternion.copy(_q.copy(cad.W).invert().multiply(Wu)); Lg.b.quaternion.copy(_q.copy(Wu).invert().multiply(Wl));
    P.b.quaternion.copy(_q.copy(Wl).invert().multiply(Wf)); To.b.quaternion.copy(_q.copy(Wf).invert().multiply(Wt));
  }
  // (lo que los brazos no pueden atravesar: el tronco ya posado y los muslos y las espinillas ya colocados)
  const mats = C ? Object.fromEntries(TRONCO.map(k => { const m = mundo(R, k, inv).m; return [k, { m, inv: m.clone().invert() }]; })) : null;
  const segs = C ? [['LU', pie.L.Hp, pie.L.k.E], ['LL', pie.L.k.E, pie.L.k.T], ['RU', pie.R.Hp, pie.R.k.E], ['RL', pie.R.k.E, pie.R.k.T]] : null;
  // brazos: la mano, contada en el pecho en reposo, pasa al pecho de ahora
  const pecho = mundo(R, 'S2', inv).m.multiply(_m.copy(R.S2.M).invert());
  const pq = new THREE.Quaternion().setFromRotationMatrix(_m2.extractRotation(pecho));
  const pqInv = pq.clone().invert();
  const cabM = M.cab ? mundo(R, 'Hd', inv).m : null, cabInv = cabM ? cabM.clone().invert() : null;
  for (const s of ['L', 'R']) {
    const A = R[s + 'A'], F = R[s + 'F'], Hh = R[s + 'H'], [L1, L2] = L[s + 'A'], an = M.anat[s];
    const Sh = mundo(R, s + 'A', inv).P, T = new THREE.Vector3(...pose[s + 'm']).applyMatrix4(pecho);
    // (LOS DOS BRAZOS, EL MISMO GESTO. 24 dic 2026, midiendo golpe por golpe: el brazo izquierdo de este cuerpo mide 1,3 cm menos que el derecho —45,9 y
    // 47,2 cm de hombro a muñeca—, y las posturas, hechas para el derecho y pasadas en espejo, le pedían la mano igual de lejos: el izquierdo tenía que
    // estirarse del todo. En la izquierda, la sotamano y las dejadas de izquierda pegaba con el codo bloqueado, a 176°, y con la derecha a 158°. El sitio de
    // la mano se cuenta ahora en brazos: el más corto la lleva esa parte más cerca del hombro, y el codo dobla lo mismo en los dos. SIN=__brazosDesiguales)
    if (!globalThis.__brazosDesiguales) { const mayor = Math.max(L.LA[0] + L.LA[1], L.RA[0] + L.RA[1]), kS = (L1 + L2) / mayor; if (kS < 0.999) T.sub(Sh).multiplyScalar(kS).add(Sh); }
    // (en el contacto, la mano hacia donde la pone golpeContacto: delante de la cadera, camino del frontis)
    const K = pose[s + 'K']; if (K && K[3] > 0) T.lerp(_v.set(K[0], K[1], K[2]), K[3]);
    // (el codo no se cierra más de 150°: si la mano pide estar más cerca del hombro, se queda a esa distancia)
    // (y en el cuerpo nuevo, 140°: con su brazo musculado, más cerrado el antebrazo se metía en el bíceps; el autor, 5 dic 2026)
    const codoMax = M.cuerpo ? Math.min(ANATOMIA.codoMax, 140) : ANATOMIA.codoMax;
    const dMin = Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos((180 - codoMax) * G)), dST = T.distanceTo(Sh);
    if (dST < dMin) { T.sub(Sh).multiplyScalar(dMin / Math.max(1e-5, dST)).add(Sh); _anatomia.codo++; }
    // (y en los golpes del cuerpo nuevo, el codo mínimo del momento —Le, Re; codoGolpe—: la mano, más lejos del hombro en la
    // misma dirección, hasta que el codo abre ese ángulo. Así el brazo hace el arco estirado y no va en V)
    const eMin = pose[s + 'e'] || 0;
    if (eMin > 0) { const dE = Math.min(L1 + L2 - 1e-3, Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(Math.min(179, eMin) * G))), d2 = T.distanceTo(Sh);
      if (d2 < dE) T.sub(Sh).multiplyScalar(dE / Math.max(1e-5, d2)).add(Sh); }
    // (y el brazo, como mucho HUMANO.hombroAtras por detrás del plano del cuerpo: si la mano pide ir más atrás, se abre hacia su
    // lado, a la misma distancia del hombro)
    if (M.cuerpo) { const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(pq), d = T.clone().sub(Sh), Ld = d.length(), fc = d.dot(fw), sa = Math.sin(HUMANO.hombroAtras * G);
      if (fc < -sa * Ld) { const r = d.clone().addScaledVector(fw, -fc), rl = r.length(); if (rl > 1e-5) { T.copy(Sh).add(r.multiplyScalar(Ld * Math.cos(HUMANO.hombroAtras * G) / rl)).addScaledVector(fw, -Ld * sa); _humano.hombro++; } } }
    // (en los calcados, el codo donde lo tiene el del vídeo: la regla del codo humano lo bajaba en el armado de la izquierda, con el
    // brazo en L por encima del hombro, y el brazo y el antebrazo salían 25-50° torcidos aunque la mano estuviera en su sitio)
    const poloV = new THREE.Vector3(...pose[s + 'c']).applyQuaternion(pq), pole0 = _calcoPosa ? poloV : poloHumano(an, s, Sh, T, poloV, L1, L2, pqInv), pole = M.cuerpo && !_calcoPosa ? codoSeguido(s, Sh, T, pole0) : pole0;   // (el de siempre, como estaba)
    let k = dosHuesos(Sh, T, pole, L1, L2);
    // (sin meterse en la cabeza: el codo, el antebrazo, la muñeca y la mano, con su grosor, fuera de su volumen; si algo
    // entra, la mano sale hacia la superficie más cercana y el brazo se vuelve a colocar, hasta que nada entre)
    // (y en el cuerpo nuevo, tampoco en el tronco, la cadera, los muslos ni las espinillas: volumenCuerpo. El brazo, desde el
    // codo: el hombro y el húmero arrancan pegados al tronco)
    if (cabM || C) for (let it = 0; it < 12; it++) {
      const kB = M.R[ESC]?.kB || 1, mano = k.T.clone().addScaledVector(k.lo, 0.05 * kB), dedos = k.T.clone().addScaledVector(k.lo, 0.1 * kB);
      const pts = [[Sh.clone().lerp(k.E, 0.7), 0.045, false], [k.E, 0.045, true], [k.E.clone().lerp(k.T, 0.5), 0.04, true], [k.T, 0.04, true], [mano, 0.04, true], [dedos, 0.03, true]];
      let peor = 1, dl = null, deCuerpo = false;
      for (const [q, mg, cu] of pts) {
        const sale = new THREE.Vector3();
        if (cabM) { const kk = enCabeza(M.cab, cabM, cabInv, q, mg, sale); if (kk < peor) { peor = kk; dl = sale.clone().sub(q); deCuerpo = false; } }
        if (C && cu) { const kk = enCuerpo(C, mats, segs, q, mg * 0.5 * kB, sale); if (kk < peor) { peor = kk; dl = sale.clone().sub(q); deCuerpo = true; } }
      }
      if (!dl) break;
      if (it === 0) { if (deCuerpo) { _cuerpo.brazos++; _cuerpo.peorBrazo = Math.min(_cuerpo.peorBrazo, peor); const pc = _cuerpo.porClip[_cuerpo.clip] ||= { n: 0, peor: 1 }; pc.n++; pc.peor = Math.min(pc.peor, +peor.toFixed(2)); } else { _cabeza.apartados++; _cabeza.peor = Math.min(_cabeza.peor, peor); } }
      T.add(dl.multiplyScalar(1.15));
      // (sin perder el codo mínimo del golpe al apartarse: si la mano se ha ido hacia el hombro, otra vez a su distancia)
      if (eMin > 0) { const dE = Math.min(L1 + L2 - 1e-3, Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(Math.min(179, eMin) * G))), d2 = T.distanceTo(Sh);
        if (d2 < dE) T.sub(Sh).multiplyScalar(dE / Math.max(1e-5, d2)).add(Sh); }
      k = dosHuesos(Sh, T, pole, L1, L2);
    }
    const upR = F.P.clone().sub(A.P).normalize(), loR = Hh.P.clone().sub(F.P).normalize();
    // (el lado hacia el que se dobla, el anatómico: montaje)
    const bisR = an.bisR.clone();
    const Ru = base(k.up, k.bis, new THREE.Matrix4()).multiply(base(upR, bisR, _m).transpose()), Rf = base(k.lo, k.bis, new THREE.Matrix4()).multiply(base(loR, bisR, _m).transpose());
    const Wu = new THREE.Quaternion().setFromRotationMatrix(Ru).multiply(A.W), Wf = new THREE.Quaternion().setFromRotationMatrix(Rf).multiply(F.W);
    const w = Math.max(-ANATOMIA.muneca, Math.min(ANATOMIA.muneca, pose[s + 'w'] || 0));
    const Wh = new THREE.Quaternion().setFromAxisAngle(k.bis, w * G).multiply(_q.setFromRotationMatrix(Rf)).multiply(Hh.W);
    // (el antebrazo gira sobre sí mismo como el de una persona: la pronación y la supinación las hace el radio rodando sobre
    // el cúbito, desde la muñeca; el codo no gira. Con hueso de giro, el antebrazo solo se dobla, el hueso de giro lleva
    // la mitad del giro y la mano el giro entero; sin él, como antes, el antebrazo entero. Y dentro de su recorrido:
    // de la palma adelante, 10° más como mucho, a la palma atrás, 150°)
    // (contado desde la palma adelante con el brazo caído: en el cuerpo nuevo, con hueso de giro, la mano en reposo ya va
    // girada GIRO_N grados hacia dentro, y su recorrido se corre otro tanto. Sin eso, el tope cortaba la supinación a los
    // 10° de su reposo y la palma no llegaba a mirar al cuerpo en el gancho)
    const off = R[s + 'FT'] ? GIRO_N : 0;
    const t0 = pose[s + 't'] || 0, prona = s === 'L' ? t0 : -t0, pr = Math.max(-ANATOMIA.supinaMax - off, Math.min(ANATOMIA.pronaMax - off, prona)), t = s === 'L' ? pr : -pr;
    const tw = new THREE.Quaternion().setFromAxisAngle(k.lo, t * G); Wh.premultiply(tw);
    const FT = R[s + 'FT']; if (!FT) Wf.premultiply(tw);
    const Wp = mundo(R, s + 'S', inv).W;
    A.b.quaternion.copy(_q.copy(Wp).invert().multiply(Wu)); F.b.quaternion.copy(_q.copy(Wu).invert().multiply(Wf)); Hh.b.quaternion.copy(_q.copy(Wf).invert().multiply(Wh));
    if (FT) FT.b.quaternion.copy(FT.q0).multiply(_q.setFromAxisAngle(_v.set(0, 1, 0), t * G * 0.5));
  }
}

function arcoPie(keys, t, R) {
  let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1]; if (!(t1 > t0)) return null;
  let mejor = null;
  for (const k of ['Lp', 'Rp']) {
    const a = valor(p0, k, R), b = valor(p1, k, R), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (d >= 0.04 && a[1] < 0.02 && b[1] < 0.02 && (!mejor || d > mejor.d)) mejor = { k, d };
  }
  if (!mejor) return null;
  const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  return { k: mejor.k, h: Math.min(0.07, mejor.d * 0.35) * Math.sin(Math.PI * u) };
}
// LOS PIES EN LOS GOLPES (6 dic 2026, el autor: «ten mucho cuidado también el movimiento del tobillo y del pie, que estoy
// viendo que hay un montón de errores»). Medido fotograma a fotograma en la derecha sacada de vídeo: el pie que cambia de
// sitio resbalaba por el suelo hasta 19 cm de una imagen a otra; el de delante, al pegar, se ponía casi vertical sobre la
// punta; y de la espera al golpe, el de atrás se arrastraba hasta su sitio. Aquí, con todas las posturas del golpe hechas:
//  · cada vez que un pie se mueve por el suelo, da un paso: se levanta en arco, arranca y llega frenando;
//  · en el suelo, plano; si el tobillo sube un poco, es el talón el que se levanta, pivotando sobre la punta, que ni se
//    hunde ni flota; solo en el aire, la inclinación que traiga;
//  · el tobillo dentro de lo humano: el pie, de 15° con la punta arriba a 40° con la punta abajo.
function piesGolpe(P, kP) {
  const n = P.length, LARGO = 0.14 * kP, VMIN = 0.006 * kP, liso = (x) => x * x * (3 - 2 * x);
  for (const s of ['L', 'R']) {
    const kp = s + 'p', kr = s + 'r', paso = new Array(n).fill(null);
    // (la punta, dentro de lo que gira la cadera —como posa, de 30° hacia dentro a 60° hacia fuera—, pero aquí, antes del
    // pivote: si la cadera gira mucho, el pie la sigue girando sobre la punta y no sobre el tobillo)
    const [lo, hi] = s === 'L' ? [-30, 60] : [-60, 30];
    for (const q of P) { const fh = q.H[1], rel = ((q[kr][1] - fh + 540) % 360) - 180, rc = Math.max(lo, Math.min(hi, rel)); if (rc !== rel) q[kr] = [q[kr][0], fh + rc, q[kr][2]]; }
    // (el pie apoyado que gira sobre sí mismo lo hace sobre la punta, como una persona —antes giraba sobre el tobillo y la
    // punta barría el suelo de lado hasta 10 cm de una imagen a otra—: mientras está apoyado, la punta se queda donde
    // estaba al apoyarse y el tobillo gira a su alrededor, con el talón algo levantado; al despegar, vuelve a lo suyo)
    // (apoyado: con la punta en el suelo, también con el talón algo levantado —lo que sube el tobillo pivotando sobre ella—)
    const BAJO = 0.11 * kP, apoya = P.map(q => q[kp][1] < BAJO), off = P.map(() => [0, 0]), giraP = new Array(n).fill(0);
    for (let i = 0; i < n;) {
      if (!apoya[i]) { i++; continue; }
      let j = i; while (j + 1 < n && apoya[j + 1]) j++;
      const y0 = P[i][kr][1] * G;
      // (lo que hay del tobillo a la punta en el suelo: menos con el talón levantado)
      const lh = (q) => LARGO * Math.cos(Math.asin(Math.min(1, Math.max(0, q[kp][1]) / LARGO))), l0 = lh(P[i]);
      for (let m = i; m <= j; m++) { const y = P[m][kr][1] * G, l = lh(P[m]); off[m] = [l0 * Math.sin(y0) - l * Math.sin(y), l0 * Math.cos(y0) - l * Math.cos(y)];
        if (m > i) giraP[m] = Math.min(1, Math.abs(P[m][kr][1] - P[m - 1][kr][1]) / 6); }
      // (y en el aire hasta el siguiente apoyo, lo que se había corrido se deshace poco a poco)
      let k = j + 1; while (k < n && !apoya[k]) k++;
      for (let m = j + 1; m < k; m++) { const u = (m - j) / (k - j); off[m] = off[j].map(x => x * (1 - u)); }
      i = k;
    }
    for (let m = 0; m < n; m++) P[m][kp] = [P[m][kp][0] + off[m][0], P[m][kp][1], P[m][kp][2] + off[m][1]];
    // (lo que avanza el pie de una imagen a la siguiente, solo a ras de suelo: lo que hace en el aire, como venga)
    const v = P.map((q, i) => i && q[kp][1] < BAJO && P[i - 1][kp][1] < BAJO ? Math.hypot(q[kp][0] - P[i - 1][kp][0], q[kp][2] - P[i - 1][kp][2]) : 0);
    // (cada tramo de movimiento seguido, cortado donde el pie cambia de sentido —ida y vuelta son dos pasos—; los muy rápidos,
    // de menos de cinco imágenes, empiezan antes y acaban después, con lo que el pie estaba quieto: despega y aterriza)
    const dv = P.map((q, i) => i ? [q[kp][0] - P[i - 1][kp][0], q[kp][2] - P[i - 1][kp][2]] : [0, 0]), tramos = [];
    for (let i = 1; i < n;) {
      if (v[i] < VMIN) { i++; continue; }
      let j = i; while (j + 1 < n && v[j + 1] >= VMIN && dv[j + 1][0] * dv[j][0] + dv[j + 1][1] * dv[j][1] > 0) j++;
      tramos.push([i - 1, j]); i = j + 1;
    }
    for (let t = 0; t < tramos.length; t++) {
      let [a, b] = tramos[t]; const antes = t ? tramos[t - 1][1] : 0, despues = t + 1 < tramos.length ? tramos[t + 1][0] : n - 1;
      for (let k = 0; b - a < 5 && k < 4; k++) { if (a > antes) a--; if (b - a < 5 && b < despues) b++; }
      const A = P[a][kp].slice(), B = P[b][kp].slice(), ra = P[a][kr][1], rb = P[b][kr][1], d = Math.hypot(B[0] - A[0], B[2] - A[2]);
      if (d > 0.035 * kP && b - a >= 2) {
        const h = Math.min(0.09 * kP, Math.max(0.025 * kP, d * 0.3));
        for (let m = a + 1; m < b; m++) { const u = (m - a) / (b - a), e = liso(u);
          P[m][kp] = [A[0] + (B[0] - A[0]) * e, Math.max(P[m][kp][1], A[1] + (B[1] - A[1]) * u + h * Math.sin(Math.PI * u)), A[2] + (B[2] - A[2]) * e];
          P[m][kr] = [P[m][kr][0], ra + (rb - ra) * e, P[m][kr][2]]; paso[m] = u; }
      }
    }
    for (let m = 0; m < n; m++) {
      const q = P[m], hg = Math.max(0, q[kp][1]), u = paso[m];
      // (dando el paso: la punta algo abajo al despegar y llano al llegar; en el suelo, el talón lo que suba el tobillo)
      const pitch = u != null ? 16 * Math.sin(Math.PI * Math.min(1, u * 1.3)) : hg < 0.11 * kP ? Math.asin(Math.min(1, hg / LARGO)) / G : q[kr][0];
      q[kr] = [Math.max(-15, Math.min(40, pitch + 9 * giraP[m])), q[kr][1], q[kr][2]];
    }
  }
}
// LOS TIRONES, ALISADOS (6 dic 2026, de madrugada; el autor: «necesito movimiento más orgánico y fluido»). Con todo posado, en
// cada hueso de los golpes, donde la velocidad de giro cambia de golpe de un fotograma al siguiente —más de TIRON grados por
// fotograma— ese fotograma se acerca a la media de sus vecinos, y otra vez, hasta que no quede ninguno o en 16 pasadas: un
// arranque o un frenazo seco se reparte en los de alrededor, como lo haría un cuerpo con peso. El primero y el último no se
// tocan (empalman con la espera); donde no hay tirón, nada cambia
const TIRON = 30, _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _qm = new THREE.Quaternion();
function velGiro(a, b, out) { _qd.copy(a).invert().multiply(b); if (_qd.w < 0) _qd.set(-_qd.x, -_qd.y, -_qd.z, -_qd.w);
  const sn = Math.sqrt(Math.max(0, 1 - _qd.w * _qd.w)), ang = 2 * Math.acos(Math.min(1, _qd.w)) / G;
  return sn < 1e-6 ? out.set(0, 0, 0) : out.set(_qd.x / sn * ang, _qd.y / sn * ang, _qd.z / sn * ang); }
const _w0 = new THREE.Vector3(), _w1 = new THREE.Vector3();
function alisaTirones(A, n) {
  for (let pasada = 0; pasada < 16; pasada++) { let hay = false;
    for (let i = 1; i + 1 < n; i++) {
      _qa.fromArray(A, i * 4 - 4); _qb.fromArray(A, i * 4); _qc.fromArray(A, i * 4 + 4);
      // (vista desde el hueso: el giro de cada fotograma al siguiente, y lo que cambia)
      velGiro(_qa, _qb, _w0); velGiro(_qb, _qc, _w1);
      if (_w1.sub(_w0).length() <= TIRON) continue;
      hay = true; _qm.copy(_qa).slerp(_qc, 0.5); _qb.slerp(_qm, 0.6);
      if (_qb.x * A[i * 4] + _qb.y * A[i * 4 + 1] + _qb.z * A[i * 4 + 2] + _qb.w * A[i * 4 + 3] < 0) _qb.set(-_qb.x, -_qb.y, -_qb.z, -_qb.w);
      A.set([_qb.x, _qb.y, _qb.z, _qb.w], i * 4);
    }
    if (!hay) break; }
}
/** Lo mismo en un movimiento ya hecho, al final de todo (glbChar.js, después de la palma, la mecánica, el suelo y el tobillo,
 *  que también pueden dejar algún tirón): todos sus huesos, con sus fotogramas tal cual */
export function alisaClip(clip) { for (const t of clip.tracks) if (t.name.endsWith('.quaternion') && t.values.length >= 12) alisaTirones(t.values, t.values.length / 4); return clip; }
let _calcoPosa = false;
function hornea(M, nombre, keys, loop, id = nombre) {
  _cuerpo.clip = nombre;
  // (los golpes del cuerpo nuevo: la mano en arco, el codo según el momento y, en los hechos a mano, el tronco por delante)
  const F = M.R.LFT ? FASES[id] : null;
  _calcoPosa = !!F?.calco;
  _ant.L = _ant.R = 0; _codoAnt.L = _codoAnt.R = null;
  const { R } = M, D = keys[keys.length - 1][0], n = Math.max(2, Math.round(D * FPS) + 1), ks = Object.keys(R);
  const times = new Float32Array(n), Q = Object.fromEntries(ks.map(k => [k, new Float32Array(n * 4)])), Pp = new Float32Array(n * 3);
  const poses = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * D; times[i] = t;
    const pose = {};
    for (const k of CANALES) { const tk = F && !F.real && !F.propio && ADELANTO[k] ? Math.min(D, t + ADELANTO[k] * Math.min(1, t / 0.15)) : t;
      pose[k] = F && (k === 'Lm' || k === 'Rm') ? curvaArco(keys, tk, k, R, loop) : curva(keys, tk, k, R, loop); }
    // (la cadera va por delante y los hombros se quedan atrás ese momento: lo que la cadera se ha adelantado, la espalda lo
    // devuelve girando al revés —repartido de abajo arriba—, así los hombros siguen a su tiempo y la cintura se tuerce, como
    // en un pelotari de verdad: la fuerza sale de la cadera. Dentro del tope de la cintura, HUMANO.espalda, más abajo)
    if (F && !F.real && !F.propio && ADELANTO.H) { const h0 = curva(keys, t, 'H', R, loop), dH = pose.H[1] - h0[1];
      for (const [k, f] of [['S', 0.45], ['S1', 0.33], ['S2', 0.22]]) pose[k] = [pose[k][0], pose[k][1] - dH * f * 0.9, pose[k][2]]; }
    // (las piernas y la cadera del vídeo en los hechos a mano: piernasReales)
    if (F && !F.real && !F.propio) { const pr = piernasReales(F, t, D), kP = R[ESC]?.kP || 1;
      if (pr) { for (const ch of ['c', 'Lp', 'Rp']) pose[ch] = pose[ch].map((x, j) => x + pr[ch][j] * kP); pose.H = pose.H.map((x, j) => x + pr.H[j]); } }
    // (los calcados, tal cual el vídeo: sin la torsión, el codo, el brazo libre, el tronco exagerado, la muñeca ni la mano llevada
    // en el contacto; LOS GOLPES CALCADOS)
    if (F && F.real && !F.calco && M.cuerpo && TORSION[F.tipo]) { const d = t - F.imp + 0.02, w = Math.exp(-((d / (d < 0 ? 0.13 : 0.07)) ** 2)), sg = F.mano === 'L' ? -1 : 1;
      for (const [k, f] of [['S', 0.45], ['S1', 0.33], ['S2', 0.22]]) pose[k] = [pose[k][0], pose[k][1] - sg * TORSION[F.tipo] * w * f, pose[k][2]]; }
    if (F && !F.calco && !F.propio) { pose[F.mano + 'e'] = codoGolpe(F, t, D);
      // (y el brazo que no pega, equilibrando: brazoLibre. Su sitio, desde su hombro, a la medida de este cuerpo)
      const o = F.mano === 'R' ? 'L' : 'R', B = brazoLibre(F, t, D), e = R[ESC], kB = e?.kB || 1, sx = o === 'L' ? 1 : -1;
      if (B.w > 0.001) {
        const h = e ? (o === 'L' ? e.LA : e.RA).toArray() : (o === 'L' ? REF.LA : REF.RA), obj = [h[0] + sx * B.v[0] * kB, h[1] + B.v[1] * kB, h[2] + B.v[2] * kB];
        pose[o + 'm'] = pose[o + 'm'].map((x, j) => x + (obj[j] - x) * B.w);
        const pc = [sx * 0.45, -1, -0.1]; pose[o + 'c'] = pose[o + 'c'].map((x, j) => x + (pc[j] - x) * B.w);
        pose[o + 'e'] = B.codo * B.w;
      }
      // (más movimiento: tronco y cadera, rodillas y muñeca; vivoGolpe, munecaGolpe)
      // (lo que más se tuerce es la espalda, y la pelvis algo menos: los hombros giran más que la cadera, como en una persona;
      // los pies la siguen girando sobre la punta, piesGolpe)
      // (en el saque, la cadera como en el vídeo: ya gira 105° del armado al final)
      const vv = vivoGolpe(F, t, D), kP = e?.kP || 1, AMP = /^(SaqueG|Hit)$/.test(F.tipo) ? { H: 0, S: 0.25, S1: 0.25, S2: 0.25 } : F.real ? { H: 0.12, S: 0.25, S1: 0.25, S2: 0.25 } : { H: 0.3, S: 0.55, S1: 0.55, S2: 0.5 };
      for (const k of ['H', 'S', 'S1', 'S2']) { const e0 = valor(ESPERA, k, R), amp = AMP[k] * vv; pose[k] = pose[k].map((x, j) => x + (x - e0[j]) * amp); }
      // (y la cintura dentro de lo humano: lo que giran los tres huesos de la espalda sobre la espera, sumado, como mucho HUMANO.espalda)
      if (M.cuerpo) { const SP = ['S', 'S1', 'S2'], e = SP.map(k => valor(ESPERA, k, R)), tw = SP.reduce((a, k, j) => a + pose[k][1] - e[j][1], 0);
        if (Math.abs(tw) > HUMANO.espalda) { const f = HUMANO.espalda / Math.abs(tw); SP.forEach((k, j) => { pose[k] = [pose[k][0], e[j][1] + (pose[k][1] - e[j][1]) * f, pose[k][2]]; }); _humano.espalda++; } }
      pose.c = [pose.c[0], pose.c[1] - (F.real ? 0.02 : 0.045) * kP * vv, pose.c[2]];
      pose[F.mano + 'w'] = (pose[F.mano + 'w'] || 0) + munecaGolpe(F, t, D);
    }
    // (el pie que cambia de sitio entre dos posturas se levanta en arco, como al dar un paso: antes se arrastraba por el suelo,
    // 25 cm al volver a la espera tras cada golpe. Solo el que más se mueve, para no dar un saltito con los dos)
    // (en los golpes, los pasos los da piesGolpe, con todas las posturas a la vista)
    if (R.LFT && !F) { const a = arcoPie(keys, t, R); if (a) pose[a.k] = [pose[a.k][0], pose[a.k][1] + a.h, pose[a.k][2]]; }   // (solo el pelotari nuevo)
    if (F && M.cuerpo && !F.propio && !SIN_('__sinEstable')) estable(pose, F, t, D, R);
    poses.push(pose);
  }
  // (en los calcados, los pies contados desde debajo de la cadera, como en la herramienta: el reposo de los pies de este cuerpo
  // está más abierto que sus caderas, y los pies del vídeo salían más separados —la espinilla, 20-30° hacia fuera—)
  if (F?.calco && M.cuerpo) { const dL = R.LU.P.x - R.LP.P.x, dR = R.RU.P.x - R.RP.P.x;
    for (const P of poses) { P.Lp = [P.Lp[0] + dL, P.Lp[1], P.Lp[2]]; P.Rp = [P.Rp[0] + dR, P.Rp[1], P.Rp[2]]; } }
  // (y en los calcados, el cuello dentro de lo que gira una persona, repartido entre cuello y cabeza: cuelloSano. Solo en ellos:
  // los hechos a mano ya tienen su cuello medido y, con el tope encima, el gancho miraba menos arriba —el autor, 7 dic, noche:
  // «Ni el gancho está bien. Antes estaba bien»—)
  if (M.cuerpo && F?.calco) for (let i = 0; i < poses.length; i++) poses[i] = cuelloSano(poses[i]);
  if (F) piesGolpe(poses, R[ESC]?.kP || 1);
  // (en los calcados, el tronco —de la cadera al medio de los hombros— hacia donde iba el del vídeo: la herramienta da el giro
  // del pecho entero, pero aquí se reparte entre la pelvis y los tres huesos de la espalda y los de abajo giran solo una parte,
  // y el tronco salía con dos tercios de lo que se inclinaba de verdad —35° en vez de 55° al armar la derecha—. Se posa, se mide
  // y se gira la pelvis lo que falta, que lleva todo lo de encima; hasta tres veces)
  if (F?.calco && M.cuerpo) for (const P of poses) {
    const qt = giro(P.H, new THREE.Quaternion()).multiply(giro(P.S, new THREE.Quaternion())).multiply(giro(P.S1, new THREE.Quaternion())).multiply(giro(P.S2, new THREE.Quaternion()));
    const quiere = new THREE.Vector3(0, 1, 0).applyQuaternion(qt);
    for (let it = 0; it < 3; it++) {
      posa(M, P);
      const h = mundo(R, 'H', M.inv).P, tiene = mundo(R, 'LA', M.inv).P.add(mundo(R, 'RA', M.inv).P).multiplyScalar(0.5).sub(h).normalize();
      if (tiene.angleTo(quiere) < 0.01) break;
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(tiene, quiere).multiply(giro(P.H, new THREE.Quaternion())), 'YXZ');
      P.H = [+(e.x / G).toFixed(2), +(e.y / G).toFixed(2), +(e.z / G).toFixed(2)];
    }
    // (y las manos y los codos, donde estaban en el vídeo: van contados en el pecho, y el pecho ha girado con la pelvis lo que se
    // ha corregido; se les quita ese giro)
    posa(M, P);
    const pq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(mundo(R, 'S2', M.inv).m.multiply(new THREE.Matrix4().copy(R.S2.M).invert())));
    const quita = pq.invert().multiply(qt);
    for (const sd of ['L', 'R']) { const h = R[ESC] ? R[ESC][sd + 'A'] : new THREE.Vector3(...REF[sd + 'A']);
      P[sd + 'm'] = new THREE.Vector3(...P[sd + 'm']).sub(h).applyQuaternion(quita).add(h).toArray().map(x => +x.toFixed(4));
      P[sd + 'c'] = new THREE.Vector3(...P[sd + 'c']).applyQuaternion(quita).toArray().map(x => +x.toFixed(4)); }
  }
  if (F && M.cuerpo && !F.calco && !F.propio) golpeContacto(M, F, poses, times);
  for (let i = 0; i < n; i++) {
    posa(M, poses[i]);
    // (y lo humano, medido en los huesos ya posados —medidaHumana—; lo que se pase, se corrige y se vuelve a posar, hasta 8 veces:
    // la cadera doblada de más al agacharse, la cadera sube lo justo —las rodillas se doblan menos—; el pie de puntillas o con la
    // punta arriba de más, se inclina lo que sobra; el brazo demasiado atrás del cuerpo, la mano un poco hacia delante)
    if (M.cuerpo) for (let it = 0; it < 8; it++) {
      const m = medidaHumana(M), P = poses[i], kP = R[ESC]?.kP || 1, kB = R[ESC]?.kB || 1; let cambia = false;
      if (m.cadera > HUMANO.cadera) { P.c = [P.c[0], P.c[1] + 0.006 * (m.cadera - HUMANO.cadera + 1) * kP, P.c[2]]; cambia = true; if (!it) _humano.cadera++; }
      for (const s of ['L', 'R']) {
        const tb = m.tobillo[s], [lo, hi] = HUMANO.tobillo;
        if (tb > hi + 0.5 || tb < lo - 0.5) { const r = P[s + 'r']; P[s + 'r'] = [r[0] + (tb > hi ? hi - tb - 1 : lo - tb + 1), r[1], r[2]]; cambia = true; if (!it) _humano.tobillo++; }
        if (m.hombro[s] > HUMANO.hombroAtras + 1) { const q = P[s + 'm']; P[s + 'm'] = [q[0], q[1], q[2] + 0.004 * (m.hombro[s] - HUMANO.hombroAtras + 2) * kB]; cambia = true; if (!it) _humano.hombro++; }
      }
      if (!cambia) break; posa(M, P);
    }
    for (const k of ks) { const q = R[k].b.quaternion, a = Q[k]; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); a.set([q.x, q.y, q.z, q.w], i * 4); }
    Pp.set(R.H.b.position.toArray(), i * 3);
  }
  for (const r of Object.values(R)) { r.b.quaternion.copy(r.q0); r.b.position.copy(r.p0); }
  if (F) for (const k of ks) alisaTirones(Q[k], n);
  // (EL PRIMER FOTOGRAMA DE LOS BRAZOS, EL DEL SEGUNDO. El autor, 8 dic 2026, con capturas del vídeo de los golpes: «Estas posturas
  // están mal». En el instante cero de los golpes, el codo no tiene un fotograma anterior al que seguir y se doblaba hacia
  // fuera: los brazos abiertos y las palmas arriba, solo en esa imagen —una centésima después, la postura buena—. Ahora la
  // primera imagen de los brazos es la segunda, 3 centésimas después, sin el salto)
  if (F && n > 2) for (const k of ks) if (/(Shoulder|Arm|ForeArm|ForeArmTwist|Hand)$/.test(R[k].b.name)) Q[k].copyWithin(0, 4, 8);
  const tracks = ks.map(k => new THREE.QuaternionKeyframeTrack(`${R[k].b.name}.quaternion`, times, Q[k]));
  tracks.push(new THREE.VectorKeyframeTrack(`${R.H.b.name}.position`, times, Pp));
  _calcoPosa = false;
  return new THREE.AnimationClip(nombre, D, tracks);
}
function recorta(clip, nombre, t0) {
  const tracks = clip.tracks.map(tr => { const vs = tr.getValueSize(), i0 = tr.times.findIndex(t => t >= t0 - 1e-4); return new tr.constructor(tr.name, tr.times.slice(i0).map(t => t - tr.times[i0]), tr.values.slice(i0 * vs)); });
  return new THREE.AnimationClip(nombre, clip.duration - t0, tracks);
}

/**
 * Los movimientos de pelota del pelotari, hechos sobre su esqueleto (la escena del GLB recién cargado, en reposo).
 * @param {THREE.Object3D} scene
 * @param {{ archivo?: boolean }} [o] con archivo, los nombres en castellano y los golpes enteros, para el GLB que se entrega
 * @returns {THREE.AnimationClip[]} vacío si el esqueleto no es el de Mixamo
 */
export function pelotaMoves(scene, { archivo = false } = {}) {
  const M = montaje(scene); if (!M) return [];
  const lista = [], nuevo = !!M.R.LFT;
  for (const [id, es, loop, keys0] of [...MOVS, ...(nuevo ? Object.entries(SOLO_NUEVO).map(([id, es]) => [id, es, false, null]) : [])]) {
    if (nuevo && SIN_NUEVO.has(id)) continue;
    const keys = (nuevo && MOVS_NUEVO[id]) || keys0;
    lista.push([id, es, loop, keys]);
    // (la izquierda, en espejo de la derecha; en el cuerpo nuevo, la suya si la tiene: la de verdad)
    // (la guardia de salida y de vuelta, que ya es igual a los dos lados, tal cual: en espejo se le daba la vuelta también al giro
    // de los antebrazos y la izquierda salía con las manos abiertas y las palmas arriba)
    if (ESPEJO[id]) lista.push([ESPEJO[id][0], ESPEJO[id][1], loop, (nuevo && MOVS_NUEVO[ESPEJO[id][0]]) || keys.map(([t, p]) => [t, p === GUARDIA || p === SALE_G2 ? p : espejo(p)])]);
  }
  const por = {};
  for (const [id, es, loop, keys] of lista) { const c = hornea(M, archivo ? es : id, keys, loop, id); c.userData = { loop, id }; por[id] = c; }
  if (archivo) return Object.values(por);
  // (el cuerpo nuevo se queda también con los golpes enteros, «…Full»: los recorre el juego, glbChar.js, golpeEntero)
  const out = Object.values(por).filter(c => nuevo || !/Full$/.test(c.userData.id));
  for (const [id, [de, t0]] of Object.entries(nuevo ? { ...CORTES, ...CORTES_N } : CORTES)) { if (!por[de]) continue; const c = recorta(por[de], id, t0); c.userData = { loop: false, id }; out.push(c); }
  for (const [id, [de, t0]] of Object.entries(PRE).map(([id, v]) => [id, nuevo && PRE_N[id] && (/^HitL?$/.test(id) || PROPIOS.has(id)) ? PRE_N[id] : v])) { const c = recorta(por[de], id + 'Pre', t0); c.userData = { loop: false, id: id + 'Pre' }; out.push(c); }
  return out;
}

/** La pose de armado de un golpe, como cuaterniones de cada hueso, para mezclarla encima de la animación mientras llega la pelota. */
export function poseArmado(scene, cual = 'Hit', izq = false) {
  const M = montaje(scene); if (!M) return null;
  // (en el cuerpo nuevo, el armado de la izquierda propio si lo hay —el de verdad, ARMA_REAL—; si no, el de la derecha en espejo)
  const pL = izq && M.R.LFT && ARMADOS_N[cual + 'L'], p0 = (M.R.LFT && ARMADOS_N[cual]) || ARMADOS[cual] || ARMADO, p = pL || (izq ? espejo(p0) : p0), pose = {};
  for (const k of CANALES) pose[k] = valor(p, k, M.R);
  // (en el cuerpo nuevo, el brazo que pega estirado como en el armado del golpe entero: codoGolpe)
  if (M.R.LFT && !/^(Lleva|LlevaC|Bota)$/.test(cual)) pose[izq ? 'Le' : 'Re'] = (CODO_GOLPE[cual === 'Saque' ? 'SaqueG' : cual] || CODO_GOLPE.def)[0];
  // (CADA POSTURA, DESDE CERO. El codo «seguido» y el polo humano recuerdan la postura anterior: valen dentro de un movimiento —hornea los
  // pone a cero al empezarlo—, pero aquí se quedaban con los del último movimiento horneado y con los de la postura calculada justo antes,
  // a 18° como mucho de ella. La de llevar la pelota salía con el codo donde lo dejaba la volea de izquierda: a la altura del hombro, el
  // antebrazo colgando y la pelota por debajo de la mano; y cambiaba sola cada vez que se tocaba otro golpe (la publicación 211). El autor,
  // 24 dic 2026: «la posición del pelotari cuando va a sacar el brazo no está bien», «hay movimientos que estaban bien y han empeorado».
  // Lo vigila tools/prueba-posturas.mjs, S1-S3)
  _ant.L = _ant.R = 0; _codoAnt.L = _codoAnt.R = null; _calcoPosa = false;
  posa(M, pose);
  const out = { q: {}, pos: M.R.H.b.position.clone() };
  for (const [k, r] of Object.entries(M.R)) out.q[r.b.name] = r.b.quaternion.clone();
  for (const r of Object.values(M.R)) { r.b.quaternion.copy(r.q0); r.b.position.copy(r.p0); }
  return out;
}

/**
 * LA CARRERA, CON LOS PIES POR DEBAJO DEL CUERPO. El autor, 20 de noviembre de 2026: «que a la hora de correr no corran
 * con las piernas en V, que el movimiento de correr sea más natural, más orgánico». La carrera que trae Meshy pisa con los
 * pies a 30 cm uno del otro, más abiertos que la cadera (22 cm entre las dos articulaciones), y de frente las piernas
 * hacían una V. Corriendo, una persona pisa casi en una línea, debajo del centro del cuerpo. Aquí, en cada fotograma del
 * clip, cada tobillo se lleva hacia el centro (lo que se separa del centro de la cadera, por `k`) sin cambiar ni su altura
 * ni lo que avanza o retrasa, la pierna se vuelve a colocar con dos huesos, con la rodilla hacia delante (lo que se
 * abría de lado, por `rodilla`), y el pie conserva el giro que traía. Se hace una vez al cargar el modelo.
 * @returns {THREE.AnimationClip} el clip nuevo (o el mismo si el esqueleto no es el de Mixamo)
 */
// (y desde la noche del 20, más orgánica. El autor: «el modo de correr ha mejorado algo, pero aún así no me gusta cómo
// corren. Creo que no es orgánico». La carrera de Meshy da pasos muy cortos (unos 0,54 m) y el juego la aceleraba hasta
// ×2,8 para llegar a la velocidad del partido: siete u ocho pasitos por segundo, como frenéticos. Ahora la zancada es
// `zancada` veces más larga (los pies van más adelante y más atrás de la cadera) y el ritmo se divide por lo mismo
// (clip.userData.zancada, glbChar.js): menos pasos y más largos. Y el cuerpo, `inclina` grados hacia delante, como quien
// corre de verdad: la carrera de Meshy iba con el tronco tieso)
export function carreraNatural(scene, clip, { k = 0.45, rodilla = 0.3, brazo = 0.35, zancada = 1.45, inclina = 7, mano = 0.9 } = {}) {
  const M = clip && montaje(scene); if (!M) return clip;
  const { R, L, inv } = M, nom = (s) => `${R[s].b.name}.quaternion`;
  const trU = clip.tracks.find(t => t.name === nom('LU')); if (!trU) return clip;
  const mixer = new THREE.AnimationMixer(scene), act = mixer.clipAction(clip); act.play();
  const W = (o) => { const q = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(_v.clone(), q, _v.clone()); return q; };
  const times = trU.times, n = times.length, ks = ['S', 'LU', 'LL', 'LP', 'RU', 'RL', 'RP', 'LA', 'LF', 'LH', 'RA', 'RF', 'RH', ...['LFT', 'RFT'].filter(s => R[s])], Q = Object.fromEntries(ks.map(s => [s, new Float32Array(n * 4)]));
  const qInc = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclina * Math.PI / 180);   // (el tronco hacia delante, que mira a +z)
  for (let i = 0; i < n; i++) {
    mixer.setTime(times[i]); scene.updateMatrixWorld(true);
    { const wS = qInc.clone().multiply(W(R.S.b)); R.S.b.quaternion.copy(W(R.S.b.parent).invert().multiply(wS)); scene.updateMatrixWorld(true);
      const q = R.S.b.quaternion, a = Q.S; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); q.toArray(a, i * 4); }
    const Hc = mundo(R, 'H', inv).P;
    for (const s of ['L', 'R']) {
      const U = mundo(R, s + 'U', inv), Kn = mundo(R, s + 'L', inv), F = mundo(R, s + 'P', inv), [L1, L2] = L[s + 'U'];
      const Ft = F.P.clone(); Ft.x = Hc.x + (F.P.x - Hc.x) * k; Ft.z = Hc.z + (F.P.z - Hc.z) * zancada;   // (los pies bajo el cuerpo y más adelante y atrás)
      const eje = F.P.clone().sub(U.P).normalize(), pol = Kn.P.clone().sub(U.P); pol.addScaledVector(eje, -pol.dot(eje)); pol.x *= rodilla; if (pol.lengthSq() < 1e-8) pol.set(0, 0, 1);
      const sol = dosHuesos(U.P, Ft, pol, L1, L2);
      const wU = new THREE.Quaternion().setFromUnitVectors(Kn.P.clone().sub(U.P).normalize(), sol.up).multiply(U.W);
      R[s + 'U'].b.quaternion.copy(W(R[s + 'U'].b.parent).invert().multiply(wU)); scene.updateMatrixWorld(true);
      const K2 = mundo(R, s + 'L', inv), F2 = mundo(R, s + 'P', inv);
      const wL = new THREE.Quaternion().setFromUnitVectors(F2.P.clone().sub(K2.P).normalize(), sol.lo).multiply(K2.W);
      R[s + 'L'].b.quaternion.copy(wU.clone().invert().multiply(wL));
      R[s + 'P'].b.quaternion.copy(wL.clone().invert().multiply(F.W)); scene.updateMatrixWorld(true);
      // (y la punta del pie, en la línea de la rodilla. El autor, 20 de noviembre por la noche: «cuando corres, los pies, la
      // punta del pie es perpendicular a la rodilla, no va hacia los lados. Eso es lo que da la sensación extraña». Con la
      // pierna recogida bajo el cuerpo y la rodilla al frente, el pie seguía con el giro de la carrera de Meshy, 25 a 70°
      // hacia fuera en el apoyo. Se gira sobre la espinilla hasta que la punta mira adonde la rodilla, con 6° hacia fuera)
      { const K3 = mundo(R, s + 'L', inv).P, F3 = mundo(R, s + 'P', inv), T3 = mundo(R, s + 'T', inv).P, sh = F3.P.clone().sub(K3).normalize();
        const kf = pol.clone().normalize().add(new THREE.Vector3(s === 'L' ? 0.1 : -0.1, 0, 0)); kf.addScaledVector(sh, -kf.dot(sh));
        const dp = T3.clone().sub(F3.P); dp.addScaledVector(sh, -dp.dot(sh));
        if (kf.lengthSq() > 1e-6 && dp.lengthSq() > 1e-6) {
          kf.normalize(); dp.normalize(); const ang = Math.max(-1.2, Math.min(1.2, Math.atan2(new THREE.Vector3().crossVectors(dp, kf).dot(sh), dp.dot(kf))));
          R[s + 'P'].b.quaternion.copy(wL.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(sh, ang).multiply(F.W))); scene.updateMatrixWorld(true);
        } }
      // (y los brazos, recogidos junto al cuerpo: en la carrera de Meshy las manos iban 9 cm por fuera de los hombros, con los
      // codos abiertos, como si llevase una bandeja; corriendo, el brazo va y viene pegado al costado. La mano se acerca a
      // la línea del hombro, por `brazo`, sin cambiar su altura ni lo que avanza, el codo apunta atrás y la mano conserva su giro)
      const A = mundo(R, s + 'A', inv), E = mundo(R, s + 'F', inv), Hm = mundo(R, s + 'H', inv), [A1, A2] = L[s + 'A'];
      const Ht = Hm.P.clone(); Ht.x = A.P.x + (Hm.P.x - A.P.x) * brazo;
      const ejeA = Hm.P.clone().sub(A.P).normalize(), polA = E.P.clone().sub(A.P); polA.addScaledVector(ejeA, -polA.dot(ejeA)); polA.x *= 0.4; if (polA.lengthSq() < 1e-8) polA.set(0, 0, -1);
      const solA = dosHuesos(A.P, Ht, polA, A1, A2);
      const wA = new THREE.Quaternion().setFromUnitVectors(E.P.clone().sub(A.P).normalize(), solA.up).multiply(A.W);
      R[s + 'A'].b.quaternion.copy(W(R[s + 'A'].b.parent).invert().multiply(wA)); scene.updateMatrixWorld(true);
      const E2 = mundo(R, s + 'F', inv), H2 = mundo(R, s + 'H', inv);
      const wF = new THREE.Quaternion().setFromUnitVectors(H2.P.clone().sub(E2.P).normalize(), solA.lo).multiply(E2.W);
      // (y la palma hacia dentro, hacia el muslo, con el pulgar arriba: en la carrera de Meshy, con la mano abierta, la palma
      // iba hacia arriba con el brazo delante y hacia delante con el brazo atrás, como quien pide algo. Los pelotaris están
      // en reposo con la palma hacia delante (medido en la malla de la mano de varios: el plano de la mano mira a +z, con el
      // pulgar hacia fuera). Se gira el antebrazo con la mano sobre su eje, como la pronación de una persona; con hueso de
      // giro, el antebrazo queda y ese hueso lleva la mitad)
      const fa = H2.P.clone().sub(E2.P).normalize(), palma = new THREE.Vector3(0, 0, 1).applyQuaternion(Hm.W.clone().multiply(R[s + 'H'].W.clone().invert()));
      const tgt = new THREE.Vector3(s === 'L' ? -1 : 1, -0.15, 0.2); palma.addScaledVector(fa, -palma.dot(fa)); tgt.addScaledVector(fa, -tgt.dot(fa));
      let ang = 0; if (palma.lengthSq() > 1e-6 && tgt.lengthSq() > 1e-6) { palma.normalize(); tgt.normalize(); ang = Math.atan2(new THREE.Vector3().crossVectors(palma, tgt).dot(fa), palma.dot(tgt)); }
      ang = Math.max(-1.75, Math.min(1.75, ang)) * mano;
      const tw = new THREE.Quaternion().setFromAxisAngle(fa, ang), FT = R[s + 'FT'], wF2 = FT ? wF : tw.clone().multiply(wF);
      R[s + 'F'].b.quaternion.copy(wA.clone().invert().multiply(wF2));
      R[s + 'H'].b.quaternion.copy(wF2.clone().invert().multiply(tw.multiply(Hm.W)));
      if (FT) FT.b.quaternion.copy(FT.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang * 0.5));
      scene.updateMatrixWorld(true);
      for (const b of [s + 'U', s + 'L', s + 'P', s + 'A', s + 'F', s + 'H', ...(R[s + 'FT'] ? [s + 'FT'] : [])]) { const q = R[b].b.quaternion, a = Q[b]; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); a.set([q.x, q.y, q.z, q.w], i * 4); }
    }
  }
  act.stop(); mixer.uncacheRoot(scene);
  for (const r of Object.values(R)) { r.b.quaternion.copy(r.q0); r.b.position.copy(r.p0); }
  scene.updateMatrixWorld(true);
  const quita = new Set(ks.map(nom)), tracks = clip.tracks.filter(t => !quita.has(t.name)).map(t => t.clone());
  for (const s of ks) tracks.push(new THREE.QuaternionKeyframeTrack(nom(s), times.slice(), Q[s]));
  const c = new THREE.AnimationClip(clip.name, clip.duration, tracks); c.userData = { ...(clip.userData || {}), zancada };
  return c;
}

/**
 * DESPUÉS DE PEGAR, EL BRAZO SIGUE SUELTO (9 dic 2026; el autor: «revisa los golpes, que hacen movimientos raros»). Medido en
 * el cuerpo nuevo, en la derecha, la izquierda, el saque y el golpe alto, de dos décimas a siete después del contacto la mano
 * del golpe se quedaba a 20-30 cm delante de la cara, a su mismo lado —el puño en alto y el codo doblado, como un boxeador en
 * guardia— o, en el saque, tapándola: en el vídeo calcado el brazo cruza hacia el otro hombro y el detector confunde la
 * profundidad. Ahora, desde unas centésimas después del contacto —el latigazo y la pelota, como estaban—, la mano sigue hacia
 * donde iba el golpe y vuelve a la guardia por delante del cuerpo: la derecha y la izquierda, de lado y bajas, cruzando por
 * delante a la altura de la tripa; el saque, de abajo arriba, por delante hasta el pecho; el golpe alto, de arriba abajo,
 * cruzando hacia la otra cadera. El brazo, con cinemática inversa de dos huesos y el codo hacia abajo y afuera; la muñeca, como
 * venía. Solo si la mano llega a acercarse a la cabeza después del golpe. Se hace una vez al cargar el modelo.
 * @param {'baja'|'saque'|'alto'} tipo
 */
const SIGUE_DIR = { baja: [0.42, -0.38, 0.82, 0.86], saque: [0.14, -0.3, 0.95, 0.88], alto: [0.45, -0.72, 0.52, 0.88] };
export function sigueSuelto(scene, clip, izq, imp, tipo = 'baja') {
  const M = clip && montaje(scene); if (!M) return false;
  const { R, L, inv } = M, s = izq ? 'L' : 'R', nom = (k) => `${R[k].b.name}.quaternion`;
  const trA = clip.tracks.find(t => t.name === nom(s + 'A')), trF = clip.tracks.find(t => t.name === nom(s + 'F'));
  if (!trA || !trF || trA.times.length !== trF.times.length) return false;
  const times = trA.times, n = times.length, dur = clip.duration, [A1, A2] = L[s + 'A'], larg = A1 + A2;
  const mixer = new THREE.AnimationMixer(scene), act = mixer.clipAction(clip); act.play();
  const W = (o) => { const q = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(_v.clone(), q, _v.clone()); return q; };
  const P = (o) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  const W0 = R.S2.W.clone().invert();   // (el pecho en reposo: sus ejes, los del cuerpo —x a su izquierda, y arriba, z delante—)
  const cuerpo = (v) => v.clone().applyQuaternion(W0).applyQuaternion(W(R.S2.b));   // (un vector del cuerpo, con el pecho de ahora)
  const fin = () => { act.stop(); mixer.uncacheRoot(scene); for (const r of Object.values(R)) { r.b.quaternion.copy(r.q0); r.b.position.copy(r.p0); } scene.updateMatrixWorld(true); };
  // (¿se acerca la mano a la cabeza después del golpe? Si no, nada)
  let cerca = Infinity;
  for (let i = 0; i < n; i++) { if (times[i] < imp + 0.08) continue; mixer.setTime(times[i]); scene.updateMatrixWorld(true); cerca = Math.min(cerca, P(R[s + 'H'].b).distanceTo(P(R.Hd.b))); }
  if (!(cerca < larg * 0.62)) { fin(); return false; }
  // (la guardia del final, la mano en los ejes del pecho: el último fotograma del clip)
  mixer.setTime(times[n - 1]); scene.updateMatrixWorld(true);
  const mP = new THREE.Matrix4().multiplyMatrices(inv, R.S2.b.matrixWorld), guardia = P(R[s + 'H'].b).applyMatrix4(mP.clone().invert());
  const D = SIGUE_DIR[tipo] || SIGUE_DIR.baja, dir = new THREE.Vector3(izq ? -D[0] : D[0], D[1], D[2]).normalize(), polo = new THREE.Vector3(izq ? 0.55 : -0.55, -1, -0.25).normalize();
  const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const QA = new Float32Array(n * 4), QF = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const t = times[i]; mixer.setTime(t); scene.updateMatrixWorld(true);
    const w = sm((t - imp - 0.03) / 0.12) * sm((dur - t) / 0.12);
    if (w > 1e-3) {
      const Am = P(R[s + 'A'].b), Hm = P(R[s + 'H'].b), Em = P(R[s + 'F'].b);
      const sigue = Am.clone().addScaledVector(cuerpo(dir), larg * D[3]), vuelta = guardia.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, R.S2.b.matrixWorld));
      const obj = sigue.lerp(vuelta, sm((t - imp - 0.3) / 0.42)), T = Hm.clone().lerp(obj, w);
      const sol = dosHuesos(Am, T, cuerpo(polo), A1, A2);
      const wA = new THREE.Quaternion().setFromUnitVectors(Em.clone().sub(Am).normalize(), sol.up).multiply(W(R[s + 'A'].b));
      R[s + 'A'].b.quaternion.copy(W(R[s + 'A'].b.parent).invert().multiply(wA)); scene.updateMatrixWorld(true);
      const E2 = P(R[s + 'F'].b), H2 = P(R[s + 'H'].b);
      const wF = new THREE.Quaternion().setFromUnitVectors(H2.clone().sub(E2).normalize(), sol.lo).multiply(W(R[s + 'F'].b));
      R[s + 'F'].b.quaternion.copy(wA.clone().invert().multiply(wF));
    }
    for (const [k, a] of [[s + 'A', QA], [s + 'F', QF]]) { const q = R[k].b.quaternion; if (i && a[i * 4 - 4] * q.x + a[i * 4 - 3] * q.y + a[i * 4 - 2] * q.z + a[i * 4 - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); a.set([q.x, q.y, q.z, q.w], i * 4); }
  }
  fin();
  trA.values = QA; trF.values = QF;
  return true;
}
