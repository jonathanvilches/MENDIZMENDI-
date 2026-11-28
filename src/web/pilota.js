// Herri Pilota: el juego de pelota como app aparte (el autor, 28 nov 2026: «que el juego de pelota fuera independiente…
// que también se pudiera descargar como una aplicación aparte en el móvil para poder jugar solo a pelota… que se llame
// Herri Pilota»). Es la misma web abierta en pilota.html (vite.config.js la saca de index.html con su nombre, su icono y su
// manifiesto, y pone window.__PILOTA__): en vez del mapa de los pueblos, esta portada, y de ella al menú de pelota de
// siempre (los campeonatos, el partido libre y los frontones). Al volver del menú de pelota, otra vez aquí (src/main.js).
// En el desarrollo, con ?app=pilota.
import fondo from '../assets/pelota/fondos/media/mano.webp';
import { offer, openInstall } from './install.js';
import { isEU } from '../i18n.js';
import { paginaNueva } from './update.js';

export const PILOTA = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');

const CSS = `
#hp-inicio{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#0b2016;color:#fff;animation:hp-entra .4s ease-out both}
#hp-inicio.sale{animation:hp-sale .3s ease-in both;pointer-events:none}
/* (la portada del Manomanista, la del icono, a toda la pantalla y más ancha que ella, para que Iñigo quede a la derecha y
   el título a la izquierda, sobre el verde del frontis. Sin velo encima: el autor, 28 nov 2026, «no hace falta que pongas
   ese degradado en la parte izquierda, hay suficiente legibilidad»; las letras llevan su sombra) */
.hp-fondo{position:absolute;top:0;left:0;width:136%;height:100%;max-width:none;object-fit:cover;object-position:50% 73%}
@media (orientation:portrait){.hp-fondo{width:100%;object-position:50% 50%}}
.hp-cab{--hp-gap:clamp(12px,2.6vh,20px);position:absolute;left:max(32px,env(safe-area-inset-left,0px) + 24px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;gap:var(--hp-gap);max-width:min(600px,62vw)}
.hp-cab>*{margin:0}
.hp-cab small{color:#ffd166;font:800 var(--fs-sm,15px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.2em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.8),0 2px 10px rgba(0,0,0,.6)}
.hp-cab h1{margin:0;font:400 clamp(52px,14vh,120px)/.9 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;
  background:linear-gradient(180deg,#fff 35%,#e9f5ee 70%,#bfe6d0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #0b3a26) drop-shadow(0 6px 18px rgba(0,0,0,.55))}
.hp-cab p{margin:0;color:#fff;font:500 var(--fs-md,17px)/1.35 var(--f-body,system-ui),sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.7),0 2px 12px rgba(0,0,0,.6)}
.hp-jugar{display:flex;align-items:center;gap:10px;min-height:58px;padding:0 34px;border:0;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,#fff3c4,#ffd166 50%,#f5a623);color:#2a1600;
  font:400 26px/1 var(--f-display,'MZ Display'),sans-serif;letter-spacing:.04em;text-transform:uppercase;box-shadow:0 10px 26px rgba(245,166,35,.35),0 4px 0 #b86f0e;-webkit-tap-highlight-color:transparent;transition:transform .12s}
.hp-jugar svg{width:22px;height:22px}
.hp-jugar:hover{transform:translateY(-2px)}.hp-jugar:active{transform:translateY(2px);box-shadow:0 6px 16px rgba(245,166,35,.3),0 1px 0 #b86f0e}
.hp-jugar:focus-visible{outline:3px solid #fff;outline-offset:3px}
/* (esperando a que acabe de cargarse el menú, detrás: la pelota girando en el botón) */
.hp-jugar.espera{cursor:progress;filter:saturate(.85)}.hp-jugar.espera svg{animation:hp-gira .8s linear infinite}
@keyframes hp-gira{to{transform:rotate(360deg)}}
.hp-aviso{color:#ffd9a8;font:700 var(--fs-sm,15px)/1.3 var(--f-body,system-ui),sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.hp-bts{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.hp-inst{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(6,22,14,.5);color:#fff;cursor:pointer;
  font:800 var(--fs-sm,15px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}
.hp-inst svg{width:18px;height:18px}.hp-inst:hover{background:rgba(255,255,255,.14)}.hp-inst:focus-visible{outline:3px solid #fff;outline-offset:3px}
.hp-herri{position:absolute;right:max(20px,env(safe-area-inset-right,0px) + 12px);bottom:max(16px,env(safe-area-inset-bottom,0px) + 10px);color:#d6e8dd;font:700 var(--fs-xs,13px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;opacity:.8}
.hp-herri:hover{opacity:1}
@keyframes hp-entra{from{opacity:0}to{opacity:1}}@keyframes hp-sale{from{opacity:1}to{opacity:0}}
@media (orientation:landscape) and (max-height:460px){.hp-cab{--hp-gap:10px}.hp-cab h1{font-size:clamp(44px,16vh,70px)}.hp-cab p{font-size:14px}.hp-jugar{min-height:48px;font-size:22px;padding:0 26px}}
@media (orientation:portrait){.hp-cab{top:auto;bottom:max(40px,env(safe-area-inset-bottom,0px) + 28px);transform:none;max-width:calc(100vw - 48px)}}
@media (prefers-reduced-motion:reduce){#hp-inicio,#hp-inicio.sale,.hp-jugar.espera svg{animation-duration:.01s}}`;

