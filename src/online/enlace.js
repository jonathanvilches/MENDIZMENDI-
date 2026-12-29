// EL ENLACE DEL AMIGO (28 dic 2026; online/salaAmigo.js): «…/#amigo=CÓDIGO.SECRETO». Aparte y sin nada más dentro: el menú lo mira siempre al abrirse, y no tiene por qué cargar
// la sala ni la conexión para eso. Lo de detrás de «#» no se manda a ningún servidor.
import { DESDE_HERRIZ } from '../util/clave.js';   // (abierto desde Herriz Herri, el enlace que se manda es el de Herri Pilota)
export const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', CODIGO = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{5}$/;
const SECRETO = /^[A-Za-z0-9_-]{22}$/;
/** El enlace de una sala: abre el juego ya en ella */
export const enlaceDe = (L) => { const u = DESDE_HERRIZ ? new URL('./herri-pilota/', document.baseURI) : new URL('./', location.href); u.search = ''; u.hash = ''; return `${u.href}#amigo=${L.code}.${L.secreto}`; };
/** Lo que trae la dirección, si se ha llegado con un enlace: { code, secreto } */
export function delEnlace(h = location.hash) { const m = /^#?amigo=([0-9A-Za-z]{5})(?:\.([A-Za-z0-9_-]{22}))?$/.exec(h || ''); return m && CODIGO.test(m[1].toUpperCase()) ? { code: m[1].toUpperCase(), secreto: m[2] && SECRETO.test(m[2]) ? m[2] : '' } : null; }
let traido = null;
/** Al abrirse el juego (web/pilota.js): se guarda y se borra de la dirección, antes de que «Atrás» se monte encima (web/atras.js). Así, ni al volver atrás ni al recargar se entra
 *  otra vez en una sala que ya no está */
export function guardaEnlace() {
  const e = typeof location === 'undefined' ? null : delEnlace(); if (!e) return; traido = e; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (er) { /* se queda en la dirección */ }
}
/** El enlace con el que se ha llegado, una sola vez */
export function tomaEnlace() { const e = traido; traido = null; return e; }
export const hayEnlace = () => !!traido;
