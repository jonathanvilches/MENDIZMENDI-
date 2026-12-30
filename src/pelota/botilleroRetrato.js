// Los botilleros: sus datos y sus retratos (src/assets/pelota/botilleros: el busto, {id}-pilota.webp, para la charla y el bocadillo; la figura,
// {id}-pilota-full.webp, para su carta). Sin nada de 3D: lo lee también el menú, al elegir botillero.
/** Los botilleros que se pueden elegir junto al pelotari (el autor, 25 de noviembre de 2026: «que cuando elijas pelotari
 *  también puedas elegir entrenador… el palmarés del botillero, cuántas txapelas ha conseguido estando él como botillero»;
 *  «sería interesante que metieras alguna mujer también, botillera»). Inventados. meshy: su figura, diseñada entera en Meshy con sus
 *  movimientos (game/fronton.js, makeBotilleros); camiseta: su color en los menús (el botón y el borde de su retrato); txapelas y finales,
 *  como botillero; desde, el año en que empezó; estilo: lo que más mira (sale en su carta). girl: botillera. */
export const BOTILLEROS = [
  { id: 'patxi', meshy: 'botillero_patxi', nombre: 'Patxi', pueblo: 'Leitza', camiseta: '#2f8f5b', txapelas: 21, finales: 34, desde: 1998, estilo: { es: 'Ataque', eu: 'Erasoa' } },
  { id: 'koldo', meshy: 'botillero_koldo', nombre: 'Koldo', pueblo: 'Lekunberri', camiseta: '#d8c29a', txapelas: 14, finales: 25, desde: 1984, estilo: { es: 'Defensa', eu: 'Defentsa' } },
  { id: 'arantxa', meshy: 'botillero_arantxa', nombre: 'Arantxa', girl: true, pueblo: 'Etxalar', camiseta: '#e8b828', txapelas: 16, finales: 26, desde: 2003, estilo: { es: 'Velocidad', eu: 'Abiadura' } },
  { id: 'nekane', meshy: 'botillero_nekane', nombre: 'Nekane', girl: true, pueblo: 'Otsagabia', camiseta: '#e8762a', txapelas: 7, finales: 13, desde: 2015, estilo: { es: 'Volea', eu: 'Bolea' } },
  { id: 'ainhoa', meshy: 'botillero_ainhoa', nombre: 'Ainhoa', girl: true, pueblo: 'Altsasu', camiseta: '#6f9bd1', txapelas: 9, finales: 18, desde: 2009, estilo: { es: 'Cabeza', eu: 'Burua' } },
];
export const botilleroDe = (id) => BOTILLEROS.find(b => b.id === id) || BOTILLEROS[0];
const R = import.meta.glob('../assets/pelota/botilleros/*-pilota*.webp', { eager: true, query: '?url', import: 'default' });
const suyo = (B, s) => R[`../assets/pelota/botilleros/${B?.id}-pilota${s}.webp`];
export const retratoBotillero = (B) => suyo(B, '') || '';
export const figuraBotillero = (B) => suyo(B, '-full') || retratoBotillero(B);
