// Interfaz del partido (DOM): marcador, avisos del juez y del kantari, consejos, joystick y botones.
// Todo lleva el prefijo «pel-» y se coloca sin solaparse en móvil (vertical y horizontal) y escritorio.
import { fitCircle, fitCircles } from '../ui/fitlabel.js';
import { VENTANA } from '../util/ventana.js';
import { esc } from '../util/html.js';
import { rondaGrande, PILOTA_APP } from './rules.js';
import { encajaNombres, separa } from './nombresMarcador.js';
export { rondaGrande };
import { tap } from '../util/tap.js';
import { bolaSVG } from './bola.js';
import { trazo } from '../ui/iconosTrazo.js';
import { pzCabecera, pzFila, PZ_ICO } from '../ui/pausa.js';
import { cssGuia } from './guia.js';
import { encajaCara } from '../ui/caraAro.js';
import { clave } from '../util/clave.js';
import { enCss } from '../util/tele.js';
export { esc };
const CSS = `
.pel-root{position:fixed;inset:0;z-index:900;pointer-events:none;font-family:var(--pel-font,'MZ Texto',sans-serif);color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.pel-root.vuelo>*,.pel-root.vuelo>* *{visibility:hidden!important}
/* (en la salida de los pelotaris a la cancha, solo su rótulo: match.js saleEntrada) */
/* (y también lo de dentro que se enciende con «visibility: visible» —el punto de quién saca, .pel-serve.on—: se veía solo, sin el marcador,
   en la vuelta de la chapa. El autor, 17 dic 2026, con su captura: «Aún vemos el punto en pantalla») */
.pel-root.sale>*:not(.pel-call),.pel-root.sale>*:not(.pel-call) *{visibility:hidden!important}
/* (el aviso del tanto sigue a la vista durante la repetición, su tiempo entero: la repetición empieza a los 1,15 s y antes
   lo escondía, por eso desaparecía tan deprisa) */
.pel-root.repe :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-exit){visibility:hidden}
/* el plano de dron de la grada tras un buen tanto (match.js dronGrada): unos segundos sin los mandos, que tapaban al
   público; el marcador y el rótulo del tanto se quedan, como en la tele */
.pel-root.dron :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-golpe,.pel-sobre,.pel-teclas){visibility:hidden}
/* acabado el partido (el apretón de manos, la celebración del que gana, las mejores jugadas): sin los mandos de juego ni los
   botones de descanso y de pelotas, que ya no hacen nada y tapaban al que celebra; se quedan el marcador y la pausa
   (20 dic 2026, auditoría: en el plano cercano del ganador seguían GOLPE, DEJADA, CORTADA y ESPRINT encima) */
.pel-root.final :is(.pel-stick,.pel-btns,.pel-stickhint,.pel-tip,.pel-q,.pel-golpe,.pel-sobre,.pel-teclas,.pr-desc,.pr-bola){visibility:hidden}
/* EL REY DE LA PISTA (pelota/reyPista.js): la tarjeta de la rotación, en el centro, entre tanto y tanto: qué ha pasado en grande
   (dorado, como el final del partido), quién entra o quién es el rey, los duelos de los demás mientras esperabas, las coronas de
   todos —los dos de la cancha, marcados; tú, con tu borde azul— y la fila. No se toca: se va sola */
.pel-rey{position:absolute;left:50%;top:54%;z-index:30;transform:translate(-50%,-46%) scale(.97);opacity:0;visibility:hidden;transition:opacity .22s ease,transform .22s ease,visibility 0s .22s;display:flex;flex-direction:column;align-items:center;gap:8px;box-sizing:border-box;width:max-content;max-width:min(calc(94vw / var(--z, 1)),620px);padding:16px 24px;border-radius:8px;background:rgba(10,4,26,.93);box-shadow:0 14px 34px rgba(0,0,0,.45);text-align:center;color:#fff;pointer-events:none}
.pel-root:has(>.pel-rey.on) :is(.pel-btns,.pel-stick,.pel-stickhint){visibility:hidden}   /* (con la tarjeta puesta el partido está parado: detrás asomaban los botones de golpe. 28 dic 2026) */
.pel-rey.on{opacity:1;visibility:visible;transform:translate(-50%,-50%);transition:opacity .22s ease,transform .22s ease}
.pel-rey .rey-k{font:800 12px/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#c9b2ff}
.pel-rey .rey-t{font:italic 400 clamp(24px,8.2vh,32px)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#ffd36a;text-shadow:0 3px 0 rgba(7,2,15,.7)}
.pel-rey .rey-s{font:800 16px/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff}
.pel-rey .rey-du{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 16px;font:600 14px/1.3 var(--f-body,'MZ Texto'),sans-serif;color:#cbbcf0}
.pel-rey .rey-du b{font-weight:800;color:#fff}
.pel-rey .rey-tabla{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:4px}
.pel-rey .rey-j{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.07);font:700 14px/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#cbbcf0}
.pel-rey .rey-j i{font-style:normal}
.pel-rey .rey-j b{display:inline-flex;align-items:center;gap:3px;font:400 16px/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;color:#ffd36a}
.pel-rey .rey-co{width:13px;height:13px;flex:none}
.pel-rey .rey-j.en{background:rgba(255,211,106,.18);color:#fff}
.pel-rey .rey-j.yo{background:#3f37e8;color:#fff}
.pel-rey .rey-fila{margin:0;font:600 12px/1.3 var(--f-body,'MZ Texto'),sans-serif;color:#a99bd0}
.pel-rey .rey-fila small{margin-right:4px;font:800 12px/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#c9b2ff}
@media (prefers-reduced-motion:reduce){.pel-rey,.pel-rey.on{transition:none}}
/* (y en el resumen del final, las coronas de todos, en fila; tú, en azul) */
.rsm-rey p{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0}
.rsm-rey p span{white-space:nowrap}.rsm-rey p b{color:#ffd36a;font-weight:800}.rsm-rey p .yo{color:#8fb0ff;font-weight:800}
/* la repetición: el rótulo arriba a la izquierda, a la misma altura que el marcador (arriba a la derecha) y con su
   misma forma: igual de alto, el mismo fondo y la misma raya de color arriba; con su punto rojo que late y, en cámara
   lenta, su aviso. Debajo, cómo saltarla. Si no caben los dos en la misma fila, baja justo debajo del marcador
   (match.js, colocaRep). Antes iba centrado y, con el marcador largo, se montaba encima del nombre */
.pel-rep{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none;animation:pel-repin .45s cubic-bezier(.2,1.3,.4,1) both}
.pel-rep-b{display:flex;align-items:center;gap:8px;height:30px;padding:0 16px 0 12px;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35);border-radius:6px;}
.pel-rep-b i{flex:none;width:8px;height:8px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 8px #ff3b5c;animation:pel-rec 1s ease-in-out infinite}
.pel-rep-b b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.pel-rep-p{display:flex;align-items:stretch}.pel-rep-p .sl{display:none;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;color:#ffd6f6;padding:4px 8px;border-radius:999px;background:rgba(255,43,214,.35)}
.pel-rep.slow .sl{display:inline-block;animation:pel-repin .3s ease-out both}
.pel-rep-b .pv{font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;color:#fff;padding:4px 8px;border-radius:999px;background:rgba(157,140,255,.38);max-width:24ch;overflow:hidden;text-overflow:ellipsis}
.pel-rep-b{max-width:calc(100vw - var(--edge,16px)*2);box-sizing:border-box}.pel-rep small{font:700 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#e8dcff;text-shadow:0 1px 3px #000;padding:3px 12px;border-radius:999px;background:rgba(7,2,15,.55)}
@keyframes pel-repin{from{opacity:0;transform:translateX(-24px)}}@keyframes pel-rec{50%{opacity:.25}}
/* la cortinilla de la repetición (23 dic 2026; match.js, cortinilla): una franja inclinada, a rayas con los colores del juego —dorado, rosa, magenta,
   violeta y el azul del marcador; antes casi toda oscura: el autor, el mismo día, «más colorida, no tan oscura… de colores del juego»— y una pelota en
   medio, que cruza la pantalla. Entra hasta tapar (.3 s) y se queda; con .fuera, sigue y sale por el otro lado. .sale: al revés, de derecha a izquierda.
   LAS FRANJAS, DE GRANDE A PEQUEÑA (24 dic 2026; el autor: «no que todos los rectángulos aparezcan del mismo tamaño, que de grande vayan a pequeños,
   esa animación»): eran simétricas —20, 13, 22, 13, 20— y parecían todas iguales. Ahora la que va delante es la mayor y cada una que la sigue es más
   estrecha que la anterior —86, 19, 12, 7,5 y 5 centésimas del ancho de la pantalla—, y detrás, una cola de rayas cada vez más finas, de 3 a 0,7.
   Tapando, se ve de un lado a otro: la magenta, media pantalla, y luego violeta, azul, rosa y oro, cada vez menos. --g es hacia dónde mira: la grande,
   siempre delante. De pie o casi cuadrada la pantalla, menos inclinada: el pico de la esquina no cabe en la cola. Lo vigila prueba-repe */
.pel-wipe{--d:1;--g:270deg;--sk:-14deg;position:absolute;inset:0;z-index:9;overflow:hidden;pointer-events:none}
.pel-wipe.sale{--d:-1;--g:90deg}
@media (max-aspect-ratio:4/3){.pel-wipe{--sk:-8deg}}@media (max-aspect-ratio:1/1){.pel-wipe{--sk:-5deg}}
.pel-wipe i{position:absolute;top:-12%;bottom:-12%;left:-30%;width:160%;background:linear-gradient(var(--g),#e0147e 0% 53.75%,#8a2be2 53.75% 65.625%,#3f37e8 65.625% 73.125%,#ff2bd6 73.125% 77.812%,#ffd36a 77.812% 80.938%,#e0147e 80.938% 82.812%,#8a2be2 82.812% 84.312%,#3f37e8 84.312% 85.562%,#ff2bd6 85.562% 86.562%,#ffd36a 86.562% 87.375%,#8a2be2 87.375% 88%,#e0147e 88% 88.438%,transparent 88.438%);transform:skewX(var(--sk));animation:pel-wipe-e .3s cubic-bezier(.2,.7,.3,1) both;will-change:transform}
.pel-wipe svg{position:absolute;inset:0;margin:auto;width:clamp(64px,22vh,132px);height:clamp(64px,22vh,132px);animation:pel-wipe-pe .3s cubic-bezier(.2,.7,.3,1) both;will-change:transform}
.pel-wipe.fuera i{animation:pel-wipe-f .34s cubic-bezier(.7,0,.8,.4) both}
.pel-wipe.fuera svg{animation:pel-wipe-pf .34s cubic-bezier(.7,0,.8,.4) both}
@keyframes pel-wipe-e{from{transform:translateX(calc(var(--d) * -112%)) skewX(var(--sk))}}
@keyframes pel-wipe-f{to{transform:translateX(calc(var(--d) * 112%)) skewX(var(--sk))}}
@keyframes pel-wipe-pe{from{transform:translateX(calc(var(--d) * -110vw)) rotate(calc(var(--d) * -320deg))}}
@keyframes pel-wipe-pf{to{transform:translateX(calc(var(--d) * 110vw)) rotate(calc(var(--d) * 320deg))}}
@media (prefers-reduced-motion:reduce){.pel-wipe{display:none}}
.pel-hl-que{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;padding:5px 12px;border-radius:8px;background:rgba(7,2,15,.55);max-width:min(70vw,40ch);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pel-rep.hl .pel-rep-b{border-top-color:#ffd36a}.pel-rep.hl .pel-rep-b i{background:#ffd36a;box-shadow:0 0 8px #ffd36a}
.pel-hlts{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 34px 16px;border-radius:10px;background:linear-gradient(180deg,rgba(28,8,52,.55),rgba(7,2,15,.55));box-shadow:0 18px 50px rgba(4,1,12,.45);pointer-events:none;text-align:center;animation:pel-hltsin 2.2s cubic-bezier(.2,1,.3,1) both}
.pel-hlts small{font:800 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#ffd36a}
.pel-hlts b{font:400 clamp(56px,11vw,120px)/.9 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;color:#fff;text-shadow:0 0 28px rgba(255,43,214,.55),0 4px 0 rgba(109,59,92,.9)}
.pel-hlts span{font:800 var(--fs-md)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#f1e8ff;max-width:min(80vw,42ch)}
@keyframes pel-hltsin{0%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}14%{opacity:1;transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.92)}}
/* el sorteo del saque. La chapa, en 3D en la cancha (chapa.js), con el centro despejado para verla: arriba el título
   entre dos rayas de color y por qué viste cada uno de su color; abajo, a cada lado, la tarjeta de cada pelotari con su
   figura, el cristal morado y el filo de su color, como las cartas del juego; en medio, el botón y, al caer, quién saca.
   Sin la cancha, la chapa plana de antes, en medio */
.pel-toss{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 16px) calc(env(safe-area-inset-right,0px) + 20px) calc(env(safe-area-inset-bottom,0px) + 16px) calc(env(safe-area-inset-left,0px) + 20px);pointer-events:auto;
  background:radial-gradient(ellipse at 50% 46%,rgba(7,2,15,0) 30%,rgba(7,2,15,.55) 100%),linear-gradient(180deg,rgba(7,2,15,.8) 0%,rgba(7,2,15,0) 26%,rgba(7,2,15,0) 58%,rgba(7,2,15,.82) 100%);animation:pel-tossbg .3s ease-out both}
.pel-toss:not(.tres){background:radial-gradient(ellipse at 50% 45%,rgba(40,14,92,.78),rgba(7,2,15,.92))}
.pel-toss.directo{animation:none}
.pel-root.con-toss>:not(.pel-toss){visibility:hidden}
.pel-toss.out{animation:pel-tossout .32s ease-in both}
/* (la pelota en casa, antes de empezar: la cámara te detecta el cuerpo. La ventana de la cámara va arriba en el centro,
   camaraCuerpo.js, .pcam.cal; aquí, el fondo, lo que falta y la barra que se llena) */
.pel-cal{position:absolute;inset:0;z-index:6;display:flex;align-items:flex-end;justify-content:center;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:radial-gradient(ellipse at 50% 40%,rgba(40,14,92,.72),rgba(7,2,15,.94));pointer-events:auto;transition:opacity .25s}
.pel-cal.fuera{opacity:0;pointer-events:none}
.pel-cal-in{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(480px,92vw);text-align:center}
.pel-cal-in small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff7ac8}
.pel-cal-msg{margin:0;font:400 var(--fs-xl)/1.1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;color:#fff;text-shadow:0 2px 10px rgba(7,2,15,.8)}
.pel-cal-bar{width:100%;height:8px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
.pel-cal-bar i{display:block;height:100%;width:0;border-radius:6px;background:#ffd166;transition:width .12s linear}
.pel-cal-ya{border:0;border-radius:999px;padding:8px 18px;background:rgba(255,255,255,.12);color:#fff;font:700 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;box-shadow:none}
.pel-toss-top{grid-column:1/-1;grid-row:1;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.pel-toss-k{display:flex;align-items:center;gap:14px;font:400 var(--fs-2xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;text-shadow:0 2px 12px rgba(7,2,15,.8);animation:pel-kin .6s ease-out both}
.pel-toss-k i{display:block;width:clamp(28px,8vw,72px);height:4px;border-radius:2px;background:linear-gradient(90deg,transparent,#3d7dff)}.pel-toss-k i:last-child{background:linear-gradient(90deg,#ff3350,transparent)}
.pel-toss-why{margin:0;font:700 var(--fs-sm)/1.3 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#e8dcff;text-shadow:0 1px 6px rgba(7,2,15,.9)}
/* las cartas de los dos pelotaris (las de la presentación, match.js cartaDe), a cada lado de la chapa, del alto que quepa
   bajo el título, y debajo su color y sus temporadas. La que saca se levanta; la otra se apaga */
.pel-toss{--tw:clamp(104px,min(calc((100dvh - 172px) / 1.48),26vw),210px)}
.pel-toss-p{--pc:#3d7dff;grid-row:2/4;align-self:center;justify-self:center;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;
  transition:transform .35s cubic-bezier(.2,1.4,.4,1),filter .35s,opacity .35s}
.pel-toss-p .gx-card{--w:var(--tw)!important;pointer-events:none}
.pel-toss-p>small{font:700 var(--fs-xs)/1.25 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;color:color-mix(in srgb,var(--pc) 45%,#fff);text-shadow:0 1px 6px rgba(7,2,15,.9)}
.pel-toss-p.azul{grid-column:1;animation:pel-tl .45s ease-out both}
.pel-toss-p.rojo{--pc:#ff3350;grid-column:3;animation:pel-tr .45s ease-out both}
.pel-toss-p.gana{transform:translateY(-6px) scale(1.06)}
.pel-toss-p.pierde{opacity:.55;filter:saturate(.5)}
/* en medio, abajo: el botón y quién saca */
.pel-toss-mid{grid-column:2;grid-row:2/4;align-self:end;display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0;text-align:center}
.pel-toss.aire .pel-toss-go{opacity:0;pointer-events:none;transform:scale(.9);transition:opacity .2s,transform .2s}
.pel-toss-go{animation:pel-kin .5s .35s ease-out both}
.pel-toss-res{margin:0;min-height:1.1em;font:400 var(--fs-3xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap}
.pel-toss-res.azul{color:#bcd4ff;text-shadow:0 0 18px rgba(47,116,255,.95),0 2px 6px rgba(7,2,15,.9);animation:pel-res .4s ease-out both}.pel-toss-res.rojo{color:#ffc2cf;text-shadow:0 0 18px rgba(238,43,72,.95),0 2px 6px rgba(7,2,15,.9);animation:pel-res .4s ease-out both}
/* la chapa plana de antes, solo si no hay cancha */
.pel-toss-coin{position:relative;width:104px;height:150px;perspective:600px;display:flex;align-items:flex-end;justify-content:center}
.pel-toss-coin .coin{position:relative;width:84px;height:84px;margin-bottom:22px;transform-style:preserve-3d;transform:rotateX(70deg)}
.pel-toss-coin .f{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 5px rgba(255,255,255,.4),inset 0 0 0 9px rgba(0,0,0,.15)}
.pel-toss-coin .f.azul{background:radial-gradient(circle at 35% 30%,#9cc0ff,#2f74ff 48%,#0b1f66)}
.pel-toss-coin .f.rojo{transform:rotateX(180deg);background:radial-gradient(circle at 35% 30%,#ff9ca8,#ee2b48 48%,#5c0716)}
.pel-toss-coin .sh{position:absolute;bottom:8px;left:50%;width:70px;height:12px;margin-left:-35px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(3px)}
.pel-toss.aire .coin{animation:pel-flip 1.45s cubic-bezier(.25,.6,.35,1) both}.pel-toss.aire .sh{animation:pel-flipsh 1.45s cubic-bezier(.25,.6,.35,1) both}
.pel-toss.cae .coin{animation:pel-flip 1.45s cubic-bezier(.25,.6,.35,1) both,pel-land .35s 1.45s ease-out}
@keyframes pel-flip{0%{transform:translateY(0) rotateX(70deg)}50%{transform:translateY(-96px) rotateX(990deg)}100%{transform:translateY(0) rotateX(calc(1870deg + var(--fin,0deg)))}}
@keyframes pel-flipsh{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.45);opacity:.4}}
@keyframes pel-land{30%{translate:0 -10px}}
.pel-root.pel-fuera{animation:pel-fuera .3s ease-in both}.pel-panel.pel-fuera{animation:pel-fuera .2s ease-in both;pointer-events:none}.pel-root.pel-fuera *{pointer-events:none!important}@keyframes pel-fuera{to{opacity:0}}
@keyframes pel-tossbg{from{opacity:0}}@keyframes pel-tossout{to{opacity:0;transform:scale(1.04)}}
@keyframes pel-tl{from{opacity:0;transform:translateX(-40px)}}@keyframes pel-tr{from{opacity:0;transform:translateX(40px)}}
@keyframes pel-kin{from{opacity:0}}@keyframes pel-res{from{opacity:0;transform:scale(.92)}}   /* (sin letras que se separan ni rebotes: el autor no quiere animaciones llamativas en el partido, noviembre de 2026) */
/* tumbado y bajo: todo un paso más pequeño; de pie, las cartas abajo, una al lado de otra, y el botón encima */
@media (max-height:500px){.pel-toss-k{font-size:var(--fs-xl)}.pel-toss-res{font-size:var(--fs-2xl)}}
@media (orientation:portrait){.pel-toss{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto}
  .pel-toss{--tw:clamp(104px,40vw,190px)}.pel-toss-mid{grid-column:1/-1;grid-row:3}.pel-toss-p{grid-row:4}.pel-toss-p.azul{grid-column:1}.pel-toss-p.rojo{grid-column:2}
  .pel-toss-res{white-space:normal}}
@media (prefers-reduced-motion:reduce){.pel-toss-p,.pel-toss-k,.pel-toss-go,.pel-toss-res{animation:none!important}}
@media (prefers-reduced-motion:reduce){.pel-toss *,.pel-rep *,.pel-hlts{animation-duration:.01s!important}}
.pel-root *{box-sizing:border-box}
.pel-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));right:calc(env(safe-area-inset-right,0px) + var(--edge,16px));display:flex;justify-content:flex-end}
.pel-exit{padding:0;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.82);background:rgba(14,10,24,.66);box-shadow:0 3px 12px rgba(0,0,0,.35);color:#fff;pointer-events:auto;cursor:pointer;display:grid;place-items:center}.pel-exit svg{width:20px;height:20px;display:block}.pel-exit .pel-xi{width:22px;height:22px;display:block;pointer-events:none}
.pel-score{display:flex;align-items:stretch;gap:8px;opacity:.95;overflow:hidden;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35);max-width:100%;border-radius:6px;}
.pel-side{display:flex;align-items:center;min-width:0}
.ps-cab{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;min-width:0}
.pel-side b{font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-lg);font-weight:400;line-height:1;min-width:1em;text-align:center}
.pel-side span{flex:1;min-width:0;font:800 var(--fs-sm)/1.4 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.04em;text-transform:uppercase;opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-side[data-side=rival] span{text-align:right}
.pel-side.pel-red .ps-cab{background:linear-gradient(180deg,#d81a72,#a8125c)}.pel-side.pel-blue .ps-cab{background:linear-gradient(180deg,#5546f2,#3b2bc4)}
.pel-mid{display:grid;place-items:center;padding:0 12px;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;color:var(--lila,#c9b2ff);text-transform:uppercase;letter-spacing:.1em;text-align:center;max-width:7em}
/* (lo que ocupa: en el móvil y la tableta, sin el «A 5 tantos» y con los lados más estrechos, para que no tape el frontis,
   que va en el centro de la pantalla, entre el 43 % y el 57 % del ancho; en el ordenador ancho, entero) */
.pel-root{--psw:132px}.pel-mid{display:none}
@media (min-width:1240px){.pel-root{--psw:180px}.pel-mid{display:grid}}
.pel-serve{width:7px;height:7px;border-radius:50%;background:#fff6d8;box-shadow:0 0 0 2px rgba(0,0,0,.25);visibility:hidden;flex:none}
.pel-serve.on{visibility:visible}
/* el marcador de retransmisión: al sumar, la cifra salta y se enciende en dorado y su lado se ilumina un momento; con
   tres tantos seguidos o más, la llama de la racha mientras dure (el número va en el aviso del tanto) */
.pel-side b.sube{animation:pelSube .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes pelSube{0%{transform:scale(1.9);color:#ffd166;text-shadow:0 0 14px rgba(255,209,102,.9)}60%{color:#ffd166}100%{transform:none}}
.pel-side.gana .ps-cab{animation:pelGana .9s ease-out}
@keyframes pelGana{0%{filter:brightness(1.9) saturate(1.2)}100%{filter:none}}
@keyframes pelRachaM{from{transform:scale(.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.pel-side b.sube,.pel-side.gana .ps-cab,.ps-racha.on,.pel-racha{animation:none}}
.pel-call{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 72px);transform:translateX(-50%) scale(.9);opacity:0;transition:opacity .18s,transform .18s;text-align:center;max-width:min(calc(92vw / var(--z, 1)),520px);padding:16px 24px;border-radius:18px;background:linear-gradient(180deg,rgba(50,19,111,.94),rgba(28,11,58,.94));border:1px solid rgba(255,255,255,.08);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.pel-call.on{opacity:1;transform:translateX(-50%) scale(1)}
/* (entra y sale con un fundido corto y sin más: las letras que caían, botaban o volaban, la pelota que cruzaba el rótulo
   de los dos botes, el temblor de la chapa y los saltos de los botones al empezar cada saque no le gustaron nada al
   autor, noviembre de 2026. Algo más lento que antes, 0,18 s, porque iba muy deprisa) */
.pel-call{transition:opacity .3s ease,transform .3s ease}
/* (el aviso del tanto, con una raya arriba del color de quien lo gana y, si toca, la racha: tantos seguidos, iguala,
   remontada) */
.pel-call.c-azul{box-shadow:inset 0 3px 0 #6b5bff,0 14px 40px rgba(0,0,0,.4)}.pel-call.c-rojo{box-shadow:inset 0 3px 0 #ff2e88,0 14px 40px rgba(0,0,0,.4)}
.pel-racha{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;margin-top:var(--r-pp,12px);padding:4px 14px;border-radius:999px;background:var(--rc,linear-gradient(100deg,#d0189f,#6a2ff0));font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;box-shadow:0 0 14px rgba(255,122,200,.45);animation:pelRacha .5s .15s cubic-bezier(.2,1.6,.4,1) both}
.pel-racha svg{width:16px;height:16px;flex:none;color:#ffd166}
/* (sin racha, nada: con hidden se quedaba una rayita morada vacía debajo del texto de cada aviso, porque el display de
   arriba le ganaba al hidden; 20 de noviembre de 2026) */
.pel-racha[hidden]{display:none}
.pel-call.c-azul .pel-racha{--rc:linear-gradient(100deg,#6b5bff,#3b2bc4)}.pel-call.c-rojo .pel-racha{--rc:linear-gradient(100deg,#ff2e88,#c01a6c)}
@keyframes pelRacha{from{opacity:0;transform:translateY(8px) scale(.8)}}
.pel-root.final .pel-call{background:var(--cta,linear-gradient(100deg,#d0189f,#6a2ff0));border-color:#ffc2ec;color:#fff;box-shadow:0 14px 40px rgba(0,0,0,.45);animation:pelFinal .6s cubic-bezier(.2,1.6,.4,1)}
.pel-root.final .pel-call :is(.pel-kantari,p){color:#fff}
@keyframes pelFinal{0%{transform:translateX(-50%) scale(.5)}100%{transform:translateX(-50%) scale(1)}}
.pel-call h3{margin:0;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-hero);line-height:1;letter-spacing:0}
/* (el título y debajo, separado y en segundo plano, quién: más pequeño, más fino y en lila; antes iba pegado al título,
   blanco y casi del mismo peso, y la «p» del título rozaba la línea de debajo) */
.pel-call p{margin:var(--r-pp,12px) 0 0;font-size:var(--fs-sm);font-weight:600;line-height:1.3;color:#d9ccff}.pel-call :is(h3,p,.pel-kantari){text-box:trim-both cap alphabetic}
.pel-call .pel-kantari{margin-top:var(--r-pp,12px);font-size:var(--fs-md);font-weight:800;color:#ff7ac8}
/* (EL NOMBRE DEL GOLPE Y LA VELOCIDAD DEL SAQUE, COMO EL MARCADOR —28 dic 2026; el autor: «El recuadro de la velocidad del saque sigue también con reglas antiguas»—: era
   una franja inclinada en cursiva, de otro diseño que el marcador del que cuelga. Ahora, sus mismas casillas: la del color de quien pega, con la letra de los
   nombres, y el dato —«108 km/h»— en la casilla oscura con la cifra de los tantos) */
.pel-golpe{--gc:#e0147e;position:absolute;top:calc(env(safe-area-inset-top,0px) + var(--edge,16px) + var(--pg-y,50px));right:calc(env(safe-area-inset-right,0px) + var(--edge,16px) + var(--pg-x,52px));display:flex;height:calc(var(--mh,26px) + 2px);border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.3);color:#fff;opacity:0;transform:translateX(18px);transition:opacity .14s,transform .3s cubic-bezier(.16,1,.3,1);pointer-events:none;white-space:nowrap}
.pel-golpe>*{display:grid;place-items:center;padding:0 12px}.pel-golpe>:first-child{border-radius:6px 0 0 6px}.pel-golpe>:last-child{border-radius:0 6px 6px 0}.pel-golpe>:only-child{border-radius:6px}
.pel-golpe b{background:var(--gc);font:800 var(--fs-sm)/1 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.04em;text-transform:uppercase}
.pel-golpe i{background:#0c051e;font:italic 400 19px/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif)}
.pel-golpe.azul{--gc:#3f37e8}.pel-golpe.on{opacity:1;transform:none}
/* (el súper golpe, con la letra dorada) */
.pel-golpe.oro{color:#ffe7a3}
/* la tarjeta del rival: bajo el marcador, del color que viste; la barra de energía grande y, encima de ella, la fuerza de
   su último golpe, que se llena y se apaga */
.pel-root.repe .pel-golpe,.pel-root.paneled .pel-golpe{visibility:hidden}
/* («PELOTA EN CASA», LO QUE TOCA AHORA —23 dic 2026; el autor: «es muy difícil… es muy complicado jugar»—: abajo y en el centro, en grande, «SACA»,
   «PREPÁRATE», «¡PEGA!» —latiendo, en el color de GOLPE— y «¡BIEN!» en verde cuando la cámara ha visto tu golpe. Y, mientras te ve, sin los botones de
   la pantalla, que ahí no se usan: .cam-ok lo pone match.js, avisoCasa) */
.pel-camya{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:4;transform:translateX(-50%) scale(.92);padding:9px 24px 8px;border-radius:8px;background:rgba(10,4,26,.9);color:#fff;font:italic 400 min(clamp(22px,7.4vh,40px),calc(7.6vw / var(--z,1)))/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;opacity:0;transition:opacity .12s,transform .12s,background-color .12s;pointer-events:none}
.pel-camya.on{opacity:1;transform:translateX(-50%) scale(1)}
.pel-camya.viene{font-size:clamp(16px,5vh,26px);color:#d9cdef}
.pel-camya.pega{background:#e0147e;animation:pel-camya .4s ease-in-out infinite alternate}
.pel-camya.bien{background:#1b9a61}
@keyframes pel-camya{to{transform:translateX(-50%) scale(1.09)}}
@media (prefers-reduced-motion:reduce){.pel-camya.pega{animation:none}}
.pel-root.repe .pel-camya,.pel-root.paneled .pel-camya,.pel-root.final .pel-camya{visibility:hidden}
.pel-root.con-camara.cam-ok .pel-btns{display:none}
.pel-q{position:absolute;left:50%;top:calc(40% + var(--q-baja,0px));display:flex;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;transform:translate(-50%,-50%);font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-2xl);text-shadow:0 3px 10px rgba(0,0,0,.45);opacity:0;transition:opacity .15s;pointer-events:none}
.pel-q.on{opacity:1}
/* el aviso de cada golpe, como en los juegos de deportes: grande, en medio, en cursiva y con entrada de barrido,
   y su color según cómo le has dado: sin placa detrás */
.pel-q b{font:italic 400 var(--fs-4xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:0;color:#fff;filter:drop-shadow(0 4px 0 rgba(7,2,15,.6))}
.pel-q.on b{animation:pel-qbarre .38s cubic-bezier(.16,1,.3,1) both}
@keyframes pel-qbarre{from{transform:translateX(-36px) skewX(-10deg);opacity:0}to{transform:none;opacity:1}}
.pel-q small{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff;padding:2px 8px;background:rgba(7,2,15,.72)}
.pel-q small:empty{display:none}
.pel-q.k-perfect b{color:#ffd36a}   /* (liso y en oro, que se lee sobre cualquier pared: iba en degradado con un halo rosa y costaba. 28 dic 2026) */
.pel-q.k-good b{color:#c9b2ff}.pel-q.k-early b,.pel-q.k-late b,.pel-q.k-whiff b{color:#ff6fb5;animation:pel-qfuera .3s ease both}
@keyframes pel-qfuera{from{transform:scale(1.25);opacity:0}to{transform:none;opacity:1}}
.pel-tip{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px + var(--pel-tip-sube,0px));width:max-content;max-width:min(560px,calc(calc(100vw / var(--z, 1)) - 330px));padding:8px 16px;border-radius:14px;background:rgba(28,11,58,.86);border:1px solid rgba(255,255,255,.08);font-size:var(--fs-md);font-weight:700;line-height:1.3;text-align:center;opacity:0;transition:opacity .2s}
/* (con tu energía abajo en el centro, el consejo, encima de ella) */
.pel-tip.on{opacity:1}
/* (en el reto de la diana, el consejo abajo: arriba tapaba el aro del frontis, que es a lo que hay que dar. 28 dic 2026) */
.pel-root.con-diana .pel-tip{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 14px + var(--pel-tip-sube,0px))!important}
/* (en el ordenador, al empezar el partido, las teclas a la vista, como teclas: lo pidió el autor el 14 de noviembre de 2026,
   «en el ordenador no sé qué controles son para dejada, cortada y golpeo». Solo en los primeros saques; luego, en Controles) */
.pel-teclas{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;width:max-content;max-width:min(720px,calc(calc(100vw / var(--z, 1)) - 360px));padding:8px 16px;border-radius:10px;background:rgba(28,11,58,.55);border:1px solid rgba(255,255,255,.1);font:700 var(--fs-sm)/1.2 'MZ Texto',sans-serif;color:#efe8ff;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s;pointer-events:none}
.pel-teclas.on{opacity:1;visibility:visible}
/* (con las teclas a la vista, el consejo sube encima de ellas: se leían uno sobre otro) */
.pel-root:has(.pel-teclas.on){--pel-tip-sube:104px}
html.tactil .pel-root,.con-mando .pel-root,.pel-root.con-mando{--pel-tip-sube:0px}
.pel-teclas span{display:flex;align-items:center;gap:8px;white-space:nowrap}
.pel-teclas kbd{display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:6px;background:linear-gradient(#fff,#e9e3f6);color:#2a1650;font:900 var(--fs-sm)/1 'MZ Texto',sans-serif;box-shadow:0 2px 0 #9a86c8}
html.tactil .pel-teclas,.con-mando .pel-teclas{display:none}
.pel-stick{position:absolute;left:0;bottom:0;width:calc(46vw / var(--z, 1));height:calc(62dvh / var(--z, 1));pointer-events:auto;touch-action:none}
.pel-knob{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:1.5px solid rgba(255,255,255,.34);background:rgba(8,4,18,.2);display:none}
.pel-knob i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(255,255,255,.5)}
.pel-stickhint{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--thumb,16px));bottom:calc(env(safe-area-inset-bottom,0px) + var(--thumb,16px));width:120px;height:120px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.4);display:grid;place-items:center;font-size:var(--fs-xs);font-weight:700;text-align:center;opacity:.55;padding:8px}
.pel-btns{position:absolute;right:calc(env(safe-area-inset-right,0px) + var(--thumb,16px));bottom:calc(env(safe-area-inset-bottom,0px) + var(--thumb,16px));display:flex;align-items:flex-end;gap:12px;pointer-events:auto}
/* (botones lisos, sin canto ni sombra: la cara con un degradado suave y, al pulsar, se encogen un poco. Antes llevaban un
   canto semitransparente debajo que parecía una sombra mal puesta) */
.pel-btn{padding:0;border:0;border-radius:50%;color:#2a0638;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:800;line-height:1.15;display:grid;place-items:center;cursor:pointer;touch-action:none;box-shadow:none;transition:transform .08s,filter .08s}
.pel-btn:active,.pel-btn.down{transform:scale(.94);filter:brightness(.92)}
.pel-hit{width:112px;height:112px;font-size:var(--fs-xl);color:#fff;text-shadow:0 1px 0 rgba(74,10,94,.45);background:linear-gradient(180deg,#ff7fdc 0%,#f43ad6 100%)}
/* (cortada y dejada, con la misma letra: antes la cortada iba un tamaño más pequeña) */
.pel-drop{width:80px;height:80px;font-size:var(--fs-sm);line-height:1;padding:0 4px;text-align:center;color:#fff;text-shadow:0 1px 0 rgba(15,5,30,.45);border:0;background:linear-gradient(180deg,#6440b8 0%,#432189 100%)}
.pel-bcol{display:flex;flex-direction:column;align-items:center;gap:10px}
/* el esprint: encima de GOLPE, a un pulgar de él. Oscuro con el aro del color de la energía (es lo que gasta); mientras
   corres a tope, lleno de ese color; sin energía para esprintar, apagado. El rótulo de la fuerza de GOLPE sale por
   encima de él, no sobre él */
.pel-gcol{display:flex;flex-direction:column;align-items:center;gap:10px;--esp:68px}
.pel-sprint{width:var(--esp);height:var(--esp);font-size:var(--fs-xs);line-height:1;padding:0 4px;text-align:center;color:#fff;text-shadow:0 1px 0 rgba(15,5,30,.45);transition:transform .08s,filter .08s,background-color .12s,color .12s,opacity .2s}
.pel-gcol .pel-hit .pel-pw{bottom:calc(100% + var(--esp) + 22px)}
.pel-cut{background:linear-gradient(180deg,#ff5fae 0%,#d93088 100%)}
.pel-hit,.pel-cut,.pel-drop{position:relative;--filo:radial-gradient(farthest-side,transparent calc(100% - 7px),rgba(6,3,14,.7) calc(100% - 7px) calc(100% - 5.5px),transparent calc(100% - 5.5px) calc(100% - 1.5px),rgba(6,3,14,.7) calc(100% - 1.5px))}
/* el aro de carga, por fuera y separado del botón, del color de cada botón (GOLPE rosa, CORTADA verde, DEJADA azul) y con un
   filo oscuro a cada lado; lo que falta por cargar, oscuro. Mientras carga, el aro de dentro del botón se pone blanco: así
   los dos aros no se confunden (el autor, 26 nov 2026: «en cortada, que sea también verde, no que sea rosa, cada cual que
   tenga su propio color»; «que haya un contraste real entre la circunferencia excéntrica y la concéntrica») */
.pel-hit.charging::after,.pel-cut.charging::after,.pel-drop.charging::after{content:'';position:absolute;inset:-13px;border-radius:50%;background:var(--filo),conic-gradient(var(--anillo,#ff2bd6) var(--cp),rgba(10,6,22,.6) 0 var(--tope,100%),rgba(255,70,70,.55) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 7px),#000 calc(100% - 6.5px));pointer-events:none}
.pel-hit.full::after,.pel-cut.full::after,.pel-drop.full::after{background:var(--filo),var(--anillo,#ff2e88);animation:pel-full .25s infinite alternate}
.pel-hit.tope::after,.pel-cut.tope::after,.pel-drop.tope::after{background:var(--filo),conic-gradient(var(--anillo,#ff9d3b) var(--cp),rgba(255,70,70,.55) 0)}
.pel-pw{position:absolute;left:50%;bottom:calc(100% + 12px);z-index:2;min-width:44px;padding:4px 8px;border-radius:6px;transform:translate(-50%,4px) scale(.9);opacity:0;pointer-events:none;white-space:nowrap;
  background:rgba(28,10,52,.86);color:#fff;font:800 var(--fs-xs)/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:.04em;text-align:center;font-variant-numeric:tabular-nums;transition:opacity .12s,transform .12s}
.pel-btn.charging .pel-pw{opacity:1;transform:translate(-50%,0) scale(1)}
.pel-btn.full .pel-pw{background:var(--anillo,#ff2e88);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.65);font-size:var(--fs-sm);letter-spacing:.08em;box-shadow:0 0 0 2px #fff,0 0 16px var(--anillo,#ff2e88)}
.pel-btn.tope .pel-pw{background:linear-gradient(180deg,#ffb765,#ff8a1f);color:#2a1300}
.pel-pw.pop{animation:pel-max .42s cubic-bezier(.2,1.6,.4,1)}
@keyframes pel-max{0%{transform:translate(-50%,6px) scale(.6)}60%{transform:translate(-50%,-3px) scale(1.18)}100%{transform:translate(-50%,0) scale(1)}}
.pel-drop .pel-pw{left:auto;bottom:auto;right:calc(100% + 18px);top:50%;transform:translate(4px,-50%) scale(.9)}
.pel-drop.charging .pel-pw{transform:translate(0,-50%) scale(1)}
.pel-drop .pel-pw.pop{animation-name:pel-max-l}
@keyframes pel-max-l{0%{transform:translate(6px,-50%) scale(.6)}60%{transform:translate(-3px,-50%) scale(1.18)}100%{transform:translate(0,-50%) scale(1)}}
@media (prefers-reduced-motion:reduce){.pel-pw.pop,.pel-drop .pel-pw.pop{animation:none}}
/* (sin el número de la carga: la fuerza se ve en el color que va cogiendo el botón y en su aro; a tope, «MÁX» en todos, del
   color de cada botón. El autor, 26 nov 2026: «que el botón vaya cogiendo color y cuando está al 100 % sea color
   completo»; «y en todos los botones, cuando se alcanza el 100 %, que ponga max») */
.pel-root .pel-btn:not(.full) .pel-pw{display:none}
.pel-root .pel-btn.full{transform:scale(1.06)}
.pel-root .pel-btn.charging::before{border-color:#fff;box-shadow:0 0 0 1px rgba(6,3,14,.55),inset 0 0 0 1px rgba(6,3,14,.35)}
@keyframes pel-full{to{filter:brightness(1.6)}}
/* (las ventanas del partido, por encima de todo: la etiqueta de GOLPE asomaba encima de «Seguir jugando» y se llevaba el toque) */
.pel-panel{position:absolute;inset:0;z-index:10;display:grid;place-items:center;background:rgba(14,4,34,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);pointer-events:auto;padding:calc(env(safe-area-inset-top,0px) + 16px) max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 16px) max(16px,env(safe-area-inset-left,0px))}
.pel-card{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;background:radial-gradient(80% 60% at 100% 0%,rgba(255,43,214,.2),transparent 60%),linear-gradient(170deg,#31106b 0%,#12052a 78%);color:#f6f3fc;border:1px solid rgba(255,255,255,.08);padding:24px 24px 16px;box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);border-radius:10px;animation:gx-rise .3s cubic-bezier(.2,.9,.3,1) both}
.pel-card::before{content:'';position:absolute;left:16px;right:0;top:0;height:3px;background:var(--cta,#ff2bd6);box-shadow:0 0 18px rgba(255,43,214,.5)}
.pel-card h2{margin:0 0 var(--t-mb);font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:400;font-size:var(--fs-2xl);line-height:1;color:#fff;text-transform:uppercase;text-shadow:0 3px 0 rgba(7,2,15,.5)}
.pel-card .pel-sub{margin:0 0 12px;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;color:#ff7ac8;letter-spacing:.04em;text-transform:uppercase}
.pel-card ol{margin:0 0 12px;padding-left:24px;color:#e6def7}.pel-card li{margin:0 0 8px;line-height:1.3}.pel-card li::marker{color:#ff7ac8;font-weight:900}
.pel-card .pel-ctrl{font-size:var(--fs-sm);line-height:1.45;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#cbc2e0;border-radius:12px;padding:8px 12px;margin:0 0 16px}
.pel-card .pel-big{font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-weight:400;font-size:var(--fs-4xl);text-align:center;margin:8px 0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35)}
.pel-card .pel-big small{font-size:.45em;color:#cbbcf0;margin-left:2px}
.pel-estrellas{display:flex;justify-content:center;gap:12px;margin:0 0 12px}
.pel-estrellas i{display:grid;place-items:center;width:44px;height:44px;font-style:normal;animation:pel-est .5s cubic-bezier(.2,1.6,.4,1) var(--d,0s) both}
.pel-estrellas i:nth-child(2){width:56px;height:56px;margin-top:-8px}
.pel-estrellas svg{width:100%;height:100%;fill:none;stroke:#b79cff;stroke-width:1.6}
.pel-estrellas i.on svg{fill:#ffd166;stroke:#ffe39a;filter:drop-shadow(0 0 10px rgba(255,209,102,.6))}
@keyframes pel-est{from{opacity:0;transform:scale(.3) rotate(-30deg)}}
.pel-card .pel-metas{font-size:var(--fs-sm);color:#cbbcf0}.pel-card .pel-metas b{color:#fff;font-weight:800;margin-right:4px}
@media (prefers-reduced-motion:reduce){.pel-estrellas i{animation:none}}
.pel-card .pel-fact{background:rgba(255,122,200,.1);border:1px solid rgba(255,255,255,.08);color:#fff3c4;border-radius:12px;padding:8px 12px;margin:8px 0 16px;font-size:var(--fs-sm);line-height:1.3}.pel-card .pel-fact b{color:#ff7ac8}
.pel-lbl{display:block;font-size:var(--fs-xs);font-weight:900;color:#cbbcf0;text-transform:uppercase;letter-spacing:.04em;margin:0 0 8px}
.pel-levels{display:flex;gap:8px;margin:0 0 16px;flex-wrap:wrap}
.pel-levels button{flex:1;min-width:90px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;padding:8px 8px;font:inherit;font-weight:900;cursor:pointer}
.pel-dur button small{font:inherit;font-weight:700;opacity:.7;margin-left:4px}
.pel-levels button[aria-pressed=true]{background:linear-gradient(180deg,#8338ec,#5e22c4);border-color:#c9a6ff;color:#fff;box-shadow:none}
.pel-go{border:0;border-radius:999px;padding:12px 24px;font:400 var(--fs-xl)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.04em;min-height:48px;cursor:pointer;color:#fff;background:var(--cta,linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0));box-shadow:0 0 18px rgba(255,43,214,.45);text-shadow:0 2px 0 rgba(74,10,94,.5)}.pel-go:active{transform:translateY(2px);box-shadow:0 2px 0 #8a1c8f}
.pel-go.alt{font:800 var(--fs-md)/1.15 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.04em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.08);color:#fff;box-shadow:none;text-shadow:none}
.pel-root.calling .pel-tip,.pel-root.calling .pel-q,.pel-root.avisa .pel-tip{opacity:0}   /* (avisa: mientras se lee el aviso del descanso, sin el consejo del saque, que en el móvil quedaba a medias debajo) */
.pel-root.paneled .pel-exit,.pel-root.paneled .pel-q,.pel-root.paneled .pel-call,.pel-root.paneled .pel-tip,.pel-root:has(.pel-menu.on) :is(.pel-tip,.pel-q,.pel-golpe,.pel-com,.pel-call){visibility:hidden}
/* la ficha del rival: cómo corre, cuánto pega, sus manos, sus golpes preferidos y de qué tener cuidado */
.pf{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;min-width:0}.pf>b{flex:1 1 100%}.pf .pf-k{color:#fff}
.pf .pf-sh{flex:1 1 100%;font-size:var(--fs-sm)}.pf .pf-sh em{font-style:normal;margin-right:12px;white-space:nowrap}.pf .pf-sh em i{font-style:normal;color:#ff7ac8;letter-spacing:1px}
.pf p strong{color:#ffb9a8}
.pel-pairs{margin:0 0 8px;font-size:var(--fs-sm);line-height:1.45;color:#d8cff0}
/* las partes del frontón: el botón junto al título y la ficha de cada parte, abajo */
.pel-chip{position:relative;min-height:40px;margin-left:8px;border:1px solid rgba(255,255,255,.08);background:rgba(255,122,200,.12);color:#ff7ac8;border-radius:999px;padding:4px 12px;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;cursor:pointer;vertical-align:middle}
/* (el nivel que se propone tras un partido muy fácil o muy duro: match.js, nivelDicho) */
.pel-lv5 button[data-prueba]{position:relative;border-color:#ffc94d!important}
.pel-lv5 button[data-prueba]::after{content:attr(data-prueba);position:absolute;right:8px;top:0;transform:translateY(-55%);padding:3px 7px;border-radius:6px;background:#ffc94d;color:#2a1650;font:800 11px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase}
.pel-tour{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);width:min(560px,calc(calc(100vw / var(--z, 1)) - 32px));padding:8px 16px;border-radius:16px;background:linear-gradient(180deg,rgba(50,19,111,.95),rgba(28,11,58,.95));border:1px solid rgba(255,255,255,.08);pointer-events:auto;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.pel-tour b{display:block;font-family:var(--pel-display,'MZ Display','MZ Texto',sans-serif);font-size:var(--fs-lg);font-weight:400;color:#ff7ac8}
.pel-tour p{margin:4px 0 8px;font-size:var(--fs-sm);line-height:1.3}.pel-tour div{display:flex;gap:8px;justify-content:flex-end}
.pel-tour button{border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-weight:900;padding:8px 16px;min-height:44px;cursor:pointer}
.pel-tour button.go{background:linear-gradient(180deg,#ffc2ec,#ff7ac8 50%,#ff3dbd);color:#2a0638;border:0}
@media (max-width:560px){
  .pel-tip{max-width:calc(calc(100vw / var(--z, 1)) - 32px);bottom:auto;top:calc(env(safe-area-inset-top,0px) + 64px)}}
/* (y en un iPad de pie, también arriba: abajo pisaba el botón «Dejada». 28 dic 2026) */
@media (orientation:portrait) and (min-width:561px){html.tactil .pel-tip{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 72px)}}
@media (max-height:520px){.pel-hit{width:94px;height:94px;font-size:var(--fs-lg)}.pel-drop{width:68px;height:68px;font-size:var(--fs-xs)}.pel-gcol{--esp:58px;gap:8px}
  .pel-tip{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 48px);max-width:calc(calc(100vw / var(--z, 1)) - 240px);font-size:var(--fs-sm);padding:8px 12px}
  .pel-call{top:calc(env(safe-area-inset-top,0px) + 56px);padding:12px 20px}
  .pel-card{width:min(780px,100%);padding:16px 16px 12px}.pel-card h2{font-size:var(--fs-xl)}.pel-card .pel-sub{margin-bottom:8px}
  .pel-card ol{columns:2;column-gap:24px;font-size:var(--fs-sm);margin-bottom:8px}.pel-card li{break-inside:avoid;margin-bottom:4px}
  .pel-card .pel-ctrl{font-size:var(--fs-sm);padding:8px 8px;margin-bottom:8px}.pel-levels{margin-bottom:8px}.pel-levels button{padding:8px 8px}
  .pel-go{padding:8px 16px;font-size:var(--fs-md)}.pel-card .pel-big{font-size:var(--fs-3xl);margin:2px 0}.pel-card .pel-fact{margin:8px 0 8px;font-size:var(--fs-sm)}}
/* móvil en horizontal con poca altura: título y marcador en una línea, sin la etiqueta «Nivel» (el grupo la lleva como
   aria-label) y los niveles junto a los botones de jugar, para que todo quepa sin desplazar */
@media (orientation:landscape) and (max-height:440px){
  .pel-panel{padding-top:calc(env(safe-area-inset-top,0px) + 8px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}
  .pel-card{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:12px;padding:8px 16px 12px;border-radius:18px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>*{flex:1 1 100%}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>h2{flex:0 0 auto;margin-bottom:8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-sub{flex:1 1 0;min-width:0;margin-bottom:8px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-lbl{display:none}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels{flex:3 1 0;min-width:0;margin:0;align-self:center;flex-wrap:nowrap}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels button{min-width:0;min-height:44px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels+.pel-row{flex:2 1 0;min-width:0;align-self:center}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-levels+.pel-row .pel-go{min-height:44px}
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-court{margin-bottom:8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-lv5 button{flex:1 1 auto;min-width:max-content;padding:4px 6px;font-size:var(--fs-xs);text-transform:none;letter-spacing:0}   /* (cada nivel entero: «Iniciación» no se parte; cada botón del ancho de su nombre) */
  :is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-mod{flex:1 1 100%;margin:0 0 8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-mod button{min-height:44px;padding:4px 8px}:is(.pel-card,.pel-card:where(.mas)>.pel-lado)>.pel-pairs{margin-bottom:8px;font-size:var(--fs-xs)}
  .pel-card.mas>.pel-sub,.pel-card.mas>.pel-lado>.pel-sub{display:none}.pel-opts{display:contents}.pel-card.mas>h2,.pel-card.mas>.pel-lado>h2{align-self:center;margin-bottom:8px}
  .pel-otabs{flex:1 1 0;min-width:0;margin-bottom:8px}.pel-opane{flex:1 1 100%}.pel-opane .pel-mod{margin-bottom:8px}.pel-opane .pel-mod button{min-height:44px;padding:4px 8px}.pel-opane .pel-pairs{margin:0 0 8px;font-size:var(--fs-xs)}
  .pel-balls{margin-bottom:8px}
  .pel-orow{margin-bottom:8px}.pel-orow .pel-switch{min-height:44px;padding:4px 12px}
  /* (la pestaña «Partido», entera sin desplazar: cada rótulo a la izquierda de su grupo en vez de encima, los dos
     interruptores en una fila y sin el párrafo de la elección de material, que se explica al elegirlo) */
  .pel-opane[data-pane="0"]{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;align-items:center}
  .pel-opane[data-pane="0"]>*{margin:0}.pel-opane[data-pane="0"]>:is(.pel-mod,.pel-pairs,.pel-orow){grid-column:1/-1}
  .pel-opane[data-pane="0"] .pel-ballwhat{display:none}.pel-opane[data-pane="0"]{margin-bottom:8px}
  @media (max-height:380px){.pel-opane[data-pane="0"]{row-gap:4px;margin-bottom:4px}}
  .pel-opane[data-pane="1"],.pel-opane[data-pane="2"]{max-height:calc(calc(100dvh / var(--z, 1)) - 156px);overflow:auto;overscroll-behavior:contain}
  .pel-opane ol{columns:2;column-gap:24px;margin-bottom:8px}.pel-opane .pel-ctrl{margin-bottom:8px}}
@media (hover:hover) and (pointer:fine){.pel-stick,.pel-stickhint{display:none}}
/* zona táctil de 44 px en las píldoras pequeñas (el dibujo no cambia) */
.pel-chip::before{content:'';position:absolute;inset:-8px -4px}
/* quién juega contra quién: las cartas de los pelotaris (ui/sportCard.js, las del cuadro del torneo y la Gran final), las
   tuyas de tu color a la izquierda, el «VS» y las del rival; al tocar una, su ficha. En una pantalla tumbada las cartas
   van a la izquierda, con todo el alto de la ventana, y lo demás (.pel-lado: el título, el frontón, «Más opciones», el
   nivel y los botones) en una columna a su derecha, que no baja de 280 px; de pie, las cartas arriba y lo demás debajo.
   El ancho de la carta, --cw, lo mide match.js (intro, encaja) con el sitio que queda: mano a mano salen de 136 px o
   más, con sus seis cifras en dos columnas; por parejas, dos por lado, el delantero encima del zaguero. Con «Más
   opciones» abierto las cartas se apartan y la columna se deshace (display:contents): la ventana de siempre */
.pel-rv{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px}
.pel-team{flex:none;display:flex;flex-direction:column;gap:8px}
.pel-vs .gx-card{--w:var(--cw,140px)!important}
.pel-vs-x{flex:none;min-width:32px;text-align:center;font:400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.02em;background:linear-gradient(180deg,#fff,#ff7ac8);-webkit-background-clip:text;background-clip:text;color:transparent}   /* (el mismo «VS» que el del cuadro del torneo) */
.pel-lado{display:contents}.pel-pres .pel-row{margin-left:0;margin-right:0;padding-left:0;padding-right:0}
/* (con «Más opciones» abierto sobra la línea del campeonato: así la vista cabe sin desplazar) */
.pel-card.pel-pres.mas>.pel-lado>.pel-sub{display:none}
.pel-sub .pel-durc{margin-left:0;background:rgba(90,209,255,.14);color:#5ad1ff;border-color:rgba(90,209,255,.5)}.pel-sub .pel-durc::after{content:'';display:inline-block;width:5px;height:5px;margin:0 0 2px 6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.pel-mas{display:flex;align-items:center;gap:8px;margin:0 0 8px}.pel-mas .pel-more{flex:1 1 0;width:auto;min-width:0;margin:0}.pel-mas .pel-chip{flex:none;margin:0;min-height:44px}
@media (max-width:520px){.pel-pres .pel-sum{display:none}}
@media (max-width:440px){.pel-card.pel-pres{padding-left:16px;padding-right:16px}}
@media (orientation:landscape){
  .pel-card.pel-pres{width:min(960px,100%)}
  .pel-card.pel-pres:not(.mas){display:flex;flex-wrap:nowrap;align-items:center;gap:16px}
  .pel-card.pel-pres:not(.mas)>.pel-rv{flex:none;margin:0}
  .pel-card.pel-pres:not(.mas)>.pel-lado{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:12px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>*{flex:none;margin:0}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lbl{margin-bottom:-4px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-row{position:static;padding:0;background:none}
  .pel-card.pel-pres:not(.mas) .pel-sum{display:none}   /* (el resumen de lo elegido no cabe entero en la columna) */
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button{grid-column:span 2;min-width:0}.pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button:nth-child(n+4){grid-column:span 3}
}
/* (en el móvil tumbado: el mismo relleno arriba que abajo, todo más junto y sin el rótulo «Nivel», que el grupo lo lleva
   como aria-label) */
@media (orientation:landscape) and (max-height:500px){
  .pel-card.pel-pres:not(.mas){padding:12px 16px}
  .pel-card.pel-pres:not(.mas)>.pel-lado{gap:8px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lbl{display:none}
  .pel-vs-x{font-size:var(--fs-xl)}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-lv5 button{min-height:44px;padding:4px 8px}
  .pel-card.pel-pres:not(.mas)>.pel-lado>.pel-row .pel-go{min-height:44px}
}
.pel-wide{display:block;width:100%;margin:0 0 12px}
/* el frontón: su dibujo, su nombre y lo que se nota al jugar en él (al tocarlo, qué pasa con cada cosa) */
.pel-court{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:0 0 12px;padding:4px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(255,122,200,.08);color:#fff;font:inherit;text-align:left;cursor:pointer}
.pel-court svg{flex:none;width:48px;height:36px}.pel-court-t{display:flex;flex-direction:column;gap:2px;min-width:0}
.pel-court-t b{font-size:var(--fs-sm);font-weight:900;line-height:1.3}.pel-court-t span{display:flex;flex-wrap:wrap;gap:4px}
.pel-court-t i{font-style:normal;font-size:var(--fs-xs);font-weight:800;line-height:1.3;padding:0 8px;border-radius:999px;background:rgba(255,255,255,.1);color:#ff7ac8}
.pel-court-what{margin:-4px 0 12px;font-size:var(--fs-sm);line-height:1.45;color:#e6def7}.pel-court-what b{color:#ff7ac8}
/* «Más opciones»: plegado, con lo elegido a la vista */
/* «Más opciones»: un botón con lo elegido a la vista. Al tocarlo, el mismo panel pasa a la vista de opciones, en
   pestañas (Partido, Reglas, Controles), en vez de alargarse: quién juega y el frontón se apartan, y el nivel y los
   botones de jugar siguen abajo */
.pel-more{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:0 0 8px;padding:0;border:0;background:none;color:#cbbcf0;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;text-transform:uppercase;letter-spacing:.1em;text-align:left;white-space:nowrap;cursor:pointer}
.pel-more::before{content:'';flex:none;width:8px;height:8px;border:solid #ff7ac8;border-width:0 2px 2px 0;transform:rotate(-45deg);margin:0 4px 0 2px}
.pel-more .pel-sum{margin-left:auto;padding-left:12px;min-width:0;font-size:var(--fs-xs);font-weight:800;letter-spacing:0;text-transform:none;color:#ff7ac8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-card.mas :is(.pel-rv,.pel-court,.pel-court-what,.pel-mas){display:none}
/* (en el móvil tumbado, también la cabecera: las opciones, las reglas y los dibujos de los golpes se quedan con el sitio) */
@media (max-height:460px){.pel-card.mas :is(.pv-cab,.pv-datos){display:none!important}}
.pel-opts[hidden],.pel-opane[hidden]{display:none}
.pel-otabs{display:flex;align-items:stretch;gap:4px;margin:0 0 12px}
.pel-otabs button{flex:1 1 0;min-width:0;min-height:44px;padding:0 8px;border:0;border-radius:999px;background:none;color:#cbbcf0;font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
.pel-otabs button[aria-selected=true]{color:#fff;background:var(--btn-on,#7a42ea)}
.pel-otabs .pel-back{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:0 12px 0 4px;color:#ff7ac8;letter-spacing:.04em}
.pel-otabs .pel-back::before{content:'';width:8px;height:8px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}
.pel-opane{animation:pel-pane .18s ease both}@keyframes pel-pane{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.pel-opane ol{margin:0 0 12px}.pel-opane .pel-ctrl{margin:0 0 12px}
.pel-orow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center;margin:0 0 12px}
.pel-orow .pel-ballwhat,.pel-orow .pel-switch{margin:0}.pel-orow .pel-ballwhat{grid-row:span 2}
/* (de pie, en el móvil: los dos interruptores uno debajo del otro, a lo ancho, y sin el párrafo de la elección de material,
   como en el móvil tumbado: se explica al elegirlo. Antes, el párrafo en una columna estrecha y la pestaña se pasaba 226 px) */
@media (orientation:portrait) and (max-width:600px){.pel-orow{grid-template-columns:minmax(0,1fr);gap:8px}.pel-orow .pel-ballwhat{display:none}}
.pel-lv5 button{min-width:0;font-size:var(--fs-sm)}
/* móvil muy estrecho de pie: los niveles bajan a otra fila en vez de pisarse y «Volver al pueblo» parte en dos líneas */
@media (orientation:portrait) and (max-width:400px){.pel-lv5 button{flex:1 1 auto;min-width:max-content}}
@media (orientation:portrait) and (max-width:360px){.pel-row .pel-go{white-space:normal;font-size:var(--fs-lg);line-height:1.1}}
/* tu energía: grande, abajo en el centro (entre el joystick y los botones); verde, amarilla y roja al cansarte */
@keyframes pel-low{to{box-shadow:none}}
/* el descanso: a la derecha de tu energía (de pie, encima), con los que te quedan; pedido, en rosa; descansando, «Seguir»;
   cansado y con descansos, brilla */
/* interruptores de «Más opciones» (la cámara dinámica) */
.pel-switch{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:0 0 12px;padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;font:inherit;text-align:left;cursor:pointer}
.pel-switch span{flex:1;display:flex;flex-direction:column;gap:2px}.pel-switch b{font-size:var(--fs-sm);font-weight:900;line-height:1.3}.pel-switch small{font-size:var(--fs-xs);font-weight:600;line-height:1.3;color:#d8cff0}
.pel-switch i{flex:none;position:relative;width:48px;height:28px;border-radius:999px;background:rgba(255,255,255,.18);transition:background .15s}
.pel-switch i::after{content:'';position:absolute;top:4px;left:4px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}
.pel-switch[aria-checked=true] i{background:#ff2bd6}.pel-switch[aria-checked=true] i::after{transform:translateX(20px)}
/* la pelota: cinco botones con su bote dibujado y, debajo, lo que hace la elegida */
.pel-balls{display:grid;grid-template-columns:auto repeat(5,minmax(0,1fr));align-items:center;gap:4px}
.pel-balls>small{padding-right:8px;font-size:var(--fs-xs);font-weight:900;color:#cbbcf0;text-transform:uppercase;letter-spacing:.04em}
.pel-balls button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:58px;padding:4px 4px 8px;line-height:1.15;white-space:normal;text-align:center}
.pel-balls button span{font-size:var(--fs-xs);font-weight:800}
.pel-balls button[aria-pressed=true] svg{color:#fff}.pel-balls button svg{color:#c9b2ff}
.pel-ballwhat{margin:8px 0 12px;font-size:var(--fs-sm);line-height:1.45;color:#e7defa}
/* el momento justo: un aro que se cierra sobre el botón de golpe; cuando lo toca, suelta. Fucsia y brillante en el momento */
.pel-tring{position:absolute;inset:-4px;border-radius:50%;border:3px solid #fff;pointer-events:none;opacity:0;transform:scale(1.9);will-change:transform,opacity}
.pel-tring.on{opacity:.9}.pel-tring.now{border-color:#fff;box-shadow:0 0 22px #ff2bd6;opacity:1}
.pel-hit .pel-hl{position:relative;z-index:1}

/* ordenador (pantalla grande): las ventanas del partido más anchas y con la letra a su tamaño */
@media (min-width:1200px) and (min-height:560px){
  .pel-card{width:min(1000px,100%);padding:32px 40px 24px}.pel-card ol{columns:2;column-gap:40px}.pel-card li{break-inside:avoid}.pel-card h2{font-size:var(--fs-3xl)}.pel-card .pel-sub{font-size:var(--fs-md)}
  .pel-card li,.pel-card .pel-ctrl,.pel-pairs{font-size:var(--fs-md)}.pel-go{min-height:56px}.pel-levels button{min-height:48px}
  .pel-card.pel-pres.mas{padding-top:24px}
}
/* la elección de material (material.js): un desplegable con cómo quieres tus pelotas y, debajo, cuáles son, cada una con
   su número, lo viva que es y su peso */
.pel-card.pel-matcard{width:min(560px,100%)}
.pel-msel{display:grid;gap:6px;margin:0 0 12px}.pel-msel>span{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff9ad8}
.pel-mseg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pel-mseg button{min-height:44px;padding:4px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.08);background:rgba(20,8,40,.55);color:#fff;font:700 var(--fs-md)/1.1 'MZ Texto',sans-serif;cursor:pointer;touch-action:manipulation}
.pel-mseg button[aria-checked=true]{background:rgba(131,56,236,.6);border-color:#c9a6ff;box-shadow:none}
.pel-matcard .pel-mgo{position:sticky;bottom:-16px;margin:0 -24px -16px;padding:8px 24px 16px;background:linear-gradient(180deg,rgba(18,5,42,0),#12052a 14px)}
.pel-matcard .pel-mgo .pel-go{touch-action:manipulation}
.pel-mchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
.pel-mchip{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08)}
.pel-mchip svg{width:30px;height:30px}.pel-mchip b{font:900 var(--fs-sm)/1.1 var(--f-cond,'MZ Texto'),sans-serif}.pel-mchip small{font-size:var(--fs-xs);color:#cbc2e0;white-space:nowrap}
.pel-mat-what{margin:0 0 12px;font-size:var(--fs-sm);color:#d8cff0;line-height:1.35}
.pel-mrv{margin:-4px 0 12px;font-size:var(--fs-xs);color:#b9addb}.pel-mrv:empty{display:none}
/* la fila de los botones del panel (Ahora no y ¡A jugar!): con su hueco entre ellos y pegada abajo si el panel se
   desplaza. En «Partido de pelota: menos cosas en pantalla» se borró sin querer junto a otra regla y los dos botones
   quedaban pegados el uno al otro. Sin fondo propio: solo cuando el panel no cabe y se desplaza (clase .desliza, hud.js,
   panel) lleva un fundido al color del pie del panel, para que lo de debajo no asome entre los botones. Hasta el 12 de
   noviembre de 2026 llevaba siempre un fondo liso, y en un panel corto, como el de «Sí, salir», se veía un recuadro
   oscuro detrás de los botones */
.pel-row{display:flex;gap:12px;position:sticky;bottom:-16px;z-index:1;margin:8px -4px -8px;padding:8px 4px;background:none}
.pel-card.desliza .pel-row{background:linear-gradient(rgba(18,5,42,0),#12052a 10px)}
.pel-row .pel-go{flex:1 1 0;min-width:0;white-space:nowrap}
@media (max-width:440px){.pel-row{flex-direction:column-reverse}.pel-row .pel-go{flex:none;width:100%}}
.pel-row .pel-go:disabled{opacity:.45;cursor:default;box-shadow:none}
@media (max-height:500px){.pel-msel{margin-bottom:8px}.pel-mseg button{min-height:40px}.pel-matcard .pel-mgo{bottom:-12px;margin:0 -16px -12px;padding:6px 16px 12px}.pel-mchip svg{width:24px;height:24px}.pel-mat-what{margin-bottom:8px}}
/* la experiencia en el panel del final: el nivel con su barra y lo que ha subido cada cualidad, en cuatro casillas */
/* el resumen del partido (match.js, estBloque): cada cifra, la tuya y la del rival, con el color de cada uno */
/* el final: a la izquierda el resultado, el momento clave y la experiencia; a la derecha las estadísticas y el mapa de
   golpes. En dos columnas cuando hay sitio (móvil tumbado y ordenador): en una sola, el nivel quedaba debajo de los
   botones */
.pel-fin{display:block}
.pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin:0 0 16px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}.pel-fin-a:not(:empty)+.pel-fin-b{margin-top:16px}
@media (min-width:600px){.pel-fin .pel-fin-a+.pel-fin-b{margin-top:0}}
/* el resultado en la cabecera del final: el tanteo entre los dos nombres, cada uno con su color, y las fichas a la derecha */
.pel-card .pel-sub:has(.pel-marca){display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px}.pel-sub:has(.pel-marca) .pel-chip{margin-left:auto;min-height:32px}@media (max-width:440px){.pel-sub:has(.pel-marca) .pel-chip{margin-left:0}}
.pel-marca{display:inline-flex;align-items:baseline;gap:12px;min-width:0}.pel-marca i{font-style:normal;white-space:nowrap}.pel-marca i.azul{color:#b9b1ff}.pel-marca i.rojo{color:#ff9cc8}
.pel-marca b{font:400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);color:#fff;letter-spacing:.02em;white-space:nowrap;text-shadow:0 3px 0 rgba(7,2,15,.5)}
@media (min-width:600px){.pel-fin{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:0 16px;align-items:start}}
.pel-clave{margin:4px 0 12px;padding:10px 14px;border-radius:8px;background:linear-gradient(100deg,rgba(255,43,214,.16),rgba(123,47,247,.12));border:1px solid rgba(255,255,255,.08)}
.pel-clave b{display:block;font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#ff7ac8}
.pel-clave p{margin:4px 0 0;font-size:var(--fs-sm);font-weight:700;line-height:1.35;color:#fff}
.pel-mapa{margin:0 0 12px;padding:10px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-mapa svg{display:block;width:100%;height:auto;margin-top:8px}
.pel-mapa text{font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;fill:#cbbcf0}
/* los comentarios (comenta.js): un rótulo de retransmisión abajo en el centro, entre el joystick y los botones, con la
   inicial y el nombre de quien habla (rosa cuando narra; lila cuando explica la jugada); en vertical, a lo ancho
   y por encima de los botones. También en la repetición: es cuando más se comenta */
.pel-com{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translate(-50%,8px);width:max-content;max-width:min(calc(100vw / var(--z, 1) - 420px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px)),520px);display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:center;padding:8px 14px 8px 10px;background:rgba(7,2,15,.88);border-left:3px solid var(--cc,#ff2bd6);border-radius:3px;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;--cc:#ff2bd6}
.pel-com.on{opacity:1;transform:translate(-50%,0)}.pel-com.e{--cc:#9d8cff}
.pel-com .pc-q{grid-row:1/3;width:30px;height:30px;border-radius:50%;background:var(--cc);display:grid;place-items:center;font:400 var(--fs-md)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);color:#fff;font-style:normal}
.pel-com b{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--cc)}.pel-com b small{font:inherit;color:#cbbcf0;letter-spacing:.04em}
.pel-com p{margin:2px 0 0;font-size:var(--fs-sm);font-weight:600;line-height:1.3;color:#fff}
/* (el dato de la pelota, cuando sacas tú: el mismo rótulo, sin el micrófono, en dorado y seguido, como en «Preparando el frontón»; y arriba, sobre la pared, que abajo tapaba al
   que saca; 29 dic 2026, match.js cuentaDato) */
.pel-com.d{--cc:#ffd166;grid-template-columns:minmax(0,1fr);bottom:auto;top:calc(env(safe-area-inset-top,0px) + 72px)}.pel-com.d p{margin:0;font-size:var(--fs-md)}.pel-com.d b{font-size:var(--fs-sm)}
@media (hover:hover) and (pointer:fine){.pel-com.d{max-width:640px}.pel-com.d p{font-size:18px}.pel-com.d b{font-size:var(--fs-md)}}
/* LOS RÓTULOS DEL PARTIDO, CON ESTILO DE RETRANSMISIÓN (el autor, 17 de noviembre de 2026: «todos los rótulos que salen
   durante el partido tienen que tener un estilo mucho más FIFA, más dinámico, mucho más moderno»). Un mismo lenguaje en
   todos: franjas inclinadas (sesgadas 14°) en vez de burbujas redondeadas, un bloque del color de quien gana el tanto o de
   quien golpea, letra condensada en cursiva y en mayúsculas, y un barrido rápido al entrar (la franja se abre de izquierda
   a derecha y el texto llega detrás, por capas) y al salir (se cierra hacia la derecha), con un destello que cruza una vez.
   Solo se animan transform y opacity. Lo que no volvió: letras que caen o botan, pelotas que cruzan y temblores */
.pel-call{background:none!important;border:0!important;border-radius:0;box-shadow:none!important;padding:13px 40px 13px 46px;text-align:left;opacity:1;transform:translateX(-50%);visibility:hidden;isolation:isolate;transition:visibility 0s .26s;--pc:#ff2bd6;--sk:-14deg}
.pel-call.on{visibility:visible;transition:none}
.pel-call::before{content:'';position:absolute;inset:0;z-index:-2;background:linear-gradient(100deg,rgba(12,5,30,.95),rgba(36,13,78,.93));box-shadow:0 14px 34px rgba(0,0,0,.42),inset 0 -2px 0 rgba(255,255,255,.14);transform:skewX(var(--sk)) scaleX(0);transform-origin:right;transition:transform .22s cubic-bezier(.7,0,.84,0)}
.pel-call.on::before{transform:skewX(var(--sk)) scaleX(1);transform-origin:left;transition:transform .34s cubic-bezier(.16,1,.3,1)}
.pel-call::after{content:'';position:absolute;top:0;bottom:0;left:-4px;width:24px;z-index:-1;background:var(--pc);box-shadow:0 0 18px color-mix(in srgb,var(--pc) 60%,transparent);transform:skewX(var(--sk)) scaleY(0);transform-origin:bottom;transition:transform .16s}
.pel-call.on::after{transform:skewX(var(--sk)) scaleY(1);transform-origin:top;transition:transform .28s .1s cubic-bezier(.16,1,.3,1)}
.pel-call>*{opacity:0;transform:translateX(-22px);transition:opacity .12s,transform .12s}
.pel-call.on>*{opacity:1;transform:none;transition:opacity .22s .14s,transform .4s .14s cubic-bezier(.16,1,.3,1)}
.pel-call.on>p{transition-delay:.2s}.pel-call.on>.pel-kantari{transition-delay:.26s}.pel-call.on>.pel-racha{transition-delay:.32s}
.pel-call h3{position:relative;overflow:hidden;font-style:italic;text-transform:uppercase;letter-spacing:.02em;text-shadow:0 3px 0 rgba(7,2,15,.55)}
.pel-call h3::after{content:'';position:absolute;inset:-20% auto -20% 0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-140%) skewX(-18deg);opacity:0}
.pel-call.on h3::after{animation:pel-destello .7s .3s cubic-bezier(.4,0,.2,1) both}
@keyframes pel-destello{0%{transform:translateX(-140%) skewX(-18deg);opacity:1}100%{transform:translateX(380%) skewX(-18deg);opacity:1}}
.pel-call p{font:800 var(--fs-sm)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d9ccff}
.pel-call .pel-kantari{font-style:italic}
.pel-call.c-azul{--pc:#4b5bff}.pel-call.c-rojo{--pc:#ff2e88}
.pel-root.final .pel-call{animation:none;background:none!important}
.pel-root.final .pel-call::before{background:var(--cta,linear-gradient(100deg,#d0189f,#6a2ff0))}.pel-root.final .pel-call{--pc:#ffd36a}
.pel-call .pel-racha{border-radius:2px;animation:none}
.pel-call.on>.pel-racha{transform:skewX(-12deg)}.pel-call>.pel-racha{transform:skewX(-12deg) translateX(-22px)}
/* EL MARCADOR PLANO QUE SE CONVIERTE EN «¡TANTO!» (18 de noviembre de 2026; el autor quiere la interfaz del partido con el
   lenguaje de los juegos de fútbol de ahora, sin copiar su marca ni sus colores). El marcador: bloques planos de color,
   sin degradados ni marco redondeado, el nombre sobre el color de cada uno y las dos cifras juntas en medio sobre morado
   noche; «a cuántos tantos» va aparte, en su ficha de oro a la izquierda. Al hacerse un tanto, una franja del color de
   quien lo gana barre el marcador entero desde su lado con lo que canta el juez, se queda un segundo y sale por el otro
   lado dejando ver el tanteo nuevo. Debajo entra, desde la derecha, quién lo ha hecho, con su carta. Solo transform y
   opacity; nada bota ni tiembla. Antes: un rótulo grande en medio de la pantalla, encima del frontis */
/* (.pel-root delante: más abajo, el bloque de la barra de arriba le vuelve a poner fondo, raya y recorte al marcador) */
.pel-root .pel-top{background:none!important;border-top:0;box-shadow:none!important;overflow:visible;border-radius:0!important}
.pel-root .pel-top .pel-score{position:relative;gap:0;overflow:visible}
.pel-side{background:rgba(10,4,26,.92)}
.pel-side.pel-red .ps-cab{background:#e0147e}.pel-side.pel-blue .ps-cab{background:#3f37e8}
.ps-cab{height:32px;padding:0;gap:0}
.ps-cab>b{align-self:stretch;display:grid;place-items:center;min-width:38px;padding:0 4px;background:#0c051e;color:#fff;font-size:var(--fs-xl);font-style:italic}
.pel-side[data-side=rival] .ps-cab>b{box-shadow:inset 1px 0 0 rgba(255,255,255,.2)}
.pel-root .pel-mid{display:grid;position:absolute;right:calc(100% + 6px);top:0;height:32px;max-width:none;padding:0 10px;background:rgba(10,4,26,.92);box-shadow:inset 3px 0 0 #ffd36a;color:#ffd36a;white-space:nowrap}
.pel-root .pel-mid:empty{display:none}
@media (max-width:560px){.pel-root .pel-mid{display:none}}
.pel-side.gana .ps-cab{animation:none}
.pel-side b.sube{animation:pel-cifra .36s cubic-bezier(.16,1,.3,1) both}
.pel-top.tantea .pel-side b.sube{animation-delay:1.42s}
@keyframes pel-cifra{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}
.pel-tanto{position:absolute;inset:0;z-index:3;pointer-events:none;--s:1;--tc:#3f37e8}
.pel-tanto.der{--s:-1}.pel-tanto.rojo{--tc:#e0147e}
/* (la franja crece desde el lado de quien gana y se encoge hacia el otro, con scaleX y translateX: sin recortar nada con
   overflow, que con capas animadas dentro dejaba un bloque oscuro suelto abajo en la pantalla) */
.pel-tanto>u,.pel-tanto>i{position:absolute;inset:0;transform-origin:left;transform:scaleX(0)}
.pel-tanto.der>u,.pel-tanto.der>i{transform-origin:right}
.pel-tanto>u{background:#ffd36a}.pel-tanto>i{background:var(--tc)}
.pel-tanto>b{position:absolute;inset:0;display:grid;place-items:center;padding:0 8px;font:italic 400 var(--fs-2xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;color:#fff;text-shadow:0 2px 0 rgba(7,2,15,.35);opacity:0}
.pel-tanto.on>u{animation:pel-banda 1.78s both}.pel-tanto.on>i{animation:pel-banda 1.7s .07s both}.pel-tanto.on>b{animation:pel-banda-tx 1.7s .07s both}
@keyframes pel-banda{0%{transform:translateX(0) scaleX(0);animation-timing-function:cubic-bezier(.16,1,.3,1)}17%,84%{transform:translateX(0) scaleX(1);animation-timing-function:cubic-bezier(.7,0,.84,0)}100%{transform:translateX(calc(var(--s) * 100%)) scaleX(0)}}
@keyframes pel-banda-tx{0%,5%{opacity:0;transform:translateX(calc(var(--s) * -44px));animation-timing-function:cubic-bezier(.16,1,.3,1)}22%,80%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.7,0,.84,0)}90%,100%{opacity:0;transform:translateX(calc(var(--s) * 44px))}}
/* (quién hace el tanto, con su carta: debajo del marcador y de su ancho, como la lista de goleadores) */
.pel-autor{position:absolute;top:calc(100% + 8px);right:0;width:100%;pointer-events:none;visibility:hidden;transition:visibility 0s .22s;--tc:#3f37e8}
.pel-autor.rojo{--tc:#e0147e}.pel-autor.on{visibility:visible;transition:none}
.pa-in{display:flex;align-items:stretch;background:rgba(10,4,26,.94);box-shadow:inset 0 -3px 0 var(--tc);opacity:0;transform:translateX(48px);transition:transform .2s cubic-bezier(.7,0,.84,0),opacity .2s}
.pel-autor.on .pa-in{opacity:1;transform:none;transition:transform .36s .2s cubic-bezier(.16,1,.3,1),opacity .2s .2s}
.pa-carta{position:relative;flex:none;width:58px;height:68px;overflow:hidden;background:var(--tc)}.pa-carta:empty{display:none}
/* (13 dic 2026: con las figuras encuadradas —tools/encuadra-figuras.py: los ojos de todas en el mismo punto y sitio arriba para el moño
   más alto—, la cara algo más grande: el moño de Amaia llega justo al borde y nadie se corta) */
.pa-carta img{position:absolute;left:50%;top:2px;height:250%;width:auto;max-width:none;transform:translateX(-50%)}
.pa-tx{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:9px 12px;min-height:50px}
.pa-tx small{font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ffd36a}
.pa-tx b{font:italic 400 var(--fs-xl)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:3px}
.pa-tx em{display:flex;align-items:center;gap:4px;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff}.pa-tx em:empty,.pa-tx small:empty{display:none}
.pa-tx em svg{width:12px;height:12px;color:#ffd36a;flex:none}
.pel-root.calling .pel-golpe{opacity:0}
@media (prefers-reduced-motion:reduce){.pel-tanto.on>u{animation:none}.pel-tanto.on>i,.pel-tanto.on>b{animation:pel-banda-q 1.7s both}.pa-in,.pel-autor.on .pa-in{transition:none}}
@keyframes pel-banda-q{0%,84%{transform:none;opacity:1}100%{transform:none;opacity:0}}
body.alto-contraste .ps-cab,body.alto-contraste .pa-in,body.alto-contraste .pel-root .pel-mid{background:#160736}
/* (la repetición y lo mejor del partido, con la misma franja) */
.pel-rep small,.pel-hl-que{border-radius:2px}
/* EL RESTO DE LA INTERFAZ DEL PARTIDO, CON EL MISMO LENGUAJE DEL MARCADOR (18 de noviembre de 2026): bloques planos, sin
   degradados, sin franjas torcidas y con los colores del juego (morado noche, magenta, azul y oro).
   · Botones de acción: redondos, de cara lisa y con un anillo dentro. El golpe, magenta con anillo blanco; cortada y dejada,
     morado noche con el anillo de su color (magenta y azul). Antes, discos con degradado y sin anillo.
   · El nombre del golpe y el aviso grande: la misma ficha plana del marcador, sin sesgar.
   · La repetición: fichas pegadas («Repetición» en magenta, desde quién en noche, cámara lenta en oro).
   · Menús (presentación, opciones y pausa): cabecera gruesa en cursiva con su raya magenta, volver y cerrar en un botón
     redondo blanco, y lo elegido con borde blanco y una marca de oro en la esquina, en vez de un relleno lila. */
.pel-root .pel-btn{position:relative}
/* Botones minimalistas y transparentes (19 de noviembre de 2026; el autor, primero: «los botones son muy llamativos y
   quitan mucha atención visual»; y después: «quiero el botón de sprint, pero quiero que los botones tengan un diseño más
   minimalista, y que sean transparentes pero mantengas los bordes de colores y las animaciones»). Sin relleno (solo un
   velo oscuro muy leve para que la letra se lea sobre la pared clara), la letra blanca con sombra y un único aro fino
   en el borde, del color de cada botón: GOLPE magenta, CORTADA turquesa, DEJADA azul y ESPRINT oro. Las
   animaciones, las de siempre: GOLPE late cuando la pelota está a tiro (pel-pulse); ESPRINT, mientras corres a tope,
   se ilumina y late en oro; y el aro de la carga, al pulsar, como estaba. Sin energía, el esprint se apaga.
   Ya publicados, el autor (19 nov, noche): «dale un poco más de color a los botones, que no sean transparentes del todo,
   porque si no, no se ven». El relleno es ahora su mismo color, oscurecido y a algo más de media opacidad (color-mix con
   un oscuro neutro): se ve el partido a través, pero el botón se distingue en la pared clara y en la oscura. Y después
   («diferentes colores para cortada y para dejada, que ahora mismo tienen el mismo color»): CORTADA turquesa y DEJADA
   azul, lejos del magenta de GOLPE y del oro de ESPRINT (antes, rosa y lila, que con el relleno se veían iguales). */
.pel-root .pel-btn{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);background:color-mix(in srgb,var(--anillo) 36%,rgba(8,8,16,.42));--anillo:rgba(255,255,255,.7);transition:transform .08s,filter .08s,background-color .2s,opacity .2s}
.pel-root .pel-btn::before{content:'';position:absolute;inset:0;border-radius:50%;border:2.5px solid var(--anillo);box-shadow:0 0 6px -1px var(--anillo),inset 0 0 6px -2px var(--anillo);pointer-events:none;transition:border-color .2s}
.pel-root .pel-hit{--anillo:#ff3fb4}
.pel-root .pel-hit::before{border-width:3px}
.pel-root .pel-dejada{--anillo:#4b8bff}
.pel-root .pel-btn.pel-cut{--anillo:#25dcc0}   /* (CORTADA lleva también la clase pel-drop, por su tamaño: sin .pel-btn delante cogía el color de DEJADA, y por eso se veían iguales) */
.pel-root .pel-sprint{--anillo:#ffc63d}
/* LOS CUATRO BOTONES, EN ARCO (19 de noviembre de 2026; el autor: «necesito que haya la misma distancia entre los tres
   botones. El botón de golpe, que no sea tan grande, redúcelo un poquito, y que los botones de dejada, cortada y sprint
   estén a la misma distancia»). GOLPE, algo más pequeño, en la esquina; DEJADA, CORTADA y ESPRINT, del mismo tamaño, en un
   arco alrededor de él: los tres a la misma distancia de su centro (--R) y separados entre sí lo mismo, a 45° uno del otro
   (a la izquierda, en diagonal y encima), como los mandos de los juegos de deportes del móvil. La caja de .pel-btns mide
   lo que ocupa el arco; las columnas de dentro dejan de contar (display: contents) */
/* (LOS TRES GOLPES, IGUALES, Y EL ESPRINT, UN POCO MENOR —22 dic 2026, noche; el autor: «No sé por qué la diferencia de tamaños» y «Quiero que el botón
   de golpe tenga el mismo tamaño que el resto, pero que dejada, cortada y golpe, aparte de que tengan el mismo tamaño, sean un poquito más grandes
   que el de sprint»—: había uno grande y tres pequeños. Ahora GOLPE, CORTADA y DEJADA miden lo mismo —--G y --S valen igual— y el ESPRINT, --E, algo
   menos; lo que distingue a cada golpe es su sitio, su color y su palabra) */
/* (COMO EN EL FIFA DEL MÓVIL: UNO GRANDE EN LA ESQUINA Y TRES IGUALES, MÁS PEQUEÑOS, EN ABANICO A SU ALREDEDOR —23 dic 2026—. El autor, con capturas de su
   iPhone: «Los botones son muy pequeños»; «No, más grande el de sprint. Aplica una lógica como el FIFA»; «Quiero que todos los botones sean iguales» —iguales
   que los de ese juego—; con la 205 en la mano —los cuatro de 88 px, en un arco abierto—, «son muy grandes y la separación entre los 4 es demasiada, mira la
   referencia de FIFA»; y, al ver un bloque de 2×2, «No, pero mira la foto del mando», con una foto de cerca de esos botones. Medido en ella: el de la
   esquina —SPRINT— es el grande; los otros tres miden lo mismo, 0,73 veces su diámetro, y van a 1,22 diámetros de su centro, en abanico: el de arriba, un
   poco hacia el borde de la pantalla —4°—; el del medio, en diagonal; el de la izquierda, un poco hacia abajo —4°—.
   Aquí: --C, el de la esquina; --S, los otros tres; --R, del centro de la esquina al centro de cada uno. En el móvil tumbado, 98 y 72 px —un 25 % y un
   18 % del alto: lo que miden en ese juego—; en las pantallas altas, 108 y 80.
   Y MÁS JUNTOS QUE EN LA FOTO —el autor, al ver la captura con sus mismas distancias (31 px de la esquina a los otros y 17 entre ellos): «Mucho espacio
   entre botones, reduce»—: --R baja de 116 a 96 px (106 en las altas) y el abanico se abre un poco más —el de arriba y el de la izquierda, 6° en vez de
   4°— para que los tres de fuera no se toquen: quedan todos a unos 11 px de sus vecinos.
   En la esquina va el ESPRINT, que se lleva apretado, y encima GOLPE; con «Botón de la esquina: Golpe» en Ajustes, al revés —sin la clase esq-esp—: el
   de la esquina es siempre el grande. CORTADA, en diagonal, y DEJADA, a la izquierda. Con los botones a la izquierda —zurda—, lo mismo en espejo.
   Las versiones de antes: un GOLPE grande y tres pequeños en arco (19 nov); los tres golpes iguales y el esprint algo menor (22 dic); los cuatro
   iguales, de 88, en arco (publicación 205). tools/prueba-botones.mjs, 1b) */
.pel-root .pel-btns{--C:108px;--S:80px;--R:106px;--Rk:calc(var(--R) * .9945);--Rj:calc(var(--R) * .1045);--Rd:calc(var(--R) * .7071);--G:var(--C);--E:var(--S);
  display:block;width:calc(var(--C) / 2 + var(--Rk) + var(--S) / 2);height:calc(var(--C) / 2 + var(--Rk) + var(--S) / 2)}
@media (max-height:520px){.pel-root .pel-btns{--C:98px;--S:72px;--R:96px}}
.pel-root.esq-esp .pel-btns{--G:var(--S);--E:var(--C)}
.pel-root .pel-btns :is(.pel-bcol,.pel-gcol){display:contents}
.pel-root .pel-btns .pel-btn{position:absolute;margin:0}
.pel-root .pel-btns .pel-hit{width:var(--G);height:var(--G)}
.pel-root .pel-btns .pel-sprint{width:var(--E);height:var(--E)}
.pel-root .pel-btns :is(.pel-cut,.pel-dejada){width:var(--S);height:var(--S)}
/* (los sitios. La esquina: GOLPE, o el ESPRINT con esq-esp) */
.pel-root .pel-btns .pel-hit,.pel-root.esq-esp .pel-btns .pel-sprint{right:0;bottom:0}
/* (encima, un poco hacia el borde: el ESPRINT, o GOLPE con esq-esp) */
.pel-root .pel-btns .pel-sprint,.pel-root.esq-esp .pel-btns .pel-hit{right:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2);bottom:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2)}
/* (en diagonal, CORTADA; a la izquierda, un poco hacia abajo, DEJADA) */
.pel-root .pel-btns .pel-btn.pel-cut{right:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2);bottom:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2)}
.pel-root .pel-btns .pel-dejada{right:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2);bottom:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2)}
/* (la barra de fuerza de GOLPE, por encima de lo que tenga arriba) */
.pel-root .pel-btns .pel-hit .pel-pw{bottom:calc(100% + var(--Rk) + var(--S) / 2 - var(--C) / 2 + 12px)}
.pel-root.esq-esp .pel-btns .pel-hit .pel-pw{bottom:calc(100% + 12px)}
/* (LOS BOTONES A LA IZQUIERDA, para quien juega con la mano izquierda —21 dic 2026, noche; Ajustes, «Botones de golpe»—: el mismo abanico, en espejo, y el
   joystick a la derecha) */
.pel-root.zurda .pel-stick{left:auto;right:0}
.pel-root.zurda .pel-stickhint{left:auto;right:calc(env(safe-area-inset-right,0px) + var(--thumb,16px))}
.pel-root.zurda .pel-btns{right:auto;left:calc(env(safe-area-inset-left,0px) + var(--thumb,16px))}
.pel-root.zurda .pel-btns .pel-hit,.pel-root.zurda.esq-esp .pel-btns .pel-sprint{right:auto;left:0}
.pel-root.zurda .pel-btns .pel-sprint,.pel-root.zurda.esq-esp .pel-btns .pel-hit{right:auto;left:calc(var(--C) / 2 - var(--Rj) - var(--S) / 2)}
.pel-root.zurda .pel-btns .pel-btn.pel-cut{right:auto;left:calc(var(--C) / 2 + var(--Rd) - var(--S) / 2)}
.pel-root.zurda .pel-btns .pel-dejada{right:auto;left:calc(var(--C) / 2 + var(--Rk) - var(--S) / 2)}
/* (LA PALABRA DE LOS CUATRO BOTONES, IGUAL —22 dic 2026, noche; el autor: «Que la palabra del botón sea como las demás»—: GOLPE la llevaba a 20-24 px,
   CORTADA y DEJADA a 12-14 y ESPRINT a 12. Ahora las cuatro con la misma letra y el mismo tamaño, el que cabe en el botón pequeño; el botón de la
   esquina se distingue por su tamaño y su color, no por gritar más) */
.pel-root .pel-btns .pel-btn{font-size:var(--fs-sm)}
.pel-root .pel-sprint.on{background:color-mix(in srgb,var(--anillo) 62%,rgba(8,8,16,.42))}
/* (EL PULSO, SIN REPINTAR. 17 dic 2026, el autor: «justo antes de los golpeos se nota un poco de latencia y lentitud, no va fluido del todo».
   El pulso de GOLPE cuando llega la pelota —y el del ESPRINT al correr— era una sombra que crecía: el iPhone repintaba el botón en cada imagen
   justo en ese momento. Ahora es un aro aparte, pintado una vez, que crece y se apaga —transform y opacidad—: lo mueve la tarjeta gráfica sola.
   Se ve igual: el aro sale del borde del botón hacia fuera y se desvanece) */
.pel-root .pel-btn>.pel-pulso{position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:0;box-shadow:0 0 0 7px rgba(255,220,80,.7);will-change:transform,opacity}
.pel-root .pel-sprint>.pel-pulso{box-shadow:0 0 0 5px rgba(255,198,61,.75)}
.pel-root .pel-hit.ready>.pel-pulso{animation:pel-pulso .5s infinite alternate}
.pel-root .pel-sprint.on>.pel-pulso{animation:pel-pulso .45s infinite alternate}
@keyframes pel-pulso{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.2)}}
.pel-root .pel-sprint.no{opacity:.4}
@keyframes pel-pulse{from{box-shadow:0 0 0 0 rgba(255,220,80,.7)}to{box-shadow:0 0 0 14px rgba(255,220,80,0)}}
@keyframes pel-pulse-oro{from{box-shadow:0 0 0 0 rgba(255,198,61,.75)}to{box-shadow:0 0 0 10px rgba(255,198,61,0)}}
@media (prefers-reduced-motion:reduce){.pel-root .pel-hit.ready>.pel-pulso,.pel-root .pel-sprint.on>.pel-pulso{animation:none}}
/* LA CARGA, EN EL PROPIO BOTÓN (30 nov 2026; el autor: «no me refería a que hicieras un aro fuera del botón que se
   rellenara, sino que el propio botón fuera el que cogiera color y que cambiara el nombre del golpe por Max y ya está»).
   Sin aro por fuera y sin rótulo flotante: el botón se llena de su color de abajo arriba según la fuerza (--cp); a tope,
   entero de su color, con su resplandor, y su nombre pasa a «MAX» (charge()). Cansado, con el tope más bajo, en naranja */
.pel-root .pel-btn.charging::after,.pel-root .pel-btn.full::after,.pel-root .pel-btn.tope::after{display:none}
.pel-root .pel-btn .pel-pw{display:none!important}
/* (y sin repintar el botón en cada imagen —17 dic 2026, la misma queja—: el relleno es una pieza de su color que sube desde abajo —transform,
   la mueve la tarjeta gráfica—; antes era el fondo del botón con --cp, que el iPhone recalculaba y repintaba entero en cada imagen mientras
   se mantenía pulsado, justo antes de golpear. El mismo aspecto: abajo su color, arriba el fondo, con el borde suave) */
.pel-root .pel-btn{isolation:isolate}
.pel-root .pel-btn>.pel-llena{position:absolute;inset:0;z-index:-1;border-radius:50%;overflow:hidden;pointer-events:none;opacity:0}
.pel-root .pel-btn>.pel-llena>i{position:absolute;left:0;right:0;bottom:0;height:104%;background:linear-gradient(to top,var(--anillo) 96%,transparent);transform:translateY(96%);will-change:transform}
.pel-root .pel-btn.charging>.pel-llena{opacity:1}
.pel-root .pel-btn.charging.tope>.pel-llena>i{background:linear-gradient(to top,#ff9d3b 96%,transparent)}
.pel-root .pel-btn.charging{background:color-mix(in srgb,var(--anillo) 30%,rgba(8,8,16,.5))}
.pel-root .pel-btn.charging.tope{background:color-mix(in srgb,#ff9d3b 30%,rgba(8,8,16,.5))}
.pel-root .pel-btn.charging.full{background:var(--anillo);box-shadow:0 0 0 2px #fff,0 0 20px var(--anillo);animation:pel-full .25s infinite alternate}
.pel-root .pel-btn.full>span{letter-spacing:.06em}
@media (prefers-reduced-motion:reduce){.pel-root .pel-btn.charging.full{animation:none}}
/* EL MARCADOR, LARGO Y FINO, CON UN ARO POR PELOTARI (22 dic 2026; el autor: «estirar más el marcador y a cada jugador hacerle una
   circunferencia de llenado de energía y del golpeo. Hay que intentar que no sea muy grande, hacerlo quizá un poquito más pequeño todo para que
   estorbe lo menos posible en pantalla»). Antes, 264 px de ancho y 77 de alto: el nombre y, debajo, la barra de la energía y la de la ★. Ahora,
   una sola fila de 26 px y, en cada punta, la cara de cada uno en su aro, el del cansancio. La emoción del súper golpe (game.js SUPER), en una
   barrita fina justo debajo de tu nombre, con su ★ (el autor: «no sé si se podrá distinguir entre el cansancio y el golpe… uno puede ser la
   circunferencia, el cansancio, y luego justo abajo poner la barrita del golpeo. Todo muy minimalista, muy fino, bien cuadrado, centrado, con
   márgenes»). Llena, la barrita late y GOLPE pasa a «SÚPER»: de oro a su magenta, distinto de todos los botones (el ESPRINT
   es oro liso) y con el pulso en oro */
.pel-root{--psw:140px;--mh:26px;--aro:38px;--cw:32px;--kw:1;--pisa:10px;--mk:26px;--ll:18px}
.pel-side{background:none}.ps-cab{width:calc(var(--psw)*var(--kw));height:var(--mh);background:rgba(10,4,26,.92)}
.ps-cab>b{min-width:0;width:var(--cw);font-size:20px}
.ps-aros{position:relative;z-index:4;flex:none;display:flex;margin:calc((var(--mh) - var(--aro))/2) 0}.ps-aros[hidden]{display:none}
.pel-side[data-side=you] .ps-aros{margin-right:calc(var(--pisa)*-1)}.pel-side[data-side=rival] .ps-aros{margin-left:calc(var(--pisa)*-1);flex-direction:row-reverse}
.pel-side[data-side=you] .ps-aros:not([hidden])+.ps-cab{padding-left:var(--pisa)}.pel-side[data-side=rival] .ps-cab:has(+.ps-aros:not([hidden])){padding-right:var(--pisa)}
/* (EL SITIO DE LA MARCA, ENTRE LA CARA Y EL NOMBRE —29 dic 2026; el autor: «que el icono del fueguito, cuando se hacen varios tantos seguidos, y los nombres también estén
   bien encajados, que sea 100% responsive, que el icono tenga su espacio, su margen»—: la llama salía entre el nombre y los tantos, metida dos píxeles debajo de la cifra, y le
   quitaba el sitio al nombre, que encogía o se cortaba al llegar la racha; de pie y por parejas no salía. Ahora el punto de quien saca y la llama comparten una casilla propia, con el
   mismo aire a los dos lados y siempre reservada: nada se mueve cuando aparece. Quien lleva la racha es quien saca, así que su llama hace también de punto. Los nombres: nombres(),
   más abajo. Lo vigila tools/prueba-marcador.mjs) */
.ps-marca{flex:none;display:grid;place-items:center;width:var(--mk);height:100%}.ps-marca>i{grid-area:1/1}
.ps-racha{display:none;place-items:center;width:var(--ll);height:var(--ll);border-radius:50%;background:rgba(7,2,15,.62);color:#ffd166}.ps-racha svg{width:72%;height:72%;display:block}
.ps-racha.on{display:grid;animation:pelRachaM .45s cubic-bezier(.2,1.6,.4,1)}.ps-racha.on+.pel-serve{display:none}
.ps-cab{font-size:var(--fs-sm)}.ps-cab>span{padding:0;font-size:inherit;letter-spacing:.03em;text-overflow:clip}.pel-side[data-side=you] .ps-cab>span{padding-right:6px}.pel-side[data-side=rival] .ps-cab>span{padding-left:6px}
.ps-aros.dos .ps-aro+.ps-aro{margin-left:calc(var(--dos)*-1)}.pel-side[data-side=rival] .ps-aros.dos .ps-aro+.ps-aro{margin:0 calc(var(--dos)*-1) 0 0}
.ps-aro{position:relative;display:block;width:var(--aro);height:var(--aro);border-radius:50%;background:#0c051e;--ac:#3f37e8;box-shadow:0 2px 8px rgba(0,0,0,.35)}.pel-red .ps-aro{--ac:#e0147e}
.ps-aro>svg:first-child{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.pel-side[data-side=rival] .ps-aro>svg:first-child{transform:rotate(-90deg) scaleY(-1)}
.ps-aro circle{fill:none;stroke-width:3.4}.ps-aro .a-pi{stroke:rgba(255,255,255,.16)}
.ps-aro .a-en{stroke:#ffc94a;stroke-dasharray:101;stroke-dashoffset:0;transition:stroke-dashoffset .3s cubic-bezier(.22,1,.36,1),stroke .3s}
.ps-aro.mid .a-en{stroke:#ff8a3d}.ps-aro.low .a-en{stroke:#ff4d6d;animation:pel-sen .5s ease-in-out infinite alternate}@keyframes pel-sen{to{opacity:.3}}
.ps-cara{position:absolute;inset:14%;border-radius:50%;overflow:hidden;background:var(--ac)}
.pel-side .ps-cara img,.pel-side .ps-cara svg{position:absolute;left:50%;top:0;height:262%;width:auto;max-width:none;transform:translateX(-50%)}
/* (LA BARRA DEL SÚPER GOLPE, PEGADA A LA DEL NOMBRE —24 dic 2026; el autor: «La barra que se llena para generar el superpelotazo puede estar
   adherida a la barra del nombre. Así queda todo muchísimo más integrado y en bloque»—: flotaba 5 px por debajo, con su ★ delante y un margen a
   cada lado. Ahora es el borde de abajo de tu nombre: sin hueco, del principio de la barra a la casilla de los tantos, con su mismo fondo, y se
   llena en rosa de izquierda a derecha (en oro si tu nombre es el rosa). Sin ★: llena, late y GOLPE pasa a «SÚPER». Con ella, tu lado del marcador mide lo mismo que los
   botones de arriba. Lo vigila prueba-botones) */
.pel-side{position:relative}.pel-root{--emo:6px}
.ps-emo{position:absolute;left:calc(100% - var(--psw)*var(--kw));right:var(--cw);top:100%;height:var(--emo);overflow:hidden;background:rgba(10,4,26,.92);transition:opacity .2s}.ps-emo[hidden]{display:none}
.pel-root.calling .ps-emo{opacity:0}
.ps-emo>i{position:absolute;inset:0 0 1px}
.ps-emo{--ef:#ff3fb4;--el:#ffd25a}.pel-red .ps-emo{--ef:#ffd25a;--el:#fff}   /* (rosa bajo el nombre azul; bajo el nombre rosa, en oro: que no se funda con él) */
.ps-emo u{position:absolute;inset:0;background:var(--ef);transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.22,1,.36,1)}
.ps-emo.sube>i::after{content:'';position:absolute;inset:0;background:#fff;opacity:0;animation:ps-brilla .5s ease-out}@keyframes ps-brilla{0%{opacity:.75}100%{opacity:0}}
.ps-emo.llena u{animation:ps-llena .6s ease-in-out infinite alternate}@keyframes ps-llena{from{background:var(--ef)}to{background:var(--el)}}
body.alto-contraste .ps-emo{background:#160736}
.pel-tanto>b{font-size:20px}.pel-tanto{inset:0 calc(var(--aro)/2)}   /* (la franja del tanto, de aro a aro: sus esquinas asomaban por detrás) */
/* (a cuántos tantos: una pestañita colgada del centro, solo entre tanto y tanto —en el peloteo se quita—) */
.pel-root .pel-mid{right:auto;left:50%;top:100%;height:17px;min-width:calc(var(--cw)*2);padding:0 6px;border-radius:0 0 6px 6px;background:#0c051e;box-shadow:none;font-size:11px;letter-spacing:.03em;transform:translateX(-50%);transition:opacity .2s}
.pel-root:is(.peloteo,.calling,.repe) .pel-mid{opacity:0}
.pel-autor{top:calc(100% + 12px)}
/* (de pie, el botón de pedir descanso alargado con su mensaje pisaba el rótulo de quien ha hecho el tanto: mientras dura, el rótulo, debajo) */
@media (orientation:portrait){.pel-autor{transition:margin-top .25s,visibility 0s .22s}.pel-autor.on{transition:margin-top .25s}.pel-root.avisa .pel-autor{margin-top:32px}}
/* (EL MARCADOR DE LOS EJERCICIOS —28 dic 2026; el autor, entrenando: «no sale la imagen del pelotari en la circunferencia, el texto se sobresale»—. Era el de un partido con otros
   textos: en el lado del rival, su cara, su rosa y su punto de saque alrededor de «PELOTA» y de un «3/10» que no cabía en la casilla de una cifra; y debajo, «Dejadas · pelota 3 de 10»,
   lo mismo otra vez. Ahora, a la izquierda, tú y lo que llevas, con el nombre del ejercicio colgado de esa cifra; a la derecha, en morado liso, «PELOTA» y «3/10» —o «VIDAS» y
   «3»—, en una casilla que crece con lo que lleva) */
.pel-root.reto .ps-marca,.pel-root.reto .pel-side[data-side=rival] .ps-aros{display:none}
.pel-root.reto .pel-side[data-side=rival] .ps-cab{width:auto;padding:0;background:#2a1262}
.pel-root.reto .pel-side[data-side=rival] .ps-cab>span{order:-1;flex:none;padding:0 11px}
.pel-root.reto .pel-side[data-side=rival] .ps-cab>b{width:auto;min-width:var(--cw);padding:0 11px;box-shadow:none;white-space:nowrap}
.pel-root.reto .pel-mid{left:calc(var(--aro) - var(--pisa) + var(--psw)*var(--kw) - var(--cw)/2);min-width:calc(var(--cw) + 26px)}
.pel-score:has(.ps-aros.dos){--psw:136px;--aro:34px;--dos:12px}   /* (por parejas, dos aros por lado, un poco más pequeños y más juntos: el sitio, para los nombres) */
/* (POR PAREJAS, UN NOMBRE ENCIMA DEL OTRO —28 dic 2026—: seguidos, «Maialen · Jokin» no cabía entre las dos caras y los tantos y acababa en puntos suspensivos; en dos líneas,
   como en los marcadores de dobles, caben los dos enteros y con la letra más grande) */
.ps-cab>span.dos{display:grid;align-content:center;gap:1px;line-height:1}.ps-cab>span>em{font-style:normal;line-height:1.02;white-space:nowrap}
@media (min-width:1240px){.pel-root{--psw:182px;--mh:30px;--aro:44px;--cw:38px;--mk:28px;--ll:20px}.pel-score:has(.ps-aros.dos){--psw:164px;--aro:40px}.ps-cab{font-size:16px}.ps-cab>b,.pel-tanto>b{font-size:23px}}
/* (de pie, cada lado mide la mitad de lo que deja libre el botón del menú; --lado, lo que asoman sus caras. Las piezas, a la medida del móvil, del más estrecho al más ancho) */
@media (max-width:560px){.pel-root{--w1:calc(1vw/var(--z,1));--aro:clamp(30px,calc(var(--w1)*9.3),36px);--cw:clamp(25px,calc(var(--w1)*7.2),28px);--mk:clamp(18px,calc(var(--w1)*5.6),22px);--ll:clamp(14px,calc(var(--w1)*4.2),16px);--lado:calc(var(--aro) - var(--pisa));--psw:clamp(84px,calc((var(--w1)*100 - 84px)/2 - var(--lado)),140px)}
.pel-score:has(.ps-aros.dos){--aro:clamp(24px,calc(var(--w1)*7.2),28px);--dos:10px;--lado:calc(var(--aro)*2 - var(--dos) - var(--pisa));--psw:clamp(84px,calc((var(--w1)*100 - 84px)/2 - var(--lado)),140px)}
.pel-root .pel-mid{display:grid}.pel-side[data-side=you] .ps-cab>span{padding-right:4px}.pel-side[data-side=rival] .ps-cab>span{padding-left:4px}
  .pel-golpe>*{padding:0 9px}.pel-golpe i{font-size:17px}
  html:root body .pel-root:not(.final,.sale) .pel-call.d{top:calc(env(safe-area-inset-top,0px) + 132px)}   /* (el aviso grande, debajo de los tres botones: los tapaba. 28 dic 2026) */
  .pel-root .pel-tip{left:calc(50% + 32px);max-width:calc(calc(100vw / var(--z, 1)) - 100px);font-size:var(--fs-sm)}}   /* (el consejo, al lado de la columna de botones y no debajo) */
.pel-root .pel-btn.pel-hit.super{background:linear-gradient(135deg,#ffd25a 0%,#ff9a3c 42%,#ff3fb4 100%)}
.pel-root .pel-hit.super .pel-hl{text-shadow:0 1px 3px rgba(60,10,40,.85)}
.pel-root .pel-hit.super>.pel-pulso{box-shadow:0 0 0 7px rgba(255,210,90,.8);animation:pel-pulso .6s infinite alternate}
@media (prefers-reduced-motion:reduce){.ps-emo.llena u,.ps-emo.sube>i::after,.ps-aro.low .a-en{animation:none}.pel-root .pel-hit.super>.pel-pulso{animation:none;opacity:1;transform:none}}
.pel-root .pel-call{--sk:0deg;padding-left:34px}
.pel-root .pel-call::before{background:rgba(10,4,26,.94);box-shadow:none}
.pel-root .pel-call::after{left:0;width:10px;box-shadow:none}
/* (EL FINAL, «¡TANTO Y PARTIDO!», LEGIBLE (20 de noviembre de 2026; el autor, con una captura del iPhone: «este rótulo no
   me gusta y es muy dura la legibilidad»). Era rosa intenso con el texto de debajo en lila y la racha en una pastilla rosa:
   todo del mismo tono. Ahora, la misma placa oscura que los demás avisos, con el filo y el título en oro, y debajo, en
   blanco y en una línea, quién gana y el tanteo; sin la racha) */
.pel-root.final .pel-call::before{background:rgba(10,4,26,.95);box-shadow:inset 0 0 0 1px rgba(255,211,106,.38),0 14px 34px rgba(0,0,0,.45)}
.pel-root.final .pel-call h3{color:#ffd36a;text-shadow:0 3px 0 rgba(7,2,15,.7)}
.pel-root.final .pel-call p{color:#fff;font-size:var(--fs-md);letter-spacing:.08em;white-space:nowrap}
.pel-root.final .pel-call .pel-kantari{color:#ffe7a8}
.pel-root .pel-rep-b{height:32px;gap:8px;padding:0 0 0 10px;border:0;border-radius:0;background:#e0147e;box-shadow:none}
.pel-root .pel-rep-b i{background:#fff;box-shadow:none}
.pel-root .pel-rep-b b{padding-right:12px;font-style:italic}
.pel-root .pel-rep-b .pv{align-self:stretch;align-items:center;margin-left:-8px;padding:0 10px;border-radius:0;background:#0c051e;color:#fff}
.pel-root .pel-rep-b .pv{display:flex}.pel-root .pel-rep.slow .sl{display:flex;align-items:center}
.pel-root .pel-rep-p .sl{padding:0 10px;border-radius:0;background:#ffd36a;color:#1a0b33}
.pel-root .pel-rep.hl .pel-rep-b{background:#ffd36a;color:#1a0b33}.pel-root .pel-rep.hl .pel-rep-b i{background:#1a0b33;box-shadow:none}
.pel-root .pel-rep small,.pel-root .pel-hl-que{border-radius:0;background:rgba(10,4,26,.86)}
/* (tu pelotari, señalado: una ficha pequeña con tu nombre y una punta hacia abajo, encima de su cabeza) */
.pel-sobre{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;pointer-events:none;visibility:hidden;will-change:transform;--tc:#3f37e8}
.pel-sobre.rojo{--tc:#e0147e}.pel-sobre.on{visibility:visible}
.pel-sobre b{padding:3px 7px 2px;background:var(--tc);color:#fff;font:800 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.pel-sobre i{width:0;height:0;border:6px solid transparent;border-top:7px solid var(--tc);border-bottom:0}
.pel-sobre.solo b{display:none}.pel-sobre.solo i{border-width:8px;border-top-width:10px;border-bottom:0;filter:drop-shadow(0 1px 1px rgba(8,2,24,.6))}   /* (por parejas, jugando: solo la punta) */
.pel-root:is(.repe,.paneled,.final) .pel-sobre{visibility:hidden}
/* LOS RÓTULOS DEL PARTIDO, COMO EL MENÚ NUEVO (29 de noviembre de 2026; el autor, con la captura de «¡Salen los
   pelotaris!»: «estos rótulos y todos los demás de este estilo hay que hacerlos mejor con la misma identidad visual del
   FIFA»). El título, en una franja inclinada de color (rosa; del color de quien gana el tanto; oro el final), en una sola
   línea y con un brillo que la cruza al entrar; debajo, una placa oscura de borde fino con la luz que lo recorre, y dentro
   lo que acompaña: los dos pelotaris en sus bloques de color con el VS en medio (la salida a la cancha), la línea pequeña,
   lo que cantó el juez o la racha. En la salida, abajo a la izquierda, como los rótulos de la tele; los demás, arriba en
   el centro. Antes: una placa oscura grande con el título en dos líneas y mucho hueco. Solo transform y opacity, salvo el
   brillo y la luz del borde, que duran lo que el rótulo */
@property --pc-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes pc-gira{to{--pc-a:360deg}}
@keyframes pc-brillo{from{background-position:160% 0}to{background-position:-60% 0}}
html:root body .pel-root .pel-call.d{padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;clip-path:none!important;width:max-content;max-width:min(calc(94vw / var(--z, 1)),640px);display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left}
.pel-root .pel-call.d{--pc:#ff2bd6;--pct:#fff}
.pel-root .pel-call.d::before,.pel-root .pel-call.d::after,.pel-root .pel-call.d h3::after{display:none!important}
.pel-root .pel-call.d>*{opacity:1;transform:none;transition:none}
html:root body:not(#sc#sc) .pel-root .pel-call.d h3{position:relative;margin:0 0 0 8px!important;padding:9px 24px 7px 18px!important;font:italic 400 clamp(22px,5.8vh,36px)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif);letter-spacing:.01em;text-transform:uppercase;white-space:nowrap;color:var(--pct);text-shadow:0 2px 0 rgba(7,2,15,.3);overflow:visible;isolation:isolate;opacity:0;transform:translateX(-18px);transition:opacity .12s,transform .12s}
.pel-root .pel-call.d.on h3{opacity:1!important;transform:none!important;transition:opacity .2s .08s,transform .4s .08s cubic-bezier(.16,1,.3,1)!important}
.pel-root .pel-call.d h3::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.5) 48%,transparent 62%) no-repeat,var(--pc);background-size:260% 100%,auto;background-position:160% 0,0 0;box-shadow:0 10px 26px rgba(0,0,0,.4);transform:skewX(-14deg) scaleX(0);transform-origin:left;transition:transform .2s cubic-bezier(.7,0,.84,0)}
.pel-root .pel-call.d.on h3::before{transform:skewX(-14deg) scaleX(1);transition:transform .34s cubic-bezier(.16,1,.3,1);animation:pc-brillo .8s .32s cubic-bezier(.4,0,.2,1) both}
.pel-root .pel-call:not(.d) .pc-placa{display:contents}
.pel-root .pel-call:not(.d) .pc-vs{display:none}
.pel-root .pel-call.d .pc-placa{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:100%;padding:10px 16px 11px;background:rgba(10,4,26,.93);border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,.38);opacity:0;transform:translateY(-8px);transition:opacity .14s,transform .14s}
.pel-root .pel-call.d.on .pc-placa{opacity:1;transform:none;transition:opacity .24s .2s,transform .42s .2s cubic-bezier(.16,1,.3,1)}
.pel-root .pel-call.d.solo .pc-placa{display:none}
html:root body .pel-root .pel-call.d p{margin:0!important;font:800 clamp(13px,3.6vh,16px)/1.2 var(--f-cond,'MZ Cond'),'MZ Texto',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#efe8ff;white-space:normal;text-box:none}
html:root body .pel-root .pel-call.d.largo p{font:600 clamp(13px,3.6vh,15px)/1.35 var(--f-body,'MZ Texto'),sans-serif;letter-spacing:0;text-transform:none;max-width:52ch}
html:root body .pel-root .pel-call.d .pel-kantari{margin:0!important;font:italic 800 clamp(14px,3.8vh,17px)/1.15 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;color:#ffd36a;text-box:none}
.pel-root .pc-vs{display:flex;align-items:stretch;max-width:100%}
.pel-root .pc-vs[hidden]{display:none}
.pel-root .pc-eq{display:flex;align-items:baseline;gap:8px;min-width:0;padding:7px 12px 6px;color:#fff}
.pel-root .pc-eq.azul{background:#3f37e8}.pel-root .pc-eq.rojo{background:#e0147e}
.pel-root .pc-eq b{font:800 clamp(15px,4.2vh,19px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pel-root .pc-eq small{font:700 12px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.82);white-space:nowrap}
.pel-root .pc-vs>i{display:grid;place-items:center;padding:0 10px;background:#0c051e;color:#ffd36a;font:italic 400 clamp(15px,4.2vh,19px)/1 var(--pel-display,'MZ Display','MZ Texto',sans-serif)}
.pel-root .pel-call.d.c-azul{--pc:#3f37e8}.pel-root .pel-call.d.c-rojo{--pc:#e0147e}
.pel-root.final .pel-call.d{--pc:#ffd36a;--pct:#1a0b33}
html:root body:not(#sc#sc) .pel-root.final .pel-call.d h3{color:#1a0b33!important;text-shadow:none}
.pel-root.final .pel-call.d p{color:#fff;letter-spacing:.08em;white-space:nowrap}
.pel-root .pel-call.d .pel-racha{align-self:flex-start;transform:skewX(-12deg)!important}
/* (la salida a la cancha: abajo a la izquierda, como el rótulo de la tele cuando salen los jugadores; los mandos aún no
   están) */
html:root body .pel-root.sale .pel-call.d{top:auto!important;left:calc(env(safe-area-inset-left,0px) + 32px);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);transform:none!important}
/* (los comentarios: la placa oscura de borde fino y, en vez del círculo, la etiqueta inclinada de quien habla) */
html:root body .pel-root .pel-com{border:0;border-radius:6px;background:rgba(10,4,26,.92);padding:8px 14px 8px 12px}
.pel-root .pel-com .pc-q{width:auto;min-width:28px;height:24px;padding:0 8px;border-radius:0;transform:skewX(-14deg);font-style:italic}
@media (prefers-reduced-motion:reduce){.pel-root .pel-call h3::before,.pel-root .pc-placa::before{animation:none}.pel-root .pel-call h3,.pel-root .pc-placa{transition:opacity .2s!important;transform:none!important}}
/* (menús) */
.pel-root .pel-card h2{font-style:italic;font-size:clamp(22px,5.4vh,40px);padding-left:12px;box-shadow:inset 5px 0 0 #e0147e;text-shadow:none}
.pel-root .pel-card :is(.pel-levels,.pel-mseg,.pel-mod,.pel-dur,.pel-balls) button{position:relative}
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pel-switch,.pr-op){background:#3f37e8!important;border-color:transparent!important;box-shadow:inset 0 0 0 2px #fff!important;color:#fff}
.pel-root .pel-card button:is([aria-pressed=true],[aria-checked=true]):not(.pel-switch,.pr-op)::after{content:'';position:absolute;top:0;right:0;width:16px;height:16px;border-radius:0 inherit 0 6px;
  background:#ffd36a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231a0b33' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/11px no-repeat}
:root .pel-root .pel-otabs button[aria-selected=true]{background:none!important;border-color:transparent!important;outline:0!important;color:#fff;border-radius:0!important;box-shadow:inset 0 -4px 0 #e0147e!important}
.pel-root .pel-otabs .pel-back{flex:0 0 44px;width:44px;height:44px;min-height:44px;padding:0;justify-content:center;border-radius:50%!important;background:#fff!important;color:#12052a;font-size:0;letter-spacing:0;gap:0;box-shadow:none!important}
.pel-root .pel-otabs .pel-back::before{width:10px;height:10px;border-width:0 0 3px 3px;margin-left:4px}
.pel-root .pz-cab{background:#0c051e;border-bottom:0;box-shadow:inset 0 -4px 0 #e0147e}
.pel-root .pz-tit{font-style:italic;font-size:clamp(22px,5vh,34px)}
/* (cerrar: redondo, con su anillo blanco, como los botones de acción; el fondo se lo pone ui/neon.css) */
:root body .pel-root .pz-x{color:#fff!important;box-shadow:inset 0 0 0 2px #fff!important}
:root .pel-root .pel-rep-b{border-radius:0!important;box-shadow:none!important}
.pel-root.repe :is(.pel-autor,.pel-tanto){visibility:hidden}
.pel-hlts{border-radius:0;background:none;box-shadow:none;isolation:isolate}
.pel-hlts::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,rgba(12,5,30,.9),rgba(36,13,78,.88));border-left:8px solid #ffd36a;box-shadow:0 18px 44px rgba(4,1,12,.45);transform:skewX(-12deg)}
.pel-com{border-radius:0}
@media (prefers-reduced-motion:reduce){.pel-call::before,.pel-call::after,.pel-call>*{transition:none!important}.pel-call.on h3::after{animation:none}}
@media (orientation:portrait){.pel-com{left:16px;right:16px;width:auto;max-width:none;transform:translateY(8px);bottom:calc(env(safe-area-inset-bottom,0px) + 230px)}.pel-com.on{transform:none}.pel-com.d{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 134px)}}
.pel-root.paneled .pel-com{visibility:hidden}
/* ACCESIBILIDAD (util/accesible.js). Textos grandes: un 20 % más. Y ALTO CONTRASTE, EL MISMO DISEÑO —28 dic 2026; el autor, que juega con él puesto, con dos
   capturas del entrenamiento: «los rótulos se sobresalen… se mezclan viejos diseños y nuevos diseños. Está fatal»—: aquí seguía, de cuando todos los avisos eran
   cajas, un marco lila de 2 px en cada uno; al pasar a franjas inclinadas y letras sueltas, el marco se quedó recto detrás, con el texto saliéndose, y los
   botones, con un aro blanco. Ahora las formas, los colores y las medidas son los de siempre, y lo único que cambia es que los fondos dejan de transparentarse, un
   tono más hondos, y que la letra que iba en lila o en rosa va en blanco. Ni un marco ni un aro: lo vigila tools/prueba-rotulos.mjs, con y sin él */
body.textos-grandes .pel-root{--fs-xs:15px;--fs-sm:17px;--fs-md:19px;--fs-lg:24px;--fs-xl:28px;--fs-2xl:36px;--fs-3xl:44px;--fs-4xl:52px;--fs-hero:clamp(36px,7vw,56px)}
body.textos-grandes .pel-root :is(.pel-est,.pel-xp) li b{font-size:13px}@media (min-width:561px){body.textos-grandes .pel-root{--kw:1.12}}
body.alto-contraste .pel-side :is(span,b){color:#fff;text-shadow:0 1px 0 #000}
body.alto-contraste .pel-root .pel-tip{background:#1d0a45;border-color:transparent;color:#fff}
body.alto-contraste .pel-root .pel-q b{filter:drop-shadow(0 3px 0 #07020f) drop-shadow(0 0 7px rgba(7,2,15,.95))}body.alto-contraste .pel-root .pel-q small{background:#07020f}
body.alto-contraste .pel-root .pel-call :is(p,.pel-kantari){color:#fff!important}
body.alto-contraste .pel-card{background:linear-gradient(170deg,#2b0c60 0%,#0f0326 80%)}body.alto-contraste .pel-card :is(p,li,small,.pel-sub,dt,dd){color:#fff!important}
body.alto-contraste .pel-card :is(.pel-est,.pel-xp,.pel-clave,.pel-mapa,.pel-fact,.pel-ctrl){background:#24104f}
body.alto-contraste .pel-go.alt,body.alto-contraste .pel-levels button,body.alto-contraste .pel-chip{background:#2a1262;color:#fff}
body.alto-contraste .pel-root .pel-btn:where(:not(.on)){background:color-mix(in srgb,var(--anillo) 44%,rgba(8,8,16,.88))}
.pel-mapa span{display:flex;gap:10px}.pel-mapa i{font-style:normal}.pel-mapa i.rojo{color:#ff9cc8}.pel-mapa i.azul{color:#b9b1ff}
.pel-est{margin:4px 0 12px;padding:12px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-est-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.pel-est-top b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.pel-est span{display:flex;gap:10px;min-width:0}.pel-est i{font-style:normal}.pel-est i.rojo{color:#ff9cc8}.pel-est i.azul{color:#b9b1ff}
.pel-est-top i{font:800 var(--fs-xs)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase;max-width:11ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pel-est ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 8px;columns:auto}
.pel-est li{display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:end;gap:4px;margin:0;padding:0}
.pel-est li b{font:800 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#cbbcf0;text-align:center}
.pel-est li span{font:400 var(--fs-md)/1 var(--f-display,'MZ Display'),sans-serif;gap:12px}
.pel-est p{margin:8px 0 0;font:700 var(--fs-xs)/1.3 var(--f-cond,'MZ Cond'),sans-serif;color:#e7defa;text-align:center}
@media (max-width:440px){.pel-est ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pel-xp{margin:4px 0 12px;padding:12px 14px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
.pel-xp.sube{border-color:#ffd36a;box-shadow:0 0 18px rgba(255,211,106,.25)}
.pel-xp-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.pel-xp-top b{font:400 var(--fs-lg)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
.pel-xp.sube .pel-xp-top b{color:#ffd36a}.pel-xp-top span{font:800 var(--fs-sm)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#ffb1e3;white-space:nowrap}
.pel-xp-bar{display:block;height:8px;margin:10px 0 0;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}.pel-xp-bar u{display:block;height:100%;border-radius:inherit;background:var(--cta,#c21cff);animation:pel-xpin 1s cubic-bezier(.2,.9,.3,1) both}
@keyframes pel-xpin{from{width:0}}
.pel-xp ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,max-content);justify-content:space-between;gap:8px 12px}
.pel-xp li{display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:end;gap:4px;padding:0}
.pel-xp li b{font:800 11px/1.1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#cbbcf0}
.pel-xp li span{font:400 var(--fs-md)/1 var(--f-display,'MZ Display'),sans-serif;color:#7dffa8}.pel-xp li small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Cond'),sans-serif;color:#e7defa}
/* (en el móvil tumbado, todo a la vista y con aire: 12 px entre bloques y 10-14 px dentro de cada uno, sin casillas dentro
   de las casillas; el mapa de golpes con su título a la izquierda, para que la cancha use el ancho y no quede diminuta, y
   los botones a 44 px de alto, con 12 px por encima. Antes iba todo a 6-8 px, el resultado ocupaba una fila para él solo
   y el panel se desplazaba 11 px, lo justo para que el mapa pareciera cortado) */
@media (orientation:landscape) and (max-height:520px){
.pel-marca b{font-size:var(--fs-xl)}
  .pel-fin{column-gap:16px;align-items:stretch}.pel-fin>div{display:flex;flex-direction:column}.pel-fin>div>:last-child{flex:1 1 auto}.pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin:0 0 12px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}
  .pel-fin .pel-big{font-size:var(--fs-2xl)}.pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:10px 14px}
  .pel-fin :is(.pel-est-top,.pel-xp-top) b{font-size:var(--fs-md);line-height:1.05}.pel-xp-bar{margin-top:8px}.pel-est ul{margin-top:12px}
  .pel-mapa{display:grid;grid-template-columns:minmax(0,7.5em) minmax(0,1fr);align-items:center;column-gap:12px}
  .pel-mapa .pel-est-top{flex-direction:column;align-items:flex-start;gap:6px}.pel-mapa svg{margin:0;max-height:80px}
}
/* (y en los más bajos, como el iPhone SE tumbado, sin el pie de las estadísticas, que el tanto más largo ya lo cuenta el
   momento clave, ni el total de cada cualidad bajo lo que ha subido) */
@media (orientation:landscape) and (max-height:400px){.pel-fin :is(.pel-est p,.pel-xp li small){display:none}}
/* (y en los de 375 px, el SE y el mini, 10 px entre bloques y un poco menos de relleno, para que siga cabiendo entero) */
@media (orientation:landscape) and (max-height:380px){
  .pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:8px 12px}.pel-est ul{margin-top:12px;row-gap:8px}.pel-mapa svg{max-height:60px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}}
/* (y con la barra de Safari, el móvil tumbado se queda en 320-360 px de alto: todo más junto, para que el mapa de golpes
   no quede debajo de los botones. Antes, ahí había que desplazar el panel para verlo entero y parecía cortado) */
@media (orientation:landscape) and (max-height:360px){
  .pel-fin :is(.pel-big,.pel-clave,.pel-est,.pel-xp,.pel-mapa,.pel-fact){margin-bottom:8px}.pel-fin :is(.pel-clave,.pel-est,.pel-xp,.pel-mapa){padding:6px 12px}
  .pel-clave p{line-height:1.25}.pel-est ul{margin-top:6px;row-gap:4px}.pel-est li{gap:2px}.pel-xp-bar{margin-top:6px}.pel-xp ul{margin-top:6px}
  .pel-mapa svg{max-height:46px}.pel-fin :is(.pel-fin-a,.pel-fin-b)>:last-child{margin-bottom:0}
}
/* el marcador, solo, arriba a la derecha: su fondo, el filete fucsia de arriba, las esquinas de 8 px y la sombra son de
   .pel-top (ui/neon.css le pone las esquinas al marcador con !important; aquí no lleva fondo ni borde propios) */
.pel-top{gap:0;align-items:stretch;border-radius:8px;overflow:hidden;background:rgba(7,2,15,.9);border-top:2px solid var(--fx,#ff2bd6);box-shadow:0 6px 20px rgba(0,0,0,.35)}
.pel-top .pel-score{background:transparent;border:0;border-radius:0;box-shadow:none;opacity:1}
/* los botones del partido, sueltos arriba a la izquierda (12 de noviembre de 2026, lo pidió el autor: «mucho más rápido»):
   la pausa, el descanso, con los que te quedan en su badge, y la pelota, con su desplegable del cestaño. Redondos, de 48 px,
   con el aro y el velo de los de golpe. Del 11 al 12 de noviembre la pausa fue el último tramo del marcador, con el
   descanso y la pelota dentro de la ventana de pausa: había que parar el partido para pedir un descanso. En la repetición y
   con un panel delante no se ven (la repetición pone su rótulo en esa esquina); con la cámara de la pelota en casa, van a la
   derecha de su imagen */
.pel-rapidos{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--edge,16px));top:calc(env(safe-area-inset-top,0px) + var(--edge,16px));z-index:4;display:flex;align-items:flex-start;gap:10px;pointer-events:none}
@media (min-aspect-ratio:1/1){.pel-root.con-camara:has(>.pcam:not(.mini,.oculta,.cal,.sin)) .pel-rapidos{left:calc(env(safe-area-inset-left,0px) + 14px + clamp(150px,22vw,300px) + 12px)}}   /* (solo mientras tu imagen está ahí: en cuanto te mide baja a la esquina, y los botones se quedaban corridos; de pie, encima del marcador. 28 dic 2026) */
.pel-rapidos>*{pointer-events:auto}
.pel-root:is(.paneled,.repe) .pel-rapidos{visibility:hidden}
.pel-menu,.pr-bola{position:relative;flex:none}
/* (CON LA MISMA CARA QUE LOS DE GOLPE —22 dic 2026; el autor: «el botón de pausa, el de descanso y el de elección de pelota, siento que no está
   acorde con la identidad visual»—: eran discos casi negros con un borde gris. Ahora, el velo de su color y el aro fino, en lila porque no son del
   juego; el descanso, en oro al pedirlo) */
.pr-b{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:calc(var(--mh,26px) + 8px);height:var(--mh,26px);padding:0 9px;border:0;border-radius:0;background:#0c051e;color:#fff;font:700 13px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;cursor:pointer;transition:background .18s,color .18s}
.pr-b[hidden]{display:none}   /* (sin esto, el «display» de arriba le gana al atributo y el reloj no se iba nunca) */
/* (EN LA LÍNEA DEL MARCADOR —24 dic 2026; el autor: «no me gusta nada, es extremadamente grande, no sigue nada la línea ni la identidad visual de
   los marcadores, del marcador contador»—: eran tres fichas sueltas de 46 px, redondeadas y con aro, al lado de un marcador que es una barra lisa de
   26. Ahora son una sola barra, de la altura del marcador y a su misma altura en la pantalla, hecha de casillas como las de los tantos: el mismo
   fondo, la misma raya fina entre casilla y casilla, las esquinas de 6 px solo en los extremos, la letra de los nombres y el número en la cursiva
   de los tantos. El dedo sigue teniendo 46 px de alto: el sitio que se toca es más grande que el dibujo) */
/* (LA SOMBRA DE LA BARRA, SIN «filter». 24 dic 2026: con filter:drop-shadow en .pel-rapidos, la hoja de la pausa —que es position:fixed y cuelga de aquí
   dentro— dejaba de medirse con la pantalla y se medía con la barra: 196×30 px, invisible, y la pausa no se podía ni ver ni cerrar. Un filtro, una
   transformación o un «contain» en un antepasado encierran lo fijo que lleva dentro. La sombra va en un ::before, detrás de las casillas.
   Lo vigilan prueba-botones y prueba-verde: con la pausa abierta, su hoja ocupa la pantalla) */
.pel-rapidos{gap:0}.pel-rapidos::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.3);pointer-events:none}
@media (max-aspect-ratio:1/1){.pel-rapidos::before{display:none}}
.pel-menu .pm-btn{border-radius:6px 0 0 6px}
.pel-menu:not(:has(~ .pr-desc:not([hidden]),~ .pr-bola:not([hidden]))) .pm-btn{border-radius:6px}
.pr-desc:not(:has(~ .pr-bola:not([hidden]))),.pr-bbtn{border-radius:0 6px 6px 0}
/* (EL RELOJ Y LA PELOTA ENTRAN CUANDO HACEN FALTA —23 dic 2026; el autor: «Menú, pelota y reloj… la pelota solo quiero que salga cuando vamos a
   sacar, que podamos elegir, que aparezca y ya está»—: el menú está siempre; el reloj, entre tanto y tanto si te queda algún descanso; la pelota,
   solo antes de sacar tú, con el nombre de la que llevas. Entran desde la izquierda en un tercio de segundo) */
.pr-desc,.pr-bola{animation:pr-entra .28s cubic-bezier(.22,1,.36,1) backwards}@keyframes pr-entra{from{opacity:0;transform:translateX(-8px)}}
@media (prefers-reduced-motion:reduce){.pr-desc,.pr-bola{animation:none}}
.pr-b svg.pr-fl{width:9px;height:9px;opacity:.8}
.pr-b::after{content:'';position:absolute;inset:-10px 0}.pel-menu .pm-btn::after{left:-10px}   /* (el dedo tiene más sitio que el dibujo: 46 px de alto) */
.pr-b:hover,.pr-b:focus-visible{background:#22114f}.pr-b:focus-visible{outline:2px solid #fff;outline-offset:2px;z-index:1}.pr-b:active{background:#2f1a68}
.pr-b img,.pr-b svg{flex:none;width:15px;height:15px;display:block;pointer-events:none}
.pr-b:disabled{opacity:.45;cursor:default}
.pr-n{font:400 17px/1 var(--pel-display,var(--f-display,'MZ Display')),sans-serif;font-style:italic;letter-spacing:0;color:#ffd36a;pointer-events:none}.pr-n:empty{display:none}
@media (min-width:1240px){.pr-b{font-size:15px;padding:0 11px;gap:7px}.pr-b img,.pr-b svg{width:17px;height:17px}.pr-b svg.pr-fl{width:10px;height:10px}.pr-n{font-size:20px}}
/* (LO QUE HA HECHO EL BOTÓN DEL DESCANSO, EN EL MISMO BOTÓN —29 dic 2026; el autor: «No me gusta el bloque de pedir descanso»—: era un rectángulo oscuro con el título
   en amarillo, suelto debajo de los botones, y en el azul solo quedaba una marca, ✓. Ahora el propio botón dice «Pedido» y, unos segundos, se alarga con cuándo llega
   —«con tu próximo tanto»— y se vuelve a recoger; si lo quitas, «Quitado». Una sola cosa, de un solo color. El autor, 19 dic 2026: «el botón de los descansos no
   funcionaba»: el pedido esperaba en silencio —artículo 36 del reglamento— y parecía que no hacía nada) */
.pr-ped,.pr-aviso{pointer-events:none}.pr-ped:empty{display:none}.pr-ped{margin-left:5px}
.pr-aviso{display:block;max-width:0;overflow:hidden;opacity:0;transition:max-width .34s cubic-bezier(.22,1,.36,1),opacity .2s}
.pr-aviso.on{max-width:min(300px,46vw);opacity:1}
.pr-aviso small{display:block;padding-left:7px;font:600 13px/1 var(--f-ui,'MZ Texto'),sans-serif;letter-spacing:0;text-transform:none;white-space:nowrap}
@media (min-width:1240px){.pr-aviso small{font-size:15px}}
@media (prefers-reduced-motion:reduce){.pr-aviso{transition:none}}
/* (con los textos grandes, mientras el botón dice cuándo llega el descanso, la pelota se queda en su dibujo: con el nombre —«Pesada»— llegaba a pisar el marcador) */
body.textos-grandes .pel-root.avisa .pr-bnom{display:none}
.pr-bola.on .pr-bbtn .pr-fl{transform:rotate(180deg)}
/* (UN POCO MÁS GRANDES Y CON COLOR —24 dic 2026, tarde; el autor: «El menú y el descanso y la adición de pelotas puede ser un poquito más grande y
   darle color. Todo en negro no queda muy bien»—: 6 px más altas que el marcador, lo que mide tu nombre con la barra del súper golpe debajo.
   Y CADA UNO DEL SUYO —28 dic 2026; el autor, con su captura: «el menú no sigue mucho la identidad visual del otro marcador. Tiene líneas muy gruesas y debería
   diferenciarse de color tanto el menú como la pelota como los descansos»—. El menú y el descanso iban los dos en violeta, con degradado, y una raya blanca entre
   casilla y casilla —con Alto contraste, un marco entero—. Ahora son del mismo dibujo que el marcador: casillas lisas, sin una sola raya, cada una de su color —el menú,
   violeta; los descansos, azul claro; la pelota, rosa—. Al señalarlo o abrirlo, su mismo color, más claro; pedido, el azul encendido con la letra oscura. Con Alto contraste, iguales. La letra blanca pasa de 4,5:1 en los tres. Lo vigila prueba-botones.
   Y EL RELOJ CON SU NÚMERO, UNA SOLA COSA —28 dic 2026; el autor: «el icono del reloj y la numeración de tiempos debería ir juntos. Es un mismo bloque, pertenece a lo
   mismo»—: el número iba en una casilla negra aparte, como la de los tantos, y parecían dos botones. Ahora, los dos sobre el mismo azul y pegados, y al pedirlo los dos
   cambian a la vez) */
.pr-b{--bc:#6d2be0;--bl:#8145ea;height:calc(var(--mh,26px) + var(--emo,6px));min-width:calc(var(--mh,26px) + 16px);padding:0 11px;gap:7px;font-size:14px;background:var(--bc)}.pr-desc{--bc:#0b73b4;--bl:#1d7fbd}.pr-bbtn{--bc:#d4147a;--bl:#df1c82}
.pr-b img,.pr-b svg{width:18px;height:18px}.pr-b svg.pr-fl{width:10px;height:10px;opacity:.9}
.pr-b:hover,.pr-b:focus-visible,.pr-b:active,.pel-menu.on .pm-btn,.pr-bola.on .pr-bbtn{background:var(--bl)}   /* (el color, escrito: con color-mix, en un iPhone de antes de 2023 el botón abierto se quedaba sin fondo) */
.pr-desc{gap:2px}.pr-n{color:inherit;font-size:20px}
.pr-desc.pedido{--bc:#58c4ff;--bl:#83d3ff;color:#0c051e}.pr-desc.pedido svg{stroke:#0c051e}.pr-desc.pedido svg circle{fill:#0c051e}.pr-desc.pedido svg path:last-child{stroke:#58c4ff}
@media (min-width:1240px){.pr-b{font-size:16px;padding:0 13px;gap:8px}.pr-desc{gap:3px}.pr-b img,.pr-b svg{width:20px;height:20px}.pr-b svg.pr-fl{width:11px;height:11px}.pr-n{font-size:23px}}
/* (el desplegable de la pelota: debajo de su botón, con la pista de qué se puede hacer y una fila por pelota) */
.pr-bhoja{display:none;position:absolute;left:0;top:calc(100% + 8px);z-index:5;width:max-content;min-width:200px;max-width:min(300px,calc(100vw - 32px));padding:10px;border-radius:8px;background:rgba(12,5,30,.96);box-shadow:0 12px 30px rgba(0,0,0,.45);flex-direction:column;gap:6px;color:#fff}
.pr-bola.on .pr-bhoja{display:flex}
/* (de pie no caben en fila al lado del marcador: van en columna por el borde izquierdo y la pelota abre su lista a la derecha) */
@media (max-aspect-ratio:1/1){.pel-rapidos{flex-direction:column;gap:5px}.pel-root .pel-rapidos .pr-b.pr-b{border-radius:6px}.pr-bhoja{left:calc(100% + 8px);top:0}.pr-bnom{display:none}}   /* (de pie, cada casilla suelta, con sus cuatro esquinas; la pelota, sin el nombre: al lado va el consejo y lo pisaba) */
.pr-btit{font:400 20px/1.05 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase}
.pr-bhoja .pb-pista{font:600 var(--fs-xs)/1.3 var(--f-ui,'MZ Texto'),sans-serif;color:#cbbff0}.pr-bhoja .pb-pista:empty{display:none}
.pr-bhoja .pb-lista{display:flex;flex-direction:column;gap:6px;margin-top:2px}
.pr-op{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:10px;min-height:44px;padding:6px 12px 6px 10px;border:0;border-radius:6px;background:rgba(255,255,255,.07);color:#fff;text-align:left;cursor:pointer}
.pr-op svg{width:24px;height:24px}.pr-op b{font:800 var(--fs-sm)/1.1 var(--f-cond,'MZ Texto'),sans-serif}.pr-op small{font:700 var(--fs-xs)/1 var(--f-cond,'MZ Texto'),sans-serif;color:#cbbff0}
.pr-op[aria-checked="true"]{background:#d4147a}.pr-op[aria-checked="true"] small{color:#fff}
.pr-op:disabled{cursor:default}.pr-op:disabled:not([aria-checked="true"]){opacity:.5}
/* (con Alto contraste, los tres del mismo color que sin él: aquí hubo dos veces una regla aparte —negros con un filo blanco, y luego los dos violetas con sus rayas—. 28 dic 2026) */
body.alto-contraste .pr-bhoja{background:#1d0a45}
/* (el menú del partido es la ventana de pausa de src/ui/pausa.js: centrada sobre el partido, con sus filas) */
.pm-hoja{display:none}.pel-menu.on .pm-hoja{display:grid}
.pz-k{flex:none;display:grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:6px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);font:800 var(--fs-xs)/1 var(--f-cond,'MZ Texto'),sans-serif;color:#e6def7}
.pr-desc.llama{animation:pr-entra .28s cubic-bezier(.22,1,.36,1) backwards,pel-llama 1s ease-in-out .28s infinite alternate}@keyframes pel-llama{to{background:#248cd0}}
@media (prefers-reduced-motion:reduce){.pr-desc.llama{animation:none}}
`;
const BOLA = bolaSVG();
// (la llama de las rachas)
const LLAMA = '<svg viewBox="4.75 2 14.5 14.5" aria-hidden="true"><path d="M12 2c1 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3.5 2-4.5.2 1.6 1 2.6 2 3 0-3 .5-5.5.5-8.5z" fill="currentColor"/></svg>';   // (la pelota de verdad, en dibujo: pelota/bola.js)

