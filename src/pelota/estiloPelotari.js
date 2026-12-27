// Qué pelotaris salen en los partidos: los de siempre (el pelotari de Meshy, de la familia del explorador, con su
// versión de chica en actors/chicas.js) o los nuevos (17 de noviembre de 2026: un chico y una chica de 19-20 años con el
// estilo de las ilustraciones de las portadas de los campeonatos; entrega/pelotaris-nuevos). El autor quiere mantener
// los dos y que cada jugador elija («mantener todos los personajes pelotaris y que el usuario pueda elegir entre el
// antiguo, el que es como el explorador, y estos nuevos»). Se elige en Ajustes (hub/hub.js) y vale para todos los
// pelotaris del partido, el tuyo y los rivales, para que la cancha no mezcle los dos estilos.
//
// Cada pelotari nuevo va en dos archivos, uno por color de camiseta, como pelotari.glb y pelotari_rojo.glb: el chico de
// azul (pelotari_nuevo) y de colorado (pelotari_nuevo_rojo), y cada chica de colorado (pelotari_nueva) y de azul
// (pelotari_nueva_azul). Hay más de una chica, con otra cara y otro peinado (el autor: «al chico le puedes cambiar el
// pelo, el color, y no pasa nada, pero para la chica otro tipo de pelo también estaría bien»): cada pelotari del juego
// sale siempre con la misma, según su nombre. Mientras falte el archivo, sale el de siempre; sin ninguno nuevo, el
// ajuste ni se ve.
import { PILOTA } from '../web/pilota.js';
import { pelotariGirl, tuAspectoId, aspectoDe, esTuNombre } from '../ui/pelotariFig.js';
import { fold } from '../util/text.js';
import { clave as suya, PERFIL } from '../util/clave.js';
import { ESTRELLAS } from '../data/estrellas.js';
import { registra } from '../util/nitidez.js';
// (la figura del chico nuevo para su carta, de cuerpo entero como las de los de siempre, de azul y de colorado, con los brazos
// cruzados como en los retratos de los pelotaris profesionales: ilustradas con Higgsfield a partir de su modelo 3D, con el
// acabado de las cartas de siempre; el autor, 2 dic 2026: «que salga con los brazos cruzados»)
import FIGURA from '../assets/pelotaris-nuevos/figura-pelotari-nuevo.webp?url';
import FIGURA_ROJO from '../assets/pelotaris-nuevos/figura-pelotari-nuevo-rojo.webp?url';
// (cada chico nuevo, con la figura de su modelo. El 9 dic hubo un segundo —el pelotari base de la camiseta de Baiko sobre el esqueleto
// del primero—, pero el autor lo quitó: «No me gusta el nuevo pelotari… no tiene movimiento en el cuello… Prefiero el que teníamos
// antes». Las variantes que vengan, con el cuerpo de este: se añaden aquí y en NUEVOS)
// (10 dic 2026, noche: la de la chica nueva, sacada de su modelo 3D, de azul y de colorado —tools: scratch figura.mjs—; el autor: «Añadimos
// también su tarjeta, su card, con su nombre y todo». Desde la misma noche, las ilustradas con los brazos cruzados, como la del de rizos —Higgsfield,
// gpt_image_2_6, con la figura del de rizos y la cara del modelo de referencia—: la chica es Ane y el chico, Iñaki —DE_PLANTILLA—)
// (12 dic 2026: Maialen —`pelotari_nuevo_chica2`—, la segunda chica de la plantilla con su cabeza sobre el cuerpo del de rizos. Su figura
// azul, de Higgsfield con la de Ane y su lámina de referencia; la colorada, la misma con la camiseta pasada a rojo)
// (12 dic 2026: todas las figuras de la carpeta, por su nombre de archivo —figura-pelotari-<modelo>[-rojo].webp → pelotari_nuevo_<modelo>[_rojo]—:
// para añadir la de un pelotari nuevo basta con dejar sus dos archivos; tools/pelotari-figura.mjs)
// (LAS MISMAS, AL DOBLE —22 dic 2026; el autor, en el ordenador: «la imagen del pelotari sale pixelada»—: las figuras miden 512 × 768, lo que pide un
// móvil, y en un monitor la ficha del perfil y las cartas las enseñan al doble o más. En hd/ va cada una a 1024 × 1536, reconstruida con Real-ESRGAN
// (el modelo libre realesr-general-x4v3; tools/auditoria-figuras-hd). No se cargan al abrir: util/nitidez.js cambia una por otra solo donde se ve
// grande, y nunca en el móvil)
const FIG_HD = import.meta.glob('../assets/pelotaris-nuevos/hd/figura-pelotari-*.webp', { eager: true, query: '?url', import: 'default' });
const FIGURAS = Object.fromEntries(Object.entries(import.meta.glob('../assets/pelotaris-nuevos/figura-pelotari-*.webp', { eager: true, query: '?url', import: 'default' })).map(([ruta, u]) => {
  const k = ruta.split('/').pop().replace('.webp', '').replace('figura-pelotari-', ''), rojo = /-rojo$/.test(k), b = k.replace(/-rojo$/, ''), hd = FIG_HD[ruta.replace('/figura-pelotari-', '/hd/figura-pelotari-')];
  if (hd) registra(u, [[1024, hd]]);
  return ['pelotari_' + (b === 'nuevo' ? 'nuevo' : 'nuevo_' + b) + (rojo ? '_rojo' : ''), u]; }));
