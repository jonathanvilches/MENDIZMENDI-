// LOS DOS RÓTULOS GRANDES DE LA TELE: EL FINAL DEL PARTIDO Y LA CORTINILLA DE LA REPETICIÓN (29 dic 2026; el autor: «el rótulo de tanto y partido y lo que
// viene debajo cuando acaba el partido y ganamos… me parece muy flojo para lo que realmente es. Debería ser un poco más grande, con una animación mucho mejor.
// Al igual que tampoco me gusta mucho el efecto cortinilla para ver la repetición. Creo que debe tener mucho más motion graphics, mucho más animado, mucho más
// visual»). Hablan el mismo idioma: los colores del juego fundidos unos en otros, la palabra a lo grande y todo en movimiento mientras está. Solo transform y opacity,
// que el móvil las mueve sin volver a pintarlas.
// (CADA PALABRA, DE UNA PIEZA Y CON SITIO —30 dic 2026; el autor, con su captura del iPhone: «las palabras se entrecortan y el efecto no está bien»—: cada letra se movía
// por su cuenta, y en Safari lo que se mueve es una capa que se recorta a su caja: la letra es cursiva, se sale por la derecha, y a la D, la O y la ! les faltaba un trozo;
// y detrás pasaba la misma palabra en contorno, que los bordes de la pantalla partían. Ahora la palabra entera es una sola capa con aire alrededor —--aire— y entra
// de una vez, suave; detrás, en vez de palabras, luz. Y las franjas, sin rayas ni cantos: un color se funde en el siguiente)
// Lo miran tools/prueba-repe.mjs (las franjas) y tools/prueba-rotulos.mjs (que todo quepa y se lea, y que ninguna letra se salga de la capa que la mueve)
import { esc } from '../util/html.js';

const COL = (c) => c === 'rojo' ? 'rojo' : 'azul';

/** El final. titulo: «¡Tanto y partido!»: la última palabra, la grande. gana y pierde: { nombre, tantos, col }; o, sin tanteo, frase («Con 5 coronas»).
 *  sobre: lo que canta el juez, si se canta. fiesta: el que gana es quien juega: con papelillos. dicho: la frase entera, para quien no ve la pantalla */
export function rotuloFinal({ titulo, gana, pierde, frase = '', sobre = '', fiesta = false, dicho = '' }) {
  const p = titulo.trim().split(' '), grande = p.pop(), antes = p.join(' '), el = document.createElement('div');
  el.className = `pel-fin ${COL(gana?.col)}${fiesta ? ' fiesta' : ''}`; el.setAttribute('role', 'status'); el.setAttribute('aria-label', dicho || titulo);
  // (el tanteo del que gana, como el marcador que pasa: los últimos tantos hasta el suyo)
  const n = +gana?.tantos || 0, de = Math.max(0, n - 6), tira = Array.from({ length: n - de + 1 }, (_, i) => `<u>${de + i}</u>`).join('');
  const largo = Math.max(...[gana?.nombre, pierde?.nombre, frase].map(t => (t || '').length));
  const fila = pierde ? `<span class="pf-n"><b>${esc(gana.nombre)}</b></span><span class="pf-m ${COL(gana.col)}"><s style="--k:${n - de}">${tira}</s></span><span class="pf-m ${COL(pierde.col)}">${esc(pierde.tantos)}</span><span class="pf-n p"><b>${esc(pierde.nombre)}</b></span>`
    : frase ? `<span class="pf-n"><b>${esc(frase)}</b></span>` : '';
  // (los papelillos: cada uno, por su sitio y a su aire; siempre los mismos, repartidos)
  const papeles = fiesta ? Array.from({ length: 22 }, (_, i) => `<i style="--x:${((i * 37 + 11) % 100)};--d:${((i * 53) % 90) / 100}s;--v:${(2.3 + ((i * 29) % 13) / 10).toFixed(1)}s;--g:${(i % 2 ? 1 : -1) * (260 + (i * 71) % 420)}deg;--t:${0.7 + ((i * 17) % 7) / 10}"></i>`).join('') : '';
  el.innerHTML = `<div aria-hidden="true"><div class="pf-x"><i></i><i></i><i></i></div>${papeles ? `<div class="pf-pp">${papeles}</div>` : ''}
    <div class="pf-g"><div class="pf-ba"><i class="s1"></i><i class="s2"></i></div>
    <h3 class="pf-t" style="--n:${grande.length}">${antes ? `<span class="pf-l1">${esc(antes)}</span>` : ''}<span class="pf-l2">${esc(grande)}</span></h3>
    ${sobre ? `<div class="pf-s">«${esc(sobre)}»</div>` : ''}${fila ? `<div class="pf-r${pierde ? ` ${COL(gana.col)}` : ' solo'}" style="--n:${largo}">${fila}</div>` : ''}</div></div>`;
  return el;
}

