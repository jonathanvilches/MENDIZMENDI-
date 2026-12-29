// Lógica del partido de pelota a mano (sin gráficos): saque, peloteo, árbitro, tanteo y rival.
// La vista (match.js) le pasa la entrada del jugador y recibe eventos para dibujar, sonar y rotular.
import { COURT, LEVELS, SHOTS, kantari, CUATRO, PHYS, RETOS, estrellasReto } from './rules.js';
import { Ball, vuela, predict, solveShot, twoWallsTo, aimVelocity, aimVelocityTo, landingOf, vec, FEEL, TRINQ, lineaLado } from './physics.js';
import { clamp } from '../util/math.js';
// (cuánto anda según lo que le falta por girarse: el mismo que en match.js)
const deCara = (e) => { const c = Math.cos(Math.atan2(Math.sin(e), Math.cos(e))), u = Math.max(0, Math.min(1, (c - 0.6) / 0.4)); return u * u; };
import { HERRAMIENTAS } from './herramientas.js';
import { Cabeza, familia } from './cabeza.js';

const gauss = (rnd) => (rnd() + rnd() + rnd() - 1.5) / 1.5;
// lo que corres tú (m/s): algo más que antes, ahora que la pelota va más deprisa
const YOU_RUN = 6.8;
// el esprint a mano (el botón ESPRINT o Mayúsculas): cuánto más corre tu pelotari mientras lo mantienes (la mitad más)
const ESPRINT = 0.5;
// (después de pegar, el gesto se acaba: unas tres décimas en las que el pelotari apenas se desplaza y luego arranca a
// recolocarse, como uno de verdad. Antes echaba a correr en el acto y la carrera se comía el golpe a las 15 centésimas del
// contacto; el autor, 2 dic 2026: «me cuesta ver los movimientos reales de golpeo, de gancho». glbChar.js deja ver el gesto)
const REHACE = 0.3;
const ROCE = 10;   // (a qué ritmo, por segundo, se les acaba el hueco a dos que se van a rozar; movePlayers)
// (ARRANCAR Y FRENAR, CON LAS PIERNAS —22 dic 2026; el autor: «hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos»—: la velocidad
// iba detrás de la que se pide con toda la fuerza en la primera imagen —de quieto, a 65 m/s²; al cambiar de lado, a 120— y luego cada vez menos. Ahora
// empuja como mucho a 42: llega a correr en el mismo tiempo, pero sin el tirón de salida. k: lo deprisa que la alcanza)
const EMPUJE = 42;
function arranca(pl, vx, vz, k, dt) { const a = 1 - Math.exp(-k * dt); let dx = (vx - pl.vx) * a, dz = (vz - pl.vz) * a; const d = Math.hypot(dx, dz), t = EMPUJE * dt; if (d > t) { dx *= t / d; dz *= t / d; } pl.vx += dx; pl.vz += dz; }
const trasGolpe = (pl) => pl.act === 'hit' && pl.actT < REHACE ? 0.15 + 0.85 * (pl.actT / REHACE) ** 2 : 1;
// el saque, como en el frontón (y como en el vídeo de un saque en Sopelana que pasó el autor, 17 de noviembre de 2026):
// el que saca sale de entre el 5 y el 6 con la pelota delante del pecho, andando y luego al trote; poco antes del 4 la bota con
// fuerza, se planta, se agacha mucho y le pega cuando la pelota ya baja, a la altura del muslo. El que resta espera junto
// a la pared izquierda, sobre el 7. Antes salía del 7 a la carrera (5,8 m/s) y le pegaba según subía, sin pararse
const SAQUE_Y = 0.85;   // (el golpe del saque: con la pelota bajando del bote, por debajo de esta altura)
// (el pelotari nuevo, con el saque de Rekalde, le pega más abajo, a la altura de la rodilla, agachado y en zancada: con la pelota
// a la cintura armaba de pie y a la pata coja. El autor, 8 dic 2026, con una captura: «Esta postura no está bien»)
const SAQUE_Y_BAJO = 0.55;
// (6 dic 2026, de los saques de Altuna III y Laso en la tele: tres o cuatro pasos de carrera hasta botarla, no siete. Sale
// a 4 m del sitio del bote, entre el 5 y el 6; antes, del 6, a 6,25 m: así sigue sacando el de estilo explorador, SERVE_FROM0)
// (y a lo ancho, más cerca de la contracancha que de la pared: medido en el plano abierto de la tele antes de dos saques de
// la semifinal Altuna III – Laso (3:21 y 5:56 del vídeo), con las rayas de los cuadros, la base de la pared y la raya de la
// contracancha, el que saca se coloca al 71 % del ancho desde la pared izquierda: 7,1 m de la pared y 2,9 de la contracancha.
// Antes, a 0,6 m del centro. El autor, 6 dic 2026: «el saque se hace más cerca de la contracancha que de la mitad del
// frontón… más hacia la derecha»)
const SERVE_Z = COURT.FALTA + 0.75, SERVE_FROM = SERVE_Z + 5.3, SERVE_FROM0 = COURT.CUADRO * 6, SERVE_X = -COURT.W / 2 + 0.71 * COURT.W, RUN_V = 3.6;
// (SALE DEL 7, A LA ALTURA DE SU RIVAL, Y CON MÁS CARRERA. El autor, 15 dic 2026: «el pelotari que saca de más atrás. Suele sacar también sobre
// el 7, a la misma altura que su rival. Y hace una carrera más larga hasta el saque». En el mano a mano y por parejas, de 4 m de carrerilla a casi
// 10 —del 7 al sitio del bote, antes del 4—; en el Cuatro y Medio, que es más corto y el que resta espera hacia el 5, como antes)
const SERVE_FROM7 = COURT.CUADRO * 7;
// (y antes de echar a correr, ya en su sitio, bota la pelota dos veces contra el suelo y la recoge con las dos manos, como
// los dos en la semifinal del Manomanista 2025. En qué momento empieza cada bote, contado desde que están listos, lo que
// dura cada uno, y cuándo saca la máquina: después de los dos. Si tú tardas en sacar, vuelves a botarla cada CICLO s.
// match.js dibuja la pelota y el brazo: riteSaque)
// (9 dic, noche: más ágil —«tiene que ir un poco más rápido»—: antes, botes a 0,2 y 0,85 s de medio segundo y el saque a los 1,75 s)
export const RITO_SAQUE = { botes: [0.15, 0.62], dura: 0.42, saca: 1.25, ciclo: 5 };
/** El momento del rito del saque: en qué bote va (0 o 1) y por dónde (u de 0 a 1), o null si no está botando */
export function riteSaque(t) {
  if (t == null || t < 0) return null;
  const tt = t < RITO_SAQUE.ciclo ? t : (t - RITO_SAQUE.ciclo) % RITO_SAQUE.ciclo;
  for (let i = 0; i < RITO_SAQUE.botes.length; i++) { const u = (tt - RITO_SAQUE.botes[i]) / RITO_SAQUE.dura; if (u >= 0 && u <= 1) return { i, u }; }
  return null;
}
// (EL RITUAL DEL SAQUE, COMO EN EL FRONTÓN. El autor, 8 dic 2026, noche: «Cuando van a sacar, la pelota la coge el que ha perdido el
// tanto y pelotea varias veces contra el suelo. Luego se la pasa a la persona que va a hacer el saque y ya se inicia el saque. Ese es
// el ritual que se hace antes de cada saque». Contado desde que los dos están en su sitio —listoT—: el que ha perdido la bota dos
// veces —botes, cada una «dura» s—; a los «pasa» s se la pasa al que saca con un lanzamiento suave por abajo —como Laso a Altuna III
// en el vídeo de la semifinal— y le llega a la mano derecha en «vuelo» s; la máquina saca «saca» s después. Cuándo hay ritual lo dice match.js —ritoPierde: mano a mano y con los pelotaris
// nuevos—; si no, el pase del juez y los dos botes del que saca, como antes. match.js dibuja la pelota y los brazos: ritoPierdeEn)
// (y el autor, después: «no tienes que replicar lo mismo… El que va a restar el saque mira la pelota y hace un par de peloteos y se la
// pasa al que va a sacar»: la mira un momento —hasta el primer bote—, dos botes y el pase)
// (9 dic 2026, noche; el autor: «tarda mucho entre tanto y tanto que los jugadores lleguen a su posición inicial, bote y le pase. Esto
// tiene que ir un poco más rápido»: la mira menos, bota antes y el pase vuela algo más deprisa; antes, botes a 0,6 y 1,15 s, pase a
// 1,75 s y 1 s de vuelo: la pelota llegaba a los 2,75 s; ahora, a los 1,95)
// (y EL PASE, CON SU BALANCEO —9 dic 2026, noche; el autor: «nos la pasa de una manera un tanto extraña. Es como si la pelota saliera
// disparada de la mano… que haga un balanceo con el brazo como que te pasa la pelota, que sea más orgánico»—: recogida la pelota del
// segundo bote, el brazo baja y va un poco atrás con ella en la mano y la balancea hacia delante, por debajo; la suelta a la altura de
// la cintura —al acabar el balanceo— y vuela en arco suave. Antes salía de la mano quieta, sin gesto. balanceo: lo que dura el gesto
// hasta soltarla; llega: cuándo la tiene el que saca)
export const RITO_PIERDE = { botes: [0.25, 0.7], dura: 0.4, pasa: 1.12, balanceo: 0.5, vuelo: 0.72, saca: 0.5 };
RITO_PIERDE.llega = RITO_PIERDE.pasa + RITO_PIERDE.balanceo + RITO_PIERDE.vuelo;
/** En qué va el ritual del que ha perdido, t segundos después de que estén los dos en su sitio: { fase: 'lleva' | 'bota' | 'balancea' |
 *  'pasa' | 'recibido', i (el bote), u (por dónde va el bote, de 0 a 1), s (por dónde va el balanceo, de 0 a 1), q (por dónde va el
 *  vuelo del pase, de 0 a 1) } */
export function ritoPierdeEn(t) {
  const R = RITO_PIERDE; if (t == null || t < 0) return { fase: 'lleva' };
  for (let i = 0; i < R.botes.length; i++) { const u = (t - R.botes[i]) / R.dura; if (u >= 0 && u <= 1) return { fase: 'bota', i, u }; }
  if (t < R.pasa) return { fase: 'lleva' };
  if (t < R.pasa + R.balanceo) return { fase: 'balancea', s: (t - R.pasa) / R.balanceo };
  const q = (t - R.pasa - R.balanceo) / R.vuelo; return q < 1 ? { fase: 'pasa', q } : { fase: 'recibido', q: 1 };
}
// (la salida: andando, y a cada segundo más deprisa, hasta el trote: RUN_V0 + RUN_A × segundos)
const RUN_V0 = 1.4, RUN_A = 1.7;
// (el final de la carrerilla, frenando: a SERVE_FRENA0 m/s en el sitio del bote y SERVE_FRENA m/s más por cada metro antes; y
// después de botarla, siguiéndola sin frenazo —SERVE_SIGUE: lo deprisa que su paso se pone al de la pelota; antes, 22, en una
// décima pasaba de correr a casi quieto—)
const SERVE_FRENA0 = 1.7, SERVE_FRENA = 1.3, SERVE_SIGUE = 7;
// (y después de pegar el saque, la carrera sigue unos pasos hacia el frontis, frenando —SAQUE_INERCIA_V m/s al pegar, hasta
// pararse en SAQUE_INERCIA_T s, casi un metro—, como Rekalde, que corre detrás de la pelota antes de volver a su sitio. Antes se
// quedaba plantado donde había pegado, con el brazo estirado. El autor, 8 dic 2026: «el saque no está bien»)
// (Y CORRIENDO DE VERDAD. El autor, 8 dic, mediodía: «El saque no está bien». Medido en el partido: no pasaba de 0,55 m/s —tu
// pelotari, sin tocar el mando, frenaba a la vez que esto le empujaba— y se veía andar en el sitio. Rekalde, a 20 imágenes por
// segundo, sale corriendo tres o cuatro zancadas detrás de la pelota. Ahora la velocidad se pone, no se empuja: de la que lleva
// al pegar sube a SAQUE_INERCIA_V en tres décimas y se para en SAQUE_INERCIA_T, algo más de metro y medio)
const SAQUE_INERCIA_V = 2.6, SAQUE_INERCIA_T = 1.1;
// (EL BOTE, SIN FRENAZO. Medido en el partido, 8 dic 2026: llegaba a botar a 3,2 m/s, se paraba del todo en dos décimas —0,04
// m/s— y volvía a andar detrás de la pelota mientras armaba: el parón al botar y, andando al armar, la pierna de delante en el
// aire. Ahora, el que trae el saque de Rekalde —ladoSaque—, desde que bota frena poco a poco, sin pararse en seco, hasta ir casi
// parado al pegar (SAQUE_FRENO: 0,15 m/s al pegar —desde el 24 dic, en marcha: SAQUE_PEGA_V, abajo—, perdiendo lo que traía en un tercio del tiempo hasta el golpe cada
// vez), y la pelota sale de la mano con el avance justo para quedarle a mano en ese momento, medio metro por delante)
// (Y A MANO DE VERDAD —24 dic 2026, tools/pelota-saque-mano.mjs—. Medido en el partido, en la imagen del golpe: la pelota le quedaba 52 cm por delante y 50
// de lado, y la mano de su saque pasa a 23 y 27: el brazo, estirado del todo, se quedaba a 10 cm de donde tenía que estar la muñeca, el cuerpo agachado
// hasta el tope, y la mano daba un bote de 3 a 5 cm al tocarla —tools/prueba-ritmo.mjs, R4 en «SaqueG:sigue»—. Ahora le queda a 42 cm por delante y 38
// de lado —SAQUE_LADO, lo pone match.js—: llega con el brazo sin forzar. __saqueLejos: como antes)
const SAQUE_DELANTE = 0.42, saqueDelante = () => globalThis.__saqueLejos ? 0.52 : SAQUE_DELANTE;
export const SAQUE_LADO = 0.38;
// (EL SAQUE, EN MARCHA. El autor, 24 dic 2026: «Lo ideal sería que no se detuviera para golpear, que al final todos los pelotaris cuando sacan
// siguen corriendo, aunque sea un poquito de lateral, para golpear, no se paran y golpean. Siguen la inercia del movimiento». Medido en el
// partido: llegaba al bote a 3,6 m/s, frenaba hasta 0,3 cuatro décimas antes de pegar, pegaba parado y volvía a arrancar hasta 2,7. Ahora, del
// bote al golpe frena suave hasta SAQUE_PEGA_V y pega en marcha; después sigue con lo que lleva y se para poco a poco, sin volver a arrancar.
// Como en ese rato anda más, bota antes —avanceSaque—: el golpe sale donde salía, antes del 4. SAQUE_T: del bote al golpe, en tiempo de la pelota)
const SAQUE_PEGA_V = 2.3, SAQUE_T = 1.02, SAQUE_Z_GOLPE = SERVE_Z + 0.38;
// (el bote del saque: hacia abajo con fuerza, que suba hasta la cintura y se golpee al bajar; la pelota sale con poca
// velocidad hacia delante, SERVE_K de la suya: el que saca se planta para pegarle)
// (la máquina también resbala: a la pelota que sale de un charco le da mal más veces, y cuanto menos lista, más)
const CHARCO_ERROR = 0.2;
const SERVE_DOWN = 3, SERVE_UP = 4.4, SERVE_K = 0.4, SERVE_LEAD = 0.34;   // (LEAD: cuánto antes del 4 se bota, por m/s
// (y hacia su derecha, si su golpe de saque pega con el brazo por fuera de la cadera —el pelotari nuevo, el saque de Altuna
// III: la mano pasa a unos 65 cm de su eje—: ladoSaque[quien], lo pone match.js. Botada recta, la pelota le pasaba a 40 cm
// de la mano; botada un poco hacia el lado, le cae en ella, y él no la sigue de lado, se queda donde estaba. 6 dic 2026.
// SERVE_DERIVA: lo que se va de lado hasta el golpe por cada m/s, medido en el partido)
const SERVE_DERIVA = 0.62;
// de carrera y por el tempo de la pelota: cuanto más despacio va, antes, para que el golpe salga siempre en el 4)
const saqueBaja = (b, y = SAQUE_Y) => b.v.y < 0 && b.p.y < y;
const RECV_X = -COURT.W / 2 + 1.3, recvZ = () => Math.min(COURT.CUADRO * 7, COURT.REBOTE - 7.5);   // (en el de 30 m, dos metros más adelante: detrás tiene la pared)
// (lo que se medía desde el rebote cuando estaba a 34,5 m: ahora está a 36, como en el frontón corto de verdad —rules.js—, y todo eso va 1,5 m más atrás)
// (y se pregunta cada vez: el del frontón de tu pueblo puede medir 30 o 40)
const rebDz = () => COURT.REBOTE - 34.5;
// (el resto: lo que se despega de la pared el que resta mientras el otro sale a sacar, en metros, y lo que tarda en
// reaccionar al saque respecto a un golpe cualquiera: lo está esperando)
// (la vuelta a su sitio al acabar el tanto, vuelveAlSitio: cuándo echa a andar el que gana y el que pierde, en segundos; a qué
// paso, en m/s —andando tranquilo, como en los vídeos de los partidos (Altuna III – Laso: vuelven andando, mirando hacia donde
// van, frotándose las manos o con las manos en la cadera, y no corre ninguno)—; y hasta qué distancia de su sitio va de cara adonde va: luego se vuelve hacia el frontis)
// (9 dic, noche: echan a andar antes —el que gana a los 0,8 s y el que pierde a los 0,4; antes, 1,3 y 0,7— y a paso vivo, 2,3 m/s —antes,
// 1,7—: el autor, «tarda mucho entre tanto y tanto que los jugadores lleguen a su posición inicial»)
const VUELTA_TANTO = { gana: 0.8, partido: 2, pierde: 0.4, v: 2.3, gira: 1.2 };
const RESTO_PASO = 1.3, RESTO_REACT = 0.7, RECV_DEL_X = -2.6, RECV_X_CUATRO = -2.3;   // (por parejas, el delantero que resta, delante y cerca de la pared)
// por parejas: el delantero coge lo de delante (hasta el cuadro 5) y el zaguero lo de atrás; tu compañero juega como un
// pelotari del nivel normal
const SPLIT = 17.5, MATE_AI = { speed: 5.5, react: 0.25, error: 0.065, smart: 0.6, dash: 1.38 };
// energía (de 0 a 1), una sola barra en el marcador, como en el frontón de verdad. Lo que la roba de verdad: las cortadas
// seguidas (cada una cuesta más que la anterior: EN.racha, y la racha se olvida pelotando o en unos segundos, EN.rachaT) y
// esprintar para alcanzar una dejada del rival (EN.caza). Las dos paredes y el gancho gastan algo; moverse y
// colocarse, casi nada (EN.trote, EN.run); pelotear normal, sin cargar del todo, la recupera poco a poco, y entre tanto y
// tanto se recupera algo, poco. Por debajo de la mitad se nota: se corre menos, se llega peor y los golpes salen peor
// (cansado, a una cortada rápida no se llega). Así hay estrategia: con dejadas y cortadas que le hagan correr, el rival se
// va cansando; y si te cansan a ti, pides un descanso (DESCANSO). Antes, cualquier carrera a tope gastaba como un esprint
// y con el joystick a fondo la barra se quedaba casi vacía todo el partido (octubre de 2026)
// (13 DIC 2026, EL AUTOR: «Las barras de cansancio no funcionan bien». Medido en partidos enteros —tools/pelota-cansancio.mjs—: pelotando
// normal, la energía no bajaba del 86 % y cada tanto empezaba al 100 %, porque el golpe normal la devolvía, durante el tanto se recuperaba
// y en cada parón volvía hasta un 15 %: la barra parecía quieta. Ahora todo golpe cuesta algo —más cuanto más fuerte: normal y normalPow—,
// correr cuesta desde el trote, durante el tanto no se recupera y entre tantos poco —pausa—: la barra baja a lo largo del partido, y
// mucho más a quien le hacen correr con dejadas y cortadas; los descansos son los que la devuelven de verdad)
// (MÁS MARGEN —21 dic 2026, tarde; el autor: «el jugador se agota enseguida, se cansa muy rápido. Quizá deberíamos dar un poco más
// margen»—: correr, trotar, esprintar y el golpe normal gastan un 40 % menos, la carrera a por una dejada un 30 % menos y entre tanto y
// tanto se recupera hasta un 10 % —antes, 6—. Las cortadas, las dos paredes y el gancho siguen costando lo mismo: hacer correr al rival
// sigue cansándole más que pelotear)
const EN = { cortada: 0.05, cortPow: 0.025, racha: 0.75, rachaT: 9, dos: 0.035, cortDos: 0.065, gancho: 0.03, volea: 0.01, dejada: 0.01, rebote: 0.02,
  normal: 0.0018, normalPow: 0.005, trote: 0.0036, run: 0.017, caza: 0.055, rally: 0, rest: 0.1, pausa: 0.1, low: 0.5, esprint: 0.018, esprintMin: 0.08 };
// EL SÚPER GOLPE (21 dic 2026, noche; el autor: «estaría bien que cada X pelotazos, si hay un peloteo largo, que podamos acumular un super
// golpeo o algo similar… se me queda el juego un poco soso si es simplemente golpear la pelota»; de las tres ideas que se le propusieron,
// «me gustan las tres»). Solo en los partidos —no en los retos ni en el peloteo de entrenar— y solo tuyo:
// 1) LA EMOCIÓN (this.emo, de 0 a 1): la llenan tus golpes desde el segundo de cada tanto, más cuanto más largo el peloteo —SUPER.paso por
//    cada golpe tuyo de antes en ese tanto, hasta SUPER.max—: un tanto de 20 golpes (10 tuyos) la llena; los cortos, casi nada. Un golpe
//    flojo cuenta menos (SUPER.flojo). Perder un tanto la baja (SUPER.pierde). Y cada súper golpe que llevas en el partido, cuesta algo más (SUPER.otra).
// 2) EL GOLPE ESTRELLA: con la emoción llena, GOLPE cargado a tope (hasta donde llegue cansado) sale el golpe estrella de tu pelotari, el de
//    su carta (rules.js, pelotariArq): cortada rasa y rapidísima, dos paredes rasa y cruzada, gancho (de aire; si no, pegada al ancho), dejada que muere en el frontis
//    o pelotazo al rebote. Sin error, y al rival le pilla a contrapié —arranca más tarde, SUPER.contrapie— y le cuesta mucho devolverlo
//    (SUPER.rival, más fallo). La emoción vuelve a cero.
// 3) EL PÚBLICO EMPUJA: desde SUPER.empuje golpes en el tanto, el rugido de la grada sube (match.js) y a ti te da algo de energía y de tino en cada
//    golpe. (Sentados y sin palmas: el autor, 22 dic 2026, «no me gusta que la gente esté aplaudiendo para conseguir el golpe estrella todo el rato
//    levantándose, hay que buscar otra manera». Lo que se llena se ve en la barra de la ★, que late con cada golpe tuyo)
// (cuándo llega un golpe tuyo o del rival al rebote: strike, alRebote)
const PLENO = { q: 0.85, fuerza: 3, z0: 9, z1: 26 };
// (tu golpe, 24 dic 2026: lo que da la carga en velocidad —v; la máquina, de 21 a 27— y en largo —base, llega; la máquina, 15,5 y 9—, y cuánto joystick
// arriba pide el rebote —la máquina, 0,4—)
export const GOLPE_TU = globalThis.__golpeFlojo ? { v: 28, base: 15.5, llega: 9, arriba: 0.4 } : { v: 30, base: 17.5, llega: 11, arriba: 0.2 };
// (tu saque: por debajo de «flojo» de fuerza —de 0 a 1— el joystick abajo lo deja corto, en falta; por encima de «tope», el joystick arriba lo pasa)
export const SAQUE_FALLA = { flojo: 0.25, tope: 0.8 };
export const SUPER = { base: 0, paso: 0.03, max: 0.15, flojo: 0.4, pierde: 0.15, empuje: 10, enEmpuje: 0.02, qEmpuje: 0.05, rival: 0.6, contrapie: 0.2, otra: 0.12, tope: 6 };   // (tope: como mucho seis por partido —la norma de siempre, tools/pelota-super.mjs—, ahora asegurada aquí: con los mismos súper golpes de media, un partido muy largo llegó a juntar siete; 23 dic 2026)
const SUPER_ESTRELLAS = ['cortada', 'dosparedes', 'gancho', 'dejada', 'largo'];   // (los de rules.js, SHOTS)
// los descansos: el reglamento de juego de la Federación Navarra de Pelota da a cada equipo hasta cinco descansos de un
// minuto en el partido; aquí, en proporción a los tantos (5 a 22 tantos: en uno a 5, uno; a 7 o a 9, dos). Se piden entre
// tanto y tanto. El que descansa recupera mucho; el otro, que también para, algo. Ese minuto pasa en unos segundos:
// 11 desde el 25 de noviembre de 2026 (antes 4), lo que tardan los dos en ir andando a su silla, sentarse, beber y oír
// al botillero (botillero.js, match.js); con el botón del descanso se vuelve antes, y lo que no se ha descansado no se gana
// (con qué mano se pega según dónde llega la pelota: 1, con la izquierda; −1, con la derecha. El autor, 6 dic 2026:
// «normalmente un diestro va a golpear todas las pelotas con la derecha, salvo las que se arriman mucho a la pared o el
// gancho de izquierda». El diestro, con la izquierda solo lo arrimado a la pared izquierda —hasta 0,85 m de ella del todo,
// pasando a la derecha a 1,35—; el zurdo, al revés: con la derecha solo lo que se va pegado a la raya del ancho. El gancho,
// match.js, ganchoMano. Antes, del 5 dic, la mitad izquierda del frontón con la izquierda y la derecha con la derecha. match.js,
// golpeDe, y aquí, interceptFor: dónde se coloca el que va a por ella, con la pelota del lado de la mano con que pegará)
// (desde el 8 dic, noche, la franja de la pared, 1,5 m —antes 1,1—: en 90 s de partido no salió ni una izquierda, y el autor: «me
// cuesta mucho ver los golpeos tanto de derecha como de izquierda… es muy importante que aparezcan todos los golpeos». Sigue siendo
// lo arrimado a la pared: de los 10 m de ancho, el metro y medio de la izquierda)
const DELANTE = 0.32;   // (a cuánto por delante del cuerpo le pega la máquina, como mucho de tarde; mejorLuego)
export const MANO = { pared: 1.5, ancho: 0.25, aparta: 0.3, lado: 0.35 };   // (lado: a cuánto de la pelota se pone el que ya ha preparado el golpe con una mano)
// (Y DESDE EL 9 DIC, NOCHE, LA MITAD IZQUIERDA OTRA VEZ CON LA IZQUIERDA. El autor: «Le cuesta mucho golpear con el brazo izquierdo
// cuando las pelotas están de la mitad hacia la izquierda del frontis». El diestro, de la mitad del frontis —la raya del medio— hacia
// la izquierda, con la izquierda; el zurdo, como estaba: con la derecha solo lo pegado a la raya del ancho)
export const MANO_MITAD = 0;
// (LA PARED, CON LA IZQUIERDA, SÍ O SÍ. El autor, 10 dic 2026: «Cuando la pelota está en la pared, yo no veo que el jugador golpee con la mano
// izquierda… Si la pelota va hacia la pared, golpeamos con la mano izquierda. Eso es una regla que tiene que ser sí o sí». A menos de PARED_IZQ
// metros de la pared izquierda, todos los golpes con la izquierda —también el zurdo, y la cortada, que allí se da de izquierda—; de aire y
// por encima de la cintura, el gancho de izquierda. Donde no hay pared izquierda —la plaza—, nada)
export const PARED_IZQ = 1.8;
export function enPared(x) { return FEEL.tipo !== 'plaza' && x != null && Number.isFinite(x) && x < -COURT.W / 2 + PARED_IZQ; }
export function manoDe(x, zurdo = false) { const r = zurdo ? COURT.W / 2 - MANO.pared : MANO_MITAD; return Math.max(-1, Math.min(1, (r - x) / MANO.ancho)); }
export const GANCHO = { aim: 0.35, y: 0.8 };   // (de aire y apuntando a la derecha: gancho; pideGancho)
// (EL GANCHO LO PIDE EL JOYSTICK. El autor, 8 dic 2026, noche: «Si yo voy a darle de volea en dirección hacia la derecha, es un
// gancho de izquierda. El resto son voleas normales». De aire, con el joystick hacia la derecha —más a la derecha que arriba— y la
// pelota de la cintura para arriba, gancho; si no, volea. Hasta ahora toda pelota de aire por encima de 1,55 m era gancho aunque
// se apuntara a la pared, y la de media altura, solo con el joystick bien a la derecha y por encima de 1,1)
// (TÚ, HACIA LA DERECHA Y DE AIRE, GANCHO CASI SIEMPRE. El autor, 22 dic 2026: «cuando voy a golpear y muevo el joystick hacia la derecha, la mayoría
// de veces es porque quiero hacer un gancho. No es que quiera darle con la derecha hacia la contracancha… si voy de aire, sin que bote la pelota, es
// probablemente que sea un gancho hacia la derecha, independientemente de mi posición dentro de la cancha». Con el dedo no se va recto a la derecha: vale
// también en diagonal hacia arriba —sube: hasta unos 57°—, desde algo menos de lado, con la pelota desde la cadera, y la ayuda te lleva a cogerla de
// aire si llegas —lejos, en metros; interceptFor—, no al sitio del bote. La máquina, como estaba)
export const GANCHO_TU = { aim: 0.3, y: 0.68, sube: 0.65, lejos: 3 };
export function pideGancho(aim, y, tuyo = false) { const G = tuyo ? GANCHO_TU : GANCHO, ax = aim?.x ?? 0, ay = aim?.y ?? 0; return ax > G.aim && ax >= ay * (G.sube ?? 1) && y >= G.y; }
// (Y LA DE LA PARED IZQUIERDA, DE AIRE, TAMBIÉN. El autor, 9 dic 2026, noche, con un vídeo de una volea junto a la pared: «debería haber
// entrado el gancho de izquierda y no ha entrado… esto no puede ser así»; ya lo había dicho: «todas las pelotas que están en la pared
// izquierda se golpean con el brazo izquierdo… al aire es un gancho de izquierda». De aire, de la cintura para arriba y a menos de
// «pared» metros de la pared izquierda: gancho, apunte adonde apunte el joystick. Si no, el joystick, como antes: pideGancho)
export const GANCHO_PARED = 2.0;
export function quiereGancho(aim, y, x, tuyo = false) { return pideGancho(aim, y, tuyo) || (y >= GANCHO.y && x != null && x < -COURT.W / 2 + GANCHO_PARED); }
// (LO QUE VA A LA DERECHA, CON LA IZQUIERDA. El autor, 9 dic 2026, noche: «todas las pelotas que van hacia la derecha normalmente van a ser
// con la izquierda, más o menos que el jugador lea el juego. Y todas las pelotas que están en la pared izquierda se golpean con el brazo
// izquierdo». Con el joystick —o el plan de la máquina— hacia la derecha, más a la derecha que arriba: con la izquierda, y el pelotari se
// coloca con la pelota a su izquierda —interceptFor—; de aire, el gancho. Lo arrimado a la pared, como siempre: manoDe)
export function pideIzquierda(aim) { const ax = aim?.x ?? 0, ay = aim?.y ?? 0; return ax > GANCHO.aim && ax >= ay; }
// (y luego: «Sí que puedes hacer golpes con la derecha que vayan al ancho, pero bueno, la mayoría de veces utilizarás la izquierda. Si bota,
// golpe normal de izquierda o cortada, pero al aire es un gancho de izquierda». La máquina, ocho de cada diez con la izquierda —según el golpe
// del tanto, no al azar en cada imagen—; tú, siempre que apuntes a la derecha; y si la pelota se le queda bien a la derecha del cuerpo, con
// la derecha —match.js, golpeQue—)
export const IZQ_ANCHO = 0.8;
// (LA MÁQUINA TAMBIÉN JUEGA DE AIRE. El autor, 8 dic 2026, noche: «Estos golpes no aparecen en el juego cuando se está jugando. Y es
// muy importante que aparezcan todos los golpeos». Medido en 90 s de partido —30 golpes—: ni una volea ni un gancho; la máquina
// iba siempre a por la pelota de bote. Ahora, en cada golpe, unas veces —p, y algo más cuanto más listo— decide cogerla de aire si le
// pasa a buena altura y llega con holgura, y entonces la espera donde le queda a mano; de gancho —hacia la derecha, de la pared a la
// contracancha— si le viene por la izquierda o el centro, de volea si no. aireDe, interceptFor, mejorLuego y repertorio)
// (21 dic 2026, noche: desde que el gancho sale como una cortada de aire —strike—, uno de cada tres acaba el tanto. Con tantos como antes el rival
// ganaba casi todo de gancho y los tantos se quedaban en siete golpes: ahora los tira menos veces —el resto de lo que coge de aire, de volea—,
// no siempre a la raya, y con más fuerza cuanto más listo)
export const AIRE = { p: 0.55, listo: 0.15, gancho: 0.4, pared: 0.6, pgPared: 0.65, y0: 0.95, y1: 1.9, yG: 1.45, yV: 1.4, holgura: 0.1, xG: 2.4, suelo: 0.8, techo: 1.85 };   // (suelo: de aire, la máquina no le da por debajo de esa altura —la de la volea—: aireRaso; techo: ni por encima de esa, de aire o de bote: muyAlta)
// (DE AIRE, A LA ALTURA DEL HOMBRO. El autor, 22 dic 2026: «tenemos que seguir afinando y mejorando los golpeos, tanto de volea como el gancho
// de izquierda a derecha». Visto fotograma a fotograma en el partido: las voleas y los ganchos se tocaban a la altura de la cintura —0,86 a 1,2 m—,
// porque el momento justo se buscaba a 95 cm del suelo como en las de bote; el brazo, que venía de arriba, tenía que bajar a por la pelota y luego
// rebotaba hacia arriba. Una pelota de aire se coge arriba: lo que cuesta cada sitio por donde pasa, el suyo —a la distancia de la mano y a la
// altura del hombro—, y se queda el que menos)
// (EL GANCHO Y LA VOLEA, DEL CINCO HACIA DELANTE —23 dic 2026; el autor: «a partir del 5 hacia atrás, no se suele hacer gancho, se golpea normal… Y lo mismo
// de volea… el golpeo fuerte que puedes hacer de gancho o de volea es del 5 en adelante»—. De aire y más atrás de la raya del cuadro 5, el golpe normal: la
// derecha, la izquierda, el golpe alto o la sotamano, sin la fuerza de más de la volea y sin el rótulo. La misma regla para todos: el golpe que sale —strike—, lo
// que busca la máquina —aireDe, interceptFor, repertorio— y el gesto que arma —match.js, golpeQue—)
export const AIRE_HASTA = COURT.CUADRO * 5;
export const delCinco = (z, margen = 0) => z == null || z <= AIRE_HASTA + margen;
// (y, a cambio, delante los busca más a menudo —de 0,42 a 0,55—: que no dejen de verse. En un partido, de cada 100 golpes, unos 7 u 8)
const AIRE_Y = 1.46, AIRE_D = 0.5, costeAire = (d, y) => Math.max(0, d - AIRE_D) + Math.max(0, AIRE_D - d) * 0.3 + Math.abs(y - AIRE_Y) * 0.75;
export const DESCANSO = { porTanto: 5 / 22, t: 11, gana: 0.42, ganaOtro: 0.12 };
export const descansosDe = (target) => Math.max(1, Math.round((target || 7) * DESCANSO.porTanto));
/** Lo que cuesta (o, si es negativo, lo que devuelve) un golpe en energía: shot y sub del golpe, su fuerza (0 a 1) y si fue de volea. */
function shotEnergy(shot, sub, pow, volea) {
  let c = shot === 'cortada' ? (sub === 'cortDos' ? EN.cortDos : EN.cortada) + EN.cortPow * pow
    : shot === 'dosparedes' ? EN.dos : shot === 'gancho' ? EN.gancho : shot === 'dejada' ? EN.dejada : shot === 'rebote' ? EN.rebote
    : shot === 'saque' ? (sub === 'saqueCortado' ? EN.cortada + EN.cortPow * pow : 0) : EN.normal + EN.normalPow * Math.pow(Math.max(0, pow), 1.5);   // (el saque cortado, como una cortada)   // (el golpe normal: poco si es suave y más cuanto más fuerte; antes devolvía energía)
  if (volea) c += EN.volea;
  return c;
}
// el golpe lo decides tú: sale al soltar el botón y la mano llega a la pelota un instante después (SWEET). El momento
// justo es cuando la pelota llega a tu mano (la distancia más corta a ti, a buena altura): antes, sale «pronto» (se va a
// la izquierda y más alta); después, «tarde» (a la derecha y más baja). TOL: lo que se perdona, según el nivel
const PREV_DT = 1 / 60;   // (el paso de la previsión de la pelota: prediction)
const SWEET = 0.05, SWING_WIN = 0.34, CAM_WIN = 0.55, CAM_LAT = 0.1, CAM_HOLD = 0.4;
// (ACERTAR CON EL BOTÓN, MUCHO MÁS FÁCIL —20 dic 2026; el autor: «me cuesta mucho golpear la pelota. Aunque le dé al botón de golpeo, me
// cuesta mucho acertar. Tiene que ser mucho más sensible»—. Medido con un jugador de prueba que suelta como una persona, con su error de
// tiempo (tools/pelota-acierto.mjs): soltando justo golpeaba 8 de cada 10 pelotas que le tocaban, y soltando una décima y media tarde, la
// mitad; y las que se escapaban pasaban a menos de medio metro de la mano. Dos cosas:
//  · BOTON_WIN: soltando pronto, el golpe espera a la pelota hasta 0,62 s —antes 0,34—: si viene, la toca; si no viene, golpe al aire al
//    momento, como hasta ahora (el autor, 16 dic: «cada vez que pulsemos el botón el personaje golpee»). El brazo no se adelanta: arma y
//    baja cuando llega la pelota (match.js, contactoEn)
//  · rescate: mientras mantienes el botón, la pelota que tienes a mano no se te escapa: en el último instante antes de irse fuera de tu
//    alcance —o de botar por segunda vez—, el golpe sale solo, con la fuerza que llevabas cargada. Llega tarde, así que sale peor que en su
//    momento (quality, timing): no es gratis, pero no se pierde)
//  · GRACIA: y con un toque que llega una pizca tarde —la pelota acaba de salir de tu alcance—, aún la tocas, si hace menos de 0,12 s que
//    la tenías a mano y no se ha ido más de un 15 % más lejos
// (CON EL MÓVIL DE MANDO —22 dic 2026; el autor: «me cuesta bastante golpear»—: se juega mirando a la tele, sin ver el pulgar, y lo que pulsas tarda en
// llegar —medido cada dos segundos, this.mando, en s—. Más margen: el golpe espera más a la pelota, el toque tardío vale el doble de tiempo, el brazo
// llega un 10 % más lejos, y a la hora de mirar si fue pronto o tarde se descuenta ese retraso)
const MANDO = { win: 0.25, gracia: 0.12, reach: 1.1 };
const GRACIA = 0.12, GRACIA_LEJOS = 1.6, BOTON_WIN = 0.62, botonViejo = () => !!globalThis.__botonViejo;   // (__botonViejo: como antes del 20 dic, para comparar en las pruebas)
const AYUDA_GIRO = 0;   // (la ayuda que torcía tu carrera hacia la pelota: fuera, el joystick manda del todo; movePlayers)
// (EL GOLPE QUE ESPERA A LA PELOTA, 30 nov 2026; el autor, tras jugar en casa: «va muy despacio… no coge ninguno de los
// movimientos del brazo… esto hay que hacerlo de otra manera». Con la cámara, el gesto llega tarde y a destiempo: había que
// acertar el instante con el brazo entero, y casi todo se iba al aire. Ahora el gesto que haces mientras la pelota viene
// hacia ti se guarda hasta CAM_COLA segundos y tu pelotari pega cuando la tiene en el sitio, en el momento justo: lo que
// decides con el brazo es el golpe —hacia dónde, cortada, dejada, la fuerza—, no el instante)
const CAM_COLA = 1.8;
// (con la cámara, en casa, la pelota iba más despacio: al 74 %, y tu pelotari al paso si no trotabas. Desde el 30 de
// noviembre, casi al ritmo de siempre —«va muy despacio, va muy lento»—: el golpe ya no hay que acertarlo en el instante
// (CAM_COLA). Las cortadas del rival, algo más despacio: a una rápida no se llegaba nunca)
// (EL RITMO, PARA VER LOS GOLPES. El autor, 8 dic 2026, noche: «aunque bajes un poco el ritmo del juego, es importante que se vean
// todas las posturas de golpeo y todos los golpeos». La pelota, un 12 % más despacio en todos los niveles: cada pelotari tiene algo
// más de tiempo para colocarse, armar el brazo, sostenerlo y pegar, y se ve entero)
// (y después: «aunque el ritmo del juego baje para ver todas las posturas… eso no quiere decir que no se le aplique velocidad y fuerza a la
// pelota». La pelota, otra vez a su velocidad y con su fuerza; lo que se ve más tiempo es el armado y el final del golpe, glbChar.js)
const TEMPO_VER = 1;
const CAM_TEMPO = 0.84, CAM_CORTADA = 0.88;   // (CAM_TEMPO: 0,92 hasta el 23 dic 2026; el autor, «es muy difícil»: con la cámara, la pelota un punto más despacio)
// con la cámara, tu pelotari va solo a por la pelota, a su carrera de siempre; trotando en el sitio (camaraCuerpo.js,
// trote, de 0 a 1), algo más deprisa (CAM_TROTE). Antes, sin trotar, iba al paso y no llegaba a nada
const CAM_PASO = 1, CAM_TROTE = 0.2;
const TOL = { iniciacion: 0.3, facil: 0.24, normal: 0.19, dificil: 0.15, experto: 0.12 };
// a partir de esta altura, de volea, el golpe es un gancho: con la izquierda, por encima del hombro, girando hacia la
// derecha para mandarla a la contracancha (y, con la palanca a la izquierda, a la pared izquierda)
const GANCHO_Y = 1.55;
// LA ESTIRADA: tirarse a por la pelota que se va a unos metros, con la mano por delante (el autor, 1 dic 2026: «si voy
// corriendo hacia la contracancha, me lanzo hacia la derecha con el brazo estirado para darle con la derecha»; 2 dic,
// «quiero que jugando se aprecien perfectamente todos los golpes y el lanzarse a por la pelota»). Solo quien la tiene en
// su cuerpo (el pelotari nuevo: puedeEst, que pone match.js). Se lanza 0,37 s antes de tocarla (golpe), cuando corriendo
// no llega y la pelota pasará a entre 2,7 y 4,2 m, baja (hasta alta) y antes del segundo bote; el cuerpo recorre AV metros
// a los t segundos (los del clip, cada 0,1 s; glbChar.js, ESTIRADA), escalados (k) para que la mano —mano m por delante de
// la cadera— llegue a la pelota; se queda en el suelo y está libre a los «libre» segundos
// (y le pega en el aire, antes de caer: el autor, 2 dic 2026, «que golpee la pelota antes de caer al suelo». En el clip
// despega a los 0,15 s, va más alto a los 0,3 y el cuerpo toca el suelo a los 0,5; la mano derecha barre hacia delante
// entre 0,3 y 0,42 a medio metro del suelo. El golpe, a los 0,37 s; la ventana para tocarla acaba a los 0,47, aún en el
// aire; y solo pelotas bajas, hasta «alta», a las que llega esa mano)
const EST = { golpe: 0.37, mano: 0.8, kMin: 0.55, kMax: 1.05, desde: 0.33, hasta: 0.42, alta: 0.95, libre: 2.5, ventana: [0.27, 0.47] };
// (lo que avanza, en metros a los 0, 0,1, 0,2… s del arranque. Hasta caer, a los 0,54 s, el de la captura; desde ahí, tumbado, frena en
// medio segundo y se desliza 1,1 m. Antes seguía a 8 m/s y se iba 2,3 m por el suelo —«parece Superman»—: el 16 dic 2026, el autor pidió
// refinar mucho más los movimientos. glbChar.js, rasa)
const EST_AV = [0, 0.81, 1.59, 2.36, 3.11, 3.83, 4.45, 4.85, 5.08, 5.2, 5.25, 5.27, 5.27];
const ESTX = () => [-COURT.W / 2 + 0.45, COURT.W / 2 + (FEEL.tipo === 'trinquete' ? -0.45 : 2.5)];   // (hasta dónde llega de lado, tirándose)
// (y entre décima y décima, con curva, no en línea recta: la velocidad cambiaba de golpe diez veces por segundo; 22 dic 2026)
const estAv = (t) => { const f = clamp(t, 0, 1.2) * 10, n = EST_AV.length - 1, i = Math.min(n - 1, Math.floor(f)), u = Math.min(1, f - i), a = EST_AV[i], b = EST_AV[i + 1], ma = i ? (b - EST_AV[i - 1]) / 2 : b - a, mb = i + 2 <= n ? (EST_AV[i + 2] - a) / 2 : b - a, u2 = u * u, u3 = u2 * u;
  return a * (2 * u3 - 3 * u2 + 1) + ma * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + mb * (u3 - u2); };

