// TUS PORTADAS (22 dic 2026; el autor: «estaría bien que pudiéramos compartir cada logro, cada campeonato, cada txapela»). Cada vez que ganas un
// campeonato, su portada de «El Frontis» se guarda, y desde Campeonatos se vuelven a ver todas y a compartir cuando se quiera. Las de las
// txapelas ganadas antes de que hubiera periódico se sacan de los campeonatos guardados. Todo se queda en el aparato.
import { fotoCampeon } from './campeonFotos.js';
import { canchaFoto } from '../ui/frontonFotos.js';
import { showPortada } from '../ui/portadaDiario.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { isEU } from '../i18n.js';
import { diaEscrito } from '../util/dia.js';
import { clave } from '../util/clave.js';
// (por clave(), como todo: cada juego y cada perfil, con sus portadas —27 dic 2026—. En Herri Pilota, para el primer perfil, es la misma de siempre)
const KEY = clave('portadas'), TOPE = 40;
const lee = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const pon = (L) => { try { localStorage.setItem(KEY, JSON.stringify(L.slice(0, TOPE))); } catch (e) { /* sin guardado */ } };
/** Guardar la portada de un campeonato: d, lo de portadaCampeon.js datosPortada; fondo, la clave de la cancha (canchaFoto) */
export function guardaPortada(d, fondo = '', fecha = Date.now()) {
  if (!d?.id) return; const L = lee().filter(x => x.id !== d.id);
  L.unshift({ id: d.id, t: d.titular, e: d.entradilla, s: d.seccion, c: d.camino, q: d.quien, k: d.claves, col: d.color, f: fondo, d: fecha }); L.sort((a, b) => (b.d || 0) - (a.d || 0)); pon(L);
}
/** Las de los campeonatos ganados antes (los guardados), si aún no están. T: los torneos; datos: datosPortada */
export function recuperaPortadas(T, datos) {
  const hay = new Set(lee().map(x => x.id)); for (const t of T || []) { try { if (!t.done || !t.players?.[t.champion]?.you) continue; const d = datos(t, { txapelas: t.txapelas || 1 }); if (d && !hay.has(d.id)) guardaPortada(d, 'pamplona-labrit', 0); } catch (e) { /* ese, sin portada */ } }
}
/** La carta de Campeonatos: la última portada, con su foto; '' si aún no hay ninguna */
export function ultimaPortada() { const x = lee()[0]; return x ? `<span class="pm-dia"><b>El Frontis</b><span class="${x.k?.length > 1 ? 'dos' : ''}" style="background-image:url('${esc(canchaFoto(x.f) || canchaFoto('pamplona-labrit'))}')">${fotosDe(x).map(f => `<img src="${esc(f)}" alt="" draggable="false">`).join('')}</span></span>` : ''; }
const fotosDe = (x) => (x.k || []).map(k => fotoCampeon(x.k.length > 1 ? 'par' : 'solo', k, x.col));
export const abrePortada = (x, sound = null) => showPortada({ quien: x.q, titular: x.t, entradilla: x.e, seccion: x.s, camino: x.c || [], fotos: fotosDe(x), fondo: canchaFoto(x.f) || canchaFoto('pamplona-labrit'), fecha: x.d ? new Date(x.d) : null, sound, quieta: true, boton: isEU() ? 'Itxi' : 'Cerrar' });
const CSS = `.dps{display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:max(14px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left));gap:14px}
.dps-cab{display:flex;align-items:center;gap:14px}.dps-cab h2{margin:0;font:400 clamp(22px,5.4vh,34px)/1 var(--f-disp,'MZ Display'),sans-serif;text-transform:uppercase;color:#fff}
.dps-l{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,42vw),1fr));gap:14px;align-content:start;padding:4px 4px 14px}
.dps-p{display:flex;flex-direction:column;gap:7px;padding:10px 12px 12px;border:0;border-radius:3px;background:#f1ebde;color:#1d1a17;text-align:left;cursor:pointer;box-shadow:0 10px 24px rgba(0,0,0,.4);min-width:0}
.dps-p:focus-visible{outline:3px solid #fff;outline-offset:3px}
.dps-p>b{font:700 22px/1 'FR Romana',Georgia,serif;text-align:center;letter-spacing:-.02em;padding-bottom:6px;border-bottom:3px double #1d1a17}
.dps-f{position:relative;display:block;aspect-ratio:1.42;overflow:hidden;background:#1f4638 center/cover}.dps-f::before{content:'';position:absolute;inset:0;background:rgba(12,10,8,.35)}
.dps-f img{position:absolute;bottom:-1%;height:101%;left:50%;transform:translateX(-50%)}.dps-f.dos img{height:94%}.dps-f.dos img:first-child{left:34%;transform:translateX(-50%) scaleX(-1)}.dps-f.dos img:last-child{left:66%}
.dps-p>span{font:700 17px/1.08 'FR Romana',Georgia,serif;text-wrap:balance}.dps-p>small{font:600 12px/1.2 'MZ Texto',sans-serif;color:#575047;margin-top:auto}`;
/** La página de «Tus portadas»: todas, de la última a la primera; al tocar una, se abre entera */
export function portadasPanel(sound = null) {
  if (!document.getElementById('dps-css')) { const st = document.createElement('style'); st.id = 'dps-css'; st.textContent = CSS; document.head.appendChild(st); }
  const eu = isEU(), L = lee(), dia = (d) => d ? diaEscrito(d, eu, { anio: true }) : '';
  return new Promise(res => {
    const r = lgPanel(`<div class="dps-cab"><button type="button" class="pt-atras" data-x aria-label="${eu ? 'Itzuli' : 'Volver'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${eu ? 'Zure azalak' : 'Tus portadas'}</h2></div>
      <div class="dps-l">${L.map((x, i) => `<button type="button" class="dps-p" data-i="${i}"><b>El Frontis</b><span class="dps-f${x.k?.length > 1 ? ' dos' : ''}" style="background-image:url('${esc(canchaFoto(x.f) || canchaFoto('pamplona-labrit'))}')">${fotosDe(x).map(f => `<img src="${esc(f)}" alt="" loading="lazy" draggable="false">`).join('')}</span><span>${esc(x.t)}</span>${x.d ? `<small>${esc(dia(x.d))}</small>` : ''}</button>`).join('')}</div>`);
    r.firstElementChild.classList.add('pt-pant', 'dps'); let ocupado = false;
    const fin = () => { removeEventListener('keydown', t, true); lgFuera(r); res(); }, t = (e) => { if (e.key === 'Escape' && !ocupado) { e.stopImmediatePropagation(); e.preventDefault(); fin(); } };
    addEventListener('keydown', t, true);
    r.addEventListener('click', async (e) => { if (ocupado) return; if (e.target.closest('[data-x]')) { fin(); return; } const b = e.target.closest('[data-i]'); if (!b) return; ocupado = true; try { await abrePortada(L[+b.dataset.i], sound); } finally { ocupado = false; } });
  });
}
