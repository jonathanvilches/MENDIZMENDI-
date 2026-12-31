// EL COMIENZO DEL PARTIDO, SOBRE EL MISMO CARTEL QUE EL FINAL (30 dic 2026; el autor: «Hay que revisar todas las páginas que van desde que empieza el partido… cada una tiene un
// diseño diferente… Hay que unificar todos los diseños y sobre todo aprovechar bien los espacios de cada dispositivo»). Cuatro pasos y un solo lienzo: la carga, la ventana de antes
// del partido, la elección de material y el sorteo. Las cartas de los pelotaris («me encantan», las del autor), grandes y en su lado en los cuatro, de modo que de un paso a otro solo
// cambia lo que hay que hacer. Aquí se arma cada página con lo que le dan match.js y townDeportes.js; las piezas, en pelota/cartel.js, y el estilo, en ui/comienzo.css.
import { esc } from '../util/html.js';
import { pelotariCard } from '../ui/sportCard.js';
import { pelotariSrc } from '../ui/pelotariFig.js';
import { figuraNuevo } from './estiloPelotari.js';
import { leyendaDe } from '../data/leyendas.js';
import { fondo, cabecera, pastillas, letras } from './cartel.js';

const CAMBIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 3.500 7.500 7 11M3.500 7.500H17a3.500 3.500 0 0 1 3.500 3.500M17 20l3.500-3.500L17 13M20.500 16.500H7A3.500 3.500 0 0 1 3.500 13"/></svg>';
/** La carta de un pelotari del partido: la misma en la carga, antes del partido y en el sorteo. p: { name, town, stats, color, role, you, bonus, semilla } (tuya: con el nombre de quien juega) */
export function cartaDe(p, eu, extra = {}) {
  const name = String(p.name).replace(/\s*\([^)]*\)\s*$/, ''), side = p.color === 'rojo' ? 'rojo' : 'azul', ROL = eu ? { mano: 'Esku', delantero: 'Aur', zaguero: 'Atz' } : { mano: 'Mano', delantero: 'Del', zaguero: 'Zag' };
  return pelotariCard({ name, town: p.town || '', stats: p.stats || {}, side, role: ROL[p.role] || ROL.mano, yo: p.tuya ?? !!p.you, lang: eu ? 'eu' : 'es', bonus: p.bonus || 0, ...(p.semilla != null ? { semilla: p.semilla } : {}),
    figura: p.you && !leyendaDe(name) ? figuraNuevo(side, name, true) : pelotariSrc(name, side), ...extra });
}
/** Qué se cuenta: tantos o, en el rey de la pista, coronas */
export const queCuenta = (eu, rey = false) => rey ? (eu ? 'Koroak' : 'Coronas') : eu ? 'Tantoak' : 'Tantos';
const cartas = (sd, L) => `<div class="ini-cartas ${sd} ${L.col}${L.cartas.length > 1 ? ' dos' : ''}" data-notr>${L.cartas.join('')}${L.pie ? `<small>${esc(L.pie)}</small>` : ''}</div>`;