// altura a la que pega en el frontis la cortada y la dejada según la fuerza (0 a 1, la carga del botón) y el joystick
// arriba o abajo (−1 a 1). También la usa la marca de puntería que se ve en el frontis mientras se carga
const pow01 = (pow) => clamp((pow - 0.15) / 0.85, 0, 1);
// (la cortada va rápida y tensa, pero sin rozar la chapa: de 1,35 m poco cargada a unos 3 m a tope)
// (el joystick abajo baja la cortada hasta rozar la chapa, cargues lo que cargues: lo que queda por encima de la chapa
// se encoge hasta unos centímetros con el joystick abajo del todo; arriba, sube medio metro. El autor, 25 de noviembre de
// 2026: «que la cortada puedas controlar la altura hasta ajustarla a la chapa… si es de derecha hacia la pared es cortada,
// pero si es de la izquierda hacia el ancho, contracancha, es gancho»: el gancho sale con la misma altura. Antes no bajaba
// de 35 cm por encima de la chapa. Cuanto más rasa, más fácil que el error del golpe la mande a la chapa)
// (26 nov: aún más baja. A tope y sin tocar el joystick daba a 3 m en el frontis y botaba en el cuadro 7; ahora, de unos
// 20 cm por encima de la chapa, tocada, a 60 cm, a tope; el joystick abajo la deja a ras de chapa y arriba la sube algo
// más de medio metro. Así bota entre el cuadro 2 y el 4 y corre baja. El autor: «las cortadas se van muy lejos, casi hasta
// el cuadro 7… y tenemos que mejorar mucho el control de las cortadas, que puedan ir más a ras de chapa»)
export function cutHeight(pow, ay = 0) {
  const a = clamp(ay, -1, 1), sobre = 0.2 + pow01(pow) * 0.4;
  return clamp(COURT.CHAPA + (a < 0 ? sobre * (1 + a * 0.85) : sobre + a * 0.8), COURT.CHAPA + 0.04, COURT.CHAPA + 1.4);   // (arriba, hasta 80 cm más: 28 nov, más control arriba y abajo)
}
// (y lo más lejos que bota: del cuadro 3 y medio, tocada, a algo más del 4, a tope; con el joystick arriba, un cuadro más)
const cutMaxZ = (pow, ay = 0) => 12 + pow01(pow) * 3 + Math.max(0, ay) * 4.5;
// (lo rápida que es una pelota para el que la tiene que devolver, de 0 a 1: de 32 a 60 m/s. Antes, de 30 a 44: con tus golpes de ahora, todas al tope)
const RAPIDAS = new Set(['cortada', 'gancho', 'ancho']);   // (a por estas, el rival sale en arrancada, como a la dejada: no hay tiempo para trotar)
const rapida = (sp) => clamp((sp - 32) / 28, 0, 1);
// LA FUERZA DE TUS GOLPES (m/s al salir de la mano; f: la carga, de 0 a 1; q: lo bien que se le da). El autor, 22 dic 2026: «los golpes van un poco
// flojos, sobre todo la cortada va muy floja, el gancho va muy flojo también, tiene que ir mucho más rápido, con más fuerza si presionas más». Medido
// antes: la cortada, 35 a media carga y 39 a tope —casi igual—; el gancho, 36 y 47; el golpe, 25 y 38. La vigila tools/pelota-gancho.mjs
const FUERZA = {
  cortada: (f, q) => 28 + q * 4 + f * 26, ancho: (f, q) => 30 + q * 4 + f * 26, gancho: (f, q) => 30 + q * 4 + f * 31,
};
// el joystick a un lado, casi en proporción: medio lado va a media cancha y del todo, a tope (a la izquierda, a la pared; a la
// derecha, justo a la raya de la contracancha, donde un golpe no del todo bueno se va fuera). Antes se exageraba (medio lado ya
// iba casi a la pared) y la derecha a tope se quedaba a medio metro de la raya: «casi es imposible fallar golpeando la pelota
// hacia la contracancha, pero tenemos que tener control absoluto [...] El control tiene que ser total», el autor, 16 nov 2026
// (28 nov: en proporción exacta, para afinar: antes x^0,8, que con poca palanca ya la mandaba bastante a un lado)
export const aimSide = (x) => Math.sign(x) * Math.min(1, Math.abs(x));
// (dónde bota con el joystick del todo a la derecha: a 5 cm de la raya. Y lo que se acerca a la raya tiene un error propio,
// que crece del 80 % del recorrido al tope: a tope, aun bien dado, una de cada tres o cuatro se va fuera; al 90 %, casi nunca)
const RAYA = COURT.W / 2 - 0.05;
// (el borde derecho del frontis: a 11 m de la pared izquierda —reglamento de la Federación Navarra, apartado 4—, menos su chapa vertical de
// 15 cm; lo que da en ella o más allá es «lado». En la plaza libre, la raya de la cancha; en el trinquete no hay: la pared derecha)
export const ladoX = () => FEEL.tipo === 'izquierda' ? -COURT.W / 2 + COURT.FRONT_W - 0.15 : COURT.W / 2;
const errRaya = (g, ax, err) => g * (0.22 + err) * clamp((ax - 0.8) / 0.2, 0, 1);
// (la dejada: la carga dice la altura, de rozar la chapa a unos 2 m; el joystick arriba o abajo afina 60 cm más, antes un
// palmo: el autor, 28 nov 2026, «mucho más control sobre la dirección de la pelota en todos los golpes… arriba y abajo»)
export function dropHeight(pow, ay = 0) { return clamp(COURT.CHAPA + 0.1 + pow01(pow) * 1.4 + ay * 0.6, COURT.CHAPA + 0.06, 2.6); }
// a qué altura da en el frontis y dónde bota después (el Cuatro y Medio: que no pase de la raya del 4 y medio ni baje a la chapa)
function firstBounce(p, v) {
  const b = new Ball(); b.set({ ...p }, { ...v }); const out = []; let fy = null;
  for (let t = 0; t < 4; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) { if (e.type === 'front') fy = e.y; else if (e.type === 'floor') return fy == null ? null : { x: e.x, z: e.z, fy }; } }
  return null;
}
// por dónde va de verdad la pelota hasta su primer bote: dónde da en el frontis (fx, fy), si toca la pared izquierda antes
// de botar (pared) y dónde bota (x, z). Para nombrar el golpe por lo que hace, no por lo que se quería hacer
function boteReal(p, v) {
  const b = new Ball(); b.set({ ...p }, { ...v }); const out = []; let fy = null, fx = null, pared = false;
  for (let t = 0; t < 4; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) { if (e.type === 'front') { fy = e.y; fx = e.x; } else if (e.type === 'left') pared = true; else if (e.type === 'floor') return fy == null ? null : { x: e.x, z: e.z, fx, fy, pared }; } }
  return null;
}
// El nombre del golpe por lo que hace de verdad la pelota, para el locutor (comenta.js) y el resumen. El autor, el 17 de
// noviembre de 2026: «los comentarios de golpeos no se adaptan al golpeo real del jugador. Cuando hay un gancho, el gancho
// siempre es de izquierda a derecha, desde la pared hacia la contracancha, hacia el ancho. Las dejadas, los golpes atrás,
// todo tiene que estar bien identificado». Lo que se quería hacer (shot) solo vale si la pelota lo cumple: el gancho, si va
// a la derecha de donde se golpea; la dejada, si bota pegada al frontis (antes del cuadro 2); atrás (largo o rebote), si
// bota pasado el cuadro 6; a la pared o al ancho, donde bota de verdad. f: boteReal
function nombreReal(shot, sub, p, f) {
  if (!f || shot === 'saque') return { kind: shot, sub };
  const W2 = COURT.W / 2, pared = f.pared || f.x < -W2 + 1.2, ancho = f.x > W2 - 1.4;
  const resto = () => ({ kind: pared ? 'pared' : ancho ? 'ancho' : 'normal', sub: '' });
  if (shot === 'dosparedes') return f.pared ? { kind: shot, sub } : resto();
  if (shot === 'gancho') return f.x > p.x + 0.8 && f.x > 0.3 ? { kind: 'gancho', sub: '' } : resto();
  if (shot === 'cortada') return { kind: 'cortada', sub: sub === 'cortDos' ? (f.pared ? 'cortDos' : '') : f.x < -2.2 ? 'cortPared' : f.x > 2.6 ? 'cortAncho' : '' };
  if (f.z < 7.5 && f.fy < 2.4) return { kind: 'dejada', sub: f.x > 1.2 ? 'dejadaAncho' : '' };
  if (shot === 'dejada') return resto();
  if (f.z > 26.5 + rebDz()) return { kind: shot === 'rebote' ? 'rebote' : 'largo', sub: '' };
  if (f.z > 22) return { kind: 'largo', sub: '' };
  if (shot === 'rebote' || shot === 'largo') return resto();
  const r = resto(); return r.kind !== 'normal' ? r : { kind: shot === 'pared' || shot === 'ancho' ? 'normal' : shot, sub };
}
// ¿pasa la pelota por encima de la pared izquierda (o la roza muy alta) antes de botar?
function overLeft(p, v) {
  const b = new Ball(); b.set({ ...p }, { ...v }); const out = [];
  for (let t = 0; t < 3; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) { if (e.type === 'left' && (e.over || e.y > COURT.LEFT_H - 0.7)) return true; if (e.type === 'floor') return false; } }
  return false;
}
// a lo ancho, el joystick dice dónde bota la pelota, no dónde da en el frontis: se corrige el punto del frontis (tx)
// hasta que el primer bote cae en lx. vel(tx) da la velocidad para dar en el frontis en tx; spin, el de la cortada. Si
// entre el frontis y el bote toca la pared izquierda, el bote cuenta como si siguiera por detrás de ella: así, cuanto más
// a la izquierda se apunta, más a la izquierda va siempre (antes, desde la derecha, la dejada con el joystick del todo a
// la izquierda no pasaba del centro y la cortada a la derecha, desde la izquierda, se iba fuera)
// (a la derecha, el punto del frontis puede pasar un poco de la raya: un golpe al ancho mal dado da fuera, en la contracancha
// del frontis. Antes se paraba a 15 cm de la raya y, por mucho que se fallara, la pelota nunca salía. En el trinquete, la pared)
// LA DIANA EN LA PARED (16 dic 2026, noche; el autor: «Control absoluto, definición absoluta y tacto absoluto. Que el marcador del
// golpeo pueda estar en cualquier parte del frontón. Con una lógica, claro. Pero que pueda golpear en cualquier parte de la pared
// izquierda y en cualquier parte del frontis»). Hasta ahora el joystick decía dónde botaba la pelota y el punto del frontis salía de ahí:
// a la izquierda no pasaba de 60 cm de la pared, arriba y abajo dependía de la carga, y a la pared izquierda solo se iba con la dos
// paredes, buscada por la máquina. Ahora, en tus golpes, el joystick pone el punto donde pega la pelota: de lado, por todo el frontis,
// de la raya del ancho a la esquina, y pasada la esquina sigue por la pared izquierda, del frontis hacia ti; de arriba abajo, la altura,
// de un palmo por encima de la chapa a 30 cm de la raya de arriba (en la pared, hasta casi su remate). Con el joystick en medio, el
// golpe de siempre de esa carga y ese botón —la dejada, baja; la cortada, rasa; el golpe, a media altura—; la carga dice lo deprisa que
// va y, con la altura, lo largo que sale; y lo bien o mal que se pega, cuánto se aparta del punto. La pelota hace después lo que haría
// de verdad: el bote, la diana del suelo, sale de la física. Solo la pared izquierda de un frontón de pared izquierda: en la plaza
// libre y en el trinquete, el frontis. __dianaBote: como antes (el joystick, al bote)
const DP = { bajo: COURT.CHAPA + 0.15, alto: COURT.FRONT_TOP - 0.3, paredAlto: COURT.LEFT_H - 0.9, paredBajo: 1.0, get raya() { return ladoX() - 0.12; } };   // (raya: hasta la chapa del lado del frontis)
// (la primera pared que toca la pelota —el frontis o la pared izquierda— y cuándo; o el suelo, si bota antes)
function primeraPared(p, v, spin = 0) {
  const b = new Ball(); b.set({ ...p }, { ...v }); b.spin = spin; const out = [];
  for (let t = 0; t < 4; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) { if (e.type === 'front' || e.type === 'left' || e.type === 'floor') return { tipo: e.type, x: e.x, y: e.y, z: e.z, t }; } }
  return null;
}
// (lo que hace la pelota después de la pared izquierda: a qué altura llega al frontis; −1 si bota antes)
function trasPared(p, v, spin = 0) {
  const b = new Ball(); b.set({ ...p }, { ...v }); b.spin = spin; const out = [];
  for (let t = 0; t < 4; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) { if (e.type === 'front') return e.y; if (e.type === 'floor') return -1; } }
  return -1;
}
// (la velocidad para que la pelota dé en el punto meta en el tiempo T: se corrige el punto al que se apunta hasta que la pelota, con su
// rozamiento y su efecto, da en el que se pide —pasadas—)
function apuntaA(p, meta, T, spin, pasadas = 4) {
  const ap = { x: meta.x, y: meta.y, z: meta.z }; let v = aimVelocityTo(p, ap, T), mejor = null;
  for (let k = 0; k < pasadas; k++) {
    const h = primeraPared(p, v, spin); if (!h) break;
    const ex = h.tipo === meta.tipo ? (meta.tipo === 'left' ? h.z - meta.z : h.x - meta.x) : 0, ey = h.tipo === meta.tipo ? h.y - meta.y : 0, e = Math.hypot(ex, ey);
    if (h.tipo === meta.tipo && (!mejor || e < mejor.e)) mejor = { e, v };
    if (h.tipo !== meta.tipo || e < 0.03) break;
    if (meta.tipo === 'left') ap.z -= ex; else ap.x -= ex; ap.y -= ey;
    v = aimVelocityTo(p, ap, T);
  }
  return mejor ? mejor.v : v;
}
// (de la pared izquierda, la franja de alturas que deja la pelota buena en el frontis —ni bajo la chapa ni por encima de la raya—: muy
// baja y lejos del frontis, la pelota cae a la chapa; muy alta, se va por encima. Se guardan las últimas, que la vista previa pregunta
// cada fotograma)
const franjas = new Map();
function franjaPared(p, mz, T, spin, lo, hi) {
  const key = [Math.round(p.x * 2), Math.round(p.y * 4), Math.round(p.z * 2), Math.round(mz * 2), Math.round(T * 30), spin].join();
  const ya = franjas.get(key); if (ya) return ya;
  const W2 = COURT.W / 2, R = COURT.BALL_R, fy = (y) => trasPared(p, apuntaA(p, { x: -W2 + R, y, z: mz, tipo: 'left' }, T, spin, 2), spin);
  const okB = DP.bajo + 0.1, okA = DP.alto - 0.15; let yLo = lo, yHi = hi;
  if (fy(lo) < okB) { let a = lo, b = hi; if (fy(hi) < okB) yLo = yHi = hi; else { for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (fy(m) < okB) a = m; else b = m; } yLo = b; } }
  if (yHi > yLo && fy(hi) > okA) { let a = yLo, b = hi; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (fy(m) > okA) b = m; else a = m; } yHi = Math.max(yLo, a); }
  const r = { lo: yLo, hi: yHi }; if (franjas.size > 80) franjas.clear(); franjas.set(key, r); return r;
}
// (¿es buena la jugada que sale? Tras el frontis, que bote dentro: ni al rebote sin botar ni pasado el último cuadro, ni fuera por la
// derecha; y el frontis, entre la chapa y la raya de arriba, y la pared izquierda, por debajo de su raya. '' si es buena; si no, por qué)
function mala(p, v, spin = 0, reb = true) {   // (reb false: la que llega al rebote antes del segundo bote también es «larga»: alRebote, en strike)
  const b = new Ball(); b.set({ ...p }, { ...v }); b.spin = spin; const out = []; let front = false, botes = 0;
  for (let i = 0; i < 720; i++) { i += vuela(b, 719 - i); out.length = 0; b.step(1 / 120, out);   // (de un salto por el aire: vuela, physics.js)
    for (const e of out) {
      if (e.type === 'front') { if (e.y < COURT.CHAPA + 0.05) return 'baja'; if (e.y > COURT.FRONT_TOP - 0.05) return 'alta'; if (!front && FEEL.tipo !== 'trinquete' && e.x > ladoX() - 0.05) return 'derecha'; front = true; }
      else if (e.type === 'left') { if (e.over || e.y > COURT.LEFT_LINE - 0.05) return 'alta'; }
      else if (e.type === 'back') { if (e.over || !front || !reb) return 'larga'; }   // (tras el frontis, el rebote es cancha: sigue; la que lo pasa por encima —over— se ha ido)
      else if (e.type === 'floor') { if (botes++) return ''; if (!front) return 'corta'; if (e.z > (FEEL.tipo === 'plaza' ? COURT.L - 0.4 : COURT.REBOTE)) return 'larga'; if (FEEL.tipo !== 'trinquete' && e.x > COURT.W / 2 - 0.05) return 'derecha'; if (FEEL.tipo === 'plaza' && e.x < -COURT.W / 2 + 0.05) return 'izquierda'; if (reb) return ''; }
    } }
  return 'larga';
}
// EL GANCHO Y LA CORTADA AL ANCHO, A TU MANDO (22 dic 2026; el autor: «siento que el gancho no tiene fuerza… es uno de los golpeos más veloces que hay
// en pelota. Está la cortada y el gancho. Hay que hacer que se pueda dirigir bien y que vaya rápido según pulsamos el botón, como si fuera una
// cortada»). Iban por dianaPared, que apunta al frontis: hacia la derecha la pelota se salía por el ancho, y para que no se saliera se la frenaba —de 40
// a 24 m/s con el joystick a tope— y se la devolvía siempre al mismo sitio, junto a la raya. Aquí manda cada cosa lo suyo:
//  · la carga, la velocidad (vel, en m/s), y nada la frena
//  · el joystick a un lado, dónde BOTA: poco a la derecha, por el centro; del todo, junto a la raya
//  · arriba o abajo, la altura en el frontis: abajo, a ras de chapa; arriba, dos metros más, y vuelve larga
// y0: la altura con el joystick en medio; ruido: lo que se aparta por lo bien o mal que se pega; zTope: lo más lejos que puede botar
const ANCHO_X = [0.4, 1.4];   // (dónde bota apuntando a la izquierda del todo —la de la pared, que es gancho igual— y con el joystick a un tercio)
function dianaAncho(p, a, vel, y0, spin, ruido, zTope = 30) {
  const raya = COURT.W / 2 - 0.35, ax = clamp(a.x || 0, -1, 1), ay = clamp(a.y || 0, -1, 1), bajo = COURT.CHAPA + 0.15;
  let bx = ax < 0.3 ? ANCHO_X[0] + (ax + 1) / 1.3 * (ANCHO_X[1] - ANCHO_X[0]) : ANCHO_X[1] + (ax - 0.3) / 0.7 * (raya - ANCHO_X[1]);
  let y = ay < 0 ? y0 + ay * (y0 - bajo) : y0 + Math.pow(ay, 1.2) * 2, u = clamp(bx * 0.6 + p.x * 0.4, -4, 4.8), T = 0, v = null;
  // (el punto del frontis desde el que bota en bx: por secante, que mover un poco el punto mueve mucho el bote)
  const da = (tx, ty, n = 5) => { let ptx = null, pdx = 0, mejor = null; for (let k = 0; k < n; k++) { const m = { x: tx, y: ty, z: 0, tipo: 'front' }; T = Math.max(0.12, Math.hypot(tx - p.x, ty - p.y, p.z) / vel); const w = apuntaA(p, m, T, spin, 3), L = landingOf(p, w, spin).land;
      const dx = L ? L.x - bx : 1; if (!mejor || Math.abs(dx) < mejor.d) mejor = { d: Math.abs(dx), v: w, m, z: L?.z ?? 99 }; if (Math.abs(dx) < 0.06) break;
      const g = ptx != null && Math.abs(tx - ptx) > 1e-3 ? clamp((dx - pdx) / (tx - ptx), 0.5, 6) : 1.9; ptx = tx; pdx = dx; tx = clamp(tx - dx / g, -COURT.W / 2 + COURT.BALL_R + 0.05, ladoX() - 0.12); } return mejor; };
  let r = da(u, y); for (let k = 0; k < 8; k++) { const why = r.z > zTope ? 'larga' : mala(p, r.v, spin); if (!why) break;
    if (why === 'larga' || why === 'alta') { if (y > bajo + 0.05) y = Math.max(bajo, y - 0.35); else vel *= 0.93; } else if (why === 'derecha') bx -= 0.35; else if (why === 'baja' || why === 'corta') y += 0.12; else bx += 0.35; r = da(r.m.x, y, 4); }
  if (ruido.x || ruido.y) { const m = { ...r.m, x: r.m.x + ruido.x, y: Math.max(COURT.CHAPA - 0.2, r.m.y + ruido.y) }; return { v: apuntaA(p, m, Math.hypot(m.x - p.x, m.y - p.y, p.z) / vel, spin, 3), meta: m }; }
  return { v: r.v, meta: r.m };
}
// el punto de la pared que pide el joystick (a: el joystick; nat: dónde pega el golpe de siempre, con el joystick en medio) y la
// velocidad para darle ahí, en el tiempo del golpe de siempre a esa distancia
function dianaPared(p, a, nat, spin, ruido, reb = true) {   // (reb: ¿puede llegar al rebote?)
  const W2 = COURT.W / 2, R = COURT.BALL_R, conPared = FEEL.tipo === 'izquierda';
  // (lo largo que se puede ir por la pared izquierda: hasta unos dos quintos de lo que hay del frontis a ti, nunca a tu altura)
  const zW = conPared ? clamp(Math.min(p.z * 0.42, p.z - 2), 0, 9) : 0;
  const u0 = nat.tipo === 'left' ? -W2 - clamp(nat.z, 0, zW) : clamp(nat.x, -W2 + 0.3, DP.raya - 0.3), y0 = clamp(nat.y, DP.bajo, DP.alto);
  // (a la derecha, del punto de siempre a la raya; a la izquierda, dos tercios del recorrido para el frontis, hasta la esquina, y el
  // último tercio para la pared, de la esquina hacia ti: donde más se juega, más fino)
  const esq = -W2 + 0.2, uR = DP.raya, ax = clamp(a.x || 0, -1, 1), ay = clamp(a.y || 0, -1, 1), kF = zW > 0.5 ? 0.66 : 1;
  let u = ax >= 0 ? u0 + ax * (uR - u0) : -ax <= kF ? u0 + (-ax / kF) * (Math.min(u0, esq) - u0) : esq - ((-ax - kF) / (1 - kF)) * zW;
  const enPared = conPared && u < esq - 0.02, mz = Math.max(0.3, -W2 - u + 0.2);
  const d0 = Math.hypot(nat.x - p.x, nat.y - p.y, nat.z - p.z) || 1, tiempo = (m) => Math.max(0.12, nat.t * Math.hypot(m.x - p.x, m.y - p.y, m.z - p.z) / d0);
  // (y la altura, más fina cerca del golpe de siempre y más rápida hacia los extremos: la curva, de exponente 1,35. En la pared, entre
  // lo más bajo y lo más alto que aún deja la pelota buena en el frontis)
  let lo = enPared ? DP.paredBajo : DP.bajo, hi = enPared ? DP.paredAlto : DP.alto;
  if (enPared) { const T0 = tiempo({ x: -W2 + R, y: y0, z: mz }), f = franjaPared(p, mz, T0, spin, lo, hi); lo = f.lo; hi = f.hi; }
  const yc = hi - lo > 0.4 ? clamp(y0, lo + 0.2, hi - 0.2) : (lo + hi) / 2, ky = Math.pow(Math.abs(ay), 1.35);
  let y = ay >= 0 ? yc + ky * (hi - yc) : yc - ky * (yc - lo);
  // (lo bien o mal que se pega: se aparta del punto, más de lado que de alto)
  u += ruido.x; y = clamp(y + ruido.y, enPared ? 0.5 : COURT.CHAPA - 0.2, (enPared ? COURT.LEFT_H : COURT.FRONT_TOP) + 0.6);
  const meta = enPared ? { x: -W2 + R, y, z: Math.max(0.3, -W2 - u + 0.2), tipo: 'left' } : { x: Math.max(-W2 + R + 0.05, u), y, z: 0, tipo: 'front' };
  // (el tiempo: el del golpe de siempre, a escala de la distancia)
  const T0 = tiempo(meta); let v = apuntaA(p, meta, T0, spin);
  // (Y QUE LA JUGADA SEA BUENA —16 dic 2026, noche; el autor: «estoy jugando y golpeando hasta el rebote y me marca como mala»—: con la diana
  // en lo alto del frontis y la carga a tope, el golpe salía a la velocidad del de siempre pero más alto, y volaba hasta el rebote sin botar
  // —medido: 78 de 750 golpes, todos a tope y hacia arriba; con la diana de antes, ninguno—. Ahora, si la pelota no va a botar dentro, sale
  // más bombeada y despacio, al mismo punto, como haría un pelotari que pega arriba; y, si ni así, un poco más abajo. Lo que se aparte el
  // golpe —el ruido— puede seguir mandándola fuera: eso es fallar)
  // (según por qué sería mala: larga, más bombeada y despacio —hasta el doble de tiempo— y luego un poco más abajo; por el ancho, un poco
  // más adentro; alta o baja, hacia el medio. Pocas vueltas: la vista previa lo pregunta mientras se apunta)
  let why = mala(p, v, spin, reb);
  if (why) { const m = { ...meta }; let Tm = 1;
    for (let k = 0; k < 14 && why; k++) {
      if (why === 'larga') { if (Tm < 1.95) Tm *= 1.16; else m.y -= 0.7; }
      else if (why === 'derecha') { if (m.tipo === 'front') m.x += m.x < -COURT.W / 2 + 1.6 ? 0.45 : -0.45; else m.z = Math.max(0.3, m.z - 0.8); Tm *= 1.05; }   // (junto a la esquina, la pelota sale de la pared izquierda cruzada: más afuera de la esquina)
      else if (why === 'izquierda') { if (m.tipo === 'front') m.x += 0.45; }
      else if (why === 'alta') m.y -= 0.5;
      else if (why === 'baja' || why === 'corta') { m.y += 0.4; if (Tm > 1) Tm /= 1.1; }
      m.y = clamp(m.y, m.tipo === 'front' ? DP.bajo : DP.paredBajo, m.tipo === 'front' ? DP.alto : DP.paredAlto); if (m.tipo === 'front') m.x = clamp(m.x, -COURT.W / 2 + COURT.BALL_R + 0.05, DP.raya);
      const w = apuntaA(p, m, T0 * Tm, spin, 3); why = mala(p, w, spin, reb); if (!why) { v = w; Object.assign(meta, m); }
    } }
  return { v, meta };
}
const TX_MIN = -COURT.W / 2 + 0.25;
let TX_MAX = COURT.W / 2 - 0.15;
const ponTope = () => { TX_MAX = FEEL.tipo === 'trinquete' ? COURT.W / 2 - 0.15 : ladoX() + 0.45; };   // (hasta un poco más allá de la chapa del lado del frontis: ladoX)
const unfold = (r) => (r.left ? -COURT.W - r.land.x : r.land.x);
function aimWide(p, lx, vel, spin = 0) {
  const ratio = PHYS.FRONT_FX / (spin ? PHYS.CUT_E : PHYS.FRONT_E);
  let tx = clamp(lx, TX_MIN, TX_MAX), best = null, bd = Infinity, ptx = null, pdx = null;
  for (let it = 0; it < 7; it++) {
    const v = vel(tx), r = landingOf(p, v, spin);
    if (!r.land) { best ||= v; break; }
    const dx = unfold(r) - lx;
    if (Math.abs(dx) < bd) { bd = Math.abs(dx); best = v; }
    if (Math.abs(dx) < 0.1) break;
    // (cuánto se mueve el bote al mover el punto del frontis: lo que trae de lado lo sigue llevando después)
    const gain = ptx != null && Math.abs(tx - ptx) > 1e-3 ? clamp((dx - pdx) / (tx - ptx), 0.6, 6) : 1 + ratio * r.land.z / Math.max(3, p.z);
    ptx = tx; pdx = dx; tx = clamp(tx - dx / gain, TX_MIN, TX_MAX);
    if (tx === ptx) break;
  }
  return best;
}
export class PelotaGame {
  /**
   * @param {object} o { mode: 'match'|'rally', target, level: 'facil'|'normal'|'dificil', autoplay, seed,
   *   pairs (partido por parejas), youRole ('delantero'|'zaguero'), youStats, rivalStats, youMateStats, rivalMateStats }
   */
  constructor(o = {}) {
    this.mode = o.mode || 'match';
    // (los retos del frontón, rules.js RETOS: van sobre el peloteo de entrenar, con el rival pasándote pelotas)
    this.reto = RETOS[o.reto] ? o.reto : null; if (this.reto) this.mode = 'rally';
    this.target = this.reto ? RETOS[this.reto].max : o.target || (this.mode === 'rally' ? 6 : 7);
    this.retoN = { tiros: 0, ok: 0, vidas: RETOS.peloteo.vidas };
    this.lvl = LEVELS[o.level] || LEVELS.normal; this.tol = TOL[o.level] || TOL.normal;
    // cualidades (de 1 a 5): tú, las que has ido ganando partido a partido (game/pelotariProgreso.js); el rival, las suyas
    // (fuerza, agilidad y velocidad). La precisión, la de los golpes: sin ella, 3, la media
    const Q = (s) => ({ fuerza: s?.fuerza ?? 3, agilidad: s?.agilidad ?? 3, velocidad: s?.velocidad ?? 3, precision: s?.precision ?? 3, style: s?.style || null });
    this.qual = { you: Q(o.youStats), rival: Q(o.rivalStats), youMate: Q(o.youMateStats), rivalMate: Q(o.rivalMateStats) };
    this.saqueLibre = !!o.saqueLibre;   // (el rey de la pista: el saque sin falta ni pasa)
    this.zurdo = { rival: !!o.rivalZurdo };   // (el rival zurdo: su mano mala es la derecha, la del ancho; ver calidad)
    // por parejas: cada lado con un delantero y un zaguero (tú eliges qué juegas; tu compañero, lo otro). El rival del
    // pueblo juega de delantero y saca
    this.pairs = !!o.pairs && this.mode === 'match';
    // el Cuatro y Medio (mano a mano): el saque entre la raya del 3 y la del 5, y en el tanto nada más allá del 4 y medio
    this.cuatro = !!o.cuatro && !this.pairs && this.mode === 'match';
    // (en el Cuatro y Medio el rival, más blando: la cancha corta le deja llegar a casi todo y lo largo no vale, así que con
    // el rival de siempre era casi imposible ganarle; el autor, 22 nov 2026: «extremadamente difícil ganar al rival».
    // Corre algo menos, reacciona más tarde, falla más y ataca menos; y tú llegas un poco mejor)
    if (this.cuatro) { const r = this.lvl.rival; this.lvl = { ...this.lvl, reach: this.lvl.reach + CUATRO.AYUDA.reach, rival: { ...r, speed: r.speed * CUATRO.AYUDA.speed, react: r.react + CUATRO.AYUDA.react, error: r.error + CUATRO.AYUDA.error, smart: r.smart * CUATRO.AYUDA.smart, dash: 1 + (r.dash - 1) * CUATRO.AYUDA.dash } }; }
    const yr = o.youRole === 'zaguero' ? 'zaguero' : 'delantero';
    this.role = this.pairs ? { you: yr, youMate: yr === 'delantero' ? 'zaguero' : 'delantero', rival: 'delantero', rivalMate: 'zaguero' } : {};
    this.clock = 0;
    this.autoplay = !!o.autoplay;
    // (EL UNO CONTRA UNO —27 dic 2026—: al rival lo lleva otra persona, con el segundo mando; hum, humano. Solo mano a mano)
    this.dos = !!o.dos && !this.pairs && this.mode === 'match' && !this.autoplay;
    // (tus manos y tu forma —29 dic 2026; manos.js, game/temporada.js—: solo en tus partidos contra la máquina. conMano lo da match.js: con cuál le vas a dar)
    this.manos = this.mode === 'match' && !this.reto && !this.dos ? o.manos || null : null; this.forma = this.manos ? o.forma ?? 0.7 : 0.7; this.conMano = null; this.viva = 0.5;
    // con la cámara (la pelota en casa, camaraCuerpo.js): el gesto llega algo tarde (la cámara y el detector, unas décimas)
    // y se da con el cuerpo, no con un dedo; el golpe dura algo más y el momento justo se mide descontando ese retraso
    this.camara = !!o.camara;
    this.tempo = this.lvl.tempo * (this.camara ? CAM_TEMPO : 1) * TEMPO_VER;
    // (en el trinquete, con herramienta, todo va más deprisa: la pala corta, la paleta y el xare; herramientas.js)
    this.herr = o.herr && HERRAMIENTAS[o.herr] ? o.herr : 'mano'; this.tempo *= HERRAMIENTAS[this.herr].tempo;
    let s = o.seed || (Math.random() * 1e9) | 0;
    this.rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // (la cabeza del rival: lo que va leyendo de cómo juegas, cabeza.js. Solo en los partidos; o.sinCabeza, para las pruebas)
    this.cab = this.mode === 'match' && !o.sinCabeza ? { rival: new Cabeza(this.lvl.rival.smart, this.rnd) } : {};
    if (this.reto === 'diana') this.nuevaDiana();
    this.ball = new Ball();
    this.score = { you: 0, rival: 0 };
    // (los descansos que le quedan a cada lado y el pedido para el próximo parón entre tantos)
    this.descansos = { you: descansosDe(this.target), rival: descansosDe(this.target) }; this.pedido = { you: false, rival: false }; this.descanso = null;
    this.streak = 0; this.best = 0;
    // (el súper golpe: la emoción y el golpe estrella de tu pelotari, que da match.js)
    this.emo = 0; this.misGolpes = 0; this.estrellaYo = SUPER_ESTRELLAS.includes(o.estrellaYo) ? o.estrellaYo : 'largo';
    this.players = {
      you: { id: 'you', x: 1, z: recvZ(), vx: 0, vz: 0, swing: 0, cool: 0, act: 'idle', actT: 0, face: 0, en: 1, idealAt: null },
      rival: { id: 'rival', x: -1, z: SERVE_Z, vx: 0, vz: 0, swing: 0, cool: 0, act: 'idle', actT: 0, face: 0, react: 0, en: 1 },
    };
    if (this.pairs) for (const id of ['youMate', 'rivalMate']) this.players[id] = { id, x: 0, z: 20, vx: 0, vz: 0, swing: 0, cool: 0, act: 'idle', actT: 0, face: 0, react: 0, en: 1 };
    this.ids = Object.keys(this.players);
    this.server = this.mode === 'rally' ? 'rival' : (o.firstServe || 'you');
    this.phase = 'intro'; this.phaseT = 0;
    this.events = [];
    this.pred = null; this.predT = 0;
    // (por: lo de cada lado para el resumen del final. hechos, los tantos que gana con su golpe, porque el otro no llega; de
    // ellos, los de saque, dejada, aire (golpeada antes del bote, por debajo del hombro), volea (antes del bote y a la
    // altura del hombro o más arriba), rebote (tras dar en la pared de atrás), cortada y dos paredes. fallos, los que pierde por mandar la pelota fuera, a la chapa, falta o pasa.
    // tantos: los pelotazos de cada tanto. alAire: tus golpes al aire. golpes: dónde golpeó cada lado, [x, z] en la cancha,
    // para el mapa del final; log: cada tanto en orden, con quién lo gana, cómo y el marcador, para el momento clave)
    const lado = () => ({ hechos: 0, fallos: 0, saque: 0, dejada: 0, aire: 0, volea: 0, rebote: 0, cortada: 0, dosparedes: 0, faltas: {} });   // (faltas: los fallos de cada uno, por cómo: chapa, largo, fuera…)
    this.stats = { hits: { you: 0, rival: 0 }, rallies: 0, longest: 0, rallyHits: 0, faults: {}, perfect: 0, voleas: 0, ganchos: 0, fuertes: 0, por: { you: lado(), rival: lado() }, tantos: [], alAire: 0, golpes: { you: [], rival: [] }, log: [] };
    this.leido = []; this.tantoG = null; this.alAire0 = 0;
    this.placeForServe();
  }
  emit(e) { this.events.push(e); }
  other(w) { return w === 'you' ? 'rival' : 'you'; }
  // lado de cada pelotari ('you' o 'rival') y los pelotaris de un lado
  side(id) { return id === 'you' || id === 'youMate' ? 'you' : 'rival'; }
  team(sd) { return this.pairs ? [sd, sd + 'Mate'] : [sd]; }
  // quién saca: en el mano a mano, el del lado que saca; por parejas, su delantero
  serverP() { return this.pairs ? this.team(this.server).find(id => this.role[id] === 'delantero') : this.server; }
  // (el que ha perdido el tanto y hace el ritual del saque, mano a mano: el que resta; RITO_PIERDE)
  quienBota() { return this.pairs ? null : this.other(this.server); }
  // cansancio: 0 con media energía o más; 1, sin energía
  tired(id) { const p = this.players[id]; return p ? clamp((EN.low - p.en) / EN.low, 0, 1) : 0; }
  // (¿te queda energía para el esprint a mano? El botón se apaga si no)
  puedeEsprint() { return (this.players.you?.en ?? 1) > EN.esprintMin; }
  /** Hasta dónde llega la fuerza del golpe (de 0 a 1) con el cansancio: entero, a tope; del todo cansado, a poco más de la mitad */
  powTope(id) { return 1 - this.tired(id) * 0.42; }
  /** El súper golpe: ¿se juega con él? (los partidos, tuyos; no los retos, el peloteo ni la demostración) ¿Está la emoción llena? */
  superOn() { return this.mode === 'match' && !this.reto && !this.autoplay && !this.dos; }   // (en el uno contra uno, sin súper golpe: de momento, los dos iguales)
  /** ¿Lo lleva una persona? Tú —si no va el piloto— y, en el uno contra uno, el rival. Un solo sitio que lo dice (antes, «who === 'you' && !this.autoplay» en veinte) */
  hum(who) { return who === 'you' ? !this.autoplay : !!this.dos && who === 'rival'; }
  /** Lo que pulsa cada uno: lo tuyo, lo que llega a update; lo del rival —en el uno contra uno—, lo del segundo mando */
  inpDe(who) { return (who === 'rival' && this.dos ? this.inp2 : this.inp1) || {}; }
  mandoDe(who) { return who === 'rival' ? this.mando2 || 0 : this.mando || 0; }
  superListo() { return this.superOn() && this.emo >= 1; }

