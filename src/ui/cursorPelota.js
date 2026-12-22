// EL CURSOR, UNA PELOTA (8 dic 2026; el autor: «cuando estemos en el ordenador, en la versión escritorio, si va a haber cursor
// de ratón, quiero que el cursor sea una pelota. Y cuando cambiamos de opciones, de un cuadro a otro o navegamos, la pelota
// gira»). Solo con ratón (hover: hover y pointer: fine): en el móvil y en la tableta no cambia nada. La flecha del sistema se
// esconde y en su sitio va la pelota del juego (pelota/bola.js, bolaSVG), con su centro donde apunta el ratón; el navegador no
// deja animar un cursor de verdad, así que es un dibujo que sigue al ratón y no recibe clics (pointer-events: none).
//  · Gira una vuelta —se ve por la costura— cada vez que el ratón pasa a otra opción (un botón, un enlace, una tarjeta, una
//    pestaña) y cuando se navega con el teclado; hacia donde va el ratón: a la derecha, como las agujas del reloj.
//  · Y rueda mientras se mueve el ratón, como una pelota de verdad que va por el suelo: una vuelta por cada palmo que avanza
//    (su contorno, unos 80 px), hacia la derecha como las agujas del reloj y hacia la izquierda al revés (el autor: «y que
//    cuando muevas el ratón la pelota gire»).
//  · Mientras se pulsa, se encoge un poco.
//  · En los campos de texto, el cursor de escribir de siempre.
//  · Quieto unos segundos encima del juego (fuera de las opciones), se esconde para no tapar nada; al moverlo, vuelve. Si el
//    ratón sale de la ventana, también se esconde.
// Para volver a la flecha: localStorage 'herrizherri-cursor' = 'flecha'.
// (SOLO EN HERRI PILOTA. El autor, 8 dic 2026, noche: «que el cursor sea una pelota, solo tiene que ser una pelota en el juego de
// Herri Pilota. En el juego de Herriz Herri que sea normal… el cursor que ya estaba». Herri Pilota es su propia página —herri-pilota/,
// con window.__PILOTA__, vite.config.js— o, en el desarrollo, ?app=pilota)
import { bolaSVG } from '../pelota/bola.js';
import { clave } from '../util/clave.js';

const OPCION = 'button, a[href], [role="button"], [role="tab"], [role="option"], [role="menuitem"], [tabindex]:not([tabindex="-1"]), label, select, summary, .pm-t, .c3-port, .ep-port';
const TEXTO = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]), textarea, [contenteditable=""], [contenteditable="true"]';
const QUIETO = 2.5;   // (segundos quieto encima del juego hasta que se esconde)
// (una opción de verdad: no el lienzo del juego —lleva tabindex para el teclado y contaba como un botón del tamaño de la pantalla: en el
// partido la pelota no se escondía nunca y se quedaba delante de los pelotaris; 14 dic 2026— ni nada que ocupe media pantalla)
const opcionDe = (t) => { const o = t?.closest?.(OPCION) || null; if (!o || o.tagName === 'CANVAS') return null;
  const r = o.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.5 ? null : o; };

