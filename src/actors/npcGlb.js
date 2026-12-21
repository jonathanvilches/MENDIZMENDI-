// Vecinos con la misma estructura que el personaje principal: el modelo de Blender (versión ligera _lod),
// su esqueleto y sus animaciones, con la ropa, la piel y el pelo de cada vecino. Las texturas se recolorean una vez
// por combinación de colores y se comparten; la geometría es la del modelo (un solo juego para todo el pueblo).
import * as THREE from 'three';
import { GlbChar, loadMeshy, hayVecinoCompleto, hasMeshy, hasMeshyLod, MESHY_GAIT, MESHY_NAMES, PELOTARIS10, meshyBust, meshyHeight, REDISENO } from './glbChar.js';
import { regionalOutfit, MYTHS, dressMeshy } from './outfits.js';
import { outfitTint, adultBody } from './npcOutfit.js';
import { hairTint, peloVecino } from './hairColor.js';
import { fillMaterial, sharpMap } from '../engine/charLight.js';
import PELO from './peloVecinos.json';
import { TRAJES, vestirTraje, falda } from './trajes.js';
import { loadChica, hasChica } from './chicas.js';
import { fuenteCerca } from './vecinoCerca.js';
import { QUALITY } from '../util/quality.js';

// colores con los que se pintaron los modelos en Blender (build_protagonista.py / build_nerea.py)
const BASE = {
  boy: {
    body: { shirt: [[236, 226, 200], [226, 218, 198]], vest: [[96, 112, 62], [112, 128, 74]], trim: [[64, 76, 42], [70, 84, 46]], red: [[200, 34, 42], [196, 30, 40], [160, 46, 40]],
      pants: [[136, 110, 76], [118, 94, 62], [110, 86, 56], [86, 66, 42]], boots: [[126, 80, 44], [92, 58, 32], [150, 100, 60]], skin: [[241, 196, 160]] },
    face: { skin: [[241, 196, 160], [236, 150, 140]], hair: [[96, 60, 36]], brow: [[45, 28, 20]] },
  },
  girl: {
    body: { shirt: [[242, 234, 214], [232, 226, 210]], vest: [[58, 96, 140], [76, 116, 162]], trim: [[36, 62, 98]], red: [[132, 84, 204], [120, 72, 190]],
      pants: [[62, 76, 106], [52, 64, 92], [40, 50, 74]], boots: [[126, 80, 44], [92, 58, 32], [150, 100, 60]], skin: [[241, 196, 160]] },
    face: { skin: [[241, 196, 160], [236, 150, 140]], hair: [[170, 92, 42]], brow: [[120, 62, 30]] },
  },
};
const GLTF = {};
let ready = false;
/** Carga los cuerpos de los vecinos: los personajes propios (Meshy, versión ligera), también para los trajes de
 *  carnaval y los seres de leyenda, y los de las vecinas (chicas.js: con la coleta; y sin peinado, para los trajes que
 *  traen su pelo o su toca). Se llama antes de montar el pueblo; si no cargan, los vecinos salen con la figura sencilla
 *  de reserva (y las vecinas, si no carga la suya, con el cuerpo de chico). */
export async function preloadNpcs(d = null) {
  // (HERRI PILOTA, sin pueblo —solo el frontón—: ni los vecinos de Herriz Herri —San Fermín, el pastor, los de Osasuna, los pelotaris de
  // antes y las vecinas—, que aquí no salen nunca —medido el 21 dic 2026 en el menú y en el partido: de esta lista, solo el juez y la
  // jueza—, ni esperar a los jueces para abrir el menú: se empiezan a bajar con el menú ya puesto —main.js, aPilota— y el partido los
  // espera —game/fronton.js, juecesListos, con la misma carga ya en marcha—. Eran unos 13 MB antes del menú; el autor: «Podemos
  // optimizar la velocidad del juego?». Un vecino que aun así se pidiera sale vacío, sin cuerpo, como cuando no han cargado: people.js)
  if (PILOTA_APP && !d) return false;
  const chicas = Promise.all(VECINAS.filter(([n, p]) => hasChica(n, p, true)).map(([n, p]) => loadChica(n, p, true).then(g => { CHICA_LOD_NPC[n + ':' + p] = g; }).catch(e => console.warn('vecina', n, e))));
  // los vecinos de Meshy de este pueblo (d, los datos del pueblo; sin él, ninguno: fuera de los pueblos, como antes)
  for (const k of Object.keys(VEC_LOD)) delete VEC_LOD[k];
  for (const k of Object.keys(USO)) delete USO[k]; VEC_DE.clear(); for (const k of Object.keys(CLON)) delete CLON[k];
  const vec = d ? vecinosDelPueblo(d) : [];
  // (18 de noviembre de 2026, el autor, viendo a los vecinos en el pueblo: «hay que mejorar al máximo la calidad. Eso es
  // un horror». Con la calidad alta —ordenadores— cada vecino lleva siempre su modelo completo, con todos sus triángulos
  // y su textura original de 2048 px, no solo mientras habla contigo. En el móvil y en la calidad media siguen con la
  // versión ligera: una textura de 2048 de más ya dejó sin memoria al iPhone, vecinoCerca.js)
  const entero = (n) => QUALITY === 'high' && hayVecinoCompleto(n);
  const vecP = Promise.all(vec.map(n => loadMeshy(n, !entero(n), entero(n)).then(g => { VEC_LOD[n] = g; }).catch(e => console.warn('vecino', n, e))));
  // (el explorador y la exploradora son solo el jugador: su versión ligera no hace falta para los vecinos; los vecinos de
  // Meshy, solo los del pueblo)
  // (y el juez del frontón, solo su versión ligera: no está entre los de archivo completo)
  // (y los jueces del estilo de los pelotaris de siempre, un hombre y una mujer: game/fronton.js los pide por su nombre)
  // (en Herri Pilota, el juez y la jueza enteros de Meshy con los movimientos de los pelotaris: juez_pilota y jueza_pilota, glbChar.js; en Herriz Herri, los de siempre)
  const juezP = Promise.all((PILOTA_APP ? ['juez_pilota', 'jueza_pilota'] : ['juez_hombre', 'juez_mujer']).filter(n => hasMeshyLod(n) && !MESHY_LOD_NPC[n]).map(n => loadMeshy(n, true).then(g => { MESHY_LOD_NPC[n] = g; }).catch(e => console.warn('juez', n, e))));
  // (ni los pelotaris nuevos de Herri Pilota, chicos y chicas, de azul y de colorado: nunca salen de vecinos y su versión
  // ligera pesa casi como la entera, unos 10 MB entre todos que se bajaban al entrar en cada pueblo; el partido carga los
  // suyos, enteros, game/fronton.js)
  await Promise.all([Promise.all(MESHY_NAMES.filter(n => !/^explorador/.test(n) && !/^pelotari_nuev[oa]/.test(n) && !PELOTARIS10.includes(n) && !VECINOS[n]).map(n => loadMeshy(n, true).then(g => { MESHY_LOD_NPC[n] = g; }))).then(() => { meshyReady = true; }).catch(e => console.warn('vecinos Meshy', e)), chicas, vecP, juezP]);
  return meshyReady;
}
const PILOTA_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
/** Los jueces del partido, ya cargados (game/fronton.js, antes de ponerlos): si no habían llegado, meshyFor ponía al juez de antes, el
 *  futbolista del polo colorado. El autor, 14 dic 2026: «Se te han colado antiguos personajes». */
