// El móvil como mando, como en los juegos de Netflix: el ordenador enseña un código QR y un código de cinco letras; el
// móvil abre la página del mando (public/mando/index.html, sin instalar nada, en Android o en iPhone) y, tras el saludo
// (senal.js), los dos hablan directamente por la wifi con WebRTC. El móvil manda la palanca, el giro de cámara y los
// botones; aquí se presentan como un mando estándar (pad.js), así que valen en todo el juego igual que un mando de verdad.
// Al móvil se le cuenta en qué se está (contextos.js) para que enseñe los botones de cada momento: los del pueblo, los de
// la pelota o el fútbol y, en cada minijuego, una copia de sus botones de la pantalla, con un panel táctil para lo demás.
// La sesión sigue abierta al pasar del menú al pueblo y vuelta: el móvil se puede volver a conectar con el mismo código.
import { senal, ICE, SENAL_PRUEBA, SIN_P2P, CAMINOS, nuevoSecreto } from './senal.js';
import { PAD, PAD2, mandoMovil, botonMovil, palancaMovil, vigilaMovil, palanca2, boton2, mando2 } from './pad.js';
import { ctxActual, ctxMovil, misMovil, seguirMision } from './contextos.js';
import { mueve, clic, rueda, pulsar, aLaVista } from './cursor.js';
import { isEU } from '../i18n.js';
import { el } from '../util/html.js';
import { PILOTA } from '../web/pilota.js';
import { clave, claveHerriz, DESDE_HERRIZ } from '../util/clave.js';

const WEB = 'https://jonathanvilches.github.io/MENDIZMENDI-/';
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';   // (sin 0/O ni 1/I/L, que se confunden al escribirlos)
// (secreto: el del QR; fuerte: si el móvil que manda llegó con él o con el código escrito a mano; pide: la oferta de un
// móvil que escribió el código y espera permiso; dejados y vetados: los que se aceptaron o se rechazaron)
// el móvil de siempre: el código y su secreto se guardan en este ordenador (el QR es el mismo cada vez) y, cuando un móvil
// se ha conectado, el juego le espera solo al abrirse, sin abrir el panel: la app «Mando» del móvil se conecta sola.
// «Terminar» lo olvida (el código deja de valer y el próximo será otro)
const GUARDA = DESDE_HERRIZ ? claveHerriz('mando-v1') : clave('mando-v1');   // (desde Herriz Herri, el mismo móvil: no hay que emparejarlo otra vez)
const guardado = () => { try { const g = JSON.parse(localStorage.getItem(GUARDA) || 'null'); return g?.code?.length === 5 && g.secreto ? g : null; } catch (e) { return null; } };
const guardar = (o) => { try { if (o) localStorage.setItem(GUARDA, JSON.stringify(o)); else localStorage.removeItem(GUARDA); } catch (e) { } };
const S = { code: '', secreto: '', of: '', respuesta: null, sig: null, pc: null, dc: null, relevo: false, vivo: 0, estado: 'nada', ctx: '', t: 0, movil: '', fuerte: false, pide: null, dejados: new Set(), vetados: new Set(), ui: null, pill: null, vias: {}, otra: 0 };

