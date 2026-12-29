// Versión nueva publicada: la app instalada en el iPhone vuelve de segundo plano tal como estaba, sin pedir la página
// otra vez, así que podía seguir días con la versión de antes. Al volver a la app (y cada 10 minutos) se mira qué versión
// hay publicada; si el código principal ha cambiado:
//  · si se vuelve a la app estando en el menú, se carga la nueva al momento (el progreso ya está guardado)
//  · si se está en el menú o en el mapa sin tocar la pantalla desde hace 6 s, también se carga sola: el 14 de noviembre de
//    2026 el autor seguía viendo en su iPhone la versión de la tarde anterior, con el aviso sin tocar o sin llegar a verlo
//  · si no, sale un aviso en el menú para actualizar con un toque; en un pueblo o en un partido no sale: espera al menú
// (la página nueva se pide con ?v=…: así ni el navegador ni GitHub Pages sirven la copia guardada de la anterior; y no se
// recarga sola dos veces por la misma versión, por si aun así llegase la de antes)
import { clave } from '../util/clave.js';
const SRC = /assets\/(index-[\w-]+\.js)/;
const mine = () => (document.querySelector('script[type="module"][src*="assets/index-"]')?.getAttribute('src') || '').match(SRC)?.[1];
let pub = null, note = null, last = 0, toque = Date.now();
// (SIN RECARGAS A MEDIAS —9 dic 2026, noche; el autor: «he terminado un campeonato y se me ha reiniciado el juego»—: la pantalla de
// campeón, la txapela —ui/champion.js, .champ—, no contaba como ocupada y, con una versión nueva publicada y 6 s sin tocar la pantalla
// mientras se veía, el juego se recargaba solo. Ahora la recarga sola espera 30 s sin tocar, nunca con un partido, una pantalla
// encima o en los 2 minutos de después de un partido)
const quieto = () => Date.now() - toque > 30000;
let ultimoPartido = 0;
const OCUPADO = '.pvs, .lg-root, .mg-overlay, .champ, .dia, .pel-root, .gf, .pel-toss, .aj-hp, .mnd-ov, .lg-panel';
const enJuego = () => { const G = window.__game; if (G?.pelotaMatch || G?.pelotaLoading) ultimoPartido = Date.now(); return !!(G?.pelotaMatch || G?.pelotaLoading) || Date.now() - ultimoPartido < 120000; };
// (en Herri Pilota, su portada hace de menú: el juego de detrás no se pierde al recargar)
// (la portada de Herri Pilota tiene el menú de pelota montado detrás —un .lg-root—: con ella delante, sí es menú)
const inMenu = () => { if (enJuego() || document.querySelector('.champ, .dia, .pel-root, .gf')) return false; if (document.getElementById('hp-inicio')) return true; if (document.querySelector(OCUPADO)) return false; const h = document.getElementById('hub'); return !!h && !h.classList.contains('hidden'); };
// (la página de esta app: en Herri Pilota, herri-pilota/ —su carpeta propia desde el 2 dic 2026; antes pilota.html—; antes se recargaba siempre la de Herrizherri, y la app de la
// pelota se convertía en la de los pueblos al ponerse al día o al atascarse una carga)
/** La dirección de la página de inicio de esta app, pedida de nuevo (con ?v=…, sin copias guardadas). En la app de las tiendas,
 *  su única página, index.html (tiendas/LEEME.md) */