export const juecesListos = () => Promise.all((PILOTA_APP ? ['juez_pilota', 'jueza_pilota'] : ['juez_hombre', 'juez_mujer']).filter(n => hasMeshyLod(n) && !MESHY_LOD_NPC[n]).map(n => loadMeshy(n, true).then(g => { MESHY_LOD_NPC[n] = g; }).catch(e => console.warn('juez', n, e))));
const MESHY_LOD_NPC = {}, CHICA_LOD_NPC = {}; let meshyReady = false;
// los cuerpos de las vecinas: la sanferminera, con la coleta y sin peinado (para los trajes); cada una con su ropa y su
// pelo de su color (la futbolista ligera no: simplificada, se le cruzaban triángulos de la camiseta por la frente)
const VECINAS = [['sanfermin', 'coleta'], ['sanfermin', null]];
const isFemale = (L) => !!(L.female || L.skirt || L.ponytail || L.bun || L.braids || L.longHair || L.lashes);
// trajes que solo existen en los cuerpos antiguos (carnaval, leyendas): esos vecinos siguen con ellos
const COSTUME = (L) => !!(L.traje || L.myth || L.fur || L.shaggy || L.horns || L.bells || L.bell || L.crown || L.ribbons || L.base || L.outfit || ['cone', 'mask', 'bicorne', 'mitre', 'basket'].includes(L.hat));
const hashOf = (L) => JSON.stringify(L).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
// Los vecinos de Meshy (modelos del autor del juego, noviembre de 2026; tools/vecinos-glb.mjs): abuelos con txapela,
// abuelos sin ella, niños, adultos y oficios, cada uno con su ropa y su pelo, sin teñir. Son toda la gente normal de los
// pueblos; los de antes (el sanferminero, el pastor y los futbolistas teñidos con los colores de cada vecino) se quedan
// solo para los trajes: la ropa blanca de fiesta, el carnaval, los seres de leyenda y los jueces del frontón.
// s: chico o chica; e: mayor, niño o adulto; y lo que se le ve (barba, bigote, trenzas, moño, pañuelo, pelo) y su oficio,
// que se busca en el nombre del vecino («Iker, quesero»)
export const VECINOS = {
  abuelo_bigote: { s: 'm', e: 'mayor', bigote: 1, txapela: 1 }, abuelo_barba: { s: 'm', e: 'mayor', barba: 1, txapela: 1 }, abuelo: { s: 'm', e: 'mayor', barba: 1 },
  abuela_trenzas: { s: 'f', e: 'mayor', trenzas: 1, txapela: 1 }, abuela_mono: { s: 'f', e: 'mayor', mono: 1, txapela: 1 }, abuela_panuelo: { s: 'f', e: 'mayor', mono: 1 },
  nino_moreno: { s: 'm', e: 'nino', pelo: 'oscuro' }, nino_rubio: { s: 'm', e: 'nino', pelo: 'rubio' },
  nina_pelirroja: { s: 'f', e: 'nino', pelo: 'rojo' }, nina_trenzas: { s: 'f', e: 'nino', trenzas: 1, pelo: 'oscuro' },
  hombre: { s: 'm', e: 'adulto', barba: 1, pelo: 'oscuro' }, campesino: { s: 'm', e: 'adulto', oficio: /campesin|labrador|hortelan|agricult|segador|vendimi|olivar|pastor|cabrer|almadier|guarda|carbon|lenador|leñador|peregrin/ },
  carpintero: { s: 'm', e: 'adulto', oficio: /carpinter|ebanist|cester|herrer|tonel|alfarer|cantero|molinero|zapater|artesan/ }, quesero: { s: 'm', e: 'adulto', oficio: /queser|criador|ganader|apicult|carnicer|vaquer/ },
  panadero: { s: 'm', e: 'adulto', oficio: /panader|horner|pastel|cocin|taberner|posader|hospitaler/ },
  mujer: { s: 'f', e: 'adulto', pelo: 'oscuro' }, joven_rubia: { s: 'f', e: 'adulto', pelo: 'rubio' }, campesina: { s: 'f', e: 'adulto', oficio: /campesin|hortelan|olivar|labrador|agricult|pastora|guarda|vendimi/ },
  carpintera: { s: 'f', e: 'adulto', oficio: /carpinter|cester|alfarer|artesan|tejedor|herrer/ }, quesera: { s: 'f', e: 'adulto', oficio: /queser|ganader|apicult|carnicer|lecher/ },
  panadera: { s: 'f', e: 'adulto', oficio: /panader|horner|pastel|cocin|taberner|posader|hospitaler/ },
  // los seres de leyenda hechos en Meshy (17 de noviembre de 2026, de los bocetos que aprobó el autor): solo hacen de ellos
  // mismos (su edad, «leyenda», no la tiene nadie de la calle) y solo se cargan en el pueblo donde salen (vecinosDelPueblo).
  // El Basajaun lleva un pie de persona y una pezuña, como en el boceto
  lamia: { s: 'f', e: 'leyenda', ser: 'lamia' }, basajaun: { s: 'm', e: 'leyenda', ser: 'basajaun' },
  // (y las figuras del carnaval, de los bocetos que aprobó el autor el 17 de noviembre de 2026: el Bobo y el Zarratrako de
  // Otsagabia, el joaldun de Ituren y el momotxorro de Altsasu, que salen en las misiones de carnaval de sus pueblos)
  joaldun: { s: 'm', e: 'leyenda', ser: 'joaldun' }, bobo: { s: 'm', e: 'leyenda', ser: 'bobo' },
  momotxorro: { s: 'm', e: 'leyenda', ser: 'momotxorro' }, zarratrako: { s: 'm', e: 'leyenda', ser: 'zarratrako' },
};
const VEC = Object.keys(VECINOS);
/** El modelo de Meshy de este ser de leyenda (la lamia, el Basajaun), o null. */
const serDe = (L) => (L?.myth && VECINOS[L.myth]?.ser && hasMeshyLod(L.myth) ? L.myth : null);
const sinTilde = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const tono = (c) => { if (!c) return null; const [r, g, b] = hex(c); return r > 150 && g > 110 && b < 150 && r - b > 50 ? 'rubio' : r > 120 && r > g * 1.5 && r > b * 1.8 ? 'rojo' : 'oscuro'; };
const edadDe = (L) => L.child || (L.height && L.height <= 1.45) ? 'nino' : L.old ? 'mayor' : 'adulto';
// la ropa blanca de fiesta es un traje y se queda con el sanferminero, pero solo en quien la lleva por su papel (dantzaris,
// aizkolaris, harrijasotzailes, el encierro): de blanco entero, con faja o pañuelo, y con ese oficio en el nombre. La
// gente de la calle de blanco y faja, en un día cualquiera, es ya un vecino de Meshy
const blanco = (c) => /^#(f|e[89a-f])/i.test(c || '');
const deFiesta = (L, n = '') => blanco(L.shirt) && blanco(L.pants || L.skirt) && !!(L.sash || L.scarf || L.handkerchief) && /dantzari|aizkolari|harrijasotzaile|txistulari|gaiter|encierro|sanfermin|corredor|mozo/.test(n);
/** El vecino de Meshy que mejor le va a este aspecto y este nombre, entre los que se den (por defecto, todos): el de
 *  su oficio; si no, el de su edad y su sexo que más se le parezca (barba, bigote, trenzas, moño, color de pelo) y,
 *  entre los que valen igual, uno fijo para cada vecino. null si no es gente normal (trajes, fiesta, leyendas, jueces). */