/** La figura de la carta de un pelotari nuevo: la del modelo que le toca —el tuyo, siempre el primero; los demás, por su nombre— */
// (si es chica, la de la chica —con su nombre se sabe, como en el partido: game/fronton.js, pelotariGirl—; el tuyo, siempre el de tu carta)
// (modo: 'rizos' o 'aspecto' para pedir la tuya de una de las dos maneras sin mirar lo elegido —las cartas de «Elige tu pelotari»—)
export const figuraNuevo = (color, nombre = '', tuyo = true, modo = '') => FIGURAS[eligeNuevo(color, !tuyo && !!nombre && pelotariGirl(nombre), tuyo && !modo && !esTuNombre(nombre) && !tieneModeloNuevo(nombre) ? '' : nombre, tuyo, modo)] || (color === 'rojo' ? FIGURA_ROJO : FIGURA);
// (CADA JUEGO Y CADA PERFIL, CON SU ELECCIÓN —27 dic 2026, al entrar los perfiles—: estas tres se guardaban con su nombre a secas, las mismas para los
// dos juegos y para todos los que juegan en el aparato. Ahora pasan por clave(), como todo lo demás (tools/separados.mjs). Lo que ya estaba elegido con
// el nombre a secas lo sigue leyendo el primer perfil hasta que elija otra vez)
const lee = (k) => { try { return localStorage.getItem(suya(k)) ?? (PERFIL === 1 ? localStorage.getItem(k) : null); } catch (e) { return null; } };
const guarda = (k, v) => { try { localStorage.setItem(suya(k), v); } catch (e) { /* sin almacenamiento */ } };
const K = 'pelotaris-estilo';
// (10 dic 2026, noche: la chica nueva, hecha con el cuerpo, la camiseta y los movimientos del de rizos y solo su cabeza —tools/pelotari-cabeza.mjs—.
// El autor: «Pues ya lo tienes… añade esta chica… al juego». La única chica nueva: las de noviembre siguen en la carpeta, pero no salen)
// (12 dic 2026: los que van entrando, uno por uno —tools/pelotari-de-plantilla.sh—; el primero de los chicos, el de rizos, es el tuyo
// cuando tu pelotari aún no tiene su modelo)
const par = (k) => ({ azul: 'pelotari_nuevo' + (k ? '_' + k : ''), rojo: 'pelotari_nuevo' + (k ? '_' + k : '') + '_rojo' });
export const NUEVOS = { chico: ['', 'chico1', 'chico2', 'chico3', 'chico4', 'chico5', 'chico6', 'chico7', 'chico8', 'chico9', 'chico10', 'chico11'].map(par), chica: ['chica1', 'chica2', 'chica3', 'chica4', 'chica5', 'chica6', 'chica7', 'chica8', 'chica9', 'chica10', 'chica11'].map(par) };
// (los que hay en la carpeta de los personajes de Meshy; solo los nombres: no se carga nada hasta el partido)
const HAY = new Set(Object.keys(import.meta.glob('@meshy-full/pelotari_nuev*.glb')).map(p => p.split('/').pop().replace('.glb', '')));
/** ¿Está ya alguno de los pelotaris nuevos en el juego? */
// (18 de noviembre de 2026, el autor: «los otros pelotaris del otro chat están parados»; mandan los de siempre, uno por
// nombre: pelota/aspectos.js. El ajuste no se ofrece y nadie sale con los nuevos; sus archivos siguen ahí. PARADOS a
// false los vuelve a ofrecer)
const PARADOS = false;   // (10 dic 2026, noche: la chica nueva ya juega, con el cuerpo y los movimientos del de rizos)
// (para verlo antes de encenderlo: con «?nuevos=1» en la dirección salen los nuevos, sin tocar el ajuste de nadie)
const PRUEBA = (() => { try { return /[?&]nuevos=1\b/.test(location.search); } catch (e) { return false; } })();
// (2 dic 2026: el chico nuevo vuelve, a prueba, con su cuerpo y sus golpes nuevos; el autor: «que se pueda elegir al nuevo
// pelotari para ver cómo juega». Se enciende en «Elige tu pelotari», junto al botillero, o en Ajustes. Las chicas nuevas
// siguen paradas: con los nuevos, en su lugar sale también el chico nuevo; modeloNuevo)
// (2 dic 2026, el autor: «Quiero que en HERRIZHERRI se juegue con los pelotaris estilo explorador y que en HERRI PILOTA con
// los nuevos jugadores… Ya crearemos los nuevos pelotaris y espectadores y botilleros». En Herriz Herri, siempre los de
// siempre. En Herri Pilota, el juego de pelota aparte (web/pilota.js), los nuevos —de momento el chico, de azul y de
// colorado, también en lugar de las chicas—; y, para distinguirlos («Pónme los pelotaris nuevos para elegir como prueba…
// para distinguirlos»), en «Elige tu pelotari» el nuevo va en sus propias cartas, de azul y de colorado, las primeras,
// marcadas «Prueba»: con ellas, los nuevos; con cualquier otra, los de siempre (game/torneo.js). Sin elegir nada, los nuevos. Con «?nuevos=1», los
// nuevos también en Herriz Herri, para probar)
export const hayNuevos = () => PILOTA && HAY.has('pelotari_nuevo');
/** Con qué cara sale un pelotari en la cancha (tuyo: si es el que juegas tú). Dos nombres distintos pueden llevar la misma —un pelotari
 *  estrella y el de la plantilla en que se basa, o tu aspecto y el suyo—: con esto, nadie sale repetido en un partido ni en una foto.
 *  El autor, 22 dic 2026: «cuidado con el parejas, que se repite el jugador y está mal» */
