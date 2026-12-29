// EL MÓVIL COMO MANDO, como en los juegos de Netflix: el ordenador enseña un código QR; el móvil lo lee, se le abre la página del mando (movil.js, sin instalar nada, en Android o en
// iPhone) y desde ahí los dos hablan directamente por la wifi (union.js). El móvil manda la palanca, el giro de cámara y los botones; aquí se presentan como un mando estándar
// (puesto.js, pad.js), así que valen en todo el juego igual que un mando de verdad. Al móvil se le cuenta en qué se está (contextos.js) para que enseñe los botones de cada momento.
//
// QUIÉN PUEDE ENTRAR (29 dic 2026; el autor: «quiero que sea la máxima seguridad posible»):
//  · POR EL QR: lleva un secreto de 128 bits que nace al abrir el panel, vale solo mientras el panel está abierto y se gasta al usarlo. Una foto de un QR viejo no abre nada.
//  · POR SU LLAVE: un móvil que ya entró tiene la suya (conocidos.js) y vuelve solo. «Olvidar» las tira todas.
//  · POR EL CÓDIGO A MANO, para quien no pueda leer el QR: solo si se pide en el panel, uno nuevo cada vez, y hay que decir que sí al ver el mismo número en las dos pantallas (numero.js).
// Con el panel cerrado no se escucha a nadie que no sea ya conocido: no puede salir ninguna pregunta en mitad del juego.
//
// Hay DOS PUESTOS (puesto.js): el del primer jugador y, en el uno contra uno, el del segundo (27 dic 2026; el autor: «que puedas conectar varios mandos móviles y poder jugar uno
// contra otro»). La sesión sigue abierta al pasar del menú al pueblo y vuelta.
import { CAMINOS, dePrueba, senal, SENAL_PRUEBA } from './senal.js';
import { nuevoCodigo, nuevoSecreto, pasoDe, salaDeCasa, salaDeCodigo, salaDeSecreto } from './cifra.js';
import { Puerta } from './union.js';
import { Atiende } from './numero.js';
import { alta, conocidos, cuantos, olvida, quien, vale } from './conocidos.js';
import { Puesto } from './puesto.js';
import { PAD, PAD2, mando2, mandoMovil } from './pad.js';
import { ctxActual, ctxMovil, misMovil } from './contextos.js';
import { abreOferta, abrePanel, aviso, panel, pintaPanel, quitaPanel } from './panel.js';
import { isEU } from '../i18n.js';
import { PILOTA } from '../web/pilota.js';
import { clave } from '../util/clave.js';

const WEB = 'https://jonathanvilches.github.io/MENDIZMENDI-/';   // (para el archivo suelto, que no tiene al lado la página del mando)
const uno = new Puesto(1), dos = new Puesto(2);
// enDos: se está en el uno contra uno —lo que dice el panel y de quién es cada móvil—. admite: otro móvil que llega con el primero dentro es el segundo; se enciende con el primer
// uno contra uno y ya no se apaga: si se le cerrara la puerta, su página, que vuelve a llamar sola, le quitaría el sitio al primero. nombres: los de los dos, en el partido.
// alCambiar: a quién se avisa cuando entra o se va un móvil. falta: a quién se espera, con el partido parado. cortado: el primero estaba y se ha ido
const E = { enDos: false, admite: false, nombres: null, alCambiar: null, falta: '', cortado: false, simulado: false };
let casa = null, qr = null, mano = null;   // (las tres puertas: la de los conocidos, la del QR que se está enseñando y la del código a mano)