export const paginaNueva = () => { const v = `v=${Date.now()}`; if (typeof __TIENDA__ !== 'undefined' && __TIENDA__) return `./index.html?${v}`; if (window.__PILOTA__) return window.__DESDE_HERRIZ__ ? `./herriz-herri/pilota/?${v}` : `./herri-pilota/?${v}`; if (/\/herriz-herri\//.test(location.pathname)) return `./herriz-herri/?${v}`;  return /[?&]app=pilota\b/.test(location.search) ? `./?app=pilota&${v}` : `./?${v}`; };
// (cada recarga sola, apuntada —cuándo y por qué—: Ajustes la enseña como «Última recarga sola», para saber si una recarga fue esto o un
// cierre del iPhone; el autor, 21 dic 2026: «Se me ha recargado 2 veces al entrar»)
export function apuntaRecarga(motivo) { try { const L = JSON.parse(localStorage.getItem(clave('recargas')) || '[]'); L.push({ cuando: new Date().toISOString(), motivo, de: mine() || '', a: pub || '' }); localStorage.setItem(clave('recargas'), JSON.stringify(L.slice(-6))); } catch (e) { /* sin almacenamiento */ } }
// (NUNCA EN BUCLE —21 dic 2026, tarde; el autor: «Ahora he intentado jugar y ha sido imposible, todo el rato se me reinicia»—: cada
// recarga sola —versión nueva, una parte del juego que no llega, una carga atascada— tenía su propio freno, pero ninguno miraba a los
// demás, y con la red del móvil a trompicones o GitHub sirviendo a ratos la versión de antes, una tras otra podían no acabar nunca.
// Ahora, con dos recargas solas en los últimos 5 minutos, ya no hay una tercera: sale el aviso para actualizar con un toque, o el error)
const recientes = () => { try { return JSON.parse(localStorage.getItem(clave('recargas')) || '[]').filter(r => Date.now() - Date.parse(r.cuando) < 5 * 60000).length; } catch (e) { return 0; } };
/** ¿Puede el juego recargarse solo ahora? (no, si ya lo ha hecho dos veces en los últimos 5 minutos) */
export const puedeRecargarSola = () => recientes() < 2;
const reload = (sola = true) => { if (sola && !puedeRecargarSola()) return false; apuntaRecarga(sola ? 'versión nueva' : 'versión nueva (con un toque)'); location.replace(paginaNueva()); return true; };
// (cuándo se compiló esta página: solo se pone al día con una publicada más nueva. Al publicar, GitHub tarda unos minutos en servir la
// página nueva en todos sus sitios y, mientras, uno podía dar la nueva y otro la de antes: el juego recargaba a la nueva y luego otra
// vez a la de antes —dos recargas al entrar—. Ahora, si la publicada es más vieja o igual, nada; y una sin esa fecha es de antes de
// ponerla —o la copia guardada por el service worker sin red—: tampoco)
const MIO = typeof __COMPILADO__ !== 'undefined' ? +__COMPILADO__ : 0;
function tried() { try { return sessionStorage.getItem(clave('version')) === pub; } catch (e) { return false; } }
function remember() { try { sessionStorage.setItem(clave('version'), pub); } catch (e) { /* sin almacenamiento */ } }
function show() {
  if (note || !inMenu()) return;
  note = document.createElement('button'); note.className = 'upd-note'; note.type = 'button';
  note.innerHTML = '<b>Versión nueva</b><span>Toca para actualizar</span>';
  note.addEventListener('click', () => { remember(); reload(false); });
  if (document.getElementById('hp-inicio')) note.style.zIndex = '9600';   // (encima de la portada de Herri Pilota)
  if (!document.getElementById('upd-style')) {
    const st = document.createElement('style'); st.id = 'upd-style';
    st.textContent = `.upd-note{position:fixed;z-index:3000;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;min-height:44px;padding:8px 24px;border:0;border-radius:12px;background:linear-gradient(100deg,#d0189f 0%,#a51ee0 55%,#6a2ff0 100%);color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);animation:upd-in .3s ease-out both}
.upd-note b{font:400 var(--fs-lg,20px)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;text-transform:uppercase;letter-spacing:.02em}.upd-note span{font:800 var(--fs-xs,12px)/1.2 'MZ Texto',sans-serif;letter-spacing:.06em;text-transform:uppercase}
@keyframes upd-in{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translateX(-50%)}}`;
    document.head.appendChild(st);
  }
  document.body.appendChild(note);
}
// back: se acaba de volver a la app (o se acaba de abrir: también entonces, si está en el menú, se carga la nueva)
async function check(back = false) {
  if (!pub && Date.now() - last < 20000) return;   // (como mucho, una vez cada 20 s)
  if (!pub) {
    last = Date.now();
    const cur = mine(); if (!cur) return;
    try {
      const html = await (await fetch(`./?v=${Date.now()}`, { cache: 'no-store' })).text(), p = html.match(SRC)?.[1], suya = +(html.match(/<meta name="compilado" content="(\d+)"/)?.[1] || 0);
      if (!p || p === cur) return;
      if (MIO && !(suya > MIO)) return;   // (la publicada no es más nueva: un sitio de GitHub con la de antes, o la guardada)
      pub = p;
    } catch (e) { return; /* sin conexión: se mira la próxima vez */ }
  }
  if ((back || quieto()) && inMenu() && !tried() && puedeRecargarSola()) { remember(); reload(); return; }
  show();
}
/** Empieza a vigilar si hay versión nueva publicada (solo en la web) */
export function watchUpdates() {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(true); });
  // (y al volver a la página desde la memoria del navegador)
  addEventListener('pageshow', (e) => { if (e.persisted) check(true); });
  addEventListener('pointerdown', () => { toque = Date.now(); }, true);
  setInterval(() => check(), 4 * 60 * 1000);
  // (si ya se sabe que la hay, el aviso sale en cuanto se vuelva al menú)
  setInterval(() => { if (!pub) return; if (quieto() && inMenu() && !tried() && puedeRecargarSola()) { remember(); reload(); } else show(); }, 3000);
  // (y al abrirla: en cuanto se ve el menú, se mira; antes se esperaba 20 s y, si había versión nueva, solo salía el aviso,
  // así que el iPhone podía seguir con la de antes aunque se cerrase y se abriese la app)
  const alAbrir = setInterval(() => { if (!window.__ready) return; clearInterval(alAbrir); last = 0; check(true); }, 1000);
}

