// Física de la pelota (sin dependencias): vuelo con gravedad y rozamiento, botes en el suelo,
// en el frontis y en la pared izquierda. Devuelve eventos para que el árbitro aplique las reglas.
import { COURT, PHYS } from './rules.js';
import { aguaEn } from './charcos.js';

const R = COURT.BALL_R;
// cómo es el frontón donde se juega: cuánto sale la pelota del frontis, cuánto bota en el suelo y cuánto corre al botar
// (1 = lo de siempre). Lo pone el partido al empezar (setFeel, con courtFeel de rules.js) y lo quita al acabar; la
// predicción de la IA usa la misma física, así que el rival también juega con el frontón como es
export const FEEL = { front: 1, floor: 1, run: 1, backH: 0, leftH: 0, tipo: 'izquierda', suelto: 0, charcos: null, agua: 0 };   // (suelto: el frontis suelto en la plaza, hasta qué x llega por la derecha; más allá no hay pared)
// el trinquete (tipo 'trinquete'): a la izquierda, la red de la galería del público, del suelo al borde del tejadillo
// (Y0), y el tejadillo, que sube hacia la pared del fondo de la galería (a FONDO metros); a la derecha, pared. Medidas de
// un trinquete de verdad (28,5 × 9,3 m, con el tejadillo a todo lo largo de la pared izquierda), en la cancha del juego
// (y desde el 15 de noviembre de 2026, con las medidas del reglamento: el autor, «así no es el trinquete, revisa bien».
// El tejadillo mide 1,30 m de ancho y va de 1,90 m en su borde, sobre la cancha, a 2,25 m en la pared: un 27 % de
// pendiente; antes, 2,2 m de ancho, de 2,35 a 3,27 m, como un tejado. PETO: el murete de la galería, bajo la red, y
// TAMBOR: el ancho del plano a 45° del rincón del frontis y la pared derecha, el «tambor» o «fraile», que cuenta como
// frontis y desvía la pelota hacia la izquierda)
// LINEA: la línea amarilla del borde de arriba de las paredes de los lados, donde empiezan los balcones (las fotos del de
// Elizondo): por encima, la pelota es mala, a la izquierda y a la derecha
export const TRINQ = { Y0: 1.9, FONDO: 1.3, PEND: 0.27, PETO: 0.95, TAMBOR: 0.46, LINEA: 8.4, SAQUE: 17.5 };   // (SAQUE: el saque, a pasar los 17,5 m; reglamento FNPV, art. 17 y 61)
const TAMBOR_A = TRINQ.TAMBOR / Math.SQRT2;   // (lo que se come del frontis y de la pared derecha)
// (backH y leftH: alto del rebote y de la pared izquierda; en el frontón cubierto llegan hasta el techo y la pelota no
// se sale: por encima de la raya sigue siendo mala, pero rebota en la pared)
export function setFeel(f = null) { FEEL.front = f?.front ?? 1; FEEL.floor = f?.floor ?? 1; FEEL.run = f?.run ?? 1; FEEL.backH = f?.backH || 0; FEEL.leftH = f?.leftH || 0; FEEL.tipo = f?.tipo || 'izquierda'; FEEL.linea = f?.linea || 0; FEEL.escalon = f?.escalon || 0; FEEL.suelto = f?.suelto || 0; FEEL.charcos = f?.charcos?.length ? f.charcos : null; FEEL.agua = FEEL.charcos ? f.agua ?? 1 : 0; }
/** La línea de los lados del trinquete, a esa distancia del frontis: por encima, mala. La del borde de arriba o la de su foto (court.js, th.lineaLado y th.escalon) */
export const lineaLado = (z) => (FEEL.linea && z >= FEEL.escalon ? FEEL.linea : TRINQ.LINEA);
export const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });

// (en un charco: conserva casi toda la velocidad que trae —en seco pierde un tercio al agarrarse al suelo— y sube un 40 % menos)
const CHARCO_CORRE = 0.93, CHARCO_ALTO = 0.4;
// (un solo array para los eventos de las simulaciones de los golpes: no crea uno nuevo en cada paso)
const _out = [];
// (LA CORTADA MUY FUERTE CAE ANTES —22 dic 2026; el autor: «los golpes van un poco flojos, sobre todo la cortada»—. Cuanto más rápida llega al
// frontis, más la baja el corte al salir: así se puede pegar a 55 m/s y sigue botando en el cuadro 4 o 5. Antes salía siempre algo hacia arriba y,
// para que no botara lejos, había que frenarla: a tope iba casi igual que a media carga. Hasta 30 m/s, como siempre)
const caeCorte = (vz) => Math.max(0, Math.min(2.2, (vz - 30) * 0.085));
export class Ball {
  constructor() { this.p = vec(0, 1, 10); this.v = vec(); this.spin = 0; }
  set(p, v) { this.p = { ...p }; this.v = { ...v }; this.over = false; this.fondo = false; this.paso = false; }
  clone() { const b = new Ball(); b.set(this.p, this.v); b.spin = this.spin; b.fondo = this.fondo; b.over = this.over; b.paso = this.paso; return b; }   // (over y fondo: ya ha pasado por encima de la pared izquierda o de la de atrás)
  // avanza dt (tiempo de juego) y devuelve los eventos ocurridos
  step(dt, out = []) {
    const { p, v } = this, { G, DRAG } = PHYS;
    v.y -= G * dt;
    const k = 1 - DRAG * dt; v.x *= k; v.y *= k; v.z *= k;
    p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
    // frontis
    // (EL FRONTIS SUELTO DE LA PLAZA —28 dic 2026—: por los lados no hay pared, y la que se va de lado sigue de largo; el juez la da por mala en el mismo
    // sitio. Antes había un muro inventado al lado, con el marcador; sin él, la pelota rebotaba en el aire)
    if (this.paso) { if (p.z < -7 && v.z < 0) { v.z *= -0.15; v.x *= 0.4; } }
    else if (p.z < R && v.z < 0) {
      out.push({ type: 'front', x: p.x, y: p.y, z: 0 });
      if (FEEL.suelto && (p.x > FEEL.suelto + R || (FEEL.tipo === 'plaza' && p.x < -COURT.W / 2 - 0.6 - R))) this.paso = true;
      else
      // cortada (spin 1): sale del frontis con más fuerza y rasa, casi sin subir ni bajar
      if (this.spin === 1) { const k0 = -v.z; p.z = R; v.z = -v.z * PHYS.CUT_E * FEEL.front; v.x *= PHYS.FRONT_FX; v.y = Math.max(0.6, Math.abs(v.y) * 0.25) - caeCorte(k0); }
      else { p.z = R; v.z = -v.z * PHYS.FRONT_E * FEEL.front; v.x *= PHYS.FRONT_FX; v.y *= PHYS.FRONT_F; }
    }
    const xe = -COURT.W / 2;
    if (FEEL.tipo === 'trinquete') {
      // la red de la galería: a ella es falta (el árbitro), y la pelota se queda muerta en ella
      if (p.x < xe + R && p.x > xe - 0.6 && v.x < 0 && p.y < TRINQ.Y0) { out.push({ type: 'red', x: xe, y: p.y, z: p.z }); p.x = xe + R; v.x = -v.x * 0.18; v.y *= 0.4; v.z *= 0.35; }
      // el tejadillo: rebota en su plano inclinado y cae rodando hacia la cancha (sigue viva)
      else if (p.x < xe && p.x > xe - TRINQ.FONDO) {
        const yr = TRINQ.Y0 + (xe - p.x) * TRINQ.PEND, nl = Math.hypot(TRINQ.PEND, 1), nx = TRINQ.PEND / nl, ny = 1 / nl, vn = v.x * nx + v.y * ny;
        if (p.y < yr + R && p.y > yr - 0.5 && vn < 0) { out.push({ type: 'teja', x: p.x, y: yr, z: p.z }); p.y = yr + R; v.x -= 1.5 * vn * nx; v.y -= 1.5 * vn * ny; v.z *= 0.8; v.x = Math.max(v.x, 0.8); }
      }
      // la pared del fondo de la galería, por encima del tejadillo (vale, como la izquierda de siempre)
      if (p.x < xe - TRINQ.FONDO + R && v.x < 0 && p.y > TRINQ.Y0) { out.push({ type: 'left', x: xe - TRINQ.FONDO, y: p.y, z: p.z }); p.x = xe - TRINQ.FONDO + R; v.x = -v.x * PHYS.WALL_E; v.z *= 0.97; }
      // la pared derecha
      if (p.x > -xe - R && v.x > 0 && p.z < COURT.REBOTE) { out.push({ type: 'right', x: -xe, y: p.y, z: p.z }); p.x = -xe - R; v.x = -v.x * PHYS.WALL_E; v.z *= 0.97; }
      // el tambor: el plano a 45° del rincón del frontis y la pared derecha. Cuenta como frontis (el árbitro), y la
      // pelota sale de él hacia la izquierda, pegada al frontis
      const dT = (-xe - p.x + p.z - TAMBOR_A) / Math.SQRT2, vT = (v.z - v.x) / Math.SQRT2;
      if (dT < R && vT < 0 && p.z < TAMBOR_A + R && p.x > -xe - TAMBOR_A - R) {
        out.push({ type: 'front', x: -xe - TAMBOR_A / 2, y: p.y, z: 0, tambor: true });
        const k = (1 + PHYS.FRONT_E * FEEL.front) * vT / Math.SQRT2; v.x += k; v.z -= k; v.y *= PHYS.FRONT_F;
        const e = (R - dT) / Math.SQRT2; p.x -= e; p.z += e;
      }
    }
    // pared izquierda (en la plaza libre no hay: la pelota sigue y el árbitro mira dónde bota)
    // (por encima de la pared no hay rebote: sale fuera, pero se avisa para el árbitro)
    else if (FEEL.tipo === 'plaza') { /* sin pared */ }
    else if (p.x < xe + R && v.x < 0 && p.z < COURT.L + 2 && p.y > (FEEL.leftH || COURT.LEFT_H)) { if (!this.over) { this.over = true; out.push({ type: 'left', x: xe, y: p.y, z: p.z, over: true }); } }
    // (Y LA QUE YA LA PASÓ POR ENCIMA NO VUELVE —26 dic 2026, auditoría—: como la de atrás, la pared izquierda era «todo lo que hay a su izquierda»; la pelota que salía
    // por encima volaba hasta 10 m fuera y, al bajar de la altura de la pared, aparecía de golpe pegada a ella y botaba otra vez hacia la cancha, con el tanto ya cantado.
    // tools/pelota-golpe-largo.mjs. __fondoTraga: como antes)
    else if (p.x < xe + R && v.x < 0 && p.z < COURT.L + 2 && (!this.over || globalThis.__fondoTraga)) {
      out.push({ type: 'left', x: xe, y: p.y, z: p.z });
      p.x = xe + R; v.x = -v.x * PHYS.WALL_E; v.z *= 0.97;
    }
    // el rebote: la pared de atrás, baja (por encima pasa y se pierde; en la plaza libre no hay)
    // (Y LA QUE PASA POR ENCIMA, SE HA IDO —26 dic 2026, auditoría—: la pared era «todo lo que hay detrás de los 36 m», no una pared: la pelota que la pasaba
    // por arriba, al bajar detrás —a 10 o 20 m de ella—, aparecía de golpe pegada a su cara y seguía viva. Con el golpe de antes del 22 de diciembre pasaba poco
    // y bajaba pronto; con la potencia de ahora, tu golpe a tope y bien dado con la palanca arriba del todo salía del frontis a 190 km/h, cruzaba el fondo a 20 o
    // 28 m de altura, y la cuenta que mira si la jugada es buena —mala(), en game.js— la daba por buena porque «acababa en el rebote». Ahora la pared solo
    // devuelve lo que le llega de frente y por debajo de su chapa; lo que la pasa por encima o por un lado se marca —fondo— y ya no la toca. Lo avisa una vez,
    // 'back' con over, como la pared izquierda. La prueba: tools/pelota-golpe-largo.mjs. __fondoTraga: como antes)
    if (FEEL.tipo !== 'plaza' && p.z > COURT.REBOTE - R && v.z > 0 && !this.fondo && !(p.y < (FEEL.backH || COURT.REBOTE_H) && p.x > -COURT.W / 2 - (FEEL.tipo === 'trinquete' ? TRINQ.FONDO : 0.6) && p.x < COURT.W / 2 + 0.3) && !globalThis.__fondoTraga) { this.fondo = true; out.push({ type: 'back', x: p.x, y: p.y, z: COURT.REBOTE, over: true }); }
    if (FEEL.tipo !== 'plaza' && p.z > COURT.REBOTE - R && v.z > 0 && !this.fondo && p.y < (FEEL.backH || COURT.REBOTE_H) && p.x > -COURT.W / 2 - (FEEL.tipo === 'trinquete' ? TRINQ.FONDO : 0.6) && p.x < COURT.W / 2 + 0.3) {
      out.push({ type: 'back', x: p.x, y: p.y, z: COURT.REBOTE });
      p.z = COURT.REBOTE - R; v.z = -v.z * PHYS.BACK_E; v.x *= 0.9;
      // (la pelota que llega baja al rebote, botada, trepa un poco por él con el efecto que lleva y sale algo alta: antes
      // volvía a ras de suelo y botaba otra vez a un metro de la pared, y no había ni un cuarto de segundo para jugarla.
      // El autor, 19 de noviembre de 2026: «que se pueda golpear si la pelota rebota en la pared de atrás y seguir jugando»)
      if (p.y < PHYS.BACK_UP_H && v.y < PHYS.BACK_UP) v.y = PHYS.BACK_UP * (1 - 0.5 * p.y / PHYS.BACK_UP_H) + Math.max(0, v.y) * 0.5;
    }
    // suelo
    if (p.y < R && v.y < 0) {
      const moja = FEEL.charcos ? aguaEn(FEEL.charcos, p.x, p.z, FEEL.agua) : 0;   // (el charco: charcos.js)
      out.push({ type: 'floor', x: p.x, y: 0, z: p.z, vy: v.y, charco: moja });
      p.y = R;
      // rebote: un golpe fuerte (llega a 10 m/s o más) bota lo de siempre; una pelota que llega despacio (la dejada, el
      // segundo bote) rebota algo más en proporción, como el cuero de verdad, y no se queda pegada al suelo
      const soft = this.spin === 1 ? 0 : Math.max(0, Math.min(1, (10 - Math.abs(v.y)) / 5)) * PHYS.FLOOR_SOFT;   // (la cortada, siempre algo más baja)
      if (Math.abs(v.y) < 0.4) v.y = 0; else v.y = -v.y * ((this.spin === 1 ? PHYS.CUT_FLOOR_E : PHYS.FLOOR_E) + soft) * FEEL.floor * (1 - CHARCO_ALTO * moja);
      const f = Math.min(0.95, (this.spin === 1 ? PHYS.CUT_FLOOR_F : PHYS.FLOOR_F) * FEEL.run), r = f + (CHARCO_CORRE - f) * moja; v.x *= r; v.z *= r;   // la cortada bota bajo y corre; en el agua no agarra: no se frena
    }
    return out;
  }
}