// ---------- los que entran
/** El puesto de un móvil que llega: el suyo si ya lo tenía; si no, el libre. Con todo ocupado, quien acaba de leer el QR se queda con uno; un conocido, no */
function sitio(id, porQr) {
  if (id && uno.id === id) return uno; if (id && dos.id === id && (E.enDos || uno.vivo)) return dos;
  if (!uno.vivo) return uno; if (E.admite && (!dos.vivo || porQr)) return dos; return porQr ? uno : null;
}
const suyo = (u) => (uno.union === u ? uno : dos.union === u ? dos : null);
const echa = (u, porOtro) => { if (porOtro) u.di({ t: 'ocupado' }); setTimeout(() => u.cierra(), 400); };   // (que le dé tiempo a oírlo)
/** Un móvil ha demostrado que está ahí: se sienta. entrada: { movil } si es conocido, o { q, antes } si ha leído el QR; antes: quién dice que era */
function entra(u, { movil, q, antes }) {
  const P = q && !cabe(q) ? null : sitio(movil?.id || quien(antes)?.id, !!q); if (!P) { echa(u, true); return; }
  let llave = null; if (q) { q.usos++; movil = alta({ antes, fijo: !P.segundo }); llave = { t: 'pareja', casa: conocidos().casa, id: movil.id, clave: movil.clave, fijo: movil.fijo }; abreCasa(); }
  const otro = P === uno ? dos : uno; if (otro.id === movil.id) { const v = otro.union; otro.levanta(); otro.id = ''; if (v) echa(v); }   // (el mismo móvil, que cambia de puesto)
  const v = P.union, cambia = P.id !== movil.id; P.levanta(); manda(); if (v) echa(v, cambia);
  P.sienta(u, movil.id, llave); if (P === uno) E.cortado = false; manda(); saluda(P); E.alCambiar?.(true); pinta();
  // (conectado, el panel se cierra solo: el que estaba abierto al entrar; uno abierto después, para olvidar el móvil, se queda)
  const o = panel(); if (o) setTimeout(() => { if (panel() === o && uno.vivo && !mano?.numero && !faltaOtro()) cierraPanel(); }, 1600);
}
const saluda = (P) => { P.di({ t: 'hola', lang: isEU() ? 'eu' : 'es', juego: PILOTA ? 'pilota' : 'herriz' }); if (P.llave) P.di(P.llave); P.dicho = P.mis = ''; };
const union = (entrada) => ({
  alNacer: (u) => entra(u, entrada), alPasar: (u) => { const P = suyo(u); if (P) saluda(P); }, alOir: (m, relevo, u) => suyo(u)?.oye(m),
  alMorir: (u) => { const P = suyo(u); if (!P) return; if (P.llave && entrada.q) entrada.q.usos--; P.levanta(); if (P === uno) E.cortado = true; manda(); E.alCambiar?.(false); pinta(); },   // (el QR no se gasta si no llegó a tener su llave)
});
/** Los mandos que ve el juego, según quién está sentado */
function manda() { const a = uno.vivo && !uno.rol2, b = dos.vivo || (uno.vivo && uno.rol2) || E.simulado; if (PAD.movil !== a) mandoMovil(a); if (PAD2.on !== b) mando2(b); }