export const caraDe = (nombre, tuyo = false) => eligeNuevo('azul', !tuyo && !!nombre && pelotariGirl(nombre), tuyo && !esTuNombre(nombre) && !tieneModeloNuevo(nombre) ? '' : nombre, tuyo) || String(nombre || '');
/** El estilo de los partidos: 'nuevo' o 'clasico' (el de siempre; también si los nuevos aún no están) */
export const estiloElegido = () => {
  if (!HAY.has('pelotari_nuevo')) return 'clasico'; if (PRUEBA) return 'nuevo'; if (!PILOTA) return 'clasico';
  // (13 dic 2026: en Herri Pilota, siempre los nuevos. Antes valía lo guardado, y «Elige tu pelotari» guardaba «clásico» al jugar
  // con una carta sin modelo nuevo —una leyenda, una estrella—: desde entonces, la colección, la ficha y los partidos volvían a las
  // ilustraciones de antes —el autor, con la ficha de Uxue de Etxalar, que salía con la antigua—. Ya tienen modelo nuevo los 22 de
  // la plantilla, y los demás toman el suyo por su nombre)
  return 'nuevo';
};
// (y con qué camiseta sales con él: en «Elige tu pelotari» hay dos cartas, el nuevo de azul y el de colorado; el autor, 2 dic
// 2026: «Deja el resto de pelotaris. Solo añade los nuevos azul y rojo». El rival, con la otra; game/fronton.js)
const KC = 'pelotaris-nuevo-color';
export const colorNuevo = () => lee(KC) === 'rojo' ? 'rojo' : 'azul';
export const ponColorNuevo = (c) => guarda(KC, c === 'rojo' ? 'rojo' : 'azul');
export const ponEstilo = (v) => guarda(K, v === 'nuevo' ? 'nuevo' : 'clasico');
/** El modelo nuevo de un pelotari con esa camiseta ('azul' o 'rojo'), chico o chica, y su nombre (cada uno, siempre el
 *  mismo de los que haya); null si toca el de siempre */
