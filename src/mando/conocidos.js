// LOS MÓVILES CONOCIDOS (29 dic 2026): los que ya han hecho de mando en este ordenador, para que la próxima vez se conecten solos. Cada móvil tiene SU llave —antes era una sola,
// la del QR, para todos y para siempre—, así que se puede olvidar uno sin tocar a los demás, y una foto del QR no vale para nada.
//  · El tuyo se recuerda; el del segundo jugador del uno contra uno, que puede ser de una visita, solo mientras siga abierto el juego.
//  · Como mucho cuatro, y el que lleva noventa días sin venir se olvida solo.
//  · Cada vez que llama, un móvil dice un número más alto que la vez anterior: una llamada grabada y vuelta a mandar no vale.
// casa: el secreto de la sala donde llaman los conocidos, una para todos (cifra.js, salaDeCasa).
import { clave, claveHerriz, DESDE_HERRIZ } from '../util/clave.js';
import { a64, azar, nuevoSecreto, SECRETO } from './cifra.js';
const nombre = DESDE_HERRIZ ? claveHerriz : clave;   // (Herri Pilota, abierto desde Herriz Herri: el mismo móvil, sin emparejarlo otra vez)
const GUARDA = nombre('mando-v2'), MAX = 4, DIAS = 90 * 864e5, ID = /^[A-Za-z0-9_-]{12}$/;
const cajon = (cual) => { try { return globalThis[cual]; } catch (e) { return null; } };   // (sin permiso para guardar: solo mientras esté abierto)
const lee = (cual) => { try { const g = JSON.parse(cajon(cual)?.getItem(GUARDA) || 'null'); return g && SECRETO.test(g.casa) && Array.isArray(g.moviles) ? g : null; } catch (e) { return null; } };
const bueno = (m) => ID.test(m?.id || '') && SECRETO.test(m.clave || '') && Number.isSafeInteger(m.n) && Date.now() - m.visto < DIAS;

let casa = '', moviles = [];   // [{ id, clave, n: el número de su última llamada, visto: cuándo, fijo }]
{
  const siempre = lee('localStorage'), rato = lee('sessionStorage'); casa = (siempre || rato)?.casa || '';
  for (const [g, fijo] of [[siempre, true], [rato, false]]) if (g?.casa === casa) moviles.push(...g.moviles.filter(bueno).map(m => ({ ...m, fijo })));
  try { localStorage.removeItem(nombre('mando-v1')); } catch (e) { /* sin guardar */ }   // (el código de antes, uno para todos: ya no abre nada)
}
function guarda() {
  for (const [cual, fijo] of [['localStorage', true], ['sessionStorage', false]]) {
    const L = moviles.filter(m => m.fijo === fijo).map(({ id, clave: c, n, visto }) => ({ id, clave: c, n, visto }));
    try { if (L.length) cajon(cual)?.setItem(GUARDA, JSON.stringify({ casa, moviles: L })); else cajon(cual)?.removeItem(GUARDA); } catch (e) { /* sin guardar */ }
  }
}
export const cuantos = () => moviles.length;
export const conocidos = () => ({ casa, moviles });
/** El móvil conocido que dice ser id, o undefined */
export const quien = (id) => moviles.find(m => m.id === id);
/** Uno que acaba de leer el QR: estrena llave. antes: quien dice que era, si ya venía (se queda con su nombre y se tira su llave vieja) */
export function alta({ antes, fijo }) {
  const era = quien(antes), m = { id: era?.id || a64(azar(9)), clave: nuevoSecreto(), n: 0, visto: Date.now(), fijo: !!(fijo || era?.fijo) };
  casa ||= nuevoSecreto(); moviles = [m, ...moviles.filter(x => x !== era)].sort((a, b) => b.visto - a.visto).slice(0, MAX); guarda(); return m;
}
/** Llama un conocido, con su número: true si vale, false si ya se había oído */
export function vale(m, n) { if (!moviles.includes(m) || !Number.isSafeInteger(n) || n <= m.n) return false; m.n = n; m.visto = Date.now(); guarda(); return true; }
/** Todos fuera: ninguna llave de las que se dieron vuelve a abrir */
export function olvida() { casa = ''; moviles = []; guarda(); }
