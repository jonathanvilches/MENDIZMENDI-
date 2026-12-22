// LA PANTALLA DE RETOS, EN TRES PESTAÑAS: HOY (las tres misiones del día), los RETOS de siempre y los LOGROS (21 dic 2026, noche; el autor: «Añade
// todas las mejoras posibles al juego»). La cuenta está en pelota/misiones.js y se guarda en el perfil (profile().misiones); aquí, lo que se ve.
// Los retos los pinta game/torneo.js (retosMenu), que monta las tres pestañas.
import { profile, saveProfile } from './profile.js';
import { alDia, apunta, llevas, llevasLogro, medidas, misionesDe, LOGROS, PREMIO_TRES } from '../pelota/misiones.js';
import { isEU } from '../i18n.js';

export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Lo guardado, al día. La primera vez, con los partidos que ya llevabas (profile().pelotari) */
function est() {
  const P = profile(); if (!P.misiones) { const d = P.pelotari || {}; P.misiones = { tot: { juega: d.partidos || 0, gana: d.ganados || 0 } }; }
  return alDia(P.misiones, hoy());
}
/** Un partido acabado: apunta lo hecho y suma los txanponak. { misiones, tres, logros, tx } (vacío si no se ha cumplido nada) */
export function apuntaMisiones(r, st, ctx) {
  const S = est(), out = apunta(S, medidas(r, st, ctx), hoy()); const P = profile(); if (out.tx) P.coins = (P.coins ?? 12) + out.tx;
  saveProfile(); return out;
}
/** Las tres de hoy: [{ ...misión, lleva, hecha }], y cuántas llevas */
export const misionesHoy = () => { const S = est(); return misionesDe(hoy()).map(m => ({ ...m, lleva: llevas(S, m), hecha: S.ok.includes(m.id) })); };
export const hechasHoy = () => misionesHoy().filter(m => m.hecha).length;
/** Lo que llevas sumado de todo: los tantos de cada golpe y tus marcas (para el perfil, game/perfil.js) */
export const cuentas = () => ({ ...est().tot });
export const logrosTuyos = () => { const S = est(); return LOGROS.map(l => ({ ...l, lleva: llevasLogro(S, l), hecho: !!S.log[l.id] })); };