/** La cortinilla: de ida, con la palabra («Repetición»); de vuelta al partido (sale), solo las franjas y la pelota, más corta */
export function cortinillaEl(sale, palabra = '') {
  const el = document.createElement('div'); el.className = 'pel-wipe' + (sale ? ' sale' : ''); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="pw-f">${[0, 1, 2, 3, 4, 5].map(i => `<i class="b${i + 1}"></i>`).join('')}</div>
    <div class="pw-l"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="pw-c"><span class="pw-o"></span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#f6f1e7"/><path d="M14 9C26 22 26 42 14 55M50 9C38 22 38 42 50 55" fill="none" stroke="#a8977a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2.4 3.6"/></svg>
    ${sale || !palabra ? '' : `<div class="pw-t" style="--n:${palabra.length}">${esc(palabra)}</div>`}</div>`;
  return el;
}

const DISPLAY = "var(--pel-display,'MZ Display','MZ Texto',sans-serif)", COND = "var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif";
export const cssRotulosTele = `
/* EL FINAL: --u, la medida de todo (una centésima del alto, sin pasarse del ancho); --c, el color de quien gana; --aire, lo que se deja alrededor de cada palabra que se mueve */
.pel-fin{--u:min(calc(1vh / var(--z,1)),calc(.6vw / var(--z,1)));--w:calc(1vw / var(--z,1));--c:#4a3df0;--c2:#2a1bb0;position:absolute;inset:0;z-index:8;overflow:hidden;pointer-events:none;color:#fff}
.pel-fin.rojo{--c:#e0147e;--c2:#8f0c62}
.pel-root.con-fin :is(.pel-top,.pel-com){visibility:hidden}.pel-root.paneled .pel-fin{visibility:hidden}
.pf-g{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*8);display:flex;flex-direction:column;align-items:center}
/* (la banda: el color de quien gana, que sale de la oscuridad por los lados, por arriba y por abajo; y una luz ancha que la recorre despacio) */
.pf-ba{position:absolute;left:0;right:0;top:calc(var(--u)*-7);bottom:calc(var(--u)*-13);overflow:hidden;animation:pf-ve .5s ease-out both;-webkit-mask:linear-gradient(transparent,#000 26%,#000 70%,transparent);mask:linear-gradient(transparent,#000 26%,#000 70%,transparent)}
.pf-ba i{position:absolute;top:0;bottom:0}
.pf-ba .s1{left:0;right:0;background:linear-gradient(90deg,rgba(18,7,51,.5),var(--c2) 22%,var(--c) 50%,var(--c2) 78%,rgba(18,7,51,.5));animation:pf-abre .8s cubic-bezier(.16,1,.3,1) both;will-change:transform}
.pf-ba .s2{left:-60%;width:60%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.05) 25%,rgba(255,255,255,.2) 50%,rgba(255,255,255,.05) 75%,transparent);animation:pf-luz 2.6s .5s cubic-bezier(.4,0,.6,1) 2 both;will-change:transform}
.pf-t{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;font:italic 400 calc(var(--u)*10)/1 ${DISPLAY};text-transform:uppercase;white-space:nowrap}
.pf-l1,.pf-l2,.pw-t{--aire:.34em;display:block;padding:.2em var(--aire);margin:-.2em calc(var(--aire)*-1);will-change:transform}
.pf-l1{color:#ffd36a;font-size:calc(var(--u)*8.6);text-shadow:0 .03em .1em rgba(12,3,36,.7);animation:pf-sube .7s .16s cubic-bezier(.16,1,.3,1) both}
.pf-l2{font-size:min(calc(var(--u)*31),calc(var(--w)*88 / (var(--n)*.56)));line-height:.86;text-shadow:0 .03em .09em rgba(12,3,36,.6);animation:pf-crece .9s .24s cubic-bezier(.16,1,.3,1) both}
.pf-s{position:relative;margin-top:calc(var(--u)*1.6);font:italic 800 calc(var(--u)*4.4)/1 ${COND};color:#ffd36a;text-shadow:0 1px 6px rgba(12,3,36,.8);animation:pf-ve .5s .8s both}
/* (el tanteo, de una pieza: el color de cada pelotari en su lado, fundido en el oscuro del centro, donde van las dos cifras, cada una del suyo) */
.pf-r{--f:min(calc(var(--u)*6.2),calc(var(--w)*33 / (var(--n)*.5)));--a:#3528a8;--b:#8b105f;position:relative;box-sizing:border-box;max-width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr);align-items:center;margin-top:calc(var(--u)*2.4);animation:pf-sube .8s .5s cubic-bezier(.16,1,.3,1) both;
  background:linear-gradient(90deg,transparent,var(--a) 14%,var(--a) 24%,#120733 42%,#120733 58%,var(--b) 76%,var(--b) 86%,transparent)}
.pf-r.rojo{--a:#8b105f;--b:#3528a8}.pf-r.solo{grid-template-columns:auto;background:linear-gradient(90deg,transparent,rgba(18,7,51,.86) 18%,rgba(18,7,51,.86) 82%,transparent)}
.pf-n{padding:0 calc(var(--u)*2.4) 0 calc(var(--u)*7);text-align:right;font:800 var(--f)/1.1 ${COND};letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}.pf-n b{font-weight:inherit}
.pf-n.p{padding:0 calc(var(--u)*7) 0 calc(var(--u)*2.4);text-align:left}.pf-r.solo .pf-n{padding:calc(var(--u)*2.2) calc(var(--u)*12)}
.pf-m{--f:calc(var(--u)*8.6);overflow:hidden;height:calc(var(--u)*10.6);min-width:calc(var(--u)*11);display:block;text-align:center;font:italic 400 var(--f)/calc(var(--u)*11) ${DISPLAY};font-variant-numeric:tabular-nums;color:#9db9ff}.pf-m.rojo{color:#ff9acb}
.pf-m s,.pf-m u{display:block;text-decoration:none;height:calc(var(--u)*10.6)}
.pf-m s{animation:pf-pasa 1.1s .7s cubic-bezier(.3,0,.1,1) both;will-change:transform}
/* (al entrar, tres luces anchas cruzan la pantalla, de mayor a menor; y los papelillos) */
.pf-x{position:absolute;inset:-6% 0}
.pf-x i{position:absolute;top:0;bottom:0;left:0;width:70%;background:linear-gradient(90deg,transparent,var(--c) 50%,transparent);animation:pf-cruza 1s cubic-bezier(.45,.05,.4,1) both;will-change:transform}
.pf-x i:nth-child(2){width:42%;background:linear-gradient(90deg,transparent,#8a2be2 50%,transparent);animation-delay:.09s}.pf-x i:nth-child(3){width:20%;background:linear-gradient(90deg,transparent,#ffd36a 50%,transparent);animation-delay:.18s}
.pf-pp{position:absolute;inset:0}
.pf-pp i{position:absolute;top:-6%;left:calc(var(--x)*1%);width:calc(var(--u)*2*var(--t));height:calc(var(--u)*3.4*var(--t));background:var(--c);opacity:0;animation:pf-cae var(--v) calc(.45s + var(--d)) cubic-bezier(.3,.2,.7,1) 2 both;will-change:transform}
.pf-pp i:nth-child(3n){background:#ffd36a}.pf-pp i:nth-child(3n+1){background:#fff}.pf-pp i:nth-child(5n){background:#ff2bd6}
.pel-fin.fuera{opacity:0;transition:opacity .38s ease-in}
@keyframes pf-ve{from{opacity:0}}@keyframes pf-abre{from{transform:scaleX(.2)}}@keyframes pf-luz{to{transform:translateX(calc(var(--w)*170))}}
@keyframes pf-sube{from{opacity:0;transform:translateY(calc(var(--u)*6))}}@keyframes pf-crece{from{opacity:0;transform:scale(1.22)}}
@keyframes pf-pasa{to{transform:translateY(calc(var(--k)*var(--u)*-10.6))}}
@keyframes pf-cruza{from{transform:translateX(calc(var(--w)*-75))}to{transform:translateX(calc(var(--w)*110))}}
@keyframes pf-cae{0%{opacity:0;transform:translateY(0) rotate(0)}8%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--w)*0 + 112vh / var(--z,1))) rotate(var(--g))}}
@media (max-aspect-ratio:1/1){.pel-fin{--u:calc(1.05vw / var(--z,1))}.pf-g{bottom:calc(27vh / var(--z,1))}.pf-ba{top:calc(var(--u)*-14);bottom:calc(var(--u)*-18)}.pf-n{padding-left:calc(var(--u)*4)}.pf-n.p{padding-right:calc(var(--u)*4)}.pf-r{width:100%;--f:min(calc(var(--u)*7),calc(var(--w)*31 / (var(--n)*.5)))}.pf-r.solo{width:auto}}
/* LA CORTINILLA. Las franjas, de mayor a menor (24 dic 2026; el autor: «que de grande vayan a pequeños, esa animación»): cada una es una pieza y entra un
   poco después que la de delante; la última, una cola que se deshace. TODAS VAN EN UNA SOLA CAPA (30 dic 2026: cada una llevaba su reloj, y entre una y otra se abrían rendijas por las que se veía el partido), con el canto de delante y el de atrás fundidos. Tapan toda la pantalla y se quedan (la palabra se lee); con .fuera, salen por el otro
   lado en el mismo orden. .sale: al revés, de derecha a izquierda. Por su canto de atrás, cada una se funde en la siguiente (30 dic). De pie o casi cuadrada la pantalla, menos inclinada: el pico de la esquina no cabe en la cola */
.pel-wipe{--d:1;--sk:-14deg;--w:calc(1vw / var(--z,1));--u:min(calc(1vh / var(--z,1)),calc(.62vw / var(--z,1)));position:absolute;inset:0;z-index:9;overflow:hidden;pointer-events:none;color:#fff}
.pel-wipe.sale{--d:-1}
@media (max-aspect-ratio:4/3){.pel-wipe{--sk:-8deg}}@media (max-aspect-ratio:1/1){.pel-wipe{--sk:-5deg;--u:calc(1.05vw / var(--z,1))}}
.pw-f{position:absolute;top:-12%;bottom:-12%;left:-30%;width:160%;transform:scaleX(var(--d)) skewX(var(--sk));animation:pw-e .38s cubic-bezier(.2,.75,.25,1) both;will-change:transform}
.pw-f i{position:absolute;top:0;bottom:0}
.pw-f .b1{right:0;width:53.75%;background:linear-gradient(90deg,#8a2be2,#b81db0 22%,#e0147e 56%,#ee2f8e 90%,rgba(238,47,142,0));z-index:6}.pw-f .b2{right:52.5%;width:13.125%;background:linear-gradient(90deg,#3f37e8,#6a30e5 40%,#8a2be2);z-index:5}.pw-f .b3{right:64.4%;width:8.725%;background:linear-gradient(90deg,#ff2bd6,#8a32df 45%,#3f37e8);z-index:4}
.pw-f .b4{right:72%;width:5.812%;background:linear-gradient(90deg,#ffd36a,#ff6fae 45%,#ff2bd6);z-index:3}.pw-f .b5{right:76.6%;width:4.338%;background:linear-gradient(90deg,#e0147e,#f58a72 45%,#ffd36a);z-index:2}
.pw-f .b6{right:80.9%;width:11%;background:linear-gradient(270deg,#e0147e,#a823b4 34%,#6a30e5 70%,rgba(106,48,229,0))}
.pw-l i{position:absolute;left:0;height:3px;width:55%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6) 60%,transparent);animation:pw-raya .7s cubic-bezier(.3,0,.5,1) infinite both;will-change:transform}
.pw-l i:nth-child(1){top:14%}.pw-l i:nth-child(2){top:27%;width:34%;animation-delay:.12s}.pw-l i:nth-child(3){top:71%;width:42%;animation-delay:.05s}.pw-l i:nth-child(4){top:83%;width:26%;animation-delay:.2s}.pw-l i:nth-child(5){top:92%;width:60%;animation-delay:.15s}
.pw-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*2)}
.pw-c svg{width:calc(var(--u)*30);height:calc(var(--u)*30);flex:none;animation:pw-bola .42s cubic-bezier(.2,.9,.3,1.18) both;will-change:transform}
.pel-wipe.sale .pw-c svg{animation-duration:.32s}
.pw-o{position:absolute;left:50%;top:50%;width:calc(var(--u)*30);height:calc(var(--u)*30);margin:calc(var(--u)*-15) 0 0 calc(var(--u)*-15);box-sizing:border-box;border:calc(var(--u)*1.6) solid #fff;border-radius:50%;animation:pw-onda .5s .24s ease-out both;will-change:transform}
.pel-wipe:not(.sale) .pw-o{top:calc(50% - var(--u)*12)}
.pw-t{font:italic 400 min(calc(var(--u)*22),calc(var(--w)*84 / (var(--n)*.56)))/1 ${DISPLAY};text-transform:uppercase;white-space:nowrap;text-shadow:0 .035em .1em rgba(12,3,36,.55);animation:pf-crece .5s .16s cubic-bezier(.16,1,.3,1) both}
.pel-wipe.fuera .pw-f{animation:pw-s .46s cubic-bezier(.55,.05,.75,.45) both}
.pel-wipe.fuera .pw-l{opacity:0;animation:none;transition:opacity .12s}
.pel-wipe.fuera .pw-c{animation:pw-cs .32s cubic-bezier(.7,0,.85,.4) both}
@keyframes pw-e{from{transform:translateX(calc(var(--d)*var(--w)*-146)) scaleX(var(--d)) skewX(var(--sk))}}@keyframes pw-s{to{transform:translateX(calc(var(--d)*var(--w)*146)) scaleX(var(--d)) skewX(var(--sk))}}
@keyframes pw-raya{from{transform:translateX(calc(var(--d)*var(--w)*-70))}to{transform:translateX(calc(var(--d)*var(--w)*130))}}
@keyframes pw-bola{from{transform:translateX(calc(var(--d)*var(--w)*-90)) rotate(calc(var(--d)*-540deg)) scale(.7)}}
@keyframes pw-onda{from{opacity:.95;transform:scale(.5)}to{opacity:0;transform:scale(3.4)}}
@keyframes pw-cs{to{transform:translateX(calc(var(--d)*var(--w)*120))}}
@media (prefers-reduced-motion:reduce){.pel-wipe,.pf-x,.pf-pp{display:none}.pel-fin *{animation:none!important}.pf-m s{transform:translateY(calc(var(--k)*var(--u)*-10.6))}}
`;
