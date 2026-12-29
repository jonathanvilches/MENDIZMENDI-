// LO QUE DICE EL BOTILLERO, SIN GRÁFICOS: de lo que ha leído del partido (lecturaPartido.js), qué te dice, cuándo y con qué frase —nunca la que dijo hace poco—: el apunte de
// antes del saque y el consejo del descanso. Aparte de botillero.js para poder probarlo sin navegador (tools/pelota-botillero.mjs) y llevarlo tal cual a otro motor
import { LECTURA, MOMENTOS } from '../data/botilleroFrases.js';
import { comoCaen } from './lecturaPartido.js';
import { clave } from '../util/clave.js';

export const gen = (s, chica, yoChica = false) => s.replace(/\{yo-o\}/g, yoChica ? 'a' : 'o').replace(/\{o\}/g, chica ? 'a' : 'o').replace(/\{lo\}/g, chica ? 'la' : 'lo').replace(/\{el\}/g, chica ? 'ella' : 'él').replace(/\{e\}/g, chica ? 'a' : 'e');
const NUM = { es: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós'] };
export const num = (n, lang) => (NUM[lang] || [])[n] || String(n);

// (lo que ya te ha dicho, también en partidos anteriores: las últimas frases, guardadas en este aparato, para no repetir
// siempre lo mismo. De cada consejo hay varias frases y se elige una que no haya dicho hace poco; si las ha dicho todas,
// la que dijo hace más tiempo)
const MEM_K = clave('botillero-dichos');
let MEM = null;
const memoria = () => {
  if (MEM) return MEM;
  try { MEM = JSON.parse(localStorage.getItem(MEM_K) || '[]'); } catch (e) { MEM = []; }
  if (!Array.isArray(MEM)) MEM = [];
  return MEM;
};
const recuerda = (id) => {
  const m = memoria(), i = m.indexOf(id); if (i >= 0) m.splice(i, 1); m.push(id); while (m.length > 170) m.shift();
  try { localStorage.setItem(MEM_K, JSON.stringify(m)); } catch (e) { /* sin guardado: solo en este partido */ }
};
// (una frase de la lista: de las que no ha dicho hace poco, una cualquiera; si no, la más antigua)
export function eligeF(clave, arr, chica, dichos, yoChica = false) {
  const m = memoria(), ids = arr.map((_, i) => `${clave}:${i}`);
  const nuevas = ids.map((id, i) => [id, i]).filter(([id]) => !m.includes(id) && !dichos.has(id));
  const [id, i] = nuevas.length ? nuevas[Math.floor(Math.random() * nuevas.length)] : ids.map((id, i) => [id, i]).sort((a, b) => m.indexOf(a[0]) - m.indexOf(b[0]))[0];
  dichos.add(id); recuerda(id);
  return gen(arr[i], chica, yoChica);
}

// ---- de un hallazgo a sus palabras
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Lo que se dice de un hallazgo de la lectura: { t (qué pasa, con sus números), pq (dónde te coge, si se sabe), haz (qué cambiar), mas (algo más) }. O: { lang, chica, yoChica, dichos } */
function palabras(h, O) {
  const L = LECTURA[O.lang] || LECTURA.es; let V = L[h.id]; if (!V) return null; if (h.con && V[h.con]) V = V[h.con];
  const S = h.donde && V[h.donde] ? V[h.donde] : null, k = `l-${h.id}${h.con ? '-' + h.con : ''}`, w = (n) => num(n, O.lang);
  const di = (c, arr) => arr?.length ? eligeF(c, arr, O.chica, O.dichos, O.yoChica) : '', pon = (t) => t.replace(/\{n\}/g, w(h.n)).replace(/\{N\}/g, mayus(w(h.n))).replace(/\{de\}/g, w(h.de)).replace(/\{nc\}/g, h.nc === h.n ? (O.lang === 'eu' ? 'denak' : 'todas') : w(h.nc)).replace(/\{c\}/g, O.lang === 'eu' ? h.c : w(h.c));
  return { t: pon(di(k + '-t', V.t)), pq: S?.pq ? pon(gen(S.pq, O.chica, O.yoChica)) : '', haz: pon(di(`${k}-h${S ? '-' + h.donde : ''}`, S?.haz || V.haz)), mas: () => pon(di(k + '-m', V.mas)) };
}
const CABE = 118;   // (letras: dos líneas en la burbuja del móvil)
const enBurbuja = (P, antes = '') => { const a = antes ? antes + ' ' : '', larga = `${a}${P.t}. ${P.pq ? P.pq + ' ' : ''}${P.haz}`; return larga.length <= CABE ? larga : `${a}${P.t}. ${P.haz}`; };

// ---- el apunte antes del saque ----
/** Lo que te dice tu botillero en su burbuja, justo antes del saque. S: { gano (el tanto, tú), sc: { you, rival }, target, buenos y malos (tantos seguidos tuyos y suyos), peorDif
 *  (lo más por detrás que has ido), descansos (los que te quedan), superListo, chica y yoChica, lec (la lectura del partido hasta este tanto: lecturaPartido.js, lee) }; M: lo que
 *  recuerda de este partido (se le pasa el mismo objeto cada vez); rnd: el azar. Devuelve { clave, texto, h (el hallazgo del que habla, si habla de uno) } o null: si no hay
 *  nada que decir, se calla. racha: { lado, n (los seguidos), c (con qué han caído), de (cuántos de ellos) } */
export function apunte(S, lang = 'es', M = {}, rnd = Math.random) {
  const A = MOMENTOS[lang] || MOMENTOS.es, LT = LECTURA[lang] || LECTURA.es, y = S.sc?.you ?? 0, r = S.sc?.rival ?? 0, T = S.target || 22, tantos = y + r, H = S.lec?.hallazgos || [], TT = S.lec?.tantos || [];
  M.dichos ||= new Set(); M.cuando ||= {}; M.dije ||= {};
  const O = { lang, chica: !!S.chica, yoChica: !!S.yoChica, dichos: M.dichos }, w = (n) => num(n, lang), hace = (k) => tantos - (M.cuando[k] ?? -99);
  const di = (k, arr, n) => eligeF('m-' + k, arr, O.chica, O.dichos, O.yoChica).replace(/\{n\}/g, n).replace(/\{N\}/g, mayus(String(n)));
  const queda = (clave, texto, h) => { M.ult = tantos; M.cuando[clave] = tantos; if (h) { M.cuando[h.id] = tantos; M.dije[h.id] = h.n ?? 1; } return { clave, texto, ...(h ? { h } : {}) }; };
  const nuevo = (h) => M.dije[h.id] == null || (h.n != null && h.n >= M.dije[h.id] + (h.id === 'regalos' ? 5 : 2));
  const dice = (h) => queda(h.id, enBurbuja(palabras(h, O)), h);
  // (un momento del partido y, detrás, lo que más cuenta ahora: lo que te da tantos si vas por delante; si no, lo que te los quita)
  const momento = (k, n = '', delante = true) => { const t = di(k, A[k].t, n), c = H.filter(h => !/^(cansadoYo|duele)/.test(h.id) && h.peso >= 0.9 && hace(h.id) > 4), h = (delante ? c.find(x => x.tipo === 'bien') : c.find(x => x.tipo === 'mal')) || c[0];
    if (h) { const P = palabras(h, O), x = `${t} ${P.t}. ${P.haz}`; if (x.length <= CABE) return queda(k, x, h); }
    return queda(k, `${t} ${di(k + '-c', A[k].cola, n)}`); };
  // 1) los momentos del partido: siempre, una vez por marcador
  if (M.marc !== `${y}-${r}`) { M.marc = `${y}-${r}`;
    if (y === T - 1 && r === T - 1) return momento('ultimo', lang === 'es' ? w(y) : y);
    if (y === T - 1) return momento('tantoPartido');
    if (r === T - 1) return momento('salvar', '', false);
    if (y === r && y >= Math.max(3, T - 5)) return momento('iguales', lang === 'es' ? w(y) : y, S.gano); }
  // (le has dado la vuelta: ibas cuatro o más por detrás y ya no; una vez)
  if (!M.remonto && (S.peorDif ?? 0) <= -4 && y >= r && S.gano) { M.remonto = true; return momento('remonta'); }
  // 2) las rachas, y con qué han caído: la tuya, a los tres seguidos y cada dos o tres más; la suya, a los tres y cada tres
  const racha = (k, n, lado) => { const c = comoCaen(TT, lado, n); if (!c || !A.con[c.c]) return null; const t = di(k, A[k].t, w(n)), con = (o) => ({ ...o, racha: { lado, n, c: c.c, de: c.n } }), id = c.c === 'regalo' ? 'regalos' : lado === 'you' ? 'b_' + c.c : c.c, h = H.find(x => x.id === id), V = LT[id];
    const que = `${t}${c.n === n ? ' ' : `, ${w(c.n)} `}${A.con[c.c]}.`; if (!V) return con(queda(k, `${que} ${di(k + '-c', A[k].cola, w(n))}`));
    const P = palabras(h || { id, n: c.n }, O), pq = P.pq && `${que} ${P.pq} ${P.haz}`.length <= CABE ? P.pq + ' ' : ''; return con(queda(k, `${que} ${pq}${P.haz}`, h)); };
  if (S.gano && (S.buenos === 3 || S.buenos === 5 || S.buenos === 8 || S.buenos === 12)) return racha('rachaYo', S.buenos, 'you') || queda('rachaYo', `${di('rachaYo', A.rachaYo.t, w(S.buenos))}. ${di('rachaYo-c', A.rachaYo.cola, '')}`);
  if (!S.gano && S.malos >= 3 && S.malos % 3 === 0) {
    if (S.malos >= 6 && S.descansos > 0 && hace('pideDescanso') > 6) return queda('pideDescanso', `${di('pideDescanso', A.pideDescanso.t, w(S.malos))}. ${di('pideDescanso-c', A.pideDescanso.cola, '')}`);
    const a = racha('rachaEl', S.malos, 'rival'); if (a) return a;
    const h = H.find(x => x.tipo !== 'bien' && !/^(cansado|duele)/.test(x.id)), t = di('rachaEl', A.rachaEl.t, w(S.malos)); if (h) { const P = palabras(h, O), x = `${t}. ${P.t}. ${P.haz}`; if (x.length <= CABE) return queda('rachaEl', x, h); }
    return queda('rachaEl', `${t}. ${di('rachaEl-c', A.rachaEl.cola, '')}`); }
  // (después de hablar, un par de tantos callado: que no sea un soniquete)
  if (tantos - (M.ult ?? -9) < 3) return null;
  // 3) las fuerzas y las manos, de tarde en tarde: sin aire tú —y si te queda descanso, que lo pidas—, la mano que te duele o {el}
  { const h = H.find(x => /^(cansadoYo|duele)/.test(x.id) && hace(x.id) > 8); if (h) return dice(h); }
  if (S.superListo && hace('superListo') > 12 && rnd() < 0.5) return queda('superListo', `${di('superListo', A.superListo.t, '')} ${di('superListo-c', A.superListo.cola, '')}`);
  // 4) el tanto que se acaba de jugar, si no es la primera vez: con qué te gana, en qué fallas o con qué los haces, y qué cambiar
  { const u = TT[TT.length - 1], ids = !u ? [] : u.gana === 'you' ? [u.fallo ? 'regalos' : 'b_' + u.c] : ['resto', u.c], h = u && H.find(x => ids.includes(x.id) && x.id !== 'cansadoEl' && nuevo(x) && (x.id !== 'resto' || u.fallo)); if (h && (!S.gano || hace(h.id) > 4)) return dice(h); }
  // (lo que te dijo que cambiaras, cambiado: siete tantos sin que vuelva a pasar)
  if (S.gano) for (const id of Object.keys(M.dije)) { if (!A.ya.t[id] || M.ya?.[id] || hace(id) < 7) continue; const k = TT.slice(-hace(id)), otra = k.some(t => t.gana !== 'you' && t.c === id), van = k.filter(t => t.gana === 'you').length; if (otra || van < k.length / 2) continue; (M.ya ||= {})[id] = true; return queda('ya', `${A.ya.t[id]} ${di('ya-c', A.ya.cola, '')}`); }
  // 5) y si lleva un rato callado, lo que más pesa del partido y aún no te ha dicho (tras un tanto tuyo, nada de lo que haces mal)
  if (tantos - (M.ult ?? 0) >= 5) { const h = H.find(x => (!S.gano || x.tipo !== 'mal') && x.peso >= 1.1 && nuevo(x) && hace(x.id) > 9 || x.id === 'cansadoEl' && hace(x.id) > 11); if (h) return dice(h); }
  return null;
}

/** La pregunta de los tacos, en el descanso: si la mano pide más taco (mas) o ya le sobra. Devuelve { tit, texto, si, no } */
export const preguntaTacos = (mas, lang = 'es') => (MOMENTOS[lang] || MOMENTOS.es).tacos[mas ? 'mas' : 'menos'];

// ---- el consejo del descanso ----
/** Lo que te dice tu botillero en el descanso: primero, lo que te está costando el partido —o, si vas bien, lo que te lo está dando—, y después, lo que te puede dar tantos.
 *  lec: la lectura (lecturaPartido.js, lee); O: { lang, chica, yoChica, dichos: Set (lo dicho en este partido), M (lo que recuerda: el mismo de apunte), final (si es la final
 *  del campeonato: entonces, ánimo; el autor, 25 nov 2026: «y que den ánimos, mucho ánimo para la final») }. Devuelve { quien, bien, lineas: [{ tit, texto, h }] }, una o dos */
export function consejo(lec, { lang = 'es', chica = false, yoChica = false, dichos = new Set(), M = {}, final = false } = {}) {
  const A = MOMENTOS[lang] || MOMENTOS.es, O = { lang, chica, yoChica, dichos }, dif = (lec?.you ?? 0) - (lec?.rival ?? 0); M.desc ||= {}; M.dije ||= {}; M.cuando ||= {};
  // (lo que ya te dijo en otro descanso y sigue igual, pesa la mitad)
  const H = (lec?.hallazgos || []).map(h => h.id === 'cansadoYo' ? { ...h, id: 'cansadoYoSin' } : h).map(h => ({ ...h, peso: h.peso * (M.desc[h.id] != null && (h.n ?? 0) <= M.desc[h.id] + 1 ? 0.5 : 1) })).sort((a, b) => b.peso - a.peso);
  const de = (...t) => H.filter(h => t.includes(h.tipo)), mal = de('mal')[0], da = de('bien', 'idea')[0];
  const bien = dif >= 3 && !(mal?.peso >= 2 + (dif - 3) * 0.5), sale = (bien ? [de('bien')[0] || da, H.find(h => h.tipo !== 'bien') || null] : [mal?.peso >= 0.6 ? mal : da, da]).filter(Boolean);
  const dos = [...new Set(sale.length ? sale : H)].slice(0, 2);
  // (SIN NADA QUE SE REPITA, DEL MARCADOR —29 dic 2026—: en un descanso pedido pronto, con cada tanto caído de una manera, decía «Aún no hay nada claro», que no habla del partido. El autor:
  // «el botillero debe leer el juego». Solo se queda sin marcador si no se ha jugado ni un tanto)
  const y = lec?.you ?? 0, r = lec?.rival ?? 0, delMarcador = y + r ? { id: dif > 0 ? 'delante' : dif < 0 ? 'detras' : 'iguales', n: Math.max(y, r), de: Math.min(y, r) } : { id: 'nada' };
  const lineas = (dos.length ? dos : [delMarcador]).map(h => { const P = palabras(h, O); M.desc[h.id] = h.n ?? 1; if (h.id !== 'nada') { M.dije[h.id] = h.n ?? 1; M.cuando[h.id] = lec.n; } return { tit: P.t, texto: [P.pq, P.haz, P.mas()].filter(Boolean).join(' '), h }; });
  if (final) lineas[lineas.length - 1].texto += ' ' + A.final;
  return { quien: A.quien, bien, lineas };
}