// EL VUELO, DE UN SALTO (28 dic 2026; el autor: «el juego tiene que ir súper fluido»). Para elegir un golpe el juego prueba decenas de trayectorias —un dos paredes,
// más de cien— y cada una iba paso a paso, a 120 por segundo: de 4 a 16 ms de golpe, un fotograma perdido. Pero entre pared y pared la pelota va sola por el aire, y
// dónde está tras n pasos sale de una cuenta: con k = 1 − rozamiento·dt, la velocidad es kⁿ·v y lo recorrido, dt·v·(k + k² + … + kⁿ); la gravedad, igual. vuela()
// la adelanta hasta justo antes de tocar algo —o los pasos que se le digan— y devuelve cuántos; el paso que toca lo da step(), como siempre: mismas paredes, mismos
// botes, mismo resultado (tools/vuelo-fijo.mjs lo compara). Solo con pared izquierda: en el trinquete y en la plaza, paso a paso
const DT = 1 / 120, PASOS = 760, K1 = new Float64Array(PASOS), S1 = new Float64Array(PASOS), S2 = new Float64Array(PASOS); let kDe = -1;
const tablas = () => { kDe = PHYS.DRAG; const k = 1 - PHYS.DRAG * DT; K1[0] = 1; S1[0] = S2[0] = 0; for (let i = 1; i < PASOS; i++) { K1[i] = K1[i - 1] * k; S1[i] = S1[i - 1] + K1[i]; S2[i] = S2[i - 1] + S1[i]; } };
// (el último paso, de 0 a n, en el que la suma no pasa de lim)
const hasta = (lim, n) => { if (S1[n] <= lim) return n; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (S1[m] <= lim) a = m; else b = m; } return a; };
export function vuela(b, max) {
  if (FEEL.tipo !== 'izquierda' || max < 2 || globalThis.__pasoAPaso) return 0;
  if (kDe !== PHYS.DRAG) tablas();
  const { p, v } = b, e = 1e-7; let n = Math.min(max, PASOS - 1);
  if (v.z < 0) n = hasta((p.z - R - e) / (-v.z * DT), n); else if (v.z > 0 && !b.fondo) n = hasta((COURT.REBOTE - R - e - p.z) / (v.z * DT), n);
  if (v.x < 0 && !b.over && n > 0) n = hasta((p.x - R - e + COURT.W / 2) / (-v.x * DT), n);
  if (n < 1) return 0;
  const gd = PHYS.G * DT, y = (i) => p.y + DT * (v.y * S1[i] - gd * S2[i]);
  if (y(1) < R + e) return 0;
  if (y(n) < R + e) { let a = 1, c = n; while (c - a > 1) { const m = (a + c) >> 1; if (y(m) >= R + e) a = m; else c = m; } n = a; }
  p.y = y(n); p.x += DT * v.x * S1[n]; p.z += DT * v.z * S1[n]; v.x *= K1[n]; v.z *= K1[n]; v.y = v.y * K1[n] - gd * S1[n];
  return n;
}
// (los momentos de cada paso y cuántos caben en cuatro segundos, sumando de uno en uno como hacía el bucle)
const TT = []; for (let t = 0; t < 4; t += DT) TT.push(t);

