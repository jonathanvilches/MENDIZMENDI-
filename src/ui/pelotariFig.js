// Los pelotaris de la plantilla: 22 chicos y chicas, cada uno de azul y de rojo, para las cartas, la colección, las portadas del menú de pelota y los retratos de las
// charlas de Herriz Herri. Cada nombre tiene su figura, la misma con la que juega en la cancha (pelota/estiloPelotari.js); otro nombre (el tuyo, si lo has cambiado, o el
// de un compañero) toma una del mismo género, siempre la misma.
// (30 dic 2026: fuera los de antes —sus dibujos, sus figuras animadas y sus modelos—; el autor: «personajes antiguos. Esto elimínalo». tools/viejos-fuera.mjs)
import { estrellaDe } from '../data/estrellas.js';
import { nameGender } from '../data/nombres.js';
import { fold } from '../util/text.js';
import { profile } from '../game/profile.js';
import { figuraNuevo, figuraDeId } from '../pelota/estiloPelotari.js';   // (se usan solo dentro de las funciones: los dos archivos se importan el uno al otro)

// la plantilla del autor: 11 chicos y 11 chicas (Iñigo es el protagonista: no sale de rival)
const CHICOS = ['Iñigo', 'Unai', 'Mikel', 'Aitor', 'Iñaki', 'Ander', 'Xabier', 'Jokin', 'Ekaitz', 'Julen', 'Asier'];
const CHICAS = ['Oihana', 'Garazi', 'Maialen', 'Amaia', 'Irati', 'Nahia', 'Nerea', 'Leire', 'Ane', 'Miren', 'Uxue'];
export const PLANTILLA = [...CHICOS.map(name => ({ id: fold(name), name, girl: false })), ...CHICAS.map(name => ({ id: fold(name), name, girl: true }))];
const BY = new Map(PLANTILLA.map(p => [p.id, p]));
const ALIAS = { oihane: 'oihana' };
/** Los nombres de los rivales (toda la plantilla menos Iñigo) */
export const RIVALES = PLANTILLA.filter(p => p.id !== 'inigo').map(p => p.name);
/** ¿Es chica? (por la plantilla o por el nombre) */
export const pelotariGirl = (name) => BY.get(pelotariId(name))?.girl ?? false;

/** El pelotari de la plantilla para un nombre («Ane», «Iñaki, pelotari», «Unai · Ane» → el primero) */
function pelotariId(name) {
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
 *  nunca Iñigo, que es el protagonista. De azul o de rojo según el nombre */
export function vecinoSrc(name, female = false) {
  const full = fold(String(name || '')), n = full.split(/[,·(]/)[0].trim().split(/\s+/)[0] || '';
  let h = 7; for (const c of full) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  let id = BY.has(n) ? n : ALIAS[n];
  if (!id) { const girl = female || nameGender(n) === 'f', pool = PLANTILLA.filter(p => p.girl === girl && p.id !== 'inigo'); id = pool[h % pool.length].id; }
  return figuraDeId(id, (h >>> 4) & 1 ? 'azul' : 'rojo');
}
// Tu figura es la del pelotari que has elegido en Ajustes (o, sin elegir, el primero de tu género). Solo para tu nombre
// tal cual; un rival que se llame como tú sale con su inicial detrás. (DE_ASPECTO: lo elegido cuando eran 10)
const DE_ASPECTO = { chico1: 'inigo', chico2: 'unai', chico3: 'ander', chico4: 'aitor', chico5: 'mikel', chica1: 'garazi', chica2: 'maialen', chica3: 'irati', chica4: 'oihana', chica5: 'amaia' };
const AV_CHICA = new Set(['exploradora', 'leire', 'nahia', 'nerea']);
/** El pelotari de la plantilla que es TU aspecto: el elegido en Ajustes o, sin elegir, Iñigo (Garazi si tu avatar es chica) */
export const tuAspectoId = () => { try { const P = profile(); return aspectoDe(P.settings?.pelotari10, P.avatar); } catch (e) { return 'inigo'; } };
/** Lo mismo para cualquier perfil del dispositivo (util/clave.js, perfiles()): de lo que eligió y de su avatar, el pelotari de la plantilla que es su aspecto */
export const aspectoDe = (e, avatar) => (BY.has(e) && e) || DE_ASPECTO[e] || (AV_CHICA.has(avatar) ? 'garazi' : 'inigo');
/** TU PELOTARI, POR SU NOMBRE, NUNCA «TÚ» (el autor, 16 dic 2026: «El jugador de pelota no se llamará tú, se llamará como el jugador de pelota que
 *  nosotros elijamos… se llamará X, como se llame el jugador»): el nombre que hayas puesto o, sin él, el del pelotari de la plantilla que es tu
 *  aspecto —Iñigo, sin elegir otro—. Lo usan todas las pantallas de pelota en vez de «Tú» (con otro pelotari elegido, el suyo: torneo.js, yo) */
export const nombreTuyo = () => { try { const n = String(profile().name || '').trim(); if (n && !/^(tú|tu|zu)$/i.test(n)) return n; } catch (e) { /* sin perfil */ } return BY.get(tuAspectoId())?.name || 'Iñigo'; };
/** ¿Es ese nombre el tuyo, tal cual? (un rival que se llame como tú sale con su inicial detrás) */
export const esTuNombre = (name) => { try { const mio = fold(nombreTuyo()); return !!mio && fold(String(name || '').split(/[,·(]/)[0].trim()) === mio; } catch (e) { return false; } };
// LA FIGURA DE CADA PELOTARI, EN UN SOLO SITIO (12 dic 2026; el autor: «cambias donde salga toda su imagen, en la card, en diferentes paneles, animaciones»): la carta, el menú,
// la liguilla, la colección, la gran final… todo lo que pinta a un pelotari pasa por pelotariSrc o pelotariFig. Su modelo y su figura se registran en pelota/estiloPelotari.js
// (DE_PLANTILLA y la carpeta de las figuras).
// (13 dic 2026, el autor: «Asegúrate que corresponde cada imagen con cada pelotari». Con los nuevos, la figura sale SIEMPRE del mismo modelo
// con el que juega en la cancha —estiloPelotari.js, eligeNuevo, la misma cuenta que game/fronton.js—: tú, el de tu
// aspecto; los demás, el suyo, y el que no es de la
// plantilla —el pelotari de un pueblo con otro nombre—, el mismo modelo nuevo que le toca por su nombre —antes, la ilustración antigua de otro—)
/** La imagen de un pelotari con esa camiseta ('azul' o 'rojo') */
export const pelotariSrc = (name, side = 'rojo') => { const mio = esTuNombre(name); return figuraNuevo(side === 'azul' ? 'azul' : 'rojo', mio ? '' : name, mio); };
/** HTML de la figura: una sola imagen (class: «pf» y la que se pida) */
export const pelotariFig = (name, side = 'rojo', cls = '') => `<img class="pf${cls ? ' ' + cls : ''}" src="${pelotariSrc(name, side)}" alt="" draggable="false">`;