const G = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const ICO = {
  copa: G('<path d="M7 3h10v2h3v3a4 4 0 0 1-3.6 4A5.5 5.5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5.5 5.5 0 0 1 7.600 12 4 4 0 0 1 4 8V5h3V3Zm0 4H6v1a2 2 0 0 0 1 1.700V7Zm10 0v2.700A2 2 0 0 0 18 8V7h-1Z"/>'),
  estrella: G('<path d="M12 2.300l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L12 17.300l-5.900 3.200 1.200-6.600L2.400 9.300l6.700-.9L12 2.300Z"/>'),
  pelota: G('<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6.400 4.600c1.700 1.500 2.600 3.400 2.600 5.400s-.9 3.900-2.600 5.400a8.300 8.300 0 0 1 0-10.800Zm12.800 10.800c-1.700-1.500-2.600-3.400-2.600-5.400s.9-3.900 2.600-5.400a8.300 8.300 0 0 1 0 10.800Z"/>'),
  llama: G('<path d="M13 2c.6 3.400-1 5-2.600 6.700C8.700 10.500 7 12.300 7 15.200A5.300 5.300 0 0 0 12.200 21c3.200 0 5.300-2.300 5.300-5.500 0-2.300-1-4-2.100-5.600-.3 1.300-.9 2.200-2 2.700.7-3.600.7-7.600-.4-10.600Z"/>'),
  corona: G('<path d="M3 7l4.600 4L12 4l4.400 7L21 7l-1.600 10H4.600L3 7Zm1.900 12h14.200v2H4.900v-2Z"/>'),
};
// (y cada golpe, su dibujo: la pared y lo que hace la pelota)
const T = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, PT = (x, y) => `<circle cx="${x}" cy="${y}" r="2.200" fill="currentColor" stroke="none"/>`;
Object.assign(ICO, {
  saque: T(`<path d="M20 3v18"/><path d="M4 20c1-7 5-12 12-13" stroke-dasharray="3 3.400"/>${PT(4.5, 20)}`),
  dejada: T(`<path d="M20 3v18"/><path d="M4 12C8 5 15 5 17 11v5" stroke-dasharray="3 3.400"/>${PT(17, 19)}`),
  cortada: T(`<path d="M20 3v18"/><path d="M4 11l13 4"/><path d="M17 15l-9 4.500"/><path d="M12 20.300l-4-.8.600-4"/>`),
  gancho: T(`<path d="M20 3v18"/><path d="M5 20C3 10 9 4 16 8"/><path d="M11.500 3.800L16.300 8l-5.400 3.500"/>`),
  dosparedes: T(`<path d="M4 3v18M20 3v18"/><path d="M17 20L6.500 12 17 5.500"/><path d="M12.300 5.200l4.700.300-2.200 4.200"/>`),
  volea: T(`<path d="M20 3v18"/><path d="M17 9L6 15"/><path d="M7.500 10.300L5.700 15.200l5 1"/><path d="M4 21h9" stroke-dasharray="2 3"/>`),
});
const DE = { gana: 'copa', juega: 'pelota', super: 'estrella', saque: 'saque', dejada: 'dejada', cortada: 'cortada', gancho: 'gancho', dosparedes: 'dosparedes', volea: 'volea', largo10: 'pelota', largo: 'pelota', seguidos: 'llama', ventaja: 'copa', remonta: 'llama' };
const OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const MON = '<i class="ms-mon" aria-hidden="true"></i>';

/** La pestaña de hoy */
export function hoyHtml() {
  const eu = isEU(), L = misionesHoy(), nv = eu ? ['Erraza', 'Ertaina', 'Zaila'] : ['Fácil', 'Media', 'Difícil'], tres = L.every(m => m.hecha);
  return `<div class="ms-hoy">${L.map((m, i) => `<div class="ms-c n${i}${m.hecha ? ' ok' : ''}" style="--d:${i * 0.06}s"><span class="ms-top"><small>${nv[i]}</small><span class="ms-pr">${MON}+${m.premio}</span></span>
      <span class="ms-aro" style="--p:${Math.round(100 * (m.hecha ? 1 : m.lleva / m.n))}"><i>${m.hecha ? OK : ICO[DE[m.k]] || ICO.pelota}</i></span>
      <b>${eu ? m.eu : m.es}</b><small class="ms-n">${m.hecha ? (eu ? 'Eginda' : 'Hecha') : m.n > 1 ? `${m.lleva} ${eu ? '/' : 'de'} ${m.n}` : ''}</small></div>`).join('')}</div>
    <p class="ms-pie${tres ? ' ok' : ''}">${tres ? (eu ? 'Hirurak eginda. Bihar, beste hiru' : 'Las tres, hechas. Mañana, otras tres') : (eu ? 'Hirurak eginda' : 'Si haces las tres')}<span class="ms-pr">${MON}+${PREMIO_TRES}</span></p>`;
}
/** La pestaña de los logros: las medallas, con lo que falta alrededor, y abajo la que se toca */
export function logrosHtml() {
  const eu = isEU(), L = logrosTuyos();
  return `<div class="ms-log" role="listbox">${L.map((l, i) => `<button type="button" class="ms-m${l.hecho ? ' ok' : ''}" data-logro="${i}" role="option" style="--d:${(i % 6) * 0.03}s"><span class="ms-aro" style="--p:${Math.round(100 * l.lleva / l.n)}"><i>${ICO[l.ico]}</i></span><b>${(eu ? l.eu : l.es)[0]}</b></button>`).join('')}</div><p class="ms-pie ms-det" aria-live="polite"></p>`;
}
/** Conecta las medallas (raíz: la pantalla) */
export function vivoLogros(raiz) {
  const eu = isEU(), L = logrosTuyos(), det = raiz.querySelector('.ms-det'); if (!det) return;
  const pon = (i) => { const l = L[i]; if (!l) return; raiz.querySelectorAll('.ms-m').forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-selected', k === i); });
    det.classList.toggle('ok', l.hecho); det.innerHTML = `<b>${(eu ? l.eu : l.es)[1]}</b><span class="ms-n">${l.hecho ? (eu ? 'Lortuta' : 'Conseguido') : l.n > 1 ? `${l.lleva} ${eu ? '/' : 'de'} ${l.n}` : ''}</span><span class="ms-pr">${MON}+${l.tx}</span>`; };
  raiz.addEventListener('click', (e) => { const b = e.target.closest('[data-logro]'); if (b) pon(+b.dataset.logro); });
  pon(Math.max(0, L.findIndex(l => !l.hecho)));
}
/** Las tres pestañas de arriba. cual: la abierta; est9: tus estrellas en los retos */
export const pestanas = (cual, est9) => { const eu = isEU(), t = (k, n, c) => `<button type="button" class="ms-tab${k === cual ? ' on' : ''}" data-pest="${k}" role="tab" aria-selected="${k === cual}">${n}<em>${c}</em></button>`;
  return `<nav class="ms-tabs" role="tablist">${t('hoy', eu ? 'Gaur' : 'Hoy', `${hechasHoy()}/3`)}${t('retos', eu ? 'Erronkak' : 'Retos', `${est9}/9`)}${t('logros', eu ? 'Lorpenak' : 'Logros', `${logrosTuyos().filter(l => l.hecho).length}/${LOGROS.length}`)}</nav>`; };