/** La portada de Herri Pilota, encima de todo. listo: una promesa que se cumple cuando el menú de pelota ya está
 *  montado detrás (src/main.js lo carga mientras se ve la portada; si falla, se rechaza y «Jugar» pasa a «Reintentar», que
 *  recarga la página). jugar: lo que se hace al quitarse la portada (al volver del menú, enseñarlo otra vez) */
export function pilotaInicio({ listo = Promise.resolve(), jugar = null } = {}) {
  document.title = 'Herri Pilota';
  document.getElementById('hp-inicio')?.remove();
  if (!document.getElementById('hp-css')) { const st = document.createElement('style'); st.id = 'hp-css'; st.textContent = CSS; document.head.appendChild(st); }
  const eu = isEU(), el = document.createElement('div'); el.id = 'hp-inicio'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Herri Pilota');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const BOLA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 1.5 9 1.5 13 0M5.5 16.5c4-1.5 9-1.5 13 0"/></svg>';
  el.innerHTML = `<img class="hp-fondo" src="${fondo}" alt="" decoding="async">
    <div class="hp-cab"><small>${eu ? 'Esku pilota' : 'Pelota a mano'}</small><h1>Herri Pilota</h1>
      <p>${eu ? 'Txapelketak, benetako azokak eta frontoi mitikoak' : 'Campeonatos, las ferias de verdad y los frontones míticos'}</p>
      <div class="hp-bts"><button class="hp-jugar" type="button">${PLAY}${eu ? 'Jokatu' : 'Jugar'}</button>
      ${offer() ? `<button class="hp-inst" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>${eu ? 'Instalatu' : matchMedia('(pointer: coarse)').matches ? 'Instalar en el móvil' : 'Instalar la app'}</button>` : ''}</div></div>
    <a class="hp-herri" href="./">${eu ? 'Herrizherri, herriz herri' : 'Herrizherri, pueblo a pueblo'} ›</a>`;
  document.body.appendChild(el);
  const b = el.querySelector('.hp-jugar');
  let estado = 'carga', espera = false, fuera = false;
  // (al quitarse, el menú de detrás vuelve a hacer su entrada: se montó con la portada delante y nadie la vio)
  const reanima = () => { try { for (const r of document.querySelectorAll('.pel-root, .lg-root')) for (const a of r.getAnimations({ subtree: true })) { if (a.effect?.getComputedTiming?.().iterations !== Infinity) { a.currentTime = 0; a.play(); } } } catch (e) { } };
  const entra = () => { if (fuera) return; fuera = true; el.classList.add('sale'); setTimeout(() => el.remove(), 320); reanima(); jugar?.(); };
  listo.then(() => { estado = 'listo'; if (espera) entra(); }, (e) => {
    console.warn('[Herri Pilota] carga', e); estado = 'fallo'; espera = false;
    b.classList.remove('espera'); b.removeAttribute('aria-busy'); b.innerHTML = `${PLAY}${eu ? 'Berriro saiatu' : 'Reintentar'}`;
    if (!el.querySelector('.hp-aviso')) b.closest('.hp-bts').insertAdjacentHTML('beforebegin', `<p class="hp-aviso">${eu ? 'Frontoia ez da kargatu.' : 'El frontón no ha cargado.'}</p>`);
  });
  b.addEventListener('click', () => {
    if (estado === 'fallo') { location.replace(paginaNueva()); return; }
    if (estado === 'listo') { entra(); return; }
    if (espera) return; espera = true;
    b.classList.add('espera'); b.setAttribute('aria-busy', 'true'); b.innerHTML = `${BOLA}${eu ? 'Prestatzen…' : 'Preparando…'}`;
  });
  // (instalar Herri Pilota en la pantalla de inicio, con su nombre y su icono: el aviso del navegador o los pasos; web/install.js)
  el.querySelector('.hp-inst')?.addEventListener('click', () => openInstall(el, { nombre: 'Herri Pilota', icono: './pilota/icon-180.png', url: './pilota.html', texto: 'Pelota a mano: campeonatos y frontones míticos' }));
  setTimeout(() => b.focus({ preventScroll: true }), 50);
}