/** Mete en la página los estilos del partido (una vez). La pasaka (src/game/pasaka3d.js) usa la misma interfaz. */
export function pelotaStyle() { if (!document.getElementById('pel-style')) { const st = document.createElement('style'); st.id = 'pel-style'; st.textContent = CSS + cssGuia; document.head.appendChild(st); } }
// (la X de salir —la usa la pasaka—, el menú, el reloj y la pelota, los mismos dibujos que en el mando del móvil: ui/iconosTrazo.js)
export const X_ICON = trazo('close');
const PAUSA = trazo('menu');   // (tres rayas: es el menú del partido, no una pausa; el autor, 23 dic 2026: «prefiero que sea como una especie de menú»)

// (UNA ANIMACIÓN VUELVE A EMPEZAR SIN RECOLOCAR LA PÁGINA —25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—. Para que un
// rótulo rebote otra vez se le quita la clase, se obliga al navegador a darse por enterado y se le vuelve a poner. Se hacía con `void el.offsetWidth`,
// que además de los estilos le hace recolocar toda la página en mitad del paso del juego: medido, 6 ms en cada golpe y 11 ms al acabar cada tanto, en un
// ordenador. Para volver a empezar basta con que calcule los estilos: se le pide un estilo ya calculado, que no recoloca nada. __mideYa: como antes)
const otraVez = (el) => { if (globalThis.__mideYa) void el.offsetWidth; else void getComputedStyle(el).opacity; };
// (y los rótulos de cada golpe —el nombre del golpe, la nota y la barra del súper—, sin pedirle nada al navegador: la clase se quita y se vuelve a poner
// dos imágenes después, cuando él ya ha visto el rótulo sin ella. Calcular los estilos en el momento, aun sin recolocar, eran 6 ms por golpe. fuera: la
// quita y, si estaba pendiente de ponerse, ya no se pone)
const luego = (el, cls = 'on') => { const R = el._lg ||= {}; el.classList.remove(cls); if (R[cls]) cancelAnimationFrame(R[cls]);
  if (globalThis.__mideYa) { R[cls] = 0; void el.offsetWidth; el.classList.add(cls); return; }
  R[cls] = requestAnimationFrame(() => { R[cls] = requestAnimationFrame(() => { R[cls] = 0; el.classList.add(cls); }); }); };
