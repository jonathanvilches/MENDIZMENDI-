// LAS HOJAS DE ESTILO DE CADA PANTALLA (30 dic 2026, limpieza a fondo). Cada pantalla pone la suya la primera vez que se abre. Lo hacía cada archivo a su manera —37
// copias de lo mismo— y todas al final de la cabecera: cuando dos reglas pesan igual manda la que va después, así que la misma pantalla salía distinta según por dónde se
// entrara. Ajustes abierto desde la portada llevaba la separación de las pantallas base y, abierto tras pasar por el menú, la suya. Ahora se ponen todas aquí y siempre en el
// mismo orden: primero las comunes, después las de cada pantalla, que son las que afinan. Lo vigila tools/estilos-orden.mjs (en errores-fijos.mjs).
const COMUNES = ['vm-css', 'hp-css', 'tq-css', 'tq-css-circ', 'tq-css-menu', 'pt-css', 'pm-css', 'lg-css', 'ms-css', 'ly-css', 'ef-css', 'c3-css', 'frg-css', 'sala-css'];
/** Pone en la página, una sola vez, la hoja de estilo «id» */
export function ponEstilo(id, css) {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const n = COMUNES.indexOf(id), puesto = n < 0 ? COMUNES.length : n, st = document.createElement('style');
  st.id = id; st.dataset.orden = puesto; st.textContent = css;
  document.head.insertBefore(st, [...document.head.querySelectorAll('style[data-orden]')].find(s => +s.dataset.orden > puesto) || null);
}