export function modeloNuevo(color, chica = false, nombre = '', tuyo = false) {
  if (estiloElegido() !== 'nuevo') return null;
  return eligeNuevo(color, chica, nombre, tuyo);
}
// (cuál de los nuevos: el tuyo, siempre el primero —el de tu carta, el que conoces—; los demás, entre los otros, cada uno siempre el
// mismo, por su nombre —sin la coma ni la inicial que se le añade si se llama como tú—, para que su modelo y su carta coincidan)
const clave = (n) => String(n || '').split(',')[0].trim().toLowerCase().replace(/\s+[a-zñ]\.$/, '');
// (CADA PELOTARI DE LA PLANTILLA, CON SU MODELO NUEVO EN CUANTO LO TIENE —el autor, 10 dic 2026: «para Herri Pilota serán todos los jugadores
// nuevos… hay que crear imágenes nuevas para ellas, para ellos»; «súbelos a pelotaris para que se puedan elegir»—. Hechos con el cuerpo
// del de rizos y su propia cabeza, tools/pelotari-cabeza.mjs. Por el nombre tal cual de la plantilla —no el que se le parece—: con ese
// nombre, de rival o elegido en «Elige tu pelotari», sale con el suyo y su carta lleva su figura)
export const DE_PLANTILLA = { ane: 'pelotari_nuevo_chica1', inaki: 'pelotari_nuevo_chico1', maialen: 'pelotari_nuevo_chica2', inigo: 'pelotari_nuevo_chico2', unai: 'pelotari_nuevo_chico3', oihana: 'pelotari_nuevo_chica3', garazi: 'pelotari_nuevo_chica4',
  ander: 'pelotari_nuevo_chico4', mikel: 'pelotari_nuevo_chico5', aitor: 'pelotari_nuevo_chico6', xabier: 'pelotari_nuevo_chico7', amaia: 'pelotari_nuevo_chica5', irati: 'pelotari_nuevo_chica6',
  jokin: 'pelotari_nuevo_chico8', nahia: 'pelotari_nuevo_chica9', miren: 'pelotari_nuevo_chica10',
  // (12 dic 2026, noche: los seis que faltaban; con ellos, los 22 de la plantilla tienen ya su modelo nuevo)
  julen: 'pelotari_nuevo_chico9', ekaitz: 'pelotari_nuevo_chico10', asier: 'pelotari_nuevo_chico11', nerea: 'pelotari_nuevo_chica11', leire: 'pelotari_nuevo_chica7', uxue: 'pelotari_nuevo_chica8' };