  // ---------------------------------------------------------------- saque
  // (dónde va cada uno para el saque siguiente: por parejas, el delantero que saca, en el 7 (de ahí sale corriendo); su
  // zaguero, atrás a la derecha; los que restan: el zaguero junto a la pared en el 7 y el delantero delante, cerca de la pared
  // (fuera de la carrera del que saca). Mano a mano, el que saca en el 7 —el pelotari nuevo, con la carrera corta de la tele;
  // ritoDe lo pone match.js— y el que resta, atrás junto a la pared (en el Cuatro y Medio el saque cae corto: hacia el 5 y
  // más hacia el medio). placeForServe los pone ahí y, al acabar un tanto, van andando: vuelveAlSitio)
  sitiosSaque() {
    const out = {}, S = this.server;
    if (this.pairs) {
      for (const id of this.ids) { const del = this.role[id] === 'delantero';
        out[id] = this.side(id) === S ? { x: del ? SERVE_X : 3, z: del ? (this.ritoDe?.(id) ? (this.cuatro ? SERVE_FROM : SERVE_FROM7) : SERVE_FROM0) : Math.min(27, COURT.REBOTE - 5) } : { x: del ? RECV_DEL_X : RECV_X, z: del ? 12.5 : recvZ() }; }
    } else {
      const s = this.serverP(), r = this.other(this.server);
      out[s] = { x: SERVE_X, z: this.ritoDe?.(s) ? (this.cuatro ? SERVE_FROM : SERVE_FROM7) : SERVE_FROM0 };
      out[r] = { x: this.cuatro ? RECV_X_CUATRO : RECV_X, z: this.cuatro ? 18.5 : recvZ() };
    }
    return out;
  }
  placeForServe() {
    for (const id of this.ids || []) if (this.players?.[id]) this.players[id].est = null;   // (el que se tiró, de pie para el saque)
    const s = this.players[this.serverP()], T = this.sitiosSaque();
    for (const id of this.ids) { const p = this.players[id], t = T[id]; if (t) { p.x = t.x; p.z = t.z; } p.vuelve = false; p.vv = null; }
    for (const id of this.ids) { const p = this.players[id]; p.vx = p.vz = 0; p.swing = 0; p.act = 'idle'; }
    this.ball.set(vec(s.x + 0.35, 1.05, s.z - 0.35), vec()); this.ball.spin = 0;
    this.rally = null; this.serveTries = 0; this.runUp = false; this.saque = null; this.saquePend = null; this.listoT = null; this.enManoT = null;
  }
  start() { if (this.phase === 'intro') this.toServe(); }
  /** (El rey de la pista, reyPista.js) Entra otro rival: sus cualidades, su mano, su cabeza —lo que te había leído el de antes no lo
   *  sabe el nuevo— y descansado. Tú sigues como estás; descansa: lo que recuperas si vuelves de esperar en la fila. */
  cambiaRival(st, zurdo = false, descansa = 0) {
    this.qual.rival = { fuerza: st?.fuerza ?? 3, agilidad: st?.agilidad ?? 3, velocidad: st?.velocidad ?? 3, precision: st?.precision ?? 3, style: st?.style || null };
    this.zurdo.rival = !!zurdo;
    if (this.cab.rival) this.cab.rival = new Cabeza(this.lvl.rival.smart, this.rnd);
    this.players.rival.en = 1;
    if (descansa > 0) this.players.you.en = Math.min(1, (this.players.you.en ?? 1) + descansa);
  }
  toServe() {
    // (antes del saque, el descanso que se haya pedido: el tuyo, con el botón; el del rival, si va muy cansado)
    // (DESCANSOS COMO EN EL REGLAMENTO —16 dic 2026, noche; el autor: «revisa todo el reglamento y aplícalo al juego. Es la biblia del juego»;
    // reglamento de juego de la Federación Navarra, artículo 36—: «terminado un tanto, únicamente el equipo que lo haya ganado… podrá
    // solicitar un periodo de descanso», cinco como mucho por equipo y, «a partir del momento en que a uno de los dos equipos le faltan cinco
    // tantos para finalizar el partido, no más de dos». Antes lo tomaba cualquiera en cualquier parón. Ahora el pedido espera al primer
    // tanto que gane quien lo pide —el que gana, saca: this.server—; y tras una pasa que se repite no hay parón: no se ha acabado el tanto)
    this.topeDescansos();
    if (this.mode === 'match' && !this.descanso && !this.repite) {
      const quiere = (sd) => sd === this.server && this.descansos[sd] > 0 && (this.pedido[sd] || (sd === 'rival' && !this.hum('rival') && this.aiDescanso()));
      const sd = quiere('you') ? 'you' : quiere('rival') ? 'rival' : null;
      if (sd) return this.startDescanso(sd);
    }
    this.phase = 'serveWait'; this.phaseT = 0; this.placeForServe();
    this.emit({ type: 'serveReady', who: this.server, matchPoint: this.mode === 'match' && Math.max(this.score.you, this.score.rival) === this.target - 1 });
  }
  // (cinco por lado como mucho y, en cuanto a uno le faltan cinco tantos o menos, dos como mucho a cada uno: artículo 36)
  topeDescansos() {
    if (this.mode !== 'match' || !this.descansos) return;
    const tope = Math.min(this.target - this.score.you, this.target - this.score.rival) <= 5 ? 2 : 5;
    for (const sd of ['you', 'rival']) if (this.descansos[sd] > tope) this.descansos[sd] = tope;
  }
  /** Pides un descanso: va en el próximo parón entre tantos (si te quedan). Devuelve si queda pedido. */
  pideDescanso(sd = 'you') {
    if (this.mode !== 'match' || this.phase === 'end' || !(this.descansos[sd] > 0)) return false;
    this.pedido[sd] = !this.pedido[sd];   // (otra vez, lo retiras; si aún no ha empezado el saque, se toma ya: update)
    return this.pedido[sd];
  }
  // (el rival lo pide cuando su lado va muy cansado y aún le quedan; no dos seguidos)
  aiDescanso() {
    const ids = this.ids.filter(id => this.side(id) === 'rival'), en = Math.min(...ids.map(id => this.players[id].en));
    // (y uno listo lo pide también para cortarte una racha de cuatro tantos seguidos, una vez por partido: cabeza.js)
    const corta = !this.cortoRacha && (this.cab.rival?.racha || 0) >= 4 && this.lvl.rival.smart >= 0.55 && this.descansos.rival >= 1 && this.score.rival + this.score.you >= 6;
    if (corta && this.lastDescanso !== 'rival') { this.cortoRacha = true; return true; }
    return en < 0.32 && this.lastDescanso !== 'rival';
  }
  startDescanso(sd) {
    this.descansos[sd]--; this.pedido[sd] = false; this.lastDescanso = sd;
    this.descanso = { side: sd }; this.phase = 'descanso'; this.phaseT = 0; this.placeForServe();
    this.emit({ type: 'descanso', side: sd, left: this.descansos[sd] });
  }
  dropForServe() {
    this.lastDescanso = null;   // (ya se juega: el rival podrá volver a pedir otro más adelante)
    const s = this.players[this.serverP()];
    this.phase = 'servePrep'; this.phaseT = 0;
    // (la bota corriendo, hacia el suelo y con fuerza, como en el frontón: la pelota va hacia delante con el que saca, que
    // la sigue hasta golpearla. Su velocidad, en el tiempo de la pelota, que va más despacio que los jugadores: tempo)
    const k = SERVE_K / this.tempo;   // (algo hacia delante: se planta y la sigue, para tenerla a mano)
    // (sale de la mano derecha, donde la lleva: a su derecha, un poco por delante, a la altura de la cintura)
    const lado = this.ladoSaque?.[this.serverP()] || 0; this.bolaX0 = s.x + 0.26;
    this.ball.set(vec(s.x + 0.26, 0.9, s.z - 0.28), vec(s.vx * k + (lado ? (lado - 0.26) / SERVE_DERIVA : 0), -SERVE_DOWN, s.vz * k)); this.ball.spin = 0;
    this.prepBounces = 0; this.planSaque = null;
    if (lado) this.planeaSaque(s);
    s.act = 'bounce'; s.actT = 0;
    this.emit({ type: 'drop', who: this.serverP() });
  }

