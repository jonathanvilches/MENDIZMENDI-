// LA LECTURA DEL PARTIDO (sin gráficos). El autor, 29 dic 2026: «lo que dice el botillero la mayoría de las veces no tiene nada que ver con el juego que estamos haciendo…
// el botillero debe leer el juego y ver qué debemos mejorar o cambiar de nuestro juego, de táctica o de estrategia para ganar el partido». Antes elegía entre frases de
// siempre: la ficha del rival, ideas sueltas y, del último tanto, con qué se había hecho, aunque fuera la primera vez. Ahora mira el partido entero, golpe a golpe
// (game.js, leido): cómo pierdes los tantos y dónde estabas, con qué los ganas y cuántas veces lo intentas, dónde te espera el rival, con qué lado devuelve peor, si te
// convienen los tantos largos, tu saque y las fuerzas. De ahí salen los «hallazgos», cada uno con sus números; lo que no está en el partido, no lo dice.
// Las palabras, en data/botilleroFrases.js (LECTURA); quién las dice y cuándo, botilleroDice.js. Todo lo que dice lo comprueba tools/pelota-botillero.mjs
import { COURT } from './rules.js';
import { DUELE } from './manos.js';

const media = (a) => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
/** El cuadro de un sitio de la cancha (z: metros desde el frontis): del 1 al 10 */
export const cuadro = (z) => Math.max(1, Math.min(10, Math.ceil(z / COURT.CUADRO)));
/** La zona de un sitio a lo ancho (la misma cuenta que la cabeza del rival: cabeza.js, tuGolpe) */
export const zona = (x) => x == null ? '' : x > 2.2 ? 'ancho' : x < -2.2 ? 'pared' : 'medio';
const FALLO = { chapa: 'chapa', alta: 'alta', pared: 'alta', largo: 'larga', cuatro: 'cuatro', fuera: 'fuera', lado: 'fuera', ladoIzq: 'fuera', corta: 'floja', red: 'floja', falta: 'saqueMal', pasa: 'saqueMal', falta45: 'saqueMal', pasa45: 'saqueMal' };
const NOMBRE = new Set(['dejada', 'cortada', 'gancho', 'dosparedes']);

/** Cómo se ha acabado un tanto (game.js, leido): { gana, fallo (true si lo ha perdido quien golpeó), c (con qué o en qué), g (el último golpe) }. c, si no es fallo: 'saque',
 *  'dejada', 'cortada', 'gancho', 'dosparedes', 'aire', 'atras' (bota muy detrás del otro), 'lado' (muy a un lado) o 'piernas' */
export function comoAcaba(p) {
  const g = p.g[p.g.length - 1] || null;
  if (p.call !== 'bote') return { gana: p.w, fallo: true, c: FALLO[p.call] || 'otro', g };
  if (!g) return { gana: p.w, fallo: false, c: 'piernas', g };
  if (g.k === 'saque' || NOMBRE.has(g.k)) return { gana: p.w, fallo: false, c: g.k, g };
  if (g.aire) return { gana: p.w, fallo: false, c: 'aire', g };
  const dx = g.bx == null ? 0 : Math.abs(g.bx - g.ox), dz = g.bz == null ? 0 : g.bz - g.oz;
  return { gana: p.w, fallo: false, c: dz > 3.5 && dz > dx ? 'atras' : dx > 3 ? 'lado' : 'piernas', g };
}

/** La lectura: de qué va el partido hasta ahora. P: los tantos (game.js, leido); en: { you, rival }, la energía; descansos, los que te quedan; cuatro: si es el Cuatro y
 *  Medio; manos: las tuyas (manos.js); pairs: por parejas (entonces no dice nada de dónde estás: la pelota puede ser de tu compañero). Devuelve { n, you, rival, tantos: [comoAcaba…], hallazgos:
 *  [{ id, tipo: 'mal' | 'bien' | 'idea', n, de, c (el cuadro), peso }…] }, de más a menos peso */