const fuera = (el, cls = 'on') => { if (!el) return; const R = el._lg; if (R?.[cls]) { cancelAnimationFrame(R[cls]); R[cls] = 0; } el.classList.remove(cls); };
export class PelotaHud {
  constructor(container, txt, names, touch, cols = { you: 'azul', rival: 'rojo' }) {
    this.txt = txt; this.touch = touch;
    // (la ventana de pausa: sus textos y, con teclado, la tecla de cada opción junto a su botón)
    const PZ = txt.pausa || {}, tecla = (k) => touch ? '' : `<kbd class="pz-k">${k}</kbd>`;
    pelotaStyle();
    const r = this.root = document.createElement('div'); r.className = 'pel-root';
    // (los botones a la izquierda y el joystick a la derecha, para quien juega con la izquierda: Ajustes, «Botones de golpe»)
    try { if (localStorage.getItem(clave('pelota-zurda')) === '1') r.classList.add('zurda'); } catch (e) { /* a la derecha */ }
    // (el esprint en la esquina, con GOLPE encima: de serie desde la noche del 22 dic 2026; con «Golpe» en Ajustes, «Botón de la esquina», como antes)
    { let golpe = false; try { golpe = localStorage.getItem(clave('pelota-esquina')) === 'golpe'; } catch (e) { /* de serie */ } if (!golpe) r.classList.add('esq-esp'); }
    r.innerHTML = `
      <div class="pel-top"><div class="pel-score">
        <div class="pel-side ${cols.you === 'rojo' ? 'pel-red' : 'pel-blue'}" data-side="you"><div class="ps-aros"></div><div class="ps-cab"><i class="ps-marca"><i class="ps-racha" data-pel-r="you"></i><i class="pel-serve" data-pel-s="you"></i></i><span data-sin-encaje></span><b data-pel-n="you">0</b></div><div class="ps-emo" role="img" aria-label="${esc(txt.superTxt?.boton || 'Súper golpe')}" title="${esc(txt.superTxt?.boton || 'Súper golpe')}" hidden><i><u></u></i></div></div>
        <div class="pel-mid" data-pel-mid></div>
        <div class="pel-side ${cols.rival === 'azul' ? 'pel-blue' : 'pel-red'}" data-side="rival"><div class="ps-cab"><b data-pel-n="rival">0</b><span data-sin-encaje></span><i class="ps-marca"><i class="ps-racha" data-pel-r="rival"></i><i class="pel-serve" data-pel-s="rival"></i></i></div><div class="ps-aros"></div></div>
        <div class="pel-tanto" aria-hidden="true"><u></u><i></i><b></b></div>
      </div><div class="pel-autor" aria-hidden="true"><div class="pa-in"><span class="pa-carta"></span><div class="pa-tx"><small></small><b></b><em></em></div></div></div></div>
      <div class="pel-rapidos"><div class="pel-menu"><button type="button" class="pm-btn pr-b" aria-haspopup="true" aria-expanded="false" aria-label="${txt.menu || 'Menú'}">${PAUSA}</button><div class="pm-hoja pz-fondo" role="dialog" aria-modal="true" aria-label="${esc(PZ.titulo || 'Pausa')}"><div class="pz-panel">${pzCabecera(esc(PZ.titulo || 'Pausa'), esc(PZ.cerrar || 'Cerrar'))}<div class="pz-lista">
        ${pzFila({ cls: 'pm-seguir', titulo: esc(PZ.seguir?.[0] || 'Continuar'), sub: esc(PZ.seguir?.[1] || ''), ico: PZ_ICO.seguir })}
        ${pzFila({ cls: 'pm-vista', titulo: esc(txt.vistaFP || 'Primera persona'), sub: esc(PZ.vista || ''), ico: PZ_ICO.ojo, extra: tecla('V'), attrs: 'hidden aria-pressed="false"' })}
        ${pzFila({ cls: 'pm-plano', titulo: '', sub: esc(PZ.camara || ''), ico: PZ_ICO.camara, extra: tecla('C') })}
        ${pzFila({ cls: 'pm-fichas', titulo: esc(txt.fichas || 'Fichas'), sub: esc(PZ.fichas || ''), ico: PZ_ICO.fichas, attrs: 'hidden' })}
        ${pzFila({ cls: 'pm-guia', titulo: esc(PZ.guia?.[0] || 'Cómo se golpea'), sub: esc(PZ.guia?.[1] || ''), ico: PZ_ICO.controles })}
        ${pzFila({ cls: 'pm-salir', titulo: esc(txt.salirPartido || txt.exit), sub: esc(PZ.salir || ''), ico: PZ_ICO.salir })}
      </div></div></div></div>
        <button type="button" class="pr-b pr-desc" hidden aria-label="${esc(txt.desc?.btn || 'Descanso')}">${trazo('descanso')}<i class="pr-n"></i><span class="pr-ped"></span><span class="pr-aviso" role="status" aria-live="polite"><small></small></span></button>
        <div class="pr-bola" hidden><button type="button" class="pr-b pr-bbtn" aria-haspopup="true" aria-expanded="false" aria-label="${esc(txt.pelotaT || 'Pelota')}">${trazo('pelota')}<span class="pr-bnom"></span><svg class="pr-fl" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="pr-bhoja" role="menu" aria-label="${esc(txt.pelotaT || 'Pelota')}"><b class="pr-btit">${esc(txt.pelotaT || 'Pelota')}</b><small class="pb-pista"></small><div class="pb-lista"></div></div></div>
      </div>
      <div class="pel-sobre" aria-hidden="true"><b>${esc(short(names.you))}</b><i></i></div>
      <div class="pel-call"><h3></h3><div class="pc-placa"><div class="pc-vs" hidden></div><p></p><div class="pel-kantari"></div><div class="pel-racha" hidden></div></div></div>
      <div class="pel-golpe" aria-live="off"></div>
      <div class="pel-camya" aria-live="polite"></div>
      <div class="pel-com" role="status" aria-live="polite"></div>
      <div class="pel-q"></div>
      <div class="pel-tip"></div>
      ${touch ? '' : `<div class="pel-teclas" aria-hidden="true">${(txt.teclas || []).map(([k, t]) => `<span>${k ? `<kbd>${k}</kbd>` : ''}${t}</span>`).join('')}</div>`}
      <div class="pel-stick"><div class="pel-knob"><i></i></div></div>
      ${touch ? '<div class="pel-stickhint"><svg viewBox="0 0 48 48" width="46" height="46"><path d="M24 6l6 7h-4v8h8v-4l7 7-7 7v-4h-8v8h4l-6 7-6-7h4v-8h-8v4l-7-7 7-7v4h8v-8h-4z" fill="#fff" opacity=".9"/></svg></div>' : ''}
      <div class="pel-btns${touch ? '' : ' con-teclas'}"><div class="pel-bcol"><button class="pel-btn pel-drop pel-cut" data-k="cut" aria-label="${txt.cut}"><span>${txt.cut}</span><b class="pel-pw" aria-hidden="true"></b>${touch ? '' : `<small class="pel-hk">${txt.cutKey || ''}</small>`}</button><button class="pel-btn pel-drop pel-dejada" data-k="drop" aria-label="${txt.drop}"><span>${txt.drop}</span><b class="pel-pw" aria-hidden="true"></b>${touch ? '' : `<small class="pel-hk">${txt.dropKey || ''}</small>`}</button></div><div class="pel-gcol"><button class="pel-btn pel-sprint" data-k="sprint" aria-label="${txt.sprint || 'ESPRINT'}"><span>${txt.sprint || 'ESPRINT'}</span>${touch ? '' : `<small class="pel-hk">${txt.sprintKey || ''}</small>`}</button><button class="pel-btn pel-hit" aria-label="${txt.hit}"><span class="pel-hl">${txt.hit}</span><b class="pel-pw" aria-hidden="true"></b>${touch ? '' : `<small class="pel-hk">${txt.hitKey || ''}</small>`}<i class="pel-tring" aria-hidden="true"></i></button></div></div>`;
    // (en cada botón, el aro del pulso y la pieza del relleno: ver el estilo, «EL PULSO, SIN REPINTAR»)
    for (const b of r.querySelectorAll('.pel-btn')) { const ll = document.createElement('i'); ll.className = 'pel-llena'; ll.setAttribute('aria-hidden', 'true'); ll.innerHTML = '<i></i>';
      const pu = document.createElement('i'); pu.className = 'pel-pulso'; pu.setAttribute('aria-hidden', 'true'); b.prepend(pu, ll); }
    container.appendChild(r);
    this.$ = (s) => r.querySelector(s);
    this.nom = [names.you, names.rival];
    this.nombres(); requestAnimationFrame(() => this.nombres()); document.fonts?.ready?.then(() => { this.nombres(); this._scH = 0; fitCircles(r.querySelector('.pel-btns')); });
    fitCircles(r.querySelector('.pel-btns')); this.onFit = () => { this._scH = 0; this._tam = null; fitCircles(r.querySelector('.pel-btns')); this.nombres(); const av = this.$('.pel-tip'); if (av) this.ponTip(av); }; addEventListener('resize', this.onFit);   // (el aviso del saque, también: al girar la pantalla se quedaba donde estaba, o estirado de arriba abajo. 28 dic 2026)
    this.callT = 0; this.qT = 0;
    // el menú: al tocar su botón se abre y el partido se para (onMenu); al elegir algo o tocar fuera, se cierra y sigue.
    // Con el descanso empezado se abre solo, con «Seguir», sin parar el partido (el minuto de descanso corre)
    const m = this.menuEl = r.querySelector('.pel-menu'), rap = r.querySelector('.pel-rapidos'), bol = this.bolaEl = r.querySelector('.pr-bola');
    // (el desplegable de la pelota: se abre y se cierra con su botón, sin parar el partido; se elige y se cierra)
    const bolas = this.abreBolas = (on) => { if (bol.classList.contains('on') === on) return; bol.classList.toggle('on', on); bol.querySelector('.pr-bbtn').setAttribute('aria-expanded', String(on)); };
    const abre = this.abreMenu = (on, mano = true) => {
      if (m.classList.contains('on') === on) return;
      m.classList.toggle('on', on); m.querySelector('.pm-btn').setAttribute('aria-expanded', String(on));
      if (mano || !on) this.onMenu?.(on, mano);
      if (on) bolas(false);
    };
    const hoja = m.querySelector('.pm-hoja');
    tap(rap, (b) => {
      if (b.classList.contains('pm-btn')) return abre(!m.classList.contains('on'));
      if (b.classList.contains('pr-desc')) { bolas(false); this.onDescanso?.(); return; }
      if (b.classList.contains('pr-bbtn')) return bolas(!bol.classList.contains('on'));
      // (Continuar y la equis cierran la ventana y el partido sigue; en pleno descanso, además, lo terminan, como «Seguir»)
      if (b.classList.contains('pm-seguir') || b.classList.contains('pz-x')) { const desc = m._ahora; abre(false); if (desc) this.onDescanso?.(); return; }
      if (b.classList.contains('pm-fichas')) { abre(false); this.onFichas?.(); return; }
      if (b.classList.contains('pm-guia')) { abre(false); this.onGuia?.(); return; }   // (los golpes, en dibujos: guia.js)
      if (b.classList.contains('pm-vista')) { abre(false); this.onVista?.(); return; }
      if (b.classList.contains('pm-plano')) { this.onPlano?.(); return; }   // (la cámara: cambia sin cerrar el menú, se ve detrás)
      if (b.classList.contains('pm-salir')) { abre(false); this.onSalir?.(); return; }
      if (b.dataset.bola != null) { this.onBola?.(+b.dataset.bola); bolas(false); }
    });
    // (tocar fuera de la ventana, en el partido oscurecido, también la cierra; en el descanso no, que se cierra con Seguir)
    this.fueraMenu = (e) => { if (m.classList.contains('on') && !m._ahora && (!m.contains(e.target) || e.target === hoja)) abre(false); if (bol.classList.contains('on') && !bol.contains(e.target)) bolas(false); };
    addEventListener('pointerdown', this.fueraMenu, true);
    this.cierraBolas = () => bolas(false);
  }
  /** La vista en primera persona, en el menú (solo en la pelota en casa): on, si sale; fp, si está puesta */
  /** «Pelota en casa»: lo que toca ahora —'saca', 'viene', 'pega', 'bien' o nada—, en grande, abajo y en el centro (match.js, avisoCasa) */
  camYa(k) { const el = this._cy ||= this.$('.pel-camya'); if (!el) return; const T = this.txt.camYa || { saca: 'Saca: mueve el brazo', viene: 'Prepárate', pega: '¡Pega!', bien: '¡Bien!' };
    el.className = 'pel-camya' + (k ? ' on ' + k : ''); if (k) el.textContent = T[k] || ''; }
  vista(on, fp) { const b = this.menuEl.querySelector('.pm-vista'); if (!b) return; b.hidden = !on; b.setAttribute('aria-pressed', String(!!fp)); }
  /** La cámara elegida, en el menú: «Cámara: General», «Cámara: Detrás de ti»… */
  plano(txt) { const s = this.menuEl?.querySelector('.pm-plano .pz-tx b'); if (s) s.textContent = txt; }
  /** Cómo se golpea, en el menú (no con la cámara: ahí no hay botones) */
  guia(on) { const b = this.menuEl.querySelector('.pm-guia'); if (b) b.hidden = !on; }
  /** Las fichas de los pelotaris, en el menú (no en el peloteo de entrenar) */
  fichas(on) { const b = this.menuEl.querySelector('.pm-fichas'); if (b) b.hidden = !on; }
  // LOS AROS DEL MARCADOR (22 dic 2026; el autor: «estirar más el marcador y a cada jugador hacerle una circunferencia de llenado de energía y
  // del golpeo»). Cada pelotari, su cara en un aro en la punta de su lado: lo que le queda de energía —dorado; naranja y rojo al
  // cansarse—. El súper golpe, aparte, en una barrita fina debajo de tu nombre (emocion). Filas { id, name, en (0 a 1), side ('you' | 'rival'), me }; null los esconde. cara(fila): el
  // html de su figura. Por parejas, uno por pelotari
  energy(rows, cara = null) {
    const cajas = this._aros ||= [...this.root.querySelectorAll('.ps-aros')];
    if (!rows) { if (this._arosOn !== false) { this._arosOn = false; for (const b of cajas) b.hidden = true; } return; }
    const key = rows.map(r => r.id + r.side + (r.name || '')).join();
    if (this.enKey !== key) {
      this.enKey = key; this._aro = {}; const en = esc(this.txt.energy || 'Energía');
      for (const b of cajas) { const side = b.parentElement.dataset.side, L = rows.filter(r => r.side === side);
        b.innerHTML = L.map(r => `<i class="ps-aro" data-id="${esc(r.id)}" role="img" aria-label="${en}" title="${en}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="a-pi" cx="20" cy="20" r="17.6"/><circle class="a-en" cx="20" cy="20" r="17.6" pathLength="100"/></svg><span class="ps-cara">${cara?.(r) || ''}</span></i>`).join('');
        b.classList.toggle('dos', L.length > 1); }
      for (const el of this.root.querySelectorAll('.ps-aro')) this._aro[el.dataset.id] = { el, en: el.querySelector('.a-en') };
      this.root.querySelectorAll('.ps-cara img[data-aro]').forEach(encajaCara);   // (todas las caras, igual de grandes y centradas: ui/caraAro.js)
      this.nombres();
    }
    if (this._arosOn !== true) { this._arosOn = true; for (const b of cajas) b.hidden = false; this.nombres(); }
    for (const r of rows) { const A = this._aro[r.id]; if (!A) continue;
      const v = Math.round(r.en * 50) / 50; if (A.v === v) continue; A.v = v;
      A.en.style.strokeDashoffset = (101 - v * 101).toFixed(0); A.el.classList.toggle('mid', v < 0.5 && v >= 0.25); A.el.classList.toggle('low', v < 0.25);
    }
  }
  /** Los descansos, en su botón suelto de arriba a la izquierda: cuántos te quedan (en su badge), pedido (rosa) o
   *  descansando ahora (sin abrir la ventana de pausa: se ve descansar al pelotari y el partido sigue solo); on: false, fuera */
  descansos(on, n, pedido, ahora) {
    const el = this.menuEl, b = this.root.querySelector('.pr-desc'); if (!el || !b) return;
    const D = this.txt.desc || {}, k = `${on}|${n}|${pedido}|${ahora}`; if (b._k === k) return; b._k = k;
    // (si en pleno descanso se abre la ventana de pausa, lleva el título «Descanso» y Continuar lo termina)
    const PZ = this.txt.pausa || {}, seguir = el.querySelector('.pm-seguir small'), tit = el.querySelector('.pz-tit');
    if (seguir) seguir.textContent = ahora ? (PZ.descAhora || '') : (PZ.seguir?.[1] || '');
    if (tit) tit.textContent = ahora ? (PZ.descanso || D.tuyo || '') : (PZ.titulo || '');
    b.hidden = !on || !!ahora;
    if (on) {
      b.querySelector('.pr-n').textContent = pedido ? '' : n; b.querySelector('.pr-ped').textContent = pedido ? D.pedido || 'Pedido' : ''; b.disabled = !n && !pedido; b.classList.toggle('pedido', !!pedido);
      const t = pedido ? `${D.pedido || 'Pedido'}. ${PZ.descPedido || ''}` : `${D.btn || 'Descanso'}: ${D.quedan ? D.quedan(n) : n}`;
      b.setAttribute('aria-label', t.trim()); b.title = t.trim();
    }
    // (el descanso ya no abre la ventana de pausa: el partido no se para, se ve al pelotari recuperando el aire unos segundos
    // y se vuelve al saque solo. El autor, 19 de noviembre de 2026: «no hace falta que se pause el juego, simplemente que se
    // vea al jugador descansando unos segundos y vuelve el juego, no que se pause y vaya a menú»)
    el._ahora = ahora;
  }
  /** Lo que ha hecho el botón del descanso, en el mismo botón, que se alarga unos segundos: cuándo llega, o que lo has quitado */
  avisoDesc(txt = '') { const a = this.root.querySelector('.pr-aviso'); if (!a) return; if (txt) a.querySelector('small').textContent = txt; a.classList.toggle('on', !!txt); this.root.classList.toggle('avisa', !!txt); this.avisoT = txt ? Math.min(5, 2.4 + txt.length * 0.035) : 0; }
  /** El botón del descanso brilla si estás cansado y te quedan descansos */
  cansado(on) { this.root.querySelector('.pr-desc')?.classList.toggle('llama', !!on); }
  /** (El rey de la pista, reyPista.js) La tarjeta de la rotación, en el centro; sin nada, se quita. */
  rey(html) {
    let c = this.root.querySelector('.pel-rey');
    if (!html) { c?.classList.remove('on'); return; }
    if (!c) { c = document.createElement('div'); c.className = 'pel-rey'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); this.root.appendChild(c); }
    c.innerHTML = html; otraVez(c); c.classList.add('on');
    if (this.autorT > 0) this.autorT = 0.01;   // (el rótulo de quién ha hecho el tanto, fuera ya: salía debajo, a medio irse)
  }
  /** El nombre de cada lado */
  setNames(you, rival) { if (this.nom[0] === you && this.nom[1] === rival) return; this.nom = [you, rival]; this.nombres(); }
  /** Los dos nombres, escritos para que quepan enteros y a la misma letra (nombresMarcador.js). Se mide con un lienzo, no con copias del texto: la página se recoloca una vez, no
   *  cuatro. Se vuelve a hacer al cambiar los nombres, las caras o la pantalla; la llama de la racha tiene su casilla y no los mueve */
  nombres() {
    const S = this._noms ||= [...this.root.querySelectorAll('.ps-cab>span')], cab = S[0].parentElement, e = getComputedStyle(S[0]), espacio = parseFloat(e.letterSpacing) / parseFloat(e.fontSize) || 0;
    const M = PelotaHud.regla ||= document.createElement('canvas').getContext('2d'); M.font = `${e.fontWeight} 100px ${e.fontFamily}`;
    const ancho = (t) => M.measureText(t.toLocaleUpperCase()).width / 100 + t.length * espacio, reto = this.root.classList.contains('reto');
    const cajas = S.map((x, i) => { if (reto && i) return Infinity; const c = getComputedStyle(x); return x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); });
    const { letra, lados } = cajas[0] > 0 ? encajaNombres(this.nom, cajas, { letra: parseFloat(getComputedStyle(cab).fontSize), alto: cab.clientHeight, ancho }) : { letra: 0, lados: this.nom.map(separa) };
    S.forEach((x, i) => { const L = lados[i], t = L.join('\n'), entero = separa(this.nom[i]).join(' · '); x.style.fontSize = letra ? `${letra}px` : '';
      if (x._t !== t) { x._t = t; x.innerHTML = L.length > 1 ? L.map(l => `<em>${esc(l)}</em>`).join('') : esc(L[0] || ''); x.classList.toggle('dos', L.length > 1); }
      if (L.join(' ') !== separa(this.nom[i]).join(' ')) x.title = entero; else x.removeAttribute('title'); });
  }
  /** El marcador de un ejercicio (Dejadas, Diana, Peloteo): sin la cara, el punto de saque ni el color de un rival, que ahí no hay */
  reto(on) { if (this.root.classList.contains('reto') === !!on) return; this.root.classList.toggle('reto', !!on); this.nombres(); }
  setScore(you, rival, server, mid) {
    for (const [k, v] of [['you', you], ['rival', rival]]) {
      const el = this.$(`[data-pel-n=${k}]`), antes = Number(el.textContent), side = el.closest('.pel-side');
      el.textContent = v;
      // (al sumar, la cifra salta y su lado se ilumina: el marcador de la tele)
      if (Number.isFinite(+v) && v !== '' && +v > antes) { luego(el, 'sube'); luego(side, 'gana'); }
    }
    for (const el of this.root.querySelectorAll('.pel-serve')) el.classList.toggle('on', el.dataset.pelS === server);
    if (mid != null) this.$('[data-pel-mid]').textContent = mid;
  }
  /** El punto de quién saca, solo (al caer la chapa) */
  saque(server) { for (const el of this.root.querySelectorAll('.pel-serve')) el.classList.toggle('on', el.dataset.pelS === server); }
  /** El aviso grande del juez. Un solo diseño para todos (28 dic 2026: el del botillero llevaba aún el de antes, la barra rosa con brillo). extra: { col ('azul' o 'rojo': la raya de quien gana el tanto), racha (el rótulo de racha),
   *  vs: [[nombre, pueblo, color], [nombre, pueblo, color]] (los dos que salen a la cancha, cada uno en su bloque de color) } */
  call(title, sub, kant, secs = 2, extra = null) {
    const c = this.$('.pel-call'); c.querySelector('h3').textContent = title; c.querySelector('p').textContent = sub || '';
    // (la placa de debajo: los dos pelotaris en sus colores con el VS en medio, o la línea pequeña, lo que cantó el juez y la
    // racha; sin nada de eso, solo la franja del título. Las frases largas, las del botillero, en letra de leer)
    const vs = c.querySelector('.pc-vs'), V = extra?.vs; vs.hidden = !V;
    vs.innerHTML = V ? V.map(([n, t, col], i) => `${i ? '<i>VS</i>' : ''}<span class="pc-eq ${col === 'rojo' ? 'rojo' : 'azul'}"><b>${esc(n)}</b>${t ? `<small>${esc(t)}</small>` : ''}</span>`).join('') : '';
    if (V) sub = '';
    c.classList.add('d'); c.classList.toggle('solo', !V && !sub && !kant && !extra?.racha); c.classList.toggle('largo', (sub || '').length > 46);
    c.classList.remove('c-azul', 'c-rojo'); if (extra?.col) c.classList.add('c-' + extra.col);
    const rc = c.querySelector('.pel-racha'); rc.hidden = !extra?.racha; rc.innerHTML = extra?.racha ? `${LLAMA}<span>${esc(extra.racha)}</span>` : '';
    c.querySelector('p').style.display = sub ? '' : 'none';
    const k = c.querySelector('.pel-kantari'); k.textContent = kant ? `«${kant}»` : ''; k.style.display = kant ? '' : 'none';
    c.classList.add('on'); this.callT = secs; this.root.classList.add('calling');
    // (si se cruza con el marcador de arriba a la derecha, baja justo debajo de él, con su hueco: en el móvil apaisado el
    // rótulo grande pisaba las barras de energía)
    c.style.top = ''; const m = this.$('.pel-top')?.getBoundingClientRect(), a = c.getBoundingClientRect(), R = this.root.getBoundingClientRect();
    if (m && m.width > 0 && a.right > m.left - 12 && a.left < m.right + 12 && a.top < m.bottom + 12) c.style.top = `${Math.round(enCss(m.bottom - R.top) + 12)}px`;
  }
  /** La ficha de encima de tu pelotari: x, y, en píxeles de la pantalla del partido (null la quita); col, tu color; solo, la punta sin el nombre */
  /** El ancho y el alto del marcador, en sus propias medidas, sin pedírselos al navegador en cada imagen —cada vez le obliga a recolocar la página—:
   *  solo cambian con la ventana (util/ventana.js). 25 dic 2026 */
  tam() { const T = this._tam; if (T && T[2] === VENTANA.w && T[3] === VENTANA.h) return T; const w = this.root.clientWidth, h = this.root.clientHeight; if (!w) return [w, h]; return (this._tam = [w, h, VENTANA.w, VENTANA.h]); }
  sobre(x, y, col, solo = false) {
    const el = this._sob ||= this.$('.pel-sobre'); if (!el) return;
    if (x == null) { if (this._sobOn) { this._sobOn = false; el.classList.remove('on'); } return; }
    if (!this._sobOn || this._sobSolo !== solo) { this._sobOn = true; this._sobSolo = solo; el.className = 'pel-sobre on' + (col === 'rojo' ? ' rojo' : '') + (solo ? ' solo' : ''); }
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`;
  }
  /** El tanto: el marcador se convierte un momento en lo que canta el juez («¡Tanto!», «¡Falta!»…) con una franja del
   *  color de quien lo gana, que entra desde su lado, y debajo sale quién lo ha hecho, con su carta.
   *  o: { lado ('you' | 'rival'), col ('azul' | 'rojo'), nombre, sobre (la línea pequeña de encima del nombre), carta (el
   *  html de su figura), racha, secs } */
  tanto(title, o = {}) {
    const top = this.$('.pel-top'), b = this.$('.pel-tanto'), a = this.$('.pel-autor'), rojo = o.col === 'rojo';
    b.querySelector('b').textContent = title;
    b.className = 'pel-tanto' + (o.lado === 'rival' ? ' der' : '') + (rojo ? ' rojo' : ''); luego(b); luego(top, 'tantea');
    a.querySelector('.pa-carta').innerHTML = o.carta || ''; a.querySelector('small').textContent = o.sobre || ''; a.querySelector('.pa-tx b').textContent = short(o.nombre || '');
    a.querySelector('em').innerHTML = o.racha ? `${LLAMA}<span>${esc(o.racha)}</span>` : '';
    a.className = 'pel-autor on' + (rojo ? ' rojo' : '');
    // (el aviso grande y el nombre del golpe, fuera: el tanto ya lo cuenta el marcador)
    this.$('.pel-call').classList.remove('on'); this.callT = 0; this.gT = 0; fuera(this._g);
    this.autorT = o.secs || 2.8; this.root.classList.add('calling');
  }
  /** El rótulo de los comentarios, solo con los subtítulos puestos (comenta.js): c = { rol, texto, r ('n' narra, 'e' explica) }; null lo quita.
   *  Cada frase se ve al menos 2,4 s: si llega otra antes, espera su turno (solo la última que llega) */
  comenta(c) {
    const el = this._com ||= this.$('.pel-com'); if (!el) return;
    if (!c) { el.classList.remove('on'); this.comT = 0; this.comSig = null; return; }
    if (this.comT > 0 && this.comVisto < 2.4) { this.comSig = c; return; }
    this.comVisto = 0; el.className = 'pel-com ' + (c.r === 'e' ? 'e' : 'n');
    el.innerHTML = `<i class="pc-q" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-6 9a6 6 0 0 0 5 5.9V21h2v-3.1A6 6 0 0 0 18 12h-2a4 4 0 0 1-8 0z" fill="currentColor"/></svg></i><b>${esc(c.rol)}</b><p>${esc(c.texto)}</p>`;
    otraVez(el); el.classList.add('on'); this.comT = Math.min(6, 2.6 + c.texto.length / 30);
  }
  /** Un dato de la pelota, en el rótulo de los comentarios (match.js, cuentaDato): d = { tit, texto }, segundos, lo que se hace al quitarse —con cuánto se ha visto— y cuándo hay que quitarlo antes */
  dato(d, seg, alAcabar, fuera) {
    const el = this._com ||= this.$('.pel-com'); if (!el) return; this.comSig = null; this.comVisto = 0; el.className = 'pel-com d';
    el.innerHTML = `<p data-notr><b>${esc(d.tit)}</b> <span>${esc(d.texto)}</span></p>`; otraVez(el); el.classList.add('on'); this.comT = seg; this.finDato = alAcabar; this.fueraDato = fuera;
  }
  /** ¿Hay algo escrito en pantalla ahora mismo? (para no poner un dato encima, o al lado, de otra cosa) */
  ocupado() { return this.comT > 0 || this.callT > 0 || this.autorT > 0 || this.avisoT > 0 || !!this.$('.pel-tip')?._t; }
  /** La racha de un lado en el marcador: n (tantos seguidos; vacío, se quita) y lo que dice para quien no ve el icono */
  setRacha(side, n, label = '') {
    for (const el of this.root.querySelectorAll('.ps-racha')) {
      const on = el.dataset.pelR === side && !!n, t = on ? String(n) : '';
      if (el._t === t) continue; el._t = t; el.innerHTML = on ? LLAMA : ''; el.classList.toggle('on', on);
      if (on) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', label); el.title = label; } else { el.removeAttribute('aria-label'); el.removeAttribute('title'); }
    }
  }
  /** El aviso del golpe: text (lo grande), sub (el golpe y la fuerza) y kind (perfect, good, ok, late, whiff: su color) */
  quality(text, sub = '', kind = '') {
    const q = this.$('.pel-q'); q.className = 'pel-q' + (kind ? ' k-' + kind : ''); { const t = this.$('.pel-tip'); if (t?._t) requestAnimationFrame(() => this.ponTip(t)); else q.style.removeProperty('--q-baja'); }
    q.innerHTML = text ? `<b>${esc(text)}</b><small>${esc(sub)}</small>` : '';
    if (text) luego(q); else fuera(q); this.qT = kind ? 1 : 0.8;   // (se vuelve a poner para que rebote cada vez)
  }
  // (lo último escrito va en el propio elemento, _t: en euskera, el texto que se lee ya está traducido y no coincidiría)
  teclas(on) { this.$('.pel-teclas')?.classList.toggle('on', !!on); }
  // (en el móvil apaisado el consejo va arriba: si se cruza con el marcador, justo debajo de él. El del súper golpe tapaba lo que explica)
  // (SE COLOCA FUERA DEL PASO DEL JUEGO —27 dic 2026—: medirlo aquí mismo, en mitad del paso, obligaba al navegador a recolocar la página con cada consejo nuevo; lo cazó
  // prueba-fluido, U4, al entrar el consejo del primer saque)
  tip(text) { const t = this.$('.pel-tip'), v = text || ''; if (t._t !== v) { t._t = v; if (v) { t.textContent = v; clearTimeout(this._tipT); clearTimeout(this._tipT0); this._tipT0 = setTimeout(() => this.ponTip(t), 0); this._tipT = setTimeout(() => this.ponTip(t), 160); } } t.classList.toggle('on', !!text); }
  ponTip(t) {   // (y otra vez al momento: los aros del marcador pueden salir justo después)
    const nota = this._nq ||= this.$('.pel-q'); nota?.style.removeProperty('--q-baja'); t.style.top = t.style.bottom = ''; if (innerHeight > 520 && innerWidth > 560) return; const m = this.$('.pel-top')?.getBoundingClientRect(), a = t.getBoundingClientRect(), R = this.root.getBoundingClientRect();
    if (m && m.width > 0 && a.right > m.left - 12 && a.left < m.right + 12 && a.top < m.bottom + 18) { t.style.bottom = 'auto'; t.style.top = `${Math.round(enCss(m.bottom - R.top) + (innerWidth <= 560 ? 48 : 20))}px`; }   // (de pie, por debajo del nombre del golpe)
    // (y tumbado, si el consejo es largo y se cruza con el nombre del golpe, justo debajo de él: se montaban. 28 dic 2026)
    if (this.gT > 0 && this._g) { const g0 = this._g.getBoundingClientRect(), tr = /matrix\([^)]*,\s*([-\d.]+),\s*[-\d.]+\)/.exec(getComputedStyle(this._g).transform), k = g0.width / Math.max(1, this._g.offsetWidth), dx = (tr ? +tr[1] : 0) * k, G = { left: g0.left - dx, right: g0.right - dx, top: g0.top, bottom: g0.bottom }, A = t.getBoundingClientRect();   // (donde va a quedarse: entra 18 px corrido a la derecha, y medido entonces parecía que cabían los dos)
      if (A.right > G.left - 8 && A.left < G.right + 8 && A.top < G.bottom + 6 && A.bottom > G.top - 6) { t.style.bottom = 'auto'; t.style.top = `${Math.round(enCss(G.bottom - R.top) + 10)}px`; } }
    // (y la nota —«¡Perfecto!»—, por debajo del consejo: con uno de dos líneas quedaba tapada)
    if (nota?.textContent) { const A = t.getBoundingClientRect(), Q = nota.getBoundingClientRect(); if (Q.width > 0 && A.right > Q.left && A.left < Q.right && A.bottom + 8 > Q.top && A.top < Q.bottom) nota.style.setProperty('--q-baja', `${Math.ceil(enCss(A.bottom + 8 - Q.top))}px`); }
  }
  ready(on) { this.$('.pel-hit').classList.toggle('ready', !!on); }
  // el botón del esprint: lleno mientras corres a tope y apagado si no te queda energía para esprintar
  esprint(on, puede) { const b = this._esp ||= this.$('.pel-sprint'); if (!b) return; const k = (on ? 1 : 0) + (puede ? 0 : 2); if (b._k !== k) { b._k = k; b.classList.toggle('on', !!on); b.classList.toggle('no', !puede); } }
  // el cestaño (material.js), en el desplegable del botón de la pelota: la pelota en juego y, mientras sacas tú, las tuyas
  // para cambiar (tocando o con la tecla B). rotulo(b): [su clase, su peso]; pista: lo que se puede hacer
  bolas(lista, actual, editable, rotulo, pista) {
    const el = this.bolaEl; if (!el) return;
    // (solo cuando se puede elegir: antes de sacar tú. Con el tanto en juego o sacando el rival, fuera, y su lista cerrada)
    el.hidden = !editable; if (!editable) this.abreBolas?.(false);
    const k = lista.map(b => b.n).join() + '|' + (actual?.n ?? '') + '|' + editable + '|' + pista;
    if (el._k === k) return; el._k = k;
    el.querySelector('.pr-bnom').textContent = actual ? rotulo(actual)[0] : '';
    el.querySelector('.pb-pista').textContent = pista;
    el.querySelector('.pb-lista').innerHTML = lista.map(b => { const [c, w] = rotulo(b); return `<button type="button" class="pr-op" role="menuitemradio" data-bola="${b.n}" aria-checked="${b === actual}"${editable ? '' : ' disabled'}>${BOLA}<b>${esc(c)}</b><small>${esc(w)}</small></button>`; }).join('');
  }
  /** El aro del momento justo: t, segundos hasta el momento de soltar el golpe (null, sin aro). Llega al botón a tiempo */
  timing(t) {
    const r = this._tr ||= this.$('.pel-tring'); if (!r) return;
    const on = t != null && t > -0.12 && t < 0.9, k = on ? Math.max(0, Math.min(1, (t - 0.03) / 0.75)) : 1, v = on ? Math.round((1 + k * 0.95) * 100) / 100 : 0;
    if (r._v === v) return; r._v = v;
    r.classList.toggle('on', on); r.classList.toggle('now', on && Math.abs(t - 0.03) < 0.07);
    if (on) r.style.transform = `scale(${v})`;
  }
  /** El nombre del golpe que saldría ahora (GOLPE, VOLEA o GANCHO) */
  hitLabel(text) { this._hlPide = text; if (this._super) text = this.txt.superBtn || 'SÚPER'; const l = this._hl ||= this.$('.pel-hl'); if (l && l._t !== text) { l._t = text; if (!l.parentElement._max) { l.textContent = text; fitCircle(l.parentElement); } } }
  /** El súper golpe (game.js SUPER): v, la emoción de 0 a 1 (null: sin súper golpe, sin barrita); listo, llena: GOLPE pasa a SÚPER */
  emocion(v, listo) {
    const b = this._hb ||= this.$('.pel-hit'), e = this._emoEl ||= this.$('.ps-emo'); if (!b || !e) return;
    const k = v == null ? 'no' : Math.round(Math.min(1, v) * 50) + (listo ? 'L' : ''); if (this._emoK === k) return; this._emoK = k;
    const L = !!listo && v != null, T = this.txt.superTxt?.boton || 'Súper golpe';
    // (cada golpe tuyo que la llena, un latido: la barra se enciende un instante. Es lo que cuenta la emoción desde que la grada ya no se
    // levanta a dar palmas; el autor, 22 dic 2026)
    if (v != null && v > (this._emoV ?? v) + 0.004) { luego(e, 'sube'); } this._emoV = v;
    e.hidden = v == null; e.classList.toggle('llena', L);
    if (v != null) e.querySelector('u').style.transform = `scaleX(${Math.round(Math.min(1, v) * 50) / 50})`;
    if (this._super !== L) { this._super = L; b.classList.toggle('super', L); b.setAttribute('aria-label', L ? T : this.txt.hit); this.hitLabel(this._hlPide || this.txt.hit); }
  }
  // anillo de carga alrededor del botón que se mantiene (golpe o cortada): la fuerza se ve en él, sin otro recuadro
  // (cansado, la carga tiene tope: el trozo del aro que ya no se alcanza se ve en rojo apagado y, al llegar al tope, el aro
  // se pone naranja en vez de rosa)
  charge(p, kind, tope = 1) {
    for (const [k, sel] of [['hit', '.pel-hit'], ['cut', '.pel-cut'], ['drop', '.pel-dejada']]) {
      const b = this.$(sel); if (!b) continue;
      const v = kind === k ? Math.round(p * 100) / 100 : 0, key = v + ':' + tope.toFixed(2); if (b._cp === key) continue; b._cp = key;
      // (la pieza que sube —pel-llena, ver el estilo—: solo su transform; el --tope, solo si cambia)
      const ll = b._ll ||= b.querySelector('.pel-llena>i'); if (ll) ll.style.transform = `translateY(${((1 - v) / 1.04 * 100).toFixed(1)}%)`;
      const tp = (tope * 100).toFixed(0) + '%'; if (b._tp !== tp) { b._tp = tp; b.style.setProperty('--tope', tp); }
      const full = v >= 0.995, top = v > 0 && tope < 0.99 && v >= tope - 0.01, eraMax = b.classList.contains('full') || b.classList.contains('tope');
      b.classList.toggle('charging', v > 0); b.classList.toggle('full', full); b.classList.toggle('tope', top);
      // (junto al botón, cuánto lleva cargado y, a tope, «MÁX» con un golpe de luz; cansado, su tope en naranja: encima del
      // golpe y a la izquierda de la cortada y la dejada, que van una encima de otra. Igual en los tres botones. El autor no
      // notaba la diferencia entre pulsar poco y pulsar a tope, 13 nov 2026)
      // (el botón se va llenando de su color: en reposo, su color con algo de transparencia; a tope, el color entero)
      // (30 nov 2026: sin aro por fuera; el relleno lo pinta su estilo con --cp, y a tope el nombre del golpe pasa a «MAX»)
      if (b.style.background) b.style.background = '';
      { const lab = b.querySelector('.pel-hl') || b.querySelector('span');
        if (lab && full && !b._max) { b._max = true; b._lab = lab.textContent; lab.textContent = this.txt.potMax || 'MAX'; fitCircle(b); try { navigator.vibrate?.(18); } catch (e) { /* sin vibración */ } }
        else if (lab && !full && b._max) { b._max = false; lab.textContent = lab._t ?? b._lab; fitCircle(b); } }
      // (el rótulo de la fuerza va oculto en el partido —.pel-root .pel-btn .pel-pw, display:none—: no se reescribe en cada imagen)
      const w = b._pw === undefined ? (b._pw = b.querySelector('.pel-pw')) : b._pw, wVis = w && (w._vis ??= getComputedStyle(w).display !== 'none');
      if (w && wVis) {
        const t = full ? (this.txt.potMax || 'MÁX') : top ? `${Math.round(v * 100)} %` : v > 0 ? `${Math.round(v * 100)} %` : '';
        if (w._t !== t) { w._t = t; w.textContent = t; }
        if (top && !full && !eraMax) { try { navigator.vibrate?.(8); } catch (e) { /* sin vibración */ } }
        if (!v) w.classList.remove('pop');
      }
    }
  }
  /** El nombre del golpe que se acaba de dar (dos paredes, gancho al ancho, dejada al txoko…), como el rótulo de la tele:
   *  pequeño, bajo el marcador y del color de quien lo da (col: 'azul' o 'rojo') */
  golpe(text, col, oro = false, dato = '') {
    const g = this._g ||= this.$('.pel-golpe'); if (!g || !text) return;
    // (la velocidad del saque se queda lo que se tarda en leerla: el resto se da un segundo después y su rótulo —«Al aire»— la quitaba. 28 dic 2026)
    if (this.gFijo > 0 && !dato && !oro) return; this.gFijo = dato ? 1.8 : 0;
    // (justo debajo del marcador, con su borde derecho: antes iba a 50 px fijos del borde de arriba y pegado a la derecha,
    // montado sobre las barras de energía. Con las medidas sin zoom. Y por debajo de la pestañita que cuelga del centro —17 px—: con 12 se montaba en ella. 28 dic 2026)
    const sc = this.$('.pel-score');
    // (el alto del marcador se mide una vez —y otra si cambia la pantalla, onFit—, no en cada golpe: pedírselo al navegador le obliga a recolocar la
    // página en mitad del paso del juego. 25 dic 2026)
    const alto = this._scH ||= sc?.offsetHeight || 0;
    if (alto && g._alto !== alto) { g._alto = alto; g.style.setProperty('--pg-y', `${alto + 23}px`); g.style.setProperty('--pg-x', '0px'); }
    g.className = 'pel-golpe ' + (col === 'azul' ? 'azul' : 'rojo') + (oro ? ' oro' : ''); g.innerHTML = `<b>${esc(text)}</b>${dato ? `<i>${esc(dato)}</i>` : ''}`; luego(g); this.gT = dato ? 3 : 2.4;
    { const t = this.$('.pel-tip'); if (t?._t) requestAnimationFrame(() => this.ponTip(t)); }   // (solo con un consejo a la vista, y fuera del paso del juego)
  }
  tick(dt) {
    if (this.gFijo > 0) this.gFijo -= dt;
    if (this.gT > 0 && (this.gT -= dt) <= 0) fuera(this._g);
    if (this.comT > 0) { this.comVisto += dt; if ((this.comT -= dt) <= 0) this._com?.classList.remove('on'); }
    if (this.finDato && (this.comT <= 0 || !this._com.classList.contains('d') || this.fueraDato?.())) { const f = this.finDato; this.finDato = null; if (this._com.classList.contains('d')) { this._com.classList.remove('on'); this.comT = 0; } f(this.comVisto); }   // (se acaba: por tiempo, porque hablan los comentaristas o porque la pelota ya está en juego)
    if (this.comSig && (this.comT <= 0 || this.comVisto >= 2.4)) { const c = this.comSig; this.comSig = null; this.comT = 0; this.comenta(c); }
    if (this.callT > 0 && (this.callT -= dt) <= 0) { this.$('.pel-call').classList.remove('on'); if (!(this.autorT > 0)) this.root.classList.remove('calling'); }
    if (this.autorT > 0 && (this.autorT -= dt) <= 0) { this.$('.pel-autor').classList.remove('on'); if (!(this.callT > 0)) this.root.classList.remove('calling'); }
    if (this.qT > 0 && (this.qT -= dt) <= 0) fuera(this.$('.pel-q'));
    if (this.avisoT > 0 && (this.avisoT -= dt) <= 0) { this.$('.pr-aviso')?.classList.remove('on'); this.root.classList.remove('avisa'); }
  }
  panel(html) {
    this.onPanel?.();   // (al salir un aviso encima, el joystick se suelta)
    this.closePanel();
    const p = document.createElement('div'); p.className = 'pel-panel'; p.innerHTML = `<div class="pel-card">${html}</div>`;
    this.root.appendChild(p); this.panelEl = p; this.root.classList.add('paneled');
    // (si no cabe y se desplaza, la fila de los botones lleva su fundido: se mira al abrirlo y cada vez que cambia de tamaño
    // lo de dentro, al elegir la pelota o al cargar las fichas)
    const c = p.firstElementChild, mira = () => c.classList.toggle('desliza', c.scrollHeight > c.clientHeight + 2);
    if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(mira); ro.observe(c); for (const h of c.children) ro.observe(h); p._ro = ro; }
    requestAnimationFrame(mira); return p;
  }
  // (EN EL ORDENADOR, A LO GRANDE —22 dic 2026; el autor: «en la versión de ordenador se te queda muy pequeña la información. Estoy viendo los datos del
  // final de partido y hay muchísimo espacio que puedes aprovechar. Está todo como demasiado pequeño»—. Medido a 1920 × 1080: el resumen ocupaba tres
  // cuartos del ancho y menos de la mitad del alto. Con ratón, el panel crece entero —letra, cifras y botones a la vez— hasta llenar el 90 % del
  // ancho o el 88 % del alto, lo que llegue antes; en el móvil y la tableta, como estaba. Se vuelve a medir si cambia la ventana o lo de dentro)
  llena(p = this.panelEl) {
    const c = p?.firstElementChild; if (!c || typeof matchMedia !== 'function' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let pend = 0; const mide = () => { pend = 0; if (!c.isConnected) { removeEventListener('resize', pide); ro?.disconnect(); return; }
      const z0 = +c.style.zoom || 1, P = p.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width || !r.height) return;
      const z = innerWidth < 1000 || innerHeight < 600 ? 1 : Math.max(1, Math.min(P.width * 0.9 / (r.width / z0), P.height * 0.88 / (r.height / z0), 2.4));
      if (Math.abs(z - z0) > 0.02) c.style.zoom = z > 1.04 ? z.toFixed(3) : ''; };
    const pide = () => { if (!pend) pend = requestAnimationFrame(mide); }, ro = typeof ResizeObserver === 'function' ? new ResizeObserver(pide) : null;
    if (ro) for (const h of c.children) ro.observe(h); addEventListener('resize', pide); pide();
  }
  // (se desvanece mientras entra lo siguiente, el VS o el saque: antes se quitaba de golpe y asomaba un momento la cancha)
  closePanel() { const p = this.panelEl; if (p) { this.panelEl = null; p._ro?.disconnect(); p.classList.add('pel-fuera'); setTimeout(() => p.remove(), 220); } this.root.classList.remove('paneled'); }
  controls(on) { for (const s of ['.pel-stick', '.pel-btns', '.pel-stickhint']) { const e = this.$(s); if (e) e.style.visibility = on ? '' : 'hidden'; } }
  // (se desvanece con lo que tuviera delante, el aviso de salir o el resultado, mientras entra lo siguiente)
  destroy() { removeEventListener('resize', this.onFit); if (this.fueraMenu) removeEventListener('pointerdown', this.fueraMenu, true); const r = this.root; r.classList.add('pel-fuera'); setTimeout(() => r.remove(), 320); }
}
// (lo que va en la barra del nombre: uno, tal cual; una pareja, «A · B», cada uno en su línea)
// el nombre sin su pueblo entre paréntesis («Jokin (Altsasu)» → «Jokin»): en el marcador y en la energía, que son
// estrechos (el pueblo ya sale en la pantalla VS y en el frontón)
const short = (n) => String(n).replace(/\s*\([^)]*\)/g, '');
