// CADA JUEGO, SU PARTIDA (22 dic 2026; el autor: «Hay que desvincular un juego de otro» y «recuerda separa los dos juegos»). Herri Pilota y
// Herriz Herri se abren desde la misma dirección y el navegador les da el mismo almacén: compartían el nombre, las monedas, los campeonatos, los
// ajustes, el «modo sencillo» y hasta el móvil emparejado como mando (por eso el móvil abría la pantalla del otro juego). Desde hoy cada uno guarda
// con su marca delante —«herripilota-» y «herrizherri-»— y ninguno lee ni toca lo del otro. La primera vez que se abre Herri Pilota, lo que ya había
// se copia a lo suyo, para que nadie pierda nada: lo hace index.html, antes de que arranque el juego («partida-propia»).
// TODO LO QUE SE GUARDE EN localStorage O sessionStorage SE PIDE CON clave('…'): nunca con el nombre escrito a mano.
const W = typeof window !== 'undefined' ? window : {};
export const MARCA = W.__PILOTA__ || /[?&]app=pilota\b/.test(W.location?.search || '') ? 'herripilota-' : 'herrizherri-';
export const clave = (k) => MARCA + k;
/** El nombre de este juego, para lo que se ve: el trinquete de la casa, lo que se comparte… */
export const JUEGO = MARCA === 'herripilota-' ? 'Herri Pilota' : 'Herriz Herri';
