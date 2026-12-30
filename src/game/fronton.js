// Frontón de los pueblos y partido de pelota a mano con el motor común de src/pelota.
// Aquí solo se adapta el motor al juego: dónde va el frontón, colisiones, personajes, cámara e interfaz.
import { arqDe, ARQ_LOOK, MODELOS, lookPueblo, arqXPueblo } from '../data/frontonArq.js';
import { LUGAR, CAMPO } from '../data/frontonLugar.js';
import { ENTORNO } from '../data/frontonEntorno.js';
import * as THREE from 'three';
import { giraMuelle } from '../util/math.js';
import { relojPartido } from '../world/sky.js';
import { armSwing, GlbRig, loadMeshy, hasMeshy, loadedMeshy, nitido, avatarIsGirl, meshyBust, BOTILLEROS_NUEVOS, sueltaModelos, sombrasPies, repasaSombras } from '../actors/glbChar.js';
import { sillasDe, MIRA_SENTADO, ASIENTO_Y, DESC, BOTILLEROS, botilleroDe } from '../pelota/botillero.js';
import { figure, nFigs } from '../actors/crowdSprites.js';
import { sharpMap } from '../engine/charLight.js';
import { retratoBotillero } from '../pelota/botilleroRetrato.js';
import { encajaBusto } from '../ui/caraAro.js';
import { hairTint } from '../actors/hairColor.js';
import { outfitTint } from '../actors/npcOutfit.js';
import { loadChica, hasChica } from '../actors/chicas.js';
import { PelotaCourt, PelotaMatch, labritExtent } from '../pelota/index.js';
import { fundeQuietas, referenciadas } from '../world/fundir.js';
import { trataSuperficies } from '../pelota/superficie.js';
import { Pajaros, sitiosDe } from '../pelota/pajaros.js';
import { Reflejo } from '../pelota/reflejo.js';
import { entornoExtent } from '../pelota/entorno.js';
import { fold } from '../util/text.js';
import { plazaPueblo } from '../pelota/lugarPueblo.js';
import { buildLugar, revisaLugar, enciendeVentanas } from '../pelota/lugar.js';
import { pelotariStats, levelTier, COURT, mideCancha, tantosDe, duracionElegida } from '../pelota/rules.js';
import { coronasDe } from '../pelota/reyPista.js';
import { splitName } from '../pelota/ficha.js';
import { terrainHeight, waterLevelAt, addPlatform, removePlatform, onPlatform } from '../world/heightfield.js';
import { addBox, removeCollider, rectFree, removeMover, nearby } from '../world/colliders.js';
import { rx, pathQuery, cercaDeYacimiento } from '../world/layout.js';
import { clearGrass, clearTrees, clearBushes } from '../world/nature.js';
import { isEU } from '../i18n.js';
import { profile } from './profile.js';
import { ponDetalles } from '../actors/camisetaReal.js';
import { detallesTuyos, detallesDe } from '../pelota/detalles.js';
import { tusCualidades, tuPelotari, sumaPartido } from './pelotariProgreso.js';
import { categoria } from './circuito.js';
import { charcosHoy, charcosEn, encharca, semillaDe } from '../pelota/charcos.js';
import { temporada, juegaJornada } from './temporada.js';
import { Manos } from '../pelota/manos.js';
import { apuntaMisiones } from './misionesPanel.js';
import { QUALITY } from '../util/quality.js';
import { crowd3d, preparaPublico, conPiel, LUZ_PROPIA } from '../actors/crowd3d.js';
import { crowdAnim, cocinaPublico, posturasRetrato } from '../actors/crowdAnim.js';
import { juecesListos } from '../actors/npcGlb.js';
import { officialHeight } from '../world/armas.js';
import { drawTownArms } from '../ui/escudoImg.js';
import { armsOfTown } from '../data/armas-navarra.js';
import { LEVELS } from '../data/levels.js';
import { txapelas, coloresPartido } from './torneo.js';
import { Actor } from '../actors/people.js';
import { avatarPortrait } from '../ui/portraits.js';
import { meetPelotari } from './pelotaris.js';
// las figuras de la pantalla VS (nuestros pelotaris en 3D, en pleno golpe: tools/meshy-retratos.mjs con CLIP=Hit T=0.2)
import { pelotariFig, RIVALES, pelotariHair, pelotariGirl, nombreTuyo, PLANTILLA } from '../ui/pelotariFig.js';   // (las mismas figuras que las cartas: así no van dos veces en el archivo único)
import { crowdBuffers, PUBLICO } from '../crowdAudio.js';
import { pelotaLigera } from '../util/diag.js';
import { lodPersonajes } from '../actors/lodPersonaje.js';
import { COLOR_BOLA } from '../pelota/bola.js';
import { quitaDorsal } from '../pelota/dorsal.js';
import { modeloNuevo, estiloElegido, caraDe, colorNuevo, modeloDeAspecto } from '../pelota/estiloPelotari.js';
import { aspectoDe, aspectoTuyo, aspectoLibre } from '../pelota/aspectos.js';
// un pelotari rival o compañero (el azul, pelotari; el colorado, pelotari_rojo) con el pelo de su figura (el rubio Mikel,
// la pelirroja Leire…); las chicas, con su cuerpo de chica (chicas.js: la pelotari, con la camiseta teñida de colorado
// en el lado rojo)
const COLORADO = '#c8222a';
// (el pelotari pasa de andar a correr a 1,85 m/s, y no a 3,6 como la gente del pueblo: el clip de andar, acelerado a su
// tope, solo cubre 1,9 m/s, y al volver al saque frenando entre 2 y 3,3 m/s los pies patinaban: parecía que se
// deslizaba. A ese paso un pelotari ya trota)
const corre = (r) => { if (r?.char?.opt) r.char.opt.runAt = 1.85; return r; };
// (los ids de los aspectos que ya están en la cancha en este partido: dos pelotaris no salen iguales; pelota/aspectos.js)
let enCancha = new Set();
// (el público de la grada: un 9 % más bajo que antes, 1,24 en vez de 1,36. En metros ya medía como el pelotari, pero la
// grada queda mucho más cerca de la cámara que la cancha y en el móvil salía el doble de grande que él; el autor, 18 de
// noviembre de 2026: «mira bien si los personajes del público tienen el mismo tamaño que el pelotari»)
const ALTO_AFICION = 1.24;
async function rigPelotari(model, name, girl = pelotariGirl(name), hair = pelotariHair(name), aspecto = null, tuyo = false, suyo = null) {
  // (con los pelotaris nuevos elegidos en Ajustes, el nuevo de su camiseta: chico o chica, con su cara y su pelo;
  // pelota/estiloPelotari.js. Si falla o aún no está, el de siempre)
  // (suyo: el segundo jugador del uno contra uno, con la cara y los colores de su perfil —{ aspecto, munecas, zapas }—)
  const nuevo = (suyo?.aspecto && modeloDeAspecto(suyo.aspecto, model === 'pelotari_rojo' ? 'rojo' : 'azul')) || modeloNuevo(model === 'pelotari_rojo' ? 'rojo' : 'azul', girl, name, tuyo);   // (el tuyo, siempre el primero de los nuevos; los demás, por su nombre)
  // (CREA TU PELOTARI —27 dic 2026—: el tuyo, con sus muñequeras y sus zapatillas del color que hayas elegido; los demás, y tú cuando juegas con la carta
  // de otro pelotari, como vienen. Se viste cada vez: los materiales del modelo son los mismos de un partido a otro. pelota/detalles.js)
  if (nuevo) try { nitido(nuevo); const r = new GlbRig(await loadMeshy(nuevo), nuevo); ponDetalles(r.char.root, tuyo && !name ? detallesTuyos() : suyo ? detallesDe(suyo) : null); return corre(r); } catch (e) { console.warn('pelotari nuevo', e); }
  // (los 10 de siempre: cada pelotari, el suyo —por su nombre, o el que has elegido para ti—, con su camiseta azul o,
  // de colorado, teñida. Si su archivo falta o falla, el pelotari de antes, con el pelo de su color)
  const A = aspectoLibre(aspecto || aspectoDe(name, girl), enCancha);
  if (hasMeshy(A.modelo)) try {
    nitido(A.modelo); const r = new GlbRig(await loadMeshy(A.modelo), A.modelo);
    if (model === 'pelotari_rojo') outfitTint(r.char.root, A.modelo, { shirt: COLORADO }); return corre(r);
  } catch (e) { console.warn('pelotari', A.modelo, e); }
  if (girl && hasChica('pelotari')) try {
    nitido('pelotari'); const r = new GlbRig(await loadChica('pelotari'), 'pelotari');
    outfitTint(r.char.root, 'pelotari', { shirt: model === 'pelotari_rojo' ? COLORADO : null, hair }); return corre(r);
  } catch (e) { console.warn('pelotari', e); }
  nitido(model); const r = new GlbRig(await loadMeshy(model), model); hairTint(r.char.root, model, hair); return corre(r);
}

// Los jueces de la contracancha: DOS (el autor, 16 dic 2026: «hay 3 jueces. Yo creo que con 2 jueces es más que suficiente»; antes había
// otro a la altura de la chapa), a la altura del 4 y del 7, de cara a la cancha: la jueza del 4, la que echa la chapa en la salida, y el juez
// del 7. En cada falta (chapa, fuera, alta, pasa…) levanta la mano el más cercano: lo del frontis, la del 4
const _jv = new THREE.Vector3(), _bolaW = new THREE.Vector3(), _miraP = new THREE.Vector3();
const ALTO_JUEZ = 1.812;
// (12 dic 2026: los jueces nuevos, diseñados enteros en Meshy con cuerpo de adulto de verdad, cada uno a su altura: el juez, 1,80, como
// los pelotaris —1,81 con el pelo—, y la jueza, 1,68. El autor: «Las composiciones corporales de los seres humanos deben ser iguales
// entre unos y otros. La única diferencia que hay es si es hombre o mujer…»; investigacion/gente-fronton/LEEME.md)
const ALTO_JUECES = { juez_pilota: 1.799, jueza_pilota: 1.787 };
// (solo en Herri Pilota, con los pelotaris nuevos; en Herriz Herri, con los de estilo explorador, los jueces de siempre)
const PILOTA_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
// (en Herri Pilota, el público nuevo —ocho vecinos enteros de Meshy, crowdSprites.js, aficionPilota— a su altura de verdad: 1,5 es la escala 1;
// cada uno, a la de su tipo de cuerpo, glbChar.js MESHY_H)
const SET_PUBLICO = PILOTA_APP ? 'aficionPilota' : 'aficion', ALTO_PUBLICO = PILOTA_APP ? 1.5 : ALTO_AFICION;
// (13 dic 2026: en Herri Pilota, el juez y la jueza con el cuerpo de los pelotaris —glbChar.js, NUEVOS_COMO_RIZOS—: andan y miden como ellos.
// El autor, de los de Meshy: «andan como a trompicones. No me gustan, no los quiero». Aquellos, juez_nuevo y jueza_nueva, ya no están.
// Desde la noche del 13 dic vuelven, como juez_pilota y jueza_pilota, con los movimientos de los pelotaris: glbChar.js)
const JUECES = PILOTA_APP ? ['jueza_pilota', 'juez_pilota'] : ['juez_mujer', 'juez_hombre'];
function makeJueces(G, C) {
  const g = C.group; g.updateMatrixWorld(true);
  const yaw = new THREE.Euler().setFromQuaternion(g.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y, x = COURT.W / 2 + (C.contra || 2.6) * 0.62;
  return [COURT.FALTA, COURT.PASA].map((z, i) => {
    const w = g.localToWorld(new THREE.Vector3(x, 0, z));
    const a = new Actor({ id: 'juez' + i, name: 'Juez', x: w.x, z: w.z, y: w.y, heading: Math.atan2(-Math.cos(yaw), Math.sin(yaw)), ghost: true, wander: 0,
      // (meshy: el juez o la jueza del estilo de los pelotaris de siempre, ya con su uniforme: polo verde y pantalón oscuro,
      // como los jueces de los frontones de verdad, por una foto que mandó el autor el 18 de noviembre de 2026; antes iban
      // de negro. Si aún no están cargados,
      // el juez de antes: actors/npcGlb.js, meshyFor)
      // (A LA ESCALA DE LOS PELOTARIS —el autor, 10 dic 2026: «los pelotaris son más grandes que los jueces… Todos tienen que tener el mismo
      // tamaño, la misma perspectiva y la misma escala»—: los tres, de la altura del pelotari nuevo, meshyHeight('pelotari_nuevo'), 1,812 con
      // el pelo; antes, 1,76 y 1,70, y en la cancha se veían un palmo más bajos)
      look: { juez: true, meshy: JUECES[i], height: ALTO_JUECES[JUECES[i]] || ALTO_JUEZ, shirt: '#16151b', pants: '#1b1a20', shoes: '#16161c', hair: ['#5a3a22', '#8a8278'][i] } }, G.scene);
    a.frozen = true; a.animaSiempre = true; a.zl = z; a.caraH = a.heading; return a;   // (caraH: de cara a la cancha, desde su silla)
  });
}
// Los botilleros (el autor, 25 de noviembre de 2026: «que cuando elijas pelotari también puedas elegir entrenador»; «que no
// se vea cómo se sienta o cómo se levanta»; y el 26: «no deformes el modelado… no modifiques el botillero… no inventar
// nuevas posiciones»; «no hagas movimientos raros de cabeza ni nada por el estilo, simplemente haz movimientos humanos,
// coherentes y lógicos»; «no te compliques la vida, simplemente el botillero está ahí cuando se sienta el pelotari. Se
// acerca a él, andando, le dice lo que sea y ya está, pero no quiero que pongas de botillero a un vecino, quiero que sea
// una persona normal»; «como una persona que has puesto del público, que haga de botillero y ya está. Nada más»; y luego:
// «durante el partido yo sí que quiero que haya botillero también, que estén sentados viendo el partido»). El tuyo, el
// que eliges junto al pelotari (perfil, botillero; pelota/botilleroRetrato.js, BOTILLEROS); el del rival, otro. Cada uno
// es una persona del público, la misma figura de la grada, tal cual, con su ropa y su talla, sin tocarle un hueso, ni la
// cabeza, ni las manos, ni el color, ni el tamaño:
//  - mientras se juega, sentado en su silla, de cara a la cancha, con la misma postura de sentado de la grada, la de
//    reposo con las manos en los muslos (actors/crowdAnim.js, posturasRetrato), quieto;
//  - en el descanso, en negro (match.js), se cambia por la figura de pie, al lado de su silla; al volver la imagen, con su
//    pelotari ya sentado, se acerca andando («Walk», la suya) hasta delante de él, se para, se vuelve hacia él y ahí se
//    queda («Idle») mientras dura la charla; al acabar el descanso, otra vez en negro, vuelve a estar sentado. Nadie le
//    ve levantarse ni sentarse, como a los pelotaris.
// Lo que te dice sale en la ventana de charla de los vecinos (onEvent 'botillero', que se abre cuando ya ha llegado:
// userData.llegado) y, si pierdes varios tantos seguidos, en su burbuja ('botilleroDice')
export const botilleroTuyo = () => botilleroDe(profile().botillero);
const PASO_BOT = 1.2, GIRO_BOT = 2.0, GIRO_BOT_QUIETO = 1.5;   // (a qué paso anda, m/s, y cuánto gira como mucho, rad/s: andando y en el sitio)
// (ANDAR Y GIRAR CON LÓGICA —16 dic 2026; el autor: «Todos los movimientos tienen que ser orgánicos y que tengan una lógica. No giros que
// resbalen»—: el botillero giraba a 3,6 rad/s fijos, 206° por segundo, de golpe, y echaba a andar hacia su sitio aunque mirara a otro lado,
// deslizándose de lado o de espaldas mientras se giraba. Ahora primero se vuelve —un muelle, giraMuelle, que arranca y frena; quieto,
// con sus pies dando los pasos del giro, glbChar.js _anclaPies— y anda solo hacia donde mira: lo que no mira, no avanza. Y llega frenando,
// hasta 0,3 m/s en el último palmo, no a 0,45 de golpe)
const pasoBot = (d, err) => Math.min(PASO_BOT, Math.max(0.3, d * 1.8)) * Math.max(0, Math.cos(err)) ** 2;
// (sentado: la malla de su figura de la grada en su postura de reposo, a su tamaño de verdad, cocinada para un asiento de
// la altura de estas sillas. Los pies, en el suelo; la espalda, centímetro y medio delante del respaldo, medida en su malla)
async function sentadoBotillero(persona) {
  let f = -1; for (let i = 0; i < nFigs('aficion'); i++) if (figure('aficion', i).meshy === persona) { f = i; break; }
  if (f < 0) return null; const P = await posturasRetrato('aficion', ASIENTO_Y, f);   // (solo la suya)
  const q = P?.[f]?.[0]; if (!q?.geometry || !q.map) return null;
  const geo = q.geometry, A = geo.attributes.position; let suelo = Infinity, espalda = Infinity;
  for (let i = 0; i < A.count; i++) { const y = A.getY(i); if (y < suelo) suelo = y; }
  for (let i = 0; i < A.count; i++) { const y = A.getY(i) - suelo; if (y > ASIENTO_Y + 0.19 && y < ASIENTO_Y + 0.39 && Math.abs(A.getX(i)) < 0.2) espalda = Math.min(espalda, A.getZ(i)); }
  const mat = conPiel(new THREE.MeshStandardMaterial({ map: q.map, roughness: 0.82, emissive: 0xffffff, emissiveMap: q.map, emissiveIntensity: LUZ_PROPIA })); sharpMap(mat);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.userData.suelo = suelo; m.userData.espalda = Number.isFinite(espalda) ? espalda : -0.15;
  try { cabezaQueMira(geo, mat, m, suelo); } catch (e) { console.warn('botillero cabeza', e); }
  return m;
}
// (y la cabeza, que sigue el juego: el autor, 26 nov, «me gustaría que los botilleros siguieran el juego con la cabeza»,
// después de «las cabezas van girando… tienen que tener una posición normal y mirar el juego» y «movimientos humanos,
// coherentes y lógicos». Solo gira la cabeza sobre el cuello, como lo haría su hueso: lo que queda por encima del cuello
// (la parte más estrecha entre los hombros y la cabeza) gira entero y el cuello, en 6 cm, de poco a nada, para que la
// piel siga unida. El cuerpo, quieto. Cuánto gira y cómo, en mueveBotillero)
function cabezaQueMira(geo, mat, m, suelo) {
  const A = geo.attributes.position, n = A.count; let top = -Infinity;
  for (let i = 0; i < n; i++) top = Math.max(top, A.getY(i));
  const H = top - suelo; let cuello = null, ancho = Infinity;
  for (let y = suelo + 0.55 * H; y < suelo + 0.85 * H; y += 0.005) {   // (el cuello: el corte más estrecho de lado a lado)
    let lo = Infinity, hi = -Infinity, sx = 0, sz = 0, k = 0;
    for (let i = 0; i < n; i++) { const vy = A.getY(i); if (Math.abs(vy - y) > 0.006) continue; const x = A.getX(i); lo = Math.min(lo, x); hi = Math.max(hi, x); sx += x; sz += A.getZ(i); k++; }
    if (k > 6 && hi - lo < ancho) { ancho = hi - lo; cuello = new THREE.Vector3(sx / k, y, sz / k); }
  }
  if (!cuello) return;
  const w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = THREE.MathUtils.smoothstep(A.getY(i), cuello.y - 0.03, cuello.y + 0.03);
  geo.setAttribute('aCab', new THREE.BufferAttribute(w, 1));
  const U = { uCabG: { value: new THREE.Vector2() }, uCabP: { value: cuello } }, antes = mat.onBeforeCompile;
  mat.onBeforeCompile = function (sh, r) { antes?.call(this, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aCab; uniform vec2 uCabG; uniform vec3 uCabP;
mat3 cabRot(vec2 g) { float cy = cos(g.x), sy = sin(g.x), cp = cos(g.y), sp = sin(g.y);
  return mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cp, -sp, 0., sp, cp); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat3 cabR = cabRot(uCabG * aCab); objectNormal = cabR * objectNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = uCabP + cabR * (transformed - uCabP);');
  };
  const clave = mat.customProgramCacheKey?.bind(mat); mat.customProgramCacheKey = () => (clave ? clave() : '') + '|cabeza';
  m.userData.cabeza = { U, cuello, yaw: 0, pitch: 0 };
}
// LOS BOTILLEROS NUEVOS, SENTADOS DE VERDAD (12 dic 2026; el autor: «quiero que diseñes… los botilleros en Meshy y que tengan sus propias
// animaciones»; «aprovechar las animaciones de Meshy para rehacer aplausos»). En Herri Pilota, cada botillero es su modelo de Meshy
// (pelota/botilleroRetrato.js, meshy) y, sentado, no una postura fija: otra copia del mismo modelo con su «Chair Sit Idle» de Meshy (Sienta),
// que respira y se mueve en la silla; aplaude sentado cuando su pelotari gana el tanto y, alguna vez, se lleva las manos a la cabeza cuando
// lo pierde (reaccionaBotilleros). Se coloca en su silla con sus huesos: las caderas, a 6 cm por delante del centro del asiento —el respaldo
// queda a un palmo—, y lo de debajo de los muslos, encima del tablero (ASIENTO_Y, que en Herri Pilota es de 44 cm, como una silla de verdad)
// CADA BOTILLERO, SU CARÁCTER (el autor, 14 dic 2026: «que no vayan a la par. Que cada uno tenga su propia personalidad»). Antes los dos se
// sentaban con su «Sentado» empezando en el mismo instante y hacían lo mismo a la vez, como en espejo; y aplaudían o se lamentaban en el mismo
// fotograma. Ahora cada uno: ritmo, el compás de su animación sentado (cada uno, además, en su punto del clip); cabeza, lo deprisa que sigue la
// pelota; tarda, cuánto tarda en reaccionar a un tanto (s); aplaude, cuánto dura su aplauso (s); y lamenta, las ganas de lamentarse cuando su
// pelotari no lo hace él mismo. Patxi, de ataque, enérgico; Koldo, el veterano, tranquilo y de pocos gestos; Arantxa, la rápida, viva; Nekane,
// atenta y de reacción justa; Ainhoa, la que piensa, pausada
const CARACTER = {
  botillero_patxi: { ritmo: 1.08, cabeza: 4.2, tarda: 0.12, aplaude: 3.3, lamenta: 0.45 },
  botillero_koldo: { ritmo: 0.84, cabeza: 2.0, tarda: 0.55, aplaude: 2.2, lamenta: 0.2 },
  botillero_arantxa: { ritmo: 1.13, cabeza: 4.6, tarda: 0.05, aplaude: 3.3, lamenta: 0.4 },
  botillero_nekane: { ritmo: 0.97, cabeza: 3.2, tarda: 0.3, aplaude: 2.9, lamenta: 0.33 },
  botillero_ainhoa: { ritmo: 0.9, cabeza: 2.6, tarda: 0.42, aplaude: 2.6, lamenta: 0.28 },
};
const caracterDe = (nombre) => CARACTER[nombre] || { ritmo: 0.9 + Math.random() * 0.2, cabeza: 2.4 + Math.random() * 2, tarda: Math.random() * 0.5, aplaude: 3, lamenta: 0.34 };
const _sb = new THREE.Vector3(), _sc = new THREE.Vector3();
async function sentadoNuevo(nombre, g, b, yaw) {
  const rig = new GlbRig(await loadMeshy(nombre, true), nombre), o = rig.obj;
  o.traverse(x => { if (x.isMesh && x.material) x.material = Array.isArray(x.material) ? x.material.map(m => m.clone()) : x.material.clone(); });
  o.position.copy(g.localToWorld(new THREE.Vector3(b.x, 0, b.z))); o.rotation.y = yaw + MIRA_SENTADO;
  // (la postura se mide ya sentado del todo: el clip entra con un fundido y, en el primer instante, las caderas aún estaban de pie)
  const K = caracterDe(nombre); rig.char.ritmo = K.ritmo; rig.char.desfase = true; o.userData.caracter = K;
  rig.char.hold('Sienta'); for (let i = 0; i < 24; i++) rig.update(0.05, 0, true, 0); o.updateMatrixWorld(true);
  const H = {}; o.traverse(x => { if (x.isBone) for (const k of ['LeftUpLeg', 'RightUpLeg']) if (!H[k] && new RegExp(k + '$').test(x.name)) H[k] = x; });
  if (!H.LeftUpLeg || !H.RightUpLeg) return null;
  const cad = H.LeftUpLeg.getWorldPosition(_sb).add(H.RightUpLeg.getWorldPosition(_sc)).multiplyScalar(0.5);
  // (medio muslo de grueso por debajo de la articulación de la cadera, a la escala de cada uno)
  const grueso = 0.08 * (o.userData.H || 1.75) / 1.75, meta = g.localToWorld(new THREE.Vector3(b.x + 0.06, ASIENTO_Y + grueso + 0.005, b.z));
  o.position.add(meta.sub(cad)); o.updateMatrixWorld(true);
  o.name = 'botillero-sentado'; o.userData.rig = rig; return o;
}
async function makeBotilleros(G, C, pairs) {
  const g = C.group; g.updateMatrixWorld(true);
  const S = sillasDe(C.contra ?? 2.6, pairs), yaw = new THREE.Euler().setFromQuaternion(g.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
  // (el del rival, otra persona que el tuyo, una distinta cada día)
  const tuyo = botilleroTuyo(), otros = BOTILLEROS.filter(b => b.persona !== tuyo.persona);
  const suyo = otros.length ? otros[(Date.now() / 86400000 | 0) % otros.length] : tuyo;
  const out = [];
  for (const [lado, B, s] of [['you', tuyo, -1], ['rival', suyo, 1]]) {
    const nombre = PILOTA_APP && B.meshy && BOTILLEROS_NUEVOS.includes(B.meshy) ? B.meshy : B.persona, nuevo = nombre !== B.persona;
    const r = new GlbRig(await loadMeshy(nombre, true), nombre); r.char.vary = true; r.caracter = caracterDe(nombre);   // (de pie, su quieto y su hablar, cada uno desde su punto)
    const p = S.pie[lado], pel = S[lado], b = S.bot[lado];
    r.pie = g.localToWorld(new THREE.Vector3(p.x, 0, p.z));
    r.yawMira = yaw + Math.atan2(pel.x - p.x, pel.z - p.z);
    // (para la charla entre tantos, charlaBotillero: dónde se levanta —delante de su silla, de cara a la cancha— y si hay
    // contracancha donde esperar a su pelotari junto a la raya sin pisar la cancha; por parejas, no)
    r.bz = b.z; r.conRaya = !pairs && (C.contra ?? 2.6) >= 1.2; r.yawSilla = yaw + MIRA_SENTADO;
    r.silla = g.localToWorld(new THREE.Vector3(b.x - 0.32, 0, b.z));
    r.obj.name = 'botillero-' + lado; r.obj.userData.modelo = nombre; r.modelo = nombre; r.datos = B; r.lado = lado;
    r.obj.position.copy(r.pie); r.obj.visible = false; r.viene = false;
    // (sus materiales, solo suyos: al levantarse y al sentarse se funde con su figura sentada, y la de la grada no debe notarlo)
    r.obj.traverse(o => { if (o.isMesh && o.material) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
    G.scene.add(r.obj);
    // (y sentado en su silla, de cara a la cancha: el respaldo queda a 0,19 detrás del centro del asiento)
    // (ya con su postura —la espalda y las manos en los muslos— al entrar en la escena: entraba con la de la animación en bruto y, a la
    // primera imagen del partido con él a la vista, los brazos le daban un salto de 35 cm. 22 dic 2026, tools/prueba-ritmo.mjs, R5)
    if (nuevo) try { const m = await sentadoNuevo(nombre, g, b, yaw); if (m) { m.name = 'botillero-sentado-' + lado; r.sentado = m; r.sentadoRig = m.userData.rig; enderezaSentado(r, null, 1 / 60); G.scene.add(m); } else console.warn('botillero nuevo: sin huesos de las piernas', nombre); } catch (e) { console.warn('botillero sentado', e); }
    else try { const m = await sentadoBotillero(B.persona);
      if (m) { m.name = 'botillero-sentado-' + lado; m.position.copy(g.localToWorld(new THREE.Vector3(b.x + 0.1775 + m.userData.espalda, -m.userData.suelo, b.z))); m.rotation.y = yaw + MIRA_SENTADO; G.scene.add(m); r.sentado = m; }
      else console.warn('botillero: sin postura de sentado para', B.persona); } catch (e) { console.warn('botillero sentado', e); }
    // (y sus gestos, despacio y seguidos: al hablar, el clip a un 70 % y los cambios de uno a otro en medio segundo. El autor, 16 dic 2026, con
    // su vídeo del botillero explicándole la jugada: «no quiero movimientos rápidos y robóticos… lentos, continuados, fluidos»)
    for (const c of [r.char, r.sentadoRig?.char]) if (c) { c.fadeK = 2.5; c.clipExtras.Talk = { ...(c.clipExtras.Talk || {}), rate: 0.7 }; }
    out.push(r);
  }
  return out;
}
const quitaBotillero = (r) => { r.obj.parent?.remove(r.obj); r.dispose?.(); const m = r.sentado; if (m) { m.parent?.remove(m); if (r.sentadoRig) r.sentadoRig.dispose?.(); else { m.geometry.dispose(); m.material.dispose(); } } };
// (el botillero nuevo sentado: su animación de Meshy en cada fotograma, mientras se le ve)
// (Y SOLO SI LA CÁMARA LO VE —21 dic 2026; el autor: «Podemos optimizar la velocidad del juego?»—: su animación y su postura —la espalda,
// los brazos y los dedos, que se rehacen hueso a hueso— eran la parte más cara de la lógica de cada fotograma y se hacían también con él
// fuera de la imagen, casi todo el partido. Fuera de cámara se queda como está y, al volver a verse, sigue desde ahí; la reacción que
// espera su momento sí corre. Con un margen de 1,3 m alrededor del cuerpo, para que no se le vea quieto en el borde)
const _vsF = new THREE.Frustum(), _vsM = new THREE.Matrix4(), _vsS = new THREE.Sphere();
const seVeSentado = (m) => { const c = camManos; if (!c?.projectionMatrix || !m) return true; _vsM.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); _vsF.setFromProjectionMatrix(_vsM);
  m.getWorldPosition(_vsS.center); _vsS.center.y += 0.7; _vsS.radius = 1.3; return _vsF.intersectsSphere(_vsS); };
// (siempre: mientras se levanta o se sienta —transicionSentado, que se pone encima de esta postura—, se rehace aunque su silla quede fuera: con el cuerpo ya
// asomando por el borde, la postura no se rehacía y el movimiento de levantarse se sumaba sobre sí mismo, 13° de espalda en cada imagen. 22 dic 2026,
// tools/prueba-ritmo.mjs, R5)
const vivoSentado = (a, dt, bola = null, siempre = false) => { if (a.sentadoRig && a.sentado?.visible) {
  // (la reacción que espera su momento: reaccionaBotilleros)
  const P = a.pendiente; if (P && (P.t -= dt) <= 0) { a.pendiente = null; const c = a.sentadoRig.char; if (!/^(Aplaude|Lamenta)$/.test(c.oneShot?.name || '')) c.playOnce(P.g, P.d, false, 'Sienta'); }
  if (!siempre && !seVeSentado(a.sentado)) return;
  a.sentadoRig.update(dt, 0, true, 0); enderezaSentado(a, bola, dt); } };
// LOS BOTILLEROS, SENTADOS NORMAL (13 dic 2026; el autor: «No entiendo muy bien la postura de los botilleros así como medio agachada… quiero que se
// sienten normal, no que se sienten agachados»). El «Chair Sit Idle» de Meshy los dejaba echados hacia delante, con los codos casi en las rodillas.
// Encima de la animación, en cada fotograma: el tronco, a plomo y un poco hacia atrás, contra el respaldo (los tres huesos de la espalda, a partes
// iguales); la cabeza, como la tenía; y los brazos, con su misma caída, hasta los muslos. Y la cabeza sigue la pelota, como la de los botilleros de
// antes (sigueBola): hasta 60° a los lados y un poco arriba o abajo, con retraso y sin saltos; mientras aplaude o se lamenta, no
const _eA = new THREE.Vector3(), _eB = new THREE.Vector3(), _eF = new THREE.Vector3(), _eR = new THREE.Vector3(), _eD = new THREE.Vector3(), _eQ = new THREE.Quaternion(), _eQ2 = new THREE.Quaternion(), _eU = new THREE.Vector3(0, 1, 0);
// (hijos: false, sin recolocar todo lo que cuelga del hueso; para dar varios giros seguidos y recolocarlo una vez al final. Lo que se lee por el camino con
// getWorldPosition y getWorldQuaternion está bien igual: suben ellas solas hasta la raíz)
function giraMundo(b, eje, ang, hijos = true) { if (!b || !ang) return; b.parent.getWorldQuaternion(_eQ).invert(); _eD.copy(eje).applyQuaternion(_eQ).normalize(); b.quaternion.premultiply(_eQ2.setFromAxisAngle(_eD, ang)); if (hijos) b.updateMatrixWorld(true); }
// (hacia dónde apuntan los dedos —de la muñeca a los nudillos del corazón— y hacia dónde mira la palma de una mano, en el mundo)
const _pA = new THREE.Vector3(), _pB = new THREE.Vector3(), _pC = new THREE.Vector3(), _pM = new THREE.Matrix4(), _pQ = new THREE.Quaternion(), _pQ2 = new THREE.Quaternion();
function manoEjes(M, dedos, palma) {
  M.ha.getWorldPosition(_pA); M.mid.getWorldPosition(dedos).sub(_pA).normalize();
  M.idx.getWorldPosition(_pB); M.pin.getWorldPosition(_pC); _pB.sub(_pC);
  palma.crossVectors(dedos, _pB).normalize(); if (M.der) palma.negate();
}
const base3 = (x, y, q) => { const X = x.clone().normalize(), Y = y.clone().addScaledVector(X, -y.dot(X)).normalize(), Z = new THREE.Vector3().crossVectors(X, Y); return q.setFromRotationMatrix(_pM.makeBasis(X, Y, Z)); };
// LA MANO, ADONDE TOCA (13 dic 2026, noche; el autor: «posiciones humanas normales y biomecánicas también normales»): la palma hacia palmaT y,
// si se da, los dedos hacia dedosT. Lo que es girar alrededor del antebrazo lo hace el antebrazo —la pronación y la supinación: una muñeca de
// verdad no gira sobre sí misma— y el resto, doblar la muñeca, poco. M: { fo, ha, idx, mid, pin, der }; w: cuánto
function ponMano(M, palmaT, dedosT, w, tope = 1.1) {
  if (!(w > 0.001) || !M.fo || !M.ha || !M.idx || !M.mid || !M.pin) return;
  const D = new THREE.Vector3(), P = new THREE.Vector3();
  M.fo.getWorldPosition(_pA); M.ha.getWorldPosition(_pB); const ax = _pB.clone().sub(_pA).normalize();
  manoEjes(M, D, P);
  const pc = P.clone().addScaledVector(ax, -P.dot(ax)), pt = palmaT.clone().addScaledVector(ax, -palmaT.dot(ax));
  if (pc.lengthSq() > 1e-6 && pt.lengthSq() > 1e-6) { pc.normalize(); pt.normalize(); const ang = Math.atan2(ax.dot(_pC.crossVectors(pc, pt)), pc.dot(pt)); giraMundo(M.fo, ax, THREE.MathUtils.clamp(ang, -1.7, 1.7) * w); }
  if (!dedosT) return;
  manoEjes(M, D, P); base3(D, P, _pQ); base3(dedosT, palmaT, _pQ2); _pQ2.multiply(_pQ.invert());
  const k = Math.min(1, tope / Math.max(1e-4, 2 * Math.acos(Math.min(1, Math.abs(_pQ2.w))))) * w;   // (la muñeca, como mucho unos 63° —tope—)
  _pQ.identity().slerp(_pQ2, k); M.ha.getWorldQuaternion(_pQ2); _pQ2.premultiply(_pQ); M.ha.parent.getWorldQuaternion(_pQ).invert(); M.ha.quaternion.copy(_pQ.multiply(_pQ2)); M.ha.updateMatrixWorld(true);
}
// (los dedos de una mano que descansa: cada dedo, hacia donde apuntaba en el plano de la palma y curvado hacia ella poco a poco —CURVA_DEDO
// y CASCADA—; el pulgar, aparte. M: el de ponMano)
const _dA = new THREE.Vector3(), _dB = new THREE.Vector3(), _dC = new THREE.Vector3(), _dP = new THREE.Vector3(), _dQ = new THREE.Quaternion(), _dQ2 = new THREE.Quaternion(), _dT = new THREE.Vector3(), _dS = new THREE.Vector3();
// (la curva de cada dedo, acumulada falange a falange: un poco en el nudillo y más en la del medio, como una mano que descansa; y cada
// dedo algo más doblado que el de al lado, del índice al meñique —la cascada de la mano en reposo—. Lejos de los topes de cada
// articulación: el nudillo dobla hasta 90-100°, la del medio 110-130° y la de la punta 45-90°, y ninguna se dobla hacia atrás (R.
// Cailliet, «Anatomía funcional, biomecánica», fig. 5.47, que mandó el autor el 14 dic 2026, noche)
const CASCADA = { Index: 0, Middle: 0.03, Ring: 0.06, Pinky: 0.1 };
const CURVA_DEDO = [0.1, 0.3, 0.44], CURVA_PULGAR = [0.32, 0.2, 0.26], _dQP = new THREE.Vector3();
const ABANICO = { Index: 0.06, Middle: 0, Ring: -0.04, Pinky: -0.09 }, JUNTA_DEDOS = 1, _dJ = new THREE.Vector3();   // (rad, hacia el índice +; y cuánto se juntan)
function dedosSueltos(M, w, kc = 1) {
  if (!(w > 0.001) || !M.ha || !M.mid || !M.idx || !M.pin) return;
  // (LA MANO, RECOLOCADA UNA VEZ —28 dic 2026; el autor: «El juego tiene que ir súper fluido»—: cada falange preguntaba cuatro veces dónde está, y cada
  // vez se subía hasta la raíz del cuerpo recolocando los diez huesos de encima, que no se han movido. Con la mano al día al empezar, y cada hueso
  // recolocado al girarlo, basta con leerlo: sale lo mismo, bit a bit)
  M.ha.updateWorldMatrix(true, true);
  manoEjes(M, _dA, _dP);   // (_dP: hacia donde mira la palma)
  // (y el pulgar, junto al índice y abierto unos 40°, casi en el plano de la palma: colgaba 40° por debajo, se metía en el costado del
  // muslo y la mano entera subía para no meterlo —medido en la malla de Patxi: la yema, a 10 cm por debajo de la muñeca—)
  const ladoP = _dB.setFromMatrixPosition(M.idx.matrixWorld).sub(_dC.setFromMatrixPosition(M.pin.matrixWorld)), dirP = _dQP.copy(_dA).addScaledVector(_dP, -_dA.dot(_dP)).normalize();
  ladoP.addScaledVector(_dP, -ladoP.dot(_dP)).normalize(); dirP.multiplyScalar(0.77).addScaledVector(ladoP, 0.64).normalize();
  // (Y LOS DEDOS, JUNTOS —16 dic 2026; el autor, con su captura de Patxi sentado: «la postura corporal no es muy real ni muy normal»—: cada dedo
  // seguía hacia donde lo abría la animación, en abanico, y las manos parecían garras. Ahora van casi juntos, hacia donde apunta la mano, con el
  // poco abanico de una mano que descansa —ABANICO, hacia el índice o hacia el meñique—)
  const ejeM = new THREE.Vector3().copy(_dA).addScaledVector(_dP, -_dA.dot(_dP)).normalize(), ladoJ = ladoP.clone();   // (ladoP es _dB, que el bucle reutiliza: su copia)
  for (const b1 of M.ha.children) {
    if (!b1.isBone) continue;
    if (/Thumb/.test(b1.name)) { let b = b1; for (let k = 0; k < 3 && b; k++) { const c = b.children.find(x => x.isBone); if (!c) break;
      _dB.setFromMatrixPosition(b.matrixWorld); _dC.setFromMatrixPosition(c.matrixWorld); const d = _dC.sub(_dB).normalize(), kp = typeof kc === 'object' ? (kc.Thumb ?? 1) : kc, quiere = _dB.copy(dirP).multiplyScalar(Math.cos(CURVA_PULGAR[k] * kp)).addScaledVector(_dP, Math.sin(CURVA_PULGAR[k] * kp));
      _dQ.setFromUnitVectors(d, quiere); _dQ2.identity().slerp(_dQ, w);
      b.matrixWorld.decompose(_dT, _dQ, _dS); _dQ.premultiply(_dQ2); b.parent.matrixWorld.decompose(_dT, _dQ2, _dS); _dQ2.invert(); b.quaternion.copy(_dQ2.multiply(_dQ)); b.updateMatrixWorld(true); b = c; }
      continue; }
    let b = b1;
    for (let k = 0; k < 3 && b; k++) {
      const c = b.children.find(x => x.isBone); if (!c) break;
      _dB.setFromMatrixPosition(b.matrixWorld); _dC.setFromMatrixPosition(c.matrixWorld); const d = _dC.sub(_dB).normalize();
      if (k === 0) { _dA.copy(d).addScaledVector(_dP, -d.dot(_dP)); if (_dA.lengthSq() < 1e-6) break; _dA.normalize();   // (el dedo, en el plano de la palma)
        const ab = ABANICO[DEDO(b1.name)]; if (ab != null) _dA.lerp(_dJ.copy(ejeM).multiplyScalar(Math.cos(ab)).addScaledVector(ladoJ, Math.sin(ab)), JUNTA_DEDOS).normalize(); }
      const cu = (CURVA_DEDO[k] + (k + 1) * (CASCADA[/(Index|Middle|Ring|Pinky)/.exec(b1.name)?.[1]] || 0)) * (typeof kc === 'object' ? (kc[DEDO(b1.name)] ?? 1) : kc);
      const quiere = _dB.copy(_dA).multiplyScalar(Math.cos(cu)).addScaledVector(_dP, Math.sin(cu));
      _dQ.setFromUnitVectors(d, quiere); _dQ2.identity().slerp(_dQ, w);
      b.matrixWorld.decompose(_dT, _dQ, _dS); _dQ.premultiply(_dQ2); b.parent.matrixWorld.decompose(_dT, _dQ2, _dS); _dQ2.invert(); b.quaternion.copy(_dQ2.multiply(_dQ)); b.updateMatrixWorld(true);
      b = c;
    }
  }
}
// (cuánto se mete cada mano en los muslos, en metros: con la malla ya deformada por los huesos, el vértice de la mano que más entra en
// cualquiera de los dos. La tela del muslo, trozo a trozo —16 franjas a lo largo y 32 ángulos alrededor—, a la distancia del eje que tiene
// la mitad de sus vértices: sin lo que sobresale —el chaleco de Koldo que cae sobre el regazo— y sin tomar los costados por la parte de
// arriba —los vaqueros anchos de Patxi, más anchos que altos—; con cualquiera de las dos cosas, la mano se quedaba en el aire)
// LA PIEL, PARA QUE LAS MANOS NO SE METAN EN EL CUERPO (14 dic 2026, noche; el autor: «las manos de la botillera atraviesan las piernas.
// Esto no puede ocurrir… Las manos deben estar perfectas»). La de antes medía el muslo como un tubo —el radio medio de cada rebanada— y con los
// vaqueros anchos se quedaba corta: a la botillera del rival le entraban el anular y el meñique 5 cm en la pierna, y a los jueces el pulgar en
// el muslo al dejar caer los brazos. Ahora, como en la cabeza: los puntos de la piel —cadera, muslos y tronco— con hacia dónde mira cada uno, y
// cada punto de la mano por detrás de la piel más cercana está dentro. Cada punto, pegado a su hueso (el que más lo mueve): así, al medir,
// basta con llevarlo con su hueso, sin volver a deformar la malla
const _kV = new THREE.Vector3(), _kN = new THREE.Vector3(), _kM = new THREE.Matrix4(), _kQ = new THREE.Quaternion(), PIEL_C = 0.06;   // (casillas de 6 cm: con las de al lado, todo lo que queda a menos de 6 cm —antes, de 3 cm y dos a cada lado: 125 casillas por punto en vez de 27—)
const DEDO = (n) => /Thumb/.test(n) ? 'Thumb' : /Index/.test(n) ? 'Index' : /Middle/.test(n) ? 'Middle' : /Ring/.test(n) ? 'Ring' : /Pinky/.test(n) ? 'Pinky' : 'palma';
// (la normal de un punto de la malla ya deformada, con sus huesos: la de la malla, no la de sus triángulos —en las de Meshy algunos están del revés y
// la piel parecía mirar hacia dentro—)
const _kM2 = new THREE.Matrix4(), _kN2 = new THREE.Vector3(), _kN3 = new THREE.Vector3();
function normalPiel(m, i, out) {
  const g = m.geometry, sk = m.skeleton, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, na = g.attributes.normal; if (!na) return null;
  _kN2.fromBufferAttribute(na, i).transformDirection(m.bindMatrix); out.set(0, 0, 0);
  for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (!w) continue; const bi = si.getComponent(i, k); _kM2.multiplyMatrices(sk.bones[bi].matrixWorld, sk.boneInverses[bi]); out.addScaledVector(_kN3.copy(_kN2).transformDirection(_kM2), w); }
  return out.transformDirection(m.bindMatrixInverse).transformDirection(m.matrixWorld);
}
// (UNA VEZ POR MODELO Y SIN DEFORMAR LA MALLA —21 dic 2026; el autor: «El juego tiene que ir súper fluido»—. Antes, la primera vez que cada
// personaje la necesitaba, en mitad del partido, se deformaba la malla entera punto por punto —100.000 en los pelotaris— y la imagen se
// paraba de 50 a 150 ms. Ahora cada punto va en los ejes de su hueso desde la postura de origen —la de la malla, con bindMatrix y la
// inversa del hueso—, que es lo mismo para los puntos que mueve un solo hueso y casi lo mismo para los demás; y como no depende de la
// postura, se guarda por malla —pielDeMalla— y todos los personajes con ese modelo la comparten, en este partido y en los siguientes)
const pielDeMalla = new WeakMap();
function pielBase(m) {
  let B = pielDeMalla.get(m.geometry); if (B !== undefined) return B;
  const sk = m.skeleton, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pa = g.attributes.position, na = g.attributes.normal;
  if (!si || !sw || !pa || !na) { pielDeMalla.set(g, null); return null; }
  const mats = sk.boneInverses.map(bi => new THREE.Matrix4().multiplyMatrices(bi, m.bindMatrix)), cuerpo = [], mano = { Left: [], Right: [] }, N = pa.count;
  for (let i = 0; i < N; i++) { let bj = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bj = si.getComponent(i, k); } } const b = sk.bones[bj]; if (!b) continue; const n = b.name;
    const es = /Hand/.test(n) ? 2 : /Hips|UpLeg|Leg$|Spine/.test(n) && !/Arm|Shoulder|Head|Neck/.test(n) ? 1 : 0; if (!es) continue;
    const p = new THREE.Vector3().fromBufferAttribute(pa, i).applyMatrix4(mats[bj]);
    if (es === 2) { mano[/Left/.test(n) ? 'Left' : 'Right'].push({ j: bj, p, f: DEDO(n) }); continue; }
    cuerpo.push({ j: bj, p, n: new THREE.Vector3().fromBufferAttribute(na, i).transformDirection(mats[bj]) }); }
  // (un punto por cada centímetro de piel —los de las mallas de Meshy están mucho más juntos—; en metros, con la escala de los huesos de este
  // personaje, que es la de todos los que llevan el modelo)
  const escB = new Map(), escDe = (j) => { let e = escB.get(j); if (e == null) escB.set(j, e = sk.bones[j].matrixWorld.getMaxScaleOnAxis() || 1); return e; };
  const ralo = (L, paso) => { const vistos = new Set(); return L.filter(x => { const q = paso / escDe(x.j), k = x.j + ':' + Math.round(x.p.x / q) + ',' + Math.round(x.p.y / q) + ',' + Math.round(x.p.z / q); if (vistos.has(k)) return false; vistos.add(k); return true; }); };
  B = { cuerpo: ralo(cuerpo, 0.01), mano: { Left: ralo(mano.Left, 0.008), Right: ralo(mano.Right, 0.008) } };
  pielDeMalla.set(g, B); return B;
}
function pielCuerpo(o) {
  if (o.userData._piel !== undefined) return o.userData._piel;
  o.updateMatrixWorld(true); const cu = [], mn = { Left: [], Right: [] };
  o.traverse(m => { if (!m.isSkinnedMesh || !m.skeleton) return; const B = pielBase(m); if (!B) return; const bs = m.skeleton.bones;
    for (const c of B.cuerpo) if (bs[c.j]) cu.push({ b: bs[c.j], p: c.p, n: c.n });
    for (const lado of ['Left', 'Right']) for (const h of B.mano[lado]) if (bs[h.j]) mn[lado].push({ b: bs[h.j], p: h.p, f: h.f }); });
  if (cu.length < 100 || !mn.Left.length) return (o.userData._piel = null);
  // (los puntos, por huesos, con su centro y lo que abarcan, para saltarse los que quedan lejos de las manos; y el giro, una vez por hueso)
  const grupos = new Map(); cu.forEach((c, k) => { let G = grupos.get(c.b); if (!G) grupos.set(c.b, G = { b: c.b, k: [], c: new THREE.Vector3(), r: 0 }); G.k.push(k); G.c.add(c.p); });
  for (const G of grupos.values()) { G.c.multiplyScalar(1 / G.k.length); for (const k of G.k) G.r = Math.max(G.r, cu[k].p.distanceTo(G.c)); }
  return (o.userData._piel = { cuerpo: cu, mano: mn, grupos: [...grupos.values()], P: new Float32Array(cu.length * 3), N: new Float32Array(cu.length * 3), grid: new Map() });
}
// (LA PIEL DE CADA FIGURA, HECHA AL CARGAR —25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—. Se hacía la primera vez
// que hacía falta, en mitad del partido: medido, entre 30 y 70 ms de imagen parada por figura —un botillero al enderezarse, un pelotari al acabar un
// tanto, un juez al sostener la pelota—, repartidos por los primeros minutos. Ahora, con la carga, cuando se compilan sus materiales; y de paso, los
// puntos de las manos con que el botillero sentado mide su aplauso —grosorManos— y el mapa de su cabeza, para las manos que se apoyan en ella
// —mapaCabeza: 20 ms la primera vez—. Lo que no se pueda preparar aquí, se hace al usarlo, como antes.
// __pielTarde: como antes)
function preparaPiel(...L) {
  if (globalThis.__pielTarde) return;
  for (const o of L) { if (!o) continue; try { pielCuerpo(o); const E = o.userData.endereza; if (E?.LeftHand && E.RightHand) grosorManos(o, E); if (E?.Head) mapaCabeza(o, E.Head); } catch (e) { /* al usarla */ } }
}
const _kW8 = new THREE.Vector3(), _kP = new THREE.Vector3(), _kS = new THREE.Vector3(), _kMin = new THREE.Vector3(), _kMax = new THREE.Vector3(), _kH = new THREE.Vector3();
// (cuánto se mete cada parte de cada mano —la palma y cada dedo, en metros— y hacia dónde sacarla: out[lado] = { palma, Thumb, Index…, dir })
// (16 dic 2026, «ahora va muy lento»: era el 38 % del tiempo de cálculo del partido. Ya no se fuerza a recalcular todo el esqueleto
// —valen las posiciones de la imagen anterior, que la corrección es lenta— y se mide la mitad de veces)
// (y solo si está cerca de la cámara —a menos de 8 m—: más lejos, dos centímetros de mano dentro del muslo no llegan a un punto de la imagen;
// se queda con la corrección que tenía. camManos: la cámara del partido, pelotaTick)
// (LA CÁMARA DE VERDAD —25 dic 2026—: camManos era G.camera, y a la altura del paso en que se mide —dentro de match.update— G.camera todavía es la
// del juego de fuera, a 9,5 m de la del partido: «cerca» y «lejos» se decidían con una cámara que no dibuja nada. Ahora, el sitio de la cámara del
// partido al acabar el paso anterior, guardado aparte. __lodAntes: como antes)
let camManos = null; const camManosP = { position: new THREE.Vector3(), projectionMatrix: new THREE.Matrix4(), matrixWorldInverse: new THREE.Matrix4(), k: 0 }, MANOS_PX = 240;
const _kCajas = [new THREE.Box3(), new THREE.Box3()], REJ_MAX = 24, REJ_C = 0.03;
// (las tablas de la medida, las mismas para todas las figuras —solo mide una a la vez—: la rejilla de cada mano y los puntos de las manos)
const REJ = [0, 1].map(() => ({ st: new Int32Array(REJ_MAX ** 3 + 1), cur: new Int32Array(REJ_MAX ** 3), cel: new Int32Array(1024), k: new Int32Array(1024), it: new Int32Array(1024), n: 0, nx: 0, ny: 0, nz: 0, x0: 0, y0: 0, z0: 0 }));
// (LOS PUNTOS DE LAS MANOS, CON TODA SU PRECISIÓN —26 dic 2026; tools/prueba-fluido.mjs, U5, falló una vez de cada cuatro puertas: 1 parte de 2.880, 0,33 mm—. Aquí
// se guardaban redondeados a siete cifras —una micra a 15 m del origen— y la medida de antes los usa sin redondear: entre dos puntos de piel casi a la misma
// distancia, cada medida podía quedarse con uno distinto, y cada uno con su normal. Y a igual distancia exacta —los puntos repetidos de las costuras—, el de
// número más bajo en las dos, no «el primero que salga», que depende del orden en que se recorre. __manosW32: como antes)
let REJ_W = new Float64Array(3 * 2048), REJ_W32 = null;
// (MUCHO MÁS BARATA, Y MIDE LO MISMO —26 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—. Medido con el perfil: de 8 a
// 36 ms cada medida, con la imagen parada ese rato; un juez o un botillero en primer plano la pide dos o tres veces por segundo. Cada mano tiene 1.500
// puntos, y para cada uno se miraban todos los puntos de piel de las 27 casillas de 6 cm de alrededor —varios cientos, y con las manos apoyadas en
// los muslos, más—, sacándolos de un mapa de listas que se hacía de nuevo en cada medida. Ahora:
//  · una caja por mano, con 7 cm de margen, y de cada trozo de piel solo los puntos que caen en ella: con una sola caja para las dos, con los brazos
//    caídos, entraba el cuerpo entero;
//  · en cada caja, una rejilla de casillas de 3 cm hecha con tablas de números —las mismas para todas las figuras—: la casilla de un punto sale de una
//    resta y una división, sin mapas ni listas nuevas;
//  · y de cada punto de la mano se miran primero las casillas de al lado —toda la piel a 3 cm—; solo si lo más cercano de ahí queda más lejos, o no hay
//    nada, las siguientes, hasta 6 cm. (Con casillas de centímetro y medio y cuatro vueltas se comparaba cinco veces menos, pero tardaba el doble:
//    recorría demasiadas casillas vacías. Medido.)
// El punto de piel más cercano a cada punto de la mano, hasta 6 cm, es el mismo que antes: tools/prueba-fluido.mjs, U5, compara las dos medidas en las
// mismas figuras y posturas —manosDentroMapa— y cuenta las comparaciones. __manosMapa: la de antes)
function manosDentro(o) {
  // (SOLO SI SE VE GRANDE —25 dic 2026—: «cerca» eran 8 m fijos, y medidos a una cámara que no era la del partido. Dos centímetros de mano dentro del
  // muslo se notan si ocupan dos o tres puntos de la imagen: con la figura a menos de MANOS_PX puntos de alto —la del peloteo en un móvil—, ni se mide;
  // en los primeros planos —el sorteo, el descanso, la celebración— y en una pantalla grande, sí. camManos.k: los puntos que mide un metro a un metro)
  if (camManos) { const d2 = o.getWorldPosition(_kW8).distanceToSquared(camManos.position); if (camManos.k ? 1.8 * camManos.k < MANOS_PX * Math.sqrt(d2) : d2 > 64) return null; }
  const S = pielCuerpo(o); if (!S) return null;
  if (globalThis.__manosMapa) return manosDentroMapa(S);
  const t00 = performance.now();
  const { cuerpo, P, N } = S, nC = cuerpo.length, CEL = REJ_C, C2 = _kCajas, mL = S.mano.Left, nL = mL.length, mR = S.mano.Right, nM = nL + mR.length;
  if (REJ_W.length < nM * 3) REJ_W = new Float64Array(nM * 3 + 300);
  if (globalThis.__manosW32 && (!REJ_W32 || REJ_W32.length < nM * 3)) REJ_W32 = new Float32Array(nM * 3 + 300);
  for (const R of REJ) if (R.k.length < nC) { R.k = new Int32Array(nC + 256); R.cel = new Int32Array(nC + 256); R.it = new Int32Array(nC + 256); }
  const W = globalThis.__manosW32 ? REJ_W32 : REJ_W, empate = !globalThis.__manosW32;
  // (cada punto de las manos, en su sitio; y la caja de cada mano, con 7 cm de margen —más de dos casillas—: la piel de más lejos ni se mira)
  for (let i = 0; i < 2; i++) { C2[i].min.set(Infinity, Infinity, Infinity); C2[i].max.set(-Infinity, -Infinity, -Infinity); }
  for (let q = 0; q < nM; q++) { const h = q < nL ? mL[q] : mR[q - nL], B = C2[q < nL ? 0 : 1]; _kH.copy(h.p).applyMatrix4(h.b.matrixWorld); W[q * 3] = _kH.x; W[q * 3 + 1] = _kH.y; W[q * 3 + 2] = _kH.z; B.min.min(_kH); B.max.max(_kH); }
  for (let i = 0; i < 2; i++) { const B = C2[i], G = REJ[i]; B.min.subScalar(0.07); B.max.addScalar(0.07); G.n = 0;
    G.x0 = B.min.x; G.y0 = B.min.y; G.z0 = B.min.z; G.nx = Math.floor((B.max.x - B.min.x) / CEL) + 1; G.ny = Math.floor((B.max.y - B.min.y) / CEL) + 1; G.nz = Math.floor((B.max.z - B.min.z) / CEL) + 1;
    // (una mano que no cabe en la rejilla —más de medio metro de punta a punta; no pasa con una mano de verdad—: con la medida de antes)
    if (!(G.nx > 0 && G.ny > 0 && G.nz > 0) || G.nx > REJ_MAX || G.ny > REJ_MAX || G.nz > REJ_MAX) return manosDentroMapa(S); }
  const fueraDe = (B, v, r) => v.x + r < B.min.x || v.x - r > B.max.x || v.y + r < B.min.y || v.y - r > B.max.y || v.z + r < B.min.z || v.z - r > B.max.z;
  for (const G of S.grupos) { const M = G.b.matrixWorld; M.decompose(_kP, _kQ, _kS); const esc = Math.max(_kS.x, _kS.y, _kS.z);
    _kV.copy(G.c).applyMatrix4(M); const r = G.r * esc, f0 = fueraDe(C2[0], _kV, r), f1 = fueraDe(C2[1], _kV, r);
    if (f0 && f1) continue;
    for (const k of G.k) { const c = cuerpo[k]; _kV.copy(c.p).applyMatrix4(M); const d0 = f0 || fueraDe(C2[0], _kV, 0), d1 = f1 || fueraDe(C2[1], _kV, 0); if (d0 && d1) continue;
      _kN.copy(c.n).applyQuaternion(_kQ);
      P[k * 3] = _kV.x; P[k * 3 + 1] = _kV.y; P[k * 3 + 2] = _kV.z; N[k * 3] = _kN.x; N[k * 3 + 1] = _kN.y; N[k * 3 + 2] = _kN.z;
      for (let i = 0; i < 2; i++) { if (i ? d1 : d0) continue; const R = REJ[i]; R.k[R.n] = k; R.cel[R.n] = (Math.floor((_kV.x - R.x0) / CEL) * R.ny + Math.floor((_kV.y - R.y0) / CEL)) * R.nz + Math.floor((_kV.z - R.z0) / CEL); R.n++; } } }
  // (cada rejilla, ordenada por casillas: dónde empieza cada una —st— y los puntos de piel, uno detrás de otro —it—)
  for (let i = 0; i < 2; i++) { const R = REJ[i], nc = R.nx * R.ny * R.nz, st = R.st, cur = R.cur; st.fill(0, 0, nc + 1); for (let a = 0; a < R.n; a++) st[R.cel[a] + 1]++;
    for (let a = 0; a < nc; a++) { st[a + 1] += st[a]; cur[a] = st[a]; } for (let a = 0; a < R.n; a++) R.it[cur[R.cel[a]]++] = R.k[a]; }
  const out = {}; let comp = 0;
  for (let lado = 0; lado < 2; lado++) { const r = out[lado ? 'Right' : 'Left'] = { palma: 0, Thumb: 0, Index: 0, Middle: 0, Ring: 0, Pinky: 0, dir: new THREE.Vector3() }, R = REJ[lado], st = R.st, it = R.it, ny = R.ny, nz = R.nz;
    if (R.n) for (let q = lado ? nL : 0, e2 = lado ? nM : nL; q < e2; q++) { const x = W[q * 3], y = W[q * 3 + 1], z = W[q * 3 + 2], gx = Math.floor((x - R.x0) / CEL), gy = Math.floor((y - R.y0) / CEL), gz = Math.floor((z - R.z0) / CEL); let mj = -1, dm = 0.0036;
      // (las casillas de al lado: toda la piel a 3 cm. Las tres de cada fila van seguidas en la tabla: se recorren de una vez)
      for (let a = gx - 1; a <= gx + 1; a++) for (let b = gy - 1; b <= gy + 1; b++) { const c0 = (a * ny + b) * nz + gz - 1, i1 = st[c0 + 3];
        for (let i = st[c0]; i < i1; i++) { const j = it[i], d = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2; if (d < dm || (d === dm && j < mj && empate)) { dm = d; mj = j; } } comp += i1 - st[c0]; }
      // (si lo más cercano de ahí queda a más de 3 cm, o no hay nada: también las casillas siguientes, hasta 6 cm —puede haber algo más cerca en ellas—)
      if (mj < 0 || dm >= CEL * CEL) for (let a = gx - 2; a <= gx + 2; a++) for (let b = gy - 2; b <= gy + 2; b++) { const c0 = (a * ny + b) * nz + gz, borde = a === gx - 2 || a === gx + 2 || b === gy - 2 || b === gy + 2;
        // (de las filas de fuera, las cinco casillas; de las de dentro, solo las dos de los extremos: las otras tres ya se han mirado)
        let i0 = st[c0 - 2], i1 = borde ? st[c0 + 3] : st[c0 - 1];
        for (let i = i0; i < i1; i++) { const j = it[i], d = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2; if (d < dm || (d === dm && j < mj && empate)) { dm = d; mj = j; } } comp += i1 - i0;
        if (!borde) { i0 = st[c0 + 2]; i1 = st[c0 + 3]; for (let i = i0; i < i1; i++) { const j = it[i], d = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2; if (d < dm || (d === dm && j < mj && empate)) { dm = d; mj = j; } } comp += i1 - i0; } }
      if (mj < 0) continue; const sd = (x - P[mj * 3]) * N[mj * 3] + (y - P[mj * 3 + 1]) * N[mj * 3 + 1] + (z - P[mj * 3 + 2]) * N[mj * 3 + 2];
      if (sd < -0.002) { const pen = -sd, f = (lado ? mR[q - nL] : mL[q]).f; if (pen > r[f]) r[f] = pen; r.dir.x += N[mj * 3] * pen; r.dir.y += N[mj * 3 + 1] * pen; r.dir.z += N[mj * 3 + 2] * pen; } }
    if (r.dir.lengthSq() > 1e-12) r.dir.normalize(); }
  manosCuenta.comp += comp; manosCuenta.n++; { const ms = performance.now() - t00; manosCuenta.ms += ms; if (ms > manosCuenta.peor) manosCuenta.peor = ms; }
  return out;
}
/** Para las pruebas: las comparaciones de la última medida —punto de la mano con punto de piel— */
const manosCuenta = { comp: 0, n: 0, ms: 0, peor: 0 };
// (la medida de antes del 26 dic 2026 —la piel a 6 cm de cada punto de la mano, en un mapa de listas—, para comparar: __manosMapa)
function manosDentroMapa(S) {
  const { cuerpo, P, N, grid } = S; grid.clear(); const key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
  // (la caja de las dos manos, con 8 cm de margen: los trozos de piel más lejos ni se miran)
  // (UNA CAJA POR MANO —25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—: con una sola caja para las dos, con los brazos
  // caídos la caja iba de una mano a la otra y dentro quedaba el cuerpo entero —la cadera, los dos muslos, el tronco—: se colocaban y se repartían en
  // casillas todos sus puntos, miles, para mirar solo los de junto a cada mano. Y de cada trozo de piel, solo los puntos que caen en la caja de una mano.
  // Mide lo mismo: ningún punto de piel que quede fuera está a 6 cm de un punto de la mano. __manosUnaCaja: como antes)
  const una = !!globalThis.__manosUnaCaja, C2 = _kCajas;
  for (let i = 0; i < 2; i++) { C2[i].min.set(Infinity, Infinity, Infinity); C2[i].max.set(-Infinity, -Infinity, -Infinity); }
  ['Left', 'Right'].forEach((lado, i) => { const B = C2[una ? 0 : i]; for (const h of S.mano[lado]) { _kH.copy(h.p).applyMatrix4(h.b.matrixWorld); B.min.min(_kH); B.max.max(_kH); } });
  for (let i = 0; i < 2; i++) { C2[i].min.subScalar(0.08); C2[i].max.addScalar(0.08); }
  const fueraDe = (B, v, r) => v.x + r < B.min.x || v.x - r > B.max.x || v.y + r < B.min.y || v.y - r > B.max.y || v.z + r < B.min.z || v.z - r > B.max.z;
  for (const G of S.grupos) { const M = G.b.matrixWorld; M.decompose(_kP, _kQ, _kS); const esc = Math.max(_kS.x, _kS.y, _kS.z);
    _kV.copy(G.c).applyMatrix4(M); const r = G.r * esc;
    if (fueraDe(C2[0], _kV, r) && fueraDe(C2[1], _kV, r)) continue;
    for (const k of G.k) { const c = cuerpo[k]; _kV.copy(c.p).applyMatrix4(M); if (!una && fueraDe(C2[0], _kV, 0) && fueraDe(C2[1], _kV, 0)) continue;
      _kN.copy(c.n).applyQuaternion(_kQ);
      P[k * 3] = _kV.x; P[k * 3 + 1] = _kV.y; P[k * 3 + 2] = _kV.z; N[k * 3] = _kN.x; N[k * 3 + 1] = _kN.y; N[k * 3 + 2] = _kN.z;
      const g = key(Math.floor(_kV.x / PIEL_C), Math.floor(_kV.y / PIEL_C), Math.floor(_kV.z / PIEL_C)); let L = grid.get(g); if (!L) grid.set(g, L = []); L.push(k); } }
  const out = {};
  for (const lado of ['Left', 'Right']) { const r = out[lado] = { palma: 0, Thumb: 0, Index: 0, Middle: 0, Ring: 0, Pinky: 0, dir: new THREE.Vector3() };
    for (const h of S.mano[lado]) { _kV.copy(h.p).applyMatrix4(h.b.matrixWorld); const gx = Math.floor(_kV.x / PIEL_C), gy = Math.floor(_kV.y / PIEL_C), gz = Math.floor(_kV.z / PIEL_C); let mj = -1, dm = 0.0036;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = grid.get(key(gx + a, gy + b, gz + c)); if (!L) continue; manosCuenta.comp += L.length; for (const j of L) { const d = (P[j * 3] - _kV.x) ** 2 + (P[j * 3 + 1] - _kV.y) ** 2 + (P[j * 3 + 2] - _kV.z) ** 2; if (d < dm || (d === dm && j < mj && !globalThis.__manosW32)) { dm = d; mj = j; } } }
      if (mj < 0) continue; const sd = (_kV.x - P[mj * 3]) * N[mj * 3] + (_kV.y - P[mj * 3 + 1]) * N[mj * 3 + 1] + (_kV.z - P[mj * 3 + 2]) * N[mj * 3 + 2];
      if (sd < -0.002) { const pen = -sd; if (pen > r[h.f]) r[h.f] = pen; r.dir.x += N[mj * 3] * pen; r.dir.y += N[mj * 3 + 1] * pen; r.dir.z += N[mj * 3 + 2] * pen; } }
    if (r.dir.lengthSq() > 1e-12) r.dir.normalize(); }
  return out;
}
// LA CABEZA POR FUERA, PARA LAS MANOS QUE SE APOYAN EN ELLA (14 dic 2026, noche; el autor: «Las manos deben estar perfectas. Todo debe quedar
// perfecto»). Al lamentarse, el «Sit Hands on Head» de Meshy, hecho para otra cabeza, metía los dedos de Koldo dentro de la boina y de la
// frente, y Arantxa se hundía los puños en los ojos y en las mejillas (medido con rayos sobre su propia malla: hasta 9 cm dentro). Aquí, una vez
// por personaje, la superficie de su cabeza —con el pelo, la boina o lo que lleve—: cuánto mide desde su centro en cada dirección (24 × 48
// sectores de 7,5°, en los ejes del hueso de la cabeza, el más alejado de cada sector, para quedarse siempre por fuera)
const _cV = new THREE.Vector3(), _cW = new THREE.Vector3(), _cM = new THREE.Matrix4(), CAB_NE = 24, CAB_NA = 48;
const cabBin = (d) => { const e = Math.min(CAB_NE - 1, Math.max(0, Math.floor((Math.asin(THREE.MathUtils.clamp(d.y, -1, 1)) / Math.PI + 0.5) * CAB_NE))), a = Math.floor((((Math.atan2(d.z, d.x) / (2 * Math.PI)) + 1) % 1) * CAB_NA) % CAB_NA; return e * CAB_NA + a; };
const cabezaDeMalla = new WeakMap();   // (por malla y hueso de la cabeza: los puntos en sus ejes, desde la postura de origen —como pielBase—)
function mapaCabeza(o, cab) {
  if (o.userData._mapaCab !== undefined) return o.userData._mapaCab;
  const P = [], NN = [];
  o.traverse(m => { if (!m.isSkinnedMesh || !m.skeleton) return; const sk = m.skeleton, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pa = g.attributes.position, na = g.attributes.normal; if (!si || !sw) return;
    const jc = sk.bones.indexOf(cab); if (jc < 0) return;
    let porCab = cabezaDeMalla.get(g); if (!porCab) cabezaDeMalla.set(g, porCab = new Map()); let L = porCab.get(jc);
    if (!L) { L = { P: [], N: [] }; porCab.set(jc, L); const M = new THREE.Matrix4().multiplyMatrices(sk.boneInverses[jc], m.bindMatrix), N = pa.count;
      // (cada punto, con hacia dónde mira —la piel, el pelo o la boina—: la normal de la malla)
      for (let i = 0; i < N; i++) { let wc = 0; for (let k = 0; k < 4; k++) { const b = sk.bones[si.getComponent(i, k)]; if (b && /Head/.test(b.name) && !/Hand/.test(b.name)) wc += sw.getComponent(i, k); }
        if (wc < 0.5) continue; L.P.push(new THREE.Vector3().fromBufferAttribute(pa, i).applyMatrix4(M)); L.N.push(na ? new THREE.Vector3().fromBufferAttribute(na, i).transformDirection(M) : new THREE.Vector3()); } }   // (con la boina y el pelo, aunque no vayan del todo pegados a la cabeza)
    for (const v of L.P) P.push(v.clone()); for (const v of L.N) NN.push(v.clone()); });
  if (P.length < 50) return (o.userData._mapaCab = null);
  const c = new THREE.Vector3(); for (const v of P) c.add(v); c.multiplyScalar(1 / P.length);
  for (let k = 0; k < NN.length; k++) { if (NN[k].lengthSq() < 1e-12) NN[k].copy(P[k]).sub(c); NN[k].normalize(); }
  const R0 = new Float32Array(CAB_NE * CAB_NA);
  for (const v of P) { _cW.copy(v).sub(c); const r = _cW.length(); if (r < 1e-4) continue; const k = cabBin(_cW.multiplyScalar(1 / r)); if (r > R0[k]) R0[k] = r; }
  // (los sectores sin vértices —hacia el cuello—, con lo de al lado)
  for (let pasa = 0; pasa < 4; pasa++) for (let e = 0; e < CAB_NE; e++) for (let a = 0; a < CAB_NA; a++) { const k = e * CAB_NA + a; if (R0[k]) continue; let mx = 0;
    for (let de = -1; de <= 1; de++) for (let da = -1; da <= 1; da++) { const ee = e + de; if (ee < 0 || ee >= CAB_NE) continue; mx = Math.max(mx, R0[ee * CAB_NA + (a + da + CAB_NA) % CAB_NA]); } R0[k] = mx; }
  // (y una rejilla de 3 cm para encontrar deprisa el punto de la superficie más cercano)
  const grid = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
  P.forEach((v, k) => { const g = key(Math.floor(v.x / CAB_C), Math.floor(v.y / CAB_C), Math.floor(v.z / CAB_C)); let L = grid.get(g); if (!L) grid.set(g, L = []); L.push(k); });
  return (o.userData._mapaCab = { c, R: R0, P, N: NN, grid, key });
}
const CAB_C = 0.03;
// (el punto de su superficie más cercano a pl —en los ejes de la cabeza—, a menos de 6 cm: su número, o -1)
function supCerca(mapa, pl) {
  const gx = Math.floor(pl.x / CAB_C), gy = Math.floor(pl.y / CAB_C), gz = Math.floor(pl.z / CAB_C); let mej = -1, dm = 0.0036;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const L = mapa.grid.get(mapa.key(gx + a, gy + b, gz + c)); if (!L) continue;
    for (const k of L) { const d = mapa.P[k].distanceToSquared(pl); if (d < dm) { dm = d; mej = k; } } }
  return mej;
}
// (cuánto se mete un punto del mundo en la cabeza —metros; 0 si queda fuera— con un margen —lo que mide de grueso el dedo o la muñeca alrededor
// de su hueso—, y hacia dónde sacarlo: dir, en el mundo. Con la superficie más cercana y hacia dónde mira: así, debajo del ala de la boina o
// entre el pelo y la nuca se está fuera; y si no hay superficie cerca pero queda muy dentro de la cabeza, hacia fuera desde su centro)
function enCabeza(mapa, cab, p, margen, dir) {
  _cM.copy(cab.matrixWorld).invert(); _cV.copy(p).applyMatrix4(_cM); const k = supCerca(mapa, _cV);
  let pen = 0;
  if (k >= 0) { pen = margen - _cW.copy(_cV).sub(mapa.P[k]).dot(mapa.N[k]); if (pen > 0 && dir) dir.copy(mapa.N[k]); }
  else { _cW.copy(_cV).sub(mapa.c); const r = _cW.length(); if (r > 1e-5) { _cW.multiplyScalar(1 / r); const R = mapa.R[cabBin(_cW)]; if (r < R - 0.05) { pen = R + margen - r; if (dir) dir.copy(_cW); } } }
  if (pen <= 0) return 0;
  if (dir) { cab.getWorldQuaternion(_eQ); dir.applyQuaternion(_eQ).normalize(); } return pen;
}
// (el brazo, por trigonometría, para que la muñeca llegue a T con el codo hacia donde ya lo tenía —el del gesto—; w, cuánto)
const _bS = new THREE.Vector3(), _bE = new THREE.Vector3(), _bW = new THREE.Vector3(), _bD = new THREE.Vector3(), _bP = new THREE.Vector3(), _bQ = new THREE.Quaternion(), _bQ2 = new THREE.Quaternion(), _bI = new THREE.Quaternion();
function brazoA(ar, fo, ha, T, w, polo = null) {
  if (!(w > 0.001)) return; ar.getWorldPosition(_bS); fo.getWorldPosition(_bE); ha.getWorldPosition(_bW);
  const L1 = _bS.distanceTo(_bE), L2 = _bE.distanceTo(_bW); _bD.copy(T).sub(_bS); const D = THREE.MathUtils.clamp(_bD.length(), Math.abs(L1 - L2) + 0.005, L1 + L2 - 0.005); _bD.normalize();
  if (polo) _bP.copy(polo); else _bP.copy(_bE).sub(_bS); _bP.addScaledVector(_bD, -_bP.dot(_bD)); if (_bP.lengthSq() < 1e-8) return; _bP.normalize();
  const ca = Math.acos(THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const dBr = _bD.clone().multiplyScalar(Math.cos(ca)).addScaledVector(_bP, Math.sin(ca)), Ec = _bS.clone().addScaledVector(dBr, L1), dAn = T.clone().sub(Ec).normalize();
  for (const [b, c, dir] of [[ar, fo, dBr], [fo, ha, dAn]]) { b.getWorldPosition(_bW); c.getWorldPosition(_bE); _bE.sub(_bW).normalize();
    _bQ.setFromUnitVectors(_bE, dir); _bQ2.copy(_bI).slerp(_bQ, w); b.getWorldQuaternion(_bQ); _bQ.premultiply(_bQ2); b.parent.getWorldQuaternion(_bQ2).invert(); b.quaternion.copy(_bQ2.multiply(_bQ)); b.updateMatrixWorld(true); }
}
// LAS MANOS EN LA CABEZA, SIN METERSE EN ELLA: el gesto de cada uno —Koldo, las manos a la nuca; Arantxa, tapándose la cara—, con los codos
// donde los pone su animación —con los brazos más altos se le rasgaba la sudadera por los costados—, pero la palma contra la cabeza y apoyada
// en su superficie —el pelo, la boina o la cara, medidos en su propia malla: mapaCabeza—, los dedos sueltos a lo largo, y nada dentro: si algo
// se mete —la muñeca, un nudillo, una yema—, el brazo saca la mano lo justo, en la dirección por la que entró
const _hP = new THREE.Vector3(), _hD = new THREE.Vector3(), _hS = new THREE.Vector3(), _hT = new THREE.Vector3(), _hF = new THREE.Vector3();
function manosEnCabeza(o, E, w) {
  if (!(w > 0.001) || !E.Head) return; const mapa = mapaCabeza(o, E.Head); if (!mapa) return;
  const centro = E.Head.localToWorld(mapa.c.clone());
  const radio = (d) => { E.Head.getWorldQuaternion(_eQ); _hT.copy(d).applyQuaternion(_eQ.invert()); return mapa.R[cabBin(_hT)]; };
  for (const s of ['Left', 'Right']) {
    const ar = E[s + 'Arm'], fo = E[s + 'ForeArm'], ha = E[s + 'Hand'], mid = E[s + 'HandMiddle1']; if (!ar || !fo || !ha || !mid) continue;
    const MN = { fo, ha, idx: E[s + 'HandIndex1'], mid, pin: E[s + 'HandPinky1'], der: s === 'Right' };
    // (donde la pone su gesto, y si está cerca de la cabeza —a menos de un palmo—, apoyada en ella por ese lado)
    ha.getWorldPosition(_hP).lerp(mid.getWorldPosition(_hS), 0.55); _hD.copy(_hP).sub(centro); const r = _hD.length(); if (r < 1e-4) continue; _hD.multiplyScalar(1 / r);
    const Rd = radio(_hD); let cerca = THREE.MathUtils.smoothstep(Rd + 0.18 - r, 0, 0.12) * w;
    // (el punto de su superficie más cercano a la palma y hacia dónde mira; si no hay ninguno cerca, el de fuera en esa dirección)
    const pl = E.Head.worldToLocal(_hP.clone()), k = supCerca(mapa, pl), sup = new THREE.Vector3(), nor = new THREE.Vector3();
    if (k >= 0) { E.Head.getWorldQuaternion(_eQ); sup.copy(mapa.P[k]); E.Head.localToWorld(sup); nor.copy(mapa.N[k]).applyQuaternion(_eQ).normalize(); }
    else { sup.copy(centro).addScaledVector(_hD, Rd); nor.copy(_hD); }
    if (cerca > 0.001) {
      const largo = ha.getWorldPosition(_hS).distanceTo(mid.getWorldPosition(_hT));
      mid.getWorldPosition(_hF).sub(_hS); _hF.addScaledVector(nor, -_hF.dot(nor)); if (_hF.lengthSq() < 1e-8) continue; _hF.normalize(); _hD.copy(nor);
      const T = sup.clone().addScaledVector(nor, 0.014).addScaledVector(_hF, -0.55 * largo);
      brazoA(ar, fo, ha, T, cerca);
      ponMano(MN, _hD.clone().negate(), _hF.clone(), cerca, 1.6);
      // (los dedos, casi rectos, siguiendo la curva de la cabeza: curvados como sobre el muslo, las yemas se clavaban en el pelo y en la
      // boina, y para sacarlas la mano entera acababa a un palmo)
      dedosSueltos(MN, cerca, 0.3);
    }
    // (y nada dentro: la muñeca —2,2 cm de grueso hasta su hueso— y los nudillos —1,2— sacan la mano entera; los dedos que aún se metan, rectos)
    const puntos = [[ha, 0.022]]; ha.traverse(b => { if (b !== ha && b.isBone && /1$/.test(b.name)) puntos.push([b, 0.012]); });
    { let mete = false; ha.traverse(b => { if (!mete && b !== ha && b.isBone && !/1$/.test(b.name) && enCabeza(mapa, E.Head, b.getWorldPosition(_hP), 0.008, null) > 0.002) mete = true; }); if (mete) dedosSueltos(MN, w, 0); }
    for (let pasada = 0; pasada < 4; pasada++) { let peor = 0; const sal = _hS.set(0, 0, 0);
      for (const [b, m] of puntos) { const pen = enCabeza(mapa, E.Head, b.getWorldPosition(_hP), m, _hT); if (pen > 0) { sal.addScaledVector(_hT, pen); if (pen > peor) peor = pen; } }
      if (peor < 0.002) break; sal.normalize(); brazoA(ar, fo, ha, ha.getWorldPosition(_hP).addScaledVector(sal, peor + 0.003), w); }
  }
}
const ESPALDA_ATRAS = -0.17, ESPALDA_LAMENTA = 0.14;   // (el tronco, 10° hacia delante de la vertical —atento al partido, con las manos a medio muslo—; al lamentarse, 8° hacia atrás)
const HOMBRO_REPOSO = 0.9;   // (y las clavículas, cuánto vuelven a su reposo: enderezaSentado)
const AP_SEP = 0.017, AP_CURVA = 0.3;   // (el aplauso sentado: cada muñeca, a cuánto del medio con las manos juntas; y lo curvados que van los dedos)
// (LOS GESTOS DEL BOTILLERO SENTADO, QUE ENTRAN Y SALEN SIN TIRÓN. Antes, cada peso se acercaba a su meta un tanto por ciento de lo que le
// faltaba en cada imagen: lo más rápido, justo al empezar —de 0 a 0,23 en la primera imagen del aplauso— y los antebrazos de Nekane giraban
// 40-46° de golpe; el autor, 15 dic 2026: «uno de los botilleros hace movimientos extraños mientras está sentada». Ahora va en línea recta en
// «dur» segundos y se reparte con una curva que arranca y acaba despacio)
function rampaSuave(E, k, meta, dt, dur, ini = 0) {
  const l = E[k + '_l'] ?? ini, n = meta > l ? Math.min(meta, l + dt / dur) : Math.max(meta, l - dt / dur); E[k + '_l'] = n;
  return n * n * (3 - 2 * n);
}
function enderezaSentado(a, bola, dt) {
  const o = a.sentado; if (!o) return;
  let E = o.userData.endereza;
  if (!E) { E = o.userData.endereza = { yaw: 0, pitch: 0, w: 1 }; o.traverse(x => { if (x.isBone) for (const k of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'HeadFront', 'HeadTop_End', 'LeftHandIndex1', 'LeftHandMiddle1', 'LeftHandPinky1', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!E[k] && new RegExp(k + '$').test(x.name)) E[k] = x; }); }
  if (!E.Hips || !E.Spine || !E.Neck || !E.Head) return;
  // (lo que no mueve la animación en este fotograma se queda como estaba antes de enderezarlo: si no, el giro se sumaría una y otra vez)
  const H = [E.Spine, E.Spine1, E.Spine2, E.Neck, E.Head, E.LeftShoulder, E.RightShoulder, E.LeftArm, E.RightArm, E.LeftForeArm, E.RightForeArm].filter(Boolean), BS = E.base || (E.base = new Map());
  for (const b of H) { const m = BS.get(b); if (m && b.quaternion.angleTo(m.puesto) < 1e-5) b.quaternion.copy(m.base); else if (m) m.base.copy(b.quaternion); else BS.set(b, { base: b.quaternion.clone(), puesto: new THREE.Quaternion(2, 0, 0, 0) }); }
  o.updateMatrixWorld(true);
  // (hacia dónde mira el cuerpo: hacia donde apuntan los muslos, de la cadera a las rodillas; el objeto no mira siempre hacia su +z)
  if (E.LeftLeg && E.RightLeg) { E.LeftLeg.getWorldPosition(_eA).add(E.RightLeg.getWorldPosition(_eB)).multiplyScalar(0.5); _eF.copy(_eA).sub(E.Hips.getWorldPosition(_eB)).setY(0).normalize(); }
  else _eF.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(_eQ)).setY(0).normalize();
  _eR.crossVectors(_eU, _eF).normalize();
  // (cuánto se echa: de la cadera al cuello, el «Chair Sit Idle», unos 46° hacia delante y algo de lado; el lamento, «Sit Hands on Head Lean
  // Back», unos 30° hacia atrás, casi tumbado en la silla. El tronco se lleva hasta su sitio —a plomo y 3,5° hacia atrás, contra el respaldo;
  // al lamentarse, 8°— girando los tres huesos de la espalda a partes iguales; en varias pasadas —hasta seis—, que con una sola se quedaba en la mitad —el
  // giro de abajo mueve menos el cuello que el de arriba— y los botilleros seguían echados 22° hacia delante (13 dic 2026, noche; el autor:
  // «que sean posiciones humanas normales y biomecánicas también normales»). El cuello y los brazos, como los tenía en el mundo)
  const lamenta = a.sentadoRig?.char?.oneShot?.name === 'Lamenta', libre = !a.sentadoRig?.char?.oneShot;
  E.atras = (E.atras ?? ESPALDA_ATRAS) + ((lamenta ? ESPALDA_LAMENTA : ESPALDA_ATRAS) - (E.atras ?? ESPALDA_ATRAS)) * Math.min(1, dt * 3);
  E.wL = rampaSuave(E, 'wL', lamenta ? 1 : 0, dt, 0.4);
  // (y, al lamentarse, las piernas y la cadera como sentado tranquilo: en el clip resbala hacia delante, con los muslos cuesta abajo y los pies
  // lejos, como quien se escurre de la silla. Se guardan en cada fotograma sin gesto y se vuelven a poner mientras dura el lamento)
  const PIERNA = E.pierna || (E.pierna = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(k => E[k]).filter(Boolean).map(b => ({ b, q: b.quaternion.clone(), p: b.position.clone() })));
  // (y lo mismo al aplaudir: el «Sitting Clap» de Nekane y de Arantxa adelantaba la cadera y se quedaban sentadas en el aire, delante de la silla.
  // 14 dic 2026, noche)
  E.wP = (E.wP ?? 0) + ((libre ? 0 : 1) - (E.wP ?? 0)) * Math.min(1, dt * 6);
  if (libre && E.wP < 0.01) for (const P of PIERNA) { P.q.copy(P.b.quaternion); P.p.copy(P.b.position); }
  else if (E.wP > 0.001) { for (const P of PIERNA) { P.b.quaternion.slerp(P.q, E.wP); if (P.b === E.Hips) P.b.position.lerp(P.p, E.wP); } E.Hips.updateMatrixWorld(true);
    if (E.LeftLeg && E.RightLeg) { E.LeftLeg.getWorldPosition(_eA).add(E.RightLeg.getWorldPosition(_eB)).multiplyScalar(0.5); _eF.copy(_eA).sub(E.Hips.getWorldPosition(_eB)).setY(0).normalize(); _eR.crossVectors(_eU, _eF).normalize(); } }
  // (el cuello y los brazos, como los tenía en el mundo —la cabeza mira al frente, los brazos caen igual—; al lamentarse, no: todo lo de arriba
  // se endereza de una pieza, con la cabeza y las manos en la cabeza como en el clip, que si no la cabeza quedaba mirando al techo)
  const QM = [E.Neck, E.LeftArm, E.RightArm].filter(Boolean).map(b => [b, b.getWorldQuaternion(new THREE.Quaternion())]);
  const meta = new THREE.Vector3().copy(_eU).multiplyScalar(Math.cos(E.atras)).addScaledVector(_eF, -Math.sin(E.atras));
  for (let pasada = 0; pasada < 6; pasada++) {
    E.Neck.getWorldPosition(_eA).sub(E.Hips.getWorldPosition(_eB)).normalize();
    const eje = new THREE.Vector3().crossVectors(_eA, meta), sn = eje.length(); if (sn < 1e-4) break; eje.multiplyScalar(1 / sn);   // (no _eD: giraMundo lo usa por dentro)
    const ang = Math.min(1.0, Math.atan2(sn, _eA.dot(meta))) / 3; if (ang < 0.002) break;
    for (const k of ['Spine', 'Spine1', 'Spine2']) giraMundo(E[k] || E.Spine, eje, ang, false);
  }
  E.Spine.updateMatrixWorld(true);   // (una vez, y no en cada giro de cada pasada: hasta 18 veces medio cuerpo)
  if (E.wL < 0.999) for (const [b, q] of QM) { const antes = b.quaternion.clone(); b.parent.getWorldQuaternion(_eQ).invert(); b.quaternion.copy(_eQ.multiply(q)).slerp(antes, E.wL); b.updateMatrixWorld(true); }
  // (LOS HOMBROS, ABAJO Y SUELTOS —16 dic 2026; el autor, con su captura de Patxi sentado: «la postura corporal no es muy real ni muy normal»—:
  // el «Chair Sit Idle» encoge las clavículas —medido: 33-39° fuera de su reposo en Patxi, 54-68° en Nekane, con los hombros por encima de la
  // base del cuello— y, con la espalda enderezada y las manos en los muslos, se quedaba sin cuello y con los hombros a las orejas. Ahora cada
  // clavícula vuelve casi a su reposo, la del esqueleto —hombros caídos de alguien sentado tranquilo—; al lamentarse, con las manos en la
  // cabeza, las del clip)
  if (!E.restC) { E.restC = new Map(); let sk = null; o.traverse(x => { if (!sk && x.isSkinnedMesh) sk = x; });
    const S = sk?.skeleton; if (S) { const bind = (bo) => { const i = S.bones.indexOf(bo); return i < 0 ? null : new THREE.Matrix4().copy(S.boneInverses[i]).invert(); };
      for (const bo of [E.LeftShoulder, E.RightShoulder]) { if (!bo) continue; const m = bind(bo), pm = bind(bo.parent); if (!m || !pm) continue;
        const q = new THREE.Quaternion(); pm.invert().multiply(m).decompose(_eA.clone(), q, _eB.clone()); E.restC.set(bo, q); } } }
  { const wC = HOMBRO_REPOSO * (1 - E.wL); if (wC > 0.001) for (const [bo, q] of E.restC) { bo.quaternion.slerp(q, wC); bo.updateMatrixWorld(true); } }
  // (la cabeza, derecha y mirando al frente, un poco hacia abajo, hacia la cancha: la del clip, echado hacia delante y de lado, quedaba ladeada
  // hacia un hombro al enderezar la espalda. La mitad del giro en el cuello y la otra mitad en la cabeza; luego sigue la pelota, abajo)
  if (E.HeadFront && E.wL < 0.999) {
    const arriba = () => (E.HeadTop_End ? E.HeadTop_End.getWorldPosition(_eA).sub(E.Head.getWorldPosition(_eB)) : E.Head.getWorldPosition(_eA).sub(E.Neck.getWorldPosition(_eB))).normalize().clone();
    const delante = () => E.HeadFront.getWorldPosition(_eA).sub(E.Head.getWorldPosition(_eB)).normalize().clone();
    const fT = _eF.clone().multiplyScalar(Math.cos(0.12)).addScaledVector(_eU, -Math.sin(0.12));
    for (const [b, k] of [[E.Neck, 0.5], [E.Head, 1]]) {
      base3(delante(), arriba(), _pQ); base3(fT, _eU, _pQ2); _pQ2.multiply(_pQ.invert()); _pQ.identity().slerp(_pQ2, k * (1 - E.wL));
      b.getWorldQuaternion(_pQ2); _pQ2.premultiply(_pQ); b.parent.getWorldQuaternion(_pQ).invert(); b.quaternion.copy(_pQ.multiply(_pQ2)); b.updateMatrixWorld(true);
    }
  }
  // (las manos, sobre los muslos: con la espalda recta, las de la animación se quedaban en el aire delante de la tripa. Brazo y antebrazo, por
  // trigonometría, hasta medio muslo, un dedo por encima de la tela, con el codo hacia fuera y algo atrás; mientras aplaude o se lamenta, las suyas)
  const gesto = /^(Aplaude|Lamenta)$/.test(a.sentadoRig?.char?.oneShot?.name || ''), lamentaB = a.sentadoRig?.char?.oneShot?.name === 'Lamenta';
  // (EL CAMINO DE LAS MANOS, AL EMPEZAR Y AL ACABAR EL LAMENTO: el clip las lleva por el regazo, dentro de los muslos, y al mezclarlo con las
  // manos en el muslo atravesaban la pierna —medido: hasta 6 cm—. Al empezar, se quedan en el muslo hasta que el gesto ya las ha subido —un
  // tercio de segundo— y luego van a la cabeza; al acabar, vuelven de donde están a su sitio en el muslo en línea recta, en medio segundo y con
  // un poco de arco, sin pasar por el clip)
  E.tLam = lamentaB ? (E.tLam ?? 0) + dt : 0;
  if (E.lamAntes && !lamentaB) { E.vuelve = 1e-4; E.desde = { Left: E.ultW?.Left?.clone(), Right: E.ultW?.Right?.clone() }; } E.lamAntes = lamentaB;
  if (E.vuelve > 0) { E.vuelve = Math.min(1, E.vuelve + dt / 0.5); if (E.vuelve >= 1) E.vuelve = 0; }
  E.wB = E.vuelve > 0 ? (E.wB_l = 1) : rampaSuave(E, 'wB', lamentaB && E.tLam > 0.35 ? 0 : 1, dt, 0.35, 1);
  // EL APLAUSO, DE VERDAD (14 dic 2026, noche; el autor: «Los botilleros siguen estando mal… Movimientos antinaturales»): el «Sitting Clap» de
  // Meshy no le sirve a todos —a Patxi le abría los brazos con las palmas hacia arriba, como quien dice «¿y ahora qué?», y otros aplaudían por
  // encima de la cabeza—. Ahora, el mismo para todos, a su ritmo: las manos suben de los muslos al pecho, palma contra palma, se abren despacio
  // y se cierran de golpe, con los codos abajo; y al acabar vuelven a los muslos
  const aplaude = a.sentadoRig?.char?.oneShot?.name === 'Aplaude';
  E.wA = rampaSuave(E, 'wA', aplaude ? 1 : 0, dt, aplaude ? 0.4 : 0.55);
  E.apT = aplaude ? (E.apT ?? 0) + dt * (o.userData.caracter?.ritmo || 1) : 0;
  const ab = (() => { const x = (E.apT * 2.4) % 1; return x < 0.68 ? Math.sin(x / 0.68 * Math.PI / 2) : Math.cos((x - 0.68) / 0.32 * Math.PI / 2); })();   // (0 juntas … 1 abiertas)
  if (E.wB > 0.01) for (const [s, lado] of [['Left', 1], ['Right', -1]]) {
    const ar = E[s + 'Arm'], fo = E[s + 'ForeArm'], ha = E[s + 'Hand'], ul = E[s + 'UpLeg'], le = E[s + 'Leg']; if (!ar || !fo || !ha || !ul || !le) continue;
    const S = ar.getWorldPosition(new THREE.Vector3()), El = fo.getWorldPosition(new THREE.Vector3()), W = ha.getWorldPosition(new THREE.Vector3());
    const L1 = S.distanceTo(El), L2 = El.distanceTo(W), esc = (o.userData.H || 1.75) / 1.75;
    // (la muñeca, sobre el muslo, lo más adelante que llega su brazo con el codo algo doblado —el 88 % de su largo—, entre un cuarto y tres
    // quintos del muslo desde la cadera; y la mano, hacia la rodilla. Con la espalda recta, los brazos más cortos no llegan a la mitad del muslo
    // y la mano se quedaba escondida junto a la ingle o debajo del jersey)
    const U0 = ul.getWorldPosition(new THREE.Vector3()), K0 = le.getWorldPosition(new THREE.Vector3()), alcance = 0.88 * (L1 + L2);
    // (y la punta de los dedos, como mucho sobre la rodilla: con la muñeca a 6 décimas del muslo, a Koldo los dedos le pasaban la rodilla y se
    // metían en la pierna; la mano mide unas 1,7 veces lo que hay de la muñeca al nudillo del corazón)
    const manoL = E[s + 'HandMiddle1'] ? 1.7 * ha.getWorldPosition(_eA).distanceTo(E[s + 'HandMiddle1'].getWorldPosition(_eB)) : 0.18 * esc;
    const tTope = Math.max(0.25, Math.min(0.6, 1.0 - manoL / Math.max(0.1, ul.getWorldPosition(_eA).distanceTo(le.getWorldPosition(_eB)))));
    let tM = 0.25; for (let t = tTope; t > 0.25 - 1e-6; t -= 0.05) { if (U0.clone().lerp(K0, t).addScaledVector(_eU, 0.1 * esc).distanceTo(S) <= alcance) { tM = t; break; } }
    // (y encima, lo que haga falta para que la mano no se meta en el muslo: E.alza, medido en su propia malla —manosDentro, más abajo—)
    const T = U0.lerp(K0, tM).addScaledVector(_eU, 0.08 * esc + (E.alzaV?.[s] || 0)).addScaledVector(_eR, 0.012 * lado);
    if (E.vuelve > 0 && E.desde?.[s]) { const k = E.vuelve * E.vuelve * (3 - 2 * E.vuelve); T.lerp(E.desde[s], 1 - k).addScaledVector(_eU, 0.06 * Math.sin(Math.PI * k)); }   // (de vuelta del lamento)
    // (aplaudiendo: delante del esternón, a un palmo y medio del pecho, cada mano a su lado según lo abiertas que estén)
    let Hc = null;
    if (E.wA > 0.001 && E.LeftArm && E.RightArm) {
      const hombros = E.LeftArm.getWorldPosition(_eA).add(E.RightArm.getWorldPosition(_eB)).multiplyScalar(0.5);
      // (las muñecas, a AP_SEP de la línea del medio: con 1,2 cm las palmas se metían medio centímetro la una en la otra)
      // (y E.apSep, lo que abultan sus manos hacia la otra, medido en su malla: grosorManos)
      Hc = hombros.clone().addScaledVector(_eF, 0.3 * esc).addScaledVector(_eU, -0.2 * esc).addScaledVector(_eR, lado * ((E.apSep ?? AP_SEP * esc) + 0.085 * ab * esc));
      T.lerp(Hc, E.wA);
    }
    const dv = T.clone().sub(S), D = Math.min(L1 + L2 - 0.005, Math.max(Math.abs(L1 - L2) + 0.005, dv.length())); dv.normalize();
    const ca = Math.acos(THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    // (el codo, hacia atrás y apenas hacia fuera, pegado al cuerpo, como quien apoya las manos en los muslos. Antes, hacia fuera: con las
    // manos cerca de la ingle, los codos salían a los lados como en jarras —el autor, 14 dic 2026, noche: «Los botilleros siguen estando mal»—)
    const polo = _eF.clone().multiplyScalar(-1).addScaledVector(_eR, 0.3 * lado).addScaledVector(_eU, -0.15);
    if (E.wA > 0.001) polo.lerp(_eU.clone().multiplyScalar(-1).addScaledVector(_eR, 0.55 * lado).addScaledVector(_eF, -0.2), E.wA);   // (aplaudiendo, el codo abajo y algo fuera)
    const per = polo.addScaledVector(dv, -polo.dot(dv)).normalize();
    const dBr = dv.clone().multiplyScalar(Math.cos(ca)).addScaledVector(per, Math.sin(ca)), Ec = S.clone().addScaledVector(dBr, L1);
    for (const [b, c, dir] of [[ar, fo, dBr], [fo, ha, T.clone().sub(Ec).normalize()]]) {
      b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
      _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, E.wB);
      b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2); b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
    }
    // (y la mano, apoyada: la palma sobre el muslo y los dedos hacia la rodilla. Antes la de la animación, girada con el brazo: de canto, o
    // escondida detrás de la cadera)
    const muslo = le.getWorldPosition(new THREE.Vector3()).sub(ul.getWorldPosition(_eA)).normalize();
    const MN = { fo, ha, idx: E[s + 'HandIndex1'], mid: E[s + 'HandMiddle1'], pin: E[s + 'HandPinky1'], der: s === 'Right' };
    // (los dedos, a lo largo del muslo —no hacia abajo— y la muñeca doblándose lo que se dobla una de verdad apoyada, unos 80°: con el tope
    // de 63° y el antebrazo tan vertical, los dedos quedaban colgando hacia la pierna y la mano subía y subía para no meterlos)
    // (y la palma, contra la tela, con la inclinación del muslo —que baja hacia la rodilla—: plana en horizontal, apoyaba el talón de la
    // mano y la punta de los dedos quedaba en el aire)
    const contra = _eU.clone().addScaledVector(muslo, -muslo.dot(_eU)).normalize().negate();
    ponMano(MN, contra, muslo, E.wB * (1 - E.wA) * (E.vuelve > 0 ? E.vuelve : 1), 1.4);   // (de vuelta del lamento, la palma se va girando hacia el muslo por el camino)
    // (los dedos, sueltos: un poco curvados sobre la tela, como una mano que descansa. Los de la animación iban cerrados como garras y,
    // con la mano encima del muslo, las puntas se clavaban en la pierna)
    // (y aplaudiendo, los dedos casi rectos —AP_CURVA—: curvados como en reposo, las puntas iban hacia la otra mano y se metían entre sus dedos)
    dedosSueltos(MN, Math.max(E.wB * (1 - E.wA), E.wA), E.wA > 0.5 ? AP_CURVA : (E.dedoKV?.[s] || 1));   // (la palma abierta, no la garra del clip; cada dedo, lo curvado que le deja su muslo)
    // (y aplaudiendo, la palma hacia la otra mano y los dedos hacia delante y arriba)
    // (SIN ENTRECRUZAR LAS MANOS —16 dic 2026; el autor: «Revisa que… aplaudan bien también, que no entrecrucen las manos»—: los dedos de cada
    // mano iban un poco hacia el lado de la otra —−0,12— y, con las muñecas juntas, las puntas se cruzaban. Ahora, paralelos, palma contra palma)
    // (y la muñeca, con margen —1,6 rad, unos 90°—: con el de 63°, al acabar el aplauso de Nekane las manos se abrían en V y se rozaban las puntas)
    if (E.wA > 0.001) ponMano(MN, _eR.clone().multiplyScalar(-lado), _eF.clone().multiplyScalar(0.55).addScaledVector(_eU, 0.8).normalize(), E.wA, 1.6);
  }
  // (ya aplaudiendo, con las palmas una frente a otra, se mide una vez cuánto abulta cada mano hacia la otra: grosorManos)
  // (durante el primer segundo y medio de su primer aplauso, una imagen sí y otra no, quedándose con lo más que abultan: la primera medida, con la
  // mano aún girándose hacia la otra, se quedaba corta y al cerrar aún se metían 1,4 cm)
  if (E.wA > 0.95 && E.LeftHand && E.RightHand && (E.apMed ?? 0) < 1.5 && (E.apN = (E.apN || 0) + 1) % 2) { E.apMed = (E.apMed ?? 0) + 2 * dt; E.apSep = Math.max(E.apSep ?? 0, grosorManos(o, E)); }
  // (al lamentarse, las manos en la cabeza, pero por fuera: manosEnCabeza)
  manosEnCabeza(o, E, E.vuelve > 0 ? 0 : 1 - E.wB);
  { E.ultW ||= { Left: new THREE.Vector3(), Right: new THREE.Vector3() }; for (const s of ['Left', 'Right']) E[s + 'Hand']?.getWorldPosition(E.ultW[s]); }   // (dónde acaban las manos en cada fotograma: de ahí parten al volver del lamento)
  // (LAS MANOS, ENCIMA DEL MUSLO Y NUNCA DENTRO. El autor, 14 dic 2026, noche: «Las manos se ven mal. Y las manos de la botillera
  // atraviesan las piernas. Esto no puede ocurrir». Medido en la malla de Arantxa: sus brazos no llegan a medio muslo con la espalda recta y
  // las manos se quedaban junto a la ingle, metidas 14 cm en los vaqueros —no se le veían—; a Koldo, las puntas de los dedos, 10 cm dentro
  // de la rodilla. Cada cuerpo tiene sus muslos y sus brazos: de vez en cuando, con las manos quietas en los muslos, se mide en su malla
  // cuánto entra la mano en el muslo y se sube eso y un poco más —una vez subida, ya no entra y no sube más—)
  // (solo ya sentado del todo —al principio la animación aún entra y las manos pasan por cualquier sitio—; si ya no entra, baja poco a
  // poco hasta rozar: así no se queda flotando por una medida de cuando se estaba sentando. Y lo que sube o baja, suave)
  E.tMM = (E.tMM ?? Math.random() * 0.5) - dt; E.tSen = (E.tSen ?? 0) + dt; E.alza ||= { Left: 0, Right: 0 }; E.alzaV ||= { Left: 0, Right: 0 };
  if (E.tSen > 1.2 && E.wB > 0.97 && E.wA < 0.02 && E.tMM <= 0 && E.LeftUpLeg && E.LeftLeg && E.RightUpLeg && E.RightLeg) {
    // (con la piel de verdad —manosDentro—: si se mete la palma, la mano sube; si se mete un dedo, ese dedo se estira —hasta un poco hacia
    // arriba—, que subir la mano entera por un meñique la dejaba flotando; y si ya no se mete, vuelve poco a poco a su curva)
    E.tMM = 0.5; const d = manosDentro(o);
    if (d) for (const s of ['Left', 'Right']) { const r = d[s], K = (E.dedoK ||= {})[s] ||= { Thumb: 1, Index: 1, Middle: 1, Ring: 1, Pinky: 1 };
      E.alza[s] = r.palma > 0.004 ? Math.min(0.07, E.alza[s] + r.palma - 0.002) : r.palma < 0.001 ? Math.max(0, E.alza[s] - 0.002) : E.alza[s];
      let resto = 0; for (const f in K) { const pen = r[f]; K[f] = pen > 0.003 ? Math.max(-0.3, K[f] - 0.25 - pen * 8) : pen < 0.001 ? Math.min(1, K[f] + 0.04) : K[f]; if ((K[f] <= -0.3 || pen > 0.01) && pen > resto) resto = pen; }   // (más de un dedo dentro —la base del pulgar no sale estirándolo—: también sube la mano)
      if (resto > 0.004) E.alza[s] = Math.min(0.07, E.alza[s] + resto - 0.002); }   // (y si ni recto deja de meterse, la mano sube lo que falta)
  }
  for (const s of ['Left', 'Right']) { E.alzaV[s] += (E.alza[s] - E.alzaV[s]) * (1 - Math.exp(-dt * 5)); const K = E.dedoK?.[s]; if (K) { const KV = (E.dedoKV ||= {})[s] ||= { ...K }; for (const f in K) KV[f] += (K[f] - KV[f]) * (1 - Math.exp(-dt * 6)); } }
  // (la cabeza, hacia la pelota)
  E.w += ((gesto || !bola ? 0 : 1) - E.w) * Math.min(1, dt * 4);
  let yaw = 0, pitch = 0;
  if (bola) { E.Head.getWorldPosition(_eA); _eB.copy(bola).sub(_eA); const h = Math.hypot(_eB.dot(_eF), _eB.dot(_eR));
    if (h > 0.3) { yaw = THREE.MathUtils.clamp(Math.atan2(_eB.dot(_eR), _eB.dot(_eF)), -1.05, 1.05); pitch = THREE.MathUtils.clamp(Math.atan2(_eB.y, h) * 0.5, -0.18, 0.12); } }
  // (cada uno a su velocidad y hasta donde gira él: CARACTER; el tranquilo, despacio y sin girar del todo; el vivo, enseguida)
  const K = o.userData.caracter, vel = K?.cabeza ?? 3.2, k = 1 - Math.exp(-dt * (bola ? vel : 1.2)), max = (K ? 1.6 + vel * 0.25 : 2.4) * dt, giro = K ? Math.min(1, 0.75 + vel * 0.06) : 1;
  yaw *= giro;
  E.yaw += THREE.MathUtils.clamp((yaw - E.yaw) * k, -max, max); E.pitch += THREE.MathUtils.clamp((pitch - E.pitch) * k, -max, max);
  giraMundo(E.Neck, _eU, 0.4 * E.yaw * E.w); giraMundo(E.Head, _eU, 0.6 * E.yaw * E.w); giraMundo(E.Head, _eR, -E.pitch * E.w);
  limitaGiros(E, dt);
  for (const b of H) BS.get(b).puesto.copy(b.quaternion);
}
// (LAS MANOS DEL APLAUSO, JUSTO TOCÁNDOSE —16 dic 2026; el autor: «Revisa que… aplaudan bien también, que no entrecrucen las manos»—: medido
// en la malla de Patxi, con las muñecas a 6-7 cm las manos aún se metían 1,8 cm la una en la otra —las de Meshy son más gruesas que las de una
// persona—. Cada mano, lo que sobresale de su muñeca hacia la otra —por la palma, con los dedos y el pulgar como van al aplaudir—; las muñecas,
// a la mitad de la suma de las dos, más 3 mm. Se mide en su piel, con los huesos de cada momento)
const _gV = new THREE.Vector3();
function grosorManos(o, E) {
  const H = E.manosV ||= (() => { const L = { Left: [], Right: [] }; o.traverse(m => { if (!m.isSkinnedMesh) return; const nb = m.skeleton.bones.map(b => b.name), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; if (!si) return;
    for (let i = 0; i < si.count; i++) { let best = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } } const n = nb[best] || '';
      if (/LeftHand/.test(n)) L.Left.push([m, i]); else if (/RightHand/.test(n)) L.Right.push([m, i]); } }); return L; })();
  if (!H.Left.length || !H.Right.length) return AP_SEP;
  let g = 0; for (const [s, lado] of [['Left', 1], ['Right', -1]]) { const w = E[s + 'Hand'].getWorldPosition(new THREE.Vector3()), n = _eR.clone().multiplyScalar(-lado); let mx = 0;
    for (const [m, i] of H[s]) mx = Math.max(mx, m.getVertexPosition(i, _gV).applyMatrix4(m.matrixWorld).sub(w).dot(n)); g += mx; }
  return THREE.MathUtils.clamp(g / 2 + 0.003, AP_SEP, 0.075);
}
// (NINGÚN HUESO GIRA MÁS DEPRISA QUE EL DE UNA PERSONA. El autor, 15 dic 2026: «uno de los botilleros hace movimientos extraños mientras está
// sentada y mientras comienza el juego». Medido en Nekane —tools/_tmp-ver/boti-raro.mjs—: al lamentarse, el antebrazo daba media vuelta en una
// sola imagen —169°— al apoyar las manos en la cabeza, y al acabar el tronco, el cuello y los brazos se recolocaban 35-50° de golpe. Cada hueso
// del tronco, del cuello y de los brazos, como mucho a VEL_HUESO por segundo desde donde estaba en la imagen anterior; lo que pide de más, lo
// alcanza en las imágenes siguientes. Si no se le ha visto en un rato —se levantó a hablar con su pelotari—, se empieza de nuevo)
const VEL_HUESO = { Spine: 2.6, Spine1: 2.6, Spine2: 2.6, Neck: 3.2, Head: 3.6, LeftShoulder: 3, RightShoulder: 3, LeftArm: 4.5, RightArm: 4.5, LeftForeArm: 5.5, RightForeArm: 5.5, LeftHand: 7, RightHand: 7 };
function limitaGiros(E, dt) {
  const ahora = performance.now(), nuevo = !E.limQ || ahora - (E.limT || 0) > 400; E.limT = ahora; E.limQ ||= {};
  for (const k in VEL_HUESO) { const b = E[k]; if (!b) continue; const q = E.limQ[k];
    if (nuevo || !q) { E.limQ[k] = b.quaternion.clone(); continue; }
    const ang = q.angleTo(b.quaternion), max = VEL_HUESO[k] * Math.max(dt, 1 / 120);
    if (ang > max) b.quaternion.copy(q.slerp(b.quaternion, max / ang)); else q.copy(b.quaternion);
    b.updateMatrixWorld(true); }
}
// (y su reacción al tanto, sentado: el de quien lo gana aplaude; el del que lo pierde, uno de cada tres —y siempre el último—, se lleva las
// manos a la cabeza. Luego vuelve a estar sentado: playOnce encadena «Sienta»)
function reaccionaBotilleros(botis, e) {
  for (const a of botis) { const c = a.sentadoRig?.char; if (!c || !a.sentado?.visible || /^(Aplaude|Lamenta)$/.test(c.oneShot?.name || '')) continue;
    // (13 dic 2026: al ritmo de su pelotari —pelota/game.js, celebra y lamenta—: aplaude cuando él celebra y se lamenta cuando él se lamenta;
    // antes aplaudía en todos los tantos. Sin esos datos, como antes)
    // (cada uno a su tiempo y a su manera: CARACTER)
    const K = a.sentado.userData.caracter || caracterDe(a.modelo), luego = (g, d) => { a.pendiente = { g, d, t: K.tarda * (0.7 + Math.random() * 0.6) }; };
    if (a.lado === e.winner) { if (e.celebra ?? true) luego('Aplaude', K.aplaude); }
    else if (e.lamenta ?? (e.final || Math.random() < K.lamenta)) luego('Lamenta', 4.8); }
}
const giroCorto = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// (sentado, la cabeza tras la pelota, como quien sigue el partido: de lado, hasta unos 60°, y de arriba abajo, poco, que el
// resto lo hacen los ojos; con un poco de retraso y nunca más deprisa que una cabeza de verdad, sin tirones. Sin pelota,
// vuelve despacio al frente)
const _bl = new THREE.Vector3();
function sigueBola(m, bola, dt) {
  const C = m.userData.cabeza; if (!C) return;
  let yaw = 0, pitch = 0;
  if (bola) { m.updateMatrixWorld(); const d = m.worldToLocal(_bl.copy(bola)).sub(C.cuello), h = Math.hypot(d.x, d.z);
    if (h > 0.3) { yaw = THREE.MathUtils.clamp(Math.atan2(d.x, d.z), -1.05, 1.05); pitch = THREE.MathUtils.clamp(Math.atan2(d.y, h) * 0.5, -0.18, 0.12); } }
  // (cada uno a su velocidad: CARACTER; el de la grada antigua, sin carácter, como siempre)
  const vel = m.userData.caracter?.cabeza ?? 3.2, k = 1 - Math.exp(-dt * (bola ? vel : 1.2)), max = (vel === 3.2 ? 2.4 : 1.6 + vel * 0.25) * dt;
  C.yaw += THREE.MathUtils.clamp((yaw - C.yaw) * k, -max, max); C.pitch += THREE.MathUtils.clamp((pitch - C.pitch) * k, -max, max);
  C.U.uCabG.value.set(C.yaw, C.pitch);
}
// (un botillero, en cada fotograma. Mientras se juega, sentado. En el descanso, con su pelotari ya sentado, de pie: espera
// al lado de su silla lo que dura el negro y va andando hasta delante de él, mirando adonde va; al llegar se para y se
// vuelve hacia él, sin saltos. Solo andar y estar quieto, las animaciones de la figura: nada encima)
// LA CHARLA ENTRE TANTOS (8 dic 2026; el autor: «para dar más dinamismo al juego… entre tantos, se puede levantar un botillero
// y acercarse un poco sin entrar dentro del campo de juego… darle un consejo y volverse a su sitio y sentarse»; «aunque los
// apliques al personaje de ahora no pasa nada porque te servirán para aplicarlos a los futuros personajes nuevos»). Cuando tu
// botillero tiene algo que decirte ('botilleroDice') y hay contracancha, en vez de la burbuja sola: se levanta de su silla,
// anda hasta la raya —por fuera, sin pisar la cancha—, espera a que llegue tu pelotari (match.js, charla: se desvía hacia él),
// le habla (su gesto de hablar y su burbuja, ya en la pausa) y vuelve a su silla a sentarse; tu pelotari sigue a su sitio y el
// saque espera a que llegue (game.js). Sin animación de levantarse ni de sentarse —la figura sentada es su postura de la grada,
// la de pie, otra—: al levantarse, la de pie aparece subiendo un palmo mientras la sentada se apaga, y al sentarse, al revés;
// casi medio segundo. En la repetición, quieto. Como mucho una vez cada tres tantos
const CHARLA = { levanta: 1.25, sienta: 1.35, espera: 8, habla: 2.8, cada: 3 };
// LEVANTARSE Y SENTARSE DE VERDAD (14 dic 2026, noche; el autor: «Los botilleros siguen estando mal… Movimientos antinaturales o imposibles»).
// Antes, para levantarse, la figura de pie bajaba un palmo, metiéndose en el suelo, y a mitad se cambiaba de golpe por la sentada (0,3 s).
// Ahora lo hace la figura sentada, hueso a hueso, como una persona: primero echa el cuerpo hacia delante sin despegarse; luego la cadera avanza
// hasta encima de los pies y sube mientras el tronco se endereza; los pies no se mueven del suelo (las piernas, por trigonometría, con las
// rodillas hacia delante) y los brazos van soltando los muslos hasta caer como los de la figura de pie. Al acabar, la figura de pie, en el
// mismo sitio y en la misma postura, sigue andando. Al sentarse, lo mismo al revés: se echa hacia delante, baja la cadera hacia atrás y se apoya.
// u: 0, sentado; 1, de pie
const _tA = new THREE.Vector3(), _tB = new THREE.Vector3(), _tC = new THREE.Vector3(), _tQ = new THREE.Quaternion(), _tQ2 = new THREE.Quaternion();
const PIERNAS_T = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
const ARRIBA_T = ['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'];
const huesosDe = (root) => { const B = {}; root.traverse(x => { if (!x.isBone) return; const k = x.name.replace(/^.*[:_]?mixamorig[:_]?/, '').replace(/^.*:/, ''); if (!B[k]) B[k] = x; }); return B; };
function capturaSentado(a) {
  const s = a.sentado, o = a.obj; if (!s || !o) return null;
  s.updateMatrixWorld(true);
  const BS = huesosDe(s), BP = huesosDe(o); if (!BS.Hips || !BS.LeftFoot || !BS.RightFoot || !BS.LeftUpLeg || !BS.RightUpLeg || !BS.LeftLeg || !BS.RightLeg) return null;
  const T = { BS, BP, base: new Map() };
  for (const k of PIERNAS_T) if (BS[k]) T.base.set(k, { q: BS[k].quaternion.clone(), p: BS[k].position.clone() });
  T.H0 = BS.Hips.getWorldPosition(new THREE.Vector3());
  T.F = { Left: BS.LeftFoot.getWorldPosition(new THREE.Vector3()), Right: BS.RightFoot.getWorldPosition(new THREE.Vector3()) };
  T.qF = { Left: BS.LeftFoot.getWorldQuaternion(new THREE.Quaternion()), Right: BS.RightFoot.getWorldQuaternion(new THREE.Quaternion()) };
  // (de pie, en el sitio de sus pies, de cara a la cancha: ahí acaba de levantarse y ahí vuelve para sentarse)
  T.P = T.F.Left.clone().add(T.F.Right).multiplyScalar(0.5); T.P.y = a.silla.y;
  // (hacia dónde mira: de la cadera a las rodillas)
  T.fw = BS.LeftLeg.getWorldPosition(new THREE.Vector3()).add(BS.RightLeg.getWorldPosition(_tA)).multiplyScalar(0.5).sub(T.H0).setY(0).normalize();
  T.rt = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), T.fw).normalize();
  a.silla = T.P.clone();
  return T;
}
function transicionSentado(a, u) {
  const T = a.trans || (a.trans = capturaSentado(a)); if (!T) return;
  const { BS, BP } = T, o = a.obj, s = a.sentado;
  // (la figura de pie, ya en su sitio, en su postura de este fotograma: de ella sale adónde llega la cadera y cómo acaban brazos y espalda)
  // (escondida, el motor no la recoloca —runtime.js, marcaRecolocar—: aquí sí, que de ella sale adónde va la cadera)
  o.position.copy(T.P); o.rotation.y = a.yawSilla; o.matrixWorldAutoUpdate = true; o.updateMatrixWorld(true);
  const Hend = BP.Hips.getWorldPosition(new THREE.Vector3());
  // (cómo tiene ahora mismo las piernas sentado —su animación no para—: a eso se llega al sentarse del todo; abajo)
  const AHORA = PIERNAS_T.filter(k => BS[k]).map(k => [BS[k], BS[k].quaternion.clone(), BS[k].position.clone()]);
  // (las piernas y la cadera, desde las de sentado de cada fotograma: así no se van sumando los giros)
  for (const [k, v] of T.base) { BS[k].quaternion.copy(v.q); BS[k].position.copy(v.p); }
  const sm = THREE.MathUtils.smoothstep, hx = sm(u, 0.12, 0.62), hy = sm(u, 0.34, 1);
  // (la cadera: primero adelante, sobre los pies; luego arriba)
  const H = new THREE.Vector3(T.H0.x + (Hend.x - T.H0.x) * hx, T.H0.y + (Hend.y - T.H0.y) * hy, T.H0.z + (Hend.z - T.H0.z) * hx);
  // (y la pelvis, de la de sentado —echada atrás— a la de pie)
  BS.Hips.quaternion.slerp(BP.Hips.quaternion, sm(u, 0.3, 1));
  BS.Hips.parent.updateMatrixWorld(true); BS.Hips.position.copy(BS.Hips.parent.worldToLocal(H.clone())); BS.Hips.updateMatrixWorld(true);
  // (el tronco, echado hacia delante para levantarse —hasta unos 34° hacia la mitad— y derecho al final)
  const lean = 0.6 * Math.sin(Math.PI * Math.min(1, u / 0.86));
  const E = s.userData.endereza, BSm = E?.base;
  for (const [k, f] of [['Spine', 0.45], ['Spine1', 0.33], ['Spine2', 0.22]]) if (BS[k]) giraMundo(BS[k], T.rt, lean * f);
  // (espalda, cuello, cabeza y brazos, hacia los de la figura de pie: los brazos sueltan los muslos pronto; lo demás, al acabar)
  for (const k of ARRIBA_T) { const b = BS[k], c = BP[k]; if (!b || !c) continue;
    const w = /Arm|Hand|Shoulder/.test(k) ? sm(u, 0.18, 0.8) : sm(u, 0.62, 1); if (w > 0) { b.quaternion.slerp(c.quaternion, w); b.updateMatrixWorld(true); } }
  // (las piernas: la rodilla hacia delante, el tobillo donde estaba y el pie plano, como estaba)
  for (const L of ['Left', 'Right']) {
    const up = BS[L + 'UpLeg'], lo = BS[L + 'Leg'], ft = BS[L + 'Foot'];
    up.updateMatrixWorld(true);
    const J = up.getWorldPosition(new THREE.Vector3()), K0 = lo.getWorldPosition(new THREE.Vector3()), A0 = ft.getWorldPosition(new THREE.Vector3());
    const L1 = J.distanceTo(K0), L2 = K0.distanceTo(A0), F = T.F[L];
    const dv = F.clone().sub(J), d = THREE.MathUtils.clamp(dv.length(), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3); dv.normalize();
    const ca = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const per = T.fw.clone().addScaledVector(dv, -T.fw.dot(dv)).normalize();
    const K = J.clone().addScaledVector(dv.clone().multiplyScalar(Math.cos(ca)).addScaledVector(per, Math.sin(ca)), L1);
    for (const [b, c, dir] of [[up, lo, K.clone().sub(J).normalize()], [lo, ft, F.clone().sub(K).normalize()]]) {
      b.getWorldPosition(_tA); c.getWorldPosition(_tB); _tC.subVectors(_tB, _tA).normalize();
      _tQ.setFromUnitVectors(_tC, dir); b.getWorldQuaternion(_tQ2); _tQ2.premultiply(_tQ); b.parent.getWorldQuaternion(_tQ); b.quaternion.copy(_tQ.invert().multiply(_tQ2)); b.updateMatrixWorld(true);
    }
    ft.parent.getWorldQuaternion(_tQ).invert(); ft.quaternion.copy(_tQ.multiply(T.qF[L])); ft.updateMatrixWorld(true);
  }
  // (casi sentado, las piernas acaban como las tiene su animación en ese momento, no como las tenía al levantarse: al terminar saltaban 20° en una imagen. 22 dic
  // 2026, prueba-ritmo)
  { const w = 1 - sm(u, 0, 0.22); if (w > 0) for (const [b, q, p] of AHORA) { b.quaternion.slerp(q, w); b.position.lerp(p, w); } s.updateMatrixWorld(true); }
  // (lo que ha tocado de la espalda y los brazos lo apunta como suyo enderezaSentado, para no sumarlo otra vez en el fotograma siguiente)
  if (BSm) for (const [b, m] of BSm) m.puesto.copy(b.quaternion);
}
// (y al acabar, las piernas y la cadera otra vez como sentado)
function sueltaTransicion(a) { const T = a.trans; if (!T) return; for (const [k, v] of T.base) { T.BS[k].quaternion.copy(v.q); T.BS[k].position.copy(v.p); } }
const opacidad = (obj, k) => obj.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of [].concat(o.material)) { m.transparent = k < 0.999; m.opacity = k; m.depthWrite = k > 0.5; } });
function finCharla(a) { const s = a.sentado; a.charla = null; a.obj.visible = false; opacidad(a.obj, 1); if (s) { s.visible = true; opacidad(s, 1); } }
function charlaBotillero(a, dt, bola, M) {
  const C = a.charla, o = a.obj, s = a.sentado;
  if (M?.replay) { a.update(0, 0, true, 0); return; }
  const sig = (f) => { C.fase = f; C.t = 0; };
  // (andando hasta dest, mirando adonde va; al llegar se vuelve hacia yawFin. true cuando ya está y mira donde toca)
  const anda = (dest, yawFin) => { const dx = dest.x - o.position.x, dz = dest.z - o.position.z, d = Math.hypot(dx, dz);
    let v = 0, hacia = yawFin;
    if (d > 0.02) { hacia = Math.atan2(dx, dz); v = pasoBot(d, giroCorto(hacia - o.rotation.y)); const k = Math.min(1, v * dt / d); o.position.x += dx * k; o.position.z += dz * k; }
    else { o.position.x = dest.x; o.position.z = dest.z; }
    o.rotation.y = giraMuelle(a, o.rotation.y, hacia, dt, v > 0.2 ? 4 : 3.2, v > 0.2 ? GIRO_BOT : GIRO_BOT_QUIETO);
    a.update(dt, v, true, a.yawV || 0); return d <= 0.02 && Math.abs(giroCorto(yawFin - o.rotation.y)) < 0.05 && Math.abs(a.yawV || 0) < 0.2; };
  C.t += dt;
  if (C.fase === 'levanta' || C.fase === 'sienta') {
    const sube = C.fase === 'levanta', k = Math.min(1, C.t / (sube ? CHARLA.levanta : CHARLA.sienta)), u = sube ? k : 1 - k;
    // (la figura sentada hace todo el movimiento; la de pie, escondida, sigue con su postura para que al final las dos coincidan)
    if (s && a.sentadoRig) {
      if (C.t <= dt * 1.01 && !sube) { s.visible = true; o.visible = false; }
      if (sube && C.t <= dt * 1.01) { o.visible = false; s.visible = true; }
      a.update(dt, 0, true, 0); vivoSentado(a, dt, null, true); transicionSentado(a, u);
      if (k >= 1) { if (sube) sueltaTransicion(a); if (sube) { s.visible = false; o.visible = true; o.position.copy(a.silla); o.rotation.y = a.yawSilla; sig('va'); } else finCharla(a); }
    } else {
      // (los botilleros de antes, sin esqueleto en la figura sentada: como antes, uno u otro)
      if (sube && C.t <= dt * 1.01) { o.position.copy(a.silla); o.rotation.y = a.yawSilla; }
      const dePie = u >= 0.5; o.visible = dePie; if (s) s.visible = !dePie; a.update(dt, 0, true, 0);
      if (k >= 1) { if (sube) { if (s) s.visible = false; o.visible = true; sig('va'); } else finCharla(a); }
    }
  } else if (C.fase === 'va') { if (anda(a.raya, a.yawSilla)) sig('espera'); }
  else if (C.fase === 'espera') { a.update(dt, 0, true, 0); if (M?.charla?.llego || C.t > CHARLA.espera) sig('habla'); }
  else if (C.fase === 'habla') { if (C.t <= dt * 1.01) C.dice?.(); a.talking = 0.25; a.update(dt, 0, true, 0);
    if (C.t > CHARLA.habla) { if (M?.charla) M.charla.suelta = true; sig('vuelve'); } }
  else if (C.fase === 'vuelve') { if (anda(a.silla, a.yawSilla)) sig('sienta'); }
}
// (HABLANDO COMO UNA PERSONA, NO EN BUCLE: el autor, 14 dic 2026, con su vídeo del descanso: «aún veo movimientos de los botilleros raros».
// Mientras se leía su consejo, el botillero repetía sin parar el mismo gesto de su «Habla», el mismo brazo y la misma mano. Ahora habla
// a frases: una con su «Habla», otra con su «Habla2», y entre medias se calla un momento, quieto, escuchando; cada uno a su manera
// —CARACTER: el vivo, con pausas cortas; el tranquilo, con más silencio—, y sigue mientras está abierto el consejo: a.consejo)
function hablaBotillero(a, dt) {
  const H = a.hab ||= { t: 0, d: 0.2, fase: 'calla', n: Math.random() < 0.5 ? 0 : 1 }, K = a.caracter || {}, prisa = (K.cabeza ?? 3.2) / 3.2;
  H.t += dt; if (H.fase === 'habla' && !a.char.oneShot) a.talking = 0.25;
  if (H.t < H.d) return;
  H.t = 0;
  if (H.fase === 'habla') { H.fase = 'calla'; H.d = (0.7 + Math.random() * 1.1) / prisa; a.talking = 0; return; }
  H.fase = 'habla'; H.n++;
  if (H.n % 2 === 0 && a.char.actions.Habla2) { H.d = 4.2 + Math.random() * 1.4; a.char.playOnce('Habla2', H.d, true); }   // (a su ritmo, más despacio: fit)
  else { H.d = 2 + Math.random() * 1.6; a.talking = 0.25; }
}
function mueveBotillero(a, D, dt, bola, M) {
  const o = a.obj, u = o.userData, aqui = !!(D && D.dentro && !D.fuera);
  if (a.charla) { if (D) { if (M?.charla) M.charla.suelta = true; finCharla(a); } else return charlaBotillero(a, dt, bola, M); }
  if (a.sentado) { a.sentado.visible = !aqui; if (!aqui) { sigueBola(a.sentado, bola, dt); vivoSentado(a, dt, bola); } }
  if (!aqui) { a.viene = false; u.llegado = false; o.visible = false; return; }
  // (YA EN SU SITIO, DE CARA A SU PELOTARI —29 dic 2026; el autor: «no me gusta… cómo está compuesto ese diseño»—: la pantalla se abría con él entrando de espaldas a la
  // cámara y tapando a tu pelotari hasta que llegaba, dos segundos y medio. Como los dos sentados desde el 25 de noviembre —«sin verlos andar»—, aparece de pie delante)
  if (!a.viene) { a.viene = true; u.llegado = true; a.hablaHasta = 6; a.yawV = 0; o.position.copy(a.pie); o.rotation.y = a.yawMira; }
  o.visible = D?.oculto !== a.lado;   // (mientras hablan los tuyos, los del otro lado no están: match.js, ocultaRival)
  // (el botillero nuevo, al llegar, le habla con las manos unos segundos —su «Talk with Right Hand Open» de Meshy— y luego se queda escuchando)
  if (u.llegado && a.sentadoRig && (a.hablaHasta > 0 || a.consejo)) { a.hablaHasta -= dt; hablaBotillero(a, dt); }
  a.update(dt, 0, true, 0);
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// (LA PLACA DEL BOTILLERO, UNA SOLA PARA SUS DOS SITIOS —24 dic 2026; el autor: «Cuando hacemos descanso y hablamos con el botillero, la burbuja de la
// conversación debe ser ya con el diseño actual también»—: la burbuja de antes del saque ya era la placa oscura de borde fino con su foto en una franja
// inclinada (23 dic); la charla del descanso seguía en la ventana de los vecinos de Herriz Herri —un panel redondeado de 760 px, con filo rosa y el retrato
// en un círculo—. Ahora las dos se pintan con las mismas reglas: el fondo, el borde, la franja de su camiseta con la foto, el nombre en versalitas y la
// letra (html:root delante: ui/neon.css redondea #dialog con :root :is(…) y !important, y pesa más que un «html #dialog.bot»). La charla solo añade lo suyo: va abajo en el centro, es algo más ancha —cabe un consejo de dos frases— y lleva su «toca para seguir».
// Lo vigila tools/prueba-botones.mjs: con el consejo abierto, sin esquinas redondas, con el fondo de la placa y la foto en su franja)
function estiloBotillero() {
  if (document.getElementById('bot-dice-css')) return;
  // (EL BLOQUE DE LA FOTO, CON LA MISMA INCLINACIÓN MIDA LO QUE MIDA —29 dic 2026; el autor: «cuidado, que la imagen del botillero, depende del responsive, no cuadra
  // bien»—: se inclinaba entero, 14°, y cuanto más alta la burbuja —más renglones, pantalla estrecha— más se iba hacia la derecha: la foto pisaba las primeras letras y, en
  // una ventana estrecha del ordenador, quedaba suelta en mitad de una franja. Ahora son dos esquinas cortadas siempre a la misma distancia, --bi. Y la burbuja, tan ancha
  // como haga falta para que el texto quepa en tres o cuatro renglones. tools/prueba-descanso.mjs, D4 y D7)
  document.head.appendChild(Object.assign(document.createElement('style'), { id: 'bot-dice-css', textContent: `
.bot-dice,html:root #dialog.bot{min-height:58px;box-sizing:border-box;padding:7px 14px 7px calc(var(--bf) + 13px);--bf:74px;--bi:15px;border-radius:0!important;background:rgba(10,4,26,.92)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:0 6px 18px rgba(0,0,0,.35)!important;
  color:#fff;font-weight:600;font-size:13px;line-height:1.3}   /* (la letra, por partes: «font: 600 14px/1.3 inherit» no vale y se quedaba la heredada, de 16) */
.bot-dice{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:30;display:flex;flex-direction:column;justify-content:center;width:max-content;max-width:min(340px,calc(100vw - 24px));pointer-events:none;opacity:0;transform:translate(-50%,8px);transition:opacity .25s,transform .25s}
.bot-dice.on{opacity:1;transform:translate(-50%,0)}
.bot-dice i,html:root #dialog.bot .face{position:absolute;left:0;top:0;bottom:0;width:var(--bf);height:auto;flex:none;display:block;border-radius:0;overflow:hidden;box-shadow:none;background:linear-gradient(180deg,color-mix(in srgb,var(--bc,#ff2bd6) 78%,#fff),var(--bc,#ff2bd6));clip-path:polygon(var(--bi) 0,100% 0,calc(100% - var(--bi)) 100%,0 100%)}
.bot-dice i img,html:root #dialog.bot .face img{position:absolute;left:50%;top:auto;bottom:0;height:98%;width:auto;aspect-ratio:1;max-width:none;object-fit:fill;transform:translateX(-50%)}
.bot-dice b,html:root #dialog.bot h3{display:block;margin:0;font:800 11px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:color-mix(in srgb,var(--bc,#ff7ad9) 55%,#fff)}
.bot-dice p,html:root #dialog.bot p{margin:2px 0 0;min-height:0;font-size:inherit;font-weight:inherit;line-height:inherit}
@media (hover:hover) and (pointer:fine){.bot-dice,html:root #dialog.bot{min-height:clamp(70px,4.2vw,90px);font-size:clamp(14px,.86vw,19px);--bf:clamp(88px,5.2vw,112px);--bi:clamp(18px,1.06vw,23px)}.bot-dice b,html:root #dialog.bot h3{font-size:clamp(12px,.7vw,15px)}}
body.textos-grandes :is(.bot-dice,#dialog.bot){font-size:max(16px,1vw)}body.textos-grandes :is(.bot-dice b,#dialog.bot h3){font-size:max(13px,.8vw)}
body.alto-contraste :is(.bot-dice,#dialog.bot){background:#1d0a45!important}
@media (max-height:420px){.bot-dice{bottom:calc(env(safe-area-inset-bottom) + 10px)}}
@media (hover:hover) and (pointer:fine){.bot-dice{left:auto;right:max(16px,env(safe-area-inset-right));bottom:auto;top:calc(env(safe-area-inset-top) + 136px);max-width:min(clamp(360px,20vw,460px),calc(100vw - 32px));transform:translateX(8px)}.bot-dice.on{transform:none}}
html:root #dialog.bot{display:block;gap:0;width:max-content;min-width:min(300px,calc(100vw - 32px));max-width:min(440px,calc(100vw - 32px));overflow:hidden;backdrop-filter:none;-webkit-backdrop-filter:none}
html:root #dialog.bot .body{display:block}html:root #dialog.bot .choices:empty{display:none}html:root #dialog.bot .choices button{min-height:44px}
html:root #dialog.bot .next{float:none;display:block;margin-top:5px;text-align:right;font:700 10px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.72)}
html:root #dialog.bot .next b{color:color-mix(in srgb,var(--bc,#ff7ad9) 55%,#fff)}` }));
}
/** La charla del descanso —la ventana que abre G.ui.dialog—, con la placa del botillero: estiloBotillero */
function placaCharla(B) {
  const d = document.getElementById('dialog'); if (!d) return;
  estiloBotillero(); d.classList.add('bot', 'desc'); d.style.setProperty('--bc', B.camiseta);   // (desc: dentro de la banda del descanso, pelota/bandaDescanso.js)
  const im = d.querySelector('.face img'); if (im) encajaBusto(im, { cabe: 0.7, aire: 0.1 });   // (la cabeza, centrada y con el mismo aire que en la burbuja: ui/caraAro.js)
}
// (la burbuja de tu botillero: su cara, su nombre y lo que te dice; no para el juego. En el móvil, abajo en el centro, entre el
// mando y los botones; en el ordenador, donde abajo va la barra de las teclas, a la derecha, bajo el marcador y encima de la
// grada. Antes, arriba a la izquierda, chocaba con la barra de arriba —la repetición, «toca para seguir»—; el autor, 8 dic,
// noche: «entorpecen la visión de la barra superior, de los elementos de la barra superior»)
// (Y SOLO CUANDO NO SE JUEGA. El autor, 8 dic 2026: «los mensajes no pueden interrumpir la visión del juego… que aparezcan en
// algún momento en el que no se está jugando, alguna pausa». vivo(): si se está jugando —el saque o el tanto—. Si llega en
// pleno juego, espera a la pausa siguiente (si en 12 s no la hay, no sale); y si estando a la vista empieza el saque, se va)
export function burbujaBotillero(B, texto, vivo = () => false) {
  if (vivo()) return;
  // (COMO LOS RÓTULOS DEL PARTIDO, Y PEQUEÑA —23 dic 2026; el autor: «La burbuja de texto es demasiado grande y no va con el diseño actual»—: era una tarjeta
  // redondeada, con degradado, un retrato redondo de 46 px y letra de 14; ahora, la misma placa oscura de borde fino de los comentarios —pelota/hud.js,
  // .pel-com—, el nombre en versalitas y el texto a 13 px, y más estrecha —340 px como mucho, antes 440—)
  // (CON SU FOTO —23 dic 2026, tarde; el autor: «me gustaba que apareciera la foto, la imagen… ajústalo para que siga la misma identidad visual, pero que se
  // vea la imagen del botillero»—: en el sitio de la etiqueta, su retrato en una franja inclinada del color de su camiseta, como los bloques de los rótulos,
  // de arriba abajo de la placa)
  estiloBotillero();
  document.querySelector('.bot-dice')?.remove();
  const el = document.createElement('div'); el.className = 'bot-dice'; el.style.setProperty('--bc', B.camiseta);
  el.innerHTML = `<i><img alt="" src="${retratoBotillero(B)}"></i><b>${esc(B.nombre)} · ${isEU() ? 'botileroa' : B.girl ? 'botillera' : 'botillero'}</b><p>${esc(texto)}</p>`;
  document.body.appendChild(el); encajaBusto(el.querySelector('i img'), { cabe: 0.7, aire: 0.1 });   // (la cabeza, centrada y con el mismo aire en todos: ui/caraAro.js)
  // (QUE NO PISE LOS BOTONES —23 dic 2026; el autor, con la captura del iPhone: «La burbuja de conversación se superpone»—: iba centrada abajo y, en
  // el móvil, su borde derecho quedaba debajo de DEJADA. Con los botones del partido a la vista, la burbuja se queda en el hueco que dejan:
  // centrada si cabe y, si no, arrimada a ellos con su margen; con los botones a la izquierda, lo mismo al otro lado. tools/prueba-botones.mjs, 1b)
  try { const bt = document.querySelector('.pel-root .pel-btns'), r = bt && !matchMedia('(hover:hover) and (pointer:fine)').matches ? bt.getBoundingClientRect() : null;
    if (r && r.width > 8 && r.height > 8) { const W = innerWidth, m = 12, der = r.left + r.width / 2 > W / 2, a = der ? m : r.right + m, b2 = der ? r.left - m : W - m, hueco = b2 - a;
      if (hueco > 160) { el.style.maxWidth = Math.min(340, Math.max(300, W * 0.4), hueco) + 'px'; const w = el.getBoundingClientRect().width, cx = Math.min(b2 - w / 2, Math.max(a + w / 2, W / 2)); el.style.left = cx + 'px'; }
      // (y con el móvil de pie no queda hueco al lado —los cuatro botones y la palanca ocupan todo el ancho—: justo encima de lo que se ve de ellos (la zona donde vale la palanca sube hasta media pantalla), a lo ancho. Se quedaba debajo de CORTADA y DEJADA. 28 dic 2026)
      else { const st = document.querySelector('.pel-root .pel-stickhint')?.getBoundingClientRect(), alto = Math.min(r.top, st?.height ? st.top : r.top); el.style.width = 'max-content'; el.style.maxWidth = Math.min(340, W - 24) + 'px'; el.style.bottom = Math.round(innerHeight - alto + 12) + 'px'; } } } catch (e) { /* como estaba */ }
  void el.offsetWidth; el.classList.add('on');   // (sin esperar al fotograma: con el juego cargado, el siguiente puede tardar)
  const t0 = performance.now(), mira = setInterval(() => { if (!el.isConnected) return clearInterval(mira);
    if (vivo() || performance.now() - t0 > 4600) { clearInterval(mira); el.classList.remove('on'); setTimeout(() => el.remove(), 400); } }, 150);
}
function senalaJuez(J, call, b, col, court) {
  if (!J?.length || !call) return;
  // (13 dic 2026, el autor: «Los jueces solo tienen que levantar la mano cuando es falta o tanto y quizá caminar un poco, pero poco
  // más». En Herri Pilota, también el tanto limpio —el bote, el tanto— lo marca con la mano el juez más cerca de donde acaba la pelota;
  // y ya no señalan el marcador con el color ni le pasan la pelota al que saca —abajo—)
  if (PILOTA_APP || (call !== 'bote' && call !== 'tanto')) {
    const z = ['chapa', 'alta', 'lado', 'corta'].includes(call) ? 0 : b?.z ?? COURT.FALTA;
    let best = J[0]; for (const j of J) if (Math.abs(j.zl - z) < Math.abs(best.zl - z)) best = j;
    best.alza = ALZA;
  }
  if (PILOTA_APP) return;
  // EL COLOR DEL TANTO (el autor, 10 dic 2026: «uno de los jueces se gira hasta el marcador e indica hacia qué color va el tanto,
  // si es hacia el rojo o hacia el azul»): el juez más cerca del frontis, acabada su señal si la hace él, se vuelve hacia el
  // marcador y lo señala con el brazo derecho estirado, hacia la fila de ese color (los azules arriba y los colorados abajo)
  const B = court?.bigBoard; if (!B || (col !== 'azul' && col !== 'rojo')) return;
  let jm = J[0]; for (const j of J) if (j.zl < jm.zl) jm = j;
  const pl = B.children.find(o => o.isMesh && o.geometry?.parameters?.height), h = pl?.geometry.parameters.height || 2;
  B.updateMatrixWorld(true); jm.indicaA = B.localToWorld(new THREE.Vector3(0, (pl?.position.y ?? 4.9) + (col === 'azul' ? 0.25 : -0.25) * h, 0.15));
  jm.indicaEspera = jm.alza > 0 ? ALZA - 0.3 : 0.1; jm.indica = INDICA;
}
// la señal del juez: levanta el brazo derecho un momento y lo baja (antes saludaba con la mano, el gesto de los vecinos, y no se
// entendía que era tanto). Se pone encima de la animación: cada hueso del brazo se gira lo justo para que apunte arriba, sea cual
// sea su postura, y se mezcla con la de reposo al subir y al bajar.
// (12 dic 2026; el autor: «los movimientos de los brazos de los jueces actuales se quedan con el brazo derecho hacia arriba. Y no
// funcionan así»: lo tenía 2,2 s tieso apuntando al cielo. Ahora es un gesto de un segundo —sube en 0,2 s, aguanta 0,4 y baja— y
// con el brazo de una persona: algo abierto y adelantado, y el codo un poco doblado, con el antebrazo más vertical que el brazo)
const ALZA = 1.0, _ja = new THREE.Vector3(), _jb = new THREE.Vector3(), _jd = new THREE.Vector3(), _jq = new THREE.Quaternion(), _jq2 = new THREE.Quaternion(), _jq3 = new THREE.Quaternion(), _jI = new THREE.Quaternion(), _jf = new THREE.Vector3(), _jg = new THREE.Vector3(), _jh = new THREE.Vector3();
// EL BRAZO VUELVE A SU SITIO (12 dic 2026; el autor: «los jueces actuales se quedan con el brazo derecho hacia arriba»). Los gestos
// del juez giran el brazo y el antebrazo encima de lo que deja la animación. Pero el reposo de estos modelos no mueve esos huesos
// en cada fotograma, así que lo girado en el fotograma anterior seguía puesto y, al acabar el gesto, el brazo se quedaba arriba (o
// señalando el marcador) el resto del partido. Antes de los gestos se devuelve cada hueso a como lo dejó la animación —si es que
// nadie lo ha movido desde nuestro último giro— y después se apunta cómo queda, para saberlo en el fotograma siguiente
function reposaBrazo(j) {
  if (!j.glb?.root) return;
  if (!j.brazo) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightArm', 'RightForeArm', 'RightHand', 'Spine1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.brazo = B; }
  const M = j.brazoBase || (j.brazoBase = new Map());
  // (TODOS LOS QUE SE TOCAN, NO SOLO DOS —26 dic 2026; el autor: «la mano le vibra al tirar la moneda»—: se devolvían el brazo y el antebrazo derechos, pero
  // sostieneJuez gira también la mano, y relajaBrazos, el brazo izquierdo: esos se mezclaban unas imágenes con la animación y otras con lo que quedó en la
  // imagen anterior, según si el reposo había movido el hueso. Medido en la jueza al levantar la chapa: la mano giraba 200° en un cuarto de segundo, 44° en
  // una sola imagen. Ahora, los dos brazos enteros y los huesos de la respiración. __juezAntes: como estaba)
  if (!j.gesto) { const G = j.gesto = []; if (!globalThis.__juezAntes) j.glb.root.traverse(o => { if (o.isBone && /(RightHand|LeftArm|LeftForeArm|Spine2|LeftShoulder|RightShoulder)$/.test(o.name) && !G.some(x => x.name === o.name)) G.push(o); }); }
  for (const b of [j.brazo.RightArm, j.brazo.RightForeArm, ...j.gesto]) { if (!b) continue;
    let m = M.get(b); if (!m) M.set(b, m = { base: b.quaternion.clone(), puesto: b.quaternion.clone() });
    if (m.puesto.angleTo(b.quaternion) < 1e-4) b.quaternion.copy(m.base); else m.base.copy(b.quaternion); }
}
// LA RESPIRACIÓN DE LOS JUECES (26 dic 2026; el autor: «Los jueces son muy pálidos y con poco realismo»). Su reposo era un corte de una décima de segundo
// del principio de otro gesto, repetido en vaivén ocho veces más despacio: el cuerpo iba y venía a golpes cada 0,8 s —la cadera 4°, la cabeza 4 cm, las
// manos 2-3 cm, en línea recta y con parones—. Ahora su reposo es una postura quieta (glbChar.js, clipQuieto) y encima respiran: el pecho sube un poco y
// los hombros con él, cada 3,8 s, sin esquinas; andando, nada. Después de reposaBrazo, que devuelve esos huesos a su postura en cada imagen
const RESPIRA = { cada: 3.8, pecho: 0.012, hombro: 0.009 };
function respiraJuez(j, dt) {
  const R = j.glb?.root; if (!R || globalThis.__juezAntes) return;
  let B = j.respira; if (!B) { B = j.respira = { t: Math.random() * RESPIRA.cada, w: 0 }; for (const o of j.gesto || []) { const k = /(Spine2|LeftShoulder|RightShoulder)$/.exec(o.name); if (k) B[k[1]] = o; } }
  B.t += dt; B.w += (((j.speed || 0) < 0.25 ? 1 : 0) - B.w) * Math.min(1, dt * 3); if (B.w < 0.01) return;
  const s = (1 - Math.cos(B.t * 2 * Math.PI / RESPIRA.cada)) / 2 * B.w;
  R.getWorldQuaternion(_rQ); _rF.set(0, 0, 1).applyQuaternion(_rQ).setY(0).normalize(); _rR.crossVectors(_rY, _rF).normalize();   // (delante y su izquierda)
  giraMundo(B.Spine2, _rR, -RESPIRA.pecho * s); giraMundo(B.LeftShoulder, _rF, RESPIRA.hombro * s); giraMundo(B.RightShoulder, _rF, -RESPIRA.hombro * s);
}
function anotaBrazo(j) { if (j.brazoBase) for (const [b, m] of j.brazoBase) m.puesto.copy(b.quaternion); }
// LOS JUECES, RELAJADOS (13 dic 2026; el autor: «que los jueces tengan una postura más relajada cuando están siguiendo el partido, con la mirada
// también. Que estén con los brazos relajados»). Su quieto es el de los pelotaris, de espera: los brazos algo adelantados y los codos doblados, en
// tensión. Parado, encima de la animación: los dos brazos caen junto al cuerpo, apenas separados, con el codo un poco doblado y la mano junto al
// muslo; andando, los de la animación, que se balancean. Las señales —la falta, el tanto, pasar la pelota— salen de aquí (brazoJuez y los demás,
// después). La mirada, la de siempre: sigue la pelota (people.js, mira)
const _rF = new THREE.Vector3(), _rR = new THREE.Vector3(), _rT = new THREE.Vector3(), _rQ = new THREE.Quaternion(), _rY = new THREE.Vector3(0, 1, 0);
function relajaBrazos(j, dt) {
  const R = j.glb?.root; if (!R) return;
  let B = j.relaja; if (!B) { B = j.relaja = { w: 0 }; R.traverse(o => { if (o.isBone) for (const k of ['LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); }
  B.w += (((j.speed || 0) < 0.25 ? 1 : 0) - B.w) * Math.min(1, dt * 3);
  R.updateMatrixWorld(true);
  _rF.set(0, 0, 1).applyQuaternion(R.getWorldQuaternion(_rQ)).setY(0).normalize(); _rR.crossVectors(_rY, _rF).normalize();   // (delante y su izquierda)
  // (ANDANDO, LOS BRAZOS UN POCO SEPARADOS —16 dic 2026; el autor: «revisa las posturas de los jueces… hacen cosas raras»—: con el andar de
  // Patxi y de Arantxa, el brazo se iba hacia dentro al balancearse y la jueza llevaba la mano por delante de la entrepierna; cada brazo, 10°
  // hacia fuera desde el hombro, y su balanceo, el de la animación)
  // (medido: la mano, a menos de 16 cm del centro de la cadera hacia su lado, se aparta lo que falta abriendo el brazo desde el hombro)
  if (B.w < 0.99) { if (B.Hips === undefined) { B.Hips = null; R.traverse(o => { if (!B.Hips && o.isBone && /Hips$/.test(o.name)) B.Hips = o; }); }
    if (B.Hips) { B.Hips.getWorldPosition(_rT);
      for (const [s, lado] of [['Left', 1], ['Right', -1]]) { const arm = B[s + 'Arm'], hand = B[s + 'Hand']; if (!arm || !hand) continue;
        const fuera = hand.getWorldPosition(_ja).sub(_rT).dot(_rR) * lado, falta = 0.16 - fuera;
        if (falta > 0) giraMundo(arm, _rF, lado * Math.min(0.5, falta / 0.6) * (1 - B.w)); } } }
  if (B.w < 0.01) return;
  for (const [s, lado] of [['Left', 1], ['Right', -1]]) {
    const arm = B[s + 'Arm'], fore = B[s + 'ForeArm'], hand = B[s + 'Hand']; if (!arm || !fore || !hand) continue;
    for (const [b, c, dx, df] of [[arm, fore, 0.13, -0.03], [fore, hand, 0.04, 0.2]]) {
      const dir = _rT.set(0, -1, 0).addScaledVector(_rR, dx * lado).addScaledVector(_rF, df).normalize();
      b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
      _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, B.w);
      b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2);
      b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
    }
  }
}
// (Y SIN METER LA MANO EN EL MUSLO —14 dic 2026, noche; el autor: «Las manos deben estar perfectas»—: con los brazos caídos, el pulgar de los
// jueces entraba 2 cm en el pantalón, y al que lleva la pelota, al sostenerla, la mano entera 6 cm en la pernera. Al final de todo —con la
// mano ya como queda: relajada, con la pelota o haciendo la señal—, de vez en cuando se mide en su malla —manosDentro— y el brazo se separa del
// cuerpo, desde el hombro, lo justo para que no entre; si ya no roza, vuelve poco a poco)
function separaBrazos(j, dt) {
  const R = j.glb?.root, B = j.relaja; if (!R || !B || !B.LeftArm || !B.RightArm) return;
  B.abre ||= { Left: 0, Right: 0 }; B.abreV ||= { Left: 0, Right: 0 }; B.t = (B.t ?? Math.random() * 0.6) - dt;   // (cada uno en su momento: si coinciden todos en la misma imagen, esa imagen tarda)
  // (LO JUSTO, Y VUELVE —16 dic 2026; el autor: «sigo viendo posiciones y movimientos que no son muy normales»—: los dos jueces se quedaban el
  // partido entero con los brazos abiertos 30°, como en la postura de la piel. Al sostener la pelota la mano se mete mucho en la pernera y el
  // brazo se abría hasta el tope, medio radián; después volvía a 0,6° por segundo y, con la cámara lejos —más de 8 m, sin medir—, no volvía
  // nunca. Medido en la jueza, con los brazos caídos le bastan 9° para no rozar. Ahora abre a pasos más cortos, hasta 17° como mucho, y vuelve
  // a 1° por segundo; lejos de la cámara, sin medir, también vuelve)
  if (B.t <= 0) { B.t = 0.6; const d = manosDentro(R);
    for (const s of ['Left', 'Right']) { const r = d?.[s], pen = r ? Math.max(r.palma, r.Thumb, r.Index, r.Middle, r.Ring, r.Pinky) : -1;
      B.abre[s] = pen > 0.003 ? Math.min(0.3, B.abre[s] + Math.min(0.1, pen * 2.5) + 0.01) : pen < 0.001 ? Math.max(0, B.abre[s] - (d ? 0.01 : 0.02)) : B.abre[s]; } }
  R.getWorldQuaternion(_rQ); _rF.set(0, 0, 1).applyQuaternion(_rQ).setY(0).normalize();
  // (con la chapa en la mano, el derecho no: la apartaba unos centímetros de donde la deja sostieneJuez)
  for (const [s, lado] of [['Left', 1], ['Right', -1]]) { B.abreV[s] += (B.abre[s] - B.abreV[s]) * (1 - Math.exp(-dt * 5)); const k = s === 'Right' ? 1 - Math.min(1, j.sosW || 0) : 1; if (B.abreV[s] * k > 1e-3) giraMundo(B[s + 'Arm'], _rF, lado * B.abreV[s] * k); }
}
// LOS APLAUSOS DE LOS PELOTARIS, SIN ENTRECRUZAR LAS MANOS (16 dic 2026; el autor: «Revisa que los jugadores aplaudan bien también, que no
// entrecrucen las manos»). En su celebración con aplauso a la grada —Celebrate2, por encima de la cabeza— las manos de Meshy, con sus tacos, se
// metían hasta 3 cm la una en la otra, con los dedos cruzados a 64-75° y las palmas sin mirarse —medido en su malla, tools/_tmp-ver/_sonda-celebra.mjs—.
// Cuando las manos se juntan —a menos de 30 cm—, cada brazo lleva su mano a su sitio, palma contra palma en la línea de una muñeca a la otra,
// los dedos paralelos y a la distancia de lo que abultan las dos: lo que sobresale cada mano por la palma, medido en su piel (grosorPalma)
const AP_CLIP = /^(Celebrate2|Aplaude)/, _aL = new THREE.Vector3(), _aR = new THREE.Vector3(), _aA = new THREE.Vector3(), _aM = new THREE.Vector3(), _aF = new THREE.Vector3(), _aG = new THREE.Vector3(), _aN = new THREE.Vector3(), _aD = new THREE.Vector3();
function grosorPalma(R, A, s) {
  const V = A.verts ||= (() => { const L = { Left: [], Right: [] }; R.traverse(m => { if (!m.isSkinnedMesh) return; const nb = m.skeleton.bones.map(b => b.name), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; if (!si) return;
    for (let i = 0; i < si.count; i++) { let best = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } } const n = nb[best] || '';
      if (/LeftHand/.test(n)) L.Left.push([m, i]); else if (/RightHand/.test(n)) L.Right.push([m, i]); } }); return L; })();
  const M = A['M' + s]; manoEjes(M, _aD, _aN); const w = M.ha.getWorldPosition(_aG); let mx = 0;
  for (const [m, i] of V[s]) mx = Math.max(mx, m.getVertexPosition(i, _aF).applyMatrix4(m.matrixWorld).sub(w).dot(_aN)); return mx;
}
function aplausoLimpio(ch, dt) {
  const R = ch?.root; if (!R) return;
  const A = ch._aplauso ||= (() => { const o = { k: 0 }; R.traverse(b => { if (b.isBone) for (const n of ['LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'LeftHandMiddle1', 'LeftHandPinky1', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!o[n] && new RegExp('(^|:|rig)' + n + '$').test(b.name)) o[n] = b; });
    for (const s of ['Left', 'Right']) o['M' + s] = { fo: o[s + 'ForeArm'], ha: o[s + 'Hand'], idx: o[s + 'HandIndex1'], mid: o[s + 'HandMiddle1'], pin: o[s + 'HandPinky1'], der: s === 'Right' }; return o; })();
  if (!A.LeftHand || !A.RightHand || !A.LeftHandMiddle1 || !A.RightHandMiddle1) return;
  // (cuánto: según lo cerca que estén las manos —de nada a 30 cm a del todo a 20—, que ya cambia sin saltos con el gesto; lo único que se suaviza
  // es empezar y acabar la celebración. Suavizando también la cercanía, en un aplauso tan rápido llegaba tarde y las manos se metían igual)
  const clip = AP_CLIP.test(ch.oneShot?.name || ch.currentName || ''); A.kc = (A.kc || 0) + ((clip ? 1 : 0) - (A.kc || 0)) * (1 - Math.exp(-dt * 8));
  if (A.kc < 0.01) { A.kc = 0; A.k = 0; return; }
  R.updateMatrixWorld(true); A.LeftHand.getWorldPosition(_aL); A.RightHand.getWorldPosition(_aR); const d = _aL.distanceTo(_aR);
  A.k = A.kc * THREE.MathUtils.smoothstep(0.3 - d, 0, 0.1); if (A.k < 0.01) return;
  _aA.copy(_aR).sub(_aL); if (_aA.lengthSq() < 1e-8) return; _aA.normalize(); _aM.copy(_aL).add(_aR).multiplyScalar(0.5);
  // (lo que abulta cada mano, medido en las primeras imágenes del aplauso con las palmas ya una frente a otra; se queda con lo más)
  const g = (A.gL ?? 0.045) + (A.gR ?? 0.045) + 0.004, sep = Math.max(d, g);
  _aF.copy(_aM).addScaledVector(_aA, -sep / 2); brazoA(A.LeftArm, A.LeftForeArm, A.LeftHand, _aF, A.k);
  _aF.copy(_aM).addScaledVector(_aA, sep / 2); brazoA(A.RightArm, A.RightForeArm, A.RightHand, _aF, A.k);
  // (los dedos, paralelos: hacia donde apuntan los dos de media, sin la componente de una mano a otra)
  manoEjes(A.MLeft, _aD, _aN); _aF.copy(_aD); manoEjes(A.MRight, _aD, _aN); _aF.add(_aD).addScaledVector(_aA, -_aF.dot(_aA)); if (_aF.lengthSq() < 1e-6) return; _aF.normalize();
  ponMano(A.MLeft, _aA, _aF, A.k, 1.6); ponMano(A.MRight, _aA.clone().negate(), _aF, A.k, 1.6);
  dedosSueltos(A.MLeft, A.k, 0.25); dedosSueltos(A.MRight, A.k, 0.25);
  if (A.k > 0.95 && (A.med ?? 0) < 1.5) { A.med = (A.med ?? 0) + dt; R.updateMatrixWorld(true); A.gL = Math.max(A.gL ?? 0, grosorPalma(R, A, 'Left')); A.gR = Math.max(A.gR ?? 0, grosorPalma(R, A, 'Right')); }
}
// SE APRIETA LOS TACOS, PALMA CONTRA PALMA (16 dic 2026; el autor: «los pelotaris sí que hacen un movimiento como de tocarse los tacos con una
// mano… como si se apretaran los tacos para pegárselo a la mano, pero nuestros pelotaris a veces hacen un movimiento como que entrecruzan las
// manos… que los movimientos sean orgánicos, naturales y lógicos»). En el gesto Tacos (pelotaMoves.js) una mano —una vez la izquierda, la
// siguiente la derecha— se queda delante de la tripa con la palma arriba, algo vuelta hacia la otra, y la otra baja encima, palma contra palma:
// aprieta tres veces, y en cada una se desliza 2 cm hacia los dedos, como quien pega una cinta. Entre las dos, lo que abultan sus palmas, medido
// en su piel (grosorSoloPalma): ninguna se mete en la otra ni los dedos se cruzan entre sí. Al llegar y al irse, la de encima, desde más arriba
const TACOS_CLIP = /^Tacos/, _tkF = new THREE.Vector3(), _tkI = new THREE.Vector3(), _tkN = new THREE.Vector3(), _tkD = new THREE.Vector3(), _tkNp = new THREE.Vector3(), _tkDp = new THREE.Vector3(),
  _tkC = new THREE.Vector3(), _tkW = new THREE.Vector3(), _tkH = new THREE.Vector3(), _tkP = new THREE.Vector3(), _tkQ = new THREE.Quaternion();
const _tkSs = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
// (lo que abulta la palma —sin los dedos— desde el hueso de la mano hacia donde mira: los puntos de su piel que mueve sobre todo ese hueso)
function grosorSoloPalma(R, T, s) {
  const V = T.vp ||= (() => { const L = { Left: [], Right: [] }; R.traverse(m => { if (!m.isSkinnedMesh) return; const nb = m.skeleton.bones.map(b => b.name), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; if (!si) return;
    for (let i = 0; i < si.count; i++) { let best = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } } const n = nb[best] || '';
      if (/(^|:|rig)LeftHand$/.test(n)) L.Left.push([m, i]); else if (/(^|:|rig)RightHand$/.test(n)) L.Right.push([m, i]); } }); return L; })();
  if (!V[s].length) return null;
  const M = T['M' + s]; manoEjes(M, _tkD, _tkN); const w = M.ha.getWorldPosition(_tkH); let mx = 0;
  for (const [m, i] of V[s]) mx = Math.max(mx, m.getVertexPosition(i, _tkP).applyMatrix4(m.matrixWorld).sub(w).dot(_tkN)); return mx;
}
export const tacosSentado = (ch, dt, w) => tacosLimpio(ch, dt, w);
function centroPalma(M, h, out) { M.ha.getWorldPosition(_tkH); return out.copy(M.mid.getWorldPosition(out)).sub(_tkH).normalize().multiplyScalar(h).add(_tkH); }
// (Y SENTADO EN EL DESCANSO —22 dic 2026; el autor: «cuando el pelotari está sentado y le está hablando el botillero, las manos, en vez de tenerlas
// en forma de garra, que esté tocándose los tacos, tocando palma con palma»—: lo mismo, sin gesto: sent, lo sentado que está, de 0 a 1. Las manos se
// juntan sobre los muslos, aprieta tres veces y se quedan quietas un rato, palma con palma; así todo el descanso. match.js lo pide después de
// poner la postura de sentado, que lleva ella los brazos)
function tacosLimpio(ch, dt, sent = 0) {
  const R = ch?.root; if (!R) return; const os = ch.oneShot;
  const T = ch._tacos ||= (() => { const o = { lado: null, n: 0, g: {} }; R.traverse(b => { if (b.isBone) for (const n of ['LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'LeftHandMiddle1', 'LeftHandPinky1', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!o[n] && new RegExp('(^|:|rig)' + n + '$').test(b.name)) o[n] = b; });
    for (const s of ['Left', 'Right']) o['M' + s] = { fo: o[s + 'ForeArm'], ha: o[s + 'Hand'], idx: o[s + 'HandIndex1'], mid: o[s + 'HandMiddle1'], pin: o[s + 'HandPinky1'], der: s === 'Right' }; return o; })();
  if (!sent && ch.sentado) return;
  // (SI EL GESTO SE CORTA A MEDIAS, LAS MANOS SE SUELTAN POCO A POCO —23 dic 2026—: cuando le llega la pelota con los tacos a medio apretar, el gesto se
  // deja en ese momento —tic, más abajo— y el clip se funde con la espera, pero este ajuste de las manos se quitaba de una imagen a la siguiente: la
  // mano derecha, medio metro de golpe —62 m/s; el antebrazo, 36—. Ahora se va en dos décimas, desde donde estaba. tools/prueba-ritmo.mjs, R5, en
  // partidos largos)
  const enClip = TACOS_CLIP.test(os?.name || ''), seVa = !sent && !enClip && (T.kU || 0) > 0.01 && !!T.lado;
  if ((!sent && !enClip && !seVa) || !T.LeftHand || !T.RightHand || !T.LeftHandMiddle1 || !T.RightHandMiddle1 || !T.LeftArm || !T.RightArm || !T.LeftHandIndex1 || !T.RightHandIndex1) { T.lado = null; T.sT = 0; T.kU = 0; return; }
  if (!T.lado) { T.n++; T.lado = T.n % 2 ? 'Left' : 'Right'; T.med = 0; }   // (cada vez, la otra mano)
  // (lo que abulta cada palma, desde la primera imagen: la palma va con el hueso de la mano, y se mide igual en cualquier postura)
  if (T.g.Left == null) { R.updateMatrixWorld(true); for (const s of ['Left', 'Right']) T.g[s] = grosorSoloPalma(R, T, s) ?? 0.03; }
  if (sent) T.sT = (T.sT || 0) + dt;
  if (seVa) T.fU = (T.fU || 0) + dt; else T.fU = 0;
  const t = sent ? T.sT % 4.6 : seVa ? T.tU : (os.d || 0) - (os.t || 0), k = sent ? sent * _tkSs(0.1, 0.7, T.sT) : seVa ? T.kU * (1 - _tkSs(0, 0.2, T.fU)) : _tkSs(0.12, 0.42, t) * (1 - _tkSs(1.5, 1.8, t));   // (el clip dura 2 s)
  if (!sent && !seVa) { T.tU = t; T.kU = k; } else if (sent) T.kU = 0;
  if (k < 0.01) { if (seVa) { T.lado = null; T.kU = 0; } return; }
  const re = T.lado, ap = re === 'Left' ? 'Right' : 'Left', sg = re === 'Left' ? 1 : -1, Mr = T['M' + re], Mp = T['M' + ap];
  R.updateMatrixWorld(true);
  // (los ejes del cuerpo: adelante, en horizontal, y su izquierda; y el largo del brazo, para los de otra talla)
  R.getWorldQuaternion(_tkQ); _tkF.set(0, 0, 1).applyQuaternion(_tkQ).setY(0).normalize(); _tkI.set(_tkF.z, 0, -_tkF.x);
  const brazo = T.brazo ||= T.LeftArm.getWorldPosition(_tkC).distanceTo(T.LeftForeArm.getWorldPosition(_tkW)) + _tkW.distanceTo(T.LeftHand.getWorldPosition(_tkH)), e = brazo / 0.53;
  const hr = T['h' + re] ||= Mr.mid.getWorldPosition(_tkC).distanceTo(Mr.ha.getWorldPosition(_tkW)) * 0.75, hp = T['h' + ap] ||= Mp.mid.getWorldPosition(_tkC).distanceTo(Mp.ha.getWorldPosition(_tkW)) * 0.75;
  // (la que recibe: delante de la tripa, un poco hacia su lado; la palma arriba y algo vuelta hacia la otra mano; los dedos adelante)
  T.LeftArm.getWorldPosition(_tkC); T.RightArm.getWorldPosition(_tkW); _tkC.add(_tkW).multiplyScalar(0.5).addScaledVector(_tkF, 0.3 * e).addScaledVector(_tkI, sg * 0.04 * e); _tkC.y -= 0.31 * e;
  _tkN.set(0, 0.82, 0).addScaledVector(_tkI, -sg * 0.57).normalize();
  _tkD.copy(_tkF).addScaledVector(_tkI, -sg * 0.3); _tkD.addScaledVector(_tkN, -_tkD.dot(_tkN)).normalize();
  _tkW.copy(_tkC).addScaledVector(_tkD, -hr); brazoA(T[re + 'Arm'], T[re + 'ForeArm'], T[re + 'Hand'], _tkW, k); ponMano(Mr, _tkN, _tkD, k, 1.3);
  // (la que aprieta: encima, palma contra palma, los dedos adelante y algo hacia el otro lado, que viene del suyo. Cada apretón, un tercio de
  // segundo: baja hasta tocar, se desliza hacia los dedos de la otra y vuelve a subir)
  const ss = (x) => x * x * (3 - 2 * x), ph = (t - 0.45) * 3, f = ph - Math.floor(ph), dentro = ph >= 0 && ph < 3;
  // (sentado, entre apretón y apretón se quedan juntas: la de encima apoyada, sin separarse)
  const suelta = sent && !(dentro && (f < 0.35 ? ph >= 1 : ph < 2)) ? 0.004 : 0.016;
  const lev = (dentro ? (f < 0.35 ? suelta * (1 - ss(f / 0.35)) : f < 0.7 ? 0 : suelta * ss((f - 0.7) / 0.3)) : suelta) + 0.07 * (1 - k);
  const desl = dentro ? (f < 0.35 ? 0 : f < 0.7 ? 0.02 * ss((f - 0.35) / 0.35) : 0.02 * (1 - ss((f - 0.7) / 0.3))) : 0;
  const g = (T.g[re] ?? 0.026) + (T.g[ap] ?? 0.026) + 0.002;
  _tkNp.copy(_tkN).negate(); _tkDp.copy(_tkF).addScaledVector(_tkI, sg * 0.35); _tkDp.addScaledVector(_tkNp, -_tkDp.dot(_tkNp)).normalize();
  for (let it = 0; it < 2; it++) {
    centroPalma(Mr, hr, _tkC).addScaledVector(_tkN, g + lev * e).addScaledVector(_tkD, desl * e);   // (donde va el centro de su palma)
    if (it === 0) _tkW.copy(_tkC).addScaledVector(_tkDp, -hp); else _tkW.copy(T.Wp).add(_tkC.sub(centroPalma(Mp, hp, _tkP)));
    T.Wp = (T.Wp || new THREE.Vector3()).copy(_tkW);
    // (LA SEGUNDA PASADA, CON EL MISMO PESO —23 dic 2026—: iba entera, y en la primera imagen del gesto —con un 1 % de peso— la mano de encima se iba de
    // golpe hasta la otra, que aún colgaba a su lado: medio metro en una imagen, 59 m/s; y al acabar, lo mismo de vuelta. Pasaba en cada gesto.
    // tools/prueba-ritmo.mjs, R5, en partidos largos)
    brazoA(T[ap + 'Arm'], T[ap + 'ForeArm'], T[ap + 'Hand'], _tkW, k); ponMano(Mp, _tkNp, _tkDp, k, 1.3);
  }
  // (los dedos de las dos, casi estirados a lo largo de la mano: la de abajo con los dedos encogidos hacia arriba se metía en la de encima)
  dedosSueltos(Mr, k, 0.12); dedosSueltos(Mp, k, 0.3);
  // (lo que abulta cada palma, sin los dedos, medido en las primeras imágenes con las manos ya juntas; se queda con lo más)
  if (k > 0.95 && T.med < 0.4) { T.med += dt; R.updateMatrixWorld(true); for (const s of ['Left', 'Right']) { const v = grosorSoloPalma(R, T, s); if (v != null) T.g[s] = Math.max(T.g[s], v); } }
}
// (Y LOS PELOTARIS, IGUAL —15 dic 2026; el autor: «cuando balancea la mano para pasar la pelota, se atraviesa parte del muslo»—: de pie entre
// tanto y tanto, con los brazos caídos, el pulgar se metía 3 cm en la pernera, medido en su malla. Mientras tiene los brazos libres —ni pegando,
// ni armando, ni con la pelota, ni celebrando—, el brazo se separa del cuerpo desde el hombro lo justo para que la mano no entre. Aquí se mide
// con la separación ya puesta: si aún roza, un poco más; si sobra, vuelve poco a poco; y al usar los brazos para otra cosa, fuera)
function separaPelotari(ch, libre, dt) {
  const R = ch?.root; if (!R) return;
  const B = ch._sepa ||= (() => { const o = { abre: { Left: 0, Right: 0 }, abreV: { Left: 0, Right: 0 }, t: Math.random() * 0.3 }; R.traverse(b => { if (b.isBone) for (const k of ['LeftArm', 'RightArm']) if (!o[k] && new RegExp(k + '$').test(b.name)) o[k] = b; }); return o; })();
  if (!B.LeftArm || !B.RightArm) return;
  if (!libre) { B.abre.Left = B.abre.Right = 0; B.t = Math.random() * 0.3; }
  R.getWorldQuaternion(_rQ); _rF.set(0, 0, 1).applyQuaternion(_rQ).setY(0).normalize();
  for (const [s, lado] of [['Left', 1], ['Right', -1]]) { B.abreV[s] += (B.abre[s] - B.abreV[s]) * (1 - Math.exp(-dt * 10)); if (B.abreV[s] > 1e-3) giraMundo(B[s + 'Arm'], _rF, lado * B.abreV[s]); }
  // (de entrada, un poco —3°, los brazos de una persona de pie no cuelgan pegados—; y se mide cada décima)
  if (libre && (B.t -= dt) <= 0) { B.t = 0.3; const d = manosDentro(R);
    if (d) for (const s of ['Left', 'Right']) { const r = d[s], pen = Math.max(r.palma, r.Thumb, r.Index, r.Middle, r.Ring, r.Pinky);
      B.abre[s] = Math.max(0.05, pen > 0.002 ? Math.min(0.3, B.abre[s] + pen * 5 + 0.015) : pen < 0.0005 ? B.abre[s] - 0.004 : B.abre[s]); }
    // (lejos de la cámara no se mide: vuelve poco a poco, que si no se quedaba abierto todo el partido, como les pasaba a los jueces)
    else for (const s of ['Left', 'Right']) B.abre[s] = Math.max(0.05, B.abre[s] - 0.01); }
}
// LA CABEZA DE LOS JUECES (16 dic 2026; el autor: «revisa las posturas de los jueces porque no me gusta, hacen cosas raras»). Seguían la
// pelota girando el cuerpo hacia el punto del suelo bajo ella, y la cabeza se quedaba como la dejaba su animación de quietos: el juez, con la
// barbilla en el pecho, mirando al suelo. Ahora, de pie, la cara va a la pelota de verdad —a su altura— o, sin pelota en juego, a los
// pelotaris; como mucho 60° a los lados, 12° abajo y 40° arriba sobre su cuerpo, el cuello un 40 % y la cabeza el resto, y suave, como
// unos ojos que la siguen. Andando, la de la animación
const _cA = new THREE.Vector3(), _cB = new THREE.Vector3(), _cF = new THREE.Vector3(), _cL = new THREE.Vector3(), _cQ = new THREE.Quaternion(), _cQ2 = new THREE.Quaternion(), _cP = new THREE.Quaternion(), _cI = new THREE.Quaternion(), _cS = new THREE.Vector3();
const giraQ = (b, D) => { b.parent.getWorldQuaternion(_cP); b.getWorldQuaternion(_cQ2); b.quaternion.copy(_cP.invert().multiply(D).multiply(_cQ2)); b.updateWorldMatrix(false, true); };
// (adonde mira el juez mientras anda en la fila de la salida o espera en ella: al frente, a la altura de los ojos. Antes miraba al medio de los
// pelotaris, que en la fila tiene uno delante y otro detrás, y la cabeza se le iba hacia un lado; el autor, 16 dic 2026: «cuando salen con los
// jueces, las cabezas giran de una manera un poco extraña»)
const _dJz = new THREE.Vector3();
function delanteJuez(j) { const y = (j.obj ? j.obj.getWorldPosition(_dJz).y : 0) + 1.55, h = j.heading || 0; return _dJz.set(j.pos.x + Math.sin(h) * 4, y, j.pos.z + Math.cos(h) * 4); }
// EL CUELLO Y LA CABEZA, SIN TIRONES (16 dic 2026; el autor: «hay momentos en los que giran las cabezas de una manera rara… que giren de una manera
// más orgánica, no que vayan como a poco»). Medido en la salida (tools/_tmp-ver/_sonda-giros.mjs): la cabeza de los cuatro iba a saltos —quieta
// varias imágenes y luego 10° de golpe, a más de 300°/s en una sola imagen—: las animaciones de reposo traen la cabeza a pasos, y al pararse la
// jueza la mirada entraba de una vez. Ahora, al final de cada imagen, el giro del cuello y de la cabeza respecto a su hueso de arriba va detrás
// del que piden, con dos filtros seguidos de 45 ms —sin arranques secos—. Si en una imagen nadie lo ha vuelto a poner, se toma el de antes:
// no se suma nada imagen tras imagen
const SUAVE_CABEZA = 0.045;
function suavizaCabeza(root, dt) {
  if (!(dt > 0)) return;
  const S = root.userData._suaveCab ||= (() => { const B = []; root.traverse(o => { if (o.isBone && /(Neck|Head)$/.test(o.name) && !/Top|End/.test(o.name)) B.push(o); });
    B.sort((a, b) => (/Neck$/.test(a.name) ? 0 : 1) - (/Neck$/.test(b.name) ? 0 : 1)); return { B: B.slice(0, 2), m: new Map() }; })();
  const k = 1 - Math.exp(-Math.min(dt, 0.1) / SUAVE_CABEZA);
  for (const b of S.B) {
    let m = S.m.get(b); const crudo = m && m.sale.angleTo(b.quaternion) < 1e-5 ? m.crudo : b.quaternion;   // (nadie lo tocó: el de antes)
    if (!m || dt > 0.3) { S.m.set(b, m = { a: b.quaternion.clone(), sale: b.quaternion.clone(), crudo: b.quaternion.clone() }); continue; }
    m.crudo.copy(crudo); m.a.slerp(crudo, k); m.sale.slerp(m.a, k); b.quaternion.copy(m.sale); b.updateMatrixWorld(true);
  }
}
function cabezaJuez(j, mira, dt) {
  const R = j.glb?.root; if (!R) return;
  let H = j.cab; if (!H) { H = j.cab = { w: 0, dir: null }; R.traverse(o => { if (o.isBone) { if (!H.head && /Head$/.test(o.name)) H.head = o; if (!H.neck && /Neck$/.test(o.name)) H.neck = o; } });
    // (hacia dónde mira la cara en el hueso de la cabeza: el modelo, en la postura de la piel, mira a +Z)
    let sk = null; R.traverse(o => { if (!sk && o.isSkinnedMesh && H.head && o.skeleton.bones.includes(H.head)) sk = o.skeleton; });
    const q = new THREE.Quaternion(); if (sk) new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(H.head)]).invert().decompose(_cA, q, _cS);
    H.del = new THREE.Vector3(0, 0, 1).applyQuaternion(q.invert()).normalize(); }
  if (!H.head || !H.neck) return;
  // (como en reposaBrazo: si la animación no ha vuelto a poner el cuello y la cabeza desde nuestro último giro, se devuelven a como los dejó
  // ella; si no, se sumaría un giro encima de otro, imagen tras imagen)
  H.base ||= new Map(); for (const b of [H.neck, H.head]) { let m = H.base.get(b); if (!m) H.base.set(b, m = { base: b.quaternion.clone(), puesto: b.quaternion.clone() });
    if (m.puesto.angleTo(b.quaternion) < 1e-4) b.quaternion.copy(m.base); else m.base.copy(b.quaternion); }
  const anota = () => { for (const [b, m] of H.base) m.puesto.copy(b.quaternion); };
  // (andando, adonde va, a la altura de los ojos: con su andar, el juez iba con la cabeza gacha)
  const anda = (j.speed || 0) >= 0.3;
  H.w += ((mira || anda ? 1 : 0) - H.w) * (1 - Math.exp(-dt * 4)); if (H.w < 0.01) { H.dir = null; anota(); return; }
  R.updateMatrixWorld(true); H.head.getWorldPosition(_cA);
  R.getWorldQuaternion(_cQ); _cF.set(0, 0, 1).applyQuaternion(_cQ).setY(0).normalize(); _cL.crossVectors(_rY, _cF).normalize();
  if (anda) { _cB.copy(_cF).multiplyScalar(0.995).addScaledVector(_rY, -0.1).normalize(); H.dir = H.dir ? H.dir.lerp(_cB, 1 - Math.exp(-dt * 5)).normalize() : _cB.clone(); }
  else if (mira) { _cB.copy(mira).sub(_cA); const d = _cB.length(); if (d < 0.25) { anota(); return; } _cB.divideScalar(d);
    // (con calma: menos recorrido y más despacio —una cabeza que salta de un lado a otro tras la pelota se veía de robot; el autor, 15 dic
    // 2026: «Prefiero que haya simplemente sencillos balanceos»—. Antes, hasta 60° a cada lado y a 5/s)
    const yaw = Math.max(-0.75, Math.min(0.75, Math.atan2(_cB.dot(_cL), _cB.dot(_cF)))), pit = Math.max(-0.18, Math.min(0.45, Math.asin(Math.max(-1, Math.min(1, _cB.y)))));
    _cB.copy(_cF).multiplyScalar(Math.cos(pit) * Math.cos(yaw)).addScaledVector(_cL, Math.cos(pit) * Math.sin(yaw)).addScaledVector(_rY, Math.sin(pit)).normalize();
    H.dir = H.dir ? H.dir.lerp(_cB, 1 - Math.exp(-dt * 2.4)).normalize() : _cB.clone(); }
  if (!H.dir) { anota(); return; }
  for (const [b, k] of [[H.neck, 0.4], [H.head, 0.9]]) { H.head.getWorldQuaternion(_cQ); _cS.copy(H.del).applyQuaternion(_cQ); _cQ.setFromUnitVectors(_cS, H.dir);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(_cQ.w))), tope = 1.4; if (ang > tope) _cQ.copy(_cI.identity().slerp(_cQ, tope / ang));
    giraQ(b, _cI.identity().slerp(_cQ, H.w * k)); }
  anota();
}
function brazoJuez(j, dt) {
  if (!(j.alza > 0) || !j.glb?.root) return;
  j.alza = Math.max(0, j.alza - dt);
  if (!j.brazo) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightArm', 'RightForeArm', 'RightHand', 'Spine1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.brazo = B; }
  const { RightArm: arm, RightForeArm: fore, RightHand: hand, Spine1: sp } = j.brazo; if (!arm || !fore || !hand) return;
  const w = THREE.MathUtils.smoothstep(Math.min((ALZA - j.alza) / 0.2, j.alza / 0.4), 0, 1); if (w <= 0) return;
  j.glb.root.updateMatrixWorld(true);
  // (hacia arriba, un poco hacia fuera —del lado del brazo— y un poco adelante; el antebrazo, casi a plomo: el codo, algo doblado)
  arm.getWorldPosition(_ja); (sp || arm.parent).getWorldPosition(_jb); _jd.subVectors(_ja, _jb).setY(0); if (_jd.lengthSq() > 1e-6) _jd.normalize();
  const fuera = _jf.copy(_jd), alante = _jg.crossVectors(_ja.set(0, 1, 0), fuera);
  const dirBrazo = _jd.set(0, 1, 0).addScaledVector(fuera, 0.42).addScaledVector(alante, 0.22).normalize();
  const dirAnte = _jh.set(0, 1, 0).addScaledVector(fuera, 0.06).addScaledVector(alante, 0.12).normalize();
  for (const [b, c, dir] of [[arm, fore, dirBrazo], [fore, hand, dirAnte]]) {
    b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
    _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, w);
    b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2);
    b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
  }
}
// (y el color del tanto: vuelto hacia el marcador, el brazo derecho entero —brazo y antebrazo en línea— apunta a la fila del
// color, un momento —1,5 s con el giro; antes, 2,1—; mientras espera a que acabe la señal de falta, nada. El cuerpo se gira solo: la
// mirada va al marcador)
const INDICA = 1.5;
function indicaJuez(j, dt) {
  if (!(j.indica > 0) || !j.indicaA || !j.glb?.root) return;
  if (j.indicaEspera > 0) { j.indicaEspera -= dt; return; }
  j.indica = Math.max(0, j.indica - dt);
  if (!j.brazo) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightArm', 'RightForeArm', 'RightHand', 'Spine1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.brazo = B; }
  const { RightArm: arm, RightForeArm: fore, RightHand: hand } = j.brazo; if (!arm || !fore || !hand) return;
  const u = INDICA - j.indica, w = THREE.MathUtils.smoothstep(Math.min((u - 0.45) / 0.35, j.indica / 0.35), 0, 1); if (w <= 0) return;
  j.glb.root.updateMatrixWorld(true); arm.getWorldPosition(_ja);
  // (el brazo, hacia el marcador pero sin empinarse —entre 12° y 36° sobre la horizontal: con el marcador alto y cerca, el brazo
  // casi vertical le tapaba la cara— y un poco abierto hacia su lado derecho, para que no le cruce por delante)
  const dir = _jd.subVectors(j.indicaA, _ja); dir.y = 0; const dh = dir.length(); if (dh < 1e-4) return; dir.divideScalar(dh);
  const lado = _je.crossVectors(dir, _jb.set(0, 1, 0)); dir.addScaledVector(lado, 0.22).normalize();
  const el = THREE.MathUtils.clamp(Math.atan2(j.indicaA.y - _ja.y, dh), 0.21, 0.63); dir.multiplyScalar(Math.cos(el)).setY(Math.sin(el));
  for (const [b, c] of [[arm, fore], [fore, hand]]) {
    b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
    _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, w);
    b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2);
    b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
  }
}
// (las manos del juez, 13 dic 2026 —el autor: «Las manos y los dedos de los jueces los veo raros»—: de pie, algo recogidas, como las de
// quien espera sin hacer nada; la derecha, abierta mientras la levanta para marcar la falta o el tanto. Desde la noche del 13 dic, sus manos
// son las de su modelo de Meshy —juez_pilota y jueza_pilota, glbChar.js—, ya no las de los tacos de los pelotaris)
// (13 dic: los jueces de Meshy traen el pulgar ya recogido hacia el índice; con «suelta» se tocaban y parecía el gesto de «perfecto»)
// (y con la chapa, el puño de quien va a echar una moneda: la chapa, tumbada encima —sostieneJuez—)
function manosJuez(j) { const D = j.glb?.dedos; if (!D?.pon) return; D.pon('L', 'relajada'); D.pon('R', (globalThis.__juezAntes ? j.sosW > 0.05 : j.sostiene || j.echaT != null) ? 'puno' : j.alza > 0 ? 'abierta' : 'relajada'); }
// (la mano derecha del juez, en el mundo, para la pelota que le pasa al que va a sacar)
function manoJuez(j) {
  if (!j.glb?.root) return null;
  if (!j.manoD) j.glb.root.traverse(o => { if (!j.manoD && o.isBone && /RightHand$/.test(o.name)) j.manoD = o; });
  return j.manoD ? j.manoD.getWorldPosition(_jm) : null;
}
// (y su gesto al pasarla: el brazo derecho baja atrás, sube por delante hacia el que va a sacar —la suelta en el punto alto,
// a LANZA_SUELTA— y vuelve. Como la señal de falta, girando cada hueso del brazo lo justo, encima de la animación)
const LANZA = 0.9, LANZA_SUELTA = 0.38, _jm = new THREE.Vector3(), _jt = new THREE.Vector3();
function lanzaJuez(j, dt) {
  if (!(j.lanza > 0) || !j.glb?.root || !j.lanzaA) { if (j.lanza > 0) j.lanza = Math.max(0, j.lanza - dt); return; }
  j.lanza = Math.max(0, j.lanza - dt);
  if (!j.brazo) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightArm', 'RightForeArm', 'RightHand', 'Spine1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.brazo = B; }
  const { RightArm: arm, RightForeArm: fore, RightHand: hand } = j.brazo; if (!arm || !fore || !hand) return;
  const u = 1 - j.lanza / LANZA, w = THREE.MathUtils.smoothstep(Math.min(u / 0.15, (1 - u) / 0.3), 0, 1); if (w <= 0) return;
  j.glb.root.updateMatrixWorld(true); arm.getWorldPosition(_ja);
  // (hacia el que va a sacar, en el suelo; de abajo y atrás —u 0— a delante y algo arriba —en la suelta— y se queda)
  _jt.copy(j.lanzaA).sub(_ja).setY(0); if (_jt.lengthSq() < 1e-6) return; _jt.normalize();
  const k = Math.min(1, u / LANZA_SUELTA), ang = -1.25 + k * 1.75;   // (de 72° por debajo de la horizontal, atrás, a 29° por encima, delante)
  const dir = _jd.copy(_jt).multiplyScalar(Math.cos(ang)).setY(Math.sin(ang)).normalize();
  if (k < 0.5) dir.lerp(_jb.copy(_jt).multiplyScalar(-0.35).setY(-0.94).normalize(), 1 - k * 2).normalize();
  for (const [b, c] of [[arm, fore], [fore, hand]]) {
    b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
    _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, w);
    b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2);
    b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
  }
}
// NUNCA LA CÁMARA DENTRO DE UNA PERSONA (9 dic 2026, noche: en el saque, la cámara de detrás de ti pasaba por dentro del botillero que
// volvía de la charla y su boina negra tapaba media pantalla; el autor: «que no se traspasen los cuerpos»): quien queda a menos de
// 55 cm de la cámara, a su altura, no se dibuja mientras tanto (sin tocar si se ve o no: solo la capa de la cámara)
const _cd = new THREE.Vector3();
function fueraDeCamara(f, cam) {
  if (!f || !cam) return; const p = f.getWorldPosition(_cd), dentro = Math.hypot(p.x - cam.x, p.z - cam.z) < 0.55 && cam.y > p.y - 0.2 && cam.y < p.y + 2.1;
  if (dentro !== !!f.userData.camDentro) { f.userData.camDentro = dentro; f.traverse(o => { if (dentro) o.layers.disable(0); else o.layers.enable(0); }); }
}
// LA SALIDA DEL PARTIDO, antes del sorteo (el autor, 9 dic 2026: «2 jueces y 2 pelotaris andan al centro, saludan al público y el
// juez echa la chapa»; match.js, ceremonia): el juez va andando, a paso normal, desde su sitio hasta el suyo de la ceremonia y,
// al llegar, se para y mira hacia donde toca; al acabar, vuelve andando al suyo. Sin pasos raros: anda de cara adonde va, a
// 1,4 m/s, y frena al llegar (la animación de andar de siempre, la de los vecinos)
// (la pelota, cada juez con sus ojos: uno la sigue enseguida, otro con calma, a su ritmo —el autor, 14 dic 2026: «que no vayan a la par»—.
// Antes los tres giraban la cabeza a la vez y al mismo compás, detrás del mismo punto)
const PRISA_JUEZ = [2.2, 3.8, 2.9];
function miraJuez(j, w, dt) {
  if (!j.ojo) { j.ojo = w.clone(); j.prisa = PRISA_JUEZ[(+String(j.id).slice(-1) || 0) % 3] * (0.85 + Math.random() * 0.3); }
  return j.ojo.lerp(w, 1 - Math.exp(-dt * j.prisa));
}
const PASEO_V = 1.4;
const _pjA = new THREE.Vector3(), _obJ = new THREE.Vector3(), _ojJ = new THREE.Vector3();
function paseoJuez(j, dt, M = null) {
  const P = j.paseo; if (!P) return;
  // (espera: deja pasar al otro juez, que se le cruzaría por delante; mientras, quieto, mirando adonde va a ir)
  if (P.espera > 0) { P.espera -= dt; j.speed = 0; P.vv = 0; P.llega = false; j.mira = P.to; return; }
  const dx = P.to.x - j.pos.x, dz = P.to.z - j.pos.z, d = Math.hypot(dx, dz);
  // (Y DEJA PASAR A LOS PELOTARIS: si uno le va a cruzar por delante, a menos de un paso, se para hasta que pasa. Al volver de echar la chapa,
  // el colorado atravesaba a la jueza de punta a punta —medido, a 5 cm—; el autor, 14 dic 2026, noche: «Que no se traspasen cuerpos»)
  // (solo de vuelta a su silla: en la fila de la salida van todos a su paso, cada uno a su distancia)
  if (P.casa && M?.o && d > 0.06) { const ux = dx / d, uz = dz / d;
    for (const l of ['you', 'rival']) { const o = M.o[l]?.obj; if (!o?.visible) continue; o.getWorldPosition(_pjA);
      const rx = _pjA.x - j.pos.x, rz = _pjA.z - j.pos.z, dist = Math.hypot(rx, rz), delante = rx * ux + rz * uz;
      if (dist < 0.9 && delante > -0.1) { j.speed = 0; P.vv = 0; P.llega = false; j.mira = P.to; return; } } }
  if (d > 0.06) {
    const want = Math.atan2(dx, dz), giro = Math.atan2(Math.sin(want - j.heading), Math.cos(want - j.heading));
    // (con un muelle, como los botilleros —giraMuelle—: antes se acercaba a su rumbo un 10 % por imagen, y al empezar a darse la vuelta
    // giraba a más de 1.000° por segundo)
    j.heading = giraMuelle(P, j.heading, want, dt, 4, 2.0);
    // (primero se gira hacia donde va y luego anda: si tiene que darse la vuelta, no echa a andar de lado; y frena al llegar)
    let v = Math.min(P.v || PASEO_V, 0.3 + d * 1.4) * Math.max(0, Math.cos(giro)) ** 2;
    // (Y ARRANCA POCO A POCO, Y SIN ECHARSE ENCIMA DEL DE DELANTE —16 dic 2026—: los pelotaris ya arrancan como una persona, a paso normal en
    // menos de un segundo (match.js andaHacia), y en la fila de la salida el juez de detrás, que salía de golpe a su paso, alcanzaba a tu
    // pelotari a 16 cm. Ahora acelera igual, y si lleva a un pelotari delante a menos de un metro, afloja hasta guardar la distancia)
    if (M?.o) { const ux = dx / d, uz = dz / d;
      for (const l of ['you', 'rival']) { const o = M.o[l]?.obj; if (!o?.visible) continue; o.getWorldPosition(_pjA);
        const rx = _pjA.x - j.pos.x, rz = _pjA.z - j.pos.z, delante = rx * ux + rz * uz, lado = Math.abs(rx * uz - rz * ux);
        if (delante > 0.1 && lado < 0.7) v *= Math.max(0, Math.min(1, (delante - 0.8) / 0.4)); } }
    P.vv = v > (P.vv || 0) ? Math.min(v, (P.vv || 0) + 2.0 * dt) : v; v = P.vv;
    j.speed = v * Math.exp(8 * dt);   // (Actor.update la frena a cero sin su ruta; así queda en v en este fotograma)
    j.mira = null; P.llega = false;
  } else {
    if (!P.llega && !P.gira) { j.pos.x = P.to.x; j.pos.z = P.to.z; }
    j.speed = 0; P.vv = 0; j.mira = P.mira || null;
    // (Y EN SU SILLA, SE VUELVE HACIA LA CANCHA —16 dic 2026, noche; el autor: «solo había un juez y encima estaba mirando cara al público»—:
    // la silla está fuera de la cancha y el juez llega a ella andando hacia fuera, de espaldas al juego; el paseo se daba por acabado ahí, y se
    // quedaba de cara a la grada hasta que la pelota —que sigue con el cuerpo solo si se le va más de 45°— lo iba girando, ya con los
    // pelotaris puestos para sacar. Medido: en el primer saque, el juez del 4 aún de cara al público. Ahora, al llegar, se gira hacia la cancha
    // con el mismo muelle con el que se gira al seguir la pelota, y hasta que no está casi de cara no cuenta como «listo»)
    if (P.casa) { const dif = P.cara != null ? Math.atan2(Math.sin(P.cara - j.heading), Math.cos(P.cara - j.heading)) : 0;
      if (Math.abs(dif) > 0.08) { if (!P.gira) { P.gira = true; P.yawV = 0; } j.heading = giraMuelle(P, j.heading, P.cara, dt, 3.2, 1.5); j.mira = null; P.llega = Math.abs(dif) < 0.45; }
      else { j._vuelve = false; if (j._giroMira) j._giroMira.yawV = 0; j.paseo = null; } }
    else P.llega = true;
  }
}
// (y el juez de la chapa la enseña: el antebrazo derecho hacia delante, a la altura de la cintura, con la chapa en la mano; el
// brazo se dobla como el de una persona —el de arriba, algo hacia abajo y delante; el antebrazo, hasta la mano—. Al echarla,
// la mano sube un palmo y se suelta: el brazo vuelve a su postura.
// LA CHAPA, COMO SE ECHA UNA MONEDA (16 dic 2026; el autor: «la jueza, la chapa le atraviesa la mano y encima hace un giro de muñeca un poco
// raro»): antes iba de canto sobre la palma vuelta hacia arriba y se le metía entre los dedos; y, para poner la palma arriba, el antebrazo
// —que al subir queda con la palma hacia abajo— giraba media vuelta, casi lo más que gira uno de verdad, y por el camino más corto, que a mitad
// cambiaba de lado: la mano daba un salto de 80° en una décima. Ahora, el puño con el pulgar arriba —un cuarto de vuelta, el giro de siempre—
// y la chapa tumbada encima, sobre el índice doblado, como quien la va a echar con el pulgar —asientoChapa—)
const _jc = new THREE.Vector3(), _je = new THREE.Vector3();
// (A RITMO DE PERSONA, Y AL ECHARLA, HACIA ARRIBA —26 dic 2026; el autor: «la mano le vibra al tirar la moneda»—: la levantaba en un cuarto de segundo y,
// al echarla, el brazo se dejaba caer en el acto con el puño cerrado, girando 100° mientras bajaba: no había gesto de echarla. Ahora la sube en algo más
// de medio segundo; al echarla, la mano da un golpe corto hacia arriba —ECHA: 7 cm en 0,18 s, con la chapa saliendo de ella— y después baja, ya suelta,
// en otro medio segundo. juecesCere('sostiene', null) con la chapa arriba pone echaT)
const ECHA = { t: 0.18, sube: 0.07 };
function sostieneJuez(j, dt) {
  const antes = !!globalThis.__juezAntes;
  if (j.sostiene) { (j.sosT ||= new THREE.Vector3()).copy(j.sostiene); j.echaT = null; j.sosSube = 0; }
  else if (j.echaT != null) { j.echaT += dt; const u = Math.min(1, j.echaT / ECHA.t); j.sosSube = ECHA.sube * u * u * (3 - 2 * u); if (u >= 1) j.echaT = null; }
  const quiere = j.sostiene || j.echaT != null ? 1 : 0; j.sosW = (j.sosW || 0) + (quiere - (j.sosW || 0)) * (1 - Math.exp(-(antes ? (quiere ? 5 : 4) : quiere ? 2.2 : 3) * dt));
  if (j.sosW < 0.01 || !j.sosT || !j.glb?.root) { j.ladoF = j.ladoH = null; return; }
  if (!j.brazo) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightArm', 'RightForeArm', 'RightHand', 'Spine1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.brazo = B; }
  const { RightArm: arm, RightForeArm: fore, RightHand: hand } = j.brazo; if (!arm || !fore || !hand) return;
  const w = THREE.MathUtils.smoothstep(j.sosW, 0, 1);
  j.glb.root.updateMatrixWorld(true);
  arm.getWorldPosition(_ja); _jc.copy(j.sosT); _jc.y += j.sosSube || 0;
  // (el brazo de arriba: hacia la mano, pero bajando —el codo queda junto al cuerpo, un poco por delante—)
  _jd.subVectors(_jc, _ja).normalize(); _je.copy(_jd).lerp(_jb.set(0, -1, 0), 0.55).normalize();
  const gira = (b, c, dir) => {
    b.getWorldPosition(_ja); c.getWorldPosition(_jb); const d = _jb.sub(_ja).normalize();
    _jq.setFromUnitVectors(d, dir); _jq2.copy(_jI).slerp(_jq, w);
    b.getWorldQuaternion(_jq3); _jq3.premultiply(_jq2);
    b.parent.getWorldQuaternion(_jq); b.quaternion.copy(_jq.invert().multiply(_jq3)); b.updateMatrixWorld(true);
  };
  gira(arm, fore, _je);
  // (el antebrazo, del codo a la chapa; y él y la mano, puestos del todo: el puño con el pulgar arriba —la palma hacia su izquierda— y la
  // muñeca recta. Se cuentan desde su postura de origen —la de la malla, en cruz con las palmas abajo—, no desde la de la animación, así la
  // postura es siempre la misma y no depende de por dónde venga el brazo: girado poco a poco desde lo que hacía, el giro necesario pasaba
  // por media vuelta mientras ella se volvía hacia la grada y la muñeca se iba al otro lado)
  fore.getWorldPosition(_ja); _jd.subVectors(_jc, _ja); if (_jd.lengthSq() < 1e-6) return; _jd.normalize();
  if (!j.dedosChapa) { const B = {}; j.glb.root.traverse(o => { if (o.isBone) for (const k of ['RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!B[k] && new RegExp(k + '$').test(o.name)) B[k] = o; }); j.dedosChapa = B; }
  const D = j.dedosChapa, O = j.origenBrazo ||= origenBrazo(j.glb.root, fore, hand, D.RightHandIndex1, D.RightHandMiddle1, D.RightHandPinky1) || 'no';
  const fH = _jd.clone().setY(0), dentro = new THREE.Vector3(0, 1, 0).cross(fH.normalize());
  if (O === 'no' || dentro.lengthSq() < 0.5) { gira(fore, hand, _jd); return; }
  const R = base3(_jd, dentro.addScaledVector(_jd, -dentro.dot(_jd)), _jq).multiply(O.inv);   // (de los ejes de origen a los de ahora)
  j.glb.root.getWorldQuaternion(_mlP); _mlF.set(0, 0, 1).applyQuaternion(_mlP).setY(0).normalize();   // (hacia delante del juez)
  for (const [b, q, k, hijo] of [[fore, O.qF, 'ladoF', hand], [hand, O.qH, 'ladoH', D.RightHandMiddle1]]) { b.parent.getWorldQuaternion(_mlP); _jq2.copy(_mlP).invert(); _jq3.copy(R).multiply(q); mezclaLado(j, k, b.quaternion, _jq2.multiply(_jq3), w, _mlP, hijo); b.updateMatrixWorld(true); }
}
// (LA MEZCLA, SIEMPRE POR EL MISMO LADO —26 dic 2026; el autor: «la mano le vibra al tirar la moneda»—: la postura de sostener la chapa queda a cerca de media
// vuelta de la del brazo caído, y de una a otra hay dos caminos casi igual de largos. La mezcla de siempre —slerp— elige en cada imagen el más corto: cuando
// empatan, con que el cuerpo se gire un grado elige el otro, y la mano salta dos veces lo que lleva mezclado —medido al levantar la chapa: 44° en una imagen
// con la mezcla al 12 %—; yendo y viniendo de un lado a otro mientras sube o baja, es un temblor. Ahora el lado se elige donde no se ve —al empezar a
// subirla, con la mezcla a cero, y con la chapa ya arriba, donde los dos caminos dan la misma postura— y se mantiene mientras sube o baja. Y cuál: si uno
// es claramente más corto, ese; si casi empatan —menos de 60° de diferencia—, el que a medio camino lleva el hueso por delante y por abajo, que es por donde
// pasa un brazo de verdad; el otro lo lleva por detrás. qa: el hueso, que se queda con la mezcla; qb: adonde va —se le puede cambiar el signo—; padre: el
// giro en el mundo de su hueso padre; hijo: el hueso siguiente, que dice hacia dónde apunta este)
const _mlP = new THREE.Quaternion(), _mlQ = new THREE.Quaternion(), _mlF = new THREE.Vector3(), _mlV = new THREE.Vector3();
function porLado(out, qa, qb, t) {
  const c = qa.dot(qb), th = Math.acos(Math.max(-1, Math.min(1, c))), sn = Math.sin(th); if (sn < 1e-4) return out.copy(qb);
  const fa = Math.sin((1 - t) * th) / sn, fb = Math.sin(t * th) / sn; return out.set(qa.x * fa + qb.x * fb, qa.y * fa + qb.y * fb, qa.z * fa + qb.z * fb, qa.w * fa + qb.w * fb).normalize();
}
function mezclaLado(j, k, qa, qb, w, padre, hijo) {
  if (globalThis.__juezAntes) { qa.slerp(qb, w); return; }
  // (cada giro, con el mismo signo que en la imagen anterior: q y −q son el mismo giro y el signo con que llegan cambia sin avisar)
  const M = j[k] ||= { a: new THREE.Quaternion(), b: new THREE.Quaternion() }, neg = (q) => q.set(-q.x, -q.y, -q.z, -q.w);
  if (M.ya) { if (M.a.dot(qa) < 0) neg(qa); if (M.b.dot(qb) < 0) neg(qb); }
  if (!M.ya || w > 0.998) {
    if (qa.dot(qb) < 0) neg(qb);   // (el corto)
    if (qa.dot(qb) < 0.5 && hijo) { const pun = () => { porLado(_mlQ, qa, qb, 0.5); _mlV.copy(hijo.position).normalize().applyQuaternion(_mlQ).applyQuaternion(padre); return _mlV.dot(_mlF) - _mlV.y; };
      const corto = pun(); neg(qb); if (pun() < corto + 0.05) neg(qb); } }
  M.a.copy(qa); M.b.copy(qb); M.ya = true;
  porLado(qa, qa, qb, w);
}
// (el brazo derecho en la postura de la malla: hacia dónde va el antebrazo y hacia dónde mira la palma, y cómo están girados el antebrazo y la
// mano, todo en los ejes de la malla —sus matrices de origen, skeleton.boneInverses—)
function origenBrazo(R, fore, hand, idx, mid, pin) {
  if (!idx || !mid || !pin) return null; let sk = null; R.traverse(o => { if (!sk && o.isSkinnedMesh && o.skeleton?.bones.includes(fore)) sk = o; }); const S = sk?.skeleton; if (!S) return null;
  const M = (b) => { const i = S.bones.indexOf(b); if (i < 0) return null; const m = new THREE.Matrix4().copy(S.boneInverses[i]).invert(), p = new THREE.Vector3(), q = new THREE.Quaternion(); m.decompose(p, q, new THREE.Vector3()); return { p, q }; };
  const F = M(fore), H = M(hand), I = M(idx), Mi = M(mid), P = M(pin); if (!F || !H || !I || !Mi || !P) return null;
  const a0 = H.p.clone().sub(F.p).normalize(), p0 = Mi.p.clone().sub(H.p).cross(I.p.clone().sub(P.p)).normalize().negate();   // (la derecha: como manoEjes)
  return { qF: F.q, qH: H.q, inv: base3(a0, p0, new THREE.Quaternion()).invert() };
}
// (dónde va la chapa: tumbada encima del puño, sobre el índice doblado y el pulgar —lo más alto del puño con el pulgar arriba—, en medio de
// sus nudillos y apoyada, sin tocarlos: lo que abulta un dedo por encima de su hueso. A: { p, n }, en el mundo; false mientras no tiene la mano
// arriba: la chapa no se ve hasta entonces)
const CHAPA_GROSOR = 0.008, DEDO_R = 0.012, _jk = new THREE.Vector3();
function asientoChapa(j, A) {
  if (!(j.sosW > 0.7) || !j.glb?.root) return false;
  const F = j.dedosPuno ||= (() => { const B = []; for (const k of ['RightHandIndex1', 'RightHandIndex2', 'RightHandThumb2', 'RightHandThumb3']) { let b = null; j.glb.root.traverse(o => { if (!b && o.isBone && new RegExp(k + '$').test(o.name)) b = o; }); if (b) B.push(b); } return B; })();
  if (F.length < 4) return false;
  let top = -Infinity; A.p.set(0, 0, 0); for (const b of F) { b.getWorldPosition(_jk); A.p.add(_jk); top = Math.max(top, _jk.y); }
  A.p.multiplyScalar(1 / F.length); A.p.y = top + DEDO_R + CHAPA_GROSOR / 2 + 0.001; A.n.set(0, 1, 0); return true;
}
// Cómo es el frontón de cada sitio. Se parte de la comarca y de lo que cuentan las fuentes (legal/estado-legal.md): los
// frontones viejos de los pueblos, junto a la iglesia y con el frontis de sillería (arenisca rojiza en Baztan y Bidasoa,
// piedra oscura en el Pirineo, caliza dorada en la Navarra media); en las villas grandes, frontón cubierto con cerchas
// de acero y franja translúcida (como Labrit en Iruña); cubiertas de madera laminada atirantada como las de la Cuenca y
// la montaña húmeda; el ladrillo en la Ribera. Paredes de un solo color (verde, azul o pardo terroso, los que piden los
// reglamentos) distinto del suelo, y el colchón de abajo de metal o pintado. Es el estilo de la comarca, no una copia
// de un frontón concreto.
const GREEN = '#5d8c74', BLUE = '#58799a', EARTH = '#a27e5c', OCHRE = '#c09a6a', PLASTER = '#e2dccd', GREY = '#cfcac0';
const STONE = { red: '#b0876f', dark: '#77716a', gold: '#c4ab80', grey: '#9c958a' };
const LOOK_COMARCA = {
  bidasoa: { stone: STONE.red, wall: PLASTER, floor: '#8e918c', contra: '#a79d88', chapa: '#2f5a46', chapaMetal: false, cap: '#c99a84', stands: '#b9a58c' },
  'larraun-leitzaldea': { roof: 'wood', frontis: GREEN, wall: GREEN, floor: '#7f8781', contra: '#9f9886', chapa: '#8a2f2a', chapaMetal: false },
  pirineo: { stone: STONE.dark, wall: GREY, floor: '#8a8d8e', contra: '#a19a8c', chapa: '#5b3b28', chapaMetal: false, cap: '#8f8a82', stands: '#9a8a76' },
  sakana: { frontis: GREEN, wall: GREEN, floor: '#80857f', contra: '#a59c88' },
  pamplona: { roof: 'metal', frontis: '#4f8a70', wall: '#4f8a70', floor: '#6f7f78', contra: '#9d9583' },
  prepirineo: { stone: STONE.gold, wall: EARTH, floor: '#8c8a84', contra: '#ab9f88' },
  sanguesa: { stone: STONE.gold, wall: PLASTER, floor: '#8b8d88', contra: '#ab9f88', chapa: '#7d2a24', chapaMetal: false },
  'tierra-estella': { stone: STONE.gold, wall: EARTH, floor: '#8d8b85', contra: '#ad9f86' },
  'valdizarbe-novenera': { stone: STONE.gold, wall: OCHRE, floor: '#8f8b83', contra: '#ae9f84', chapa: '#2f4f6a', chapaMetal: false },
  'zona-media': { stone: STONE.gold, wall: EARTH, floor: '#918c82', contra: '#b09f82' },
  ribera: { frontis: '#c08a5e', wall: '#c08a5e', brick: true, floor: '#9a9183', contra: '#b6a487', chapa: '#7a2b22', chapaMetal: false, stands: '#c7a782' },
};
LOOK_COMARCA['ribera-alta'] = { ...LOOK_COMARCA.ribera, frontis: '#cfa877', wall: '#cfa877', chapa: '#2f4f6a', floor: '#968d7f' };
// dentro de la comarca, cada pueblo con lo suyo (por orden de los pueblos de la comarca): otra pared, otro colchón,
// la piedra algo distinta o, en alguno, cubierta. Así no hay dos frontones iguales y todos son de su comarca.
const VARIANTS = {
  bidasoa: [{}, { wall: GREEN, chapa: '#7a2a24' }, { wall: OCHRE, chapa: '#2f4f6a', stone: '#a47c68' }, { wall: BLUE, chapa: '#c9d0d4', chapaMetal: true }, { wall: '#e8dfc9', chapa: '#6b4a30', roof: 'wood', stone: '#b89480' }, { wall: EARTH, chapa: '#24453a' }],
  pirineo: [{ wall: PLASTER }, { wall: GREEN, chapa: '#7a2a24', stone: '#6b6a66' }, { wall: '#cbbfa8', chapa: '#c9d0d4', chapaMetal: true, stone: '#837a6f' }, { wall: BLUE, chapa: '#3a3f46', stone: '#6f6862' }, { wall: EARTH, chapa: '#2f5a46', stone: '#8a8178' }],
  'larraun-leitzaldea': [{}, { frontis: BLUE, wall: BLUE, chapa: '#c9d0d4', chapaMetal: true }],
  sakana: [{}, { frontis: BLUE, wall: BLUE }],
  sanguesa: [{}, { wall: '#dccdb1', chapa: '#2f5a46' }, { wall: OCHRE, chapa: '#6b4a30' }],
  'tierra-estella': [{}, { wall: OCHRE, chapa: '#7a2a24' }],
  'valdizarbe-novenera': [{}, { wall: EARTH, chapa: '#7a2a24', stone: '#b9a27a' }],
  'zona-media': [{}, { wall: OCHRE, chapa: '#2f4f6a' }, { wall: '#b98d66', chapa: '#6b4a30' }],
  ribera: [{}, { chapa: '#2f5a46', floor: '#9d9487' }],
};
const FAMILY = { atlantic: 'bidasoa', pyrenean: 'pirineo', central: 'zona-media', ribera: 'ribera', city: 'pamplona' };
const COVERED = { stone: null, chapa: '#c9d0d4', chapaMetal: true };   // frontón cubierto moderno: hormigón pintado y chapa de metal
const LOOK_TOWN = {
  elizondo: { ...COVERED, roof: 'metal', frontis: GREEN, wall: GREEN },                  // el frontón Baztan (1975), cubierto
  'isaba-izaba': { roof: 'wood', roofTop: '#4b4f55' }, 'erronkari-roncal': { roof: 'wood', roofTop: '#4b4f55' },   // tejados de nieve
  'altsasu-alsasua': { ...COVERED, roof: 'metal', frontis: BLUE, wall: BLUE },
  irulegi: { ...COVERED, roof: 'wood', frontis: GREEN, wall: GREEN, floor: '#7f8781' },  // la Cuenca: madera laminada (Orkoien)
  sanguesa: { ...COVERED, roof: 'metal', frontis: GREEN, wall: GREEN },
  estella: { ...COVERED, roof: 'metal', frontis: BLUE, wall: BLUE },                      // Remontival, cubierto
  tafalla: { ...COVERED, roof: 'metal', frontis: GREEN, wall: GREEN },
  tudela: { roof: 'metal', chapa: '#c9d0d4', chapaMetal: true },
  ujue: { stone: STONE.grey, wall: PLASTER }, javier: { stone: STONE.grey },
  leitza: { frontis: '#b3b1aa', stone: null },   // (el de la plaza, como el de verdad: frontis de revoco gris, gastado, con su red encima)
};
export function frontonLook(def = {}) {
  const cid = LOOK_COMARCA[def.comarca] ? def.comarca : FAMILY[def.family], c = LOOK_COMARCA[cid] || {};
  // (un frontón que no es de un pueblo del juego, los de «Frontones»: la variante, por su nombre; antes, todos la primera)
  const j = LEVELS.filter(l => l.comarca === cid && !l.special && !l.bosque).findIndex(l => l.id === def.id), V = VARIANTS[cid] || [{}];
  const i = j >= 0 ? j : [...String(def.id || '')].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 97;
  return legible({ red: true, ...c, ...V[i % V.length], ...(LOOK_TOWN[def.id] || {}) });   // (red: la de encima del frontis, en las plazas)
}
// que la pelota se vea siempre bien: contra el frontis, la pared izquierda y el suelo, la pelota (casi blanca) ha de ser
// al menos tres veces más clara (el cociente de luminancias de las pautas de legibilidad; 2,6 contra el suelo, que se ve
// de lado). Si un color de la comarca es más claro, se oscurece sin cambiarle el tono. Antes, en los frontones de pared de
// yeso o de frontis de piedra dorada (Lesaka, Ituren, Orreaga, Lumbier, Ujué, Olite, Marcilla…), la pelota casi no se veía.
// El frontis, cuatro: le da el sol de cara y en la imagen sale más claro que su color (la pared izquierda suele estar a
// la sombra)
const BOLA = COLOR_BOLA, MIN_CONTRASTE = { frontis: 4, stone: 4, wall: 3, floor: 2.6 };
const luminancia = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;   // (THREE.Color guarda el color en lineal)
const cociente = (a, b) => { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function legible(L) {
  const o = { ...L }, bola = new THREE.Color(BOLA), hsl = {};
  piedraLegible(o, bola);
  // (los calcados con el cuentagotas de su foto, look.calibrado, se quedan con sus colores: la pelota se ve por su sombra,
  // su contorno y su estela. El autor, 29 nov 2026: «intenta igualar al máximo los colores, los contrastes»)
  if (L.calibrado) return o;
  for (const [k, min] of Object.entries(MIN_CONTRASTE)) {
    if (!o[k]) continue;
    const c = new THREE.Color(o[k]);
    for (let n = 0; n < 40 && cociente(bola, c) < min; n++) { c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, hsl.l * 0.95); }
    o[k] = '#' + c.getHexString();
  }
  return o;
}
// La sillería del frontis, también en los calcados de su foto: el autor, 8 dic 2026: «en los frontones en los que el
// frontis es de piedras, a veces es muy difícil ver la pelota… quizá podemos oscurecer un poco para que haya un buen
// contraste». Con la piedra clara (el granito casi blanco de Igantzi, la caliza dorada de Marañón, el gris de Roncal) la
// pelota, color crema, se perdía contra el frontis. Se oscurecen juntas todas las piedras de la sillería, la llaga y el filo
// (lo mismo a todas: el frontis sigue siendo el de su foto, con sus tonos, como con menos luz) hasta que la media de las
// piedras dé PIEDRA.media con la pelota y la más clara, PIEDRA.min
// (EN HERRI PILOTA, MENOS —28 dic 2026; el autor: «es muy importante que sean exactamente igual»—: el sillar claro de Roncal y el de Leitza salían casi negros. La pelota se sigue viendo: elige su
// cuero según la pared, y lleva su contorno y su estela)
const PIEDRA = PILOTA_APP ? { media: 2.5, min: 2 } : { media: 4, min: 3 };
function piedraLegible(o, bola) {
  if (!o.stone) return;
  const keys = ['stone', 'stoneLlaga', 'stoneFilo'].filter(k => typeof o[k] === 'string' && o[k][0] === '#');
  const cols = keys.map(k => new THREE.Color(o[k])), pal = (o.stonePaleta || []).map(h => new THREE.Color(h));
  const mide = (f) => { const qs = (pal.length ? pal : cols.slice(0, 1)).map(c => cociente(bola, c.clone().multiplyScalar(f)));
    return { media: qs.reduce((a, b) => a + b, 0) / qs.length, min: Math.min(...qs) }; };
  const T = globalThis.__piedra || PIEDRA;   // (para medir con otro objetivo sin tocar el código)
  let f = 1;
  for (let n = 0; n < 60; n++) { const m = mide(f); if (m.media >= T.media && m.min >= T.min) break; f *= 0.96; }
  if (f === 1) return;
  // (en lineal, multiplicar el color es como darle menos luz: no cambia el tono ni la saturación)
  keys.forEach((k, i) => { o[k] = '#' + cols[i].multiplyScalar(f).getHexString(); });
  if (pal.length) o.stonePaleta = pal.map(c => '#' + c.multiplyScalar(f).getHexString());
}

// Lo que rodea al frontón de la calle de cada pueblo (src/pelota/entorno.js): junto a la iglesia, en la plaza del
// ayuntamiento, en la calle entre casas o en la plaza con su grada (el de siempre). Comprobado en las fuentes: Etxalar,
// en la plaza mayor junto a la iglesia; Leitza, en la plaza del ayuntamiento; Elizondo, el cubierto (pilotaleku Juanjo
// Atxa, 1975). En los demás, el de su comarca: en los pueblos pequeños de la montaña, junto a la iglesia; en las villas,
// en la plaza del ayuntamiento o en la calle, como se jugaba antes de que hubiera frontones. Los cubiertos, con su cubierta
// Todos clásicos, de plaza con su grada: el de la calle (entre casas con balcones, sin grada y con el fondo abierto) no
// gustaba, y desde octubre de 2026 no lo usa ningún pueblo (entorno.js lo sigue sabiendo hacer)
const ESTILO_TOWN = {
  etxalar: 'iglesia', zugarramurdi: 'iglesia', 'amaiur-maya-del-baztan': 'iglesia', ituren: 'consistorio', lesaka: 'iglesia',
  leitza: 'consistorio', 'orreaga-roncesvalles': 'iglesia', aribe: 'iglesia', 'otsagabia-ochagavia': 'iglesia', 'burgui-burgi': 'iglesia',
  aoiz: 'consistorio', lumbier: 'consistorio', viana: 'consistorio', 'puente-la-reina': 'consistorio', artajona: 'iglesia', ujue: 'iglesia',
  olite: 'consistorio', cortes: 'consistorio',
};
// (los de la lista, al aire libre aunque los de su comarca suelan ser cubiertos, salvo que su pueblo tenga cubierta propia)
export const frontonEstilo = (def = {}) => ESTILO_TOWN[def.id] && !LOOK_TOWN[def.id]?.roof ? ESTILO_TOWN[def.id] : 'plaza';
// nombre del pueblo y su escudo para la pared izquierda (como el letrero del ayuntamiento en los frontones de verdad),
// cómo es el frontón de allí (look) y lo que lo rodea (estilo). Solo el escudo y el nombre: sin «AYUNTAMIENTO» ni «FRONTÓN»
export function frontonWall(def) {
  // el escudo oficial del pueblo o de su valle, con el acabado del autor; si no lo tiene, ninguno, solo el nombre (antes,
  // uno inventado por el juego, que no era el suyo)
  const A = armsOfTown(def.id);
  const shield = A ? (g, cx, top, h) => drawTownArms(g, cx, top, h / officialHeight(1, A), A) : null;
  const estilo = frontonEstilo(def), look = { ...frontonLook(def), ...(estilo !== 'plaza' ? { roof: null } : {}) }, seed = [...(def.id || '')].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7) % 9973;
  return { wallName: (def.name || '').split(/\s*\/\s*/).join(' · ').toUpperCase(), shield, look, estilo, seed, familia: def.family || 'central',
    roofCol: def.family === 'pyrenean' ? '#5a5e66' : '#a4553c' };   // (en el Pirineo, pizarra; en el resto, teja)
}

// lo que has ganado a pelota (para tu ficha): los partidos ganados en todos los pueblos y tus txapelas
function myRecord() {
  try { const P = profile(), won = Object.values(P.towns || {}).reduce((a, t) => a + (t?.best?.pelota || 0), 0), tx = Object.values(txapelas()).reduce((a, n) => a + n, 0), yo = tuPelotari(); return { won, txapelas: tx, nivel: yo.n, partidos: yo.partidos }; }
  catch (e) { return { won: 0, txapelas: 0 }; }
}
// cómo es el frontón para jugar: con cubierta o al aire libre, con el frontis de sillería, el suelo mojado si llueve
// en un frontón sin cubierta (con nieve, también) y el Labrit de las finales
export function frontonCond(G, fronton) {
  const C = fronton?.court || {}, L = C.look || {}, labrit = !!C.labrit, hall = !!C.hall, covered = labrit || hall || !!L.roof, W = G?.rt?.weather;
  const wet = !covered && !!W && W.kind !== 'clear' && (W.kind === 'snow' || W.raining) && (W.k ?? 1) > 0.25;
  return { covered, noche: !covered && !!G?.sky?.nocturna && (G.sky.time > 18.5 || G.sky.time < 6), stone: !!L.stone && !labrit && !hall, wet, snow: wet && W.kind === 'snow', labrit, hall, tipo: C.tipo || 'izquierda' };   // (snow: si lo que cae es nieve, se dice «nieva» y no «llueve»)
}
// nombres para los compañeros de los partidos por parejas
const MATE_NAMES = RIVALES;   // (los compañeros y los rivales por parejas: de la plantilla del autor, cada uno con su figura)

// huella del frontón en coordenadas locales (se calcula una vez; con su iglesia, su casa consistorial o sus casas de la
// calle, la de cada estilo: entorno.js)
let EXTENT = null;
function extent() { if (!EXTENT) { const c = new PelotaCourt(THREE, { texScale: 0.25 }); EXTENT = c.extent; c.dispose(); } return EXTENT; }
export const frontonExtent = (estilo) => !estilo || estilo === 'plaza' ? extent() : entornoExtent(estilo);

// Busca un sitio llano y libre cerca de la plaza
export function findFrontonSpot(plaza, E = extent(), exact = false) {
  // (en un pueblo con su trazado de verdad, el frontón va donde está el real: su casa de los datos no se levanta y el
  // sitio queda libre; se busca primero ahí mismo)
  // (y, si se puede, sin calles ni caminos debajo a menos de 24 m de él: en Viana uno cruzaba la cancha)
  // (y si no, hasta 36 m sin contar los árboles ni las matas, que el frontón quita al levantarse)
  if (exact) { const s = frontonSearch(plaza, 0, 24, 1, 0.15, true, E) || frontonSearch(plaza, 0, 36, 1, 0.15, true, E, true) || frontonSearch(plaza, 0, 24, 1, 0.15, false, E); if (s) return s; }
  // primero cerca de la plaza y sin calles ni caminos debajo (las paredes los cortarían) y con sitio de sobra alrededor
  // (los tejados sobresalen del choque de las casas: antes quedaban esquinas de casa pegadas a la cancha); si así no
  // cabe, más lejos; luego dejando pasar algún camino; y al final con menos holgura: todos los pueblos tienen frontón
  return frontonSearch(plaza, 34, 130, 3, 0.2, true, E) || frontonSearch(plaza, 130, 240, 3, 0.15, true, E)
    || frontonSearch(plaza, 34, 240, 1.5, 0.2, false, E) || frontonSearch(plaza, 34, 260, 0.6, 0.15, false, E);
}
function frontonSearch(plaza, r0, r1, gap, da, noRoad, E, sinArboles = false) {
  let best = null, bs = 1e9;
  for (let r = r0; r <= r1; r += 8) for (let a = 0; a < Math.PI * 2; a += da) {
    const x = plaza.x + Math.cos(a) * r, z = plaza.z + Math.sin(a) * r, face = r < 1 && plaza.ry != null ? plaza.ry : Math.atan2(plaza.x - x, plaza.z - z);
    if (Math.sign(x - rx(z)) !== Math.sign(plaza.x - rx(plaza.z))) continue;   // en la misma orilla que la plaza (sin río, rx es 9999: todo vale)
    if (cercaDeYacimiento(x, z, 26)) continue;   // (ni encima de un yacimiento)
    // la cancha se abre hacia la plaza; si así no cabe, también de lado (como muchos frontones, a lo largo de la calle)
    for (const [ry, turned] of [[face, 0], [face + Math.PI / 2, 1], [face - Math.PI / 2, 1]]) {
      if (!rectFree(x, z, ry, E.x0, E.x1, E.z0, E.z1, gap, sinArboles)) continue;   // ni casas ni muros ni farolas dentro
      const c = Math.cos(ry), s = Math.sin(ry); let mn = 1e9, mx = -1e9, ok = true, road = 0;
      for (let lx = E.x0 - 1; lx <= E.x1 + 1.01 && ok; lx += 2.5) for (let lz = E.z0 - 1; lz <= E.z1 + 1.01; lz += 2.5) {
        const X = x + lx * c + lz * s, Z = z - lx * s + lz * c;
        if (onPlatform(X, Z, 1) || waterLevelAt(X, Z) > terrainHeight(X, Z) - 0.3) { ok = false; break; }
        const h = terrainHeight(X, Z); mn = Math.min(mn, h); mx = Math.max(mx, h);
        const q = pathQuery(X, Z); if (q.d < q.w + 1.5) road++;
      }
      if (!ok || (noRoad && road)) continue;
      // llano, cerca de la plaza, sin caminos debajo y mejor de frente a la plaza
      const score = (mx - mn) * 10 + r * 0.05 + road * 2 + turned * 1.5;
      if (score < bs) { bs = score; best = { x, z, ry, y: mx + 0.05, road, score }; }
    }
  }
  return best;
}

// Altura para que la cancha quede por encima del terreno en toda su huella
// (el terreno, mirado cada medio metro: cada metro y medio, entre punto y punto asomaba algún montículo por el suelo de la
// cancha, como el bulto verde junto al frontis de Javier)
export function courtHeight(x, z, ry, E = extent()) {
  const c = Math.cos(ry), s = Math.sin(ry); let mx = -1e9;
  for (let lx = E.x0; lx <= E.x1 + 0.01; lx += 0.5) for (let lz = E.z0; lz <= E.z1 + 0.01; lz += 0.5) mx = Math.max(mx, terrainHeight(x + lx * c + lz * s, z - lx * s + lz * c));
  return mx + 0.06;
}

export class Fronton {
  // spot: centro del frontis a ras de suelo; ry: giro (la cancha crece hacia +z local); sin y, se calcula
  // extra: { wallName, wallSub, shield } → nombre y escudo pintados en la pared izquierda
  constructor(scene, spot, title = '', extra = {}) {
    // (la del sitio elegido, findFrontonSpot, se miraba cada 2,5 m: por eso asomaba el montículo de Javier. Los de muy
    // por encima del pueblo, el cubierto y el Labrit, noClear, van a su altura)
    if (spot.y == null || !extra.noClear) spot = { ...spot, y: Math.max(spot.y ?? -1e9, courtHeight(spot.x, spot.z, spot.ry, extra.inTown ? labritExtent() : frontonExtent(extra.estilo))) };
    this.spot = spot;
    const court = this.court = new PelotaCourt(THREE, { title, texScale: QUALITY === 'low' ? 0.5 : 1, ...extra });
    // (el del pueblo, que solo se mira: sus piezas quietas, en una malla por material; en Artajona eran 86 llamadas de
    // dibujo de las ~520 que aguanta el iPhone. Lo que el partido mueve o esconde, suelto: referenciadas)
    if (!extra.noClear) { if (court.floods) fundeQuietas(court.floods); fundeQuietas(court.group, { saltar: referenciadas(court, court.group) }); }   // (los focos: un grupo que nadie toca luego)
    const g = court.group; g.position.set(spot.x, spot.y, spot.z); g.rotation.y = spot.ry; this.mundo = scene; if (!extra.noClear) scene.add(g); g.updateMatrixWorld(true);   // (los de los partidos entran cuando están acabados: trata)
    const E = court.extent, mid = this.toWorld((E.x0 + E.x1) / 2, 0);
    // (y los árboles de detrás del rebote, donde se pone la cámara en las pelotas largas: su copa tapaba la cancha)
    if (!extra.noClear) { clearGrass(mid.x, mid.z, E.x1 - E.x0, E.z1, spot.ry); clearTrees(mid.x, mid.z, E.x1 - E.x0, E.z1 + (court.hall || court.labrit ? 0 : 9), spot.ry); clearBushes(mid.x, mid.z, E.x1 - E.x0, E.z1 + (court.hall || court.labrit ? 0 : 9), spot.ry); }
    if (!court.hall && !court.labrit) court.camZMax = Math.min(court.camZMax, this.fondoLibre(E.z1 + 0.2, COURT.L + 11));
    this.colls = court.boxes.map(b => { const p = this.toWorld(b.x, b.z); return addBox(p.x, p.z, b.w, b.d, spot.ry, { solidView: true }); });
    const PF = court.platform || { x0: E.x0, x1: E.x1 - 3.3, z0: E.z0, z1: E.z1 };
    this.plat = addPlatform(spot.x, spot.z, spot.ry, PF.x0, PF.x1, PF.z0, PF.z1, spot.y);   // la cancha es suelo (sin las gradas)
    this.entry = this.toWorld(court.entry.x, court.entry.z);
    this.out = court.out ? this.toWorld(court.out.x, court.out.z) : null;   // (al salir, mirando a la calle y no a la pared)
    // (el de la calle de un pueblo: en los partidos se le arma una plaza alrededor, plaza())
    this.dePueblo = !extra.noClear && !court.hall && !court.labrit && !extra.inTown && !extra.lugar ? { familia: extra.familia || 'central', estilo: extra.estilo || 'plaza', seed: extra.seed || 7 } : null;
  }
  /** La sombra de las uniones y el grano de cada superficie (pelota/superficie.js), con todo ya montado */
  trata() { const c = this.court;
    // (el suelo encerado refleja lo que tiene encima: reflejo.js. Antes que lo demás, que se pone sobre su sombreador)
    if (c.pulido && !c.reflejo && QUALITY !== 'low') { let s = null; c.group.traverse(o => { if (o.isMesh && o.material === c.floorMat) s ||= o; }); if (s) { c.reflejo = new Reflejo(THREE, c, s); } }
    trataSuperficies(THREE, this.court, { sol: QUALITY === 'low' ? 0.8 : 0.55, conSol: QUALITY === 'low' });
    // (y ahora entra en la escena: al entrar se preparan sus programas en la tarjeta gráfica. Si entrara antes, se prepararían dos veces, sin esto y con esto)
    // (los pájaros, solo al aire libre: pajaros.js)
    if (PILOTA_APP && !c.hall && !c.labrit && !c.pajaros) try { c.pajaros = new Pajaros(THREE, c.group, { ...sitiosDe(THREE, c, { W: COURT.W, izq: c.tipo !== 'plaza' }), alto: COURT.FRONT_H, tierra: { atlantica: 'atlantic', pirenaica: 'pyrenean', ribera: 'ribera' }[this.aire], ligero: QUALITY === 'low' }); } catch (e) { console.warn('[lugar] pájaros', e); }
    if (!c.group.parent) this.mundo.add(c.group); }
  /** LA PLAZA DE PUEBLO de alrededor del frontón de la calle, solo mientras se juega (pelota/lugarPueblo.js; el autor, 30 nov
   *  2026: «más texturas, más elementos en los partidos que se jueguen en la calle, en el pueblo»): casas, árboles, farolas y
   *  bancos, donde el pueblo deja sitio libre y llano. Se monta la primera vez que hace falta y luego solo se enseña o se
   *  esconde: al andar por el pueblo no está (no tiene paredes que choquen). */
  plaza(on) {
    const D = this.dePueblo; if (!D) return;
    if (on && !this.plazaG) {
      try {
        const c = this.court, sp = this.spot, E = frontonExtent(D.estilo), ligero = QUALITY === 'low' || !!globalThis.matchMedia?.('(pointer: coarse)').matches;
        const por = { choque: 0, plataforma: 0, agua: 0, camino: 0 };   // (por qué no está libre un sitio, para las pruebas)
        const libre = (x0, x1, z0, z1) => {
          if (!rectFree(sp.x, sp.z, sp.ry, x0, x1, z0, z1, 0.6, true)) { por.choque++; return false; }   // (sin contar árboles ni matas: se quitan de debajo)
          const nx = Math.max(1, Math.ceil((x1 - x0) / 3)), nz = Math.max(1, Math.ceil((z1 - z0) / 3));
          for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const p = this.toWorld(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz);
            if (onPlatform(p.x, p.z, 0.5)) { por.plataforma++; return false; }
            if (waterLevelAt(p.x, p.z) > terrainHeight(p.x, p.z) - 0.3) { por.agua++; return false; }
            const q = pathQuery(p.x, p.z); if (q.d < q.w + 0.8) { por.camino++; return false; } }
          return true; };
        const suelo = (lx, lz) => { const p = this.toWorld(lx, lz); return terrainHeight(p.x, p.z) - sp.y; };
        const lista = plazaPueblo({ familia: D.familia, estilo: D.estilo, seed: D.seed, fuera: E, libre, suelo, ligero });
        // (los árboles, las matas y la hierba alta del pueblo que queden debajo de una casa o de la calle, fuera)
        for (const q of lista) if (q.huella) { const [x0, x1, z0, z1] = q.huella, w0 = this.toWorld((x0 + x1) / 2, z0); clearTrees(w0.x, w0.z, x1 - x0, z1 - z0, sp.ry, 0.4); clearBushes(w0.x, w0.z, x1 - x0, z1 - z0, sp.ry, 0.3); clearGrass(w0.x, w0.z, x1 - x0, z1 - z0, sp.ry); }
        const M = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...o }); c.materials.push(m); return m; };
        const obst = c.obstaculos?.() || [];
        this.plazaG = buildLugar(THREE, M, c.group, lista, D.seed, { obst }); this.plazaG.name = 'plaza-pueblo'; this.trata(); Object.assign(this.plazaG.userData, { piezas: lista.length, no: { ...lista.no, ...por }, revision: revisaLugar(lista, obst) });   // (revision: lo que no podría ser de obra; vacío si todo cabe)
      } catch (e) { console.warn('plaza del frontón', e); this.dePueblo = null; return; }
    }
    if (this.plazaG) this.plazaG.visible = !!on;
  }
  /** Hasta dónde puede ir la cámara del partido por detrás del rebote (en metros desde el frontis, como la cancha): hasta
   *  la primera casa o muro del pueblo, con 1,5 m de margen. Antes retrocedía en las pelotas largas hasta 11 m detrás de
   *  la última raya y, si había una casa cerca, se metía dentro y la pared tapaba la imagen entera. */
  fondoLibre(z0, z1) {
    for (let lz = z0; lz <= z1; lz += 0.5) for (let lx = -4.5; lx <= 8.5; lx += 1) {
      const p = this.toWorld(lx, lz);
      for (const c of nearby(p.x, p.z, 1.5)) {
        if (c.type !== 'box' || !c.solidView) continue;
        const dx = p.x - c.x, dz = p.z - c.z, u = dx * c.cos - dz * c.sin, v = dx * c.sin + dz * c.cos;
        if (Math.abs(u) < c.hw + 1.5 && Math.abs(v) < c.hd + 1.5) return Math.max(z0, lz - 0.5);
      }
    }
    return z1;
  }
  toWorld(lx, lz) { const v = new THREE.Vector3(lx, 0, lz); this.court.group.localToWorld(v); return v; }
  play(G, rival, opts) { return playPelota(G, this, rival, opts); }
  /** Lo quita del todo: de la escena, de la tarjeta gráfica y sus paredes y su suelo del mundo */
  dispose() {
    const g = this.court.group; g.parent?.remove(g);
    try { this.court.dispose(); } catch (e) { console.warn('frontón', e); }
    for (const c of this.colls || []) removeCollider(c); if (this.plat) removePlatform(this.plat); this.colls = []; this.plat = null;
  }
}

// El frontón Labrit de Iruña, donde se juegan las finales: se monta una vez, muy por encima del pueblo y fuera de sus
// límites (no toca casas, árboles ni caminos; dentro, cubierto, no se ve nada de fuera)
let LABRIT = null;
// la chapa de los campeonatos, en el cubierto y en el Labrit: de metal pintado algo naranja (se distingue bien del
// verde del frontis y de la raya)
const CHAPA_CAMP = '#c8763a';
function labritOpts() {
  // (en la pared izquierda, el escudo de Pamplona y su nombre, como en el de verdad, sin el logotipo del ayuntamiento)
  const A = armsOfTown('pamplona'), shield = A ? (g, cx, top, h) => drawTownArms(g, cx, top, h / officialHeight(1, A), A) : null;
  // (en Herri Pilota, con lo de sus fotos: el verde azulado, el filo blanco del frontis, la chapa negra, la cancha casi negra, la tarima de arce claro, los postes de placa blanca y el escudo con el nombre del Ayuntamiento al lado)
  if (PILOTA_APP) return { labrit: true, wallName: null, shield,
    look: { calibrado: true, juntas: false, frontis: '#1c5a50', wall: '#1c5a50', floor: '#24262b', contra: '#dcc192', parquet: '#dcc192', line: '#f3f2ec', mark: '#f3f2ec', numeros: '#f3f2ec', marco: '#f3f2ec', rayaFrontis: '#f3f2ec', rayaIzq: '#f3f2ec', chapa: '#17181b', chapaMetal: false, stone: null, brick: false, roof: null, cap: '#1c5a50', 
      numStyle: 'propio', poste: { alto: 0.75, saque: 1.35, ancho: 0.16, desde: 0.05, remate: 'placa', num: 0.15, letra: 'palo' },
      letrero: { fuente: 'romana', color: '#f3f2ec', piezas: [{ dibujo: 'propio', z: 8.9, y: 7.5, alto: 1.9, ancho: 1.5 }, { texto: 'Ayuntamiento de', z0: 7.9, z1: 4.3, y: 7.75, alto: 0.4 }, { texto: 'Pamplona', z0: 7.9, z1: 4.6, y: 7.1, alto: 0.72 }, { texto: 'Iruñeko Udala', z0: 7.9, z1: 4.3, y: 6.45, alto: 0.44 }] } } };
  return { labrit: true, wallName: 'IRUÑA · PAMPLONA', shield, signAt: { y: 5.4 },
    look: { frontis: '#1d5846', wall: '#1d5846', floor: '#1a1f21', contra: '#d49a5c', parquet: true, line: '#f3f2ec', mark: '#f3f2ec', chapa: CHAPA_CAMP, chapaMetal: true, stone: null, brick: false, roof: null, cap: '#1d5846' } };
}
export function labrit(scene, out) {
  if (LABRIT && LABRIT.court.group.parent === scene) return LABRIT;
  LABRIT = new Fronton(scene, { x: out.x, z: out.z, y: 2400, ry: 0 }, 'LABRIT', { ...labritOpts(), noClear: true });
  LABRIT.trata(); return LABRIT;
}
// El frontón cubierto del pueblo, donde se juegan los campeonatos (el torneo y los partidos de Campeonatos): cerrado y
// con la grada a lo largo de la contracancha. Se monta una vez por pueblo, muy por encima y fuera de sus límites, como
// el Labrit (dentro no se ve nada de fuera). Los frontones de la calle quedan para las misiones y los partidos sueltos.
let HALL = null;
const HALL_LOOK = { frontis: '#2b6a56', wall: '#2b6a56', floor: '#68645d', contra: '#8a857b', line: '#f3f2ec', mark: '#d8333f', chapa: CHAPA_CAMP, chapaMetal: true, cap: '#2b6a56', stone: null, brick: false, roof: null, stands: '#8c8794' };
// (cada cubierto con sus colores: las paredes, del color del frontón de la calle del pueblo si son de color, o uno de los
// de los reglamentos; las butacas, de otro. Antes eran todos verdes con butacas moradas, iguales en todos los pueblos)
const HALL_PARED = [GREEN, BLUE, '#2b6a56', '#3d5f8a', '#4f7a5c', '#6a5a8c'], HALL_SILLA = [['#5b34c4', '#8e6ae8'], ['#b0262c', '#e0565c'], ['#1f5fa8', '#5a8fd8'], ['#1f7a4a', '#4fb07a'], ['#c06a12', '#eba04a'], ['#2a2a32', '#6a6a78']];
// (el colchón de cada cubierto, de un color o de metal, cuando su foto no dice cuál: el autor, 29 nov 2026, «el frontón
// es todo como muy igual… si el colchón es de otro color… los frontones grandes se me quedan muy fríos». Antes, todos
// con la misma chapa cobriza de metal y el suelo gris frío)
const HALL_CHAPA = [['#b8342e', false], ['#c8763a', true], ['#2f4f6a', false], ['#c9d0d4', true], ['#2f5a46', false], ['#d08a2a', false], ['#7a2b22', false]];
function hallLook(def, seed = 0, arq = 'pabellon') {
  const L = frontonLook(def), col = L.frontis && !L.stone && L.frontis !== PLASTER ? L.frontis : HALL_PARED[seed % HALL_PARED.length], [s1, s2] = HALL_SILLA[(seed >> 3) % HALL_SILLA.length];
  const [ch, chM] = HALL_CHAPA[((seed >> 5) + (seed % 7)) % HALL_CHAPA.length];
  // (con los colores del frontón de verdad que calca, data/frontonArq.js MODELOS: arq es la clave de su foto; el pabellón, los de antes)
  const A = lookPueblo(def, arq);
  return legible({ ...HALL_LOOK, frontis: col, wall: col, seat: s1, seat2: s2, chapa: ch, chapaMetal: chM, ...A, cap: A.cap || A.wall || col });   // (cap: el remate de encima del frontis, si no es del color de la pared: el azul del marco de Isaba)
}
// la arquitectura del cubierto que calca un frontón de verdad (MODELOS de data/frontonArq.js): la de base de court.js
// (ARQ) y lo que cambia en este (las cerchas, la bóveda de chapa, el fondo…)
const arqDeModelo = (k, def = null) => { const m = MODELOS[k]; return m ? { arq: m.arq, arqX: def ? arqXPueblo(def, k) : m.arqX } : { arq: k }; };
export function hallVenue(scene, out, def) {
  if (HALL && HALL.court.group.parent === scene && HALL.town === def?.id) return HALL;
  if (HALL) { try { HALL.dispose(); } catch (e) { console.warn('frontón cubierto', e); } }
  const W = frontonWall(def || {}), town = (def?.name || '').split(' /')[0];
  const mod = arqDe(def || {});   // (cada pueblo, con un frontón de verdad distinto: data/frontonArq.js MODELO_TOWN)
  HALL = new Fronton(scene, { x: out.x, z: out.z, y: 2400, ry: 0 }, town, { ...W, estilo: null, look: hallLook(def || {}, W.seed, mod), hall: true, ...arqDeModelo(mod, def), noClear: true });
  HALL.trata(); HALL.town = def?.id; HALL.townName = town;   // (el de otro pueblo, en los campeonatos: su nombre en el partido)
  return HALL;
}
// Los «Frontones» de pelota a mano (game/frontonesJuego.js): cada frontón de verdad de data/frontones.js, montado aparte
// como el cubierto, muy por encima del pueblo. El trinquete y los cubiertos, cerrados (dentro no se ve nada de fuera); la
// plaza libre y los de pared izquierda al aire libre, en su plaza (con la iglesia detrás del frontis en la plaza libre,
// como tantos de Tierra Estella y Baztan) sobre un prado que llega al horizonte. La arquitectura de los cubiertos, la de
// su foto si es uno de los modelos (data/frontonArq.js) y, si no, la de su comarca
let REAL = null;
// (la tierra de cada comarca, para el campo de alrededor de los frontones aparte, pelota/lugar.js campo: prados en la
// montaña, cultivos en lo demás)
const FAMILIA_COMARCA = { bidasoa: 'atlantic', baztan: 'atlantic', 'larraun-leitzaldea': 'atlantic', sakana: 'atlantic', pirineo: 'pyrenean', ribera: 'ribera', 'ribera-alta': 'ribera' };
const TRINQ_LOOK = { frontis: '#3f9655', wall: '#3f9655', cap: '#3f9655', stone: null, marco: '#e9c43b', floor: '#8c8e89', contra: '#9a9c97', line: '#ecc63c', mark: '#c8322c', chapa: '#b8342e', chapaMetal: false };
// (y el moderno de la final del Torneo de Trinquete, como la foto azul que pasó el autor el 15 de noviembre de 2026: todo
// azul, con las rayas blancas, el suelo gris oscuro y la chapa de abajo en un azul más hondo)
const TRINQ_MODERNO = { frontis: '#2f62c6', wall: '#2f62c6', cap: '#2f62c6', stone: null, marco: '#f2f4f7', floor: '#5b5f66', contra: '#62666d', line: '#f2f4f7', mark: '#f2f4f7', chapa: '#1b3c8c', chapaMetal: false };
// (y el oscuro, el Trinquete Beltza, como el de Baiona de la otra foto: las paredes casi negras, el tejadillo y el tambor
// verdes, el suelo claro con las rayas rojas y el techo oscuro del pabellón)
const TRINQ_BELTZA = { frontis: '#2a2d33', wall: '#2a2d33', cap: '#2f9a5c', stone: null, marco: '#d6402e', floor: '#cdc6b8', contra: '#c4bdaf', line: '#d6402e', mark: '#d6402e', chapa: '#c2412b', chapaMetal: false, tejadillo: '#2f9a5c', tambor: '#2f9a5c' };
const ARQ_FOTO = { 'euskal-jai-berri': 'manueta', 'euskal-jai': 'navarra-arena', atarrabia: 'berrioplano', alloz: 'allo' };   // (los cubiertos sin foto de dentro, uno de su tierra)
// (lo que pone de verdad en la pared izquierda, si su foto lo enseña: «Frontón Erminea» en Isaba, «Ziordiko Udala»…; si
// no, el nombre del pueblo)
// (y pared: false, sin nada, como en la foto de Irañeta)
// (y el escudo de su modelo, si lo trae: el de Cabanillas, el de Petilla de Aragón; data/frontonArq.js, escudo)
// (28 dic 2026: y los que no tienen foto en el juego pero sí modelo, por su id —el Euskal Jai Berri, el Atarrabia, el Atxa, Nagore, Alloz, Muzqui…—: data/frontonReal.js)
const mismoNombre = (a, b) => !!fold(a) && fold(a) === fold(b);
const claveF = (F) => (F.foto && (MODELOS[F.foto] || LUGAR[F.foto]) ? F.foto : F.id);
const escudoDe = (F) => { const A = MODELOS[claveF(F)]?.escudo; return A ? { shield: (g, cx, top, h) => drawTownArms(g, cx, top, h / officialHeight(1, A), A) } : {}; };
const paredDe = (F) => (F.pared === false ? { wallName: null, wallSub: null, shield: null } : { ...(F.pared ? { wallName: F.pared, wallSub: F.paredSub || null } : {}), ...escudoDe(F) });
export function realVenue(scene, out, F) {
  if (REAL && REAL.court.group.parent === scene && REAL.realId === F.id) { mideCancha(F.obra?.largo); return REAL; }
  if (REAL) { try { REAL.dispose(); } catch (e) { console.warn('frontón', e); } REAL = null; }
  // (el de tu pueblo, F.mio: game/miFronton.js. Si el pueblo es de los del juego, con su escudo; y con la misma plaza alrededor le hagas lo que le hagas: su semilla sale del nombre)
  const def = LEVELS.find(l => l.id === F.town || (F.mio && l.name.split(/\s*\/\s*/).some(n => mismoNombre(n, F.lugar)))) || { id: F.id, name: F.lugar, comarca: F.comarca };
  const W = frontonWall({ ...def, name: F.lugar }); if (F.mio) W.seed = [...F.lugar].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 11) % 9973 + 1;
  const town = String(F.lugar || '').split(/[,/]/)[0].trim(), tipo = F.tipo || 'izquierda';
  const at = { x: out.x, z: out.z, y: 2400, ry: 0 };
  if (F.mio && F.cubierto) {
    // (cerrado del todo: la nave de madera, como la cubierta que se le puso antes; con sus filas y sus asientos)
    REAL = new Fronton(scene, at, town, { ...W, ...(F.pared ? { wallName: F.pared, wallSub: null } : { wallName: null, wallSub: null, shield: null }), estilo: null, look: legible({ ...HALL_LOOK, ...F.look }), hall: true, arq: 'igantzi', arqX: { filas: F.obra.filas, bancos: ['#a8a39a', '#9a6a3c'][F.obra.asiento], sinLuces: !F.obra.focos }, obra: F.obra, marcador: F.obra.marcador === 'etxekoa' ? 'etxekoa' : 'led', marcadorTitulo: town.toUpperCase(), tipo, noClear: true });
  } else if (tipo === 'trinquete') {
    // (el trinquete, con su propio aspecto y no el del cubierto de su comarca, que le ponía el frontis de piedra y el suelo
    // rosado: todas las paredes pintadas del mismo verde, también el frontis, con el remate amarillo, el suelo de hormigón
    // gris y las rayas amarillas, como el de Elizondo de las fotos; y el techo, claro y bajo, justo encima de los balcones)
    const arq = F.beltza ? 'pabellon' : 'erminea';   // (el oscuro, con el techo oscuro y las cerchas de acero del pabellón)
    // (y lo que cambia en cada trinquete de verdad, F.look: el letrero en arco «ANTXITONEA» del de Elizondo…)
    REAL = new Fronton(scene, at, town, { ...W, ...paredDe(F), estilo: null, look: legible({ ...hallLook(def, W.seed, arq), ...(F.moderno ? TRINQ_MODERNO : F.beltza ? TRINQ_BELTZA : TRINQ_LOOK), ...(F.look || {}) }), hall: true, arq, ...(F.arqX ? { arqX: F.arqX } : {}), tipo, moderno: !!F.moderno, trinq: F.beltza ? 'beltza' : undefined, noClear: true });   // (techo claro con sus tubos de luz, como el de las fotos)
  } else if (F.sala && F.cubierto) {
    // (los míticos, data/frontonesMiticos.js: réplicas de los de verdad, con su sala entera, court.js miticoSala; sin el
    // nombre y el escudo del pueblo en la pared izquierda, que no los llevan)
    REAL = new Fronton(scene, at, town, { ...W, wallName: null, shield: null, estilo: null, look: legible({ ...HALL_LOOK, ...F.look, cap: F.look.wall || F.look.frontis }), hall: true, arq: F.arq || 'pabellon', arqX: F.arqX || {}, mitico: F.sala, tipo, noClear: true });
  } else if (F.cubierto) {
    // (como en su foto: el frontón de verdad con su arquitectura y sus colores, data/frontonArq.js MODELOS; los que no tienen
    // modelo, uno de su tierra)
    const mod = MODELOS[claveF(F)] ? claveF(F) : ARQ_FOTO[F.id] || arqDe({ comarca: F.comarca });
    REAL = new Fronton(scene, at, town, { ...W, ...paredDe(F), estilo: null, look: hallLook(def, W.seed, mod), hall: true, ...arqDeModelo(mod), tipo, noClear: true, campoFuera: { familia: def.family === 'city' ? 'central' : def.family || FAMILIA_COMARCA[def.comarca || F.comarca] || 'central' } });   // (campoFuera: lo que se ve por el lado abierto de los que lo tienen, court.js)
  } else {
    // (al aire libre, con los colores de su foto si es uno de los calcados: el frontis blanco con la chapa naranja de
    // Mirafuentes, la arenisca roja de Mendaza, el hormigón oscuro de Roncal…; si no, el de su comarca, cada uno distinto)
    const M0 = MODELOS[claveF(F)]?.look, MX = MODELOS[claveF(F)]?.arqX || {}, base = frontonLook(LEVELS.some(l => l.id === def.id) ? def : { ...def, id: F.id });
    // (desde el 28 nov 2026, el autor: «revisa todos los frontones para replicar exactamente los reales». Las plazas libres
    // eran una iglesia inventada detrás del frontis, y en sus fotos son un frontis suelto entre las casas del pueblo, muchos
    // con su red encima: ahora, sin iglesia (salvo si la foto la tiene, MX.iglesia), con las casas alrededor (también los
    // de pared izquierda, que están en el pueblo; MX.entorno 'campo' si la foto es en el monte) y la red si la foto la
    // enseña (MX.red). MX.aire: los colores que cambian al aire libre, como el revoque liso de Genevilla)
    const casasV = MX.entorno !== 'campo';
    // (y los míticos al aire libre, el Beti Jai: con sus colores y su grada, court.js betiJai; sin el nombre del pueblo)
    // (EL PUEBLO Y SU CAMPO, TAMBIÉN EN LOS QUE NO TIENEN EL LUGAR HECHO A MANO —22 dic 2026; el autor, en Lakuntza: «el exterior es un tanto curioso. Es
    // como demasiado desértico, siendo la Sakana. Revisas un poco todos los exteriores de los frontones para añadir las texturas necesarias sin cargar
    // en exceso el iPhone»—. De los cuarenta frontones de verdad, diecisiete tienen su sitio calcado de la foto (data/frontonLugar.js); a los demás se
    // les ponían unas casas lisas, sin textura, sobre un llano gris hasta el horizonte. Ahora llevan la plaza de pueblo de su tierra —las casas con su
    // piedra, su revoco y su teja, árboles de sombra, farolas y bancos: pelota/lugarPueblo.js, la misma de los frontones de los pueblos del juego— y,
    // alrededor, el campo de su comarca hasta lo lejos: prados con setos y arbolado en la montaña, cultivos en la zona media y la Ribera (lugar.js,
    // campo). En el móvil, la versión ligera de las dos cosas, que ya existía)
    const estiloR = tipo === 'plaza' && MX.iglesia ? 'iglesia' : 'plaza', famR = F.mio ? F.tierra : def.family === 'city' ? 'central' : def.family || FAMILIA_COMARCA[def.comarca || F.comarca] || 'central', OB = F.obra;
    // (el suelo de fuera de la plaza, del color de su tierra —hierba en la montaña, el verde apagado del cereal en la zona media y tierra clara en la Ribera—: con el gris de la calle, el llano de
    // alrededor de las casas parecía un aparcamiento sin fin)
    let lugarR = LUGAR[claveF(F)] || null; const tierraR = !lugarR && !F.sala && casasV ? (famR === 'atlantic' || famR === 'pyrenean' ? '#6c9440' : famR === 'ribera' ? '#a39a6a' : '#8a9a5c') : null;
    if (!lugarR && !F.sala) try { lugarR = casasV ? plazaPueblo({ familia: famR, estilo: estiloR, seed: W.seed || 7, fuera: OB ? { ...entornoExtent('plaza', OB.contra, OB.filas ? 1.1 * OB.filas : 2.6), ...(OB.vestuario ? { z0: -6.6 } : {}) } : frontonExtent(estiloR), ligero: QUALITY === 'low' || !!globalThis.matchMedia?.('(pointer: coarse)').matches }) : []; } catch (e) { console.warn('plaza del frontón de verdad', e); lugarR = null; }
    if (F.sala) REAL = new Fronton(scene, at, town, { ...W, wallName: null, shield: null, estilo: 'plaza', look: legible({ ...base, ...F.look, roof: null }), mitico: F.sala, tipo, noClear: true });
    else REAL = new Fronton(scene, at, town, { ...W, ...paredDe(F), estilo: estiloR, casas: casasV && !lugarR, lugar: lugarR, campo: lugarR ? { real: ENTORNO[F.foto] || null, color: ENTORNO[F.foto]?.suelo || CAMPO[F.foto] || tierraR || null, familia: famR, bruma: CAMPO[F.foto] ? '#a9c7c9' : '#b7bfc4' } : null, redPlaza: !!MX.red, adornos: MX.adornos, ...(PILOTA_APP ? { sinGrada: !MX.conGrada, publico: MX.publico, pizarra: MX.pizarra, paredDcha: MX.paredDcha, redX: MX.red } : {}), marcador: MX.marcador || (PILOTA_APP ? 'etxekoa' : undefined), marcadorTitulo: MX.marcador || PILOTA_APP ? town.toUpperCase() : '', look: legible({ ...base, ...(PILOTA_APP ? { } : {}), ...(M0 ? { stone: null, ...M0, ...(MX.aire || {}), cap: (MX.aire || M0).wall || (MX.aire || M0).frontis || base.cap } : {}), roof: null }), tipo, noClear: true,
      ...(F.mio ? { ...(F.pared ? { wallName: F.pared, wallSub: null } : { wallName: null, wallSub: null, shield: null }), look: legible({ ...base, stone: null, brick: false, red: false, ...F.look }), obra: OB, sinGrada: !OB.filas, sinBanderitas: OB.filas < 6, marcador: OB.marcador === 'led' ? 'led' : 'etxekoa' } : {}) });
    // (el prado, hasta el horizonte: del verde del valle a la bruma azulada de lo lejos, debajo de la plaza; en el Beti Jai,
    // que está en medio de Madrid, el gris de las calles)
    const R = 2600, geo = new THREE.CircleGeometry(R, 48, 0, Math.PI * 2), col = [], cA = new THREE.Color(ENTORNO[F.foto]?.borde || CAMPO[F.foto] || tierraR || (F.sala || casasV ? '#8f8b84' : '#6f9a4a')), cB = new THREE.Color(CAMPO[F.foto] ? '#a9c7c9' : F.sala || casasV ? '#b7bfc4' : '#a9c7c9'), c = new THREE.Color();
    const real = !!ENTORNO[F.foto], pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)) / R; c.copy(cA).lerp(cB, Math.min(1, real ? Math.max(0, r * R - 470) / (R * 0.55) : r * 1.6)); col.push(c.r, c.g, c.b); }   // (con el entorno de verdad, el llano empieza con el color del borde de su foto de lejos, que funde en él)
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const prado = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); prado.rotation.x = -Math.PI / 2; prado.position.set(0, -0.06, 10); prado.receiveShadow = true; prado.name = 'prado';
    REAL.court.group.add(prado);
  }
  REAL.aire = { atlantic: 'atlantica', pyrenean: 'pirenaica', ribera: 'ribera' }[F.mio ? F.tierra : def.family || FAMILIA_COMARCA[def.comarca || F.comarca]] || 'media';   // (el cielo que le toca: luzCancha)
  REAL.trata(); REAL.realId = F.id; REAL.town = def.id; REAL.townName = town; REAL.realNombre = `${F.nombre} · ${town}`;   // (en el partido, su nombre de verdad)
  return REAL;
}
// En el móvil (calidad baja), un solo frontón aparte a la vez, el que se va a usar (keep; ninguno al volver al pueblo).
// Montados los dos, el cubierto y el Labrit, junto al pueblo entero, ocupaban en la tarjeta gráfica casi tanto como el
// pueblo, y al entrar en un campeonato tras otro el iPhone se quedaba sin memoria: perdía la imagen y te devolvía al
// pueblo. Se vuelven a montar al elegirlos (unos segundos, tapados por el fondo de los campeonatos)
/** El sitio de espera de un campeonato que no se juega en el pueblo (main.js, solo el frontón): donde aguarda el
 *  jugador entre partido y partido, tapado por el fondo de los campeonatos. Sin cancha ni nada que dibujar: los partidos
 *  van en el cubierto o en el Labrit (townDeportes.venueDe). labrit: el de Iruña, que juega en el Labrit */
export function anclaFronton(at, labrit = false) {
  return { ancla: true, entry: { x: at.x, z: at.z }, out: { x: at.x, z: at.z + 12 }, court: { labrit, group: null },
    toWorld: (x, z) => new THREE.Vector3(at.x + x, terrainHeight(at.x, at.z), at.z + z) };
}
export function freeVenues(keep = null) {
  if (HALL && HALL !== keep) { HALL.dispose(); HALL = null; }
  if (REAL && REAL !== keep) { REAL.dispose(); REAL = null; }
  if (LABRIT && LABRIT !== keep) { LABRIT.dispose(); LABRIT = null; }
}
// En Iruña, el frontón de la ciudad es el Labrit de verdad: el edificio entero en la calle, junto a la plaza de toros
export function labritInTown(scene, near) {
  const sp = findFrontonSpot(near, labritExtent());
  return sp ? new Fronton(scene, sp, 'LABRIT', { ...labritOpts(), inTown: true }) : null;
}

// (La grada, sin pancartas: las de «¡Aupa…!» y la de los pelotazales del pueblo se quitaron el 19 de noviembre de 2026; el
// autor: «quita los carteles de AUPA porque no me gustan nada».)

/** LA LUZ DE UNA CANCHA: sus focos o su sol, su hora y su largo. La pone el partido y la pantalla de tu frontón (miFrontonPantalla.js): la misma en los dos sitios. hora: si no, una de las
 *  del partido. Devuelve la hora que había, para quitaLuzCancha */
export function luzCancha(G, fronton, hora = null) {
  // (los focos alumbran desde arriba, desde el lado de la contracancha y un poco desde atrás: así la luz da de lleno en
  // la cancha, en la pared izquierda y en el frontis, sea cual sea la orientación del frontón en el pueblo)
  const OB = fronton.court.obra; let antes = null; mideCancha(OB?.largo);   // (el de tu pueblo, con su largo; y sin focos se juega de día, por la mañana)
  if (G.sky) { if (OB?.focos) G.sky.luzFoco = Object.assign(new THREE.Color(OB.luz), { k: [1, 0.88, 1, 1.06][OB.focos] });
    G.sky.flood = 1; G.sky.indoor = !!(fronton.court.hall || fronton.court.labrit); if (G.sky.indoor) G.sky.floodCur = 1;
    { const LZ = fronton.court.look?.luz; G.sky.luzSala = LZ ? { cielo: new THREE.Color(LZ.cielo || '#efe5d3'), suelo: new THREE.Color(LZ.suelo || '#8e7c62'), sol: new THREE.Color(LZ.sol || '#ffe8c8'), hemi: LZ.hemi, solK: LZ.solK } : null; }   // (la luz de su foto: court.js look.luz)
    // (o desde donde entra la luz en su foto, look.luz.dir, en las medidas de la cancha [x, y, z]: en Irañeta, baja y desde
    // la derecha, que deja la pared izquierda clara y el frontis en sombra)
    try { const o = fronton.toWorld(0, 0), D = fronton.court.look?.luz?.dir || [0.55, 1, 0.6]; G.sky.floodDir = fronton.toWorld(D[0], D[2]).sub(o).setY(D[1]).normalize(); } catch (e) { G.sky.floodDir = null; }
    // (EL PARTIDO, A CUALQUIER HORA —21 dic 2026, noche; sky.js partidoNoche—: en Herri Pilota y al aire libre, unos empiezan después de comer, otros a
    // media tarde —y se hace de noche jugando— y alguno con el sol poniéndose: para el primer saque ya están los focos encendidos. Antes, siempre a
    // las diez de la mañana, y los comentaristas dan las buenas tardes. El reloj es el del partido —sky.js, relojPartido—: dos o
    // tres horas de tarde, y no amanece. En Herriz Herri, igual, desde la hora que sea en el pueblo. window.__hora, para verlo a una hora)
    if (G.sportMode && !G.sky.indoor) { antes = [G.sky.time, G.sky.speed]; G.sky.nocturna = true; G.sky.time = hora ?? window.__hora ?? (OB && !OB.focos ? [10.5, 11.5, 12.5] : [13.5, 15.5, 17, 17.8, 18.9])[Math.random() * (OB && !OB.focos ? 3 : 5) | 0]; if (G.sky.time > 18.5) G.sky.floodCur = 1; }
    // (EL CIELO DE SU TIERRA —30 dic 2026; en Herri Pilota todos los frontones tenían el del pueblo que va cargado por detrás—: más cubierto en la montaña que da al mar, más limpio en la Ribera; y cada día, con sus nubes)
    if (fronton.court.pajaros) fronton.court.pajaros.cielo = G.sky;
    if (G.sportMode && !G.sky.indoor && fronton.aire) G.sky.ponAire(fronton.aire, nubesHoy(fronton.aire));
    G.sky.reloj = relojPartido(G.sky.time); }   // de noche, los focos; a cubierto, la luz del pabellón siempre
  return antes;
}
/** Cuánto cielo cubren las nubes el día del partido: lo de su tierra, un poco más o un poco menos */
const nubesHoy = (aire) => Math.max(0.2, Math.min(0.72, ({ atlantica: 0.58, pirenaica: 0.48, ribera: 0.32 }[aire] ?? 0.44) + (Math.random() - 0.5) * 0.3));
/** Y como estaba antes de ponerla */
export function quitaLuzCancha(G, antes) {
  mideCancha();
  if (!G.sky) return; G.sky.ponAire(); Object.assign(G.sky, { reloj: null, flood: 0, indoor: false, floodDir: null, luzSala: null, luzFoco: null });
  if (antes) { G.sky.nocturna = false; [G.sky.time, G.sky.speed] = antes; }
}

/**
 * Partido (o peloteo) en un frontón. Devuelve una promesa con { win, you, cpu, best, quit }.
 * G: juego (player, camera, follow, ui, mode); rival: Actor del pueblo.
 */
// (torneo: rivalName para el nombre del rival en el marcador y fixedLevel para no elegir nivel)
// rivalStats: las cualidades del rival (fuerza, agilidad, velocidad, de 1 a 5); sin ellas, las suyas según su nombre
// pairs: { partner: { name, stats }, rivalMate: { name, stats } } (el torneo por parejas: el partido es por parejas)
// rivalTown: { id, name } del pueblo del rival (en el torneo, el suyo; si no, el del frontón): para la colección
// stay: al acabar no se vuelve al pueblo (los campeonatos y el torneo siguen con su menú)
// (los fallos que el partido recoge para no quedarse colgado, también al informe, util/informe.js: si no, en el móvil el
// partido «se sale solo» sin que se sepa por qué)
const apunta = (donde, e) => { const l = String(e?.stack || '').split('\n').find(x => /\.js/.test(x))?.trim().slice(0, 140) || ''; (window.__errors ||= []).push(`${donde}: ${e?.message || e}${l ? ' @ ' + l : ''}`.slice(0, 300)); };
// (contra un amigo, los dos iguales: gana quien juega mejor, no quien lleva más partidos)
export const IGUALES = { fuerza: 3, agilidad: 3, velocidad: 3 };
export function playPelota(G, fronton, rival, { mode = 'match', target = 5, level, rivalName, fixedLevel = false, returnTo = null, rivalStats = null, pairs = null, rivalTown = null, comp = null, final = false, youBonus = 0, rivalBonus = 0, stay = false, intro = null, cuatro = false, camara = false, reto = null, retoMejor = 0, yo = null, camp = null, alAcabar = null, rey = false, dos = null } = {}) {
  // (rey: el rey de la pista, pelota/reyPista.js: un tanto por duelo contra una fila de rivales, hasta que alguien junta las coronas)
  const tBase = target; if (mode === 'match') target = dos?.red ? dos.tantos : rey ? coronasDe(duracionElegida()) : tantosDe(tBase);   // (la duración elegida: rules.js)
  if (window.__autoWin) return Promise.resolve({ win: true, you: target, cpu: 0 });
  return new Promise(res => {
    try { fronton.plaza?.(true); } catch (e) { console.warn('plaza', e); }   // (la plaza de pueblo de alrededor, mientras dura el partido)
    const P = G.player, rig0 = P.rig, home = { x: rival.pos.x, z: rival.pos.z, h: rival.heading };
    let seated = null, seatedZ = 0, cheerT = 0;
    let relojAntes = null, nocheDada = -1, lejosN = null;   // (el partido a otra hora: anochece, más abajo)
    let temporal = false, natu = null, vd0 = null, flo0 = false;   // (el pueblo sin vecinos ni bosque mientras dura el partido, y cómo estaba)
    let runAt0 = null, rig = rig0, pel = null, red = null, bf = null, bfWas = false, ended = false, match = null, mates = null, rivName = rivalName || String(rival.name).split(',')[0], rStatsKeep = null, jueces = [], botis = []; const reyIds = [];   /* (el rey de la pista: los modelos de los rivales que han pasado por la cancha, para soltarlos al acabar; aquí arriba, a la vista de la limpieza del final: declarada más abajo, el 20 dic, la limpieza de TODOS los partidos daba «reyIds is not defined» y el juego no volvía al menú) */ const hidden = [], hiddenR = [];
    // (tu nombre en el partido: el tuyo o, en un campeonato, el del pelotari con el que lo juegas; yo: { name, town, stats })
    const tuNombre = yo?.name || nombreTuyo();   // (nunca «Tú»: ui/pelotariFig.js, nombreTuyo)
    // (si el rival se llama como tú, con la inicial de su pueblo detrás, «Ane I.»: si no, en el marcador salían dos «Ane»)
    { const mio = String(tuNombre || '').trim().toLowerCase(), tw = String(rivalTown?.name || G.def?.name || '').trim(); if (mio && rivName.trim().toLowerCase() === mio) rivName = `${rivName.trim()} ${(tw[0] || 'B').toUpperCase()}.`; }
    // los colores, como en los frontones: viste de colorado quien debutó antes y el otro de azul. Tú empiezas de
    // debutante: cada campeonato que acabas es una temporada más
    const { colors: col0, seasons } = coloresPartido(rivName, level, pairs?.rivalMate?.name, pairs?.partner?.name);
    // (en Herri Pilota, la tuya es la azul y la del rival, la roja: estiloPelotari.js, colorNuevo)
    // (contra un amigo a distancia, de azul el que invita y de colorado el invitado: igual en las dos pantallas)
    const colors = dos?.red ? { ...col0, you: dos.red.sede ? 'azul' : 'rojo', rival: dos.red.sede ? 'rojo' : 'azul' } : estiloElegido() === 'nuevo' ? (c => ({ ...col0, you: c, rival: c === 'rojo' ? 'azul' : 'rojo' }))(colorNuevo()) : col0;
    const MODEL = { azul: 'pelotari', rojo: 'pelotari_rojo' }, youModel = MODEL[colors.you], rivModel = MODEL[colors.rival];
    // (el marcador del frontis: los azules a la izquierda y los colorados a la derecha)
    const marca = (a, b, sa, sb) => (colors.you === 'azul' ? fronton.court.setScore?.(a, b, sa, sb) : fronton.court.setScore?.(b, a, sb, sa));
    // si algo falla al montar el partido, de vuelta al pueblo con todo como estaba (nunca congelado en la cancha)
    const fail = (e) => {
      console.warn('frontón', e); apunta('frontón', e);
      try { done({ win: false, error: true }); }
      catch (e2) { console.warn('frontón', e2); P.rig = rig0; P.frozen = false; G.mode = 'play'; G.pelotaTick = null; G.ui.hudVisible?.(true); res({ win: false, you: 0, cpu: 0, best: 0, quit: true }); }   // (resolver dos veces no hace nada)
    };
    (async () => {
    // para el partido te conviertes en el pelotari (camiseta, pantalón blanco y tacos en las manos); al acabar vuelves a ser tú
    // (si ya juegas con el pelotari, no hace falta cambiar; los modelos se piden antes, al acercarte al frontón)
    G.pelotaLoading = true;   // (preparándose: si se pierde la memoria gráfica ahora, el pueblo se rehace junto al frontón)
    if (PUBLICO) crowdBuffers(G.sound?.ctx);   // (las voces y los aplausos del público se calculan mientras se preparan los pelotaris)
    // (y las figuras del público y sus retratos: si no, la grada salía vacía los primeros segundos de la presentación)
    // (sentado, el público animado de crowdAnim.js; de pie en las plazas, el de antes)
    // (con la altura de su asiento, la misma que luego pide crowdAnim: si no, se cocinaban dos veces)
    if (fronton.court?.seated) { const a = fronton.court.asiento, culo = a != null ? (a - 0.02) / (ALTO_PUBLICO / 1.5) : null; cocinaPublico(SET_PUBLICO, culo).catch(() => {});
      // (los retratos, solo si va a haber resto de la grada: con menos asientos que los del público animado —NA, más abajo—, todos van
      // animados y los retratos no se usaban; eran figuras y una imagen grande en la memoria para nada. 17 dic 2026, iPhone)
      const NAlim = QUALITY === 'low' ? (pelotaLigera() ? 100 : 180) : QUALITY === 'mid' ? 300 : 500;
      if ((fronton.court.standSpots?.length || 0) > NAlim) preparaPublico(SET_PUBLICO, true, () => posturasRetrato(SET_PUBLICO, culo)); }
    else if (fronton.court?.dePie) cocinaPublico(SET_PUBLICO, 'pie').catch(() => {});   // (sin asientos ni bancadas: de pie, animando)
    else preparaPublico(SET_PUBLICO, false);   // (sentados: también los retratos del resto de la grada)
    const wait = !loadedMeshy('pelotari') || !loadedMeshy('pelotari_rojo');
    if (wait) G.ui.toast?.(isEU() ? 'Pilotariak prestatzen…' : 'Preparando a los pelotaris…', 'pelota', 1800);
    // (la jugadora, con su cuerpo de chica de pelotari y su pelo: chicas.js)
    // (con un pelotari del juego elegido para el campeonato, su figura: chico o chica y su pelo, por su nombre)
    const ella = !yo && avatarIsGirl(profile().avatar);
    enCancha = new Set();   // (los aspectos de este partido: ninguno repetido)
    if (yo && hasMeshy(youModel)) try { pel = await rigPelotari(youModel, yo.name, undefined, undefined, null, true); } catch (e) { console.warn('pelotari elegido', e); apunta('pelotari elegido', e); }
    // (el tuyo: el aspecto que has elegido en Ajustes, de los 10; sin elegir, el primero de tu género)
    else if (hasMeshy(youModel)) try { pel = await rigPelotari(youModel, '', ella, null, aspectoTuyo(ella), true); } catch (e) { console.warn('pelotari', e); apunta('pelotari', e); }
    // (el cuerpo de siempre se aparta del todo mientras dura el partido: así nada lo vuelve a mostrar)
    if (pel) { hidden.push(...P.obj.children); for (const c of hidden) P.obj.remove(c); P.obj.add(pel.char.root); rig = pel; }
    // (tu pelotari también trota desde 1,85 m/s; si es tu figura de siempre, al acabar vuelve a su paso del pueblo)
    runAt0 = rig.char?.opt?.runAt ?? null; corre(rig);
    // y el rival, con el color que le toca (azules contra colorados, como en los partidos de verdad)
    if (hasMeshy(rivModel)) try { red = await rigPelotari(rivModel, rivName, dos?.aspecto ? !!PLANTILLA.find(p => p.id === dos.aspecto)?.girl : undefined, undefined, null, false, dos); } catch (e) { console.warn('pelotari rival', e); apunta('pelotari rival', e); }
    // (si mientras se preparaban los pelotaris el pueblo se ha rehecho —en el iPhone, al quedarse sin memoria gráfica—,
    // este partido ya no se juega: antes salían sus controles sobre el pueblo nuevo, en la llegada)
    if (G.disposed) { pel?.dispose(); red?.dispose(); G.pelotaLoading = false; res({ win: false, you: 0, cpu: 0, best: 0, quit: true }); return; }
    if (red) { hiddenR.push(...rival.obj.children); for (const c of hiddenR) rival.obj.remove(c); rival.obj.add(red.char.root); red.setStance('Ready'); rival.controlado = true; rival.obj.visible = true; }   // (controlado: el pueblo no lo toca mientras dura el partido; actors/people.js, cullActor)
    // (Y A LA VISTA: el pueblo, desde lejos, lo había podido esconder —en el iPhone, con menos distancia de vista, al estar al fondo del
    // frontón— y, ya controlado, nadie lo volvía a enseñar: el autor, 16 dic 2026, con su captura de la salida en fila: «No aparece el rival»)
    // (sin el nombre en la espalda de la camiseta: el autor, 2 dic 2026, «No quiero nombres a la espalda»; pelota/dorsal.js
    // sigue ahí por si vuelve)
    // el partido anima al jugador y coloca a los dos: el rig del jugador pasa a nuestras manos
    P.rig = { update() { }, doAct() { }, doCheer() { }, doWave() { }, setExpr() { } };
    P.frozen = true; G.mode = 'pelota'; G.ui.hudVisible?.(false); G.ui.setPrompt?.(null);
    // en calidad baja (los móviles), el partido más ligero: el iPhone perdía la imagen a los pocos segundos de empezar
    // (Lesaka, Irurtzun) con 1,2 millones de triángulos a la vez: el pueblo, el bosque lejano y el público. Sin la silueta
    // del bosque lejano y con menos público de figura entera; y si en este aparato ya se perdió la imagen en un partido,
    // además sin nada a más de 60 m del frontón, con menos público y menos resolución (util/diag.js: pelotaLigera)
    const ligero = QUALITY === 'low', muyLigero = ligero && pelotaLigera();
    if (G.rt) G.rt.partidoLigero = muyLigero;
    if (ligero) try { G.rt?.nature?.partido(true, muyLigero ? fronton.toWorld(0, COURT.L / 2) : null, 60); } catch (e) { console.warn('frontón ligero', e); apunta('frontón ligero', e); }
    // (y en el partido del pueblo, mientras dura, sin vecinos, animales, bosque ni flores: para jugar a pelota no hacen
    // falta. En Campeonatos ya no estaban desde el principio: townDeportes.soloFronton)
    temporal = !G.soloCancha; natu = G.rt?.nature; vd0 = G.rt?.fauna?.visDist; flo0 = !!natu?.flowers?.mesh?.visible;
    if (temporal) { G.soloCancha = { keep: rival }; if (natu) { natu.group.visible = false; if (natu.flowers?.mesh) natu.flowers.mesh.visible = false; } if (G.rt?.fauna) G.rt.fauna.visDist = 0; }
    G.rt?.boost?.(true);   // partido: imagen más nítida (en el móvil, los pelotaris con su detalle)
    // para jugar a pelota no hace falta el perro: se queda en casa y vuelve al acabar
    G.perro?.away?.();
    bf = G.fauna?.bfMesh; bfWas = bf?.visible; if (bf) bf.visible = false;   // sin mariposas sobre la cancha
    rig.setStance?.('Ready');                     // en la cancha, postura de pelotari
    G.pelotaRig = rig;
    sombrasPies(true);   // (en el móvil, una sombra pequeña bajo cada pie de pelotaris y jueces: sin ella parecían flotar; glbChar.js)
    rival.frozen = true; rival.talking = 0;
    const flags = { you: {}, rival: {} };
    // (de noche: los focos encendidos y los montes de lejos —que no llevan niebla— a oscuras)
    const anochece = () => {
      const S = G.sky, k = S.nocheK || 0;
      if (Math.abs(k - nocheDada) < 0.015) return; nocheDada = k; enciendeVentanas(fronton.court.group, k * 1.1);   // (los focos los enciende engine/runtime.js)
      if (!lejosN && k > 0) { lejosN = []; G.scene.traverse(o => { if (o.name === 'monte' && o.material?.isMeshBasicMaterial) lejosN.push([o.material, o.material.color.clone()]); }); }
      for (const [m, c] of lejosN || []) m.color.copy(c).multiplyScalar(1 - 0.9 * k);
    };
    // (el público es uno solo, el de la grada en 3D: antes llegaban además vecinos de otro estilo y se mezclaban dos diseños)
    if (G.beacon) G.beacon.off = true;   // sin el haz de luz del objetivo sobre el frontón
    relojAntes = luzCancha(G, fronton);
    // y el público sentado en los bancos de la grada (una sola llamada de dibujo; se va al acabar)
    // (los más cercanos a la cámara, en 3D; con pañuelos que se agitan en cada tanto)
    // todo el público en 3D con su textura (sin láminas planas a lo lejos): cuántos, según la calidad, repartidos por la grada
    // (en el Labrit, donde se juegan las finales, todas las butacas ocupadas: los lejanos van con la figura de lejos, ver
    // crowd3d.js; en el frontón cubierto, casi lleno; en el del pueblo, los que caben según la calidad)
    // (la grada con ambiente: en el del pueblo, 100, 150 y 220; en el cubierto, algo más; en el Labrit y en la calle, 150
    // en el móvil, 280 en calidad media y llenos en alta. Con el móvil más justo, 70. Solo los más cercanos a la cámara
    // llevan la figura entera; los demás, la de lejos, que cuesta poco: crowd3d. Antes eran 40 en el móvil, y 30 en el
    // más justo, y la grada se veía casi vacía)
    // (mucha gente en todos los partidos, como pide el autor: la grada del pueblo, llena siempre; el cubierto, 300 en el
    // móvil y lleno en los demás; el Labrit, 400 en el móvil, 900 en la media y lleno en la alta; la calle, 250, 400 o
    // llena. Antes eran 100 a 220 en el pueblo y el cubierto, y 150 en el Labrit del móvil: se veía medio vacía. Los de
    // lejos cuestan poco: unos 1.000 triángulos la figura de media distancia y 800 la del fondo, crowd3d.js)
    // (y desde noviembre de 2026, todas las gradas llenas en todos los aparatos: el autor veía en el Labrit vacías las butacas
    // del principio, junto al frontis, y los dos anfiteatros. Los que no están cerca de la cámara van con su retrato, dos
    // triángulos cada uno (crowd3d.js), así que 2.800 cuestan menos que antes 400 con la figura de lejos. En el aparato
    // que ya perdió la imagen, 900)
    try { const C = fronton.court, all = C?.standSpots || [];
      let z0 = Infinity, z1 = -Infinity, y0 = Infinity; for (const q of all) { z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); y0 = Math.min(y0, q[1]); }
      // (el centro del juego, como mucho a 10 m del frontis: la cámara del partido, detrás de la cancha, ve la grada desde
      // el frontis hasta unos 19 m; medido el 19 de noviembre de 2026 en el Labrit y en Atarrabia)
      const zc = Math.min(z0 + (z1 - z0) * 0.45, z0 + 10);
      // CUÁNTA GENTE (19 de noviembre de 2026, noche; el autor: «repártelos un poco a lo largo de todo el frontón para que en
      // las fases vaya aumentando el número de espectadores conforme se va acercando la final. Son muy pocos espectadores,
      // hay que añadir más sin comprometer la fluidez del juego… y luego en la final tiene que haber un lleno completo»).
      // La fase del campeonato (camp.fase: 0 en la primera ronda, 1 en la final; en un partido suelto, algo menos de la
      // mitad) dice qué parte de la grada se llena: un cuarto en la primera ronda, cada vez más, y en la final, todos los
      // asientos. Repartidos por toda la grada, de punta a punta, más en las filas de abajo. Con poca gente, al tresbolillo
      // (un asiento sí y otro no; el autor, el 18 de noviembre: «más espacio entre los espectadores»)
      const fase = final ? 1 : camp?.fase != null ? Math.min(1, Math.max(0, camp.fase)) : 0.4;
      // (en los míticos, las réplicas de los de verdad, siempre llenos: el autor, 28 nov 2026, «quiero que en estos frontones
      // siempre haya mucha gente»)
      // (en Herri Pilota, casi lleno siempre: el autor, 13 dic 2026, «quiero que haya muchísimo más público, que no haya tantos
      // espacios»; nueve de cada diez asientos en la primera ronda y todos en la final)
      const parte = final || fase >= 1 || C.mitico ? 1 : PILOTA_APP ? 0.9 + 0.1 * fase : 0.5 + 0.5 * fase, N = Math.min(Math.round(all.length * parte), muyLigero ? 900 : Infinity);   // (en el aparato que ya perdió la imagen, como mucho 900; antes 600 y la grada salía medio vacía)
      let base = all;
      if (N <= all.length / 2) {
        const filas = new Map(); for (const q of all) { const k = Math.round(q[1] * 10); if (!filas.has(k)) filas.set(k, []); filas.get(k).push(q); }
        let nf = 0; base = []; for (const k of [...filas.keys()].sort((a, b) => a - b)) { filas.get(k).sort((a, b) => (a[2] - b[2]) || (a[0] - b[0])).forEach((q, i) => { if ((i + nf) % 2 === 0) base.push(q); }); nf++; }
      }
      let sp = base.length <= N ? base.slice() : base.map(q => [q, (q[1] - y0) * 0.6 + Math.random() * 4]).sort((a, b) => a[1] - b[1]).slice(0, N).map(r => r[0]);
      // (y no tan ordenado —el autor: «que no sea tan ordenado todo, porque no se asemeja a la realidad»—: cada uno, algo corrido a un
      // lado o a otro de su asiento, unos más adelante y otros más atrás, y mirando cada uno un poco a su aire; sin pasar al de al
      // lado, que van a medio metro)
      if (PILOTA_APP) sp = sp.map(([x, y, z, ry]) => { const l = (Math.random() - 0.5) * 0.12, f = (Math.random() - 0.5) * 0.06; return [x + Math.cos(ry) * l + Math.sin(ry) * f, y, z - Math.sin(ry) * l + Math.cos(ry) * f, ry + (Math.random() - 0.5) * 0.35]; });
      // DOS PÚBLICOS EN UNO: los de las mejores filas, junto a donde mira la cámara (las de abajo y el centro de la cancha),
      // con su esqueleto y sus movimientos (crowdAnim: se levantan, celebran y aplauden; los kc más cercanos a la cámara,
      // con la figura entera, y los demás con la de lejos); el resto de la grada, con su retrato (crowd3d: dos triángulos
      // cada uno, el retrato de la misma figura desde el ángulo en que se ve, y se levantan en cada tanto). Así cabe un
      // frontón lleno sin perder la fluidez: los animados, como antes, en el móvil 16 enteros (8 en el más justo), y los
      // retratos casi no cuestan
      // (cuántos con su esqueleto y sus movimientos: en el móvil 64, antes 28. Con 28, en la vista de dron sobre la grada casi
      // todos eran retratos quietos; el autor, 20 de noviembre de 2026: «se ve claramente que los espectadores no tienen
      // movimiento». Los que pasan de kc van con la figura de lejos, unos 1.000 triángulos cada uno, y se dibujan todos los
      // de una figura de una vez: 36 más son unos 36.000 triángulos)
      // (MÁS GENTE DE VERDAD —14 dic 2026, noche; el autor: «el público… parecen en 2D»—: los que van en 3D con su esqueleto, casi el doble;
      // los demás, al fondo, con su retrato. En el móvil, de 64 a 110: en Lesaka, casi toda la grada; con la figura ligera, unos 1.000 triángulos cada uno)
      // (CALIDAD ABSOLUTA —16 dic 2026, el autor: «Calidad absoluta. Se ven fatal»—: con la figura entera, con su cara y su textura, tres
      // veces más: 48 en el móvil —24 en el que ya perdió la imagen— y 120 en el ordenador. Comparten la malla: no gastan memoria,
      // solo triángulos)
      // (Y LOS DEMÁS, TAMBIÉN EN 3D —16 dic 2026, el autor: «Los espectadores deben verse perfecto de calidad»—: la figura de lejos ya es la
      // entera simplificada de verdad —crowdAnim.js, lejosFino: misma cara, mismas manos—, así que van en 3D con su esqueleto el doble o más:
      // 300 en el móvil —160 en el que ya perdió la imagen—, 400 en calidad media y 600 en alta; los retratos, solo al fondo)
      // (y más ligero —16 dic 2026, el autor: «ahora va muy lento»—: con la figura entera, los más cercanos —16 en el móvil, como antes, y 60
      // en alta—; con la media de 3.500 triángulos, los siguientes —km—; con la lejana, unos 2.300, los demás; y al fondo, los retratos, que de
      // lejos se ven igual y casi no cuestan. En el móvil, el público vuelve a unos 600.000 triángulos; con lo de la mañana pasaba de 1,4 millones)
      const kc = muyLigero ? 8 : ligero ? 16 : QUALITY === 'mid' ? 36 : 60, km = Math.round(kc * 2.5), NA = Math.min(sp.length, muyLigero ? 100 : ligero ? 180 : QUALITY === 'mid' ? 300 : 500), dePie = !C.seated && !!C.dePie;
      const orden = sp.map(q => [q, Math.abs(q[2] - zc) * 0.6 + (q[1] - y0) * 1.2 + Math.random() * 3]).sort((a, b) => a[1] - b[1]).map(r => r[0]);
      const spA = orden.slice(0, NA), spF = dePie ? [] : orden.slice(NA);   // (de pie, todos con su cuerpo y sus movimientos: los que caben)
      // (en coordenadas del mundo: el público 3D elige a los que tiene cerca de la cámara)
      C.group.updateMatrixWorld(true); const yaw = new THREE.Euler().setFromQuaternion(C.group.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
      const aMundo = (l) => l.map(([x, y, z, ry]) => { const v = C.group.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z, ry + yaw]; });
      const wsp = aMundo(spA), wspF = aMundo(spF);
      if (wsp.length) seatedZ = wsp.reduce((a, q) => a + q[2], 0) / wsp.length;
      // (sentados en sus asientos, en todos los frontones: el sitio es el asiento y la figura, algo adelantada y más baja;
      // en cada tanto se levantan los de la camiseta del que lo gana, cada uno a su tiempo, y se vuelven a sentar: la
      // afición, chicos y chicas de colorado y de azul, crowd3d.js. Antes celebraban sin levantarse, con los brazos en
      // alto, y eran vecinos de fiesta, de pastor y de calle. Cuánto se adelanta lo dice la grada: la cadera sobre el
      // asiento, 8 cm, en las butacas y en los bancos, todos a 28 cm de donde apoyan los pies (court.js). Nadie atraviesa
      // ni el escalón ni lo que tiene delante)
      // (el sitio de cada uno es el asiento; la figura va con los pies en su escalón, 2 cm por encima, y crowdAnim la sienta
      // con el culo justo encima del asiento, que la grada dice a qué altura está: C.asiento, del escalón a la cara de arriba)
      const sit = !!C.seated, ad = C.sitAdelante ?? 0.3, alto = C.asiento ?? 0.42, alAsiento = (l) => sit ? l.map(([x, y, z, ry]) => [x + Math.sin(ry) * ad, y - alto + 0.02, z + Math.cos(ry) * ad, ry]) : l, wsp2 = alAsiento(wsp), wspF2 = alAsiento(wspF);
      // (con la cara entera, con su textura, los más cercanos: en el móvil 14, y 4 en el más justo; antes 6 y 1, y desde la
      // segunda fila ya salían con la figura de lejos, sin ojos ni boca. Cada uno son unos 9.000 triángulos, 15.000 las
      // chicas con su coleta; la figura de lejos, unos 1.000)
      C.ocupados = sp;   // (dónde hay gente sentada: el plano de dron de la grada, match.js)
      // (18 de noviembre de 2026, noche; el autor: «que se vean los movimientos exactos de cómo se levantan y cómo
      // celebran»: sentados, con su esqueleto y sus movimientos en la tarjeta gráfica, crowdAnim.js: cada uno se levanta
      // con los pies en el suelo, celebra a su manera y se vuelve a sentar. Con la figura entera, los más cercanos a la
      // cámara: 60, 36 en calidad media, 16 en el móvil y 8 en el más justo; los demás, con la de lejos, que conserva
      // la cara y se mueve igual)
      // (la galería del trinquete: bajo el tejadillo, de pie no se cabe; quien se levantaba a celebrar lo atravesaba con la cabeza y con el puño. 29 dic 2026)
      // (solo ella: la de la izquierda, a ras de cancha; en los balcones de arriba y en la grada de detrás del cristal no hay techo encima)
      const _tb = new THREE.Vector3(), techoBajo = C.tipo === 'trinquete' ? (s) => { const q = C.group.worldToLocal(_tb.set(s[0], s[1], s[2])); return q.x < -COURT.W / 2 && q.y < 1; } : null;
      if (wsp.length && G.scene) { seated = sit ? crowdAnim(wsp2, SET_PUBLICO, ALTO_PUBLICO, { kc, km, asiento: C.asiento != null ? C.asiento - 0.02 : null, vecinos: wspF2, bajo: techoBajo }) : dePie ? crowdAnim(wsp2, SET_PUBLICO, ALTO_PUBLICO, { kc, km, pie: true }) : crowd3d(wsp2, SET_PUBLICO, ALTO_PUBLICO, { sit, all3d: true, figuras: true, kc }); G.scene.add(seated); window.__grada = seated;
        // (y el resto de la grada, con su retrato: en el mismo grupo, con el mismo reloj y las mismas celebraciones)
        if (wspF2.length) { const resto = crowd3d(wspF2, SET_PUBLICO, ALTO_PUBLICO, { sit, all3d: true, kc: 1, sentados: sit, cuadrillas: true, posturas: sit ? () => posturasRetrato(SET_PUBLICO, C.asiento != null ? (C.asiento - 0.02) / (ALTO_PUBLICO / 1.5) : null) : null }); seated.add(resto);
          const t0 = seated.tick, c0 = seated.cheer, d0 = seated.dispose, l0 = seated.listo;
          seated.tick = (t, ex, f, cam) => { t0(t, ex, f, cam); resto.tick(t, ex, f, cam); };
          seated.cheer = (on, lado, len, todos) => { c0(on, lado, len, todos); resto.cheer(on, lado, len); };
          seated.dispose = () => { d0(); resto.dispose(); }; seated.listo = Promise.all([l0, resto.listo]); } }
      // (en el móvil, el público sale cuando sus texturas ya están en la tarjeta, subidas poco a poco: si no, se subían
      // todas de golpe en la entrada a la cancha y el iPhone perdía la imagen; rt.subePoco)
      if (seated && ligero && G.rt?.subePoco) { const pub = seated; pub.userData.espera = true; pub.listo?.then(() => { const s = G.rt.subePoco(pub, true); const mira = () => { if (s.listo()) pub.userData.espera = false; else setTimeout(mira, 120); }; mira(); }).catch(() => { pub.userData.espera = false; }); }
      // los operadores de las cámaras de la tele (en el Labrit), de pie detrás de ellas: con el público, en el mismo grupo
      if (seated && C.tvCrew?.length) {
        // (en Herri Pilota, gente del público nuevo, un hombre o una mujer de unos cincuenta —crowdSprites.js, aficionPilota, 4 y 5—: con el
        // conjunto de antes salían el futbolista del polo colorado, el pastor y el sanferminero. El autor, 14 dic 2026: «Se te han colado
        // antiguos personajes»)
        const crew = crowd3d(C.tvCrew.map(([x, y, z, ry]) => { const v = C.group.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z, ry + yaw]; }), PILOTA_APP ? SET_PUBLICO : 'pelota', PILOTA_APP ? ALTO_PUBLICO : 1.36, { all3d: true, quietos: true, solo: PILOTA_APP ? [4, 5] : null });
        seated.add(crew); const tick0 = seated.tick, dispose0 = seated.dispose;
        seated.tick = (t, ex, f, cam) => { tick0(t, ex, f, cam); crew.tick(t, 0, f, cam); }; seated.dispose = () => { dispose0(); crew.dispose(); };
      } } catch (e) { console.warn('público del frontón', e); apunta('público del frontón', e); }
    const once = (who, key, on, fn) => { if (on && !flags[who][key]) { flags[who][key] = true; fn(); } else if (!on) flags[who][key] = false; };
    // (entre tanto y tanto, parado y sin nada que hacer, de vez en cuando un gesto de pelotari: se sopla la mano o suelta
    // el brazo. Cada uno a su aire, cada 4 a 9 segundos)
    // (15 dic 2026: menos a menudo, cada 8 a 16 s —el autor: «Prefiero que haya simplemente sencillos balanceos… un juego fluido, sencillo y
    // claro»—; entre medias, quieto con su respiración)
    const ticEn = { you: 6 + Math.random() * 6, rival: 8 + Math.random() * 6 };
    // (UN GESTO CADA VEZ Y CADA UNO CON SU SENTIDO —20 dic 2026; el autor: «que nunca se mezclen los movimientos de tocarse los tacos con el botar
    // la pelota»—: con la pelota en lo suyo —llevarla, botarla, esperar el pase o pasarla: st.conPelota, match.js— ningún gesto de entre tantos,
    // ni dando la mano ni bailando; y si ya estaba en uno cuando le llega la pelota, lo deja en ese momento. Antes salía cada 8 a 16 s sin
    // mirar si tenía la pelota en la mano, y se apretaba los tacos con la pelota de por medio o mientras la botaba)
    const TIC = /^(Sopla|Seca|Tacos|Suelta)/;
    const tic = (who, st, dt, r) => { const ocupado = !globalThis.__ticViejo && (st.conPelota || st.lleva || st.bota || st.apreton || st.baila);   // (__ticViejo: como antes del 20 dic, para que tools/prueba-fijos.mjs demuestre que lo caza)
      if (ocupado && TIC.test(r?.char?.oneShot?.name || '')) r.char._endOneShot();
      if (ocupado || !st.entre || st.won || st.lost || st.saluda || st.swing >= 0 || (st.speed || 0) > 0.3 || (st.wind || 0) > 0.05) { ticEn[who] = Math.max(ticEn[who], 1.5); return; }
      if ((ticEn[who] -= dt) <= 0) { ticEn[who] = 8 + Math.random() * 8; r?.doAct?.('tic'); } };
    // (los brazos libres: entre tanto y tanto, sin pegar, armar, llevar ni botar la pelota, celebrar, saludar ni dar la mano; separaPelotari)
    const brazosLibres = (st) => !!(st.entre && !(st.swing >= 0) && !(st.wind > 0.05) && !st.won && !st.baila && !st.saluda && !st.apreton && !st.lleva && !st.bota && !st.lost);
    const stYou = { v: null }, stRival = { v: null };
    armSwing(rig.char, () => stYou.v, { windOnly: !!pel }); armSwing(red ? red.char : rival.glb, () => stRival.v, { windOnly: !!red });
    const animYou = (obj, st, dt) => {
      stYou.v = st;
      P.pos.copy(obj.position); P.heading = obj.rotation.y;
      if (rig.char) { rig.char.back = st.back; rig.char.lado = st.lado; rig.char.esprint = !!st.esprint; rig.char.paseo = !!st.paseo; } rig.update(dt, st.speed, true, st.giro || 0); if (PILOTA_APP) { separaPelotari(rig.char, brazosLibres(st), dt); aplausoLimpio(rig.char, dt); tacosLimpio(rig.char, dt); }   /* (st.giro: al girarse, la cabeza va por delante; glbChar.js) */
      once('you', 'swing', st.swing >= 0, () => rig.doAct?.('hit', 0.5, st.golpe));
      once('you', 'estirada', st.estirada, () => rig.doAct?.('estirada', 0, st.estiradaN));   // (se tira a por la pelota: game.js, estiradaPara)
      once('you', 'won', st.won, () => rig.doCheer?.(st.brazos));
      once('you', 'lost', st.lost, () => rig.doAct?.('sad'));   // (el tanto perdido: las manos a la cabeza)
      once('you', 'saluda', st.saluda, () => rig.doWave?.());   // (al salir a la cancha, saluda a la grada)
      tic('you', st, dt, rig);
    };
    const animRival = (obj, st, dt = 1 / 60) => {
      stRival.v = st;
      rival.pos.copy(obj.position); rival.heading = obj.rotation.y; rival.speed = st.speed;
      if (red) { red.char.back = st.back; red.char.lado = st.lado; red.char.esprint = !!st.esprint; red.char.paseo = !!st.paseo; red.update(dt, st.speed, true, st.giro || 0); if (PILOTA_APP) { separaPelotari(red.char, brazosLibres(st), dt); aplausoLimpio(red.char, dt); tacosLimpio(red.char, dt); } }
      once('rival', 'swing', st.swing >= 0, () => red ? red.doAct('hit', 0.5, st.golpe) : rival.anim?.doAct?.('throw', 0.35));
      once('rival', 'estirada', st.estirada, () => red?.doAct('estirada', 0, st.estiradaN));
      once('rival', 'won', st.won, () => red?.doCheer(st.brazos));
      once('rival', 'lost', st.lost, () => red?.doAct('sad'));
      once('rival', 'saluda', st.saluda, () => red ? red.doWave() : rival.anim?.doWave?.());
      tic('rival', st, dt, red);
      if (st.won) rival.cheer = 0.6;
    };
    const youName = tuNombre;
    // por parejas: tu compañero (vestido como tú) y el del rival (de colorado). Se preparan solo si eliges jugar por
    // parejas, la primera vez, y se van al acabar
    const makeMates = async () => {
      if (mates) return mates;
      const caras = new Set([caraDe(yo?.name || youName, true), caraDe(rivName)]), free = MATE_NAMES.filter(n => n !== youName && n !== rivName && !caras.has(caraDe(n))),   // (cuatro pelotaris, cuatro caras)
        n1 = pairs?.partner?.name || free.splice(Math.floor(Math.random() * free.length), 1)[0], n2 = pairs?.rivalMate?.name || free.filter(n => n !== n1)[Math.floor(Math.random() * (free.length - 1))];
      const mk = async (model, name, lv, stats = null) => {
        let r = null;
        if (hasMeshy(model)) try { r = await rigPelotari(model, name); } catch (e) { console.warn('pareja', e); apunta('pareja', e); }
        const obj = new THREE.Group(); obj.visible = false; G.scene.add(obj);
        if (r) { obj.add(r.char.root); r.setStance?.('Ready'); }
        else { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.1, 4, 8), new THREE.MeshStandardMaterial({ color: model === 'pelotari_rojo' ? '#c0392b' : '#f2f2f2' })); m.position.y = 0.8; obj.add(m); }
        const st = { v: null }, fl = {}; if (r) armSwing(r.char, () => st.v, { windOnly: true });
        const flag = (k, on, fn) => { if (on && !fl[k]) { fl[k] = true; fn(); } else if (!on) fl[k] = false; };
        return { obj, name, rig: r, stats: stats || pelotariStats(name, lv),
          animate: (o, s2, dt = 1 / 60) => { st.v = s2; if (r) { r.char.back = s2.back; r.char.lado = s2.lado; r.char.esprint = !!s2.esprint; r.update(dt, s2.speed, true, 0); flag('swing', s2.swing >= 0, () => r.doAct('hit', 0.5, s2.golpe)); flag('won', s2.won, () => r.doCheer(s2.brazos)); flag('lost', s2.lost, () => r.doAct('sad')); flag('saluda', s2.saluda, () => r.doWave()); } },
          dispose() { obj.parent?.remove(obj); if (r) { r.char.post = null; r.dispose(); } else obj.traverse(c => { c.geometry?.dispose(); c.material?.dispose?.(); }); } };
      };
      const m = { youMate: await mk(youModel, n1, 2, pairs?.partner?.stats), rivalMate: await mk(rivModel, n2, levelTier(level), pairs?.rivalMate?.stats) };
      if (ended || G.disposed) { for (const x of Object.values(m)) x.dispose(); throw new Error('partido acabado'); }
      return (mates = m);
    };
    // (la presentación espera a que el público esté sentado —sus figuras, sus retratos y, en el móvil, sus texturas ya en la
    // tarjeta—: si no, la cámara de la presentación recorría unos segundos la grada vacía. Como mucho 6 s)
    if (seated) {
      if (typeof window !== 'undefined') window.__grada = seated;   // (para las pruebas: tools/prueba-fijos.mjs, F8)
      let hecho = false; seated.listo?.then(() => { hecho = true; }, () => { hecho = true; }); if (!seated.listo) hecho = true;
      const t0 = performance.now();
      while (!(hecho && !seated.userData.espera) && performance.now() - t0 < 6000 && !ended && !G.disposed) await new Promise(r => setTimeout(r, 100));
      if (G.disposed) { fail(new Error('el pueblo se ha rehecho mientras se sentaba el público')); return; }
    }
    // (si mientras tanto el vigilante del pueblo ha dado el partido por perdido —townGame.js, pelotaStuck—, se cierra limpio:
    // antes seguía preparándose detrás, con los mandos del paseo encima, y se quedaba parado en el sorteo del saque)
    if (G.mode !== 'pelota') { fail(new Error('el vigilante devolvió el juego al pueblo mientras se preparaba el partido')); return; }
    marca(youName, rivName, 0, 0);
    // los jueces, en la contracancha (a la altura del 4 y del 7): levantan la mano en cada falta
    try { await juecesListos(); } catch (e) { console.warn('jueces', e); }
    if (G.disposed) { fail(new Error('el pueblo se ha rehecho mientras llegaban los jueces')); return; }
    try { jueces = G.pelotaJueces = makeJueces(G, fronton.court); for (const j of jueces) if (j.glb) j.glb.fadeK = 2.2; } catch (e) { console.warn('jueces', e); apunta('jueces', e); }   // (fadeK: sus cambios de gesto, sin brusquedad)
    const rStats = dos?.red ? { ...IGUALES } : rivalStats || pelotariStats(rivName, levelTier(level)); rStatsKeep = rStats;
    // (EL REY DE LA PISTA: contigo, el rival del frontón y tres más de la plantilla, sin repetir nombre; los que esperan en la fila
    // no están en la cancha: entra cada uno cuando le toca, 'reyCambia')
    const reyRivales = !rey || mode !== 'match' ? null : (() => {
      const fuera = new Set([String(tuNombre || '').trim().toLowerCase(), rivName.trim().toLowerCase()]), otros = RIVALES.filter(n => !fuera.has(String(n).trim().toLowerCase()));
      for (let i = otros.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [otros[i], otros[k]] = [otros[k], otros[i]]; }
      return [{ nombre: rivName, stats: rStats, girl: pelotariGirl(rivName) }, ...otros.slice(0, 3).map(n => ({ nombre: n, stats: pelotariStats(n, levelTier(level)), girl: pelotariGirl(n) }))];
    })();
    // (tus manos, como las dejaste, y tu forma: game/temporada.js. Solo cuando juegas tú —no con otro pelotari— contra la máquina; en invierno y al aire libre, con frío, se cargan más)
    const tempo = PILOTA_APP && mode === 'match' && !dos && !yo && !reyRivales ? temporada() : null, manos = tempo ? new Manos({ dcha: tempo.dcha, izq: tempo.izq, taco: tempo.taco, tantos: target || 22, frio: tempo.tramo.id === 'parejas' && !frontonCond(G, fronton).covered }) : null;
    // (¿HA LLOVIDO? Solo en algunos frontones descubiertos —donde el agua se queda, encharca—; más veces y con más charcos en las primeras fases —los torneos de plaza y de pueblo, y los niveles de abajo—, y nunca en tu primer partido, ni
    // entrenando, ni contra un amigo, que juegan a cubierto. El mismo partido, abierto otra vez, tiene los mismos)
    const charcos = !PILOTA_APP || mode !== 'match' || reto || dos?.red ? null : (() => { const c = frontonCond(G, fronton), n0 = tuPelotari().partidos; if (c.covered || c.wet || c.tipo === 'trinquete' || !n0 && !globalThis.__charcos) return null;
      const primeras = camp ? !!camp.primeras : ['iniciacion', 'facil'].includes(level), semilla = semillaDe(n0, fronton.realId || G.def?.id || '', rivName, camp?.ronda || ''), seco = !encharca(fronton.court.look, fronton.court.obra?.suelo ?? null), n = seco ? 0 : globalThis.__charcos ?? charcosHoy({ semilla, primeras, tierra: fronton.def?.family || G.def?.family, firme: fronton.court.firme || 0 });
      return n ? charcosEn({ semilla, n }) : null; })();
    if (charcos && G.sky && fronton.aire) G.sky.ponAire(fronton.aire, 0.8);   // (si ha llovido, el cielo aún va cargado)
    try { match = G.pelotaMatch = new PelotaMatch({
      THREE, court: fronton.court, camera: G.camera, lang: isEU() ? 'eu' : 'es', mode, target, tBase, level, fixedLevel, rivalStats: rStats, dos: !!dos, online: dos?.red || null,   // (dos: el uno contra uno; al rival lo lleva otra persona, con el segundo mando)
      tacosSentado: PILOTA_APP ? tacosSentado : null,
      you: { obj: P.obj, sombra: P.blob, name: tuNombre, town: yo?.town || '', animate: animYou, rig, girl: yo ? pelotariGirl(yo.name) : ella },   // (rig: su esqueleto, para el dorsal y la elección de material; pelota/dorsal.js, cestano3d.js)   // (sombra: la redonda de los móviles, que en primera persona se esconde)
      rival: { obj: rival.obj, name: rivName, animate: animRival, rig: red, girl: pelotariGirl(rivName) },
      onEnd: (r) => done(r), onExit: (r) => done(r),
      // (el resultado, apuntado en cuanto se acaba el partido, antes de la ceremonia, las repeticiones y el panel: si el móvil se queda sin
      // memoria o se cierra ahí, el partido ya cuenta; townDeportes.js. El autor, 16 dic 2026: «cuando acabo de jugar un partido se reinicia…
      // no me va… a seguir el torneo»)
      alAcabar: alAcabar ? (x) => { try { alAcabar({ ...x, color: colors.you }); } catch (e) { console.warn('frontón', e); apunta('frontón', e); } } : null,
      // (el sonido del juego, ya desbloqueado con el primer toque: en el iPhone, uno nuevo creado sin tocar la pantalla
      // empezaba callado y no se oían la chapa del sorteo ni los aplausos de la presentación hasta tocar)
      audio: G.sound?.ctx || null,
      colors, seasons, cuatro,   // (quién viste de cada color y sus temporadas; el Cuatro y Medio)
      camara,   // (la pelota en casa: tu pelotari hace lo que haces delante de la cámara; pelota/camaraCuerpo.js)
      fly: intro,   // (la llegada: el vuelo de la cámara hasta la cancha, con los pelotaris y el público ya en su sitio)
      rey: reyRivales ? { rivales: reyRivales } : null,   // (el rey de la pista: la fila de rivales; pelota/reyPista.js)
      mates: mode === 'match' && (!fixedLevel || pairs) && !reyRivales ? makeMates : null, forcePairs: !!pairs,   // (en el torneo individual, mano a mano; en el de parejas, por parejas)
      back: reto ? 'retos' : dos ? 'menu' : fixedLevel ? 'torneo' : G.sportMode ? 'menu' : 'pueblo',   // (a dónde lleva el botón del final)
      reto, retoMejor,   // (los retos del frontón: peloteo, diana o dejadas, y tu mejor marca en él; rules.js RETOS)
      // (real: un frontón de verdad del menú «Frontones» o un mítico: sin frase grabada con su nombre, el comentarista no
      // nombra el frontón; match.js, vocesC. Antes salía la del pueblo cargado: en el Ogueta, «el cubierto de Iruña»)
      real: !!fronton.realId, realId: fronton.realId || null,
      town: (G.def?.name || '').split(' /')[0], youRecord: myRecord(),   // (para las fichas: el pueblo del frontón y lo que has ganado)
      comarca: G.def?.comarca || null,   // (la comarca del pueblo: lo que cuentan los comentaristas de su tierra en la salida; pelota/comenta.js, zona-*)
      // (tus cualidades, las que vas ganando; y cada partido acabado suma experiencia: lo enseña el panel del final)
      youStats: dos?.red ? { ...IGUALES } : yo?.stats || tusCualidades(), progreso: (e, st, modo, nivel) => { const g = sumaPartido(e, st, modo, e.reto ? null : { r: [rivName, pairs?.rivalMate?.name].filter(Boolean).map(n => splitName(n).name).join(isEU() ? ' eta ' : ' y '), f: fronton.realNombre || fronton.townName || (G.def?.name || '').split(' /')[0], ...(reyRivales ? { k: 'rey' } : {}) }, { cat: categoria(), campeonato: !!camp }); if (modo === 'match' && !e.reto) g.misiones = apuntaMisiones(e, st, { nivel: nivel || level, rey: !!reyRivales }); if (manos) manos.llega(juegaJornada(manos.dolor, manos.taco)); return g; }, manos, forma: tempo?.forma,   // (y las misiones de hoy y los logros: misionesPanel.js)
      cond: { ...frontonCond(G, fronton), charcos }, cielo: G.sky,   // (charcos: si ha llovido, dónde queda agua; pelota/charcos.js)   // (cómo es el frontón: a cubierto o al aire libre, de piedra, mojado o el Labrit)
      final,   // (la final de un campeonato: su entrada de «Gran final», pelota/granFinal.js)
      camp,   // (el campeonato y la ronda, { kind, ronda }: lo que comentan al empezar; pelota/comenta.js, camp-* y ronda-*)
      venue: fronton.realNombre || (fronton.court.labrit ? (isEU() ? 'Labrit frontoia · Iruña' : 'Frontón Labrit · Iruña') : fronton.court.hall ? (isEU() ? `${fronton.townName || (G.def?.name || '').split(' /')[0]} · frontoi estalia` : `Frontón cubierto de ${fronton.townName || (G.def?.name || '').split(' /')[0]}`) : null), vsImg: { fig: (name, side) => pelotariFig(name, side, '', true) }, comp,
      youBonus: yo?.bonus ?? youBonus, rivalBonus,   // (la presentación: qué se juega y la media de cada uno; la del pelotari elegido viene con él, torneo.js bonusElegido)
      caras: { you: avatarPortrait(profile().avatar), fig: (name, side) => pelotariFig(name, side, 'pfx-fig') },   // (las caras del panel: tu retrato y la figura de cada pelotari)
      onEvent: (e) => { if (e.type === 'entrada' && seated) { seated.cheer(true, e.lado || null, 3.2); cheerT = 3.2; }
        if (e.type === 'aplausoSaque' && seated) { seated.cheer(true, null, 2.4); cheerT = Math.max(cheerT, 2.6); }   // (el saque del tanto de partido: la grada aplaude hasta que se saca; match.js lo repite cada 1,8 s)   // (la grada, al salir los pelotaris)
        if (e.type === 'corea' && seated) { seated.cheer(true, e.lado || null, e.dur); cheerT = Math.max(cheerT, e.dur); }   // (la grada corea el nombre de su pelotari: los suyos se mueven mientras dura; hinchada.js)
        if (e.type === 'grada' && seated) { seated.cheer(true, e.lado || null, e.dur || 3, true); cheerT = (e.dur || 3) + 1.5; }   // (un buen tanto: casi todos en pie, y la cámara los enseña desde las de la retransmisión; match.js, dronGrada)
        // (otro partido seguido —«Otra partida» en el panel del final—: el marcador de la pared, de vuelta a 0-0; antes se quedaba con el
        // tanteo del partido anterior hasta el primer tanto del nuevo. Auditoría del 20 dic 2026)
        if (e.type === 'nuevo') { const [a, b] = match?.labels?.() || [youName, rivName]; marca(a, b, 0, 0); }
        // (EL REY DE LA PISTA: entra otro rival. Su figura —la suya, con su cara y su pelo, de colorado—, en el sitio del que sale, con
        // su manera de armar el brazo y ya compilada; la del que sale, fuera. Y el marcador de la pared, con su nombre. Si su figura no
        // llega, sigue la de antes con el nombre nuevo: el juego no se para. e.hecho(): ya está)
        if (e.type === 'reyCambia') { (async () => {
          let nuevo = null; try { if (hasMeshy(rivModel)) nuevo = await rigPelotari(rivModel, e.nombre); } catch (er) { console.warn('rey de la pista: figura', er); apunta('rey de la pista: figura', er); }
          try {
            if (nuevo && !ended && !G.disposed) {
              const viejo = red; if (viejo) { viejo.char.post = null; rival.obj.remove(viejo.char.root); if (viejo.id) reyIds.push(viejo.id); }
              rival.obj.add(nuevo.char.root); nuevo.setStance('Ready'); armSwing(nuevo.char, () => stRival.v, { windOnly: true });
              red = nuevo; if (match?.o?.rival) match.o.rival.rig = nuevo; flags.rival = {};
              try { G.rt?.warm?.(nuevo.char.root); } catch (er) { /* sin compilar antes */ } preparaPiel(nuevo.char.root); if (!globalThis.__pielTarde) nuevo.char.calienta?.();
              try { viejo?.dispose(); } catch (er) { console.warn('rey de la pista: suelta', er); }
            } else nuevo?.dispose();
            rivName = e.nombre;
          } catch (er) { console.warn('rey de la pista: cambio', er); apunta('rey de la pista: cambio', er); }
          e.hecho?.();
        })(); }
        if (e.type === 'reyMarca') { const [a, b] = match?.labels?.() || [youName, rivName]; marca(a, b, e.you || 0, e.rival || 0); }
        if (e.type === 'call' && e.score) { const [a, b] = match?.labels?.() || [youName, rivName]; marca(a, b, e.score.you, e.score.rival); } if (e.type === 'call' && seated) { cheerT = e.final ? 4.6 : 2.6; seated.cheer(true, colors[e.winner] || null, cheerT); }   // (el autor, 13 dic: «que aplaudan, que celebren tantos»: el aplauso de cada tanto, algo más largo)
        if (e.type === 'call') senalaJuez(jueces, e.call, match?.game?.ball?.p, colors[e.winner], fronton.court);
        if (e.type === 'pasaRepite') senalaJuez(jueces, e.call, match?.game?.ball?.p, null, fronton.court);   // (la primera pasa: el juez la marca y se repite el saque)
        if (e.type === 'call' && botis.length) try { reaccionaBotilleros(botis, e); } catch (er) { console.warn('botillero reacción', er); }
        // (el consejo del botillero en el descanso, en la ventana de conversación de los vecinos, con su retrato; mientras
        // se lee, el descanso espera, y al cerrarla vuelven al saque: match.js)
        if (e.type === 'botillero' && G.ui?.dialog) { document.querySelector('.bot-dice')?.remove(); e.abre(); const B = botilleroTuyo(), img = retratoBotillero(B), yo = botis.find(b => b.lado === 'you'), fin = () => { if (yo) yo.consejo = false; e.fin(); }; if (yo) yo.consejo = true;   // (mientras se lee, él habla: hablaBotillero)
          G.ui.dialog(e.lineas.map(({ tit, texto }) => ({ who: `${B.nombre} · ${isEU() ? e.quien : B.girl ? 'Tu botillera' : e.quien}`, img, icon: 'talk', tit, text: texto })).concat(e.tacos ? [{ who: B.nombre, img, icon: 'talk', tit: e.tacos.tit, text: e.tacos.texto, notr: true, choices: [e.tacos.si, e.tacos.no], onChoice: (j) => { e.tacos.pon(j === 0); } }] : [])).then(fin, fin);
          if (!globalThis.__charlaVieja) placaCharla(B); }   // (la ventana ya está puesta: se viste con la placa del botillero)
        if (e.type === 'botilleroFin' && document.querySelector('#dialog.bot')) G.ui?._dlgCleanup?.();   // (el descanso ha acabado por otro lado: su ventana, con él)
        if (e.type === 'botilleroDice') try { const vivo = () => { const g = match?.game; return !match?.active || !g || g.phase === 'rally' || g.phase === 'servePrep' || !!match.desc; };
          // (SIN PARAR EL JUEGO —22 dic 2026; el autor: «no quiero que hagas esa parada para hablar con el botillero. Solo habla con el botillero cuando
          // pedimos el descanso»—: antes se levantaba, iba hasta la raya y tu pelotari se desviaba a escucharle; ahora, su burbuja y nada más)
          burbujaBotillero(botilleroTuyo(), e.texto, vivo); } catch (er) { console.warn('botillero', er); } },
    }); } catch (e) { console.warn('frontón', e); apunta('frontón', e); done({ win: false, error: true }); return; }   // (si no se monta, de vuelta al pueblo)
    // (el juez del 4 le pasa la pelota al que va a sacar, como en la tele: dónde tiene la mano y su gesto de lanzarla por
    // debajo hacia él; match.js, pelotaDelJuez. 6 dic 2026)
    // (en Herri Pilota, no: el juez solo levanta la mano —13 dic 2026—; el que saca ya tiene la pelota, o se la pasa el rival en su rito)
    if (match && jueces[0] && !PILOTA_APP) { const j = jueces[0];
      match.juezMano = (v) => { const h = manoJuez(j); return h ? v.copy(h) : j.obj ? v.copy(j.obj.position).setY(j.obj.position.y + 0.95) : null; };
      match.juezLanza = (w) => { j.lanza = LANZA; j.lanzaA = w.clone(); }; }
    // (la salida del partido, match.js ceremonia: el juez del 4 —el de la chapa— y el del 7 van al centro con los pelotaris,
    // saludan a la grada, el del 4 enseña la chapa y la echa, y vuelven cada uno a su sitio. Los puntos, en la cancha)
    if (match && jueces[0] && jueces[1]) {
      const JC = [jueces[0], jueces[1]], gC = fronton.court.group, aW = (p, y = 0) => gC.localToWorld(new THREE.Vector3(p.x, y, p.z));
      match.juecesCere = (que, a) => {
        // (y si traen «desde» —la salida en fila, 10 dic 2026: «Salen todos en fila. Juez, pelotari, juez, pelotari»—, de ahí, ya de cara adonde
        // van, al paso de los pelotaris —v—: la vuelta, a su silla de siempre, casa0)
        // (espera: ya en su sitio de la fila, al fondo, quietos y de cara a su camino, hasta que salen —match.js, esperaFila—; su silla, la
        // de antes)
        if (que === 'espera') JC.forEach((j, i) => { const p = a[i]; if (!p) return; j.casa0 ||= { x: j.pos.x, z: j.pos.z };
          const to = aW(p), d0 = aW(p.desde); j.pos.x = d0.x; j.pos.z = d0.z; j.heading = Math.atan2(to.x - d0.x, to.z - d0.z); j.speed = 0;
          j.paseo = { to: d0, v: 0, mira: to, llega: true }; });
        if (que === 'va') JC.forEach((j, i) => { const p = a[i]; if (!p) return; j.casa0 ||= { x: j.pos.x, z: j.pos.z };
          const to = aW(p); if (p.desde) { const d0 = aW(p.desde); j.pos.x = d0.x; j.pos.z = d0.z; j.heading = Math.atan2(to.x - d0.x, to.z - d0.z); j.speed = 0; }
          j.paseo = { to, v: p.v, mira: aW({ x: p.x + Math.sin(p.yaw) * 4, z: p.z + Math.cos(p.yaw) * 4 }) }; });
        else if (que === 'listos') return JC.every(j => !j.paseo || j.paseo.llega);
        // (ya fuera de la cancha, camino de sus sillas: el partido puede empezar. 22 dic 2026: se esperaba a que se sentaran y la cancha se quedaba
        // vacía, con los pelotaris en su sitio, unos 4 s)
        else if (que === 'fuera') return JC.every(j => !j.paseo || j.paseo.llega || gC.worldToLocal(new THREE.Vector3(j.pos.x, 0, j.pos.z)).x > 5.4);
        // (en Herri Pilota, los jueces con el cuerpo de los pelotaris no saludan a la grada: su «saludo» es el puño del pelotari, y un juez no
        // celebra nada —13 dic 2026, revisión de qué movimientos tienen sentido—; saludan los pelotaris y el juez de la chapa la enseña)
        else if (que === 'saluda') JC.forEach((j, i) => { if (i && j.paseo && !PILOTA_APP) j.wave = 2.4; });   // (el de la chapa la tiene en la mano: la enseña)
        else if (que === 'llega') JC.forEach(j => { const P = j.paseo; if (P && !P.casa) { j.pos.x = P.to.x; j.pos.z = P.to.z; j.speed = 0; } });
        else if (que === 'mano') { const h = manoJuez(JC[0]); return h ? a.copy(h) : null; }
        else if (que === 'asiento') return asientoChapa(JC[0], a);
        else if (que === 'sostiene') { const J = JC[0]; if (!a && J.sostiene && (J.sosW || 0) > 0.7 && !globalThis.__juezAntes) J.echaT = 0; J.sostiene = a ? aW(a, a.y) : null; }
        else if (que === 'vuelve' || que === 'casa') JC.forEach(j => { if (!j.casa0) return; j.sostiene = null;
          // (casa —la salida saltada con un toque—: en su silla y ya de cara a la cancha; antes se quedaba mirando adonde miraba en la fila,
          // a la grada. vuelve: andando, y al llegar se gira —paseoJuez, cara—)
          if (que === 'casa') { j.pos.x = j.casa0.x; j.pos.z = j.casa0.z; j.paseo = null; j.speed = 0; if (j.caraH != null) { j.heading = j.caraH; j._vuelve = false; if (j._giroMira) j._giroMira.yawV = 0; } }
          else j.paseo = { to: new THREE.Vector3(j.casa0.x, 0, j.casa0.z), mira: null, casa: true, cara: j.caraH }; });
        // (de vuelta a sus sillas, sin cruzarse: el del 7 sale el primero de la fila y su silla está al otro lado, la del 4 —el autor, 14 dic
        // 2026: «hacen movimientos extraños»—. Si sus caminos se cortan, el que llega más tarde al cruce espera a que pase el otro)
        if (que === 'vuelve') { const [A, B] = JC, PA = A.paseo, PB = B.paseo;
          if (PA && PB) { const ax = A.pos.x, az = A.pos.z, ux = PA.to.x - ax, uz = PA.to.z - az, bx = B.pos.x, bz = B.pos.z, vx = PB.to.x - bx, vz = PB.to.z - bz, den = ux * vz - uz * vx;
            if (Math.abs(den) > 1e-6) { const s0 = ((bx - ax) * vz - (bz - az) * vx) / den, t0 = ((bx - ax) * uz - (bz - az) * ux) / den;
              if (s0 > -0.1 && s0 < 1.1 && t0 > -0.1 && t0 < 1.1) { const dA = s0 * Math.hypot(ux, uz), dB = t0 * Math.hypot(vx, vz);
                (dA > dB ? PA : PB).espera = 1.1 + Math.abs(dA - dB) * 0.2; } } } }
        return true;
      };
    }
    if (mode === 'match') makeBotilleros(G, fronton.court, !!match.game?.pairs).then(b => { if (ended) { for (const r of b) quitaBotillero(r); return; } botis = b; G.pelotaBotis = b; for (const r of b) { G.rt?.warm?.(r.obj); if (r.sentado) G.rt?.warm?.(r.sentado); preparaPiel(r.obj, r.sentado); } }, e => { console.warn('botilleros', e); apunta('botilleros', e); });
    // (si el partido falla una y otra vez, se acaba y se vuelve al pueblo: nunca el marcador puesto en mitad de la calle)
    let bad = 0;
    G.pelotaAbort = () => done({ win: false, quit: true, error: true }); G.pelotaLoading = false;
    // (los pelotaris, sus parejas y el público, compilados antes del primer saque: si no, la imagen se paraba al empezar)
    for (const o of [pel?.char.root, red?.char.root, seated]) if (o) G.rt?.warm?.(o);
    preparaPiel(pel?.char.root, red?.char.root, ...jueces.map(j => j.glb?.root));
    if (!globalThis.__pielTarde) { pel?.char?.calienta?.(); red?.char?.calienta?.(); try { seated?.preparaRayos?.(); } catch (e) { /* al usarlos */ } }
    // (para las pruebas —tools/prueba-fluido.mjs, U5—: la medida de las manos de ahora y la de antes, con la misma figura en la misma postura, y las
    // comparaciones que hace cada una)
    G.pelotaMide = { cuenta: manosCuenta, manos: (o) => { const c = camManos; camManos = null; try { const S = pielCuerpo(o); if (!S) return null; manosCuenta.comp = 0; const t0 = performance.now(), a = manosDentro(o), t1 = performance.now(), ca = manosCuenta.comp; manosCuenta.comp = 0; const b = manosDentroMapa(S), t2 = performance.now(), cb = manosCuenta.comp; return { ahora: a, antes: b, compAhora: ca, compAntes: cb, msAhora: t1 - t0, msAntes: t2 - t1 }; } finally { camManos = c; } } };
    G.pelotaTick = (dt) => {
      // (UN SOLO RELOJ PARA TODOS: el partido no da más de 0,05 s por imagen —match.update—, y los jueces, los botilleros y la grada iban con el
      // tiempo de verdad. En el móvil, a 15 imágenes por segundo, los jueces andaban un tercio más deprisa que los pelotaris y, en la fila de la
      // salida, la jueza alcanzaba al pelotari de delante y lo atravesaba —medido, a 2 cm—; el autor, 15 dic 2026: «se cruzan por medio la
      // jueza y el pelotari». Ahora todos, con el paso del partido)
      dt = Math.min(dt, 0.05);
      // (los personajes de lejos, con menos triángulos: lodPersonaje.js)
      if (globalThis.__lodAntes) camManos = G.camera;
      const lod = () => { try { lodPersonajes(G.scene, G.camera, G.rt?.renderer?.domElement?.height || 720, performance.now() / 1000); } catch (e) { /* sin ello, todos con la malla entera */ } };
      if (globalThis.__lodAntes) lod();
      // (el hueco del jugador en el suelo —su colisionador— se quedaba donde estaba al entrar, porque en el partido lo mueve el
      // partido y no él: la jueza de la chapa salía pegada a ese hueco invisible y no podía andar en la fila de la presentación
      // —el autor, 14 dic 2026: «Jueces al principio no andan bien»—. Mientras dura el partido, no estorba; al salir, P.place
      // lo vuelve a poner en su sitio. Cada fotograma, porque Player.sync lo vuelve a activar)
      if (P.collider) P.collider.ghost = true;
      // (dónde están los jueces, en las medidas de la cancha: los pelotaris los esquivan al volver a su sitio, match.js esquiva)
      try { const grp = fronton.court?.group; if (grp && jueces.length) { grp.updateMatrixWorld(); match.obstaculos = jueces.filter(j => j.obj?.visible !== false).map(j => { const v = grp.worldToLocal(_obJ.set(j.pos.x, 0, j.pos.z)); return { x: v.x, z: v.z }; }); } } catch (e) { }
      try { if (relojAntes) anochece(); } catch (e) { /* de día */ }
      try { match.update(dt); bad = 0; } catch (e) { console.warn('partido', e); if (!bad) apunta('partido', e); if (++bad > 20) { done({ win: false, quit: true, error: true }); return; } }
      // (LA MALLA DE CADA FIGURA SE DECIDE CON LA CÁMARA QUE DIBUJA LA IMAGEN —25 dic 2026; el autor: «La jueza cuando tira la ficha parpadea» y «Mejora
      // rendimiento y fluidez»—. Se decidía aquí arriba, antes de match.update, y a esa altura del paso la cámara todavía es la del juego de fuera, la
      // que sigue al personaje parado: medido, a 9,5 m de la del partido. Con ella, en el peloteo los dos pelotaris iban con sus 100.000 triángulos
      // —tocaban 25.000—, y en los primeros planos —el sorteo, el descanso— las figuras salían con la malla simplificada, o cambiaban de malla a la
      // vista. Ahora, después de match.update, que es quien coloca la cámara. Lo vigila tools/prueba-fijos.mjs, F12; __lodAntes: como antes)
      if (!globalThis.__lodAntes) { lod(); const c = G.camera; c.updateMatrixWorld(); camManosP.position.copy(c.position); camManosP.projectionMatrix.copy(c.projectionMatrix); camManosP.matrixWorldInverse.copy(c.matrixWorldInverse); camManosP.k = (G.rt?.renderer?.domElement?.height || 720) / (2 * Math.tan(THREE.MathUtils.degToRad(c.fov || 50) / 2)); camManos = camManosP; }
      // (en la llegada al Labrit, mientras la cámara va por la calle, el público de dentro no se ve: ni se mueve ni se dibuja)
      try { if (seated) { seated.visible = !seated.userData.espera && !(fronton.court.labrit && G.sky && !G.sky.indoor); if (seated.visible) { seated.tick(match.t || 0, cheerT > 0 ? 1 : 0.15, seatedZ, G.camera); const bp = match.game?.ball?.p; if (bp && seated.mira) seated.mira(fronton.court.group.localToWorld(_miraP.set(bp.x, bp.y ?? 1, bp.z)), dt); } if (cheerT > 0 && (cheerT -= dt) <= 0) seated.cheer(false); } } catch (e) { console.warn('público', e); apunta('público', e); seated = null; }   // (el público sigue la pelota con la cabeza, como los botilleros: crowdAnim.js group.mira)
      // (los jueces siguen la pelota con la mirada)
      // (los botilleros: sentados en su silla; en el descanso, con su pelotari ya sentado, llegan andando hasta delante de él)
      try { if (botis.length) { const D = match.desc, b = fronton.court?.ball, bola = b && b.visible !== false ? b.getWorldPosition(_bolaW) : null; for (const a of botis) { mueveBotillero(a, D, dt, bola, match); fueraDeCamara(a.obj, G.camera?.position); fueraDeCamara(a.sentado, G.camera?.position); } } } catch (e) { console.warn('botilleros', e); botis = []; }
      try { if (jueces.length) { // (EL CUERPO, SIEMPRE HACIA LA CANCHA: sigue la pelota, pero como si no saliera de la cancha. Una pelota que se iba al ancho y se quedaba
        // muerta en la contracancha o en la grada, por detrás del juez, lo dejaba de espaldas al juego hasta el saque siguiente)
        const b = match.game.ball.p, w = fronton.court.group.localToWorld(_jv.set(Math.max(-COURT.W / 2, Math.min(COURT.W / 2 - 2, b.x)), 0, Math.max(0, Math.min(COURT.L, b.z)))), cb = fronton.court?.ball;
        // (adonde mira la cara del juez: la pelota en juego, a su altura; si no, el medio de los pelotaris a la altura de los ojos —cabezaJuez—)
        const enJuego = cb && cb.visible !== false && /^(rally|serve)/.test(match.game.phase || ''), Pp = match.game.players || {};
        const ojoJuez = enJuego ? cb.getWorldPosition(_ojJ) : Pp.you && Pp.rival ? fronton.court.group.localToWorld(_ojJ.set((Pp.you.x + Pp.rival.x) / 2, 1.5, (Pp.you.z + Pp.rival.z) / 2)) : null; for (const j of jueces) { j.mira = j.indica > 0 && j.indicaA && !(j.indicaEspera > 0.3) ? j.indicaA : j.lanza > 0 && j.lanzaA ? j.lanzaA : miraJuez(j, w, dt); if (PILOTA_APP) manosJuez(j); paseoJuez(j, dt, match); j.update(dt, null); reposaBrazo(j); if (PILOTA_APP) respiraJuez(j, dt); if (PILOTA_APP) cabezaJuez(j, j.sostiene || (j.paseo ? delanteJuez(j) : ojoJuez), dt); if (PILOTA_APP) relajaBrazos(j, dt); brazoJuez(j, dt); indicaJuez(j, dt); lanzaJuez(j, dt); sostieneJuez(j, dt); if (PILOTA_APP) separaBrazos(j, dt); anotaBrazo(j); fueraDeCamara(j.obj, G.camera?.position); } } } catch (e) { console.warn('jueces', e); apunta('jueces', e); jueces = []; }
      // (EN EL TRINQUETE, LOS JUECES SOLO EN LA SALIDA Y EN EL SORTEO —20 dic 2026, noche; el autor: «se quedan los jueces también por medio…
      // muchísimos errores cuando jugamos a pelota en el trinquete»—: el trinquete no tiene contracancha; su sitio de siempre, a la derecha,
      // queda detrás de la pared derecha, que desde fuera es transparente, y es justo donde va la cámara del partido: el juez salía cortado
      // delante de la imagen. Y en la galería, de pie, no caben bajo el tejadillo. Mientras se juega, fuera de la vista)
      try { if (fronton.court?.tipo === 'trinquete' && jueces.length) { const ven = (!!match.cere && match.cere.fase !== 'vuelve') || !!match.filaPend; for (const j of jueces) if (j.obj) j.obj.visible = ven; } } catch (e) { /* nada */ }   // (y al volver de la salida, ya fuera: su sitio queda detrás de la pared derecha, delante de la cámara)
      // (y al final, el cuello y la cabeza de los pelotaris y los jueces, sin tirones: suavizaCabeza)
      try { if (!match.replay) { for (const k of ['you', 'rival', 'youMate', 'rivalMate']) { const o = match.o?.[k]?.obj || match.mateObjs?.[k]?.obj; if (o?.visible) suavizaCabeza(o, dt); } for (const jz of jueces) if (jz.obj?.visible !== false && jz.glb?.root) suavizaCabeza(jz.glb.root, dt); } } catch (e) { /* sin suavizar */ }
      // (LAS SOMBRAS, REPASADAS EN CADA FOTOGRAMA —20 dic 2026; el autor: «Hay sombras en los botilleros y por ahí que no tienen mucho sentido»—.
      // Cada figura coloca las suyas cuando se mueve, y aquí, al final, se colocan todas otra vez con la postura ya definitiva (al botillero
      // sentado se le endereza después de moverse); la que este fotograma no se ha movido —el botillero de pie, escondido mientras se ve el
      // sentado— también: si no se ve, sus sombras tampoco. Y el disco suave del suelo, el mismo que llevan tu pelotari y los jueces, para
      // el rival, los compañeros y el botillero de pie, que solo tenían las de los pies: actors/glbChar.js, _ponSombras)
      // (Y LA DE TU PELOTARI, IGUAL QUE LAS DEMÁS —24 dic 2026; el autor: «jugando, la sombra del jugador de pelota se quedaba quieta en el suelo y el
      // jugador seguía jugando. Por favor, estas cosas no pueden ocurrir»—. La suya era otra: el disco de los personajes del juego —actors/player.js—,
      // que no se coloca desde la figura que se dibuja sino desde la posición que el partido le va pasando al juego; en la repetición la figura se
      // mueve sin pasar por ahí y el disco se quedaba donde acabó el tanto —medido: a casi 5 m de él durante toda la repetición—, y en la primera
      // imagen del partido, donde estaba antes de entrar —a 11 m—. Ahora lleva el mismo disco que el rival, bajo su cadera tal como se dibuja y
      // puesto aquí, al final de cada imagen; el otro, escondido mientras dura el partido. tools/prueba-sombras.mjs lo vigila)
      try { const yoC = match.o?.you?.rig?.char; for (const c of [yoC, match.o?.rival?.rig?.char, mates?.youMate?.rig?.char, mates?.rivalMate?.rig?.char]) if (c) c.sombraCuerpo = true; for (const a of botis) if (a.char) a.char.sombraCuerpo = true; repasaSombras();
        if (P.blob) { if (yoC?._sp?.cuerpo) P.blob.visible = false; else if (P.obj) { P.obj.getWorldPosition(_miraP); P.blob.position.x = _miraP.x; P.blob.position.z = _miraP.z; } } } catch (e) { /* sin repaso */ }
    };
    })().catch(fail);
    function done(r) {
      if (ended) return; ended = true;
      G.pelotaTick = null; G.pelotaMatch = null; G.pelotaRig = null; G.pelotaAbort = null; G.pelotaLoading = false; G.pelotaMide = null;
      try { if (rig === rig0 && rig0?.char?.opt && runAt0 != null) rig0.char.opt.runAt = runAt0; } catch (e) { console.warn('frontón', e); }
      // el marcador y los botones del partido, fuera siempre (también si algo falló al montarlo)
      try { match?.destroy(); } catch (e) { console.warn('frontón', e); apunta('frontón', e); }
      document.querySelectorAll('.pel-root:not(.pel-fuera)').forEach(el => el.remove());   // (el que se está desvaneciendo, que acabe)
      // (cada paso por su cuenta: si uno falla, los demás se hacen igual y se vuelve al pueblo con todo en su sitio)
      const safe = (f) => { try { f(); } catch (e) { console.warn('frontón', e); apunta('frontón', e); } };
      // la vuelta, sin ver cómo se recoge la cancha ni cómo salta la cámara a la puerta del frontón: en los campeonatos,
      // el fondo de sus menús delante al momento; en el pueblo, un fundido a negro y, al volver la imagen, ya junto al
      // frontón (si algo falló, sin esperas)
      if (stay && G.sportMode) { safe(() => G.sportBackdrop?.(true, false, true)); vuelve(); }
      else if (!r.error && G.ui?.fadeOut) {
        // (la cámara, quieta donde estaba mientras se funde: si no, saltaba a la del pueblo, a ras de suelo junto al jugador)
        safe(() => { G.follow.cinematic = { t: 0, fly: () => {} }; });
        G.ui.fadeOut().catch(() => {}).then(() => { vuelve(); G.ui.fadeIn?.(); });
      }
      else vuelve();
      // (LA VUELTA NO SE QUEDA NUNCA A MEDIAS —20 dic 2026; el autor: «Se me ha vuelto a parar»—: con la publicación 179, la primera línea de
      // la limpieza daba «reyIds is not defined» en todos los partidos, la limpieza se cortaba ahí y el juego no volvía al menú. Ahora esa
      // cuenta va también en su «safe» y, pase lo que pase dentro, el partido se da por acabado y se devuelve el resultado)
      function vuelve() { try { vuelve0(); } catch (e) { console.warn('frontón: vuelta', e); apunta('frontón: vuelta', e); try { P.rig = rig0; P.frozen = !!stay; G.mode = 'play'; } catch (x) { /* nada */ }
        res({ win: !!r.win, you: r.score?.you ?? 0, cpu: r.score?.rival ?? 0, best: r.best ?? 0, quit: !!r.quit, later: !!r.later, error: true }); } }
      function vuelve0() {
        // (los modelos del rival y de las parejas, para soltarlos de la memoria al acabar: sueltaModelos, más abajo. Nunca el tuyo ni el cuerpo
        // base de los pelotaris nuevos, del que salen todos)
        let sueltos = []; safe(() => { const mios = new Set([pel?.id, rig?.id, rig0?.id, 'pelotari_nuevo']); sueltos = [...new Set([red?.id, ...reyIds, mates?.youMate?.rig?.id, mates?.rivalMate?.rig?.id])].filter(n => n && !mios.has(n)); });   // (reyIds: los rivales que han pasado por la cancha en el rey de la pista)
        safe(() => fronton.plaza?.(false));   // (la plaza de pueblo de los partidos, fuera: al andar por el pueblo no está)
        safe(() => quitaDorsal(rig));   // (si tu pelotari es tu figura de siempre, sin el nombre en la espalda al volver)
        safe(() => { if (seated) { seated.parent?.remove(seated); seated.dispose(); seated = null; } if (typeof window !== 'undefined') window.__grada = null; });
        safe(() => { for (const j of jueces) { j.obj.parent?.remove(j.obj); removeMover(j.collider); j.glb?.dispose(); } jueces = []; G.pelotaJueces = null; });
        safe(() => sombrasPies(false));   // (la sombra de cada pie, solo en el partido: glbChar.js)
        safe(() => { for (const r of botis) quitaBotillero(r); botis = []; });
        safe(() => { if (mates) for (const m of Object.values(mates)) m.dispose(); mates = null; });
        safe(() => { if (rig.char) rig.char.post = null; if (rival.glb) rival.glb.post = null; rig.setStance?.(null); });
        safe(() => { if (pel) { P.obj.remove(pel.char.root); pel.dispose(); } });
        safe(() => { for (const c of hidden) if (!c.parent) P.obj.add(c); });
        safe(() => { if (bf) bf.visible = bfWas; if (G.beacon) G.beacon.off = false; if (G.sky) { quitaLuzCancha(G, relojAntes); if (relojAntes) { relojAntes = null; for (const [m, c] of lejosN || []) m.color.copy(c); enciendeVentanas(fronton.court.group, 0); } } });
        safe(() => { if (red) { red.char.post = null; rival.obj.remove(red.char.root); red.dispose(); } });
        safe(() => { for (const c of hiddenR) if (!c.parent) rival.obj.add(c); });
        // (y fuera de la memoria lo del rival: en un campeonato, cada partido traía uno nuevo y no se soltaba ninguno; en el iPhone, la página
        // acababa sin memoria al terminar un partido —el autor, 16 dic 2026: «cuando acabo de jugar un partido se reinicia»—. glbChar.js)
        if (sueltos.length) sueltaModelos(sueltos, G.scene).catch(e => { console.warn('soltar modelos', e); apunta('soltar modelos', e); });
        safe(() => { G.rt?.nature?.partido(false); if (G.rt) G.rt.partidoLigero = false; });
        safe(() => { if (!temporal) return; G.soloCancha = null; if (natu && !natu.fijo) { natu.group.visible = true; if (natu.flowers?.mesh) natu.flowers.mesh.visible = flo0; } if (G.rt?.fauna && vd0 != null) G.rt.fauna.visDist = vd0; });
        safe(() => G.rt?.boost?.(false));
        // (en los campeonatos, stay: del partido se pasa al menú o al cuadro del torneo sin volver al pueblo, ni sus
        // botones ni el perro; el jugador sigue quieto en la puerta del frontón, de fondo)
        P.rig = rig0; P.frozen = !!stay; G.mode = 'play';
        if (!stay) { safe(() => G.ui.hudVisible?.(true)); safe(() => G.perro?.release?.()); }
        safe(() => { rival.frozen = false; rival.controlado = false; rival.speed = 0; rival.setPos(home.x, home.z, home.h); });
        safe(() => { const back = returnTo || fronton, e = back.entry, c = back.out || back.toWorld(0, 12); P.place(e.x, e.z, Math.atan2(c.x - e.x, c.z - e.z)); });
        safe(() => { G.follow.cinematic = null; G.follow.snap(P); });
        // (la colección de pelotaris: el rival queda en su pueblo en cuanto se juega contra él; el resultado, si se acabó)
        safe(() => { if (mode === 'match' && (match?.met || match?.game?.phase !== 'intro') && !r.later && !r.error) { const tw = rivalTown || { id: G.def?.id, name: (G.def?.name || '').split(' /')[0] }; meetPelotari(tw, { name: rivName, stats: rStatsKeep }, r.quit ? null : !!r.win); } });
        res({ win: !!r.win, you: r.score?.you ?? 0, cpu: r.score?.rival ?? 0, best: r.best ?? 0, quit: !!r.quit, later: !!r.later, error: !!r.error, color: colors.you, reto: r.reto || null, remonta: !!r.remonta });
      }
    }
  });
}
