// LOS DOS RÓTULOS GRANDES DE LA TELE: EL FINAL DEL PARTIDO Y LA CORTINILLA DE LA REPETICIÓN (29 dic 2026; el autor: «el rótulo de tanto y partido y lo que
// viene debajo cuando acaba el partido y ganamos… me parece muy flojo para lo que realmente es. Debería ser un poco más grande, con una animación mucho mejor.
// Al igual que tampoco me gusta mucho el efecto cortinilla para ver la repetición. Creo que debe tener mucho más motion graphics, mucho más animado, mucho más
// visual»). Hablan el mismo idioma: franjas inclinadas de mayor a menor con los colores del juego, la palabra a lo grande que entra letra a letra y se repite
// detrás en contorno, y todo se mueve mientras está. Solo transform y opacity, con piezas de un color liso, que el móvil las mueve sin volver a pintarlas.
// Lo miran tools/prueba-repe.mjs (las franjas) y tools/prueba-rotulos.mjs (que todo quepa y se lea)
import { esc } from '../util/html.js';

const letras = (t) => [...t].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('');
const COL = (c) => c === 'rojo' ? 'rojo' : 'azul';

/** El final. titulo: «¡Tanto y partido!»: la última palabra, la grande. gana y pierde: { nombre, tantos, col }; o, sin tanteo, frase («Con 5 coronas»).
 *  sobre: lo que canta el juez, si se canta. fiesta: el que gana es quien juega: con papelillos. dicho: la frase entera, para quien no ve la pantalla */
export function rotuloFinal({ titulo, gana, pierde, frase = '', sobre = '', fiesta = false, dicho = '' }) {
  const p = titulo.trim().split(' '), grande = p.pop(), antes = p.join(' '), el = document.createElement('div');
  el.className = `pel-fin ${COL(gana?.col)}${fiesta ? ' fiesta' : ''}`; el.setAttribute('role', 'status'); el.setAttribute('aria-label', dicho || titulo);
  // (el tanteo del que gana, como el marcador que pasa: los últimos tantos hasta el suyo)
  const n = +gana?.tantos || 0, de = Math.max(0, n - 6), tira = Array.from({ length: n - de + 1 }, (_, i) => `<u>${de + i}</u>`).join('');
  const largo = Math.max(...[gana?.nombre, pierde?.nombre, frase].map(t => (t || '').length));
  const fila = pierde ? `<span class="pf-n ${COL(gana.col)}"><b>${esc(gana.nombre)}</b></span><span class="pf-m"><s style="--k:${n - de}">${tira}</s></span><span class="pf-m p">${esc(pierde.tantos)}</span><span class="pf-n p ${COL(pierde.col)}"><b>${esc(pierde.nombre)}</b></span>`
    : frase ? `<span class="pf-n ${COL(gana?.col)}"><b>${esc(frase)}</b></span>` : '';
  // (los papelillos: cada uno, por su sitio y a su aire; siempre los mismos, repartidos)
  const papeles = fiesta ? Array.from({ length: 22 }, (_, i) => `<i style="--x:${((i * 37 + 11) % 100)};--d:${((i * 53) % 90) / 100}s;--v:${(2.3 + ((i * 29) % 13) / 10).toFixed(1)}s;--g:${(i % 2 ? 1 : -1) * (260 + (i * 71) % 420)}deg;--t:${0.7 + ((i * 17) % 7) / 10}"></i>`).join('') : '';
  el.innerHTML = `<div aria-hidden="true"><div class="pf-x"><i></i><i></i><i></i><i></i></div>${papeles ? `<div class="pf-pp">${papeles}</div>` : ''}
    <div class="pf-g"><div class="pf-ba"><i class="s1"></i><i class="s2"></i><div class="pf-eco"><b>${esc(`${grande} `.repeat(Math.ceil(64 / (grande.length + 1))))}</b></div><i class="s3"></i><i class="s4"></i></div>
    <h3 class="pf-t" style="--n:${grande.length}">${antes ? `<span class="pf-l1"><b>${esc(antes)}</b></span>` : ''}<span class="pf-l2">${letras(grande)}</span></h3>
    ${sobre ? `<div class="pf-s">«${esc(sobre)}»</div>` : ''}${fila ? `<div class="pf-r${pierde ? '' : ' solo'}" style="--n:${largo}">${fila}</div>` : ''}</div></div>`;
  return el;
}

