// EL ENTRENAMIENTO (6 dic 2026, noche; el autor: «También hay que entrenar para mejorar habilidades. Desarrolla esta función
// del juego»). Una pantalla con tu pelotari, tu media y tus cuatro cualidades, cada una con su ejercicio: la velocidad,
// llegando a todas (el peloteo); la precisión, al aro (la diana); la agilidad, con el toque fino (las dejadas); y la fuerza, en
// el gimnasio. Tres entrenamientos al día (game/pelotariProgreso.js, entrena). Al acabar, otra pantalla con lo que ha subido.
// La misma identidad que El Circuito y Leyendas: sin cajas ni bordes, sobre el morado, con una foto de fondo tras un velo.
import { EN_VERDE } from '../ui/temaVerde.js';   // (¿va la página en verde? Herri Pilota; ui/temaVerde.js)
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera, cssPantalla } from '../ui/pantalla.js';
import { pelotariFig } from '../ui/pelotariFig.js';
import { hayNuevos, estiloElegido, figuraNuevo, colorNuevo } from '../pelota/estiloPelotari.js';
import { rate99, pelotariRating } from '../pelota/rules.js';
import { tusCualidades, tuPelotari, entrenosHoy, ENTRENOS_DIA, ENTRENOS } from './pelotariProgreso.js';
import FONDO from '../assets/pelota/fondos/media/promesas.webp';

const isEU = () => typeof document !== 'undefined' && document.documentElement?.lang === 'eu';
// (cada cualidad: su abreviatura de la carta, su número para la escala de la carta —rules.js rate99— y su ejercicio)
// (la fuerza va en rosa en Herriz Herri; en Herri Pilota, que va en verde, el rosa pasaría a ser el verde de la agilidad: va en coral)
const Q = {
  velocidad: { k: 1, c: '#5ad1ff', es: ['Velocidad', 'VEL', 'Llegar a todas', 'Peloteo: devuelve seguidas todas las que puedas'], eu: ['Abiadura', 'ABI', 'Denetara iritsi', 'Pilotakada: itzuli segidan ahal dituzun guztiak'] },
  precision: { k: 4, c: '#ffc94d', es: ['Precisión', 'PRE', 'Al aro', 'Diana: da en el aro amarillo del frontis'], eu: ['Zehaztasuna', 'ZEH', 'Uztaira', 'Itua: jo frontiseko uztai horia'] },
  agilidad: { k: 3, c: '#7ee0b0', es: ['Manos', 'MAN', 'Toque fino', 'Dejadas: que bote antes de la raya del 2'], eu: ['Eskuak', 'ESK', 'Ukitu fina', 'Dejadak: 2ko marraren aurretik bota dadila'] },
  fuerza: { k: 2, c: EN_VERDE ? '#ffb896' : '#ffa9e4', es: ['Potencia', 'POT', 'Gimnasio', 'Pesas y balón medicinal: siempre sube'], eu: ['Indarra', 'IND', 'Gimnasioa', 'Pisuak eta baloi medizinala: beti igotzen da'] },
};
const ORDEN = ['velocidad', 'precision', 'agilidad', 'fuerza'];
const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const ICO = {
  velocidad: `<svg ${S}><path d="M13 3 6 14h5l-1 7 7-11h-5z"/></svg>`,
  precision: `<svg ${S}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`,
  agilidad: `<svg ${S}><path d="M4 18c4 0 6-3 8-7s4-7 8-7"/><circle cx="18" cy="17" r="2.6"/><path d="M4 18h3"/></svg>`,
  fuerza: `<svg ${S}><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>`,
};
const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1L3.2 9.3l6.1-.9z" fill="currentColor"/></svg>';
const pct = (v) => Math.max(3, Math.min(100, Math.round((v - 40) / (99 - 40) * 100)));
// (tu figura: la del pelotari nuevo con tu camiseta, si juegas con él; si no, la tuya de siempre)
const figuraYo = (nombre, cls = '') => hayNuevos() && estiloElegido() === 'nuevo' ? `<img class="pf en-figura ${cls}" src="${figuraNuevo(colorNuevo())}" alt="" draggable="false">` : pelotariFig(nombre, 'azul', `en-figura ${cls}`.trim(), true);