  // ---------------------------------------------------------------- golpeo
  // ¿Puede «who» golpear ahora? (le toca, la pelota ya dio en el frontis, no ha botado dos veces, está a su alcance)
  hittable(who) {
    const b = this.ball.p, pl = this.players[who];
    // (cansado, se llega peor: los brazos y las piernas no dan para tanto)
    const reach = (this.hum(who) ? this.lvl.reach * (this.mandoDe(who) ? MANDO.reach : 1) : 1.25) * (1 - this.tired(who) * 0.18);
    if (this.phase === 'servePrep') {
      if (who !== this.serverP() || this.prepBounces < 1) return false;
    } else if (this.phase === 'rally') {
      const R = this.rally;
      if (R.turn !== this.side(who) || !R.front || R.bounces > 1) return false;
      if (R.serve && R.bounces < 1) return false;           // el saque no se puede devolver de aire
      // (en la diana y las dejadas el rival solo te pasa pelotas: tu golpe no lo devuelve, se juzga solo)
      if (this.reto && this.reto !== 'peloteo' && this.side(who) === 'rival' && !R.serve) return false;
    } else return false;
    // (tirándose: desde la mano, que va por delante del cuerpo, mientras está en el aire; ya en el suelo, no llega a nada)
    if (pl.est) { const e = pl.est; if (e.t < EST.ventana[0] || e.t > EST.ventana[1] || e.pego) return false;
      return Math.hypot(b.x - pl.x - e.ux * EST.mano, b.z - pl.z - e.uz * EST.mano) < Math.max(0.9, reach * 0.8) && b.y > 0.08 && b.y < EST.alta + 0.15; }
    const d = Math.hypot(b.x - pl.x, b.z - pl.z);
    if (this.phase === 'rally' && (this.aireRaso(who, this.rally.bounces, b.y) || this.muyAlta(who, b.y))) return false;
    return d < reach && b.y > 0.1 && b.y < 2.4;   // (una dejada bota muy baja: se recoge casi a ras de suelo; arriba, hasta el gancho)
  }
  // ¿se tira ahora a por ella? La pelota que pasará dentro de 0,36 a 0,46 s lejos de su alcance pero a tiro de estirada,
  // baja y antes del segundo bote, si corriendo no llega (ni la tocará en el próximo medio segundo). Devuelve hacia dónde
  estiradaPara(who) {
    const pl = this.players[who], R = this.rally;
    if (!this.puedeEst?.[who] || pl.est || this.phase !== 'rally' || !R || R.turn !== this.side(who)) return null;
    if (this.pairs || (this.reto && this.reto !== 'peloteo')) return null;
    if (this.contactoEn(who, 0.55) != null) return null;
    const pr = this.prediction(), el = this.clock - (this.predAt ?? this.clock);
    for (const s of pr.samples) {
      const t = s.t / this.tempo - el; if (t < EST.desde) continue; if (t > EST.hasta) break;
      if (!s.front && !R.front) continue;
      const bn = R.front ? R.bounces + s.bounces : s.bounces; if (bn > 1) break; if (R.serve && bn < 1) continue;
      if (s.y < 0.12 || s.y > EST.alta || s.z > COURT.L + 2.5) continue;
      const dx = s.x - pl.x, dz = s.z - pl.z, d = Math.hypot(dx, dz), k = (d - EST.mano) / estAv(EST.golpe);
      if (k < EST.kMin || k > EST.kMax) continue;
      return { ux: dx / d, uz: dz / d, k };
    }
    return null;
  }
  // se tira: el cuerpo lo lleva ahora la estirada (movePlayers) y el clip lo pone match.js (st.estirada)
  tirate(who, c) {
    const pl = this.players[who];
    // (cuánto sitio hay hasta la pared o el final de la cancha en esa dirección: el último tercio se frena, en vez de pararse en seco contra ella)
    const hueco = (p, u, lo, hi) => u > 1e-3 ? (hi - p) / u : u < -1e-3 ? (lo - p) / u : Infinity;
    const D = Math.max(0.3, Math.min(hueco(pl.x, c.ux, ...ESTX()), hueco(pl.z, c.uz, 2, COURT.REBOTE)));
    pl.est = { t: 0, x0: pl.x, z0: pl.z, ux: c.ux, uz: c.uz, k: c.k, D, v0x: pl.vx || 0, v0z: pl.vz || 0, lado: c.ux >= 0 ? 'R' : 'L', pego: false };
    pl.swing = 0; pl.cola = false;
    this.emit({ type: 'estirada', who, lado: pl.est.lado });
  }
  // ¿se le va la pelota de las manos en un momento? (con la cámara, para no esperar más a leer el golpe entero)
  seVa(who, dt) {
    const b = this.ball, pl = this.players[who], k = dt * this.tempo * 2.5, reach = this.lvl.reach * (1 - this.tired(who) * 0.18);
    const nx = b.p.x + b.v.x * k, nz = b.p.z + b.v.z * k, ny = b.p.y + b.v.y * k;
    return Math.hypot(nx - pl.x, nz - pl.z) >= reach * 0.97 || ny < 0.16 || ny > 2.35;
  }
  // ¿está a punto de dejar de estar a tu alcance? Se aleja y en un momento sale de tu radio, o va a botar por segunda vez, o se te va por
  // arriba. (Para el rescate con el botón mantenido: BOTON_WIN. A diferencia de seVa, la pelota que va a botar por primera vez no se va:
  // botará y subirá otra vez hacia ti)
  // (el toque que llega una pizca tarde: la tenías a mano hace menos de GRACIA y aún está cerca, en el aire, en tu turno)
  gracia(who) {
    const pl = this.players[who], R = this.rally, b = this.ball.p; if (botonViejo() || this.phase !== 'rally' || !R || R.turn !== this.side(who) || R.bounces > 1 || pl.manoAt == null || this.clock - pl.manoAt > GRACIA + (this.mando ? MANDO.gracia : 0)) return false;
    const reach = this.lvl.reach * (1 - this.tired(who) * 0.18); if (b.y < 0.1 || b.y > 2.4) return false;
    // (o si va tan rápida que en ese momento se ha ido más lejos: hasta GRACIA_LEJOS de donde la tenías. Se le pega desde ahí —manoP—)
    return Math.hypot(b.x - pl.x, b.z - pl.z) < reach * 1.15 || (!!pl.manoP && Math.hypot(b.x - pl.manoP.x, b.z - pl.manoP.z) < GRACIA_LEJOS);
  }
  // (Y EN SU INSTANTE JUSTO, VAYA COMO VAYA LA PANTALLA —23 dic 2026—: la pelota se daba por tocada al acabar la imagen; en una larga —30 por segundo, o un
  // trompicón— ya había andado 10 o 20 cm más, y la mano, que llegaba donde tocaba, volvía atrás a por ella. Se la devuelve a donde estaba en ese instante:
  // «tarde», los segundos que se ha pasado, como mucho lo que dura la imagen)
  // (Y SI CAE ANTES, TAMBIÉN —26 dic 2026—: la máquina pega en la imagen más cercana a su cita, y la mitad de las veces esa imagen es hasta media imagen ANTES: la
  // pelota aún estaba 5-12 cm más allá de donde el cuerpo llevaba la mano —el sitio de la cita, que es el que se le dice—, la mano saltaba a por ella en esa misma
  // imagen y se quedaba a medias: en 3-4 de cada 100 derechas la palma, a 16-20 cm de la pelota con el brazo aún doblado. Ahora se la adelanta a su instante igual
  // que se la atrasaba. SIN=__instanteTarde: solo si cae tarde, como antes)
  alInstante(tarde, dt) {
    this.tarde = 0;   // (y cuánto hace de ese instante al dibujar esta imagen: lo que el cuerpo ha andado ya; match.js, swingAnim)
    if (globalThis.__contactoViejo || !(Math.abs(tarde) > 0.0005) || tarde > dt * 1.5 || (tarde < 0 && (globalThis.__instanteTarde || tarde < -dt))) return;
    const p = this.ball.p, v = this.ball.v, k = Math.max(-dt, Math.min(tarde, dt)) * this.tempo;
    if (p.y - v.y * k < 0.06) return; p.x -= v.x * k; p.y -= v.y * k; p.z -= v.z * k; this.tarde = Math.max(0, Math.min(tarde, dt));
  }
  // (el saque, al bajar por su altura)
  saqueAlInstante(dt) { const b = this.ball, y = this.saqueY(); if (b.v.y < -0.1 && b.p.y < y) this.alInstante((y - b.p.y) / -b.v.y / this.tempo, dt); }
  // (EL GOLPE, CUANDO LA PELOTA LLEGA A LA MANO —23 dic 2026; el autor: «cómo calcula el cuerpo, el golpeo, el contacto con la pelota, es la base del juego»—.
  // Soltando el botón una pizca antes, se golpeaba en cuanto la pelota entraba en tu alcance: a metro y medio de ti, o a dos metros de altura, donde no hay
  // mano que llegue. Ahora, si aún se te acerca, el golpe la espera: hasta el momento justo —idealAt, cuando pasa más cerca de la mano—, como mucho 0,3 s y
  // nunca hasta que se te vaya. Y lo bien que sale se mide igual que antes, por cuándo le diste: en el instante en que ya se habría dado —tocaQ—. Con la
  // cámara, no: ya espera. SIN=__golpeYa, como antes)
  aunLlega(who, dt, cola) {
    const pl = this.players[who]; if (globalThis.__golpeYa || cola || this.camara || this.phase !== 'rally' || !this.hittable(who) || pl.swing <= dt * 1.5) return false;
    const aire = this.volley(), ref = aire ? pl.idealAt?.v : pl.idealAt?.b, b = this.ball;
    if (aire && b.p.y + b.v.y * dt * this.tempo * 2.5 < 0.22) return false;   // (de aire y a punto de botar: ya, que se le dio de aire)
    return ref != null && this.clock < ref - 0.012 && ref - this.clock < 0.3 && !this.escapa(who, dt);
  }
  timingTu(cola) { const you = this.players.you, ref = this.volley() ? you.idealAt?.v : you.idealAt?.b ?? you.idealAt?.v; return cola ? 0 : ref != null && Math.abs(this.clock - ref) < 0.8 ? this.clock - ref - (this.mando || 0) : null; }
  escapa(who, dt) {
    const b = this.ball, pl = this.players[who], R = this.rally, reach = this.lvl.reach * (1 - this.tired(who) * 0.18), k = Math.max(dt, 1 / 60) * this.tempo * 2.2;
    const dx = b.p.x - pl.x, dz = b.p.z - pl.z, nx = b.p.x + b.v.x * k, nz = b.p.z + b.v.z * k, ny = b.p.y + b.v.y * k;
    const sale = Math.hypot(nx - pl.x, nz - pl.z) >= reach * 0.96 && dx * b.v.x + dz * b.v.z > 0;
    return sale || (R && R.bounces >= 1 && ny < 0.14 && b.v.y < 0) || (ny > 2.36 && b.v.y > 0);
  }
  // ¿la tocarías ahora de volea (antes del bote) o de gancho (alta, por encima del hombro)? Para el botón de golpe y el golpe
  volley() { const R = this.rally; return this.phase === 'rally' && !!R && R.front && R.bounces === 0 && !R.serve; }
  // (y de las que son volea o gancho: del cuadro 5 hacia delante, AIRE_HASTA; volley(), solo si aún no ha botado)
  deVolea() { return this.volley() && delCinco(this.ball.p.z); }
  overhead() { return this.phase === 'rally' && this.ball.p.y >= GANCHO_Y; }
  // (EL GANCHO, COMO LO CUENTA EL AUTOR, 3 dic 2026: «si voy a darle de aire antes de que bote la pelota y estoy haciendo una
  // dirección hacia la derecha, va a ser un gancho». De aire, apuntando hacia la derecha y con la pelota del pecho para arriba;
  // o, como antes, por encima de la cabeza. El mismo para ti y para la máquina, y el que prepara el pelotari: match.js, armaPara)
  // (desde el 8 dic, noche: solo el joystick —o el plan de la máquina— lo pide; la alta que no va a la derecha es volea. pideGancho)
  esGancho(aim, s, tuyo = false) { return this.deVolea() && (!!s?.gancho || quiereGancho(aim, this.ball.p.y, this.ball.p.x, tuyo)); }
  // (y nunca con la pelota baja: la máquina hacía ganchos a 26 cm del suelo, 3 dic 2026)
  // (LA ALTURA DEL GOLPE. El autor, 3 dic 2026: «no consigo ver el golpe normal, tanto de derecha como de izquierda». Medido en
  // partido: casi todos los golpes se daban con la pelota a 11-38 cm del suelo, recién botada, porque la máquina pegaba en cuanto
  // la tenía a mano. Un pelotari la deja subir y pega de la rodilla a la cintura: si la pelota sube tras el bote, aún está baja y
  // dentro de un momento seguirá a su alcance, espera)
  // (en: en otro momento que ahora —la pelota, p y v; el pelotari, pl; los botes, bn—, para saber cuándo la va a tocar: contactoEn)
  // (DE AIRE, LA MÁQUINA NO LE DA A RAS DE SUELO —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P23—. Medido en casi mil golpes de la máquina: de
  // bote, la mano siempre en la pelota, también a más de un metro del cuerpo; de aire a la altura de la volea, lo mismo; y TODOS los golpes con la mano lejos
  // —a 56-138 cm— eran de aire con la pelota por debajo de 60 cm, que no tiene gesto: nueve de mil, y uno de cada tres, al aire. Al juego le valía cualquier
  // altura de 10 cm a 2,4 m dentro de su alcance. Ahora, antes del bote y por debajo de AIRE.suelo, para la máquina no está a mano: la deja botar y le da
  // después. Lo dicen aquí, una vez, hittable y la cuenta de la cita. Tú, como siempre: le das cuando pulsas. SIN=__aireRaso)
  aireRaso(who, bn, y) { return bn < 1 && y < AIRE.suelo && !this.hum(who) && !this.players[who]?.est && !globalThis.__aireRaso; }
  // (27 dic 2026, publicación 229: la cota sube de 60 a 80 cm, que es desde donde pega la volea —entre 60 y 80, con el gesto de la volea ya armado, la mano quedaba
  // a 77-96 cm—. Y POR ARRIBA, LO MISMO: con la pelota a más de dos metros el cuerpo no llega —cuatro golpes de cuatro, la mano a 77-97 cm; a 1,94 m, a 23—, y al juego
  // le valía hasta 2,40. Para la máquina, por encima de AIRE.techo tampoco está a mano: la deja bajar. (Y a 1,98 m, con la volea, a 43 cm: el techo, en 1,85; hasta
  // 1,80 m, 133 golpes de 133 con la mano en la pelota.) SIN=__muyAlta)
  muyAlta(who, y) { return y > AIRE.techo && !this.hum(who) && !this.players[who]?.est && !globalThis.__muyAlta; }
  dejaBotar(who) { const R = this.rally, pl = this.players[who]; return !!R && !!pl && !this.hum(who) && !R.serve && R.bounces < 1 && !globalThis.__aireRaso && pl.deBote === (R.hits || 0) && !this._aire?.[who]?.quiere; }
  mejorLuego(who, en = null) {
    const R = this.rally, b = en || this.ball; if (!R) return false; const bn = en ? en.bn : R.bounces, front = en ? true : R.front;
    // (de aire, si ha decidido cogerla de aire: espera mientras la pelota aún se le acerca, sigue a mano y a buena altura —así la
    // toca donde le queda en la mano del golpe, y no en cuanto entra en su alcance, a metro y pico—)
    // (Y DE BOTE, LO MISMO: QUE LLEGUE A LA MANO. Medido en un partido, 8 dic 2026, noche: la máquina daba la sotamano en cuanto la
    // pelota entraba en su alcance, a metro y medio por delante del cuerpo, y la pelota salía a un metro de la mano. Ahora, mientras se
    // le acerca y le seguirá a mano —a más de 62 cm, donde le queda la mano del golpe—, a buena altura y sin ir a botar otra vez, espera)
    const pl = en?.pl || this.players[who], t = 0.07, reach = 1.25 * (1 - this.tired(who) * 0.18), d0 = Math.hypot(b.p.x - pl.x, b.p.z - pl.z), d1 = Math.hypot(b.p.x + b.v.x * t - pl.x, b.p.z + b.v.z * t - pl.z), y1 = b.p.y + b.v.y * t;
    const acerca = d1 < d0 - 0.03 && d1 > 0.62 && d1 < reach * 0.95;
    // (Y LA QUE VA A COGER DE BOTE, LA DEJA BOTAR —27 dic 2026, la revisión golpe a golpe; tools/prueba-posturas.mjs, P21—. Sin haber decidido cogerla de aire, la máquina
    // se coloca para después del bote —interceptFor—, pero le pegaba en cuanto la pelota entraba en su alcance, botada o no: la que caía delante de ella, a menos de
    // 1,25 m, se la llevaba de aire a ras de suelo —a 15 cm— con el gesto armado para otro sitio y la mano a un metro o más. Un golpe entero al aire, uno o dos de cada
    // 400. Ahora, si de bote llega, espera al bote. SIN=__aireRaso, como antes)
    if (bn < 1) { const ai = this._aire?.[who]; if (this.dejaBotar(who)) return true; if (!ai?.quiere || !front || R.serve) return false;
      // (y si viene muy alta y bajando, a que baje a la altura del gancho o de la volea)
      const yA = ai.gancho ? AIRE.yG : AIRE.yV;   // (y si ya baja de esa altura y la tiene cerca, no espera más: se le iba a la cintura. 22 dic 2026)
      return ((acerca && (y1 > yA - 0.15 || d0 > 0.95)) || (b.v.y < -0.3 && b.p.y > yA + 0.2 && d1 < reach * 0.95)) && y1 > AIRE.y0 - 0.1 && y1 < 2.3; }
    // (Y POR DELANTE DEL CUERPO —23 dic 2026; el autor: «Estas posturas están mal»—: la pelota sube poco tras el bote y la máquina esperaba a lo más alto aunque
    // ya le hubiera pasado: uno de cada ocho golpes se daba con la mano por detrás de la cadera. La que viene del frontis se coge antes de que llegue a su
    // altura; lo que no haya subido, no sube. SIN=__pegaDetras)
    // (quitado el mismo día: pegando antes, la pelota le llegaba más baja y el rival Experto fallaba bastante más —tools/pelota-repite.mjs: repitiendo el golpe normal se
    // le ganaba el 63 % en vez del 45—. Que quede por delante lo hacen la colocación —interceptFor, la cita con sitio— y el cuerpo, que se arrima de cara al frontis.
    // __pegaAntes lo vuelve a poner, para comparar)
    if (globalThis.__pegaAntes && b.v.z > 0 && b.p.z + b.v.z * 0.02 > pl.z - DELANTE && d0 < reach * 0.95) return false;
    if (acerca && y1 > 0.16 && y1 < 1.6 && !(b.v.y < 0 && y1 < 0.3)) return true;
    // (la altura que busca en este golpe: interceptFor, yObj. Subiendo y aún baja, o bajando y aún alta, espera)
    const yObj = 0.65 + (((R.hits || 0) * 0.618 + (who === 'you' ? 0.3 : 0)) % 1) * 0.6;
    if (!((b.v.y > 0.3 && b.p.y < yObj - 0.05) || (b.v.y < -0.3 && b.p.y > yObj + 0.15))) return false;
    const t2 = 0.12;
    return Math.hypot(b.p.x + b.v.x * t2 - pl.x, b.p.z + b.v.z * t2 - pl.z) < reach * 0.95;
  }
  // (el golpe de la máquina, decidido antes de pegar, cuando empieza a armar: así arma el que de verdad va a dar —una dejada,
  // una cortada, un gancho— y no otro. Uno por cada golpe del peloteo)
  // (hacia dónde va a apuntar el golpe: tú, el joystick mientras mantienes el botón —o el del golpe ya soltado—; la máquina, su plan, si ya
  // lo ha decidido. Para la mano: pideIzquierda)
  aimDe(who) {
    if (this.hum(who)) return (who === 'rival' ? this.aimVivo2 : this.aimVivo) || ((this.players[who]?.swing || 0) > 0 ? this.players[who].aim : null);
    const R = this.rally; return R && this._plan?.k === who + ':' + (R.hits || 0) ? this._plan.s?.aim || null : null;
  }
  // (¿con la izquierda porque va a la derecha? Tú, siempre; la máquina, IZQ_ANCHO de las veces)
  izquierdaAncho(who, aim = this.aimDe(who)) {
    if (this.zurdo?.[who] || !pideIzquierda(aim)) return false;
    if (this.hum(who)) return true;
    const h = this.rally?.hits || 0; return ((h * 0.618 + (who === 'rival' ? 0.31 : 0.77)) % 1) < IZQ_ANCHO;
  }
  planDe(who) { const R = this.rally; if (this.phase !== 'rally' || !R) return null; const k = who + ':' + (R.hits || 0); if (this._plan?.k !== k) this._plan = { k, s: this.aiShot(who) }; return this._plan.s; }
  // CUÁNDO PODRÁ TOCARLA «who», en segundos de reloj desde ahora: la primera muestra de la predicción que entra en su
  // alcance con las mismas reglas que hittable (y que el saque: bajando del bote), con el pelotari siguiendo a la
  // velocidad que lleva. Para que el golpe se vea empezar antes del contacto: el armado a tiempo y el brazo bajando con la
  // cadera para llegar a la pelota justo cuando se toca (glbChar.js, armSwing; el autor, 2 dic 2026: «en los golpeos el
  // cuerpo gira un poco desde la cadera, que es ahí donde se hace la fuerza»). null si no le toca o tarda más de «hasta»
  // el tiempo hasta el golpe del saque, también antes del bote: con la física de la pelota y el bote con fuerza que le da el
  // que saca (SERVE_UP), hasta que baja por debajo de SAQUE_Y. Para que el brazo del saque arme y baje a su tiempo, seguido,
  // sin quedarse quieto armado (match.js, golpe entero del saque; 6 dic 2026)
  // (el bote del que trae el saque de Rekalde: cuánto tarda hasta el golpe, cuánto anda él frenando hasta entonces y el avance de
  // la pelota para que llegue, en el golpe, SAQUE_DELANTE por delante de él. El avance de la pelota, en línea recta con su
  // velocidad hacia delante —también después del bote—: se mide con una de prueba a 1 m/s)
  // (lo que anda el que saca del bote al golpe, frenando de v0 a SAQUE_PEGA_V: la misma cuenta que planeaSaque, con el tiempo de siempre)
  avanceSaque(v0) { const T = SAQUE_T / this.tempo, vH = Math.min(SAQUE_PEGA_V, v0), tau = Math.max(0.12, T / 3); return vH * T + (v0 - vH) * tau * (1 - Math.exp(-T / tau)); }
  planeaSaque(s) {
    const T = this.tcSaque(this.serverP(), 2.5) || 1, v0 = Math.max(0.3, -(s.vz || 0)), vH = Math.min(SAQUE_PEGA_V, v0), tau = Math.max(0.12, T / 3);
    const D = vH * T + (v0 - vH) * tau * (1 - Math.exp(-T / tau));
    const b = this.ball.clone(), z0 = b.p.z, h = 1 / 240; b.v.z = -1; let bot = 0, z1 = null;
    for (let ts = 0; ts / this.tempo <= T + 0.05; ts += h) { const ev = b.step(h, []); if (bot < 1 && ev.some(e => e.type === 'floor')) { bot = 1; b.v.y = Math.max(b.v.y, SERVE_UP); }
      if (bot >= 1 && b.v.y < 0 && b.p.y < this.saqueY()) { z1 = b.p.z; break; } }
    const avance1 = z1 != null ? z0 - z1 : 0, quiere = D + saqueDelante() - (s.z - z0);
    if (avance1 > 0.05) this.ball.v.z = -Math.max(0, quiere) / avance1;
    this.planSaque = { t: 0, v0, vH, tau };
  }
  // (la altura a la que pega el saque el que saca: más abajo el que trae el saque de Rekalde, ladoSaque, que lo pone match.js)
  saqueY() { return this.ladoSaque?.[this.serverP()] ? SAQUE_Y_BAJO : SAQUE_Y; }
  tcSaque(who, hasta = 1.6) {
    if (this.phase !== 'servePrep' || who !== this.serverP()) return null;
    const b = this.ball.clone(), h = 1 / 240; let bot = this.prepBounces;
    for (let ts = 0; ts / this.tempo <= hasta; ts += h) {
      const ev = b.step(h, []);
      if (bot < 1 && ev.some(e => e.type === 'floor')) { bot = 1; b.v.y = Math.max(b.v.y, SERVE_UP); }
      if (bot >= 1 && b.v.y < 0 && b.p.y < this.saqueY()) return (ts + h) / this.tempo;
    }
    return null;
  }
  contactoEn(who, hasta = 1) {
    const pl = this.players[who], R = this.rally; if (!pl) return null;
    const saque = this.phase === 'servePrep';
    if (saque) { if (who !== this.serverP() || this.prepBounces < 1) return null; }   // (antes del bote, no: al botar sube con SERVE_UP y la predicción no lo sabe)
    else if (this.phase !== 'rally' || !R || R.turn !== this.side(who)) return null;
    else if (this.reto && this.reto !== 'peloteo' && this.side(who) === 'rival' && !R.serve) return null;
    // (y dónde: contactoP, para que el golpe que se prepara sea el del lado y la altura donde la va a tocar)
    // (y si será antes del bote, bn 0: de aire, para armar el gancho o la volea; match.js)
    const en = (t, x, y, z, bn = null) => { this.contactoP = { x, y, z, bn }; return t; };
    // (LA CITA —23 dic 2026—: el instante en que se va a pegar, uno solo para el juego y para el cuerpo. La máquina la fija cuando le faltan tres décimas, al empezar a bajar el brazo, —driveAI—
    // y ya no cambia de idea con el brazo bajando; tú, el momento justo —idealAt—, que es cuando se da el golpe: aunLlega. SIN=__contactoViejo, como antes)
    if (!saque && !globalThis.__contactoViejo) { const maquina = !this.hum(who), pr = this.prediction(), el = this.clock - (this.predAt ?? this.clock), ref = maquina ? (pl.cita != null && pl.citaK === R.hits ? pl.cita : null) : this.camara ? null : this.volley() ? pl.idealAt?.v : pl.idealAt?.b, t = ref != null ? ref - this.clock : null;
      if (t != null && t > -0.03 && t < hasta && (maquina || t < 0.6)) { const q = this.enPrevision(pr, (Math.max(0, t) + el) * this.tempo); if (q && q.y > 0.08 && q.y < 2.5) return en(Math.max(0, t), q.x, q.y, q.z, R.front ? R.bounces + q.bounces : q.bounces); } }
    // (la máquina que la tiene a mano pero espera a que llegue mejor —mejorLuego—: el contacto, el de cuando la va a tocar, no ahora;
    // si no, el golpe que prepara cambiaba en el último instante, de sotamano a derecha o de volea a otra cosa)
    const espera = !saque && !this.hum(who) && this.mejorLuego(who);
    // (tú, de aire, aunque ya la tengas a mano: donde pasará más cerca —más abajo, si viene cayendo—, que es cuando le vas a dar; con la de
    // ahora, el golpe que se preparaba cambiaba imagen a imagen mientras la pelota caía, de volea a sotamano en el último instante)
    // (y de bote, lo mismo desde el 23 dic 2026: el golpe espera a que llegue a la mano, aunLlega)
    const tuAire = !saque && this.hum(who) && (R.bounces < 1 || !(globalThis.__golpeYa || globalThis.__contactoViejo));
    if (this.hittable(who) && !espera && !tuAire && (!saque || saqueBaja(this.ball, this.saqueY()))) return en(0, this.ball.p.x, this.ball.p.y, this.ball.p.z, saque ? null : R.bounces);
    // (el saque, con su vuelo después del bote, con la física de la pelota: le pega bajando, por debajo de SAQUE_Y; la
    // carrera ya le lleva a ella)
    if (saque) { const b = this.ball.clone(), h = 1 / 240;
      for (let ts = 0; ts / this.tempo <= hasta; ts += h) { b.step(h, []); if (b.v.y < 0 && b.p.y < this.saqueY()) return en((ts + h) / this.tempo, b.p.x, b.p.y, b.p.z); }
      return null; }
    const reach = (this.hum(who) ? this.lvl.reach : 1.25) * (1 - this.tired(who) * 0.18);
    // (el rival no coge de aire el cañonazo al fondo: lo deja botar; como en update)
    const deep = !this.hum(who) && R.bounces < 1 && this.ball.p.z > 22 && this.deepShot();
    const pr = this.prediction(), el = this.clock - (this.predAt ?? this.clock);
    const maquina = !this.hum(who), yObj = 0.65 + (((R.hits || 0) * 0.618 + (who === 'you' ? 0.3 : 0)) % 1) * 0.6; let mejor = null;
    // (de aire, si la máquina ha decidido cogerla de aire —aireDe—: donde la pelota pasa más cerca de ella sin echársele encima, como
    // en mejorLuego: ahí la va a tocar)
    const ai = maquina && R.bounces < 1 ? this._aire?.[who] : null; let aireM = null, aireT = null;
    // (LA MÁQUINA, CUÁNDO LA VA A TOCAR DE VERDAD —23 dic 2026—. Aquí se buscaba dónde pasaba la pelota más cerca de la altura que quería, y al pegar mandaba otra
    // regla —mejorLuego: que se acerque a la mano, que suba—: la tocaba hasta 7 centésimas antes de lo que el cuerpo esperaba, con la mano aún arriba y a
    // medio metro. Ahora se recorre el camino de la pelota con esa misma regla, y el primer sitio en que pegaría es ese. SIN=__contactoViejo, como antes)
    if (maquina && !globalThis.__contactoViejo) { const L = pr.samples, R1 = 1.25 * (1 - this.tired(who) * 0.18);
      for (let i = 0; i < L.length - 1; i++) { const s = L[i], t = (s.t + PREV_DT) / this.tempo - el; if (t < 0) continue; if (t > hasta) break; if (!s.front && !R.front) continue;
        const bn = R.front ? R.bounces + s.bounces : s.bounces; if (bn > 1) break; if ((R.serve && bn < 1) || (deep && bn < 1) || s.y <= 0.1 || s.y >= 2.4 || this.aireRaso(who, bn, s.y) || this.muyAlta(who, s.y)) continue;
        const px = pl.x + (pl.vx || 0) * t, pz = pl.z + (pl.vz || 0) * t; if (Math.hypot(s.x - px, s.z - pz) >= R1) continue;
        const n = L[i + 1], h = n.t - s.t || 1 / 120; if (!this.mejorLuego(who, { p: s, v: { x: (n.x - s.x) / h, y: (n.y - s.y) / h, z: (n.z - s.z) / h }, bn, pl: { x: px, z: pz } })) return en(t, s.x, s.y, s.z, bn); } }
    const dP = globalThis.__contactoViejo ? 0 : PREV_DT, deja = this.dejaBotar(who);
    for (const s of pr.samples) {
      const t = (s.t + dP) / this.tempo - el;
      if (t > hasta) { if (mejor) break; break; }
      if (!s.front && !R.front) continue;
      const bn = R.front ? R.bounces + s.bounces : s.bounces; if (bn > 1) break;
      if ((R.serve && bn < 1) || (deep && bn < 1)) continue;
      if (t < 0 || s.y <= 0.1 || s.y >= 2.4) continue;
      const dS = Math.hypot(s.x - pl.x - (pl.vx || 0) * t, s.z - pl.z - (pl.vz || 0) * t), llega = dS < reach;
      if (ai?.quiere && bn < 1 && llega && s.y > AIRE.y0 - 0.1) { const cA = costeAire(dS, s.y); if (!aireM || cA < aireM.d) { aireM = { t, x: s.x, y: s.y, z: s.z, bn, d: cA }; continue; } if (cA > aireM.d + 0.02) break; continue; }
      if (aireM) break;
      // (Y TÚ, DE AIRE, DONDE LA VAS A TOCAR: donde la pelota pasa más cerca de ti —como el momento justo, idealIn v—, no donde entra en tu
      // alcance. Medido con un jugador de joystick, 10 dic 2026 (el autor: «la postura de volea… a veces le cuesta entrar»): en una pelota que
      // cae, el primer punto a tu alcance estaba a 2,3 m de altura y el golpe se daba a 1,2; el golpe que se preparaba no era el que salía)
      if (!maquina && bn < 1 && llega) { const cA = costeAire(dS, s.y); if (!aireT || cA < aireT.d) { aireT = { t, x: s.x, y: s.y, z: s.z, bn, d: cA }; continue; } if (cA > aireT.d + 0.02) break; continue; }
      if (aireT && aireT.bn < 1) break;
      if (!maquina && llega && tuAire) { const cB = dS + Math.abs(s.y - 0.95) * 0.35; if (!aireT || cB < aireT.d) { aireT = { t, x: s.x, y: s.y, z: s.z, bn, d: cB }; continue; } if (cB > aireT.d + 0.02) break; continue; }
      if (aireT) break;
      // (la máquina, de bote, deja subir la pelota hasta su altura —mejorLuego—: el contacto, el de esa altura, para que el
      // golpe que prepara sea el que de verdad da. Antes armaba una sotamano, esperaba a que subiera y pegaba de derecha)
      if (llega && maquina && bn >= 1) { if (!mejor || Math.abs(s.y - yObj) < Math.abs(mejor.y - yObj)) mejor = { t, x: s.x, y: s.y, z: s.z, bn }; continue; }
      if (mejor) break;
      if ((bn < 1 && (deja || this.aireRaso(who, bn, s.y))) || this.muyAlta(who, s.y)) continue;   // (la que deja botar, de aire a ras de suelo y la muy alta: ningún sitio; dejaBotar, aireRaso, muyAlta)
      if (llega) return en(t, s.x, s.y, s.z, bn);
    }
    if (aireM) return en(aireM.t, aireM.x, aireM.y, aireM.z, 0);
    if (aireT) return en(aireT.t, aireT.x, aireT.y, aireT.z, aireT.bn);
    if (tuAire && this.hittable(who)) return en(0, this.ball.p.x, this.ball.p.y, this.ball.p.z, R.bounces);
    return mejor ? en(mejor.t, mejor.x, mejor.y, mejor.z, mejor.bn) : null;
  }
  // el momento justo para golpear: cuándo pasa la pelota más cerca de ti, en segundos de reloj desde ahora, de bote (b:
  // tras botar, el golpe de siempre) y de volea (v: antes del bote), o null si no viene a ti. Se mira en la predicción de
  // la pelota (la misma que usa el rival)
  idealIn(who = 'you') {
    const R = this.rally, pl = this.players[who];
    if (this.phase === 'servePrep') { if (this.serverP() !== who) return null; }
    else if (this.phase !== 'rally' || !R || R.turn !== this.side(who)) return null;
    const pr = this.prediction(), best = { b: null, v: null }, bd = { b: Infinity, v: Infinity };
    for (const s of pr.samples) {
      let k = 'b';
      if (this.phase === 'rally') { if (!s.front && !R.front) continue; const bn = R.front ? R.bounces + s.bounces : s.bounces; if (bn > 1) break; if (R.serve && bn < 1) continue; k = bn < 1 ? 'v' : 'b'; }
      else if (s.bounces > 1) break;
      if (s.y < 0.2 || s.y > 2.3) continue;
      const d0 = Math.hypot(s.x - pl.x, s.z - pl.z), d = k === 'v' ? costeAire(d0, s.y) : d0 + Math.abs(s.y - 0.95) * 0.35;   // (de aire, arriba: AIRE_Y)
      if (d < bd[k]) { bd[k] = d; best[k] = s; }
    }
    const el = this.clock - (this.predAt ?? this.clock), at = (k) => best[k] && bd[k] < 1.6 ? Math.max(0, best[k].t / this.tempo - el) : null;
    const r = { b: at('b'), v: at('v') };
    return r.b == null && r.v == null ? null : r;
  }
  // lo bien que sale el golpe: la altura a la que la tocas (a media altura, o arriba si es un gancho), lo cerca que la
  // tienes y, sobre todo, el momento (timing: segundos de más o de menos respecto al momento justo; null, sin medir)
  quality(who, timing = null) {
    const b = this.ball.p, pl = this.players[who];
    const reach = this.hum(who) ? this.lvl.reach : 1.25;
    const qh = this.deVolea() ? 1 - clamp(Math.abs(b.y - AIRE_Y) - 0.35, 0, 0.9) / 0.9 : b.y >= GANCHO_Y ? 1 - clamp(Math.abs(b.y - 1.75) - 0.25, 0, 0.8) / 0.8 : 1 - clamp(Math.abs(b.y - 0.85) - 0.35, 0, 1.1) / 1.1;
    const qd = 1 - clamp(Math.hypot(b.x - pl.x, b.z - pl.z) - 0.45, 0, reach) / reach;
    const tol = this.tol * (this.deVolea() ? 0.75 : 1) * (this.camara && who === 'you' ? 1.5 : this.mando && who === 'you' ? 1.3 : 1);   // (de volea, el momento justo es más justo; con la cámara, bastante menos)
    const qt = timing == null ? 0.75 : 1 - clamp(Math.abs(timing) / tol, 0, 1);
    // (de diestro, lo pegado a la pared izquierda cuesta: el golpe sale peor cuanto más ajustada viene. Al zurdo, al revés:
    // lo que le cuesta es lo que se va al ancho, a su derecha, lejos de la pared; lo que le dice tu botillero, botillero.js)
    const wall = (this.zurdo[who] ? clamp((1.0 - (COURT.W / 2 - b.x)) / 0.7, 0, 1) : clamp((1.0 - (b.x + COURT.W / 2)) / 0.7, 0, 1)) * (0.2 - this.qual[who].agilidad * 0.025);
    // (lo que llega: un pelotazo a tope del otro cuesta controlarlo y sale peor; uno flojo se coge cómodo. 17 nov 2026)
    // (18 nov: a ti, con ayuda, la mitad de ese castigo o menos: con el pelotazo del rival fallabas enseguida)
    const U = this.ultimo, kLl = this.hum(who) ? clamp(1 - this.lvl.assist * 0.45, 0.25, 1) : 1, llega = U && U.who !== who ? clamp((U.v - 24) / 14, 0, 1) * 0.2 * kLl - clamp((19 - U.v) / 8, 0, 1) * 0.06 : 0;
    return clamp(0.25 * qh + 0.25 * qd + 0.5 * qt + (this.hum(who) ? this.lvl.assist * 0.04 : 0) - wall - this.tired(who) * 0.3 - llega, 0, 1);   // (cansado, peor)
  }
  // Elige el golpe: aim = {x, y} de −1 a 1 (x: izquierda/derecha, y: arriba = largo, abajo = dejada); req: golpe pedido
  // con su botón ('dejada' o 'cortada'; true es la dejada, como antes); pow: fuerza de 0 a 1 (cuanto más se mantiene
  // pulsado el golpe, más fuerte: más rápido y más largo; a tope cuesta más afinar)
  // at: desde dónde (para la vista previa: el sitio donde se va a golpear); dry: solo calcula el golpe, sin azar y sin
  // tocar la pelota (la marca de puntería de la cancha)
  // o: { timing (segundos de más o de menos respecto al momento justo: pronto, negativo; tarde, positivo), volea, gancho }
  // (con la cámara, la cortada del rival, más despacio: CAM_CORTADA. La tuya y la de tu compañero, como siempre)
  cortaCam(who) { return this.camara && who !== 'you' && who !== 'youMate' ? CAM_CORTADA : 1; }
  strike(who, q, aim = { x: 0, y: 0 }, req = false, pow = 0.5, dry = false, at = null, o = {}) {
    const b = this.ball, p = { ...(at || b.p) }, rnd = dry ? () => 0.5 : this.rnd, serve = this.phase === 'servePrep' || !!o.saque, aimRaw = { x: aim?.x || 0, y: aim?.y || 0 };   // (aimRaw: el joystick tal cual, para la diana en la pared)   // (o.saque: la vista previa del saque, antes de echar a correr)
    if (!serve && !delCinco(p.z) && (o.volea || o.gancho)) o = { ...o, volea: false, gancho: false, lejos: true };   // (de aire, pero más atrás del cinco: un golpe normal, tampoco la cortada al ancho, que es la de después del bote)
    let shot = 'normal', sub = '', v;
    ponTope();
    // (cansado ya no se pega tan fuerte: la carga no pasa de su tope, powTope; el aro del botón lo enseña)
    pow = clamp(Math.min(pow, this.powTope(who)), 0, 1);
    // (EL SÚPER GOLPE —ver SUPER—: con la emoción llena, GOLPE cargado a tope sale el golpe estrella de tu pelotari, perfecto. Y con el
    // público empujando, tus golpes, algo mejores)
    // (también en la vista previa —dry—, que la diana enseñe a dónde va de verdad; nunca en una estirada)
    const nH = serve ? 1 : (this.rally?.hits || 0) + 1, empujeYa = !dry && !serve && this.superOn() && nH >= SUPER.empuje;
    const superG = !o._nat && !o.estirada && !serve && who === 'you' && !req && this.superListo() && pow >= this.powTope(who) - 0.03;
    if (empujeYa && who === 'you') q = Math.min(1, q + SUPER.qEmpuje);
    // (la mano que duele pega más flojo y afina menos, y el taco gordo quita algo de tino: manos.js. El súper golpe, entero: con la grada en pie no se nota)
    const mano = this.manos && who === 'you' && !this.autoplay ? (serve ? 'd' : this.conMano?.() || 'd') : ''; if (mano && !superG) { pow *= this.manos.fuerza(mano); if (!serve) q = clamp(q - this.manos.tino(mano), 0, 1); }
    let superE = null;
    if (superG) {
      q = 1; pow = 1; superE = this.estrellaYo; if (superE === 'gancho' && !o.volea) superE = 'ancho';   // (el gancho, solo de aire: el autor, 8 dic. Si ya ha botado, rápida y pegada al ancho)
      const E = superE;
      if (E === 'cortada') { req = 'cortada'; aim = { x: aim.x || 0, y: -1 }; }   // (rasa, justo por encima de la chapa, y a toda velocidad)
      else if (E === 'dejada') { req = 'dejada'; pow = 0.05; aim = { x: aim.x || 0, y: -1 }; }   // (tocada apenas: muere junto al frontis)
      else if (E === 'dosparedes' && FEEL.tipo === 'izquierda') aim = { x: -1, y: -0.8 };   // (rasa y cruzada, al ancho)
      else if (E === 'gancho') { o = { ...o, gancho: true }; aim = { x: Math.max(0.4, aim.x || 0), y: aim.y || 0 }; }   // (de la pared hacia el ancho)
      else if (E === 'ancho') aim = { x: 0.85, y: -0.3 };
      else aim = { x: aim.x || 0, y: Math.max(0, aim.y || 0) };   // (el largo: a tope y sin error, al rebote)
    }
    let rawX = aim.x || 0;
    // el momento se nota en la dirección: pronto, la pelota se va a la izquierda (y algo más alta); tarde, a la derecha
    // (y más baja, hacia la chapa)
    const tm = o.timing || 0, tk = clamp(Math.abs(tm) / Math.max(0.05, this.tol), 0, 1.4);
    // (poco: lo que manda es el joystick; antes, tarde, una pelota del todo a la izquierda se quedaba a media cancha)
    // (28 nov: a ti, la mitad, 0,08: manda el joystick)
    // (16 dic 2026, el autor: «muchísimo más control hacia dónde va la pelota en todos los golpeos»: a ti, 0,03, casi nada)
    // (duro: lo fuerte que pega el que lleva la máquina, según el nivel: en Iniciación, como siempre; en Experto, casi como tú. Vale para el rival, para tu
    // compañero de parejas y para tu lado cuando lo lleva la máquina —la demostración—: solo con el rival, el tuyo de la máquina se quedaba con la fuerza de
    // antes y perdía 9-2 un partido tras otro, sin peloteos largos; lo vio tools/pelota-super.mjs, 22 dic 2026)
    const tuyo = this.hum(who), duro = tuyo ? 0 : clamp(((this.lvl.rival.smart ?? 0.5) - 0.2) / 0.7, 0, 1);
    if (!serve && tm) { rawX = clamp(rawX + Math.sign(tm) * tk * (tuyo ? 0.03 : 0.16), -1, 1); }
    // gancho: de volea y alta, con la izquierda, girando hacia la derecha: sale de arriba abajo hacia la contracancha. Con la
    // palanca arriba, en cambio, la alta se manda larga: decides tú. Y con la palanca a fondo a la izquierda ya no es gancho
    // (antes acababa en la pared izquierda y se llamaba «gancho a la pared»): es una volea pegada a la pared. El autor, 17 de
    // noviembre de 2026: «el gancho siempre es de izquierda a derecha, desde la pared hacia la contracancha, hacia el ancho»
    // (y desde la izquierda o el centro: pegado a la raya del ancho ya no va de izquierda a derecha, es una volea)
    // (desde el 8 dic, noche, lo pide el joystick —pideGancho, en quien llama— y vale desde toda la cancha, también pegado a la raya del
    // ancho: «de volea en dirección hacia la derecha, es un gancho de izquierda»)
    // (y la de la pared izquierda, de aire, gancho aunque el joystick vaya a la izquierda: sale igual hacia el ancho; quiereGancho)
    const gancho = !serve && !!o.gancho && !req && (rawX >= -0.6 || p.x < -COURT.W / 2 + GANCHO_PARED);
    if (!serve) aim = { x: aimSide(rawX), y: (aim.y || 0) - (tm > 0 ? tk * (tuyo ? 0.08 : 0.25) : 0) };
    // (Y SI HA BOTADO, CORTADA AL ANCHO. El autor, el mismo día: «Si le dejo botar, puede ser que haga una cortada al ancho». GOLPE cargado —desde un
    // tercio— y el joystick a la derecha, con la pelota ya botada: rasa y rápida, junto a la raya, por el camino de la cortada. Un toque sin cargar, el
    // golpe suave de siempre)
    const anchoTu = tuyo && !serve && !req && !gancho && !o.volea && !o.lejos && !o.estirada && !superG && pow >= 0.3 && pideIzquierda(aimRaw) && p.y > 0.3;
    const arriba = serve || who !== 'you' ? 0 : clamp(((aim.y || 0) - 0.8) / 0.2, 0, 1);   // (tu joystick arriba del todo; los demás no apuntan a la raya)
    // (a tope cuesta más afinar; menos a quien tiene fuerza, más a quien no. Y con precisión, todo un poco más fino: a 5,
    // un décimo menos de error que a 3)
    // (28 nov, el autor: «mucho más control sobre la dirección de la pelota en todos los golpes, tanto izquierda derecha
    // como arriba y abajo»: tus golpes, con el 60 % del error de antes; el camino a trazos que se ve al cargar, más fiel)
    const err = ((1 - q) + Math.max(0, pow - 0.85) * 0.3 * (1.6 - this.qual[who].fuerza * 0.2)) * (1.15 - this.qual[who].precision * 0.05) * (this.hum(who) ? 0.6 : 1), forceDrop = req === true || req === 'dejada';
    // (al rebote solo llega el golpe a tope, con el joystick arriba, en su momento —q— y bien colocado: con sitio por delante y por detrás, la
    // pelota entre la cadera y el pecho y un pelotari con fuerza. O el súper golpe de quien lo tiene de golpe estrella. La vista previa no lo
    // promete —o.previa—, porque depende de cómo le des)
    const alRebote = o._reb ?? (!serve && !req && !this.cuatro && !o.volea && ((superG && superE === 'largo') || (!o.previa && pow > 0.93 && aim.y > (tuyo ? GOLPE_TU.arriba : 0.4) && q >= PLENO.q && this.qual[who].fuerza >= PLENO.fuerza && p.z > PLENO.z0 && p.z < PLENO.z1 && p.y > 0.55 && p.y < 1.55)));
    if (serve) {
      // el saque también se dirige: de lado, dónde bota (de pegado a la pared izquierda a junto a la raya del ancho), y
      // arriba o abajo, lo largo, entre la falta y el pasa. Con CORTADA, el saque cortado: rápido y raso, justo por encima
      // de la chapa; bota nada más pasar la falta y corre bajo. Antes el joystick solo movía el punto del frontis (a lo
      // ancho, poco) y no había saque de cortada
      shot = 'saque';
      // (del todo a la izquierda, el bote casi pegado a la pared, a un palmo: antes llegaba a 1,3 m y el autor, «cuando saco con
      // el botón de cortada no puedo arrimarlo más a la pared. Hay que tener un control absoluto», 16 de noviembre de 2026)
      // (sin tocar la palanca no bota en el medio: algo hacia la contracancha, a la derecha mirando al frontis, como sacan
      // los pelotaris; el autor, 20 de noviembre: «saca hacia el medio del frontón y tiene que sacar un poco más hacia la
      // contracancha». Los extremos, igual: del todo a la izquierda, pegado a la pared; del todo a la derecha, junto a la raya)
      const W2 = COURT.W / 2, sd = aimSide(rawX), OFF = Math.min(1.6, RAYA * 0.35), lx = clamp((sd < 0 ? OFF + sd * (OFF + W2 - 0.3) : OFF + sd * (RAYA - 0.08 - OFF)) + gauss(rnd) * err * 1.2 + errRaya(gauss(rnd), aimSide(rawX), err), -W2 + 0.18, W2 + 0.7), ay = clamp(aim.y || 0, -1, 1);
      if (req === 'cortada') {
        sub = 'saqueCortado';
        const f = pow01(pow), speed = (29 + q * 4 + f * 12) * this.cortaCam(who), T = Math.max(0.2, p.z / speed);
        const lzT = (this.cuatro ? clamp(11.1 + f * 2.8 + ay * 1.2, 10.9, 14.5) : FEEL.tipo === 'trinquete' ? clamp(18.3 + f * 3.8 + ay * 1.6, 18.0, 22.5) : clamp(14.9 + f * 3.8 + ay * 1.6, 14.6, 19.5)) + gauss(rnd) * err * 2.2;   // (en el trinquete, pasados los 17,5)
        // (la altura del frontis con la que bota ahí: cuanto más alta, más lejos; mal dado, puede ir a la chapa o a falta)
        let lo = COURT.CHAPA + 0.28, hi = 3.4, ty = lo;
        for (let i = 0; i < 10; i++) { ty = (lo + hi) / 2; const r = landingOf(p, aimVelocity(p, lx * 0.4, ty, T), 1); if ((r.land?.z ?? 99) < lzT) lo = ty; else hi = ty; }
        ty += gauss(rnd) * err * 0.22;
        v = aimWide(p, lx, (tx) => aimVelocity(p, tx, ty, T), 1);
      } else {
        // (la fuerza se nota: un saque flojo bota nada más pasar la falta y uno a tope, cerca del pasa)
        const trq = FEEL.tipo === 'trinquete' && !this.cuatro;   // (en el trinquete, el saque a pasar los 17,5 m, sin pasa)
        const f = pow01(pow), lim = this.cuatro ? [11.2, 16.6] : trq ? [18.6, 25.5] : [15.4, 23.4], bz = this.cuatro ? 12.6 + f * 3.4 : trq ? 19.8 + f * 4.6 : 16.8 + f * 5.4;
        // (y en tu saque, el joystick arriba o abajo recorre de la falta al pasa, con la fuerza que sea: antes afinaba 3 m)
        // (TU SAQUE PUEDE SER FALTA O PASA —24 dic 2026; el autor: «cuando vayamos a sacar podemos cometer falta, que es que la pelota no llegue hasta
        // la línea. Y en el saque también podemos cometer pasa, que se pase de la línea»—: el joystick recorría de 15,4 a 23,4 m con la fuerza que
        // fuera y tu saque no llevaba error: ni queriendo se quedaba corto —la falta, a 14 m— ni se pasaba —la pasa, a 24,5—. Ahora los dos topes se
        // abren con la fuerza: casi sin cargar y con el joystick hacia abajo, se queda antes de la falta (hasta 12,8 m); cerca del tope de fuerza y
        // con el joystick arriba, se pasa (hasta 25,6 m). Con el joystick quieto no hay falta ni pasa, y el camino a trazos lo enseña antes de soltar.
        // Solo en el frontón de pared izquierda; el Cuatro y Medio y el trinquete tienen sus rayas. Lo vigila tools/pelota-saque-falta.mjs)
        if (tuyo && !this.cuatro && !trq && !globalThis.__saqueSinFalta) { lim[0] -= 2.6 * clamp(1 - f / SAQUE_FALLA.flojo, 0, 1); lim[1] += 2.2 * clamp((f - SAQUE_FALLA.tope) / (1 - SAQUE_FALLA.tope), 0, 1); }
        const lz0 = tuyo && !globalThis.__dianaVieja ? (ay < 0 ? bz + ay * (bz - lim[0]) : bz + ay * (lim[1] - bz)) : bz + ay * (this.cuatro ? 1.2 : 3);
        const landZ = clamp(lz0, lim[0], lim[1]) + gauss(rnd) * err * (this.cuatro ? 4.5 : 7.5), speed = 17.5 + q * 3 + f * 8;
        v = aimWide(p, lx, (tx) => solveShot(p, tx, landZ, speed).v);
        // (hacia dónde, para los comentarios: pegado a la pared izquierda o abierto, junto a la raya del ancho)
        sub = lx < -2.6 ? 'saquePared' : lx > 2.6 ? 'saqueAncho' : '';
      }
    } else if (forceDrop) {
      // dejada: la fuerza dice a qué altura pega: suave, justo encima de la chapa (muere enseguida); cargada, más
      // arriba (hasta unos 2 m) y bota algo más lejos
      // de lado, de pared a pared: del todo a la izquierda, al rincón de la pared izquierda; del todo a la derecha, junto a
      // la raya del ancho; con el joystick en medio, recta desde donde estás
      shot = 'dejada';
      const c0 = clamp(p.x * 0.4, -3, 3), lx = clamp((aim.x < 0 ? c0 + aim.x * (c0 + 4.6) : c0 + aim.x * (RAYA - 0.05 - c0)) + gauss(rnd) * err * 1.2 + errRaya(gauss(rnd), aim.x, err), -4.75, COURT.W / 2 + 0.7);
      // (y la velocidad: tocada apenas, muere junto al frontis; cargada, va más alta y más rápida y bota más atrás)
      // (Y DESDE LEJOS, MÁS DIFÍCIL —22 dic 2026—, como de verdad: a partir del cuadro 3, cuanto más atrás la haces, más se te puede ir, a la chapa o
      // alta, que bota larga y se la regalas al otro; más en los niveles altos. Antes salía igual de fina desde el 5 que desde el 2)
      const lejos = tuyo ? clamp((p.z - 11) / 10, 0, 1) * clamp(1.1 - this.lvl.assist * 0.45, 0.1, 1) : 0;
      const ty = dropHeight(pow, aim.y) + err * 0.6 + gauss(rnd) * err * 0.45 + (lejos ? gauss(rnd) * 0.24 * lejos + 0.12 * lejos : 0), T = p.z / (9.5 + q * 3 + pow01(pow) * 11);
      v = aimWide(p, lx, (tx) => aimVelocity(p, tx, ty, T));
      sub = lx < -3.4 ? 'dejadaTxoko' : lx > 3.2 ? 'dejadaAncho' : '';   // (al rincón de la pared o junto a la raya del ancho)
    } else if (req === 'cortada' || gancho || anchoTu) {
      // (EL GANCHO, UNA CORTADA DE AIRE HACIA LA CONTRACANCHA —21 dic 2026, noche; el autor: «los ganchos tienen que tener mucha más fuerza y salir
      // con más velocidad del frontis hacia la contracancha. El golpeo del gancho es igual que una cortada, pero al aire y hacia la derecha»—.
      // Antes iba por el camino del golpe normal: daba en el frontis a 4 o 6 m de alto y volvía bombeado, a 7-12 m/s, cuando la cortada vuelve a
      // 14-18. Ahora sale por aquí: raso, con su efecto, 4 m/s más rápido que la cortada y con sitio para correr un cuadro más)
      const alAncho = gancho || (!!o.volea && aim.x > 0.25);
      // cortada: fuerte y raso, muy ajustada a la chapa: vuelve baja y rápida, botando pronto y corriendo. Cuanto peor
      // el golpe, más se arriesga: uno flojo puede dar en la chapa
      // la fuerza dice a qué altura pega en el frontis: poco cargada, justo por encima de la chapa (rasa y peligrosa);
      // cargada del todo, a media altura del frontis (más segura y vuelve más larga). El joystick arriba o abajo
      // afina medio metro
      shot = 'cortada';
      const speed = (tuyo ? FUERZA.cortada(pow01(pow), q) : 24 + 3 * duro + q * 5 + pow01(pow) * (18 + 8 * duro)) * (o.volea ? 1.08 : 1) * this.cortaCam(who) + (alAncho ? 4 : 0);   // (de volea, aún más rápida: le quitas tiempo; la fuerza, de 24 a 42 m/s más la calidad)
      const lx = clamp((gancho ? 1.3 + aim.x * (aim.x < 0 ? 2.3 : RAYA - 1.3) : aim.x * (aim.x < 0 ? 4.55 : RAYA)) + gauss(rnd) * err * 1.1 + errRaya(gauss(rnd), aim.x, err), -4.8, COURT.W / 2 + 0.9);   // (dónde bota a lo ancho: de la pared a la raya; a tope al ancho, se puede ir fuera)
      const ty = cutHeight(pow, aim.y) + gauss(rnd) * err * 0.3;
      // a dos paredes: con el joystick bien a la izquierda, pega primero en la pared izquierda y después bajo en el
      // frontis, y sale cruzada hacia la derecha, rasa y rápida (como la dos paredes del golpe, pero cortada)
      // (desde media izquierda ya va a dos paredes: con la cortada no hay golpe «a la pared» con el que confundirla, y antes
      // había que llevar el joystick casi al tope y costaba controlarla. Cuanto más a la izquierda, antes toca la pared y
      // más cruzada sale; arriba, más larga; abajo, más corta)
      // (se apunta al bote, desde cualquier sitio: cuanto más a la izquierda el joystick, más cruzada sale, de bote al centro
      // a bote junto a la raya del ancho; arriba, más larga; abajo, más corta, junto al frontis)
      if (rawX < -0.45 && !serve && !gancho && FEEL.tipo === 'izquierda') {   // (en la plaza libre no hay pared para la dos paredes; en el trinquete, a la izquierda está la red)
        const ang = clamp((-rawX - 0.45) / 0.5, 0, 1);
        const tgt = { x: 0.8 + ang * 3.6 + gauss(rnd) * err * 0.9, z: clamp(7 + pow01(pow) * 5 + aim.y * 2.5, 5.5, 13.5) + gauss(rnd) * err * 1.6 };
        // (a ras de chapa como la cortada: en el frontis, cerca de su altura y nunca mucho más arriba; antes podía dar hasta
        // metro y medio por encima y salía larga)
        const r = twoWallsTo(p, speed, tgt, { low: 3, maxFront: ty + 0.55, minFront: COURT.CHAPA + 0.1, spin: 1 });
        if (r) { v = r.v; sub = 'cortDos'; }
      }
      if (!v) {
        let sp = speed; const zMax = cutMaxZ(pow, aim.y) + (tuyo ? 1 + pow01(pow) * 2 : 0) + (alAncho ? 3.5 : anchoTu ? 2 : 0) + gauss(rnd) * err * 1.2;
        // (si aun así botaría más lejos de lo que bota una cortada, más floja: muy rápida desde lejos, la pelota sale larga)
        for (let k = 0; k < 6; k++) { const T = Math.max(0.2, p.z / sp); v = aimWide(p, lx, (tx) => aimVelocity(p, tx, ty, T), 1); const r = landingOf(p, v, 1); if (!r.land || r.land.z <= zMax || sp < 18) break; sp *= 0.9; }
        sub = lx < -2.4 ? 'cortPared' : lx > 3.2 ? 'cortAncho' : '';
      }
      // (la cortada es con la derecha y hacia la pared izquierda. Hacia el ancho, a la contracancha, no es cortada: de aire,
      // con la izquierda, es un gancho; rasa, un golpe al ancho. Lo corrigió el autor el 14 de noviembre de 2026: «cuando le
      // damos de aire con la mano izquierda hacia la derecha [...] eso se llama gancho, no cortada»)
      // (desde el 8 dic, noche, gancho solo de aire —el autor: «de volea en dirección hacia la derecha, es un gancho de izquierda»—)
      if (gancho || anchoTu || (sub !== 'cortDos' && lx > 1.2)) { shot = o.volea || gancho ? 'gancho' : 'ancho'; sub = ''; }
    } else {
      // el joystick manda: de lado (x) dónde cae a lo ancho y de arriba abajo (y) lo largo; el error solo depende de lo
      // bien que se golpee (antes cada golpe tenía mucho azar y no se notaba hacia dónde se apuntaba)
      // la fuerza se nota: flojo, lento y corto (bota hacia el cuadro 4); a tope, rápido y largo (hacia el 7)
      const S = this.qual[who].fuerza;   // (la fuerza del pelotari: de 1 a 5)
      // (el golpe, con bombeo: da en el frontis por encima de la mitad, a unos 6 m desde el cuadro 4 y más arriba desde atrás,
      // y la pelota vuelve alta; la cortada es la que va de media pared abajo. De volea y de gancho, más tenso)
      // (desde más atrás, más fuerte: si no, para llegar tendría que dar arriba del todo)
      // (la carga manda de verdad, 17 nov 2026: el autor no notaba la diferencia entre un toque y mantener al 100 %. Un toque
      // sale lento, a la velocidad justa para llegar bien al frontis desde donde se pega; a medias, un golpe normal; a tope,
      // un pelotazo. Antes iba de unos 17 a unos 31 m/s y casi no se veía; ahora de unos 14-17 a unos 33-36, y a medias bastante menos que antes)
      // (18 nov: un toque sin cargar ya no es un regalo: sale como un golpe a un tercio, que bota hacia el cuadro 3-4 y a
      // unos 17 m/s; a tope, igual que antes. Tocando sin mantener, que es como se juega en el móvil, la pelota se quedaba en
      // el 2 y el rival remataba: de ahí que «hacen tanto enseguida»)
      // (13 dic 2026, «los golpes no se notan según si presionas más o menos»: un toque, más suave —0,18, antes 0,3— y a tope, más fuerte —21, antes 19—)
      const fz = this.hum(who) ? 0.18 + pow01(pow) * 0.82 : pow01(pow), vMin = 9 + clamp(p.z, 6, 30) * 0.32;
      // (y con tu joystick arriba, la fuerza que haga falta para llegar: con poca carga, arriba no cambiaba nada —un toque botaba a 10,3 m con
      // el joystick en medio y con él arriba del todo, porque a esa velocidad la pelota ya daba en lo más alto del frontis—. Ahora, arriba
      // del todo, sale como un golpe cargado al 80 %: la diana llega atrás aunque no cargues; la carga sigue diciendo el golpe con el
      // joystick quieto y es la única que da el pelotazo al rebote)
      const dianaN = tuyo && !globalThis.__dianaVieja, yUp = dianaN ? Math.max(0, aim.y || 0) : 0, fzV = fz + yUp * Math.max(0, 0.8 - fz), powL = pow + yUp * Math.max(0, 0.78 - pow);
      let tx, landZ, speed = Math.max(vMin, (9 + q * 3 + Math.pow(fzV, 1.25) * (tuyo ? GOLPE_TU.v : 21 + 6 * duro) + (S - 3) * 1.3) * (0.8 + clamp(p.z, 8, 30) / 62)) * (o.volea ? 1.1 : 1);
      // dos paredes: joystick en diagonal abajo-izquierda: pared izquierda, frontis y sale cruzada. El ángulo dice dónde
      // pega en la pared (cuanto más a la izquierda, antes la toca y más cruzada sale) y la fuerza, lo larga
      // (antes había que ir a la diagonal exacta abajo-izquierda y casi nunca salía: ahora basta con el joystick bien a la
      // izquierda sin subirlo; arriba-izquierda es la que va pegada a la pared, larga)
      // (a dos paredes con el joystick casi del todo a la izquierda; a medias, pegada a la pared)
      // (el ángulo, con todo el recorrido que queda del joystick, de 0,7 al tope, y algo de abajo; la fuerza dice lo larga
      // que sale, de la mitad de la cancha al cuadro 6: antes ese recorrido era la mitad y la fuerza se notaba poco)
      if (rawX < -0.7 && aim.y < 0.3 && FEEL.tipo === 'izquierda') {
        const ang = clamp(Math.pow(clamp((-rawX - 0.7) / 0.3, 0, 1), 0.85) + Math.max(0, -aim.y) * 0.3, 0, 1), lz = clamp(9 + pow * 8.5 + aim.y * 2.5 + gauss(rnd) * err * 2, 8, this.cuatro ? 14.6 : 19);
        // (y se apunta al bote: más a la izquierda, más cruzada, del centro al ancho)
        // (la altura en el frontis: con el joystick abajo, a ras de chapa; en medio, a media altura; arriba, más alta y
        // larga. Antes daba donde saliera, casi siempre a media pared, y no se podía ajustar a la chapa. El autor, 26 nov:
        // «que puedan ir más a ras de chapa, igual que las dos paredes»)
        const baja = Math.max(0, -aim.y), dpOpts = { low: 0.5 + baja * 3, minFront: COURT.CHAPA + 0.12 };
        // (con el joystick abajo, rasa: más baja en el frontis cuanto más abajo, sin dejar de llegar desde lejos)
        if (baja > 0) dpOpts.maxFront = COURT.CHAPA + 0.9 + pow * 1.4 + p.z * 0.06 - baja * 0.9;
        const r = twoWallsTo(p, speed + 1, { x: 0.6 + ang * 3.6 + gauss(rnd) * err * 0.9, z: lz }, dpOpts) || twoWallsTo(p, speed + 1, { x: 0.6 + ang * 3.6, z: lz });   // (más fuerza, más rápida y más larga)
        if (r) {
          shot = 'dosparedes'; v = r.v;
          sub = pow > 0.8 && aim.y < -0.6 ? 'dpPegada' : lz < 12 || pow < 0.3 ? 'dpCorta' : ang < 0.4 ? 'dpCruzada' : lz > 16 ? 'dpLarga' : '';
          if (sub === 'dpPegada') v.y = Math.min(v.y, v.y * 0.85);
        }
      }
      if (!v) {
        // el joystick manda de verdad: a la izquierda va a la izquierda (pegada a la pared del todo) y a la derecha, a
        // la derecha (al ancho del todo), en proporción a lo que se inclina; arriba larga y abajo corta. Se apunta al
        // bote y se corrige el punto del frontis hasta que cae ahí; el error solo depende de lo bien que se golpee
        // (lo largo lo dice sobre todo la fuerza: un toque se queda hacia el cuadro 2 o 3 y a tope va al 6 o 7; el joystick
        // arriba o abajo afina 4,5 m. Antes, de 13 a 21 m: entre poco y mucho apenas había diferencia, 13 nov 2026)
        // (17 nov: aún más: un toque bota hacia el cuadro 2 o 3, a medias hacia el 5 y a tope hacia el 8; el joystick afina 4 m)
        // (28 nov: el joystick arriba o abajo, 6 m; antes 4)
        // (LA DIANA, CON TODO EL JOYSTICK —16 dic 2026, noche; el autor: «la diana que sale cada vez que golpeamos para dirigir la pelota tiene
        // que ser mucho más flexible y dejarnos tener muchísimo más control y dirección sobre la pelota»—: lo largo lo decía casi todo la carga
        // —19,5 m— y el joystick solo afinaba 6; mientras cargabas, la diana se te iba sola hacia atrás. En tus golpes, ahora, la carga dice
        // dónde bota con el joystick quieto y hasta dónde llegas como mucho —y lo deprisa que va—; el joystick, abajo, la acorta hasta junto al
        // frontis y, arriba, la alarga hasta todo lo que da esa fuerza: con él solo se pone la diana en cualquier sitio de la cancha)
        // (EL GOLPE, MENOS LARGO Y AL REBOTE SOLO DE VEZ EN CUANDO —21 dic 2026, noche; el autor: «el golpe es demasiado. En los partidos normales
        // de pelota, alguna vez en la que golpeas bien y se coloca bien el pelotario y sí que llega al rebote, pero es raro… Suelen ser pocos a lo
        // largo del partido»—: a tope iba siempre al rebote, desde cualquier sitio y dado de cualquier manera. Ahora a tope bota hacia el cuadro
        // 6 y medio —antes, pasado el 9— y con el joystick arriba, hacia el 7; al rebote, solo lo que dice alRebote, arriba)
        // (MÁS POTENCIA EN TU GOLPE —24 dic 2026; el autor: «si conseguimos una buena postura y llegar con toda la energía y golpear, podemos llegar
        // hasta el rebote. Ahora mismo se queda un poco flojo. Hay que darle más potencia al golpe»—: a tope botaba hacia el cuadro 6 y medio —23,7 m—
        // desde cualquier sitio, y al rebote solo con el joystick casi arriba del todo. Tu golpe —GOLPE_TU—: a tope bota pasado el 7 —25 m— y con el
        // joystick arriba, hacia el 7 y medio; sale un poco más deprisa; y al rebote llega el golpe a tope, bien dado y bien colocado, con el
        // joystick solo un poco hacia arriba. Sigue siendo de vez en cuando —21 dic—: hace falta todo a la vez. Lo vigila tools/pelota-golpe-largo.mjs)
        const base = 7.5 + Math.pow(fz, 0.75) * (tuyo ? GOLPE_TU.base : 15.5), llega = Math.min(13 + q * 2 + powL * (tuyo ? GOLPE_TU.llega : 9) + clamp(p.z - COURT.FALTA, -4, 8) * 0.18 + (S - 3) * 1.3, COURT.L - 2.5);
        const depth = dianaN ? clamp(aim.y < 0 ? base + aim.y * (base - 6.5) : base + aim.y * Math.max(6, llega - base), 6.5, 27.5) : clamp(base + aim.y * 6, 6.5, 27.5);
        // (la tuya, a la izquierda, hasta 35 cm de la pared —antes 60—: más ancho de cancha para apuntar; 16 dic 2026, noche)
        let lx = aim.x * (aim.x < 0 ? (dianaN ? 4.65 : 4.4) : RAYA);   // (a la izquierda, del todo, a 60 cm de la pared, y la pasada por encima se evita abajo; a la derecha, a la raya)
        // a tope y largo, un pelotari con fuerza la manda al fondo: bota en el último cuadro y llega al rebote (la pared de
        // atrás), que la devuelve; uno flojo no llega
        // (a tope basta: no hace falta además el joystick arriba, solo no tirarlo hacia abajo)
        const rebote = alRebote;
        if (rebote) { shot = 'rebote'; landZ = clamp(28.8 + (S - 3) * 0.9 + (pow - 0.88) * 6, 26.5, 30.8) + rebDz(); speed += 5 + (S - 3) * 2; }   // (rebDz: el rebote, a 36 m)
        // (con el joystick arriba, más arriba en el frontis: un globo que pasa por encima del rival, para cuando está delante
        // tras una dejada o para que no la coja de aire; cuanto más arriba, más alto y más largo)
        // (28 nov: sin frenarla: antes, cuanto más arriba, más despacio, y como en lo alto del frontis ya no cabe más, botaba más
        // corta que con la palanca en medio; ahora arriba es siempre igual de larga o más)
        else if (aim.y > 0.6) { shot = 'largo'; landZ = dianaN ? depth : Math.max(depth, 19 + pow * 4 + (aim.y - 0.6) * 4); }   // (la tuya, seguida: sin el salto que daba al pasar de 0,6)
        // (abajo, además, más rápida y más rasa en el frontis; la tuya, el doble: con el joystick abajo del todo da a unos 2,5 m en vez de a 4 —el
        // autor, 16 dic: control «a izquierda como a la derecha, como la altura, todo»—)
        else { landZ = depth; if (aim.y < 0) speed += -aim.y * (tuyo ? 7 : 3); }
        if (aim.x < -0.6) shot = 'pared'; else if (aim.x > 0.6) { shot = 'ancho'; landZ -= 1; }
        lx = clamp(lx + gauss(rnd) * err * 1.2 + errRaya(gauss(rnd), aim.x, err), -4.8, COURT.W / 2 + 0.9);   // (al ancho a tope, o un golpe malo, se puede ir fuera)
        landZ += gauss(rnd) * err * 2.5;
        // alcance de un golpe: un pelotari con mucha fuerza, desde el cuadro 4, la manda de vuelta hasta el cuadro 7;
        // desde más atrás llega algo más lejos (le da más alto en el frontis) y un golpe flojo se queda antes
        if (!rebote) landZ = Math.min(landZ, llega);
        // (en el Cuatro y Medio, lo largo se queda antes de la raya del 4 y medio; un golpe malo se puede pasar)
        // (con el joystick arriba del todo, lo largo a tope: a 15 cm de la raya, con su error propio: a veces se pasa)
        if (this.cuatro) landZ = Math.min(landZ, CUATRO.LIMITE - 1.2 + q * 0.6 + arriba * (1.05 - q * 0.6)) + Math.max(0, gauss(rnd)) * err * 1.6 + gauss(rnd) * (0.4 + err) * arriba;
        // (el punto del frontis desde el que bota en lx: de lado, la pelota sigue llevando lo que traía)
        const c = (PHYS.FRONT_FX / PHYS.FRONT_E) * landZ / Math.max(4, p.z);
        tx = clamp((lx + c * p.x) / (1 + c), TX_MIN, TX_MAX);
        // se corrige el punto del frontis hasta que el bote cae donde se apunta, quedándose con el mejor (si se apunta muy
        // a la izquierda, una pelota larga puede tocar la pared y volver: más a la izquierda ya no es mejor)
        // (corrección por secante: en los golpes muy largos, mover un poco el punto del frontis mueve mucho el bote y con
        // un paso fijo se pasaba de un lado a otro; cada intento aprende cuánto se mueve)
        let bestD = Infinity, ptx = null, pdx = null, tx0 = tx;
        for (let it = 0; it < 7; it++) {
          let r = solveShot(p, tx, landZ, speed);
          // (sin bote dentro, o al rebote sin botar en el último cuadro, con esa velocidad no hay trayectoria que caiga ahí:
          // muy rápida desde cerca del frontis, la pelota subía a 20 m y se iba fuera por detrás. Se afloja poco a poco
          // hasta que bota donde se apunta: antes el pelotari con más fuerza, a tope y al rebote, la sacaba fuera más que
          // uno normal)
          for (let k = 0; (!r.land || (rebote && Math.abs(r.land.z - landZ) > 1.2)) && k < 8 && speed > 18; k++) { speed *= 0.93; r = solveShot(p, tx, landZ, speed); }
          if (!r.land) { v ||= r.v; break; }
          const dx = unfold(r) - lx;   // (si toca la pared izquierda antes de botar, como si siguiera por detrás de ella)
          if (Math.abs(dx) < bestD) { bestD = Math.abs(dx); v = r.v; tx0 = tx; }
          if (Math.abs(dx) < 0.12) break;
          const gain = ptx != null && Math.abs(tx - ptx) > 1e-3 ? clamp((dx - pdx) / (tx - ptx), 0.6, 5) : 1 + c;
          ptx = tx; pdx = dx;
          tx = clamp(tx - dx / gain, TX_MIN, TX_MAX);
        }
        tx = tx0;
        // pegada a la izquierda y larga, la pelota puede pasar por encima de la pared izquierda (fuera): se tensa el golpe
        // (más rápido y más bajo en el frontis) hasta que va por debajo de la chapa de arriba con margen
        for (let k = 0; k < 5 && v && overLeft(p, v); k++) { speed += 3; const r = solveShot(p, tx, landZ, speed); if (r?.v) v = r.v; }
      } else if (err > 0.2) { const k = 1 + gauss(rnd) * err * 0.06; v.x *= k; v.y *= 1 + gauss(rnd) * err * 0.05; v.z *= k; }   // a dos paredes, un golpe flojo se desvía un poco
    }
    // (el Cuatro y Medio: si un golpe bueno se iba a pasar de la raya del 4 y medio, sale algo más flojo y bota antes; nunca
    // tanto que baje a la chapa)
    if (this.cuatro && !serve && v && q > 0.45 && !arriba) {
      let f = firstBounce(p, v);
      for (let k = 0; k < 8 && f && f.z >= CUATRO.LIMITE - 0.35; k++) {
        const w = { x: v.x * 0.95, y: v.y * 0.97, z: v.z * 0.95 }, g = firstBounce(p, w); if (!g || g.fy < COURT.CHAPA + 0.25) break;
        v = w; f = g;
      }
    }
    // (con efecto toda la que se pegó con el botón de cortada, también la que va al ancho y se llama gancho o al ancho: antes
    // se apuntaba con el efecto de la cortada y salía sin él, y se quedaba a medio metro de donde se apuntaba)
    // (27 dic 2026: Y EL SÚPER GOLPE AL ANCHO, CON SU EFECTO. Su camino se calcula con el efecto de la cortada —dianaAncho, como el gancho— pero la pelota salía sin
    // él: botaba 30-40 cm más allá de lo calculado, que era junto a la raya, y uno de cada dos se iba fuera o largo —34 de 65 en tools/pelota-super.mjs; los demás
    // súper golpes, 2 de 310—. El súper golpe no se falla. Ahora sale con el efecto con el que se apuntó. SIN=__superSinEfecto)
    const superAncho = superG && (superE === 'gancho' || superE === 'ancho');
    const cut = shot === 'cortada' || sub === 'saqueCortado' || (req === 'cortada' && !serve && !forceDrop), efecto = cut || shot === 'gancho' || anchoTu || (superAncho && !globalThis.__superSinEfecto);   // (el gancho, con el efecto de la cortada; gastar y encadenar, solo la cortada)
    // (tus golpes, a la pared que pide el joystick: dianaPared. El golpe de siempre de este botón y esta carga, con el joystick en medio,
    // dice el tiempo y el punto de partida)
    // (el gancho y la cortada al ancho, por lo suyo: dianaAncho. El gancho, más rápido que la cortada con la misma carga; el súper gancho, aún más)
    if (tuyo && !serve && v && (gancho || anchoTu || superAncho)) {
      const vel = FUERZA[gancho ? 'gancho' : 'ancho'](pow01(pow), q) * (superAncho ? 1.1 : 1);
      const r = dianaAncho(p, superAncho ? aim : aimRaw, vel, cutHeight(pow, 0), 1, { x: gauss(rnd) * err * 0.45, y: gauss(rnd) * err * 0.22 }, this.cuatro ? CUATRO.LIMITE - 0.5 : 30); if (r?.v) { v = r.v; this.dianaMeta = r.meta; }
    } else
    if (tuyo && !serve && v && !o._nat && !superG && !globalThis.__dianaBote) {
      const n0 = this.strike(who, q, { x: 0, y: 0 }, req, pow, true, p, { ...o, _nat: true, _reb: alRebote }), nat = n0?.v ? primeraPared(p, n0.v, efecto ? 1 : 0) : null;
      if (nat && nat.tipo !== 'floor') { const r = dianaPared(p, aimRaw, nat, efecto ? 1 : 0, { x: gauss(rnd) * err * 0.45, y: gauss(rnd) * err * 0.3 }, alRebote); if (r?.v) { v = r.v; this.dianaMeta = r.meta; } }
    }
    if (dry) return { p, v, shot, sub, spin: efecto ? 1 : 0 };
    if (mano) { const aviso = this.manos.golpe(mano, pow, { viva: this.viva, saque: serve }); if (aviso) this.emit({ type: 'manos', mano, aviso }); }
    // golpe muy malo: a veces a la chapa o demasiado alto
    if (!serve && q < 0.3 && rnd() < 0.45) {
      const T = p.z / 18;
      v = rnd() < 0.6 ? aimVelocity(p, p.x * 0.5, COURT.CHAPA * (0.3 + rnd() * 0.5), T) : aimVelocity(p, p.x + gauss(rnd) * 3, COURT.FRONT_TOP + 0.6 + rnd(), T);
    }
    b.set(p, v); b.spin = efecto ? 1 : 0;
    this.ultimo = { who, pow, v: Math.hypot(v.x, v.y, v.z) };   // (lo que se le manda al otro: quality)
    // (lo que hace de verdad la pelota, para nombrar el golpe: nombreReal)
    const real = serve ? { kind: shot, sub } : nombreReal(shot, sub, p, boteReal(p, v));
    // (la cabeza del rival mira: tus saques y tus golpes, dónde botan; los suyos, con qué y dónde estabas tú)
    { const cab = this.cab.rival, fb = firstBounce(p, v), mio = this.side(who) === 'you', o1 = this.players[mio ? 'rival' : 'you'], r1 = (n) => Math.round(n * 10) / 10;
      if (cab) { if (mio) { if (fb) serve ? cab.tuSaque(fb.x) : cab.tuGolpe(fb.x, fb.z); } else cab.suGolpe(familia(real.kind), this.players.you, serve, fb?.x ?? 0); }
      // (y cada golpe del tanto, para tu botillero: de quién, con qué, desde dónde, cómo de bueno, dónde bota y dónde estaba el otro en ese momento. lecturaPartido.js)
      if (serve || !this.tantoG) this.tantoG = [];
      if (this.tantoG.length < 80) this.tantoG.push({ s: mio ? 'you' : 'rival', id: who, k: serve ? 'saque' : familia(real.kind), aire: !!o.volea, q: Math.round(q * 100) / 100, x: r1(p.x), z: r1(p.z), bx: fb ? r1(fb.x) : null, bz: fb ? r1(fb.z) : null, ox: r1(o1?.x ?? 0), oz: r1(o1?.z ?? 0), t: o.timing != null && Math.abs(o.timing) > this.tol * 0.35 && q < 0.75 ? Math.sign(o.timing) : 0 }); }
    const pl = this.players[who], sd = this.side(who); pl.act = 'hit'; pl.actT = 0; pl.swing = 0; pl.cool = 0.3;
    if (serve) pl.inercia = { t: 0, v: SAQUE_INERCIA_V, v0: Math.hypot(pl.vx || 0, pl.vz || 0) };   // (v0: la que lleva al pegar; en marcha, sigue con ella)
    // energía: la cortada gasta, y más cuantas más seguidas (pl.racha); el peloteo normal la devuelve y enfría la racha (a
    // quien tiene fuerza, todo le cuesta menos)
    const cost = shotEnergy(shot, sub, pow, !!o.volea) * (cut ? 1 + EN.racha * (pl.racha || 0) : 1);
    pl.racha = cut ? (pl.racha || 0) + 1 : shot === 'saque' ? pl.racha || 0 : (pl.racha || 0) * 0.5;
    pl.en = clamp(pl.en - (cost > 0 ? cost * (1.15 - this.qual[who].fuerza * 0.05) * (who === 'you' ? 1 + (0.7 - this.forma) * 0.25 : 1) : cost), 0, 1);
    if (empujeYa && who === 'you') pl.en = clamp(pl.en + SUPER.enEmpuje, 0, 1);   // (la grada en pie te da aire)
    if (serve) this.ultK = {}; (this.ultK ||= {})[sd] = { k: serve ? 'saque' : real.kind, aire: !!o.volea };   // (el último golpe de cada lado en el tanto: con cuál lo ganas; misiones.js)
    this.rally = { striker: sd, by: who, turn: this.other(sd), front: false, bounces: 0, serve, hits: (this.rally?.hits || 0) + 1, kind: shot, sub, real: real.kind, realSub: real.sub, volea: !!o.volea, alto: p.y >= 1.2, sp: Math.hypot(v.x, v.y, v.z), superG };
    // (la emoción: tus golpes la llenan, más cuanto más largo es el tanto; el súper golpe la gasta. El saque no cuenta)
    if (serve) this.misGolpes = 0; else if (who === 'you') this.misGolpes++;
    if (who === 'you' && this.superOn()) {
      if (superG) { this.emo = 0; this.stats.supers = (this.stats.supers || 0) + 1; }
      else if (!serve && this.emo < 1 && (this.stats.supers || 0) < SUPER.tope) { this.emo = Math.min(1, this.emo + Math.min(SUPER.max, SUPER.base + SUPER.paso * (this.misGolpes - 1)) * (q >= 0.5 ? 1 : SUPER.flojo) / (1 + SUPER.otra * (this.stats.supers || 0))); if (this.emo >= 1) this.emit({ type: 'superListo' }); }
    }
    if (empujeYa && nH === SUPER.empuje) this.emit({ type: 'empuje' });   // (la grada ruge, sentada: match.js)
    for (const id of this.ids) this.players[id].idealAt = null;   // (el momento justo del golpe siguiente se mira de nuevo)
    this.phase = 'rally'; this.phaseT = 0; this.pred = null;
    this.stats.hits[sd]++;
    { const G = this.stats.golpes[sd]; if (G && G.length < 240) G.push([Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]); }
    if (who === 'you') { if (o.volea) this.stats.voleas++; if (shot === 'gancho') this.stats.ganchos++; if (pow > 0.75) this.stats.fuertes++; }
    // el aviso: perfecto si lo tocas en su momento; si no, pronto o tarde (y lo justo, si apenas llegas)
    const off = o.timing != null && Math.abs(o.timing) > this.tol * 0.35;
    const label = q > 0.85 && !off ? 'perfect' : off && q < 0.75 ? (o.timing < 0 ? 'early' : 'late') : q > 0.6 ? 'good' : q > 0.35 ? 'ok' : o.timing > 0 ? 'late' : 'early';
    if (who === 'you' && label === 'perfect') this.stats.perfect++;
    this.emit({ type: 'hit', who, side: sd, q, label, shot, sub, req: req === true ? 'dejada' : req || false, real: real.kind, realSub: real.sub, pow, vel: this.ultimo.v, volea: !!o.volea, estirada: !!o.estirada, timing: o.timing ?? null, tarde: this.tarde || 0, x: p.x, y: p.y, z: p.z, en: pl.en, cost, super: superE });
  }

