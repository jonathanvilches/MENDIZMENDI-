// Los pelotaris del autor (src/assets/pelotaris): 22 chicos y chicas de cuerpo entero, cada uno de azul y de rojo, para
// las cartas, la pantalla VS, la colección y las portadas del menú de pelota. Cada nombre de la plantilla tiene su figura;
// otro nombre (el tuyo, si lo has cambiado, o el de un compañero) toma una del mismo género, siempre la misma.
// En la web van los de 512 de los dos colores; en el archivo único, el rojo de 256 y la camiseta azul suelta (el resto
// del dibujo es igual): la figura azul es una sola imagen, la camiseta, con el rojo de fondo de esa misma imagen. Así
// las dos capas ocupan siempre la misma caja (con dos imágenes, Safari en el iPhone dejaba la camiseta suelta a un lado).
// Las figuras miran a su izquierda (a la derecha de la pantalla): en la pantalla VS se gira solo la roja, una vez.
import { estrellaDe } from '../data/estrellas.js';
import { leyendaDe } from '../data/leyendas.js';
import { nameGender } from '../data/nombres.js';
import { hdTable } from '../web/hd.js';
import { HAIR_COLORS } from '../actors/hairColor.js';
import { fold } from '../util/text.js';
import { byId } from '../util/glob.js';
import { figuraAnimada } from './videos.js';
import { profile } from '../game/profile.js';
import { hayNuevos, estiloElegido, figuraNuevo, modoTuyo, tuAspectoNuevo } from '../pelota/estiloPelotari.js';   // (se usan solo dentro de las funciones: los dos archivos se importan el uno al otro)

const ROJO = byId(import.meta.glob('@pelotaris/rojo/*.webp', { eager: true, query: '?url', import: 'default' }));
const AZUL = byId(import.meta.glob('@pelotaris/azul/*.webp', { eager: true, query: '?url', import: 'default' }));
const CAMISETA = byId(import.meta.glob('@pelotaris/camiseta/*.webp', { eager: true, query: '?url', import: 'default' }));
// (en el archivo único, con conexión, la figura roja y la camiseta se cambian por las figuras enteras de la web: la azul
// tapa del todo a la roja de debajo, con la misma silueta; src/web/hd.js)
hdTable('pelotari-rojo', ROJO); hdTable('pelotari-azul', CAMISETA);
// (en la web, para la pantalla VS, donde la figura ocupa casi todo el alto: los de 1024 del autor)
const VS = { azul: byId(import.meta.glob('@pelotaris/vs/azul/*.webp', { eager: true, query: '?url', import: 'default' })), rojo: byId(import.meta.glob('@pelotaris/vs/rojo/*.webp', { eager: true, query: '?url', import: 'default' })) };
// (y en la web, las de 512 suben a esas de 1024 cuando se ven más grandes de lo que miden: en una pantalla grande o densa)
if (Object.keys(VS.rojo).length) { hdTable('pelotari-rojo', ROJO, VS.rojo, 1024); hdTable('pelotari-azul', AZUL, VS.azul, 1024); }

