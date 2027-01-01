// LOS AJUSTES DE HERRI PILOTA (9 dic 2026; el autor: «no tenemos puesto una sección de ajustes por si queremos hacer ajustes
// dentro del juego de pilota y que no puedes poner… el móvil como mando. Hay que añadir también esta función que es muy
// importante, es muy versátil y me encanta»; y después: «no olvidarte de facilitar al usuario que pueda instalar el mando en
// el móvil, porque es muy importante y cómodo»). Herri Pilota no tiene el mapa de Herrizherri ni sus Ajustes: estos son los
// de la pelota, en una pantalla de juego como las demás (ui/pantalla.js).
// REHECHA el 28 dic 2026; el autor: «La página de ajustes del juego no me gusta nada». Eran tres o cuatro columnas estrechas de formulario, con los controles
// cada uno de un ancho, cinco botones grises iguales en pila y, en el móvil tumbado, la mitad debajo del borde. Ahora:
//  · a un lado, quién juega: su cara, su nombre y los dos accesos que más se usan, «Tu pelotari» y «Perfiles»
//  · al otro, los ajustes en pestañas, a lo ancho: Mando (lo primero y solo en el ordenador: conectar el móvil con el código QR, mando/mando.js), Juego, Sonido,
//    Imagen y Ayuda (cómo se golpea, instalar —no en la app de las tiendas— y «Privacidad y créditos», web/pilotaLegal.js). Cada pestaña cabe entera, sin bajar
//  · cada ajuste, una línea: el nombre a la izquierda y su control a la derecha, todos del mismo ancho; con pocas opciones, todas a la vista, sin desplegar nada
// Se guarda lo mismo y en el mismo sitio que en los Ajustes de Herrizherri (hub/hub.js): lo que se cambia aquí vale para los dos.
import { ventanaEncima } from '../ui/encima.js';
import { lgPanel, lgFuera, lgEsc as esc } from '../futbol/liga.js';
import { ptCabecera } from '../ui/pantalla.js';
import { profile, saveProfile } from '../game/profile.js';
import { getLang, setLang, isEU } from '../i18n.js';
import { TACTIL } from '../util/tactil.js';
import { accesible, ponAccesible } from '../util/accesible.js';
import { duoElegido, ponDuo, subtitulos, ponSubtitulos } from '../util/comentarios.js';
import { offer, openInstall, IOS } from './install.js';
import { guiaHtml, guiaTitulo, cssGuia, botonConsola } from '../pelota/guia.js';
import { TEXT } from '../pelota/rules.js';
import { clave, DESDE_HERRIZ } from '../util/clave.js';
import { tuAspectoId, nombreTuyo } from '../ui/pelotariFig.js';
import { figuraDeId } from '../pelota/estiloPelotari.js';
import { ponEstilo } from '../ui/estilo.js';
import { escondeBotones, escondidos } from '../mando/control.js';

