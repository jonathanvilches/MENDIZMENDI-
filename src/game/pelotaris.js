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
import { ptCabecera, cssPantalla, filaPestanas } from '../ui/pantalla.js';
import { pelotariCard, CARTA_ALTO } from '../ui/sportCard.js';
import { townPelotari } from '../ui/pelotariFig.js';
import { ponEstilo } from '../ui/estilo.js';

// los pueblos con partido de pelota (el valle de Salazar va con su peloteo, sin rival)
const pelotaTowns = () => LEVELS.filter(l => !l.special && !l.bosque);   // (en los bosques no hay frontón)
const short = (n) => String(n || '').split(' /')[0];
/** El pelotari que espera en el frontón de un pueblo (el de su misión de pelota, si la tiene) */
const pelotariDe = (l) => townPelotari(l.id, l.missions?.find(m => m.type === 'pelota')?.host?.name);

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
.pc-count{display:flex;align-items:center;gap:10px;font:400 clamp(26px,7.4vh,46px)/.9 var(--f-display);white-space:nowrap}
.pc-count small{font:700 max(12px,var(--fs-xs))/1 var(--f-cond);letter-spacing:.1em;text-transform:uppercase;color:#cfc5ee}
.pc-medio{display:flex;flex-direction:column;gap:clamp(8px,2.6vh,22px)}.pc-medio .ms-tabs{flex:none;align-self:flex-start;max-width:100%;box-sizing:border-box;padding:0;background:none}
/* (todas las de la comarca, a la vista y centradas, del mismo tamaño en todas las comarcas: --cw, lo que cabe con la que más pueblos tiene) */
.pc-grid{--h:clamp(10px,1.7vw,26px);flex:1 1 0;min-height:0;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:var(--h);overflow:hidden auto;scrollbar-width:none}.pc-grid::-webkit-scrollbar{display:none}
.pc-it{flex:none;width:var(--cw);display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.pc-it button.gx-card{border:0;padding:0;background:none;cursor:pointer;font:inherit}.pc-it .gx-card.lock{cursor:default}
.pc-it em{font:700 max(12px,var(--fs-xs))/1.2 var(--f-cond);font-style:normal;letter-spacing:.06em;text-transform:uppercase;color:#ffd166}
.pc-lock{display:block;flex:none;width:max(20px,calc(var(--w) * .15));height:max(20px,calc(var(--w) * .15));filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}   /* (bajo el «?», donde las descubiertas llevan su arquetipo: en la esquina de arriba pisaba el pelo de la figura) */
.pc-note{flex:none;margin:0;font:500 clamp(12px,3.3vh,16px)/1.35 var(--f-body,'MZ Texto'),sans-serif;color:#cfc5ee;text-align:center;text-wrap:balance}
`;
const LOCK = '<svg class="pc-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#ff7ac8"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#ff7ac8" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.6" fill="#2a0638"/></svg>';

/** La colección, encima de lo que haya (el menú de pelota); start: la comarca que se abre primero. Promesa al cerrar */
export function pelotarisPanel(start = null) {
  cssPantalla(); ponEstilo('pc-css', CSS);
  const C = profile().pelotaris || {}, towns = pelotaTowns(), eu = isEU();
  const groups = COMARCAS.map(c => ({ c, towns: towns.filter(l => l.comarca === c.id) })).filter(g => g.towns.length);
  let cur = Math.max(0, groups.findIndex(g => g.c.id === start));
  const { have, total } = pelotarisCount();
  return new Promise(res => {
    // (la carta, lo más grande que deje ver a la vez todas las de la comarca con más pueblos: en una, dos o tres filas, las que mejor llenen el sitio. Antes la medida salía solo del alto,
    // y en el ordenador la segunda fila quedaba cortada con la nota de abajo encima. 30 dic 2026)
    let w = 128; const mide = () => { const g = r.querySelector('.pc-grid'), W = g.clientWidth, H = g.clientHeight, h = parseFloat(getComputedStyle(g).columnGap) || 12, n = Math.max(...groups.map(x => x.towns.length)), pie = 24; let m = 0;
      for (let f = 1; f <= 3; f++) { const c = Math.ceil(n / f); m = Math.max(m, Math.min((W - h * (c - 1)) / c, ((H - h * (f - 1)) / f - pie) / CARTA_ALTO)); } w = Math.max(84, Math.min(300, Math.floor(m))); g.style.setProperty('--cw', w + 'px'); };
    const card = (l, i) => { const p = C[l.id], tw = short(l.name);
      return p ? `<div class="pc-it">${pelotariCard({ name: p.name, town: tw, stats: p.stats, side: 'rojo', w, tag: 'button', attr: `data-t="${l.id}"`, pop: true, d: i * 0.05, lang: eu ? 'eu' : 'es' })}<em>${p.won} G · ${p.lost} P</em></div>`
        : `<div class="pc-it" aria-label="${esc(eu ? 'Ezezaguna' : 'Por descubrir')}">${pelotariCard({ name: '?', fig: pelotariDe(l), town: tw, side: 'rojo', w, lock: true, icono: LOCK, pop: true, d: i * 0.05, lang: eu ? 'eu' : 'es' })}</div>`; };
    const grid = () => groups[cur].towns.map((l, i) => card(l, i)).join('');
    const tabs = () => groups.map((g, i) => `<button type="button" class="ms-tab${i === cur ? ' on' : ''}" role="tab" data-g="${i}" aria-selected="${i === cur}">${esc(g.c.name)}<em>${g.towns.filter(l => C[l.id]).length}/${g.towns.length}</em></button>`).join('');
    // (COMO LAS DEMÁS PANTALLAS —auditoría del 27 dic 2026—: la cabecera común, con su flecha de volver arriba a la izquierda, y el fondo entero. Era la única que se
    // cerraba con un botón grande abajo, y con el menú trasluciéndose detrás de su título)
    const r = lgPanel(`${ptCabecera({ a: 'close', atras: eu ? 'Itzuli' : 'Volver', kicker: eu ? 'Bilduma' : 'Colección', titulo: eu ? 'Nafarroako pilotariak' : 'Pelotaris de Navarra', der: `<span class="pc-count"><b class="fp-tinte">${have}/${total}</b><small>${eu ? 'Aurkituak' : 'Descubiertos'}</small></span>` })}
      <div class="pt-medio pc-medio"><nav class="ms-tabs fila" role="tablist">${tabs()}</nav><div class="pc-grid" role="tabpanel"></div>
      <p class="pc-note">${eu ? 'Herri bakoitzeko pilotari bat. Asmatutako pilotariak eta datuak.' : 'Un pelotari por pueblo: juega contra él y queda su carta. Pelotaris y datos inventados para el juego.'}</p></div>`);
    r.classList.add('pc-root'); r.firstElementChild.classList.add('pc-card', 'pt-pant');
    const nav = r.querySelector('.ms-tabs'), pinta = () => { mide(); r.querySelector('.pc-grid').innerHTML = grid(); filaPestanas(nav); }; pinta(); addEventListener('resize', pinta);
    const close = () => { removeEventListener('keydown', key, true); removeEventListener('resize', pinta); r.remove(); res(); };
    const key = (e) => { if (document.querySelector('.pfx')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } };
    addEventListener('keydown', key, true);
    r.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'close') return close();
      if (b.dataset.g) { cur = +b.dataset.g; nav.innerHTML = tabs(); pinta(); return; }
      if (b.dataset.t) { const p = C[b.dataset.t]; if (p) await openFicha([{ id: 'c', name: p.name, town: p.town, stats: p.stats, side: 'rival', role: 'mano' }], 0, eu ? 'eu' : 'es', r); }
    });
  });
}