export function vecinoPara(L = {}, nombre = '', entre = VEC, reparte = false) {
  const n = sinTilde(nombre);
  if (COSTUME(L) || L.juez || L.meshy || deFiesta(L, n)) return null;
  const s = isFemale(L) ? 'f' : 'm', e = edadDe(L), pelo = tono(L.hair);
  const cand = entre.filter(k => VECINOS[k] && VECINOS[k].s === s && VECINOS[k].e === e);
  if (!cand.length) return null;
  const nota = (k) => { const V = VECINOS[k]; let p = 0;
    if (V.oficio && n && V.oficio.test(n)) p += 10;
    if (V.barba && L.beard) p += 3; if (V.bigote && L.moustache && !L.beard) p += 3; if (V.trenzas && L.braids) p += 3; if (V.mono && L.bun) p += 2;
    if (V.txapela && L.txapela) p += 1; if (pelo && V.pelo === pelo) p += 2; if (V.oficio && !(n && V.oficio.test(n))) p -= 0.5;
    // (repartidos: cada vez que un modelo ya ha salido en el pueblo, cuenta algo menos, para que no salgan cinco abuelas iguales)
    if (reparte) p -= Math.min(6, (USO[k] || 0) * 1.5);
    return p; };
  const best = Math.max(...cand.map(nota)), top = cand.filter(k => nota(k) === best);
  return top[hashOf(L) % top.length];
}
// los vecinos de Meshy de este pueblo (preloadNpcs): sus versiones ligeras, ya cargadas
const VEC_LOD = {};
// cuántos vecinos de cada modelo hay ya en el pueblo (vecinoPara, reparte)
const USO = {};
// los materiales propios de los vecinos con el pelo teñido, por modelo (para cambiarles también la textura de cerca)
const CLON = {};
fuenteCerca((n) => { const out = []; VEC_LOD[n]?.scene?.traverse(o => { if (o.isMesh) out.push(...[].concat(o.material)); }); for (const m of CLON[n] || []) out.push(m); return out; });   // (vecinoCerca.js)
// Los colores de pelo de los vecinos: los que pintó Meshy en otros vecinos (peloVecinos.json, su color típico en lineal),
// así el nuevo es del mismo estilo; algún tono intermedio sale de ellos. Los mayores, canosos, blancos o grises.
const col = (k, f = 1) => PELO[k]?.rgb?.map(v => v * f) || null;
export const TONOS = { negro: col('hombre'), castanoOscuro: col('quesero'), castano: col('campesino'), castanoClaro: col('campesino', 2.2),
  rubioOscuro: col('joven_rubia', 0.55), rubio: col('joven_rubia'), cobrizo: col('quesera'), pelirrojo: col('nina_pelirroja'),
  canoso: col('abuelo_barba'), blanco: col('abuelo'), gris: col('abuela_trenzas') };
const POOL_JOVEN = ['negro', 'castanoOscuro', 'castano', 'castanoClaro', 'rubioOscuro', 'rubio', 'cobrizo', 'pelirrojo'], POOL_MAYOR = ['canoso', 'blanco', 'gris'];
const aSrgb = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
/** El color de pelo de un vecino: el de su aspecto (el que se le dio al crearlo), llevado al más parecido de los que
 *  quedan bien; sin color, uno fijo para él. Uno de cada cuatro, con el suyo de siempre (null). */
// (la abuela del pañuelo claro: su pañuelo es del color de su pelo y se teñía con él; se queda con el suyo)
const SIN_TINTE = new Set(['abuela_panuelo']);
/** Los colores de pelo que puede llevar un vecino de Meshy (vacío: solo el suyo). */
export function tonosDe(name) {
  const V = VECINOS[name]; if (!V || !PELO[name]?.ref || SIN_TINTE.has(name) || REDISENO.has(name)) return [];   // (los rediseñados, aún sin máscara del pelo)
  return (V.e === 'mayor' ? POOL_MAYOR : POOL_JOVEN).filter(k => TONOS[k]);
}
export function peloDe(name, L = {}) {
  const V = VECINOS[name], pool = tonosDe(name), h = hashOf(L);
  if (!pool.length || (h >>> 4) % 4 === 0) return null;
  if (L.hair && V.e !== 'mayor') { const [r, g, b] = hex(L.hair); let best = null, bd = 1e9;
    for (const k of pool) { const [r2, g2, b2] = TONOS[k].map(aSrgb); const d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2; if (d < bd) { bd = d; best = k; } } return best; }
  return pool[(h >>> 7) % pool.length];
}
// qué vecino de Meshy le tocó a cada aspecto, para su retrato en las charlas (ui.js)
const VEC_DE = new Map();
/** El retrato de busto del vecino de Meshy de este aspecto, para las charlas; null si no es uno de ellos. */
export function retratoVecino(L, nombre = '') {
  if (!L) return null;
  const k = VEC_DE.get(hashOf(L)) || vecinoPara(L, nombre, Object.keys(VEC_LOD));
  if (!k) return null;
  // (con el pelo de otro color, su retrato con ese pelo: tools/vecinos-retratos-pelo.mjs)
  const pk = peloDe(k, L);
  return (pk && BUST_PELO[k + '_' + pk]) || meshyBust(k);
}
const BUST_PELO = Object.fromEntries(Object.entries(import.meta.glob('../assets/meshy/portraits/pelo/*.webp', { eager: true, query: '?url', import: 'default' }))
  .map(([f, u]) => [f.split('/').pop().replace('.webp', ''), u]));
