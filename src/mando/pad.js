// Los mandos: los de verdad (Bluetooth o USB, que el navegador da por la Gamepad API) y el móvil que hace de mando
// (mando.js, que se presenta como uno más, con la disposición estándar). Cada fotograma se leen todos y lo que hace cada
// botón depende del momento (contextos.js): en el pueblo, A es hablar y la palanca anda; en la pelota, A golpea y la
// palanca pulsa las flechas; en un minijuego o un menú, A pulsa su botón principal, B vuelve atrás y la palanca mueve la
// flecha del panel táctil (en Herri Pilota, con un mando de consola, pasa de un botón a otro: consola.js). Las teclas se
// pulsan como si vinieran del teclado, así que valen sin tocar cada juego. El
// fútbol lee los mandos él mismo (futbol/match.js: pollPad) y, mientras se juega, aquí no se pulsa nada.
import { ctxActual } from './contextos.js';
import { verFlecha, mueve, pulsar } from './cursor.js';
import { boton, palanca, lee, alumbra, avisa, elegido, caminos } from './consola.js';
import { control, hayMovil, quitaConsola, tocaConsola } from './control.js';
import { PILOTA } from '../util/clave.js';

/** Palanca para andar (de -1 a 1; y: adelante) y giro de cámara acumulado en píxeles, como si se arrastrara el ratón;
 *  mx, my: el giro que manda el móvil, que Input reparte entre varios fotogramas (llega a golpes, unas 30 veces por
 *  segundo y desigual por la wifi: aplicado de una vez, la cámara giraba un fotograma sí y otro no y la imagen parpadeaba). */
// (px, py: la palanca tal cual, para la pelota —pelota/match.js—; movil: el móvil hace de mando; lat: lo que tarda en llegar lo que pulsas en él, en s)
// (falta(): el móvil que se ha cortado —0, ninguno; 1, el del primero; 2, el del segundo—; espera(nombre): enseña el código y avisa al volver. Las pone mando.js)
export const PAD = { falta: null, espera: null, x: 0, y: 0, lx: 0, ly: 0, mx: 0, my: 0, px: 0, py: 0, movil: false, lat: 0.06 };
/** EL SEGUNDO MANDO —27 dic 2026, el uno contra uno—: el móvil del segundo jugador. Lo del primero se pulsa como teclas (valen en todo el juego); lo del
 *  segundo va aparte, para que no mueva al primero: su palanca (px, py; y: adelante) y sus botones, que el partido recoge con «al» —al(i, pulsado): 0, golpe;
 *  1, dejada; 2, cortada; 7, esprint; 3, su descanso; 5, su pelota—. vivo(): lo que puede hacer ahora con esos dos (match.js, suyoArriba). on: hay un segundo móvil conectado; lat: lo que tarda en llegar lo que pulsa. Lo llena mando.js (usa2). */
export const PAD2 = { px: 0, py: 0, on: false, lat: 0.06, al: null, vivo: null, b: {} };
export function palanca2(x, y) { PAD2.px = x; PAD2.py = y; PAD2.t = performance.now(); }
export function boton2(i, d) { d = !!d; if (!!PAD2.b[i] === d) { if (d) PAD2.bt = performance.now(); return; } PAD2.b[i] = d; PAD2.bt = performance.now(); PAD2.al?.(i, d); }
export function mando2(on) { PAD2.on = !!on; if (!on) { PAD2.px = PAD2.py = 0; for (const i of Object.keys(PAD2.b)) if (PAD2.b[i]) boton2(+i, false); } }
// (y si el móvil deja de repetir lo que mantiene —se quedó sin señal—, se suelta solo, como el primero)
setInterval(() => { if (!PAD2.on) return; const n = performance.now(); if ((PAD2.px || PAD2.py) && n - (PAD2.t || 0) > 1500) PAD2.px = PAD2.py = 0; if (n - (PAD2.bt || 0) > 1500) for (const i of Object.keys(PAD2.b)) if (PAD2.b[i]) boton2(+i, false); }, 500);
/** El móvil, con la forma de un mando estándar: 4 ejes y 17 botones. */
const VPAD = { id: 'Herrizherri: mando del móvil', index: 7, connected: false, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };

const CODE = { e: 'KeyE', ' ': 'Space', f: 'KeyF', b: 'KeyB', c: 'KeyC', m: 'KeyM', h: 'KeyH', k: 'KeyK', l: 'KeyL', p: 'KeyP', r: 'KeyR', Shift: 'ShiftLeft', Escape: 'Escape', Enter: 'Enter' };
/** Pulsa o suelta una tecla del juego como si viniera del teclado. */
export function tecla(type, key, repeat = false) {
  const code = CODE[key] || (/^Arrow/.test(key) ? key : /^\d$/.test(key) ? 'Digit' + key : '');
  document.body.dispatchEvent(new KeyboardEvent(type, { key, code, repeat, bubbles: true, cancelable: true }));
}

// qué hace un botón ahora: una tecla, pulsar un botón de la pantalla o nada (lo lee el propio juego)
function accion(C, i) {
  if (C.nativo) return null;
  if (C.tac && i === 0 && C.prim) return { el: C.prim.el };
  const k = C.b[i]?.[1]; return k ? { key: k } : null;
}
const prev = new Map(), held = new Map(), flechas = new Map(), sueltos = new Map();
let raf = 0, quieto = 0, antes = 0;
// (la palanca del móvil, suavizada: llega a saltos, cuando llega cada mensaje; aquí sigue a lo último que llegó en unos
// 50 ms, de fotograma en fotograma)
const suave = { x: 0, y: 0 };
const dz = (v) => (Math.abs(v) < 0.15 ? 0 : v);
// (la palanca izquierda de un mando de consola o, si no se toca, su cruceta. Un eje no cuenta hasta que se le ha visto en reposo: hay aparatos que no son mandos y se presentan
// como uno, con un eje siempre a tope, y el pelotari echaba a correr solo)
function ejes(gp, id) {
  const S = sueltos.get(id) || sueltos.set(id, [false, false]).get(id), e = [0, 1].map(k => { const v = gp.axes[k] || 0; if (Math.abs(v) < 0.15) S[k] = true; return S[k] ? dz(v) : 0; });
  const p = (i) => (gp.buttons[i]?.pressed ? 1 : 0); return e[0] || e[1] ? e : [p(15) - p(14), p(13) - p(12)];
}
function suelta(a) { if (a.key) tecla('keyup', a.key); else if (a.el) pulsar(a.el, false); }
// (todo suelto: los botones que se mantenían, las flechas de la palanca y el andar; al quedarse sin mandos, al irse uno
// o cuando el móvil deja de dar señales. Si no, la flecha que se estaba pulsando seguía pulsada y el jugador no paraba)
function soltarTodo(id) {
  for (const [k, a] of held) if (!id || k.endsWith(':' + id)) { suelta(a); held.delete(k); }
  for (const [k] of flechas) tecla('keyup', k); flechas.clear(); PAD.x = PAD.y = PAD.px = PAD.py = 0;
}
addEventListener('gamepaddisconnected', (e) => { const g = e.gamepad, id = g.index + g.id; prev.delete(id); sueltos.delete(id); soltarTodo(id);
  // (se queda sin pilas o se apaga jugando: el partido espera en pausa, como cuando se corta el móvil de mando)
  if (quitaConsola() && PILOTA) { if (ctxActual().m === 'pelota') { tecla('keydown', 'Escape'); tecla('keyup', 'Escape'); } avisa(false); }
});
function frame() {
  const L = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : [];
  if (!L.length && (flechas.size || held.size)) soltarTodo();   // (sin mandos, nada pulsado)
  if (!L.length && ++quieto > 120) { raf = 0; PAD.x = PAD.y = PAD.px = PAD.py = 0; verFlecha(false); return; }   // (sin mandos, deja de mirar)
  if (L.length) quieto = 0;
  raf = requestAnimationFrame(frame);
  const ahora = performance.now(), pasado = Math.min(0.1, (ahora - (antes || ahora)) / 1000), k = 1 - Math.exp(-pasado / 0.05); antes = ahora;
  suave.x += (VPAD.axes[0] - suave.x) * k; suave.y += (VPAD.axes[1] - suave.y) * k;
  if (!VPAD.axes[0] && !VPAD.axes[1] && Math.abs(suave.x) + Math.abs(suave.y) < 0.02) suave.x = suave.y = 0;
  const C = ctxActual(), menus = PILOTA && C.tac;   // (menus: aquí el mando de consola pasa de un botón a otro, y la flecha es solo del móvil)
  verFlecha((PILOTA ? VPAD.connected && control() !== 'consola' : L.length > 0) && C.tac && C.m !== 'saltar');   // (al saltar un paso no hay nada que señalar)
  let x = 0, y = 0;
  for (const gp of L) {
    const id = gp.index + gp.id, [ax, ay] = gp === VPAD ? [dz(suave.x), dz(suave.y)] : ejes(gp, id);
    if (Math.abs(ax) + Math.abs(ay) > Math.abs(x) + Math.abs(y)) { x = ax; y = -ay; }
    if (gp.mapping === 'standard' && C.mira) { PAD.lx += dz(gp.axes[2] || 0) * 12; PAD.ly += dz(gp.axes[3] || 0) * 9; }
    if (gp === VPAD) continue;   // (los botones del móvil se atienden al llegar: botonMovil)
    const before = prev.get(id), now = gp.buttons.map(b => b.pressed || b.value > 0.5), toca = now.some((p, i) => p && !before?.[i]);
    // (el botón con el que se despierta el mando solo lo despierta; y, si se estaba jugando con el dedo o el ratón, en un menú el primer toque solo enseña qué está señalado)
    const ya = !PILOTA || !(toca || !before || ax || ay) || tocaConsola(gp); if (!before) { prev.set(id, now); if (menus) avisa(true); continue; }
    if (menus) { if (ya) palanca(C, ax, -ay, ahora, tecla); lee(C, gp.axes[3] || 0); }
    for (let i = 0; i < now.length; i++) {
      const k = i + ':' + id;
      if (now[i] && !before[i]) { const a = menus ? (ya || C.m === 'saltar') && boton(C, i) : accion(C, i); if (a) { held.set(k, a); if (a.key) tecla('keydown', a.key); else pulsar(a.el, true); } }
      else if (!now[i] && held.has(k)) { suelta(held.get(k)); held.delete(k); }
    }
    prev.set(id, now);
  }
  if (PILOTA) alumbra(C, pasado);
  // la palanca: anda (Input la suma al teclado), pulsa las flechas (con repetición, como una tecla que se deja apretada) o
  // mueve la flecha del panel táctil (solo la de un mando de verdad: el móvil la mueve con el dedo)
  const want = new Set(C.pal === 'flechas' ? [x < -0.4 && 'ArrowLeft', x > 0.4 && 'ArrowRight', y > 0.4 && 'ArrowUp', y < -0.4 && 'ArrowDown'].filter(Boolean) : []);
  const n = performance.now();
  for (const [k] of flechas) if (!want.has(k)) { tecla('keyup', k); flechas.delete(k); }
  for (const k of want) { const last = flechas.get(k); if (last == null) { tecla('keydown', k); flechas.set(k, n + 250); } else if (n > last) { tecla('keydown', k, true); flechas.set(k, n + 80); } }
  if (C.tac && !C.pal && !PILOTA) { const real = L.find(p => p !== VPAD); if (real) { const rx = dz(real.axes[0] || 0), ry = dz(real.axes[1] || 0); if (rx || ry) mueve(rx * 14, ry * 14); } }
  PAD.x = C.pal === 'andar' ? x : 0; PAD.y = C.pal === 'andar' ? y : 0;
  // (EN LA PELOTA, LA PALANCA ENTERA —22 dic 2026; el autor, del móvil como mando: «no sé si mejorar la sensibilidad o lo que sea, pero me cuesta
  // bastante golpear»—. Llegaba convertida en flechas: o nada o a tope, en ocho direcciones, y para apuntar había que esperar a que la puntería se
  // fuera abriendo, como con el teclado. Ahora llega tal cual, como el joystick de la pantalla: poco, anda poco; y apunta donde la pones)
  PAD.px = C.pal === 'palanca' ? x : 0; PAD.py = C.pal === 'palanca' ? y : 0;
}
/** Un botón del móvil: se pulsa en cuanto llega, sin esperar al siguiente fotograma (una pulsación corta, con el ordenador
 *  ocupado, podía caer entre dos y perderse); el mando estándar del móvil también se actualiza, para el fútbol. */