const CSS = `
.mnd-ov{position:fixed;inset:0;z-index:30200;display:grid;place-items:center;padding:16px;background:rgba(7,2,15,.72);font-family:'MZ Texto',system-ui,sans-serif;color:#f6f3fc}
.mnd-card{position:relative;width:min(760px,100%);max-height:calc(calc(100dvh / var(--z, 1)) - 32px);overflow:auto;display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px 24px;align-items:center;padding:24px;border-radius:4px;background:linear-gradient(180deg,#31106b,#0c041e);border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.6)}
.mnd-card::before{content:'';position:absolute;left:16px;right:0;top:0;height:3px;background:linear-gradient(90deg,#ff2bd6,#7b2ff7)}
.mnd-card h2{grid-column:1/-1;margin:0;font:400 var(--fs-2xl,32px)/1 'MZ Display','MZ Texto',sans-serif;text-transform:uppercase}
.mnd-card .mnd-lead{grid-column:1/-1;margin:0;color:#cbc2e0;font-size:var(--fs-md,16px)}
.mnd-qr{width:min(240px,calc(62vw / var(--z, 1)));aspect-ratio:1;padding:12px;border-radius:12px;background:#fff;display:grid;place-items:center}
.mnd-qr svg{width:100%;height:100%;display:block}
.mnd-qr.wait{background:rgba(255,255,255,.08)}
.mnd-pasos{margin:0;padding-left:24px;display:grid;gap:8px;font-size:var(--fs-md,16px);line-height:1.4}
.mnd-code{display:inline-block;margin:4px 0 0;padding:4px 12px;border-radius:8px;background:rgba(255,255,255,.1);font:400 var(--fs-2xl,32px)/1.1 'MZ Display','MZ Texto',sans-serif;letter-spacing:.18em;color:#fff}
.mnd-url{display:block;margin-top:4px;color:#ff9bd8;font-weight:800;overflow-wrap:anywhere}
.mnd-est{grid-column:1/-1;display:flex;align-items:center;gap:12px;margin:0;padding:12px 16px;border-radius:8px;background:rgba(255,255,255,.06);font-weight:800}
.mnd-est i{flex:none;width:12px;height:12px;border-radius:50%;background:#f2c230;box-shadow:none}
.mnd-est.ok i{background:#3ee07a;box-shadow:none}.mnd-est.mal i{background:#ff5d5d;box-shadow:none}
.mnd-vias{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:-8px 0 0;color:#cbc2e0;font-size:var(--fs-xs,12px);font-weight:800}
.mnd-vias span{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border-radius:4px;background:rgba(255,255,255,.06)}
.mnd-vias span::before{content:'';width:8px;height:8px;border-radius:50%;background:#f2c230}.mnd-vias .ok::before{background:#3ee07a}.mnd-vias .mal::before{background:#ff5d5d}
.mnd-pide{grid-column:1/-1;display:grid;gap:12px;margin:0;padding:16px;border-radius:8px;background:rgba(242,194,48,.12);border:1px solid rgba(255,255,255,.08)}.mnd-pide[hidden]{display:none}
.mnd-pide p{margin:0;font-weight:800;line-height:1.4}.mnd-pide div{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}
.mnd-pide button{min-height:44px;padding:8px 20px;border-radius:4px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.08);color:#fff;font:800 var(--fs-md,16px) 'MZ Texto',sans-serif;cursor:pointer}.mnd-pide button.go{border:0;background:linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0)}
.mnd-bts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}
.mnd-bts button{min-height:44px;padding:8px 20px;border-radius:4px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.08);color:#fff;font:800 var(--fs-md,16px) 'MZ Texto',sans-serif;cursor:pointer}
.mnd-bts button.go{border:0;background:linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0)}
.mnd-bts a.go{display:inline-flex;align-items:center;min-height:44px;padding:8px 20px;border-radius:4px;background:linear-gradient(100deg,#d0189f,#a51ee0 55%,#6a2ff0);color:#fff;font:800 var(--fs-md,16px) 'MZ Texto',sans-serif;text-decoration:none}
@media (max-width:620px),(orientation:landscape) and (max-height:520px){.mnd-card{grid-template-columns:1fr;justify-items:center;padding:16px}.mnd-qr{width:min(200px,calc(50dvh / var(--z, 1)))}}
/* EL PANEL, MÁS ATRACTIVO (27 dic 2026; el autor: «las de elección de mandos y configuración son poco atractivas»): en Herri Pilota, con su letra; el código, grande
   y con su resplandor; tres pasos con su número en un círculo de color, y los servidores —cosa de técnicos—, recogidos en «Estado de la conexión» */
html.pilota .mnd-ov{-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);--f-display:'PL Titular','MZ Display',system-ui,sans-serif;--f-cond:'PL Rotulo','MZ Cond',system-ui,sans-serif;--f-body:'PL Texto','MZ Texto',system-ui,sans-serif;font-family:var(--f-body)}
/* (la pregunta «¿Juegas con el móvil de mando?» sale sobre la portada: con el velo de siempre, sus letras se cruzaban con el título de detrás; aquí, casi opaco) */
html.pilota:root body:not(#sc#sc) .mnd-ov.mnd-of{background:rgba(8,3,20,.965) !important}
.mnd-card{width:min(880px,100%);gap:14px 34px}
.mnd-card h2{font:400 clamp(30px,6.4vh,46px)/1 var(--f-display,'MZ Display'),'MZ Texto',sans-serif;letter-spacing:.01em}
.mnd-card .mnd-lead{color:#e9defc;font-size:17px}
.mnd-dos{grid-column:1/-1;margin:-6px 0 0;color:#ffd36a;font:800 16px/1.3 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.04em}.mnd-dos[hidden]{display:none}
.mnd-qr{border-radius:20px;box-shadow:0 0 0 5px rgba(255,255,255,.16),0 18px 50px rgba(176,40,236,.55)}
.mnd-qr.wait{box-shadow:none}
.mnd-pasos{list-style:none;padding:0;gap:clamp(10px,2.4vh,20px);counter-reset:mnd}
.mnd-pasos li{counter-increment:mnd;position:relative;display:grid;gap:3px;justify-items:start;align-content:center;min-height:44px;padding-left:58px}
.mnd-pasos li::before{content:counter(mnd);position:absolute;left:0;top:0;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#d0189f,#6a2ff0);box-shadow:0 6px 16px rgba(176,40,236,.4);color:#fff;font:400 25px/1 var(--f-display,'MZ Display'),sans-serif}
.mnd-pasos b{font:800 clamp(18px,3.2vh,22px)/1.15 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#fff}
.mnd-pasos li > span:not(.mnd-code){color:#e9defc;font-size:15px;line-height:1.35}
.mnd-url{display:inline;margin:0}
.mnd-code{margin:4px 0 0;padding:6px 16px;border-radius:12px;background:rgba(255,255,255,.14);font:400 clamp(30px,6vh,40px)/1.05 var(--f-display,'MZ Display'),'MZ Texto',sans-serif}
.mnd-est{padding:0;border-radius:0;background:none;font:800 18px/1.25 var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.03em}
.mnd-est i{width:14px;height:14px}.mnd-est.ok{color:#8ff0c0}.mnd-est.mal{color:#ffb3b3}
@media (prefers-reduced-motion:no-preference){.mnd-est:not(.ok):not(.mal) i{animation:mnd-late 1.3s ease-in-out infinite}@keyframes mnd-late{0%,100%{opacity:1}50%{opacity:.3}}}
.mnd-det{grid-column:1/-1;color:#d9cdf5;font-size:13px}
.mnd-det summary{display:inline-flex;align-items:center;gap:6px;min-height:32px;cursor:pointer;font-weight:700;list-style:none}.mnd-det summary::-webkit-details-marker{display:none}.mnd-det summary::before{content:'▸';transition:transform .15s}.mnd-det[open] summary::before{transform:rotate(90deg)}
.mnd-det .mnd-vias{margin:6px 0 0}
.mnd-bts button,.mnd-bts a.go,.mnd-pide button{border-radius:12px;font-family:var(--f-cond,'MZ Texto'),sans-serif;letter-spacing:.05em;text-transform:uppercase}
@media (orientation:landscape) and (max-height:520px) and (min-width:621px){.mnd-card{grid-template-columns:auto minmax(0,1fr);justify-items:stretch;gap:8px 20px}.mnd-qr{width:min(170px,calc(46dvh / var(--z, 1)))}
  .mnd-card h2{font-size:26px}.mnd-card .mnd-lead{display:none}.mnd-pasos{gap:8px}.mnd-pasos li{padding-left:46px;min-height:36px}.mnd-pasos li::before{width:36px;height:36px;font-size:20px}.mnd-pasos b{font-size:17px}.mnd-pasos li > span:not(.mnd-code){font-size:13px}.mnd-code{font-size:26px;padding:4px 12px}.mnd-est{font-size:16px}}
.mnd-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:9400;display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.08);background:rgba(20,8,40,.82);color:#fff;font:800 var(--fs-sm,14px) 'MZ Texto',sans-serif;cursor:pointer;opacity:.75}
.mnd-of .mnd-card{width:min(600px,100%);grid-template-columns:auto minmax(0,1fr);gap:16px 20px}
.mnd-of-ico{width:72px;height:72px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);color:#ff9bd8}
.mnd-of-tx{display:grid;gap:8px;min-width:0}
.mnd-of-tx small{color:#ff9bd8;font:800 var(--fs-xs,12px)/1 'MZ Texto',sans-serif;letter-spacing:.14em;text-transform:uppercase}
.mnd-of .mnd-card h2{grid-column:auto;font-size:var(--fs-xl,26px);text-wrap:balance}
.mnd-of .mnd-card .mnd-lead{grid-column:auto;line-height:1.45}
.mnd-of .mnd-bts{align-items:center}
.mnd-of .mnd-bts button.mnd-nunca{margin-right:auto;padding:8px 4px;border:0;background:none;color:#cbc2e0;font:700 var(--fs-sm,14px)/1.2 'MZ Texto',sans-serif;letter-spacing:0;text-transform:none;text-decoration:underline;text-underline-offset:3px}
.mnd-of-ico svg{width:44px;height:44px;display:block}
@media (max-width:520px){.mnd-of .mnd-card{grid-template-columns:1fr;justify-items:start}.mnd-of .mnd-bts button.mnd-nunca{order:3;margin:0}}
.mnd-pill[hidden]{display:none}.mnd-pill:hover{opacity:1}.mnd-pill i{width:10px;height:10px;border-radius:50%;background:#f2c230}.mnd-pill.ok i{background:#3ee07a}
`;
let cssOn = false;
const css = () => { if (cssOn) return; cssOn = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };

/** La dirección de la página del mando: la de esta misma web si se juega en ella; si no (el archivo único, el artefacto),
 *  la web publicada. */
function urlMando() {
  const q = new URLSearchParams(location.search);
  const base = q.get('mandoweb') || (/^https?:$/.test(location.protocol) && !/claude|usercontent/.test(location.hostname) ? new URL('./', document.baseURI).href : WEB);   // (con baseURI: Herri Pilota, en herri-pilota/, lleva <base href="../"> y el mando está en mando/, al lado del juego; con location.href el QR llevaba a herri-pilota/mando/, que no existe)
  const par = [PILOTA && 'j=pilota', SENAL_PRUEBA].filter(Boolean).join('&');   // (j: el juego que manda, para que la página lleve su nombre)
  return `${base}mando/index.html${par ? '?' + par : ''}#${S.code}.${S.secreto}`;   // (con index.html: el servidor de pruebas, sin él, da la portada del juego; detrás del «#», que no va a ningún servidor, el secreto)
}

// ---------- la conexión ----------
async function empezar() {
  if (S.sig || S.estado === 'prep') return;
  S.estado = 'prep'; clearTimeout(S.otra);
  const g = guardado(); if (!S.code && g) { S.code = g.code; S.secreto = g.secreto; }
  for (let n = 0; n < 4 && !S.sig; n++) {
    // (el QR sale ya; al volver a probar se queda el mismo código, que puede estar ya en el móvil: solo cambia si está cogido)
    if (!S.code || n) { S.code = [...crypto.getRandomValues(new Uint32Array(5))].map(x => LETRAS[x % LETRAS.length]).join(''); S.secreto = nuevoSecreto(); }
    pinta();
    try { S.sig = await senal('hzh-' + S.code, recibe, (v) => { S.vias = v; pinta(); }, S.secreto); }
    catch (e) { if (e.message !== 'ID-TAKEN') break; }   // (nombre cogido: otro código)
  }
  if (S.sig) guardar({ code: S.code, secreto: S.secreto, emparejado: !!(g && g.code === S.code && g.emparejado) });
  S.estado = S.sig ? 'espera' : 'mal'; pinta(); if (!S.sig) otraVez();
}
/** Al abrir el juego: si un móvil se conectó otra vez, se le espera ya, sin abrir el panel. */
export function esperarMovil() { if (guardado()?.emparejado && !S.sig && !(typeof __AF__ !== 'undefined' && __AF__)) { S.auto = true; empezar(); } }
// (sin ningún camino: se vuelve a probar solo cada 5 s, con el mismo código, mientras el panel siga abierto o se espere al
// móvil de siempre)
function otraVez() { clearTimeout(S.otra); S.otra = setTimeout(() => { if ((S.ui || S.auto) && !S.sig) empezar(); }, 5000); }
function cerrarPc() { try { S.dc?.close(); } catch (e) { } try { S.pc?.close(); } catch (e) { } S.dc = S.pc = null; S.relevo = false; mandoMovil(false); sueltaCopia(); }
// EL SEGUNDO MÓVIL —27 dic 2026, el uno contra uno; el autor, 24 dic: «que puedas conectar varios mandos móviles y poder jugar uno contra otro»—. Con S.dos
// encendido (lo pide la sala del uno contra uno: segundoMando), un móvil que llama con el mismo código mientras el primero sigue conectado no le quita el sitio:
// se queda de SEGUNDO JUGADOR, con su propia conexión (S2). Lee el mismo QR; nada cambia en la página del mando. Lo que manda va aparte —pad.js, PAD2: no pulsa
// las teclas del primero—: la palanca y los botones del partido; su «Menú» sí es el de todos. Y se le cuenta el mismo momento que al primero (envia).
const S2 = { movil: '', fuerte: false, of: '', respuesta: null, pc: null, dc: null, relevo: false, vivo: 0, ok: false, aviso: null };
const ultimo2 = new Map();
function cierra2() { try { S2.dc?.close(); } catch (e) { } try { S2.pc?.close(); } catch (e) { } const estaba = S2.ok; S2.dc = S2.pc = null; S2.relevo = false; S2.ok = false; S2.movil = ''; S2.of = ''; S2.respuesta = null; ultimo2.clear(); mando2(false); if (estaba) S2.aviso?.(false); }
// (LO QUE EL MÓVIL TIENE QUE ENSEÑAR, SEGURO —28 dic 2026; prueba-salto—: si la conexión directa tarda más de 0,7 s, el móvil empieza por el relevo y salta a la directa al
// abrirse. Lo que iba por el relevo en ese momento, él ya no lo lee, y aquí constaba como enviado: se quedaba conectado y sin un solo botón hasta que cambiara la pantalla. Al
// abrirse la directa se le saluda y se le dice todo otra vez; y a cada señal suya, cada 2 s, se le contesta con sus botones: si algo se pierde, se arregla solo. Al móvil, lo
// que ya tiene no le cambia nada)
const hola = () => ({ t: 'hola', lang: isEU() ? 'eu' : 'es', rapido: true, juego: PILOTA ? 'pilota' : 'herriz' });
function listo2() { S2.ok = S2.tuvo = true; mando2(true); envia2(hola()); S.ctx = S.mis = ''; S2.aviso?.(true); pinta(); const u = S.ui; setTimeout(() => { if (u && S.ui === u && S.estado === 'ok' && S2.ok && !S.pide) cierraPanel(); }, 1600); }
const envia2 = (m) => { if (S2.dc?.readyState === 'open') S2.dc.send(JSON.stringify(m)); else if (S2.relevo && S2.movil) S.sig?.send(S2.movil, 'DATA', m, S2.fuerte); };
function usa2(m) {
  const n = (v) => Math.max(-1, Math.min(1, +v || 0));
  if ((m.t === 'ej' || m.t === 'bt') && typeof m.s === 'number') { const k = m.t === 'ej' ? 'ej' : 'bt' + m.i; if (m.s <= (ultimo2.get(k) ?? -1)) return; ultimo2.set(k, m.s); }
  if (m.t === 'ej') palanca2(n(m.x), n(m.y));
  else if (m.t === 'bt') { if (+m.i === 9) botonMovil(9, !!m.d); else boton2(+m.i, !!m.d); }
  // (en las ventanas —el final del partido, el menú—, los botones que copia su móvil valen como los del primero: se veían y no hacían nada)
  else if (m.t === 'esp') { const k = 'esp' + m.n; if (typeof m.s === 'number') { if (m.s <= (ultimo2.get(k) ?? -1)) return; ultimo2.set(k, m.s); } usa({ ...m, s: undefined }); }
  else if (m.t === 'cur' || m.t === 'clic' || m.t === 'rueda') usa(m);
  else if (m.t === 'ping') { envia2({ t: 'pong', n: m.n }); envia2({ t: 'eco', n: performance.now() }); if (S.ctx && S.dice2) envia2(S.dice2); }
  else if (m.t === 'eco' && typeof m.n === 'number') { const l = (performance.now() - m.n) / 2000; if (l >= 0 && l < 1) PAD2.lat += (Math.min(0.3, l) - PAD2.lat) * 0.3; }
}
async function oferta2(m, of) {
  if (of && of === S2.of && m.src === S2.movil) { if (S2.respuesta) S.sig?.send(m.src, 'ANSWER', S2.respuesta, m.fuerte); return; }
  cierra2(); S2.of = of; S2.movil = m.src; S2.fuerte = m.fuerte;
  const pc = S2.pc = new RTCPeerConnection({ iceServers: ICE, ...(SIN_P2P ? { iceTransportPolicy: 'relay' } : {}) }); let dicho = false;
  pc.onicecandidate = (e) => { if (e.candidate && dicho) S.sig?.send(m.src, 'CANDIDATE', { candidate: e.candidate.toJSON() }, m.fuerte); };
  pc.onconnectionstatechange = () => { if (pc === S2.pc && !S2.relevo && ['failed', 'closed', 'disconnected'].includes(pc.connectionState)) cierra2(); };
  pc.ondatachannel = (e) => { const dc = e.channel; if (dc.label === 'rapido') { dc.onmessage = (ev) => { let q; try { q = JSON.parse(ev.data); } catch (er) { return; } if (q?.t === 'ej') usa2(q); }; return; }
    S2.dc = dc; dc.onopen = () => { const ya = S2.relevo; S2.relevo = false; if (!ya) listo2(); else { envia2(hola()); S.ctx = ''; } }; dc.onclose = () => { if (dc === S2.dc && !S2.relevo) cierra2(); }; dc.onmessage = (ev) => { let q; try { q = JSON.parse(ev.data); } catch (er) { return; } usa2(q); }; };
  await pc.setRemoteDescription(m.payload.sdp);
  for (const k of antes.get(m.src) || []) if (k.fuerte === m.fuerte) { try { await pc.addIceCandidate(k.payload.candidate); } catch (e) { } }
  antes.delete(m.src);
  const a = await pc.createAnswer(); await pc.setLocalDescription(a); await rutas(pc, 800); if (pc !== S2.pc) return;
  S2.respuesta = { sdp: pc.localDescription.toJSON() }; S.sig?.send(m.src, 'ANSWER', S2.respuesta, m.fuerte); dicho = true;
}
/** La sala del uno contra uno pide (o deja de pedir) un segundo móvil. aviso(): cada vez que entra o se va un móvil. */
// (DOS COSAS DISTINTAS —auditoría del 27 dic 2026—: S.enDos, que se está en el uno contra uno —lo que dice el panel y de quién es cada móvil—, y S.dos, que otro móvil
// que llega con el primero dentro es el segundo. Al salir se acaba lo primero y sigue lo segundo: si se le cerrara la puerta, su página, que vuelve a llamar sola, le
// quitaría el sitio al primero. Antes, al acabar, el panel seguía pidiendo «el segundo móvil», y si el primero se cortaba y volvía, dejaba de mover al pelotari)
export function segundoMando(on, aviso = null) { S.enDos = !!on; if (on) S.dos = true; S2.aviso = on ? aviso : null; if (!on) rolDos(false); S.ctx = ''; }
/** CON UN SOLO MÓVIL, ES EL DEL SEGUNDO JUGADOR: si el primero juega en el aparato —teclado, pantalla o su mando de cable—, el móvil que haya (el primero
 *  que se conecta) mueve al segundo. Solo mientras dura el partido del uno contra uno: al acabar, vuelve a ser el mando de siempre. */