// los que carga cada pueblo: los que dan sus misiones y hablan en él (los que salen en sus datos con nombre y aspecto)
// y, para la gente de la calle, mayores, niños y adultos de cada sexo, fijos para cada pueblo
const SERES_DE = { 'otsagabia-ochagavia': ['lamia', 'basajaun', 'bobo', 'zarratrako'] };
function vecinosDelPueblo(d) {
  const quiero = new Set(), vistos = new Set();
  const mira = (o, prof = 0) => {
    if (!o || typeof o !== 'object' || prof > 7 || vistos.has(o)) return; vistos.add(o);
    if (o.look && typeof o.look === 'object') { const k = serDe(o.look) || vecinoPara(o.look, o.name || o.who || ''); if (k) quiero.add(k); }
    if (o.type === 'carnival' && VECINOS[o.character]?.ser) quiero.add(o.character);   // (las figuras del carnaval que salen en sus misiones)
    for (const v of Array.isArray(o) ? o : Object.values(o)) mira(v, prof + 1);
  };
  mira(d);
  // (en Otsagabia, la lamia, el Basajaun, el Bobo y el Zarratrako salen en game/npcs.js, no en los datos del pueblo)
  for (const k of SERES_DE[d?.id] || []) quiero.add(k);
  let h = 7; for (const c of String(d?.id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const de = (lista, cuantos) => { for (let i = 0; i < cuantos; i++) quiero.add(lista[(h + i * 7 + (h >>> 5)) % lista.length]); };
  // (con muchos más vecinos por la calle, más caras distintas: los seis mayores, los cuatro niños y tres adultos de cada sexo.
  // En el móvil, dos mayores y dos adultos de cada sexo, como antes: cada modelo más son 1,3 MB de textura, y el pelo
  // teñido ya da la variedad)
  const k = QUALITY === 'low' ? 2 : 3;
  de(['abuelo_bigote', 'abuelo_barba', 'abuelo'], k); de(['abuela_trenzas', 'abuela_mono', 'abuela_panuelo'], k);
  de(['nino_moreno', 'nino_rubio'], 2); de(['nina_pelirroja', 'nina_trenzas'], 2);
  de(['hombre', 'campesino', 'carpintero', 'quesero', 'panadero'], k); de(['mujer', 'joven_rubia', 'campesina', 'carpintera', 'quesera', 'panadera'], k);
  quiero.add('campesino');   // (el pastor del pueblo, que va con su rebaño: game/townGame.js, spawnShepherds)
  return [...quiero].filter(k => hasMeshyLod(k));
}
/** Qué personaje nuevo hace de este vecino según su aspecto: boina, chaleco o mayor → el pastor; de blanco con faja o
 *  pañuelo rojo → el sanferminero; los demás, repartidos (sobre todo esos dos, alguno con la camiseta de Osasuna o de
 *  pelotari). */
export function meshyFor(L = {}, nombre = '') {
  if (L.meshy && (MESHY_NAMES.includes(L.meshy) || MESHY_LOD_NPC[L.meshy])) return L.meshy;   // (o uno que solo tiene versión ligera, ya cargada: los jueces)
  // la gente normal del pueblo, con los vecinos de Meshy que ha cargado
  const ya = VEC_DE.get(hashOf(L)), v = (ya && VEC_LOD[ya] ? ya : null) || vecinoPara(L, nombre, Object.keys(VEC_LOD), true); if (v) return v;
  // (18 de noviembre de 2026, el autor, viendo en fila a los sanfermineros, pastores y futbolistas que hacían de vecinos
  // de relleno: «estos puedes eliminarlos». La gente normal del pueblo es siempre un vecino de los suyos: el que se pide
  // por su nombre o, si no hay ninguno de su edad cargado, otro de su sexo; nunca ya uno de aquellos)
  if (L.meshy && VEC_LOD[L.meshy]) return L.meshy;
  if (!COSTUME(L) && !L.juez && !deFiesta(L, sinTilde(nombre))) {
    const gente = Object.keys(VEC_LOD).filter(k => VECINOS[k] && !VECINOS[k].ser), s = isFemale(L) ? 'f' : 'm', e = edadDe(L);
    const cand = [gente.filter(k => VECINOS[k].s === s && (e === 'nino') === (VECINOS[k].e === 'nino')), gente.filter(k => VECINOS[k].s === s), gente].find(c => c.length);
    if (cand) return cand[hashOf(L) % cand.length];
  }
  // (los jueces del frontón: un chico normal, el del polo y el pantalón corto, con los dos negros de su «look»; no el
  // pelotari, que lleva tacos en los dedos)
  // (desde el rediseño, el juez propio: polo negro, pantalón blanco y zapatillas blancas, glbChar.js REDISENO)
  // (en Herri Pilota, nunca el de antes: si el suyo no ha llegado, el otro juez de allí)
  if (L.juez && PILOTA_APP) { const otro = ['juez_pilota', 'jueza_pilota'].find(n => MESHY_LOD_NPC[n]); if (otro) return otro; }
  if (L.juez && MESHY_NAMES.includes('osasuna')) return 'osasuna';
  const white = /^#(f|e[89a-f])/i.test(L.shirt || '');
  // ellas, con su cuerpo de chica (chicas.js: la sanferminera, con su coleta, vestida con su ropa); ellos con boina o
  // mayores, el pastor
  if (isFemale(L)) return 'sanfermin';
  if (L.txapela || L.old) return 'pastor';
  if ((L.sash || L.scarf || L.handkerchief) && white) return 'sanfermin';
  const pool = ['sanfermin', 'pastor', 'sanfermin', 'osasuna', 'pastor', 'osasuna', 'sanfermin', 'osasuna_fuera', 'pastor', 'sanfermin'].filter(n => MESHY_NAMES.includes(n));
  return pool[hashOf(L) % pool.length];
}
/** Personajes propios de Meshy que hacen de vecinos (el pastor): solo en los pueblos donde salen. */
export function preloadNpcMeshy(names) {
  return Promise.all(names.filter(n => hasMeshy(n) && !MESHY_NPC[n]).map(n => loadMeshy(n).then(g => { MESHY_NPC[n] = g; }).catch(e => console.warn('vecino', n, e))));
}
const MESHY_NPC = {};
// vecino con un personaje de Meshy: su modelo con sus clips, con la misma forma de animarse que los demás
// (ella: si es chica, con su cuerpo de chica; peinado: el suyo, o null para los trajes que traen su pelo o su toca)
function buildNpcMeshy(L, costume = false, ropa = null, ella = isFemale(L), peinado = 'coleta', nombre = '') {
  const name = meshyFor(L, nombre);
  if (!costume && !ropa && VEC_LOD[name]) return buildVecino(L, name);
  const chica = ella ? CHICA_LOD_NPC[name + ':' + peinado] : null, g = chica || MESHY_LOD_NPC[name] || MESHY_NPC[name];
  const char = new GlbChar(g, { ...MESHY_GAIT, vary: true });   // zancada real (sin patinar); cada uno a su ritmo
  const female = ella;
  const hair = L.hair || (L.old ? '#d6d0c6' : null);
  // con traje (carnaval, leyendas), su ropa de siempre y el pelo; los demás, vestidos con los colores de su «look»
  // (el pelo de su color con hairColor.js: rubio, castaño claro, pelirrojo, canoso…; sin color, el suyo de siempre)
  if (ropa) outfitTint(char.root, name, { ...ropa, hair });   // (los trajes de trajes.js: su ropa pintada, de sus colores)
  // (el juez y la jueza de Herri Pilota, con el cuerpo de los pelotaris, tal cual: el tinte del pelo copia los materiales y la copia perdía
  // su camiseta dibujada en el juego —actors/camisetaReal.js—; salían sin polo. Su pelo ya es el suyo)
  else if (/^juez(a)?_pilota$/.test(name)) { /* tal cual */ }
  else if (costume || L.meshy) hairTint(char.root, name, hair);
  else if (/juez/.test(name)) { /* (el juez nuevo ya va vestido de juez: ni se tiñe su ropa ni su pelo; también los de Herri Pilota, pelotari_nuevo_juez y _jueza) */ }
  else outfitTint(char.root, L.juez && name === 'osasuna' ? 'osasuna_juez' : name, { shirt: L.shirt, pants: L.pants || L.skirt, vest: L.vest, acc: L.scarf || L.sash || L.vest || L.pants || L.skirt, hair });
  // su altura: niños más bajos, el resto con un poco de variedad; los mayores, algo más bajos
  // (a la altura de los vecinos de Meshy: adultos claramente más altos que el explorador, 1,45, y niños más bajos)
  const H = L.height || (L.child ? 1.22 : (L.old ? 1.68 : 1.74) + (hashOf(L) % 7) * 0.02), k = H / (/juez/.test(name) ? meshyHeight(name) : 1.6);
  char.root.scale.setScalar((g.userData.fit || 1) * k);
  // prendas encima: barba, delantal y makila; ellas, la falda y el delantal cosidos al cuerpo, que se mueven con las
  // piernas (trajes.js); con el cuerpo de chico de reserva, la falda de siempre
  if (!costume && !L.meshy) {
    const O = {};
    if (chica && (L.skirt || L.apron)) try { falda(char, { color: L.skirt, largo: L.old ? 1 : 0.8, delantal: L.apron }); } catch (e) { console.warn('falda', e); }
    else { if (L.skirt) { O.skirt = L.skirt; O.skirtLen = L.old ? 1 : 0.8; } if (L.apron) O.apron = L.apron; }
    if (L.beard) { O.beard = L.beard; O.beardLen = 0.35; }
    if (L.staff) O.staff = '#6b4a2a';
    if (Object.keys(O).length) { char.root.updateMatrixWorld(true); try { dressMeshy(char.root, O); } catch (e) { console.warn('prendas', e); } }
  }
  const body = costume ? null : adultBody(char, L);
  // (sex: chica o chico, también para su nombre)
  const obj = new THREE.Group(); obj.add(char.root); obj.userData.glbNpc = true; obj.userData.sex = female ? 'girl' : 'boy'; obj.userData.H = H; obj.userData.look = L; obj.userData.meshy = name;
  const anim = {
    t: 0, setExpr() {},
    update(dt, s) {
      if (s.wave > 0 && !char.oneShot && s.speed < 0.5) char.playOnce('Wave', Math.min(2.4, s.wave + 0.8));
      else if ((s.cheer > 0 || s.dance || s.clap > 0) && !char.oneShot) char.playOnce('Celebrate', 1.2);
      char.setTalking?.(s.talking > 0); char.setSpeed(s.speed); char.update(dt); body?.();
      if (L.old) char.root.rotation.x = 0.06;   // (los mayores, un poco inclinados hacia delante)
    },
  };
  return { obj, char, anim };
}
// vecino de Meshy (VECINOS): su modelo tal cual, con su ropa y su pelo; a la altura de su modelo con un poco de variedad
// (±3 %), sin cabeza más pequeña ni inclinarse (los mayores ya están hechos así); los mayores que lo llevan, con su makila
function buildVecino(L, name) {
  const g = VEC_LOD[name], V = VECINOS[name], k = 0.97 + (hashOf(L) % 7) * 0.01, H = meshyHeight(name) * k;
  // (los niños: zancada más corta y pasan a correr antes. Con el umbral de los mayores, 3,9 m/s, no llegaban nunca: jugando
  // a pillar iban a 3,6 andando muy deprisa. Ahora corren con su clip de correr, al ritmo de sus piernas)
  const hk = H / 1.6, gNino = { runAt: 2.4, gait: (v, n) => n === 'Run' ? Math.min(3, Math.max(0.8, v / (1.62 * hk))) : Math.min(2.1, Math.max(0.4, v / (0.92 * hk))) };
  const char = new GlbChar(g, { ...MESHY_GAIT, vary: true, ...(V.e === 'nino' ? gNino : {}) });
  char.root.scale.setScalar((g.userData.fit || 1) * k);
  // (su color de pelo: material propio, con la máscara del pelo de su textura; peloDe y hairColor.js, peloVecino)
  const pk = peloDe(name, L);
  if (pk) char.root.traverse(o => { if (!o.isSkinnedMesh || !o.material?.map) return;
    const m0 = o.material, m = m0.clone(); m.userData.own = true; if (m0.userData.fillK != null) fillMaterial(m, m0.userData.fillK);
    o.material = peloVecino(sharpMap(m), TONOS[pk], PELO[name].ref); (CLON[name] ||= new Set()).add(o.material); });
  if (L.staff && V.e === 'mayor') { char.root.updateMatrixWorld(true); try { dressMeshy(char.root, { staff: '#6b4a2a' }); } catch (e) { console.warn('makila', e); } }
  const obj = new THREE.Group(); obj.add(char.root);
  Object.assign(obj.userData, { glbNpc: true, sex: V.s === 'f' ? 'girl' : 'boy', H, look: L, meshy: name, vecino: name, pelo: pk });
  VEC_DE.set(hashOf(L), name); USO[name] = (USO[name] || 0) + 1;
  const anim = {
    t: 0, setExpr() {},
    update(dt, s) {
      if (s.wave > 0 && !char.oneShot && s.speed < 0.5) char.playOnce('Wave', Math.min(2.4, s.wave + 0.8));
      else if ((s.cheer > 0 || s.dance || s.clap > 0) && !char.oneShot) char.playOnce('Celebrate', 1.2);
      char.setTalking?.(s.talking > 0); char.setSpeed(s.speed); char.update(dt);
    },
  };
  return { obj, char, anim };
}
// Vecino con traje (carnaval, dantzaris, seres de leyenda) con el cuerpo de los personajes nuevos: el de Meshy que mejor
// le va (de blanco, el sanferminero; los seres del monte, el pastor), a su altura (los gigantes, gigantes) y con las
// prendas del traje cosidas a sus huesos: gorros, cencerros, pieles, cintas, máscaras, melenas, barbas…
function buildNpcMeshyCostume(L) {
  // (los seres de leyenda, con su traje de trajes.js si lo tiene: lamia, Basajaun, sorgina, Roldán)
  const id = TRAJES[L.traje] ? L.traje : TRAJES[L.myth] ? L.myth : null;
  if (id) return buildNpcTraje({ ...L, traje: id, height: L.height || MYTHS[L.myth]?.height }, TRAJES[id]);
  const M = L.myth && MYTHS[L.myth], female = M ? M.female : isFemale(L);
  const white = /^#(f|e[89a-f])/i.test(L.shirt || ''), ella = female && !!CHICA_LOD_NPC['sanfermin:coleta'];
  // (ellas, con el cuerpo de la sanferminera: no hay pastora)
  const n = buildNpcMeshy({ ...L, meshy: ella ? 'sanfermin' : M || !white ? 'pastor' : 'sanfermin', height: M ? M.height : L.height }, true, null, female);
  const O = M ? M.outfit : lookOutfit(L, female);
  if (O && typeof O === 'object') {
    const D = { ...O }; delete D.beret; delete D.scarf; delete D.sash;   // eso ya lo llevan los personajes nuevos
    if (ella && (D.skirt || D.apron)) { try { falda(n.char, { color: D.skirt, largo: D.skirtLen || 0.8, delantal: D.apron }); } catch (e) { console.warn('falda', e); } delete D.skirt; delete D.apron; }
    n.char.root.updateMatrixWorld(true); dressMeshy(n.char.root, D);
  }
  n.obj.userData.look = L; n.obj.userData.sex = female ? 'girl' : 'boy';
  return n;
}
// Traje hecho como el de verdad (trajes.js): el modelo que pide, su ropa de sus colores y las prendas cosidas a él
// (ellas, con su cuerpo de chica sin peinado: el pelo o la toca los pone el traje)
function buildNpcTraje(L, T) {
  const n = buildNpcMeshy({ ...L, meshy: T.model }, true, T.ropa, !!T.female, null);
  const tr = vestirTraje(n.char, L.traje);
  if (tr) { const up = n.anim.update; n.anim.update = (dt, s) => { up.call(n.anim, dt, s); tr.update(dt, s.speed); }; }
  n.obj.userData.look = L; n.obj.userData.sex = T.female ? 'girl' : 'boy';
  return n;
}
// traje del vecino a partir de su «look» (o el de su comarca si lo pide)
function lookOutfit(L, female) {
  // pelo y piel de cada vecino (antes todos salían con el pelo castaño del modelo), también con el traje de su comarca
  const hair = L.hair || (L.old ? '#d6d0c6' : undefined);
  if (L.region) { const R = regionalOutfit(L.region, female, () => ((L.seed = ((L.seed || 7) * 9301 + 49297) % 233280) / 233280)); R.hair = hair; if (L.skin) R.skin = L.skin; return R; }
  const O = { id: undefined, shirt: L.shirt || '#e8e0cc', pants: L.skirt && !female ? L.skirt : (L.pants || L.skirt || '#3b3a40'), shoes: L.shoes || (L.espadrille ? '#efe6d0' : '#4a2f1c'), accent: L.vest || L.sash || L.pants || '#3b3a40' };
  O.hair = hair; if (L.skin) O.skin = L.skin;
  if (L.txapela) O.beret = L.txapela; if (L.scarf) O.scarf = L.scarf; if (L.sash) O.sash = L.sash;
  if (female && L.skirt) { O.skirt = L.skirt; if (L.apron) O.apron = L.apron; }
  if (!female && L.apron) O.sash = O.sash || L.apron;
  // trajes de carnaval y de fiesta: lo que lleven en la cabeza, cencerros, cintas, pieles, cuernos…
  if (L.pattern2) O.accent = L.pattern2;
  if (L.fur || L.shaggy) { O.fur = L.fur || L.shaggy; O.furLen = 0.55; }
  const hc = L.hatColor || L.shirt || '#3a3530';
  if (L.hat === 'cone') { O.cone = hc; if (L.ribbons) O.ribbons = ['#e03c3c', '#f2c230', '#3a8fd6', '#3ca05a']; }
  else if (L.hat === 'mask') { O.mask = hc; O.maskFace = L.maskColor || '#f1e7d6'; }
  else if (L.hat === 'basket') O.basketHat = '#b08650';
  else if (L.hat === 'bicorne') O.bicorne = L.hatColor || '#1d1d24';
  else if (L.hat === 'mitre') O.mitre = L.hatColor || '#f4efe0';
  else if (L.hat === 'straw') O.straw = L.hatColor || '#e2c27a';
  else if (L.hat === 'wool') O.wool = L.hatColor || '#c8222a';
  if (L.crown) O.crown = true;
  if (L.horns) O.horns = true;
  if (L.bells || L.bell) O.bells = true;
  if (L.ribbons && L.hat !== 'cone') O.ribbonsBody = ['#e03c3c', '#f2c230', '#3a8fd6', '#3ca05a', '#b34fc4'];
  if (L.handkerchief && !O.scarf) O.scarf = L.handkerchief;
  return O;
}
export const npcsReady = () => ready || meshyReady;

// colores en sRGB (como están pintadas las texturas); getHex devuelve sRGB aunque Three trabaje en lineal
const hex = (c) => { const h = new THREE.Color(c).getHex(); return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; };
const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));

