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
import { canvasTex, grain, boxesGeo } from './court.js';

const azar = (seed) => { let s = (Math.abs(Math.round(seed)) * 7919 + 13) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const rgb = (hex) => { const n = parseInt(String(hex).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/** Un color más oscuro (k < 1) o más claro (k > 1) */
const tono = (hex, k) => { const f = (v) => Math.max(0, Math.min(255, Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)))), [r, g, b] = rgb(hex); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** Un ruido suave de una dimensión, que se repite: para perfiles de monte y para que las hiladas suban y bajen */
const ruido = (seed) => { const r = azar(seed), v = Array.from({ length: 64 }, () => r()); return (t) => { const x = ((t % 1) + 1) % 1 * 63, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; }; };
// --- las piedras de cada tierra: sus tonos y el color de su mortero
export const PIEDRA = {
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

/** Una fachada entera: el muro, el zócalo, las esquinas de sillar, los huecos y la sombra del alero. pico: lo que sube el
 *  piñón por encima del alero, si esta cara lo tiene */
function fachada(c, w, h, Lm, Hm, F, r, pico = 0) {
  const px = w / Lm, py = h / Hm, Y = (y) => h - y * py; pintaMuro(c, w, h, Lm, Hm, F.muro, r);
  if (F.zocalo) { const [za, zm] = F.zocalo; c.save(); c.beginPath(); c.rect(0, Y(za), w, za * py + 1); c.clip(); pintaMuro(c, w, h, Lm, Hm, zm, r); c.restore(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, Y(za) - 1, w, 1.6); }
  if (F.franjas) for (const [ya, yb, col] of F.franjas) { c.fillStyle = col; c.fillRect(0, Y(yb), w, (yb - ya) * py); }   // (franjas pintadas: la imposta, el zócalo de color)
  if (F.esquinas) { const col = F.esquinas, hb = 0.32 * py; let k = 0; for (let yy = h; yy > Y(Hm - pico) - hb; yy -= hb, k++) { const l = (k % 2 ? 0.62 : 0.36) * px; c.fillStyle = tono(col, 0.86 + r() * 0.26); c.fillRect(0, yy - hb + 1, l, hb - 2); c.fillStyle = tono(col, 0.86 + r() * 0.26); c.fillRect(w - l, yy - hb + 1, l, hb - 2); } }
  for (const hu of F.huecos || []) hueco(c, px, py, Y, hu, F, r);
  if (!pico) { const g = c.createLinearGradient(0, 0, 0, 0.55 * py); g.addColorStop(0, 'rgba(0,0,0,.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 0.55 * py); }
}

const TEX = (T, Lm, Hm, pinta) => { const k = Math.min(44, 1024 / Math.max(Lm, Hm, 1)); return canvasTex(T, Math.max(32, Math.round(Lm * k)), Math.max(32, Math.round(Hm * k)), pinta); };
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
  const tj = { tipo: 'dos', alto: Math.min(2.6, fo * 0.2), vuelo: 0.55, color: '#a4553c', ...(p.tejado || {}) }, rise = tj.tipo === 'plano' ? 0 : tj.alto, una = tj.tipo === 'una', pin = tj.tipo === 'pinon';
  const F0 = { muro: p.muro || '#efece4', zocalo: p.zocalo, esquinas: p.esquinas, marco: p.marco, contras: p.contras, carp: p.carp, puerta: p.puerta, rejas: p.rejas, flores: p.flores, franjas: p.franjas, cerradas: p.cerradas };
  // (lo que mide de alto cada cara: [en su extremo izquierdo, en el derecho, en el pico]; hT y hF, la trasera y la delantera)
  const lat = una && (tj.cae === 'izq' || tj.cae === 'der'), hI = lat && tj.cae === 'der' ? alto + rise : alto, hD = lat && tj.cae === 'izq' ? alto + rise : alto;   // (a un agua de lado: lo que mide por la izquierda y por la derecha)
  const hF = alto, hT = lat ? alto : una ? alto + (tj.cae === 'atras' ? -rise : rise) : alto;
  const caras = lat ? { frente: [an, hI, hD, 0], atras: [an, hD, hI, 0], izq: [fo, hI, hI, 0], der: [fo, hD, hD, 0] }
    : { frente: [an, hF, hF, pin ? alto + rise : 0], atras: [an, hT, hT, pin ? alto + rise : 0], izq: [fo, hT, hF, !una && !pin ? alto + rise : 0], der: [fo, hF, hT, !una && !pin ? alto + rise : 0] };
  const huecos = { frente: p.huecos, atras: p.huecosAtras, izq: p.huecosIzq, der: p.huecosDer };
  for (const [k, [L, hA, hB, hM]] of Object.entries(caras)) { const H = Math.max(hA, hB, hM || 0), F = { ...F0, ...(p[k] || {}), huecos: huecos[k] || (p[k] || {}).huecos || [] }, sd = seed * 13 + k.length * 7 + L;
    const m = pared(T, L, hA, hB, hM, M({ map: TEX(T, L, H, (c, w, h) => fachada(c, w, h, L, H, F, azar(sd), hM ? hM - Math.min(hA, hB) : Math.abs(hA - hB))), roughness: 0.94 }));
    if (k === 'atras') { m.rotation.y = Math.PI; m.position.set(an, 0, -fo); } else if (k === 'izq') { m.rotation.y = -Math.PI / 2; m.position.set(0, 0, -fo); } else if (k === 'der') { m.rotation.y = Math.PI / 2; m.position.set(an, 0, 0); }
    G.add(m);
    // (los balcones: su losa y su barandilla de barrotes de hierro, de verdad, con sus macetas)
    for (const [u0, y, ww, , tipo, ex = {}] of F.huecos) if (tipo === 'b' && y > 1 && ex.balcon !== false) { const u = ex.bu ?? u0, bw = (ex.balcon || ww + 0.7), bd = 0.62, L0 = [], hierro = M({ color: ex.hierro || '#1c1c20', roughness: 0.6, metalness: 0.4 });
      const Gb = new T.Group(); Gb.rotation.y = m.rotation.y; Gb.position.copy(m.position); G.add(Gb);
      const losa = new T.Mesh(new T.BoxGeometry(bw, 0.1, bd), M({ color: ex.losa || '#b9b2a4', roughness: 0.9 })); losa.position.set(u, y - 0.05, bd / 2); losa.castShadow = true; Gb.add(losa);
      for (const yy of [y + 0.08, y + 0.98]) { L0.push({ w: bw, h: 0.035, d: 0.035, x: u, y: yy, z: bd - 0.03 }); for (const sg of [-1, 1]) L0.push({ w: 0.035, h: 0.035, d: bd, x: u + sg * (bw / 2 - 0.02), y: yy, z: bd / 2 }); }
      for (let x = -bw / 2 + 0.02; x <= bw / 2; x += 0.13) L0.push({ w: 0.02, h: 0.9, d: 0.02, x: u + x, y: y + 0.53, z: bd - 0.03 });
      for (const sg of [-1, 1]) for (let z = 0.12; z < bd - 0.05; z += 0.13) L0.push({ w: 0.02, h: 0.9, d: 0.02, x: u + sg * (bw / 2 - 0.02), y: y + 0.53, z });
      const bar = new T.Mesh(boxesGeo(T, L0), hierro); bar.castShadow = true; Gb.add(bar);
      if (ex.macetas || p.macetas) { const hoja = M({ color: '#4a8a3a', roughness: 0.9 }), tiesto = M({ color: '#a8583a', roughness: 0.9 }), flor = ['#d8344a', '#e86a8a', '#f4f0e6', '#e8a23a', '#c83aa0'];
        for (let x = -bw / 2 + 0.22, i = 0; x < bw / 2 - 0.1; x += 0.36 + r() * 0.18, i++) { const t = new T.Mesh(new T.CylinderGeometry(0.1, 0.075, 0.16, 7), tiesto); t.position.set(u + x, y + 1.1, bd - 0.03); Gb.add(t);
          const h1 = new T.Mesh(new T.IcosahedronGeometry(0.17 + r() * 0.08, 0), hoja); h1.position.set(u + x, y + 1.32, bd - 0.03); h1.scale.y = 0.8; Gb.add(h1);
          const f1 = new T.Mesh(new T.IcosahedronGeometry(0.085, 0), M({ color: flor[i % flor.length], roughness: 0.8 })); f1.position.set(u + x + (r() - 0.5) * 0.14, y + 1.46, bd + 0.02); Gb.add(f1); } }
    }
  }
  // --- el tejado: los faldones de teja, con su vuelo, la cumbrera y el canto de madera del alero
  const vu = tj.vuelo, vl = tj.lado ?? 0.3, canto = M({ color: tj.canto || '#4a3626', roughness: 0.9 }), bajo = M({ color: tj.bajo || '#5a4432', roughness: 0.95 });
  const faldon = (Lx, Lz, girada) => { const mt = M({ map: TEX(T, Lx, Lz, (c, w, h) => tejas(c, w, h, Lx, Lz, tj.color, azar(seed * 3 + Lx * 5 + Lz), girada)), roughness: 0.86 }); const m = new T.Mesh(new T.BoxGeometry(Lx, 0.13, Lz), [canto, canto, mt, bajo, canto, canto]); m.castShadow = true; m.receiveShadow = true; G.add(m); return m; };
  if (tj.tipo === 'plano') { const m = new T.Mesh(new T.BoxGeometry(an + 0.2, 0.25, fo + 0.2), M({ color: tj.color, roughness: 0.9 })); m.position.set(an / 2, alto + 0.12, -fo / 2); m.castShadow = true; G.add(m); }
  else if (lat) { const sg = tj.cae === 'izq' ? 1 : -1, a = Math.atan2(rise, an), sl = (an + 2 * vl) / Math.cos(a), m = faldon(sl, fo + 2 * vu, true); m.position.set(an / 2, alto + rise / 2 + 0.07, -fo / 2); m.rotation.z = sg * a; }
  else if (una) { const sg = tj.cae === 'atras' ? -1 : 1, a = Math.atan2(rise, fo), sl = (fo + 2 * vu) / Math.cos(a), m = faldon(an + 2 * vl, sl); m.position.set(an / 2, alto + sg * rise / 2 + 0.07, -fo / 2); m.rotation.x = sg * a; }
  else if (pin) { const a = Math.atan2(rise, an / 2), sl = (an / 2 + vl) / Math.cos(a);
    for (const sg of [-1, 1]) { const m = faldon(sl, fo + 2 * vu, true); m.position.set(an / 2 + sg * (an / 2 + vl) / 2, alto + rise - (sl / 2) * Math.sin(a) + 0.08, -fo / 2); m.rotation.z = -sg * a; }
    const cb = new T.Mesh(new T.BoxGeometry(0.34, 0.12, fo + 2 * vu), M({ color: tono(tj.color, 0.85), roughness: 0.86 })); cb.position.set(an / 2, alto + rise + 0.14, -fo / 2); G.add(cb); }
  else { const a = Math.atan2(rise, fo / 2), sl = (fo / 2 + vu) / Math.cos(a);
    for (const sg of [-1, 1]) { const m = faldon(an + 2 * vl, sl); m.position.set(an / 2, alto + rise - (sl / 2) * Math.sin(a) + 0.08, -fo / 2 + sg * (fo / 2 + vu) / 2); m.rotation.x = sg * a; }
    const cb = new T.Mesh(new T.BoxGeometry(an + 2 * vl, 0.12, 0.34), M({ color: tono(tj.color, 0.85), roughness: 0.86 })); cb.position.set(an / 2, alto + rise + 0.14, -fo / 2); G.add(cb); }
  // --- las chimeneas: [a lo largo de la fachada, a lo hondo (0 delante, 1 detrás), lo que sobresale, su color]
  for (const [u, k = 0.5, hc = 1.2, col] of p.chimeneas || []) { const zc = -fo * k, yr = lat ? alto + rise * (tj.cae === 'izq' ? u / an : 1 - u / an) : pin ? alto + rise * (1 - Math.abs(u - an / 2) / (an / 2)) : una ? alto + (tj.cae === 'atras' ? -1 : 1) * rise * k : alto + rise * (1 - Math.abs(k - 0.5) * 2);
    const cm = M({ map: TEX(T, 0.6, hc + 0.6, (c, w, h) => pintaMuro(c, w, h, 0.6, hc + 0.6, col || p.muro || '#efece4', azar(seed + u))), roughness: 0.94 });
    const ch = new T.Mesh(new T.BoxGeometry(0.6, hc + 0.6, 0.6), cm); ch.position.set(u, yr + hc / 2 - 0.1, zc); ch.castShadow = true; G.add(ch);
    const tapa = new T.Mesh(new T.BoxGeometry(0.82, 0.08, 0.82), M({ color: '#8a8478', roughness: 0.9 })); tapa.position.set(u, yr + hc + 0.24, zc); G.add(tapa);
    const som = new T.Mesh(new T.ConeGeometry(0.5, 0.3, 4), M({ color: tono(tj.color, 0.9), roughness: 0.86 })); som.position.set(u, yr + hc + 0.52, zc); som.rotation.y = Math.PI / 4; G.add(som);
    for (const sg of [-1, 1]) { const pie = new T.Mesh(new T.BoxGeometry(0.1, 0.22, 0.1), M({ color: '#8a8478', roughness: 0.9 })); pie.position.set(u + sg * 0.26, yr + hc + 0.36, zc + sg * 0.26); G.add(pie); const pie2 = pie.clone(); pie2.position.set(u + sg * 0.26, yr + hc + 0.36, zc - sg * 0.26); G.add(pie2); } }
  return G;
}

/** Un muro o una tapia de a a b: de piedra, de bloque o revocado, por las dos caras, con su albardilla */
function muro(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), h = p.alto || 1.6, gr = p.grosor || 0.45, h2 = p.alto2 ?? h;
  const G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'muro'; g.add(G);
  const Hx = Math.max(h, h2), mt = M({ map: TEX(T, L, Hx, (c, w, hh) => (p.huecos || p.esquinas || p.zocalo ? fachada(c, w, hh, L, Hx, { muro: p.muro || ['piedra', 'parda'], huecos: p.huecos, esquinas: p.esquinas, zocalo: p.zocalo, marco: p.marco }, azar(seed), 1) : pintaMuro(c, w, hh, L, Hx, p.muro || ['piedra', 'parda'], azar(seed)))), roughness: 0.95 });
  const f = pared(T, L, h, h2, 0, mt); f.position.z = gr / 2; G.add(f); const t = pared(T, L, h2, h, 0, mt); t.rotation.y = Math.PI; t.position.set(L, 0, -gr / 2); G.add(t);
  const cm = M({ color: p.albardilla || colorDe(p.muro || ['piedra', 'parda']), roughness: 0.95 });
  const a = Math.atan2(h2 - h, L), cap = new T.Mesh(new T.BoxGeometry(Math.hypot(L, h2 - h) + 0.06, p.albardilla ? 0.1 : 0.04, gr + (p.albardilla ? 0.14 : 0)), cm); cap.position.set(L / 2, (h + h2) / 2 + (p.albardilla ? 0.05 : 0.02), 0); cap.rotation.z = a; cap.castShadow = true; G.add(cap);
  for (const [x, hh] of [[0, h], [L, h2]]) { const e = new T.Mesh(new T.PlaneGeometry(gr, hh), cm); e.position.set(x, hh / 2, 0); e.rotation.y = x ? Math.PI / 2 : -Math.PI / 2; G.add(e); }
  return G;
}

// --- el monte de detrás -------------------------------------------------------------------------------------------------
/** El monte: una ladera que rodea la cancha por donde la enseña su foto. desde y hasta, en grados (0, detrás del frontis;
 *  90, a la derecha; -90, a la izquierda; 180, al fondo); dist, lo lejos que empieza; alto, lo que sube; tipo: 'bosque',
 *  'prado' (prados con setos y manchas de bosque), 'roca' (con peñas arriba), 'seco' o 'lejos' (azulado, de una pieza) */
function monte(T, M, g, p, seed) {
  const r = azar(seed), n1 = ruido(seed + 1), n2 = ruido(seed + 2), N = 56, R = p.dist || 240, alto = p.alto || 60, a0 = (p.desde ?? -60) * Math.PI / 180, a1 = (p.hasta ?? 60) * Math.PI / 180, fondo = p.fondo || alto * 2.2, tipo = p.tipo || 'bosque';
  const pos = [], uv = [], idx = [], FIL = 5, perfil = (t) => { const borde = a1 - a0 >= Math.PI * 1.99 ? 1 : Math.min(1, Math.min(t, 1 - t) * (p.caida ?? 5)); return alto * (0.5 + 0.5 * n1(t * (p.suave ? 0.16 : 0.37) + 0.1) + (p.suave ? 0.06 : 0.22) * (n2(t * 1.7) - 0.5)) * (0.25 + 0.75 * borde * (2 - borde)); };
  for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + (a1 - a0) * t, sx = Math.sin(a), sz = -Math.cos(a), h = perfil(t);
    for (let j = 0; j <= FIL; j++) { const k = j / FIL, rr = R + fondo * k, y = (p.base ?? -1.5) + h * Math.pow(k, 0.75) * (1 + 0.1 * (n2(t * 3.1 + k) - 0.5)); pos.push(sx * rr, y, 15 + sz * rr); uv.push(t, k); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < FIL; j++) { const a = i * (FIL + 1) + j, b = a + FIL + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const COL = { bosque: ['#3f6a3a', '#2f5a30'], prado: ['#7aa84a', '#5f9440'], roca: ['#5a7a48', '#8a8c84'], seco: ['#9a9a62', '#8a8452'], lejos: ['#8fa6b8', '#7f98ae'] }[tipo] || ['#3f6a3a', '#2f5a30'];
  const tex = canvasTex(T, 1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, p.color || COL[0]); gr.addColorStop(1, p.color2 || COL[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    if (tipo === 'lejos') { for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 40 + r() * 160, 3 + r() * 10); } return; }
    if (tipo === 'prado' || tipo === 'seco') {   // (los prados, cada uno de su verde, con sus setos; y manchas de bosque)
      for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, ww = 30 + r() * 90, hh = 10 + r() * 26; const ap = 0.3 + 0.7 * y / h; c.fillStyle = tono(p.color || COL[0], 0.9 + r() * 0.3); c.globalAlpha = 0.7; c.beginPath(); c.ellipse(x, y, ww, hh * ap, (r() - 0.5) * 0.3, 0, 7); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(50,80,36,.55)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, ww, hh * ap, 0, Math.PI * (0.9 + r() * 0.4), Math.PI * (1.6 + r() * 0.5)); c.stroke(); } }
    const nb = tipo === 'bosque' ? 2600 : tipo === 'roca' ? 1800 : 2600, BOSQ = p.bosque || (tipo === 'bosque' ? p.color || '#3a6a34' : '#3f6a36');   // (las copas de los árboles, de lejos: manchas redondas, las de arriba más oscuras)
    for (let i = 0; i < nb; i++) { const x = r() * w, y = r() * h, s = (tipo === 'bosque' ? 3 : 2) + r() * (tipo === 'bosque' ? 6 : 4), k = tipo === 'bosque' ? 1 : n1(x / w * 9 + y / h * 2.3) > 0.56 ? 1 : 0; if (!k) continue;
      const ap = 0.3 + 0.7 * y / h; c.fillStyle = tono(BOSQ, 0.62 + r() * 0.62); c.beginPath(); c.ellipse(x, y, s, s * ap, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,225,170,.13)'; c.beginPath(); c.ellipse(x - s * 0.25, y - s * 0.3 * ap, s * 0.5, s * 0.5 * ap, 0, 0, 7); c.fill(); }
    if (tipo === 'roca') for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h * 0.38, s = 6 + r() * 16; c.fillStyle = ['#9a9a94', '#8a8a86', '#aaa8a0', '#7c7c78'][(r() * 4) | 0]; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.8, y + s * 0.5); c.lineTo(x - s * 0.7, y + s * 0.6); c.closePath(); c.fill(); }
    if (p.niebla) { const gn = c.createLinearGradient(0, 0, 0, h * (p.niebla === true ? 0.75 : p.niebla)); gn.addColorStop(0, 'rgba(226,230,232,1)'); gn.addColorStop(0.6, 'rgba(226,230,232,.75)'); gn.addColorStop(1, 'rgba(226,230,232,0)'); c.fillStyle = gn; c.fillRect(0, 0, w, h); }
    const gb = c.createLinearGradient(0, h, 0, h * 0.6); gb.addColorStop(0, 'rgba(200,214,220,.35)'); gb.addColorStop(1, 'rgba(200,214,220,0)'); c.fillStyle = gb; c.fillRect(0, 0, w, h); });   // (la bruma de abajo, que lo aleja)
  const m = new T.Mesh(geo, tipo === 'lejos' ? new T.MeshBasicMaterial({ map: tex, fog: false }) : M({ map: tex, roughness: 1 })); m.name = 'monte'; m.receiveShadow = false; g.add(m); return m;
}

