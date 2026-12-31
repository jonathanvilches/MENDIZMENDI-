// Si se juega con el dedo: en el móvil y en la tableta, donde el dedo es la forma principal de señalar (pointer: coarse).
// Solo entonces salen los controles de pantalla (la palanca y los botones de jugar). En un ordenador, aunque su pantalla
// sea táctil, manda el ratón y no salen nunca; tampoco en una tele. Esto dice cómo es el dispositivo; con qué se está
// jugando ahora mismo —el dedo, el teclado, el móvil de mando o un mando de consola—, mando/control.js.
export const TACTIL = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
if (typeof document !== 'undefined') document.documentElement.classList.toggle('tactil', TACTIL);
