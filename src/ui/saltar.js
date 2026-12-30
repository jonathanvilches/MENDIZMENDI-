// «SALTAR», UNO SOLO PARA TODO (30 dic 2026; el autor: «algunos pasos no puedo saltarlos desde el mando móvil, como por ejemplo justo antes de lanzar la chapa»): el vuelo hasta la
// cancha, la salida de los pelotaris, la fila con los jueces, la vuelta a su sitio, la presentación de la final y las repeticiones. Cada paso escuchaba por su cuenta los toques y las
// teclas, y casi ninguno decía que se podía saltar: ni en la pantalla ni en el móvil de mando, que mientras tanto enseñaba los botones de golpear. Ahora el botón es siempre el
// mismo y está siempre en el mismo sitio, abajo a la derecha; tocar en cualquier otra parte o pulsar una tecla vale igual, y el móvil lo copia entero (mando/contextos.js, saltable).
import { esc } from '../util/html.js';
import { isEU } from '../i18n.js';

const MUDAS = ['shift', 'control', 'alt', 'meta'];
let pila = [];
/** Lo que se puede saltar ahora mismo: { el: su botón, tit: lo que se está viendo }, o null. (Para el mando del móvil) */
export const saltable = () => { const s = pila[pila.length - 1]; return s?.el.isConnected ? s : null; };

/** Pone «Saltar» y espera el toque. hace(): lo que pasa al saltar, una sola vez. tit: lo que se está viendo («Repetición»). espera: los milisegundos del principio en que no cuenta
 *  nada, que el toque que abrió este paso no lo cierre. donde: el elemento en que va. Devuelve la función que lo quita. */
export function saltar(hace, { tit = '', espera = 400, donde = document.body } = {}) {
  const el = document.createElement('div'), t0 = performance.now(); let fuera = false;
  el.className = 'hp-saltar'; el.innerHTML = `<button type="button">${esc(isEU() ? 'Saltatu' : 'Saltar')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5l8 7-8 7zM12 5l8 7-8 7z"/></svg></button>`;
  const quita = () => { if (fuera) return; fuera = true; pila = pila.filter(x => x !== yo); for (const t of ['pointerdown', 'keydown']) removeEventListener(t, oye, true); el.remove(); };
  const oye = (e) => {
    if (e.type === 'keydown' && MUDAS.includes(e.key.toLowerCase())) return;
    if (!yo.vale() || pila[pila.length - 1] !== yo) return;
    e.stopPropagation(); quita();
    // (lo que quede de ese mismo toque no cae en lo que salga debajo: el «¡A jugar!» de la ventana siguiente)
    if (e.type === 'pointerdown') { const traga = (c) => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', traga, { capture: true, once: true }); setTimeout(() => removeEventListener('click', traga, true), 450); }
    hace();
  };
  const yo = { el: el.firstElementChild, tit, vale: () => !fuera && performance.now() - t0 >= espera };
  yo.el.addEventListener('click', () => { if (yo.vale()) { quita(); hace(); } });   // (pulsado con el móvil de mando o con un lector de pantalla: un clic sin toque)
  pila.push(yo); for (const t of ['pointerdown', 'keydown']) addEventListener(t, oye, true);
  donde.appendChild(el);
  return quita;
}
