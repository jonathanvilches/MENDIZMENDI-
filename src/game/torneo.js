// Los tres campeonatos de pelota de cada comarca, con el formato de los de los profesionales (más cortos, eso sí):
// - Manomanista: dieciséis pelotaris por eliminatorias, como el de verdad: octavos (a 5 tantos), cuartos (a 6),
//   semifinales (a 7) y final (a 9).
// - Cuatro y Medio: dieciséis pelotaris; primero la liguilla, en cuatro grupos de cuatro (tres jornadas a 5 tantos), y
//   los dos primeros de cada grupo, a cuartos (a 6), semifinales (a 7) y final (a 9).
// - Parejas: ocho parejas de delantero y zaguero en liguilla, todas contra todas (siete jornadas a 5 tantos), como el
//   de verdad; las cuatro primeras, a semifinales (a 7) y final (a 9). Tú, con tu compañero de siempre.
// Las rondas se juegan en el frontón del pueblo (los rivales vienen a tu frontón, no hay que viajar) y la final, en el
// Labrit de Iruña. Los demás partidos se simulan según el nivel de cada pelotari. Quien gana la final se lleva la txapela.
// Los pelotaris son personajes del juego (nombres inventados con su pueblo), no pelotaris reales.
// Se guarda en localStorage ('herrizherri-torneo-v1'): uno de cada campeonato por comarca. (Los de antes, de ocho y tres
// rondas, que ya iban por la mitad, se acaban con su cuadro de siempre; los que no habían empezado, se rehacen.)
import { RETO_ART } from '../ui/retoArte.js';
import { alPasar } from '../ui/raton.js';
import { ventanaEncima } from '../ui/encima.js';
import { verdeDe } from '../ui/temaVerde.js';   // (el color que toca: en Herri Pilota, el verde de cada morado; ui/temaVerde.js)
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { tr } from '../i18n.js';
import { carrusel3d, CSS_CARRUSEL3D, reanima } from './carrusel3d.js';
import { ptCabecera, ptPie, cssPantalla } from '../ui/pantalla.js';
import { fichaDe } from '../data/pelotaris.js';
import { pelotarisPanel, pelotarisCount } from './pelotaris.js';
import { pelotariStats, pelotariRating, arqChips, temporadas, levelTier, tantosDe, DURACIONES, duracionElegida, ponDuracion, TEXT, RETOS, estrellasReto } from '../pelota/rules.js';
import { openFicha } from '../pelota/ficha.js';
import { tusCualidades, tuPelotari, entrenosHoy } from './pelotariProgreso.js';
import { cssMisiones, hechasHoy, hoyHtml, logrosHtml, misionesHoy, pestanas, vivoLogros } from './misionesPanel.js';
import { pelotariCard, CARTA_ALTO, anchoCarta, escudoDe } from '../ui/sportCard.js';
import { BOTILLEROS, botilleroDe, retratoBotillero, figuraBotillero } from '../pelota/botilleroRetrato.js';
import { hayNuevos, estiloElegido, figuraNuevo, caraDe, colorNuevo, tieneModeloNuevo, tuAspectoNuevo, figuraDeId } from '../pelota/estiloPelotari.js';
import { PILOTA } from '../web/pilota.js';
// los pelotaris del autor (src/ui/pelotariFig.js): sus nombres y sus figuras, también en las portadas del menú de pelota
// (las ilustraciones de antes de esas portadas siguen en src/assets/pelota, sin cargarse)
import { pelotariFig, pelotariSrc, RIVALES, nombreTuyo, tuAspectoId } from '../ui/pelotariFig.js';
import { estiloCara } from '../ui/caraAro.js';
import { sePuede, enchufa, imagenLogro } from '../pelota/compartir.js';
import { ultimaPortada, recuperaPortadas, portadasPanel } from './portadas.js';
import { perfilPanel, pestanasTuyo } from './perfil.js';
import { datosPortada } from './portadaCampeon.js';
import { figuraViva } from '../ui/videos.js';
import { camaraDisponible } from '../ui/camaraAR.js';
import { profile, saveProfile } from './profile.js';
import { LEVELS, esSede, hayFronton, levelById } from '../data/levels.js';
import COMARCAS from '../data/comarcas.json';
import { iconSVG } from '../ui/icons.js';
import { enCss } from '../util/tele.js';
import { afinaFotos } from '../util/nitidez.js';
import { minstd } from '../util/math.js';
import { archivaEdicion } from './rankingPelota.js';
import { ESCALONES, PUERTAS, EMPRESAS, PAREJAS_SEGUNDA, tuEmpresa, empresaDe, sorteo, puerta, estadoCircuito, cierre, frontonesDe, sedesTorneo, sedeCircuito } from './circuito.js';
import { arqDe, ARQ_REF } from '../data/frontonArq.js';
import { fotoFronton, canchaImg, canchaFoto } from '../ui/frontonFotos.js';
import { fondoSuave } from '../ui/fondoSuave.js';
import { DESTACADOS, TIPOS } from '../data/frontones.js';
import { MITICOS } from '../data/frontonesMiticos.js';
import { ESTRELLAS, estrellaDe, estrellaPorId } from '../data/estrellas.js';
import { LEYENDAS, ANTES } from '../data/leyendas.js';
import { leyendasPanel, sorteoListo, leyendasTuyas } from './leyendas.js';
import { estrellaConseguida, logroTxt, statsEstrella } from './estrellas.js';
import { vigilaNombres } from '../ui/encajaNombres.js';
import { clave, JUEGO } from '../util/clave.js';
import { miFronton, obrasHechas, hayObra } from './miFronton.js';
// (el trinquete de la casa, el inventado de cristal, lleva el nombre de cada juego)
const CASA = JUEGO === 'Herri Pilota' ? JUEGO : 'Herrizherri';
// (las imágenes de las cartas del menú de pelota, desde el 17 de noviembre de 2026: la foto de un frontón que existe
// (el Ogueta, el Beotibar, el trinquete de Elizondo, Nazar, Areso, Marañón...) calcada tal cual con Higgsfield, sin
// publicidad, letras ni gente, con uno de los pelotaris del autor dentro, de brazos cruzados y al tamaño de un chico de
// doce años en ese sitio. El autor: «calques tal cual, centímetro a centímetro, fotografías» y, para las portadas,
// «frontones grandes, frontones cubiertos». Una por campeonato y por opción; la figura ya va en la imagen, sin la de
// encima. Fotos, autores y licencias en assets/pelota/fondos/LICENCIAS.md)
const FONDOS = Object.fromEntries(Object.entries(import.meta.glob('../assets/pelota/fondos/*.webp', { eager: true, query: '?url', import: 'default' }))
  .map(([k, u]) => [k.split('/').pop().replace('.webp', ''), u]));
// (las mismas, mayores: 1280 px en media/ y 2048 px en hd/. No se cargan al abrir: el carrusel pide la que hace falta
// para la portada de delante según lo grande que se vea, ver «LA IMAGEN NÍTIDA» en carrusel3d.js. Las tres salen de la
// misma imagen de 2048 px, regenerada el 18 de noviembre de 2026 a partir de la aprobada; el autor: «no me vale que
// apañes las imágenes. Si hace falta, genéralas de nuevo»)
const porNombre = (g) => Object.fromEntries(Object.entries(g).map(([k, u]) => [k.split('/').pop().replace('.webp', ''), u]));
const FONDOS_M = porNombre(import.meta.glob('../assets/pelota/fondos/media/*.webp', { eager: true, query: '?url', import: 'default' }));
const FONDOS_HD = porNombre(import.meta.glob('../assets/pelota/fondos/hd/*.webp', { eager: true, query: '?url', import: 'default' }));
// (y las de 4096 px, uhd/, para las pantallas grandes de ordenador; el autor, 29 nov 2026: «en la versión escritorio las
// imágenes de manomanista, 4,5, parejas y demás no tienen calidad… se pixela». El pelotari mide unos 400 px de alto dentro
// de la de 2048 y la portada de delante lo agranda hasta 800 o más: en estas, la zona del pelotari está reconstruida al
// cuádruple con Real-ESRGAN (el modelo libre realesr-general-x4v3) y el resto, ampliado; solo las pide la de delante)
const FONDOS_UHD = porNombre(import.meta.glob('../assets/pelota/fondos/uhd/*.webp', { eager: true, query: '?url', import: 'default' }));
const nitida = (k) => { const l = [FONDOS_M[k] && `${FONDOS_M[k]} 1280`, FONDOS_HD[k] && `${FONDOS_HD[k]} 2048`, FONDOS_UHD[k] && `${FONDOS_UHD[k]} 4096`].filter(Boolean); return l.length ? ` data-nitida="${l.join(',')}" data-ancho="896"` : ''; };
// (y en los bloques del menú —Jugar, Campeonatos—, que en el ordenador ocupan mucho más que en el móvil: las mismas mayores, para util/nitidez.js,
// que solo pide la que hace falta para lo que mide el bloque. ya: el ancho de la que lleva puesta. El autor, 22 dic 2026: «salen todas pixeladas»)
const nit = (k, ya = 896) => { const l = [FONDOS_M[k] && `${FONDOS_M[k]} 1280`, FONDOS_HD[k] && `${FONDOS_HD[k]} 2048`, FONDOS_UHD[k] && `${FONDOS_UHD[k]} 4096`].filter(q => q && +q.split(' ').pop() > ya); return l.length ? ` data-nit="${l.join(',')}" data-ancho="${ya}"` : ''; };
// dónde está la figura en cada portada (fracciones del cuadrado de 2048 px en que se dibujó): el centro de lado y de la
// cabeza a los pies, medido con regla sobre cada ilustración (19 de noviembre de 2026). Con eso, encuadre() acerca la imagen para que la figura llene la
// portada de arriba abajo, centrada de lado y con los pies justo por encima del nombre. El autor, 17 de noviembre de
// 2026: «que se vea más al pelotari o a la pelotari, no tanto fondo; y cuadra los pelotaris en la imagen». Antes se veía
// la ilustración entera, con la figura pequeña en medio del frontón
// (12 dic 2026: en las portadas que ya llevan al pelotari nuevo —un adulto, un 20 % más alto que el chico de antes, con los pies en el
// mismo sitio— la cabeza queda más arriba: medidas de nuevo con tools/portada-pelotari.py. investigacion/pelotaris-nuevos/PORTADAS.md;
// 17 dic 2026, las doce que faltaban —los campeonatos y las ferias—, el autor: «En campeonatos se mantienen imágenes antiguas»)
const FIGURA = { camara: [0.498, 0.472, 0.931], coleccion: [0.513, 0.443, 0.937], comarcas: [0.522, 0.595, 0.935], cuatro: [0.523, 0.367, 0.776],
  fiestas: [0.493, 0.581, 0.982], frontones: [0.537, 0.542, 0.983], gran: [0.49, 0.609, 0.912], invierno: [0.652, 0.523, 0.75], libre: [0.704, 0.451, 0.735],
  mano: [0.484, 0.559, 0.812], parejas: [0.498, 0.51, 0.931], promesas: [0.497, 0.512, 0.9826], retos: [0.468, 0.549, 0.917], trinquete: [0.512, 0.413, 0.93], valles: [0.545, 0.583, 0.945],
  // (las cinco ferias de verdad y la de Pelota en casa, rehechas el 2 dic 2026 con el pelotari en el estilo de las demás —el
  // autor: «los estilos y tamaños de personajes y de morfología no es igual en todos los carteles. Me gustan más estilos más
  // realistas como en comarcas o retos… todas deben ser iguales»—; las ferias, 2 dic 2026, hechas ya en vertical, 2 × 3, con suelo de sobra bajo los pies, y medidas así: el
  // autor, «hay que generar las nuevas portadas de los nuevos torneos… frontones vacíos… máxima calidad y definición para
  // pantallas grandes» y «todas las imágenes del juego deben ir en 4k»)
  sanfermin: [0.458, 0.241, 0.898], blanca: [0.478, 0.176, 0.875], semanagrande: [0.488, 0.132, 0.867], astenagusia: [0.484, 0.218, 0.936], sanmateo: [0.485, 0.184, 0.882] };
// LAS PORTADAS AMPLIADAS POR ABAJO (19 de noviembre de 2026; el autor, con el carrusel en el iPhone: «los personajes no
// están cerrados en las cards»). En diez de las quince la figura tenía los pies pegados al borde de abajo de la imagen:
// no quedaba suelo debajo para subirla y los pies acababan tapados por el nombre. A esas se les pintó con Higgsfield
// (gpt_image_2_6, con la imagen aprobada de referencia) el suelo que seguía hacia la cámara, y encima va la original,
// tal cual: ahora miden 2048 × 2560 (alto 1,25 veces el ancho) y lo de arriba es la imagen de siempre
const AMPLIADA = new Set(['camara', 'coleccion', 'comarcas', 'fiestas', 'frontones', 'gran', 'parejas', 'retos', 'trinquete', 'valles']);
// (y la de Promesas, ampliada por arriba y por abajo el 19 de noviembre de 2026, por la noche, para que su pelotari quepa
// del mismo tamaño y en el mismo sitio que los demás: mide 2048 × 2542; su figura, ya medida en la imagen nueva)
// (y cuatro con más suelo bajo los pies —17 dic 2026, tools/portada-suelo.py—: la de Pelota en casa, la de Entreno, la de Frontones y
// la de Pelotaris, para que en las cartas anchas del móvil su pelotari salga igual que los demás y no más abajo)
const ALTO = { camara: 1.5, promesas: 1.5, frontones: 1.5, coleccion: 1.5, sanfermin: 1.5, blanca: 1.5, semanagrande: 1.5, astenagusia: 1.5, sanmateo: 1.5 };
// TODOS DEL MISMO TAMAÑO Y EN EL MISMO SITIO (19 de noviembre de 2026; el autor: «todos los jugadores deben tener el mismo
// tamaño y estar en la misma posición, centrado en la tarjeta»). Antes, las tres con la figura más pequeña en su imagen
// (el Invierno, el Manomanista y la de Pelota en casa) no se acercaban más de un límite y su pelotari salía menor que los
// demás, y en las cartas con el nombre en dos líneas los pies subían. Ahora la figura de todas va de la cabeza, un 7 %
// por debajo del borde de arriba, a los pies, a la misma altura en todas (PIE_PORTADA, por encima del nombre aunque ocupe
// dos líneas), y en el centro de lado. Las portadas grandes (media/ y hd/, ver nitida) dan para acercarse así
export const PIE_PORTADA = 0.69;
/** El tamaño y la posición del fondo para encuadrar la figura de la portada k en una carta de proporción ar (alto /
 * ancho). pie: a qué altura de la carta van los pies (la misma en todas las portadas, PIE_PORTADA). */
export function encuadre(k, ar = 4 / 3, pie = PIE_PORTADA) {
  const f = FIGURA[k]; if (!f) return null;
  const ia = ALTO[k] || (AMPLIADA.has(k) ? 1.25 : 1), cx = f[0], y0 = f[1] / ia, y1 = f[2] / ia, hf = y1 - y0;
  // (lo que se ve de la imagen, en fracción de su alto: la figura, desde un 7 % por debajo del borde de arriba hasta los pies)
  const hc = Math.min(0.98, hf / (pie - 0.07)), wc = hc * ia / ar;
  const L = Math.min(Math.max(cx - wc / 2, 0), 1 - wc), T = Math.min(Math.max(y1 - hc * pie, 0), 1 - hc);
  return { size: `${(100 / wc).toFixed(1)}% auto`, pos: `${(wc < 1 ? L / (1 - wc) * 100 : 50).toFixed(1)}% ${(hc < 1 ? T / (1 - hc) * 100 : 50).toFixed(1)}%` };
}
/** Lo más arriba que pueden ir los pies en una carta de proporción ar sin que a la portada k le falte foto: por debajo (el suelo
 * que queda bajo los pies) o por los lados (al acercarla, que siga cubriendo el ancho de la carta). Para poner a todos los de una
 * fila con los pies a la misma altura: la de la carta que lo pida más abajo (el autor, 17 dic 2026: «Vigila las escalas. Que sean
 * todos iguales. Y centrados en todos los dispositivos»). */
export function pieMinimo(k, ar) {
  const f = FIGURA[k]; if (!f) return 0;
  const ia = ALTO[k] || (AMPLIADA.has(k) ? 1.25 : 1), y1 = f[2] / ia, hf = (f[2] - f[1]) / ia, r = (1 - y1) / hf;
  // (por los lados, con sitio para poner al pelotari justo en el centro aunque no esté en el centro de su foto)
  return Math.max((1 + 0.07 * r) / (1 + r), 0.07 + hf * ia / (ar * 2 * Math.min(f[0], 1 - f[0])));
}
// (el idioma, el que marca la página: en euskera, «eu»)
const isEU = () => typeof document !== 'undefined' && document.documentElement?.lang === 'eu';
/** Las cualidades de un pelotari del torneo y sus golpes preferidos (los de los torneos guardados antes sin golpes se
 *  rehacen: salen del nombre y del nivel, siempre los mismos). */
export const statsOf = (p) => p.st?.style ? p.st : (p.st = pelotariStats(`${p.name} ${p.town}`, p.lv || 2));

const KEY = clave('torneo-v1');
// las rondas de cada formato (liga: la jornada de la liguilla; ko8, el cuadro de antes, de ocho)
const LIGA = (n, target) => Array.from({ length: n }, (_, j) => ({ name: `Liguilla · jornada ${j + 1}`, target, liga: j }));
const FORMATS = {
  ko8: [{ name: 'Cuartos de final', target: 5 }, { name: 'Semifinales', target: 5 }, { name: 'Final', target: 7 }],
  ko16: [{ name: 'Octavos de final', target: 5 }, { name: 'Cuartos de final', target: 6 }, { name: 'Semifinales', target: 7 }, { name: 'Final', target: 9 }],
  grupos16: [...LIGA(3, 5), { name: 'Cuartos de final', target: 6 }, { name: 'Semifinales', target: 7 }, { name: 'Final', target: 9 }],
  liga8: [...LIGA(7, 5), { name: 'Semifinales', target: 7 }, { name: 'Final', target: 9 }],
};
const FMT = { mano: 'ko16', cuatro: 'grupos16', parejas: 'liga8' };
// (las reglas de cada campeonato: mano a mano en toda la cancha, hasta el 4½ o por parejas)
export const reglaDe = (kind) => KINDS[kind]?.base || kind;
/** Las rondas del torneo: [{ name, target, liga? }] */
export const planOf = (T) => FORMATS[T.fmt] || FORMATS.ko8;
const NAMES = RIVALES;   // (21 chicos y chicas, cada uno con su figura)
const TOWNS = ['Leitza', 'Lesaka', 'Elizondo', 'Altsasu', 'Lekunberri', 'Aoiz', 'Sangüesa', 'Estella-Lizarra', 'Tafalla', 'Olite', 'Tudela', 'Puente la Reina', 'Viana', 'Lumbier', 'Doneztebe', 'Irurtzun'];
// (los campeonatos guardados de antes llevaban tu sitio con «Tú» de nombre: al leerlos, el de tu pelotari. El autor, 16 dic 2026: «No se
// llamará tú, se llamará X, como se llame el jugador»; ui/pelotariFig.js, nombreTuyo)
const sinTu = (A) => { try { const re = /^(tú|tu|zu)$/i, n = nombreTuyo(); for (const T of Object.values(A || {})) for (const q of T?.players || []) if (q?.you) {
  if (re.test(String(q.name || '').trim())) q.name = n; if (Array.isArray(q.mates)) { q.mates = q.mates.map(m => re.test(String(m || '').trim()) ? n : m); if (q.mates.length) q.name = q.mates.join(' · '); } } } catch (e) { /* tal cual */ } return A; };
// (hasta el 21 dic 2026 las leyendas eran pelotaris de verdad: en los torneos guardados, el tuyo y los rivales que fueran una
// pasan a la inventada de su fila, data/leyendas.js)
const nuevaLey = (q) => { const n = q?.name && ANTES[String(q.name).toLowerCase()]; if (n) { q.name = n; if (q.estrella) q.estrella = ANTES[q.estrella] || q.estrella; } };
const pasaLeyendas = (A) => { for (const T of Object.values(A || {})) { nuevaLey(T?.yo); for (const q of T?.players || []) nuevaLey(q); } return A; };
const loadAll = () => { try { return pasaLeyendas(sinTu(JSON.parse(localStorage.getItem(KEY) || '{}') || {})); } catch (e) { return {}; } };
const keyOf = (comarca, kind) => kind === 'mano' || !kind ? comarca : comarca + ':' + kind;
/** Los cuatro campeonatos de pelota de cada comarca, como los de los profesionales: el Manomanista (mano a mano, en toda la
 *  cancha), el de Parejas (delantero y zaguero), el del Cuatro y Medio (mano a mano hasta la raya del 4 y medio) y el de
 *  Trinquete (mano a mano, entre cuatro paredes) */
export const KINDS = {
  mano: { name: 'Manomanista', full: 'Campeonato Manomanista', k: 'Individual' },
  parejas: { name: 'Parejas', full: 'Campeonato de Parejas', k: 'Por parejas' },
  cuatro: { name: 'Cuatro y Medio', full: 'Campeonato del Cuatro y Medio', k: 'Hasta el 4½' },
  // el del trinquete, otro de los de cada comarca, como el Manomanista y el del 4½ (el autor, 15 de noviembre de 2026: «el
  // trinquete tiene que ser un campeonato más»; antes, «Torneo de Trinquete», uno solo para Navarra y de ocho, al final de
  // los inventados). Dieciséis por eliminatorias, como el Manomanista, en los trinquetes del juego (trinqueteDe): octavos y
  // cuartos en el de Elizondo, semifinales en el de Lekunberri y la final en uno de los dos modernos, un año en cada uno
  trinquete: { name: 'Trinquete', full: 'Campeonato de Trinquete', k: 'Cuatro paredes', base: 'mano', fmt: 'ko16', trinquete: true,
    como: { es: `dieciséis pelotaris mano a mano en trinquete, la cancha cerrada por cuatro paredes: la de la derecha también vale. A la izquierda, la red y el tejadillo: a la red es falta y la que cae al tejadillo rueda y sigue viva. Octavos a 5 tantos y cuartos a 6 en el trinquete de Elizondo, semifinales a 7 en el de Lekunberri y la final, a 9, en uno de los dos trinquetes modernos del juego: un año en el ${CASA}, con la pared derecha de cristal, y otro en el Beltza, oscuro y con balcones de cristal.`, eu: `hamasei pilotari buruz buru trinketean, lau paretak itxitako kantxan: eskuinekoak ere balio du. Ezkerrean, sarea eta teilatua: sarera falta da, eta teilatura erortzen dena jiraka doa eta bizirik jarraitzen du. Final-zortzirenak 5 tantora eta final-laurdenak 6ra Elizondoko trinketean, finalaurrekoak 7ra Lekunberrikoan eta finala, 9ra, jokoko bi trinkete berrietako batean: urte batean ${CASA}n, eskuineko horma kristalezkoarekin, eta hurrengoan Beltzan, iluna eta kristalezko balkoiekin.` } },
  // LOS TORNEOS DEL CIRCUITO (30 nov 2026, game/circuito.js): cortos, por eliminatorias, cada ronda en un frontón de verdad
  // distinto, a sorteo entre los de tu escalón (la final, en el del pueblo que da nombre al torneo), contra los pelotaris
  // que tienes más cerca en el escalafón. Su nombre, sus frontones y lo que vale se apuntan en cada torneo (T.nombre,
  // T.sedes, T.sedeId, T.vale) y aquí se ponen al cargarlo y al pasar de ronda (ponCircuito)
  circuito: { name: 'Circuito', full: 'Torneo del Circuito', k: 'Clasificatorio', base: 'mano', fmt: 'ko8', lv: 0, global: true, circuito: true, donde: 'Navarra',
    como: { es: 'un torneo del Circuito: por eliminatorias, mano a mano en toda la cancha, y cada ronda en un frontón distinto de tu escalón, a sorteo: la final, en el del pueblo que da nombre al torneo. Cuanto más lejos llegues, más puntos para subir en el escalafón, y con los puntos se abren frontones mejores. Todo el Circuito es de segunda: arriba del todo está el Manomanista de Segunda, y quien lo gana ficha por una empresa y juega en primera los grandes campeonatos.', eu: 'Zirkuituko txapelketa bat: kanporaketaz, buruz buru kantxa osoan, eta kanporaketa bakoitza zure mailako frontoi desberdin batean, zozketaz: finala, txapelketari izena ematen dion herrikoan. Zenbat eta urrunago iritsi, orduan eta puntu gehiago sailkapenean igotzeko, eta puntuekin frontoi hobeak irekitzen dira. Zirkuitu osoa bigarren mailakoa da: goian-goian Bigarren mailako Buruz Burukoa dago, eta irabazleak enpresa batekin sinatzen du eta lehen mailan jokatzen ditu txapelketa handiak.' } },
  // los inventados para el juego, con más txapelas que ganar (noviembre de 2026): base, las reglas (mano a mano en toda
  // la cancha o hasta el 4½); fmt, el formato; lv, cuánto más fuertes o flojos son los rivales; global, uno solo para
  // toda Navarra en vez de uno por comarca; como, su «Cómo funciona»
  fiestas: { name: 'Torneo de Fiestas', full: 'Torneo de Fiestas', k: 'Mano a mano · 8', base: 'mano', fmt: 'ko8', lv: 0,
    como: { es: 'ocho pelotaris mano a mano, como en las fiestas del pueblo: cuartos y semifinales a 5 tantos y final a 7. Corto y rápido, para una tarde.', eu: 'zortzi pilotari buruz buru, herriko jaietan bezala: final-laurdenak eta finalerdiak 5 tantora eta finala 7ra. Laburra eta azkarra, arratsalde baterako.' } },
  valles: { name: 'Desafío de los Valles', full: 'Desafío de los Valles', k: 'Liguilla y cuadro', base: 'mano', fmt: 'grupos16', lv: 0.3,
    como: { es: 'dieciséis pelotaris mano a mano, en toda la cancha. Primero, la liguilla: cuatro grupos de cuatro, tres jornadas a 5 tantos. Los dos primeros de cada grupo pasan a cuartos (a 6), semifinales (a 7) y la final, a 9, en el frontón Labrit de Iruña.', eu: 'hamasei pilotari buruz buru, kantxa osoan. Lehenik, ligaxka: lauko lau multzo, hiru jardunaldi 5 tantora. Multzo bakoitzeko lehen biak final-laurdenetara (6ra), finalerdietara (7ra) eta finalera, 9ra, Iruñeko Labrit frontoian.' } },
  invierno: { name: 'Copa de Invierno', full: 'Copa de Invierno del Cuatro y Medio', k: 'Hasta el 4½ · 8', base: 'cuatro', fmt: 'ko8', lv: 0.2,
    como: { es: 'ocho pelotaris mano a mano en el Cuatro y Medio, en los frontones cubiertos del invierno: la pelota no puede botar más allá de la raya del 4 y medio. Cuartos y semifinales a 5 tantos y final a 7.', eu: 'zortzi pilotari buruz buru lau t’erdian, neguko frontoi estalietan: pilotak ezin du lau eta erdiko marratik haratago bote egin. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra.' } },
  promesas: { name: 'Promesas del 4½', full: 'Torneo de Promesas del Cuatro y Medio', k: 'Para empezar', base: 'cuatro', fmt: 'ko8', lv: -0.9,
    como: { es: 'ocho pelotaris que empiezan, mano a mano en el Cuatro y Medio: la pelota no puede botar más allá de la raya del 4 y medio. Cuartos y semifinales a 5 tantos y final a 7. El mejor para estrenarse.', eu: 'hasten ari diren zortzi pilotari, buruz buru lau t’erdian: pilotak ezin du lau eta erdiko marratik haratago bote egin. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra. Estreinatzeko onena.' } },
  comarcas: { name: 'Campeonato de Comarcas', full: 'Campeonato de Comarcas', k: 'Por tu comarca', base: 'mano', fmt: 'ko8', lv: 0.6, global: true, comarcas: true,
    como: { es: 'cada pelotari juega por su comarca: tú, por la tuya, contra los campeones de otras siete comarcas de Navarra. Mano a mano: cuartos y semifinales a 5 tantos y la final, a 7, en el frontón Labrit de Iruña.', eu: 'pilotari bakoitzak bere eskualdearen alde jokatzen du: zuk, zurearen alde, Nafarroako beste zazpi eskualdetako txapeldunen aurka. Buruz buru: final-laurdenak eta finalerdiak 5 tantora eta finala, 7ra, Iruñeko Labrit frontoian.' } },
  // LAS FERIAS DE VERDAD, una por territorio, en su frontón mítico y con rivales de allí (el autor, 28 nov 2026: «abrirnos a
  // País Vasco y La Rioja», «buscar los campeonatos más importantes, como San Mateo»): feria, la marca; donde, el
  // territorio (en el rótulo de la txapela); sede, el frontón donde se juega entera (data/frontonesMiticos.js, o el Labrit);
  // pueblos, de dónde son los rivales. Mano a mano (base mano) o hasta el 4½ (base cuatro)
  sanfermin: { name: 'San Fermín', full: 'Torneo de San Fermín', k: 'Iruña · julio', base: 'cuatro', fmt: 'ko8', lv: 0.8, global: true, feria: true, donde: 'Navarra', sede: 'labrit',
    como: { es: 'el de las fiestas de Pamplona, en julio: ocho pelotaris mano a mano en el Cuatro y Medio, en el Labrit. Cuartos y semifinales a 5 tantos y la final, a 7.', eu: 'Iruñeko jaietakoa, uztailean: zortzi pilotari buruz buru lau eta erdian, Labriten. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra.' } },
  blanca: { name: 'La Blanca', full: 'Torneo de la Blanca', k: 'Vitoria-Gasteiz · agosto', base: 'mano', fmt: 'ko8', lv: 0.7, global: true, feria: true, donde: 'Álava', sede: 'ogueta',
    pueblos: ['Vitoria-Gasteiz', 'Laudio', 'Amurrio', 'Agurain', 'Oion', 'Laguardia', 'Artziniega', 'Dulantzi', 'Legutio', 'Zuia'],
    como: { es: 'el de las fiestas de Vitoria, del 5 al 8 de agosto: ocho pelotaris de Álava mano a mano en el Ogueta. Cuartos y semifinales a 5 tantos y la final, a 7.', eu: 'Gasteizko jaietakoa, abuztuaren 5etik 8ra: Arabako zortzi pilotari buruz buru Oguetan. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra.' } },
  semanagrande: { name: 'Semana Grande', full: 'Torneo de la Semana Grande', k: 'Donostia · agosto', base: 'mano', fmt: 'ko8', lv: 0.8, global: true, feria: true, donde: 'Gipuzkoa', sede: 'atano-iii',
    pueblos: ['Donostia', 'Eibar', 'Tolosa', 'Azpeitia', 'Zarautz', 'Hernani', 'Beasain', 'Oñati', 'Bergara', 'Amezketa', 'Errenteria', 'Irun', 'Ordizia', 'Legazpi', 'Zumaia', 'Lazkao'],
    como: { es: 'el de la Semana Grande de Donostia, en agosto: ocho pelotaris de Gipuzkoa mano a mano en el Atano III. Cuartos y semifinales a 5 tantos y la final, a 7.', eu: 'Donostiako Aste Nagusikoa, abuztuan: Gipuzkoako zortzi pilotari buruz buru Atano III.ean. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra.' } },
  astenagusia: { name: 'Aste Nagusia', full: 'Torneo de Aste Nagusia', k: 'Bilbao · agosto', base: 'cuatro', fmt: 'ko8', lv: 0.8, global: true, feria: true, donde: 'Bizkaia', sede: 'bizkaia',
    pueblos: ['Bilbao', 'Gernika', 'Markina', 'Durango', 'Bermeo', 'Getxo', 'Barakaldo', 'Lekeitio', 'Ondarroa', 'Mungia', 'Amorebieta', 'Elorrio', 'Balmaseda', 'Basauri', 'Ermua', 'Igorre'],
    como: { es: 'el de Aste Nagusia de Bilbao, en agosto: ocho pelotaris de Bizkaia mano a mano en el Cuatro y Medio, en el frontón Bizkaia. Cuartos y semifinales a 5 tantos y la final, a 7.', eu: 'Bilboko Aste Nagusikoa, abuztuan: Bizkaiko zortzi pilotari buruz buru lau eta erdian, Bizkaia frontoian. Final-laurdenak eta finalerdiak 5 tantora eta finala 7ra.' } },
  sanmateo: { name: 'San Mateo', full: 'Feria de San Mateo', k: 'Logroño · septiembre', base: 'mano', fmt: 'ko16', lv: 0.9, global: true, feria: true, donde: 'La Rioja', sede: 'adarraga',
    pueblos: ['Logroño', 'Calahorra', 'Haro', 'Arnedo', 'Nájera', 'Alfaro', 'Santo Domingo', 'Ezcaray', 'Tricio', 'Baños de Río Tobía', 'Lardero', 'Villamediana', 'Cervera', 'Autol', 'Pradejón', 'Fuenmayor'],
    como: { es: 'la feria de Logroño, en septiembre: dieciséis pelotaris de La Rioja mano a mano en el Adarraga. Octavos a 5 tantos, cuartos a 6, semifinales a 7 y la final, a 9.', eu: 'Logroñoko azoka, irailean: Errioxako hamasei pilotari buruz buru Adarragan. Final-zortzirenak 5 tantora, laurdenak 6ra, finalerdiak 7ra eta finala 9ra.' } },
  gran: { name: 'Gran Txapela de Navarra', full: 'Gran Txapela de Navarra', k: 'El acontecimiento del año', base: 'mano', fmt: 'ko16', lv: 1, global: true, evento: true,
    como: { es: 'el acontecimiento del año: los dieciséis mejores pelotaris de toda Navarra, mano a mano por eliminatorias. Octavos a 5 tantos, cuartos a 6, semifinales a 7 y la gran final, a 9, en el frontón Labrit de Iruña lleno hasta arriba. Una sola txapela para todo el viejo reino.', eu: 'urteko gertaera handia: Nafarroa osoko hamasei pilotari onenak, buruz buru kanporaketetan. Final-zortzirenak 5 tantora, final-laurdenak 6ra, finalerdiak 7ra eta final handia, 9ra, Iruñeko Labrit frontoian, beteta. Txapela bakarra erresuma zahar osorako.' } },
};
/** Los campeonatos inventados, en el orden del menú (el acontecimiento del año, el primero) */
// (las ferias de verdad, detrás del acontecimiento del año; fuera del menú el Torneo de Fiestas, el Desafío de los Valles y la
// Copa de Invierno, para que no haya tantos: el autor, 28 nov 2026. Sus guardados siguen valiendo)
export const EXTRA = ['gran', 'sanfermin', 'blanca', 'semanagrande', 'astenagusia', 'sanmateo', 'comarcas', 'promesas'];
/** La final del Torneo de Trinquete, desde el 15 de noviembre de 2026: un trinquete moderno, inventado para el juego, como
 *  los de las dos fotos que pasó el autor después de las del de Elizondo: las paredes azules con sus rayas blancas, la
 *  pared derecha de cristal con la grada detrás y la galería oscura bajo el tejadillo. No está en el catálogo de los
 *  frontones de verdad (data/frontones.js) ni en «Frontones»: solo es la sede de la final */
export const TRINQ_FINAL = { id: 'herrizherri-trinquete', nombre: `Trinquete ${CASA}`, lugar: 'Navarra', comarca: 'pamplona', tipo: 'trinquete', cubierto: true, moderno: true, inventado: true, cancha: 'herrizherri-trinquete',
  texto: 'Un trinquete moderno, inventado para el juego: las paredes azules y la pared derecha de cristal, con la grada del público detrás. Aquí se juega la final del Torneo de Trinquete.' };
/** El otro trinquete moderno del juego, también inventado: el Trinquete Beltza, oscuro, como el de Baiona de la segunda foto
 *  (Trinquet Moderne): las paredes casi negras, el tejadillo y el tambor verdes y los balcones de cristal con el pasamanos
 *  rojo encima de las dos paredes. Sin el xilo, el agujero del frontis de los de Iparralde: en Navarra no se juega */
export const TRINQ_BELTZA = { id: 'beltza-trinquete', nombre: 'Trinquete Beltza', lugar: 'Navarra', comarca: 'pamplona', tipo: 'trinquete', cubierto: true, beltza: true, inventado: true, cancha: 'beltza-trinquete',
  texto: 'Otro trinquete moderno del juego, oscuro, con el tejadillo verde y balcones de cristal a los dos lados. Un año de cada dos, la final del Torneo de Trinquete es aquí.' };
/** Los dos trinquetes inventados, al final de «Frontones» */
export const TRINQ_JUEGO = [TRINQ_FINAL, TRINQ_BELTZA];
/** El trinquete de cada ronda del Torneo de Trinquete: los dos de verdad del juego (data/frontones.js), el de Elizondo
 *  para los cuartos y el de Lekunberri para las semifinales, y la final en el moderno, TRINQ_FINAL. El de Sangüesa es del
 *  siglo XVI y ya no existe */
export const trinqueteDe = (T, m) => m?.round === 'Final' ? ((T?.edition || 1) % 2 ? TRINQ_FINAL : TRINQ_BELTZA) : DESTACADOS.find(f => f.id === (/^Semi/.test(m?.round || '') ? 'lekunberri' : 'elizondo-trinquete'));
// (y el campeonato acabado, también en el ranking de pelotaris, que guarda todas las ediciones: rankingPelota.js)
const save = (T) => { try { const all = loadAll(); all[keyOf(T.comarca, T.kind)] = T; localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* sin guardado */ } if (T.done) archivaEdicion(T); };
/** Las cualidades de cada uno de una pareja (i = 0 el delantero, 1 el zaguero). */
export const mateStats = (p, i) => (p.mst ||= [])[i]?.style ? p.mst[i] : (p.mst[i] = pelotariStats(`${p.mates[i]} ${p.town}`, p.lv || 2));
const clamp01 = (v) => Math.max(0.1, Math.min(0.9, v));

/** Los torneos guardados, sin crear ninguno (para el resumen del inicio: el menú de pelota crea los dos de la comarca al
 *  abrirse, así que solo cuentan los que ya tienen alguna ronda jugada o alguna txapela). */
export function torneosGuardados() { return Object.values(loadAll()).filter(T => T?.players?.length && (T.past?.length || T.txapelas || T.edition > 1)); }
/** Tus temporadas como pelotari: cada campeonato que se acaba (lo ganes o no) es una más. Con ellas se decide quién viste
 *  de colorado en cada partido: el que debutó antes */
export function tusTemporadas() { return Object.values(loadAll()).reduce((n, T) => n + (T?.players?.length ? Math.max(0, (T.edition || 1) - 1) + (T.done ? 1 : 0) : 0), 0); }
/** Los colores de un partido: de colorado el que debutó antes (más temporadas; por parejas, el más veterano de cada una)
 *  y el otro de azul. rival: su nombre, como va al partido; level: el del partido. { colors: { you, rival }, seasons } */
export function coloresPartido(rival, level, rivalMate = null, partner = null) {
  const lv = levelTier(level), suyas = Math.max(temporadas(rival, lv), rivalMate ? temporadas(rivalMate, lv) : 0);
  const tuyas = Math.max(tusTemporadas(), partner ? temporadas(partner, 2) : 0);
  return { colors: tuyas > suyas ? { you: 'rojo', rival: 'azul' } : { you: 'azul', rival: 'rojo' }, seasons: { you: tuyas, rival: suyas } };
}
/** Txapelas ganadas en cada comarca: { comarca: n } */
export function txapelas() { const all = loadAll(), o = {}; for (const k in all) if (all[k]?.txapelas) { const c = k.split(':')[0]; o[c] = (o[c] || 0) + all[k].txapelas; } return o; }
// (la fuerza de un pelotari o de una pareja: el nivel y las cualidades; con ella se ordena el cuadro y se simulan los
// partidos, en los que el más completo gana más a menudo)
const one = (s) => s.fuerza + s.agilidad + s.velocidad;
const fuerza = (T, p) => p.lv * 4 + (T.kind === 'parejas' ? (one(mateStats(p, 0)) + one(mateStats(p, 1))) / 2 : one(statsOf(p)));
// todos contra todos en un grupo (el método del círculo): las jornadas, con los partidos de cada una
function jornadas(ids) {
  const arr = ids.slice(), out = [];
  for (let j = 0; j < arr.length - 1; j++) { const js = []; for (let i = 0; i < arr.length / 2; i++) js.push([arr[i], arr[arr.length - 1 - i]]); out.push(js); arr.splice(1, 0, arr.pop()); }
  return out;
}
// el cuadro de dieciséis por cabezas de serie, como en los campeonatos: tú, el primero (contra el último), y los dos más
// fuertes, cada uno en una mitad, hasta la final
const SERIE16 = [1, 16, 8, 9, 5, 12, 4, 13, 3, 14, 6, 11, 7, 10, 2, 15], SERIE8 = [1, 8, 4, 5, 3, 6, 2, 7];
/**
 * El torneo de la comarca en curso (o uno nuevo).
 * you: { name, town }; ctx: { comarca, comarcaName, towns: [{ id, name }] } (los pueblos del juego donde se juega:
 * primero los de la comarca y después los de alrededor)
 */
export function torneo(you, ctx, fresh = false, kind = 'mano') {
  // (el torneo terminado se sigue mostrando, con su campeón, hasta que se pide uno nuevo; uno de antes, de ocho, sin
  // ninguna ronda jugada, se rehace con el formato de ahora, en la misma edición)
  // (el acontecimiento del año es uno solo para toda Navarra: con su propia «comarca», y rivales de todas)
  const K = KINDS[kind] || KINDS.mano, suya = { id: ctx.comarca, name: ctx.comarcaName };
  if (K.global) ctx = { ...ctx, comarca: 'navarra', comarcaName: K.donde || 'Navarra' };   // (las ferias de fuera, con su territorio)
  const key = keyOf(ctx.comarca, kind);
  let T = loadAll()[key];
  // (un torneo guardado con menos sedes que las de ahora, de cuando eran cuatro pueblos: con las de ahora, así cada partido
  // sigue yendo a un frontón distinto; antes repetía el cubierto del mismo pueblo)
  if (T && ctx.towns?.length > (T.venues?.length || 0)) T.venues = ctx.towns;
  // (el de Parejas, abierto desde el primer día: mientras eres de segunda, rivales de tu altura —de los flojos y los medios; los fuertes, según lo vas ganando— y
  // los puntos de un Abierto de Comarca; circuito.js, PAREJAS_SEGUNDA. El que se sorteó cuando estaba con candado, sin empezar, se sortea otra vez así)
  const parSeg = kind === 'parejas' && !tuEmpresa();
  const rehacer = !!T && !T.past?.length && !T.done && (!T.fmt || (kind === 'parejas' && !!T.vale !== parSeg));
  if (T?.done && fresh) archivaEdicion(T);   // (antes de dejar sitio al nuevo: lo de esta edición queda en el ranking)
  if (T && ((T.done && fresh) || rehacer)) T = null;
  if (!T) {
    let prev = loadAll()[key];
    // (las txapelas del Torneo de Trinquete de antes, uno solo para Navarra, pasan al de la primera comarca donde se juegue
    // el campeonato nuevo, y el viejo se borra para no contarlas dos veces)
    if (!prev && kind === 'trinquete') { const all = loadAll(), v = all['navarra:trinquete']; if (v) { prev = { edition: v.edition || 1, txapelas: v.txapelas || 0 }; delete all['navarra:trinquete']; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* sin guardado */ } } }
    const ed = rehacer ? prev.edition || 1 : (prev?.edition || 0) + 1, txapelas = prev?.txapelas || 0, r = minstd(ed * 7919 + ctx.comarca.length * 31 + 13);
    // (el torneo del Circuito: su escalón, su frontón y sus rivales salen del sorteo, circuito.js)
    const SC = K.circuito ? sorteo(ed, you.name) : null;
    const fmt = SC?.fmt || K.fmt || FMT[kind] || FMT.mano, N = fmt === 'liga8' || fmt === 'ko8' ? 8 : 16;
    const miCara = caraDe(you.name, true), names = NAMES.filter(n => n !== you.name && caraDe(n) !== miCara).sort(() => r() - 0.5);   // (nadie con tu mismo nombre ni con tu misma cara)
    // rivales: de los pueblos del juego de la comarca (y de alrededor) primero; después, de otros pueblos navarros
    let towns = [...ctx.towns.map(t => ({ name: t.name, id: t.id })).filter(t => t.name !== you.town), ...TOWNS.filter(t => t !== you.town && !ctx.towns.some(x => x.name === t)).map(name => ({ name, id: null }))];
    // (por comarcas: cada rival juega por una de las otras comarcas, a suertes en cada edición; tú, por la tuya)
    if (K.comarcas) towns = COMARCAS.filter(c => c.id !== suya.id).map(c => ({ name: c.name, id: null })).sort(() => r() - 0.5);
    if (K.pueblos) towns = K.pueblos.map(name => ({ name, id: null })).sort(() => r() - 0.5);   // (las ferias de fuera: rivales de allí)
    const townOf = (i) => towns[i % towns.length];
    // nivel de 1 (flojo) a 3 (fuerte): en cada edición, algo más difíciles
    // (y en los inventados, más o menos según cada uno: K.lv, los de promesas más flojos y los del acontecimiento del año,
    // casi todos de los fuertes)
    const lvOf = () => Math.max(1, Math.min(3, 1 + Math.floor(r() * 2.2 + Math.min(ed - 1, 3) * 0.25 + (parSeg ? -0.3 : K.lv || 0))));
    let players;
    if (kind === 'parejas') {
      // parejas del mismo pueblo: delantero y zaguero; la tuya, con tu compañero (de tu pueblo)
      const pool = names.slice(), partner = pool.pop();   // (14 nombres para las parejas rivales y uno para tu compañero)
      const rivals = Array.from({ length: N - 1 }, (_, i) => { const a = pool[i * 2], b = pool[i * 2 + 1], t = townOf(i); return { id: 'p' + i, name: `${a} · ${b}`, mates: [a, b], town: t.name, townId: t.id, lv: lvOf() }; });
      players = [{ id: 'you', name: `${you.name} · ${partner}`, mates: [you.name, partner], town: you.town, lv: 2, you: true }, ...rivals];
    } else {
      // (cada pelotari de la plantilla, de su pueblo de siempre, data/pelotaris.js; en el de comarcas, por una comarca)
      const rivals = SC ? SC.rivales.slice(0, N - 1).map((q, i) => ({ id: 'p' + i, name: q.name, town: q.town, townId: ctx.towns.find(x => x.name === q.town)?.id || null, lv: q.lv })) : Array.from({ length: N - 1 }, (_, i) => { const f = !K.comarcas && !K.pueblos && fichaDe(names[i]), t = f ? { name: f.town, id: ctx.towns.find(x => x.name === f.town)?.id || null } : townOf(i); return { id: 'p' + i, name: names[i], town: t.name, townId: t.id, lv: lvOf() }; });
      players = [{ id: 'you', name: you.name, town: K.comarcas ? suya.name || you.town : you.town, lv: 2, you: true }, ...rivals];
    }
    // (de la edición anterior, para lo que cuentan los comentaristas: quién ganó la txapela y contra quién jugaste)
    const pp = prev && !rehacer ? prev.players || [] : [], pc = prev?.done ? pp[prev.champion] : null;
    const ant = pp.length ? { champ: pc ? (pc.you ? 'you' : pc.name) : null, rivals: [...new Set((prev.past || []).flatMap(R => R.matches || []).filter(m => pp[m.a]?.you || pp[m.b]?.you).map(m => pp[pp[m.a]?.you ? m.b : m.a]?.name).filter(Boolean))] } : null;
    T = { kind, fmt, comarca: ctx.comarca, comarcaName: ctx.comarcaName, venues: ctx.towns, edition: ed, txapelas, players, round: 0, matches: [], past: [], done: false, champion: null, ant };
    // (en el Circuito juegas siempre con tu pelotari: es su carrera)
    if (parSeg) T.vale = PAREJAS_SEGUNDA;
    if (SC) Object.assign(T, { cat: SC.cat, vale: SC.vale, sedeId: SC.sede.id, sedes: SC.sedes, nombre: SC.nombre, lugar: SC.lugar, elegido: true });
    // (tú, el primero; los rivales, del más fuerte al más flojo)
    const order = [0, ...players.slice(1).map((p, i) => i + 1).sort((a, b) => fuerza(T, players[b]) - fuerza(T, players[a]))];
    if (fmt === 'ko16' || fmt === 'ko8') {
      // (por eliminatorias, con los cabezas de serie repartidos: el primero y el segundo solo se ven en la final)
      const S = fmt === 'ko8' ? SERIE8 : SERIE16, s = S.map(k => order[k - 1]);
      for (let i = 0; i < S.length; i += 2) T.matches.push({ a: s[i], b: s[i + 1], s: null });
    } else {
      // la liguilla: con dieciséis, cuatro grupos de cuatro con un cabeza de serie en cada uno (tú, en el primero) y los
      // demás de los otros bombos, a suertes; con ocho parejas, todas en el mismo
      if (fmt === 'grupos16') {
        T.groups = [[], [], [], []];
        for (let b = 0; b < 4; b++) { const bombo = order.slice(b * 4, b * 4 + 4); if (b) bombo.sort(() => r() - 0.5); bombo.forEach((p, g) => T.groups[g].push(p)); }
      } else T.groups = [order.slice()];
      const js = T.groups.map(jornadas);
      T.sched = js[0].map((_, j) => js.flatMap(g => g[j]));
      T.matches = T.sched[0].map(([a, b]) => ({ a, b, s: null }));
    }
    save(T);
  }
  tuyoAlDia(T, you.name);
  // (los torneos del Circuito empezados cuando se jugaban enteros en un frontón: lo que les queda, cada ronda en uno distinto)
  if (K.circuito && !T.sedes?.length && T.sedeId && !T.done) { T.sedes = sedesTorneo(T.cat, T.sedeId, T.edition || 1, T.fmt); save(T); }
  if (K.circuito) ponCircuito(T);
  return T;
}
/** El torneo del Circuito que está en juego: su nombre, su escalón y el frontón de la ronda que toca, en su ficha
 *  (KINDS.circuito), para todo lo que los pinta (el cuadro, el cara a cara, el rótulo del partido y el de la txapela) */
export function ponCircuito(T) {
  const E = ESCALONES.find(e => e.id === T.cat) || ESCALONES[0], eu = isEU(), n = T.nombre?.[eu ? 'eu' : 'es'] || T.nombre?.es || 'Torneo del Circuito';
  // (el Manomanista de Segunda ya lleva su nombre: debajo, solo la categoría)
  const k = T.cat === 'segunda' ? (eu ? 'Bigarren maila' : 'Segunda') : eu ? E.eu : E.es;
  Object.assign(KINDS.circuito, { name: n, full: n, k, donde: T.lugar || 'Navarra', sede: sedeCircuito(T), fmt: T.fmt });
}
/** La clasificación de un grupo de la liguilla: [{ p, j, g, tf, tc }] por partidos ganados, la diferencia de tantos y
 *  los tantos a favor. */
export function clasificacion(T, g = 0) {
  const row = new Map((T.groups?.[g] || []).map(p => [p, { p, j: 0, g: 0, tf: 0, tc: 0 }]));
  for (const P of T.past) if (P.liga) for (const m of P.matches) {
    const A = row.get(m.a), B = row.get(m.b); if (!A || !B || !m.s) continue;
    A.j++; B.j++; A.tf += m.s[0]; A.tc += m.s[1]; B.tf += m.s[1]; B.tc += m.s[0]; (m.s[0] > m.s[1] ? A : B).g++;
  }
  return [...row.values()].sort((x, y) => y.g - x.g || (y.tf - y.tc) - (x.tf - x.tc) || y.tf - x.tf || x.p - y.p);
}
// los cruces de después de la liguilla: con un grupo, el primero contra el cuarto y el segundo contra el tercero; con
// cuatro, el primero de cada grupo contra el segundo de otro (los del mismo grupo, cada uno en una mitad del cuadro)
function cruces(T) {
  const st = T.groups.map((_, g) => clasificacion(T, g).map(x => x.p));
  if (st.length === 1) { const s = st[0]; return [[s[0], s[3]], [s[1], s[2]]]; }
  const [A, B, C, D] = st; return [[A[0], B[1]], [C[0], D[1]], [B[0], A[1]], [D[0], C[1]]];
}
/** Tu partido de la ronda: { rival, target, level, round, ri, liga } (o null si ya estás fuera o ha terminado). */
export function yourMatch(T) {
  if (T.done) return null;
  const m = T.matches.find(x => T.players[x.a].you || T.players[x.b].you); if (!m) return null;
  const rv = T.players[T.players[m.a].you ? m.b : m.a], R = planOf(T)[T.round], level = rv.lv >= 3 ? 'dificil' : rv.lv <= 1 ? 'facil' : 'normal';
  const o = { target: R.target, round: R.name, ri: T.round, liga: R.liga != null, level };
  // (por parejas: el delantero rival juega con su nombre y sus cualidades; con él, su zaguero, y contigo, tu compañero)
  if (T.kind === 'parejas') { const yp = T.players.find(p => p.you); return { rival: rv, pairs: true, stats: mateStats(rv, 0), mate: { name: rv.mates[1], stats: mateStats(rv, 1) }, partner: { name: yp.mates[1], stats: mateStats(yp, 1) }, ...o }; }
  return { rival: rv, stats: statsOf(rv), ...o };
}
/** Apunta tu resultado (o null si ya estás eliminado), simula el resto de la ronda y prepara la siguiente. */
export function playTorneoRound(T, you = null, rival = null) {
  const plan = planOf(T), R = plan[T.round], N = plan[T.round + 1], r = minstd(T.edition * 101 + T.round * 7);
  for (const m of T.matches) {
    const A = T.players[m.a], B = T.players[m.b];
    if ((A.you || B.you) && you != null) m.s = A.you ? [you, rival] : [rival, you];
    else {
      const tt = tantosDe(R.target), pa = clamp01(0.5 + (fuerza(T, A) - fuerza(T, B)) * 0.03), aw = r() < pa, lose = Math.floor(r() * tt * 0.85);
      m.s = aw ? [tt, lose] : [lose, tt];
    }
  }
  T.past.push({ name: R.name, matches: T.matches.map(m => ({ ...m })), ...(R.liga != null ? { liga: true } : {}) });
  if (!N) {
    const m = T.matches[0], w = m.s[0] > m.s[1] ? m.a : m.b;
    T.done = true; T.champion = w;
    if (T.players[w].you) T.txapelas = (T.txapelas || 0) + 1;
  } else {
    // (la jornada siguiente de la liguilla, los cruces al acabarla o, en las eliminatorias, los ganadores de dos en dos)
    const w = T.matches.map(m => m.s[0] > m.s[1] ? m.a : m.b), pares = [];
    for (let i = 0; i < w.length; i += 2) pares.push([w[i], w[i + 1]]);
    T.round++;
    T.matches = (N.liga != null ? T.sched[N.liga] : R.liga != null ? cruces(T) : pares).map(([a, b]) => ({ a, b, s: null }));
  }
  save(T);
  if (KINDS[T.kind]?.circuito) ponCircuito(T);   // (la ronda siguiente, en su frontón)
  return T;
}
export const youOut = (T) => !T.done && !T.matches.some(m => T.players[m.a].you || T.players[m.b].you);
/** Cómo llegas a tu partido del campeonato (m, yourMatch), para lo que cuenta Edurne entre tanto y tanto (pelota/comenta.js,
 *  las frases est-*): tu primera final, que defiendes la txapela de la edición pasada, la revancha contra uno de entonces,
 *  que el campeón del año pasado ya cayó, que no has perdido ninguno, que vas primero de tu grupo o que en la última jornada
 *  de la liguilla ya solo vale ganar, que vienes de remontar o que ya tienes txapela. Si vale más de uno, uno a suertes */
export function estDe(T, m) {
  if (!T || !m) return null;
  const yo = T.players.findIndex(p => p.you), A = T.ant || {}, L = [];
  const mios = T.past.flatMap(R => R.matches).filter(x => x.s && (x.a === yo || x.b === yo)), gane = (x) => (x.a === yo) === (x.s[0] > x.s[1]);
  if (m.round === 'Final' && !T.txapelas) L.push('primera-final');
  if (A.champ === 'you') L.push('defiende');
  if (m.rival?.name && A.rivals?.includes(m.rival.name)) L.push('revancha');
  if (A.champ && A.champ !== 'you') { const c = T.players.findIndex(p => p.name === A.champ); if (c >= 0 && !T.matches.some(x => x.a === c || x.b === c)) L.push('campeon-fuera'); }
  if (mios.length >= 2 && mios.every(gane)) L.push('invicto');
  if (m.liga && T.groups) {
    const g = Math.max(0, T.groups.findIndex(G => G.includes(yo))), st = clasificacion(T, g), pos = st.findIndex(x => x.p === yo), j = st[pos]?.j || 0;
    const pasan = T.groups.length === 1 ? 4 : 2, quedan = (T.sched?.length || 0) - j;
    if (j >= 1 && pos === 0) L.push('lider');
    else if (quedan === 1 && pos >= pasan) L.push('obligado');
  }
  if (T.remonta && mios.length && gane(mios[mios.length - 1])) L.push('remonta');
  if (T.txapelas > 0) L.push('txapelas');
  return L.length ? L[Math.floor(Math.random() * L.length)] : null;
}

/** Lo que se sabe de los demás partidos del campeonato, para que Edurne lo cuente entre tanto y tanto (pelota/comenta.js,
 *  las frases o-*): cómo acabó otro partido de la ronda anterior (sorpresa, muy ajustado o sin historia), si el gran
 *  favorito sigue o ya ha caído, si hay otro que aún no ha perdido, que el ganador de hoy se mide al del otro partido o
 *  que la liguilla está apretada. Desde el 16 de noviembre de 2026; el autor: «también se pueden comentar otros partidos
 *  que se hayan jugado en el campeonato, cómo están otros pelotaris». Devuelve las claves que valen, sin repetir */
export function otrosDe(T, m) {
  if (!T || !m) return [];
  const yo = T.players.findIndex(p => p.you), L = [], gana = (x) => (x.s[0] > x.s[1] ? x.a : x.b), pierde = (x) => (x.s[0] > x.s[1] ? x.b : x.a);
  const ult = T.past.at(-1), otros = (ult?.matches || []).filter(x => x.s && x.a !== yo && x.b !== yo);
  if (otros.length) {
    const x = otros[Math.floor(Math.random() * otros.length)], d = Math.abs(x.s[0] - x.s[1]), w = T.players[gana(x)], l = T.players[pierde(x)];
    if (fuerza(T, w) + 3 < fuerza(T, l)) L.push('sorpresa'); else if (d <= 2) L.push('ajustado'); else if (d >= 5) L.push('claro');
  }
  // (el gran favorito: el más fuerte de los demás; si ha perdido algún partido de eliminatoria, ya ha caído)
  const fav = T.players.map((p, i) => [i, fuerza(T, p)]).filter(([i]) => i !== yo).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (fav != null && T.past.length) {
    const ko = T.past.filter(R => !R.liga).flatMap(R => R.matches).filter(x => x.s && (x.a === fav || x.b === fav));
    if (ko.some(x => pierde(x) === fav)) L.push('favorito-cae'); else if (ko.length && m.rival !== T.players[fav]) L.push('favorito-sigue');
  }
  const jugados = (i) => T.past.flatMap(R => R.matches).filter(x => x.s && (x.a === i || x.b === i));
  if (T.players.some((p, i) => i !== yo && jugados(i).length >= 2 && jugados(i).every(x => gana(x) === i))) L.push('invicto');
  if (m.liga) L.push('liguilla'); else if (m.round !== 'Final' && T.matches.length > 1) L.push('siguiente');
  return L;
}

// ---------------------------------------------------------------- pantalla: el cuadro del torneo
// Como en las retransmisiones: a la izquierda tu próximo partido con las dos cartas (tú de azul, el rival de colorado,
// con su media y sus cualidades; tocar la del rival abre su ficha) y a la derecha el cuadro, con las líneas que unen
// cada eliminatoria con la siguiente y la txapela al final. «Cómo funciona» va detrás del botón «?».
const CSS = `
.lg-card.tq-card{grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "left right" "bar right";align-items:stretch;gap:12px 16px;width:min(980px,100%)}
/* (la barra de acciones, debajo del partido, en su columna; el cuadro, a la derecha, de la cabecera abajo del todo. Antes la
   barra iba de lado a lado y le quitaba al cuadro el alto que necesitan los dieciséis: se montaba encima de la barra) */
.tq-card>.tq-top{grid-area:top}.tq-card>.tq-left{grid-area:left}.tq-card>.tq-right{grid-area:right}.lg-card.tq-card>.lg-bar{grid-area:bar}
/* (tumbado, la tarjeta a todo el alto: así cada panel sabe cuánto sitio tiene y las cartas se miden con él) */
@media (orientation:landscape){.lg-card.tq-card{height:100%}}
.tq-card>.tq-top{display:flex;align-items:center;gap:12px}.tq-top .lg-head{flex:1;min-width:0}.tq-sitio{flex:none;display:flex}
.lg-card.tq-card>.lg-bar{gap:8px}.tq-card>.lg-bar>.lg-btn{flex:1 1 0;min-width:0;padding-left:12px;padding-right:12px;white-space:nowrap}.tq-card>.lg-bar>.lg-btn.go{flex:1.7 1 0}
.tq-info{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:400 var(--fs-xl)/1 var(--f-display);cursor:pointer}
.tq-info[aria-expanded=true]{background:var(--cta);border-color:transparent}
.tq-left{display:flex;flex-direction:column;gap:8px;min-width:0}.tq-left>.tq-duel,.tq-left>.tq-banner{flex:1 1 0;min-height:0}
/* (las dos cartas y el VS, con 16 px a cada lado del VS. Sin la banda sesgada azul y rosa que iba detrás de las cartas: en el
   ordenador se veía como dos rectángulos oscuros sin sentido) */
.tq-duel{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;padding:8px 6px}.lg-card.tq-card{overflow-x:hidden}
.tq-duel .gx-card{cursor:pointer}.tq-duel button.gx-card{border:0;padding:0;background:none;font:inherit}
/* (bajo el VS, a cuántos tantos, en dos líneas y sin caja: con su caja de etiqueta era más ancho que el hueco y pisaba el borde
   de las dos cartas) */
.tq-mid{flex:none;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;min-width:56px}
.tq-mid .tq-a{max-width:5.2em;white-space:normal;text-wrap:balance;font:800 var(--fs-xs)/1.25 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;color:var(--lila)}
.tq-mid .tq-dur{appearance:none;display:flex;flex-direction:column;align-items:center;gap:3px;max-width:none;min-width:5.6em;min-height:44px;padding:6px 8px;border:1px solid rgba(255,255,255,.22);border-radius:10px;background:rgba(28,14,58,.92);color:#fff;cursor:pointer}
.tq-mid .tq-dur span{display:block;max-width:5.2em;text-wrap:balance}
.tq-mid .tq-dur u{display:block;text-decoration:none;font:800 11px/1 var(--f-cond);letter-spacing:.1em;color:#5ad1ff;white-space:nowrap}
.tq-mid .tq-dur u::after{content:'';display:inline-block;width:5px;height:5px;margin:0 0 2px 5px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.tq-mid .tq-dur:hover,.tq-mid .tq-dur:focus-visible{border-color:#5ad1ff}
.tq-mid b{font:400 var(--fs-4xl)/1 var(--f-display);background:linear-gradient(180deg,#fff,var(--rosa));-webkit-background-clip:text;background-clip:text;color:transparent;animation:gx-pop .5s cubic-bezier(.2,1.5,.4,1) .35s both}
.tq-mid small{font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--lila)}.tq-mid small.r{color:#fff;font-size:var(--fs-sm)}
.tq-where{font:600 var(--fs-sm)/1.3 var(--f-cond);letter-spacing:.04em;text-transform:uppercase;color:var(--lila);white-space:nowrap}.tq-where b{color:#fff;font-weight:800}
.tq-left .lg-btns{grid-template-columns:1fr 1.6fr}.tq-left .lg-btns>.lg-btn:only-child{grid-column:1/-1}
/* (Salir y ¡A jugar! siempre en una fila, también de pie en el móvil: antes, ahí, uno encima del otro) */
.tq-left .lg-btns .lg-btn.go{grid-column:auto}
/* (movimiento: las dos cartas flotan despacio, cada una a su ritmo; el VS late; las eliminatorias del cuadro entran columna a
   columna y las losas del menú, una tras otra. Las animaciones comunes, en futbol/liga.js) */
.tq-duel .gx-card.pop{animation:gx-pop .5s cubic-bezier(.2,1.5,.4,1) var(--d,0s) both,lg-flota 4.4s ease-in-out calc(1.2s + var(--d,0s) * 8) infinite}
.tq-mid b{animation:gx-pop .5s cubic-bezier(.2,1.5,.4,1) .35s both,lg-latido 2.6s ease-in-out 1.3s infinite}
.tq-rd .tq-m{animation:lg-sube .4s ease-out backwards}.tq-rd:nth-child(1) .tq-m{animation-delay:.3s}.tq-rd:nth-child(2) .tq-m{animation-delay:.42s}.tq-rd:nth-child(3) .tq-m{animation-delay:.54s}.tq-rd:nth-child(4) .tq-m{animation-delay:.66s}
.tq-vista button{animation:lg-pop .45s cubic-bezier(.2,1.4,.4,1) .35s backwards}.tq-vista button+button{animation-delay:.42s}
.tq-tiles>.tq-tile{animation:lg-sube .5s cubic-bezier(.2,.9,.3,1.1) backwards}.tq-tiles>.tq-tile:nth-child(2){animation-delay:.08s}.tq-tiles>.tq-tile:nth-child(3){animation-delay:.16s}.tq-tiles>.tq-tile:nth-child(4){animation-delay:.24s}.tq-tiles>.tq-tile:nth-child(n+5){animation-delay:.32s}
.tq-banner{display:flex;align-items:center;justify-content:center;gap:16px;padding:8px}.tq-bt{flex:0 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;text-align:left}.tq-banner:not(:has(.gx-card)) .tq-bt{align-items:center;text-align:center}
.tq-banner small{font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--rosa)}
.tq-banner b{font:400 var(--fs-3xl)/1 var(--f-display);text-transform:uppercase}.tq-banner p{margin:0;font:600 var(--fs-md)/1.3 var(--f-cond);color:var(--lila)}
.tq-banner .gx-card{margin:0}
.tq-right{position:relative;min-width:0;display:flex;flex-direction:column}
.tq-br{position:relative;flex:1;display:grid;grid-template-columns:repeat(var(--k1,2),minmax(0,1fr)) minmax(0,.9fr);gap:0 24px;min-height:0}
/* (el cuadro de dieciséis: cuatro columnas algo más juntas y los octavos, más finos, para que quepan los ocho partidos) */
.tq-br.k4{gap:0 14px;grid-template-columns:repeat(4,minmax(0,1fr))}.tq-br.k4 .tq-rd:first-child .tq-ms{gap:2px}
/* (las cuatro columnas del mismo ancho y cada casilla sin relleno de sobra: en el iPhone SE y de pie, los nombres de la final
   y «Txapela» se acortaban) */
.tq-br.k4 .tq-m>div{gap:3px}.tq-br.k4 .tq-m b{min-width:0}.tq-br.k4 .tq-cup{letter-spacing:.04em}
.tq-br[hidden],.tq-liga[hidden]{display:none}.tq-rd h4 .tq-c{display:none}
/* las pestañas de la liguilla y el cuadro, y la clasificación de cada grupo (los que pasan, en blanco, con la raya debajo) */
.tq-vista{display:flex;gap:6px;margin:0}
.tq-vista button{min-height:34px;padding:4px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:700 var(--fs-xs)/1.1 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.tq-vista button[aria-pressed=true]{background:var(--cta);border-color:transparent;box-shadow:0 0 12px rgba(255,43,214,.4)}
.tq-liga{flex:1;display:flex;flex-direction:column;min-height:0}
.tq-tabs{display:grid;gap:8px 12px;align-content:start}.tq-liga.g4 .tq-tabs{grid-template-columns:1fr 1fr}
/* (las tablas, a todo el alto que queda junto al partido: las filas respiran y abajo no queda un hueco. Con cuatro grupos,
   sin el puesto ni la columna J: el orden ya es el puesto y todos llevan los mismos partidos) */
.tq-liga .tq-tabs{flex:1;grid-auto-rows:minmax(0,1fr)}
/* LA CLASIFICACIÓN DE LA LIGUILLA (30 nov 2026; el autor: «esa pantalla no me terminaba de gustar, no me terminaba de
   encajar»). Antes, tablas de rejilla en letra estrecha y mayúsculas, con las filas vacías y estiradas en el ordenador. Ahora,
   con la identidad del resumen del partido (como El Circuito): cada grupo, un bloque de borde fino (el tuyo, rosa) con su
   rótulo pequeño y espaciado; dentro, filas sueltas con la cara de cada pelotari, el nombre en letra de leer y las cifras en
   la de rotular. Los que pasan llevan el puesto en verde y una raya fina debajo del último; tu fila, en rosa */
.tq-gr{--ck:#b18cff;--cols:24px 34px;--cg:clamp(6px,.8vw,12px);--av:clamp(18px,5.4vh,40px);display:flex;flex-direction:column;min-width:0;min-height:0;padding:clamp(5px,1.4vh,12px) clamp(6px,.9vw,12px);border:1px solid rgba(177,140,255,.35);border-radius:12px;background:linear-gradient(180deg,rgba(177,140,255,.1) 0%,rgba(177,140,255,0) 60%),rgba(20,9,44,.92);box-sizing:border-box}
.tq-gr.mio{--ck:#ff4fc8;border-color:rgba(255,79,200,.6);background:linear-gradient(180deg,rgba(255,79,200,.13) 0%,rgba(255,79,200,0) 60%),rgba(20,9,44,.92)}
.tq-liga.g1 .tq-gr{--cols:27px 27px 38px}
.tq-liga.g4 .tq-gr{--cg:clamp(5px,.7vw,12px)}
.tq-gr h3{display:grid;grid-template-columns:minmax(0,1fr) var(--cols);column-gap:var(--cg);align-items:baseline;margin:0 0 clamp(2px,.8vh,8px);padding:0 8px;font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--ck)}
.tq-gr h3 u{text-decoration:none;text-align:right;letter-spacing:.04em;color:#8f82b3}
.tq-gr ol{list-style:none;margin:0;padding:0;flex:1;min-height:0;display:flex;flex-direction:column}
.tq-gr li{flex:1 1 0;min-height:0;display:grid;grid-template-columns:1.3em var(--avw,var(--av)) minmax(0,1fr) var(--cols);align-items:center;column-gap:var(--cg);padding:0 8px;border-radius:8px}
.tq-gr li+li{box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.tq-gr li.corte{border-bottom:1px solid rgba(126,224,176,.55);border-radius:8px 8px 0 0}.tq-gr li.corte+li{box-shadow:none}
/* (las columnas, en píxeles y con el mismo hueco en el rótulo y en las filas: en «em», con cada letra de un tamaño, la J y la G
   caían a 30 px de sus cifras) */
/* (la letra, con jerarquía —el autor, 30 nov 2026: «diferentes tamaños… y diferentes grosores para… una mejor
   jerarquización»—: lo que manda, las victorias, grande; el nombre de los que pasan, más grueso y mayor; el puesto, la
   diferencia, los jugados y el pueblo, más pequeños y finos) */
.tq-gr li em{font:400 clamp(12px,2.9vh,15px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:normal;color:#8f82b3}.tq-gr li.q em{color:#7ee0b0}
.tq-av{display:flex;align-items:center}.tq-av i{flex:none;display:block;width:var(--av);height:var(--av);border-radius:50%;background:#2a1a52 50% 5%/200% auto no-repeat;box-shadow:0 0 0 1.5px rgba(255,255,255,.16)}
.tq-liga.g1 .tq-gr li{--avw:calc(var(--av) * 1.62)}.tq-av i+i{margin-left:calc(var(--av) * -.38)}
/* (por parejas, la cara del delantero delante y la del zaguero detrás: el autor, «el de adelante es el delantero y el de la
   parte de atrás es el zaguero») */
.tq-av i{position:relative;overflow:hidden}.tq-av i:first-child:not(:only-child){z-index:1;box-shadow:0 0 0 2px rgba(20,9,44,.95)}
/* (el nombre, entero; el pueblo, a su lado si cabe entero y, si no, no sale: se va a una segunda línea que no se ve. Con
   «…», el encaje de la letra (ui/encaje.js) lo achicaba y lo partía en dos líneas) */
.tq-nm{min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:7px;height:1.25em;overflow:hidden;font:500 clamp(12px,3.1vh,16px)/1.25 var(--f-body,'MZ Texto'),sans-serif;color:#cfc5ee}.tq-gr li.q .tq-nm{color:#fff;font-weight:700;font-size:clamp(13px,3.5vh,18px)}
.tq-nm>span{min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tq-nm small{white-space:nowrap;font-size:.76em;font-weight:400;color:#8f82b3}
.tq-gr li b{text-align:right;font:400 clamp(15px,4vh,22px)/1 var(--f-display,'MZ Display'),sans-serif;font-variant-numeric:tabular-nums;color:#fff}.tq-gr li b.j{font-size:clamp(12px,2.9vh,15px);color:#a99bd6}
.tq-gr li s{text-decoration:none;text-align:right;font:500 clamp(11px,2.7vh,14px)/1 var(--f-body,'MZ Texto'),sans-serif;font-variant-numeric:tabular-nums;color:#a99bd6}
.tq-gr li.yo{background:rgba(255,79,200,.09)}.tq-gr li.yo em,.tq-gr li.yo .tq-nm,.tq-gr li.yo b,.tq-gr li.yo s{color:#ff8ad8}.tq-gr li.yo .tq-av i{box-shadow:0 0 0 1.5px #ff8ad8}.tq-gr li.yo+li{box-shadow:none}
.tq-liga.g4 .tq-nm small{display:none}
@media (min-width:1200px) and (min-height:560px){.tq-liga.g4 .tq-nm small{display:inline}}
.tq-mid small{white-space:nowrap}.tq-mid small.r{white-space:normal;text-wrap:balance}.tq-mid small.r.nw{white-space:nowrap}
.tq-br svg.tq-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.tq-lines path{fill:none;stroke:rgba(201,178,255,.35);stroke-width:2}.tq-lines path.you{stroke:var(--fx);filter:drop-shadow(0 0 4px rgba(255,43,214,.8))}
.tq-lines path{stroke-dasharray:400;stroke-dashoffset:400;animation:tq-draw .7s ease-out .35s forwards}@keyframes tq-draw{to{stroke-dashoffset:0}}
.tq-rd{display:flex;flex-direction:column;min-width:0}
/* (la ronda y, debajo, a cuántos tantos: en una sola línea, «Cuartos de final · a 5» pisaba la columna de al lado) */
.tq-rd h4{margin:0 0 4px;font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;color:var(--lila);white-space:nowrap}.tq-rd h4 small{display:block;color:var(--lila2);font:inherit;letter-spacing:.04em}
.tq-rd.now h4{color:var(--rosa)}
/* (en los móviles más estrechos, la ronda sin «a 5»: si no, los rótulos de las columnas se pisan; los tantos van en la carta del partido) */
@media (orientation:landscape) and (max-width:760px){.tq-rd h4 small{display:none}}
.lg-match{overflow:hidden}   /* (lo que flota y late no hace desplazar la tarjeta) */
/* (móvil tumbado muy bajo, 320 a 360 px, el iPhone SE de 2016: el cuadro de dieciséis no cabe entero y se desplaza dentro
   de su panel; nunca se monta encima de la barra ni del partido) */
@media (orientation:landscape) and (max-height:360px){.tq-card .lg-ph{min-height:26px}.tq-right{overflow-y:auto;overflow-x:hidden}.tq-card>.lg-bar>.lg-btn{padding-left:8px;padding-right:8px}.tq-card>.lg-bar>.lg-btn.go{flex:1.4 1 0}}
/* (y las rondas del cuadro en una palabra, «Cuartos», «Semis»: «Cuartos de final» ocupaba dos líneas y la última
   eliminatoria se cortaba por abajo) */
@media (orientation:landscape) and (max-width:760px) and (max-height:520px){.tq-rd h4 .tq-l{display:none}.tq-rd h4 .tq-c{display:inline}.lg-card.tq-card{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}.tq-rd h4{white-space:normal;letter-spacing:.02em}.tq-duel{gap:12px}.tq-mid b{font-size:var(--fs-2xl)}
.tq-br.k4{gap:0 10px}.tq-card .tq-br.k4 .tq-m>div{padding:0 6px 0 4px}.tq-br.k4 .tq-m .you span::before{margin-right:4px}}
.tq-ms{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:4px}
/* (cada eliminatoria, del ancho de su columna: antes la casilla se ensanchaba con el nombre y los tantos quedaban fuera,
   cortados; ahora, si el nombre no cabe, se acorta él y los tantos siempre se ven) */
.tq-m{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr);overflow:hidden;background:rgba(18,5,42,.92);border:1px solid rgba(255,255,255,.08);border-radius:6px;}
.tq-m.me{background:linear-gradient(rgba(255,122,200,.24),rgba(255,122,200,.24)),rgba(18,5,42,.92)}
.tq-m>div{display:flex;align-items:center;gap:4px;padding:2px 8px;min-height:22px;font:600 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:0;text-transform:uppercase}
.tq-m>div+div{border-top:1px solid rgba(255,255,255,.08)}
.tq-m span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tq-m small{display:none}
.tq-m b{font:400 var(--fs-md)/1 var(--f-display);min-width:14px;text-align:right}
.tq-m .w{color:#fff;font-weight:800}.tq-m .w b{color:var(--rosa)}.tq-m .l{color:var(--lila2)}.tq-m .you span{color:#fff;font-weight:800}.tq-m .you span::before{content:'';display:inline-block;width:6px;height:6px;margin:0 8px 1px 0;border-radius:1px;background:var(--fx);transform:skewX(-20deg)}
.tq-m.ph>div{color:rgba(201,178,255,.4)}
.tq-fin{justify-content:center}.tq-finm{position:relative}.tq-fin .tq-cup{position:absolute;left:0;right:0;top:100%}
.tq-cup{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:8px;text-align:center;font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--lila)}
.tq-cup .ico{width:64px;height:64px;filter:drop-shadow(0 0 10px rgba(255,43,214,.5));animation:tq-float 3s ease-in-out infinite}@keyframes tq-float{50%{transform:translateY(-4px)}}
.tq-cup b{color:#fff;font:400 var(--fs-md)/1.1 var(--f-display)}
/* «Cómo funciona», al tocar «?»: una ventanita encima de la pantalla, debajo de la cabecera, entera y que se cierra al
   tocarla. Antes iba como una fila más al pie y, con la pantalla llena, se montaba encima de las tablas y los botones */
.lg-how.tq-how{position:absolute;z-index:5;left:16px;right:16px;top:64px;max-height:calc(100% - 76px);overflow-y:auto;margin:0;padding:12px 16px;border-radius:16px;background:#1c0b3a;border:1px solid rgba(255,255,255,.08);box-shadow:0 12px 32px rgba(0,0,0,.55);cursor:pointer}.lg-how.tq-how[hidden]{display:none}
.tq-txa{display:flex;align-items:center;gap:12px}.tq-txa>.ico{width:52px;height:52px;flex:none}
/* menú de pelota: losas grandes como el menú de un juego de deportes, cada una con su figura. Las figuras, del mismo alto
   en todas: la losa de la colección, con tres, algo más ancha y la del partido libre, con una, algo más estrecha; así
   salen lo más grandes posible */
.tq-tiles{display:grid;grid-template-columns:1fr 1.08fr .8fr 1.12fr;gap:12px;min-height:0}.tq-tiles.n3{grid-template-columns:1fr .8fr 1.12fr}.tq-tiles.n5{grid-template-columns:1fr 1.08fr 1fr .78fr 1.05fr}
.tq-tile{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:2px;min-height:190px;padding:12px calc(16px + 8px);border:1px solid rgba(255,255,255,.08);color:#fff;text-align:left;cursor:pointer;font:inherit;
  background:linear-gradient(160deg,var(--t1,#3b1590),var(--t2,#12052a) 75%);border-radius:8px;transition:transform .15s,border-color .15s}

.tq-tile::after{content:'';position:absolute;top:-10%;bottom:-10%;left:0;width:40%;z-index:2;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transform:translateX(-160%) skewX(-18deg);animation:gx-sweep 6s ease-in-out var(--d,0s) infinite;pointer-events:none}
.tq-tile:active{transform:scale(.97)}.tq-tile:hover{border-color:var(--rosa)}
/* (la ilustración arriba, centrada y apoyada abajo, y el texto debajo: nunca se pisan) */
.tq-tile .figs{flex:1 1 0;min-height:0;align-self:stretch;display:flex;justify-content:center;align-items:flex-end;margin:0 -8px 8px;pointer-events:none;position:relative}
/* (las figuras, todas del mismo alto en las cuatro losas: --fh, el mayor que cabe en todas, lo pone el menú. Apoyadas
   abajo y, con dos o tres, en fila al mismo paso, un tercio de su alto, con la del centro delante; nunca se salen) */
.tq-tile .figs img.pf{position:absolute;bottom:calc((100% - var(--fh,100%)) / 2);left:50%;height:var(--fh,100%);width:auto;max-width:none;transform:translateX(calc(-50% + var(--o,0) * var(--fh,0px)));transform-origin:50% 100%;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5));transition:translate .3s}
.tq-tile:hover .figs img.pf{translate:0 -3px}
.tq-tile .figs.duo img.pf:first-child{--o:-.16}.tq-tile .figs.duo img.pf:last-child{--o:.16}
.tq-tile .figs.trio img.pf:nth-child(1){--o:-.32}.tq-tile .figs.trio img.pf:nth-child(2){z-index:1}.tq-tile .figs.trio img.pf:nth-child(3){--o:.32}
.tq-tile .k{font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:var(--rosa);text-shadow:0 1px 3px rgba(0,0,0,.8);overflow-wrap:anywhere}
.tq-tile b{font:400 var(--fs-2xl)/1 var(--f-display);text-transform:uppercase;text-shadow:0 3px 0 rgba(7,2,15,.55);max-width:100%;overflow-wrap:anywhere}
.tq-tile small{font:600 var(--fs-sm)/1.2 var(--f-cond);letter-spacing:0;color:#ece4ff;text-shadow:0 1px 3px rgba(0,0,0,.9);max-width:100%}
.tq-tile.retos{--t1:#1aa6c2;--t2:#160a3e}.tq-tile.retos .k{color:#ffd166}.tq-tile.r-peloteo{--t1:#7b2ff7;--t2:#160636}.tq-tile.r-diana{--t1:#ff2bd6;--t2:#3a0b6b}.tq-tile.r-dejada{--t1:#1aa6c2;--t2:#160a3e}
/* los retos: su dibujo arriba (el frontis, la pelota y lo que hay que hacer) y sus tres estrellas */
.tq-tile .reto-fig{align-items:center}.tq-tile .reto-fig svg{width:auto;height:100%;max-width:100%;max-height:150px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.45))}
.tq-tile .reto-est{display:flex;gap:4px}.tq-tile .reto-est i{display:block;width:22px;height:22px}.tq-tile .reto-est svg{width:100%;height:100%;fill:none;stroke:#b79cff;stroke-width:1.8}.tq-tile .reto-est i.on svg{fill:#ffd166;stroke:#ffe39a}
.tq-tiles.retos3{--cw:calc((100% - 24px) / 3)}
@media (orientation:portrait){.tq-tiles.retos3{--cw:calc((100% - 12px) / 1.55)}}
.lg-bar .lg-btn.tq-pick{min-width:max-content;padding-inline:14px}.lg-bar .tq-pick~.lg-btn.go{min-width:132px}.tq-tile.main,.tq-tile.mano2{--t1:#ff2bd6;--t2:#3a0b6b}.tq-tile.evento{--t1:#ffb21a;--t2:#4a1405}.tq-tile.evento .k{color:#ffd166}.tq-tile.c45{--t1:#ff7a1a;--t2:#3b0d3a}.tq-tile.c45 .k{color:#ffb26b}.tq-tile.pair{--t1:#7b2ff7;--t2:#160636}.tq-tile.free{--t1:#5b4bff;--t2:#120a40}.tq-tile.col{--t1:#c21cff;--t2:#2a0638}.tq-tile.casa{--t1:#e0a21a;--t2:#2a0b40}.tq-tile.casa .k{color:#ffd166}
.tq-menu-foot{display:flex;justify-content:space-between;align-items:center;gap:12px}
/* el frontón del partido: un botón (el nombre corto del elegido y una flecha) que abre «Elige tu frontón», con una
   tarjeta grande por frontón (eligeFronton, EF_CSS); en el menú, a la derecha de Salir; en el torneo, en la cabecera */
.tq-sede{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:6px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:700 var(--fs-sm)/1.1 var(--f-cond);letter-spacing:.04em;text-transform:uppercase;cursor:pointer;white-space:nowrap}
.tq-sede span{font-size:var(--fs-xs);letter-spacing:.1em;color:var(--lila)}.tq-sede::after{content:'';width:7px;height:7px;margin:-4px 0 0 4px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.tq-sede[aria-expanded=true]{background:var(--cta);border-color:transparent}.tq-sede[aria-expanded=true] span{color:#fff}.tq-menu-foot .tq-sede{margin-left:auto}
@media (orientation:landscape) and (max-height:520px){
.lg-card.tq-card{gap:4px 16px;padding:8px 16px}.tq-card .lg-pn{padding:4px 10px 6px;gap:4px}.tq-txa>.ico{width:40px;height:40px}.tq-top .lg-head h2{font-size:var(--fs-xl)}
.tq-duel{padding:0 4px}.tq-mid b{font-size:var(--fs-3xl)}.tq-left{gap:4px}.tq-card .lg-bar .lg-btn{min-height:44px}
.tq-m>div{min-height:20px;padding:1px 8px;font-size:var(--fs-xs)}.tq-m b{font-size:var(--fs-sm)}.tq-cup{margin-top:4px}.tq-cup .ico{width:48px;height:48px}
.tq-br.k4 .tq-rd h4 .tq-l{display:none}.tq-br.k4 .tq-rd h4 .tq-c{display:inline}.tq-br.k4 .tq-m>div{min-height:16px;padding:0 8px 0 6px}.tq-br.k4 .tq-m b{font-size:var(--fs-xs)}.tq-br.k4 .tq-rd h4{margin-bottom:2px}
.tq-br.k4 .tq-rd:first-child .tq-ms{gap:1px}.tq-br.k4 .tq-m>div{min-height:0;line-height:1.05}.tq-br.k4 .tq-rd h4 small{display:none}
.tq-vista button{min-height:30px;padding:2px 12px}.tq-tabs{gap:6px 8px}
.tq-tile{min-height:0;height:100%;padding:8px 20px}.tq-tile b{font-size:var(--fs-xl)}.tq-tiles{flex:1}.lg-card.tq-menu-card{grid-template-rows:auto minmax(0,1fr) auto;height:100%}
}
@media (max-width:900px) and (orientation:portrait){
.lg-card.tq-card{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:"top" "left" "right" "bar"}.tq-left>.tq-duel,.tq-left>.tq-banner{flex:none}.tq-card>.tq-top{flex-wrap:wrap}.tq-top>.pt-der{display:contents}.tq-top>.pt-tit{flex:1 1 0}.tq-sitio{order:3;flex:1 1 100%}.tq-sitio .tq-sede{margin-left:auto}.tq-br{grid-template-columns:repeat(var(--k1,2),minmax(0,1fr)) minmax(0,.8fr);min-height:260px}.tq-br.k4{min-height:380px;gap:0 8px}
.tq-tiles,.tq-tiles.n3,.tq-tiles.n5{grid-template-columns:1fr 1fr}.tq-rd h4{white-space:normal}.tq-tile{min-height:150px}.tq-tiles.n3 .tq-tile.main,.tq-tiles.n5 .tq-tile.main{grid-column:1/-1}.tq-tile b{font-size:var(--fs-xl)}
.tq-tile .figs{min-height:110px}
/* (de pie, la losa del torneo a lo ancho solo con tres: con cuatro, dos filas de dos; si no, quedaba un hueco al lado de
   la colección y el pie, con Salir y el frontón, no cabía) */
/* (de pie, las dos losas de cada fila con las mismas filas, como tumbado: las figuras sobre el mismo suelo y los textos
   alineados aunque uno ocupe más líneas) */
.tq-tiles{row-gap:0}.tq-tile{display:grid;grid-row:span 4;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr);align-content:stretch;justify-items:start;margin-bottom:12px}
.tq-tile .figs{justify-self:stretch;align-self:stretch}.tq-tile>:not(.figs){align-self:end}
}
@media (max-width:460px) and (orientation:portrait){.tq-br.k4 .tq-rd h4 .tq-l{display:none}.tq-br.k4 .tq-rd h4 .tq-c{display:inline}.tq-br.k4 .tq-m>div{padding:2px 6px 2px 4px}.tq-br.k4 .tq-m .you span::before{margin-right:4px}}
@media (max-width:360px) and (orientation:portrait){.tq-tile{padding:8px 12px}.tq-tile b{font-size:var(--fs-lg);overflow-wrap:anywhere}.tq-br{gap:0 12px}}
@media (orientation:portrait) and (min-width:600px){.tq-tile .figs{min-height:180px}}
/* tumbado: las cuatro losas en fila con las mismas filas (figura, rótulo, título y texto) para todas, así las figuras
   salen del mismo alto y los textos alineados aunque uno ocupe más líneas */
@media (orientation:landscape){
.tq-tiles{grid-template-rows:minmax(0,1fr) auto auto auto;row-gap:0}
.tq-tile{display:grid;grid-row:span 4;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr);align-content:stretch;justify-items:start;padding-left:16px;padding-right:16px}   /* (la columna, todo el ancho de la losa: si no, medía lo que su título y las figuras salían a un lado y cortadas) */
.tq-tile .figs{justify-self:stretch;align-self:stretch}.tq-tile>:not(.figs){align-self:end}
.tq-tile .k{letter-spacing:.06em}.tq-tile b{font-size:var(--fs-xl)}
}
/* (si un título no cabe en una línea, se parte en dos y el rótulo sigue pegado encima: el hueco queda debajo, antes del
   texto, y los textos de abajo, alineados en todas. Nunca empuja a las demás losas fuera de la tarjeta) */
@media (orientation:landscape){.tq-tile b{align-self:start}}
/* (en el móvil tumbado, con poco ancho y la muesca del iPhone a los lados, los títulos un punto más pequeños: caben en una
   línea y dejan sitio a las figuras) */
@media (orientation:landscape) and (max-height:520px){.tq-tile b{font-size:var(--fs-lg)}}
/* (en todas: el rótulo en una sola línea y el texto en dos como mucho; así las cinco losas respiran y se leen de un vistazo) */
.tq-tile .k{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tq-tile small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
/* (en pantallas altas, como el iPad tumbado, la ilustración con su altura: no se queda diminuta encima del texto) */
@media (min-height:561px) and (orientation:landscape){.tq-tile .figs{min-height:clamp(150px,calc(32vh / var(--z, 1)),300px)}}
/* el menú de pelota, en carrusel: todas las losas del mismo ancho, en fila, y se deslizan de lado con el dedo, la rueda o
   las flechas de los lados (se ven tres y un trozo de la siguiente, para que se note que hay más). Antes se repartían el
   ancho con proporciones distintas y cada una salía de un tamaño */
.tq-carr{position:relative;min-height:0;min-width:0;width:100%;display:flex;flex-direction:column}.tq-carr>.tq-tiles{flex:1 1 auto;min-width:0;width:100%}
.tq-tiles,.tq-tiles.n3,.tq-tiles.n5{--cw:clamp(150px,calc((100% - 36px) / 3.35),300px);display:grid;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:var(--cw);grid-template-rows:minmax(0,1fr) auto auto auto;row-gap:0;column-gap:12px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none}
.tq-tiles::-webkit-scrollbar{display:none}
.tq-tile{scroll-snap-align:start;display:grid;grid-row:span 4;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr);align-content:stretch;justify-items:start;margin-bottom:0}
.tq-tile .figs{justify-self:stretch;align-self:stretch}.tq-tile>:not(.figs){align-self:end}
.tq-tiles.n3 .tq-tile.main,.tq-tiles.n5 .tq-tile.main{grid-column:auto}
@media (orientation:portrait){.tq-tiles,.tq-tiles.n3,.tq-tiles.n5{--cw:calc((100% - 12px) / 1.55)}.tq-tile .figs{min-height:220px}}
.tq-flecha{position:absolute;top:calc(50% - 22px);z-index:3;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.08);background:rgba(18,6,40,.85);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.tq-flecha svg{width:18px;height:18px}.tq-flecha.izq{left:4px}.tq-flecha.der{right:4px}.tq-flecha[hidden]{display:none}.tq-flecha:hover,.tq-flecha:focus-visible{border-color:var(--rosa)}
/* ordenador (pantalla grande): el menú y el cuadro a su tamaño, las figuras grandes y enteras (la losa de la colección,
   con tres pelotaris, ya no se corta) y las cartas del próximo partido más grandes */
@media (min-width:1200px) and (min-height:560px){
.lg-card.tq-card{width:min(1560px,100%);gap:16px 40px}
.lg-card.tq-menu-card{width:min(1640px,100%)}
.tq-tiles{gap:16px}
.tq-tile{padding-left:24px;padding-right:24px}.tq-tile .figs{min-height:0}
/* (el menú, a toda la pantalla: las losas ocupan el alto que queda y las figuras crecen con ellas, sin desplazar) */
.lg-card.tq-menu-card{grid-template-rows:auto minmax(0,1fr) auto;height:100%}.lg-card.tq-menu-card .tq-tiles{min-height:0;height:100%}.lg-card.tq-menu-card .tq-tile{min-height:0;height:100%}
.tq-tile b{font-size:var(--fs-2xl)}.tq-tile small{font-size:var(--fs-md)}.tq-tile .k{font-size:var(--fs-sm)}
.tq-mid b{font-size:var(--fs-5xl)}.tq-mid small.r{font-size:var(--fs-md)}.tq-mid .tq-a{font-size:var(--fs-sm)}
.tq-where{font-size:var(--fs-md)}
.tq-rd h4{font-size:var(--fs-sm)}.tq-m>div{min-height:30px;padding:4px 12px;font-size:var(--fs-md)}.tq-m b{font-size:var(--fs-lg)}.tq-br.k4 .tq-m>div{min-height:24px;padding:2px 10px;font-size:var(--fs-sm)}.tq-br.k4 .tq-m b{font-size:var(--fs-md)}.tq-vista button{min-height:40px;font-size:var(--fs-sm)}
.tq-cup .ico{width:84px;height:84px}.tq-cup b{font-size:var(--fs-lg)}
}
/* las tarjetas de los campeonatos (noviembre de 2026): arriba, la lámina del frontón del juego con el rival de pie en la
   cancha, cada campeonato con su encuadre; abajo, en oscuro, el nombre, la ronda y contra quién, con una raya de su color
   entre las dos partes. Esquinas de 10 px, sin brillo que barre ni neón (eso, solo en las cartas de pelotari) */
.tq-carr>.cp-row{flex:1 1 auto;min-height:0;min-width:0;width:100%}
.cp-row{--cw:clamp(150px,calc((100% - 36px) / 3.35),300px);display:grid;grid-auto-flow:column;grid-auto-columns:var(--cw);gap:12px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 0}
.cp-row::-webkit-scrollbar{display:none}
.cp-card{--ac:#ff4fd8;position:relative;scroll-snap-align:start;display:flex;flex-direction:column;min-width:0;min-height:0;height:100%;padding:0;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,.08);background:#150b2e;color:#fff;text-align:left;font:inherit;cursor:pointer;box-shadow:0 8px 22px rgba(4,1,12,.35);transition:transform .18s cubic-bezier(.2,.9,.3,1.1),border-color .18s;animation:lg-sube .45s cubic-bezier(.2,.9,.3,1.1) var(--d,0s) backwards}
/* (la cancha de fondo de las tarjetas, CANCHA: un frontón oscuro dibujado, visto desde el fondo de la cancha, con su frontis, la pared
   izquierda, las rayas del suelo y la chapa en naranja apagado. Oscuro a propósito: el pelotari y los textos se leen bien encima) */
.cp-card{--cancha:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='xMidYMax slice'%3E%3Cdefs%3E%3ClinearGradient id='w' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23301860'/%3E%3Cstop offset='1' stop-color='%23211044'/%3E%3C/linearGradient%3E%3ClinearGradient id='f' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23221146'/%3E%3Cstop offset='1' stop-color='%230e0620'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='%23130a2a'/%3E%3Cg stroke='%23fff' stroke-opacity='.07'%3E%3Cpath d='M336 92H400M336 118H400M336 144H400M336 170H400'/%3E%3C/g%3E%3Cpolygon points='0,0 120,46 120,196 0,300' fill='%23251249'/%3E%3Crect x='120' y='46' width='210' height='150' fill='url%28%23w%29'/%3E%3Cpolygon points='120,196 330,196 400,300 0,300' fill='url%28%23f%29'/%3E%3Cg stroke='%23fff' stroke-opacity='.11' fill='none'%3E%3Cpath d='M30 11.5V274M60 23V248M90 34.5V222'/%3E%3Cpath d='M90 222H347.5M60 248H365M30 274H382.5'/%3E%3Cpath d='M120 58H330'/%3E%3C/g%3E%3Cpath d='M120 182H330M0 286L120 184' stroke='%23ff8a5c' stroke-opacity='.4' stroke-width='2' fill='none'/%3E%3C/svg%3E")}
.cp-card:hover,.cp-card:focus-visible{border-color:color-mix(in srgb,var(--ac) 55%,transparent);transform:translateY(-2px)}
.cp-card:active{transform:scale(.98)}
.cp-card:focus-visible{outline:2px solid #fff;outline-offset:2px}
.cp-circ{--ac:#5ad1ff}.cp-mano{--ac:#ff4fd8}.cp-parejas{--ac:#9b7bff}.cp-cuatro{--ac:#ff8a3d}.cp-evento{--ac:#ffc94a}.cp-libre{--ac:#3ec7e0}.cp-rey{--ac:#ffd36a}.cp-retos{--ac:#ffd166}.cp-front{--ac:#7ee0b0}.cp-trinq{--ac:#ff6a5a}.cp-casa{--ac:#5fdca0}.cp-col{--ac:#c4a8ff}
/* (arriba, la foto: el frontón pintado del juego, cada campeonato con su encuadre, y delante el rival de pie en la cancha) */
.cp-foto{position:relative;flex:1 1 0;min-height:0;display:block;overflow:hidden;isolation:isolate;background:#140a2c}
.cp-foto::before{content:'';position:absolute;inset:0;z-index:-2;background:var(--foto,var(--cancha)) var(--fx,50%) 100%/cover no-repeat;transform:scale(var(--fz,1));transform-origin:50% 80%;transition:transform .5s cubic-bezier(.2,.9,.3,1)}
.cp-foto::after{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 46% 40% at 50% 62%,color-mix(in srgb,var(--ac) 20%,transparent),transparent 72%),linear-gradient(180deg,rgba(14,8,32,.3),rgba(14,8,32,0) 30%,rgba(14,8,32,0) 70%,rgba(14,8,32,.6))}
.cp-card:hover .cp-foto::before{transform:scale(calc(var(--fz,1) * 1.05))}
/* (con un frontón de verdad, la foto algo apagada y más oscura arriba y abajo: el pelotari, la etiqueta y las txapelas
   se leen encima, y la luz del color del campeonato detrás del pelotari lo separa del fondo) */
.cp-card.con-foto .cp-foto::before{filter:brightness(.68) saturate(.85)}
.cp-card.con-foto .cp-foto::after{background:radial-gradient(ellipse 46% 40% at 50% 62%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 72%),linear-gradient(180deg,rgba(14,8,32,.45),rgba(14,8,32,0) 32%,rgba(14,8,32,.08) 60%,rgba(14,8,32,.72))}
.cp-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.cp-foto .cp-top{position:absolute;left:8px;right:8px;top:8px;z-index:3}
.cp-est{padding:3px 6px;border-radius:999px;background:rgba(16,9,34,.8)}
.cp-tag{display:inline-flex;align-items:center;gap:6px;min-width:0;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(16,9,34,.8);font:800 var(--fs-xs)/1.1 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;color:#efe8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-tag::before{content:'';flex:none;width:7px;height:7px;border-radius:50%;background:var(--ac)}
.cp-tx{flex:none;display:inline-flex;align-items:center;gap:4px;padding:3px 9px 3px 5px;border-radius:999px;background:rgba(16,9,34,.8);color:#ffd166;font:800 var(--fs-sm)/1 var(--f-cond)}
.cp-txi,.cp-tx .ico,.cp-total .ico{flex:none;width:18px;height:18px}.cp-txi img,.cp-txi svg{width:100%;height:100%;display:block}
.cp-card .figs{position:absolute;left:0;right:0;top:9%;bottom:5%;display:block;margin:0;pointer-events:none;z-index:2}
.cp-card .figs::after{content:'';position:absolute;left:30%;right:30%;bottom:-6px;height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(4,1,12,.75),rgba(4,1,12,.35) 55%,transparent);z-index:0}
.cp-card .figs.duo::after{left:14%;right:14%}
.cp-card .figs img.pf{position:absolute;z-index:1;bottom:0;left:50%;height:var(--fh,100%);width:auto;max-width:none;transform:translateX(calc(-50% + var(--o,0) * var(--fh,0px)));filter:drop-shadow(0 0 1px rgba(255,236,250,.45)) drop-shadow(0 10px 12px rgba(4,1,12,.6));transition:translate .2s}
.cp-card:hover .figs img.pf{translate:0 -3px}
.cp-card .figs.duo img.pf:first-child{--o:-.16}.cp-card .figs.duo img.pf:last-child{--o:.16}
.cp-card .figs.trio img.pf:nth-child(1){--o:-.32}.cp-card .figs.trio img.pf:nth-child(2){z-index:2}.cp-card .figs.trio img.pf:nth-child(3){--o:.32}
.cp-card .figs.reto-fig{display:flex;align-items:center;justify-content:center;top:18%;bottom:8%}.cp-card .figs.reto-fig::after{display:none}.cp-card .figs.reto-fig svg{position:relative;z-index:1;height:100%;width:auto;max-width:86%;padding:6px;border-radius:10px;background:rgba(16,9,34,.78)}
.cp-info{flex:none;display:flex;flex-direction:column;gap:4px;min-width:0;padding:10px 12px 12px;border-top:2px solid var(--ac);background:#150b2e}
.cp-name{font:400 var(--fs-xl)/1 var(--f-display);text-transform:uppercase;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-fase{font:800 var(--fs-xs)/1.2 var(--f-cond);letter-spacing:.08em;text-transform:uppercase;color:color-mix(in srgb,var(--ac) 80%,#fff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-contra{font:600 var(--fs-sm)/1.2 var(--f-cond);color:#d9cff2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp-ronda{display:flex;gap:4px;margin-top:4px}.cp-ronda i{flex:1 1 0;height:4px;border-radius:2px;background:rgba(255,255,255,.12)}
.cp-ronda i.ok{background:color-mix(in srgb,var(--ac) 55%,transparent)}.cp-ronda i.on{background:var(--ac)}
.cp-total{display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:6px 14px 6px 10px;border-radius:999px;background:rgba(255,209,102,.1);border:1px solid rgba(255,209,102,.22);color:#ffd166}
.cp-total .cp-txi{width:22px;height:22px}.cp-total b{font:400 var(--fs-xl)/1.1 var(--f-display);padding-block:1px}.cp-total small{font:800 var(--fs-xs)/1 var(--f-cond);letter-spacing:.08em;text-transform:uppercase}
.cp-est{flex:none;display:flex;gap:2px}.cp-est i{display:block;width:18px;height:18px}.cp-est svg{width:100%;height:100%;fill:none;stroke:#b79cff;stroke-width:1.8}.cp-est i.on svg{fill:#ffd166;stroke:#ffe39a}
.cp-row.cp-tres{--cw:calc((100% - 24px) / 3)}.cp-tres .cp-contra{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;min-height:2.4em}
@media (orientation:portrait){.cp-foto{min-height:220px}}
@media (orientation:portrait){.cp-row.cp-tres{--cw:calc((100% - 12px) / 1.55)}}
@media (orientation:landscape) and (max-height:500px){.cp-info{padding:8px 10px 10px;gap:2px}.cp-name{font-size:var(--fs-lg)}}
@media (min-width:1200px) and (min-height:700px){.cp-info{padding:14px 16px 16px}.cp-foto .cp-top{left:12px;right:12px;top:12px}.cp-name{font-size:var(--fs-2xl)}.cp-contra{font-size:var(--fs-md)}}
@media (prefers-reduced-motion:reduce){.cp-card,.cp-foto::before{animation:none;transition:none}}
`;
const TXAPELA = () => iconSVG('txapela', 64);   // (la txapela de los iconos del autor)
function card(T, p, s, w, l) {
  const P = T.players[p];
  return `<div class="${w ? 'w' : l ? 'l' : ''} ${P.you ? 'you' : ''}"><span>${esc(P.name)}<small> · ${esc(P.town)}</small></span><b>${s == null ? '' : s}</b></div>`;
}
// las eliminatorias del cuadro: las rondas de después de la liguilla (o todas, si no hay liguilla) con su número en el
// torneo (gi)
function koRounds(T) {
  const plan = planOf(T); let k0 = 0; plan.forEach((R, i) => { if (R.liga != null) k0 = i + 1; });
  return plan.slice(k0).map((R, i) => ({ R, gi: k0 + i }));
}
// (en el cuadro de dieciséis estrecho, la ronda en una palabra: si no, «Semifinales» pisaba la columna de la final)
const CORTO = { es: { 'Octavos de final': 'Octavos', 'Cuartos de final': 'Cuartos', Semifinales: 'Semis' }, eu: { 'Octavos de final': 'Zortzirenak', 'Cuartos de final': 'Laurdenak', Semifinales: 'Finalerdiak', Final: 'Finala' } };
const corto = (n) => CORTO[isEU() ? 'eu' : 'es'][n] || n;
// (en euskera, «contra Oihana» → «Oihanaren aurka»; con ordinal, «Iraizoz II.aren aurka»)
const norenAurka = (n) => /\b[IVX]+$/.test(n) ? `${n}.aren` : /[aeiou]$/i.test(n) ? `${n}ren` : /r$/i.test(n) ? `${n}ren` : `${n}en`;
function bracketHtml(T, hidden = false) {
  const ko = koRounds(T), K = ko.length, ns = ko.map((_, i) => 2 ** (K - 1 - i));
  const cols = ko.map(({ R, gi }, i) => {
    const ms = gi < T.past.length ? T.past[gi].matches : gi === T.round && !T.done ? T.matches : [], fin = i === K - 1;
    const rows = Array.from({ length: ns[i] }, (_, k) => { const m = ms[k]; if (!m) return '<div class="tq-m ph"><div><span>—</span></div><div><span>—</span></div></div>';
      const aw = m.s && m.s[0] > m.s[1], bw = m.s && m.s[1] > m.s[0], me = T.players[m.a].you || T.players[m.b].you;
      return `<div class="tq-m${me ? ' me' : ''}" data-r="${i}" data-k="${k}">${card(T, m.a, m.s?.[0], aw, bw)}${card(T, m.b, m.s?.[1], bw, aw)}</div>`; }).join('');
    const champ = fin ? `<div class="tq-cup">${TXAPELA()}${T.done ? `<b>${esc(T.players[T.champion].name)}</b>` : 'Txapela'}</div>` : '';
    // (la final, justo a media altura: entre las dos semifinales; la txapela, colgada debajo, sin moverla)
    const body = fin ? `<div class="tq-ms tq-fin"><div class="tq-finm">${rows}${champ}</div></div>` : `<div class="tq-ms">${rows}</div>`;
    return `<div class="tq-rd${gi === T.round && !T.done ? ' now' : ''}"><h4><span class="tq-l">${R.name}</span><span class="tq-c" data-notr>${corto(R.name)}</span><small data-tb="${R.target}">${aTantos(tantosDe(R.target))}</small></h4>${body}</div>`;
  }).join('');
  return `<div class="tq-br k${K}${T.kind === 'parejas' ? ' tq-pairs' : ''}" style="--k1:${K - 1}" data-n="${ns.join(',')}"${hidden ? ' hidden' : ''}>${cols}<svg class="tq-lines" aria-hidden="true"></svg></div>`;
}
// la liguilla: la clasificación de cada grupo (los que pasan, en blanco y con la raya debajo del último); ya en su
// idioma, como los frontones: el traductor no sabe de grupos
function ligaHtml(T, hidden = false) {
  if (!T.groups) return '';
  const eu = isEU(), G = T.groups.length, q = G === 1 ? 4 : 2, pairs = T.kind === 'parejas', tu = T.players.findIndex(p => p.you);
  const quien = pairs ? (eu ? 'Bikoteak' : 'Parejas') : (eu ? 'Pilotariak' : 'Pelotaris');
  // (la cara de cada uno, de su figura: la tuya, de tu color; las de los demás, de rojo. En parejas, las dos, montadas)
  // (la cara de cada uno, con la medida del marcador —ui/caraAro.js—: todas igual de grandes y centradas. Antes, un mismo recorte a ojo para todas)
  const cara = (n, side) => { const u = pelotariSrc(n, side), e = u && estiloCara(u); return e ? `<i><img src="${u}" style="${e}" alt="" draggable="false" decoding="async"></i>` : `<i${u ? ` style="background-image:url('${u}')"` : ''}></i>`; };
  const tabla = (g) => { const C = clasificacion(T, g);
    return `<section class="tq-gr${C.some(x => x.p === tu) ? ' mio' : ''}"><h3><span>${G > 1 ? (eu ? `${'ABCD'[g]} multzoa` : `Grupo ${'ABCD'[g]}`) : quien}</span>${G === 1 ? `<u title="${eu ? 'Jokatuak' : 'Jugados'}">J</u>` : ''}<u title="${eu ? 'Irabaziak' : 'Ganados'}">${eu ? 'I' : 'G'}</u><u title="${eu ? 'Tanto aldea' : 'Diferencia de tantos'}">±</u></h3><ol>${C.map((x, i) => {
      const P = T.players[x.p], d = x.tf - x.tc, side = P.you ? (T.tuColor || 'azul') : 'rojo';
      return `<li class="${i < q ? 'q' : ''}${i === q - 1 ? ' corte' : ''}${P.you ? ' yo' : ''}"><em>${i + 1}</em><span class="tq-av">${pairs && P.mates?.length ? P.mates.slice(0, 2).map(n => cara(n, side)).join('') : cara(P.name, side)}</span><span class="tq-nm"><span>${esc(P.name)}</span><small>${esc(P.town)}</small></span>${G === 1 ? `<b class="j">${x.j}</b>` : ''}<b>${x.g}</b><s>${d > 0 ? '+' + d : d}</s></li>`; }).join('')}</ol></section>`; };
  // (solo los grupos: la jornada ya va en el VS del partido y la regla y qué es cada columna, en «?»)
  return `<div class="tq-liga g${G}" data-notr${hidden ? ' hidden' : ''}><div class="tq-tabs">${T.groups.map((_, g) => tabla(g)).join('')}</div></div>`;
}
// las líneas del cuadro: de cada par de eliminatorias a la siguiente (la de tu camino, en fucsia)
// (medidas en el cuadro sin transformaciones: las cajas entran deslizándose y, medidas con getBoundingClientRect a
// mitad de la entrada, las líneas quedaban corridas y sueltas)
function drawLines(root) {
  const br = root.querySelector('.tq-br'), svg = br?.querySelector('.tq-lines'); if (!svg || br.hidden) return;
  const ns = (br.dataset.n || '4,2,1').split(',').map(Number);
  const box = (r, k) => { const e = br.querySelector(`.tq-rd:nth-child(${r + 1}) .tq-m:nth-child(${k + 1})`); if (!e) return null;
    let x = 0, y = 0; for (let n = e; n && n !== br; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { e, left: x, right: x + e.offsetWidth, mid: y + e.offsetHeight / 2 }; };
  let d = '';
  for (let r = 0; r < ns.length - 1; r++) for (let k = 0; k < ns[r]; k++) {
    const a = box(r, k), b = box(r + 1, k >> 1); if (!a || !b) continue;
    const x0 = a.right, y0 = a.mid, x1 = b.left, y1 = b.mid, xm = (x0 + x1) / 2;
    d += `<path class="${a.e.classList.contains('me') ? 'you' : ''}" d="M${x0.toFixed(1)} ${y0.toFixed(1)}H${xm.toFixed(1)}V${y1.toFixed(1)}H${x1.toFixed(1)}"/>`;
  }
  if (svg.dataset.d !== d) { svg.dataset.d = d; svg.innerHTML = d; }   // (sin volver a empezar su animación si no cambian)
}
// los pelotaris de tu próximo partido, para sus fichas: tú (y tu compañero) y el rival (y el suyo). La carta de cada
// uno abre su ficha entera (cualidades, golpes preferidos, cómo jugarle y sus datos)
function fichaList(T, m) {
  // (las temporadas de cada rival, las mismas con las que coloresPartido decide quién viste de colorado: así el año de
  // debut de su ficha cuadra con los colores del partido)
  const yp = T.players.find(p => p.you), rv = m.rival, lv = levelTier(m.level), tp = (n) => temporadas(`${n} (${rv.town})`, lv);
  if (T.kind === 'parejas') return [{ id: 'you', name: yp.mates[0], town: yp.town, side: 'you', role: 'delantero', you: true, stats: tusStats(T), bonus: youBonus(T), record: { txapelas: T.txapelas || 0, nivel: tuPelotari().n, partidos: tuPelotari().partidos } },
    { id: 'youMate', name: yp.mates[1], town: yp.town, stats: mateStats(yp, 1), side: 'you', role: 'zaguero', temporadas: temporadas(yp.mates[1], 2) },
    { id: 'rival', bonus: rivalBonus(rv), name: rv.mates[0], town: rv.town, stats: mateStats(rv, 0), side: 'rival', role: 'delantero', temporadas: tp(rv.mates[0]) },
    { id: 'rivalMate', name: rv.mates[1], town: rv.town, stats: mateStats(rv, 1), side: 'rival', role: 'zaguero', temporadas: temporadas(rv.mates[1], lv) }];
  return [{ id: 'you', name: yp.name, town: yp.town, side: 'you', role: 'mano', you: true, stats: tusStats(T), bonus: youBonus(T), record: { txapelas: T.txapelas || 0, nivel: tuPelotari().n, partidos: tuPelotari().partidos } }, { id: 'rival', bonus: rivalBonus(rv), name: rv.name, town: rv.town, stats: statsOf(rv), side: 'rival', role: 'mano', temporadas: tp(rv.name) }];
}
/** La media de un pelotari del torneo en su carta: la tuya sube con cada txapela; la de los rivales, con su nivel */
// (Y LA DEL PELOTARI QUE HAS ELEGIDO, LA SUYA —28 dic 2026, la auditoría—: lo que suma a su media una estrella o una leyenda, o uno de la plantilla por su nivel, solo lo sabía la pantalla de
// elegir: «Iraizoz II» tenía 99 en su carta y 93 antes de jugar. Una sola cuenta, y la lleva consigo el elegido —bonus—. tools/prueba-estreno.mjs, E7)
export const bonusElegido = (p) => p.estrella ? estrellaPorId(p.estrella)?.bonus || 0 : ((p.lv || 2) - 2) * 3;
export const youBonus = (T) => T?.yo ? bonusElegido(T.yo) : Math.min(20, (T?.txapelas || 0) * 2);   // (sin txapelas, tu media es la de tu carta en todas partes: el menú, el perfil y el partido; 28 dic 2026)

// ---------------------------------------------------------------- tu pelotari en el campeonato
// Como elegir equipo en el FIFA: antes de la primera ronda se elige con qué pelotari juegas el campeonato entero: el tuyo
// (tu nombre y tus cualidades, que suben con cada partido) o uno de los pelotaris del juego, con su nombre, su figura, su
// pelo, su pueblo y sus cualidades (en el partido sale él o ella, con su nombre a la espalda: game/fronton.js, yo). Se
// guarda en el torneo (T.yo; null, el tuyo) y se puede cambiar hasta jugar la primera ronda. Si el elegido estaba en el
// cuadro, como rival o como tu compañero, su sitio lo ocupa otro pelotari.
const hashN = (s) => [...s].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 0;
/** Los pelotaris del juego que se pueden elegir, cada uno con su pueblo y su nivel (de 1 a 3), siempre los mismos */
export const elegibles = () => NAMES.map((name, i) => ({ name, town: TOWNS[(hashN(name) + i) % TOWNS.length], lv: 1 + hashN(name + ' nivel') % 3 }));
/** Las cualidades con que juegas este torneo: las del pelotari elegido o, con el tuyo, las tuyas */
export const tusStats = (T) => T?.yo?.estrella && estrellaDe(T.yo.name) ? statsEstrella(estrellaDe(T.yo.name)) : T?.yo ? pelotariStats(`${T.yo.name} ${T.yo.town}`, T.yo.lv || 2) : tusCualidades();
/** ¿Aún no se ha jugado nada? Hasta entonces se puede cambiar de pelotari */
export const sinEmpezar = (T) => !!T && !T.done && !T.round && !T.past?.length && !T.matches.some(m => m.s);
/** TU PELOTARI, EL DE AHORA, EN LOS CAMPEONATOS EMPEZADOS (28 dic 2026). Sin nombre puesto, tu pelotari se llama como su cara; al cambiársela a mitad de un campeonato, el cuadro y tu
 *  ficha del menú seguían con el nombre —y la cara— del primero, y podía haber un rival con la tuya nueva. Al cargarlo —torneo()—, y si lo juegas con el tuyo (sin T.yo), tu sitio lleva tu
 *  nombre de ahora y el rival que se te parezca pasa a ser otro. En los acabados, solo tu nombre: quién ganó no cambia. tools/prueba-tuyo.mjs, V5 */
function tuyoAlDia(T, nombre) {
  const Y = T?.players?.find(q => q.you); if (!Y || T.yo || !nombre) return;
  const mio = Y.mates ? Y.mates[0] : Y.name, cara = caraDe(nombre, true), repite = (n) => n === nombre || caraDe(n) === cara;
  if (mio === nombre && (T.done || !T.players.some(q => (q === Y ? (q.mates || []).slice(1) : q.mates || [q.name]).some(repite)))) return;
  if (!T.done) ponNombre(T, Y, nombre); else if (Y.mates) { Y.mates[0] = nombre; Y.name = Y.mates.join(' · '); } else Y.name = nombre;
  save(T);
}
/** Juegas el torneo con p ({ name, town, lv }, de elegibles) o, con null, con el tuyo (yo: { name, town }) */
export function ponPelotari(T, p, yo) {
  const Y = T.players.find(q => q.you); if (!Y) return;
  ponNombre(T, Y, p ? p.name : yo.name);
  if (!KINDS[T.kind]?.comarcas) Y.town = p ? p.town : yo.town;   // (por comarcas, sigues jugando por la tuya)
  Y.lv = p ? p.lv : 2;
  T.yo = p ? { name: p.name, town: p.town, lv: p.lv, ...(p.estrella ? { estrella: p.estrella } : {}) } : null; T.elegido = true; save(T);
}
/** Tu sitio en el cuadro (Y), con ese nombre; si ese pelotari —o su cara— ya estaba, su sitio lo ocupa otro */
function ponNombre(T, Y, nombre) {
  const pareja = !!Y.mates, antes = pareja ? Y.mates[0] : Y.name;
  const usados = new Set(T.players.flatMap(q => q.mates || [q.name])); usados.add(nombre);
  // (ni con su nombre ni con su cara: un pelotari estrella lleva la de uno de la plantilla, y salía repetido en el partido)
  const suCara = caraDe(nombre, true), igual = (n) => n === nombre || caraDe(n) === suCara, libre = NAMES.find(n => !usados.has(n) && !igual(n)) || antes;
  for (const q of T.players) {
    if (q === Y) { if (pareja && igual(q.mates[1])) { q.mates[1] = libre; q.mst = null; } continue; }
    if (q.mates ? q.mates.some(igual) : igual(q.name)) {
      if (q.mates) { q.mates = q.mates.map(n => (igual(n) ? libre : n)); q.name = q.mates.join(' · '); q.mst = null; } else { q.name = libre; q.st = null; }
    }
  }
  if (pareja) { Y.mates[0] = nombre; Y.name = Y.mates.join(' · '); Y.mst = null; } else { Y.name = nombre; Y.st = null; }
}
/** «ELIGE TU PELOTARI», a pantalla entera (18 de noviembre de 2026; el autor: «no aparece elige tu pelotari»). Sale antes
 *  de la primera ronda de un campeonato nuevo y antes de cada partido suelto (partido libre, Frontones, pelota en casa:
 *  eligePelotariLibre). Desde el 29 de noviembre de 2026, como las plantillas de los juegos de fútbol (el autor: «sigue la
 *  identidad visual del FIFA», «que pueda marcar yo», «elige tú el mejor diseño»: el D de la página de estilos): a la
 *  izquierda la carta grande del que tienes marcado, la única con la figura animada; a la derecha su ficha, con la media,
 *  su arquetipo y las seis cualidades en barras, cada una de su color; abajo, la fila de todos (tu pelotari, las estrellas
 *  y los del juego) para tocar uno y marcarlo, y otro toque, o «Jugar», para jugar con él. Hasta entonces eran todas las
 *  cartas enteras girando en un anillo 3D, que en el móvil se quedaba en 20 imágenes por segundo.
 *  Las estrellas que aún no son tuyas (data/estrellas.js), con su candado y cómo se consiguen, sin poder elegirlas.
 *  Devuelve '' (el tuyo), el nombre del elegido o null (Volver, Escape). yo: { name, town } */
const EP_CANDADO = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const EP_Q = ['velocidad', 'potencia', 'manos', 'remate', 'defensa', 'fondo'];
const EP_QN = { es: ['Velocidad', 'Potencia', 'Manos', 'Remate', 'Defensa', 'Fondo'], eu: ['Abiadura', 'Indarra', 'Eskuak', 'Errematea', 'Defentsa', 'Iraupena'] };
function anilloPelotari({ kicker = '', sel = '', yo, bonus = 0, role = 'Mano' }) {
  cssPantalla(); cssElige(); yo.name = nombreTuyo();   // (el nombre, el de ahora: quien pide elegir lo apuntó antes de abrir el menú, y desde el menú se le puede cambiar la cara; 28 dic 2026)
  const eu = isEU(), lang = eu ? 'eu' : 'es', L = elegibles();
  // (en la fila, tú primero, luego todos con los que ya puedes jugar y al final las estrellas que aún no son tuyas)
  // (y las leyendas de verdad, data/leyendas.js: las tuyas, con las estrellas; las que no, al final, con su candado)
  const EST = [...LEYENDAS, ...ESTRELLAS].map(E => ({ k: E.name, name: E.name, town: E.town, stats: statsEstrella(E), bonus: E.bonus, premium: true, ley: E.rareza || '', fig: E.rareza ? E.name : E.base, tiene: estrellaConseguida(E), logro: logroTxt(E, eu), apodo: E.apodo }));
  // («Tu pelotari»: el de la plantilla que es tu aspecto —Iñigo, el protagonista, sin elegir otro—; en cuanto tiene su modelo nuevo, su
  // carta lleva su figura nueva y con ella se juega con él; 12 dic 2026)
  const miaNueva = hayNuevos() && tuAspectoNuevo(), figMia = () => miaNueva ? figuraNuevo(colorNuevo(), '', true) : undefined;
  // (la tuya, la primera, como dice la fila. Las dos cartas «Prueba», las del pelotari nuevo de azul y de rojo del 2 de diciembre, ya no están: el autor, 28 dic 2026, «Si quítalo»)
  const items = [{ k: '', name: yo.name, town: yo.town, stats: tusCualidades(), bonus, mia: true, img: figMia() }, ...EST.filter(it => it.tiene),
    ...L.map(q => ({ k: q.name, name: q.name, town: q.town, stats: pelotariStats(`${q.name} ${q.town}`, q.lv), bonus: bonusElegido(q), img: hayNuevos() && tieneModeloNuevo(q.name) ? figuraNuevo(colorNuevo(), q.name, true) : undefined })), ...EST.filter(it => !it.tiene)];   // (los de la plantilla que ya tienen su modelo nuevo, con su figura nueva: con ellos se juega con el nuevo; pelota/estiloPelotari.js, DE_PLANTILLA)
  const cerrada = (it) => !!it?.premium && !it.tiene;
  const rat = (it) => pelotariRating(it.stats, `${it.name} ${it.town || ''}`, it.bonus || 0);
  // (las de la fila, con la figura fija: sin data-an, que la animada de treinta a la vez pesa en el móvil)
  const mini = (it, i) => { const c = cerrada(it), r = rat(it);
    return `<button type="button" class="ep2-mini${it.mia ? ' mia' : ''}${it.premium ? ' premium' : ''}${it.ley ? ' ley-' + it.ley : ''}${c ? ' cerrada' : ''}" data-i="${i}" role="option" aria-selected="false" aria-label="${esc(it.mia ? (eu ? 'Zure pilotaria' : 'Tu pelotari') : it.name)}${c ? (eu ? ', itxita' : ', bloqueado') : `, ${r.ovr}`}">${it.img ? `<img class="pf" src="${it.img}" alt="" draggable="false" decoding="async">` : pelotariFig(it.fig || it.name, 'azul').replace(/ data-an="[^"]*"/, '').replace('<img ', '<img loading="lazy" decoding="async" ')}<b>${c ? EP_CANDADO : r.ovr}</b><span>${esc(it.mia ? String(it.name || nombreTuyo()).split(' ')[0] : String(it.name).split(' ')[0])}</span></button>`; };
  return new Promise(res => {
    const r = lgPanel(`${ptCabecera({ atras: eu ? 'Itzuli' : 'Volver', kicker: esc(kicker), titulo: eu ? 'Aukeratu zure pilotaria' : 'Elige tu pelotari', der: PERSONALIZA() ? `<button type="button" class="ep2-pers" data-a="personaliza" aria-label="${eu ? 'Pertsonalizatu zure pilotaria' : 'Personalizar tu pelotari'}"><i style="background-image:url('${esc(figuraDeId(tuAspectoId()) || pelotariSrc(nombreTuyo(), 'azul'))}')"></i>${eu ? 'Pertsonalizatu' : 'Personalizar'}</button>` : '' })}
      <div class="pt-medio ep2" data-notr><div class="ep2-carta"></div>
        <div class="ep2-ficha" aria-live="polite"><div class="ep2-cab"><div class="ep2-nom"><small></small><b></b></div><span class="ep2-chips"></span></div>
          <p class="ep2-arq"></p>
          <div class="ep2-qs">${EP_Q.map((q, i) => `<div class="ep2-q" data-q="${q}"><span><small>${EP_QN[lang][i]}</small><b></b></span><i><em></em></i></div>`).join('')}</div></div></div>
      ${ptPie({ info: `<div class="ep2-fila" role="listbox" aria-label="${eu ? 'Pilotariak' : 'Pelotaris'}" data-notr>${items.map(mini).join('')}</div>`, botones: `${botonBotillero(eu)}<button type="button" class="lg-btn go c3-jugar" data-a="ok">${eu ? 'Jokatu' : 'Jugar'}</button>` })}`);
    r.firstElementChild.classList.add('pt-pant', 'ep2-pant');
    let pausa = false;   // (con el anillo de los botilleros abierto encima, las teclas son suyas)
    const medio = r.querySelector('.ep2'), carta = r.querySelector('.ep2-carta'), ficha = r.querySelector('.ep2-ficha'), fila = r.querySelector('.ep2-fila');
    const minis = [...fila.children], ok = r.querySelector('[data-a="ok"]'), nom = ficha.querySelector('.ep2-nom'), arq = ficha.querySelector('.ep2-arq');
    const qs = [...ficha.querySelectorAll('.ep2-q')].map(q => [q.querySelector('b'), q.querySelector('em')]);
    // (la carta grande, del alto que deja la pantalla entre la cabecera y la fila: en el móvil tumbado, unos 230 px)
    const ancho = () => { const w = anchoCarta(medio, ficha, 300); medio.style.setProperty('--ep2w', `${w}px`); carta.firstElementChild?.style.setProperty('--w', `${w}px`); };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ancho) : null; ro?.observe(medio);
    // (los nombres de la fila, enteros: ui/encajaNombres.js; el degradado del final, solo si no caben todos)
    const dejaNombres = vigilaNombres(fila, '.ep2-mini>span', () => fila.classList.toggle('desborda', fila.scrollWidth > fila.clientWidth + 1));
    let idx = -1, cur = items[0];
    const pon = (i, primera = false) => {
      i = (i + items.length) % items.length; if (i === idx) return; const ant = minis[idx]; idx = i; const it = items[i], c = cerrada(it), R = rat(it); cur = it;
      carta.innerHTML = pelotariCard({ name: it.name, town: it.town, stats: it.stats, side: colorNuevo(), role, w: 160, bonus: it.bonus, tag: 'span', lang, premium: it.premium, fig: it.fig, figura: it.img, candado: c ? it.logro : '', yo: !!it.mia });
      ancho();
      ficha.classList.toggle('premium', !!it.premium); ficha.classList.toggle('cerrada', c); ficha.classList.toggle('mia', !!it.mia);
      nom.firstElementChild.textContent = it.mia ? (eu ? 'Zure pilotaria' : 'Tu pelotari') : it.ley ? `${it.ley === 'icono' ? (eu ? 'Ikonoa' : 'Icono') : (eu ? 'Kondaira' : 'Leyenda')} · ${it.town}` : it.premium ? `«${it.apodo}» · ${it.town}` : it.town;
      nom.lastElementChild.textContent = it.mia && (!it.name || /^(tú|zu)$/i.test(it.name)) ? nombreTuyo() : it.name;
      // (su arquetipo y lo que hace; las estrellas que aún no son tuyas, cómo se consiguen. Arriba, su mano y su golpe estrella)
      const [A, ...M] = arqChips(it.stats || {}, it.name, it.town || '', lang, !!it.mia);
      ficha.querySelector('.ep2-chips').innerHTML = M.map(x => `<span class="ep2-chip${x.k === 'estrella' ? ' oro' : ''}">${esc(x.t)}</span>`).join('');
      arq.innerHTML = c ? `<b class="ep2-logro">${EP_CANDADO}${eu ? 'Lortzeko' : 'Para tenerla'}</b> · ${esc(it.logro)}` : `<b>${esc(A.t)}</b> · ${esc(A.what)}`;
      [R.vel, R.pot, R.man, R.rem, R.def, R.fon].forEach((v, k) => { qs[k][0].textContent = v; qs[k][1].style.width = `${v}%`; });
      ok.textContent = c ? it.logro : eu ? `Jokatu: ${it.name}` : `Jugar con ${it.name}`;   // (el tuyo, también por su nombre: nunca «Tú»; ui/pelotariFig.js, nombreTuyo)
      ok.disabled = c;
      if (ant) { ant.classList.remove('on'); ant.setAttribute('aria-selected', 'false'); }
      const b = minis[i]; b.classList.add('on'); b.setAttribute('aria-selected', 'true');
      // (la marcada, siempre a la vista en la fila: al centro si se puede)
      fila.scrollTo({ left: b.offsetLeft - fila.clientWidth / 2 + b.offsetWidth / 2, behavior: primera ? 'auto' : 'smooth' });
    };
    pon(Math.max(0, items.findIndex(it => it.k === (sel || ''))), true);
    const fin = (k) => { ro?.disconnect(); dejaNombres(); removeEventListener('keydown', tecla, true); lgFuera(r);
      res(k); };
    // (las teclas, aquí y solo aquí: debajo puede estar el anillo de los campeonatos, que también las oye)
    const tecla = (e) => {
      if (pausa) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(null); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopImmediatePropagation(); e.preventDefault(); pon(idx + (e.key === 'ArrowRight' ? 1 : -1)); minis[idx].focus({ preventScroll: true }); }
      else if (e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); if (e.target.closest?.('button:not(.ep2-mini)')) return; e.preventDefault(); if (!cerrada(cur)) fin(cur.k); }
    };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', async (e) => {
      // (un toque marca; otro en la ya marcada, o en su carta grande, juega con él)
      const m = e.target.closest('.ep2-mini'); if (m) { const i = +m.dataset.i; if (i === idx) { if (!cerrada(cur)) fin(cur.k); } else pon(i); return; }
      if (e.target.closest('.ep2-carta')) { if (!cerrada(cur)) fin(cur.k); return; }
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'bot') { if (pausa) return; pausa = true; const id = await anilloBotillero(); pausa = false;
        if (id) { const P = profile(); if (P.botillero !== id) { P.botillero = id; saveProfile(); } b.outerHTML = botonBotillero(eu); } return; }
      // (TU PELOTARI, A PERSONALIZARLO DESDE AQUÍ —28 dic 2026; el autor: «La elección de pelotari debería ser más viable», «La personalización»—: al volver, tu carta y tu sitio en la fila, con
      // tu cara y tu nombre de ahora; y a quien pidió elegir, el nombre también —yo—)
      if (b.dataset.a === 'personaliza') { if (pausa) return; pausa = true; await personaliza(); pausa = false;
        const it = items[0]; yo.name = it.name = nombreTuyo(); it.img = figMia(); minis[0].insertAdjacentHTML('afterend', mini(it, 0)); const n = minis[0].nextElementSibling; minis[0].remove(); minis[0] = n; b.firstElementChild.style.backgroundImage = `url('${figuraDeId(tuAspectoId()) || pelotariSrc(nombreTuyo(), 'azul')}')`; idx = -1; pon(0, true); return; }
      if (b.dataset.a === 'ok' && cerrada(cur)) return;
      fin(b.dataset.a === 'ok' ? cur.k : null);
    });
  });
}
let ep2Css = false;
function cssElige() {
  if (ep2Css || typeof document === 'undefined') return; ep2Css = true;
  const st = document.createElement('style'); st.textContent = `
@property --ep2-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes ep2-gira{to{--ep2-a:360deg}}
@keyframes ep2-entra{from{opacity:0;transform:translateX(-16px) scale(.96)}to{opacity:1;transform:none}}
.lg-card.ep2-pant{gap:clamp(8px,2.6vh,20px)}
.ep2{display:grid;grid-template-columns:var(--ep2w,160px) minmax(0,560px);justify-content:center;align-items:center;gap:clamp(14px,3.2vw,44px)}
.ep2-carta{position:relative;display:grid;place-items:center;align-self:stretch;min-height:0;cursor:pointer}
.ep2-carta::before{content:"";position:absolute;inset:-18% -40%;z-index:-1;background:radial-gradient(closest-side,rgba(92,141,255,.34),transparent);pointer-events:none}
.ep2-carta>.gx-card{animation:ep2-entra .3s cubic-bezier(.2,.9,.3,1)}
.ep2-ficha{display:flex;flex-direction:column;gap:clamp(8px,1.8vh,14px);min-width:0;padding:clamp(10px,2.2vh,18px) clamp(12px,2vw,22px);border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(14,6,32,.62)}
.ep2-cab{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ep2-nom{display:flex;flex-direction:column;gap:4px;min-width:0}
.ep2-nom small{font:700 12px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d9cdef;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ep2-ficha.mia .ep2-nom small{color:#8fb2ff}.ep2-ficha.premium .ep2-nom small{color:#ffd166}
.ep2-nom b{font:400 clamp(26px,7vh,44px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ep2-chips{flex:none;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:55%}
.ep2-chip{padding:5px 10px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);font:700 12px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.ep2-chip.oro{border-color:rgba(255,209,102,.6);background:rgba(255,209,102,.12);color:#ffd166}
.ep2-logro{display:inline-flex;align-items:center;gap:5px;color:#ffd166!important}
.ep2-pant .pt-acc .lg-btn.c3-jugar:disabled{background:rgba(255,255,255,.05)!important;border:1px dashed rgba(255,209,102,.55)!important;color:#ffd166!important;box-shadow:none!important;opacity:1!important;cursor:default;animation:none!important}
.ep2-pant .pt-acc .lg-btn.c3-jugar:disabled::before,.ep2-pant .pt-acc .lg-btn.c3-jugar:disabled::after{display:none!important}
/* (con sitio arriba y abajo: la negrita se cortaba dos píxeles) */
.ep2-arq{margin:0;min-height:2.9em;padding-block:2px;font:500 14px/1.3 var(--f-body,system-ui),sans-serif;color:#d9cdef;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ep2-arq b{color:#fff;font-weight:700}
/* (personalizar el tuyo, arriba a la derecha, como en el menú: con tu cara) */
.ep2-pers{flex:none;display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 18px 0 4px;border:0;border-radius:999px;background:linear-gradient(90deg,#4a35b8,#6a3fd8);color:#fff;cursor:pointer;font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:filter .12s}
.ep2-pers:hover{filter:brightness(1.15)}.ep2-pers:focus-visible{outline:3px solid #ff4fc8;outline-offset:2px}.ep2-pers i{flex:none;width:38px;height:38px;border-radius:50%;background:#5c86f0 45% 4%/230% auto no-repeat}
.ep2-qs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(6px,1.5vh,12px) clamp(14px,2.6vw,30px)}
.ep2-q{display:flex;flex-direction:column;gap:4px;--qc:#d9cdef}
.ep2-q>span{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.ep2-q small{font:700 12px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#d9cdef}
.ep2-q b{font:800 clamp(16px,4.4vh,22px)/1 var(--f-cond,'MZ Cond'),sans-serif;color:var(--qc)}
.ep2-q i{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden}
.ep2-q em{display:block;height:100%;width:0;border-radius:2px;background:var(--qc);transition:width .35s cubic-bezier(.2,.8,.2,1)}
.ep2-q[data-q=velocidad]{--qc:#3ad0ff}.ep2-q[data-q=potencia]{--qc:#ff8a3d}.ep2-q[data-q=manos]{--qc:#52e08f}
.ep2-q[data-q=remate]{--qc:#ffd166}.ep2-q[data-q=defensa]{--qc:#8fb2ff}.ep2-q[data-q=fondo]{--qc:#c9a8ff}
.ep2-pant .pt-pie .c3-info{overflow:hidden}
.ep2-fila{position:relative;display:flex;gap:5px;min-width:0;max-width:100%;padding:3px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.ep2-fila.desborda{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}
.ep2-fila::-webkit-scrollbar{display:none}
.ep2-mini{position:relative;flex:none;width:clamp(52px,13.6vh,72px);aspect-ratio:1;padding:0;border-radius:8px;border:0;--ep2-b:rgba(255,255,255,.18);background:linear-gradient(180deg,#43297e,#1d1040);overflow:hidden;cursor:pointer;color:#fff;transition:transform .15s}
.ep2-mini:hover{transform:translateY(-2px)}
.ep2-mini>img{position:absolute;left:50%;top:4%;width:120%;max-width:none;height:auto;translate:-50% 0;pointer-events:none}
.ep2-mini::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--ep2-b);background:linear-gradient(180deg,rgba(12,5,30,.35),transparent 30%,transparent 48%,rgba(12,5,30,.84));pointer-events:none}
.ep2-mini>b{position:absolute;left:4px;top:3px;z-index:1;display:flex;font:800 12px/1 var(--f-cond,'MZ Cond'),sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.ep2-mini>span{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:3px 3px 4px;background:rgba(12,5,30,.94);font:800 clamp(11px,1.8vh,13px)/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.015em;text-transform:uppercase;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ep2-mini>span[data-f="1"]{font-size:calc(clamp(11px,1.8vh,13px) - 1px)}.ep2-mini>span[data-f="2"]{font-size:calc(clamp(11px,1.8vh,13px) - 2px)}.ep2-mini>span[data-f="3"]{font-size:calc(clamp(11px,1.8vh,13px) - 3px)}
.ep2-mini.mia{background:linear-gradient(180deg,#7aa2ff,#3a5bd6)}
.ep2-mini.premium{--ep2-b:rgba(255,209,102,.75);background:linear-gradient(180deg,#4a3514,#140c04)}
.ep2-mini.ley-leyenda{--ep2-b:rgba(255,191,153,.7);background:linear-gradient(180deg,#9a1834,#24040c)}.ep2-mini.ley-icono{--ep2-b:rgba(255,231,166,.85);background:linear-gradient(180deg,#fff8e6,#c9a35a)}
.ep2-mini.cerrada>img{filter:grayscale(1) brightness(.45)}.ep2-mini.cerrada>b{color:#ffd166}
.ep2-mini.on::before{content:"";position:absolute;inset:0;z-index:2;border-radius:inherit;padding:3px;background:conic-gradient(from var(--ep2-a),#ff4fc8,#8a3cff 25%,#ff4fc8 50%,#ffc94d 62%,#ff4fc8 75%,#8a3cff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:ep2-gira 3s linear infinite;pointer-events:none}
.ep2-mini.on{box-shadow:0 0 14px rgba(255,79,200,.45)}
@media (orientation:portrait){.ep2-pers{padding-right:13px;font-size:15px}.ep2{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:center}.ep2-carta{align-self:center}}
@media (prefers-reduced-motion:reduce){.ep2-carta>.gx-card,.ep2-mini.on::before{animation:none}.ep2-q em{transition:none}}`;
  document.head.appendChild(st);
}
/** El botillero que te acompaña (el autor, 25 de noviembre de 2026: «que cuando elijas pelotari también puedas elegir
 *  entrenador… como en el FIFA, que puedas elegir cuál es tu botillero… el palmarés del botillero, cuántas txapelas ha
 *  conseguido»). En el pie de «Elige tu pelotari», junto a «Jugar», el tuyo con su cara y su nombre; al tocarlo, el anillo
 *  de sus cartas. Se guarda en el perfil (botillero) y es el que se sienta contigo en el descanso (game/fronton.js). */
const botonBotillero = (eu) => { const B = botilleroDe(profile().botillero); cssBotillero();
  return `<button type="button" class="lg-btn bo-elige" data-a="bot" style="--eq:${B.camiseta}" aria-label="${eu ? 'Botileroa' : B.girl ? 'Botillera' : 'Botillero'}: ${esc(B.nombre)}"><img src="${retratoBotillero(B)}" alt="" draggable="false"><span><small>${eu ? 'Botileroa' : B.girl ? 'Botillera' : 'Botillero'}</small><b>${esc(B.nombre)}</b></span></button>`; };
// (su carta, con la silueta de las de los pelotaris: la categoría, por sus txapelas; la cinta de la corona, de su camiseta;
// a la izquierda, sus txapelas en grande y el escudo de su pueblo; debajo, las finales a las que llegó y desde cuándo)
function botilleroCard(B, lang) {
  const t = B.txapelas >= 15 ? 'oro' : B.txapelas >= 8 ? 'plata' : 'bronce', escudo = escudoDe(B.pueblo);
  const N = lang === 'eu' ? ['Finalak', 'Noiztik'] : ['Finales', 'Desde'];
  return `<span class="gx-card azul t-${t} bo-carta${escudo ? ' con-escudo' : ''}" style="--w:170px;--eq:${B.camiseta}">
    <span class="gx-face"></span><span class="gx-eq"></span><span class="gx-lin"></span><span class="gx-fig"><img src="${figuraBotillero(B)}" alt="" draggable="false" decoding="async"></span>
    <span class="gx-ovr"><b>${B.txapelas}</b><small>${lang === 'eu' ? 'Txapel' : 'Txap.'}</small>${escudo ? `<img class="gx-esc" src="${escudo}" alt="" draggable="false" decoding="async">` : ''}</span>
    <span class="gx-pie"><span class="gx-nm">${esc(B.nombre)}</span><span class="gx-st">${[B.finales, B.desde].map((v, i) => `<span><b>${v}</b><small>${N[i]}</small></span>`).join('')}</span></span></span>`;
}
/** El anillo de los botilleros, encima de «Elige tu pelotari». Devuelve el id del elegido o null (Volver, Escape). */
function anilloBotillero() {
  efCss(); cssCarrusel(); cssBotillero();
  const eu = isEU(), lang = eu ? 'eu' : 'es', sel = botilleroDe(profile().botillero).id;
  return new Promise(res => {
    const flecha = (lado) => `<button type="button" class="c3-flecha ${lado}" aria-label="${lado === 'izq' ? 'Anterior' : 'Siguiente'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${lado === 'izq' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
    const port = (B) => `<button type="button" class="c3-port ep-port" data-b="${B.id}" aria-label="${esc(B.nombre)}">${botilleroCard(B, lang).replace(/^(<span[^>]*>)/, '$1<i class="ep-aura" aria-hidden="true"></i>')}${B.id === sel ? `<i class="ep-tu">${eu ? 'Zurea' : B.girl ? 'La tuya' : 'El tuyo'}</i>` : ''}</button>`;
    const r = lgPanel(`${ptCabecera({ atras: eu ? 'Itzuli' : 'Volver', kicker: eu ? 'Zure botileroa' : 'Botilleros y botilleras', titulo: eu ? 'Aukeratu botileroa' : 'Elige quién te asiste' })}
      <div class="c3" data-notr><div class="c3-escena" role="group" aria-roledescription="carrusel" aria-label="${eu ? 'Botileroak' : 'Botilleros'}">${flecha('izq')}<div class="c3-anillo">${BOTILLEROS.map(port).join('')}</div>${flecha('der')}</div></div>
      ${ptPie({ botones: `<button type="button" class="lg-btn go c3-jugar" data-a="ok">${eu ? 'Aukeratu' : 'Elegir'}</button>` })}`);
    r.firstElementChild.classList.add('ef-card', 'c3-card', 'c3-pant', 'ep-pant', 'bo-pant');
    const info = r.querySelector('.c3-info'), ok = r.querySelector('[data-a="ok"]'); let cur = botilleroDe(sel);
    const car = carrusel3d(r.querySelector('.c3-escena'), { ar: CARTA_ALTO, banda: true, inicio: Math.max(0, BOTILLEROS.findIndex(B => B.id === sel)),
      alCambiar: (i) => { const B = BOTILLEROS[i]; if (!B) return; cur = B;
        info.querySelector('.c3-que b').textContent = B.nombre; info.querySelector('.c3-que span').textContent = `${B.pueblo} · ${B.estilo[lang] || B.estilo.es}`;
        ok.textContent = eu ? `${B.nombre} aukeratu` : `Con ${B.nombre}`; reanima(info.querySelector('.c3-que')); } });
    r.querySelectorAll('.c3-flecha').forEach((f, i) => f.addEventListener('click', (e) => { e.stopPropagation(); car.paso(i ? 1 : -1); }));
    const fin = (id) => { car.destroy(); removeEventListener('keydown', tecla, true); lgFuera(r); res(id); };
    const tecla = (e) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(null); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopImmediatePropagation(); e.preventDefault(); car.paso(e.key === 'ArrowRight' ? 1 : -1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); if (e.target.closest?.('button:not(.c3-anillo > *)')) return; e.preventDefault(); fin(cur.id); }
    };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      const c = e.target.closest('.ep-port'); if (c) return fin(c.dataset.b);
      const b = e.target.closest('[data-a]'); if (!b) return;
      fin(b.dataset.a === 'ok' ? cur.id : null);
    });
  });
}
let boCss = false;
function cssBotillero() {
  if (boCss || typeof document === 'undefined') return; boCss = true;
  const st = document.createElement('style'); st.textContent = `
.pt-acc .lg-btn.bo-elige{display:flex;align-items:center;gap:10px;padding:4px 16px 4px 5px;text-align:left;text-transform:none}
.bo-elige img{flex:none;width:40px;height:40px;border-radius:50%;object-fit:cover;object-position:50% 12%;background:#1a0f2e;box-shadow:0 0 0 2px var(--eq,#2f8f5b)}
.bo-elige span{display:flex;flex-direction:column;line-height:1.05;min-width:0}
.bo-elige small{font:700 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#d9cdef}
.bo-elige b{font:800 clamp(15px,3.8vh,19px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}
.gx-card.bo-carta .gx-st{grid-template-columns:1fr 1fr}
.gx-card.bo-carta .gx-fig>img{position:absolute;left:50%;top:0;width:150%;height:auto;max-width:none;object-fit:initial;transform:translateX(-50%)}
@media (orientation:portrait){.pt-acc .lg-btn.bo-elige{flex:1.2 1 0}}`;
  document.head.appendChild(st);
}
/** Antes de la primera ronda de un campeonato: con qué pelotari lo juegas entero. Devuelve true si se ha elegido (y ya
 *  está puesto en el torneo); con «Volver», sigue el que había y no se vuelve a preguntar sola */
export async function eligePelotari(T, yo) {
  const k = await anilloPelotari({ kicker: `${(KINDS[T.kind] || KINDS.mano).full} · ${T.comarcaName || ''}`, sel: T.yo?.name || '', yo, bonus: youBonus(T), role: T.kind === 'parejas' ? 'Del' : 'Mano' });
  if (k === null) { tuyoAlDia(T, yo.name); if (!T.elegido) { T.elegido = true; save(T); } return false; }
  ponPelotari(T, k ? elegibles().find(q => q.name === k) || estrellaElegida(k) : null, yo); return true;
}
/** Antes de un partido suelto (partido libre, Frontones, pelota en casa): con qué pelotari lo juegas. Se recuerda el
 *  último (perfil, pelotaYo). Devuelve undefined con «Volver»; null, con el tuyo; o { name, town, stats }, que es lo que
 *  espera el partido en «yo» (game/fronton.js): sales con su figura, su nombre a la espalda y sus cualidades */
export async function eligePelotariLibre(yo, kicker = '') {
  const P = profile(), k = await anilloPelotari({ kicker, sel: P.pelotaYo || '', yo });
  if (k === null) return undefined;
  if ((P.pelotaYo || '') !== k) { P.pelotaYo = k; saveProfile(); }
  const E = k && estrellaDe(k); if (E && estrellaConseguida(E)) return { name: E.name, town: E.town, stats: statsEstrella(E), estrella: E.id, bonus: bonusElegido({ estrella: E.id }) };
  const q = k && elegibles().find(x => x.name === k);
  return q ? { name: q.name, town: q.town, stats: pelotariStats(`${q.name} ${q.town}`, q.lv), bonus: bonusElegido(q) } : null;
}
/** Una estrella elegida, como un pelotari de elegibles (solo si ya es tuya) */
const estrellaElegida = (k) => { const E = estrellaDe(k); return E && estrellaConseguida(E) ? { name: E.name, town: E.town, lv: 3, estrella: E.id } : null; };
const rivalBonus = (p) => ((p.lv || 2) - 2) * 3;
// el frontón de cada partido, a elegir antes de jugar: el de la plaza del pueblo (cada pueblo tiene el suyo, de su
// comarca), el cubierto del pueblo o el Labrit de Iruña; en Campeonatos, también el de otro pueblo (se va allí)
// (los textos, ya en su idioma: el traductor no sabe poner el nombre del pueblo delante en euskera)
// (fuera: el cubierto de otro pueblo, el del rival o uno de la comarca, o.fuera; solo en el torneo)
const SEDE = { plaza: (h) => h || (isEU() ? 'Herria' : 'Tu pueblo'), cubierto: () => isEU() ? 'Estalia' : 'Cubierto', labrit: () => 'Labrit · Iruña',
  fuera: (h, o) => isEU() ? `${o?.fuera} · estalia` : `Cubierto de ${o?.fuera}`, otro: () => isEU() ? 'Beste herri bat' : 'Otro pueblo' };
const SEDE_CORTO = { plaza: (h) => h || (isEU() ? 'Herria' : 'Pueblo'), cubierto: () => isEU() ? 'Estalia' : 'Cubierto', labrit: () => 'Labrit', fuera: (h, o) => o?.fuera || '' };
const SEDE_SUB = { plaza: () => isEU() ? 'Herriko frontoia: elizaren ondoan, udaletxeko plazan edo kalean' : 'El del pueblo: junto a la iglesia, en la plaza del ayuntamiento o en la calle', cubierto: () => isEU() ? 'Harmailak dituen pilotalekua' : 'Pabellón con grada',
  labrit: () => isEU() ? 'Finalen frontoia' : 'El frontón de las finales', fuera: () => isEU() ? 'Beste herri bateko pilotaleku estalia' : 'El pabellón de otro pueblo de la comarca',
  otro: () => isEU() ? 'Jokatu beste herri bateko frontoian' : 'Juega en el frontón de otro pueblo' };
const FRONTON = () => isEU() ? 'Frontoia' : 'Frontón';
// A CUÁNTOS TANTOS (30 nov 2026; el autor: «me parece interesante que se pueda elegir a cuántos tantos queremos jugar los
// partidos»). La duración ya se elegía (rules.js: rápido, normal, largo o profesional, que alarga los tantos de cada ronda),
// pero escondida en «Más opciones» de la ventana del partido y nunca en un torneo. Aquí, junto al VS: un botón con los
// tantos del partido que toca y, debajo, el nombre de la duración; cada toque pasa a la siguiente y todo lo del cuadro que
// dice «a N tantos» (data-tb, con los tantos de base de su ronda) se pone al día
const durNombre = () => ((isEU() ? TEXT.eu : TEXT.es).dur || TEXT.es.dur)[1][duracionElegida()];
// («a 12 tantos»; en euskera, «12 tantora», como en las columnas del cuadro: la caja no pasa por el traductor, data-notr)
const aTantos = (n) => isEU() ? `${n} tantora` : `A ${n} tantos`;
const durHtml = (base) => `<button type="button" class="tq-a tq-dur" data-dur data-notr aria-label="${isEU() ? 'Aldatu partiden iraupena' : 'Cambiar a cuántos tantos se juega'}"><span data-tb="${base}">${aTantos(tantosDe(base))}</span><u>${esc(durNombre())}</u></button>`;
function durClick(e, r) {
  const b = e.target.closest('[data-dur]'); if (!b) return false;
  ponDuracion(DURACIONES[(DURACIONES.indexOf(duracionElegida()) + 1) % DURACIONES.length]);
  r.querySelectorAll('[data-tb]').forEach(x => { x.textContent = aTantos(tantosDe(+x.dataset.tb)); });
  r.querySelectorAll('[data-dur] u').forEach(x => { x.textContent = durNombre(); });
  return true;
}
export const sedeHtml = (o, here) => !o?.sedes?.length ? '' : `<button type="button" class="tq-sede" data-sede aria-haspopup="dialog" aria-expanded="false" data-notr><span>${FRONTON()}</span>${esc(SEDE_CORTO[o.sede](here, o))}</button>`;
// (al tocarlo, la lista; lo elegido se apunta en o.sede; «Otro pueblo» abre la lista de pueblos y devuelve su id)
async function sedeClick(e, r, o, here) {
  const b = e.target.closest('[data-sede]'); if (!b) return false;
  const k = await eligeFronton(b, o, here);
  if (k === 'otro') return { otro: await otroPueblo(here) };
  if (k && k !== o.sede) { o.sede = k; o.onSede?.(k); b.lastChild.textContent = SEDE_CORTO[k](here, o); }
  return true;
}
// «Elige tu frontón», como elegir estadio en los juegos de fútbol: una tarjeta grande por frontón con la cancha tal como
// se juega (sacada del propio partido, con los pelotaris y el público: ui/frontonFotos.js) y, si la hay, la foto del de
// verdad en una esquina («El de verdad»: el Labrit, la plaza de Leitza). Debajo, su nombre, dónde está y cómo es. Se toca
// una para elegirla y «Jugar aquí»; «Otro pueblo» abre los frontones de las demás sedes. Hasta el 13 de noviembre de 2026
// era una lista corta de nombres junto al botón. Devuelve el elegido, 'otro' o null (con «Volver», Escape o fuera)
const EF_CSS = `
.ef-card{display:flex;flex-direction:column;gap:12px;max-height:100%;min-height:0}
.ef-head small{display:block;color:var(--rosa);font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.1em;text-transform:uppercase}
.ef-head h2{margin:var(--t-mt) 0 0;font:400 var(--fs-2xl)/1 var(--f-display);text-transform:uppercase}
.ef-head p{margin:6px 0 0;color:var(--lila2);font:500 var(--fs-sm)/1.35 var(--f-body);max-width:62ch}
.ef-row{display:grid;grid-auto-flow:column;grid-auto-columns:clamp(220px,30vw,340px);gap:16px;overflow-x:auto;overflow-y:hidden;padding:8px 4px 12px;scroll-snap-type:x proximity;scrollbar-width:none;min-height:0}
.ef-row::-webkit-scrollbar{display:none}
.ef-it{scroll-snap-align:center;display:flex;flex-direction:column;min-width:0;padding:0;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,#24104a,#170833);color:#fff;text-align:left;cursor:pointer;overflow:hidden;transition:transform var(--d-encima,200ms) var(--ease,ease),border-color .2s,box-shadow .2s}
.ef-it:hover,.ef-it:focus-visible{transform:translateY(-3px);border-color:rgba(255,122,200,.5)}
.ef-it.on{border-color:#ffd166;box-shadow:0 0 0 1px #ffd166,0 0 16px rgba(255,209,102,.4),0 12px 26px rgba(0,0,0,.45);transform:translateY(-4px)}
.ef-pic{position:relative;display:block;flex:none;aspect-ratio:16/10;background:#170833;overflow:hidden}
.ef-pic>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ef-pic>.ico{position:absolute;inset:0;margin:auto;width:38%;height:auto;opacity:.8}
.ef-real{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:2px;width:34%;padding:4px 4px 3px;border-radius:8px;background:rgba(18,6,40,.55);border:1px solid rgba(255,255,255,.18)}
.ef-real img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px}
.ef-real small{font:800 10px/1.1 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;color:#ffe6a6;text-align:center;max-width:100%}
.ef-txt{display:flex;flex-direction:column;flex:none;gap:3px;padding:10px 14px 14px}
.ef-txt small{color:var(--rosa);font:800 var(--fs-xs)/1.2 var(--f-cond);letter-spacing:.1em;text-transform:uppercase}
.ef-txt b{font:400 var(--fs-xl)/1.05 var(--f-display);text-transform:uppercase}
.ef-txt em{align-self:flex-start;margin-top:2px;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.08);color:#ffd166;font:800 var(--fs-xs)/1.3 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;font-style:normal}
.ef-txt span{color:var(--lila2);font:500 var(--fs-sm)/1.35 var(--f-body)}
.ef-it.on .ef-txt em{background:#ffd166;color:#2a1450}
.ef-otro .ef-pic{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:2px}
.ef-otro .ef-pic img{position:static;width:100%;height:100%;object-fit:cover}
@media (prefers-reduced-motion:reduce){.ef-it{transition:none}.ef-it.on,.ef-it:hover{transform:none}}
@media (orientation:landscape) and (max-height:500px){.ef-head p{display:none}.ef-row{grid-auto-columns:clamp(180px,26vw,280px)}.ef-txt{padding:8px 12px 10px}.ef-txt span{display:none}}
@media (orientation:portrait) and (max-width:700px){.ef-row{grid-auto-flow:row;grid-template-columns:1fr;grid-auto-columns:auto;grid-auto-rows:max-content;overflow-x:hidden;overflow-y:auto;scroll-snap-type:y proximity}}
.efp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));grid-auto-rows:max-content;gap:12px;min-height:0;overflow-y:auto;padding:4px 2px 8px}
@media (orientation:portrait) and (max-width:700px){.efp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.efp-grid .ef-txt b{font-size:var(--fs-lg)}
`;
const efCss = () => { if (!document.getElementById('ef-css')) { const st = document.createElement('style'); st.id = 'ef-css'; st.textContent = EF_CSS; document.head.appendChild(st); } };
const idDe = (nombre) => LEVELS.find(l => l.name.split(' /')[0] === nombre)?.id || '';
const comarcaDe = (id) => COMARCAS.find(c => c.id === levelById(id)?.comarca)?.name || '';
// LA FILA DE PORTADAS (8 dic 2026; el autor: «El carrusel de frontones quiero que sea también como el carrusel de
// competiciones. No me gusta que sea en 3D giratorio»). Los frontones —«Frontones», «Elige tu frontón» y «¿En qué
// frontón?»— se eligen ahora como los campeonatos de la pestaña Campeonatos del menú de pelota: una fila plana de bloques
// (pm-t pm-c, cssMenuD) que se desliza de lado, con la foto de cada uno de fondo, arriba lo que es y abajo su nombre; el
// elegido, con el filo de colores que gira. Tocar uno lo elige (y debajo sale dónde está y cómo es); tocar el elegido, el
// botón de abajo o Intro: a jugar. En el ordenador, con pasar el ratón ya se elige y la rueda lo desliza de lado. Las fotos,
// solo las que se van a ver: con setenta frontones no se cargan todas a la vez. Antes, desde el 17-18 nov, el anillo 3D de
// carrusel3d.js, como el de los campeonatos de entonces.
// fila: el contenedor .pm-fila con un bloque por opción (data-foto, la foto); alElegir(i, bloque), alJugar(i).
// Devuelve { destroy, elige(i, ver), paso(±1), actual() }
function filaCartas(fila, { inicio = 0, alElegir, alJugar }) {
  const C = [...fila.children]; let cur = null;
  const ver = (c, suave) => fila.scrollTo({ left: Math.max(0, c.offsetLeft - (fila.clientWidth - c.offsetWidth) / 2), behavior: suave ? 'smooth' : 'auto' });
  const elige = (i, mira = false, suave = true) => { const c = C[i]; if (!c) return;
    if (c !== cur) { if (cur) { cur.classList.remove('sel'); cur.setAttribute('aria-selected', 'false'); } c.classList.add('sel'); c.setAttribute('aria-selected', 'true'); cur = c; alElegir?.(i, c); }
    if (mira) ver(c, suave); };
  const pon = (c) => { if (c.dataset.foto) c.style.setProperty('--foto', `url('${c.dataset.foto}')`); };
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { pon(e.target); io.unobserve(e.target); } }), { root: fila, rootMargin: '0px 60% 0px 60%' }) : null;
  C.forEach(c => { if (io) io.observe(c); else pon(c); });
  const de = (e) => { const c = e.target.closest?.('.pm-t'); return c && c.parentElement === fila ? c : null; };
  const sinPasar = alPasar(fila, (e) => { if (e.pointerType !== 'mouse') return; const c = de(e); if (c) elige(C.indexOf(c)); });
  // (CON DOS DEDOS —22 dic 2026; el autor, en el portátil: «el carrusel no funciona con los dos dedos y debería funcionar»—. La rueda del ratón da
  // saltos de cien píxeles y pasaba; el panel táctil da pasos de dos o tres, y con cada uno la fila, que se encaja sola en la carta más cercana,
  // volvía a su sitio: no se movía. Ahora, en cuanto llega la rueda o el panel, la fila deja de encajarse —eso es para el dedo— y sigue a los dedos,
  // vayan de lado o de arriba abajo)
  const rueda = (e) => { const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? fila.clientWidth : 1); if (!d) return;
    e.preventDefault(); if (fila.style.scrollSnapType !== 'none') fila.style.scrollSnapType = 'none'; fila.scrollLeft += d; };
  const toca = (e) => { const c = de(e); if (!c) return; e.stopPropagation(); const i = C.indexOf(c); if (c === cur) alJugar?.(i); else elige(i, true); };
  fila.addEventListener('wheel', rueda, { passive: false }); fila.addEventListener('click', toca);
  const i0 = Math.max(0, Math.min(C.length - 1, inicio)); elige(i0);
  requestAnimationFrame(() => { if (C[i0]) ver(C[i0], false); });
  // (LAS FLECHAS —16 dic 2026, noche; el autor: «no puedo navegar por esa página de frontones. No veo los botones de navegación»—: a los
  // dos lados de la fila, una para cada lado; cada toque pasa una página —las cartas que se ven menos una— y elige la del medio. Se apagan
  // en los extremos. En el ordenador siguen las flechas del teclado y la rueda; en el móvil, también se puede deslizar)
  const caja = fila.parentElement, F = (d) => `<button type="button" class="fc-flecha ${d < 0 ? 'izq' : 'der'}" aria-label="${isEU() ? (d < 0 ? 'Aurrekoak' : 'Hurrengoak') : (d < 0 ? 'Anteriores' : 'Siguientes')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
  caja?.insertAdjacentHTML('beforeend', F(-1) + F(1)); const [fi, fd] = caja ? caja.querySelectorAll(':scope > .fc-flecha') : [];
  const extremos = () => { if (!fi) return; const max = fila.scrollWidth - fila.clientWidth; fi.hidden = fila.scrollLeft < 6; fd.hidden = fila.scrollLeft > max - 6 || max < 6; };
  // (de cuántas filas es: las cartas que van una debajo de otra en la primera columna; «Frontones», en el ordenador, de dos)
  const filas = () => { const x0 = C[0]?.offsetLeft; let n = 0; while (n < C.length && C[n].offsetLeft === x0) n++; return Math.max(1, n); };
  const pagina = (d) => { const w = C[0]?.offsetWidth || 200, n = Math.max(1, Math.floor(fila.clientWidth / (w + 8)) - 1); elige(Math.max(0, Math.min(C.length - 1, C.indexOf(cur) + d * n * filas())), true); };
  const flecha = (e) => { const b = e.target.closest('.fc-flecha'); if (!b) return; e.stopPropagation(); pagina(b.classList.contains('izq') ? -1 : 1); };
  caja?.addEventListener('click', flecha); fila.addEventListener('scroll', extremos, { passive: true }); requestAnimationFrame(() => requestAnimationFrame(extremos));
  return {
    elige, actual: () => C.indexOf(cur),
    paso: (d) => elige(Math.max(0, Math.min(C.length - 1, C.indexOf(cur) + d * filas())), true),
    // (arriba y abajo, dentro de su columna, cuando hay más de una fila)
    sube: (d) => { const f = filas(), i = C.indexOf(cur), j = i + d; if (f > 1 && j >= 0 && j < C.length && Math.floor(j / f) === Math.floor(i / f)) elige(j, true); },
    destroy: () => { io?.disconnect(); sinPasar(); fila.removeEventListener('wheel', rueda); fila.removeEventListener('click', toca); fila.removeEventListener('scroll', extremos); caja?.removeEventListener('click', flecha); fi?.remove(); fd?.remove(); },
  };
}
// (las flechas e Intro de una fila, aquí y solo aquí: estas pantallas se abren encima del menú de pelota, que también las
// oye. Escape: atrás)
const teclasFila = (car, fin, jugar) => (e) => {
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopImmediatePropagation(); e.preventDefault(); car.paso(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.stopImmediatePropagation(); e.preventDefault(); car.sube?.(e.key === 'ArrowDown' ? 1 : -1); }
  else if (e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); if (e.target.closest?.('button:not(.pm-t)')) return; e.preventDefault(); jugar(); }
};
// (para elegir entre unas pocas portadas: «Elige tu frontón» y «Otro pueblo», a pantalla entera, con la misma fila.
// items: [{ k, img, mosaico: [urls], real: [url, texto], small, name, linea }]; devuelve la k elegida o null)
function carruselElige({ kicker, titulo, items, sel, ok, btn }) {
  css(); efCss(); cssCarrusel(); cssMenuD(); if (!document.getElementById('frg-css')) { const st = document.createElement('style'); st.id = 'frg-css'; st.textContent = FR_CSS; document.head.appendChild(st); }
  const eu = isEU();
  return new Promise(res => {
    const carta = (it, i) => `<button type="button" class="pm-t pm-c frg-c" data-k="${it.k}" aria-label="${esc(it.name)}"${it.img ? ` data-foto="${it.img}"` : ''} style="--d:${Math.min(i, 8) * 0.04}s">${it.mosaico?.length ? `<span class="c3-mosaico">${it.mosaico.map(u => `<img src="${u}" alt="" decoding="async">`).join('')}</span>` : ''}${it.real?.[0] ? `<i class="c3-real"><img src="${it.real[0]}" alt="" decoding="async"><small>${esc(it.real[1])}</small></i>` : ''}<span class="pm-top"><small>${esc(it.small || '')}</small></span><span class="pm-pie"><b>${esc(it.name)}</b></span></button>`;
    const r = lgPanel(`${ptCabecera({ atras: eu ? 'Itzuli' : 'Volver', kicker: esc(kicker), titulo: esc(titulo) })}
      <div class="pt-medio frg-medio" data-notr><div class="pm-fila frg-fila" role="listbox" aria-label="${esc(titulo)}">${items.map(carta).join('')}</div></div>
      ${ptPie({ botones: `<button type="button" class="lg-btn go c3-jugar" data-a="ok">${esc(ok)}</button>` })}`);
    r.firstElementChild.classList.add('ef-card', 'pt-pant', 'frg-pant'); btn?.setAttribute('aria-expanded', 'true');
    const info = r.querySelector('.c3-info'); let cur = items[0];
    const car = filaCartas(r.querySelector('.frg-fila'), { inicio: Math.max(0, items.findIndex(it => it.k === sel)),
      alElegir: (i) => { const it = items[i]; if (!it) return; cur = it;
        info.querySelector('.c3-que b').textContent = it.linea?.[0] || ''; info.querySelector('.c3-que span').textContent = it.linea?.[1] || '';
        reanima(info.querySelector('.c3-que')); },
      alJugar: (i) => fin(items[i]?.k ?? null) });
    const fin = (k) => { car.destroy(); removeEventListener('keydown', tecla, true); btn?.setAttribute('aria-expanded', 'false'); lgFuera(r); res(k); };
    const tecla = teclasFila(car, () => fin(null), () => { if (cur) fin(cur.k); });
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      fin(b.dataset.a === 'ok' ? cur?.k ?? null : null);
    });
  });
}
function eligeFronton(btn, o, here) {
  const eu = isEU(), id = idDe(here);
  const items = o.sedes.map(k => {
    // (la foto pequeña: la del frontón de verdad, el Labrit y la plaza de Leitza; en los cubiertos, la del frontón real en
    // que se basa su arquitectura, data/frontonArq.js: «Como el de Isaba»)
    const aid = k === 'cubierto' ? id : k === 'fuera' ? o.fueraId : null, ref = aid ? ARQ_REF[arqDe(levelById(aid))] : null;
    const real = k === 'labrit' ? fotoFronton('labrit') : k === 'plaza' && id === 'leitza' ? fotoFronton('leitza') : ref ? fotoFronton(ref[0]) : '';
    const D = {
      plaza: [comarcaDe(id), eu ? `${here} · frontoia` : `Frontón de ${here}`, eu ? 'Kanpoan' : 'Al aire libre', SEDE_SUB.plaza()],
      cubierto: [comarcaDe(id), eu ? `${here} · estalia` : `Cubierto de ${here}`, eu ? 'Estalia · harmailak' : 'Cubierto · con grada', SEDE_SUB.cubierto()],
      labrit: ['Iruña · Pamplona', 'Frontón Labrit', eu ? 'Estalia · 1952' : 'Cubierto · 1952', eu ? '«La Bombonera», finalen frontoia' : '«La Bombonera»: el frontón de las finales'],
      fuera: [comarcaDe(o.fueraId), eu ? `${o.fuera} · estalia` : `Cubierto de ${o.fuera}`, eu ? 'Estalia · harmailak' : 'Cubierto · con grada', SEDE_SUB.fuera()],
    }[k];
    return { k, img: canchaImg(k === 'fuera' ? o.fueraId : id, k === 'fuera' ? 'cubierto' : k), real: real ? [real, ref ? (eu ? ref[2] : ref[1]) : (eu ? 'Benetakoa' : 'El de verdad')] : null, small: D[0], name: D[1], linea: [D[2], D[3]] };
  });
  if (o.otro) items.push({ k: 'otro', mosaico: LEVELS.filter(l => esSede(l.id) && l.id !== id).slice(0, 4).map(l => canchaImg(l.id, 'cubierto')).filter(Boolean),
    small: eu ? 'Txapelketen egoitzak' : 'Las sedes de los Campeonatos', name: SEDE.otro(), linea: [SEDE.otro(), SEDE_SUB.otro()] });
  return carruselElige({ kicker: eu ? 'Esku pilota' : 'Pelota a mano', titulo: eu ? 'Aukeratu frontoia' : 'Elige tu frontón', items, sel: o.sede, ok: eu ? 'Hemen jokatu' : 'Jugar aquí', btn });
}
// «Frontones» (pelota a mano): los frontones de verdad del capítulo «Frontones de Navarra» (data/frontones.js), para
// jugar en ellos y conocerlos. Arriba, los tres tipos de cancha para filtrar (plaza libre, pared izquierda y trinquete,
// con cuántos hay en el juego y cómo es cada uno); debajo, una tarjeta por frontón con su foto, dónde está, cómo es y su
// historia en una línea. Se toca uno y «Jugar aquí» (o dos toques). Devuelve el frontón elegido o null
const FR_CSS = `
.frg-tabs{display:flex;flex-wrap:wrap;gap:8px}
.frg-tabs button{min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font:700 var(--fs-sm)/1.1 var(--f-cond);letter-spacing:.04em;text-transform:uppercase;cursor:pointer}
.frg-tabs button b{margin-left:6px;color:var(--lila2);font-weight:800}
.frg-tabs button[aria-pressed=true]{background:#7ee0b0;border-color:transparent;color:#10241b}.frg-tabs button[aria-pressed=true] b{color:#10241b}
.frg-que{margin:0;color:var(--lila2);font:500 var(--fs-sm)/1.35 var(--f-body);max-width:72ch;min-height:2.7em}
.frg .ef-pic>img{filter:saturate(1.05)}
.frg .ef-txt span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.frg .ef-it[hidden]{display:none}
.ef-card .lg-btn.go:disabled{opacity:.45;cursor:default;filter:saturate(.6)}
.frg-fondo{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.frg-fondo i{position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .7s ease}
.frg-fondo i.on{opacity:.9}
.frg-fondo::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,5,30,.55) 0%,rgba(12,5,30,.2) 38%,rgba(12,5,30,.32) 62%,rgba(8,3,20,.86) 100%)}
.frg-zonas{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;min-width:0;max-width:62vw;padding:2px}
.frg-zonas::-webkit-scrollbar{display:none}
.frg-zonas button{flex:none;min-height:36px;padding:6px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(10,4,26,.42);color:#efe8ff;font:800 var(--fs-xs,12px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(6px)}
.frg-zonas button[data-z=mit]{border-color:rgba(255,209,102,.55);color:#ffe39a}
.frg-zonas button[aria-pressed=true]{background:#fff;color:#1a0b3f;border-color:transparent}
.frg-zonas button[data-z=mit][aria-pressed=true]{background:linear-gradient(135deg,#fff3c4,#ffd166 50%,#f5a623);color:#2a1600}
.c3-chip.frg-mit{background:linear-gradient(135deg,#fff3c4,#ffd166 50%,#f5a623);color:#2a1600;box-shadow:0 2px 10px rgba(0,0,0,.35)}
/* (la fila de frontones, filaCartas: los bloques de la pestaña Campeonatos, con la insignia en su fila de arriba; los
   míticos, con el filo y el rótulo dorados) */
.frg-medio{flex:1 1 auto;min-height:0;display:flex;position:relative;z-index:1}
/* (LA CABECERA Y EL PIE, POR ENCIMA DEL FONDO —16 dic 2026, noche; el autor, con sus capturas: «no puedo navegar por esa página de frontones. No
   veo los botones de navegación»—: el fondo difuminado, .frg-fondo, va posicionado, y la cabecera no: se pintaba encima de ella y la flecha de
   volver, el título y las pestañas —Míticos, Pared izquierda…— quedaban detrás de la imagen, borrosos y casi invisibles) */
.frg-pant .pt-top,.frg-pant .pt-pie{position:relative;z-index:2}
/* (y las flechas a los lados de la fila, para pasar de frontones sin tener que deslizar: filaCartas, flechas) */
.fc-flecha{position:absolute;top:50%;z-index:3;width:46px;height:46px;margin-top:-23px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(10,4,26,.62);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:opacity .2s ease,transform .15s ease}
.fc-flecha svg{width:22px;height:22px}
.fc-flecha.izq{left:max(4px,env(safe-area-inset-left,0px))}.fc-flecha.der{right:max(4px,env(safe-area-inset-right,0px))}
.fc-flecha:active{transform:scale(.92)}
.fc-flecha[hidden]{display:grid!important;opacity:0;pointer-events:none}
@media (hover:hover){.fc-flecha:hover{background:rgba(40,18,90,.85)}}
.frg-c .c3-chip{position:static;flex:none;font-size:11px;padding:4px 9px}
.pm-t.frg-c.frg-m{--c:#ffd166}
.frg-c.frg-m.sel{box-shadow:0 0 14px rgba(255,209,102,.45)}
.frg-c.frg-m.sel::before{background:conic-gradient(from var(--pm-a),#ffd166,#f5a623 25%,#fff3c4 50%,#f5a623 75%,#ffd166)}
.frg-c .c3-real{z-index:2}
@media (orientation:landscape) and (max-height:500px){.frg-zonas button{min-height:32px;padding:5px 10px}}
/* (de pie, los filtros en su propia fila, debajo del título: al lado lo apretaban hasta dejarlo en «FRON…») */
@media (orientation:portrait){.frg-pant .pt-top{flex-wrap:wrap;row-gap:8px}.frg-pant .pt-der{order:3;flex:1 1 100%;min-width:0}.frg-pant .frg-zonas{max-width:100%;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 24px),transparent)}}
@media (orientation:landscape) and (max-height:500px){.frg-que{display:none}}
/* (FRONTONES, EN GRANDE Y TODOS A LA VISTA —22 dic 2026; el autor, en el ordenador: «quiero más una vista grande de todos los frontones y el nombre del
   frontón muchísimo más grande, es muy pequeño. Y que se vea el frontón… se ve muy poco»—. Las cartas eran de pie y la imagen, que es apaisada, salía
   recortada a un tercio: del frontón se veía una franja. Ahora cada carta tiene la forma de su imagen, 16:10, y la enseña entera; en el ordenador y
   en la tableta van en dos filas que se pasan de lado —once o doce frontones a la vista—, en el móvil tumbado en una y de pie en tres. El nombre crece
   con la carta, hasta 44 px, y el velo oscuro solo va debajo de él: el frontón, limpio. La medida sale del alto que queda entre la cabecera y el pie) */
.frg-todos .frg-medio{container-type:size}
.frg-todos .frg-fila{--ff:1;--ch:calc((100cqh - 6px - (var(--ff) - 1) * 10px) / var(--ff));display:grid;grid-auto-flow:column;grid-template-rows:repeat(var(--ff),auto);grid-auto-columns:auto;align-content:center;justify-content:start}
@media (orientation:landscape) and (min-height:560px){.frg-todos .frg-fila{--ff:2}}
@media (orientation:portrait){.frg-todos .frg-fila{--ff:3}}
.frg-todos .frg-fila>.pm-c{width:min(calc(var(--ch) * 1.6),calc(100cqw - 24px));height:auto;aspect-ratio:16/10;align-self:auto;--fsz:cover;--fpos:50% 50%}
.frg-todos .frg-c::after{background:linear-gradient(180deg,rgba(15,6,35,.5) 0,rgba(15,6,35,0) 24%,rgba(15,6,35,0) 54%,rgba(15,6,35,.92))}
.frg-todos .frg-c .pm-pie b{font-size:clamp(18px,8.4cqi,44px);line-height:1.05}
.frg-todos .frg-c .pm-top small{font-size:clamp(12px,3.3cqi,16px)}
`;
const tipoTxt = (F) => { const eu = isEU(), T = TIPOS[F.tipo] || TIPOS.izquierda, a = typeof F.anio === 'number' ? ` · ${F.anio}` : '';
  return `${eu ? T.eu : T.nombre}${F.tipo === 'izquierda' ? (F.cubierto ? (eu ? ' · estalia' : ' · cubierto') : (eu ? ' · kanpoan' : ' · al aire libre')) : ''}${a}${F.sub ? ` · ${eu ? 'jada ez dago' : F.sub}` : ''}`; };
const primera = (t = '') => (String(t).match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
export function frontonesMenu() {
  efCss(); if (!document.getElementById('frg-css')) { const st = document.createElement('style'); st.id = 'frg-css'; st.textContent = FR_CSS; document.head.appendChild(st); }
  // (y al final, los dos trinquetes modernos inventados para el juego, con su imagen pintada en Higgsfield a partir de una
  // del propio partido, la misma cancha y el mismo encuadre: TRINQ_JUEGO)
  // (todos con imagen: su foto de verdad o la de su cancha. Los que no tienen foto libre, el Euskal Jai, que ya no existe,
  // el Atarrabia, el Jito Alai..., salían con una pelota de relleno y se quitaron de aquí; vuelven con la imagen de la
  // cancha del juego en la que se juega al elegirlos, sacada del propio partido (frontones-juego/fr-<id>.webp,
  // tools/frontones-cancha.mjs), y con su aviso, «La cancha del juego», para que no pase por una foto del de verdad.
  // 18 de noviembre de 2026)
  const fotoDe = (F) => (F.foto && fotoFronton(F.foto)) || canchaFoto(F.cancha), imgDe = (F) => fotoDe(F) || canchaFoto('fr-' + F.id);
  // (delante, los míticos: las réplicas de los grandes frontones de Navarra, Euskadi, La Rioja y Madrid, data/frontonesMiticos.js)
  // (30 nov 2026, el autor: agrupados por pared izquierda o sin ella, y los de pared izquierda primero: los cubiertos y los
  // de al aire; luego las plazas libres y los trinquetes)
  const ORDEN = (F) => F.tipo === 'trinquete' ? 3 : F.tipo === 'plaza' ? 2 : F.cubierto ? 0 : 1;
  const LISTA = [...MITICOS, ...DESTACADOS.map((F, i) => [F, i]).sort((a, b) => ORDEN(a[0]) - ORDEN(b[0]) || a[1] - b[1]).map(q => q[0]), ...TRINQ_JUEGO].filter(imgDe), eu = isEU();
  return new Promise(res => {
    let sel = null;
    // (desde el 8 dic 2026, la fila plana de los campeonatos, filaCartas: el autor, «No me gusta que sea en 3D giratorio».
    // Antes, desde el 17 nov, el anillo 3D, que sustituyó a una rejilla en la que en el móvil tumbado solo se veían las fotos
    // cortadas y una barra de filtros que sobraba: «no es una página web, es un videojuego». La foto de cada frontón; debajo,
    // del elegido, dónde está y cómo es)
    // (los míticos, con su insignia dorada y el filo dorado en vez del aviso de «La cancha del juego»: son las réplicas de los
    // de verdad)
    const MIT = new Set(MITICOS.map(F => F.id));
    const nomFron = (n) => (eu ? tr(n) : n);   // (en euskera, también los nombres: «Alloko frontoia»; esta fila lleva data-notr y salían en castellano)
    const cartaF = (F, i) => { const u = imgDe(F), T = TIPOS[F.tipo], mit = MIT.has(F.id);
      const chip = mit ? `<i class="c3-chip frg-mit">${eu ? 'Mitikoa' : 'Mítico'}</i>` : fotoDe(F) ? '' : `<i class="c3-chip">${eu ? 'Jokoko kantxa' : 'La cancha del juego'}</i>`;
      return `<button type="button" class="pm-t pm-c frg-c${mit ? ' frg-m' : ''}" data-f="${F.id}" aria-label="${esc(nomFron(F.nombre))}"${u ? ` data-foto="${u}"` : ''} style="--d:${Math.min(i, 8) * 0.04}s"><span class="pm-top"><small>${esc(eu ? T?.eu || '' : T?.nombre || '')}</small>${chip}</span><span class="pm-pie"><b>${esc(nomFron(F.nombre))}</b></span></button>`; };
    cssCarrusel(); cssMenuD();
    const CLAVE = clave('fronton-carta'); let f0 = ''; try { f0 = localStorage.getItem(CLAVE) || ''; } catch (e) { /* sin guardado */ }
    // (el autor, 28 nov 2026: «que sea más visual la elección de frontón… darle mucha más importancia y protagonismo al juego
    // de pelota». Arriba, saltos a cada tipo de cancha, encendido el del frontón elegido; detrás de todo, su imagen a pantalla
    // entera tras un velo oscuro)
    // (y desde el 30 nov 2026, por cómo es la cancha: pared izquierda, sin ella —la plaza libre— y trinquete. Antes, por zonas)
    const DJ = new Set(TRINQ_JUEGO), ZONAS = [['mit', eu ? 'Mitikoak' : 'Míticos', F => MIT.has(F.id)], ['izq', eu ? 'Ezker pareta' : 'Pared izquierda', F => !MIT.has(F.id) && !DJ.has(F) && F.tipo !== 'plaza' && F.tipo !== 'trinquete'],
      ['plaza', eu ? 'Paretarik gabe' : 'Sin pared izquierda', F => F.tipo === 'plaza'], ['trinq', eu ? 'Trinketeak' : 'Trinquetes', F => !DJ.has(F) && F.tipo === 'trinquete'],
      ['juego', eu ? 'Jokokoak' : 'Del juego', F => DJ.has(F)]].filter(([, , f]) => LISTA.some(f));
    const zonaDe = (F) => ZONAS.find(([, , f]) => f(F))?.[0];
    const zonas = `<div class="frg-zonas" role="group" aria-label="${eu ? 'Eremuak' : 'Zonas'}">${ZONAS.map(([k, n]) => `<button type="button" data-z="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`;
    const r = lgPanel(`${ptCabecera({ atras: eu ? 'Itzuli' : 'Volver', kicker: eu ? 'Esku pilota' : 'Pelota a mano', titulo: eu ? 'Frontoiak' : 'Frontones', der: zonas })}
      <div class="pt-medio frg-medio" data-notr><div class="pm-fila frg-fila" role="listbox" aria-label="${eu ? 'Frontoiak' : 'Frontones'}">${LISTA.map(cartaF).join('')}</div></div>
      ${ptPie({ botones: `<button type="button" class="lg-btn go c3-jugar" data-a="ok">${eu ? 'Hemen jokatu' : 'Jugar aquí'}</button>` })}`);
    r.firstElementChild.classList.add('ef-card', 'pt-pant', 'frg-pant', 'frg-todos');
    r.insertAdjacentHTML('afterbegin', '<div class="frg-fondo" aria-hidden="true"><i></i><i></i></div>');
    // (cada nombre, entero en su línea y lo más grande que quepa: si no cabe, la letra baja hasta que quepa)
    const filaF = r.querySelector('.frg-fila'), nombres = () => { const B = [...filaF.querySelectorAll('.pm-pie b')]; for (const b of B) b.style.fontSize = '';
      const M = B.map(b => [b, b.clientWidth, b.scrollWidth, parseFloat(getComputedStyle(b).fontSize)]); for (const [b, w, sw, f] of M) if (w > 0 && sw > w + 1) b.style.fontSize = `${Math.max(15, f * w / sw).toFixed(1)}px`; };
    const roN = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(nombres) : null; roN?.observe(filaF); document.fonts?.ready?.then(() => { if (r.isConnected) nombres(); });
    const info = r.querySelector('.c3-info'), capas = r.querySelectorAll('.frg-fondo i'); let capa = 0;
    // (el fondo cambia con un fundido: la imagen nueva en la otra capa y, cuando entra, se apaga la de antes)
    // (difuminada sin filtro: la imagen reducida a unos pocos píxeles y estirada, ui/fondoSuave.js. Con blur() de CSS a
    // pantalla entera iba a tirones en el iPhone; si no se puede reducir, la de siempre)
    let fondoN = 0;
    const fondo = (F) => { const u = imgDe(F); if (!u) return; const n = ++fondoN;
      const pon = (img) => { if (n !== fondoN || !r.isConnected) return; capa ^= 1; capas[capa].style.backgroundImage = `url("${img}")`; capas[capa].classList.add('on'); capas[capa ^ 1].classList.remove('on'); };
      fondoSuave(u, { ancho: 40, saturacion: 1.2 }).then(pon, () => pon(u)); };
    const aforo = (F) => typeof F.aforo === 'number' ? ` · ${F.aforo.toLocaleString('es-ES')} ${eu ? 'eserleku' : 'localidades'}` : '';
    const inicio = Math.max(0, LISTA.findIndex(F => F.id === f0));
    const car = filaCartas(r.querySelector('.frg-fila'), { inicio,
      alElegir: (i) => { const F = LISTA[i]; if (!F) return; sel = F; fondo(F);
        const z = zonaDe(F); r.querySelectorAll('.frg-zonas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.z === z)));
        info.querySelector('.c3-que b').textContent = F.inventado ? (eu ? 'Jokorako asmatua' : 'Inventado para el juego') : F.lugar;
        info.querySelector('.c3-que span').textContent = tipoTxt(F) + (MIT.has(F.id) ? aforo(F) : '');   // (la línea de su historia no cabe en la fila de abajo: se lee en su ficha del menú)
        reanima(info.querySelector('.c3-que'));
        try { localStorage.setItem(CLAVE, F.id); } catch (e) { /* sin guardado */ } },
      alJugar: (i) => fin(LISTA[i] || sel) });
    // (un tipo de cancha: al primero de los suyos)
    r.querySelectorAll('.frg-zonas button').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); const f = ZONAS.find(([k]) => k === b.dataset.z)?.[2], i = f ? LISTA.findIndex(f) : -1; if (i >= 0) car.elige(i, true); }));
    const fin = (F) => { car.destroy(); roN?.disconnect(); removeEventListener('keydown', tecla, true); lgFuera(r); res(F); };
    const tecla = teclasFila(car, () => fin(null), () => { if (sel) fin(sel); });
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'ok') { if (sel) fin(sel); } else fin(null);
    });
  });
}
/** La lista de los pueblos, por comarcas, para jugar en el frontón de otro: devuelve su id (o null). */
function otroPueblo(here) {
  // (cada sede con la imagen de su cancha, la de la plaza si juega al aire libre, el Labrit en Iruña y, si no, su cubierto)
  const eu = isEU(), ts = COMARCAS.flatMap(c => LEVELS.filter(l => esSede(l.id) && l.comarca === c.id).map(l => [c, l]));
  const img = (l) => canchaImg(l.id, 'plaza') || (l.id === 'pamplona' ? canchaImg(l.id, 'labrit') : '') || canchaImg(l.id, 'cubierto');
  const items = ts.map(([c, l]) => { const n = l.name.split(' /')[0]; return { k: l.id, img: img(l), small: c.name, name: n, linea: [n, c.name] }; });
  return carruselElige({ kicker: eu ? 'Esku pilota' : 'Pelota a mano', titulo: eu ? 'Zein frontoitan?' : '¿En qué frontón?', items, sel: idDe(here), ok: eu ? 'Hemen jokatu' : 'Jugar aquí' });
}
/** El mismo carrusel, para Torneos (hub.js, el frontón de la carta de pelota): id, el pueblo elegido ahora. Devuelve el id
 *  del pueblo elegido o null. Antes Torneos tenía su propia rejilla de cartas y dentro del campeonato salía este anillo; el
 *  autor, 20 de noviembre de 2026: «la pantalla de selección de campeonatos cambia cuando entras y cuando sales del
 *  campeonato es otro carrusel» */
export const eligeSede = (id) => otroPueblo((levelById(id)?.name || '').split(' /')[0]);
// «Cómo funciona» de cada campeonato (los de antes, de ocho, con su texto de siempre; los de ahora, ya en su idioma)
function comoFunciona(T) {
  const pairs = T.kind === 'parejas', eu = isEU();
  // (lo que antes iba escrito en la pantalla: tocar la carta del rival y qué es cada columna de la liguilla. Aparte y ya en
  // su idioma: el traductor traduce cada frase de «Cómo funciona» entera)
  const G = T.groups?.length || 0, mas = ` <span data-notr>${T.done || !yourMatch(T) ? '' : eu ? 'Ukitu aurkariaren txartela bere fitxa ikusteko.' : 'Toca la carta del rival para ver su ficha.'}${!G ? ''
    : eu ? ` Ligaxkan, ${G === 1 ? 'J jokatuak, ' : ''}I irabaziak eta ± tanto aldea; postua berdez dutenak igarotzen dira.` : ` En la liguilla, ${G === 1 ? 'J son los partidos jugados, ' : ''}G los ganados y ± la diferencia de tantos; pasan los que llevan el puesto en verde.`}</span>`;
  if (!T.fmt) return (pairs ? '<p class="lg-how tq-how" hidden data-vm="no"><b>Cómo funciona:</b> ocho parejas de delantero y zaguero por eliminatorias (cuartos y semifinales a 5 tantos, final a 7). Juegas con tu compañero de siempre. La final, en el frontón Labrit de Iruña.</p>'
    : T.kind === 'cuatro' ? '<p class="lg-how tq-how" hidden data-vm="no"><b>Cómo funciona:</b> ocho pelotaris mano a mano por eliminatorias (cuartos y semifinales a 5 tantos, final a 7) en el Cuatro y Medio: la pelota no puede botar más allá de la raya del 4 y medio, la del suelo entre el 4 y el 5, y el saque bota entre la raya del 3 y la del 5. Juego corto, de dejadas y ganchos. La final, en el Labrit.</p>'
    : '<p class="lg-how tq-how" hidden data-vm="no"><b>Cómo funciona:</b> ocho pelotaris por eliminatorias (cuartos y semifinales a 5 tantos, final a 7). Los rivales vienen a tu frontón; la final, en el frontón Labrit de Iruña. Los demás partidos se simulan.</p>').replace('</p>', mas + '</p>');
  const txt = eu ? {
    ko16: 'hamasei pilotari kanporaketetan, benetako Buruz Buruko txapelketan bezala: final-zortzirenak 5 tantora, final-laurdenak 6ra, finalerdiak 7ra eta finala 9ra. Aurkariak zure frontoira datoz; finala, Iruñeko Labrit frontoian. Beste partidak simulatu egiten dira.',
    grupos16: "hamasei pilotari buruz buru lau t'erdian: pilotak ezin du lau eta erdiko marratik haratago bote egin (lurreko marra da, 4 eta 5 artean), eta sakeak 3ko eta 5eko marren artean egiten du bote. Lehenik, ligaxka: lauko lau multzo, hiru jardunaldi 5 tantora. Multzo bakoitzeko lehen biak final-laurdenetara (6ra), finalerdietara (7ra) eta finalera (9ra) igarotzen dira. Finala, Labriten.",
    liga8: 'aurrelari eta atzelariko zortzi bikote ligaxkan, denak denen aurka, benetako txapelketan bezala: zazpi jardunaldi 5 tantora. Lehen laurak finalerdietara (7ra) igarotzen dira, eta finala, 9ra, Iruñeko Labrit frontoian jokatzen da. Betiko lagunarekin jokatzen duzu.',
  } : {
    ko16: 'dieciséis pelotaris por eliminatorias, como en el Manomanista de verdad: octavos a 5 tantos, cuartos a 6, semifinales a 7 y final a 9. Los rivales vienen a tu frontón; la final, en el frontón Labrit de Iruña. Los demás partidos se simulan.',
    grupos16: 'dieciséis pelotaris mano a mano en el Cuatro y Medio: la pelota no puede botar más allá de la raya del 4 y medio, la del suelo entre el 4 y el 5, y el saque bota entre la raya del 3 y la del 5. Primero, la liguilla: cuatro grupos de cuatro, tres jornadas a 5 tantos. Los dos primeros de cada grupo pasan a cuartos (a 6), semifinales (a 7) y final (a 9). La final, en el Labrit.',
    liga8: 'ocho parejas de delantero y zaguero en liguilla, todas contra todas, como en el campeonato de verdad: siete jornadas a 5 tantos. Las cuatro primeras pasan a semifinales (a 7) y la final, a 9, se juega en el frontón Labrit de Iruña. Juegas con tu compañero de siempre.',
  };
  const propio = KINDS[T.kind]?.como;   // (los inventados, con el suyo)
  return `<p class="lg-how tq-how" hidden data-notr data-vm="no"><b>${eu ? 'Nola dabil:' : 'Cómo funciona:'}</b> ${propio ? propio[eu ? 'eu' : 'es'] : txt[T.fmt] || txt.ko16}${mas}</p>`;
}
/** Pantalla del torneo (here: el nombre del pueblo del frontón donde se juega; o: los frontones a elegir, ver sedeHtml:
 *  la elección se apunta en T.sede con su ronda). Devuelve 'play' | 'sim' | 'new' | 'exit'. */
// (lo del menú de pelota que va aparte: las pestañas, los emblemas y las canchas dibujadas de cada campeonato)
const MENU_CSS = `
.cp-card[hidden]{display:none}
.tq-menu-card .lg-head{flex-wrap:wrap;row-gap:8px}
.cp-pest{flex:1 1 auto;min-width:0;display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.cp-pest button{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:6px 8px 6px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(16,9,34,.6);color:#ddd3f7;font:800 var(--fs-sm)/1 var(--f-cond);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;transition:background .18s,border-color .18s,color .18s}
.cp-pest button b{min-width:20px;padding:3px 6px;border-radius:999px;background:rgba(255,255,255,.12);font:800 var(--fs-xs)/1 var(--f-cond);text-align:center}
.cp-pest button:hover{border-color:rgba(255,122,200,.6)}
.cp-pest button[aria-selected=true]{background:linear-gradient(180deg,#ff6fe0,#f046c9);border-color:#ff7ad8;color:#1c0a30}
.cp-pest button[aria-selected=true] b{background:rgba(28,10,48,.22)}
.cp-pest button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.cp-emb{position:absolute;left:10px;bottom:10px;z-index:3;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(16,9,34,.84);border:1.5px solid color-mix(in srgb,var(--ac) 75%,transparent);color:var(--ac);box-shadow:0 4px 12px rgba(4,1,12,.4)}
.cp-emb svg{width:23px;height:23px;display:block}
@media (orientation:portrait){.cp-pest{order:3;flex-basis:100%;justify-content:space-between;flex-wrap:nowrap;gap:4px}.cp-pest button{flex:1 1 auto;justify-content:center;min-width:0;padding:6px 8px;letter-spacing:.03em;white-space:nowrap}.cp-pest button b{display:none}}
@media (max-height:430px){.cp-pest button{min-height:32px;padding:5px 7px 5px 11px}.cp-emb{width:34px;height:34px;left:8px;bottom:8px}.cp-emb svg{width:20px;height:20px}}
.cp-card.con-fondo .cp-foto::before{background-size:var(--fsz,cover);background-position:var(--fpos,50% 62%)}
.cp-card.con-fondo .cp-foto::after{background:linear-gradient(180deg,rgba(14,8,32,.36),rgba(14,8,32,0) 24%,rgba(14,8,32,0) 80%,rgba(14,8,32,.32))}
`;
const cssMenu = () => { if (!document.getElementById('tq-css-menu')) { const st = document.createElement('style'); st.id = 'tq-css-menu'; st.textContent = MENU_CSS + CANCHAS_CSS; document.head.appendChild(st); } };
const css = () => { if (!document.getElementById('tq-css')) { const st = document.createElement('style'); st.id = 'tq-css'; st.textContent = CSS; document.head.appendChild(st); } };
// Los frontones que se pueden elegir para el partido que toca (o.sedes) y el que le ha tocado (o.sede). (Separado del panel para poder probarlo:
// tools/sede-fija.mjs)
export function ponSedes(T, m, o) {
  if (!o || !m) return;
  if (KINDS[T.kind]?.trinquete && trinqueteDe(T, m)) o.sedes = [];
  // (ni en los de frontón fijo: las ferias y los torneos del Circuito)
  const fu = KINDS[T.kind]?.trinquete || KINDS[T.kind]?.sede ? null : fueraDe(T);
  // (el cubierto de otro pueblo, en la lista y con su nombre: esta línea estuvo del 30 nov al 28 dic 2026 detrás de un comentario y, en uno de
  // cada tres partidos, el botón del frontón salía sin nombre y el que tocaba no estaba entre los que se podían elegir)
  if (fu && !o.sedes.includes('fuera')) { o.sedes = [...o.sedes, 'fuera']; o.fuera = fu.name; o.fueraId = fu.id; }
  o.sede = sedeDe(T, m, o.sedes); o.onSede = (k) => { T.sede = { ri: T.round, round: m.round, edition: T.edition, kind: k }; };
}
export function torneoPanel(T, here = null, o = null) {
  css(); cssPantalla();
  return new Promise(res => {
    const m = yourMatch(T), pairs = T.kind === 'parejas', lang = isEU() ? 'eu' : 'es', yp = T.players.find(p => p.you);
    // (el frontón del partido: el elegido para esta ronda o, si no, el que le toca: ver sedeRonda)
    // (y el cubierto de otro pueblo: el del rival o, si no es de un pueblo del juego, uno de la comarca; ver fueraDe)
    // (en el Torneo de Trinquete no se elige: cada ronda tiene su trinquete, trinqueteDe)
    const tq = KINDS[T.kind]?.trinquete && m ? trinqueteDe(T, m) : null; ponSedes(T, m, o);
    const how = comoFunciona(T);
    // (las cartas del duelo, con el color que cada uno viste en el partido)
    const col = m ? coloresPartido(`${pairs ? m.rival.mates[0] : m.rival.name} (${m.rival.town})`, m.level, m.mate?.name, m.partner?.name).colors : { you: 'azul', rival: 'rojo' };
    // (con el pelotari nuevo, las cartas del duelo con su figura, como en El Circuito: la tuya con tu camiseta y la del rival con
    // la otra; el autor, 6 dic, noche: «que sea todo la misma identidad»)
    const nvC = hayNuevos() && estiloElegido() === 'nuevo' && (!T.yo || tieneModeloNuevo(T.yo.name)), cYo = colorNuevo(), cRv = cYo === 'rojo' ? 'azul' : 'rojo';
    const youCard = (w) => pelotariCard({ figura: nvC ? figuraNuevo(cYo, yp.name || '', true) : undefined, premium: !!T.yo?.estrella, fig: T.yo?.estrella ? (E => (E?.rareza ? E.name : E?.base))(estrellaDe(T.yo.name)) : undefined, name: pairs ? yp.mates[0] : yp.name, town: yp.town, side: nvC ? cYo : col.you, role: pairs ? 'Del' : 'Mano', w, bonus: youBonus(T), stats: tusStats(T), pop: true, lang, yo: !T.yo });
    // (tres franjas, como en los juegos de deportes: la cabecera; dos paneles con su rótulo, el partido y la clasificación;
    // y abajo, de lado a lado, la barra de acciones con Salir, el frontón y ¡A jugar!. Antes los botones y el frontón iban
    // apilados debajo de las cartas)
    // (fijo: el frontón donde se juega entero, el de la feria o el que tocó en el sorteo del Circuito)
    const SF = KINDS[T.kind]?.sede, fijo = SF ? (SF === 'labrit' ? { nombre: 'Frontón Labrit' } : MITICOS.find(x => x.id === SF) || DESTACADOS.find(x => x.id === SF) || null) : null;
    let left, etiqueta = '', sede = '';
    if (T.done) { const C = T.players[T.champion]; left = `<div class="tq-banner">${pelotariCard({ name: C.name, town: C.town, side: C.you ? (T.tuColor || 'azul') : (T.tuColor === 'rojo' ? 'azul' : 'rojo'), role: pairs ? 'Par' : 'Mano', w: 110, bonus: C.you ? youBonus(T) : rivalBonus(C), stats: C.you ? {} : pairs ? mateStats(C, 0) : statsOf(C), pop: true, lang , yo: !!C.you})}<div class="tq-bt"><small>Txapeldun · campeón del torneo</small><p>${C.you ? '¡La txapela es tuya! Zorionak!' : `${esc(C.town)} se lleva la txapela. ¡A por la próxima!`}</p></div></div>`; }
    else if (m) {
      const rv = m.rival, rvStats = pairs ? mateStats(rv, 0) : statsOf(rv);
      etiqueta = m.liga ? `Jornada ${planOf(T)[T.round].liga + 1} de ${planOf(T).filter(R => R.liga != null).length}` : m.round;
      left = `<div class="tq-duel">${youCard(120)}<div class="tq-mid"><b>VS</b>${durHtml(m.target)}</div>${pelotariCard({ figura: nvC ? figuraNuevo(cRv, pairs ? rv.mates[0] : rv.name, false) : undefined, name: pairs ? rv.mates[0] : rv.name, town: rv.town, side: nvC ? cRv : col.rival, role: pairs ? 'Del' : 'Mano', w: 120, bonus: rivalBonus(rv), stats: rvStats, tag: 'button', attr: 'data-f="rival" aria-label="Ficha del rival"', d: 0.08, pop: true, lang })}</div>
`;
      sede = tq ? (tq.inventado ? `<span class="tq-where">Trinquete <b>${esc(tq.nombre.replace(/^Trinquete /, ''))}</b></span>` : `<span class="tq-where">${esc(tq.nombre.replace(/ de .*/, ''))} de <b>${esc(tq.lugar.split(',')[0])}</b></span>`) : o?.sedes?.length ? sedeHtml(o, here) : fijo ? `<span class="tq-where">${esc(fijo.nombre.replace(/ de .*/, '').replace(/^Frontón$/i, 'Frontón'))}${/ de /.test(fijo.nombre) ? ` de <b>${esc(fijo.nombre.replace(/^.*? de /, ''))}</b>` : ''}</span>` : here ? `<span class="tq-where">Frontón de <b>${esc(here)}</b></span>` : '';
    } else left = `<div class="tq-banner"><div class="tq-bt"><small>Eliminado</small><b>El torneo sigue</b><p>Mira quién se lleva la txapela.</p></div></div>`;
    // (con liguilla, dos pestañas: la clasificación y el cuadro de las eliminatorias; se abre la de la ronda que toca)
    const v0 = T.groups && !T.done && planOf(T)[T.round]?.liga != null ? 'liga' : 'cuadro';
    const vistas = T.groups ? `<div class="tq-vista" data-notr>${[['liga', isEU() ? 'Ligaxka' : 'Liguilla'], ['cuadro', isEU() ? 'Koadroa' : 'Cuadro']].map(([k, t]) => `<button type="button" data-vista="${k}" aria-pressed="${k === v0}">${t}</button>`).join('')}</div>` : '';
    const btns = T.done ? '<button class="lg-btn go" data-a="new">Nuevo torneo</button>' : m ? '<button class="lg-btn go" data-a="play">¡A jugar!</button>' : '<button class="lg-btn go" data-a="sim">Siguiente ronda</button>';
    const rotulo = m ? 'Próximo partido' : T.done ? 'Final del torneo' : 'Tu torneo';
    const ph = `<div class="lg-ph"><span>${rotulo}</span>${etiqueta ? `<span class="lg-chip">${esc(etiqueta)}</span>` : ''}</div>`;
    // (el cuadro sin rótulo encima cuando no hay pestañas: sus columnas ya dicen cada ronda, y así le queda el alto entero)
    const ph2 = vistas ? `<div class="lg-ph">${vistas}</div>` : '';
    // (el frontón del partido, en la cabecera junto a «?»: antes iba en la barra y no cabía con los botones)
    const head = ptCabecera({ a: 'exit', atras: isEU() ? 'Irten' : 'Salir', notr: false, cls: 'tq-top', kicker: KINDS[T.kind]?.circuito ? `${isEU() ? 'Zirkuitua' : 'El Circuito'} · ${esc(KINDS[T.kind].k)}` : `${(KINDS[T.kind] || KINDS.mano).full} · edición ${T.edition}`, titulo: KINDS[T.kind]?.global ? esc(KINDS[T.kind].name) : `Txapela de ${esc(T.comarcaName)}`, der: `${sede ? `<div class="tq-sitio">${sede}</div>` : ''}<button class="tq-info" data-info aria-expanded="false" aria-label="Cómo funciona">?</button>` });
    // (hasta jugar la primera ronda, se puede cambiar de pelotari: eligePelotari)
    // (salir, en el botón redondo de arriba a la izquierda, como en todas las pantallas de juego: abajo quedan dos botones
    // con sitio, no tres apretados)
    const bar = `<div class="lg-bar">${sinEmpezar(T) && !KINDS[T.kind]?.circuito ? `<button class="lg-btn tq-pick" data-a="pick">${isEU() ? 'Pilotaria' : 'Pelotari'}</button>` : ''}${btns}</div>`;
    const r = lgPanel(`${head}<div class="tq-left lg-pn">${ph}${left}</div><div class="tq-right lg-pn">${ph2}${ligaHtml(T, v0 !== 'liga')}${bracketHtml(T, v0 === 'liga')}</div>${bar}${how}`);
    const cardEl = r.firstElementChild; cardEl.classList.remove('lg-two'); cardEl.classList.add('tq-card', 'pt-libre');
    // (y otra vez si cambia el tamaño del cuadro o de sus columnas, por ejemplo al cargar las fuentes)
    // las cartas del partido (o la del campeón), a la medida del sitio que les deja su panel, medido: el ancho que queda
    // junto al VS y, tumbado, el alto (con aire para que floten). Antes salían de fórmulas con el tamaño de la ventana, que
    // no sabían de la muesca del iPhone ni de la barra: se salían del panel y se cortaban
    const cartas = () => {
      const caja = r.querySelector('.tq-duel, .tq-banner'), cs = caja ? [...caja.querySelectorAll('.gx-card')] : []; if (!cs.length) return;
      const st = getComputedStyle(caja), px = (k) => parseFloat(st[k]) || 0, tumbado = innerWidth > innerHeight;
      const grande = matchMedia('(min-width:1200px) and (min-height:560px)').matches;
      let W, H;
      if (caja.classList.contains('tq-duel')) { W = (caja.clientWidth - px('paddingLeft') - px('paddingRight') - (caja.querySelector('.tq-mid')?.offsetWidth || 0) - px('columnGap') * 2) / 2; H = caja.clientHeight - px('paddingTop') - px('paddingBottom') - 12; }
      else { W = caja.clientWidth - px('paddingLeft') - px('paddingRight') - px('columnGap') - 150; H = caja.clientHeight - px('paddingTop') - px('paddingBottom') - 12; }   // (el campeón: junto a su texto, que se queda 150 px)
      const w = Math.floor(Math.max(64, Math.min(W, tumbado ? H / CARTA_ALTO : Infinity, grande ? 220 : caja.classList.contains('tq-duel') ? 160 : 132))) + 'px';
      for (const c of cs) if (c.style.getPropertyValue('--w') !== w) c.style.setProperty('--w', w, 'important');
    };
    cartas();
    const lines = () => drawLines(r); requestAnimationFrame(lines); const ro = new ResizeObserver(() => { cartas(); lines(); }); r.querySelectorAll('.tq-br, .tq-rd, .tq-duel, .tq-banner, .tq-mid').forEach(e => ro.observe(e));
    r.addEventListener('click', async (e) => {
      if (o && await sedeClick(e, r, o, here)) return;
      if (durClick(e, r)) return;
      const f = e.target.closest('[data-f]'); if (f && m) { const L = fichaList(T, m); openFicha(L, Math.max(0, L.findIndex(p => p.id === f.dataset.f)), lang); return; }   // (la ficha, encima del cuadro)
      const vb = e.target.closest('[data-vista]'); if (vb) { const lg = vb.dataset.vista === 'liga'; r.querySelectorAll('[data-vista]').forEach(x => x.setAttribute('aria-pressed', String(x === vb))); r.querySelector('.tq-liga').hidden = !lg; r.querySelector('.tq-br').hidden = lg; requestAnimationFrame(lines); return; }
      // (la ayuda, justo debajo de la cabecera, la mida lo que la mida; tocándola se cierra)
      const inf = e.target.closest('[data-info]'), hw = e.target.closest('.tq-how');
      if (inf || hw) { const h = r.querySelector('.tq-how'), q = r.querySelector('[data-info]'), on = !hw && h.hidden; h.hidden = !on; q.setAttribute('aria-expanded', String(on));
        if (on) { const tp = r.querySelector('.tq-top'), top = tp.offsetTop + tp.offsetHeight + 8; h.style.top = top + 'px'; h.style.maxHeight = Math.max(120, cardEl.clientHeight - top - 12) + 'px'; } return; }
      const b = e.target.closest('[data-a]'); if (!b) return; removeEventListener('keydown', tecla, true); ro.disconnect(); lgFuera(r); res(b.dataset.a); });
    // (Escape: cierra la ayuda si está abierta y, si no, sale, como el botón de arriba y como en las demás pantallas. Aquí no
    // hacía nada. Con la ficha de un pelotari o otra ventana encima, es de ellas)
    const tecla = (e) => {
      if (e.key !== 'Escape' || !r.isConnected || document.querySelector('.pfx') || ventanaEncima() !== r) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const h = r.querySelector('.tq-how'); if (h && !h.hidden) { h.hidden = true; r.querySelector('[data-info]')?.setAttribute('aria-expanded', 'false'); return; }
      removeEventListener('keydown', tecla, true); ro.disconnect(); lgFuera(r); res('exit');
    };
    addEventListener('keydown', tecla, true);
  });
}
/** El frontón de tu partido del torneo: el que elegiste para esta ronda o el que le toca (la final, en el Labrit).
 *  sedes: los frontones que hay (townGame.sedes(): en Iruña, el del pueblo ya es el Labrit). */
// (el elegido vale para su ronda: por su número; los guardados antes, por su nombre)
export const sedeDe = (T, m, sedes = ['plaza', 'cubierto', 'labrit']) => { const S = T.sede, suya = S && S.edition === T.edition && (S.ri != null ? S.ri === T.round : S.round === m.round); return suya ? S.kind : sedeRonda(T, T.round, sedes); };
// El que le toca a cada ronda: cambia de ronda en ronda, a suertes, y nunca es el de la ronda anterior: el frontón del
// pueblo, su cubierto o el cubierto de otro pueblo (fueraDe); la final, siempre en el Labrit. A suertes con la edición:
// la misma ronda, el mismo frontón aunque se salga y se vuelva. Antes todas las rondas se jugaban en el frontón del
// pueblo («dos partidos en el mismo frontón»)
// (a suertes, pero siempre lo mismo para el mismo torneo y la misma ronda: un número de 0 a 1 de la comarca, la modalidad,
// la edición y la ronda. Con minstd las ediciones salían con los mismos frontones de dos en dos)
const azar = (T, i, k = 0) => { let h = [...`${T.comarca}${T.kind}`].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, T.edition * 7919 + k);
  h = Math.imul(h ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(i + 0x632BE5AB, 0xC2B2AE35); h ^= h >>> 16; h = Math.imul(h, 0x7FEB352D); h ^= h >>> 15; h = Math.imul(h, 0x846CA68B); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const rivalEn = (T, ms) => { const x = ms?.find(q => T.players[q.a]?.you || T.players[q.b]?.you); return x ? T.players[T.players[x.a].you ? x.b : x.a] : null; };
/** El pueblo del cubierto de fuera en una ronda: { id, name } del rival si es de un pueblo del juego; si no, uno de la
 *  comarca (o de alrededor) que no sea el tuyo, a suertes. Nunca el de una ronda anterior: cada partido del campeonato,
 *  en un frontón distinto (si ya no queda ninguno sin usar, se repite). null si no hay ninguno. */
export function fueraDe(T, ri = T.round) {
  const rv = rivalEn(T, ri < T.round ? T.past[ri]?.matches : T.matches), yo = T.players.find(q => q.you)?.town;
  const antes = new Set(); for (let j = 0; j < ri; j++) { const f = fueraDe(T, j); if (f) antes.add(f.id); }
  const vs = (T.venues || []).filter(v => hayFronton(v.id) && v.name !== yo), a = Math.floor(azar(T, ri, 1) * Math.max(1, vs.length));
  const ops = [...(hayFronton(rv?.townId) ? [{ id: rv.townId, name: rv.town }] : []), ...vs.slice(a), ...vs.slice(0, a)];
  return ops.find(v => !antes.has(v.id)) || ops[0] || null;
}
export function sedeRonda(T, ri, sedes = ['plaza', 'cubierto', 'labrit']) {
  // cada partido del campeonato, en un frontón distinto: el del pueblo al aire libre (solo los que tienen su entorno,
  // sedes con 'plaza', levels.js esExterior, y solo en las primeras rondas), su cubierto, el cubierto de otro pueblo (el
  // del rival o el de otra sede de la comarca, cada ronda uno) y la final en el Labrit. Desde las semifinales, siempre
  // en un frontón cerrado, como los profesionales
  const plan = planOf(T), S = T.sede?.edition === T.edition ? T.sede : null, usados = new Set(); let k = null;
  const clave = (x, i) => x === 'fuera' ? 'fuera:' + (fueraDe(T, i)?.id || '') : x;
  for (let i = 0; i <= ri; i++) {
    if (S && S.ri === i && i < ri) k = S.kind;   // (lo elegido para una ronda ya jugada)
    else if (plan[i]?.name === 'Final') k = 'labrit';
    else {
      const cerrado = plan[i]?.name === 'Semifinales', fuera = !!fueraDe(T, i);
      // (si el frontón del pueblo es una plaza libre, sin pared izquierda, el último: primero los de pared izquierda, y la
      // plaza solo si ya se han usado todos. El autor, 30 nov 2026: «prioriza los que tengan pared izquierda»; sedes.libre,
      // townDeportes.js sedes())
      const orden = cerrado ? ['cubierto', 'fuera'] : sedes.libre ? ['fuera', 'cubierto', 'plaza'] : i === 0 ? ['plaza', 'fuera', 'cubierto'] : ['fuera', 'plaza', 'cubierto'];
      const ops = orden.filter(x => (x === 'fuera' ? fuera : sedes.includes(x)) && !(x === 'plaza' && cerrado));
      k = ops.find(x => !usados.has(clave(x, i))) || (fuera ? 'fuera' : 'cubierto');
    }
    usados.add(clave(k, i));
  }
  return k;
}
// ---------------------------------------------------------------- retos del frontón (rules.js RETOS; pelota/game.js)
const retoT = () => (isEU() ? TEXT.eu : TEXT.es).reto || TEXT.es.reto;
const ESTR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" stroke-linejoin="round"/></svg>';
// (los emblemas de cada tarjeta del menú de pelota, abajo a la izquierda de su cancha, para reconocer cada campeonato de un
// vistazo: la mano, la pareja, la raya del 4½, las cuatro paredes del trinquete, la txapela grande, la comarca en el mapa,
// los banderines de fiestas, los montes de los valles, el copo del invierno y el brote de las promesas)
const EM = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const EMBLEMA = {
  mano: EM('<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v6M14 10.5V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.6 7-6.2 7-2.4 0-4-1.2-5.3-3.2L3.3 13.6a1.5 1.5 0 0 1 2.5-1.6L8 14"/>'),
  parejas: EM('<circle cx="8.5" cy="7.5" r="3"/><path d="M3 20c0-3.1 2.5-5.5 5.5-5.5S14 16.9 14 20"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M15.6 14.4c2.8.2 5.4 2.4 5.4 5.6"/>'),
  cuatro: EM('<path d="M4 4h16v16H4z"/><path d="M4 12.5h16" stroke-dasharray="2.4 2"/><path d="M8 8.6h3M9.5 7v3.4M14 7l-1.4 3.4h3"/>'),
  trinquete: EM('<path d="M3 10l9-6 9 6"/><path d="M5 9v11h14V9"/><path d="M5 14h14M9 20v-6M15 20v-6"/>'),
  gran: EM('<path d="M4 15c0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M3 15h18v2.5H3z"/><path d="M12 7V4.5M12 4.5h.01"/><path d="M8 4.5l1.2 2.6M16 4.5l-1.2 2.6"/>'),
  comarcas: EM('<path d="M12 21s-6.5-5.6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>'),
  fiestas: EM('<path d="M2.5 5c6 3 13 3 19 0"/><path d="M5 6.2l1.6 5 2.2-4.4M10.6 7.4l1.4 5 1.6-5M16.2 6.7l2 4.6 1.4-5.3"/>'),
  valles: EM('<path d="M2 19l6.5-10 4 5.5 2.8-3.8L22 19z"/><path d="M7 11.3l1.5-2.3 1.6 2.3"/>'),
  invierno: EM('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.6L12 7l2.4-2.4M9.6 19.4L12 17l2.4 2.4"/>'),
  promesas: EM('<path d="M12 21v-9"/><path d="M12 12c0-4 3-6.5 7.5-6.5 0 4.2-3 6.5-7.5 6.5z"/><path d="M12 15c0-3-2.5-5-6.2-5 0 3 2.5 5 6.2 5z"/>'),
  libre: EM('<circle cx="12" cy="12" r="8.5"/><path d="M5 8.5c4.4 2 9.6 2 14 0M5 15.5c4.4-2 9.6-2 14 0"/>'),
  frontones: EM('<path d="M3 20V7l9-3.5L21 7v13"/><path d="M3 20h18M8 20v-6.5h8V20"/>'),
  retos: EM('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>'),
  camara: EM('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>'),
  pelotaris: EM('<path d="M8 3.5h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1z"/><path d="M4.5 6.5v13a1 1 0 0 0 1 1H15"/>'),
};
// (las canchas dibujadas de cada campeonato, en el mismo trazo oscuro que CANCHA: el trinquete, con la pared de la derecha y
// el tejadillo sobre la izquierda; el 4½, con su raya encendida; la Gran Txapela, con focos y la grada llena; el de fiestas,
// con banderines; y el de los valles, al aire libre, con el cielo y los montes detrás del frontis)
const CANCHA_DEF = "<defs><linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#301860'/><stop offset='1' stop-color='#211044'/></linearGradient><linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#221146'/><stop offset='1' stop-color='#0e0620'/></linearGradient></defs>";
const FRONTON_BASE = "<polygon points='0,0 120,46 120,196 0,300' fill='#251249'/><rect x='120' y='46' width='210' height='150' fill='url(#w)'/><polygon points='120,196 330,196 400,300 0,300' fill='url(#f)'/><g stroke='#fff' stroke-opacity='.11' fill='none'><path d='M30 11.5V274M60 23V248M90 34.5V222'/><path d='M90 222H347.5M60 248H365M30 274H382.5'/><path d='M120 58H330'/></g><path d='M120 182H330M0 286L120 184' stroke='#ff8a5c' stroke-opacity='.4' stroke-width='2' fill='none'/>";
const svgCancha = (cuerpo, fondo = verdeDe('#130a2a')) => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='xMidYMax slice'>${CANCHA_DEF}<rect width='400' height='300' fill='${fondo}'/>${cuerpo}</svg>`).replace(/'/g, '%27') + '")';
const CANCHAS = {
  trinq: svgCancha("<polygon points='0,0 120,46 120,196 0,300' fill='#251249'/><polygon points='400,0 300,46 300,196 400,300' fill='#2b1552'/><rect x='120' y='46' width='180' height='150' fill='url(#w)'/><polygon points='120,196 300,196 400,300 0,300' fill='url(#f)'/><polygon points='0,52 120,84 120,100 0,80' fill='#5a3596'/><g stroke='#fff' stroke-opacity='.16'><path d='M20 57.3V85.3M40 62.7V90.7M60 68V96M80 73.3V101.3M100 78.7V106.7'/></g><polygon points='0,80 120,100 120,104 0,90' fill='#0b0518' fill-opacity='.55'/><g stroke='#fff' stroke-opacity='.11' fill='none'><path d='M90 222H322M60 248H345M30 274H372M120 58H300'/></g><path d='M120 182H300M0 286L120 184M400 286L300 184' stroke='#ff8a5c' stroke-opacity='.45' stroke-width='2' fill='none'/><g stroke='#ff6a5a' stroke-opacity='.5'><path d='M0 236L120 166M0 250L120 174'/><path d='M12 243V229M32 231V217M52 220V206M72 208V194M92 196V182M112 185V171' stroke-opacity='.35'/></g>"),
  cuatro: svgCancha(FRONTON_BASE + "<path d='M48 256H372' stroke='#ff8a3d' stroke-opacity='.9' stroke-width='3.5'/><text x='18' y='250' font-family='Arial,sans-serif' font-weight='900' font-size='24' fill='#ff8a3d' fill-opacity='.9'>4½</text>"),
  evento: svgCancha("<g fill='#ffc94a' fill-opacity='.14'><polygon points='150,0 182,0 240,196 200,196'/><polygon points='300,0 330,0 262,196 222,196'/></g>" + FRONTON_BASE + "<g fill='#ffc94a' fill-opacity='.55'>" + Array.from({ length: 24 }, (_, i) => `<circle cx='${344 + (i % 4) * 15}' cy='${86 + Math.floor(i / 4) * 18}' r='3.2'/>`).join('') + "</g><path d='M120 58H330' stroke='#ffc94a' stroke-opacity='.5' stroke-width='2'/>"),
  fiestas: svgCancha(FRONTON_BASE + "<path d='M0 30Q100 70 200 40T400 36' stroke='#fff' stroke-opacity='.35' fill='none'/>" + Array.from({ length: 12 }, (_, i) => { const x = 14 + i * 33, y = 30 + Math.sin(i * 0.9) * 10 + (i < 6 ? i * 2.5 : (11 - i) * 2); return `<polygon points='${x},${y} ${x + 16},${y + 1} ${x + 7},${y + 20}' fill='${[verdeDe('#ff4fd8'), '#ffd166', '#3ec7e0', '#ff6a5a'][i % 4]}' fill-opacity='.7'/>`; }).join('')),
  valles: svgCancha("<rect width='400' height='196' fill='#2d4f8f'/><polygon points='0,160 70,90 130,140 190,70 260,130 320,80 400,150 400,196 0,196' fill='#24406f'/><polygon points='0,190 90,140 170,175 250,130 330,170 400,140 400,196 0,196' fill='#1c3358'/>" + FRONTON_BASE.replace("<polygon points='0,0 120,46 120,196 0,300' fill='#251249'/>", "<polygon points='0,96 120,110 120,196 0,300' fill='#251249'/>").replace("<rect x='120' y='46' width='210' height='150' fill='url(#w)'/>", "<rect x='150' y='60' width='160' height='136' fill='url(#w)'/>"), '#3b66a8'),
};
const CANCHAS_CSS = Object.entries(CANCHAS).map(([k, u]) => `.cp-card.cv-${k}{--cancha:${u}}`).join('\n');
// (el fondo de las tarjetas: la cancha oscura dibujada de CANCHA, con el pelotari asentado en ella. Del 13 de noviembre de
// 2026 por la mañana a la tarde llevaron cada una un frontón real de Navarra pintado con Higgsfield a partir de una foto de
// Wikimedia Commons, con el pelotari encima, y al autor no le gustaron: «no está bien integrado el personaje, está puesto
// por poner el fondo». Las imágenes siguen en src/assets/frontones-cartas como referencia, sin usar; las fotos de verdad de
// los frontones van ahora en el catálogo y al elegir frontón)
const conFoto = () => {};
let cssC3 = false; const cssCarrusel = () => { cssPantalla(); if (cssC3) return; cssC3 = true; const st = document.createElement('style'); st.textContent = CSS_CARRUSEL3D + `
.lg-card.c3-card{grid-template-rows:auto minmax(0,1fr) auto;height:100%;display:grid}.lg-card.c3-card.ef-card{display:grid;max-height:none}.c3-card .lg-head{flex-wrap:nowrap}`; document.head.appendChild(st); };
/** Tus mejores marcas en los retos (en el perfil): { peloteo: { n, e }, … } */
// LA PANTALLA DEL CIRCUITO (30 nov 2026, rehecha desde cero el 5 dic; las cuentas, en circuito.js). Arriba, la escalera en
// una tira; debajo, el torneo que te ha tocado, con sus rondas en fila y, al pie, el rival y «Jugar» (o cómo quedaste, o la
// oferta de las empresas al ganar el Manomanista de Segunda); a la derecha, el escalafón alrededor de tu puesto. Devuelve
// 'jugar' | 'siguiente' | 'ficha:<empresa>' | 'exit'.
const CIRC_CSS = `
.c3-lock{position:absolute;top:9px;left:9px;z-index:2;display:flex;align-items:center;gap:4px;padding:4px 9px 4px 7px;border-radius:999px;background:rgba(9,4,20,.78);color:#ffd56a;font:800 var(--fs-xs,12px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 0 0 1px rgba(255,213,106,.5)}
.c3-port:has(.c3-lock)::after{content:"";position:absolute;inset:0;background:rgba(10,4,24,.5);border-radius:inherit;pointer-events:none}
/* (la tarjeta, atada al alto de la pantalla: nada se sale por abajo en los móviles bajitos) */
.lg-root:has(>.lg-card.ci-card){grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
.lg-card.c3-card.ci-card{display:grid;grid-template-rows:auto minmax(0,1fr);width:100%;max-width:none;height:100%;min-height:0;max-height:100%;box-sizing:border-box;background:none;border:0;box-shadow:none;border-radius:0}
.lg-card.c3-card.ci-card::before,.lg-card.c3-card.ci-card::after{display:none}
/* EL CIRCUITO (7 dic 2026, tarde, otra vez; el autor: «no me termina de encajar las tarjetas del circuito. Tienes que reordenar
   la información, que todo quede bastante más claro… tiene que haber una simetría, un orden, una coherencia visual»). Todo
   sobre un eje: arriba, la barra con «El Circuito» y, enfrente, tu puesto en el escalafón; en medio, tu carta y la del rival a
   la misma distancia del centro y, entre las dos, el partido —el torneo, sus rondas, el VS, dónde se juega, lo que da y
   «Jugar»—, todo centrado; abajo, de lado a lado, tu camino a primera: los cinco escalones en línea, el que pisas encendido y,
   en el tramo hasta el siguiente, lo que te falta. Sin cajas ni bordes, como el resto. Antes, el partido a la izquierda y el
   camino en una columna a la derecha: dos bloques que no se miraban */
.cx{min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;row-gap:clamp(16px,4vh,34px);padding:clamp(4px,1.4vh,14px) clamp(16px,3vw,44px) clamp(10px,2.4vh,22px);box-sizing:border-box;--ca:#7cc4ff;--cb:#ff7a8a;--ca2:rgba(90,160,255,.30);--cb2:rgba(255,80,110,.28)}
.lg-card.c3-card.ci-card{position:relative;z-index:1}
/* (la foto del frontón donde se juega, en toda la pantalla, muy desenfocada, centrada y fundida hacia los cuatro lados) */
.lg-root>.ci-fondo{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:#1a0b2e center/cover no-repeat;opacity:.42;filter:blur(7px) saturate(.9) brightness(.75);transform:scale(1.06);-webkit-mask-image:radial-gradient(ellipse 72% 78% at 50% 46%,#000 30%,transparent 100%);mask-image:radial-gradient(ellipse 72% 78% at 50% 46%,#000 30%,transparent 100%)}
.lg-root:has(>.ci-fondo)::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(18,6,31,.55) 0%,rgba(18,6,31,0) 30%,rgba(18,6,31,0) 60%,rgba(18,6,31,.7) 100%)}
/* (el partido: tres columnas, las de las cartas iguales y cada carta pegada al centro; detrás de cada una, el halo de su color) */
.cx-duelo{position:relative;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;column-gap:clamp(18px,3.4vw,52px)}
.cx-duelo::before{content:"";position:absolute;inset:-4% 0;z-index:-1;pointer-events:none;background:radial-gradient(closest-side at 24% 50%,var(--ca2),transparent),radial-gradient(closest-side at 76% 50%,var(--cb2),transparent)}
.cx-duelo.fin::before{background:radial-gradient(closest-side at 24% 50%,var(--ca2),transparent),radial-gradient(closest-side at 76% 50%,rgba(255,201,77,.18),transparent)}
.cx-lado{min-width:0;min-height:0;display:flex;align-items:center}
.cx-lado.yo{justify-content:flex-end}.cx-lado.rv{justify-content:flex-start}
.cx-lado>.gx-card{--w:min(280px,calc((100vh - 190px) / 1.48))!important;flex:none;margin:0}
.cx-lado.yo>*{animation:cx-izq .7s cubic-bezier(.2,.9,.25,1) .1s both}.cx-lado.rv>*{animation:cx-der .7s cubic-bezier(.2,.9,.25,1) .18s both}
.cx-centro{width:clamp(220px,32vw,420px);min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:clamp(5px,1.6vh,14px);animation:cx-sube .5s cubic-bezier(.2,.9,.3,1) .3s both}
@keyframes cx-izq{from{opacity:0;transform:translateX(-30%)}to{opacity:1;transform:none}}
@keyframes cx-der{from{opacity:0;transform:translateX(30%)}to{opacity:1;transform:none}}
@keyframes cx-sube{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.cx-lado>*,.cx-centro{animation:none}}
.cx-k{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ffa9e4}
.cx-t{max-width:100%;font:400 clamp(20px,6vh,42px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;text-wrap:balance;background:linear-gradient(180deg,#fff 35%,#fdeaf7 70%,#f6b8e2);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3a0b4a) drop-shadow(0 4px 14px rgba(0,0,0,.5))}
.cx-rondas{list-style:none;margin:0;padding:0;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 0}
.cx-rondas li{position:relative;display:flex;align-items:center;gap:4px;padding:5px 10px;border-radius:999px;color:#c3b9e2;text-shadow:0 1px 2px rgba(7,2,15,.7);font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.cx-rondas li+li{margin-left:12px}.cx-rondas li+li::before{content:"";position:absolute;left:-10px;top:50%;width:8px;height:2px;border-radius:1px;background:rgba(255,255,255,.2)}
.cx-rondas li i{font-style:normal}.cx-rondas li.ya{color:#7ee0b0}.cx-rondas li.ya+li::before{background:#3fcf8e}.cx-rondas li.no{color:#ff9fb0}
.cx-rondas li.on{background:#5ad1ff;box-shadow:0 2px 14px rgba(90,209,255,.45);color:#06202e}
/* (el VS, entre las dos cartas pero sin mandar más que el torneo ni que «Jugar»: antes era lo más grande del centro) */
.cx-vs{font:400 clamp(22px,6.8vh,50px)/1 var(--f-display,'MZ Display'),sans-serif;color:#fff;text-shadow:0 0 24px rgba(255,79,200,.75),0 3px 0 #3a0b4a;margin:0}
.cx-info{display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:2px 0}
.cx-info>*+*::before{content:"";align-self:center;width:4px;height:4px;margin:0 4px 0 10px;border-radius:50%;background:rgba(255,255,255,.28)}
.cx-sede{font:500 clamp(12px,3.3vh,16px)/1.2 var(--f-body,'MZ Texto'),sans-serif;color:#d6cdf0;text-shadow:0 1px 3px rgba(7,2,15,.8)}.cx-sede b{color:#fff;font-weight:700}
.cx-premio{display:flex;align-items:baseline;gap:6px;color:#ffc94d;white-space:nowrap;text-shadow:0 1px 3px rgba(7,2,15,.8)}
.cx-premio small{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase}
.cx-premio b{font:400 clamp(15px,4.2vh,22px)/1 var(--f-display,'MZ Display'),sans-serif}
.cx-dos{display:inline-flex;justify-content:center;gap:10px}.cx-dos:has(.cx-comp:not([hidden])) .lg-btn{padding:0 clamp(13px,1.9vw,32px)!important;white-space:nowrap}.cx-centro .lg-btn.cx-comp{margin:clamp(8px,2.6vh,18px) 0 0;min-height:clamp(38px,10.5vh,54px);width:auto}.cx-centro .lg-btn.cx-comp[hidden]{display:none}
.cx-centro .lg-btn.cx-jugar{width:auto;min-width:0;margin:clamp(8px,2.6vh,18px) 0 0;min-height:clamp(38px,10.5vh,54px);padding:0 clamp(26px,3.4vw,52px);font-size:clamp(15px,4.4vh,22px)}
/* (acabado el torneo: lo que has sacado en medio y, enfrente de tu carta, cómo quedas en el escalafón) */
.cx-res{font:400 clamp(22px,6.6vh,44px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:#ffc94d;text-wrap:balance}
.cx-sub{font:500 clamp(12px,3.3vh,16px)/1.3 var(--f-body,'MZ Texto'),sans-serif;color:#e8e0ff;text-wrap:balance}
.cx-salto{width:min(280px,calc((100vh - 190px) / 1.48));display:flex;flex-direction:column;align-items:center;gap:clamp(4px,1.2vh,10px);text-align:center}
.cx-salto small{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#b9add9}
.cx-salto b{font:400 clamp(48px,17vh,120px)/.9 var(--f-display,'MZ Display'),sans-serif;color:#ffc94d;text-shadow:0 0 28px rgba(255,201,77,.35)}
.cx-salto span{font:600 clamp(13px,3.6vh,18px)/1.2 var(--f-body,'MZ Texto'),sans-serif;color:#e8e0ff}
.cx-ofe{width:100%;display:flex;flex-direction:column;gap:8px;margin-top:clamp(2px,1vh,8px)}
/* (tu camino a primera: los cinco escalones en línea y repartidos, unidos por un trazo; el siguiente lleva en su tramo lo que
   ya llevas, y debajo lo que te falta, una sola vez; primera no va por puntos, va por la txapela del Manomanista de Segunda) */
.cx-via{min-width:0;display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.6vh,14px)}
.cx-via h3{margin:0;font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ffc94d}
.cx-via ol{list-style:none;margin:0;padding:0;width:min(100%,960px);display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
.cx-via li{--d:clamp(22px,5.6vh,30px);position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;color:#c3b9e2;text-shadow:0 1px 3px rgba(7,2,15,.8);font:500 clamp(12px,3.2vh,15px)/1.1 var(--f-body,'MZ Texto'),sans-serif}
.cx-via li+li::before{content:"";position:absolute;z-index:0;top:calc(var(--d) / 2 - 1px);left:calc(-50% + var(--d) / 2 + 6px);right:calc(50% + var(--d) / 2 + 6px);height:2px;border-radius:2px;background:rgba(255,255,255,.14)}
.cx-via li.ok::before,.cx-via li.on::before{background:#3fcf8e}
.cx-via li.sig::before{top:calc(var(--d) / 2 - 2px);height:4px;background:linear-gradient(90deg,#ff4fc8,#ffc94d var(--p,0%),rgba(255,255,255,.14) var(--p,0%))}
.cx-via li>i{position:relative;z-index:1;display:grid;place-items:center;width:var(--d);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.08);color:#8f82b3;font:400 clamp(11px,3vh,14px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:normal}.cx-via li>i svg{width:52%;height:52%}
.cx-via b{font-weight:inherit;max-width:100%;overflow-wrap:break-word;text-wrap:balance}
.cx-via small{max-width:100%;font:700 10.5px/1.25 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;text-wrap:balance}
.cx-via small b{color:#fff}
.cx-via li.ok>i{background:#3fcf8e;color:#06281a}.cx-via li.ok>b{color:#e8e0ff;font-weight:600}
.cx-via li.on>i{background:#5ad1ff;color:#06202e;box-shadow:0 0 0 4px rgba(90,209,255,.22)}.cx-via li.on>b{color:#fff;font-weight:700}.cx-via li.on small{color:#5ad1ff}
.cx-via li.sig>i{background:rgba(255,201,77,.16);color:#ffc94d}.cx-via li.sig>b{color:#fff;font-weight:600}.cx-via li.sig small{color:#ffc94d}
.cx-via li.no small{color:#b9afd8}
/* (tu puesto, en la barra de arriba, enfrente del título: el número que manda, grande) */
.cx-rank{display:flex;align-items:center;gap:10px}
.cx-rank>b{font:400 clamp(26px,7.4vh,46px)/.9 var(--f-display,'MZ Display'),sans-serif;color:#5ad1ff;text-shadow:0 0 18px rgba(90,209,255,.35)}
.cx-rank span{display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.cx-rank small{font:700 10.5px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#b9add9}
.cx-rank strong{font:600 clamp(13px,3.4vh,17px)/1 var(--f-body,'MZ Texto'),sans-serif;color:#fff}
.ci-em{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:10px;margin:0;padding:clamp(5px,1.4vh,10px) 12px clamp(5px,1.4vh,10px) 8px;border:0;border-radius:12px;background:rgba(255,255,255,.07);box-shadow:none;color:#fff;text-align:left;cursor:pointer;font:inherit}
.ci-em:hover,.ci-em:focus-visible{background:rgba(255,255,255,.14);outline:none}
.ci-em i{flex:none;display:grid;place-items:center;width:clamp(28px,8vh,40px);aspect-ratio:1;border-radius:50%;background:var(--e);color:#fff;font:400 clamp(15px,4.2vh,22px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:normal}
.ci-em span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ci-em b{font:700 clamp(13px,3.5vh,18px)/1.1 var(--f-body,'MZ Texto'),sans-serif;overflow-wrap:break-word}
.ci-em small{font:500 12px/1 var(--f-body,'MZ Texto'),sans-serif;color:#a99bd6}
.ci-em u{flex:none;text-decoration:none;font:800 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#ffd166}
/* (el móvil tumbado, bajito: en las cartas, las tres primeras cualidades en fila, sin apretarse —con las seis en dos columnas no
   cabían con aire—; y la letra menuda, un punto menor) */
@media (orientation:landscape) and (max-height:460px){
  .cx-lado>.gx-card .gx-st.s6{grid-auto-flow:row!important;grid-template-columns:repeat(3,1fr)!important;grid-template-rows:none!important;align-content:center!important}
  .cx-lado>.gx-card .gx-st.s6::after{display:none!important}
  .cx-lado>.gx-card .gx-st.s6 span{flex-direction:column!important;align-items:center!important;gap:2px!important}
  .cx-lado>.gx-card .gx-st.s6 span:nth-child(n + 4){display:none!important}
  .cx-via h3{display:none}
  .cx-duelo:has(.cx-ofe) .cx-rondas{display:none}
  .cx-k,.cx-rondas li,.cx-premio small,.cx-salto small{font-size:10px}.cx-rondas li{padding:4px 9px}.cx-via small{font-size:9.5px}
}
/* (en vertical: el partido arriba, centrado; debajo, las dos cartas, una al lado de la otra; y tu camino al final) */
@media (orientation:portrait){
  .cx{grid-template-rows:auto auto;overflow-y:auto;align-content:start;row-gap:30px;padding-left:10px;padding-right:10px}
  .cx-duelo{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"c c" "yo rv";row-gap:30px;column-gap:14px}
  .cx-duelo,.cx-lado,.cx-via{min-height:auto}
  .cx-centro{grid-area:c;width:auto}.cx-lado.yo{grid-area:yo;justify-content:center}.cx-lado.rv{grid-area:rv;justify-content:center}
  .cx-lado>.gx-card{--w:min(180px,calc((100vw - 60px) / 2))!important}.cx-salto{width:min(180px,calc((100vw - 60px) / 2))}
  .cx-via li{font-size:11px}.cx-via b{overflow-wrap:normal}.cx-via small{font-size:9px;letter-spacing:.03em}
  /* (y la barra de arriba, en una línea: el título algo menor y tu puesto sin su rótulo) */
  .ci-card .pt-tit h2{font-size:clamp(20px,6.4vw,28px)}.cx-rank>b{font-size:28px}.cx-rank small{display:none}
}
`;
const cssCirc = () => { if (!document.getElementById('tq-css-circ')) { const st = document.createElement('style'); st.id = 'tq-css-circ'; st.textContent = CIRC_CSS; document.head.appendChild(st); } };
export function circuitoPanel(T) {
  css(); cssPantalla(); cssMenu(); cssCirc();
  return new Promise(res => {
    const eu = isEU(), L = eu ? 'eu' : 'es', yo = nombreTuyo(), ord = (n) => (eu ? `${n}.` : `${n}.º`), num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const C = cierre(T, yo), E = estadoCircuito(yo), m = !C ? yourMatch(T) : null, ES = ESCALONES.find(e => e.id === T.cat) || ESCALONES[0];
    const pueblo = (id) => { const f = DESTACADOS.find(x => x.id === id); return f ? String(f.lugar || f.nombre).split(/[,/]/)[0].trim() : ''; }, RC = { 'Octavos de final': eu ? 'Zortzirenak' : 'Octavos', 'Cuartos de final': eu ? 'Laurdenak' : 'Cuartos', 'Semifinales': eu ? 'Finalerdiak' : 'Semis', 'Final': eu ? 'Finala' : 'Final' };
    const RON = { campeon: eu ? 'Txapeldun' : 'Campeón', 'Final': eu ? 'Finalista' : 'Finalista', 'Semifinales': eu ? 'Finalerdietan kanpo' : 'Semifinalista', 'Cuartos de final': eu ? 'Final-laurdenetan kanpo' : 'Hasta cuartos', 'Octavos de final': eu ? 'Final-zortzirenetan kanpo' : 'Hasta octavos' };
    const sube = C ? (C.pos < C.antes ? (eu ? `${ord(C.antes)}tik ${ord(C.pos)}era igo zara` : `subes del ${ord(C.antes)} al ${ord(C.pos)}`) : (eu ? `${ord(C.pos)} jarraitzen duzu` : `sigues el ${ord(C.pos)}`)) : '';
    // EL CIRCUITO, DESDE CERO OTRA VEZ (6 dic 2026, noche; el autor, con su captura: «Esta no me gusta nada»). Como la pantalla
    // de «próximo partido» del modo carrera del FIFA: a la izquierda, grande, el partido que toca (tú contra él, de cuerpo entero,
    // sobre la foto del frontón donde se juega, con las rondas encima y «Jugar»); a la derecha, tu camino a primera en vertical,
    // la barra de lo que te falta para el escalón siguiente y solo los tres del escalafón que te tocan (el de arriba, tú y el de
    // abajo). Acabado el torneo, en el mismo sitio, lo que has sacado y «Siguiente torneo»; campeón de Segunda, las dos empresas
    const fotoU = (id) => { const f = DESTACADOS.find(x => x.id === id); return (f && fotoFronton(f.foto)) || ''; };
    const PL = planOf(T), riF = C ? PL.length - 1 : Math.min(T.round, PL.length - 1), sedeAhora = sedeCircuito(T, riF), fondoU = fotoU(sedeAhora);
    const oferta = C?.ascenso && !E.primera, emp = empresaDe(E.empresa), firmado = C?.ascenso && emp, yoN = T.yo?.name || yo;
    // (las figuras, las de los pelotaris con los que se juega el partido: en Herri Pilota, el pelotari nuevo de azul y de colorado
    // —el tuyo con la camiseta que elegiste y el rival con la otra—, las mismas de «Elige tu pelotari»; con los de siempre, las
    // suyas. El autor, 6 dic, noche: «utiliza otras imágenes para lo de próximo partido»)
    const nuevos = hayNuevos() && estiloElegido() === 'nuevo' && (!T.yo || tieneModeloNuevo(T.yo.name)), cYo = colorNuevo(), cRv = cYo === 'rojo' ? 'azul' : 'rojo';
    const boton = (a, t) => `<button type="button" class="lg-btn go c3-jugar cx-jugar" data-a="${a}">${t}</button>`;
    // (las rondas hasta la txapela, en fila y unidas: las jugadas con su visto y la que toca encendida; la ronda sale una sola
    // vez, aquí; y debajo, lo que da ganarlo)
    // (y si te han eliminado, con su aspa la ronda en que caíste y las de después, apagadas: salían las tres con su visto, «Hasta cuartos» y la final ganada. 28 dic 2026)
    const cayo = C && C.ronda !== 'campeon' ? PL.findIndex(R => R.name === C.ronda) : -1, hasta = C ? (cayo < 0 ? PL.length : cayo) : T.round;
    const rondas = `<ol class="cx-rondas">${PL.map((R, i) => { const st = i < hasta ? 'ya' : i > hasta ? '' : C ? 'no' : 'on'; return `<li class="${st}">${st === 'ya' ? '<i aria-hidden="true">✓</i>' : st === 'no' ? '<i aria-hidden="true">✕</i>' : ''}${esc(RC[R.name] || R.name)}</li>`; }).join('')}</ol>`;
    const premio = C ? '' : `<span class="cx-premio"><small>${eu ? 'Txapeldunari' : 'Campeón'}</small><b>+${num(T.vale || ES.vale)}</b></span>`;
    // (las cartas, las mismas del cuadro del torneo y de «Preparando el partido»: tu carta y la del rival, con su media, sus
    // cualidades, su nombre y su pueblo dentro; 6 dic, de madrugada, el autor: «Aprovecha las cards para la pantalla del
    // circuito». El color de cada lado, el de su camiseta —con el pelotari nuevo, la que elegiste tú y la otra el rival—: en la
    // carta y en el halo de detrás, para que se vea de un golpe quién es quién)
    const pairs = T.kind === 'parejas', yp = T.players?.find(p => p.you) || { name: yoN, town: E.lista[E.pos - 1]?.town || '' };
    const col = m ? coloresPartido(`${pairs ? m.rival.mates[0] : m.rival.name} (${m.rival.town})`, m.level, m.mate?.name, m.partner?.name).colors : { you: 'azul', rival: 'rojo' };
    const sa = nuevos ? cYo : col.you, sb = sa === 'rojo' ? 'azul' : 'rojo', COLS = { azul: ['#7cc4ff', 'rgba(90,160,255,.30)'], rojo: ['#ff7a8a', 'rgba(255,80,110,.28)'] };
    const colores = `--ca:${COLS[sa][0]};--cb:${COLS[sb][0]};--ca2:${COLS[sa][1]};--cb2:${COLS[sb][1]}`, sede = pueblo(sedeAhora);
    const cartaYo = pelotariCard({ figura: nuevos ? figuraNuevo(cYo, yp.name || '', true) : undefined, premium: !!T.yo?.estrella, fig: T.yo?.estrella ? (Y => (Y?.rareza ? Y.name : Y?.base))(estrellaDe(T.yo.name)) : undefined, name: pairs && yp.mates ? yp.mates[0] : yp.name || yoN, town: yp.town, side: sa, role: pairs ? 'Del' : 'Mano', w: 200, bonus: youBonus(T), stats: tusStats(T), lang: L, yo: !T.yo });
    // (en medio, centrado, el torneo: qué es, cómo se llama y sus rondas; y debajo, según toque, el partido o lo que has sacado)
    const cab = `<small class="cx-k">${C ? (eu ? 'Amaitutako txapelketa' : 'Torneo terminado') : (eu ? 'Hurrengo partida' : 'Próximo partido')}</small><b class="cx-t">${esc(T.nombre?.[L] || T.nombre?.es || '')}</b>${rondas}`;
    // (acabado, enfrente de tu carta: cómo quedas en el escalafón, en grande)
    const salto = C ? `<div class="cx-salto"><small>${eu ? 'Sailkapena' : 'Escalafón'}</small><b>${ord(C.pos)}</b><span>${C.pos < C.antes ? (eu ? `Lehen, ${ord(C.antes)}` : `Antes, ${ord(C.antes)}`) : (eu ? 'Berdin jarraitzen duzu' : 'Sigues igual')}</span></div>` : '';
    let centro, der = '';
    if (!C) {
      const rv = m?.rival;
      der = rv ? pelotariCard({ figura: nuevos ? figuraNuevo(cRv, pairs ? rv.mates[0] : rv.name, false) : undefined, name: pairs ? rv.mates[0] : rv.name, town: rv.town, side: sb, role: pairs ? 'Del' : 'Mano', w: 200, bonus: rivalBonus(rv), stats: pairs ? mateStats(rv, 0) : statsOf(rv), lang: L }) : '';
      // (dónde se juega y lo que da ganarlo, en una sola línea: el autor, 7 dic, noche, con su captura del móvil, «El botón está muy
      // apretado». En dos líneas, la columna del centro no cabía y «Jugar» tocaba el camino de abajo)
      // (y con su ronda: cada una se juega en un frontón y la final, en el del pueblo que da nombre al torneo —sedesTorneo—. Ponía «Torneo de Sartaguda… Se juega en
      // Petilla de Aragón», que no se entendía. 28 dic 2026, la auditoría)
      const rAhora = RC[PL[riF]?.name] || PL[riF]?.name || '';
      const info = sede || premio ? `<span class="cx-info">${sede ? `<span class="cx-sede">${esc(rAhora)}${eu ? ':' : ' en'} <b>${esc(sede)}</b></span>` : ''}${premio}</span>` : '';
      centro = `${cab}<b class="cx-vs">VS</b>${info}${boton('jugar', eu ? 'Jolastu' : 'Jugar')}`;
    } else if (oferta) {
      centro = `${cab}<b class="cx-res">${eu ? 'Txapeldun!' : '¡Campeón!'}</b><span class="cx-sub">${eu ? 'Bi enpresak lehen mailan nahi zaituzte: aukeratu bat' : 'Dos empresas te quieren en primera: elige una'}</span>`
        + `<div class="cx-ofe">${EMPRESAS.map(x => `<button type="button" class="ci-em" data-a="ficha:${x.id}" style="--e:${x.color}"><i>${x.letra}</i><span><b>${esc(x.nombre)}</b><small>${esc(x.de)}</small></span><u>${eu ? 'Sinatu' : 'Firmar'}</u></button>`).join('')}</div>`;
      der = salto;
    } else {
      const [b, t] = firmado ? [eu ? `${esc(emp.nombre)}rekin sinatu duzu` : `Fichas por ${esc(emp.nombre)}`, eu ? 'Lehen mailan zaude: txapelketa handiak irekita' : 'Ya juegas en primera: los grandes campeonatos, abiertos']
        : [RON[C.ronda] || esc(C.ronda), `+${num(C.ganado)} ${eu ? 'puntu' : 'puntos'}`];
      centro = `${cab}<b class="cx-res">${b}</b><span class="cx-sub">${t}</span><span class="cx-dos">${firmado && sePuede() ? `<button type="button" class="lg-btn cx-comp" hidden>${eu ? 'Partekatu' : 'Compartir'}</button>` : ''}${boton('siguiente', eu ? 'Hurrengo txapelketa' : 'Siguiente torneo')}</span>`;
      der = salto;
    }
    const duelo = `<section class="cx-duelo${C ? ' fin' : ''}"><div class="cx-lado yo">${cartaYo}</div><div class="cx-centro">${centro}</div><div class="cx-lado rv">${der}</div></section>`;
    // tu camino, abajo y de lado a lado: los escalones en el orden en que se suben, unidos por un trazo —hechos, «Estás aquí» y
    // los cerrados—. El siguiente lleva en su tramo lo que ya llevas y, debajo, lo que te falta para abrirlo, una sola vez;
    // primera no va por puntos, va por la txapela del Manomanista de Segunda. Tu puesto, arriba, enfrente del título
    const iOn = Math.max(0, ESCALONES.findIndex(e => e.id === (E.tope.primera ? E.tope.id : E.escalon.id)));
    const sig = E.sig, meta = sig && !sig.primera ? E.lista[sig.puesto - 1] : null, pct = meta ? Math.max(4, Math.min(100, Math.round(100 * E.pts / Math.max(1, meta.pts)))) : 0;
    const S2 = ESCALONES.find(e => e.id === 'segunda');
    const tramo = (e, i) => { const cls = i === iOn ? 'on' : E.abierto(e) ? 'ok' : e === sig ? 'sig' : 'no';
      const st = cls === 'on' ? (eu ? 'Hemen zaude' : 'Estás aquí') : cls === 'ok' ? ''
        : cls === 'sig' && meta ? (eu ? `<b>${num(E.faltan)} puntu</b> falta ${ord(e.puesto)} izateko` : `Te faltan <b>${num(E.faltan)}</b> puntos para ser ${ord(e.puesto)}`)
        : e.primera ? (eu ? `${S2.paso.eu} irabazita` : `Si ganas el ${S2.paso.es}`) : (eu ? `${ord(e.puesto)} postutik` : `Desde el ${ord(e.puesto)}`);
      return `<li class="${cls}"${cls === 'sig' && meta ? ` style="--p:${pct}%"` : ''}><i>${cls === 'sig' || cls === 'no' ? EP_CANDADO : cls === 'ok' ? '✓' : e.n}</i><b>${esc(e.paso?.[L] || e[L])}</b>${st ? `<small>${st}</small>` : ''}</li>`; };
    const via = `<section class="cx-via"><h3>${eu ? 'Lehen mailarako bidea' : 'Tu camino a primera'}</h3><ol>${ESCALONES.map(tramo).join('')}</ol></section>`;
    // (acabado el torneo, tu puesto ya va en grande enfrente de tu carta: arriba no se repite)
    const rank = `<div class="cx-rank"><b>${ord(E.pos)}</b><span><small>${eu ? `${E.de}etik, sailkapenean` : `de ${E.de} en el escalafón`}</small><strong>${num(E.pts)} ${eu ? 'puntu' : 'puntos'}</strong></span></div>`;
    const r = lgPanel(`${ptCabecera({ a: 'exit', atras: eu ? 'Itzuli' : 'Volver', notr: false, kicker: E.primera ? `${eu ? 'Lehen maila' : 'Primera'}${emp ? ` · ${esc(emp.nombre)}` : ''}` : '', titulo: eu ? 'Zirkuitua' : 'El Circuito', der: C ? '' : rank })}
      <div class="cx" style="${colores}">${duelo}${via}</div>
`);
    r.firstElementChild.classList.add('tq-menu-card', 'c3-card', 'c3-pant', 'ci-card');
    // (sin cajas ni bordes, como el resto: el autor, 5 dic, «no me gusta el borde que pones en los bloques», y 6 dic, noche,
    // «acuérdate del borde. Que sea todo la misma identidad». La foto del frontón donde se juega, en toda la pantalla, muy
    // desenfocada y detrás de un velo oscuro: que se intuya sin competir)
    if (fondoU) r.insertAdjacentHTML('afterbegin', `<i class="ci-fondo" aria-hidden="true" style="background-image:url('${fondoU}')"></i>`);
    r.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; lgFuera(r); res(b.dataset.a); });
    // (fichar por una empresa y pasar a primera: para enseñarlo)
    if (firmado) enchufa(r.querySelector('.cx-comp'), () => imagenLogro({ arriba: eu ? 'Zirkuitua' : 'El Circuito', titulo: eu ? `${emp.nombre}rekin sinatu dut` : `Ficho por ${emp.nombre}`, dato: eu ? 'Lehen mailan nago: txapelketa handiak irekita' : 'Ya juego en primera, con los grandes campeonatos abiertos', figura: nuevos ? figuraNuevo(cYo, yp.name || '', true) : pelotariSrc(yp.name, cYo), color: cYo }), eu ? 'Lehen mailara igo naiz' : `Ficho por ${emp.nombre} y juego en primera`);
  });
}

export const retosMios = () => profile().retos || {};
/** Las estrellas que llevas en los tres retos (de 0 a 9) */
export const retosTotal = () => Object.keys(RETOS).reduce((a, k) => a + estrellasReto(k, retosMios()[k]?.n || 0), 0);
/** Apunta un reto acabado si mejora tu marca. r: el resultado de game.js (kind, n, estrellas). Devuelve si es récord */
export function apuntaReto(r) {
  if (!r?.kind) return false;
  const P = profile(), M = (P.retos ||= {}), m = M[r.kind] || { n: 0, e: 0 }, mejor = r.n > m.n;
  M[r.kind] = { n: Math.max(m.n, r.n), e: Math.max(m.e, r.estrellas || 0) };
  return mejor;
}
/** Los retos del frontón: una losa por reto con su dibujo, sus estrellas y tu mejor marca (o lo que hay que hacer).
 *  Devuelve el elegido ('peloteo' | 'diana' | 'dejada') o null para volver */
export function retosMenu() {
  css();
  return new Promise(res => {
    const R = retoT(), M = retosMios(), eu = isEU();
    // (las mismas tarjetas que los campeonatos: arriba, sus estrellas; en medio, su dibujo; abajo, el nombre y tu marca)
    // (28 dic 2026: «Tu mejor marca / Tu mejor marca: 2» lo decía dos veces, y «Sin jugar» a quien acababa de jugarlo y no hizo ninguna)
    const COL = { peloteo: 'cp-parejas', diana: 'cp-mano', dejada: 'cp-libre' };
    const tile = (k, i) => { const m = M[k] || {}, e = estrellasReto(k, m.n || 0);
      return `<button class="cp-card ${COL[k] || 'cp-retos'}" data-reto="${k}" style="--d:${(0.05 + i * 0.05).toFixed(2)}s"><span class="cp-foto"><span class="cp-top"><span class="cp-tag">${eu ? 'Erronka' : 'Reto'} ${i + 1}</span><span class="cp-est" role="img" aria-label="${R.estrellas(e)}">${[0, 1, 2].map(j => `<i class="${j < e ? 'on' : ''}">${ESTR}</i>`).join('')}</span></span>`
        + `<span class="figs reto-fig">${RETO_ART[k]}</span></span><span class="cp-info"><b class="cp-name">${R.name[k]}</b><span class="cp-fase">${m.n ? (eu ? 'Zure marka' : 'Tu mejor marca') : (eu ? 'Markarik gabe' : 'Aún sin marca')}</span><span class="cp-contra">${m.n ? `${m.n} ${esc(R.unidad[k])}` : R.como[k]}</span></span></button>`; };
    // (desde el 21 dic, noche, tres pestañas: las misiones de hoy, estos tres retos y los logros; game/misionesPanel.js. Al volver de un reto, la suya)
    cssPantalla(); cssMisiones(); const cual = pestRetos;
    const r = lgPanel(`${ptCabecera({ a: 'exit', atras: eu ? 'Itzuli' : 'Volver', kicker: eu ? 'Frontoian' : 'En el frontón', titulo: R.titulo, der: pestanas(cual, retosTotal()) })}
      <div class="pt-medio" data-notr><div class="ms-pane" data-pane="hoy">${hoyHtml()}</div>
        <div class="ms-pane" data-pane="retos"><div class="tq-carr"><div class="cp-row cp-tres">${Object.keys(RETOS).map(tile).join('')}</div></div></div>
        <div class="ms-pane" data-pane="logros">${logrosHtml()}</div></div>`);
    r.firstElementChild.classList.add('pt-pant', 'ms-pant'); conFoto(r.querySelector('.cp-row')); vivoLogros(r);
    const abre = (k) => { pestRetos = k; for (const p of r.querySelectorAll('.ms-pane')) p.hidden = p.dataset.pane !== k; for (const b of r.querySelectorAll('.ms-tab')) { const on = b.dataset.pest === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); } };
    abre(cual);
    // (Escape, como «Volver» y como en las demás pantallas del menú: aquí no hacía nada, en el ordenador te quedabas dentro)
    const fin = (k) => { removeEventListener('keydown', tecla, true); lgFuera(r); res(k); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin(null); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => { const t = e.target.closest('[data-pest]'); if (t) return abre(t.dataset.pest); const b = e.target.closest('[data-reto],[data-a]'); if (!b) return; if (b.dataset.reto) pestRetos = 'retos'; fin(b.dataset.reto || null); });
  });
}
let pestRetos = 'hoy';   // (la pestaña abierta de la pantalla de retos)
/** Menú del pelotari: torneo individual, torneo por parejas o partido libre (here: el nombre del pueblo del frontón;
 *  T2: el torneo por parejas; o: los frontones para el partido libre, ver sedeHtml). Devuelve 'torneo' | 'torneoParejas' |
 *  'libre' | 'exit', u 'otro:<pueblo>' para jugar en el frontón de otro pueblo. */
const AR_PORT = 1.24;   // (18 nov, noche: 1,46 → 1,24; el autor: «la card es muy pequeña y no se lee»: a igual alto, un 18 % más anchas)
// (LA PESTAÑA DEL MENÚ, MIENTRAS DURA LA VISITA —auditoría del 27 dic 2026—: al volver de un campeonato, sigues en «Campeonatos»; pero al abrir el juego otro día, o al
// volver de la portada, «Jugar» enseña lo de jugar. Se guardaba para siempre, y quien ayer miró los campeonatos hoy pulsaba «Jugar» y salía otra cosa)
let pestanaMenu = 'jugar';
export const menuDesdePortada = () => { pestanaMenu = 'jugar'; };
export function pelotaMenu(T, here = null, T2 = null, o = null, T3 = null, X = [], T4 = null) {
  css(); cssCirc();   // (antes solo lo ponía el cuadro del torneo: la primera vez, la txapela salía enorme)
  return new Promise(res => {
    const sub = (X) => { const m = yourMatch(X); return X.done ? 'Nueva edición' : m ? `${m.round} contra ${esc(m.pairs ? m.rival.mates[0] : m.rival.name)}` : 'Siguiente ronda'; };
    const tx = (T.txapelas || 0) + (T2?.txapelas || 0) + (T3?.txapelas || 0) + (T4?.txapelas || 0) + X.reduce((n, x) => n + (x?.txapelas || 0), 0), C = pelotarisCount();
    // las portadas, con los pelotaris del autor: en el torneo, tu rival de la ronda (o quien ganó); por parejas, la pareja
    // rival; en el partido libre, tú, de azul; en la colección, los tres últimos que has conocido (o tres de la plantilla)
    const who = (X) => yourMatch(X)?.rival || (X.done ? X.players[X.champion] : X.players.find(q => !q.you));
    const figOf = (X, pairs) => { const p = who(X), side = p?.you ? 'azul' : 'rojo'; return pairs ? (p?.mates || [p?.name]).slice(0, 2).map(n => pelotariFig(n, side, 'fig')).join('') : pelotariFig(p?.name, side, 'fig'); };
    const met = Object.values(profile().pelotaris || {}).sort((a, b) => (b.last || 0) - (a.last || 0)).map(c => c.name);
    const trio = [...new Set([...met, 'Oihana', 'Unai', 'Irati'])].slice(0, 3);
    const youName = T.players.find(q => q.you)?.name;
    // las tarjetas de los campeonatos (noviembre de 2026): arriba, el frontón pintado con el rival en la cancha; abajo, en
    // oscuro, el nombre, la ronda, contra quién y cuántas rondas faltan. El color de cada uno, en su etiqueta, en la raya
    // entre foto e información y en la barra de rondas. Antes, oscuras del todo con el rival pequeño en medio de un halo, y
    // antes aún, losas de degradado fuerte de color a color con el antetítulo lejos del título
    const txa = (n) => n ? `<span class="cp-tx" role="img" aria-label="${n} ${n === 1 ? 'txapela' : 'txapelas'}">${iconSVG('txapela', 18, 'cp-txi')}<b>${n}</b></span>` : '';
    const estado = (X) => {
      const m = yourMatch(X), plan = planOf(X), n = plan.length, ri = X.done ? n : Math.min(X.round, n - 1);
      const ronda = `<span class="cp-ronda" role="img" aria-label="${isEU() ? (X.done ? 'Amaituta' : `${ri + 1}. txanda, ${n}tik`) : X.done ? 'Terminado' : `Ronda ${ri + 1} de ${n}`}">${plan.map((_, i) => `<i class="${i < ri ? 'ok' : i === ri && !X.done ? 'on' : ''}"></i>`).join('')}</span>`;
      if (X.done) { const c = X.players[X.champion]; return { fase: 'Nueva edición', contra: c?.you ? '¡La última txapela fue tuya!' : `Ganó ${esc(c?.pairs ? c.mates?.[0] : c?.name || '')}`, ronda }; }
      if (!m) return { fase: 'Fuera del cuadro', contra: 'Sigue la siguiente ronda', ronda };
      { const quien = esc(m.pairs ? m.rival.mates.join(isEU() ? ' eta ' : ' y ') : m.rival.name); return {   /* (por parejas, los dos: antes, «contra Oihana», como si fuera uno solo) */ fase: esc(m.round), contra: isEU() ? `${norenAurka(quien)} aurka` : `contra ${quien}`, ronda }; }
    };
    // (con su fondo ilustrado de Higgsfield, FONDOS, debajo del pelotari; desde la noche del 16 de noviembre de 2026, otra vez
    // en las cartas grandes de las pestañas. El autor: «me gustan las imágenes que has puesto para los campeonatos, pero el
    // formato no me gusta. Hazlo como estaba antes, que las cards eran más grandes». En el carrusel de los pueblos, la del
    // centro medía en el móvil tumbado 141 × 80 px; aquí, cada una, 186 × 252)
    const carta = ({ a, cls, d, figs, fc = '', tag, tx = 0, name, fase = '', contra = '', ronda = '', extra = '', g = 'jugar', v = '', emb = '', fondo = '' }) => `<button class="cp-card ${cls}${v ? ' cv-' + v : ''}${FONDOS[fondo] ? ' con-fondo' : ''}" data-a="${a}" data-g="${g}" style="--d:${d}s${FONDOS[fondo] ? `;--foto:url('${FONDOS[fondo]}')${(e => e ? `;--fsz:${e.size};--fpos:${e.pos}` : '')(encuadre(fondo, 252 / 186))}` : ''}">
      <span class="cp-foto"><span class="cp-top"><span class="cp-tag">${tag}</span>${txa(tx)}</span>${FONDOS[fondo] ? '' : `<span class="figs${fc ? ' ' + fc : ''}">${figs}</span>`}${EMBLEMA[emb] ? `<span class="cp-emb" aria-hidden="true">${EMBLEMA[emb]}</span>` : ''}</span>
      <span class="cp-info"><b class="cp-name">${name}</b>${fase ? `<span class="cp-fase">${fase}</span>` : ''}${contra ? `<span class="cp-contra"${extra}>${contra}</span>` : ''}${ronda}</span></button>`;
    // (cada campeonato, con su cancha dibujada y su emblema, para que no sean todas iguales: el trinquete con sus cuatro
    // paredes y el tejadillo, el 4½ con su raya, la Gran Txapela con focos, el de fiestas con banderines y el de los valles
    // al aire libre; y en su grupo, que se elige arriba: los de tu comarca, los de toda Navarra y los demás)
    const ARTE = { mano: '', parejas: '', cuatro: 'cuatro', trinquete: 'trinq', gran: 'evento', comarcas: '', fiestas: 'fiestas', valles: 'valles', invierno: 'cuatro', promesas: 'cuatro' };
    // (cada portada: su ilustración entera, el tipo arriba en pequeño, el nombre y sus txapelas. La ronda y contra quién,
    // debajo del anillo y solo de la de delante: el autor, 17 de noviembre de 2026, «solo las portadas de cada campeonato»)
    // (EL CIRCUITO, 30 nov 2026: los grandes campeonatos piden un puesto en el escalafón, circuito.js PUERTAS. El que aún no
    // se puede jugar lleva su candado con el puesto que pide, y al tocarlo se va al Circuito; el que ya tienes empezado, no)
    const EC = estadoCircuito(nombreTuyo()), ord = (n) => (isEU() ? `${n}.` : `${n}.º`);
    const torneoItem = (X, a, cls, pairs = false) => { const K = KINDS[X.kind] || KINDS.mano, P = puerta(X.kind, !!(X.past?.length || X.txapelas), nombreTuyo());
      return { a, cls, fondo: X.kind, figs: figOf(X, pairs), tag: esc(K.k), tx: X.txapelas || 0, name: esc(K.name), ...estado(X),
        ...(P.abierto ? {} : P.primera ? { lock: 'primera', fase: isEU() ? 'Lehen mailakoentzat' : 'Para los de primera', contra: EC.oferta ? (isEU() ? 'Aukeratu enpresa Zirkuituan' : 'Elige tu empresa en el Circuito') : EC.tope.id === 'segunda' ? (isEU() ? 'Irabazi Bigarren mailako Buruz Burukoa' : 'Gana el Manomanista de Segunda') : isEU() ? `${ord(P.pos)} zaude · igo Zirkuituan` : `Vas el ${ord(P.pos)} · sube en el Circuito`, ronda: '' }
          : { lock: P.puesto, fase: isEU() ? `Lehen ${P.puesto}entzat` : `Para los ${P.puesto} primeros`, contra: isEU() ? `${ord(P.pos)} zaude · igo Zirkuituan` : `Vas el ${ord(P.pos)} · sube en el Circuito`, ronda: '' }) }; };
    const TC = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}')['navarra:circuito'] || null; } catch (e) { return null; } })(), mC = TC && !TC.done ? yourMatch(TC) : null;
    const items = [
      { a: 'circuito', cls: 'cp-circ', fondo: 'valles', figs: pelotariFig(youName, 'azul', 'fig'), tag: isEU() ? `${EC.primera ? 'Lehen maila' : 'Bigarren maila'} · ${ord(EC.pos)}` : `${EC.primera ? 'Primera' : 'Segunda'} · ${ord(EC.pos)} del escalafón`, name: isEU() ? 'Zirkuitua' : 'El Circuito',
        fase: isEU() ? EC.escalon.eu : EC.escalon.es, contra: mC ? `${esc(TC.nombre?.[isEU() ? 'eu' : 'es'] || '')} · ${esc(mC.round)}` : (isEU() ? 'Irabazi puntuak eta igo' : 'Gana puntos y sube hasta los grandes') },
      torneoItem(T, 'torneo', 'cp-mano'),
      T2 ? torneoItem(T2, 'torneoParejas', 'cp-parejas', true) : null,
      T3 ? torneoItem(T3, 'torneoCuatro', 'cp-cuatro') : null,
      T4 ? torneoItem(T4, 'torneoTrinquete', 'cp-trinq') : null,   // (el de trinquete, uno más de los de la comarca)
      ...X.map((x) => { const K = KINDS[x.kind]; return torneoItem(x, `t:${x.kind}`, K.evento ? 'cp-evento' : K.trinquete ? 'cp-trinq' : K.base === 'cuatro' ? 'cp-cuatro' : 'cp-mano'); }),
      { a: 'libre', cls: 'cp-libre', fondo: 'libre', figs: pelotariFig(youName, 'azul', 'fig'), tag: 'Amistoso', name: 'Partido libre', fase: `A ${tantosDe(5)} tantos`, contra: 'Mano, parejas o&nbsp;4½' },
      // (EL UNO CONTRA UNO —27 dic 2026; game/salaDos.js—: dos personas, cada una con su mando. Necesita el móvil como mando: en la app de las tiendas no sale)
      PILOTA && !(typeof __TIENDA__ !== 'undefined' && __TIENDA__) ? { a: 'dos', cls: 'cp-libre', fondo: 'libre', figs: pelotariFig(youName, 'azul', 'fig'), tag: isEU() ? 'Bi jokalari' : 'Dos jugadores', name: isEU() ? 'Bat baten aurka' : 'Uno contra uno', fase: `A ${tantosDe(5)} tantos`, contra: isEU() ? 'Bakoitza bere mandoarekin' : 'Cada uno con su&nbsp;mando' } : null,
      // (CONTRA UN AMIGO, CADA UNO EN SU CASA —28 dic 2026; online/salaAmigo.js—: con un enlace o un código. En la app de las tiendas, todavía no)
      PILOTA && !(typeof __TIENDA__ !== 'undefined' && __TIENDA__) ? { a: 'amigo', cls: 'cp-libre', fondo: 'libre', figs: pelotariFig(youName, 'azul', 'fig'), tag: 'Online', name: isEU() ? 'Lagun baten aurka' : 'Contra un amigo', fase: isEU() ? `${tantosDe(5)} tantora` : `A ${tantosDe(5)} tantos`, contra: isEU() ? 'Bakoitza bere etxean' : 'Cada uno en su&nbsp;casa' } : null,
      // (EL REY DE LA PISTA, pelota/reyPista.js; el autor, 20 dic 2026: «quiero meter este juego también». El juego de rotación de las
      // escuelas y los frontones de pueblo: un tanto por duelo, el que gana se queda y el que pierde, a la fila)
      { a: 'rey', cls: 'cp-rey', fondo: 'fiestas', figs: pelotariFig(youName, 'azul', 'fig'), tag: isEU() ? 'Txandaka' : 'Por turnos', name: isEU() ? 'Pistako erregea' : 'El rey de la pista', fase: isEU() ? 'Tanto bat norgehiagokako' : 'Un tanto por duelo', contra: isEU() ? 'Irabazlea errege geratzen da' : 'El que gana se queda de&nbsp;rey' },
      { a: 'frontones', cls: 'cp-front', fondo: 'frontones', figs: pelotariFig(youName, 'azul', 'fig'), tag: isEU() ? 'Nafarroa' : 'Navarra', name: isEU() ? 'Frontoiak' : 'Frontones', fase: `${DESTACADOS.length} ${isEU() ? 'benetakoak' : 'de verdad'}`, contra: isEU() ? 'Plaza librea, ezker pareta eta trinketea' : 'Plaza libre, pared izquierda y&nbsp;trinquete' },
      // (EL FRONTÓN DE TU PUEBLO —29 dic 2026; game/miFronton.js—: con lo que se gana, se va arreglando; el aviso, cuando ya hay para la siguiente obra)
      PILOTA ? (() => { const F = miFronton(), [n, de] = obrasHechas(F); return { a: 'miFronton', cls: 'cp-front', fondo: 'mifronton', tag: isEU() ? (hayObra() ? 'Obra egin dezakezu' : 'Zure herria') : (hayObra() ? 'Puedes hacer obra' : 'Tu pueblo'), name: isEU() ? 'Zure pilotalekua' : 'Tu frontón', fase: F.pueblo || (isEU() ? 'Hobetu pixkanaka' : 'Mejóralo poco a poco'), contra: F.pueblo ? (isEU() ? `${de} obratik ${n}` : `${n} de ${de}&nbsp;obras`) : (isEU() ? 'Irabazitakoarekin' : 'Con lo que&nbsp;ganas') }; })() : null,
      { a: 'retos', cls: 'cp-retos', fondo: 'retos', figs: RETO_ART.diana, tag: isEU() ? `Gaur ${hechasHoy()}/3` : `Hoy ${hechasHoy()}/3`, name: retoT().titulo, fase: isEU() ? 'Hiru erronka' : 'Tres retos', contra: isEU() ? 'Pilotakada, itua eta dejadak' : 'Peloteo, diana y&nbsp;dejadas' },
      // (el entrenamiento, game/entrenamiento.js: las cuatro cualidades con su ejercicio, tres al día)
      { a: 'entrenar', cls: 'cp-entreno', fondo: 'promesas', tag: entrenosHoy() ? (isEU() ? `${entrenosHoy()} gaur` : `Quedan ${entrenosHoy()} hoy`) : (isEU() ? 'Bihar gehiago' : 'Vuelve mañana'), name: isEU() ? 'Entrenamendua' : 'Entreno', fase: isEU() ? 'Zure ezaugarriak' : 'Tus cualidades', contra: isEU() ? 'Abiadura, zehaztasuna, arintasuna eta indarra' : 'Velocidad, precisión, agilidad y&nbsp;fuerza' },
      camaraDisponible() ? { a: 'camara', cls: 'cp-casa', fondo: 'camara', figs: pelotariFig(youName, 'azul', 'fig'), tag: isEU() ? 'Kamerarekin' : 'Con la cámara', name: isEU() ? 'Pilota etxean' : 'Pelota en casa', fase: isEU() ? 'Zure egongelan' : 'En tu salón', contra: isEU() ? 'Zure pilotariak zuk egindakoa egiten du' : 'Tu pelotari hace lo que&nbsp;haces' } : null,
      { a: 'pelotaris', cls: 'cp-col', fondo: 'coleccion', figs: trio.map(n => pelotariFig(n, 'rojo', 'fig')).join(''), tag: 'Tu colección', name: 'Pelotaris', fase: 'Descubiertos', contra: `${C.have}/${C.total} pelotaris` },
    ].filter(Boolean);
    // EL MENÚ COMO EL DE LOS JUEGOS DE FÚTBOL (29 de noviembre de 2026; el autor: «sigue la identidad visual del FIFA», «el D
    // me gusta, lo que más se parezca al FIFA»; el D de la página de estilos). Arriba, las pestañas (Jugar y Campeonatos
    // cambian lo de debajo; Frontones y Retos abren lo suyo), tu ficha con tu media y tu nivel, tus txapelas y el frontón
    // del partido libre. En «Jugar», el bloque grande para seguir el campeonato que jugaste por última vez, con su ronda y
    // contra quién, y al lado el mosaico de modos, cada uno con su color; en «Campeonatos», las portadas de todos en fila.
    // Abajo, «Última hora»: lo que pasa en tus campeonatos, tu pelotari y tu colección, pasando. Lo marcado lleva la luz que
    // recorre el borde. Hasta entonces, las portadas en un anillo 3D a pantalla entera.
    // (2 dic 2026: se había perdido —volvió el anillo al juntar un cambio de los frontones— y el autor lo quiere otra vez:
    // «me gustaba más el que habías hecho antes en vez de carrusel… por cuadrículas con una marquesina debajo, estilo FIFA».
    // Con lo que vino después: El Circuito, el primero de los modos o el bloque grande si fue lo último que jugaste, y los
    // campeonatos con candado, que llevan al Circuito)
    const eu = isEU(), CLAVE = clave('pelota-carta');
    cssMenu(); cssPantalla(); cssMenuD();
    let a0 = 'circuito'; const t0 = pestanaMenu; try { a0 = localStorage.getItem(CLAVE) || a0; } catch (e) { /* sin guardado */ }
    const esCamp = (it) => /^(torneo|t:)/.test(it.a), camps = items.filter(esCamp);
    const sigue = items.find(it => it.a === a0 && !it.lock && (esCamp(it) || it.a === 'circuito')) || items.find(it => it.a === 'circuito') || camps.find(it => !it.lock) || camps[0];
    // (PAREJAS, CON SU BLOQUE EN «JUGAR» —29 dic 2026; el autor: «el campeonato de parejas debe estar accesible y se tiene que poder jugar en todo momento»—: al lado del
    // partido libre, en la primera pantalla. El bloque es su mismo campeonato, el de la pestaña Campeonatos)
    const par = items.find(it => it.a === 'torneoParejas'), modos = items.filter(it => !esCamp(it) && it !== sigue);
    if (par && par !== sigue) modos.push({ ...par, tag: eu ? 'Txapelketa' : 'Campeonato' });
    // (cada modo, con su color: el del campeonato rosa, el frontón verde, tú azul, el nivel lila y la experiencia dorada)
    const COLOR = { circuito: '#ff8a3d', torneoParejas: '#ff9f6b', libre: verdeDe('#b18cff'), rey: '#ffd36a', frontones: '#3fd39a', miFronton: '#4fd0c4', retos: '#ffc94d', entrenar: '#5ad1ff', camara: verdeDe('#b18cff'), pelotaris: '#5c8dff', camps: verdeDe('#ff4fc8') };
    const fondo = (k, ar, grande) => { const u = (grande && FONDOS_M[k]) || FONDOS[k]; if (!u) return ''; const e = encuadre(k, ar); return `--foto:url('${u}')${e ? `;--fsz:${e.size};--fpos:${e.pos}` : ''}`; };
    const txa2 = (n) => n ? `<span class="pm-tx" role="img" aria-label="${n} ${n === 1 ? 'txapela' : 'txapelas'}">${iconSVG('txapela', 16, 'cp-txi')}<b>${n}</b></span>` : '';
    const dest = `<button type="button" class="pm-t pm-dest sel" data-a="${sigue.a}" data-f="${sigue.fondo || ''}" data-g="1"${nit(sigue.fondo, FONDOS_M[sigue.fondo] ? 1280 : 896)} style="--ir:${eu ? 148 : 130}px;${fondo(sigue.fondo, 0.74, true)}">
        <span class="pm-kick"><span>${/Nueva/.test(sigue.fase) ? 'Nueva edición' : +profile().pelotari?.partidos > 0 ? 'Continuar' : 'Empieza aquí'}</span></span>${txa2(sigue.tx)}
        <span class="pm-pie"><small>${sigue.tag}</small><b>${sigue.name}</b><span class="pm-fase">${sigue.fase}${sigue.contra ? `<em> · ${sigue.contra}</em>` : ''}</span>${sigue.ronda || ''}</span>
        <span class="pm-ir">${eu ? 'Jolastu' : 'Jugar'}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span></button>`;
    // (LOS BLOQUES, TODOS IGUALES Y CUADRADOS EN SU REJILLA. El autor, 9 dic 2026: «no me gusta nada la pantalla de jugar…
    // porque se quedan libres como cuadrículas» y, después, «intenta que cuadren los módulos o que un módulo pase a la
    // siguiente página… Se monta el texto, que es algo que odio». Con siete bloques en tres columnas quedaban dos huecos.
    // Ahora seis, del mismo tamaño, en tres columnas y dos filas (de pie, en dos columnas, y se baja con el dedo): el bloque
    // de «Campeonatos», que repetía la pestaña de arriba, solo entra cuando hace falta para llenar la rejilla; con ocho,
    // cuatro columnas. Y el texto, en una línea, debajo del pelotari: nunca encima de él)
    const figYo = () => esc(figuraDeId(tuAspectoId()) || pelotariSrc(nombreTuyo(), 'azul'));
    const tile = (it, i, sitio = '') => `<button type="button" class="pm-t pm-m" data-a="${it.a}" data-f="${it.fondo || ''}"${nit(it.fondo)} style="--c:${COLOR[it.a] || verdeDe('#ff4fc8')};--d:${0.04 * (i + 1)}s;${sitio}${fondo(it.fondo, 1.1)}"><span class="pm-pie"><small>${it.tag}</small><b>${it.name}</b></span></button>`;
    const tCamps = { a: 'tab:camps', tag: `${camps.length} ${eu ? 'txapelketa' : 'en juego'}`, name: eu ? 'Txapelketak' : 'Campeonatos', fondo: camps.find(c => c !== sigue)?.fondo || 'parejas' };
    // (MÁS JUEGOS, EN OTRA PANTALLA. El autor, 20 dic 2026, noche: «en jugar, las cards quedan demasiado pequeñas por añadir el rey
    // de la pista… que se despliegue otra pantalla para ver el resto de juegos». Con el rey de la pista eran ocho modos en cuatro
    // columnas y los bloques se quedaban pequeños. Ahora el mosaico nunca pasa de seis, en tres columnas: los cinco que más se juegan
    // y «Más juegos», que abre en su sitio otra pantalla con los demás —también Campeonatos—, en grande y en una fila. Con seis o
    // menos, como antes: todos, y si son cinco, Campeonatos para llenar la rejilla)
    const PRIO = ['circuito', 'torneoParejas', 'libre', 'miFronton', 'amigo', 'dos', 'rey', 'retos', 'entrenar', 'pelotaris', 'frontones', 'camara'], pr = (it) => { const i = PRIO.indexOf(it.a); return i < 0 ? 99 : i; };
    modos.sort((x, y) => pr(x) - pr(y));
    // (UN CARRUSEL DE PÁGINAS, NO UN BLOQUE CON LOS DEMÁS DENTRO —21 dic 2026, tarde; el autor: «La opción esa del bloque de más juegos no
    // me gusta nada, es un horror visual», «que sea un carrusel más que en un bloque los tres» y «no quiero que estén los 3 juegos dentro
    // de un propio bloque. Si es una página más, pero no en el propio bloque»—. La primera página, los seis modos que más se juegan, en
    // tres columnas y dos filas; la segunda, al lado, los demás —y Campeonatos—, en una fila y de alto entero para que no queden huecos.
    // Se pasa con el dedo o con la flecha del borde; con el mando o las flechas del teclado, al llegar a uno de la otra página)
    // (UN SOLO TAMAÑO DE BLOQUE —22 dic 2026; el autor, en el ordenador: «pelota en casa y campeonatos no tienen por qué tener el tamaño grande… no
    // puede ser que tengamos un carrusel en el que pasemos de 6, un tamaño de cards, a 2 con otro tamaño de cards diferentes»—. La segunda página eran
    // dos bloques de alto entero, el doble que los demás. Ahora todos van en la misma rejilla de dos filas, que se desliza de lado columna a columna:
    // se ven tres columnas y la que falta entra al pasar, con sus bloques del mismo tamaño que el resto. Campeonatos, que repite la pestaña de arriba,
    // solo entra cuando hace falta para que la última columna no se quede con un hueco)
    const COLS = 3, bloques = modos.length % 2 ? [...modos, tCamps] : [...modos];
    // (los seis primeros, en su orden de izquierda a derecha y de arriba abajo; los demás, por columnas)
    const sitio = (i) => i < COLS * 2 ? `--gc:${i % COLS + 1};--gr:${(i / COLS | 0) + 1};` : `--gc:${COLS + 1 + ((i - COLS * 2) >> 1)};--gr:${(i - COLS * 2) % 2 + 1};`;
    const FLECHA = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const pags = `<div class="pm-pag"><div class="pm-pista" style="--cols:${COLS}">${bloques.map((it, i) => tile(it, i, sitio(i))).join('')}</div>
        <button type="button" class="pm-flecha pm-ant" data-pag="-1" aria-label="${eu ? 'Aurrekoak' : 'Anteriores'}" hidden>${FLECHA('M15 5l-7 7 7 7')}</button><button type="button" class="pm-flecha pm-sig" data-pag="1" aria-label="${eu ? 'Joko gehiago' : 'Más juegos'}" hidden>${FLECHA('M9 5l7 7-7 7')}</button></div>`;
    const camp = (it, i) => `<button type="button" class="pm-t pm-c" data-a="${it.a}" data-f="${it.fondo || ''}"${nit(it.fondo)} style="--d:${0.04 * i}s;${fondo(it.fondo, AR_PORT)}"><span class="pm-top"><small>${it.tag}</small>${txa2(it.tx)}</span><span class="pm-pie"><b>${it.name}</b><span class="pm-fase">${it.fase}</span>${it.contra ? `<span class="pm-contra">${it.contra}</span>` : ''}${it.ronda}</span></button>`;
    // (última hora: solo cosas de verdad, sacadas de tus campeonatos, de tu pelotari, de tus retos y de tu colección)
    let quien = nombreTuyo();   // (tu ficha es la tuya, aunque el Manomanista lo juegues con otro; y tu nombre cambia si, sin haberlo puesto, le cambias la cara a tu pelotari: alDia)
    const tu = tuPelotari(), mediaDe = () => pelotariRating(tusCualidades(), `${quien || ''} ${here || ''}`, 0).ovr, media = mediaDe();
    const noticias = [`${eu ? 'Zirkuitua' : 'El Circuito'}: ${(eu ? EC.escalon.eu : EC.escalon.es) || ''} · ${ord(EC.pos)} ${eu ? 'sailkapenean' : 'del escalafón'}`, ...camps.map(it => it.lock ? '' : /Nueva/.test(it.fase) ? `${it.name}: ${it.contra}` : /Fuera/.test(it.fase) ? '' : eu ? `${tr(it.name)}: ${tr(it.fase).toLowerCase()}, ${it.contra}` : `${it.name}: ${it.fase.toLowerCase()} ${it.contra}`),
      tx ? (eu ? `${tx} txapela ${tx === 1 ? 'duzu' : 'dituzu'}` : `Llevas ${tx} ${tx === 1 ? 'txapela' : 'txapelas'}`) : '', tu.partidos ? eu ? `Zure pilotaria: ${tu.partidos} partidatik ${tu.ganados} irabazita` : `Tu pelotari: ${tu.ganados} ${tu.ganados === 1 ? 'victoria' : 'victorias'} en ${tu.partidos} ${tu.partidos === 1 ? 'partido' : 'partidos'}` : eu ? 'Zure pilotaria kantxan zain duzu: jokatu lehen partida' : 'Tu pelotari te espera en la cancha: juega tu primer partido',
      ...misionesHoy().filter(m => !m.hecha).map(m => (eu ? `Gaurko misioa: ${m.eu.toLowerCase()} (+${m.premio})` : `Misión de hoy: ${m.es.toLowerCase()} (+${m.premio})`)), eu ? `Erronketan ${retosTotal()}/9 izar` : `${retosTotal()} de 9 estrellas en los retos`, entrenosHoy() ? eu ? `Entrenamendua: ${entrenosHoy()} geratzen ${entrenosHoy() === 1 ? 'zaizu' : 'zaizkizu'} gaur` : `Entrenamiento: te ${entrenosHoy() === 1 ? 'queda' : 'quedan'} ${entrenosHoy()} hoy` : '', eu ? `${C.have}/${C.total} pilotari aurkituta` : `${C.have} de ${C.total} pelotaris descubiertos`, !profile().sobreRegalo ? (eu ? 'Kondairak: opari-gutunazal bat duzu' : 'Leyendas: tienes un sobre de regalo') : sorteoListo() ? (eu ? 'Kondairak: eguneko zozketa zain duzu' : 'Leyendas: el sorteo del día te espera') : '', leyendasTuyas().length ? (eu ? `${leyendasTuyas().length}/${LEYENDAS.length} kondaira` : `${leyendasTuyas().length} de ${LEYENDAS.length} leyendas`) : '', eu ? `Benetako ${DESTACADOS.length} frontoi jokatzeko` : `${DESTACADOS.length} frontones de verdad para jugar`].filter(Boolean).map(t => t.replace(/&nbsp;/g, ' '));
    const tira = noticias.map(n => `<span>${n}</span>`).join('<i aria-hidden="true">·</i>');
    const pest = (k, t) => `<button type="button" class="pm-tab" data-tab="${k}">${t}</button>`;
    const r = lgPanel(`<div class="pm-top-bar"><button type="button" class="pt-atras" data-a="exit" aria-label="${eu ? 'Irten' : 'Salir'}" title="${eu ? 'Irten' : 'Salir'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <nav class="pm-tabs${eu ? ' eu' : ''}" aria-label="${eu ? 'Atalak' : 'Secciones'}">${pest('jugar', eu ? 'Jolastu' : 'Jugar')}${pest('camps', eu ? 'Txapelketak' : 'Campeonatos')}${pest('frontones', eu ? 'Frontoiak' : 'Frontones')}${pest('retos', eu ? 'Erronkak' : 'Retos')}<button type="button" class="pm-tab pm-ley${sorteoListo() || !profile().sobreRegalo ? ' aviso' : ''}" data-tab="leyendas">${eu ? 'Kondairak' : 'Leyendas'}</button></nav>
        <span class="pm-der">${sedeHtml(o, here)}${HP_MANDO ? `<button type="button" class="pm-aj pm-mnd" data-a="mando" aria-label="${eu ? 'Mugikorra aginte' : 'Móvil como mando'}" title="${eu ? 'Mugikorra aginte' : 'Móvil como mando'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="3.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/></svg><i aria-hidden="true"></i></button>` : ''}${HP_APP ? `<button type="button" class="pm-aj" data-a="ajustes" aria-label="${eu ? 'Ezarpenak' : 'Ajustes'}" title="${eu ? 'Ezarpenak' : 'Ajustes'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>` : ''}${PERSONALIZA() ? `<button type="button" class="pm-yo pm-mio" data-a="mio" data-movil="${eu ? 'Zure pilotaria' : 'Tu pelotari'}" aria-label="${eu ? 'Zure pilotaria: pertsonalizatu eta nola zoazen' : 'Tu pelotari: personalizar y cómo vas'}" data-notr><i class="pm-cara" style="background-image:url('${figYo()}')"></i><span class="pm-quien"><span><b>${esc(quien)}</b><small class="pm-nv">${eu ? 'Maila' : 'Nivel'} ${tu.n}</small></span><small>${eu ? 'Pertsonalizatu' : 'Personalizar'}</small></span>`
          : `<button type="button" class="pm-yo" data-a="perfil" aria-label="${eu ? 'Zure profila' : 'Tu perfil'}" data-notr>`}<span class="pm-media"><b>${media}</b><small>${eu ? 'Batez.' : 'Media'}</small></span>${PERSONALIZA() ? '' : `<span class="pm-niv"><span><b>${esc(quien)}</b><small>${eu ? 'Maila' : 'Nivel'} ${tu.n}</small></span><i><em style="width:${Math.round(100 * tu.en / Math.max(1, tu.falta))}%"></em></i></span>`}${tx ? `<span class="pm-txt">${iconSVG('txapela', 16, 'cp-txi')}<b>${tx}</b></span>` : ''}</button></span></div>
      <div class="pm-medio"><div class="pm-pane pm-jugar" data-pane="jugar">${dest}${pags}</div>
        <div class="pm-pane pm-camps" data-pane="camps" hidden><div class="pm-fila">${camps.map(camp).join('')}${(() => { recuperaPortadas(torneosGuardados(), datosPortada); const u = ultimaPortada(); return u && `<button type="button" class="pm-t pm-c pm-diario" data-a="portadas" style="--d:${0.04 * camps.length}s">${u}<span class="pm-pie"><b>${eu ? 'Zure azalak' : 'Tus portadas'}</b><span class="pm-fase">${eu ? 'Irabazitako txapelak' : 'Las txapelas que has ganado'}</span></span></button>`; })()}</div></div></div>
      <div class="pm-hora"><b>${eu ? 'Azken ordua' : 'Última hora'}</b><span class="pm-cinta"><span class="pm-rueda" style="animation-duration:${Math.max(20, Math.round(noticias.join('').length * 0.2))}s">${tira}<i aria-hidden="true">·</i><span aria-hidden="true" class="pm-copia">${tira}<i>·</i></span></span></span></div>`);
    r.firstElementChild.classList.add('pt-pant', 'pm-pant');
    // (EL PELOTARI, ENTERO Y CENTRADO EN CADA BLOQUE. El autor, 9 dic 2026: «las imágenes no están bien centradas para que se
    // vea el pelotari… Y tiene que ser responsive en todos los dispositivos móviles». El encuadre se calculaba para una
    // proporción fija y en el móvil los bloques salían más anchos y bajos: la foto crecía con el ancho y la cabeza se salía
    // por arriba. Ahora, con la medida de verdad de cada bloque, cada vez que cambia —al girar el móvil, al cambiar la
    // ventana—: la figura de la cabeza a los pies, en el centro, con los pies por encima del nombre)
    const enc = (k, ar, pie) => { const e = encuadre(k, ar, pie); if (!e) return null; return parseFloat(e.size) < 100 ? { size: 'cover', pos: e.pos.replace(/^[\d.]+%/, '50%') } : e; };
    // (los pies, justo por encima de donde empieza el texto de ese bloque en esa pantalla: el texto no tapa las piernas)
    // (TODOS IGUALES. El autor, 17 dic 2026: «Vigila las escalas. Que sean todos iguales. Y centrados en todos los dispositivos».
    // Cada bloque ponía los pies justo encima de su propio texto, y en el móvil un título de dos líneas —«Gran Txapela de
    // Navarra»— dejaba a ese pelotari más pequeño o con las piernas tapadas, y a las portadas con poco suelo bajo los pies la foto
    // se les acababa y su pelotari se quedaba más abajo. Ahora, en cada fila —el mosaico de Jugar, la fila de Campeonatos—, todos con
    // los pies a la misma altura: encima del texto que empieza más arriba y nunca tan arriba que a alguna foto le falte suelo o
    // ancho (pieMinimo). Mismo tamaño, misma altura y en el centro, en cualquier pantalla)
    const titulo = (t) => { const b = t.querySelector('.pm-pie b'); if (!b) return; b.style.fontSize = ''; const w = b.clientWidth, sw = b.scrollWidth;
      if (sw > w + 1) b.style.fontSize = `${Math.max(13, parseFloat(getComputedStyle(b).fontSize) * w / sw).toFixed(1)}px`; };
    const encuadra = () => { const filas = new Map();
      for (const t of r.querySelectorAll('.pm-t[data-f]')) { const w = t.clientWidth, h = t.clientHeight; if (!w || !h) continue;
        if (t.classList.contains('pm-c')) titulo(t);
        const pt = t.querySelector('.pm-pie')?.offsetTop, f = filas.get(t.parentElement) || [];
        f.push({ t, ar: h / w, pie: pt > 0 ? (pt - 6) / h : PIE_PORTADA }); filas.set(t.parentElement, f); }
      for (const f of filas.values()) {
        const pie = Math.min(0.8, Math.max(0.3, Math.min(...f.map(c => c.pie)), ...f.map(c => pieMinimo(c.t.dataset.f, c.ar))));
        for (const c of f) { const e = enc(c.t.dataset.f, c.ar, pie); if (e) { c.t.style.setProperty('--fsz', e.size); c.t.style.setProperty('--fpos', e.pos); } } }
      // (y, ya con su medida, la imagen que le hace falta a cada bloque para verse nítida en esta pantalla; y las flechas de Jugar)
      afinaFotos(r); flechas(); };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => encuadra()) : null;
    if (ro) { for (const t of r.querySelectorAll('.pm-t[data-f]')) { ro.observe(t); const p = t.querySelector('.pm-pie'); if (p) ro.observe(p); } } else requestAnimationFrame(encuadra);
    document.fonts?.ready?.then(() => requestAnimationFrame(encuadra));   // (con la letra ya cargada, el texto mide lo suyo)
    // (las páginas de Jugar: la flecha de cada borde, solo si hay página a ese lado)
    const pista = r.querySelector('.pm-pista'), fl = [...r.querySelectorAll('.pm-flecha')];
    // (la flecha de cada borde, solo si queda algo por ese lado; al pulsarla, una pantalla de columnas más allá, y el foco al primero que entra)
    const flechas = () => { if (!pista) return; const x = pista.scrollLeft, m = Math.max(0, pista.scrollWidth - pista.clientWidth); fl.forEach(b => { b.hidden = +b.dataset.pag < 0 ? x <= 4 : x >= m - 4; }); };
    const aLado = (d) => { if (!pista) return; const w = pista.clientWidth, x0 = pista.scrollLeft, x = Math.max(0, Math.min(pista.scrollWidth - w, x0 + d * w)), ts = [...pista.children];
      const dentro = (b, k) => b.offsetLeft >= k - 2 && b.offsetLeft + b.offsetWidth <= k + w + 2, t = ts.find(b => dentro(b, x) && !dentro(b, x0)) || ts.find(b => dentro(b, x));
      pista.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (t) { t.focus({ preventScroll: true }); marca(t); } };
    pista?.addEventListener('scroll', () => requestAnimationFrame(flechas), { passive: true });
    let pausa = false;
    const panes = [...r.querySelectorAll('.pm-pane')], tabs = [...r.querySelectorAll('.pm-tab')];
    const verTab = (k) => { panes.forEach(p => { p.hidden = p.dataset.pane !== k; }); tabs.forEach(t => { const on = t.dataset.tab === k; t.classList.toggle('on', on); t.setAttribute('aria-pressed', String(on)); }); pestanaMenu = k; };
    verTab(t0);
    // (lo marcado: con el ratón encima, con el foco o con las flechas, la luz del borde se pasa a ese)
    const marca = (b) => { if (!b) return; r.querySelectorAll('.pm-t.sel').forEach(x => x !== b && x.classList.remove('sel')); b.classList.add('sel'); };
    alPasar(r, (e) => marca(e.target.closest?.('.pm-t')));
    r.addEventListener('focusin', (e) => marca(e.target.closest?.('.pm-t')));
    // (tu pelotari ha cambiado —desde aquí, desde tu perfil o desde los Ajustes—: arriba, tu cara, tu nombre y tu media)
    const alDia = () => { quien = nombreTuyo(); const im = r.querySelector('.pm-cara'), n = r.querySelector('.pm-quien b'), m = r.querySelector('.pm-media b'); if (im) im.style.backgroundImage = `url('${figYo()}')`; if (n && quien) n.textContent = quien; if (m) m.textContent = mediaDe(); };
    if (PERSONALIZA()) document.addEventListener('hp-perfil', alDia);
    const fin = (a) => { removeEventListener('keydown', tecla, true); document.removeEventListener('hp-perfil', alDia); ro?.disconnect(); lgFuera(r); res(a); };
    const tecla = (e) => {
      if (pausa || ventanaEncima() !== r) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fin('exit'); return; }
      if (!/^Arrow/.test(e.key)) return;
      const vis = [...r.querySelectorAll('.pm-pane:not([hidden]) .pm-t')]; if (!vis.length) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const i = vis.indexOf(r.querySelector('.pm-pane:not([hidden]) .pm-t.sel')), n = vis[(Math.max(0, i) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + vis.length) % vis.length];
      n.focus({ preventScroll: true }); marca(n); n.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    addEventListener('keydown', tecla, true);
    // (la colección se abre encima y, al cerrarla, el menú sigue ahí)
    r.addEventListener('click', async (e) => {
      const s = o && await sedeClick(e, r, o, here); if (s?.otro) { fin('otro:' + s.otro); return; } if (s) return;
      const t = e.target.closest('[data-tab]');
      if (t) { const k = t.dataset.tab;
        // (las leyendas se abren encima y, al cerrarlas, el menú sigue ahí)
        if (k === 'leyendas') { pausa = true; await leyendasPanel(); pausa = false; t.classList.toggle('aviso', sorteoListo() || !profile().sobreRegalo); return; }
        if (k === 'jugar' || k === 'camps') verTab(k); else fin(k); return; }
      const pg = e.target.closest('[data-pag]'); if (pg) { aLado(+pg.dataset.pag); return; }
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'tab:camps') { verTab('camps'); return; }
      // (Herri Pilota: sus Ajustes, encima del menú, que sigue ahí al cerrarlos; web/pilotaAjustes.js)
      if (b.dataset.a === 'mando') { import('../mando/mando.js').then(m => m.abrirMando()); return; }   // (el código QR del móvil de mando)
      if (b.dataset.a === 'ajustes') { pausa = true; try { await (await import('../web/pilotaAjustes.js')).abrirAjustesPilota(); } catch (er) { console.warn('[ajustes]', er); } pausa = false; return; }
      // (un campeonato con candado: al Circuito, a clasificarse)
      if (items.find(x => x.a === b.dataset.a)?.lock) { fin('circuito'); return; }
      // (tus portadas de «El Frontis», encima del menú: portadas.js)
      // (tu perfil, también encima: perfil.js)
      // (tu pelotari: personalizarlo y cómo vas, las dos pantallas con las mismas pestañas; se pasa de una a otra hasta que se cierran. En Herriz Herri, solo cómo vas)
      if (b.dataset.a === 'mio' || b.dataset.a === 'perfil') { if (pausa) return; pausa = true; let que = b.dataset.a === 'mio' ? 'tu' : null; const mio = que === 'tu';
        const N = () => { const p = tuPelotari(); return `${eu ? 'Batez.' : 'Media'} ${mediaDe()} · ${eu ? 'Maila' : 'Nivel'} ${p.n}`; };
        try { do que = que === 'tu' ? await personaliza({ der: pestanasTuyo('tu'), puntos: () => { quien = nombreTuyo(); return N(); } }) : await perfilPanel({ nombre: quien, pueblo: here || '', txapelas: tx, pos: EC.pos, mio, ...(que === null ? {} : { pestana: +que }) }); while (que && que !== 'jugar'); } catch (er) { console.warn('[perfil]', er); }
        pausa = false; if (que === 'jugar') fin('libre'); return; }
      if (b.dataset.a === 'portadas') { pausa = true; try { await portadasPanel(); } catch (er) { console.warn('[portadas]', er); } pausa = false; return; }
      if (b.dataset.a === 'pelotaris') { pausa = true; await pelotarisPanel(T.comarca); pausa = false; return; }
      if (b.dataset.a !== 'exit') { try { localStorage.setItem(CLAVE, b.dataset.a); } catch (er) { /* sin guardado */ } }
      fin(b.dataset.a);
    });
  });
}
let pmCss = false;
// (en Herri Pilota, el juego de pelota aparte —web/pilota.js—, el menú lleva el botón de sus Ajustes: en Herrizherri están en su menú)
// (personalizar tu pelotari, web/pilotaPelotari.js: en Herri Pilota, donde tu pelotari es uno de los nuevos. En Herriz Herri, su aspecto se elige en sus Ajustes)
const PERSONALIZA = () => HP_APP && hayNuevos();
const personaliza = async (o) => { try { return await (await import('../web/pilotaPelotari.js')).abrirTuPelotari(o); } catch (e) { console.warn('[tu pelotari]', e); return ''; } };
const HP_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
// (y, en el ordenador, el del móvil como mando, a un toque desde el menú; con el móvil ya conectado lleva su punto verde)
const HP_MANDO = HP_APP && typeof matchMedia === 'function' && !matchMedia('(pointer: coarse)').matches && !(typeof __AF__ !== 'undefined' && __AF__);
function cssMenuD() {
  if (pmCss || typeof document === 'undefined') return; pmCss = true;
  const st = document.createElement('style'); st.textContent = `
@property --pm-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes pm-gira{to{--pm-a:360deg}}
@keyframes pm-entra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes pm-cinta{to{transform:translateX(-50%)}}
.lg-card.pm-pant{gap:clamp(8px,2.2vh,16px);padding:clamp(6px,1.6vh,14px) clamp(12px,2.4vw,28px) clamp(8px,2vh,16px);max-width:1400px;margin:0 auto}
.pm-top-bar{display:flex;align-items:center;gap:clamp(6px,1.2vw,14px);min-height:44px;flex:none}
.pm-top-bar .pt-atras{flex:none}
.pm-tabs{display:flex;align-items:center;isolation:isolate;min-width:0;flex:0 1 auto;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}
.pm-tabs::-webkit-scrollbar{display:none}
.pm-tab{position:relative;height:44px;padding:0 clamp(8px,1.4vw,16px);border:0;background:none;color:#b9a9e6;font:800 clamp(14px,3.8vh,17px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;cursor:pointer;transition:color .15s}
.pm-tab:hover{color:#efe8ff}.pm-tab.on{color:#fff}
/* (las leyendas, en oro, con su punto si hay algo esperando: el sobre de regalo o el sorteo del día) */
.pm-tab.pm-ley{color:#ffd166}.pm-tab.pm-ley:hover{color:#ffe7a6}
.pm-tab.pm-ley.aviso::after{content:"";position:absolute;top:9px;right:clamp(2px,.6vw,8px);width:8px;height:8px;border-radius:50%;background:#ff4fc8;box-shadow:0 0 8px #ff4fc8}
.pm-tab.on::before{content:"";position:absolute;inset:7px 0;z-index:-1;transform:skewX(-14deg);background:linear-gradient(90deg,rgba(255,79,200,.3),rgba(138,60,255,.24));border-bottom:3px solid #ff4fc8}
.pm-der{margin-left:auto;flex:none;display:flex;align-items:center;gap:8px;min-width:0}
/* (en una pantalla estrecha las pestañas no pisan el frontón ni tu ficha: más prietas, el frontón sin su rótulo y, si aun así
   no caben, se deslizan con el dedo. Con la pestaña de las leyendas, a 667 px, «Leyendas» montaba sobre «Frontón Lesaka») */
/* (y en vertical la barra de arriba no encoge: con dos filas, la tarjeta de «Continuar» tapaba las pestañas —auditoría, 10 dic 2026,
   a 390×844—; hasta 440 px de ancho, el frontón sin rótulo, para que quepa junto a la flecha de volver) */
@media (orientation:portrait) and (max-width:440px){.pm-der .tq-sede>span{display:none}.pm-der .tq-sede{padding:6px 10px}}
@media (max-width:760px) and (orientation:landscape){.pm-tab{padding:0 7px;font-size:clamp(13px,3.6vh,15px)}.pm-der .tq-sede>span{display:none}.pm-der .tq-sede{padding:6px 10px}.pm-niv{min-width:74px}}
.pm-der .tq-sede{min-height:40px;padding:6px 12px}
/* (en el móvil tumbado, sin el rótulo «Frontón»: la última pestaña, Leyendas, salía cortada) */
@media (max-width:1000px) and (orientation:landscape){.pm-der .tq-sede>span{display:none}.pm-tabs>.pm-tab{padding-inline:8px}}
.pm-aj{flex:none;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s}.pm-aj:hover{background:rgba(255,255,255,.18)}.pm-aj:focus-visible{outline:3px solid #fff;outline-offset:2px}@media (pointer:coarse){.pm-mnd{display:none!important}}.pm-mnd{position:relative;border-color:rgba(255,79,200,.6)}.pm-mnd i{position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:50%;background:#3ce08a;box-shadow:0 0 6px #3ce08a;display:none}.con-mando .pm-mnd i{display:block}
.pm-yo{padding:0;color:#fff;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:border-color .15s}.pm-yo:hover{border-color:#9dbbff}.pm-yo:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pm-yo{display:flex;align-items:stretch;height:44px;border:1px solid rgba(92,141,255,.55);border-radius:8px;overflow:hidden;background:rgba(12,6,30,.6)}
/* (TU PELOTARI, ARRIBA A LA DERECHA Y EN UN SOLO BLOQUE —28 dic 2026; el autor: «La elección de pelotari debería ser más viable creo yo», «debe estar donde está la sección de perfil del jugador.
   Arriba a la derecha» y «Unifica en un bloque la puntuación y la personalización del pelotari, al final es lo mismo»—: tu cara, tu nombre, «Personalizar» y tu media; al tocarlo, sus cuatro pestañas) */
.pm-yo.pm-mio{flex:none;gap:8px;padding-left:4px;border:0;border-radius:22px 9px 9px 22px;background:linear-gradient(90deg,#4a35b8,#6a3fd8)}.pm-yo.pm-mio:hover{filter:brightness(1.12)}
.pm-cara{flex:none;align-self:center;width:37px;height:37px;border-radius:50%;background:#5c86f0 45% 4%/230% auto no-repeat}
.pm-quien{display:flex;flex-direction:column;justify-content:center;gap:5px;white-space:nowrap}.pm-quien>span{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.pm-quien b{font:800 15px/1.4 var(--f-cond,'MZ Cond'),sans-serif;margin-block:-.2em;text-transform:uppercase;max-width:9ch;overflow:hidden;text-overflow:ellipsis}.pm-quien small{font:700 13px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#e6dcff}.pm-quien .pm-nv{font-size:12px;color:#ffc94d}
/* (en el móvil, más prieto y sin el nivel ni las txapelas, que están dentro: tumbado, con el hueco de la cámara, «Leyendas» tiene que verse entera; y de pie, todo en la línea del botón de volver) */
@media (max-width:1000px){.pm-yo.pm-mio{gap:6px;padding-left:3px}.pm-mio :is(.pm-nv,.pm-txt){display:none}.pm-quien small{font-size:12px;letter-spacing:.02em}}
@media (max-width:1000px) and (orientation:landscape){.pm-top-bar{gap:8px}.pm-top-bar .pm-der{gap:6px}.pm-top-bar .tq-sede{padding-inline:9px}.pm-tabs>.pm-tab{padding-inline:5px}}
@media (max-width:440px) and (orientation:portrait){.pm-top-bar{column-gap:4px}.pm-top-bar .pm-der{gap:4px}.pm-der .tq-sede{padding:6px 7px;gap:3px}.pm-yo.pm-mio{gap:5px}.pm-cara{width:33px;height:33px}}
@media (max-width:380px) and (orientation:portrait){.pm-top-bar .pm-der{gap:3px}.pm-der .tq-sede{padding-inline:4px}.pm-yo.pm-mio{gap:3px}.pm-cara{width:26px;height:26px}.pm-quien small{letter-spacing:0}.pm-yo.pm-mio .pm-media{width:38px}}
.pm-media{width:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:#6f9bff;color:#050b1f}
.pm-media b{font:800 20px/1 var(--f-cond,'MZ Cond'),sans-serif}.pm-media small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase}
.pm-niv{display:flex;flex-direction:column;justify-content:center;gap:5px;padding:0 10px;min-width:86px}
.pm-niv>span{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.pm-niv b{font:800 15px/1 var(--f-cond,'MZ Cond'),sans-serif;text-transform:uppercase;max-width:9ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pm-niv small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ffc94d;white-space:nowrap}
.pm-niv i{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}.pm-niv em{display:block;height:100%;background:#ffc94d}
.pm-txt{display:flex;align-items:center;gap:4px;padding:0 10px 0 6px;border-left:1px solid rgba(255,255,255,.12);color:#ffd166}.pm-txt b{font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif}
.pm-medio{flex:1 1 auto;min-height:0;display:flex}
.pm-pane{flex:1 1 auto;min-width:0;min-height:0}.pm-pane[hidden]{display:none!important}
.pm-jugar{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1.6fr);gap:8px}
/* (JUGAR, DE LADO —21 dic 2026, tarde; el autor: «no quiero que estén los 3 juegos dentro de un propio bloque. Si es una página más»; y el 22:
   «no puede ser que… pasemos de 6, un tamaño de cards, a 2 con otro tamaño»—: una sola rejilla de dos filas que se pasa de lado, columna a
   columna, con el dedo, con dos dedos en el trackpad o con las flechas de los bordes; todos los bloques, iguales) */
.pm-pag{position:relative;min-width:0;min-height:0;display:flex}
.pm-pista{position:relative;flex:1 1 auto;min-width:0;display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,minmax(0,1fr));grid-auto-columns:calc((100% - (var(--cols,3) - 1) * 8px) / var(--cols,3));gap:8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;border-radius:10px}
.pm-pista::-webkit-scrollbar{display:none}
.pm-pista>.pm-t{grid-column:var(--gc,auto);grid-row:var(--gr,auto);scroll-snap-align:start}
.pm-flecha{position:absolute;top:50%;z-index:2;display:grid;place-items:center;width:44px;height:44px;margin-top:-22px;padding:0;border:2px solid rgba(255,255,255,.75);border-radius:50%;background:rgba(15,6,35,.72);color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(8,2,24,.5);transition:transform .15s,background .15s}
.pm-flecha:hover,.pm-flecha:focus-visible{background:#ff4fc8;border-color:#fff;transform:scale(1.08);outline:none}
.pm-sig{right:-6px}.pm-ant{left:-6px}.pm-flecha[hidden]{display:none}
@media (max-height:500px){.pm-flecha:not(:hover,:focus-visible){background:radial-gradient(circle,rgba(15,6,35,.82) 14px,transparent 15px);box-shadow:none}}
.pm-volver{flex:none;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}.pm-volver:hover{background:rgba(255,255,255,.18)}
.pm-mos.pm-mos1{flex:1 1 auto;grid-template-rows:minmax(0,1fr)}
/* (el mosaico: bloques iguales, --cols columnas y dos filas; ver «LOS BLOQUES, TODOS IGUALES») */
.pm-mos{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;min-height:0}
.pm-t{position:relative;display:block;min-width:0;min-height:0;padding:0;border:0;border-radius:10px;overflow:hidden;background:#1a0b38 var(--foto,none) var(--fpos,50% 40%)/var(--fsz,cover) no-repeat;color:#fff;text-align:left;cursor:pointer;animation:pm-entra .4s cubic-bezier(.2,.8,.2,1) var(--d,0s) both;transition:transform .15s}
.pm-t::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(15,6,35,.55) 0,rgba(15,6,35,0) 20%,rgba(15,6,35,0) 36%,rgba(15,6,35,.94));pointer-events:none}
.pm-t:hover{transform:translateY(-2px)}
/* (EL FILO, SIN QUE SE TRANSPARENTE. El autor, 8 dic 2026: «Los bordes de cada bloque que se iluminan, campeonatos, frontones,
   no terminan de estar del todo bien. Es como si se transparentaran». Cada bloque llevaba un borde de 1 o 2 px y la foto de
   fondo pasaba por debajo de él: el borde blanco a medias salía teñido de la foto —dorado en el Manomanista, azul en el 4½—,
   y al elegirlo el borde se volvía transparente y el filo de colores iba por dentro, con una raya de foto asomando por fuera.
   Ahora sin borde: el filo de colores llega justo al canto del bloque, y el de color de cada modo se pinta encima de todo) */
/* (y el resplandor, corto: la fila se desliza de lado y lo cortaba en un rectángulo; ahora le deja sitio —su relleno— y no
   pasa de él) */
.pm-t.sel{box-shadow:0 0 14px rgba(255,79,200,.4)}
.pm-t.sel::before{content:"";position:absolute;inset:0;z-index:3;border-radius:inherit;padding:3px;background:conic-gradient(from var(--pm-a),#ff4fc8,#8a3cff 25%,#ff4fc8 50%,#ffc94d 62%,#ff4fc8 75%,#8a3cff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:pm-gira 3.2s linear infinite;pointer-events:none}
.pm-pie{position:absolute;left:12px;right:12px;bottom:10px;z-index:1;display:flex;flex-direction:column;gap:6px}
.pm-pie small,.pm-top small{font:700 12px/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:clamp(.03em,.55cqi,.14em);text-transform:uppercase;color:color-mix(in srgb,var(--c,#ff4fc8) 60%,#fff);text-shadow:0 1px 3px rgba(7,2,15,.8)}   /* (sobre la foto de la tarjeta: con su cerco oscuro, que se lea) */
.pm-t{container-type:inline-size}
.pm-pie b{font:400 clamp(14px,min(5.2vh,12.5cqi),26px)/1.14 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;text-wrap:balance}
.pm-m::after{box-shadow:inset 0 0 0 2px var(--c)}
/* (en los bloques del mosaico, cada línea en una sola línea: lo que no quepa, con sus puntos suspensivos, y nunca montado) */
.pm-m .pm-pie{gap:4px}.pm-m .pm-pie small,.pm-m .pm-pie b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-m .pm-pie b{font-size:clamp(13px,min(5vh,10.5cqi),24px);line-height:1.1}
.pm-dest .pm-pie{gap:6px;right:var(--ir,130px);bottom:14px}.pm-dest .pm-pie small{white-space:normal;text-wrap:balance}
/* (en el móvil tumbado, el bloque grande sin la segunda frase —«Gana puntos y sube…»—: menos texto y el pelotari más grande) */
@media (orientation:landscape) and (max-height:460px){.pm-dest .pm-fase em{display:none}}
.pm-dest .pm-pie b{font-size:clamp(24px,min(8.4vh,11cqi),44px)}
.pm-fase{font:600 14px/1.25 var(--f-body,system-ui),sans-serif;color:#e8e0ff}.pm-fase em{font-style:normal;color:#ff7ac8;font-weight:700}
.pm-contra{font:500 13px/1.2 var(--f-body,system-ui),sans-serif;color:#d9cdef}
.pm-t .cp-ronda{display:flex;gap:4px;margin-top:2px}.pm-t .cp-ronda i{flex:1;max-width:44px;height:4px;border-radius:2px;background:rgba(255,255,255,.22)}.pm-t .cp-ronda i.ok{background:#ff8fdc}.pm-t .cp-ronda i.on{background:#ff4fc8;box-shadow:0 0 8px rgba(255,79,200,.7)}
.pm-kick{position:absolute;left:12px;top:12px;z-index:2;height:26px;padding:0 12px;display:grid;place-items:center;transform:skewX(-14deg);background:#ff4fc8;color:#1a0526;font:800 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase}
.pm-kick>span{transform:skewX(14deg)}
.pm-tx{position:absolute;right:10px;top:10px;z-index:2;display:flex;align-items:center;gap:4px;padding:3px 8px 3px 5px;border-radius:999px;background:rgba(15,6,35,.75);color:#ffd166}.pm-tx b{font:800 14px/1 var(--f-cond,'MZ Cond'),sans-serif}
.pm-ir{position:absolute;right:14px;bottom:14px;z-index:2;height:44px;padding:0 16px;border-radius:8px;display:flex;align-items:center;gap:6px;background:linear-gradient(90deg,#ff2bd6,#8a3cff);font:800 20px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 6px 18px rgba(255,43,214,.35)}
.pm-ir svg{width:16px;height:16px}
.pm-camps{display:flex;min-height:0}
.pm-fila{flex:1;display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;padding:10px 12px 12px;margin:-8px -12px -8px;scroll-padding-inline:12px;scroll-snap-type:x proximity;scrollbar-width:none}
.pm-fila::-webkit-scrollbar{display:none}
.pm-c{flex:none;height:100%;aspect-ratio:${(1 / AR_PORT).toFixed(3)};scroll-snap-align:start;--c:#ff4fc8}
/* (nunca más ancha que la pantalla: en el móvil de pie, la fila de frontones es tan alta que la carta, a su proporción, salía de 421 px
   en 390 y se le cortaban los rótulos por los dos lados —auditoría, 10 dic 2026—; entonces, más baja y centrada en su fila) */
.pm-fila>.pm-c{height:min(100%,calc((100vw - 48px) * ${AR_PORT.toFixed(3)}));align-self:center}
.pm-diario{background:#f1ebde!important}.pm-dia{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:12px 12px 0;color:#1d1a17}.pm-dia>b{padding-bottom:8px;border-bottom:4px double #1d1a17;font:700 clamp(24px,7.4vh,44px)/1 'FR Romana',Georgia,serif;letter-spacing:-.02em;text-align:center}
.pm-dia>span{position:relative;flex:1;min-height:0;margin:0 -12px;overflow:hidden;background:#1f4638 center/cover}.pm-dia>span::before{content:'';position:absolute;inset:0;background:rgba(12,10,8,.35)}.pm-dia img{position:absolute;top:3%;left:50%;height:78%;transform:translateX(-50%)}.pm-dia .dos img{height:66%;top:9%}.pm-dia .dos img:first-child{left:32%;transform:translateX(-50%) scaleX(-1)}.pm-dia .dos img:last-child{left:68%}
.pm-c .pm-top{position:absolute;left:10px;right:10px;top:10px;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:6px}
.pm-c .pm-top .pm-tx{position:static}
.pm-c .pm-pie b{font-size:clamp(18px,8.6cqi,42px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* (EL NOMBRE DEL CAMPEONATO, A LA MEDIDA DE SU CARTA —22 dic 2026; el autor, en el ordenador: «Hay que hacer también más grandes el nombre de los
   campeonatos. Promesas del 4,5, se ve muy pequeñito»—: el nombre no pasaba de 24 px aunque la carta midiera 450 de ancho. Ahora crece con ella, y lo
   que lo acompaña —la ronda, el rival, el tipo—, un punto, sin alcanzarlo: en el móvil, lo de siempre) */
.pm-c .pm-fase{font-size:clamp(14px,3.9cqi,19px)}.pm-c .pm-contra{font-size:clamp(13px,3.5cqi,17px)}.pm-c .pm-top small{font-size:clamp(12px,3.3cqi,16px)}
/* (en Campeonatos, cada línea en una sola —el título, si no cabe, un punto más pequeño: titulo()—, para que el texto ocupe lo mismo
   en todas las cartas y los pelotaris salgan iguales; y en el móvil tumbado sin la barrita de la ronda, que ya dice «Cuartos de final») */
.pm-c .pm-fase,.pm-c .pm-contra{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (orientation:landscape) and (max-height:500px){.pm-c .cp-ronda{display:none}}
.pm-hora{display:flex;align-items:stretch;height:28px;flex:none;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05)}
.pm-hora>b{flex:none;padding:0 12px;display:grid;place-items:center;background:#ff4fc8;color:#1a0526;font:800 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase}
.pm-cinta{flex:1;min-width:0;overflow:hidden;display:flex;align-items:center;-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
.pm-rueda{display:flex;align-items:center;white-space:nowrap;animation:pm-cinta 30s linear infinite;font:600 14px/1 var(--f-body,system-ui),sans-serif;color:#e8e0ff}
.pm-rueda>i,.pm-copia>i{padding:0 14px;color:#ff8fdc;font-style:normal}
.pm-copia{display:flex;align-items:center}
@media (orientation:portrait){.pm-tabs.eu>.pm-tab{letter-spacing:0;padding-inline:3px}}   /* (en euskera los nombres son más largos: sin esto, «Kondairak» salía cortada) */
@media (orientation:portrait){.pm-top-bar{flex-wrap:wrap;row-gap:4px}.pm-top-bar .pm-tabs{order:3;flex:1 1 100%;justify-content:space-between}.pm-tab{padding:0 clamp(3px,1.2vw,8px);font-size:clamp(13px,3.8vw,16px)}.pm-der{order:2;margin-left:auto;flex:0 1 auto;justify-content:flex-end}.pm-jugar{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(clamp(250px,40vh,440px),1fr) auto;overflow-y:auto}.pm-mos{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;grid-auto-rows:clamp(170px,56vw,280px)}.pm-pag{display:block}.pm-pista{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;grid-auto-columns:auto;grid-auto-rows:clamp(170px,56vw,280px);overflow:visible}.pm-pista>.pm-t{grid-column:auto;grid-row:auto}.pm-flecha{display:none}.pm-mos.pm-mos1{flex:none;grid-template-rows:none}}
@media (prefers-reduced-motion:reduce){.pm-t,.pm-t.sel::before{animation:none}.pm-rueda{animation:none}.pm-pista{scroll-behavior:auto}}`;
  document.head.appendChild(st);
}