// recolorea la imagen: cada píxel busca el color base más parecido (admitiendo luz y sombra) y se le suma
// la diferencia hacia el color nuevo, así se conservan el grano, las costuras y el sombreado pintados
function recolor(img, size, pairs) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, size, size);
  const d = g.getImageData(0, 0, size, size), a = d.data, n = pairs.length;
  const B = pairs.map(p => p[0]), T = pairs.map(p => p[1]), BB = B.map(b => b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], gg = a[i + 1], bl = a[i + 2];
    if (r + gg + bl < 30) continue;
    let best = -1, bd = 1e9, bs = 1;
    for (let k = 0; k < n; k++) {
      const b = B[k], s = Math.min(1.35, Math.max(0.6, (r * b[0] + gg * b[1] + bl * b[2]) / BB[k]));
      const dr = r - b[0] * s, dg = gg - b[1] * s, db = bl - b[2] * s, dd = dr * dr + dg * dg + db * db;
      if (dd < bd) { bd = dd; best = k; bs = s; }
    }
    if (best < 0 || bd > 2200) continue;
    const b = B[best], t = T[best];
    if (b === t) continue;
    a[i] = Math.max(0, Math.min(255, r + (t[0] - b[0]) * bs));
    a[i + 1] = Math.max(0, Math.min(255, gg + (t[1] - b[1]) * bs));
    a[i + 2] = Math.max(0, Math.min(255, bl + (t[2] - b[2]) * bs));
  }
  g.putImageData(d, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  return tex;
}

