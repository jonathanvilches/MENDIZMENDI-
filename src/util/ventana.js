// EL TAMAÑO DE LA VENTANA, SIN PREGUNTARLO EN MITAD DE CADA IMAGEN (25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»).
// `innerWidth` e `innerHeight` no son un número guardado: cada vez que se leen, el navegador tiene que dejar la página recolocada antes de contestar. El
// dibujo del partido los leía en cada imagen —¿de pie o tumbado?—, después de que el marcador hubiera escrito sus cosas, así que la página se recolocaba
// dos veces por imagen; en la imagen de un golpe o de un tanto, que es cuando más cambia el marcador, eso eran 6 ms de más en un ordenador (medido con el
// perfil: la línea que más tardaba de todo el dibujo). Aquí se guardan: se miden al cambiar la ventana de tamaño o de postura y al empezar cada imagen,
// cuando la página está recién colocada y preguntar no cuesta (engine/runtime.js, loop). Lo vigila tools/prueba-fijos.mjs, F14.
export const VENTANA = { w: 1280, h: 720 };
/** Vuelve a medir la ventana. Devuelve si ha cambiado. */
export function mideVentana() {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth, h = window.innerHeight, cambia = w !== VENTANA.w || h !== VENTANA.h; VENTANA.w = w; VENTANA.h = h; return cambia;
}
if (typeof window !== 'undefined') {
  mideVentana(); addEventListener('resize', mideVentana); addEventListener('orientationchange', mideVentana); window.visualViewport?.addEventListener?.('resize', mideVentana);
}

// (Y LO QUE TENGA QUE MEDIR LA PÁGINA —la caja de un botón, qué hay bajo un punto—, AL EMPEZAR LA IMAGEN SIGUIENTE: en mitad del paso del juego, con el
// marcador recién escrito, cada medida le cuesta al navegador recolocar la página —el vigía del partido lo hacía una vez por segundo, en pleno peloteo:
// 14 ms, medido—. alEmpezarImagen(f) lo deja para el principio de la imagen siguiente, cuando la página está recién colocada; empiezaImagen() lo llama
// el bucle del juego —engine/runtime.js, loop— antes de nada)
const cola = [];
export function alEmpezarImagen(f) { if (cola.length > 20) cola.shift(); cola.push(f); }
export function empiezaImagen() {
  mideVentana(); if (!cola.length) return;
  for (const f of cola.splice(0)) { try { f(); } catch (e) { /* una medida que falla no para el juego */ } }
}
