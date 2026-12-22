// LA APP DE LAS TIENDAS (App Store y Google Play; tiendas/LEEME.md): lo que hace el juego cuando va dentro de la envoltura
// nativa (Capacitor) y no en el navegador. Solo se carga en la versión de las tiendas (TIENDA=1 npx vite build, __TIENDA__)
// y solo hace algo con window.Capacitor, que pone la app. Habla con los complementos nativos por el puente de Capacitor
// (Capacitor.nativePromise / nativeCallback), sin meter su librería en el juego:
//  · al salir de la app (botón de inicio, una llamada): el partido se pone en pausa y el sonido se calla; al volver, el
//    sonido sigue y el partido espera en la pausa (en Android, si no, la música y los comentaristas seguían sonando fuera)
//  · el botón «atrás» de Android: lo mismo que Esc en el juego (cierra la ventana abierta, abre o cierra la pausa, vuelve
//    del menú); en la portada, deja la app en segundo plano, como las demás apps
//  · la vibración de los golpes (navigator.vibrate, pelota/match.js y pelota/hud.js): con el motor de vibración del
//    móvil (Haptics), que en el iPhone no tiene navigator.vibrate
//  · la pantalla, siempre encendida mientras se juega (KeepAwake), y sin la barra de estado (StatusBar)
const C = typeof window !== 'undefined' ? window.Capacitor : null;
const llama = (plugin, metodo, o = {}) => { try { return C.nativePromise(plugin, metodo, o).catch(() => null); } catch (e) { return Promise.resolve(null); } };
const escucha = (plugin, evento, fn) => { try { C.nativeCallback(plugin, 'addListener', { eventName: evento }, fn); } catch (e) { /* sin ese complemento */ } };

// (los sonidos que hay que callar: los AudioContext que se crean y los <audio> que suenan, también los que no están en la
// página —new Audio() de la música, src/audio/pistas.js—)
const contextos = new Set(), medios = new Set();
function vigilaSonido() {
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const AC = window[k]; if (!AC || AC.__app) continue;
    const Envuelto = class extends AC { constructor(...a) { super(...a); contextos.add(this); } };
    Envuelto.__app = true; window[k] = Envuelto;
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { medios.add(this); return play.apply(this, a); };
}
const todosLosContextos = () => { const s = new Set(contextos); for (const c of [window.__sonido?.ctx, window.__sound?.ctx]) if (c) s.add(c); return [...s].filter(c => c.state !== 'closed'); };
let callados = [];
function calla() {
  for (const c of todosLosContextos()) try { c.suspend(); } catch (e) { /* ya parado */ }
  callados = [...medios].filter(m => !m.paused && !m.ended); for (const m of callados) try { m.pause(); } catch (e) { /* nada */ }
}
function suena() {
  for (const c of todosLosContextos()) try { c.resume(); } catch (e) { /* sigue parado hasta el próximo toque */ }
  for (const m of callados) try { m.play().catch(() => { }); } catch (e) { /* nada */ }
  callados = [];
}

// (el partido en pausa, con su menú, como al pulsar la pausa: no si ya está, ni en el final o mientras habla el botillero)
function pausaPartido() {
  try {
    const Ma = window.__game?.pelotaMatch, h = Ma?.hud;
    if (!h?.abreMenu || Ma.finalOn || Ma.charlaOn || h.panelEl || h.menuEl?.classList.contains('on')) return;
    h.abreMenu(true);
  } catch (e) { /* sin partido */ }
}
const tecla = (key) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { key, code: key, bubbles: true, cancelable: true })); };
function atras() {
  const portada = document.getElementById('hp-inicio');
  if (portada && !portada.classList.contains('sale') && !document.querySelector('.lg-root:not(.out) .pz-x, #dialog')) { llama('App', 'minimizeApp'); return; }
  tecla('Escape');
}

export function arranca() {
  if (!C?.isNativePlatform?.()) return;
  document.documentElement.classList.add('app-nativa');
  vigilaSonido();
  escucha('App', 'appStateChange', (r) => { if (r && r.isActive === false) { pausaPartido(); calla(); } else if (r && r.isActive) suena(); });
  if (C.getPlatform?.() === 'android') escucha('App', 'backButton', () => atras());
  // (la vibración: corta, un toque ligero; más larga, uno medio)
  try {
    const vibra = (p) => { const ms = Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : +p || 0; if (ms <= 0) return true; llama('Haptics', 'impact', { style: ms < 15 ? 'LIGHT' : 'MEDIUM' }); return true; };
    Object.defineProperty(navigator, 'vibrate', { value: vibra, configurable: true, writable: true });
  } catch (e) { /* sin vibración */ }
  // (COMPARTIR en Android —22 dic 2026—: el navegador de dentro de la app no tiene el menú de compartir del móvil. La imagen se deja en la carpeta
  // de paso de la app —Filesystem, CACHE— y se abre el menú de siempre —Share—, con WhatsApp, Instagram y lo que haya. En el iPhone ya lo trae)
  if (!navigator.canShare) try {
    const b64 = (f) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = mal; r.readAsDataURL(f); });
    const share = async ({ files = [], text = '', title = '', url = '' } = {}) => { const uris = [];
      for (const f of files) { const r = await C.nativePromise('Filesystem', 'writeFile', { path: f.name, data: await b64(f), directory: 'CACHE' }); if (r?.uri) uris.push(r.uri); }
      try { await C.nativePromise('Share', 'share', { text, title, ...(url ? { url } : {}), ...(uris.length ? { files: uris } : {}) }); } catch (e) { throw Object.assign(new Error('compartir'), { name: /cancel/i.test(String(e?.message || e)) ? 'AbortError' : 'Error' }); } };
    for (const [k, v] of [['canShare', (d) => !!(d && (d.files?.length || d.text || d.url))], ['share', share]]) Object.defineProperty(navigator, k, { value: v, configurable: true, writable: true });
  } catch (e) { /* sin compartir */ }
  llama('KeepAwake', 'keepAwake');
  llama('StatusBar', 'hide');
  llama('SplashScreen', 'hide', { fadeOutDuration: 250 });
}
