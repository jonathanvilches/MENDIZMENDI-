// Las fotos de campeón de «El Frontis»: una por pelotari, sola —con la copa y el puño arriba— y de pareja —con la copa en la mano de fuera—, de
// rojo y de azul (tools/campeones-fotos.mjs). Solo las direcciones: cada foto se lee al salir en la portada.
const FOTOS = import.meta.glob('../assets/campeones/*/*.webp', { eager: true, query: '?url', import: 'default' });
/** Los pelotaris que tienen foto: 'nuevo', 'chico1'… */
export const CON_FOTO = [...new Set(Object.keys(FOTOS).map(f => f.match(/solo-(\w+)\.webp$/)?.[1]).filter(Boolean))];
export const fotoCampeon = (tipo, quien, color) => FOTOS[`../assets/campeones/${color === 'rojo' ? 'rojo' : 'azul'}/${tipo === 'par' ? 'par' : 'solo'}-${quien}.webp`] || '';