export function rolDos(on) { S.rol2 = !!on; if (S.rol2 && S.estado === 'ok') { mandoMovil(false); mando2(true); } else if (!S.rol2) { if (!S2.ok) mando2(false); if (S.estado === 'ok') mandoMovil(true); } }
/** ¿Tiene ya su mando el segundo jugador? */
/** El uno contra uno, en marcha: los nombres de los dos, para que cada móvil enseñe el suyo (sin nombres, se acaba). */
export function nombresDos(uno = '', dos = '') { S.dosN = uno || dos ? [uno, dos] : null; S.ctx = ''; }
/** Un móvil que hacía de mando y se ha cortado: 0, ninguno; 1, el del primero; 2, el del segundo. */
PAD.falta = () => (S.tuvo && S.estado !== 'ok' ? (S.rol2 ? 2 : 1) : S.enDos && !S.rol2 && S2.tuvo && !S2.ok ? 2 : 0);
/** El partido, parado: enseña el código diciendo de quién es el móvil que falta. Cumple con true si vuelve y con false si se cierra a mano. */
PAD.espera = (nombre = '') => new Promise((res) => { S.falta = nombre || '-'; abrirMando(); const o = S.ui, v = setInterval(() => { if (S.ui === o) { if (!PAD.falta()) cierraPanel(); return; } clearInterval(v); S.falta = ''; res(!PAD.falta()); }, 400); });
export const dosListo = () => PAD2.on && (S2.ok || (!!S.rol2 && S.estado === 'ok') || !!globalThis.__dosPrueba);
/** ¿Cuántos móviles hacen de mando ahora? (0, 1 o 2) */
export const mandosConectados = () => (S.estado === 'ok' ? 1 : 0) + (S2.ok ? 1 : 0);
// (para las pruebas, sin móvil de verdad: lo que mandaría el segundo, tal cual —tools/prueba-dos.mjs—)
globalThis.__mando2 = (m) => { if (!PAD2.on) { globalThis.__dosPrueba = true; mando2(true); S2.aviso?.(true); } usa2(m); };
/** Lo que llega por el servidor de saludo: la oferta del móvil y sus rutas de red. */
async function recibe(m) {
  // (el mando por el saludo, cuando no han podido hablar directamente: el móvil lo pide mandando por aquí)
  if (m.type === 'DATA') {
    if (S2.movil && m.src === S2.movil && m.fuerte === S2.fuerte && m.payload) { S2.vivo = performance.now(); if (!S2.relevo && S2.dc?.readyState !== 'open') { S2.relevo = true; listo2(); } usa2(m.payload); return; }   // (el segundo jugador, por el saludo)
    if (m.src !== S.movil || m.fuerte !== S.fuerte || !m.payload) return;   // (solo el móvil aceptado, con su misma clave)
    S.vivo = performance.now();
    if (!S.relevo && S.dc?.readyState !== 'open') { S.relevo = true; listo(); }
    usa(m.payload); return;
  }
  if (m.type === 'OFFER' && m.payload?.sdp) {
    // (quien escribió el código a mano, con permiso: se pregunta en el panel; con el QR se entra directamente)
    if (!m.fuerte && !S.dejados.has(m.src)) { if (!S.vetados.has(m.src)) { S.pide = m; if (!S.ui) abrirMando(); else pinta(); } return; }
    // (la misma oferta, repetida porque la respuesta no le ha llegado al móvil, por ejemplo si el camino por el que iba se
    // cayó: se le vuelve a mandar la respuesta, sin empezar de nuevo)
    const of = m.payload.of || m.payload.k;
    if (of && of === S.of && m.src === S.movil) { if (S.respuesta) S.sig?.send(m.src, 'ANSWER', S.respuesta, m.fuerte); return; }
    if (S.dos && S.estado === 'ok' && S.movil && m.src !== S.movil) { await oferta2(m, of); return; }   // (en el uno contra uno, el que llega con el primero dentro es el segundo jugador)
    cerrarPc();   // (un móvil nuevo, o el mismo que vuelve: se queda el último)
    S.of = of; S.respuesta = null; S.movil = m.src; S.fuerte = m.fuerte; if (S.estado !== 'ok') { S.estado = 'llama'; pinta(); }
    const pc = S.pc = new RTCPeerConnection({ iceServers: ICE, ...(SIN_P2P ? { iceTransportPolicy: 'relay' } : {}) }); let dicho = false;
    pc.onicecandidate = (e) => { if (e.candidate && dicho) S.sig?.send(m.src, 'CANDIDATE', { candidate: e.candidate.toJSON() }, m.fuerte); };   // (las que lleguen tarde)
    pc.onconnectionstatechange = () => { if (pc === S.pc && !S.relevo && ['failed', 'closed', 'disconnected'].includes(pc.connectionState)) caido(); };
    pc.ondatachannel = (e) => { if (e.channel.label === 'rapido') rapido(e.channel); else abre(e.channel); };
    await pc.setRemoteDescription(m.payload.sdp);
    for (const c of antes.get(m.src) || []) if (c.fuerte === m.fuerte) { try { await pc.addIceCandidate(c.payload.candidate); } catch (e) { } }
    antes.delete(m.src);
    const a = await pc.createAnswer(); await pc.setLocalDescription(a);
    await rutas(pc, 800);   // (la respuesta, con las rutas de red que haya dentro; las que salgan después van sueltas)
    if (pc !== S.pc) return;
    S.respuesta = { sdp: pc.localDescription.toJSON() }; S.sig?.send(m.src, 'ANSWER', S.respuesta, m.fuerte); dicho = true;
  } else if (m.type === 'CANDIDATE' && m.payload?.candidate) {
    if (m.src === S.movil && m.fuerte === S.fuerte && S.pc) { try { await S.pc.addIceCandidate(m.payload.candidate); } catch (e) { } }
    else if (S2.movil && m.src === S2.movil && m.fuerte === S2.fuerte && S2.pc) { try { await S2.pc.addIceCandidate(m.payload.candidate); } catch (e) { } }
    else if (!S.vetados.has(m.src)) { let a = antes.get(m.src); if (!a) { a = []; antes.set(m.src, a); if (antes.size > 8) antes.delete(antes.keys().next().value); } if (a.length < 40) a.push(m); }
  }
}
// (las rutas de red de un móvil que llegan antes que su oferta, por un camino más rápido, o mientras se le pide permiso)
const antes = new Map();
// (espera a tener las rutas de red: todas, o alguna de fuera de casa, o como mucho ms)
const rutas = (pc, ms) => new Promise((ok) => {
  const ya = () => pc.iceGatheringState === 'complete' || / typ (srflx|relay) /.test(pc.localDescription?.sdp || '');
  if (ya()) return ok();
  const fin = () => { clearTimeout(t); pc.removeEventListener('icecandidate', mira); pc.removeEventListener('icegatheringstatechange', mira); ok(); };
  const mira = () => { if (ya()) fin(); }, t = setTimeout(fin, ms);
  pc.addEventListener('icecandidate', mira); pc.addEventListener('icegatheringstatechange', mira);
});
function caido() { if (S.estado !== 'ok') return; cerrarPc(); S.estado = S.sig ? 'caido' : 'mal'; pinta(); if (!S.sig) otraVez(); }
function abre(dc) {
  S.dc = dc;
  dc.onopen = () => { const ya = S.relevo; S.relevo = false; if (!ya) listo(); else { envia(hola()); S.ctx = S.mis = ''; pareja(); pinta(); } };   // (si ya iba por el saludo, sigue por aquí, más rápido)
  dc.onclose = () => { if (dc === S.dc && !S.relevo) caido(); };
  dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } usa(m); };
}
// el canal rápido del móvil: la palanca, la cámara y la flecha, sin orden ni reenvíos. Por el canal de siempre, si un
// mensaje se perdía por la wifi, los siguientes esperaban a que se reenviara (un cuarto de segundo o más) y el jugador
// andaba a tirones. Aquí, uno perdido no frena a los demás: vale el más nuevo, por su número (nuevo)
const RAPIDO = new Set(['ej', 'mira', 'cur', 'rueda']);
function rapido(dc) { dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (RAPIDO.has(m?.t)) usa(m); }; }
// conectado: el panel lo dice, el móvil recibe el idioma y sus botones, y el panel se cierra solo (y sabe que puede abrir
// el canal rápido: uno de antes no lo conoce). Solo el que estaba abierto al conectar: uno abierto después, para olvidar
// el móvil, se queda
function listo() { S.estado = 'ok'; S.tuvo = true; S.ctx = S.mis = ''; ultimo.clear(); if (S.rol2) mando2(true); else mandoMovil(true); S2.aviso?.(true); envia(hola());
  guardar({ code: S.code, secreto: S.secreto, emparejado: true }); pareja(); pinta(); const u = S.ui; setTimeout(() => { if (u && S.ui === u && S.estado === 'ok' && !S.pide && !(S.enDos && !S.rol2 && !S2.ok)) cierraPanel(); }, 1600); }
