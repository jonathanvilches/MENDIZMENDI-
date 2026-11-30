// El entorno real de cada frontón: lo que saca tools/entorno-real.mjs del mapa base y de la ortofoto del Instituto
// Geográfico Nacional (CC BY 4.0, scne.es) a partir de dónde está de verdad su frontis. Por frontón (su foto):
// { suelo, niveles, casas: [[ax, az, bx, bz, fondo, m², tejado]…], arboles: [[x, z, alto]…] } en metros de cancha, y los
// tres suelos (cerca, medio y lejos) en assets/frontones/entorno. pelota/lugar.js lo monta (campo, real).
const DATOS = import.meta.glob('./entorno/*.json', { eager: true, import: 'default' });
const SUELOS = import.meta.glob('../assets/frontones/entorno/*.webp', { eager: true, query: '?url', import: 'default' });
export const ENTORNO = {};
for (const [p, d] of Object.entries(DATOS)) { const id = p.split('/').pop().replace('.json', ''); ENTORNO[id] = { ...d, texturas: [0, 1, 2].map(n => SUELOS[`../assets/frontones/entorno/${id}-${n}.webp`] || null) }; }