const AF = typeof __AF__ !== 'undefined' && __AF__;
// (EL ÚLTIMO CIERRE INESPERADO —16 dic 2026; el autor: «El iPhone se reinicia, nada más acabar el partido»—: si la última vez el juego se
// cortó de golpe, en qué paso estaba —util/informe.js, apuntaCorte—, para que el autor pueda mandar una captura de esta pantalla. Sin
// cortes, no sale nada)
const corte = () => { let c = null; try { c = JSON.parse(localStorage.getItem(clave('cortes')) || '[]').at(-1); } catch (e) { /* sin almacenamiento */ }
  if (!c?.lugar) return ''; const eu = isEU(), cu = c.cuando ? new Date(c.cuando).toLocaleString(eu ? 'eu' : 'es', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return `<p class="ajh-nota">${eu ? 'Azken itxiera ustekabekoa' : 'Último cierre inesperado'}: ${esc(c.lugar)}${c.t != null ? ` · ${Math.round(c.t)} s` : ''}${c.memoria ? ` · ${c.memoria} MB` : ''}${cu ? ` · ${esc(cu)}` : ''}</p>`; };
// (y la última recarga sola —web/update.js, apuntaRecarga—: por una versión nueva o por una parte del juego que faltaba; así se distingue de un
// cierre del iPhone. 21 dic 2026; el autor: «Se me ha recargado 2 veces al entrar»)
const recarga = () => { let c = null; try { c = JSON.parse(localStorage.getItem(clave('recargas')) || '[]').at(-1); } catch (e) { /* sin almacenamiento */ }
  if (!c?.cuando) return ''; const eu = isEU(), cu = new Date(c.cuando).toLocaleString(eu ? 'eu' : 'es', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<p class="ajh-nota">${eu ? 'Azken birkarga automatikoa' : 'Última recarga sola'}: ${esc(c.motivo || '')} · ${esc(cu)}</p>`; };
const SVG = (d, w = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  mando: SVG('<rect x="2" y="7" width="20" height="11" rx="3.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>'),
  sonido: SVG('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  juego: SVG('<circle cx="12" cy="12" r="8.5"/><path d="M5 8c4 1.5 10 1.5 14 0M5 16c4-1.5 10-1.5 14 0"/>'),
  imagen: SVG('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>'),
  qr: SVG('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>'),
  ayuda: SVG('<circle cx="12" cy="12" r="9"/><path d="M9.4 9.4a2.7 2.7 0 1 1 3.7 2.6c-.8.3-1.1.8-1.1 1.7M12 16.9v.1"/>'),
  mano: SVG('<path d="M7 12.5V6.8a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5.5M13 10.5V6a1.5 1.5 0 0 1 3 0v6M16 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1c-2.5 0-4-1-5.3-3L4 14a1.6 1.6 0 0 1 2.7-1.7L8 14"/>', 2.2),
  papel: SVG('<path d="M6 3.5h8l4 4v13H6z"/><path d="M9 12h6M9 16h6"/>', 2.4),
  tele: SVG('<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8"/>'),
  ir: SVG('<path d="M9 5l7 7-7 7"/>', 3),
  bajar: SVG('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
};

const CSS = `
.lg-card.aj-hp{gap:clamp(10px,2.6vh,20px)}
/* (los golpes, en dibujos, y el mando de consola: abrirHoja) */
.ajh-guia{overflow-y:auto;overscroll-behavior:contain;align-content:center;padding-bottom:8px}
/* (quién juega, a un lado; los ajustes, al otro) */
.ajh-medio{display:grid;grid-template-columns:clamp(190px,25%,330px) minmax(0,1fr);gap:clamp(18px,4vw,64px);align-items:stretch;overflow:hidden}
.ajh-yo{min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,1.8vh,14px)}
/* (el busto, sacado de su figura: hasta el pecho, que se desvanece por abajo) */
.ajh-busto{flex:0 1 auto;min-height:0;width:100%;aspect-ratio:1.18;max-height:46vh;background-repeat:no-repeat;background-size:auto 278%;background-position:50% 2.5%;-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent 100%);mask-image:linear-gradient(180deg,#000 62%,transparent 100%);cursor:pointer}
.ajh-yo b{display:block;font:400 clamp(26px,6.4vh,46px)/1.12 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#fff;text-align:center;overflow-wrap:anywhere}
.ajh-yo-b{display:flex;flex-direction:column;gap:8px}
.ajh-bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border:0;border-radius:12px;cursor:pointer;text-decoration:none;color:#fff;background:rgba(255,255,255,.12);font:800 17px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;-webkit-tap-highlight-color:transparent;transition:filter .15s,transform .12s}
.ajh-bt svg{width:20px;height:20px}.ajh-bt:hover{filter:brightness(1.12)}.ajh-bt:active{transform:scale(.98)}
.ajh-bt.go{background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);box-shadow:0 8px 22px rgba(194,28,255,.35)}
.ajh-panel{min-width:0;min-height:0;display:flex;flex-direction:column}
/* (las pestañas: lo que se está viendo, en blanco y con su raya) */
.ajh-pest{flex:none;display:flex;gap:0;margin:0;box-shadow:inset 0 -1px 0 rgba(255,255,255,.16)}
.ajh-pes{flex:1 1 0;min-width:0;min-height:50px;position:relative;display:flex;align-items:center;justify-content:center;gap:9px;padding:0 6px;border:0;background:none;color:#cdc0ee;cursor:pointer;font:400 clamp(17px,3vh,22px)/1 var(--f-display,'MZ Display'),sans-serif;letter-spacing:.02em;text-transform:uppercase;-webkit-tap-highlight-color:transparent;transition:color .15s}
.ajh-pes svg{flex:none;width:22px;height:22px}.ajh-pes:hover{color:#fff}
.ajh-pes[aria-selected=true]{color:#fff}.ajh-pes[aria-selected=true]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:4px 4px 0 0;background:linear-gradient(90deg,#ff4fc8,#8a4bff)}
.ajh-hoja{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;display:flex;flex-direction:column;justify-content:safe center}.ajh-hoja[hidden]{display:none}
/* (cada ajuste, una línea: el nombre a la izquierda y el control a la derecha, todos del mismo ancho; y las líneas, repartidas por el alto que hay: en el ordenador se quedaban todas arriba. 31 dic 2026) */
.ajh-hoja{--mando:clamp(250px,52%,440px)}
.ajh-fila{flex:1 0 auto;max-height:clamp(76px,20vh,190px);display:flex;align-items:center;justify-content:space-between;gap:8px 18px;min-height:clamp(56px,10.5vh,84px);padding:6px 2px;margin:0;border:0;box-shadow:inset 0 -1px 0 rgba(255,255,255,.1)}
.ajh-fila:last-child{box-shadow:none}
.ajh-n{flex:1 1 0;min-width:0;font:700 clamp(16px,2.6vh,19px)/1.2 var(--f-body,system-ui),sans-serif;color:#fff}
.ajh-n small{display:block;margin-top:3px;font:400 clamp(13px,2vh,15px)/1.3 var(--f-body,system-ui),sans-serif;color:#cdc0ee}
.ajh-seg{flex:0 0 var(--mando);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(6,2,18,.55)}
.ajh-seg label{position:relative;display:grid;place-items:center;min-height:44px;padding:0 4px;border-radius:10px;cursor:pointer;color:#e2d8fa;font:700 clamp(15px,2.3vh,17px)/1.1 var(--f-body,system-ui),sans-serif;text-align:center;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}
.ajh-seg input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.ajh-seg label:has(:checked){background:linear-gradient(100deg,#c4179a,#8a2be2);color:#fff}
.ajh-seg label:has(:focus-visible){outline:3px solid #fff;outline-offset:2px}
.ajh-sw{flex:none;position:relative;width:64px;height:36px;margin:0;-webkit-appearance:none;appearance:none;border-radius:999px;background:rgba(255,255,255,.22);cursor:pointer;transition:background .15s}
.ajh-sw::after{content:"";position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .18s}
.ajh-sw:checked{background:linear-gradient(100deg,#c4179a,#8a2be2)}.ajh-sw:checked::after{transform:translateX(28px)}
.ajh-vol{flex:0 0 var(--mando);display:flex;align-items:center;gap:14px}
.ajh-vol output{flex:none;width:3.2ch;text-align:right;font:700 17px/1 var(--f-body,system-ui),sans-serif;font-variant-numeric:tabular-nums;color:#fff}
.ajh-vol input{flex:1 1 auto;min-width:0;height:44px;margin:0;background:none;cursor:pointer;-webkit-appearance:none;appearance:none}
.ajh-vol input::-webkit-slider-runnable-track{height:10px;border-radius:999px;background:linear-gradient(90deg,#d0189f,#8a4bff) 0/var(--v,100%) 100% no-repeat rgba(255,255,255,.22)}
.ajh-vol input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-9px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.45)}
.ajh-vol input::-moz-range-track{height:10px;border-radius:999px;background:rgba(255,255,255,.22)}.ajh-vol input::-moz-range-progress{height:10px;border-radius:999px;background:#d0189f}.ajh-vol input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:50%;background:#fff}
.ajh-bt:focus-visible,.ajh-pes:focus-visible,.ajh-ir:focus-visible,.ajh-sw:focus-visible,.ajh-vol input:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:12px}
/* (Ayuda: a dónde se va, con su flecha) */
.ajh-ir{width:100%;text-align:left;background:none;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}.ajh-ir>svg{flex:none;width:28px;height:28px;color:#ff8ad8}.ajh-ir>svg:last-child{width:20px;height:20px;color:#cdc0ee;transition:transform .15s}.ajh-ir:hover>svg:last-child{transform:translateX(4px)}
.ajh-nota{margin:10px 0 0;text-wrap:balance;color:#cdc0ee;font:400 14px/1.4 var(--f-body,system-ui),sans-serif}
/* (Mando: los tres pasos, uno al lado de otro, y el botón) */
.ajh-mando{gap:clamp(16px,3.4vh,30px);padding-top:clamp(16px,3.4vh,32px)}
.ajh-lead{margin:0;color:#fff;font:500 clamp(17px,2.8vh,21px)/1.4 var(--f-body,system-ui),sans-serif;max-width:60ch}
.ajh-pasos{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,2.4vw,32px);counter-reset:p}
.ajh-pasos li{counter-increment:p}
.ajh-pasos li::before{content:counter(p);display:block;margin-bottom:8px;font:400 clamp(38px,8vh,60px)/1 var(--f-display,'MZ Display'),sans-serif;color:#ff8ad8}
.ajh-pasos b{display:block;font:800 clamp(17px,2.6vh,20px)/1.2 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.02em;text-transform:uppercase}
.ajh-pasos small{display:block;margin-top:5px;color:#cdc0ee;font:400 15px/1.4 var(--f-body,system-ui),sans-serif}
/* (el mando de consola: cada botón, con lo que hace) */
.ajh-con{--lt:clamp(16px,2.5vh,20px);--bot:38px;display:flex;flex-direction:column;justify-content:safe center;gap:clamp(18px,7.4vh,84px)}
.ajh-con .ajh-pasos li{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-content:center}.ajh-con .ajh-pasos li::before{grid-row:1/3;margin:0;align-self:center;min-width:.6em}
.ajh-map{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,3.4vh,40px) clamp(14px,2.4vw,40px);margin:0;padding:0;list-style:none}
.ajh-map li{display:flex;align-items:center;gap:12px;min-width:0;font:700 var(--lt)/1.2 var(--f-body,system-ui),sans-serif;color:#fff}
.ajh-con kbd{flex:none;display:inline-grid;place-items:center;min-width:var(--bot);height:var(--bot);padding:0 9px;border-radius:99px;font:800 calc(var(--bot)*.42)/1 var(--f-body,system-ui),sans-serif;color:#fff;background:linear-gradient(135deg,#b3209c,#6a2ff0)}
[data-consola=ps] .ajh-map kbd[data-bt="9"]{font-size:calc(var(--bot)*.31)}
.ajh-con .gg-joy{flex:none;width:var(--bot);height:var(--bot)}
.ajh-con p{margin:0;color:#cdc0ee;font:400 clamp(15px,2.3vh,18px)/1.7 var(--f-body,system-ui),sans-serif}.ajh-con p kbd{min-width:28px;height:28px;padding:0 7px;margin:0 2px;font-size:13px;vertical-align:middle}
/* (en el ordenador, más grande: sobraba media pantalla y la letra se quedaba pequeña; y de pie, todo a la vista sin bajar) */
@media (min-width:1000px) and (min-height:560px){.ajh-con{--lt:clamp(21px,3.2vh,32px);--bot:clamp(46px,7vh,68px)}.ajh-con .ajh-pasos li::before{font-size:clamp(62px,11vh,104px)}.ajh-con .ajh-pasos b{font-size:clamp(23px,3.6vh,36px)}.ajh-con :is(.ajh-pasos small,p){font-size:clamp(18px,2.7vh,27px)}.ajh-con p kbd{min-width:34px;height:34px;font-size:16px}}
@media (max-width:560px){.ajh-con{gap:clamp(18px,3.4vh,34px)}.ajh-con .ajh-map{gap:clamp(10px,2vh,20px) 12px}}
/* (jugar en la tele: el dibujo, los tres pasos y una línea) */
.ajh-dib{flex:0 1 auto;align-self:center;min-height:0;width:min(100%,560px);height:clamp(96px,30vh,300px)}
.ajh-tele .ajh-pasos{align-items:start}.ajh-tele .ajh-pasos small{text-wrap:balance}
/* (con el móvil en la tele: los pasos y, al lado, cómo se queda sin botones; de pie, debajo) */
.ajt-dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,4.4vh,44px) clamp(28px,6vw,88px);align-items:center}
.ajt-dos .ajh-pasos{grid-template-columns:minmax(0,1fr);gap:clamp(12px,2.8vh,26px)}
.ajt-sin{min-width:0;display:flex;flex-direction:column}.ajt-sin .ajh-h{margin:0 0 4px;padding:0 2px}
.ajh-tele>p{text-wrap:balance;text-align:center;line-height:1.45;font-size:clamp(14px,min(2.3vh,4vw),18px)}
.ajh-mando .ajh-bt{align-self:flex-start;min-height:56px;padding:0 30px;font-size:20px}.ajh-mando .ajh-nota{margin:0}
/* (los dos bloques de «Privacidad y créditos», web/pilotaLegal.js) */
.ajh-b{min-width:0;display:flex;flex-direction:column;gap:12px}
.ajh-h{display:flex;align-items:center;gap:10px;margin:0}.ajh-h b{font:400 clamp(20px,4.6vh,26px)/1 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.02em}
/* (el móvil tumbado: todo un punto más junto; de pie, quién juega arriba y los ajustes debajo) */
@media (max-height:460px){.ajh-medio{grid-template-columns:188px minmax(0,1fr);gap:28px}.ajh-pes{min-height:44px}.ajh-fila{min-height:58px;padding:4px 2px}#ajh-ayuda .ajh-fila{min-height:48px;padding:1px 2px}#ajh-ayuda .ajh-nota{margin-top:6px}.ajh-busto{max-height:none;flex:1 1 0}.ajh-yo{gap:6px}.ajh-bt{min-height:44px;font-size:16px;padding:0 12px}}
@media (max-height:350px) and (orientation:landscape){.lg-card.aj-hp{gap:6px}.ajh-pes{min-height:44px}.ajh-fila{min-height:48px;padding:1px 2px}.ajh-seg{padding:2px}.ajh-n small{margin-top:1px}}
@media (max-width:740px) and (orientation:landscape){.ajh-pes svg{display:none}}   /* (en el más pequeño tumbado, las pestañas solo con su nombre: con el dibujo se pisaban) */
@media (max-width:820px){.ajh-map{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-height:460px) and (min-width:640px){.ajh-map{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-height:460px){.ajh-tele:has(.ajt-dos){gap:clamp(8px,3vh,16px)}.ajt-dos .ajh-pasos{gap:clamp(8px,2.4vh,12px)}}
@media (max-height:460px),(orientation:portrait) and (max-height:700px){.ajh-tele:has(.ajt-dos) .ajh-dib{display:none}}   /* (con poca altura, sin el dibujo: los pasos y los dos caminos, con aire) */
@media (max-height:330px),(max-width:340px){.ajt-dos~.ajt-nota{display:none}}   /* (en el móvil más pequeño, sin la nota del cable) */
@media (max-width:640px){.ajh-medio{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:18px}
  .ajh-yo{display:grid;grid-template-columns:132px minmax(0,1fr);grid-template-rows:auto auto;column-gap:16px;row-gap:10px;align-content:center;align-items:center}.ajh-busto{grid-row:1/3;aspect-ratio:1}.ajh-yo b{align-self:end;text-align:left;font-size:32px}.ajh-yo-b{align-self:start}
  .ajh-pes{flex-direction:column;gap:5px;min-height:64px;font-size:17px;padding:0 2px}
  .ajh-fila{flex-wrap:wrap;padding:10px 2px}.ajh-n{flex:1 1 60%}.ajh-seg,.ajh-vol{flex:1 1 100%}.ajh-fila:has(.ajh-seg,.ajh-vol) .ajh-n{flex-basis:100%}.ajh-ir{flex-wrap:nowrap}
  .ajh-pasos,.ajt-dos{grid-template-columns:minmax(0,1fr)}.ajt-sin .ajh-n{flex-basis:0}}
@media (max-width:640px) and (orientation:landscape){.ajh-con{gap:clamp(10px,4vh,18px)}.ajh-con .ajh-pasos{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ajh-con .ajh-pasos b{font-size:16px}.ajh-con .ajh-pasos small{font-size:14px}.ajh-dib{height:84px}
  .ajt-dos{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}.ajh-con .ajt-dos .ajh-pasos{grid-template-columns:minmax(0,1fr);gap:8px}}
`;
let puesto = false, ultima = '';   // (la pestaña en la que se quedó, mientras el juego siga abierto)
const css = () => ponEstilo('aj-css', CSS + cssGuia);

/** Abre los Ajustes de Herri Pilota. Devuelve una promesa que se cumple al cerrarlos. */
export function abrirAjustesPilota() {
  css();
  const eu = isEU(), S = profile().settings, A = accesible(), T = (es, e) => (eu ? e : es);
  const TIENDA = typeof __TIENDA__ !== 'undefined' && __TIENDA__;
  const nom = (txt, bajo = '') => `<span class="ajh-n">${txt}${bajo ? `<small>${bajo}</small>` : ''}</span>`;
  const sw = (id, on, txt, bajo) => `<label class="ajh-fila">${nom(txt, bajo)}<input type="checkbox" role="switch" class="ajh-sw" id="${id}" ${on ? 'checked' : ''}></label>`;
  const seg = (id, val, txt, ops, bajo) => `<div class="ajh-fila">${nom(txt, bajo)}<div class="ajh-seg" id="${id}" role="radiogroup" aria-label="${txt}">${ops.map(([v, t]) => `<label><input type="radio" name="${id}" value="${v}" ${v === val ? 'checked' : ''}>${t}</label>`).join('')}</div></div>`;
  const ir = (a, ico, txt, bajo) => `<button type="button" class="ajh-fila ajh-ir" data-aj="${a}">${ico}${nom(txt, bajo)}${ICO.ir}</button>`;
  const lee = (k, d) => { try { return localStorage.getItem(clave(k)) ?? d; } catch (e) { return d; } }, pon = (k, v) => { try { localStorage.setItem(clave(k), v); } catch (e) { /* sin guardado */ } };
  // EL MANDO: conectar el móvil y, para la próxima vez, la app Mando
  // (solo en el ordenador: en el móvil se juega con el dedo y el mando no hace falta; el autor, 9 dic 2026: «si abrimos la
  // aplicación desde el móvil no hace falta que aparezca el mando móvil, solo cuando abrimos en la versión desktop». La app
  // Mando se instala desde el propio mando, al escanear el código: el móvil la ofrece)
  const consola = ir('consola', ICO.mando, T('Mando de consola', 'Kontsolako agintea'), T('Cómo se conecta y qué hace cada botón', 'Nola konektatu eta zer egiten duen botoi bakoitzak'));   // (vale en todas partes, también en el móvil: mando/consola.js)
  const mando = AF || TACTIL || TIENDA ? '' : `<p class="ajh-lead">${T('Juega aquí, en el ordenador o en la tele, con tu móvil como mando, por la wifi de casa.', 'Jokatu hemen, ordenagailuan edo telebistan, mugikorra aginte gisa erabilita.')}</p>
        <ol class="ajh-pasos"><li><b>${T('Pulsa «Conectar el móvil»', 'Sakatu «Konektatu mugikorra»')}</b><small>${T('Sale un código QR en la pantalla', 'QR kode bat agertuko da')}</small></li>
          <li><b>${T('Escanéalo con su cámara', 'Eskaneatu kamerarekin')}</b><small>${T('Se abre el mando, sin instalar nada', 'Agintea irekiko da, ezer instalatu gabe')}</small></li>
          <li><b>${T('Instala la app Mando', 'Instalatu Aginte aplikazioa')}</b><small>${T('El móvil te la ofrece: la próxima vez se conecta sola', 'Mugikorrak eskainiko dizu: hurrengoan bakarrik konektatuko da')}</small></li></ol>
        <button type="button" class="ajh-bt go" data-aj="mando">${ICO.qr}${T('Conectar el móvil', 'Konektatu mugikorra')}</button>
        ${consola}`;
  const inst = TIENDA || DESDE_HERRIZ ? '' : offer() ? ir('instalar', ICO.bajar, T('Instalar Herri Pilota', 'Instalatu Herri Pilota'), T('Con su icono, como una app más', 'Bere ikonoarekin, beste aplikazio bat bezala'))
    : '';   // (ya instalado, nada que decir: esa línea solo quitaba sitio)
  const HOJAS = [
    ...(mando ? [['mando', ICO.mando, T('Mando', 'Agintea'), mando]] : []),
    ['juego', ICO.juego, T('Juego', 'Jokoa'), seg('ajLang', getLang() === 'es' ? 'es' : 'eu', T('Idioma', 'Hizkuntza'), [['es', 'Castellano'], ['eu', 'Euskara']])
      + sw('ajRepe', lee('pelota-repe', '1') !== '0', T('Repeticiones', 'Errepikapenak'), T('De los mejores tantos', 'Tanto onenenak'))
      + (TACTIL ? seg('ajLado', lee('pelota-zurda', '0') === '1' ? '1' : '0', T('Botones de golpe', 'Kolpe-botoiak'), [['1', T('Izquierda', 'Ezkerrean')], ['0', T('Derecha', 'Eskuinean')]]) : '')
      // (EL BOTÓN DE LA ESQUINA —22 dic 2026; el autor: «Quiero probar, en vez del botón de golpe, que ese sea el botón de sprint» y, esa noche, «quiero que
      // sprint esté… donde el golpe, y donde pone sprint, que sea golpe»—: ESPRINT, con GOLPE encima, de serie; o GOLPE, como estaba antes. Vale para los
      // botones de la pantalla —pelota/hud.js, .esq-esp— y para los del móvil de mando —mando/contextos.js—)
      + (TACTIL || mando ? seg('ajEsq', lee('pelota-esquina', 'esprint') === 'golpe' ? 'golpe' : 'esprint', T('Botón de la esquina', 'Izkinako botoia'), [['esprint', T('Esprint', 'Esprinta')], ['golpe', T('Golpe', 'Kolpea')]]) : '')],
    ['sonido', ICO.sonido, T('Sonido', 'Soinua'), sw('ajMus', S.music !== false, T('Música', 'Musika'))
      + `<label class="ajh-fila">${nom(T('Volumen', 'Bolumena'))}<span class="ajh-vol"><input type="range" id="ajVol" min="0" max="1" step="0.05" value="${S.volume ?? 1}"><output for="ajVol"></output></span></label>`
      + seg('ajCom', duoElegido(), T('Comentarios', 'Iruzkinak'), [['duo', T('Los dos', 'Biak')], ['hombre', 'Mikel'], ['mujer', 'Edurne'], ['no', T('Nadie', 'Inor ez')]])
      + sw('ajSub', subtitulos(), T('Subtítulos', 'Azpitituluak'), T('De los comentarios', 'Iruzkinenak'))],
    ['imagen', ICO.imagen, T('Imagen', 'Irudia'), seg('ajQ', S.quality || 'auto', T('Calidad', 'Kalitatea'), [['auto', 'Auto'], ['low', T('Baja', 'Baxua')], ['mid', T('Media', 'Ertaina')], ['high', T('Alta', 'Altua')]], T('Cambia al volver a abrir el juego', 'Jokoa berriro irekitzean aldatuko da'))
      + sw('ajGr', !!A.grandes, T('Textos grandes', 'Testu handiak'), T('En los partidos y en las fichas', 'Partidetan eta fitxetan'))
      + sw('ajCo', !!A.contraste, T('Alto contraste', 'Kontraste handia'), T('Letra blanca y fondos más oscuros', 'Letra zuria eta hondo ilunagoak'))
      + ir('tele', ICO.tele, T('Jugar en la tele', 'Jokatu telebistan'), T('Sin cable o con cable', 'Kablerik gabe edo kablearekin'))],
    ['ayuda', ICO.ayuda, T('Ayuda', 'Laguntza'), ir('guia', ICO.mano, guiaTitulo(eu), T('Los golpes, en dibujos', 'Kolpeak, marrazkitan')) + (mando ? '' : consola) + inst + ir('legal', ICO.papel, T('Privacidad y créditos', 'Pribatutasuna eta kredituak'), T('Qué se guarda y quién lo ha hecho', 'Zer gordetzen den eta nork egin duen')) + (corte() || recarga())],   // (una nota, no dos: con las dos, la lista no cabía en el móvil tumbado y su primera línea salía cortada bajo las pestañas. 1 ene 2027)
  ];
  if (!HOJAS.some(h => h[0] === ultima)) ultima = HOJAS[0][0];
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: T('Volver', 'Itzuli'), kicker: 'Herri Pilota', titulo: T('Ajustes', 'Ezarpenak') })}
    <div class="pt-medio ajh-medio">
      <aside class="ajh-yo"><div class="ajh-busto" data-aj="pelotari" aria-hidden="true"></div><b></b>
        <div class="ajh-yo-b"><button type="button" class="ajh-bt go" data-aj="pelotari">${T('Tu pelotari', 'Zure pilotaria')}</button><button type="button" class="ajh-bt" data-aj="perfiles">${T('Perfiles', 'Profilak')}</button></div></aside>
      <div class="ajh-panel"><div class="ajh-pest" role="tablist" aria-label="${T('Ajustes', 'Ezarpenak')}">${HOJAS.map(([id, ico, t]) => `<button type="button" class="ajh-pes" role="tab" id="ajp-${id}" aria-controls="ajh-${id}" data-ajp="${id}">${ico}<span>${t}</span></button>`).join('')}</div>
        ${HOJAS.map(([id, , , html]) => `<section class="ajh-hoja${id === 'mando' ? ' ajh-mando' : ''}" role="tabpanel" id="ajh-${id}" aria-labelledby="ajp-${id}">${html}</section>`).join('')}</div>
    </div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp');
  r.style.zIndex = '30100';   // (también encima de la portada de Herri Pilota, #hp-inicio, a 30 050)
  const $ = (s) => r.querySelector(s);
  const aplica = () => { saveProfile(); window.__sound?.setMusic(S.music); window.__sound?.setVolume(S.volume); };
  // (quién juega: su cara y su nombre, al día al volver de «Tu pelotari» o de «Perfiles»)
  const yo = () => { const f = figuraDeId(tuAspectoId()); $('.ajh-busto').style.backgroundImage = f ? `url("${f}")` : 'none'; $('.ajh-yo b').textContent = nombreTuyo(); };
  yo(); document.addEventListener('hp-perfil', yo);
  const hoja = (id, foco = false) => { ultima = id; for (const b of r.querySelectorAll('[data-ajp]')) { const si = b.dataset.ajp === id; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; $('#ajh-' + b.dataset.ajp).hidden = !si; if (si && foco) b.focus(); } };
  hoja(ultima);
  $('.ajh-pest').addEventListener('keydown', (e) => { const L = HOJAS.map(h => h[0]), k = L.indexOf(ultima), n = { ArrowRight: (k + 1) % L.length, ArrowLeft: (k + L.length - 1) % L.length, Home: 0, End: L.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); hoja(L[n], true); });
  $('#ajMus').onchange = (e) => { S.music = e.target.checked; aplica(); };
  const vol = $('#ajVol'), volVe = () => { vol.style.setProperty('--v', `${+vol.value * 100}%`); $('.ajh-vol output').textContent = Math.round(+vol.value * 100); }; volVe();
  vol.oninput = () => { S.volume = +vol.value; volVe(); aplica(); };
  $('#ajCom').onchange = (e) => ponDuo(e.target.value);
  $('#ajSub').onchange = (e) => ponSubtitulos(e.target.checked);
  $('#ajLang').onchange = (e) => setLang(e.target.value);
  $('#ajRepe').onchange = (e) => pon('pelota-repe', e.target.checked ? '1' : '0');
  if ($('#ajLado')) $('#ajLado').onchange = (e) => pon('pelota-zurda', e.target.value);
  if ($('#ajEsq')) $('#ajEsq').onchange = (e) => pon('pelota-esquina', e.target.value);
  $('#ajQ').onchange = (e) => { S.quality = e.target.value === 'auto' ? null : e.target.value; S.qualityAuto = false; delete S.slowPc; saveProfile(); };
  $('#ajGr').onchange = (e) => ponAccesible('grandes', e.target.checked);
  $('#ajCo').onchange = (e) => ponAccesible('contraste', e.target.checked);
  return new Promise((res) => {
    const cierra = () => { removeEventListener('keydown', tecla, true); document.removeEventListener('hp-perfil', yo); lgFuera(r); res(); };
    const tecla = (e) => { if (e.key === 'Escape' && ventanaEncima() === r && !document.querySelector('.mnd-ov')) { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
    addEventListener('keydown', tecla, true);
    r.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a="cerrar"], [data-aj], [data-ajp]'); if (!b) return;
      if (b.dataset.ajp) { hoja(b.dataset.ajp); return; }
      if (b.dataset.a === 'cerrar') { cierra(); return; }
      if (b.dataset.aj === 'mando') import('../mando/mando.js').then(m => m.abrirMando());
      else if (b.dataset.aj === 'legal') import('./pilotaLegal.js').then(m => m.abrirLegalPilota());
      else if (b.dataset.aj === 'pelotari') import('./pilotaPelotari.js').then(m => m.abrirTuPelotari());   // (crea tu pelotari: web/pilotaPelotari.js)
      else if (b.dataset.aj === 'perfiles') import('./pilotaPerfiles.js').then(m => m.abrirPerfilesPilota());   // (varios perfiles en el mismo aparato: web/pilotaPerfiles.js)
      else if (b.dataset.aj === 'guia') abrirHoja(eu, guiaTitulo(eu), guiaHtml(eu ? TEXT.eu : TEXT.es, { eu }));
      else if (b.dataset.aj === 'consola') abrirHoja(eu, T('Mando de consola', 'Kontsolako agintea'), consolaHtml(T), 'ajh-con');
      else if (b.dataset.aj === 'tele') abrirTele(eu, T, !AF && !TIENDA);
      else if (b.dataset.aj === 'instalar') openInstall(r, { nombre: 'Herri Pilota', icono: './pilota/portada-180.png', url: './herri-pilota/', texto: T('Pelota a mano: campeonatos y frontones míticos', 'Esku pilota: txapelketak eta frontoi mitikoak') });
    });
  });
}
// EL MANDO DE CONSOLA (31 dic 2026; el autor: «Y puedo conectar un mando para jugar?»): cómo se conecta y qué hace cada botón, con los dibujos del suyo si ya lo está usando
const consolaHtml = (T) => `<ol class="ajh-pasos"><li><b>${T('Enciéndelo para emparejar', 'Piztu parekatzeko')}</b><small>${T('O conéctalo con su cable', 'Edo konektatu kablearekin')}</small></li>
    <li><b>${T('Elígelo en el Bluetooth', 'Aukeratu Bluetooth&NoBreak;-&NoBreak;ean')}</b><small>${T('En los ajustes de tu móvil, tableta u ordenador', 'Mugikorraren, tabletaren edo ordenagailuaren ezarpenetan')}</small></li>
    <li><b>${T('Pulsa cualquier botón', 'Sakatu edozein botoi')}</b><small>${T('El juego lo reconoce solo', 'Jokoak bere kabuz ezagutuko du')}</small></li></ol>
  <ul class="ajh-map">${[['x', T('Moverte y apuntar', 'Mugitu eta zuzendu')], [0, T('Golpe', 'Kolpea')], [1, T('Dejada', 'Utzia')], [2, T('Cortada', 'Cortada')], [7, T('Esprint', 'Esprinta')], [3, T('Pedir descanso', 'Atsedena eskatu')], [5, T('Cambiar de pelota', 'Pilota aldatu')], [9, T('Menú del partido', 'Partidako menua')]].map(([b, t]) => `<li>${botonConsola(b)}${t}</li>`).join('')}</ul>
  <p>${T(`En los menús, la palanca o la cruceta van de un botón a otro; ${botonConsola(0)} pulsa, ${botonConsola(1)} vuelve atrás y ${botonConsola(4)} ${botonConsola(5)} cambian de pestaña.`, `Menuetan, palankarekin edo gurutzearekin botoi batetik bestera; ${botonConsola(0)} sakatu, ${botonConsola(1)} atzera itzuli eta ${botonConsola(4)} ${botonConsola(5)} fitxaz aldatu.`)}</p>`;
// JUGAR EN LA TELE (31 dic 2026; el autor: «que el juego ofrezca la opción de poder transmitir la imagen a la televisión vía Apple TV, AirPlay, sin necesidad de conexión»). Una página web no puede mandar un juego a la
// tele por su cuenta: lo hace el dispositivo, duplicando su pantalla. Aquí se dice cómo, con los pasos del que se tiene en la mano, y cuándo conviene el cable: por la wifi, la imagen llega un poco más tarde
const teleHtml = (T, otro) => {
  const UA = navigator.userAgent, que = IOS ? 'ios' : /Android/.test(UA) ? 'android' : /Macintosh/.test(UA) ? 'mac' : 'otro', movil = que === 'ios' || que === 'android';
  const wifi = [T('Elige tu tele', 'Aukeratu zure telebista'), que === 'android' ? T('Tiene que estar en la misma wifi', 'Wifi berean egon behar du') : T('Con Apple TV o con AirPlay, y en la misma wifi', 'Apple TV edo AirPlay duena, eta wifi berean')];
  const PASOS = { ios: [[T('Abre el Centro de control', 'Ireki «Centro de control»'), T('Desde la esquina de arriba a la derecha, desliza hacia abajo', 'Goiko eskuineko izkinatik, irristatu behera')], [T('Toca «Duplicar pantalla»', 'Sakatu «Duplicar pantalla»'), T('Son dos rectángulos, uno sobre otro', 'Bi laukizuzen dira, bata bestearen gainean')], wifi],
    mac: [[T('Abre el Centro de control', 'Ireki «Centro de control»'), T('Arriba a la derecha, en la barra de menús', 'Goian eskuinean, menu-barran')], [T('Pulsa «Duplicar pantalla»', 'Sakatu «Duplicar pantalla»'), T('Son dos rectángulos, uno sobre otro', 'Bi laukizuzen dira, bata bestearen gainean')], wifi],
    android: [[T('Abre los ajustes rápidos', 'Ireki ezarpen azkarrak'), T('Desde arriba, desliza hacia abajo', 'Goitik, irristatu behera')], [T('Toca «Enviar pantalla»', 'Sakatu «Enviar pantalla»'), T('En algunos móviles se llama «Transmitir»', 'Mugikor batzuetan, «Transmitir»')], wifi],
    otro: [[T('Conecta un cable HDMI', 'Konektatu HDMI kable bat'), T('Del ordenador a la tele', 'Ordenagailutik telebistara')], [T('Elige esa entrada', 'Aukeratu sarrera hori'), T('Con el mando de la tele', 'Telebistako agintearekin')], [T('Coge tu móvil', 'Hartu mugikorra'), T('Hace de mando: Ajustes, «Mando»', 'Aginte bihurtzen da: Ezarpenak, «Agintea»')]] }[que];
  const nota = movil ? T('Con cable HDMI, o con la tele en «modo juego», la pelota responde antes.', 'HDMI kablearekin, edo telebistan «modo juego» jarrita, pilotak azkarrago erantzuten du.')
    : que === 'mac' ? T('Tu móvil hace de mando: Ajustes, «Mando». Con un cable HDMI, o con la tele en «modo juego», la pelota responde antes.', 'Mugikorra aginte bihurtzen da: Ezarpenak, «Agintea». HDMI kablearekin, edo telebistan «modo juego» jarrita, pilotak azkarrago erantzuten du.')
      : T('Con la tele en «modo juego», la pelota responde antes.', 'Telebistan «modo juego» jarrita, pilotak azkarrago erantzuten du.');
  // (el dibujo: la misma jugada en la pantalla de aquí y en la grande)
  const jugada = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * 0.07}" fill="url(#ajt-f)"/><path d="M${x + w * 0.14} ${y + h * 0.78}Q${x + w * 0.42} ${y - h * 0.1} ${x + w * 0.76} ${y + h * 0.4}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${h * 0.045}" stroke-linecap="round" stroke-dasharray="${h * 0.02} ${h * 0.11}"/><circle cx="${x + w * 0.78}" cy="${y + h * 0.43}" r="${h * 0.085}" fill="#fff"/>`;
  const aqui = movil ? `<rect x="6" y="66" width="104" height="54" rx="10" fill="#0c0420" stroke="#fff" stroke-width="3"/>${jugada(14, 71, 88, 44)}` : `<rect x="16" y="50" width="96" height="62" rx="7" fill="#0c0420" stroke="#fff" stroke-width="3"/>${jugada(22, 56, 84, 50)}<path d="M4 120h120" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  const une = que === 'otro' ? '<path d="M128 119h22c10 0 10-14 20-14h10" fill="none" stroke="#ff8ad8" stroke-width="4" stroke-linecap="round"/>' : '<g fill="none" stroke="#ff8ad8" stroke-width="4.5" stroke-linecap="round"><path d="M128 82a16 16 0 0 1 0 22"/><path d="M137 73a29 29 0 0 1 0 40"/><path d="M146 64a42 42 0 0 1 0 58"/></g>';
  // (LA TELE, SIN BOTONES —1 ene 2027; el autor: «eliminar los controles del mando y que no se vean en la televisión»—: la tele enseña lo mismo que el móvil, así que se quitan del móvil. O se
  // esconden y se sigue jugando con este —mando/control.js, escondeBotones—, o el mando es otro móvil)
  const fila = (txt, bajo) => `<span class="ajh-n">${txt}<small>${bajo}</small></span>`;
  const sin = movil ? `<div class="ajt-sin"><div class="ajh-h"><b>${T('Y la tele, sin botones', 'Eta telebista, botoirik gabe')}</b></div>
      <label class="ajh-fila">${fila(T('Esconder los botones', 'Ezkutatu botoiak'), T('Siguen en su sitio, sin verse', 'Bere lekuan daude, ikusi gabe'))}<input type="checkbox" role="switch" class="ajh-sw" id="ajSin" ${escondidos() ? 'checked' : ''}></label>
      ${otro ? `<button type="button" class="ajh-fila ajh-ir" data-aj="mando">${fila(T('Otro móvil de mando', 'Beste mugikor bat aginte'), T('Lee un código y juegas con él', 'Kode bat irakurri eta harekin jokatu'))}${ICO.ir}</button>` : ''}</div>` : '';
  const pasos = `<ol class="ajh-pasos">${PASOS.map(([b, s]) => `<li><b>${b}</b><small>${s}</small></li>`).join('')}</ol>`;
  return `<svg class="ajh-dib" viewBox="0 0 360 132" aria-hidden="true"><defs><linearGradient id="ajt-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d0189f"/><stop offset=".55" stop-color="#8a2be2"/><stop offset="1" stop-color="#4a2bd8"/></linearGradient></defs>${aqui}${une}<rect x="180" y="6" width="172" height="104" rx="8" fill="#0c0420" stroke="#fff" stroke-width="3"/>${jugada(187, 13, 158, 90)}<path d="M232 126h68" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>
  ${sin ? `<div class="ajt-dos">${pasos}${sin}</div>` : pasos}<p class="ajt-nota">${nota}</p>`;
};
/** La hoja de la tele. otro: si otro móvil puede hacer de mando (en la app de las tiendas y dentro de claude.ai, no) */
function abrirTele(eu, T, otro) {
  const r = abrirHoja(eu, T('Jugar en la tele', 'Jokatu telebistan'), teleHtml(T, otro), 'ajh-con ajh-tele'), $ = (s) => r.querySelector(s);
  if ($('#ajSin')) $('#ajSin').onchange = (e) => escondeBotones(e.target.checked);
  $('[data-aj=mando]')?.addEventListener('click', () => import('../mando/mando.js').then(m => m.abrirMando()));
}
/** Una hoja de ayuda en su pantalla: cómo se golpea (pelota/guia.js), el mando de consola o jugar en la tele */
function abrirHoja(eu, titulo, html, clase = '') {
  const r = lgPanel(`${ptCabecera({ a: 'cerrar', atras: eu ? 'Itzuli' : 'Volver', kicker: 'Herri Pilota', titulo })}<div class="pt-medio ajh-guia ${clase}">${html}</div>`);
  r.firstElementChild.classList.add('pt-pant', 'aj-hp'); r.style.zIndex = '30110';
  const cierra = () => { removeEventListener('keydown', tecla, true); lgFuera(r); }, tecla = (e) => { if (e.key === 'Escape' && !document.querySelector('.mnd-ov')) { e.stopImmediatePropagation(); e.preventDefault(); cierra(); } };
  addEventListener('keydown', tecla, true); r.addEventListener('click', (e) => { if (e.target.closest('[data-a="cerrar"]')) cierra(); });
  return r;
}