// Simula hacia delante y devuelve muestras y eventos, sin tocar la pelota real
export function predict(ball, T = 3.2, dt = 1 / 120, alreadyFront = false) {
  const b = ball.clone(), samples = [], events = [];
  let bouncesAfterFront = 0, front = alreadyFront;
  for (let t = 0; t < T; t += dt) {
    const ev = b.step(dt, []);
    for (const e of ev) {
      e.t = t;
      if (e.type === 'front') front = true;
      if (e.type === 'floor' && front) { bouncesAfterFront++; e.n = bouncesAfterFront; }
      events.push(e);
    }
    samples.push({ t, x: b.p.x, y: b.p.y, z: b.p.z, front, bounces: bouncesAfterFront, sp: Math.hypot(b.v.x, b.v.y, b.v.z) });
    if (bouncesAfterFront >= 2 && t > 0.2) break;
  }
  return { samples, events };
}

// Velocidad para que la pelota salga de p y dé en el frontis en (tx, ty) tras T segundos
export function aimVelocity(p, tx, ty, T) {
  const G = PHYS.G;
  // compensación aproximada del rozamiento
  const k = 1 + PHYS.DRAG * T * 0.5;
  return vec((tx - p.x) / T * k, ((ty - p.y) + 0.5 * G * T * T) / T * k, (0 - p.z) / T * k);
}

