// EL PARTIDO, EN DOS PANTALLAS A LA VEZ (28 dic 2026; el autor: «prueba lo del partido online contra un amigo»). Uno de los dos —el que invita— lleva el partido de verdad:
// en su dispositivo corren la pelota, los tantos y las reglas (pelota/game.js, con dos: true). El otro —el invitado— tiene un ESPEJO: su partido no calcula nada, repite lo que
// le llega, con los lados cambiados para que cada uno se vea a sí mismo como «tú» —de azul el que invita, de colorado el invitado, en las dos pantallas—. Así no hay dos
// partidos que se puedan separar, ni nadie puede hacerse trampas a sí mismo con los tantos.
// Este archivo no sabe nada de la red (conexion.js) ni de la pantalla (partidoOnline.js): solo de la foto del partido, de lo que cambia de una a otra y de cómo se repite. Lo
// comprueba, sin navegador, tools/online-espejo.mjs: el mismo partido, con retraso, paquetes perdidos y desordenados.

// Lo que se manda de cada foto: del partido, estos campos; de cada pelotari y de la pelota, todos. Lo demás es de cada pantalla (quién camina todavía hacia su sitio, el pase…)
const CAMPOS = ['clock', 'tempo', 'phase', 'phaseT', 'server', 'score', 'descansos', 'pedido', 'descanso', 'streak', 'best', 'rally', 'serveTries', 'runUp', 'runT', 'saque', 'saquePend', 'listoT', 'enManoT', 'lee', 'bolaX0',
  'prepBounces', 'planSaque', 'tarde', 'ultimo', 'ultK', 'pasas', 'repite', 'finalPoint', 'pausaTanto', 'mando', 'mando2', 'aimVivo', 'aimVivo2', 'lastDescanso', 'cortoRacha', 'emo', 'misGolpes'];
// (de cada pelotari, lo que cambia seguido: entre foto y foto se pasa de una a otra poco a poco; lo demás —el golpe pedido, el gesto— cambia de golpe, a su hora)
const SUAVE = new Set(['x', 'z', 'vx', 'vz', 'speed', 'en', 'ritmo', 'inercia', 'tiredness']);
const GIRO = new Set(['face']);
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const copia = (v) => (typeof v === 'number' ? (Number.isFinite(v) ? r4(v) : null) : v === undefined || typeof v === 'function' ? null : v && typeof v === 'object' ? Array.isArray(v) ? v.map(copia) : Object.fromEntries(Object.entries(v).filter(([k, x]) => x !== undefined && typeof x !== 'function' && !k.startsWith('__')).map(([k, x]) => [k, copia(x)])) : v);

/** La foto del partido: un diccionario plano, «campo» → valor (los de los pelotaris, «y.x», «r.x»; los de la pelota, «b.…») */
export function foto(g, extra = null) {
  const f = {};
  for (const k of CAMPOS) f[k] = copia(g[k]);
  for (const [id, c] of [['you', 'y'], ['rival', 'r']]) for (const k in g.players[id]) if (k !== 'id') f[`${c}.${k}`] = copia(g.players[id][k]);
  const b = g.ball; f['b.p'] = [r4(b.p.x), r4(b.p.y), r4(b.p.z)]; f['b.v'] = [r4(b.v.x), r4(b.v.y), r4(b.v.z)]; f['b.spin'] = r4(b.spin || 0); f['b.over'] = b.over ?? null; f['b.fondo'] = b.fondo ?? null;
  if (extra) for (const k in extra) f['m.' + k] = copia(extra[k]);
  return f;
}