// (el móvil se queda con este ordenador: el código y su secreto, solo por la conexión directa, que va cifrada de punta a
// punta; si entró con el código a mano, la próxima vez entra directamente, sin pedir permiso)
function pareja() { if (S.dc?.readyState === 'open') S.dc.send(JSON.stringify({ t: 'pareja', code: S.code, secreto: S.secreto })); }
const envia = (m) => { if (S.dc?.readyState === 'open') S.dc.send(JSON.stringify(m)); else if (S.relevo && S.movil) S.sig?.send(S.movil, 'DATA', m, S.fuerte); };
// (por el saludo no hay aviso de corte: si el móvil no dice nada en 8 s —manda señal cada 2—, se ha ido)
setInterval(() => { if (S.relevo && S.estado === 'ok' && performance.now() - S.vivo > 8000) caido(); if (S2.relevo && S2.ok && performance.now() - S2.vivo > 8000) cierra2(); }, 2000);
/** Lo que manda el móvil: la palanca, el giro de cámara, los botones del mando, los botones copiados de la pantalla y el
 *  panel táctil (mover la flecha, tocar y desplazar con dos dedos). */
// (los botones de la copia que el móvil tiene apretados: el botón de verdad y la última vez que el móvil dijo que seguía.
// Si el móvil repite y deja de decirlo 1,5 s, el «soltar» se ha perdido y se suelta aquí; y al cortarse, también)
const apretados = new Map();
let repite = false;
function sueltaEsp(n) { const a = apretados.get(n); apretados.delete(n); if (a) pulsar(a.b, false); }
function sueltaCopia() { for (const n of [...apretados.keys()]) sueltaEsp(n); repite = false; }
setInterval(() => { if (!repite) return; const t = performance.now(); for (const [n, a] of apretados) if (t - a.t > 1500) sueltaEsp(n); }, 500);
// (por el saludo, lo del móvil puede llegar desordenado: va por dos caminos, cada uno a su paso. De la palanca y de cada
// botón vale solo lo más nuevo, por su número; si no, un «pulsado» que llegaba después de su «soltar» lo dejaba pulsado)
const ultimo = new Map();
function nuevo(m) {
  if (typeof m.s !== 'number') return true;   // (un móvil de antes no los numera)
  // (y el que numera también repite lo que mantiene: se vigila aunque su «repite» se quedara en una conexión anterior)
  if (!repite) { vigilaMovil(true); repite = true; }
  const k = m.t === 'ej' ? 'ej' : m.t + (m.t === 'bt' ? m.i : m.n);
  if (m.s <= (ultimo.get(k) ?? -1)) return false;
  ultimo.set(k, m.s); return true;
}
function usa(m) {
  const n = (v, a = 1) => Math.max(-a, Math.min(a, +v || 0));
  if ((m.t === 'ej' || m.t === 'bt' || m.t === 'esp') && !nuevo(m)) return;
  if (S.rol2 && (m.t === 'ej' || m.t === 'bt')) { usa2({ ...m, s: undefined }); return; }   // (uno contra uno con un solo móvil: es el del segundo jugador; rolDos)
  if (m.t === 'ej') palancaMovil(n(m.x), n(m.y));
  else if (m.t === 'repite') { vigilaMovil(true); repite = true; }   // (el móvil repite lo que mantiene pulsado: lo que no se repita, se suelta)
  else if (m.t === 'mira') { PAD.mx += n(m.dx, 400) * 2; PAD.my += n(m.dy, 400) * 2; }   // (Input lo reparte en varios fotogramas)
  else if (m.t === 'bt') botonMovil(+m.i, !!m.d);
  else if (m.t === 'esp') {   // (el botón n de la copia: se apoya y se levanta el dedo sobre el botón de verdad)
    if (!m.d) sueltaEsp(m.n);
    else {   // (la repetición de uno que ya está apretado solo dice que sigue)
      // (EL BOTÓN QUE SE VE EN EL MÓVIL, NO EL QUE OCUPE AHORA SU NÚMERO —auditoría del 27 dic 2026—: si en la pantalla salía uno nuevo justo antes del toque —«Compartir»,
      // que tarda un segundo en el final del partido—, los números se corrían y «Revancha» pulsaba «Compartir». El móvil dice también su nombre: k)
      const E = ctxActual().esp, es = (x) => x && (m.k == null || (x.r || x.t) === m.k) && (m.g == null || (x.g || '') === m.g), q = es(E[m.n]) ? E[m.n] : E.find(es), b = q?.el, a = apretados.get(m.n);
      if (PILOTA && b && !(a && a.b === b)) aLaVista(b);
      if (q?.haz) { if (!a) { apretados.set(m.n, { b: null, t: performance.now() }); q.haz(m.v); } else a.t = performance.now(); }   // (el volumen, que sube o baja un punto; o el nombre que se ha escrito en el móvil)
      else if (a && a.b === b) a.t = performance.now();
      else { if (a) sueltaEsp(m.n); if (b) { apretados.set(m.n, { b, t: performance.now() }); pulsar(b, true); } }
    }
  }
  else if (m.t === 'cur') mueve(n(m.dx, 400) * 1.8, n(m.dy, 400) * 1.8);
  else if (m.t === 'clic') clic();
  else if (m.t === 'rueda') rueda(n(m.dy, 600) * 2);
  else if (m.t === 'jugar') {   // (el botón de jugar del menú; si se está en otra pestaña, se va antes a Inicio, que lo tiene)
    const jugar = () => [...document.querySelectorAll('#hub [data-play]')].find(x => x.offsetWidth), b = jugar();
    if (b) b.click(); else { document.querySelector('#hub [data-s="home"]')?.click(); setTimeout(() => jugar()?.click(), 400); }
  }
  else if (m.t === 'seguir') seguirMision(+m.i);
  else if (m.t === 'ping') { envia({ t: 'pong', n: m.n }); envia({ t: 'eco', n: performance.now() }); if (S.ctx && S.dice) envia(S.dice); }
  // (lo que tarda en llegar lo que pulsas en el móvil: la mitad de la ida y vuelta, suavizada. El partido de pelota lo descuenta: pad.js, PAD.lat)
  else if (m.t === 'eco' && typeof m.n === 'number') { const l = (performance.now() - m.n) / 2000; if (l >= 0 && l < 1) PAD.lat += (Math.min(0.3, l) - PAD.lat) * 0.3; }
}