// --- árboles ------------------------------------------------------------------------------------------------------------
const hojas = (T, col, seed, flor) => canvasTex(T, 256, 256, (c, w, h) => { const r = azar(seed); c.fillStyle = tono(col, 0.92); c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const t = r(); c.fillStyle = t < 0.4 ? tono(col, 0.6 + t * 0.7) : tono(col, 1 + (t - 0.4) * 0.75); c.beginPath(); c.ellipse(r() * w, r() * h, 2.5 + r() * 5, 1.6 + r() * 3, r() * 3, 0, 7); c.fill(); }
  if (flor) for (let i = 0; i < 1250; i++) { c.fillStyle = tono(flor, 0.86 + r() * 0.2); c.beginPath(); c.arc(r() * w, r() * h, 1.6 + r() * 3.2, 0, 7); c.fill(); } }, [3, 2]);
/** Dibuja un árbol sin hoja en un lienzo: el tronco y sus ramas, cada vez más finas. podado: de ramas cortas y nudosas, como
 *  los plátanos de sombra de las plazas en invierno */
function ramaje(c, w, h, r, o = {}) {
  const tr = o.tronco || '#5a4a3c'; c.lineCap = 'round';
  const rama = (x, y, a, l, g, n) => { const x1 = x + Math.sin(a) * l, y1 = y - Math.cos(a) * l; c.strokeStyle = o.podado && n > 3 ? o.tronco2 || '#d8d2c4' : tr; c.lineWidth = g; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(a) * l * 0.5 + (r() - 0.5) * l * 0.2, y - Math.cos(a) * l * 0.5, x1, y1); c.stroke();
    if (o.podado && n <= 3) { c.fillStyle = tr; c.beginPath(); c.arc(x1, y1, g * 0.9, 0, 7); c.fill(); }   // (el muñón de la poda)
    if (n <= 0 || g < 0.8) return; const k = o.podado ? 2 + (r() < 0.5 ? 1 : 0) : 2 + (r() < 0.35 ? 1 : 0);
    for (let i = 0; i < k; i++) rama(x1, y1, a + (i - (k - 1) / 2) * (o.podado ? 0.75 : 0.55) + (r() - 0.5) * 0.4, l * (o.podado ? 0.6 : 0.72) * (0.8 + r() * 0.4), g * (o.podado ? 0.6 : 0.62), n - 1); };
  rama(w / 2, h, (r() - 0.5) * 0.1, h * (o.podado ? 0.42 : 0.34), w * (o.podado ? 0.075 : 0.05), o.podado ? 4 : 6);
  if (o.podado) { c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,110,90,.3)' : 'rgba(250,246,236,.3)'; c.beginPath(); c.ellipse(w / 2 + (r() - 0.5) * w * 0.3, h * (0.5 + r() * 0.5), 3 + r() * 6, 5 + r() * 10, 0, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; }
}
/** Una masa de hoja: una esfera con bultos, lisa (sin caras planas), cada una con los suyos */
function masa(T, rr, k) {
  const geo = new T.SphereGeometry(rr, 20, 14), pos = geo.attributes.position, f = 2.6 / rr;
  for (let j = 0; j < pos.count; j++) { const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j), s = 1 + Math.sin(x * f * 1.5 + k) * Math.cos(y * f * 1.3 + k * 2) * 0.1 + Math.sin(z * f * 1.8 + k * 3 + x * f) * 0.08 + Math.cos((x + y + z) * f * 2.6 + k) * 0.04; pos.setXYZ(j, x * s, y * s, z * s); }
  geo.computeVertexNormals(); return geo;
}
/** Un árbol: 'frondoso' (el tronco y la copa, de varias masas de hoja), 'chopo' (alto y estrecho), 'abeto', 'pelado' (sin
 *  hoja) o 'platano' (podado, de tronco claro y ramas cortas y nudosas) */