export function lee(P = [], { en = {}, descansos = 0, cuatro = false, pairs = false, manos = null } = {}) {
  const T = P.map(comoAcaba), N = T.length, H = [], pon = (id, tipo, peso, d = {}) => { if (peso > 0) H.push({ id, tipo, peso: Math.round(peso * 100) / 100, ...d }); };
  const mios = T.filter(t => t.gana === 'you'), suyos = T.filter(t => t.gana !== 'you'), dif = mios.length - suyos.length;
  // (lo de ahora pesa más que lo de hace diez tantos)
  const reciente = (f) => T.reduce((s, t, i) => s + (f(t) ? Math.pow(0.9, N - 1 - i) : 0), 0);
  const golpes = P.flatMap((p, i) => p.g.map((g, j) => ({ ...g, i, j }))), misG = golpes.filter(g => g.s === 'you'), susG = golpes.filter(g => g.s === 'rival');
  // ---- 1) cómo pierdes los tantos
  const cuenta = (L, f) => { const m = {}; for (const t of L) if (f(t)) (m[t.c] ||= []).push(t); return m; };
  const meGana = cuenta(suyos, t => !t.fallo), fallo = cuenta(suyos, t => t.fallo);
  for (const [c, L] of Object.entries(meGana)) { if (L.length < 2) continue;
    // (dónde estabas cuando dio él el golpe: el cuadro, si casi siempre era parecido)
    const zs = L.map(t => t.g?.oz).filter(z => z > 0), z = media(zs), junto = !pairs && zs.length === L.length && Math.max(...zs) - Math.min(...zs) < 8;
    const atras = junto && z > 15, delante = junto && z < 13;
    pon(c, 'mal', reciente(t => t.gana !== 'you' && !t.fallo && t.c === c), { n: L.length, de: suyos.length, ...((c === 'dejada' || c === 'cortada') && atras ? { c: cuadro(z), donde: 'atras' } : c === 'atras' && delante ? { c: cuadro(z), donde: 'delante' } : {}) }); }
  for (const [c, L] of Object.entries(fallo)) { if (L.length < 2 || c === 'otro') continue;
    // (con qué golpe: si más de la mitad han sido con el mismo)
    const con = {}; for (const t of L) if (t.g && NOMBRE.has(t.g.k)) con[t.g.k] = (con[t.g.k] || 0) + 1;
    const [mas] = Object.entries(con).sort((a, b) => b[1] - a[1]);
    pon(c, 'mal', 1.1 * reciente(t => t.gana !== 'you' && t.fallo && t.c === c), { n: L.length, de: suyos.length, ...(mas && mas[1] >= 2 && mas[1] > L.length / 2 && c === 'chapa' ? { con: mas[0], nc: mas[1] } : {}) }); }
  // (restando: el primer golpe tras su saque, a la chapa o fuera)
  { const L = suyos.filter(t => t.fallo && t.g?.s === 'you' && P[T.indexOf(t)].g.length === 2); if (L.length >= 3) pon('resto', 'mal', 1.15 * reciente(t => L.includes(t)), { n: L.length, de: suyos.length }); }
  // (a destiempo: de tus últimos golpes del peloteo, los que has dado tarde o pronto y han salido flojos)
  if (!pairs) { const U = misG.filter(g => g.id === 'you' && g.k !== 'saque').slice(-15); if (U.length >= 10) for (const [id, s] of [['tarde', 1], ['pronto', -1]]) { const n = U.filter(g => g.t === s).length; if (n >= 5) pon(id, 'mal', 1.2 + (n - 5) * 0.35, { n, de: U.length }); } }
  { const U = P.slice(-8), n = U.reduce((s, p) => s + (p.alAire || 0), 0); if (!pairs && n >= 3) pon('alAire', 'mal', 1 + (n - 3) * 0.3, { n, de: U.length }); }
  // (los charcos: los tantos que te ha hecho una pelota que botó en uno; y los que has hecho tú así)
  { const cae = (t) => { const g = P[T.indexOf(t)].g, u = g[g.length - 1], v = g[g.length - 2]; return !!(t.fallo ? v?.agua : u?.agua); }, a = suyos.filter(cae).length, b = mios.filter(cae).length; if (a >= 2 && a > b) pon('charco', 'mal', 1.2 + a * 0.3, { n: a, de: suyos.length }); else if (b >= 2) pon('b_charco', 'bien', 1.1 + b * 0.25, { n: b, de: mios.length }); }
  // ---- 2) con qué los ganas
  { const M = cuenta(mios, t => !t.fallo);
    for (const [c, L] of Object.entries(M)) { if (L.length < 2 || c === 'piernas') continue;
      // (cuántas veces lo has hecho y cuántas te ha costado el tanto: si pierdes más con él de lo que ganas, no es tu golpe)
      const uso = NOMBRE.has(c) ? misG.filter(g => g.k === c).length : c === 'saque' ? misG.filter(g => g.k === 'saque').length : 0;
      const caro = NOMBRE.has(c) ? suyos.filter(t => t.fallo && t.g?.k === c).length : c === 'saque' ? suyos.filter(t => t.c === 'saqueMal').length : 0;
      if (caro >= L.length) continue;
      pon('b_' + c, 'bien', 0.85 * reciente(t => t.gana === 'you' && !t.fallo && t.c === c), { n: L.length, de: uso || mios.length }); } }
  { const L = mios.filter(t => t.fallo); if (L.length >= 3 && L.length >= mios.length * 0.4) pon('regalos', 'bien', 0.55 * reciente(t => t.gana === 'you' && t.fallo), { n: L.length, de: mios.length }); }
  // (los tantos largos: de diez golpes o más, ¿de quién son?)
  { const L = T.filter((t, i) => P[i].g.length >= 10), g = L.filter(t => t.gana === 'you').length; if (L.length >= 3) { if (g / L.length >= 0.7) pon('largosBien', 'bien', 1.1 + g * 0.18, { n: g, de: L.length }); else if (g / L.length <= 0.3) pon('largosMal', 'mal', 1.1 + (L.length - g) * 0.18, { n: L.length - g, de: L.length }); } }
  // (cuando sacas tú, ¿te llevas el tanto?)
  { const L = T.filter((t, i) => P[i].saca === 'you'), g = L.filter(t => t.gana === 'you').length; if (L.length >= 5) { if (g / L.length >= 0.7) pon('sacando', 'bien', 1.2, { n: g, de: L.length }); else if (g / L.length <= 0.3) pon('sacandoMal', 'mal', 1.5, { n: L.length - g, de: L.length }); } }
  // ---- 3) qué puedes cambiar: dónde está él y qué haces tú siempre
  { const U = misG.filter(g => g.k !== 'saque' && g.bx != null && (pairs || g.id === 'you')).slice(-14); if (U.length >= 10) for (const z of ['pared', 'medio', 'ancho']) { const n = U.filter(g => zona(g.bx) === z).length; if (n / U.length >= 0.7) pon('repite_' + z, 'idea', 1.3 + (n / U.length - 0.7) * 3, { n, de: U.length }); } }
  { const q = (z) => susG.filter(g => g.k !== 'saque' && zona(g.x) === z).map(g => g.q), a = q('pared'), b = q('ancho'); if (a.length >= 5 && b.length >= 5) { const d = media(a) - media(b); if (d <= -0.12) pon('flojo_pared', 'idea', 1.2 + Math.min(1, -d * 3), { n: a.length }); else if (d >= 0.12) pon('flojo_ancho', 'idea', 1.2 + Math.min(1, d * 3), { n: b.length }); } }
  { const U = misG.filter(g => g.k !== 'saque').slice(-12), z = media(U.map(g => g.oz)); if (U.length >= 8) {
    // (te espera atrás y no le has hecho ninguna corta; o adelantado, y no le has mandado ninguna larga)
    if (z > 19 && !U.some(g => g.k === 'dejada')) pon('esperaAtras', 'idea', 1.25 + Math.min(1, (z - 19) * 0.15), { c: cuadro(z), n: U.length });
    else if (z < 14 && !U.some(g => g.bz > 20)) pon('esperaDelante', 'idea', 1.25 + Math.min(1, (14 - z) * 0.15), { c: cuadro(z), n: U.length }); }
    // (tus pelotas del peloteo, cortas: botan antes del cuadro 4 y le dejan venirse arriba)
    const V = misG.filter(g => g.k !== 'saque' && !NOMBRE.has(g.k) && g.bz != null).slice(-12), zb = media(V.map(g => g.bz)); if (V.length >= 8 && zb < 12.5 && dif < 0 && !cuatro) pon('corto', 'idea', 1.4 + Math.min(1, (12.5 - zb) * 0.3), { c: cuadro(zb), n: V.length }); }
  // ---- 4) las fuerzas
  const eY = en.you ?? 1, eR = en.rival ?? 1;
  if (eR < 0.45 && eR < eY + 0.1) pon('cansadoEl', 'idea', 1.8 + (0.45 - eR) * 5, {});
  if (eY < 0.32) pon(descansos > 0 ? 'cansadoYo' : 'cansadoYoSin', 'mal', 1.8 + (0.32 - eY) * 5, { n: descansos });
  // (y las manos: la que más duele)
  if (manos) { const m = manos.peor(), d = manos.dolor[m]; if (d >= DUELE) pon('duele', 'mal', 1.7 + (d - DUELE) * 4, { con: m }); }
  H.sort((a, b) => b.peso - a.peso);
  return { n: N, you: mios.length, rival: suyos.length, tantos: T, hallazgos: H };
}
/** De los últimos k tantos de un lado, con qué han caído más veces: { c, fallo, n } o null si no se repite nada */
export function comoCaen(T, lado, k) {
  const U = T.slice(-k).filter(t => t.gana === lado), m = {}; for (const t of U) { const id = (t.fallo ? 'f:' : '') + t.c; m[id] = (m[id] || 0) + 1; }
  if (lado === 'you') { const f = U.filter(t => t.fallo).length; if (f) { for (const id of Object.keys(m)) if (id.startsWith('f:')) delete m[id]; m['f:regalo'] = f; } }   // (sus fallos, todos juntos: son regalos)
  const [a] = Object.entries(m).filter(([id]) => id !== 'piernas' && id !== 'f:otro').sort((x, y) => y[1] - x[1]);
  return a && a[1] >= 2 ? { c: a[0].replace('f:', ''), fallo: a[0].startsWith('f:'), n: a[1] } : null;
}
