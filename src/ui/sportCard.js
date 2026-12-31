// Cartas de jugador al modo de las de los juegos de fútbol (las de ejemplo que mandó el autor): a la izquierda, en columna,
// la media grande, el puesto, el icono de su arquetipo donde ellas llevan la bandera (rules.js, pelotariArq: Rematador,
// Defensor, Estratega o Zurdo) y el escudo de su pueblo donde el del club; a la derecha, la figura de busto; debajo, el
// nombre y las cualidades en cifras (seis en dos columnas si la carta es grande, tres si no), del color de su categoría
// (bronce, plata, oro y especial, en la gama de morados del juego). Las usan el cuadro del torneo y la colección de
// pelotaris. Las cualidades de los pelotaris van de 1 a 5 (rules.js): en la carta se pasan a la escala de 0 a 99 de esos
// juegos, con un pequeño ajuste que sale del nombre (siempre el mismo para el mismo pelotari) para que no salgan todas
// iguales. El nombre del arquetipo, su mano y su golpe estrella van en la pantalla VS y en su ficha.
import { pelotariFig } from './pelotariFig.js';
import { lgEsc as esc } from '../futbol/liga.js';
import { pelotariRating, arqChips, cartaTier } from '../pelota/rules.js';
import { LEVELS } from '../data/levels.js';
import { armsOfTown } from '../data/armas-navarra.js';
import { armsImg } from './escudoImg.js';
import { leyendaDe } from '../data/leyendas.js';

// el escudo del pueblo de cada pelotari, donde esas cartas ponen el del club: del nombre del pueblo (como lo lleva la carta,
// «Leitza» o «Estella-Lizarra») a su id de src/data/levels.js y de ahí a su blasón (src/data/armas-navarra.js), si tiene
// imagen; los pueblos que no la tienen (los parajes, Irurtzun, Doneztebe...) llevan la columna sin escudo
const llano = (t) => String(t || '').split(' /')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let PUEBLOS = null;
export function escudoDe(town) {
  PUEBLOS ||= new Map(LEVELS.map(l => [llano(l.name), l.id]));
  const id = PUEBLOS.get(llano(town)), A = id && armsOfTown(id);
  return (A && armsImg(A.id)) || armsImg(llano(town).replace(/\s+/g, '-')) || null;   // (o un pueblo sin nivel, por el id de su blasón)
}

// alto de la carta por cada píxel de ancho (sport.css, .gx-card): quien la encaja en un hueco por su alto lo usa
// (LO ANCHA QUE PUEDE SER LA CARTA GRANDE de «Elige tu pelotari» y de «Leyendas» —28 dic 2026, la auditoría—: tumbado, lo que da el alto de su sitio. De pie, la carta va encima
// de la ficha y se contaba el sitio entero: en un móvil pequeño —360 × 640— la carta se salía por arriba y tapaba el título. Ahora se descuenta la ficha. tools/prueba-tamanos.mjs)
export function anchoCarta(medio, ficha, max, parte = 0.34) {
  const pie = matchMedia('(orientation: portrait)').matches, h = medio.clientHeight - 6 - (pie && ficha ? ficha.offsetHeight + (parseFloat(getComputedStyle(medio).rowGap) || 0) : 0);
  return Math.round(Math.max(pie ? 70 : 110, Math.min(max, h / CARTA_ALTO, medio.clientWidth * parte)));
}
export const CARTA_ALTO = 1.48;
const STAT_NAMES = { es: ['Vel', 'Pot', 'Man'], eu: ['Abi', 'Ind', 'Esk'] };
const STAT6 = { es: ['Vel', 'Pot', 'Man', 'Rem', 'Def', 'Fon'], eu: ['Abi', 'Ind', 'Esk', 'Err', 'Def', 'Ira'] };
/**
 * HTML de una carta. o = { name, town, stats, side: 'azul'|'rojo', role ('Mano', 'Del', 'Zag'...), fig (el nombre de la
 * figura, si no es el de la carta: las sin descubrir llevan «?»), img (otra imagen), w (ancho en px),
 * lock (sin descubrir), mini (de adorno: solo la media y la figura), bonus, attr (atributos extra del elemento), tag ('div' o 'button'), d (retraso de la animación),
 * yo (la tuya: su arquetipo sale de tus cualidades y eres diestro),
 * pop (con entrada), icono (lo que va en el sitio del arquetipo si no lo tiene: el candado de las de por descubrir), lang }
 */
