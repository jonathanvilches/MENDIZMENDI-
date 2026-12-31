// EL MANDO DE CONSOLA —Bluetooth o con cable— EN HERRI PILOTA (31 dic 2026; el autor: «Y puedo conectar un mando para jugar?», «Revisa y soluciona esto»). El partido ya se jugaba
// con él; los menús, no: la palanca movía una flecha suelta, A pulsaba siempre el botón principal, señalara lo que señalara, y B, que tenía que volver, no hacía nada. No se podía
// elegir ni un campeonato. Ahora va como en una consola: hay un botón señalado, con su luz; la palanca o la cruceta la pasan al de al lado, A lo pulsa, B vuelve atrás y los dos de
// arriba cambian de pestaña. Lo que se puede pulsar es lo mismo que copia el móvil de mando (contextos.js, todos): una sola lista para los dos.
// Cuándo se está jugando con él, y de qué clase es, lo dice control.js. Lo vigila tools/prueba-consola.mjs
import { ponEstilo } from '../ui/estilo.js';
import { enCss } from '../util/tele.js';
import { aLaVista } from './cursor.js';
import { control } from './control.js';
import { isEU } from '../i18n.js';

// ---------- el botón señalado
let sel = null, ventana = null, visto = null, pestana = null;   // (pestana: la que se acaba de cambiar con los botones de arriba)
const LUGAR = new Map();   // (en cada ventana, el último que se señaló: al volver al menú se está donde se estaba)
const NOMBRE = (x) => [x.r, x.g, x.el.dataset.a, x.el.dataset.tab].join('|');   // (en el menú, la pestaña «Retos» y la carta «Retos» no son lo mismo)
const caja = (x) => (x.el.tagName === 'INPUT' ? x.el.closest('label') || x.el : x.el);
const enAnillo = (e) => e.closest('.c3-anillo > *');
// (el volumen sale dos veces, para subirlo y para bajarlo: aquí es uno; y del anillo de cartas, la de delante)
function lista(C) { const V = new Set(); return C.esp.filter(x => { if (V.has(x.el) || !x.el.isConnected) return false; V.add(x.el); const c = enAnillo(x.el); return !c || c.classList.contains('frente'); }); }
// (por dónde se empieza en una ventana: por su botón principal; y si tiene pestañas, por lo primero de lo que enseñan, no por ellas)
const PEST = '[role=tab], .pm-tab', PUERTA = '[aria-haspopup]';   // (puerta: la que, en el menú, abre otra pantalla en vez de cambiar esta: los botones de arriba no se van de donde se está)
function primero(C, L) {
  const p = L.find(x => x.el.matches(PEST)); if (!p) return L.find(x => x === C.prim) || L[0];
  const fila = p.el.parentElement, y = fila.getBoundingClientRect().bottom - 4; return L.find(x => !fila.contains(x.el) && fila.compareDocumentPosition(x.el) & Node.DOCUMENT_POSITION_FOLLOWING && x.el.getBoundingClientRect().top >= y) || C.prim || L[0];
}
const centro = (r) => [r.left + r.width / 2, r.top + r.height / 2];
/** El señalado en la ventana de ahora, o null */
export function elegido(C) {
  if (C === visto) return sel; visto = C;
  const L = lista(C); if (!L.length) return (sel = null);
  if (C.raiz !== ventana) { ventana = C.raiz; const m = LUGAR.get(C.tit); return (sel = (m && L.find(x => NOMBRE(x) === m)) || primero(C, L)); }
  if (pestana && L.find(x => NOMBRE(x) === pestana)?.on) { pestana = null; return (sel = primero(C, L)); }
  // (la ventana se ha vuelto a pintar: el mismo, por su nombre; si ya no está, el más cercano a donde estaba la luz)
  const q = sel && (L.find(x => x.el === sel.el) || L.find(x => NOMBRE(x) === NOMBRE(sel)));
  if (q) return (sel = q);
  const lejos = (x) => { const [a, b] = centro(caja(x).getBoundingClientRect()); return Math.hypot(a - luz.x - luz.w / 2, b - luz.y - luz.h / 2); };
  return (sel = luz.w ? L.reduce((a, b) => (lejos(b) < lejos(a) ? b : a)) : C.prim || L[0]);
}
const desplaza = (c) => { const s = getComputedStyle(c); return (/(auto|scroll)/.test(s.overflowY) && c.scrollHeight > c.clientHeight + 1) || (/(auto|scroll)/.test(s.overflowX) && c.scrollWidth > c.clientWidth + 1); };
const cajones = (e) => { const L = []; for (let c = e.parentElement; c && c !== document.body; c = c.parentElement) if (desplaza(c)) L.push(c); return L; };
// (el de al lado: el más cercano en esa dirección, y mejor el que está enfrente que el que está en diagonal. Lo que una lista tiene fuera de la vista solo cuenta desde dentro de
// ella: si no, de la barra de arriba se saltaba a una fila tapada. Y dentro de una fila que se desplaza se sigue por ella hasta el final antes de salir a lo de al lado)
function vecino(C, de, dx, dy) {
  const a = caja(de).getBoundingClientRect(), [ax, ay] = centro(a), mios = new Set(cajones(de.el)), mia = [...mios].filter(c => (dx ? c.scrollWidth > c.clientWidth + 1 : c.scrollHeight > c.clientHeight + 1)); let mejor = null, p = Infinity;
  for (const x of lista(C)) {
    if (x.el === de.el) continue; const e = caja(x), b = e.getBoundingClientRect(), [bx, by] = centro(b);
    if ((dx ? (bx - ax) * dx : (by - ay) * dy) < 6) continue;
    const hueco = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : (dy > 0 ? b.top - a.bottom : a.top - b.bottom);
    if (hueco < -0.5 * Math.min(dx ? a.width : a.height, dx ? b.width : b.height)) continue;
    const lado = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), corre = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
    const n = Math.max(0, hueco) + lado * (dx ? 3 : 1.4) + corre * 0.25 + (mia.every(c => c.contains(e)) ? 0 : 1e4); if (n >= p) continue;
    if (cajones(e).some(c => { if (mios.has(c)) return false; const r = c.getBoundingClientRect(); return bx < r.left || bx > r.right || by < r.top || by > r.bottom; })) continue;
    mejor = x; p = n;
  }
  return mejor;
}
function senala(C, x) {
  sel = x; LUGAR.set(C.tit, NOMBRE(x)); aLaVista(caja(x), 'smooth');
  if (x.v === undefined) x.el.focus({ preventScroll: true });   // (el foco de la página, con él: lo que cada pantalla hace al señalar algo lo hace igual. Un nombre, no: abriría el teclado)
}
const FLECHA = { der: 'ArrowRight', izq: 'ArrowLeft', arr: 'ArrowUp', aba: 'ArrowDown' };
/** Un paso hacia un lado. tecla(k): pulsa una tecla del juego (pad.js) */
function pasa(C, d, tecla) {
  const x = elegido(C); if (!x?.el.isConnected) return; const dx = d === 'der' ? 1 : d === 'izq' ? -1 : 0, dy = d === 'aba' ? 1 : d === 'arr' ? -1 : 0;
  if (dx && x.el.type === 'range') { C.esp.filter(y => y.el === x.el)[dx > 0 ? 1 : 0]?.haz(); return; }
  if (dx && enAnillo(x.el)) { tecla('keydown', FLECHA[d]); tecla('keyup', FLECHA[d]); visto = null; return; }
  const v = vecino(C, x, dx, dy); if (v) senala(C, v); else if (dy) corre(C, dy * 160, 'smooth');   // (sin nada más abajo, el texto que quede por leer)
}
/** (para la prueba) Desde lo señalado, los pasos hasta cada cosa que se puede pulsar en esta ventana: [[elemento, nombre, pasos o null], …] */
export function caminos(C) {
  const L = lista(C), ido = new Map(); if (!L.length) return []; ido.set((elegido(C) || L[0]).el, []);
  for (const [el, P] of ido) { const x = L.find(q => q.el === el); for (const [d, dx, dy] of [['der', 1, 0], ['izq', -1, 0], ['aba', 0, 1], ['arr', 0, -1]]) { if (dx && (el.type === 'range' || enAnillo(el))) continue; const v = vecino(C, x, dx, dy); if (v && !ido.has(v.el)) ido.set(v.el, [...P, d]); } }
  return L.map(x => [x.el, x.t, ido.get(x.el) || null]);
}
/** La pantalla que se desplaza en esta ventana, la más grande */
function corre(C, n, behavior = 'auto') {
  let c = null, s = 0; for (const e of [C.raiz, ...(C.raiz?.querySelectorAll('*') || [])]) { if (e.scrollHeight <= e.clientHeight + 1 || !/(auto|scroll)/.test(getComputedStyle(e).overflowY)) continue; const m = e.clientWidth * e.clientHeight; if (m > s) { c = e; s = m; } }
  c?.scrollBy({ top: n, behavior });
}
let dir = '', hasta = 0;
/** La palanca o la cruceta en un menú (y: adelante): un paso y, si se mantiene, uno detrás de otro */
export function palanca(C, x, y, t, tecla) {
  const X = Math.abs(x), Y = Math.abs(y), horiz = dir === 'der' || dir === 'izq';
  if (Math.max(X, Y) < (dir ? 0.35 : 0.55)) { dir = ''; return; }
  const h = dir ? (horiz ? X + 0.2 > Y : X > Y + 0.2) : X > Y, d = h ? (x > 0 ? 'der' : 'izq') : (y > 0 ? 'arr' : 'aba');   // (en diagonal no baila de un lado a otro: se queda con el que llevaba)
  if (d === dir && t < hasta) return;
  hasta = t + (d === dir ? 130 : 400); dir = d; pasa(C, d, tecla);
}
/** La palanca derecha: desplaza lo que se lee */
export function lee(C, v) { if (Math.abs(v) > 0.25) corre(C, v * 16); }
/** Qué hace un botón del mando en un menú: { el } (se pulsa), { key } (una tecla) o null */
export function boton(C, i) {
  if (C.m === 'saltar') return (i <= 1 || i === 9) && C.prim ? { el: C.prim.el } : null;
  if (i === 0) { const x = elegido(C); if (!x?.el.isConnected) return null; LUGAR.set(C.tit, NOMBRE(x)); if (x.v !== undefined) x.el.focus(); return x.haz ? null : { el: x.el }; }
  if (i === 1 || i === 9) return C.b[9] ? { key: C.b[9][1] } : null;
  if (i === 4 || i === 5) {
    const T = C.esp.filter(x => x.el.matches(PEST) && !x.el.matches(PUERTA)), P = T.filter(x => x.el.parentElement === T[0].el.parentElement); if (P.length < 2) return null;
    const k = Math.max(0, P.findIndex(x => x.on)); const x = P[(k + (i === 5 ? 1 : -1) + P.length) % P.length]; pestana = NOMBRE(x); return { el: x.el };
  }
  return null;
}

