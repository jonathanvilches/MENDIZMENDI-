// El lugar de cada frontón de verdad: lo que tiene alrededor en su foto, pieza a pieza y con su textura (30 nov 2026, el
// autor: «tampoco se parece en nada todo lo que rodea, tanto edificios como la localización del frontón… Si tiene edificios
// alrededor, no quiero que simplemente pongas polígonos. Añade texturas o todo lo que sea necesario para que se identifique
// exactamente el frontón con su localización»). Cada frontón lo describe en data/frontonArq.js (arqX.lugar): una lista de
// piezas en las medidas de la cancha (x de lado, con la pared izquierda en -5 y la contracancha hacia +; z desde el frontis,
// con lo de detrás del frontis en negativo; y hacia arriba), sacadas de su foto con el frontis como regla.
//  · casa: una casa entera. a y b, los dos extremos de su fachada por el suelo (de izquierda a derecha según se mira de
//    frente); fondo, lo que mide hacia atrás; alto, hasta el alero; muro, de qué es; huecos, sus ventanas, puertas y
//    balcones, uno a uno; tejado, a dos aguas, a una o con el piñón a la fachada, de teja; chimeneas
//  · muro: una tapia o un muro de piedra, de a a b
//  · monte: el monte de detrás: por dónde se ve (en grados alrededor de la cancha), lo lejos y lo alto que está y de qué es
//  · arbol, farola, suelo, escalones, verja: lo demás que enseña la foto
import { canvasTex as lienzo0, grain, boxesGeo } from './court.js';
import { TACTIL } from '../util/tactil.js';
import { PILOTA } from '../util/clave.js';
import { QUALITY } from '../util/quality.js';
import { creaArbol, esqueleto, ESPECIES } from '../world/arbol.js';
import { TEXA, cargaArboles, HOJA_CARAS, HOJA_REBOTE, hojaLejos } from '../world/texturasArboles.js';
import { FILL_DECL, useFill } from '../engine/charLight.js';
import { VIENTO } from '../world/viento.js';
import { casaDe, huecosCostado, TIERRA } from './lugarPueblo.js';
import { monte } from './monte.js';
import { conTierra } from './tierra.js';
import { matas } from './matas.js';
// EL PESO (30 nov 2026; el autor, jugando en Marañón con el móvil: «se me ha bloqueado y me ha salido del juego», y después:
// «Intenta que en móvil vaya perfectamente, pero en ordenador mantén la calidad absoluta máxima»). El lugar añadía a cada
// frontón hasta 80 texturas y 220 piezas. Ahora, EN TODAS PARTES y sin que cambie lo que se ve: lo que es igual se pinta una
// sola vez (los dos faldones de un tejado, la hoja de los árboles del mismo color, los materiales lisos) y lo menudo va
// fundido en una pieza (los barrotes, las losas y las macetas de una casa, cada copa, la hiedra, los escalones, el parque,
// las dos caras de un muro). Y SOLO EN EL MÓVIL (LIG: con el dedo, o en calidad baja): las texturas, más pequeñas cuanto
// más lejos de la cancha queda la pieza (las de cerca, enteras: el autor, ese mismo día, «hay que añadir el mayor número de
// texturas sin que sobrepase el juego»); la cara de atrás de las casas, con poco detalle; el tejado y cada copa, de una
// pieza y un material; las chimeneas, lisas; el prado, una loseta de hierba que se repite; y menos barrotes y menos hoja.
let PX = 0, NT = 0, LIG = false, CACHE = new Map(), ANTES = null, PINTADO = new Map(), YA = 0;
// (lo que pesa lo pintado: cuántas texturas y cuántos puntos, para las pruebas de peso)
const canvasTex = (T, w, h, pinta, rep) => { PX += w * h; NT++; return lienzo0(T, w, h, pinta, rep); };
/** Lo que se hace una sola vez por montaje (un material, una textura) y se reparte entre las piezas que lo piden igual */
const unico = (clave, haz) => { if (!CACHE.has(clave)) CACHE.set(clave, haz()); return CACHE.get(clave); };
// LO YA PINTADO, PARA EL MONTAJE QUE VIENE DETRÁS (2 ene 2027; el autor, en «Tu frontón»: «Cuando escoges un acabado, una grada o lo que sea, tarda mucho en cargar»; «lo he probado en el
// ordenador, en el Mac, y aun así va lento»). Cada cambio de forma —otra grada, otros focos, otra medida— monta la cancha de nuevo, y con ella se tiraba y se volvía a pintar el pueblo entero de
// alrededor, que es el mismo: 95 de las 125 texturas, las fachadas de cada casa, los tejados, el suelo de la plaza y el campo; pintarlas y subirlas otra vez a la tarjeta gráfica era casi todo
// lo que se tardaba. Ahora cada lienzo del lugar lleva una clave con TODOS los datos de los que sale (quién lo pinta, lo que mide, su semilla, sus colores): si el montaje de antes ya tenía
// uno con esa clave (pintado, buildLugar), es ese mismo, sin pintarlo ni subirlo. Lo que no se aprovecha lo suelta quien lo guardó (realVenue, game/fronton.js). tools/prueba-mifronton.mjs
// (por clave, una lista: dos piezas pueden salir de los mismos datos —las chimeneas de una casa—, y cada una lleva su lienzo)
const lienzo = (clave, haz) => { const k = (LIG ? 'm|' : 'g|') + clave, ya = ANTES?.get(k)?.pop(), t = ya || haz(); if (ya) YA++; if (!PINTADO.has(k)) PINTADO.set(k, []); PINTADO.get(k).push(t); return t; };
// LAS VENTANAS ENCENDIDAS DE NOCHE (21 dic 2026, noche; el partido al anochecer, world/sky.js partidoNoche): los cristales con luz de todas las casas del
// lugar, en una sola pieza sin texturas ni luces de verdad, que solo se dibuja cuando se hace de noche. Van barajadas: enciendeVentanas enseña más o
// menos, y así se van encendiendo una a una según oscurece. LUZ: por cristal, sus cuatro esquinas (abajo izquierda, abajo derecha, arriba izq., arriba der.)
let LUZ = [];
const LUCES = ['#e88a22', '#d97d1c', '#f0a03c', '#e0902e', '#eab060', '#e8861c', '#f2b04a', '#d98a34', '#b9c4d8'];   // (la última, la azulada, la de quien está viendo la tele)
/** Un hueco con luz: dos hojas con la carpintería en medio. en(u, v): el punto de la pared (u, v, de 0 a 1 dentro del hueco) */
const encendida = (en, k) => { const c = LUCES[Math.floor(k * 997) % LUCES.length]; LUZ.push({ c, q: [[0.08, 0.47], [0.53, 0.92]].map(([a, b]) => [en(a, 0.05), en(b, 0.05), en(a, 0.94), en(b, 0.94)]) }); };
function ventanasLuz(T, G, r) {
  if (!LUZ.length) return; const pos = [], col = [], idx = [], C0 = new T.Color();
  for (let i = LUZ.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [LUZ[i], LUZ[j]] = [LUZ[j], LUZ[i]]; }
  for (const { c, q } of LUZ) for (const p of q) { const b = pos.length / 3; C0.set(c); p.forEach((v, i) => { pos.push(v.x, v.y, v.z); const k = i < 2 ? 0.62 : 1; col.push(C0.r * k, C0.g * k, C0.b * k); }); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.name = 'ventanas-luz'; m.visible = false; m.userData.n = LUZ.length; G.add(m);
}
/** Enciende las ventanas —y las farolas— del lugar que cuelgue de un grupo: k, de 0 (de día, ninguna) a 1 (de noche, todas las que tienen luz) */
// (LAS FACHADAS EN SOMBRA —28 dic 2026—: con el sol detrás, la cal blanca de las casas salía gris de asfalto, y en las fotos, a la sombra, sigue siendo blanca: la luz del cielo y del suelo
// la aclara. Un poco de luz propia con su mismo dibujo, que se apaga con la noche)
const CAL = PILOTA ? 0.2 : 0;
export function enciendeVentanas(g, k) { g?.traverse?.(o => { if (CAL && o.material?.name === 'fachada') { o.material.emissiveIntensity = CAL * Math.max(0, 1 - k * 1.3); return; } if (o.material?.name === 'farol') { o.material.emissive.set(k > 0.12 ? '#ffc878' : '#4a4630'); o.material.emissiveIntensity = k > 0.12 ? 1.6 : 1; } if (o.name !== 'ventanas-luz') return; const n = Math.round(o.userData.n * Math.min(1, k)); o.visible = n > 0; o.geometry.setDrawRange(0, n * 12); }); }
const liso = (M, color, o) => unico(`liso|${color}|${o ? JSON.stringify(o) : ''}`, () => M({ color, roughness: 0.9, ...(o || {}) }));
/** Un color para teñir los vértices de una pieza fundida */
const C = (T, col) => unico('c|' + col, () => { const k = new T.Color(col); return [k.r, k.g, k.b]; });
const BLANCO = [1, 1, 1], MADERA = [0.5, 0.74, 0.8], TONOS = [[1, 1, 1], [0.84, 0.84, 0.84], [1.14, 1.14, 1.14]];
const mat4 = (T, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
/** Funde en una sola pieza unas cuantas geometrías, cada una puesta en su sitio (m, una matriz) y, si lo lleva, teñida por
 *  vértice (col: [r, g, b], o una función del número de vértice). Las geometrías que se le pasan se sueltan */
function junta(T, lista) {
  const pos = [], nor = [], uv = [], col = [], idx = [], v = new T.Vector3(), n3 = new T.Matrix3(), conColor = lista.some(q => q.col); let base = 0;
  for (const q of lista) { const g = q.geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; if (q.m) n3.getNormalMatrix(q.m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (q.m) v.applyMatrix4(q.m); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i); if (q.m) v.applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      if (conColor) { const c = typeof q.col === 'function' ? q.col(i) : q.col || BLANCO; col.push(c[0], c[1], c[2]); } }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); else for (let i = 0; i < P.count; i++) idx.push(i + base);
    base += P.count; g.dispose(); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (conColor) geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeBoundingSphere(); return geo;
}
/** Lo fina que va la textura de una pieza, en puntos por metro. En el ordenador, toda; en el móvil, según lo lejos que le
 *  quede a la cancha el más cercano de sus puntos (x, z, x, z…) */
const finura = (...q) => { if (!LIG) return 44; let d = 1e9; for (let i = 0; i < q.length; i += 2) d = Math.min(d, Math.hypot(q[i] - 2, q[i + 1] - 17)); return d < 30 ? 44 : d < 55 ? 32 : 20; };

const azar = (seed) => { let s = (Math.abs(Math.round(seed)) * 7919 + 13) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/** Un color más oscuro (k < 1) o más claro (k > 1) */
const tono = (hex, k) => { const f = (v) => Math.max(0, Math.min(255, Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)))), [r, g, b] = rgb(hex); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** Un ruido suave de una dimensión, que se repite: para perfiles de monte y para que las hiladas suban y bajen */
const ruido = (seed) => { const r = azar(seed), v = Array.from({ length: 64 }, () => r()); return (t) => { const x = ((t % 1) + 1) % 1 * 63, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; }; };
// --- las piedras de cada tierra: sus tonos y el color de su mortero
const PIEDRA = {
  roja: { paleta: ['#9a5c40', '#84482e', '#a86a48', '#6e3c2a', '#b07c58', '#8e6248', '#a2583c', '#b89070', '#7c5a48', '#96705a', '#c08a5c', '#6a4a3c'], llaga: '#b8a48c' },   // (la arenisca rojiza de la Berrueza: Mirafuentes, Mendaza, Asarta)
  parda: { paleta: ['#9a8c78', '#8a7c68', '#a89a84', '#7c7062', '#b0a490', '#94846e', '#a08c70'], llaga: '#c0b4a0' },
  gris: { paleta: ['#8e8e88', '#7e7f7a', '#9c9c96', '#70716c', '#a8a8a0', '#868680', '#94908a'], llaga: '#b0aea4' },   // (la caliza gris del norte: Areso, Roncal)
  dorada: { paleta: ['#b89a68', '#a88a5a', '#c4a878', '#98804e', '#ccb488', '#b09060', '#bca070'], llaga: '#d0c2a2' },
  clara: { paleta: ['#c8c0ae', '#b8b09e', '#d2cab8', '#a8a090', '#dcd4c2', '#beb6a2'], llaga: '#e0d8c8' },
};
const piedraDe = (n) => (typeof n === 'string' ? PIEDRA[n] : n) || PIEDRA.parda;

/** Mampostería: piedras desiguales, sin labrar, en hiladas que suben y bajan; cada una de su tamaño y de su tono, alguna
 *  grande que coge dos hiladas, con su llaga de mortero, el canto de arriba claro y el de abajo en sombra, y manchas
 *  grandes de humedad y de sol que igualan el paño. hilada, lo que mide de alto una piedra corriente */
function mamposteria(c, w, h, Lm, Hm, P, r, hilada = 0.3) {
  const px = w / Lm, py = h / Hm, on = ruido(Math.round(r() * 9999)), on2 = ruido(Math.round(r() * 9999)); c.fillStyle = P.llaga; c.fillRect(0, 0, w, h); c.lineJoin = 'round';
  const piedra = (xa, xb, ya, yb, k = 1) => { const x0 = xa * px, x1 = xb * px, y0 = h - yb * py, y1 = h - ya * py, W0 = x1 - x0, H0 = y1 - y0; if (W0 < 2 || H0 < 2) return; const j = Math.min(W0, H0) * 0.24, g = Math.max(0.8, Math.min(W0, H0) * 0.07);
    const col = P.paleta[(r() * P.paleta.length) | 0], q = [[x0 + g + j * r(), y0 + g + j * r()], [x0 + W0 * (0.4 + r() * 0.2), y0 + g + j * (r() - 0.5) * 0.5], [x1 - g - j * r(), y0 + g + j * r()], [x1 - g - j * r() * 0.6, y0 + H0 * (0.4 + r() * 0.2)], [x1 - g - j * r(), y1 - g - j * r()], [x0 + W0 * (0.4 + r() * 0.2), y1 - g - j * (r() - 0.5) * 0.4], [x0 + g + j * r(), y1 - g - j * r()], [x0 + g + j * r() * 0.6, y0 + H0 * (0.4 + r() * 0.2)]];
    c.fillStyle = tono(col, (0.84 + r() * 0.32) * k); c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1, g * 1.4); c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
    if (LIG && px < 22) { const e = Math.max(1, H0 * 0.17); c.fillStyle = 'rgba(255,246,226,.15)'; c.fillRect(x0 + g + j * 0.5, y0 + g + j * 0.4, W0 - 2 * g - j, e); c.fillStyle = 'rgba(20,10,4,.2)'; c.fillRect(x0 + g + j * 0.5, y1 - g - j * 0.4 - e, W0 - 2 * g - j, e); return; }
    c.save(); c.clip(); const e = Math.max(1, H0 * 0.2); let gg = c.createLinearGradient(0, y0, 0, y0 + e * 1.4); gg.addColorStop(0, 'rgba(255,246,226,.26)'); gg.addColorStop(1, 'rgba(255,246,226,0)'); c.fillStyle = gg; c.fillRect(x0, y0, W0, e * 1.4);
    gg = c.createLinearGradient(0, y1 - e * 1.6, 0, y1); gg.addColorStop(0, 'rgba(20,10,4,0)'); gg.addColorStop(1, 'rgba(20,10,4,.34)'); c.fillStyle = gg; c.fillRect(x0, y1 - e * 1.6, W0, e * 1.6);
    for (let i = 0; i < 3; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,240,215,.07)'; c.beginPath(); c.ellipse(x0 + W0 * r(), y0 + H0 * r(), W0 * (0.15 + r() * 0.25), H0 * (0.12 + r() * 0.22), r() * 3, 0, 7); c.fill(); } c.restore(); };
  const grandes = [];
  for (let y = -hilada * 0.3; y < Hm;) { const hh = hilada * (0.55 + r() * 0.95);
    for (let x = -r() * hilada; x < Lm;) { const ww = hilada * (0.7 + r() * r() * 3.2), on0 = (on(x / Lm * 3.1 + y * 0.13) - 0.5) * hilada * 0.5, on1 = (on2(x / Lm * 2.3 + y * 0.21) - 0.5) * hilada * 0.3;
      if (r() < 0.07) grandes.push([x, x + ww * 1.2, y + on0, y + hh * (1.8 + r() * 0.5) + on0]); else piedra(x, x + ww, y + on0 + on1 * 0.4, y + hh + on0 + (r() - 0.5) * hilada * 0.12);
      x += ww; }
    y += hh; }
  for (const [xa, xb, ya, yb] of grandes) { c.fillStyle = P.llaga; c.fillRect(xa * px - 1, h - yb * py - 1, (xb - xa) * px + 2, (yb - ya) * py + 2); piedra(xa, xb, ya, yb, 1.04); }
  // (las manchas del paño: la humedad de abajo, lo lavado de arriba y nubes de un tono y de otro)
  for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h, R = (0.12 + r() * 0.3) * Math.max(w, h), gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(40,24,12,.16)' : 'rgba(255,236,200,.13)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); }
  const gb = c.createLinearGradient(0, h, 0, h - 1.2 * py); gb.addColorStop(0, 'rgba(40,30,20,.3)'); gb.addColorStop(1, 'rgba(40,30,20,0)'); c.fillStyle = gb; c.fillRect(0, 0, w, h);
  grain(c, w, h, w * h / 50, 0.06); grain(c, w, h, w * h / 130, 0.05, false);
}
/** Sillería: hiladas iguales de piedra labrada, a matajunta, de junta fina; cada sillar de su tono, con su veta */
function sillares(c, w, h, Lm, Hm, P, r, hilada = 0.38) {
  const px = w / Lm, py = h / Hm; c.fillStyle = P.llaga; c.fillRect(0, 0, w, h);
  for (let y = 0, k = 0; y < Hm; y += hilada, k++) for (let x = -r() * hilada * 2; x < Lm;) { const ww = hilada * (1.5 + r() * 1.7), x0 = x * px + 0.8, y0 = h - (y + hilada) * py + 0.8, W0 = ww * px - 1.6, H0 = hilada * py - 1.6;
    c.fillStyle = tono(P.paleta[(r() * P.paleta.length) | 0], 0.9 + r() * 0.2); c.fillRect(x0, y0, W0, H0);
    let g = c.createLinearGradient(0, y0, 0, y0 + H0); g.addColorStop(0, 'rgba(255,246,226,.2)'); g.addColorStop(0.25, 'rgba(255,246,226,0)'); g.addColorStop(0.75, 'rgba(20,10,4,0)'); g.addColorStop(1, 'rgba(20,10,4,.24)'); c.fillStyle = g; c.fillRect(x0, y0, W0, H0);
    for (let i = 0; i < 2; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,240,215,.07)'; c.fillRect(x0 + W0 * r() * 0.7, y0 + H0 * r() * 0.7, W0 * (0.2 + r() * 0.3), H0 * (0.15 + r() * 0.25)); }
    x += ww; }
  for (let i = 0; i < 12; i++) { const x = r() * w, y = r() * h, R = (0.12 + r() * 0.3) * Math.max(w, h), gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(40,24,12,.1)' : 'rgba(255,236,200,.09)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); }
  grain(c, w, h, w * h / 60, 0.05);
}
/** Revoco pintado o encalado: su color, con manchas grandes muy suaves, los chorreones de debajo del alero y la humedad de abajo */
function revoco(c, w, h, Lm, Hm, col, r) {
  c.fillStyle = col; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, R = (0.12 + r() * 0.3) * Math.max(w, h), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, r() < 0.55 ? 'rgba(40,30,20,.05)' : 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  const px = w / Lm; for (let i = 0, n = Math.round(Lm * 1.2); i < n; i++) { const x = r() * w, l = (0.3 + r() * 1.4) * h / Hm, g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, `rgba(60,50,40,${0.05 + r() * 0.07})`); g.addColorStop(1, 'rgba(60,50,40,0)'); c.fillStyle = g; c.fillRect(x, 0, (0.04 + r() * 0.12) * px, l); }
  const g = c.createLinearGradient(0, h, 0, h - 0.7 * h / Hm); g.addColorStop(0, 'rgba(60,55,45,.2)'); g.addColorStop(1, 'rgba(60,55,45,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  grain(c, w, h, w * h / 60, 0.04); grain(c, w, h, w * h / 200, 0.04, false);
}
/** Ladrillo visto: hiladas finas a soga, cada ladrillo de su tono */
function ladrillo(c, w, h, Lm, Hm, col, r) {
  const px = w / Lm, py = h / Hm, hl = 0.075, ll = 0.26; c.fillStyle = '#c9bca8'; c.fillRect(0, 0, w, h);
  for (let y = 0, k = 0; y < Hm; y += hl, k++) for (let x = (k % 2) * -ll / 2; x < Lm; x += ll) { c.fillStyle = tono(col, 0.82 + r() * 0.34); c.fillRect(x * px + 0.6, h - (y + hl) * py + 0.6, ll * px - 1.2, hl * py - 1.2); }
  grain(c, w, h, w * h / 70, 0.05);
}
/** Bloque de hormigón visto, gris: hiladas de 20 cm a matajunta, con sus chorreones (los muros de Roncal) */
function bloque(c, w, h, Lm, Hm, col, r) {
  const px = w / Lm, py = h / Hm, hb = 0.2, lb = 0.4; c.fillStyle = tono(col, 0.8); c.fillRect(0, 0, w, h);
  for (let y = 0, k = 0; y < Hm; y += hb, k++) for (let x = (k % 2) * -lb / 2; x < Lm; x += lb) { c.fillStyle = tono(col, 0.9 + r() * 0.2); c.fillRect(x * px + 0.7, h - (y + hb) * py + 0.7, lb * px - 1.4, hb * py - 1.4); }
  for (let i = 0, n = Math.round(Lm * 1.6); i < n; i++) { const x = r() * w, l = (0.5 + r() * 3) * py, g = c.createLinearGradient(0, 0, 0, l); g.addColorStop(0, `rgba(30,30,30,${0.1 + r() * 0.14})`); g.addColorStop(1, 'rgba(30,30,30,0)'); c.fillStyle = g; c.fillRect(x, 0, (0.06 + r() * 0.2) * px, l); }
  grain(c, w, h, w * h / 60, 0.06);
}
/** Un muro de lo que sea: ['revoco', color] | ['piedra', cuál, hilada] | ['sillar', cuál, hilada] | ['ladrillo', color] | ['bloque', color] */
function pintaMuro(c, w, h, Lm, Hm, muro, r) {
  const [tipo, a, b] = Array.isArray(muro) ? muro : ['revoco', muro];
  if (tipo === 'piedra') mamposteria(c, w, h, Lm, Hm, piedraDe(a), r, b || 0.26);
  else if (tipo === 'sillar') sillares(c, w, h, Lm, Hm, piedraDe(a), r, b || 0.38);
  else if (tipo === 'ladrillo') ladrillo(c, w, h, Lm, Hm, a || '#a8553c', r);
  else if (tipo === 'bloque') bloque(c, w, h, Lm, Hm, a || '#8c8c88', r);
  else revoco(c, w, h, Lm, Hm, a || '#efece4', r);
}
const colorDe = (muro) => { const [tipo, a] = Array.isArray(muro) ? muro : ['revoco', muro]; return tipo === 'piedra' || tipo === 'sillar' ? piedraDe(a).paleta[0] : a || '#efece4'; };