// (LOS PELOTARIS ESTRELLA —data/estrellas.js—, CON EL MODELO Y LA FIGURA DE SU BASE, 13 dic 2026; el autor: «Asegúrate que corresponde cada
// imagen con cada pelotari». Su carta llevaba la ilustración antigua de su base y en la cancha jugaban con un modelo nuevo cualquiera.
// Ahora los dos, el de su base de la plantilla —«Iker Garaioa», el de Unai—, como ya hacía pelotariId con las figuras de siempre)
const idPlantilla = (n) => { const s = String(n || '').split(/[,·(]/)[0].trim().toLowerCase(); const E = s && ESTRELLAS.find(e => e.name.toLowerCase() === s || e.name.split(' ')[0].toLowerCase() === s);
  return fold(E ? E.base : s).split(/\s+/)[0] || ''; };
const modeloDeId = (id, c) => { const m = id === 'rizos' ? 'pelotari_nuevo' : DE_PLANTILLA[id]; if (!m) return null; const k = c === 'rojo' ? m + '_rojo' : m; return HAY.has(k) ? k : null; };
const modeloDe = (nombre, c) => modeloDeId(idPlantilla(nombre), c);
// (para «Tu pelotari» —web/pilotaPelotari.js—: la figura de uno de la plantilla por su id, y dónde están en ella sus muñequeras —una máscara por figura,
  // de tools/pelotari-munecas.mjs—, para enseñarlas del color elegido)
const MUNECAS = Object.fromEntries(Object.entries(import.meta.glob('../assets/pelotaris-nuevos/munecas/*.webp', { eager: true, query: '?url', import: 'default' })).map(([ruta, u]) => [ruta.split('/').pop().replace('.webp', ''), u]));
export const figuraDeId = (id, color = 'azul') => FIGURAS[modeloDeId(id, color)] || (id === 'rizos' ? (color === 'rojo' ? FIGURA_ROJO : FIGURA) : null);
/** El modelo de uno de la plantilla por su id y su camiseta (el segundo jugador del uno contra uno sale con la cara de su perfil: game/fronton.js) */
export const modeloDeAspecto = (id, color = 'azul') => modeloDeId(id, color);
export const munecasDeId = (id) => MUNECAS[String(DE_PLANTILLA[id] || '').replace('pelotari_nuevo_', '')] || null;
/** ¿Tiene ya ese pelotari de la plantilla su modelo nuevo? */
export const tieneModeloNuevo = (nombre) => !!modeloDe(nombre, 'azul');
// (TÚ, CON LOS NUEVOS, DE DOS MANERAS —12 dic 2026, al entrar Iñigo, el protagonista: en la plantilla no sale de rival, es «Tu pelotari»—:
//  · 'rizos': las cartas «Nuevo» de «Elige tu pelotari», el de rizos, te llames como te llames;
//  · 'aspecto': la carta «Tu pelotari», el de la plantilla que es tu aspecto —Iñigo; Garazi si tu avatar es chica; o el elegido en
//    Ajustes—, en cuanto tiene su modelo nuevo: sales con el suyo y tu figura es la suya nueva.
// Lo guarda «Elige tu pelotari» (game/torneo.js). Jugando con uno de la plantilla —su nombre, no el tuyo—, el suyo, por su nombre)
const KT = 'pelotaris-nuevo-tuyo';
// (SIN ELEGIR NADA, «TU PELOTARI» —auditoría del 27 dic 2026—: a quien abría el juego por primera vez le tocaba el de rizos, el de las cartas de prueba, y «Iñigo» tenía dos
// caras: la suya en el menú y en la sala, y la del de rizos en su ficha, su perfil, el entreno y el partido. Quien ya eligió, sigue con lo suyo)
export const modoTuyo = () => lee(KT) === 'rizos' ? 'rizos' : 'aspecto';
/** La cara con que sales de verdad en el partido, como id de la plantilla, o 'rizos' si juegas con el de las cartas «Nuevo»; y la de cualquier perfil (util/clave.js, perfiles()).
 *  Las pantallas que enseñan a los jugadores —«¿Quién juega?», la sala del uno contra uno— y el partido la piden aquí: una sola cuenta */
export const caraTuya = () => modoTuyo() === 'rizos' ? 'rizos' : tuAspectoId();
export const caraDePerfil = (p) => p.activo ? caraTuya() : p.modo === 'rizos' ? 'rizos' : aspectoDe(p.aspecto, p.avatar);
export const ponModoTuyo = (m) => guarda(KT, m === 'aspecto' ? 'aspecto' : 'rizos');
/** ¿Tiene ya su modelo nuevo el pelotari de tu aspecto? */
export const tuAspectoNuevo = () => !!modeloDeId(tuAspectoId(), 'azul');
function eligeNuevo(color, chica = false, nombre = '', tuyo = false, modo = '') {
  if (tuyo && (modo || !nombre || esTuNombre(nombre))) { if ((modo || modoTuyo()) === 'aspecto') { const m = modeloDeId(tuAspectoId(), color); if (m) return m; } }
  else { const m = nombre && modeloDe(nombre, color); if (m) return m; }
  // (las chicas nuevas siguen paradas: con «En prueba», si te toca una chica o el rival es chica, sale también el chico nuevo,
  // para que el partido sea entero entre los dos pelotaris nuevos, de azul y de colorado. El autor, 2 dic 2026: «añades dos
  // jugadores en rojo y en azul para jugar un partido completo con dos jugadores nuevos»)
  if (chica && PARADOS && !PRUEBA) chica = false;
  const c = color === 'rojo' ? 'rojo' : 'azul', hay = NUEVOS[chica ? 'chica' : 'chico'].filter(v => HAY.has(v[c]));
  if (!hay.length) return null;
  if (tuyo || hay.length === 1) return hay[0][c];
  // (los demás, entre los que no son el tuyo, para que el rival no sea tu gemelo con otra camiseta)
  const h = [...clave(nombre)].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 7);
  return hay[1 + h % (hay.length - 1)][c];
}
