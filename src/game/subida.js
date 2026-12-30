// SUBES DE CATEGORÍA (29 dic 2026; el autor: «conseguir que entre el manomanista, el de parejas y el 4 y medio nos den puntos para subir a segunda división. Y luego ya poder jugar la Gran
// Txapela de Navarra, San Fermín, La Blanca…»). La pantalla que lo cuenta, una sola vez, en cuanto pasa: tu carta, la categoría en grande y lo que se abre. A segunda, los campeonatos que te
// esperaban; a primera, las dos empresas del juego, y eliges con cuál. Las cuentas —cuándo se sube y qué abre cada una—, en circuito.js; quién la llama, townDeportes.js (cuentaSubida).
import { ABRE, EMPRESAS, categoriaDe, empresaDe, estadoCircuito, ficha, vista } from './circuito.js';
import { KINDS, encuadraFila, fondoDe } from './torneo.js';
import { tusCualidades } from './pelotariProgreso.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { cssPantalla } from '../ui/pantalla.js';
import { pelotariCard } from '../ui/sportCard.js';
import { figuraNuevo, colorNuevo } from '../pelota/estiloPelotari.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { sePuede, enchufa, imagenLogro } from '../pelota/compartir.js';
import { isEU, tr } from '../i18n.js';
import { ponEstilo } from '../ui/estilo.js';