// colores del vecino a partir de su «look» (el mismo formato que usaban las figuras antiguas)
function palette(look) {
  const L = look || {};
  const skin = hex(L.skin || '#f1c4a0');
  const hair = hex(L.hair || (L.old ? '#d6d0c6' : '#3a2418'));
  const shirt = hex(L.shirt || '#e8e0cc');
  const vest = hex(L.vest || L.apron && L.shirt || L.shirt || '#5a6a3a');
  const pants = hex(L.skirt || L.pants || '#3b3a40');
  const boots = hex(L.shoes || (L.espadrille ? '#efe6d0' : '#4a2f1c'));
  const sashC = L.sash || L.scarf; const red = sashC ? hex(sashC) : shade(pants, 0.8);
  const socks = hex(L.socks || L.pants || L.skirt || '#e8e0cc');
  return { skin, hair, shirt, vest, pants, boots, red, socks, brow: shade(hair, L.old ? 0.75 : 0.55), scarf: !!L.scarf };
}
const texCache = new Map();
/** Al salir de un pueblo: se sueltan las texturas de sus vecinos (cada pueblo tiene los suyos). */
export function resetNpcCache() { for (const v of texCache.values()) { v.body.dispose(); v.face.dispose(); v.body.image.width = v.face.image.width = 1; } texCache.clear(); }
function variantTextures(sex, P, srcBody, srcFace) {
  const q = (c) => c.map(v => v >> 3).join('.');
  const key = sex + '|' + [P.skin, P.hair, P.shirt, P.vest, P.pants, P.boots, P.red, P.socks].map(q).join('|');
  if (texCache.has(key)) return texCache.get(key);
  const Bs = BASE[sex];
  const map = (list, to, k = 1) => list.map((b, i) => [b, i === 0 ? to : shade(to, k * (b[0] + b[1] + b[2]) / (list[0][0] + list[0][1] + list[0][2]))]);
  const body = [
    ...map(Bs.body.shirt.slice(0, 1), P.shirt), [Bs.body.shirt[1], P.socks],
    ...map(Bs.body.vest, P.vest), ...map(Bs.body.trim, shade(P.vest, 0.68)),
    ...map(Bs.body.red, P.red), ...map(Bs.body.pants, P.pants), ...map(Bs.body.boots, P.boots), [Bs.body.skin[0], P.skin],
  ];
  const face = [[Bs.face.skin[0], P.skin], [Bs.face.skin[1], shade(P.skin, 0.95).map((v, i) => i === 0 ? Math.min(255, v + 10) : v)], [Bs.face.hair[0], P.hair], [Bs.face.brow[0], P.brow]];
  const v = { body: recolor(srcBody, 512, body), face: recolor(srcFace, 256, face) };
  texCache.set(key, v);
  return v;
}

