// Qué dato de la pelota toca (data/cultura.js) y cuándo: el que menos veces has visto, para que no se repitan hasta haber salido todos. 29 dic 2026; el autor: «sería muy
// interesante que durante el juego se dieran datos sobre la pelota… Mucha cultura para que a la vez que jugamos aprendamos». Salen donde no se está jugando: mientras se prepara
// el frontón (game/townDeportes.js), en el vuelo de llegada —lo de ese frontón; game/introDron.js— y, de vez en cuando, cuando sacas tú (match.js, cuentaDato). Solo en Herri Pilota
import { CULTURA, DEL_FRONTON } from '../data/cultura.js';
import { clave } from '../util/clave.js';

const lee = () => { try { return JSON.parse(localStorage.getItem(clave('cultura-v1')) || '{}') || {}; } catch (e) { return {}; } };
const guarda = (v) => { try { localStorage.setItem(clave('cultura-v1'), JSON.stringify(v)); } catch (e) { /* sin guardado */ } };
let ultimo = '';   // (nunca dos veces seguidas el mismo, aunque no se pueda guardar)

export const TIT_DATO = { es: '¿Sabías que…?', eu: 'Ba al zenekien?' };
/** El dato que toca, en su idioma: { id, tit, texto } */
export function datoQueToca(lang = 'es', azar = Math.random) {
  const V = lee(), n = (d) => +V[d.id] || 0, min = Math.min(...CULTURA.map(n)), L = CULTURA.filter(d => n(d) === min && d.id !== ultimo), d = (L.length ? L : CULTURA)[Math.floor(azar() * (L.length || CULTURA.length))];
  ultimo = d.id; return { id: d.id, tit: TIT_DATO[lang] || TIT_DATO.es, texto: d[lang] || d.es };
}
/** Ya se ha podido leer (s: los segundos que ha estado a la vista; con menos de tres, no cuenta y vuelve a tocar) */
export function datoVisto(id, s = 9) { if (!id || s < 3) return; const V = lee(); V[id] = (+V[id] || 0) + 1; guarda(V); }
/** Lo que se cuenta de ese frontón, o '' */
export const datoDelFronton = (id, lang = 'es') => (DEL_FRONTON[id] || [])[lang === 'eu' ? 1 : 0] || '';
/** Lo que se tarda en leerlo sin prisa, en segundos */
export const tiempoLeer = (t) => 1.6 + String(t || '').length / 17;