const CSS = `
.lg-card.pt-pant.su-pant{padding:0}
.su{flex:1;min-height:0;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;justify-content:center;gap:clamp(20px,5vw,84px);width:min(1180px,100%);margin:0 auto;box-sizing:border-box;padding:clamp(12px,3.4vh,40px) max(clamp(18px,4vw,56px),env(safe-area-inset-right,0px)) clamp(12px,3.4vh,40px) max(clamp(18px,4vw,56px),env(safe-area-inset-left,0px))}
.su-carta{position:relative;animation:su-entra .6s cubic-bezier(.2,.9,.3,1.15) both}.su-carta::before{content:"";position:absolute;inset:-22%;z-index:-1;background:radial-gradient(closest-side,var(--su-h),transparent)}
.su-carta>.gx-card{--w:min(330px,calc((100vh / var(--z,1) - 60px) / 1.5))!important;margin:0}
.su-txt{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:clamp(7px,2vh,18px)}
.su-k{font:700 clamp(11px,1.7vh,14px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d6cdf0;animation:su-lado .4s ease-out .15s both}
.su h2{margin:0;font:400 clamp(24px,7.4vh,58px)/.95 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;color:#fff;text-wrap:balance}
.su h2 span,.su h2 em{display:block;animation:su-lado .45s cubic-bezier(.2,.9,.3,1) .22s both}.su h2 em{font-style:normal;font-size:1.72em;color:#ffc94d;animation-delay:.32s;overflow-wrap:break-word}
.su p{margin:0;max-width:54ch;font:500 clamp(13px,2.5vh,19px)/1.35 var(--f-body,'MZ Texto'),sans-serif;color:#e8e0ff;text-wrap:pretty;animation:su-lado .4s ease-out .42s both}
.su-abre{list-style:none;margin:0;padding:0;width:100%;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:clamp(6px,.9vw,14px)}
.su-abre li{position:relative;min-width:0;aspect-ratio:.72;display:flex;align-items:flex-end;border-radius:clamp(7px,1vw,12px);overflow:hidden;background:#241043 var(--foto) var(--fpos,50% 30%)/var(--fsz,cover) no-repeat;animation:su-sube .45s cubic-bezier(.2,.9,.3,1.1) calc(.5s + var(--i)*.07s) both}
.su-abre li::after{content:"";position:absolute;inset:45% 0 0;background:linear-gradient(transparent,rgba(14,5,30,.94) 72%)}
.su-abre b{position:relative;z-index:1;width:100%;padding:0 5px 7px;text-align:center;font:700 clamp(10.5px,1.9vh,15px)/1.08 var(--f-body,'MZ Texto'),sans-serif;color:#fff;text-wrap:balance;overflow-wrap:break-word}
.su-emp{width:100%;max-width:620px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1.4vw,18px)}
.su-em{min-width:0;min-height:52px;display:flex;align-items:center;gap:12px;margin:0;padding:clamp(8px,1.9vh,18px) 14px;border:0;border-radius:14px;background:color-mix(in srgb,var(--e) 34%,#1a0b2e);color:#fff;text-align:left;cursor:pointer;font:inherit;animation:su-sube .45s cubic-bezier(.2,.9,.3,1.1) calc(.5s + var(--i)*.1s) both}
.su-em:hover,.su-em:focus-visible{background:color-mix(in srgb,var(--e) 58%,#1a0b2e);outline:none}
.su-em i,.su-firma i{flex:none;display:grid;place-items:center;width:clamp(36px,8.4vh,60px);aspect-ratio:1;border-radius:50%;background:var(--e);color:#fff;font:400 clamp(18px,4.4vh,32px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:normal;text-shadow:0 1px 3px rgba(7,2,15,.6)}
.su-em span{min-width:0;display:flex;flex-direction:column;gap:3px}.su-em b{font:700 clamp(15px,3vh,22px)/1.1 var(--f-body,'MZ Texto'),sans-serif;overflow-wrap:break-word}.su-em small{font:500 clamp(12px,2vh,15px)/1.1 var(--f-body,'MZ Texto'),sans-serif;color:#e8e0ff}
.su-bot{display:flex;flex-wrap:wrap;align-items:center;gap:12px;animation:su-lado .4s ease-out .9s both}.su-bot .lg-btn{margin:0;width:auto;min-height:clamp(44px,7vh,56px);padding:0 clamp(24px,3vw,46px)}.su-bot .lg-btn[hidden]{display:none}
@media (orientation:portrait){.su{grid-template-columns:minmax(0,1fr);align-content:center;justify-items:center;gap:clamp(12px,2.6vh,28px)}.su-carta>.gx-card{--w:min(48vw,calc(30vh / var(--z,1) / 1.5))!important}.su-txt{width:100%;align-items:center;text-align:center;gap:clamp(8px,1.5vh,16px)}
  .su h2{font-size:clamp(22px,7vw,52px)}.su-abre{display:flex;flex-wrap:wrap;justify-content:center}.su-abre li{flex:0 0 calc((100% - 3 * clamp(6px,.9vw,14px)) / 4);aspect-ratio:.62}.su-abre.uno li{flex-basis:44%;aspect-ratio:1.2}.su-bot{justify-content:center}}
/* (en un móvil de pie bajo, la carta más pequeña: el botón se quedaba fuera) */
@media (orientation:portrait) and (max-height:700px){.su{gap:10px}.su-abre:not(.uno) li{aspect-ratio:.72}.su-carta>.gx-card{--w:calc(21vh / var(--z,1) / 1.5)!important}}
@media (max-width:420px){.su-emp{grid-template-columns:minmax(0,1fr)}}
/* (en los móviles más bajos, de cuatro en cuatro: solo los nombres: siete fotos en una fila no dejaban sitio ni para una palabra, y en dos filas no cabía el botón) */
@media (orientation:landscape) and (max-height:360px){.su-abre:not(.uno){grid-template-columns:repeat(4,minmax(0,1fr))}.su-abre:not(.uno) li{aspect-ratio:auto;min-height:32px;align-items:center;background:rgba(255,255,255,.1)}.su-abre:not(.uno) li::after{display:none}.su-abre:not(.uno) b{padding:3px 5px}}
@media (orientation:landscape){.su-abre.uno{width:auto}.su-abre.uno li{width:clamp(120px,26vh,240px);aspect-ratio:1.35}}
@keyframes su-entra{from{opacity:0;transform:translateY(26px) scale(.9)}}@keyframes su-lado{from{opacity:0;transform:translateX(-26px)}}@keyframes su-sube{from{opacity:0;transform:translateY(22px)}}
@media (prefers-reduced-motion:reduce){.su *,.su{animation:none!important}}`;
const css = () => { cssPantalla(); ponEstilo('sub-css', CSS); };