function arbol(T, M, g, p, seed) {
  const r = azar(seed), tipo = p.tipo || 'frondoso', h = p.alto || 7, G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.name = 'arbol'; g.add(G);
  if (tipo === 'pelado' || tipo === 'platano') {   // (dos planos cruzados con su ramaje dibujado)
    const an = h * (tipo === 'platano' ? 0.8 : 0.9), tex = canvasTex(T, 384, 512, (c, w, hh) => ramaje(c, w, hh, r, { podado: tipo === 'platano', tronco: p.tronco || (tipo === 'platano' ? '#b8b0a0' : '#5a4a3c') }));
    const mat = new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: T.DoubleSide });
    for (const a of [0, Math.PI / 2, Math.PI / 4]) { const m = new T.Mesh(new T.PlaneGeometry(an, h), mat); m.position.y = h / 2; m.rotation.y = a + (p.giro || 0); m.castShadow = true; G.add(m); }
    return G; }
  const tronco = M({ color: p.tronco || '#5e4a38', roughness: 0.95 });
  if (tipo === 'abeto') { const t = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, h * 0.3, 7), tronco); t.position.y = h * 0.15; G.add(t); const mh = M({ map: hojas(T, p.copa || '#2f5a3a', seed), roughness: 1, emissive: p.copa || '#2f5a3a', emissiveIntensity: 0.18 });
    for (let i = 0; i < 5; i++) { const k = i / 5, c = new T.Mesh(new T.ConeGeometry(h * 0.22 * (1 - k * 0.72), h * 0.3, 9), mh); c.position.y = h * (0.28 + k * 0.6); c.castShadow = true; G.add(c); } return G; }
  const ht = tipo === 'chopo' ? h * 0.25 : h * 0.42, t = new T.Mesh(new T.CylinderGeometry(h * 0.022, h * 0.04, ht, 8), tronco); t.position.y = ht / 2; t.castShadow = true; G.add(t);
  const cols = [p.copa || '#5a8a3e', tono(p.copa || '#5a8a3e', 0.92), tono(p.copa || '#5a8a3e', 1.08)], mats = cols.map((c, i) => M({ map: hojas(T, c, seed + i, p.flor), roughness: 1, emissive: p.flor || c, emissiveIntensity: p.flor ? 0.3 : 0.22 }));
  const n = tipo === 'chopo' ? 7 : 14, R = tipo === 'chopo' ? h * 0.13 : h * (p.ancho || 0.3);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), a = i * 2.4, rr = tipo === 'chopo' ? R * (1 - Math.abs(k - 0.4) * 0.9) : R * (i ? 0.42 + r() * 0.26 : 0.8), d = tipo === 'chopo' ? R * 0.25 : R * (i ? 0.5 + r() * 0.42 : 0);
    const geo = masa(T, rr, i + seed);
    const c = new T.Mesh(geo, mats[i % 3]); c.position.set(Math.cos(a) * d, tipo === 'chopo' ? ht + (h - ht) * k * 0.9 + rr * 0.3 : i ? ht + rr * 0.4 + r() * Math.max(0.5, h - ht - rr * 1.3) : ht + (h - ht) * 0.48, Math.sin(a) * d); c.scale.y = tipo === 'chopo' ? 1.5 : 0.9; c.castShadow = true; G.add(c); }
  return G;
}

