// Herri Pilota: el juego de pelota como app aparte (el autor, 28 nov 2026: «que el juego de pelota fuera independiente…
// que también se pudiera descargar como una aplicación aparte en el móvil para poder jugar solo a pelota… que se llame
// Herri Pilota»). Es la misma web abierta en pilota.html (vite.config.js la saca de index.html con su nombre, su icono y su
// manifiesto, y pone window.__PILOTA__): en vez del mapa de los pueblos, esta portada, y de ella al menú de pelota de
// siempre (los campeonatos, el partido libre y los frontones). Al volver del menú de pelota, otra vez aquí (src/main.js).
// En el desarrollo, con ?app=pilota.
// (la portada: las leyendas posando juntas, como en las portadas del FIFA; el autor, 6 dic 2026, noche. Antes, la del
// Manomanista con Iñigo, ampliada desde la de 1280 px: en el móvil se veía borrosa)
// Desde el 21 dic 2026, la misma en la web y en la app (el autor: «Tiene que ser todo igual en todas las versiones»): cinco
// pelotaris inventados, dos de ellas mujeres, con cuerpo de deportista normal («Que haya también mujeres en la portada», «Que los
// personajes no estén tan musculados»), a 4096 px («Todo en la mayor calidad posible»)
// (y desde la tarde del 21 dic, con los pelotaris del propio juego, en su dibujo 3D: «prefiero que sean los propios pelotaris del juego
// los que salgan en la portada del juego, porque ahora no pegan nada»; con los tacos de esparadrapo color carne en los dedos: «Los tacos de las manos están mal», «Los esparadrapos no son blancos»)
import fondo from '../assets/pelota/fondos/hp/leyendas.webp';
// (y la misma a 2560 px, para el móvil y los ordenadores normales: a ese ancho la pantalla no pide más y, descomprimida, son 14 MB en vez de
// 36; 21 dic 2026, la memoria del iPhone. La de 4096, para pantallas grandes de mucha densidad)
import fondo2560 from '../assets/pelota/fondos/hp/leyendas-2560.webp';
import { offer, openInstall } from './install.js';
import { isEU } from '../i18n.js';
import { paginaNueva } from './update.js';
import { TACTIL } from '../util/tactil.js';
import { atrasWeb, enPortada, escapeVuelve } from './atras.js';
import { guardaEnlace, delEnlace } from '../online/enlace.js';
import { perfiles } from '../util/clave.js';
import { tuAspectoId } from '../ui/pelotariFig.js';

// (el móvil como mando, en el ordenador: no en el móvil ni dentro de claude.ai, donde el mando no puede conectarse)
// (ni en la app de las tiendas: el mando se abre en la web, y una app de tienda no debe mandar a otra parte; tiendas/LEEME.md)
const MANDO_PC = !TACTIL && !(typeof __AF__ !== 'undefined' && __AF__) && !(typeof __TIENDA__ !== 'undefined' && __TIENDA__);
export const PILOTA = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
// (EL ENLACE DE UN AMIGO —28 dic 2026; online/enlace.js—: se guarda al abrir; y si se abre otro con el juego ya puesto, se empieza de nuevo, salvo en pleno partido)
if (PILOTA) { guardaEnlace(); addEventListener('hashchange', () => { if (delEnlace() && !window.__game?.pelotaMatch) location.reload(); }); }

