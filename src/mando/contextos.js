// En qué se está en el juego y qué hace cada botón del mando en ese momento. Lo usan el móvil (mando.js le manda los
// nombres para que pinte sus botones) y los mandos de verdad (pad.js convierte cada botón en su tecla). Hay dos clases:
//  · los momentos con mando propio (el pueblo, el encierro, los prismáticos, los diálogos, la pelota, la pasaka, el fútbol
//    y los minijuegos 3D que se juegan con teclas): sus botones y sus teclas, de la tabla FIJOS;
//  · todo lo demás (los minijuegos de ventana, los 3D con botones, las fichas, los paneles y los menús): el mando copia los
//    botones que se ven en pantalla, los mismos que se tocan en una tableta, y además hace de panel táctil con una flecha
//    para lo que no es un botón. Así cada minijuego trae sus botones, también los que se añadan, sin tocar el minijuego.
// Botones estándar de un mando: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Select, 9 Start.

import { ventanaEncima } from '../ui/encima.js';
import { saltable } from '../ui/saltar.js';
import { tr } from '../i18n.js';
import { clave, PILOTA } from '../util/clave.js';

// [nombre, tecla, icono]; la tecla null es que el juego lee el mando él mismo (el fútbol). Los iconos son los del autor,
// copiados para la página del mando en public/mando/iconos (la dejada, con la mano; la cortada y el globo, con la pelota
// con efecto; coser, con el ovillo)
// (en el móvil, fijo son los que se quedan puestos al tocarlos, como Correr; der, los de hombro que van con los de acción,
// a la derecha, y no arriba con los de sistema; arriba, los de acción que se usan poco y van arriba con los de sistema,
// como la mochila y los prismáticos, para dejar sitio a hablar, saltar y correr; estilo, que el móvil pinte los mismos
// botones que la pantalla del fútbol o de la pelota, con su forma, su color y su sitio)
const FIJOS = {
  juego: { tit: 'En el pueblo', pal: 'andar', mira: true, b: { 0: ['Acción', 'e', 'talk'], 1: ['Saltar', ' ', 'jump'], 2: ['Prismáticos', 'f', 'binoculars'], 3: ['Mochila', 'b', 'backpack'], 4: ['Cuaderno', 'c', 'book'], 5: ['Mapa', 'm', 'map'], 7: ['Correr', 'Shift', 'run'], 8: ['Perro', 'h', 'dog'], 9: ['Menú', 'Escape', 'menu'] }, fijo: [7], arriba: [3, 2] },
  encierro: { tit: 'El encierro', pal: 'andar', mira: true, b: { 0: ['Saltar', ' ', 'jump'], 3: ['Cámara', 'c', 'camera'], 7: ['Correr', 'Shift', 'run'] }, fijo: [7] },
  bino: { tit: 'Prismáticos', mira: true, b: { 0: ['Anotar', 'e', 'pen'], 1: ['Salir', 'f', 'close'] } },
  dialogo: { tit: 'Hablando', b: { 0: ['Seguir', 'e', 'play'] } },
  // (la dejada, con su tecla K: Mayúsculas es el esprint desde el 19 de noviembre de 2026, en el gatillo derecho, y en el
  // móvil encima de GOLPE, como en la pantalla del partido)
  // (arriba, como en la pantalla del partido —pelota/hud.js, .pel-rapidos—: la pausa, el descanso y la pelota. El autor, 15 dic 2026: «en el
  // mando móvil, todavía falta por cambiar el diseño de la X y añadir los descansos, las pelotas». La X de salir era la de antes del
  // 12 de noviembre; el descanso y la pelota salen solo cuando se ven en la pantalla: pelotaViva)
  pelota: { tit: 'Pelota a mano', pal: 'palanca', estilo: 'pelota', b: { 0: ['Golpe', ' ', 'pelota'], 1: ['Dejada', 'k', 'hand'], 2: ['Cortada', 'l', 'slide'], 7: ['Esprint', 'Shift', 'sprint'], 9: ['Menú', 'Escape', 'menu'] }, der: [7], arriba: [9, 3, 5] },
  pasaka: { tit: 'Pasaka', pal: 'flechas', estilo: 'pelota', b: { 0: ['Golpe', ' ', 'pelota'], 1: ['Dejada', 'Shift', 'hand'], 2: ['Globo', 'l', 'globo'], 9: ['Salir', 'Escape', 'close'] } },
  futbol: { tit: 'Fútbol', pal: 'pad', nativo: true, estilo: 'futbol', b: { 0: ['Pase', null, 'pass'], 1: ['Tiro', null, 'shoot'], 4: ['Cambiar', null, 'swap'], 7: ['Sprint', null, 'sprint'], 9: ['Pausa', null, 'pause'] }, der: [7, 4] },
  // (minijuegos 3D que se juegan con teclas: el esquileo con las flechas, la costura con un botón)
  shearGame: { tit: 'El esquileo', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  stitchGame: { tit: 'La costura', b: { 0: ['Coser', ' ', 'wool'], 9: ['Salir', 'Escape', 'close'] } },
  // (los pasos de los talleres con gestos, mini3d/gestos.js: en el móvil se juegan con los dedos; con el mando, con las
  // flechas y, si hace falta, un botón)
  gTajo: { tit: 'Hachazos', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  gPico: { tit: 'Desbastar', pal: 'flechas', b: { 0: ['Golpe', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gGolpe: { tit: 'Golpes', b: { 0: ['Golpe', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gCincel: { tit: 'Tallar la piedra', pal: 'flechas', b: { 0: ['Maceta', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gAros: { tit: 'Los aros', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  gTenazas: { tit: 'Al agua', pal: 'flechas', b: { 0: ['Tenazas', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gTrenzar: { tit: 'Tejer la cesta', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  gHuso: { tit: 'Hilar', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  gPala: { tit: 'Al horno', pal: 'flechas', b: { 0: ['Tirón', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gPaleta: { tit: 'La paleta', pal: 'flechas', b: { 0: ['Lanzar', ' ', 'shoot'], 9: ['Salir', 'Escape', 'close'] } },
  gRed: { tit: 'Las redes', b: { 0: ['Tirar', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gAlzar: { tit: 'Levantar la piedra', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
  gFugas: { tit: 'La carbonera', pal: 'flechas', b: { 0: ['Tapar', ' ', 'hand'], 9: ['Salir', 'Escape', 'close'] } },
  gAmasar: { tit: 'Amasar', pal: 'flechas', b: { 9: ['Salir', 'Escape', 'close'] } },
};
// las ventanas que, abiertas, mandan sobre el juego (la última en la página es la de encima)
const VENTANAS = '.mnd-ov, .mg-overlay, .mg3d, .screen, #reward, .champ, .dia, .lg-root, .tn-root, .pfx, .pel-panel, .pel-menu.on > .pm-hoja, .fb-panel, .shop, .bagpanel, .sheet, .hub-sheet, [role=dialog]';
const vis = (e) => !!e && e.offsetWidth > 0 && e.offsetHeight > 0 && getComputedStyle(e).visibility !== 'hidden';
// (sin el número de delante de las respuestas, que va en su propia etiqueta: «1Sí, vamos» es «Sí, vamos»)
const nombre = (b) => { const n = b.firstElementChild && /^\d+$/.test(b.firstElementChild.textContent.trim()) ? b.firstElementChild.textContent.length : 0; const t = (b.textContent || '').slice(n).replace(/\s+/g, ' ').trim(), al = b.getAttribute('aria-label') || b.title || ''; return (t.length < 2 && al) || t || al; };   // (un ✕ suelto se llama por su etiqueta: «Salir»)
// (un título largo, con las palabras enteras que quepan en n letras)
const palabras = (t, n) => t.length <= n ? t : t.slice(0, n + 1).replace(/\s+\S*$/, '').replace(/[\s,;:·–-]+$/, '');
const CERRAR = /^(✕|×|x)$|salir|cerrar|volver|atrás|ahora no|itxi|irten|itzuli/i;
// el nombre de un botón para el móvil, solo su título (el móvil es un mando: nada de descripciones). Cada caja de dentro
// es un trozo y el título es el que va en negrita, o el primero: con textContent, la tarjeta del Manomanista
// («Individual», «Manomanista», «Cuartos de final») salía pegada, «IndividualManomanistaCuartos…»
const FUERA = 'svg, style, script, [aria-hidden=true], .sr', FUERTE = 'b, strong, h1, h2, h3, h4';
function trozos(n, L, ac) {
  const corta = () => { L.push({ t: ac.t, f: ac.f }); ac.t = ''; ac.f = false; };
  for (const c of n.childNodes) {
    if (c.nodeType === 3) { ac.t += c.textContent; continue; }
    if (c.nodeType !== 1 || c.matches(FUERA)) continue;
    const d = getComputedStyle(c).display; if (d === 'none') continue;
    if (d === 'inline' || d === 'contents') { if (c.matches(FUERTE) && !ac.t.trim()) ac.f = true; trozos(c, L, ac); continue; }
    corta(); ac.f = c.matches(FUERTE); trozos(c, L, ac); corta();
  }
}
function rotulo(b) {
  if (b.dataset.movil) return b.dataset.movil;   // (un botón que en la pantalla se entiende por su dibujo —la cara de tu pelotari— y en el móvil, solo con sus palabras, no: ahí se llama así)
  const L = [], ac = { t: '', f: false }; trozos(b, L, ac); L.push(ac);
  // (sin el número de delante de las respuestas, que va en su propia etiqueta, ni los trozos que son solo signos)
  const P = L.map(x => ({ t: x.t.replace(/\s+/g, ' ').trim(), f: x.f })).filter(x => x.t && !/^[\d\s.,;:·•()–-]*$/.test(x.t));
  // (y si es largo y va en partes, la primera: «Gorri · Euskal artzain txakurra» es «Gorri»)
  let t = (P.find(x => x.f) || P[0])?.t || ''; if (t.length > 18 && t.includes(' · ')) t = t.split(' · ')[0];
  return t.length < 2 ? nombre(b) : palabras(t, 36);
}
const MAX = 10;
const PRIM = '.primary, .go, [data-go], [data-ok], .pel-go:not(.alt)';

/** Los botones que se ven en una ventana, para copiarlos en el móvil (como mucho 10, el de cerrar al final). Si hay más,
 *  se quedan siempre el principal y el de cerrar: en «Elige a tu perro», con ocho razas, ¡Este! se quedaba fuera. */
function botones(root) {
  if (PILOTA) return todos(root);
  const L = [], seen = new Set();
  for (const b of root.querySelectorAll('button, [role=button]')) {
    if (!vis(b) || b.disabled || b.closest('details:not([open]) > :not(summary)')) continue;
    const t = nombre(b); if (!t || seen.has(t)) continue;
    seen.add(t); L.push({ el: b, t });
  }
  const cierra = L.find(x => CERRAR.test(x.t)), resto = L.filter(x => !CERRAR.test(x.t));
  const hueco = MAX - (cierra ? 1 : 0), fijos = resto.filter(x => x.el.matches(PRIM)).slice(0, 2);
  const otros = resto.filter(x => !fijos.includes(x)).slice(0, hueco - fijos.length);
  const sale = resto.filter(x => fijos.includes(x) || otros.includes(x)).concat(cierra ? [cierra] : []);
  for (const x of sale) { x.r = rotulo(x.el); x.on = x.el.matches('.on, .sel, [aria-pressed=true], [aria-selected=true], [aria-checked=true]'); }
  return sale;
}
// HERRI PILOTA ENTERO, CON EL MANDO —28 dic 2026; el autor: «jugando… con el móvil me he dado cuenta que algunos botones del mando no funcionaban. Tenía que recurrir al cursor
// del ordenador»—. El móvil copiaba diez botones como mucho y se saltaba los que se llaman igual: en el menú faltaban «Partido libre», «Uno contra uno», «El rey de la pista»,
// «Entreno»…; al elegir pelotari salían siete de cuarenta, y de los colores de «Tu pelotari», ninguno. Y lo que no es un botón —los interruptores, las opciones y el volumen de
// Ajustes, el nombre de un perfil—, nunca. Aquí van todos, en el orden de la pantalla: el principal, el primero; el de volver, el último. Lo vigila tools/prueba-mandotodo.mjs
//   { el, t, r: cómo se llama, g: el título de su grupo —«Color de la suela»—, on: puesto, c: bloqueado, haz: lo que hace si no es un toque, v: lo escrito, si se escribe }
const DE_PASO = '[class*=flecha], [type=hidden], [type=file]';   // (las flechas de pasar la fila sobran: en el móvil está la fila entera)
// (una ventana que aparece poco a poco empieza transparente: ya es la suya. Contándola por escondida, cada toque en «Tantos», que la vuelve a pintar, dejaba el móvil sin un solo
// botón un momento, con la lista otra vez al principio)
const apareciendo = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.02) return !!n.getAnimations?.().some(a => (a.effect?.getComputedTiming?.().progress ?? 0) < 0.5 && a.playState !== 'finished'); return false; };
const seToca = (e) => vis(e) && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || (e.checkVisibility({ checkVisibilityCSS: true }) && apareciendo(e))) && getComputedStyle(e).pointerEvents !== 'none';
const avisa = (e) => { for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); };
function todos(root) {
  const L = [];
  for (const el of root.querySelectorAll('button, [role=button], summary, input')) {
    if (el.disabled || el.matches(DE_PASO) || el.closest('details:not([open]) > :not(summary)')) continue;
    const campo = el.tagName === 'INPUT', caja = campo ? el.closest('label') || el : el; if (!seToca(caja)) continue;
    const g = el.closest('[role=radiogroup], [role=group]')?.getAttribute('aria-label') || '', r = campo && caja === el ? el.getAttribute('aria-label') || el.placeholder || '' : rotulo(caja), t = campo ? r : nombre(el); if (!r) continue;
    if (el.type === 'range') { const paso = (s) => () => { const a = +el.min || 0, z = +el.max || 1; el.value = String(Math.max(a, Math.min(z, +el.value + s * (z - a) / 10))); avisa(el); }; L.push({ el, t: r + ' −', r: r + ' −', g, haz: paso(-1) }, { el, t: r + ' +', r: r + ' +', g, haz: paso(1) }); continue; }
    if (campo && !/^(checkbox|radio)$/.test(el.type)) { L.push({ el, t: r, r, g, v: el.value, haz: (v) => { if (typeof v !== 'string') return; el.value = v.slice(0, el.maxLength > 0 ? el.maxLength : 40); avisa(el); } }); continue; }
    L.push({ el, t, r, g, on: campo ? el.checked : el.matches('.on, .sel, [aria-pressed=true], [aria-selected=true], [aria-checked=true]'), c: el.matches('.cerrada, [aria-disabled=true]') });
  }
  // (dos seguidos con el mismo nombre y en el mismo grupo, uno dentro del otro o los dos de lo mismo: uno basta)
  const S = L.filter((x, i) => !L.some((y, j) => j < i && y.r === x.r && y.g === x.g && (y.el.contains(x.el) || (y.t === x.t && !x.g && !x.haz))));
  const cierra = S.filter(x => CERRAR.test(x.t)).pop(), prim = S.find(x => x !== cierra && x.el.matches(PRIM));
  return [...(prim ? [prim] : []), ...S.filter(x => x !== prim && x !== cierra), ...(cierra ? [cierra] : [])];
}
function fijo(m, extra = {}) { const F = FIJOS[m]; return { m, tit: F.tit, pal: F.pal || '', mira: !!F.mira, tac: false, nativo: !!F.nativo, b: F.b, fijo: F.fijo || [], der: F.der || [], arriba: F.arriba || [], estilo: F.estilo || '', esp: [], ...extra }; }
function espejo(m, root, tit) {
  const esp = botones(root), prim = esp.find(x => x.el.matches(PRIM)) || esp.find(x => !CERRAR.test(x.t)) || esp[0];
  const h = root.querySelector('h1, h2, h3');
  return { m, tit: tit || (h ? rotulo(h) : ''), pal: '', mira: false, tac: true, nativo: false, b: { 9: ['Atrás', 'Escape', 'back'] }, fijo: [], esp, prim, raiz: root };
}

// (en el fútbol, PASE y TIRO dicen lo que dice su pantalla en cada momento: al defender, ROBAR y ENTRADA; con el portero,
// ESTIRADA o SACAR; en los penaltis, PARAR; con el icono de cada uno, el mismo que allí)
function futbolVivo(c) {
  const bs = document.querySelector('.fb-btns'); if (!bs) return c;
  const modo = (/\b(atk|def|gk|gkhands|pen|loose)\b/.exec(bs.className) || [])[1] || 'atk', t = (s) => bs.querySelector(s + ' span')?.textContent.trim();
  const pase = t('.fb-pass') || c.b[0][0], tiro = t('.fb-shoot') || c.b[1][0];
  const ic = modo === 'def' || modo === 'gk' ? ['tackle', 'slide'] : modo === 'pen' && /parar/i.test(tiro) ? ['dive', 'dive'] : ['pass', 'shoot'];
  return { ...c, modo, b: { ...c.b, 0: [pase, null, ic[0]], 1: [tiro, null, ic[1]] } };
}
// (en el partido, el descanso y la pelota, si se ven en su pantalla: el descanso con los que te quedan —o en rosa, si ya está
// pedido— y la pelota mientras se puede cambiar, antes de sacar; cada toque, la siguiente del cestaño)
function pelotaViva(c) {
  const d = document.querySelector('.pel-root .pr-desc'), bo = document.querySelector('.pel-root .pr-bola'), b = { ...c.b }, n = {}, on = {};
  if (d && !d.hidden && !d.disabled) { b[3] = ['Descanso', 'r', 'descanso']; n[3] = d.querySelector('.pr-n')?.textContent.trim() || ''; on[3] = d.classList.contains('pedido'); }
  // (y con el nombre de la que está puesta, como en su botón de la pantalla; 25 dic 2026)
  if (bo && !bo.hidden && bo.querySelector('.pr-op:not(:disabled)')) { b[5] = ['Pelota', 'b', 'pelota']; n[5] = bo.querySelector('.pr-bnom')?.textContent.trim() || ''; }
  // (y cuál va en la esquina, GOLPE o ESPRINT: Ajustes de Herri Pilota, «Botón de la esquina»)
  let esq = 'esprint'; try { esq = localStorage.getItem(clave('pelota-esquina')) === 'golpe' ? 'golpe' : 'esprint'; } catch (e) { /* de serie, el esprint */ }
  return { ...c, b, n, on, esq };
}
function calcula() {
  const fb = document.querySelector('.fb-root'), pel = document.querySelector('.pel-root');
  // la ventana de encima (sin contar la del propio fútbol o la pelota, que son el juego)
  const tops = [...document.querySelectorAll(VENTANAS)].filter(vis);
  // (HERRI PILOTA, SIN NADA DEL OTRO JUEGO. 22 dic 2026; el autor, con la captura de su móvil haciendo de mando —«En el pueblo», la mochila, el
  // mapa, el perro— mientras jugaba a pelota en el ordenador: «Aún sale esto. Hay que desvincular un juego de otro». La portada de Herri
  // Pilota no contaba como ventana y, sin partido ni menú a la vista, se daba por hecho que se paseaba por un pueblo. Aquí, la portada con sus
  // botones y, mientras se prepara algo, un mando vacío con su nombre: los botones del pueblo, nunca)
  // (y con Ajustes o los perfiles abiertos encima de la portada, esos: el mando seguía enseñando los botones de la portada, tapada. 28 dic 2026)
  const hp = PILOTA && document.getElementById('hp-inicio');
  if (hp && !hp.classList.contains('sale') && vis(hp)) { const ve = ventanaEncima(), enc = tops.filter(x => { const L = x.closest('.lg-root'); return x !== hp && (!L || L === ve); }).pop(); return enc && !enc.closest('#hp-inicio') ? espejo('ventana', enc) : { ...espejo('ventana', hp, 'Herri Pilota'), b: {} }; }   // (en la portada no hay adónde volver: sin «Atrás»)
  const top = tops[tops.length - 1];
  if (fb && !(top && (top.matches('.fb-panel, .lg-root, .tn-root') || top.closest('.fb-panel')))) return futbolVivo(fijo('futbol'));
  // (LO QUE SE PUEDE SALTAR —el vuelo, la salida, la vuelta de los jueces, la presentación de la final, las repeticiones y el apretón de manos—: un solo botón, «Saltar», grande.
  // Salían los de golpear, que ahí no hacen nada. 30 dic 2026; el autor: «justo antes de lanzar la chapa, ese paso no puedo saltarlo con el mando móvil»)
  const sal = PILOTA && saltable(); if (sal) return { ...espejo('saltar', sal.el.parentElement, sal.tit), b: {} };
  // (el sorteo del saque: «Lanzar la chapa», con su nombre; salían los botones de golpear, y casi ninguno hacía nada)
  if (pel) { const s = pel.querySelector('.pel-toss:not(.aire):not(.out)'); if (vis(s)) return { ...espejo('ventana', s, s.getAttribute('aria-label') || ''), b: {} }; }
  if (pel && !(top && (top.matches('.pel-panel, .pfx, .pm-hoja') || top.closest('.pel-panel')))) return pel.classList.contains('pk-hud') ? fijo('pasaka') : pelotaViva(fijo('pelota'));
  // (la ventana de pausa del partido, con sus filas copiadas: Continuar, la cámara, las fichas y salir)
  if (top?.matches('.pm-hoja')) return espejo('ventana', top.querySelector('.pz-panel') || top, 'Pausa');
  const d = document.getElementById('dialog');
  if (vis(d)) { const ch = d.querySelectorAll('.choices button'); return ch.length ? espejo('elegir', d, 'Pregunta') : fijo('dialogo'); }
  if (top) {
    const m3 = top.matches('.mg3d') && document.body.dataset.mini3d;
    if (m3 && FIJOS[m3]) return fijo(m3);
    return espejo(top.matches('.mg3d') ? 'mini3d' : top.matches('.mg-overlay') ? 'minijuego' : 'ventana', top);
  }
  if (PILOTA) return { m: 'menu', tit: 'Herri Pilota', pal: '', mira: false, tac: true, nativo: false, b: {}, fijo: [], esp: [] };
  if (document.body.classList.contains('bino-on')) return fijo('bino');
  if (document.querySelector('.enc-hud')) return fijo('encierro');
  const hub = document.getElementById('hub');
  if (hub && !hub.classList.contains('hidden')) return { m: 'menu', tit: 'En el menú', pal: '', mira: false, tac: true, nativo: false, b: {}, fijo: [], esp: [], jugar: true };
  return fijo('juego');
}
let C = null, t = 0;
/** El momento de ahora (se recalcula como mucho cinco veces por segundo). */
export function ctxActual() { const n = performance.now(); if (!C || n - t > 200) { C = calcula(); t = n; } return C; }
/** Lo que se le cuenta al móvil: los nombres de los botones, sin las teclas ni los elementos de la página. */
export function ctxMovil(c = ctxActual()) {
  return { t: 'ctx', m: c.m, tit: c.tit, pal: c.pal, mira: c.mira, tac: c.tac, fijo: c.fijo, der: c.der || [], arriba: c.arriba || [], estilo: c.estilo || '', modo: c.modo || '', esq: c.esq || '', jugar: !!c.jugar, b: Object.fromEntries(Object.entries(c.b).map(([i, [n]]) => [i, n])), ic: Object.fromEntries(Object.entries(c.b).filter(([, x]) => x[2]).map(([i, x]) => [i, x[2]])), esp: c.esp.map(x => ({ t: x.r || x.t, on: !!x.on, p: x === c.prim, g: x.g || undefined, c: x.c || undefined, v: x.v })), n: c.n || {}, on: c.on || {} };
}
/** Las misiones del pueblo, para el móvil (como el cuaderno del juego): cuántas van, la que sigues con todos sus pasos y
 *  las demás con el siguiente; null fuera de un pueblo. Los textos, ya en el idioma del juego. */
export function misMovil() {
  const g = window.__game; if (PILOTA || g?.kind !== 'town' || !g.missions?.length) return null;   // (en Herri Pilota no hay misiones)
  const lista = g.missions.map((M) => {
    const p = M.steps(), k = Math.min(M.step, p.length), sigue = g.tracked === M.i && !M.done;
    return { i: M.i, t: tr(M.title), st: M.done ? 'hecha' : M.step > 0 ? 'curso' : 'nueva', n: p.length, k, sigue, pasos: (sigue ? p : M.done ? [] : [p[Math.min(k, p.length - 1)] || '']).map(tr), con: M.host?.name || '' };
  });
  return { t: 'mis', pueblo: tr(g.def.name.split(' /')[0]), sello: !!g.ts?.stamp, lista };
}
/** Seguir una misión desde el móvil (como al tocarla en el cuaderno: la luz dorada lleva a ella). */
export function seguirMision(i) { const g = window.__game, M = g?.kind === 'town' && g.missions?.[i]; if (M && !M.done) g.setBook(M); }