// Velocidad para que la pelota salga de p y pase por el punto t (en el aire) tras T segundos
export function aimVelocityTo(p, t, T) {
  const G = PHYS.G, k = 1 + PHYS.DRAG * T * 0.5;
  return vec((t.x - p.x) / T * k, ((t.y - p.y) + 0.5 * G * T * T) / T * k, (t.z - p.z) / T * k);
}

// Golpe a dos paredes: primero a la pared izquierda, luego al frontis (por encima de la chapa) y sale cruzado a la
// cancha (twoWallsTo, más abajo).
// (el recorrido de una dos paredes: pared izquierda, frontis sin botar antes y el bote. Solo lo que hace falta y parando
// en cuanto se sabe: null si toca el frontis antes que la pared, si bota antes del frontis o si no llega a botar)
// (vale: ¿sirve esa altura en el frontis? Si no, no hace falta saber dónde bota)
function twoWallsPath(p, v, spin = 0, vale = null) {
  const b = new Ball(); b.set(p, v); b.spin = spin; let left = false, front = null;
  for (let i = 0; i < TT.length; i++) {
    i += vuela(b, TT.length - 1 - i); _out.length = 0; b.step(DT, _out);
    for (const e of _out) {
      e.t = TT[i];
      if (e.type === 'left') left = true;
      else if (e.type === 'front') { if (!front) { if (!left || (vale && !vale(e.y))) return null; front = e; } }
      else if (e.type === 'floor') { if (!front) return null; e.n = 1; return { front, land: e }; }
    }
  }
  return null;
}
// Primer bote tras el frontis para un golpe dado
// Dónde toca primero el frontis y dónde bota después (y si antes da en el rebote o bota antes del frontis). Es lo que más
// se calcula al golpear (el golpe prueba decenas de trayectorias), así que no guarda el recorrido como predict(): solo
// los eventos que hacen falta, y para en cuanto bota tras el frontis. Mismo resultado, mucho menos trabajo y memoria
// (antes cada golpe costaba de 1 a 12 ms; en el móvil, algún fotograma perdido al golpear)
// (spin: el de la cortada, que sale del frontis de otra manera; left: si entre el frontis y el bote toca la pared izquierda)
export function landingOf(p, v, spin = 0) {
  const b = new Ball(); b.set(p, v); b.spin = spin;
  let front = null, land = null, floorBefore = null, back = null, left = null;
  for (let i = 0; i < TT.length; i++) {
    i += vuela(b, TT.length - 1 - i); _out.length = 0; b.step(DT, _out);
    for (const e of _out) {
      e.t = TT[i];
      if (e.type === 'front') front ||= e;
      else if (e.type === 'floor') { if (front) { if (!land) { e.n = 1; land = e; } } else floorBefore ||= e; }
      else if (e.type === 'back') { if (!e.over) back ||= e; }   // (over: ha pasado por encima de la pared de atrás; no la ha tocado)
      else if (e.type === 'left' && front && !land) left ||= e;
    }
    if (land) break;
  }
  return { front, land, floorBefore, left, back: back && (!land || back.t < land.t) ? back : null };
}