/** El nombre de un frontón, en tres: qué es («Frontón», «Frontón cubierto»), cómo se llama —en grande— y de dónde */
export function trozosFronton(nombre, eu) {
  let n = String(nombre || ''); if (eu) n = n.replace(/^(herriko )?frontoia\s+·\s+(?=\S)/i, '');   // («Frontoia · Lesaka»: en grande salía «Frontoia» debajo del rótulo «Frontoia»; auditoría del 27 dic 2026)
  const m = !eu && n.match(/^(?:Frontón (cubierto )?|(Cubierto) )de (.+)$/i), T = (m ? m[3] : n).split(/\s+·\s+/), val = T[0].replace(/^Frontón\s+|\s+frontoia$/i, '');
  // (30 nov 2026, noche: «Frontón de Izco · Izco» salía «IZCO · IZCO»; el nombre, una vez, y el pueblo solo si es otro)
  return { es: m && (m[1] || m[2]) ? 'Frontón cubierto' : eu ? 'Frontoia' : 'Frontón', val, de: T.slice(1).filter(x => x.toLowerCase() !== val.toLowerCase()) };
}
/** Los dos datos del partido, uno a cada lado: a cuántos tantos y dónde. tantos: { n, que, dura, attr }; fronton: { val, es, det, attr } */
const datos = (tantos, fr) => { const d = (x, b) => { const q = x.attr ? 'button' : 'div'; return `<${q} class="ini-dato" ${x.attr ? `type="button" ${x.attr}` : ''}>${b}</${q}>`; };
  return `<div class="ini-datos">${tantos ? d(tantos, `<b class="n fp-tinte">${tantos.n}</b><span>${esc(tantos.que)}</span>${tantos.dura ? `<em>${esc(tantos.dura)}${CAMBIA}</em>` : ''}`) : ''}${fr ? d(fr, `<b style="${letras(fr.val)}" data-notr>${esc(fr.val)}</b><span>${esc(fr.es)}</span>${fr.det ? `<em>${esc(fr.det)}</em>` : ''}`) : ''}</div>`; };
const mesa = (o, medio) => `<div class="ini-mesa${[o.you, o.rival].some(L => L?.cartas.length > 1) ? ' pares' : ''}">${o.you ? cartas('you', o.you) : ''}<div class="ini-medio">${medio}</div>${o.rival ? cartas('rival', o.rival) : ''}</div>`;

/** La carga: quién juega, a cuánto y dónde, mientras se monta el frontón. o: { you, rival: { col, cartas, pie }, kick, titulo, tantos, fronton, espera, filas: las del pie de la ventana de antes, de pie, para que al pasar a ella no se mueva nada } */
export const carga = (o) => `<div class="fp carga">${fondo(o.you.col, o.rival?.col)}${mesa(o, `${cabecera(o.kick, o.titulo)}${datos(o.tantos, o.fronton)}`)}
  <div class="fp-pie"><div class="ini-espera" style="--filas:${o.filas || 2}"><span>${esc(o.espera)}</span><i><u></u></i></div></div></div>`;
/** Quita la carga de la página, con su fundido (ui/comienzo.css). Quitarla es quitarla: hasta el 30 dic 2026 solo se quedaba transparente, y su cartel —con las fotos y los brillos en
 *  marcha— seguía puesto, sin verse, el partido entero */
export function quitaCarga() {
  const el = document.querySelector('.sport-bg'), m = el?.querySelector('.sb-prep'); el?.classList.remove('prep');
  if (m) setTimeout(() => { if (!el.classList.contains('prep')) m.remove(); }, 260);
}

/** La ventana de antes del partido. o: lo de la carga y { arte, como, metas: [[rótulo, cifra, qué]], extra, ops, nivel, t: { later, play, mas, volver } } */
export const previa = (o) => `<div class="fp previa${o.arte ? ' solo' : ''}" data-ve="cartel">${fondo(o.you?.col || 'azul', o.rival?.col)}
  ${o.arte ? `<div class="ini-mesa"><div class="ini-arte">${o.arte}</div><div class="ini-medio">${cabecera(o.kick, o.titulo, `<p>${esc(o.como)}</p>`)}<div class="ini-metas">${o.metas.map(([a, b, c]) => `<div class="ini-meta"><small aria-hidden="true">${a}</small><b class="fp-tinte">${b}</b><em>${esc(c)}</em></div>`).join('')}</div></div></div>`
    : mesa(o, `${cabecera(o.kick, o.titulo)}${datos(o.tantos, o.fronton)}${o.extra || ''}`)}
  <section class="ini-ops">${o.ops}</section>
  <div class="fp-pie"><div class="fp-bts${o.nivel ? ' tres' : ''}"><div class="fp-mas"><button type="button" data-pel-x>${esc(o.t.later)}</button><button type="button" data-pel-more aria-expanded="false">${esc(o.t.mas)}</button><button type="button" data-pel-back>${esc(o.t.volver)}</button><button type="button" data-pel-tour>${esc(o.t.tour)}</button></div>
    ${o.nivel || ''}<div class="fp-sigue"><button type="button" class="pel-go" data-pel-go>${esc(o.t.play)}</button></div></div></div></div>`;
