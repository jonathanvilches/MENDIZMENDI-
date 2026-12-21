// Pelota a mano · medidas del frontón, reglas y textos (castellano y euskera).
// Coordenadas del frontón: el frontis está en z = 0 y la cancha crece hacia +z; la pared izquierda
// está en x = −W/2 (a la izquierda de quien mira al frontis) y la derecha queda abierta (contracancha).
import { esc } from '../util/html.js';
import { fichaDe } from '../data/pelotaris.js';

// (Herri Pilota, el juego de pelota aparte, se juega con los pelotaris nuevos, a escala real —1,80 m—; Herriz Herri, con los
// de la familia del explorador: pelota/estiloPelotari.js. Lo mismo que PILOTA en web/pilota.js, sin cargarla: estas reglas
// también las usan las pruebas, fuera del navegador)
const PILOTA_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || /[?&]app=pilota\b/.test(window.location?.search || ''));

export const COURT = {
  W: 10,            // ancho de la cancha (m)
  // (LAS MEDIDAS DEL FRONTÓN CORTO DE 36 M —17 dic 2026; el autor: «ajusta y mejora las infraestructuras de todos los frontones y que se
  // parezcan lo máximo a los reales»; reglamento de juego de la Federación Navarra, apartado 4—: 36 m del frontis al rebote, con los diez
  // cuadros de 3,5 m; el frontis, de 10 m de alto con la chapa de abajo a 1 m y 11 m de ancho desde la pared izquierda; la pared izquierda
  // y el rebote, con su chapa de arriba a 10 m. Antes, 34,5 m, nueve cuadros, el frontis de 10 de ancho y la pared con su raya a 8 m)
  L: 35,            // largo jugable: 10 cuadros de 3,5 m
  CUADRO: 3.5,
  FRONT_H: 10.2,    // altura del frontis, con la chapa de arriba (de 10 a 10,2 m)
  FRONT_TOP: 10,    // raya superior del frontis: por encima es fuera (la chapa de arriba, a 10 m del suelo: reglamento FNPV, apartado 4)
  FRONT_W: 11,      // ancho del frontis desde la pared izquierda: llega 1 m por encima de la contracancha (su chapa vertical, a 11 m)
  CHAPA: 1,         // la chapa: la pelota tiene que dar por encima (su borde de arriba, a 1 m del suelo: reglamento FNPV, apartado 4)
  LEFT_H: 10.2,     // altura de la pared izquierda, con su chapa de arriba
  LEFT_LINE: 10,    // su chapa de arriba, a 10 m: por encima es mala
  FALTA: 14,        // cuadro 4: el saque tiene que botar más allá…
  PASA: 24.5,       // …y antes del cuadro 7
  // radio visible de la pelota, algo mayor que la real para verla bien. En Herri Pilota, junto a pelotaris de 1,80 m, 6 cm
  // (12 de lado a lado, algo más que la de verdad, que en la mano mide 9): con 10 parecía un balón (el autor, 2 dic 2026:
  // «En HERRI pilota adapta el frontón y las pelotas a los nuevos jugadores»). La física bota y rebota con este mismo radio
  BALL_R: PILOTA_APP ? 0.06 : 0.1,
  REBOTE: 36,       // el rebote: la pared de atrás, a 36 m del frontis (1 m después de la raya del cuadro 10)
  REBOTE_H: 10.2,   // tan alto como la pared izquierda, con su chapa a 10 m
};

// Física (en «tiempo de juego»: según el nivel, la pelota va algo más despacio que la de verdad o a su velocidad, tempo)
export const PHYS = {
  G: 9.8,
  FLOOR_E: 0.25,     // rebote vertical en el suelo (la pelota de cuero bota poco: medio metro tras un golpe normal)
  FLOOR_SOFT: 0.17,  // cuanto más despacio llega al suelo (dejada, segundo bote), más rebota en proporción: se ve botar
  FLOOR_F: 0.66,      // lo que conserva en horizontal al botar (se frena: el segundo bote cae dentro)
  FRONT_E: 0.47,     // rebote en el frontis (sale con bastante menos fuerza de la que llega: da tiempo a colocarse)
  FRONT_F: 0.9,
  FRONT_FX: 0.62,    // lo que conserva de lado al dar en el frontis (rozamiento: la pelota no sale cruzada)
  WALL_E: 0.74,      // rebote en la pared izquierda
  BACK_E: 0.55,      // y en el rebote (la pared de atrás)
  BACK_UP: 3.6, BACK_UP_H: 1.8,   // lo que sube al salir del rebote la pelota que llega baja (por debajo de BACK_UP_H m): physics.js
  CUT_E: 0.62,       // cortada: sale del frontis con más fuerza que un golpe normal…
  CUT_FLOOR_E: 0.36, // …bota algo más bajo que un golpe, pero se ve botar (con 0,18 apenas se despegaba del suelo)…
  CUT_FLOOR_F: 0.8,  // …y corre más al botar
  DRAG: 0.065,
};

// Niveles: ritmo de la pelota, ayuda al jugador y fuerza del rival
// tempo: lo deprisa que va la pelota (1, a su velocidad de verdad). Antes iba a poco más de la mitad y sobraba tiempo
// para colocarse y golpear; ahora, más viva: en el experto, la de verdad. dash: la arrancada del rival a una pelota corta
// (con la pelota más rápida, sin ella no llegaba casi nunca a una dejada)
// (17 de noviembre de 2026: un 10-15 % más rápida en todos los niveles, por el vídeo de un entrenamiento que pasó el
// autor. Allí la pelota tarda 0,3 s del golpe al frontis desde 7 u 8 m, unos 27 m/s; en el juego tardaba 0,7 s desde
// 10-16 m en el nivel normal y 0,6 en el experto, cuando un profesional tarda alrededor de medio segundo)
// (18 de noviembre de 2026: con ese 15 % de golpe, el autor: «es muy difícil jugar, hacen tanto enseguida». Se queda
// en la mitad, un 7 % más rápida que al principio, y el jugador recibe algo más de alcance y de ayuda; el experto no se toca)
export const LEVELS = {
  facil: { tempo: 0.74, reach: 1.95, assist: 1.9, rival: { speed: 4.8, react: 0.36, error: 0.12, smart: 0.35, dash: 1.3 } },
  normal: { tempo: 0.86, reach: 1.75, assist: 1.2, rival: { speed: 5.5, react: 0.25, error: 0.065, smart: 0.6, dash: 1.38 } },
  dificil: { tempo: 0.98, reach: 1.45, assist: 0.45, rival: { speed: 6.2, react: 0.17, error: 0.03, smart: 0.85, dash: 1.45 } },
  // (los dos de los extremos: para empezar, más lento y con más ayuda que el fácil; para los que ya lo dominan, el rival
  // casi no falla y apenas hay ayuda)
  iniciacion: { tempo: 0.63, reach: 2.1, assist: 2.4, rival: { speed: 4.3, react: 0.44, error: 0.17, smart: 0.22, dash: 1.25 } },
  experto: { tempo: 1.1, reach: 1.3, assist: 0.15, rival: { speed: 6.6, react: 0.13, error: 0.02, smart: 0.95, dash: 1.5 } },
};
// los cinco niveles, de menos a más, y lo fuerte que es el rival en cada uno (de 1 a 4, para sus cualidades)
export const LEVEL_ORDER = ['iniciacion', 'facil', 'normal', 'dificil', 'experto'];
export const levelTier = (lv) => ({ iniciacion: 1, facil: 1, normal: 2, dificil: 3, experto: 4 })[lv] || 2;
/** Las temporadas como profesional de un pelotari del juego (de su nombre y su nivel, siempre las mismas): las promesas,
 *  de 0 a 2; los del medio, de 2 a 6; los fuertes, de 6 a 13. En los partidos viste de colorado quien debutó antes y el
 *  otro, de azul (como en los frontones de verdad) */
