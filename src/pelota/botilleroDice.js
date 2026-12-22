// LO QUE DICE EL BOTILLERO, SIN GRÁFICOS: elegir la frase —nunca la que dijo hace poco—, por qué has perdido un tanto y el apunte de antes del saque.
// Aparte de botillero.js para poder probarlo sin navegador (tools/pelota-botillero.mjs) y llevarlo tal cual a otro motor
import { APUNTE } from '../data/botilleroFrases.js';
import { clave } from '../util/clave.js';

export const gen = (s, chica, yoChica = false) => s.replace(/\{yo-o\}/g, yoChica ? 'a' : 'o').replace(/\{o\}/g, chica ? 'a' : 'o').replace(/\{lo\}/g, chica ? 'la' : 'lo').replace(/\{el\}/g, chica ? 'ella' : 'él').replace(/\{e\}/g, chica ? 'a' : 'e');
const NUM = { es: ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'] };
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
// (¿ha dicho hace muy poco todas las de una lista? —entre las últimas n frases que ha dicho, de cualquier cosa—. Entonces, de eso, mejor callar)
export const agotado = (clave, arr, n = 60) => { const u = memoria().slice(-n); return arr.length > 0 && arr.every((_, i) => u.includes(`${clave}:${i}`)); };
// (cuánto de lo de una lista ha dicho ya hace poco: 0, nada; 1, todo)
export const gastado = (clave, arr) => { const m = memoria(); return arr.filter((_, i) => m.includes(`${clave}:${i}`)).length / Math.max(1, arr.length); };


/** Por qué has perdido un tanto, para el botillero (match.js, en cada tanto perdido): 'dejada', 'cortada', 'saque',
 *  'aire', 'dosparedes' (te lo ha ganado así), 'chapa', 'largo', 'fuera', 'saqueMal' (has fallado así) o ''. */
export function porQuePierdes(call, R) {
  if (call === 'bote') { if (!R) return ''; if (R.serve) return 'saque'; const K = R.real || R.kind; if (K === 'dejada' || K === 'cortada' || K === 'dosparedes') return K; return R.volea ? 'aire' : ''; }
  if (call === 'chapa') return 'chapa';
  if (call === 'largo' || call === 'cuatro') return 'largo';
  if (call === 'fuera' || call === 'lado') return 'fuera';
  if (call === 'falta' || call === 'pasa' || call === 'falta45' || call === 'pasa45') return 'saqueMal';
  return '';
}

// ---- el apunte antes del saque ----
/** Lo que te dice tu botillero en su burbuja, justo antes del saque, por lo que acaba de pasar (data/botilleroFrases.js, APUNTE). No siempre: tras
 *  hablar calla un par de tantos, salvo en los momentos del partido —tanto de partido, iguales, el último—. S: { gano (el tanto, tú), call (lo que
 *  cantó el juez), R (el peloteo: game.js, rally), sc: { you, rival }, target, buenos y malos (tantos seguidos tuyos y suyos), causas (por qué has
 *  perdido los últimos: porQuePierdes), peorDif (lo más por detrás que has ido), enYo y enEl (la energía, de 0 a 1), descansos (los que te quedan),
 *  superListo, chica y yoChica }; M: lo que recuerda de este partido (se le pasa el mismo objeto cada vez); rnd: el azar.
 *  Devuelve { clave, texto } o null */
// (ANTES CALLADO QUE REPETIDO —22 dic 2026; el autor: «se repiten constantemente»—: de cada cosa hay entre tres y diez frases y nunca repite una en el
// mismo partido, pero de un partido a otro, cuando ya había dicho todas las de una cosa, volvía a la más antigua, que podía ser de hace diez minutos:
// una de cada doce frases era de las últimas sesenta. Ahora, si las ha dicho todas hace poco, de eso no dice nada; solo en los momentos del partido
// —el tanto de partido, el de salvar, los iguales del final, la remontada—, que no se callan nunca, puede volver a una ya dicha)
const MOMENTO = new Set(['ultimo', 'tantoPartido', 'salvar', 'iguales', 'remonta']);
const POR_AP = { dejada: 'pDejada', cortada: 'pCortada', saque: 'pSaque', aire: 'pAire', dosparedes: 'pDos', chapa: 'eChapa', largo: 'eLarga', fuera: 'eFuera', saqueMal: 'eSaque' };
export function apunte(S, lang = 'es', M = {}, rnd = Math.random) {
  const A = APUNTE[lang] || APUNTE.es, y = S.sc?.you ?? 0, r = S.sc?.rival ?? 0, T = S.target || 22, tantos = y + r, R = S.R || {};
  M.dichos ||= new Set(); M.cuando ||= {};
  const di = (k, n = '') => { const arr = A[k]; if (!arr?.length) return null; if (!MOMENTO.has(k) && agotado('ap-' + k, arr)) return null; M.ult = tantos; M.cuando[k] = tantos; return { clave: k, texto: eligeF('ap-' + k, arr.map(t => t.replace(/\{n\}/g, n)), !!S.chica, M.dichos, !!S.yoChica) }; };
  const hace = (k) => tantos - (M.cuando[k] ?? -99), num2 = (n) => num(n, lang);
  // 1) los momentos del partido: siempre, una vez por marcador
  if (M.marc !== `${y}-${r}`) { M.marc = `${y}-${r}`;
    if (y === T - 1 && r === T - 1) return di('ultimo', String(y));
    if (y === T - 1) return di('tantoPartido');
    if (r === T - 1) return di('salvar');
    if (y === r && y >= Math.max(3, T - 5)) return di('iguales', String(y)); }
  // (le has dado la vuelta: ibas cuatro o más por detrás y ya no; una vez)
  if (!M.remonto && (S.peorDif ?? 0) <= -4 && y >= r && S.gano) { M.remonto = true; return di('remonta'); }
  // 2) las rachas: la tuya, a los tres seguidos y cada dos más; la suya, a los tres y cada tres —con qué te los gana, o que pidas el descanso—
  if (S.gano && (S.buenos === 3 || S.buenos === 5 || S.buenos === 8 || S.buenos === 12)) return di('rachaYo', num2(S.buenos));
  if (!S.gano && S.malos >= 3 && S.malos % 3 === 0) { const c = {}; for (const k of (S.causas || []).slice(-3)) if (k) c[k] = (c[k] || 0) + 1; const [mas] = Object.entries(c).sort((a, b) => b[1] - a[1]);
    if (mas && mas[1] >= 2 && A[POR_AP[mas[0]]] && mas[0] === (S.causas || []).slice(-1)[0]) return di(POR_AP[mas[0]]);   // (si este también se ha perdido así: la frase habla del tanto que se acaba de ver)
    return S.malos >= 4 && S.descansos > 0 && hace('pideDescanso') > 6 ? di('pideDescanso', num2(S.malos)) : di('rachaEl'); }
  // (después de hablar, un par de tantos callado: que no sea un soniquete)
  if (tantos - (M.ult ?? -9) < 3) return null;
  // 3) las fuerzas: sin aire tú —y si te queda descanso, que lo pidas—, o {el}; de tarde en tarde
  if ((S.enYo ?? 1) < 0.28 && hace('cansadoYo') > 7 && hace('cansadoYoSin') > 7) return di(S.descansos > 0 ? 'cansadoYo' : 'cansadoYoSin');
  if ((S.enEl ?? 1) < 0.38 && hace('cansadoEl') > 9) return di('cansadoEl');
  if (S.superListo && hace('superListo') > 12 && rnd() < 0.5) return di('superListo');
  // 4) el tanto que se acaba de jugar: con qué lo has hecho o con qué te lo han hecho, y en qué has fallado; no en todos
  if (rnd() > (S.gano ? 0.62 : 0.5)) return null;
  const K = R.real || R.kind, mio = R.striker === 'you';
  if (S.gano) {
    if (S.call !== 'bote' || !mio) return di(S.call === 'chapa' ? 'gChapa' : S.call === 'fuera' || S.call === 'lado' ? 'gFuera' : S.call === 'largo' || S.call === 'cuatro' ? 'gLarga' : /^(falta|pasa)/.test(S.call || '') ? 'gFalta' : 'gError');
    if (R.serve) return di('gSaque');
    if ((R.hits || 0) >= 11) return di('gPeloteo', String(R.hits));
    return di(K === 'dejada' ? 'gDejada' : K === 'cortada' ? 'gCortada' : K === 'gancho' ? 'gGancho' : /^dp|dosparedes/.test(K || '') ? 'gDos' : K === 'largo' || K === 'rebote' ? 'gLargo' : R.volea ? 'gAire' : 'gError') ; }
  const c = porQuePierdes(S.call, R);
  if (c && A[POR_AP[c]]) return di(POR_AP[c]);
  if (S.call === 'bote' && !mio) return di(K === 'gancho' ? 'pGancho' : K === 'largo' || K === 'rebote' ? 'pLargo' : 'pBote');
  return null;
}