// LAS LEYENDAS CON SU CARA (data/leyendas.js; el autor, 5 dic 2026: «busca las imágenes reales y genera imágenes con sus
// caras para las cards de las leyendas»): src/assets/pelotaris/leyendas/{azul,rojo}/<id>.webp, si las hay. Las primeras,
// dibujadas en Higgsfield desde fotos de Wikimedia Commons, se quitaron el mismo día (el autor: «no se parecen en nada»):
// hasta tener unas que se parezcan, cada leyenda lleva la figura de su pelotari de la plantilla (base). entrega/leyendas/LEEME.md
const LEY = { azul: byId(import.meta.glob('../assets/pelotaris/leyendas/azul/*.webp', { eager: true, query: '?url', import: 'default' })), rojo: byId(import.meta.glob('../assets/pelotaris/leyendas/rojo/*.webp', { eager: true, query: '?url', import: 'default' })) };
const leyFig = (name, side) => { const L = leyendaDe(name); return (L && (LEY[side === 'azul' ? 'azul' : 'rojo'][L.id] || LEY.azul[L.id])) || null; };
// la plantilla del autor: 11 chicos y 11 chicas (Iñigo es el protagonista: no sale de rival)
const CHICOS = ['Iñigo', 'Unai', 'Mikel', 'Aitor', 'Iñaki', 'Ander', 'Xabier', 'Jokin', 'Ekaitz', 'Julen', 'Asier'];
const CHICAS = ['Oihana', 'Garazi', 'Maialen', 'Amaia', 'Irati', 'Nahia', 'Nerea', 'Leire', 'Ane', 'Miren', 'Uxue'];
export const PLANTILLA = [...CHICOS.map(name => ({ id: fold(name), name, girl: false })), ...CHICAS.map(name => ({ id: fold(name), name, girl: true }))];
const BY = new Map(PLANTILLA.map(p => [p.id, p]));
const ALIAS = { oihane: 'oihana' };
// el pelo de cada uno en su figura, para que el pelotari en 3D lo lleve igual (sin nombre: castaño oscuro, el del modelo)
const PELO = { unai: 'negro', mikel: 'rubio', inaki: 'negro', ander: 'pelirrojo', xabier: 'castano', jokin: 'negro', ekaitz: 'negro', julen: 'castanoClaro', asier: 'negro',
  oihana: 'negro', garazi: 'castano', maialen: 'cobrizo', irati: 'rubio', nahia: 'castano', nerea: 'castano', leire: 'pelirrojo', ane: 'negro', miren: 'castanoClaro' };
/** Color del pelo del pelotari de la plantilla para un nombre (null: el del modelo) */
export const pelotariHair = (name) => HAIR_COLORS[PELO[pelotariId(name)]] || null;
/** Los nombres de los rivales (toda la plantilla menos Iñigo) */
export const RIVALES = PLANTILLA.filter(p => p.id !== 'inigo').map(p => p.name);
/** ¿Es chica? (por la plantilla o por el nombre) */
export const pelotariGirl = (name) => BY.get(pelotariId(name))?.girl ?? false;