// sombreros y bastón: piezas sencillas sujetas a los huesos (posición medida sobre el propio modelo)
const PROP_MAT = new Map();
const pmat2 = (c) => { const k = c + '|2'; if (!PROP_MAT.has(k)) PROP_MAT.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide })); return PROP_MAT.get(k); };
const pmat = (c) => { if (!PROP_MAT.has(c)) PROP_MAT.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); return PROP_MAT.get(c); };
const GEO = {
  txapela: new THREE.CylinderGeometry(0.135, 0.118, 0.045, 24), txtip: new THREE.CylinderGeometry(0.006, 0.006, 0.028, 6),
  brim: new THREE.CylinderGeometry(0.2, 0.2, 0.012, 24), crown: new THREE.CylinderGeometry(0.1, 0.11, 0.09, 18),
  staff: new THREE.CylinderGeometry(0.016, 0.02, 1.45, 7), wool: new THREE.SphereGeometry(0.12, 14, 10),
  bun: new THREE.SphereGeometry(0.055, 12, 9),
  tail: new THREE.CapsuleGeometry(0.034, 0.17, 4, 10), braid: new THREE.CapsuleGeometry(0.022, 0.2, 4, 8), mane: new THREE.CapsuleGeometry(0.1, 0.12, 4, 14),
  skirt: new THREE.CylinderGeometry(1, 1.55, 1, 20, 1, true), apron: new THREE.BoxGeometry(1, 1, 0.012),
};
const headFit = new WeakMap();
function fitHead(char, gltf) {
  if (headFit.has(gltf)) return headFit.get(gltf);
  char.root.updateMatrixWorld(true);
  const box = new THREE.Box3(), v = new THREE.Vector3();
  for (const n of ['Hair.001', 'Hair', 'Head.001', 'Head']) {
    const m = char.meshes[n]; if (!m || !m.isSkinnedMesh) continue;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); box.expandByPoint(v); }
  }
  const head = char.bones.Head, inv = head.matrixWorld.clone().invert();
  const top = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
  const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
  const fit = { top, r, inv, back: box.min.z, bottom: box.min.y };
  headFit.set(gltf, fit);
  return fit;
}
// cadera: altura del hueso y anchura del cuerpo a esa altura (para colgar la falda y el delantal)
const hipFit = new WeakMap();
function fitHips(char, gltf) {
  if (hipFit.has(gltf)) return hipFit.get(gltf);
  const hips = char.bones.Hips, body = char.meshes['Body.001'] || char.meshes.Body; if (!hips || !body?.isSkinnedMesh) return null;
  char.root.updateMatrixWorld(true);
  const hp = new THREE.Vector3().setFromMatrixPosition(hips.matrixWorld), v = new THREE.Vector3();
  let rx = 0, rz = 0, zf = -1, minY = 9; const pos = body.geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 2) { body.getVertexPosition(i, v); v.applyMatrix4(body.matrixWorld); if (Math.abs(v.y - hp.y) < 0.05) { rx = Math.max(rx, Math.abs(v.x - hp.x)); rz = Math.max(rz, Math.abs(v.z - hp.z)); zf = Math.max(zf, v.z); } if (v.y < minY) minY = v.y; }
  const f = { hp, rx, rz, zf, inv: hips.matrixWorld.clone().invert() };
  hipFit.set(gltf, f); return f;
}
function addProps(char, gltf, L) {
  const head = char.bones.Head; if (!head) return;
  const F = fitHead(char, gltf);
  const put = (mesh, wx, wy, wz, rx = 0, rz = 0) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(wx, wy, wz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(1, 1, 1));
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(F.inv).multiply(m); mesh.castShadow = true; head.add(mesh);
  };
  const s = F.r / 0.13;
  if (L.txapela) {
    const t = new THREE.Mesh(GEO.txapela, pmat(L.txapela)); t.scale.set(s, 1, s);
    put(t, F.top.x - 0.01, F.top.y - 0.012, F.top.z - 0.01, 0, 0.14); t.matrix.multiply(new THREE.Matrix4().makeScale(s, 1, s));
    const tip = new THREE.Mesh(GEO.txtip, pmat(L.txapela)); put(tip, F.top.x, F.top.y + 0.02, F.top.z);
  } else if (L.hat === 'straw' || L.hat === 'wool') {
    const c = L.hat === 'straw' ? '#d9b66a' : (L.hatColor || '#8a5ad6');
    if (L.hat === 'straw') { const b = new THREE.Mesh(GEO.brim, pmat(c)); put(b, F.top.x, F.top.y - 0.045, F.top.z); b.matrix.multiply(new THREE.Matrix4().makeScale(s, 1, s)); }
    const cr = new THREE.Mesh(L.hat === 'straw' ? GEO.crown : GEO.wool, pmat(c)); put(cr, F.top.x, F.top.y - (L.hat === 'straw' ? 0.005 : 0.05), F.top.z); cr.matrix.multiply(new THREE.Matrix4().makeScale(s, L.hat === 'wool' ? 0.8 : 1, s));
  }
  const hc = L.hair || (L.old ? '#d6d0c6' : '#3a2418');
  const girl = L.female || L.skirt || L.ponytail || L.bun || L.braids || L.longHair;
  if (L.bun) { const b = new THREE.Mesh(GEO.bun, pmat(hc)); b.scale.setScalar(s); put(b, F.top.x, F.top.y - 0.07 * s, F.back + 0.012); }
  else if (L.braids) for (const k of [-1, 1]) { const b = new THREE.Mesh(GEO.braid, pmat(hc)); put(b, F.top.x + k * F.r * 0.75, F.top.y - 0.24 * s, F.back + 0.06, 0.25, -k * 0.12); }
  else if (L.longHair) { const b = new THREE.Mesh(GEO.mane, pmat(hc)); put(b, F.top.x, F.top.y - 0.2 * s, F.back + 0.035, 0.12); b.matrix.multiply(new THREE.Matrix4().makeScale(s * 1.1, 1, 0.45)); }
  else if (girl) { const b = new THREE.Mesh(GEO.tail, pmat(hc)); put(b, F.top.x, F.top.y - 0.16 * s, F.back - 0.03, 0.45); }
  // falda y delantal colgados de la cadera
  const H = (L.skirt || L.apron) && fitHips(char, gltf);
  if (H) {
    const put2 = (mesh, wx, wy, wz, sx, sy, sz, rx = 0) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(wx, wy, wz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(sx, sy, sz)); mesh.matrixAutoUpdate = false; mesh.matrix.copy(H.inv).multiply(m); mesh.castShadow = true; char.bones.Hips.add(mesh); };
    const len = H.hp.y * 0.42;
    if (L.skirt) { const sk = new THREE.Mesh(GEO.skirt, pmat2(L.skirt)); put2(sk, H.hp.x, H.hp.y + 0.02 - len / 2, H.hp.z, H.rx * 1.08, len, H.rz * 1.15); }
    if (L.apron) { const ap = new THREE.Mesh(GEO.apron, pmat(L.apron)); put2(ap, H.hp.x, H.hp.y - len * 0.45, H.zf + (L.skirt ? H.rz * 0.25 : 0.015), H.rx * 1.3, len * 0.95, 1, -0.08); }
  }
  const hand = char.bones.Socket_Hand_R || char.bones.RightHand;
  if (L.staff && hand) {
    char.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld), inv = hand.matrixWorld.clone().invert();
    const st = new THREE.Mesh(GEO.staff, pmat('#6b4a2a')); st.castShadow = true;
    st.matrixAutoUpdate = false; st.matrix.copy(inv).multiply(new THREE.Matrix4().makeTranslation(hp.x + 0.02, hp.y - 0.2, hp.z + 0.04)); hand.add(st);
  }
}