const CSS = `
.ms-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(10,4,28,.5)}
.ms-tab{display:flex;align-items:center;gap:7px;min-height:40px;padding:0 clamp(10px,1.8vw,20px);border:0;border-radius:11px;background:none;color:#cfc4ea;font:800 clamp(13px,3.6vh,17px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
.ms-tab em{font:700 .82em/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:0;color:#ffc94d}
.ms-tab.on{background:linear-gradient(100deg,#d81fa0,#7b2ff7);color:#fff}.ms-tab.on em{color:#ffe7a8}
.ms-tab:focus-visible{outline:2px solid #fff;outline-offset:1px}
.ms-pane{height:100%;min-height:0;display:flex;flex-direction:column;gap:clamp(8px,2.400vh,18px)}.ms-pane[hidden]{display:none}
.ms-pane>.tq-carr{flex:1 1 auto;min-height:0}
.ms-hoy{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,1.4vw,18px)}
.ms-c{--c:#3fd39a;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:clamp(4px,1.4vh,14px);min-width:0;padding:clamp(10px,2.6vh,20px) clamp(10px,1.4vw,20px) clamp(12px,3vh,22px);border-radius:18px;text-align:center;background:radial-gradient(90% 70% at 50% 34%,color-mix(in srgb,var(--c) 20%,transparent),transparent 75%),rgba(20,9,44,.72);animation:ms-e .4s cubic-bezier(.2,.9,.3,1) var(--d,0s) both}
.ms-c.n1{--c:#ffc94d}.ms-c.n2{--c:#ff5fc4}
.ms-top{align-self:stretch;display:flex;align-items:center;justify-content:space-between;gap:8px}
.ms-top small{font:800 clamp(11px,3vh,14px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--c)}
.ms-pr{display:inline-flex;align-items:center;gap:5px;font:800 clamp(13px,3.6vh,17px)/1 var(--f-ui,'MZ Texto'),sans-serif;color:#ffd97a;white-space:nowrap}
.ms-mon{flex:none;width:1.05em;height:1.05em;border-radius:50%;background:radial-gradient(circle at 36% 32%,#ffe9a8,#f2b63c 58%,#b5770f)}
.ms-aro{--g:var(--c,#ffc94d);position:relative;display:grid;place-items:center;width:clamp(64px,24vh,132px);aspect-ratio:1;border-radius:50%;background:conic-gradient(var(--g) calc(var(--p,0)*1%),rgba(255,255,255,.12) 0)}
.ms-aro::before{content:'';position:absolute;inset:clamp(4px,1.2vh,7px);border-radius:50%;background:#160a33}
.ms-aro i{position:relative;display:grid;place-items:center;width:52%;height:52%;color:var(--g)}.ms-aro svg{width:100%;height:100%}
.ms-c>b{font:400 clamp(17px,5.200vh,27px)/1.06 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;text-wrap:balance;color:#fff}
.ms-n{min-height:1em;font:700 clamp(12px,3.200vh,15px)/1 var(--f-ui,'MZ Texto'),sans-serif;color:#c9bde6}
.ms-c.ok .ms-aro{background:var(--c)}.ms-c.ok .ms-aro::before{background:none}.ms-c.ok .ms-aro i{color:#160a33}.ms-c.ok .ms-n{color:var(--c)}
.ms-pie{flex:none;display:flex;align-items:center;justify-content:center;gap:12px;margin:0;min-height:clamp(30px,8vh,44px);font:600 clamp(13px,3.6vh,17px)/1.2 var(--f-ui,'MZ Texto'),sans-serif;color:#d9cdef;text-align:center}
.ms-pie.ok{color:#ffd97a}.ms-pie b{font-weight:800;color:#fff}
.ms-log{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:clamp(4px,1.200vh,12px) clamp(4px,.8vw,12px)}
.ms-m{--c:#8f7fc0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(4px,1.200vh,9px);min-width:0;padding:4px;border:0;border-radius:14px;background:none;color:#b7a9da;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:ms-e .35s ease var(--d,0s) both}
.ms-m .ms-aro{width:clamp(42px,13.500vh,84px)}.ms-m b{font:700 clamp(11.500px,3.100vh,15px)/1.1 var(--f-ui,'MZ Texto'),sans-serif;text-wrap:balance}
.ms-m.ok{--c:#ffc94d;color:#fff}.ms-m.ok .ms-aro{background:radial-gradient(circle at 36% 30%,#fff0bd,#ffc94d 52%,#b87910);box-shadow:0 0 18px rgba(255,201,77,.28)}.ms-m.ok .ms-aro::before{background:none}.ms-m.ok .ms-aro i{color:#5a3500}
.ms-m.sel{background:rgba(255,255,255,.08)}.ms-m:focus-visible{outline:2px solid #fff}
@keyframes ms-e{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (orientation:portrait){.ms-pant .pt-top{flex-wrap:wrap}.ms-pant .pt-der,.ms-tabs{width:100%}.ms-tab{flex:1 1 0;justify-content:center;padding:0 6px}.ms-hoy{grid-template-columns:minmax(0,1fr);flex:0 1 auto}
  .ms-c{display:grid;grid-template-columns:auto minmax(0,1fr) auto;text-align:left;gap:4px 14px}.ms-c .ms-aro{grid-row:1/3;grid-column:1;width:64px}.ms-c .ms-top{grid-column:3;grid-row:1/3;flex-direction:column;align-items:flex-end}.ms-c>b{grid-column:2;grid-row:1;align-self:end;font-size:19px}.ms-c .ms-n{grid-column:2;grid-row:2}
  .ms-log{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;overflow-y:auto;align-content:start}.ms-m .ms-aro{width:60px}}
@media (prefers-reduced-motion:reduce){.ms-c,.ms-m{animation:none}}
`;
export const cssMisiones = () => { if (!document.getElementById('ms-css')) { const st = document.createElement('style'); st.id = 'ms-css'; st.textContent = CSS; document.head.appendChild(st); } };