export function temporadas(name, lv = 2) {
  let h = 7; for (const c of String(name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const L = Math.max(1, Math.min(4, Math.round(lv) || 2)), base = [0, 0, 2, 6, 9][L], span = [3, 3, 5, 8, 8][L];
  return base + (h % span);
}
/** El Cuatro y Medio: el saque bota entre la raya del 3 (falta) y la del 5 (pasa) y, en el tanto, nunca más allá de la
 *  raya del 4 y medio, pintada en el suelo entre el 4 y el 5 (Federación Española de Pelota, mano individual cuatro y
 *  medio) */
export const CUATRO = { FALTA: 10.5, PASA: 17.5, LIMITE: 15.75, AYUDA: { speed: 0.86, react: 0.1, error: 0.08, smart: 0.65, dash: 0.7, reach: 0.15 } };
// Los retos del frontón, como los de habilidad de los juegos de fútbol: el rival te pasa pelotas y tú cumples el reto.
// Peloteo: devolver seguidas todas las que puedas, con 3 vidas (cada fallo corta la racha y quita una). Diana: dar en el
// aro del frontis, 10 pelotas. Dejadas: que bote antes de la raya del 2, 10 pelotas. Las tres estrellas, con lo de estrellas
export const RETOS = {
  peloteo: { max: 15, estrellas: [5, 10, 15], vidas: 3 },
  diana: { max: 10, estrellas: [3, 5, 7], r: 1.3 },
  dejada: { max: 10, estrellas: [3, 5, 7], z: 3.5 * 2 },
};
/** Estrellas (de 0 a 3) de un reto con n aciertos (en el peloteo, la mejor racha) */
export const estrellasReto = (k, n) => (RETOS[k]?.estrellas || []).filter(x => n >= x).length;

// El frontón también juega: cómo es (a cubierto o al aire libre, con el frontis de piedra, con el suelo mojado por la
// lluvia, o el Labrit de las finales) cambia un poco la pelota. Devuelve lo que se nota en la física (front, floor, run:
// para setFeel de physics.js) y sus rasgos, cada uno con su nombre y lo que pasa, para contarlo antes del partido
const FEEL_TXT = {
  es: { hall: ['Frontón cubierto', 'Cerrado y con el rebote hasta el techo: la pelota no se sale. Luz de pabellón.'], covered: ['A cubierto', 'Sin viento ni lluvia: la pelota bota igual todo el partido.'], open: ['Al aire libre', 'Suelo seco: bote de siempre.'],
    stone: ['Frontis de piedra', 'La pelota sale más lenta del frontis: da más tiempo, pero para llegar atrás hay que pegar fuerte.'],
    wet: ['Suelo mojado', 'Llueve: la pelota bota menos y llega baja. Hay que agacharse antes.'],
    snow: ['Suelo con nieve', 'Nieva: la pelota bota menos y llega baja. Hay que agacharse antes.'],
    labrit: ['Labrit', 'El frontón de las finales: pelota viva, sale rápida del frontis y bota alegre.'],
    plaza: ['Plaza libre', 'Solo el frontis: no hay pared izquierda. Lo que bota fuera de las rayas de los lados es falta y no se juega a dos paredes.'],
    trinquete: ['Trinquete', 'Cuatro paredes: la de la derecha también vale. A la izquierda, la red y el tejadillo: a la red es falta, salvo si ya ha botado, que es tanto, y la del tejadillo rueda y sigue viva. Saque libre, a pasar los 17,5 m.'] },
  eu: { hall: ['Frontoi estalia', 'Itxia eta errebotea sabairaino: pilota ez da ateratzen. Pabiloiko argia.'], covered: ['Estalita', 'Haizerik eta euririk gabe: pilotak berdin botatzen du partida osoan.'], open: ['Aire zabalean', 'Lur lehorra: betiko botea.'],
    stone: ['Harrizko frontisa', 'Pilota motelago ateratzen da frontisetik: denbora gehiago dago, baina atzera iristeko gogor jo behar da.'],
    wet: ['Lur bustia', 'Euria ari du: pilotak gutxiago botatzen du eta baxu iristen da. Lehenago makurtu behar da.'],
    snow: ['Lurra elurtuta', 'Elurra ari du: pilotak gutxiago botatzen du eta baxu iristen da. Lehenago makurtu behar da.'],
    labrit: ['Labrit', 'Finaletako frontoia: pilota bizia, frontisetik azkar ateratzen da eta alai botatzen du.'],
    plaza: ['Plaza librea', 'Frontisa bakarrik: ez dago ezker paretarik. Alboetako marretatik kanpo botatzen duena falta da, eta ez da bi paretara jokatzen.'],
    trinquete: ['Trinketea', 'Lau pareta: eskuinekoak ere balio du. Ezkerrean, sarea eta teilatua: sarera falta da, bote egin badu izan ezik, orduan tantoa da, eta teilatukoa jiraka doa eta bizirik jarraitzen du. Sake librea, 17,5 m-tik haratago.'] },
};
// tipo: cómo es la cancha (los «Frontones» de pelota a mano, game/frontonesJuego.js): 'izquierda', el de siempre, con
// frontis y pared izquierda; 'plaza', la plaza libre, solo con el frontis; 'trinquete', cerrado por las cuatro paredes,
// con la red y el tejadillo a la izquierda (physics.js)
export function courtFeel({ covered = false, stone = false, wet = false, snow = false, labrit = false, hall = false, tipo = 'izquierda' } = {}, lang = 'es') {
  const T = FEEL_TXT[lang] || FEEL_TXT.es, f = { front: 1, floor: 1, run: 1, tipo }, tags = [];
  // (cerrado por todas partes: el rebote llega al techo y la pelota no se sale por detrás)
  if (hall || tipo === 'trinquete') { f.backH = 30; f.leftH = 30; }
  const tag = (k) => tags.push({ k, name: T[k][0], what: T[k][1] });
  if (tipo === 'plaza' || tipo === 'trinquete') tag(tipo);
  if (tipo === 'trinquete') { f.front *= 0.97; f.floor *= 0.96; }   // (sala pequeña y suelo de baldosa: algo menos viva)
  else if (labrit) { f.front *= 1.05; f.floor *= 1.05; tag('labrit'); }
  else if (hall) tag('hall');
  else if (covered) tag('covered');
  else if (wet) { f.floor *= 0.86; f.run *= 1.06; tag(snow ? 'snow' : 'wet'); }   // (al aire libre y lloviendo o nevando: el suelo, mojado)
  else tag('open');
  if (stone && !labrit) { f.front *= 0.95; tag('stone'); }
  return { ...f, tags };
}

// Cualidades de cada pelotari (de 1 a 5): fuerza (lo largo y rápido que pega: los fuertes llegan al rebote), agilidad
// (reflejos y manos: lo pegado a la pared izquierda o lo muy bajo les cuesta menos) y velocidad (lo que corren: a uno lento
// le pillan las dejadas). Salen del nombre y del nivel (1 a 3): siempre las mismas para el mismo pelotari
// la carta de un pelotari, como en los juegos de fútbol: cada cualidad (de 1 a 5) en la escala de 0 a 99, con un pequeño
// ajuste que sale del nombre (siempre el mismo para el mismo pelotari) para que no salgan todas iguales, y la media
const fnv = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Una cualidad de 1 a 5 en la escala de 0 a 99 (k distingue cada cualidad del mismo jugador). */
export const rate99 = (v, seed = '', k = 0) => Math.max(40, Math.min(99, Math.round(38 + (v || 3) * 11 + ((fnv(seed + k) % 7) - 3))));
/** { vel, pot, man, ovr } de un pelotari; bonus: lo que sube la media (la tuya, con cada txapela; la del rival, con su nivel). */
/** La categoría de la carta por su media, como en los juegos de fútbol pero en morados: 'bronce', 'plata', 'oro' o 'especial' */
export const cartaTier = (ovr) => ovr >= 85 ? 'especial' : ovr >= 75 ? 'oro' : ovr >= 65 ? 'plata' : 'bronce';
export function pelotariRating(st = {}, seed = '', bonus = 0) {
  const vel = rate99(st.velocidad, seed, 1), pot = rate99(st.fuerza, seed, 2), man = rate99(st.agilidad, seed, 3);
  // (la tuya lleva también la precisión, que vas ganando partido a partido)
  const pre = st.precision != null ? rate99(st.precision, seed, 4) : null, media = pre == null ? (vel + pot + man) / 3 : (vel + pot + man + pre) / 4;
  // (y tres más para la carta grande, como las seis de los juegos de fútbol, que salen de las suyas: el remate, de la
  // fuerza y la precisión; la defensa, de las piernas y los reflejos; el fondo, de las piernas y de su nombre)
  const j = (k) => (fnv(seed + k) % 7) - 3, c99 = (v) => Math.max(40, Math.min(99, Math.round(v)));
  const rem = c99(pot * 0.62 + (pre ?? man) * 0.38 + j(5)), def = c99(vel * 0.55 + man * 0.45 + j(6)), fon = c99((vel + man) / 2 * 0.7 + 22 + j(7) * 2);
  return { vel, pot, man, pre, rem, def, fon, ovr: Math.max(45, Math.min(99, Math.round(media + bonus))) };
}
export function pelotariStats(seed = '', lv = 2) {
  let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const total = Math.max(5, Math.min(13, 5 + lv * 2 + Math.floor(r() * 2))), st = { fuerza: 1, agilidad: 1, velocidad: 1 }, k = Object.keys(st);
  // un punto fuerte y uno flojo bien marcados (así se nota con quién juegas)
  const si = Math.floor(r() * 3), strong = k[si], weak = k[(si + 1 + Math.floor(r() * 2)) % 3];
  st[strong] = Math.min(5, 3 + Math.floor(r() * 2));
  let left = total - st.fuerza - st.agilidad - st.velocidad;
  for (let n = 0; left > 0 && n < 200; n++) { const c = k[Math.floor(r() * 3)]; if (st[c] < (c === weak && lv < 3 ? 2 : 5)) { st[c]++; left--; } }
  st.style = pelotariStyle(seed, st);
  return st;
}
// Golpes preferidos (de 0 a 3 estrellas): cortada, dos paredes, gancho (de volea y con la izquierda, a la contracancha), dejada y largo (al fondo,
// al rebote). Uno que le gusta mucho y otro bastante; van con sus cualidades: el fuerte suele ir a la cortada o al
// largo, el ágil a las dos paredes o al gancho y el rápido a la dejada. La IA los busca (juega como dice su ficha)
export const SHOTS = ['cortada', 'dosparedes', 'gancho', 'dejada', 'largo'];
export function pelotariStyle(seed = '', st = { fuerza: 3, agilidad: 3, velocidad: 3 }) {
  let h = 2166136261; for (const ch of 'golpes ' + String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const base = { cortada: st.fuerza, largo: st.fuerza, dosparedes: st.agilidad, gancho: st.agilidad, dejada: (st.velocidad + st.agilidad) / 2 };
  const pick = (skip) => { const ks = SHOTS.filter(k => !skip.includes(k)), w = ks.map(k => base[k] ** 2), t = w.reduce((a, b) => a + b, 0); let x = r() * t; for (let i = 0; i < ks.length; i++) { x -= w[i]; if (x <= 0) return ks[i]; } return ks[ks.length - 1]; };
  const fav = pick([]), sec = pick([fav]), sty = {};
  for (const k of SHOTS) sty[k] = k === fav ? 3 : k === sec ? 2 : r() < 0.3 ? 1 : 0;
  return sty;
}
// El arquetipo de cada pelotari, como en las cartas de los juegos de deportes: Rematador (pega y acaba los tantos),
// Defensor (llega a todas), Estratega (mueve al rival con dos paredes, ganchos y dejadas) o Zurdo (juega con la
// izquierda: más o menos uno de cada ocho, siempre el mismo para el mismo pelotari). Sale de sus cualidades y de sus
// golpes preferidos; el golpe estrella es el que más le gusta. La mano y el arquetipo de tu pelotari salen de tus
// cualidades (eres diestro: el juego no tiene todavía mano para elegir).
/** ¿Juega con la izquierda? (siempre lo mismo para el mismo nombre y pueblo) */
// La duración de los partidos, a elegir antes de jugar (herrizherri-pelota-duracion): rápido, normal (la de serie),
// largo o profesional, a 22 tantos como los partidos de verdad. Los torneos y el partido libre se escribieron a 5-9
// tantos (su «base»): tantosDe los alarga según la duración, sin pasar de 22. A 5 tantos se quedaban muy cortos
const KD = 'herrizherri-pelota-duracion';
export const DURACIONES = ['rapido', 'normal', 'largo', 'pro'];
export const duracionElegida = () => { try { const v = localStorage.getItem(KD); return DURACIONES.includes(v) ? v : 'normal'; } catch (e) { return 'normal'; } };
export const ponDuracion = (v) => { try { localStorage.setItem(KD, v); } catch (e) { /* sin almacenamiento */ } };
export const tantosDe = (b = 5, d = duracionElegida()) => d === 'pro' ? 22 : Math.min(22, Math.max(b, Math.round(b * ({ rapido: 1.4, normal: 2.4, largo: 3.4 }[d] || 2.4))));
export const esZurdo = (name = '', town = '') => fnv(`zurdo ${name} ${town}`) % 100 < 12;
const BASE_GOLPE = (st) => ({ cortada: st.fuerza, largo: st.fuerza, dosparedes: st.agilidad, gancho: st.agilidad, dejada: (st.velocidad + st.agilidad) / 2 });
/** { arq: 'rematador'|'defensor'|'estratega'|'zurdo', zurdo, estrella (un golpe de SHOTS) } de un pelotari. */
export function pelotariArq(st = {}, name = '', town = '', yo = false) {
  // (los de la plantilla, con su estilo y su golpe estrella fijos: data/pelotaris.js; lo que cuentan los comentaristas)
  const fi = !yo && fichaDe(name); if (fi) return { arq: fi.arq, zurdo: fi.arq === 'zurdo', estrella: fi.estrella };
  const q = { fuerza: st.fuerza || 3, agilidad: st.agilidad || 3, velocidad: st.velocidad || 3 }, sty = st.style || {}, s = (k) => sty[k] || 0;
  const pts = { rematador: q.fuerza * 2 + s('cortada') + s('largo'), defensor: q.velocidad * 2 + s('dejada') * 0.8, estratega: q.agilidad * 2 + s('dosparedes') + s('gancho') };
  const orden = ['rematador', 'estratega', 'defensor'], h = fnv(`arq ${name} ${town}`);
  const mejor = orden.map((k, i) => [k, pts[k] + ((h >> (i * 3)) % 7) * 0.01]).sort((a, b) => b[1] - a[1])[0][0];
  const zurdo = !yo && esZurdo(name, town);
  const b = BASE_GOLPE(q), estrella = SHOTS.find(k => s(k) === 3) || SHOTS.slice().sort((x, y) => (s(y) - s(x)) || (b[y] - b[x]))[0];
  return { arq: zurdo ? 'zurdo' : mejor, zurdo, estrella };
}
export const ARQ_TXT = {
  es: { rematador: 'Rematador', defensor: 'Defensor', zurdo: 'Zurdo', estratega: 'Estratega', diestro: 'Diestro', estrella: 'Golpe estrella', arquetipo: 'Arquetipo', mano: 'Mano hábil',
    golpe: { cortada: 'Cortada', dosparedes: 'Dos paredes', gancho: 'Gancho', dejada: 'Dejada', largo: 'Largo' },
    que: { rematador: 'Acaba los tantos de un golpe: busca la cortada y el pelotazo al fondo.', defensor: 'Llega a todas y devuelve lo que parece imposible: te gana por cansancio.',
      zurdo: 'Juega con la izquierda: sus pelotas salen cruzadas al revés de lo que esperas.', estratega: 'Te mueve de lado a lado con dos paredes, ganchos y dejadas.' } },
  eu: { rematador: 'Errematatzailea', defensor: 'Defendatzailea', zurdo: 'Ezkertia', estratega: 'Estratega', diestro: 'Eskuina', estrella: 'Kolpe izarra', arquetipo: 'Arketipoa', mano: 'Esku trebea',
    golpe: { cortada: 'Cortada', dosparedes: 'Bi pareta', gancho: 'Ganchoa', dejada: 'Utzia', largo: 'Luzea' },   // (la dejada, como la traduce el juego: data/eu.js)
    que: { rematador: 'Tantoak kolpe batez amaitzen ditu: cortada eta atzerako pilotakada bilatzen ditu.', defensor: 'Denetara iristen da eta ezinezkoa dirudiena itzultzen du: nekeak irabazten zaitu.',
      zurdo: 'Ezkerrarekin jokatzen du: bere pilotak espero duzunaren kontrara gurutzatuta ateratzen dira.', estratega: 'Alde batetik bestera mugitzen zaitu bi paretakoekin, ganchoekin eta dejadekin.' } },
};
// (el icono de cada arquetipo, de trazo, del color del texto: rayo, escudo, la mano izquierda y una diana)
export const ARQ_ICON = {
  rematador: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2z" fill="currentColor"/></svg>',
  defensor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4 5.5v6c0 4.8 3.3 8.6 8 10 4.7-1.4 8-5.2 8-10v-6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  zurdo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 21v-4.5c1.8-1.2 3-3.2 3-5.5V7.5a1.5 1.5 0 0 0-3 0V10m0-.5V5a1.5 1.5 0 0 0-3 0v4.5m0-.5V4a1.5 1.5 0 0 0-3 0v6m0 0V6.5a1.5 1.5 0 0 0-3 0v6.5c0 2 .6 3.5 2 4.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  estratega: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
};
/** Las etiquetas de la carta de un pelotari: [{ k: 'arq'|'mano'|'estrella', icon?, t (texto), what? }], en su idioma. */
export function arqChips(st, name, town, lang = 'es', yo = false) {
  const A = pelotariArq(st, name, town, yo), T = ARQ_TXT[lang] || ARQ_TXT.es, N = T.golpe;
  const out = [{ k: 'arq', id: A.arq, icon: ARQ_ICON[A.arq], t: T[A.arq], what: T.que[A.arq] }];
  if (!A.zurdo) out.push({ k: 'mano', t: T.diestro, what: T.mano });
  if (A.estrella) out.push({ k: 'estrella', t: `★ ${N[A.estrella]}`, what: T.estrella });
  return out;
}
// una frase del rival para la pantalla VS: lo que más se le nota (su golpe preferido o, si no tiene, su cualidad fuerte)
const QUOTES = {
  es: { cortada: 'Su cortada sale rasa, pegada a la chapa: no te deja respirar.', dosparedes: 'Busca la pared izquierda para cruzarte la pelota a dos paredes.',
    gancho: 'De volea y con la izquierda, te la manda a la contracancha.', dejada: 'Cuando menos lo esperas, te la deja muerta junto al frontis.',
    largo: 'Te manda al fondo, al rebote, hasta que te canses.', fuerza: 'Pega tan fuerte que la pelota llega al rebote.',
    agilidad: 'Saca pelotas imposibles con unas manos de seda.', velocidad: 'Llega a todas: no des ninguna por ganada.' },
  eu: { cortada: 'Bere kortada txaparen ondotik doa: ez dizu arnasarik hartzen uzten.', dosparedes: 'Ezkerreko horma bilatzen du pilota bi hormatara gurutzatzeko.',
    gancho: 'Boleaz eta ezkerrarekin, kontrakantxara bidaltzen dizu.', dejada: 'Gutxien uste duzunean, frontisaren ondoan hilda uzten dizu.',
    largo: 'Atzera bidaltzen zaitu, errebotera, nekatu arte.', fuerza: 'Hain gogor jotzen du, pilota errebotera iristen dela.',
    agilidad: 'Ezinezko pilotak ateratzen ditu, esku leunekin.', velocidad: 'Denetara iristen da: ez eman ezer irabazitzat.' },
};
export function rivalQuote(st = {}, lang = 'es') {
  const Q = QUOTES[lang] || QUOTES.es, fav = SHOTS.find(k => st.style?.[k] === 3);
  if (fav) return Q[fav];
  const k = ['fuerza', 'agilidad', 'velocidad'].sort((a, b) => (st[b] || 0) - (st[a] || 0))[0];
  return Q[k];
}
// la ficha del rival: cómo corre, cuánto pega, sus manos, sus golpes preferidos y de qué tener cuidado
const word = (v, w) => v <= 2 ? w[0] : v >= 4 ? w[2] : w[1];
// (compact: por parejas, dos fichas juntas: solo los golpes de dos o tres estrellas y el aviso)
export function profileHtml(name, st, lang = 'es', role = '', compact = !!role) {
  const T = TEXT[lang] || TEXT.es, P = T.profile || TEXT.es.profile, sty = st.style || {};
  const dots = (v) => '●'.repeat(v) + '<u>' + '●'.repeat(5 - v) + '</u>', stars = (n) => '★'.repeat(n);
  const fav = SHOTS.filter(k => sty[k] > (compact ? 1 : 0)).sort((a, b) => sty[b] - sty[a]), top = fav[0];
  const kind = [top && sty[top] >= 3 ? P.arch[top] : '', st.velocidad >= 4 ? P.fast : st.velocidad <= 2 ? P.slow : '', st.fuerza >= 4 ? P.strong : ''].filter(Boolean).join(', ');
  const rows = [[P.run, st.velocidad, P.runW], [P.power, st.fuerza, P.powerW], [P.hands, st.agilidad, P.handsW]].map(([k, v, w]) => `<span class="st">${k} <i>${dots(v)}</i> ${word(v, w)}</span>`).join('');
  const shots = fav.length ? `<span class="pf-sh">${P.shots}: ${fav.map(k => `<em>${P.names[k]} <i>${stars(sty[k])}</i></em>`).join(' ')}</span>` : '';
  const warn = top && sty[top] >= 3 ? P.warn[top] : '', tip = compact && warn ? '' : statsTips(st, lang)[0] || '';
  return `<b>${esc(P.title(name, role))}${kind ? ` · <span class="pf-k">${kind}</span>` : ''}</b>${rows}${shots}${warn || tip ? `<p>${warn ? `<strong>${warn}</strong> ` : ''}${tip}</p>` : ''}`;
}
/** Consejos para jugar contra un pelotari según sus cualidades (los dos que más se notan). */
export function statsTips(st, lang = 'es') {
  const T = TEXT[lang]?.tips || TEXT.es.tips, out = [];
  if (st.velocidad <= 2) out.push(T.slow);
  if (st.agilidad <= 2) out.push(T.clumsy);
  if (st.fuerza >= 4) out.push(T.strong);
  if (st.velocidad >= 4) out.push(T.fast);
  if (st.fuerza <= 2) out.push(T.weak);
  if (st.agilidad >= 4) out.push(T.agile);
  return out.slice(0, 2);
}
const EU_NUM = ['hutsa', 'bat', 'bi', 'hiru', 'lau', 'bost', 'sei', 'zazpi', 'zortzi', 'bederatzi', 'hamar', 'hamaika', 'hamabi', 'hamahiru', 'hamalau', 'hamabost', 'hamasei', 'hamazazpi', 'hamazortzi', 'hemeretzi', 'hogei', 'hogeita bat', 'hogeita bi'];
export const euNum = (n) => EU_NUM[n] || String(n);

// Tanteo cantado por el kantari: primero el que va ganando y su color; «berdin» si van empatados
export function kantari(red, blue) {
  if (red === blue) return red === 0 ? '' : `${cap(euNum(red))} berdin!`;
  const hi = Math.max(red, blue), lo = Math.min(red, blue);
  return `${cap(euNum(hi))} eta ${euNum(lo)}, ${red > blue ? 'gorriak' : 'urdinak'}!`;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const TEXT = {
  es: {
    title: 'Pelota a mano', to: (n) => `a ${n} tantos`, dur: ['Duración', { rapido: 'Rápido', normal: 'Normal', largo: 'Largo', pro: 'Profesional' }], rally: (n) => `Peloteo: ${n} seguidas`,
    entra: ['¡Salen los pelotaris!'],   // (la salida de los pelotaris a la cancha: match.js saleEntrada)
    you: 'Tú', red: 'Gorriak', blue: 'Urdinak',
    segundoSaque: 'Primera pasa: se repite el saque',
    rules: [
      'Golpea con la mano: la pelota tiene que dar en el frontis por encima de la chapa (la raya roja).',
      'Devuélvela de aire o tras un bote. Al segundo bote, tanto para el otro.',
      'Es fuera si bota más allá de la raya derecha, si da en el frontis por encima de su raya o fuera de la raya de la derecha, y si da en la pared izquierda o en el rebote por encima de su raya.',
      'Al sacar se sale corriendo del 7 y se bota la pelota poco antes del 4. El saque debe botar entre la raya del 4 (falta) y la del 7 (pasa). Si es pasa, se repite el saque una vez; la segunda pasa pierde el tanto.',
      'El golpe lo das tú: suelta el botón cuando la pelota llegue a ti (el aro se cierra sobre el botón). Pronto, se va a la izquierda; tarde, a la derecha y más baja. Antes del bote es volea; alta, por encima del hombro, gancho.',
      'Correr a tope, la cortada, las dos paredes y el gancho gastan energía. Peloteando normal la recuperas. Cansado, corres menos, llegas peor y fallas más.',
      'Haz correr al rival con dejadas y cortadas: se cansa. Si te cansan a ti, pide un descanso de un minuto (botón Descanso o tecla R). Como en el reglamento, solo lo pide quien gana el tanto: se toma en cuanto ganes uno. Cinco por lado en un partido a 22 tantos (en los más cortos, en proporción) y, cuando a uno le faltan cinco tantos, dos como mucho.',
      'El rebote, la pared de atrás, también es cancha: si la pelota llega a él después de dar en el frontis, haya botado o no, vuelve y se juega de aire o al primer bote.',
    ],
    level: 'Nivel', rulesTitle: 'Reglas y controles', moreTitle: 'Más opciones', optTabs: ['Partido', 'Reglas', 'Controles'], optBack: 'Volver', energy: 'Energía', menu: 'Menú del partido', pelotaT: 'Pelota', salirPartido: 'Salir del partido', estadoEn: ['Fresco', 'Se cansa', '¡Agotado!'], pot: 'Potencia', camDyn: ['Cámara dinámica', 'La cámara sigue la pelota y se mueve con los golpes fuertes.'], camFija: ['Cámara fija clásica', 'Alta, por detrás y quieta, como la tele de antes: se ve toda la cancha sin que la cámara se mueva.'], plano: ['Cámara', { general: 'General', fija: 'Fija', detras: 'Detrás de ti' }, (n) => `Cámara: ${n}`], vsTap: 'Toca para empezar', fronton: (t) => `Frontón de ${t}`, card: ['Vel', 'Pot', 'Man'], ovr: 'Media', friendly: 'Partido amistoso',
    levels: { iniciacion: 'Iniciación', facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', experto: 'Experto' },
    // las partes del frontón, una a una con la cámara (cada zona tiene su nombre, y hay que saberlo para seguir el juego)
    tour: { btn: 'Partes del frontón', next: 'Siguiente', prev: 'Anterior', end: 'Volver', parts: [
      ['Frontis', 'La pared de delante, de 10 metros de alto y 11 de ancho. Toda pelota tiene que dar en ella, entre la chapa de abajo y la de arriba.'],
      ['Chapa', 'La franja de abajo del frontis, con su raya roja. Si la pelota da ahí, el tanto se pierde.'],
      ['Pared izquierda', 'Con los números de los cuadros. Se puede jugar a ella, pero por debajo de su raya roja.'],
      ['Cancha', 'El suelo de juego: 36 metros del frontis al rebote, en diez cuadros de 3,5 metros. La pelota tiene que botar dentro.'],
      ['Falta', 'La raya del cuadro 4. El saque tiene que botar más allá; si bota antes, es falta.'],
      ['Pasa', 'La raya del cuadro 7. Si el saque bota más allá, es pasa: se repite el saque una vez y, si vuelve a ser pasa, se pierde el tanto.'],
      ['Contracancha', 'La franja de la derecha, fuera de la cancha. Si la pelota bota ahí, es fuera.'],
      ['Rebote', 'La pared del fondo, que también es cancha. Si la pelota llega tras dar en el frontis, vuelve y se sigue jugando, de aire o al primer bote.'],
    ] },
    stats: { fuerza: 'Fuerza', agilidad: 'Agilidad', velocidad: 'Velocidad', rival: (n) => `Así juega ${n}` },
    profile: { title: (n, r) => r ? `${n} · ${r}` : `Así juega ${n}`, run: 'Corre', power: 'Potencia', hands: 'Manos', runW: ['poco', 'normal', 'mucho'], powerW: ['poca', 'normal', 'mucha'], handsW: ['torpes', 'normales', 'finas'],
      shots: 'Sus golpes', names: { cortada: 'Cortada', dosparedes: 'Dos paredes', gancho: 'Gancho, a la contracancha', dejada: 'Dejada', largo: 'Largo, al rebote' },
      arch: { cortada: 'cortador', dosparedes: 'de dos paredes', gancho: 'de ganchos', dejada: 'dejador', largo: 'pegador de fondo' },
      fast: 'muy rápido', slow: 'lento', strong: 'pega muy fuerte',
      warn: { cortada: '¡Cuidado con su cortada: rasa y rápida!', dosparedes: '¡Cuidado con sus dos paredes: cúbrete a la derecha!', gancho: '¡Cuidado con sus ganchos: de volea y a la contracancha, cúbrete a la derecha!', dejada: '¡Cuidado con sus dejadas: no te quedes atrás!', largo: '¡Cuidado: pega largo, al rebote! No te adelantes.' } },
    tips: { slow: 'Es lento: hazle dejadas cuando esté al fondo.', clumsy: 'Le cuesta lo pegado a la pared izquierda y lo muy bajo: ajústala a la pared.', strong: 'Pega muy fuerte: puede mandarla al rebote. No te adelantes.', fast: 'Es muy rápido: llega casi a todo. Busca la pared o las dos paredes.', weak: 'Le falta fuerza: juega largo, lejos del frontis.', agile: 'Tiene buenas manos: hasta lo pegado a la pared lo devuelve.' },
    rebote: '¡Al rebote!',
    ctrlTouch: 'Joystick: moverte (sin el botón, el pelotari solo se mueve si lo mueves tú) · mantén GOLPE para cargar; mientras lo mantienes, el joystick apunta y tu pelotari va solo a por la pelota. También puedes apuntar arrastrando el dedo desde el botón · la línea marca el camino y el bote · suelta cuando el aro se cierre sobre el botón: ese es el momento justo · a la izquierda va a la izquierda y a la derecha, a la derecha; arriba larga, abajo corta · a tope y arriba: al rebote · izquierda del todo: dos paredes · CORTADA rasa y rápida; a media izquierda, cortada a dos paredes: cuanto más a la izquierda, más cruzada · DEJADA, junto al frontis · ESPRINT: mientras lo mantienes corres a tope (un toque, una arrancada corta), a por la dejada o hacia atrás a por la que se va al fondo; gasta energía · para sacar, GOLPE o CORTADA (saque cortado), y el joystick o el arrastre dicen dónde bota · antes de sacar, toca tu pelota arriba a la izquierda para cambiarla · SÚPER GOLPE: los peloteos largos llenan la barra de la estrella, bajo tu energía; llena, mantén GOLPE a tope y sale el golpe estrella de tu pelotari.',
    ctrlKeys: 'WASD o flechas para moverte · J o Espacio: golpe (mantén para cargar: cuanto más, más fuerte; suéltalo cuando el aro se cierre sobre el botón) · L: cortada (con la derecha hacia la pared izquierda: tan fuerte o más que el golpe, pero baja, cerca de la chapa; de aire y hacia el ancho sale un gancho) · K: dejada (suave, cae junto al frontis) · Mayúsculas, mientras la mantienes: esprint (corres a tope a por la dejada o hacia atrás a por la que se va al fondo; gasta energía) · mientras mantienes el golpe, WASD y las flechas apuntan y tu pelotari va solo a por la pelota (la línea enseña el camino): izquierda a la izquierda, derecha a la derecha, arriba larga, abajo corta; izquierda del todo, dos paredes; arriba-izquierda, pegada a la pared; con la cortada, desde media izquierda ya va a dos paredes. · Para sacar, Espacio o L (saque cortado); la dirección dice dónde bota. · B: cambiar de pelota antes de sacar (las tuyas del cestaño) · SÚPER GOLPE: los peloteos largos llenan la barra de la estrella, bajo tu energía; llena, mantén GOLPE a tope y sale el golpe estrella de tu pelotari',
    play: '¡A jugar!', later: 'Ahora no', again: 'Otra partida', cont: 'Volver al pueblo', contMenu: 'Volver al menú', contTorneo: 'Seguir con el torneo', exit: 'Salir', sure: '¿Seguro que quieres dejar el partido?', yes: 'Sí, salir', no: 'Seguir jugando', ficha: 'Ficha', fichas: 'Fichas de los pelotaris', vistaFP: 'Primera persona', vsYou: 'Tú', vsEven: 'Equilibrado',
    deAire: 'Al aire', hit: 'GOLPE', drop: 'DEJADA', cut: 'CORTADA', hitVolley: 'VOLEA', hitGancho: 'GANCHO', hitKey: 'J', cutKey: 'L', dropKey: 'K', sprint: 'ESPRINT', sprintKey: '⇧', potMax: 'MÁX', superBtn: 'SÚPER', superTxt: { listo: '★ Súper golpe listo: mantén pulsado', boton: 'Súper golpe', ayuda: 'Los peloteos largos llenan la ★. Llena: súper golpe', usa: 'Mantén SÚPER hasta MÁX y suelta con la pelota cerca', empuja: '¡El público empuja!', nombres: { cortada: 'Cortada imposible', dosparedes: 'Súper dos paredes', gancho: 'Súper gancho', ancho: 'Pegada al ancho', dejada: 'Dejada perfecta', largo: 'Pelotazo al rebote' } },
    teclas: [['← ↑ ↓ →', 'moverte y apuntar'], ['J', 'golpe'], ['K', 'dejada'], ['L', 'cortada'], ['⇧ Mayús', 'esprint'], ['', 'mantén la tecla para cargar']],
    tipServe: 'Te toca sacar: mantén GOLPE o CORTADA, apunta y suelta.',
    tipServeRun: 'Corres hacia el 4: botas la pelota y el saque sale solo.',
    tipServe2: '¡Ahora! Golpea cuando la pelota brille.',
    tipMove: 'Ve al círculo verde: ahí llegará la pelota.',
    tipAim: 'Arrastra el dedo desde el botón hacia donde la quieras mandar y suelta.',
    tipHit: '¡Ahora! Suelta cuando el aro se cierre.',
    tipRivalServe: 'Saca el rival: espera en el 7.',
    tipRivalServe45: 'Saca el rival: espera en el 5.',
    tipWait: 'Buen golpe. Vuelve al centro.',
    energyTitle: 'Energía', tiredYou: 'Estás cansado: corres menos y fallarás más. Pelotea normal, sin cortadas, para recuperar.',
    final: { titulo: ['Gran', 'final'], toca: 'Toca para empezar' },   // (la entrada de la final: granFinal.js)
    // (la ventana de pausa, src/ui/pausa.js: el título, y de cada fila lo que hace)
    pausa: { titulo: 'Partido en pausa', descanso: 'Descanso', cerrar: 'Seguir jugando', seguir: ['Continuar', 'Sigue donde lo has dejado.'], descAhora: 'Vuelve al partido antes de que acabe el descanso.', descPedido: 'Llegará cuando ganes un tanto. Tócalo para retirarlo.', camara: 'Toca para cambiar cómo se ve el partido.', vista: 'Juega viendo por los ojos de tu pelotari.', fichas: 'Las cualidades, la mano y el golpe estrella de los dos.', salir: 'Dejarás el partido sin acabar.' },
    desc: { btn: 'Descanso', pedido: 'Pedido', seguir: 'Seguir', espera: 'Descanso pedido', esperaSub: 'Llega cuando ganes un tanto', retirado: 'Descanso retirado', tuyo: 'Descanso', suyo: (n) => `${n} pide descanso`, sub: 'Unos segundos para recuperar fuerzas.', quedan: (n) => n === 1 ? 'Te queda 1 descanso.' : n ? `Te quedan ${n} descansos.` : 'No te quedan descansos.',
      rival: (n) => n === 1 ? '1 descanso' : `${n} descansos`, cansado: (n) => `Estás cansado: pide un descanso (${n === 1 ? 'te queda 1' : `te quedan ${n}`}) o pelotea normal para recuperar.` },
    calls: {
      chapa: ['¡Chapa!', 'Ha dado en la chapa, por debajo de la raya roja.'],
      corta: ['¡Falta!', 'No ha llegado al frontis.'],
      alta: ['¡Fuera!', 'Ha dado por encima de la raya del frontis.'],
      pared: ['¡Fuera!', 'Ha dado en la pared izquierda por encima de la raya roja.'],
      lado: ['¡Fuera!', 'Ha dado en la chapa del lado derecho del frontis o más allá.'],
      ladoIzq: ['¡Fuera!', 'Ha dado en el frontis fuera de la raya de la izquierda.'],
      red: ['¡Falta!', 'Ha ido a la red de la galería.'],
      fuera: ['¡Fuera!', 'Ha botado fuera de la cancha.'],
      largo: ['¡Fuera!', 'Ha botado más allá de la última raya.'],
      falta: ['¡Falta!', 'El saque ha botado antes de la raya del 4.'],
      pasa: ['¡Pasa!', 'El saque ha botado más allá de la raya del 7 por segunda vez.'],
      cuatro: ['¡Pasa del 4 y medio!', 'Ha botado más allá de la raya del 4 y medio.'],
      falta45: ['¡Falta!', 'El saque ha botado antes de la raya del 3.'],
      pasa45: ['¡Pasa!', 'El saque ha botado más allá de la raya del 5 por segunda vez.'],
      faltaTrinq: ['¡Falta!', 'En el trinquete, el saque tiene que botar pasada la raya del 5 (17,5 m).'],
      bote: ['¡Dos botes!', 'Hay que devolverla antes del segundo bote.'],
      tanto: ['¡Tanto!', ''],
    },
    quality: { perfect: '¡Perfecto!', good: '¡Bien!', ok: 'Justo', late: 'Tarde', early: 'Pronto', whiff: '¡Al aire!' },
    force: 'fuerza', volea: 'De volea', costs: 'gasta energía', gains: 'recuperas energía',
    // la elección de material (material.js): el lote de diez pelotas, el cestaño y la pelota de cada saque
    mat: { title: 'Elección de material', sub: (n) => `Elige ${n} de las 10 pelotas del lote. Podrás cambiarlas en cada saque.`,
      first: 'Eliges tú primero', second: (r) => `${r} ya ha elegido`, go: 'Al cestaño', rival: 'Las del rival', tuyas: 'Tus pelotas', como: 'Cómo las quieres', luego: 'Elige después de ti',
      estilos: { mixto: (n) => n > 2 ? 'De todo: viva, media y pesada' : 'De todo: una viva y una pesada', pegador: (n) => `Las ${n} más vivas`, manos: (n) => `Las ${n} más pesadas` },
      cortos: { mixto: 'De todo', pegador: 'Vivas', manos: 'Pesadas' },
      que: { mixto: 'Con la viva vas a por el tanto y con la pesada colocas la pelota.', pegador: 'Salen más del frontis y botan más: el peloteo va más rápido.', manos: 'Salen menos y botan menos: quedan bajas y hay que llegar antes.' },
      kinds: { viva: 'Viva', media: 'Media', pesada: 'Pesada' },
      what: { viva: 'Sale más del frontis y bota más: el peloteo va más rápido.', media: 'Entre la viva y la pesada.', pesada: 'Sale menos y bota menos: queda baja y hay que llegar antes.' },
      viveza: 'Viveza', cesta: 'Cestaño', change: 'Cambiar de pelota (B)', changeTouch: 'Toca para cambiar de pelota', rivalSaca: (k) => `Saca con la ${k.toLowerCase()}` },
    shots: { rebote: 'Al rebote', dejada: 'Dejada', cortada: 'Cortada', pared: 'A la pared', dosparedes: 'Dos paredes', dpCorta: 'Dos paredes corta', dpCruzada: 'Dos paredes cruzada', dpLarga: 'Dos paredes larga', dpPegada: 'Dos paredes pegada', cortDos: 'Cortada a dos paredes', cortPared: 'Cortada a la pared', cortAncho: 'Cortada al ancho', dejadaTxoko: 'Dejada al txoko', dejadaAncho: 'Dejada al ancho', ancho: 'Al ancho', largo: 'Largo', gancho: 'Gancho a la pared', ganchoCruzado: 'Gancho al ancho', saque: '', normal: '' },
    pointYou: 'Tanto para ti', pointRival: (n) => `Tanto para ${n}`,
    // el sorteo del saque con la chapa (una cara roja y otra azul), los colores por antigüedad, las repeticiones y el
    // Cuatro y Medio
    toss: { title: 'Sorteo del saque', throw: '¡Lanza la chapa!', azul: 'Azul', rojo: 'Colorado', serves: (n) => `Saca ${n}`,
      why: 'Viste de colorado quien debutó antes', seasons: (n) => (n ? `${n} ${n === 1 ? 'temporada' : 'temporadas'}` : 'Debutante'), auto: 'La chapa decide quién saca primero' },
    replay: { label: 'Repetición', slow: 'Cámara lenta', skip: 'Toca para seguir', desde: (n) => `Desde ${n}`, hl: 'Highlights', hlN: (n) => `Nº ${n}`, hlVer: 'Ver highlights' },
    xp: { level: (n) => `Nivel ${n}`, gained: (x) => `+${x} de experiencia`, up: (n) => `¡Subes al nivel ${n}!`, q: { fuerza: 'Fuerza', velocidad: 'Velocidad', agilidad: 'Agilidad', precision: 'Precisión' } },
    repe: ['Repeticiones', 'Cada tanto se repite desde otro plano, a cámara lenta al final.'],
    cuatro: { name: 'Cuatro y Medio', rule: 'Cuatro y Medio: la pelota no puede botar más allá de la raya del 4 y medio, la del suelo entre el 4 y el 5. El saque bota entre la raya del 3 y la del 5.' },
    pairs: { label: 'Partido', single: 'Mano a mano', front: 'Parejas: delantero', back: 'Parejas: zaguero', four: 'Cuatro y Medio', frontName: 'delantero', backName: 'zaguero',
      how: (front) => front ? 'Juegas de delantero: tuyas las de delante, hasta el cuadro 5, y sacas tú. Tu compañero zaguero coge las de atrás.' : 'Juegas de zaguero: tuyas las de atrás, desde el cuadro 5. Tu compañero delantero coge las de delante y saca él.',
      rivals: (a, b) => `Así juegan ${a} y ${b}`, loading: 'Preparando…', mateServe: 'Saca tu compañero.', mateBall: 'Esa es de tu compañero.', rivalServe: 'Saca el rival: el resto lo coge tu zaguero.',
      energy: 'Correr y las cortadas cansan: si te cansas, deja que tu compañero juegue más; si se cansa él, pide tú la pelota manteniendo GOLPE.',
      claim: '¡Mía!', rest: 'Descansa: esta la coge tu compañero.', mateTired: (hit) => `Tu compañero está cansado: pide tú la pelota manteniendo ${hit}.`,
      pointUs: 'Tanto para vosotros', pointThem: (a, b) => `Tanto para ${a} y ${b}` },
    finalCall: '¡Tanto y partido!', finalSub: 'Todo el frontón en pie aplaude.',
    // (debajo del «¡Tanto y partido!», quién gana y cómo: m, el tanteo del que gana primero; el autor, 20 nov: el rótulo de
    // antes, «Tanto para ti. Todo el frontón en pie aplaude», en dos líneas, «no me gusta y es muy dura la legibilidad»)
    finalYou: (m) => `Has ganado ${m}`, finalRival: (n, m) => `Gana ${n} ${m}`, finalUs: (m) => `Habéis ganado ${m}`, finalThem: (a, b, m) => `Ganan ${a} y ${b} ${m}`, finalA: ' a ', matchPoint: 'Tanto de partido', matchPointSub: (n) => `${n}, a un tanto de ganar.`, lastPoint: 'Último tanto',
    // (los rótulos de racha, en el aviso del tanto y en el marcador: match.js, rachaDe)
    racha: { seguidos: (n) => `${n} tantos seguidos`, iguala: '¡Iguala el partido!', remonta: '¡Remontada!', marcador: (n) => `${n} seguidos` },
    serveYou: 'Sacas tú', serveRival: (n) => `Saca ${n}`,
    streak: (n, g) => `${n} de ${g} seguidas`,
    ganaN: (n) => `¡Gana ${n}!`,   // (el final, con el nombre de tu pelotari: el autor no quiere que se le llame «tú»)
    win: '¡Has ganado!', lose: '¡Casi! Otra vez será', rallyWin: '¡Lo has conseguido!',
    reto: { titulo: 'Retos', name: { peloteo: 'Peloteo', diana: 'Diana', dejada: 'Dejadas' },
      como: { peloteo: 'Devuelve seguidas todas las que puedas. Tienes 3 vidas.', diana: 'Da en el aro amarillo del frontis. Tienes 10 pelotas.', dejada: 'Que bote antes de la raya del 2. Tienes 10 pelotas.' },
      hud: { peloteo: (v) => `Peloteo · ${v} ${v === 1 ? 'vida' : 'vidas'}`, diana: (t, m) => `Diana · pelota ${Math.min(t + 1, m)} de ${m}`, dejada: (t, m) => `Dejadas · pelota ${Math.min(t + 1, m)} de ${m}` },
      ok: { diana: ['¡Diana!', 'En el aro.'], dejada: ['¡Dejada!', 'Antes de la raya del 2.'] },
      ko: { diana: ['Fuera del aro', ''], dejada: ['Muy larga', 'Tiene que botar antes de la raya del 2.'] },
      vida: ['Se acabó la racha', (v) => v ? `Te ${v === 1 ? 'queda 1 vida' : `quedan ${v} vidas`}.` : 'No te quedan vidas.'],
      win: '¡Reto superado!', lose: 'Reto sin superar', mejor: (n) => `Tu mejor marca: ${n}`, estrellas: (n) => `${n} de 3 estrellas`, otra: 'Otro intento', cont: 'Volver a los retos',
      metas: 'Para las estrellas', unidad: { peloteo: 'seguidas', diana: 'dianas', dejada: 'dejadas' }, lado: { peloteo: 'Vidas', otro: 'Pelota' } },
    result: (a, b) => `${a} – ${b}`,
    factsTitle: '¿Sabías que…?',
    // el resumen del partido, en la pantalla del final
    est: { title: 'Estadísticas', pelotazos: 'Pelotazos', hechos: 'Tantos hechos', fallos: 'Fallos', saque: 'De saque', dejada: 'De dejada', aire: 'De aire', volea: 'De volea', rebote: 'De rebote',
      largo: (n) => `El tanto más largo: ${n} ${n === 1 ? 'pelotazo' : 'pelotazos'}`, media: (m) => `Media: ${m} por tanto`, vacio: (n) => `Golpes en vacío: ${n}`,
      // (el momento clave y el mapa de golpes: match.js, claveDe y mapaBloque)
      clave: 'Momento clave', mapa: 'Dónde golpeó cada uno', frontis: 'Frontis', rebote2: 'Rebote',
      // (los rótulos cortos de las barras y de los aros del final: match.js, estBloque y aros)
      bar: { hechos: 'Tantos hechos', fallos: 'Fallos', saque: 'Saque', dejada: 'Dejada', aire: 'Al aire', volea: 'Volea', rebote: 'Rebote', pelotazos: 'Pelotazos' },
      aros: Object.assign(['Tantos tuyos', 'Acierto', 'Más largo'], { tantosDe: (n) => `Tantos de ${n}` }),
      remate: { dejada: 'de dejada', cortada: 'de cortada', dosparedes: 'a dos paredes', volea: 'de volea', gancho: 'de gancho' },
      // (de: 'golpe', 'saque' o 'fallo'; otro, el que falla)
      desempate: (q, n, h, de, remate, otro) => de === 'fallo' ? `Con ${n}-${n}, un fallo de ${otro} dejó por delante a ${q}, que ya no soltó el partido.`
        : de === 'saque' ? `Con ${n}-${n}, ${q} se puso por delante con un saque directo, y ya no soltó el partido.`
        : `Con ${n}-${n}, ${q} se puso por delante con un tanto de ${h} pelotazos${remate ? `, rematado ${remate}` : ''}, y ya no soltó el partido.`,
      remontada: (q, a, b, c, d) => `${q} iba ${a}-${b} y le dio la vuelta: ${c}-${d}.`,
      masLargo: (q, h, a, b) => `El tanto más largo, de ${h} pelotazos, fue para ${q} y puso el ${a}-${b}.` },
    facts: [
      'En la pelota a mano se juega con la mano desnuda. Los pelotaris se protegen los dedos con tacos y esparadrapo.',
      'La chapa es una banda de metal en la parte baja del frontis. Si la pelota da ahí, suena distinto y el tanto se pierde.',
      'La cancha está dividida en cuadros de 3,5 metros. Sus números no se pintan en el suelo, sino en la pared izquierda: una raya blanca con el número en un círculo.',
      'En los partidos, el kantari canta el tanteo en euskera, por ejemplo: «Bost eta lau, gorriak!» (cinco a cuatro, los rojos).',
      'Casi todos los pueblos de Navarra tienen frontón, muchas veces en la plaza, junto a la iglesia o el ayuntamiento.',
      'La dejada es un golpe suave que muere cerca del frontis: un toque la deja justo encima de la chapa; si la cargas, pega más alta y bota algo más lejos. Sirve para sorprender al rival cuando está al fondo.',
      'El golpe a dos paredes va primero a la pared izquierda, luego al frontis y sale cruzado hacia la cancha: muy difícil de devolver.',
      'La cortada es un golpe fuerte que da en el frontis cerca de la chapa: cuanto menos la cargas, más rasa (vuelve baja y rápida, pero arriesgas a la chapa); cargada del todo pega a media altura del frontis. Mientras cargas, una marca amarilla en el frontis enseña dónde dará.',
    ],
  },
  eu: {
    title: 'Esku pilota', to: (n) => `${n} tantora`, dur: ['Iraupena', { rapido: 'Azkarra', normal: 'Arrunta', largo: 'Luzea', pro: 'Profesionala' }], rally: (n) => `Pilotakada: ${n} jarraian`,
    entra: ['Pilotariak kantxara!'],
    you: 'Zu', red: 'Gorriak', blue: 'Urdinak',
    segundoSaque: 'Lehen pasa: sakea errepikatzen da',
    rules: [
      'Jo eskuarekin: pilotak frontisean jo behar du, txaparen gainetik (marra gorria).',
      'Itzuli airean edo bote baten ondoren. Bigarren botean, tantoa bestearentzat.',
      'Kanpo da eskuineko marratik edo atzeko azken marratik haratago bote egiten badu, frontisean bere marraren gainetik edo eskuineko marratik kanpo jotzen badu, eta ezkerreko paretan marra gorriaren gainetik jotzen badu.',
      'Ateratzeko, 7tik korrika irten eta 4a baino pixka bat lehenago pilotari bote eragiten zaio. Sakeak 4ko marraren (falta) eta 7koaren (pasa) artean egin behar du bote. Pasa bada, sakea behin errepikatzen da; bigarren pasak tantoa galtzen du.',
      'Kolpea zuk ematen duzu: askatu botoia pilota zuregana iristen denean (eraztuna botoiaren gainean ixten da). Goiz, ezkerrera doa; berandu, eskuinera eta baxuago. Botearen aurretik, boleia da; goian, sorbaldaren gainetik, ganchoa.',
      'Bizkor korrika egiteak, cortadak, bi paretek eta ganchoak energia gastatzen dute. Ohiko pilotakadekin berreskuratzen duzu. Nekatuta, gutxiago korrika egiten duzu, okerrago iristen zara eta gehiago huts egiten duzu.',
      'Egin korrika arerioari dejadekin eta cortadekin: nekatu egiten da. Zu nekatzen bazaituzte, eskatu minutu bateko atsedenaldia (Atsedena botoia edo R tekla). Araudian bezala, tantoa irabazten duenak bakarrik eska dezake: bat irabazi bezain laster hartzen da. Bost alde bakoitzeko 22 tantoko partidan (laburragoetan, proportzioan) eta, bati bost tanto falta zaizkionean, bi gehienez.',
      'Errebotea, atzeko horma, kantxa ere bada: pilota frontisean jo ondoren iristen bada, bote egin ala ez, itzuli egiten da eta airean edo lehen botean jokatzen da.',
    ],
    level: 'Maila', rulesTitle: 'Arauak eta kontrolak', moreTitle: 'Aukera gehiago', optTabs: ['Partida', 'Arauak', 'Kontrolak'], optBack: 'Itzuli', energy: 'Energia', menu: 'Partidaren menua', pelotaT: 'Pilota', salirPartido: 'Partidatik irten', estadoEn: ['Freskoa', 'Nekatzen', 'Lehertuta!'], pot: 'Indarra', camDyn: ['Kamera dinamikoa', 'Kamerak pilotari jarraitzen dio eta kolpe indartsuekin mugitzen da.'], camFija: ['Kamera finko klasikoa', 'Goian, atzean eta geldirik, lehengo telebistan bezala: kantxa osoa ikusten da kamera mugitu gabe.'], plano: ['Kamera', { general: 'Orokorra', fija: 'Finkoa', detras: 'Zure atzetik' }, (n) => `Kamera: ${n}`], vsTap: 'Ukitu hasteko', fronton: (t) => `Frontoia · ${t}`, card: ['Abi', 'Ind', 'Esk'], ovr: 'Batez', friendly: 'Lagunarteko partida',
    levels: { iniciacion: 'Hasiera', facil: 'Erraza', normal: 'Normala', dificil: 'Zaila', experto: 'Aditua' },
    tour: { btn: 'Frontoiaren atalak', next: 'Hurrengoa', prev: 'Aurrekoa', end: 'Itzuli', parts: [
      ['Frontisa', 'Aurreko horma, 10 metro garai eta 11 zabal. Pilota orok bertan jo behar du, beheko eta goiko txapen artean.'],
      ['Txapa', 'Frontisaren beheko zerrenda, bere marra gorriarekin. Pilotak bertan jotzen badu, tantoa galtzen da.'],
      ['Ezker horma', 'Koadroen zenbakiekin. Bertara jo daiteke, baina bere marra gorriaren azpitik.'],
      ['Kantxa', 'Jokoaren lurra: 36 metro frontisetik errebotera, 3,5 metroko hamar koadrotan. Pilotak barruan egin behar du bote.'],
      ['Falta', '4. koadroko marra. Sakeak haratago egin behar du bote; lehenago egiten badu, falta da.'],
      ['Pasa', '7. koadroko marra. Sakeak haratago egiten badu bote, pasa da: sakea behin errepikatzen da eta, berriro pasa bada, tantoa galtzen da.'],
      ['Kontrakantxa', 'Eskuineko zerrenda, kantxatik kanpo. Pilotak bertan bote egiten badu, kanpo da.'],
      ['Errebotea', 'Atzeko horma, kantxa ere bada. Pilota frontisean jo ondoren iristen bada, itzuli egiten da eta jokoak jarraitzen du, airean edo lehen botean.'],
    ] },
    stats: { fuerza: 'Indarra', agilidad: 'Arintasuna', velocidad: 'Abiadura', rival: (n) => `${n}: honela jokatzen du` },
    profile: { title: (n, r) => r ? `${n} · ${r}` : `${n}: honela jokatzen du`, run: 'Korrika', power: 'Indarra', hands: 'Eskuak', runW: ['gutxi', 'normal', 'asko'], powerW: ['gutxi', 'normala', 'handia'], handsW: ['traketsak', 'normalak', 'finak'],
      shots: 'Bere kolpeak', names: { cortada: 'Cortada', dosparedes: 'Bi pareta', gancho: 'Ganchoa, kontrakantxara', dejada: 'Dejada', largo: 'Luzea, errebotera' },
      arch: { cortada: 'cortadazalea', dosparedes: 'bi paretakoa', gancho: 'ganchoetakoa', dejada: 'dejadazalea', largo: 'atzeko jotzailea' },
      fast: 'oso azkarra', slow: 'motela', strong: 'oso gogor jotzen du',
      warn: { cortada: 'Kontuz bere cortadarekin: baxua eta azkarra!', dosparedes: 'Kontuz bere bi paretekin: babestu eskuinaldea!', gancho: 'Kontuz bere ganchoekin: boleaz eta kontrakantxara, babestu eskuinaldea!', dejada: 'Kontuz bere dejadekin: ez geratu atzean!', largo: 'Kontuz: luze jotzen du, errebotera! Ez aurreratu.' } },
    tips: { slow: 'Motela da: egin dejadak atzean dagoenean.', clumsy: 'Ezkerreko paretari itsatsitakoak eta oso baxuak kostatzen zaizkio: paretara estutu.', strong: 'Oso gogor jotzen du: errebotera bidal dezake. Ez aurreratu.', fast: 'Oso azkarra da: ia guztira iristen da. Bilatu pareta edo bi pareta.', weak: 'Indarra falta zaio: jokatu luze, frontisetik urrun.', agile: 'Esku onak ditu: paretari itsatsitakoak ere itzultzen ditu.' },
    rebote: 'Errebotera!',
    ctrlTouch: 'Joysticka: mugitu (botoirik gabe, pilotaria zuk mugitzen duzunean bakarrik mugitzen da) · eutsi JO kargatzeko; eusten diozun bitartean, joystickak zuzentzen du eta zure pilotaria bera joaten da pilotaren bila. Hatza botoitik arrastatuta ere zuzen dezakezu · marrak bidea eta botea erakusten ditu · askatu eraztuna botoiaren gainean ixten denean: hori da une zuzena · ezkerrera ezkerrera doa eta eskuinera eskuinera; gora luzea, behera motza · ezkerrera erabat: bi pareta · CORTADA baxua eta azkarra; erdi ezkerrera, bi paretako cortada: zenbat eta ezkerrerago, orduan eta zeharkago · DEJADA, frontisaren ondoan · ESPRINTA: eusten diozun bitartean ziztu bizian korrika (ukitu batekin, abiada labur bat), dejadaren bila edo atzera, hondora doan pilotaren bila; energia gastatzen du · ateratzeko, JO edo CORTADA (sake moztua), eta joystickak edo arrastatzeak dio non egingo duen bote · atera aurretik, ukitu zure pilota goian ezkerrean aldatzeko · SUPER KOLPEA: pilotaldi luzeek izarraren barra betetzen dute, zure energiaren azpian; beteta dagoenean, eutsi JO goraino eta zure pilotariaren kolpe izarra aterako da.',
    ctrlKeys: 'WASD edo geziak mugitzeko · J edo Zuriunea: jo (eutsi kargatzeko; askatu eraztuna botoiaren gainean ixten denean) · L: cortada (joa bezain indartsua edo gehiago, baina baxua, txapatik gertu) · K: dejada (leuna, frontisaren ondoan erortzen da) · Maiuskula, eusten diozun bitartean: esprinta (ziztu bizian korrika, dejadaren bila edo atzera, hondora doan pilotaren bila; energia gastatzen du) · jokoari eusten diozun bitartean, WASD-k eta geziek zuzentzen dute eta zure pilotaria bera joaten da pilotaren bila (marrak bidea erakusten du): ezkerra ezkerrera, eskuina eskuinera, gora luzea, behera motza; ezkerra erabat, bi pareta; gora-ezkerra, paretari itsatsita; cortadarekin, erdi ezkerretik bi paretara doa. · Ateratzeko, Zuriunea edo L (sake moztua); norabideak dio non egingo duen bote. · B: pilota aldatu atera aurretik (saskiko zureak) · SUPER KOLPEA: pilotaldi luzeek izarraren barra betetzen dute, zure energiaren azpian; beteta dagoenean, eutsi JO goraino eta zure pilotariaren kolpe izarra aterako da',
    play: 'Jolastera!', later: 'Orain ez', again: 'Beste partida bat', cont: 'Herrira itzuli', contMenu: 'Menura itzuli', contTorneo: 'Txapelketarekin jarraitu', exit: 'Irten', sure: 'Ziur partida utzi nahi duzula?', yes: 'Bai, irten', no: 'Jolasten jarraitu', ficha: 'Fitxa', fichas: 'Pilotarien fitxak', vistaFP: 'Lehen pertsona', vsYou: 'Zu', vsEven: 'Orekatua',
    deAire: 'Airean', hit: 'JO', drop: 'DEJADA', cut: 'CORTADA', hitVolley: 'BOLEIA', hitGancho: 'GANCHOA', hitKey: 'J', cutKey: 'L', dropKey: 'K', sprint: 'ESPRINTA', sprintKey: '⇧', potMax: 'MAX', superBtn: 'SUPER', superTxt: { listo: '★ Super kolpea prest: eutsi sakatuta', boton: 'Super kolpea', ayuda: 'Pilotaldi luzeek ★ betetzen dute. Betetzean: super kolpea', usa: 'Eutsi SUPER MAX arte eta askatu pilota gertu dagoenean', empuja: 'Publikoa zutik!', nombres: { cortada: 'Cortada ezinezkoa', dosparedes: 'Super bi pareta', gancho: 'Super ganchoa', ancho: 'Zabalera itsatsita', dejada: 'Dejada perfektua', largo: 'Errebotera, indar betean' } },
    teclas: [['← ↑ ↓ →', 'mugitu eta zuzendu'], ['J', 'jo'], ['K', 'dejada'], ['L', 'cortada'], ['⇧ Maius', 'esprinta'], ['', 'eutsi tekla kargatzeko']],
    tipServe: 'Zuri dagokizu sakea: eutsi JO edo CORTADA, zuzendu eta askatu.',
    tipServeRun: '4rantz korrika: pilotari bote eragin eta sakea berez aterako da.',
    tipServe2: 'Orain! Jo pilotak distira egiten duenean.',
    tipMove: 'Joan zirkulu berdera: hor iritsiko da pilota.',
    tipAim: 'Arrastatu hatza botoitik bidali nahi duzun lekura eta askatu.',
    tipHit: 'Orain! Askatu eraztuna ixten denean.',
    tipRivalServe: 'Aurkariak ateratzen du: itxaron 7an.',
    tipRivalServe45: 'Aurkariak ateratzen du: itxaron 5ean.',
    tipWait: 'Kolpe ona. Itzuli erdira.',
    energyTitle: 'Energia', tiredYou: 'Nekatuta zaude: gutxiago korrika egingo duzu eta gehiago huts egingo duzu. Jokatu arrunt, cortadarik gabe, berreskuratzeko.',
    final: { titulo: ['Final', 'handia'], toca: 'Ukitu hasteko' },
    pausa: { titulo: 'Partida geldituta', descanso: 'Atsedenaldia', cerrar: 'Jolasten jarraitu', seguir: ['Jarraitu', 'Utzi duzun tokitik jarraitu.'], descAhora: 'Itzuli partidara atsedenaldia amaitu baino lehen.', descPedido: 'Tanto bat irabazten duzunean izango duzu. Ukitu kentzeko.', camara: 'Ukitu partida nola ikusten den aldatzeko.', vista: 'Jokatu zure pilotariaren begietatik.', fichas: 'Bien ezaugarriak, eskua eta kolpe izarra.', salir: 'Partida amaitu gabe utziko duzu.' },
    desc: { btn: 'Atsedena', pedido: 'Eskatuta', seguir: 'Jarraitu', espera: 'Atsedena eskatuta', esperaSub: 'Tanto bat irabaztean izango duzu', retirado: 'Atsedena kenduta', tuyo: 'Atsedenaldia', suyo: (n) => `${n}: atsedenaldia`, sub: 'Segundo batzuk indarrak berreskuratzeko.', quedan: (n) => n ? `${n} atsedenaldi geratzen zaizkizu.` : 'Ez zaizu atsedenaldirik geratzen.',
      rival: (n) => `${n} atsedenaldi`, cansado: (n) => `Nekatuta zaude: eskatu atsedenaldi bat (${n} geratzen zaizkizu) edo jokatu arrunt berreskuratzeko.` },
    calls: {
      chapa: ['Txapa!', 'Txapan jo du, marra gorriaren azpian.'],
      corta: ['Falta!', 'Ez da frontisera iritsi.'],
      alta: ['Kanpo!', 'Frontiseko marraren gainetik jo du.'],
      pared: ['Kanpo!', 'Ezkerreko paretan marra gorriaren gainetik jo du.'],
      lado: ['Kanpo!', 'Frontisaren eskuineko txapan edo haratago jo du.'],
      ladoIzq: ['Kanpo!', 'Frontisean ezkerreko marratik kanpo jo du.'],
      red: ['Falta!', 'Galeriako sarera joan da.'],
      fuera: ['Kanpo!', 'Kantxatik kanpo egin du bote.'],
      largo: ['Kanpo!', 'Azken marratik haratago egin du bote.'],
      falta: ['Falta!', 'Sakeak 4ko marra baino lehen egin du bote.'],
      pasa: ['Pasa!', 'Sakeak 7ko marratik haratago egin du bote bigarren aldiz.'],
      cuatro: ['Lau eta erdia pasa!', 'Lau eta erdiko marratik haratago egin du bote.'],
      falta45: ['Falta!', 'Sakeak 3ko marra baino lehen egin du bote.'],
      pasa45: ['Pasa!', 'Sakeak 5eko marratik haratago egin du bote bigarren aldiz.'],
      faltaTrinq: ['Falta!', 'Trinketean, sakeak 5eko marratik (17,5 m) haratago egin behar du bote.'],
      bote: ['Bi bote!', 'Bigarren botea baino lehen itzuli behar da.'],
      tanto: ['Tantoa!', ''],
    },
    quality: { perfect: 'Primeran!', good: 'Ondo!', ok: 'Justu', late: 'Berandu', early: 'Goiz', whiff: 'Airera!' },
    force: 'indarra', volea: 'Boleaz', costs: 'energia gastatzen du', gains: 'energia berreskuratzen duzu',
    mat: { title: 'Materiala aukeratzea', sub: (n) => `Aukeratu sortako 10 pilotetatik ${n}. Sake bakoitzean alda ditzakezu.`,
      first: 'Zuk aukeratzen duzu lehenik', second: (r) => `${r}: aukeratuta`, go: 'Saskira', rival: 'Aurkariarenak', tuyas: 'Zure pilotak', como: 'Nolakoak nahi dituzu', luego: 'Zure ondoren aukeratuko du',
      estilos: { mixto: (n) => n > 2 ? 'Denetik: bizia, erdikoa eta astuna' : 'Denetik: bizi bat eta astun bat', pegador: (n) => `${n} biziena`, manos: (n) => `${n} astunena` },
      cortos: { mixto: 'Denetik', pegador: 'Biziak', manos: 'Astunak' },
      que: { mixto: 'Biziarekin tantoaren bila zoaz eta astunarekin pilota kokatzen duzu.', pegador: 'Frontisetik gehiago ateratzen dira eta gehiago egiten dute bote: pilotakada azkarragoa da.', manos: 'Gutxiago ateratzen dira eta gutxiago egiten dute bote: baxu geratzen dira eta lehenago iritsi behar da.' },
      kinds: { viva: 'Bizia', media: 'Erdikoa', pesada: 'Astuna' },
      what: { viva: 'Frontisetik gehiago ateratzen da eta gehiago egiten du bote: pilotakada azkarragoa da.', media: 'Biziaren eta astunaren artekoa.', pesada: 'Gutxiago ateratzen da eta gutxiago egiten du bote: baxu geratzen da eta lehenago iritsi behar da.' },
      viveza: 'Bizitasuna', cesta: 'Saskia', change: 'Pilota aldatu (B)', changeTouch: 'Ukitu pilota aldatzeko', rivalSaca: (k) => `Sakea: ${k.toLowerCase()}` },
    shots: { rebote: 'Errebotera', dejada: 'Dejada', cortada: 'Cortada', pared: 'Paretara', dosparedes: 'Bi pareta', dpCorta: 'Bi pareta motza', dpCruzada: 'Bi pareta zeharka', dpLarga: 'Bi pareta luzea', dpPegada: 'Bi pareta itsatsia', cortDos: 'Bi paretako cortada', cortPared: 'Paretarako cortada', cortAncho: 'Zabalerako cortada', dejadaTxoko: 'Txokorako dejada', dejadaAncho: 'Zabalerako dejada', gancho: 'Paretarako ganchoa', ganchoCruzado: 'Zabalerako ganchoa', ancho: 'Zabalera', largo: 'Luzea', saque: '', normal: '' },
    pointYou: 'Tantoa zuretzat', pointRival: (n) => `Tantoa ${n}rentzat`,
    toss: { title: 'Sakearen zozketa', throw: 'Bota txapa!', azul: 'Urdina', rojo: 'Gorria', serves: (n) => `Sakea: ${n}`,
      why: 'Lehenago debutatu zuenak gorriz janzten du', seasons: (n) => (n ? `${n} denboraldi` : 'Debutantea'), auto: 'Txapak erabakitzen du nork ateratzen duen lehenik' },
    replay: { label: 'Errepikapena', slow: 'Kamera geldoa', skip: 'Ukitu jarraitzeko', desde: (n) => `Ikuspegia: ${n}`, hl: 'Une onenak', hlN: (n) => `${n}.a`, hlVer: 'Ikusi une onenak' },
    xp: { level: (n) => `${n}. maila`, gained: (x) => `+${x} esperientzia`, up: (n) => `${n}. mailara igo zara!`, q: { fuerza: 'Indarra', velocidad: 'Abiadura', agilidad: 'Arintasuna', precision: 'Zehaztasuna' } },
    repe: ['Errepikapenak', 'Tanto bakoitza beste plano batetik errepikatzen da, amaieran geldoan.'],
    cuatro: { name: 'Lau t\'erdi', rule: 'Lau t\'erdi: pilotak ezin du lau eta erdiko marratik haratago bote egin (lurreko marra da, 4 eta 5 artean). Sakeak 3ko eta 5eko marren artean egiten du bote.' },
    pairs: { label: 'Partida', single: 'Buruz buru', front: 'Binaka: aurrelari', back: 'Binaka: atzelari', four: 'Lau t\'erdi', frontName: 'aurrelaria', backName: 'atzelaria',
      how: (front) => front ? 'Aurrelari zara: aurrekoak zureak dira, 5. koadroraino, eta zuk ateratzen duzu. Zure atzelari lagunak atzekoak hartzen ditu.' : 'Atzelari zara: atzekoak zureak dira, 5. koadrotik aurrera. Zure aurrelari lagunak aurrekoak hartzen ditu eta berak ateratzen du.',
      rivals: (a, b) => `${a} eta ${b}: honela jokatzen dute`, loading: 'Prestatzen…', mateServe: 'Zure lagunak ateratzen du.', mateBall: 'Hori zure lagunarena da.', rivalServe: 'Aurkariak ateratzen du: zure atzelariak hartzen du.',
      energy: 'Korrika egiteak eta cortadek nekatzen dute: nekatzen bazara, utzi zure lagunari gehiago jokatzen; bera nekatzen bada, eskatu zuk pilota JO sakatuta mantenduz.',
      claim: 'Nirea!', rest: 'Atseden hartu: hau zure lagunak hartzen du.', mateTired: (hit) => `Zure laguna nekatuta dago: eskatu zuk pilota ${hit} sakatuta mantenduz.`,
      pointUs: 'Tantoa zuentzat', pointThem: (a, b) => `Tantoa ${a} eta ${b}rentzat` },
    finalCall: 'Tantoa eta partida!', finalSub: 'Pilotaleku osoa zutik, txaloka.',
    finalYou: (m) => `Irabazi duzu ${m}`, finalRival: (n, m) => `Irabazlea: ${n}, ${m}`, finalUs: (m) => `Irabazi duzue ${m}`, finalThem: (a, b, m) => `Irabazleak: ${a} eta ${b}, ${m}`, finalA: '-', matchPoint: 'Partidarako tantoa', matchPointSub: (n) => `${n}: tanto bat irabazteko.`, lastPoint: 'Azken tantoa',
    racha: { seguidos: (n) => `${n} tanto jarraian`, iguala: 'Partida berdindu du!', remonta: 'Buelta eman dio!', marcador: (n) => `${n} jarraian` },
    serveYou: 'Zuk ateratzen duzu', serveRival: (n) => `${n}k ateratzen du`,
    streak: (n, g) => `${n}/${g} jarraian`,
    ganaN: (n) => `${n} irabazle!`,
    win: 'Irabazi duzu!', lose: 'Ia-ia! Hurrengoan', rallyWin: 'Lortu duzu!',
    reto: { titulo: 'Erronkak', name: { peloteo: 'Pilotakada', diana: 'Itua', dejada: 'Dejadak' },
      como: { peloteo: 'Itzuli jarraian ahal dituzun guztiak. 3 bizitza dituzu.', diana: 'Jo frontiseko uztai horia. 10 pilota dituzu.', dejada: 'Bote egin dezala 2ko marra baino lehen. 10 pilota dituzu.' },
      hud: { peloteo: (v) => `Pilotakada · ${v} bizitza`, diana: (t, m) => `Itua · ${Math.min(t + 1, m)}/${m} pilota`, dejada: (t, m) => `Dejadak · ${Math.min(t + 1, m)}/${m} pilota` },
      ok: { diana: ['Itua!', 'Uztaian.'], dejada: ['Dejada!', '2ko marra baino lehen.'] },
      ko: { diana: ['Uztaitik kanpo', ''], dejada: ['Luzeegia', '2ko marra baino lehen egin behar du bote.'] },
      vida: ['Segida amaitu da', (v) => v ? `${v} bizitza geratzen zaizkizu.` : 'Ez zaizu bizitzarik geratzen.'],
      win: 'Erronka gainditua!', lose: 'Erronka ez da gainditu', mejor: (n) => `Zure markarik onena: ${n}`, estrellas: (n) => `3tik ${n} izar`, otra: 'Beste saiakera bat', cont: 'Erronketara itzuli',
      metas: 'Izarrak lortzeko', unidad: { peloteo: 'jarraian', diana: 'itu', dejada: 'dejada' }, lado: { peloteo: 'Bizitzak', otro: 'Pilota' } },
    result: (a, b) => `${a} – ${b}`,
    factsTitle: 'Ba al zenekien…?',
    est: { title: 'Estatistikak', pelotazos: 'Pilotakadak', hechos: 'Egindako tantoak', fallos: 'Hutsak', saque: 'Sakez', dejada: 'Dejadaz', aire: 'Airez', volea: 'Boleaz', rebote: 'Errebotez',
      largo: (n) => `Tantorik luzeena: ${n} pilotakada`, media: (m) => `Batez beste: ${m} tantoko`, vacio: (n) => `Hutsean jotakoak: ${n}`,
      clave: 'Une erabakigarria', mapa: 'Non jo zuen bakoitzak', frontis: 'Frontisa', rebote2: 'Errebotea',
      bar: { hechos: 'Egindako tantoak', fallos: 'Hutsak', saque: 'Sakea', dejada: 'Dejada', aire: 'Airean', volea: 'Bolea', rebote: 'Errebotea', pelotazos: 'Pilotakadak' },
      aros: Object.assign(['Zure tantoak', 'Zehaztasuna', 'Luzeena'], { tantosDe: (n) => `${n}ren tantoak` }),
      remate: { dejada: 'utziz amaitua', cortada: 'cortadaz amaitua', dosparedes: 'bi paretara amaitua', volea: 'boleaz amaitua', gancho: 'ganchoz amaitua' },
      desempate: (q, n, h, de, remate, otro) => de === 'fallo' ? `${n}-${n} zihoazela, tanto erabakigarria ${q}rentzat izan zen, huts baten ondoren. Hortik aurrera ez zuen partida askatu.`
        : de === 'saque' ? `${n}-${n} zihoazela, tanto erabakigarria ${q}rentzat izan zen, sake zuzen batez. Hortik aurrera ez zuen partida askatu.`
        : `${n}-${n} zihoazela, tanto erabakigarria ${q}rentzat izan zen: ${h} pilotakada${remate ? `, ${remate}` : ''}. Hortik aurrera ez zuen partida askatu.`,
      remontada: (q, a, b, c, d) => `${q} ${a}-${b} galtzen zihoan, eta azkenean ${c}-${d} amaitu zen partida.`,
      masLargo: (q, h, a, b) => `Tantorik luzeena: ${h} pilotakada (${a}-${b}). Irabazlea: ${q}.` },
    facts: [
      'Esku pilotan esku hutsez jokatzen da. Pilotariek atzamarrak tako eta esparatrapuz babesten dituzte.',
      'Txapa frontisaren beheko metalezko banda da. Pilota hor jotzen badu, beste soinu bat ateratzen du eta tantoa galtzen da.',
      'Kantxa 3,5 metroko koadroetan banatuta dago. Zenbakiak ez dira zoruan margotzen, ezkerreko paretan baizik: marra zuri bat eta zenbakia biribil baten barruan.',
      'Partidetan, kantariak euskaraz kantatzen du tanteoa, adibidez: «Bost eta lau, gorriak!».',
      'Nafarroako herri ia guztiek dute frontoia, askotan plazan, elizaren edo udaletxearen ondoan.',
      'Dejada kolpe leuna da, frontisetik gertu hiltzen dena: ukitu batek txaparen gainean uzten du; kargatzen baduzu, gorago jotzen du eta urrunago egiten du bote. Aurkaria atzean dagoenean harritzeko balio du.',
      'Bi paretako kolpea lehenik ezkerreko paretara doa, gero frontisera eta zeharka irteten da kantxara: oso zaila da itzultzea.',
      'Cortada kolpe indartsua da, frontisean txapatik gertu jotzen duena: zenbat eta gutxiago kargatu, orduan eta baxuago (azkar itzultzen da, baina txapa arriskatzen duzu); guztiz kargatuta frontisaren erdian jotzen du. Kargatzen ari zaren bitartean, marka hori batek frontisean non joko duen erakusten du.',
    ],
  },
};
/** (pelota/hud.js y game/townDeportes.js) La ronda de un campeonato, si es de las importantes (cuartos, semifinal o final), escrita para el rótulo grande; si no, '' */
export function rondaGrande(r, eu = false) {
  const t = String(r || '').trim();
  if (/^(la\s+)?final$|^finala$/i.test(t)) return eu ? 'Finala' : 'Final';
  if (/semifinal|finalerdi/i.test(t)) return eu ? 'Finalerdia' : 'Semifinal';
  if (/cuartos|laurden/i.test(t)) return eu ? 'Final-laurdenak' : 'Cuartos de final';
  return '';
}