const CSS = `
.lg-root:has(>.lg-card.en-card){grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
.lg-card.en-card{position:relative;z-index:1;display:grid;grid-template-rows:auto minmax(0,1fr);width:100%;max-width:none;height:100%;min-height:0;max-height:100%;box-sizing:border-box;background:none;border:0;box-shadow:none;border-radius:0}
.lg-card.en-card::before,.lg-card.en-card::after{display:none}
.lg-root>.en-fondo{position:absolute;inset:0;z-index:0;pointer-events:none;background:#1a0b2e center/cover no-repeat;opacity:.42;filter:blur(3px) saturate(.85) brightness(.8);transform:scale(1.04);
  -webkit-mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.3) 55%,transparent 75%);mask-image:linear-gradient(90deg,#000 0%,#000 30%,rgba(0,0,0,.3) 55%,transparent 75%)}
.lg-root:has(>.en-fondo)::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(18,6,31,.5) 0%,rgba(18,6,31,0) 30%,rgba(18,6,31,0) 60%,rgba(18,6,31,.75) 100%)}
.en-hoy{display:inline-flex;align-items:center;gap:10px;white-space:nowrap}
.en-hoy i{display:inline-flex;gap:5px}.en-hoy i em{display:block;width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.18)}.en-hoy i em.on{background:#5ad1ff;box-shadow:0 0 10px rgba(90,209,255,.7)}
.en-hoy small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#cfc5ee}
.en{min-height:0;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:clamp(10px,2.4vw,34px);padding:clamp(2px,1vh,8px) clamp(12px,2.4vw,34px) clamp(8px,2.2vh,18px);box-sizing:border-box}
.en-yo{position:relative;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;justify-items:center;isolation:isolate}
.en-yo::before{content:"";position:absolute;left:6%;right:6%;top:6%;bottom:14%;z-index:-1;background:radial-gradient(closest-side,rgba(90,209,255,.32),transparent)}
.en-figura{display:block;height:100%;width:auto;max-width:100%;min-height:0;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 18px rgba(0,0,0,.5));-webkit-mask-image:linear-gradient(180deg,#000 76%,transparent 99%);mask-image:linear-gradient(180deg,#000 76%,transparent 99%);animation:en-entra .6s cubic-bezier(.2,.9,.25,1) both}
.en-datos{display:flex;align-items:center;gap:clamp(10px,1.6vw,18px);padding-top:clamp(4px,1vh,8px)}
.en-media{display:flex;flex-direction:column;align-items:center;line-height:1}
.en-media b{font:400 clamp(34px,10vh,64px)/.9 var(--f-display,'MZ Display'),sans-serif;background:linear-gradient(180deg,#fff 35%,#fdeaf7 70%,#f6b8e2);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3a0b4a)}
.en-media small{margin-top:3px;font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ff8ad8}
.en-niv{display:flex;flex-direction:column;gap:4px;min-width:clamp(110px,16vw,190px)}
.en-niv b{font:700 clamp(14px,3.8vh,19px)/1.1 var(--f-body,'MZ Texto'),sans-serif;color:#fff}.en-niv small{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#cfc5ee}
.en-niv>i{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.en-niv>i em{display:block;height:100%;background:linear-gradient(90deg,#ff4fc8,#ffc94d)}
.en-lista{min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:2px}
.en-lista h3{margin:0 0 clamp(4px,1.2vh,10px);font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ffc94d}
.en-q{--c:#5ad1ff;display:grid;grid-template-columns:auto minmax(0,1fr) clamp(90px,15vw,170px) auto;align-items:center;gap:clamp(10px,1.4vw,18px);width:100%;margin:0;padding:clamp(6px,1.6vh,12px) clamp(6px,1vw,12px);border:0;border-radius:12px;background:none;color:#fff;text-align:left;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent;transition:background .15s,transform .15s;animation:en-fila .45s cubic-bezier(.2,.9,.25,1) both}
.en-q+.en-q{box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.en-q:hover:not(:disabled),.en-q:focus-visible{background:rgba(255,255,255,.07);outline:none;transform:translateX(3px)}
.en-q:nth-child(2){animation-delay:.05s}.en-q:nth-child(3){animation-delay:.1s}.en-q:nth-child(4){animation-delay:.15s}.en-q:nth-child(5){animation-delay:.2s}
.en-q:disabled{cursor:default;opacity:.55}
.en-ico{display:grid;place-items:center;width:clamp(34px,9vh,48px);aspect-ratio:1;border-radius:50%;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c)}.en-ico svg{width:56%;height:56%}
.en-que{display:flex;flex-direction:column;gap:3px;min-width:0}
.en-que b{font:400 clamp(17px,4.8vh,26px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.en-que small{font:500 clamp(11.5px,3vh,14px)/1.25 var(--f-body,'MZ Texto'),sans-serif;color:#b9add9}.en-que small em{font-style:normal;color:var(--c);font-weight:700}
.en-val{display:flex;flex-direction:column;gap:5px}
.en-val span{display:flex;align-items:baseline;justify-content:space-between;gap:6px}.en-val span small{font:700 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;color:#b9add9}
.en-val span b{font:400 clamp(20px,5.6vh,30px)/1 var(--f-display,'MZ Display'),sans-serif;color:#fff}
.en-val>i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}.en-val>i em{display:block;height:100%;border-radius:inherit;background:var(--c)}
.en-ir{font:800 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--c);white-space:nowrap}
.en-nota{margin:clamp(6px,1.4vh,10px) 0 0;font:500 clamp(11.5px,3vh,13px)/1.35 var(--f-body,'MZ Texto'),sans-serif;color:#b9add9}
/* el resultado */
.eh{min-height:0;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);align-items:center;gap:clamp(10px,2.4vw,34px);padding:clamp(2px,1vh,8px) clamp(12px,2.4vw,34px) clamp(8px,2.2vh,18px)}
.eh .en-yo{height:100%}
.eh-dat{display:flex;flex-direction:column;align-items:flex-start;gap:clamp(6px,1.6vh,14px)}
.eh-dat>small{display:inline-flex;align-items:center;gap:8px;font:700 13px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--c)}.eh-dat>small .en-ico{width:34px}
.eh-num{display:flex;align-items:center;gap:clamp(10px,2vw,22px);line-height:1}
.eh-num s{text-decoration:none;font:400 clamp(30px,9vh,56px)/1 var(--f-display,'MZ Display'),sans-serif;color:#8f82b3}
.eh-num svg{width:clamp(22px,5vh,34px);height:auto;color:var(--c)}
.eh-num b{font:400 clamp(54px,17vh,110px)/.9 var(--f-display,'MZ Display'),sans-serif;color:#fff;text-shadow:0 0 28px color-mix(in srgb,var(--c) 70%,transparent),0 4px 0 #3a0b4a}
.eh-num u{text-decoration:none;align-self:flex-start;margin-top:6px;padding:4px 10px;border-radius:999px;background:var(--c);color:#12061f;font:800 clamp(14px,3.8vh,18px)/1 var(--f-cond,'MZ Cond'),sans-serif}
.eh-barra{display:block;width:min(100%,420px);height:9px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}.eh-barra em{display:block;height:100%;border-radius:inherit;background:var(--c);transition:width 1.1s cubic-bezier(.2,.8,.2,1) .3s}
.eh-estr{display:flex;gap:6px}.eh-estr svg{width:clamp(22px,6vh,32px);height:auto;color:rgba(255,255,255,.18)}.eh-estr svg.on{color:#ffc94d;filter:drop-shadow(0 0 8px rgba(255,201,77,.6))}
.eh-dat p{margin:0;font:500 clamp(12px,3.3vh,16px)/1.35 var(--f-body,'MZ Texto'),sans-serif;color:#e8e0ff}
.eh-dat .lg-btn.go{width:auto;min-width:0;margin:clamp(4px,1vh,8px) 0 0;min-height:clamp(38px,10.5vh,52px);padding:0 clamp(26px,3.4vw,46px);font-size:clamp(15px,4.4vh,21px)}
@keyframes en-entra{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
@keyframes en-fila{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
@media (orientation:landscape) and (max-height:430px){.en-q{padding:4px 8px}.en-lista h3{margin-bottom:2px}.en-nota{display:none}.en-hoy small{display:none}}
/* (con la barra del navegador puesta —320 a 350 px de alto— la última fila se salía por abajo: la lista, más ancha, y sin «Entrenar» repetido en cada fila, que toda la fila se toca. 28 dic 2026) */
@media (orientation:landscape) and (max-height:350px){.en{grid-template-columns:minmax(0,.5fr) minmax(0,1.5fr)}.en-ir{display:none}.en-q{grid-template-columns:auto minmax(0,1fr) clamp(90px,15vw,170px);padding:3px 8px}.en-que{gap:1px}}
@media (orientation:portrait){.en,.eh{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;overflow-y:auto;align-content:start}.en-yo,.eh .en-yo{height:min(48vh,400px);min-height:min(48vh,400px)}.en-lista{justify-content:flex-start;padding-top:6px}.en-q{grid-template-columns:auto minmax(0,1fr) 90px}.en-ir{display:none}.eh-dat{align-items:center;text-align:center}.eh-num{justify-content:center}}
@media (prefers-reduced-motion:reduce){.en-figura,.en-q{animation:none}.eh-barra em{transition:none}}
`;
const css = () => { if (!document.getElementById('en-css')) { const st = document.createElement('style'); st.id = 'en-css'; st.textContent = CSS; document.head.appendChild(st); } };
const datosYo = (nombre, town) => { const q = tusCualidades(), seed = `${nombre || ''} ${town || ''}`; return { q, seed, media: pelotariRating(q, seed, 0).ovr, val: (k) => rate99(q[k], seed, Q[k].k) }; };
const yoHtml = (nombre, D) => { const tu = tuPelotari(), eu = isEU();
  return `<section class="en-yo">${figuraYo(nombre)}<div class="en-datos"><span class="en-media"><b>${D.media}</b><small>${eu ? 'Batez.' : 'Media'}</small></span><span class="en-niv"><b>${esc(nombre)}</b><small>${eu ? 'Maila' : 'Nivel'} ${tu.n}</small><i><em style="width:${Math.round(100 * tu.en / Math.max(1, tu.falta))}%"></em></i></span></div></section>`; };
