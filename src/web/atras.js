// EL BOTÓN «ATRÁS» DEL MÓVIL (28 dic 2026, la auditoría «como si saliera online»). En un Android —y en el iPhone, deslizando desde el borde—, «atrás» sacaba del juego de
// golpe: en mitad de un partido, en Ajustes o en el menú, daba igual. Ahora hace lo mismo que Escape, que es lo que ya hacía en la app de las tiendas: cierra la ventana
// que haya encima, abre o cierra la pausa, vuelve del menú a la portada; y solo en la portada, sale. Este archivo lo usan las dos: la web (atrasWeb, desde web/pilota.js) y
// la app (web/nativo.js). Lo vigila tools/prueba-atras.mjs.
import { portada, ventanaEncima } from '../ui/encima.js';
import { DESDE_HERRIZ, aHerrizHerri } from './desdeHerriz.js';
const alto = (e) => e.getClientRects().length > 0;
/** ¿Se está en la portada, sin nada abierto encima? */
export const enPortada = () => !!portada() && !ventanaEncima() && ![...document.querySelectorAll('#dialog, .pfx, .mnd-ov')].some(alto);
export const tecla = (key) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { key, code: key, bubbles: true, cancelable: true })); };

// LAS PANTALLAS QUE NO ATENDÍAN A ESCAPE (28 dic 2026; lo encontró tools/prueba-mandotodo.mjs, el juego entero con el móvil de mando): «El Circuito»
// tiene su botón de volver y nadie le había puesto la tecla: ni Escape, ni «atrás» del móvil, ni el del mando salían de ella. En vez de ponérsela solo a esa, aquí, para todas: si al
// acabar la tecla nadie la ha usado y la ventana de encima sigue siendo la misma, se pulsa su botón de volver
let conEscape = false;
export function escapeVuelve() {
  if (conEscape || typeof addEventListener === 'undefined') return; conEscape = true; let antes = null;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') antes = ventanaEncima(); }, true);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !antes || ventanaEncima() !== antes || [...document.querySelectorAll('#dialog, .pfx, .mnd-ov')].some(alto)) return;
    const b = antes.querySelector('.pt-atras'); if (b && !b.disabled && alto(b)) { e.preventDefault(); b.click(); }
  });
}

// En la web, el navegador solo sabe ir a la página de antes. Así que se le ponen delante unas páginas de mentira —la misma, con su cuenta en history.state—: cada «atrás»
// gasta una y avisa (popstate), y al siguiente toque se reponen. Son tres, y no una, porque Chrome se salta las que se ponen sin que nadie haya tocado la pantalla: así
// valen también tres «atrás» seguidos (Ajustes, menú, portada).
const N = 3, cuenta = () => +history.state?.hpAtras || 0;
let puesto = false;
export function atrasWeb() {
  if (puesto || typeof history === 'undefined') return; puesto = true;
  let k = cuenta(), saliendo = 0;
  const repone = () => { if (saliendo) return; try { while (k < N) { history.pushState({ hpAtras: k + 1 }, ''); k++; } } catch (e) { /* un navegador que no deja: como estaba */ } };
  for (const t of ['pointerup', 'keyup']) addEventListener(t, (e) => { if (e.isTrusted) repone(); }, { capture: true, passive: true });
  const sal = (n) => { history.go(-(n + 1)); clearTimeout(saliendo); saliendo = setTimeout(() => { saliendo = 0; if (cuenta()) history.go(-cuenta()); }, 500); };   // (si no hay página de antes —el juego instalado—, se queda en la primera: el siguiente «atrás» lo cierra)
  addEventListener('popstate', () => {
    const n = cuenta(), antes = k; k = n; if (n >= antes) return;   // (hacia delante: nada)
    if (DESDE_HERRIZ && !saliendo && enPortada()) { aHerrizHerri(); return; }   // (abierta desde Herriz Herri: de la portada, de vuelta a él)
    if (saliendo || enPortada()) { if (n || saliendo) sal(n); else history.back(); return; }
    tecla('Escape');
  });
}