let hecho = false;
export function cursorPelota() {
  if (hecho || typeof window === 'undefined' || typeof matchMedia !== 'function' || !document.body) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (!(window.__PILOTA__ || /[?&]app=pilota\b/.test(location.search || ''))) return;
  try { if (localStorage.getItem(clave('cursor')) === 'flecha') return; } catch (e) { /* sin guardado */ }
  hecho = true;
  const st = document.createElement('style'); st.id = 'cursor-pelota-css'; st.textContent = `
html.cursor-pelota, html.cursor-pelota * { cursor: none !important }
html.cursor-pelota :is(${TEXTO}) { cursor: text !important }
.cursor-pelota-bola { position: fixed; left: 0; top: 0; z-index: 2147483647; width: 26px; height: 26px; margin: -13px 0 0 -13px; pointer-events: none;
  will-change: transform; opacity: 0; transition: opacity .18s; filter: drop-shadow(0 2px 3px rgba(0, 0, 0, .45)) }
.cursor-pelota-bola.on { opacity: 1 }
.cursor-pelota-bola > i { display: block; width: 100%; height: 100%; transition: scale .12s ease-out }
@media (prefers-reduced-motion: reduce) { .cursor-pelota-bola > i { rotate: none !important } }
.cursor-pelota-bola > i > svg { display: block; width: 100%; height: 100% }
.cursor-pelota-bola.pulsa > i { scale: .8 }
.cursor-pelota-bola.gira > i > svg { animation: cursor-gira .55s cubic-bezier(.2, .8, .3, 1) }
.cursor-pelota-bola.gira2 > i > svg { animation: cursor-gira2 .55s cubic-bezier(.2, .8, .3, 1) }
@keyframes cursor-gira { from { rotate: 0deg } to { rotate: calc(360deg * var(--dir, 1)) } }
@keyframes cursor-gira2 { from { rotate: 0deg } to { rotate: calc(360deg * var(--dir, 1)) } }
@media (prefers-reduced-motion: reduce) { .cursor-pelota-bola.gira > i > svg, .cursor-pelota-bola.gira2 > i > svg { animation: none } }`;
  document.head.appendChild(st);
  const bola = document.createElement('div'); bola.className = 'cursor-pelota-bola'; bola.setAttribute('aria-hidden', 'true');
  bola.innerHTML = `<i>${bolaSVG()}</i>`;
  document.body.appendChild(bola);
  document.documentElement.classList.add('cursor-pelota');

  let x = -100, y = -100, px = 0, raf = 0, opcion = null, vuelta = 0, quietoT = 0, enTexto = false, dentro = false, giro = 0;
  const rueda = bola.firstElementChild, PASO = 360 / (Math.PI * 26);   // (grados por píxel: una vuelta por su contorno)
  const pinta = () => { raf = 0; bola.style.transform = `translate3d(${x}px, ${y}px, 0)`; rueda.style.rotate = `${giro.toFixed(1)}deg`; };
  const visible = () => bola.classList.toggle('on', dentro && !enTexto);
  // (una vuelta: alterna entre dos animaciones iguales para que vuelva a empezar aunque la de antes no haya acabado)
  const gira = (dir) => { bola.style.setProperty('--dir', String(dir || 1)); vuelta ^= 1; bola.classList.remove(vuelta ? 'gira' : 'gira2'); void bola.offsetWidth; bola.classList.add(vuelta ? 'gira2' : 'gira'); };
  // (al cumplirse el tiempo, lo que hay de verdad debajo del ratón: la opción de debajo pudo irse sin que el ratón se moviera —el botón
  // que se pulsó y cuya pantalla se cerró—, y sin pointerover nadie se enteraba: la pelota se quedaba minutos encima del juego, en la
  // despedida del partido delante de la cara del pelotari. Mientras siga encima de una opción, se vuelve a mirar al rato. 14 dic 2026)
  const esconde = () => { clearTimeout(quietoT); quietoT = setTimeout(function mira() {
    const bajo = document.elementFromPoint(x, y); if (!opcion || !opcion.isConnected || !opcion.contains(bajo) || !opcionDe(opcion)) opcion = opcionDe(bajo);
    enTexto = !!bajo?.closest?.(TEXTO);
    if (!opcion && !enTexto) { dentro = false; visible(); } else quietoT = setTimeout(mira, QUIETO * 1000);
  }, (jugando() ? 0.7 : QUIETO) * 1000); };

  // (JUGANDO, FUERA. 22 dic 2026; en los vídeos del autor en el ordenador la pelota-cursor flotaba por la cancha todo el partido, igual que la de
  // verdad: un roce de la mesa la sacaba. Con el partido en marcha solo sale si se mueve el ratón a propósito —un buen trozo seguido— y se
  // va en cuanto se para o se toca una tecla; con la pausa, un panel o un menú delante, como siempre)
  const jugando = () => { const p = document.querySelector('.pel-root'); return !!p && !p.matches('.paneled') && !document.querySelector('.pel-menu.on, .pr-bola.on, .lg-root:not(.out), #hp-inicio'); };
  let trozo = 0, trozoT = 0;
  addEventListener('keydown', () => { trozo = 0; if (dentro && jugando()) { dentro = false; visible(); } }, { capture: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const dx = e.clientX - x, dy = e.clientY - y; px = x; x = e.clientX; y = e.clientY;
    if (jugando()) { const n = performance.now(); if (n - trozoT > 300) trozo = 0; trozoT = n; trozo += Math.min(200, Math.abs(dx) + Math.abs(dy)); if (!dentro && trozo < 90) return; }
    // (rueda: a lo que más avance, de lado o de arriba abajo; el primer movimiento, al aparecer, no cuenta)
    if (dentro && Math.abs(dx) + Math.abs(dy) < 200) giro = (giro + (Math.abs(dx) >= Math.abs(dy) ? dx : dy) * PASO) % 360;
    if (!raf) raf = requestAnimationFrame(pinta);
    if (!dentro) { dentro = true; visible(); }
    esconde();
  }, { passive: true, capture: true });
  addEventListener('pointerover', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const t = e.target instanceof Element ? e.target : null;
    enTexto = !!t?.closest(TEXTO); visible();
    const o = opcionDe(t);
    if (o !== opcion) { opcion = o; if (o) gira(x >= px ? 1 : -1); }
  }, { passive: true, capture: true });
  addEventListener('pointerdown', (e) => { if (!e.pointerType || e.pointerType === 'mouse') bola.classList.add('pulsa'); }, { passive: true, capture: true });
  addEventListener('pointerup', () => bola.classList.remove('pulsa'), { passive: true, capture: true });
  // (navegando con el teclado —las flechas, el tabulador—: la pelota gira donde esté, aunque el ratón no se mueva)
  let teclado = false;
  addEventListener('keydown', (e) => { teclado = true; if (/^Arrow/.test(e.key)) gira(e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1); }, { capture: true });
  addEventListener('pointerdown', () => { teclado = false; }, { capture: true, passive: true });
  addEventListener('focusin', (e) => { if (teclado && e.target instanceof Element && e.target.matches(OPCION)) gira(1); }, { capture: true });
  // (fuera de la ventana, o la ventana sin foco: sin pelota)
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { dentro = false; visible(); } }, { passive: true });
  addEventListener('blur', () => { dentro = false; bola.classList.remove('pulsa'); visible(); });
}

if (typeof document !== 'undefined') {
  if (document.body) cursorPelota(); else addEventListener('DOMContentLoaded', cursorPelota, { once: true });
}