const EXPR = {
  happy: ['Happy', 'Normal'], surprised: ['Surprised', 'Normal'], scared: ['Scared', 'Worried'], worried: ['Normal', 'Worried'],
  sad: ['Tired', 'Worried'], tired: ['Tired', 'Worried'], angry: ['Normal', 'Angry'], thinking: ['Normal', 'Worried'], neutral: ['Normal', 'Normal'],
};

/** Vecino: devuelve { obj, char, anim } con la misma interfaz que usaba la figura antigua (anim.update / setExpr). */
export function buildNpc(look = {}, nombre = '') {
  const L = look;
  // (los seres de leyenda con su modelo de Meshy, si este pueblo lo ha cargado; si no, con el traje de siempre)
  const ser = serDe(L);
  if (ser && VEC_LOD[ser]) try { return buildVecino(L, ser); } catch (e) { console.warn('ser de leyenda', e); }
  // (el juez con su modelo ya cargado, aunque los vecinos de Meshy no hayan acabado de llegar: si no, salía la figura de antes)
  if ((meshyReady || (L.juez && MESHY_LOD_NPC[L.meshy])) && !COSTUME(L)) try { return buildNpcMeshy(L, false, null, isFemale(L), 'coleta', nombre); } catch (e) { console.warn('vecino Meshy', e); }
  if (meshyReady && COSTUME(L)) try { return buildNpcMeshyCostume(L); } catch (e) { console.warn('vecino Meshy con traje', e); }
  if (L.meshy && MESHY_NPC[L.meshy]) try { return buildNpcMeshy(L); } catch (e) { console.warn('vecino Meshy', e); }
  if (!GLTF.boy || (PILOTA_APP && L.juez)) return null;   // sin cuerpo: la figura de reserva (en Herri Pilota, nunca la antigua para un juez)
  const sex = L.female || L.skirt || L.ponytail || L.bun || L.braids || L.longHair || L.lashes ? 'girl' : 'boy';
  const gltf = GLTF[sex] || GLTF.boy;
  const char = new GlbChar(gltf, { vary: true, outline: 0.006, walkAt: 0.2, runAt: 4.6, gait: (v, n) => n === 'Run' ? Math.pow(Math.max(0.3, v) / 3.2, 0.85) : Math.pow(Math.max(0.2, v) / 1.5, 0.8) });
  const P = palette(L);
  // texturas recoloreadas (compartidas entre vecinos con los mismos colores)
  let srcBody = null, srcFace = null;
  char.root.traverse(o => { if (!o.isMesh || !o.material?.map) return; const nm = o.material.name || ''; if (/Body/.test(nm)) srcBody = o.material; else if (/Face/.test(nm)) srcFace = o.material; });
  if (srcBody && srcFace) {
    const T = variantTextures(sex, P, srcBody.map.image, srcFace.map.image);
    const mb = srcBody.clone(); mb.map = T.body; const mf = srcFace.clone(); mf.map = T.face;
    mb.userData.own = mf.userData.own = true;   // (de este vecino: se liberan con él, GlbChar.dispose; las texturas, no, que son compartidas)
    char.root.traverse(o => { if (!o.isMesh || o.userData.outline) return; if (o.material === srcBody) o.material = mb; else if (o.material === srcFace) o.material = mf; });
  }
  // pañuelo al cuello solo si lo lleva
  if (!P.scarf) for (const n of ['Acc_Scarf.001', 'Acc_Scarf', 'Acc_Scarf_Outline', 'Acc_Scarf.001_Outline']) if (char.meshes[n]) char.meshes[n].visible = false;
  char.root.traverse(o => { if (o.name.startsWith('Acc_Scarf') && o.userData.outline && !P.scarf) o.visible = false; });
  // altura: el modelo mide 1,68 m; niños más bajos, mayores algo encorvados
  const H = L.height || (L.child ? 1.22 : 1.8);   // (como los vecinos de Meshy: el explorador mide 1,45)
  const k = THREE.MathUtils.clamp(H / 1.68 * (L.old ? 0.98 : 1), 0.72, 1.12) * (L.build && L.build > 1.1 ? 1.03 : 1);
  char.root.scale.setScalar(k);
  addProps(char, gltf, L);
  const obj = new THREE.Group(); obj.add(char.root); obj.userData.glbNpc = true; obj.userData.sex = gltf === GLTF.girl ? 'girl' : 'boy'; obj.userData.H = H * k;
  // marca las mallas de contorno como «outline» (las enciende/apaga setOutlines según la distancia)
  obj.traverse(o => { if (o.name.endsWith('_Outline')) o.userData.outline = true; });
  const anim = {
    t: 0,
    setExpr(name, dur = 2) { const e = EXPR[name] || EXPR.neutral; char.holdFace(e[0], e[1], dur); },
    update(dt, s) {
      if (s.wave > 0 && !char.oneShot && s.speed < 0.5) char.playOnce('Wave', Math.min(1.4, s.wave));
      else if ((s.cheer > 0 || s.dance || s.clap > 0) && !char.oneShot) char.playOnce('Celebrate', 1.2);
      char.setTalking(s.talking > 0);
      char.setSpeed(s.speed);
      char.headYaw = THREE.MathUtils.lerp(char.headYaw || 0, (s.lookYaw || 0) * 0.6, Math.min(1, dt * 6));
      if (L.old) char.root.rotation.x = 0.06;
      char.update(dt);
    },
  };
  return { obj, char, anim };
}
