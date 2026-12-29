// HERRI PILOTA, DENTRO DE HERRIZ HERRI (29 dic 2026; el autor: «quiero que en Herriz Herri pongas el juego en torneos, pelota, que pongas Herri Pilota. Que quites el
// antiguo porque los dos no pueden convivir. Hay una mezcla rara»). Hasta hoy, Herriz Herri tenía su propia pelota —la misma cancha con otras pantallas, otros pelotaris y
// otra partida—. Ahora hay UNA sola: Torneos › Pelota, el pelotari de cada pueblo y Kike, en Otsagabia, abren Herri Pilota entero, y al salir se vuelve adonde se estaba.
//  · Va en su página, docs/herriz-herri/pilota/ (vite.config.js): dentro de la zona de Herriz Herri, para que la app instalada no salte al navegador. Es la misma que
//    docs/herri-pilota/, con window.__DESDE_HERRIZ__: en la portada, el botón «Herriz Herri» para volver, y sin «Instalar».
//  · La partida es la de Herri Pilota («herripilota-…», util/clave.js): la primera vez se copia lo que se llevara jugado aquí, y no se pierde nada.
//  · En el desarrollo: ./?app=pilota&desde=herriz
// La prueba: tools/prueba-juntos.mjs
import { clave, DESDE_HERRIZ, leePilota } from '../util/clave.js';
import { nivelDe } from '../game/pelotariProgreso.js';
export { DESDE_HERRIZ };
const EN_WEB = typeof __WEB__ !== 'undefined' && __WEB__ && !(typeof __AF__ !== 'undefined' && __AF__);
const IDA = 'ida-pelota';

/** De Herriz Herri a Herri Pilota. vuelta: adónde volver, { pantalla: 'sports' } o { id, x, z, h }, la puerta del frontón de un pueblo */
export function aHerriPilota(vuelta = { pantalla: 'sports' }) {
  try { sessionStorage.setItem(clave(IDA), JSON.stringify(vuelta)); } catch (e) { /* sin almacén: se vuelve al inicio */ }
  location.replace(EN_WEB ? './herriz-herri/pilota/' : './?app=pilota&desde=herriz');
}
/** De Herri Pilota, de vuelta a Herriz Herri (el botón de la portada y el «atrás» del móvil) */
export function aHerrizHerri() { location.replace(EN_WEB ? './herriz-herri/' : './'); }
/** Al abrirse Herriz Herri: si se vuelve de Herri Pilota, adónde. Una sola vez */
export function vueltaDePelota() {
  try { const v = JSON.parse(sessionStorage.getItem(clave(IDA)) || 'null'); sessionStorage.removeItem(clave(IDA)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
}

/** Cómo vas en Herri Pilota, para las pantallas de Herriz Herri (Torneos y Progreso); null si aún no se ha abierto nunca */
export function resumenPilota() {
  const P = leePilota('perfil-v1'); if (!P || typeof P !== 'object') return null; const d = P.pelotari || {};
  return { nivel: nivelDe(+d.xp || 0), partidos: +d.partidos || 0, ganados: +d.ganados || 0, txapelas: +P.txapelas || 0, pts: d.pts || {} };
}

/** La invitación de quien está junto al frontón (los pelotaris de los pueblos y Kike). G: el juego; quien: el vecino; lineas: lo que dice antes; vuelta: a su frontón */
export async function invitaPilota(G, quien, lineas, vuelta) {
  let va = false;
  await G.say(quien, [...lineas, { text: 'Se juega en Herri Pilota, con sus campeonatos y sus frontones. Al salir, vuelves aquí.', choices: ['Vamos', 'Ahora no'], onChoice: (j) => { va = j === 0; return va ? [] : ['Cuando quieras, aquí estaré.']; } }]);
  if (!va || G.disposed) return false;
  try { G.save?.(); } catch (e) { console.warn('guardar', e); }
  aHerriPilota(vuelta); return true;
}