/** Un trozo de suelo: 'hierba', 'asfalto' (con su raya si la lleva), 'adoquin', 'hormigon', 'tierra' o 'caucho' */
function suelo(T, M, g, p, seed) {
  const r = azar(seed), w = Math.abs(p.x1 - p.x0), d = Math.abs(p.z1 - p.z0), tipo = p.tipo || 'hierba';
  const BASE = { hierba: '#6f9a44', asfalto: '#5c5d60', adoquin: '#8c8880', hormigon: '#a4a29a', tierra: '#9a8464', caucho: '#7a3a34' }[tipo] || '#8c8880', col = p.color || BASE;
  const tex = TEX(T, w, d, (c, cw, ch) => { const px = cw / w, py = ch / d; c.fillStyle = col; c.fillRect(0, 0, cw, ch);
    if (tipo === 'hierba') { for (let i = 0, n = Math.min(26000, Math.round(w * d * 14)); i < n; i++) { const t = r(); c.strokeStyle = t < 0.5 ? tono(col, 0.7 + t * 0.5) : tono(col, 1 + (t - 0.5) * 0.45); c.lineWidth = 1; const x = r() * cw, y = r() * ch; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 4); c.stroke(); }
      for (let i = 0, n = Math.max(12, Math.round(w * d / 30)); i < n; i++) { const x = r() * cw, y = r() * ch, R = (0.8 + r() * 3.4) * px, gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(170,180,80,.2)' : 'rgba(40,80,30,.2)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R, y - R, 2 * R, 2 * R); } }
    else if (tipo === 'adoquin') { const s = 0.14; for (let y = 0, k = 0; y < d; y += s, k++) for (let x = (k % 2) * -s / 2; x < w; x += s) { c.fillStyle = tono(col, 0.82 + r() * 0.34); c.fillRect(x * px + 0.6, y * py + 0.6, s * px - 1.2, s * py - 1.2); } }
    else { grain(c, cw, ch, cw * ch / 30, 0.07); grain(c, cw, ch, cw * ch / 90, 0.06, false); for (let i = 0; i < 10; i++) { const x = r() * cw, y = r() * ch, R = (0.8 + r() * 2.5) * px, gg = c.createRadialGradient(x, y, 0, x, y, R); gg.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.07)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
      if (tipo === 'hormigon') { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1.2; for (let x = 3; x < w; x += 3) { c.beginPath(); c.moveTo(x * px, 0); c.lineTo(x * px, ch); c.stroke(); } for (let y = 3; y < d; y += 3) { c.beginPath(); c.moveTo(0, y * py); c.lineTo(cw, y * py); c.stroke(); } } }
    for (const [u0, v0, u1, v1, an = 0.12, cl = '#e8e6de'] of p.rayas || []) { c.strokeStyle = cl; c.lineWidth = an * px; c.beginPath(); c.moveTo(u0 * px, v0 * py); c.lineTo(u1 * px, v1 * py); c.stroke(); } });
  const m = new T.Mesh(new T.PlaneGeometry(w, d), M({ map: tex, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.set((p.x0 + p.x1) / 2, p.y ?? 0.012, (p.z0 + p.z1) / 2); m.receiveShadow = true; m.name = 'suelo-' + tipo; g.add(m); return m;
}

/** Una farola: 'alta' (el báculo de acero con su foco, de las de alumbrar el frontón) o 'clasica' (de fundición, con farol) */
function farola(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'farola'; g.add(G);
  if (p.tipo === 'clasica') { const fe = M({ color: '#1c1c20', roughness: 0.6, metalness: 0.4 }), h = p.alto || 3.6; const pt = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, h, 8), fe); pt.position.y = h / 2; pt.castShadow = true; G.add(pt);
    const b = new T.Mesh(new T.CylinderGeometry(0.1, 0.14, 0.5, 8), fe); b.position.y = 0.25; G.add(b); const fa = new T.Mesh(new T.CylinderGeometry(0.17, 0.11, 0.42, 6), M({ color: '#e8e2c8', roughness: 0.4, emissive: '#4a4630' })); fa.position.y = h + 0.22; G.add(fa);
    const tp = new T.Mesh(new T.ConeGeometry(0.24, 0.2, 6), fe); tp.position.y = h + 0.53; G.add(tp); return G; }
  const ac = M({ color: p.color || '#9a9c9e', roughness: 0.5, metalness: 0.5 }), h = p.alto || 10; const pt = new T.Mesh(new T.CylinderGeometry(0.07, 0.12, h, 10), ac); pt.position.y = h / 2; pt.castShadow = true; G.add(pt);
  const fo = new T.Mesh(new T.BoxGeometry(0.42, 0.14, 0.62), M({ color: '#5a5c60', roughness: 0.5, metalness: 0.4 })); fo.position.set(0, h + 0.05, 0.22); fo.rotation.x = 0.35; G.add(fo); return G;
}

