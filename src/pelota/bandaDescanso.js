// LA BANDA DEL DESCANSO (29 dic 2026; el autor: «No me gusta el bloque de pedir descanso y una vez que pides el descanso, cómo está compuesto ese diseño»). Eran cuatro
// cosas sueltas y seguidas: la pantalla en negro con una caja morada, esa misma caja encima de las caras, el botillero de espaldas llegando andando y, a los dos segundos, otro
// plano con otra caja. Ahora es una sola composición de principio a fin: arriba, el marcador —ahí se ve cómo recuperáis la energía—; en medio, los dos hablando; y abajo,
// de lado a lado y sin marcos, esta banda: a la izquierda, en el azul de los descansos, «Descanso» y los que te quedan; a la derecha, lo que te dice tu botillero (la
// ventana de G.ui.dialog, que se viste con estas mismas medidas: game/fronton.js, placaCharla) o, si nadie habla, qué se está haciendo. Lo vigila tools/prueba-descanso.mjs
import { trazo } from '../ui/iconosTrazo.js';
import { ponEstilo } from '../ui/estilo.js';

// (descIn: aparece en su sitio. Con la entrada de las demás ventanas, que van centradas, salía media pantalla a la izquierda, encima del bloque azul, y saltaba)
// (zoom:1 — en pantallas grandes, style.css agranda un 20 % lo de dentro de las ventanas, html.tele, y la foto se salía de su sitio y pisaba el texto: aquí las medidas ya
// crecen solas con la pantalla)
// (UNA SOLA PIEZA —30 dic 2026; el autor, con su captura del iPhone: «el botillero cuando habla es como si fuera un pegote… la barra de abajo no coinciden las líneas»—: eran
// tres bloques con su corte inclinado cada uno, y la foto y la charla acababan donde empieza la raya de inicio del iPhone, así que quedaban recortadas dentro de la barra, con su
// sombra y una franja vacía debajo. Ahora hay un solo fondo, el de la banda: el azul del descanso se funde en el oscuro por detrás del botillero, sin un canto; él llega hasta el
// borde de abajo de la pantalla, y la charla, encima, no pinta nada suyo. Lo que se respeta de la zona de la raya es solo el texto. Las medidas, en body y no en la raíz: con
// «letras grandes» cambia --db-h en body, y lo que sale de ella —--db-a— tiene que echarse ahí la cuenta)
const CSS = `
body{--db-h:clamp(100px,21vh,190px);--db-s:env(safe-area-inset-bottom,0px);--db-a:calc(var(--db-h) + var(--db-s));--db-i:max(20px,env(safe-area-inset-left,0px));--db-w:calc(var(--db-i) + clamp(178px,21vw,320px));--db-f:calc(var(--db-a)*.98)}
.desc-banda{position:fixed;left:0;right:0;bottom:0;z-index:30000;box-sizing:border-box;height:var(--db-a);padding-bottom:var(--db-s);display:flex;align-items:stretch;color:#fff;pointer-events:none;isolation:isolate}
.desc-banda::before{content:'';position:absolute;z-index:-1;inset:-30px 0 0;background:linear-gradient(90deg,#0b73b4 calc(var(--db-w)*.5),#0c5c9a calc(var(--db-w) + var(--db-f)*.1),#103a72 calc(var(--db-w) + var(--db-f)*.5),#141a50 calc(var(--db-w) + var(--db-f)*.85),#120733 calc(var(--db-w) + var(--db-f)*1.3));-webkit-mask:linear-gradient(transparent,rgba(0,0,0,.5) 13px,#000 32px);mask:linear-gradient(transparent,rgba(0,0,0,.5) 13px,#000 32px)}
.desc-banda[hidden]{display:none}
.db-t{flex:none;box-sizing:border-box;width:var(--db-w);padding:0 10px 0 var(--db-i);display:grid;grid-template-columns:auto minmax(0,1fr);align-content:center;align-items:center;column-gap:10px}
.db-t svg{width:clamp(24px,2.5vw,36px);height:clamp(24px,2.5vw,36px)}
.db-t b{font:400 clamp(25px,2.75vw,42px)/1 var(--f-display,'MZ Display'),sans-serif;font-style:italic;text-transform:uppercase;letter-spacing:0}
.db-t small{grid-column:1/-1;margin-top:5px;font:600 clamp(13px,1.25vw,20px)/1.2 var(--f-ui,'MZ Texto'),sans-serif;color:#fff}
.db-t small:empty{display:none}
.db-x{align-self:center;margin:0;padding:0 24px;max-width:62ch;font:600 clamp(15px,1.45vw,21px)/1.35 var(--f-ui,'MZ Texto'),sans-serif}
.db-x:empty{display:none}
.db-r{position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#58c4ff 60%,rgba(88,196,255,0));transform-origin:0 50%}
html:root #dialog#dialog.bot.desc{position:fixed;left:var(--db-w);right:0;bottom:0;transform:none;width:auto;min-width:0;max-width:none;height:var(--db-a);min-height:0;--bf:var(--db-f);padding:0 max(24px,env(safe-area-inset-right,0px)) var(--db-s) calc(var(--bf) + 16px);display:flex;align-items:center;overflow:visible;background:none!important;animation:descIn .2s}
@keyframes descIn{from{opacity:0}}
html:root #dialog.bot.desc>*{zoom:1}
html:root #dialog.bot.desc .body{flex:1 1 auto;min-width:0;max-width:none}
html:root #dialog.bot.desc h3{font-size:clamp(11px,1.1vw,17px)}
html:root #dialog.bot.desc h4{margin:2px 0 0;font:400 clamp(18px,2.1vw,36px)/1.1 var(--f-display,'MZ Display'),sans-serif;font-style:italic;text-transform:uppercase;color:#fff}
html:root #dialog.bot.desc p{margin-top:3px;font-size:clamp(14px,1.55vw,26px);line-height:1.3;max-width:68ch}
html:root #dialog.bot.desc .next{position:absolute;right:max(24px,env(safe-area-inset-right,0px));bottom:calc(100% + 12px);margin:0;padding:8px 14px;border-radius:999px;background:rgba(18,7,51,.86);color:#fff;font-size:clamp(12px,.95vw,16px)}
body.textos-grandes{--db-h:clamp(124px,22vh,212px)}body.textos-grandes .db-x{font-size:clamp(18px,1.7vw,24px)}html:root body.textos-grandes #dialog.bot.desc p{font-size:clamp(16px,1.75vw,29px)}
@media (max-aspect-ratio:1/1){
body{--db-h:150px;--db-f:132px}body.textos-grandes{--db-h:184px}
.desc-banda{flex-direction:column;height:calc(var(--db-a) + 46px)}
.desc-banda::before{background:linear-gradient(#0b73b4 62px,#0d528f 92px,#113169 128px,#131650 164px,#120733 100%)}
.db-t{width:auto;height:46px;padding:0 18px;grid-template-columns:auto auto minmax(0,1fr)}.db-t b{font-size:23px}.db-t svg{width:22px;height:22px}.db-t small{grid-column:3;justify-self:end;margin:0;font-size:14px}
.db-x{align-self:stretch;flex:1;display:flex;align-items:center;padding:0 18px}
html:root #dialog#dialog.bot.desc{left:0;padding:0 16px var(--db-s) calc(var(--bf) + 8px)}
html:root #dialog.bot.desc .next{right:16px;bottom:calc(100% + 58px)}
}`;

/** La banda: entra({ tit, sub, txt }), dice(txt), resta(k: de 1 a 0, lo que queda; null, sin raya), tapa(on: mientras hay otra ventana delante) y quita() */
export function bandaDescanso() {
  ponEstilo('desc-banda-css', CSS);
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