/** La cortinilla: de ida, con la palabra («Repetición»); de vuelta al partido (sale), solo las franjas y la pelota, más corta */
export function cortinillaEl(sale, palabra = '') {
  const el = document.createElement('div'); el.className = 'pel-wipe' + (sale ? ' sale' : ''); el.setAttribute('aria-hidden', 'true');
  const eco = `${palabra} `.repeat(5);
  el.innerHTML = `<div class="pw-f">${[0, 1, 2, 3, 4, 5].map(i => `<i class="b${i + 1}" style="--i:${i}"></i>`).join('')}</div>
    <div class="pw-l"><i></i><i></i><i></i><i></i><i></i></div>
    ${sale || !palabra ? '' : `<div class="pw-e"><b>${esc(eco)}</b><b>${esc(eco)}</b><b>${esc(eco)}</b></div>`}
    <div class="pw-c"><span class="pw-o"></span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#f6f1e7"/><path d="M14 9C26 22 26 42 14 55M50 9C38 22 38 42 50 55" fill="none" stroke="#a8977a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2.4 3.6"/></svg>
    ${sale || !palabra ? '' : `<div class="pw-t" style="--n:${palabra.length}">${letras(palabra)}</div>`}</div>`;
  return el;
}

const DISPLAY = "var(--pel-display,'MZ Display','MZ Texto',sans-serif)", COND = "var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif";
export const cssRotulosTele = `
/* EL FINAL: --u, la medida de todo (una centésima del alto, sin pasarse del ancho); --c, el color de quien gana */
.pel-fin{--u:min(calc(1vh / var(--z,1)),calc(.6vw / var(--z,1)));--w:calc(1vw / var(--z,1));--c:#3f37e8;--c2:#2219a6;position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;color:#fff}
.pel-fin.rojo{--c:#e0147e;--c2:#97095a}
.pel-root.con-fin :is(.pel-top,.pel-com){visibility:hidden}.pel-root.paneled .pel-fin{visibility:hidden}
.pf-g{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*8);display:flex;flex-direction:column;align-items:center;transform:rotate(-4deg);animation:pf-vive 5.4s linear both;will-change:transform}
.pf-ba{position:absolute;left:-14%;right:-14%;top:calc(var(--u)*8.5);height:calc(var(--u)*24)}
.pf-ba>i{position:absolute;left:0;right:0;will-change:transform}
.pf-ba .s1{top:calc(var(--u)*-2.6);bottom:calc(var(--u)*-2.6);background:#12052a;animation:pf-izq .44s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s2{top:0;bottom:0;background:var(--c);animation:pf-der .46s .07s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s3{top:calc(var(--u)*-1.5);height:calc(var(--u)*1.1);background:#ffd36a;animation:pf-izq .5s .16s cubic-bezier(.16,1,.3,1) both}
.pf-ba .s4{bottom:calc(var(--u)*-1.5);height:calc(var(--u)*.7);background:#ff2bd6;animation:pf-der .5s .2s cubic-bezier(.16,1,.3,1) both}
.pf-eco{position:absolute;inset:0;overflow:hidden;display:flex;align-items:center;animation:pf-ve .3s .34s both}
.pf-eco b{font:italic 400 calc(var(--u)*25)/1 ${DISPLAY};text-transform:uppercase;white-space:nowrap;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.3);animation:pf-corre 14s linear both;will-change:transform}
.pf-t{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;font:italic 400 calc(var(--u)*10)/1 ${DISPLAY};text-transform:uppercase;white-space:nowrap}
.pf-l1{position:relative;z-index:1;display:block;margin:0 0 calc(var(--u)*-2.4) calc(var(--u)*-24);background:#ffd36a;color:#1a0b33;font-size:calc(var(--u)*7.6);padding:calc(var(--u)*.9) calc(var(--u)*3.2) calc(var(--u)*.5);transform:skewX(-14deg);animation:pf-l1 .4s .26s cubic-bezier(.16,1,.3,1) both}
.pf-l1 b{display:block;font-weight:400;transform:skewX(14deg)}
.pf-l2{--f:min(calc(var(--u)*33),calc(var(--w)*92 / (var(--n)*.56)));display:flex;height:calc(var(--u)*27.5);align-items:center;font-size:var(--f);line-height:1;text-shadow:0 .035em 0 var(--c2),.02em .07em 0 #12052a,.03em .1em 0 #12052a}
.pf-l2 i{display:block;font-style:inherit;animation:pf-letra .46s calc(.3s + var(--i)*.036s) cubic-bezier(.2,1.5,.4,1) both,pf-ola .7s calc(1.7s + var(--i)*.06s) ease-in-out 2;will-change:transform}
.pf-s{position:relative;margin-top:calc(var(--u)*2.6);font:italic 800 calc(var(--u)*4.4)/1 ${COND};color:#ffd36a;text-shadow:0 2px 0 #12052a;animation:pf-ve .3s .8s both}
.pf-r{--f:min(calc(var(--u)*6.4),calc(var(--w)*37 / (var(--n)*.5)));position:relative;display:flex;align-items:stretch;margin-top:calc(var(--u)*1.6);transform:skewX(-14deg);animation:pf-fila .46s .62s cubic-bezier(.16,1,.3,1) both;filter:drop-shadow(0 calc(var(--u)*1.2) calc(var(--u)*1.6) rgba(4,1,12,.45))}
.pf-s+.pf-r{margin-top:calc(var(--u)*1.4)}
.pf-n{display:flex;align-items:center;padding:0 calc(var(--u)*3);background:#2b21c4;font:800 var(--f)/1 ${COND};letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}
.pf-n.rojo{background:#c40f6d}.pf-n b{transform:skewX(14deg)}.pf-n.p{opacity:1}
.pf-m{overflow:hidden;height:calc(var(--u)*10);min-width:calc(var(--u)*12.5);display:block;text-align:center;background:#fff;color:#12052a;font:400 calc(var(--u)*8.4)/calc(var(--u)*10.6) ${DISPLAY};font-variant-numeric:tabular-nums}
.pf-m.p{background:#12052a;color:#fff}.pf-m s,.pf-m u{display:block;text-decoration:none;height:calc(var(--u)*10)}
.pf-m s{animation:pf-pasa .95s .72s cubic-bezier(.3,0,.1,1) both;will-change:transform}
/* (las franjas que cruzan la pantalla al entrar, de mayor a menor, y los papelillos) */
.pf-x{position:absolute;inset:-12% -30%;transform:skewX(-14deg)}
.pf-x i{position:absolute;top:0;bottom:0;left:0;background:var(--c);animation:pf-cruza .62s cubic-bezier(.5,.1,.5,.9) both;will-change:transform}
.pf-x i:nth-child(1){width:42%}.pf-x i:nth-child(2){width:16%;background:#8a2be2;animation-delay:.07s}.pf-x i:nth-child(3){width:8%;background:#ff2bd6;animation-delay:.13s}.pf-x i:nth-child(4){width:3%;background:#ffd36a;animation-delay:.18s}
.pf-pp{position:absolute;inset:0}
.pf-pp i{position:absolute;top:-6%;left:calc(var(--x)*1%);width:calc(var(--u)*2*var(--t));height:calc(var(--u)*3.4*var(--t));background:var(--c);opacity:0;animation:pf-cae var(--v) calc(.45s + var(--d)) cubic-bezier(.3,.2,.7,1) 2 both;will-change:transform}
.pf-pp i:nth-child(3n){background:#ffd36a}.pf-pp i:nth-child(3n+1){background:#fff}.pf-pp i:nth-child(5n){background:#ff2bd6}
.pel-fin.fuera .pf-g{animation:pf-sale .38s cubic-bezier(.7,0,.9,.5) both}.pel-fin.fuera .pf-pp{opacity:0;transition:opacity .3s}
@keyframes pf-vive{from{transform:rotate(-4deg) scale(.97)}to{transform:rotate(-4deg) scale(1.03)}}
@keyframes pf-sale{to{transform:rotate(-4deg) translateX(130%)}}
@keyframes pf-izq{from{transform:translateX(-104%)}}@keyframes pf-der{from{transform:translateX(104%)}}
@keyframes pf-ve{from{opacity:0}}@keyframes pf-corre{to{transform:translateX(-42%)}}
@keyframes pf-l1{from{opacity:0;transform:translateX(calc(var(--w)*-40)) skewX(-34deg)}}
@keyframes pf-letra{from{opacity:0;transform:translateY(70%) scale(1.7) rotate(9deg)}40%{opacity:1}}
@keyframes pf-ola{50%{transform:translateY(-7%) scale(1.05)}}
@keyframes pf-fila{from{opacity:0;transform:translateY(calc(var(--u)*9)) skewX(-34deg)}}
@keyframes pf-pasa{to{transform:translateY(calc(var(--k)*var(--u)*-10))}}
@keyframes pf-cruza{from{transform:translateX(calc(var(--w)*-90))}to{transform:translateX(calc(var(--w)*190))}}
@keyframes pf-cae{0%{opacity:0;transform:translateY(0) rotate(0)}8%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--w)*0 + 112vh / var(--z,1))) rotate(var(--g))}}
@media (max-aspect-ratio:1/1){.pel-fin{--u:calc(1.05vw / var(--z,1))}.pf-g{bottom:calc(27vh / var(--z,1))}
  .pf-l1{margin-left:calc(var(--u)*-26)}.pf-l2{height:calc(var(--f)*.9)}.pf-ba{height:calc(var(--u)*21)}
  .pf-r{--f:min(calc(var(--u)*7),calc(var(--w)*66 / (var(--n)*.5)));flex-wrap:wrap;width:calc(var(--w)*86);margin-top:calc(var(--u)*3)}.pf-r.solo{width:auto}
  .pf-n{order:0;flex:1 0 calc(100% - var(--u)*15);height:calc(var(--u)*11);box-sizing:border-box}.pf-m{flex:0 0 calc(var(--u)*15);height:calc(var(--u)*11)}.pf-m.p{order:2}.pf-n.p{order:1}}
/* LA CORTINILLA. Las franjas, de mayor a menor (24 dic 2026; el autor: «que de grande vayan a pequeños, esa animación»): cada una es una pieza y entra un
   poco después que la de delante; la última, una cola de rayas finas. Tapan toda la pantalla y se quedan (la palabra se lee); con .fuera, salen por el otro
   lado en el mismo orden. .sale: al revés, de derecha a izquierda. De pie o casi cuadrada la pantalla, menos inclinada: el pico de la esquina no cabe en la cola */
.pel-wipe{--d:1;--sk:-14deg;--w:calc(1vw / var(--z,1));--u:min(calc(1vh / var(--z,1)),calc(.62vw / var(--z,1)));position:absolute;inset:0;z-index:9;overflow:hidden;pointer-events:none;color:#fff}
.pel-wipe.sale{--d:-1}
@media (max-aspect-ratio:4/3){.pel-wipe{--sk:-8deg}}@media (max-aspect-ratio:1/1){.pel-wipe{--sk:-5deg;--u:calc(1.05vw / var(--z,1))}}
.pw-f{position:absolute;top:-12%;bottom:-12%;left:-30%;width:160%;transform:scaleX(var(--d)) skewX(var(--sk))}
.pw-f i{position:absolute;top:0;bottom:0;animation:pw-e .27s calc(var(--i)*.016s) cubic-bezier(.16,1,.3,1) both;will-change:transform}
.pw-f .b1{right:0;width:53.75%;background:#e0147e;z-index:6}.pw-f .b2{right:52.5%;width:13.125%;background:#8a2be2;z-index:5}.pw-f .b3{right:64.4%;width:8.725%;background:#3f37e8;z-index:4}
.pw-f .b4{right:72%;width:5.812%;background:#ff2bd6;z-index:3}.pw-f .b5{right:76.6%;width:4.338%;background:#ffd36a;z-index:2}
.pw-f .b6{right:80.9%;width:7.6%;background:linear-gradient(270deg,#e0147e 0 25%,#8a2be2 25% 45%,#3f37e8 45% 61.5%,#ff2bd6 61.5% 75%,#ffd36a 75% 86%,#8a2be2 86% 94%,transparent 94%)}
.pw-l i{position:absolute;left:0;height:2px;width:55%;background:rgba(255,255,255,.75);animation:pw-raya .7s cubic-bezier(.3,0,.5,1) infinite both;will-change:transform}
.pw-l i:nth-child(1){top:14%}.pw-l i:nth-child(2){top:27%;width:34%;animation-delay:.12s}.pw-l i:nth-child(3){top:71%;width:42%;animation-delay:.05s}.pw-l i:nth-child(4){top:83%;width:26%;animation-delay:.2s}.pw-l i:nth-child(5){top:92%;width:60%;animation-delay:.15s}
.pw-e{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-around;transform:rotate(-6deg) scale(1.16);animation:pf-ve .2s .16s both}
.pw-e b{font:italic 400 calc(var(--u)*33)/.95 ${DISPLAY};text-transform:uppercase;white-space:nowrap;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.34);animation:pw-corre 3s linear both;will-change:transform}
.pw-e b:nth-child(2){animation-direction:reverse}
.pw-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*2)}
.pw-c svg{width:calc(var(--u)*30);height:calc(var(--u)*30);flex:none;animation:pw-bola .42s cubic-bezier(.2,.9,.3,1.18) both;will-change:transform}
.pel-wipe.sale .pw-c svg{animation-duration:.32s}
.pw-o{position:absolute;left:50%;top:50%;width:calc(var(--u)*30);height:calc(var(--u)*30);margin:calc(var(--u)*-15) 0 0 calc(var(--u)*-15);box-sizing:border-box;border:calc(var(--u)*1.6) solid #fff;border-radius:50%;animation:pw-onda .5s .24s ease-out both;will-change:transform}
.pel-wipe:not(.sale) .pw-o{top:calc(50% - var(--u)*12)}
.pw-t{--f:min(calc(var(--u)*22),calc(var(--w)*88 / (var(--n)*.56)));display:flex;font:italic 400 var(--f)/1 ${DISPLAY};text-transform:uppercase;white-space:nowrap;text-shadow:0 .04em 0 #5a0b8f,.02em .08em 0 #12052a,.03em .11em 0 #12052a}
.pw-t i{display:block;font-style:inherit;animation:pw-letra .34s calc(.22s + var(--i)*.022s) cubic-bezier(.2,1.5,.4,1) both;will-change:transform}
.pel-wipe.fuera .pw-f i{animation:pw-s .34s calc(var(--i)*.026s) cubic-bezier(.6,0,.85,.4) both}
.pel-wipe.fuera :is(.pw-e,.pw-l){opacity:0;animation:none;transition:opacity .12s}
.pel-wipe.fuera .pw-c{animation:pw-cs .32s cubic-bezier(.7,0,.85,.4) both}
@keyframes pw-e{from{transform:translateX(calc(var(--w)*-170))}}@keyframes pw-s{to{transform:translateX(calc(var(--w)*170))}}
@keyframes pw-corre{from{transform:translateX(-4%)}to{transform:translateX(-26%)}}
@keyframes pw-raya{from{transform:translateX(calc(var(--d)*var(--w)*-70))}to{transform:translateX(calc(var(--d)*var(--w)*130))}}
@keyframes pw-bola{from{transform:translateX(calc(var(--d)*var(--w)*-90)) rotate(calc(var(--d)*-540deg)) scale(.7)}}
@keyframes pw-onda{from{opacity:.95;transform:scale(.5)}to{opacity:0;transform:scale(3.4)}}
@keyframes pw-letra{from{opacity:0;transform:translateY(60%) scale(1.5) rotate(8deg)}45%{opacity:1}}
@keyframes pw-cs{to{transform:translateX(calc(var(--d)*var(--w)*120))}}
@media (prefers-reduced-motion:reduce){.pel-wipe,.pf-x,.pf-pp,.pf-eco{display:none}.pel-fin *{animation:none!important}.pf-m s{transform:translateY(calc(var(--k)*var(--u)*-10))}}
`;
