// CON QUÉ SE JUEGA AHORA MISMO (31 dic 2026; el autor: «Y que detecte si es mando de consola, mando móvil, teclado y móvil»). Lo decide lo último que se ha usado, y lo dice un solo
// sitio, <html data-control>:
//   · consola: un mando de verdad, por Bluetooth o con cable (y data-consola, de qué clase es, para dibujar sus botones: ps, xbox o switch);
//   · mando: el móvil que hace de mando, desde que se conecta (y la clase con-mando, que usan los dos juegos);
//   · teclado: el teclado y el ratón;
//   · dedo: la pantalla del móvil o de la tableta.
// De ahí sale todo lo que cambia en la pantalla: los botones y el joystick, las teclas, los dibujos de «Cómo se golpea». Antes cada cosa lo miraba por su cuenta y una sola vez, al
// abrir el partido: con un teclado en la tableta, o con un mando de consola en el móvil, salían los botones del dedo. En Herriz Herri, lo de siempre: el dedo o el teclado, según el
// dispositivo. Lo vigila tools/prueba-consola.mjs
//   En el HTML: .de-bot, lo que se lee jugando con el dedo o con el móvil de mando (el nombre del botón); .de-tec, con el teclado (la tecla); .de-con, con el mando de consola (su botón)
import { TACTIL } from '../util/tactil.js';
import { PILOTA } from '../util/clave.js';
import { pantallaDespierta } from '../util/despierta.js';

const raiz = typeof document !== 'undefined' ? document.documentElement : null, BASE = TACTIL ? 'dedo' : 'teclado';
let movil = false;
const pon = (c, clase = '') => {
  if (raiz.dataset.control !== c) { raiz.dataset.control = c; if (PILOTA) raiz.classList.toggle('con-mando', c === 'mando'); pantallaDespierta(c === 'mando' || c === 'consola'); }
  if (c !== 'consola') delete raiz.dataset.consola; else if (raiz.dataset.consola !== clase) raiz.dataset.consola = clase;
};
/** 'consola', 'mando', 'teclado' o 'dedo' */
export const control = () => raiz?.dataset.control || BASE;
const DE = (id) => (/dualsense|dualshock|playstation|sony|054c|\bps[345]\b/i.test(id) ? 'ps' : /nintendo|switch|joy-?con|057e|pro controller/i.test(id) ? 'switch' : 'xbox');
/** Se ha tocado un mando de consola: devuelve si ya se estaba jugando con él (si no, ese primer toque en un menú solo enseña qué está señalado) */
export function tocaConsola(gp) { const ya = control() === 'consola'; pon('consola', DE(gp.id)); return ya; }
/** El mando de consola se ha ido: devuelve si se estaba jugando con él */
export function quitaConsola() { if (control() !== 'consola') return false; pon(movil ? 'mando' : BASE); return true; }
/** El móvil de mando se ha conectado o se ha ido */
export function hayMovil(si) { if (!PILOTA) { raiz.classList.toggle('con-mando', si); return; } if (si === movil) return; movil = si; if (si) pon('mando'); else if (control() === 'mando') pon(BASE); }
/** Se ha tocado el móvil de mando */
export function tocaMovil() { if (PILOTA && movil) pon('mando'); }
// LOS BOTONES, ESCONDIDOS (1 ene 2027; el autor, con el móvil duplicado en la tele: «eliminar los controles del mando y que no se vean en la televisión»). Una página web no puede saber si la
// pantalla se está duplicando, ni enseñar en la tele otra cosa que lo que hay en el móvil: lo dice quien juega, en Ajustes › «Jugar en la tele» o en el menú del partido. La palanca y los golpes
// siguen en su sitio y funcionando, sin verse: se juega mirando a la tele. Vale hasta que se cierra el juego: otro día, con el móvil en la mano, los botones están
/** ¿Están escondidos la palanca y los botones de la pantalla? */
export const escondidos = () => !!raiz?.classList.contains('sin-botones');
export const escondeBotones = (si) => { raiz?.classList.toggle('sin-botones', !!si); };

if (raiz) pon(BASE);
if (raiz && PILOTA) {
  const JUEGA = /^(arrow(up|down|left|right)|[wasdjkl]| |shift|enter|tab)$/i;   // (las de jugar y las de andar por los menús: con el móvil de mando puesto, subir el volumen no es volver al teclado)
  addEventListener('keydown', (e) => { if (e.isTrusted && JUEGA.test(e.key) && !e.target.matches?.('input:not([type=checkbox], [type=radio], [type=range]), textarea')) pon('teclado'); }, true);
  addEventListener('pointerdown', (e) => { if (!e.isTrusted) return; if (e.pointerType !== 'mouse') pon('dedo'); else if (control() === 'consola') pon(movil ? 'mando' : BASE); }, true);
  addEventListener('pointermove', (e) => { if (e.isTrusted && e.pointerType === 'mouse' && control() === 'consola' && Math.hypot(e.movementX, e.movementY) > 3) pon(movil ? 'mando' : BASE); }, true);
}