export function botonMovil(i, d) {
  const b = VPAD.buttons[i]; if (!b) return;
  b.pressed = b.touched = !!d; b.value = d ? 1 : 0; VPAD.timestamp = performance.now(); vivo[i] = VPAD.timestamp;
  const k = i + ':' + VPAD.index + VPAD.id;
  if (d && !held.has(k)) { const a = accion(ctxActual(), i); if (a) { held.set(k, a); if (a.key) tecla('keydown', a.key); else pulsar(a.el, true); } }
  else if (!d && held.has(k)) { suelta(held.get(k)); held.delete(k); }
}
/** Empieza a leer los mandos (se para solo cuando no queda ninguno). */
function leerMandos() { quieto = 0; if (!raf) raf = requestAnimationFrame(frame); }
addEventListener('gamepadconnected', leerMandos); leerMandos();   // (y, al abrir, el que ya estuviera conectado)
window.__consola = { get el() { return elegido(ctxActual())?.el || null; }, get luz() { return elegido(ctxActual())?.t || ''; }, get m() { return ctxActual().m; }, caminos: () => caminos(ctxActual()) };   // (para tools/prueba-consola.mjs)

/** La palanca del móvil (x, y de -1 a 1; y: adelante), tal como llega. */
export function palancaMovil(x, y) { VPAD.axes[0] = x; VPAD.axes[1] = -y; VPAD.timestamp = vivo.ej = performance.now(); }
// el vigilante: lo que el móvil mantiene pulsado (la palanca y los botones) lo repite cada poco; si en 1,5 s no se
// repite, es que el «soltar» se ha perdido por el camino (o el móvil se ha quedado sin señal) y se suelta aquí. Solo con
// un móvil que avisa de que repite (uno de antes no lo hace y se le soltaría Correr al segundo y medio)
const vivo = { ej: 0 };
let vigila = false;
/** El móvil avisa de que repite lo que mantiene pulsado: desde ahora, lo que no se repita se suelta solo. */
export function vigilaMovil(on) { vigila = !!on; vivo.ej = performance.now(); VPAD.buttons.forEach((b, i) => { vivo[i] = vivo.ej; }); }
setInterval(() => {
  if (!VPAD.connected || !vigila) return;
  const n = performance.now();
  if ((VPAD.axes[0] || VPAD.axes[1]) && n - vivo.ej > 1500) { VPAD.axes[0] = VPAD.axes[1] = 0; }
  VPAD.buttons.forEach((b, i) => { if (b.pressed && n - (vivo[i] || 0) > 1500) botonMovil(i, 0); });
}, 500);
let parche = false;
/** Enciende o apaga el mando del móvil: mientras está, sale en navigator.getGamepads como uno más. */
export function mandoMovil(on) {
  if (on && !parche) {
    parche = true;
    const real = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => [];
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => { const L = [...real()]; if (VPAD.connected) L.push(VPAD); return L; } });
  }
  VPAD.connected = PAD.movil = !!on; hayMovil(!!on); if (!on) vigila = false;
  if (!on) {   // (lo que el móvil dejó pulsado se suelta: si se corta a media carrera, el explorador no sigue corriendo)
    VPAD.axes.fill(0); VPAD.buttons.forEach(b => { b.pressed = false; b.value = 0; });
    const id = VPAD.index + VPAD.id; prev.delete(id); soltarTodo(id);
  } else leerMandos();
}