/** Tejado de teja árabe: los canales y las cobijas a lo largo de la caída, cada teja de su tono, la sombra de cada hilada y
 *  algo de liquen. Lm, a lo largo del alero; Hm, la caída. girada: las tejas corren de lado (el faldón de un piñón) */
function tejas(c, w, h, Lm, Hm, col, r, girada = false) {
  if (girada) { c.save(); c.translate(w, 0); c.rotate(Math.PI / 2); tejas(c, h, w, Hm, Lm, col, r); c.restore(); return; }
  const px = w / Lm, py = h / Hm, paso = 0.23, fila = 0.42; c.fillStyle = tono(col, 0.5); c.fillRect(0, 0, w, h);
  for (let x = 0; x < Lm; x += paso) { const X = x * px, g = c.createLinearGradient(X, 0, X + paso * px, 0);
    g.addColorStop(0, tono(col, 0.52)); g.addColorStop(0.22, tono(col, 0.95)); g.addColorStop(0.45, tono(col, 1.16)); g.addColorStop(0.7, tono(col, 0.9)); g.addColorStop(1, tono(col, 0.5)); c.fillStyle = g; c.fillRect(X, 0, paso * px + 0.5, h);
    for (let y = -r() * fila; y < Hm; y += fila) { const t = r(); c.fillStyle = t < 0.5 ? `rgba(0,0,0,${t * 0.26})` : `rgba(255,225,190,${(t - 0.5) * 0.3})`; c.fillRect(X + paso * px * 0.12, y * py, paso * px * 0.76, fila * py);
      c.fillStyle = 'rgba(20,10,6,.3)'; c.fillRect(X + paso * px * 0.1, (y + fila) * py - 1.2, paso * px * 0.8, 1.6); } }
  for (let i = 0, n = Math.round(Lm * Hm * 0.5); i < n; i++) { c.fillStyle = r() < 0.5 ? 'rgba(170,170,120,.16)' : 'rgba(60,50,40,.14)'; c.beginPath(); c.ellipse(r() * w, r() * h, (0.1 + r() * 0.3) * px, (0.08 + r() * 0.2) * py, 0, 0, 7); c.fill(); }
  grain(c, w, h, w * h / 70, 0.06);
}

/** Un hueco de fachada: [u, y, ancho, alto, tipo, extra]. u, su centro a lo largo de la fachada; y, a qué altura empieza.
 *  tipo: 'v' ventana, 'b' puerta de balcón, 'p' puerta, 'pt' portón, 'o' ventanuco, 'm' mural de azulejos, 'c' cartel.
 *  De la fachada salen su marco (un color, o ['sillar', color]: dovelas largas y cortas), sus contraventanas y su carpintería */
function hueco(c, px, py, Y, [u, y, ww, hh, tipo = 'v', ex = {}], F, r) {
  const x0 = (u - ww / 2) * px, x1 = (u + ww / 2) * px, y0 = Y(y + hh), y1 = Y(y), W0 = x1 - x0, H0 = y1 - y0, marco = ex.marco ?? F.marco, carp = ex.carp || F.carp || '#ece8de';
  if (tipo === 'm') {   // (el mural: azulejos de colores con su cenefa)
    c.fillStyle = '#e8e2d0'; c.fillRect(x0 - 3, y0 - 3, W0 + 6, H0 + 6); const nx = ex.nx || 5, ny = ex.ny || 2, cols = ex.colores || ['#e8c23a', '#3a6ab8', '#e8e4dc', '#2a4a88', '#c8442c', '#6a9a4a'];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const X = x0 + W0 * i / nx, Yy = y0 + H0 * j / ny, w1 = W0 / nx - 2, h1 = H0 / ny - 2; c.fillStyle = cols[(i * 3 + j * 5) % cols.length]; c.fillRect(X + 1, Yy + 1, w1, h1);
      c.fillStyle = cols[(i + j * 2 + 1) % cols.length]; c.beginPath(); c.arc(X + 1 + w1 / 2, Yy + 1 + h1 / 2, Math.min(w1, h1) * 0.3, 0, 7); c.fill(); c.fillStyle = 'rgba(30,30,60,.5)'; c.beginPath(); c.arc(X + 1 + w1 / 2, Yy + 1 + h1 * 0.42, Math.min(w1, h1) * 0.13, 0, 7); c.fill(); }
    return; }
  if (tipo === 'c') { c.fillStyle = ex.color || '#e8e4d8'; c.fillRect(x0, y0, W0, H0); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(x0, y0, W0, H0); return; }
  if (tipo === 'a') {   // (un arco de medio punto: las dovelas alrededor y, dentro, lo oscuro del paso, con sus peldaños si los tiene, o su puerta)
    const R = W0 / 2, yc = y0 + R, arco = (k) => { c.beginPath(); c.moveTo(x0 - k, y1); c.lineTo(x0 - k, yc); c.arc(x0 + R, yc, R + k, Math.PI, 0); c.lineTo(x1 + k, y1); c.closePath(); };
    const dv = ex.dovela || (Array.isArray(marco) ? marco[1] : marco) || '#b0a898', k = 0.24 * px; arco(k); c.fillStyle = dv; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let i = 0; i <= 9; i++) { const a = Math.PI + Math.PI * i / 9; c.beginPath(); c.moveTo(x0 + R + Math.cos(a) * R, yc + Math.sin(a) * R); c.lineTo(x0 + R + Math.cos(a) * (R + k), yc + Math.sin(a) * (R + k)); c.stroke(); }
    arco(0); if (ex.puerta) { c.fillStyle = ex.puerta; c.fill(); c.save(); arco(0); c.clip(); c.strokeStyle = 'rgba(0,0,0,.3)'; for (let xx = x0; xx < x1; xx += 0.16 * px) { c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx, y1); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x0 + R - 0.8, y0, 1.6, H0); c.restore(); }
    else { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#0e0e10'); g.addColorStop(1, '#2a2824'); c.fillStyle = g; c.fill(); if (ex.peldanos) { c.save(); arco(0); c.clip(); for (let i = 0; i < ex.peldanos; i++) { c.fillStyle = tono('#8a857a', 0.5 + i * 0.12); c.fillRect(x0, y1 - (i + 1) * 0.2 * py, W0, 0.2 * py - 1); } c.restore(); } }
    return; }
  // (el marco: de un color, liso; o de sillares, unos largos y otros cortos, como en las casas de la Berrueza)
  if (Array.isArray(marco)) { const col = marco[1] || '#8a4a3c', m = 0.2 * px, hb = 0.3 * py; let k = 0;
    for (let yy = y1; yy > y0 - hb * 0.5; yy -= hb, k++) { const l = m * (k % 2 ? 1.7 : 1); c.fillStyle = tono(col, 0.88 + r() * 0.24); c.fillRect(x0 - l, yy - hb + 1, l, hb - 2); c.fillStyle = tono(col, 0.88 + r() * 0.24); c.fillRect(x1, yy - hb + 1, l, hb - 2); }
    c.fillStyle = tono(col, 0.95); c.fillRect(x0 - m * 1.7, y0 - 0.26 * py, W0 + m * 3.4, 0.26 * py); if (tipo === 'v' || tipo === 'o') c.fillRect(x0 - m * 1.3, y1, W0 + m * 2.6, 0.12 * py); }
  else if (marco) { const m = 0.13 * px; c.fillStyle = marco; c.fillRect(x0 - m, y0 - m, W0 + 2 * m, H0 + (tipo === 'v' || tipo === 'o' ? 2 * m : m)); if (tipo === 'v') { c.fillStyle = tono(marco, 0.8); c.fillRect(x0 - m * 1.5, y1 + m * 0.4, W0 + m * 3, m * 0.8); } }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 - 1, y0 - 1, W0 + 2, H0 + 2);   // (la sombra del hueco, que está metido en el muro)
  if (tipo === 'p' || tipo === 'pt') {   // (puerta o portón de madera, de tablas, con su tirador; el portón, de dos hojas)
    const col = ex.color || F.puerta || '#5a3a26'; c.fillStyle = col; c.fillRect(x0, y0 + 2, W0, H0 - 2);
    const n = Math.max(3, Math.round(ww / 0.16)); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (let k = 1; k < n; k++) { c.beginPath(); c.moveTo(x0 + W0 * k / n, y0 + 2); c.lineTo(x0 + W0 * k / n, y1); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x0, y0 + 2, W0, H0 * 0.5);
    if (tipo === 'pt') { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x0 + W0 / 2 - 0.8, y0 + 2, 1.6, H0); }
    c.fillStyle = '#c8b070'; c.beginPath(); c.arc(x0 + W0 * (tipo === 'pt' ? 0.45 : 0.82), y0 + H0 * 0.52, Math.max(1.2, 0.035 * px), 0, 7); c.fill();
    return; }
  if (tipo === 'o') { c.fillStyle = '#1c1e22'; c.fillRect(x0, y0, W0, H0); if (ex.reja) { c.strokeStyle = '#0c0c0e'; c.lineWidth = 1.2; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(x0 + W0 * k / 3, y0); c.lineTo(x0 + W0 * k / 3, y1); c.stroke(); } } return; }
  if (ex.cerrada || F.cerradas) {   // (con la persiana o la contraventana echada)
    const col = ex.contras || F.contras || '#7a5a3c'; c.fillStyle = col; c.fillRect(x0, y0, W0, H0); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (let yy = y0 + 3; yy < y1; yy += Math.max(2.5, 0.09 * py)) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 + W0 / 2 - 0.6, y0, 1.2, H0); }
  else {   // (el cristal, oscuro, con el reflejo del cielo, su carpintería y, dentro, la cortina)
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#39485a'); g.addColorStop(0.45, '#1e2630'); g.addColorStop(1, '#2c3642'); c.fillStyle = g; c.fillRect(x0, y0, W0, H0);
    if (r() < 0.6) { c.fillStyle = 'rgba(235,230,215,.5)'; c.fillRect(x0 + 1, y0 + 1, W0 - 2, H0 * (0.25 + r() * 0.3)); }
    c.fillStyle = 'rgba(190,215,240,.22)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + W0 * 0.7, y0); c.lineTo(x0, y0 + H0 * 0.6); c.closePath(); c.fill();
    const m = Math.max(1.3, 0.05 * px); c.fillStyle = carp; c.fillRect(x0, y0, W0, m); c.fillRect(x0, y1 - m, W0, m); c.fillRect(x0, y0, m, H0); c.fillRect(x1 - m, y0, m, H0); c.fillRect(x0 + W0 / 2 - m / 2, y0, m, H0); if (hh > 1.25) c.fillRect(x0, y0 + H0 * 0.34, W0, m * 0.8); }
  const contras = ex.contras ?? F.contras;   // (las contraventanas abiertas, una a cada lado, de lamas)
  if (contras && !ex.cerrada && !F.cerradas && tipo !== 'b' && ex.contras !== false) for (const sg of [-1, 1]) { const cw = W0 * 0.46, cx0 = sg < 0 ? x0 - cw - 1 : x1 + 1; c.fillStyle = contras; c.fillRect(cx0, y0, cw, H0); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let yy = y0 + 3; yy < y1; yy += Math.max(2.5, 0.08 * py)) { c.beginPath(); c.moveTo(cx0 + 1, yy); c.lineTo(cx0 + cw - 1, yy); c.stroke(); } c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(cx0 + 0.5, y0 + 0.5, cw - 1, H0 - 1); }
  if (ex.reja || (F.rejas && y < 2.2 && tipo === 'v')) { c.strokeStyle = '#141416'; c.lineWidth = Math.max(1, 0.03 * px); for (let k = 0; k <= 5; k++) { c.beginPath(); c.moveTo(x0 + W0 * k / 5, y0); c.lineTo(x0 + W0 * k / 5, y1); c.stroke(); } for (const t of [0.3, 0.7]) { c.beginPath(); c.moveTo(x0, y0 + H0 * t); c.lineTo(x1, y0 + H0 * t); c.stroke(); } }
  if (ex.flores || (F.flores && tipo === 'v' && r() < F.flores)) { for (let k = 0; k < 9; k++) { c.fillStyle = ['#d8344a', '#e86a8a', '#f0f0e8', '#e8a23a', '#4a8a3a', '#3f7a34'][(k + ((u * 7) | 0)) % 6]; c.beginPath(); c.arc(x0 + W0 * (0.06 + 0.88 * ((k * 0.37) % 1)), y1 - (0.06 + ((k * 0.61) % 1) * 0.16) * py, Math.max(1.5, 0.06 * px), 0, 7); c.fill(); } }
}