const montar = (html) => { cssPantalla(); css(); const r = lgPanel(html); r.firstElementChild.classList.add('pt-pant', 'en-card'); r.insertAdjacentHTML('afterbegin', `<i class="en-fondo" aria-hidden="true" style="background-image:url('${FONDO}')"></i>`); return r; };

/** La pantalla del entrenamiento. yo: { nombre, town }. Devuelve la cualidad elegida ('velocidad' | 'precision' |
 *  'agilidad' | 'fuerza') o null para volver. */
export function entrenoPanel({ nombre = 'Tú', town = '' } = {}) {
  return new Promise(res => {
    const eu = isEU(), L = eu ? 'eu' : 'es', quedan = entrenosHoy(), D = datosYo(nombre, town);
    const puntos = Array.from({ length: ENTRENOS_DIA }, (_, i) => `<em class="${i < quedan ? 'on' : ''}"></em>`).join('');
    const fila = (k) => { const t = Q[k][L], v = D.val(k), dondeEs = ENTRENOS[k].reto ? (eu ? 'frontoian' : 'en el frontón') : (eu ? 'gimnasioan' : 'en el gimnasio');
      return `<button type="button" class="en-q" data-q="${k}" style="--c:${Q[k].c}"${quedan ? '' : ' disabled'}><i class="en-ico">${ICO[k]}</i><span class="en-que"><b>${t[0]}</b><small><em>${t[2]}</em> · ${t[3]}</small></span>`
        + `<span class="en-val"><span><small>${t[1]}</small><b>${v}</b></span><i><em style="width:${pct(v)}%"></em></i></span><span class="en-ir">${quedan ? (eu ? 'Entrenatu' : 'Entrenar') : (eu ? 'Bihar' : 'Mañana')}</span></button>`; };
    const nota = quedan ? (eu ? `Gaur ${quedan} entrenamendu geratzen zaizkizu. Ariketa frontoian egiten da: zenbat eta hobeto, orduan eta gehiago igotzen da.` : `Hoy te quedan ${quedan} ${quedan === 1 ? 'entrenamiento' : 'entrenamientos'}. Los ejercicios se hacen en el frontón: cuanto mejor salgan, más sube.`)
      : (eu ? 'Gaur hiru aldiz entrenatu duzu: itzuli bihar. Partidak jokatuz ere igotzen zara.' : 'Hoy ya has entrenado tres veces: vuelve mañana. Jugando partidos también subes.');
    const r = montar(`${ptCabecera({ a: 'exit', atras: eu ? 'Itzuli' : 'Volver', notr: false, kicker: eu ? 'Zure pilotaria' : 'Tu pelotari', titulo: eu ? 'Entrenamendua' : 'Entrenamiento', der: `<span class="en-hoy"><i>${puntos}</i><small>${eu ? `${quedan} gaur` : `${quedan} hoy`}</small></span>` })}
      <div class="en">${yoHtml(nombre, D)}<section class="en-lista"><h3>${eu ? 'Aukeratu zer entrenatu' : 'Elige qué entrenas'}</h3>${ORDEN.map(fila).join('')}<p class="en-nota">${nota}</p></section></div>`);
    const fin = (v) => { removeEventListener('keydown', tecla, true); lgFuera(r); res(v); };
    const tecla = (e) => { if (e.key === 'Escape' && [...document.querySelectorAll('.lg-root:not(.out)')].at(-1) === r) { e.stopImmediatePropagation(); e.preventDefault(); fin(null); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => { const b = e.target.closest('[data-q],[data-a]'); if (!b || b.disabled) return; fin(b.dataset.q || null); });
  });
}

/** Lo que ha subido un entrenamiento: res = { q, antes, ahora, estrellas, quedan } (pelotariProgreso.js, entrena). */
export function entrenoHecho(res, { nombre = 'Tú', town = '' } = {}) {
  return new Promise(ok => {
    const eu = isEU(), L = eu ? 'eu' : 'es', k = res.q, t = Q[k][L], seed = `${nombre || ''} ${town || ''}`;
    const v0 = rate99(res.antes, seed, Q[k].k), v1 = rate99(res.ahora, seed, Q[k].k), D = datosYo(nombre, town);
    const estr = ENTRENOS[k].reto ? `<span class="eh-estr" aria-label="${res.estrellas} ${eu ? 'izar' : 'estrellas'}">${[0, 1, 2].map(i => ESTRELLA.replace('<svg', `<svg class="${i < res.estrellas ? 'on' : ''}"`)).join('')}</span>` : '';
    const sube = v1 - v0, quedanTxt = res.quedan ? (eu ? `Gaur ${res.quedan} geratzen zaizkizu.` : `Hoy te ${res.quedan === 1 ? 'queda' : 'quedan'} ${res.quedan}.`) : (eu ? 'Gaurkoz, nahikoa: itzuli bihar.' : 'Por hoy, suficiente: vuelve mañana.');
    const txt = sube > 0 ? (eu ? `${t[0]}: +${sube}. ${quedanTxt}` : `${t[0]}: +${sube}. ${quedanTxt}`) : (eu ? `Gutxi falta hurrengo puntura. ${quedanTxt}` : `Poco a poco: el siguiente punto, en camino. ${quedanTxt}`);
    const flecha = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
    const r = montar(`${ptCabecera({ a: 'ok', atras: eu ? 'Itzuli' : 'Volver', notr: false, kicker: eu ? 'Entrenamendua eginda' : 'Entrenamiento hecho', titulo: t[0] })}
      <div class="eh" style="--c:${Q[k].c}">${yoHtml(nombre, D)}<div class="eh-dat"><small><i class="en-ico">${ICO[k]}</i>${t[2]} · ${t[1]}</small>${estr}
        <div class="eh-num"><s>${v0}</s>${flecha}<b>${v1}</b>${sube > 0 ? `<u>+${sube}</u>` : ''}</div><i class="eh-barra"><em style="width:${pct(v0)}%"></em></i><p>${txt}</p>
        <button type="button" class="lg-btn go" data-a="ok">${eu ? 'Jarraitu' : 'Seguir'}</button></div></div>`);
    requestAnimationFrame(() => requestAnimationFrame(() => { const em = r.querySelector('.eh-barra em'); if (em) em.style.width = `${pct(v1)}%`; }));
    const fin = () => { removeEventListener('keydown', tecla, true); lgFuera(r); ok(); };
    const tecla = (e) => { if ((e.key === 'Escape' || e.key === 'Enter') && [...document.querySelectorAll('.lg-root:not(.out)')].at(-1) === r) { e.stopImmediatePropagation(); e.preventDefault(); fin(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => { if (e.target.closest('[data-a="ok"]')) fin(); });
  });
}