/** Unos escalones (una grada de obra o un bancal): de a hacia b, n peldaños que suben hacia atrás */
function escalones(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), n = p.n || 3, hu = p.huella || 0.9, ct = p.contra || 0.4, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'escalones'; g.add(G);
  const mt = M({ map: TEX(T, L, 1, (c, w, h) => pintaMuro(c, w, h, L, 1, p.muro || ['piedra', 'parda'], azar(seed))), roughness: 0.95 }), top = M({ color: p.color || '#8a9a62', roughness: 0.96 });
  for (let i = 0; i < n; i++) { const b = new T.Mesh(new T.BoxGeometry(L, ct, hu), [mt, mt, top, mt, mt, mt]); b.position.set(L / 2, ct * (i + 0.5), -hu * (i + 0.5)); b.castShadow = true; b.receiveShadow = true; G.add(b); if (i) { const r0 = new T.Mesh(new T.BoxGeometry(L, ct * i, hu), mt); r0.position.set(L / 2, ct * i / 2, -hu * (i + 0.5)); G.add(r0); } }
  return G;
}

/** Una verja de barrotes sobre su murete, de a a b */
function verja(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), hm = p.murete ?? 0.7, hv = p.alto || 1.5, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'verja'; g.add(G);
  if (hm) muro(T, M, G, { a: [0, 0], b: [L, 0], alto: hm, grosor: 0.4, muro: p.muro || ['piedra', 'clara'], albardilla: p.albardilla }, seed);
  const L0 = []; for (const y of [hm + 0.12, hm + hv - 0.08]) L0.push({ w: L, h: 0.04, d: 0.04, x: L / 2, y, z: 0 }); for (let x = 0.06; x < L; x += 0.14) L0.push({ w: 0.022, h: hv, d: 0.022, x, y: hm + hv / 2, z: 0 });
  const m = new T.Mesh(boxesGeo(T, L0), M({ color: p.color || '#2e6a3e', roughness: 0.6, metalness: 0.3 })); m.castShadow = true; G.add(m); return G;
}