const CSS = `
/* (por encima del menú de pelota, .lg-root a 30 000, que se monta detrás mientras se ve la portada: con 9000, si el menú acababa
   de montarse antes de pulsar «Jugar», la tapaba y el botón quedaba debajo; 5 dic 2026) */
#hp-inicio{position:fixed;inset:0;z-index:30050;overflow:hidden;background:#12061f;color:#fff}
#hp-inicio.sale{animation:hp-sale .42s cubic-bezier(.5,0,.75,0) both;pointer-events:none}
/* (la portada de las leyendas a toda la pantalla: ellos a la derecha, con las caras arriba, y el título a la izquierda, sobre
   el morado y el humo, que se dejó libre para él. Sin velo: las letras llevan su sombra. De pie, el centro del grupo) */
.hp-fondo{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:60% 8%}
@media (orientation:portrait){.hp-fondo{object-position:66% 30%}}
/* (la columna del título, estrecha: el grupo empieza a algo menos de un tercio de la pantalla y el título, en dos líneas, cabe
   delante sin pisar al primero) */
.hp-cab{--hp-gap:clamp(12px,2.6vh,20px);position:absolute;left:max(32px,env(safe-area-inset-left,0px) + 24px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;gap:var(--hp-gap);max-width:min(400px,28vw)}
.hp-cab>*{margin:0}
.hp-cab small{color:#ffd166;font:800 var(--fs-sm,15px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.2em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.8),0 2px 10px rgba(0,0,0,.6)}
.hp-cab h1{margin:0;font:400 clamp(52px,14vh,120px)/.9 var(--f-display,'MZ Display'),sans-serif;text-transform:uppercase;letter-spacing:.01em;
  background:linear-gradient(180deg,#fff 35%,#fdeaf7 70%,#f6b8e2);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3a0b4a) drop-shadow(0 6px 18px rgba(0,0,0,.55))}
.hp-cab p{margin:0;color:#fff;font:500 var(--fs-md,17px)/1.35 var(--f-body,system-ui),sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.7),0 2px 12px rgba(0,0,0,.6)}
/* (el botón, el de todo el juego: el degradado de rosa a morado de «Jugar» en El Circuito y en el resto de pantallas. El autor,
   7 dic 2026: «El botón amarillo de jugar creo que no va muy acorde a la identidad visual». Y sin bordes blancos —el autor, el
   mismo día: «no me gustan los bordes blancos»—: ni el filo claro de dentro ni el aro que latía alrededor; lo que late es su
   propio halo, del mismo morado) */
.hp-jugar{display:flex;align-items:center;gap:10px;min-height:58px;padding:0 34px;border:0;border-radius:999px;cursor:pointer;background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);color:#fff;text-shadow:0 1px 2px rgba(60,8,90,.35);
  font:400 26px/1 var(--f-display,'MZ Display'),sans-serif;letter-spacing:.04em;text-transform:uppercase;box-shadow:0 10px 28px rgba(194,28,255,.42);-webkit-tap-highlight-color:transparent;transition:transform .12s,filter .12s}
.hp-jugar svg{width:22px;height:22px}
.hp-jugar:hover{transform:translateY(-2px);filter:brightness(1.08)}.hp-jugar:active{transform:translateY(1px) scale(.98);filter:brightness(.96)}
/* (la portada lo enfoca al abrirse —para el teclado y el mando—, y el navegador le ponía su aro: ese era el borde blanco. Enfocado,
   solo se aclara) */
.hp-jugar:focus,.hp-jugar:focus-visible{outline:none}.hp-jugar:focus-visible{filter:brightness(1.1)}
/* (esperando a que acabe de cargarse el menú, detrás: la pelota girando en el botón) */
.hp-jugar.espera{cursor:progress;filter:saturate(.85)}.hp-jugar.espera svg{animation:hp-gira .8s linear infinite}
@keyframes hp-gira{to{transform:rotate(360deg)}}
.hp-aviso{color:#ffd9a8;font:700 var(--fs-sm,15px)/1.3 var(--f-body,system-ui),sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.hp-bts{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:clamp(14px,5.5vh,40px)}   /* (el botón, despegado del texto: el autor, 30 nov 2026, «muy junto al texto») */
.hp-inst{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(24,8,40,.5);color:#fff;cursor:pointer;
  font:800 var(--fs-sm,15px)/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.08em;text-transform:uppercase;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}
.hp-inst{white-space:nowrap}.hp-inst svg{width:18px;height:18px}
/* (LOS AJUSTES Y EL MANDO, desde la portada. El autor, 9 dic 2026: «no tenemos puesto una sección de ajustes… y que no puedes
   poner el móvil como mando». La rueda, arriba a la derecha, abre los Ajustes de Herri Pilota (web/pilotaAjustes.js); y en el
   ordenador, junto a «Jugar», «Móvil como mando» abre el código QR del mando, mando/mando.js) */
.hp-der{position:absolute;z-index:3;top:max(16px,env(safe-area-inset-top,0px) + 10px);right:max(16px,env(safe-area-inset-right,0px) + 12px);max-width:calc(100vw - 32px);display:flex;justify-content:flex-end;align-items:center;gap:10px;animation:hp-sube .5s cubic-bezier(.2,.8,.2,1) 1.5s both}   /* (arriba a la derecha: quién juega, tu pelotari y los ajustes) */
.hp-aj{flex:none;width:48px;height:48px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(24,8,40,.5);color:#fff;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}
@media (pointer:coarse){.hp-mando{display:none!important}}   /* (en el móvil y la tableta, nada del mando: se juega con el dedo) */
.hp-mando{border-color:rgba(255,79,200,.7);background:rgba(60,10,70,.62);box-shadow:0 0 0 1px rgba(255,79,200,.25),0 6px 18px rgba(0,0,0,.35)}.hp-mando:hover{background:rgba(255,79,200,.28)}
.hp-aj svg{width:24px;height:24px}.hp-quien{flex:0 1 auto;min-width:0;height:48px;max-width:260px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(24,8,40,.62);color:#fff;display:inline-flex;align-items:center;gap:8px;cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}.hp-quien svg{flex:none;width:22px;height:22px}.hp-quien b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 16px/1.6 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.06em;text-transform:uppercase}.hp-quien:hover{background:rgba(255,255,255,.16)}.hp-quien:focus-visible{outline:3px solid #fff;outline-offset:3px}.hp-aj:hover{background:rgba(255,255,255,.16)}.hp-aj:focus-visible{outline:3px solid #fff;outline-offset:3px}.hp-inst:hover{background:rgba(255,255,255,.14)}.hp-inst:focus-visible{outline:3px solid #fff;outline-offset:3px}


/* LA ENTRADA (30 nov 2026; el autor: «la animación de entrada al juego tiene que ser también muy llamativa, muy
   espectacular»). En dos segundos y medio: el frontón se acerca desde lejos y se aclara; una pelota cruza la pantalla con su
   estela y revienta donde va el título, con su destello, su onda y una sacudida; el título entra de golpe y lo recorre un
   brillo; detrás, la etiqueta, la línea y el botón, que se queda latiendo. Solo transformaciones y opacidad, que en el móvil
   no cuestan; sin movimiento si el sistema lo pide */
.hp-fondo{animation:hp-acerca 2.4s cubic-bezier(.16,.8,.24,1) both}
.hp-velo{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(14,4,26,.62),rgba(14,4,26,0) 38%),radial-gradient(140% 120% at 70% 40%,rgba(0,0,0,0) 40%,rgba(10,3,20,.5) 100%)}
.hp-velo::before{content:"";position:absolute;inset:0;background:#0a0314;opacity:.85;animation:hp-velo 1.6s ease-out both}
.hp-haz{position:absolute;top:-20%;bottom:-20%;left:0;width:38%;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,244,214,.34) 50%,rgba(255,255,255,0) 100%);mix-blend-mode:screen;transform:translateX(-120%) skewX(-14deg);animation:hp-haz 1.1s cubic-bezier(.3,.6,.3,1) .72s both}
.hp-bola{position:absolute;left:clamp(40px,12vw,160px);top:calc(50% - .5em);width:0;height:0;pointer-events:none;transform:rotate(-17deg)}
.hp-bola i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 32%,#fff 0 22%,#f1ece0 45%,#b9ae96 100%);box-shadow:0 0 18px rgba(255,248,226,.9);animation:hp-vuela .5s cubic-bezier(.55,0,.9,.6) .3s both}
.hp-bola i::after{content:"";position:absolute;left:100%;top:50%;width:46vw;height:8px;margin-top:-4px;border-radius:4px;background:linear-gradient(90deg,rgba(255,250,232,.95),rgba(255,214,120,.35) 40%,rgba(255,214,120,0));transform-origin:0 50%;animation:hp-estela .5s linear .3s both}
.hp-golpe{position:absolute;left:clamp(40px,12vw,160px);top:50%;width:0;height:0;pointer-events:none}
.hp-golpe::before,.hp-golpe::after{content:"";position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%}
.hp-golpe::before{background:radial-gradient(circle,#fff 0 18%,rgba(255,226,150,.85) 38%,rgba(255,180,60,0) 70%);animation:hp-destello .55s ease-out .78s both}
.hp-golpe::after{border:3px solid rgba(255,236,190,.9);animation:hp-onda .7s cubic-bezier(.2,.7,.3,1) .78s both}
.hp-cab{animation:hp-tiembla .32s linear .8s both}
/* (todo lo que se mueve, solo con transformaciones y opacidad: mientras se ve la portada el juego se carga detrás y tiene
   ocupado el hilo principal; lo demás —el brillo por dentro de las letras, el espaciado— se quedaba parado y el título salía
   tres segundos tarde) */
.hp-cab h1{position:relative;transform-origin:0 60%;animation:hp-titulo .62s cubic-bezier(.2,1.5,.4,1) .8s both}
.hp-cab small{position:relative;padding-left:46px;animation:hp-entra-izq .5s cubic-bezier(.2,.8,.2,1) 1.05s both}
.hp-cab small::before{content:"";position:absolute;left:0;top:50%;width:34px;height:3px;margin-top:-1.5px;border-radius:2px;background:#ffd166;transform-origin:0 50%;animation:hp-raya .5s cubic-bezier(.2,.8,.2,1) 1.15s both}
.hp-cab p{animation:hp-sube .55s cubic-bezier(.2,.8,.2,1) 1.25s both}
.hp-bts{animation:hp-salta .6s cubic-bezier(.2,1.6,.4,1) 1.45s both}
.hp-jugar{position:relative}
.hp-jugar:not(.espera){animation:hp-late 2.4s ease-in-out 2.2s infinite}
@keyframes hp-acerca{0%{opacity:0;transform:scale(1.38) translateX(-3%)}25%{opacity:1}100%{opacity:1;transform:none}}
@keyframes hp-velo{0%{opacity:1}100%{opacity:0}}
@keyframes hp-haz{to{transform:translateX(330%) skewX(-14deg)}}
@keyframes hp-vuela{0%{opacity:1;transform:translateX(92vw) scale(.7)}96%{opacity:1;transform:translateX(0) scale(1.15)}100%{opacity:0;transform:translateX(0) scale(1.6)}}
@keyframes hp-estela{0%{transform:scaleX(.2)}60%{transform:scaleX(1)}100%{transform:scaleX(.15);opacity:0}}
@keyframes hp-destello{0%{opacity:0;transform:scale(.2)}25%{opacity:1}100%{opacity:0;transform:scale(2.6)}}
@keyframes hp-onda{0%{opacity:0;transform:scale(.3)}20%{opacity:1}100%{opacity:0;transform:scale(4.2)}}
@keyframes hp-tiembla{0%,100%{translate:0 0}20%{translate:-7px 3px}40%{translate:6px -4px}60%{translate:-4px 2px}80%{translate:3px -1px}}
@keyframes hp-titulo{0%{opacity:0;transform:scale(2.5)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes hp-entra-izq{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}
@keyframes hp-raya{from{transform:scaleX(0)}to{transform:none}}
@keyframes hp-sube{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes hp-salta{0%{opacity:0;transform:scale(.6) translateY(16px)}100%{opacity:1;transform:none}}
@keyframes hp-late{0%,100%{box-shadow:0 10px 28px rgba(194,28,255,.42)}50%{box-shadow:0 12px 42px rgba(214,40,255,.78)}}
@keyframes hp-sale{0%{opacity:1;transform:none}100%{opacity:0;transform:scale(1.12)}}
@media (orientation:landscape) and (max-height:460px){.hp-cab{--hp-gap:10px}.hp-bts{margin-top:18px}.hp-cab h1{font-size:clamp(44px,16vh,70px)}.hp-cab p:not(.hp-aviso){display:none}.hp-jugar{min-height:48px;font-size:22px;padding:0 26px}}
/* (de pie, las caras arriba y el texto abajo, sobre las camisetas; un velo de abajo arriba para que se lea. Y la pelota de la
   entrada revienta allí, donde está el título) */
@media (orientation:portrait){.hp-cab{top:auto;bottom:max(32px,env(safe-area-inset-bottom,0px) + 24px);transform:none;max-width:calc(100vw - 48px)}.hp-bola{top:calc(22% - .5em)}.hp-golpe{top:22%}.hp-bts{margin-top:clamp(10px,2.4vh,22px)}
  .hp-velo{background:linear-gradient(0deg,rgba(14,4,26,.92) 0,rgba(14,4,26,.7) 34%,rgba(14,4,26,0) 62%)}.hp-fondo{object-position:68% 0}.hp-cab h1{font-size:clamp(52px,17vw,96px)}}
/* (mientras la pantalla de arranque está delante, la entrada espera: si no, se veía ya acabada) */
#hp-inicio.espera *,#hp-inicio.espera *::before,#hp-inicio.espera *::after{animation-play-state:paused!important}
/* (TU PELOTARI, A LA VISTA —28 dic 2026; el autor: «La elección de pelotari debería ser más viable creo yo», «La personalización», «debe estar donde está la sección de perfil del jugador. Arriba a la
   derecha»—: tu cara y «Personalizar», de un toque a web/pilotaPelotari.js. Hasta entonces solo se llegaba por Ajustes o por los perfiles. Y sin el aviso «Nuevo · Las 17 leyendas, con su cara»; el
   autor, el mismo día: «Lo de las 17 leyendas con su cara puedes quitarlo») */
.hp-yo{flex:none;display:flex;align-items:center;gap:9px;height:48px;padding:0 18px 0 5px;border:0;border-radius:999px;background:linear-gradient(90deg,#4a35b8,#6a3fd8);box-shadow:0 6px 18px rgba(20,6,50,.4);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:filter .12s}
.hp-yo:hover{filter:brightness(1.12)}.hp-yo:focus-visible{outline:3px solid #fff;outline-offset:3px}
.hp-yo i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#5c86f0}.hp-yo i svg{width:22px;height:22px}.hp-yo i.cara{background-size:230% auto;background-position:45% 4%;background-repeat:no-repeat}.hp-yo i.cara svg{display:none}
.hp-yo b{font:800 16px/1 var(--f-cond,'MZ Cond'),sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
@media (prefers-reduced-motion:reduce){#hp-inicio *,#hp-inicio *::before,#hp-inicio *::after,#hp-inicio.sale{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}.hp-bola,.hp-golpe,.hp-haz,.hp-velo::before{display:none}}
#hp-inicio.hp-carga :is(.hp-yo,.hp-inst,.hp-aj,.hp-quien,.hp-mando,.hp-aviso){display:none!important}#hp-inicio.hp-carga .hp-jugar{pointer-events:none}`;

