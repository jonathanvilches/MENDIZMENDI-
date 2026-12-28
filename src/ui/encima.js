// CUÁL ES LA VENTANA DE ENCIMA (28 dic 2026, la auditoría «como si saliera online»). Lo preguntan Escape, el botón «atrás», las flechas y el mando del móvil, y cada pantalla lo
// decidía por su cuenta: la última que se había puesto en la página. Pero Herri Pilota prepara el menú por detrás de la portada: quien abría Ajustes nada más verla tenía, un
// segundo después, el menú «encima» —puesto más tarde, y tapado—, y ni «atrás» ni Escape cerraban Ajustes. Ahora se decide aquí, y solo aquí: por la altura a la que se ve cada
// una (z-index) y, a la misma, la última; y lo que tapa la portada no cuenta. Lo vigilan tools/encima-fija.mjs y tools/prueba-atras.mjs (A3)
const altura = (e) => +getComputedStyle(e).zIndex || 0, abiertas = () => [...document.querySelectorAll('.lg-root:not(.out)')];
/** La portada de Herri Pilota, si está puesta (no la que ya se va) */
export const portada = () => { const p = document.getElementById('hp-inicio'); return p && !p.classList.contains('sale') ? p : null; };
/** La ventana (.lg-root) que se ve encima de todas, o null */
export function ventanaEncima() {
  const p = portada(), tapa = p ? altura(p) : -1; let mejor = null, h = -1;
  for (const e of abiertas()) { const z = altura(e); if (z > tapa && z >= h) { mejor = e; h = z; } }
  return mejor;
}
/** ¿Está ya montada, por debajo de la portada, la pantalla que se verá al quitarla? (Ajustes o los perfiles, abiertos encima de la portada, no lo son) */
export const montadaDebajo = () => { const p = portada(), tapa = p ? altura(p) : Infinity; return abiertas().some(e => altura(e) < tapa); };