/** El parque infantil de la plaza (el de Sartaguda): el suelo de caucho, la torre de postes con su tejadillo verde y su
 *  tobogán amarillo, y el columpio de dos asientos */
function parque(T, M, g, p, seed) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'parque'; g.add(G);
  suelo(T, M, G, { x0: -5, x1: 5, z0: -4.5, z1: 4.5, tipo: 'caucho', color: '#6a2e2c' }, seed); const azul = M({ color: '#2a9aa8', roughness: 0.5 }), am = M({ color: '#e8c41c', roughness: 0.5 }), vd = M({ color: '#3f9a4a', roughness: 0.5 }), nar = M({ color: '#d8862c', roughness: 0.5 });
  const cil = (r, h, mat, x, y, z, rx = 0, rz = 0) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 10), mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; G.add(m); return m; };
  const caja = (w, h, d, mat, x, y, z, rx = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; G.add(m); return m; };
  for (const [x, z] of [[-3.2, -1.6], [-1.6, -1.6], [-3.2, 0], [-1.6, 0]]) cil(0.07, 3.1, azul, x, 1.55, z);   // (la torre)
  caja(1.75, 0.1, 1.75, M({ color: '#3a6ab8', roughness: 0.6 }), -2.4, 1.3, -0.8); caja(1.6, 0.8, 0.06, am, -2.4, 1.75, -1.6); caja(0.06, 0.8, 1.6, am, -3.2, 1.75, -0.8);
  const cup = new T.Mesh(new T.SphereGeometry(1.25, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), vd); cup.position.set(-2.4, 2.9, -0.8); cup.scale.y = 0.55; cup.castShadow = true; G.add(cup);
  caja(0.7, 0.06, 2.9, am, -2.4, 0.68, 1.35, 0.47); for (const sg of [-1, 1]) caja(0.06, 0.24, 2.9, am, -2.4 + sg * 0.36, 0.78, 1.35, 0.47);   // (el tobogán)
  for (const x of [0.9, 4.1]) for (const sg of [-1, 1]) cil(0.075, 2.7, azul, x, 1.3, sg * 0.55 - 0.5, sg * 0.4);   // (el columpio)
  cil(0.07, 3.5, nar, 2.5, 2.52, -0.5, 0, Math.PI / 2);
  [[1.8, '#3f9a4a'], [3.2, '#e88aa8']].forEach(([x, col]) => { for (const sg of [-1, 1]) cil(0.012, 1.75, M({ color: '#3a3a3e', roughness: 0.5, metalness: 0.5 }), x + sg * 0.2, 1.62, -0.5); caja(0.46, 0.2, 0.36, M({ color: col, roughness: 0.6 }), x, 0.7, -0.5); });
  return G;
}
/** Hiedra o una mata que cuelga por una pared: unas cuantas masas de hoja en su rectángulo. cara: 'z' (sobre el frontis) o 'x' */
function hiedra(T, M, g, p, seed) {
  const r = azar(seed), G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.name = 'hiedra'; g.add(G); const mats = ['#3f6a34', '#4f7a3a', '#35602e'].map((c, i) => M({ map: hojas(T, c, seed + i), roughness: 1, emissive: c, emissiveIntensity: 0.2 }));
  for (let i = 0, n = p.n || Math.round((p.ancho || 3) * (p.alto || 2) * 1.6); i < n; i++) { const rr = 0.35 + r() * 0.45, m = new T.Mesh(masa(T, rr, i + seed), mats[i % 3]), u = (r() - 0.5) * (p.ancho || 3), v = (r() * r()) * -(p.alto || 2);
    if (p.cara === 'x') { m.position.set((r() - 0.3) * 0.25, v, u); m.scale.set(0.45, 0.9, 1); } else { m.position.set(u, v, (r() - 0.3) * 0.25); m.scale.set(1, 0.9, 0.45); } m.castShadow = true; G.add(m); }
  return G;
}
/** Un banco de la plaza, de listones, del color que tenga */
function banco(T, M, g, p) {
  const G = new T.Group(); G.position.set(p.x, p.y || 0, p.z); G.rotation.y = p.giro || 0; G.name = 'banco'; g.add(G); const L = p.largo || 2.4, mt = M({ color: p.color || '#a8262c', roughness: 0.7 }), L0 = [];
  for (let i = 0; i < 3; i++) L0.push({ w: L, h: 0.04, d: 0.12, x: 0, y: 0.46, z: 0.08 + i * 0.14 }); for (let i = 0; i < 2; i++) L0.push({ w: L, h: 0.11, d: 0.035, x: 0, y: 0.66 + i * 0.15, z: -0.02 });
  for (const sg of [-1, 1]) { L0.push({ w: 0.06, h: 0.46, d: 0.06, x: sg * (L / 2 - 0.2), y: 0.23, z: 0.38 }, { w: 0.06, h: 0.86, d: 0.06, x: sg * (L / 2 - 0.2), y: 0.43, z: -0.02 }, { w: 0.06, h: 0.05, d: 0.44, x: sg * (L / 2 - 0.2), y: 0.42, z: 0.18 }); }
  const m = new T.Mesh(boxesGeo(T, L0), mt); m.castShadow = true; G.add(m); return G;
}
/** Un porche: los pies derechos de madera, su viga y el tejadillo de teja a un agua, arrimado a una fachada (de a a b) */
function porche(T, M, g, p, seed) {
  const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az), fo = p.fondo || 2.2, h = p.alto || 2.5, rise = p.sube ?? 0.7, G = new T.Group(); G.position.set(ax, p.y || 0, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax); G.name = 'porche'; g.add(G);
  const mad = M({ color: p.madera || '#5a4030', roughness: 0.9 }), n = Math.max(2, Math.round(L / 2.2) + 1), L0 = []; for (let i = 0; i < n; i++) L0.push({ w: 0.16, h, d: 0.16, x: L * i / (n - 1), y: h / 2, z: fo }); L0.push({ w: L + 0.3, h: 0.18, d: 0.18, x: L / 2, y: h + 0.02, z: fo });
  const ps = new T.Mesh(boxesGeo(T, L0), mad); ps.castShadow = true; G.add(ps);
  const a = Math.atan2(rise, fo), sl = (fo + 0.4) / Math.cos(a), col = p.teja || '#96604a', mt = M({ map: TEX(T, L + 0.5, sl, (c, w, hh) => tejas(c, w, hh, L + 0.5, sl, col, azar(seed))), roughness: 0.86 });
  const t = new T.Mesh(new T.BoxGeometry(L + 0.5, 0.1, sl), [mad, mad, mt, mad, mad, mad]); t.position.set(L / 2, h + rise / 2 + 0.16, fo / 2 + 0.1); t.rotation.x = a; t.castShadow = true; G.add(t); return G;
}