  // ---------------------------------------------------------------- árbitro
  point(winner, call, canto = null) {   // (canto: lo que canta el juez si no es lo de call —un tanto que no es de dos botes—)
    if (this.phase === 'point' || this.phase === 'end') return;
    const R = this.rally; this.pasas = 0; this.repite = false;   // (el tanto se acaba: la próxima pasa vuelve a ser la primera)
    this.stats.rallies++; this.stats.longest = Math.max(this.stats.longest, R?.hits || 0);
    this.stats.faults[call] = (this.stats.faults[call] || 0) + 1;
    // (el resumen: de quién es el tanto y cómo. Con dos botes, lo hace quien golpeó; si no, lo pierde quien golpeó)
    if (R && this.stats.por[winner]) {
      this.stats.tantos.push(R.hits || 0);
      if (call === 'bote') { const P = this.stats.por[winner]; P.hechos++;
        if (R.serve) P.saque++;
        else { const K = R.real || R.kind; if (K === 'dejada') P.dejada++; if (K === 'cortada') P.cortada++; if (K === 'dosparedes') P.dosparedes++; if (R.volea) { if (R.alto) P.volea++; else P.aire++; } if (R.rebote || R.kind === 'rebote') P.rebote++; }
      } else { const L = this.stats.por[this.other(winner)]; L.fallos++; L.faltas[call] = (L.faltas[call] || 0) + 1; }
    }
    this.cab.rival?.tanto(winner === 'rival' ? 'rival' : 'you', R, call === 'bote', this.score);
    if (R && this.mode === 'match') { (this.leido ||= []).push({ w: winner, call, saca: this.server, g: this.tantoG || [], alAire: this.stats.alAire - (this.alAire0 || 0) }); this.alAire0 = this.stats.alAire; }   // (cada tanto entero, para tu botillero: lecturaPartido.js)
    this.tantoG = null;
    if (winner !== 'you' && this.superOn()) this.emo = Math.max(0, this.emo - SUPER.pierde);   // (el súper golpe: perder un tanto baja la emoción)
    this.phase = 'point'; this.phaseT = 0;
    if (this.mode === 'rally') {
      const corta = winner === 'rival' || call === 'bote' && R?.turn === 'you';
      if (corta) { this.best = Math.max(this.best, this.streak); this.streak = 0; }
      this.emit({ type: 'call', call, winner, streak: this.streak });
      this.server = 'rival';
      // (en los retos: en el peloteo, cada racha cortada quita una vida; en la diana y las dejadas, la pelota que fallas
      // o no devuelves es una de las 10. Las faltas del rival al pasártela no cuentan)
      if (this.reto === 'peloteo' && corta) { this.retoN.vidas--; this.emit({ type: 'reto', ok: false, vidas: this.retoN.vidas, n: this.best, max: this.target }); }
      else if (this.reto && corta) this.retoCuenta(false);
      return;
    }
    this.score[winner]++;
    const saco = this.server; this.server = winner;
    // (de volea, solo los golpes sin nombre propio: un gancho, una cortada o una dejada de aire se nombran por lo que son; antes
    // todo lo de aire se contaba como «volea» y el locutor llamaba volea a un gancho)
    this.stats.log?.push({ w: winner, call, saca: saco, con: this.ultK?.[winner]?.k || '', aire: !!this.ultK?.[winner]?.aire, hits: R?.hits || 0, kind: R?.serve ? 'saque' : R?.volea && /^(normal|pared|ancho|largo)$/.test(R?.real || R?.kind || 'normal') ? 'volea' : R?.real || R?.kind || '', sub: R?.real ? R.realSub || '' : R?.sub || '', you: this.score.you, rival: this.score.rival });   // (sub: hacia dónde, para los comentarios: dejada al txoko o al ancho…)
    // el último tanto: el partido se decide y el frontón entero aplaude (se deja más tiempo antes del final)
    this.finalPoint = this.score[winner] >= this.target;
    // (QUIÉN CELEBRA Y QUIÉN SE LAMENTA, Y CUÁNDO —13 dic 2026; el autor: «haz una revisión a fondo para ver qué acciones o movimientos tienen
    // sentido y cuáles no»—. Antes, en cada tanto, el que ganaba celebraba con el puño y el otro se llevaba las manos a la cabeza, siempre: en
    // un partido de verdad no es así. Ahora el que gana celebra un buen tanto suyo —de saque, dejada, cortada, dos paredes o gancho, o tras un
    // peloteo largo—, una racha de tres, un tanto apretado del final o el del partido; y el que pierde se lamenta de un fallo suyo —chapa, pasa,
    // falta, fuera— cuando aprieta el marcador, a veces otras, y en el último. El resto, los dos se vuelven a su sitio sin más: gana y pierde)
    const log = this.stats.log || []; let racha = 0; for (let i = log.length - 1; i >= 0 && log[i].w === winner; i--) racha++;
    const apurado = Math.max(this.score.you, this.score.rival) >= this.target - 2, hecho = call === 'bote', K = R?.real || R?.kind || '';
    const bueno = hecho && (!!R?.serve || /^(dejada|cortada|dosparedes|gancho)$/.test(K) || (R?.hits || 0) >= 10);
    const celebra = this.finalPoint || racha >= 3 || (apurado && hecho) || (bueno && this.rnd() < 0.7);
    const lamenta = !hecho && (this.finalPoint || apurado || this.rnd() < 0.3);
    this.emit({ type: 'call', call, canto, winner, score: { ...this.score }, kantari: kantari(this.score.rival, this.score.you), final: this.finalPoint, celebra, lamenta });
    if (!this.finalPoint) for (const l of this.cab.rival?.lecturas() || []) this.emit({ type: 'lectura', ...l });   // (lo que te ha leído: tu botillero te lo dice)
    for (const id of this.team(winner)) { const P = this.players[id]; P.act = celebra ? 'cheer' : 'gana'; P.actT = 0; }
    for (const id of this.team(this.other(winner))) { const L = this.players[id]; L.act = lamenta ? 'sad' : 'pierde'; L.actT = 0; }
  }
  // (LA PASA, CON SEGUNDO SAQUE —16 dic 2026, noche; reglamento de juego de la Federación Navarra, artículos 16 y 32: «se podrá repetir el
  // saque una vez más, si el primer saque fue pasa… el segundo saque deberá realizarlo el mismo jugador», y la segunda pasa es falta—: antes,
  // la primera pasa ya daba el tanto al que resta. Ahora, en el partido, la primera se canta y se repite el saque, el mismo que sacaba y sin
  // tocar el marcador; la segunda pasa del mismo tanto sí lo da. En el peloteo y en los retos, como antes)
  pasaSaque(receiver, call) {
    if (this.mode !== 'match' || this.reto || this.pasas >= 1) return this.point(receiver, call);
    if (this.phase === 'point' || this.phase === 'end') return;
    this.pasas = 1; this.repite = true; this.phase = 'point'; this.phaseT = 0; this.pausaTanto = 1.5;
    this.stats.faults[call + '1'] = (this.stats.faults[call + '1'] || 0) + 1;
    this.emit({ type: 'pasaRepite', call, server: this.server });
    // (nadie celebra ni se lamenta: los dos se vuelven a su sitio para el segundo saque, como tras un tanto sin más)
    for (const id of this.ids) { const P = this.players[id]; P.act = this.side(id) === this.server ? 'pierde' : 'gana'; P.actT = 0; }
  }
  onBallEvent(e) {
    const R = this.rally; if (!R || this.phase !== 'rally') return;
    // (el camino cambia: por parejas, se vuelve a ver quién la coge. Al botar, sin olvidar quién iba: el que va a por ella
    // sigue si nadie llega claramente mejor; antes se decidía de cero y, tras el bote, se la cedían y no la cogía ninguno)
    if (e.type !== 'floor') { R.taker = null; this.predT = 0; } else if (R.bounces < 1) { R.takerAt = -9; this.predT = 0; }
    const striker = R.striker, receiver = R.turn;
    if (e.type === 'front') {
      // ya había dado. (Y SI VUELVE AL FRONTIS —reglamento de la Federación Navarra, artículo 68—: botada, si toca otra vez el frontis el
      // juego se para y el tanto es del que la golpeó; de frontis a rebote y otra vez al frontis sin botar, sigue si da por encima de la
      // chapa y es falta si da debajo. Antes, el segundo toque del frontis no contaba y la pelota seguía viva)
      if (R.front) {
        if (R.bounces >= 1) { this.emit({ type: 'front', ...e }); return this.point(striker, 'bote', 'tanto'); }
        if (R.rebote && e.y < COURT.CHAPA) { this.emit({ type: 'front', ...e, chapa: true }); return this.point(receiver, 'chapa'); }
        return;
      }
      if (e.y < COURT.CHAPA) { this.emit({ type: 'front', ...e, chapa: true }); return this.point(receiver, 'chapa'); }
      if (e.y > COURT.FRONT_TOP) { this.emit({ type: 'front', ...e, alta: true }); return this.point(receiver, 'alta'); }   // (en la chapa de arriba)
      if (e.x > ladoX() && FEEL.tipo !== 'trinquete') { this.emit({ type: 'front', ...e }); return this.point(receiver, 'lado'); }   // fuera de la chapa del lado del frontis (a 11 m de la pared izquierda)
      if (e.x < -COURT.W / 2 && FEEL.tipo === 'plaza') { this.emit({ type: 'front', ...e }); return this.point(receiver, 'ladoIzq'); }   // (en la plaza libre, también por la izquierda)
      R.front = true; R.bounces = 0;
      this.emit({ type: 'front', ...e });
      if (this.reto === 'diana' && striker === 'you') { const d = this.diana; return this.retoTiro(Math.hypot(e.x - d.x, e.y - d.y) <= d.r, { x: e.x, y: e.y }); }
      if (this.mode === 'rally' && striker === 'you' && (!this.reto || this.reto === 'peloteo')) { this.streak++; this.best = Math.max(this.best, this.streak); this.emit({ type: 'streak', n: this.streak }); if (this.streak >= this.target) this.finish(); }
    } else if (e.type === 'left') {
      const lin = FEEL.tipo === 'trinquete' ? lineaLado(e.z) : COURT.LEFT_LINE;   // (en el trinquete, la línea amarilla del borde de arriba)
      this.emit({ type: 'wall', ...e, alta: e.y > lin });   // (alta: en la chapa de arriba de la pared)
      // en la pared izquierda, por encima de su raya roja (o por encima de la pared) es mala, antes o después del frontis
      if (e.y > lin) return this.point(receiver, 'pared');
    } else if (e.type === 'red') {
      // (el trinquete: a la red de la galería es falta, antes o después del frontis; si ya había botado bien, la pierde
      // el que tenía que devolverla)
      // (reglamento, artículos 61 y 67: botada y a la red, tanto del que la golpeó —antes se cantaba «¡Falta!» aunque el tanto fuera
      // suyo—; y el saque que va del frontis derecho a la red, tanto del que saca si ha pasado los 17,5 m y falta si no)
      this.emit({ type: 'wall', ...e });
      if (R.serve && R.front && R.bounces < 1) return e.z > TRINQ.SAQUE ? this.point(striker, 'bote', 'tanto') : this.point(receiver, 'falta', 'faltaTrinq');
      return R.front && R.bounces >= 1 ? this.point(striker, 'bote', 'tanto') : this.point(receiver, 'red');
    } else if (e.type === 'right' || e.type === 'teja') {
      this.emit({ type: 'wall', ...e, alta: e.type === 'right' && e.y > lineaLado(e.z) });   // (la pared derecha y el tejadillo del trinquete: valen, y la pelota sigue)
      // (en la pared derecha, como en la izquierda, por encima de su línea amarilla es mala: ahí empieza el balcón)
      if (e.type === 'right' && e.y > lineaLado(e.z)) return this.point(receiver, 'pared');
    } else if (e.type === 'back') {
      // (EL REBOTE ES CANCHA —16 dic 2026, noche; el autor: «estoy jugando y golpeando hasta el rebote y me marca como mala», con el reglamento
      // de juego de la Federación Navarra: «la cancha comprende… el frontis, la pared izquierda y el que se ofrece a su espalda, rebote», y su
      // artículo 42, «toda pelota que vuelva del rebote debe ser lanzada directamente hacia el frontis, pudiendo ser golpeada… de aire o al
      // primer bote»—. Antes, la que llegaba al rebote sin botar se cantaba larga. Ahora, si ya dio en el frontis, sigue viva, haya botado o
      // no; mala, solo la que va al rebote sin pasar por el frontis —artículo 22: dirigida hacia el rebote, falta— y la que pasa por encima
      // de su chapa, que se va fuera y bota más allá)
      // (LA QUE PASA POR ENCIMA DEL REBOTE SE HA IDO DEL FRONTÓN —26 dic 2026—: sin haber botado, es larga, para quien la esperaba, en el momento en que pasa
      // —como la que pasa por encima de la pared izquierda—; botada ya, sigue hasta su segundo bote, que es tanto de quien pegó. Sin sonido de pared: no la toca)
      if (e.over) { if (R.front && R.bounces >= 1) return; return this.point(receiver, 'largo'); }
      if (!R.front) { this.emit({ type: 'back', ...e }); return this.point(receiver, 'largo'); }
      // (el saque, que tiene que botar entre la falta y la pasa: al rebote sin botar, pasa)
      if (R.serve && R.bounces < 1 && !this.cuatro && !this.saqueLibre && FEEL.tipo !== 'trinquete') { this.emit({ type: 'back', ...e }); return this.pasaSaque(receiver, 'pasa'); }   // (en el trinquete no hay pasa)
      R.rebote = true;   // (ha dado en el rebote y sigue viva: si no se devuelve, el tanto es de rebote)
      this.emit({ type: 'back', ...e, live: true });
    } else if (e.type === 'floor') {
      this.emit({ type: 'floor', ...e });
      if (!R.front) return this.point(receiver, 'corta');
      R.bounces++; if (e.charco > 0.25 && R.bounces === 1) { R.charco = R.hits; const u = this.tantoG?.[this.tantoG.length - 1]; if (u) u.agua = 1; }   // (el bote, en un charco: al que le toca le llega rasa y deprisa)
      if (R.bounces === 1) {
        if (e.x > COURT.W / 2 && FEEL.tipo !== 'trinquete') return this.point(receiver, 'fuera');
        if (e.x < -COURT.W / 2 && FEEL.tipo === 'plaza') return this.point(receiver, 'fuera');   // (en la plaza libre, fuera de la raya de la izquierda)
        // (con rebote, la cancha llega hasta él: el bote entre la última raya y el rebote es bueno; más allá solo cae la que pasó por encima.
        // En la plaza libre, que no tiene, pasada la última raya es larga)
        if (e.z > (FEEL.tipo === 'plaza' ? COURT.L : COURT.REBOTE)) return this.point(receiver, 'largo');
        if (this.reto === 'dejada' && striker === 'you' && !R.serve) return this.retoTiro(e.z <= RETOS.dejada.z, { z: e.z });
        if (this.cuatro) {   // (el saque, entre el 3 y el 5; el tanto, nunca más allá de la raya del 4 y medio)
          if (R.serve && e.z < CUATRO.FALTA) return this.point(receiver, 'falta45');
          if (R.serve && e.z > CUATRO.PASA) return this.pasaSaque(receiver, 'pasa45');
          if (!R.serve && e.z > CUATRO.LIMITE) return this.point(receiver, 'cuatro');
        } else if (FEEL.tipo === 'trinquete') {   // (el saque del trinquete, libre: en cualquier lado, pasados los 17,5 m y sin pasa; artículos 17 y 61)
          if (R.serve && !this.saqueLibre && e.z < TRINQ.SAQUE) return this.point(receiver, 'falta', 'faltaTrinq');
        } else {
          // (el rey de la pista, reyPista.js: el saque, libre, sin falta ni pasa, como en los frontones de los pueblos)
          if (R.serve && !this.saqueLibre && e.z < COURT.FALTA) return this.point(receiver, 'falta');
          if (R.serve && !this.saqueLibre && e.z > COURT.PASA) return this.pasaSaque(receiver, 'pasa');
        }
      } else if (R.bounces >= 2) return this.point(striker, 'bote');
    }
  }
  finish() {
    this.phase = 'end'; this.phaseT = 0;
    this.best = Math.max(this.best, this.streak);
    const reto = this.reto ? { kind: this.reto, n: this.retoValor(), tiros: this.retoN.tiros, max: this.target, estrellas: estrellasReto(this.reto, this.retoValor()) } : null;
    const win = reto ? reto.estrellas > 0 : this.mode === 'rally' ? this.streak >= this.target : this.score.you > this.score.rival;
    this.emit({ type: 'end', win, score: { ...this.score }, best: this.best, stats: this.stats, reto });
  }
  // ---------------------------------------------------------------- retos
  /** Lo que llevas en el reto: en el peloteo, la mejor racha; en la diana y las dejadas, los aciertos */
  retoValor() { return this.reto === 'peloteo' ? Math.max(this.best, this.streak) : this.retoN.ok; }
  /** ¿Se ha acabado el reto? (sin vidas en el peloteo; con las 10 pelotas tiradas en los otros) */
  retoAcabado() { return this.reto === 'peloteo' ? this.retoN.vidas <= 0 : this.retoN.tiros >= this.target; }
  /** La diana del frontis: un aro en un sitio al azar donde llegan los golpes que se apuntan (medido en el juego: de 3,2 a
   *  7,3 m de alto, más bajo cuanto más corto y fuerte; de lado, de la pared a algo más allá del centro) */
  nuevaDiana() { const r = RETOS.diana.r; this.diana = { x: -3 + this.rnd() * 5.4, y: 3.4 + this.rnd() * 2.8, r }; }
  /** Cuenta una de las pelotas del reto (acertada o no) y avisa (match.js la rotula y mueve la diana) */
  retoCuenta(ok, info = {}) {
    const N = this.retoN; N.tiros++; if (ok) N.ok++;
    if (this.reto === 'diana') this.nuevaDiana();
    this.emit({ type: 'reto', ok, n: N.ok, tiros: N.tiros, max: this.target, diana: this.diana, ...info });
  }
  /** Tu golpe ya se ha juzgado (en el aro o no, antes del 2 o no): se cuenta y se acaba el peloteo; el rival vuelve a
   *  pasarte otra pelota (o, con las 10, se acaba el reto) */
  retoTiro(ok, info) {
    this.retoCuenta(ok, info);
    this.phase = 'point'; this.phaseT = 0; this.finalPoint = false;
  }