/** Lo que da fondo a un hueco: está metido un palmo en el muro, así que el dintel y una jamba le echan sombra, la otra jamba enseña su
 *  canto claro, el alféizar vuela y, por debajo, la lluvia deja su chorretón. Se pinta después del hueco, encima */
function hondura(c, px, py, Y, [u, y, ww, hh, tipo = 'v', ex = {}], F, r) {
  if (tipo === 'm' || tipo === 'c') return; const x0 = (u - ww / 2) * px, x1 = (u + ww / 2) * px, y0 = Y(y + hh), y1 = Y(y), arco = tipo === 'a', hs = Math.min(0.2, hh * 0.22) * py, ws = Math.min(0.13, ww * 0.2) * px;
  c.save(); c.beginPath(); if (arco) { const R = (x1 - x0) / 2; c.moveTo(x0, y1); c.lineTo(x0, y0 + R); c.arc(x0 + R, y0 + R, R, Math.PI, 0); c.lineTo(x1, y1); c.closePath(); } else c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  const g = c.createLinearGradient(0, y0, 0, y0 + hs * (arco ? 3.2 : 1.5)); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(0.6, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, hs * 3.2);
  const g2 = c.createLinearGradient(x0, 0, x0 + ws * 1.4, 0); g2.addColorStop(0, 'rgba(0,0,0,.6)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x0, y0, ws * 1.4, y1 - y0);
  c.fillStyle = 'rgba(255,248,232,.30)'; c.fillRect(x1 - Math.max(1.2, ws * 0.32), y0 + hs, ws, y1 - y0); c.restore();
  if (tipo === 'v' || tipo === 'o') { const v = 0.1 * px, ha = Math.max(2, 0.07 * py); c.fillStyle = 'rgba(255,250,238,.55)'; c.fillRect(x0 - v, y1, x1 - x0 + 2 * v, ha * 0.55); c.fillStyle = 'rgba(0,0,0,.36)'; c.fillRect(x0 - v, y1 + ha, x1 - x0 + 2 * v, ha * 0.9);
    for (const xx of [x0 - v * 0.6, x1 - v * 0.2]) { const l = (0.35 + r() * 0.75) * py, q = c.createLinearGradient(0, y1 + ha, 0, y1 + ha + l); q.addColorStop(0, 'rgba(50,42,32,.26)'); q.addColorStop(1, 'rgba(50,42,32,0)'); c.fillStyle = q; c.fillRect(xx, y1 + ha, v * 0.8, l); } }
  const contras = ex.contras ?? F.contras; if (contras && !ex.cerrada && !F.cerradas && tipo === 'v') { const cw = (x1 - x0) * 0.46; c.fillStyle = 'rgba(0,0,0,.34)'; for (const xx of [x0 - cw - 1, x1 + 1]) c.fillRect(xx + 1, y1, cw, Math.max(2, 0.06 * py)); c.fillRect(x1 + 1 + cw, y0 + 0.05 * py, Math.max(1.5, 0.05 * px), y1 - y0); }
}

/** Una fachada entera: el muro, el zócalo, las esquinas de sillar, los huecos y la sombra del alero. pico: lo que sube el
 *  piñón por encima del alero, si esta cara lo tiene */
function fachada(c, w, h, Lm, Hm, F, r, pico = 0) {
  const px = w / Lm, py = h / Hm, Y = (y) => h - y * py; pintaMuro(c, w, h, Lm, Hm, F.muro, r);
  if (F.zocalo) { const [za, zm] = F.zocalo; c.save(); c.beginPath(); c.rect(0, Y(za), w, za * py + 1); c.clip(); pintaMuro(c, w, h, Lm, Hm, zm, r); c.restore(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, Y(za) - 1, w, 1.6); }
  if (F.franjas) for (const [ya, yb, col] of F.franjas) { c.fillStyle = col; c.fillRect(0, Y(yb), w, (yb - ya) * py); }   // (franjas pintadas: la imposta, el zócalo de color)
  if (F.esquinas) { const col = F.esquinas, hb = 0.32 * py; let k = 0; for (let yy = h; yy > Y(Hm - pico) - hb; yy -= hb, k++) { const l = (k % 2 ? 0.62 : 0.36) * px; c.fillStyle = tono(col, 0.86 + r() * 0.26); c.fillRect(0, yy - hb + 1, l, hb - 2); c.fillStyle = tono(col, 0.86 + r() * 0.26); c.fillRect(w - l, yy - hb + 1, l, hb - 2); } }
  for (const hu of F.huecos || []) { hueco(c, px, py, Y, hu, F, r); hondura(c, px, py, Y, hu, F, r); }
  // (el pie del muro: lo que salpica la lluvia y la humedad que sube, cada palmo a su altura)
  for (let x = 0; x < w;) { const an = (0.12 + r() * 0.5) * px, al = (0.12 + r() * r() * 0.75) * py, g = c.createLinearGradient(0, h, 0, h - al); g.addColorStop(0, 'rgba(52,50,34,.34)'); g.addColorStop(1, 'rgba(52,50,34,0)'); c.fillStyle = g; c.fillRect(x, h - al, an, al); x += an; }
  if (!pico) { const g = c.createLinearGradient(0, 0, 0, 0.55 * py); g.addColorStop(0, 'rgba(0,0,0,.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 0.55 * py); }
}

const TEX = (T, Lm, Hm, pinta, k = 44) => { const kk = Math.min(LIG ? k : 44, (LIG ? 896 : 1024) / Math.max(Lm, Hm, 1)); return canvasTex(T, Math.max(32, Math.round(Lm * kk)), Math.max(32, Math.round(Hm * kk)), pinta); };
/** Una pared plana con el perfil de arriba que haga falta: recta (hA = hB), en cuesta (hA ≠ hB) o con piñón (hM, en medio) */
function pared(T, L, hA, hB, hM, mat) {
  const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(L, 0); s.lineTo(L, hB); if (hM) s.lineTo(L / 2, hM); s.lineTo(0, hA); s.closePath();
  const geo = new T.ShapeGeometry(s), H = Math.max(hA, hB, hM || 0), uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / L, pos.getY(i) / H);
  const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

/** Una casa entera, con sus cuatro fachadas, su tejado de teja con alero, sus chimeneas y sus balcones de hierro */
function casa(T, M, g, p, seed) {
  const r = azar(seed), [ax, az] = p.a, [bx, bz] = p.b, an = Math.hypot(bx - ax, bz - az), fo = p.fondo || 8, alto = p.alto || 6.5;
  const G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'casa'; g.add(G);
  // (kt, lo fina que va su textura; menudo, lo pequeño y liso de la casa —losas, macetas, remates de chimenea—, que acaba en una
  // sola pieza teñida por vértice; hierros, los barrotes de todos sus balcones, otra)
  const kt = finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2), menudo = [], hierros = {}, iguales = new Map();
  const tj = { tipo: 'dos', alto: Math.min(2.6, fo * 0.2), vuelo: 0.55, color: '#a4553c', ...(p.tejado || {}) }, rise = tj.tipo === 'plano' ? 0 : tj.alto, una = tj.tipo === 'una', pin = tj.tipo === 'pinon';
  const F0 = { muro: p.muro || '#efece4', zocalo: p.zocalo, esquinas: p.esquinas, marco: p.marco, contras: p.contras, carp: p.carp, puerta: p.puerta, rejas: p.rejas, flores: p.flores, franjas: p.franjas, cerradas: p.cerradas };
  // (lo que mide de alto cada cara: [en su extremo izquierdo, en el derecho, en el pico]; hT y hF, la trasera y la delantera)
  const lat = una && (tj.cae === 'izq' || tj.cae === 'der'), hI = lat && tj.cae === 'der' ? alto + rise : alto, hD = lat && tj.cae === 'izq' ? alto + rise : alto;   // (a un agua de lado: lo que mide por la izquierda y por la derecha)
  const hF = alto, hT = lat ? alto : una ? alto + (tj.cae === 'atras' ? -rise : rise) : alto;
  const caras = lat ? { frente: [an, hI, hD, 0], atras: [an, hD, hI, 0], izq: [fo, hI, hI, 0], der: [fo, hD, hD, 0] }
    : { frente: [an, hF, hF, pin ? alto + rise : 0], atras: [an, hT, hT, pin ? alto + rise : 0], izq: [fo, hT, hF, !una && !pin ? alto + rise : 0], der: [fo, hF, hT, !una && !pin ? alto + rise : 0] };
  const huecos = { frente: p.huecos, atras: p.huecosAtras, izq: p.huecosIzq, der: p.huecosDer };
  for (const [k, [L, hA, hB, hM]] of Object.entries(caras)) { const H = Math.max(hA, hB, hM || 0), F = { ...F0, ...(p[k] || {}), huecos: huecos[k] || (p[k] || {}).huecos || [] }, sd = seed * 13 + k.length * 7 + L;
    const ry = k === 'atras' ? Math.PI : k === 'izq' ? -Math.PI / 2 : k === 'der' ? Math.PI / 2 : 0, ox = k === 'atras' || k === 'der' ? an : 0, oz = k === 'atras' || k === 'izq' ? -fo : 0;
    // (en el móvil, las caras sin huecos que miden lo mismo —los dos costados— llevan una sola textura; y la de atrás, que
    // desde la cancha no se ve, casi sin detalle)
    const lisa = LIG && !F.huecos.length && k !== 'frente', res = lisa && k === 'atras' ? 14 : kt, clave = lisa ? `${res}|${Math.round(L * 4)}|${Math.round(H * 4)}|${JSON.stringify([F.muro, F.zocalo, F.esquinas, F.franjas])}` : '';
    let mt = lisa && iguales.get(clave);
    if (!mt) { mt = M({ map: lienzo(`fa|${res}|${L}|${H}|${sd}|${hM ? hM - Math.min(hA, hB) : Math.abs(hA - hB)}|${JSON.stringify(F)}`, () => TEX(T, L, H, (c, w, h) => fachada(c, w, h, L, H, F, azar(sd), hM ? hM - Math.min(hA, hB) : Math.abs(hA - hB)), res)), roughness: 0.94 }); if (CAL) { mt.name = 'fachada'; mt.emissive.set('#ffffff'); mt.emissiveMap = mt.map; mt.emissiveIntensity = CAL; } if (lisa) iguales.set(clave, mt); }
    const m = pared(T, L, hA, hB, hM, mt); m.rotation.y = ry; m.position.set(ox, 0, oz); G.add(m);
    // (los balcones: su losa y su barandilla de barrotes de hierro, de verdad, con sus macetas)
    const aCasa = new T.Matrix4().makeRotationY(ry).setPosition(ox, 0, oz);
    // (de noche, casi la mitad de sus ventanas, con luz: ventanasLuz)
    if (k !== 'atras' && !F.cerradas) { G.updateMatrix(); const aG = G.matrix.clone().multiply(aCasa); let q = Math.abs(Math.round(sd * 31)) % 1000 / 1000;
      for (const [u, y, ww, hh, tipo = 'v', ex = {}] of F.huecos) { q = (q * 7.13 + 0.317) % 1; if ((tipo === 'v' || tipo === 'b') && !ex.cerrada && q < 0.46) encendida((a, b) => new T.Vector3(u - ww / 2 + ww * a, y + hh * b, 0.03).applyMatrix4(aG), q); } }
    const pon = (lista, geo, x, y, z, col, sy = 1) => lista.push({ geo, m: aCasa.clone().multiply(mat4(T, x, y, z, 0, 0, 0, 1, sy, 1)), col });
    for (const [u0, y, ww, , tipo, ex = {}] of F.huecos) if (tipo === 'b' && y > 1 && ex.balcon !== false) { const u = ex.bu ?? u0, bw = (ex.balcon || ww + 0.7), bd = 0.62, H0 = (hierros[ex.hierro || '#1c1c20'] ||= []), paso = LIG ? 0.2 : 0.13;
      pon(menudo, new T.BoxGeometry(bw, 0.1, bd), u, y - 0.05, bd / 2, C(T, ex.losa || '#b9b2a4'));
      for (const yy of [y + 0.08, y + 0.98]) { pon(H0, new T.BoxGeometry(bw, 0.035, 0.035), u, yy, bd - 0.03); for (const sg of [-1, 1]) pon(H0, new T.BoxGeometry(0.035, 0.035, bd), u + sg * (bw / 2 - 0.02), yy, bd / 2); }
      for (let x = -bw / 2 + 0.02; x <= bw / 2; x += paso) pon(H0, new T.BoxGeometry(0.02, 0.9, 0.02), u + x, y + 0.53, bd - 0.03);
      for (const sg of [-1, 1]) for (let z = 0.12; z < bd - 0.05; z += paso) pon(H0, new T.BoxGeometry(0.02, 0.9, 0.02), u + sg * (bw / 2 - 0.02), y + 0.53, z);
      if (ex.macetas || p.macetas) { const flor = ['#d8344a', '#e86a8a', '#f4f0e6', '#e8a23a', '#c83aa0'];
        for (let x = -bw / 2 + 0.22, i = 0; x < bw / 2 - 0.1; x += 0.36 + r() * 0.18, i++) { pon(menudo, new T.CylinderGeometry(0.1, 0.075, 0.16, 7), u + x, y + 1.1, bd - 0.03, C(T, '#a8583a'));
          pon(menudo, new T.IcosahedronGeometry(0.17 + r() * 0.08, 0), u + x, y + 1.32, bd - 0.03, C(T, '#4a8a3a'), 0.8);
          pon(menudo, new T.IcosahedronGeometry(0.085, 0), u + x + (r() - 0.5) * 0.14, y + 1.46, bd + 0.02, C(T, flor[i % flor.length])); } }
    }
  }
  for (const [col, lista] of Object.entries(hierros)) { const m = new T.Mesh(junta(T, lista), liso(M, col, { roughness: 0.6, metalness: 0.4 })); m.castShadow = !LIG; m.name = 'barandillas'; G.add(m); }
  // --- el tejado: los faldones de teja, con su vuelo, la cumbrera y el canto de madera del alero. Cada faldón:
  // [largo, ancho, si la caída va a lo largo, x, y, z, giro en x, giro en z]; los dos de una casa, con la misma textura
  const vu = tj.vuelo, vl = tj.lado ?? 0.3, FAL = []; let cumbrera = null;
  if (tj.tipo === 'plano') { const m = new T.Mesh(new T.BoxGeometry(an + 0.2, 0.25, fo + 0.2), liso(M, tj.color)); m.position.set(an / 2, alto + 0.12, -fo / 2); m.castShadow = true; G.add(m); }
  else if (lat) { const sg = tj.cae === 'izq' ? 1 : -1, a = Math.atan2(rise, an), sl = (an + 2 * vl) / Math.cos(a); FAL.push([sl, fo + 2 * vu, true, an / 2, alto + rise / 2 + 0.07, -fo / 2, 0, sg * a]); }
  else if (una) { const sg = tj.cae === 'atras' ? -1 : 1, a = Math.atan2(rise, fo), sl = (fo + 2 * vu) / Math.cos(a); FAL.push([an + 2 * vl, sl, false, an / 2, alto + sg * rise / 2 + 0.07, -fo / 2, sg * a, 0]); }
  else if (pin) { const a = Math.atan2(rise, an / 2), sl = (an / 2 + vl) / Math.cos(a); cumbrera = [0.34, 0.12, fo + 2 * vu];
    for (const sg of [-1, 1]) FAL.push([sl, fo + 2 * vu, true, an / 2 + sg * (an / 2 + vl) / 2, alto + rise - (sl / 2) * Math.sin(a) + 0.08, -fo / 2, 0, -sg * a]); }
  else { const a = Math.atan2(rise, fo / 2), sl = (fo / 2 + vu) / Math.cos(a); cumbrera = [an + 2 * vl, 0.12, 0.34];
    for (const sg of [-1, 1]) FAL.push([an + 2 * vl, sl, false, an / 2, alto + rise - (sl / 2) * Math.sin(a) + 0.08, -fo / 2 + sg * (fo / 2 + vu) / 2, sg * a, 0]); }
  if (FAL.length) { const [Lx, Lz, girada] = FAL[0], tex = lienzo(`te|${kt}|${Lx}|${Lz}|${tj.color}|${seed}|${girada}`, () => TEX(T, Lx, Lz, (c, w, h) => tejas(c, w, h, Lx, Lz, tj.color, azar(seed * 3 + Lx * 5 + Lz), girada), kt));
    if (LIG) {   // (en el móvil, una pieza y un material: la teja por arriba y, teñida de oscuro, el canto y lo de debajo)
      const pz = FAL.map(([lx, lz, , x, y, z, rx, rz]) => ({ geo: new T.BoxGeometry(lx, 0.13, lz), m: mat4(T, x, y, z, rx, 0, rz), col: (i) => (i >= 8 && i < 12 ? BLANCO : MADERA) }));
      if (cumbrera) pz.push({ geo: new T.BoxGeometry(...cumbrera), m: mat4(T, an / 2, alto + rise + 0.14, -fo / 2), col: [0.7, 0.7, 0.7] });
      const m = new T.Mesh(junta(T, pz), M({ map: tex, roughness: 0.86, vertexColors: true })); m.castShadow = true; m.receiveShadow = true; m.name = 'tejado'; G.add(m); }
    else { const mt = M({ map: tex, roughness: 0.86 }), canto = liso(M, tj.canto || '#4a3626'), bajo = liso(M, tj.bajo || '#5a4432', { roughness: 0.95 });
      for (const [lx, lz, , x, y, z, rx, rz] of FAL) { const m = new T.Mesh(new T.BoxGeometry(lx, 0.13, lz), [canto, canto, mt, bajo, canto, canto]); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; m.receiveShadow = true; m.name = 'tejado'; G.add(m); }
      if (cumbrera) { const cb = new T.Mesh(new T.BoxGeometry(...cumbrera), liso(M, tono(tj.color, 0.85), { roughness: 0.86 })); cb.position.set(an / 2, alto + rise + 0.14, -fo / 2); G.add(cb); } } }
  // --- el canalón del alero de delante y su bajante, pegada a la esquina que no tenga huecos
  if (p.canalon !== false && (tj.tipo === 'dos' || (una && !lat && tj.cae !== 'atras'))) { const pen = tj.tipo === 'dos' ? rise / (fo / 2) : rise / fo, za = vu + 0.05, ya = alto - vu * pen + 0.03, zinc = C(T, p.canalon || (seed % 3 ? '#85878a' : '#7d5a48')), libre = (x) => !(p.huecos || []).some(([u, , ww]) => Math.abs(u - x) < ww / 2 + 0.55);
    menudo.push({ geo: new T.CylinderGeometry(0.075, 0.075, an + 2 * vl, 6), m: mat4(T, an / 2, ya, za, 0, 0, Math.PI / 2), col: zinc }); const xb = [an - 0.16, 0.16].find(libre);
    if (xb != null) { const yb = ya - 0.42, L = Math.hypot(za - 0.07, ya - yb); menudo.push({ geo: new T.CylinderGeometry(0.045, 0.045, L, 6), m: mat4(T, xb, (ya + yb) / 2, (za + 0.07) / 2, Math.atan2(za - 0.07, ya - yb)), col: zinc }, { geo: new T.CylinderGeometry(0.045, 0.045, yb, 6), m: mat4(T, xb, yb / 2, 0.07), col: zinc }); } }
  // --- las chimeneas: [a lo largo de la fachada, a lo hondo (0 delante, 1 detrás), lo que sobresale, su color]
  for (const [u, k = 0.5, hc = 1.2, col] of p.chimeneas || []) { const zc = -fo * k, yr = lat ? alto + rise * (tj.cae === 'izq' ? u / an : 1 - u / an) : pin ? alto + rise * (1 - Math.abs(u - an / 2) / (an / 2)) : una ? alto + (tj.cae === 'atras' ? -1 : 1) * rise * k : alto + rise * (1 - Math.abs(k - 0.5) * 2);
    if (LIG) menudo.push({ geo: new T.BoxGeometry(0.6, hc + 0.6, 0.6), m: mat4(T, u, yr + hc / 2 - 0.1, zc), col: C(T, colorDe(col || p.muro || '#efece4')) });
    else { const cm = M({ map: lienzo(`ch|${hc}|${seed + u}|${JSON.stringify(col || p.muro || '#efece4')}`, () => TEX(T, 0.6, hc + 0.6, (c, w, h) => pintaMuro(c, w, h, 0.6, hc + 0.6, col || p.muro || '#efece4', azar(seed + u)))), roughness: 0.94 });
      const ch = new T.Mesh(new T.BoxGeometry(0.6, hc + 0.6, 0.6), cm); ch.position.set(u, yr + hc / 2 - 0.1, zc); ch.castShadow = true; G.add(ch); }
    menudo.push({ geo: new T.BoxGeometry(0.82, 0.08, 0.82), m: mat4(T, u, yr + hc + 0.24, zc), col: C(T, '#8a8478') }, { geo: new T.ConeGeometry(0.5, 0.3, 4), m: mat4(T, u, yr + hc + 0.52, zc, 0, Math.PI / 4), col: C(T, tono(tj.color, 0.9)) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) menudo.push({ geo: new T.BoxGeometry(0.1, 0.22, 0.1), m: mat4(T, u + sx * 0.26, yr + hc + 0.36, zc + sz * 0.26), col: C(T, '#8a8478') }); }
  if (menudo.length) { const m = new T.Mesh(junta(T, menudo), unico('menudo', () => M({ vertexColors: true, roughness: 0.9 }))); m.castShadow = true; m.name = 'menudo'; G.add(m); }
  return G;
}

/** Un muro o una tapia de a a b: de piedra, de bloque o revocado, por las dos caras, con su albardilla */
function muro(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), h = p.alto || 1.6, gr = p.grosor || 0.45, h2 = p.alto2 ?? h;
  const G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'muro'; g.add(G);
  const kt = p.fino || finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2);
  const Hx = Math.max(h, h2), mt = M({ map: lienzo(`mu|${kt}|${L}|${Hx}|${seed}|${JSON.stringify([p.muro, p.huecos, p.esquinas, p.zocalo, p.marco])}`, () => TEX(T, L, Hx, (c, w, hh) => (p.huecos || p.esquinas || p.zocalo ? fachada(c, w, hh, L, Hx, { muro: p.muro || ['piedra', 'parda'], huecos: p.huecos, esquinas: p.esquinas, zocalo: p.zocalo, marco: p.marco }, azar(seed), 1) : pintaMuro(c, w, hh, L, Hx, p.muro || ['piedra', 'parda'], azar(seed))), kt)), roughness: 0.95 });
  const f = pared(T, L, h, h2, 0, mt), t = pared(T, L, h2, h, 0, mt), caras = new T.Mesh(junta(T, [{ geo: f.geometry, m: mat4(T, 0, 0, gr / 2) }, { geo: t.geometry, m: mat4(T, L, 0, -gr / 2, 0, Math.PI) }]), mt); caras.castShadow = true; caras.receiveShadow = true; G.add(caras);
  const a = Math.atan2(h2 - h, L), tapa = [{ geo: new T.BoxGeometry(Math.hypot(L, h2 - h) + 0.06, p.albardilla ? 0.1 : 0.04, gr + (p.albardilla ? 0.14 : 0)), m: mat4(T, L / 2, (h + h2) / 2 + (p.albardilla ? 0.05 : 0.02), 0, 0, 0, a) }];
  for (const [x, hh] of [[0, h], [L, h2]]) tapa.push({ geo: new T.PlaneGeometry(gr, hh), m: mat4(T, x, hh / 2, 0, 0, x ? Math.PI / 2 : -Math.PI / 2) });
  const cap = new T.Mesh(junta(T, tapa), liso(M, p.albardilla || colorDe(p.muro || ['piedra', 'parda']), { roughness: 0.95 })); cap.castShadow = true; G.add(cap);
  return G;
}

// --- árboles ------------------------------------------------------------------------------------------------------------
const hojas = (T, col, seed, flor) => canvasTex(T, 256, 256, (c, w, h) => { const r = azar(seed); c.fillStyle = tono(col, 0.92); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const t = r(); c.fillStyle = t < 0.4 ? tono(col, 0.6 + t * 0.7) : tono(col, 1 + (t - 0.4) * 0.75); c.beginPath(); c.ellipse(r() * w, r() * h, 2.5 + r() * 5, 1.6 + r() * 3, r() * 3, 0, 7); c.fill(); }
  if (flor) for (let i = 0; i < 1250; i++) { c.fillStyle = tono(flor, 0.86 + r() * 0.2); c.beginPath(); c.arc(r() * w, r() * h, 1.6 + r() * 3.2, 0, 7); c.fill(); } }, [3, 2]);