/** La portada de Herri Pilota, encima de todo. listo: una promesa que se cumple cuando el menú de pelota ya está
 *  montado detrás (src/main.js lo carga mientras se ve la portada; si falla, se rechaza y «Jugar» pasa a «Reintentar», que
 *  recarga la página). jugar: lo que se hace al quitarse la portada (al volver del menú, enseñarlo otra vez) */
// (carga: la portada como pantalla de carga, al ir a jugar a otro frontón: sin la novedad ni los botones de instalar o de ajustes,
// con el botón ya en «Preparando…» y yéndose sola en cuanto el frontón está listo; src/main.js, aPilota)
export function pilotaInicio({ listo = Promise.resolve(), jugar = null, carga = false } = {}) {
  document.title = 'Herri Pilota';
  escapeVuelve();
  if (typeof __TIENDA__ === 'undefined' || !__TIENDA__) atrasWeb();   // (el botón «atrás» del móvil: cierra lo de encima, y no se sale del juego; web/atras.js)
  document.getElementById('hp-inicio')?.remove();
  if (!document.getElementById('hp-css')) { const st = document.createElement('style'); st.id = 'hp-css'; st.textContent = CSS; document.head.appendChild(st); }
  const eu = isEU(), el = document.createElement('div'); el.id = 'hp-inicio'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Herri Pilota');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const BOLA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 1.5 9 1.5 13 0M5.5 16.5c4-1.5 9-1.5 13 0"/></svg>';
  // (QUIÉN JUEGA —27 dic 2026, varios perfiles—: con más de un perfil en el aparato, arriba, junto a los ajustes, el nombre del que juega; al tocarlo, la
  // pantalla de perfiles, para pasar a otro. Con uno solo no sale: nada que elegir. web/pilotaPerfiles.js)
  const PF = perfiles(), yo = PF.find(p => p.activo), nomYo = String(yo?.nombre || (eu ? 'Profila' : 'Perfil')).replace(/[<>&"]/g, '');
  const quien = PF.length > 1 ? `<button class="hp-quien" type="button" aria-label="${eu ? 'Nork jokatuko du' : 'Quién juega'}: ${nomYo}" title="${eu ? 'Profila aldatu' : 'Cambiar de perfil'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.8-5.6 7.5-5.6s6.7 1.8 7.5 5.6"/></svg><b>${nomYo}</b></button>` : '';
  el.innerHTML = `<img class="hp-fondo" src="${fondo2560}" srcset="${fondo2560} 2560w, ${fondo} 4096w" sizes="100vw" alt="" decoding="async"><i class="hp-velo"></i><i class="hp-haz"></i>
    <div class="hp-cab"><span class="hp-bola" aria-hidden="true"><i></i></span><span class="hp-golpe" aria-hidden="true"></span><small>${eu ? 'Esku pilota' : 'Pelota a mano'}</small><h1>Herri<br>Pilota</h1>
      <p>${eu ? 'Txapelketak, benetako azokak eta frontoi mitikoak' : 'Campeonatos, las ferias de verdad y los frontones míticos'}</p>
      ${window.__sinAlmacen ? `<p class="hp-aviso">${eu ? 'Zure nabigatzaileak ez du gordetzen uzten: ixtean, jokatutakoa galdu egingo da.' : 'Tu navegador no deja guardar: al cerrar, se pierde lo jugado.'}</p>` : ''}
      <div class="hp-bts"><button class="hp-jugar" type="button">${PLAY}${eu ? 'Jokatu' : 'Jugar'}</button>
      ${offer() ? `<button class="hp-inst" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>${eu ? 'Instalatu' : matchMedia('(pointer: coarse)').matches ? 'Instalar en el móvil' : 'Instalar la app'}</button>` : ''}${MANDO_PC ? `<button class="hp-inst hp-mando" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="3.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/></svg>${eu ? 'Mugikorra aginte' : 'Móvil como mando'}</button>` : ''}</div></div>
    <div class="hp-der">${quien}<button class="hp-yo" type="button" aria-label="${eu ? 'Pertsonalizatu zure pilotaria' : 'Personalizar tu pelotari'}"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.8-5.6 7.5-5.6s6.7 1.8 7.5 5.6"/></svg></i><b>${eu ? 'Pertsonalizatu' : 'Personalizar'}</b></button>
    <button class="hp-aj" type="button" aria-label="${eu ? 'Ezarpenak' : 'Ajustes'}" title="${eu ? 'Ezarpenak' : 'Ajustes'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button></div>`;
  document.body.appendChild(el);
  // (la entrada espera a la pantalla de arranque y a la letra del título: sin ella, el título salía en blanco y aparecía al
  // final, sin su golpe. Como mucho, 3 s por la letra y 16 por el arranque)
  { const pa = () => { const q = document.getElementById('portada-app'); return q && !q.classList.contains('fuera') ? q : null; };
    let letra = false; try { Promise.race([document.fonts.load("400 80px 'MZ Display'", 'HERRI PILOTA'), new Promise(r => setTimeout(r, 3000))]).then(() => { letra = true; }, () => { letra = true; }); } catch (e) { letra = true; }
    el.classList.add('espera'); const t0 = Date.now(), iv = setInterval(() => { if ((pa() || !letra) && Date.now() - t0 < 16000) return; clearInterval(iv); el.classList.remove('espera'); }, 40); }
  const b = el.querySelector('.hp-jugar');
  let estado = 'carga', espera = false, fuera = false;
  // (al quitarse, el menú de detrás vuelve a hacer su entrada: se montó con la portada delante y nadie la vio)
  const reanima = () => { try { for (const r of document.querySelectorAll('.pel-root, .lg-root')) for (const a of r.getAnimations({ subtree: true })) { if (a.effect?.getComputedTiming?.().iterations !== Infinity) { a.currentTime = 0; a.play(); } } } catch (e) { } };
  const entra = () => { if (fuera) return; fuera = true; el.classList.add('sale'); setTimeout(() => el.remove(), 320); reanima(); jugar?.();
    // (la pregunta del mando del móvil es solo de la portada: si sigue abierta al entrar, se cierra —21 dic 2026—)
    if (mandoEspera) import('../mando/mando.js').then(m => m.cierraOferta()).catch(() => {}); };
  listo.then(() => { estado = 'listo'; if (espera) entra(); }, (e) => {
    console.warn('[Herri Pilota] carga', e); estado = 'fallo'; espera = false; el.classList.remove('hp-carga');
    b.classList.remove('espera'); b.removeAttribute('aria-busy'); b.innerHTML = `${PLAY}${eu ? 'Berriro saiatu' : 'Reintentar'}`;
    if (!el.querySelector('.hp-aviso')) b.closest('.hp-bts').insertAdjacentHTML('beforebegin', `<p class="hp-aviso">${eu ? 'Frontoia ez da kargatu.' : 'El frontón no ha cargado.'}</p>`);
  });
  if (carga) { el.classList.add('hp-carga'); espera = true; b.classList.add('espera'); b.setAttribute('aria-busy', 'true'); b.innerHTML = `${BOLA}${eu ? 'Prestatzen…' : 'Preparando…'}`; }
  b.addEventListener('click', () => {
    if (estado === 'fallo') { location.replace(paginaNueva()); return; }
    if (estado === 'listo') { entra(); return; }
    if (espera) return; espera = true;
    b.classList.add('espera'); b.setAttribute('aria-busy', 'true'); b.innerHTML = `${BOLA}${eu ? 'Prestatzen…' : 'Preparando…'}`;
  });
  // (instalar Herri Pilota en la pantalla de inicio, con su nombre y su icono: el aviso del navegador o los pasos; web/install.js)
  el.querySelector('.hp-inst')?.addEventListener('click', () => openInstall(el, { nombre: 'Herri Pilota', icono: './pilota/portada-180.png', url: './herri-pilota/', texto: 'Pelota a mano: campeonatos y frontones míticos' }));
  // (los Ajustes, encima de la portada; y el mando del móvil, su código QR: web/pilotaAjustes.js y mando/mando.js)
  // (una sola cada vez: con la conexión lenta, dos toques seguidos mientras llegaba esa parte del juego abrían dos, una encima de otra. 28 dic 2026)
  let abriendo = false; const una = (f) => () => { if (abriendo) return; abriendo = true; f().catch(e => console.warn('[portada]', e)).finally(() => { abriendo = false; }); };
  el.querySelector('.hp-aj')?.addEventListener('click', una(() => import('./pilotaAjustes.js').then(m => m.abrirAjustesPilota())));
  el.querySelector('.hp-quien')?.addEventListener('click', una(() => import('./pilotaPerfiles.js').then(m => m.abrirPerfilesPilota())));
  // (tu pelotari: la pantalla de personalizarlo, y tu cara en el botón. Las figuras llegan con el juego, que se carga detrás: hasta entonces, la silueta)
  el.querySelector('.hp-yo')?.addEventListener('click', una(() => import('./pilotaPelotari.js').then(m => m.abrirTuPelotari())));
  const cara = () => import('../pelota/estiloPelotari.js').then(m => { const i = el.querySelector('.hp-yo i'), f = m.figuraDeId(tuAspectoId()); if (!i || !f) return; i.style.backgroundImage = `url('${f}')`; i.classList.add('cara'); }).catch(() => {});
  if (!carga) { listo.then(cara, cara); document.addEventListener('hp-perfil', cara); }
  // (si el que juega cambia de nombre o se borra un perfil con la portada debajo, el botón se pone al día)
  document.addEventListener('hp-perfil', () => { const q = el.querySelector('.hp-quien'); if (!q) return; const L = perfiles(), y = L.find(p => p.activo); if (L.length < 2) { q.remove(); return; } const b = q.querySelector('b'); if (b && y?.nombre) b.textContent = y.nombre; });
  el.querySelector('.hp-mando')?.addEventListener('click', () => import('../mando/mando.js').then(m => m.abrirMando()));
  // (un móvil que ya fue el mando se conecta solo, como en Herrizherri, hub/hub.js: una vez, en un rato libre)
  // (y a quien aún no lo usa se le pregunta una vez, como en Herrizherri, si quiere jugar con el móvil de mando: «¿Juegas con
  // el móvil de mando?», con «No volver a preguntar»; el autor: «que sea muy accesible y muy fácil conectar el móvil como mando»)
  if (MANDO_PC && !mandoEspera) { mandoEspera = true; (window.requestIdleCallback || setTimeout)(() => import('../mando/mando.js').then(m => { m.esperarMovil();
    // (solo en la portada: con el menú o cualquier otra ventana abierta, no —21 dic 2026: salía encima del menú de Jugar—)
    m.ofrecerMando(() => enPortada() && !document.querySelector('#hp-inicio.espera')); }).catch(() => {}), { timeout: 4000 }); }
  setTimeout(() => b.focus({ preventScroll: true }), 50);
}
let mandoEspera = false;