// ---------- las puertas
let cola = Promise.resolve();   // (de uno en uno: dos móviles que entran a la vez no abren dos)
/** La de los móviles conocidos: se abre con el primero y se queda abierta; los que se añaden, a la misma */
function abreCasa() {
  cola = cola.then(async () => {
    const { casa: s, moviles } = conocidos(); if (!s) return;
    if (casa) { const { sala } = casa, L = await Promise.all(moviles.filter(m => !sala.pasos.some(p => p.quien === m)).map(pasoDe)); sala.pasos = [...sala.pasos.filter(p => moviles.includes(p.quien)), ...L]; return; }
    const sala = await salaDeCasa(s, moviles); if (conocidos().casa !== s) return; const c = { vias: {} };
    casa = Object.assign(new Puerta({ sala, alEstado: (v) => { c.vias = v; pinta(); }, entra: ({ quien: movil, datos }) => (!vale(movil, datos.n) ? '' : !sitio(movil.id) ? 'ocupado' : union({ movil })) }), { de: c }); pinta();
  });
}
/** ¿Vale aún este QR? Una vez; dos si faltan los dos móviles del uno contra uno */
const cabe = (q) => qr === q && (!q.usos || (q.usos < 2 && faltaOtro()));
const faltaOtro = () => E.enDos && !uno.rol2 && !dos.vivo;
function abreQr() {
  cierraQr(); const q = qr = { secreto: nuevoSecreto(), usos: 0, vias: {}, puerta: null };
  salaDeSecreto(q.secreto).then((sala) => { if (qr === q) q.puerta = new Puerta({ sala, alEstado: (v) => { q.vias = v; pinta(); }, entra: ({ datos }) => { setTimeout(pinta); return cabe(q) ? union({ q, antes: datos.antes }) : 'usado'; } }); });
}
function cierraQr() { qr?.puerta?.cierra(); qr = null; cierraMano(); }   // (el que ya ha entrado por ella, sigue)
async function abreMano() {
  cierraMano(); const c = mano = { code: nuevoCodigo(5), numero: '', atiende: null, sig: null }; pinta(); const sala = await salaDeCodigo(c.code); if (mano !== c) return;
  c.sig = senal({ sala }); c.atiende = new Atiende({ sig: c.sig, secreto: () => qr.secreto, alNumero: (n) => { c.numero = n || ''; pinta(); } });
}
function cierraMano() { mano?.atiende?.cierra(); const s = mano?.sig; mano = null; setTimeout(() => s?.cierra(), 300); }   // (que le llegue el «no» a quien esperaba)

/** Al abrir el juego: si hay móviles conocidos, se les espera ya, sin abrir el panel. */
export function esperarMovil() { if (cuantos()) abreCasa(); }
/** Todos fuera, y olvidados: ninguna llave de las que se dieron vuelve a abrir. */
export function terminar() {
  for (const P of [uno, dos]) { P.di({ t: 'adios' }); P.levanta(); P.id = ''; P.tuvo = false; } manda(); const L = [casa, qr?.puerta]; casa = null; E.cortado = false; olvida(); cierraPanel(); setTimeout(() => L.forEach(p => p?.apaga()), 400);
}

// ---------- el uno contra uno
/** La sala del uno contra uno pide (o deja de pedir) un segundo móvil. alCambiar(): cada vez que entra o se va un móvil. */
export function segundoMando(on, alCambiar = null) { E.enDos = !!on; E.alCambiar = on ? alCambiar : null; if (on) { E.admite = true; dos.tuvo = dos.vivo; } else { E.simulado = false; rolDos(false); } }
/** CON UN SOLO MÓVIL, ES EL DEL SEGUNDO JUGADOR: si el primero juega en el dispositivo —teclado, pantalla o su mando de cable—, el móvil que haya mueve al segundo. Solo mientras
 *  dura el uno contra uno: al acabar, vuelve a ser el mando de siempre. */
export function rolDos(on) { uno.rol2 = !!on; manda(); }
/** El uno contra uno, en marcha: los nombres de los dos, para que cada móvil enseñe el suyo (sin nombres, se acaba). */
export function nombresDos(a = '', b = '') { E.nombres = a || b ? [a, b] : null; }
/** ¿Tiene ya su mando el segundo jugador? */
export const dosListo = () => PAD2.on;
/** ¿Cuántos móviles hacen de mando ahora? (0, 1 o 2) */
export const mandosConectados = () => +uno.vivo + +dos.vivo;
/** Un móvil que hacía de mando y se ha cortado: 0, ninguno; 1, el del primero; 2, el del segundo. */
PAD.falta = () => (uno.tuvo && !uno.vivo ? (uno.rol2 ? 2 : 1) : faltaOtro() && dos.tuvo ? 2 : 0);
/** El partido, parado: enseña el código diciendo de quién es el móvil que falta. Cumple con true si vuelve y con false si se cierra a mano. */
PAD.espera = (nombre = '') => new Promise((res) => { E.falta = nombre || '-'; abrirMando(); const o = panel(), v = setInterval(() => { if (panel() === o) { if (!PAD.falta()) cierraPanel(); return; } clearInterval(v); E.falta = ''; res(!PAD.falta()); }, 400); });

