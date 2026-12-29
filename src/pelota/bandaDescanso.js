// LA BANDA DEL DESCANSO (29 dic 2026; el autor: «No me gusta el bloque de pedir descanso y una vez que pides el descanso, cómo está compuesto ese diseño»). Eran cuatro
// cosas sueltas y seguidas: la pantalla en negro con una caja morada, esa misma caja encima de las caras, el botillero de espaldas llegando andando y, a los dos segundos, otro
// plano con otra caja. Ahora es una sola composición de principio a fin: arriba, el marcador —ahí se ve cómo recuperáis la energía—; en medio, los dos hablando; y abajo,
// de lado a lado y sin marcos, esta banda: a la izquierda, en el azul de los descansos, «Descanso» y los que te quedan; a la derecha, lo que te dice tu botillero (la
// ventana de G.ui.dialog, que se viste con estas mismas medidas: game/fronton.js, placaCharla) o, si nadie habla, qué se está haciendo. Lo vigila tools/prueba-descanso.mjs
import { trazo } from '../ui/iconosTrazo.js';

// (descIn: aparece en su sitio. Con la entrada de las demás ventanas, que van centradas, salía media pantalla a la izquierda, encima del bloque azul, y saltaba)
// (zoom:1 — en pantallas grandes, style.css agranda un 20 % lo de dentro de las ventanas, html.tele, y la foto se salía de su sitio y pisaba el texto: aquí las medidas ya
// crecen solas con la pantalla)
// (la foto, en su bloque inclinado —game/fronton.js, estiloBotillero—, tan ancho como alta es la banda y con el mismo corte, --bi, que el bloque azul de al lado)
const CSS = `
:root{--db-h:clamp(96px,20.5vh,190px);--db-w:clamp(196px,24vw,340px)}
.desc-banda{position:fixed;left:0;right:0;bottom:0;z-index:30000;box-sizing:border-box;height:calc(var(--db-h) + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);display:flex;align-items:stretch;background:rgba(12,5,30,.95);color:#fff;pointer-events:none}
.desc-banda[hidden]{display:none}
.db-t{flex:none;box-sizing:border-box;width:var(--db-w);padding:0 30px 0 max(20px,env(safe-area-inset-left));margin-bottom:calc(0px - env(safe-area-inset-bottom));display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;align-items:center;column-gap:10px;background:#0b73b4;clip-path:polygon(0 0,100% 0,calc(100% - 24px) 100%,0 100%)}
.db-t svg{width:clamp(24px,2.5vw,36px);height:clamp(24px,2.5vw,36px)}
.db-t b{font:400 clamp(25px,2.75vw,42px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:italic;text-transform:uppercase;letter-spacing:0}
.db-t small{grid-column:1/-1;margin-top:5px;font:600 clamp(13px,1.25vw,20px)/1.2 var(--f-ui,'MZ Texto'),sans-serif;color:#fff}
.db-t small:empty{display:none}
.db-x{align-self:center;margin:0;padding:0 24px;max-width:62ch;font:600 clamp(15px,1.45vw,21px)/1.35 var(--f-ui,'MZ Texto'),sans-serif}
.db-x:empty{display:none}
.db-r{position:absolute;left:0;right:0;top:0;height:3px;background:#58c4ff;transform-origin:0 50%}
html:root #dialog.bot.desc{position:fixed;left:calc(var(--db-w) - 16px);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);transform:none;width:auto;min-width:0;max-width:none;height:var(--db-h);min-height:0;--bi:24px;--bf:calc(var(--db-h)*.82 + 24px);padding:0 24px 0 calc(var(--bf) + 14px);display:flex;align-items:center;overflow:visible;background:none!important;border:0!important;box-shadow:none!important;animation:descIn .2s}
@keyframes descIn{from{opacity:0}}
html:root #dialog.bot.desc>*{zoom:1}
html:root #dialog.bot.desc .body{flex:1 1 auto;min-width:0;max-width:none}
html:root #dialog.bot.desc h3{font-size:clamp(11px,1.1vw,17px)}
html:root #dialog.bot.desc h4{margin:2px 0 0;font:400 clamp(18px,2.1vw,36px)/1.1 var(--f-display,'MZ Display'),sans-serif;font-style:italic;text-transform:uppercase;color:#fff}
html:root #dialog.bot.desc p{margin-top:3px;font-size:clamp(14px,1.55vw,26px);line-height:1.3;max-width:68ch}
html:root #dialog.bot.desc .next{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:calc(100% + 8px);margin:0;padding:6px 10px;border-radius:6px;background:rgba(12,5,30,.8);color:#fff;font-size:clamp(11px,.9vw,14px)}
body.textos-grandes{--db-h:clamp(124px,22vh,212px)}body.textos-grandes .db-x{font-size:clamp(18px,1.7vw,24px)}html:root body.textos-grandes #dialog.bot.desc p{font-size:clamp(16px,1.75vw,29px)}
body.alto-contraste .desc-banda{background:#1d0a45}
@media (max-aspect-ratio:1/1){
:root{--db-h:150px}body.textos-grandes{--db-h:176px}
.desc-banda{flex-direction:column;height:calc(var(--db-h) + 46px + env(safe-area-inset-bottom))}
.db-t{width:auto;height:46px;margin:0;padding:0 18px;grid-template-columns:auto auto minmax(0,1fr);clip-path:none}.db-t b{font-size:23px}.db-t svg{width:22px;height:22px}.db-t small{grid-column:3;justify-self:end;margin:0;font-size:14px}
.db-x{align-self:stretch;flex:1;display:flex;align-items:center;padding:0 18px}
html:root #dialog.bot.desc{left:0;--bf:116px;padding:0 14px 0 calc(var(--bf) + 10px)}
html:root #dialog.bot.desc .next{bottom:calc(100% + 54px)}
}`;

/** La banda: entra({ tit, sub, txt }), dice(txt), resta(k: de 1 a 0, lo que queda; null, sin raya), tapa(on: mientras hay otra ventana delante) y quita() */
export function bandaDescanso() {
  if (!document.getElementById('desc-banda-css')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'desc-banda-css', textContent: CSS }));
  const el = document.createElement('div'); el.className = 'desc-banda'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="db-t">${trazo('descanso')}<b></b><small></small></div><p class="db-x"></p><i class="db-r" hidden></i>`;
  const q = (s) => el.querySelector(s); let r0 = null;
  return {
    el,
    entra({ tit = '', sub = '', txt = '' }) { q('b').textContent = tit; q('small').textContent = sub; q('.db-x').textContent = txt; document.body.appendChild(el); },
    dice(txt) { q('.db-x').textContent = txt || ''; },
    resta(k) { const v = k == null ? null : Math.round(Math.max(0, Math.min(1, k)) * 200) / 200; if (v === r0) return; r0 = v; const r = q('.db-r'); r.hidden = v == null; if (v != null) r.style.transform = `scaleX(${v})`; },
    tapa(on) { if (el.hidden !== !!on) el.hidden = !!on; },
    quita() { el.remove(); },
  };
}