/** El prado de alrededor de la cancha: la hierba, con sus calvas y sus matas, por los cuatro lados (deja libres la cancha,
 *  la contracancha y la grada) */
function prado(T, M, g, p, seed) {
  const R = p.radio || 80, col = p.color || '#6f9a44', x0 = -5.9, x1 = p.derecha ?? 11.8, z0 = -1.0, z1 = p.fondo ?? 35.6, G = new T.Group(); G.name = 'prado-cerca'; g.add(G);
  [[-R, x0, -R, R + 30], [x1, R, -R, R + 30], [x0, x1, -R, z0], [x0, x1, z1, R + 30]].forEach(([xa, xb, za, zb], i) => suelo(T, M, G, { x0: xa, x1: xb, z0: za, z1: zb, tipo: 'hierba', color: col, y: p.y ?? -0.02 }, seed + i));
  return G;
}

const PIEZA = { casa, muro, monte, arbol, suelo, farola, escalones, verja, parque, hiedra, banco, porche, prado };
/** Los pintores, para verlos sueltos al afinarlos (tools de pruebas) */
export const PINTORES = { fachada, tejas, pintaMuro, ramaje };
/** Monta el lugar en el grupo del frontón: cada pieza de la lista, con lo suyo */
export function buildLugar(T, M, g, lugar, seed = 7) {
  const G = new T.Group(); G.name = 'lugar'; g.add(G);
  (lugar || []).forEach((p, i) => { try { PIEZA[p.t]?.(T, M, G, p, seed * 31 + i * 17 + 5); } catch (e) { console.warn('[lugar]', p.t, e); } });
  return G;
}
