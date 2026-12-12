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
import { pelotariGirl } from '../ui/pelotariFig.js';
import { fold } from '../util/text.js';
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
import FIGURA_CHICA1 from '../assets/pelotaris-nuevos/figura-pelotari-chica1.webp?url';
import FIGURA_CHICA1_ROJO from '../assets/pelotaris-nuevos/figura-pelotari-chica1-rojo.webp?url';
import FIGURA_CHICO1 from '../assets/pelotaris-nuevos/figura-pelotari-chico1.webp?url';
import FIGURA_CHICO1_ROJO from '../assets/pelotaris-nuevos/figura-pelotari-chico1-rojo.webp?url';
// (12 dic 2026: Maialen —`pelotari_nuevo_chica2`—, la segunda chica de la plantilla con su cabeza sobre el cuerpo del de rizos. Su figura
// azul, de Higgsfield con la de Ane y su lámina de referencia; la colorada, la misma con la camiseta pasada a rojo)
import FIGURA_CHICA2 from '../assets/pelotaris-nuevos/figura-pelotari-chica2.webp?url';
import FIGURA_CHICA2_ROJO from '../assets/pelotaris-nuevos/figura-pelotari-chica2-rojo.webp?url';
const FIGURAS = { pelotari_nuevo: FIGURA, pelotari_nuevo_rojo: FIGURA_ROJO, pelotari_nuevo_chica1: FIGURA_CHICA1, pelotari_nuevo_chica1_rojo: FIGURA_CHICA1_ROJO, pelotari_nuevo_chico1: FIGURA_CHICO1, pelotari_nuevo_chico1_rojo: FIGURA_CHICO1_ROJO,
  pelotari_nuevo_chica2: FIGURA_CHICA2, pelotari_nuevo_chica2_rojo: FIGURA_CHICA2_ROJO };
/** La figura de la carta de un pelotari nuevo: la del modelo que le toca —el tuyo, siempre el primero; los demás, por su nombre— */
// (si es chica, la de la chica —con su nombre se sabe, como en el partido: game/fronton.js, pelotariGirl—; el tuyo, siempre el de tu carta)
export const figuraNuevo = (color, nombre = '', tuyo = true) => FIGURAS[eligeNuevo(color, !tuyo && !!nombre && pelotariGirl(nombre), tuyo && !tieneModeloNuevo(nombre) ? '' : nombre, tuyo)] || (color === 'rojo' ? FIGURA_ROJO : FIGURA);
const K = 'pelotaris-estilo';
// (10 dic 2026, noche: la chica nueva, hecha con el cuerpo, la camiseta y los movimientos del de rizos y solo su cabeza —tools/pelotari-cabeza.mjs—.
// El autor: «Pues ya lo tienes… añade esta chica… al juego». La única chica nueva: las de noviembre siguen en la carpeta, pero no salen)
export const NUEVOS = { chico: [{ azul: 'pelotari_nuevo', rojo: 'pelotari_nuevo_rojo' }, { azul: 'pelotari_nuevo_chico1', rojo: 'pelotari_nuevo_chico1_rojo' }],   // (y el segundo chico, hecho igual que la chica)
  chica: [{ azul: 'pelotari_nuevo_chica1', rojo: 'pelotari_nuevo_chica1_rojo' }, { azul: 'pelotari_nuevo_chica2', rojo: 'pelotari_nuevo_chica2_rojo' }] };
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
/** El estilo de los partidos: 'nuevo' o 'clasico' (el de siempre; también si los nuevos aún no están) */
export const estiloElegido = () => {
  if (!HAY.has('pelotari_nuevo')) return 'clasico'; if (PRUEBA) return 'nuevo'; if (!PILOTA) return 'clasico';
  try { return localStorage.getItem(K) === 'clasico' ? 'clasico' : 'nuevo'; } catch (e) { return 'nuevo'; }
};
// (y con qué camiseta sales con él: en «Elige tu pelotari» hay dos cartas, el nuevo de azul y el de colorado; el autor, 2 dic
// 2026: «Deja el resto de pelotaris. Solo añade los nuevos azul y rojo». El rival, con la otra; game/fronton.js)
const KC = 'pelotaris-nuevo-color';
export const colorNuevo = () => { try { return localStorage.getItem(KC) === 'rojo' ? 'rojo' : 'azul'; } catch (e) { return 'azul'; } };
export const ponColorNuevo = (c) => { try { localStorage.setItem(KC, c === 'rojo' ? 'rojo' : 'azul'); } catch (e) { /* sin almacenamiento */ } };
export const ponEstilo = (v) => { try { localStorage.setItem(K, v === 'nuevo' ? 'nuevo' : 'clasico'); } catch (e) { /* sin almacenamiento */ } };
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
export const DE_PLANTILLA = { ane: 'pelotari_nuevo_chica1', inaki: 'pelotari_nuevo_chico1', maialen: 'pelotari_nuevo_chica2' };
const idPlantilla = (n) => fold(String(n || '').split(/[,·(]/)[0]).split(/\s+/)[0] || '';
const modeloDe = (nombre, c) => { const m = DE_PLANTILLA[idPlantilla(nombre)]; if (!m) return null; const k = c === 'rojo' ? m + '_rojo' : m; return HAY.has(k) ? k : null; };
/** ¿Tiene ya ese pelotari de la plantilla su modelo nuevo? */
export const tieneModeloNuevo = (nombre) => !!modeloDe(nombre, 'azul');
function eligeNuevo(color, chica = false, nombre = '', tuyo = false) {
  { const m = nombre && modeloDe(nombre, color); if (m) return m; }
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