// ---------- en qué se está, para los botones del móvil ----------
let vuelta = 0;
setInterval(() => {
  if (S.estado !== 'ok') return;
  const c = ctxMovil();
  // (jugando uno contra uno, cada móvil dice de quién es: «Jugador 1 · Jon», de azul, o «Jugador 2 · Ane», de colorado; nombresDos)
  // Y arriba, a cada uno lo suyo: los descansos y la pelota del segundo son los suyos (PAD2.vivo) y no los que se ven en la pantalla, que son del primero. Fuera del uno
  // contra uno, en un partido el segundo móvil no juega: lo dice, sin enseñar botones que no hacen nada)
  const de = (i) => {
    if (c.m !== 'pelota') return c;
    if (!S.dosN) return i === 2 ? { t: 'ctx', m: 'espera', tit: isEU() ? '2. mugikorra: orain ez du jokatzen' : 'Segundo móvil: ahora no juega', pal: '', b: {}, arriba: [], der: [], fijo: [], ic: {}, esp: [] } : c;
    const r = { ...c, tit: `${isEU() ? `${i}. jokalaria` : `Jugador ${i}`} · ${S.dosN[i - 1]}`, jug: i }; if (i === 1) return r;
    const v = PAD2.vivo?.() || {}; r.b = { ...c.b }; r.ic = { ...c.ic }; r.n = {}; r.on = {}; delete r.b[3]; delete r.b[5];
    if (v.desc != null) { r.b[3] = 'Descanso'; r.ic[3] = 'descanso'; r.n[3] = v.desc; r.on[3] = !!v.ped; } if (v.bola != null) { r.b[5] = 'Pelota'; r.ic[5] = 'pelota'; r.n[5] = v.bola; }
    return r;
  };
  const uno = de(S.rol2 && S.dosN ? 2 : 1), dos = de(2), k = JSON.stringify([uno, dos]);
  if (k !== S.ctx) { S.ctx = k; S.dice = uno; S.dice2 = dos; envia(uno); envia2(dos); }
  // (y las misiones del pueblo, una vez por segundo, si han cambiado)
  if (++vuelta % 4 === 0) { const m = misMovil() || { t: 'mis', lista: [] }, km = JSON.stringify(m); if (km !== S.mis) { S.mis = km; envia(m); } }
}, 250);

