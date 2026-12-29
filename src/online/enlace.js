// EL ENLACE DEL AMIGO (28 dic 2026; online/salaAmigo.js): «…/#amigo=SECRETO». Aparte y sin nada más dentro: el menú lo mira siempre al abrirse, y no tiene por qué cargar la sala ni
// la conexión para eso. Lo de detrás de «#» no se manda a ningún servidor.
import { DESDE_HERRIZ } from '../util/clave.js';   // (abierto desde Herriz Herri, el enlace que se manda es el de Herri Pilota)
/** El enlace de una sala: abre el juego ya en ella */
export const enlaceDe = (L) => { const u = DESDE_HERRIZ ? new URL('./herri-pilota/', document.baseURI) : new URL('./', location.href); u.search = ''; u.hash = ''; return `${u.href}#amigo=${L.secreto}`; };
/** El secreto que trae la dirección, si se ha llegado con un enlace, o '' */
export const delEnlace = (h = location.hash) => /^#?amigo=([A-Za-z0-9_-]{22})$/.exec(h || '')?.[1] || '';
let traido = '';
/** Al abrirse el juego (web/pilota.js): se guarda y se borra de la dirección, antes de que «Atrás» se monte encima (web/atras.js). Así, ni al volver atrás ni al recargar se entra
 *  otra vez en una sala que ya no está */
export function guardaEnlace() {
  const e = typeof location === 'undefined' ? '' : delEnlace(); if (!e) return; traido = e; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (er) { /* se queda en la dirección */ }
}
/** El secreto del enlace con el que se ha llegado, una sola vez */
export function tomaEnlace() { const e = traido; traido = ''; return e; }
export const hayEnlace = () => !!traido;