/** El pelotari de la plantilla para un nombre («Ane», «Iñaki, pelotari», «Unai · Ane» → el primero) */
export function pelotariId(name) {
  // (las estrellas, data/estrellas.js: con el aspecto del pelotari de la plantilla que llevan, base)
  const E = estrellaDe(name); if (E) return pelotariId(E.base);
  const n = fold(String(name || '').split(/[,·(]/)[0]).split(/\s+/)[0] || '';
  if (BY.has(n)) return n;
  if (ALIAS[n]) return ALIAS[n];
  const g = nameGender(n);
  if (!g) return 'inigo';
  const pool = PLANTILLA.filter(p => p.girl === (g === 'f') && p.id !== 'inigo');
  let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length].id;
}
/** El pelotari de cada pueblo para su frontón (siempre el mismo; los de las misiones de pelota, el de la misión) */
export function townPelotari(townId, host = null) {
  if (host) return String(host).split(',')[0].trim();
  let h = 11; for (const c of String(townId)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return RIVALES[h % RIVALES.length];
}

/** La figura de un vecino para su retrato en las charlas (ui.js): la ilustración del mismo nombre si está en la plantilla
 *  y, si no, una del mismo género (female, del aspecto del vecino, o el del nombre), siempre la misma para cada nombre y
 *  nunca Iñigo, que es el protagonista. De azul o de rojo según el nombre (sin la azul entera, en el archivo único, la roja) */
export function vecinoSrc(name, female = false) {
  const full = fold(String(name || '')), n = full.split(/[,·(]/)[0].trim().split(/\s+/)[0] || '';
  let h = 7; for (const c of full) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  let id = BY.has(n) ? n : ALIAS[n];
  if (!id) { const girl = female || nameGender(n) === 'f', pool = PLANTILLA.filter(p => p.girl === girl && p.id !== 'inigo'); id = pool[h % pool.length].id; }
  return ((h >>> 4) & 1 && AZUL[id]) || ROJO[id];
}
// LAS FIGURAS SON LAS DE LOS PELOTARIS DE SIEMPRE EN 3D (18 de noviembre de 2026; el autor: «deben coincidir las cards de
// los jugadores con los propios jugadores»): cada nombre de la plantilla tiene su modelo (pelota/aspectos.js) y su figura
// sale del mismo dibujo que ese modelo (tools/pelotaris10-figuras.py), así que la carta, la pantalla VS, el marcador y
// la cancha enseñan al mismo personaje. Los archivos se llaman como antes.
// Tu figura es la del pelotari que has elegido en Ajustes (o, sin elegir, el primero de tu género). Solo para tu nombre
// tal cual; un rival que se llame como tú sale con su inicial detrás. (DE_ASPECTO: lo elegido cuando eran 10)
const DE_ASPECTO = { chico1: 'inigo', chico2: 'unai', chico3: 'ander', chico4: 'aitor', chico5: 'mikel', chica1: 'garazi', chica2: 'maialen', chica3: 'irati', chica4: 'oihana', chica5: 'amaia' };
const AV_CHICA = new Set(['exploradora', 'leire', 'nahia', 'nerea']);
/** El pelotari de la plantilla que es TU aspecto: el elegido en Ajustes o, sin elegir, Iñigo (Garazi si tu avatar es chica) */
export const tuAspectoId = () => { try { const P = profile(), e = P.settings?.pelotari10; return (BY.has(e) && e) || DE_ASPECTO[e] || (AV_CHICA.has(P.avatar) ? 'garazi' : 'inigo'); } catch (e) { return 'inigo'; } };
/** TU PELOTARI, POR SU NOMBRE, NUNCA «TÚ» (el autor, 16 dic 2026: «El jugador de pelota no se llamará tú, se llamará como el jugador de pelota que
 *  nosotros elijamos… se llamará X, como se llame el jugador»): el nombre que hayas puesto o, sin él, el del pelotari de la plantilla que es tu
 *  aspecto —Iñigo, sin elegir otro—. Lo usan todas las pantallas de pelota en vez de «Tú» (con otro pelotari elegido, el suyo: torneo.js, yo) */
export const nombreTuyo = () => { try { const n = String(profile().name || '').trim(); if (n && !/^(tú|tu|zu)$/i.test(n)) return n; } catch (e) { /* sin perfil */ } return BY.get(tuAspectoId())?.name || 'Iñigo'; };
/** ¿Es ese nombre el tuyo, tal cual? (un rival que se llame como tú sale con su inicial detrás) */
export const esTuNombre = (name) => { try { const mio = fold(nombreTuyo()); return !!mio && fold(String(name || '').split(/[,·(]/)[0].trim()) === mio; } catch (e) { return false; } };
function figId(name) {
  if (esTuNombre(name)) return tuAspectoId();
  return pelotariId(name);
}
// EN HERRI PILOTA, EL PELOTARI QUE YA TIENE SU MODELO NUEVO SALE CON SU FIGURA NUEVA EN TODAS PARTES (12 dic 2026; el autor: «generas el
// nuevo pelotari… lo añades al videojuego y cambias donde salga toda su imagen, en la card, en diferentes paneles, animaciones»). Aquí,
// en un solo sitio: la carta, el menú, la liguilla, la colección, la gran final… todo lo que pinta a un pelotari pasa por pelotariSrc o
// pelotariFig. Basta con registrar su modelo y su figura en pelota/estiloPelotari.js (DE_PLANTILLA y FIGURAS). Los que aún no lo
// tienen, con su figura de siempre; las leyendas, con la suya.
// (TU NOMBRE: con la carta «Tu pelotari» sales con el pelotari de tu aspecto —Iñigo, sin elegir otro—, y tu figura es la suya nueva; con
// las cartas «Nuevo», el de rizos, cada pantalla pone su figura: aquí, la de siempre, aunque te llames como uno de la plantilla)
// (13 dic 2026, el autor: «Asegúrate que corresponde cada imagen con cada pelotari». Con los nuevos, la figura sale SIEMPRE del mismo modelo
// con el que juega en la cancha —estiloPelotari.js, eligeNuevo, la misma cuenta que game/fronton.js—: tú, el de rizos o el de tu aspecto, según
// la carta con que juegas —antes, con la del de rizos, aquí salía la ilustración antigua de Iñigo—; los demás, el suyo, y el que no es de la
// plantilla —el pelotari de un pueblo con otro nombre—, el mismo modelo nuevo que le toca por su nombre —antes, la ilustración antigua de otro—)
const nuevaDe = (name, side) => { try { if (!hayNuevos() || estiloElegido() !== 'nuevo') return null; const c = side === 'azul' ? 'azul' : 'rojo';
  if (esTuNombre(name)) return figuraNuevo(c, '', true, modoTuyo() === 'aspecto' && tuAspectoNuevo() ? 'aspecto' : 'rizos');
  return figuraNuevo(c, name, false); } catch (e) { return null; } };
/** La imagen (la de color entera; la roja, si el azul se monta encima) */
export const pelotariSrc = (name, side = 'rojo') => { const u = leyFig(name, side) || nuevaDe(name, side); if (u) return u; const id = figId(name); return (side === 'azul' && AZUL[id]) || ROJO[id]; };
/** HTML de la figura, siempre una sola imagen (class: «pf» y la que se pida; pf-az si lleva el rojo de fondo; big: la
 *  grande de la pantalla VS, si esta versión la tiene) */
export function pelotariFig(name, side = 'rojo', cls = '', big = false) {
  const id = figId(name), c = `pf${cls ? ' ' + cls : ''}`, ley = leyFig(name, side);
  if (ley) return `<img class="${c}" src="${ley}" alt="" draggable="false">`;   // (una leyenda con su cara)
  { const nv = nuevaDe(name, side); if (nv) return `<img class="${c} pf-nuevo" src="${nv}" alt="" draggable="false">`; }   // (el que ya tiene su modelo nuevo, con su figura nueva)
  // (la animada, si la tiene, en las cartas y también en la pantalla VS, donde se enfrentan: desde noviembre de 2026 las
  // tienen todos. Va primero la fija, y la animada, data-an, solo la sustituye donde su resolución basta para lo que ocupa
  // en la pantalla; si no, se queda la fija, de más resolución, que sube a la de 1024 si hace falta. ui/videos.js, figura;
  // pf-an: animada, sin filtros encima, que la repintaban en cada fotograma)
  // (cuando las figuras pasaron a ser las de los pelotaris de siempre se quitaron las animadas, que eran de las
  // ilustraciones de antes; el autor, ese mismo día: «las cards deben estar animadas». Rehechas desde la figura nueva,
  // vuelven: las que ya tienen la suya, ui/videos.js FIGURAS; las demás, la fija, que respira en la carta, sport.css)
  const an = figuraAnimada(id, side === 'azul' ? 'azul' : 'rojo'), dAn = an ? ` data-an="${an}"` : '';
  if (big && VS[side === 'azul' ? 'azul' : 'rojo'][id]) return `<img class="${c}" src="${VS[side === 'azul' ? 'azul' : 'rojo'][id]}"${dAn} alt="" draggable="false">`;
  if (side === 'azul' && !AZUL[id] && CAMISETA[id]) return `<img class="${c} pf-az" src="${CAMISETA[id]}" style="background-image:url(${ROJO[id]})" alt="" draggable="false">`;
  return `<img class="${c}" src="${pelotariSrc(name, side)}"${dAn} alt="" draggable="false">`;
}
