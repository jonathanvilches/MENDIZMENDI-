// src/ui/pantalla.js
// LA PANTALLA DE JUEGO (18 de noviembre de 2026, tarde; el autor, con una captura del móvil donde la portada, el texto y
// «Jugar» se tocaban: «hay muy poco espacio», y que se ordene como los juegos de deportes del móvil). Las pantallas de
// elegir a pantalla entera llevan todas el mismo orden, con la identidad del juego (sus colores y sus letras):
//   - arriba, una barra: el botón de atrás, redondo, a la izquierda; el antetítulo y el título; y a la derecha lo que
//     acompaña (las txapelas, el frontón)
//   - en medio, lo que se elige (el anillo, el cuadro, el pelotari), con un hueco fijo por arriba y por abajo: nunca
//     pegado a las barras
//   - abajo, a la izquierda lo que toca en la portada de delante y, a la derecha, el botón grande, al alcance del pulgar
// Antes, «Salir», el texto, «Jugar» y el frontón iban los cuatro en la fila de abajo, pegada a la portada.
import { ponEstilo } from './estilo.js';
const ATRAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
/** La flecha de atrás (para los botones redondos de volver que no salen de ptCabecera: el menú y sus secciones, la pausa) */
export const ATRAS_SVG = ATRAS;
/** El botón de atrás, suelto, para las cabeceras que ya tienen su forma (las del fútbol). a: su data-a; atras: su nombre */
export const ptAtras = ({ a = 'back', atras = 'Volver' } = {}) => `<button type="button" class="pt-atras" data-a="${a}" aria-label="${atras}" title="${atras}">${ATRAS}</button>`;
/** La barra de arriba. a: lo que devuelve el botón de atrás (data-a); atras: su nombre para quien no ve; der: html de la derecha;
 *  notr: los textos ya vienen en su idioma (false: que los traduzca i18n, como el resto del panel); cls: clases de más */
export const ptCabecera = ({ a = 'back', atras = 'Volver', kicker = '', titulo = '', der = '', notr = true, cls = '' }) => `<div class="pt-top${cls ? ' ' + cls : ''}"${notr ? ' data-notr' : ''}><button type="button" class="pt-atras" data-a="${a}" aria-label="${atras}" title="${atras}">${ATRAS}</button><div class="pt-tit"><small>${kicker}</small><h2>${titulo}</h2></div>${der ? `<div class="pt-der">${der}</div>` : ''}</div>`;
/** La barra de abajo: a la izquierda, lo que toca (c3-que: una línea fuerte y otra fina, que en el anillo rellena la
 *  portada de delante; con ronda, también sus puntos; info: su html, si la pantalla lo trae ya escrito) y, a la derecha,
 *  los botones (el principal, .go, el último) */
export const ptPie = ({ ronda = false, botones = '', notr = true, info = '' }) => `<div class="pt-pie"${notr ? ' data-notr' : ''}><div class="c3-info" aria-live="polite">${info || '<div class="c3-que"><b></b><span></span></div>'}${ronda ? '<span class="c3-ronda"></span>' : ''}</div><div class="pt-acc">${botones}</div></div>`;

/** Los estilos de la pantalla de juego (una vez). Sirven a cualquier panel de lgPanel a pantalla entera: su tarjeta lleva
 *  la clase pt-pant (o c3-pant, la del anillo, que ya trae lo suyo) y dentro van ptCabecera, el contenido (pt-medio, que
 *  se queda con el alto que sobra) y ptPie. Abajo, el hueco hasta la barra de inicio del iPhone nunca baja de 8 px.
 *  pt-libre: solo quita el marco de ventana, para las pantallas que traen su propia rejilla (el cuadro del torneo) */
