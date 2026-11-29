// La llegada al frontón: se quita el fondo de los campeonatos o el velo que tapaba la ida al frontón, después de dibujar
// las primeras imágenes del frontón (si no, asomaba un instante en negro), y el partido empieza en su plano. Sin vuelos de
// cámara: el de la final en el Labrit, la grúa del cubierto y la bajada a la plaza se quitaron a petición del autor
// (noviembre de 2026); la final tiene su propia entrada, la de «Gran final» (pelota/granFinal.js). (Las de los pueblos,
// desde lo alto, se quitaron antes: en el iPhone el pueblo entero visto desde arriba se pasaba de memoria; octubre de 2026.)
// El velo se quita cuando la cámara del partido ya está puesta (match.js, camPuesta): antes se quitaba a las tres imágenes,
// y en esas imágenes aún se veía la cámara del pueblo, fuera del frontón (grabación del autor del 20 de noviembre de 2026).
// (El vídeo de entrada de los campeonatos, el de los dos pelotaris chocando el puño, se quitó: el autor, 21 nov 2026.)

import { introDron } from './introDron.js';
import { isEU } from '../i18n.js';

// (window.__introDron: en las pruebas automáticas, con velo y con la intro del frontón, para verla)
const sinVelo = () => !window.__introDron && (!!window.__autoWin || !!navigator.webdriver);

/** La llegada a la cancha (G, el juego del pueblo; v, el frontón; m, el partido ya montado): fuera el velo, con la cámara
 *  del partido ya puesta y dos imágenes del frontón dibujadas */
export async function llegaFronton(G, v, m) {
  const veil = sinVelo() ? null : document.querySelector('.sport-bg.on');
  document.querySelector('.sport-bg')?.classList.remove('prep');   // (fuera el «Preparando el frontón…»: ya llega; townDeportes.js preparando)
  veil?.classList.add('tapa'); G.sportBackdrop?.(false);
  if (!veil || G.disposed) { veil?.classList.remove('tapa'); return; }
  // (antes, la intro del frontón con nombre: el vuelo de dron hasta la cancha, game/introDron.js. Fuera el velo en cuanto
  // la cámara del vuelo ya está puesta (dos imágenes); mientras, los pelotaris esperan en la contracancha y salen al acabar)
  let intro = null; try { intro = introDron(v, m, isEU() ? 'eu' : 'es'); } catch (e) { console.warn('intro', e); }
  if (intro) {
    await new Promise(r => { let n = 0; const f = () => { if (G.disposed || ++n >= 3) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    veil.classList.remove('tapa'); await intro.fin; intro.quita();
    return;
  }
  // (la cámara del partido: match.js la pone en cuanto empieza la salida de los pelotaris; como mucho, 4 s)
  const t0 = performance.now(); let frames = 0;
  const f = () => {
    if (G.disposed) { veil?.classList.remove('tapa'); return; }
    if ((m?.camPuesta || 0) > 0 || performance.now() - t0 > 4000) frames++;
    if (frames >= 2) veil.classList.remove('tapa'); else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