// UNA PARTE DEL JUEGO QUE YA NO EXISTE (26 nov; el autor: «no puedo entrar en el juego»). El código del pueblo, de los
// partidos y de otras pantallas se descarga al usarlo, y en cada publicación sus archivos cambian de nombre. Con la página
// abierta desde antes de publicar (o guardada en la memoria del iPhone), al entrar en un pueblo pedía el archivo de antes,
// que ya no está, y el juego volvía al menú con un error. Ahora, si falla así, se carga la versión nueva y se entra en el
// mismo sitio, una sola vez por minuto (por si el fallo fuese otro y no se arreglase recargando).
const FALLO_MODULO = /dynamically imported module|Importing a module script failed|error loading dynamically imported|Unable to preload CSS|Failed to fetch dynamically/i;
/** ¿El error es de una parte del juego que no se ha podido descargar? */
export const falloDeModulo = (e) => FALLO_MODULO.test(String(e?.message || e || ''));
/** Recarga la versión publicada y vuelve a `volver` (un pueblo, «pueblo|pelota») al arrancar. Devuelve false si ya se intentó hace poco */
export function recargaPorModulo(volver = '') {
  if (!puedeRecargarSola()) return false;
  try {
    const antes = +sessionStorage.getItem(clave('recarga-modulo')) || 0;
    if (Date.now() - antes < 60000) return false;
    sessionStorage.setItem(clave('recarga-modulo'), String(Date.now()));
    if (volver) sessionStorage.setItem(clave('volver'), volver);
  } catch (e) { return false; }
  apuntaRecarga('falta una parte del juego'); location.replace(paginaNueva());
  return true;
}
// (lo mismo para lo que se descarga en el menú: Vite avisa con este evento cuando no llega una parte)
// (EN HERRI PILOTA, NUNCA EN MITAD DE UN PARTIDO NI DE UN CAMPEONATO, NI POR ALGO QUE NADIE HA PEDIDO —28 dic 2026, noche; el autor: «al jugar la final, al empezar a jugar
// el circuito y empezar la final, se ha reiniciado solo»—. El aviso de Vite no dice quién esperaba esa parte, y la página se recargaba igual por una que se estaba bajando
// por adelantado, sin que hiciera falta, que por la que se acababa de tocar: con una versión recién publicada, o con la red del móvil un momento caída, el juego volvía a
// empezar con la final a medias. Ahora solo se recarga desde la portada y desde el menú de pelota —game.enMenu, game/townDeportes.js—, que es donde no hay nada que perder)
let adelantando = 0;
/** Baja por adelantado estas partes del juego (funciones que las piden). Si alguna no llega, no pasa nada: se pedirá cuando haga falta */
export const adelanta = async (piezas) => { adelantando++; try { for (const f of piezas) await f().catch(() => {}); } finally { adelantando--; } };
const jugandoPelota = () => { const G = window.__game; return (!!window.__PILOTA__ || /[?&]app=pilota\b/.test(location.search)) && (adelantando > 0 || !!(G?.pelotaMatch || G?.pelotaLoading) || !!(G?.sportMode && !G.enMenu && !document.getElementById('hp-inicio'))); };
if (typeof window !== 'undefined') addEventListener('vite:preloadError', (e) => { if (jugandoPelota()) { window.__informeEvento?.('una parte del juego no ha llegado: se sigue jugando'); return; } if (recargaPorModulo()) e.preventDefault?.(); });