// ---------- su luz: una sola, que se desliza de un botón a otro
const luz = { el: null, x: 0, y: 0, w: 0, h: 0, on: false };
const CSS = `
.con-luz{position:fixed;left:0;top:0;z-index:99998;pointer-events:none;opacity:0;transition:opacity .2s;filter:drop-shadow(0 0 10px rgba(255,79,200,.6))}.con-luz.on{opacity:1}
.con-luz::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:3px;background:linear-gradient(115deg,#ff4fc8,#a24bff 45%,#58c4ff 75%,#ff4fc8);background-size:220% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:conLuz 3.2s linear infinite}
@keyframes conLuz{to{background-position:-220% 0}}
@media (prefers-reduced-motion:reduce){.con-luz::before{animation:none}}
.con-avisa{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + clamp(10px,3vh,22px));z-index:99997;pointer-events:none;display:flex;align-items:center;gap:9px;padding:clamp(8px,1.6vh,11px) 16px;border-radius:99px;background:linear-gradient(100deg,#7a1fb8,#4b22b0);box-shadow:0 10px 30px rgba(6,2,18,.5);color:#fff;font:700 clamp(14px,2.2vh,17px)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.02em;white-space:nowrap;animation:conAvisa 2.6s cubic-bezier(.22,1,.36,1) both}
.con-avisa svg{width:22px;height:22px}
@keyframes conAvisa{0%{opacity:0;transform:translate(-50%,16px)}14%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,8px)}}
html[data-consola] :focus-visible{outline:none!important}
[data-bt]::before{content:var(--bt)}
[data-bt="0"]{--bt:"A"}[data-bt="1"]{--bt:"B"}[data-bt="2"]{--bt:"X"}[data-bt="3"]{--bt:"Y"}[data-bt="4"]{--bt:"LB"}[data-bt="5"]{--bt:"RB"}[data-bt="7"]{--bt:"RT"}[data-bt="9"]{--bt:"☰"}
[data-consola=ps] [data-bt="0"]{--bt:"✕"}[data-consola=ps] [data-bt="1"]{--bt:"○"}[data-consola=ps] [data-bt="2"]{--bt:"□"}[data-consola=ps] [data-bt="3"]{--bt:"△"}[data-consola=ps] [data-bt="4"]{--bt:"L1"}[data-consola=ps] [data-bt="5"]{--bt:"R1"}[data-consola=ps] [data-bt="7"]{--bt:"R2"}[data-consola=ps] [data-bt="9"]{--bt:"OPTIONS"}
[data-consola=switch] [data-bt="0"]{--bt:"B"}[data-consola=switch] [data-bt="1"]{--bt:"A"}[data-consola=switch] [data-bt="2"]{--bt:"Y"}[data-consola=switch] [data-bt="3"]{--bt:"X"}[data-consola=switch] [data-bt="4"]{--bt:"L"}[data-consola=switch] [data-bt="5"]{--bt:"R"}[data-consola=switch] [data-bt="7"]{--bt:"ZR"}[data-consola=switch] [data-bt="9"]{--bt:"+"}
`;
ponEstilo('consola-css', CSS);   // (los dibujos de los botones salen también en Ajustes, sin ningún mando conectado)
let aviso = null;
/** Un momento, abajo: el mando de consola se ha conectado, o se ha ido */
export function avisa(si) {
  aviso?.remove(); aviso = document.createElement('div'); aviso.className = 'con-avisa'; aviso.setAttribute('role', 'status');
  aviso.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="3.5"/><path d="M7 10.500v4M5 12.500h4"/><circle cx="15.500" cy="11.500" r="1"/><circle cx="18" cy="14" r="1"/></svg>${isEU() ? (si ? 'Kontsolako agintea konektatuta' : 'Kontsolako agintea deskonektatuta') : si ? 'Mando de consola conectado' : 'Mando de consola desconectado'}`;
  document.body.appendChild(aviso); const e = aviso; e.addEventListener('animationend', () => e.remove());
}
function apaga() { if (!luz.on) return; luz.on = false; luz.el.classList.remove('on'); }
const GORDO = 5;   // (px: lo que la luz sale por fuera del botón)
/** La luz, donde toca. dt: segundos desde el fotograma anterior */
export function alumbra(C, dt) {
  const x = C?.tac && C.m !== 'saltar' && control() === 'consola' ? elegido(C) : null; if (!x) { apaga(); return; }
  if (!x.el.isConnected) return;   // (la ventana se está volviendo a pintar: la luz espera donde está)
  const e = caja(x), r = e.getBoundingClientRect(); if (!r.width) { apaga(); return; }
  if (!luz.el) { luz.el = document.createElement('div'); luz.el.className = 'con-luz'; luz.el.setAttribute('aria-hidden', 'true'); }
  if (!luz.el.isConnected) document.body.appendChild(luz.el);
  const nueva = !luz.on, k = nueva ? 1 : 1 - Math.exp(-dt / 0.045), M = { x: r.left - GORDO, y: r.top - GORDO, w: r.width + 2 * GORDO, h: r.height + 2 * GORDO }; let cambia = nueva;
  for (const q of ['x', 'y', 'w', 'h']) { const d = M[q] - luz[q]; if (Math.abs(d) < 0.05) continue; luz[q] = Math.abs(d) < 0.4 ? M[q] : luz[q] + d * k; cambia = true; }
  if (luz.de !== e) { luz.de = e; const b = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, pc = /%/.test(getComputedStyle(e).borderTopLeftRadius); luz.el.style.borderRadius = pc ? '50%' : `${Math.max(8, b + GORDO)}px`; }
  if (cambia) { const s = luz.el.style; s.transform = `translate(${enCss(luz.x)}px, ${enCss(luz.y)}px)`; s.width = `${enCss(luz.w)}px`; s.height = `${enCss(luz.h)}px`; }
  if (nueva) { luz.on = true; luz.el.classList.add('on'); }
}