// ---------- en qué se está, para los botones de cada móvil
// (jugando uno contra uno, cada móvil dice de quién es: «Jugador 1 · Jon», de azul, o «Jugador 2 · Ane», de colorado; y arriba, a cada uno lo suyo: los descansos y la pelota del
// segundo son los suyos —PAD2.vivo— y no los que se ven en la pantalla, que son del primero. Fuera del uno contra uno, en un partido el segundo móvil no juega: lo dice, sin
// enseñar botones que no hacen nada)
function ctxDe(c, i) {
  if (c.m !== 'pelota') return c;
  if (!E.nombres) return i === 2 ? { t: 'ctx', m: 'espera', tit: isEU() ? '2. mugikorra: orain ez du jokatzen' : 'Segundo móvil: ahora no juega', pal: '', b: {}, arriba: [], der: [], fijo: [], ic: {}, esp: [] } : c;
  const r = { ...c, tit: `${isEU() ? `${i}. jokalaria` : `Jugador ${i}`} · ${E.nombres[i - 1]}`, jug: i }; if (i === 1) return r;
  const v = PAD2.vivo?.() || {}; r.b = { ...c.b }; r.ic = { ...c.ic }; r.n = {}; r.on = {}; delete r.b[3]; delete r.b[5];
  if (v.desc != null) { r.b[3] = 'Descanso'; r.ic[3] = 'descanso'; r.n[3] = v.desc; r.on[3] = !!v.ped; } if (v.bola != null) { r.b[5] = 'Pelota'; r.ic[5] = 'pelota'; r.n[5] = v.bola; }
  return r;
}
let vuelta = 0;
setInterval(() => {
  if (!uno.vivo && !dos.vivo) return; const c = ctxMovil(); if (uno.vivo) uno.ensena(ctxDe(c, uno.rol2 && E.nombres ? 2 : 1)); if (dos.vivo) dos.ensena(ctxDe(c, 2));
  if (++vuelta % 4 === 0 && uno.vivo) { const m = misMovil() || { t: 'mis', lista: [] }, k = JSON.stringify(m); if (k !== uno.mis) { uno.mis = k; uno.di(m); } }   // (y las misiones del pueblo, una vez por segundo, si han cambiado)
}, 250);