/** La hoja de un color (y, si florece, de su flor): se pinta una vez por montaje y la llevan todas las copas de ese color */
const texHoja = (T, col, flor, i) => unico(`th|${col}|${flor || ''}|${i}`, () => lienzo(`th|${col}|${flor || ''}|${i}`, () => hojas(T, col, 11 + i * 7, flor)));
/** Dibuja un árbol sin hoja en un lienzo: el tronco y sus ramas, cada vez más finas. podado: de ramas cortas y nudosas, como
 *  los plátanos de sombra de las plazas en invierno */
/** Una masa de hoja: una esfera con bultos, lisa (sin caras planas), cada una con los suyos */
function masa(T, rr, k, na = 20, nb = 14) {
  const geo = new T.SphereGeometry(rr, na, nb), pos = geo.attributes.position, f = 2.6 / rr;
  for (let j = 0; j < pos.count; j++) { const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j), s = 1 + Math.sin(x * f * 1.5 + k) * Math.cos(y * f * 1.3 + k * 2) * 0.1 + Math.sin(z * f * 1.8 + k * 3 + x * f) * 0.08 + Math.cos((x + y + z) * f * 2.6 + k) * 0.04; pos.setXYZ(j, x * s, y * s, z * s); }
  geo.computeVertexNormals(); return geo;
}
// LOS ÁRBOLES, LOS DE HERRIZ HERRI (30 nov 2026; el autor: «utiliza los árboles que estamos utilizando para Herriz Herri.
// Utilízalos porque están muy bien diseñados y van a quedar mucho mejor que estos polígonos que estás poniendo de árboles»).
// Antes: copas de bultos con una textura de hoja y, los de sin hoja, tres planos cruzados con las ramas dibujadas. Ahora son
// los del pueblo (world/arbol.js: tronco, ramas, ramillas y hojas una a una, con el atlas de hojas y las cortezas de
// world/texturasArboles.js), cada especie con su porte: el frondoso es haya, roble o castaño; el chopo, chopo; el abeto,
// abeto; el de flor, manzano; y los de sin hoja, el mismo árbol solo con su madera (el plátano podado, un castaño de
// corteza clara). De cerca van con todo su detalle; lejos de la cancha y en el móvil, con el de media distancia.
// Y NADA ATRAVIESA NADA (el mismo día: «los árboles traspasan las paredes… en la vida real serían imposibles,
// fantasmagóricas. Aplica lógicas reales al juego, arquitectónicamente hablando también»): cada árbol mira lo que tiene de
// obra alrededor (las paredes y la cubierta de la cancha, las casas con su alero y los muros altos del lugar: OBST) y su
// copa nunca llega hasta ello. Si con su altura no cabe, se queda en un árbol más pequeño; si ni así, en un chopo, que
// sube derecho; y si tampoco, no se planta.
let OBST = [];
/** Lo lejos que queda un punto de la obra de alrededor que le llega a la copa (lo más bajo que bajo, solo cuenta para el tronco) */
function holgura(x, z, bajo) {
  let d = 1e9;
  for (const o of OBST) { const dx = x - o.cx, dz = z - o.cz, u = Math.abs(dx * o.ux + dz * o.uz) - o.hl, v = Math.abs(-dx * o.uz + dz * o.ux) - o.hw, q = Math.hypot(Math.max(u, 0), Math.max(v, 0));
    d = Math.min(d, o.alto < bajo ? q + 1e3 * (q > 0.5) : q); }
  return d;
}
const MEDIDA = new Map();   // (lo que mide cada especie tal cual sale: su alto y lo que abre su copa desde el tronco)
const VARIANTES = 2;
/** La geometría de un árbol de una especie (dos de cada, que no sean todos iguales), una por montaje, y sus medidas */
function geoArbol(esp, v, detalle) {
  const semilla = (n) => { let q = (n * 2654435761) >>> 0 || 1; return () => ((q = (q * 16807) % 2147483647) / 2147483647); };
  const geo = unico(`arb|${esp}|${v}|${detalle}|${LIG}`, () => creaArbol(esp, semilla(11 + v * 97), detalle, unico(`esq|${esp}|${v}`, () => esqueleto(esp, semilla(101 + v * 31 + esp.length * 7 + esp.charCodeAt(0)))), { ligero: LIG }));
  if (!MEDIDA.has(esp + v)) { const P = geo.attributes.position; let alto = 0, radio = 0; for (let i = 0; i < P.count; i++) { alto = Math.max(alto, P.getY(i)); radio = Math.max(radio, Math.hypot(P.getX(i), P.getZ(i))); } MEDIDA.set(esp + v, { alto, k: radio / alto }); }
  return geo;
}
const CORTEZAS = { haya: ['haya', '#ffffff'], roble: ['roble', '#e2d6c6'], pino: ['pino', '#ffffff'], chopo: ['chopo', '#ecebe4'], olivo: ['chopo', '#a39c90'], abeto: ['chopo', '#b2aca4'] };
/** Una textura de los árboles del pueblo para un material de aquí: la misma imagen, con su propia cuenta (al soltar la
 *  cancha no se lleva la del pueblo); si aún no ha llegado, se pone al llegar. Una por montaje (unico) y, si el de antes ya la tenía, esa misma (lienzo): cada copia nueva
 *  volvía a subir la imagen entera a la tarjeta gráfica —la de las hojas, 2048 px: 16 MB en cada elección de «Tu frontón», lo más grande de todo lo que se subía— */
const texArbol = (cual, t) => unico('tx|' + cual, () => lienzo('tx|' + cual, () => { const q = t.clone(); if (t.image) q.needsUpdate = true; else TEXA.listo?.then(() => { q.needsUpdate = true; }, () => {}); return q; }));
const hastaQueLleguen = (m) => { if (!TEXA.cargada) { m.visible = false; m.userData.espera = true; TEXA.listo?.then(() => { m.visible = true; }, () => {}); } return m; };
/** El viento en un árbol: la copa se mece, más cuanto más alta, y la ramilla tiembla por la punta. El tronco y las hojas, con la misma cuenta y según dónde
 *  está cada punto: no se despegan, y dos árboles no van a la vez, aunque vayan fundidos en una pieza. Con la luz y el recorte de los de los pueblos */
