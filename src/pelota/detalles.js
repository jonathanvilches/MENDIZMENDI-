// CREA TU PELOTARI: LOS DETALLES QUE ELIGE CADA UNO (27 dic 2026). El autor, 24 dic: «¿Hay alguna opción de poder crear nuestro propio pelotari? … elegir
// la cara, el color del pelo, el color de las muñequeras. Poder añadir algún detalle»; y «qué cabeza queremos, qué cara, si podemos personalizar el color,
// por ejemplo, de las muñequeras o de las zapatillas». La cara —la cabeza— es uno de los 22 de la plantilla (ui/pelotariFig.js, tuAspectoId:
// settings.pelotari10); aquí, el color de las muñequeras, el de las zapatillas y el de su suela (settings.munecas, settings.zapas y settings.suelas —la suela, desde el 28 dic: «Que se
// pueda cambiar la suela»—: el id de uno de estos colores). Va en el
// perfil, así que cada perfil tiene los suyos (util/clave.js). La camiseta no se elige: azul o colorada, la que toque en el partido.
// En el partido lo pone actors/camisetaReal.js (ponDetalles), al vestir a tu pelotari (game/fronton.js); la pantalla es web/pilotaPelotari.js.
import { profile, saveProfile } from '../game/profile.js';

// (hex: el color en el partido —sin él, como viene: blanco—; ver: con el que se enseña el botón)
export const COLORES = [
  { id: 'blanco', hex: '', ver: '#f4f4ef', es: 'Blanco', eu: 'Zuria' },
  { id: 'negro', hex: '#23232b', ver: '#23232b', es: 'Negro', eu: 'Beltza' },
  { id: 'rojo', hex: '#d92a32', ver: '#d92a32', es: 'Rojo', eu: 'Gorria' },
  { id: 'azul', hex: '#1f6fe0', ver: '#1f6fe0', es: 'Azul', eu: 'Urdina' },
  { id: 'verde', hex: '#1f9e55', ver: '#1f9e55', es: 'Verde', eu: 'Berdea' },
  { id: 'amarillo', hex: '#f2c21b', ver: '#f2c21b', es: 'Amarillo', eu: 'Horia' },
  { id: 'rosa', hex: '#ff4fa3', ver: '#ff4fa3', es: 'Rosa', eu: 'Arrosa' },
  { id: 'morado', hex: '#8a3ff0', ver: '#8a3ff0', es: 'Morado', eu: 'Morea' },
];
const POR = Object.fromEntries(COLORES.map(c => [c.id, c]));
export const colorDe = (id) => POR[id] || COLORES[0];
/** Lo que se elige, en el orden de la pantalla */
export const DETALLES = ['munecas', 'zapas', 'suelas'];
/** Lo elegido por el que juega: { munecas, zapas, suelas }, cada uno un color de COLORES */
export const detallesElegidos = () => { let s = {}; try { s = profile().settings || {}; } catch (e) { /* sin perfil */ } return Object.fromEntries(DETALLES.map(k => [k, colorDe(s[k])])); };
/** Para el partido, de lo elegido en un perfil ({ munecas, zapas, suelas }, ids): { muneca, zapa, suela } en '#rrggbb' ('' = como viene; la suela viene celeste,
 *  así que la blanca también se pinta) */
export const detallesDe = (s) => ({ muneca: colorDe(s?.munecas).hex, zapa: colorDe(s?.zapas).hex, suela: colorDe(s?.suelas).ver });
/** Lo mismo, del que juega */
export const detallesTuyos = () => { const d = detallesElegidos(); return detallesDe({ munecas: d.munecas.id, zapas: d.zapas.id, suelas: d.suelas.id }); };
/** Guarda un detalle: cual, uno de DETALLES; id, el de un color */
export function ponDetalle(cual, id) { if (!DETALLES.includes(cual) || !POR[id]) return; const P = profile(); (P.settings ||= {})[cual] = id; saveProfile(); }