/** Una elección con su rótulo encima (el nivel, la duración…) */
export const elige = (rotulo, attr, ops, cual, clase = '') => `<div class="ini-elige ${clase}"><small>${esc(rotulo)}</small>${pastillas(attr, ops, cual, rotulo)}</div>`;
/** Un interruptor con su nombre y, debajo, qué hace */
export const interruptor = (attr, [nombre, que], si) => `<button type="button" class="ini-si" ${attr} role="switch" aria-checked="${!!si}"><span><b>${esc(nombre)}</b><small>${esc(que)}</small></span><i aria-hidden="true"></i></button>`;

/** La elección de material: a cada lado, las pelotas de cada uno. o: { you, rival (los colores), kick, titulo, tuyas, suyas, ops, cual, como, t: { salir, go } } */
export const material = (o) => `<div class="fp material">${fondo(o.you, o.rival)}<div class="ini-lotes">${cabecera(o.kick, o.titulo)}
    <div class="ini-lote you ${o.you}"><h3>${esc(o.tuyas)}</h3><div class="ini-bolas" data-mat-tuyas></div></div><div class="ini-lote rival ${o.rival}"><h3>${esc(o.suyas)}</h3><div class="ini-bolas" data-mat-rv></div></div></div>
  <div class="fp-pie"><p class="ini-que" data-mat-what aria-live="polite"></p><div class="fp-bts tres"><div class="fp-mas"><button type="button" data-mat-x>${esc(o.t.salir)}</button></div>${pastillas('data-mat-k', o.ops, o.cual, o.como)}<div class="fp-sigue"><button type="button" class="pel-go" data-mat-go>${esc(o.t.go)}</button></div></div></div></div>`;
/** Una pelota del cestaño: su dibujo, su número, cómo es y lo que pesa. tres: van tres juntas, con menos sitio cada una */
export const bola = (dibujo, n, que, i, tres) => `<div class="ini-bola${tres ? ' tres' : ''}" style="--i:${i}">${dibujo}<b>Nº ${n}</b><small>${que.split(' · ').map(t => `<u>${esc(t)}</u>`).join('<i> · </i>')}</small></div>`;
/** El sitio de las del rival, que elige después: el hueco de cada una y cuándo salen */
export const luego = (cuantas, que) => `${'<div class="ini-bola vacia" aria-hidden="true"><i></i></div>'.repeat(cuantas)}<p class="ini-luego">${esc(que)}</p>`;

/** El sorteo del saque, sobre la cancha: una carta a cada lado y, entre las dos, el título arriba, la chapa y el botón abajo: un solo bloque, centrado en la pantalla. o: { azul, rojo: { cartas, pie: [el color, la temporada] }, titulo, porque, lanza, plana } */
export const sorteo = (o) => `<div class="fp sorteo">
  <div class="ini-mesa">${['azul', 'rojo'].map(c => `<div class="ini-cartas pel-toss-p ${c} ${c === 'azul' ? 'you' : 'rival'}" data-notr>${o[c].cartas}<small>${o[c].pie.map(t => `<u>${esc(t)}</u>`).join('')}</small></div>`).join(`<div class="ini-medio">${cabecera(o.porque, o.titulo)}${o.plana || '<i></i>'}<div class="fp-sigue"><button type="button" class="pel-go pel-toss-go">${esc(o.lanza)}</button></div></div>`)}</div></div>`;
/** El título del cartel, a otra cosa (el sorteo: ya se sabe quién saca) */
export function cambiaTitulo(el, kick, titulo) { const c = el.querySelector('.fp-cab'), n = document.createElement('div'); n.innerHTML = cabecera(kick, titulo); n.firstChild.setAttribute('aria-live', 'polite'); c.replaceWith(n.firstChild); }