// (el puesto, en euskera, aquí y en ningún otro sitio: en unas pantallas llegaba traducido, en otras no, y con dos nombres —«Esku» y «Eskua»—. 28 dic 2026, la auditoría)
const ROL_EU = { Mano: 'Esku', Eskua: 'Esku', Del: 'Aur', Zag: 'Atz', Par: 'Bik' };
export function pelotariCard(o) {
  const r = pelotariRating(o.stats, o.semilla ?? `${o.name} ${o.town || ''}`, o.bonus || 0), N = STAT_NAMES[o.lang] || STAT_NAMES.es, tag = o.tag || 'div';
  // la figura del pelotari de la carta (src/ui/pelotariFig.js): cada uno la suya, de su color
  const A = o.lock || o.mini ? null : arqChips(o.stats || {}, o.semilla ?? o.name, o.semilla ?? (o.town || ''), o.lang || 'es', !!o.yo)[0];
  // (o.figura: una figura de cuerpo entero que no es de las de los pelotaris —la del pelotari nuevo—, puesta como ellas: grande,
  // de la cabeza a la cintura y respirando, como en las cartas del FIFA)
  const img = o.figura ? `<img class="pf" src="${o.figura}" alt="" draggable="false">` : o.img ? `<img src="${o.img}" alt="" draggable="false">` : pelotariFig(o.fig || o.name, o.side === 'azul' ? 'azul' : 'rojo');
  // (la categoría, por la media: el color de la carta, de lila apagado a la especial con brillo; el equipo, azul o
  // colorado, en la cinta de la corona. Con sitio, las seis cualidades en dos columnas de tres, como en esos juegos)
  // (las seis van siempre; el CSS enseña tres o seis según lo ancha que salga la carta: sport.css, @container)
  // (las estrellas, data/estrellas.js: la carta premium, negra y dorada con su brillo, en vez de la de su categoría; candado:
  // aún no es tuya, y dice cómo se consigue)
  // (las leyendas de verdad, data/leyendas.js: la de icono, de marfil y oro; la de leyenda, del rojo de la faja con el filo
  // de oro rosado. Las dos con su cinta arriba y, el zaguero, con su puesto)
  const LY = o.premium && !o.lock ? leyendaDe(o.name) : null, rol0 = LY?.puesto === 'Zaguero' ? 'Zag' : o.role || 'Mano', rol = o.lang === 'eu' ? ROL_EU[rol0] || rol0 : rol0;
  const tier = o.lock ? '' : LY ? ` ley ley-${LY.rareza}` : o.premium ? ' premium' : ` t-${cartaTier(r.ovr)}`, N6 = STAT6[o.lang] || STAT6.es;
  const cinta = LY ? (o.lang === 'eu' ? (LY.rareza === 'icono' ? 'Ikonoa' : 'Kondaira') : (LY.rareza === 'icono' ? 'Icono' : 'Leyenda')) : o.premium ? (o.lang === 'eu' ? 'Izarra' : 'Estrella') : '';
  const st = !o.lock && !o.mini ? `<span class="gx-st s6">${[r.vel, r.pot, r.man, r.rem, r.def, r.fon].map((v, i) => `<span><b>${v}</b><small>${N6[i]}</small></span>`).join('')}</span>`
    : `<span class="gx-st">${[r.vel, r.pot, r.man].map((v, i) => `<span><b>${o.lock ? '–' : v}</b><small>${N[i]}</small></span>`).join('')}</span>`;
  // la columna de la izquierda, como en esas cartas: la media, el puesto, donde ellas llevan la bandera el arquetipo (o el
  // candado de las de por descubrir, o.icono) y donde el escudo del club, el de su pueblo
  const ico = A ? `<span class="gx-arq ${A.id}" role="img" aria-label="${esc(A.t)}" title="${esc(A.t)}">${A.icon}</span>` : (o.icono || '');
  const escudo = o.lock || o.mini ? null : escudoDe(o.town);
  return `<${tag} class="gx-card ${o.side || 'rojo'}${tier}${o.lock ? ' lock' : ''}${o.pop ? ' pop' : ''}${o.mini ? ' mini' : ''}${escudo ? ' con-escudo' : ''}" style="--w:${o.w || 140}px;--d:${o.d || 0}s;--nl:${Math.max(8, String(o.lock ? '?' : o.name || '').length)}" ${o.attr || ''}>
    <span class="gx-face"></span><span class="gx-eq"></span><span class="gx-lin"></span><span class="gx-fig">${img}</span>${cinta ? `<span class="gx-star">${cinta}</span>` : ''}${o.candado ? `<span class="gx-candado">${esc(o.candado)}</span>` : ''}
    <span class="gx-ovr"><b>${o.lock ? '?' : r.ovr}</b><small>${esc(rol)}</small>${ico}${escudo ? `<img class="gx-esc" src="${escudo}" alt="" draggable="false" decoding="async">` : ''}</span>
    <span class="gx-pie"><span class="gx-nm">${esc(o.lock ? '?' : o.name)}</span><span class="gx-tw">${esc(o.town || '')}</span>${st}</span></${tag}>`;
}

