// Partido de pelota a mano: une la lógica (game.js), el frontón (court.js), la interfaz (hud.js) y el sonido.
// El juego anfitrión pone el frontón en su escena, llama a update(dt) en cada fotograma y renderiza con su cámara.
import { cortinillaEl } from './rotulosTele.js';
import { RETO_ART } from '../ui/retoArte.js';
import { verdeDe } from '../ui/temaVerde.js';   // (el color que toca: en Herri Pilota, el verde de cada morado; ui/temaVerde.js)
import { VENTANA, alEmpezarImagen } from '../util/ventana.js';
import { pzResultado, pzCabecera, pzFila, PZ_ICO } from '../ui/pausa.js';
import { casaCorto, guiaHtml, guiaTitulo, guiaHecho } from './guia.js';
import { COURT, TEXT, courtFeel, LEVEL_ORDER, rivalQuote, pelotariRating, arqChips, pelotariArq, DURACIONES, duracionElegida, ponDuracion, tantosDe, RETOS, temporadas, levelTier, PILOTA_APP } from './rules.js';
import { Comentarios, sedeVoz, sedeReal, pelotariVoz, pelotariNombre, pelotariId } from './comenta.js';
import { vozComun, tiene } from './voz.js';
import { subtitulos } from '../util/comentarios.js';
import { lote, elige, perfil, saqueRival, siente, clase, POR_LADO, pesoTxt } from './material.js';
import { showVs, courtIcon } from './vs.js';
import { setFeel, FEEL, TRINQ } from './physics.js';
import { quedaAgua } from './charcos.js';
import { HERRAMIENTAS, HERR_ORDEN, herrValida, ponHerramienta, ALCANCE } from './herramientas.js';
import { openFicha, splitName } from './ficha.js';
import { pelotariCard } from '../ui/sportCard.js';
import { estiloElegido, figuraNuevo } from './estiloPelotari.js';
import { pelotariSrc } from '../ui/pelotariFig.js';
// (la figura de cada uno en las cartas del partido —presentación, sorteo— y en el rótulo del tanto: la tuya, la de tu pelotari nuevo; la de
// los demás, la misma que en el panel de antes del partido y en todas las cartas —ui/pelotariFig.js, pelotariSrc—: su figura nueva si ya
// tiene su modelo, la suya si es una leyenda y, si no, su ilustración. Antes, a una leyenda o a un pelotari aún sin modelo se le ponía
// la figura de otro pelotari nuevo, de recambio, y cambiaba de cara de una pantalla a otra; el autor, 12 dic 2026, con dos capturas de Uxue)
// (13 dic 2026: tú con una leyenda, su figura, como en su carta; con una estrella, la de su base, que es con quien juegas —estiloPelotari.js—)
// (el nivel de los partidos libres y cómo fue el último: { lv, d: tantos de diferencia, a tu favor o en contra })
const CLAVE_NIVEL = clave('pelota-nivel');
const nivelGuardado = () => { try { const n = JSON.parse(localStorage.getItem(CLAVE_NIVEL) || '{}') || {}; return LEVEL_ORDER.includes(n.lv) ? { lv: n.lv, d: +n.d || 0 } : {}; } catch (e) { return {}; } };
const guardaNivel = (lv, d) => { try { localStorage.setItem(CLAVE_NIVEL, JSON.stringify({ lv, d })); } catch (e) { /* sin guardado */ } };
const figuraDe = (c, nombre, yo) => (yo && !leyendaDe(nombre) ? figuraNuevo(c, nombre, true) : pelotariSrc(nombre, c));
import { leyendaDe } from '../data/leyendas.js';
import { PAD, PAD2 } from '../mando/pad.js';
import { PelotaGame, cutHeight, dropHeight, aimSide, DESCANSO, GANCHO, manoDe, pideGancho, quiereGancho, pideIzquierda, RITO_SAQUE, riteSaque, RITO_PIERDE, ritoPierdeEn, enPared, AIRE_HASTA, delCinco, SAQUE_LADO } from './game.js';
import { PrimeraPersona } from './primeraPersona.js';
import { bolaSVG } from './bola.js';
// (quién va cansado, para las frases de los comentaristas con su género: comenta.js, deQuien)
const cansadoDe = (P) => { const c = ['you', 'rival'].filter(w => (P[w]?.en ?? 1) < 0.3); return c.length === 2 ? 'ambos' : c[0] || null; };
// (la estrella de los retos: rellena de amarillo si se ha ganado, solo el filo lila si no)
// (la X de cerrar: arriba a la derecha de las ventanas que no tienen otra salida; el autor, 26 nov 2026: «hay algunas
// pantallas de las que no puedo salir… que puedas salir de todas las pantallas»)
const CERRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
// (un aro de progreso: p de 100, lo de dentro y su rótulo debajo; se llena al abrirse, ui/sinCajas.css)
const aro = (p, dentro, rotulo, cls = '', i = 0) => `<figure class="pz-aro ${cls}" style="--d:${(0.1 + i * 0.12).toFixed(2)}s"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="f" cx="22" cy="22" r="19" pathLength="100"/><circle class="v" cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 - Math.max(0, Math.min(100, p))).toFixed(1)}"/></svg><b>${dentro}</b><figcaption>${esc(rotulo)}</figcaption></figure>`;
const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" stroke-linejoin="round"/></svg>';
import { PelotaHud, esc, rondaGrande } from './hud.js';
import { PelotaAudio } from './audio.js';
import { Hinchada } from './hinchada.js';
import { granFinal } from './granFinal.js';
import { Chapa3D } from './chapa.js';
import { bandaDescanso } from './bandaDescanso.js';
import { lee } from './lecturaPartido.js';
import { sillasDe, montaSillas, posturaSentado, consejo, preguntaTacos, apunte, leeTe, MIRA_SENTADO, DESC, ASIENTO_Y } from './botillero.js';
import { sinCabeza } from './sinCabeza.js';
import { ReyPista, coronasDe, reyTxt } from './reyPista.js';
import { PREMIO_TRES } from './misiones.js';
import { imagen, imagenLogro, comparte, sePuede } from './compartir.js';
import { tap } from '../util/tap.js';
import { TACTIL } from '../util/tactil.js';
import { enCss } from '../util/tele.js';
import { clave } from '../util/clave.js';
const BEBE_DESCANSO = false;   // (el trago sentado en el descanso, con su botella: ver más abajo. Quitado el 9 dic —el autor: «si ves que hay gestos
// como el de beber agua que están comprometidos porque no conseguimos algo que sea más real, más creíble, lo eliminamos»—; true lo vuelve a poner)
// la cámara de juego (el plano general, detrás y por encima): su apertura (fov, en grados de alto), a cuánto va por detrás
// del pelotari y a qué altura, y cuánto se aparta hacia la contracancha; P, en el móvil de pie. El 17 nov 2026 (el autor veía
// al pelotari pequeño) quedó a 7,6 m y 5,2 de alto con 54°
const CAM_JUEGO = { fov: 54, atras: 7.6, alto: 5.2, lado: 1.1, fovP: 62, atrasP: 9.4, altoP: 6.6, ladoP: 0.6, mira: 1.2, lejos: 11, miraP: 1.2, lejosP: 9 };   // (mira y lejos: a qué altura y a cuántos metros por delante del pelotari apunta)
// (en Herri Pilota, con los pelotaris nuevos de 1,80 m, más cerca: a 5,9 m y 4 de alto, y un plano algo más cerrado. El autor,
// 2 dic 2026: «si se queda muy lejos el pelotari acerca la cámara», «se me queda pequeño con respecto al frontón». Sin acercarse
// sola de golpe cuando tu pelotari queda lejos: lo probé y la cámara daba saltos —«en partido la cámara hace movimientos raros»—)
// (y con objetivo largo, como la cámara de la tele: el autor, 2 dic 2026, «la numeración de la pared izquierda, en perspectiva
// con los pelotaris, no está bien [...] asegúrate que es una perspectiva totalmente real». Con 50° de alto, en el móvil tumbado
// eran 90° de lado a lado, un gran angular: la pared izquierda, en el borde, se estiraba y sus números salían enormes al lado
// de los pelotaris. Ahora 34° y la cámara más atrás y más alta en la misma proporción (de 5,9 m a 9 y de 4 a 5,6): el pelotari
// sale del mismo tamaño, la pared y el frontis en su proporción de verdad. En vertical, igual: de 58° a 40°. Los planos de
// corte, tras el tanto, con su apertura de antes: fovPlano)
// (y el frontón entero a la vista: el autor, 2 dic 2026, «no veo el frontón entero. Cuando golpeo no se ve el frontón entero».
// Con 34° y a 9 m, lo de arriba del frontis se salía de la pantalla. Medido en el juego con tu pelotari de los 6 a los 30 m: a
// 12,5 m detrás, 7,2 de alto y 44° mirando a 2,6 m, la raya de arriba del frontis queda siempre dentro —del 69 al 92 % de la
// mitad de arriba— y tu pelotari, entero, con los pies sobre los botones)
// (ALTO_FRONTIS: hasta qué altura del frontis se tiene que ver siempre jugando, en metros; encuadra)
const ALTO_FRONTIS = 7;
const CAM_NUEVO = { atras: 12.5, alto: 7.2, atrasP: 15.0, altoP: 8.8, mira: 2.6, miraP: 2.6, lejos: 10, fov: 44, fovP: 52, fovPlano: 50, fovPlanoP: 58 };
// (la cámara de juego, tranquila: cuánto queda de cada movimiento de antes —1, todo; 0, nada— y lo deprisa que sigue)
// (sube y subeMax: lo que sube cuando el que golpea está más al fondo que tú; largo: al irse la pelota al fondo; abre: con el
// peloteo largo; ladoMira y ladoCam: cómo sigue la pelota de lado; golpe: el acercamiento con cada golpe fuerte; inclina: la
// inclinación; esprint: lo que se abre al esprintar; sigue: lo deprisa que va a su sitio)
const CALMA = { sube: 0, subeMax: 0, largo: 0.5, abre: 0.35, ladoMira: 0.16, ladoCam: 0.05, golpe: 0, inclina: 0, esprint: 0.4, sigue: 3.8 };
// (el plano de la tele, de lado: a cuántos metros de la raya de la contracancha, a qué altura, cuánto por delante del punto que
// sigue y su apertura; solo en la repetición y entre tantos)
const TELE = { lado: 3.2, alto: 7.4, adelanta: 1.0, fov: 54, fovP: 70 };
const ESCENA_CESTANO = false;
// (el pase del juez al que va a sacar, 6 dic 2026, como en la tele: la suelta a los SUELTA s del gesto —fronton.js, lanzaJuez—
// y la pelota vuela VUELO s hasta sus manos, con un arco de ARCO m. Solo con el pelotari nuevo y en los partidos)
const PASE = { suelta: 0.34, vuelo: 0.55, arco: 0.9 };
// (el pie, para que la pelota no bote encima de él: lo que sale la punta por delante del hueso ToeBase, el talón por detrás del tobillo y
// media anchura de la zapatilla, en metros; boteSitio)
const PIE = { punta: 0.17, talon: 0.09, ancho: 0.08 };   // (medido en la malla: la punta sale 16 cm, el talón 7,5-9 y la zapatilla, con el tobillo, 7-8 de medio ancho)
// (a qué altura tiene la cabeza un botillero de pie, si aún no se puede medir la suya: los de Herri Pilota son de la talla del pelotari nuevo. Con la de los de antes, 1,13, una
// de cada cuatro veces el plano salía más cerrado y con las cabezas arriba del todo; 29 dic 2026, tools/prueba-descanso.mjs, D2)
const ALTO_BOT = PILOTA_APP ? 1.445 : 1.13;
const CHARLA_FOV = 44;   // (el campo de la cámara en la charla del botillero, planoCharla: algo abierto, para encuadrar a los dos de más lejos sin que la cámara se aleje hasta la grada; con 26, a 5 m, se metía entre el público y salía una mano enorme)   // (la escena 3D de la caja de pelotas en la elección de material: retirada)
const clamp1 = (v) => Math.max(-1, Math.min(1, v));
// vuelta a su sitio entre tanto y tanto (la figura; la lógica ya los ha puesto allí): a paso de carrera, con su arranque y
// su frenada, en m/s y m/s²
// (v: 2,6 m/s, a trote suave, desde el 8 dic 2026: al acabar el tanto ya van andando hacia su sitio —game.js, vuelveAlSitio, como
// en los vídeos de los partidos— y lo que les queda, cuando toca sacar, lo hacen al trote; antes, quietos en guardia hasta el
// saque y luego a 6,2, esprintando)
// (v: 2,4 m/s, andando ligero, desde el 16 dic 2026 —el autor: «cuando corremos hacia el saque, la rival va corriendo como en el aire»—: a
// 2,6 ya pasaba a correr, y la carrera del pelotari es la de esprintar —a 7,7 m/s—, así que iba a cámara lenta, al 42 %, con los dos pies
// hasta 20 cm en el aire. A 2,4 va con su paso de andar casi a su ritmo, con el pie de apoyo quieto en el suelo, medido)
const VUELTA = { v: 2.4, acel: 5, freno: 4 };
const CHARLA_V = 1.6;   // (a qué paso va hacia su botillero en la charla de entre tantos, m/s: andando)
const CERE_V = 1.5;   // (y a qué paso van al centro y vuelven en la salida del partido, antes de la chapa: andando)
// (SIN ARRANCAR NI PARARSE EN SECO —16 dic 2026; el autor: «Cuidado con estos errores»—: yendo a su botillero, al centro en la salida o a
// darse la mano al final, el cuerpo salía de parado a 1,8 m/s de una imagen a otra y las piernas tardaban dos décimas en coger el ritmo:
// los pies resbalaban casi tanto como avanzaba. Y llegaban a 0,5 m/s y se paraban de golpe. Ahora acelera como una persona —a paso
// normal en menos de un segundo— y frena en los últimos pasos, poco a poco. o.vv: la velocidad que lleva; d: lo que le falta)
const ANDA_ACEL = 2.0, ANDA_FRENA = 1.1;
// (yaw: hacia dónde mira ahora y dx, dz, adónde va: PRIMERO SE GIRA, LUEGO ANDA —como los botilleros, fronton.js pasoBot—; echaba a andar
// de frente mirando aún 80° a un lado, girándose mientras andaba, y los pies resbalaban)
// (cuánto puede andar según lo que le falta por girarse, e: de cara, todo; a 30°, algo menos de la mitad; a más de 53°, nada —se gira en el sitio—. Con
// cos² aún echaba a andar torcido 54° y se iba girando mientras andaba)
const deCara = (e) => { const c = Math.cos(Math.atan2(Math.sin(e), Math.cos(e))), u = Math.max(0, Math.min(1, (c - 0.6) / 0.4)); return u * u; };
const andaHacia = (o, d, vMax, dt, yaw = null, dx = 0, dz = 0) => {
  if (yaw != null && d > 0.05) vMax *= deCara(Math.atan2(dx, dz) - yaw);
  const meta = d > 0.004 ? Math.min(vMax, Math.max(0.14, Math.sqrt(2 * ANDA_FRENA * d))) : 0, vv = o.vv || 0;
  o.vv = meta > vv ? Math.min(meta, vv + ANDA_ACEL * dt) : Math.max(meta, vv - 2 * ANDA_FRENA * dt);
  return Math.min(d, o.vv * dt);
};
// (y ha llegado cuando le faltan menos de 2,5 cm: con 6, al darse la mano se le ponía de golpe en su sitio y saltaba esos centímetros)
const LLEGA = 0.025;
// (la salida: dónde echa el juez la chapa, en el centro de la cancha y algo hacia la contracancha, donde llegan antes los cuatro;
// hacia dónde miran todos allí, la grada —d, en la cancha—; y cuánto dura el saludo, s)
const CERE = { x: 2.6, z: COURT.CUADRO * 5.7, d: [0.958, 0.287], salu: 2.8, sep: 1.1, fila: 8, espera: 24 };   // (sep: entre uno y otro en la fila; fila: cuánto andan desde el fondo; espera: lo más que se espera a los comentaristas antes de la chapa)
// (y el final, manosFin: a qué distancia se ponen el uno del otro para darse la mano —un metro, de pecho a pecho—, cuánto esperan
// tras el último tanto, cuánto dura el apretón y cuánto el saludo del que gana)
// (13 dic 2026: espera es lo que celebra el que gana antes de darse la mano, y despide, lo que se queda celebrando mientras el otro se va)
// (sep, 68 cm de cuerpo a cuerpo —16 dic 2026, noche; el autor: «ese apretón de manos no era muy real»—: a 90 cm el brazo no llegaba —medido:
// del hombro a la muñeca, el 99,6 % de su largo, el codo a 170°, recto como un palo— y las manos se quedaban a 27 cm, tocándose solo con la
// punta de los dedos. A 68 cm, los dos codos a 139°, como el de quien da la mano, y las dos manos, una en la otra; a 72, uno aún a 155°)
const CORT = { tapa: 0.36, lee: 0.62 };   // (la cortinilla de la repetición, en segundos: lo que tarda en tapar la pantalla y lo que se queda la palabra)
const MANOS = { sep: 0.68, espera: 2.8, mano: 2.4, alto: 1.05 };
// (la pelota del saque, en la mano, a su tamaño de verdad —4,6 cm de radio—: la de juego se dibuja más grande, para verla de
// lejos; en Herri Pilota, algo menos: rules.js)
const BOLA_EN_MANO = 0.046 / COURT.BALL_R;
const GANCHO_Y_ARMA = 1.55;   // (de aire y por encima de la cabeza: gancho, como game.js overhead)
// (de qué lado le llega la pelota a quien la va a dar, su izquierda es su +X girado con su cara, y a qué altura: el golpe
// que se ve, derecha o izquierda, sotamano o de aire)
// (con la mano de su lado: a su izquierda, la izquierda. Lo que le llega por el centro, con la buena: el diestro, la
// derecha; el zurdo, la izquierda. El autor, 2 dic 2026: «se golpea tanto con la derecha que con la izquierda. Si es zurdo
// o diestro. Y durante el partido se golpea con las dos manos»)
// (en el cuerpo nuevo, de 1,80 m, el hombro va a 1,48: por encima de 1,5 es golpe alto y por debajo de la rodilla, 0,48, bajo)
// (Y LA MITAD DE LA CANCHA. El autor, 5 dic 2026: «si partimos el suelo del frontón en dos, del centro hacia la derecha
// normalmente se golpea con la derecha y del centro hacia la izquierda, con la izquierda —la dejada al txoko, la dos paredes—.
// Y respecto al cuerpo: si nos ponemos más al interior, golpeamos con la derecha; más hacia el exterior, con la izquierda».
// manoDe: de 1, bien en la mitad de la izquierda, a −1, bien en la de la derecha; la raya, el centro para el diestro y algo
// a la derecha para el zurdo. En la izquierda pega con la izquierda aunque la pelota le quede un poco a su derecha; en la
// derecha, con la izquierda solo si le queda bien a su izquierda. Y el que va a por ella se coloca a su lado: al exterior en
// la mitad de la izquierda, al interior en la de la derecha; game.js, interceptFor)
// (Y DESDE EL 6 DIC, CASI TODO CON LA BUENA. El autor: «normalmente un diestro va a golpear todas las pelotas con la derecha,
// salvo las que se arriman mucho a la pared o el gancho de izquierda. El resto normalmente se golpea con la derecha». Con
// la mala solo lo arrimado a la pared —manoDe—, aunque le quede un poco del otro lado, o si la pelota se le ha ido medio
// metro largo al lado de la mala; el gancho, ganchoMano)
function golpeDe(P, x, y, z, zurdo = false, nuevo = false) {
  const yaw = P.yaw ?? Math.PI, lat = (x - P.x) * Math.cos(yaw) - (z - P.z) * Math.sin(yaw), [alto, bajo] = nuevo ? [1.5, globalThis.__derechaVieja ? 0.48 : 0.34] : [1.35, 0.42];   // (la sotamano, solo de la espinilla para abajo —23 dic 2026—: a la altura de la rodilla se pega de derecha, inclinándose; con 48 cm, 7 de cada 10 golpes del partido se daban agachados. El autor, 3 dic: «no consigo ver el golpe normal, tanto de derecha como de izquierda»)
  // (y junto a la pared izquierda, con la izquierda SÍ O SÍ, le quede como le quede: game.js, enPared. El autor, 10 dic 2026)
  return (y > alto ? 'High' : y < bajo ? 'Low' : 'Hit') + (enPared(x) || lat > (zurdo ? -0.12 : 0.12) - 0.4 * manoDe(x, zurdo) ? 'L' : '');
}
// (el gancho, de aire, de la pared hacia el ancho, siempre con la izquierda, también el zurdo. El autor, 6 dic 2026: «… o el
// gancho de izquierda»; game.js, strike: el gancho es de izquierda a derecha. Hasta el 8 dic el zurdo lo hacía con la
// derecha, en espejo; el autor, 8 dic: «Gancho de derecha eliminar»)
// (Y EL GESTO DEL GANCHO, SOLO CON LA PELOTA ALTA —22 dic 2026; el autor: «todavía hay errores con la posición del hombro y del brazo en el gancho»—.
// El golpe del juego sigue siendo gancho —de aire y a la derecha, rápido—, esté la pelota donde esté; pero su gesto es por arriba, a la altura del
// hombro, y con la pelota por la rodilla el brazo se iba al suelo con el cuerpo doblado y luego subía hasta la cabeza. Por debajo de GANCHO_BAJO, la
// sotamano de izquierda, que es como se le da a esa pelota. antes: lo que venía armando, para no cambiar de gesto por dos dedos de altura)
const GANCHO_BAJO = 0.95;
// (hasta qué altura de la pelota se da la cortada con su gesto: golpeQue)
const CORTADA_ALTA = 1.15, DEJADA_ALTA = 1.5;
const ganchoMano = (y, antes) => y != null && y < (antes === 'GanchoL' ? GANCHO_BAJO - 0.15 : antes === 'LowL' ? GANCHO_BAJO + 0.15 : GANCHO_BAJO) ? 'LowL' : 'GanchoL';
// (estirarse hacia la pelota en el golpe, en metros y segundos: se queda a «cerca» de ella, como mucho «tope» más allá de su
// sitio; empieza con la pelota a «empieza» metros y está del todo a «llega»; tras el golpe sigue «queda» y vuelve en «vuelve»)
const ESTIRA = { cerca: 0.45, tope: 0.9, empieza: 2.4, llega: 1.1, queda: 0.08, vuelve: 0.4 };
// (LA PELOTA, A LA MANO DEL GOLPE. El autor, 8 dic 2026, noche: «no veo que salga bien la pelota de la mano, del golpeo». Medido en
// un partido —30 golpes—: la derecha salía con la palma a 8-20 cm de la pelota, pero la sotamano y la cortada, a 60-90: esos golpes
// llevan la mano en el impacto a 35 cm de su lado y 50-70 por delante —la volea y el gancho, igual, a la altura del hombro—, y la
// pelota le llegaba junto a la cadera. Ahora, con el pelotari nuevo, mientras arma y baja el golpe, su figura se coloca para que la
// pelota llegue justo a la mano de ese golpe —G.mano, girada con él—: desde «desde» s antes de tocarla y del todo a «llega», como
// mucho «max» metros; después del golpe se queda y vuelve como la estirada)
const MANO_A = { max: 1.0, desde: 0.75, llega: 0.2, justa: 0.06, holgura: 0.18 };
// (Y HASTA QUE LA PALMA LA TOCA POR FUERA —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P25—. Se arrimaba hasta que el centro de la palma de
// su golpe caía en el centro de la pelota; pero la palma la toca por fuera, a un radio más el grosor de la mano, y el brazo se echaba esos 8-10 cm atrás: medido en
// partido, cuatro de cada diez derechas plantadas pegaban con el codo a menos de 130°, y su gesto lo lleva a 158°. Ahora, en los golpes de abajo, el sitio de la
// pelota es el que toca su palma —G.toca, glbChar.js manoImpacto, con la misma cuenta que lleva la mano a la pelota: tacoDe—. Cuando la pelota llega a la altura
// de ese gesto —a menos de «justa» de ella—; si llega más baja o más alta el brazo tiene que dar más de sí, y ese palmo de más cerca es el que le deja llegar:
// a «holgura» o más, como siempre. Probado sin eso: a la pelota baja el tronco se tumbaba 6° más y, a la carrera, pasaba de 75° en cuatro de cada diez.
// SIN=__manoCentro, como antes)
const tocaDe = (G, y) => { const t = !globalThis.__manoCentro && G.toca, m = G.mano; if (!t || y == null) return m; const r = COURT.BALL_R * 1.03 + t.g + 0.0005, w = 1 - suave((Math.abs(y - (t.p[1] + t.n[1] * r)) - MANO_A.justa) / (MANO_A.holgura - MANO_A.justa));
  return [m[0] + (t.p[0] + t.n[0] * r - m[0]) * w, m[1], m[2] + (t.p[2] + t.n[2] * r - m[2]) * w]; };
// (Y LA PELOTA SALE DE LA PALMA: en el instante del golpe se dibuja donde está la palma de la mano que pega y, en «dura» segundos,
// se junta con su camino de verdad; solo en la imagen, el juego sigue con la suya. Si la mano quedó a más de «max» m, nada)
// (8 dic, noche: «da la sensación de que no toca la mano… va un poco lenta». Medido a 60 img/s: el arrastre se alargaba 0,16 s
// con el reloj de fuera —en la parada del pelotazo a tope la pelota se despegaba de la palma flotando, sin velocidad— y, si la
// palma quedaba por delante en el camino de la pelota, al juntarse la frenaba: salía al 70 % de su velocidad. Ahora va con el
// reloj del juego, dura «dura» s y solo corre de lado o hacia atrás —nunca frena la pelota—)
// (9 dic 2026, noche: sin el tope de 90 cm —la sotamano de izquierda salía con la pelota a más de un metro de la mano y entonces no se
// arrastraba: salía de la nada—; la palma, la de la mano que se ve pegar —palmaGolpe—; también ANTES del golpe, las últimas 12
// centésimas, la pelota entra en la palma —bolaALaMano—; y en la repetición, igual. El autor, con un vídeo: «se tiene que ver en todo
// momento como la pelota golpea la mano durante el partido»; «la pelota es básicamente el taco contra la pelota, es lo bonito»)
const IMAN = { dura: 0.09, max: 2.0, antes: 0.085 };   // (antes: 0,12 hasta el 16 dic; la pelota llegaba a la mano con 3 centésimas de adelanto y se quedaba esperando el golpe: ahora entra más tarde, y el instante del golpe se ve en la parada)
// (el pelotari que va a tocarla sin haber pulsado aún: se coloca para el golpe que le viene —postura, sin armar— desde COLOCA s antes)
const COLOCA_T = 1.1;
const TOQUE_REPE = 0.085;   // (en la repetición, lo que se ve la pelota en la mano en cada golpe: cinco imágenes de 60. Ver stepReplay)
const CITA_MEM = 0.4;   // (cuánto dura lo que el cuerpo sabía de la cita si el juego deja de decirla: citaDe. Los apagones medidos duran de 0,03 a 0,4 s)
const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const suave = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// (pasos laterales: se mueve de lado sin dejar de mirar al frontis; 1 hacia su izquierda, -1 hacia su derecha, 0 si no)
// (con el giro que QUIERE —yawMeta—, no con el que lleva: andando hacia su sitio al acabar el tanto, el cuerpo se gira con calma y durante
// la vuelta la marcha le quedaba de lado; salían pasos laterales a medio giro y los pies resbalaban al cambiar de un paso a otro. De
// lado solo cuando de verdad quiere seguir mirando al frontis)
const LAT_V = { gira: 1.9, vuelve: 1.4 };   // (de lado: a qué velocidad se gira a correr de cara y a cuál vuelve a ponerse de cara al frontis; ver P.corre)
function lateral(P) {
  const sp = P.speed || 0; if (sp < 0.4 || sp > 3.0) return 0;
  const yaw = P.yawMeta ?? P.yaw ?? Math.PI, l = P.vx * Math.cos(yaw) - P.vz * Math.sin(yaw), f = P.vx * Math.sin(yaw) + P.vz * Math.cos(yaw);
  return Math.abs(l) > Math.abs(f) * 1.2 ? Math.sign(l) : 0;
}

// (las cámaras del partido, en este orden con la C y en el menú)
const PLANOS = ['general', 'fija', 'detras'];
// (el esprint con un toque del botón: cuánto dura la arrancada, en segundos)
const ESPRINT_TOQUE = 1.2;
// (los planos de la grada de cerca, tras un buen tanto: apagados; ver dronGrada)
const PLANO_GRADA = false;
export class PelotaMatch {
  /**
   * @param {object} o
   *  THREE, court (PelotaCourt ya colocado en la escena), camera,
   *  you / rival: { obj (Object3D), animate(obj, estado, dt) opcional, name },
   *  mode 'match'|'rally', target, level, lang 'es'|'eu', container (DOM), yawOffset (si el modelo no mira a +Z),
   *  onEnd(resultado), onExit(), audio (AudioContext opcional), touch (forzar controles táctiles),
   *  mates() (opcional: promesa con { youMate, rivalMate }, cada uno { obj, name, stats, animate }: con ella se puede
   *  elegir el partido por parejas),
   *  town (el pueblo del frontón: el de los pelotaris que no traen el suyo en el nombre), youRecord ({ won, txapelas }: lo
   *  que has ganado, para tu ficha), cond ({ covered, stone, wet, snow, labrit }: cómo es el frontón; cambia un poco la pelota)
   */
  constructor(o) {
    this.o = o; this.T = o.THREE; this.court = o.court; this.cam = o.camera;
    this.lang = o.lang === 'eu' ? 'eu' : 'es'; this.txt = TEXT[this.lang];
    this.touch = o.touch ?? TACTIL;
    // (en los partidos libres, el nivel del último: antes había que volver a elegirlo cada vez. Y si aquel fue muy fácil o muy duro, se propone otro: nivelDicho)
    const NV = nivelGuardado(); this.level = o.level || (!o.fixedLevel && NV.lv) || 'normal'; this.nivelDif = !o.level && !o.fixedLevel && NV.lv ? NV.d : 0;
    // la cámara dinámica (se recuerda de un partido a otro)
    const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    this.camDyn = o.camDyn ?? ls(clave('pelota-cam')) !== '0';
    this.pairs = false; this.role = 'delantero'; this.mateObjs = null;   // por parejas: qué juegas tú y los otros dos
    this.names = { you: o.you?.name || this.txt.you, rival: o.rival?.name || 'Rival' };
    // el Cuatro y Medio (mano a mano, hasta la raya del 4 y medio); los colores, como en los frontones: viste de colorado quien
    // debutó antes y el otro de azul (o.colors, con sus temporadas en o.seasons); y la repetición de cada tanto
    this.cuatro = !!o.cuatro; this.cols = o.colors || { you: 'azul', rival: 'rojo' }; this.seasons = o.seasons || null;
    this.repe = ls(clave('pelota-repe')) !== '0';
    // (la cámara del partido, a elegir en Más opciones, en el menú del partido o con la C: la general, la fija clásica o
    // detrás de ti; antes la fija era un interruptor aparte)
    this.plano = PLANOS.includes(ls(clave('pelota-plano'))) ? ls(clave('pelota-plano')) : ls(clave('pelota-camfija')) === '1' ? 'fija' : 'general';
    this.camFija = this.plano === 'fija';
    // (en el trinquete, la modalidad: a mano, pala corta, paleta o xare; herramientas.js. Se guarda la última elegida)
    this.herr = herrValida(ls(clave('pelota-herr')));
    this.audio = new PelotaAudio(o.audio);
    // (LA HINCHADA —29 dic 2026; hinchada.js—: los gritos de ánimo con el nombre de quien juega, el coro de la grada y la charanga, de fondo. Aquí solo se le cuenta lo que pasa)
    this.hinchada = new Hinchada({ audio: this.audio, eu: this.lang === 'eu',
      quienes: () => ({ you: [this.names.you, this.mateObjs?.youMate?.name], rival: [this.names.rival, this.mateObjs?.rivalMate?.name] }), habla: () => !this.vozParada(),
      musica: () => window.__sound?.musicOn !== false, aparta: (s) => window.__sound?.duck?.(s),
      corea: (lado, s) => this.o.onEvent?.({ type: 'corea', dur: s, lado: this.cols[lado] }) });
    this.hud = new PelotaHud(o.container || document.body, this.txt, this.names, this.touch, this.cols);
    this.hud.onPanel = () => this.resetStick?.();
    this.hud.onBola = (n) => this.cambiaBola(n);   // (tocar una pelota del cestaño antes de sacar)
    this.hud.onDescanso = () => this.pideDescanso();   // (el descanso, en el menú; o la tecla R)
    // el menú, a la derecha del marcador: al abrirlo con la mano el partido se para y al cerrarlo sigue; dentro, las fichas
    // y salir (antes, una X arriba a la izquierda)
    this.hud.onMenu = (on, mano) => {
      if (on && mano) { this.menuPausa = !this.paused; if (this.menuPausa) { this.paused = true; this.resetStick?.(); this.voz?.calla(); } }
      else if (!on && this.menuPausa) { this.menuPausa = false; if (!this.hud.panelEl) this.paused = false; }
    };
    this.hud.onFichas = () => this.ficha('rival');
    this.hud.onGuia = () => { if (!this.hud.panelEl) this.guiaGolpes(); }; this.hud.guia(!o.camara);
    this.hud.onSalir = () => { if (!this.hud.panelEl) this.confirmExit(); };
    this.input = { mx: 0, mz: 0, hit: false, drop: false, cut: false, keys: {}, stick: { id: null, x: 0, y: 0 }, charge: null, power: 0.5 };
    // (EL UNO CONTRA UNO —27 dic 2026—: lo que pulsa el segundo jugador, con su mando —mando/pad.js, PAD2—: la misma carga del golpe y el mismo apuntar con
    // la palanca que el primero con la suya. readInput2)
    // (EL PARTIDO CONTRA UN AMIGO, CADA UNO EN SU CASA —28 dic 2026; online/partidoOnline.js—: el uno contra uno, pero el segundo está en otra pantalla. dosAqui: los dos en esta)
    this.online = o.online || null; this.dosAqui = !!o.dos && !this.online; if (this.online) this.repe = false;
    this.dos = !!o.dos; this.input2 = this.dos ? { charge: null, power: 0.5, hitQ: false, dropQ: false, cutQ: false, sprintOn: false, lastAim: null } : null;
    if (this.dosAqui) { const TIPO = { 0: 'hit', 1: 'drop', 2: 'cut' }; PAD2.al = (i, d) => { const I = this.input2, k = TIPO[i]; if (!I || this.paused) return; this.audio?.ensure?.();
      if (i === 7) I.sprintOn = d; else if (d && i === 3) this.pideDescanso('rival'); else if (d && i === 5) this.cambiaBola(null, 'rival'); else if (k && d) { if (!I.charge || I.charge.kind !== k) I.charge = { kind: k, t0: this.t }; }
      else if (k && I.charge?.kind === k) { I.power = 0.15 + this.chargeLevel2() * 0.85; I.charge = null; if (k === 'cut') I.cutQ = true; else if (k === 'drop') I.dropQ = true; else I.hitQ = true; } };
      // (y lo que le toca ver arriba en su móvil: SUS descansos y SU pelota, no los del primero; mando.js)
      PAD2.vivo = () => this.suyoArriba('rival'); }
    this.active = true; this.t = 0;
    // (los consejos de cómo jugar, solo para aprender: en los primeros tantos de los dos primeros partidos; luego, ninguno.
    // Se cuenta el partido al empezar a jugarlo, en vsThenPlay: no los que se dejan con «Ahora no»)
    try { this.consejosN = +(localStorage.getItem(clave('pelota-consejos')) || 0); } catch (e) { this.consejosN = 0; }
    this.conConsejos = this.consejosN < 2;
    // con la cámara (o.camara, la pelota en casa): tu cuerpo manda (camaraCuerpo.js); sin palanca y sin los consejos de los
    // botones, que aquí no hacen falta. La cámara se pide al pulsar «Jugar»
    this.conCamara = !!o.camara;
    if (this.conCamara) { this.hud.root.classList.add('con-camara'); this.conConsejos = false; }
    // y, con la cámara, la vista en primera persona (pelota/primeraPersona.js): en tus ojos, con los brazos de tu pelotari
    // delante haciendo lo que hacen los tuyos. Se cambia en el menú o con la V; se recuerda la de la última vez
    // (DESDE DETRÁS DE TU PELOTARI, DE SERIE —23 dic 2026; el autor, después de jugar: «no se puede jugar prácticamente, es muy difícil, no sé hacia
    // dónde va la pelota, no veo mis brazos»—. En primera persona, de los brazos solo asomaba una mano de vez en cuando y la pelota era un punto contra
    // el frontis, sin ver al rival ni dónde estás. Ahora se juega viendo a tu pelotari entero, de cerca y desde detrás, haciendo con los brazos lo que
    // haces tú, con la pelota, el rival y el aro de donde va a botar a la vista; la primera persona queda en el menú del partido para quien la quiera)
    try { this.vistaFP = this.conCamara && localStorage.getItem(clave('pelota-vista')) === 'fp'; } catch (e) { this.vistaFP = false; }
    this.hud.vista(this.conCamara, this.vistaFP);
    this.hud.onVista = () => this.cambiaVista();
    this.hud.onPlano = () => this.ponPlano(PLANOS[(PLANOS.indexOf(this.plano) + 1) % PLANOS.length], true); this.hud.plano(this.planoTxt());
    this.camPos = new this.T.Vector3(); this.camLook = new this.T.Vector3(); this.camInit = false;
    this.fov0 = this.cam.fov; this.roll = 0; this.kick = 0;
    this.court.group.updateMatrixWorld(true);
    this.v3 = new this.T.Vector3();
    // (el frontón también juega: su física, mientras dure el partido; al acabar, la de siempre)
    this.applyFeel();
    this.bindInput();
    this.newGame();
    // (el panel, una sola vez: si algo termina la llegada antes de tiempo y luego acaba, no sale dos veces)
    let conPanel = false;
    const panel = () => { if (conPanel || !this.active) return; conPanel = true; if (this.online) { this.vsThenPlay(); return; } this.intro(); if (o.forcePairs) this.chooseMode('delantero'); };   // (torneo por parejas: ya por parejas)
    if (o.autostart) { this.hud.controls(true); this.game.start(); this.saqueSabido(); }
    else if (o.fly) {
      // la llegada (o.fly(partido), una promesa; game/llegadas.js): quita el velo con los pelotaris ya en su sitio y el
      // público en la grada; mientras, nada del marcador ni de los botones. Al acabar, el panel del partido. (Antes era un
      // vuelo de la cámara hasta la cancha: se quitó en noviembre de 2026)
      this.flying = true; this.hud.controls(false); this.hud.root.classList.add('vuelo');
      // (en el torneo por parejas, los otros dos pelotaris antes del vuelo: así llegan los cuatro ya en su sitio)
      const prep = o.forcePairs && o.mates ? Promise.resolve().then(() => o.mates()).then((M) => { if (this.active && M) { this.mateObjs = M; this.pairs = true; this.role = 'delantero'; this.newGame(); } }, e => console.warn('parejas', e)) : Promise.resolve();
      // (los pelotaris esperan en la contracancha y, al quitarse el velo, salen corriendo: preparaEntrada)
      prep.then(() => { if (!this.active) return; this.preparaEntrada(); this.comLlegada(); return o.fly(this); }).catch(e => console.warn('llegada', e)).finally(() => {
        this.flying = false; this.camInit = false; this.t0 = this.t; this.hud.root.classList.remove('vuelo');
        if (this.active) this.saleEntrada(panel);
      });
    } else Promise.resolve().then(() => { if (!this.active) return; this.preparaEntrada(); this.comLlegada(); this.saleEntrada(panel); });   // (un momento después: fronton.js pone los jueces —juecesCere— justo al crear el partido, y preparaEntrada mira si los hay)
  }
  // el plano del panel del partido: un paseo lento por lo alto, en las medidas de la cancha (t, segundos desde que empieza)
  introCam(t) {
    const C = this.court, a = t * 0.25, L = COURT.L;
    const r = C.hall ? [[3.5 + Math.sin(a) * 3, 8.5 + Math.sin(a * 0.7), 30 + Math.cos(a) * 2.5], [0, 3, 8]]   // (dentro del pabellón, desde lo alto del fondo)
      : C.labrit ? [[2 + Math.sin(a) * 5, 9 + Math.sin(a * 0.7) * 0.6, 38 + Math.cos(a) * 1.5], [0, 2.5, 12]]   // (sobre la grada del fondo del Labrit)
      // (al aire libre, de lado a lado por detrás de la cancha; antes daba la vuelta entera y pasaba por detrás de la
      // pared izquierda y por las casas de al lado)
        : [[2 + Math.sin(a) * 6, 9, L * 0.5 + 22 + Math.cos(a) * 2], [0, 2, L * 0.4]];
    this.cabe(r[0], r[1]); return r;
  }
  // la cámara, donde cabe (PelotaCourt.camTecho y camZMax): si no cabe más atrás, sube lo que le sobra; y nunca por encima
  // de la cubierta ni de su estructura. Antes, en las pelotas largas y en el plano desde lo alto, subía hasta 12-16 m y,
  // con cubierta, la estructura tapaba la imagen entera; o retrocedía hasta meterse en una casa de detrás del rebote
  // (jugando —juego—, no sube: se queda donde cabe y encuadra la baja; el plano cenital que no gustaba salía de aquí. 22 dic 2026)
  cabe(p, l, juego = false) {
    const C = this.court, over = p[2] - Math.min(COURT.L + 11, C.camZMax ?? Infinity);
    if (over > 0) { p[2] -= over; if (!juego) { p[1] += over * 0.32; if (l) l[2] -= over * 0.4; } }
    p[1] = Math.min(p[1], C.camTecho ?? Infinity);
    // (Y A LO ANCHO, DENTRO DE LO QUE HAY —16 dic 2026, noche; el autor, con su vídeo: «había planos raros… revisar los planos de los
    // frontones para ver si tienen coherencia y… que la cámara no impida jugar»—: el plano de la tele, en la repetición y entre tantos, se
    // pone en la grada, 3,2 m más allá de la contracancha; en los frontones con una casa o una pared ahí, la cámara quedaba dentro y solo se
    // veía un muro gris. Cada frontón mide al empezar hasta dónde hay sitio a cada lado —limCam— y ninguna cámara pasa de ahí)
    const L = this.limCam(); if (L) { const [x0, x1] = L.en(p[2], p[1]); if (p[0] > x1) p[0] = x1; else if (p[0] < x0) p[0] = x0; }
  }
  // (hasta dónde hay sitio para la cámara a cada lado de la cancha, cada 3 m a lo largo y a cuatro alturas: rayos desde el medio de la
  // cancha hacia la derecha y hacia la izquierda contra lo que es sólido del frontón y de su entorno —paredes, gradas, casas, la cubierta—,
  // no contra la gente, las redes ni lo transparente. Unos pocos rayos por imagen, para no dar un tirón al empezar; mientras no se ha
  // medido un tramo, sin límite, como antes)
  limCam() {
    const T = this.T, grp = this.court?.group; if (!T || !grp) return null;
    let L = this.camLim;
    if (!L) {
      // (en el trinquete, la pared derecha no cuenta: es de una sola cara, la de la cancha, y desde fuera no tapa —court.js, buildTrinquete—; la
      // cámara va detrás de ella, como la de la contracancha en el frontón. Contra ella, la de la salida y la del sorteo se quedaban dentro de
      // la cancha, encima de los pelotaris, y la de la chapa, en el suelo: el autor, 20 dic 2026, noche, «en el trinquete… es un horror»)
      const trq = this.court?.tipo === 'trinquete';
      const sol = []; grp.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isSprite) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || (m.transparent && (m.opacity ?? 1) < 0.95) || m.wireframe) return;
        let q = o; while (q && q !== grp) { if (!q.visible) return; q = q.parent; } if (/aim|ring|marca|sombra|shadow|estela|trail|bola|ball|^red$|net/i.test(o.name || '')) return; if (trq && o.name === 'pared-derecha') return; sol.push(o); });
      const ALT = [1.6, 3.4, 5.6, 8], Z = []; for (let z = 0; z <= COURT.L + 12; z += 3) Z.push(z);
      const der = Z.map(() => ALT.map(() => Infinity)), izq = Z.map(() => ALT.map(() => -Infinity)), cola = [];
      Z.forEach((z, i) => ALT.forEach((y, j) => { cola.push([i, j, 1], [i, j, -1]); }));
      const en = (z, y) => { const i = Math.max(0, Math.min(Z.length - 1, Math.round(z / 3))); let j = 0; for (let k = 1; k < ALT.length; k++) if (Math.abs(ALT[k] - y) < Math.abs(ALT[j] - y)) j = k;
        // (a esa altura y en los tramos de al lado: la cámara se mueve)
        let a = -Infinity, b = Infinity; for (const ii of [i - 1, i, i + 1]) { if (ii < 0 || ii >= Z.length) continue; a = Math.max(a, izq[ii][j]); b = Math.min(b, der[ii][j]); } return [a, Math.max(a + 0.5, b)]; };
      L = this.camLim = { en, sol, cola, der, izq, Z, ALT, rc: new T.Raycaster(), o: new T.Vector3(), d: new T.Vector3(), q: new T.Quaternion() };
    }
    if (L.cola.length) {
      grp.updateMatrixWorld(); grp.getWorldQuaternion(L.q);
      for (let n = 0; n < 6 && L.cola.length; n++) { const [i, j, s] = L.cola.shift(); grp.localToWorld(L.o.set(0, L.ALT[j], Math.max(0.5, L.Z[i]))); L.d.set(s, 0, 0).applyQuaternion(L.q); L.rc.set(L.o, L.d); L.rc.far = 40;
        // (lo pequeño —una silla, una mesa, un poste— no cuenta: la cámara pasa por encima o al lado; solo lo grande, una pared o una casa)
        const h = L.rc.intersectObjects(L.sol, false).find(x => { const g = x.object.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius * x.object.matrixWorld.getMaxScaleOnAxis() > 1.6; }); if (!h) continue;
        if (s > 0) L.der[i][j] = h.distance - 0.7; else L.izq[i][j] = -h.distance + 0.45; }
      if (!L.cola.length) L.sol = null;
    }
    return L;
  }
  // tu pelotari, siempre en cuadro (los planos de juego: el general y el de detrás). Donde la cámara no cabe detrás de él
  // (el cubierto y el trinquete: no pasa del rebote; el Labrit: no entra en la grada del fondo), `cabe` la subía, y con
  // el pelotari al fondo quedaba casi encima de él y mirando lejos: se salía entero por abajo y su golpe no se veía (el
  // autor, 19 nov 2026: «que podamos ver al personaje golpeando, que a día de hoy eso no funciona»). Ahora, si lo tiene
  // cerca, la cámara baja a un plano por encima del hombro (el campo se abre aparte: cercaK, en el fov) y, si aún no
  // cabe, mira más abajo hasta que sus pies quedan dentro. zP: a qué fondo está el pelotari que hay que ver; borde: hasta
  // dónde pueden bajar sus pies en la pantalla (0, el centro; 1, el borde de abajo). Devuelve a cuánto queda de él
  // (EL FRONTIS, SIEMPRE A LA VISTA —22 dic 2026; el autor, con una captura: «este es el plano de cámara que no me gusta, no quiero que cuando la
  // pelota vaya hacia atrás la cámara suba hasta un cenital del jugador, necesito que se vea el frontón para golpear»—. Al no caber más atrás, la
  // cámara subía lo que le faltaba y luego miraba hasta 60 grados hacia abajo para que cupieran los pies: solo se veía suelo. Ahora, cuanto más cerca
  // está de él, más BAJA —detrás de su cabeza, que queda por debajo del frontis—; mira hacia abajo lo justo para sus pies y nunca tanto que se
  // pierda el frontis hasta ALTO_FRONTIS metros; y si las dos cosas no caben, el campo se abre lo que falte: faltaFov, en grados)
  encuadra(p, l, zP, fov, borde, baja = true) {
    const d = p[2] - zP; this.faltaFov = 0; if (!(d > 0.3)) return d;
    if (baja) p[1] = Math.min(p[1], 2.3 + Math.max(0, d - 2.5) * 0.36 + Math.max(0, d - 6) * 0.62);
    const tf = Math.tan(fov * Math.PI / 360), D = Math.max(1, p[2] - l[2]), aL = Math.atan2(p[1] - l[1], D);
    const min = Math.atan2(p[1] - 0.05, d) - Math.atan(borde * tf), max = Math.atan(0.84 * tf) - Math.atan2(ALTO_FRONTIS - p[1], Math.max(4, p[2]));
    const a = Math.min(max, Math.max(min, aL)); if (min > max) this.faltaFov = Math.min(14, (min - max) * 180 / Math.PI * 1.15);
    if (Math.abs(a - aL) > 1e-5) l[1] = p[1] - D * Math.tan(a);
    return d;
  }
  // dónde empieza ese plano, en el mundo (el vuelo de la llegada acaba justo ahí): posición, a dónde mira y apertura
  introPose() {
    const [p, l] = this.introCam(0), g = this.court.group; g.updateMatrixWorld(true);
    return { pos: g.localToWorld(new this.T.Vector3(p[0], p[1], p[2])), look: g.localToWorld(new this.T.Vector3(l[0], l[1], l[2])),
      fov: (VENTANA.w < VENTANA.h ? CAM_JUEGO.fovP : CAM_JUEGO.fov) + (this.game.pairs || this.o.forcePairs ? 4 : 0) };
  }
  // ------------------------------------------------------------ la salida de los pelotaris
  // Como en los partidos de la tele: los pelotaris salen corriendo desde la contracancha, por el fondo, hasta su sitio
  // (primero los colorados del rival y al final tú); allí se vuelven hacia la cámara y la grada y saludan con el puño en
  // alto mientras el público aplaude. La cámara, baja: primero los ve venir desde delante y luego los coge de frente al
  // saludar. Después, el panel del partido. Se salta tocando la pantalla o con cualquier tecla
  // (CON JUECES, SIN ESTA CARRERA: la salida es la de la ceremonia, en fila con ellos —empiezaCere—, y antes salían dos veces: primero
  // corriendo a su sitio a saludar y, tras el panel, otra vez andando con los jueces al centro. El autor, 16 dic 2026: «no hace falta
  // que primero salgan los dos pelotaris hasta el centro de la cancha y saluden. Que el partido comience directamente con los pelotaris
  // saliendo con los jueces». Ahora esperan al fondo, cada uno donde empieza su sitio en la fila y ya de cara a ella —esperaFila—, y
  // de ahí arrancan con los jueces; sin «¡Salen los pelotaris!»: el panel va justo después de la llegada)
  preparaEntrada() {
    this.entra = null;
    if (this.habraFila()) { this.filaPend = true; this.esperaFila(); return; }
    if (navigator.webdriver && !window.__entrada) return;   // (en las pruebas automáticas, directamente al panel)
    const g = this.game, co = COURT.W / 2 + Math.min(1.6, (this.court.contra || 2.6) * 0.55), fondo = COURT.REBOTE - 2;
    const orden = (id) => (g.side(id) === 'rival' ? 0 : 2) + (/Mate$/.test(id) ? 1 : 0);
    const ids = g.ids.filter(id => g.players[id] && (this.o[id] || this.mateObjs?.[id])?.obj).sort((a, b) => orden(a) - orden(b));
    if (!ids.length) return;
    this.entra = { t: 0, go: false, salu: 0, ok: {}, run: ids.map((id, i) => {
      // (cada uno desde su sitio en la salida, uno al lado del otro: no salen todos del mismo punto)
      const P = g.players[id], fin = { x: P.x, z: P.z }, ini = { x: co + (i % 2) * 0.9, z: Math.min(fondo - i * 1.1, fin.z + 10 + i * 1.4) };
      P.x = ini.x; P.z = ini.z; P.speed = 0; P.vx = 0; P.vz = 0;
      return { id, ini, fin, sale: 0.2 + i * 0.55 }; }) };
    this.slide = {};   // (la figura aparece en la salida, sin deslizarse desde donde estaba)
  }
  // (¿habrá salida en fila con los jueces? La misma cuenta que vsThenPlay —presentación y sorteo— y tossChapa —la chapa en la cancha—)
  // (EN EL REY DE LA PISTA, SIN FILA —20 dic 2026, noche; el autor: «se quedan los jueces también por medio»—: la salida en fila la arranca
  // el sorteo de la chapa —tossChapa— y el rey no tiene sorteo, así que los jueces y los pelotaris se quedaban esperando la salida en la
  // fila, en medio de la cancha, todo el juego. Allí salen los pelotaris a su sitio, sin ceremonia, y los jueces siguen en sus sillas)
  habraFila() { const o = this.o; return this.game.mode === 'match' && !(o.rey && !globalThis.__reyFilaVieja) && !!this.juecesCere && !!o.vsImg && !o.autostart && !window.__autoWin && (!navigator.webdriver || !!window.__vs); }
  // (la fila de la salida: juez del 7, pelotari azul —y su compañero—, juez de la chapa, colorado; at(a, b): un punto a «a» metros hacia la
  // grada y «b» a lo largo de la fila, desde la chapa en cx, cz)
  filaCere(cx, cz) {
    const g = this.game, [dx, dz] = CERE.d, rx = -dz, rz = dx;
    const at = (a, b) => ({ x: cx + dx * a + rx * b, z: cz + dz * a + rz * b }), azul = this.cols.you === 'azul' ? 'you' : 'rival';
    const sitio = {}, ids = g.ids.filter(id => g.players[id] && (this.o[id] || this.mateObjs?.[id])?.obj), deAzul = (id) => g.side(id) === g.side(azul);
    const fila = ['J7', ...ids.filter(deAzul).sort((a, b) => /Mate$/.test(a) - /Mate$/.test(b)), 'J4', ...ids.filter(id => !deAzul(id)).sort((a, b) => /Mate$/.test(a) - /Mate$/.test(b))];
    fila.forEach((k, i) => { sitio[k] = (i - (fila.length - 1) / 2) * CERE.sep; });
    return { at, sitio, ids };
  }
  // (los pelotaris, esperando donde arranca la fila —a CERE.fila metros de su sitio, hacia el fondo—, quietos y de cara a su camino; y los
  // dos jueces con ellos, cada uno en su sitio de la fila. Hasta la salida: filaPend, que también la vuelve a poner si el panel rehace el
  // partido —newGame, al cambiar el nivel o los tantos—: el autor, 16 dic 2026, con su captura de la elección de material, «están los
  // pelotaris como en el frontón y luego lo que hacen es salir otra vez con los jueces»)
  esperaFila() {
    const g = this.game, { at, sitio, ids } = this.filaCere(CERE.x, CERE.z), [dx, dz] = CERE.d, yaw = Math.atan2(dx, dz);
    for (const id of ids) { const P = g.players[id], p = at(0, sitio[id]), d0 = at(0, sitio[id] + CERE.fila); if (!P) continue;
      P.x = d0.x; P.z = d0.z; P.speed = 0; P.vx = 0; P.vz = 0; P.yaw = Math.atan2(p.x - d0.x, p.z - d0.z); P.yawV = 0; }
    this.slide = {};   // (la figura aparece ahí, sin deslizarse desde donde estaba)
    const juez = (k) => ({ ...at(0, sitio[k]), yaw, desde: at(0, sitio[k] + CERE.fila) });
    try { this.juecesCere?.('espera', [juez('J4'), juez('J7')]); } catch (e) { /* sin jueces que colocar */ }
  }
  saleEntrada(despues) {
    const E = this.entra; if (!E) { despues(); return; }
    E.go = true; E.despues = despues; this.camInit = false; this.hud.controls(false); this.hud.root.classList.add('sale');
    // (los dos, cada uno en su bloque de color y con su pueblo, y el VS en medio: hud.call, extra.vs)
    const quien = (sd) => { const l = this.label(sd), m = l.match(/^(.*?)\s*\(([^)]*)\)\s*$/); return [m ? m[1] : l, m ? m[2] : '', this.cols[sd]]; };
    this.hud.call((this.txt.entra || TEXT.es.entra)[0], `${this.label('you')} · ${this.label('rival')}`, '', 3.2, { vs: [quien('you'), quien('rival')] });
    this.audio.mood(0.5, 0.6);
    const salta = (e) => { if (e.type === 'keydown' && ['shift', 'control', 'alt', 'meta'].includes(e.key.toLowerCase())) return; this.finEntrada(); };
    addEventListener('pointerdown', salta, true); addEventListener('keydown', salta, true);
    this.saltaOff = () => { removeEventListener('pointerdown', salta, true); removeEventListener('keydown', salta, true); this.saltaOff = null; };
  }
  pasoEntrada(dt) {
    const E = this.entra, g = this.game; E.t += dt; let todos = true;
    for (const R of E.run) {
      const P = g.players[R.id]; if (!P) continue;
      // (arranca, corre a unos 5 m/s y frena al llegar: la distancia recorrida, con una curva suave de principio a fin)
      const dx = R.fin.x - R.ini.x, dz = R.fin.z - R.ini.z, d = Math.hypot(dx, dz) || 1, T = d / 5.2 * 1.25;
      const u = Math.max(0, Math.min(1, (E.t - R.sale) / T)), s = d * u * u * (3 - 2 * u), v = u > 0 && u < 1 ? d / T * 6 * u * (1 - u) : 0;
      P.x = R.ini.x + dx * s / d; P.z = R.ini.z + dz * s / d; P.vx = dx / d * v; P.vz = dz / d * v; P.speed = v;
      if (u >= 1) E.ok[R.id] = true; else todos = false;
    }
    // todos en su sitio: el saludo y el aplauso de la grada; a los dos segundos y medio, el panel
    if (todos && !E.salu) { E.salu = E.t; this.audio.aplauso(0.75, 3.2); this.o.onEvent?.({ type: 'entrada' }); if (this.game.mode === 'match') this.hinchada.entrada(); }
    if ((E.salu && E.t - E.salu > 2.6) || E.t > 12) this.finEntrada();
  }
  finEntrada() {
    const E = this.entra; if (!E) return;
    this.entra = null; this.saltaOff?.(); this.hud.root.classList.remove('sale');
    for (const R of E.run) { const P = this.game.players[R.id]; if (P) { P.x = R.fin.x; P.z = R.fin.z; P.speed = 0; P.vx = 0; P.vz = 0; } }
    this.camInit = false; this.t0 = this.t;
    if (this.active) E.despues?.();
  }
  // los dos planos de la salida, en las medidas de la cancha: desde delante, junto a la pared izquierda y a la altura de
  // una persona, siguiéndolos mientras llegan; y, al saludar, de frente y cerca
  camEntrada() {
    const E = this.entra, g = this.game, P = E.run.map(R => g.players[R.id]).filter(Boolean), n = P.length || 1;
    const mx = P.reduce((a, q) => a + q.x, 0) / n, mz = P.reduce((a, q) => a + q.z, 0) / n, z0 = Math.min(...E.run.map(R => R.fin.z));
    // (al saludar, la cámara se va acercando despacio, metro y medio en dos segundos y medio)
    const ac = E.salu ? Math.min(1.5, (E.t - E.salu) * 0.6) : 0;
    const r = E.salu ? [[mx - 0.6, 1.7 - ac * 0.1, Math.max(1.5, z0 - 4.8 + ac)], [mx, 1.35, mz]] : [[-COURT.W / 2 + 1.4, 1.6, Math.max(2, z0 - 7)], [mx, 1.1, mz]];
    this.cabe(r[0], r[1]); return r;
  }
  // (los charcos, algo más pequeños tras cada tanto: charcos.js, quedaAgua. Nunca con la pelota en juego: la cuenta de dónde va a botar tiene que valer hasta el final)
  secaCharcos() { const L = this.o.cond?.charcos, s = this.game?.score; if (!L?.length || !this.court) return; this.agua = quedaAgua((s?.you || 0) + (s?.rival || 0), this.o.target || 22); FEEL.agua = this.agua; this.court.ponCharcos(L, this.agua, this.o.cielo); }
  // la física del partido: la del frontón por la de la pelota que está en juego
  applyFeel() {
    const f = this.feel = courtFeel(this.o.cond || {}, this.lang), B = siente(this.bola), H = HERRAMIENTAS[this.herrDe()];
    f.front *= B.front * H.front; f.floor *= B.floor * H.floor; f.run *= B.run; f.linea = this.court?.look?.lineaLado; f.escalon = this.court?.look?.escalon; f.suelto = this.court?.suelto; f.agua = this.agua ?? 1; setFeel(f); if (this.game) this.game.viva = this.bola?.viva ?? 0.5;
  }
  // (la modalidad que vale en este partido: la elegida, solo en el trinquete y no en los retos ni en los campeonatos, que
  // son a mano, como el Torneo de Trinquete; si no, a mano)
  herrDe() { return this.court?.tipo === 'trinquete' && !this.o.reto && !this.o.fixedLevel ? this.herr : 'mano'; }

  // ------------------------------------------------------------ el material (material.js)
  // El cestaño: las pelotas de cada lado. Sin elección (el partido que empieza solo, el peloteo, las pruebas), cada uno
  // las suyas por cómo juega; el rival, por su estilo, y tú, una de cada punta
  cestaPorDefecto() {
    const n = POR_LADO(this.pairs), lot = this.lote = lote(((this.o.seed || 7) * 13 + 5) >>> 0);
    const rv = elige(lot, n, perfil(this.o.rivalStats));
    this.ponCesta(elige(lot, n, 'mixto', new Set(rv.map(b => b.n))), rv);
  }
  ponCesta(tuyas, delRival) {
    const media = (L) => [...L].sort((a, b) => Math.abs(a.viva - 0.5) - Math.abs(b.viva - 0.5))[0];
    this.cesta = { you: tuyas, rival: delRival }; this.bolaTuya = media(tuyas); this.bolaDos = media(delRival); this.bola = this.bolaTuya; this.applyFeel(); this.pintaBolas();
  }
  // la elección antes del partido (el reglamento: cada pelotari elige 2 del lote de 10; por parejas, 3 cada pareja). El
  // sorteo dice quién elige antes; el rival, por su estilo. Tú, con tres botones: cómo las quieres (de todo, las más vivas
  // o las más pesadas) y el juego coge las de ese tipo que quedan libres; debajo, cuáles son. (Antes, el lote entero en
  // diez casillas, que costaba entender; luego, un desplegable, que en el iPhone dejaba la pantalla movida al cerrarse y
  // el toque en «Al cestaño» caía fuera: no se pasaba de aquí. El botón, siempre a la vista al pie de la tarjeta)
  eleccion() {
    return new Promise(res => {
      const t = this.txt.mat || TEXT.es.mat, n = POR_LADO(this.pairs), lot = this.lote = lote(((Date.now() % 1e6) * 13 + 5) >>> 0);
      const estilo = perfil(this.o.rivalStats), tuPrimero = Math.random() < 0.5, rn = this.nomLimpio('rival');
      let rv = tuPrimero ? [] : elige(lot, n, estilo), mio = 'mixto', mias = [];
      const icono = (b) => bolaSVG(clase(b) === 'viva' ? verdeDe('#ff7ac8') : clase(b) === 'pesada' ? '#7fb2ff' : verdeDe('#c9b2ff'));
      // (el orden, de arriba abajo y de izquierda a derecha: quién elige y qué se elige; luego lo que llevas tú y lo del
      // rival, juntos, que es lo que se compara; y a la derecha cómo las quieres y el botón. El autor, 26 nov: «hay bloques
      // cuando pone elige tu material que no está bien jerarquizado»; antes «Tus pelotas» encabezaba los tres botones, y
      // las tuyas y las del rival iban sueltas, en letra pequeña, cada una en una columna)
      const chip = (b, peq) => `<span class="pel-mchip${peq ? ' peq' : ''}">${icono(b)}<span><b>Nº ${b.n}</b><small>${t.kinds[clase(b)]} · ${pesoTxt(b)}</small></span></span>`;
      // (30 nov 2026, el autor, con su captura: «este tipo de pantallas todavía conservan estilos que hay que adaptar a la nueva
      // identidad visual, siempre aprovechando la pantalla de cada dispositivo». Como el resumen del partido: la cabecera
      // suelta y tres bloques, cada uno con su color —tus pelotas, rosa; las del rival, azul; cómo las quieres y el botón,
      // lila—; ui/sinCajas.css, apartado 30)
      const p = this.hud.panel(`<button class="pel-cerrar" data-mat-x aria-label="${esc(this.txt.exit || TEXT.es.exit)}">${CERRAR}</button><div class="mt-cab"><p class="mt-k">${tuPrimero ? t.first : t.second(rn)}</p><h2>${t.title}</h2><p class="mt-lead">${t.sub(n)}</p></div>
        <div class="mt-b mt-tuyas"><span class="mt-l">${t.tuyas}</span><div class="pel-mchips" data-mat-tuyas></div></div>
        <div class="mt-b mt-rv"><span class="mt-l">${t.rival}</span><div class="pel-mchips" data-mat-rv></div></div>
        <div class="mt-b mt-elige"><span class="mt-l">${t.como || TEXT.es.mat.como}</span><div class="pel-mseg" role="radiogroup">${['mixto', 'pegador', 'manos'].map(k => `<button type="button" role="radio" data-mat-k="${k}" aria-checked="${k === 'mixto'}">${esc((t.cortos || TEXT.es.mat.cortos)[k])}</button>`).join('')}</div>
          <p class="mt-que" data-mat-what></p><div class="pel-row pel-mgo"><button class="pel-go" data-mat-go>${t.go}</button></div></div>`);
      p.querySelector('.pel-card')?.classList.add('pel-matcard');
      // (detrás de la tarjeta, la escena de verdad: los dos pelotaris delante del frontis con la caja de las pelotas entre
      // los dos, como en la foto del autor; cestano3d.js. Las que se eligen suben y se encienden con el color de cada uno.
      // Hecha el 17 de noviembre y sin conectar hasta el 22: la tarjeta, abajo y compacta, con la escena a la vista)
      const azul = this.cols.you === 'azul' ? 'you' : 'rival', rojo = azul === 'you' ? 'rival' : 'you';
      const marca = () => this.cestano?.marca(azul === 'you' ? mias : rv, azul === 'you' ? rv : mias);
      // (el autor, 25 nov 2026: «elimina la escena de elección de pelotas… la escena, no la elección»: queda la tarjeta para
      // elegir, sin la escena de la caja detrás)
      if (ESCENA_CESTANO) import('./cestano3d.js').then(({ Cestano3D }) => {
        if (!this.active || this.hud.panelEl !== p || this.cestano) return;
        try { this.cestano = new Cestano3D({ T: this.T, grp: this.court.group, cam: this.cam, azul: this.o[azul], rojo: this.o[rojo], lote: lot }); p.classList.add('con-cestano'); marca(); }
        catch (err) { console.warn('cestaño', err); this.cestano = null; }
      }).catch((err) => console.warn('cestaño', err));
      const pinta = () => {
        mias = elige(lot, n, mio, new Set(rv.map(b => b.n)));
        p.querySelector('[data-mat-tuyas]').innerHTML = mias.map(b => chip(b)).join('');
        p.querySelector('[data-mat-what]').textContent = t.que[mio];
        p.querySelector('[data-mat-rv]').innerHTML = rv.length ? rv.map(b => chip(b, true)).join('') : `<small class="mt-luego">${esc(t.luego || TEXT.es.mat.luego)}</small>`;
        marca();
      };
      let hecho = false;
      const vale = () => {
        if (hecho) return; hecho = true;
        if (!rv.length) rv = elige(lot, n, estilo, new Set(mias.map(x => x.n)));
        pinta(); this.ponCesta(mias, rv);
        setTimeout(() => { this.quitaCestano(); if (this.active) { this.hud.closePanel(); res(); } }, tuPrimero ? 1300 : 700);   // (lo que elige el rival, un momento a la vista; y las tuyas, encendidas en la caja)
      };
      tap(p, (b) => {
        if (b.dataset.matK) { mio = b.dataset.matK; for (const x of p.querySelectorAll('[data-mat-k]')) x.setAttribute('aria-checked', String(x === b)); pinta(); this.audio.ui?.('tick'); return; }
        if (b.hasAttribute('data-mat-go')) vale();
        if (b.hasAttribute('data-mat-x') && !hecho) { hecho = true; this.quitaCestano(); this.exit(true, true); }   // (un paso atrás, como «Ahora no»)
      });
      // (y por si el toque no llega entero al botón, también con su clic; pero no el que el móvil manda justo después del
      // toque de «¡A jugar!», que caía aquí mismo y se saltaba la elección)
      const desde = performance.now(); p.querySelector('[data-mat-go]').addEventListener('click', () => { if (performance.now() - desde > 600) vale(); });
      pinta();
    });
  }
  // (fuera la caja: la cámara vuelve a la del partido)
  quitaCestano() { if (!this.cestano) return; try { this.cestano.dispose(); } catch (e) { /* ya no está */ } this.cestano = null; this.camInit = false; }
  // la pelota de cada saque: la elige quien saca. Tú, la tuya (la que dejaste o la que cambies antes de sacar); el rival,
  // por cómo va el partido
  bolaDelSaque() {
    const g = this.game, c = this.cesta; if (!g || !c) return;
    const sd = g.side(g.serverP?.() || g.server);
    if (sd === 'rival' && this.dos) this.bola = this.bolaDos || c.rival[0];   // (uno contra uno: la suya, la que dejó o la que cambie con su móvil)
    else if (sd === 'rival') { const sc = g.score || { you: 0, rival: 0 }, b = saqueRival(c.rival, perfil(this.o.rivalStats), sc.rival || 0, sc.you || 0);
      this.bola = b; }   // (sin aviso escrito: la pelota con la que saca se ve en el botón de la pelota)
    else this.bola = this.bolaTuya;
    this.applyFeel(); this.pintaBolas();
  }
  // cambiar de pelota (tecla B o tocando el cestaño): solo antes de sacar tú
  // (Y SOLO MIENTRAS ESPERAS PARA SACAR —24 dic 2026; el autor: «la elección de material solo es cuando sacamos. No quiero que esté todo el rato ahí el
  // icono de la pelota, solo cuando vamos a sacar»—: en cuanto arrancas la carrera del saque ya está elegida y el botón se va; antes seguía a la vista
  // durante la carrera y hasta el golpe)
  // (sd: de quién; en el uno contra uno, el segundo cambia la suya con su móvil cuando saca él)
  puedesCambiar(sd = 'you') { const g = this.game; return !!g && g.phase === 'serveWait' && !g.runUp && g.side(g.serverP?.() || g.server) === sd && !g.rally; }
  cambiaBola(n = null, sd = 'you') {
    if (!this.puedesCambiar(sd) || !this.cesta) return;
    if (this.online && !this.online.sede) { this.online.pide('bola'); this.audio.ui?.('tick'); return; }   // (el invitado se la pide al que lleva el partido; vuelve en la foto siguiente)
    const k = sd === 'you' ? 'bolaTuya' : 'bolaDos', L = this.cesta[sd], i = L.indexOf(this[k]), b = n != null ? L.find(x => x.n === n) : L[(i + 1) % L.length];
    if (!b) return; this[k] = this.bola = b; this.applyFeel(); this.pintaBolas();
    this.audio.ui?.('tick');
  }
  pintaBolas() {
    if (!this.hud?.bolas || !this.cesta) return;
    const t = this.txt.mat || TEXT.es.mat, mio = this.puedesCambiar();
    this.hud.bolas(mio ? this.cesta.you : [this.bola], this.bola, mio, (b) => [t.kinds[clase(b)], pesoTxt(b)], mio ? (this.touch ? t.changeTouch : t.change) : t.cesta);
  }
  newGame() {
    this.finPl = null; this.finE = null; this.alAcabarHecho = false; this.manosHecho = false; this.sumado = null;   // (y en la revancha, también se dan la mano)
    this.hud?.root?.classList.remove('final'); this.hud?.quitaFin?.(true); this.callada = false; this.rachas = null; this.hl = []; this.hlN = 0; this.hlCola = null; this.hlTodos = null; this.hud?.setRacha?.('', '');   // (las rachas, de cero)
    this.com = new Comentarios(this.lang); this.com.sinMano = this.herrDe() !== 'mano'; this.com.noche = !!this.o.cond?.noche; this.com.tiene = tiene; this.forma = { mano: { you: [], rival: [] }, fallo: { you: [], rival: [] }, err: { you: 0, rival: 0 }, cort: { you: 0, rival: 0 }, ados: {}, perf: {}, lado: { you: '', rival: '' } }; this.comIni = false; this.finO = null; if (this.voz) this.voz.oidas = null; this.comP = null; this.comPre = false; this.comBienv = false; this.comLleg = false; this.vocesC = null; this.mpLider = null; this.escapo = false; this.mitadDicha = false; this.voz?.calla(); this.hud?.comenta?.(null);   // (los comentarios del partido: comenta.js)
    const o = this.o;
    this.cestaPorDefecto();
    const M = this.pairs ? this.mateObjs : null;
    this.game = new PelotaGame({ mode: o.mode || 'match', target: o.target, level: this.level, seed: o.seed, autoplay: o.autoplay, dos: o.dos, rivalStats: o.rivalStats, youStats: o.youStats,
      pairs: !!M, youRole: this.role, youMateStats: M?.youMate.stats, rivalMateStats: M?.rivalMate.stats, cuatro: this.cuatro && !M, camara: !!o.camara, reto: o.reto, herr: this.herrDe(), saqueLibre: !!o.rey, manos: this.herrDe() === 'mano' && !o.rey ? o.manos : null, forma: o.forma,
      // (entre dos personas, los dos diestros, como tú: zurdo o no se saca del nombre, y a un amigo le cambiaba los golpes según cómo se llamara)
      rivalZurdo: !o.dos && (() => { try { const rn = splitName(this.names.rival); return !!pelotariArq(o.rivalStats || {}, rn.name, rn.town || o.town || '', false).zurdo; } catch (e) { return false; } })(),
      // (el golpe estrella de tu pelotari, el de su carta: el súper golpe, game.js SUPER)
      estrellaYo: (() => { try { const yn = splitName(this.names.you); return pelotariArq(o.youStats || {}, yn.name, yn.town || o.you?.town || o.town || '', true).estrella; } catch (e) { return 'largo'; } })() });
    // (el pelotari saca como en la tele —bota dos veces y corre tres o cuatro pasos—: game.js, RITO_SAQUE y SERVE_FROM. Desde el 9 dic
    // 2026, todos, también los de estilo explorador de Herrizherri; el autor: «aplica todas las modificaciones… al otro juego…
    // quitando todas las modificaciones que hemos hecho en el personaje». Los brazos y la pelota del ritual los mueve el cuerpo con
    // sus cuentas —glbChar.js, lleva y bota—, no con animaciones del cuerpo nuevo: conRito)
    this.game.ritoDe = (id) => this.conRito(id);
    this.game.conMano = () => /L$/.test(this.preparaba('you') || this.armaDe?.you || '') ? 'i' : 'd';   // (con qué mano le vas a dar: la del gesto que vienes armando. Para la cuenta de tus manos, manos.js)
    if (this.online) this.game.descansos = { you: 0, rival: 0 };   // (a distancia, sin descansos: tendrían que esperar los dos)
    // (el ritual del saque del que ha perdido el tanto —game.js, RITO_PIERDE—: mano a mano, sin herramienta; si no, el pase del juez y
    // los botes del que saca)
    this.game.ritoPierde = () => { const g = this.game; return g.mode === 'match' && !g.pairs && !ALCANCE[this.herrK] && this.conRito(g.serverP()) && this.conRito(g.quienBota()); };
    this.herrK = this.herrDe();   // (la herramienta en la mano de cada pelotari: se pone en el bucle, cuando su figura está cargada)
    this.court.setCuatro?.(!!this.game.cuatro, this.game.reto === 'dejada' ? RETOS.dejada.z : null);   // (las rayas de lo que se juega: la del 4 y medio, solo en el Cuatro y Medio; la del 2, solo en el reto de dejadas)
    this.secaCharcos();   // (los charcos, al empezar, enteros)
    this.rec = null; this.repAt = 0; this.botPend = null;
    for (const m of Object.values(this.mateObjs || {})) if (m.obj) m.obj.visible = !!M;
    this.hud.setNames?.(this.label('you'), this.label('rival'));
    this.hud.fichas(o.mode !== 'rally' && !this.dos);   // (entre dos personas, sin fichas: la edad, la altura y los títulos son inventados, y ahí hay alguien de verdad)
    // (el punto de quién saca, apagado hasta que se sabe: en el partido, cuando cae la chapa; en el peloteo, al empezar. El autor,
    // 16 dic 2026: «cuando entramos en el juego, el punto que indica quién saca está desde el principio»)
    this.saqueVisto = false;
    // (EL REY DE LA PISTA, reyPista.js: la fila, las coronas y quién entra; el marcador lleva las coronas de los dos de la cancha)
    this.rey = null; this.reyPend = null; this.reyFin();
    if (o.rey?.rivales?.length && this.game.mode === 'match') this.rey = new ReyPista({ tu: { nombre: this.names.you, stats: o.youStats }, rivales: o.rey.rivales, meta: this.game.target });
    this.hud.setScore(0, 0, this.srv(), o.mode === 'rally' ? this.txt.rally(this.game.target) : this.aCuanto());
    // (cuartos, semifinal o final, en grande solo antes del partido —«Preparando el frontón» y la presentación—, no en el marcador: el
    // autor, 16 dic 2026, «Que salga en grande solo en las fichas anteriores no en esta»)
    if (o.mode === 'rally') this.hud.setScore(0, '', this.srv(), this.txt.rally(this.game.target));
    if (this.game.reto) this.retoMarcador();
    this.dianaPon();
    this.lastSwing = { you: 0, rival: 0, youMate: 0, rivalMate: 0 };
    if (this.filaPend) this.esperaFila();   // (el panel rehace el partido: siguen esperando al fondo la salida en fila)
  }
  // el nombre de cada lado: el pelotari o, por parejas, los dos
  // (por parejas, siempre primero el delantero y luego el zaguero; el autor, 30 nov 2026: «el de adelante es el delantero y el
  // de la parte de atrás es el zaguero». Si juegas de zaguero, tu compañero va delante)
  label(sd) { const m = this.pairs && this.mateObjs?.[sd + 'Mate']; return !m ? this.names[sd] : sd === 'you' && this.role === 'zaguero' ? `${m.name} · ${this.names[sd]}` : `${this.names[sd]} · ${m.name}`; }
  labels() { return [this.label('you'), this.label('rival')]; }
  // el nombre sin el pueblo entre paréntesis y las temporadas de cada lado (la presentación y el sorteo de la chapa)
  nomLimpio(sd) { return this.label(sd).replace(/\s*\([^)]*\)/g, ''); }
  // (las temporadas de cada uno ya no se enseñan: viste de colorado quien debutó antes, pero no hace falta decirlo ni
  // poner «debutante». Siguen decidiendo los colores, fronton.js)
  tempDe() { return ''; }

  // ------------------------------------------------------------ retos (rules.js RETOS; la lógica, en game.js)
  retoTxt() { return this.txt.reto || TEXT.es.reto; }
  /** Lo que cuelga del centro del marcador durante el reto: qué ejercicio es (las vidas o la pelota que va, a la derecha: una sola vez) */
  retoLabel() { const g = this.game; return g?.reto ? this.retoTxt().name[g.reto] : ''; }
  /** El lado derecho del marcador en el reto (donde va el rival en un partido): las vidas o la pelota que va, «3/10» */
  retoLado() { const g = this.game, L = this.retoTxt().lado; return g.reto === 'peloteo' ? [L.peloteo, g.retoN.vidas] : [L.otro, `${Math.min(g.retoN.tiros + (g.phase === 'end' ? 0 : 1), g.target)}/${g.target}`]; }
  /** El marcador del reto: lo que llevas a la izquierda, las vidas o la pelota a la derecha y el reto en medio */
  // (la cara de cada pelotari en su aro del marcador: la misma figura que en el rótulo del tanto)
  caraMarcador({ id, side, name }) {
    const c = this._caras ||= {}, k = `${id}|${name}|${this.cols[side]}`;
    return c[k] ??= !name ? '' : estiloElegido() === 'nuevo' ? `<img src="${figuraDe(this.cols[side] === 'rojo' ? 'rojo' : 'azul', splitName(name).name, id === 'you')}" alt="" draggable="false" data-aro>` : this.o.vsImg?.fig?.(splitName(name).name, this.cols[side]) || '';
  }
  retoMarcador() { const g = this.game, [n, v] = this.retoLado(); this.hud.setNames?.(this.label('you'), n); this.hud.setScore(g.retoValor(), v, this.srv(), this.retoLabel()); }
  srv() { return this.saqueVisto ? this.game.server : null; }
  saqueSabido() { this.saqueVisto = true; this.hud.saque?.(this.game.server); }
  /** Las metas de las estrellas, en una línea: «★ 3 · ★★ 5 · ★★★ 7 dianas» */
  retoMetas(k) { const E = RETOS[k].estrellas, u = this.retoTxt().unidad[k]; return `${E.map((n, i) => `${'★'.repeat(i + 1)} ${n}`).join(' · ')} ${u}`; }
  /** El aro de la diana en el frontis: un anillo amarillo con el centro rosa, que se pone donde diga el juego */
  dianaPon() {
    const g = this.game, T = this.T, G = this.court?.group;
    if (!g?.diana || !T || !G) { if (this.diana) this.diana.visible = false; return; }
    if (!this.diana) {
      const r = g.diana.r, o = new T.Group(), mat = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, toneMapped: false, fog: false });
      o.add(new T.Mesh(new T.RingGeometry(r * 0.84, r, 56), mat('#ffd166', 0.95)));
      o.add(new T.Mesh(new T.RingGeometry(r * 0.46, r * 0.56, 48), mat('#ffffff', 0.7)));
      o.add(new T.Mesh(new T.CircleGeometry(r * 0.2, 32), mat(verdeDe('#ff2bd6'), 0.9)));
      o.add(new T.Mesh(new T.CircleGeometry(r * 0.84, 48), mat('#ffd166', 0.12)));
      o.renderOrder = 6; o.traverse(m => { if (m.isMesh) m.renderOrder = 6; });
      G.add(o); this.diana = o;
    }
    this.diana.position.set(g.diana.x, g.diana.y, 0.05); this.diana.visible = true; this.dianaT = 0;
  }
  dianaQuita() { const d = this.diana; if (!d) return; d.parent?.remove(d); d.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); this.diana = null; }

  // ------------------------------------------------------------ el rey de la pista (reyPista.js)
  /** «a 12 tantos» o, en el rey de la pista, «a 5 coronas» */
  aCuanto(n = this.game.target) { return this.o.rey ? reyTxt(this.lang).a(n) : this.txt.to(n); }
  /** A cuántos tantos (o coronas) se juega con cada duración */
  tantosCon(k) { return this.o.rey ? coronasDe(k) : tantosDe(this.o.tBase ?? 5, k); }
  /** Cantado un tanto: la cuenta de coronas y, si el juego sigue, la rotación para dentro de un momento (reyRota) */
  reyTanto(e) {
    const R = this.rey; if (!R || R.campeon != null) return;
    const res = R.trasDuelo(e.winner);
    // (cuando ya se ha ido el rótulo del tanto, que sale en el mismo sitio; y hasta que acabe, el motor no pasa al saque: así el
    // «tanto de partido» y lo que se dice del saque salen después, con el rival y el marcador ya cambiados)
    if (!e.final) { this.reyPend = { res, t: this.t + 2.9 }; this.game.retiene = true; }
  }
  /** La rotación, entre tanto y tanto, con el juego parado: la tarjeta con lo que ha pasado, el rival nuevo en la cancha —su figura,
   *  sus cualidades, su nombre en el marcador— y las coronas de los dos. Si mientras esperabas alguien ha llegado a la meta, el juego
   *  se acaba: el campeón sale a la cancha y el partido termina como cualquier otro, con su despedida y su resumen. */
  reyRota() {
    const P = this.reyPend, R = this.rey, g = this.game; this.reyPend = null;
    if (!P || !R || !this.active || g.phase === 'end') { if (g) g.retiene = false; return; }
    const res = P.res, j = R.jugadores[R.rival], rapido = navigator.webdriver && !window.__reyLento;
    const dura = rapido ? 500 : res.campeon != null ? 4200 : res.ganaste ? 2000 : 3600, t0 = performance.now();
    this.rotando = true; this.paused = true; this.resetStick?.(); this.input.charge = null;
    this.hud.rey(R.tarjeta(res, this.lang));
    // (las coronas de los dos de la cancha, ya en el marcador: lo que dice la tarjeta y lo que se ve arriba, lo mismo)
    g.score.you = R.coronas[0]; g.score.rival = R.coronas[R.rival]; this.hud.setScore(g.score.you, g.score.rival, this.srv());
    const espera = (ms) => new Promise(r => { const id = setTimeout(r, Math.max(0, ms)); (this.reyTimers ||= []).push(id); });
    const cambio = res.cambia ? Promise.race([this.reyCambia(j, res), espera(6000)]) : Promise.resolve();
    cambio.catch(e => console.warn('rey de la pista', e)).then(() => espera(dura - (performance.now() - t0))).then(() => {
      if (!this.active || this.game !== g) return;
      try { this.o.onEvent?.({ type: 'reyMarca', you: g.score.you, rival: g.score.rival }); } catch (e) { /* nada */ }
      if (res.campeon != null) {   // (alguien ha juntado las coronas mientras esperabas: se acabó; game.js lo da por terminado al acabar la pausa del tanto)
        this.hud.root.classList.add('final'); this.lastFinal = true;
        const T = reyTxt(this.lang), titulo = T.campeon(splitName(j.nombre).name || j.nombre), frase = T.con(T.coronas(R.coronas[R.rival])); this.hud.fin({ titulo, frase, dicho: `${titulo} ${frase}`, gana: { col: this.cols.rival } }, 5);
      }
      this.reyFin();
      // (si mientras tanto se ha abierto el menú de la pausa, sigue en pausa: la quita él al cerrarse)
      if (this.hud.menuEl?.classList.contains('on')) this.menuPausa = true; else if (!this.hud.panelEl && !this.fichaOpen) this.paused = false;
    });
  }
  /** Fuera la tarjeta de la rotación y sus esperas */
  reyFin() { for (const id of this.reyTimers || []) clearTimeout(id); this.reyTimers = []; this.rotando = false; this.hud?.rey?.(null); if (this.game && !this.reyPend) this.game.retiene = false; }
  /** Entra otro rival: su nombre, sus cualidades y su voz en todo lo que el partido sabe de él; la figura la cambia quien monta el
   *  partido (game/fronton.js, 'reyCambia') y avisa con hecho() cuando ya está en la cancha */
  reyCambia(j, res) {
    const g = this.game, rn = splitName(j.nombre);
    this.names.rival = j.nombre; if (this.o.rival) { this.o.rival.name = j.nombre; this.o.rival.girl = !!j.girl; }
    this.o.rivalStats = j.stats;
    let zurdo = false; try { zurdo = !!pelotariArq(j.stats || {}, rn.name, rn.town || this.o.town || '', false).zurdo; } catch (e) { /* diestro */ }
    g.cambiaRival(j.stats, zurdo, res?.ganaste ? 0 : 0.12 * (res?.espera || 0));   // (si vuelves de la fila, algo descansado)
    this.hud.setNames?.(this.label('you'), this.label('rival'));
    if (this.vocesC && !this.pairs) { this.vocesC.rival = pelotariId(rn.name); this.vocesC.rivalP = pelotariVoz(rn.name, rn.town || this.o.town || ''); this.vocesC.zurdo = zurdo; }
    if (this.com?.chica) this.com.chica.rival = !!j.girl;
    if (this.forma) { this.forma.mano.rival = []; this.forma.fallo.rival = []; this.forma.err.rival = 0; this.forma.cort.rival = 0; this.forma.lado.rival = ''; }
    // (y tu botillero, a leer de cero: lo que pasó con el que sale no vale para el que entra)
    this.malos = 0; this.buenos = 0; this.peorDif = 0; g.leido = []; this.apM = {}; this.dichosBot = new Set();
    // (los mejores tantos del final se repiten con las figuras que hay en la cancha: los jugados contra el que sale, fuera)
    this.hl = []; this.hlN = 0;
    // (las rachas: la del que sale no la hereda el que entra, ni lo que le llevabas de desventaja; la tuya sigue)
    if (this.rachas) { const Rc = this.rachas; Rc.peor = { you: 0, rival: 0 }; Rc.igualo = {}; Rc.remonto = {}; if (Rc.lado === 'rival') { Rc.n = 0; Rc.lado = null; this.hud.setRacha?.('', ''); } }
    // (y con la figura nueva ya en la cancha, sus huesos: los guardados eran los del que sale —olvidaFigura—)
    const listo = (ok) => () => { this.olvidaFigura('rival'); ok(); };
    return new Promise((ok) => { try { if (this.o.onEvent) this.o.onEvent({ type: 'reyCambia', nombre: j.nombre, hecho: listo(ok) }); else listo(ok)(); } catch (e) { console.warn('rey de la pista: rival', e); listo(ok)(); } });
  }
  /** Olvida los huesos guardados de la figura de un lado (el brazo del pase, la palma, los pies del bote, la mano del apretón). EL PASE DEL
   *  REY DE LA PISTA (20 dic 2026, noche; el autor: «el paso de pelota para sacar no está bien»): al entrar otro rival se seguían usando los
   *  huesos del que había salido, ya fuera de la cancha: el brazo del nuevo no hacía el balanceo del pase y la pelota, que va en la palma,
   *  salía de donde se había quedado la mano del anterior. */
  olvidaFigura(who) {
    if (globalThis.__huesosViejos) return;   // (las pruebas: como antes, para comparar —tools/prueba-fijos.mjs—)
    for (const k of ['manoB', 'piesB', 'paseB']) if (this[k]) delete this[k][who];
    if (this.huesosMano) { delete this.huesosMano[who + 'L']; delete this.huesosMano[who + 'R']; }
    this.boteS = null;
  }

  // ------------------------------------------------------------ paneles
  intro() {
    const t = this.txt, g = this.game, L = t.levels || TEXT.es.levels;
    this.hud.root?.classList.toggle('con-diana', g.reto === 'diana'); this.hud.reto?.(!!g.reto);
    this.saliendo = false;   // (Jugar, otra vez disponible)
    this.hud.controls(false);
    // mano a mano o por parejas (y tú, de delantero o de zaguero): solo en los partidos libres
    const canPairs = !!this.o.mates && g.mode === 'match', P = t.pairs || TEXT.es.pairs;
    const mods = [['mano', P.single], ['delantero', P.front], ['zaguero', P.back], ['cuatro', P.four || TEXT.es.pairs.four]].filter(([k]) => !(this.o.forcePairs && (k === 'mano' || k === 'cuatro'))), cur = this.pairs ? this.role : this.o.forcePairs ? this.role : this.cuatro ? 'cuatro' : 'mano';
    const TT = t.tour || TEXT.es.tour, MT = t.mat || TEXT.es.mat, CD = t.camDyn || TEXT.es.camDyn, PL = t.plano || TEXT.es.plano, DU = t.dur || TEXT.es.dur, OT = t.optTabs || TEXT.es.optTabs, RP = t.repe || TEXT.es.repe;
    const reglas = [...(this.rey ? [esc(reyTxt(this.lang).como)] : []), ...(this.cuatro ? [(t.cuatro || TEXT.es.cuatro).rule] : []), ...t.rules];   // (el rey de la pista: lo suyo, lo primero)
    const sum = g.reto ? this.retoTxt().name[g.reto] : [mods.find(([k]) => k === cur)?.[1] || P.single, g.mode === 'rally' ? t.rally(g.target) : this.aCuanto()].filter(Boolean).join(' · ');
    // arriba quién juega y dónde (el frontón y lo que se nota en él); lo que se elige poco, plegado en «Más opciones» con
    // lo elegido a la vista; abajo, en una fila, el nivel y los botones
    // (en un partido, delante de todo, las cartas de los que juegan (rivalHtml): a su lado en una pantalla tumbada, encima en
    // una de pie; lo demás va en su columna, .pel-lado. El peloteo y los retos no tienen rival: la ventana de siempre)
    // (28 dic 2026, la auditoría: LOS RETOS, CON SU VENTANA. Seguían con la de antes de todos los rediseños: letra pequeña, «Más opciones · Diana» y media pantalla vacía.
    // Ahora, la misma que los partidos: a un lado su dibujo —el de su carta— y al otro qué hay que hacer y las estrellas en grande)
    const duelo = g.reto ? `<div class="pel-rv pel-ra">${RETO_ART[g.reto]}</div>` : this.rivalHtml();
    const RT = this.retoTxt(), cab = g.reto ? `<div class="pv-cab"><small class="pv-k">${this.lang === 'eu' ? 'Frontoiko erronka' : 'Reto del frontón'}</small><h2>${RT.name[g.reto]}</h2><p class="pv-como">${RT.como[g.reto]}</p></div><div class="pv-datos pv-metas">${RETOS[g.reto].estrellas.map((n, i) => `<div class="pv-d"><small aria-hidden="true">${'★'.repeat(i + 1)}</small><b>${n}</b><em>${esc(RT.unidad[g.reto])}</em></div>`).join('')}</div>`
      : duelo ? this.cabPartido(t, DU)
      : `<h2>${t.title}</h2><p class="pel-sub">${esc(this.label('you'))} vs ${esc(this.label('rival'))} · ${g.mode === 'rally' ? t.rally(g.target) : this.aCuanto()} <button class="pel-chip" data-pel-tour>${TT.btn}</button></p>`;
    const p = this.hud.panel(`${duelo ? `${duelo}<div class="pel-lado">` : ''}${cab}
      ${this.conCamara ? `<p class="pel-pairs">${esc(casaCorto(this.lang === 'eu'))}</p>` : ''}
      ${this.rey ? `<p class="pel-pairs pel-rey-como">${esc(reyTxt(this.lang).corto)}</p>` : ''}
      ${duelo ? '' : this.courtHtml()}
      ${this.court?.tipo === 'trinquete' && !g.reto && !this.o.fixedLevel ? `<small class="pel-lbl">${this.lang === 'eu' ? 'Modalitatea' : 'Modalidad'}</small><div class="pel-levels pel-herr" role="group" aria-label="${this.lang === 'eu' ? 'Modalitatea' : 'Modalidad'}">${HERR_ORDEN.map(k => `<button data-pel-herr="${k}" aria-pressed="${k === this.herrDe()}">${esc(HERRAMIENTAS[k][this.lang === 'eu' ? 'eu' : 'es'])}</button>`).join('')}</div>` : ''}
      <div class="pel-mas"><button class="pel-more" data-pel-more aria-expanded="false"><b>${t.moreTitle || TEXT.es.moreTitle}</b>${g.reto ? '' : `<span class="pel-sum">${esc(sum)}</span>`}</button>${duelo ? `<button class="pel-chip" data-pel-tour>${TT.btn}</button>` : ''}</div>
      <section class="pel-opts"${this.moreOpen ? '' : ' hidden'}>
        <div class="pel-otabs" role="tablist"><button class="pel-back" data-pel-back>${t.optBack || TEXT.es.optBack}</button>${OT.map((l, i) => `<button role="tab" data-pel-tab="${i}" aria-selected="${i === (this.optTab || 0)}">${l}</button>`).join('')}</div>
        <div class="pel-opane" data-pane="0"${(this.optTab || 0) === 0 ? '' : ' hidden'}>
        ${g.mode === 'match' ? `<small class="pel-lbl">${DU[0]}</small><div class="pel-levels pel-dur" role="group" aria-label="${DU[0]}">${DURACIONES.map(k => `<button data-pel-dur="${k}" aria-pressed="${k === duracionElegida()}">${DU[1][k]} <small>${this.tantosCon(k)}</small></button>`).join('')}</div>` : ''}
        ${canPairs ? `<div class="pel-levels pel-mod" role="group" aria-label="${P.label}">${mods.map(([k, l]) => `<button data-pel-mod="${k}" aria-pressed="${k === cur}">${l}</button>`).join('')}</div>` : ''}
        ${this.pairs ? `<p class="pel-pairs">${P.how(this.role === 'delantero')} ${P.energy}</p>` : ''}
        <small class="pel-lbl">${PL[0]}</small><div class="pel-levels pel-plano" role="group" aria-label="${PL[0]}">${PLANOS.map(k => `<button data-pel-plano="${k}" aria-pressed="${k === this.plano}">${PL[1][k]}</button>`).join('')}</div>
        <div class="pel-orow"><p class="pel-ballwhat"><b>${MT.title}.</b> ${MT.sub(POR_LADO(this.pairs))}</p>
        <button class="pel-switch" data-pel-cam role="switch" aria-checked="${!!this.camDyn}"><span><b>${CD[0]}</b><small>${CD[1]}</small></span><i aria-hidden="true"></i></button>
        <button class="pel-switch" data-pel-repe role="switch" aria-checked="${!!this.repe}"><span><b>${RP[0]}</b><small>${RP[1]}</small></span><i aria-hidden="true"></i></button></div></div>
        <div class="pel-opane" data-pane="1"${this.optTab === 1 ? '' : ' hidden'}><ol>${reglas.map(r => `<li>${r}</li>`).join('')}</ol></div>
        <div class="pel-opane" data-pane="2"${this.optTab === 2 ? '' : ' hidden'}>${guiaHtml(t, { eu: this.lang === 'eu', touch: this.touch, casa: this.conCamara })}</div>
      </section>
      ${this.o.fixedLevel ? '' : `<small class="pel-lbl">${t.level || 'Nivel'}</small><div class="pel-levels pel-lv5" role="group" aria-label="${t.level || 'Nivel'}">${LEVEL_ORDER.map(k => `<button data-pel-lv="${k}" aria-pressed="${k === this.level}"${k === this.nivelDicho() ? ` data-prueba="${this.lang === 'eu' ? 'Probatu' : 'Prueba'}"` : ''}>${L[k]}</button>`).join('')}</div>`}
      <div class="pel-row"><button class="pel-go alt" data-pel-x>${t.later}</button><button class="pel-go" data-pel-go>${t.play}</button></div>${duelo ? '</div>' : ''}`);
    // (la clase es «mas», no «opts»: esa es la de las respuestas de los cuestionarios, hub.css, y ponía la ventana en fila)
    // «Más opciones» es otra vista del mismo panel (en vez de alargarlo): quién juega y el frontón se apartan y salen las
    // opciones en pestañas, con el nivel y los botones de jugar siempre abajo
    const card = p.querySelector('.pel-card') || p, opts = p.querySelector('.pel-opts');
    card.classList.toggle('pel-pres', !!duelo);
    let encaja = () => {};
    // (el ancho de las cartas, --cw, con el sitio que deja la ventana, como en la Gran final. Tumbada: de alto, el de la
    // ventana; de ancho, lo que queda tras dejar 280 px a la columna de al lado. De pie: de ancho, la mitad de la ventana;
    // de alto, lo que queda sobre lo demás. Se vuelve a medir si la pantalla cambia de tamaño o se gira)
    encaja = () => {
      if (g.reto) return;   // (el dibujo del reto se ajusta solo: ui/sinCajas.css, .pel-ra)
      const rv = duelo && card.isConnected && !card.classList.contains('mas') && card.querySelector('.pel-rv'); if (!rv) return;
      const px = (v) => parseFloat(v) || 0, sp = getComputedStyle(p), sc = getComputedStyle(card), n = rv.classList.contains('pel-rv2') ? 2 : 1;
      const iw = card.clientWidth - px(sc.paddingLeft) - px(sc.paddingRight), ih = p.clientHeight - px(sp.paddingTop) - px(sp.paddingBottom) - px(sc.paddingTop) - px(sc.paddingBottom) - 2;
      const alto = (h) => (h - (n - 1) * 8) / n / 1.48, z = px(getComputedStyle(rv).zoom) || 1;
      let w;
      if (matchMedia('(orientation: landscape)').matches) w = Math.min(alto(ih), (iw - 280 - 16 - 48) / 2) / z;
      else { card.style.setProperty('--cw', '92px'); const otros = card.scrollHeight - px(sc.paddingTop) - px(sc.paddingBottom) - rv.offsetHeight; w = Math.min(alto(ih - otros), (iw - 48) / 2); }
      const pon = () => card.style.setProperty('--cw', (w = Math.floor(Math.max(n > 1 ? 92 : 104, Math.min(n > 1 ? 180 : 250, w)))) + 'px'); pon();   // (hasta 250 px desde que la ventana va sin caja y más ancha: ui/sinCajas.css, el autor, 26 nov, «aprovecha más los espacios»)
      // (28 dic 2026, la auditoría: EN UN iPAD TUMBADO —1024 × 768— LA VENTANA SE SALÍA POR LA DERECHA Y CORTABA «¡A JUGAR!». La cuenta de arriba no sabía que las cartas
      // van ampliadas ni que la columna de al lado pide más de 280 px. Ahora se comprueba: si algo se sale, las cartas ceden justo eso. tools/prueba-previa.mjs)
      for (let i = 0; i < 6 && card.scrollWidth > card.clientWidth + 1; i++) { const antes = w; w -= Math.ceil((card.scrollWidth - card.clientWidth) / 2 / z); pon(); if (w === antes) break; }
    };
    encaja();
    if (duelo && window.ResizeObserver) { const ro = new ResizeObserver(() => { if (card.isConnected) encaja(); else ro.disconnect(); }); ro.observe(p); }
    const showOpts = (on) => { this.moreOpen = on; card.classList.toggle('mas', on); if (opts) opts.hidden = !on; p.querySelector('[data-pel-more]')?.setAttribute('aria-expanded', String(on)); encaja(); };
    showOpts(!!this.moreOpen);
    tap(p, (b) => {
      if (b.dataset.pelLv) { this.level = b.dataset.pelLv; this.nivelDif = 0; guardaNivel(this.level, 0); p.querySelector('[data-prueba]')?.removeAttribute('data-prueba'); for (const x of p.querySelectorAll('[data-pel-lv]')) x.setAttribute('aria-pressed', x.dataset.pelLv === this.level); this.newGame(); }
      if (b.dataset.pelMod) { this.chooseMode(b.dataset.pelMod); return; }
      if (b.dataset.pelHerr) { this.herr = herrValida(b.dataset.pelHerr); try { localStorage.setItem(clave('pelota-herr'), this.herr); } catch (e) { }
        this.newGame(); this.applyFeel(); this.intro(); return; }   // (de nuevo el panel: el título dice la modalidad)
      // (a cuántos tantos, tocando el propio dato de la cabecera: el autor, 30 nov 2026, «que se pueda elegir a cuántos tantos
      // queremos jugar los partidos»; cada toque pasa a la duración siguiente, también en los torneos)
      if (b.hasAttribute('data-pel-durc')) { const k = DURACIONES[(DURACIONES.indexOf(duracionElegida()) + 1) % DURACIONES.length]; ponDuracion(k); this.o.target = this.tantosCon(k); this.newGame(); this.intro(); return; }
      if (b.dataset.pelDur) { ponDuracion(b.dataset.pelDur); this.o.target = this.tantosCon(b.dataset.pelDur); this.newGame(); this.intro(); return; }   // (la duración: rules.js)
      if (b.hasAttribute('data-pel-more')) { showOpts(true); p.querySelector(`[data-pel-tab="${this.optTab || 0}"]`)?.focus({ preventScroll: true }); return; }
      if (b.hasAttribute('data-pel-back')) { showOpts(false); p.querySelector('[data-pel-more]')?.focus({ preventScroll: true }); return; }
      if (b.dataset.pelTab != null) { this.optTab = +b.dataset.pelTab;
        for (const x of p.querySelectorAll('[data-pel-tab]')) x.setAttribute('aria-selected', String(x === b));
        for (const x of p.querySelectorAll('.pel-opane')) x.hidden = +x.dataset.pane !== this.optTab; return; }
      if (b.hasAttribute('data-pel-cam')) { this.camDyn = !this.camDyn; try { localStorage.setItem(clave('pelota-cam'), this.camDyn ? '1' : '0'); } catch (e) { } b.setAttribute('aria-checked', String(this.camDyn)); return; }
      if (b.dataset.pelPlano) { this.ponPlano(b.dataset.pelPlano); for (const x of p.querySelectorAll('[data-pel-plano]')) x.setAttribute('aria-pressed', String(x === b)); return; }
      if (b.hasAttribute('data-pel-repe')) { this.repe = !this.repe; try { localStorage.setItem(clave('pelota-repe'), this.repe ? '1' : '0'); } catch (e) { } b.setAttribute('aria-checked', String(this.repe)); return; }
      if (b.dataset.pelFicha) { this.ficha(b.dataset.pelFicha); return; }
      if (b.hasAttribute('data-pel-court')) { const w = p.querySelector('.pel-court-what'); if (w) { w.hidden = !w.hidden; b.setAttribute('aria-expanded', String(!w.hidden)); } return; }
      if (b.hasAttribute('data-pel-tour')) { this.startTour(); return; }
      if (b.hasAttribute('data-pel-go') && this.loadingMates) return;
      // (una sola vez: con un doble clic, la salida arrancaba dos veces y una segunda chapa se quedaba flotando en la cancha. 22 dic 2026)
      if (b.hasAttribute('data-pel-go')) { if (this.saliendo) return; this.saliendo = true; }   // (hasta que el panel se vuelva a abrir)
      if (b.hasAttribute('data-pel-go')) {   // (antes de la presentación, la elección de material; en el peloteo y en las pruebas, sin ella)
        this.audio.ensure();
        const sigue = () => { if (!this.active) return; if (this.game.mode === 'match' && !window.__autoWin && !(navigator.webdriver && !window.__material)) this.eleccion().then(() => this.active && this.vsThenPlay()); else { this.hud.closePanel(); this.vsThenPlay(); } };
        // (con la cámara, antes de nada te detecta el cuerpo: calibra)
        if (this.conCamara) { this.arrancaCamara(); this.hud.closePanel(); this.calibra().then(sigue); } else sigue();
      }
      if (b.hasAttribute('data-pel-x')) this.exit(true, true);   // («Ahora no», antes de empezar: un paso atrás)
    });
  }
  // LA CABECERA DEL PANEL DE ANTES DEL PARTIDO (30 nov 2026, noche; el autor, con su captura: «las cards o tarjetas de los
  // pelotaris me encantan, pero el resto de diseños no me gustan»; y «diferentes tamaños… y diferentes grosores»). Antes:
  // «PELOTA A MANO» en grande —lo que menos dice—, el campeonato y la ronda en una línea de mayúsculas con la píldora de
  // los tantos detrás, y el frontón como texto suelto. Ahora, arriba, el campeonato en pequeño y la ronda en grande; debajo,
  // dos datos con su rótulo pequeño, la cifra grande y su detalle: a cuántos tantos (al tocarlo, la duración siguiente) y el
  // frontón (al tocarlo, qué se nota en él)
  cabPartido(t, DU) {
    const g = this.game, eu = this.lang === 'eu', herr = this.herrDe() !== 'mano' ? HERRAMIENTAS[this.herrDe()][eu ? 'eu' : 'es'] : '';
    const partes = String(this.o.comp || '').split(/\s+·\s+/).filter(Boolean), ronda = partes.length > 1 ? partes[partes.length - 1] : '';
    const kick = [...(ronda ? partes.slice(0, -1) : partes), herr && ronda ? herr : ''].filter(Boolean).join(' · ');
    const titulo = ronda || herr || t.title;
    const cuenta = this.o.rey ? reyTxt(this.lang).clasif : eu ? 'Tantoak' : 'Tantos';   // (en el rey de la pista, coronas)
    const dur = g.mode === 'match' ? `<button class="pv-d pv-dur" data-pel-durc aria-label="${esc(DU[0])}"><small>${cuenta}</small><b>${g.target}</b><em>${esc(DU[1][duracionElegida()])}</em></button>`
      : `<div class="pv-d"><small>${cuenta}</small><b>${g.target}</b></div>`;
    return `<div class="pv-cab">${kick ? `<small class="pv-k">${esc(kick)}</small>` : ''}<h2${rondaGrande(ronda) ? ' class="pv-gran"' : ''}>${esc(titulo)}</h2></div><div class="pv-datos">${dur}${this.courtDato()}</div>`;
  }
  // el frontón, como dato del panel: rótulo («Frontón», «Frontón cubierto»), el pueblo o su nombre en grande y lo que se nota
  courtDato() {
    const f = this.feel, eu = this.lang === 'eu'; let name = this.o.venue || (this.o.town ? (this.txt.fronton || TEXT.es.fronton)(this.o.town) : ''); if (!name) return '';
    if (eu) name = name.replace(/^(herriko )?frontoia\s+·\s+(?=\S)/i, '');   // («Frontoia · Lesaka»: en grande salía «Frontoia» debajo del rótulo «Frontoia»; auditoría del 27 dic 2026)
    const m = !eu && name.match(/^Frontón (cubierto )?de (.+)$/i), r = m ? [] : name.split(/\s+·\s+/);
    // (30 nov 2026, noche: «Frontón de Izco · Izco» salía «IZCO · IZCO»; el nombre, una vez, y el pueblo solo si es otro)
    const trozos = (m ? m[2] : name).split(/\s+·\s+/), val = (m ? trozos[0] : r.length > 1 ? r[0] : name).replace(/^Frontón\s+/i, ''), lbl = m ? (m[1] ? 'Frontón cubierto' : 'Frontón') : eu ? 'Frontoia' : 'Frontón';
    const det = [...trozos.slice(1).filter(x => x.toLowerCase() !== val.toLowerCase()), ...(f?.tags || []).map(x => x.name)];
    return `<button class="pv-d pv-fr" data-pel-court aria-expanded="false"><small>${esc(lbl)}</small><b>${esc(val)}</b>${det.length ? `<em>${det.map(esc).join(' · ')}</em>` : ''}</button>${f?.tags?.length ? `<p class="pel-court-what" hidden>${f.tags.map(x => `<b>${esc(x.name)}.</b> ${esc(x.what)}`).join(' ')}</p>` : ''}`;
  }
  // el frontón donde se juega: su dibujo, su nombre y lo que se nota (al tocarlo, qué pasa con cada cosa)
  courtHtml() {
    const f = this.feel, name = this.o.venue || (this.o.town ? (this.txt.fronton || TEXT.es.fronton)(this.o.town) : '');
    if (!f?.tags?.length || !name) return '';
    return `<button class="pel-court" data-pel-court aria-expanded="false">${courtIcon(this.o.cond)}<span class="pel-court-t"><b>${esc(name)}</b><span>${f.tags.map(x => `<i>${esc(x.name)}</i>`).join('')}</span></span></button>
      <p class="pel-court-what" hidden>${f.tags.map(x => `<b>${esc(x.name)}.</b> ${esc(x.what)}`).join(' ')}</p>`;
  }
  // «¡A jugar!»: antes, la pantalla VS (azules contra colorados, el frontón y cómo juega el rival); después, el saque.
  // (sin ella en el partido que empieza solo y en las pruebas automáticas, salvo que la pidan con window.__vs)
  vsThenPlay() {
    // (contra un amigo, a la vez: hasta que los dos están en la cancha no empieza)
    const go = () => { if (!this.active) return; if (this.online) this.online.juntos(this).then(ya); else ya(); };
    const ya = () => { if (!this.active) return; this.vsOpen = false; this.hud.controls(true); this.game.start(); this.saqueSabido(); this.audio.mood(0.22, 0.6); this.comInicio();
      if (!this.contado && !this.dosAqui) { this.contado = true; try { localStorage.setItem(clave('pelota-consejos'), this.consejosN + 1); } catch (e) { /* sin almacenamiento */ } } };   // (sin silbato: en la pelota no hay; la grada se calla para el saque)
    // (después de la presentación, el sorteo del saque con la chapa: saca el del color que sale)
    const sorteo = (directo = true) => { if (!this.active) return; this.tossChapa(directo).then((sd) => { if (!this.active) return; this.game.server = sd; this.saqueSabido(); this.game.placeForServe(); this.vuelveCere(go); }); };
    const V = this.o.vsImg, g0 = this.game;
    if (!V || this.o.autostart || window.__autoWin || (navigator.webdriver && !window.__vs)) { this.sacaChapa(); return go(); }
    // (en la final de un campeonato, la entrada de «Gran final» (granFinal.js): ya enfrenta a los dos con sus cartas, así
    // que en vez de la pantalla VS, de ahí al sorteo. Antes, un vuelo de cámara y unos focos que buscaban a los pelotaris
    // a oscuras: el autor los quitó, noviembre de 2026)
    if (this.o.final && !this.finalHecho && (!navigator.webdriver || window.__final)) { this.finalHecho = true; this.entradaFinal().then(() => { if (this.active) (g0.mode === 'match' ? sorteo : go)(); }); return; }
    // (SIN LA PANTALLA VS desde el 20 de noviembre de 2026, por la noche. El autor: «antes de jugar el partido, antes de que
    // salgan los pelotaris, siempre hay como una escena, yo creo que antigua, como un bug que hay que eliminar». Era la
    // pantalla VS de antes (las dos cabezas grandes sobre azul y rosa, «Toca para empezar»), con un momento a oscuras al
    // abrirse, y repetía lo que ya enseñan el panel del partido y el sorteo: las cartas de los dos. De la elección de material,
    // directo al sorteo de la chapa (o al saque, en el peloteo). window.__vsVieja la vuelve a poner)
    // (en el rey de la pista, sin sorteo: es un juego de rotación rápida y empiezas sacando tú)
    if (!window.__vsVieja) return g0.mode === 'match' && !this.rey ? sorteo(false) : go();
    const t = this.txt, L = t.levels || TEXT.es.levels, M = this.pairs && this.mateObjs, P = t.pairs || TEXT.es.pairs, g = this.game;
    const rt = splitName(this.names.rival).town || this.o.town || '';
    const line = [M ? (this.role === 'delantero' ? P.front : P.back) : this.cuatro ? (P.four || TEXT.es.pairs.four) : P.single, g.mode === 'rally' ? t.rally(g.target) : this.aCuanto(), this.o.fixedLevel ? '' : L[this.level]].filter(Boolean).join(' · ');
    this.vsOpen = true; this.met = true;
    // (las cartas: la media y las tres cualidades de cada uno, como en el cuadro del torneo)
    // (y debajo, su arquetipo, su mano y su golpe estrella: rules.js, arqChips)
    const N = t.card || TEXT.es.card, cardOf = (st, seed, bonus, nm, tw, yo) => { if (this.online) { seed = nm = tw = ''; bonus = 0; yo = true; }   // (contra un amigo, los dos con las mismas cualidades: que la carta diga lo mismo de los dos)
      const r = pelotariRating(st || {}, seed, bonus); return { ovr: r.ovr, ovrLabel: t.ovr || TEXT.es.ovr, stats: [r.vel, r.pot, r.man].map((v, i) => ({ k: N[i], v })), arq: arqChips(st || {}, nm, tw, this.lang, yo) }; };
    const yn = this.label('you'), rn = this.nomLimpio('rival'), C = this.cols, temp = (sd) => this.tempDe(sd);
    // (cada uno con el color que viste: los azules a la izquierda y los colorados a la derecha, como en el frontón)
    const A = { name: yn, sub: [this.tuPueblo, temp('you')].filter(Boolean).join(' · '), img: V.you, pf: V.fig?.(splitName(this.names.you).name, C.you), mateImg: M ? V.you : null, matePf: M ? V.fig?.(M.youMate?.name, C.you) : null, ...cardOf(this.o.youStats, `${splitName(this.names.you).name} ${this.tuPueblo}`, this.o.youBonus ?? 0, splitName(this.names.you).name, this.tuPueblo, true) };
    const B = { name: rn, sub: [rt, temp('rival')].filter(Boolean).join(' · '), img: V.rival, pf: V.fig?.(splitName(this.names.rival).name, C.rival), mateImg: M ? V.rival : null, matePf: M ? V.fig?.(M.rivalMate?.name, C.rival) : null, ...cardOf(this.o.rivalStats, `${splitName(this.names.rival).name} ${rt}`, this.o.rivalBonus ?? 0, splitName(this.names.rival).name, rt, false) };
    showVs(this.hud.root, {
      comp: this.o.comp || t.friendly || TEXT.es.friendly,
      // (V.fig: la figura de cada uno por su nombre, si el juego la da; si no, las imágenes V.you y V.rival)
      you: C.you === 'azul' ? A : B, rival: C.you === 'azul' ? B : A,
      venue: this.o.venue || (this.o.town ? (t.fronton || TEXT.es.fronton)(this.o.town) : ''), cond: this.o.cond, tags: this.feel?.tags || [],
      line, quote: rivalQuote(this.o.rivalStats || {}, this.lang), quoteBy: rn, tap: t.vsTap || TEXT.es.vsTap,
    }).then(g.mode === 'match' ? sorteo : go);   // (en el peloteo saca siempre el rival: sin sorteo)
  }
  // la entrada de la final (granFinal.js): «GRAN FINAL», la txapela que se juegan y las cartas de los dos finalistas, el
  // azul a la izquierda y el colorado a la derecha, con el público en pie detrás y su aplauso; se va sola o tocando
  entradaFinal() {
    const t = this.txt, F = t.final || TEXT.es.final, C = this.cols, A = this.audio, sp = (sd) => splitName(this.names[sd]);
    const rt = sp('rival').town || this.o.town || '', de = (col) => (C.you === col ? 'you' : 'rival');
    const carta = (sd) => ({ name: sp(sd).name, town: sd === 'you' ? this.tuPueblo : rt, stats: (sd === 'you' ? this.o.youStats : this.o.rivalStats) || {},
      bonus: sd === 'you' ? (this.o.youBonus ?? 0) : (this.o.rivalBonus ?? 0), yo: sd === 'you', role: this.pairs ? 'Par' : 'Mano' });
    this.hud.controls(false); this.finalOn = true;
    A.ensure(); A.mood(0.85, 0.4); A.aplauso(0.45, 2);
    this.o.onEvent?.({ type: 'entrada' });   // (la grada, en pie)
    const g = granFinal(this.hud.root, { kicker: (this.o.comp || '').replace(/\s*·\s*(Final|Finala)\s*$/i, ''), venue: this.o.venue || '', titulo: F.titulo, toca: F.toca, lang: this.lang,
      azul: carta(de('azul')), rojo: carta(de('rojo')),
      onFase: (k) => { if (k === 'txapela') A.aplauso(0.7, 2.4); else if (k === 'cartas') { A.aplauso(0.95, 4); A.ovation(); } } });
    this.finalFin = () => g.close();
    return g.done.then(() => { this.finalOn = false; this.finalFin = null; });
  }
  // el sorteo del saque: el juez echa al aire la chapa (una cara azul y otra colorada) y saca el del color que sale. Se
  // lanza tocando el botón (o sola a los pocos segundos); devuelve el lado que saca, 'you' o 'rival'
  // (directo: viene de la presentación, que se desvanece encima; su fondo ya está, sin un momento de la cancha entre las dos)
  // La chapa es de verdad, en 3D, en la cancha (chapa.js): gira de canto en la mano del juez, sube dando vueltas y cae al
  // suelo con la cara que saca hacia arriba, y la cámara la sigue de cerca. Encima, despejado el centro: el título arriba
  // y, a cada lado, la carta de cada pelotari, la misma de la presentación, con su color y sus temporadas debajo. Antes era
  // una moneda plana dibujada sobre un fondo oscuro y la pantalla quedaba sosa (octubre de 2026); luego, una tarjeta con su
  // figura de cuerpo entero, que el autor pidió cambiar por las cartas (noviembre de 2026)
  tossChapa(directo = false) {
    this.filaPend = false;   // (empieza la salida —o el sorteo sin ella—: el partido ya no la espera)
    const t = this.txt, TS = t.toss || TEXT.es.toss, C = this.cols, de = (col) => (C.you === col ? 'you' : 'rival');
    const nom = (sd) => this.nomLimpio(sd), temp = (sd) => this.tempDe(sd);
    const L = this.fichaList(), quien = (col) => L.find(p => p.id === de(col));
    const lado = (col) => `<div class="pel-toss-p ${col}">${this.cartaDe(quien(col))}<small>${[col === 'azul' ? TS.azul : TS.rojo, temp(de('azul')) || temp(de('rojo')) ? temp(de(col)) || '–' : ''].filter(Boolean).map(x => esc(x)).join(' · ')}</small></div>`;
    // (la chapa en la cancha: en el centro, a la altura del 3, donde el juez la echa; si no hay cancha, la de antes, plana. Con
    // los jueces en la cancha, en la salida del partido —ceremonia—: en la mano del juez, en el centro, entre los dos pelotaris)
    let chapa = null; const cere = !!this.juecesCere && this.game.mode === 'match';
    try { if (this.court?.group && this.T) chapa = new Chapa3D(this.T, this.court.group, cere ? CERE.x : 0.8, cere ? CERE.z : COURT.CUADRO * 3, { azul: ['Azul', 'Urdina'], rojo: ['Colorado', 'Gorria'] }); } catch (e) { console.warn('chapa', e); chapa = null; }
    return new Promise(res => {
     const abre = () => {
      if (!this.active) return;
      const el = document.createElement('div'); el.className = `pel-toss${directo ? ' directo' : ''}${chapa ? ' tres' : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', TS.title);
      el.innerHTML = `<header class="pel-toss-top"><small class="pel-toss-k"><i aria-hidden="true"></i>${esc(TS.title)}<i aria-hidden="true"></i></small><p class="pel-toss-why">${esc(TS.auto)}</p></header>
        ${lado('azul')}${lado('rojo')}
        <div class="pel-toss-mid">${chapa ? '' : '<div class="pel-toss-coin" aria-hidden="true"><div class="coin"><span class="f azul"></span><span class="f rojo"></span></div><div class="sh"></div></div>'}
          <button class="pel-go pel-toss-go">${esc(TS.throw)}</button><p class="pel-toss-res" aria-live="polite"></p></div>`;
      const raiz = this.hud.root, quita = () => { el.remove(); raiz.classList.remove('con-toss'); };   // (con-toss: lo demás del partido, fuera mientras dura el sorteo; hud.js)
      raiz.appendChild(el); raiz.classList.add('con-toss');
      if (chapa) { this.chapa = chapa; this.tossCam = () => chapa.camara(); this.camInit = false; }
      const win = this.online ? this.online.chapa() : Math.random() < 0.5 ? 'azul' : 'rojo', coin = el.querySelector('.coin');
      let tirada = false; const tms = [];
      // (con la ceremonia, la chapa se queda en el suelo y la cámara, con ella, hasta que todos vuelven a su sitio: finCere)
      const fin = (fuerza) => { if (this.cere && !fuerza) return; this.tossCam = null; this.camInit = false; if (chapa && this.chapa === chapa) { chapa.dispose(); this.chapa = null; } };
      const resultado = () => { el.classList.add('cae');
        // (los comentaristas: el color que ha salido y quién saca; y, si presentaron el partido en la salida, lo de mientras vuelven a su sitio)
        if (fc) { const P = this.prepCom(), sd = de(win); this.decir(this.com.chapaSale(win, { id: this.chIds?.[sd], pares: P.pares, vuelta: !!this.comPre && !!this.cere, camp: P.camp, est: P.est }), 150); } el.querySelector(`.pel-toss-p.${win}`)?.classList.add('gana'); el.querySelector(`.pel-toss-p.${win === 'azul' ? 'rojo' : 'azul'}`)?.classList.add('pierde');
        const r = el.querySelector('.pel-toss-res'); r.textContent = TS.serves(nom(de(win))); r.className = `pel-toss-res ${win}`; };
      const sale = (espera) => tms.push(setTimeout(() => { el.classList.add('out'); tms.push(setTimeout(() => { quita(); fin(); res(de(win)); }, 320)); }, espera));
      const tirar = () => {
        if (tirada || !this.active) return; tirada = true; clearTimeout(auto); removeEventListener('keydown', tecla, true);
        if (fc) { this.voz?.calla(); this.decir(this.com.chapaAire(), 0); }   // (¡y la chapa, al aire!)
        el.classList.add('aire'); this.audio.ensure(); if (this.cere) this.juecesCere?.('sostiene', null);   // (el juez la suelta: su brazo vuelve a su postura)
        if (chapa) chapa.grupo.visible = true;   // (aunque no llegara a verse en la mano)
        if (chapa) chapa.lanza(win, () => this.audio.moneda?.()).then(() => { if (!this.active) return; resultado(); sale(1700); });
        else { coin.style.setProperty('--fin', win === 'azul' ? '0deg' : '180deg'); tms.push(setTimeout(resultado, 1450)); sale(3100); }
      };
      el.querySelector('.pel-toss-go').addEventListener('click', tirar);
      // (con el teclado o el mando, las teclas de golpear o Intro también la lanzan)
      const tecla = (e) => { if ([' ', 'enter', 'j', 'e'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopPropagation(); tirar(); } };
      addEventListener('keydown', tecla, true);
      // (si no se toca, la lanza el juez: a los 4,2 s o, con los comentaristas —comChapa: quién saca con cada color—, cuando acaban)
      const fc = this.comChapa(), t0 = performance.now();
      let auto = setTimeout(tirar, 4200);
      if (fc) { clearTimeout(auto); const L = Array.isArray(fc) ? fc : [fc]; let fin = false; L[L.length - 1].alFin = () => { fin = true; };
        const mira = () => { if (tirada) return; const t = performance.now() - t0; auto = (fin || (t > 2500 && this.vozParada()) || t > 15000) ? setTimeout(tirar, 900) : setTimeout(mira, 250); };
        auto = setTimeout(mira, 600); }
      this.tossEl = el; this.tossOff = () => { clearTimeout(auto); tms.forEach(clearTimeout); removeEventListener('keydown', tecla, true); quita(); fin(true); };
     };
      if (chapa && cere && this.empiezaCere(chapa)) this.cere.listo = abre; else abre();
    });
  }
  // LA SALIDA DEL PARTIDO, antes del sorteo (el autor, 9 dic 2026: «2 jueces y 2 pelotaris andan al centro, saludan al público y el
  // juez echa la chapa»; y, de todo: «no quiero que haya movimientos que no correspondan a un ser humano»). Desde su sitio, los
  // cuatro van andando al centro de la cancha: el juez del 4 con la chapa en la mano, el del 7 detrás, y los pelotaris uno a cada
  // lado, el azul a la izquierda de la cámara y el colorado a la derecha. Allí, de cara a la grada, los pelotaris y el otro juez
  // saludan mientras el público aplaude y el de la chapa la enseña; luego todos la miran y sale el sorteo (tossChapa). Echada, cada
  // uno vuelve andando a su sitio, de cara adonde va, y empieza el partido. Se salta tocando la pantalla o con una tecla.
  // Los sitios, en la cancha, a partir de la chapa (CERE) y de hacia dónde miran (CERE.d, la grada); los jueces, fronton.js
  empiezaCere(chapa) {
    const g = this.game, [dx, dz] = CERE.d, cx = chapa.x, cz = chapa.z, yaw = Math.atan2(dx, dz);
    // (EN FILA, JUEZ, PELOTARI, JUEZ, PELOTARI. El autor, 10 dic 2026: «Salen todos en fila. Juez, pelotari, juez, pelotari. No se juntan de
    // repente todos, no. Van andando todos y se paran en el centro»; y su vídeo del 9 dic, la fila parada de cara al público con los jueces de
    // verde entre los pelotaris. Antes cada uno salía de su sitio —los jueces de sus sillas— y se juntaban en el centro. Ahora salen los
    // cuatro del fondo de la cancha, uno detrás de otro y a un metro largo, andan juntos al mismo paso y cada uno se para en su sitio de la
    // fila —que es la misma línea por la que vienen—; ya parados, se vuelven al público. Delante, el juez del 7; luego el pelotari azul (y su
    // compañero, por parejas); en medio, el juez de la chapa; detrás, el colorado)
    const { at, sitio, ids } = this.filaCere(cx, cz), pts = {};
    // (y, como los jueces, ya de cara a su camino: aparecían mirando a otro lado, se giraban antes de arrancar y el juez de detrás les alcanzaba)
    for (const id of ids) { const b = sitio[id], p = at(0, b), d0 = at(0, b + CERE.fila); pts[id] = { ...p, fx: d0.x, fz: d0.z };
      const P = g.players[id]; if (P) { P.yaw = Math.atan2(p.x - d0.x, p.z - d0.z); P.yawV = 0; } }
    if (!Object.keys(pts).length) return false;
    const juez = (k) => ({ ...at(0, sitio[k]), yaw, desde: at(0, sitio[k] + CERE.fila), v: CERE_V });
    try { if (!this.juecesCere('va', [juez('J4'), juez('J7')])) return false; } catch (e) { console.warn('ceremonia', e); return false; }
    this.cere = { t: 0, fase: 'va', pts, cx, cz, yaw, mira: 'grada', chapa, salu: false, at, sitio };
    chapa.quieta = true; chapa.enMano = true; this.chapa = chapa; this.tossCam = () => this.camCere(); this.camInit = false; this.hud.controls(false);
    this.hud.root.classList.add('sale');   // (sin marcador ni botones mientras andan y saludan: solo la cancha, como en la salida)
    this.comSalida();   // (y los comentaristas: la bienvenida, dónde y quién juega)
    const salta = (e) => { const C = this.cere; if (!C || C.fase === 'chapa') return; if (e.type === 'keydown' && ['shift', 'control', 'alt', 'meta'].includes(e.key.toLowerCase())) return; this.saltaCere(); };
    addEventListener('pointerdown', salta, true); addEventListener('keydown', salta, true);
    this.cereOff = () => { removeEventListener('pointerdown', salta, true); removeEventListener('keydown', salta, true); this.cereOff = null; };
    return true;
  }
  pasoCere(dt) {
    if (this.cere.manos) { this.pasoManos(dt); return; }   // (el final: se dan la mano)
    const C = this.cere; C.t += dt;
    // (la chapa, en la mano derecha del juez mientras no la echa, un poco por delante de los dedos; mientras anda la lleva
    // guardada —no se ve— y sale al enseñarla, con el brazo)
    // (y tumbada en el centro de la palma, apoyada en su piel —fronton.js, asientoChapa—; no se ve hasta que tiene la mano arriba. Antes, de
    // canto y a 7 cm de la muñeca, se le metía entre los dedos —el autor, 16 dic 2026: «la chapa le atraviesa la mano»—)
    if (C.chapa?.estado === 'espera') { const ch = C.chapa, A = this.cereA ||= { p: new this.T.Vector3(), n: new this.T.Vector3() }, ok = C.fase !== 'va' && !!this.juecesCere?.('asiento', A);
      ch.grupo.visible = ok;
      if (ok) { const g = this.court.group; g.worldToLocal(A.p); A.n.applyQuaternion(g.getWorldQuaternion(this.cereQ ||= new this.T.Quaternion()).invert()).normalize();
        ch.x = A.p.x; ch.z = A.p.z; ch.y0 = A.p.y; (ch.nMano ||= new this.T.Vector3()).copy(A.n); ch.sombra.position.set(ch.x, 0.004, ch.z); } }
    if (C.fase === 'va') {
      if ((Object.values(C.pts).every(p => p.llego) && this.juecesCere('listos')) || C.t > 9 + CERE.fila / CERE_V) this.saludaCere();
    } else if (C.fase === 'saluda') {
      // (cada uno saluda cuando ya se ha dado la vuelta hacia la grada —primero se para, luego se gira, luego saluda—: hasta 2,4 s)
      if (C.t - C.t0 > 2.4) C.salu = false;
      // (la cámara se acerca a la chapa —1,6 s— cuando los comentaristas acaban de presentar el partido —comSalida—, y como mucho a los
      // CERE.espera; sin ellos, como antes, a los 1,2 s del saludo. Mientras, todos quietos en la fila, de cara a la grada)
      const lista = C.vozLista !== false || (C.t - (C.vozT ?? 0) > 2 && this.vozParada()) || C.t - C.t0 > CERE.espera;
      if (C.tB == null && C.t - C.t0 > CERE.salu - 1.6 && lista) C.tB = C.t;
      if (C.tB != null && C.t - C.tB > 1.6) this.chapaCere();
    } else if (C.fase === 'vuelve') {
      const S = this.slide || {}, quietos = !Object.keys(C.pts).length && Object.values(S).every(s => Math.hypot(s.ox, s.oz) < 0.05);
      if ((quietos && this.juecesCere('fuera')) || C.t - C.t0 > 9) this.finCere(false);
    }
  }
  // (todos en su sitio: los pelotaris y el juez del 7 saludan a la grada, que aplaude; el del 4 enseña la chapa)
  saludaCere() {
    const C = this.cere; C.fase = 'saluda'; C.t0 = C.t; C.salu = true;
    for (const p of Object.values(C.pts)) if (!p.llego && p.fx != null) { p.fx = p.x; p.fz = p.z; p.llego = true; }
    this.juecesCere('llega'); this.juecesCere('saluda');
    const m = this.manoChapa(); this.juecesCere('sostiene', { x: m.x, y: 1.12, z: m.z });
    this.audio.aplauso(0.6, 2.6); this.o.onEvent?.({ type: 'entrada' }); if (this.game.mode === 'match') this.hinchada.entrada();
  }
  // (y a la chapa: todos la miran, y sale el sorteo con sus cartas; la chapa gira de canto en la mano del juez)
  chapaCere() {
    const C = this.cere; C.fase = 'chapa'; C.mira = 'chapa'; C.salu = false; if (C.chapa) C.chapa.quieta = false; this.hud.root.classList.remove('sale');
    const f = C.listo; C.listo = null; f?.();
  }
  saltaCere() {
    const C = this.cere; if (!C) return;
    if (C.fase === 'vuelve') { this.finCere(true); return; }
    // (saltada mientras hablaban: se callan, y lo que faltaba de la presentación sale al empezar —comInicio, sin el saludo—)
    if (C.vozLista === false) { C.vozLista = true; this.voz?.calla(); this.comIni = false; this.comPre = false; }
    for (const p of Object.values(C.pts)) { p.fx = p.x; p.fz = p.z; p.llego = true; }
    if (C.fase === 'va') { this.juecesCere('llega'); const m = this.manoChapa(); this.juecesCere('sostiene', { x: m.x, y: 1.12, z: m.z }); }
    this.chapaCere();
  }
  // (echada la chapa: cada uno vuelve andando a su sitio —el juego ya los ha puesto en el del saque, placeForServe— y, cuando
  // están todos, empieza el partido)
  vuelveCere(go) {
    const C = this.cere; if (!C) { go(); return; }
    C.fase = 'vuelve'; C.t0 = C.t; C.go = go; C.suelta = true; C.camDe = C.chapa?.camara?.() || null; this.hud.root.classList.add('sale');
    this.tossCam = () => this.camCere();   // (el sorteo la había dejado en la chapa: ahora, el plano abierto de la vuelta)
    this.juecesCere?.('vuelve');
  }
  finCere(salta) {
    const C = this.cere; if (!C) return;
    this.cere = null; this.cereOff?.(); this.hud.root.classList.remove('sale');
    if (C.chapa) { if (this.chapa === C.chapa) this.chapa = null; C.chapa.dispose(); }
    if (salta) { for (const S of Object.values(this.slide || {})) { S.ox = S.oz = 0; S.vel = 0; S.anda = false; } this.juecesCere?.('casa'); }
    this.tossCam = null; this.camInit = false;
    if (this.active) C.go?.();
  }
  // (la cámara de la salida: un plano abierto desde la contracancha mientras llegan; al saludar, se acerca despacio hasta la chapa
  // en la mano del juez —el plano del sorteo, chapa.camara—; y, al volver, otra vez abierto)
  // (dónde sostiene la chapa el juez de en medio, el del 4: a un palmo por delante de él y en su derecha)
  manoChapa() { const C = this.cere; return C.sitio ? C.at(0.32, C.sitio.J4 + 0.12) : C.at(-0.08, -0.1); }
  camCere() {
    const C = this.cere, ch = C.chapa;
    // (mientras vienen en fila, de lado y siguiéndolos —lo que le falta a la fila por andar—; al pararse, el plano abierto de siempre)
    let ox = 0, oz = 0; if (C.fase === 'va') { const P = Object.values(C.pts).filter(p => p.fx != null); if (P.length) { for (const p of P) { ox += p.fx - p.x; oz += p.fz - p.z; } ox /= P.length; oz /= P.length; } }
    // (a 3,6 m mirando a 1,5 —antes, a 2,6 mirando a 1,05—: más baja, quedaba justo detrás de la cabeza del botillero sentado en su silla, que
    // tapaba media imagen por abajo, y en el móvil tumbado aún asomaba su txapela por la esquina; el autor, 14 dic 2026: «Los botilleros hacen
    // movimientos extraños», con su captura de la salida)
    const ancha = [[COURT.W / 2 + (this.court.contra || 2.6) * 0.85, 3.6, C.cz + 0.8 + oz], [C.cx - 0.6 + ox, 1.5, C.cz - 0.2 + oz]];
    const mezcla = (a, b, k) => { const e = k * k * (3 - 2 * k); return [0, 1].map(i => a[i].map((v, j) => v + (b[i][j] - v) * e)); };
    let r = ancha;
    // (mientras los presentan, de pie en la fila, la cámara se acerca despacio —en 14 s, a un 62 % de la distancia—: si no, con la charla de la
    // salida, el plano se quedaba quieto mucho rato. Al acabar la charla, de ahí a la chapa)
    if (C.fase === 'saluda') { const u = Math.max(0, Math.min(1, ((C.tB ?? C.t) - C.t0 - 1.2) / 14)), e = u * u * (3 - 2 * u);
      r = [ancha[0].map((v, j) => v + (ancha[1][j] - v) * 0.38 * e), ancha[1]];
      const k = ch && C.tB != null ? Math.max(0, Math.min(1, (C.t - C.tB) / 1.6)) : 0; if (k > 0) r = mezcla(r, ch.camara(), k); }
    else if (C.fase === 'chapa' && ch) r = ch.camara();
    else if (C.fase === 'vuelve') r = C.camDe ? mezcla(C.camDe, ancha, Math.min(1, (C.t - C.t0) / 1.4)) : ancha;
    this.cabe(r[0], r[1]); return r;
  }
  // EL FINAL DEL PARTIDO: SE DAN LA MANO (el autor, 9 dic 2026: «al final del partido los jugadores no se dan la mano»; y antes: «se
  // saludan, se dan la mano… el ganador saluda al público»; y: «cuidado… para que no se traspasen los cuerpos, ni las manos ni las
  // caras»). Tras el «¡Tanto y partido!», los dos van andando el uno hacia el otro hasta el centro, se paran frente a frente a un
  // metro —ni más cerca, que se meterían el uno en el otro—, se dan la mano derecha —las dos se encuentran en el medio, a la altura
  // de la cintura, y se sacuden un poco— y la sueltan; luego el que gana se vuelve a la grada y saluda mientras aplauden. Después, lo
  // de siempre: el baile si ganas, las mejores jugadas y el panel. Con la misma maquinaria que la salida (cere: el paso, el giro y
  // la postura de pie), con su cámara de lado, como en la tele. Solo mano a mano: por parejas, como antes
  // (13 dic 2026, el autor: «No me gusta nada el saludo del final, cuando se dan la mano. Simplemente acaba el partido, el que gana celebra
  // la victoria, se dan la mano, pero están quietos. Y cuando terminan de darse la mano, el que ha perdido se va y el que ha ganado se queda
  // celebrando. Y ya está». Ahora: 1) espera, el que gana celebra donde está —su plano, de frente—; 2) va, el que pierde va hasta él, que no se
  // mueve; 3) mano, se dan la mano los dos quietos; 4) despide, el que pierde se va andando hacia el fondo y el que gana se queda celebrando,
  // de cara a la cámara. Desde el 22 dic, el 4 ya no está: manosFin)
  // (Y AHÍ SE ACABA —22 dic 2026; el autor: «no quiero los bailes», «cuando se den la mano termina»—. Ya no hay despide ni baile ni mejores jugadas
  // detrás: de la mano, al panel del resultado, que tiene su botón para verlas)
  manosFin(e, sigue) {
    const g = this.game; this.manosHecho = true; this.manosDadas = false;
    if (g.mode !== 'match' || g.pairs || this.o.reto || this.cere || (navigator.webdriver && !window.__manos)) return false;
    if (!g.players.you || !g.players.rival || !this.o.you?.obj || !this.o.rival?.obj) return false;
    const gana = e?.win ? 'you' : 'rival', pierde = gana === 'you' ? 'rival' : 'you';
    // (los sitios, al acabar de celebrar: pasoManos. Mientras, ninguno: cada uno se queda donde ha acabado el tanto)
    const quieto = (P) => ({ x: P.x, z: P.z });
    this.cere = { t: 0, fase: 'espera', manos: true, pts: { you: quieto(g.players.you), rival: quieto(g.players.rival) }, cx: 0, cz: 0, yaw: Math.atan2(CERE.d[0], CERE.d[1]), mira: 'chapa', salu: false, gana, pierde, sigue, sacude: 0, v: 1.8 };
    this.tossCam = () => this.camGana(); this.camInit = false;
    return true;
  }
  pasoManos(dt) {
    const C = this.cere, g = this.game, W = COURT.W / 2; C.t += dt;
    if (C.fase === 'espera') {
      if (C.t > MANOS.espera) {
        // (el sitio del apretón: donde está el que gana —que no se mueve; solo si ha acabado pegado a una pared o al frontis, un paso hacia
        // dentro, donde lo ve la cámara—; el que pierde se pone a su lado, a un metro, de lado a lado de la cancha: la cámara, detrás, los ve
        // de perfil)
        const a = C.pts[C.gana], b = C.pts[C.pierde], gx = a.fx ?? a.x, gz = a.fz ?? a.z, px = b.fx ?? b.x;
        const wx = Math.max(-W + 1.0, Math.min(W - 1.0, gx)), wz = Math.max(2.5, Math.min(COURT.L - 1.5, gz));
        let s = Math.sign(px - wx) || 1; if (Math.abs(wx + s * MANOS.sep) > W - 0.5) s = -s;
        C.pts = { [C.gana]: { x: wx, z: wz, fx: a.fx, fz: a.fz }, [C.pierde]: { x: wx + s * MANOS.sep, z: wz, fx: b.fx, fz: b.fz } }; C.cx = wx + s * MANOS.sep / 2; C.cz = wz;
        C.fase = 'va'; C.t0 = C.t; this.hud.root.classList.add('sale'); this.tossCam = () => this.camManos(); this.camInit = false;
      }
      return;
    }
    if (C.fase === 'va') {
      // (PRIMERO, FRENTE A FRENTE; LUEGO, LA MANO —20 dic 2026; el autor: «Cuando se gira atraviesa el cuerpo para dar la mano»—. El apretón
      // empezaba en cuanto los dos llegaban a su sitio, con el que pierde aún dándose la vuelta hacia el otro: medido, hasta 26° de lado, y
      // el brazo ya iba al punto del medio cruzándole el pecho. Ahora espera a que los dos estén quietos y mirándose —a menos de 8°—; si
      // alguno no acaba de girarse, a los tres segundos y medio se la dan igual, que el partido no se queda parado aquí)
      const llegan = Object.values(C.pts).every(p => p.llego); C.tLlega = llegan ? C.tLlega ?? C.t : null;
      const deCara = llegan && C.t - C.tLlega > 0.3 && ['you', 'rival'].every(id => Math.abs(g.players[id]?.yawErr || 0) < 0.14);
      if (deCara || (llegan && C.t - C.tLlega > 3.5) || C.t - C.t0 > 13) { for (const p of Object.values(C.pts)) if (p.fx != null) { p.fx = p.x; p.fz = p.z; p.llego = true; } C.fase = 'mano'; C.t0 = C.t; this.comFin('mano'); this.audio.aplauso?.(0.8, 2.6); }
    } else if (C.fase === 'mano') {
      // (acabado el apretón, acabado el partido: el resultado)
      if (C.t - C.t0 > MANOS.mano) {
        // (se quedan donde están: el juego los pone ahí, sin volver a ningún sitio)
        for (const [id, p] of Object.entries(C.pts)) { const P = g.players[id]; if (P && p.fx != null) { P.x = p.fx; P.z = p.fz; const S = this.slide?.[id]; if (S) { S.px = P.x; S.pz = P.z; S.ox = S.oz = 0; } } }
        this.cere = null; this.tossCam = null; this.camInit = false; this.hud.root.classList.remove('sale');
        // (el vigía del final cuenta desde aquí: si no, con el apretón ya contado, saltaba a medias)
        if (this.vig) this.vig.fin = 0;
        this.manosDadas = true; if (this.active) C.sigue?.();
      }
    }
  }
  // (la mano derecha de cada uno, hacia el punto del medio, con el brazo doblado como el de una persona; se sacude arriba y abajo
  // tres veces. Encima de su animación, después de todo lo demás, como el juez con la chapa)
  manoIK(who, side, dt) {
    const C = this.cere, T = this.T, k = this.manoK ||= {};
    // (y solo de cara al otro: torcido más de 20°, el brazo no sale —le cruzaría el cuerpo—; pasoManos, «frente a frente»)
    const quiere = C?.manos && C.fase === 'mano' && C.t - C.t0 < MANOS.mano - 0.45 && Math.abs(this.game.players[who]?.yawErr || 0) < 0.35 ? 1 : 0;
    k[who] = (k[who] || 0) + (quiere - (k[who] || 0)) * (1 - Math.exp(-(quiere ? 6 : 5) * dt));
    if (!(k[who] > 0.01) || !C) return;
    const R = side.rig?.char?.root; if (!R) return;
    const B = (this.manoB ||= {})[who] ||= (() => { const o = {}; R.traverse(b => { if (b.isBone) for (const n of ['RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!o[n] && new RegExp(n + '$').test(b.name)) o[n] = b; }); return o; })();
    const { RightArm: arm, RightForeArm: fore, RightHand: hand } = B; if (!arm || !fore || !hand) return;
    const V = this.manoV ||= { a: new T.Vector3(), b: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(), t: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), I: new T.Quaternion() };
    // (el punto: en el medio de los dos, a la altura de la cintura —un poco más alto en el de más talla—, y la sacudida)
    // (la sacudida: dos veces y media en un segundo, primero hacia abajo, y empieza y acaba suave —la envolvente—: antes salía de golpe a toda
    // velocidad y se cortaba en seco)
    const u = C.t - C.t0, xs = (u - 0.5) / 1.0, sac = xs > 0 && xs < 1 ? -Math.sin(xs * Math.PI * 2 * 2.5) * 0.035 * Math.pow(Math.sin(xs * Math.PI), 0.7) : 0;
    // (cada muñeca, a 6 cm de su lado del medio: las dos manos quedan una junto a la otra a lo largo, palma con palma, y los dedos de
    // cada uno rodean la mano del otro, como en la foto del autor; con 7,5 cm se tocaban nudillo con nudillo, como chocando los puños)
    // (y 3,5 cm hacia su derecha: las dos palmas, de canto, quedan juntas sin meterse la una en la otra. El autor: «dar la mano con dedos
    // ágiles y contacto mínimo»; medido en la malla —16 dic 2026—: con 4,8 y 2 cm y los dedos casi rectos hacia el otro, 281 puntos de
    // una mano dentro de la otra, hasta 15 mm; así, con los dedos algo más hacia abajo —baja—, 23, de 5 a 10 mm, y miles tocándose a
    // menos de 5 mm. globalThis.__apreton { sep, lado, baja, alto }, para probar otros)
    // (16 dic 2026, noche, ya a 72 cm —MANOS.sep— y con las manos llegando de verdad: con 6 y 3,5 cm se metían 3 cm la una en la otra —más de
    // 400 puntos—; medidas once colocaciones, con 5 cm y 6,5 cm, ninguno dentro y cientos tocándose a menos de 5 mm: palma con palma)
    const p = C.pts[who], dl = p ? Math.sign(C.cx - p.x) || 1 : 0, AJ = globalThis.__apreton || {};
    this.court.group.updateMatrixWorld(); V.t.set(C.cx - dl * (AJ.sep ?? 0.05), (AJ.alto ?? MANOS.alto) + sac, C.cz + dl * (AJ.lado ?? 0.065)); this.court.group.localToWorld(V.t);
    const w = k[who] * k[who] * (3 - 2 * k[who]);
    R.updateMatrixWorld(true);
    const gira = (b, c, dir) => { b.getWorldPosition(V.a); c.getWorldPosition(V.b); const d = V.b.sub(V.a).normalize();
      V.q.setFromUnitVectors(d, dir); V.q2.copy(V.I).slerp(V.q, w); b.getWorldQuaternion(V.q3); V.q3.premultiply(V.q2);
      b.parent.getWorldQuaternion(V.q); b.quaternion.copy(V.q.invert().multiply(V.q3)); b.updateMatrixWorld(true); };
    // (el codo, donde tiene que estar para que la muñeca llegue justo al punto —los dos tramos del brazo con su largo de verdad—,
    // doblado hacia abajo y un poco hacia fuera y atrás, como el de una persona que tiende la mano)
    const S = arm.getWorldPosition(V.a.clone()), E0 = fore.getWorldPosition(V.b.clone()), H0 = hand.getWorldPosition(V.e.clone());
    const L1 = S.distanceTo(E0), L2 = E0.distanceTo(H0), eje = V.d.subVectors(V.t, S), dd = Math.min(eje.length(), (L1 + L2) * 0.995);
    if (dd < 1e-3) return; eje.normalize();
    const fuera = this.court.group.localToWorld(V.e.set(C.cx - dl * 1, 0, C.cz + dl * 1)).sub(this.court.group.localToWorld(V.b.set(C.cx, 0, C.cz))).normalize();
    const polo = V.b.set(0, -1, 0).addScaledVector(fuera, 0.45); polo.addScaledVector(eje, -polo.dot(eje)).normalize();
    const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const E = S.clone().addScaledVector(eje, a).addScaledVector(polo, hh);
    gira(arm, fore, V.e.subVectors(E, S).normalize());
    fore.getWorldPosition(V.a); V.d.subVectors(V.t, V.a); if (V.d.lengthSq() < 1e-6) return; V.d.normalize();
    gira(fore, hand, V.d);
    // (y la mano DE CANTO, como en un apretón de verdad —la foto del autor—: los dedos hacia el otro, algo hacia abajo, el pulgar
    // arriba y la palma de cara a la palma del otro. Se mide con sus nudillos: hacia dónde van los dedos —del puño al corazón— y
    // de qué lado está el pulgar —del meñique al índice—, y se gira la muñeca lo que falta)
    const { RightHandIndex1: I1, RightHandMiddle1: M1, RightHandPinky1: P1 } = B;
    if (I1 && M1 && P1 && p) {
      const W = V.W ||= { f: new T.Vector3(), a: new T.Vector3(), c: new T.Vector3(), f2: new T.Vector3(), a2: new T.Vector3(), c2: new T.Vector3(), m: new T.Matrix4(), m2: new T.Matrix4(), q: new T.Quaternion() };
      hand.getWorldPosition(V.a); M1.getWorldPosition(W.f); W.f.sub(V.a).normalize(); I1.getWorldPosition(W.a); P1.getWorldPosition(V.b); W.a.sub(V.b);
      W.a.addScaledVector(W.f, -W.a.dot(W.f)).normalize(); W.c.crossVectors(W.f, W.a);
      // (lo que se quiere: hacia el otro, bajando unos 24° —las dos manos se cruzan así en un apretón de verdad: con 10°, los dedos de
      // uno iban de frente contra los del otro—; el pulgar, arriba)
      const gq = this.court.group.getWorldQuaternion(W.q);
      W.f2.set(dl, -(AJ.baja ?? 0.45), 0).applyQuaternion(gq).normalize(); W.a2.set(0, 1, 0); W.a2.addScaledVector(W.f2, -W.a2.dot(W.f2)).normalize(); W.c2.crossVectors(W.f2, W.a2);
      W.m.makeBasis(W.f, W.a, W.c); W.m2.makeBasis(W.f2, W.a2, W.c2);
      const qa = new T.Quaternion().setFromRotationMatrix(W.m), qb = new T.Quaternion().setFromRotationMatrix(W.m2), d = qb.multiply(qa.invert());
      V.q2.copy(V.I).slerp(d, w); hand.getWorldQuaternion(V.q3); V.q3.premultiply(V.q2);
      hand.parent.getWorldQuaternion(V.q); hand.quaternion.copy(V.q.invert().multiply(V.q3)); hand.updateMatrixWorld(true);
    }
  }
  // EL BALANCEO DEL PASE ANTES DEL SAQUE (9 dic 2026, noche; el autor: «nos la pasa de una manera un tanto extraña. Es como si la pelota
  // saliera disparada de la mano… que haga un balanceo con el brazo como que te pasa la pelota, que sea más orgánico»). El que ha perdido
  // el tanto, con la pelota en la derecha: el brazo, casi estirado, baja y se va un poco atrás —la carga—, y luego se balancea hacia
  // delante por debajo, hacia el que saca, cada vez más deprisa; la suelta delante de la cadera, un poco por debajo de la horizontal, y
  // el brazo sigue un palmo más y vuelve a su postura. Como el juez al pasarla (fronton.js, lanzaJuez): cada hueso del brazo se gira lo
  // justo hacia donde toca, encima de su animación. La pelota va en la mano mientras tanto (su sitio en la palma se mueve con ella)
  // (DÓNDE TOCA EL SUELO LA PELOTA AL BOTARLA: debajo de la mano, pero nunca encima del pie. El autor, 10 dic 2026: «cuando vamos a sacar
  // y el rival pelotea la pelota y nos la pasa, que no se atraviese la pierna»; medido en el partido: la mano, al botar, queda encima de
  // la punta de la zapatilla derecha, y la pelota caía en ella y se metía 3,6 cm. Si la mano está encima del pie, el bote se aparta hacia
  // fuera —de la cadera hacia la mano, en horizontal— lo justo para caer al lado del pie: así la pelota baja casi derecha y por fuera de
  // la pierna (hacia delante, cruzaba por la rodilla al subir). Se calcula una vez por bote, para que la pelota no se mueva en el suelo si
  // se mueven los pies. v: la mano, en la cancha; devuelve el sitio del bote, en la cancha)
  boteSitio(who, v, r, k) {
    const T = this.T, grp = this.court?.group, C = (this.boteS ||= { p: new T.Vector3() });
    if (C.k === who + k) return C.p; C.k = who + k; C.p.copy(v);
    const side = this.o[who] || this.mateObjs?.[who], root = side?.rig?.char?.root; if (!root || !grp) return C.p;
    const B = (this.piesB ||= {})[who] ||= (() => { const o = {}; root.traverse(b => { if (!b.isBone) return; const n = b.name.replace(/^mixamorig:?/, ''); if (/^((Left|Right)(Foot|ToeBase)|Hips)$/.test(n) && !o[n]) o[n] = b; }); return o; })();
    root.updateMatrixWorld(true);
    const w = grp.localToWorld(new T.Vector3().copy(v)), f = new T.Vector3(), segs = [];
    for (const s of ['Left', 'Right']) { const a = B[s + 'Foot'], t = B[s + 'ToeBase']; if (!a || !t) continue;
      const A = a.getWorldPosition(new T.Vector3()), P = t.getWorldPosition(new T.Vector3()), d = P.clone().sub(A).setY(0), L = d.length(); if (L < 1e-4) continue; d.divideScalar(L); f.add(d);
      segs.push([A.addScaledVector(d, -PIE.talon), P.addScaledVector(d, PIE.punta)]); }
    if (!segs.length || f.lengthSq() < 1e-6) return C.p; f.normalize();
    // (hacia fuera: de la cadera a la mano; si la mano queda justo encima de la cadera, hacia delante)
    if (B.Hips) { const h = B.Hips.getWorldPosition(new T.Vector3()), o = w.clone().sub(h).setY(0); if (o.length() > 0.05) f.copy(o.normalize()); }
    const ab = new T.Vector3(), aq = new T.Vector3(), hace = PIE.ancho + r + 0.02;
    const cerca = (q) => { let m = Infinity; for (const [a, b] of segs) { ab.subVectors(b, a).setY(0); aq.subVectors(q, a).setY(0); const t = Math.max(0, Math.min(1, aq.dot(ab) / ab.lengthSq())); m = Math.min(m, aq.addScaledVector(ab, -t).length()); } return m; };
    for (let i = 0; i < 50 && cerca(w) < hace; i++) w.addScaledVector(f, 0.01);
    return C.p.copy(grp.worldToLocal(w));
  }
  paseIK(who, side, RP) {
    const T = this.T, g = this.game, R = side.rig?.char?.root; if (!R || !this.court?.group) return;
    const B = (this.paseB ||= {})[who] ||= (() => { const o = {}; R.traverse(b => { if (b.isBone) for (const n of ['RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'RightHandIndex1', 'RightHandMiddle1', 'RightHandPinky1']) if (!o[n] && new RegExp(n + '$').test(b.name)) o[n] = b; }); return o; })();
    const { RightArm: arm, RightForeArm: fore, RightHand: hand } = B; if (!arm || !fore || !hand) return;
    const F = RP.r, G = Math.PI / 180, ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    // (el ángulo del brazo, sobre la horizontal hacia el que saca —negativo, hacia abajo—, y cuánto manda sobre la animación)
    let ang, w;
    if (F.fase === 'balancea') { const s = F.s;
      // (como un péndulo: de colgando —-85°— atrás y abajo —-125°— y adelante, cada vez más deprisa, hasta soltarla a -38°, delante de la
      // cadera, a la altura de la cintura)
      ang = s < 0.4 ? (-85 - 40 * ease(s / 0.4)) * G : (-125 + 87 * Math.pow(ease((s - 0.4) / 0.6), 1.25)) * G;
      w = ease(s / 0.25); }
    else { const q = F.q; ang = (-38 + 30 * ease(q / 0.3)) * G; w = 1 - ease((q - 0.12) / 0.3); }   // (el brazo sigue hasta casi la horizontal y se suelta)
    // (el giro de la palma se deshace más despacio que el balanceo: la mano se queda abierta hacia arriba un momento y vuelve mientras baja el brazo)
    const wT = F.fase === 'balancea' ? w : 1 - ease((F.q - 0.2) / 0.5);
    if (!(w > 0.01) && !(wT > 0.01)) return;
    const V = this.paseV2 ||= { a: new T.Vector3(), b: new T.Vector3(), h: new T.Vector3(), d: new T.Vector3(), l: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), I: new T.Quaternion() };
    // (hacia el que saca, en horizontal y en el mundo)
    const P = g.players[who], S = g.players[RP.sv]; if (!P || !S) return;
    const gq = this.court.group.getWorldQuaternion(V.q3); V.h.set(S.x - P.x, 0, S.z - P.z); if (V.h.lengthSq() < 1e-6) return; V.h.normalize().applyQuaternion(gq); V.h.y = 0; V.h.normalize();
    // (Y POR FUERA DEL MUSLO —el autor, 15 dic 2026: «cuando balancea la mano para pasar la pelota, se atraviesa parte del muslo. Esto no puede
    // ser»; medido en su malla, hasta 6 cm dentro de la pernera—: el brazo, en el plano hacia el que saca, pasaba con la mano justo por donde
    // está el muslo. Como al lanzar algo por debajo, se abre un poco hacia fuera, más cuanto más abajo va la mano —unos 20° colgando—, y la mano
    // pasa por el lado de la pierna)
    const fuera = (V.f ||= new T.Vector3()).set(0, 0, 0); if (B.LeftArm) { R.updateMatrixWorld(true); arm.getWorldPosition(V.a); B.LeftArm.getWorldPosition(V.b); fuera.subVectors(V.a, V.b).setY(0); if (fuera.lengthSq() > 1e-8) fuera.normalize(); }
    const abre = (a) => 0.36 * Math.max(0, Math.cos(a + Math.PI / 2)) ** 1.5;
    V.d.copy(V.h).multiplyScalar(Math.cos(ang)).setY(Math.sin(ang)).addScaledVector(fuera, abre(ang)).normalize();
    const fueraX = fuera.x, fueraZ = fuera.z;
    // (la pelota, en la palma: dónde está respecto a la mano antes de mover el brazo, para llevarla con ella)
    const bw = F.fase === 'balancea' ? this.bolaW?.[who] : null, conBola = !!bw && bw.lengthSq() > 1e-6;
    R.updateMatrixWorld(true); if (conBola) V.l.copy(bw).applyMatrix4((this.paseInv ||= new T.Matrix4()).copy(hand.matrixWorld).invert());
    const wk = ease(w);
    const gira = (b, c, dir) => { b.getWorldPosition(V.a); c.getWorldPosition(V.b); const d = V.b.sub(V.a).normalize();
      V.q.setFromUnitVectors(d, dir); V.q2.copy(V.I).slerp(V.q, wk); b.getWorldQuaternion(V.q3); V.q3.premultiply(V.q2);
      b.parent.getWorldQuaternion(V.q); b.quaternion.copy(V.q.invert().multiply(V.q3)); b.updateMatrixWorld(true); };
    gira(arm, fore, V.d);
    // (el antebrazo, apenas doblado: unos 12° más hacia arriba que el brazo, como un brazo suelto que balancea)
    const a2 = ang + 12 * G, d2 = (V.e ||= new T.Vector3()).copy(V.h).multiplyScalar(Math.cos(a2)).setY(Math.sin(a2)); d2.x += fueraX * abre(a2) * 0.8; d2.z += fueraZ * abre(a2) * 0.8; d2.normalize(); gira(fore, hand, d2);
    // LA PALMA, HACIA ARRIBA (24 dic 2026; el autor: «cuando el rival nos pasa la pelota antes del saque, la pelota la pasa con la palma de la mano
    // mirando hacia abajo. Y nosotros, cuando pasamos una pelota, la solemos pasar con la palma mirando hacia arriba»). El balanceo solo apuntaba el
    // brazo y el antebrazo; la mano se quedaba como la traía la animación, con el dorso por delante. Ahora el brazo gira sobre sí mismo como al lanzar
    // algo por debajo: la palma mira siempre hacia donde va el balanceo —colgando, hacia el que saca; al soltarla, hacia arriba y hacia él—, con la
    // pelota encima. El giro se reparte: parte en el hombro (el brazo entero, hasta 60°) y el resto en el antebrazo, como en un brazo de verdad; y
    // siempre por el lado de la supinación —el pulgar hacia fuera—, nunca por el otro. Lo vigila prueba-posturas (PA1)
    const { RightHandIndex1: di, RightHandMiddle1: dm, RightHandPinky1: dp } = B;
    if (di && dm && dp && !globalThis.__paseSinPalma) {
      const X = this.paseX ||= { n: new T.Vector3(), t: new T.Vector3(), e: new T.Vector3(), c: new T.Vector3(), p: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion() };
      // (cuánto falta: el ángulo, alrededor del antebrazo, de la palma a su sitio; + es supinar)
      const falta = () => { R.updateMatrixWorld(true); fore.getWorldPosition(V.a); hand.getWorldPosition(V.b); X.e.subVectors(V.b, V.a).normalize();
        dm.getWorldPosition(X.c).sub(V.b); di.getWorldPosition(X.n); dp.getWorldPosition(X.p); X.n.sub(X.p); X.n.crossVectors(X.c, X.n).negate();
        X.n.addScaledVector(X.e, -X.n.dot(X.e)); if (X.n.lengthSq() < 1e-10) return 0; X.n.normalize();
        // (adónde tiene que mirar: el antebrazo, girado un cuarto de vuelta hacia arriba en el plano del balanceo)
        X.t.copy(V.h).multiplyScalar(-X.e.y).setY(X.e.dot(V.h)); X.t.addScaledVector(X.e, -X.t.dot(X.e)); if (X.t.lengthSq() < 1e-10) return 0; X.t.normalize();
        let f = Math.atan2(X.e.dot(X.c.crossVectors(X.n, X.t)), X.n.dot(X.t)); if (f < -Math.PI / 2) f += 2 * Math.PI; return f; };
      const tuerce = (b, c, f) => { b.getWorldPosition(V.a); c.getWorldPosition(V.b); X.q.setFromAxisAngle(V.b.sub(V.a).normalize(), f * ease(Math.max(0, wT)));
        b.getWorldQuaternion(V.q3); V.q3.premultiply(X.q); b.parent.getWorldQuaternion(X.q2); b.quaternion.copy(X.q2.invert().multiply(V.q3)); b.updateMatrixWorld(true); };
      const f0 = falta(); tuerce(arm, fore, Math.max(-0.5, Math.min(60 * G, f0 * 0.4)));
      const f1 = falta(); tuerce(fore, hand, Math.max(-0.5, Math.min(130 * G, f1)));
      if (globalThis.__paseDbg) globalThis.__paseDbg.push({ who, fase: F.fase, s: F.s ?? F.q, f0: f0 / G, f1: f1 / G, w: wT });
    }
    if (conBola) { hand.updateMatrixWorld(true); bw.copy(V.l).applyMatrix4(hand.matrixWorld); }
  }
  // (su cámara: mientras se acercan, abierta desde el fondo; ya juntos, de lado y a la altura del pecho, con los dos de perfil)
  // (el plano del que gana, celebrando: de frente, a la altura del pecho y a tres metros; si ha acabado pegado al frontis, desde detrás.
  // En la cancha —coordenadas de la cancha, como los demás planos de la ceremonia—)
  // (del lado en que el otro no se le pone delante: se elige una vez por fase, para que el plano no salte)
  camGanaPos() {
    const C = this.cere, p = C?.pts?.[C.gana], P = this.game.players[C?.gana || 'you'], x = p?.fx ?? p?.x ?? P.x, z = p?.fz ?? p?.z ?? P.z, d = z > 4.6 ? -3.2 : 3.2;
    if (C && C.camF !== C.fase) { C.camF = C.fase; const o = C.pts?.[C.pierde], Q = this.game.players[C.pierde], ox = o?.fx ?? o?.x ?? Q?.x, oz = o?.fz ?? o?.z ?? Q?.z, W = COURT.W / 2;
      let best = -Infinity; C.camOx = 0.9;
      for (const c of [0.9, -0.9, 1.8, -1.8, 0]) { const cx = Math.max(-W + 0.3, Math.min(W + 1.5, x + c)), cz = z + d;
        const a1 = Math.atan2(x - cx, z - cz), a2 = ox == null ? a1 + 3 : Math.atan2(ox - cx, oz - cz), sep = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)));
        const sc = Math.min(sep, 0.9) - 0.15 * Math.abs(c); if (sc > best) { best = sc; C.camOx = c; } } }
    return [[x + (C?.camOx ?? 0.9), 1.5, z + d], [x, 1.08, z]];
  }
  camGana() { const r = this.camGanaPos(); this.cabe(r[0], r[1]); return r; }
  camManos() {
    const C = this.cere, x = C.cx, z = C.cz;
    const ancha = [[x + 1.2, 2.3, z + 7], [x, 1.0, z]], cerca = [[x + 0.35, 1.45, z + 3.1], [x, 1.1, z]];
    if (C.fase === 'espera' || C.fase === 'va') { const k = C.fase === 'va' ? Math.min(1, (C.t - C.t0) / 5) : 0, e = k * k * (3 - 2 * k); const r = [0, 1].map(i => ancha[i].map((v, j) => v + (cerca[i][j] - v) * e)); this.cabe(r[0], r[1]); return r; }
    this.cabe(cerca[0], cerca[1]); return cerca;
  }
  // ------------------------------------------------------------ la repetición de cada tanto
  // Se graba el tanto (desde que se bota para sacar hasta un momento después de cantarlo) y, al cantarlo, se repite desde
  // otro plano (alternando la contracancha en alto y el frontis), con cámara lenta en el final; tocando se salta
  record(dt) {
    const g = this.game, ph = g.phase;
    // (un saque nuevo: empieza otra grabación; y lo pegado hasta ahora no cuenta como golpe de esta)
    if (ph === 'servePrep' && this.recPh !== 'servePrep') { this.rec = []; this.recT = 0; this.recGT = Object.fromEntries(Object.entries(this.golpeEn || {}).map(([w, c]) => [w, c?.t])); }
    this.recPh = ph;
    if (!this.rec || !(ph === 'servePrep' || ph === 'rally' || (ph === 'point' && g.phaseT < 1.1))) return;
    while (this.recT > 8 && this.rec.length > 1) this.recT -= this.rec.shift().dt;   // (los 8 últimos segundos, sea cual sea la pantalla: se repiten 5 y un poco)
    const P = {}; for (const id of g.ids) { const sd = this.o[id] || this.mateObjs?.[id]; if (sd?.obj && sd.obj.visible !== false) P[id] = [sd.obj.position.x, sd.obj.position.y, sd.obj.position.z, sd.obj.rotation.y, { ...(this.recSt?.[id] || {}) }, this.grabaPose(sd)]; }
    // (quién ha pegado en esta imagen —un golpeEn nuevo, sin el saque—: en la repetición la pelota sale de su palma, como jugando; stepReplay)
    let gp = null; for (const w in this.golpeEn || {}) { const c = this.golpeEn[w]; if (c && c.t !== (this.recGT ||= {})[w]) { this.recGT[w] = c.t; gp = w; } }
    // (con qué mano y en qué sitio: sin eso, la repetición llevaba la pelota a la mano del último golpe del tanto, no a la de este; preparaRepe)
    const gch = gp ? (this.o[gp] || this.mateObjs?.[gp])?.rig?.char : null, gk = gp ? (gch?._ge && gch._ge.n !== 'SaqueG' ? gch._ge.n : null) || gch?.golpeVivo || this.golpeDe?.[gp] || '' : '', gl = gp ? (/L$/.test(gk) || /^Gancho/.test(gk) ? 'L' : 'R') : null, gw = gp ? this.court.group.worldToLocal(this.golpeEn[gp].w.clone()) : null;
    // (y mientras la pelota va en la mano del que saca —llevándola, botándola, soltándola—, la pelota tal como se ha dibujado, con su
    // tamaño: en la repetición se ponía donde la tenía el juego, lejos de la mano —medido, a tres metros en el saque—)
    const C = this.court, enMano = !!C?.ball && (ph === 'servePrep' || (ph === 'rally' && g.rally?.serve && g.rally.hits === 1 && g.phaseT < 0.3));
    const b = g.ball.p; this.recT = (this.recT || 0) + dt; const ch = this.recCh; this.recCh = null; this.rec.push({ dt, b: [b.x, b.y, b.z], ch, P, call: !!this.recCall, g: gp, gl, gk, gc: gw ? [gw.x, gw.y, gw.z] : null, ph, bd: enMano ? [C.ball.position.x, C.ball.position.y, C.ball.position.z] : null, es: enMano ? C.ball.scale.x : 1 }); this.recCall = false;
  }
  // (LA REPETICIÓN ENSEÑA LO QUE PASÓ, HUESO A HUESO —22 dic 2026; el autor: «en las repeticiones no se ven exactamente los movimientos reales y el
  // golpeo real»—. Se grababa de cada pelotari dónde estaba y lo que se le pedía —correr, armar, pegar—, y en la repetición se le volvía a animar con
  // eso: a otro ritmo —la cámara lenta—, arrancando a medias y sin lo que el cuerpo hace de una imagen para otra, el golpe salía parecido, no igual.
  // Ahora se graba la postura ya dibujada —el giro de cada hueso, y la posición de los que se mueven de su sitio— y la cara, y la repetición la pone
  // tal cual, mezclando entre dos imágenes en la cámara lenta. Unos 600 bytes por pelotari e imagen: un tanto de 8 s, medio mega. SIN=__repeVieja)
  huesosDe(sd) {
    const ch = sd?.rig?.char; if (!ch?.root) return null;
    if (sd._hz?.root !== ch.root) { const L = []; ch.root.traverse(o => { if (o.isBone || (!o.isMesh && !o.isLight && !o.isCamera && !o.isLine && !o.isPoints && !o.isSprite)) L.push(o); }); sd._hz = { root: ch.root, L, rest: L.map(o => o.position.clone()), mov: [], enMov: new Set() }; }
    return sd._hz;
  }
  grabaPose(sd) {
    if (globalThis.__repeVieja) return null; const Z = this.huesosDe(sd); if (!Z) return null;
    const L = Z.L, n = L.length, q = new Int16Array(n * 4); let mas = false;
    for (let i = 0, k = 0; i < n; i++, k += 4) { const o = L[i], Q = o.quaternion; q[k] = Math.round(Q.x * 32767); q[k + 1] = Math.round(Q.y * 32767); q[k + 2] = Math.round(Q.z * 32767); q[k + 3] = Math.round(Q.w * 32767);
      if (!Z.enMov.has(i) && o.position.distanceToSquared(Z.rest[i]) > 1e-10) { Z.enMov.add(i); mas = true; } }
    if (mas) Z.mov = [...Z.enMov];
    const m = Z.mov, pp = new Float32Array(m.length * 3); for (let j = 0; j < m.length; j++) { const P = L[m[j]].position; pp[j * 3] = P.x; pp[j * 3 + 1] = P.y; pp[j * 3 + 2] = P.z; }
    const F = sd.rig.char.face; return { q, p: pp, m, c: F ? [F.mouth, F.brow, F.hand] : null };
  }
  ponPose(sd, A, B, al, dt) {
    if (!A) return false; const Z = this.huesosDe(sd); if (!Z || A.q.length !== Z.L.length * 4) return false;
    const L = Z.L, qa = A.q, qb = B && al > 0 && B.q.length === qa.length ? B.q : null;
    for (let i = 0, k = 0; i < L.length; i++, k += 4) { let x = qa[k], y = qa[k + 1], z = qa[k + 2], w = qa[k + 3];
      if (qb) { let x2 = qb[k], y2 = qb[k + 1], z2 = qb[k + 2], w2 = qb[k + 3]; if (x * x2 + y * y2 + z * z2 + w * w2 < 0) { x2 = -x2; y2 = -y2; z2 = -z2; w2 = -w2; } x += (x2 - x) * al; y += (y2 - y) * al; z += (z2 - z) * al; w += (w2 - w) * al; }
      const h = Math.hypot(x, y, z, w) || 1; L[i].quaternion.set(x / h, y / h, z / h, w / h); }
    // (los que se mueven de su sitio —la cadera, sobre todo—: los que esta imagen no trae, a su sitio de siempre)
    for (const i of Z.mov) L[i].position.copy(Z.rest[i]);
    const m = A.m, pa = A.p, pb = qb && B.m === m ? B.p : null;
    for (let j = 0, k = 0; j < m.length; j++, k += 3) { let x = pa[k], y = pa[k + 1], z = pa[k + 2]; if (pb) { x += (pb[k] - x) * al; y += (pb[k + 1] - y) * al; z += (pb[k + 2] - z) * al; } L[m[j]].position.set(x, y, z); }
    const ch = sd.rig.char, F = ch.face; if (A.c && F && ch.setFace && (F.mouth !== A.c[0] || F.brow !== A.c[1] || F.hand !== A.c[2])) ch.setFace(A.c[0], A.c[1], A.c[2]);
    ch.root.updateMatrixWorld(true); ch._sombraPies?.(dt);
    return true;
  }
  startReplay(F = this.rec || [], hl = null) {
    if (F.length < 30) { if (hl) this.sigHl(); return; }
    let ts = 0; for (const f of F) { f.ts = ts; ts += f.dt; }
    const call = F.find(f => f.call)?.ts ?? ts; let t0 = Math.max(0, call - 5);   // (los 5 últimos segundos del tanto y lo de después)
    // (SIN EL SAQUE A MEDIAS —16 dic 2026, noche; el autor: «que en las repeticiones también se vea perfectamente cómo la pelota toca la mano»—:
    // si los 5 segundos empiezan con el saque ya en marcha, el movimiento del que saca arranca a destiempo y la pelota, que va donde se dibujó
    // jugando, queda lejos de su mano —medido: a 92 cm una imagen antes del golpe—. Entonces la repetición empieza con la pelota ya en juego,
    // si aún queda peloteo que ver)
    { const iS = F.findIndex(f => f.ts >= t0), fS = F[iS];
      if (fS && (fS.ph === 'servePrep' || fS.bd)) { const j = F.findIndex((f, k) => k > iS && f.ph === 'rally' && !f.bd); if (j > 0 && call - F[j].ts > 0.8) t0 = F[j].ts; } }
    const RP = this.txt.replay || TEXT.es.replay, H = hl?.h, ganador = H ? H.winner : this.lastWin;
    const n = (this.repN = (this.repN || 0) + 1), w = (H ? hl.n === 1 : n % 5 === 4) && F.some(f => f.P[ganador]) ? ganador : null;   // (una de cada cinco, desde el que gana; en los highlights, el mejor)
    this.replay = { F, t: t0, end: ts, d0: ts - t0, call, i: Math.max(0, F.findIndex(f => f.ts >= t0)), n, w, hl: !!H }; this.preBola = null;
    // (LOS CUERPOS, YA EN MARCHA —22 dic 2026—: la repetición empezaba con los pelotaris en la postura en que los dejó el final del tanto y,
    // si en ese momento había un golpe, al brazo no le daba tiempo a llegar y la pelota salía lejos de la mano. Lo grabado un poco antes
    // del corte se recorre ahora sin enseñarlo, y en la primera imagen que se ve ya vienen del movimiento que toca)
    this.preparaRepe(this.replay);
    { const R = this.replay; R.t = Math.max(0, t0 - 0.9); R.i = Math.max(0, F.findIndex(f => f.ts >= R.t));
      while (R.t < t0) { const d = Math.min(1 / 30, t0 - R.t); R.t += d; this.posaRep(d); } }
    // (la repetición, comentada como en la tele: «aquí la repetición» y lo que explica Edurne del golpe que ganó el tanto —comenta.js, repeticion—;
    // solo si esas frases están grabadas, y no en los resúmenes del final)
    if (!H && this.com?.on && this.game?.mode === 'match') { const x = this.game.stats?.log?.at?.(-1); const f = this.com.repeticion(x || {}); if (f) this.decir(f, 500, true); }
    const que = H ? [H.nm, H.quien, H.marcador].filter(Boolean).join(' · ') : '', el = this.repEl = this.rotuloRepe(!!H, hl?.n, w, que);
    // (en los highlights, un rótulo grande en el centro al empezar cada uno: el número y lo que fue)
    if (H) { this.hlEl?.remove(); const c = this.hlEl = document.createElement('div'); c.className = 'pel-hlts'; c.innerHTML = `<small>${esc(RP.hl || TEXT.es.replay.hl)}</small><b>${esc((RP.hlN || TEXT.es.replay.hlN)(hl.n))}</b>${que ? `<span>${esc(que)}</span>` : ''}`; this.hud.root.appendChild(c); setTimeout(() => { if (this.hlEl === c) { c.remove(); this.hlEl = null; } }, 2200); this.audio.aplauso(0.45, 2.6); }
    this.hud.root.appendChild(el); this.hud.root.classList.add('repe'); this.camInit = false; this.colocaRep();
    this.repSkip = (e) => { e.stopPropagation?.(); this.saleRep(); };   // (y sale con su cortinilla: saleRep)
    this.repArm = setTimeout(() => { if (this.replay) { addEventListener('pointerdown', this.repSkip, true); addEventListener('keydown', this.repSkip, true); } }, 300);
  }
  /** El rótulo de la repetición. hl: es de «Lo mejor», con su número n y lo que fue (que); w: desde los ojos de quién. (Aparte, para que tools/prueba-rotulos.mjs mida el de verdad) */
  rotuloRepe(hl, n, w, que = '') {
    const RP = this.txt.replay || TEXT.es.replay, el = document.createElement('div'); el.className = 'pel-rep' + (hl ? ' hl' : '');
    const pv = hl ? `<span class="pv">${esc((RP.hlN || TEXT.es.replay.hlN)(n))}</span>` : w ? `<span class="pv">${esc((RP.desde || TEXT.es.replay.desde)(this.nomLimpio(w)))}</span>` : '';
    el.innerHTML = `<div class="pel-rep-b"><i aria-hidden="true"></i><b>${esc(hl ? (RP.hl || TEXT.es.replay.hl) : RP.label)}</b>${pv}</div>${que ? `<span class="pel-hl-que">${esc(que)}</span>` : ''}<div class="pel-rep-p"><small>${esc(RP.skip)}</small><span class="sl">${esc(RP.slow)}</span></div>`;
    // («Cámara lenta», en la fila de abajo y al final: en la de arriba la ensanchaba a media repetición, ya colocada, y se
    // metía en el marcador; y de pie, en euskera, se salía de la pantalla. 28 dic 2026)
    return el;
  }
  // el sudor del cansado (desde algo menos de la mitad de la barra): sobre la cabeza, sus gotas de sudor, que laten, y
  // gotas que le saltan y caen, más a menudo cuanto más cansado. Se ve desde la cámara, también en el rival lejos: así
  // se sabe quién va cansado sin mirar la barra. Unas pocas gotas por pelotari, que se reutilizan
  suda(who, tired, obj, dt) {
    const T = this.T, grp = this.court?.group; if (!T || !grp || !obj) return;
    const D = (this.gotas ||= {})[who] ||= { t: 0.5, p: [], ph: Math.random() * 6 };
    const gota = (x, cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy - r * 1.6); x.bezierCurveTo(cx + r * 1.1, cy - r * 0.4, cx + r, cy + r, cx, cy + r); x.bezierCurveTo(cx - r, cy + r, cx - r * 1.1, cy - r * 0.4, cx, cy - r * 1.6); x.closePath(); };
    if (!this.gotaMat) {
      const c = document.createElement('canvas'); c.width = 32; c.height = 48; const x = c.getContext('2d');
      x.fillStyle = '#bfe6ff'; gota(x, 16, 28, 12); x.fill();
      x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(12, 30, 3, 6, -0.3, 0, Math.PI * 2); x.fill();
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
      this.gotaMat = new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false });
      // (el aviso de la cabeza: tres gotas con su borde oscuro, para que se lean sobre la pared y sobre el cielo)
      const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const y = c2.getContext('2d');
      y.lineWidth = 7; y.strokeStyle = '#123a5c'; y.fillStyle = '#9fdcff';
      for (const [cx, cy, r] of [[40, 72, 20], [88, 58, 16], [74, 104, 11]]) { gota(y, cx, cy, r); y.stroke(); y.fill(); }
      y.fillStyle = 'rgba(255,255,255,.95)'; for (const [cx, cy, r] of [[34, 74, 5], [83, 60, 4]]) { y.beginPath(); y.ellipse(cx, cy, r * 0.7, r * 1.4, -0.3, 0, Math.PI * 2); y.fill(); }
      const t2 = new T.CanvasTexture(c2); t2.colorSpace = T.SRGBColorSpace;
      this.sudorMat = new T.SpriteMaterial({ map: t2, transparent: true, depthWrite: false, depthTest: false });
    }
    if (!D.aviso) { D.aviso = new T.Sprite(this.sudorMat.clone()); D.aviso.renderOrder = 4; D.aviso.visible = false; grp.add(D.aviso); }
    // (SOLO MIENTRAS SE JUEGA —16 dic 2026, noche; el autor: «cuando ha acabado el partido todavía salían los símbolos del sudor en los
    // jugadores»—: con el partido acabado —el apretón de manos, la celebración, la despedida—, en la salida con los jueces, en la presentación y
    // en las repeticiones, ni el aviso ni las gotas: el cansancio es cosa del juego, no de la ceremonia)
    const ph = this.game.phase, vivo = ph !== 'intro' && ph !== 'end' && !this.cere && !this.replay;
    { const k = Math.max(0, Math.min(1, (tired - 0.3) / 0.3)), A = D.aviso; A.visible = k > 0 && vivo;
      if (A.visible) { D.ph += dt * (2 + tired * 3); grp.worldToLocal(this.v3.copy(obj.position)); const s = 0.42 * (1 + Math.sin(D.ph) * 0.08);
        A.position.set(this.v3.x + 0.28, 2.15 + Math.sin(D.ph * 0.5) * 0.05, this.v3.z); A.scale.set(s, s, 1); A.material.opacity = 0.35 + k * 0.65; } }
    if (tired > 0.25 && vivo && (D.t -= dt) <= 0) {
      D.t = (1.1 - tired * 0.75) * (0.7 + Math.random() * 0.6);
      let g = D.p.find(q => !q.vida);
      if (!g && D.p.length < 6) { const s = new T.Sprite(this.gotaMat.clone()); s.scale.set(0.11, 0.165, 1); s.renderOrder = 2; grp.add(s); g = { s, v: new T.Vector3(), vida: 0 }; D.p.push(g); }
      if (g) {
        grp.worldToLocal(this.v3.copy(obj.position)); const a = Math.random() * Math.PI * 2;
        g.s.position.set(this.v3.x + Math.cos(a) * 0.12, 1.72 + Math.random() * 0.12, this.v3.z + Math.sin(a) * 0.12);
        g.v.set(Math.cos(a) * 0.7, 1.1 + Math.random() * 0.6, Math.sin(a) * 0.7); g.vida = 0.75; g.s.visible = true;
      }
    }
    for (const q of D.p) {
      if (!q.vida) continue;
      q.vida = Math.max(0, q.vida - dt); q.v.y -= 7 * dt; q.s.position.addScaledVector(q.v, dt);
      q.s.material.opacity = Math.min(1, q.vida * 3); if (!q.vida || q.s.position.y < 0.05) { q.vida = 0; q.s.visible = false; }
    }
  }
  /** ¿Se está jugando? (para bajar la música: no en la presentación, el sorteo, las repeticiones, el descanso ni el final) */
  enJuego() { const ph = this.game?.phase; return !!ph && this.active && !this.replay && !this.hud.panelEl && ['serveWait', 'servePrep', 'rally', 'point'].includes(ph); }
  // (el rótulo de la repetición, arriba a la izquierda; si se cruza con el marcador, justo debajo de él, con su hueco)
  colocaRep() {
    const el = this.repEl, top = this.hud.$('.pel-top'); if (!el || !top) return;
    el.style.top = ''; const a = el.getBoundingClientRect(), m = top.getBoundingClientRect(), H = this.hud.root.getBoundingClientRect();
    if (a.right + 12 > m.left && a.top < m.bottom && m.width > 0) el.style.top = `${Math.round(enCss(m.bottom - H.top) + 12)}px`;
  }
  // (lo que te dice el botillero, a los s segundos, con el reloj del partido —el de los datos de la pelota, para que nunca hablen a la vez— y nunca encima de la repetición —22 dic 2026: salía
  // a los 1,5 s del tanto, justo cuando empieza—: si la hay, al acabar. Y si para entonces ya se está sacando o es el descanso, se calla: esa frase llega tarde)
  diceBotillero(texto, s) { this.botPend = { texto, a: this.t + s }; }
  sacaBotillero() {
    const B = this.botPend; if (!B || this.paused || this.t < B.a || (this.repAt && this.t < this.repAt + 0.3)) return;
    this.botPend = null; const tarde = this.game.phase === 'rally' || this.game.phase === 'servePrep' || !!this.desc;
    if (!tarde) this.o.onEvent?.({ type: 'botilleroDice', texto: B.texto });
  }
  // (UN DATO DE LA PELOTA O DEL FRONTÓN, DE BOCA DE LOS COMENTARISTAS —29 dic 2026; el autor: «sería muy interesante que durante el juego se dieran datos sobre la pelota… Mucha cultura»
  // y, al verlos escritos: «No quiero que estén en pantalla, que sean burbujas de conversación. Quiero que lo digan los comentaristas»—. Lo que cuentan, comenta.js (cuenta): lo de ese frontón
  // y la historia de la pelota. Antes de un saque y en cuanto se callan, con cinco tantos o más entre uno y otro y cuatro como mucho; ni en los dos primeros tantos ni con el partido para acabar.
  // Si se saca antes de que haya hueco, vale hasta el tercer golpe; después, se deja para otro saque)
  tocaDato(g) {
    const c = this.com, n = g.score.you + g.score.rival; this.datoA = null; if (!c?.on || g.mode !== 'match' || n < 3 || Math.max(g.score.you, g.score.rival) >= g.target - 3) return;
    if (c.tocaCuento()) this.datoA = this.t + 1.1;
  }
  cuentaDato() {
    if (this.datoA == null || this.t < this.datoA || this.paused || this.desc || this.replay) return; const g = this.game, V = this.voz;
    if (!/^(serveWait|servePrep|rally)$/.test(g.phase) || (g.phase === 'rally' && (g.rally?.hits || 0) > 3)) { if (g.phase !== 'serveWait') this.datoA = null; return; }
    if (V?.habla_ || performance.now() - (V?.ultFin || 0) < (V?.ultR === 'e' ? 3600 : 700)) return;   // (Edurne no va dos veces seguidas: voz.js, habla)
    this.datoA = null; this.decir(this.com.cuenta(this.vocesC?.sede));
  }
  endReplay() {
    if (!this.replay) return;
    this.replay = null; clearTimeout(this.repArm); this.preBola = null;
    if (this.court?.ball && !this.escSaque) this.court.ball.scale.setScalar(1);   // (la pelota, a su tamaño: la repetición la pone pequeña en la mano del saque)
    removeEventListener('pointerdown', this.repSkip, true); removeEventListener('keydown', this.repSkip, true);
    this.repEl?.remove(); this.repEl = null; this.hud.root.classList.remove('repe'); this.camInit = false;
    if (this.hlCola) this.sigHl();   // (en los highlights, el siguiente; tras el último, el panel del final)
    this.destapa();
  }
  // LA CORTINILLA DE LA REPETICIÓN (23 dic 2026; el autor: «Si el tanto es muy bueno hay una repetición con animación de entrada y salida»; y el 29 dic:
  // «debe tener mucho más motion graphics, mucho más animado, mucho más visual»): las franjas de colores entran de mayor a menor y tapan la pantalla, la
  // pelota cae rodando en el centro y salta la palabra (rotulosTele.js). Tapada, se cambia del partido a la repetición —que espera quieta a que se lea,
  // quieta— y las franjas salen por el otro lado (destapa). De vuelta al partido, al revés y más corta, sin palabra. Si lo que tenía que venir no viene, se
  // destapa sola: nunca se queda tapando. CORT: lo que tarda en tapar, y lo que se queda la palabra
  cortinilla(sale) {
    if (!this.hud?.root) return;
    if (this.wipe) { clearTimeout(this.wipe.tope); this.wipe.el.remove(); }
    const el = cortinillaEl(sale, (this.txt.replay || TEXT.es.replay).label); this.hud.root.appendChild(el); this.audio?.cortinilla?.(); if (!sale) this.audio?.remate?.(0.3, 0.6);
    const W = this.wipe = { el, sale: !!sale }; W.tope = setTimeout(() => { if (this.wipe === W) this.destapa(); }, 2400);
  }
  destapa() {
    const W = this.wipe; if (!W) return; this.wipe = null; clearTimeout(W.tope);
    setTimeout(() => { W.el.classList.add('fuera'); setTimeout(() => W.el.remove(), 520); }, 110);   // (una décima tapada: lo nuevo ya está dibujado debajo)
  }
  /** La repetición se acaba —ha llegado al final o se ha tocado para saltarla—: la cortinilla y, cuando tapa, de vuelta al partido (stepReplay). */
  // (tocada aún tapada, con la palabra puesta: de vuelta sin más, que la cortinilla ya está)
  saleRep() { const R = this.replay; if (!R || R.sale != null) return; if (this.wipe && !this.wipe.sale) { this.endReplay(); return; } R.sale = CORT.tapa; this.cortinilla(true); }
  /** ¿Ha sido un tanto muy bueno? Los que se repiten (23 dic 2026): un peloteo largo —diez golpes acabando en tanto limpio, o dieciséis acabe como
   *  acabe—; o el golpe que lo decide: un súper golpe, un pelotazo —uno de los que se cantan, a tope y en el momento justo— tras cuatro golpes, o una
   *  volea tras seis. Un saque que no vuelve o un fallo a los pocos golpes, no. n: los golpes del peloteo; u: el último golpe.
   *  (Con «uno de los que se cantan» a secas, casi todos los tantos limpios lo eran: medido, 17 de 18) */
  tantoMuyBueno(e, limpio, n = this.rallyN || 0, u = this.ultGolpe) {
    const suyo = !!limpio && !!u && this.game.side(u.who) === e.winner;
    return n >= 16 || (!!limpio && n >= 10) || (suyo && (!!u.super || (!!u.pelotazo && n >= 4) || (!!u.volea && n >= 6)));
  }
  // ------------------------------------------------------------ los highlights
  // Los tres mejores tantos del partido, al acabar (lo pidió el autor el 17 de noviembre de 2026): de cada tanto se guarda su
  // grabación con una nota (los golpes del peloteo, un golpe ganador de los que deciden, de volea, si lo ganas tú, el último
  // tanto) y se quedan los tres mejores. Al final se repiten del tercero al primero, con su rótulo, y después el panel
  guardaHl(e, limpio) {
    const g = this.game, F = this.rec; if (!F || F.length < 30) return;
    const u = this.ultGolpe, suyo = !!u && g.side(u.who) === e.winner && limpio;
    const nota = (this.rallyN || 0) + (suyo ? 2.5 : 0) + (suyo && u.golpazo ? 4 : 0) + (suyo && u.volea ? 1.5 : 0) + (e.winner === 'you' ? 2 : 0) + (e.final ? 4 : 0) + Math.random() * 0.4;
    const h = { F, nota, winner: e.winner, nm: suyo ? u.nm : '', quien: this.nomLimpio(e.winner), marcador: e.score ? `${e.score.you}-${e.score.rival}` : '', i: this.hlN = (this.hlN || 0) + 1 };
    this.hl = [...(this.hl || []), h].sort((a, b) => b.nota - a.nota).slice(0, 3);
  }
  // ------------------------------------------------------------ la grada tras un buen tanto
  // (18 de noviembre de 2026, el autor: «una vista de dron de todos los espectadores cuando se levantan a aplaudir,
  // cuando se ha hecho un buen tanto. La imagen del público siempre es interesante»; y el 19, visto el primero, que
  // volaba por delante de la grada: «las cámaras no se ponen ahí»). Tras un buen tanto —un peloteo largo, un golpe de
  // los que deciden o una volea que lo acaba—, medio segundo después de cantarlo, dos planos de la grada desde donde
  // están las cámaras de una retransmisión de pelota: primero la principal, alta al fondo de la cancha (donde la fija
  // clásica), que cierra el plano sobre la grada mientras la gente se levanta; después, con un corte, la de pie de
  // cancha, en la contracancha junto al frontis, a la altura de una persona, que mira a lo largo de las primeras filas
  // mientras aplauden. Ninguna se mete en la cancha ni vuela. Dura 3,4 s: la pausa del tanto se alarga para que quepa
  // (game.js, pausaTanto) y la repetición, si está puesta, viene después. Nunca dos tantos seguidos; sin la cámara
  // dinámica, o si se juega con la cámara del cuerpo, no. En las pruebas automáticas, solo con window.__dron (que además
  // lo pone en cada tanto)
  // (y desde la noche del 20 de noviembre de 2026, fuera: el público de cerca son retratos planos que se ven pixelados,
  // con las cabezas grandes y sin cuerpo. El autor, con una captura de este plano: «mira qué mal se ven los vecinos en la
  // cámara de dron. Si se van a ver así, prefiero que no se vean». Se queda el código por si vuelve con otro público)
  dronGrada(e, limpio) {
    if (!PLANO_GRADA) return;
    const g = this.game, u = this.ultGolpe, suyo = !!u && g.side(u.who) === e.winner && limpio, n = this.rallyN || 0;
    this.dronN = (this.dronN ?? 2) + 1;
    const forzado = !!window.__dron;
    if (e.final || !this.camDyn || this.fp?.on || (navigator.webdriver && !forzado) || !this.cajaGrada()) return;
    const bueno = limpio && (n >= 6 || (suyo && (u.golpazo || (u.volea && n >= 3))));
    if (!(forzado || (bueno && this.dronN >= 2))) return;
    const D = this.dron = { t0: this.t + 0.5, dur: 3.4, dir: (this.dronDir = -(this.dronDir || 1)) };
    this.dronN = 0; g.pausaTanto = 0.5 + D.dur + 0.25;
    if (this.repAt) this.repAt = D.t0 + D.dur;   // (la repetición, después)
    // (con el color del que ha hecho el tanto: en pie, solo su cuadrilla. El autor, 16 dic 2026: «hace un tanto el de rojo y se levantan los de rojo
    // y los de azul. Y esto no puede ocurrir»)
    this.o.onEvent?.({ type: 'grada', dur: 3, lado: e?.winner ? this.cols[e.winner] : null });
  }
  // la grada con gente, en las medidas de la cancha: su centro, hacia dónde mira (f), a lo largo (s) y lo que ocupa
  cajaGrada() {
    if (this._grada !== undefined) return this._grada;
    const C = this.court, sp = (C.ocupados || []).filter(p => C.dePie ? p[0] > 0 : p[1] > 0.3);   // (de pie, los de la derecha: los de enfrente quedan al otro lado de la cancha)
    if (!(C.seated || C.dePie) || sp.length < 12) return (this._grada = null);
    let x = 0, z = 0, fx = 0, fz = 0, y0 = Infinity, y1 = -Infinity;
    for (const p of sp) { x += p[0]; z += p[2]; fx += Math.sin(p[3]); fz += Math.cos(p[3]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const m = sp.length, k = Math.hypot(fx, fz) || 1; x /= m; z /= m; fx /= k; fz /= k;
    let a0 = Infinity, a1 = -Infinity, df = -Infinity;
    for (const p of sp) { const a = (p[0] - x) * -fz + (p[2] - z) * fx, d = (p[0] - x) * fx + (p[2] - z) * fz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); df = Math.max(df, d); }
    return (this._grada = { x, z, fx, fz, a0, a1, df, y0, y1 });
  }
  /** Los planos de la grada en el momento u (0 al empezar, 1 al acabar): dónde está la cámara, a dónde mira, con qué
   *  campo (fov) y cuál de los dos es (n: con cada cambio, un corte), en las medidas de la cancha */
  planoDron(u) {
    const G = this._grada, D = this.dron; if (!G || !D) return null;
    const len = G.a1 - G.a0, mid = (G.a0 + G.a1) / 2, yG = (G.y0 + G.y1) / 2, port = VENTANA.w < VENTANA.h;
    const en = (a, d, y) => [G.x - G.fz * a + G.fx * d, y, G.z + G.fx * a + G.fz * d];
    if (u < 0.5) {
      // 1. la principal: alta, al fondo de la cancha y algo a la derecha, como la fija clásica; con el teleobjetivo, el
      // plano se va cerrando despacio sobre la grada y recorre un poco lo largo de ella
      const e = u / 0.5, k = e * e * (3 - 2 * e), zf = Math.min(COURT.L + 1.4, COURT.REBOTE - 0.6);
      const la = en(mid + D.dir * len * (-0.1 + 0.2 * k), G.df * 0.15, yG + 0.5);
      return { n: 1, p: [1.6, 8.8, zf], l: la, fov: (port ? 40 : 32) - 8 * k };
    }
    // 2. la de pie de cancha: en la contracancha, delante de la primera fila y en la punta de la grada que da al frontis,
    // a la altura de una persona; mira a lo largo de las filas y se desliza un poco, como una cámara al hombro
    const e = (u - 0.5) / 0.5, z0 = G.z + G.fx * G.a0, z1 = G.z + G.fx * G.a1, s = z0 <= z1 ? 1 : -1, aIni = s > 0 ? G.a0 : G.a1;
    // (algo antes de donde empieza la grada, para que la cabeza del primero no tape medio plano; pegada a la grada, por
    // fuera de la fila de los jueces de la contracancha, que si no salían de espaldas delante; y sobre una tarima, a 2 m)
    const p = en(aIni - s * 2.4 + s * 0.9 * e, G.df + 0.9, 2), W2 = COURT.W / 2 + 0.4;
    // (nunca dentro de la cancha: si la grada es de un lado, en su contracancha; si es la del fondo, detrás de la última raya)
    if (G.fx < -0.3) p[0] = Math.max(p[0], W2); else if (G.fx > 0.3) p[0] = Math.min(p[0], -W2);
    if (G.fz < -0.3) p[2] = Math.max(p[2], COURT.L + 0.4);
    const l = en(aIni + s * len * (0.5 + 0.1 * e), G.df - 2.6, G.y0 + 1.5);
    return { n: 2, p, l, fov: port ? 46 : 36 };
  }
  finPartido(e) {
    this.finE = e;   // (para el vigía: si lo de después se queda a medias, el panel del final igual, vigia)
    // (el resultado, al que lo guarde ya —el torneo, game/townDeportes.js—: antes solo se apuntaba al pulsar «Continuar» en el panel, y si el
    // juego se cerraba en el apretón de manos, el baile o las repeticiones, el partido se perdía)
    if (!this.alAcabarHecho && this.game.mode === 'match' && !e.reto) { this.alAcabarHecho = true;
      try { this.o.alAcabar?.({ win: !!e.win, you: e.score?.you ?? 0, cpu: e.score?.rival ?? 0, remonta: !!e.win && (this.rachas?.peor?.you ?? 0) <= -3 }); } catch (er) { console.warn('alAcabar', er); } }
    // (antes de nada, los dos se dan la mano en el centro y el que gana saluda a la grada: manosFin; luego, lo de siempre)
    if (!this.manosHecho && this.manosFin(e, () => this.finPartido2(e))) return;
    this.finPartido2(e);
  }
  finPartido2(e) {
    this.comFin('despide');   // (acabado el apretón de manos o, por parejas, el último tanto)
    const H = (this.hl || []).slice().sort((a, b) => a.nota - b.nota);   // (del tercero al primero)
    // (la entrega de la txapela en el podio que venía después en las finales, pelota/ceremonia.js, ya no está: el autor,
    // 28 nov 2026, «elimina la ceremonia: tiene personajes viejos y no queda bien la txapela». Al campeón le queda la
    // tarjeta de campeón con su txapela, ui/champion.js, al volver al cuadro del campeonato)
    // (LAS MEJORES JUGADAS, SOLO SI LAS PIDES: el botón del panel. Antes salían solas, y antes de ellas el que ganaba bailaba en un primer plano. El autor, 22
    // dic 2026: «no quiero los bailes», «cuando se den la mano termina»)
    if (this.game.mode === 'match' && H.length) this.hlTodos = H;
    // (sin apretón —por parejas—, que se vea acabar el último tanto antes del resultado; con el tiempo del juego, no con el reloj)
    if (this.game.mode === 'match' && !this.o.reto && !e.reto && !this.manosDadas) { this.finPl = { t: this.t + 2.4, sigue: () => { if (this.active) this.endPanel(e); } }; return; }
    this.endPanel(e);
  }
  // (los highlights empiezan cuando se ha visto el «¡Tanto y partido!» del último tanto, y ese rótulo se quita antes: si
  // no, el rótulo grande del primero se montaba encima de él)
  verHl(e, espera = 0) {
    this.hud.closePanel(); this.hud.controls(false);
    const va = () => { if (!this.active) return; this.hud.quitaFin(true); this.hud.callT = 0; this.hud.autorT = 0; this.hud.$('.pel-call')?.classList.remove('on'); this.hud.$('.pel-autor')?.classList.remove('on'); this.hud.root.classList.remove('calling');
      this.hlCola = this.hlTodos.slice(); this.hlFin = e; this.sigHl(); };
    if (espera > 0) setTimeout(va, espera); else va();
  }
  sigHl() {
    const h = this.hlCola?.shift();
    if (!h) { const e = this.hlFin; this.hlCola = null; this.hlFin = null; this.hlEl?.remove(); this.hlEl = null; if (e) this.endPanel(e); return; }
    this.startReplay(h.F, { n: this.hlCola.length + 1, h });
  }
  // (EN LA REPETICIÓN, EL GOLPE ES UN GOLPE —23 dic 2026; el autor: «en las repeticiones el golpeo de la mano contra la pelota y luego cómo sale la pelota de la
  // mano hacia el frontis es raro. Es como si a veces golpeara contra el suelo o no fuera golpe, sino que se agarrara a la pelota»—. Jugando, la pelota se
  // arrastra a la palma unas centésimas antes y se suelta otras tantas después: a su velocidad no se ve. A cámara lenta se quedaba pegada a la
  // mano —medido, 0,13 s de mediana y hasta 0,33—; y si la mano estaba más alta que la pelota, al soltarla bajaba hacia el suelo —hasta medio metro— antes de
  // salir. Y con qué mano, se miraba en lo último que había hecho el pelotari, no en este golpe. Ahora, antes de empezar, se mira en cada golpe grabado con qué mano y dónde la toca —la postura de esa imagen— y
  // se vuelve a trazar el camino de la pelota: desde su último bote —o la pared— va derecha a esa mano, la toca en un solo instante y de ahí sale derecha
  // al frontis, a donde llegó de verdad. R.B: por cada imagen grabada, dónde va la pelota. SIN=__repeImanVieja, como antes)
  preparaRepe(R) {
    R.B = null; if (globalThis.__repeImanVieja || !R?.F?.length) return; const F = R.F, n = F.length, C = this.court, grp = C.group, T = this.T;
    const golpes = []; for (let j = 1; j < n - 1; j++) if (F[j].g && F[j].gc) golpes.push(j);
    R.golpes = golpes;   // (stepReplay para en cada uno)
    // (dónde cambia de golpe su camino —un bote, una pared, otro golpe—: más de 4 m/s de una imagen a otra, quitado lo que cae)
    const vel = (k) => { const h = F[k + 1].ts - F[k].ts || 1 / 60, a = F[k].b, b = F[k + 1].b; return [(b[0] - a[0]) / h, (b[1] - a[1]) / h, (b[2] - a[2]) / h]; };
    const quiebra = (k) => { if (k < 1 || k > n - 2) return true; const a = vel(k - 1), b = vel(k), h = F[k + 1].ts - F[k].ts; return Math.hypot(b[0] - a[0], b[1] - a[1] + 9.8 * h, b[2] - a[2]) > 4; };
    // (el camino de verdad, con el sitio de cada golpe en su instante: entre la imagen anterior y la suya)
    const N = [], res = new Map(); for (let k = 0; k < n; k++) { if (golpes.includes(k)) { const c = F[k].gc, h = F[k].ts - F[k - 1].ts, v = vel(k), d = Math.hypot(F[k].b[0] - c[0], F[k].b[1] - c[1], F[k].b[2] - c[2]), q = Math.min(h * 0.98, d / Math.max(1, Math.hypot(...v))); res.set(k, q); N.push([F[k].ts - q, c]); } N.push([F[k].ts, F[k].b]); }
    const camino = (t) => { let k = 0; while (k < N.length - 2 && N[k + 1][0] <= t) k++; const [ta, a] = N[k], [tb, b] = N[k + 1] || N[k], u = tb > ta ? clamp01((t - ta) / (tb - ta)) : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
    // (y en el saque, hasta que le pega, donde se dibujó: en la mano, botando)
    const B = F.map(f => (f.bd || f.b).slice()), suelta = F.map(f => !f.bd);
    for (let i = 0; i < golpes.length; i++) { const j = golpes[i], f = F[j], P = f.P[f.g], sd = this.o[f.g] || this.mateObjs?.[f.g], ch = sd?.rig?.char, saque = !!f.bd;
      // (dónde la toca: la postura de esa imagen y la pelota llevada a la palma de la mano que pega)
      let D = [0, 0, 0]; if (P?.[5] && ch?.pegaAMano) { sd.obj.position.set(P[0], P[1], P[2]); sd.obj.rotation.y = P[3]; sd.obj.updateMatrixWorld(true); if (this.ponPose(sd, P[5], null, 0, 0)) { const w = grp.localToWorld(new T.Vector3(f.gc[0], f.gc[1], f.gc[2])), m = ch.pegaAMano(w, this.radioBola(1), f.gl); if (m > 0 && m < IMAN.max) { grp.worldToLocal(w); D = [w.x - f.gc[0], w.y - f.gc[1], w.z - f.gc[2]]; } } }
      // (desde el bote o la pared de antes, hasta el siguiente; como poco una décima, y sin pisar el golpe de al lado)
      let a = j - 2, z = j + 2; while (a > 0 && !quiebra(a) && f.ts - F[a].ts < 0.7) a--; while (z < n - 1 && !quiebra(z) && F[z].ts - f.ts < 0.9) z++;
      const ta = Math.max(i ? F[golpes[i - 1]].ts : 0, Math.min(F[Math.max(0, a)].ts, f.ts - 0.1)), tz = Math.min(i < golpes.length - 1 ? F[golpes[i + 1]].ts : F[n - 1].ts, Math.max(F[Math.min(n - 1, z)].ts, f.ts + 0.1)), q = res.get(j) || 0;
      for (let k = j; k >= 0 && F[k].ts >= ta; k--) { if (saque && k < j) break; const s = k === j ? 1 : clamp01((F[k].ts - ta) / (f.ts - ta)), p = k === j ? f.gc : camino(F[k].ts - q * s); B[k] = [p[0] + D[0] * s, p[1] + D[1] * s, p[2] + D[2] * s]; suelta[k] = true; }
      for (let k = j + 1; k < n && F[k].ts <= tz; k++) { const s = clamp01((tz - F[k].ts) / (tz - f.ts)), p = camino(F[k].ts - q * s); B[k] = [p[0] + D[0] * s, p[1] + D[1] * s, p[2] + D[2] * s]; suelta[k] = true; }
      if (saque) for (let k = j + 1; k < n && F[k].bd; k++) if (F[k].ts > tz) { B[k] = F[k].b.slice(); suelta[k] = true; }
      // (EL SAQUE, DEL BOTE A LA MANO —28 dic 2026—: jugando, las últimas 85 milésimas la pelota se arrima a la palma, y en la repetición, a cámara lenta, se veía
      // ir con la mano, a 3 cm, antes de darle. Aquí sube del bote como sube una pelota —recta de lado y frenada por su peso— y llega a la palma justo en el golpe)
      if (saque) { let m = -1; for (let k = j - 1; k > 0 && F[k].bd && f.ts - F[k].ts < 0.8; k--) if (m < 0 || F[k].bd[1] < F[m].bd[1]) m = k;
        const q0 = m > 0 ? F[m].bd : null, q1 = B[j], Tm = m > 0 ? f.ts - F[m].ts : 0;
        if (q0 && Tm > 0.05 && q1[1] > q0[1]) { const vy = (q1[1] - q0[1]) / Tm + 4.9 * Tm; for (let k = m + 1; k < j; k++) { const h = F[k].ts - F[m].ts, u = h / Tm; B[k] = [q0[0] + (q1[0] - q0[0]) * u, q0[1] + vy * h - 4.9 * h * h, q0[2] + (q1[2] - q0[2]) * u]; } } } }
    R.B = B; R.suelta = suelta;
  }
  // (LA PELOTA EN LA PALMA, TAMBIÉN EN LA REPETICIÓN: como jugando —bolaDeLaMano—, con los pelotaris tal como se mueven en la repetición.
  // En la imagen grabada de un golpe —f.g, quién ha pegado— y durante IMAN.dura s de la repetición, la pelota sale de la palma de quien
  // pega; y antes, con lo que le faltaba para tocarla —st.tc, menos lo que va de la imagen grabada—, entra en ella)
  bolaRepe(R, f, C, grp, dt) {
    // (la edad del golpe se cuenta desde que se pasa a la imagen siguiente: mientras dura la del golpe —a cámara lenta, varias—, la pelota se
    // queda entera en el taco; antes ya se iba soltando y, al sacarla de la mano, acababa en la punta de los dedos)
    if (f.g && R.golpe?.i !== R.i) R.golpe = { who: f.g, t: R.F[R.i + 1]?.ts ?? f.ts, i: R.i, iman: undefined };
    const G = R.golpe, edad = G ? Math.max(0, R.t - G.t) : Infinity;
    if (G && edad >= 0 && edad <= IMAN.dura) {
      this.preBola = null;
      // (en cada imagen, con la mano de esa imagen: a cámara lenta la imagen del golpe dura varias y la mano sigue moviéndose —la muñeca y
      // el brazo se colocan para el golpe, glbChar.js, orientaMano—; pegada solo en la primera, la pelota se quedaba atrás y acababa en la
      // punta de los dedos)
      const ta = this.aTaco(G.who, C, grp, C.ball.position);
      if (ta) G.iman = ta;
      else if (G.iman === undefined) { const a = R.F[G.i], n = R.F[G.i + 1], v = n && n.dt > 0 ? { x: (n.b[0] - a.b[0]) / n.dt, y: (n.b[1] - a.b[1]) / n.dt, z: (n.b[2] - a.b[2]) / n.dt } : null;
        G.iman = this.imanDe(this.palmaGolpe(G.who), C.ball.position.clone(), v, grp); }
      if (G.iman) { const u = clamp01(edad / IMAN.dura), k = (1 - u) * (1 - u); C.ball.position.addScaledVector(G.iman, k); C.shadow.position.set(C.ball.position.x, 0.012, C.ball.position.z); }
      return;
    }
    let qa = null, ta = Infinity;
    // (en la repetición ya se sabe quién va a pegar y cuándo —la imagen grabada de su golpe—: las últimas IMAN.antes s la pelota entra en su
    // taco pase lo que pase. Antes dependía de cómo fuera su brazo en ese momento y, si no cuadraba, la pelota llegaba a la mano de un salto)
    if (!f.bd) for (let j = R.i + 1; j < R.F.length && R.F[j].ts - R.t < IMAN.antes; j++) if (R.F[j].g) { qa = R.F[j].g; ta = R.F[j].ts - R.t; break; }
    if (!qa && f.ph === 'rally' && !f.bd) for (const w in f.P) { const st = f.P[w][4], ch = (this.o[w] || this.mateObjs?.[w])?.rig?.char;
      if (st && st.tc != null && st.preOk && !st.estirada && (!ch?.golpes || ch._ge?.fase === 'baja')) { const tc = st.tc - Math.max(0, R.t - f.ts); if (tc < ta) { qa = w; ta = tc; } } }
    this.bolaALaMano(C, grp, qa, qa ? Math.max(0, ta) : null, dt);
  }
  stepReplay(dt) {
    const R = this.replay;
    if (this.paused) return;
    // (tapada por la cortinilla, quieta en su primera imagen hasta que se ha leído la palabra: si no, el principio de la jugada no se veía)
    if (R.quieta > 0) { if ((R.quieta -= dt) <= 0) this.destapa(); this.camaraRep(this.posaRep(0), dt); return; }
    const slow = R.t > R.call - 1.3 && R.t < R.call + 0.3;
    // (Y EN CADA GOLPE, MÁS DESPACIO: al acercarse la pelota a la mano la repetición frena poco a poco —hasta menos de la mitad—, se ve la
    // pelota en el taco y vuelve a su ritmo al salir. El autor, 16 dic 2026, noche: «que los golpeos tengan mucho tacto y que en las
    // repeticiones también se vea perfectamente cómo la pelota toca la mano»)
    let toque = 0; for (let j = Math.max(0, R.i - 8); j < R.F.length && j < R.i + 14; j++) if (R.F[j].g) { const d = R.t - R.F[j].ts, a = d < 0 ? 0.11 : 0.09; if (Math.abs(d) < a) toque = Math.max(toque, 0.5 + 0.5 * Math.cos(Math.PI * d / a)); }
    // (Y EL TOQUE, A LA VISTA —28 dic 2026; el autor: «en las repeticiones la pelota no golpea bien la mano»—. La pelota estaba en la palma un solo instante, y las imágenes
    // de la pantalla caían donde caían, unos milisegundos antes o después: medido, de siete golpes, en seis no se la veía tocar la mano ni una vez —pasaba a 1-4 cm—. Ahora
    // la repetición frena más al llegar, cae justo en el instante del golpe y se para en él TOQUE_REPE s, con la pelota en el taco: todo quieto, como la parada del golpe
    // jugando. Al soltarse la imagen, la pelota ya sale. SIN=__repeSinToque, como antes)
    const sinToque = globalThis.__repeSinToque || !R.B, sp = sinToque ? (slow ? 0.38 : 0.85) * (1 - 0.6 * toque) : Math.max(0.15, (slow ? 0.38 : 0.85) * (1 - 0.8 * toque));
    // (LA SALIDA, CON CORTINILLA: tres décimas antes de acabar —o al tocar para saltarla— la franja cruza la pantalla y, cuando la tapa, se vuelve al
    // partido: saleRep. Mientras, la repetición sigue, y si se acaba se queda en su última imagen)
    if (R.sale != null && (R.sale -= dt) <= 0) { this.endReplay(); return; }
    if (R.sale == null && R.t >= R.end - CORT.tapa * sp) this.saleRep();
    let av = Math.min(R.end - 1e-3, R.t + dt * sp) - R.t; this.repEl?.classList.toggle('slow', slow);
    if (!sinToque) { if (R.para > 0) { R.para -= dt; av = 0; } else for (const j of R.golpes) { const tg = R.F[j].ts; if (tg > R.t + 1e-6 && tg <= R.t + av) { av = tg - R.t; R.para = TOQUE_REPE; break; } } }
    R.t += av; const f = this.posaRep(av);
    this.camaraRep(f, dt);
  }
  // (la pelota y los pelotaris, como estaban en ese momento de la grabación; dt, el tiempo de la repetición que ha pasado)
  posaRep(dt) {
    const R = this.replay, C = this.court, grp = C.group;
    while (R.i < R.F.length - 1 && R.F[R.i + 1].ts <= R.t) { R.i++; const ch = R.F[R.i].ch; if (ch) this.court.charcos?.salpica(ch[0], ch[1], 0.9); }   // (sin sonido: tras el tanto, solo los aplausos)
    const f = R.F[R.i], f2 = R.F[R.i + 1];
    // (entre dos imágenes grabadas, lo de en medio: a cámara lenta cada imagen grabada se veía tres veces seguidas y la pelota y los
    // pelotaris iban a saltos. Nunca a través de un golpe: ahí la pelota cambia de camino de golpe)
    // (ni en la imagen del golpe: ahí la pelota se queda en el taco mientras dura, que a cámara lenta se vea el contacto)
    // (con el camino vuelto a trazar —preparaRepe—, sí: la pelota va derecha a la mano y sale de ella, y el cuerpo no se para)
    const RB = R.B, al = f2 && (RB || (!f2.g && !f.g)) && f2.ts > f.ts ? clamp01((R.t - f.ts) / (f2.ts - f.ts)) : 0, mz = (a, b) => a + (b - a) * al;
    const bb = RB ? RB[R.i] : f.bd || f.b, b2 = !al ? null : RB ? RB[R.i + 1] : (f.bd ? f2.bd : f2.bd ? null : f2.b);   // (en la mano del que saca, donde se dibujó)
    C.showBall(b2 ? { x: mz(bb[0], b2[0]), y: mz(bb[1], b2[1]), z: mz(bb[2], b2[2]) } : { x: bb[0], y: bb[1], z: bb[2] }, 0);
    { const es = RB && R.suelta[R.i] ? 1 : f.es ?? 1; if (C.ball.scale.x !== es) C.ball.scale.setScalar(es); }
    for (const id in f.P) { const sd = this.o[id] || this.mateObjs?.[id]; if (!sd?.obj) continue; const [x, y, z, ry, st] = f.P[id], q = al ? f2.P?.[id] : null;
      if (q) { const dr = Math.atan2(Math.sin(q[3] - ry), Math.cos(q[3] - ry)); sd.obj.position.set(mz(x, q[0]), mz(y, q[1]), mz(z, q[2])); sd.obj.rotation.y = ry + dr * al; } else { sd.obj.position.set(x, y, z); sd.obj.rotation.y = ry; }
      if (!this.ponPose(sd, f.P[id][5], q?.[5], al, dt) && sd.animate) sd.animate(sd.obj, st, dt); }
    if (!RB) this.bolaRepe(R, f, C, grp, dt);   // (la pelota entra en la palma y sale de ella, como jugando)
    this.fueraDeManos(C);   // (en la repetición, igual: la pelota nunca dentro de una mano)
    return f;
  }
  camaraRep(f, dt) {
    const R = this.replay, C = this.court, T = this.T, grp = C.group;
    // dos planos que se turnan: desde la contracancha, en alto, siguiendo la pelota; y desde el frontis, de cara a los pelotaris
    // (cuatro planos que se turnan: además, uno bajo junto a la pared izquierda, a ras de la jugada, y otro desde lo alto;
    // y una de cada cinco, desde el que gana el tanto: por detrás de su hombro, mirando la pelota, como si fueras él)
    const bz = Math.max(2, Math.min(COURT.L, f.b[2])), W = R.w && f.P[R.w], k4 = R.n % 5 % 4, front = !W && k4 === 0;
    // (el de la contracancha, como el de la tele en el Altuna III – Laso y la final con Artola que pasó el autor: de lado y alto,
    // desde la grada, mirando a la pared izquierda, con la cancha a lo largo, siguiendo despacio la pelota. Se ve en la
    // repetición y entre tantos, nunca mientras se juega: «durante el juego… el juego tiene que ser el juego», 5 dic 2026)
    const zt = Math.max(8.5, Math.min(COURT.L - 5, bz)), xt = COURT.W / 2 + (C.contra ?? 2.6) + TELE.lado;
    // (el de antes, desde el frontis de cara a los pelotaris, es ahora el de abajo de la tele: junto al frontis, en la
    // contracancha y a ras de suelo, con teleobjetivo, siguiendo de cerca al pelotari que va a por la pelota, como en las
    // repeticiones de Frontón TV. 6 dic 2026)
    let sigue = null;
    if (front) { let dm = Infinity; for (const id in f.P) { const q = grp.worldToLocal(this.v3.set(f.P[id][0], f.P[id][1], f.P[id][2])), d = Math.hypot(q.x - f.b[0], q.z - f.b[2]); if (d < dm) { dm = d; sigue = [q.x, q.z]; } } }
    const bajo = [COURT.W / 2 + Math.min(0.6, (C.contra ?? 2.6) * 0.3), 0.85, 1.4];
    // (el que iba pegado a la pared izquierda, a 90 cm de ella y a ras de suelo, ya no: «las cámaras no se ponen ahí», y el autor, 16 dic
    // 2026, noche, con su vídeo: «había planos raros». En su lugar, el de la tele desde detrás del rebote, en alto y centrado, siguiendo
    // la pelota: la cancha entera de fondo, con los dos pelotaris)
    const zA = Math.min(COURT.L + 4, (C.camZMax ?? Infinity) - 0.3, Math.max(bz + 9, 22));
    // (y el de lo alto, que miraba al suelo desde 13,5 m, tampoco: desde ahí solo se veía el suelo gris de la cancha, como una pared lisa —el
    // vídeo del autor, 16 dic 2026—, y en la tele de la pelota no hay ese plano. En su lugar, el alto del frontis: encima de la chapa de arriba,
    // en el centro, mirando a lo largo de la cancha hacia los pelotaris, como la cámara que se pone sobre el frontis)
    const frontisAlto = [1.2, Math.min(9.6, (C.camTecho ?? Infinity) - 0.4), 0.7];
    let lp = front ? (sigue ? bajo : [2.6, 2.3, 1.4]) : k4 === 2 ? [0.9, Math.min(7.6, (C.camTecho ?? Infinity) - 0.4), zA] : k4 === 3 ? frontisAlto : [xt, Math.min(TELE.alto, (C.camTecho ?? Infinity) - 0.4), zt + TELE.adelanta];
    let ll = front ? (sigue ? [sigue[0], 1.05, sigue[1]] : [f.b[0] * 0.6, Math.max(0.8, Math.min(3, f.b[1])), Math.max(5, bz)]) : k4 === 2 ? [f.b[0] * 0.5, 1.4, Math.max(4, bz - 6)] : k4 === 3 ? [f.b[0] * 0.6, 1.0, Math.max(9, bz + 1)] : [-COURT.W * 0.14, 0.5, zt - 0.6];
    if (W) { const q = grp.worldToLocal(this.v3.set(W[0], W[1], W[2])), wx = q.x, wz = q.z;   // (lo grabado va en el mundo; la cámara, en el frontón)
      const pt = VENTANA.w < VENTANA.h; lp = pt ? [wx + 0.8, 2.7, wz + 3.8] : [wx + 0.7, 2.1, wz + 2.4];   // (en vertical, más atrás y más alto: si no, tapa media pantalla)
      ll = [(f.b[0] + wx) / 2, Math.max(0.9, Math.min(3.2, f.b[1])), Math.min(wz - 1.5, f.b[2])]; }
    this.cabe(lp, ll);
    const wp = grp.localToWorld(new T.Vector3(lp[0], lp[1], lp[2])), wl = grp.localToWorld(new T.Vector3(ll[0], ll[1], ll[2]));
    if (!this.camInit) { this.camPos.copy(wp); this.camLook.copy(wl); this.camInit = true; }
    const k = 1 - Math.exp(-4 * dt); this.camPos.lerp(wp, k); this.camLook.lerp(wl, k);
    this.cam.position.copy(this.camPos); this.cam.lookAt(this.camLook);
    // (el de abajo, cerrado sobre el pelotari: le cabe entero con algo de aire, unos 3 m de alto, o 4,5 de pie en el móvil)
    const fvBajo = sigue ? Math.max(14, Math.min(46, 2 * Math.atan((VENTANA.w < VENTANA.h ? 2.25 : 1.5) / Math.max(1, Math.hypot(sigue[0] - bajo[0], sigue[1] - bajo[2]))) * 180 / Math.PI)) : 0;
    { const fv = W ? (VENTANA.w < VENTANA.h ? 66 : 58) : fvBajo || (!front && k4 === 1 ? (VENTANA.w < VENTANA.h ? TELE.fovP : TELE.fov) : 50); if (Math.abs(this.cam.fov - fv) > 0.01) { this.cam.fov = fv; this.cam.updateProjectionMatrix(); } }
    C.detrasDelRebote?.(this.cam);
  }
  // ------------------------------------------------------------ las partes del frontón
  // la cámara va de una a otra (frontis, chapa, pared izquierda, cancha, falta, pasa, contracancha y rebote), cada una
  // resaltada en amarillo y con su nombre y para qué sirve
  startTour() {
    this.hud.closePanel(); this.hud.controls(false); this.tour = { i: 0 };
    const C = this.court, W = COURT.W, L = COURT.L, EXT = COURT.REBOTE, RH = C.reboteH || 2.2, CO = C.contra || 2.6, T = this.T;
    if (!this.tourHi) {
      // (separados unos centímetros de la pared o del suelo; sin polygonOffset, que en algunos móviles los escondía detrás)
      const mat = new T.MeshBasicMaterial({ color: verdeDe('#ff2bd6'), transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
      const line = this.tourLine = new T.LineBasicMaterial({ color: '#fff27a', transparent: true, opacity: 0.95, depthWrite: false });
      // (cada parte, en amarillo con su borde)
      const plane = (w, h, x, y, z, rx = 0, ry = 0) => { const geo = new T.PlaneGeometry(w, h), m = new T.Mesh(geo, mat); m.add(new T.LineSegments(new T.EdgesGeometry(geo), line)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.visible = false; m.renderOrder = 6; C.group.add(m); return m; };
      this.tourMat = mat;
      this.tourHi = [
        plane(W, COURT.FRONT_TOP - COURT.CHAPA, 0, (COURT.FRONT_TOP + COURT.CHAPA) / 2, 0.08),
        plane(W, COURT.CHAPA, 0, COURT.CHAPA / 2, 0.1),
        plane(EXT, COURT.LEFT_LINE, -W / 2 + 0.03, COURT.LEFT_LINE / 2, EXT / 2, 0, Math.PI / 2),
        plane(W, L, 0, 0.03, L / 2, -Math.PI / 2),
        plane(W, 0.8, 0, 0.035, COURT.FALTA, -Math.PI / 2),
        plane(W, 0.8, 0, 0.035, COURT.PASA, -Math.PI / 2),
        plane(CO, EXT, W / 2 + CO / 2, 0.03, EXT / 2, -Math.PI / 2),
        plane(W + 0.6, RH, -0.3, RH / 2, EXT - 0.03),
      ];
    }
    // (dónde se pone la cámara y a dónde mira, en las medidas de la cancha)
    this.tourCams = [[[2.5, 4, 15], [0, 4.6, 0]], [[2.5, 3.2, 6.5], [0, -0.6, 0]], [[4.5, 5.5, 27], [-5, 3.5, 12]], [[4, 9, 33], [0, 0, 13]],
      [[6, 4.5, 20], [0, 0, 14]], [[6, 4.5, 30.5], [0, 0, 24.5]], [[-2.5, 6, 27], [W / 2 + CO / 2, 0, 15]], [[3, 4.5, 21], [0, 3.5, EXT]]];
    this.tourCard();
  }
  tourCard() {
    const TT = this.txt.tour || TEXT.es.tour, i = this.tour.i, [name, text] = TT.parts[i], n = TT.parts.length;
    this.tourEl?.remove();
    const el = this.tourEl = document.createElement('div'); el.className = 'pel-tour';
    el.innerHTML = `<b>${i + 1}/${n} · ${esc(name)}</b><p>${esc(text)}</p><div>${i > 0 ? `<button data-t="prev">${TT.prev}</button>` : ''}${i < n - 1 ? `<button class="go" data-t="next">${TT.next}</button>` : ''}<button data-t="end">${TT.end}</button></div>`;
    tap(el, (b) => { const a = b.dataset.t;
      if (a === 'end') return this.endTour();
      this.tour.i = Math.max(0, Math.min(n - 1, this.tour.i + (a === 'next' ? 1 : -1))); this.tourCard(); }, '[data-t]');
    this.hud.root.appendChild(el);
    this.tourHi.forEach((m, k) => { m.visible = k === i; });
  }
  endTour() {
    if (!this.tour) return;
    this.tour = null; this.tourEl?.remove(); this.tourEl = null;
    for (const m of this.tourHi || []) m.visible = false;
    if (this.active) this.intro();
  }
  // mano a mano o por parejas: la primera vez que se eligen parejas se preparan los otros dos pelotaris
  async chooseMode(k) {
    if (this.loadingMates) return;
    const pairs = k === 'delantero' || k === 'zaguero';
    if (pairs && !this.mateObjs) {
      this.loadingMates = true;
      const go = this.hud.panelEl?.querySelector('[data-pel-go]'); if (go) { go.disabled = true; go.textContent = (this.txt.pairs || TEXT.es.pairs).loading; }
      try { this.mateObjs = await this.o.mates(); } catch (e) { console.warn('parejas', e); this.mateObjs = null; }
      this.loadingMates = false;
      if (!this.active) return;
      if (!this.mateObjs) { this.intro(); return; }   // (sin los pelotaris, se queda el mano a mano)
    }
    this.pairs = pairs; if (pairs) this.role = k; this.cuatro = k === 'cuatro';
    this.newGame(); this.intro();
  }
  // quién juega contra quién: la carta de cada pelotari (ui/sportCard.js, las mismas del cuadro del torneo y de la Gran
  // final: la media, el puesto, su arquetipo, el escudo de su pueblo, su figura y sus cualidades en cifras), cada uno del
  // color que viste, con el «VS» en medio; por parejas, las dos de cada lado, el delantero arriba y el zaguero abajo, como
  // en la cancha. Al tocar una carta se abre su ficha entera. El ancho lo pone la hoja según la pantalla (hud.js, --cw).
  // Antes, una fila por pelotari con una foto redonda: la tuya era el avatar del pueblo, de sanferminero, que en un
  // partido de pelota no pintaba nada; el autor pidió las cartas (noviembre de 2026)
  rivalHtml() {
    if (this.o.mode === 'rally') return '';
    const L = this.fichaList(), eu = this.lang === 'eu';
    const abre = (n) => esc(eu ? `${n}: fitxa ireki` : `${n}: abrir su ficha`);
    const carta = (p) => { const n = splitName(p.name).name; return this.cartaDe(p, this.dos ? {} : { tag: 'button', attr: `type="button" data-pel-ficha="${p.id}" aria-label="${abre(n)}"` }); };
    const equipo = (side) => L.filter(p => p.side === side).sort((a, b) => (a.role === 'zaguero') - (b.role === 'zaguero')).map(carta).join('');
    return `<div class="pel-rv pel-vs${L.length > 2 ? ' pel-rv2' : ''}"><div class="pel-team ${this.cols.you}">${equipo('you')}</div><span class="pel-vs-x" aria-hidden="true">VS</span><div class="pel-team ${this.cols.rival}">${equipo('rival')}</div></div>`;
  }
  // (DE QUÉ PUEBLO ERES —28 dic 2026—: el del pelotari que has elegido, si juegas con uno que no es el tuyo; si no, el del partido. Con el del partido para todos, la media y el golpe estrella
  // de una leyenda, que salen de su nombre y su pueblo, no eran los de su carta: 95 al elegirla y 96 antes de jugar)
  get tuPueblo() { return this.o.you?.town || this.o.town || ''; }
  // la carta de un pelotari del partido (uno de fichaList): la presentación y el sorteo del saque
  cartaDe(p, extra = {}) {
    const ROL = this.lang === 'eu' ? { mano: 'Esku', delantero: 'Aur', zaguero: 'Atz' } : { mano: 'Mano', delantero: 'Del', zaguero: 'Zag' };
    return pelotariCard({ name: splitName(p.name).name, town: p.town || '', stats: p.stats || {}, side: p.color === 'rojo' ? 'rojo' : 'azul', role: ROL[p.role] || ROL.mano, yo: !!p.you || !!this.dos, lang: this.lang,
      bonus: p.bonus || 0,
      // (contra un amigo, los dos juegan con las mismas cualidades: que su carta diga lo mismo de los dos. La media lleva un pellizco según el nombre)
      ...(this.online ? { semilla: '', bonus: 0, town: '' } : {}),
      // (con los pelotaris nuevos, en Herri Pilota, su figura: para distinguirlos de los de siempre; estiloPelotari.js)
      ...(estiloElegido() === 'nuevo' ? { figura: figuraDe(p.color === 'rojo' ? 'rojo' : 'azul', splitName(p.name).name, !!p.you) } : {}), ...extra });
  }
  // los pelotaris del partido, para sus fichas (por parejas, el rival es el delantero y su compañero, el zaguero)
  fichaList() {
    const o = this.o, M = this.pairs && this.mateObjs, town = o.town || '', rt = splitName(this.names.rival).town || town;
    const other = this.role === 'delantero' ? 'zaguero' : 'delantero';
    const L = [{ id: 'you', name: this.names.you, town: this.tuPueblo, bonus: o.youBonus ?? 0, stats: o.youStats, side: 'you', role: M ? this.role : 'mano', you: true, record: o.youRecord }];
    // (sus temporadas, las mismas con las que se decidió quién viste de colorado, game/torneo.js coloresPartido: así el año
    // de debut de la ficha cuadra con los colores)
    const lv = levelTier(o.level), tR = !M && this.seasons?.rival != null ? this.seasons.rival : temporadas(this.names.rival, lv);
    if (M) L.push({ id: 'youMate', name: M.youMate.name, town, stats: M.youMate.stats, side: 'you', role: other, temporadas: temporadas(M.youMate.name, 2) });
    L.push({ id: 'rival', name: this.names.rival, town: rt, bonus: o.rivalBonus ?? 0, stats: o.rivalStats, side: 'rival', role: M ? 'delantero' : 'mano', temporadas: tR });
    if (M) L.push({ id: 'rivalMate', name: M.rivalMate.name, town: rt, stats: M.rivalMate.stats, side: 'rival', role: 'zaguero', temporadas: temporadas(M.rivalMate.name, lv) });
    for (const p of L) p.color = this.cols[p.side];
    return L;
  }
  // abre la ficha (el partido se para mientras se mira y sigue al cerrarla)
  async ficha(id = 'rival') {
    if (this.fichaOpen || !this.active) return;
    this.fichaOpen = true; const was = this.paused; this.paused = true; this.resetStick?.();
    const L = this.fichaList();
    try { await openFicha(L, Math.max(0, L.findIndex(p => p.id === id)), this.lang, this.hud.root); }
    finally { this.fichaOpen = false; if (this.active) this.paused = was; }
  }
  /** El nivel que se propone (su botón, con «Prueba»): si el último partido libre se ganó o se perdió por cinco o más, el de al lado */
  nivelDicho() { const d = this.nivelDif || 0; return d >= 5 || d <= -5 ? LEVEL_ORDER[LEVEL_ORDER.indexOf(this.level) + Math.sign(d)] || '' : ''; }
  endPanel(e) {
    this.finPl = null;
    if (!this.o.fixedLevel && !this.rey && !e.reto && this.game.mode === 'match' && e.score) { this.nivelDif = e.score.you - e.score.rival; guardaNivel(this.level, this.nivelDif); }
    const t = this.txt, g = this.game;
    this.hud.controls(false); this.hud.tip('');
    const big = g.mode === 'rally' ? `${e.best}/${g.target}` : t.result(e.score.you, e.score.rival);
    // el botón dice a dónde se vuelve: al pueblo, al menú del campeonato o al cuadro del torneo (en el torneo, el
    // resultado cuenta: sin «otra partida» para repetirlo)
    // (y si ahí se acaba el torneo para ti —perder una eliminatoria, o ganar la final—, «Seguir» a secas: ponía «Seguir con el torneo» a quien acababan de eliminar. 28 dic 2026)
    const fuera = this.o.back === 'torneo' && /octavos|cuartos|semifinal|final/i.test(this.o.camp?.ronda || '') && (!e.win || /^final$/i.test(this.o.camp.ronda));
    const cont = fuera ? (t.desc?.seguir || TEXT.es.desc.seguir) : this.o.back === 'torneo' ? (t.contTorneo || TEXT.es.contTorneo) : this.o.back === 'menu' ? (t.contMenu || TEXT.es.contMenu) : t.cont;
    // (lo que ha dado el partido: la experiencia, el nivel y lo que ha subido cada cualidad; game/pelotariProgreso.js)
    // (EL UNO CONTRA UNO, ENTRE DOS PERSONAS —auditoría del 27 dic 2026—: gana quien gana, con su nombre, sin «¡Casi! Otra vez será»; y no cuenta para la experiencia,
    // las misiones ni las victorias del perfil: ganar a quien tienes al lado, o a nadie, no puede subir de nivel)
    // (UNA SOLA VEZ POR PARTIDO —29 dic 2026—: este panel se vuelve a abrir tras «Las mejores jugadas», y cada vez sumaba otra vez la experiencia, los txanponak y el partido)
    const gano = this.dos ? null : (this.sumado ||= this.o.progreso?.(e, g.stats, g.mode, g.level) || null), bien = !!e.win || this.dosAqui;
    const cy = this.cols.you === 'rojo' ? 'rojo' : 'azul', cr = cy === 'rojo' ? 'azul' : 'rojo', reto = g.mode === 'rally';
    // (los retos: lo conseguido, grande, con sus tres estrellas, la mejor marca de antes y las metas)
    const RT = this.retoTxt(), RE = e.reto, antes = this.o.retoMejor || 0;
    // (desde «Entrenamiento» se juegan los mismos retos, pero ahí el entreno cuenta siempre: ponía «Reto sin superar» y «Volver a los retos», y volvía al entreno. 28 dic 2026)
    const entreno = !!RE && /^entrena/i.test(String(this.o.comp || ''));
    const estrellas = RE ? `<div class="pel-estrellas" role="img" aria-label="${RT.estrellas(RE.estrellas)}">${[0, 1, 2].map(i => `<i class="${i < RE.estrellas ? 'on' : ''}" style="--d:${0.25 + i * 0.18}s">${ESTRELLA}</i>`).join('')}</div>` : '';
    // (el rey de la pista: quién se lleva el juego y, en vez del momento clave, las coronas de todos; reyPista.js)
    const KR = this.rey && !RE && !reto ? reyTxt(this.lang) : null, campeon = KR && this.rey.campeon != null ? this.rey.jugadores[this.rey.campeon] : null;
    const titulo = KR ? (e.win ? KR.finTu : KR.finOtro(esc(splitName(campeon?.nombre || this.names.rival).name || this.names.rival)))
      : RE ? (entreno ? (this.lang === 'eu' ? 'Entrenamendua eginda' : 'Entreno hecho') : e.win ? RT.win : RT.lose) : this.dosAqui ? (t.ganaN || TEXT.es.ganaN)(splitName(this.names[e.win ? 'you' : 'rival']).name) : e.win ? (reto ? t.rallyWin : (t.ganaN || TEXT.es.ganaN)(splitName(this.names.you).name)) : t.lose;   // (por su nombre: «¡Gana Iñigo!»)
    // EL RESUMEN DEL PARTIDO, EN BLOQUES (29 nov 2026). El autor, con la página de estilos delante: «prefiero que la
    // información esté encajetada en bloques con bordes finos, y texto más claro y jerarquizado, y colores para
    // identificar»; «solo quiero cambiar el resumen del partido», y de las tres propuestas, la B. A la izquierda, un bloque
    // grande con el resultado (el marcador enorme, cada lado con su color) y el momento clave; a la derecha, las
    // estadísticas, la experiencia y los botones. Rosa el resultado, lila el momento clave, azul y rojo cada lado y dorada
    // la experiencia (ui/sinCajas.css, 26). Los aros y el mapa de los golpes se quitaron: menos es más
    const eu = this.lang === 'eu', L = eu ? { fin: 'Partidaren amaiera', res: 'Emaitza', clave: 'Une gakoa', tu: 'Zu', rival: 'Aurkaria', reto: 'Erronka' } : { fin: 'Final del partido', res: 'Resultado', clave: 'Momento clave', tu: 'Tú', rival: 'Rival', reto: 'Reto' };
    L.tu = splitName(this.names.you).name || L.tu; L.rival = KR ? KR.rivales : splitName(this.names.rival).name || L.rival;   // (las columnas, por sus nombres: nunca «Tú»; en el rey de la pista, «Rivales»: han sido varios)
    // (los nombres, sin el pueblo, también por parejas: «AMAIA (LEITZA) · UNAI» no cabía y salía en dos líneas)
    const nom = (w) => esc(this.nomLimpio(w) || this.label(w)), sc = e.score || g.score || {}, clave = RE || reto ? '' : this.claveDe(g);
    const tit = `<b class="rsm-t">${pzResultado(bien || entreno)}<span>${titulo}</span></b>`;
    const izq = RE ? `<small class="rsm-k">${L.res}</small>${tit}<div class="rsm-reto"><b>${RE.n}<small>/${RETOS[RE.kind].estrellas[2]}</small></b>${estrellas}</div><p class="rsm-metas"><b>${RT.metas}</b> ${this.retoMetas(RE.kind)}${antes ? `<br>${RT.mejor(Math.max(antes, RE.n))}` : ''}</p>`
      : reto ? `<small class="rsm-k">${L.res}</small>${tit}<div class="rsm-reto"><b>${e.best}<small>/${g.target}</small></b></div>`
      : `<small class="rsm-k">${L.res}</small>${tit}<div class="rsm-marca"><span class="${cy}"><b>${sc.you ?? 0}</b><i>${nom('you')}</i></span><em aria-hidden="true">–</em><span class="${cr}"><b>${sc.rival ?? 0}</b><i>${nom('rival')}</i></span></div>${KR ? `<div class="rsm-clave rsm-rey"><small class="rsm-k">${KR.clasif}</small><p>${this.rey.clasificacion().map(c => `<span${c.yo ? ' class="yo"' : ''}>${esc(splitName(c.nombre).name || c.nombre)} <b>${c.coronas}</b></span>`).join('')}</p></div>` : `${this.datosB(g, e)}${clave ? `<div class="rsm-clave"><small class="rsm-k">${L.clave}</small><p>${esc(clave)}</p></div>` : ''}`}`;
    const filas = RE || reto ? '' : this.estFilas(g);
    const est = filas ? `<section class="rsm-b rsm-est"><div class="rsm-est-cab"><small class="rsm-k">${esc((this.txt.est || TEXT.es.est).title)}</small><small class="rsm-k"><span class="${cy}">${L.tu}</span> · <span class="${cr}">${L.rival}</span></small></div>${filas}</section>` : '';
    const chips = `${this.hlTodos?.length ? `<button type="button" data-pel-hl>${esc((t.replay || TEXT.es.replay).hlVer || TEXT.es.replay.hlVer)}</button>` : ''}${RE || reto || this.dos ? '' : `<button type="button" data-pel-fichas>${t.fichas || TEXT.es.fichas}</button>`}${(reto && !RE) || !sePuede() ? '' : `<button type="button" data-pel-comp hidden>${eu ? 'Partekatu' : 'Compartir'}</button>`}`;
    const bts = `${this.o.back === 'torneo' || this.rey ? '' : `<button class="pel-go alt" data-pel-again>${RE ? RT.otra : this.dos ? (t.revancha || TEXT.es.revancha) : t.again}</button>`}<button class="pel-go" data-pel-cont>${entreno ? (t.desc?.seguir || TEXT.es.desc.seguir) : this.o.back === 'retos' ? RT.cont : cont}</button>`;
    // (un partido de verdad, con sus datos: el marcador arriba y pestañas —finalPestanas—; los retos, con el resumen de siempre)
    const p = this.hud.panel(filas ? this.finalPestanas({ e, g, gano, cy, cr, titulo, nom, sc, chips, bts, KR, clave, L }) : `<div class="rsm${bien ? ' gana' : ''}"><div class="rsm-cab"><div>${this.o.comp ? `<small>${esc(this.o.comp)}</small>` : ''}<h2>${RE || reto ? esc(RT.name?.[RE?.kind] || L.reto) : L.fin}</h2></div>${chips ? `<div class="rsm-chips">${chips}</div>` : ''}</div>
      <div class="rsm-cu"><section class="rsm-b rsm-res">${izq}</section><div class="rsm-col">${est}${gano ? this.xpB(gano) + this.misB(gano.misiones, gano.vecinos) : ''}<div class="pel-row rsm-bts">${bts}</div></div></div></div>`);
    this.hud.llena?.(p);   // (en el ordenador, a lo grande: hud.js)
    tap(p, (b) => {
      if (b.hasAttribute('data-pel-again') && this.online) { this.online.otra(b); return; }   // (contra un amigo: cuando la quieren los dos)
      if (b.hasAttribute('data-pel-again')) {   // (la revancha, también con su elección de material)
        this.newGame(); try { this.o.onEvent?.({ type: 'nuevo' }); } catch (er) { /* nada */ }   // (el marcador de la pared, a cero: game/fronton.js)
        const va = () => { if (!this.active) return; this.hud.controls(true); this.game.start(); this.saqueSabido(); this.audio.mood(0.22, 0.6); };
        if (this.game.mode === 'match' && !window.__autoWin && !(navigator.webdriver && !window.__material)) this.eleccion().then(va); else { this.hud.closePanel(); va(); }
      }
      if (b.dataset.rsf) { for (const x of p.querySelectorAll('[data-rsf]')) x.setAttribute('aria-selected', String(x === b)); for (const x of p.querySelectorAll('[data-rsf-p]')) x.classList.toggle('on', x.dataset.rsfP === b.dataset.rsf); this.audio.ui?.('tick'); return; }
      if (b.hasAttribute('data-pel-cont')) this.finish(e);
      if (b.hasAttribute('data-pel-hl')) this.verHl(e);   // (volver a ver los highlights)
      if (b.hasAttribute('data-pel-fichas')) this.ficha('rival');
      if (b.hasAttribute('data-pel-comp')) comparte(this.fotoRes, RE ? `${RT.name?.[RE.kind] || L.reto}: ${RE.n}` : `${nom('you')} ${sc.you ?? 0} – ${sc.rival ?? 0} ${nom('rival')}`);
    });
    // (la imagen para compartir, preparada con calma: el botón sale cuando está lista. compartir.js)
    this.fotoRes = null; const bc = p.querySelector('[data-pel-comp]');
    if (bc) setTimeout(async () => { try {
      const url = (side) => figuraDe(this.cols[side] === 'rojo' ? 'rojo' : 'azul', splitName(this.names[side]).name, side === 'you');
      // (un reto: lo conseguido, con sus estrellas)
      const f = RE ? await imagenLogro({ arriba: L.reto, titulo: RT.name?.[RE.kind] || L.reto, grande: String(RE.n), estrellas: RE.estrellas, dato: RE.n > antes ? (eu ? 'Nire marka onena' : 'Mi mejor marca') : '', figura: url('you'), color: cy })
        : await imagen({ you: sc.you ?? 0, rival: sc.rival ?? 0, nombres: { you: this.nomLimpio('you') || this.names.you, rival: this.nomLimpio('rival') || this.names.rival }, cols: this.cols, figs: { you: url('you'), rival: url('rival') },
        titulo: String(titulo).replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&'), dato: clave ? String(clave) : '', sitio: this.o.venue || this.o.town || '', comp: this.o.comp || L.fin });
      if (f && this.active && bc.isConnected) { this.fotoRes = f; bc.hidden = false; } } catch (err) { console.warn('compartir', err); } }, 900);
    this.result = e;
  }
  /** El resumen del partido en el panel del final, de un vistazo: cada cifra, la tuya y la del rival, a los lados de una
   *  barra partida con el color de cada uno (los tantos hechos, los fallos y de qué fueron los tantos), solo las que no son
   *  cero a cero y como mucho cinco. Antes, una lista de ocho filas de texto con su pie. El autor, 26 nov 2026: «hay como
   *  demasiado texto, tiene que ser todo más visual… barras de progreso, aros… resumen de partido mucho más visual» */
  estBloque(g) {
    const S = g.stats, P = S?.por; if (g.mode !== 'match' || !P || !S.tantos?.length) return '';
    const E = this.txt.est || TEXT.es.est, B = E.bar || TEXT.es.est.bar, cy = this.cols.you === 'rojo' ? 'rojo' : 'azul', cr = cy === 'rojo' ? 'azul' : 'rojo';
    const filas = [['hechos', P.you.hechos, P.rival.hechos], ['fallos', P.you.fallos, P.rival.fallos], ['saque', P.you.saque, P.rival.saque], ['dejada', P.you.dejada, P.rival.dejada],
      ['aire', P.you.aire, P.rival.aire], ['volea', P.you.volea, P.rival.volea], ['rebote', P.you.rebote, P.rival.rebote], ['pelotazos', S.hits.you, S.hits.rival]]
      .map(([k, a, b]) => [k, a || 0, b || 0]).filter(([, a, b]) => a + b > 0).slice(0, 5);
    const fila = ([k, a, b], i) => `<li style="--d:${(0.15 + i * 0.08).toFixed(2)}s"><small>${esc(B[k])}</small><b class="${cy}">${a}</b><span class="pz-duelo" style="--a:${Math.round(100 * a / (a + b))}%"><i class="${cy}"></i><i class="${cr}"></i></span><b class="${cr}">${b}</b></li>`;
    return filas.length ? `<ul class="pz-est">${filas.map(fila).join('')}</ul>` : '';
  }
  /** EL FINAL DEL PARTIDO, CON PESTAÑAS (23 dic 2026; el autor: «esa página de los datos del final de partido tiene que estar un poco mejor
   *  estructurada», con dos pantallas de estadísticas de referencia: el marcador arriba, pestañas, aros a los lados y la tabla comparada en medio;
   *  y de la maqueta que se le enseñó, «lo único que no me gusta son los iconos»). Arriba, quién gana y el marcador; debajo, cuatro pestañas
   *  —Resumen, Cancha, Tanto a tanto y Progreso— que ocupan el mismo sitio, para que los botones no bailen al cambiar; abajo, los botones de
   *  siempre. Los retos siguen con su resumen de antes (endPanel). Los colores, los de cada pelotari; el estilo, ui/sinCajas.css, sección 28. */
  finalPestanas({ e, g, gano, cy, cr, titulo, nom, sc, chips, bts, KR, clave, L }) {
    const eu = this.lang === 'eu', S = g.stats, P = S.por, E = this.txt.est || TEXT.es.est;
    const T = eu ? { resumen: 'Laburpena', cancha: 'Kantxa', tantos: 'Tantoz tanto', prog: 'Aurrerapena', acierto: 'Asmatzea', hechos: 'Kolpe irabazlea', donde: (n) => `${n}: non jo duen`,
        ley: { S: 'sakea', D: 'dejada', C: 'moztua', G: 'gantxoa', V: 'bolea', 2: 'bi pareta', F: 'bestearen hutsa' } }
      : { resumen: 'Resumen', cancha: 'Cancha', tantos: 'Tanto a tanto', prog: 'Progreso', acierto: 'Acierto', hechos: 'Golpe ganador', donde: (n) => `Por dónde pegó ${n}`,
        ley: { S: 'saque', D: 'dejada', C: 'cortada', G: 'gancho', V: 'volea', 2: 'dos paredes', F: 'fallo del otro' } };
    const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round(100 * a / b))) : 0);
    const anillo = (p, rot, i) => `<figure class="rsf-aro" style="--d:${(0.15 + i * 0.1).toFixed(2)}s"><span><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="f" cx="22" cy="22" r="19"/>${p > 0 ? `<circle class="v" cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - p}"/>` : ''}</svg><b>${p}<small>%</small></b></span><figcaption>${esc(rot)}</figcaption></figure>`;
    // (dos aros por pelotari: cuántos de sus pelotazos fueron buenos y cuántos de sus tantos los ganó con un golpe suyo —el resto se los dio el fallo del otro—)
    const aros = (w, c) => { const hits = S.hits?.[w] || 0, tan = sc[w] || 0;
      return `<div class="rsf-aros ${c}">${hits ? anillo(pct(hits - (P[w]?.fallos || 0), hits), T.acierto, 0) : ''}${tan ? anillo(pct(P[w]?.hechos || 0, tan), T.hechos, 1) : ''}</div>`; };
    const tabla = `<div class="rsf-tabla"><div class="rsm-est-cab"><small class="rsm-k ${cy}">${esc(L.tu)}</small><small class="rsm-k">${esc(E.title)}</small><small class="rsm-k ${cr}">${esc(L.rival)}</small></div>${this.estFilas(g, 6)}</div>`;   // (L.rival: en el rey de la pista, «Rivales», que han sido varios)
    const rey = KR ? `<div class="rsf-rey"><small class="rsm-k">${KR.clasif}</small><p>${this.rey.clasificacion().map(c => `<span${c.yo ? ' class="yo"' : ''}>${esc(splitName(c.nombre).name || c.nombre)} <b>${c.coronas}</b></span>`).join('')}</p></div>` : '';
    const resumen = KR ? `<section class="rsm-b rsf-res rey">${rey}${tabla}</section>` : `<section class="rsm-b rsf-res">${aros('you', cy)}${tabla}${aros('rival', cr)}</section>`;
    // (LA CANCHA DE CADA UNO, desde arriba: el frontis a la izquierda, la pared izquierda arriba y una mancha donde pegó cada pelotazo)
    const W = COURT.W, Z = COURT.REBOTE, k = 10, X = (z) => (Math.min(Z, Math.max(0, z)) * k).toFixed(1), Y = (x) => ((Math.min(W / 2, Math.max(-W / 2, x)) + W / 2) * k).toFixed(1);
    const rayas = Array.from({ length: Math.floor(COURT.L / COURT.CUADRO) + 1 }, (_, i) => i * COURT.CUADRO).map(z => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="rgba(255,255,255,.14)" stroke-width="1"/>`).join('');
    const roja = (z) => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="#ff4d6d" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    const cancha = (w, c) => { const G = S.golpes?.[w] || [], col = c === 'rojo' ? '#ff6b78' : '#6f9bff';
      return `<figure class="rsf-campo"><svg viewBox="-3 -3 ${Z * k + 6} ${W * k + 6}" role="img" aria-label="${esc(T.donde(this.nomLimpio(w) || this.label(w)))}"><defs><radialGradient id="rsf-m-${w}"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>
        <rect x="0" y="0" width="${X(COURT.L)}" height="${W * k}" fill="rgba(255,255,255,.07)"/><rect x="${X(COURT.L)}" y="0" width="${(Z - COURT.L) * k}" height="${W * k}" fill="rgba(255,255,255,.03)"/>${rayas}${FEEL.tipo === 'trinquete' ? roja(TRINQ.SAQUE) : roja(COURT.FALTA) + roja(COURT.PASA)}
        ${G.map(([x, z]) => `<circle cx="${X(z)}" cy="${Y(x)}" r="17" fill="url(#rsf-m-${w})"/>`).join('')}
        <line x1="0" y1="-1.5" x2="0" y2="${W * k + 1.5}" stroke="#fff" stroke-width="3"/><line x1="0" y1="0" x2="${Z * k}" y2="0" stroke="rgba(255,255,255,.7)" stroke-width="2.4"/><line x1="${Z * k}" y1="0" x2="${Z * k}" y2="${W * k}" stroke="rgba(255,255,255,.4)" stroke-width="2"/><line x1="0" y1="${W * k}" x2="${Z * k}" y2="${W * k}" stroke="rgba(255,255,255,.2)" stroke-width="1"/></svg>
        <figcaption><small>← ${esc(E.frontis)}</small><span class="rsm-k ${c}">${esc(T.donde(this.nomLimpio(w) || this.label(w)))} · ${G.length}</span><small>${esc(E.rebote2)} →</small></figcaption></figure>`; };
    const hayCancha = (S.golpes?.you?.length || 0) + (S.golpes?.rival?.length || 0) > 0;
    // (TANTO A TANTO: arriba los tuyos, abajo los del otro; en cada uno, cómo iba el marcador de quien lo ganó y, en medio, de qué fue)
    const log = S.log || [], cod = (x) => (x.call !== 'bote' ? 'F' : ({ saque: 'S', dejada: 'D', cortada: 'C', gancho: 'G', volea: 'V', dosparedes: '2' })[x.kind] || '');
    const usados = [...new Set(log.map(cod).filter(Boolean))];
    const tira = `<div class="rsf-tt"><div class="rsf-tn"><b class="${cy}">${nom('you')}</b><b class="${cr}">${nom('rival')}</b></div><div class="rsf-tira" style="--n:${Math.max(1, log.length)}">${log.map((x) => `<span class="${x.w === 'you' ? `a ${cy}` : `b ${cr}`}" title="${x.you}-${x.rival}"><i>${x.w === 'you' ? x.you : x.rival}</i><u>${cod(x)}</u></span>`).join('')}</div></div>`;
    const tantos = `<section class="rsm-b rsf-tan">${clave ? `<p class="rsf-clave">${esc(clave)}</p>` : ''}${tira}${usados.length ? `<p class="rsf-ley">${usados.map(c => `<span><b>${c}</b> ${esc(T.ley[c])}</span>`).join('')}</p>` : ''}</section>`;
    const prog = gano ? `<div class="rsf-prog">${this.xpB(gano)}${this.misB(gano.misiones, gano.vecinos)}</div>` : '';
    const tabs = [['resumen', T.resumen, resumen], hayCancha && ['cancha', T.cancha, `<section class="rsm-b rsf-can">${cancha('you', cy)}${cancha('rival', cr)}</section>`], log.length && ['tantos', T.tantos, tantos],
      prog && ['prog', `${T.prog}${gano.xp ? `<i>+${gano.xp}</i>` : ''}`, prog]].filter(Boolean);
    const bien = !!e.win || this.dosAqui;
    return `<div class="rsm rsf${bien ? ' gana' : ''}"><div class="rsm-cab"><div>${this.o.comp ? `<small>${esc(this.o.comp)}</small>` : ''}<h2><b class="rsm-t">${pzResultado(bien)}<span>${titulo}</span></b></h2></div>${chips ? `<div class="rsm-chips">${chips}</div>` : ''}</div>
      <section class="rsm-b rsf-marc"><b class="rsf-lado ${cy}">${nom('you')}</b><span class="rsf-tanteo"><b class="${cy}">${sc.you ?? 0}</b><em aria-hidden="true">–</em><b class="${cr}">${sc.rival ?? 0}</b></span><b class="rsf-lado r ${cr}">${nom('rival')}</b></section>
      <div class="rsf-pest" role="tablist">${tabs.map(([id, n], i) => `<button type="button" role="tab" data-rsf="${id}" aria-selected="${i === 0}">${n}</button>`).join('')}</div>
      <div class="rsf-cuerpo">${tabs.map(([id, , h], i) => `<div class="rsf-tab${i === 0 ? ' on' : ''}" role="tabpanel" data-rsf-p="${id}">${h}</div>`).join('')}</div>
      <div class="pel-row rsm-bts">${bts}</div></div>`;
  }
  /** Las filas de las estadísticas del resumen (EL RESUMEN DEL PARTIDO, EN BLOQUES): el nombre, tu cifra, la barra partida
   *  con el color de cada uno y la del rival; las que no son cero a cero, como mucho cuatro */
  estFilas(g, max = 4) {
    const S = g.stats, P = S?.por; if (g.mode !== 'match' || !P || !S.tantos?.length) return '';
    const E = this.txt.est || TEXT.es.est, B = E.bar || TEXT.es.est.bar, cy = this.cols.you === 'rojo' ? 'rojo' : 'azul', cr = cy === 'rojo' ? 'azul' : 'rojo';
    return [['hechos', P.you.hechos, P.rival.hechos], ['fallos', P.you.fallos, P.rival.fallos], ['saque', P.you.saque, P.rival.saque], ['dejada', P.you.dejada, P.rival.dejada],
      ['aire', P.you.aire, P.rival.aire], ['volea', P.you.volea, P.rival.volea], ['rebote', P.you.rebote, P.rival.rebote], ['pelotazos', S.hits.you, S.hits.rival]]
      .map(([k, a, b]) => [k, a || 0, b || 0]).filter(([, a, b]) => a + b > 0).slice(0, max)
      .map(([k, a, b], i) => `<div class="rsm-fila" style="--d:${(0.15 + i * 0.08).toFixed(2)}s"><span>${esc(B[k])}</span><b class="${cy}">${a}</b><span class="rsm-duelo" style="--a:${Math.round(100 * a / (a + b))}%" aria-hidden="true"><i class="${cy}"></i><i class="${cr}"></i></span><b class="${cr}">${b}</b></div>`).join('');
  }
  /** Tres cifras del resumen, cada una en su bloque pequeño y con su color: qué parte de los tantos fueron tuyos (tu color),
   *  cuántos de tus pelotazos fueron buenos (verde) y el tanto más largo (dorado). Lo que decían los aros de antes */
  datosB(g, e) {
    const S = g.stats, P = S?.por; if (g.mode !== 'match' || !P || this.dos) return '';   // (uno contra uno: serían solo los datos del primero)
    const A = (this.txt.est || TEXT.es.est).aros || TEXT.es.est.aros, sc = e?.score || g.score || {}, cy = this.cols.you === 'rojo' ? 'rojo' : 'azul';
    const tot = (sc.you || 0) + (sc.rival || 0), hits = S.hits?.you || 0, largo = S.tantos?.length ? Math.max(...S.tantos) : 0, L = [];
    // (los tantos, de tu pelotari por su nombre: «Tantos de Iñigo», nunca «tuyos»; el autor, 16 dic 2026)
    if (tot) L.push([`${Math.round(100 * (sc.you || 0) / tot)}<small>%</small>`, (A.tantosDe || TEXT.es.est.aros.tantosDe)(splitName(this.names.you).name), cy]);
    if (hits) L.push([`${Math.round(100 * Math.max(0, hits - (P.you.fallos || 0)) / hits)}<small>%</small>`, A[1], 'verde']);
    if (largo) L.push([String(largo), A[2], 'oro']);
    return L.length ? `<div class="rsm-datos">${L.map(([v, l, c], i) => `<span class="${c}" style="--i:${i}"><b>${v}</b><i>${esc(l)}</i></span>`).join('')}</div>` : '';
  }
  /** La colecta de los vecinos (v), las misiones de hoy y los logros cumplidos en este partido (pelota/misiones.js): una línea por cada uno, como mucho dos */
  misB(m, v = null) {
    if (!m?.tx && !v) return ''; const eu = this.lang === 'eu', mon = (n) => `<span class="rsm-txan"><i aria-hidden="true"></i>+${n}</span>`;
    const L = !m?.tx ? [] : [...m.logros.map(l => [eu ? 'Lorpena' : 'Logro', (eu ? l.eu : l.es)[0], l.tx]), ...m.misiones.map(x => [eu ? 'Gaurko misioa' : 'Misión de hoy', eu ? x.eu : x.es, x.premio]), ...(m.tres ? [[eu ? 'Gaurko hirurak' : 'Las tres de hoy', eu ? 'Eginda' : 'Hechas', PREMIO_TRES]] : [])];
    if (v) L.unshift([eu ? 'Auzokoen diru-bilketa' : 'Colecta de los vecinos', eu ? v.quien.eu : v.quien.es, v.tx]);   // (los vecinos, lo primero: para el frontón de tu pueblo —game/miFronton.js, colecta—)
    const mas = L.length > 2 ? L.slice(1) : null, V = mas ? [L[0], [eu ? 'Eta gehiago' : 'Y además', mas.map(x => x[1]).slice(0, 2).join(' · ') + (mas.length > 2 ? ` +${mas.length - 2}` : ''), mas.reduce((a, x) => a + x[2], 0)]] : L;
    return `<section class="rsm-b rsm-mis">${V.map(([k, n, tx], j) => `<div style="--d:${0.3 + j * 0.12}s"><small class="rsm-k">${esc(k)}</small><b>${esc(n)}</b>${mon(tx)}</div>`).join('')}</section>`;
  }
  /** La experiencia del resumen: lo ganado, el nivel con su barra y lo que ha subido cada cualidad, cada una con su color */
  xpB(g) {
    const X = this.txt.xp || TEXT.es.xp, sub = g.ahora.n > g.antes.n, dec = (v) => String(v).replace('.', ',');
    const pct = Math.max(2, Math.round(100 * g.ahora.en / g.ahora.falta));
    const q = Object.keys(g.cualidades || {}).map(k => { const s = g.subidas?.[k] || 0; return `<span data-q="${esc(k)}"><i>${esc(X.q[k] || k)}</i><b>${s > 0 ? '+' + dec(s.toFixed(2)) : '–'}</b></span>`; }).join('');
    return `<section class="rsm-b rsm-xp${sub ? ' sube' : ''}"><div class="rsm-xp-cab"><span><small class="rsm-k">${this.lang === 'eu' ? 'Esperientzia' : 'Experiencia'}</small><b>+${g.xp}</b>${g.txanponak ? `<span class="rsm-txan" title="Txanponak"><i aria-hidden="true"></i>+${g.txanponak}</span>${g.dinero?.racha ? `<small class="rsm-seg">${this.lang === 'eu' ? `${g.racha} jarraian` : `${g.racha} seguidas`}</small>` : ''}` : ''}</span><span class="rsm-nivel">${esc(sub ? X.up(g.ahora.n) : X.level(g.ahora.n))}</span></div><span class="rsm-barra" style="--v:${pct}%"><u></u></span>${q ? `<div class="rsm-q">${q}</div>` : ''}</section>`;
  }
  /** Tres aros: qué parte de los tantos fueron tuyos, cuántos de tus pelotazos fueron buenos y el tanto más largo (de 20
   *  pelotazos, lleno), con su cifra dentro. */
  aros(g, e) {
    const S = g.stats, P = S?.por; if (g.mode !== 'match' || !P) return '';
    const E = this.txt.est || TEXT.es.est, A = E.aros || TEXT.es.est.aros, sc = e?.score || g.score || {}, cy = this.cols.you === 'rojo' ? 'rojo' : 'azul';
    const tot = (sc.you || 0) + (sc.rival || 0), hits = S.hits?.you || 0, largo = S.tantos?.length ? Math.max(...S.tantos) : 0;
    const L = [];
    if (tot) L.push([100 * (sc.you || 0) / tot, '%', A[0]]);
    if (hits) L.push([100 * Math.max(0, hits - (P.you.fallos || 0)) / hits, '%', A[1]]);
    if (largo) L.push([Math.min(100, 100 * largo / 20), largo, A[2]]);
        // (cada aro con su color, para distinguirlos de un vistazo: los tantos, del color de tu lado; el acierto, verde; el más
    // largo, dorado. El autor, 28 nov 2026: «añade algún color más… si no, es muy difícil diferenciar datos»)
    const col = [cy, 'verde', 'oro'], k = (l) => (l === A[0] ? 0 : l === A[1] ? 1 : 2);
    return L.length ? `<div class="pz-aros">${L.map(([p, c, l], i) => aro(p, c === '%' ? `${Math.round(p)}<small>%</small>` : c, l, col[k(l)], i)).join('')}</div>` : '';
  }
  /** El momento clave del partido, como lo contaría la tele: la remontada, si el que gana iba tres o más por detrás; si no,
   *  el tanto que deshizo el último empate (desde ahí ya no soltó el partido); y si nunca empataron, el tanto más largo. */
  claveDe(g) {
    const L = g.stats?.log; if (g.mode !== 'match' || !L?.length) return '';
    const E = this.txt.est || TEXT.es.est, nm = (w) => this.label(w), fin = L[L.length - 1], gana = fin.you > fin.rival ? 'you' : 'rival';
    let peor = 0, at = null; for (const x of L) { const d = gana === 'you' ? x.you - x.rival : x.rival - x.you; if (d < peor) { peor = d; at = x; } }
    if (peor <= -3) return E.remontada(nm(gana), at.you, at.rival, fin.you, fin.rival);
    let i = -1; for (let k = L.length - 2; k >= 0; k--) if (L[k].you === L[k].rival) { i = k; break; }
    if (i >= 0) { const x = L[i + 1], de = x.call !== 'bote' ? 'fallo' : x.kind === 'saque' ? 'saque' : 'golpe';
      return E.desempate(nm(x.w), L[i].you, x.hits, de, E.remate[x.kind] || '', nm(x.w === 'you' ? 'rival' : 'you')); }
    const lg = L.reduce((a, b) => (b.hits > a.hits ? b : a)); return lg.hits > 2 ? E.masLargo(nm(lg.w), lg.hits, lg.you, lg.rival) : '';
  }
  claveBloque(g) { const c = this.claveDe(g); return c ? `<p class="pz-clave">${esc(c)}</p>` : ''; }   // (una línea, sin rótulo: la cuenta la tele)
  /** El mapa de golpes: la cancha vista desde arriba, del frontis (a la izquierda) al rebote, con un punto del color de cada
   *  uno donde golpeó la pelota. La pared izquierda va arriba; las rayas de la falta y del pasa, en rojo. */
  mapaBloque(g) {
    const G = g.stats?.golpes; if (g.mode !== 'match' || !G || !(G.you.length + G.rival.length)) return '';
    const E = this.txt.est || TEXT.es.est, W = COURT.W, Z = COURT.REBOTE, k = 10, cy = this.cols.you === 'rojo' ? verdeDe('#ff5fae') : '#8f83ff', cr = this.cols.you === 'rojo' ? '#8f83ff' : verdeDe('#ff5fae');
    const X = (z) => (z * k).toFixed(1), Y = (x) => ((x + W / 2) * k).toFixed(1);
    const rayas = Array.from({ length: Math.floor(COURT.L / COURT.CUADRO) + 1 }, (_, i) => i * COURT.CUADRO).map(z => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>`).join('');
    const roja = (z) => `<line x1="${X(z)}" y1="0" x2="${X(z)}" y2="${W * k}" stroke="#ff4d6d" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    const puntos = (L, c) => L.map(([x, z]) => `<circle cx="${X(Math.min(Z, Math.max(0, z)))}" cy="${Y(Math.min(W / 2, Math.max(-W / 2, x)))}" r="3.2" fill="${c}" fill-opacity=".72"/>`).join('');
    return `<div class="pel-mapa"><div class="pel-est-top"><b>${esc(E.mapa)}</b><span><i class="${this.cols.you === 'rojo' ? 'rojo' : 'azul'}">${esc(this.names.you)}</i><i class="${this.cols.you === 'rojo' ? 'azul' : 'rojo'}">${esc(this.names.rival)}</i></span></div>
      <svg viewBox="-26 -5 ${Z * k + 52} ${W * k + 10}" role="img" aria-label="${esc(E.mapa)}"><rect x="0" y="0" width="${X(COURT.L)}" height="${W * k}" fill="rgba(255,255,255,.07)" rx="2"/><rect x="${X(COURT.L)}" y="0" width="${X(Z - COURT.L)}" height="${W * k}" fill="rgba(255,255,255,.03)"/>
      ${rayas}${FEEL.tipo === 'trinquete' ? roja(TRINQ.SAQUE) : roja(COURT.FALTA) + roja(COURT.PASA)}<line x1="0" y1="-2" x2="0" y2="${W * k + 2}" stroke="#fff" stroke-width="3"/><line x1="0" y1="0" x2="${X(Z)}" y2="0" stroke="rgba(255,255,255,.6)" stroke-width="2"/><line x1="${X(Z)}" y1="0" x2="${X(Z)}" y2="${W * k}" stroke="rgba(255,255,255,.45)" stroke-width="2"/><line x1="0" y1="${W * k}" x2="${X(Z)}" y2="${W * k}" stroke="rgba(255,255,255,.22)" stroke-width="1"/>
      ${puntos(G.rival, cr)}${puntos(G.you, cy)}<text x="-10" y="${W * k / 2}" transform="rotate(-90 -10 ${W * k / 2})" text-anchor="middle">${esc(E.frontis)}</text><text x="${X(Z) * 1 + 10}" y="${W * k / 2}" transform="rotate(90 ${X(Z) * 1 + 10} ${W * k / 2})" text-anchor="middle">${esc(E.rebote2)}</text></svg></div>`;
  }
  /** La experiencia en el panel del final: un aro con tu nivel dentro, lleno hasta lo que llevas de él, lo ganado y una
   *  barra por cualidad (llena, el 5), con lo que ha subido. */
  xpBloque(g) {
    const X = this.txt.xp || TEXT.es.xp, sub = g.ahora.n > g.antes.n, dec = (v) => String(v).replace('.', ',');
    const pct = Math.max(2, Math.round(100 * g.ahora.en / g.ahora.falta));
    const q = Object.entries(g.cualidades || {}).map(([k, v], i) => { const s = g.subidas?.[k] || 0, f = Math.max(4, Math.min(100, v / 5 * 100));
      return `<li data-q="${esc(k)}" style="--d:${(0.3 + i * 0.08).toFixed(2)}s"><span>${esc(X.q[k] || k)}</span><i class="pz-barra${s > 0 ? ' sube' : ''}" style="--v:${f.toFixed(1)}%"><u></u></i><b>${s > 0 ? '+' + dec(s.toFixed(2)) : ''}</b></li>`; }).join('');
    return `<div class="pz-xp${sub ? ' sube' : ''}">${aro(pct, g.ahora.n, this.lang === 'eu' ? 'Maila' : 'Nivel', 'nivel', 0)}<div class="pz-xp-d"><p class="pz-xp-k"><b>${esc(sub ? X.up(g.ahora.n) : X.gained(g.xp))}</b>${sub ? `<small>${esc(X.gained(g.xp))}</small>` : ''}</p>${q ? `<ul>${q}</ul>` : ''}</div></div>`;
  }
  /** Los golpes, en dibujos, con el partido parado (guia.js); la equis sigue el partido */
  guiaGolpes() {
    const eu = this.lang === 'eu', antes = this.paused; this.paused = true;
    const p = this.hud.panel(`${pzCabecera(guiaTitulo(eu), guiaHecho(eu))}${guiaHtml(this.txt, { eu, touch: this.touch, casa: this.conCamara })}`);
    p.classList.add('con-guia'); tap(p, () => { this.hud.closePanel(); this.paused = antes; });
  }
  confirmExit() {
    const t = this.txt; const wasPaused = this.paused; this.paused = true;
    // (solo la pregunta y sus dos respuestas: las fichas de los pelotaris están en el menú de la pausa, de donde se viene; 28 dic 2026, la auditoría)
    // (COMO LA PAUSA DE LA QUE SE VIENE —28 dic 2026; el autor, con su captura: «en la pantalla de abandonar el partido todavía hay reglas antiguas»—: seguía con el título en
    // cursiva, los dos botones de antes y, con Alto contraste, una franja morada detrás. Ahora, la misma cabecera y las mismas dos casillas que el menú del partido)
    const p = this.hud.panel(`<div class="pz-panel">${pzCabecera(esc(t.salirPartido || t.exit), esc(t.no))}<p class="ps-seguro">${esc(t.sure)}</p><div class="pz-lista">${pzFila({ cls: 'pm-seguir', titulo: esc(t.no), ico: PZ_ICO.seguir, attrs: 'data-pel-no' })}${pzFila({ cls: 'pm-salir', titulo: esc(t.yes), ico: PZ_ICO.salir, attrs: 'data-pel-yes' })}</div></div>`);
    p.classList.add('con-salir');
    tap(p, (b) => {
      if (b.hasAttribute('data-pel-yes')) this.exit(true);
      else { this.hud.closePanel(); this.paused = wasPaused; }
    });
  }
  /** Contra un amigo, quién saca primero sin echar la chapa a la vista: el mismo en las dos pantallas */
  sacaChapa() { if (!this.online) return; this.game.server = this.cols.you === this.online.chapa() ? 'you' : 'rival'; this.game.placeForServe(); }
  /** La revancha contra un amigo: de cero y otra vez los dos a la vez (online/partidoOnline.js) */
  otroPartido() {
    if (!this.active) return; this.newGame(); this.sacaChapa(); try { this.o.onEvent?.({ type: 'nuevo' }); } catch (er) { /* el marcador de la pared, a cero */ }
    this.hud.closePanel(); this.online.juntos(this).then(() => { if (!this.active) return; this.hud.controls(true); this.game.start(); this.saqueSabido(); this.audio.mood(0.22, 0.6); });
  }
  exit(user, later = false) {
    if (!this.active) return;
    this.destroy();
    this.o.onExit?.({ win: false, quit: !!user, later, score: { ...this.game.score } });
  }
  finish(e) {
    if (!this.active) return;
    // (remonta: ganado tras ir tres o más por detrás, para los comentarios del partido siguiente del campeonato; antes de
    // destroy, que se lleva las rachas)
    const remonta = !!e.win && (this.rachas?.peor?.you ?? 0) <= -3;
    this.destroy();
    this.o.onEnd?.({ win: e.win, score: e.score, best: e.best, mode: this.game.mode, level: this.level, reto: e.reto || null, remonta });
  }

  // ------------------------------------------------------------ entrada
  bindInput() {
    const I = this.input, hud = this.hud;
    this.onKey = (e) => {
      const k = e.key.toLowerCase(), down = e.type === 'keydown';
      const mine = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'j', 'k', 'l', 'e', 'b', 'r', 'v', 'c', 'escape', 'enter'];
      if (!mine.includes(k)) return;
      // (soltar vale siempre: entre tanto y tanto, con una ventana abierta o con el partido parado; antes se perdía y la
      // palanca o la tecla se quedaban pulsadas al volver, hacia la izquierda, sin dejar mover)
      const suelta = () => { I.keys[k] = false; const kind = ({ ' ': 'hit', j: 'hit', e: 'hit', enter: 'hit', k: 'drop', l: 'cut' })[k]; if (kind && I.charge?.kind === kind) I.charge = null; };
      if (!down && !this.active) { suelta(); return; }
      if (!this.active) return;
      // (con la ficha de un pelotari abierta encima —desde el final o desde la pausa—, las teclas son de ella: Escape, o «atrás» en el móvil, cerraba la ficha y también
      // el final del partido, y te llevaba al menú. 28 dic 2026)
      if (this.fichaOpen) { if (!down) suelta(); return; }
      // (durante el vuelo de la llegada y el sorteo de la chapa, las teclas son suyas: saltar el vuelo, lanzar la chapa)
      if (this.flying || this.tossEl?.isConnected) { if (!down) suelta(); return; }
      // (con una ventana abierta, Intro y espacio pulsan su botón elegido: antes golpeaban y no se podía confirmar «Sí, salir»)
      if (hud.panelEl && (k === 'enter' || k === ' ') && hud.panelEl.contains(document.activeElement)) { if (!down) suelta(); return; }
      e.preventDefault(); e.stopPropagation();
      if (down && !I.keys[k]) {
        if (k === 'b') this.cambiaBola();   // (antes de sacar: la siguiente pelota de las tuyas)
        if (k === 'r') this.pideDescanso();   // (el descanso)
        if (k === 'v' && this.conCamara) this.cambiaVista();   // (la vista: en primera persona o la de la tele)
        if (k === 'c') this.hud.onPlano?.();   // (la cámara: general, fija o detrás de ti)
        if (k === ' ' || k === 'j' || k === 'e' || k === 'enter') this.chargeStart('hit');
        if (k === 'k') this.chargeStart('drop');   // (Mayúsculas era también la dejada: ahora es el esprint, mientras se mantiene; readInput)
        if (k === 'l') this.chargeStart('cut');
        if (k === 'escape') {
          // (con una ventana abierta, Esc es su salida: cerrar «Más opciones», la X, «Ahora no», «No» o «Volver»; antes no
          // hacía nada y no se podía salir sin ratón. Y las que solo tienen su X —«Cómo se golpea»—, también: ni Esc ni «Atrás» en el móvil la cerraban. 28 dic 2026)
          if (hud.panelEl) { for (const s of ['[data-pel-back]', '[data-mat-x]', '[data-pel-x]', '[data-pel-no]', '[data-pel-cont]', ...(estiloElegido() === 'nuevo' ? ['.pz-x'] : [])]) { const x = hud.panelEl.querySelector(s); if (x && x.offsetParent) { x.click(); break; } } return; }
          if (this.finalOn || this.charlaOn) return; hud.abreMenu(!hud.menuEl.classList.contains('on')); }   // (el menú, como la pausa; no mientras te habla tu botillero, que se quedaba abierto y escondido detrás de la charla)
      }
      if (!down && I.keys[k]) { if (k === ' ' || k === 'j' || k === 'e' || k === 'enter') this.chargeEnd('hit'); if (k === 'l') this.chargeEnd('cut'); if (k === 'k') this.chargeEnd('drop'); }
      I.keys[k] = down;
    };
    addEventListener('keydown', this.onKey, true); addEventListener('keyup', this.onKey, true);
    // (al irse la ventana, todo suelto: las teclas, la palanca y el golpe que se estaba cargando, que si no dejaba al
    // pelotari apuntando y sin moverse)
    this.soltar = () => { I.keys = {}; this.resetStick?.(); I.charge = null; I.drag = null; I.hitQ = I.dropQ = I.cutQ = false; I.sprintOn = false; I.sprintT = 0; hud.$('.pel-sprint')?.classList.remove('down'); };
    this.onBlur = () => this.soltar();
    addEventListener('blur', this.onBlur);
    // joystick táctil
    const zone = hud.$('.pel-stick'), knob = hud.$('.pel-knob'), R = 56;
    zone.addEventListener('pointerdown', (e) => {
      // (otro dedo en la zona manda él: si el anterior se quedó enganchado sin su «soltar», tocar otra vez lo arregla)
      if (I.stick.id === e.pointerId) return;
      // (el centro, con sitio alrededor para llevarlo casi del todo a cualquier lado: tocando pegado al borde izquierdo o al
      // de abajo, el dedo no tenía por dónde ir y a la izquierda no pasaba de un tercio; ahí, ya cuenta como algo empujado
      // hacia ese lado)
      const zr = zone.getBoundingClientRect(), ox = Math.max(e.clientX, zr.left + R * 0.75), oy = Math.min(e.clientY, zr.bottom - R * 0.75);
      I.stick = { id: e.pointerId, ox, oy, x: 0, y: 0 };
      try { zone.setPointerCapture?.(e.pointerId); } catch { /* (un puntero sintético de las pruebas) */ }
      knob.style.display = 'block'; knob.style.left = (ox - zr.left) + 'px'; knob.style.top = (oy - zr.top) + 'px';
      knob.firstElementChild.style.transform = ''; mueve(e);
      const h = hud.$('.pel-stickhint'); if (h) h.remove();
    });
    function mueve(e) {
      if (e.pointerId !== I.stick.id) return;
      let dx = e.clientX - I.stick.ox, dy = e.clientY - I.stick.oy; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      I.stick.x = dx / R; I.stick.y = -dy / R;
      knob.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
    }
    zone.addEventListener('pointermove', mueve);
    const reset = this.resetStick = () => { I.stick = { id: null, x: 0, y: 0 }; knob.style.display = 'none'; };
    const end = (e) => { if (e.pointerId === I.stick.id) reset(); };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); zone.addEventListener('lostpointercapture', end);
    // (en el iPhone, a veces el «soltar» no llega a la zona: un gesto del sistema desde el borde, un aviso que aparece encima
    // o el dedo que sale de la pantalla; el joystick se quedaba enganchado hacia delante. Se suelta también desde la
    // ventana y cuando ningún dedo queda dentro de la zona)
    this.onPtrEnd = end; addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
    this.onTouchEnd = (e) => { if (I.stick.id === null) return; const zr = zone.getBoundingClientRect();
      for (const t of e.touches) if (t.clientX >= zr.left && t.clientX <= zr.right && t.clientY >= zr.top && t.clientY <= zr.bottom) return;
      reset(); };
    addEventListener('touchend', this.onTouchEnd, true); addEventListener('touchcancel', this.onTouchEnd, true);
    // (Y EN PLENO JUEGO, EN PAUSA —28 dic 2026, la auditoría: «imaginándote que saliera este juego online»—. Entra una llamada, se bloquea el móvil o se cambia de
    // pestaña con la pelota en el aire: al volver, el tanto seguía en ese mismo instante, sin tiempo de coger el móvil, y se perdía. Ahora espera el menú de la
    // pausa, y se sigue cuando se quiera. tools/prueba-interrumpe.mjs)
    this.onHide = () => { if (!document.hidden) return; this.soltar(); const h = this.hud;
      if (this.active && !this.paused && !h.panelEl && !this.replay && !this.flying && !this.vsOpen && !this.desc && !this.cere && ['serveWait', 'servePrep', 'rally'].includes(this.game?.phase)) h.abreMenu(true); };
    document.addEventListener('visibilitychange', this.onHide);
    // botones: el golpe, la cortada y la dejada se cargan mientras se mantienen y salen al soltar (un toque, suave)
    const btn = (sel, flag, charge) => {
      const b = hud.$(sel);
      // (y mientras se mantiene, arrastrar el dedo desde el botón apunta: el joystick sigue moviendo al pelotari)
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('down'); this.audio.ensure(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } I.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; if (charge) this.chargeStart(charge); else I[flag] = true; });
      b.addEventListener('pointermove', (e) => { const d = I.drag; if (!d || d.id !== e.pointerId) return; let x = (e.clientX - d.x0) / 56, y = -(e.clientY - d.y0) / 56; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } d.x = x; d.y = y; });
      const up = (e) => { b.classList.remove('down'); if (charge) this.chargeEnd(charge); if (I.drag && (!e || I.drag.id === e.pointerId)) I.drag = null; };
      b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
    };
    // (cada botón por su nombre: la cortada lleva el estilo de los botones pequeños y antes se cogía como si fuese la dejada)
    btn('.pel-hit', 'hitQ', 'hit'); btn('.pel-dejada', 'dropQ', 'drop'); btn('.pel-cut', 'cutQ', 'cut');
    // el esprint: mientras se mantiene, tu pelotari corre a tope; un toque corto vale por una arrancada de ESPRINT_TOQUE
    // segundos (en el móvil el pulgar derecho tiene que volver enseguida a GOLPE: tocas ESPRINT y vas a por el golpe)
    { const b = hud.$('.pel-sprint');
      if (b) {
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.audio.ensure(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } b.classList.add('down'); I.sprintOn = true; I.sprintT = this.t + ESPRINT_TOQUE; });
        const up = () => { b.classList.remove('down'); I.sprintOn = false; };
        b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
      } }
  }
  // carga del golpe: cuanto más se mantiene, más fuerte; un toque corto es un golpe suave. A tope en 1 s (la dejada, en
  // 1,3 s) y al principio más despacio: así se afina bien un golpe suave o medio y la altura de la dejada (antes, a tope
  // en 0,7 s y en línea recta, costaba parar donde querías)
  // (otro botón con un golpe ya cargado: manda el último que se toca. Antes, si la cortada o la dejada se quedaban cargadas
  // porque su botón no llegó a soltarse, GOLPE no respondía y la palanca no movía al pelotari: el partido, bloqueado)
  chargeStart(kind) { const c = this.input.charge; if (!c || c.kind !== kind) this.input.charge = { kind, t0: this.t }; }
  // (cansado, la carga se queda en su tope: el aro no pasa de ahí, chargeTope)
  // (13 dic 2026, el autor: «Los golpes no se notan según si presionas más o menos». La carga tardaba 1 s en llenarse y arrancaba muy
  // despacio —a 0,3 s, un cuarto—: un toque y una pulsación corta salían casi iguales. Ahora se llena en 0,75 s —la dejada, 1,1— y sube
  // deprisa desde el principio: a 0,3 s, casi la mitad)
  chargeLevel() { const c = this.input.charge; return c ? Math.min(this.chargeTope(), Math.pow(Math.min(1, (this.t - c.t0) / (c.kind === 'drop' ? 1.1 : 0.75)), 0.85)) : 0; }
  chargeTope() { const g = this.game; return g?.powTope ? Math.max(0, (g.powTope('you') - 0.15) / 0.85) : 1; }
  // (la carga del segundo jugador: la misma cuenta, con su tope de cansancio)
  chargeLevel2() { const c = this.input2?.charge, g = this.game, tope = g?.powTope ? Math.max(0, (g.powTope('rival') - 0.15) / 0.85) : 1; return c ? Math.min(tope, Math.pow(Math.min(1, (this.t - c.t0) / (c.kind === 'drop' ? 1.1 : 0.75)), 0.85)) : 0; }
  /** Lo que pulsa el segundo jugador (uno contra uno): la palanca mueve; con el botón mantenido, apunta —como el primero con su mando— */
  readInput2() {
    const I = this.input2; if (!I) return null;
    let x = PAD2.px, y = PAD2.py; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } if (Math.hypot(x, y) < 0.12) { x = 0; y = 0; }
    const g = this.game, saca = g && (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP() === 'rival', aiming = !!I.charge, rel = I.hitQ || I.dropQ || I.cutQ;
    // (hacia dónde apunta: la palanca, llevada al cuadro de la diana como la del primero —aimNow, aCuadro—)
    const M = Math.max(Math.abs(x), Math.abs(y)), q = M < 1e-4 ? 0 : Math.min(1, Math.hypot(x, y) * 1.1) / M, A = aiming || rel || saca ? { x: x * q, y: y * q } : { x: 0, y: 0 };
    if (aiming) I.lastAim = A; const aim = rel && I.lastAim ? I.lastAim : A; if (rel) I.lastAim = null;
    const out = { mx: aiming ? 0 : x, mz: aiming ? 0 : -y, aiming, hit: !!I.hitQ, drop: !!I.dropQ, cut: !!I.cutQ, power: I.power, aimX: aim.x, aimY: aim.y, sprint: !!I.sprintOn,
      ladoGolpe: this.prepDe?.rival ? (/L$/.test(this.prepDe.rival) ? -1 : 1) : null, cargaPow: I.charge ? 0.15 + this.chargeLevel2() * 0.85 : null, cargaKind: I.charge?.kind || null, mando: Math.max(0.02, PAD2.lat) };
    I.hitQ = I.dropQ = I.cutQ = false; return out;
  }
  chargeEnd(kind) {
    const I = this.input, c = I.charge; if (!c || c.kind !== kind) return;
    I.power = 0.15 + this.chargeLevel() * 0.85; I.charge = null;
    if (kind === 'cut') I.cutQ = true; else if (kind === 'drop') I.dropQ = true; else I.hitQ = true;
  }
  // el descanso: pedido para el próximo parón entre tantos (otra vez, se retira); mientras descansas, el mismo botón vuelve
  // al juego antes de que acabe el minuto
  // (sd: quién lo pide; en el uno contra uno, el segundo, con su móvil: los suyos se cuentan aparte)
  /** Lo que un lado puede hacer ahora con los botones de arriba: los descansos que le quedan, si lo tiene pedido y la pelota con la que va a sacar. */
  suyoArriba(sd) {
    const g = this.game; if (!g || g.mode !== 'match' || !this.active) return {};
    const n = g.descansos?.[sd] ?? 0, ped = !!g.pedido?.[sd], entre = ['point', 'serveWait', 'servePrep', 'descanso'].includes(g.phase), ahora = g.phase === 'descanso' && g.descanso?.side === sd, t = this.txt.mat || TEXT.es.mat;
    return { desc: entre && !ahora && (n > 0 || ped) ? (ped ? '' : String(n)) : null, ped, bola: this.puedesCambiar(sd) && this.cesta ? t.kinds[clase(this.bola)] : null };
  }
  pideDescanso(sd = 'you') {
    const g = this.game; if (!g || this.replay || this.hud.panelEl) return;
    // (en tu descanso, vuelve al juego; en el del rival, pides el tuyo: antes lo acortaba, y quien quería su descanso veía que el botón no
    // hacía lo que decía)
    if (g.phase === 'descanso' && g.descanso?.side === sd) { this.finDesc = true; return; }
    if (!(g.descansos?.[sd] > 0) && !g.pedido?.[sd]) return;
    const pedido = g.pideDescanso(sd), quien = this.dosAqui ? `${splitName(this.names[sd]).name}: ` : '', D = this.txt.desc || TEXT.es.desc;
    // (y dicho junto al botón: si no puede ser ya —solo lo toma quien ganó el tanto, artículo 36—, que llega cuando ganes uno; antes el
    // pedido esperaba en silencio y el autor, 19 dic 2026: «el botón de los descansos no funcionaba». Si sacas tú y aún no has echado a
    // correr, empieza ya y no hace falta decir nada)
    const ya = pedido && g.server === sd && !g.repite && ((g.phase === 'serveWait' && !g.runUp) || g.phase === 'point');
    if (!ya) this.hud.avisoDesc(quien + (pedido ? D.espera : D.retirado));
  }
  // hacia dónde se apunta ahora: el arrastre desde el botón, si lo usas; si no, el joystick o las teclas (WASD o flechas)
  // mientras se carga el golpe, al soltarlo y al sacar
  aimNow(golpe = false) {
    const I = this.input, k = I.keys, d = I.drag, g = this.game;
    // (EL CÍRCULO DEL JOYSTICK, ABIERTO A UN CUADRADO —16 dic 2026, noche; el autor: «direccionar la pelota con muchísimo más ángulo, arriba,
    // abajo, izquierda, derecha. En todos los ángulos, tener muchísima mayor amplitud y control»—: el joystick se mueve dentro de un círculo, y
    // en diagonal no pasaba de 0,71 a lo ancho y 0,71 a lo largo: las cuatro esquinas de la cancha —larga y a la pared, corta y al ancho— no
    // se podían apuntar; medido, la diana se quedaba a 1,3 m de la pared y 4 m más corta. Ahora cada dirección se estira hasta el borde del
    // cuadrado —en diagonal, del todo a lo ancho y del todo a lo largo a la vez—, y el tope llega un 10 % antes del borde del joystick, sin
    // tener que apurar el dedo. __dianaVieja: como antes)
    const aCuadro = (x, y) => { if (globalThis.__dianaVieja) return { x, y }; const m = Math.hypot(x, y), M = Math.max(Math.abs(x), Math.abs(y)); if (M < 1e-4) return { x: 0, y: 0 }; const q = Math.min(1, m * 1.1) / M; return { x: x * q, y: y * q }; };
    if (d && Math.hypot(d.x, d.y) > 0.18) return aCuadro(d.x, d.y);
    const saca = g && (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP() === 'you';
    if (I.charge || golpe || saca) {
      // (con las teclas, la puntería va abriéndose mientras se mantienen —kAim, readInput—: antes solo había tres sitios por lado,
      // recto, medio o del todo, y el autor, 13 dic 2026: «hay que poder tener más control de la dirección de la pelota»)
      const kx = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), ky = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), KA = I.kAim;
      const SX = I.stick.x + PAD.px, SY = I.stick.y + PAD.py;   // (la palanca del mando, entera: mando/pad.js)
      let x = (KA && (kx || ky) ? KA.x : kx) + SX, y = (KA && (kx || ky) ? KA.y : ky) + SY;
      // (las teclas ya dan un cuadrado —arriba y a la derecha a la vez—: cada eje, hasta su tope, sin recortarlo al círculo)
      if (globalThis.__dianaVieja) { const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } }
      else { const s = aCuadro(SX, SY); x = Math.max(-1, Math.min(1, (KA && (kx || ky) ? KA.x : kx) + s.x)); y = Math.max(-1, Math.min(1, (KA && (kx || ky) ? KA.y : ky) + s.y)); }
      if (Math.hypot(x, y) > 0.12) return { x, y };
    }
    return { x: 0, y: 0 };
  }
  readInput() {
    const I = this.input, k = I.keys;
    // (la puntería con teclas, abriéndose: mientras se carga el golpe, va hacia donde apuntan las flechas a 1,7 por segundo —del centro al
    // tope en unos 0,6 s— y vuelve si se sueltan; sin cargar, al centro. Con el camino a trazos se ve adónde va)
    { const kx = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), ky = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), dtk = Math.min(0.1, Math.max(0, this.t - (I.kT ?? this.t))); I.kT = this.t;
      const KA = I.kAim ||= { x: 0, y: 0 }, saca = this.game && (this.game.phase === 'serveWait' || this.game.phase === 'servePrep');
      if (I.charge || saca) { const st = 1.7 * dtk; for (const [q, t] of [['x', kx], ['y', ky]]) { const d = t - KA[q]; KA[q] += Math.sign(d) * Math.min(Math.abs(d), st); } } else { KA.x = 0; KA.y = 0; } }
    if (this.cuerpo?.visto && !k.a && !k.d && !k.w && !k.s && !k.arrowleft && !k.arrowright && !k.arrowup && !k.arrowdown && I.stick.id == null) return this.leeCuerpo();
    let x = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0) + I.stick.x + PAD.px;
    let y = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) + I.stick.y + PAD.py;
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    if (Math.hypot(x, y) < 0.12) { x = 0; y = 0; }
    // la cámara mira al frontis: arriba en el joystick = hacia el frontis (−z)
    // sin el botón, el joystick te mueve, y solo él: nadie te mueve por ti. Mientras mantienes GOLPE, CORTADA o DEJADA, el
    // joystick apunta (izquierda, derecha, largo, corto, dos paredes) y el pelotari va solo a por la pelota, como antes
    // (game.js, movePlayers). Al dar el control total, el joystick dejó de apuntar y la pelota salía siempre recta; y
    // luego, apuntando, el joystick te llevaba hacia donde apuntabas y te sacaba de la pelota
    const aiming = !!I.charge, rel = I.hitQ || I.dropQ || I.cutQ, A = this.aimNow(rel);
    if (aiming) I.lastAim = A;
    const aim = rel && I.lastAim ? I.lastAim : A; if (rel) I.lastAim = null;
    const out = { mx: aiming ? 0 : x, mz: aiming ? 0 : -y, aiming, hit: !!I.hitQ, drop: !!I.dropQ, cut: !!I.cutQ, power: I.power, aimX: aim.x, aimY: aim.y, descansoFin: !!this.finDesc,
      sprint: !!(k.shift || I.sprintOn || this.t < (I.sprintT || 0)),   // (el esprint: Mayúsculas o el botón, mantenidos; o la arrancada de un toque)
      // (con qué mano prepara el golpe —1 la derecha, −1 la izquierda—: con el botón, game.js lo coloca con la pelota de ese lado)
      ladoGolpe: this.prepDe?.you ? (/L$/.test(this.prepDe.you) ? -1 : 1) : null,
      // (y mientras lo mantienes, la fuerza que llevas cargada y qué botón: si la pelota se te va a escapar, el golpe sale solo con ella;
      // game.js, BOTON_WIN y el rescate)
      cargaPow: I.charge ? 0.15 + this.chargeLevel() * 0.85 : null, cargaKind: I.charge?.kind || null,
      mando: PAD.movil ? Math.max(0.02, PAD.lat) : 0 };   // (con el móvil de mando: lo que tarda en llegar lo que pulsas; game.js le da más margen y lo descuenta)
    this.finDesc = false;
    I.hitQ = I.dropQ = I.cutQ = false;
    return out;
  }

  // con la cámara: tu pelotari va al lado de la cancha donde estás tú (de lado a lado, a la altura donde se espera) y,
  // cuando te toca, va solo a por la pelota (como al mantener GOLPE) y apuntas hacia donde estás; el golpe, el tuyo
  // (onGolpe, en arrancaCamara). Lo deprisa que va, a por la pelota o a su sitio, según trotes tú en el sitio (trote:
  // game.js, CAM_PASO; sin trotar, al paso)
  leeCuerpo() {
    const I = this.input, g = this.game, C = this.cuerpo, you = g.players.you;
    const turno = g.phase === 'rally' && g.rally?.turn === 'you' && (!g.pairs || g.takerOf('you') === 'you');
    let mx = 0, mz = 0;
    if (!turno) {
      // (a su sitio, el de tu lado de la cancha; pero no sigue cada balanceo de tu cuerpo: se pone en marcha si está a más
      // de 0,8 m y para al llegar. Antes, con cada vaivén tuyo daba pasitos de lado a lado sin parar)
      const tx = C.x * (COURT.W / 2 - 1.2), tz = g.cuatro ? 13 : 20.5, dx = tx - you.x, dz = tz - you.z, d = Math.hypot(dx, dz);
      if (d > 0.8) this.vaSitio = true; else if (d < 0.25) this.vaSitio = false;
      if (this.vaSitio) { mx = clamp1(dx * 0.9); mz = clamp1(dz * 0.45); }
    }
    // (ladoGolpe: con qué brazo vas a golpear, por el que armas; tu pelotari se pone a ese lado de la pelota y no delante de ella)
    const out = { mx, mz, aiming: turno, hit: !!I.hitQ, drop: !!I.dropQ, cut: !!I.cutQ, power: I.power, aimX: I.camAim ?? 0, aimY: I.camAimY ?? 0, camPend: !!I.camPend, gancho: !!I.camGancho, descansoFin: !!this.finDesc, ladoGolpe: (C.arma || 'Hit').endsWith('L') ? -1 : 1, trote: C.trote || 0 };
    this.finDesc = false; I.hitQ = I.dropQ = I.cutQ = false; I.camAim = I.camAimY = null; I.camPend = false; I.camGancho = false;
    return out;
  }
  // antes de jugar con la cámara, que te detecte el cuerpo: la ventana de la cámara, grande y arriba en el centro, con tu
  // esqueleto encima; debajo, lo que falta (ponte delante, échate atrás, que se vean las manos) y una barra que se llena
  // mientras te ve bien colocado. Llena, a jugar. Sin esperar, «Empezar ya»; sin cámara, solo. Antes se empezaba sin más
  // y los primeros golpes no se leían bien (el autor, noviembre de 2026: primero que detecte el cuerpo)
  calibra() {
    if (navigator.webdriver && !window.__calibra) return Promise.resolve();
    const eu = this.lang === 'eu', T2 = (es, e) => (eu ? e : es);
    const DI = { espera: T2('Encendiendo la cámara…', 'Kamera pizten…'), nadie: T2('Ponte delante de la cámara, de pie', 'Jarri kameraren aurrean, zutik'),
      cerca: T2('Échate un paso atrás', 'Egin pauso bat atzera'), lejos: T2('Acércate un poco', 'Hurbildu pixka bat'),
      brazos: T2('Que se te vean los dos brazos', 'Bi besoak ikusi behar dira'), manos: T2('Que se te vean las manos', 'Eskuak ikusi behar dira'),
      quieto: T2('Quieto un momento…', 'Geldi une batez…'), ok: T2('¡Así! Quieto un momento…', 'Horrela! Geldi une batez…'), listo: T2('¡Te veo! A jugar', 'Ikusten zaitut! Jokatzera') };
    return new Promise((res) => {
      const el = document.createElement('div'); el.className = 'pel-cal';
      el.innerHTML = `<div class="pel-cal-in"><small>${esc(T2('Pelota en casa', 'Pilota etxean'))}</small><p class="pel-cal-msg">${esc(DI.espera)}</p><div class="pel-cal-bar"><i></i></div><button class="pel-cal-ya">${esc(T2('Empezar ya', 'Hasi orain'))}</button></div>`;
      this.hud.root.appendChild(el);
      const msg = el.querySelector('.pel-cal-msg'), bar = el.querySelector('.pel-cal-bar i');
      let ok = 0, fin = false, last = performance.now(), raf = 0;
      const cierra = () => { if (fin) return; fin = true; cancelAnimationFrame(raf); const C = this.cuerpo; if (C) { C.box.classList.remove('cal'); } el.classList.add('fuera'); setTimeout(() => el.remove(), 250); res(); };
      el.querySelector('.pel-cal-ya').addEventListener('click', () => { this.audio.ui?.('click'); cierra(); });
      const mira = () => {
        if (fin) return; raf = requestAnimationFrame(mira);
        if (!this.active) return cierra();
        const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
        const C = this.cuerpo; if (!C) return;
        C.box.classList.add('cal'); C.achica(false);
        const e = C.colocado(); if (e === 'fallo') return cierra();
        ok = e === 'ok' ? Math.min(1.2, ok + dt) : Math.max(0, ok - dt * 0.6);
        const txt = ok >= 1.2 ? DI.listo : DI[e] || DI.espera; if (msg.textContent !== txt) msg.textContent = txt;
        bar.style.width = `${Math.round(ok / 1.2 * 100)}%`; el.classList.toggle('bien', e === 'ok');
        if (ok >= 1.2) { C.calibrado = true; fin = true; cancelAnimationFrame(raf); this.audio.ui?.('ok'); setTimeout(() => { fin = false; cierra(); }, 600); }
      };
      mira();
    });
  }
  // (SIN CÁMARA, UN PARTIDO NORMAL —28 dic 2026, la auditoría: «que todo funcionara perfectamente»—. Si no se da permiso a la cámara o el dispositivo no tiene, el
  // juego decía «juega con los botones», pero seguía como si te viera: en el móvil la palanca se quedaba escondida y no había forma de moverse, y la cámara del
  // partido y los avisos eran los de jugar con el cuerpo. Ahora pasa a ser un partido como los demás. tools/prueba-camara.mjs)
  sinCamara() {
    if (!this.conCamara) return;
    this.conCamara = false; this.vistaFP = false; this.camInit = false; this.conConsejos = this.consejosN < 2;
    this.hud.root.classList.remove('con-camara', 'cam-ok'); this.hud.vista(false, false); this.hud.camYa(''); this._camYa = '';
  }
  // la cámara y tu cuerpo (camaraCuerpo.js, solo en la web): cada golpe tuyo es un golpe de tu pelotari, con su fuerza, su
  // lado y su altura
  arrancaCamara() {
    if (this.cuerpo || this.camaraPedida) return; this.camaraPedida = true;
    import('./camaraCuerpo.js').then(({ CamaraCuerpo }) => {
      if (!this.active) return;
      const C = this.cuerpo = new CamaraCuerpo(this.hud.root);
      C.nombres = this.txt.shots || TEXT.es.shots; C.onFallo = () => this.sinCamara();
      const fuera = () => !this.active || this.paused || this.hud.panelEl || this.replay || this.flying || this.vsOpen;
      // (al empezar el gesto, el golpe sale ya con lo que se ve; agachado, dejada, salvo al sacar)
      // (¿cuenta un golpe ahora? si la pelota viene hacia ti o sacas tú: para el nombre del golpe en pantalla y las manos)
      C.cuenta = () => { const g = this.game; if (!g) return false; return (g.phase === 'rally' && g.rally?.turn === 'you' && (!g.pairs || g.takerOf('you') === 'you')) || ((g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you'); };
      C.onGolpe = (e) => {
        if (fuera()) return;
        const I = this.input, g = this.game, saca = (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you';
        // (solo cuando cuenta: la pelota viene hacia ti o sacas tú. Un gesto en la presentación, entre tanto y tanto o con la
        // pelota yendo al rival ya no hace que tu pelotari pegue al aire)
        if (!saca && !(g.phase === 'rally' && g.rally?.turn === 'you' && (!g.pairs || g.takerOf('you') === 'you'))) return;
        I.charge = null; I.power = e.power; I.camAim = e.aimX; I.camAimY = e.aimY; I.camPend = true; I.lastAim = null; I.camGancho = !!e.gancho && !saca;
        if (e.req === 'dejada' && !saca) I.dropQ = true; else I.hitQ = true;
        // (la dejada que haces tú, con la mano a la cintura: la de tu lado)
        const gg = e.req === 'dejada' && !saca ? 'Dejada' + (/L$/.test(e.golpe || '') ? 'L' : '') : e.golpe;
        this.camGolpe = { golpe: gg, t: this.t, abierto: true }; (this.golpeDe ||= {}).you = gg;
      };
      // (mientras dura y al acabar, lo que va siendo y lo que ha sido de verdad: hacia dónde, lo largo, la fuerza y si es
      // dejada o cortada; si el golpe aún no ha salido, lo que tiene que salir; y en el saque, el saque)
      const aplica = (e, fin) => {
        if (!this.active) return;
        const I = this.input, g = this.game, y = g.players.you, req = e.req || false, saca = (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you';
        if (fin && this.camGolpe) this.camGolpe.abierto = false;
        if (I.hitQ || I.dropQ || I.cutQ) { I.power = e.power; I.camAim = e.aimX; I.camAimY = e.aimY; I.camGancho = !!e.gancho && !saca; if (fin) I.camPend = false; I.cutQ = req === 'cortada'; I.dropQ = !saca && req === 'dejada'; I.hitQ = !I.cutQ && !I.dropQ; }
        else if (y.camPend && y.swing > 0) { y.aim = { x: e.aimX, y: e.aimY }; y.pow = Math.max(e.power, fin ? 0 : y.pow ?? 0); y.dropReq = req; y.ganchoReq = !!e.gancho; if (fin) y.camPend = false; }
        if (g.saque && (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you') g.saque = { ...g.saque, pow: e.power, aim: { x: e.aimX, y: e.aimY }, req: req === 'cortada' ? 'cortada' : false };
      };
      C.onGolpeAvance = (e) => aplica(e, false);
      C.onGolpeFin = (e) => aplica(e, true);
      C.start();
    }).catch(e => console.warn('pelota con la cámara', e));
  }

  // ------------------------------------------------------------ bucle
  /** Cómo está el partido, en corto, para el informe (util/informe.js): lo que puede tenerlo parado */
  estado() {
    const h = this.hud, b = h?.$?.('.pel-btns'), I = this.input;
    return { pausa: this.paused ? 1 : 0, menu: h?.menuEl?.classList.contains('on') ? 1 : 0, ventana: h?.panelEl ? 1 : 0, repe: this.replay ? 1 : 0,
      carga: I?.charge?.kind || '', mandos: b && getComputedStyle(b).visibility !== 'hidden' ? 1 : 0, ficha: this.fichaOpen ? 1 : 0, t: Math.round(this.t),
      // (con la cámara: cuántas imágenes por segundo mira el detector, si te ve, cuántos golpes y dónde va el detector)
      ...(this.cuerpo ? { camHz: Math.round(this.cuerpo.hz || 0), camVisto: this.cuerpo.visto ? 1 : 0, camGolpes: this.cuerpo.golpes, camDetector: this.cuerpo.w ? this.cuerpo.delegado || 'trabajador' : this.cuerpo.pl ? 'página' : 'no' } : {}) };
  }
  // EL MÓVIL QUE HACE DE MANDO SE CORTA EN PLENO PARTIDO —auditoría del 27 dic 2026—: sin batería, sin wifi o con la pantalla bloqueada, el partido seguía solo y
  // se perdían los tantos con el pelotari parado; en el uno contra uno, el segundo desaparecía sin que nadie lo dijera. Ahora se para, dice de quién es el móvil que
  // falta y enseña el código; al volver, sigue solo. Si se cierra a mano, queda el menú de la pausa y no vuelve a preguntar hasta que un móvil vuelva y se corte otra vez.
  // (PAD.falta y PAD.espera las pone mando.js; en la app de las tiendas no hay móvil de mando y no hacen nada)
  miraMando() {
    const f = PAD.falta?.() || 0, h = this.hud, ph = this.game.phase;
    if (!f) { this.sinMando = 0; this.mandoVisto = true; return; }
    if (!this.mandoVisto || this.esperaMovil || this.sinMando === null) return;
    if (ph === 'intro' || ph === 'end' || this.paused || h.panelEl || this.replay || h.menuEl?.classList.contains('on')) return;
    // (con el reloj de verdad, no con el del juego: en un dispositivo lento, el del juego va más despacio)
    const n = performance.now(); this.sinMando ||= n; if (n - this.sinMando < 1200) return;   // (un corte de un momento, que vuelve solo, no para nada)
    this.sinMando = null; this.esperaMovil = true; this.paused = true; this.resetStick?.(); this.input.charge = null; this.voz?.calla();
    PAD.espera(this.dosAqui ? splitName(this.names[f === 2 ? 'rival' : 'you']).name : '').then((ha) => { this.esperaMovil = false; if (!this.active) return; this.paused = false; if (!ha) h.abreMenu(true); });
  }
  // el vigía: lo que podría dejar el partido parado sin que se vea por qué, en un móvil donde no se puede mirar (en
  // octubre de 2026 se quedó bloqueado en el iPhone, en el Labrit, tras un tanto y sin ningún error). Una pausa sin menú,
  // ventana ni ficha; una repetición que no acaba; un golpe cargado que no se suelta; los mandos escondidos en pleno juego;
  // una ventana que ya no está. Lo arregla y lo apunta, con el estado, para el informe (window.__errors)
  vigia(dt) {
    this.miraMando();
    const V = this.vig ||= { pausa: 0, repe: 0, carga: 0, mandos: 0 }, h = this.hud, g = this.game, I = this.input; if (!h || !g) return;
    const apunta = (que) => { try { (window.__errors ||= []).push(`pelota parada: ${que} · ${g.phase} · ${JSON.stringify(this.estado())}`.slice(0, 300)); } catch (e) { /* nada */ } };
    if (h.panelEl && !h.panelEl.isConnected) { apunta('ventana perdida'); h.panelEl = null; h.root.classList.remove('paneled'); }
    const menu = h.menuEl?.classList.contains('on');
    V.pausa = this.paused && !menu && !h.panelEl && !this.fichaOpen && !this.rotando && !this.esperaMovil ? V.pausa + dt : 0;   // (rotando: la tarjeta del rey de la pista, reyRota)
    if (V.pausa > 1.5) { V.pausa = 0; apunta('pausa sin menú'); this.paused = false; this.menuPausa = false; }
    // (el rey de la pista: ni la tarjeta del cambio de rival se queda puesta, ni el motor retenido sin un cambio pendiente)
    V.rota = this.rotando && !menu ? (V.rota || 0) + dt : 0;
    if (V.rota > 14) { V.rota = 0; apunta('rotación sin fin'); this.reyPend = null; this.reyFin(); if (!h.panelEl && !this.fichaOpen) this.paused = false; }
    V.retiene = g.retiene && !this.reyPend && !this.rotando ? (V.retiene || 0) + dt : 0;
    if (V.retiene > 1.5) { V.retiene = 0; apunta('saque retenido'); g.retiene = false; }
    V.repe = this.replay && !this.paused ? V.repe + dt : 0;
    // (lo que dura de verdad: la del tanto, a cámara algo lenta, más su margen; un tanto muy largo de los highlights pasaba
    // de 14 s y se cortaba antes de acabar)
    if (V.repe > Math.max(14, (this.replay?.d0 || 0) * 1.7 + 5)) { V.repe = 0; apunta('repetición sin fin'); this.endReplay(); }
    if (!this.replay) h.root.classList.remove('repe');
    if (!this.entra && !(this.cere && this.cere.fase !== 'chapa')) h.root.classList.remove('sale');   // (salvo en la salida o la ceremonia)
    // (en pleno juego: ni en la repetición, ni con una ventana, ni en la llegada, la salida, el VS o el recorrido)
    const juego = ['serveWait', 'servePrep', 'rally'].includes(g.phase) && !this.replay && !h.panelEl && !this.entra && !this.flying && !this.vsOpen && !this.tour && !this.finalOn;
    V.carga = juego && I?.charge && !this.paused ? V.carga + dt : 0;
    if (V.carga > 8) { V.carga = 0; apunta('golpe cargado sin soltar'); I.charge = null; }
    const b = juego && h.$('.pel-btns');
    V.mandos = b && b.style.visibility === 'hidden' ? V.mandos + dt : 0;
    if (V.mandos > 2) { V.mandos = 0; apunta('mandos escondidos'); h.controls(true); }
    // (acabado el partido, siempre se llega al panel del final: tras la mano, los highlights y sus repeticiones nunca
    // pasan más de unos segundos sin nada en pantalla; si pasa, algo se quedó a medias y se va derecho al panel. El autor,
    // 28 nov 2026: «se me bloqueaba al final del campeonato»)
    V.fin = g.phase === 'end' && this.finE && !h.panelEl && !this.replay && !this.paused && !menu && !this.fichaOpen ? (V.fin || 0) + dt : 0;
    if (V.fin > (this.cere?.manos ? 32 : 6)) { V.fin = 0; apunta('final sin panel'); this.finPl = null; this.hlCola = null; this.hlFin = null; this.hlEl?.remove(); this.hlEl = null; this.endPanel(this.finE); }
    // (LOS BOTONES, SIEMPRE A MANO —19 dic 2026; el autor: «el botón de los descansos no funcionaba y algún botón tampoco»; «que no vuelva a
    // fallar nada»—. Lo que podía dejar un botón sin responder o un menú sin verse, arreglado al momento y apuntado para el informe:
    // (1) el menú de pausa abierto pero escondido detrás de otra cosa (la charla del botillero, una ventana, la repetición): el partido
    // parado y nada que tocar. Se cierra y el partido sigue)
    const menuOculto = menu && (h.root.classList.contains('charla') || h.root.classList.contains('paneled') || h.root.classList.contains('repe') || h.root.classList.contains('sale'));
    V.menuOculto = menuOculto ? (V.menuOculto || 0) + dt : 0;
    if (V.menuOculto > 0.4) { V.menuOculto = 0; apunta('menú abierto y escondido'); h.abreMenu(false); if (!h.panelEl && !this.fichaOpen) { this.paused = false; this.menuPausa = false; } }
    // (2) la charla del descanso sin su ventana (se cerró por otro lado sin avisar): el descanso esperaba a la charla para siempre)
    const D = this.desc, hayVentana = !!document.getElementById('dialog');
    V.charla = D?.charla && !hayVentana ? (V.charla || 0) + dt : 0;
    if (V.charla > 1.5) { V.charla = 0; apunta('charla sin ventana'); D.charla = false; if (g.phase === 'descanso') this.finDesc = true; }
    // (3) un descanso que no acaba: con la charla abierta el reloj del descanso espera, pero nunca más de un minuto largo. La charla se cierra sola con él, 'botilleroFin')
    V.desc = g.phase === 'descanso' && !this.paused && !h.panelEl && !menu ? (V.desc || 0) + dt : 0;
    if (V.desc > 75) { V.desc = 0; apunta('descanso sin fin'); this.finDesc = true; }
    // (4) ventana del marcador ya cerrada pero con su marca puesta: escondía los botones de arriba)
    if (!h.panelEl && h.root.classList.contains('paneled')) { apunta('marca de ventana sin ventana'); h.root.classList.remove('paneled'); }
    if (!this.charlaOn && h.root.classList.contains('charla')) h.root.classList.remove('charla');
    // (5) en pleno juego, cada segundo: que el dedo llegue al botón de pausa. Si algo se le pone encima más de tres segundos, se apunta
    // qué es (no se toca: puede ser una ventana de verdad), para el informe del autor)
    // (se mira al empezar la imagen siguiente —util/ventana.js, alEmpezarImagen—: medir la caja del botón y lo que tiene encima aquí, en mitad del paso,
    // obliga al navegador a recolocar la página; una vez por segundo, en pleno peloteo, 14 ms de imagen parada. 25 dic 2026. __mideYa: como antes)
    if (juego && !menu && !this.paused && (V.tapT = (V.tapT || 0) + dt) > 1) { V.tapT = 0;
      const mira = () => { if (!this.active || this.paused || this.hud !== h) return;
        const pb = h.menuEl?.querySelector('.pm-btn'), q = pb?.getBoundingClientRect();   // (los dos, en píxeles de la pantalla también con el zoom de la tele: util/tele.js)
        const top = q && q.width ? document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) : null, tapado = q && q.width && top && !pb.contains(top) && top !== pb;
        V.tapado = tapado ? (V.tapado || 0) + 1 : 0;
        if (V.tapado === 3) apunta(`botón de pausa tapado por ${top.tagName}.${String(top.className?.baseVal ?? top.className).slice(0, 40)}`); };
      if (globalThis.__mideYa) mira(); else alEmpezarImagen(mira); }
  }
  update(dt) {
    if (!this.active) return false;
    dt = Math.min(dt, 0.05); this.t += dt;
    this.vigia(dt); this.hinchada.tick(dt, this.paused || document.hidden);
    // (el aplauso del saque del tanto de partido: la grada sigue aplaudiendo, también a la vista, mientras se va a sacar; se
    // apaga si se pausa o el saque no llega a darse)
    if (this.paraAplausoSaque) {
      if (this.paused || !/^serve/.test(this.game?.phase || '')) { this.paraAplausoSaque(0.8); this.paraAplausoSaque = null; }
      else if (this.t - (this.apsT ?? -9) > 1.8) { this.apsT = this.t; this.o.onEvent?.({ type: 'aplausoSaque' }); }
    }
    if (this.cestano) { this.cestano.update(dt); this.hud.tick(dt); this.court.tick(dt); return this.active; }   // (la elección de material, con la caja: igual)
    if (this.replay) { if (this.fp?.on) this.camaraFP(dt, this.court.group, this.court); this.stepReplay(dt); this.hud.tick(dt); this.court.tick(dt); return this.active; }
    this.chapa?.update(dt);   // (la chapa del sorteo)
    // (la cortinilla, un momento antes: cuando empieza la repetición ya tapa la pantalla; leída la palabra, se destapa —cortinilla, stepReplay, destapa—)
    if (this.repAt && !this.wipe && this.t >= this.repAt - CORT.tapa - 0.08 && !this.paused && !this.hud.panelEl) this.cortinilla(false);
    if (this.wipe && !this.wipe.sale && !this.repAt) this.destapa();   // (se ha quedado sin repetición: fuera)
    if (this.repAt && this.t >= this.repAt && !this.paused && !this.hud.panelEl) { this.repAt = 0; this.startReplay(); if (this.replay) { if (this.wipe) this.replay.quieta = CORT.lee; return this.active; } this.destapa(); }
    // (el rey de la pista: acabada la repetición del tanto, si la hay, la rotación; reyRota)
    if (this.reyPend && this.t >= this.reyPend.t && !this.repAt && !this.paused && !this.hud.panelEl) this.reyRota();
    // (el golpe sale siempre al soltar: con la carga a tope, espera a que tú decidas)
    this.hud.charge(this.chargeLevel(), this.input.charge?.kind, this.chargeTope());
    { const G = this.game; this.hud.emocion?.(G?.superOn?.() ? G.emo : null, !!G?.superListo?.()); }   // (el súper golpe: la insignia de la emoción y GOLPE → SÚPER)
    // (con el partido en pausa o una ventana abierta no se juega: el golpe que se cargaba se suelta sin golpear)
    if ((this.paused || this.hud.panelEl) && this.input.charge) this.input.charge = null;
    if ((this.paused || this.hud.panelEl) && this.input2?.charge) this.input2.charge = null;
    if (this.entra?.go && !this.flying) this.pasoEntrada(dt);
    if (this.cere) this.pasoCere(dt);
    const g = this.game, inp = this.paused || this.hud.panelEl ? {} : this.readInput();
    // (la parada del pelotazo a tope: el juego va al 12 % unos instantes; la cámara y la interfaz, normales)
    // (8 dic, noche: la parada es ahora un instante quieto con la mano en la pelota —antes, al 12 %, la pelota se iba arrastrando
    // de la mano—; luego sale a toda su velocidad)
    // (el invitado de un partido a distancia no para nada por su cuenta: la parada y la cámara lenta le llegan hechas)
    if (this.online && !this.online.sede) this.parada = this.lento = 0;
    if (this.parada > 0) { this.parada -= dt; dt = 0; }
    // (EL SÚPER GOLPE, a cámara lenta un instante: 0,3 s reales al 30 % y en otros 0,35 s vuelve a su velocidad, sin parar nada —el autor
    // quiere los golpes fluidos—; todo va más despacio a la vez, también la cámara)
    if (this.lento > 0) { this.lento -= dt; const k = this.lento > 0.35 ? 0.3 : 0.3 + 0.7 * (1 - Math.max(0, this.lento) / 0.35); dt *= k; }
    const lejos = this.online?.paso(this, dt, inp); if (lejos) dt = this.online.dt;
    this.tj = (this.tj || 0) + dt;   // (el reloj del juego: no corre en la parada)
    const ev = lejos || (this.paused ? [] : g.update(dt, inp, this.dos && !this.hud.panelEl ? this.readInput2() : null));
    // (con la cámara, la fuerza del golpe sigue subiendo mientras la mano acelera, justo después de salir: lo más deprisa que va)
    if (this.conCamara) this.avisoCasa(g);
    if (this.camGolpe?.abierto && g.players.you.camPend && g.players.you.swing > 0 && this.cuerpo?.picoPow > (g.players.you.pow ?? 0)) g.players.you.pow = this.cuerpo.picoPow;
    // (fallo o acierto, al cantarse el tanto solo se oyen los aplausos: la pelota se calla, también en el golpe que lo
    // decide, hasta el saque siguiente)
    // (y el golpe que se estuviera cargando se suelta sin golpear: no pasa de un tanto al siguiente)
    if (ev.some(e => e.type === 'call' || e.type === 'pasaRepite')) { this.callada = true; this.input.charge = null; }
    // (el golpe que ha salido solo con el botón mantenido —el rescate, game.js—: la carga ya se ha gastado; al soltar, no hay otro golpe)
    for (const e of ev) if (e.type === 'hit' && e.who === 'you' && this.input.charge) this.input.charge = null;
    for (const e of ev) { this.onEvent(e); this.o.onEvent?.(e); }
    this.draw(dt); if (!this.paused) this.record(dt);   // (en pausa no se graba: la repetición sería una imagen quieta)
    this.sobreTi(dt); this.sacaBotillero(); this.cuentaDato(); this.hud.tick(dt); this.court.tick(dt, this.game.phase === 'rally');
    return this.active;
  }
  /** La lectura del partido hasta ahora, para tu botillero (lecturaPartido.js) */
  lectura() { const g = this.game; return lee(g.leido || [], { en: { you: g.players.you?.en, rival: g.players.rival?.en }, descansos: g.descansos?.you || 0, cuatro: !!g.cuatro, pairs: !!g.pairs, manos: g.manos }); }
  onEvent(e) {
    const t = this.txt, g = this.game, A = this.audio, C = this.court;
    // (al cantar el tanto se acaba su grabación; la repetición, si el tanto ha sido muy bueno: más abajo, en 'call')
    if (e.type === 'call') this.recCall = true;
    // (lo que el rival te ha leído, cabeza.js: tu botillero te lo dice en su bocadillo, un poco después del tanto para no
    // pisarse con el rótulo; si ese tanto ya trae el ánimo de la racha, después de él. game/fronton.js, 'botilleroDice')
    if (e.type === 'lectura' && g.mode === 'match') { let texto = null; try { texto = leeTe(e, this.lang, !!this.o.rival?.girl, !!this.o.you?.girl); } catch (er) { /* sin frase */ }
      // (si en este tanto ya te ha dicho algo, no dos cosas a la vez; y si ya te avisó de ese golpe suyo, no lo repite)
      if (texto && !(this.apT != null && this.t - this.apT < 0.5) && !(e.que === 'busca' && this.apM?.dije?.[e.dato] != null)) { this.diceBotillero(texto, 1.9); (this.apM ||= {}).ult = g.score.you + g.score.rival; } }// (el último tanto no: luego vienen los highlights)
    switch (e.type) {
      case 'serveReady': C.marcasFuera?.();   // (las marcas de los pelotazos del tanto de antes, fuera: court.js marca)
   // (cansado y con descansos, ya no hay aviso escrito: brilla el botón de la pelota y el descanso)
        this.callada = false;
        if (g.reto) this.retoMarcador(); else this.hud.setScore(g.mode === 'rally' ? g.streak : g.score.you, g.mode === 'rally' ? '' : g.score.rival, this.srv());
        this.bolaDelSaque();   // (quien saca elige la pelota del cestaño)
        // (la grada se calla para el saque; en el tanto de partido, contiene el aliento)
        this.rallyN = 0; this.golpazo = false; A.mood(0.2, 0.5);
        if (!e.matchPoint) this.tocaDato(g);
        if (g.mode === 'match') this.hinchada.saque({ saca: g.server, lider: e.matchPoint && Math.abs(g.score.you - g.score.rival) ? (g.score.you > g.score.rival ? 'you' : 'rival') : null });
        // (si el saque se hace esperar y hace rato que nadie habla, algo de relleno: que no se haga el silencio)
        if (g.mode === 'match') { const n0 = g.score.you + g.score.rival; setTimeout(() => { const G = this.game; if (!this.active || G !== g || G.phase !== 'serveWait' || G.score.you + G.score.rival !== n0 || this.t - (this.comT ?? -99) < 6) return; if (Math.random() < 0.6) this.decir(this.com?.relleno(this.comCtx()), 0, true); }, 5000); }
        // (a un tanto del final: con empate, «último tanto»; si no, «tanto de partido» y quién está a un tanto. Antes salía
        // siempre «el que gane este tanto, gana el partido», que solo es verdad con empate)
        if (e.matchPoint) { const T1 = g.target - 1, ambos = g.score.you === T1 && g.score.rival === T1, lider = g.score.you === T1 ? 'you' : 'rival';
          this.hud.call(ambos ? (t.lastPoint || TEXT.es.lastPoint) : t.matchPoint, ambos ? '' : (this.rey ? reyTxt(this.lang).aUna : t.matchPointSub || TEXT.es.matchPointSub)(this.label(lider)), '', 2.6); A.mood(0.45, 0.3); this.paraAplausoSaque?.(0.3); this.paraAplausoSaque = A.aplausoSostenido(0.72); if (!this.paraAplausoSaque) A.aplauso(0.8, 4.2); this.apsT = -9; /* (en el tanto que puede acabar el partido, la grada aplaude desde que se va a sacar hasta el golpe del saque, todo el rato, como en los frontones; el autor, noviembre de 2026 y 25 nov: «se le aplaude todo el rato hasta que termina de sacar») */ this.mpLider = ambos ? null : lider; this.decir(this.com?.tantoPartido(ambos, this.vocesC?.[lider]), 200); }   // (la grada se mete: sin el «¡oooh!» sintetizado, que zumbaba)
        // (el primer saque del partido, si ya ha acabado la presentación; después, a veces, quién saca, si nadie habla)
        else if (g.mode === 'match' && this.com?.on) { const n = g.score.you + g.score.rival; const yo = g.score[g.server] ?? 0, otro = g.score[g.server === 'you' ? 'rival' : 'you'] ?? 0;
          // (lo que está en juego en este saque: recupera el saque, saca para empatar o para ponerse por delante; entonces se dice más a menudo)
          const c = { recupera: n > 0 && this.sacoAntes && this.sacoAntes !== g.server, iguala: otro - yo === 1, delante: n > 0 && yo === otro }; this.sacoAntes = g.server;
          if (n === 0 ? !this.voz?.habla_ : Math.random() < ((c.recupera || c.iguala || c.delante) && this.com.hay('sq-recupera') ? 0.4 : 0.18)) this.decir(this.com.saque(n === 0, this.vocesC?.[g.server], c), 300, true); }
        break;
      case 'hit': {
        if (this.paraAplausoSaque) { this.paraAplausoSaque(1.6); this.paraAplausoSaque = null; }   // (el saque del tanto de partido: con el golpe se apaga el aplauso)
        // la fuerza también se oye y se nota: un golpe a tope suena más fuerte y sacude un poco la cámara
        const pw = e.pow ?? 0.5; if (!this.callada) A.hit((0.5 + e.q * 0.4) * (0.55 + pw * 0.75));   /* (sin el destello blanco en la mano: crecía hasta un metro y cruzaba el cuerpo del pelotari como una mancha; queda el del frontis) */
        // (cuanto más largo el peloteo, más se mete la grada: el murmullo sube poco a poco)
        this.rallyN = (this.rallyN || 0) + 1; if (g.mode === 'match') this.hinchada.golpe(this.rallyN); A.mood(Math.min(0.52, 0.2 + this.rallyN * 0.03), 0.8);
        // (17 nov: desde el 70 % ya tiembla, y más cuanto más; al 100 %, el instante del golpe se para un pelín, como en
        // los juegos de deporte, y la estela se enciende; un toque, sin estela y sin temblor)
        if (e.who === 'you' && pw > 0.7 && e.shot !== 'dejada') this.shake = Math.max(this.shake || 0, 0.1 + (pw - 0.7) * 1.1);
        // (EL TACTO DE CADA GOLPE —16 dic 2026, noche; el autor: «que los golpeos tengan mucho tacto… se golpea la pelota. En todos los golpeos
        // debe haber una perfección de golpeo»—: ese instante quieto con la mano en la pelota era solo para el pelotazo a tope. Ahora lo tiene
        // cada golpe, más corto cuanto más flojo —de 3 a 7 centésimas los tuyos, de 2 a 4,5 los del rival; la dejada, casi nada—: la pelota
        // se ve en el taco y sale. Y en el móvil que lo permite, un toque de vibración en los tuyos)
        // (17 dic 2026: SIN PARADA. El autor, al día siguiente: «justo antes de los golpeos se nota un poco de latencia y lentitud, no va fluido
        // del todo»; «me interesa más la fluidez de los golpes que los efectos». Esa parada congelaba el partido entero —pelotaris, pelota,
        // público— de 2 a 7 centésimas en cada golpe: en el móvil, una o dos imágenes quietas justo al pegar. Queda la vibración; la pelota
        // sigue saliendo de la palma —IMAN—. __conTacto la vuelve a poner)
        if (globalThis.__conTacto) { const dj = e.shot === 'dejada';
          this.parada = Math.max(this.parada || 0, e.who === 'you' ? (dj ? 0.022 : 0.03 + 0.04 * pw) : (dj ? 0.014 : 0.02 + 0.025 * pw)); }
        if (e.who === 'you' && !this.game.autoplay) { try { navigator.vibrate?.(Math.round(8 + 14 * pw)); } catch (er) { /* sin vibración */ } }
        C.estela?.(e.shot === 'dejada' ? 0 : clamp01((( e.vel ?? 20) - 14) / 24));
        // (cámara dinámica: un empujón hacia la cancha, mayor cuanto más fuerte y mejor le das)
        if (e.who === 'you' && e.shot !== 'dejada') this.kick = Math.max(this.kick || 0, Math.min(1, pw * 0.7 + (e.label === 'perfect' ? 0.35 : 0)));
        // el aviso de cómo ha salido (perfecto, bien, justo, pronto, tarde), solo en el peloteo de entrenar: en los partidos
        // salía en cada golpe y no hacía falta (octubre de 2026)
        if (e.who === 'you' && g.mode === 'rally') this.hud.quality(t.quality[e.label] || TEXT.es.quality[e.label], '', e.label);
        // el nombre del golpe, como en la tele, pero solo de vez en cuando: al aire (de volea, antes del bote) y los
        // pelotazos de verdad (uno de los que deciden, a tope y en el momento justo). Antes salía en cada dejada, cortada o
        // golpe a la pared; el rebote lo canta la pared de atrás ('back')
        // (el nombre, por lo que hace de verdad la pelota: game.js, nombreReal)
        { const SH = t.shots || TEXT.es.shots, kk = e.real ?? e.shot, ss = e.real != null ? e.realSub : e.sub, nm = (ss && SH[ss]) || SH[kk] || '';
          this.golpazo = !!nm && !['pared', 'ancho', 'largo', 'rebote', 'normal'].includes(kk);
          const pelotazo = this.golpazo && e.label === 'perfect' && pw >= 0.9;
          this.ultGolpe = { who: e.who, nm, golpazo: this.golpazo, volea: !!e.volea, super: !!e.super, pelotazo };   // (para los highlights y la repetición: el golpe que decide)
          const rotulo = e.volea ? (t.deAire || TEXT.es.deAire) : pelotazo ? nm : '';
          if (rotulo && e.q > 0.3) this.hud.golpe(rotulo, this.cols[g.side(e.who)]);
          // (la velocidad del saque, cada vez que se saca, como en la tele del tenis: el autor, 28 nov 2026, «me gustaría que
          // saliera la velocidad del saque cada vez que sacamos». La de la pelota al salir de la mano, en km/h)
          if (e.shot === 'saque' && Number.isFinite(e.vel) && e.vel > 0) this.hud.golpe(this.lang === 'eu' ? 'Sakea' : 'Saque', this.cols[g.side(e.who)], false, `${Math.round(e.vel * 3.6)} km/h`);
          // (y en los que deciden, la cámara se mete un poco más en la jugada)
          if (this.golpazo && this.camDyn && e.q > 0.3) this.kick = Math.max(this.kick || 0, e.who === 'you' ? 0.5 : 0.35); }
        // (EL SÚPER GOLPE —game.js SUPER—: un instante a cámara lenta, la estela larga y dorada, la cámara que tiembla y se mete en la jugada,
        // la grada en pie aplaudiendo y el nombre de tu golpe estrella, en oro)
        if (e.super) { const S = t.superTxt || TEXT.es.superTxt; this.lento = 0.65; if (this._sup) { this._sup.uso++; this.guardaSuper(); } C.estela?.(1); this.shake = Math.max(this.shake || 0, 0.42); this.kick = 1;
          A.aplauso(0.9, 3.4); A.mood(0.7, 0.3); this.o.onEvent?.({ type: 'grada', dur: 3.2, lado: null });
          this.hud.golpe(`★ ${S.nombres?.[e.super] || S.boton}`, this.cols[g.side(e.who)], true); }
        if (this.fp?.on) { if (e.who === 'you') this.fp.golpe(pw); else this.fp.impacto(0.35); }   // (en primera persona)
        this.swingAnim(e.who, e); if (e.super && this.com?.on) { this.jPend = null; this.decir(this.com.superGolpe(e.super), 60); } else this.comJuego(e); break;   // (el súper golpe lo gritan los comentaristas, por encima de lo que estén diciendo)
      }
      case 'descanso': {   // (un minuto de descanso: tuyo o del rival; la grada se calma)
        const D = t.desc || TEXT.es.desc, mio = e.side === 'you';
        // (lo que se lee va en la banda de abajo, bandaDescanso.js; el rótulo del tanto y su tarjeta, fuera ya: se quedaban encima del negro)
        const quienes = (s) => g.pairs && this.mateObjs ? `${splitName(this.names[s]).name} · ${splitName(this.mateObjs[s + 'Mate']?.name || '').name}` : splitName(this.names[s]).name;
        const banda = { tit: D.tuyo, sub: this.dosAqui ? `${quienes(e.side)} · ${D.quedan(e.left)}` : mio ? D.quedan(e.left) : D.suyo(quienes('rival')), txt: D.sub }; this.hud.callT = 0; this.hud.$('.pel-call')?.classList.remove('on'); this.hud.root?.classList.remove('calling');
        A.mood(0.12, 0.6); { const f = this.com?.descanso({ mio, racha: !!this.rachas?.lado && this.rachas.lado !== e.side && this.rachas.n >= 3, ...this.comDesc() }); if (f) (Array.isArray(f) ? f[0] : f).encola = true; this.decir(f, 600); }   // (encola: si aún comentan el tanto, la charla del descanso va detrás, no se pierde)   // (racha: el que pide tiempo viene de encajar tres o más seguidos)
        // (un fundido corto a negro y, al volver, los dos ya sentados en su silla de la contracancha, con su botillero de pie
        // delante; al acabar, otro fundido y ya están en su sitio. Sin verlos andar, sentarse ni levantarse, que es lo que
        // peor queda: el autor, 25 de noviembre de 2026. Tu botillero te da un consejo: botillero.js)
        if (g.mode === 'match') { this.hinchada.descanso(); this.sillas ||= sillasDe(this.court?.contra ?? 2.6, !!g.pairs); this.desc = { t0: this.t, fin: null, w: {}, sit: {}, dicho: false, dentro: false, fuera: false, salto: false, lado: e.side, banda }; }
        else this.hud.call(D.tuyo, D.sub, '', 3.6);
        break;
      }
      case 'descansoFin': if (this.desc) this.desc.fin = this.t; break;
      // (el súper golpe: la emoción, llena —GOLPE pasa a SÚPER y un aviso corto, con cómo se usa—: game.js SUPER)
      case 'superListo': { const S = t.superTxt || TEXT.es.superTxt; if (this._sup?.uso > 0) this.hud.golpe(S.listo, this.cols.you, true);   /* (la primera vez lo dice el consejo, ayudaSuper: no las dos cosas) */ try { navigator.vibrate?.([12, 60, 12]); } catch (er) { /* sin vibración */ } break; }
      case 'empuje': A.mood(0.6, 0.7); break;   // (el peloteo largo: el rugido de la grada sube, sentados y sin palmas; game.js SUPER)
      case 'whiff': if (this.t - (this.lastSwing[e.who] || -9) > 0.4) this.lastSwing[e.who] = this.t; if (g.mode === 'rally' && !e.libre) this.hud.quality(e.early ? (t.quality.early || TEXT.es.quality.early) : t.quality.whiff, '', 'whiff'); break;   // (pronto o tarde: solo entrenando)
      case 'claim': this.hud.quality((t.pairs || TEXT.es.pairs).claim); break;   // (pides la pelota de tu compañero)
      // (la chapa: su destello, sin sacudir la cámara ni sonar: el «¡clonc!» del fallo no gustaba; el fallo se oye en los
      // aplausos)
      case 'front': if (!e.chapa) this.jugadaVa('front'); if (e.chapa) { C.chapaT = 0.6; if (!this.callada) A.chapa(1); } else if (e.alta) { if (!this.callada) A.chapa(0.85); } else if (!this.callada) { const v = g.ball?.v, sp = v ? Math.hypot(v.x, v.y, v.z) : 16; A.front(0.62 + 0.38 * Math.min(1, Math.max(0, (sp - 8) / 18))); } C.pop({ x: e.x, y: e.y, z: 0.02 }, 'z'); { const v = g.ball?.v, k = v ? Math.min(1, Math.hypot(v.x, v.y, v.z) / 26) : 0.4; if (!e.chapa && !e.alta) C.marca?.(e.x, e.y); if (!e.chapa) C.polvo.pared(e.x, e.y, k); } if (this.fp?.on) this.fp.impacto(Math.max(0, 1 - (g.players.you.z || 20) / 28) * 0.5); break;
      case 'wall': if (!this.callada) { if (e.alta) A.chapa(0.8); else A.wall(); } break;
      case 'back': if (e.live) this.jugadaVa('back'); if (!this.callada) A.wall(); if (e.live) this.hud.golpe((t.shots || TEXT.es.shots).rebote, this.cols[g.side(g.rally?.by || 'you')]); break;   // el rebote: la pared de atrás, en el rótulo de quien la mandó
      case 'floor': this.botaT = this.t;   // (botaT: para el bote pronto, swingAnim. En un charco salpica; en seco, levanta polvo)
        if (e.charco > 0.25) { this.recCh = [e.x, e.z]; C.charcos?.salpica(e.x, e.z, e.soft ? 0.35 : Math.min(1, 0.45 + Math.abs(e.vy || 0) * 0.05)); } else { const v = g.ball?.v; C.polvo.bote(e.x, e.z, v ? Math.min(1, Math.abs(v.y) / 9) : 0.4, v?.x, v?.z); }
        if (!this.callada) { if (e.charco > 0.25) A.charco(e.soft ? 0.45 : 0.9); else A.floor(e.soft ? 0.5 : 0.8); } break;
      case 'streak': if (g.reto) this.retoMarcador(); else this.hud.setScore(e.n, '', this.srv()); break;
      case 'reto': {   // (una pelota del reto: se rotula, se mueve la diana y el marcador dice cuántas llevas y lo que queda)
        const R = this.retoTxt();
        this.retoMarcador();
        if (g.reto === 'peloteo') { if (!e.ok) this.hud.call(R.vida[0], R.vida[1](e.vidas), '', 3); }
        else if ('x' in e || 'z' in e) {   // (las que se juzgan en tu golpe; las que fallas o no devuelves ya las canta el juez)
          const [h, sb] = (e.ok ? R.ok : R.ko)[g.reto]; this.hud.call(h, sb, '', 2.6, e.ok ? { col: 'azul' } : null);
          A.point(true, !!e.ok, false, e.ok ? 0.5 : 0);
        }
        if (g.reto === 'diana') setTimeout(() => { if (this.active && this.game === g) this.dianaPon(); }, e.ok ? 900 : 500);
        break;
      }
      case 'call': {
        if (this.rey && g.mode === 'match') this.reyTanto(e);   // (el rey de la pista: la corona y la rotación)
        this.jPend = null;   // (el golpe pendiente de comentar ya no se comenta: el tanto ha acabado)
        this.secaCharcos();
        this.lastWin = e.winner; this.lastFinal = !!e.final; this.planoT = this.t;
        // (TU BOTILLERO LEE EL PARTIDO —29 dic 2026; el autor: «debe leer el juego y ver qué debemos mejorar o cambiar… para ganar el partido»—: con todos los tantos hasta
        // aquí —lecturaPartido.js—, una frase antes del saque con lo que está pasando y qué cambiar; y si no hay nada que decir, callado —botilleroDice.js, apunte—. Sin
        // parar el juego —22 dic: «no quiero que hagas esa parada… alguna burbuja de conversación justo antes del saque»—. En el uno contra uno, no: la pantalla es de los
        // dos y solo le aconsejaría a uno)
        if (g.mode === 'match' && !e.final && !this.dosAqui) { this.malos = e.winner === 'you' ? 0 : (this.malos || 0) + 1; this.buenos = e.winner === 'you' ? (this.buenos || 0) + 1 : 0;
          this.peorDif = Math.min(this.peorDif ?? 0, g.score.you - g.score.rival);
          try { const ap = apunte({ gano: e.winner === 'you', sc: g.score, target: g.target, buenos: this.buenos, malos: this.malos, peorDif: this.peorDif, descansos: g.descansos?.you || 0, superListo: !!g.superListo?.(),
              chica: !!this.o.rival?.girl, yoChica: !!this.o.you?.girl, lec: this.lectura() }, this.lang, this.apM ||= {});
            if (ap) { this.apT = this.t; this.diceBotillero(ap.texto, 1.5); } } catch (er) { console.warn('botillero', er); } }
        // (la racha: tantos seguidos, iguala o remontada; en el aviso y, mientras dure, en el marcador)
        const ex = g.mode === 'rally' ? null : { col: this.cols[e.winner], racha: this.rachaDe(e) };
        // (el rótulo: lo que canta el juez, «¡Dos botes!», «¡Falta!», y para quién es el tanto, sin la explicación de la regla
        // ni, en castellano, el tanteo cantado en euskera: el autor lo quiere todo en el idioma del juego y sin repetir la
        // explicación en cada tanto; noviembre de 2026. La explicación sigue en las reglas, TEXT.calls[1])
        const [title] = t.calls[e.canto] || t.calls[e.call] || t.calls.tanto, kant = this.lang === 'eu' ? e.kantari : '';
        const who = e.winner === 'you' ? (g.pairs ? (t.pairs || TEXT.es.pairs).pointUs : t.pointYou) : (g.pairs && this.mateObjs ? (t.pairs || TEXT.es.pairs).pointThem(this.names.rival, this.mateObjs.rivalMate.name) : t.pointRival(this.names.rival));
        if (g.mode === 'rally') this.hud.call(title, '', '', 2.6, ex);
        else if (e.final) {
          // (debajo, quién gana y el tanteo, en una línea, y sin la racha: el partido ya se ha acabado; el autor, 20 nov,
          // «este rótulo no me gusta y es muy dura la legibilidad»)
          const F = (k) => t[k] || TEXT.es[k], yo = e.winner === 'you', a = yo ? e.score.you : e.score.rival, b = yo ? e.score.rival : e.score.you, m = `${a}${F('finalA')}${b}`;
          const fin = g.pairs && this.mateObjs ? (yo ? F('finalThem')(this.names.you, this.mateObjs.youMate?.name || '', m) : F('finalThem')(this.names.rival, this.mateObjs.rivalMate.name, m)) : F('finalRival')(yo ? this.names.you : this.names.rival, m);   // (tu pelotari, por su nombre: «Gana Iñigo 6 a 3», nunca «Has ganado»)
          // (en el rey de la pista: «¡Rey de la pista!» y con cuántas coronas)
          const RT = this.rey && reyTxt(this.lang);
          // (el rótulo grande, rotulosTele.js: con papelillos si gana quien juega —entre dos personas, siempre—)
          const L = (w) => g.pairs && this.mateObjs ? `${this.nomLimpio(w)}${F('finalY')}${splitName(this.mateObjs[w + 'Mate']?.name || '').name}` : this.nomLimpio(w), w = e.winner, o = w === 'you' ? 'rival' : 'you';
          const titulo = RT ? (yo ? RT.campeonTu : RT.campeon(splitName(this.names.rival).name || this.names.rival)) : t.finalCall, frase = RT ? RT.con(RT.coronas(a)) : '';
          this.hud.fin({ titulo, frase, sobre: kant, fiesta: yo || !!this.dosAqui, dicho: `${titulo} ${frase || fin}`, gana: { nombre: L(w), tantos: a, col: this.cols[w] }, pierde: RT ? null : { nombre: L(o), tantos: b, col: this.cols[o] } });
          A.remate?.(0.34); this.hud.setScore(e.score.you, e.score.rival, e.winner); this.hud.root.classList.add('final');
        }
        else {
          // (el tanto, en el marcador, que se convierte en lo que canta el juez, y debajo quién lo ha hecho con su carta:
          // hud.tanto. Encima del nombre: para ti, «Tanto para ti»; para el rival, su pueblo, que su nombre ya va debajo.
          // Antes, el rótulo grande en medio, que sigue para el final del partido y los avisos)
          // (con los pelotaris nuevos, su ilustración nueva —la de su carta y la de su modelo en la cancha—, no la del pelotari de
          // siempre; el autor, 12 dic 2026: «la ilustración cuando hacemos un tanto… no están las animaciones actualizadas con
          // las nuevas ilustraciones»)
          const w = e.winner, m = g.pairs && this.mateObjs?.[w + 'Mate'];
          const fig = (n) => estiloElegido() === 'nuevo' ? `<img class="pf pf-nuevo" src="${figuraDe(this.cols[w] === 'rojo' ? 'rojo' : 'azul', splitName(n).name, w === 'you')}" alt="" draggable="false">` : this.o.vsImg?.fig?.(splitName(n).name, this.cols[w]) || '';
          this.hud.tanto(title, { lado: w, col: this.cols[w], nombre: this.nomLimpio(w), sobre: kant ? `«${kant}»` : w === 'you' ? this.tuPueblo : (splitName(this.names.rival).town || this.o.town || ''), carta: m ? '' : fig(this.names[w]), racha: ex?.racha, secs: ex?.racha ? 3.4 : 2.8 });
          this.hud.setScore(e.score.you, e.score.rival, e.winner);
        }
        // (sin silbato: el juez de pelota canta el tanto; la grada aplaude toda a la vez)
        // (si el tanto lo pierdes tú, o tu pareja, con un fallo, chapa, fuera, falta o pasa, la grada abuchea en vez de aplaudir;
        // solo en el partido, no entrenando ni en los retos. El autor, 17 de noviembre de 2026)
        const limpio = e.call === 'bote' || e.call === 'tanto' || !t.calls[e.call];
        // (en el uno contra uno, la grada es de los dos: el mismo aplauso y ningún abucheo)
        this.court.pajaros?.asusta();
        A.point(limpio, e.winner === 'you' || this.dosAqui, e.final, Math.min(1, Math.max(0, ((this.rallyN || 0) - 3) / 8) + (this.golpazo ? 0.35 : 0)), g.mode === 'match' && !this.dosAqui && !limpio && e.winner !== 'you');
        // (LA REPETICIÓN, SOLO DE LOS TANTOS MUY BUENOS Y CON CORTINILLA —23 dic 2026; el autor: «Si el tanto es muy bueno hay una repetición con
        // animación de entrada y salida»—. Antes se repetía cada tanto, y la repetición entraba y salía de golpe. Cuáles, tantoMuyBueno; la cortinilla,
        // en tick y en stepReplay. En las pruebas automáticas, solo con window.__repe, que además la pone en cada tanto)
        // (y nunca seguidas: entre una repetición y la siguiente, dos tantos al menos sin ella —medido en un partido de la máquina, con peloteos de hasta
        // 44 golpes: sin ese respiro, uno de cada tres tantos; con él, uno de cada cinco o seis—. El súper golpe que gana el tanto, siempre)
        { this.repeN = (this.repeN ?? 2) + 1; const u = this.ultGolpe, sup = limpio && !!u?.super && g.side(u.who) === e.winner;
          if (g.mode === 'match' && this.repe && !e.final && this.rec?.length > 30 && (window.__repe || (!navigator.webdriver && this.tantoMuyBueno(e, limpio) && (sup || this.repeN >= 3)))) { this.repAt = this.t + 1.15; this.repeN = 0; } }
        if (g.mode === 'match') { this.comTanto(e); this.guardaHl(e, limpio); this.dronGrada(e, limpio);
          this.hinchada.tanto({ gana: e.winner, limpio, final: !!e.final, golpazo: !!this.golpazo, racha: this.rachas?.lado === e.winner ? this.rachas.n : 0, bueno: Math.min(1, Math.max(0, ((this.rallyN || 0) - 3) / 8) + (this.golpazo ? 0.35 : 0) + (this.ultGolpe?.super ? 0.4 : 0)) }); }
        break;
      }
      case 'pasaRepite': {
        // (la primera pasa: el juez la canta y se repite el saque, sin tanto para nadie; artículos 16 y 32 del reglamento, game.js pasaSaque)
        const T = t.calls[e.call] || t.calls.pasa;
        this.hud.call(T[0], t.segundoSaque || TEXT.es.segundoSaque, '', 2.2, { col: this.cols[e.server] });
        break;
      }
      case 'end': this.finPartido(e); break;
    }
  }
  // Las rachas de un partido, como las cuenta la tele: tres tantos seguidos o más; y si el que iba tres o más por detrás
  // iguala el partido o se pone por delante, la remontada (una vez cada cosa). Devuelve el rótulo de este tanto ('' sin
  // nada) y deja la racha en el marcador mientras dure.
  // la ficha con tu nombre encima de tu pelotari, para saber de un vistazo cuál llevas (18 de noviembre de 2026): se
  // proyecta su cabeza a la pantalla. No sale en primera persona, ni si queda detrás de la cámara o fuera de la pantalla.
  // Solo unos segundos al ir a sacar cada tanto (sobreT, al entrar en la fase del saque): el autor, ese mismo día, «no quiero que
  // salga el nombre encima del jugador todo el rato»
  // Por parejas, tu compañero lleva tu misma ropa: el resto del tiempo se queda la punta, sin el nombre, encima de tu cabeza. (Antes era un cono rosa en la cancha, puesto donde
  // el juego te cuenta y no donde está tu cuerpo: al sacar vas 3,5 m por delante, y el cono te caía encima de la cintura. 29 dic 2026)
  sobreTi(dt = 0) {
    const o = this.o.you?.obj, h = this.hud; if (!o || !h?.sobre) return;
    // (por la fase y no por el aviso 'serveReady': el del primer saque sale al empezar el partido, fuera del paso del
    // juego, y no llega aquí. Y el tiempo solo corre mientras la ficha se ve: ni en pausa ni con la pantalla VS delante)
    const ph = this.game.phase; if (ph !== this._sobPh) { this._sobPh = ph; if (ph === 'serveWait') this.sobreT = 3.2; }
    const solo = !(this.sobreT > 0);
    if ((solo && !(this.game.pairs && (ph === 'rally' || ph === 'serveWait'))) || this.fp?.on || !o.visible || this.vsOpen || this.paused || this.desc) return h.sobre(null);   // (ni en el descanso)
    const v = (this._sv ||= new this.T.Vector3());
    if (this._sh == null) { const b = new this.T.Box3().setFromObject(o); o.getWorldPosition(v); this._sh = Math.min(2.4, Math.max(1, b.max.y - v.y)) + 0.2; }
    // (la cámara se acaba de mover en este mismo paso y sus matrices son aún las del fotograma anterior: se ponen al día
    // antes de proyectar; si no, la ficha salía a un lado de la cabeza)
    this.cam.updateMatrixWorld(); this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert();
    o.getWorldPosition(v); v.y += this._sh; v.project(this.cam);
    if (v.z > 1 || Math.abs(v.x) > 0.98 || v.y > 0.9 || v.y < -1) return h.sobre(null);
    if (!solo) this.sobreT -= dt;
    const [aw, ah] = h.tam(); h.sobre((v.x * 0.5 + 0.5) * aw, (0.5 - v.y * 0.5) * ah, this.cols.you, solo);   // (el tamaño del marcador, guardado: hud.tam)
  }
  rachaDe(e) {
    const T = this.txt.racha || TEXT.es.racha, R = this.rachas ||= { lado: null, n: 0, peor: { you: 0, rival: 0 }, igualo: {}, remonto: {} }, w = e.winner;
    R.corta = !!R.lado && R.lado !== w && R.n >= 3;   // (este tanto corta una racha del otro de tres o más: para los comentarios)
    R.n = R.lado === w ? R.n + 1 : 1; R.lado = w;
    const dif = (e.score?.you ?? 0) - (e.score?.rival ?? 0), suya = w === 'you' ? dif : -dif;
    for (const k of ['you', 'rival']) R.peor[k] = Math.min(R.peor[k], k === 'you' ? dif : -dif);
    this.hud.setRacha(w, R.n >= 3 ? R.n : '', T.marcador(R.n));
    if (R.peor[w] <= -3 && suya === 0 && !R.igualo[w]) { R.igualo[w] = true; R.tipo = 'iguala'; return T.iguala; }
    if (R.peor[w] <= -3 && suya === 1 && !R.remonto[w]) { R.remonto[w] = true; R.tipo = 'remonta'; return T.remonta; }
    R.tipo = R.n >= 3 ? 'seguidos' : ''; return R.n >= 3 ? T.seguidos(R.n) : '';
  }
  // Los comentarios (comenta.js), hablados (voz.js): decir dice una frase dentro de ms; escrita, solo con los subtítulos
  // puestos en Ajustes y sin un panel delante. Al empezar, la presentación y el rival (su arquetipo y su golpe estrella);
  // en cada tanto, lo que toque
  // (siCalla: solo si en ese momento no está hablando; las del peloteo, que pasado el momento ya no valen)
  // (c también puede ser un diálogo entre los dos, comenta.js: una lista de turnos que se dicen seguidos; si falta la
  // grabación de alguno, su frase suelta de repuesto, .solo)
  // (hecho: lo que se hace si de verdad se dice; las frases del peloteo, para no repetir la jugada al cantar el tanto)
  decir(c, ms = 0, siCalla = false, hecho = null) { if (!c) return; const tk = this.voz?.tok || 0; setTimeout(() => { if (!this.active) return; this.voz ||= vozComun(); if (siCalla && this.voz.habla_) return;
    if ((this.voz.tok || 0) !== tk) return;   // (si entre medias se mandó callar —la chapa ya en el aire—, lo que estaba por decir ya no vale: no sale después, fuera de su momento)
    if (Array.isArray(c)) { if (!tiene(c)) { if (c.solo) this.decir(c.solo, 0, siCalla); return; } c.forEach((q, i) => { q.sigue = c[i + 1] || null; }); }
    const f = Array.isArray(c) ? c[0] : c;
    if (this.voz.habla(f)) { this.comT = this.t; hecho?.(); } if (subtitulos() && !this.hud.panelEl) this.hud.comenta(f); }, ms); }
  // (lo que los comentarios necesitan saber del partido: los dos pelotaris con frases propias, el frontón, la pelota en
  // juego, si a alguien le entra bien la mano, si va igualado, si alguno va cansado, el campeonato)
  comCtx() { const g = this.game, sc = g.score || { you: 0, rival: 0 }, R = this.rachas || {}, V = this.vocesC || {}, P = g.players || {};
    return { yo: V.you, rival: V.rival, yoP: V.youP, rivalP: V.rivalP, sede: V.sede, est: V.est, zurdo: V.zurdo, bola: clase(this.bola), mano: R.n || 0, igualado: Math.abs(sc.you - sc.rival) <= 1 && sc.you + sc.rival >= 6, tantos: sc.you + sc.rival,
      cansado: ['you', 'rival'].some(w => (P[w]?.en ?? 1) < 0.3), cansadoQuien: cansadoDe(P), cuatro: !!this.o.cuatro, parejas: !!this.pairs, campeonato: !!this.o.camp, laFinal: !!this.o.final && !!this.o.camp,
      ...this.formaCtx(), otros: this.o.camp?.otros || [], cancha: this.court?.tipo || '' }; }
  // Cómo está jugando cada uno, para los comentarios nuevos del 16 de noviembre de 2026 (comenta.js): el que hace un partido
  // perfecto (cinco o más tantos por delante, ocho o más jugados y como mucho un fallo suyo), el que falla mucho (tres de
  // los cinco últimos tantos los ha perdido él por fallo) y el que anda fino con una mano (dos de sus tres últimos tantos
  // ganadores, con esa mano). Cada cosa, una vez por partido y pelotari
  formaCtx() {
    const F = this.forma, sc = this.game.score || { you: 0, rival: 0 }; if (!F) return {};
    const o = {}, n = sc.you + sc.rival;
    for (const w of ['you', 'rival']) {
      const otro = w === 'you' ? 'rival' : 'you';
      if (!o.perfecto && !F.perf['p' + w] && sc[w] - sc[otro] >= 5 && n >= 8 && F.err[w] <= 1) o.perfecto = w;
      if (!o.falla && !F.perf['f' + w] && F.fallo[w].slice(-5).filter(Boolean).length >= 3) o.falla = w;
      const M = F.mano[w].slice(-3);
      if (!o.manoLado && !F.perf['m' + w] && M.length >= 2) { const L = M.filter(x => x === 'L').length, R = M.filter(x => x === 'R').length; if (L >= 2 || R >= 2) { o.manoLado = L >= 2 ? 'L' : 'R'; o.manoQuien = w; } }
    }
    o.cortadas = Math.max(F.cort.you || 0, F.cort.rival || 0);
    // (cada cosa se da por dicha solo cuando de verdad se dice: comenta.js, relleno, llama a marca)
    o.marca = (k) => { F.perf[k] = 1; };
    return o;
  }
  // Durante el peloteo: una frase corta del golpe (comenta.js, enJuego), solo si no está hablando. Las que alaban el golpe
  // («¡buena dejada!», «¡buen gancho!», «¡qué bien defiende!») esperan a ver que ha salido bien: a que la pelota llegue al
  // frontis por encima de la chapa y dentro; «va a rebote», a que llegue a la pared del rebote (o, si se mandó al rebote,
  // al frontis); «¡al aire!» y el peloteo largo, ya. Antes todas se decían al golpear, y si la dejada daba luego en la
  // chapa, se oía «¡buena dejada!» y además se callaba la explicación del fallo
  /** Cómo se hace el súper golpe, solo hasta que lo haces una vez (21 dic 2026, noche; el autor: «no sé cómo se hace»): antes de sacar, en los
   *  tres primeros partidos y unos segundos, qué llena la estrella; y con ella llena, qué hay que pulsar. En pleno peloteo no sale nada más: el autor no quiere
   *  consejos en cada golpe. Lo que lleva visto y usado, en herrizherri-super */
  ayudaSuper() {
    const g = this.game, S = this.txt.superTxt || TEXT.es.superTxt; if (!g?.superOn?.() || !S.ayuda || this.paused || this.replay) return '';
    const A = this._sup ||= (() => { let a = {}; try { a = JSON.parse(localStorage.getItem(clave('super')) || '{}') || {}; } catch (e) { /* sin almacenamiento */ } return { n: +a.n || 0, uso: +a.uso || 0, t0: null }; })();
    if (A.uso > 0) return '';
    if (g.superListo()) { A.tL ??= this.t; return this.t - A.tL < 6 ? S.usa : ''; } A.tL = null;   // (unos segundos: el botón ya dice SÚPER, y el cartel no puede quedarse delante del frontis)
    if (!/^serve/.test(g.phase) || A.n >= 3 && A.t0 == null) return '';
    if (A.t0 == null) { A.t0 = this.t; A.n++; this.guardaSuper(); }
    return this.t - A.t0 < 9 ? S.ayuda : '';
  }
  guardaSuper() { const A = this._sup; if (A) try { localStorage.setItem(clave('super'), JSON.stringify({ n: A.n, uso: A.uso })); } catch (e) { /* sin almacenamiento */ } }
  comJuego(e) {
    const c = this.com, g = this.game; if (!c?.on || g.mode !== 'match' || this.replay) return;
    const P = g.players?.[e.who], f = c.enJuego({ ...e, anim: this.golpeDe?.[e.who] || '', pared: Number.isFinite(e.x) && e.x < -COURT.W / 2 + 0.8 }, g.rally?.hits || this.rallyN || 0, this.t, P ? Math.abs(P.z || 0) : 0);
    if (!f) return;
    const k = f.g;   // (el grupo de la frase, comenta.js: «j-aire», «j-rebote»…)
    if (k === 'j-aire' || k === 'j-peloteo' || k === 'j-resto' || k === 'j-saque-cortado') { this.jPend = null; this.diJugada(f, 120); return; }
    this.jPend = { f, who: e.who, t: this.t, espera: k === 'j-rebote' && e.shot !== 'rebote' ? 'back' : 'front' };
  }
  // (que no se atraviesen al volver a su sitio: la figura que vuelve corriendo, si va a cruzarse con otra a menos de 0,9 m
  // por delante, se aparta de lado —hacia el lado contrario al de la otra— con tiempo, la rodea y sigue a su sitio. Antes,
  // al cambiar el saque, pasaba una por dentro de la otra)
  esquiva(dt) {
    const S = this.slide, g = this.game; if (!S || !(dt > 0)) return;
    const ids = g.ids.filter(w => S[w]);
    // (la velocidad de cada figura al volver: hacia su sitio, a la de su carrera; quieta, cero)
    const vel = (s) => { const o = Math.hypot(s.ox, s.oz); return o < 0.05 ? [0, 0] : [-s.ox / o * (s.vel || 0), -s.oz / o * (s.vel || 0)]; };
    for (const w of ids) {
      const a = S[w], o = Math.hypot(a.ox, a.oz); if (o < 0.3) continue;
      const dx = -a.ox / o, dz = -a.oz / o, va = vel(a);
      for (const u of ids) {
        if (u === w) continue;
        // (dónde estará la otra respecto a esta en el momento en que más se acerquen, en el próximo segundo: si a menos de
        // 0,95 m, esta se aparta de lado a su marcha, hacia el lado contrario; de frente, hacia su derecha)
        const b = S[u], vb = vel(b), rx = b.x - a.x, rz = b.z - a.z, wx = vb[0] - va[0], wz = vb[1] - va[1], w2 = wx * wx + wz * wz;
        const t = w2 > 1e-6 ? Math.max(0, Math.min(1.2, -(rx * wx + rz * wz) / w2)) : 0, cx = rx + wx * t, cz = rz + wz * t, dc = Math.hypot(cx, cz);
        if (dc < 0.95) { const lado = dx * cz - dz * cx, sg = Math.abs(lado) < 0.05 ? 1 : lado > 0 ? 1 : -1, k = (0.95 - dc) * 6 * dt; a.ox += dz * sg * k; a.oz += -dx * sg * k; }
        // (y si aun así quedan a menos de 0,75 m, se separa)
        const d = Math.hypot(rx, rz); if (d < 0.75 && d > 1e-4) { const e = (0.75 - d) * 0.5; a.ox -= rx / d * e; a.oz -= rz / d * e; }
      }
      // (Y A LOS JUECES, igual: al volver de la chapa, el colorado atravesaba a la jueza, que vuelve a su silla desde su lado de la fila —14 dic
      // 2026, noche; el autor: «Que no se traspasen cuerpos»—. Sus sitios, en las medidas de la cancha: los pone game/fronton.js cada fotograma)
      for (const J of this.obstaculos || []) {
        const rx = J.x - a.x, rz = J.z - a.z, wx = -va[0], wz = -va[1], w2 = wx * wx + wz * wz;
        const t = w2 > 1e-6 ? Math.max(0, Math.min(1.2, -(rx * wx + rz * wz) / w2)) : 0, cx = rx + wx * t, cz = rz + wz * t, dc = Math.hypot(cx, cz);
        if (dc < 0.95) { const lado = dx * cz - dz * cx, sg = Math.abs(lado) < 0.05 ? 1 : lado > 0 ? 1 : -1, k = (0.95 - dc) * 6 * dt; a.ox += dz * sg * k; a.oz += -dx * sg * k; }
        const d = Math.hypot(rx, rz); if (d < 0.75 && d > 1e-4) { const e = (0.75 - d) * 0.5; a.ox -= rx / d * e; a.oz -= rz / d * e; }
      }
    }
  }
  // (si el comentarista está hablando, la frase del golpe se pierde, también la del gancho: llegaría tarde y nombraría un
  // golpe que ya no es el que se ve. Hasta la noche del 14 de noviembre de 2026 el gancho esperaba hasta 5 s, y el autor
  // oía nombrar golpes que no eran el que se acababa de dar)
  diJugada(f, ms) { this.decir(f, ms, true, () => { this.jugadaT = this.t; }); }
  // (la pelota del golpe pendiente ha llegado al frontis, bien, o a la pared del rebote: se dice si el tanto sigue vivo)
  jugadaVa(tipo) {
    const J = this.jPend; if (!J) return;
    if (this.t - J.t > 3) { this.jPend = null; return; }
    if (J.espera !== tipo || this.game.rally?.by !== J.who) return;
    this.jPend = null;
    setTimeout(() => { if (this.active && this.game.phase === 'rally') this.diJugada(J.f, 0); }, 150);
  }
  // La presentación, seguida (cada frase al acabar la anterior, voz.js): el saludo o la charla de bienvenida, el frontón,
  // la ronda y el campeonato, los dos pelotaris por su nombre y su pueblo, y el estilo o el golpe estrella del rival. Lo
  // demás (la historia del frontón, la vida de los pelotaris, cómo llega cada uno) sale entre tanto y tanto (relleno)
  prepCom() {
    if (this.comP) return this.comP;
    const c = this.com;
    const rn = splitName(this.names.rival), A = pelotariArq(this.o.rivalStats || {}, rn.name, rn.town || this.o.town || '', false), C = this.o.camp;
    // (los pelotaris de la plantilla con frases propias, sin parejas: las frases con nombre son de uno; comenta.js, pelotariVoz)
    const yo = this.pairs ? null : pelotariVoz(splitName(this.names.you).name, splitName(this.names.you).town || this.tuPueblo), riv = this.pairs ? null : pelotariVoz(rn.name, rn.town || this.o.town || '');
    // (cómo llega al partido: lo que se sabe del campeonato, townDeportes.js; y si alguno es claro favorito o van parejos)
    const fy = pelotariRating(this.o.youStats || {}, '', this.o.youBonus ?? 0).ovr, fr = pelotariRating(this.o.rivalStats || {}, '', this.o.rivalBonus ?? 0).ovr;
    const est = C?.est || (C ? (fr - fy >= 5 ? 'favorito' : Math.abs(fr - fy) <= 2 ? 'igualados' : null) : null);
    // (en un frontón de verdad, o.real, solo con la frase grabada de su nombre, comenta.js sedeReal: desde el 16 dic 2026, los 51 del menú
    // «Frontones» y los míticos; el Labrit va aparte. Sin ella, el comentarista no dice dónde se juega, y todo lo demás igual. El autor, 28 nov 2026: «en los partidos en los que todavía
    // no tenemos el nombre del frontón locutado, que no diga el nombre del frontón»)
    // (en el partido —tantos, saques, el final—, por su nombre aunque el pueblo no sea el de la grabación: pelotariId. En la presentación
    // y la vida del pelotari, que dicen el pueblo o hablan de él, solo si es él: yo, riv)
    const yoN = this.pairs ? null : pelotariId(splitName(this.names.you).name), rivN = this.pairs ? null : pelotariId(rn.name);
    this.vocesC = { you: yoN, rival: rivN, youP: yo, rivalP: riv, sede: this.o.real ? sedeReal(this.o.realId) : sedeVoz(this.o.venue, this.o.town, !!C?.fuera), est, zurdo: !this.dos && A.arq === 'zurdo' };
    // (si tú o tu rival sois chicas: fuera las frases grabadas en masculino que hablan de vosotras; comenta.js, deChica)
    c.chica = { you: !!this.o.you?.girl, rival: !!this.o.rival?.girl };
    // (el color de cada uno, para «Empieza sacando la azul»)
    c.azul = this.cols?.you === 'azul' ? 'you' : 'rival';
    // (zona: la comarca del pueblo, para lo que cuenta Edurne si el frontón no tiene frase con su nombre; plaza: al aire libre)
    return (this.comP = { sede: this.vocesC.sede, camp: C, est, yo, rival: riv, arq: A.arq, estrella: A.estrella, zona: this.o.real ? null : this.o.comarca || null,
      plaza: this.court?.tipo === 'plaza', pares: !!this.pairs });
  }
  // La presentación al empezar a jugar, si no la hubo en la salida (sin jueces en la cancha, o saltada): sin el saludo, si ya saludaron al echar
  // la chapa (comChapa)
  comInicio() {
    const c = this.com; if (!c?.on || this.game.mode !== 'match' || this.comIni) return; this.comIni = true;
    this.decir(c.presenta({ ...this.prepCom(), sinSaludo: !!this.comBienv, oido: (k) => !!this.voz?.oidas?.has(k) }), 400);
  }
  // LA SALIDA, HABLADA (el autor, 16 dic 2026: «Me falta más locución, sobre todo al principio entre los comentaristas»; comenta.js, salida):
  // mientras jueces y pelotaris salen en fila y saludan, la bienvenida, el frontón o el pueblo, la grada o la ronda y quién juega. La chapa
  // espera a que acaben (pasoCere: vozLista, y como mucho CERE.espera); saltando la salida, se cortan y lo que faltaba sale al empezar
  comSalida() {
    const c = this.com, C = this.cere; if (!C || !c?.on || this.game.mode !== 'match' || this.comIni) return;
    const f = c.salida({ ...this.prepCom(), sinInicio: !!this.comLleg }); if (!f || !tiene(f)) return;
    this.comIni = true; this.comPre = true; this.comBienv = true; C.vozLista = false; C.vozT = C.t;
    const L = Array.isArray(f) ? f : [f]; L[L.length - 1].alFin = () => { if (this.cere === C) C.vozLista = true; };
    // (si aún suena lo de la llegada, detrás, sin cortarlo: encola; si no, como siempre)
    if (this.comLleg && !this.vozParada()) { L[0].encola = true; this.decir(f, 0); } else { this.voz?.calla(); this.decir(f, 250); }
  }
  // LA LLEGADA, HABLADA: en cuanto se ve el frontón, la bienvenida y dónde se juega (comenta.js, llegada); la salida sigue con lo demás
  comLlegada() {
    const c = this.com; if (!c?.on || this.game.mode !== 'match' || this.comBienv || this.comIni) return;
    const f = c.llegada(this.prepCom()); if (!f || !tiene(f)) return;
    this.comBienv = true; this.comLleg = true; this.decir(f, 600);
  }
  // (¿la voz está parada? Sin sonido de verdad —el contexto del audio parado, en las pruebas—, la frase no avisa de su final: se da por acabada
  // pasado su tiempo; voz.js, fin)
  vozParada() { const v = this.voz; return !v?.habla_ || performance.now() > (v.fin || 0) + 1500; }
  // Con la chapa en la mano del juez: quién saca con cada color (comenta.js, chapa); sin salida hablada, antes, la bienvenida. null si no hay
  comChapa() {
    const c = this.com; if (!c?.on || this.game.mode !== 'match') return null;
    // (por su nombre, aunque su pueblo no sea el de su grabación: estas frases no lo dicen; por parejas, sin nombres)
    const P = this.prepCom(), azul = c.azul, nom = (sd) => (this.pairs ? null : pelotariNombre(splitName(this.names[sd]).name)), ids = { you: nom('you'), rival: nom('rival') };
    this.chIds = ids;
    let f = c.chapa({ azul: ids[azul], rojo: ids[azul === 'you' ? 'rival' : 'you'] });
    if (!this.comBienv) f = c.seguidas(c.bienvenida(), f);
    if (!f || !tiene(f)) return null;
    this.comBienv = true; this.voz?.calla(); this.decir(f, 200); return f;
  }
  // (lo que los comentaristas saben al llegar al descanso: quién manda en el marcador y lo que está pasando; comenta.js, descanso)
  comDesc() {
    const g = this.game, sc = g.score || { you: 0, rival: 0 }, dif = sc.you - sc.rival, azul = this.cols?.you === 'azul' ? 'you' : 'rival', L = g.stats?.log || [], P = g.players || {};
    const cans = ['you', 'rival'].some(w => (P[w]?.en ?? 1) < 0.3);
    return { marcador: !dif ? 'igual' : ((dif > 0 ? 'you' : 'rival') === azul ? 'azul' : 'rojo'), lejos: Math.abs(dif) >= 4, pares: !!this.pairs,
      errores: L.length >= 4 && L.filter(x => x.call !== 'bote').length >= L.length * 0.45, saque: L.filter(x => x.call === 'bote' && x.kind === 'saque').length >= 3,
      peloteo: L.filter(x => (x.hits || 0) >= 10).length >= 2, cansadoQuien: cans ? cansadoDe(P) : null };
  }
  // (la clave del partido para el que gana, w: si ha ganado por los errores del otro, por su saque, por un golpe —la dejada, el gancho,
  // la cortada, las dos paredes, el pelotazo al fondo, el resto— o por los peloteos largos; null si no hay nada claro)
  claveFinal(w) {
    const L = (this.game.stats?.log || []).filter(x => x.w === w); if (L.length < 4) return null;
    if (L.filter(x => x.call !== 'bote').length >= L.length * 0.45) return 'errores';
    const n = {}; for (const x of L) if (x.call === 'bote') { const k = x.hits === 2 && x.kind !== 'saque' ? 'resto' : x.kind === 'rebote' ? 'largo' : x.kind; n[k] = (n[k] || 0) + 1; }
    let k = null, m = 1; for (const [a, v] of Object.entries(n)) if (v > m && ['saque', 'dejada', 'gancho', 'cortada', 'largo', 'resto', 'dosparedes'].includes(a)) { k = a; m = v; }
    if (k && m >= 3) return k;
    return L.filter(x => (x.hits || 0) >= 8).length >= 3 ? 'peloteo' : k;
  }
  // (lo de después del último tanto, cada cosa una vez y en orden, detrás de lo que estén diciendo —voz.js, encola—: 'mano', mientras se dan
  // la mano; 'despide', mientras el que gana celebra)
  comFin(paso) {
    const c = this.com, F = this.finO; if (!c?.on || !F || this.game.mode !== 'match' || F[paso]) return; F[paso] = true;
    const f = paso === 'mano' ? c.finalMano() : c.finalDespide(F); if (!f) return;
    (Array.isArray(f) ? f[0] : f).encola = true; this.decir(f, 300);
  }
  // Al acabar cada tanto: lo que toque según el marcador (la racha, la igualada, la remontada, el tanto de partido salvado,
  // la mitad del partido, el que se escapa) o según cómo ha acabado (el golpe ganador o el fallo, con el nombre de quien lo
  // gana o lo falla de vez en cuando) y, a veces, la explicación de Edurne detrás. Y al final del partido, el ganador, cómo
  // ha sido y la despedida
  comTanto(e) {
    const c = this.com; if (!c?.on) return;
    const R = this.rachas || {}, g = this.game, sc = e.score || g.score || { you: 0, rival: 0 }, V = this.vocesC || {}, n = sc.you + sc.rival, dif = Math.abs(sc.you - sc.rival);
    // (después del aplauso, cuando ya se va apagando: antes llegaba a los 0,3 s y se mezclaba con la grada aplaudiendo;
    // audio.js, aplauso. Si durante el peloteo ya se ha comentado la jugada, no se repite)
    const yaDicho = this.t - (this.jugadaT ?? -99) < 3.5;
    if (e.final) {
      const C = this.o.camp, gano = e.winner === 'you', fin = /final$/i.test(C?.ronda || '') && !/semi|cuartos|octavos/i.test(C?.ronda || '');
      const remontado = (R.peor?.[e.winner] ?? 0) <= -3;
      const O = { gano, ganador: V[e.winner], txapela: !!C && fin && gano, pasa: !!C && !fin && gano && !/liguilla|jornada/i.test(C.ronda || ''), fuera: !!C && !gano && !/liguilla|jornada/i.test(C.ronda || ''),
        vuelta: remontado, justo: dif <= 2, claro: dif >= Math.max(4, Math.round((g.target || 10) / 2)) };
      // (lo de después, cada cosa en su momento: el apretón de manos y, mientras el que gana celebra, la clave, la ronda y la despedida; comFin)
      this.finO = { ...O, ronda: C?.ronda || '', clave: this.claveFinal(e.winner) };
      { const f = c.final(O); if (f) (Array.isArray(f) ? f[0] : f).encola = true; this.decir(f, 1800); }   // (encola: detrás de lo que estén diciendo de la última jugada)
      return;
    }
    // (lo que ha pasado en el marcador con este tanto)
    const T = g.target || 10, lid = Math.max(sc.you, sc.rival);
    const salva = !!this.mpLider && e.winner !== this.mpLider; this.mpLider = null;
    const empieza = n === 3 && R.n === 3;
    const escapa = dif >= 4 && !this.escapo && n >= 6 ? (this.escapo = true) : false;
    const mitad = !this.mitadDicha && lid >= Math.ceil(T / 2) && T >= 10 ? (this.mitadDicha = true) : false;
    const x = g.stats?.log?.at(-1), F = this.forma;
    if (F && x) {
      const perd = x.w === 'you' ? 'rival' : 'you', fallo = x.call !== 'bote';
      F.fallo[perd].push(fallo ? 1 : 0); F.fallo[x.w].push(0); if (fallo) F.err[perd]++;
      if (!fallo && x.kind !== 'saque' && F.lado[x.w]) F.mano[x.w].push(F.lado[x.w]);
    }
    // (a dos tantos del final: la primera vez que el que va por delante se queda a dos, y no si el otro también lo está)
    const lider = sc.you > sc.rival ? 'you' : sc.rival > sc.you ? 'rival' : null, faltan = lider ? T - sc[lider] : 99, otroF = lider ? T - sc[lider === 'you' ? 'rival' : 'you'] : 99;
    const ados = F && lider && faltan === 2 && otroF > 2 && !F.ados[lider + 2] ? (F.ados[lider + 2] = true) : false;
    const atres = F && lider && faltan === 3 && otroF > 3 && T >= 10 && !F.ados[lider + 3] ? (F.ados[lider + 3] = true) : false;
    this.decir(c.tanto(x, { ...this.comCtx(), racha: R.tipo || '', n: R.n, corta: !!R.corta, salva, empieza, escapa, mitad, yaDicho, ados, atres }), 1500);
  }
  // (el golpe que se ve: derecha o izquierda según de qué lado le llega la pelota, sotamano si viene baja y de aire si
  // viene alta; el pelotari de Meshy tiene uno para cada caso, pelotaMoves.js)
  // (y tres golpes con su figura propia: el gancho, con el codo doblado y de arriba abajo, la volea, alta, corta y seca, y
  // la dejada, un toque suave a la cintura. Antes se veían como un golpe de aire o una derecha cualquiera)
  // (EL GOLPE QUE PREPARA EL PELOTARI NUEVO, como lo cuenta el autor, 3 dic 2026: «si voy a darle de aire antes de que bote la
  // pelota y estoy haciendo una dirección hacia la derecha, va a ser un gancho. Si estoy en medio del frontis o más hacia la
  // derecha, pues probablemente sea una volea o un sotamano». Con DEJADA, la dejada; con CORTADA, la cortada (con la derecha:
  // «cortada es con la mano derecha hacia la pared izquierda»); de bote, la derecha o la izquierda, la sotamano si viene baja y
  // el golpe alto si viene por encima del hombro. Tú, con el botón que mantienes y hacia donde apuntas; la máquina, con el
  // golpe que ya ha decidido, game.js planDe. Antes se preparaban casi todos como para una volea)
  // (EL GOLPE QUE TOCA, SEGÚN EL JOYSTICK Y EL SITIO. El autor, 8 dic 2026, noche: «Tienes que lanzar todo tipo de golpeos con los
  // movimientos que hace el joystick y la posición del jugador… esto tiene que ser lo más importante del juego»; «si yo voy a darle
  // de volea en dirección hacia la derecha, es un gancho de izquierda. El resto son voleas normales»; «que el propio pelotari intuya
  // qué posición va a adoptar para ese golpeo, más o menos por la posición en la cancha». Una sola regla para el golpe que se arma
  // —armaPara, desde que pulsas o desde que la máquina lo decide— y el que se da —swingAnim—, así el armado es el del golpe:
  //  · CORTADA: la cortada, con la derecha («cortada es con la mano derecha hacia la pared izquierda»); de aire y hacia la derecha,
  //    gancho.
  //  · DEJADA: la dejada, con la mano de su lado; casi a ras de suelo, la baja.
  //  · DE AIRE: hacia la derecha, el gancho de izquierda (pideGancho); si no, la volea de la cintura arriba y, más baja, la sotamano de
  //    aire, con la mano de su lado.
  //  · DE BOTE: por encima del hombro, el golpe alto (desde el fondo, el besagain); por debajo de la rodilla, la sotamano (nada más
  //    botar, el bote pronto); entre medias, la derecha o la izquierda.
  //  · LA MANO: la buena, salvo lo arrimado a la pared —el metro y medio de la izquierda, game.js manoDe— o la pelota muy a su lado
  //    malo. El gancho, siempre de izquierda)
  golpeQue(who, P, c, { aim = null, req = false, gancho = false, recien = false } = {}) {
    // (DEL CINCO HACIA ATRÁS, NI GANCHO NI VOLEA: aunque la coja de aire, el golpe normal. El autor, 23 dic 2026; game.js, AIRE_HASTA. Si ya lo venía
    // armando, medio metro de margen: que no cambie de gesto por un palmo)
    if ((c.aire || gancho) && !delCinco(c.z, /^(Volea|Gancho)/.test(this.armaDe?.[who] || '') ? 0.5 : 0)) { c = { ...c, aire: false }; gancho = false; }
    let base = golpeDe(P, c.x, c.y, c.z, this.game?.zurdo?.[who], this.nuevoDe(who));
    // (lo que va a la derecha, con la izquierda —pideIzquierda, game.js; el autor, 9 dic 2026, noche—; la cortada, con la derecha)
    // (salvo que la pelota se le quede bien a la derecha del cuerpo —más de 45 cm—: entonces, con la derecha aunque vaya al ancho)
    if (req !== 'cortada' && (this.game?.izquierdaAncho ? this.game.izquierdaAncho(who, aim) : pideIzquierda(aim))) {
      const yaw = P.yaw ?? Math.PI, lat = (c.x - P.x) * Math.cos(yaw) - (c.z - P.z) * Math.sin(yaw);
      if (lat > -0.45) base = base.replace(/L$/, '') + 'L';
    }
    const iz = base.endsWith('L') ? 'L' : '';
    const aDcha = gancho || (c.aire && quiereGancho(aim, c.y, c.x, !!this.game?.hum?.(who)));   // (y la de la pared izquierda, de aire: game.js, quiereGancho)
    // (la cortada es de derecha; junto a la pared, de izquierda —golpe normal de izquierda, que de cortada de izquierda no hay gesto—: enPared)
    // (Y SU GESTO, SOLO HASTA EL PECHO —25 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P12—. El gesto de la cortada pega a 74 cm del
    // suelo, con las piernas dobladas. Con la pelota por la cabeza —1,5 a 1,7 m: una de cada ocho cortadas del partido— el pelotari se quedaba en cuclillas con
    // el brazo recto hacia arriba y sin mirarla. El golpe del juego sigue siendo cortada, rasa; el gesto, el de su altura: la volea de aire y, de bote, la
    // derecha o el golpe alto, con la buena. Si ya venía armando la cortada, un palmo de margen para no cambiar de gesto por dos dedos. SIN=__cortadaAlta)
    // (Y EL QUE YA VENÍA ARMANDO ES EL QUE DE VERDAD PREPARA —26 dic 2026; tools/prueba-posturas.mjs, P16—. Ese palmo de margen miraba armaDe, que solo dice el
    // gesto de la altura —derecha, sotamano, golpe alto, volea, gancho— y nunca «cortada» ni «dejada»: el margen no existía. Uno de cada 300 golpes: el rival
    // armaba la dejada, la pelota le llegaba a 1,56 m —seis centímetros sobre el tope— y al tocarla el gesto saltaba al impacto del golpe alto, con la mano a
    // 45-103 cm de la pelota. Ahora mira lo preparado en la imagen de antes: preparaba. SIN=__armadoSuelto)
    const venia = globalThis.__armadoSuelto ? this.armaDe?.[who] || '' : this.preparaba(who);
    if (req === 'cortada') { if (c.aire && aDcha) return ganchoMano(c.y, this.armaDe?.[who]); if (enPared(c.x)) return base;
      if (globalThis.__cortadaAlta || c.y <= CORTADA_ALTA + (venia === 'Cortada' ? 0.15 : 0)) return 'Cortada'; }
    // (y la dejada, igual —26 dic 2026, P12—: su gesto pega a 65 cm; hasta metro y medio el brazo llega estirándose, pero a 1,78 m la mano se quedaba a medio
    // metro de la pelota, con las rodillas dobladas y el codo encogido. Más arriba, el gesto de su altura: la volea de aire o el golpe alto. SIN=__cortadaAlta)
    if (req === 'dejada' && (globalThis.__cortadaAlta || c.y <= DEJADA_ALTA + (/^Dejada/.test(venia) ? 0.15 : 0))) return (c.y < 0.45 ? 'DejadaBaja' : 'Dejada') + iz;
    if (c.aire) return aDcha ? ganchoMano(c.y, this.armaDe?.[who]) : c.y >= 1.0 ? 'Volea' + iz : /^High/.test(base) ? 'Hit' + iz : base;   // (de aire y por debajo del pecho, la derecha o, a ras de suelo, la sotamano: antes, sotamano siempre, y a una pelota del pecho se le daba en cuclillas. El autor, 23 dic 2026, con capturas: «Esto está mal»)
    if (/^High/.test(base) && Math.abs(P.z) > 22) return 'Besagain' + iz;
    if (/^Low/.test(base) && recien) return 'BotePronto' + iz;
    return base;
  }
  // (el gesto que venía preparando hasta la imagen de antes —el brazo ya va por él—; '' si no preparaba ninguno)
  preparaba(who) { const A = this.prepAnt?.[who]; return A && this.t - A.t < 0.25 ? A.g : ''; }
  // (LA CITA DEL CUERPO, CON MEMORIA —26 dic 2026—: cuánto falta para tocarla, como se lo pregunta el cuerpo al juego —contactoEn— en cada imagen. La cuenta del juego
  // tiene dos rayas —si llega o no llega a la pelota, y si falta más o menos de un segundo— y cerca de la raya deja de decirlo un rato y vuelve: medido en partidos de
  // la máquina, de 12 a 30 veces cada 75 s, de 0,03 a 0,4 s cada vez, casi siempre recién empezado a armar. El cuerpo, sin memoria, deshacía el golpe y lo volvía a armar
  // —un falso arranque en uno de cada cuatro golpes—, y si el apagón era de una sola imagen, el brazo libre y los pies daban un tirón de 4 a 9 cm (prueba-ritmo R4, con el
  // juego a trompicones). Ahora lo que se sabía hace menos de cuatro décimas sigue contando hacia atrás mientras el juego no lo vuelva a decir —solo lejos del contacto:
  // a menos de dos décimas manda el juego—, y la máquina que ya la ha visto venir mira hasta 1,3 s en vez de 1. SIN=__citaSeca, como antes)
  // (hueco: esta imagen el cuerpo va de memoria, o mira más allá del segundo: lo que viene preparando no rejuvenece con eso —prepAnt, más abajo—)
  citaDe(who) { const g = this.game, k = g.phase + ':' + (g.rally?.hits || 0), M = (this.citaM ||= {})[who] ||= { tc: null, cp: null, t: -9, k: '' };
    const hace = g.clock - M.t, vista = !globalThis.__citaSeca && M.k === k && M.tc != null && hace >= 0 && hace < CITA_MEM, maquina = !g.hum(who);
    let tc = g.contactoEn(who, vista && maquina ? 1.3 : 1); M.at = this.t; M.hueco = false;
    if (tc != null) { M.tc = tc; M.cp = g.contactoP; M.t = g.clock; M.k = k; M.hueco = tc > 1; }
    else if (vista && g.phase === 'rally' && M.tc - hace > 0.2) { tc = M.tc - hace; g.contactoP = M.cp; M.hueco = true; }
    return tc; }
  // (el golpe que prepara: tú, con el botón que mantienes —o el que soltaste y aún espera la pelota— y hacia donde apuntas; la
  // máquina, con el golpe que ya ha decidido, game.js planDe. Desde donde estará al tocarla)
  // (lo que pulsa cada persona: la del móvil del segundo, en el uno contra uno; si no, la de siempre. EL CUERPO DE CADA JUGADOR ENSEÑA LO QUE PULSA EL SUYO —auditoría
  // del 27 dic 2026—: en el uno contra uno, el del segundo se movía como el de la máquina —armaba un golpe inventado y lo soltaba al llegar la pelota, sin haber pulsado—)
  entraDe(who) { return who === 'rival' && this.dos ? this.input2 : this.input; }
  armaPara(who, P, cp, tc) {
    // (de cara al frontis, como pegará —se planta antes del golpe—, y no hacia donde corre ahora: corriendo de lado o hacia el fondo, la
    // pelota le quedaba «a la izquierda» o «a la derecha» según la carrera y el golpe que preparaba cambiaba de mano a medio armar —medido
    // con un jugador de joystick, 10 dic 2026—)
    // (y dónde estará, con su carrera de ahora pero solo unas décimas: al llegar frena junto a la pelota, y con toda la carrera se le daba
    // pasado de largo y la pelota «al otro lado»)
    const g = this.game, th = Math.min(tc, 0.35), Pf = { x: P.x + (P.vx || 0) * th, z: P.z + (P.vz || 0) * th, yaw: Math.PI };
    let req = false, aim = null, gancho = false;
    if (g.hum(who)) { const I = this.entraDe(who), k = I.charge?.kind; const suelto = (P.swing || 0) > 0; req = I.charge ? (k === 'drop' ? 'dejada' : k === 'cut' ? 'cortada' : false) : suelto ? P.dropReq || false : false; aim = I.charge ? I.lastAim : suelto ? P.aim : null; }   // (sin pulsar ni golpe soltado —solo colocándose—, ni el botón ni la puntería del golpe de antes)
    else { const s = g.planDe?.(who); if (s) { req = s.drop === 'cortada' ? 'cortada' : s.drop ? 'dejada' : false; aim = s.aim; gancho = !!s.gancho; } }   // (la dejada de la máquina es drop: true)
    return this.golpeQue(who, Pf, { x: cp.x, y: cp.y, z: cp.z, aire: cp.bn === 0 }, { aim, req, gancho });
  }
  swingAnim(who, e) { this.lastSwing[who] = this.t; const P = this.game?.players?.[who];
    // (cada golpe con la mano de su lado: la pelota a su derecha, la derecha; a su izquierda, la izquierda, también el
    // gancho, que antes iba siempre con la izquierda. La volea y el gancho, con la mano por encima de la cabeza; la dejada,
    // a la altura de la cintura. Lo pide así el autor, noviembre de 2026)
    // (la noche del 14 el gancho pasó a ir siempre con la izquierda; desde el 2 dic, otra vez con la mano de su lado: «se
    // golpea tanto con la derecha que con la izquierda… durante el partido se golpea con las dos manos». La cortada, con la
    // derecha: «cortada es con la mano derecha hacia la pared izquierda». Y desde el 6 dic, el gancho otra vez con la
    // izquierda —ganchoMano— y lo demás casi todo con la buena, la mala solo arrimado a la pared: golpeDe)
    // (desde el 8 dic, noche, con la misma regla que el armado —golpeQue—: el joystick y el sitio. El gancho, el que ha dado el juego
    // —de aire y hacia la derecha—; la cortada y la dejada, las del botón)
    // (las jugadas de defensa que pasó el autor: el besagain, con la pelota alta y lejos del frontis, por encima del hombro; y el bote
    // pronto, nada más botar, muy agachado y corto. Noviembre de 2026)
    if (e && P) { const req = e.shot === 'cortada' || e.req === 'cortada' ? 'cortada' : e.shot === 'dejada' ? 'dejada' : false;
      // (de qué lado le queda, de cara al frontis, como pega y como lo preparó: armaPara. 10 dic 2026)
      const Pc = { x: P.x, z: P.z, yaw: Math.PI };
      let g = e.shot === 'gancho' ? ganchoMano(e.y, this.armaDe?.[who]) : this.golpeQue(who, Pc, { x: e.x, y: e.y, z: e.z, aire: !!e.volea }, { req, aim: this.game.aimDe?.(who) || (who === 'you' || this.game.hum(who) ? P.aim : null), recien: !e.volea && e.y < 0.4 && this.t - (this.botaT ?? -9) < 0.1 });
      // (el pelotari nuevo: si preparó uno de la misma familia, ese —el armado y el golpe, el mismo—. De bote —derecha, izquierda,
      // sotamano, golpe alto—, el que preparó aunque la pelota le llegue un poco más alta, más baja o más al otro lado de lo que
      // parecía: la mano llega igual a ella y el golpe no cambia en el último instante; de aire, igual entre la volea y la sotamano de
      // aire. Solo cambia si es otra jugada: una dejada, una cortada, un gancho, o de aire en vez de bote)
      if ((this.o[who] || this.mateObjs?.[who])?.rig?.char?.golpes) {
        const pr = this.prepDe?.[who], fam = (k) => String(k || '').replace(/L$/, ''), BOTE = /^(Hit|Low|High|BotePronto|Besagain)$/, DEAIRE = /^(Volea|Low|Hit)$/, HA = { Low: [0, 0.6], Hit: [0.25, 1.25], Volea: [0.8, 9] }, cabe = (k, y) => { const h = HA[fam(k)]; return !h || (y >= h[0] && y <= h[1]); };
        // (SALVO QUE LA PELOTA LE QUEDE CLARAMENTE AL OTRO LADO —9 dic 2026, noche, medido con tools/pelota-golpe-mano.mjs: una volea del rival,
        // preparada con la derecha, se dio con la derecha a una pelota que le pasaba 2 m por la izquierda—: si la pelota está a más de 25 cm del
        // lado de la otra mano, pega con esa mano, aunque cambie en el último momento)
        const yaw = Math.PI, lat = (e.x - P.x) * Math.cos(yaw) - (e.z - P.z) * Math.sin(yaw), izP = /L$/.test(pr || ''), izG = /L$/.test(g || '');
        // (40 cm desde el 10 dic: con 25, una pelota que pasaba a 30 cm del otro lado cambiaba de mano en el último instante, la otra mano llegaba
        // sin armar y la pelota tocaba el pulgar; a 40 cm la mano preparada aún llega cruzando un poco por delante del cuerpo)
        const otroLado = pr && izP !== izG && (izP ? lat < -0.4 : lat > 0.4);
        // (y junto a la pared, nunca lo preparado con la derecha: allí, con la izquierda sí o sí —enPared—)
        const paredDcha = enPared(e.x) && !izP;
        // (de aire, la volea preparada vale para la sotamano y al revés solo cerca de la altura que las separa —de 0,75 a 1,25 m—: una volea
        // a la altura de la rodilla o una sotamano a la del hombro dejaban la pelota a medio metro de la mano. 10 dic 2026)
        // (y la cortada que venía armando, cortada hasta el final: de aire y hacia el ancho, según llegara la pelota un dedo más alta o más baja, en el
        // último instante salía el gancho, con el otro brazo. 22 dic 2026: tools/prueba-ritmo.mjs, R9)
        const CG = /^(Cortada|Gancho)/, mismaCortada = req === 'cortada' && e.shot !== 'gancho' && CG.test(pr || '') && CG.test(g || '');
        // (y la cortada o la dejada alta que venía armando con el gesto de arriba —golpeQue, CORTADA_ALTA, DEJADA_ALTA—, con ese hasta el final aunque la pelota llegue un palmo más baja)
        const cortadaArriba = req && e.shot !== 'gancho' && !globalThis.__cortadaAlta && /^(High|Hit|Volea|Besagain)$/.test(fam(pr)) && (req === 'cortada' ? fam(g) === 'Cortada' && e.y > CORTADA_ALTA - 0.25 : fam(g) === 'Dejada' && e.y > DEJADA_ALTA - 0.25);
        if (pr && !otroLado && !paredDcha && (mismaCortada || cortadaArriba || fam(pr) === fam(g) || (!e.volea && BOTE.test(fam(pr)) && BOTE.test(fam(g))) || (e.volea && DEAIRE.test(fam(pr)) && DEAIRE.test(fam(g)) && cabe(pr, e.y))
          // (y justo en la raya del cinco, lo que venía armando: por medio metro la volea pasaba a golpe normal en el último instante, o al revés)
          || (!req && e.shot !== 'gancho' && Math.abs(e.z - AIRE_HASTA) < 1 && /^(Volea|Gancho|Hit|High)$/.test(fam(pr)) && /^(Volea|Hit|High|Besagain)$/.test(fam(g))))) g = pr;
        // (Y EL BRAZO QUE YA BAJA, HASTA EL FINAL —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P16—. Lo preparado se apunta en cada imagen —prepDe—,
        // pero el cuerpo, con el brazo ya bajando, no cambia de mano: si en esas últimas décimas el partido pasaba a proponer el golpe de la otra —la dejada de derecha
        // con la de izquierda a medio bajar, el gancho con el golpe alto esperando ya en su impacto—, al tocarla salía el otro brazo de golpe, desde su impacto y sin
        // armar, con la mano a un metro o más de la pelota: un golpe de cada 400. Ahora, si el gesto que baja es de la otra mano, sale ese; salvo que la pelota le
        // quede claramente al otro lado o junto a la pared, como arriba. SIN=__manoCambia)
        { const cg = (this.o[who] || this.mateObjs?.[who])?.rig?.char?._ge, mano = (k) => /L$/.test(k || '') || /^Gancho/.test(k || ''), bj = cg && !cg.hecho && cg.fase === 'baja' && cg.n !== 'SaqueG' && !globalThis.__manoCambia ? cg.n : null;
          if (bj && mano(bj) !== mano(g) && !(mano(bj) ? lat < -0.4 : lat > 0.4) && !(enPared(e.x) && !mano(bj))) g = bj; }
        if (this.prepDe) delete this.prepDe[who];   // (cada preparado sirve para un golpe)
      }
      if (this.game.rally?.serve && this.game.rally.hits === 1) g = 'Low';   // (el saque, de sotamano y con la derecha: de abajo arriba)
      (this.golpeDe ||= {})[who] = g;
      if (this.forma) { this.forma.lado[who] = /L$/.test(g) ? 'L' : 'R'; if (e.shot === 'cortada') this.forma.cort[who] = (this.forma.cort[who] || 0) + 1; } }
    // (dónde se golpea la pelota, en el mundo: la mano del pelotari va justo ahí; glbChar.js, armSwing)
    // (y hacia dónde sale, en el mundo: la palma mira hacia ahí en el golpe —glbChar.js, manoObj—; el autor, 9 dic 2026, noche: «la posición
    // del golpeo y la posición de la palma de la mano con respecto al frontón es diferente en cada golpeo»)
    const bv = this.game?.ball?.v, sale = bv && Number.isFinite(bv.x) && (bv.x || bv.y || bv.z) ? new this.T.Vector3(bv.x, bv.y, bv.z).transformDirection(this.court.group.matrixWorld) : null;
    // (donde la tocó, con lo que el cuerpo ha seguido andando desde ese instante —e.tarde, en una imagen larga hasta 3 centésimas—: si no, la mano se quedaba
    // atrás una imagen y volvía; 23 dic 2026)
    const td = e?.tarde || 0; if (e && Number.isFinite(e.x)) (this.golpeEn ||= {})[who] = { w: this.court.group.localToWorld(new this.T.Vector3(e.x + (P?.vx || 0) * td, e.y, e.z + (P?.vz || 0) * td)), l: { x: e.x, z: e.z }, t: this.t, tj: this.tj || 0, s: sale };
    if (who === 'you' && this.camGolpe && this.t - this.camGolpe.t < 0.8) this.golpeDe.you = this.camGolpe.golpe; }   // (con la cámara, el golpe que das tú: tu mano y tu altura)

  // (LA PELOTA SALE DE LA MANO: IMAN. En la primera imagen tras el golpe, con el cuerpo ya puesto, mide de la pelota a la palma de la
  // mano que ha pegado; desde ahí la pelota se dibuja corrida esa distancia, cada vez menos, hasta su camino de verdad en IMAN.dura s)
  // (el ritual del saque ahora mismo: quién saca, quién bota, cuánto hace que están los dos en su sitio y en qué va; null si no hay)
  ritoInfo() {
    const g = this.game; if (!g || this.replay || g.phase !== 'serveWait' || !g.ritoPierde?.()) return null;
    if (this._riK === this.t && this._ri) return this._ri;
    const t = g.listoT != null ? g.phaseT - g.listoT : null; this._riK = this.t;
    return (this._ri = { sv: g.serverP(), quien: g.quienBota(), t, listo: t != null, r: ritoPierdeEn(t), tR: RITO_PIERDE.llega });
  }
  palmaDe(who, izq) {
    const side = this.o[who] || this.mateObjs?.[who], root = side?.rig?.char?.root || side?.obj; if (!root) return null;
    const B = (this.huesosMano ||= {})[who + (izq ? 'L' : 'R')] ||= (() => { const s = izq ? 'Left' : 'Right'; let h = null, m = null; root.traverse(o => { if (!o.isBone) return; const n = o.name.replace(/^mixamorig:?/, ''); if (!h && n === s + 'Hand') h = o; if (!m && n === s + 'HandMiddle1') m = o; }); return h ? { h, m } : null; })();
    if (!B) return null; const T = this.T, a = B.h.getWorldPosition(new T.Vector3()); if (B.m) a.lerp(B.m.getWorldPosition(new T.Vector3()), 0.6); return a;
  }
  // (la palma de la mano que pega: la del golpe que se ve en el cuerpo —glbChar.js, el golpe en marcha o golpeVivo—, que puede no ser la
  // del golpe que pidió el partido si ya bajaba otro brazo; si no, la del pedido o la del armado)
  palmaGolpe(who) {
    const ch = (this.o[who] || this.mateObjs?.[who])?.rig?.char, ge = ch?._ge;
    const gk = (ge && ge.n !== 'SaqueG' ? ge.n : null) || ch?.golpeVivo || this.golpeDe?.[who] || this.armaDe?.[who] || '';
    return this.palmaDe(who, /L$/.test(gk) || /^Gancho/.test(gk));
  }
  // (lo que se corre la pelota en el golpe, de su sitio a la palma, sin lo que la palma quede por delante en el camino de la pelota: al
  // juntarse la frenaría)
  imanDe(pw, cl, v, grp) {
    if (!pw) return null; const d = grp.worldToLocal(pw.clone()).sub(cl), vn = v ? Math.hypot(v.x, v.y, v.z) : 0;
    if (vn > 1) { const a = (d.x * v.x + d.y * v.y + d.z * v.z) / vn; if (a > 0) d.set(d.x - v.x / vn * a, d.y - v.y / vn * a, d.z - v.z / vn * a); }
    return d.length() < IMAN.max ? d : null;
  }
  // (LA PELOTA PEGADA AL TACO, SIN UN MILÍMETRO DE HUECO. El autor, 9 dic 2026, noche: «la pelota tiene que golpear directamente en el
  // taco. No puede haber ningún milímetro de distancia en el golpeo». Lo que hay que correr la pelota —desde p, en la cancha— hacia la
  // palma de la mano que pega hasta que toca la mano, tacos incluidos: glbChar.js, pegaAMano. null si no se puede o ya la toca)
  aTaco(who, C, grp, p) {
    const ch = (this.o[who] || this.mateObjs?.[who])?.rig?.char; if (!ch?.pegaAMano) return null;
    const ge = ch._ge, gk = ge?.n || ch.golpeVivo || this.golpeDe?.[who] || this.armaDe?.[who] || '';   // (el saque, SaqueG: la derecha)
    const w = grp.localToWorld(p.clone()), s = ch.pegaAMano(w, this.radioBola(C.ball.scale.x), /L$/.test(gk) || /^Gancho/.test(gk) ? 'L' : 'R');
    // (si ya la toca, no se mueve —y no se arrastra con el arrastre de antes, que la podía apartar de la mano—; si está dentro, la saca
    // fueraDeManos)
    return s === 0 ? new this.T.Vector3() : s > 0 && s < IMAN.max ? grp.worldToLocal(w).sub(p) : null;
  }
  // (ANTES DEL GOLPE, LA PELOTA ENTRA EN EL TACO: con lo que falta para tocarla —tc— de quien ya baja el brazo para pegar, las últimas
  // IMAN.antes s se dibuja corrida hacia la mano, cada vez más, hasta tocar el taco al tocarla; si al final no la toca, vuelve a su camino
  // en unas centésimas)
  bolaALaMano(C, grp, quien, tc, dt) {
    let off = null;
    if (quien && tc != null && tc < IMAN.antes) { const d = this.aTaco(quien, C, grp, C.ball.position);
      if (d) { const u = clamp01(1 - tc / IMAN.antes); off = d.multiplyScalar(u * u * (3 - 2 * u)); } }
    if (off) this.preBola = off.clone();
    else if (this.preBola) { off = this.preBola.multiplyScalar(Math.exp(-Math.max(0, dt || 0) / 0.035)); if (off.length() < 0.004) { this.preBola = null; off = null; } }
    if (off) { C.ball.position.add(off); C.shadow.position.set(C.ball.position.x, 0.012, C.ball.position.z); }
  }
  bolaDeLaMano(C, grp) {
    // (también en el saque: con la pelota ya suelta del bote —0,21 s desde que empieza a botarla, servePrep—, entra en el taco; y en la
    // imagen del saque, pegada a él. Medido, 9 dic 2026, noche: el saque se daba con la pelota a 10-25 cm de la mano)
    const g = this.game, suelta = g.phase === 'servePrep' && g.phaseT > 0.21;
    if (this.replay || !(g.phase === 'rally' || suelta) || !C.ball.visible) { this.preBola = null; return; }
    let ce = null, quien = null; for (const w in this.golpeEn || {}) { const c = this.golpeEn[w]; if (c && (!ce || c.t > ce.t)) { ce = c; quien = w; } }
    const edad = (this.tj || 0) - (ce?.tj ?? 0), dtj = (this.tj || 0) - (this._tjB ?? (this.tj || 0)); this._tjB = this.tj || 0;
    if (ce && edad <= (ce.dura ?? IMAN.dura) && g.phase === 'rally') {
      this.preBola = null;
      // (en la imagen del golpe, la pelota tocando el taco —desde donde está ahora, que ya ha salido—; y de ahí, a su camino)
      if (ce.iman === undefined) ce.iman = this.aTaco(quien, C, grp, C.ball.position) || this.imanDe(this.palmaGolpe(quien), grp.worldToLocal(ce.w.clone()), g.ball?.v, grp);
      if (!ce.iman) return;
      // (Y DE LA MANO, DERECHA AL FRONTIS —23 dic 2026; el autor: «es como si a veces golpeara contra el suelo»—. Lo que se había corrido la pelota se deshacía
      // en 9 centésimas: con la mano más alta que ella —las bajas—, al salir bajaba hacia el suelo y luego subía al frontis. Ahora se deshace seguido hasta
      // la primera pared: va recta de la mano a donde da de verdad. SIN=__imanCorto, como antes)
      if (ce.dura === undefined) { const v = g.ball?.v, p = g.ball?.p, W2 = COURT.W / 2, tz = v && v.z < -1 ? p.z / -v.z : Infinity, tx = v && Math.abs(v.x) > 1 && (v.x < 0 || !C.contra) ? (W2 - Math.sign(v.x) * p.x) / Math.abs(v.x) : Infinity, t = Math.min(tz, tx) * 0.95; ce.dura = globalThis.__imanCorto || !Number.isFinite(t) ? IMAN.dura : Math.max(IMAN.dura, Math.min(0.7, t)); }
      const u = clamp01(edad / ce.dura), k = ce.dura > IMAN.dura ? 1 - u : (1 - u) * (1 - u); C.ball.position.addScaledVector(ce.iman, k); C.shadow.position.set(C.ball.position.x, 0.012, C.ball.position.z);
      return;
    }
    // (antes del golpe: quien va a tocarla antes, si de verdad va a pegar —la máquina o tú con el botón pulsado— y ya baja el brazo)
    let qa = null, ta = Infinity;
    for (const w of g.ids || []) { const st = this.recSt?.[w], ch = (this.o[w] || this.mateObjs?.[w])?.rig?.char;
      if (st && st.tc != null && st.tc < ta && st.preOk && !st.estirada && (!ch?.golpes || ch._ge?.fase === 'baja')) { qa = w; ta = st.tc; } }
    this.bolaALaMano(C, grp, qa, qa ? ta : null, dtj);
  }
  // ------------------------------------------------------------ dibujo
  draw(dt) { this.dtDib = dt;
    const g = this.game, C = this.court, T = this.T, grp = C.group;
    const h = g.hints();
    // (las sillas del descanso, con su mesa, el agua y los vasos, en la contracancha: solo en los partidos; botillero.js)
    // (por parejas hay dos sillas más. Las sillas se ponían en el primer fotograma, cuando los compañeros aún no habían llegado de la red —el partido era todavía de dos—, y así se quedaban: en el
    // descanso, tu compañero seguía de pie en la cancha; 29 dic 2026. Si el partido pasa a ser de parejas, o deja de serlo, se ponen otra vez)
    if (this.sillasG && this.sillas && !this.desc && !!this.sillas.youMate !== !!g.pairs) { this.sillasG.parent?.remove(this.sillasG); this.sillasG.traverse?.(m => { m.geometry?.dispose?.(); m.material?.dispose?.(); }); this.sillasG = null; this.asientos = null; }
    if (g.mode === 'match' && !this.sillasG && grp) { try { this.sillas = sillasDe(C.contra ?? 2.6, !!g.pairs); this.sillasG = montaSillas(T, this.sillas); grp.add(this.sillasG); } catch (e) { console.warn('sillas', e); this.sillasG = true; } }
    // pelota
    // (y en el descanso, mientras están sentados: se quedaba flotando en el aire donde acabó el tanto, a la altura de las cabezas)
    // (ENTRE TANTOS, SIN CORTES DE PLANO —la realización dinámica apagada en las opciones—: la pelota se recoge menguando donde ha
    // quedado y aparece creciendo en la mano de quien la tiene, al empezar la espera del saque. Antes saltaba de golpe, a la vista, de 7
    // a 17 m: de donde cayó a la mano. Con la realización, el salto va escondido en el corte de plano y no hace falta. 19 dic 2026)
    const recoge = g.phase === 'point' && !this.camDyn && !this.replay && !this.tour ? Math.max(0, Math.min(1, (g.phaseT - 1.1) / 0.3)) : 0;
    if (recoge > 0) this.bolaRecoge = true;
    if (g.phase === 'intro' || g.phase === 'end' || (this.desc?.dentro && !this.desc?.fuera) || recoge >= 1) C.hideBall();
    // (la del saque, mientras va en la mano —esperando, yendo al saque y hasta que la suelta al botarla—, quieta)
    else C.showBall(g.ball.p, h && h.hittable ? 0.6 + 0.4 * Math.sin(this.t * 14) : 0, !this.replay && (g.phase === 'serveWait' || (g.phase === 'servePrep' && g.phaseT < 0.13)));
    // aros de ayuda
    const assist = g.lvl.assist > 0 || g.mode === 'rally';
    // (en primera persona, tampoco el aro del bote: muy cerca de ti se ve enorme y tapa la cancha)
    C.landRing.visible = !!(h && h.yourTurn && h.land);   // (también en primera persona: dónde va a botar, que de cerca cuesta calcularlo)
    if (C.landRing.visible) { C.landRing.position.set(h.land.x, 0.02, h.land.z); C.landRing.scale.setScalar(1 + 0.12 * Math.sin(this.t * 8)); }
    // (en primera persona, no: queda bajo tus pies y tapa media imagen)
    C.spotRing.visible = !!(assist && h && h.yourTurn && h.spot) && !this.fp?.on;
    if (C.spotRing.visible) {
      C.spotRing.position.set(h.spot.x, 0.025, h.spot.z);
      const you = g.players.you, inside = Math.hypot(you.x - h.spot.x, you.z - h.spot.z) < 0.8;
      C.spotRing.material.color.set(inside ? verdeDe('#ffc2ec') : verdeDe('#ff2bd6')); C.spotRing.material.opacity = inside ? 1 : 0.7;
    }
    // el golpe apuntado (mientras se carga): su camino, para la marca del frontis y el camino a trazos
    const ch = this.input.charge, { x: ax, y: ay } = this.aimNow();
    const apunta = g.phase === 'rally' || g.phase === 'servePrep' || (g.phase === 'serveWait' && g.serverP() === 'you' && !g.runUp);   // (también el saque, antes de salir)
    const pv = ch && (C.aimPath || C.aimMark) && apunta ? g.previewShot?.({ x: ax, y: ay }, ch.kind === 'cut' ? 'cortada' : ch.kind === 'drop' ? 'dejada' : false, 0.15 + this.chargeLevel() * 0.85) : null;
    // marca de puntería en el frontis mientras se carga la cortada o la dejada: sube con la fuerza (poca carga, rozando
    // la chapa; a tope, a media altura) y se mueve a lo ancho con el joystick, justo donde va a dar
    if (C.aimMark) {
      // (y en el golpe normal también, donde va a dar en el frontis: así se ve la altura que le das con el joystick —el autor, 16 dic 2026: «la
      // diana… tiene que ser mucho más flexible y dejarnos tener muchísimo más control y dirección»—)
      const on = !!ch && apunta && (ch.kind === 'cut' || ch.kind === 'drop' || !!pv?.front);
      C.aimMark.visible = on;
      if (on) { const pow = 0.15 + this.chargeLevel() * 0.85, you = g.players.you;
        // (en la cortada a dos paredes, el frontis llega después de la pared: la marca va donde da de verdad)
        const x = pv?.front ? pv.front.x : ch.kind === 'cut' ? aimSide(ax) * 2.8 : you.x * 0.4 + aimSide(ax) * 2.2, y = pv?.front ? pv.front.y : ch.kind === 'cut' ? cutHeight(pow, ay) : dropHeight(pow, ay);
        // (deslizándose, como la del bote)
        const M = C.aimMark, k = this.marcaOn ? 1 - Math.exp(-Math.min(0.05, this.dtDib || 0.016) / 0.04) : 1, mx = Math.max(-COURT.W / 2 + 0.06, Math.min(COURT.W / 2 + 0.4, x));   // (hasta la esquina misma: la diana en la pared, game.js dianaPared)
        M.position.set(M.position.x + (mx - M.position.x) * k, M.position.y + (y - M.position.y) * k, 0.06); M.scale.setScalar(1 + 0.08 * Math.sin(this.t * 12)); }
      this.marcaOn = on;
    }
    // camino previsto del golpe apuntado: a trazos hasta el primer bote, con el bote y (a dos paredes) la pared marcados
    if (C.aimPath) {
      C.aimPath.visible = !!pv; C.aimLand.visible = !!pv?.land; C.aimWall.visible = !!pv?.wall;
      const dianaYa = !!pv?.land;
      if (pv) {
        const pos = C.aimPath.geometry.attributes.position, n = Math.min(pv.pts.length, pos.count);
        for (let i = 0; i < n; i++) pos.setXYZ(i, pv.pts[i].x, Math.max(0.03, pv.pts[i].y), pv.pts[i].z);
        pos.needsUpdate = true; C.aimPath.geometry.setDrawRange(0, n); C.aimPath.computeLineDistances();
        // (la diana del bote va detrás de donde apuntas con un retraso de 4 centésimas: se desliza, no salta; al aparecer, ya en su sitio)
        if (pv.land) { const A = C.aimLand, k = this.dianaOn ? 1 - Math.exp(-Math.min(0.05, this.dtDib || 0.016) / 0.04) : 1; A.position.set(A.position.x + (pv.land.x - A.position.x) * k, 0.03, A.position.z + (pv.land.z - A.position.z) * k); A.scale.setScalar(1 + 0.1 * Math.sin(this.t * 10)); }
        // (y la de la pared izquierda, cuando el joystick la lleva allí —dianaPared—: del mismo tamaño que la del frontis y deslizándose
        // como ella; al aparecer, ya en su sitio)
        if (pv.wall) { const Wm = C.aimWall, k = this.paredOn ? 1 - Math.exp(-Math.min(0.05, this.dtDib || 0.016) / 0.04) : 1; Wm.position.set(-COURT.W / 2 + 0.05, Wm.position.y + (pv.wall.y - Wm.position.y) * k, Wm.position.z + (pv.wall.z - Wm.position.z) * k); // (la pared se ve de canto desde la cámara: el aro se estira a lo largo de la pared lo que la perspectiva lo encoge, hasta 3 veces, y se
          // ve redondo, como el del frontis)
          const cl = (this._clW ||= new this.T.Vector3()).copy(this.cam.position); C.group.worldToLocal(cl);
          const dx = cl.x - Wm.position.x, dd = Math.hypot(dx, cl.y - Wm.position.y, cl.z - Wm.position.z) || 1, cs = Math.max(0.33, Math.abs(dx) / dd), s = 1.25 + 0.1 * Math.sin(this.t * 12);
          Wm.scale.set(s / cs, s, 1); }
        this.paredOn = !!pv.wall;
        C.aimLand.material.color.set(pv.shot === 'dosparedes' ? verdeDe('#c9b2ff') : verdeDe('#ff7ac8')); C.aimPath.material.color.copy(C.aimLand.material.color);
      }
      this.dianaOn = dianaYa;
    }
    C.serveZone.visible = g.phase === 'serveWait' || g.phase === 'servePrep' || (g.phase === 'rally' && g.rally?.serve && !g.rally.front);
    this.hud.ready(h && h.hittable || (g.phase === 'servePrep' && g.serverP() === 'you' && g.hittable('you')));
    this.hud.esprint(!!g.players.you?.esprint, g.puedeEsprint?.() ?? true);
    { const pc = this.puedesCambiar(); if (pc !== this.pcAntes) { this.pcAntes = pc; this.pintaBolas(); } }   // (el cestaño: abierto mientras sacas tú)
    // el aro del momento justo en el botón de golpe (se cierra sobre el botón cuando hay que soltar) y el nombre del golpe
    // que saldría ahora: de volea, antes del bote; gancho, si viene alta
    const toV = h?.toVolley, airNow = h?.volea && toV != null && toV > -0.05;
    this.hud.timing(h?.yourTurn ? (airNow ? toV : h.toIdeal) : null);
    // (de aire, GANCHO si apuntas a la derecha y VOLEA si no: lo que va a salir, pideGancho. Antes, gancho toda la alta)
    const aimL = this.input.charge ? this.input.lastAim : this.aimNow(true), ganchoL = !!h?.volea && quiereGancho(aimL, g.ball.p.y, g.ball.p.x, !g.autoplay);
    const T1 = this.txt; this.hud.hitLabel(ganchoL ? (T1.hitGancho || TEXT.es.hitGancho) : h?.volea ? (T1.hitVolley || TEXT.es.hitVolley) : T1.hit);
    // consejos: solo en el peloteo de entrenar, el primer medio minuto de los dos primeros; en los partidos, ninguno (el
    // autor no quiere que en cada golpe se explique cómo se juega: ensuciaba la vista)
    const tt = this.txt;
    let tip = '';
    const PT = tt.pairs || TEXT.es.pairs, sp = g.serverP(), aprende = this.conConsejos && g.mode === 'rally' && this.t < 30;
    if (!aprende) tip = '';
    else if (g.phase === 'serveWait' && sp === 'you') tip = g.runUp ? tt.tipServeRun : tt.tipServe;
    else if (g.phase === 'servePrep' && sp === 'you') tip = g.saque ? tt.tipServeRun : g.hittable('you') ? tt.tipServe2 : '';   // (el saque sale solo; si se escapa la pelota, lo das tú)
    else if (g.phase === 'serveWait' && sp === 'youMate') tip = PT.mateServe;
    else if (g.phase === 'serveWait' && g.server === 'rival') tip = g.pairs && this.role === 'delantero' ? PT.rivalServe : g.cuatro ? tt.tipRivalServe45 || tt.tipRivalServe : tt.tipRivalServe;
    else if (h && h.mate && !h.hittable && h.tired > 0.3) tip = PT.rest;
    else if (h && h.mate && !h.hittable && h.mateTired > 0.4) tip = PT.mateTired(tt.hit);
    else if (h && h.mate && !h.hittable) tip = PT.mateBall;
    else if (this.input.charge && g.phase === 'rally' && g.rally?.turn === 'you') tip = tt.tipAim;
    else if (h && h.hittable) tip = tt.tipHit;
    else if (h && h.yourTurn) tip = assist ? tt.tipMove : '';
    else if (h && h.tired > 0.5) tip = tt.tiredYou;
    // (EL PRIMER SAQUE, DICHO —auditoría del 27 dic 2026, con ojos de quien abre el juego por primera vez: el partido esperaba su saque sin decirle cómo se saca,
    // con el consejo del súper golpe delante—: solo el saque, en los dos primeros tantos de sus dos primeros partidos. Del resto no se explica nada en el partido,
    // como quiere el autor: para eso está el entreno)
    // (jugando dos en la misma pantalla, con el nombre del que saca: «te toca» no dice a quién. Y siempre, que el invitado puede ser nuevo)
    if (!tip && this.dosAqui && g.phase === 'serveWait' && !g.runUp && g.score.you + g.score.rival < 2) tip = tt.tipServeDos(this.names[sp] || '');
    else if (!tip && !this.dosAqui && this.conConsejos && g.mode === 'match' && g.phase === 'serveWait' && g.score.you + g.score.rival < 2) tip = sp === 'you' ? (g.runUp ? tt.tipServeRun : tt.tipServe) : g.server === 'rival' && !g.pairs ? tt.tipRivalServe : '';
    this.hud.tip(tip || this.ayudaSuper());
    // (las teclas, en el ordenador, mientras se saca en los tres primeros tantos de cada partido)
    { const sc = g.score || { you: 0, rival: 0 }; this.hud.teclas(!this.hud.touch && (g.phase === 'serveWait' || g.phase === 'servePrep') && sc.you + sc.rival < 3 && !this.replay); }
    // los descansos, en el menú del botón de la pelota (con los que te quedan en su badge); el botón brilla si estás cansado
    // (EL RELOJ DEL DESCANSO, SOLO ENTRE TANTO Y TANTO y si te queda alguno o lo tienes pedido: con la pelota en juego no pinta nada ahí. El autor,
    // 23 dic 2026: «tampoco veo mucho sentido que estén ahí… menú y descanso que aparezcan, no sé, piénsalo». La tecla R sigue valiendo)
    { const nD = g.descansos?.you ?? 0, ped = !!g.pedido?.you, entre = g.phase === 'point' || g.phase === 'serveWait' || g.phase === 'servePrep' || g.phase === 'descanso';
      this.hud.descansos(g.mode === 'match' && entre && (nD > 0 || ped), nD, ped, g.phase === 'descanso' && g.descanso?.side === 'you'); }
    this.hud.cansado(g.mode === 'match' && (g.descansos?.you > 0) && g.players.you.en < 0.35 && !g.pedido?.you);
    // la fuerza y la energía de cada uno, en el marcador bajo su nombre
    this.hud.energy(g.phase === 'intro' || g.phase === 'end' ? null : ['you', 'youMate', 'rival', 'rivalMate'].filter(id => g.players[id]).map(id => ({ id, side: g.side(id), color: this.cols[g.side(id)], me: id === 'you', en: g.players[id].en,
      name: id === 'you' ? this.names.you : id === 'rival' ? this.names.rival : this.mateObjs?.[id]?.name || '' })), (r) => this.caraMarcador(r));
    { const pe = g.phase === 'rally' && !g.reto && g.mode !== 'rally'; if (this._pelo !== pe) { this._pelo = pe; this.hud.root.classList.toggle('peloteo', pe); } }   // (en el peloteo, el marcador sin su pestaña de «a cuántos tantos»)
    // (el descanso: el fundido de entrada y el de salida; en negro, cada uno aparece en su sitio: D.salto)
    if (this.desc) { const D = this.desc, F = DESC.fundido;
      // (si el partido ya no está en el descanso y nadie lo ha dicho, se cierra igual: abierto, se quedaba sin botones y con la banda puesta)
      if (D.fin == null && g.phase !== 'descanso') D.fin = this.t;
      // (y la charla se cierra con su descanso: si acababa por otro lado —«Seguir» en el mando, el partido que vuelve solo—, la ventana del botillero se quedaba abierta sobre el juego)
      if (D.charla && (D.fin != null || g.phase !== 'descanso')) { D.charla = false; this.o.onEvent?.({ type: 'botilleroFin' }); }
      if (!D.dentro && this.t - D.t0 >= F.baja) { D.dentro = true; D.tDentro = this.t; D.salto = true; (this.bandaD ||= bandaDescanso()).entra(D.banda || {}); }
      if (D.fin != null && !D.fuera && this.t - D.fin >= F.baja) { D.fuera = true; D.tFuera = this.t; D.salto = true; this.bandaD?.quita(); this.bandaD = null; }
      if (this.bandaD) { this.bandaD.tapa(this.paused || this.hud.menuEl?.classList.contains('on') || !!this.hud.panelEl); this.bandaD.resta(D.charla || g.phase !== 'descanso' ? null : 1 - g.phaseT / DESCANSO.t); }   // (la raya de arriba, lo que queda; si te habla tu botillero, el descanso espera a que lo leas y no se cuenta)
      const x = this.t - (D.fin != null ? D.fin : D.t0);
      this.velo(x < F.baja ? x / F.baja : x < F.baja + F.negro ? 1 : Math.max(0, 1 - (x - F.baja - F.negro) / F.sube)); }
    // pelotaris
    this.esquiva(dt);
    for (const who of g.ids) {
      const P = g.players[who], side = this.o[who] || this.mateObjs?.[who]; if (!side?.obj) continue;
      // (la herramienta de la modalidad, en su mano derecha, en cuanto su figura está cargada; herramientas.js)
      { const k = this.herrK || 'mano', u = side.obj.userData; if ((u.herrK || 'mano') !== k && (ponHerramienta(this.T, side.obj, k) || k === 'mano')) u.herrK = k; }
      // vigía de saltos: al colocarse para el saque la lógica los pone en su sitio de golpe; la figura llega andando
      const S = (this.slide ||= {})[who] ||= { x: P.x, z: P.z, ox: 0, oz: 0, v: 0, vel: 0, px: P.x, pz: P.z }; S.parte = false;   // (parte: va hacia un sitio aún lejos —más de 40 cm—; la charla y la ceremonia lo ponen)
      let px = P.x, pz = P.z; if (!Number.isFinite(px) || !Number.isFinite(pz)) { px = S.x; pz = S.z; }
      // (en el descanso, tras el fundido, su sitio es su silla, ya sentado: la silla mira a la cancha y la figura se queda un
      // poco detrás del centro del asiento, botillero.js, sillasDe. En el fundido de la vuelta, otra vez en su sitio de juego)
      const D = this.desc, ch = D && D.dentro && !D.fuera && this.sillas?.[who];
      if (ch) { px = ch.x - 0.01; pz = ch.z; }   // (la cadera, en el centro del asiento, un centímetro hacia delante: más atrás, las nalgas tocaban el respaldo y las pantorrillas, el borde del asiento)
      if (D?.salto) { S.px = px; S.pz = pz; S.ox = S.oz = 0; S.vel = 0; S.x = px; S.z = pz; }   // (en negro: aparece en su sitio, sin ir andando)
      // (solo es un salto cuando la lógica cambia de golpe su sitio, no cuando la figura aún va de camino: antes se miraba
      // la distancia de la figura a su sitio, que mientras vuelve siempre es grande, y en cada fotograma se rehacía el
      // camino en línea recta y se perdía el desvío de esquiva. Al cambiar el saque, los dos van por la raya del 7 de
      // frente y se atravesaban)
      if (S.px == null) { S.px = px; S.pz = pz; }
      // (Y SOLO SI ESE CAMBIO NO ES SU PROPIA VELOCIDAD —23 dic 2026—: tirándose a por la pelota desde una carrera en contra, la estirada
      // pasa de 10 m/s; en una imagen larga, de 35 ms, avanzaba más de 35 cm, se tomaba por un salto y la figura se quedaba atrás y volvía
      // «andando» hasta 80 cm: la cadera, a 430 m/s². Un salto es lo que su velocidad no explica. La prueba: tools/prueba-ritmo.mjs, R9)
      { const sx = px - S.px, sz = pz - S.pz;
        if (Math.hypot(sx, sz) > Math.max(0.35, 10 * dt) && Math.hypot(sx - (P.vx || 0) * dt, sz - (P.vz || 0) * dt) > 0.35) { S.ox = S.x - px; S.oz = S.z - pz; } }
      S.px = px; S.pz = pz;
      S.v = 0;
      // (vuelve corriendo, como un pelotari de verdad: arranca, corre a su paso y frena al llegar; con esa velocidad se elige
      // el paso de la figura, que corre con las piernas. Antes se acercaba cada vez más despacio y, al final, parecía que
      // se arrastraba hasta su sitio)
      if (S.ox || S.oz) {
        const d = Math.hypot(S.ox, S.oz), quiere = Math.min(S.anda ? CERE_V : VUELTA.v, Math.sqrt(2 * VUELTA.freno * d));   // (S.anda: de vuelta de la salida, andando)
        S.vel = quiere > S.vel ? Math.min(quiere, S.vel + VUELTA.acel * dt) : quiere;
        const step = Math.min(d, S.vel * dt), k = d > 0 ? (d - step) / d : 0;
        S.ox *= k; S.oz *= k; if (dt > 0) S.v = step / dt;
        if (Math.hypot(S.ox, S.oz) < 0.03) { S.ox = S.oz = 0; S.vel = 0; S.anda = false; }
        px += S.ox; pz += S.oz;
      } else S.vel = 0;
      // (LA CHARLA CON SU BOTILLERO ENTRE TANTOS, game/fronton.js charlaBotillero: la figura se desvía andando hasta la raya, donde
      // la espera él, y allí se queda mientras le habla; al acabar —suelta—, vuelve a su sitio como siempre, con la vuelta de
      // arriba, y el saque la espera. En la repetición, quieta. El juego sigue con su sitio: solo cambia lo que se ve)
      const CH = this.charla?.who === who ? this.charla : null;
      if (CH && !this.replay) {
        if (CH.fx == null) { CH.fx = S.x; CH.fz = S.z; }
        if (!CH.suelta) {
          const dx = CH.x - CH.fx, dz = CH.z - CH.fz, d = Math.hypot(dx, dz), st = andaHacia(CH, d, CHARLA_V, dt, P.yaw, dx, dz); S.parte = d > 0.4;
          if (d > 1e-4) { CH.fx += dx / d * st; CH.fz += dz / d * st; }
          CH.v = dt > 0 ? st / dt : 0; CH.llego = d < LLEGA; S.ox = S.oz = 0; S.vel = 0; S.v = Math.max(S.v, CH.v);
        } else { S.ox = CH.fx - P.x; S.oz = CH.fz - P.z; S.vel = 0; this.charla = null; this.charlaT = this.t; }
        px = CH.fx; pz = CH.fz;
      }
      // (LA SALIDA DEL PARTIDO, antes de la chapa: ceremonia. Como en la charla, la figura va andando hasta su sitio junto al juez,
      // en el centro de la cancha, y allí se queda de pie; al acabar —suelta—, vuelve andando a su sitio para el saque)
      const CE = !CH && !this.replay && (this.cere?.fase !== 'espera' || this.cere?.manos) ? this.cere?.pts?.[who] : null;
      if (CE) {
        if (CE.fx == null) { CE.fx = S.x; CE.fz = S.z; }
        if (!this.cere.suelta) {
          const dx = CE.x - CE.fx, dz = CE.z - CE.fz, d = Math.hypot(dx, dz), st = andaHacia(CE, d, this.cere.v || CERE_V, dt, P.yaw, dx, dz); S.parte = d > 0.4;
          if (d > 1e-4) { CE.fx += dx / d * st; CE.fz += dz / d * st; }
          CE.v = dt > 0 ? st / dt : 0; CE.llego = d < LLEGA; S.ox = S.oz = 0; S.vel = 0; S.v = this.cere.manos ? CE.v : Math.max(S.v, CE.v);
          px = CE.fx; pz = CE.fz;
        } else { S.ox = CE.fx - P.x; S.oz = CE.fz - P.z; S.vel = 0; S.anda = true; delete this.cere.pts[who]; px = CE.fx; pz = CE.fz; }
      }
      g.charla = !!this.charla || (this.charlaT != null && this.t - this.charlaT < 8);
      // (y mientras le habla, de pie y suelto —la postura de reposo, 'Idle'—, no agachado en guardia mirando a la nada: el autor,
      // 8 dic, de los pelotaris entre tantos, «se quedan como en posición como de defensa así estáticos»; al acabar, la de antes)
      // (y el que ha perdido el tanto, mientras bota la pelota y la pasa con su balanceo, también de pie y suelto: no agachado para restar)
      { const R0 = g.phase === 'serveWait' && !g.runUp ? this.ritoInfo() : null, ritoDePie = !!R0 && who === R0.quien && R0.listo && R0.r.fase !== 'recibido';
        // (Y EN TODA LA SALIDA, DESDE LA ESPERA AL FONDO —17 dic 2026; el autor, con un vídeo: «Los pelotaris empiezan agachados. Que empiecen
        // andando normal»—: antes, de pie solo al llegar a su sitio; mientras esperaban al fondo y al echar a andar en la fila iban en guardia y,
        // el primer medio segundo, el paso salía agachado, fundiéndose desde ella. Al soltarlos para ir a sacar, otra vez la guardia)
        const enCere = (!!this.cere && !this.cere.suelta && !!this.cere.pts?.[who]) || (!!this.filaPend && !this.cere);   // (filaPend: esperando al fondo la salida en fila, preparaEntrada)
        // (LA GUARDIA, SOLO JUGANDO EL TANTO —22 dic 2026; el autor: «justo antes de sacar no tienen esa posición semiflexionada. Están de pie, normales.
        // Inician la carrera más erguidos», y «antes de darse la mano y cosas así, no me gusta»—: agachados con las manos delante, en el peloteo; y el
        // que resta, desde que el otro echa a correr para sacar. En todo lo demás —entre tantos, botando la pelota, esperando la mano, al acabar—,
        // de pie. La vigila tools/prueba-fijos.mjs, F9)
        const jugando = g.phase === 'rally' || ((g.phase === 'servePrep' || !!g.runUp) && g.serverP?.() !== who);
        const R = side.rig, quiere = !jugando || !!(CH && CH.llego && !CH.suelta) || !!(CE && CE.llego && !this.cere?.suelta) || enCere || ritoDePie || !!ch;   // (y sentado en el descanso: debajo de la postura sentada iba la guardia, 'Ready', y el tronco y los dedos se movían como esperando la pelota; el autor, 16 dic 2026: «el contrincante, cuando se sienta… hace movimientos raros»)
        if (R?.setStance && R.char) { const SA = this.stanceAntes ||= {};
          if (quiere && !(who in SA)) { SA[who] = R.char.idleName ?? null; R.setStance('Idle'); }
          else if (!quiere && who in SA) { R.setStance(SA[who]); delete SA[who]; } } }
      if (D) { D.w[who] = ch ? 1 : 0; if (ch) D.sit[who] ??= D.tDentro; }
      // (sentado en su silla: sin los gestos de pie de entre tantos —glbChar.js, sienta—, con su botella en la derecha y, una vez por
      // descanso, un trago —glbChar.js, bebe y beberPost—: tú al segundo y pico, el rival un poco después. El autor, 9 dic: «cuando
      // bebe agua hace movimientos muy raros, cuando se sienta hace movimientos muy raros»; y luego, «Ajusta… como bebe agua»)
      side.rig?.sienta?.(!!ch);
      { const C2 = side.rig?.char; if (C2) C2.conBotella = !!(BEBE_DESCANSO && ch && C2.bebe);
        if (BEBE_DESCANSO && D && ch && C2?.bebe && !(D.bebe ||= {})[who] && this.t - D.tDentro > (who === 'you' ? 1.3 : 2.8)) { D.bebe[who] = true; C2.bebe(); } }
      // (aún volviendo: el saque espera, game.js; y hasta que se acaba el fundido de la vuelta del descanso)
      // (y EL QUE TE PASA LA PELOTA, mientras siga andando —16 dic 2026; el autor, con su vídeo: «pasa la pelota por detrás del cuerpo de una
      // manera muy extraña»—: a medio metro de su sitio ya contaba como llegado y botaba y pasaba andando, de espaldas a ti, con la pelota
      // saliendo por detrás de la cadera. Ahora, hasta que se para —y entonces se vuelve hacia ti—, no empieza)
      (g.lejos ||= {})[who] = Math.hypot(S.ox, S.oz) > 0.5 || (g.phase === 'serveWait' && who === g.quienBota?.() && (S.v || 0) > 0.45) || !!CH || !!(D && D.fin != null && !(D.fuera && this.t - D.tFuera > DESC.fundido.negro));
      S.x = px; S.z = pz;
      // (la pelota, al alcance de la mano: el que va a golpear se estira hacia ella en sus últimas décimas, lo justo para que
      // su mano llegue, y vuelve a su sitio después del golpe. Solo en la imagen: el juego sigue con su sitio. Medido en
      // partidos: golpeaban con la pelota a 0,6 o 1,2 m del hombro y el brazo mide medio metro, así que la mano se quedaba
      // a 20 o 70 cm de la pelota y parecía que la pelota la atravesaba o salía sola; noviembre de 2026)
      { const Lg = (this.estira ||= {})[who] ||= { x: 0, z: 0, vx: 0, vz: 0 }, R = g.rally, ce = this.golpeEn?.[who]; let tx = 0, tz = 0; const x0 = Lg.x, z0 = Lg.z;
        const hacia = (bx, bz, w) => { const dx = bx - P.x, dz = bz - P.z, d = Math.hypot(dx, dz); if (d <= ESTIRA.cerca || w <= 0) return; const k = Math.min(ESTIRA.tope, d - ESTIRA.cerca) / d * w; tx = dx * k; tz = dz * k; };
        // (el golpe que está armando o bajando el pelotari nuevo, y su mano en el impacto: MANO_A)
        const chG = side.rig?.char, geG = chG?._ge, gnG = geG && (geG.fase === 'arma' || geG.fase === 'baja') && geG.n !== 'SaqueG' ? geG.n : null, GgG = gnG ? chG.golpes?.[gnG] : null;
        if (!this.replay && g.phase === 'rally' && R && P && Number.isFinite(P.x)) {
          const tras = ce?.l ? this.t - ce.t : 9;
          if (tras < ESTIRA.vuelve) { const f = tras < ESTIRA.queda ? 1 : 1 - suave((tras - ESTIRA.queda) / (ESTIRA.vuelve - ESTIRA.queda));
            if (Lg.gx != null) { tx = Lg.gx * f; tz = Lg.gz * f; } else hacia(ce.l.x, ce.l.z, f); }
          else if (GgG?.mano && !P.est && g.side(who) === R.turn && g.contactoEn) {
            Lg.gx = null; const tcA = g.contactoEn(who, 0.9), cA = tcA != null ? g.contactoP : null;
            // (DE CARA AL FRONTIS, COMO PEGARÁ —23 dic 2026; el autor: «Estas posturas están mal»—: se contaba con hacia dónde mira AHORA, y el que llega de lado o de
            // espaldas y se va girando mientras arma veía su mano «un metro más allá»: el cuerpo salía disparado hacia el frontis, luego corregía tarde, y
            // uno de cada ocho golpes se daba con la pelota detrás de la cadera. Medido imagen a imagen: pedía 95 cm y al final eran 33. SIN=__arrimoGirado)
            if (cA && Number.isFinite(cA.x)) { const yw = globalThis.__arrimoGirado ? P.yaw ?? Math.PI : Math.PI, mT = tocaDe(GgG, cA.y), mx = mT[0], mz = mT[2], hx = mx * Math.cos(yw) + mz * Math.sin(yw), hz = -mx * Math.sin(yw) + mz * Math.cos(yw);
              // (desde donde estará entonces: el juego lo sigue moviendo hasta tocarla)
              // (y si lo lleva el juego, frenando al llegar como frena él —game.js, dondeEstara—, no en línea recta. SIN=__futuroRecto)
              const F = !globalThis.__futuroRecto && g.dondeEstara ? g.dondeEstara(who, tcA) : null;
              let ox = cA.x - hx - (F ? F.x : P.x + (P.vx || 0) * tcA), oz = cA.z - hz - (F ? F.z : P.z + (P.vz || 0) * tcA); const l = Math.hypot(ox, oz); if (l > MANO_A.max) { ox *= MANO_A.max / l; oz *= MANO_A.max / l; }
              const w = suave((MANO_A.desde - tcA) / (MANO_A.desde - MANO_A.llega)); tx = ox * w; tz = oz * w; Lg.gx = tx; Lg.gz = tz; }
          }
          else if (g.side(who) === R.turn) { Lg.gx = null;
            const b = g.ball.p, v = g.ball.v || { x: 0, z: 0 }, dB = (i) => Math.hypot(b.x - g.players[i].x, b.z - g.players[i].z);
            const elMio = g.ids.filter(i => g.side(i) === R.turn).every(i => i === who || dB(i) >= dB(who));
            const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz), viene = v.x * -dx + v.z * -dz > 0 || d < 1.2;
            if (elMio && viene) hacia(b.x, b.z, Math.max(0, Math.min(1, (ESTIRA.empieza - Math.hypot(d, b.y - 1)) / (ESTIRA.empieza - ESTIRA.llega))));
          }
        }
        // (y como mucho a 3,5 m/s, un paso rápido: al cambiar de cuenta —de ir a la pelota a cuadrar la mano con ella— la figura saltaba
        // hasta 27 cm en un fotograma, a 8 m/s, y los pies se iban por el suelo sin dar el paso. El autor, 14 dic 2026, noche: «No quiero
        // que nadie resbale»)
        // (Y COMO UN CUERPO, NO COMO UNA PIEZA QUE SE EMPUJA —22 dic 2026; el autor: «todavía hay movimientos del pelotari que no son fluidos y orgánicos,
        // son robóticos»—: iba siempre a esa velocidad tope, y al cambiar de cuenta pasaba de 3,5 m/s a un lado a 3,5 al otro en una sola imagen: la cadera
        // y la cabeza, a 400 m/s², dos o tres veces en cada golpe. Ahora lo lleva un muelle con su propia inercia: arranca, va y se posa, igual a
        // cualquier velocidad de pantalla. La prueba: tools/prueba-ritmo.mjs, R9)
        { const kT = 1 - Math.exp(-dt / 0.03), w = 14, ex = Math.exp(-w * dt); for (const [c, meta] of [['x', tx], ['z', tz]]) { const M = Lg['m' + c] = (Lg['m' + c] ?? 0) + (meta - (Lg['m' + c] ?? 0)) * kT, v = Lg['i' + c] || 0, A = Lg[c] - M, B = v + w * A; Lg[c] = M + (A + B * dt) * ex; Lg['i' + c] = (B - w * (A + B * dt)) * ex; } }
        // (lo que se mueve la figura por colocarse, para que las piernas lo anden: st.speed, back y lado)
        if (dt > 0) { const kv = 1 - Math.exp(-dt / 0.08); Lg.vx += ((Lg.x - x0) / dt - Lg.vx) * kv; Lg.vz += ((Lg.z - z0) / dt - Lg.vz) * kv; }
        px += Lg.x; pz += Lg.z; }
      this.v3.set(px, 0, pz); grp.localToWorld(this.v3);
      side.obj.position.copy(this.v3);
      // mira al frontis salvo cuando corre hacia atrás o hacia un lado
      let yaw = Math.PI;
      // (más despacio, de lado con pasos laterales, sin dejar de mirar al frontis. Con margen: se gira al pasar de 3 m/s y no
      // vuelve hasta bajar de 2,2; antes, corriendo justo a esa velocidad, el cuerpo se giraba y se desgiraba sin parar)
      const deLado = Math.abs(P.vx) > Math.abs(P.vz) * 0.6;
      // (PASOS DE LADO SOLO HASTA DONDE LLEGAN —20 dic 2026; el autor: «hay que revisar los pasos laterales. Hay algún movimiento raro que no me
      // termina de encajar»—. Los pasos laterales llegan a unos 2 m/s; el cuerpo no se giraba a correr hasta 3 m/s; entre medias iba de cara al
      // frontis y de lado con las piernas andando hacia delante, como un cangrejo: medido a 2,45 m/s, el pie de apoyo resbalaba casi lo mismo
      // que avanzaba el cuerpo (tools/_tmp-ver/_laterales.mjs). Ahora se gira a correr de cara al pasar de 1,9 m/s —glbChar.js entra en los
      // pasos laterales hasta 1,95— y vuelve a ponerse de cara al frontis al bajar de 1,4; con margen entre una cosa y otra para no girarse
      // y desgirarse)
      const LV = globalThis.__lateralViejo ? { gira: 3.0, vuelve: 2.2 } : LAT_V;   // (__lateralViejo: como antes del 20 dic, para las pruebas)
      if (P.speed > LV.gira && deLado) P.corre = true; else if (P.speed < LV.vuelve || Math.abs(P.vx) < Math.abs(P.vz) * 0.4) P.corre = false;
      // (y hacia el fondo deprisa —a por una pelota que va atrás—, se da la vuelta y corre de cara, como un pelotari; al frenar, otra
      // vez al frontis. Antes corría de espaldas a más de 5 m/s con el clip de correr al revés, más de 3 s de cada 30 en el partido:
      // el autor, 9 dic 2026, «Ajusta como corre»)
      if (P.speed > 3.0 && P.vz > Math.abs(P.vx) * 0.6) P.atras = true; else if (P.speed < 2.2 || P.vz < Math.abs(P.vx) * 0.3) P.atras = false;
      // (y pegando —del latigazo a dos décimas después del contacto—, de cara al frontis aunque ya arranque a correr de lado: antes
      // se giraba hacia donde iba a correr con el golpe aún a medias, hasta 130°, y el final del golpe salía de lado. El autor, 7 dic
      // 2026: «tú cuando golpeas a la pelota, mirando de frente al frontis». glbChar.js, golpeEntero)
      const ug = side.rig?.char?.root?.userData?.ge, pegando = !!ug && ug.k > 0.15 && (ug.fase === 'baja' || ug.fase === 'pasa' || (ug.fase === 'sigue' && ug.t < ug.imp + 0.2));
      // (Y SI LE LLEGA LA PELOTA EN MEDIO SEGUNDO, YA DE CARA AL FRONTIS —10 dic 2026, medido con tools/pelota-golpe-mano.mjs: el rival,
      // corriendo hacia el fondo de espaldas al frontis, daba la volea con la pelota a su espalda y la mano a casi 2 m de ella—: se da la
      // vuelta antes del golpe, a su ritmo de giro, como el pelotari que frena y se planta para pegar)
      const R0 = g.rally, sd0 = g.side(who), mio = g.phase === 'rally' && R0?.turn === sd0 && R0.front && (!g.pairs || g.takerOf(sd0) === who);
      let llegaYa = false; if (mio && g.contactoEn) { const cpS = g.contactoP, tcY = g.contactoEn(who, 0.6); g.contactoP = cpS; llegaYa = tcY != null && tcY < 0.55; }
      if ((P.corre || P.atras) && !pegando && !llegaYa) yaw = Math.atan2(P.vx, P.vz);
      // (yendo a su sitio para el saque, mira hacia donde va. Y desde que sale, no desde que ya va deprisa: en las tres primeras imágenes,
      // aún arrancando, quería mirar al frontis y, con el giro vivo del 17 dic, se le iba la cabeza hacia allí y volvía)
      else if (S.v > 0.6 || (!this.cere && !globalThis.__giroLento && g.phase !== 'rally' && Math.hypot(S.ox, S.oz) > 0.4)) yaw = Math.atan2(-S.ox, -S.oz);
      else if (g.phase === 'point' && P.vuelve && P.vuelveDir != null) yaw = P.vuelveDir;   // (volviendo a su sitio al acabar el tanto: de cara adonde va desde que decide ir, para girarse antes de andar; game.js vuelveAlSitio)
      else if (((g.phase === 'point' && P.vuelve) || (g.phase === 'serveWait' && !g.runUp)) && (P.speed || 0) > 0.6) yaw = Math.atan2(P.vx, P.vz);   // (y andando hacia él al acabar el tanto, game.js vuelveAlSitio, y aún yendo a su sitio para el saque: de cara adonde va, nunca de espaldas)
      // (yendo hacia su botillero, de cara adonde va; ya con él, mirándole: está a su derecha, fuera de la cancha)
      { const C2 = this.charla?.who === who ? this.charla : null; if (C2 && C2.fx != null) yaw = C2.llego ? Math.PI / 2 : Math.atan2(C2.x - C2.fx, C2.z - C2.fz); }
      // (en la salida, yendo al centro, de cara adonde va; ya allí, de cara a la grada al saludar y luego mirando la chapa)
      { const C3 = !this.cere?.suelta ? this.cere?.pts?.[who] : null; if (C3 && C3.fx != null && this.cere.fase !== 'espera') yaw = C3.llego ? C3.yaw ?? (this.cere.mira === 'chapa' ? Math.atan2(this.cere.cx - C3.fx, this.cere.cz - C3.fz) : this.cere.yaw) : Math.atan2(C3.x - C3.fx, C3.z - C3.fz); }
      // (al saludar en la salida, de cara a la cámara. El que gana el tanto celebra de cara a la grada, sin más: antes se
      // giraba para mirar a la cámara, que estaba a su espalda y luego cambiaba de plano, y daba media vuelta sobre sí mismo
      // en cada tanto, y en el último, con la cámara dando la vuelta, no paraba de girar)
      if (this.entra?.ok[who]) yaw = Math.atan2(this.camPos.x - side.obj.position.x, this.camPos.z - side.obj.position.z) - grp.rotation.y;
      else if (g.phase === 'point' && P.act === 'cheer' && (P.speed || 0) < 0.6) yaw = Math.atan2(1, -0.4);   // (celebrando parado; si ya anda, de cara adonde va)
      // (el ritual del saque: el que bota, de cara al que va a sacar; el que saca se vuelve hacia él para recibir el pase, y luego al
      // frontis)
      // (solo ya parado en su sitio: mientras aún anda hacia él, de cara adonde va. El autor, 9 dic 2026, noche: «cuando vamos a sacar, el
      // rival va a su posición de saque como corriendo hacia atrás». Antes se volvía hacia el que saca desde el primer momento y andaba de
      // espaldas o de lado hasta su sitio)
      const anda = S.v > 0.6 || (P.speed || 0) > 0.6;
      { const RP = this.ritoInfo(); if (RP?.listo && !g.runUp && !anda) { const hacia = (id) => { const o = g.players[id]; return o ? Math.atan2(o.x - P.x, o.z - P.z) : yaw; };
        if (who === RP.quien && RP.r.fase !== 'recibido') yaw = hacia(RP.sv);
        else if (who === RP.sv && (RP.r.fase === 'pasa' || RP.r.fase === 'balancea' || (RP.r.fase === 'recibido' && RP.t - RP.tR < 0.35))) yaw = hacia(RP.quien); } }
      if (ch) yaw = MIRA_SENTADO;   // (en la silla, de cara a la cancha)
      // (tirándose, de cara hacia donde se lanza, sin girar poco a poco: el clip de la estirada va hacia delante)
      if (P.est) { yaw = Math.atan2(P.est.ux, P.est.uz); P.yaw ??= yaw; let v = P.yawJ || 0; for (let r = dt; r > 1e-6; r -= 1 / 240) { const h = Math.min(1 / 240, r), e = Math.atan2(Math.sin(yaw - P.yaw), Math.cos(yaw - P.yaw)); v += (256 * e - 32 * v) * h; P.yaw += v * h; } P.yawJ = v; P.yawV = 0; }   // (se vuelve hacia la pelota según se lanza, con el giro que traía: de una imagen a otra giraba 50°; 22 dic 2026)
      if (D?.salto) { P.yaw = yaw; P.yawV = P.yawJ = 0; }   // (y en el fundido, ya mirando hacia donde toca: sin darse la vuelta a la vista)
      // (y el giro, sin latigazos: como mucho 7 rad/s, que es lo que gira alguien al arrancar a correr)
      // (fuera del juego —la salida, la chapa, entre tantos, el final—, el giro es lento y seguido: como mucho 2 rad/s parado. El autor, 16 dic
      // 2026, con su vídeo de la fila antes de la chapa: «no quiero movimientos rápidos y robóticos… movimientos lentos, continuados, fluidos»)
      { const enJuego = g.phase === 'rally' || g.phase === 'servePrep' || (P.speed || 0) > 2.5 || S.v > 2.5, quieto = (P.speed || 0) < 0.6 && S.v < 0.6;
        // (y fuera del juego, como un muelle: arranca poco a poco, gira y frena poco a poco, sin velocidad fija ni parones —una velocidad fija
        // con tope se veía de robot—. El autor, 15 dic 2026: «No quiero… movimientos robóticos. Prefiero que haya simplemente sencillos balanceos»)
        const err = Math.atan2(Math.sin(yaw - (P.yaw ?? yaw)), Math.cos(yaw - (P.yaw ?? yaw)));
        if (P.yaw == null) { P.yaw = yaw; P.yawV = 0; }
        else if (enJuego) {
          // (JUGANDO, TAMBIÉN CON SU INERCIA —22 dic 2026; el autor: «hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos»—: arrancaba a
          // 7 rad/s en la primera imagen y paraba igual de seco. Ahora coge el giro, lo lleva y lo frena, y aun así media vuelta le cuesta lo mismo que antes)
          let v = P.yawJ || 0; for (let r = dt; r > 1e-6; r -= 1 / 240) { const h = Math.min(1 / 240, r), e = Math.atan2(Math.sin(yaw - P.yaw), Math.cos(yaw - P.yaw)); v += Math.max(-85, Math.min(85, 256 * e - 32 * v)) * h; v = Math.max(-9, Math.min(9, v)); P.yaw += v * h; }
          P.yawJ = v; P.yawV = 0; }
        else {
          // (PRIMERO SE PARA, LUEGO SE GIRA —15 dic 2026; el autor: «Todos los movimientos tienen que ser orgánicos y que tengan una lógica. No
          // giros que resbalen o movimientos rápidos»—. Al llegar a su sitio andando, durante un tercio de segundo sigue mirando adonde iba y
          // solo después se da la vuelta, ya con los pies apoyados, dando pasos (glbChar.js, _anclaPies): antes empezaba a girarse con el paso
          // de andar aún acabándose y los dos pies resbalaban por el suelo. Y gira más despacio, como una persona tranquila)
          // (parado de verdad, no solo andando despacio al llegar: con paso lento ya cuenta como «quieto» y la espera se gastaba andando)
          const parado = (P.speed || 0) < 0.1 && S.v < 0.1; S.paradoT = parado ? (S.paradoT || 0) + dt : 0;
          // (EN EL SAQUE Y ENTRE TANTO Y TANTO, GIRO DE PELOTARI, VIVO —17 dic 2026; el autor: «Hay que mejorar los movimientos de giro de
          // los pelotaris en el saque… Giran muy lentos, que sea más rápido y orgánico»—. Medido en el partido (tools/_tmp-ver/
          // _sonda-giros.mjs): darse la vuelta al llegar a su sitio, 150°, le llevaba 1,7 s más un tercio de segundo de espera; y en el
          // pase del saque, el que saca aún se estaba girando hacia el que bota cuando la pelota ya le llegaba. Ahora, con el mismo muelle
          // —arranca suave, frena suave, sin velocidad fija—, como alguien que se da la vuelta para jugar: unas siete décimas para media
          // vuelta y una décima de espera al pararse. La salida, la chapa, el descanso y el final, tranquilos como antes —el autor, 16
          // dic: «movimientos lentos, continuados, fluidos»—. SIN=__giroLento)
          const vivo = !globalThis.__giroLento && !this.cere && (g.phase === 'serveWait' || g.phase === 'servePrep' || g.phase === 'point');
          // (la espera, solo al llegar: al salir hacia un sitio lejos —S.parte, o volviendo al suyo al acabar el tanto— se gira ya. Saliendo
          // despacio porque aún no mira adonde va —andaHacia—, la espera le congelaba el giro y se iba andando torcido, con los pies resbalando)
          const espera = quieto && S.paradoT < (vivo ? 0.1 : 0.35) && Math.abs(err) > 0.3 && !S.parte && !(g.phase === 'point' && P.vuelve), meta = espera ? P.yaw : yaw;
          const w0 = vivo ? (quieto ? 7 : 8) : quieto ? 2.8 : 4.2, h = Math.min(dt, 0.05), vMax = vivo ? (quieto ? 6 : 7) : quieto ? 2.1 : 3.2; let v = P.yawV || 0;   // (el tope, por encima de lo que pide el muelle en un cuarto de vuelta: si lo toca, gira a velocidad fija, de robot)
          for (let r = dt; r > 1e-6; r -= h) { const k = Math.min(h, r); v += (w0 * w0 * Math.atan2(Math.sin(meta - P.yaw), Math.cos(meta - P.yaw)) - 2 * w0 * v) * k; v = Math.max(-vMax, Math.min(vMax, v)); P.yaw += v * k; }
          P.yawV = v; P.yawJ = v; P.giraVivo = vivo; }
        if (enJuego) P.giraVivo = false;
        P.yawErr = Math.atan2(Math.sin(yaw - P.yaw), Math.cos(yaw - P.yaw)); P.yawMeta = yaw; }   // (entre tanto y tanto: vivo en el saque, con calma en la salida y el final)
      side.obj.rotation.y = grp.rotation.y + P.yaw + (this.o.yawOffset || 0);
      const swingAge = this.t - (this.lastSwing[who] || -9);
      // preparación del golpe: cuando la pelota viene hacia quien le toca, echa el brazo atrás (más cuanto más cerca)
      const ball = g.ball.p, sd = g.side(who), turn = g.phase === 'rally' ? g.rally?.turn === sd && g.rally?.front && (!g.pairs || g.takerOf(sd) === who) : g.phase === 'servePrep' && g.serverP() === who;
      const dB = Math.hypot(ball.x - P.x, ball.z - P.z), wind = turn ? Math.max(0, Math.min(1, 1 - (dB - 1.0) / 5)) : 0, arma = dB < 2.6 ? golpeDe(P, ball.x, ball.y, ball.z, g.zurdo?.[who], this.nuevoDe(who)) : (this.armaDe?.[who] || 'Hit');
      (this.armaDe ||= {})[who] = arma;
      // (con la cámara, tu pelotari arma el brazo como tú: lo que lo echas atrás, de qué lado y a qué altura)
      // (solo cuando viene la pelota o sacas: si no, cada gesto tuyo, aunque fuera colocarte, le hacía armar el brazo)
      const cam = who === 'you' && this.cuerpo?.visto && (turn || ((g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP() === 'you')) ? this.cuerpo : null;
      // ¿va hacia atrás? (de espaldas a donde corre: las piernas, al revés, en vez de correr hacia delante sin moverse así)
      // (con lo que se mueve la figura al colocarse para el golpe —MANO_A—: si se echa atrás para que la pelota le quede delante, las
      // piernas andan hacia atrás, no hacia delante sin moverse del sitio)
      const LgV = this.estira?.[who], PV = LgV && Math.hypot(LgV.vx, LgV.vz) > 0.25 ? (() => { const vx = (P.vx || 0) + LgV.vx, vz = (P.vz || 0) + LgV.vz; return { vx, vz, yaw: P.yaw, yawMeta: P.yawMeta, speed: Math.hypot(vx, vz) }; })() : P;
      // (CON MARGEN —22 dic 2026; la prueba de los ritmos: «el rival tiembla 6 veces en 21 s»—: yendo despacio, casi de lado, la cuenta pasaba el
      // límite y volvía de una imagen a otra, y las piernas y los brazos daban un paso atrás y otro adelante. Ya hacia atrás, sigue hasta que de
      // verdad deja de ir hacia atrás)
      const At = this.atrasDe ||= {}, era = !!At[who], back = At[who] = (PV.speed || 0) > (era ? 0.2 : 0.4) && (PV.vx * Math.sin(PV.yaw) + PV.vz * Math.cos(PV.yaw)) < (era ? -0.08 : -0.35) * PV.speed;
      // (esprint: solo entonces el cuerpo se echa hacia delante, glbChar.js; tú, con el botón ESPRINT o Mayúsculas; los que
      // lleva la máquina, en sus arrancadas. El autor, 2 dic 2026: «solo quiero que el cuerpo se eche hacia adelante cuando es
      // sprint, sino que haga una carrera normal»)
      // (paredes: las del frontón, para que el cuerpo nuevo no meta en ellas la mano ni la cabeza; glbChar.js, _sinParedes. Lo
      // añadió Pelota · personajes el 7 dic 2026: el autor, «ni traspasar ninguna de las paredes ni del suelo del frontón»)
      const paredes = this.court?.group ? (this._paredes ||= { g: this.court.group, x0: -COURT.W / 2, x1: this.court?.tipo === 'trinquete' ? COURT.W / 2 : null, z0: 0 }) : null;
      // (paseo: andando fuera del juego —la fila de la salida y la vuelta de la chapa, ir a dar la mano, ir hasta su botillero—, el andar de
      // paseo; glbChar.js, Paseo)
      // (giro: con él la cabeza va por delante del cuerpo —glbChar.js, headYaw—. En el saque y entre tantos, también lo que le falta por
      // girar: primero mira adonde va y luego se vuelve el cuerpo, como cualquiera —17 dic 2026, «más rápido y orgánico»—)
      const st = { giro: (P.yawV || 0) + (P.giraVivo ? (P.yawErr || 0) * 1.5 : 0), bola: this.court?.ball || null, paredes, speed: CE && this.cere?.manos ? (CE.v || 0) : Math.max(PV.speed || 0, S.v), back, paseo: !!(CE || CH || S.anda), esprint: !!(g.hum(who) ? P.esprint : P.sprint), act: P.act, actT: P.actT, wind, swing: swingAge < 0.4 ? swingAge / 0.4 : -1,
        // (y al acabar el partido, el que gana celebra donde está antes de darse la mano: manosFin, espera)
        // (y por parejas, que no hay apretón, mientras llega el resultado)
        brazos: g.phase === 'end' || !!g.finalPoint,   // (al ganar el partido, los dos brazos en alto)
        won: (g.phase === 'point' && P.act === 'cheer') || !!(this.cere?.manos && this.cere.fase === 'espera' && this.cere.gana === who) || (!!this.finPl && (g.score.you > g.score.rival) === (g.side(who) === 'you')),
        lost: g.phase === 'point' && P.act === 'sad', saluda: !!this.entra?.ok[who] || (this.cere?.salu === true && Math.abs(P.yawErr || 0) < 0.4) || this.cere?.salu === who,
        apreton: !!(this.cere?.manos && this.cere.fase === 'mano' && this.cere.t - this.cere.t0 > 0.2 && this.cere.t - this.cere.t0 < MANOS.mano - 0.35),
        // (el cansancio se ve: encorvado y respirando deprisa, más entre tanto y tanto; glbChar.js, armSwing)
        // (y en su descanso, encorvado recuperando el aire aunque aún le quede energía: se ve que descansa)
        tired: g.mode === 'match' ? Math.max(g.tired(who), g.phase === 'descanso' && g.side(who) === g.descanso?.side ? 0.8 : 0) : 0, entre: g.phase === 'point' || g.phase === 'serveWait' || g.phase === 'descanso',
        // (el armado del golpe que viene y el golpe que se da; y si se desplaza de lado mirando al frontis: pasos laterales)
        arma: cam ? cam.arma : arma, golpe: this.golpeDe?.[who] || 'Hit', lado: lateral(PV) };
      if (cam) st.wind = Math.max(cam.wind, wind * 0.25);
      // (cuánto falta para tocar la pelota: el armado puesto a tiempo, aunque venga rápida, y el golpe arrancando antes del
      // contacto para llegar a ella justo entonces, con la cadera por delante; glbChar.js, armSwing. Tú, solo si ya has dado
      // al botón: si no, no golpeas. El autor, 2 dic 2026: «el cuerpo gira un poco desde la cadera, que es ahí donde se hace
      // la fuerza… me falta fluidez y limpieza»)
      else if (turn && g.contactoEn && !this.replay) {
        const tc = this.citaDe(who); st.tc = tc;
        st.preOk = tc != null && (!g.hum(who) || g.phase === 'servePrep' || (P.swing || 0) > 0);
        // (el golpe que se prepara, el del sitio donde la va a tocar: de qué lado y a qué altura le llegará, con él ya allí.
        // Antes se miraba dónde estaba la pelota en ese momento y a veces armaba con una mano y pegaba con la otra)
        const cp = tc != null && g.phase === 'rally' && g.contactoP;
        if (cp) { st.arma = golpeDe({ x: P.x + (P.vx || 0) * tc, z: P.z + (P.vz || 0) * tc, yaw: Math.PI }, cp.x, cp.y, cp.z, g.zurdo?.[who], this.nuevoDe(who));   // (de cara al frontis, como en armaPara)
          if (g.izquierdaAncho?.(who)) st.arma = st.arma.replace(/L$/, '') + 'L';   // (apuntando a la derecha, arma la izquierda: pideIzquierda)
          // (de aire, antes del bote: por encima de la cabeza, el gancho, y a la altura del hombro, la volea, con la mano de su
          // lado, como en swingAnim; con su armado propio, que se ve venir el golpe. El autor, 2 dic 2026: «que el gancho y la
          // volea se vean claros»)
          // (desde el 8 dic, noche, el gancho, si lo pide el joystick o el plan de la máquina: pideGancho, golpeQue)
          if (cp.bn === 0 && delCinco(cp.z, 0.5)) { const iz = st.arma.endsWith('L') ? 'L' : ''; const ap = this.armaPara(who, P, cp, tc); st.arma = /^Gancho/.test(ap) || ap === 'LowL' ? ap : /^High/.test(st.arma) ? 'Volea' + iz : st.arma; }
          this.armaDe[who] = st.arma;
          // (y ese sitio, en el mundo: el cuerpo nuevo lleva hasta él la mano del golpe mientras baja; glbChar.js, ajustaGolpe)
          { const oW = this.court.group.localToWorld((this._vO ||= new this.T.Vector3()).set(0, 0, 0)); st.vW = this.court.group.localToWorld(((this.vWd ||= {})[who] ||= new this.T.Vector3()).set(P.vx || 0, 0, P.vz || 0)).sub(oW); }   // (a cuánto va, en el mundo: los pies del golpe, a donde estará; glbChar.js, _pieMeta)
          st.cpW = ((this.cpW ||= {})[who] ||= new this.T.Vector3()).set(cp.x - (P.vx || 0) * tc, cp.y, cp.z - (P.vz || 0) * tc); this.court.group.localToWorld(st.cpW); }   // (visto desde donde está el cuerpo ahora: lo que aún va a correr hasta tocarla, descontado)
        // (y en el saque, el sitio donde le va a dar: la mano va a él, como en los demás golpes; glbChar.js, bajaAPor)
        else if (tc != null && g.phase === 'servePrep' && g.contactoP) { const q = g.contactoP; st.cpW = ((this.cpW ||= {})[who] ||= new this.T.Vector3()).set(q.x - (P.vx || 0) * tc, q.y, q.z - (P.vz || 0) * tc); this.court.group.localToWorld(st.cpW); }
        if (tc != null && g.phase === 'rally') st.wind = Math.max(st.wind, Math.min(1, Math.max(0, 1 - (tc - 0.22) / 0.4)));
      }
      // (EL GOLPE ENTERO DEL PELOTARI NUEVO: glbChar.js, golpeEntero. st.ge.prep, el golpe que prepara. Tú, desde que pulsas el
      // botón hasta que pegas o fallas: el autor, 3 dic 2026, «si le doy al botón de golpear, que se prepare para golpear, que
      // haga todo el movimiento»; sin el botón, no arma. La máquina, cuando le falta menos de 0,8 s para tocarla. Y cuál, según
      // la jugada: armaPara. El saque y su primer golpe siguen con lo suyo)
      // (y tú, esperando el saque del otro, también: al pulsar, el golpe entero al aire. El autor, 17 dic 2026: «que cuando pulsemos el botón
      // de cualquier golpeo el pelotari golpee. Haga el movimiento del golpeo»)
      const humano = g.hum(who), IN = this.entraDe(who), tuyoLibre = humano && g.phase === 'serveWait' && g.serverP?.() !== who;
      // (y recién sacado tú, con la pelota yendo al rival: si pulsas, también —antes esos instantes eran solo del saque y el botón no hacía nada—)
      const pulsaTu = humano && (!!IN.charge || (st.swing ?? -1) >= 0);
      if (side.rig?.char?.golpes && !this.replay && (g.phase === 'rally' || tuyoLibre) && !cam && !P.est && !(g.rally?.serve && (g.rally.hits || 0) <= 1 && g.serverP?.() === who && !pulsaTu)) {
        let prep = null, coloca = false, carga = false, tcCarga = null;
        // (TÚ, PULSANDO SIN QUE LA PELOTA SEA TUYA —el rival la tiene o aún no ha sacado—: el golpe del botón, al aire, a tu derecha y a la altura
        // de la cintura —armaPara: la cortada, la dejada o el golpe según el botón y el joystick—; arma mientras mantienes y pega al soltar.
        // Antes no armaba nada y al soltar el golpe salía desde el impacto, a medias)
        if (!turn && humano && IN.charge && !g.camara) {
          prep = this.armaPara(who, P, { x: P.x + 0.35, y: 0.95, z: P.z - 0.35, bn: 1 }, 0.4); carga = true; }
        if (turn) {
          const tuya = humano, tc = st.tc, b = g.ball.p;
          // (tú, si aún no llegas a ella, el golpe del sitio donde la vas a encontrar —interceptFor—, no del de la pelota ahora. El
          // autor, 8 dic 2026, noche: «cuando tú ya presiones el botón, el pelotari ya se arma dependiendo qué golpeo va a hacer… según
          // la lógica del juego, la posición del pelotari, tienes que intuir qué golpe va a realizar». Con la pelota aún en el aire,
          // armaba según su altura de ese momento y, al llegar, el golpe era otro: se cambiaba en el contacto, sin armado)
          // (Y SIN PULSAR TAMPOCO —10 dic 2026; el autor: «que el pelotari intuya el movimiento para colocarse y preparar el golpe»—: si aún
          // no la tiene a tiro con su carrera de ahora —contactoEn—, el sitio donde se va a encontrar con ella, para colocarse ya mientras va)
          const ic = tc == null && tuya ? g.interceptFor?.(who, 6.8, 0.1) : null;
          const cp = g.contactoP && tc != null ? g.contactoP : ic ? { x: ic.x, y: ic.y, z: ic.z - 0.25, bn: ic.air ? 0 : 1 } : tuya && IN.charge ? { x: b.x, y: Math.max(0.8, b.y), z: b.z, bn: g.rally?.bounces ? 1 : 0 } : null;
          // (la máquina, desde 1,1 s antes de tocarla —antes 0,8—: le da tiempo a colocarse, armar entero y sostenerlo un instante, que se
          // vea. El autor, 8 dic 2026, noche: «tenemos que ver perfectamente todo el movimiento del pelotari, cómo arma la postura, cómo
          // ejecuta el golpeo»)
          const quiere = tuya ? !!IN.charge || (P.swing || 0) > 0 : tc != null && tc < 1.35;   // (1,35: lo que mira la máquina que ya la ha visto venir, citaDe; la primera vez, un segundo)
          // (y tú, sin haber pulsado, cuando la pelota ya viene a ti: tu pelotari se coloca para el golpe que le toca —de qué lado y a qué
          // altura—, sin armar el brazo; al pulsar, arma desde ahí. El autor: «que el propio pelotari intuya qué posición va a adoptar
          // para ese golpeo, más o menos por la posición en la cancha»)
          const tcC = tc ?? ic?.t ?? null;
          coloca = tuya && !quiere && tcC != null && tcC < COLOCA_T && !g.camara;
          // (Y MIENTRAS MANTIENES EL BOTÓN, CARGADO: tu pelotari arma y espera con el brazo atrás; el golpe baja al soltar —glbChar.js,
          // avanzaGE—. El autor, 17 dic 2026: «justo antes de los golpeos se nota un poco de latencia y lentitud»; «me interesa más la
          // fluidez de los golpes». Medido con un jugador que suelta en el momento justo: el brazo bajaba al primer instante a su alcance
          // —contactoEn— y se quedaba quieto en el impacto una o dos décimas esperando a que soltaras; soltando una décima tarde, pegaba al
          // aire y la pelota salía después)
          carga = tuya && !!IN.charge && !((P.swing || 0) > 0);
          // (y para cuándo armar: el momento justo —idealAt, el de bote o el de aire según dónde la vaya a tocar—, que es cuando sueltas si vas bien)
          if (carga) { const ia = P.idealAt, id = cp?.bn === 0 ? ia?.v ?? ia?.b : ia?.b ?? ia?.v; tcCarga = id != null && id - g.clock > 0 ? id - g.clock : null; }
          if (cp && (quiere || coloca)) prep = this.armaPara(who, P, cp, tcC ?? 0.5);
          // (Y LO PREPARADO, FIRME: el que ya prepara se queda mientras la jugada siga siendo la misma —del mismo tipo, o de bote los dos, o
          // de aire los dos, como al pegar en swingAnim— y la pelota no se le vaya claramente al otro lado (más de 30 cm). Medido con un
          // jugador de joystick, 10 dic 2026: 2 de cada 11 golpes cambiaban de golpe o de mano a medio armar, y el brazo se iba de uno a otro)
          const A = (this.prepAnt ||= {})[who];
          if (prep && A && A.g !== prep && this.t - A.t < 0.25 && cp && !/^(Saque|Gancho|Cortada|Dejada)/.test(A.g) && !/^(Saque|Gancho|Cortada|Dejada)/.test(prep)) {
            const fam = (k) => String(k || '').replace(/L$/, ''), BOTE = /^(Hit|Low|High|BotePronto|Besagain)$/, DEAIRE = /^(Volea|Low|Hit)$/, aire = cp.bn === 0, HA = { Low: [0, 0.5], Hit: [0.28, 1.15], Volea: [0.9, 9] };
            // (de aire, la volea y la sotamano solo valen la una por la otra cerca de la altura que las separa —1 m, golpeQue—: con la pelota
            // claramente a la altura del hombro, la volea entra aunque antes se preparase la sotamano. Medido con un jugador de joystick, 10 dic
            // 2026 —el autor: «la postura de volea… a veces le cuesta entrar»—: se pegaban sotamanos a 1,2 m porque la sotamano se quedaba)
            // (y de bote, solo a una altura que le valga al que ya preparaba —23 dic 2026—: con la sotamano preparada, una pelota a la altura del hombro
            // se pegaba con la mano en la cadera)
            const ALT = { Low: [0, 0.6], Hit: [0.26, 1.55], High: [1.2, 3], Besagain: [1.2, 3], BotePronto: [0, 0.6] }, vale = (k, y) => { const h = ALT[fam(k)]; return !h || globalThis.__bajaViejo || (tcC ?? 0.5) < 0.16 || (y >= h[0] && y <= h[1]); };
            const misma = fam(A.g) === fam(prep) || (!aire && BOTE.test(fam(A.g)) && BOTE.test(fam(prep)) && vale(A.g, cp.y)) || (aire && DEAIRE.test(fam(A.g)) && DEAIRE.test(fam(prep)) && ((tcC ?? 0.5) < 0.12 || (cp.y >= HA[fam(A.g)][0] && cp.y <= HA[fam(A.g)][1])));
            const tq = tcC ?? 0.5, fx = P.x + (P.vx || 0) * Math.min(tq, 0.35), lat = -(cp.x - fx), izA = /L$/.test(A.g), izN = /L$/.test(prep);   // (de cara al frontis: + a su izquierda)
            const lim = 0.4 + 0.3 * Math.max(0, Math.min(1, (tq - 0.35) / 0.5));   // (lejos aún del golpe, más margen: aún se está colocando; al final, lo de swingAnim)
            const otroLado = izA !== izN && (izA ? lat < -lim : lat > lim);
            if (misma && !otroLado && !(enPared(cp.x) && !izA)) prep = A.g;   // (junto a la pared, nunca se queda lo de la derecha)
          }
        }
        // (Y LO PREPARADO CADUCA COMO ANTES —26 dic 2026—: «lo preparado, firme» vale un cuarto de segundo desde la última vez que el juego dijo la cita de verdad, no
        // la de memoria —citaDe—. Sin esto, con la memoria el primer gesto elegido, con la pelota aún a un segundo, ya no se soltaba: a la pelota que se muere y acaba
        // a 40 cm del suelo se le daba la derecha armada para 70, con la palma a 16-20 cm de ella —prueba-posturas P17 pasaba del 1,7 % al 4 %—)
        if (prep) { const A0 = this.prepAnt?.[who], M0 = this.citaM?.[who], viejo = A0 && M0 && M0.at === this.t && M0.hueco && !globalThis.__preparadoJoven; (this.prepAnt ||= {})[who] = { g: prep, t: viejo ? A0.t : this.t }; }
        st.ge = { prep, soloColoca: !!prep && coloca, carga: !!prep && carga, tcCarga }; if (prep) (this.prepDe ||= {})[who] = prep;
      }
      // (con herramienta, todos los golpes con la derecha, que es la que la lleva: el de la izquierda, de revés)
      // (la estirada: la tiene quien la trae en su cuerpo, el pelotari nuevo; game.js, estiradaPara. Tirándose, ni armado ni
      // golpe encima: el clip de la estirada lo hace todo, también tocar la pelota; fronton.js)
      if (who === 'you' || who === 'rival') (g.puedeEst ||= {})[who] = !this.replay && !!side.rig?.char?.actions?.EstiradaR;
      st.estirada = !!P.est; st.estiradaN = P.est ? 'Estirada' + P.est.lado : null;
      if (P.est) { st.wind = 0; st.tc = null; st.preOk = false; st.swing = -1; }
      const conHerr = !!ALCANCE[this.herrK]; if (conHerr) { st.arma = String(st.arma || 'Hit').replace(/L$/, ''); st.golpe = String(st.golpe || 'Hit').replace(/L$/, ''); }
      // (y tus brazos y lo agachado que estás, siempre que la cámara te vea: tu pelotari hace lo que haces; glbChar.js, post)
      if (who === 'you' && this.cuerpo?.visto && !this.replay) st.cuerpo = this.cuerpo.brazos();
      // el saque: el que saca lleva la pelota en la mano derecha mientras espera y mientras corre (lleva); al botarla, el
      // brazo baja con ella un instante (bota) y luego arma. manoW: dónde queda su mano, para dibujar ahí la pelota
      { const saca = g.serverP?.() === who && (g.phase === 'serveWait' || g.phase === 'servePrep');
        // (antes de correr, ya listo, bota la pelota dos veces contra el suelo: el brazo baja con ella en cada bote, game.js
        // RITO_SAQUE; y después la recoge con las dos manos delante, como Altuna III y Laso en la tele)
        // (solo el pelotari nuevo: el de estilo explorador, como estaba; game.js, ritoDe)
        // (con el ritual del que ha perdido —ritoInfo, game.js RITO_PIERDE—, el que saca no bota: espera a que se la pasen)
        const RP = this.ritoInfo(), espera = saca && g.phase === 'serveWait' && !g.runUp, tr = espera && !RP && this.conRito(who) && g.listoT != null ? g.phaseT - g.listoT : null, rito = riteSaque(tr);
        const recogida = RP ? RP.r.fase === 'recibido' : tr != null && tr > RITO_SAQUE.botes.at(-1) + RITO_SAQUE.dura;
        // (el pase del juez: mientras la pelota va por el aire, el que va a sacar no la lleva; la recibe con las dos manos.
        // game.js espera a que llegue para darle por listo: pase. Con el ritual, sin juez)
        if (saca) g.pase = !RP && this.juezMano && g.mode === 'match' && this.conRito(who) ? PASE.suelta + PASE.vuelo : 0;
        const enPase = espera && (RP ? RP.r.fase === 'pasa' && RP.r.q > 0.45 : g.pase > 0 && g.phaseT < g.pase);
        // (SIEMPRE CON UNA MANO, la derecha: al recibir el pase, esperando y en la carrerilla. El autor, 8 dic 2026, noche: «la recogida
        // siempre es con una mano, no con las dos manos»; y en el vídeo de Altuna III – Laso corre con la pelota en la derecha. Antes la
        // recibía y la llevaba delante del pecho con las dos, como un balón)
        const conUna = saca && g.phase === 'serveWait' && (g.runUp || (recogida && !rito) || (enPase && (RP || g.phaseT > PASE.suelta * 0.6)));
        st.lleva = (espera && !RP && !recogida && !enPase) || conUna ? 1 : 0; st.bota = (saca && g.phase === 'servePrep' && g.phaseT < 0.19) || (rito && rito.u < 0.8) ? 1 : 0;
        st.llevaC = 0;
        // (EL QUE HA PERDIDO EL TANTO, en el ritual: lleva la pelota en la mano mientras vuelve a su sitio, la mira, la bota dos veces contra el
        // suelo —el brazo baja con ella en cada bote— y se la pasa al que saca con un lanzamiento suave por abajo, como Laso a Altuna III
        // en el vídeo de la semifinal. Su mano, manoW, para dibujar en ella la pelota)
        // (balanceándola para pasarla, la lleva agarrada —el brazo lo mueve paseIK—; ya en el aire, la mano se abre: sin manoW)
        const botaR = RP && who === RP.quien && RP.r.fase !== 'recibido' && RP.r.fase !== 'pasa';
        if (botaR) { const F = RP.r; st.lleva = F.fase === 'lleva' || F.fase === 'balancea' || (F.fase === 'bota' && F.u >= 0.8) ? 1 : 0; st.bota = F.fase === 'bota' && F.u < 0.8 ? 1 : 0;
          st.manoW = ((this.manoW ||= {})[who] ||= new T.Vector3()); st.manoN = ((this.manoN ||= {})[who] ||= new T.Vector3()); st.bolaW = ((this.bolaW ||= {})[who] ||= new T.Vector3()); st.bolaR = this.radioBola(BOLA_EN_MANO); }
        if (conHerr) { st.lleva = 0; st.llevaC = 0; st.bota = 0; st.manoIzq = true; }   // (con herramienta, la pelota del saque va en la izquierda)
        // (CON LA PELOTA EN LO SUYO, NINGÚN OTRO GESTO —20 dic 2026; el autor: «que nunca se mezclen los movimientos de tocarse los tacos con el
        // botar la pelota, o que cada movimiento tenga su sentido»—: el que va a sacar, desde que espera el pase hasta que saca, y el que ha
        // perdido el tanto mientras la lleva, la bota y se la pasa. game/fronton.js, tic: ni tacos, ni secarse, ni soplarse la mano)
        st.conPelota = saca || !!(RP && who === RP.quien && RP.r.fase !== 'recibido') || !!st.lleva || !!st.bota;
        if (st.bota) st.wind = 0; else if (saca && g.phase === 'servePrep') st.wind *= Math.min(1, (g.phaseT - 0.19) / 0.15);
        // (tras botarla arma como se arma corriendo: el brazo derecho atrás y abajo y el izquierdo recogido delante; el
        // saque se da de sotamano, a la altura de la cadera. Antes armaba como para una derecha de parado, con los dos
        // brazos en cruz, y la pelota subía sola delante del pecho)
        if (saca && g.phase === 'servePrep' && !cam) st.arma = 'Saque';
        // (el cuerpo nuevo: el saque como golpe entero, del bote al seguimiento, con su tiempo hasta el golpe —game.js,
        // tcSaque—: arma y baja seguido, sin quedarse quieto armado con los brazos en cruz; glbChar.js. 6 dic 2026)
        if (saca && g.phase === 'servePrep' && !cam && !this.replay && side.rig?.char?.golpes?.SaqueG) { st.ge = { prep: 'SaqueG' }; st.tc = g.tcSaque?.(who) ?? null; }
        // (y su mano pega por fuera de la cadera: la pelota se bota hacia allí; game.js, ladoSaque y SAQUE_LADO —38 cm de su eje desde el 24 dic; 50 hasta entonces—. Antes
        // 90 cm, con la cadera que el vídeo de Altuna sacaba 30 cm de lado, fuera de los pies; pelotaMoves.js, centraCadera)
        if (saca) (g.ladoSaque ||= {})[who] = !cam && side.rig?.char?.golpes?.SaqueG ? (globalThis.__saqueLejos ? 0.5 : SAQUE_LADO) : 0;
        // (bolaW: dónde va el centro de la pelota que lleva, apoyada en la palma sin meterse en ella; glbChar.js, post)
        if (saca) { st.manoW = ((this.manoW ||= {})[who] ||= new T.Vector3()); st.manoN = ((this.manoN ||= {})[who] ||= new T.Vector3()); st.bolaW = ((this.bolaW ||= {})[who] ||= new T.Vector3()); st.bolaR = this.radioBola(BOLA_EN_MANO); } }
      // (y la mano, a la pelota en el golpe: el sitio donde se ha golpeado, durante una décima de segundo; con la palma
      // pegada a la pelota por fuera, y para eso su radio tal como se dibuja)
      { const ce = this.golpeEn?.[who]; if (ce && this.t - ce.t < 0.12) {
        // (19 dic 2026: Y LA MANO SIGUE CON LA PELOTA, NO SE CLAVA EN EL SITIO DEL GOLPE. El autor: «seguimos mejorando… las posturas de golpeo
        // y movimientos». Medido fotograma a fotograma —tools/_tmp-ver/_sonda-humano.mjs—: la mano llegaba a 7-9 m/s, se paraba en seco en el
        // punto del contacto —a 1 m/s durante 4 o 5 imágenes— y luego salía de golpe el seguimiento, a 10-12 m/s: parecía que recogía la
        // pelota en vez de atravesarla. El clip del golpe pasa por el impacto a casi 5 m/s; lo que la paraba era este punto fijo. Ahora el
        // punto va hacia donde sale la pelota —ce.s— a 4 m/s, hasta 30 cm, mientras la mano lo suelta)
        const av = ce.s ? Math.min(0.3, Math.max(0, this.t - ce.t) * 4) : 0, cw = av > 0 ? (this.conW ||= new T.Vector3()).copy(ce.w).addScaledVector(ce.s, av) : ce.w;
        // (con herramienta, la mano se queda antes de la pelota lo que mide del puño a la pala, en la línea del pecho a la
        // pelota: lo que llega a ella es la herramienta)
        const A = ALCANCE[this.herrK] || 0;
        if (A) { const pe = side.obj.getWorldPosition(this.herrP ||= new T.Vector3()); pe.y += 1.35; const d = (this.herrD ||= new T.Vector3()).copy(cw).sub(pe), n = d.length() || 1;
          st.contacto = (this.herrC ||= new T.Vector3()).copy(cw).addScaledVector(d, -Math.min(A, n * 0.6) / n); st.bolaR = 0.01; }
        else { st.contacto = cw; st.bolaR = this.radioBola(C.ball.scale.x); }
        st.sale = ce.s || null; st.saleK = Math.min(1, 0.6 + (this.t - ce.t) / 0.05); } }
      this.suda(who, this.game.mode === 'match' ? this.game.tired(who) : 0, side.obj, dt);   // (el sudor y el aviso, con el cansancio de verdad: no con la postura del descanso)
      // (el golpe se ve cuando sale la pelota, no al pulsar: el autor, 2 dic 2026, «el golpe sale tarde de la mano. Hay un
      // retardo». Antes el gesto arrancaba al pulsar, desde el impacto, y la pelota salía cuando de verdad llegaba a la mano,
      // hasta tres décimas después, con el brazo ya pasado. Ahora, mientras tanto, el pelotari sigue armado, y el golpe lo
      // pone swingAnim en el instante del impacto; si se queda en el aire, el gesto sale al acabarse: el aviso 'whiff')
      (this.recSt ||= {})[who] = st;
      if (side.animate) side.animate(side.obj, st, dt); else basicAnimate(side.obj, st, dt, this.t);
      if (this.cere?.manos) this.manoIK(who, side, dt);   // (al final del partido, la mano derecha al apretón: manosFin)
      { const RPx = this.ritoInfo(); if (RPx && who === RPx.quien && (RPx.r.fase === 'balancea' || (RPx.r.fase === 'pasa' && RPx.r.q < 0.72))) this.paseIK(who, side, RPx); }   // (el balanceo del pase antes del saque)
      // (sentado en el descanso: la postura va encima de su animación, quieto en su silla; sin beber ni secarse, que no
      // quedaba bien: el autor, 25 de noviembre de 2026)
      if (D) {
        const yw = grp.rotation.y + MIRA_SENTADO + (this.o.yawOffset || 0);
        // (apoyado en el asiento de su silla, medido con sus vértices: ni hundido ni en el aire; los pies, en el suelo)
        const sc = D.dentro && !D.fuera && this.sillas?.[who];
        const as = sc ? ((this.asientos ||= {})[who] ||= (() => { const c = grp.localToWorld(new T.Vector3(sc.x, ASIENTO_Y, sc.z)), e = grp.localToWorld(new T.Vector3(sc.x + 0.2, ASIENTO_Y, sc.z)); return { y: c.y, cx: c.x, cz: c.z, r: c.distanceTo(e) }; })()) : null;
        // (sentado derecho, de cara a su botillero, que le habla de pie; la cabeza, como la lleve su animación: sin girarla
        // hacia nadie. El autor, 26 nov: «no hagas movimientos raros de cabeza… movimientos humanos, coherentes y lógicos»)
        const frente = sc && !g.pairs && (who === 'you' || who === 'rival');
        // (bebiendo de su botella, los brazos sueltos, con su animación: entran y salen en unas décimas)
        const BR = D.brazos ||= {}, bebe = /^Bebe/.test(side.rig?.char?.oneShot?.name || '');
        BR[who] = (BR[who] ?? 1) + ((bebe ? 0 : 1) - (BR[who] ?? 1)) * Math.min(1, dt * 5);
        try { posturaSentado(T, side.obj, D.w[who] || 0, Math.sin(yw), Math.cos(yw), { asiento: as, atento: frente, dt, brazos: BR[who] }); } catch (e) { console.warn('silla', e); }
        try { if (!bebe && side.rig?.char) this.o.tacosSentado?.(side.rig.char, dt, (D.w[who] || 0) * BR[who]); } catch (e) { console.warn('tacos', e); }   // (apretándose los tacos, palma con palma; game/fronton.js)
        // (el trago, encima de la postura sentada: la mano de la botella, del muslo a la boca)
        try { side.rig?.char?.beberPost?.(); } catch (e) { console.warn('trago', e); }
      }
      // (y las manos, nunca dentro de la cabeza: al celebrar, al lamentarse, al bailar o al beber; sinCabeza.js)
      // (el pelotari nuevo lo hace él, antes de alisar sus movimientos, glbChar.js armSwing: aquí, después, daba tirones)
      if (!this.sinCabOff && !side.rig?.char?.sinCabezaDentro) try { sinCabeza(T, side.obj, { suelo: !!side.rig?.char?.golpes }); } catch (e) { console.warn('cabeza', e); this.sinCabOff = true; }
    }
    // (acabado el descanso y vuelto cada uno a su sitio, fuera; y el consejo de tu botillero, una vez sentado tu pelotari)
    if (this.desc) {
      const D = this.desc; D.salto = false;
      // (al volver a la cancha, «se acabó el descanso», si no están hablando)
      if (!D.vu && g.phase !== 'descanso' && g.mode === 'match') { D.vu = true; if (this.com?.on) this.decir(this.com.finDescanso(), 300, true); }
      // (en la ventana de conversación de los vecinos, si quien juega el partido la tiene: game/fronton.js, 'botillero'.
      // Mientras se lee, el descanso espera; al cerrarla, se levantan y vuelven al saque. Si no, en el aviso grande)
      // (y con tu botillero ya delante: llega andando, game/fronton.js, que lo apunta en userData.llegado; si no hay figura
      // o tarda, a los seis segundos)
      if (!this.dos && !D.dicho && D.sit.you != null && !this.paused && !this.hud.menuEl?.classList.contains('on') && !this.hud.panelEl && g.phase === 'descanso' && D.fin == null && this.t - D.sit.you >= DESC.fundido.negro / 2) { D.dicho = true;
        try { const c = consejo(this.lectura(), { lang: this.lang, chica: !!this.o.rival?.girl, yoChica: !!this.o.you?.girl, dichos: this.dichosBot ||= new Set(), M: this.apM ||= {}, final: !!this.o.final && !!this.o.camp });
          // (los tacos: en cada descanso se rehacen —manos.js—; y si la mano pide más, o ya no hace falta tanto, te lo pregunta)
          const Mn = g.manos, pide = Mn ? Mn.pide() : 0, tacos = Mn && pide !== Mn.taco ? { ...preguntaTacos(pide > Mn.taco, this.lang), pon: (si) => { if (si) Mn.taco = pide; } } : null; Mn?.rehace();
          let abre = false; const fin = () => { if (D.charla) { D.charla = false; if (g.phase === 'descanso') this.finDesc = true; } };
          this.o.onEvent?.({ type: 'botillero', quien: c.quien, lineas: c.lineas, tacos, bien: c.bien, abre: () => { abre = true; D.charla = true; }, fin });
          if (abre) this.bandaD?.dice(''); else this.bandaD?.dice(c.lineas.map(l => `${l.tit}. ${l.texto}`).join(' ')); } catch (e) { console.warn('botillero', e); } }
      if (D.charla && g.phase === 'descanso') g.phaseT = Math.min(g.phaseT, DESCANSO.t - 0.6);   // (el descanso no acaba con la charla abierta)
      if ((D.fuera && this.t - D.tFuera > DESC.fundido.negro + DESC.fundido.sube) || g.phase === 'end' || g.phase === 'intro') { this.desc = null; this.velo(0); this.bandaD?.quita(); this.bandaD = null; }
    }
    // la pelota del saque, agarrada: mientras espera y corre va en la palma de la mano derecha, pegada a ella y a su tamaño
    // de verdad (en juego se dibuja tres veces mayor, para verla). Al botarla, la mano baja con ella y la suelta hacia el
    // suelo; solo entonces va por su cuenta. Antes iba junto a la muñeca, con la mano abierta, y parecía flotar
    { const SUELTA = 0.05, EN_MANO = BOLA_EN_MANO; let esc = 1; this.bolaEn = null;   // (dónde está la del saque: 'mano', agarrada; 'bote', botándola quien la lleva; null, por su cuenta)
      if (!this.replay && (g.phase === 'serveWait' || g.phase === 'servePrep')) {
        esc = EN_MANO;
        const sv = g.serverP?.(), mw = this.manoW?.[sv], mn = this.manoN?.[sv], prep = g.phase === 'servePrep' && g.phaseT >= SUELTA;
        // (EL BOTE DEL SAQUE, DE LA MANO AL SUELO SIN SALTOS —22 dic 2026; el autor: «la pelota sale y entra de la mano, hace movimientos muy raros»—.
        // La pelota del juego cae desde que empieza a botarla, y la que se ve seguía en la mano 0,13 s y luego la alcanzaba en 0,08 s: a 10 m/s, un
        // salto. Ahora la mano la suelta enseguida y la que se ve es la del juego más lo que las separaba al soltarla, que se va a nada justo
        // cuando toca el suelo: un solo bote, a su velocidad. queda: lo que le falta para tocarlo)
        const queda = () => { const b = g.ball, h = b.p.y - this.radioBola(esc), vy = -b.v.y; return g.prepBounces > 0 || h <= 0 ? 0 : (-vy + Math.sqrt(Math.max(0, vy * vy + 19.6 * h))) / 9.8; };
        if (!prep) this.sueltaS = null;
        const u = prep ? (this.sueltaS ? 1 - Math.min(1, queda() / this.sueltaS.t) : 0) : 0;
        // (EL RITUAL DEL QUE HA PERDIDO —game.js, RITO_PIERDE—: la pelota en su mano, botándola contra el suelo —suenan los botes—, y luego
        // por el aire, en un arco suave, hasta la mano derecha del que saca)
        const RP = this.ritoInfo();
        for (const w of RP ? [sv, RP.quien] : [sv]) (this.o[w] || this.mateObjs?.[w])?.rig?.char?.bolaAhora?.();
        if (RP && RP.r.fase !== 'recibido') { const F = RP.r, qn = RP.quien, r = this.radioBola(esc), v = this.v3, bw = this.bolaW?.[qn], mq = this.manoW?.[qn], nq = this.manoN?.[qn], pq = g.players[qn];
          const enMano = () => { if (bw && bw.lengthSq() > 1e-6) { v.copy(bw); grp.worldToLocal(v); } else if (mq && mq.lengthSq() > 1e-6) { v.copy(mq); if (nq) v.addScaledVector(nq, r); grp.worldToLocal(v); } else v.set(pq?.x ?? 0, 1.0, pq?.z ?? 20); };
          const suena = (k) => { if (this.boteRito !== k) { this.boteRito = k; if (!this.callada) this.audio.floor(0.35); } }, kk = `${g.score?.you}-${g.score?.rival}-${g.server}`;
          if (F.fase === 'pasa') {
            if (this.paseRito?.k !== kk) { enMano(); this.paseRito = { k: kk, a: v.clone() }; }
            const a = this.paseRito.a, sb = this.bolaW?.[sv], b = sb && sb.lengthSq() > 1e-6 ? grp.worldToLocal(sb.clone()) : new T.Vector3(g.players[sv]?.x ?? 0, 1.1, g.players[sv]?.z ?? 18);
            // (más alto cuanto más lejos: a 8 m, a unos 2,4 m del suelo en lo más alto —un pase suave por debajo, desde la cintura—)
            const q = F.q, arco = 0.75 + Math.hypot(b.x - a.x, b.z - a.z) * 0.06;
            v.set(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + 4 * arco * q * (1 - q), a.z + (b.z - a.z) * q);
          } else { enMano(); if (F.fase === 'bota') { const h = Math.pow(Math.abs(1 - 2 * F.u), 0.8), sb = this.boteSitio(qn, v, r, kk + '-' + F.i); v.x = sb.x + (v.x - sb.x) * h; v.z = sb.z + (v.z - sb.z) * h; v.y = r + (v.y - r) * h; if (F.u >= 0.5) suena(kk + '-' + F.i); } }   // (de la mano al suelo, delante del pie —boteSitio—, y de vuelta)
          C.ball.position.copy(v); C.shadow.position.set(v.x, 0.012, v.z);
          this.bolaEn = F.fase === 'pasa' ? null : F.fase === 'bota' ? 'bote' : 'mano';
        } else
        if (u < 1 && mw && mw.lengthSq() > 1e-6) {
          // (apoyada en la palma, por fuera: glbChar.js la coloca con la forma de la mano. Si no ha podido, a un radio)
          const bw = this.bolaW?.[sv], v = this.v3; if (bw && bw.lengthSq() > 1e-6) v.copy(bw); else { v.copy(mw); if (mn) v.addScaledVector(mn, this.radioBola(esc)); } grp.worldToLocal(v);
          if (prep) { const b = g.ball.p, S = this.sueltaS ||= { x: v.x - b.x, y: v.y - b.y, z: v.z - b.z, t: Math.max(0.01, queda()) }, k = 1 - u; v.set(b.x + S.x * k, b.y + S.y * k, b.z + S.z * k); }
          // (el pase del juez: en su mano hasta que la suelta, y luego por el aire, en arco, hasta las manos del que va a sacar)
          if (g.phase === 'serveWait' && g.pase > 0 && this.juezMano && g.phaseT < g.pase) {
            const k = `${g.score?.you}-${g.score?.rival}-${g.server}`, jm = this.juezMano(this.paseV ||= new this.T.Vector3());
            if (this.paseK !== k) { this.paseK = k; this.paseDe = null; const so = this.o[sv]?.obj; if (so && this.juezLanza) this.juezLanza(so.getWorldPosition(this.paseW ||= new this.T.Vector3())); }
            if (jm) { grp.worldToLocal(jm);
              if (g.phaseT < PASE.suelta) v.copy(jm);
              else { const a = this.paseDe ||= jm.clone(), q = Math.min(1, (g.phaseT - PASE.suelta) / PASE.vuelo);
                v.set(a.x + (v.x - a.x) * q, a.y + (v.y - a.y) * q + 4 * PASE.arco * q * (1 - q), a.z + (v.z - a.z) * q); } } }
          // (los dos botes de antes del saque: de la mano al suelo, deprisa, y de vuelta a la mano; suena el bote, flojito)
          const rito = g.phase === 'serveWait' && !g.runUp && this.conRito(sv) && g.listoT != null ? riteSaque(g.phaseT - g.listoT) : null;
          if (rito) { const r = this.radioBola(esc), h = Math.pow(Math.abs(1 - 2 * rito.u), 0.8);
            const k = `${g.score?.you}-${g.score?.rival}-${Math.floor((g.phaseT - g.listoT) / RITO_SAQUE.ciclo)}-${rito.i}`, sb = this.boteSitio(sv, v, r, k);
            v.x = sb.x + (v.x - sb.x) * h; v.z = sb.z + (v.z - sb.z) * h; v.y = r + (v.y - r) * h;   // (delante del pie, como en el ritual: boteSitio)
            if (rito.u >= 0.5 && this.boteRito !== k) { this.boteRito = k; if (!this.callada) this.audio.floor(0.35); } }
          C.ball.position.copy(v); C.shadow.position.set(v.x, 0.012, v.z);
          this.bolaEn = prep || (g.phase === 'serveWait' && g.pase > 0 && g.phaseT < g.pase) ? null : rito ? 'bote' : 'mano';
        }
        // (y sin estela mientras la lleva y la bota: la estela es del pelotazo)
        C.rastro.quita();
      }
      // (junto al cuerpo, la pelota a su tamaño; crece al de siempre según sale del saque, que de lejos hay que verla)
      else if (!this.replay && g.phase === 'rally' && g.rally?.serve && g.rally.hits === 1 && g.phaseT < 0.3) esc = EN_MANO + (1 - EN_MANO) * (g.phaseT / 0.3);
      // (la recogida de entre tantos, sin cortes de plano: mengua al final del tanto y crece en la mano al empezar la espera del saque)
      if (this.bolaRecoge) { if (g.phase === 'point') esc *= Math.max(0.05, 1 - recoge); else if (g.phase === 'serveWait') { const k = Math.min(1, g.phaseT / 0.3); esc *= 0.05 + 0.95 * k * k * (3 - 2 * k); if (k >= 1) this.bolaRecoge = false; } else this.bolaRecoge = false; }
      if (esc !== 1 || this.escSaque) { C.ball.scale.setScalar(esc); this.escSaque = esc !== 1; } }
    this.bolaDeLaMano(C, grp);
    // y ninguna mano atraviesa la pelota, nunca: la red final, con todos ya colocados
    this.fueraDeManos(C);
    // (durante la llegada, la cámara es la del vuelo; si pasa por detrás del rebote, el rebote se deja ver a través)
    // (el vuelo de dron de la intro del frontón, game/introDron.js: dronCam da dónde está, a dónde mira y la apertura, en
    // las medidas de la cancha)
    if (this.flying && this.dronCam) try { const [p, l, fov] = this.dronCam(); this.cam.position.copy(grp.localToWorld(this.v3.set(p[0], p[1], p[2]))); this.cam.lookAt(grp.localToWorld(new T.Vector3(l[0], l[1], l[2])));
      if (Math.abs(this.cam.fov - fov) > 0.01) { this.cam.fov = fov; this.cam.updateProjectionMatrix(); }
      this.dronPuesta = (this.dronPuesta || 0) + 1;   // (la cámara del vuelo ya manda: game/llegadas.js quita el velo cuando la hay)
    } catch (e) { console.warn('intro', e); this.dronCam = null; }
    if (this.flying) { C.detrasDelRebote?.(this.cam, true); return; }
    // en primera persona (con la cámara): mientras se juega, en tus ojos; en los cortes del tanto, la llegada, el sorteo, la
    // presentación y las repeticiones, la de siempre
    if (this.camaraFP(dt, grp, C)) return;
    // cámara detrás del jugador, mirando al frontis
    const you = g.players.you, portrait = VENTANA.w < VENTANA.h;
    // en vertical (móvil) algo más cerca que antes: los pelotaris se ven más grandes y con su detalle
    // (en horizontal, a 7 m y 4 de alto: el pelotari sale una cuarta parte más grande que antes, a 8,8 m, y más arriba,
    // fuera de los botones; el frontis entero se sigue viendo)
    // si el rival está más al fondo que tú (le mandas la pelota atrás), la cámara retrocede y se eleva hasta verlo a él
    // también: antes se quedaba detrás de ti y no se veía cómo ni hacia dónde golpeaba
    // por parejas, lo mismo con tu compañero: si juegas de delantero, el zaguero golpea a tu espalda y antes su golpe no
    // se veía. Se mira quién va a golpear (de los dos equipos) y, si está más atrás que tú, la cámara lo coge también
    const turn = g.phase === 'rally' ? g.rally?.turn : null;   // (solo en el peloteo: al sacar se queda contigo)
    const tkId = turn ? (g.pairs ? g.takerOf(turn) || (turn === 'rival' ? 'rival' : null) : turn) : null;
    const rv = tkId && tkId !== 'you' ? g.players[tkId] : null, behind = rv && Number.isFinite(rv.z) ? Math.max(0, rv.z - you.z) : 0;
    // (CALMA, 5 dic 2026; el autor: «el movimiento de la cámara durante el juego no me termina de gustar… a veces limita el
    // juego… está mejor la que teníamos, mejorando esa vista dinámica». La misma cámara, detrás de ti, pero sin los vaivenes:
    // al irse el rival al fondo, al irse la pelota larga, con el peloteo largo y con cada golpe fuerte se movía, subía y abría
    // a la vez, y tu pelotari cambiaba de tamaño y de sitio en la pantalla. Ahora cada uno de esos movimientos es más corto y
    // más suave, sin el golpe de zum ni la inclinación con cada pelotazo; sigue la pelota de lado, y el plano del rebote se
    // queda: CALMA)
    const cz = you.z + behind, cx = behind > 0.5 ? you.x * 0.6 + rv.x * 0.4 : you.x, up = Math.min(CALMA.subeMax, behind * CALMA.sube) + (g.pairs ? 0.8 : 0);
    // cámara de retransmisión: alta y por detrás, como en la tele (se ve la cancha entera con sus rayas, los dos pelotaris
    // y el frontis), y sigue al jugador con suavidad. En el frontón cubierto no pasa del rebote: si tú estás muy atrás,
    // sube en vez de retroceder. Algo más cerca y más baja que antes (en horizontal, a 7,6 m y 5,2 de alto, antes a 8,6 y
    // 6; en vertical, a 9,4 y 6,6, antes a 10,5 y 7,4): el autor, 17 de noviembre de 2026, veía al pelotari muy pequeño
    // frente al frontón. Sale una quinta parte más grande y los pies, a la misma altura de la pantalla
    // (las medidas de la cámara de juego, en un solo sitio, CAM_JUEGO; window.__camVar las cambia para probar otras)
    const CJ = { ...CAM_JUEGO, ...(this.nuevoDe('you') ? CAM_NUEVO : {}), ...(window.__camVar || {}) };
    const lp = portrait ? [cx * 0.3 + CJ.ladoP, CJ.altoP + up, cz + CJ.atrasP + behind * 0.12] : [cx * 0.32 + CJ.lado, CJ.alto + up * 0.7, cz + CJ.atras + behind * 0.12];
    const ll = portrait ? [cx * 0.18, CJ.miraP, cz - CJ.lejosP] : [cx * 0.2, CJ.mira, cz - CJ.lejos];
    // tu pelotari corre hacia el fondo (hacia la cámara) a por la pelota larga: la cámara se le adelanta. Con el seguimiento
    // suave de siempre iba por detrás de él (a 9 m/s, casi dos metros): se le echaba encima, el pelotari bajaba al borde
    // de la pantalla y el golpe no se veía. Ahora retrocede por delante de él y sube un poco, tanto más cuanto más corre
    // (huyeK: su velocidad hacia el fondo, que sube enseguida y se apaga despacio, para que el golpe se vea con sitio)
    { const vz = g.phase === 'rally' && Number.isFinite(you.vz) ? Math.max(0, you.vz) : 0, h0 = this.huyeK || 0;
      this.huyeK = h0 + (vz - h0) * Math.min(1, dt * (vz > h0 ? 10 : 2.5)); }
    const huye = this.huyeK;
    lp[2] += huye * 0.34; ll[2] += huye * 0.2;
    // (AL FONDO, LA ACCIÓN MÁS CERCA —21 dic 2026, noche; el autor: «la visión de cámara… esta que está ahora no me termina de encajar del
    // todo. La que estaba antes me gustaba mucho más», «la de mientras juegas»—. La cámara de juego es la misma desde el 12 dic, pero desde
    // que el frontón mide 36 m —19 dic— los tantos se juegan más atrás: tu pelotari pasa de los 18-20 m del frontis a 26-30 y, con la cámara
    // siempre detrás, el frontis se veía hasta un 25 % más pequeño y quedaba mucho suelo vacío. Ahora, cuanto más al fondo juegas —de 18 a
    // 30 m—, la cámara se acerca un metro, cierra el plano —5° de zum— y mira un poco más abajo para que tu pelotari no baje al borde)
    { const h = /^(rally|serve)/.test(g.phase) && !this.tour ? Math.max(0, Math.min(1, (you.z - 18) / 12)) : 0, h0 = this.hondoK || 0;
      this.hondoK = h0 + (h - h0) * Math.min(1, dt * 1.2); }
    lp[2] -= this.hondoK * 1.0; ll[1] -= this.hondoK * 1.3;
    // la pelota larga: si va hacia el rebote, por detrás de ti, la cámara retrocede y sube hasta verla llegar (y al
    // pelotari que va a por ella); antes se quedaba detrás de ti y la pelota se perdía por arriba
    if (g.phase === 'rally' && !this.tour) {
      const B = g.ball, bz = Number.isFinite(B.p.z) ? B.p.z + Math.max(0, B.v?.z || 0) * 0.3 : you.z;
      const largo = Math.max(0, Math.min(1, (bz - you.z - 2) / 10)) * Math.max(0, Math.min(1, (bz - 16) / 10));
      this.largoK = (this.largoK || 0) + (largo - (this.largoK || 0)) * Math.min(1, dt * (largo > (this.largoK || 0) ? 6 : 3));   // (hacia atrás, el doble de rápido: la pelota larga no espera)
    } else this.largoK = (this.largoK || 0) * Math.max(0, 1 - dt * 2);
    // y con un peloteo largo, poco a poco un plano más abierto, como en la tele cuando el tanto se alarga
    const abre = this.camDyn ? Math.max(0, Math.min(1, ((this.rallyN || 0) - 5) / 6)) * (g.phase === 'rally' ? 1 : 0) : 0;
    this.abreK = (this.abreK || 0) + (abre - (this.abreK || 0)) * Math.min(1, dt * 1.5);
    { const L2 = this.largoK * CALMA.largo, A2 = this.abreK * CALMA.abre; lp[2] += L2 * 7 + A2 * 2.5; lp[1] += A2 * 1.6; ll[2] += L2 * 7; }   // (retrocede, sin subir ni mirar al suelo: el autor, 22 dic 2026)
    // los cambios de plano (con la cámara dinámica): tras cada tanto, mientras se canta, un plano distinto del de juego,
    // uno cada vez: desde la contracancha a la altura de la grada, desde el frontis de cara a los pelotaris o desde lo
    // alto. Es un corte de verdad (sin deslizar), y al sacar se vuelve de golpe al de juego
    // (y más: el ganador de cerca, de frente, y la grada que aplaude; en el último tanto, una vuelta lenta alrededor del
    // que gana. Y al sacar el rival, un plano a su lado mientras corre a sacar, como en la tele; al botarla, el de juego)
    const corte = this.camDyn && !this.tour && g.phase === 'point' && g.phaseT > 0.35;
    // (el plano de dron de la grada se acabó, o el tanto ya no está en pausa: fuera su marca, vuelven los mandos)
    if (this.dronOn && !(corte && this.dron && this.t < this.dron.t0 + this.dron.dur)) { this.dronOn = false; this.camInit = false; this.hud.root.classList.remove('dron'); }
    // (entre dos personas, no —28 dic 2026—: la máquina saca en un par de segundos, pero un amigo puede tardar lo que quiera, y mientras tanto el que resta no se
    // veía ni podía colocarse; y con los dos en la misma pantalla, el segundo sacaba viéndose de frente, sin ver el frontis. tools/prueba-amigo.mjs, A4)
    const saqueRv = this.camDyn && !this.tour && !this.dos && g.phase === 'serveWait' && g.side(g.serverP()) === 'rival' && g.phaseT > 0.15 && g.mode === 'match';
    // (EL RITUAL, DE CERCA. El autor, 8 dic 2026: «ampliar la cámara cuando el rival está peloteando la pelota antes de dárnosla a
    // nosotros para el saque, que se vea ese movimiento. Y luego ya iniciamos el saque». Cuando sacas tú y el rival, que ha perdido
    // el tanto, bota la pelota y te la pasa —ritoInfo, game.js RITO_PIERDE—: un plano a su lado, de tres cuartos y por delante, a
    // la altura de la cintura, mientras la lleva y la bota; en el pase, la cámara la sigue hasta ti; y al recogerla, con un corte,
    // la cámara de juego para sacar)
    const RPc = !saqueRv && this.camDyn && !this.tour && g.mode === 'match' ? this.ritoInfo() : null;
    // (solo cuando ya está en su sitio y empieza: antes la cámara se iba a su sitio mientras él aún volvía andando, y unos segundos se veía la
    // pared vacía hasta que entraba por un lado)
    const ritoRv = !!RPc && RPc.listo && !this.dos && g.side(RPc.sv) === 'you' && g.side(RPc.quien) === 'rival' && RPc.r.fase !== 'recibido' && !!g.players[RPc.quien];
    if (ritoRv) {
      const Q = g.players[RPc.quien], Y = g.players[RPc.sv] || Q, q = RPc.r.fase === 'pasa' ? Math.min(1, RPc.r.q) : 0, e = q * q * (3 - 2 * q);
      const fx = Q.x + (Y.x - Q.x) * e * 0.55, fz = Q.z + (Y.z - Q.z) * e * 0.55;
      lp[0] = Math.min(COURT.W / 2 + 1.0, fx + 2.3 + e * 0.8); lp[1] = 1.4 + e * 0.35; lp[2] = fz - 2.5 + e * 1.6;
      ll[0] = fx; ll[1] = 0.85 + e * 0.25; ll[2] = fz;
    }
    if (ritoRv !== !!this.ritoCamOn) { this.ritoCamOn = ritoRv; this.camInit = false; }
    if (corte) {
      const rv0 = g.players.rival || you, mid = Math.max(4, Math.min(COURT.L, (you.z + rv0.z) / 2)), co = COURT.W / 2 + (C.contra || 2.6);
      const Wn = g.players[this.lastWin] || you, cw = [[Wn.x + 1.4, 1.65, Wn.z - 3.4], [Wn.x, 1.35, Wn.z]];
      // (y dos más: el que pierde, de cerca, cabizbajo; y desde el suelo junto al frontis, con el ganador recortado contra la grada)
      // (la grada que aplaude, desde la cámara de pie de cancha: en la contracancha junto al frontis, mirando a lo largo de
      // la grada. Antes, desde dentro de la cancha, pegada a la pared izquierda: «las cámaras no se ponen ahí»)
      const Ls = g.players[this.lastWin === 'you' ? 'rival' : 'you'] || rv0, cl2 = [[Ls.x - 1.3, 1.5, Ls.z - 3.1], [Ls.x, 1.25, Ls.z]], bajo = [[Wn.x * 0.4 - 0.8, 0.55, Math.max(1.6, Wn.z - 7.5)], [Wn.x, 1.5, Wn.z]];
      // (sin el de la grada que aplaude desde la contracancha: de cerca, el público se ve mal; noche del 20 de noviembre)
      // (y el de la tele, de lado y alto desde la grada, con la cancha a lo largo: TELE)
      const tele = [[co + TELE.lado, Math.min(TELE.alto, (C.camTecho ?? Infinity) - 0.4), Math.max(8.5, Math.min(COURT.L - 5, mid)) + TELE.adelanta], [-COURT.W * 0.14, 0.5, Math.max(8.5, Math.min(COURT.L - 5, mid)) - 0.6]];
      // (el último, desde lo alto mirando al suelo, ya no —16 dic 2026: solo se veía el suelo gris, como una pared lisa—: el alto del frontis)
      const planos = [tele, [[co - 0.4, 3.4, mid + 4], [-1.5, 1.3, mid - 1]], cw, [[1.2, 1.5, 3.2], [(you.x + rv0.x) / 2, 1.4, mid + 1]], cl2, bajo, [[1.2, Math.min(9.6, (C.camTecho ?? Infinity) - 0.4), 0.7], [(you.x + rv0.x) * 0.3, 1.0, Math.max(9, mid + 1)]]];
      // (corteN: por qué plano de corte se va. Antes se llevaba en this.plano, que desde que la cámara se elige es su nombre
      // («general», «fija», «detras»): la cuenta daba NaN, no había plano y el partido se cerraba al acabar el primer tanto)
      const nPl = (this.corteN || 0) % planos.length;
      let [cp, cl] = planos[nPl];
      // (ningún plano se queda clavado: la cámara se acerca despacio a lo que mira y se desliza un poco de lado, como una
      // cámara de televisión sobre su carro; el de la grada, una panorámica lenta)
      { const u = Math.min(6, Math.max(0, g.phaseT - 0.35)), dx = cl[0] - cp[0], dy = cl[1] - cp[1], dz = cl[2] - cp[2], d = Math.hypot(dx, dy, dz) || 1, av = Math.min(0.32 * u, d * 0.3), ld = (nPl % 2 ? 1 : -1) * 0.14 * u;
        cp = [cp[0] + dx / d * av + dz / d * ld, cp[1] + dy / d * av * 0.5, cp[2] + dz / d * av - dx / d * ld];
      }
      if (this.lastFinal) { const a = (this.t - (this.planoT || 0)) * 0.55; cp = [Wn.x + Math.sin(a) * 4.2, 2 + Math.sin(a * 0.5) * 0.4, Wn.z - Math.cos(a) * 4.2]; cl = [Wn.x, 1.3, Wn.z]; }
      // (el dron de la grada, tras un buen tanto: dronGrada. Entra y sale con un corte)
      { const dr = this.dron && this.t >= this.dron.t0 && this.t < this.dron.t0 + this.dron.dur ? this.planoDron((this.t - this.dron.t0) / this.dron.dur) : null;
        if (dr) { cp = dr.p; cl = dr.l; }
        this.dronFov = dr ? dr.fov : 0;
        if (!!dr !== !!this.dronOn || (dr && dr.n !== this.dronPl)) { this.dronOn = !!dr; this.dronPl = dr?.n || 0; this.camInit = false; this.hud.root.classList.toggle('dron', this.dronOn); } }
      lp[0] = cp[0]; lp[1] = cp[1]; lp[2] = cp[2]; ll[0] = cl[0]; ll[1] = cl[1]; ll[2] = cl[2];
    } else if (saqueRv) {
      const S = g.players[g.serverP()];
      // (el pelotari nuevo, ya en su sitio, bota la pelota y la recoge: entonces, de frente y de cerca, como el primer plano
      // del que va a sacar en la tele; al echar a correr, el de su lado. Con un corte entre uno y otro. 6 dic 2026)
      const pl = !g.runUp && g.listoT != null && this.conRito(g.serverP()) ? 1 : 2;
      if (pl !== this.saquePl) { this.saquePl = pl; this.camInit = false; }
      if (pl === 1) { lp[0] = Math.min(COURT.W / 2 + 0.8, S.x + 0.9); lp[1] = 1.45; lp[2] = S.z - 2.6; ll[0] = S.x + 0.1; ll[1] = 1.0; ll[2] = S.z; }
      else { lp[0] = Math.min(COURT.W / 2 + 1.2, S.x + 4.2); lp[1] = 1.7; lp[2] = S.z + 1.6; ll[0] = S.x - 0.6; ll[1] = 1.2; ll[2] = S.z - 3; }
    } else this.saquePl = 0;
    // la cámara fija clásica (Más opciones): alta, por detrás, centrada y quieta, como la tele de antes; se ve la cancha
    // entera y los dos pelotaris. Mientras se juega no se mueve ni corta; tras el tanto, los planos de siempre si la
    // dinámica está puesta
    // detrás de ti: a la altura del hombro de tu pelotari y algo a su derecha (para que no tape el frontis), mirando al
    // frontis y un poco hacia la pelota. Si la pelota se va al fondo, retrocede y sube un poco para verla llegar
    // (y en «Pelota en casa», siempre esta, algo más cerca: que se vean los brazos de tu pelotari, que son los tuyos)
    const casa = this.conCamara && !this.vistaFP;
    if ((this.plano === 'detras' || casa) && !this.tour && !corte && !saqueRv && !ritoRv && ['rally', 'serveWait', 'servePrep', 'point'].includes(g.phase)) {
      const B = g.ball, bx = Number.isFinite(B.p.x) ? Math.max(-COURT.W * 0.5, Math.min(COURT.W * 0.5, B.p.x)) : you.x, L2 = this.largoK || 0;
      lp[0] = you.x * 0.85 + (portrait ? 0.5 : 0.9); lp[1] = (portrait ? 3 : casa ? 2.15 : 2.35) + L2 * 0.5; lp[2] = you.z + (portrait ? 5.2 : casa ? 3.4 : 4) + L2 * 4 + huye * 0.3;   // (y se adelanta a ti si corres hacia el fondo, como el plano general)
      ll[0] = you.x * 0.45 + bx * 0.35; ll[1] = 1.7 + Math.max(0, Math.min(2.5, (B.p.y || 0) - 1.5)) * 0.2; ll[2] = you.z - 11 + L2 * 6 + huye * 0.2;
      this.detrasOn = true;
    } else this.detrasOn = false;
    if (this.camFija && !this.tour && !corte && !saqueRv && !ritoRv && ['rally', 'serveWait', 'servePrep', 'point'].includes(g.phase)) {
      const zf = Math.min(COURT.L + (portrait ? 2.6 : 1.4), COURT.REBOTE - 0.6);
      lp[0] = 1.2; lp[1] = portrait ? 13 : 10.5; lp[2] = zf; ll[0] = 0; ll[1] = 0.4; ll[2] = COURT.L * (portrait ? 0.42 : 0.5); this.fijaOn = true;
    } else this.fijaOn = false;
    const enPlano = !!(corte || saqueRv || ritoRv);   // (siempre verdadero o falso: con un null, la cámara se recolocaba en cada fotograma)
    if (enPlano !== !!this.enCorte) { this.enCorte = enPlano; this.camInit = false; }
    if (this.lastCorte && !corte) this.corteN = (this.corteN || 0) + 1;   // (el plano siguiente, en el tanto siguiente)
    this.lastCorte = corte;
    if (g.phase === 'intro') { const [p, l] = this.introCam(this.t - (this.t0 || 0)); lp[0] = p[0]; lp[1] = p[1]; lp[2] = p[2]; ll[0] = l[0]; ll[1] = l[1]; ll[2] = l[2]; }
    if (this.tossCam) { const [p, l] = this.tossCam(); lp[0] = p[0]; lp[1] = p[1]; lp[2] = p[2]; ll[0] = l[0]; ll[1] = l[1]; ll[2] = l[2]; }   // (el sorteo: la cámara junto a la chapa)
    { const F = this.finPl; if (F && this.t >= F.t) { this.finPl = null; setTimeout(F.sigue, 0); } }   // (finPartido2: el resultado)
    // (el descanso, desde la cancha y de frente a la nevera: a la izquierda tu botillero de pie y tu pelotari en su silla;
    // en medio la nevera; a la derecha el pelotari rival y su botillero, igual que los tuyos, como en un espejo (el autor,
    // 26 nov: «el botillero del rival tiene que estar en la misma posición que nuestro botillero… todo tiene que ser
    // coherente»). Con un corte al entrar y al salir. Las sillas miran siempre a la cancha, hacia -x, también en el
    // trinquete, dentro junto a su pared derecha)
    // (on y charla, siempre verdadero o falso: sin descanso, D es null y «on» salía null, distinto de false; así, en cada
    // fotograma se ponía y se quitaba la charla (sin marcador ni botones), se recolocaba la cámara de golpe y todo
    // parpadeaba y vibraba. Grabación del iPhone del autor, 26 nov 18:58: «estaba parpadeando todo… no podía jugar»)
    { const D = this.desc, S = this.sillas, on = !!(S?.you && D && D.dentro && !D.fuera && !this.replay), charla = on, lado = D?.lado === 'rival' && this.dosAqui ? 'rival' : 'you';
      // (sin los botones de juego mientras dura: en el descanso no se juega, y se transparentaban por la ventana de la charla)
      if (on !== !!this.descOn) { this.descOn = on; this.camInit = false; this.hud?.controls?.(!on); }
      // (mientras tu botillero te habla, el plano es de los dos, de tres cuartos desde el lado de la nevera: tu botillero de
      // perfil, hablándole, y tu pelotari de frente, con las caras en la mitad de arriba de la pantalla, porque abajo va la
      // ventana de la charla; el rival queda fuera, que en el borde salía cortado y enorme. El rótulo «Descanso» se va: la
      // ventana ya dice quién habla, y tapaba las caras)
      if (charla !== !!this.charlaOn) { this.charlaOn = charla; this.camInit = false; this.hud?.root?.classList.toggle('charla', charla);   // (mientras hablan, sin marcador ni botones encima: ui/sinCajas.css)
        if (D) D.oculto = charla ? (lado === 'you' ? 'rival' : 'you') : null;   // (y su botillero: game/fronton.js, mueveBotillero, que lo pone de pie después y lo volvía a encender)
        this.ocultaRival(charla, lado === 'you' ? 'rival' : 'you');
        if (charla && this.hud) { this.hud.callT = 0; this.hud.$('.pel-call')?.classList.remove('on'); if (!(this.hud.autorT > 0)) this.hud.root?.classList.remove('calling'); } }
      // (medido: así el rival, sentado a metro y medio, queda fuera por la derecha, y la nevera en el borde; las cabezas,
      // grandes, enteras por debajo del marcador; de cintura para abajo, detrás de la ventana)
      // (y desde el 26 nov, el plano de una conversación: los dos de perfil, uno frente al otro, con teleobjetivo (26°) para
      // que el fondo no se coma a los muñecos ni se cuele el rival, que se sienta a metro y medio; las cabezas, con aire por
      // arriba y en la mitad de arriba de la pantalla, encima de la ventana de lo que dice. Medido con sus cabezas al abrirse
      // la charla. El autor: «no me gusta el plano de los botilleros dando el consejo… no da la sensación de que estén
      // hablando, parece que el botillero está mucho más lejos». Por parejas, el mismo, desde el lado de la nevera: tú delante, tu compañero al lado y el botillero
      // frente a los dos; el de antes, el suyo, a 2 m de alto, le cortaba la cabeza al botillero)
      // (EL MISMO PLANO DE PRINCIPIO A FIN —29 dic 2026—: antes, primero el de los cuatro, con el botillero llegando de espaldas a la cámara y tapando a tu pelotari, y a los
      // dos segundos un corte a este. Mientras la pantalla está en negro se mide —cada uno acaba de aparecer en su sitio— y ya no se mueve. Entre dos personas, los dos que
      // salen son los de quien ha pedido el descanso)
      this.charlaFov = 0; if (!charla) this.charlaCam = null; else if (this.t - D.tDentro < DESC.fundido.negro) { this.charlaCam = null; this.camInit = false; }
      const CC = charla && S.pie?.[lado] ? (this.charlaCam ||= this.planoCharla(S, grp, lado)) : null;
      if (CC) { const t = Math.tan(CHARLA_FOV * Math.PI / 360), asp = Math.max(1, this.cam.aspect || 1.78), H = this.cam.aspect < 1 ? 3.5 : Math.max(2.5, Math.min(2.9, 5.2 / asp)), D = H / (2 * t);   // (de alto, unos 2,5-3 m: los dos de cuerpo entero, con aire alrededor, sin acercarse tanto; el autor, 26 nov, «no hace falta que se arrime tanto la cámara… se ve toda la imperfección de la malla»)
        const aire = Math.max(0.12, Math.min(0.2, 0.03 + 62 / (this.hud?.root?.clientHeight || 720))), ly = CC.top + aire * H - H / 2;   // (las cabezas, por debajo del marcador: con el móvil tumbado le tapaba la boina)
        lp[0] = CC.mx + CC.dx * D; lp[1] = ly + 0.08; lp[2] = CC.mz + CC.dz * D; ll[0] = CC.mx; ll[1] = ly; ll[2] = CC.mz; this.charlaFov = CHARLA_FOV; }
      else if (charla) { const t = Math.tan(this.cam.fov * Math.PI / 360), R = 1.0 / t, cz = S[lado].z + (lado === 'you' ? -0.45 : 0.45), tx = S.x - 0.3;
        lp[0] = tx - 0.6 * R; lp[1] = 1.02; lp[2] = cz + (lado === 'you' ? 0.8 : -0.8) * R; ll[0] = tx; ll[1] = 1.02; ll[2] = cz; }
    }
    // (la salida de los pelotaris: sus dos planos, con un corte entre uno y otro)
    { const pl = this.entra?.go ? (this.entra.salu ? 2 : 1) : 0; if (pl !== (this.entraPl || 0)) { this.entraPl = pl; this.camInit = false; }
      if (pl) { const [p, l] = this.camEntrada(); lp[0] = p[0]; lp[1] = p[1]; lp[2] = p[2]; ll[0] = l[0]; ll[1] = l[1]; ll[2] = l[2]; } }
    // (LA CHARLA ENTRE TANTOS con tu botillero junto a la raya —game/fronton.js, charlaBotillero—: mientras te habla, el plano de
    // los dos, desde dentro de la cancha y algo hacia el fondo, como el de la charla del descanso; con un corte al entrar y otro
    // al salir. Antes y después, la cámara de siempre, que en el saque enfoca al que saca y la charla se quedaba fuera)
    { const C = this.charla, on = !!(C && C.who === 'you' && C.llego && !C.suelta && !this.replay && !this.desc);
      if (on !== !!this.charlaTOn) { this.charlaTOn = on; this.camInit = false; }
      // (el botillero, en su sitio junto a la raya, el que le dio fronton.js —bx—, con la cabeza a 1,6 m: la cabeza de su figura,
      // cabezaBot, a veces salía a casi 200 m —un hueso que no era el suyo— y la cámara se iba contra una pared)
      if (on) { const T = this.T, b = new T.Vector3(C.bx ?? COURT.W / 2 + 0.42, 1.6, C.z);
        const top = Math.max(1.75, b.y) + 0.4, mx = (C.fx + b.x) / 2, mz = (C.fz + b.z) / 2, an = 0.62, dx = -Math.cos(an), dz = Math.sin(an);
        const t = Math.tan(CHARLA_FOV * Math.PI / 360), asp = Math.max(1, this.cam.aspect || 1.78), H = Math.max(2.5, Math.min(2.9, 5.2 / asp)), D = H / (2 * t), ly = top + 0.12 * H - H / 2;
        lp[0] = mx + dx * D; lp[1] = ly + 0.08; lp[2] = mz + dz * D; ll[0] = mx; ll[1] = ly; ll[2] = mz; this.charlaFov = CHARLA_FOV; } }
    if (this.tour) { const [cp, cl] = this.tourCams[this.tour.i]; lp[0] = cp[0]; lp[1] = cp[1]; lp[2] = cp[2]; ll[0] = cl[0]; ll[1] = cl[1]; ll[2] = cl[2]; this.tourMat.opacity = 0.45 + 0.3 * Math.sin(this.t * 4); }   // (parpadea: se ve que está resaltada)
    // cámara dinámica (se puede quitar en Más opciones): sigue un poco la pelota de lado, se acerca con cada golpe fuerte
    // y se inclina apenas hacia donde va. Todo suave y pequeño, para dar vida sin perder de vista la cancha ni la pelota
    let dyn = 0;
    if (this.camDyn && !this.camFija && !this.detrasOn && !this.tour && !this.charlaTOn && (g.phase === 'rally' || g.phase === 'serveWait' || g.phase === 'servePrep')) {
      const B = g.ball, bx = Math.max(-COURT.W * 0.5, Math.min(COURT.W * 0.5, B.p.x)), kk = this.kick || 0;
      ll[0] += (bx - ll[0]) * CALMA.ladoMira; lp[0] += (bx - lp[0]) * CALMA.ladoCam;
      ll[1] += Math.max(0, Math.min(2, B.p.y - 1.5)) * 0.15;
      lp[2] -= kk * 1.1 * CALMA.golpe; lp[1] -= kk * 0.35 * CALMA.golpe;
      dyn = kk * CALMA.golpe; this.roll += ((Math.max(-1, Math.min(1, -(B.v?.x || 0) / 14)) * 0.018 * CALMA.inclina) - this.roll) * Math.min(1, dt * 3);
    } else this.roll += (0 - this.roll) * Math.min(1, dt * 4);
    if (this.kick > 0) this.kick = Math.max(0, this.kick - dt * 2.2);
    const juego = !enPlano && !this.fijaOn && !this.tour && !this.tossCam && !this.entraPl && !this.charlaTOn && ['rally', 'serveWait', 'servePrep', 'point'].includes(g.phase);
    this.cabe(lp, ll, juego);
    // (los planos de juego: tu pelotari, o el que va a golpear si está más al fondo, siempre en cuadro: encuadra)
    // (zP: a qué fondo está el que hay que ver; en el plano de detrás, siempre tú)
    // (borde: en el plano general, 0,8: justo por debajo de donde ya caen sus pies en el plano de siempre, que así no cambia)
    const borde = this.detrasOn ? 0.9 : 0.8, zP = this.detrasOn ? you.z : cz; let cerca = 0, dT = 0, falta = 0;
    if (juego) { dT = this.encuadra(lp, ll, zP, this.cam.fov, borde); falta = this.faltaFov; cerca = this.detrasOn ? Math.max(0, Math.min(1, (3.6 - dT) / 1.2)) : Math.max(0, Math.min(1, (6.8 - dT) / 3.4)); }
    this.cercaK = (this.cercaK || 0) + (cerca - (this.cercaK || 0)) * Math.min(1, dt * 4);
    // LA CÁMARA DEL REBOTE (19 de noviembre de 2026; el autor: «la cámara debería cambiar para ver cómo la pelota llega hasta
    // el final o al rebote para poder golpear la pelota… que se pueda golpear y seguir jugando»). Cuando la pelota que te
    // toca devolver se va al fondo (va a botar en los dos últimos cuadros, ya ha botado allí o vuelve del rebote), la cámara
    // pasa detrás de la pared de atrás, que entonces no se pinta (queda su pie, un bordillo), y mira la cancha desde allí, algo alta: se ve la pelota botar, dar en el rebote y volver, a tu pelotari
    // esperándola y el frontis al fondo. Arriba en la pantalla sigue estando el frontis, así que la palanca va igual. En
    // cuanto golpeas (o se acaba el tanto), vuelve a su sitio. Antes la cámara se quedaba delante del rebote, mirando al
    // frontis: la pelota pasaba por encima, daba en la pared a su espalda y volvía de golpe, sin tiempo de verla.
    // (fondoK: de 0 a 1, cuánto se ha ido la cámara al rebote; en la plaza libre, sin rebote, no; con la cámara fija, tampoco)
    { let fondo = 0; const R = g.rally, B = g.ball;
      if (g.phase === 'rally' && R?.front && !this.tour && !this.fijaOn && !enPlano && C.rebMeshes?.length && R.turn === (g.side ? g.side('you') : 'you') && Number.isFinite(B.p.z)) {
        const va = R.rebote || (R.bounces >= 1 && B.p.z > 25.5) || (R.bounces < 1 && g.deepShot?.());
        fondo = va || (this.fondoK > 0.3 && B.p.z > 14) ? 1 : 0; }
      this.fondoK = (this.fondoK || 0) + (fondo - (this.fondoK || 0)) * Math.min(1, dt * (fondo ? 3.2 : 2.4));
      if (this.fondoK > 0.002) {
        const zr = COURT.REBOTE, bx = Math.max(-COURT.W / 2, Math.min(COURT.W / 2, B.p.x || 0)), px = Number.isFinite(you.x) ? you.x : 0;
        let fz = zr + (portrait ? 5.6 : 4.4), fy = portrait ? 7.2 : 6; const tope = C.camZRebote ?? Infinity;
        if (fz > tope) { fy += (fz - tope) * 0.5; fz = tope; }   // (en el Labrit no cabe tan atrás: algo más alta)
        // (con la misma regla que el plano de juego: baja, detrás del que esté más al fondo —tú o la pelota—, y con el frontis a la vista; antes, a 6 m
        // de alto y mirando a 12 m, solo se veía suelo. El campo, algo más abierto: fov)
        const zB = Math.max(Number.isFinite(you.z) ? you.z : 0, Math.min(zr - 0.8, Number.isFinite(B.p.z) ? B.p.z : 0));
        const fp = [px * 0.3 + bx * 0.1 + (portrait ? 0.4 : 0.6), Math.min(fy, C.camTecho ?? Infinity), fz], fl = [px * 0.25 + bx * 0.1, CJ.mira, fz - 14];
        this.encuadra(fp, fl, zB, this.cam.fov, 0.86); falta = Math.max(falta * (1 - this.fondoK), this.faltaFov * this.fondoK);
        const f = this.fondoK, e = f * f * (3 - 2 * f);
        for (let i = 0; i < 3; i++) { lp[i] += (fp[i] - lp[i]) * e; ll[i] += (fl[i] - ll[i]) * e; }
      } }
    const wp = this.v3.set(lp[0], lp[1], lp[2]); grp.localToWorld(wp);
    const wl = new T.Vector3(ll[0], ll[1], ll[2]); grp.localToWorld(wl);
    if (!this.camInit || this.tossCam) { this.camPos.copy(wp); this.camLook.copy(wl); this.camInit = true; }   // (con la chapa, sin retraso: ya va suave)
    const k = 1 - Math.exp(-CALMA.sigue * dt);
    this.camPos.lerp(wp, k); this.camLook.lerp(wl, k);
    // (y con la cámara donde ha quedado en este fotograma, que va con su retraso: lo mismo, mirando más abajo si hace
    // falta. Solo cuando ya está casi en su sitio, a menos de dos metros de donde va: mientras vuela de un sitio a otro
    // (del que saca al que resta, que está al fondo) pasa por encima de los pelotaris, y ahí no hay encuadre que valga:
    // se ponía a mirar al suelo un momento. Es continuo: no da saltos)
    if (juego && (this.fondoK || 0) < 0.05) { const a = grp.worldToLocal(wp.copy(this.camPos)), b = grp.worldToLocal(wl.copy(this.camLook)), pa = [a.x, a.y, a.z], pb = [b.x, b.y, b.z], y0 = pb[1];
      const w = Math.max(0, Math.min(1, 1 - (Math.abs(pa[2] - zP - dT) - 0.8) / 1.2));
      if (w > 0) { this.encuadra(pa, pb, zP, this.cam.fov, Math.min(0.93, borde + 0.08), false);
        if (pb[1] !== y0) { b.y = y0 + (pb[1] - y0) * w; this.camLook.copy(grp.localToWorld(b)); } } }
    this.cam.position.copy(this.camPos);
    if (this.shake > 0) { this.shake -= dt; this.cam.position.x += (Math.random() - 0.5) * this.shake * 0.25; this.cam.position.y += (Math.random() - 0.5) * this.shake * 0.25; }
    this.cam.lookAt(this.camLook);
    this.camPuesta = (this.camPuesta || 0) + 1;   // (la cámara del partido ya manda: game/llegadas.js quita el velo cuando la hay)
    if (this.roll) this.cam.rotateZ(this.roll);
    // el rebote, fuera si la cámara queda detrás de él (si no, taparía la cancha); y entero en cuanto está delante (court.js)
    C.detrasDelRebote?.(this.cam);
    this.fovK = (this.fovK || 0) + (dyn - (this.fovK || 0)) * Math.min(1, dt * 10);
    this.abreF = Math.max(0, Math.min(14, (this.abreF || 0) + (falta * 4 - (this.abreF || 0) * 0.6) * Math.min(0.1, dt)));   // (lo que falta para que quepan tus pies y el frontis: encuadra)
    { const sp = this.camDyn && !this.fijaOn && g.players.you?.sprint ? 1 : 0; this.sprintK = (this.sprintK || 0) + (sp - (this.sprintK || 0)) * Math.min(1, dt * (sp ? 4 : 6)); }   // (al esprintar, el plano se abre un poco: se nota la arrancada)
    const CJf = { ...CAM_JUEGO, ...(this.nuevoDe('you') ? CAM_NUEVO : {}), ...(window.__camVar || {}) };
    let fov = (this.enCorte && CJf.fovPlano ? (portrait ? CJf.fovPlanoP : CJf.fovPlano) : portrait ? CJf.fovP : CJf.fov) + (g.pairs ? 4 : 0) - this.fovK * 3 - (this.hondoK || 0) * 5 * (this.enCorte || this.fijaOn || this.detrasOn ? 0 : 1) + (this.largoK || 0) * 6 * CALMA.largo + (this.enCorte ? 4 : 0) + (this.fijaOn ? 6 : 0) + (this.detrasOn ? 8 : 0) + (this.sprintK || 0) * 3.5 * CALMA.esprint + (this.cercaK || 0) * (this.detrasOn ? 6 : 10) * (1 - (this.fondoK || 0)) + (this.fondoK || 0) * (this.detrasOn ? 0 : 8) + (this.enCorte || this.fijaOn ? 0 : this.abreF || 0);   // (por parejas, algo más abierta: cuatro pelotaris en la cancha; y con el pelotari cerca de la cámara porque no cabe más atrás, también: cercaK)
    if (this.dronOn && this.dronFov) fov = this.dronFov;   // (los planos de la grada: teleobjetivo, planoDron)
    if (this.charlaFov) fov = this.charlaFov;
    if (Math.abs(this.cam.fov - fov) > 0.01) { this.cam.fov = fov; this.cam.updateProjectionMatrix(); }
  }
  // el plano de la charla del descanso: las dos cabezas (la de tu pelotari, sentado, y la de tu botillero, de pie), en las
  // medidas de la cancha; hacia dónde se pone la cámara (de perfil a los dos, desde la cancha, girada un poco hacia la cara
  // del botillero) y a qué altura queda lo más alto de las cabezas. Sin las figuras, con sus sitios y alturas de siempre
  planoCharla(S, grp, lado = 'you') {
    const T = this.T, hb = this.cabezaBot(lado, true), silla = S[lado], pie = S.pie[lado]; let hd = null;
    this.o[lado]?.obj?.traverse(x => { if (!hd && x.isBone && /(^|[^A-Za-z]|mixamorig)Head$/.test(x.name)) hd = x; });
    let a = hd ? grp.worldToLocal(hd.getWorldPosition(new T.Vector3())) : null;
    // (y lo mismo con la de tu pelotari: si la charla empieza en el mismo fotograma en que salta a su silla, su cabeza aún estaba
    // donde jugaba —medido, a metro y medio de la silla— y la cámara se iba al otro lado, detrás de la primera fila de la grada,
    // con dos espaldas de vecinos tapando a los dos; 14 dic 2026)
    if (!a || Math.hypot(a.x - silla.x, a.z - silla.z) > 0.8 || Math.abs(a.y - 1.2) > 0.7) a = new T.Vector3(silla.x - 0.1, 1.24, silla.z);
    // (si su cabeza no está donde debe —a más de 3 m de su sitio de pie: la figura aún sin colocar, en el origen del mundo—, su
    // sitio: con ella, el plano se quedaba a medio camino, a 20 m, mirando al campo vacío)
    let b = hb ? grp.worldToLocal(hb.clone()) : null;
    // (y si aún viene andando —la charla se abre antes de que llegue—, también su sitio: con su cabeza a metro y pico, de camino, la
    // cámara se ponía de cara a la grada, detrás de la primera fila; 14 dic 2026. Antes valía cualquier sitio a menos de 3 m)
    if (!b || Math.hypot(b.x - pie.x, b.z - pie.z) > 0.6 || Math.abs(b.y - 1.1) > 1.5) b = new T.Vector3(pie.x + 0.05, ALTO_BOT, pie.z + 0.05);
    let ux = a.x - b.x, uz = a.z - b.z; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    // (de perfil a los dos, desde el lado contrario a la nevera: el botillero está delante de su pelotari, frente a
    // frente; girada un poco hacia la cara del botillero, que es el que habla. La otra pareja, que se sienta igual al otro
    // lado de la nevera, quedaba justo detrás, con sus caras pegadas a las suyas: mientras hablan no está, ocultaRival)
    let nx = -uz, nz = ux; const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    if (nx * (S.nevera.x - mx) + nz * (S.nevera.z - mz) > 0) { nx = -nx; nz = -nz; }
    const g = 0.3, dx = nx * Math.cos(g) + ux * Math.sin(g), dz = nz * Math.cos(g) + uz * Math.sin(g), dl = Math.hypot(dx, dz) || 1;
    if (this.game.pairs) { const s = lado === 'you' ? 1 : -1; return { mx, mz: mz - s * 0.2, dx: -0.6, dz: 0.8 * s, top: Math.max(a.y, b.y) + 0.42 }; }
    return { mx, mz, dx: dx / dl, dz: dz / dl, top: Math.max(a.y, b.y) + 0.42 };
  }
  // el pelotari rival y su botillero, fuera de la imagen (on) o de vuelta: mientras tu botillero te habla, en el plano de
  // los dos, quedaban justo detrás de vosotros
  ocultaRival(on, lado = 'rival') {
    for (const R of [this.o[lado], this.mateObjs?.[lado + 'Mate']]) { if (R?.obj) R.obj.visible = !on; if (R?.sombra) R.sombra.visible = !on; }
    let r = this.court?.group; while (r?.parent) r = r.parent;
    const b = r?.getObjectByName?.('botillero-' + lado); if (b) b.visible = !on;
  }
  // la cabeza del botillero de cada lado (game/fronton.js los pone en la escena con su nombre), en el mundo; o null
  // (ya: aunque se haya buscado hace un momento. El plano del descanso se compone una sola vez y, si el botillero acababa de llegar de la red, se quedaba sin su cabeza)
  cabezaBot(lado, ya = false) {
    const C = this._cabB ||= {};
    // (¿SIGUE EN LA CANCHA? —29 dic 2026—: con otro partido, u otro rival, viene otro botillero y el de antes se quita entero; su cabeza guardada seguía teniendo su cuello —un
    // hueso no se queda sin padre— y daba el sitio de una figura que ya no está: el plano del descanso salía más cerca y más alto. Se mira si cuelga de la escena)
    let R = this.court?.group; while (R?.parent) R = R.parent; let q = C[lado]; while (q?.parent) q = q.parent;
    if (!C[lado] || q !== R) { C[lado] = null; if (!ya && this.t - (C[lado + 'T'] ?? -9) < 2) return null; C[lado + 'T'] = this.t;   // (si aún no está, se vuelve a buscar cada 2 s)
      const r = R; let hd = null;
      // (de las cabezas que haya en su figura, la que está con él: alguna pieza suelta traía su propio esqueleto con otra «Head»
      // quieta lejos —medido, a casi 200 m— y la cámara de la charla se iba contra una pared. 8 dic 2026)
      const o = r?.getObjectByName?.('botillero-' + lado), V = this.T.Vector3, po = o ? o.getWorldPosition(new V()) : null, w = new V(); let mejor = Infinity;
      o?.traverse(x => { if (!x.isBone || !/(^|[^A-Za-z]|mixamorig)Head$/.test(x.name)) return; x.getWorldPosition(w); const d = Math.hypot(w.x - po.x, w.z - po.z); if (d < mejor) { mejor = d; hd = x; } });
      if (hd && mejor > 2) hd = null;
      C[lado] = hd; if (!hd) return null; }
    return C[lado].getWorldPosition(this._cabV ||= new this.T.Vector3());
  }
  // el radio de la pelota tal como se dibuja, en el mundo, a la escala esc (con sus costuras, que sobresalen un poco)
  // (¿lleva el cuerpo nuevo, el de 1,80 m con sus golpes y su estirada? glbChar.js)
  nuevoDe(who) { return !!(this.o?.[who] || this.mateObjs?.[who])?.rig?.char?.actions?.EstiradaR; }
  // (el saque como en la tele —los dos botes, la carrerilla, el pase del juez y el ritual del que ha perdido el tanto—: con cualquier
  // pelotari de cuerpo GLB, el nuevo de Herri Pilota y los de estilo explorador de Herrizherri; window.__ritoSoloNuevo, como antes)
  conRito(who) { const ch = (this.o?.[who] || this.mateObjs?.[who])?.rig?.char; return !!ch && (!window.__ritoSoloNuevo || !!ch.actions?.EstiradaR); }
  radioBola(esc = 1) { return COURT.BALL_R * 1.03 * esc * (this.escG ??= this.court.group.getWorldScale(new this.T.Vector3()).x); }
  // ninguna mano atraviesa la pelota: después de mover a todos, si la pelota que se dibuja queda dentro de la mano de algún
  // pelotari (o de los brazos de la vista en primera persona), se aparta lo justo hacia fuera. Solo lo que se ve: el juego
  // sigue con la pelota donde estaba, y la imagen siguiente se vuelve a poner en su sitio. glbChar.js, fueraDeManos
  fueraDeManos(C) {
    // (LA QUE LLEVA AGARRADA NO SE APARTA —22 dic 2026; el autor: «la pelota no la tiene agarrada con la mano… sale y entra»—: su sitio es entre los dedos.
    // Esta red es para la que vuela; con la mano cerrándose alrededor de la suya, la empujaba fuera hasta 17 cm y luego la dejaba volver)
    if (!C.ball.visible || this.bolaEn) return 0;
    // (con medio milímetro de margen —antes tres—: la pelota, pegada al taco; el autor: «no puede haber ningún milímetro de distancia»)
    const T = this.T, bw = C.ball.getWorldPosition(this._fb ||= new T.Vector3()), r = this.radioBola(C.ball.scale.x) + 0.0005;
    let s = 0;
    for (const w of this.game?.ids || []) {
      const ob = (this.o[w] || this.mateObjs?.[w])?.obj; if (!ob || !ob.visible) continue;
      const M = this.manosDe ||= new Map(); let c = M.get(ob);
      if (c === undefined) { c = null; ob.traverse(o => { if (!c && o.userData?.glbChar?.fueraDeManos) c = o.userData.glbChar; }); M.set(ob, c); }
      if (c) s += c.fueraDeManos(bw, r);
    }
    if (this.fp?.on) s += this.fp.fueraDeManos(bw, r);
    if (s > 0) C.ball.parent.worldToLocal(C.ball.position.copy(bw));
    return s;
  }
  // la vista en primera persona: true si está puesta ahora (y entonces la cámara ya está colocada)
  camaraFP(dt, grp, C) {
    const g = this.game, yo = this.o.you?.obj;
    const ok = this.conCamara && this.vistaFP && this.active && !this.replay && !this.tour && !this.tossCam && !this.entra?.go && !this.flying && ['rally', 'serveWait', 'servePrep'].includes(g?.phase);
    const sb = this.o.you?.sombra;
    if (!ok) { if (this.fp?.on) { this.fp.apaga(); if (yo) yo.visible = true; if (sb && this.sombraVis != null) sb.visible = this.sombraVis; C.ball.scale.setScalar(1); this.camInit = false; } return false; }
    const T = this.T;
    // (los brazos, los de tu pelotari: se copia de él; la camiseta, solo si no tiene esqueleto y hay que hacerle unos)
    if (!this.fp) this.fp = new PrimeraPersona(T, this.cam, { camiseta: this.cols.you === 'rojo' ? '#c62a3f' : '#2f52c4', avatar: yo });
    if (!this.fp.on) { this.ojoH ??= this.altoOjos(yo); this.fp.enciende(grp.parent || grp); if (yo) yo.visible = false; if (sb) { this.sombraVis = sb.visible; sb.visible = false; } }
    const you = g.players.you, B = g.ball.p, BV = g.ball.v || {}, portrait = VENTANA.w < VENTANA.h, W2 = COURT.W / 2;
    // los ojos: donde está tu pelotari, a su altura (el paso y la inclinación los pone primeraPersona.js)
    const ojo = grp.localToWorld(new T.Vector3(you.x, this.ojoH, you.z));
    // adónde mira: a la pelota, adelantándose un poco a su vuelo, mientras viene por delante o va al frontis; muy cerca, a
    // medias con el frontis (si no, la mirada daría un latigazo al pasar la pelota junto a ti). Si se va detrás de ti, al
    // rebote, al frontis, girado hacia su lado. Al sacar, al frontis
    let tx = you.x * 0.3, ty = 1.6, tz = 0;
    if (g.phase === 'rally' && Number.isFinite(B.z)) {
      const bx = B.x + (BV.x || 0) * 0.07, by = B.y + (BV.y || 0) * 0.07, bz = B.z + (BV.z || 0) * 0.07;
      if (bz < you.z - 0.3) {
        const dist = Math.hypot(bx - you.x, by - this.ojoH, bz - you.z), w = 0.35 + 0.6 * Math.max(0, Math.min(1, (dist - 1.2) / 2.5));
        const fx = you.x * 0.3, fy = 1.4, fz = Math.min(you.z - 8, 4);
        // (de alto, a medias: si no, con cada pelota alta la mirada se iba al cielo)
        tx = fx + (bx - fx) * w; ty = Math.min(3, fy + (by - fy) * w * 0.5); tz = fz + (bz - fz) * w;
      } else { tx = Math.max(-W2, Math.min(W2, bx)) * 0.9; ty = 1.5; tz = you.z - 7; }
    }
    const mira = grp.localToWorld(new T.Vector3(tx, ty, tz));
    // lo deprisa que vas y lo que vas de lado: para el paso, la inclinación y lo que se abre la vista
    const vel = Math.hypot(you.vx || 0, you.vz || 0) || you.speed || 0, lado = Math.max(-1, Math.min(1, (you.vx || 0) / 6));
    const saca = (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you' && Math.hypot(B.x - you.x, B.z - you.z) < 1.6;
    // (el campo de visión, por lo ancho de la pantalla: unos 90 grados de lado a lado. Con uno fijo, en el móvil en
    // horizontal, tan ancho, se veía como con ojo de pez)
    const asp = Math.max(0.3, VENTANA.w / Math.max(1, VENTANA.h)), fovFP = Math.max(46, Math.min(80, 2 * Math.atan(Math.tan(Math.PI / 4) / asp) * 180 / Math.PI));
    // (pega: si el golpe cuenta, la pelota viene y está ya cerca; solo entonces se ven las manos. bola: la pelota, para que
    // la mano que golpea vaya a ella y no la atraviese)
    const pega = this.cuerpo?.cuenta?.() && (saca || (g.phase === 'rally' && Math.hypot(B.x - you.x, B.z - you.z) < 4.5));
    this.fp.update(dt, { ojo, mira, vel, lado, cuerpo: this.cuerpo, st: this.recSt?.you, fov: fovFP, saca, pega, bola: C.ball.visible ? C.ball.getWorldPosition(new T.Vector3()) : null, bolaR: this.radioBola(C.ball.scale.x) });
    // al sacar tú, la pelota en tu mano (la de la vista; si no, flotaba donde estaría la mano del pelotari entero)
    if ((g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you' && Math.hypot(B.x - you.x, B.z - you.z) < 1.6 && B.y < 2.2) {
      const m = this.fp.mano('R', new T.Vector3(), this.radioBola(C.ball.scale.x) + 0.003); if (m) { C.ball.position.copy(grp.worldToLocal(m)); C.shadow.position.set(C.ball.position.x, 0.012, C.ball.position.z); }
    }
    // (la pelota se dibuja algo más grande que de verdad para que se vea en la cancha; pegada a los ojos, a su tamaño)
    { const dc = this.cam.position.distanceTo(C.ball.getWorldPosition(this.v3)); C.ball.scale.setScalar(Math.max(0.4, Math.min(1, dc / 1.4))); }
    this.fueraDeManos(C);   // (y tampoco dentro de tus manos de la vista: ya con su tamaño de esta imagen)
    this.camPos.copy(this.cam.position); this.camLook.copy(mira);
    C.detrasDelRebote?.(this.cam);
    return true;
  }
  // a qué altura tiene los ojos tu pelotari (por el hueso de la cabeza; si no se encuentra, la de una persona)
  altoOjos(yo) {
    let h = 1.6;
    try {
      let cab = null; yo?.updateMatrixWorld(true); yo?.traverse(o => { if (!cab && o.isBone && /head/i.test(o.name)) cab = o; });
      if (cab) { const p = cab.getWorldPosition(new this.T.Vector3()), y0 = yo.getWorldPosition(new this.T.Vector3()).y; h = Math.max(1.35, Math.min(1.85, p.y - y0 + 0.06)); }
    } catch (e) { /* la de una persona */ }
    return h;
  }
  // la cámara elegida (general, fija o detrás de ti): se recuerda; con aviso, el nombre un momento abajo
  planoTxt() { const P = this.txt.plano || TEXT.es.plano; return P[2](P[1][this.plano]); }
  ponPlano(k, aviso = false) {
    if (!PLANOS.includes(k)) return;
    this.plano = k; this.camFija = k === 'fija'; this.camInit = false;
    try { localStorage.setItem(clave('pelota-plano'), k); localStorage.setItem(clave('pelota-camfija'), k === 'fija' ? '1' : '0'); } catch (e) { /* sin guardar */ }
    this.hud.plano(this.planoTxt());
    if (aviso) { this.hud.tip(this.planoTxt()); clearTimeout(this.planoT); this.planoT = setTimeout(() => { if (this.active) this.hud.tip(''); }, 1600); }
  }
  /** «Pelota en casa»: lo que toca ahora, en grande y abajo —«SACA», «PREPÁRATE», «¡PEGA!», «¡BIEN!»—, para no tener que adivinar cuándo mover el
   *  brazo; y, mientras la cámara te ve, fuera los botones de la pantalla, que ahí no se usan (si deja de verte, vuelven). */
  avisoCasa(g) {
    const C = this.cuerpo, ve = !!C?.visto, you = g.players.you;
    if (ve !== this._camOk) { this._camOk = ve; this.hud.root.classList.toggle('cam-ok', ve); }
    let k = '';
    if (ve && this.active && !this.replay && !this.paused && !this.hud.panelEl && !this.flying && !this.vsOpen && !this.desc) {
      const saca = (g.phase === 'serveWait' || g.phase === 'servePrep') && g.serverP?.() === 'you', turno = g.phase === 'rally' && g.rally?.turn === 'you' && (!g.pairs || g.takerOf('you') === 'you');
      if ((saca || turno) && (you.swing > 0 || (this.camGolpe && this.t - this.camGolpe.t < 0.6))) k = 'bien';
      else if (saca) k = 'saca';
      else if (turno) { const ref = you.idealAt?.b ?? you.idealAt?.v; k = ref == null || ref - g.clock < 1.5 * (g.tempo || 1) ? 'pega' : 'viene'; }
    }
    if (k !== this._camYa) { this._camYa = k; this.hud.camYa(k); }
  }
  cambiaVista() {
    this.vistaFP = !this.vistaFP; this.camInit = false;
    try { localStorage.setItem(clave('pelota-vista'), this.vistaFP ? 'fp' : 'tele'); } catch (e) { /* sin guardar */ }
    this.hud.vista(this.conCamara, this.vistaFP);
  }
  /** El velo negro de los cortes del descanso (0, nada; 1, negro del todo). */
  velo(op) {
    if (!(op > 0.001) && !this.veloEl) return;
    const v = this.veloEl ||= Object.assign(document.createElement('div'), { className: 'pel-velo' });
    if (!v.isConnected) { v.style.cssText = 'position:fixed;inset:0;background:#05030c;pointer-events:none;z-index:30002;opacity:0'; document.body.appendChild(v); }
    v.style.opacity = String(Math.min(1, Math.max(0, op)));
  }
  destroy() {
    this.reyFin(); this.reyPend = null;
    this.veloEl?.remove(); this.veloEl = null; this.bandaD?.quita(); this.bandaD = null;
    this.paraAplausoSaque?.(0.3); this.paraAplausoSaque = null;
    { const quita = (o) => { if (!o?.isObject3D) return; o.parent?.remove(o); o.traverse(m => { m.geometry?.dispose?.(); m.material?.dispose?.(); }); };
      quita(this.sillasG); this.sillasG = null; this.desc = null; this.asientos = null; }
    this.finalFin?.(); this.dianaQuita(); this.quitaCestano();
    if (!this.active) return;
    if (this.dosAqui) PAD2.al = PAD2.vivo = null; this.online?.fin();
    this.active = false; this.court?.ponCharcos?.(null); setFeel(null); this.hinchada.fin(); this.audio.stop(); this.voz?.calla(); this.voz?.buf?.clear();   /* (las frases descodificadas, fuera de la memoria: voz.js) */ this.cuerpo?.stop(); this.cuerpo = null; this.flyAbort?.(); this.saltaOff?.(); this.entra = null; this.endReplay(); this.tossOff?.(); this.cereOff?.(); if (this.cere?.chapa && this.chapa === this.cere.chapa) { this.cere.chapa.dispose(); this.chapa = null; } this.cere = null; this.court.setCuatro?.(false);
    removeEventListener('keydown', this.onKey, true); removeEventListener('keyup', this.onKey, true); removeEventListener('blur', this.onBlur); removeEventListener('pointerup', this.onPtrEnd, true); removeEventListener('pointercancel', this.onPtrEnd, true); removeEventListener('touchend', this.onTouchEnd, true); removeEventListener('touchcancel', this.onTouchEnd, true); document.removeEventListener('visibilitychange', this.onHide);
    this.hud.destroy(); this.court.hideBall();
    for (const D of Object.values(this.gotas || {})) { for (const q of D.p) { q.s.parent?.remove(q.s); q.s.material.dispose(); } if (D.aviso) { D.aviso.parent?.remove(D.aviso); D.aviso.material.dispose(); } }
    this.gotas = null; for (const k of ['gotaMat', 'sudorMat']) if (this[k]) { this[k].map?.dispose(); this[k].dispose(); this[k] = null; }
    this.tourEl?.remove(); this.tour = null;
    if (this.tourHi) { for (const m of this.tourHi) { m.parent?.remove(m); m.geometry.dispose(); m.children[0]?.geometry.dispose(); } this.tourMat.dispose(); this.tourLine.dispose(); this.tourHi = null; }
    this.court.ponRebote?.();
    for (const r of [this.court.landRing, this.court.spotRing, this.court.serveZone]) r.visible = false;
    if (this.fp) { this.fp.dispose(); this.fp = null; if (this.o.you?.obj) this.o.you.obj.visible = true; if (this.o.you?.sombra && this.sombraVis != null) this.o.you.sombra.visible = this.sombraVis; }
    if (this.cam.fov !== this.fov0) { this.cam.fov = this.fov0; this.cam.updateProjectionMatrix(); }
  }
}

// Animación mínima si el anfitrión no da una: balanceo al correr y giro del cuerpo al golpear
function basicAnimate(obj, st, dt, t) {
  const inner = obj.children[0] || obj;
  inner.position.y = st.speed > 0.5 ? Math.abs(Math.sin(t * 12)) * 0.06 : 0;
  inner.rotation.y = st.swing >= 0 ? Math.sin(st.swing * Math.PI) * -0.9 : 0;
  if (st.won) inner.position.y = Math.abs(Math.sin(t * 8)) * 0.25;
}