// ---------- el panel ----------
function pinta() {
  // (el aviso de abajo, solo si el mando espera o se ha caído, y fuera del menú, que tiene su botón arriba; el botón del
  // menú dice si está conectado)
  // (conectado, fuera los controles de pantalla en todo el juego: <html class="con-mando">, util/tactil.js)
  document.documentElement.classList.toggle('con-mando', S.estado === 'ok');
  const enMenu = !!document.querySelector('#hub:not(.hidden)'), mb = document.querySelector('[data-mando]');
  if (S.pill) S.pill.hidden = !S.sig || S.estado === 'ok' || enMenu;
  if (mb) { mb.classList.toggle('ok', S.estado === 'ok'); mb.querySelector('span').textContent = S.estado === 'ok' ? 'Mando conectado' : 'Mando del móvil'; }
  const o = S.ui; if (!o) return;
  const qr = o.querySelector('.mnd-qr');
  // (el QR sale en cuanto hay código, sin esperar al servidor: si el móvil llega antes, repite su saludo hasta que contestan)
  if (S.code && S.estado !== 'mal' && qr.dataset.code !== S.code) {
    qr.dataset.code = S.code; qr.classList.remove('wait');
    import('qrcode-generator').then(({ default: qrcode }) => { const q = qrcode(0, 'M'); q.addData(urlMando()); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); });
    o.querySelector('.mnd-code').textContent = S.code;
    const u = urlMando().replace(/index\.html.*$/, ''); o.querySelector('.mnd-url').textContent = u.replace(/^https?:\/\//, '');
  }
  const est = o.querySelector('.mnd-est'), T = { prep: 'Preparando el código…', espera: 'Esperando al móvil…', llama: 'El móvil ha llamado: conectando…', ok: S.relevo ? '¡Mando conectado! Va por internet.' : '¡Mando conectado!', caido: 'El móvil se ha desconectado. Puede volver a conectarse con el mismo código.', mal: 'No consigo conectar con el móvil. Lo vuelvo a intentar…', nada: '' };
  // (con un móvil cortado en pleno partido: una sola cosa, a quién se espera)
  // (y sin internet, dicho con palabras: se quedaba «Preparando el código…» para siempre —auditoría del 27 dic 2026—)
  const sinRed = navigator.onLine === false && S.estado !== 'ok';
  const esp = S.falta && PAD.falta(); est.className = 'mnd-est' + (sinRed ? ' mal' : esp ? '' : S.estado === 'ok' ? ' ok' : S.estado === 'mal' || S.estado === 'caido' ? ' mal' : '');
  const dosM = !!S.enDos && !S.rol2;   // (uno contra uno con dos móviles: el segundo lee el mismo código)
  o.querySelector('.mnd-dos').hidden = !dosM || !!S.falta;
  est.querySelector('span').textContent = sinRed ? 'Sin internet. El móvil lo necesita para conectarse; el resto del juego funciona igual.' : esp && S.estado !== 'mal' ? T.espera : dosM && S.estado === 'ok' ? (S2.ok ? '¡Los dos móviles, conectados!' : 'Primer móvil conectado. Falta el segundo: que lea este mismo código.') : T[S.estado] || '';
  // (los servidores con que se presentan el ordenador y el móvil: cuáles contestan, para saber qué pasa si no conecta)
  o.querySelector('.mnd-vias').innerHTML = CAMINOS.map(c => `<span class="${S.vias[c.n] || ''}">${c.n}</span>`).join('');
  o.querySelector('[data-off]').hidden = !S.sig || !!S.falta;
  o.querySelector('.mnd-pide').hidden = !S.pide;
}
for (const e of ['online', 'offline']) globalThis.addEventListener?.(e, () => { if (S.ui) pinta(); });
function cierraPanel() { S.ui?.remove(); S.ui = null; removeEventListener('keydown', teclas, true); }
/** Cierra la pregunta «¿Juegas con el móvil de mando?» si sigue abierta (al entrar al menú desde la portada: nunca se queda encima del menú). */
export function cierraOferta() { if (S.ui?.classList.contains('mnd-of')) cierraPanel(); }
// (y con el «Atrás» del mando: era el único sitio donde no hacía nada. 28 dic 2026)
const teclas = (e) => { if (e.key === 'Escape' && (e.isTrusted || PILOTA)) { e.stopImmediatePropagation(); cierraPanel(); } };
const faltaTx = () => { const n = S.falta === '-' ? '' : S.falta.replace(/[<>&"]/g, ''); return isEU() ? (n ? `Mugikorra eten da: ${n}` : 'Zure mugikorra eten da') : n ? `Se ha cortado el móvil de ${n}` : 'Se ha cortado tu móvil'; };
/** Abre el panel del mando en el móvil (y prepara el código si aún no lo hay). */
export function abrirMando() {
  css(); cierraPanel();
  // (dentro de claude.ai la página no puede hablar con el servidor que presenta el móvil al ordenador: se explica y se
  // manda a la web del juego, donde sí funciona)
  if (typeof __AF__ !== 'undefined' && __AF__) {
    const o = S.ui = el(`<div class="mnd-ov" role="dialog" aria-modal="true" aria-label="Mando en el móvil"><div class="mnd-card">
      <h2>Mando en el móvil</h2><p class="mnd-lead">Aquí, dentro de claude.ai, el mando no puede conectarse: esta vista no deja hablar con el servidor que presenta el móvil al ordenador. En la web del juego sí funciona.</p>
      <div class="mnd-bts"><button data-close>Cerrar</button><a class="go" href="${WEB}?screen=profile" target="_blank" rel="noopener">Abrir la web del juego</a></div></div></div>`);
    document.body.appendChild(o);
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) cierraPanel(); });
    addEventListener('keydown', teclas, true);
    return;
  }
  const o = S.ui = el(`<div class="mnd-ov" role="dialog" aria-modal="true" aria-label="Mando en el móvil"><div class="mnd-card">
    <h2${S.falta ? ' data-notr' : ''}>${S.falta ? faltaTx() : 'Conecta tu móvil'}</h2><p class="mnd-lead"${S.falta ? ' data-notr' : ''}>${S.falta ? (isEU() ? 'Partida geldirik dago. Ez bada bakarrik itzultzen, irakurri berriro kodea.' : 'El partido espera. Si no vuelve solo, que lea otra vez el código.') : 'Tu móvil hace de mando. Vale cualquiera, sin instalar nada.'}</p>
    <p class="mnd-dos" hidden>Uno contra uno: los dos móviles leen este mismo código.</p>
    <div class="mnd-qr wait" aria-label="Código QR del mando"></div>
    <ol class="mnd-pasos"><li><b>Abre la cámara del móvil</b><span>y apunta al código. Con internet; mejor, en la misma wifi.</span></li>
      <li><b>O escribe el código</b><span>en esta dirección: <span class="mnd-url" data-notr></span></span><span class="mnd-code" data-notr></span></li>
      <li><b>Móvil en horizontal y ¡a jugar!</b><span>Para no repetirlo, instala la app «Mando» en el móvil: la próxima vez se conecta sola.</span></li></ol>
    <p class="mnd-est"><i></i><span></span></p>
    <details class="mnd-det"><summary>Estado de la conexión</summary><p class="mnd-vias" data-notr aria-label="Servidores"></p></details>
    <div class="mnd-pide" hidden><p>Un móvil ha escrito el código a mano y quiere ser el mando. ¿Es el tuyo?</p><div><button data-no>No, no lo conozco</button><button class="go" data-si>Sí, dejarle</button></div></div>
    <div class="mnd-bts"><button data-off>Olvidar este móvil</button><button class="go" data-close>Cerrar</button></div></div></div>`);
  document.body.appendChild(o);
  o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) cierraPanel(); });
  o.querySelector('[data-off]').onclick = () => terminar();
  // (el permiso para quien escribió el código a mano: sí, entra como si hubiera llegado ahora; no, ya no se le escucha)
  o.querySelector('[data-si]').onclick = () => { const m = S.pide; S.pide = null; if (m) { S.dejados.add(m.src); recibe(m); } pinta(); };
  o.querySelector('[data-no]').onclick = () => { if (S.pide) S.vetados.add(S.pide.src); S.pide = null; pinta(); };
  addEventListener('keydown', teclas, true);
  if (!S.pill) {
    S.pill = el('<button class="mnd-pill" hidden><i></i><span>Mando del móvil</span></button>');   // (amarillo: esperando al móvil)
    S.pill.onclick = () => abrirMando(); document.body.appendChild(S.pill);
  }
  pinta(); empezar();
}
/** Al abrir el juego en el ordenador, una vez por sesión, se pregunta si se quiere jugar con el móvil de mando (el autor:
 *  «hay que hacer que salte un pop-up al principio del juego para saber si queremos conectarlo en el ordenador, el mando
 *  del móvil»). No sale con un móvil de siempre (ese se conecta solo: esperarMovil), con el mando ya puesto, ni a quien
 *  marcó «No volver a preguntar». `puede` dice si es buen momento (en el mapa del inicio y con el jugador ya hecho); si hay
 *  otra ventana encima, se espera a que se cierre. */
