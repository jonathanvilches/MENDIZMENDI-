// Colección de pelotaris: uno por pueblo. En cuanto juegas contra el pelotari de un pueblo (en su frontón, en una misión
// o en el torneo de la comarca) queda su carta: su nombre, sus cualidades y cómo te ha ido contra él. Los que aún no
// conoces salen con su figura (la del pelotari del frontón de ese pueblo), un candado en la esquina y el nombre de su
// pueblo, para saber dónde buscarlos. Las cartas van por comarcas (una pestaña por comarca) para que quepan sin desplazar
// en el móvil tumbado. Los pelotaris son inventados.
import { LEVELS } from '../data/levels.js';
import COMARCAS from '../data/comarcas.json';
import { profile, saveProfile } from './profile.js';
import { openFicha } from '../pelota/ficha.js';
import { isEU } from '../i18n.js';
import { lgPanel, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { pelotariCard, CARTA_ALTO } from '../ui/sportCard.js';
import { townPelotari } from '../ui/pelotariFig.js';

// los pueblos con partido de pelota (el valle de Salazar va con su peloteo, sin rival)
export const pelotaTowns = () => LEVELS.filter(l => !l.special && !l.bosque);   // (en los bosques no hay frontón)
const short = (n) => String(n || '').split(' /')[0];
/** El pelotari que espera en el frontón de un pueblo (el de su misión de pelota, si la tiene) */
export const pelotariDe = (l) => townPelotari(l.id, l.missions?.find(m => m.type === 'pelota')?.host?.name);

/** Apunta al pelotari de un pueblo: town { id, name }, p { name, stats }; win: true/false (el resultado) o null (sin acabar) */
export function meetPelotari(town, p, win = null) {
  if (!town?.id || !p?.name) return;
  const P = profile(), C = (P.pelotaris ||= {});
  const st = p.stats ? { fuerza: p.stats.fuerza, agilidad: p.stats.agilidad, velocidad: p.stats.velocidad, style: p.stats.style || null } : null;
  const c = C[town.id] ||= { name: p.name, town: short(town.name), won: 0, lost: 0, first: Date.now() };
  c.name = p.name; c.town = short(town.name) || c.town; if (st) c.stats = st;
  if (win === true) c.won++; else if (win === false) c.lost++;
  c.last = Date.now(); saveProfile();
}
export function pelotarisCount() { const C = profile().pelotaris || {}, all = pelotaTowns(); return { have: all.filter(l => C[l.id]).length, total: all.length }; }

const CSS = `
.pc-head{display:flex;align-items:center;gap:12px}.pc-head small+h2{margin-top:var(--t-mt)}.pc-head h2{margin:0;font:400 var(--fs-2xl)/1 var(--f-display);text-transform:uppercase;text-shadow:0 3px 0 rgba(7,2,15,.5)}
.pc-head small{display:block;color:var(--rosa);font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.1em;text-transform:uppercase}
.pc-count{margin-left:auto;display:flex;flex-direction:column;align-items:center;font:400 var(--fs-2xl)/1 var(--f-display);color:#fff;background:var(--cta);padding:4px 16px 8px;border-radius:6px}
.pc-count small{font:800 var(--fs-xs)/1 var(--f-cond);letter-spacing:.1em;color:#fff}
.pc-medio{display:flex;flex-direction:column;gap:clamp(8px,2vh,14px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
.pc-tabs{flex:none;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.pc-tabs::-webkit-scrollbar{display:none}
.pc-tabs button{flex:none;min-height:44px;padding:4px 14px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.05);color:#fff;font:800 var(--fs-sm)/1.15 var(--f-cond);letter-spacing:.04em;text-transform:uppercase;cursor:pointer;white-space:nowrap;border-radius:6px;}
.pc-tabs button i{font-style:normal;margin-left:6px;color:var(--rosa)}.pc-tabs button[aria-selected=true]{background:var(--cta);border-color:transparent}.pc-tabs button[aria-selected=true] i{color:#fff}
.pc-grid{display:flex;gap:12px;overflow-x:auto;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent);overscroll-behavior-x:contain;scrollbar-width:none;padding:8px 4px 4px;min-height:0}.pc-grid::-webkit-scrollbar{display:none}
.pc-it{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px}
.pc-it button.gx-card{border:0;padding:0;background:none;cursor:pointer;font:inherit}.pc-it .gx-card.lock{cursor:default}
.pc-it em{font:800 var(--fs-xs)/1.3 var(--f-cond);font-style:normal;letter-spacing:.06em;text-transform:uppercase;color:var(--rosa)}.pc-it em.l{color:var(--lila2)}
.pc-lock{display:block;flex:none;width:max(20px,calc(var(--w) * .15));height:max(20px,calc(var(--w) * .15));filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}   /* (bajo el «?», donde las descubiertas llevan su arquetipo: en la esquina de arriba pisaba el pelo de la figura) */
.pc-note{margin:0;font-size:var(--fs-xs);line-height:1.3;color:var(--lila2)}
@media (orientation:landscape) and (max-height:500px){.pc-note{display:none}.pc-head h2{font-size:var(--fs-xl)}}
/* ordenador: las cartas más grandes y todas las de la comarca a la vista, en filas, sin desplazar de lado */
@media (min-width:1200px) and (min-height:560px){.pc-grid{flex-wrap:wrap;gap:20px;overflow:visible;-webkit-mask-image:none;mask-image:none}.pc-head h2{font-size:var(--fs-3xl)}.pc-tabs button{min-height:52px;font-size:var(--fs-md)}.pc-note{font-size:var(--fs-sm)}}
`;
const LOCK = '<svg class="pc-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#ff7ac8"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#ff7ac8" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.6" fill="#2a0638"/></svg>';

/** La colección, encima de lo que haya (el menú de pelota); start: la comarca que se abre primero. Promesa al cerrar */
export function pelotarisPanel(start = null) {
  if (!document.getElementById('pc-css')) { const st = document.createElement('style'); st.id = 'pc-css'; st.textContent = CSS; document.head.appendChild(st); }
  const C = profile().pelotaris || {}, towns = pelotaTowns(), eu = isEU();
  const groups = COMARCAS.map(c => ({ c, towns: towns.filter(l => l.comarca === c.id) })).filter(g => g.towns.length);
  let cur = Math.max(0, groups.findIndex(g => g.c.id === start));
  const { have, total } = pelotarisCount();
  return new Promise(res => {
    // (en el móvil tumbado, la carta con la altura que queda: en los más bajos, algo menor, para que «Cerrar» se vea sin desplazar)
    // (en el móvil tumbado, la carta del alto que deja libre la pantalla: 242 px son la cabecera, las pestañas, el hueco de
    // la rejilla, el rótulo de debajo de cada carta y la barra de Cerrar, que va pegada abajo y taparía la punta)
    const card = (l, i) => { const p = C[l.id], w = innerHeight < 500 && innerWidth > innerHeight ? Math.max(88, Math.min(112, Math.floor((innerHeight - 242) / CARTA_ALTO))) : innerWidth >= 1200 && innerHeight >= 560 ? Math.max(120, Math.min(220, Math.floor((innerHeight - 420) / CARTA_ALTO))) : 128, tw = short(l.name);
      return p ? `<div class="pc-it">${pelotariCard({ name: p.name, town: tw, stats: p.stats, side: 'rojo', w, tag: 'button', attr: `data-t="${l.id}"`, pop: true, d: i * 0.05, lang: eu ? 'eu' : 'es' })}<em>${p.won} G · ${p.lost} P</em></div>`
        : `<div class="pc-it" aria-label="${esc(eu ? 'Ezezaguna' : 'Por descubrir')}">${pelotariCard({ name: '?', fig: pelotariDe(l), town: tw, side: 'rojo', w, lock: true, icono: LOCK, pop: true, d: i * 0.05, lang: eu ? 'eu' : 'es' })}<em class="l">${eu ? 'Jokatu bere frontoian' : 'Juega en su frontón'}</em></div>`; };
    const grid = () => groups[cur].towns.map((l, i) => card(l, i)).join('');
    const tabs = () => groups.map((g, i) => `<button role="tab" data-g="${i}" aria-selected="${i === cur}">${esc(g.c.name)}<i>${g.towns.filter(l => C[l.id]).length}/${g.towns.length}</i></button>`).join('');
    // (COMO LAS DEMÁS PANTALLAS —auditoría del 27 dic 2026—: la cabecera común, con su flecha de volver arriba a la izquierda, y el fondo entero. Era la única que se
    // cerraba con un botón grande abajo, y con el menú trasluciéndose detrás de su título)
    const r = lgPanel(`${ptCabecera({ a: 'close', atras: eu ? 'Itzuli' : 'Volver', kicker: eu ? 'Bilduma' : 'Colección', titulo: eu ? 'Nafarroako pilotariak' : 'Pelotaris de Navarra', der: `<span class="pc-count">${have}/${total}<small>${eu ? 'AURKITUAK' : 'DESCUBIERTOS'}</small></span>` })}
      <div class="pt-medio pc-medio"><div class="pc-tabs" role="tablist">${tabs()}</div><div class="pc-grid" role="tabpanel">${grid()}</div>
      <p class="pc-note">${eu ? 'Herri bakoitzeko pilotari bat. Asmatutako pilotariak eta datuak.' : 'Un pelotari por pueblo: juega contra él y queda su carta. Pelotaris y datos inventados para el juego.'}</p></div>`);
    r.classList.add('pc-root'); r.firstElementChild.classList.add('pc-card', 'pt-pant');
    requestAnimationFrame(() => r.querySelector('.pc-tabs [aria-selected=true]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' }));
    const close = () => { removeEventListener('keydown', key, true); r.remove(); res(); };
    const key = (e) => { if (document.querySelector('.pfx')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } };
    addEventListener('keydown', key, true);
    r.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'close') return close();
      if (b.dataset.g) { cur = +b.dataset.g; r.querySelector('.pc-tabs').innerHTML = tabs(); r.querySelector('.pc-grid').innerHTML = grid(); return; }
      if (b.dataset.t) { const p = C[b.dataset.t]; if (p) await openFicha([{ id: 'c', name: p.name, town: p.town, stats: p.stats, side: 'rival', role: 'mano' }], 0, eu ? 'eu' : 'es', r); }
    });
  });
}
