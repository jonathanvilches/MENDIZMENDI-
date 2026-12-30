// EL CARTEL: el lienzo de todas las pantallas en que dos pelotaris se ven las caras (30 dic 2026; el autor: «hay que hacer una unificación general de todo el diseño, de toda la
// identidad visual, para que no parezca que cada pantalla tiene un diseño diferente. Todo debe respirar el mismo diseño»). La carga, la ventana de antes del partido, la elección de
// material, el sorteo de la chapa y el final eran cinco diseños; ahora son el mismo: el azul contra el rojo a toda la pantalla, fundidos en el centro, la cabecera en el centro y un pie con
// los botones. Aquí, sus piezas; el estilo, en ui/cartel.css. Cada pantalla pone lo suyo: pelota/comienzo.js y pelota/finPartido.js.
import { esc } from '../util/html.js';

/** El fondo, vivo: la luz de cada pelotari, que se mueve y se funde con la del otro, los haces que la cruzan, las chispas de la portada y el resplandor de en medio. Sin rival (un reto), una sola luz */
const plano = (lado, color) => `<i class="fp-plano ${lado} ${color}"><u class="fp-luz"></u><u class="fp-haz"></u></i>`;
export const fondo = (you, rival) => `<div class="fp-fondo" aria-hidden="true">${plano('you', you)}${rival ? plano('rival', rival) : ''}<i class="fp-chispas"><u></u></i>${rival ? '<i class="fp-aura"></i>' : ''}</div>`;
/** Las letras de un rótulo, de donde sale el tamaño que cabe: --l, en una línea; --l2, la más larga si se parte en dos */
export const letras = (t) => { const p = String(t).trim().split(/\s+/), n = String(t).trim().length; let m = n; for (let i = 1; i < p.length; i++) m = Math.min(m, Math.max(p.slice(0, i).join(' ').length, p.slice(i).join(' ').length)); return `--l:${n};--l2:${m}`; };
/** La cabecera: arriba, en pequeño, de qué va; debajo, el título */
export const cabecera = (kick, titulo, mas = '') => `<header class="fp-cab">${kick ? `<small style="--l:${kick.length}">${esc(kick)}</small>` : ''}<h2 style="${letras(titulo)}">${esc(titulo)}</h2>${mas}</header>`;
/** Elegir una entre varias: una fila de pastillas, la elegida en rosa y morado. ops: [[valor, texto, marca?]] */
export const pastillas = (attr, ops, cual, etiqueta) => `<div class="segs" role="group" aria-label="${esc(etiqueta)}">${ops.map(([k, t, m]) => `<button type="button" ${attr}="${esc(k)}" aria-pressed="${k === cual}"${m ? ` data-prueba="${esc(m)}"` : ''}>${esc(t)}</button>`).join('')}</div>`;