const NO_OFRECER = clave('mando-noofrecer'), OFRECIDO = clave('mando-ofrecido');
export function ofrecerMando(puede = () => true) {
  if (typeof __AF__ !== 'undefined' && __AF__) return;
  // (UNA SOLA VEZ, no en cada visita —21 dic 2026: salía encima del menú cada vez que se abría el juego en el ordenador—; luego, el botón del
  // mando de la portada y del menú. Y lo que ya se ofreció en esta sesión, como antes)
  try { if (localStorage.getItem(NO_OFRECER) || localStorage.getItem(OFRECIDO) || sessionStorage.getItem(OFRECIDO)) return; } catch (e) { return; }
  let n = 0;
  const intenta = () => {
    if (S.estado === 'ok' || S.auto || S.ui || guardado()?.emparejado) return;
    const ocupado = document.querySelector('.onb, .mg-overlay, .mnd-ov, .lam-view, .lang-pick, [role="dialog"][aria-modal="true"]');
    if (!puede() || ocupado) { if (++n < 40) setTimeout(intenta, 1500); return; }
    try { sessionStorage.setItem(OFRECIDO, '1'); localStorage.setItem(OFRECIDO, '1'); } catch (e) { }
    css();
    const o = S.ui = el(`<div class="mnd-ov mnd-of" role="dialog" aria-modal="true" aria-labelledby="mndOfT" tabindex="-1"><div class="mnd-card">
      <div class="mnd-of-ico" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="13" width="40" height="22" rx="5"/><path d="M14 20v8M10 24h8"/><circle cx="32" cy="21.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="37" cy="26.5" r="1.6" fill="currentColor" stroke="none"/><path d="M41 19v10" stroke-width="2" opacity=".55"/></svg></div>
      <div class="mnd-of-tx"><small>Antes de jugar</small><h2 id="mndOfT">¿Juegas con el móvil de mando?</h2>
        <p class="mnd-lead">Tu móvil puede ser el mando del juego: escaneas un código con la cámara y se conecta por la wifi, sin instalar nada.</p></div>
      <div class="mnd-bts"><button type="button" class="mnd-nunca" data-nunca>No volver a preguntar</button><button type="button" data-close>Ahora no</button><button type="button" class="go" data-si>Conectar el móvil</button></div></div></div>`);
    document.body.appendChild(o);
    o.addEventListener('click', (e) => {
      if (e.target.closest('[data-si]')) { abrirMando(); return; }
      if (e.target.closest('[data-nunca]')) { try { localStorage.setItem(NO_OFRECER, '1'); } catch (err) { } cierraPanel(); return; }
      // (EL TOQUE EN «JUGAR» NO SE PIERDE —auditoría del 27 dic 2026—: la pregunta sale sola a los pocos segundos de abrir la portada, y a quien justo entonces iba a
      // pulsar «Jugar» el toque le caía en el velo: cerraba la pregunta y no jugaba. Tocar fuera sigue cerrándola; y si debajo estaba «Jugar», lo pulsa)
      if (e.target === o) { cierraPanel(); document.elementFromPoint(e.clientX, e.clientY)?.closest('.hp-jugar')?.click(); return; }
      if (e.target.closest('[data-close]')) cierraPanel();
    });
    addEventListener('keydown', teclas, true);
    o.focus({ preventScroll: true });   // (el foco, en la ventana: sin el anillo blanco en el botón)
  };
  setTimeout(intenta, 1200);
}
/** Termina la sesión: el móvil deja de mandar y el código deja de valer. */
export function terminar() {
  // (que el adiós llegue antes de cortar, también si va por el saludo: el saludo se cierra con la conexión)
  envia({ t: 'adios' }); const sig = S.sig; setTimeout(() => { cerrarPc(); sig?.close(); }, 400);
  S.sig = null; S.tuvo = false; S.code = ''; S.secreto = ''; S.auto = false; guardar(null); S.of = ''; S.respuesta = null; S.estado = 'nada'; S.vias = {}; S.pide = null; S.dejados.clear(); S.vetados.clear(); antes.clear(); clearTimeout(S.otra);
  if (S.pill) S.pill.hidden = true; pinta(); cierraPanel();
}
// (para las pruebas: el código y el estado)
window.__mando = { get code() { return S.code; }, get estado() { return S.estado; }, get url() { return urlMando(); }, get pide() { return !!S.pide; }, get ctx() { return ctxMovil(); }, get esp() { return ctxActual().esp; }, abrir: abrirMando, prueba(m) { if (m === true || m === false) return mandoMovil(m); usa(m); } };