// EL CAMBIO DE LADOS: lo que para el que invita es «rival», para el invitado es «tú». Vale para los valores (server, turn, winner, who…) y para las claves ({ you, rival })
const OTRO = { you: 'rival', rival: 'you' };
export function cambia(v) {
  if (typeof v === 'string') return OTRO[v] || v; if (!v || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(cambia);
  const o = {}; for (const k in v) o[OTRO[k] || k] = cambia(v[k]); return o;
}
const PAR = { mando: 'mando2', mando2: 'mando', aimVivo: 'aimVivo2', aimVivo2: 'aimVivo' };
const clave2 = (k) => (k.startsWith('y.') ? 'r.' + k.slice(2) : k.startsWith('r.') ? 'y.' + k.slice(2) : PAR[k] || k);

/** El que invita: de cada foto manda solo lo que ha cambiado desde la última que el otro dice que tiene, y los sucesos (golpe, bote, tanto…) hasta que dice que le han
 *  llegado. Así un paquete perdido no se nota: lo suyo va también en el siguiente, y no hay que esperar a que nadie lo repita. */
export class Emisor {
  constructor() { this.n = 0; this.ult = {}; this.vers = {}; this.sucesos = []; this.ns = 0; this.visto = 0; this.vistoS = 0; }
  suceso(e, clock) { this.sucesos.push([++this.ns, r4(clock), copia(e)]); }
  /** El otro tiene ya la foto n y los sucesos hasta s */
  tiene(n, s) { if (n > this.visto) this.visto = n; if (s > this.vistoS) { this.vistoS = s; while (this.sucesos.length && this.sucesos[0][0] <= s) this.sucesos.shift(); } }
  paquete(f) {
    const n = ++this.n, d = {};
    for (const k in f) { const v = f[k], j = typeof v === 'object' && v ? JSON.stringify(v) : v; if (!(k in this.ult) || this.ult[k] !== j) { this.ult[k] = j; this.vers[k] = n; } if (this.vers[k] > this.visto) d[k] = v; }
    // (un campo que ha dejado de estar en la foto: se manda vacío)
    for (const k in this.ult) if (!(k in f) && this.ult[k] !== null) { this.ult[k] = null; this.vers[k] = n; } for (const k in this.ult) if (this.ult[k] === null && !(k in f) && this.vers[k] > this.visto) d[k] = null;
    return { t: 'f', n, d, s: this.sucesos.slice(0, 40) };
  }
  /** Otra partida: los sucesos de la anterior, fuera */
  vacia() { this.sucesos = []; this.vistoS = this.ns; }
}

/** El invitado: guarda lo que llega, lo pone en orden y lo repite con un pequeño retraso, el justo para que la red no se note.
 *  Se repite por la HORA del que invita (h, en segundos: cuándo hizo cada foto), no por el reloj del juego: así la cámara lenta de un golpe, el instante quieto de un pelotazo a
 *  tope o una pausa salen aquí igual y duran lo mismo. */
export class Receptor {
  constructor({ retraso = 0.07 } = {}) { this.f = {}; this.n = 0; this.ns = 0; this.cola = []; this.sucesos = []; this.th = null; this.t = 0; this.retraso = retraso; this.llegadas = []; }
  /** Llega un paquete (ahora: el reloj de aquí, en segundos; p.h, el de allí, en ms). Los atrasados se tiran: lo suyo iba también en el que ya ha llegado */
  llega(p, ahora) {
    for (const s of p.s || []) if (s[0] > this.ns) { this.ns = s[0]; this.sucesos.push({ t: s[1], e: cambia(s[2]) }); }
    if (p.n <= this.n) return false;
    this.n = p.n; for (const k in p.d) this.f[clave2(k)] = k.startsWith('b.') ? p.d[k] : cambia(p.d[k]);
    const h = p.h / 1000; this.cola.push({ h, f: { ...this.f } }); if (this.cola.length > 240) this.cola.shift();
    // (cuánto se retrasa la red de más, unas veces y otras: el retraso con que se repite se ajusta solo, entre 5 y 25 centésimas)
    this.llegadas.push(ahora - h); if (this.llegadas.length > 90) this.llegadas.shift();
    if (this.llegadas.length > 20 && p.n % 15 === 0) { const L = [...this.llegadas].sort((a, b) => a - b), var95 = L[Math.floor(L.length * 0.95)] - L[0]; this.retraso += (Math.min(0.25, Math.max(0.05, var95 + 0.035)) - this.retraso) * 0.35; }
    return true;
  }
  /** Otra partida: lo que quedaba por repetir de la anterior, fuera (lo que ya se sabe de la foto se queda: los paquetes traen solo lo que cambia) */
  vacia() { this.cola = []; this.sucesos = []; this.th = null; this.t = 0; }
  /** Adelanta dt el reloj del espejo y devuelve { f, sucesos }: la foto de ese momento y lo que ha pasado desde la vez anterior. null si aún no hay nada */
  paso(dt) {
    const C = this.cola; if (!C.length) return null; const fin = C[C.length - 1].h, quiere = fin - this.retraso;
    if (this.th == null) this.th = quiere;
    else {
      // (el reloj de aquí corre como el del otro; si se va separando, se corrige sin que se vea, poco a poco; si se ha ido del todo, de un salto)
      const dif = quiere - this.th; if (Math.abs(dif) > 0.8) this.th = quiere; else this.th += dt * (1 + Math.max(-0.35, Math.min(0.35, (dif - dt) * 2.5)));
      this.th = Math.min(this.th, fin); if (this.th < C[0].h) this.th = C[0].h;
    }
    while (C.length > 2 && C[1].h <= this.th) C.shift();
    const A = C[0], B = C.length > 1 ? C[1] : null, sucesos = []; let q = B && B.h > A.h ? Math.max(0, Math.min(1, (this.th - A.h) / (B.h - A.h))) : 0; if (B && this.th >= B.h) q = 1;
    const f = entre(A.f, B?.f, q); this.t = f.clock;
    while (this.sucesos.length && this.sucesos[0].t <= this.t + 1e-4) sucesos.push(this.sucesos.shift().e);
    return { f, sucesos };
  }
}
const mez = (a, b, q) => a + (b - a) * q;
/** La foto entre dos: lo que se mueve, poco a poco; lo demás, lo de la primera hasta que toca la segunda */
function entre(A, B, q) {
  if (!B || q <= 0) return A; if (q >= 1) return B; const F = { ...A }; F.clock = mez(A.clock, B.clock, q);
  // (la hora de la fase y la del gesto corren con el reloj, si la fase y el gesto son los mismos en las dos)
  if (A.phase === B.phase && B.phaseT >= A.phaseT) F.phaseT = mez(A.phaseT, B.phaseT, q);
  for (const c of ['y.', 'r.']) {
    if (Math.hypot(B[c + 'x'] - A[c + 'x'], B[c + 'z'] - A[c + 'z']) > Math.max(1.2, 9 * (B.clock - A.clock))) continue;   // (recolocado para el saque: de un salto, a su hora. Más de lo que se puede correr en ese rato: con varios paquetes perdidos seguidos, a la carrera se hace más de 1,2 m)
    for (const k of SUAVE) { const a = A[c + k], b = B[c + k]; if (typeof a === 'number' && typeof b === 'number') F[c + k] = mez(a, b, q); }
    for (const k of GIRO) { const a = A[c + k], b = B[c + k]; if (typeof a === 'number' && typeof b === 'number') { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; F[c + k] = a + d * q; } }
    for (const k of ['actT', 'swing', 'cool', 'swingT']) { const a = A[c + k], b = B[c + k]; if (typeof a === 'number' && typeof b === 'number' && Math.abs(b - a) < 0.12 && A[c + 'act'] === B[c + 'act']) F[c + k] = mez(a, b, q); }
  }
  const p = A['b.p'], r = B['b.p'], v = A['b.v'], w = B['b.v'];
  if (p && r) { const T = (B.clock - A.clock) * (A.tempo || 1), P = pelota(p, v, r, w, T, q); if (P) { F['b.p'] = P.p; F['b.v'] = P.v; } }
  return F;
}
/** La pelota entre dos fotos (T, lo que pasa entre ellas en el tiempo de la pelota). Volando, la curva que pasa por las dos con la velocidad que llevaba en cada una. Si entre
 *  medias ha botado o la han golpeado —la velocidad ya es otra—, se busca dónde: el punto al que llega desde la primera y del que sale la segunda. En línea recta de una a otra,
 *  con un paquete perdido, la pelota botaba en el aire. */
function pelota(p, v, r, w, T, q) {
  const lejos = Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]); if (T <= 0 || T > 0.6) return null; const t = T * q, G = 9.8;
  const cambio = Math.hypot(w[0] - v[0], w[1] - v[1] + G * T, w[2] - v[2]);
  if (cambio < 2 + G * T * 0.3) { if (lejos > 2 + Math.hypot(...v) * T * 1.6) return null;
    const a = 2 * q ** 3 - 3 * q * q + 1, b = q ** 3 - 2 * q * q + q, c = 3 * q * q - 2 * q ** 3, d = q ** 3 - q * q; return { p: p.map((x, i) => a * x + b * T * v[i] + c * r[i] + d * T * w[i]), v: v.map((x, i) => mez(x, w[i], q)) }; }
  // (el momento del bote: con la gravedad fuera de la cuenta, el que deja más cerca los dos caminos)
  const ida = (s) => [p[0] + v[0] * s, p[1] + v[1] * s - G * s * s / 2, p[2] + v[2] * s], viene = (s) => { const u = T - s; return [r[0] - w[0] * u, r[1] - w[1] * u - G * u * u / 2, r[2] - w[2] * u]; };
  let m = 0, dm = Infinity; for (let i = 0; i <= 16; i++) { const s = T * i / 16, a = ida(s), b = viene(s), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < dm) { dm = d; m = s; } }
  if (dm > 1.5) return null;   // (recolocada para el saque, o en la mano: de un salto, a su hora)
  // (lo que falte para que los dos caminos se junten, repartido: sin salto en el bote)
  const a = ida(m), b = viene(m), c = a.map((x, i) => (x + b[i]) / 2);
  if (t <= m) { const k = m > 0 ? t / m : 1, P = ida(t); return { p: P.map((x, i) => x + (c[i] - a[i]) * k), v }; }
  const k = T > m ? (T - t) / (T - m) : 0, P = viene(t); return { p: P.map((x, i) => x + (c[i] - b[i]) * k), v: w };
}
/** La foto, puesta en el partido del espejo (un PelotaGame que no se mueve solo) */
export function pon(g, f) {
  for (const k in f) {
    const v = f[k], c = k[0], m = k.slice(2);
    if (k[1] !== '.') { if (k === 'score' || k === 'descansos' || k === 'pedido') { if (v) Object.assign(g[k], v); } else g[k] = v; }
    else if (c === 'y') g.players.you[m] = v; else if (c === 'r') g.players.rival[m] = v;
    else if (c === 'b') { const b = g.ball; if (m === 'p' || m === 'v') { b[m].x = v[0]; b[m].y = v[1]; b[m].z = v[2]; } else b[m] = m === 'spin' ? v || 0 : v ?? undefined; }
  }
}