const vivo = (m, hoja) => { m.onBeforeCompile = (sh) => { sh.uniforms.uT = VIENTO.uT; sh.uniforms.uWind = VIENTO.uWind; useFill(sh);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 qV = (modelMatrix * vec4(position, 1.0)).xyz; float fV = qV.x * 0.13 + qV.z * 0.09, kV = max(position.y - 1.5, 0.0) * position.y * 0.0063 * uWind;
    transformed.x += (sin(uT * 1.3 + fV) * 0.7 + sin(uT * 2.9 + fV * 1.7) * 0.25) * kV; transformed.z += cos(uT * 1.1 + fV) * 0.5 * kV;
    ${hoja ? 'transformed += objectNormal * (sin(uT * 5.5 + dot(position, vec3(2.1, 1.3, 1.7))) * 0.03 * fract(uv.y * 4.0) * (0.45 + uWind));' : ''} }`);
  if (hoja) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FILL_DECL).replace('#include <alphatest_fragment>', hojaLejos(TEXA.tam) + '\n#include <alphatest_fragment>')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + HOJA_CARAS).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + HOJA_REBOTE); };
  m.customProgramCacheKey = () => hoja ? 'arbol-hoja' + TEXA.tam : 'arbol-corteza'; return m; };
/** Los dos materiales de un árbol del mundo: su corteza (ct, la textura; color, su tinte) y su hoja (la del atlas; el borde de cada hoja, suave) */
const matCorteza = (M, ct, color) => unico(`mc|${ct}|${color}`, () => hastaQueLleguen(vivo(M({ map: texArbol(ct, TEXA.corteza[ct]), color, vertexColors: true, roughness: 0.95 }), false)));
const matHoja = (T, M, tinte, flor) => unico(`mh|${tinte}|${flor}`, () => hastaQueLleguen(vivo(M({ map: texArbol('hojas', TEXA.hojas), alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, vertexColors: true, roughness: 0.82, color: tinte, ...(flor ? { emissive: flor, emissiveIntensity: 0.5 } : {}) }), true)));
/** Un árbol: 'frondoso' (haya, roble o castaño; especie lo fija: 'beech', 'oak', 'chestnut', 'poplar', 'fir', 'pine', 'olive'
 *  o 'apple'), 'chopo', 'abeto', 'pelado' (sin hoja) o 'platano' (sin hoja, podado y de corteza clara). alto, lo que mide;
 *  copa, el verde de su hoja; flor, si está en flor */
function arbol(T, M, g, p, seed) {
  const r = azar(seed), tipo = p.tipo || 'frondoso', sinHoja = tipo === 'pelado' || tipo === 'platano', v = Math.abs(Math.round(seed)) % VARIANTES;
  let esp = p.especie || (tipo === 'chopo' ? 'poplar' : tipo === 'abeto' ? 'fir' : tipo === 'platano' ? 'chestnut' : tipo === 'pelado' ? ['beech', 'oak'][Math.abs(Math.round(seed)) % 2] : p.flor ? 'apple' : ['beech', 'oak', 'chestnut'][Math.abs(Math.round(seed / 7)) % 3]);
  if (!ESPECIES[esp]) esp = 'beech';
  try { cargaArboles(QUALITY); } catch (e) { /* sin texturas: se verán al llegar */ }
  const cerca = Math.hypot(p.x - 2, p.z - 17) < 46, det = sinHoja ? 2 : LIG ? (cerca ? 1 : 0) : (cerca ? 2 : 1);
  let geo = geoArbol(esp, v, det), alto = p.alto || 7;
  // (la holgura: hasta dónde puede abrir la copa sin tocar la obra; lo que queda por debajo de donde empieza la copa no cuenta)
  const libre = holgura(p.x, p.z, alto * 0.3) - 0.3, k = (e) => (MEDIDA.get(e + v) || MEDIDA.get(e + 0)).k;
  if (libre < 0.25) return null;   // (el tronco, dentro de una pared: no se planta)
  if (alto * k(esp) > libre) { const h2 = libre / k(esp);
    if (h2 >= Math.max(3.6, alto * 0.6)) alto = h2;
    else { geoArbol('poplar', v, det); const hc = libre / k('poplar'); if (!sinHoja && hc >= 5) { esp = 'poplar'; geo = geoArbol(esp, v, det); alto = Math.min(alto * 1.25, hc); } else if (h2 >= 2.8) alto = h2; else return null; } }
  const E = ESPECIES[esp], [ct, cc] = CORTEZAS[E.corteza] || CORTEZAS.haya, tronco = sinHoja && p.tronco ? p.tronco : tipo === 'platano' ? '#cfc8b8' : cc;
  const corteza = matCorteza(M, ct, tronco);
  // (la hoja: la del atlas, con un punto del verde de allí; en flor, aclarada hacia el color de su flor)
  const tinte = (() => { if (!p.copa) return '#ffffff'; const q = new T.Color(p.copa), mx = Math.max(q.r, q.g, q.b, 1e-3); return '#' + new T.Color(1, 1, 1).lerp(q.multiplyScalar(1 / mx), 0.4).getHexString(); })();
  const hoja = sinHoja ? unico('mh|nada', () => { const m = M({}); m.visible = false; return m; })
    : matHoja(T, M, tinte, p.flor || '');
  const m = new T.Mesh(geo, [corteza, hoja]), sc = alto / MEDIDA.get(esp + v).alto; m.scale.setScalar(sc); m.position.set(p.x, p.y || 0, p.z); m.rotation.y = p.giro ?? r() * 6.283; m.castShadow = true; m.name = 'arbol';
  m.userData.arbol = { especie: esp, alto: Math.round(alto * 10) / 10, copa: Math.round(alto * k(esp) * 10) / 10, pedia: p.alto || 7 }; g.add(m); return m;
}

/** Un trozo de suelo: 'hierba', 'asfalto' (con su raya si la lleva), 'adoquin', 'hormigon', 'tierra' o 'caucho' */
function suelo(T, M, g, p, seed) {
  const r = azar(seed), w = Math.abs(p.x1 - p.x0), d = Math.abs(p.z1 - p.z0), tipo = p.tipo || 'hierba';
  const BASE = { hierba: '#6f9a44', asfalto: '#5c5d60', adoquin: '#8c8880', hormigon: '#a4a29a', tierra: '#9a8464', caucho: '#7a3a34' }[tipo] || '#8c8880', col = p.color || BASE;
  const cerca = finura(Math.max(Math.min(p.x0, p.x1), Math.min(2, Math.max(p.x0, p.x1))), Math.max(Math.min(p.z0, p.z1), Math.min(17, Math.max(p.z0, p.z1))));
  const tex = lienzo(`su|${cerca}|${w}|${d}|${tipo}|${col}|${seed}|${JSON.stringify(p.rayas || 0)}`, () => TEX(T, w, d, (c, cw, ch) => { const px = cw / w, py = ch / d; c.fillStyle = col; c.fillRect(0, 0, cw, ch);
    if (tipo === 'hierba') { for (let i = 0, n = Math.min(LIG ? 7000 : 26000, Math.round(w * d * 14)); i < n; i++) { const t = r(); c.strokeStyle = t < 0.5 ? tono(col, 0.7 + t * 0.5) : tono(col, 1 + (t - 0.5) * 0.45); c.lineWidth = 1; const x = r() * cw, y = r() * ch; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 4); c.stroke(); }
      for (let i = 0, n = Math.max(12, Math.round(w * d / 30)); i < n; i++) { const x = r() * cw, y = r() * ch, R = (0.8 + r() * 3.4) * px, gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(170,180,80,.2)' : 'rgba(40,80,30,.2)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R, y - R, 2 * R, 2 * R); } }
    else if (tipo === 'adoquin') { const s = 0.14; for (let y = 0, k = 0; y < d; y += s, k++) for (let x = (k % 2) * -s / 2; x < w; x += s) { c.fillStyle = tono(col, 0.82 + r() * 0.34); c.fillRect(x * px + 0.6, y * py + 0.6, s * px - 1.2, s * py - 1.2); } }
    else { grain(c, cw, ch, cw * ch / 30, 0.07); grain(c, cw, ch, cw * ch / 90, 0.06, false); for (let i = 0; i < 10; i++) { const x = r() * cw, y = r() * ch, R = (0.8 + r() * 2.5) * px, gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.07)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
      if (tipo === 'hormigon') { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1.2; for (let x = 3; x < w; x += 3) { c.beginPath(); c.moveTo(x * px, 0); c.lineTo(x * px, ch); c.stroke(); } for (let y = 3; y < d; y += 3) { c.beginPath(); c.moveTo(0, y * py); c.lineTo(cw, y * py); c.stroke(); } } }
    for (const [u0, v0, u1, v1, an = 0.12, cl = '#e8e6de'] of p.rayas || []) { c.strokeStyle = cl; c.lineWidth = an * px; c.beginPath(); c.moveTo(u0 * px, v0 * py); c.lineTo(u1 * px, v1 * py); c.stroke(); } }, cerca));
  const mat = M({ map: tex, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), m = new T.Mesh(new T.PlaneGeometry(w, d), tipo === 'hierba' || tipo === 'tierra' || tipo === 'asfalto' ? conTierra(T, mat) : mat); m.rotation.x = -Math.PI / 2; m.position.set((p.x0 + p.x1) / 2, p.y ?? 0.012, (p.z0 + p.z1) / 2); m.receiveShadow = true; m.name = 'suelo-' + tipo; g.add(m); return m;
}

/** Una farola: 'alta' (el báculo de acero con su foco, de las de alumbrar el frontón) o 'clasica' (de fundición, con farol) */
function farola(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'farola'; g.add(G);
  if (p.tipo === 'clasica') { const fe = liso(M, '#1c1c20', { roughness: 0.6, metalness: 0.4 }), h = p.alto || 3.6;
    const pt = new T.Mesh(junta(T, [{ geo: new T.CylinderGeometry(0.05, 0.08, h, 8), m: mat4(T, 0, h / 2, 0) }, { geo: new T.CylinderGeometry(0.1, 0.14, 0.5, 8), m: mat4(T, 0, 0.25, 0) }, { geo: new T.ConeGeometry(0.24, 0.2, 6), m: mat4(T, 0, h + 0.53, 0) }]), fe); pt.castShadow = true; G.add(pt);
    const fa = new T.Mesh(new T.CylinderGeometry(0.17, 0.11, 0.42, 6), unico('farol', () => M({ name: 'farol', color: '#e8e2c8', roughness: 0.4, emissive: '#4a4630' }))); fa.position.y = h + 0.22; G.add(fa); return G; }
  const ac = liso(M, p.color || '#9a9c9e', { roughness: 0.5, metalness: 0.5 }), h = p.alto || 10; const pt = new T.Mesh(new T.CylinderGeometry(0.07, 0.12, h, 10), ac); pt.position.y = h / 2; pt.castShadow = true; G.add(pt);
  const fo = new T.Mesh(new T.BoxGeometry(0.42, 0.14, 0.62), liso(M, '#5a5c60', { roughness: 0.5, metalness: 0.4 })); fo.position.set(0, h + 0.05, 0.22); fo.rotation.x = 0.35; G.add(fo); return G;
}

/** Unos escalones (una grada de obra o un bancal): de a hacia b, n peldaños que suben hacia atrás. El cuerpo, de su piedra,
 *  en una pieza; las huellas, lisas, en otra */
function escalones(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), n = p.n || 3, hu = p.huella || 0.9, ct = p.contra || 0.4, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'escalones'; g.add(G);
  const mt = M({ map: lienzo(`se|${finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2)}|${L}|${seed}|${JSON.stringify(p.muro || 0)}`, () => TEX(T, L, 1, (c, w, h) => pintaMuro(c, w, h, L, 1, p.muro || ['piedra', 'parda'], azar(seed)), finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2))), roughness: 0.95 }), top = liso(M, p.color || '#8a9a62', { roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), cuerpo = [], huellas = [];
  for (let i = 0; i < n; i++) { cuerpo.push({ geo: new T.BoxGeometry(L, ct, hu), m: mat4(T, L / 2, ct * (i + 0.5), -hu * (i + 0.5)) }); huellas.push({ geo: new T.PlaneGeometry(L, hu), m: mat4(T, L / 2, ct * (i + 1) + 0.003, -hu * (i + 0.5), -Math.PI / 2) });
    if (i) cuerpo.push({ geo: new T.BoxGeometry(L, ct * i, hu), m: mat4(T, L / 2, ct * i / 2, -hu * (i + 0.5)) }); }
  const b = new T.Mesh(junta(T, cuerpo), mt); b.castShadow = true; b.receiveShadow = true; G.add(b);
  const hl = new T.Mesh(junta(T, huellas), top); hl.receiveShadow = true; G.add(hl);
  return G;
}

/** Una verja de barrotes sobre su murete, de a a b */
function verja(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), hm = p.murete ?? 0.7, hv = p.alto || 1.5, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'verja'; g.add(G);
  if (hm) muro(T, M, G, { a: [0, 0], b: [L, 0], alto: hm, grosor: 0.4, muro: p.muro || ['piedra', 'clara'], albardilla: p.albardilla, fino: finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2) }, seed);
  const L0 = []; for (const y of [hm + 0.12, hm + hv - 0.08]) L0.push({ w: L, h: 0.04, d: 0.04, x: L / 2, y, z: 0 }); for (let x = 0.06; x < L; x += LIG ? 0.21 : 0.14) L0.push({ w: 0.022, h: hv, d: 0.022, x, y: hm + hv / 2, z: 0 });
  const m = new T.Mesh(boxesGeo(T, L0), liso(M, p.color || '#2e6a3e', { roughness: 0.6, metalness: 0.3 })); m.castShadow = !LIG; G.add(m); return G;
}

/** El parque infantil de la plaza (el de Sartaguda): el suelo de caucho, la torre de postes con su tejadillo verde y su
 *  tobogán amarillo, y el columpio de dos asientos */
function parque(T, M, g, p, seed) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'parque'; g.add(G);
  suelo(T, M, G, { x0: -5, x1: 5, z0: -4.5, z1: 4.5, tipo: 'caucho', color: '#6a2e2c' }, seed); const azul = '#2a9aa8', am = '#e8c41c', P0 = [];   // (todo lo de color, en una pieza teñida por vértice)
  const cil = (r, h, col, x, y, z, rx = 0, rz = 0) => P0.push({ geo: new T.CylinderGeometry(r, r, h, LIG ? 6 : 10), m: mat4(T, x, y, z, rx, 0, rz), col: C(T, col) });
  const caja = (w, h, d, col, x, y, z, rx = 0) => P0.push({ geo: new T.BoxGeometry(w, h, d), m: mat4(T, x, y, z, rx), col: C(T, col) });
  for (const [x, z] of [[-3.2, -1.6], [-1.6, -1.6], [-3.2, 0], [-1.6, 0]]) cil(0.07, 3.1, azul, x, 1.55, z);   // (la torre)
  caja(1.75, 0.1, 1.75, '#3a6ab8', -2.4, 1.3, -0.8); caja(1.6, 0.8, 0.06, am, -2.4, 1.75, -1.6); caja(0.06, 0.8, 1.6, am, -3.2, 1.75, -0.8);
  P0.push({ geo: new T.SphereGeometry(1.25, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), m: mat4(T, -2.4, 2.9, -0.8, 0, 0, 0, 1, 0.55, 1), col: C(T, '#3f9a4a') });
  caja(0.7, 0.06, 2.9, am, -2.4, 0.68, 1.35, 0.47); for (const sg of [-1, 1]) caja(0.06, 0.24, 2.9, am, -2.4 + sg * 0.36, 0.78, 1.35, 0.47);   // (el tobogán)
  for (const x of [0.9, 4.1]) for (const sg of [-1, 1]) cil(0.075, 2.7, azul, x, 1.3, sg * 0.55 - 0.5, sg * 0.4);   // (el columpio)
  cil(0.07, 3.5, '#d8862c', 2.5, 2.52, -0.5, 0, Math.PI / 2);
  [[1.8, '#3f9a4a'], [3.2, '#e88aa8']].forEach(([x, col]) => { for (const sg of [-1, 1]) cil(0.012, 1.75, '#3a3a3e', x + sg * 0.2, 1.62, -0.5); caja(0.46, 0.2, 0.36, col, x, 0.7, -0.5); });
  const m = new T.Mesh(junta(T, P0), unico('parque', () => M({ vertexColors: true, roughness: 0.55 }))); m.castShadow = true; G.add(m);
  return G;
}
/** Hiedra o una mata que cuelga por una pared: unas cuantas masas de hoja en su rectángulo, fundidas. cara: 'z' (sobre el
 *  frontis) o 'x' */
function hiedra(T, M, g, p, seed) {
  const r = azar(seed), G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.name = 'hiedra'; g.add(G); const cols = ['#3f6a34', '#4f7a3a', '#35602e'], grupos = [[], [], []];
  const n0 = Math.round((p.n || (p.ancho || 3) * (p.alto || 2) * 1.6) * (PILOTA ? 4.5 : 1)), n = LIG ? Math.max(3, Math.round(n0 * (PILOTA ? 0.45 : 0.7))) : n0;
  for (let i = 0; i < n; i++) { const rr = PILOTA ? (LIG ? 0.24 : 0.14) + r() * r() * 0.3 : 0.35 + r() * 0.45, u = (r() - 0.5) * (p.ancho || 3), v = (r() * r()) * -(p.alto || 2), dz = (r() - 0.3) * 0.25;
    grupos[LIG ? 0 : i % 3].push({ geo: LIG ? masa(T, rr, i + seed, 10, 7) : PILOTA ? masa(T, rr, i + seed, 10, 8) : masa(T, rr, i + seed), m: p.cara === 'x' ? mat4(T, dz, v, u, 0, 0, 0, 0.45, 0.9, 1) : mat4(T, u, v, dz, 0, 0, 0, 1, 0.9, 0.45), col: LIG ? TONOS[i % 3] : undefined }); }
  grupos.forEach((lista, i) => { if (!lista.length) return;
    const mt = LIG ? unico('hiedraV', () => M({ map: texHoja(T, cols[0], '', 0), vertexColors: true, roughness: 1, emissive: cols[0], emissiveIntensity: 0.2 })) : unico('hiedra|' + i, () => M({ map: texHoja(T, cols[i], '', i), roughness: 1, emissive: cols[i], emissiveIntensity: 0.2 }));
    const m = new T.Mesh(junta(T, lista), mt); m.castShadow = true; G.add(m); });
  return G;
}
/** Un banco de la plaza, de listones, del color que tenga */
function banco(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'banco'; g.add(G); const L = p.largo || 2.4, mt = liso(M, p.color || '#a8262c', { roughness: 0.7 }), L0 = [];
  for (let i = 0; i < 3; i++) L0.push({ w: L, h: 0.04, d: 0.12, x: 0, y: 0.46, z: 0.08 + i * 0.14 }); for (let i = 0; i < 2; i++) L0.push({ w: L, h: 0.11, d: 0.035, x: 0, y: 0.66 + i * 0.15, z: -0.02 });
  for (const sg of [-1, 1]) { L0.push({ w: 0.06, h: 0.46, d: 0.06, x: sg * (L / 2 - 0.2), y: 0.23, z: 0.38 }, { w: 0.06, h: 0.86, d: 0.06, x: sg * (L / 2 - 0.2), y: 0.43, z: -0.02 }, { w: 0.06, h: 0.05, d: 0.44, x: sg * (L / 2 - 0.2), y: 0.42, z: 0.18 }); }
  const m = new T.Mesh(boxesGeo(T, L0), mt); m.castShadow = true; G.add(m); return G;
}
/** Una papelera de la plaza, la de chapa verde perforada colgada de su poste, como las de los pueblos (6 dic 2026: el autor,
 *  «seguir añadiendo detalles a todos los frontones») */
function papelera(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'papelera'; g.add(G);
  const verde = liso(M, p.color || '#2f5a3e', { roughness: 0.55, metalness: 0.35 }), gris = liso(M, '#3a3d40', { roughness: 0.5, metalness: 0.5 });
  const poste = new T.Mesh(boxesGeo(T, [{ w: 0.06, h: 1.05, d: 0.06, x: 0, y: 0.525, z: -0.24 }, { w: 0.05, h: 0.05, d: 0.22, x: 0, y: 0.82, z: -0.13 }]), gris); G.add(poste);
  const cubo = new T.Mesh(new T.CylinderGeometry(0.21, 0.18, 0.5, 14, 1, true), verde); cubo.position.set(0, 0.72, 0); cubo.castShadow = true; G.add(cubo);
  const fondo = new T.Mesh(new T.CircleGeometry(0.18, 14), verde); fondo.rotation.x = -Math.PI / 2; fondo.position.set(0, 0.47, 0); G.add(fondo);
  const aro = new T.Mesh(new T.TorusGeometry(0.21, 0.015, 6, 18), gris); aro.rotation.x = Math.PI / 2; aro.position.set(0, 0.97, 0); G.add(aro);
  return G;
}
/** La fuente de beber de la plaza: el pilar de piedra con su caño de latón y la pila a sus pies */
function fuente(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'fuente'; g.add(G);
  const piedra = liso(M, p.color || '#b9ae98', { roughness: 0.92 }), oscura = liso(M, '#8f8676', { roughness: 0.9 }), laton = liso(M, '#b08d3c', { roughness: 0.35, metalness: 0.8 }), agua = liso(M, '#5f7d86', { roughness: 0.12, metalness: 0.1 });
  const pil = new T.Mesh(boxesGeo(T, [{ w: 0.42, h: 1.02, d: 0.42, x: 0, y: 0.51, z: 0 }, { w: 0.5, h: 0.08, d: 0.5, x: 0, y: 1.06, z: 0 }, { w: 0.34, h: 0.12, d: 0.34, x: 0, y: 1.16, z: 0 }]), piedra); pil.castShadow = true; G.add(pil);
  const pila = new T.Mesh(boxesGeo(T, [{ w: 0.62, h: 0.32, d: 0.06, x: 0, y: 0.16, z: 0.52 }, { w: 0.06, h: 0.32, d: 0.36, x: -0.28, y: 0.16, z: 0.37 }, { w: 0.06, h: 0.32, d: 0.36, x: 0.28, y: 0.16, z: 0.37 }]), oscura); G.add(pila);
  const lamina = new T.Mesh(new T.PlaneGeometry(0.5, 0.3), agua); lamina.rotation.x = -Math.PI / 2; lamina.position.set(0, 0.27, 0.37); G.add(lamina);
  const cano = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.2, 8), laton); cano.rotation.x = Math.PI / 2; cano.position.set(0, 0.82, 0.3); G.add(cano);
  const boton = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.04, 10), laton); boton.position.set(0, 1.04, 0.14); G.add(boton);
  return G;
}
// (y lo menudo que no viene en los datos de cada lugar: una papelera al lado de cada banco y una fuente junto a la primera
// farola, donde quepan —ni en una casa ni en un muro ni en la obra de la cancha, ni encima de otra cosa plantada—)
function mobiliario(lugar, O) {
  const sueltos = lugar.filter(q => (q.t === 'farola' || q.t === 'banco' || q.t === 'arbol') && q.x != null), out = [];
  const libre = (x, z, r) => !O.some(o => Math.abs((x - o.cx) * o.ux + (z - o.cz) * o.uz) < o.hl + r && Math.abs(-(x - o.cx) * o.uz + (z - o.cz) * o.ux) < o.hw + r)
    && ![...sueltos, ...out].some(q => Math.hypot(q.x - x, q.z - z) < (q.t === 'banco' ? 1.35 : 0.8));
  for (const b of lugar.filter(q => q.t === 'banco' && q.x != null)) {
    const g = b.giro || 0, ax = Math.cos(g), az = -Math.sin(g), L = (b.largo || 2.4) / 2 + 0.5;
    for (const sg of [1, -1]) { const x = b.x + ax * L * sg, z = b.z + az * L * sg; if (libre(x, z, 0.3)) { out.push({ t: 'papelera', x, z, y: b.y || 0, giro: g }); break; } }
  }
  const f = lugar.find(q => q.t === 'farola' && q.x != null);
  if (f) for (const [dx, dz] of [[0, 1.6], [0, -1.6], [1.4, 0], [-1.4, 0]]) { const x = f.x + dx, z = f.z + dz; if (libre(x, z, 0.45)) { out.push({ t: 'fuente', x, z, y: f.y || 0, giro: Math.atan2(-dx, -dz) + Math.PI }); break; } }
  return out;
}
/** Un porche: los pies derechos de madera, su viga y el tejadillo de teja a un agua, arrimado a una fachada (de a a b) */
function porche(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), fo = p.fondo || 2.2, h = p.alto || 2.5, rise = p.sube ?? 0.7, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'porche'; g.add(G);
  const mad = liso(M, p.madera || '#5a4030'), n = Math.max(2, Math.round(L / 2.2) + 1), L0 = []; for (let i = 0; i < n; i++) L0.push({ w: 0.16, h, d: 0.16, x: L * i / (n - 1), y: h / 2, z: fo }); L0.push({ w: L + 0.3, h: 0.18, d: 0.18, x: L / 2, y: h + 0.02, z: fo });
  const ps = new T.Mesh(boxesGeo(T, L0), mad); ps.castShadow = true; G.add(ps);
  const a = Math.atan2(rise, fo), sl = (fo + 0.4) / Math.cos(a), col = p.teja || '#96604a', mt = M({ map: lienzo(`tp|${finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2)}|${L}|${sl}|${col}|${seed}`, () => TEX(T, L + 0.5, sl, (c, w, hh) => tejas(c, w, hh, L + 0.5, sl, col, azar(seed)), finura(ax, az, bx, bz, (ax + bx) / 2, (az + bz) / 2))), roughness: 0.86 });
  const t = new T.Mesh(new T.BoxGeometry(L + 0.5, 0.1, sl), [mad, mad, mt, mad, mad, mad]); t.position.set(L / 2, h + rise / 2 + 0.16, fo / 2 + 0.1); t.rotation.x = a; t.castShadow = true; G.add(t); return G;
}

/** El prado de alrededor de la cancha: la hierba, con sus calvas y sus matas, por los cuatro lados (deja libres la cancha,
 *  la contracancha y la grada) */
function prado(T, M, g, p, seed) {
  const R = p.radio || 80, col = p.color || '#6f9a44', x0 = -5.9, x1 = p.derecha ?? 11.8, z0 = -1.0, z1 = p.fondo ?? 35.6, G = new T.Group(); G.name = 'prado-cerca'; g.add(G);
  // (con el campo de alrededor, HOYO, el prado llega hasta donde acaba el sitio: de ahí hacia fuera, las parcelas)
  const Hh = HOYO, zonas = Hh ? [[Hh.x0, x0, Hh.z0, Hh.z1], [x1, Hh.x1, Hh.z0, Hh.z1], [x0, x1, Hh.z0, z0], [x0, x1, z1, Hh.z1]] : [[-R, x0, -R, R + 30], [x1, R, -R, R + 30], [x0, x1, -R, z0], [x0, x1, z1, R + 30]], y = p.y ?? -0.02;
  if (!LIG) { zonas.forEach(([xa, xb, za, zb], i) => suelo(T, M, G, { x0: xa, x1: xb, z0: za, z1: zb, tipo: 'hierba', color: col, y }, seed + i)); return G; }
  // (en el móvil, una sola pieza: una loseta pequeña de hierba, que se repite cada 6,5 m y de cerca se ve más fina que el
  // paño entero, y las manchas grandes —lo más verde y lo más seco—, en el color de los vértices, que no pesa)
  const LOSA = 6.5, CELDA = 9, tex = unico('pasto|' + col, () => lienzo(`pasto|${col}|${seed}`, () => { const t = canvasTex(T, 256, 256, (c, w, h) => { const r = azar(seed); c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { const q = r(), x = r() * w, yy = r() * h, dx = (r() - 0.5) * 3, dy = -2 - r() * 4; c.strokeStyle = q < 0.5 ? tono(col, 0.7 + q * 0.5) : tono(col, 1 + (q - 0.5) * 0.45); c.lineWidth = 1;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { if (x + ox < -6 || x + ox > w + 6 || yy + oy < -8 || yy + oy > h + 8) continue; c.beginPath(); c.moveTo(x + ox, yy + oy); c.lineTo(x + ox + dx, yy + oy + dy); c.stroke(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }));
  const s1 = seed % 7, pos = [], uv = [], cl = [], idx = [], mancha = (x, z) => 0.97 + 0.07 * Math.sin(x * 0.083 + z * 0.049 + s1) + 0.06 * Math.sin(x * 0.037 - z * 0.091 + s1 * 2.3) + 0.04 * Math.sin(x * 0.21 + z * 0.17 + s1 * 0.7);
  for (const [xa, xb, za, zb] of zonas) { const nx = Math.max(1, Math.round((xb - xa) / CELDA)), nz = Math.max(1, Math.round((zb - za) / CELDA)), b = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = xa + (xb - xa) * i / nx, z = za + (zb - za) * j / nz, k = mancha(x, z); pos.push(x, y, z); uv.push(x / LOSA, z / LOSA); cl.push(k, k * (1 + 0.04 * Math.sin(x * 0.11 - z * 0.06)), k * 0.96); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new T.Mesh(geo, M({ map: tex, vertexColors: true, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.name = 'suelo-hierba'; G.add(m);
  return G;
}

// EL CAMPO DE ALREDEDOR (30 nov 2026; el autor, jugando en el móvil: «son polígonos sin texturas, sin nada… hay que darle
// más realismo a los escenarios y a los frontones», y «utiliza los árboles que estamos utilizando para Herriz Herri»). Donde
// acaba el sitio de la foto (las casas, la cancha: HOYO) el suelo era un llano de un solo color hasta los montes. Ahora, de
// ahí hacia fuera, las parcelas: bloques de fincas cada uno con su orientación, cada finca con su cultivo (cereal, rastrojo,
// alfalfa, labrado; prados de varios verdes en la montaña), sus surcos, sus lindes de seto y los caminos de tierra entre
// bloques. Todo PINTADO en dos texturas (la de cerca, fina; la de lejos, basta), sin geometría: en el móvil, dos dibujos
// más. Y en las lindes, árboles del mundo (world/arbol.js), todos fundidos en una pieza de dos materiales.
let HOYO = null;
const mezcla = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** Hasta dónde llega el sitio: el rectángulo que abarca la cancha y todo lo que el lugar pone cerca, con su margen */
function hoyoDe(lugar) {
  let x0 = -9, x1 = 15, z0 = -7, z1 = 53; const mete = (x, z) => { if (Math.abs(x - 2) > 78 || Math.abs(z - 17) > 88) return; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
  for (const p of lugar || []) {
    if (p.t === 'casa' && p.a && p.b) { const dx = p.b[0] - p.a[0], dz = p.b[1] - p.a[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, fo = p.fondo || 8; for (const [x, z] of [p.a, p.b, [p.a[0] + uz * fo, p.a[1] - ux * fo], [p.b[0] + uz * fo, p.b[1] - ux * fo]]) mete(x, z); }
    else if ((p.t === 'muro' || p.t === 'verja' || p.t === 'escalones' || p.t === 'porche') && p.a && p.b) { mete(p.a[0], p.a[1]); mete(p.b[0], p.b[1]); }
    else if ((p.t === 'farola' || p.t === 'banco' || p.t === 'arbol' || p.t === 'parque' || p.t === 'hiedra') && p.x != null) mete(p.x, p.z);
    else if (p.t === 'suelo' && Math.max(Math.abs(p.x1 - p.x0), Math.abs(p.z1 - p.z0)) <= 70) { mete(p.x0, p.z0); mete(p.x1, p.z1); } }
  const m = 7; return { x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m };
}
/** Las parcelas de un campo, en metros y siempre las mismas para una semilla: bloques (celdas de Voronoi) con su giro, y en
 *  cada uno sus fincas en hileras. Devuelve cómo pintarlas en un lienzo (cualquier ventana del campo) y sus lindes */
function parcelas(seed, verde, base, RM = 430) {
  const r = azar(seed), cx = 2, cz = 17, N = 6, paso = 2 * RM / N, sem = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sem.push([cx - RM + (i + 0.2 + r() * 0.6) * paso, cz - RM + (j + 0.2 + r() * 0.6) * paso]);
  const corta = (poly, nx, nz, d) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = nx * a[0] + nz * a[1] - d, db = nx * b[0] + nz * b[1] - d; if (da <= 0) out.push(a); if ((da < 0) !== (db < 0) && da !== db) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  // (cultivo: color, peso y surcos (0 ninguno, 1 suaves, 2 de labrado); cada uno, tirando al color de la tierra del sitio)
  const PAL = (verde ? [['#5f9a3c', 3, 0], ['#73a84a', 3, 0], ['#4f8a38', 2, 0], ['#9aa850', 1.4, 1], ['#86b052', 2, 0], ['#7a5e40', 0.5, 2]]
    : [['#c9b46a', 3, 1], ['#b3a070', 2, 1], ['#7f9a48', 2.2, 1], ['#8e6e4c', 1.6, 2], ['#a79f72', 1.6, 0], ['#5f8a3c', 1, 0]]).map(([c, w, su]) => [mezcla(c, base, 0.22), w, su]);
  const PESO = PAL.reduce((t, q) => t + q[1], 0), cultivo = (q) => { let t = q * PESO; for (const c of PAL) { if ((t -= c[1]) <= 0) return c; } return PAL[0]; };
  const B = sem.map((s0, k) => { let poly = [[cx - RM, cz - RM], [cx + RM, cz - RM], [cx + RM, cz + RM], [cx - RM, cz + RM]];
    for (let o = 0; o < sem.length && poly.length; o++) { if (o === k) continue; const nx = sem[o][0] - s0[0], nz = sem[o][1] - s0[1]; poly = corta(poly, nx, nz, nx * (s0[0] + sem[o][0]) / 2 + nz * (s0[1] + sem[o][1]) / 2); }
    const E = poly.reduce((m, q) => Math.max(m, Math.hypot(q[0] - s0[0], q[1] - s0[1])), 0), an = r() * Math.PI, co = Math.cos(an), si = Math.sin(an), fincas = [], lindes = [];
    for (let v = -E; v < E;) { const h = 24 + r() * 26; for (let u = -E - r() * 30; u < E;) { const w = 34 + r() * 46, cu = cultivo(r()), k2 = 0.9 + r() * 0.2, alo = r() < 0.5;
        fincas.push({ u, v, w, h, col: tono(cu[0], k2), su: cu[2], alo });
        // (lindes de seto: una de cada tres, por el lado de abajo o por el de la izquierda; en el mundo, de dónde a dónde)
        const q = r(), W = (uu, vv) => [s0[0] + uu * co - vv * si, s0[1] + uu * si + vv * co]; if (q < 0.2) lindes.push([W(u, v), W(u + w, v)]); else if (q < 0.34) lindes.push([W(u, v), W(u, v + h)]);
        u += w; } v += h; }
    return { s: s0, poly, an, fincas, lindes }; }).filter(b => b.poly.length > 2);
  const dentro = (b, x, z) => { for (let i = 0; i < b.poly.length; i++) { const a = b.poly[i], c = b.poly[(i + 1) % b.poly.length]; if ((c[0] - a[0]) * (z - a[1]) - (c[1] - a[1]) * (x - a[0]) < -0.01) return false; } return true; };
  /** Pinta la ventana [x0, x1] × [z0, z1] del campo en un lienzo de w × h (z hacia arriba, como la textura) */
  const pinta = (c, w, h, x0, x1, z0, z1) => { const kx = w / (x1 - x0), kz = h / (z1 - z0), mpp = 1 / kx, rr = azar(seed + 5);
    c.fillStyle = base; c.fillRect(0, 0, w, h); c.save(); c.transform(kx, 0, 0, -kz, -x0 * kx, z1 * kz);
    for (const b of B) { if (b.poly.every(q => q[0] < x0) || b.poly.every(q => q[0] > x1) || b.poly.every(q => q[1] < z0) || b.poly.every(q => q[1] > z1)) continue;
      c.save(); c.beginPath(); b.poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip(); c.translate(b.s[0], b.s[1]); c.rotate(b.an);
      for (const f of b.fincas) { c.fillStyle = f.col; c.fillRect(f.u, f.v, f.w + 0.4, f.h + 0.4);
        if (f.su) { const paso2 = Math.max(f.su === 2 ? 1.5 : 2.2, mpp * 4.5); c.strokeStyle = f.su === 2 ? 'rgba(40,24,10,.3)' : 'rgba(60,50,20,.16)'; c.lineWidth = paso2 * 0.45; c.beginPath();
          if (f.alo) for (let y = f.v + paso2 / 2; y < f.v + f.h; y += paso2) { c.moveTo(f.u, y); c.lineTo(f.u + f.w, y); } else for (let x = f.u + paso2 / 2; x < f.u + f.w; x += paso2) { c.moveTo(x, f.v); c.lineTo(x, f.v + f.h); }
          c.stroke(); }
        c.strokeStyle = 'rgba(40,40,20,.22)'; c.lineWidth = Math.max(0.5, mpp * 1.2); c.strokeRect(f.u, f.v, f.w, f.h); }
      c.restore(); }
    // (los caminos de tierra, por los bordes de los bloques, y los setos de las lindes)
    c.lineJoin = 'round'; c.strokeStyle = mezcla('#bcae90', base, 0.25); c.lineWidth = 3.4;
    for (const b of B) { c.beginPath(); b.poly.forEach((q, i) => { const o = b.poly[(i + 1) % b.poly.length], borde = (t) => Math.abs(Math.abs(t[0] - cx) - RM) < 1 || Math.abs(Math.abs(t[1] - cz) - RM) < 1; if (borde(q) && borde(o)) return; c.moveTo(q[0], q[1]); c.lineTo(o[0], o[1]); }); c.stroke(); }
    for (const b of B) for (const [p0, p1] of b.lindes) { if (Math.max(p0[0], p1[0]) < x0 - 4 || Math.min(p0[0], p1[0]) > x1 + 4 || Math.max(p0[1], p1[1]) < z0 - 4 || Math.min(p0[1], p1[1]) > z1 + 4) continue;
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let t = 0; t < L; t += 2.3) { const x = p0[0] + (p1[0] - p0[0]) * t / L + (rr() - 0.5) * 1.2, z = p0[1] + (p1[1] - p0[1]) * t / L + (rr() - 0.5) * 1.2; if (!dentro(b, x, z)) { rr(); rr(); continue; }
        c.fillStyle = rr() < 0.5 ? 'rgba(52,84,40,.9)' : 'rgba(66,100,46,.9)'; c.beginPath(); c.arc(x, z, 1.1 + rr() * 0.9, 0, 6.283); c.fill(); } }
    c.restore();
    // (manchas grandes, lo más seco y lo más fresco, que ninguna finca sea un color plano)
    for (let i = 0, n = Math.round((x1 - x0) * (z1 - z0) / 900); i < n; i++) { const x = rr() * w, y = rr() * h, R2 = (8 + rr() * 22) * kx, gg = c.createRadialGradient(x, y, 0, x, y, R2); gg.addColorStop(0, rr() < 0.5 ? 'rgba(255,240,190,.09)' : 'rgba(20,40,10,.09)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R2, y - R2, 2 * R2, 2 * R2); }
  };
  return { pinta, bloques: B, dentro };
}
/** El campo de alrededor del sitio. color, el del suelo de la cancha hacia fuera (el del llano de siempre); familia, la
 *  tierra ('atlantic' y 'pyrenean', prados; las demás, cultivos); bruma, el color del llano a lo lejos */
function campo(T, M, g, p, seed) {
  const H = HOYO; if (!H) return null;
  if (p.real?.texturas?.[1]) return campoReal(T, M, g, p, seed);
  const base = p.color || '#8f8b84', [cr, cg, cb] = rgb(base), verde = p.familia === 'atlantic' || p.familia === 'pyrenean' || (!p.familia && cg > cr * 1.08 && cg > cb * 1.15);
  const tierra = p.color ? base : verde ? '#6c9440' : '#a39a6a', RM = 430, cx = 2, cz = 17, P = parcelas(seed, verde, tierra, RM), G = new T.Group(); G.name = 'campo'; g.add(G);
  const lejos = mezcla(base, p.bruma || '#a9c7c9', Math.min(1, RM / 2600 * 1.6));
  // (dos anillos: del sitio a los 130 m, fino; de ahí al final, basto. Cada uno, cuatro paños alrededor de su hueco)
  const A = LIG ? 130 : 150, anillos = [[H, { x0: cx - A, x1: cx + A, z0: cz - A, z1: cz + A }, LIG ? 768 : 2048], [{ x0: cx - A, x1: cx + A, z0: cz - A, z1: cz + A }, { x0: cx - RM, x1: cx + RM, z0: cz - RM, z1: cz + RM }, LIG ? 512 : 1024]];
  anillos.forEach(([h, e, px], ai) => { const W = e.x1 - e.x0, D = e.z1 - e.z0;
    const tex = lienzo(`ca|${ai}|${px}|${seed}|${base}|${lejos}|${verde}|${tierra}|${JSON.stringify([e, ai ? 0 : h])}`, () => canvasTex(T, px, px, (c, w, hh) => { P.pinta(c, w, hh, e.x0, e.x1, e.z0, e.z1); const kx = w / W, kz = hh / D;
      // (junto al sitio, el color de su suelo, que el paso no sea un corte; y al final del todo, el del llano de lejos)
      if (!ai) for (let i = 0; i < 9; i++) { const m = 24 - i * 2.7; c.fillStyle = base; c.globalAlpha = 0.24; c.beginPath(); (c.roundRect ? c.roundRect((h.x0 - m - e.x0) * kx, (e.z1 - h.z1 - m) * kz, (h.x1 - h.x0 + 2 * m) * kx, (h.z1 - h.z0 + 2 * m) * kz, (m + 4) * kx) : c.rect((h.x0 - m - e.x0) * kx, (e.z1 - h.z1 - m) * kz, (h.x1 - h.x0 + 2 * m) * kx, (h.z1 - h.z0 + 2 * m) * kz)); c.fill(); }
      else { c.globalAlpha = 1; const gg = c.createRadialGradient(w / 2, hh / 2, w * 0.36, w / 2, hh / 2, w * 0.5), [lr, lg, lb] = rgb(lejos); gg.addColorStop(0, `rgba(${lr},${lg},${lb},0)`); gg.addColorStop(1, `rgba(${lr},${lg},${lb},1)`); c.fillStyle = gg; c.fillRect(0, 0, w, hh); }
      c.globalAlpha = 1; }));
    const pos = [], uv = [], idx = [];
    for (const [xa, xb, za, zb] of [[e.x0, h.x0, e.z0, e.z1], [h.x1, e.x1, e.z0, e.z1], [h.x0, h.x1, e.z0, h.z0], [h.x0, h.x1, h.z1, e.z1]]) { if (xb - xa < 0.01 || zb - za < 0.01) continue; const b = pos.length / 3;
      for (const [x, z] of [[xa, za], [xb, za], [xa, zb], [xb, zb]]) { pos.push(x, 0, z); uv.push((x - e.x0) / W, (z - e.z0) / D); } idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = M({ map: tex, roughness: 0.97, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5 }), m = new T.Mesh(geo, ai ? mat : conTierra(T, mat, 0.7 / W)); m.position.y = p.y ?? -0.035; m.receiveShadow = !ai; m.name = 'campo-' + (ai ? 'lejos' : 'cerca'); G.add(m); });
  // LOS ÁRBOLES DE LAS LINDES: los del mundo, en su detalle de lejos, a más de tres metros del sitio y de cualquier obra,
  // fuera de las carreteras y del pasillo de detrás de la cancha (por donde mira la cámara), y nunca dos a menos de 5 m
  try { cargaArboles(QUALITY); } catch (e) { /* sin texturas: se verán al llegar */ }
  const r = azar(seed + 11), ESP = { atlantic: ['beech', 'oak', 'chestnut'], pyrenean: ['beech', 'pine', 'fir'], ribera: ['poplar', 'oak', 'olive'], central: ['oak', 'chestnut', 'poplar'] }[p.familia] || (verde ? ['beech', 'oak', 'chestnut'] : ['oak', 'poplar', 'chestnut']);
  const firmes = (p.firmes || []), cand = [], puestos = [], MAXA = LIG ? 30 : 70;
  for (const b of P.bloques) for (const [p0, p1] of b.lindes) { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let t = 3 + r() * 6; t < L; t += 7 + r() * 9) { const x = p0[0] + (p1[0] - p0[0]) * t / L + (r() - 0.5) * 1.6, z = p0[1] + (p1[1] - p0[1]) * t / L + (r() - 0.5) * 1.6; if (P.dentro(b, x, z)) cand.push([x, z, r()]); } }
  cand.sort((a, b) => (Math.hypot(a[0] - cx, a[1] - cz) + a[2] * 60) - (Math.hypot(b[0] - cx, b[1] - cz) + b[2] * 60));
  const lista = [];
  for (const [x, z] of cand) { if (lista.length >= MAXA) break; const d = Math.hypot(x - cx, z - cz); if (d > 165) continue;
    if (x > H.x0 - 3 && x < H.x1 + 3 && z > H.z0 - 3 && z < H.z1 + 3) continue;
    if (x > -10 && x < 16 && z > H.z1 - 1 && z < 100) continue;
    if (firmes.some(f => x > f.x0 - 2 && x < f.x1 + 2 && z > f.z0 - 2 && z < f.z1 + 2)) continue;
    if (puestos.some(q => Math.hypot(q[0] - x, q[1] - z) < 5) || holgura(x, z, 0) < 4) continue;
    puestos.push([x, z]); const esp = ESP[Math.floor(r() * ESP.length) % ESP.length], v = Math.floor(r() * VARIANTES) % VARIANTES, geo = geoArbol(esp, v, LIG ? 0 : 1), alto = (esp === 'poplar' ? 9 : 6.2) + r() * 3.4;
    lista.push({ geo, m: mat4(T, x, 0, z, 0, r() * 6.283, 0, alto / MEDIDA.get(esp + v).alto, alto / MEDIDA.get(esp + v).alto, alto / MEDIDA.get(esp + v).alto) }); }
  if (lista.length) { const m = new T.Mesh(fundeArboles(T, lista), [matCorteza(M, 'roble', '#e2d6c6'), matHoja(T, M, '#ffffff', '')]); m.castShadow = !LIG; m.name = 'arboles-campo'; m.userData.arboles = lista.length; G.add(m); }
  return G;
}
/** EL ENTORNO DE VERDAD (30 nov 2026; el autor: «ver en la vida real cómo están ubicados esos frontones… que las
 *  ubicaciones tengan el entorno que tienen en la realidad»). p.real, lo de data/frontonEntorno.js: el suelo es la ortofoto
 *  del sitio en tres anillos (cerca, medio y lejos), ya en los ejes de la cancha; las casas, cada una en su planta de
 *  verdad —las de cerca, enteras; las demás, fundidas en una pieza—, y los árboles, donde la ortofoto tiene arbolado. */
function campoReal(T, M, g, p, seed) {
  const D = p.real, cx = 2, cz = 17, G = new T.Group(), r = azar(seed + 7); G.name = 'campo-real'; g.add(G);
  // --- el suelo: tres anillos, cada uno con su foto; el primero deja libre la cancha
  let hueco = { x0: -5.9, x1: 11.8, z0: -1.0, z1: 35.6 };
  D.niveles.forEach((R, ai) => { const e = { x0: cx - R, x1: cx + R, z0: cz - R, z1: cz + R }, W = 2 * R, pos = [], uv = [], idx = [], h = hueco; hueco = e; if (!D.texturas[ai]) return;
    for (const [xa, xb, za, zb] of [[e.x0, h.x0, e.z0, e.z1], [h.x1, e.x1, e.z0, e.z1], [h.x0, h.x1, e.z0, h.z0], [h.x0, h.x1, h.z1, e.z1]]) { const b = pos.length / 3;
      for (const [x, z] of [[xa, za], [xb, za], [xa, zb], [xb, zb]]) { pos.push(x, 0, z); uv.push((x - e.x0) / W, (z - e.z0) / W); } idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = M({ roughness: 0.97, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5 }), m = new T.Mesh(geo, ai < 2 ? conTierra(T, mat, (ai ? 0.9 : 0.5) / W) : mat); m.position.y = -0.03; m.receiveShadow = ai < 2; m.visible = false; m.userData.espera = true; m.name = 'suelo-real-' + ai; G.add(m);
    new T.TextureLoader().load(D.texturas[ai], (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, window.__renderer?.capabilities?.getMaxAnisotropy?.() || 4); mat.map = t; mat.needsUpdate = true; m.visible = true; PX += t.image.width * t.image.height; if (!ai) G.parent?.getObjectByName('matas')?.userData.siembra?.(t.image, R); }, undefined, () => { m.visible = false; }); NT++; });
  // --- las casas: las de más cerca, enteras y vestidas a la manera de su tierra; el resto del pueblo, en una pieza
  // (en el móvil, las siete de más cerca, estén donde estén dentro de esos 80 m: con 42 m, donde las casas pegadas a la cancha ya son piezas hechas a mano
  // —Marañón, Irurita, Luquin— no quedaba ninguna casa del pueblo entera, y el autor juega en el móvil)
  const TI = TIERRA[p.familia] || TIERRA.central, CERCA = 80, MAXC = LIG ? 7 : 18, lejos = []; let enteras = 0;
  const rojizo = (hexc) => { const [a, b, c] = rgb(hexc); return a > b * 1.08 && a > c * 1.18; };
  for (const [ax, az, bx, bz, fondo, area, teja] of D.casas) { const d = Math.hypot((ax + bx) / 2 - cx, (az + bz) / 2 - cz), L = Math.hypot(bx - ax, bz - az), caseta = area < 34 || fondo < 4.2 || L < 4.5;
    if (d < CERCA && enteras < MAXC && !caseta) { enteras++; const c = casaDe(TI, r, [ax, az], [bx, bz], { fondo, tres: area > 150 && r() < 0.35 }); c.tejado = { ...c.tejado, color: rojizo(teja) ? mezcla(c.tejado.color, teja, 0.35) : c.tejado.color };
      // (y el costado que mira a la cancha, con sus ventanas: se quedaba en una pared ciega)
      const ux = (bx - ax) / L, uz = (bz - az) / L, mx = uz * fondo / 2, mz = -ux * fondo / 2; for (const [lado, x, z, s] of [['huecosIzq', ax, az, -1], ['huecosDer', bx, bz, 1]]) { const vx = cx - x - mx, vz = cz - z - mz; if ((vx * ux + vz * uz) * s > Math.hypot(vx, vz) * 0.3) c[lado] = huecosCostado(TI, r, fondo, c.alto); }
      try { casa(T, M, G, c, seed + enteras * 13); } catch (e) { console.warn('[entorno] casa', e); } }
    else lejos.push({ ax, az, bx, bz, fondo, alto: caseta ? 2.6 + r() * 0.8 : area > 380 ? 6 + r() : (r() < 0.3 ? 8.6 : 6.1) + r() * 0.6, teja, nave: area > 380, caseta }); }
  if (lejos.length) G.add(caserio(T, M, lejos, TI, r));
  // --- los árboles: los primeros, de cerca, uno a uno (con su holgura); los demás, fundidos en su detalle de lejos
  try { cargaArboles(QUALITY); } catch (e) { /* se verán al llegar */ }
  const ESP = { atlantic: ['beech', 'oak', 'chestnut'], pyrenean: ['beech', 'pine', 'fir'], ribera: ['poplar', 'oak', 'olive'], central: ['oak', 'chestnut', 'poplar'] }[p.familia] || ['oak', 'chestnut', 'beech'];
  const MAXA = LIG ? 64 : 150, UNO = LIG ? 6 : 14, lista = []; let unos = 0;
  D.arboles.slice(0, MAXA).forEach(([x, z, alto], i) => { const esp = ESP[Math.floor(r() * ESP.length) % ESP.length];
    if (Math.hypot(x - cx, z - cz) < 48 && unos < UNO) { if (arbol(T, M, G, { x, z, alto, especie: esp }, seed + i * 7)) unos++; return; }
    if (holgura(x, z, 0) < 2.2) return; const v = i % VARIANTES, geo = geoArbol(esp, v, LIG ? 0 : 1), k = alto / MEDIDA.get(esp + v).alto; lista.push({ geo, m: mat4(T, x, 0, z, 0, r() * 6.283, 0, k, k, k) }); });
  if (lista.length) { const m = new T.Mesh(fundeArboles(T, lista), [matCorteza(M, 'roble', '#e2d6c6'), matHoja(T, M, '#ffffff', '')]); m.castShadow = !LIG; m.name = 'arboles-campo'; m.userData.arboles = lista.length; G.add(m); }
  G.userData.real = { casas: D.casas.length, enteras, arboles: unos + lista.length };
  return G;
}
/** El resto del pueblo en una pieza: cada casa, su caja con el tejado a dos aguas a lo largo, el muro de su tierra y sus
 *  ventanas (una loseta pequeña que se repite: vano, hueco y carpintería), y el tejado del color del suyo de verdad */
function caserio(T, M, casas, TI, r) {
  const tex = unico('caserio', () => lienzo('caserio', () => { const t = canvasTex(T, 128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 260; i++) c.fillRect((i * 37) % w, (i * 71) % h, 2 + (i % 3), 1 + (i % 2));
      c.fillStyle = '#e9e4d8'; c.fillRect(42, 30, 44, 60); c.fillStyle = '#3a2f2a'; c.fillRect(46, 34, 36, 52); c.fillStyle = '#5b6f80'; c.fillRect(49, 37, 14, 46); c.fillRect(65, 37, 14, 46); c.fillStyle = '#d8d2c4'; c.fillRect(40, 90, 48, 5); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }));
  const pos = [], nor = [], uv = [], col = [], idx = [], muros = (TI.muros || ['#e8e2d4']).map(m => Array.isArray(m) ? ({ dorada: '#c9b48c', parda: '#a8977c', gris: '#a9a59c', clara: '#d2cbb9', roja: '#b58268', oscura: '#8e8676' }[m[1]] || '#b9ab90') : m);
  // (y sus ventanas con luz de noche, una de cada cinco: el hueco, donde lo pinta la loseta)
  const luces = (P4, n, nu, nv) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) if (r2() < 0.2) encendida((a, b) => { const u = (i + (47 + 34 * a) / 128) / nu, v = (j + 1 - (84 - 48 * b) / 128) / nv, m = (e) => (P4[0][e] * (1 - u) + P4[1][e] * u) * (1 - v) + (P4[2][e] * (1 - u) + P4[3][e] * u) * v + n[e] * 0.06; return new T.Vector3(m(0), m(1), m(2)); }, r2()); };
  const r2 = azar(casas.length * 7 + 3);
  const cara = (P4, n, c, u1, v1, liso) => { if (!liso) luces(P4, n, u1, v1); const b = pos.length / 3; P4.forEach((q, i) => { pos.push(q[0], q[1], q[2]); nor.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); uv.push(liso ? 0.06 : (i % 2 ? u1 : 0), liso ? 0.06 : (i < 2 ? 0 : v1)); }); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); };
  for (const h of casas) { const dx = h.bx - h.ax, dz = h.bz - h.az, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, Dx = uz, Dz = -ux, f = h.fondo, H = h.alto, cum = h.caseta ? 0.6 : h.nave ? 1.3 : 1.9 + r() * 0.5;
    const K = new T.Color(h.nave ? '#c9c5ba' : muros[Math.floor(r() * muros.length)]), cm = [K.r, K.g, K.b], t0 = new T.Color(h.teja), tj = h.nave || h.caseta ? t0 : new T.Color(TI.teja || '#a8674a').lerp(t0, 0.45), ct = [tj.r, tj.g, tj.b], sombra = [cm[0] * 0.86, cm[1] * 0.86, cm[2] * 0.86];
    const A = [h.ax, h.az], B = [h.bx, h.bz], A2 = [h.ax + Dx * f, h.az + Dz * f], B2 = [h.bx + Dx * f, h.bz + Dz * f], nu = Math.max(1, Math.round(L / 3.4)), nf = Math.max(1, Math.round(f / 3.4)), nv = h.caseta ? 0.001 : Math.max(1, Math.round(H / 3));
    // (fachada, trasera y los dos costados; las casetas y las naves, lisas)
    const lisa = h.caseta || h.nave;
    cara([[A[0], 0, A[1]], [B[0], 0, B[1]], [A[0], H, A[1]], [B[0], H, B[1]]], [-Dx, 0, -Dz], cm, nu, nv, lisa);
    cara([[B2[0], 0, B2[1]], [A2[0], 0, A2[1]], [B2[0], H, B2[1]], [A2[0], H, A2[1]]], [Dx, 0, Dz], sombra, nu, nv, lisa);
    cara([[A2[0], 0, A2[1]], [A[0], 0, A[1]], [A2[0], H, A2[1]], [A[0], H, A[1]]], [-ux, 0, -uz], sombra, nf, nv, lisa);
    cara([[B[0], 0, B[1]], [B2[0], 0, B2[1]], [B[0], H, B[1]], [B2[0], H, B2[1]]], [ux, 0, uz], cm, nf, nv, lisa);
    // (el tejado a dos aguas, con la cumbrera a lo largo, y sus dos piñones)
    const v = 0.35, M1 = [(A[0] + A2[0]) / 2, (A[1] + A2[1]) / 2], M2 = [(B[0] + B2[0]) / 2, (B[1] + B2[1]) / 2], k = Math.hypot(f / 2, cum), ny = (f / 2) / k, nh = cum / k;
    cara([[A[0] - Dx * v, H - 0.05, A[1] - Dz * v], [B[0] - Dx * v, H - 0.05, B[1] - Dz * v], [M1[0], H + cum, M1[1]], [M2[0], H + cum, M2[1]]], [-Dx * nh, ny, -Dz * nh], ct, 1, 1, true);
    cara([[B2[0] + Dx * v, H - 0.05, B2[1] + Dz * v], [A2[0] + Dx * v, H - 0.05, A2[1] + Dz * v], [M2[0], H + cum, M2[1]], [M1[0], H + cum, M1[1]]], [Dx * nh, ny, Dz * nh], [ct[0] * 0.9, ct[1] * 0.9, ct[2] * 0.9], 1, 1, true);
    for (const [P0, P1, PM, n] of [[A2, A, M1, [-ux, 0, -uz]], [B, B2, M2, [ux, 0, uz]]]) { const b = pos.length / 3; for (const q of [[P0[0], H, P0[1]], [P1[0], H, P1[1]], [PM[0], H + cum, PM[1]]]) { pos.push(q[0], q[1], q[2]); nor.push(n[0], n[1], n[2]); col.push(sombra[0], sombra[1], sombra[2]); uv.push(0.06, 0.06); } idx.push(b, b + 1, b + 2); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
  const m = new T.Mesh(geo, M({ map: tex, vertexColors: true, roughness: 0.92, side: T.DoubleSide })); m.castShadow = !LIG; m.receiveShadow = false; m.name = 'caserio'; m.userData.casas = casas.length; return m;
}
/** Funde unos cuantos árboles del mundo (su geometría de dos grupos: corteza y hoja), cada uno en su sitio, en una pieza de
 *  dos materiales. Las geometrías, que son las compartidas, no se sueltan */
function fundeArboles(T, lista) {
  const pos = [], nor = [], uv = [], col = [], ix = [[], []], v = new T.Vector3(), n3 = new T.Matrix3(); let base = 0;
  for (const q of lista) { const g = q.geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, K = g.attributes.color; n3.getNormalMatrix(q.m);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(q.m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); uv.push(U.getX(i), U.getY(i)); if (K) col.push(K.getX(i), K.getY(i), K.getZ(i)); else col.push(1, 1, 1); }
    const I = g.index; for (const gr of g.groups.length ? g.groups : [{ start: 0, count: I ? I.count : P.count, materialIndex: 0 }]) { const d = ix[gr.materialIndex ? 1 : 0]; for (let i = gr.start; i < gr.start + gr.count; i++) d.push((I ? I.getX(i) : i) + base); }
    base += P.count; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setIndex([...ix[0], ...ix[1]]); geo.addGroup(0, ix[0].length, 0); geo.addGroup(ix[0].length, ix[1].length, 1); geo.computeBoundingSphere(); return geo;
}

/** La obra que no se puede atravesar, cada una un rectángulo con su giro y su altura: la de la cancha (obst: [{ x0, x1, z0, z1,
 *  alto }], de court.js obstaculos()) y la del propio lugar (cada casa con su alero y cada muro). alero: false, las casas a
 *  ras de fachada (para mirar si se pisan entre ellas) */
function obraDe(lugar, obst = [], alero = true) {
  const O = obst.map(o => ({ cx: (o.x0 + o.x1) / 2, cz: (o.z0 + o.z1) / 2, ux: 1, uz: 0, hl: (o.x1 - o.x0) / 2, hw: (o.z1 - o.z0) / 2, alto: o.alto ?? 10, que: 'cancha' }));
  (lugar || []).forEach((p, i) => { if ((p.t !== 'casa' && p.t !== 'muro') || !p.a || !p.b) return; const dx = p.b[0] - p.a[0], dz = p.b[1] - p.a[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    if (p.t === 'casa') { const fo = p.fondo || 8, vu = alero ? p.tejado?.vuelo ?? 0.55 : 0, la = alero ? p.tejado?.lado ?? 0.3 : 0; O.push({ cx: (p.a[0] + p.b[0]) / 2 + uz * fo / 2, cz: (p.a[1] + p.b[1]) / 2 - ux * fo / 2, ux, uz, hl: L / 2 + la, hw: fo / 2 + vu, alto: (p.alto || 6.5) + (p.y || 0), que: 'casa', i }); }
    else O.push({ cx: (p.a[0] + p.b[0]) / 2, cz: (p.a[1] + p.b[1]) / 2, ux, uz, hl: L / 2, hw: (p.grosor || 0.45) / 2 + 0.1, alto: Math.max(p.alto || 1.6, p.alto2 || 0) + (p.y || 0), que: 'muro', i }); });
  return O;
}
/** Cuántos metros se meten dos rectángulos girados (obraDe) uno en otro; 0 si no se tocan */
const pisan = (A, B) => { let m = 1e9; for (const [x, z] of [[A.ux, A.uz], [-A.uz, A.ux], [B.ux, B.uz], [-B.uz, B.ux]]) { const r = (R) => R.hl * Math.abs(R.ux * x + R.uz * z) + R.hw * Math.abs(-R.uz * x + R.ux * z), d = Math.abs((B.cx - A.cx) * x + (B.cz - A.cz) * z); m = Math.min(m, r(A) + r(B) - d); if (m <= 0) return 0; } return m; };
/** LA REVISIÓN DE UN LUGAR, con lógica de obra de verdad (el autor, 30 nov 2026: «aplica lógicas reales al juego,
 *  arquitectónicamente hablando también»): devuelve, en frases, lo que no podría ser: dos casas metidas una en otra, una casa
 *  metida en la cancha (más de lo que es estar adosada), un árbol plantado dentro de una pared, una farola o un banco dentro
 *  de una casa o de la obra de la cancha, o dos cosas plantadas en el mismo sitio. Vacío si todo cabe. */
/** Un árbol de los del pueblo fuera de un lugar hecho a mano: en los huecos de las casas de alrededor (entorno.js) y en la
 *  avenida del Labrit (court.js). (30 nov 2026, el autor: «que todos los frontones tengan árboles nuevos, igual que los que
 *  hay en Herriz Herri»: ahí quedaban las copas de icosaedro de antes.) x, z: en el grupo g; alto, el que tendría */
export function arbolSuelto(T, M, g, x, z, alto = 6, seed = 7) {
  const antes = OBST; OBST = [];
  LIG = typeof window !== 'undefined' && window.__lugarLigero != null ? !!window.__lugarLigero : TACTIL || QUALITY === 'low';
  try { arbol(T, M, g, { x, z, alto }, seed); } catch (e) { console.warn('[árbol]', e); } finally { OBST = antes; }
}
export function revisaLugar(lugar, obst = []) {
  const O = obraDe(lugar, obst, false), mal = [], casas = O.filter(o => o.que === 'casa'), cancha = O.filter(o => o.que === 'cancha' && o.alto > 3);
  // (lo que se meten dos rectángulos girados: el menor solape entre sus cuatro ejes; 0 o menos, no se tocan)
  const pisa = pisan;
  const de = (o) => `la casa ${o.i} (${lugar[o.i].a.map(n => Math.round(n)).join(', ')})`;
  // (una torre —un torreón, la torrecilla de un reloj: torre: true— sale del tejado de su casa: esa sí va dentro de ella)
  const torre = (o) => !!lugar[o.i].torre;
  for (let i = 0; i < casas.length; i++) { for (let j = i + 1; j < casas.length; j++) { const q = torre(casas[i]) || torre(casas[j]) ? 0 : pisa(casas[i], casas[j]); if (q > 0.4) mal.push(`${de(casas[i])} y ${de(casas[j])} se meten ${q.toFixed(1)} m una en otra`); }
    for (const k of cancha) { const q = pisa(casas[i], k); if (q > 0.9) mal.push(`${de(casas[i])} se mete ${q.toFixed(1)} m en la obra de la cancha`); } }
  const antes = OBST; OBST = obraDe(lugar, obst);
  (lugar || []).forEach((p, i) => { if (p.t === 'arbol' && holgura(p.x, p.z, 0) < 0.55) mal.push(`el árbol ${i} (${Math.round(p.x)}, ${Math.round(p.z)}) está plantado dentro de una pared`); });
  OBST = antes;
  // (lo menudo de la calle: ni una farola ni un banco dentro de una casa, de un muro o de la obra de la cancha —la
  // cubierta no cuenta: debajo de ella sí se puede estar—; ni un árbol con el tronco en una farola o en otro árbol)
  const dentro = (x, z) => O.find(o => !(o.que === 'cancha' && o.alto >= 16) && Math.abs((x - o.cx) * o.ux + (z - o.cz) * o.uz) < o.hl - 0.05 && Math.abs(-(x - o.cx) * o.uz + (z - o.cz) * o.ux) < o.hw - 0.05);
  const pt = (p) => `(${Math.round(p.x)}, ${Math.round(p.z)})`, sueltos = (lugar || []).map((p, i) => ({ p, i })).filter(({ p }) => (p.t === 'farola' || p.t === 'banco' || p.t === 'arbol') && p.x != null);
  for (const { p, i } of sueltos) { if (p.t === 'arbol') continue; const o = dentro(p.x, p.z); if (o) mal.push(`${p.t === 'farola' ? 'la farola' : 'el banco'} ${i} ${pt(p)} está dentro de ${o.que === 'casa' ? 'una casa' : o.que === 'muro' ? 'un muro' : 'la obra de la cancha'}`); }
  for (let a = 0; a < sueltos.length; a++) for (let b = a + 1; b < sueltos.length; b++) { const A = sueltos[a], B = sueltos[b]; if (A.p.t !== 'arbol' && B.p.t !== 'arbol') continue;
    const d = Math.hypot(A.p.x - B.p.x, A.p.z - B.p.z), min = A.p.t === 'arbol' && B.p.t === 'arbol' ? 1.2 : 0.6;
    if (d < min) mal.push(`${A.p.t === 'arbol' ? 'el árbol' : A.p.t === 'farola' ? 'la farola' : 'el banco'} ${A.i} ${pt(A.p)} y ${B.p.t === 'arbol' ? 'el árbol' : B.p.t === 'farola' ? 'la farola' : 'el banco'} ${B.i} ${pt(B.p)} están uno encima de otro (${d.toFixed(1)} m)`); }
  return mal;
}

/** A qué distancia ha de empezar un monte (su arco, de p.desde a p.hasta, alrededor de (0, 15), como lo levanta monte())
 *  para quedar detrás de todas las casas de verdad de ese arco, con su margen */
function tras(p, pts) {
  const R = p.dist || 240, a0 = p.desde ?? -60, a1 = p.hasta ?? 60; let lejos = 0;
  for (const [x, z] of pts) { const r = Math.hypot(x, z - 15); let a = Math.atan2(x, -(z - 15)) * 180 / Math.PI; while (a < a0) a += 360; while (a >= a0 + 360) a -= 360; if (a <= a1) lejos = Math.max(lejos, r); }
  return lejos ? Math.max(R, lejos + 16) : R;
}
const PIEZA = { casa, muro, monte, arbol, suelo, farola, escalones, verja, parque, hiedra, banco, porche, prado, campo, papelera, fuente };
/** Monta el lugar en el grupo del frontón: cada pieza de la lista, con lo suyo. pintado: los lienzos del montaje de antes (userData.pintado del lugar de entonces); los que valen se aprovechan
 *  y salen de la lista: lo que quede en ella al volver no se ha usado, y lo suelta quien la dio */
export function buildLugar(T, M, g, lugar, seed = 7, { obst = [], campo: cmp = null, pintado = null } = {}) {
  const G = new T.Group(), t0 = performance.now(); G.name = 'lugar'; g.add(G); PX = 0; NT = 0; CACHE = new Map(); LUZ = []; ANTES = pintado; PINTADO = new Map(); YA = 0;
  // (ligero: con el dedo o en calidad baja; window.__lugarLigero lo fuerza a un lado o al otro, para las pruebas)
  LIG = typeof window !== 'undefined' && window.__lugarLigero != null ? !!window.__lugarLigero : TACTIL || QUALITY === 'low';
  // (la obra que no se puede atravesar: la de la cancha, que la da court.js (obst: [{ x0, x1, z0, z1, alto }]), y la del
  // propio lugar: cada casa con su alero y cada muro. Cada una, un rectángulo con su giro y su altura)
  OBST = obraDe(lugar, obst);
  // (el campo de alrededor, cmp: { color, familia, bruma }: solo en los frontones aparte, que están solos en su llano; en
  // la plaza del pueblo de verdad no hace falta. Las carreteras del lugar, firmes, no se plantan)
  // (con el entorno de verdad, cmp.real, del lugar hecho a mano solo quedan el monte de detrás y lo que no tiene sitio: las
  // casas, los árboles, el prado y lo demás los pone la realidad)
  // (y el monte, por detrás del pueblo de verdad: antes, en Areso, se levantaba a 30 m, encima de las casas reales, y de él
  // solo asomaban trozos de tejado)
  // (EN HERRI PILOTA, LAS CASAS DE LA FOTO SE QUEDAN —28 dic 2026; el autor: «los exteriores sean así, los edificios», «que sean exactamente igual para que la gente de esos pueblos se
  // identifique»—. Lo calcado de la foto —el muro de Areso con su arco, el ayuntamiento de Leitza, la casa blanca de Izco— se tiraba entero y en su sitio salían casas cualesquiera con la
  // planta de la ortofoto. Ahora manda la foto en lo de cerca: solo se quitan el prado, lo de relleno y, del pueblo de verdad, lo que pisa a lo calcado. tools/frontones-datos.mjs)
  if (cmp?.real?.texturas?.[1] && PILOTA) { const foto = (lugar || []).filter(q => q.t === 'monte' || q.real || (q.t !== 'prado' && !q.relleno)).map(q => q.t === 'arbol' && q.y && !q.real ? { ...q, y: 0 } : q), obra = obraDe(foto, [], false), firme = foto.filter(q => q.t === 'suelo' && ((q.y || 0) > 0.2 || (q.tipo && q.tipo !== 'hierba')));
    const cerca = (x, z, m) => obra.some(o => { const dx = x - o.cx, dz = z - o.cz; return Math.abs(dx * o.ux + dz * o.uz) < o.hl + m && Math.abs(-dx * o.uz + dz * o.ux) < o.hw + m; }) || firme.some(q => x > Math.min(q.x0, q.x1) - m && x < Math.max(q.x0, q.x1) + m && z > Math.min(q.z0, q.z1) - m && z < Math.max(q.z0, q.z1) + m);
    const casas = (cmp.real.casas || []).filter(([ax, az, bx, bz, fondo]) => { const o = obraDe([{ t: 'casa', a: [ax, az], b: [bx, bz], fondo }], [], false)[0]; o.hl += 2.5; o.hw += 2.5; return !obra.some(q => pisan(q, o) > 0) && !firme.some(q => pisan({ cx: (q.x0 + q.x1) / 2, cz: (q.z0 + q.z1) / 2, ux: 1, uz: 0, hl: Math.abs(q.x1 - q.x0) / 2, hw: Math.abs(q.z1 - q.z0) / 2 }, o) > 0); });
    const arboles = (cmp.real.arboles || []).filter(([x, z]) => !(x > -24 && x < 26 && z > -16 && z < 40) && !cerca(x, z, 2.5) && !foto.some(q => q.t === 'arbol' && Math.hypot(q.x - x, q.z - z) < 5));
    cmp = { ...cmp, real: { ...cmp.real, casas, arboles } }; const pts = [...casas.map(([ax, az, bx, bz]) => [(ax + bx) / 2, (az + bz) / 2]), ...obra.map(o => [o.cx, o.cz])];
    lugar = foto.map(q => q.t === 'monte' && !q.cerca ? { ...q, dist: tras(q, pts) } : q); }
  else if (cmp?.real?.texturas?.[1]) { const pts = (cmp.real.casas || []).map(([ax, az, bx, bz]) => [(ax + bx) / 2, (az + bz) / 2]);
    lugar = (lugar || []).filter(q => q.t === 'monte' || q.real).map(q => q.t === 'monte' ? { ...q, dist: tras(q, pts) } : q); }
  OBST = obraDe([...(lugar || []), ...(cmp?.real?.casas || []).map(([ax, az, bx, bz, fondo]) => ({ t: 'casa', a: [ax, az], b: [bx, bz], fondo, alto: 6.5 }))], obst);
  HOYO = cmp ? hoyoDe(lugar) : null;
  if (lugar?.length) lugar = [...lugar, ...mobiliario(lugar, OBST)];
  if (cmp) lugar = [...(lugar || []), { t: 'campo', ...cmp, firmes: (lugar || []).filter(q => q.t === 'suelo' && q.tipo && q.tipo !== 'hierba').map(q => ({ x0: Math.min(q.x0, q.x1), x1: Math.max(q.x0, q.x1), z0: Math.min(q.z0, q.z1), z1: Math.max(q.z0, q.z1) })) }];
  (lugar || []).forEach((p, i) => { try { PIEZA[p.t]?.(T, M, G, p, seed * 31 + i * 17 + 5); } catch (e) { console.warn('[lugar]', p.t, e); } });
  // (la hierba, más seca cuanto más al sur. Solo al aire libre: aquí se llega siempre con el lugar de fuera)
  if (PILOTA && lugar?.length) try { matas(T, M, G, { obra: obraDe([...lugar, ...(cmp?.real?.casas || []).map(([ax, az, bx, bz, fondo]) => ({ t: 'casa', a: [ax, az], b: [bx, bz], fondo, alto: 6.5 }))], [], false), lugar, azar: azar(seed + 313), ligero: LIG, seca: { atlantic: 0.08, pyrenean: 0.18, ribera: 0.75 }[cmp?.familia] ?? 0.4 }); } catch (e) { console.warn('[lugar] matas', e); }
  try { ventanasLuz(T, G, azar(seed + 71)); } catch (e) { console.warn('[lugar] ventanas', e); }
  // (la obra y lo plantado, para que la gente de pie de los frontones sin grada no se meta dentro: court.js)
  G.userData.obra = OBST.filter(o => o.que !== 'cancha').map(({ cx, cz, ux, uz, hl, hw }) => ({ cx, cz, ux, uz, hl, hw }));
  G.userData.sueltos = (lugar || []).filter(p => p.x != null && p.z != null && ['arbol', 'farola', 'banco', 'papelera', 'fuente'].includes(p.t)).map(p => ({ x: p.x, z: p.z, r: p.t === 'arbol' ? 0.7 : p.t === 'banco' || p.t === 'fuente' ? 1.3 : 0.5 }));
  CACHE = new Map(); OBST = []; HOYO = null; LUZ = [];
  // (los lienzos con clave de este montaje, para el siguiente; ya: cuántos venían del de antes)
  G.userData.pintado = PINTADO; G.userData.ya = YA; ANTES = null; PINTADO = new Map();
  G.userData.px = PX; G.userData.nt = NT; G.userData.ligero = LIG; G.userData.ms = Math.round(performance.now() - t0);   // (lo que pesa y lo que ha tardado en montarse, para las pruebas)
  return G;
}
