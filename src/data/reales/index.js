// Pueblos con su trazado de verdad: un JSON por pueblo (tools/pueblo-real.py y tools/pueblo-real-juego.py), que solo se
// descarga al entrar en él. Las casas, calles, ríos, puentes y plazas son de OpenStreetMap (ODbL, por Overture Maps) y el
// relieve de EU-DEM (Copernicus): ver LICENCIA.txt en esta carpeta. Con ?real=0 en la dirección se juega el pueblo
// generado de siempre (para comparar, o si algo fallara).
// Son solo de Herriz Herri: Herri Pilota no los pide nunca y la app de las tiendas ni los lleva (vite.config.js, sinMapas). El autor, 29 dic 2026: «Creo que aún quedan rastros
// de OpenStreetMap»; por detrás de su menú se levantaba el Lesaka de verdad, que nadie veía. Lo vigila tools/prueba-mapas.mjs.
import { expand } from './compacto.js';
import { JUEGO } from '../../util/clave.js';
const PILOTA = JUEGO === 'Herri Pilota';
const FILES = import.meta.glob('./*.json', { import: 'default' });
export const REAL_IDS = Object.keys(FILES).map(k => k.slice(2, -5));
// (y los que solo salen así en el mapa del inicio, con su maqueta, porque se juegan con su propio escenario, como Pamplona)
const SOLO_MAPA = import.meta.glob('./mapa/*.json', { import: 'default' });
export const MAPA_IDS = [...REAL_IDS, ...Object.keys(SOLO_MAPA).map(k => k.slice(7, -5))];
export const ATRIBUCION = '© OpenStreetMap contributors (ODbL) · Overture Maps · relieve EU-DEM (Copernicus)';
/** ¿Se juega este pueblo con su trazado de verdad? */
export function realEnabled(id) {
  if (PILOTA || !FILES[`./${id}.json`]) return false;
  try { if (new URLSearchParams(location.search).get('real') === '0') return false; } catch (e) { /* sin dirección */ }
  return true;
}
/** Los datos de un pueblo para el mapa del inicio: los de verdad, también los que solo se usan en el mapa (o null). */
export async function loadMapa(id) {
  const f = FILES[`./${id}.json`] || SOLO_MAPA[`./mapa/${id}.json`];
  try { return f ? expand(await f()) : null; } catch (e) { console.warn('pueblo real', id, e); return null; }
}
/** Los datos del pueblo (o null si no se pudieron cargar: entonces se juega el generado). */
export async function loadReal(id) {
  try { return expand(await FILES[`./${id}.json`]()); } catch (e) { console.warn('pueblo real', id, e); return null; }
}