const CSS_PANTALLA = `
/* (lo que de verdad se puede usar: la pantalla sin la muesca ni la raya de abajo del iPhone. Las medidas de dentro salen de aquí, no de vh y vw. 31 dic 2026) */
.lg-root{--util-w:calc(100vw - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));--util-h:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px))}
.lg-card.c3-pant,.lg-card.pt-pant{gap:clamp(12px,3.8vh,28px);padding:clamp(4px,1.2vh,12px) clamp(6px,1.4vw,20px) clamp(8px,2.2vh,16px)}
.lg-card.pt-pant,.lg-card.pt-libre{width:100%;max-width:none;background:none;border:0;box-shadow:none;border-radius:0}
.lg-card.pt-pant{height:100%;max-height:none;overflow:hidden;display:flex;flex-direction:column}
.lg-card.pt-pant::before,.lg-card.pt-pant::after,.lg-card.pt-libre::before,.lg-card.pt-libre::after{display:none}
.pt-medio{flex:1 1 auto;min-height:0;min-width:0}
/* el anillo llega de borde a borde de la pantalla: las portadas pasan por debajo de la muesca y solo los mandos se quedan
   dentro del margen seguro (el autor: «está todo muy ajustado y hay mucho aire en los extremos») */
.lg-card.c3-pant{overflow:visible}
/* (con width:auto: con el 100 % de carrusel3d.js, los márgenes negativos no lo alargaban por los dos lados, lo corrían a la
   izquierda, y la portada de delante quedaba descentrada: 20 px en el ordenador y 72 en el iPhone, por la muesca. El
   autor, 19 de noviembre de 2026, con una captura de «Pelota a mano»: «Está descentrado») */
.lg-card.c3-pant>.c3{width:auto;margin-inline:calc(-1 * (max(8px,env(safe-area-inset-left,0px)) + clamp(6px,1.4vw,20px))) calc(-1 * (max(8px,env(safe-area-inset-right,0px)) + clamp(6px,1.4vw,20px)))}
.lg-card.c3-pant .c3-flecha.izq{left:calc(max(8px,env(safe-area-inset-left,0px)) + 8px)}.lg-card.c3-pant .c3-flecha.der{right:calc(max(8px,env(safe-area-inset-right,0px)) + 8px)}
/* el fondo de las pantallas de juego, con profundidad en vez de un morado liso (el autor: «se me quedan muy planos los
   fondos»): dos focos suaves arriba, un suelo iluminado bajo lo que se elige y un velo en los bordes. Todo degradados
   suaves y fijos, sin coste al dibujar */
.lg-root:has(>.c3-pant,>.pt-pant,>.pt-libre){background:
  radial-gradient(60% 46% at 50% 104%,rgba(255,96,200,.26),rgba(255,96,200,0) 70%),
  radial-gradient(46% 60% at 8% -8%,rgba(122,92,255,.42),rgba(122,92,255,0) 72%),
  radial-gradient(46% 60% at 92% -8%,rgba(255,84,170,.3),rgba(255,84,170,0) 72%),
  radial-gradient(120% 90% at 50% 46%,rgba(60,26,120,.0) 40%,rgba(6,2,16,.72) 100%),
  linear-gradient(180deg,#1a0b3f 0%,#120733 46%,#0a041c 100%)}
.lg-root:has(>.c3-pant,>.pt-pant,>.pt-libre)::before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.5;
  background:repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 2px,rgba(255,255,255,0) 2px 46px);
  -webkit-mask:linear-gradient(180deg,#000,transparent 62%);mask:linear-gradient(180deg,#000,transparent 62%)}
.lg-root:has(>.c3-pant,>.pt-pant,>.pt-libre)>.lg-card{position:relative;z-index:1}
.pt-top{flex:none;display:flex;align-items:center;gap:clamp(10px,1.6vw,18px);min-height:44px;min-width:0}
.pt-atras{flex:none;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s}
.pt-atras svg{width:22px;height:22px}.pt-atras:hover{background:rgba(255,255,255,.18)}
.pt-tit{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;text-shadow:0 1px 3px rgba(7,2,15,.8)}
.pt-tit small{color:var(--rosa,#ff7ac8);font:800 var(--fs-xs,11px)/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt-tit small:empty{display:none}
.pt-tit h2{margin:0;font:400 clamp(20px,5.6vh,36px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt-der{flex:none;display:flex;align-items:center;gap:10px;min-width:0}
.pt-der .cp-total{margin-left:0}.pt-der .tq-sede{margin:0}
.pt-pie{flex:none;display:flex;align-items:center;justify-content:space-between;gap:clamp(12px,2.4vw,28px);min-height:52px;min-width:0}
.pt-pie .c3-info{display:flex;align-items:center;flex:1 1 auto;justify-content:flex-start;flex-wrap:nowrap;gap:clamp(10px,1.6vw,18px);min-width:0;min-height:0;text-align:left}
.pt-pie .c3-info .c3-que{display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-width:0;gap:3px}
.pt-pie .c3-info .c3-que b{font:800 clamp(16px,4.4vh,24px)/1.05 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.pt-pie .c3-info .c3-que span{display:block;max-width:none;color:#d9cdef;font-size:clamp(12px,3.4vh,16px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pt-pie .c3-ronda{flex:none}
.pt-acc{flex:none;display:flex;align-items:center;gap:14px;min-width:0}
.pt-acc .lg-btn{min-height:48px;white-space:nowrap}
.pt-acc .lg-btn.go{min-width:clamp(170px,24vw,280px);min-height:52px;font-size:clamp(19px,5vh,26px)}
@media (min-height:600px){.pt-top{min-height:52px}.pt-atras{width:48px;height:48px}.pt-pie{min-height:60px}.pt-acc .lg-btn.go{min-height:58px}}
/* (el fondo del cartel en una pantalla del menú: las chispas, solo a los lados y arriba, donde no hay letra pequeña —un punto al lado de una letra parece una tilde—; de pie no queda sitio para ellas) */
.lg-root>.fp-fondo .fp-chispas{mask-image:linear-gradient(#000 58%,transparent 72%),linear-gradient(90deg,#000 6%,transparent 28%,transparent 72%,#000 94%);mask-composite:intersect}
.lg-root.en-raiz>.fp-fondo .fp-chispas{mask-image:linear-gradient(#000 58%,transparent 72%),linear-gradient(90deg,#000 24%,transparent 38%)}
@media (orientation:portrait){.lg-root>.fp-fondo .fp-chispas{display:none}}
/* LAS PESTAÑAS, unas para todas las pantallas (Retos, Tu pelotari, Tu frontón, Frontones, la colección): la elegida, en rosa y morado. Con .fila, las que no caben corren de lado y se funden en el borde (30 dic 2026) */
.ms-tabs{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(10,4,28,.5)}
.ms-tab{display:flex;align-items:center;gap:7px;min-height:44px;padding:0 clamp(10px,1.8vw,20px);border:0;border-radius:11px;background:none;color:#cfc4ea;font:800 clamp(13px,3.6vh,17px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}
.ms-tab em{font:700 .82em/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:0;color:#ffc94d}
.ms-tab.on{background:linear-gradient(100deg,#d81fa0,#7b2ff7);color:#fff}.ms-tab.on em{color:#fff4d6}
.ms-tab:focus-visible{outline:2px solid #fff;outline-offset:1px}
.ms-tabs.fila{min-width:0;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}.ms-tabs.fila::-webkit-scrollbar{display:none}.ms-tabs.fila .ms-tab{flex:none}
.ms-tabs.fila{--ai:0px;--ad:0px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 var(--ai),#000 calc(100% - var(--ad)),transparent);mask-image:linear-gradient(90deg,transparent,#000 var(--ai),#000 calc(100% - var(--ad)),transparent)}.ms-tabs.fila.viene{--ai:46px}.ms-tabs.fila.sigue{--ad:46px}
@media (orientation:portrait){.ms-tabs{width:100%}.ms-tabs:not(.fila) .ms-tab{flex:1 1 auto;justify-content:center;padding:0 8px;letter-spacing:.02em;font-size:clamp(12px,3.6vw,18px)}}
/* de pie: el título, a la medida del ancho y en dos líneas si hace falta; el pie, apilado (lo que toca y, debajo, los botones) */
@media (orientation:portrait){.pt-tit h2{font-size:clamp(20px,6.4vw,32px);white-space:normal;text-wrap:balance}.pt-pie{flex-direction:column;align-items:stretch;gap:12px}.pt-pie .c3-info{justify-content:center;text-align:center}.pt-pie .c3-info .c3-que{align-items:center;text-align:center}.pt-pie .c3-info .c3-que b,.pt-pie .c3-info .c3-que span{white-space:normal}.pt-acc .lg-btn{flex:1 1 0;min-width:0;white-space:normal;text-wrap:balance;line-height:1.05}.pt-acc .lg-btn.go{flex:1.6 1 0;min-width:0;font-size:clamp(16px,4.6vw,22px)}.pt-der .cp-total small{display:none}.pt-top:not(.tq-top) .pt-der .tq-sede>span:first-child{display:none}}
`;
export const cssPantalla = () => ponEstilo('pt-css', CSS_PANTALLA);
/** Una fila de pestañas que no cabe entera (.fila): la elegida, a la vista; cada borde, fundido solo mientras quede algo por ver hacia ese lado; y con la rueda del ratón también corre */
export const filaPestanas = (nav, sel = '.on') => { const mira = () => { nav.classList.toggle('viene', nav.scrollLeft > 4); nav.classList.toggle('sigue', nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4); }, e = nav.querySelector(sel);
  if (e) nav.scrollLeft = e.offsetLeft - (nav.clientWidth - e.offsetWidth) / 2; if (!nav.dataset.fila) { nav.dataset.fila = '1'; nav.addEventListener('scroll', mira, { passive: true }); nav.addEventListener('wheel', (ev) => { if (!ev.deltaX) nav.scrollLeft += ev.deltaY; }, { passive: true }); new ResizeObserver(mira).observe(nav); } mira(); };