// Dos paredes hacia un bote concreto (target {x, z}): el punto de la pared izquierda, la altura y, si hace falta, algo
// menos de velocidad con los que el primer bote cae más cerca de ahí. Busca por toda la pared, de cerca del frontis a la
// altura del pelotari, en dos pasadas: una gruesa y otra fina alrededor de la mejor. Así sale desde cualquier sitio de la
// cancha y se puede dirigir: antes solveTwoWalls miraba solo unos pocos puntos de la pared y, desde la derecha o con el
// joystick a medias, no encontraba ninguno y salía otro golpe; y cuando salía, botaba casi siempre en el ancho
// opts.low: cuánto se premia que pegue bajo en el frontis (la cortada a dos paredes, rasa y cerca de la chapa);
// opts.maxFront: lo más alto que puede pegar en el frontis; opts.spin: el de la cortada (sale del frontis de otra manera)
export function twoWallsTo(p, speed, target, opts = {}) {
  const low = opts.low || 0, maxFront = opts.maxFront ?? COURT.FRONT_TOP - 0.3, minFront = opts.minFront ?? COURT.CHAPA + 0.35, xw = -COURT.W / 2 + R, spin = opts.spin || 0;   // (minFront: lo más bajo en el frontis; a ras de chapa, la dos paredes rasa)
  let best = null;
  // (y la que, por pegar alta, ya no puede ganar a la mejor aunque botara justo donde se pide)
  const vale = (y) => y >= minFront && y <= maxFront && !(best && -low * (y - COURT.CHAPA) * 0.4 <= best.score);
  const prueba = (fz, yw, sp) => {
    const zw = Math.max(1.2, p.z * fz), d = Math.hypot(xw - p.x, zw - p.z); if (d < 1 || yw < 0.6) return;
    const v = aimVelocityTo(p, { x: xw, y: yw, z: zw }, Math.max(0.1, d / sp));
    const r = twoWallsPath(p, v, spin, vale); if (!r) return;
    const F = r.front, land = r.land; if (F.y < minFront || F.y > maxFront) return;
    if (land.x > COURT.W / 2 - 0.3 || land.z > COURT.L - 1 || land.z < 4) return;
    const score = -Math.hypot(land.x - target.x, (land.z - target.z) * 0.7) - low * (F.y - COURT.CHAPA) * 0.4;
    if (!best || score > best.score) best = { score, v, land, front: F, wall: { x: xw, y: yw, z: zw }, fz, yw, sp };
  };
  for (const sp of [speed, speed * 0.88, speed * 0.76]) {
    for (let fz = 0.15; fz < 0.95; fz += 0.13) for (let yw = 1; yw <= 6.5; yw += 0.5) prueba(fz, yw, sp);
    if (best) break;
  }
  if (!best) return null;
  const { fz, yw, sp } = best;
  for (let a = -0.06; a < 0.07; a += 0.03) for (let b = -0.25; b < 0.3; b += 0.125) if (Math.abs(a) > 1e-6 || Math.abs(b) > 1e-6) prueba(fz + a, yw + b, sp);
  return best;
}

// Busca la altura en el frontis (ty) para que el primer bote caiga cerca de landZ
export function solveShot(p, tx, landZ, speed, tyMin = COURT.CHAPA + 0.25, tyMax = 8.6) {
  const T = Math.max(0.25, p.z / speed);
  let lo = tyMin, hi = tyMax, best = null;
  for (let i = 0; i < 14; i++) {
    const ty = (lo + hi) / 2, v = aimVelocity(p, tx, ty, T);
    const r = landingOf(p, v);
    // (si da en el rebote, la pared de atrás, antes de botar, es que va demasiado larga: así se busca más bajo en el
    // frontis. Antes los golpes muy rápidos acababan arriba del todo y la pelota pasaba por encima del rebote, fuera)
    const backFirst = r.back;
    const z = r.land && !backFirst ? r.land.z : 99;
    best = { ty, v, land: backFirst ? null : r.land, left: r.left };
    // más alto en el frontis → bote más lejano
    if (z < landZ) lo = ty; else hi = ty;
  }
  return best;
}
