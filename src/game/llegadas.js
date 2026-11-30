// La llegada al frontón: se quita el fondo de los campeonatos o el velo que tapaba la ida al frontón, después de dibujar
// las primeras imágenes del frontón (si no, asomaba un instante en negro), y el partido empieza en su plano. Sin vuelos de
// cámara: el de la final en el Labrit, la grúa del cubierto y la bajada a la plaza se quitaron a petición del autor
// (noviembre de 2026); la final tiene su propia entrada, la de «Gran final» (pelota/granFinal.js). (Las de los pueblos,
// desde lo alto, se quitaron antes: en el iPhone el pueblo entero visto desde arriba se pasaba de memoria; octubre de 2026.)
// El velo se quita cuando la cámara del partido ya está puesta y dibujada (match.js, camPuesta y dronPuesta): antes se quitaba
// a las tres imágenes, y en esas imágenes aún se veía la cámara del pueblo, fuera del frontón (grabación del autor del 20 de
// noviembre de 2026; y otra vez el 30, con la intro de dron: ver «dibujado», abajo).
// (El vídeo de entrada de los campeonatos, el de los dos pelotaris chocando el puño, se quitó: el autor, 21 nov 2026.)

import { introDron } from './introDron.js';
import { isEU } from '../i18n.js';

// (window.__introDron: en las pruebas automáticas, con velo y con la intro del frontón, para verla)
const sinVelo = () => !window.__introDron && (!!window.__autoWin || !!navigator.webdriver);

/** La llegada a la cancha (G, el juego del pueblo; v, el frontón; m, el partido ya montado): fuera el velo, con la cámara
 *  del partido ya puesta y dos imágenes del frontón dibujadas */
export async function llegaFronton(G, v, m) {
  const veil = sinVelo() ? null : document.querySelector('.sport-bg.on');
  // (el «Preparando el frontón…» sigue hasta que el velo se va de verdad, fuera(): townDeportes.js preparando)
  const sinPrep = () => document.querySelector('.sport-bg')?.classList.remove('prep'), fuera = () => { veil?.classList.remove('tapa'); sinPrep(); };
  veil?.classList.add('tapa'); G.sportBackdrop?.(false);
  if (!veil || G.disposed) { fuera(); return; }
  // EL VELO SE QUITA CON EL PARTIDO YA DIBUJADO (30 nov 2026; el autor, en Herri Pilota: «antes de un partido me ha salido una
  // captura, un frame del explorador»). Se cuentan las imágenes del JUEGO con la cámara del partido ya puesta (m.dronPuesta
  // en el vuelo, m.camPuesta sin él: pelota/match.js), no las del navegador: mientras el motor compila a los pelotaris y al
  // público (engine/runtime.js, holds) ni mueve ni dibuja, y el lienzo se queda con la última imagen del pueblo, la de la
  // cámara de detrás del explorador. Antes, a las tres imágenes del navegador el velo se iba y esa imagen quedaba a la vista
  // lo que tardara la compilación. El tope no va por reloj: en un móvil lento la compilación sola pasa de 12 s, y un tope
  // de 12 s quitaba el velo justo al acabar, con la imagen del pueblo aún en el lienzo. Se cuentan las imágenes en las que
  // el motor NO está parado (libres): si en 300 de esas la cámara del partido no ha llegado, algo ha fallado y se quita
  // igual, para no dejar a nadie detrás del velo; y a los 45 s, pase lo que pase
  const dibujado = (cuenta) => new Promise(r => { const t0 = performance.now(); let n = 0, libres = 0;
    const f = () => { if (G.disposed || libres > 300 || performance.now() - t0 > 45000) return r(); if (!G.rt?.holds) libres++; if (cuenta() >= 2) n++; if (n >= 2) r(); else requestAnimationFrame(f); };
    requestAnimationFrame(f); });
  // (antes, la intro del frontón con nombre: el vuelo de dron hasta la cancha, game/introDron.js. Fuera el velo en cuanto
  // la cámara del vuelo ya está puesta (dos imágenes); mientras, los pelotaris esperan en la contracancha y salen al acabar)
  let intro = null; try { intro = introDron(v, m, isEU() ? 'eu' : 'es'); } catch (e) { console.warn('intro', e); }
  if (intro) {
    await dibujado(() => m?.dronPuesta || 0);
    fuera(); intro.arranca?.(); await intro.fin; intro.quita();
    return;
  }
  // (la cámara del partido: match.js la pone en cuanto empieza la salida de los pelotaris, al acabar esta llegada)
  dibujado(() => m?.camPuesta || 0).then(fuera);
}
