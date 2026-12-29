// EL RATÓN QUIETO NO ELIGE (29 dic 2026). Las tarjetas se marcan con pasar el ratón por encima, y el navegador también avisa cuando es la fila la que se mueve
// debajo de un ratón parado: con las flechas del teclado, al abrirse la pantalla o al saltar a otro tipo de cancha, se quedaba elegida la que le caía debajo, no la
// que se había pedido, y se abría otro frontón. Aquí solo cuenta el ratón que de verdad se ha movido. tools/prueba-menu.mjs (M5) lo vigila
let x = NaN, y = NaN, va = false;
if (typeof document !== 'undefined') document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; va = e.clientX !== x || e.clientY !== y; x = e.clientX; y = e.clientY; }, { capture: true, passive: true });
/** Llama a hace(e) cuando el ratón, moviéndose, pasa por encima de algo de el (y con el dedo, al tocarlo). Devuelve cómo quitarlo */
export function alPasar(el, hace) {
  const entra = (e) => { if (e.pointerType !== 'mouse' || (x === x && (e.clientX !== x || e.clientY !== y))) hace(e); }, mueve = (e) => { if (e.pointerType === 'mouse' && va) hace(e); };
  el.addEventListener('pointerover', entra); el.addEventListener('pointermove', mueve, { passive: true });
  return () => { el.removeEventListener('pointerover', entra); el.removeEventListener('pointermove', mueve); };
}