/** La cuenta de una subida: cat, 'segunda' o 'primera' (a elegir empresa; si se deja para luego, sigue esperando en El Circuito). Devuelve cuando se cierra */
export async function subidaPanel(cat, { lugar = '', sound = null } = {}) {
  css(); vista(cat); const eu = isEU(), L = eu ? 'eu' : 'es', E = estadoCircuito(nombreTuyo()), yo = nombreTuyo(), col = colorNuevo(), num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const carta = pelotariCard({ figura: figuraNuevo(col, yo, true), name: yo, town: lugar, side: col, role: 'Mano', w: 200, stats: tusCualidades(), lang: L, yo: true });
  const donde = `${num(E.pts)} ${eu ? 'puntu' : 'puntos'} · ${eu ? `${E.pos}. sailkapenean` : `${E.pos}.º del escalafón`}`;
  const abre = (c) => { const K = ABRE[c]; return `<ul class="su-abre${K.length === 1 ? ' uno' : ''}" style="--n:${K.length}">${K.map((k, i) => `<li data-f="${k}" style="--i:${i};${fondoDe(k)}"><b>${esc(tr(KINDS[k].name))}</b></li>`).join('')}</ul>`; };
  const pinta = (dentro) => { const r = lgPanel(`<div class="su" style="--su-h:${col === 'rojo' ? 'rgba(255,80,110,.34)' : 'rgba(90,160,255,.36)'}" data-notr><div class="su-carta">${carta}</div><div class="su-txt">${dentro}</div></div>`); r.firstElementChild.classList.add('pt-pant', 'su-pant');
    const F = [...r.querySelectorAll('.su-abre li')], ro = new ResizeObserver(() => encuadraFila(F, 'b')); for (const t of F) ro.observe(t); return r; };   // (el pelotari de cada foto, entero, mida lo que mida su bloque)
  const espera = (r) => new Promise(res => r.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; lgFuera(r); res(b.dataset.a); }));
  const comp = sePuede() ? `<button type="button" class="lg-btn su-comp" hidden data-comp>${eu ? 'Partekatu' : 'Compartir'}</button>` : '';
  const comparte = (r, arriba, titulo, dato) => enchufa(r.querySelector('[data-comp]'), () => imagenLogro({ arriba, titulo, dato, figura: figuraNuevo(col, yo, true), color: col }), `${titulo}. ${dato}`, 900);
  sound?.fanfare?.();
  if (cat === 'segunda') {
    const C = categoriaDe('segunda'), n = ABRE.segunda.length;
    const r = pinta(`<small class="su-k">${donde}</small><h2><span>${eu ? 'Mailaz igo zara' : '¡Subes a'}</span><em>${eu ? 'Bigarrena!' : 'Segunda!'}</em></h2>
      <p>${eu ? `Txapela bakoitzak ${num(C.vale)} puntu balio du orain, eta aurkariak gogorragoak dira. ${n} txapelketa berri dituzu:` : `Ahora cada txapela vale ${num(C.vale)} puntos y los rivales aprietan más. Y se te abren ${n} campeonatos:`}</p>${abre('segunda')}
      <div class="su-bot"><button type="button" class="lg-btn go" data-a="ok">${eu ? 'Jarraitu' : 'Seguir'}</button>${comp}</div>`);
    comparte(r, eu ? 'Mailaz igo naiz' : 'Subo de categoría', eu ? 'Bigarren maila' : 'Segunda', donde); await espera(r); return 'segunda';
  }
  const act = await espera(pinta(`<small class="su-k">${donde}</small><h2><span>${eu ? 'Bi enpresak nahi zaituzte' : 'Dos empresas te quieren en'}</span><em>${eu ? 'Lehen mailan' : 'Primera'}</em></h2>
    <p>${eu ? 'Aukeratu norekin jokatu nahi duzun: txapelketa berberak dira bietan.' : 'Elige con cuál quieres jugar: los campeonatos son los mismos con las dos.'}</p>
    <div class="su-emp">${EMPRESAS.map((x, i) => `<button type="button" class="su-em" data-a="ficha:${x.id}" style="--e:${x.color};--i:${i}"><i aria-hidden="true">${x.letra}</i><span><b>${esc(x.nombre)}</b><small>${esc(x.de)}</small></span></button>`).join('')}</div>
    <div class="su-bot"><button type="button" class="lg-btn" data-a="luego">${eu ? 'Orain ez' : 'Ahora no'}</button></div>`));
  if (!act.startsWith('ficha:')) return '';
  ficha(act.slice(6)); const M = empresaDe(act.slice(6)), P = categoriaDe('primera'); sound?.fanfare?.();
  const r = pinta(`<small class="su-k">${eu ? `${esc(M.nombre)}rekin sinatu duzu` : `Fichas por ${esc(M.nombre)}`}</small><h2><span>${eu ? 'Orain' : 'Ya eres de'}</span><em>${eu ? 'Lehen mailan' : 'Primera'}</em></h2>
    <p>${eu ? `Txapela bakoitzak ${num(P.vale)} puntu balio du. Eta sailkapeneko lehen zortzien artean sartzen bazara, handiena:` : `Cada txapela vale ya ${num(P.vale)} puntos. Y si te metes entre los ocho primeros del escalafón, la más grande:`}</p>${abre('primera')}
    <div class="su-bot"><button type="button" class="lg-btn go" data-a="ok">${eu ? 'Jarraitu' : 'Seguir'}</button>${comp}</div>`);
  comparte(r, eu ? 'Sinatu dut' : 'He fichado', M.nombre, eu ? 'Lehen mailan jokatzen dut' : 'Ya juego en primera'); await espera(r); return 'primera';
}