  // ---------------------------------------------------------------- rival (y piloto automático)
  // (LA PREVISIÓN, A SU HORA —23 dic 2026—: cada muestra lleva la hora de antes de dar su paso y el sitio de después —physics.js, predict—: la pelota prevista iba
  // siempre un paso por delante de la de verdad, dos centésimas, de 20 a 50 cm según lo rápida que venga; y ahí iba la mano. Aquí, el sitio a esa hora —en el
  // tiempo de la pelota—, entre las dos muestras que la rodean)
  enPrevision(pr, tt) {
    const L = pr.samples; let k = L.findIndex(q => q.t + PREV_DT >= tt); if (k < 0) return null; if (k === 0) return L[0];
    const a = L[k - 1], b = L[k], u = clamp((tt - a.t - PREV_DT) / (b.t - a.t || PREV_DT), 0, 1); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, front: b.front, bounces: a.bounces };
  }
  prediction() {
    if (!this.pred || this.predT <= 0) { this.pred = predict(this.ball, 3.4, PREV_DT, !!this.rally?.front); this.predT = 0.12; this.predAt = this.clock; }
    return this.pred;
  }
  // Dónde conviene estar para golpear: la primera muestra golpeable a la que se llega a tiempo
  interceptFor(who, speed, react, lado = null) {   // (lado: 1, con la pelota a su derecha —la derecha—; −1, a su izquierda; null, como siempre)
    const R = this.rally; if (!R || R.turn !== this.side(who)) return null;
    const pl = this.players[who], pr = this.prediction();
    // ¿va al fondo? (el primer bote en el último cuadro: un cañonazo que se deja botar y, si llega, se juega del rebote)
    const deep = this.deepShot();
    // (se va a por ella de bote, como se juega de verdad; si de bote no se llega, a por ella de aire: de volea)
    let fallback = null, air = null, bote = null;
    // (a qué altura la quiere: cada golpe una, de la rodilla al pecho, para que no salgan todos iguales; y si la máquina ha
    // decidido un gancho, de aire y alta: planDe)
    // (el plan, solo si ya lo ha decidido —match.js lo pide al armar—: decidirlo aquí, de lejos, le quitaba las dejadas, que busca estando delante)
    const maquina = !this.hum(who), plan = maquina && this._plan?.k === who + ':' + (R.hits || 0) ? this._plan.s : null;
    const yObj = 0.65 + (((R.hits || 0) * 0.618 + (who === 'you' ? 0.3 : 0)) % 1) * 0.6, alto = !!plan?.gancho && !plan.drop;
    // (y si esta vez quiere cogerla de aire —aireDe—, el sitio de aire con la pelota más cerca de la altura de su golpe: AIRE)
    const ai = maquina ? this.aireDe(who) : null, yA = ai?.gancho ? AIRE.yG : AIRE.yV;
    // (TÚ, DE AIRE SI TE HAS PUESTO PARA ELLO. Mientras mantienes el botón, la ayuda te lleva a la pelota, y te llevaba siempre al sitio
    // del bote: aunque te adelantaras para cogerla de aire, al pulsar te sacaba de ahí y no había volea ni gancho. Ahora, si la pelota
    // va a pasar por el aire, a buena altura, a menos de un metro de donde estás, la ayuda te deja ahí: de volea o, apuntando a la
    // derecha, de gancho. El autor, 8 dic 2026, noche: «todo tipo de golpeos con los movimientos que hace el joystick y la posición
    // del jugador»)
    let gancho = null, deAire = null, tuAire = null;
    const deDcha = !maquina && !R.serve && delCinco(pl.z, 3) && pideGancho(this.aimDe(who), 1, true);   // (apuntas a la derecha: a por ella de aire, para el gancho; GANCHO_TU)
    const izqAim = this.izquierdaAncho(who, maquina ? plan?.aim : this.aimDe(who));
    // (de aire, nunca encima del otro: desde el 10 dic se coge más de aire y alguna vez la buscaba a un metro del que acababa de pegar)
    const otros = maquina ? this.ids.filter(i => i !== who).map(i => this.players[i]) : [], libre = (c) => otros.every(q => Math.hypot(q.x - c.x, q.z - c.z) > 1.45);
    for (const s of pr.samples) {
      if (!s.front && !R.front) continue;
      const bounces = R.front ? R.bounces + s.bounces : s.bounces;
      if (bounces > 1) break;
      if (R.serve && bounces < 1) continue;
      // un cañonazo hacia el fondo no se coge de aire corriendo hacia atrás: se deja botar (y, si llega, se juega del rebote)
      if (deep && bounces < 1 && s.z > 22 && !(deDcha && Math.hypot(s.x - pl.x, s.z - pl.z) < 1.5)) continue;
      // (tras el bote de una dejada la pelota apenas sube un palmo: antes se pedían 35 cm y no había dónde ir a por ella)
      if (s.y < 0.14 || s.y > ((alto || ai?.quiere || deDcha) && bounces < 1 ? AIRE.y1 : 1.5) || s.x > COURT.W / 2 + 1.5 || s.z > COURT.REBOTE - 0.35 || s.z < 1.5) continue;   // (hasta el rebote: lo que vuelve de la pared de atrás también se juega)
      const have = s.t / this.tempo;
      // (y a su lado, no encima: en la mitad de la izquierda, al exterior, con la pelota a su izquierda para darle con la
      // izquierda; en la de la derecha, al interior, con la pelota a su derecha; MANO)
      // (y apuntando a la derecha, con la pelota a su izquierda, para darle con la izquierda: pideIzquierda)
      const c = { x: clamp(s.x + (lado ? -lado * MANO.lado : MANO.aparta * (izqAim ? 1 : manoDe(s.x, this.zurdo?.[who]))), -COURT.W / 2 + 0.45, COURT.W / 2 + 2.5), z: s.z + (globalThis.__b42 && maquina ? 0.42 : 0.25), t: have,   /* (__b42: la máquina, 17 cm más atrás; probado el 23 dic 2026 y quitado: con la cita con sitio, además, el rival Experto perdía fuerza —tools/pelota-repite.mjs—) */ air: bounces < 1, llega: false, y: s.y };
      // (LO QUE TARDA EN LLEGAR, Y EL QUE YA ESTÁ, NADA —28 dic 2026—. A la carrera se le suma lo que tarda en reaccionar; pero se le sumaba siempre, también a la máquina que
      // ya estaba plantada en su sitio: cuando a la pelota le faltaban cuatro décimas la cuenta decía «no llega», dejaba el gancho o la volea que tenía armados y salía corriendo
      // dos o tres metros a por el bote; una décima después, con la cita puesta, volvía. En Normal, en más de la mitad de las que esperaba de aire: el cuerpo se iba y volvía, y
      // alguna acababa en otro golpe, tarde y con la mano de cualquier manera. Lo que hay que andar es hasta su sitio, no hasta la pelota, y a menos de un paso no hay que reaccionar.
      // SIN=__reaccionaSiempre; tools/pelota-plantada.mjs)
      // (y solo para la pelota a la que le puede dar: a la que le llega de aire por debajo de 80 cm o por encima de 1,85 —aireRaso, muyAlta— no se la espera plantado; si no llega de otra
      // forma, a tirarse. Sin esto, en el Cuatro y Medio le pasaba tu gancho a un palmo y se quedaba mirándolo. SIN=__plantadaSiempre)
      const noLeDa = maquina && !globalThis.__plantadaSiempre && (this.aireRaso(who, bounces, s.y) || this.muyAlta(who, s.y));
      const anda = !maquina || noLeDa || globalThis.__reaccionaSiempre ? 1 : clamp((Math.hypot(c.x - pl.x, c.z - pl.z) - 0.25) / 0.95, 0, 1), need = (Math.hypot(s.x - pl.x, s.z - pl.z) / speed + react) * anda;
      c.llega = need <= have;
      // (de bote, entre los sitios a los que llega, el de la pelota a mejor altura, de la rodilla a la cintura: mejorLuego)
      if (need <= have) { if (bounces >= 1) { if (!bote || Math.abs(s.y - yObj) < Math.abs(bote.y - yObj)) bote = c; continue; } if (alto && s.y >= 1.2 && !gancho && delCinco(s.z) && libre(c)) gancho = c;
        if (ai?.quiere && need + AIRE.holgura * anda <= have && s.y >= AIRE.y0 && delCinco(s.z) && s.z > 4 && libre(c) && (!deAire || Math.abs(s.y - yA) < Math.abs(deAire.y - yA))) deAire = c;
        if (!maquina && s.y >= GANCHO.y && s.y <= AIRE.y1 && Math.hypot(c.x - pl.x, c.z - pl.z) < (deDcha ? GANCHO_TU.lejos : 1.0) && (!tuAire || Math.abs(s.y - AIRE_Y) < Math.abs(tuAire.y - AIRE_Y))) tuAire = c;
        air = air || c; continue; }
      if (bote) break;
      fallback = fallback || c;
    }
    return gancho || deAire || tuAire || bote || air || fallback;
  }
  // (¿esta vez la coge de aire? Una decisión por golpe —la misma mientras la pelota viene—: quiere, y si será de gancho. AIRE)
  aireDe(who) {
    const R = this.rally, k = who + ':' + (R?.hits || 0), A = (this._aire ||= {});
    if (A[who]?.k !== k) {
      const no = !R || R.serve || this.pairs || (this.reto && this.reto !== 'peloteo') || (this.mode === 'rally' && who === 'rival');
      const smart = this.side(who) === 'rival' ? this.lvl.rival.smart ?? 0.5 : 0.5; let p = (AIRE.p + smart * AIRE.listo) * (1 - this.tired(who) * 0.6), pg = AIRE.gancho;
      // (Y LA QUE VIENE ALTA POR LA PARED IZQUIERDA, DE GANCHO casi siempre —10 dic 2026; el autor: «Tampoco veo que haga ganchos con la mano
      // izquierda»—: si antes del bote pasa junto a la pared a la altura del gancho, la coge de aire tres de cada cuatro veces y, de ellas, nueve
      // de cada diez de gancho)
      // (y solo del cinco hacia delante: si antes del bote no le pasa por ahí a buena altura, no la busca de aire. AIRE_HASTA)
      const deAireYa = !no && R ? this.prediction().samples.filter(q => (q.front || R.front) && (R.front ? R.bounces + q.bounces : q.bounces) < 1 && q.y <= AIRE.y1 && q.z > 4 && delCinco(q.z)) : [];
      if (!deAireYa.some(q => q.y >= AIRE.y0)) p = 0;
      else if (deAireYa.some(q => q.y >= AIRE.yG - 0.15 && enPared(q.x))) { p = Math.max(p, AIRE.pared); pg = AIRE.pgPared; }
      A[who] = { k, quiere: !no && this.rnd() < p, gancho: this.rnd() < pg };
    }
    return A[who];
  }
  // la pelota en juego va a botar en el último cuadro (tras dar en el frontis): para dejarla botar e ir al rebote
  deepShot() {
    const R = this.rally; if (!R || R.bounces > 0) return false;
    const land = this.prediction().events.find(e => e.type === 'floor' && (e.n === 1 || (R.front && !e.n)));
    return !!land && land.z > 27.5 + rebDz();
  }
  /** Vista previa del golpe apuntado (el botón mantenido): desde donde se va a golpear (el sitio al que llega la
   *  pelota, o la mano en el saque), el golpe sin azar y su camino hasta el primer bote. null si aún no hay golpe. */
  previewShot(aim, req, pow) {
    const you = this.players.you; let at = null, saque = false;
    if (this.phase === 'servePrep' && this.serverP() === 'you') at = { ...this.ball.p };
    // (antes de echar a correr: desde donde se saca, poco antes de la raya del 4)
    else if (this.phase === 'serveWait' && this.serverP() === 'you' && !this.runUp) { at = { x: SERVE_X + 0.35, y: 1.0, z: SERVE_Z - 0.35 }; saque = true; }
    else if (this.phase === 'rally' && this.rally?.turn === 'you') { const c = this.interceptFor('you', YOU_RUN, 0.1); if (c) at = { x: c.x, y: 1.0, z: c.z - 0.25 }; }
    if (!at) return null;
    const key = [Math.round(aim.x * 48), Math.round(aim.y * 48), req || '', Math.round(pow * 40), Math.round(at.x * 4), Math.round(at.z * 4), this.superListo() ? 'S' : ''].join();   // (la diana, fina: a pasos de 12 la puntería y de 10 la fuerza se movía a saltos de 37 cm)
    if (this._pv?.key === key) return this._pv;
    const r = this.strike('you', 1, aim, req, pow, true, at, { saque, previa: true, volea: this.superListo() && this.volley() }); if (!r?.v) return null;
    const b = new Ball(); b.set(r.p, r.v); b.spin = r.spin;
    const pr = predict(b, 4, 1 / 60), pts = [], step = Math.max(1, Math.ceil(pr.samples.length / 90));
    const front = pr.events.find(e => e.type === 'front'), wall = pr.events.find(e => e.type === 'left' && (!front || e.t < front.t));
    const land = pr.events.find(e => e.type === 'floor' && e.n === 1);
    for (let i = 0; i < pr.samples.length; i += step) { const q = pr.samples[i]; pts.push(q); if (land && q.t >= land.t) break; }
    this._pv = { key, pts, land, wall, front, shot: r.shot, at: you && at };
    return this._pv;
  }
  aiShot(who) {
    const me = this.players[who], sd = this.side(who), rnd = this.rnd;
    const lv = this.lvl.rival, smart = sd === 'rival' ? lv.smart : who === 'youMate' ? MATE_AI.smart : 0.5, S = this.qual[who].fuerza;
    // (el saque: a veces pegado a la pared o al ancho y, si no va cansado, alguno cortado, más cuanto más listo)
    if (this.phase === 'servePrep') {
      // (y donde te cuesta restar, más: la cabeza del rival, cabeza.js)
      const W = sd === 'rival' && this.cab.rival ? this.cab.rival.saque() : { pared: 0.3, medio: 0.55, ancho: 0.15 }, lado = rnd() * (W.pared + W.medio + W.ancho), corta = this.mode === 'match' && this.tired(who) < 0.2 && rnd() < 0.1 + smart * 0.15;
      return { aim: { x: lado < W.pared ? -0.75 - rnd() * 0.25 : lado > W.pared + W.medio ? 0.6 + rnd() * 0.28 : gauss(rnd) * 0.5, y: gauss(rnd) * 0.4 }, drop: corta ? 'cortada' : false, pow: corta ? 0.3 + rnd() * 0.4 : undefined };
    }
    // (cansado, no se arriesga con cortadas, dos paredes ni ganchos, que gastan mucho: pelotea para recuperar energía. Sus
    // golpes preferidos baratos, la dejada y el largo, los sigue buscando, el largo sin ir a tope)
    const tiredAI = this.tired(who) > 0.25 && rnd() < 0.5 + this.tired(who) * 0.5;
    const fav = this.mode === 'rally' ? null : this.styleShot(who, me), costly = fav && (fav.drop === 'cortada' || (fav.aim?.x ?? 0) < -0.8);   // (sus golpes preferidos)
    if (tiredAI && this.mode !== 'rally' && (!fav || costly)) return { aim: { x: gauss(rnd) * 0.5, y: rnd() < 0.3 ? 0.6 : 0 }, drop: false, pow: 0.35 + rnd() * 0.3 };
    if (fav) return tiredAI && fav.pow ? { ...fav, pow: Math.min(fav.pow, 0.7) } : fav;
    if (this.pairs) return this.aiShotPairs(who, me, smart, S);
    const op = this.players[this.other(sd)];
    if (this.mode === 'rally' && who === 'rival') return { aim: { x: (op.x - me.x) * 0.15, y: 0 }, drop: false };  // en el peloteo, pelotas fáciles
    // un pelotari fuerte, con el rival adelantado, la manda al rebote
    if (S >= 4 && op.z < 23 && me.z > 13 && rnd() < 0.18 + (S - 4) * 0.12) return { aim: { x: gauss(rnd) * 0.3, y: 1 }, drop: false, pow: 1 };
    return this.repertorio(who, me, op, smart);
  }
  // El repertorio entero de la pelota a mano: pelotear, fuerte hacia atrás (al rebote si tiene fuerza), dejada al txoko y
  // al ancho, cortada a la pared, al ancho y a dos paredes, dos paredes, a la pared, al ancho hacia la contracancha y, si la
  // pelota le llega alta de aire, el gancho de izquierda, siempre a la contracancha. Cada uno con más ganas según la jugada
  // (dónde está el otro, desde dónde golpea él) y lo listo que es (los niveles altos atacan más); sale uno al azar con
  // esas ganas, así varía y no se le adivina. Antes solo buscaba la dejada, la cortada o las dos paredes en pocos casos y
  // casi todo era pelotear
  repertorio(who, me, op, smart) {
    const rnd = this.rnd, g = gauss(rnd), ataque = 0.25 + smart * 0.75;
    // (la dejada, sobre todo cuando él está delante y el otro, atrás; desde atrás, nunca)
    const delante = op.z < 15.5, dcha = op.x > 1, izda = op.x < -1, lejos = me.z > 22, corto = op.z > 19 && me.z < 19.5 ? 0.6 : me.z < 15 ? 0.25 : 0;
    const G = [
      [3.4 - smart, { aim: { x: g * 0.5, y: rnd() < 0.3 ? 0.4 : 0 } }, 'normal'],                                                       // pelotear
      [(delante ? 1.6 : 0.45) * ataque, { aim: { x: g * 0.3, y: 1 }, pow: 0.85 + rnd() * 0.15 }, 'largo'],                           // fuerte hacia atrás
      [corto * 1.4 * ataque, { aim: { x: -1, y: -1 }, drop: true, pow: rnd() * 0.25 }, 'dejada'],                                       // dejada al txoko
      [corto * (izda ? 1.6 : 0.9) * ataque, { aim: { x: 0.8 + rnd() * 0.12, y: -1 }, drop: true, pow: rnd() * 0.25 }, 'dejada'],         // dejada al ancho
      [(dcha ? 1.2 : 0.5) * ataque * (lejos ? 0.5 : 1), { aim: { x: -0.38, y: g * 0.2 }, drop: 'cortada', pow: 0.25 + rnd() * 0.45 }, 'cortada'],   // cortada a la pared
      [(op.x < 0 ? 1.2 : 0.45) * ataque * (lejos ? 0.5 : 1), { aim: { x: 0.85, y: g * 0.2 }, drop: 'cortada', pow: 0.25 + rnd() * 0.45 }, 'cortada'], // cortada al ancho
      [(dcha && me.x > -3 ? 1.1 : 0.35) * ataque * (lejos ? 0.4 : 1), { aim: { x: -0.95, y: 0 }, drop: 'cortada', pow: 0.3 + rnd() * 0.4 }, 'cortada'], // cortada a dos paredes
      [(me.x > -3.6 && op.x > -0.5 ? 1.3 : 0) * ataque, { aim: { x: -0.88 - rnd() * 0.12, y: -0.3 - rnd() * 0.5 }, pow: 0.4 + rnd() * 0.5 }, 'dosparedes'], // dos paredes
      [dcha ? 1.9 : 1.2, { aim: { x: -0.86 - rnd() * 0.14, y: 0.32 + rnd() * 0.3 } }, 'pared'],                                         // a la pared, pegada a ella (10 dic: antes, con y 0,2, salía a dos paredes —strike, rawX < -0,7 y y < 0,3— y casi nunca se jugaba junto a la pared: el 5 % de los golpes)
      [(izda ? 1.2 : 0.5) * ataque, { aim: { x: 0.78 + rnd() * 0.16, y: 0.15 + rnd() * 0.3 }, pow: 0.7 + rnd() * 0.3 }, 'ancho'],       // al ancho, a la contracancha (sin ir a la raya)
    ];
    // (alta y de volea, por encima del hombro: el gancho de izquierda, siempre a la contracancha; y alguna vez, de aire,
    // pegada a la pared, que ya no es gancho)
    // (de gancho también a media altura, por encima del pecho: el pelotari de verdad lo busca, no espera a que baje)
    // (y si ha decidido cogerla de aire —aireDe—: de gancho, casi siempre el gancho, a la contracancha; de volea, una volea de verdad,
    // sin apuntar a la derecha —eso sería gancho, pideGancho—: a la pared, larga, a dos paredes o corta. El autor, 8 dic 2026, noche:
    // «de volea en dirección hacia la derecha, es un gancho de izquierda. El resto son voleas normales»)
    const R = this.rally, ai = R && R.bounces < 1 && this._aire?.[who]?.k === who + ':' + (R.hits || 0) ? this._aire[who] : null;
    if (ai?.quiere && ai.gancho && me.x < AIRE.xG) return { aim: { x: 0.35 + rnd() * 0.55, y: clamp(g * 0.4, -0.6, 0.35) }, gancho: true, pow: clamp(0.1 + smart * 0.45 + rnd() * 0.35, 0.1, 1) };
    if (ai?.quiere) { for (const q of G) if ((q[1].aim?.x ?? 0) > GANCHO.aim * 0.8) q[0] = 0; G[0][1] = { aim: { x: clamp(g * 0.5, -0.9, 0.25), y: G[0][1].aim.y } }; }
    else if (this.ball.p.y >= GANCHO_Y - 0.4 && this.deVolea() && me.x < 2.4) G.push([0.6 * ataque, { aim: { x: -0.95, y: 0.1 } }, 'pared'], [(op.x < 0.5 ? 1.8 : 1.2) * ataque, { aim: { x: 0.45 + rnd() * 0.4, y: 0 }, gancho: true }, 'gancho']);
    // LA CABEZA (cabeza.js): sus golpes, por lo que le han dado en este partido y por su plan; lo que arriesga, por el
    // marcador; si vas cansado, a moverte de lado a lado y atrás; y si sueles quedarte atrás, la dejada, y si adelantado, al
    // rebote (lo lee de dónde estás cuando él golpea)
    const cab = this.side(who) === 'rival' ? this.cab.rival : null;
    if (cab) { const tir = clamp((0.6 - (op.en ?? 1)) / 0.4, 0, 1), d = cab.dondeEstas();
      for (const q of G) { const f = q[2] || 'normal'; let k = cab.peso(f) * cab.riesgo(f, this.score, this.target);
        if (tir && (f === 'largo' || f === 'pared' || f === 'ancho')) k *= 1 + tir * 0.8 * smart; if (tir && f === 'dejada') k *= 1 + tir * 0.5 * smart;
        if (d && f === 'dejada' && d.z > 21.5 && op.z > 19) k *= 1 + 0.7 * d.c; if (d && f === 'largo' && d.z < 16.5 && op.z < 18) k *= 1 + 0.7 * d.c;
        q[0] = Math.max(0, q[0]) * k; } }
    let tot = 0; for (const [w] of G) tot += Math.max(0, w);
    let x = rnd() * tot; for (const [w, s] of G) { x -= Math.max(0, w); if (x <= 0) return s; }
    return G[0][1];
  }
  // sus golpes preferidos (los de su ficha): los busca a menudo, más cuantos más tiene
  styleShot(who, me) {
    const S = this.qual[who].style; if (!S) return null;
    const tot = SHOTS.reduce((a, k) => a + (S[k] || 0), 0); if (!tot || this.rnd() > Math.min(0.42, tot * 0.07)) return null;
    let x = this.rnd() * tot, k = SHOTS[0]; for (const s of SHOTS) { x -= S[s] || 0; if (x <= 0) { k = s; break; } }
    const g = gauss(this.rnd);
    if (k === 'cortada') return { aim: { x: this.rnd() < 0.5 ? -0.55 : 0.5, y: g * 0.3 }, drop: 'cortada' };
    if (k === 'dosparedes') return me.x > -3.6 && FEEL.tipo === 'izquierda' ? { aim: { x: -0.85, y: -0.5 } } : null;
    if (k === 'gancho') return this.ball.p.y >= GANCHO_Y - 0.4 && this.deVolea() ? { aim: { x: 0.85, y: 0 }, gancho: true } : null;   // (de aire y alta, a la contracancha)
    if (k === 'dejada') return me.z < 21 ? { aim: { x: g * 0.3, y: -1 }, drop: true } : null;
    return { aim: { x: g * 0.3, y: 1 }, pow: 0.9 + this.rnd() * 0.1 };   // largo, al rebote
  }
  // por parejas se juega al hueco: dejada si los dos están atrás, larga si los dos están delante, a la pared o al ancho
  // si se han ido a un lado, y si no, lejos del zaguero
  aiShotPairs(who, me, smart, S) {
    const rnd = this.rnd, ops = this.team(this.other(this.side(who))).map(id => this.players[id]);
    const front = ops[0].z < ops[1].z ? ops[0] : ops[1], back = front === ops[0] ? ops[1] : ops[0];
    // si uno de los dos está mucho más cansado, se le busca a él: corta si es el de delante, larga si es el de atrás
    if (Math.abs(front.en - back.en) > 0.2 && rnd() < smart * 0.5) return front.en < back.en ? { aim: { x: front.x > 0 ? 0.4 : -0.4, y: -0.6 }, drop: rnd() < 0.3 } : { aim: { x: back.x > 0 ? 0.35 : -0.35, y: 0.9 } };
    if (S >= 4 && back.z < 23 && me.z > 13 && rnd() < 0.18 + (S - 4) * 0.12) return { aim: { x: gauss(rnd) * 0.3, y: 1 }, drop: false, pow: 1 };
    if (this.overhead() && rnd() < 0.3 + smart * 0.4) return { aim: { x: rnd() < 0.55 ? 0.85 : -0.95, y: 0 } };   // (alta: el gancho, al ancho o a la pared)
    if (rnd() < smart) {
      if (front.z > 17 && me.z < 20 && rnd() < 0.55) return { aim: { x: rnd() < 0.5 ? -1 : 1, y: -1 }, drop: true, pow: rnd() * 0.25 };   // (al txoko o al ancho)
      if (me.x > -3.6 && front.x > -0.5 && rnd() < 0.3) return { aim: { x: -0.9, y: -0.5 } };   // (dos paredes)
      if (back.z < 20 && rnd() < 0.5) return { aim: { x: gauss(rnd) * 0.3, y: 1 } };
      if (front.x > 0.5 && back.x > 0.5) return { aim: me.x > -2 && rnd() < smart ? { x: -0.85, y: -0.55 } : { x: -0.9, y: 0 } };
      if (front.x < -1 && back.x < -1) return { aim: { x: 0.85, y: 0 } };
      if (front.z < 14 && rnd() < 0.35) return { aim: { x: front.x > 0 ? -0.6 : 0.6, y: 0 }, drop: 'cortada' };
      return { aim: { x: back.x > 0 ? -0.75 : 0.75, y: rnd() < 0.5 ? 0.6 : 0 } };
    }
    return { aim: { x: gauss(rnd) * 0.6, y: rnd() < 0.25 ? 1 : 0 }, drop: false };
  }
  // por parejas, quién del lado sd va a por la pelota: el que antes llega, con ventaja para el de esa zona (el delantero,
  // lo de delante del cuadro 5; el zaguero, lo de atrás). Se mira cada cuarto de segundo y no se cambia por poco
  takerOf(sd) {
    if (!this.pairs) return sd;
    const R = this.rally; if (!R || this.phase !== 'rally' || R.turn !== sd) return null;
    if (R.claim && sd === 'you') return 'you';   // (la has pedido tú: «¡mía!»)
    if (R.taker && this.clock - R.takerAt < 0.25) return R.taker;
    // (ya botada, el que va a por ella y la tiene cerca no se aparta: antes, en el resto de un saque abierto, se la cedían
    // el uno al otro justo tras el bote y no la cogía ninguno)
    if (R.taker && R.bounces >= 1) { const t = this.players[R.taker], b = this.ball.p; if (Math.hypot(b.x - t.x, b.z - t.z) < 3) return R.taker; }
    let best = null, bc = Infinity, cur = Infinity;
    for (const id of this.team(sd)) {
      const pl = this.players[id], c = this.interceptFor(id, 6, 0.15); if (!c) continue;
      const del = this.role[id] === 'delantero', zone = (c.z < SPLIT) === del ? 0 : 0.45;
      // (y si no llega, que vaya el otro: antes el delantero se la quedaba por ser de su zona aunque no llegara)
      const cost = Math.hypot(c.x - pl.x, c.z - pl.z) / 6 - c.t + zone + this.tired(id) * 1.4 + (c.llega ? 0 : 1.2);   // (el cansado deja más pelotas a su compañero)
      if (id === R.taker) cur = cost;
      if (cost < bc) { bc = cost; best = id; }
    }
    if (R.taker && best !== R.taker && bc > cur - 0.3) best = R.taker;
    R.taker = best || R.taker || this.team(sd).find(id => this.role[id] === 'zaguero'); R.takerAt = this.clock;
    return R.taker;
  }
  // por parejas, el sitio de cada uno mientras no va a por la pelota: el delantero por delante del cuadro 4, el
  // zaguero hacia el 6 y medio; los dos se corren un poco hacia donde está la pelota
  // (si el compañero está cansado, se acerca al centro para cubrir más cancha y que él descanse)
  basePos(who) {
    const b = this.ball.p, del = this.role[who] === 'delantero', mt = this.tired(this.team(this.side(who)).find(id => id !== who));
    const p = del ? { x: clamp(b.x * 0.3 + 1.2, -2.5, 3), z: 12.5 + mt * 4 } : { x: clamp(b.x * 0.3 - 0.3, -3, 3), z: 23.5 - mt * 3.5 };
    // (el de la otra pareja que juega en su misma zona quiere el mismo sitio: no se planta hombro con hombro con él, se
    // queda a 2 m a un lado, hacia donde haya más cancha)
    const o = this.players[this.team(this.other(this.side(who))).find(id => this.role[id] === this.role[who])];
    if (o && Math.hypot(p.x - o.x, p.z - o.z) < 2) { const s = o.x > 0.5 ? -1 : o.x < -0.5 ? 1 : p.x >= o.x ? 1 : -1; p.x = clamp(o.x + s * 2, -COURT.W / 2 + 0.9, COURT.W / 2 - 0.9); }
    return p;
  }
  driveAI(who, dt) {
    // (tirándose: a la pelota en cuanto la tiene a mano; el cuerpo lo lleva la estirada)
    { const p0 = this.players[who]; if (p0.est) { const e = p0.est;
      if (!e.pego && this.hittable(who)) { e.pego = true; const s = this.aiShot(who); return this.strike(who, 0.4 + this.rnd() * 0.35, s.aim, false, clamp(0.3 + this.rnd() * 0.4, 0.2, 0.8), false, null, { estirada: true, volea: this.volley() }); }
      return; } }
    const pl = this.players[who], sd = this.side(who), base = sd === 'rival' ? this.lvl.rival : who === 'youMate' ? MATE_AI : { speed: 5.4, react: 0.25, error: 0.12 }, Q = this.qual[who];
    // velocidad: lo que corre y la arrancada a las cortas (a uno lento le pillan las dejadas); agilidad: los reflejos
    const tir = this.tired(who);   // (cansado, corre bastante menos, reacciona tarde y falla más: no llega)
    const R0 = this.rally, fast = this.phase === 'rally' && R0?.turn === sd && R0.kind === 'cortada' ? rapida(R0.sp) : 0;   // (a una cortada rápida se reacciona tarde)
    // (al restar el saque se está parado y preparado: el cansancio pesa menos. Antes, con el rival cansado a mitad de
    // partido, el saque de cortada a la raya del ancho volvía a ser imposible de restar)
    const tirM = this.phase === 'rally' && R0?.serve && R0.turn === sd ? tir * 0.4 : tir;
    const lv = { ...base, speed: base.speed * (0.85 + Q.velocidad * 0.05) * (1 - tirM * 0.3), dash: (base.dash ?? 1) * (0.94 + Q.velocidad * 0.02), react: base.react * (1.25 - Q.agilidad * 0.083) + tirM * 0.12 + fast * 0.08 };
    let tx = pl.x, tz = pl.z, sprint = 1;
    if (this.phase === 'rally' && this.rally.turn === sd && this.pairs && this.takerOf(sd) !== who) {
      // la coge el compañero: a su sitio
      const p = this.basePos(who); tx = p.x; tz = p.z;
    } else if (this.phase === 'rally' && this.rally.turn === sd) {
      // a una pelota corta (la dejada) se sale en arrancada, como un pelotari de verdad: más rápido que en el peloteo
      // (el resto: el que resta está esperando el saque, atento, y sale antes; y si el saque se le abre, en arrancada.
      // Antes el saque de cortada hacia la raya del ancho no lo restaba nunca: salía tarde desde la pared y al paso. El
      // autor, 30 nov 2026: «todos los saques que hago a la derecha… el contrincante no llega a restar ninguno»)
      // (cuanto más listo el rival, más: el de iniciación apenas se despega ni arranca y el experto llega a casi todo)
      // (y unas veces lo lee bien y otras sale tarde, como de verdad: cada saque, una lectura, this.lee, de 0, lo ve venir,
      // a 1, le pilla a contrapié)
      const resto = R0.serve && R0.hits === 1, lee = this.lee ?? 0.5, react = (resto ? lv.react * RESTO_REACT * (0.45 + lee * 1.1) : lv.react * (R0.kind === 'dejada' ? (sd === 'rival' ? 1 - 0.6 * (this.cab.rival?.leeCorto() || 0) : 1) : RAPIDAS.has(R0.kind) && R0.sp > 36 ? 0.6 : 1)) + (R0.superG ? SUPER.contrapie : 0);   // (tu súper golpe le pilla a contrapié)
      const dash = lv.dash, c = this.interceptFor(who, lv.speed * dash, react);
      // (¿va a por ella de bote y llega? Entonces, mientras no bote, no le da: mejorLuego, dejaBotar)
      pl.deBote = c && !c.air && c.llega ? (R0.hits || 0) : null;
      // (no llega corriendo y la pelota se va a unos metros: se tira a por ella, si tiene la estirada)
      if ((!c || !c.llega) && !this.hittable(who)) { const de = this.estiradaPara(who); if (de) { this.tirate(who, de); return; } }
      if (c) { const w = this.detour(pl, c.x, c.z); tx = w.x; tz = w.z; if (c.z < 8 || (RAPIDAS.has(R0.kind) && R0.sp > 36)) sprint = dash; else if (resto && Math.hypot(c.x - pl.x, c.z - pl.z) > 2.5) sprint = 1 + (dash - 1) * clamp((lv.smart ?? 0.5) + (0.5 - lee) * 0.8, 0.15, 1); else if (c.z > pl.z + 4 && Math.hypot(c.x - pl.x, c.z - pl.z) / lv.speed > c.t * 0.8) sprint = 1 + (dash - 1) * 0.8; }   // (a por la corta, arrancada; a por la que se va al fondo, carrera atrás)
      const cannon = this.rally.bounces < 1 && this.ball.p.z > 22 && this.deepShot();   // (ese cañonazo al fondo, no de aire)
      // (la cita: a tres décimas de tocarla, queda dicho cuándo; contactoEn)
      let ya; if (globalThis.__contactoViejo) ya = !this.mejorLuego(who); else { if (pl.cita != null && (pl.citaK !== R0.hits || this.clock > pl.cita + 0.2)) pl.cita = null; if (pl.cita == null && !cannon) { const tc = this.contactoEn(who, 0.32); if (tc != null && tc <= 0.3) { pl.cita = this.clock + tc; pl.citaK = R0.hits; } } ya = pl.cita != null ? this.clock >= pl.cita - dt * 0.5 : !this.mejorLuego(who); }
      // (Y CON LA CITA PUESTA, A SU SITIO Y QUIETO —23 dic 2026; el autor: «Estas posturas están mal»—. Hasta el mismo golpe seguía eligiendo dónde ponerse, y en la
      // última décima daba un paso atrás a 1,8 m/s y frenaba en seco: el cuerpo se agachaba para una pelota que iba a estar más lejos y el brazo se encogía, y los
      // pies corregían a pasitos justo al pegar. Decidido cuándo le da, ya se sabe dónde estará la pelota: va a que le quede a su lado y por delante, y se planta)
      if (!globalThis.__pegaDetras && !globalThis.__sinCitaSitio && pl.cita != null && !cannon) { const falta = pl.cita - this.clock, pr = this.prediction(), q = falta > -0.02 ? this.enPrevision(pr, (Math.max(0, falta) + this.clock - (this.predAt ?? this.clock)) * this.tempo) : null;
        if (q) { const lado = Math.sign(pl.x - q.x) || 1, dx = pl.x - q.x, a = clamp(Math.abs(dx), 0.34, 0.6); tx = q.x + lado * a; tz = q.z + clamp(pl.z - q.z, 0.3, 0.62); pl.plantado = true; } } else pl.plantado = false;
      if (this.hittable(who) && !cannon && ya) {
        if (pl.cita != null) this.alInstante(this.clock - pl.cita, dt);
        // los diestros fallan más lo pegado a la pared izquierda (y lo muy bajo): menos cuanto más ágiles
        const b = this.ball.p, rally = this.mode === 'rally' && sd === 'rival';
        // (y lo que llega al fondo, junto al rebote, cuesta devolverlo bien)
        const near = clamp((1.1 - (b.x + COURT.W / 2)) / 0.8, 0, 1), deep = clamp((b.z - 28.5 - rebDz()) / 4, 0, 1);
        // (la dejada que ve venir —cabeza.js, leeCorto—, la recoge con tiempo y bien puesto: falla mucho menos)
        const lee2 = this.rally.kind === 'dejada' && sd === 'rival' ? this.cab.rival?.leeCorto() || 0 : 0;
        const wallErr = rally ? 0 : near * (0.55 - Q.agilidad * 0.09) + (b.y < 0.3 ? 0.2 - Q.agilidad * 0.04 : 0) * (1 - 0.8 * lee2) + deep * (0.4 - Q.agilidad * 0.05);
        // lo que viene también cuenta: una cortada rápida y una dos paredes cuestan de restar (más cuanto más rápida y menos
        // a quien es ágil); de volea, te quitan tiempo
        // (y el saque cortado, rápido y raso, también: antes se restaba como un saque cualquiera; más si se va abierto,
        // hacia la raya del ancho, y hay que restarlo a la carrera)
        const R = this.rally, inc = rally ? 0 : ((R.kind === 'cortada' ? rapida(R.sp) * 0.32 + (R.sub === 'cortDos' ? 0.12 : 0) : R.kind === 'dosparedes' ? 0.16 : R.kind === 'gancho' ? 0.06 + rapida(R.sp) * 0.26 : R.sub === 'saqueCortado' ? rapida(R.sp) * 0.18 + (b.x > COURT.W / 2 - 0.8 ? 0.08 : 0) : 0) + (R.volea ? 0.06 : 0)) * (1.2 - Q.agilidad * 0.08);
        const bad = this.rnd() < (rally ? 0.03 : lv.error) + (R.charco != null && R.charco === R.hits ? CHARCO_ERROR * (1.2 - (lv.smart ?? 0.5)) : 0) + Math.max(0, wallErr) + inc + (rally ? 0 : tir * 0.35 * (1 - 0.6 * lee2)) + (R.superG ? SUPER.rival : 0);   // (tu súper golpe: le cuesta mucho)
        const q = bad ? 0.1 + this.rnd() * 0.2 : 0.55 + this.rnd() * 0.4 - tir * 0.2;
        const s = this.planDe(who) || this.aiShot(who);
        // fuerza: cuanto más fuerte, más cargados los golpes; de volea si le llega de aire y de gancho si le llega alta o de aire hacia la derecha
        return this.strike(who, q, s.aim, s.drop, s.pow ?? clamp(0.18 + Q.fuerza * 0.1 + this.rnd() * 0.5, 0.15, 1), false, null, { volea: this.volley(), gancho: this.esGancho(s.aim, s) && !s.drop });
      }
    } else if (this.phase === 'rally' && this.pairs) {
      const p = this.basePos(who); tx = p.x; tz = p.z;
    } else if (this.phase === 'rally') {
      // se recoloca: centro-fondo, algo al lado contrario del rival
      const op = this.players[this.other(sd)];
      // (y, con cabeza, donde sueles mandarla tú: adelantado si juegas corto, atrás si juegas largo; cabeza.js)
      const e = sd === 'rival' ? this.cab.rival?.espera() : null;
      tx = clamp(-op.x * 0.5 + (e?.dx || 0), -2.8, 3); tz = (this.cuatro ? 13 : 19.3) + (e?.dz || 0) * (this.cuatro ? 0.5 : 1);   // (en el Cuatro y Medio se espera más adelante: todo se juega antes del 4 y medio)
      // (como los profesionales en los dos partidos de Altuna III que pasó el autor, 6 dic 2026: el que manda la jugada —ha
      // mandado al otro al fondo, pasado el 6— se adelanta hacia el 4 y el 5 para rematar o dejarla, y cuanto más listo, más;
      // y los dos se arriman más a la pared izquierda que al ancho. No medido tanto a tanto: es lo que se ve en el peloteo)
      if (sd === 'rival' && !this.cuatro) {
        const sm = this.lvl.rival.smart ?? 0.5, manda = clamp((op.z - 21) / 3, 0, 1);
        tz -= manda * (2.5 + 3 * sm); tx = clamp(tx - 0.7, -3.2, 2.7);
        if (e?.d) { tx += (-0.3 - tx) * 0.85 * e.d; tz = Math.max(tz, 9.5); }   // (y si repites las dejadas, en el centro: a un lado, la del otro le pillaba a siete metros)
      }
      // (y nunca a esperar justo donde la va a pegar el otro: a dos metros y medio, hacia el lado en que ya está. Desde que el golpe normal
      // es más corto —21 dic 2026, noche—, la pelota llega más veces ahí y se quedaban los dos a un metro)
      const sit = this._sitio, sx = tx - (sit?.x ?? 0), sz = tz - (sit?.z ?? 0), sd2 = Math.hypot(sx, sz);
      if (sit && sit.h === (this.rally.hits || 0) && sd2 < 2.5) { const ql = pl.x - sit.x, l = Math.abs(ql) > 0.25 ? Math.sign(ql) : sit.x < 0 ? 1 : -1, dz2 = clamp(sz, -1.2, 1.2); tx = sit.x + l * Math.sqrt(2.5 * 2.5 - dz2 * dz2); tz = sit.z + dz2; if (tx < -COURT.W / 2 + 0.8 || tx > COURT.W / 2 - 0.3) tx = sit.x - l * 2.3; }
    } else if (this.phase === 'servePrep' && this.serverP() === who) {
      if (this.hittable(who) && saqueBaja(this.ball, this.saqueY())) { this.saqueAlInstante(dt);
        const s = this.aiShot(who); return this.strike(who, 0.6 + this.rnd() * 0.35, s.aim, s.drop || false, s.pow ?? 0.5);
      }
      return;   // (la carrera del saque la lleva movePlayers: sigue a la pelota que ha botado)
    } else if (sd !== this.server && (this.phase === 'servePrep' || (this.phase === 'serveWait' && this.runUp))) {
      // el que resta, al ver salir corriendo al que saca, se despega de la pared un par de pasos, al paso: así cubre
      // también el saque que se va hacia la raya del ancho (pegado a la pared no llegaba nunca). Por parejas, los dos
      const x0 = this.pairs && this.role[who] === 'delantero' ? RECV_DEL_X : this.cuatro ? RECV_X_CUATRO : RECV_X;
      // (en el Cuatro y Medio, más: el saque bota antes y hay menos tiempo para ir a la raya)
      // (y hacia donde sueles sacar tú, si ya te lo ha leído: cabeza.js)
      tx = x0 + RESTO_PASO * (this.cuatro ? 1.5 : 1) * (0.4 + (lv.smart ?? 0.5) * 0.6) * (1.3 - (this.lee ?? 0.5) * 0.6) + (sd === 'rival' ? this.cab.rival?.restoX() || 0 : 0); tz = pl.z; this.moveTo(pl, tx, tz, 1.8, dt); return;
    }
    pl.sprint = sprint > 1.05 ? 1 : 0; this.moveTo(pl, tx, tz, lv.speed * sprint, dt);
  }
  // (AL ACABAR EL TANTO, CADA UNO A SU SITIO, ANDANDO. El autor, 8 dic 2026, noche: «después de terminar un tanto, los
  // pelotaris se quedan como en posición como de defensa así estáticos… cuando se termina un tanto, los pelotaris vuelven a su
  // zona de saque… no se quedan estáticos mirando a la nada». Antes se quedaban donde había acabado el tanto, en guardia, hasta
  // el saque, y entonces volvían esprintando (a 6 m/s). Ahora, pasado el primer momento —el que gana lo celebra un poco más;
  // el que pierde, su gesto de pena—, cada uno echa a andar hacia donde le toca para el saque siguiente (sitiosSaque), y frena
  // al llegar. Tú, si mueves la palanca, vas adonde quieras. vuelve: para que la figura mire hacia donde va, match.js)
  vuelveAlSitio(dt, inp) {
    const T = this.sitiosSaque();
    // (su propia velocidad, suavizada: la de cada uno —tu palanca quieta, la cabeza del rival— la frenaba a la mitad)
    for (const id of this.ids) { const p = this.players[id], t = T[id]; p.vuelve = false; if (!t || p.est) { p.vv = null; continue; }
      if ((this.hum(id) && Math.hypot(this.inpDe(id).mx || 0, this.inpDe(id).mz || 0) > 0.2) || this.phaseT < (p.act === 'cheer' ? (this.finalPoint ? VUELTA_TANTO.partido : VUELTA_TANTO.gana) : VUELTA_TANTO.pierde)) { p.vv = null; continue; }
      if (p.act === 'cheer' || p.act === 'sad' || p.act === 'gana' || p.act === 'pierde') { p.act = 'idle'; p.actT = 0; }
      // (PRIMERO SE GIRA, LUEGO ANDA —16 dic 2026; el autor: «Cuidado con estos errores»—: al acabar de celebrar, la rival echaba a andar a 2,3 m/s
      // mientras daba media vuelta, de frente con el cuerpo aún de lado, y los pies resbalaban más de lo que avanzaba. Ahora, de cara adonde va
      // —vuelveDir, match.js— y el paso, según lo que ya se ha girado: de espaldas, se gira en el sitio; de frente, anda)
      const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz), a = 1 - Math.exp(-5 * dt);
      p.vuelveDir = Math.atan2(dx, dz); const e = p.yaw == null ? 0 : Math.atan2(Math.sin(p.vuelveDir - p.yaw), Math.cos(p.vuelveDir - p.yaw));
      const want = d > 0.08 ? Math.min(VUELTA_TANTO.v, d * 1.6) * (d > VUELTA_TANTO.gira ? deCara(e) : 1) : 0;
      const V = p.vv ||= { x: p.vx || 0, z: p.vz || 0 };
      V.x += ((d > 0 ? dx / d : 0) * want - V.x) * a; V.z += ((d > 0 ? dz / d : 0) * want - V.z) * a;
      p.vx = V.x; p.vz = V.z; p.vuelve = d > VUELTA_TANTO.gira;
    }
  }
  moveTo(pl, tx, tz, speed, dt) {
    const dx = tx - pl.x, dz = tz - pl.z, d = Math.hypot(dx, dz);
    const want = d > 0.08 ? Math.min(speed, d * 4) * trasGolpe(pl) : 0;
    const vx = d > 0 ? dx / d * want : 0, vz = d > 0 ? dz / d * want : 0;
    arranca(pl, vx, vz, 14, dt);
    (pl.irA ||= {}).x = tx; pl.irA.z = tz; pl.irA.v = speed; pl.irA.t = this.clock;   // (a dónde va y a qué paso: dondeEstara)
  }
  // (DÓNDE ESTARÁ DENTRO DE tc SEGUNDOS —26 dic 2026—, si sigue yendo a donde va: la misma cuenta de moveTo y arranca, que al llegar frena —la velocidad, cuatro
  // veces lo que le falta—. match.js arrima la figura a la mano del golpe contando con dónde estará el pelotari al tocarla, y lo calculaba en línea recta con la
  // velocidad de ahora: el que llega corriendo frena en las dos últimas décimas, la cuenta se quedaba 20-25 cm larga hasta el final y la figura corregía tarde.
  // null si no lo lleva el juego —tú, con el joystick—: en línea recta, como antes)
  dondeEstara(who, tc) { const pl = this.players[who], A = pl?.irA; if (!pl || !A || !(tc > 0) || Math.abs(this.clock - A.t) > 0.06) return null;
    let x = pl.x, z = pl.z, vx = pl.vx || 0, vz = pl.vz || 0; const n = Math.max(1, Math.min(16, Math.round(tc * 60))), h = tc / n, a = 1 - Math.exp(-14 * h), tope = EMPUJE * h;
    for (let i = 0; i < n; i++) { const dx = A.x - x, dz = A.z - z, d = Math.hypot(dx, dz), want = d > 0.08 ? Math.min(A.v, d * 4) : 0; let ex = ((d > 0 ? dx / d * want : 0) - vx) * a, ez = ((d > 0 ? dz / d * want : 0) - vz) * a; const e = Math.hypot(ex, ez);
      if (e > tope) { ex *= tope / e; ez *= tope / e; } vx += ex; vz += ez; x += vx * h; z += vz * h; }
    return { x, z }; }

  // ---------------------------------------------------------------- bucle
  /**
   * @param {number} dt segundos reales
   * @param {object} inp entrada del jugador: { mx, mz (en coordenadas de la cancha), hit, drop, aimX, aimY }
   */
  update(dt, inp = {}, inp2 = null) {
    this.events = []; this.inp1 = inp; this.inp2 = this.dos ? inp2 || {} : null;
    // (hacia dónde apuntas mientras mantienes el botón: con él se elige la mano y el sitio al ir a por la pelota —aimDe, interceptFor—)
    this.aimVivo = inp.aiming ? { x: inp.aimX || 0, y: inp.aimY || 0 } : null; this.aimVivo2 = this.inp2?.aiming ? { x: this.inp2.aimX || 0, y: this.inp2.aimY || 0 } : null;
    dt = Math.min(dt, 0.05);
    this.phaseT += dt; this.predT -= dt; this.clock += dt;
    // energía: durante el tanto, esprintar a por una dejada la gasta mucho; moverse o colocarse, casi nada, y
    // quieto se recupera algo; entre tanto y tanto, más (los golpes gastan o devuelven al golpear: shotEnergy)
    // (entre tantos, como mucho EN.pausa en cada parón: esperar para sacar no es descansar)
    const live = this.phase === 'rally' || this.phase === 'servePrep', R = this.rally;
    const caza = this.phase === 'rally' && R?.kind === 'dejada' ? R.turn : null;
    for (const id of this.ids) {
      const p = this.players[id]; if (p.racha) p.racha *= Math.exp(-dt / EN.rachaT);
      // (por encima de 5 m/s, hasta los 7,6 del arranque: si es para llegar a la dejada que te toca, EN.caza
      // (por parejas, al que va a por ella); si no, EN.run, poco)
      // (el esprint de los cambios de ritmo no cuenta como correr más: se mira la velocidad sin él, y se suma su propio
      // gasto, pequeño; si no, con el esprint automático la barra se vaciaba en medio partido)
      if (live) { const rt = Math.max(1, p.ritmo || 1), v = (p.speed || 0) / rt, k = caza === this.side(id) && (!this.pairs || !R.taker || R.taker === id) ? EN.caza * (id === 'rival' ? 1 - 0.65 * (this.cab.rival?.leeCorto() || 0) : 1) : EN.run, ex = (p.sprint ? EN.run * 0.8 * clamp((rt - 1) / 0.42, 0, 1) : 0) + (p.esprint ? EN.esprint : 0);   // (y el esprint a mano, el del botón, algo más: es un recurso, no se puede ir siempre a tope)
        p.rec = 0; p.en = clamp(p.en + (EN.rally - EN.trote * clamp((v - 2) / 2.5, 0, 1) - k * clamp((v - 4.5) / 3.1, 0, 1) - ex) * dt, 0, 1); }   // (13 dic: correr cuesta desde el trote, 2 m/s)
      else if (this.phase === 'descanso') p.en = clamp(p.en + (this.side(id) === this.descanso?.side ? DESCANSO.gana : DESCANSO.ganaOtro) / DESCANSO.t * dt, 0, 1);
      else { const g = Math.min(EN.rest * dt, Math.max(0, EN.pausa - (p.rec || 0))); p.rec = (p.rec || 0) + g; p.en = clamp(p.en + g, 0, 1); }
    }
    for (const id of this.ids) { const p = this.players[id]; p.actT += dt; if (p.cool > 0) p.cool -= dt; if ((p.act === 'hit' || p.act === 'swing') && p.actT > 0.45) p.act = 'idle'; }   // (un golpe al aire también acaba: antes se quedaba en «swing» y el gesto se repetía sin parar)

    // (ACABADO EL PARTIDO, QUIETOS —16 dic 2026; el autor: «cuando terminamos la celebración… se queda nuestro personaje como andando sin ir a
    // ningún sitio»—: aquí ya no se mueve nadie, pero su velocidad se quedaba en la del último tanto, y la figura, que elige el paso con ella
    // —match.js, speed—, seguía andando o trotando en el sitio en cuanto acababa el apretón de manos)
    if (this.phase === 'end') for (const id of this.ids) { const p = this.players[id]; p.vx = p.vz = 0; p.speed = 0; p.sprint = false; }
    if (this.phase === 'intro' || this.phase === 'end') return this.events;
    // el descanso: un minuto (unos segundos de juego) y, al acabar, al saque
    if (this.phase === 'descanso') {
      if (this.phaseT > DESCANSO.t || inp.descansoFin || this.inp2?.descansoFin) { const sd = this.descanso.side; this.descanso = null; this.emit({ type: 'descansoFin', side: sd }); this.toServe(); }
      return this.events;
    }
    if (this.phase === 'point') {
      // (pausaTanto: la pausa más larga tras un buen tanto, mientras la cámara muestra la grada; match.js, dronGrada)
      // (retiene: el rey de la pista, match.js: hasta que acaba el cambio de rival nadie va al saque ni se pide descanso)
      if (this.phaseT > (this.finalPoint ? 4.6 : (this.pausaTanto || 1.7)) && !this.retiene) {   // (1,7 s; antes 2,1: entre tantos, más ágil)
        this.pausaTanto = 0;
        if (this.mode === 'match' && (this.score.you >= this.target || this.score.rival >= this.target)) this.finish();
        else if (this.reto && this.retoAcabado()) this.finish();
        else this.toServe();
      }
      this.stepBall(dt, false);
      this.movePlayers(dt, inp);
      return this.events;
    }
    // saque: el que saca sale corriendo desde el 7 con la pelota en la mano, poco antes del 4 la bota y, al bajar, saca,
    // todo seguido. Tú, de un solo gesto: mantienes GOLPE para elegir la fuerza (y apuntas con la palanca) y, al soltar,
    // sales corriendo; el golpe del saque sale solo, con esa fuerza y esa puntería
    if (this.phase === 'serveWait') {
      // (pedido antes de que el que saca eche a correr: el descanso, ya)
      if (!this.runUp && this.mode === 'match' && !this.repite) { const sd = ['you', 'rival'].find(x => x === this.server && this.pedido[x] && this.descansos[x] > 0); if (sd) { this.startDescanso(sd); return this.events; } }   // (solo el que ganó el tanto: artículo 36)
      const s = this.players[this.serverP()];
      const humanServes = this.hum(this.serverP()), inpS = this.inpDe(this.serverP());
      // (nadie saca hasta que los dos han vuelto corriendo a su sitio, lejos: lo marcan las figuras, match.js; y medio
      // segundo más, para colocarse. Antes el rival sacaba a los 0,8 s aunque su figura aún no hubiera llegado. Si tú das
      // al saque mientras vuelves, sale en cuanto llegas)
      // (y, si el juez le pasa la pelota, hasta que le llega: pase, que lo pone match.js)
      // (con la charla del botillero —match.js, charla— se espera más: hasta 16 s)
      // (con el pase del que ha perdido, hasta 12 s: si volvía de lejos, a los 5 s empezaba a botar y a pasar aún andando —match.js, lejos—)
      const listos = (!Object.values(this.lejos || {}).some(Boolean) || this.phaseT > (this.charla ? 16 : this.ritoPierde?.() ? 12 : 5)) && this.phaseT >= (this.pase || 0);
      if (listos) this.listoT ??= this.phaseT; else this.listoT = null;
      // (con el ritual del que ha perdido —RITO_PIERDE—, el que saca no tiene la pelota hasta que se la pasa: hasta entonces, nada)
      const rp = !!this.ritoPierde?.(), tR = rp ? RITO_PIERDE.llega : 0, enMano = listos && this.phaseT - this.listoT >= tR;
      const pide = humanServes && (inpS.hit || inpS.cut) ? { pow: inpS.power ?? 0.5, aim: { x: inpS.aimX || 0, y: inpS.aimY || 0 }, req: inpS.cut ? 'cortada' : false } : null;
      // (SIN SAQUES QUE SALEN SOLOS —9 dic 2026, noche; el autor: «a veces cuando nuestro rival nos da la pelota para sacar, saca
      // directamente y no puedo dirigir el saque»—: si la pelota te la pasa el rival o el juez, lo que pulses antes de tenerla no se
      // guarda —era un toque de antes, con otra dirección—; el saque lo das tú, con la pelota ya en la mano)
      const conPase = rp || (this.pase || 0) > 0;
      if (pide && !enMano && !conPase) this.saquePend = pide;
      if (enMano) this.enManoT ??= this.phaseT; else this.enManoT = null;
      // (la máquina, después de botarla dos veces: RITO_SAQUE. Solo el pelotari nuevo bota antes de sacar, ritoDe, que lo pone
      // match.js: el de estilo explorador saca como siempre)
      // (y si no sacas, sale solo a los 10 s de tener la pelota —antes, a los 9 de empezar a esperar, con la vuelta y el pase dentro: te
      // quedaban uno o dos segundos con ella—)
      if (!this.runUp && enMano && (humanServes ? (pide || this.saquePend || this.phaseT - this.enManoT > 10) : this.phaseT > 0.8 && this.phaseT - this.listoT > (rp ? tR + RITO_PIERDE.saca : this.ritoDe?.(this.serverP()) ? RITO_SAQUE.saca : 0.5))) {
        this.runUp = true; this.runT = 0; this.lee = this.rnd(); this.emit({ type: 'serveRun', who: this.serverP() });   // (lee: lo bien que lo lee el que resta)
        // (con GOLPE, el saque de siempre; con CORTADA, el saque cortado)
        if (humanServes) this.saque = pide || this.saquePend || { pow: 0.5, aim: { x: 0, y: 0 }, req: false };
        this.saquePend = null;
      }
      if (this.runUp) this.runT = (this.runT || 0) + dt;
      // (el que saca ya ha pedido su saque con el botón: en movePlayers no vuelve a contar; el que resta, si pulsa, hace el gesto)
      if (humanServes && this.serverP() === 'rival') { const g2 = this.inp2; this.inp2 = { ...g2, hit: false, drop: false, cut: false }; this.movePlayers(dt, inp); this.inp2 = g2; }
      else this.movePlayers(dt, humanServes ? { ...inp, hit: false, drop: false, cut: false } : inp);
      this.ball.set(vec(s.x + 0.35, 1.05, s.z - 0.35), vec()); this.ball.spin = 0;
      // (el que saca en marcha —ladoSaque— bota antes: lo que va a andar hasta el golpe, avanceSaque)
      const v = Math.hypot(s.vx, s.vz), enMarcha = !!this.ladoSaque?.[this.serverP()];
      if (this.runUp && s.z < (enMarcha ? SAQUE_Z_GOLPE + this.avanceSaque(v) : SERVE_Z + 0.3 + v * SERVE_LEAD / this.tempo)) this.dropForServe();   // (antes del 4, sin frenar: el golpe sale ya en el 4)
      return this.events;
    }
    if (this.phase === 'servePrep') {
      this.stepBall(dt, true);
      if (this.prepBounces >= 2) {               // se le ha escapado: se repite el saque
        this.serveTries++; this.emit({ type: 'serveRetry' });
        this.dropForServe();   // (vuelves a botarla: el saque lo das tú, cuando quieras)
        return this.events;
      }
    } else this.stepBall(dt, false);
    this.movePlayers(dt, inp);
    return this.events;
  }
  stepBall(dt, prep) {
    const gdt = dt * this.tempo, n = Math.max(1, Math.ceil(gdt / (1 / 240))), h = gdt / n;
    for (let i = 0; i < n; i++) {
      const ev = this.ball.step(h, []);
      for (const e of ev) {
        if (prep) { if (e.type === 'floor') { this.prepBounces++; if (this.prepBounces === 1) this.ball.v.y = Math.max(this.ball.v.y, SERVE_UP); this.emit({ type: 'floor', ...e, soft: true }); } continue; }   // al sacar, el pelotari bota la pelota con fuerza para que suba a la mano
        if (this.phase === 'rally') this.onBallEvent(e);
        else if (e.type === 'floor' || e.type === 'front' || e.type === 'left') this.emit({ type: e.type === 'left' ? 'wall' : e.type, ...e, dead: true });
      }
    }
    // pelota perdida lejos (por si acaso)
    const b = this.ball.p;
    // (Y EL TANTO, DE QUIEN ES —26 dic 2026—: la que se pierde lejos después de dar en el frontis SIN BOTAR se ha ido fuera: tanto de quien la esperaba. Se le
    // daba a quien pegó solo con que hubiera tocado el frontis, y con tu golpe a tope y la palanca arriba ganabas el tanto mandando la pelota por encima de la
    // pared de atrás, con el «¡fuera!» cantado. De quien pegó, solo la que ya había botado dentro)
    if (this.phase === 'rally' && (b.z > COURT.L + 12 || b.x > COURT.W / 2 + 12)) this.point(this.rally.front && (this.rally.bounces >= 1 || globalThis.__fondoTraga) ? this.rally.striker : this.rally.turn, 'fuera');
  }
  /** EL JUGADOR QUE LLEVA UNA PERSONA —27 dic 2026, el uno contra uno; el autor, 24 dic: «que puedan jugar uno contra otro con el mando móvil… un usuario
   *  contra otro usuario»—. Era un tramo de movePlayers escrito para ti ('you'); ahora vale para cualquiera que lleve una persona: tú, siempre; y el rival, en
   *  el uno contra uno (this.dos), con lo que pulsa el segundo mando (inp). La cámara del cuerpo —pelota en casa— y las cuentas del partido siguen siendo solo
   *  del primero. Lo demás —correr, esprintar, tirarse, cargar el golpe, el momento justo, el saque— es la misma cuenta para los dos. */
  humano(id, inp, dt) {
    const you = this.players[id], camY = id === 'you' ? this.camara : false, mandoY = this.mandoDe(id);
      // (la estirada, también tú: si la pelota es tuya, se te va a unos metros y vas hacia ella con la palanca —o con el golpe
      // mantenido—, te tiras; y tirándote, la tocas en cuanto la tienes a mano, sin botón: la palanca y el golpe no cuentan
      // hasta que te levantas)
      if (!you.est && this.phase === 'rally' && this.rally.turn === id && this.takerOf(id) === id && !camY && !this.hittable(id)) {
        // (el autor, 3 dic 2026: «se tira muy fácil, se tira muy rápido… solo que se tire cuando realmente no llegamos a la
        // pelota». Antes bastaba con que la pelota pasara lejos de donde ibas en ese instante, aunque corriendo llegaras de sobra
        // —con el golpe mantenido el pelotari corre solo a por ella—: ahora, solo si corriendo a tope no llegas)
        const corre = this.interceptFor(id, YOU_RUN * 1.1 * (1 - this.tired(id) * 0.3), 0.05);
        const im = Math.hypot(inp.mx || 0, inp.mz || 0), c = (im > 0.3 || inp.aiming) && !corre?.llega ? this.estiradaPara(id) : null;
        if (c && (inp.aiming || ((inp.mx || 0) * c.ux + (inp.mz || 0) * c.uz) / im > 0.35)) this.tirate(id, c);
      }
      if (you.est) { const e = you.est;
        if (!e.pego && this.hittable(id)) { e.pego = true; this.strike(id, this.quality(id, 0) * 0.85, you.aim || { x: inp.aimX || 0, y: inp.aimY || 0 }, false, you.pow ?? 0.5, false, null, { estirada: true, volea: this.volley(), timing: 0 }); }
        inp = { ...inp, mx: 0, mz: 0, hit: false, drop: false, cut: false, aiming: false, sprint: false }; }
      const spd = YOU_RUN * (1 - this.tired(id) * 0.3), mx = clamp(inp.mx || 0, -1, 1), mz = clamp(inp.mz || 0, -1, 1);   // (cansado, corres bastante menos)
      // por parejas, mantener el golpe con la pelota de tu compañero en el aire es pedirla («¡mía!»): si llegas, es tuya
      // y él se aparta (para que descanse si está cansado)
      if (this.pairs && inp.aiming && this.phase === 'rally' && this.rally.turn === id && !this.rally.claim && this.takerOf(id) !== id) {
        const c = this.interceptFor(id, spd, 0.1);
        if (c && Math.hypot(c.x - you.x, c.z - you.z) / spd + 0.1 <= c.t + 0.15) { this.rally.claim = true; this.rally.taker = id; this.emit({ type: 'claim' }); }
      }
      let vx = mx * spd, vz = mz * spd;
      // cambios de ritmo: colocándose, al trote; si la pelota es tuya y no llegas a tu paso, esprint: hacia delante a por
      // una dejada o una pelota corta, más que nada (arrancada), y hacia atrás si la pelota se va al fondo. Se nota la
      // diferencia de ritmo y se gasta más energía (EN). La arrancada tarda un poco en llegar y se apaga enseguida
      // (con la cámara no hay mando: cuando te toca, tu pelotari corre solo a por la pelota, y también cambia de ritmo él:
      // esprint hacia delante a por la dejada y hacia atrás a por la que se va al fondo, si a su paso no llega)
      { const im0 = Math.hypot(mx, mz), mio = this.phase === 'rally' && this.rally.turn === id && this.takerOf(id) === id, cam = camY && inp.aiming;
        let ritmo = mio ? 1 : 0.9, dir = 0;
        if (mio && (im0 > 0.3 || cam)) {
          const c = this.interceptFor(id, spd * 1.4, 0.1);
          if (c) {
            const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz), cos = cam ? 1 : d > 0.5 ? (dx * mx + dz * mz) / (d * im0) : 0, paso = cam ? Math.max(spd, YOU_RUN * 1.05) : spd;
            if (cos > 0.55 && d > (cam ? 1.6 : 2.2) && d / paso + 0.1 > c.t * 0.8) { dir = dz < -1.5 ? -1 : dz > 1.5 ? 1 : 0; ritmo = dir < 0 ? 1.42 : dir > 0 ? 1.3 : 1.15; }
          }
        }
        // el esprint a mano (botón ESPRINT o Mayúsculas): mientras lo mantienes, corres a tope hacia donde lleves la
        // palanca, sea tuya la pelota o no: hacia delante a por la dejada, hacia atrás a por la que se va al fondo o de
        // vuelta a tu sitio. Arranca antes que el automático, gasta energía (EN.esprint) y, agotado, no sale; cansado,
        // empuja menos. Con GOLPE mantenido (tu pelotari va solo a por la pelota), también le hace correr más
        const man = !!inp.sprint && this.phase === 'rally' && you.en > EN.esprintMin && (im0 > 0.3 || (inp.aiming && mio));
        if (man) { const tope = 1 + ESPRINT * (1 - this.tired(id) * 0.5); if (tope > ritmo) { ritmo = tope; dir = dir || (mz < -0.3 ? -1 : 1); } }
        you.esprint = man ? 1 : 0;
        you.ritmo ??= 1; you.ritmo += (ritmo - you.ritmo) * (1 - Math.exp(-(ritmo > you.ritmo ? (man ? 9 : 5) : 9) * dt));
        vx *= you.ritmo; vz *= you.ritmo; you.sprint = you.ritmo > 1.12 ? (dir || 1) : 0; }
      // (con la cámara, lo deprisa que va según trotes: al paso si no trotas; inp.trote solo llega si la cámara te ve)
      const paso = camY && inp.trote != null ? CAM_PASO + CAM_TROTE * clamp(inp.trote, 0, 1) : 1;
      you.trote = inp.trote ?? null;
      vx *= paso; vz *= paso;
      // ayuda: solo mientras mueves el joystick, y solo endereza un poco la carrera hacia donde llegará la pelota si ya
      // vas más o menos hacia allí. Sin tocar el joystick, el pelotari no se mueve. (Antes se acercaba solo a la pelota y,
      // con el botón mantenido, iba solo del todo: se veía moverse sin haberlo pedido)
      // (DESDE EL 10 DIC 2026, SIN ESA AYUDA: el pelotari va exactamente hacia donde apunta el joystick. El autor: «si sigue el joystick
      // exactamente». La ayuda torcía la carrera hasta 7° en normal y 17° en iniciación hacia donde llegaría la pelota; lo que se anticipa
      // ahora es el cuerpo, que se coloca para el golpe al final —match.js, ESTIRA y MANO_A— sin cambiar adónde vas. AYUDA_GIRO > 0 la vuelve)
      const im = Math.hypot(mx, mz);
      if (AYUDA_GIRO > 0 && this.lvl.assist > 0 && im > 0.2 && this.phase === 'rally' && this.rally.turn === id && this.takerOf(id) === id) {   // (por parejas, solo si es tuya)
        const c = this.interceptFor(id, YOU_RUN, 0.1);
        if (c) {
          const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz), cos = d > 0.3 ? (dx * mx + dz * mz) / (d * im) : 0;
          if (cos > 0.5) {
            const k = Math.min(0.3, this.lvl.assist * 0.12) * cos, ux = mx / im * (1 - k) + dx / d * k, uz = mz / im * (1 - k) + dz / d * k, ul = Math.hypot(ux, uz) || 1, sp = Math.hypot(vx, vz);
            vx = ux / ul * sp; vz = uz / ul * sp;
          }
        }
      }
      // mientras mantienes el golpe (el joystick, entonces, apunta), o con la cámara cuando te toca, tu pelotari va solo a
      // por la pelota, como antes del control total: si no, apuntar te dejaba quieto, o te llevaba hacia donde apuntabas, y
      // la pelota pasaba de largo. Sin el botón, solo te mueves tú. (Con la cámara no hay mando: el golpe lo das con el brazo)
      if (inp.aiming && this.phase === 'rally' && this.rally.turn === id && this.takerOf(id) === id) {
        // (Y SE PONE CON LA PELOTA DEL LADO DE LA MANO QUE PREPARA —10 dic 2026; el autor: «que el pelotari intuya el movimiento para colocarse y
        // preparar el golpe»—: con el botón, iba debajo de la pelota y, en medio de la cancha, la mano salía a suertes: preparaba una y pegaba con
        // la otra. inp.ladoGolpe, match.js readInput: el golpe que ya prepara. Con la cámara, como antes, más abajo)
        const c = this.interceptFor(id, YOU_RUN, 0.1, !camY && inp.ladoGolpe ? inp.ladoGolpe : null);
        // (con la cámara, más deprisa y sin frenar tanto al llegar: no hay mando con el que ayudarle, y antes llegaba tarde
        // y la pelota le pasaba por delante)
        if (c) { const help = Math.max(this.lvl.assist, camY ? YOU_RUN * 1.05 : 5.4) * (1 - this.tired(id) * 0.3) * (camY || you.esprint ? Math.max(1, you.ritmo || 1) : 1) * paso, dx = c.x - (camY ? (inp.ladoGolpe ?? 1) * 0.45 : 0) - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz); if (d > 0.25) { const k = Math.min(help, camY ? d * 4.5 + 0.6 : d * 2.5); vx += dx / d * k; vz += dz / d * k; } }
      }
      // (si sacas, la carrera hasta el 4 la haces solo: el joystick no cuenta hasta que golpeas)
      { const k = trasGolpe(you); vx *= k; vz *= k; }
      if (!((this.phase === 'serveWait' || this.phase === 'servePrep') && this.serverP() === id)) arranca(you, vx, vz, 16, dt);
      // el momento justo: cuándo pasará la pelota más cerca de ti. Se mira mientras viene y se guarda (al pasar ya no cambia)
      if (this.phase === 'rally' && this.rally.turn === id && this.hittable(id)) { you.manoAt = this.clock; const P = you.manoP ||= {}; P.x = this.ball.p.x; P.y = this.ball.p.y; P.z = this.ball.p.z; }   // (la gracia del toque tardío: GRACIA)
      const ti = this.idealIn(id); you.idealAt ||= {};
      if (ti?.b != null && ti.b > SWEET) you.idealAt.b = this.clock + ti.b;
      if (ti?.v != null && ti.v > SWEET) you.idealAt.v = this.clock + ti.v;
      // el golpe lo das tú: sale al soltar el botón y la mano llega un instante después. Si la pelota está a tu alcance en
      // ese momento (o llega mientras dura el gesto), la tocas; si no, al aire
      // (el saque, con la fuerza y la puntería que elegiste al salir: al bajar la pelota tras el bote, como el rival)
      // (el rescate: con el botón mantenido, la pelota que tienes a mano y se te va —BOTON_WIN, arriba—; sin la cámara, que lleva lo suyo)
      if (!camY && !botonViejo() && inp.aiming && inp.cargaPow != null && this.phase === 'rally' && this.rally.turn === id && you.cool <= 0 && !(you.swing > 0) && this.hittable(id) && this.escapa(id, dt)) {
        const ia = you.idealAt || {}, ref = this.volley() ? ia.v : ia.b ?? ia.v, timing = ref != null && Math.abs(this.clock - ref) < 0.8 ? this.clock - ref : null, aim = { x: inp.aimX || 0, y: inp.aimY || 0 };
        const req = inp.cargaKind === 'drop' ? 'dejada' : inp.cargaKind === 'cut' ? 'cortada' : false;
        this.strike(id, this.quality(id, timing), aim, req, inp.cargaPow, false, null, { timing, volea: this.volley(), gancho: this.esGancho(aim, null, !this.autoplay) && !req, rescate: true });
      } else
      if (this.phase === 'servePrep' && this.saque && this.serverP() === id) {
        if (this.hittable(id) && saqueBaja(this.ball, this.saqueY())) { this.saqueAlInstante(dt); const S = this.saque; this.saque = null; this.strike(id, this.quality(id, 0), S.aim, S.req || false, S.pow, false, null, { timing: 0 }); }
      } else if ((inp.hit || inp.drop || inp.cut) && you.cool <= 0) {
        if (this.phase === 'servePrep' || this.phase === 'rally') { const cola = camY && this.phase === 'rally'; you.cola = cola; you.swing = cola ? CAM_COLA : camY ? CAM_WIN : botonViejo() ? SWING_WIN : BOTON_WIN + (mandoY ? MANDO.win : 0); you.swingT = 0; you.tocaQ = null; you.dropReq = inp.drop ? 'dejada' : inp.cut ? 'cortada' : false; you.ganchoReq = camY && !!inp.gancho; you.pow = inp.power ?? 0.5; you.aim = { x: inp.aimX || 0, y: inp.aimY || 0 }; if (!cola) { you.act = 'swing'; you.actT = 0; } you.cool = 0.36;
          // (con la cámara, el golpe se lee entero: espera un poco a saber hacia dónde va el brazo, camPend, sin dejar
          // escapar la pelota; y el momento es el de cuando empezaste el gesto)
          you.camPend = camY && !!inp.camPend; you.swingAt = this.clock;
          // (EL GOLPE, AL MOMENTO: si la pelota no está a punto de llegarte —no es tu turno, o aún le falta—, el pelotari golpea ya, al aire, y
          // no al acabarse la espera. El autor, 16 dic 2026: «cada vez que pulsemos el botón el personaje golpee… independientemente de si
          // viene la pelota o no». Antes el gesto esperaba la pelota y, si no llegaba, salía 0,34 s tarde. Con la pelota encima, como siempre:
          // el golpe sale cuando la toca. El saque propio no: lo da al bajar la pelota)
          // (21 dic 2026, noche: ni si te llega una pizca tarde —gracia—. Se daba al aire antes de mirarlo, y ese margen no servía de nada: con las
          // pelotas rápidas —cortadas, ganchos—, a mano una décima, se escapaban tocando dos centésimas tarde)
          if (!cola && !camY && !(this.phase === 'servePrep' && this.serverP() === id) && !this.hittable(id) && !this.gracia(id)) {
            const ti = this.idealIn(id), W = (botonViejo() ? SWING_WIN : BOTON_WIN + (mandoY ? MANDO.win : 0)) + 0.06, pronto = ti && ((ti.b != null && ti.b < W) || (ti.v != null && ti.v < W));
            if (!pronto) { you.swing = 0; you.act = 'swing'; you.actT = 0; (id === 'you' && this.stats.alAire++); this.emit({ type: 'whiff', who: id, early: !!ti }); }
          } }
        // (esperando el saque del otro, también: el gesto, sin pelota)
        else if (this.phase === 'serveWait' && this.serverP() !== id) { you.act = 'swing'; you.actT = 0; you.cool = 0.36; this.emit({ type: 'whiff', who: id, early: true, libre: true }); }
      }
      if (you.swing > 0) {
        you.swingT += dt; you.swing -= dt;
        const espera = camY && you.camPend && you.swingT < CAM_HOLD && !this.seVa(id, dt);
        // (en la cola: pega al tenerla a mano en el momento justo —tras el bote si va a botar a tu alcance; si no, de volea—
        // o antes, si se le va; y sin mirar cuándo hiciste el gesto. La pelota que ya no es tuya deja la cola sin más)
        const cola = you.cola && this.phase === 'rally', refC = cola ? (this.rally.bounces < 1 && you.idealAt?.b != null && you.idealAt.b > this.clock - 0.3 ? you.idealAt.b : you.idealAt?.v ?? you.idealAt?.b) : null;
        const aMano = this.hittable(id) || (!cola && !camY && this.gracia(id)), toca = cola ? aMano && (!espera || this.seVa(id, dt)) && (refC == null || this.clock >= refC - 0.04 || this.seVa(id, dt)) : (you.swingT >= SWEET * 0.6 || !this.hittable(id)) && aMano && !espera;   // (la que se te acaba de ir, ya)
        if (cola && this.rally.turn !== id) { you.swing = 0; you.cola = false; }
        else if (toca && this.aunLlega(id, dt, cola)) you.tocaQ ||= { timing: this.timingTu(cola), q: this.quality(id, this.timingTu(cola)) };
        else if (toca) {
          const tc = camY ? you.swingAt ?? this.clock : this.clock;
          const ref = this.volley() ? you.idealAt?.v : you.idealAt?.b ?? you.idealAt?.v; let timing = cola ? 0 : ref != null && Math.abs(tc - ref) < 0.8 ? tc - ref - (camY ? CAM_LAT : mandoY || 0) : null;
          you.cola = false;
          // (la que se te acaba de ir de las manos —gracia—, desde donde la tenías: sale de la mano y no de un metro por detrás)
          if (this.phase === 'rally' && !this.hittable(id) && you.manoP) { const P = you.manoP, b = this.ball.p; b.x = P.x; b.y = P.y; b.z = P.z; }
          if (you.tocaQ && ref != null) this.alInstante(this.clock - ref, dt);
          const TQ = you.tocaQ, q = TQ ? TQ.q : this.quality(id, timing); you.tocaQ = null; if (TQ) timing = TQ.timing;
          this.strike(id, q, you.aim || { x: inp.aimX || 0, y: inp.aimY || 0 }, you.dropReq, you.pow ?? 0.5, false, null, { timing, volea: this.volley(), gancho: (this.esGancho(you.aim, null, !this.autoplay) || (camY && you.ganchoReq)) && !you.dropReq });   // (con la cámara, el gancho lo pides con el barrido de la izquierda hacia la derecha)
        } else if (you.swing <= 0) { if (you.cola) you.cola = false; else (id === 'you' && this.stats.alAire++), this.emit({ type: 'whiff', who: id, early: you.idealAt?.b != null && this.clock < you.idealAt.b }); }
      }
  }
  movePlayers(dt, inp) {
    const you = this.players.you; this.mando = !this.autoplay && !this.camara ? inp.mando || 0 : 0; this.mando2 = this.dos ? this.inp2?.mando || 0 : 0;
    // jugador humano (o piloto automático)
    // (con el piloto automático, el que saca lo lleva el saque, como al rival: si no, la cabeza le decía que se quedara
    // quieto y corría a medio gas)
    if (this.autoplay) { you.esprint = 0; if (!(this.phase === 'serveWait' && this.serverP() === 'you')) this.driveAI('you', dt); }   // (el piloto, sin esprint a mano)
    else this.humano('you', inp, dt);
    // los demás (el rival y, por parejas, los compañeros), con la cabeza; el que saca espera quieto a botar la pelota
    for (const id of this.ids) if (id !== 'you') { if (this.hum(id)) this.humano(id, this.inp2 || {}, dt); else if (!(this.phase === 'serveWait' && this.serverP() === id)) this.driveAI(id, dt); }
    if (this.phase === 'serveWait' || this.phase === 'servePrep') {
      const s = this.players[this.serverP()];
      // (y en el último metro y medio antes de botarla, frenando hasta ir al paso, como Rekalde, que bota la pelota andando: antes
      // llegaba a tope y frenaba en seco al botar. El autor, 7 dic 2026, noche: «El saque no está bien»; «La carrerilla del saque»)
      if (this.phase === 'serveWait' && this.runUp) this.moveTo(s, SERVE_X, SERVE_Z, Math.min(RUN_V, RUN_V0 + RUN_A * (this.runT || 0), SERVE_FRENA0 + SERVE_FRENA * Math.max(0, s.z - SERVE_Z - 0.3)), dt);
      else if (this.phase === 'servePrep') {
        // (sigue a la pelota que ha botado, a su paso: la pelota a su derecha y un poco por delante, al alcance de la mano,
        // para golpearla en su sitio. Antes frenaba al botarla, la pelota se le iba un metro y golpeaba al aire detrás de ella)
        // (con ladoSaque, la pelota se va hacia su mano: de lado no la sigue. Y se queda detrás de ella lo que dice SAQUE_DELANTE, no 26 cm: su
        // brazo largo, con la cadera abriendo antes, llega a la pelota por delante del cuerpo; medido en el partido, 6 dic 2026)
        const b = this.ball, tope = RUN_V * 1.25, lado = this.ladoSaque?.[this.serverP()] || 0, bx = lado && this.bolaX0 != null ? this.bolaX0 : b.p.x,
          vx = clamp((lado ? 0 : b.v.x * this.tempo) + (bx - 0.28 - s.x) * 7, -tope, tope), vz = clamp(b.v.z * this.tempo + (b.p.z + (lado ? saqueDelante() : 0.26) - s.z) * 7, -tope, tope), a = 1 - Math.exp(-SERVE_SIGUE * dt);
        const P = this.planSaque;
        if (P && lado) { P.t += dt; const vp = P.vH + (P.v0 - P.vH) * Math.exp(-P.t / P.tau), vz2 = -vp + clamp((b.p.z + saqueDelante() - s.z) * 1.5, -0.5, 0.5), a2 = 1 - Math.exp(-10 * dt);
          s.vx += (vx - s.vx) * a; s.vz += (vz2 - s.vz) * a2; }
        else { s.vx += (vx - s.vx) * a; s.vz += (vz - s.vz) * a; }
      }
      else { s.vx = s.vz = 0; }
    }
    // (la carrera que sigue después de sacar —SAQUE_INERCIA—; si mueves tú a tu pelotari, manda tu mando)
    for (const id of this.ids) { const p = this.players[id], S = p.inercia; if (!S) continue;
      if (this.phase !== 'rally' || p.est || (S.t += dt) >= SAQUE_INERCIA_T || (this.hum(id) && Math.hypot(this.inpDe(id).mx || 0, this.inpDe(id).mz || 0) > 0.25)) { p.inercia = null; continue; }
      const u = S.t / SAQUE_INERCIA_T, ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
      // (el que pega en marcha —a más de 1,2 m/s— sigue con lo que lleva y se para poco a poco; el que pega casi parado, como estaba: arranca detrás de la pelota)
      const obj = (S.v0 || 0) > 1.2 ? S.v0 * (1 - ss((u - 0.1) / 0.9)) : Math.max(S.v * ss(u / 0.28) * (1 - ss((u - 0.3) / 0.7)), (S.v0 || 0) * (1 - ss(u / 0.25)));
      p.vx *= Math.exp(-6 * dt); p.vz = -obj; }
    if (this.phase === 'point') this.vuelveAlSitio(dt, inp);
    this.giveWay(dt, inp);
    const all = this.ids.map(id => this.players[id]);
    for (const p of all) { p._ox = p.x; p._oz = p.z; }   // (dónde estaban antes de moverse: abajo, no se atraviesan)
    for (const p of all) {
      // (tirándose: donde le lleva la estirada, hacia donde se lanzó; en el suelo, quieto, hasta que se levanta)
      if (p.est) { const e = p.est, sl = estAv((e.t += dt)) * e.k, l0 = 0.65 * (e.D ?? Infinity), l1 = (e.D ?? Infinity) - l0, sd = sl > l0 ? l0 + l1 * (1 - Math.exp(-(sl - l0) / l1)) : sl, h = Math.max(dt, 1e-3);
        // (y se lanza desde la carrera que traía: lo que le falta o le sobra de velocidad se va en lo que dura el vuelo, y llega al mismo sitio. Antes, de correr a volar en una imagen; 22 dic 2026)
        const T = EST.golpe, q = e.t < T ? e.t * (1 - e.t / T) ** 2 : 0, s0 = EST_AV[1] * 10 * e.k, dvx = (e.v0x || 0) - e.ux * s0, dvz = (e.v0z || 0) - e.uz * s0;
        const nx = clamp(e.x0 + e.ux * sd + dvx * q, ...ESTX()), nz = clamp(e.z0 + e.uz * sd + dvz * q, 2, COURT.REBOTE);
        p.vx = (nx - p.x) / h; p.vz = (nz - p.z) / h; p.x = nx; p.z = nz; p.speed = Math.hypot(p.vx, p.vz); p.face = Math.atan2(e.ux, e.uz);
        if (e.t >= EST.libre) { p.est = null; p.vx = p.vz = 0; p.speed = 0; }
        continue; }
      p.x = clamp(p.x + p.vx * dt, -COURT.W / 2 + 0.45, COURT.W / 2 + (FEEL.tipo === 'trinquete' ? -0.45 : 2.5));   // (en el trinquete, la pared derecha)
      p.z = clamp(p.z + p.vz * dt, 2, COURT.REBOTE);
      const sp = Math.hypot(p.vx, p.vz); p.speed = sp;
      if (sp > 0.3) p.face = Math.atan2(p.vx, p.vz);
    }
    // no se atraviesan
    // (Y SE APARTAN POCO A POCO —23 dic 2026—. Al quedar a menos de 90 cm se separaban en el acto lo que faltara: corriendo a 5 m/s hacia el otro, el
    // cuerpo se paraba en seco, 485 m/s² de una imagen a otra. Ahora, cuanto más cerca, más despacio pueden acercarse: lo que les queda hasta los 90 cm se
    // reduce como mucho a la mitad cada 7 centésimas —ROCE—, a cualquier ritmo de imagen; y si ya estaban más cerca, se separan a ese mismo ritmo.
    // SIN=__roceViejo, como antes)
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], c = all[j], dx = a.x - c.x, dz = a.z - c.z, d = Math.hypot(dx, dz);
      const min = globalThis.__roceViejo ? 0.9 : 0.9 + (Math.hypot(a._ox - c._ox, a._oz - c._oz) - 0.9) * Math.exp(-ROCE * dt);
      if (d < min && d > 1e-4) { const k = (min - d) / 2; a.x += dx / d * k; a.z += dz / d * k; c.x -= dx / d * k; c.z -= dz / d * k; }
    }
  }

  // Nadie estorba al que va a golpear: los demás se apartan de su carrera hacia la pelota y, sobre todo, del sitio donde
  // la golpeará (el que acaba de golpear se retira, como en los partidos de verdad). A ti no: solo te mueves tú. (El que va a por ella, además, rodea a quien tenga delante: en driveAI)
  giveWay(dt, inp = {}) {
    if (this.phase !== 'rally') return;
    const tk = this.pairs ? this.takerOf(this.rally.turn) : this.rally.turn; if (!tk) return;
    const T = this.players[tk], c = this.interceptFor(tk, 6, 0.1); if (!c) return; this._sitio = { x: c.x, z: c.z, h: this.rally.hits || 0 };   // (dónde la va a pegar: driveAI)
    const ax = T.x, az = T.z, dx = c.x - ax, dz = c.z - az, l2 = dx * dx + dz * dz, k = Math.min(1, dt * 10);
    for (const id of this.ids) {
      if (id === tk) continue;
      const q = this.players[id], human = this.hum(id);
      if (human) continue;   // (a ti no se te mueve nunca: solo te mueves tú, con el joystick)
      const u = l2 > 1e-4 ? clamp(((q.x - ax) * dx + (q.z - az) * dz) / l2, 0, 1) : 1, px = ax + dx * u, pz = az + dz * u;
      let nx = q.x - px, nz = q.z - pz; const d = Math.hypot(nx, nz), R = u > 0.9 ? 2.3 : 1.6;
      if (d >= R) continue;
      if (d < 0.05) { nx = -dz; nz = dx; } const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      // (hacia dentro de la cancha si la pared izquierda no deja: no se aparta contra la pared)
      if (q.x < -COURT.W / 2 + 1.2 && nx < 0) { nx = 0.6; nz = Math.sign(nz || 1) * 0.8; }
      const want = (R - d) / R * (human ? 2.5 : 5.5), vn = q.vx * nx + q.vz * nz;
      if (vn < want) { q.vx += (want - vn) * nx * k; q.vz += (want - vn) * nz * k; }
    }
  }
  // el que va a por la pelota no atraviesa a nadie: si alguien está en su carrera, apunta a un lado de él
  detour(pl, tx, tz) {
    const dx = tx - pl.x, dz = tz - pl.z, l2 = dx * dx + dz * dz; if (l2 < 0.5) return { x: tx, z: tz };
    for (const id of this.ids) {
      const q = this.players[id]; if (q === pl) continue;
      const u = ((q.x - pl.x) * dx + (q.z - pl.z) * dz) / l2; if (u < 0.05 || u > 0.92) continue;
      const px = pl.x + dx * u, pz = pl.z + dz * u, d = Math.hypot(q.x - px, q.z - pz); if (d > 1.1) continue;
      const L = Math.sqrt(l2); let sx = -dz / L, sz = dx / L; if ((q.x - px) * sx + (q.z - pz) * sz > 0) { sx = -sx; sz = -sz; }
      return { x: q.x + sx * 1.4, z: q.z + sz * 1.4 };
    }
    return { x: tx, z: tz };
  }
  // ayudas para la vista: dónde botará y dónde conviene ponerse
  hints() {
    if (this.phase !== 'rally') return null;
    const R = this.rally, pr = this.prediction();
    let land = null;
    for (const e of pr.events) if (e.type === 'floor' && e.n === 1) { land = e; break; }
    // (por parejas, «te toca» solo si la pelota es tuya; si es de tu compañero, él va a por ella)
    const mine = R.turn === 'you' && this.takerOf('you') === 'you';
    const spot = mine ? this.interceptFor('you', YOU_RUN, 0.1) : null;
    // (y para el botón de golpe: cuánto falta para el momento justo, y si saldrá de volea o de gancho)
    const you = this.players.you, toIdeal = mine && you.idealAt?.b != null ? you.idealAt.b - this.clock : null, toVolley = mine && you.idealAt?.v != null ? you.idealAt.v - this.clock : null;
    return { land, spot, yourTurn: mine, mate: R.turn === 'you' && !mine, hittable: this.hittable('you'), tired: this.tired('you'), mateTired: this.pairs ? this.tired('youMate') : 0,
      toIdeal, toVolley, volea: mine && this.deVolea() && this.hittable('you'), gancho: mine && this.overhead() && this.deVolea() && this.hittable('you') };
  }
}