// ---------- el panel
/** 'ok' con el móvil conectado; 'llama', uno está entrando; 'espera', se puede leer el código; 'prep', aún no contesta ningún servidor, y 'mal', no contesta ninguno; 'caido', estaba y se ha ido; 'nada' */
const vias = () => qr?.vias || casa?.de.vias || {};
function estado() {
  if (uno.vivo) return 'ok'; if (!casa && !qr) return 'nada'; if (casa?.llaman || qr?.puerta?.llaman) return 'llama';
  const v = Object.values(vias()); if (E.cortado) return 'caido'; return v.includes('ok') ? 'espera' : v.length && v.every(x => x === 'mal') ? 'mal' : 'prep';
}
/** La dirección de la página del mando, al lado del juego (con baseURI: Herri Pilota, en herri-pilota/, lleva <base href="../">). El secreto, detrás del «#»: no va a ningún servidor */
function direccion() {
  const base = dePrueba('mandoweb') || (/^https?:$/.test(location.protocol) ? new URL('./', document.baseURI).href : WEB), par = [PILOTA && 'j=pilota', SENAL_PRUEBA].filter(Boolean).join('&');
  return { corta: `${base}mando/`, qr: `${base}mando/index.html${par ? '?' + par : ''}#${qr?.secreto || ''}` };
}
function pinta() {
  // (conectado, fuera los controles de pantalla en todo el juego: <html class="con-mando">, util/tactil.js; y el botón del menú lo dice)
  const ok = uno.vivo, mb = document.querySelector('[data-mando]'); document.documentElement.classList.toggle('con-mando', ok);
  if (mb) { mb.classList.toggle('ok', ok); mb.querySelector('span').textContent = ok ? 'Mando conectado' : 'Mando del móvil'; }
  aviso(!!cuantos() && !ok && !document.querySelector('#hub:not(.hidden)'), abrirMando);   // (el de abajo, solo si se espera a un móvil, y fuera del menú, que tiene su botón arriba)
  if (!panel()) return; const d = direccion();
  pintaPanel({ url: d.qr, corta: d.corta, code: mano?.code || '', numero: mano?.numero || '', estado: estado(), relevo: ok && !uno.union.esDirecta, dos: E.enDos && !uno.rol2, dosOk: dos.vivo, falta: !!E.falta && !!PAD.falta(), conocidos: E.falta ? 0 : cuantos(), caminos: CAMINOS.map(c => [c.n, vias()[c.n] || '']) });
}
for (const e of ['online', 'offline']) globalThis.addEventListener?.(e, pinta);
function cierraPanel() { quitaPanel(); cierraQr(); pinta(); }
/** Abre el panel del mando en el móvil, con su código recién hecho. */
export function abrirMando() {
  abrePanel({ falta: E.falta, cierra: cierraPanel, mano: abreMano, olvida: terminar, si: () => mano?.atiende?.acepta(), no: () => { mano?.atiende?.rechaza(); abreMano(); } });
  abreQr(); pinta();
}
/** Cierra la pregunta «¿Juegas con el móvil de mando?» si sigue abierta (al entrar al menú desde la portada: nunca se queda encima del menú). */
export function cierraOferta() { if (panel()?.classList.contains('mnd-of')) quitaPanel(); }
/** Al abrir el juego en el ordenador, una vez, se pregunta si se quiere jugar con el móvil de mando (el autor: «hay que hacer que salte un pop-up al principio del juego para saber si
 *  queremos conectarlo en el ordenador, el mando del móvil»). No sale con un móvil conocido (ese se conecta solo) ni con el mando ya puesto. `puede` dice si es buen momento; si hay
 *  otra ventana encima, se espera a que se cierre. Una sola vez, no en cada visita (21 dic 2026): luego, el botón del mando de la portada y del menú. */
const NO_OFRECER = clave('mando-noofrecer'), OFRECIDO = clave('mando-ofrecido');
export function ofrecerMando(puede = () => true) {
  const apunta = (k) => { try { localStorage.setItem(k, '1'); } catch (e) { /* sin guardar */ } };
  try { if (localStorage.getItem(NO_OFRECER) || localStorage.getItem(OFRECIDO)) return; } catch (e) { return; }
  let n = 0;
  const intenta = () => {
    if (uno.vivo || panel() || cuantos()) return;
    if (!puede() || document.querySelector('.onb, .mg-overlay, .mnd-ov, .lam-view, .lang-pick, [role="dialog"][aria-modal="true"]')) { if (++n < 40) setTimeout(intenta, 1500); return; }
    apunta(OFRECIDO); abreOferta({ si: abrirMando, nunca: () => { apunta(NO_OFRECER); quitaPanel(); } });
  };
  setTimeout(intenta, 1200);
}

// ---------- para las pruebas
window.__mando = {
  get code() { return mano?.code || ''; }, get numero() { return mano?.numero || ''; }, get estado() { return estado(); }, get url() { return direccion().qr; }, get ctx() { return ctxMovil(); }, get esp() { return ctxActual().esp; },
  abrir: abrirMando, olvida: terminar, prueba(m) { if (m === true || m === false) mandoMovil(m); else uno.usa(m); },   // (lo que mandaría un móvil, sin móvil)
};
globalThis.__mando2 = (m) => { if (!PAD2.on) { E.simulado = true; manda(); E.alCambiar?.(true); } dos.usa(m); };   // (y lo que mandaría el del segundo: tools/prueba-dos.mjs)
