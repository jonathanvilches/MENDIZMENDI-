// Frontón en 3D (compatible con three.js r128 y posteriores: THREE se recibe como parámetro).
// Origen del grupo: suelo, centro del frontis. La cancha crece hacia +z; la pared izquierda en x = −W/2.
import { verdeDe } from '../ui/temaVerde.js';   // (el color que toca: en Herri Pilota, el verde de cada morado; ui/temaVerde.js)
import { pintaMarcador } from './marcadorPared.js';
import { COURT, CUATRO, mideCancha } from './rules.js';
import { PILOTA } from '../util/clave.js';
import { TRINQ } from './physics.js';
import { freeCanvasOnUpload, sueltaImagen } from '../util/freeCanvas.js';
import { buildEntorno, entornoExtent } from './entorno.js';
import { buildLugar, arbolSuelto } from './lugar.js';
import { juntaQuietas, guardadas } from '../util/juntar.js';
import { bolaMalla } from './bola.js';
import { Estela } from './estela.js';
import { Polvo } from './polvo.js';
import { hacesDeSol, hacesDeFocos } from './haces.js';
import { pintaPin45 } from './pin45.js';
import { ponRelieve, relieveDeLienzo, manchaSuave, marcasPelota, sombraEsquina, rozaduras } from './relieve.js';
import { butacaGeo, pieGeo, cojinGeo } from './grada.js';
import { sueloAgrietado, tierra, casetaVestuarios, puertasVestuarios, calefaccion, salaMia, techoCostillas, interiorPabellon } from './obraPueblo.js';
import { Charcos } from './charcosDibujo.js';
import { Pintura } from './repinta.js';
import { maquetaNavarraArena, escudoCadenas, agenda2030, entornoSala, solSala, emblemaTinta, ESCUDOS_FOTO } from './salas.js';

// Las letras de los rótulos pintados en los frontones de verdad, la más parecida a la de cada foto (ui/fonts.css): la
// familia, el peso y cuánto se estrecha. cuna, la gruesa de remates en cuña de «FRONTON ERMINEA» (Isaba); romana, la de
// «ZIORDIKO UDALA»; palo, la del Gobierno de Navarra; humanista, la de Petilla de Aragón; cuadrada, la de «TOKI-EDER»;
// egipcia, la de «ANTXITONEA». Se piden al cargar, para que estén cuando se pinte la primera pared
export const LETRAS = { mano: ['"FR Mano", "Comic Sans MS", cursive', 400, 1], pincel: ['"FR Pincel", "Brush Script MT", cursive', 400, 1], cuna: ['"FR Cuna", Georgia, serif', 400, 0.78], romana: ['"FR Romana", "Times New Roman", Times, serif', 700, 0.92], palo: ['"FR Palo", Arial, Helvetica, sans-serif', 700, 1],
  palofino: ['"FR Palo", Arial, Helvetica, sans-serif', 400, 1], humanista: ['"FR Humanista", "Trebuchet MS", Arial, sans-serif', 700, 1], humanistafuerte: ['"FR Humanista", "Trebuchet MS", Arial, sans-serif', 800, 0.9], cuadrada: ['"FR Cuadrada", "Arial Narrow", Arial, sans-serif', 400, 0.74], egipcia: ['"FR Egipcia", Georgia, serif', 400, 0.82] };
if (typeof document !== 'undefined' && document.fonts?.load) for (const [f, w] of Object.values(LETRAS)) { try { document.fonts.load(`${w} 24px ${f.split(',')[0]}`).catch(() => {}); } catch (e) { /* sin letras: las del sistema */ } }
function srgb(THREE, tex) {
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}
// escala de las texturas pintadas (opts.texScale): en los móviles se pintan a la mitad (cuatro veces menos memoria)
let TEX_K = 1, PINTURA = null;   // (PINTURA: la de la cancha que se está montando, si es de las que se repintan —«Tu frontón»—: repinta.js)
/** Pinta algo con los colores del aspecto (look), de manera que se pueda repintar */
const tinta = (hace) => { if (PINTURA) PINTURA.apunta(hace); else hace(); };
/** Lo que se pinta calado y se repite —una red, una barandilla de barrotes, la forja—: su material. SIN RECORTE (alphaTest), nunca (29 dic 2026; el autor: «el graderío vibra… revisa que no
    ocurra en otros frontones»): de lejos, los hilos y los huecos se mezclan en un gris que caía justo en el límite del recorte (los barrotes de los balcones: 0,375 de tinta y el corte en 0,4), y cada punto
    salía o no según la imagen: centelleaba al moverse la cámara y, un poco más lejos, la barandilla desaparecía. Mezclado con lo de detrás se queda en un velo quieto.
    Y SIN FILTRADO DE LADO (anisotropy 1): con él, un balcón visto de refilón seguía enseñando cada barrote cuando ya medía lo que un punto de la pantalla, y al moverse la cámara hacía aguas (Sangüesa). Lo vigila tools/caras-juntas.mjs */
const calado = (T, M, map, mas = {}) => { map.anisotropy = 1; const m = M({ map, transparent: true, depthWrite: false, side: T.DoubleSide, ...mas }); m.userData.calado = true; return m; };
export function canvasTex(THREE, w, h, draw, repeat) {
  const k = TEX_K; let t = null;
  tinta(() => {
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h);
    if (t) { sueltaImagen(t.image); t.image = c; t.needsUpdate = true; } else t = srgb(THREE, new THREE.CanvasTexture(c));
    freeCanvasOnUpload(t);
  });
  // (con todo el filtrado que da la tarjeta gráfica, hasta 16: las paredes y el suelo se ven muy de lado y, con 4, las rayas
  // y los números se emborronaban a lo lejos)
  t.anisotropy = Math.min(16, window.__renderer?.capabilities?.getMaxAnisotropy?.() || 4);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// (los grises del grano, ya escritos: componer el color de cada mota —miles por lienzo— era la mitad de lo que se tardaba en pintar una cancha; su transparencia va aparte, una vez)
const GRISES = Array.from({ length: 256 }, (_, v) => `rgb(${v},${v},${v})`);
export function grain(g, w, h, n, a, dark = true) {
  const antes = g.globalAlpha; g.globalAlpha = antes * a;
  for (let i = 0; i < n; i++) { g.fillStyle = GRISES[dark ? (Math.random() * 60) | 0 : 200 + ((Math.random() * 55) | 0)]; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 2, 2 + Math.random() * 2); }
  g.globalAlpha = antes;
}

// pared de hormigón pintada: juntas de encofrado muy suaves y chorreones de lluvia desde arriba. dry: la cara de dentro
// de un frontón con cubierta o cerrado, donde no llueve: solo las juntas (con chorreones parecía que llovía dentro)
// (juntas: las de los paneles, cada 2,5 m de alto y 3,3 de largo; sin ellas, la pared lisa de las fotos de Ziordia,
// Irañeta, Petilla o Cabanillas, que son de revoco pintado de una pieza)
export function weather(c, w, h, mH, mW, dry = false, juntas = true) {
  c.strokeStyle = 'rgba(0,0,0,.07)'; c.lineWidth = Math.max(1, w / 400);
  if (juntas) { for (let y = 2.5; y < mH; y += 2.5) { const Y = h - y / mH * h; c.beginPath(); c.moveTo(0, Y); c.lineTo(w, Y); c.stroke(); }
    for (let x = 3.3; x < mW; x += 3.3) { const X = x / mW * w; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, h); c.stroke(); } }
  if (dry) return;
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * w, len = h * (0.08 + Math.random() * 0.35), wd = w * (0.004 + Math.random() * 0.012);
    const gr = c.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(40,45,40,.16)'); gr.addColorStop(1, 'rgba(40,45,40,0)');
    c.fillStyle = gr; c.fillRect(x, 0, wd, len);
  }
  const gb = c.createLinearGradient(0, h * 0.82, 0, h); gb.addColorStop(0, 'rgba(60,50,35,0)'); gb.addColorStop(1, 'rgba(60,50,35,.22)');
  c.fillStyle = gb; c.fillRect(0, h * 0.82, w, h * 0.18);   // salpicaduras y tierra abajo
}
// (LA PARED VIVIDA. El autor, 6 dic 2026: «seguir añadiendo detalles a todos los frontones… mejorar toda la arquitectura,
// diseño». Al lado de sus fotos, las paredes del juego salían de un color liso, recién pintadas: en las de verdad —Igal,
// Leitza, Izco— la pintura no es pareja, hay trozos repintados de otro tono, chorreones negros que bajan de la albardilla y
// marcas de pelotazos por toda la pared, no solo junto al frontis. Encima de lo que ya pinta weather; mW × mH, los metros
// del lienzo; dry, bajo techo: sin lluvia, solo la pintura desigual y algo de los pelotazos; semilla, para que cada pared
// salga distinta pero siempre igual)
function paredVivida(c, w, h, mW, mH, { dry = false, base = '#808080', semilla = 7, chorreo = 1 } = {}) {
  let s0 = semilla * 9301 + 49297; const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const px = w / mW, py = h / mH, lum = rgb(base).reduce((a, v) => a + v, 0) / 765, k = dry ? 0.55 : 1;
  // (la pintura desigual: manchas grandes y suaves, unas más claras —donde da el sol— y otras más oscuras)
  for (let i = 0, n = Math.round(mW * mH / (dry ? 9 : 5)); i < n; i++) {
    const x = r() * w, y = r() * h, rx = (0.6 + r() * 2.4) * px, ry = rx * (0.5 + r() * 0.9), claro = r() < 0.5, a = (0.03 + r() * 0.05) * k;
    const gr = c.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, claro ? `rgba(255,252,244,${a})` : `rgba(20,18,14,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = gr; c.fillRect(x - rx, y - rx, 2 * rx, 2 * rx); c.restore();
  }
  // (los trozos repintados, de un tono algo distinto, con el borde de la brocha: en la parte de abajo, donde más se pega)
  for (let i = 0, n = Math.round(mW / (dry ? 9 : 5)); i < n; i++) {
    const x = r() * w, ww = (0.8 + r() * 2.6) * px, hh = (0.6 + r() * 2.2) * py, y = h - (0.3 + r() * Math.min(5, mH * 0.6)) * py - hh, d = r() < 0.5 ? 1 : -1, a = (0.035 + r() * 0.04) * k * (PILOTA && chorreo < 1 ? 0.35 : 1);   // (en los calcados, apenas: salía el mismo cuadro claro en medio de todas las paredes)
    c.fillStyle = d > 0 ? `rgba(255,250,240,${a})` : `rgba(15,12,8,${a})`; c.beginPath();
    c.moveTo(x, y); for (let t = 0; t <= 1.001; t += 0.125) c.lineTo(x + ww * t, y + (r() - 0.5) * 0.06 * py);
    for (let t = 0; t <= 1.001; t += 0.125) c.lineTo(x + ww + (r() - 0.5) * 0.06 * px, y + hh * t);
    for (let t = 1; t >= -0.001; t -= 0.125) c.lineTo(x + ww * t, y + hh + (r() - 0.5) * 0.06 * py);
    c.closePath(); c.fill();
  }
  if (!dry && chorreo > 0) {
    // (bajo la albardilla, la franja que se ensucia con lo que gotea, y los chorreones que bajan: muchos cortos y algunos
    // largos, más oscuros arriba)
    const fr = c.createLinearGradient(0, 0, 0, 0.35 * py); fr.addColorStop(0, `rgba(28,30,26,${0.22 * chorreo})`); fr.addColorStop(1, 'rgba(28,30,26,0)'); c.fillStyle = fr; c.fillRect(0, 0, w, 0.35 * py);
    for (let i = 0, n = Math.round(mW * 2.2 * chorreo); i < n; i++) {
      const x = r() * w, largo = r() < 0.2 ? (1.5 + r() * Math.min(5, mH * 0.55)) : (0.25 + r() * 1.2), len = largo * py, wd = Math.max(1, (0.02 + r() * 0.1) * px), a = (0.08 + r() * 0.16) * chorreo;
      const gr = c.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, `rgba(30,32,28,${a})`); gr.addColorStop(0.6, `rgba(30,32,28,${a * 0.4})`); gr.addColorStop(1, 'rgba(30,32,28,0)');
      c.fillStyle = gr; c.fillRect(x, 0, wd, len);
      if (r() < 0.35) c.fillRect(x + wd * 0.3, len * 0.2, Math.max(1, wd * 0.4), len * 0.5);   // (el hilo que sigue más abajo)
    }
  }
  // (marcas de pelotazos por toda la pared, más entre el metro y los tres metros: claras en las paredes oscuras, oscuras en
  // las claras; pequeñas, como las de la pelota de verdad, con su golpe más marcado en el centro)
  for (let i = 0, n = Math.round(mW * (dry ? 2.5 : 4)); i < n; i++) {
    const x = r() * w, y = h - (0.4 + Math.abs(r() + r() + r() - 1.5) * 1.6 + r() * 1.2) * py, rr = (0.035 + r() * 0.05) * px, a = (0.10 + r() * 0.18) * k;
    if (y < 0) continue;
    c.fillStyle = lum < 0.45 ? `rgba(240,236,226,${a})` : `rgba(25,22,18,${a})`; c.beginPath(); c.ellipse(x, y, rr * (1 + r() * 0.6), rr, r() * Math.PI, 0, Math.PI * 2); c.fill();
  }
}
// letrero pintado con el nombre del pueblo (letras claras con sombra), ajustado al ancho disponible
function paintName(c, text, cx, cy, maxW, size, color = '#f6f1e4') {
  if (!text) return;
  let fs = size; c.font = `900 ${fs}px "Lilita One", Nunito, "Arial Black", sans-serif`;
  const tw = c.measureText(text).width; if (tw > maxW) { fs = size * maxW / tw; c.font = `900 ${fs}px "Lilita One", Nunito, "Arial Black", sans-serif`; }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillText(text, cx + fs * 0.05, cy + fs * 0.06);
  c.fillStyle = color; c.fillText(text, cx, cy);
}

// hex → [r, g, b] y un tono algo más claro u oscuro (k > 1 aclara)
const rgb = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const tone = (c, k) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
// sillería: hiladas de unos 45 cm con sillares de largo distinto, cada uno con su tono, llagas de mortero y una sombra
// fina bajo cada piedra (mW × mH: metros que cubre el lienzo). A la medida de verdad: hiladas de 38 a 50 cm y sillares de
// 70 cm a 1,3 m (antes, de 50-64 cm y hasta 1,6 m: parecían ladrillos gigantes y el pelotari, a su lado, un muñeco)
// alt: si se da, otro lienzo del mismo tamaño donde se pinta el relieve (las piedras claras, las llagas negras: relieveDeLienzo)
// tam: [alto mínimo, alto que varía, largo mínimo, largo que varía] de los sillares, si no son los de siempre (los grandes de Ziordia)
// llaga: el color de la junta, si no es el del mortero claro (la fina y oscura de Ziordia)
// junta: lo que mide la llaga, en píxeles del lienzo (3, o menos si las placas van a hueso, como en Ziordia); sombra: la de debajo de cada sillar
export function ashlar(c, w, h, mW, mH, base, alt = null, paleta = null, tam = null, llaga = null, junta = 3, sombra = 0.14, suave = 1) {   // (suave: cuánto cambia el tono de un sillar a otro; 1, lo de siempre; 0,3, el paño casi liso de Berrioplano)
  const B = rgb(base), px = w / mW, py = h / mH;
  c.fillStyle = llaga || tone(B, 1.12); c.fillRect(0, 0, w, h);
  if (alt) { alt.fillStyle = '#000'; alt.fillRect(0, 0, w, h); }
  for (let y = 0, row = 0; y < mH; row++) {
    const rh = (tam ? tam[0] : 0.38) + Math.random() * (tam ? tam[1] : 0.12);
    for (let x = row % 2 ? -0.45 : 0; x < mW;) {
      const bw = (tam ? tam[2] : 0.7) + Math.random() * (tam ? tam[3] : 0.6), k = suave === 1 ? 0.9 + Math.random() * 0.17 : 1 + (Math.random() - 0.5) * 0.17 * suave, X = x * px + junta / 2, Y = h - (y + rh) * py + junta / 2, BW = bw * px - junta, BH = rh * py - junta;
      // (paleta: si la sillería es de piedras de tonos distintos, como la de Ziordia, cada sillar de uno)
      c.fillStyle = paleta ? tone(rgb(paleta[(Math.random() * paleta.length) | 0]), suave === 1 ? 0.94 + Math.random() * 0.12 : 1 + (Math.random() - 0.5) * 0.12 * suave) : tone(B, k); c.fillRect(X, Y, BW, BH);
      if (alt) { const v = Math.round(170 + Math.random() * 60); alt.fillStyle = `rgb(${v},${v},${v})`; alt.fillRect(X + 1, Y + 1, BW - 2, BH - 2); }
      // vetas y manchas de la piedra dentro de cada sillar
      for (let i = 0; i < 5; i++) { c.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${0.06 * suave})` : `rgba(255,245,225,${0.07 * suave})`; c.beginPath(); c.ellipse(X + Math.random() * BW, Y + Math.random() * BH, BW * (0.08 + Math.random() * 0.2), BH * (0.08 + Math.random() * 0.2), 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = `rgba(0,0,0,${sombra})`; c.fillRect(X, h - y * py - junta / 2 - 2.5, BW, 2.5);
      x += bw;
    }
    y += rh;
  }
  grain(c, w, h, w * h / 60, 0.06); grain(c, w, h, w * h / 200, 0.05, false);
}
/** El hormigón visto de las paredes altas del Bizkaia: los paños del encofrado, cada uno de su gris, con su junta, los cuatro agujeros de los tirantes y los chorretones */
function encofrado(c, w, h, mW, mH, base, pw = 2.4, ph = 1.2) {
  const B = rgb(base), kx = w / mW, ky = h / mH; c.fillStyle = base; c.fillRect(0, 0, w, h); grain(c, w, h, w * h / 90, 0.05);
  for (let y = 0; y < mH; y += ph) for (let x = 0; x < mW; x += pw) { const k = 0.95 + Math.random() * 0.09, X = x * kx, Y = h - (y + ph) * ky; c.globalAlpha = 0.55; c.fillStyle = tone(B, k); c.fillRect(X, Y, pw * kx, ph * ky); c.globalAlpha = 1;
    c.fillStyle = 'rgba(40,40,42,.3)'; c.fillRect(X, Y, Math.max(1, kx * 0.018), ph * ky); c.fillRect(X, Y, pw * kx, Math.max(1, ky * 0.018));
    c.fillStyle = 'rgba(30,30,32,.42)'; for (const u of [0.22, 0.78]) for (const v of [0.25, 0.75]) { c.beginPath(); c.arc(X + u * pw * kx, Y + v * ph * ky, Math.max(1, kx * 0.028), 0, 7); c.fill(); }
    if (Math.random() < 0.3) { const g = c.createLinearGradient(0, Y, 0, Y + ph * ky); g.addColorStop(0, 'rgba(60,60,62,.16)'); g.addColorStop(1, 'rgba(60,60,62,0)'); c.fillStyle = g; c.fillRect(X + Math.random() * pw * kx, Y, kx * (0.08 + Math.random() * 0.3), ph * ky); } }
}
// (la franja de abajo de una pared, repintada de otro tono: { color, alto en metros, k: lo que tapa })
function pintaZona(c, w, h, mH, Z) { const y = h * (1 - Z.alto / mH); c.save(); c.globalAlpha = Z.k ?? 0.85; c.fillStyle = Z.color; if (Z.suave) { const g = c.createLinearGradient(0, y - (h - y) * Z.suave, 0, y + (h - y) * Z.suave * 0.5), q = rgb(Z.color).join(','); g.addColorStop(0, `rgba(${q},0)`); g.addColorStop(1, `rgba(${q},1)`); c.fillStyle = g; c.fillRect(0, y - (h - y) * Z.suave, w, h); c.restore(); grain(c, w, h, 2500, 0.04); return; }   // (suave: sin corte, el tono va cambiando)
  c.fillRect(0, y, w, h - y); c.restore(); grain(c, w, h, 2500, 0.04); }
// (los desconchones de una pared vieja: puntitos de su color, más juntos hacia el rebote; { color, n por metro cuadrado, tam en metros })
function picado(c, w, h, mW, mH, P) { const px = w / mW, n = Math.round(mW * mH * (P.n || 6)); c.fillStyle = P.color || 'rgba(40,34,20,.55)';
  for (let i = 0; i < n; i++) { const x = Math.pow(Math.random(), 1.35) * w, t = (P.tam || 0.035) * px * (0.5 + Math.random()); c.fillRect(x, Math.random() * h, t, t * (0.7 + Math.random() * 0.8)); } }
/** EL DESGASTE DE CADA UNO, COMO EN SU FOTO (look.desgaste, 28 dic 2026): { verdin, largo, tinte: lo que chorrea de arriba, negro o verdoso; calvas, calva: los trozos de revoco caído, que enseñan lo de
 *  debajo; saltada, claro: la pintura saltada en escamas; manchas: [[x, y, ancho, alto, color, k]] en metros, desde la izquierda y desde el suelo }. ox: por dónde empieza la cancha en el lienzo */
function desgaste(c, w, h, mW, mH, D, semilla = 3, ox = 0) {
  let s0 = semilla * 7919 + 101; const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647, px = w / mW, py = h / mH, [vr, vg, vb] = rgb(D.tinte || '#22261f');
  const mancha = (x, y, rx, ry, n = 30) => { const p = r() * 6.3, q = r() * 6.3, s = r() * 6.3; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.82 + 0.2 * Math.sin(2 * a + p) + 0.14 * Math.sin(3 * a + q) + 0.08 * Math.sin(7 * a + s) + (r() - 0.5) * 0.1; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } c.closePath(); c.fill(); };
  for (let i = 0, n = D.calvas || 0; i < n; i++) { const x = r() * w, y = (0.2 + r() * r() * mH * 0.6) * py, rx = (0.35 + r() * 1.1) * px, ry = (0.25 + r() * 0.9) * py; if ((D.calvaK ?? 1) > 0.5) { c.fillStyle = 'rgba(20,18,14,.35)'; mancha(x + 1.5, y + 2, rx * 1.05, ry * 1.05); } c.fillStyle = D.calva || '#8d8474'; c.globalAlpha = D.calvaK ?? 0.9; mancha(x, y, rx, ry); if (r() < 0.7) mancha(x + (r() - 0.5) * rx * 2, y + ry * (0.5 + r()), rx * 0.5, ry * 0.6); c.globalAlpha = 1; c.fillStyle = 'rgba(40,36,28,.16)'; for (let k = 0; k < 5; k++) mancha(x + (r() - 0.5) * rx, y + (r() - 0.5) * ry, rx * 0.25, ry * 0.25, 8); }
  if (D.verdin) { const n = Math.round(mW * 7 * D.verdin); const g0 = c.createLinearGradient(0, 0, 0, 0.9 * py); g0.addColorStop(0, `rgba(${vr},${vg},${vb},${Math.min(0.6, 0.26 * D.verdin)})`); g0.addColorStop(1, `rgba(${vr},${vg},${vb},0)`); c.fillStyle = g0; c.fillRect(0, 0, w, 0.9 * py);
    for (let i = 0; i < n; i++) { const x = r() * w, len = (0.5 + Math.pow(r(), 1.8) * mH * (D.largo || 0.6)) * py, wd = (0.05 + r() * r() * 0.7) * px, a = 0.07 + r() * 0.2, g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, `rgba(${vr},${vg},${vb},${a})`); g.addColorStop(0.55, `rgba(${vr},${vg},${vb},${a * 0.6})`); g.addColorStop(1, `rgba(${vr},${vg},${vb},0)`); c.fillStyle = g; c.fillRect(x, 0, wd, len); } }
  for (let i = 0, n = D.saltada || 0; i < n; i++) { const x = r() * w, y = h - Math.pow(r(), 1.25) * h * 0.95, t = (0.015 + r() * r() * 0.07) * px; c.fillStyle = D.claro || 'rgba(232,238,226,.8)'; mancha(x, y, t, t * (0.6 + r() * 1.2), 7); }
  for (const [x, y, an, al, col, k = 1] of D.manchas || []) { c.globalAlpha = k; c.fillStyle = col; if (an > 4 || al > 4 || k === 1.01) c.fillRect((ox + x) * px, h - (y + al) * py, an * px, al * py); else mancha((ox + x + an / 2) * px, h - (y + al / 2) * py, an / 2 * px, al / 2 * py); c.globalAlpha = 1; }
}
// ladrillo (la Ribera): hiladas a soga, trabadas, con el tono de cada pieza algo distinto y el tendel claro
function bricks(c, w, h, mW, mH, base) {
  const B = rgb(base), px = w / mW, py = h / mH, bh = 0.14, bl = 0.42;
  c.fillStyle = 'rgb(214,200,176)'; c.fillRect(0, 0, w, h);
  for (let y = 0, row = 0; y < mH; y += bh, row++) for (let x = row % 2 ? -bl / 2 : 0; x < mW; x += bl) {
    c.fillStyle = tone(B, 0.82 + Math.random() * 0.3); c.fillRect(x * px + 1, h - (y + bh) * py + 1, bl * px - 2, bh * py - 2);
  }
  grain(c, w, h, w * h / 80, 0.06);
}

// junta muchas cajas (o planos) en una sola geometría: {w, h, d, x, y, z, rz} (giro sobre z) o {plane, w, d, up}
export function boxesGeo(T, list) {
  const pos = [], nrm = [], uv = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  for (const b of list) {
    const g = b.plane ? new T.PlaneGeometry(b.w, b.d) : new T.BoxGeometry(b.w, b.h, b.d).toNonIndexed();
    const G = b.plane ? g.toNonIndexed() : g;
    e.set(b.plane ? (b.up ? -Math.PI / 2 : Math.PI / 2) : (b.rx || 0), b.ry || 0, b.rz || 0, b.orden || 'ZYX'); q.setFromEuler(e); m.compose(v.set(b.x, b.y, b.z), q, one);   // (orden 'YZX': primero se inclina y luego se gira, las barras en diagonal)
    G.applyMatrix4(m);
    pos.push(...G.attributes.position.array); nrm.push(...G.attributes.normal.array); uv.push(...G.attributes.uv.array);
    g.dispose(); if (G !== g) G.dispose();
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeBoundingSphere(); return geo;
}

// lo que no es cancha, de otro color que el verde del frontis y de la pared izquierda (como en los frontones de verdad:
// por fuera, revoco, piedra o murales; en los cubiertos, paredes claras, madera y hormigón). Por fuera, el revoco de cada
// pueblo, uno de estos según su nombre: arena, ocre, blanco roto o gris piedra
const REVOCOS = ['#d3c3a1', '#c9a97f', '#e0d8c6', '#b4ad9f'];
const revocoDe = (nombre = '') => REVOCOS[[...String(nombre)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % REVOCOS.length];
const THEMES = {
  // stone: color de la sillería del frontis (sin ella, hormigón pintado); chapa: el color de la chapa de abajo (colchón)
  // y chapaMetal si es de metal; brick: ladrillo por fuera; roof: cubierta ('wood' o 'metal')
  plaza: { frontis: '#6f9c8a', wall: '#7aa595', floor: '#8b948f', contra: '#b7ad98', line: '#ffffff', mark: '#e0392f', stands: '#c9b89a',
    chapa: '#c9d0d4', chapaMetal: true, cap: '#ddd6c6', stone: null, brick: false, roof: null },
};

// el Labrit: contracancha ancha y la huella del edificio entero (con los torreones y la escalinata), para buscarle sitio en Iruña
const LABRIT_CONTRA = 4.5;   // (la contracancha, de 4,5 m como mínimo en los frontones de competición: reglamento, apartado 4)
// (la del Beti Jai, ancha como la de verdad: la cancha y la contracancha miden 20 m de ancho, y entre el frontis y la grada
// cabe la fachada de tres calles de ventanas)
const BJ_CONTRA = 7;
// el frontón cubierto de los campeonatos: alto hasta el techo y contracancha algo más ancha (con la grada al lado)
// (LA ALTURA DE LOS ASIENTOS, una sola para todas las gradas: del suelo donde se apoyan los pies a la cara de arriba del asiento. A la medida de una persona adulta, como en una silla de
// verdad. Estuvo a 28 cm mientras el público medía 1,24 m; desde que mide lo que una persona —de 1,55 a 1,77, glbChar.js, MESHY_H— se quedaban casi en cuclillas y las butacas parecían de
// niños. 30 dic 2026; el autor: «revisa si el tamaño de los pelotaris y de los demás personajes están bien hechos a escala… con respecto al frontón». tools/escala.mjs)
export const ASIENTO = 0.40;
const HALL_H = 13, HALL_CONTRA = 4.5, HALL_ROWS = 7;   // (HALL_CONTRA: 4,5 m, el mínimo del reglamento; antes 3,4)
// el fondo de los balcones del público del trinquete, encima de las paredes de los lados (buildTrinquete)
const TQ_BALCON = 2.4;
// la grada del trinquete moderno, detrás de la pared derecha de cristal: dónde empieza (desde la pared), cuántas filas y
// el fondo y la subida de cada una. Empieza a 1,6 m del cristal: ahí cabe la cámara del saque, que llega a 1,2 m de él
const TQ_GRADA = { x0: 1.6, filas: 7, fondo: 0.85, sube: 0.42 };
// y su techo, justo encima de los balcones, como en las fotos del de Elizondo: a 11 m y no a los 13 del cubierto
const TQ_H = 11;
// La arquitectura del cubierto de cada sede, sacada de las fotos de frontones de verdad del capítulo «Frontones de
// Navarra» (src/assets/frontones): el techo, las paredes de encima de la cancha, la de detrás de la grada y el fondo. Los
// colores de la cancha (frontis, pared izquierda, marco, suelo y rayas) van en fronton.js (ARQ_LOOK), con el contraste que
// pide la pelota. pabellon: el de siempre, oscuro y moderno (el Navarra Arena); erminea: el Erminea de Isaba, techo blanco
// con cerchas claras y tubos de luz; ziordia: igual de claro, con el frontis de sillería en su marco azul; iraneta: bóveda
// de madera laminada con el ventanal en arco encima del frontis; igantzi: a dos aguas con cerchas de madera; urroz: a dos
// aguas con cerchas rojas de acero en celosía y placas de policarbonato; peralta: la nave en dientes de sierra
const ARQ = {
  pabellon: { techo: 'oscuro', alto: '#e3dccd', sobre: '#24202c', derecha: 'madera', ventanas: 'franja', fondo: '#a7a29a' },
  erminea: { techo: 'blanco', alto: '#f0ede6', sobre: '#f0ede6', claro: '#ece9e2', derecha: 'claro', ventanas: 'franja', fondo: '#d6d1c6', marcoLado: true, acero: '#cfd0d4' },
  ziordia: { techo: 'blanco', alto: '#f1eee8', sobre: '#f1eee8', claro: '#ece8e0', derecha: 'claro', ventanas: 'franja', fondo: '#d9d3c7', marcoLado: true, acero: '#cfd0d4' },
  iraneta: { techo: 'arco', alto: null, sobre: null, claro: '#e8e4d8', derecha: 'madera', ventanas: 'none', fondo: null },
  igantzi: { techo: 'madera', alto: '#ebe6d9', sobre: '#ebe6d9', claro: '#e6e0d2', derecha: 'madera', ventanas: 'none', fondo: '#cdc6b6', marcoLado: true },
  urroz: { techo: 'cerchas', alto: '#f4f1eb', sobre: '#f4f1eb', claro: '#efe9dc', derecha: 'policarbonato', ventanas: 'none', fondo: '#e0b84a' },
  peralta: { techo: 'sierra', alto: '#ece6d8', sobre: '#e4ddcc', claro: '#ebe5d6', derecha: 'claro', ventanas: 'none', fondo: '#d4c8b0' },
};
export function labritExtent() {
  const W = COURT.W, EXT = COURT.REBOTE, xr = W / 2 + LABRIT_CONTRA, zf = EXT + 0.3, xa = -W / 2 - 0.6, xb = xr + 14.6, za = -1.0, zb = zf + 14.6;
  return { x0: xa - 4.9, x1: xb + 4.9, z0: za - 4.9, z1: zb + 6.5 };
}

export class PelotaCourt {
  constructor(THREE, opts = {}) {
    const T = THREE, C = COURT, aspecto = Object.assign({}, THEMES[opts.theme] || THEMES.plaza, opts.look || {});
    this.pintura = PINTURA = opts.obra ? new Pintura(aspecto) : null; const th = PINTURA?.look || aspecto;   // (el de tu pueblo cambia de colores a la vista: se repinta, no se vuelve a montar)
    this.THREE = T; TEX_K = opts.texScale || 1;
    // (obra: lo que se ha ido haciendo en el frontón de tu pueblo —game/miFronton.js, fichaMiFronton—: el largo, la contracancha, la grada, los asientos, los focos, los vestuarios…; los demás
    // no la llevan y son como siempre)
    const OB = this.obra = opts.obra || null; mideCancha(OB?.largo);
    this.look = th;   // (cómo es: con cubierta, frontis de piedra... de ahí sale cómo se juega en él, courtFeel)
    const FUERA = th.outer || revocoDe(opts.wallName);   // (las caras de fuera: el revoco del pueblo)
    const g = this.group = new T.Group(); g.name = 'Fronton';
    // (cómo es la cancha, los «Frontones» de pelota a mano: 'izquierda', la de siempre; 'plaza', la plaza libre, solo con el
    // frontis; 'trinquete', cerrado, con la red y el tejadillo a la izquierda y pared a la derecha: physics.js TRINQ)
    const TIPO = this.tipo = opts.tipo || 'izquierda', TRQ = TIPO === 'trinquete', PLZ = TIPO === 'plaza';
    this.moderno = TRQ && !!opts.moderno;   // (el trinquete moderno de la final: pared derecha de cristal con su grada detrás, buildTrinquete)
    this.beltza = TRQ && opts.trinq === 'beltza';   // (y el oscuro: balcones de cristal con el pasamanos rojo, buildTrinquete)
    const HALL = (!!opts.hall || TRQ) && !opts.labrit;   // (frontón cubierto y cerrado: el de los campeonatos; y el trinquete)
    // (los frontones míticos, réplicas de los de verdad, data/frontonesMiticos.js: su sala, con su alto, su grada, su banda
    // de arriba, sus cortinas y su techo; buildHall y miticoBanda)
    // (y la altura de la nave de cada cubierto de verdad, arqX.altoSala: la bóveda baja de Ziordia y la de Irañeta arrancan poco
    // más arriba del frontis)
    const MIT = this.mitico = !TRQ ? (opts.mitico || (OB?.alto ? salaMia(OB, th, opts.wallName || '') : null)) : null; this.hallH = (HALL && (MIT?.alto || (!TRQ && opts.arqX?.altoSala))) || HALL_H;
    // (el estilo del marcador: el de su mítico o el de un frontón de verdad, como el de tablas de Arraioz, con su título)
    // (en los cubiertos sin otro, el electrónico de leds, negro con las cifras de siete segmentos, como los de los frontones
    // municipales: el morado del juego no lo tiene ninguno de verdad; el autor, 29 nov 2026, quiere realismo «en el marcador»)
    // (y desde el 6 dic 2026 también en los de la plaza y la calle: el electrónico de leds, el de los frontones de pueblo, y no
    // el morado de neón del juego; el autor: «seguir añadiendo detalles a todos los frontones… mejorar toda la arquitectura»)
    this.marcadorEstilo = opts.marcador || MIT?.marcador || (!TRQ && !opts.labrit ? 'led' : null); this.marcadorTitulo = opts.marcadorTitulo || '';
    const BJ = MIT?.tipo === 'betijai';   // (el Beti Jai de Madrid, al aire libre con su grada curva de cuatro pisos: betiJai)
    const DRY = HALL || !!opts.labrit || !!th.roof;   // (bajo techo: las caras de dentro, sin chorreones de lluvia)
    const W = C.W, L = C.L, EXT = C.REBOTE, CONTRA = OB ? OB.contra : opts.labrit ? LABRIT_CONTRA : TRQ ? 0 : HALL ? (MIT?.contra || HALL_CONTRA) : BJ ? BJ_CONTRA : 2.6;   // (el trinquete, sin contracancha: pared)   // (el Labrit, con su contracancha ancha de tarima)
    // (lo que rodea al frontón de la calle de cada pueblo: la plaza con su grada, la iglesia, la casa consistorial o la
    // calle entre casas: src/pelota/entorno.js)
    const EST = this.estilo = !opts.labrit && !HALL ? (opts.estilo || 'plaza') : null, CALLE = EST === 'calle', PIE = !!opts.sinGrada && !HALL && !opts.labrit && !BJ, NOGRADA = CALLE || BJ || PIE;
    // (PIE: SIN GRADA NI BANCOS, la gente de pie —28 dic 2026; el autor: «revises todos los frontones, uno por uno, para ver si realmente son así» y «en los
    // frontones en los que no haya asientos o bancadas, el público estará de pie animando»—. A los frontones de verdad de las plazas se les ponía la misma
    // grada de cemento, sus torres de focos, las banderitas y un muro con el marcador, y en sus fotos no hay nada de eso: el frontis, la plaza y las casas)
    // (LA GRADA DEL PUEBLO, MÁS GRANDE EN HERRI PILOTA —21 dic 2026; el autor: «me parece poco público. Se me queda un poco soso»—: de 3
    // escalones a 6, con su banco cada uno; unos 270 sitios en vez de 135. En Herri Pilota el frontón va solo, con su plaza alrededor
    // —lugarPueblo.js, que se aparta según el contorno, extent—; en Herriz Herri sigue con 3, que va dentro del pueblo de verdad)
    const FILAS = OB ? OB.filas : PILOTA ? 6 : 3, GRADA_W = PIE ? 2.6 : 1.1 * FILAS; this.gradaW = GRADA_W;   // (sin la grada de la plaza: la calle y el Beti Jai, que tiene la suya)
    const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.88, metalness: 0 }, o));
    this.materials = [];
    // (color: su valor o, si sale del aspecto, cómo se saca: así se puede repintar)
    const M = (o) => { const f = typeof o.color === 'function' ? o.color : null, m = std(f ? { ...o, color: '#ffffff' } : o); if (f) tinta(() => m.color.set(f())); this.materials.push(m); return m; };

    // --- suelo: cancha, rayas de los cuadros (sin números: esos van en la pared izquierda), falta y pasa, contracancha
    const fw = W + CONTRA, fl = EXT;
    const floorTex = canvasTex(T, 512, 2048, (c, w, h) => {
      const sx = w / fw, sz = h / fl, X = (x) => (x + W / 2) * sx, Z = (z) => z * sz;
      c.fillStyle = th.floor; c.fillRect(0, 0, X(W / 2), h);
      c.fillStyle = th.contra; c.fillRect(X(W / 2), 0, w - X(W / 2), h);
      if (th.parquet) {   // tarima de madera clara en tablillas, como la del Labrit (o del tono de la de cada mítico: parquet = su color)
        const pw = (w - X(W / 2)) / 7, ph = h / (fl / 0.45), PQ = typeof th.parquet === 'string' ? [1, 3, 5].map(k => parseInt(th.parquet.slice(k, k + 2), 16)) : [214, 160, 98];
        // (en Herri Pilota, de lamas largas a lo largo de la cancha, como en las fotos del Ogueta, el Astelena, el Jai Alai o el Bizkaia, y no de losetas a cuadros)
        if (PILOTA) { const x0 = X(W / 2), aL = Math.max(3, 0.13 * sx), nL = Math.ceil((w - x0) / aL), lL = 2.4 * sz; let s0 = 4711; const rn = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < nL; i++) for (let z = -rn() * lL; z < h; ) { const l = lL * (0.6 + rn() * 0.8), t = 0.86 + rn() * 0.26; c.fillStyle = `rgb(${PQ.map(v => Math.min(255, Math.round(v * t))).join(',')})`; c.fillRect(x0 + i * aL, z, aL + 0.5, l); c.fillStyle = 'rgba(40,20,8,.28)'; c.fillRect(x0 + i * aL, z, aL, 1.2); c.fillStyle = 'rgba(40,20,8,.16)'; c.fillRect(x0 + i * aL, z, 0.8, l); z += l; } }
        else for (let j = 0, z = 0; z < h; z += ph, j++) for (let i = 0; i < 7; i++) { const t = 0.9 + ((i * 7 + j * 13) % 9) / 40; c.fillStyle = `rgb(${Math.round(PQ[0] * t)},${Math.round(PQ[1] * t)},${Math.round(PQ[2] * t)})`; c.fillRect(X(W / 2) + i * pw + 1, z + ((i % 2) * ph) / 2, pw - 2, ph - 2); }
      }
      // (el de cada mítico, sala.suelo: el del Atano III, de placas grandes con su junta, cada una de su tono, gastado más
      // claro donde más se corre, entre el 3 y el 7 y junto al frontis, y con los brillos de las luces del techo)
      const SU = this.mitico?.suelo;
      if (SU?.placa) {
        const q = SU.placa, sf = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1;
        for (let i = 0, x = -W / 2; x < fw - W / 2; x += q, i++) for (let j = 0, z = 0; z < fl; z += q, j++) { const t = sf(i * 31 + j * 7) - 0.5; c.fillStyle = t > 0 ? `rgba(255,255,255,${t * 0.07})` : `rgba(0,0,0,${-t * 0.12})`; c.fillRect(X(x), Z(z), q * sx, q * sz); }
        c.fillStyle = 'rgba(0,0,0,.45)'; for (let x = -W / 2; x < fw - W / 2; x += q) c.fillRect(X(x), 0, 1.5, h); for (let z = 0; z < fl; z += q) c.fillRect(0, Z(z), w, 1.5);
        const mancha = (x, z, rx, rz, a) => { const gr = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), Math.max(rx * sx, rz * sz)); gr.addColorStop(0, `rgba(170,175,182,${a})`); gr.addColorStop(1, 'rgba(170,175,182,0)'); c.save(); c.translate(X(x), Z(z)); c.scale(rx * sx / Math.max(rx * sx, rz * sz), rz * sz / Math.max(rx * sx, rz * sz)); c.translate(-X(x), -Z(z)); c.fillStyle = gr; c.fillRect(X(x) - rx * sx * 2, Z(z) - rz * sz * 2, rx * sx * 4, rz * sz * 4); c.restore(); };
        for (let k = 0; k < 26; k++) mancha(-W / 2 + sf(k * 3.1) * W, 9 + sf(k * 5.7) * 18, 0.8 + sf(k) * 1.6, 0.8 + sf(k * 2.3) * 2.4, 0.08 + sf(k * 9.1) * 0.08);   // (el desgaste del juego)
        for (let k = 0; k < 10; k++) mancha(-W / 2 + sf(k * 4.3) * W, 1 + sf(k * 8.9) * 6, 0.6 + sf(k * 1.7), 0.6 + sf(k * 6.1), 0.07);
        if (SU.brillo) for (const x of [-W / 4, W / 4]) for (let z = 2.8; z < fl - 0.5; z += 4) mancha(x, z, 0.35, 1.5, 0.14);   // (los brillos de las luces)
      }
      grain(c, w, h, 9000, 0.07); grain(c, w, h, 3000, 0.05, false);
      // (las rozaduras de las suelas y de la pelota, más entre el 3 y el 7, y las sombras de las esquinas: el suelo junto a
      // la pared izquierda, el frontis y el rebote, más oscuro. El autor, 29 nov 2026: «al ser todo muy liso no tenemos esa
      // sensación de profundidad, de 3D, de textura, de realismo»)
      const oscuro = (rgb(th.floor).reduce((a, v) => a + v, 0) / 765) < 0.4;
      // (las nubes del hormigón pulido o fratasado: manchas grandes, unas más claras y otras más oscuras, como en el suelo del
      // Navarra Arena; th.nubes, cuánto se notan)
      { const NB = th.nubes ?? (this.mitico?.suelo?.brillo ? 1 : 0.45), sxN = w / fw, szN = h / fl, rn = ((s0) => () => (s0 = (s0 * 16807) % 2147483647) / 2147483647)(977);
        for (let i = 0; i < 70 * NB; i++) { const x = rn() * w, z = rn() * h, r = (0.8 + rn() * 3.2) * sxN, ry = r * (szN / sxN) * (0.7 + rn() * 0.9), claro = rn() < 0.45, a = (0.05 + rn() * 0.08) * Math.min(1.4, NB);
          const gr = c.createRadialGradient(x, z, 0, x, z, r); gr.addColorStop(0, claro ? `rgba(255,248,236,${a})` : `rgba(28,22,16,${a * 1.3})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.save(); c.translate(x, z); c.scale(1, ry / r); c.translate(-x, -z); c.fillStyle = gr; c.fillRect(x - r, z - r, 2 * r, 2 * r); c.restore(); } }
      rozaduras(c, w, h, { x0: -W / 2, x1: -W / 2 + fw, mL: fl, z0: 2, z1: Math.min(fl - 2, 27), n: Math.round((th.rozaduras ?? 1) * 520), claras: oscuro, semilla: Math.round(fw * 7 + fl) });
      rozaduras(c, w, h, { x0: -W / 2, x1: -W / 2 + fw, mL: fl, z0: 1, z1: fl - 1, n: Math.round((th.rozaduras ?? 1) * 260), claras: !oscuro, semilla: Math.round(fw * 13 + fl), fuerza: 0.7 });   // (y las del otro tono: en el pulido se ven claras y oscuras)
      if (this.mitico?.suelo?.brillo || th.brillo) for (const cl of [true, false]) rozaduras(c, w, h, { x0: -W / 2, x1: -W / 2 + fw, mL: fl, z0: 0.5, z1: fl - 0.5, n: 170, claras: cl, semilla: cl ? 71 : 113, fuerza: 0.55, ancho: 9 });   // (los barridos del pulido)
      if (th.tierra) tierra(c, { X, Z, x0: W / 2, x1: W / 2 + CONTRA, z1: fl, semilla: opts.seed || 7 });
      if (th.grietas) sueloAgrietado(c, { X, Z, x0: -W / 2, x1: W / 2, z1: fl, k: th.grietas, semilla: opts.seed || 7 });   // (el suelo viejo del frontón de tu pueblo: obraPueblo.js)
      if (!PLZ && !TRQ) sombraEsquina(c, w, h, fw, fl, 'izq', 1.1, 0.3);
      sombraEsquina(c, w, h, fw, fl, 'arriba', 1.0, 0.26);
      if (!PLZ) sombraEsquina(c, w, h, fw, fl, 'abajo', 0.9, 0.22);
      if (HALL || TRQ) sombraEsquina(c, w, h, fw, fl, 'der', 0.7, 0.2);
      // (las rayas ya no se pintan aquí: van en el sombreador del suelo, rayasNitidas, más abajo)
    });
    floorTex.minFilter = T.LinearMipmapLinearFilter;
    const floorMat = this.floorMat = M({ map: floorTex, roughness: this.mitico?.suelo?.brillo ? 0.55 : 0.92, metalness: this.mitico?.suelo?.brillo ? 0.08 : 0 });   // (el del Atano III, encerado: brilla algo)
    ponRelieve(T, floorMat, th.parquet ? 'madera' : 'hormigon', fw, fl, th.parquet ? 0.6 : 1);   // (los poros, el árido y el brillo que cambia)
    // (LAS RAYAS DEL SUELO, SOLO LAS DEL REGLAMENTO Y SUAVES —29 dic 2026; el autor: «que no estén tan marcadas porque es muy difícil jugar y que solo estén marcadas las líneas del suelo que
    // entren en el reglamento y que tengan sentido… según si es 4,5, manomanista. Y que no sean tan blancas»—: la falta y el pasa del saque, la del 4 y medio cuando se juega y la que separa la
    // contracancha. Ni una en cada cuadro —el número ya está en la pared— ni la del fondo, que lo cierra el rebote. rayasNitidas, abajo)
    this.rayas = rayasNitidas(T, floorMat, { W, L, fw, fl, TRQ, PLZ, line: () => th.line, suelo: () => th.floor });
    const floor = new T.Mesh(new T.PlaneGeometry(fw, fl), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(-W / 2 + fw / 2, 0, fl / 2); floor.receiveShadow = true; floor.name = 'suelo'; g.add(floor);
    // zócalo bajo la cancha para que no flote en terrenos con pendiente. En los de la calle, un muro de piedra que llega
    // hasta debajo de la grada y baja 6 m (antes era una losa lisa solo bajo la cancha y la grada quedaba en el aire,
    // colgando sobre la ladera); los cubiertos y el Labrit, muy por encima del pueblo, no lo necesitan
    const street = !opts.labrit && !HALL, bx0 = -W / 2 - (PLZ ? 3.4 : 0.6), bx1 = W / 2 + CONTRA + (opts.sinGrada && street ? 4.3 : street ? 3.4 : 0.6), BH = street ? 6 : 3;
    const baseG = new T.BoxGeometry(bx1 - bx0, BH, fl + 1);
    if (street) {   // (las piedras con su tamaño en todas las caras: las coordenadas de textura, en metros)
      const uv = baseG.attributes.uv, n = baseG.attributes.normal, bw = bx1 - bx0, bd = fl + 1;
      for (let i = 0; i < uv.count; i++) { const su = Math.abs(n.getX(i)) > 0.5 ? bd : bw, sv = Math.abs(n.getY(i)) > 0.5 ? bd : BH; uv.setXY(i, uv.getX(i) * su / 2.4, uv.getY(i) * sv / 1.2); }
    }
    const stoneTex = street ? canvasTex(T, 256, 128, (c, w, h) => {
      // sillarejo a soga: cuatro hiladas de piedras de 60 × 30 cm con su llaga
      c.fillStyle = '#6c665c'; c.fillRect(0, 0, w, h);
      const bw = w / 4, bh = h / 4;
      for (let r = 0; r < 4; r++) for (let k = -1; k < 5; k++) {
        const x = k * bw + (r % 2) * bw / 2, t = 0.86 + (((r * 7 + k * 13) % 9) / 9) * 0.22;
        c.fillStyle = `rgb(${Math.round(150 * t)},${Math.round(142 * t)},${Math.round(128 * t)})`; c.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
      }
      grain(c, w, h, 2600, 0.08); grain(c, w, h, 900, 0.05, false);
    }, [1, 1]) : null;
    let baseM = M(stoneTex ? { map: stoneTex, roughness: 0.95 } : { color: '#8d8578', roughness: 0.95 });
    // (EN LAS PLAZAS, EL SUELO DE LA CANCHA SIGUE ALREDEDOR —28 dic 2026—: por arriba, el basamento enseñaba sus sillares, y a la derecha de todas había una tira de adoquín pardo que no está
    // en ninguna foto, justo donde se pone la gente. Ahora, el cemento de cada plaza —look.plaza, o el de su contracancha—)
    if (opts.sinGrada && street) { const bw = bx1 - bx0; const tex = canvasTex(T, 512, 1024, (c, w, h) => { c.fillStyle = th.plaza || th.contra || '#a9a59c'; c.fillRect(0, 0, w, h); grain(c, w, h, 9000, 0.05); grain(c, w, h, 4000, 0.05, false); weather(c, w, h, fl + 1, bw, false, false); c.fillStyle = 'rgba(30,28,24,.12)'; for (let z = 4.5; z < fl; z += 4.5) c.fillRect(0, z / (fl + 1) * h, w, 1.5); });
      const lados = baseM; baseM = [lados, lados, M({ map: tex, roughness: 0.96 }), lados, lados, lados]; const uv = baseG.attributes.uv, n = baseG.attributes.normal; for (let i = 0; i < uv.count; i++) if (n.getY(i) > 0.5) uv.setXY(i, uv.getX(i) * 2.4 / bw, uv.getY(i) * 1.2 / (fl + 1)); }
    const base = new T.Mesh(baseG, baseM); base.name = 'zocalo';
    base.position.set((bx0 + bx1) / 2, -BH / 2 - 0.02, fl / 2 - 0.3); base.receiveShadow = true; g.add(base);

    // --- frontis con la chapa y la raya de arriba
    // (EL FRONTIS, DE 11 M DE ANCHO —17 dic 2026; reglamento de la Federación Navarra, apartado 4: «otra tercera [chapa], vertical, limita la
    // anchura del frontis, separada 11 metros de la pared izquierda»—: llega 1 m por encima de la contracancha, hasta su chapa vertical. XF, su
    // borde derecho; FWD, el ancho de la caja, con lo que se mete en la pared izquierda; FCX, su centro. En el trinquete y en la plaza libre, como antes)
    const XF = this.frontisX = W / 2 + (TRQ || PLZ ? 0 : C.FRONT_W - W), FWD = XF + W / 2 + 0.6, FCX = (XF - W / 2 - 0.6) / 2;
    let frontAlt = null;   // (el relieve de la sillería: las llagas hundidas)
    const frontTex = canvasTex(T, 1024, 1024, (c, w, h) => {
      if (th.stone) { const ac = document.createElement('canvas'); ac.width = c.canvas.width; ac.height = c.canvas.height; const ag = ac.getContext('2d'); ag.scale(TEX_K, TEX_K);
        ashlar(c, w, h, FWD, C.FRONT_H, th.stone, ag, th.stonePaleta || null, th.stoneTam || null, th.stoneLlaga || null, th.stoneJunta ?? 3, th.stoneSombra ?? 0.14, th.stoneSuave ?? 1); frontAlt = relieveDeLienzo(T, ac, 5, 1.2); ac.width = ac.height = 1;
        // (el filo oscuro que rodea la sillería por dentro del marco, como en Ziordia: th.stoneFilo)
        if (th.stoneFilo) { const px = w / (FWD), py = h / C.FRONT_H; c.strokeStyle = th.stoneFilo; c.lineWidth = 0.06 * px; c.strokeRect(0.6 * px + 0.03 * px, (C.FRONT_H - C.FRONT_TOP) * py, (XF + W / 2 - 0.06) * px, (C.FRONT_TOP - C.CHAPA) * py); } }
      else { c.fillStyle = th.frontis; c.fillRect(0, 0, w, h); grain(c, w, h, 16000, 0.06); grain(c, w, h, 5000, 0.05, false);
        // (th.granito: el frontis de placas de piedra moteada, cada una de su tono, con su junta fina, como el de Urroz)
        if (th.granito) { const px = w / (FWD), py = h / C.FRONT_H, lw = 0.62, lh = 0.31, rr = ((s0) => () => (s0 = (s0 * 16807) % 2147483647) / 2147483647)(53);
          for (let j = 0, y = 0; y < C.FRONT_H; y += lh, j++) for (let x = (j % 2) * -lw / 2; x < FWD; x += lw) { const k = (rr() - 0.5) * 0.16; c.fillStyle = k > 0 ? `rgba(255,250,240,${k})` : `rgba(20,14,8,${-k})`; c.fillRect(x * px + 0.5, h - (y + lh) * py + 0.5, lw * px - 1, lh * py - 1); }
          for (let i = 0; i < 26000; i++) { const v = rr(); c.fillStyle = v < 0.5 ? `rgba(30,24,20,${0.06 + rr() * 0.12})` : `rgba(250,244,232,${0.05 + rr() * 0.1})`; c.fillRect(rr() * w, rr() * h, 1 + rr() * 2.4, 1 + rr() * 2); }
          c.fillStyle = 'rgba(30,26,22,.22)'; for (let y = 0; y < C.FRONT_H; y += lh) c.fillRect(0, h - y * py - 0.5, w, 1); } }
      weather(c, w, h, C.FRONT_H, FWD, DRY, th.juntas ?? !th.calibrado);
      if (th.zonaBajaFrontis) pintaZona(c, w, h, C.FRONT_H, th.zonaBajaFrontis);
      if (th.desgaste) desgaste(c, w, h, FWD, C.FRONT_H, th.desgaste, 31, 0.6);
      if (!th.stone) paredVivida(c, w, h, FWD, C.FRONT_H, { dry: DRY, base: th.frontis || '#808080', semilla: 5 + (opts.wallName || '').length, chorreo: th.calibrado ? 0.6 : 1 });
      // (las marcas de los pelotazos, donde más se da: de la chapa a unos cuatro metros, más hacia la pared izquierda;
      // claras en las paredes oscuras y en la sillería gris, oscuras en las pintadas de color. th.marcas: cuántas, de 0 a 3)
      { const lum = rgb(th.stone || th.frontis).reduce((a, v) => a + v, 0) / 765, MK = th.marcas ?? 1;
        if (MK > 0) marcasPelota(c, w, h, FWD, C.FRONT_H, { n: Math.round(340 * MK), cx: 0.6 + W / 2 - (PLZ ? 0 : 1.1), sx: PLZ ? 3 : MK > 2 ? 3.4 : 2.5, cy: MK > 2 ? 3.6 : 2.3, sy: MK > 2 ? 2.2 : 1.15, claras: th.marcasClaras ?? (lum < 0.42 || !!th.stone), fuerza: (th.stone ? 0.8 : 1) * (MK > 2 ? 1.6 : 1), semilla: 11 }); }
      if (!PLZ) sombraEsquina(c, w, h, FWD, C.FRONT_H, 'izq', 1.5, 0.3);   // (la esquina con la pared izquierda, en sombra)
      sombraEsquina(c, w, h, FWD, C.FRONT_H, 'abajo', 1.2, 0.18);
      // (sin el nombre del pueblo: va solo en la pared izquierda)
      // (la raya de arriba y la del lado derecho ya no se pintan aquí: van en el sombreador del frontis, rayasCara, más abajo)
    });
    // trasera del frontis (da a la calle): el nombre y «FRONTÓN» sobre la pared
    const backTex = canvasTex(T, 1024, 1024, (c, w, h) => {
      if (th.stone) ashlar(c, w, h, FWD, C.FRONT_H, th.stone);
      else if (th.brick) bricks(c, w, h, FWD, C.FRONT_H, '#a85c3e');
      else { c.fillStyle = FUERA; c.fillRect(0, 0, w, h); grain(c, w, h, 16000, 0.06); grain(c, w, h, 5000, 0.05, false); }
      weather(c, w, h, C.FRONT_H, FWD);
      // (solo el nombre del pueblo, nunca el rótulo «FRONTÓN»: el escudo va solo en la pared izquierda)
      paintName(c, opts.wallName || '', w / 2, h * 0.39, w * 0.6, h * 0.05, '#fdfaf2');
    });
    const frontEnd = canvasTex(T, 256, 1024, (c, w, h) => { if (th.stone) ashlar(c, w, h, 0.8, C.FRONT_H, th.stone); else { c.fillStyle = FUERA; c.fillRect(0, 0, w, h); grain(c, w, h, 6000, 0.06); grain(c, w, h, 2000, 0.05, false); } weather(c, w, h, C.FRONT_H, 0.8); });
    const frontMat = M({ map: frontTex });
    if (frontAlt) { const kr = th.stoneRelieve ?? 1; frontMat.normalMap = frontAlt; frontMat.normalScale = new T.Vector2(kr, kr); }   // (stoneRelieve: lo hundidas que van las llagas; casi nada en las placas de Ziordia, a hueso)
    else ponRelieve(T, frontMat, 'pintura', FWD, C.FRONT_H, 0.9);
    // (sus rayas, calculadas como las del suelo: la de arriba, bajo la chapa de arriba; la del lado derecho; en la plaza libre,
    // también la del izquierdo; y la de la chapa de abajo, que de lejos crece hacia arriba para no quedarse en menos de dos
    // píxeles y medio. La cara +z de la caja: su u va de izquierda a derecha y su v, de abajo arriba)
    // (rayaFrontis: la raya del lado derecho del frontis, si no es del color de las del suelo: la amarilla del Ogueta)
    rayasCara(T, frontMat, { uv: `vec2(${f4(FCX - FWD / 2)} + uv.x * ${f4(FWD)}, uv.y * ${f4(C.FRONT_H)})`, line: () => th.rayaFrontis || th.line, mark: () => th.mark, cuerpo: `
${th.rayaArriba === false ? '' : `
  r = max(r, franja(p.y, ${f4(C.FRONT_TOP + 0.01)}, 0.12, wy, -1.0));`}
  r = max(r, franja(p.y, ${f4(C.CHAPA - 0.04)}, 0.08, wy, 1.0));
  a = max(a, raya(p.x - ${f4(XF - 0.062)}, 0.062, wx));${PLZ ? `
  a = max(a, raya(p.x + ${f4(W / 2)}, 0.062, wx));` : ''}` });
    const front = new T.Mesh(new T.BoxGeometry(FWD, C.FRONT_H, 0.8), [M({ map: frontEnd }), M({ map: frontEnd }), M({ color: th.stone || FUERA }), M({ color: th.stone || FUERA }), frontMat, M({ map: backTex })]);
    front.position.set(FCX, C.FRONT_H / 2, -0.4); front.castShadow = true; front.receiveShadow = true; front.name = 'frontis'; g.add(front);
    // albardilla de piedra que remata el frontis y la pared izquierda
    const capMat = M({ color: () => th.cap, roughness: 0.8 });
    const cap = new T.Mesh(new T.BoxGeometry(FWD + 0.3, 0.24, 1.05), PILOTA && th.calibrado && th.stone && !HALL ? M({ color: th.stone, roughness: 0.9 }) : capMat);   // (la del frontis de piedra, de su piedra: en Areso salía verde, de la pared izquierda)
    cap.position.set(FCX, C.FRONT_H + 0.12, -0.4); cap.castShadow = true; g.add(cap);
    // el marcador, a la derecha del frontis y en la misma pared, como en los frontones de verdad: sin postes. En los de la
    // calle, el frontis sigue sobre la contracancha (sin raya: ahí ya es fuera, y la pelota que da ahí es «lado») y el
    // marcador va pegado a ese trozo; en los cubiertos, a la pared de delante de la contracancha. Con los nombres y los
    // tantos de los azules y los colorados en dos filas (sin anuncios ni escudos de clubes: solo el tanteo). Antes iba en
    // lo alto de dos postes, vuelto hacia la cancha; y antes aún, encima del frontis
    { const bc = this.bigCanvas = document.createElement('canvas'); bc.width = 512; bc.height = 288;
      const bt = this.bigTex = srgb(T, new T.CanvasTexture(bc));
      const xe = W / 2 + CONTRA + 1.2, ew = xe - XF;   // (hasta dónde sigue el frontis en los de la calle)
      // (el de cada mítico, de su tamaño y a su altura: el pequeño de leds del Atano III, sala.marcadorAncho y marcadorY)
      const MS = this.mitico || {}, AM = (HALL && opts.arqX?.marcador) || {}, PZ = PIE ? (opts.pizarra || {}) : null, bw = PZ ? PZ.ancho || 2.3 : MS.marcadorAncho || AM.ancho || (HALL ? 3.8 : BJ ? 2.6 : Math.min(3.6, ew - 0.4)), bh = bw * 288 / 512, by = PZ ? (PZ.y ?? 1.75) + bh / 2 : MS.marcadorY ?? (AM.y ?? (BJ ? 4.05 : 3.9)) + bh / 2;   // (grande: se lee desde el rebote)
      // (en el Beti Jai, en su fachada: en la calle de en medio, entre la puerta y el óculo)
      const bx = PZ ? PZ.x ?? XF + 0.5 + bw / 2 : HALL ? XF + (AM.x ?? 0.5) + bw / 2 : BJ ? W / 2 + 0.3 + (CONTRA + 0.3) / 2 : XF + ew / 2 + 0.05, zw = PZ ? PZ.z ?? 0 : HALL ? (PILOTA && opts.arqX?.frente ? 0 : -0.5) : 0;   // (zw: la cara de la pared; si sigue a ras del frontis, como en Irañeta, la suya: detrás no se veía)
      if (PIE) this.suelto = opts.paredDcha ?? XF;   // (hasta dónde llega de verdad la pared por la derecha: lo que va más allá no rebota en nada, physics.js)
      if (!HALL && !opts.labrit && !BJ && !PIE) {   // (en el Beti Jai, junto al frontis está su fachada, que baja hasta el suelo)
        const eh = Math.min(C.FRONT_H, by + bh / 2 + 1.6);
        const extTex = canvasTex(T, 512, 1024, (c, w, h) => {
          if (th.stone) ashlar(c, w, h, ew, eh, th.stone);
          else { c.fillStyle = FUERA; c.fillRect(0, 0, w, h); grain(c, w, h, 9000, 0.06); grain(c, w, h, 3000, 0.05, false); }
          weather(c, w, h, eh, ew, DRY);
        });
        const lado = M({ map: frontEnd }), arriba = M({ color: th.stone || FUERA }), cara = M({ map: extTex });
        const ext = new T.Mesh(new T.BoxGeometry(ew, eh, 0.8), [lado, lado, arriba, arriba, cara, cara]);
        ext.position.set(XF + ew / 2, eh / 2, -0.4); ext.castShadow = true; ext.receiveShadow = true; ext.name = 'frontis-contracancha'; g.add(ext);
        const capE = new T.Mesh(new T.BoxGeometry(ew + 0.15, 0.24, 1.05), capMat); capE.position.set(XF + ew / 2 + 0.075, eh + 0.12, -0.4); capE.castShadow = true; g.add(capE);
        this.frontisExt = { x: XF + ew / 2, z: -0.4, w: ew, d: 0.8 };   // (su caja de colisión: con las demás, más abajo)
      }
      // (donde la pared de la contracancha es solo un murete, el marcador va sobre sus dos postes)
      // (y en la plaza, el tanteador de tablas sobre sus dos postes de madera, junto al frontis)
      const sinM = OB?.marcador === 'nada';   // (el de tu pueblo, al principio, sin marcador)
      if (PZ && !PZ.pared && !sinM) { const pm = M({ color: PZ.poste || '#6b4a30', roughness: 0.85 }); for (const sx of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.09, by + bh / 2, 0.09), pm); p.position.set(bx + sx * bw * 0.4, (by + bh / 2) / 2, zw - 0.02); p.castShadow = true; g.add(p); } }
      if (HALL && opts.arqX?.frenteBajo) { const pm = M({ color: opts.arqX.pilar || '#4a4e53', roughness: 0.6 }); for (const sx of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.14, by + bh / 2, 0.14), pm); p.position.set(bx + sx * bw * 0.36, (by + bh / 2) / 2, zw - 0.1); g.add(p); } }
      const B = this.bigBoard = new T.Group(); B.position.set(bx, 0, zw); B.name = 'marcador-frontis'; B.visible = !sinM; g.add(B);
      const big = new T.Mesh(new T.PlaneGeometry(bw, bh), new T.MeshBasicMaterial({ map: bt, toneMapped: false })); big.position.set(0, by, 0.125); B.add(big);
      const steelB = PZ ? M({ color: PZ.poste || '#6b4a30', roughness: 0.85 }) : M({ color: '#2a2440', roughness: 0.55, metalness: 0.4 });
      const back = new T.Mesh(new T.BoxGeometry(bw + 0.18, bh + 0.18, 0.12), steelB); back.position.set(0, by, 0.06); back.castShadow = true; B.add(back);
      this.setScore('', '', 0, 0); }
    if (HALL && !TRQ && (!MIT || OB) && !opts.sinDetallesSala) { this.detallesSala(T, M, W, EXT, opts.arqX || {}); if (OB?.vestuario) puertasVestuarios(this, T, M, { x0: W / 2 + 3.15, z: (PILOTA && opts.arqX?.frente ? 0 : -0.5) + 0.05, nivel: OB.vestuario }); }
    const capL = new T.Mesh(new T.BoxGeometry(0.85, 0.2, EXT + 0.2), capMat); capL.position.set(-W / 2 - 0.3, C.LEFT_H + 0.1, EXT / 2 - 0.1); capL.castShadow = true; g.add(capL);
    if (PLZ) capL.visible = false; else if (TRQ) capL.position.x -= TRINQ.FONDO;   // (el remate de la pared izquierda: en la plaza libre no hay pared; en el trinquete, sobre la de la galería)
    // la chapa de abajo (el colchón): la plancha que sobresale del frontis, hecha de paneles atornillados con sus juntas,
    // de metal o pintada del color del frontón de cada sitio, con las marcas de los pelotazos; arriba, el remate de chapa
    // doblada y la raya. Antes era una losa lisa de un solo color, sin nada que dijera que es una chapa
    let chapaAlt = null;
    const chapaTex = canvasTex(T, 2048, 192, (c, w, h) => {
      const n = Math.max(4, Math.round(W / 1.25)), pw = w / n;
      c.fillStyle = th.chapa; c.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x0 = i * pw, k = (Math.random() - 0.5) * 0.08;
        c.fillStyle = k > 0 ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${-k})`; c.fillRect(x0, 0, pw, h);   // (cada panel, de un tono apenas distinto)
        if (th.chapaMetal) for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${0.012 + Math.random() * 0.022})`; c.fillRect(x0, y, pw, 1); }   // (cepillado)
        c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(x0, 0, 3, h); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0 + 3, 0, 2, h);   // (la junta)
        // (el colchón de espuma y lona: abombado, con su costura; sin tornillos)
        if (th.colchon) { const gx = c.createLinearGradient(x0, 0, x0 + pw, 0); gx.addColorStop(0, 'rgba(0,0,0,.30)'); gx.addColorStop(0.14, 'rgba(255,255,255,.10)'); gx.addColorStop(0.5, 'rgba(255,255,255,.05)'); gx.addColorStop(0.86, 'rgba(0,0,0,.03)'); gx.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = gx; c.fillRect(x0, 0, pw, h);
          c.setLineDash([9, 7]); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.strokeRect(x0 + 12, 12, pw - 24, h - 24); c.setLineDash([]); }
        else for (const y of [h * 0.13, h * 0.87]) for (const fx of [0.12, 0.5, 0.88]) {   // (los tornillos)
          const x = x0 + pw * fx; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + 1, y + 1, 5, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(x - 0.5, y - 0.5, 4, 0, 7); c.fill();
        }
      }
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.82, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.2)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);   // (la luz de arriba y la sombra del suelo)
      // (las marcas de los pelotazos: pocas y suaves, casi todas en el centro; con muchas parecía óxido)
      for (let i = 0; i < 22; i++) { const x = w * (0.2 + Math.random() * 0.6), y = h * (0.35 + Math.random() * 0.45), r = 10 + Math.random() * 16, m = c.createRadialGradient(x, y, 0, x, y, r);
        m.addColorStop(0, 'rgba(40,34,30,.10)'); m.addColorStop(1, 'rgba(40,34,30,0)'); c.fillStyle = m; c.fillRect(x - r, y - r, r * 2, r * 2); }
      if (!th.chapaMetal) grain(c, w, h, 1200, 0.03);
      chapaAlt ||= relieveDeLienzo(T, c.canvas, 3, 0.8);   // (las juntas y los tornillos, con relieve)
      // (lo que lleva rotulado, como en su foto, th.chapaRotulo: el letrero pequeño del Gobierno de Navarra en la del Navarra
      // Arena; en la de Isaba y en la de Irañeta, donde la foto enseña los de un patrocinador, el nombre del pueblo en blanco
      // con su flecha roja, al mismo ritmo, sin la marca)
      const CR = th.chapaRotulo;
      if (CR) { const n = CR.rep || 1, fs = h * (CR.tam || 0.34); c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let i = 0; i < n; i++) { const cx = w * (i + 0.5) / n, cy = h * 0.52;
          c.font = `${CR.peso || 600} ${fs}px ${CR.fuente === 'cond' ? '"PL Rotulo", "Arial Narrow", Arial' : '"PL Texto", "Helvetica Neue", Arial'}, sans-serif`; c.fillStyle = CR.color || '#f2f2ee'; c.fillText(CR.texto, cx - (CR.flecha ? fs * 0.6 : 0), cy);
          if (CR.flecha) { const tw = c.measureText(CR.texto).width, ax = cx + tw / 2 - fs * 0.35; c.fillStyle = CR.flecha; for (const d of [0, fs * 0.42]) { c.beginPath(); c.moveTo(ax + d, cy - fs * 0.32); c.lineTo(ax + d + fs * 0.34, cy); c.lineTo(ax + d, cy + fs * 0.32); c.lineTo(ax + d + fs * 0.12, cy); c.closePath(); c.fill(); } } } }
    });
    const chapa = this.chapa = new T.Mesh(new T.BoxGeometry(XF + W / 2, C.CHAPA, 0.07), [M({ color: () => th.chapa, roughness: 0.6 }), M({ color: () => th.chapa, roughness: 0.6 }), M({ color: () => th.chapa, roughness: 0.6 }), M({ color: () => th.chapa, roughness: 0.6 }),
      M(th.chapaMetal ? { map: chapaTex, normalMap: chapaAlt, metalness: 0.25, roughness: 0.42, emissive: '#000000' } : { map: chapaTex, normalMap: chapaAlt, roughness: 0.66, emissive: '#000000' }), M({ color: () => th.chapa })]);
    chapa.position.set((XF - W / 2) / 2, C.CHAPA / 2, 0.035); chapa.castShadow = false; chapa.receiveShadow = true; g.add(chapa);
    this.chapaMat = chapa.material[4];
    // el remate: la chapa doblada de arriba, que sale un poco más y hace sombra sobre el panel
    const chapaTop = new T.Mesh(new T.BoxGeometry(XF + W / 2, 0.045, 0.1), M({ color: () => th.chapa, metalness: th.chapaMetal ? 0.35 : 0, roughness: 0.5 }));
    chapaTop.position.set((XF - W / 2) / 2, C.CHAPA - 0.0625, 0.05); chapaTop.castShadow = true; g.add(chapaTop);
    // (la raya, donde siempre: lo que da por debajo es chapa. Un centímetro más gruesa que la chapa: con su cara en el mismo
    // plano que la de la chapa, las dos se peleaban y, según el fotograma, se veía una u otra; de lejos parpadeaba. Y, por si
    // a lo lejos se queda en menos de un píxel, detrás, en el frontis, su franja del sombreador, de dos píxeles y medio)
    const chapaLine = new T.Mesh(new T.BoxGeometry(XF + W / 2, 0.08, 0.08), M({ color: () => th.mark, roughness: 0.6 }));
    chapaLine.position.set((XF - W / 2) / 2, C.CHAPA, 0.04); g.add(chapaLine);
    if (th.colchon) { chapa.scale.z = 1.7; chapa.position.z = 0.06; chapaTop.scale.z = 1.35; chapaTop.position.z = 0.0675; chapaLine.scale.z = 1.8; chapaLine.position.z = 0.072; }   // (cinco centímetros de espuma: sobresale más)
    if (th.sinChapa) chapa.visible = chapaTop.visible = chapaLine.visible = false;   // (solo la raya pintada en la pared, la del sombreador)
    // y arriba, como en los frontones de verdad, otra chapa: la franja de metal por encima de la raya de arriba del frontis
    // (lo que da ahí es fuera, y suena a chapa) con su colchón, el remate doblado que sobresale, como el de la de abajo
    const altaMetal = th.altaMetal ?? (th.chapaMetal && !th.marco), chapaArribaMat = M({ color: () => th.chapaAlta || th.marco || th.chapa, metalness: altaMetal ? 0.3 : 0, roughness: 0.48 }), hA = C.FRONT_H - C.FRONT_TOP;   // (con marco, del color del marco: el azul del Erminea de Isaba o de Ziordia; en el de tu pueblo, chapaAlta, el que se le ponga)
    // (th.chapaArriba false: los frontones de pueblo que no la tienen, que son casi todos los de la calle: la pared sigue hasta arriba)
    const gA = th.colchonArriba ? 2.2 : 1;   // (el de arriba, de espuma: más gordo)
    if (th.chapaArriba !== false) { const chapaArriba = new T.Mesh(new T.BoxGeometry(XF + W / 2, hA, 0.05), chapaArribaMat); chapaArriba.position.set((XF - W / 2) / 2, C.FRONT_TOP + hA / 2, 0.025); chapaArriba.receiveShadow = true; chapaArriba.name = 'chapa-arriba'; g.add(chapaArriba);
      const colchonArriba = new T.Mesh(new T.BoxGeometry(XF + W / 2, 0.06, 0.11), chapaArribaMat); colchonArriba.position.set((XF - W / 2) / 2, C.FRONT_TOP + 0.03 * gA, 0.055 * gA); colchonArriba.scale.set(1, gA, gA); colchonArriba.castShadow = true; g.add(colchonArriba); }
      // (y la vertical del lado derecho, a 11 m de la pared izquierda: lo que da en ella o más allá es «lado»)
      if (XF > W / 2 + 0.01) { const chV = new T.Mesh(new T.BoxGeometry(0.15, C.FRONT_H - C.CHAPA, 0.05), chapaArribaMat); chV.position.set(XF - 0.075, (C.FRONT_H + C.CHAPA) / 2, 0.025); chV.receiveShadow = true; chV.name = 'chapa-lado'; g.add(chV); }

    const nIzq0 = g.children.length;   // (desde aquí, lo de la pared izquierda: en la plaza libre no está y en el trinquete va al fondo de la galería)
    // --- pared izquierda (lisa, con la raya roja de arriba). También en la calle: antes era la fila de casas, con fachadas
    // casi blancas, ventanas y geranios, y la pelota, casi blanca, no se veía contra ellas; ahora la pared es de frontón,
    // pintada, y las casas asoman por encima (entorno.js)
    // (LA LÍNEA DE LOS LADOS DE UN TRINQUETE: la del reglamento, en el borde de arriba, o la de su foto —th.lineaLado, a esos metros, y th.escalon: los
    // primeros metros, junto al frontis, sube hasta la del frontis, como en Lekunberri—. La regla mira la misma: game.js, lineaLado)
    const LTQ = th.lineaLado || TRINQ.LINEA, ETQ = th.escalon || 0, lineaTQ = (z) => (ETQ ? `r = max(raya(p.y - ${f4(LTQ)}, 0.07, wy) * step(${f4(ETQ)}, ${z}), raya(${z} - ${f4(ETQ)}, 0.07, max(fwidth(${z}), 1e-5)) * step(${f4(LTQ - 0.07)}, p.y));` : `r = raya(p.y - ${f4(LTQ)}, 0.06, wy);`);
    this.lineaTQ = lineaTQ;
    const leftTex = canvasTex(T, 2048, 512, (c, w, h) => {
      c.fillStyle = th.wall; c.fillRect(0, 0, w, h); grain(c, w, h, 12000, 0.06); grain(c, w, h, 3000, 0.05, false); weather(c, w, h, C.LEFT_H, EXT, DRY, th.juntas ?? !th.calibrado);
      paredVivida(c, w, h, EXT, C.LEFT_H, { dry: DRY, base: th.wall || '#808080', semilla: 11 + (opts.wallName || '').length, chorreo: th.calibrado ? 0.6 : 1 });
      // (los paneles de la pared, si su foto los enseña: juntas verticales cada tantos metros, th.paneles; las marcas de
      // los pelotazos junto al frontis, el pie de la pared más sucio y las sombras de las esquinas. El lienzo va del rebote,
      // a la izquierda, al frontis, a la derecha)
      // (en un trinquete a dos colores, th.banda: por encima de la línea, la pared del otro color, como el azul del de Lekunberri)
      if (TRQ && th.banda) { const yB = h * (1 - LTQ / C.LEFT_H), xE = w * (1 - ETQ / EXT); c.fillStyle = th.banda; c.fillRect(0, 0, w, yB); if (ETQ) { c.fillStyle = th.wall; c.fillRect(xE, 0, w - xE, yB); } grain(c, w, h, 5000, 0.05); }
      // (th.zonaBaja: la franja de abajo, repintada de otro tono, como en Lakuntza y en Nagore; th.picado: los desconchones, puntitos oscuros por toda
      // la pared, como en Bidaurreta y en el López)
      if (th.zonaBaja) pintaZona(c, w, h, C.LEFT_H, th.zonaBaja);
      if (th.picado) picado(c, w, h, EXT, C.LEFT_H, th.picado);
      if (th.desgasteIzq) desgaste(c, w, h, EXT, C.LEFT_H, th.desgasteIzq, 57);
      if (th.paneles) { const px = w / EXT; for (let z = th.paneles; z < EXT; z += th.paneles) { const X = w - z * px; c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(X - 1.5, 0, 2, h); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(X + 0.5, 0, 1.5, h); } }
      { const lum = rgb(th.wall).reduce((a, v) => a + v, 0) / 765, MK = th.marcas ?? 1;
        if (MK > 0) marcasPelota(c, w, h, EXT, C.LEFT_H, { n: Math.round(170 * MK), cx: EXT - 5, sx: 3.4, cy: 2.2, sy: 1.2, claras: th.marcasClaras ?? lum < 0.42, fuerza: 0.8, semilla: 23 }); }
      const pie = c.createLinearGradient(0, h, 0, h - h * 0.6 / C.LEFT_H); pie.addColorStop(0, 'rgba(30,26,20,.22)'); pie.addColorStop(1, 'rgba(30,26,20,0)'); c.fillStyle = pie; c.fillRect(0, h - h * 0.6 / C.LEFT_H, w, h * 0.6 / C.LEFT_H);
      sombraEsquina(c, w, h, EXT, C.LEFT_H, 'der', 1.4, 0.28); sombraEsquina(c, w, h, EXT, C.LEFT_H, 'abajo', 0.9, 0.2);
    });   // (la raya de arriba, la que marca lo que es malo, va aparte, de verdad: abajo, junto a la pared)
    // números de los cuadros, como en los frontones de verdad: en la pared izquierda, una raya blanca vertical
    // desde el suelo en cada raya de cuadro y, arriba, el número dentro de un círculo (pintura algo gastada). A la
    // medida de los de verdad (el autor, 17 de noviembre de 2026: con los números grandes el pelotari se veía pequeño
    // frente al frontón; y su vídeo de un saque en Sopelana): la raya, de 7-8 cm, llega a la altura de la cabeza del
    // pelotari y el disco, de 30 cm, tiene el centro a 2,08 m del suelo (antes, 40 cm a 2,5 m; y al principio, 85 a 3,1).
    // 18 de noviembre de 2026: a esa medida, jugando en el móvil no se leían («no veo los números de la pared
    // izquierda»; en su grabación eran palitos de 6 píxeles). Quedan en medio: el disco, de 58 cm, con el centro a 2,55 m,
    // y la raya, de 9 cm; el número se lee desde el fondo de la cancha y el pelotari no parece un muñeco a su lado
    // 22 de noviembre de 2026 (el autor, con una captura de Lesaka: «Sigue habiendo problemas con las líneas [...] de la pared,
    // con la numerología del frontón»): la raya y el círculo eran una imagen recortada (alphaTest) y, vistos de lado y de
    // lejos, la tarjeta gráfica mezcla la imagen con sus versiones pequeñas y el recorte la rompía en trazos y puntos. Ahora
    // la raya y el círculo se calculan en el sombreador de la pared, como las rayas del suelo (rayasCara, abajo, con la
    // pared): borde limpio cerca y lejos, y nunca menos de dos píxeles y medio. El número, dentro, va en su propia imagen,
    // fundida y no recortada (de lejos se apaga en vez de romperse). Las medidas, las mismas: raya de 9 cm del suelo a
    // 2,19 m y disco de 52 cm de diámetro (trazo de 5 cm) con el centro a 2,55 m
    // 22 de noviembre, por la tarde (el autor: «los números y barras de la pared izquierda los has puesto más gordos y ahora
    // queda demasiado tosco y no está todo equilibrado»): la raya de 9 cm y el aro de 5 pesaban más que el número, pequeño y
    // fino dentro del aro, y de lejos el mínimo de dos píxeles y medio las engordaba aún más. Ahora la raya, de 6 cm; el aro,
    // de 4, con 50 cm de diámetro; y el número, grande y con cuerpo (Lilita, como el resto del juego), casi tan grueso como el
    // aro, así que se lee y nada pesa más que lo demás. De lejos, la raya y el aro no bajan de unos dos píxeles (rayaP)
    // (y cada frontón, con los de su foto, th.numStyle: 'disco', el de siempre; 'poste', la raya amarilla hasta la cintura con
    // el número pequeño encima, como en el Erminea de Isaba y en Irañeta; 'rojo', el poste rojo con el disco blanco de borde
    // rojo y el número negro, como en Ziordia; 'placa', la placa amarilla terminada en punta con el número negro, como en el
    // Navarra Arena)
    const NS = th.numStyle || 'disco', nK = Math.floor(L / C.CUADRO + 0.01);
    // ('poste-disco': el poste amarillo con el disco amarillo lleno arriba y el número oscuro dentro, como en Irañeta)
    const PD = NS === 'poste-disco';
    // (en Herri Pilota, con los pelotaris nuevos de 1,80 m, el disco a su medida de verdad, la del vídeo de Sopelana del autor:
    // 30 cm con el centro a 2,08 m y la raya hasta la altura de la cabeza. El autor, 2 dic 2026: «los números son enormes».
    // Con la cámara de objetivo largo, match.js CAM_NUEVO, se leen igual: lo lejano ya no encoge tanto)
    const REAL = PILOTA && NS === 'disco';
    const RD = NS === 'rojo' ? 0.2 : PD ? 0.13 : REAL ? 0.15 : 0.25, YD0 = NS === 'rojo' ? 1.98 : PD ? 1.5 : NS === 'poste' ? 1.62 : NS === 'placa' ? 1.02 : REAL ? 2.08 : 2.547, YR = NS === 'rojo' || PD ? YD0 - RD : NS === 'poste' ? 1.38 : REAL ? 1.88 : 2.217, ND = NS === 'rojo' ? 0.27 : PD ? 0.19 : NS === 'poste' ? 0.3 : NS === 'placa' ? 0.2 : REAL ? 0.27 : 0.46;
    // (LOS POSTES DE CADA UNO —28 dic 2026; el autor: «generar todos los iconos, imágenes, escudos y que la tipografía sea lo más parecida posible»—:
    // numStyle 'propio', con lo que mide y cómo remata cada uno en su foto, th.poste: { alto, saque (el del 4 y el del 7, más altos), desde, ancho, remate:
    // 'num' el número suelto encima, 'aro', 'disco', 'placa' la plancha en punta o 'nada'; r, trazo y hueco, los del aro; medio, el poste corto; numColor;
    // letra, la del número; falta: { tipo: 'texto' | 'placa' | 'flecha' | 'marco', lado: −1 hacia el frontis, 1 hacia el rebote, color, tinta } })
    const PO = NS === 'propio' ? { alto: 1.6, desde: 0, ancho: 0.07, remate: 'num', r: 0.13, trazo: 0.03, hueco: 0.03, num: 0.26, letra: 'palo', ...(th.poste || {}) } : null, K4 = Math.round(C.FALTA / C.CUADRO), K7 = Math.round(C.PASA / C.CUADRO);
    const altoPO = (k) => k === K4 || k === K7 ? PO.saque ?? PO.alto : PO.alto, numPO = (k) => PO.remate === 'placa' ? altoPO(k) - PO.num * 0.62 : PO.remate === 'num' ? altoPO(k) + PO.num * 0.56 : altoPO(k) + PO.hueco + PO.r;
    const NUM_COL = () => PO?.numColor || (NS === 'rojo' || NS === 'placa' || PD ? '#16181a' : th.numeros || th.line);
    // (th.numMedios: entre número y número, el poste corto del medio cuadro, como en Urroz y en Petilla de Aragón)
    const MEDIOS = th.numMedios ? `
  { float km = floor(p.x / ${f4(C.CUADRO)}) + 0.5, dm = p.x - km * ${f4(C.CUADRO)}; a = max(a, step(0.4, km) * step(km, ${f4(nK)}) * rayaP(dm, 0.02, wx) * (1.0 - smoothstep(0.72 - wy, 0.72 + wy, p.y)) * smoothstep(0.02, 0.06, p.y)); }` : '';
    if (!TRQ && PO?.remate !== 'nada') {   // (el trinquete no tiene cuadros en la pared izquierda: reglamento de la FIPV, título VI; las rayas van en el suelo)
      const NC = 128, numTex = canvasTex(T, NC * nK, NC, (c, w, h) => {
        c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff';
        // (los de los estilos de verdad, con la letra de rotular, recta y condensada; el de siempre, con la del juego)
        c.font = PO ? `${LETRAS[PO.letra][1]} ${NC * 0.92}px ${LETRAS[PO.letra][0]}` : NS === 'disco' ? `900 ${NC * 0.84}px "Lilita One", "Trebuchet MS", Nunito, Arial, sans-serif` : `800 ${NC * 0.9}px "MZ Cond", "PL Rotulo", "Arial Narrow", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let k = 1; k <= nK; k++) c.fillText(String(k), (k - 0.5) * NC, NC * 0.53);
      });
      if ('colorSpace' in numTex) numTex.colorSpace = T.NoColorSpace;   // (es una máscara: blanco, número; negro, pared)
      const pos = [], uv = [], nrm = [], x = -W / 2 + 0.012, hD = (PO ? PO.num : ND) / 2;
      for (let k = 1; k <= nK; k++) {
        const z = k * C.CUADRO, u0 = (k - 1) / nK, u1 = k / nK, YD = PO ? numPO(k) : YD0;
        // mira a +x (hacia la cancha); la u crece hacia −z, que es la derecha de quien mira la pared
        const q = [[z + hD, YD - hD, u0, 0], [z - hD, YD - hD, u1, 0], [z - hD, YD + hD, u1, 1], [z + hD, YD - hD, u0, 0], [z - hD, YD + hD, u1, 1], [z + hD, YD + hD, u0, 1]];
        for (const [zz, yy, uu, vv] of q) { pos.push(x, yy, zz); uv.push(uu, vv); nrm.push(1, 0, 0); }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const nums = new T.Mesh(geo, M({ color: NUM_COL, alphaMap: numTex, transparent: true, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      nums.receiveShadow = true; nums.name = 'cuadros'; g.add(nums);
    }
    const MH = 2.88;   // (la altura de lo que antes era la imagen de los cuadros: los nombres FALTA y PASA se ponen respecto a ella)
    // y junto al 4 y al 7, sus nombres: FALTA y PASA, las rayas del saque (así se aprenden mientras se juega). Como en
    // los frontones de verdad, pequeños y pegados a la raya, por el lado de atrás y justo debajo del disco (antes iban
    // encima, de 1,1 m de ancho)
    const LAB_DZ = this.labDZ = 0.56;
    // (los míticos, con los suyos: «LUZE» y «MOTZ» en euskera en el Atano III, «P» y «F» en Ogueta; sala.rayas)
    // (y los de cada frontón de verdad, th.rayasTxt: «LUZE» y «MOTZ» en rojo en Ziordia, junto a su disco, a su lado de la raya,
    // th.rayasLado; false, sin ellos, como en el Navarra Arena)
    const PAL = th.rayasTxt || this.mitico?.rayas || {}, LADO = th.rayasLado || {};
    if (PO && PO.falta && !TRQ) for (const [z, word] of [[C.FALTA, 'FALTA'], [C.PASA, 'PASA']]) {   // (los de su foto: la bandera amarilla de Lakuntza, la flecha del López, el recuadro de Berrioplano…)
      const F = PO.falta, al = F.alto || 0.2, an = al * (F.tipo === 'texto' ? 2.6 : F.tipo === 'flecha' ? 3.1 : 2.8), col = () => F.color || th.numeros || th.line, LE = LETRAS[F.letra || PO.letra], lado = F.lado ?? -1;
      const tex = canvasTex(T, 384, Math.round(384 * al / an), (c, w, h) => { c.clearRect(0, 0, w, h); const punta = F.tipo === 'flecha' ? h * 0.42 : 0;
        if (F.tipo === 'placa') { c.fillStyle = col(); c.fillRect(0, 0, w, h); }
        if (F.tipo === 'flecha') { c.fillStyle = col(); c.beginPath(); if (lado < 0) { c.moveTo(0, 0); c.lineTo(w - punta, 0); c.lineTo(w, h / 2); c.lineTo(w - punta, h); c.lineTo(0, h); } else { c.moveTo(w, 0); c.lineTo(punta, 0); c.lineTo(0, h / 2); c.lineTo(punta, h); c.lineTo(w, h); } c.closePath(); c.fill(); }
        if (F.tipo === 'marco') { c.strokeStyle = col(); c.lineWidth = h * 0.09; c.beginPath(); c.roundRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84, h * 0.24); c.stroke(); }
        const tw0 = w - punta - h * (F.tipo === 'texto' ? 0.05 : 0.5); c.font = `${LE[1]} ${h * (F.tipo === 'texto' ? 0.98 : 0.8)}px ${LE[0]}`; const m = c.measureText(word).width, esc = Math.min(1, tw0 / m);
        c.fillStyle = F.tinta || (F.tipo === 'texto' || F.tipo === 'marco' ? col() : '#f2f2ee'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate((w + (lado < 0 ? -punta : punta)) / 2, h * 0.55); c.scale(esc, 1); c.fillText(word, 0, 0); c.restore(); });
      const lab = new T.Mesh(new T.PlaneGeometry(an, al), M({ map: tex, transparent: true, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })), k = z === C.FALTA ? K4 : K7;
      const sep = an / 2 + 0.03 + (PO.remate === 'placa' ? PO.ancho / 2 : PO.remate === 'aro' || PO.remate === 'disco' ? PO.r + 0.02 : PO.remate === 'nada' ? PO.ancho / 2 : PO.num * 0.36), dz = lado * sep;
      lab.position.set(-W / 2 + 0.014, PO.remate === 'placa' ? altoPO(k) - al / 2 : numPO(k), z + dz); lab.rotation.y = Math.PI / 2; lab.name = 'raya-' + word.toLowerCase(); lab.userData.dz = dz; g.add(lab);
    }
    for (const [z, word] of th.rayasTxt === false || PO ? [] : [[C.FALTA, 'FALTA'], [C.PASA, 'PASA']]) {
      // (como los números: una máscara fundida en vez de una imagen recortada, que de lejos se rompía en puntos)
      const tex = canvasTex(T, 320, 96, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = NS === 'disco' ? `900 ${h * 0.78}px "Lilita One", "Trebuchet MS", Nunito, Arial, sans-serif` : `800 ${h * 0.8}px "MZ Cond", "PL Rotulo", "Arial Narrow", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(PAL[word] || word, w / 2, h * 0.54); });
      if ('colorSpace' in tex) tex.colorSpace = T.NoColorSpace;
      const k = REAL ? 0.62 : NS === 'disco' ? 1 : 0.62, ly = REAL ? YD0 - RD - 0.2 : NS === 'disco' ? MH - 0.82 : YD0, dz = REAL ? 0.36 : NS === 'disco' ? LAB_DZ : (LADO[word] ?? 1) * (NS === 'rojo' ? RD + 0.32 : 0.36);
      const lab = new T.Mesh(new T.PlaneGeometry(0.9 * k, 0.27 * k), M({ color: NS === 'rojo' ? (th.numeros || th.mark) : th.line, alphaMap: tex, transparent: true, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      lab.position.set(-W / 2 + 0.014, ly, z + dz); lab.rotation.y = Math.PI / 2; lab.name = 'raya-' + word.toLowerCase(); lab.userData.dz = dz; if (!TRQ) g.add(lab);
    }
    // nombre y escudo del pueblo pintados en lo alto de la pared izquierda
    if (opts.wallName || opts.shield || th.letrero?.piezas) {
      // (centrado a lo largo de la pared, y el escudo con el nombre centrados en su cartel)
      // (siempre en el centro de la pared, de frontis a rebote: el autor, 13 dic 2026, «Revisa los escudos de los frontones
      // también. Que estén centrados en la pared izquierda». Antes, en los calcados de su foto, iba a los metros del frontis
      // que medía en ella —LT.zm, LT.z, las piezas— y en algunos quedaba muy a un lado; de esas medidas queda la composición)
      // (como en su foto, th.letrero: arriba, el escudo encima y el nombre debajo, como en Isaba y Ziordia; fuente, la letra de
      // la pared: 'serif' (con remates, «ZIORDIKO UDALA»), 'slab' (de rotular con remate cuadrado, «FRONTON ERMINEA»), 'cond'
      // (recta y condensada, la del Navarra Arena) o la del juego; hueco, los espacios entre palabra y palabra; sello, el
      // letrero que rodea el escudo, en óvalo, como el del Ayuntamiento de Isaba; color, el de las letras; z, dónde va, de 0 en
      // el frontis a 1 en el rebote)
      const LT = th.letrero || {}, ARR = !!LT.arriba;
      // (LT.escala: lo que mide de verdad, si es más pequeño que el del juego: el de Elizondo y el de Cabanillas; LT.y, a qué altura)
      // (30 nov 2026, «no están en la misma distancia que en la realidad»: medido en cada foto con los postes de los cuadros.
      // LT.zm, a cuántos metros del frontis va su centro; LT.y, a qué altura; LT.ancho y LT.alto, lo que mide el conjunto;
      // LT.escudoAlto, LT.nombreY y LT.letra, cuánto ocupa el escudo, dónde va el nombre y lo alta que es su letra, en partes
      // del alto; LT.sobreHueco, el escudo encima del hueco entre las dos palabras; LT.dibujo, su escudo de verdad, salas.js)
      // (LT.piezas: el letrero pieza a pieza, cada una con lo que mide y donde va en su foto, en metros: { dibujo, z, y, alto,
      // ancho }, un escudo de salas.js, por su centro; { texto, z0, z1, y, alto }, unas letras, de z0 a z1 (de izquierda a
      // derecha, hacia el frontis), con el centro de sus mayúsculas en y, y alto lo que mide una mayúscula. Las distancias al
      // frontis y los tamaños, los de verdad; la altura, en proporción a la pared, que en el juego mide 8 m hasta la raya)
      const PZ = LT.piezas || null; let CJ = null;
      if (PZ) { let za = -1e9, zb = 1e9, ya = 1e9, yb = -1e9; for (const q of PZ) { const tx = q.texto != null, hw = (q.ancho ?? q.alto) / 2, hh = q.alto * (tx ? 1.15 : 0.5);
        za = Math.max(za, tx ? Math.max(q.z0, q.z1) : q.z + hw); zb = Math.min(zb, tx ? Math.min(q.z0, q.z1) : q.z - hw); ya = Math.min(ya, q.y - hh); yb = Math.max(yb, q.y + hh); }
        CJ = { z0: za + 0.15, z1: zb - 0.15, y0: ya - 0.08, y1: yb + 0.08 }; }
      const ESC = LT.escala || 1, DW = CJ ? CJ.z0 - CJ.z1 : LT.ancho || (ARR ? 8 : 11) * ESC, DH = CJ ? CJ.y1 - CJ.y0 : LT.alto || (ARR ? 4.4 : 2.75) * ESC, dz = EXT / 2, dy = CJ ? (CJ.y0 + CJ.y1) / 2 : opts.signAt?.y ?? LT.y ?? C.LEFT_H - (ARR ? 0.45 : 0.85) - DH / 2;
      const SH = (LT.dibujo && ESCUDOS_FOTO[LT.dibujo]) || opts.shield || null;
      const LF = LETRAS[LT.fuente] || null, SX = LF ? LF[2] : 1;
      const FAM = LF ? LF[0] : LT.fuente === 'serif' ? '"Times New Roman", Times, Georgia, serif' : LT.fuente === 'slab' ? 'Rockwell, "Roboto Slab", "Courier New", Georgia, serif' : LT.fuente === 'cond' ? '"PL Rotulo", "MZ Cond", "Arial Narrow", Arial, sans-serif' : '"Lilita One", Nunito, "Arial Black", sans-serif';
      const nombre = LT.hueco && opts.wallName ? opts.wallName.split(' ').join(' '.repeat(LT.hueco)) : opts.wallName;
      const nameTex = canvasTex(T, 1536, Math.round(1536 * DH / DW), (c, w, h) => {
        const font = (fs, weight) => `${LF ? LF[1] : LT.fuente ? (weight === '900' ? '700' : '600') : weight} ${fs}px ${FAM}`;
        if (PZ) {   // (pieza a pieza, cada una en sus metros: k, los píxeles de un metro)
          const k = w / DW;
          for (const q of PZ) { const yc = (CJ.y1 - q.y) * k;
            if (q.texto != null) { c.font = font(100, '900'); const cap = c.measureText('H').actualBoundingBoxAscent || 70, fs = 100 * q.alto * k / cap; c.font = font(fs, '900');
              const tw = c.measureText(q.texto).width || 1, xa = (CJ.z0 - Math.max(q.z0, q.z1)) * k, an = Math.abs(q.z0 - q.z1) * k;
              c.save(); c.translate(xa, yc + q.alto * k / 2); c.scale(an / tw, 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
              c.fillStyle = 'rgba(0,0,0,.2)'; c.fillText(q.texto, fs * 0.03, fs * 0.04); c.fillStyle = q.color || LT.color || '#fbf8f0'; c.fillText(q.texto, 0, 0); c.restore(); }
            else (q.dibujo === 'propio' ? opts.shield : ESCUDOS_FOTO[q.dibujo])?.(c, (CJ.z0 - q.z) * k, yc - q.alto * k / 2, q.alto * k); }
          c.globalCompositeOperation = 'destination-out';   // (pintura algo gastada)
          for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + Math.random() * 0.4})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5); }
          c.globalCompositeOperation = 'source-over';
          return;
        }
        if (ARR) {   // (el escudo arriba, en el centro, y el nombre debajo)
          let exOff = 0;
          if (LT.sobreHueco && nombre) { c.font = font(h * (LT.letra ?? 0.2), '900'); const pa = nombre.split(/\s{2,}/); if (pa.length === 2) { const w1 = c.measureText(pa[0]).width, w2 = c.measureText(pa[1]).width, tw = c.measureText(nombre).width * SX; exOff = (w1 - w2) / 2 * SX * Math.min(1, w * 0.94 / tw); } }
          const eh = h * (LT.escudoAlto ?? 0.56), ex = w / 2 + exOff, ey = h * 0.02;
          if (LT.sello) {   // (el sello: el escudo dentro de un óvalo con el letrero alrededor, en su color)
            c.save(); c.translate(ex, ey + eh / 2); c.fillStyle = LT.selloColor || '#e9c84a'; c.font = `700 ${eh * 0.07}px "PL Rotulo", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
            const txt = String(LT.sello), n = txt.length, a0 = -Math.PI * 0.92, a1 = Math.PI * 0.92;
            for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; c.save(); c.rotate(a); c.translate(0, -eh * 0.47); c.scale(1, 1); c.fillText(txt[i], 0, 0); c.restore(); }
            c.restore();
            if (SH) SH(c, ex, ey + eh * 0.15, eh * 0.7);   // (el escudo, centrado: shield(lienzo, centro, arriba, alto))
          } else if (SH) SH(c, ex, LT.arco ? ey + eh * 0.42 : ey, LT.arco ? eh * 0.78 : eh);
          else if (LT.emblema) emblemaTinta(c, ex, ey + eh * 0.04, eh * 0.9);   // (sin escudo dibujado: el emblema de una tinta)
          c.textAlign = 'center'; c.textBaseline = 'middle';
          if (LT.arcoBajo) {   // (el nombre pequeño, en arco por debajo del escudo, como «CABANILLAS» en su pared)
            const txt = String(nombre || ''), fsA = h * (LT.arcoBajo === true ? 0.1 : LT.arcoBajo), R0 = eh * (LT.arcoRadio ?? 0.74), cy0 = ey + eh * (LT.arcoCentro ?? 0.5), A1 = Math.PI * (LT.arcoAng ?? 0.26); c.font = font(fsA, '900'); c.fillStyle = LT.color || '#fbf8f0';
            for (let i = 0; i < txt.length; i++) { const a = -A1 + 2 * A1 * (txt.length > 1 ? i / (txt.length - 1) : 0.5); c.save(); c.translate(ex + Math.sin(a) * R0, cy0 + Math.cos(a) * R0); c.rotate(-a); c.scale(SX, 1); c.fillText(txt[i], 0, 0); c.restore(); }
            return; }
          if (LT.arco) {   // (el nombre en arco por encima del escudo y lo demás debajo, como «ANTXITONEA» en el trinquete de Elizondo)
            const txt = String(nombre || ''), fsA = h * 0.13, R0 = eh * 0.72, cy0 = ey + eh * 0.78, a0 = -Math.PI * 0.34, a1 = Math.PI * 0.34; c.font = font(fsA, '900'); c.fillStyle = LT.color || '#fbf8f0';
            for (let i = 0; i < txt.length; i++) { const a = a0 + (a1 - a0) * (txt.length > 1 ? i / (txt.length - 1) : 0.5); c.save(); c.translate(ex + Math.sin(a) * R0, cy0 - Math.cos(a) * R0); c.rotate(a); c.scale(SX, 1); c.fillText(txt[i], 0, 0); c.restore(); }
            if (opts.wallSub) { c.font = font(h * 0.085, '900'); c.save(); c.translate(w / 2, h * 0.8); c.scale(SX, 1); c.fillText(opts.wallSub, 0, 0); c.restore(); }
            if (LT.pie) { c.font = font(h * 0.07, '900'); c.save(); c.translate(w / 2, h * 0.9); c.scale(SX, 1); c.fillText(LT.pie, 0, 0); c.restore(); }
            return; }
          const fs0 = h * (LT.letra ?? 0.2), yN = h * (LT.nombreY ?? 0.79); c.font = font(fs0, '900'); const tw = c.measureText(nombre || '').width * SX, fs = tw > w * 0.94 ? fs0 * w * 0.94 / tw : fs0;
          c.font = font(fs, '900'); c.save(); c.translate(w / 2, 0); c.scale(SX, 1);   // (SX: lo que se estrecha su letra)
          c.fillStyle = 'rgba(0,0,0,.2)'; c.fillText(nombre || '', fs * 0.03, yN + fs * 0.04);
          c.fillStyle = LT.color || '#fbf8f0'; c.fillText(nombre || '', 0, yN);
          if (opts.wallSub) { c.font = font(fs * 0.42, '700'); c.fillText(opts.wallSub, 0, h * 0.94); }
          c.restore();
          c.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.45})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); }
          c.globalCompositeOperation = 'source-over';
          return;
        }
        const sw = SH ? h * 0.95 : 0, max = w * 0.94 - sw;
        // (LT.dos: las dos líneas, igual de grandes, como «Ayuntamiento de / Petilla de Aragón»; LT.pie: lo de debajo del escudo, su «2020»)
        const lines = (LT.dos ? [[nombre, h * 0.33, h * 0.3, '900'], [opts.wallSub, h * 0.69, h * 0.3, '900']] : [[nombre, h * 0.4, h * 0.36, '900'], [opts.wallSub, h * 0.76, h * 0.17, '700']]).filter(l => l[0]).map(([text, y, size, weight]) => {
          c.font = font(size, weight); const tw = c.measureText(text).width, fs = tw > max ? size * max / tw : size;
          c.font = font(fs, weight); return { text, y, fs, weight, tw: c.measureText(text).width }; });
        const textW = Math.max(0, ...lines.map(l => l.tw)), x0 = (w - sw - textW) / 2, tc = x0 + sw + textW / 2;
        if (SH) SH(c, x0 + h * 0.44, h * 0.03, h * (LT.pie ? 0.74 : 0.94));
        c.textAlign = 'center'; c.textBaseline = 'middle';
        if (LT.pie && SH) { c.font = font(h * 0.17, '900'); c.fillStyle = LT.color || '#fbf8f0'; c.fillText(LT.pie, x0 + h * 0.44, h * 0.89); }
        for (const l of lines) { c.font = font(l.fs, l.weight); c.save(); c.translate(LT.dos ? x0 + sw : tc, 0); c.scale(SX, 1); c.textAlign = LT.dos ? 'left' : 'center';
          c.fillStyle = 'rgba(0,0,0,.22)'; c.fillText(l.text, l.fs * 0.04, l.y + l.fs * 0.05);
          c.fillStyle = LT.color || '#fbf8f0'; c.fillText(l.text, 0, l.y); c.restore(); }
        const tx = x0;
        // pintura algo gastada, como las marcas de los cuadros
        c.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${0.3 + Math.random() * 0.5})`; c.fillRect(tx + Math.random() * (w - 2 * tx), Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); }
        c.globalCompositeOperation = 'source-over';
      });
      const x = -W / 2 + 0.014, z0 = dz + DW / 2, z1 = dz - DW / 2, y0 = dy - DH / 2, y1 = dy + DH / 2;
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([x, y0, z0, x, y0, z1, x, y1, z1, x, y0, z0, x, y1, z1, x, y1, z0], 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      const sign = new T.Mesh(geo, M({ map: nameTex, alphaTest: 0.35, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      sign.receiveShadow = true; sign.name = 'nombre'; g.add(sign);
    }
    // caras exteriores (la trasera de la pared izquierda da a la calle y se ve desde el pueblo): revocadas con el color del
    // pueblo (y no del verde de la cancha), con grano, juntas horizontales del encofrado, churretes y humedad al pie
    const outerTex = canvasTex(T, 1024, 512, (c, w, h) => {
      if (th.brick) { bricks(c, w, h, EXT, C.LEFT_H, '#a85c3e'); weather(c, w, h, C.LEFT_H, EXT); return; }
      c.fillStyle = FUERA; c.fillRect(0, 0, w, h); grain(c, w, h, 12000, 0.07); grain(c, w, h, 4000, 0.05, false);
      weather(c, w, h, C.LEFT_H, EXT);
      c.strokeStyle = 'rgba(0,0,0,.13)'; c.lineWidth = 2;
      for (let k = 1; k * 1.3 < C.LEFT_H; k++) { const y = h - k * 1.3 / C.LEFT_H * h; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.08)'; for (let k = 1; k * 1.3 < C.LEFT_H; k++) { const y = h - k * 1.3 / C.LEFT_H * h + 2; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    });
    outerTex.wrapS = outerTex.wrapT = T.RepeatWrapping;
    const outer = () => M({ map: outerTex });
    const leftMat = ponRelieve(T, M({ map: leftTex }), 'pintura', EXT, C.LEFT_H, 0.9);
    // (las rayas de la pared, en su sombreador: la de cada cuadro con su disco y la de arriba, la que marca lo que es malo. La
    // de arriba era una tira aparte, a 8 mm de la pared: de lejos la tarjeta no distinguía cuál de las dos iba delante y
    // parpadeaba; vista de lado, se quedaba en menos de un píxel y se cortaba. Ahora va pintada en la pared, pegada por
    // arriba al colchón de la chapa y, de lejos, crece hacia abajo hasta dos píxeles y medio. En el trinquete, una sola línea
    // amarilla fina, como en las fotos del de Elizondo, sin los cuadros. La cara +x de la caja: su u va de +z a −z)
    // (numeros: el color de los postes y de los números de la pared, si no es el de las rayas: los amarillos del Ogueta)
    rayasCara(T, leftMat, { uv: `vec2(${f4(EXT)} * (1.0 - uv.x), uv.y * ${f4(C.LEFT_H)})`, line: () => th.numeros || th.line, mark: () => TRQ ? (th.marco || th.line) : (th.rayaIzq || th.mark), cuerpo: TRQ ? `
  ${lineaTQ('p.x')}` : `
  float k = floor(p.x / ${f4(C.CUADRO)} + 0.5), dz = p.x - k * ${f4(C.CUADRO)};
  float hay = step(0.5, k) * step(k, ${f4(nK + 0.5)});
  float dr = length(vec2(dz, p.y - ${f4(YD0)})) - ${f4(RD)}, wr = max(fwidth(dr), 1e-5);${PO ? `
${glslPoste(PO, K4, K7, nK, C.CUADRO)}` : NS === 'poste' ? `
  a = hay * rayaP(dz, 0.025, wx) * (1.0 - smoothstep(${f4(YR)} - wy, ${f4(YR)} + wy, p.y)) * smoothstep(0.02, 0.06, p.y);${MEDIOS}` : PD ? `
  a = hay * rayaP(dz, 0.025, wx) * (1.0 - smoothstep(${f4(YR)} - wy, ${f4(YR)} + wy, p.y)) * smoothstep(0.02, 0.06, p.y);${MEDIOS}
  f = hay * (1.0 - smoothstep(-wr, wr, dr));` : NS === 'rojo' ? `
  f = hay * (1.0 - smoothstep(-wr, wr, dr));
  a = hay * max(rayaP(dz, 0.022, wx) * (1.0 - smoothstep(${f4(YR)} - wy, ${f4(YR)} + wy, p.y)), rayaP(dr + 0.015, 0.016, wr));` : NS === 'placa' ? `
  float ax = abs(dz), dp = max(max(ax - 0.12, p.y - 1.2), (0.32 - (0.12 - ax) * 1.6) - p.y), wp = max(fwidth(dp), 1e-5);
  f = hay * (1.0 - smoothstep(-wp, wp, dp));` : `
  a = hay * max(rayaP(dz, ${REAL ? '0.025' : '0.03'}, wx) * (1.0 - smoothstep(${f4(YR)} - wy, ${f4(YR)} + wy, p.y)), rayaP(dr, ${REAL ? '0.015' : '0.02'}, wr));`}
  r = franja(p.y, ${f4(C.LEFT_LINE + 0.03)}, 0.12, wy, -1.0);`, fill: () => PO ? PO.saqueColor || PO.fondo || th.numeros || th.line : NS === 'rojo' ? '#f4f2ec' : NS === 'placa' || PD ? (th.numeros || '#e2c54a') : null });
    const left = new T.Mesh(new T.BoxGeometry(0.6, C.LEFT_H, EXT), [leftMat, outer(), outer(), outer(), outer(), outer()]);
    // la cara +x (hacia la cancha) lleva la textura; en BoxGeometry su u va de +z a −z
    left.position.set(-W / 2 - 0.3, C.LEFT_H / 2, EXT / 2); left.castShadow = true; left.receiveShadow = true; left.name = 'pared-izquierda'; g.add(left);
    // (la raya de arriba de la pared izquierda, por encima de la cual la pelota es mala, va en el sombreador de la pared:
    // rayasCara, arriba. En el trinquete, sin la chapa de encima)
    { // (encima de la raya, la chapa de arriba de la pared izquierda con su colchón, como la del frontis)
      const mA = M({ color: () => th.marcoIzq || th.chapaAlta || th.marco || th.chapa, metalness: altaMetal ? 0.3 : 0, roughness: 0.48 }), hL = C.LEFT_H - C.LEFT_LINE - 0.02;   // (marcoIzq: si la de la pared izquierda es de otro color, como la azul clara del Erminea)
      const chL = new T.Mesh(new T.BoxGeometry(0.05, hL, EXT), mA); chL.position.set(-W / 2 + 0.025, C.LEFT_LINE + 0.02 + hL / 2, EXT / 2); chL.receiveShadow = true; chL.name = 'chapa-izquierda'; if (!TRQ) g.add(chL);
      const coL = new T.Mesh(new T.BoxGeometry(0.11, 0.06, EXT), mA); coL.position.set(-W / 2 + 0.055, C.LEFT_LINE + 0.05, EXT / 2); coL.castShadow = true; if (!TRQ) g.add(coL); }
    for (const o of g.children.slice(nIzq0)) { if (PLZ) o.visible = false; else if (TRQ) o.position.x -= TRINQ.FONDO; }
    // la plaza libre: a la izquierda, plaza (losas del color de la contracancha) con la raya del lado, que es la que manda
    if (PLZ) {
      const pt = canvasTex(T, 128, 1024, (c, w, h) => { c.fillStyle = th.contra; c.fillRect(0, 0, w, h); grain(c, w, h, 3000, 0.07); grain(c, w, h, 1200, 0.05, false); });   // (sin raya propia: su límite lo pinta la cancha, con las demás)
      const pl = new T.Mesh(new T.PlaneGeometry(3.2, EXT), M({ map: pt, roughness: 0.93 })); pl.rotation.x = -Math.PI / 2; pl.position.set(-W / 2 - 1.6, 0.001, EXT / 2); pl.receiveShadow = true; pl.name = 'plaza-izquierda'; g.add(pl);
    }

    // --- el rebote (la pared del fondo) y las gradas de la contracancha
    // el rebote cierra la cancha por detrás, tan alto como la pared izquierda (solo detrás de la cancha: se entra por la
    // contracancha). En el Labrit, el muro bajo con la grada en herradura detrás. Cuando la cámara queda detrás de él,
    // se ve a través, como en los dibujos de las partes del frontón
    // (en un mítico con grada detrás del rebote, sala.rebote: el rebote, más bajo y de su color, con sus puertas, como el azul
    // del Atano III con la salida y la cristalera; encima, la grada del fondo: miticoSala)
    const RB = HALL ? MIT?.rebote : null, RH = this.reboteH = opts.labrit || BJ ? 2.2 : TRQ ? (opts.arqX?.altoSala || TQ_H) : HALL ? (RB?.alto || this.hallH) : C.LEFT_H;
    const rebTex = canvasTex(T, 1024, 512, (c, w, h) => {
      if (RB && !OB) {   // (u = 0 al lado de la contracancha, como lo ve quien mira al fondo desde la cancha)
        const kx = w / (W + 0.6), ky = h / RH, X = (m) => m * kx, Y = (m) => h - m * ky;
        c.fillStyle = RB.color || th.wall; c.fillRect(0, 0, w, h); grain(c, w, h, 6000, 0.04);
        if (RB.puertas) {
          // la cristalera oscura del lado de la pared izquierda, con sus montantes, y la puerta de salida con su letrero
          c.fillStyle = '#1d232b'; c.fillRect(X(4.6), Y(3.3), X(5.6), X(3.0)); c.fillStyle = 'rgba(120,150,180,.18)'; for (let x = 4.6; x < 10.2; x += 1.4) c.fillRect(X(x), Y(3.3), X(0.06), 3.0 * ky);
          c.fillStyle = '#c9ccd0'; c.fillRect(X(4.6), Y(0.3), X(5.6), 0.06 * ky);
          c.fillStyle = '#20457f'; c.fillRect(X(2.2), Y(2.4), X(1.6), 2.4 * ky); c.fillStyle = '#9fb3cc'; c.fillRect(X(2.98), Y(2.4), X(0.04), 2.4 * ky);   // (la puerta, de dos hojas)
          c.fillStyle = '#f2f2f0'; c.fillRect(X(2.0), Y(3.05), X(2.0), 0.45 * ky); c.fillStyle = '#1d4f9e'; c.font = `700 ${0.24 * ky}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('IRTEERA - SALIDA', X(3.0), Y(2.83));
          c.fillStyle = '#1f9d55'; c.fillRect(X(3.55), Y(3.75), X(0.5), 0.25 * ky);   // (la luz verde de salida)
        }
        return;
      }
      if (th.brick) bricks(c, w, h, W + 0.6, RH, '#a85c3e');
      else { c.fillStyle = th.wall; c.fillRect(0, 0, w, h); grain(c, w, h, 9000, 0.06); grain(c, w, h, 3000, 0.05, false); }
      weather(c, w, h, RH, W + 0.6, DRY, th.juntas ?? !th.calibrado);
      if (!th.brick) paredVivida(c, w, h, W + 0.6, RH, { dry: DRY, base: th.wall || '#808080', semilla: 17 + (opts.wallName || '').length, chorreo: th.calibrado ? 0.6 : 1 });
    });
    let rebIn = ponRelieve(T, M({ map: rebTex }), 'pintura', W + 0.6, RH, 0.8), rebOut = M({ map: outerTex }), rebCap = M({ color: () => th.cap, roughness: 0.8 });
    // (el de cristal, como el del Bizkaia, con el público sentado detrás: se ve a través)
    if (RB?.cristal) { const vid = () => { const m = M({ color: '#d6ebf4', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false }); return m; }; rebIn = vid(); rebOut = vid(); rebCap = M({ color: '#9aa3ab', roughness: 0.4, metalness: 0.5 }); }
    const back = new T.Mesh(new T.BoxGeometry(W + 0.6, RH, 0.4), [rebOut, rebOut, rebCap, rebOut, rebOut, rebIn]);
    back.position.set(-0.3, RH / 2, EXT + 0.2); back.castShadow = true; back.receiveShadow = true; back.name = 'rebote'; g.add(back);
    this.rebMeshes = [back];
    if (!opts.labrit && !HALL) { const capR = new T.Mesh(new T.BoxGeometry(W + 0.9, 0.2, 0.85), rebCap); capR.position.set(-0.3, RH + 0.1, EXT + 0.2); capR.castShadow = true; g.add(capR); this.rebMeshes.push(capR); }
    this.contra = CONTRA;
    // (LA PARED ESTÁ ENTERA O NO ESTÁ —29 dic 2026; el autor: «Cada vez que la cámara pasa por la pared de rebote, parpadea, se transparenta»—. Antes se iba y volvía poco
    // a poco, volviéndose transparente, y la cámara de juego, a 12,5 m de tu pelotari, está encima de ella desde el cuadro 6: 65 veces en cuatro minutos. En cada corte de
    // plano, sobre todo en cada saque, se veía a medias: un velo sobre toda la imagen o, en el primer plano del rival, el paisaje a través de ella. Ahora se decide en cada
    // imagen por dónde está la cámara, detrasDelRebote, y lo que se queda siempre, sin quitar ni poner nada, es su sombra —rebote-sombra: no se pinta, solo la da— y su
    // pie, un bordillo dentro de la pared: desde detrás dice dónde está. Lo vigila tools/prueba-pared.mjs)
    if (PLZ) { for (const o of this.rebMeshes) o.visible = false; this.rebMeshes = []; }   // (la plaza libre no tiene rebote: lo largo, a la plaza)
    else {
      for (const o of this.rebMeshes) o.castShadow = false;
      const som = new T.Mesh(new T.BoxGeometry(W + 0.6, RH, 0.4), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); som.position.copy(back.position); som.castShadow = !RB?.cristal; som.name = 'rebote-sombra'; g.add(som);
      const pie = new T.Mesh(new T.BoxGeometry(W + 0.56, 0.16, 0.34), M({ color: () => RB?.cristal ? '#9aa3ab' : th.wall || '#808080', roughness: 0.9 })); pie.position.set(-0.3, 0.08, EXT + 0.2); pie.receiveShadow = true; pie.name = 'rebote-pie'; g.add(pie); }
    // (los escalones de la grada, de hormigón con su grano, poros y las juntas del encofrado: lisos parecían de cartón. El
    // lienzo es una losa de 2 × 2 m que se repite; las uv de cada cara, en metros)
    const standTex = (!opts.labrit && !HALL && !NOGRADA) ? canvasTex(T, 256, 256, (c, w, h) => {
      c.fillStyle = '#ece8e1'; c.fillRect(0, 0, w, h); grain(c, w, h, 4000, 0.035); grain(c, w, h, 1500, 0.03, false);
      c.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < 40; k++) { const r = 0.6 + Math.random() * 1.1; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, r, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1.5; for (const x of [1, w / 2]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
    }, [1, 1]) : null;
    const enMetros = (geo, wx, hy, dz) => { const uv = geo.attributes.uv, n = geo.attributes.normal; for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), su = ax > 0.5 ? dz : wx, sv = ay > 0.5 ? dz : hy; uv.setXY(i, uv.getX(i) * su / 2, uv.getY(i) * sv / 2); } return geo; };
    if (!opts.labrit && !HALL && !NOGRADA) for (let i = 0; i < FILAS; i++) {
      const st = new T.Mesh(enMetros(new T.BoxGeometry(1.1, 0.42 * (i + 1), L * 0.78), 1.1, 0.42 * (i + 1), L * 0.78), M({ color: th.stands, map: standTex, roughness: 0.9 }));
      st.position.set(W / 2 + CONTRA + 0.55 + i * 1.1, 0.21 * (i + 1), L * 0.52); st.castShadow = true; st.receiveShadow = true; g.add(st);
    }
    // un banco corrido de tablas de madera en cada escalón (como en las gradas de los frontones de pueblo) y los sitios del
    // público: sentado en el banco, con los pies en su mismo escalón, delante del banco, como en una silla. El sitio va en la
    // forma de las butacas del Labrit (fronton.js lo adelanta 8 cm y pone los pies en el escalón).
    // (EL BANCO, HACIA EL FONDO DE SU ESCALÓN Y LOS PIES EN ÉL (19 de noviembre de 2026; el autor: «no solo en el Labrit, sobre todo en
    // los pueblos, en las bancadas de los pueblos. Y que las piernas tampoco sobresalgan de muretes»): con su pie metido hacia atrás para
    // que las piernas queden por delante, y crowdAnim pone a cada uno con el culo justo encima. Al borde del escalón, los muslos salían
    // por la cara)
    const OBRA_B = OB && OB.asiento === 0, SILLAS = OB?.asiento === 2 && !HALL, benchM = OBRA_B ? M({ color: th.stands, map: standTex, roughness: 0.92 }) : M({ color: '#8a5a34', roughness: 0.7 }), banco = [], sillas = [];   // (en el de tu pueblo, el banco de cemento o las butacas)
    this.standSpots = [];
    if (!opts.labrit && !HALL && !NOGRADA) for (let i = 0; i < FILAS; i++) {
      const xe = W / 2 + CONTRA + i * 1.1, y = 0.42 * (i + 1);   // (el borde del escalón, del lado de la cancha, y su altura)
      if (SILLAS) { for (let z = L * 0.52 - L * 0.37; z < L * 0.52 + L * 0.37; z += 0.56) { sillas.push([xe + 0.66, y, z, i]); this.standSpots.push([xe + 0.66, y + ASIENTO, z, -Math.PI / 2]); } continue; }
      if (OBRA_B) banco.push({ w: 0.44, h: ASIENTO, d: L * 0.76, x: xe + 0.64, y: y + ASIENTO / 2, z: L * 0.52 });
      else banco.push({ w: 0.42, h: 0.05, d: L * 0.76, x: xe + 0.62, y: y + ASIENTO - 0.025, z: L * 0.52 },   // (la tabla del asiento, de xe + 0,41 a xe + 0,83)
        { w: 0.24, h: ASIENTO - 0.05, d: L * 0.76, x: xe + 0.7, y: y + (ASIENTO - 0.05) / 2, z: L * 0.52 });   // (su pie, metido 17 cm: las pantorrillas, por delante)
      for (let z = L * 0.52 - L * 0.37; z < L * 0.52 + L * 0.37; z += 0.58) this.standSpots.push([xe + 0.66, y + ASIENTO, z + (Math.random() - 0.5) * 0.12, -Math.PI / 2]);
    }
    // (de pie: tres filas al tresbolillo a la derecha de la cancha y, en la plaza libre, dos a la izquierda, sin meterse en lo que haya: ver el filtro de abajo.
    // publico, el de su modelo: { x, y, desde, hasta, filas, izq }; detrás de un murete, solo donde el muro se acaba, si no están en alto)
    if (PIE) { const Pb = opts.publico || {}, mur = (opts.adornos || []).find(a => a.tipo === 'murete'), z1 = Pb.hasta ?? EXT - 0.8, z0 = Pb.desde ?? (mur && !Pb.y ? Math.min(EXT, mur.largo || 26) + 0.7 : 1.4), y = Pb.y || 0;
      // (sin formar: la fila ondula, hay corros más apretados y algún hueco, como la gente que se para a mirar; «que no sea tan ordenado todo, porque no se asemeja a la realidad»)
      const fila = (x, a, b, k, ry, en = this.standSpots) => { const s = ry < 0 ? 1 : -1; for (let z = a + (k % 2) * 0.31; z < b; z += 0.6 + 0.09 * (1 + Math.sin(z * 1.9 + k * 2.1))) { if (Math.random() < 0.07) continue; en.push([x + s * (0.2 + 0.2 * Math.sin(z * 0.62 + 0.4) + 0.06 * Math.sin(z * 1.7)) + (Math.random() - 0.5) * 0.14, y, z + (Math.random() - 0.5) * 0.12, ry]); } };
      for (let k = 0; k < (Pb.filas ?? 3); k++) fila(W / 2 + CONTRA + (Pb.x ?? 0.5) + k * 0.64, z0, z1, k, -Math.PI / 2);
      if (PLZ && Pb.izq !== false) for (let k = 0; k < 2; k++) fila(-W / 2 - (Pb.izq || 3.9) - k * 0.64, Pb.izqDesde ?? 4, Pb.izqHasta ?? 27, k, Math.PI / 2);
      // (y una fila más por detrás, vacía al empezar: la de la gente que va llegando andando desde el pueblo. actors/genteLlega.js)
      this.sitiosLlegan = []; fila(W / 2 + CONTRA + (Pb.x ?? 0.5) + (Pb.filas ?? 3) * 0.64 + 0.1, z0, z1, 3, -Math.PI / 2, this.sitiosLlegan);
      if (PLZ && Pb.izq !== false) fila(-W / 2 - (Pb.izq || 3.9) - 2 * 0.64 - 0.1, Pb.izqDesde ?? 4, Pb.izqHasta ?? 27, 2, Math.PI / 2, this.sitiosLlegan);
      this.dePie = true; }
    if (sillas.length) this.butacas(T, M, sillas, ASIENTO, () => th.seat);
    if (banco.length) { const b = new T.Mesh(boxesGeo(T, banco), benchM); b.castShadow = true; b.receiveShadow = true; b.name = 'bancos'; g.add(b); }
    // (y su barandilla, como en las gradas de los pueblos: la de arriba del todo, a lo largo, con sus dos tubos, y la de cada
    // cabo, bajando escalón a escalón; de tubo de hierro pintado de verde. 6 dic 2026, el autor: «seguir añadiendo detalles»)
    if (!opts.labrit && !HALL && !NOGRADA) {
      const x0 = W / 2 + CONTRA, xr = x0 + GRADA_W - 0.05, z0 = L * 0.52 - L * 0.39 + 0.04, z1 = L * 0.52 + L * 0.39 - 0.04, yb = 0.42 * FILAS, tubo = [];
      tubo.push({ w: 0.06, h: 0.06, d: z1 - z0, x: xr, y: yb + 1.0, z: (z0 + z1) / 2 }, { w: 0.04, h: 0.04, d: z1 - z0, x: xr, y: yb + 0.52, z: (z0 + z1) / 2 });
      for (let n = Math.max(2, Math.round((z1 - z0) / 1.7)), k = 0; k <= n; k++) tubo.push({ w: 0.05, h: 1.0, d: 0.05, x: xr, y: yb + 0.5, z: z0 + (z1 - z0) * k / n });
      for (const z of [z0, z1]) for (let i = 0; i < FILAS; i++) { const y = 0.42 * (i + 1);
        tubo.push({ w: 1.1, h: 0.05, d: 0.05, x: x0 + 0.55 + i * 1.1, y: y + 0.95, z }, { w: 0.05, h: 0.95, d: 0.05, x: x0 + 0.12 + i * 1.1, y: y + 0.475, z }); }
      const rail = new T.Mesh(boxesGeo(T, tubo), M({ color: '#2f5a3e', roughness: 0.45, metalness: 0.45 })); rail.name = 'grada-barandilla'; rail.castShadow = true; g.add(rail);
    }
    if (!opts.labrit && !HALL && !NOGRADA) { this.seated = true; this.sitAdelante = 0.08; this.asiento = ASIENTO; }   // (en la calle, de pie en la acera y en los balcones)
    this.extent = EST ? entornoExtent(EST, CONTRA, GRADA_W) : { x0: -W / 2 - 0.6, x1: W / 2 + CONTRA + GRADA_W, z0: -0.8, z1: EXT + 0.4 };
    if (EST && EST !== 'plaza') this.platform = { x0: -W / 2 - 0.6, x1: W / 2 + CONTRA + (CALLE ? 1.5 : 0), z0: -0.8, z1: EXT + 0.4 };   // (se anda por la cancha, no por los edificios)
    this.entry = { x: W / 2 + CONTRA / 2, z: EXT - 0.6 };   // por donde se entra a la cancha (esquina de la contracancha)
    // cajas de colisión (locales): frontis, pared izquierda, fondo, gradas
    this.boxes = [
      { x: -0.3, z: -0.4, w: W + 0.6, d: 0.8 },
      { x: -W / 2 - 0.3, z: EXT / 2, w: 0.6, d: EXT },
      { x: -0.3, z: EXT + 0.2, w: W + 0.6, d: 0.4 },
      { x: W / 2 + CONTRA + GRADA_W / 2, z: L * 0.52, w: GRADA_W, d: L * 0.78, grada: 0.42 * FILAS },
    ];
    if (CALLE) this.boxes.pop();   // (sin grada)
    if (PIE) this.boxes[3] = { x: W / 2 + CONTRA + GRADA_W / 2, z: EXT / 2 + 0.3, w: GRADA_W, d: EXT - 1.6, grada: 1.4 };   // (el sitio de la gente)
    if (PLZ) this.boxes = this.boxes.filter((b, i) => i !== 1 && i !== 2);   // (sin pared izquierda ni rebote)
    if (TRQ) this.boxes[1].x -= TRINQ.FONDO;
    if (this.frontisExt) this.boxes.push(this.frontisExt);
    if (OB?.vestuario && !HALL) this.boxes.push(casetaVestuarios(this, T, M, { x0: this.frontisExt ? W / 2 + CONTRA + 1.6 : XF + 0.5, nivel: OB.vestuario, teja: opts.roofCol }));
    if (EST && EST !== 'plaza') {
      // (el tejado, del color de los del pueblo: teja o pizarra)
      const roofCol = opts.roofCol || (th.roofTop === '#4b4f55' ? '#5a5e66' : '#a4553c');
      buildEntorno(EST, { T, M, g, th, CONTRA, EXT, boxes: this.boxes, spots: this.standSpots, roofCol, shield: null, seed: opts.seed || 7 });   // (el escudo, solo en la pared izquierda: la casa consistorial, sin él)
    }
    if (opts.adornos?.length && !HALL) this.adornos(T, M, th, opts.adornos, { W, CONTRA, EXT });
    // (los Frontones de verdad, con las casas del pueblo alrededor, como en sus fotos: entorno.js casas)
    // (y su lugar, pieza a pieza, como en su foto: las casas de al lado con su piedra y su teja, el monte, los árboles: lugar.js)
    // (la cubierta, si la tiene: lo que tapa, para que nada de alrededor se meta debajo ni la atraviese; obstaculos())
    this.techo = th.roof && !HALL && !opts.labrit ? { x0: -W / 2 - 1.2, x1: W / 2 + CONTRA + GRADA_W + 0.6, z0: -1.5, z1: EXT + 1.1 } : null;
    if (opts.lugar && !HALL && !TRQ) this.lugar = buildLugar(T, M, g, opts.lugar, opts.seed || 7, { obst: this.obstaculos(), campo: opts.campo || null, pintado: opts.pintado || null });
    // (nadie de pie dentro de una casa, de un muro o de un árbol del lugar)
    if (PIE) { const U = this.lugar?.userData || {}, obra = U.obra || [], sueltos = U.sueltos || []; const cont = (opts.adornos || []).flatMap(a => a.tipo === 'muros' ? [[W / 2 + CONTRA + 0.3, W / 2 + CONTRA + GRADA_W + 1.4, -1, 7.2], [-W / 2 - 5.4, -W / 2 - 3.6, -1, 7.2]] : []);
      const cabe = ([x, , z]) => !obra.some(o => Math.abs((x - o.cx) * o.ux + (z - o.cz) * o.uz) < o.hl + 0.3 && Math.abs(-(x - o.cx) * o.uz + (z - o.cz) * o.ux) < o.hw + 0.3) && !sueltos.some(q => Math.hypot(q.x - x, q.z - z) < q.r) && !cont.some(([a, b, c, d]) => x > a && x < b && z > c && z < d); this.standSpots = this.standSpots.filter(cabe); this.sitiosLlegan = this.sitiosLlegan.filter(cabe); }
    // (campo: el de alrededor, en los frontones aparte: lugar.js)
    if (opts.casas && !opts.lugar && !HALL && !TRQ) buildEntorno('casas', { T, M, g, th, CONTRA, EXT, roofCol: opts.roofCol || '#a4553c', seed: opts.seed || 7 });
    if (opts.labrit) this.buildLabrit(T, M, th, W, CONTRA, EXT, L, opts);
    if (BJ) this.betiJai(T, M, th, { W, CONTRA, EXT });
    else if (HALL) this.buildHall(T, M, th, W, CONTRA, EXT, L, opts);
    // (los reflejos del cubierto: el suelo pulido refleja los focos y el techo según desde dónde se mire; el plástico de las
    // butacas y el acero, también. El suelo que brilla, más pulido: sala.suelo.brillo o th.brillo)
    // (lo que lleva escrito cada frontón de verdad fuera de la pared izquierda, como en su foto, look.rotulos: «TOKI-EDER-1947-57»
    // encima del frontis de Ziordia…; con el mismo rotulador que los míticos)
    if (!MIT && th.rotulos) for (const Rt of th.rotulos) this.rotulo(T, M, Rt, { W, za: -0.8, zc: EXT / 2 });
    // (el sol que entra, si su foto lo enseña: salas.js solSala)
    if (th.sol) solSala(this, T, th.sol, { W, L, EXT, fw: W + CONTRA, fl: EXT, C, canvasTex });
    if (HALL && !TRQ) { const A0 = { ...(ARQ[opts.arq] || ARQ.pabellon), ...(opts.arqX || {}) }, claro = A0.techo !== 'oscuro';
      // (lo que de verdad rodea la cancha: la pared izquierda a un lado y, al otro, la pared clara de la contracancha y las
      // paredes altas; la grada, solo si es oscura y lo llena todo, como en el Navarra Arena. Con el color de las butacas,
      // el suelo de Isaba salía rosado)
      tinta(() => { const env = entornoSala(T, { techo: OB?.alto ? th.techo : claro ? (A0.techoTablas || '#e6e2da') : (A0.sobre || '#1a1b1e'), pared: th.wall, grada: this.mitico?.maqueta ? (th.seat || '#3a3d42') : (A0.claro || A0.alto || '#d8d4cc'), suelo: th.floor, techoClaro: claro }), de = this.entorno;
        if (de) { for (const m of this.materials) if (m.envMap === de) m.envMap = env; de.dispose(); } this.entorno = env; });
      const env = this.entorno;
      if (env) { const brilla = this.pulido = !!(this.mitico?.suelo?.brillo || th.brillo);
        // (en las naves claras, menos: el suelo reflejaba las paredes blancas y salía casi blanco; cuentagotas de Isaba)
        floorMat.envMap = env; floorMat.envMapIntensity = brilla ? (claro ? 0.3 : 0.75) : 0.12;
        if (brilla) { floorMat.roughness = 0.4; floorMat.metalness = 0; if (PILOTA) floorMat.normalScale.setScalar(0.04); } floorMat.needsUpdate = true;   // (pulido es liso: con el poro entero del hormigón y el brillo, de cerca parecían gotas de agua)
        { const sp = g.getObjectByName('suelo-de-pie'); if (sp) { sp.material.envMap = env; sp.material.envMapIntensity = floorMat.envMapIntensity; sp.material.roughness = floorMat.roughness; sp.material.needsUpdate = true; } }   // (la franja de la gente de pie, el mismo suelo con el mismo brillo)
        this.group.traverse(o => { if (o.name === 'asientos' || o.name === 'palcos' || o.name === 'malla-techo' || o.name === 'grada-pasamanos' || o.name === 'antepecho-acero') { const m = o.material; if (m && !m.envMap) { m.envMap = env; m.envMapIntensity = 0.6; m.needsUpdate = true; } } }); } }
    else if (th.roof) this.buildRoof(T, M, th, -W / 2 - 0.6, W / 2 + CONTRA + GRADA_W, -0.9, EXT + 0.5);
    if (!opts.labrit && !HALL && !BJ && !(OB && !OB.focos)) this.buildFloods(T, M, !!th.roof, W, CONTRA, EXT, CALLE || (PIE && !OB), PLZ || (PIE && !OB));   // (el Beti Jai, de 1894: sin focos ni red)
    if (!opts.labrit && !HALL && !BJ && !th.roof && !CALLE && !TRQ && !PIE && !opts.sinBanderitas) this.buildBanderitas(T, W, CONTRA, EXT);
    // (en la plaza libre, solo si la foto la tiene, redPlaza: la red de encima del frontis, sin la de la pared izquierda, que no hay)
    if (!opts.labrit && !HALL && !BJ && th.red && !th.roof && (!PLZ || opts.redPlaza) && opts.redX !== false) this.buildRed(T, M, W, EXT, PLZ, opts.redX && typeof opts.redX === 'object' ? opts.redX : {});
    // dónde cabe la cámara del partido (match.js, cabe): bajo la cubierta, sin llegar a su estructura (más arriba, las
    // vigas, los tirantes y la chapa quedaban delante y tapaban la imagen entera); en el cubierto, sin pasar del rebote,
    // que llega al techo; en el Labrit, sin meterse en la grada del fondo. En el pueblo, Fronton añade las casas de detrás
    this.camTecho = opts.labrit ? 11.6 : TRQ ? TQ_H - 1.2 : HALL ? this.hallH - 2 : th.roof ? C.FRONT_H : Infinity;
    this.camZMax = opts.labrit ? EXT + 3.8 : HALL ? C.REBOTE - 0.7 : Infinity;
    // (la cámara del rebote, match.js: detrás de la pared de atrás, que entonces no se pinta; en el cubierto y el trinquete
    // puede pasar al otro lado, que no hay nada; en el Labrit, hasta su grada del fondo)
    this.camZRebote = opts.labrit ? EXT + 3.8 : HALL ? C.REBOTE + 4.6 : Infinity;
    // (y allí, suelo: sin él, por la esquina de abajo de la imagen se veía el vacío, de color cielo; y la pared izquierda
    // sigue por detrás del rebote: en el móvil tumbado, que ve más a los lados, se veía el canto de la pared y, pasado
    // él, otra vez el vacío)
    if (HALL) {
      const mTras = M({ color: '#2b2a31', roughness: 0.95 });
      const tras = new T.Mesh(new T.PlaneGeometry(W + CONTRA + 30, 10), mTras); tras.rotation.x = -Math.PI / 2; tras.position.set(CONTRA / 2, -0.02, EXT + 0.4 + 5); tras.name = 'suelo-tras-rebote'; g.add(tras);
      const hT = TRQ ? (opts.arqX?.altoSala || TQ_H) : this.hallH, trasL = new T.Mesh(new T.BoxGeometry(0.6, hT, 10.6), mTras); trasL.position.set(-W / 2 - 0.33, hT / 2, EXT + 5.72);   // (detrás del rebote y tres centímetros más adentro que la pared: en el mismo plano, parpadeaban)
      trasL.name = 'pared-tras-rebote'; g.add(trasL);
    }

    // --- pelota, sombra, estela y ayudas
    const ball = this.ball = new T.Group();
    // (la pelota de verdad: cuero blanco gastado y la costura en ocho: pelota/bola.js)
    { const B = bolaMalla(T, C.BALL_R, M); this.ballMat = B.mat; ball.add(B.group); }
    g.add(ball);
    this.shadow = new T.Mesh(new T.PlaneGeometry(C.BALL_R * 6, C.BALL_R * 6), new T.MeshBasicMaterial({ color: '#030408', alphaMap: manchaSuave(T), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    this.shadow.name = 'sombra-bola'; this.shadow.renderOrder = 1; this.shadow.rotation.x = -Math.PI / 2; g.add(this.shadow);
    this.rastro = new Estela(T, C.BALL_R, '#fff6d8'); g.add(this.rastro.malla); this.estela(0.5);
    // (el polvo de los botes y la cal del frontis; en los cubiertos donde entra el sol, sus motas en el aire: polvo.js)
    { const sol = th.sol || this.mitico?.sol, dentro = HALL || opts.labrit; this.polvo = new Polvo(T, { motas: dentro && sol ? 70 : 0, caja: { x0: -W / 2 + 0.3, x1: W / 2 + 3, z0: 0.5, z1: 30, alto: 8 } }); g.add(this.polvo.malla);
      tinta(() => this.polvo.tinte(th.floor, typeof th.frontis === 'string' && th.frontis[0] === '#' ? th.frontis : th.wall || '#ffffff'));
      if (dentro && sol) { const h = hacesDeSol(T, sol, { W, CONTRA, EXT, alto: this.hallH || 12 }); if (h) g.add(h); } }
    const ring = (inner, outer, color, op) => { const m = new T.Mesh(new T.RingGeometry(inner, outer, 40), new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; g.add(m); return m; };
    this.landRing = ring(0.28, 0.42, verdeDe('#c9b2ff'), 0.9);
    this.spotRing = ring(0.55, 0.78, verdeDe('#ff2bd6'), 0.85);
    // (la zona del saque, solo un velo muy suave que se enciende en los bordes, junto a las rayas de falta y pasa: antes, un
    // rectángulo morado que no tiene ningún frontón de verdad; el autor, 29 nov 2026, quiere las maquetas como las de verdad)
    const zt = canvasTex(T, 64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, 'rgba(255,255,255,.35)'); gr.addColorStop(0.2, 'rgba(255,255,255,.12)'); gr.addColorStop(0.8, 'rgba(255,255,255,.12)'); gr.addColorStop(0.93, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = gr; c.fillRect(0, 0, w, h); });   // (sobre negro: el alphaMap lee el color, no la transparencia; con blanco transparente el velo salía entero y teñía todo el suelo del saque)
    const zone = this.serveZone = new T.Mesh(new T.PlaneGeometry(W, C.PASA - C.FALTA), new T.MeshBasicMaterial({ color: '#ffe9a8', alphaMap: zt, transparent: true, opacity: 0.28, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.set(0, 0.015, (C.FALTA + C.PASA) / 2); zone.visible = false; g.add(zone);
    if (this.tipo === 'trinquete') { zone.scale.y = (L - TRINQ.SAQUE) / (C.PASA - C.FALTA); zone.position.z = (TRINQ.SAQUE + L) / 2; }   // (en el trinquete, del 17,5 al fondo)
    const flash = this.flash = new T.Mesh(new T.RingGeometry(0.1, 0.35, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
    flash.visible = false; g.add(flash);
    // las marcas de los pelotazos en el frontis (el autor, 28 nov 2026: «los pelotazos, los puntos en el frontón, como en
    // tenis»): cada pelotazo que da en el frontis deja su punto claro, como la marca de la pelota en la tierra batida.
    // Desde el 29 de noviembre de 2026 se apaga sola en poco más de un segundo (el autor, jugando en el Navarra Arena: «las
    // marcas de la pelota se quedan en la pared del frontis; esto no puede ocurrir»); antes se quedaban todo el tanto y se
    // iban al preparar el saque siguiente (marca, marcasFuera, tick)
    { const mt = canvasTex(T, 64, 64, (c, w, h) => { const r = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.38, 'rgba(255,255,255,.9)'); r.addColorStop(0.62, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = r; c.fillRect(0, 0, w, h); }), mg = new T.PlaneGeometry(0.3, 0.3);
      this.marcas = Array.from({ length: 16 }, () => { const m = new T.Mesh(mg, new T.MeshBasicMaterial({ map: mt, color: '#fff2d2', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        m.visible = false; m.renderOrder = 2; m.name = 'marca-pelotazo'; g.add(m); this.materials?.push(m.material); return { m, t: 0, fuera: 0 }; });
      this.marcaI = 0; }
    // marca de puntería en el frontis (cortada y dejada): un aro amarillo que sube con la fuerza
    const aim = this.aimMark = new T.Mesh(new T.RingGeometry(0.2, 0.32, 28), new T.MeshBasicMaterial({ color: verdeDe('#ff7ac8'), transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide }));
    aim.add(new T.Mesh(new T.CircleGeometry(0.06, 12), aim.material)); aim.visible = false; aim.renderOrder = 3; g.add(aim);
    // golpe apuntado (con el botón mantenido): el camino previsto de la pelota (frontis, pared izquierda a dos paredes)
    // a trazos, el bote marcado en el suelo y el punto de la pared
    const pathMat = new T.LineDashedMaterial({ color: verdeDe('#ff7ac8'), dashSize: 0.35, gapSize: 0.22, transparent: true, opacity: 0.9, depthWrite: false });
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(96 * 3), 3)); pg.setDrawRange(0, 0);
    this.aimPath = new T.Line(pg, pathMat); this.aimPath.visible = false; this.aimPath.frustumCulled = false; this.aimPath.renderOrder = 3; g.add(this.aimPath);
    this.aimLand = ring(0.3, 0.46, verdeDe('#ff7ac8'), 0.95); this.aimLand.renderOrder = 3;
    this.aimLand.add(new T.Mesh(new T.CircleGeometry(0.1, 14), this.aimLand.material));
    const wd = this.aimWall = new T.Mesh(new T.RingGeometry(0.17, 0.31, 28), aim.material); wd.rotation.y = Math.PI / 2; wd.visible = false; wd.renderOrder = 3; g.add(wd);
    this.materials?.push(pathMat, aim.material, this.aimLand.material);
    // (las piezas quietas, juntas por material: caja a caja, el frontón eran más de cien llamadas de dibujo por imagen)
    juntaQuietas(g, guardadas(this, g), new Set([this.chapaMat, this.ballMat, this.floodFace].filter(Boolean)));
    this.hideBall(); if (PINTURA) { PINTURA.montando = false; PINTURA = null; }
  }
  /** Las rayas de lo que se juega. En el Cuatro y Medio, la falta en el 3, el pasa en el 5 y la del 4 y medio; si no, la falta en el 4 y el pasa en el 7, y la del 4 y medio no está: se quita y
   *  se pone, como en los frontones. limite: la de un reto (el de dejadas, la del 2). Y en la pared izquierda, en el Cuatro y Medio, su cartel: la gota verde con el borde amarillo y el «4½»,
   *  con la punta hacia donde la raya llega a la pared (pin45.js). La raya no sube por la pared ni brilla: así no se pinta en ningún frontón. */
  setCuatro(on, limite = null) {
    const T = this.THREE, C = COURT;
    if (on && !this.cuatroPin) {
      // (el cartel: del ancho de los números de los cuadros y por debajo de ellos, con la punta a 70 cm del suelo; la
      // pintura, algo viva, para que el amarillo se lea de lejos)
      const PW = 0.6, PH = PW * 384 / 224, PUNTA = 0.7, tex = canvasTex(T, 224, 384, (c, w, h) => pintaPin45(c, w, h, 1.3));
      const pm = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#474747', alphaTest: 0.5, roughness: 0.7, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      const pin = this.cuatroPin = new T.Mesh(new T.PlaneGeometry(PW, PH), pm); pin.name = 'cartel-4-y-medio';
      pin.rotation.y = Math.PI / 2; pin.position.set(-C.W / 2 + 0.016, PUNTA - PH * 14 / 192 + PH / 2, CUATRO.LIMITE); pin.receiveShadow = true;
      this.group.add(pin); this.materials?.push(pm);
    }
    if (this.cuatroPin) this.cuatroPin.visible = !!on;
    // (la zona del saque que se ilumina al sacar: entre el 3 y el 5 en el Cuatro y Medio; entre el 4 y el 7, si no)
    const trq = this.tipo === 'trinquete', z0 = on ? CUATRO.FALTA : trq ? TRINQ.SAQUE : C.FALTA, z1 = on ? CUATRO.PASA : trq ? C.L : C.PASA;   // (en el trinquete, del 17,5 al fondo)
    const R = this.rayas; R.uFalta.value = z0; R.uPasa.value = trq ? -9 : z1; R.uLimite.value = on ? CUATRO.LIMITE : limite ?? -9;
    if (this.serveZone) { this.serveZone.scale.y = (z1 - z0) / (C.PASA - C.FALTA); this.serveZone.position.z = (z0 + z1) / 2; }
    // (y los nombres FALTA y PASA de la pared, encima de las rayas que valen)
    const rf = this.group.getObjectByName('raya-falta'), rp = this.group.getObjectByName('raya-pasa');
    if (rf) rf.position.z = z0 + (rf.userData.dz ?? this.labDZ ?? 0); if (rp) rp.position.z = z1 + (rp.userData.dz ?? this.labDZ ?? 0);
  }
  // ---------- frontón Labrit (Iruña, 1952): donde se juegan las finales ----------
  // Lo que cuentan las fuentes (Ayuntamiento de Pamplona, Federación Navarra de Pelota, Noticias de Navarra): frontón
  // corto cubierto de 36 × 13 m, con las gradas en tres alturas «prácticamente encima del pavimento» (de ahí lo de
  // «la Bombonera»), cubierta de chapa con una franja translúcida, fachada de ladrillo con tres torreones de teja,
  // junto a las murallas y al baluarte de Labrit. Las paredes, verdes. Es una recreación para el juego: el aforo, las
  // alturas y los colores exactos se han simplificado.
  buildLabrit(T, M, th, W, CONTRA, EXT, L, opts = {}) {
    const C = COURT, g = this.group, HW = 13.6, inTown = !!opts.inTown, D = inTown ? 9 : 0;   // (en Iruña, en la ciudad: con zócalo hasta el terreno)
    const cream = M({ color: '#e9e2d2', roughness: 0.9 }), white = M({ color: '#f1efe9', roughness: 0.92 }), alto = M({ color: PILOTA ? th.wall : '#e4d9c3', roughness: 0.92 });   // (por encima de la cancha, crema: el verde, solo en la cancha; en Herri Pilota, el mismo verde hasta el techo, como en sus fotos)
    const rail = M({ color: '#cf9a5c', roughness: 0.55 });
    const steel = M({ color: '#4a5056', roughness: 0.5, metalness: 0.4 }), grey = M({ color: '#9a978f', roughness: 0.9 });
    const box = (w, h, d, mat, x, y, z, ry = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
    this.standSpots = [];
    // --- la planta de las gradas: a lo largo de la contracancha y, con una curva, por el fondo (en herradura)
    const xr = W / 2 + CONTRA, zf = EXT + 0.3, R = 4.5, path = [[xr, 2.2], [xr, zf - R]];
    for (let k = 1; k <= 5; k++) { const a = k / 5 * Math.PI / 2; path.push([xr - R + R * Math.cos(a), zf - R + R * Math.sin(a)]); }
    path.push([-W / 2 - 0.3, zf]);
    // recorre la planta desplazada «off» metros hacia fuera: tramos con su centro, largo, giro y la normal hacia fuera
    const segs = (off) => { const out = []; for (let i = 0; i < path.length - 1; i++) { const [x0, z0] = path[i], [x1, z1] = path[i + 1], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), nx = dz / l, nz = -dx / l;
      out.push({ x: (x0 + x1) / 2 + nx * off, z: (z0 + z1) / 2 + nz * off, l: l + off * (i > 0 && i < path.length - 2 ? 0.32 : 0.16) + 0.05, ry: Math.atan2(dx, dz), nx, nz }); } return out; };
    // fila: escalón, asiento de madera y respaldo, y los sitios del público mirando a la cancha
    // butacas de madera, una a una, como las del Labrit: concha de tablero curvado color miel (asiento y respaldo),
    // reposabrazos de madera y pie de hierro; abajo, claras; en los anfiteatros, algo más oscuras
    const seatsLo = [], seatsHi = [];
    // (crowdAnim.js pone a cada figura con el culo justo encima del asiento; el autor, 19 de noviembre de 2026: «los aficionados no están
    // sentados encima de las butacas… es como si estuvieran traspasando la butaca». BA: la butaca está dibujada con el asiento a 46 cm)
    const BA = ASIENTO - 0.4625;
    // (los huecos de las dos tarimas de la tele en la grada baja: ni butacas ni público; ver más abajo)
    const tvA = { x: xr + 7.2, z: 16 }, tvB = { x: -2.6, z: zf + 7.2 };
    const hueco = (x, z) => (Math.abs(x - tvA.x) < 1.05 && Math.abs(z - tvA.z) < 1.5) || (Math.abs(x - tvB.x) < 1.5 && Math.abs(z - tvB.z) < 1.05);
    const row = (off, y, seats = true, step = 0.8, hi = false) => { for (const s of segs(off)) {
      box(s.l, y, step, grey, s.x + s.nx * step / 2, y / 2, s.z + s.nz * step / 2, s.ry + Math.PI / 2);
      box(s.l, 0.04, 0.05, cream, s.x + s.nx * 0.02, y + 0.02, s.z + s.nz * 0.02, s.ry + Math.PI / 2);   // el canto del escalón
      if (!seats) continue;
      const n = Math.floor(s.l / 0.54), fy = Math.atan2(-s.nx, -s.nz), dx = Math.sin(s.ry), dz = Math.cos(s.ry);
      // (la butaca, al fondo de su escalón, a 0,53 m del borde: las rodillas y los pies del sentado caben delante, en el
      // mismo escalón. Antes iba en medio y las piernas de la primera fila atravesaban el antepecho)
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5, x = s.x + dx * t * s.l + s.nx * 0.53, z = s.z + dz * t * s.l + s.nz * 0.53;
        if (!hi && hueco(x, z)) continue;
        (hi ? seatsHi : seatsLo).push([x, y, z, fy]);
        this.standSpots.push([x, y + ASIENTO, z, fy]); } } };   // (todas las butacas: en la final, lleno; a la altura del asiento)
    // grada baja: el antepecho de madera junto a la contracancha y diez filas de butacas de madera
    // (el antepecho, forrado de tablas verticales de madera barnizada, como la tarima)
    const panelTex = canvasTex(T, 512, 128, (c, w, h) => { const n = 16, bw = w / n; for (let i = 0; i < n; i++) { const t = 0.86 + Math.random() * 0.2; c.fillStyle = `rgb(${Math.round(214 * t)},${Math.round(152 * t)},${Math.round(88 * t)})`; c.fillRect(i * bw + 1, 0, bw - 2, h);
      c.strokeStyle = 'rgba(110,62,22,.18)'; c.lineWidth = 1; for (let k = 0; k < 2; k++) { const gx = i * bw + 3 + Math.random() * (bw - 6); c.beginPath(); c.moveTo(gx, 0); c.bezierCurveTo(gx + 2, h * 0.3, gx - 2, h * 0.7, gx, h); c.stroke(); } } }, [3, 1]);
    const panel = M({ map: panelTex, roughness: 0.45 });
    for (const s of segs(0.15)) { box(s.l, 1.05, 0.22, panel, s.x, 0.52, s.z, s.ry + Math.PI / 2); box(s.l, 0.1, 0.34, rail, s.x, 1.1, s.z, s.ry + Math.PI / 2); }
    for (let r = 0; r < 10; r++) row(0.5 + r * 0.8, 0.3 + r * 0.36);
    // dos anfiteatros volados, curvos, de hormigón claro con su barandilla de madera, sobre pilares
    const balc = (off0, y0, rows) => {
      for (const s of segs(off0)) { box(s.l, 1.0, 0.24, cream, s.x, y0 + 0.5, s.z, s.ry + Math.PI / 2); box(s.l, 0.12, 0.36, rail, s.x, y0 + 1.05, s.z, s.ry + Math.PI / 2);
        box(s.l, 0.55, rows * 0.8 + 0.4, cream, s.x + s.nx * (rows * 0.4 + 0.2), y0 - 0.28, s.z + s.nz * (rows * 0.4 + 0.2), s.ry + Math.PI / 2); }   // el forjado (por debajo, el techo escalonado)
      for (let r = 0; r < rows; r++) row(off0 + 0.4 + r * 0.8, y0 + r * 0.4, true, 0.8, true);
      for (const s of segs(off0 + 0.6)) { const dx = Math.sin(s.ry), dz = Math.cos(s.ry); for (let t = -0.5; t <= 0.5; t += 0.5) if (s.l > 4 || t === 0) box(0.32, y0 - 0.5, 0.32, cream, s.x + dx * t * s.l * 0.9, (y0 - 0.5) / 2, s.z + dz * t * s.l * 0.9); }
    };
    balc(8.2, 5.2, 4); balc(10.4, 8.6, 4);
    this.seated = true; this.sitAdelante = 0.08; this.asiento = ASIENTO;   // (el público, sentado en sus butacas: de pie se subía al asiento y las piernas atravesaban el respaldo)
    // --- la tele, que retransmite la final: una cámara en una tarima en lo alto de la grada baja, frente a la pared
    // izquierda (el plano general); otra en el fondo, detrás del rebote, mirando al frontis; y una a pie de cancha, en la
    // esquina del frontis. Cada una sobre su trípode, con su operador detrás (this.tvCrew: fronton.js lo pone en el partido)
    this.tvCrew = [];
    { const dk = [], bk = [], rd = [], plat = [];
      const tvCam = (x, y, z, ry) => {
        const sn = Math.sin(ry), cs = Math.cos(ry), H = 1.25, P = (u, h, w, b) => ({ ...b, x: x + u * cs + w * sn, y: y + h, z: z - u * sn + w * cs, ry: (b.ry || 0) + ry });
        for (const a of [Math.PI, Math.PI / 3, -Math.PI / 3]) { const r = 0.42, L = Math.hypot(r, H);   // (las tres patas, abiertas)
          bk.push({ ...P(Math.sin(a) * r / 2, H / 2, Math.cos(a) * r / 2, {}), w: 0.035, h: L, d: 0.035, rx: Math.atan2(r, H), ry: a + ry + Math.PI }); }
        dk.push(P(0, H + 0.04, 0, { w: 0.16, h: 0.08, d: 0.16 }), P(0, H + 0.24, 0.02, { w: 0.24, h: 0.3, d: 0.5 }));   // la rótula y el cuerpo
        bk.push(P(0, H + 0.22, 0.36, { w: 0.15, h: 0.15, d: 0.26 }), P(0, H + 0.22, 0.52, { w: 0.21, h: 0.19, d: 0.08 }),   // el objetivo y su parasol
          P(-0.17, H + 0.33, -0.12, { w: 0.1, h: 0.1, d: 0.16 }), P(0, H + 0.43, 0.02, { w: 0.04, h: 0.06, d: 0.3 }),   // el visor y el asa
          P(0.1, H + 0.02, -0.36, { w: 0.03, h: 0.03, d: 0.46, rx: -0.3 }), P(-0.1, H + 0.02, -0.36, { w: 0.03, h: 0.03, d: 0.46, rx: -0.3 }));   // los mangos
        rd.push(P(0, H + 0.41, 0.2, { w: 0.06, h: 0.04, d: 0.04 }));   // el piloto rojo: en el aire
        this.tvCrew.push([x - 0.62 * sn, y, z - 0.62 * cs, ry]);   // el operador, detrás
      };
      // (las tarimas, de madera oscura, a la altura de la última fila; la de la pared izquierda mira a la cancha, la del
      // fondo, al frontis)
      plat.push({ w: 1.9, h: 3.9, d: 2.8, x: tvA.x, y: 1.95, z: tvA.z }, { w: 2.8, h: 3.9, d: 1.9, x: tvB.x, y: 1.95, z: tvB.z });
      tvCam(tvA.x - 0.2, 3.9, tvA.z, -Math.PI / 2); tvCam(tvB.x, 3.9, tvB.z - 0.2, Math.PI); tvCam(xr - 0.9, 0, 1.1, -Math.PI / 2 + 0.6);
      const mk = (list, mat) => { const m = new T.Mesh(boxesGeo(T, list), mat); m.castShadow = true; m.receiveShadow = true; g.add(m); };
      mk(plat, M({ color: '#3b3330', roughness: 0.85 })); mk(dk, M({ color: '#3a3e44', roughness: 0.45, metalness: 0.35 })); mk(bk, M({ color: '#141619', roughness: 0.4, metalness: 0.3 }));
      mk(rd, new T.MeshBasicMaterial({ color: '#ff2a1f' })); }
    { const shell = boxesGeo(T, [{ w: 0.46, h: 0.045, d: 0.42, x: 0, y: 0.44 + BA, z: 0.04 }, { w: 0.46, h: 0.5, d: 0.04, x: 0, y: 0.72 + BA, z: -0.2, rx: -0.2 },
        { w: 0.05, h: 0.04, d: 0.36, x: -0.255, y: 0.64 + BA, z: 0.02 }, { w: 0.05, h: 0.04, d: 0.36, x: 0.255, y: 0.64 + BA, z: 0.02 }]);
      const LP = 0.44 + BA, frame = boxesGeo(T, [{ w: 0.05, h: LP, d: 0.05, x: -0.255, y: LP / 2, z: -0.08 }, { w: 0.05, h: LP, d: 0.05, x: 0.255, y: LP / 2, z: -0.08 },
        { w: 0.04, h: 0.22, d: 0.04, x: -0.255, y: 0.54 + BA, z: 0.14 }, { w: 0.04, h: 0.22, d: 0.04, x: 0.255, y: 0.54 + BA, z: 0.14 }]);
      const woodLo = M({ color: '#d89c56', roughness: 0.42 }), woodHi = M({ color: '#a8703a', roughness: 0.48 }), iron = M({ color: '#2c2f33', roughness: 0.5, metalness: 0.5 });
      const mt = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
      const inst = (geo, mat, list) => { if (!list.length) return; const im = new T.InstancedMesh(geo, mat, list.length);
        list.forEach(([x, y, z, ry], i) => { q.setFromAxisAngle(up, ry); mt.compose(v.set(x, y, z), q, one); im.setMatrixAt(i, mt); });
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere?.(); im.receiveShadow = true; im.name = 'butacas'; g.add(im); };
      inst(shell, woodLo, seatsLo); inst(shell, woodHi, seatsHi); if (TEX_K >= 1) inst(frame, iron, seatsLo.concat(seatsHi)); }   // (en el móvil, sin los pies de hierro: casi no se ven y pesan)
    // la tarima de la contracancha: tablillas estrechas de haya clara, a lo largo de la cancha y a juntas
    // encontradas, barnizadas y con brillo (lo más reconocible del Labrit)
    { const PW = 1.3, PL = 2.6, tex = canvasTex(T, 512, 1024, (c, w, h) => {
        const n = 20, sw = w / n;
        for (let i = 0; i < n; i++) { let z = -Math.random() * h * 0.4; while (z < h) { const L = h * (0.2 + Math.random() * 0.26), t = 0.86 + Math.random() * 0.2;
          const r = Math.round(222 * t), gg = Math.round(166 * t), bb = Math.round(100 * t); c.fillStyle = `rgb(${r},${gg},${bb})`; c.fillRect(i * sw + 0.6, z + 0.6, sw - 1.2, L - 1.2);
          c.strokeStyle = `rgba(120,70,25,${0.12 + Math.random() * 0.1})`; c.lineWidth = 1;
          for (let k = 0; k < 3; k++) { const gx = i * sw + 2 + Math.random() * (sw - 4); c.beginPath(); c.moveTo(gx, z + 2); c.bezierCurveTo(gx + 2, z + L * 0.3, gx - 2, z + L * 0.7, gx + 1, z + L - 2); c.stroke(); }
          z += L; } }
        c.fillStyle = 'rgba(255,245,220,.06)'; c.fillRect(0, 0, w, h); }, [CONTRA / PW, (EXT + 0.4) / PL]);
      const par = new T.Mesh(new T.PlaneGeometry(CONTRA + 0.02, EXT + 0.4), M({ map: tex, roughness: 0.32, metalness: 0.02 }));
      par.rotation.x = -Math.PI / 2; par.position.set(W / 2 + CONTRA / 2, 0.006, (EXT + 0.4) / 2); par.receiveShadow = true; g.add(par);
      // la raya blanca que separa la cancha de la contracancha
      box(0.1, 0.012, EXT + 0.4, white, W / 2, 0.007, (EXT + 0.4) / 2); }
    // --- el edificio por dentro: paredes crema altas a la izquierda y detrás del frontis, blanco a la derecha del frontis
    const xa = -W / 2 - 0.6, xb = xr + 14.6, za = -1.0, zb = zf + 14.6;
    const brick = M({ color: '#a4583c', roughness: 0.9 });
    const wall = (w, h, d, x, y, z, inner, mIn) => { const mats = [brick, brick, brick, brick, brick, brick]; mats[inner] = mIn; const m = new T.Mesh(new T.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    wall(0.5, HW, zb - za, xa - 0.25, HW / 2, (za + zb) / 2, 0, alto);                                     // izquierda, alta y crema
    wall(W + 0.9, HW, 0.5, (xa + W / 2 + 0.3) / 2, HW / 2, za - 0.25, 4, alto);                          // detrás del frontis, crema
    wall(xb - W / 2 - 0.3, HW, 0.5, (W / 2 + 0.3 + xb) / 2, HW / 2, za - 0.25, 4, white);                // a la derecha del frontis, blanca
    wall(0.5, HW, zb - za, xb + 0.25, HW / 2, (za + zb) / 2, 1, white);
    wall(xb - xa, HW, 0.5, (xa + xb) / 2, HW / 2, zb + 0.25, 5, white);
    // la raya blanca que remata el verde y la fila de ventanas cuadradas arriba de la pared izquierda
    box(0.06, 0.12, zb - za, white, xa + 0.03, 10.2, (za + zb) / 2);
    const winM = new T.MeshBasicMaterial({ color: '#d9ecf6' });
    for (let z = 2.5; z < zf; z += 4.2) { const wn = new T.Mesh(new T.PlaneGeometry(1.1, 1.0), winM); wn.position.set(xa + 0.02, 11.6, z); wn.rotation.y = Math.PI / 2; g.add(wn); box(0.08, 1.2, 1.3, white, xa + 0.04, 11.6, z); }
    // el frontis con su raya blanca alrededor (arriba y a la derecha) y la franja clara de abajo
    { const XF = this.frontisX ?? W / 2; box(XF + W / 2 + 0.2, 0.14, 0.06, white, (XF - W / 2 - 0.2) / 2, C.FRONT_TOP, 0.04); box(0.14, C.FRONT_TOP, 0.06, white, XF - 0.07, C.FRONT_TOP / 2, 0.055); }   // (a 11 m de la pared izquierda; por delante de la chapa de abajo y de su raya: en el mismo plano, parpadeaba)
    // --- techo: a la izquierda, liso y claro sobre la cancha; a la derecha, el gran lucernario con la fila de focos
    const xs = W / 2 + 0.6;
    const ceil = new T.Mesh(new T.PlaneGeometry(xs - xa, zb - za), M({ color: '#d9cdb3', roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.set((xa + xs) / 2, HW - 0.2, (za + zb) / 2); g.add(ceil);
    const skyTex = canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = '#f4f7f8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8d0d4'; c.lineWidth = 3; for (let k = 0; k <= 16; k++) { c.beginPath(); c.moveTo(k * w / 16, 0); c.lineTo(k * w / 16, h); c.stroke(); c.beginPath(); c.moveTo(0, k * h / 16); c.lineTo(w, k * h / 16); c.stroke(); } }, [2, 4]);
    const sky = new T.Mesh(new T.PlaneGeometry(xb - xs, zb - za), new T.MeshBasicMaterial({ map: skyTex })); sky.rotation.x = Math.PI / 2; sky.position.set((xs + xb) / 2, HW + 0.4, (za + zb) / 2); g.add(sky);
    box(0.4, 0.5, zb - za, steel, xs, HW - 0.3, (za + zb) / 2);
    for (let z = za + 3; z < zb; z += 4) box(xb - xs, 0.18, 0.18, steel, (xs + xb) / 2, HW + 0.25, z);
    // focos: la fila de proyectores colgada de la viga, apuntando a la cancha (siempre encendidos)
    const face = this.floodFace = new T.MeshBasicMaterial({ color: '#fffaf0' });
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,.5)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
    const glowMat = this.floodGlow = new T.SpriteMaterial({ map: srgb(T, new T.CanvasTexture(gc)), transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    for (let z = 1.5; z < zf; z += 2.6) { const h = new T.Group(); h.position.set(xs - 0.2, HW - 0.75, z); h.rotation.z = 0.5;
      h.add(new T.Mesh(new T.BoxGeometry(0.7, 0.3, 0.5), steel)); const f = new T.Mesh(new T.PlaneGeometry(0.6, 0.4), face); f.rotation.x = Math.PI / 2; f.position.y = -0.16; h.add(f);
      const sp = new T.Sprite(glowMat); sp.scale.set(2, 2, 1); sp.position.y = -0.35; h.add(sp); g.add(h); }
    this._lk = 1;
    // --- el marcador: la pantalla en la pared blanca, a la derecha del frontis
    const sc = this.scoreCanvas = document.createElement('canvas'); sc.width = 512; sc.height = 256;
    const st = this.scoreTex = srgb(T, new T.CanvasTexture(sc));
    const board = new T.Mesh(new T.PlaneGeometry(3.6, 1.8), new T.MeshBasicMaterial({ map: st })); board.position.set(xr + 2.6, 7.6, za + 0.03); g.add(board);
    box(3.9, 2.1, 0.12, steel, xr + 2.6, 7.6, za - 0.03);
    if (this.bigBoard) this.bigBoard.visible = false;   // (aquí manda la pantalla de la pared: el de postes sobraría)
    this.setScore('', '', 0, 0);
    // --- fuera, como el de verdad: ladrillo caravista amarillo ocre (llagas claras), pilastras, zócalo, recercados,
    // impostas y cornisa de piedra beige; ventanas recercadas abajo, óculos y una fila de ventanas en arco de ladrillo
    // arriba; torreones con alero y tejado de teja a cuatro aguas; cubierta clara a dos aguas con el hastial liso
    const STONE = '#cdbf9c';
    const brickTex = canvasTex(T, 1024, 512, (c, w, h) => {
      const mW = 12, mH = 6, px = w / mW, py = h / mH, bh = 0.075, bl = 0.25;
      c.fillStyle = '#ddd2b8'; c.fillRect(0, 0, w, h);   // llagas claras
      for (let y = 0, r = 0; y < mH; y += bh, r++) for (let x = r % 2 ? -bl / 2 : 0; x < mW; x += bl) {
        const t = 0.9 + Math.random() * 0.16, warm = Math.random() < 0.18 ? 0.9 : 1;
        c.fillStyle = `rgb(${Math.round(206 * t)},${Math.round(178 * t * warm)},${Math.round(122 * t * warm)})`;
        c.fillRect(x * px + 1, h - (y + bh) * py + 1, bl * px - 2, bh * py - 1.5); }
      weather(c, w, h, 6, 12); });
    brickTex.wrapS = brickTex.wrapT = T.RepeatWrapping; brickTex.repeat.set(4, 2.2); brick.map = brickTex; brick.color.set('#ffffff');
    const stone = M({ color: STONE, roughness: 0.9 }), tile = M({ color: '#b5583e', roughness: 0.8 }), dark = M({ color: '#2a2c2e', roughness: 0.6 });
    const archTex = canvasTex(T, 128, 192, (c, w, h) => {   // ventana en arco con su rosca de ladrillo
      c.clearRect(0, 0, w, h); c.fillStyle = '#b8945e'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, w / 2, w / 2, Math.PI, 0); c.lineTo(w, h); c.fill();
      c.strokeStyle = '#d9cbaa'; c.lineWidth = 2; for (let a = 0; a <= 12; a++) { const t = Math.PI + a / 12 * Math.PI; c.beginPath(); c.moveTo(w / 2 + Math.cos(t) * w * 0.3, w / 2 + Math.sin(t) * w * 0.3); c.lineTo(w / 2 + Math.cos(t) * w / 2, w / 2 + Math.sin(t) * w / 2); c.stroke(); }
      c.fillStyle = '#23272b'; c.beginPath(); c.moveTo(w * 0.2, h); c.lineTo(w * 0.2, w / 2); c.arc(w / 2, w / 2, w * 0.3, Math.PI, 0); c.lineTo(w * 0.8, h); c.fill(); });
    const archM = M({ map: archTex, transparent: true, alphaTest: 0.4, roughness: 0.7 });
    const sn = [], dk = [], ar = [];
    // una fachada: centro (cx, cz), largo, giro (su +z local mira hacia fuera); se reparte en vanos entre pilastras
    const front = (cx, cz, len, ry, skip = 0) => {
      const c = Math.cos(ry), s = Math.sin(ry), P = (u, y, n, b) => ({ ...b, x: cx + c * u + s * n, y, z: cz - s * u + c * n, ry });
      sn.push(P(0, 0.8, 0.12, { w: len + 0.3, h: 1.6, d: 0.3 }), P(0, 9.4, 0.12, { w: len + 0.3, h: 0.28, d: 0.3 }), P(0, HW - 0.25, 0.2, { w: len + 0.9, h: 0.5, d: 0.5 }));
      const n = Math.max(2, Math.round(len / 6)), bw = len / n;
      for (let k = 0; k <= n; k++) sn.push(P(-len / 2 + k * bw, HW / 2, 0.1, { w: 0.7, h: HW, d: 0.24 }));
      for (let k = 0; k < n; k++) { const u = -len / 2 + (k + 0.5) * bw; if (Math.abs(u) < skip) continue;
        for (const [y, ww, hh] of [[2.6, 0.8, 0.7], [5.6, 1.1, 1.5]]) { sn.push(P(u, y, 0.05, { w: ww + 0.36, h: hh + 0.36, d: 0.14 })); dk.push(P(u, y, 0.13, { w: ww, h: hh, d: 0.02 })); }
        sn.push(P(u, 7.9, 0.05, { w: 0.78, h: 0.78, d: 0.12 })); dk.push(P(u, 7.9, 0.12, { w: 0.42, h: 0.42, d: 0.02 }));   // óculo
        for (const du of bw > 4.5 ? [-0.9, 0, 0.9] : [0]) ar.push(P(u + du, 11.2, 0.04, { w: 0.7, h: 1.05, d: 0.02 })); }   // ventanas en arco
    };
    front((xa + xb) / 2, zb + 0.5, xb - xa + 1, 0, 3.5); front((xa + xb) / 2, za - 0.5, xb - xa + 1, Math.PI); front(xb + 0.5, (za + zb) / 2, zb - za + 1, Math.PI / 2); front(xa - 0.5, (za + zb) / 2, zb - za + 1, -Math.PI / 2);
    // torreones: ladrillo con esquinas de piedra, alero ancho y tejado de teja a cuatro aguas; arriba, tres ventanas en arco
    for (const [tx, tz] of [[xb + 1.6, za - 1.6], [xb + 1.6, zb + 1.6], [xa - 1.6, zb + 1.6]]) {
      const TH = HW + 3.6, tw = 5;
      box(tw, TH + D, tw, brick, tx, (TH - D) / 2, tz);
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) sn.push({ w: 0.55, h: TH, d: 0.55, x: tx + dx * (tw / 2 - 0.2), y: TH / 2, z: tz + dz * (tw / 2 - 0.2) });
      sn.push({ w: tw + 0.3, h: 1.6 + D, d: tw + 0.3, x: tx, y: (1.6 - D) / 2, z: tz }, { w: tw + 0.2, h: 0.3, d: tw + 0.2, x: tx, y: TH - 3.2, z: tz }, { w: tw + 1.4, h: 0.35, d: tw + 1.4, x: tx, y: TH + 0.1, z: tz });
      const rf = new T.Mesh(new T.ConeGeometry((tw + 1.3) * 0.71, 1.8, 4), tile); rf.position.set(tx, TH + 1.17, tz); rf.rotation.y = Math.PI / 4; g.add(rf);
      for (const [ry, ox, oz] of [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]]) {
        const c = Math.cos(ry), s = Math.sin(ry);
        for (const du of [-1, 0, 1]) ar.push({ w: 0.75, h: 1.2, d: 0.02, x: tx + ox * (tw / 2 + 0.02) + c * du * 1.05, y: TH - 1.6, z: tz + oz * (tw / 2 + 0.02) - s * du * 1.05, ry });
        sn.push({ w: 1.4, h: 1.8, d: 0.14, x: tx + ox * (tw / 2 + 0.05), y: 6.2, z: tz + oz * (tw / 2 + 0.05), ry }); dk.push({ w: 1.0, h: 1.4, d: 0.02, x: tx + ox * (tw / 2 + 0.13), y: 6.2, z: tz + oz * (tw / 2 + 0.13), ry });
      }
    }
    // frontón triangular de piedra sobre la entrada, como el del lado largo del edificio
    const xcE = (xa + xb) / 2, ped = new T.Shape(); ped.moveTo(-5, 0); ped.lineTo(5, 0); ped.lineTo(0, 2.2); ped.closePath();
    const pm = new T.Mesh(new T.ExtrudeGeometry(ped, { depth: 0.4, bevelEnabled: false }), stone); pm.position.set(xcE, HW + 0.05, zb + 0.4); g.add(pm);
    const xcE2 = (xa + xb) / 2, zm2 = (za + zb) / 2;
    if (inTown) {   // el zócalo de piedra hasta el terreno (el edificio se asienta en lo más alto de su planta) y la escalinata de la puerta
      sn.push({ w: 1.6, h: D + 0.3, d: zb - za + 1.6, x: xa - 0.5, y: (0.3 - D) / 2, z: zm2 }, { w: 1.6, h: D + 0.3, d: zb - za + 1.6, x: xb + 0.5, y: (0.3 - D) / 2, z: zm2 },
        { w: xb - xa + 1.6, h: D + 0.3, d: 1.6, x: xcE2, y: (0.3 - D) / 2, z: za - 0.5 }, { w: xb - xa + 1.6, h: D + 0.3, d: 1.6, x: xcE2, y: (0.3 - D) / 2, z: zb + 0.5 });
      for (let k = 0; k < 4; k++) { const top = 0.3 - (3 - k) * 0.15; sn.push({ w: 9 - k * 0.6, h: D + top, d: 3.2 - k * 0.6, x: xcE2, y: (top - D) / 2, z: zb + 0.66 + (3.2 - k * 0.6) / 2 }); }
    }
    const mk = (list, mat) => { if (!list.length) return; const m = new T.Mesh(boxesGeo(T, list), mat); m.receiveShadow = true; g.add(m); };
    mk(sn, stone); mk(dk, dark); mk(ar, archM);
    // cubierta a dos aguas, clara, de chapa, con el hastial liso en los dos extremos
    { const hw = (xb - xa) / 2 + 0.6, rise = 3.6, a = Math.atan2(rise, hw), sl = Math.hypot(hw, rise), xm = (xa + xb) / 2, zm = (za + zb) / 2, D = zb - za + 1.2;
      const roofM = M({ color: '#dcdedd', roughness: 0.55, metalness: 0.2 });
      mk([{ w: sl, h: 0.16, d: D, x: xm - hw / 2, y: HW + rise / 2, z: zm, rz: a }, { w: sl, h: 0.16, d: D, x: xm + hw / 2, y: HW + rise / 2, z: zm, rz: -a }], roofM);
      const tri = new T.Shape(); tri.moveTo(-hw, 0); tri.lineTo(hw, 0); tri.lineTo(0, rise); tri.closePath();
      for (const z of [za - 0.55, zb + 0.15]) { const t = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 0.4, bevelEnabled: false }), M({ color: '#e6dfcd', roughness: 0.9 })); t.position.set(xm, HW, z); g.add(t); } }
    const xc = (xa + xb) / 2;
    const door = new T.Mesh(new T.PlaneGeometry(3.6, 3.4), dark); door.position.set(xc, 1.7, zb + 0.66); g.add(door);
    // el rótulo, grande, sobre la puerta y a todo lo ancho del vano central: se lee entero desde la avenida (en la
    // llegada, la cámara acaba delante de él). Antes, una placa de 7 m que el vuelo dejaba por debajo de la imagen
    const signTex = canvasTex(T, 1280, 256, (c, w, h) => { c.fillStyle = '#ddd2b4'; c.fillRect(0, 0, w, h); grain(c, w, h, 3000, 0.04); c.strokeStyle = '#a89a76'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); paintName(c, 'FRONTÓN LABRIT', w / 2, h * 0.53, w * 0.88, h * 0.62, '#4a3f30'); });
    // (por delante de las pilastras, que sobresalen hasta 0,72 m: antes una tapaba la R)
    box(10.5, 2.5, 0.18, stone, xc, 5, zb + 0.8);
    const sign = new T.Mesh(new T.PlaneGeometry(10, 2), M({ map: signTex, roughness: 0.8 })); sign.position.set(xc, 5, zb + 0.9); g.add(sign);
    if (!inTown) {   // (fuera de la ciudad, en la final: la calle, la muralla, los árboles y las casas alrededor)
    const pave = new T.Mesh(new T.PlaneGeometry(220, 220), M({ color: '#8f8b83', roughness: 0.95 })); pave.rotation.x = -Math.PI / 2; pave.position.set(xc, -0.04, (za + zb) / 2); pave.receiveShadow = true; g.add(pave);
    const wallTex = canvasTex(T, 1024, 256, (c, w, h) => ashlar(c, w, h, 40, 10, '#b9a27e'), [3, 1]);
    const mur = new T.Mesh(new T.BoxGeometry(4, 10, 130), M({ map: wallTex, roughness: 0.95 })); mur.position.set(xa - 24, 5, (za + zb) / 2 + 10); mur.rotation.y = 0.06; g.add(mur);
    for (let i = 0; i < 6; i++) { const tz = zb + 10 + (i % 3) * 7, tx = i < 3 ? xa - 6 : xb + 4;
      arbolSuelto(T, M, g, tx, tz, 6.5, 300 + i * 17); }   // (los de Herriz Herri; antes, un palo con una copa de icosaedro)
    // --- la ciudad alrededor: el Labrit está en pleno Iruña, entre casas de pisos de cinco y seis alturas con balcones,
    // calles con farolas y, a un lado, la muralla y el baluarte
    { const facade = (base) => canvasTex(T, 512, 512, (c, w, h) => {
        const fl = 6, fh = h / fl, cols = 4, cw = w / cols;
        c.fillStyle = base; c.fillRect(0, 0, w, h); grain(c, w, h, 4000, 0.05);
        c.fillStyle = '#7d7466'; c.fillRect(0, h - fh, w, fh);   // bajo de piedra con los portales y las tiendas
        for (let i = 0; i < cols; i++) { c.fillStyle = i % 2 ? '#2d3236' : '#3b2f27'; c.fillRect(i * cw + cw * 0.18, h - fh * 0.92, cw * 0.64, fh * 0.82); }
        for (let f = 1; f < fl; f++) for (let i = 0; i < cols; i++) {
          const x0 = i * cw + cw * 0.3, y0 = h - (f + 1) * fh + fh * 0.18, ww = cw * 0.4, hh = fh * 0.66;
          c.fillStyle = '#f4f1ea'; c.fillRect(x0 - 3, y0 - 3, ww + 6, hh + 6); c.fillStyle = '#2a3a46'; c.fillRect(x0, y0, ww, hh);
          c.fillStyle = '#4f6d5a'; c.fillRect(x0 - ww * 0.32, y0, ww * 0.28, hh); c.fillRect(x0 + ww * 1.04, y0, ww * 0.28, hh);   // contraventanas
          if (f < fl - 1) { c.strokeStyle = '#1e1e1e'; c.lineWidth = 2; c.strokeRect(x0 - 6, y0 + hh * 0.6, ww + 12, hh * 0.4); for (let k = 0; k <= 6; k++) { c.beginPath(); c.moveTo(x0 - 6 + k * (ww + 12) / 6, y0 + hh * 0.6); c.lineTo(x0 - 6 + k * (ww + 12) / 6, y0 + hh); c.stroke(); } }
        }
        c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, w, fh * 0.12); });
      const looks = ['#dcc39a', '#ece2cf', '#cf9c84', '#d7cdb3'].map(facade), roof = M({ color: '#94493a', roughness: 0.85 });
      const block = (x, z, w, d, k) => { const H = 18, mats = [];
        for (const len of [d, d, w, w]) { const t = looks[k % looks.length].clone(); t.needsUpdate = true; t.wrapS = T.RepeatWrapping; t.repeat.set(len / 12, 1); mats.push(M({ map: t, roughness: 0.9 })); }
        const m = new T.Mesh(new T.BoxGeometry(w, H, d), [mats[0], mats[1], roof, roof, mats[2], mats[3]]); m.position.set(x, H / 2, z); g.add(m);
        const r = new T.Mesh(new T.BoxGeometry(w + 0.6, 0.5, d + 0.6), roof); r.position.set(x, H + 0.25, z); g.add(r); };
      block(-8, za - 26, 30, 20, 0); block(28, za - 26, 30, 20, 1);
      block(xb + 25, 6, 20, 32, 2); block(xb + 25, 44, 20, 34, 3);
      block(-6, zb + 48, 32, 20, 1); block(32, zb + 48, 32, 20, 0);
      const lamp = M({ color: '#2b2e31', roughness: 0.5, metalness: 0.4 }), bulb = new T.MeshBasicMaterial({ color: '#fff3d6' });
      for (const [lx, lz] of [[xb + 7, 4], [xb + 7, 22], [xb + 7, 40], [4, za - 8], [22, za - 8], [xc - 10, zb + 9], [xc + 10, zb + 9]]) {
        box(0.14, 4.6, 0.14, lamp, lx, 2.3, lz); const b = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), bulb); b.position.set(lx, 4.7, lz); g.add(b); }
    }
    }
    this.extent = { x0: xa - 1, x1: xb + 1, z0: za - 1, z1: zb + 1 };
    this.boxes = this.boxes.filter(b => b.d !== L * 0.78);
    this.boxes.push({ x: (xr + xb) / 2, z: (2.2 + zf) / 2, w: xb - xr, d: zf - 2.2 }, { x: (xa + xr) / 2, z: (zf + zb) / 2, w: xr - xa, d: zb - zf });
    this.entry = { x: W / 2 + CONTRA / 2, z: EXT - 1.6 };
    if (inTown) {   // en Iruña: se entra por la puerta (el partido ya te pone en la cancha); los muros cierran el edificio por fuera
      const E = labritExtent(); this.extent = E;
      this.entry = { x: xcE2, z: zb + 0.66 + 3.2 + 1.6 }; this.out = { x: xcE2, z: zb + 40 };
      this.platform = { x0: xa - 1.3, x1: xb + 1.3, z0: za - 1.3, z1: zb + 1.3 };
      this.boxes.push({ x: xa - 0.5, z: zm2, w: 1.6, d: zb - za + 1.6 }, { x: xb + 0.5, z: zm2, w: 1.6, d: zb - za + 1.6 }, { x: xcE2, z: za - 0.5, w: xb - xa + 1.6, d: 1.6 }, { x: xcE2, z: zb + 0.5, w: xb - xa + 1.6, d: 1.6 },
        { x: xcE2, z: zb + 0.66 + 1.6, w: 9, d: 3.2 });
      for (const [tx, tz] of [[xb + 1.6, za - 1.6], [xb + 1.6, zb + 1.6], [xa - 1.6, zb + 1.6]]) this.boxes.push({ x: tx, z: tz, w: 5.4, d: 5.4 });
    }
    this.labrit = true;
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });   // (dentro, bajo la cubierta: sin sombras del sol sobre la cancha)
  }
  // ---------- frontón cubierto (los campeonatos) ----------
  // Como los frontones municipales cubiertos de Navarra: cerrado por todas partes, con el frontis, la pared izquierda y el
  // rebote verdes hasta el techo (la pelota no se sale), la grada a lo largo de la contracancha con sus asientos, la pared
  // derecha con ventanales altos y el escudo del pueblo, y el techo con sus cerchas y las filas de luces del pabellón.
  // Sin anuncios ni escudos de clubes. Dentro no se ve nada de fuera: no hace falta paisaje.
  buildHall(T, M, th, W, CONTRA, EXT, L, opts = {}) {
    // (el trinquete: la galería del público a la izquierda, tras la red y bajo el tejadillo, y la pared derecha junto a la
    // cancha, sin grada; XL, la pared del fondo de la galería)
    const TQ = this.tipo === 'trinquete', XL = -W / 2 - (TQ ? TRINQ.FONDO : 0);
    const MIT = this.mitico;   // (la grada de cada mítico: cuántas filas, el fondo y la subida de cada escalón)
    const FILAS = MIT?.filas || opts.arqX?.filas || HALL_ROWS;   // (y las de cada frontón de verdad, arqX.filas: los cuatro escalones de Lakuntza, los tres de Bidaurreta)
    const C = COURT, g = this.group, H = TQ ? (opts.arqX?.altoSala || TQ_H) : this.hallH, xs = TQ ? W / 2 : W / 2 + CONTRA + 0.2, RD = MIT?.fondo || 0.8, RU = MIT?.subida || 0.42, xr = TQ ? W / 2 : xs + FILAS * RD + 0.5, za = -0.8, zb = EXT + 0.4;
    // (la de su modelo, con lo que cambia en el frontón de verdad que calca: data/frontonArq.js, arqX)
    const A = { ...(ARQ[opts.arq] || ARQ.pabellon), ...(opts.arqX || {}) }, ALTO = A.alto || th.wall, SOBRE = A.sobre || th.wall, FONDO = A.fondo || th.wall;
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    // una barra de x0,y0 a x1,y1 en el plano z (las cerchas, los arcos y las correas)
    const barra = (x0, y0, x1, y1, z, t, mat, d = t) => { const m = new T.Mesh(new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), t, d), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); return m; };
    const tri = (pts, mat) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); g.add(m); return m; };
    // (el verde, solo en la cancha: las paredes altas y la de delante de la contracancha, del color de su modelo; la de
    // detrás de la grada, de madera, clara o de policarbonato; el fondo, de hormigón o pintado)
    // (las paredes altas de bloques de hormigón, A.altoTex 'bloques', como las del Erminea de Isaba: con su llaga y su relieve)
    const bloquesTex = A.altoTex === 'bloques' ? canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = A.alto || '#d6d4ce'; c.fillRect(0, 0, w, h); grain(c, w, h, 6000, 0.05); const bw = w / 4, bh = h / 8, rr = ((s0) => () => (s0 = (s0 * 16807) % 2147483647) / 2147483647)(31);
      for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * bw + (j % 2) * bw / 2, k = (rr() - 0.5) * 0.08; c.fillStyle = k > 0 ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${-k})`; c.fillRect(x + 2, j * bh + 2, bw - 4, bh - 4); }
      c.fillStyle = 'rgba(70,66,60,.32)'; for (let j = 0; j <= 8; j++) { c.fillRect(0, j * bh - 1.5, w, 3); for (let i = -1; i < 5; i++) c.fillRect(i * bw + (j % 2) * bw / 2 - 1.5, j * bh, 3, bh); } }, [1, 1]) : null;
    // (con algo de luz propia: en la foto de Isaba, con sus ventanales, son lo más claro de la nave; cuentagotas)
    const bloquesM = (wM, hM) => { const t = bloquesTex.clone(); t.repeat.set(wM / 1.6, hM / 1.6); t.needsUpdate = true; return ponRelieve(T, M({ map: t, roughness: 0.92, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.42 }), 'bloques', wM, hM, 0.9); };
    const wallM = M({ color: A.claro || '#e3dccd', roughness: 0.92, ...(A.claroLuz ? { emissive: A.claro, emissiveIntensity: A.claroLuz } : {}) }), altoM = M({ color: ALTO, roughness: 0.92 }), brilla = (c) => (A.ladoLuz && !MIT ? { emissive: c, emissiveIntensity: A.ladoLuz * 0.55 } : {}), concrete = M({ color: MIT?.gradaColor || A.gradaColor || '#bdb6c4', roughness: 0.95, ...brilla(A.gradaColor || '#bdb6c4') }), dark = M({ color: SOBRE, roughness: 0.85 });   // (la grada, de hormigón claro: oscura parecía un muro)
    const fondoM = M({ color: FONDO, roughness: 0.95 });
    const steel = M({ color: A.acero || '#5d5a66', roughness: 0.5, metalness: A.acero ? 0.2 : 0.45 });
    // el muro alto: la pared izquierda sube hasta el techo; con franja de ventanales arriba (luz de día, sin sol directo)
    const winTex = canvasTex(T, 1024, 256, (c, w, h) => {
      c.fillStyle = ALTO; c.fillRect(0, 0, w, h); grain(c, w, h, 5000, 0.05);
      const n = 12, pw = w / n; for (let i = 0; i < n; i++) { const gr = c.createLinearGradient(0, h * 0.2, 0, h * 0.8); gr.addColorStop(0, '#e9f0ff'); gr.addColorStop(1, '#b9c4e6');
        c.fillStyle = gr; c.fillRect(i * pw + pw * 0.12, h * 0.22, pw * 0.76, h * 0.56); c.fillStyle = 'rgba(40,40,60,.55)'; c.fillRect(i * pw + pw * 0.5 - 2, h * 0.22, 4, h * 0.56); c.fillRect(i * pw + pw * 0.12, h * 0.5 - 2, pw * 0.76, 4); }
    });
    const upH = H - C.LEFT_H - 0.2, upL = new T.Mesh(new T.BoxGeometry(0.6, upH, EXT + 1.2), [A.ventanas === 'franja' ? M({ map: winTex, emissive: '#ffffff', emissiveMap: winTex, emissiveIntensity: 0.25 }) : altoM, wallM, wallM, wallM, wallM, wallM]);
    upL.position.set(XL - 0.3, C.LEFT_H + 0.2 + upH / 2, EXT / 2); upL.name = 'pared-alta'; if (!TQ && !A.altoAbierto) g.add(upL); if (!TQ && A.altoAbierto) { const pilA = M({ color: A.pilar || '#8a6a4a', roughness: 0.8 }); for (let z = za; z <= zb + 0.01; z += (zb - za) / 8) box(0.3, H - C.LEFT_H, 0.3, pilA, XL - 0.35, (H + C.LEFT_H) / 2, z); box(0.35, 0.35, zb - za, pilA, XL - 0.35, H - 0.2, (za + zb) / 2); }   // (en el trinquete, encima, el balcón del público: buildTrinquete)
    // por encima del frontis, hasta el techo (oscuro en el pabellón: así resalta el marcador); y la pared de delante de la
    // contracancha
    // (A.sobreTex 'ondulada': encima del frontis, la chapa ondulada gris, como en Igantzi)
    const ondM = A.sobreTex === 'ondulada' ? M({ map: canvasTex(T, 256, 64, (c, w, h) => { c.fillStyle = A.sobre || '#aeb3b6'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 4, 0, 3, h); } }, [(xr - XL) / 1.6, 1]), roughness: 0.55, metalness: 0.35 }) : null;
    // (A.sobreAbierto: por encima del frontis no hay pared, se ve el cielo entre las cerchas, como en Nagore y en Alloz)
    if (!A.sobreAbierto) box(xr - (XL - 0.6), H - C.FRONT_H, 0.6, ondM || (bloquesTex ? bloquesM(xr - XL, H - C.FRONT_H) : dark), (xr + (XL - 0.6)) / 2, C.FRONT_H + (H - C.FRONT_H) / 2, za).name = 'sobre-frontis';
    // (A.frente: la pared de delante de la contracancha, del color que sea y a ras del frontis, cuando es la misma pared que
    // sigue, como en Irañeta: el frontis acaba en la raya amarilla y el verde continúa)
    // (desde el mismo canto del frontis: antes empezaba 30 cm más allá y, donde no había marco que lo tapara, por esa
    // rendija se veía el cielo de fuera, una raya azul clara a la derecha del frontis, como en Irañeta y en el Navarra Arena)
    const XF = this.frontisX ?? W / 2;   // (el borde derecho del frontis, de 11 m)
    // (A.frenteBajo: solo un murete de esos metros, y por encima se ve la calle; A.frentePinta: la pared de su foto —la chapa ondulada con el zócalo crema
    // de Lakuntza, la verde con la raya y el pie oscuros de Berrioplano—: { color, chapa, base: [alto, color], rayas: [[y, alto, color]…] })
    const hF = A.frenteBajo || C.FRONT_H, FP = A.frentePinta || null, frenteTex = FP && !TQ ? canvasTex(T, 1024, 1024, (c, w, h) => { const ky = h / hF, kx = w / (xr - XF);
      c.fillStyle = FP.color || A.claro || '#e3dccd'; c.fillRect(0, 0, w, h); grain(c, w, h, 6000, 0.04);
      if (FP.chapa) { for (let x = 0; x < w; x += kx * 0.16) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, 0, kx * 0.05, h); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + kx * 0.08, 0, kx * 0.04, h); } c.fillStyle = 'rgba(235,232,224,.75)'; for (let y = FP.base?.[0] || 0; y < hF; y += 1.6) c.fillRect(0, h - y * ky - 3, w, 6); for (let x = kx * 1.7; x < w; x += kx * 3.2) c.fillRect(x - 4, 0, 8, h); }
      if (FP.base) { c.fillStyle = FP.base[1]; c.fillRect(0, h - FP.base[0] * ky, w, FP.base[0] * ky); grain(c, w, h, 3000, 0.03); }
      for (const [y, a, col] of FP.rayas || []) { c.fillStyle = col; c.fillRect(0, h - (y + a) * ky, w, a * ky); } }) : null;
    const encT = A.claroTex === 'encofrado' && !TQ ? canvasTex(T, 1024, 1024, (c, w, h) => encofrado(c, w, h, xr - XF, hF, A.claro)) : null;
    if (!TQ) box(xr - XF, hF, 0.6, encT ? M({ map: encT, roughness: 0.9, emissive: '#ffffff', emissiveMap: encT, emissiveIntensity: A.claroLuz || 0 }) : frenteTex ? M({ map: frenteTex, roughness: 0.9 }) : A.frente ? M({ color: A.frente, roughness: 0.92 }) : bloquesTex ? bloquesM(xr - XF, C.FRONT_H) : wallM, (xr + XF) / 2, hF / 2, A.frente ? -0.31 : za).name = 'pared-contracancha';
    // (el zócalo de otro color al pie de la pared de delante de la contracancha, A.zocalo: el verde oscuro de Urroz)
    if (!TQ && A.zocalo) box(xr - (XF + 0.3), 0.7, 0.04, M({ color: A.zocalo, roughness: 0.8 }), (xr + XF + 0.3) / 2, 0.35, za + 0.32).name = 'zocalo';
    // el marco del frontis por su lado derecho (el Erminea de Isaba, Ziordia, Igantzi): la franja de color que lo cierra,
    // fuera de la cancha, sobre la pared de delante de la contracancha
    // (o solo el filo, de 10 cm, como el blanco del Atano III: marcoLado 'fino')
    if (th.marco && A.marcoLado && !TQ) { const mm = M({ color: A.marcoColor || th.marco, roughness: 0.6 }), fino = A.marcoLado === 'fino', sw = fino ? 0.1 : 0.32, an = A.marcoLadoAncho || 0.5;   // (marcoLadoAncho: el de la franja, la azul ancha de Isaba)
      if (!fino) box(an, C.FRONT_H + (A.marcoArriba || 0), 0.04, mm, XF + 0.3 + an / 2, (C.FRONT_H + (A.marcoArriba || 0)) / 2, za + 0.32).name = 'marco-lado';
      // (y por encima del frontis, marcoArriba metros más: el azul que lo enmarca por arriba)
      if (!fino && A.marcoArriba) box(XF + W / 2 + 0.6 + an, A.marcoArriba, 0.04, mm, (XF + W / 2 + 0.6 + an) / 2 - W / 2 - 0.3, C.FRONT_H + A.marcoArriba / 2, za + 0.32).name = 'marco-lado';
      box(sw, C.FRONT_H, 0.3, mm, XF + sw / 2, C.FRONT_H / 2, -0.18).name = 'marco-lado'; }
    // el fondo, detrás de la contracancha y de la grada (el rebote ya llega al techo)
    // (con la grada del fondo, sala.gradaFondo, la pared empieza donde la grada lateral, y delante de la contracancha va el
    // murete azul, de lo que mide el rebote: encima, la grada)
    // (y la grada ocupa todo el ancho del pabellón, como en la foto del fondo del Atano III)
    const GF = MIT?.gradaFondo;
    // (pegada al canto del rebote, que acaba en W / 2: empezaba 30 cm más allá y por esa rendija se veía el cielo, de arriba abajo)
    if (!TQ && !GF) box(xr - W / 2, H, 0.6, fondoM, (xr + W / 2) / 2, H / 2, zb);
    if (!TQ && GF) { const rb = MIT.rebote?.alto || GF.desde, cr = MIT.rebote?.cristal;   // (de cristal, si el rebote lo es)
      box(xr - (W / 2 - 0.3), rb, 0.4, cr ? M({ color: '#d6ebf4', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false }) : M({ color: MIT.rebote?.color || FONDO, roughness: 0.9 }), (xr + W / 2 - 0.3) / 2, rb / 2, EXT + 0.2); }
    // la pared derecha, detrás de la grada: de tablas de pino barnizado con ventanales arriba (el pabellón, Irañeta,
    // Igantzi), clara con su franja de ventanas (Isaba, Ziordia, Peralta) o de placas de policarbonato que dejan pasar la
    // luz (Urroz). Sin escudo ni nombre: el autor los quiere solo en la pared izquierda
    const rTex = canvasTex(T, 2048, 512, (c, w, h) => {
      if (A.derecha === 'madera') {   // (tablas verticales de pino barnizado, cada una de su tono, con su junta)
        const nt = 96, tw = w / nt;
        for (let i = 0; i < nt; i++) { const k = 0.9 + ((i * 37) % 11) / 55; c.fillStyle = `rgb(${Math.round(176 * k)},${Math.round(124 * k)},${Math.round(74 * k)})`; c.fillRect(i * tw, 0, tw, h); c.fillStyle = 'rgba(60,32,12,.35)'; c.fillRect(i * tw, 0, 2, h); }
        grain(c, w, h, 9000, 0.04); grain(c, w, h, 3000, 0.04, false);
      } else if (A.derecha === 'policarbonato') {   // (placas onduladas translúcidas, con su perfil cada metro)
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4f7fb'); gr.addColorStop(1, '#d7dde6'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 6) { c.fillStyle = `rgba(120,130,150,${x % 12 ? 0.05 : 0.12})`; c.fillRect(x, 0, 3, h); }
        const n = 40, pw = w / n; for (let i = 0; i <= n; i++) { c.fillStyle = 'rgba(70,74,86,.55)'; c.fillRect(i * pw - 3, 0, 6, h); }
        c.fillStyle = 'rgba(70,74,86,.55)'; c.fillRect(0, h * 0.5 - 3, w, 6);
      } else if (A.derecha === 'hormigon') {   // (hormigón visto, de encofrado: los paneles con sus juntas y los agujeros de los latiguillos; el Bizkaia)
        c.fillStyle = A.claro || '#b9b5ad'; c.fillRect(0, 0, w, h); grain(c, w, h, 12000, 0.06); grain(c, w, h, 4000, 0.05, false);
        const pw = w / ((zb - za) / 2.4), ph = h / (H / 1.2);
        for (let x = 0; x < w; x += pw) { c.fillStyle = 'rgba(60,58,54,.3)'; c.fillRect(x, 0, 2, h); }
        for (let y = 0; y < h; y += ph) { c.fillStyle = 'rgba(60,58,54,.22)'; c.fillRect(0, y, w, 1.5); for (let x = pw / 4; x < w; x += pw / 2) { c.fillStyle = 'rgba(40,38,36,.45)'; c.beginPath(); c.arc(x, y + ph / 2, 2.2, 0, Math.PI * 2); c.fill(); } }
      } else if (A.derecha === 'bloques') {   // (bloques de hormigón de 40 × 20 cm, a matajunta, con su llaga: la pared del fondo de Ogueta)
        c.fillStyle = A.claro || '#c9c4bb'; c.fillRect(0, 0, w, h); grain(c, w, h, 9000, 0.06);
        const bw = w / ((zb - za) / 0.4), bh = h / (H / 0.2);
        for (let j = 0, y = 0; y < h; y += bh, j++) { c.fillStyle = 'rgba(60,56,50,.35)'; c.fillRect(0, y, w, 1.5); for (let x = (j % 2) * bw / 2; x < w; x += bw) c.fillRect(x, y, 1.5, bh); }
      } else if (A.derecha === 'galeria') {   // (Almandoz: abajo, el muro; encima, dos filas de cristalera translúcida entre vigas y pies derechos de madera)
        c.fillStyle = A.claro || '#b7b6ae'; c.fillRect(0, 0, w, h); grain(c, w, h, 7000, 0.05); const mad = A.madera || '#7a4a2a', n = 18, pw = w / n;
        for (const [y0, y1] of [[0.06, 0.34], [0.4, 0.66]]) { const gr = c.createLinearGradient(0, h * y0, 0, h * y1); gr.addColorStop(0, '#f1f5f2'); gr.addColorStop(1, '#cfd9d3'); c.fillStyle = gr; c.fillRect(0, h * y0, w, h * (y1 - y0));
          for (let i = 0; i <= n; i++) { c.fillStyle = 'rgba(60,66,64,.55)'; c.fillRect(i * pw - 2, h * y0, 4, h * (y1 - y0)); } c.fillStyle = 'rgba(60,66,64,.4)'; c.fillRect(0, h * (y0 + y1) / 2 - 1.5, w, 3); }
        c.fillStyle = mad; for (const y of [0.015, 0.34, 0.66]) c.fillRect(0, h * y, w, h * 0.055); for (let i = 0; i <= n / 3; i++) c.fillRect(i * pw * 3 - 9, 0, 18, h * 0.72); grain(c, w, h, 3000, 0.04, false);
      } else if (A.derecha === 'chapa') {   // (Lakuntza: la chapa ondulada con su gran ventanal translúcido y, abajo, el muro claro)
        c.fillStyle = A.chapaColor || '#a29a88'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, 0, 4, h); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x + 5, 0, 3, h); }
        c.fillStyle = '#f3f6f8'; c.fillRect(0, h * 0.3, w, h * 0.36); c.fillStyle = 'rgba(120,120,116,.5)'; for (let i = 0; i <= 40; i++) c.fillRect(i * w / 40 - 1.5, h * 0.3, 3, h * 0.36); for (const y of [0.3, 0.42, 0.54, 0.66]) c.fillRect(0, h * y - 1.5, w, 3);
        c.fillStyle = '#e4e4e0'; for (let i = 0; i <= 10; i++) c.fillRect(i * w / 10 - 6, 0, 12, h * 0.7); c.fillStyle = A.claro || '#d3c6a8'; c.fillRect(0, h * 0.68, w, h * 0.32); grain(c, w, h, 5000, 0.04);
      } else { c.fillStyle = A.lado || A.claro || '#ece8e0'; c.fillRect(0, 0, w, h); grain(c, w, h, 6000, 0.04); }
      if (A.derecha !== 'galeria' && A.derecha !== 'policarbonato' && A.derecha !== 'bloques' && A.derecha !== 'chapa' && !A.sinVentanales) { const n = 14, pw = w / n; for (let i = 0; i < n; i++) { c.fillStyle = '#d8e2fa'; c.fillRect(i * pw + pw * 0.15, h * 0.04, pw * 0.7, h * 0.16); } }
    });
    const rIn = ['policarbonato', 'galeria', 'chapa'].includes(A.derecha) ? M({ map: rTex, emissive: '#ffffff', emissiveMap: rTex, emissiveIntensity: A.derecha === 'policarbonato' ? 0.35 : 0.5 }) : A.ladoLuz ? M({ map: rTex, emissive: '#ffffff', emissiveMap: rTex, emissiveIntensity: A.ladoLuz }) : M({ map: rTex });
    // (o abierta, con sus pilares y un murete, como los de Bidaurreta y Allo de las fotos: se ve el campo, A.abierto)
    if (!TQ && !A.abierto) { const rw = new T.Mesh(new T.BoxGeometry(0.6, H, zb - za), [wallM, rIn, wallM, wallM, wallM, wallM]);   // (la cara −x mira a la cancha)
      rw.position.set(xr + 0.3, H / 2, (za + zb) / 2); g.add(rw); }
    if (!TQ && A.abierto) {
      const pil = M({ color: A.pilar || '#8a6a4a', roughness: 0.8 });
      for (let z = za; z <= zb + 0.01; z += (zb - za) / 8) box(0.45, H, 0.45, pil, xr + 0.3, H / 2, z);
      box(0.3, 1.0, zb - za, wallM, xr + 0.3, 0.5, (za + zb) / 2); box(0.5, 0.5, zb - za, pil, xr + 0.3, H - 0.25, (za + zb) / 2);
      // (y fuera, el campo hasta el horizonte, con unos cerros)
      // (EL CAMPO DE SU TIERRA —22 dic 2026; el autor: «el exterior es… como demasiado desértico… Revisas un poco todos los exteriores de los frontones»—:
      // por el lado abierto se veía un llano de un solo color. En los frontones aparte —opts.campoFuera: { familia }—, encima va el campo de su comarca,
      // con sus prados o sus cultivos, sus setos y su arbolado: lugar.js, campo; en el móvil, su versión ligera)
      const CF = opts.campoFuera || null, verdeF = !CF || CF.familia === 'atlantic' || CF.familia === 'pyrenean', colF = !CF ? '#7e9a5c' : verdeF ? '#6c9440' : CF.familia === 'ribera' ? '#a39a6a' : '#8a9a5c';
      const campo = new T.Mesh(new T.CircleGeometry(900, 40), M({ color: A.fueraCalle && !A.monte ? '#8f8d8a' : colF, roughness: 1 })); campo.rotation.x = -Math.PI / 2; campo.position.set(0, A.monte ? -0.16 : -0.08, 0); g.add(campo);
      // (A.monte: la calle de un pueblo de montaña; detrás de las casas, los prados y los montes, no asfalto hasta el horizonte)
      if (A.monte) { const calle = new T.Mesh(new T.CircleGeometry(46, 40), M({ color: '#8f8d8a', roughness: 1 })); calle.rotation.x = -Math.PI / 2; calle.position.set(0, -0.08, 14); g.add(calle); }
      // (A.fuera: lo que tiene delante de verdad —28 dic 2026—: las casas de Nagore, la plaza del Casco Viejo de la Mañueta…, con las mismas piezas que los
      // frontones de plaza. Si da a una calle, A.fueraCalle, sin campo ni cerros)
      if (CF) try { this.lugar = buildLugar(T, M, g, A.fuera || [], opts.seed || 7, { obst: [], ...(A.fueraCalle ? {} : { campo: { color: colF, familia: CF.familia || 'central', bruma: '#a9c7c9' } }) }); } catch (e) { console.warn('[campo de fuera]', e); }
      const cerroM = M({ color: !CF ? '#6f8a56' : verdeF ? '#5f8446' : '#8f8a62', roughness: 1 }); for (let i = 0; i < (A.fueraCalle && !A.monte ? 0 : 7); i++) { const a = -0.9 + i * 0.3, R = 260 + (i % 3) * 60, c = new T.Mesh(new T.SphereGeometry(70 + (i * 37) % 50, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cerroM); c.scale.y = 0.35; c.position.set(Math.cos(a) * R, -2, Math.sin(a) * R + 20); g.add(c); }
    }
    if (TQ) this.buildTrinquete(T, M, th, W, EXT, H, za, zb, XL, A);
    // el techo, como el de su modelo
    const xl = XL - 0.6 - (TQ && !this.moderno ? TQ_BALCON : 0), xR = xr + 0.6 + (this.moderno ? TQ_GRADA.x0 + TQ_GRADA.filas * TQ_GRADA.fondo + 0.4 : TQ ? TQ_BALCON + 0.3 : 0), xm = (xl + xR) / 2, span = xR - xl, z0r = za - 0.3, z1r = zb + 0.3;   // (en el trinquete, también sobre los balcones)
    const OB = this.obra, lampM = new T.MeshBasicMaterial({ color: '#fbfaff', toneMapped: false }), lampG = new T.BoxGeometry(A.techo === 'blanco' ? 0.35 : 1.5, 0.12, A.techo === 'blanco' ? 3.2 : 0.7);
    if (OB) tinta(() => lampM.color.set(th.luz));
    if (A.techo === 'oscuro' || A.techo === 'blanco') {
      // plano: oscuro con cerchas de acero (el pabellón) o blanco con cerchas claras y tubos de luz a lo largo (Isaba, Ziordia)
      // (A.techoTablas: el techo de tablas de madera clara, como el del Erminea de Isaba; si no, liso, blanco u oscuro)
      const tabT = A.techoTablas ? canvasTex(T, 512, 512, (c, w, h) => { const n = 12, pw = w / n, B = rgb(A.techoTablas); for (let i = 0; i < n; i++) { const k = 0.95 + ((i * 29) % 9) / 90; c.fillStyle = tone(B, k); c.fillRect(i * pw, 0, pw, h); c.fillStyle = 'rgba(90,70,40,.16)'; c.fillRect(i * pw + pw - 1.5, 0, 1.5, h); } grain(c, w, h, 3000, 0.03); }, [span / 4, (z1r - z0r) / 4]) : null;
      // (el techo mira hacia abajo y casi no le llega luz: con algo de luz propia, que se vea claro como en las fotos)
      box(span, 0.3, z1r - z0r, tabT ? M({ map: tabT, roughness: 0.8, emissive: A.techoTablas, emissiveMap: tabT, emissiveIntensity: 0.45 }) : A.techo === 'blanco' ? M({ color: A.techoColor || '#efece6', roughness: 0.9, emissive: A.techoColor || '#efece6', emissiveIntensity: 0.3 }) : M({ color: '#24202c', roughness: 0.8 }), xm, H + 0.15, (za + zb) / 2);
      // (A.sinCerchas: el techo liso, sin vigas a la vista, como el de Olazti; y A.claraboya, el lucernario que lo recorre por el medio)
      if (!A.sinCerchas) { for (let z = 2; z < zb; z += 4) box(span - 1.2, 0.5, 0.18, steel, xm, H - 0.45, z);
        box(0.2, 0.6, zb - za, steel, 0, H - 0.75, (za + zb) / 2); box(0.2, 0.6, zb - za, steel, xs - 0.5, H - 0.75, (za + zb) / 2); }
      if (A.claraboya) box(span * 0.16, 0.04, (zb - za) * 0.8, M({ color: '#eef4f8', emissive: '#eaf2f9', emissiveIntensity: 0.95, roughness: 0.3 }), xm - span * 0.12, H - 0.03, (za + zb) / 2).name = 'lucernario';
    } else if (A.techo === 'cerchas' || A.techo === 'madera') {
      // a dos aguas, con cerchas de lado a lado cada 4 m: de acero pintado de rojo y celosía (Urroz) o de madera, con su
      // pendolón y sus tornapuntas (Igantzi); por encima, las correas y la chapa (o las tablas)
      const R = 2.6, ym = H + R, madera = A.techo === 'madera', t = madera ? 0.26 : 0.14, bajo = H - (madera ? 0.2 : 0.55);
      const cub = canvasTex(T, 512, 512, (c, w, h) => {
        if (madera) { const n = 24, ph = h / n; for (let i = 0; i < n; i++) { const k = 0.88 + ((i * 29) % 9) / 40; c.fillStyle = `rgb(${Math.round(190 * k)},${Math.round(140 * k)},${Math.round(88 * k)})`; c.fillRect(0, i * ph, w, ph - 2); } grain(c, w, h, 6000, 0.05); }
        else { c.fillStyle = A.cubierta || '#d5dade'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 8, 0, 4, h); } }   // (A.cubierta: el color de la chapa, oscura en Almandoz)
      }, [4, 6]);
      const cubM = M({ map: cub, side: T.DoubleSide, roughness: 0.75, ...(A.cubierta ? { emissive: '#ffffff', emissiveMap: cub, emissiveIntensity: A.cubiertaLuz ?? 0.4 } : {}) });   // (la de su foto, con algo de luz propia: mira hacia abajo y salía casi negra)
      for (const [xa, xb] of [[xl, xm], [xR, xm]]) tri([[xa, H, z0r], [xb, ym, z0r], [xb, ym, z1r], [xa, H, z0r], [xb, ym, z1r], [xa, H, z1r]], cubM);
      // (los lucernarios —28 dic 2026—: las franjas translúcidas que recorren cada faldón de punta a punta y meten la luz, como en Lakuntza, Berrioplano,
      // Atarrabia o el Atxa. A.lucernarios: [[lado (−1, el de la pared izquierda; 1, el de la grada), desde, hasta]…], de 0 en el alero a 1 en la cumbrera)
      for (const [lado, k0, k1] of A.lucernarios || []) { const xe = lado < 0 ? xl : xR, X = (k) => xe + (xm - xe) * k, Y = (k) => H + R * k - 0.05;
        tri([[X(k0), Y(k0), z0r + 0.4], [X(k1), Y(k1), z0r + 0.4], [X(k1), Y(k1), z1r - 0.4], [X(k0), Y(k0), z0r + 0.4], [X(k1), Y(k1), z1r - 0.4], [X(k0), Y(k0), z1r - 0.4]], M({ color: '#eef4f8', emissive: '#e9f1f8', emissiveIntensity: 0.85, roughness: 0.35, side: T.DoubleSide })).name = 'lucernario'; }
      // (los dos hastiales, cerrando el techo por delante y por detrás)
      const hastM = M({ color: SOBRE, roughness: 0.9, side: T.DoubleSide }), fondoD = M({ color: FONDO, roughness: 0.9, side: T.DoubleSide });
      if (!A.sobreAbierto) tri([[xl, H, za], [xR, H, za], [xm, ym, za]], hastM); tri([[xl, H, zb], [xR, H, zb], [xm, ym, zb]], fondoD);
      const cer = M({ color: A.cercha || (madera ? '#8a5a30' : '#c22a24'), roughness: madera ? 0.7 : 0.45, metalness: madera ? 0 : 0.25 });
      for (let z = 1.8; z < zb - 0.5; z += 4) {
        barra(xl + 0.3, H - 0.1, xm, ym - 0.12, z, t, cer); barra(xR - 0.3, H - 0.1, xm, ym - 0.12, z, t, cer);   // (los pares)
        barra(xl + 0.3, bajo, xR - 0.3, bajo, z, t, cer);   // (el tirante)
        if (madera) { barra(xm, bajo, xm, ym - 0.2, z, t, cer); for (const s of [-1, 1]) barra(xm, bajo + 0.3, xm + s * span * 0.22, H + R * 0.47, z, t * 0.8, cer); }   // (el pendolón y las tornapuntas)
        else { const n = 8; for (let i = 1; i < n; i++) { const x = xl + 0.3 + (xR - xl - 0.6) * i / n, yt = H - 0.1 + (ym - 0.12 - (H - 0.1)) * (1 - Math.abs(x - xm) / (xm - xl - 0.3)), xp = xl + 0.3 + (xR - xl - 0.6) * (i - 1) / n;
          barra(x, bajo, x, yt, z, t * 0.7, cer); barra(i <= n / 2 ? xp : x, i <= n / 2 ? bajo : yt, i <= n / 2 ? x : xp, i <= n / 2 ? yt : bajo, z, t * 0.55, cer); } }   // (la celosía)
      }
      for (const k of [0.25, 0.55, 0.85]) for (const [xa, xb] of [[xl, xm], [xR, xm]]) { const x = xa + (xb - xa) * k, y = H + R * k - 0.18; box(0.12, 0.18, zb - za, cer, x, y, (za + zb) / 2); }   // (las correas)
    } else if (A.techo === 'arco') {
      // bóveda de madera laminada (Irañeta): arcos de lado a lado cada 4 m, el techo de tablas y, por encima del frontis,
      // el ventanal en arco que llena la cancha de luz
      const R = 3.6, N = 18, curva = (k) => [xl + span * k, H + R * Math.sin(Math.PI * k)];
      const tab = A.boveda === 'yeso' ? canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = A.bovedaColor || '#ebe8e2'; c.fillRect(0, 0, w, h); grain(c, w, h, 9000, 0.03); grain(c, w, h, 4000, 0.03, false); for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(0,0,0,${0.012 + Math.random() * 0.015})`; c.fillRect(0, y, w, 1); } }, [3, 3])   // (la bóveda de yeso blanco, con la textura fina del enlucido, como la de Ziordia)
        : A.boveda === 'metal' ? canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = '#d3d8dc'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + 8, 0, 4, h); } }, [6, 3])   // (la bóveda de chapa ondulada, como la de Allo)
        : canvasTex(T, 512, 512, (c, w, h) => { const n = 28, ph = h / n, B0 = A.tablas ? rgb(A.tablas) : [200, 150, 96]; for (let i = 0; i < n; i++) { const k = 0.88 + ((i * 29) % 9) / 40; c.fillStyle = tone(B0, k); c.fillRect(0, i * ph, w, ph - 2); } grain(c, w, h, 6000, 0.05); }, [6, 8]);   // (A.tablas: el tono de las tablas, las oscuras de Irañeta)
      const pos = [], uv = [];
      for (let i = 0; i < N; i++) { const [x0, y0] = curva(i / N), [x1, y1] = curva((i + 1) / N);
        pos.push(x0, y0, z0r, x1, y1, z0r, x1, y1, z1r, x0, y0, z0r, x1, y1, z1r, x0, y0, z1r); uv.push(i / N, 0, (i + 1) / N, 0, (i + 1) / N, 1, i / N, 0, (i + 1) / N, 1, i / N, 1); }
      const vg = new T.BufferGeometry(); vg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); vg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); vg.computeVertexNormals();
      g.add(new T.Mesh(vg, M({ map: tab, side: T.DoubleSide, roughness: 0.75, emissive: '#ffffff', emissiveMap: tab, emissiveIntensity: A.boveda === 'yeso' ? 0.5 : 0.28 })));   // (la bóveda mira hacia abajo: con algo de luz propia, como se ve en las fotos)
      const lam = M(A.boveda === 'metal' ? { color: A.cercha || '#c9ced3', roughness: 0.45, metalness: 0.3 } : { color: A.cercha || '#b07a44', roughness: 0.65 });
      if (A.boveda !== 'yeso') for (let z = 1.8; z < zb - 0.5; z += 4) for (let i = 0; i < N; i++) { const [x0, y0] = curva(i / N), [x1, y1] = curva((i + 1) / N); barra(x0, y0 - 0.32, x1, y1 - 0.32, z, 0.55, lam, 0.24); }   // (la de yeso, lisa, sin arcos)
      // (los dos tímpanos: el de delante, acristalado con sus montantes; el de detrás, de la pared)
      const fondoD = M({ color: FONDO, roughness: 0.9, side: T.DoubleSide }), vid = A.boveda === 'yeso' ? M({ color: A.claro || FONDO, roughness: 0.9, side: T.DoubleSide }) : M({ color: '#dfe9fb', emissive: '#cfdcf5', emissiveIntensity: 0.55, roughness: 0.2, side: T.DoubleSide });   // (con la de yeso, el tímpano de delante es pared, como en Ziordia)
      for (let i = 0; i < N; i++) { const [x0, y0] = curva(i / N), [x1, y1] = curva((i + 1) / N); if (!A.sobreAbierto) tri([[x0, H, za], [x1, H, za], [x1, y1, za], [x0, H, za], [x1, y1, za], [x0, y0, za]], vid); tri([[x0, H, zb], [x1, H, zb], [x1, y1, zb], [x0, H, zb], [x1, y1, zb], [x0, y0, zb]], fondoD); }
      if (A.boveda !== 'yeso') { for (let i = 1; i < 8; i++) { const [x, y] = curva(i / 8); box(0.12, y - H, 0.12, lam, x, H + (y - H) / 2, za + 0.1); }
        box(span, 0.14, 0.14, lam, xm, H + 0.07, za + 0.1); }
    } else if (A.techo === 'sierra') {
      // dientes de sierra (la nave de Peralta): faldones inclinados y, entre uno y otro, el lucernario vertical que mete la
      // luz del norte; cerchas blancas debajo
      const R = 2.4, P = (zb - za) / 5, vid = M({ color: '#e3ecfb', emissive: '#d3def5', emissiveIntensity: 0.6, roughness: 0.2, side: T.DoubleSide });
      const fal = M({ color: '#e4e2dc', roughness: 0.85, side: T.DoubleSide }), bl = M({ color: '#f2f1ec', roughness: 0.5 });
      for (let k = 0; k < 5; k++) { const zA = za + k * P, zB = zA + P;
        tri([[xl, H + R, zA], [xR, H + R, zA], [xR, H, zB], [xl, H + R, zA], [xR, H, zB], [xl, H, zB]], fal);
        if (k < 4) tri([[xl, H, zB], [xR, H, zB], [xR, H + R, zB], [xl, H, zB], [xR, H + R, zB], [xl, H + R, zB]], vid);
        barra(xl, H - 0.4, xR, H - 0.4, zB - 0.2, 0.22, bl); for (let i = 1; i < 6; i++) box(0.1, R + 0.4, 0.1, bl, xl + span * i / 6, H - 0.4 + (R + 0.4) / 2, zA + 0.15);
      }
      tri([[xl, H, za], [xR, H, za], [xR, H + R, za], [xl, H, za], [xR, H + R, za], [xl, H + R, za]], dark);
    } else if (A.techo === 'claraboyas') {
      // plano, de chapa clara, con las claraboyas a lo largo (franjas de luz) y la celosía de acero debajo, de lado a lado
      // cada 3 m (Ogueta)
      box(span, 0.3, z1r - z0r, M({ color: A.techoTono || '#cfd2d6', roughness: 0.85, ...(A.techoTono ? { emissive: A.techoTono, emissiveIntensity: 0.4 } : {}) }), xm, H + 0.15, (za + zb) / 2);
      const luz = M({ color: '#eef4ff', emissive: '#e6eefc', emissiveIntensity: 0.9, roughness: 0.3 });
      for (let k = 0; k < 5; k++) box(span / 9, 0.05, zb - za - 2, luz, xl + span * (0.12 + k * 0.19), H - 0.02, (za + zb) / 2);
      const ac = M({ color: '#9aa1a8', roughness: 0.5, metalness: 0.35 });
      for (let z = 1.5; z < zb - 0.5; z += 3) { box(span - 0.6, 0.12, 0.12, ac, xm, H - 1.0, z); box(span - 0.6, 0.12, 0.12, ac, xm, H - 0.1, z);
        for (let i = 0; i < 10; i++) { const xa = xl + 0.3 + (span - 0.6) * i / 10, xb = xl + 0.3 + (span - 0.6) * (i + 0.5) / 10, xc = xl + 0.3 + (span - 0.6) * (i + 1) / 10; barra(xa, H - 1.0, xb, H - 0.1, z, 0.06, ac); barra(xb, H - 0.1, xc, H - 1.0, z, 0.06, ac); } }
    } else if (A.techo === 'reticula') {
      // plano, de placas cuadradas claras en retícula, con su perfil oscuro y, cada pocas, la luz empotrada (Atano III)
      const ret = canvasTex(T, 512, 512, (c, w, h) => { const n = 8, q = w / n; const TT = A.techoTono ? rgb(A.techoTono) : null; c.fillStyle = TT ? tone(TT, 0.9) : '#d6d9dd'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = TT ? tone(TT, (i * 7 + j * 3) % 5 ? 1 : 0.94) : (i * 7 + j * 3) % 5 ? '#e1e3e6' : '#d2d5d9'; c.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); if (i % 4 === 1 && j % 4 === 1) { c.fillStyle = '#55595f'; c.fillRect(i * q + q * 0.3, j * q + q * 0.3, q * 0.4, q * 0.4); } }
        c.strokeStyle = TT ? tone(TT, 0.7) : '#8d9196'; c.lineWidth = 2; for (let k = 0; k <= n; k++) { c.beginPath(); c.moveTo(k * q, 0); c.lineTo(k * q, h); c.moveTo(0, k * q); c.lineTo(w, k * q); c.stroke(); }
        grain(c, w, h, 3000, 0.03); }, [span / 9.6, (z1r - z0r) / 9.6]);   // (placas de 1,2 m)
      box(span, 0.25, z1r - z0r, M({ map: ret, roughness: 0.8, ...(A.techoTono ? { emissive: '#ffffff', emissiveMap: ret, emissiveIntensity: 0.4 } : {}) }), xm, H + 0.12, (za + zb) / 2);
    } else if (A.techo === 'tablas') {
      // plano, de tablillas de madera barnizada a lo largo, con los focos empotrados (Astelena)
      const tab = canvasTex(T, 512, 512, (c, w, h) => { const n = 32, pw = w / n;
        for (let i = 0; i < n; i++) { const k = 0.86 + ((i * 29) % 9) / 40, TT = A.techoTono ? rgb(A.techoTono) : [150, 98, 58]; c.fillStyle = tone(TT, k); c.fillRect(i * pw, 0, pw - 3, h); c.fillStyle = 'rgba(30,16,6,.6)'; c.fillRect(i * pw + pw - 3, 0, 3, h); }
        grain(c, w, h, 4000, 0.05); }, [4, 6]);
      box(span, 0.25, z1r - z0r, M({ map: tab, roughness: 0.7, ...(A.techoTono ? { emissive: '#ffffff', emissiveMap: tab, emissiveIntensity: 0.45 } : {}) }), xm, H + 0.12, (za + zb) / 2);
    }
    if (A.techo === 'costillas') techoCostillas(this, T, M, { th, xl, xr: xR, xs, H, za, zb, z0: z0r });   // (el del gran pabellón de tu pueblo: obraPueblo.js)
    // (A.lucernas: los lucernarios de un techo plano, de su foto: [desde, hasta] de 0, la pared izquierda, a 1, la de la grada; con sus tramos)
    for (const [k0, k1, n = 5] of A.lucernas || []) { const lz = (zb - za - 2) / n, vl = M({ color: '#f1f6fa', emissive: '#edf4fa', emissiveIntensity: 0.95, roughness: 0.3 });
      for (let i = 0; i < n; i++) box(span * (k1 - k0), 0.05, lz - 0.5, vl, xl + span * (k0 + k1) / 2, H - 0.03, za + 1 + lz * (i + 0.5)).name = 'lucernario'; }
    if (MIT && !TQ) this.miticoSala(T, M, th, { W, H, XL, xs, xr, za, zb, EXT, box });
    const lamps = []; for (const x of TQ ? [-W / 4, W / 4] : OB?.focos === 3 ? [-W / 4, 0, W / 4, xs + 1.6] : [-W / 4, W / 4, xs + 1.6]) for (let z = 2.8; z < EXT - 0.5; z += OB?.focos === 1 ? 8 : 4) lamps.push([x, z]);   // (en el de tu pueblo, según los focos que se le hayan puesto)
    if (A.boveda === 'yeso' || A.sinLuces || MIT?.maqueta) lamps.length = 0;   // (la bóveda de yeso de Ziordia, sin las filas de luces del pabellón; el Navarra Arena, con sus focos)
    const LI = new T.InstancedMesh(lampG, lampM, Math.max(1, lamps.length)), m4 = new T.Matrix4(); if (!lamps.length) LI.count = 0;
    lamps.forEach(([x, z], i) => LI.setMatrixAt(i, m4.makeTranslation(x, H - 1.1, z))); LI.name = 'luces-pabellon'; g.add(LI);
    // (A.balcon: la galería de arriba, a lo largo de la pared de la derecha, como la de la barandilla azul de Olazti: { y, fondo, losa, barandilla, arcos })
    if (A.balcon && !TQ) { const Bc = A.balcon, fb = Bc.fondo || 1.8, xb = xr - fb, bm = M({ color: Bc.barandilla || '#2150c0', roughness: 0.45, metalness: 0.2 }), lz = zb - za, L0 = [], pi = [];
      box(fb, 0.3, lz, M({ color: Bc.losa || '#e8e6e0', roughness: 0.9 }), xr - fb / 2, Bc.y, (za + zb) / 2).name = 'balcon';
      for (const y of [0.22, 0.5, 0.78, 1.05]) L0.push({ w: 0.05, h: 0.05, d: lz, x: xb + 0.05, y: Bc.y + 0.15 + y, z: (za + zb) / 2 });
      for (let z = za + 0.5; z < zb; z += 2) L0.push({ w: 0.06, h: 1.1, d: 0.06, x: xb + 0.05, y: Bc.y + 0.7, z }); for (let z = za + 2; z < zb; z += 5) pi.push({ w: 0.35, h: Bc.y, d: 0.35, x: xb + 0.25, y: Bc.y / 2, z });
      const mr = new T.Mesh(boxesGeo(T, L0), bm); mr.name = 'balcon-barandilla'; g.add(mr); g.add(new T.Mesh(boxesGeo(T, pi), M({ color: Bc.losa || '#e8e6e0', roughness: 0.9 }))); }
    // la grada: escalones de hormigón a lo largo de la contracancha, con su barandilla y los asientos (una sola llamada)
    const z0 = 1.6, z1 = EXT - 1.6, len = z1 - z0;
    // (en un mítico, el piso de arriba: desde la fila SA.fila, todas SA.alto más arriba, con el murete y la barandilla delante,
    // como la grada alta del Atano III; sala.salto)
    const SA = MIT?.salto, alto = (i) => 0.5 + i * RU + (SA && i >= SA.fila ? SA.alto : 0);
    // (A.pie: cubierto pero sin grada —Nagore, Alloz, Igantzi, Berrioplano, Petilla: en sus fotos, el suelo sigue hasta los pilares—: la gente, de pie)
    const SG = !!A.pie && PILOTA && !MIT && !TQ;
    // (y el suelo, el mismo que el de la contracancha, hasta la pared o los pilares: donde iba la grada quedaba un hueco por el que se veía el cielo)
    if (SG) box(xr - (W / 2 + CONTRA) + 0.3, 0.5, zb - za, M({ color: () => th.contra, roughness: 0.85 }), (xr + W / 2 + CONTRA) / 2 + 0.05, -0.245, (za + zb) / 2).name = 'suelo-de-pie';
    if (!TQ && !SG) for (let i = 0; i < FILAS; i++) { const top = alto(i); box(RD, top, len, concrete, xs + i * RD + RD / 2, top / 2, (z0 + z1) / 2); }
    // (el hormigón de los escalones, con su poro; el canto de cada uno, una tira clara (o del color de su foto, gradaCanto);
    // en los dos pasillos, el peldaño de en medio de cada escalón y el pasamanos de acero que sube; y delante, el antepecho:
    // de cristal con su pasamanos, de malla de acero (el Navarra Arena) o un murete pintado, gradaFrente)
    if (!TQ && !SG) { ponRelieve(T, concrete, 'hormigon', len, RD * 2, 0.8);
      const canto = M({ color: MIT?.gradaCanto || A.gradaCanto || '#e9e5dc', roughness: 0.7, ...brilla(A.gradaCanto || '#e9e5dc') }), acero = M({ color: '#b9bdc2', roughness: 0.35, metalness: 0.6 });
      const cantos = [], peld = [], tubos = [];
      for (let i = 0; i < FILAS; i++) cantos.push({ w: 0.06, h: 0.025, d: len, x: xs + i * RD + 0.03, y: alto(i) + 0.0125, z: (z0 + z1) / 2 });
      for (const zp of [z0 + len / 3, z0 + 2 * len / 3]) {
        // (el peldaño, delante de su escalón, sobre el de abajo: estaba metido dentro, con la cara de delante en su mismo plano, y las dos parpadeaban. 29 dic 2026; tools/caras-juntas.mjs)
        for (let i = 1; i < FILAS; i++) { const h = (alto(i) - alto(i - 1)) / 2; peld.push({ w: RD / 2, h, d: 1.0, x: xs + (i - 0.25) * RD, y: alto(i - 1) + h / 2, z: zp }); }
        const yA = alto(0) + 0.95, yB = alto(FILAS - 1) + 0.95, xA = xs + 0.2, xB = xs + (FILAS - 1) * RD + 0.4;
        tubos.push({ w: Math.hypot(xB - xA, yB - yA), h: 0.045, d: 0.045, x: (xA + xB) / 2, y: (yA + yB) / 2, z: zp, rz: Math.atan2(yB - yA, xB - xA) });
        for (let i = 0; i < FILAS; i += 2) { const x = xA + (xB - xA) * i / (FILAS - 1), y = alto(i); tubos.push({ w: 0.04, h: 0.95, d: 0.04, x, y: y + 0.475, z: zp }); }
      }
      const mk = (list, mat, nm) => { const m = new T.Mesh(boxesGeo(T, list), mat); m.receiveShadow = true; m.name = nm; g.add(m); };
      mk(cantos, canto, 'grada-cantos'); mk(peld, M({ color: MIT?.gradaPasillo || A.gradaPasillo || '#a9a7a2', roughness: 0.9 }), 'grada-peldanos'); mk(tubos, acero, 'grada-pasamanos');   // (los peldaños de los pasillos, más claros, como en las fotos)
      const GF2 = MIT?.gradaFrente || A.gradaFrente || 'cristal', yF = 1.05, xF = xs - 0.08;
      if (GF2 === 'nada') { /* (sin antepecho: los escalones empiezan en la contracancha) */ }
      else if (GF2 === 'cristal') { mk([{ w: 0.02, h: yF, d: len, x: xF, y: yF / 2, z: (z0 + z1) / 2 }], M({ color: '#cfe3ea', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }), 'antepecho');
        mk([{ w: 0.06, h: 0.05, d: len, x: xF, y: yF, z: (z0 + z1) / 2 }].concat(Array.from({ length: Math.floor(len / 2.4) + 1 }, (_, k) => ({ w: 0.05, h: yF, d: 0.05, x: xF, y: yF / 2, z: z0 + k * 2.4 }))), acero, 'antepecho-acero'); }
      else if (GF2 === 'malla') {   // (paneles de malla de acero perforada, con su marco, como los del Navarra Arena)
        const mt = canvasTex(T, 256, 128, (c, w, h) => { c.fillStyle = MIT?.gradaFrenteColor || '#d2d5d7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,42,46,.45)'; for (let y = 4; y < h - 4; y += 5) for (let x = (y % 10 ? 0 : 2.5) + 4; x < w - 4; x += 5) { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); }
          c.strokeStyle = '#4a4e53'; c.lineWidth = 7; c.strokeRect(3.5, 3.5, w - 7, h - 7); }, [Math.max(1, Math.round(len / 2)), 1]);
        mk([{ w: 0.04, h: yF, d: len, x: xF, y: yF / 2, z: (z0 + z1) / 2 }], M({ map: mt, roughness: 0.5, metalness: 0.2, emissive: '#ffffff', emissiveMap: mt, emissiveIntensity: 0.12 }), 'antepecho'); }   // (mira a la cancha, de espaldas a la luz: con algo de luz propia, gris claro como en la foto)
      else mk([{ w: 0.18, h: yF, d: len, x: xF - 0.05, y: yF / 2, z: (z0 + z1) / 2 }, { w: 0.26, h: 0.05, d: len, x: xF - 0.05, y: yF + 0.025, z: (z0 + z1) / 2 }], M({ color: typeof GF2 === 'string' && GF2[0] === '#' ? GF2 : '#d9d4ca', roughness: 0.85 }), 'antepecho'); }
    if (SA && !TQ) { const xb = xs + SA.fila * RD, yb = alto(SA.fila), rail = M({ color: SA.barandilla || '#8d9298', roughness: 0.4, metalness: 0.5 });
      box(0.06, 0.06, len, rail, xb + 0.08, yb + 1.0, (z0 + z1) / 2); box(0.04, 0.04, len, rail, xb + 0.08, yb + 0.5, (z0 + z1) / 2);
      for (let z = z0; z <= z1; z += 2) box(0.05, 1.0, 0.05, rail, xb + 0.08, yb + 0.5, z); }
    // (cada asiento: el respaldo detrás y el asiento; dos piezas, cada una una sola llamada). Delante,
    // sin murete: la grada empieza en el primer escalón, todo asientos. Cada asiento, al fondo de su escalón (a 0,56 m del
    // borde): el sentado ocupa medio metro por delante con las rodillas y los pies, que así quedan en su escalón. Antes iba
    // a 0,42 y los pies de la primera fila atravesaban el murete negro (Marcilla, octubre de 2026)
    const seats = []; this.standSpots = this.standSpots && TQ ? this.standSpots : [];
    if (SG) for (let k = 0; k < Math.min(3, FILAS); k++) for (let z = z0 + (k % 2) * 0.31; z < z1; z += 0.62) this.standSpots.push([xs + 0.55 + k * 0.66 + (Math.random() - 0.5) * 0.16, 0, z + (Math.random() - 0.5) * 0.14, -Math.PI / 2]);
    if (!TQ && !SG) for (let i = 0; i < FILAS; i++) for (let z = z0 + 0.35; z < z1 - 0.2; z += 0.52) {
      if (Math.abs(z - (z0 + len / 3)) < 0.5 || Math.abs(z - (z0 + 2 * len / 3)) < 0.5) continue;   // (dos pasillos para subir)
      const x = xs + i * RD + 0.56, y = alto(i); if (!A.bancos) seats.push([x, y, z, i]); this.standSpots.push([x, y + ASIENTO, z, -Math.PI / 2]);   // (la altura del asiento)
    }
    // (A.bancos: sin butacas de plástico, que en los municipales no las hay: el banco corrido de obra o de tablas en cada escalón, del color de su foto)
    if (A.bancos && !TQ && !SG) { const l3 = len / 3, tr = [[z0, z0 + l3 - 0.5], [z0 + l3 + 0.5, z0 + 2 * l3 - 0.5], [z0 + 2 * l3 + 0.5, z1]], pz = [], tb = [];
      for (let i = 0; i < FILAS; i++) for (const [a, b] of tr) { const x = xs + i * RD + 0.58; pz.push({ w: 0.44, h: ASIENTO, d: b - a, x, y: alto(i) + ASIENTO / 2, z: (a + b) / 2 }); tb.push({ w: 0.46, h: 0.04, d: b - a, x: x - 0.01, y: alto(i) + ASIENTO - 0.01, z: (a + b) / 2 }); }
      const mb = new T.Mesh(boxesGeo(T, pz), concrete); mb.receiveShadow = true; mb.name = 'bancos'; g.add(mb); const mt = new T.Mesh(boxesGeo(T, tb), M({ color: A.bancos, roughness: 0.8, ...brilla(A.bancos) })); mt.receiveShadow = true; mt.name = 'bancos-canto'; g.add(mt); }
    if (this.spotsFondo) this.standSpots.push(...this.spotsFondo);   // (el de la grada del fondo, miticoSala)
    // (las del otro color: una de cada once o, en un mítico, las columnas de butacas de su foto, columnas2: [[z0, z1]…], las azules del Ogueta)
    // (o las primeras filas, filas2: las negras de delante del Atano III; y las del piso de arriba, del color de su salto)
    const otra = (z, i, f) => MIT?.columnas2 ? MIT.columnas2.some(([a, b]) => z >= a && z <= b) : MIT?.filas2 ? f < MIT.filas2 : i % 11 === 0;
    if (seats.length) this.butacas(T, M, seats, ASIENTO, (z, i, f) => (SA?.color && f >= SA.fila ? SA.color : otra(z, i, f) ? th.seat2 || verdeDe('#8e6ae8') : th.seat || verdeDe('#5b34c4')), OB?.asiento === 3);
    if (OB?.cintas || OB?.alto) interiorPabellon(this, T, M, { th, W, XF: this.frontisX, XL, xs, xr, za, zb, z0, z1, filas: FILAS, alto, nombre: opts.marcadorTitulo || '', escudo: opts.shield });
    if (OB?.calor) calefaccion(this, T, M, { nivel: OB.calor, W, xr, H, z0, z1, alto: alto(FILAS - 1) });
    if (SG) this.dePie = true; else { this.seated = true; this.sitAdelante = 0.08; this.asiento = ASIENTO; }   // (el público, sentado en sus asientos: con la cadera sobre el asiento, fronton.js)
    this.extent = { x0: XL - 0.9, x1: xr + 0.9, z0: za - 0.6, z1: Math.max(zb + 0.6, this.zFondo || 0) };
    this.platform = { x0: TQ ? -W / 2 : -W / 2 - 0.6, x1: xs, z0: za, z1: zb };   // (se anda por la cancha y la contracancha; la grada, no)
    this.boxes = this.boxes.filter(b => b.d !== L * 0.78);
    if (TQ) this.boxes.push({ x: W / 2 + 0.3, z: (za + zb) / 2, w: 0.6, d: zb - za }, { x: -W / 2 - 0.05, z: EXT / 2, w: 0.1, d: EXT });   // (la pared derecha y la red)
    else this.boxes.push({ x: (xs + xr) / 2, z: (z0 + z1) / 2, w: xr - xs, d: len }, { x: (xr + W / 2 + 0.3) / 2, z: za, w: xr - W / 2 - 0.3, d: 0.6 }, { x: (xr + W / 2 + 0.3) / 2, z: zb, w: xr - W / 2 - 0.3, d: 0.6 });
    this.entry = TQ ? { x: W / 2 - 1, z: EXT - 1.2 } : { x: W / 2 + CONTRA / 2, z: EXT - 1.2 };
    this.hall = true;
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });   // (bajo techo, con la luz del pabellón: sin sombras que crucen la cancha)
  }
  /** Las butacas de una grada: de plástico moldeado, de una pieza, sobre su pie de acero (grada.js), dos llamadas de dibujo. sitios: [x, y del escalón, z, fila, giro]; color(z, i, fila). blandas: con
   *  su cojín y su respaldo acolchados, del color que toque, sobre la butaca oscura */
  butacas(T, M, sitios, alto, color, blandas = false) {
    const g = this.group, m4 = new T.Matrix4(), col = new T.Color(), plastico = M({ color: '#ffffff', roughness: 0.42 }), acero = M({ color: '#a9a8b1', roughness: 0.4, metalness: 0.55 });
    const piezas = [[butacaGeo(T, alto, TEX_K < 1), 'asientos', plastico, blandas ? () => '#2b2c31' : color], [pieGeo(T, alto, boxesGeo), 'patas', acero, null]];
    if (blandas) piezas.push([cojinGeo(T, alto), 'cojines', M({ color: '#ffffff', roughness: 0.96 }), color]);
    for (const [geo, nm, mat, de] of piezas) {
      const SI = new T.InstancedMesh(geo, mat, sitios.length);
      sitios.forEach(([x, y, z, , giro = 0], i) => SI.setMatrixAt(i, m4.makeRotationY(giro).setPosition(x, y, z)));
      if (de) tinta(() => { sitios.forEach(([, , z, f], i) => SI.setColorAt(i, col.set(de(z, i, f)))); SI.instanceColor.needsUpdate = true; });
      SI.receiveShadow = true; SI.name = nm; g.add(SI);
    }
  }
  // ---------- los míticos ----------
  // Lo propio de cada frontón mítico que se copia (data/frontonesMiticos.js, sala): la banda de arriba del frontis y de la
  // pared izquierda, con sus rayas y su letrero (el «Ogueta» de Vitoria), y las cortinas del rebote (la naranja de Ogueta, la
  // azul de Astelena). Planos delante de las paredes del cubierto, en sus medidas de verdad
  miticoSala(T, M, th, { W, H, XL, xs, xr, za, zb, EXT, box }) {
    const C = COURT, S = this.mitico, g = this.group, B = S.banda;
    const plano = (w, h, tex, x, y, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), M({ map: tex, roughness: 0.9, ...(S.luz ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: S.luz } : {}) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
    // (la pared por encima de la que se juega: de y0 a H; abajo, del color de la pared hasta B.desde; la banda, de B.alto, con
    // sus rayas, y por encima, B.arriba hasta el techo. ancho en metros, para que el letrero no salga estirado)
    // (en la pared izquierda la banda empieza justo encima de su chapa de arriba: desde, la altura donde empieza)
    const banda = (ancho, y0, pared, texto, xTexto, desde = S.banda?.desde, izq = false) => canvasTex(T, Math.min(2048, Math.round(ancho * 48)), Math.round((H - y0) * 48), (c, w, h) => {
      const ky = h / (H - y0), Y = (y) => h - (y - y0) * ky, kx = w / ancho;
      c.fillStyle = (izq && B.izqArriba) || B.arriba || '#d8d4cc'; c.fillRect(0, 0, w, h); if (B.muro === 'encofrado') encofrado(c, w, h, ancho, H - y0, B.arriba);
      if (B.lamas) { const pl = B.lamas * kx; for (let x = 0; x < w; x += pl) { c.fillStyle = 'rgba(0,0,0,.38)'; c.fillRect(x, 0, Math.max(1, pl * 0.18), h); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + pl * 0.2, 0, Math.max(1, pl * 0.1), h); } }   // (las lamas verticales de encima, como las grises del Navarra Arena)
      c.fillStyle = pared; c.fillRect(0, Y(desde), w, h - Y(desde));
      const fin = !izq && B.fin != null ? (-(-W / 2 - 0.3) + (this.frontisX ?? W / 2) + B.fin) * kx : w;   // (B.fin: hasta cuántos metros a la derecha del frontis llega. En todas las fotos el color hace una L, encima y al lado; antes cruzaba la nave entera y la cortina subía al techo, como una cruz)
      if (fin < w && B.fuera) { c.fillStyle = B.fuera; c.fillRect(fin, 0, w - fin, h); }
      c.fillStyle = (izq && B.izqColor) || B.color; c.fillRect(0, Y(desde + B.alto), fin, B.alto * ky);
      for (const r of B.rayas || []) { c.fillStyle = r.c; c.fillRect(0, Y(desde + r.y + r.h), w, r.h * ky); }
      // (B.lineas: el nombre en varias líneas, cada una con su letra, como el «BEOTIBAR · TOLOSAKO UDALA · 1890 1988» de Tolosa; B.izq: el de la pared larga, como el «Ogueta»)
      const lineas = texto === 'izq' ? B.izq : texto && B.lineas; if (lineas) { for (const l of lineas) { const F = LETRAS[l.fuente] || LETRAS.palo, px = l.alto * ky; c.font = `${F[1]} ${px}px ${F[0]}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = l.color || B.textoColor || '#ffffff'; c.save(); c.translate((texto === 'izq' ? ancho - 0.2 - l.z : xTexto + (l.x || 0)) * kx, Y(desde + l.y)); c.scale(F[2], 1); if (l.aire) c.letterSpacing = `${l.aire * px}px`; c.fillText(l.t, 0, 0); c.restore(); } }
      else if (texto) { const fs = (B.textoAlto || 0.9) * ky; c.font = `${B.textoEstilo || 'italic 700'} ${fs}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = B.textoColor || '#2a3a8e'; c.fillText(texto, xTexto * kx, Y(desde + (B.textoY ?? B.alto * 0.55))); }
      grain(c, w, h, 2000, 0.03);
    });
    if (B) {
      // la pared izquierda, por encima de su altura de juego, de delante del frontis al rebote
      const yL = C.LEFT_H + 0.2, lenL = EXT + 0.4;
      plano(lenL, H - yL, banda(lenL, yL, th.wall, B.izq ? 'izq' : null, 0, yL, true), XL + 0.01, yL + (H - yL) / 2, lenL / 2 - 0.2, Math.PI / 2);
      // el frontis, por encima de los 10 m, con el letrero en el centro del frontis (x = 0)
      const x0 = -W / 2 - 0.3, x1 = xr, wF = x1 - x0;
      plano(wF, H - C.FRONT_H, banda(wF, C.FRONT_H, th.frontis, B.texto || (B.lineas ? 'lineas' : null), -x0), (x0 + x1) / 2, C.FRONT_H + (H - C.FRONT_H) / 2, za + 0.31, 0);
    }
    // las cortinas, con sus pliegues: la del rebote, si la hay, colgada por encima de él hasta R.rebote; y la del lado derecho
    // del frontis
    const R = S.cortina;
    if (R) {
      // (de un color, la luz de cada pliegue: más claro en el centro y más oscuro en la sombra; sin color-mix, que el lienzo no lo entiende siempre)
      const tono = (hex, k) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), t = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${v.map(x => Math.round(x + (t - x) * a)).join(',')})`; };
      const tela = (w, h) => canvasTex(T, 512, 256, (c, cw, ch) => { const n = Math.max(8, Math.round(w / 0.35)), pw = cw / n;
        for (let i = 0; i < n; i++) { const gr = c.createLinearGradient(i * pw, 0, (i + 1) * pw, 0); gr.addColorStop(0, tono(R.color, -0.12)); gr.addColorStop(0.5, tono(R.color, 0.16)); gr.addColorStop(1, tono(R.color, -0.3)); c.fillStyle = gr; c.fillRect(i * pw, 0, pw + 1, ch); }
        grain(c, cw, ch, 1500, 0.04); });
      // (la del rebote se quita con él cuando la cámara pasa detrás: rebMeshes)
      if (R.rebote != null) { const w = W + 0.6, h = H - R.rebote, m = plano(w, h, tela(w, h), -0.3, R.rebote + h / 2, EXT - 0.03, Math.PI); this.rebMeshes?.push(m); }
      // (la del lado del frontis: colgada del techo a su derecha, sobre la contracancha, de R.ancho metros, hasta R.desde del suelo:
      // la naranja de Ogueta y la azul de Astelena)
      if (R.desde != null) { const xa = PILOTA && R.hasta ? (this.frontisX ?? W / 2) + (R.x || 0) : W / 2 + 0.3, w = R.ancho || 3, h = (R.hasta || H) - R.desde; plano(w, h, tela(w, h), xa + w / 2, R.desde + h / 2, za + 0.32, 0); if (R.hasta) box(w + 0.3, 0.07, 0.07, M({ color: '#8f959b', roughness: 0.4, metalness: 0.5 }), xa + w / 2, R.hasta + 0.05, za + 0.36).name = 'cortina-barra'; }
    }
    // lo que lleva pintado o colgado cada uno, como en sus fotos (S.rotulos): el nombre del pueblo en la pared izquierda (el
    // escudo con «Eibarko Udala» de Astelena, el «Vitoria-Gasteiz» blanco de Ogueta), los carteles de abajo, el mural del
    // pelotari y la pantalla. en: 'izq' (la pared izquierda, z a lo largo) o 'frente' (la pared del frontis a su derecha, x)
    for (const Rt of S.rotulos || []) this.rotulo(T, M, Rt, { W, za, zc: EXT / 2 });
    if (S.gradaFondo) this.gradaFondo(T, M, S, { W, H, xr, EXT });
    // (y lo que solo tiene él, como en sus fotos: salas.js)
    if (S.maqueta === 'navarra-arena') maquetaNavarraArena(this, T, M, { W, H, XL, xr, za, zb, EXT, canvasTex, boxesGeo, ponRelieve, C });
  }
  /** La grada del fondo, detrás y encima del rebote, como la del Atano III: el frente blanco con su barandilla, la red de
   *  delante hasta donde vale el rebote (8,5 m: más abajo, la pelota rebota en ella), los escalones con sus butacas, el techo
   *  de debajo, que se ve desde la cancha, y la pared de los lados y la de detrás, hasta el techo del pabellón */
  gradaFondo(T, M, S, { W, H, xr, EXT }) {
    const G = S.gradaFondo, g = this.group, x0 = -W / 2, x1 = xr, wx = x1 - x0, xm = (x0 + x1) / 2, z0 = EXT + 0.4, D = G.filas * G.fondo, y0 = G.desde;
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    const blanco = M({ color: G.frente || '#f2f2f0', roughness: 0.8 }), gris = M({ color: '#b9bcc2', roughness: 0.95 }), techoM = M({ color: '#3b3e44', roughness: 0.9 }), azul = M({ color: G.pared || '#2f6ed6', roughness: 0.9 });
    const acero = M({ color: '#8d9298', roughness: 0.4, metalness: 0.5 });
    box(wx, 0.3, D + 0.3, techoM, xm, y0 - 0.15, z0 + (D + 0.3) / 2);   // (el techo de debajo)
    box(wx, 1.0, 0.25, blanco, xm, y0 + 0.5, z0 + 0.12);   // (el frente)
    box(wx, 0.05, 0.05, acero, xm, y0 + 1.95, z0 + 0.12);
    for (let x = x0 + 0.2; x < x1; x += 2) box(0.05, 0.95, 0.05, acero, x, y0 + 1.47, z0 + 0.12);   // (la barandilla)
    // (la red, fina, de delante del frente a los 8,5 m del rebote; con el rebote de cristal, que ya llega, no: G.sinRed)
    if (!G.sinRed) { const red = canvasTex(T, 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(30,32,36,.55)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });
    red.wrapS = red.wrapT = T.RepeatWrapping; red.repeat.set(wx / 0.6, (COURT.REBOTE_H - y0) / 0.6);
    const rm = new T.Mesh(new T.PlaneGeometry(wx, COURT.REBOTE_H - y0), calado(T, M, red)); rm.position.set(xm, (y0 + COURT.REBOTE_H) / 2, EXT + 0.05); rm.name = 'red-fondo'; g.add(rm); }
    // los escalones, las butacas y el público, mirando al frontis
    const sp = this.spotsFondo = [], seats = [];
    for (let i = 0; i < G.filas; i++) { const top = y0 + 0.4 + i * G.subida, z = z0 + 0.3 + i * G.fondo; box(wx, top - y0 + 0.3, G.fondo, gris, xm, (top + y0 - 0.3) / 2, z + G.fondo / 2);
      for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.52) { if (Math.abs(x - xm) < 0.5) continue; seats.push([x, top, z + G.fondo - 0.3]); sp.push([x, top + ASIENTO, z + G.fondo - 0.3, Math.PI]); } }   // (con su escalera en medio)
    const sg = new T.BoxGeometry(0.44, 0.08, 0.4).translate(0, ASIENTO - 0.04, 0), bg = new T.BoxGeometry(0.44, 0.44, 0.06).translate(0, ASIENTO + 0.17, 0.2), m4 = new T.Matrix4(), sm = M({ color: () => G.color || '#b8342c', roughness: 0.6 });
    for (const geo of [sg, bg]) { const I = new T.InstancedMesh(geo, sm, seats.length); seats.forEach(([x, y, z], i) => I.setMatrixAt(i, m4.makeTranslation(x, y, z))); I.name = 'butacas-fondo'; g.add(I); }
    // las paredes de los lados y la de detrás, y el techo encima, como el del pabellón
    const zE = z0 + D + 0.3;
    box(0.6, H, zE - z0, azul, x1 + 0.3, H / 2, (z0 + zE) / 2); box(0.62, H, zE - z0, azul, x0 - 0.29, H / 2, (z0 + zE) / 2);   // (los lados: el de la pared izquierda, por dentro de la de detrás del rebote)
    box(wx + 1.2, H, 0.6, azul, xm, H / 2, zE + 0.3);
    if (!G.sinTecho) box(wx + 1.2, 0.3, zE - z0 + 0.6, M({ color: '#a7abb1', roughness: 0.9 }), xm, H + 0.15, (z0 + zE) / 2);   // (el techo, claro como el del pabellón; en el de tu pueblo sigue el suyo)
    this.zFondo = zE + 1;   // (hasta dónde llega el pabellón: buildHall, extent)
  }
  /** Lo que tiene cada frontón de verdad al aire libre en su foto (data/frontonArq.js, x.adornos): los pilares de piedra a
   *  los lados del frontis (Nazar), el pelotari pintado en él (Asarta), el remate escalonado de encima (Fontellas), los muros
   *  de piedra escalonados de al lado (Izco) */
  adornos(T, M, th, lista, { W, CONTRA, EXT }) {
    const g = this.group, C = COURT;
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const piedra = (col, w, h) => M({ map: canvasTex(T, Math.max(64, Math.round(w * 40)), Math.max(64, Math.round(h * 40)), (c, cw, ch) => { ashlar(c, cw, ch, w, h, col); weather(c, cw, ch, h, w); }), roughness: 0.92 });
    for (const A of lista) {
      if (A.tipo === 'pilares') {   // (de sillería, de arriba abajo, un poco más altos que el frontis)
        const h = C.FRONT_H + 0.5, mat = piedra(A.color || '#9a958c', 1.1, h);
        box(1.1, h, 1.3, mat, -W / 2 - 0.6 - 0.55, h / 2, -0.4); box(1.1, h, 1.3, mat, W / 2 + CONTRA + 1.2 + 0.55, h / 2, -0.4);
      } else if (A.tipo === 'escudo') {   // (el escudo pintado en el frontis, como el de Mirafuentes: su dibujo, salas.js ESCUDOS_FOTO)
        this.rotulo(T, M, { en: 'frontis', tipo: 'dibujo', dibujo: A.dibujo, x: A.x ?? 0, y: A.y ?? 8, ancho: (A.alto || 1.2) * 0.86, alto: A.alto || 1.2, gastado: false }, { W, za: 0 });
      } else if (A.tipo === 'pintura') {   // (el pelotari pintado en blanco)
        this.rotulo(T, M, { en: 'frontis', tipo: 'mural', x: A.x ?? 3.2, y: A.y ?? 7.6, ancho: A.ancho || 1.1, alto: A.alto || 1.7, color: A.color || '#f4f2ee' }, { W, za: 0 });
      } else if (A.tipo === 'remate') {   // (encima del frontis, tres cuerpos cada vez más estrechos, de su piedra, con su albardilla)
        const col = A.color || th.stone || '#a8744e', w0 = W + 0.6;
        [[w0, 1.2], [w0 * 0.7, 1.2], [w0 * 0.4, 1.1]].reduce((y, [w, h]) => { box(w, h, 0.8, piedra(col, w, h), -0.3, y + h / 2, -0.4); box(w + 0.2, 0.14, 0.95, M({ color: '#c9b49a', roughness: 0.85 }), -0.3, y + h + 0.07, -0.4); return y + h + 0.14; }, C.FRONT_H + 0.24);
      } else if (A.tipo === 'contrafuertes') {   // (a los dos lados del frontis suelto, de piedra y en cuña, hasta media altura: los de Nazar)
        const h = A.alto || 4.6, an = A.ancho || 1.7, mat = piedra(A.color || '#a58a62', an, h);
        for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(s * an, 0); sh.lineTo(s * 0.45, h); sh.lineTo(0, h); sh.closePath();
          const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }), mat); m.position.set(s < 0 ? -W / 2 - 0.6 : W / 2 + (A.pegado ? 0 : CONTRA + 1.2), 0, -0.85); m.castShadow = true; m.receiveShadow = true; m.name = 'contrafuerte'; g.add(m); }
      } else if (A.tipo === 'fronton') {   // (el remate curvo de encima del frontis, con su placa: Igal, Sartaguda)
        const w = A.ancho || W * 0.42, h = A.alto || 1.3, sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, h * 0.3); sh.quadraticCurveTo(-w * 0.32, h * 0.34, -w * 0.25, h * 0.7); sh.quadraticCurveTo(0, h * 1.25, w * 0.25, h * 0.7); sh.quadraticCurveTo(w * 0.32, h * 0.34, w / 2, h * 0.3); sh.lineTo(w / 2, 0); sh.closePath();
        const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false }), M({ color: A.color || th.frontis || th.stone || '#8a8a84', roughness: 0.9 })); m.position.set(A.x ?? -0.3, C.FRONT_H + 0.2, -0.75); m.castShadow = true; m.name = 'remate'; g.add(m);
        if (A.placa !== false) box(w * 0.22, h * 0.22, 0.04, M({ color: A.placa || '#d8d4c8', roughness: 0.8 }), A.x ?? -0.3, C.FRONT_H + 0.2 + h * 0.5, -0.03);
        if (A.losa) box(w + 0.25, 0.2, 1.1, M({ color: A.losa, roughness: 0.8 }), A.x ?? -0.3, C.FRONT_H + 0.36, -0.4);   // (la losa clara de su base: Igal)
      } else if (A.tipo === 'arco') {   // (el remate en arco de Irurita, de su misma piedra: en los lados, unas hiladas; en medio, el arco que sube; con la albardilla y dos pináculos)
        const h = A.alto || 2.3, w = W + 0.6, col = A.color || th.stone || '#66504a', N = 36, yA = (u) => 0.35 + (h - 0.35) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.08) / 0.84)))), 1.25), sh = new T.Shape(); sh.moveTo(-w / 2, 0); for (let i = 0; i <= N; i++) sh.lineTo(-w / 2 + w * i / N, yA(i / N)); sh.lineTo(w / 2, 0); sh.closePath();
        const gA = new T.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false }), uvA = gA.attributes.uv, pA = gA.attributes.position; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, (pA.getX(i) + w / 2) / w, pA.getY(i) / h);
        const m = new T.Mesh(gA, piedra(col, w, h)); m.position.set(-0.3, C.FRONT_H + 0.2, -0.8); m.castShadow = true; m.name = 'remate'; g.add(m);
        const alb = M({ color: A.albardilla || '#b9b0a4', roughness: 0.9 }); for (let i = 0; i < N; i++) { const x0 = -w / 2 + w * i / N, x1 = -w / 2 + w * (i + 1) / N, y0 = yA(i / N), y1 = yA((i + 1) / N), q = new T.Mesh(new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + 0.03, 0.14, 0.95), alb); q.position.set((x0 + x1) / 2 - 0.3, C.FRONT_H + 0.2 + (y0 + y1) / 2 + 0.06, -0.4); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); q.name = 'remate'; g.add(q); }
        for (const x of [-w / 2 + 0.35, w / 2 - 0.35]) { box(0.36, 0.3, 0.36, alb, x - 0.3, C.FRONT_H + 0.82, -0.4); const cn = new T.Mesh(new T.ConeGeometry(0.2, 0.9, 4), alb); cn.position.set(x - 0.3, C.FRONT_H + 1.4, -0.4); cn.castShadow = true; g.add(cn); }
      } else if (A.tipo === 'alas') {   // (las alas de Leitza: a los dos lados del frontis, dos paños más bajos de su misma sillería, con su albardilla)
        const h = A.alto || 5.4, an = A.ancho || 3.6, mat = piedra(A.color || th.stone || '#8b8c90', an, h), alb = M({ color: '#a9a9a8', roughness: 0.9 });
        for (const x of [-W / 2 - 0.6 - an / 2, W / 2 + (A.derecha ?? CONTRA + 1.2) + an / 2]) { box(an, h, 0.8, mat, x, h / 2, -0.55).name = 'ala'; box(an + 0.1, 0.16, 0.95, alb, x, h + 0.08, -0.55); }
      } else if (A.tipo === 'blason') {   // (el escudo de piedra de encima del frontis, en su peana, con la corona: el de Leitza)
        const mt = piedra(A.color || '#8f8f92', 1.4, 1.6), cl = M({ color: '#a7a6a4', roughness: 0.95 }), y0 = C.FRONT_H + 0.24; box(2.6, 0.35, 0.8, cl, -0.3, y0 + 0.17, -0.4); box(1.3, 1.5, 0.5, mt, -0.3, y0 + 1.1, -0.4).name = 'blason'; box(1.5, 0.16, 0.62, cl, -0.3, y0 + 1.92, -0.4);
        const e = canvasTex(T, 256, 300, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#9a9a9a'; c.strokeStyle = '#4e4e52'; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.14, h * 0.22); c.lineTo(w * 0.86, h * 0.22); c.lineTo(w * 0.86, h * 0.62); c.quadraticCurveTo(w * 0.84, h * 0.86, w * 0.5, h * 0.97); c.quadraticCurveTo(w * 0.16, h * 0.86, w * 0.14, h * 0.62); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.5, h * 0.22); c.lineTo(w * 0.5, h * 0.95); c.moveTo(w * 0.14, h * 0.56); c.lineTo(w * 0.86, h * 0.56); c.stroke(); c.fillStyle = '#6a6a6e'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w * (0.22 + i * 0.14), h * 0.1, w * 0.045, 0, 7); c.fill(); } c.fillRect(w * 0.18, h * 0.13, w * 0.64, h * 0.05); });
        const pl = new T.Mesh(new T.PlaneGeometry(1.15, 1.35), M({ map: e, transparent: true, roughness: 0.95 })); pl.position.set(-0.3, y0 + 1.1, -0.14); g.add(pl);
      } else if (A.tipo === 'pinaculos') {   // (Fontellas, restaurado: tres machones de ladrillo encima del frontis, con su remate en punta)
        const col = A.color || '#a8603f', tap = M({ color: '#c9b49a', roughness: 0.9 }), lad = M({ map: canvasTex(T, 128, 192, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); const B0 = rgb(col); for (let y = 0, j = 0; y < h; y += 10, j++) for (let x = -(j % 2) * 14; x < w; x += 28) { c.fillStyle = tone(B0, 0.86 + ((x * 7 + j * 13) % 11) / 38); c.fillRect(x + 1, y + 1, 26, 8); } c.fillStyle = 'rgba(214,196,170,.35)'; for (let y = 0; y < h; y += 10) c.fillRect(0, y, w, 1.6); }), roughness: 0.92 });
        box(W + 0.7, 0.22, 0.9, tap, -0.3, C.FRONT_H + 0.3, -0.4); for (const u of [-0.42, 0, 0.42]) { const x = -0.3 + u * W, al = u ? 1.5 : 1.9; box(0.9, al, 0.75, lad, x, C.FRONT_H + 0.4 + al / 2, -0.4).name = 'pinaculo'; box(1.1, 0.14, 0.92, tap, x, C.FRONT_H + 0.47 + al, -0.4); const cn = new T.Mesh(new T.ConeGeometry(0.5, 0.7, 4), tap); cn.rotation.y = Math.PI / 4; cn.position.set(x, C.FRONT_H + 0.88 + al, -0.4); cn.castShadow = true; g.add(cn); }
      } else if (A.tipo === 'murete') {   // (el murete bajo del lado derecho, con los postes blancos de los cuadros: el de Galbarra)
        const h = A.alto || 1.5, x = W / 2 + CONTRA + 0.25, z1 = Math.min(EXT, A.largo || 26), mat = M({ color: A.color || th.wall || '#2e6a50', roughness: 0.9 });
        box(0.4, h, z1, mat, x + 0.2, h / 2, z1 / 2).name = 'murete'; box(0.5, 0.08, z1, M({ color: A.remate || '#c9c6bc', roughness: 0.85 }), x + 0.2, h + 0.04, z1 / 2);
        const bl = new T.MeshBasicMaterial({ color: A.postes || '#f1efe8' }); for (let z = 3.5; z < z1; z += 3.5) { box(0.02, h * 0.82, 0.07, bl, x - 0.011, h * 0.41, z); const d = new T.Mesh(new T.CircleGeometry(0.11, 16), bl); d.rotation.y = -Math.PI / 2; d.position.set(x - 0.012, h * 0.9, z); g.add(d); }
      } else if (A.tipo === 'casa') {   // (la casa pegada al frontis por su izquierda, con su zócalo, su puerta, sus ventanas y su tejado: Marañón, Genevilla)
        const an = A.ancho || 8.5, h = A.alto || 7.2, fo = A.fondo || 7, x1 = -W / 2 - 0.6, col = A.color || '#f0eee8';
        const fach = canvasTex(T, 512, 512, (c, cw, ch) => { c.fillStyle = col; c.fillRect(0, 0, cw, ch); grain(c, cw, ch, 5000, 0.04);
          if (A.zocalo) { c.fillStyle = A.zocalo; c.fillRect(0, ch * (1 - (A.zocaloAlto || 1.6) / h), cw, ch); }
          const vent = (u, v, w, hh, cc = '#1c1c1e') => { c.fillStyle = A.marco || 'rgba(0,0,0,.25)'; c.fillRect((u - w / 2 - 0.08) / an * cw, ch - (v + hh + 0.08) / h * ch, (w + 0.16) / an * cw, (hh + 0.16) / h * ch); c.fillStyle = cc; c.fillRect((u - w / 2) / an * cw, ch - (v + hh) / h * ch, w / an * cw, hh / h * ch); };
          for (const [u, v] of A.ventanas || [[an * 0.62, 4.4], [an * 0.62, 2.2]]) vent(u, v, 1.0, 1.3);
          for (const u of A.puertas || [an * 0.7]) vent(u, 0, 1.0, 2.1, A.puerta || '#3a2a22');
          if (A.balcon) { const [u, v, w] = A.balcon; c.fillStyle = '#8a4a2a'; c.fillRect((u - w / 2) / an * cw, ch - (v + 0.08) / h * ch, w / an * cw, 0.14 / h * ch); c.strokeStyle = '#2a2a2c'; c.lineWidth = 2; for (let k = 0; k <= 18; k++) { const X = (u - w / 2 + w * k / 18) / an * cw; c.beginPath(); c.moveTo(X, ch - v / h * ch); c.lineTo(X, ch - (v + 0.95) / h * ch); c.stroke(); } c.strokeRect((u - w / 2) / an * cw, ch - (v + 0.95) / h * ch, w / an * cw, 0.95 / h * ch);
            for (let k = 0; k < 26; k++) { c.fillStyle = ['#e8e4dc', '#d85a8a', '#e8c23a', '#5a9a4a', '#c8322c'][k % 5]; c.beginPath(); c.arc((u - w / 2 + w * ((k * 37) % 26) / 26) / an * cw, ch - (v + 0.95 + ((k * 13) % 5) * 0.04) / h * ch, 5, 0, 7); c.fill(); } }
          if (A.mural) { const [u, v, w, hh] = A.mural; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { c.fillStyle = ['#e8c23a', '#4a78c8', '#e8e4dc', '#3a6aa8'][(i + j) % 4]; c.fillRect((u - w / 2 + w * i / 5) / an * cw + 1, ch - (v + hh - hh * j / 2) / h * ch + 1, w / 5 / an * cw - 2, hh / 2 / h * ch - 2); } } });
        const mF = M({ map: fach, roughness: 0.92 }), mL = M({ color: col, roughness: 0.92 });
        const casa = new T.Mesh(new T.BoxGeometry(an, h, fo), [mL, mL, mL, mL, mF, mL]); casa.position.set(x1 - an / 2, h / 2, -0.4 - fo / 2 + (A.sale ?? 0.4)); casa.castShadow = true; casa.receiveShadow = true; casa.name = 'casa'; g.add(casa);
        const tj = M({ color: A.teja || '#8a4a34', roughness: 0.9, side: T.DoubleSide }), tejado = new T.Mesh(new T.BoxGeometry(an + 0.7, 0.16, fo + 0.9), tj); tejado.position.set(x1 - an / 2, h + 0.5, casa.position.z); tejado.rotation.x = -0.16; tejado.castShadow = true; g.add(tejado);
        if (A.banco) { const bm = M({ color: A.banco === true ? '#a8262c' : A.banco, roughness: 0.7 }), zb0 = casa.position.z + fo / 2 + 0.35; box(2.4, 0.07, 0.42, bm, x1 - an * 0.55, 0.46, zb0); box(2.4, 0.3, 0.06, bm, x1 - an * 0.55, 0.78, zb0 - 0.2); for (const dx of [-1, 1]) box(0.07, 0.46, 0.4, bm, x1 - an * 0.55 + dx, 0.23, zb0); }
      } else if (A.tipo === 'torre') {   // (la torre de mampostería con las esquinas de sillares rojizos, pegada al frontis por su derecha: la de Asarta)
        const an = A.ancho || 5.5, h = A.alto || 13, fo = A.fondo || 6, col = A.color || '#9a8f80', x0 = W / 2 + (A.pegado === false ? CONTRA + 1.2 : 0);
        const tx = canvasTex(T, 512, 1024, (c, cw, ch) => { ashlar(c, cw, ch, an, h, col, null, A.paleta || ['#a39886', '#8f8474', '#b0a594', '#7f7568', '#9a8a7a'], [0.14, 0.1, 0.2, 0.3], A.llaga || '#c6bca8', 2, 0.1);
          const qw = 0.55 / an * cw; for (let y = 0, k = 0; y < h; y += 0.36, k++) { c.fillStyle = k % 2 ? '#7a4a40' : '#8a5548'; const w2 = qw * (k % 2 ? 1 : 0.62); c.fillRect(0, ch - (y + 0.34) / h * ch, w2, 0.32 / h * ch); c.fillRect(cw - w2, ch - (y + 0.34) / h * ch, w2, 0.32 / h * ch); } });
        const mt = M({ map: tx, roughness: 0.95 }); const t = new T.Mesh(new T.BoxGeometry(an, h, fo), [mt, mt, mt, mt, mt, mt]); t.position.set(x0 + an / 2, h / 2, -0.4 - fo / 2 + (A.sale ?? 1.2)); t.castShadow = true; t.receiveShadow = true; t.name = 'torre'; g.add(t);
        // (pano: entre el frontis y la torre, la misma pared; y la cara de la torre que da a la cancha, lisa como ella, con su ventana de sillares y el pelotari pintado de blanco: Asarta)
        if (A.pano) { const zp = -0.4 + (A.sale ?? 1.2), mP = M({ map: canvasTex(T, 256, 512, (c, cw, ch) => { c.fillStyle = A.pano; c.fillRect(0, 0, cw, ch); grain(c, cw, ch, 5000, 0.05); grain(c, cw, ch, 2000, 0.05, false); weather(c, cw, ch, C.FRONT_H, x0 - W / 2, false, false); }), roughness: 0.92 }); box(x0 - W / 2, C.FRONT_H, 0.8, mP, (x0 + W / 2) / 2, C.FRONT_H / 2, -0.42).name = 'pano';
          const an2 = zp + 0.4, lado = canvasTex(T, 512, 1024, (c, cw, ch) => { const kx = cw / an2, ky = ch / h; c.fillStyle = A.pano; c.fillRect(0, 0, cw, ch); grain(c, cw, ch, 9000, 0.05); grain(c, cw, ch, 3000, 0.05, false); weather(c, cw, ch, h, an2, false, false); const vx = an2 * 0.34, vy = 6.4; c.fillStyle = '#8a5a4a'; c.fillRect((vx - 0.62) * kx, ch - (vy + 1.35) * ky, 1.24 * kx, 1.75 * ky); c.fillStyle = '#6e4438'; for (let k = 0; k < 4; k++) c.fillRect((vx - 0.62) * kx, ch - (vy + 1.35 - k * 0.44) * ky, 1.24 * kx, 2); c.fillStyle = '#2a2220'; c.fillRect((vx - 0.32) * kx, ch - (vy + 1.0) * ky, 0.64 * kx, 0.98 * ky); });
          const cara = new T.Mesh(new T.PlaneGeometry(an2, h), M({ map: lado, roughness: 0.92, emissive: A.pano, emissiveIntensity: 0.16 })); cara.rotation.y = -Math.PI / 2; cara.position.set(x0 - 0.015, h / 2, an2 / 2); cara.receiveShadow = true; cara.name = 'pano'; g.add(cara);
          const n0 = g.children.length; this.rotulo(T, M, { en: 'frontis', tipo: 'mural', x: 0, y: 0, ancho: 1.7, alto: 2.6, color: '#eef0f4' }, { W, za: 0 }); const pm = g.children[n0]; if (pm) { pm.rotation.y = -Math.PI / 2; pm.position.set(x0 - 0.03, 4.0, an2 * 0.42); } }
      } else if (A.tipo === 'muros') {   // (a los dos lados, fuera de la cancha: muros de piedra que bajan en escalones hacia la plaza)
        const mat = piedra(A.color || '#a8936e', 2, 6);
        for (const x of [-W / 2 - 3.4 - 1.1, W / 2 + CONTRA + (this.gradaW ?? 3.3) + 0.3]) [[6, 0], [4.2, 2.2], [2.4, 4.4]].forEach(([h, z]) => box(0.9, h, 2.2, mat, x, h / 2, z + 1.1));
      }
    }
  }
  /** Un rótulo de un mítico: texto en una o varias líneas (con su escudo si lo lleva), un cartel con su fondo, el mural de un
   *  pelotari o una pantalla; en un plano pegado a la pared, del tamaño que mide de verdad (en metros) */
  rotulo(T, M, Rt, { W, za, zc = null }) {
    const K = Rt.tipo === 'gobierno' ? 190 : 96, lineas = Rt.lineas || [], tipo = Rt.tipo || 'texto';
    const FU = { serif: 'Georgia, "Times New Roman", serif', cond: '"MZ Cond", "Arial Narrow", Impact, sans-serif', sans: '"Arial Black", "Helvetica Neue", Arial, sans-serif' };
    // (y las de los rótulos de verdad, LETRAS: con su peso y lo que se estrechan)
    const LL = (l) => LETRAS[l.fuente || Rt.fuente] || null, sxL = (l) => LL(l)?.[2] ?? 1;
    const fuente = (px, l) => LL(l) ? `${LL(l)[1]} ${px}px ${LL(l)[0]}` : `${l.peso || Rt.peso || '800'} ${px}px ${FU[l.fuente || Rt.fuente] || FU.sans}`;
    // (lo que mide: el ancho de las líneas, o el que diga; el alto, el de las líneas con su interlineado, o el que diga)
    const mc = document.createElement('canvas').getContext('2d');
    const anchoL = (l) => { mc.font = fuente(100, l); return mc.measureText(l.t).width / 100 * l.alto * sxL(l); };
    // (el escudo encima del texto, o a su izquierda: escudo.lado 'izq', el de Donostia del Atano III)
    const EL = Rt.escudo?.lado === 'izq', esc = Rt.escudo ? Rt.escudo.alto : 0, pad = Rt.fondo ? (Rt.pad ?? 0.12) : 0.04, altoT = lineas.reduce((s, l) => s + l.alto * 1.18, 0);
    const h = Rt.alto || (EL ? Math.max(altoT, esc) : altoT + esc) + 2 * pad, wm = Rt.marca ? h * 0.32 : 0, we = EL ? esc * 0.85 : 0;   // (marca: el signo grande a la derecha, el «!» de Ogueta)
    const w = Rt.ancho || Math.max(0.2, ...lineas.map(anchoL)) + 2 * pad + wm + we;
    const tex = canvasTex(T, Math.min(2048, Math.round(w * K)), Math.min(2048, Math.round(h * K)), (c, cw, ch) => {
      const k = cw / w; c.clearRect(0, 0, cw, ch);
      if (Rt.fondo) { c.fillStyle = Rt.fondo; c.fillRect(0, 0, cw, ch); if (Rt.borde) { c.strokeStyle = Rt.borde; c.lineWidth = 0.03 * k; c.strokeRect(0.015 * k, 0.015 * k, cw - 0.03 * k, ch - 0.03 * k); } }
      if (tipo === 'gobierno') {   // (el del Navarra Arena: «Gobierno de Navarra», el escudo de cadenas, «Nafarroako Gobernua» y la Agenda 2030)
        const col = Rt.color || '#eef0ec', fs = ch * 0.2, F = `700 ${fs}px ${LETRAS.palo[0]}`; c.font = F; c.fillStyle = col; c.textBaseline = 'middle';
        c.textAlign = 'right'; c.fillText('Gobierno', cw * 0.355, ch * 0.36); c.fillText('de Navarra', cw * 0.355, ch * 0.64);
        escudoCadenas(c, cw * 0.43, ch * 0.08, ch * 0.86, col);
        c.textAlign = 'left'; c.fillText('Nafarroako', cw * 0.505, ch * 0.36); c.fillText('Gobernua', cw * 0.505, ch * 0.64);
        c.fillRect(cw * 0.735, ch * 0.22, Math.max(2, cw * 0.002), ch * 0.56);
        agenda2030(c, cw * 0.8, ch * 0.3, ch * 0.13, col);
        return;
      }
      if (tipo === 'dibujo') { ESCUDOS_FOTO[Rt.dibujo]?.(c, cw / 2, ch * 0.02, ch * 0.96); return; }
      if (tipo === 'pantalla') { c.fillStyle = '#121418'; c.fillRect(0, 0, cw, ch); const gr = c.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, '#2a3340'); gr.addColorStop(1, '#0c0f14'); c.fillStyle = gr; c.fillRect(0.05 * k, 0.05 * k, cw - 0.1 * k, ch - 0.1 * k); return; }
      if (tipo === 'mural') {
        // (el pelotari pintado en la pared, de blanco con sombra gris, en el momento de pegar: el brazo arriba, la pierna atrás)
        const X = (x) => x * cw, Y = (y) => y * ch, L = (pts, wd, col) => { c.strokeStyle = col; c.lineWidth = wd * cw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke(); };
        for (const [col, o] of [['rgba(80,80,90,.35)', 0.012], [Rt.color || '#f4f2ee', 0]]) { c.save(); c.translate(o * cw, o * ch);
          L([[0.46, 0.62], [0.30, 0.80], [0.18, 0.97]], 0.1, col); L([[0.50, 0.62], [0.62, 0.79], [0.66, 0.97]], 0.1, col);   // (las piernas)
          L([[0.47, 0.30], [0.48, 0.62]], 0.19, col);   // (el cuerpo)
          L([[0.47, 0.33], [0.66, 0.20], [0.82, 0.05]], 0.08, col); L([[0.45, 0.34], [0.30, 0.44], [0.20, 0.40]], 0.075, col);   // (los brazos)
          c.fillStyle = col; c.beginPath(); c.arc(X(0.47), Y(0.21), 0.085 * cw, 0, Math.PI * 2); c.fill(); c.restore(); }
        c.fillStyle = '#c8322c'; c.fillRect(X(0.4), Y(0.52), 0.16 * cw, 0.03 * ch);   // (el gerriko rojo)
        return;
      }
      let y = pad * k;
      if (Rt.escudo) {
        // (el escudo de armas, dorado, con su corona: la silueta, sin inventar los cuarteles)
        const e = Rt.escudo.alto * k, ew = e * 0.72, cx = EL ? (pad + we / 2) * k : cw / 2, top = (EL ? (h - esc) / 2 * k : y) + e * 0.22;
        const ES = Rt.escudo, tz = ES.trazo || '#7a5a12'; c.fillStyle = ES.color || '#d9b23a'; c.strokeStyle = tz; c.lineWidth = e * 0.035;
        c.beginPath(); c.moveTo(cx - ew / 2, top); c.lineTo(cx + ew / 2, top); c.lineTo(cx + ew / 2, top + e * 0.42); c.quadraticCurveTo(cx + ew / 2, top + e * 0.72, cx, top + e * 0.78); c.quadraticCurveTo(cx - ew / 2, top + e * 0.72, cx - ew / 2, top + e * 0.42); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = ES.interior || 'rgba(122,90,18,.7)'; c.lineWidth = e * 0.02; c.beginPath(); c.moveTo(cx - ew * 0.38, top + e * 0.06); c.lineTo(cx + ew * 0.38, top + e * 0.06); c.lineTo(cx + ew * 0.38, top + e * 0.4); c.quadraticCurveTo(cx + ew * 0.38, top + e * 0.64, cx, top + e * 0.69); c.quadraticCurveTo(cx - ew * 0.38, top + e * 0.64, cx - ew * 0.38, top + e * 0.4); c.closePath(); c.stroke();
        // (el barco del escudo de Donostia, en línea: el casco, el mástil y la vela; ES.barco)
        if (ES.barco) { c.strokeStyle = ES.interior; c.lineWidth = e * 0.03; c.beginPath(); c.moveTo(cx - ew * 0.26, top + e * 0.42); c.quadraticCurveTo(cx, top + e * 0.56, cx + ew * 0.26, top + e * 0.42); c.closePath(); c.moveTo(cx, top + e * 0.42); c.lineTo(cx, top + e * 0.14); c.lineTo(cx + ew * 0.2, top + e * 0.36); c.lineTo(cx, top + e * 0.36); c.stroke(); }
        c.strokeStyle = tz; c.lineWidth = e * 0.035;
        c.fillStyle = ES.color || '#d9b23a'; c.beginPath(); c.moveTo(cx - ew * 0.38, top - e * 0.02); for (let i = 0; i <= 4; i++) { const xx = cx - ew * 0.38 + i * ew * 0.19; c.lineTo(xx, top - e * (i % 2 ? 0.12 : 0.2)); } c.lineTo(cx + ew * 0.38, top - e * 0.02); c.closePath(); c.fill(); c.stroke();
        if (EL) y = (h - altoT) / 2 * k; else y += e;
      }
      c.textBaseline = 'middle';
      for (const l of lineas) { const px = l.alto * k; c.font = fuente(px, l); c.textAlign = l.al || Rt.al || 'center';
        const x = c.textAlign === 'left' ? (pad + we + (EL ? 0.12 : 0)) * k : c.textAlign === 'right' ? cw - (pad + wm) * k : (cw - wm * k + we * k) / 2;
        c.fillStyle = l.color || Rt.color || '#fbf8f0'; c.save(); c.translate(x, y + l.alto * 0.59 * k); c.scale(sxL(l), 1);
        if (l.grueso) { c.strokeStyle = c.fillStyle; c.lineWidth = l.alto * k * l.grueso; c.lineJoin = 'round'; c.strokeText(l.t, 0, 0); }   // (grueso: la letra engordada, si la de la foto es negra y la fuente solo tiene fina)
        c.fillText(l.t, 0, 0); c.restore(); y += l.alto * 1.18 * k; }
      if (Rt.marca) { c.font = fuente(h * 0.98 * k, {}); c.textAlign = 'center'; c.fillStyle = Rt.color || '#fbf8f0'; c.fillText(Rt.marca, cw - wm * k / 2, ch * 0.53); }
      if (Rt.gastado !== false && !Rt.fondo) { c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < cw * ch / 900; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + (i * 37 % 50) / 100})`; c.fillRect((i * 7919) % cw, (i * 104729) % ch, 2, 2); } c.globalCompositeOperation = 'source-over'; }
    });
    // (Rt.luz: algo de luz propia, para el letrero blanco que en la foto se lee nítido aunque la nave esté a media luz)
    const m = new T.Mesh(new T.PlaneGeometry(w, h), M({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.85, depthWrite: !!Rt.fondo || tipo === 'pantalla', ...(Rt.luz ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: Rt.luz } : {}) }));
    // (en la pared izquierda, el escudo y el nombre, en su centro, como el letrero de los demás; la pantalla, donde está)
    if (Rt.en === 'izq') { m.position.set(-W / 2 + 0.016, Rt.y, zc != null && tipo !== 'pantalla' ? zc + (Rt.dz || 0) : Rt.z); m.rotation.y = Math.PI / 2; }
    else if (Rt.en === 'frontis') { m.position.set(Rt.x, Rt.y, 0.02); }   // (sobre el frontis: lo de su chapa de abajo)
    else { m.position.set(Rt.x, Rt.y, za + 0.36); }   // (dos centímetros por delante del marco: en su mismo plano, parpadeaba)
    m.name = 'rotulo'; m.renderOrder = 2; this.group.add(m);
  }
  // ---------- el Beti Jai ----------
  // El Beti Jai de Madrid (1894, Joaquín Rucoba), como en las fotos del autor y su ficha de Wikipedia: al aire libre; la grada
  // rodea la cancha por la derecha y el fondo en media elipse, con cuatro plantas (los escalones de abajo y tres galerías con
  // sus bancos), las barandillas blancas de forja, las columnas de hierro rojizas que suben de planta en planta y los techos
  // de madera clara; detrás, la pared del edificio; y junto al frontis, la fachada neomudéjar de ladrillo rojo y estuco blanco
  // con sus ventanas de arco. El público, en todas las plantas (standSpots)
  betiJai(T, M, th, { W, CONTRA, EXT }) {
    const g = this.group, xg = W / 2 + CONTRA + 0.6, xl = -W / 2 - 0.6, zc = EXT + 0.6, xc = (xg + xl) / 2, rx = (xg - xl) / 2, rz = 7.5, D = 4.2, TOP = 13.4;
    // el borde de la grada que da a la cancha: recto por la derecha y en media elipse por detrás del rebote
    const P = []; for (let z = 0.05; z < zc - 0.01; z += 1.0) P.push([xg, z]);   // (pegada a la fachada, junto al frontis)
    for (let k = 0; k <= 28; k++) { const t = Math.PI * k / 28; P.push([xc + rx * Math.cos(t), zc + rz * Math.sin(t)]); }
    const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; });   // (hacia fuera)
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = (i, o) => [P[i][0] + N[i][0] * o, P[i][1] + N[i][1] * o];
    // una cinta a lo largo del borde: horizontal (de o0 a o1, a la altura y) o vertical (en o, de y0 a y1)
    const cinta = (mat, f) => { const pos = [], uv = [];
      for (let i = 0; i < P.length - 1; i++) { const q = f(i), r = f(i + 1); pos.push(...q[0], ...r[0], ...r[1], ...q[0], ...r[1], ...q[1]); uv.push(S[i], 0, S[i + 1], 0, S[i + 1], 1, S[i], 0, S[i + 1], 1, S[i], 1); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat); m.receiveShadow = true; g.add(m); return m; };
    const suelo = (o0, o1, y, mat) => cinta(mat, (i) => { const a = at(i, o0), b = at(i, o1); return [[a[0], y, a[1]], [b[0], y, b[1]]]; });
    const pared = (o, y0, y1, mat) => cinta(mat, (i) => { const a = at(i, o); return [[a[0], y0, a[1]], [a[0], y1, a[1]]]; });
    const crema = M({ color: '#efe6d2', roughness: 0.9, side: T.DoubleSide }), blanco = M({ color: '#f6f3ec', roughness: 0.8, side: T.DoubleSide }), escalon = M({ color: '#d9d3c7', roughness: 0.95, side: T.DoubleSide });
    // (en los techos de las galerías quedan restos de frescos: el claro de la madera, una cenefa ocre a cada lado y rosetones
    // azulados desvaídos, cada 4 m)
    const fresco = canvasTex(T, 256, 64, (c, w, h) => { c.fillStyle = '#ece4d2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(176,122,62,.55)'; c.fillRect(0, 5, w, 3); c.fillRect(0, h - 8, w, 3);
      for (const x of [64, 192]) { c.strokeStyle = 'rgba(92,120,140,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(x, h / 2, 16, 0, Math.PI * 2); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.arc(x + Math.cos(a) * 9, h / 2 + Math.sin(a) * 9, 4, 0, Math.PI * 2); c.stroke(); } }
      grain(c, w, h, 600, 0.05); });
    fresco.wrapS = T.RepeatWrapping; fresco.repeat.set(1 / 4, 1);
    const techo = M({ map: fresco, roughness: 0.8, side: T.DoubleSide }), hierro = M({ color: '#7a2e22', roughness: 0.55, metalness: 0.3 });   // (los techos de las galerías, claros)
    const alero = M({ color: '#94502f', roughness: 0.7, side: T.DoubleSide });   // (y la cubierta, de madera rojiza, como en las fotos)
    // (la barandilla de forja: barrotes y volutas blancas, recortadas)
    const forja = canvasTex(T, 256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#f6f3ec'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 3); c.lineTo(w, 3); c.moveTo(0, h - 3); c.lineTo(w, h - 3); c.moveTo(0, h * 0.62); c.lineTo(w, h * 0.62); c.stroke();
      for (let x = 8; x < w; x += 16) { c.beginPath(); c.moveTo(x, 3); c.lineTo(x, h * 0.62); c.stroke(); }
      for (let x = 0; x < w; x += 32) { c.beginPath(); c.arc(x + 8, h * 0.81, 6, 0, Math.PI * 2); c.arc(x + 24, h * 0.81, 6, 0, Math.PI * 2); c.stroke(); } });
    forja.wrapS = T.RepeatWrapping; forja.repeat.set(1 / 4, 1);   // (un dibujo cada 4 m)
    const forjaM = calado(T, M, forja, { roughness: 0.6 });
    // abajo: el murete junto a la contracancha y cuatro escalones con sus bancos
    pared(0, 0, 1.2, blanco);
    const spots = this.standSpots = [], banco = M({ color: '#8a5a34', roughness: 0.7, side: T.DoubleSide }), pie = M({ color: '#5e3c22', roughness: 0.8, side: T.DoubleSide });
    for (let s = 0; s < 4; s++) { const o0 = 0.3 + s * 0.85, y = 0.45 * (s + 1); suelo(o0, o0 + 0.85, y, escalon); pared(o0, 0.45 * s, y, escalon); suelo(o0 + 0.42, o0 + 0.84, y + ASIENTO, banco); pared(o0 + 0.6, y, y + ASIENTO, pie); }   // (cada banco, con su pie metido hacia atrás)
    // las tres galerías: el suelo (que es el techo de madera de la de abajo), la barandilla, dos filas de bancos y la pared de detrás
    const PISOS = [3.6, 6.9, 10.2];
    for (const h of PISOS) { suelo(0, D, h, crema); suelo(0, D, h - 0.02, techo); pared(0.02, h - 0.3, h, blanco); pared(0.12, h, h + 1.0, forjaM);
      suelo(0.9, 2.1, h + 0.35, escalon); pared(0.9, h, h + 0.35, escalon); suelo(2.1, D - 0.4, h + 0.7, escalon); pared(2.1, h + 0.35, h + 0.7, escalon);
      suelo(1.6, 2.0, h + 0.35 + ASIENTO, banco); pared(1.78, h + 0.35, h + 0.35 + ASIENTO, pie); suelo(3.0, 3.4, h + 0.7 + ASIENTO, banco); pared(3.18, h + 0.7, h + 0.7 + ASIENTO, pie); }
    suelo(-0.3, D + 0.3, TOP, alero); suelo(-0.3, D + 0.3, TOP + 0.05, M({ color: '#4b4f55', roughness: 0.9, side: T.DoubleSide })); pared(-0.3, TOP - 0.5, TOP + 0.05, alero);   // (la cubierta)
    pared(D + 0.2, 0, TOP, crema);   // (la pared del edificio, detrás)
    // las columnas de hierro, en el borde, cada 3 m, de planta en planta, con su capitel
    const cols = []; for (let i = 0, next = 0; i < P.length; i++) if (S[i] >= next) { cols.push([...at(i, 0.18), i]); next = S[i] + 3; }   // (x, z y su punto del borde)
    const cg = new T.CylinderGeometry(0.075, 0.09, 1, 10), capG = new T.BoxGeometry(0.34, 0.12, 0.34), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), v = new T.Vector3();
    const tramos = [[0, PISOS[0]], [PISOS[0], PISOS[1]], [PISOS[1], PISOS[2]], [PISOS[2], TOP]];
    const CI = new T.InstancedMesh(cg, hierro, cols.length * tramos.length), KI = new T.InstancedMesh(capG, hierro, cols.length * tramos.length); let n = 0;
    for (const [x, z] of cols) for (const [y0, y1] of tramos) { m4.compose(v.set(x, (y0 + y1) / 2, z), q, sc.set(1, y1 - y0, 1)); CI.setMatrixAt(n, m4); m4.compose(v.set(x, y1 - 0.06, z), q, sc.set(1, 1, 1)); KI.setMatrixAt(n, m4); n++; }
    CI.name = 'columnas-beti-jai'; KI.name = 'capiteles-beti-jai'; g.add(CI, KI);
    // el público: en los cuatro escalones y en las dos filas de cada galería, mirando a la cancha
    for (let i = 0, next = 0; i < P.length; i++) { if (S[i] < next) continue; next = S[i] + 0.62; const yaw = Math.atan2(-N[i][0], -N[i][1]);
      for (let s = 0; s < 4; s++) { const [x, z] = at(i, 0.3 + s * 0.85 + 0.62); spots.push([x, 0.45 * (s + 1) + ASIENTO, z, yaw]); }
      for (const h of PISOS) { const [x1, z1] = at(i, 1.8), [x2, z2] = at(i, 3.2); spots.push([x1, h + 0.35 + ASIENTO, z1, yaw], [x2, h + 0.7 + ASIENTO, z2, yaw]); } }
    this.seated = true; this.sitAdelante = 0.08; this.asiento = ASIENTO;
    // abajo, en el murete, sus pilastras, una en cada columna (como en la foto del autor desde el fondo)
    { const pg = new T.BoxGeometry(0.34, 1.42, 0.22), PI = new T.InstancedMesh(pg, blanco, cols.length), m = new T.Matrix4(), qq = new T.Quaternion(), u = new T.Vector3(0, 1, 0);
      cols.forEach(([, , i], k) => { qq.setFromAxisAngle(u, Math.atan2(N[i][0], N[i][1])); m.compose(v.set(P[i][0] - N[i][0] * 0.07, 0.71, P[i][1] - N[i][1] * 0.07), qq, sc.set(1, 1, 1)); PI.setMatrixAt(k, m); });
      PI.name = 'pilastras-beti-jai'; g.add(PI); }
    // el final de la grada, junto a la pared izquierda: cerrada por la pared del edificio, hasta la cubierta
    { const [xa, za] = P[P.length - 1], cap = new T.Mesh(new T.PlaneGeometry(D + 0.9, TOP + 0.05), crema); cap.position.set(xa - (D + 0.9) / 2 + 0.6, (TOP + 0.05) / 2, za + 0.02); g.add(cap); }
    // encima de la pared izquierda, su barandilla de forja blanca (la de la foto, a todo lo largo)
    { const geo = new T.PlaneGeometry(EXT, 0.9), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * EXT); uv.needsUpdate = true;
      const r = new T.Mesh(geo, forjaM); r.rotation.y = Math.PI / 2; r.position.set(-W / 2 - 0.3, COURT.LEFT_H + 0.65, EXT / 2); g.add(r); }
    // la fachada junto al frontis, como en las fotos: estuco blanco, tres calles de ladrillo rojo con sus ventanas de arco
    // enmarcadas en blanco (tres plantas; en la de en medio, el óculo; abajo, la puerta), las impostas blancas entre planta
    // y planta, la cornisa y el pretil. Va pegada al frontis y baja hasta el suelo; lo de detrás de la grada, liso
    const x0 = W / 2 + 0.3, x1 = xg + D + 0.4, FW = x1 - x0, FV = xg - x0, FH = 15, K = 48;
    const fach = canvasTex(T, Math.round(FW * K), Math.round(FH * K), (c, w, h) => {
      const X = (m) => m * K, Y = (m) => h - m * K;   // (de metros a la imagen: y desde el suelo)
      c.fillStyle = '#f1ece2'; c.fillRect(0, 0, w, h); grain(c, w, h, 5000, 0.035);
      const lad = (xa, ya, xb, yb) => { c.fillStyle = '#b3553a'; c.fillRect(X(xa), Y(yb), X(xb - xa), X(yb - ya)); c.fillStyle = 'rgba(70,20,10,.28)';
        for (let yy = ya; yy < yb; yy += 0.075) c.fillRect(X(xa), Y(yy), X(xb - xa), 1);
        c.fillStyle = 'rgba(255,240,220,.08)'; for (let yy = ya, f = 0; yy < yb; yy += 0.075, f++) for (let xx = xa + (f % 2) * 0.12; xx < xb; xx += 0.24) c.fillRect(X(xx), Y(yy + 0.075), 1, X(0.075)); };
      const banda = (y0, y1) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, Y(y1), X(FV), X(y1 - y0)); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, Y(y0), X(FV), 2); };
      const arco = (cx, y0, ww, y1, fill, marco = '#f6f2e8') => { const r = ww / 2;
        c.fillStyle = marco; c.beginPath(); c.moveTo(X(cx - r - 0.12), Y(y0 - 0.08)); c.lineTo(X(cx - r - 0.12), Y(y1 - r)); c.arc(X(cx), Y(y1 - r), X(r + 0.12), Math.PI, 0); c.lineTo(X(cx + r + 0.12), Y(y0 - 0.08)); c.closePath(); c.fill();
        c.fillStyle = fill; c.beginPath(); c.moveTo(X(cx - r), Y(y0)); c.lineTo(X(cx - r), Y(y1 - r)); c.arc(X(cx), Y(y1 - r), X(r), Math.PI, 0); c.lineTo(X(cx + r), Y(y0)); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(246,242,232,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(cx), Y(y0)); c.lineTo(X(cx), Y(y1 - 0.1)); c.moveTo(X(cx - r), Y((y0 + y1 - r) / 2)); c.lineTo(X(cx + r), Y((y0 + y1 - r) / 2)); c.stroke(); };
      const B = FV / 3, AN = Math.min(1.9, B - 0.5);   // (cada calle y lo que mide su ladrillo)
      for (let i = 0; i < 3; i++) lad(B * (i + 0.5) - AN / 2, 0, B * (i + 0.5) + AN / 2, 13.2);
      banda(4.4, 4.8); banda(9.0, 9.4);   // (las impostas)
      for (let i = 0; i < 3; i++) { const cx = B * (i + 0.5);
        if (i === 1) { arco(cx, 0, 1.5, 3.7, '#4a3a2e'); c.strokeStyle = 'rgba(20,14,10,.6)'; c.lineWidth = 2; for (let xx = cx - 0.7; xx <= cx + 0.7; xx += 0.14) { c.beginPath(); c.moveTo(X(xx), Y(0)); c.lineTo(X(xx), Y(2.9)); c.stroke(); } }   // (la puerta, con su reja)
        else arco(cx, 1.0, 1.0, 3.7, '#2c3236');
        if (i === 1) { c.fillStyle = '#f6f2e8'; c.beginPath(); c.arc(X(cx), Y(6.9), X(0.78), 0, Math.PI * 2); c.fill(); c.fillStyle = '#2c3236'; c.beginPath(); c.arc(X(cx), Y(6.9), X(0.62), 0, Math.PI * 2); c.fill(); }   // (el óculo)
        else arco(cx, 5.6, 1.0, 8.4, '#2c3236');
        arco(cx, 10.0, 0.95, 12.5, '#2c3236'); }
      c.fillStyle = '#f6f2e8'; c.fillRect(0, Y(14.0), X(FV), X(0.8)); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, Y(13.2), X(FV), 3);   // (la cornisa)
      // (y en su friso, el nombre, en letras de ladrillo; y en la imposta de arriba, la ciudad y el año)
      c.fillStyle = '#9c3f28'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${X(0.6)}px Georgia, "Times New Roman", serif`; c.fillText('BETI-JAI', X(FV / 2), Y(13.6));
      c.font = `700 ${X(0.27)}px Georgia, "Times New Roman", serif`; c.fillStyle = '#7d3320'; c.fillText('MADRID · 1894', X(FV / 2), Y(9.2));   // (en la imposta de arriba)
      c.fillStyle = '#e9e3d6'; c.fillRect(0, Y(15), X(FV), X(1.0)); c.fillStyle = 'rgba(0,0,0,.12)'; for (let xx = 0.2; xx < FV; xx += 0.3) c.fillRect(X(xx), Y(14.85), X(0.12), X(0.6));   // (el pretil y sus balaustres)
      c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(X(FV), 0, w - X(FV), h);   // (detrás de la grada, en sombra)
    });
    const fm = new T.Mesh(new T.PlaneGeometry(FW, FH), M({ map: fach, roughness: 0.9 })); fm.position.set(x0 + FW / 2, FH / 2, -0.01); fm.name = 'fachada-beti-jai'; g.add(fm);
    // (en el suelo de la contracancha, las rejillas de los sumideros, como en la foto desde el fondo)
    { const rej = canvasTex(T, 64, 64, (c, w, h) => { c.fillStyle = '#3c3f42'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1e20'; for (let x = 6; x < w - 4; x += 8) c.fillRect(x, 6, 4, h - 12); c.strokeStyle = '#5c6064'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3); });
      const rm = M({ map: rej, roughness: 0.6, metalness: 0.4 }); for (const [x, z] of [[W / 2 + CONTRA * 0.55, 6], [W / 2 + CONTRA * 0.55, 18], [W / 2 + CONTRA * 0.55, 30]]) { const q = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), rm); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.012, z); g.add(q); } }
    // y la ciudad alrededor (está en Chamberí, entre casas de pisos): bloques de seis a nueve plantas, beis, rosados y
    // blancos, con sus ventanas y balcones, detrás de la pared izquierda, del frontis y de la grada
    const casaTex = (col) => { const t = canvasTex(T, 256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); grain(c, w, h, 2500, 0.05);
      for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { const x = k * 64 + 18, y = f * 64 + 14; c.fillStyle = 'rgba(40,44,50,.85)'; c.fillRect(x, y, 28, 40); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - 3, y + 40, 34, 4);
        if ((f + k) % 2) { c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 2; c.strokeRect(x - 4, y + 26, 36, 14); } }
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, w, 4); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const tonos = ['#d9c7a3', '#d8b49e', '#e6e0d3', '#cfae7f', '#d2c2b0'].map(casaTex), tejado = M({ color: '#8a8580', roughness: 0.95 });
    const casa = (x, z, w, d, h, n) => { const t = tonos[n % tonos.length].clone(); t.needsUpdate = true; t.repeat.set(Math.max(w, d) / 12, h / 12);
      const m = M({ map: t, roughness: 0.9 }), b = new T.Mesh(new T.BoxGeometry(w, h, d), [m, m, tejado, tejado, m, m]); b.position.set(x, h / 2 - 0.05, z); g.add(b); };
    [[-14, 6, 10, 12, 22], [-15, 22, 12, 12, 26], [-16, 38, 10, 12, 20], [-13, 54, 10, 10, 24], [-6, -12, 14, 12, 25], [9, -11, 10, 10, 21], [21, -10, 12, 12, 27],
      [26, 8, 10, 14, 23], [27, 26, 10, 14, 19], [24, 46, 12, 12, 25], [6, 58, 14, 10, 22]].forEach(([x, z, w, d, h], n) => casa(x, z, w, d, h, n));
    this.boxes.push({ x: xg + D / 2, z: EXT / 2, w: D + 0.4, d: EXT });
    this.extent = { x0: xl - 1, x1: xg + D + 1, z0: -2, z1: zc + rz + D + 1 };
  }
  // ---------- el trinquete ----------
  // Cerrado por las cuatro paredes, como los trinquetes de Navarra (Elizondo, Lekunberri, los de Iruña): a la izquierda,
  // la galería del público tras la red metálica, bajo el tejadillo que corre a todo lo largo y por el que rueda la pelota;
  // a la derecha, la pared, que vale; y el frontis y el rebote hasta el techo. Medidas en physics.js (TRINQ)
  buildTrinquete(T, M, th, W, EXT, H, za, zb, XL, A) {
    const g = this.group, xe = -W / 2, F = TRINQ.FONDO, Y0 = TRINQ.Y0, Y1 = Y0 + F * TRINQ.PEND;
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    // la pared derecha: solo su cara hacia la cancha (desde fuera, donde va la cámara de la contracancha, no tapa)
    // (hasta 8,5 m, como la izquierda, con su línea amarilla fina: encima, el balcón del público)
    const HW = COURT.LEFT_H, MOD = this.moderno;
    const rt = canvasTex(T, 1024, 512, (c, w, h) => { c.fillStyle = th.wall; c.fillRect(0, 0, w, h); if (th.banda) { const yB = h * (1 - (th.lineaLado || TRINQ.LINEA) / HW), xE = w * ((th.escalon || 0) - za) / (zb - za); c.fillStyle = th.banda; c.fillRect(0, 0, w, yB); if (th.escalon) { c.fillStyle = th.wall; c.fillRect(0, 0, xE, yB); } } grain(c, w, h, 9000, 0.06); grain(c, w, h, 3000, 0.05, false); });
    // (la línea amarilla fina, a la altura de la de la izquierda: en el sombreador, como las demás, para que de lejos no se corte)
    const rwMat = M({ map: rt, ...(PILOTA && !this.beltza ? { emissive: '#ffffff', emissiveMap: rt, emissiveIntensity: 0.3 } : {}) }); rayasCara(T, rwMat, { uv: `vec2(uv.x, uv.y * ${f4(HW)})`, line: th.line, mark: th.marco || th.mark, cuerpo: `
  ${this.lineaTQ(`(${f4(za)} + p.x * ${f4(zb - za)})`)}` });   // (p.x, no uv.x: uv no existe en el sombreador de color; con la raya en escalón —Lekunberri— el programa no compilaba y la pared derecha no se pintaba)
    if (!MOD) { const rwall = new T.Mesh(new T.PlaneGeometry(zb - za, HW), rwMat); rwall.rotation.y = -Math.PI / 2; rwall.position.set(W / 2, HW / 2, (za + zb) / 2); rwall.name = 'pared-derecha'; g.add(rwall); }
    // (y por fuera de esa pared, suelo: la cámara de ese lado —la de la salida, la del tanto, la repetición— mira desde fuera a través
    // de ella, y por debajo de la cancha se veía el cielo, una franja celeste en la esquina —20 dic 2026; el autor: «muchísimos errores
    // cuando jugamos a pelota en el trinquete… hay que revisar todo esto a fondo»—. Un pasillo del gris del suelo, algo más oscuro,
    // apenas por debajo de la cancha para que no la pise, y su pared del fondo hasta el balcón)
    if (!MOD) {
      const gris = M({ color: '#56585c', roughness: 0.95 }), fuera = new T.Mesh(new T.PlaneGeometry(14, EXT + 1), gris);
      fuera.rotation.x = -Math.PI / 2; fuera.position.set(W / 2 + 7.02, -0.01, EXT / 2); fuera.receiveShadow = true; fuera.name = 'trinquete-fuera'; g.add(fuera);
      // (y el pasillo, cerrado: la cámara del saque, fuera de la pared a 1,4 m, mira casi a lo largo de él hacia el frontis, y por delante,
      // por detrás y por encima de la pared de fuera se veía el cielo. Las paredes de los dos extremos, la de fuera y el techo bajo el balcón)
      const osc = M({ color: '#3b3e44', roughness: 0.95 }), xa = W / 2 + 0.3 + TQ_BALCON + 0.06, Hf = H + 3, Zf = EXT + 12;
      box(0.3, Hf, Zf, osc, W / 2 + 14.2, Hf / 2, EXT / 2).name = 'trinquete-fuera';
      for (const zf of [-0.35, EXT + 0.35]) box(14.4, Hf, 0.3, osc, W / 2 + 7.2, Hf / 2, zf).name = 'trinquete-fuera';
      const techo = new T.Mesh(new T.PlaneGeometry(W / 2 + 14.4 - xa, EXT + 1), osc); techo.rotation.x = Math.PI / 2;
      techo.position.set((xa + W / 2 + 14.4) / 2, HW - 0.32, EXT / 2); techo.name = 'trinquete-fuera'; g.add(techo);
    }
    // (el moderno, como el de la foto azul que pasó el autor el 15 de noviembre de 2026: la pared derecha, de cristal hasta
    // el techo, con sus montantes y la raya blanca de arriba, y detrás, la grada del público en siete filas. El cristal es
    // de una sola cara, la de la cancha, como la pared de los otros: desde fuera, donde va la cámara, no se ve)
    if (MOD) {
      const vidrio = M({ color: '#d6ecff', transparent: true, opacity: 0.12, roughness: 0.06, metalness: 0.25, depthWrite: false });
      const cr = new T.Mesh(new T.PlaneGeometry(zb - za, H), vidrio); cr.rotation.y = -Math.PI / 2; cr.position.set(W / 2, H / 2, (za + zb) / 2); cr.name = 'pared-derecha'; cr.renderOrder = 3; g.add(cr);
      const acero = M({ color: '#aeb6bf', roughness: 0.35, metalness: 0.6 }), raya = M({ color: th.marco || th.line, roughness: 0.6 });
      for (let z = 0; z <= EXT + 0.01; z += COURT.CUADRO) box(0.06, H, 0.06, acero, W / 2 + 0.04, H / 2, Math.min(EXT - 0.03, z + 0.03));   // (los montantes, en cada raya)
      box(0.08, 0.1, EXT, acero, W / 2 + 0.04, 0.05, EXT / 2);   // (el perfil de abajo)
      box(0.03, 0.08, EXT, raya, W / 2 - 0.01, TRINQ.LINEA, EXT / 2);   // (la raya blanca, la de la izquierda: por encima, mala)
      // la grada: el pasillo junto al cristal y las filas, cada una con su banco; el público, sentado y mirando a la cancha
      const Gd = TQ_GRADA, gx = W / 2 + Gd.x0, hormigon = M({ color: '#a7abb2', roughness: 0.95 }), asiento = [M({ color: th.wall, roughness: 0.7 }), M({ color: '#d9dde3', roughness: 0.7 })];
      box(Gd.x0, 0.06, EXT + 0.8, hormigon, W / 2 + Gd.x0 / 2, 0.03, EXT / 2);
      for (let k = 0; k < Gd.filas; k++) {
        const x0 = gx + k * Gd.fondo, top = 0.1 + k * Gd.sube;
        box(Gd.fondo, top, EXT + 0.8, hormigon, x0 + Gd.fondo / 2, top / 2, EXT / 2);
        box(0.42, ASIENTO, EXT - 0.6, asiento[k % 2], x0 + Gd.fondo - 0.27, top + ASIENTO / 2, EXT / 2);
        for (let z = 1; z < EXT - 1; z += 0.7) this.standSpots.push([x0 + Gd.fondo - 0.27, top + ASIENTO, z + (Math.random() - 0.5) * 0.12, -Math.PI / 2]);
      }
      const xf = gx + Gd.filas * Gd.fondo, alto = M({ color: '#26324a', roughness: 0.9 });
      box(0.3, H + 1, EXT + 1.2, alto, xf + 0.15, (H + 1) / 2, EXT / 2);   // (la pared de detrás de la grada, oscura: lo que se ve es el público)
      for (const z of [za, zb]) box(xf + 0.3 - W / 2, H + 1, 0.5, alto, (W / 2 + xf + 0.3) / 2, (H + 1) / 2, z);   // (y los extremos)
      // (y a la izquierda, sin balcón: la pared sube hasta el techo, del azul de las otras)
      box(0.6, H - HW + 0.4, EXT + 1.2, M({ color: th.wall, roughness: 0.9 }), XL - 0.3, HW + (H - HW + 0.4) / 2 - 0.2, EXT / 2);
    }
    // los balcones del público, encima de las dos paredes de los lados, como en las fotos del de Elizondo: el remate de
    // la pared, la barandilla de madera de balaustres, el suelo, un banco corrido con su fila de público y la pared clara
    // del fondo hasta el techo; y cerrados por los dos extremos
    // (en el oscuro, el Trinquete Beltza, como el de Baiona de la foto del autor: los balcones con la barandilla de cristal y
    // el pasamanos rojo, las paredes del fondo oscuras y los bancos azules)
    const BZ = this.beltza;
    // (A.sinBalcon: sin ellos, la pared sigue hasta el techo del color de la banda, como en Lekunberri)
    if (!MOD && A.sinBalcon) { const cb = th.banda || th.wall, mb = M({ color: cb, roughness: 0.92, emissive: cb, emissiveIntensity: 0.12 }), ve = M({ color: th.wall, roughness: 0.92 }), E = th.escalon || 0;
      for (const [xw, s] of [[XL - 0.02, -1], [W / 2 + 0.02, 1]]) { box(0.3, H - HW + 0.3, EXT + 1.2, mb, xw + s * 0.15, HW + (H - HW + 0.3) / 2 - 0.02, EXT / 2).name = 'pared-alta'; if (E) box(0.3, COURT.FRONT_H - HW, E, ve, xw + s * 0.14, HW + (COURT.FRONT_H - HW) / 2, E / 2).name = 'pared-alta'; } }
    if (!MOD && !A.sinBalcon) { const BL = TQ_BALCON, y0 = HW, altoC = BZ ? '#1e2127' : A.alto || A.claro || '#ebe6d9', alto = M({ color: altoC, roughness: 0.92, emissive: altoC, emissiveIntensity: BZ ? 0.08 : 0.28 }), mad = BZ ? M({ color: '#c8322c', roughness: 0.5 }) : M({ color: '#a8744a', roughness: 0.7 }), banco = BZ ? M({ color: '#2f4f9e', roughness: 0.7 }) : mad;
      const bal = canvasTex(T, 1024, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#9c6a42'; for (let x = 4; x < w; x += 16) c.fillRect(x, 0, 6, h); c.fillRect(0, h - 8, w, 8); }, [EXT / 2.5, 1]);
      const balM = BZ ? M({ color: '#d2e6f2', transparent: true, opacity: 0.2, roughness: 0.08, metalness: 0.2, depthWrite: false, side: T.DoubleSide }) : calado(T, M, bal, { roughness: 0.75 });
      // (y en el oscuro, el fondo de los balcones, la red negra de la foto de Baiona, con las filas azules del público detrás)
      const redT = BZ ? canvasTex(T, 512, 512, (c, w, h) => { c.fillStyle = '#15171c'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(47,79,158,.32)'; for (let y = 40; y < h; y += 64) c.fillRect(0, y, w, 18);
        c.strokeStyle = 'rgba(78,84,96,.6)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [EXT / 4, (H - y0 + 3) / 4]) : null;
      const fondoB = BZ ? M({ map: redT, roughness: 0.95 }) : alto;
      for (const [xw, s] of [[XL - 0.6, -1], [W / 2 + 0.3, 1]]) {   // (xw: el canto de fuera de la pared; s: hacia dónde queda el balcón)
        const xb = xw + s * BL / 2;
        box(BL, 0.3, EXT + 0.8, alto, xb, y0 - 0.15, EXT / 2);   // (el suelo)
        if (s > 0) box(0.3, 0.12, EXT + 0.8, M({ color: th.cap, roughness: 0.7 }), W / 2 + 0.15, y0 + 0.06, EXT / 2);   // (el remate de la derecha; el de la izquierda ya está)
        const rail = new T.Mesh(new T.PlaneGeometry(EXT + 0.8, 0.9), balM); rail.rotation.y = Math.PI / 2; rail.position.set(xw - s * 0.15, y0 + 0.45 + 0.1, EXT / 2); g.add(rail);
        box(0.12, 0.08, EXT + 0.8, mad, xw - s * 0.15, y0 + 1.04, EXT / 2);   // (el pasamanos)
        box(0.12, H - y0 + 3, EXT + 1.2, fondoB, xw + s * (BL + 0.06), y0 + (H - y0 + 3) / 2 - 0.3, EXT / 2);   // (la pared del fondo del balcón)
        for (const z of [za, zb]) box(BL + 0.3, H - y0 + 3, 0.5, alto, xb - s * 0.15, y0 + (H - y0 + 3) / 2 - 0.3, z);   // (los extremos)
        // (el banco corrido del balcón)
        box(0.42, 0.06, EXT - 1.6, banco, xw + s * 0.95, y0 + ASIENTO - 0.03, EXT / 2); box(0.06, ASIENTO - 0.06, EXT - 1.6, banco, xw + s * 1.1, y0 + (ASIENTO - 0.06) / 2, EXT / 2);
        for (let z = 1.4; z < EXT - 1.4; z += 0.72) this.standSpots.push([xw + s * 0.95, y0 + ASIENTO, z + (Math.random() - 0.5) * 0.12, s > 0 ? -Math.PI / 2 : Math.PI / 2]);
      } }
    // el frontis y el rebote siguen delante y detrás de la galería, hasta el techo
    const fm = M({ color: th.wall, roughness: 0.9 });
    box(F, H, 0.8, fm, xe - 0.6 - F / 2, H / 2, -0.4); box(F, H, 0.4, fm, xe - 0.6 - F / 2, H / 2, EXT + 0.2);
    // (desde el 15 de noviembre de 2026, como el de Elizondo de la foto y con las medidas del reglamento: el autor, «así no
    // es el trinquete, revisa bien». Antes la red bajaba hasta el suelo, el tejadillo era de tejas rojas, como un tejado de
    // casa, y la galería, de 2,2 m con dos filas de público. Ahora, delante de la galería, el peto pintado como las paredes
    // con su listón de madera; encima, la red entre postes de madera hasta la viga del tejadillo; y el tejadillo, liso y
    // pintado del verde de las paredes, algo más claro (las fotos que pasó el autor), de 1,30 m, de 1,90 a 2,25 m. En la
    // galería, un banco corrido con una fila de público)
    const madera = MOD ? M({ color: '#8f979f', roughness: 0.4, metalness: 0.5 }) : BZ ? M({ color: '#3b3f46', roughness: 0.45, metalness: 0.5 }) : M({ color: A.galeriaMadera || '#a8744a', roughness: 0.75 }), losa = M({ color: '#9c968c', roughness: 0.95 }), PETO = TRINQ.PETO;
    // (el suelo de la galería, una tarima de 32 cm, como en las galerías de verdad, para que el público sentado se vea por
    // encima del peto: con el banco a su altura, sobre la losa de 12 cm, solo asomaban las boinas; la pelota se queda en la
    // red y no llega a él)
    box(F - 0.1, 0.32, EXT, losa, xe - 0.1 - (F - 0.1) / 2, 0.16, EXT / 2);   // (hasta la mitad del peto, no hasta su cara: en el mismo plano, parpadeaban)
    // (el banco corrido, contra la pared, sobre la tarima de la galería)
    box(0.4, 0.06, EXT - 1.2, madera, xe - F + 0.42, 0.32 + ASIENTO - 0.03, EXT / 2); box(0.06, ASIENTO - 0.06, EXT - 1.2, madera, xe - F + 0.3, 0.32 + (ASIENTO - 0.06) / 2, EXT / 2);
    for (let z = 1.2; z < EXT - 1.2; z += 0.6) this.standSpots.push([xe - F + 0.42, 0.32 + ASIENTO, z + (Math.random() - 0.5) * 0.1, Math.PI / 2]);
    if (MOD) box(0.04, Y1 + 0.05, EXT, M({ color: '#141a2c', roughness: 0.95 }), XL + 0.03, (Y1 + 0.05) / 2, EXT / 2);   // (en el moderno, la galería oscura por dentro, como en la foto azul)
    // el peto: el murete de delante de la galería, del color de las paredes, con su listón de madera
    const pt = canvasTex(T, 1024, 64, (c, w, h) => { c.fillStyle = th.wall; c.fillRect(0, 0, w, h); grain(c, w, h, 3000, 0.06); }, [EXT / 6, 1]);
    box(0.16, PETO, EXT, M({ map: pt, roughness: 0.9 }), xe - 0.08, PETO / 2, EXT / 2);
    box(0.24, 0.07, EXT, madera, xe - 0.08, PETO + 0.035, EXT / 2);
    // la red metálica, del peto a la viga del tejadillo, entre postes de madera cada 3,5 m (en cada raya)
    const HR = Y0 - PETO - 0.07;
    const red = canvasTex(T, 256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(40,44,52,.85)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [EXT / 1.2, HR / 1.2]);
    const net = new T.Mesh(new T.PlaneGeometry(EXT, HR), calado(T, M, red, { roughness: 0.6 })); net.rotation.y = Math.PI / 2; net.position.set(xe - 0.02, PETO + 0.07 + HR / 2, EXT / 2); net.name = 'red'; g.add(net);
    for (let z = 0; z <= EXT + 0.01; z += COURT.CUADRO) box(0.12, HR, 0.12, madera, xe - 0.06, PETO + 0.07 + HR / 2, Math.min(EXT - 0.06, z + 0.06));
    // el tejadillo: liso, pintado de claro, inclinado hacia la cancha, de la viga a la pared del fondo de la galería
    // (en el oscuro, verde: th.tejadillo)
    const tejaT = canvasTex(T, 512, 64, (c, w, h) => { c.fillStyle = th.tejadillo || '#' + new T.Color(th.wall).offsetHSL(0, 0, 0.06).getHexString(); c.fillRect(0, 0, w, h); grain(c, w, h, 2500, 0.05); c.fillStyle = 'rgba(0,0,0,.07)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); }, [EXT / 8, 1]);
    const ln = Math.hypot(F, Y1 - Y0), tj = new T.Mesh(new T.PlaneGeometry(EXT, ln), M({ map: tejaT, side: T.DoubleSide, roughness: 0.85 }));
    tj.rotation.order = 'YXZ'; tj.rotation.y = Math.PI / 2; tj.rotation.x = -Math.PI / 2 + Math.atan2(Y1 - Y0, F); tj.position.set(xe - F / 2, (Y0 + Y1) / 2, EXT / 2); tj.name = 'tejadillo'; g.add(tj);
    box(0.16, 0.16, EXT, madera, xe - 0.06, Y0 - 0.08, EXT / 2);   // (la viga del borde)
    // el tambor (o fraile): el plano a 45° del rincón del frontis y la pared derecha, de 0,46 m (physics.js, TRINQ.TAMBOR)
    // (en el oscuro, verde, como el de Baiona: th.tambor)
    const tbT = canvasTex(T, 64, 512, (c, w, h) => { const k = new T.Color(th.tambor || th.wall).offsetHSL(0, 0, th.tambor ? 0 : 0.08); c.fillStyle = '#' + k.getHexString(); c.fillRect(0, 0, w, h); grain(c, w, h, 800, 0.06); c.fillStyle = th.chapa; c.fillRect(0, h * (1 - COURT.CHAPA / H), w, h * COURT.CHAPA / H); });
    const a = TRINQ.TAMBOR / Math.SQRT2, tb = new T.Mesh(new T.PlaneGeometry(TRINQ.TAMBOR, H), M({ map: tbT, roughness: 0.9 }));
    tb.rotation.y = -Math.PI / 4; tb.position.set(W / 2 - a / 2, H / 2, a / 2); tb.name = 'tambor'; g.add(tb);
    { const am = M({ color: th.marco || th.line, roughness: 0.6 }); for (const [x, z] of [[W / 2 - a, 0.03], [W / 2 - 0.03, a]]) { const m = new T.Mesh(new T.BoxGeometry(0.06, H, 0.06), am); m.position.set(x, H / 2, z); g.add(m); } }   // (sus dos aristas, con el frontis y con la pared derecha, marcadas: así se ve dónde está)
    // (la pared del fondo de la galería es la pared izquierda de siempre, movida a XL en el constructor)
  }
  // La red de las plazas (Leitza, Mendaza, Areso, Nazar, Genevilla: casi todos los frontones de pueblo la tienen): postes
  // de acero sobre el frontis y sobre el principio de la pared izquierda, con la red tendida entre ellos para que la pelota
  // no se vaya a los tejados. Por encima de lo que se juega: no cambia nada del partido
  // (R, la de cada uno como en su foto: { alto, color, vanos, frontis: false si encima del frontis no hay, izq: false o [z0, z1, y0, y1] —de dónde a dónde y por dónde va su borde de abajo—, altoIzq,
  // lados: [izquierda, derecha], los metros de bastidor que bajan hasta el suelo a cada lado, como en Mendaza y en Leitza, y desde: a qué altura empiezan })
  buildRed(T, M, W, EXT, sinIzq = false, R = {}) {
    const C = COURT, g = this.group, HR = R.alto ?? 5.2, LR = Math.min(EXT * 0.42, 14), steel = M({ color: R.color || '#6c7176', roughness: 0.45, metalness: 0.55 });
    const netTex = canvasTex(T, 256, 256, (c, w, h) => {
      c.strokeStyle = 'rgba(34,44,40,.85)'; c.lineWidth = 3.5; const n = 8, st = w / n;   // (hilos gruesos: con hilos finos, a lo lejos la red desaparecía)
      for (let i = -n; i <= 2 * n; i++) { c.beginPath(); c.moveTo(i * st, 0); c.lineTo(i * st + h, h); c.stroke(); c.beginPath(); c.moveTo(i * st, 0); c.lineTo(i * st - h, h); c.stroke(); }
    });
    netTex.wrapS = netTex.wrapT = T.RepeatWrapping;
    const netM = M({ map: netTex, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: 0.9 });
    const tela = (w, h) => { const geo = new T.PlaneGeometry(w, h), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.1, uv.getY(i) * h / 1.1); return geo; };
    // sobre el frontis
    const x0 = -W / 2 - 0.6, x1 = W / 2, fw = x1 - x0;
    if (R.lados) R.lados.forEach((an, i) => { if (!an) return; const s = i ? 1 : -1, xa = i ? x1 : x0, xc = xa + s * an / 2, y0 = R.desde ?? 0, yt = C.FRONT_H + 0.24 + HR, al = yt - y0, zl = -0.4;
      const n = new T.Mesh(tela(an, al), netM); n.position.set(xc, y0 + al / 2, zl); n.renderOrder = 2; g.add(n); const L0 = [{ w: 0.12, h: al, d: 0.12, x: xa + s * an, y: y0 + al / 2, z: zl }, { w: 0.1, h: al, d: 0.1, x: xa + s * 0.06, y: y0 + al / 2, z: zl + 0.42 }];
      for (let y = y0 + 0.1, nb = Math.max(2, Math.round(al / 2.3)), k = 0; k <= nb; k++) L0.push({ w: an, h: 0.08, d: 0.08, x: xc, y: y + (al - 0.2) * k / nb, z: zl }); const m = new T.Mesh(boxesGeo(T, L0), steel); m.castShadow = true; m.name = 'red-lado'; g.add(m); });
    if (R.izq && !sinIzq) { const [z0, z1, y0, y1] = R.izq, yt = (R.altoIzq ?? HR - 1.2), t0 = y0 + yt, t1 = Math.max(y1 + 0.4, R.techoIzq ?? t0), xi = -W / 2 - 0.3, L = z1 - z0, N = Math.max(2, Math.round(L / 2.6)), geo = new T.BufferGeometry(), P = [], U = [], I = [];
      for (let k = 0; k <= N; k++) { const u = k / N, z = z0 + L * u, a = y0 + (y1 - y0) * u, b = t0 + (t1 - t0) * u; P.push(xi, a, z, xi, b, z); U.push(z / 1.1, a / 1.1, z / 1.1, b / 1.1); if (k) { const q = k * 2; I.push(q - 2, q, q - 1, q, q + 1, q - 1); } const p = new T.Mesh(new T.BoxGeometry(0.09, b - a + 0.2, 0.09), steel); p.position.set(xi, (a + b) / 2, z); g.add(p); }
      geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); const n = new T.Mesh(geo, netM); n.renderOrder = 2; g.add(n); const tb = new T.Mesh(new T.BoxGeometry(0.07, 0.07, Math.hypot(L, t1 - t0)), steel); tb.position.set(xi, (t0 + t1) / 2, (z0 + z1) / 2); tb.rotation.x = -Math.atan2(t1 - t0, L); g.add(tb); sinIzq = true; }
    if (R.izq === false) sinIzq = true;
    if (R.frontis !== false) {
    const nf = new T.Mesh(tela(fw, HR), netM); nf.position.set((x0 + x1) / 2, C.FRONT_H + 0.24 + HR / 2, -0.4); nf.renderOrder = 2; g.add(nf);
    for (let i = 0; i <= 4; i++) { const p = new T.Mesh(new T.BoxGeometry(0.12, HR + 0.6, 0.12), steel); p.position.set(x0 + 0.06 + (fw - 0.12) * i / 4, C.FRONT_H + 0.24 + (HR + 0.6) / 2 - 0.3, -0.4); g.add(p); }
    for (const y of [C.FRONT_H + 0.3, C.FRONT_H + 0.24 + HR]) { const t = new T.Mesh(new T.BoxGeometry(fw, 0.07, 0.07), steel); t.position.set((x0 + x1) / 2, y, -0.4); g.add(t); }
    }
    if (sinIzq) return;
    // y sobre el principio de la pared izquierda, algo más baja
    const hl = HR - 1.2, nl = new T.Mesh(tela(LR, hl), netM); nl.rotation.y = Math.PI / 2; nl.position.set(-W / 2 - 0.3, C.LEFT_H + 0.2 + hl / 2, LR / 2); nl.renderOrder = 2; g.add(nl);
    for (let i = 1; i <= 3; i++) { const z = LR * i / 3, p = new T.Mesh(new T.BoxGeometry(0.12, hl + 0.5, 0.12), steel); p.position.set(-W / 2 - 0.3, C.LEFT_H + 0.2 + (hl + 0.5) / 2 - 0.25, z); g.add(p); }
    { const t = new T.Mesh(new T.BoxGeometry(0.07, 0.07, LR), steel); t.position.set(-W / 2 - 0.3, C.LEFT_H + 0.2 + hl, LR / 2); g.add(t); }
  }
  /** El tanteo en la pared: los azules (you, a) y los colorados (rival, b). La pantalla de la pared derecha, solo en el Labrit; el del frontis, en todos (marcadorPared.js) */
  setScore(you, rival, a, b) {
    const lados = [{ nombre: you, tantos: a }, { nombre: rival, tantos: b }];
    if (this.scoreCanvas) { pintaMarcador(this.scoreCanvas, 'labrit', lados); this.scoreTex.needsUpdate = true; }
    if (this.bigCanvas) { pintaMarcador(this.bigCanvas, this.marcadorEstilo, lados, { led: this.mitico?.ledColor, titulo: this.marcadorTitulo }); this.bigTex.needsUpdate = true; }
  }
  // focos: proyectores sobre la pared izquierda y en torres junto a la grada (con cubierta, colgados de ella). De día
  // son hierro gris; de noche (setLights) la cara se enciende blanca con su halo. La luz de la cancha la ponen el cielo
  // y el juego (sin luces nuevas: en el móvil rehacen todos los sombreadores)
  buildFloods(T, M, roof, W, CONTRA, EXT, noTowers = false, sinIzq = false) {
    const C = COURT, housing = M({ color: '#3a3f44', roughness: 0.5, metalness: 0.4 }), pole = M({ color: '#6b7176', roughness: 0.6, metalness: 0.3 });
    const face = this.floodFace = new T.MeshBasicMaterial({ color: '#8a8d90' });
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,.55)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
    const glowMat = this.floodGlow = new T.SpriteMaterial({ map: srgb(T, new T.CanvasTexture(gc)), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    const g = new T.Group(); g.name = 'focos'; this.group.add(g); this.floods = g; this.floodSprites = [];
    // (los del frontón de tu pueblo, según lo que se haya puesto: 1, los redondos de antes; 2, los de siempre, de led; 3, los de televisión, un panel de seis)
    const clase = this.obra?.focos || 2; if (this.obra) tinta(() => { glowMat.color.set(this.look.luz); const k = this._lk; this._lk = null; if (k != null) this.setLights(k); });
    const cuerpo = clase === 1 ? new T.CylinderGeometry(0.17, 0.33, 0.34, 14) : clase === 3 ? boxesGeo(T, [-0.5, 0, 0.5].flatMap(x => [-0.27, 0.27].map(z => ({ w: 0.47, h: 0.2, d: 0.5, x, y: 0, z })))) : new T.BoxGeometry(1.3, 0.28, 0.6);
    const cara = clase === 1 ? new T.CircleGeometry(0.29, 16) : clase === 3 ? (() => { const G = boxesGeo(T, [-0.5, 0, 0.5].flatMap(x => [-0.27, 0.27].map(z => ({ plane: 1, w: 0.4, d: 0.43, x, y: 0, z })))); G.rotateX(-Math.PI / 2); return G; })() : new T.PlaneGeometry(1.15, 0.48);
    const head = (x, y, z, rx, rz) => {
      const h = new T.Group(); h.position.set(x, y, z); h.rotation.set(rx, 0, rz);
      const box = new T.Mesh(cuerpo, housing); h.add(box);
      const f = new T.Mesh(cara, face); f.rotation.x = Math.PI / 2; f.position.y = clase === 1 ? -0.175 : clase === 3 ? -0.105 : -0.145; h.add(f);
      const s = new T.Sprite(glowMat); s.scale.set(3.4, 3.4, 1); s.position.y = -0.4; s.visible = false; h.add(s); this.floodSprites.push(s);   // (apagado, escondido: con opacidad 0 se dibujaba igual, una llamada por foco)
      g.add(h);
    };
    const zs = (clase === 1 ? [7, 23] : [4, 12, 20, 28]).filter(z => z < EXT);
    if (roof) {
      const y = C.FRONT_H + 0.6;
      for (const z of zs) { head(-W / 2 + 1.2, y, z, 0, 0.35); head(W / 2 + CONTRA * 0.5, y, z, 0, -0.35); }
    } else {
      // brazos sobre la pared izquierda, inclinados hacia la cancha (en la plaza libre no hay pared: solo las torres)
      if (!sinIzq) for (const z of zs) {
        const arm = new T.Mesh(new T.BoxGeometry(1.6, 0.12, 0.12), pole); arm.position.set(-W / 2 + 0.5, C.LEFT_H + 0.9, z); g.add(arm);
        const up = new T.Mesh(new T.BoxGeometry(0.12, 1.0, 0.12), pole); up.position.set(-W / 2 - 0.25, C.LEFT_H + 0.45, z); g.add(up);
        head(-W / 2 + 1.25, C.LEFT_H + 0.75, z, 0, 0.45);
      }
      // torres detrás de la grada (en la calle no hay: los focos van en las paredes de las casas)
      const px = W / 2 + CONTRA + (this.gradaW ?? 3.3) + 0.3, ph = 11.5;   // (justo detrás del último escalón: en Herri Pilota la grada tiene 6)
      if (!noTowers) for (const z of (clase === 1 ? [15] : [6, 17, 28]).filter(z => z < EXT)) {
        const m = new T.Mesh(new T.CylinderGeometry(0.11, 0.16, ph, 8), pole); m.position.set(px, ph / 2, z); g.add(m);
        head(px - 0.4, ph, z, 0, -0.55);
      }
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
  }
  // (LO QUE TIENE UN FRONTÓN CUBIERTO DE VERDAD Y AQUÍ NO ESTABA. El autor, 6 dic 2026: «seguir añadiendo detalles a todos los
  // frontones… mejorar toda la arquitectura». En la pared de delante de la contracancha, junto al marcador, la puerta por la
  // que entran los pelotaris, de chapa con su barra antipánico y el letrero verde de salida encendido encima, en castellano y
  // en euskera, y un extintor con su señal; y en lo alto de la pared izquierda, por encima de la raya roja, los altavoces de
  // la megafonía, inclinados hacia la cancha. Pocas mallas y sin sombras)
  detallesSala(T, M, W, EXT, A = {}) {
    const C = COURT, grp = new T.Group(); grp.name = 'detalles-sala'; this.group.add(grp);
    const zw = (PILOTA && A.frente ? 0 : -0.5) + 0.03, x0 = W / 2 + 0.8 + (A.puertaX || 0);   // (la cara de la pared de delante de la contracancha; el marcador empieza en x0)
    const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return srgb(T, new T.CanvasTexture(c)); };
    // (la puerta, debajo del marcador, hacia la grada)
    // (A.puerta: la de su foto —{ ancho, alto, color, hojas }, la blanca de dos hojas de Lakuntza—; false, sin puerta, letrero ni extintor: donde no hay pared)
    const PT = { ancho: 1.05, alto: 2.15, color: '#56616b', hojas: 1, ...(A.puerta || {}) }, conPuerta = A.puerta !== false && !A.frenteBajo, claraP = rgb(PT.color).reduce((a, v) => a + v, 0) > 420;
    const puerta = new T.Mesh(new T.PlaneGeometry(PT.ancho, PT.alto), M({ map: cv(PT.hojas * 128, 256, (d, w, h) => {
      if (PT.hojas > 1) { d.fillStyle = PT.color; d.fillRect(0, 0, w, h); d.fillStyle = claraP ? 'rgba(60,60,60,.5)' : 'rgba(255,255,255,.3)'; d.fillRect(w / 2 - 2, 0, 4, h); for (const x of [0.12, 0.62]) { d.fillStyle = claraP ? 'rgba(60,60,60,.16)' : 'rgba(255,255,255,.12)'; d.fillRect(w * x, h * 0.08, w * 0.26, 3); d.fillRect(w * x, h * 0.5, w * 0.26, 3); d.fillRect(w * x, h * 0.92, w * 0.26, 3); } d.fillStyle = '#4a4e53'; d.fillRect(w / 2 + 8, h * 0.52, 10, 22); return; }
      d.fillStyle = PT.color; d.fillRect(0, 0, w, h); d.strokeStyle = '#3c454d'; d.lineWidth = 6; d.strokeRect(3, 3, w - 6, h - 6);
      d.fillStyle = 'rgba(255,255,255,.06)'; d.fillRect(14, 16, w - 28, h * 0.42); d.fillRect(14, h * 0.52, w - 28, h * 0.42);
      d.fillStyle = '#c9ced3'; d.fillRect(12, h * 0.47, w - 24, 7); d.fillStyle = '#2b3136'; d.fillRect(w - 26, h * 0.47 - 6, 8, 18);
      for (let i = 0; i < 600; i++) { d.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; d.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }), roughness: 0.6, metalness: 0.35 }));
    const xp = PT.ancho > 1.2 ? x0 + 0.3 + PT.ancho / 2 : x0 + 1.0;
    puerta.position.set(xp, PT.alto / 2, zw + (PILOTA ? 0.035 : 0.01));   // (por delante de su marco, de 5 cm: detrás, lo que se veía era un hueco negro)
    if (conPuerta) grp.add(puerta);
    const marco = new T.Mesh(new T.BoxGeometry(PT.ancho + 0.15, PT.alto + 0.1, 0.05), M({ color: '#3a4249', roughness: 0.5, metalness: 0.4 })); marco.position.set(xp, (PT.alto + 0.1) / 2, zw); if (conPuerta) grp.add(marco);
    // (el letrero de salida, verde y encendido, con el monigote que corre hacia la puerta)
    const salida = new T.Mesh(new T.PlaneGeometry(0.72, 0.26), new T.MeshBasicMaterial({ map: cv(288, 104, (d, w, h) => {
      d.fillStyle = '#0f9a48'; d.fillRect(0, 0, w, h); d.fillStyle = '#ffffff';
      d.fillRect(10, 18, 30, 68); d.fillStyle = '#0f9a48'; d.fillRect(16, 24, 18, 62); d.fillStyle = '#ffffff';   // (la puerta)
      d.beginPath(); d.arc(64, 26, 8, 0, Math.PI * 2); d.fill(); d.lineWidth = 7; d.lineCap = 'round'; d.strokeStyle = '#ffffff';
      d.beginPath(); d.moveTo(62, 36); d.lineTo(56, 60); d.lineTo(68, 82); d.moveTo(56, 60); d.lineTo(44, 80); d.moveTo(60, 42); d.lineTo(74, 52); d.moveTo(60, 42); d.lineTo(48, 50); d.stroke();
      d.font = '800 30px "Arial Narrow", Arial, sans-serif'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText('SALIDA', 186, 36); d.font = '700 24px "Arial Narrow", Arial, sans-serif'; d.fillText('IRTEERA', 186, 72); }), toneMapped: false }));
    salida.position.set(xp, PT.alto + 0.35, zw + 0.03); if (conPuerta) grp.add(salida);
    // (el extintor, rojo, colgado a su altura, con su señal encima)
    const rojo = M({ color: '#c3161c', roughness: 0.35, metalness: 0.2 }), negro = M({ color: '#1d1d1f', roughness: 0.6 });
    const ext = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.5, 14), rojo); const xe = Math.max(x0 + 2.05, xp + PT.ancho / 2 + 0.4); ext.position.set(xe, 1.2, zw + 0.11); if (conPuerta) grp.add(ext);
    const cab = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.1, 10), negro); cab.position.set(xe, 1.5, zw + 0.11); if (conPuerta) grp.add(cab);
    const sen = new T.Mesh(new T.PlaneGeometry(0.24, 0.24), new T.MeshBasicMaterial({ map: cv(96, 96, (d, w, h) => { d.fillStyle = '#d0181f'; d.fillRect(0, 0, w, h); d.fillStyle = '#fff';
      d.fillRect(40, 30, 18, 46); d.fillRect(44, 22, 10, 10); d.fillRect(54, 24, 18, 6); d.font = '700 13px Arial'; d.textAlign = 'center'; d.fillText('EXTINTOR', 48, 92); }), toneMapped: false }));
    sen.position.set(xe, 1.85, zw + 0.03); if (conPuerta) grp.add(sen);
    // (los altavoces de la megafonía, por encima de la raya de arriba de la pared izquierda, cada doce metros)
    const caja = M({ color: '#232427', roughness: 0.55, metalness: 0.2 }), rejilla = M({ color: '#3b3d42', roughness: 0.9 });
    const alto = this.obra?.banda > 1;   // (en el tuyo, con el nombre del pueblo en grande, por encima de él; y donde va la pantalla gigante del centro, ninguno)
    for (let z = 7; z < EXT - 2; z += 12) {
      if (this.obra?.pantallas === 1 && z === 19) continue;
      const a = new T.Group(); a.position.set(-W / 2 + 0.24, C.LEFT_H + (alto ? 3.3 : 1.5), z); a.rotation.z = -0.38;
      const b = new T.Mesh(new T.BoxGeometry(0.34, 0.58, 0.4), caja); a.add(b);
      const f = new T.Mesh(new T.PlaneGeometry(0.5, 0.32), rejilla); f.rotation.y = Math.PI / 2; f.position.x = 0.172; a.add(f);
      const so = new T.Mesh(new T.BoxGeometry(0.22, 0.05, 0.05), caja); so.position.set(-0.2, 0, 0); a.add(so);
      grp.add(a);
    }
    grp.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
  }
  // (LAS BANDERITAS DE FIESTAS. El autor, 6 dic 2026: «seguir añadiendo detalles a todos los frontones». En la plaza del pueblo,
  // cuando hay partido, cuelgan las cuerdas de banderitas de colores: de la esquina del frontis a la primera torre de los focos
  // y de torre a torre, por encima de la grada y de la contracancha, nunca sobre la cancha. Una cuerda con su comba y los
  // triángulos de plástico colgando, un poco girados cada uno; todo en dos mallas, sin sombras)
  buildBanderitas(T, W, CONTRA, EXT) {
    const C = COURT, px = W / 2 + CONTRA + (this.gradaW ?? 3.3) + 0.3, ph = 11.5, torres = [6, 17, 28].filter(z => z < EXT);
    if (!torres.length) return;
    const tramos = [[[W / 2 + 0.2, C.FRONT_H - 0.4, 0.15], [px - 0.15, ph - 1.2, torres[0]]]];
    for (let i = 1; i < torres.length; i++) tramos.push([[px - 0.15, ph - 1.2, torres[i - 1]], [px - 0.15, ph - 1.2, torres[i]]]);
    // (y una que cruza la contracancha en diagonal, de la torre del medio a lo alto del frontis por su lado de fuera)
    if (torres.length > 1) tramos.push([[px - 0.15, ph - 2.0, torres[1]], [W / 2 + CONTRA * 0.5, C.FRONT_H + 0.6, 0.3]]);
    const COL = ['#d8262b', '#f4f1ea', '#1f8a3b', '#f2c230', '#2a5db0', '#f4f1ea'].map(c => new T.Color(c));
    const pos = [], col = [], cuerda = []; let s0 = 4421; const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
    let k = 0;
    for (const [A, B] of tramos) {
      const a = new T.Vector3(...A), b = new T.Vector3(...B), L = a.distanceTo(b), comba = Math.min(1.6, 0.07 * L), n = Math.max(2, Math.floor(L / 0.5));
      const en = (t) => a.clone().lerp(b, t).add(new T.Vector3(0, -comba * 4 * t * (1 - t), 0));
      for (let i = 0; i <= 24; i++) cuerda.push(en(i / 24));
      for (let i = 0; i < n; i++) {
        const t0 = (i + 0.18) / n, t1 = (i + 0.82) / n, p0 = en(t0), p1 = en(t1), m = p0.clone().lerp(p1, 0.5);
        const giro = (r() - 0.5) * 0.5, punta = m.clone().add(new T.Vector3(Math.sin(giro) * 0.14, -0.36, Math.cos(giro) * 0.06 * (r() - 0.5)));
        pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, punta.x, punta.y, punta.z);
        const c = COL[k++ % COL.length]; for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.65, metalness: 0 }); this.materials.push(mat);
    const flags = new T.Mesh(g, mat); flags.name = 'banderitas'; flags.castShadow = flags.receiveShadow = false;
    const segs = []; for (let i = 0; i < tramos.length; i++) for (let j = 0; j < 24; j++) segs.push(cuerda[i * 25 + j], cuerda[i * 25 + j + 1]);
    const lm = new T.LineBasicMaterial({ color: '#3a3a3a' }); this.materials.push(lm);
    const linea = new T.LineSegments(new T.BufferGeometry().setFromPoints(segs), lm); linea.name = 'banderitas-cuerda';
    const grp = new T.Group(); grp.name = 'banderitas'; grp.add(flags, linea); this.group.add(grp); this.banderitas = grp;
  }
  /** Enciende los focos (k de 0 a 1: de noche, 1). */
  setLights(k) {
    if (!this.floodFace || this._lk === k) return; this._lk = k;
    this.floodFace.color.set('#8a8d90').lerp(new this.THREE.Color(this.look.luz || '#fffaf0'), k); this.floodGlow.opacity = 0.9 * k;
    for (const sp of this.floodSprites || []) sp.visible = k > 0;
    // (y el cono de luz que baja de cada foco, en cuanto se encienden por primera vez: haces.js)
    if (k > 0 && this.floodSprites?.length && !this.conos) { this.conos = hacesDeFocos(this.THREE, this); if (this.conos) this.group.add(this.conos); }
    if (this.conos) { this.conos.visible = k > 0; this.conos.material.uniforms.uK.value = this.conos.userData.k * k; }
  }
  // cubierta: 'wood', pórticos de madera laminada atirantados con acero (como los frontones nuevos de la Cuenca y de la
  // montaña); 'metal', cerchas de acero con chapa y una franja translúcida junto a la cumbrera (como Labrit). A dos
  // aguas por encima del frontis; los pilares de la derecha, detrás de las gradas; los de la izquierda, sobre la pared.
  // Todo junto en pocas mallas (unas cinco llamadas de dibujo) y sin sombras, para que la cancha se vea clara.
  buildRoof(T, M, th, xa, xb, za, zb) {
    const C = COURT, wood = th.roof === 'wood', H0 = C.FRONT_H + 1.3, xm = (xa + xb) / 2, H1 = H0 + 1.7;
    const ang = Math.atan2(H1 - H0, xm - xa), run = Math.hypot(xm - xa, H1 - H0), ca = Math.cos(ang), sa = Math.sin(ang);
    const frame = [], steel = [], top = [], under = [], clear = [];
    const nP = 6, zs = Array.from({ length: nP }, (_, k) => za + 0.5 + k * (zb - za - 1) / (nP - 1));
    const depth = wood ? 0.75 : 0.9, sec = wood ? 0.24 : 0.16;
    for (const z of zs) {
      // pilar de la derecha (desde el suelo) y el de la izquierda (desde lo alto de la pared o del frontis)
      frame.push({ w: wood ? 0.34 : 0.26, h: H0, d: wood ? 0.34 : 0.26, x: xb - 0.25, y: H0 / 2, z });
      const yl = z < 0.2 ? C.FRONT_H : C.LEFT_H; frame.push({ w: 0.3, h: H0 - yl, d: 0.3, x: xa + 0.3, y: (H0 + yl) / 2, z });
      for (const s of [-1, 1]) {
        // los dos faldones del pórtico (vigas inclinadas); en metal, cordón de arriba y de abajo con montantes
        const cx = s < 0 ? (xa + xm) / 2 : (xm + xb) / 2, a = s < 0 ? ang : -ang;
        frame.push({ w: run + 0.2, h: wood ? depth : 0.2, d: sec, x: cx, y: (H0 + H1) / 2 - (wood ? depth / 2 : 0.1), z, rz: a });
        if (!wood) for (let k = 1; k < 6; k++) { const t = k / 6, x = s < 0 ? xa + (xm - xa) * t : xm + (xb - xm) * t, yt = H0 + (H1 - H0) * (s < 0 ? t : 1 - t);
          frame.push({ w: 0.08, h: yt - H0 + 0.1, d: 0.08, x, y: (yt + H0) / 2 - 0.1, z });
          frame.push({ w: Math.hypot((xm - xa) / 6, yt - H0), h: 0.07, d: 0.07, x: x - s * (xm - xa) / 12, y: (yt + H0) / 2 - 0.1, z, rz: s * Math.atan2(yt - H0, (xm - xa) / 6) }); }
      }
      // tirante de acero de lado a lado y la péndola del centro (en metal, el cordón de abajo)
      steel.push({ w: xb - xa - 0.6, h: wood ? 0.05 : 0.16, d: wood ? 0.05 : 0.12, x: xm, y: H0 - (wood ? 0.35 : 0.1), z });
      if (wood) steel.push({ w: 0.04, h: H1 - H0 - 0.4, d: 0.04, x: xm, y: (H0 + H1) / 2 - 0.55, z });
    }
    // correas a lo largo, sobre las vigas
    for (const s of [-1, 1]) for (let k = 0; k <= 4; k++) {
      const t = (k + 0.3) / 5, x = s < 0 ? xa + (xm - xa) * t : xb - (xb - xm) * t, y = H0 + (H1 - H0) * t;
      frame.push({ w: wood ? 0.14 : 0.1, h: wood ? 0.2 : 0.14, d: zb - za, x, y: y + 0.08, z: (za + zb) / 2 });
    }
    // tabicas: el canto de la cubierta en los aleros y en los dos hastiales (así se lee su grosor de lejos)
    for (const s of [-1, 1]) {
      frame.push({ w: 0.12, h: 0.5, d: zb - za + 0.4, x: s < 0 ? xa - 0.38 : xb + 0.38, y: H0 + 0.1, z: (za + zb) / 2 });
      for (const zz of [za - 0.2, zb + 0.2]) frame.push({ w: run + 0.45, h: 0.5, d: 0.12, x: s < 0 ? (xa + xm) / 2 - 0.15 : (xm + xb) / 2 + 0.15, y: (H0 + H1) / 2 + 0.2, z: zz, rz: s < 0 ? ang : -ang });
    }
    // faldones: por fuera la cubierta; por dentro, tablas de madera o la chapa clara; en metal, franja translúcida arriba
    const band = wood ? 0 : 1.3, D = zb - za + 0.4, zc = (za + zb) / 2;
    for (const s of [-1, 1]) {
      // punto a t metros del alero subiendo por el faldón (encima de vigas y correas)
      const at = (t) => [s < 0 ? xa + t * ca : xb - t * ca, H0 + t * sa + 0.24], a = s < 0 ? ang : -ang;
      const t0 = -0.35, t1 = run - band, [ox, oy] = at((t0 + t1) / 2);
      top.push({ plane: true, w: t1 - t0, d: D, x: ox, y: oy + 0.04, z: zc, rz: a, up: true });
      under.push({ plane: true, w: t1 - t0, d: D, x: ox, y: oy, z: zc, rz: a, up: false });
      if (band) { const [bx, by] = at(run - band / 2); clear.push({ plane: true, w: band, d: D, x: bx, y: by + 0.02, z: zc, rz: a, up: true }); }
    }
    const wTex = wood ? canvasTex(T, 256, 256, (c, w, h) => {   // tablas machihembradas, cada una con su veta
      for (let i = 0; i < 8; i++) { c.fillStyle = tone(rgb('#c8965e'), 0.88 + Math.random() * 0.2); c.fillRect(0, i * h / 8, w, h / 8 - 2); }
      c.fillStyle = 'rgba(90,55,25,.5)'; for (let i = 0; i < 8; i++) c.fillRect(0, i * h / 8 - 2, w, 2);
      grain(c, w, h, 1500, 0.05); }, [6, 30]) : canvasTex(T, 256, 64, (c, w, h) => {   // chapa grecada
      for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#6f787e'); gr.addColorStop(0.5, '#9aa3a8'); gr.addColorStop(1, '#646d73'); c.fillStyle = gr; c.fillRect(x, 0, 16, h); } }, [1, 20]);
    const mk = (list, mat, name) => { if (!list.length) return; const m = new T.Mesh(boxesGeo(T, list), mat); m.name = name; m.castShadow = m.receiveShadow = false; this.group.add(m); };
    mk(frame, M({ color: wood ? '#b98a55' : (th.steel || '#5b6670'), roughness: wood ? 0.7 : 0.5, metalness: wood ? 0 : 0.35, emissive: wood ? '#2a1a0c' : '#111518' }), 'cubierta-estructura');
    mk(steel, M({ color: '#3d4247', roughness: 0.45, metalness: 0.5 }), 'cubierta-tirantes');
    mk(top, M({ color: th.roofTop || (wood ? '#5d6166' : '#a2a8ab'), roughness: 0.75, metalness: wood ? 0.1 : 0.3 }), 'cubierta');
    mk(under, M({ map: wTex, roughness: 0.85, emissive: wood ? '#3a2612' : '#262b2e' }), 'cubierta-techo');
    if (clear.length) { const m = M({ color: '#e9f1f2', roughness: 0.3, transparent: true, opacity: 0.72, depthWrite: false, side: T.DoubleSide, emissive: '#8a9a9e' }); mk(clear, m, 'cubierta-translucida'); }
    // pilares de la derecha: también chocan (los de dentro de las gradas ya están en su caja)
    for (const z of zs) this.boxes.push({ x: xb - 0.25, z, w: 0.4, d: 0.4 });
    this.postZ = zs;   // (el público no se sienta en la fila de arriba delante de un pilar)
  }
  /** La pared de rebote para la cámara cam: si queda detrás de ella y mirando a la cancha, no se pinta; si no, entera. Sin término medio: ni se aclara ni vuelve poco a
   *  poco. Se llama con la cámara ya puesta, en cada imagen (match.js). El cambio no se ve: al cruzarla, la pared está a la espalda de la cámara, y en un corte, el plano
   *  ya es otro. (alta: en el vuelo de entrada, la cámara que viene de lejos y pasa por encima la ve entera, por fuera) */
  detrasDelRebote(cam, alta = false) {
    if (!this.rebMeshes?.length) return;
    const p = this.group.worldToLocal((this._rebV ||= new this.THREE.Vector3()).copy(cam.position)), Z = COURT.REBOTE;
    const quita = p.z > Z - 0.3 && (!alta || (p.z < Z + 12 && p.y < COURT.REBOTE_H + 3 && Math.abs(p.x) < 14));
    if (quita === !!this.rebQuitado) return;
    this.rebQuitado = quita; for (const o of this.rebMeshes) o.visible = !quita;
  }
  /** La pared de rebote, puesta (al acabar el partido) */
  ponRebote() { this.rebQuitado = false; for (const o of this.rebMeshes || []) o.visible = true; }
  /** Lo grande que se dibuja la pelota, en veces la de verdad: ella, su sombra (showBall) y su estela */
  tamBola(k) { this.ball.scale.setScalar(k); this.rastro.ancho(k); }
  hideBall() { this.ball.visible = false; this.shadow.visible = false; this.rastro.quita(); }
  // (quieta: la pelota agarrada en la mano para sacar no gira; solo rueda cuando va por su cuenta. El autor, 5 dic 2026: «la
  // pelota no va girando, está estática; solo empieza a moverse una vez que la botamos en el suelo para sacar»)
  showBall(p, glow = 0, quieta = false) {
    const b = this.ball; b.visible = this.shadow.visible = true;
    b.position.set(p.x, p.y, p.z); if (!quieta) { b.rotation.x += 0.25; b.rotation.y += 0.1; }
    // (con luz propia del color del cuero —bola.js—, nunca se queda gris a la sombra ni lejos de los focos: la pelota es lo que hay que ver)
    this.ballMat.emissive.setRGB(0.2 + glow * 0.8, 0.19 + glow * 0.66, 0.165 + glow * 0.1);
    this.shadow.position.set(p.x, 0.012, p.z);
    const s = 1 + Math.min(1.4, Math.max(0, p.y) * 0.32); this.shadow.scale.setScalar(s * this.ball.scale.x); this.shadow.material.opacity = Math.max(0.2, 0.62 / s);   // (pegada al suelo, recogida y oscura; según sube, más ancha y más floja)
    this.rastro.sigue(p);
  }
  /** La estela según lo fuerte que va (0 a 1): un toque casi sin estela; un pelotazo, larga, más opaca y algo dorada. Siempre clara: en los frontones muy claros era de sombra, y oscurecía la pelota por detrás */
  estela(k) {
    const c = (this._rc ||= new this.THREE.Color()).setRGB(1, 0.97 - k * 0.12, 0.85 - k * 0.45); this.rastro.pon(k, c);
  }
  /** Un pelotazo en el frontis: su marca, en x, y (en la cancha) */
  marca(x, y) {
    const M = this.marcas; if (!M || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const k = M[this.marcaI++ % M.length]; k.m.position.set(x, Math.max(0.05, y), 0.012); k.m.visible = true; k.t = 0; k.fuera = 0; k.m.material.opacity = 1;
  }
  /** Las marcas del tanto, fuera (en medio segundo) */
  marcasFuera() { for (const k of this.marcas || []) if (k.m.visible && !k.fuera) k.fuera = 1e-3; }
  pop(p, normal = 'z') {
    const f = this.flash; f.visible = true; f.position.set(p.x, Math.max(0.03, p.y), p.z + (normal === 'z' ? 0.06 : 0));
    f.rotation.set(normal === 'y' ? -Math.PI / 2 : 0, normal === 'x' ? Math.PI / 2 : 0, 0);
    f.material.opacity = 0.9; f.scale.setScalar(0.6); this.flashT = 0.35;
  }
  /** Los charcos de este partido (charcos.js): la lista, cuánta agua queda y el cielo que reflejan; sin lista, fuera */
  ponCharcos(L, agua = 1, cielo = null) {
    if (this.charcos && this.charcos.L !== L) { this.charcos.dispose(); this.charcos = null; }
    if (!L?.length) return; const C = COURT, th = this.look;
    if (!this.charcos) { this.charcos = new Charcos(this.THREE, L, { W: C.W, largo: C.L, izq: this.tipo === 'plaza' ? 0 : C.LEFT_H, alto: C.FRONT_H, frente: this.frontisX ?? C.W / 2, chapaY: C.CHAPA, pared: th.wall, frontis: th.stone || th.frontis, chapa: th.chapa }, cielo); this.group.add(this.charcos.group); }
    this.charcos.U.uAgua.value = agua;
  }
  tick(dt, enJuego = false) {
    this.polvo.gasta(dt); this.charcos?.tick(dt); this.pajaros?.tick(dt, enJuego);
    // (la marca, viva al dar la pelota y apagándose enseguida: en 1,4 s ya no está)
    for (const k of this.marcas || []) { if (!k.m.visible) continue; k.t += dt; let o = k.t < 0.15 ? 1 : 1 - (k.t - 0.15) / 1.25;
      if (o <= 0) { k.m.visible = false; continue; }
      if (k.fuera) { k.fuera += dt; if (k.fuera >= 0.5) { k.m.visible = false; continue; } o *= 1 - k.fuera / 0.5; } k.m.material.opacity = o; }
    if (this.flashT > 0) { this.flashT -= dt; const k = 1 - this.flashT / 0.35; this.flash.scale.setScalar(0.6 + k * 2.2); this.flash.material.opacity = 0.9 * (1 - k); if (this.flashT <= 0) this.flash.visible = false; }
    if (this.chapaT > 0) { this.chapaT = Math.max(0, this.chapaT - dt); this.chapaMat.emissive.setRGB(this.chapaT * 1.6, 0.1 * this.chapaT, 0.1 * this.chapaT); }
  }
  // (todo lo de la cancha es suyo: también los materiales sueltos, el marcador, el cielo del cubierto, los focos y sus
  // texturas. Antes solo se soltaban los de this.materials y su map: al cambiar de cubierto entre ronda y ronda de un
  // campeonato, lo demás se quedaba en la tarjeta gráfica)
  /** Lo que hay de obra en la cancha, para que nada de alrededor lo atraviese (lugar.js): [{ x0, x1, z0, z1, alto }] en las
   *  medidas de la cancha: el frontis, la pared izquierda, el rebote, la grada (baja) y lo que lleve detrás (la iglesia, la
   *  casa consistorial); y la cubierta entera, si está cubierto */
  obstaculos() {
    const o = (this.boxes || []).map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, z0: b.z - b.d / 2, z1: b.z + b.d / 2, alto: b.grada ? b.grada + 0.6 : b.w === 3.3 ? 2 : 12 }));
    if (this.techo) o.push({ ...this.techo, alto: 16 });
    return o;
  }
  /** Le cambia los colores. Devuelve false si lo que cambia no es solo de pintar: hay que montar otra */
  repinta(look) { if (!this.pintura?.cambia({ ...THEMES.plaza, ...look })) return false; this.charcos?.dispose(); this.charcos = null; return true; }
  /** guarda: los lienzos del lugar se quedan sin soltar, para la cancha que se monta detrás (lugar.js, lienzo). Los devuelve: quien los pide suelta después los que no se aprovechen */
  dispose(guarda = false) {
    this.oclusion?.tex.dispose(); this.oclusion = null; this.reflejo?.dispose(); this.reflejo = null; this.pantallas?.dispose(); this.pantallas = null;
    const mats = new Set(this.materials);
    this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (!o.isSkinnedMesh) for (const m of [].concat(o.material || [])) mats.add(m); });
    const pintado = (guarda && this.lugar?.userData.pintado) || null, queda = new Set([...(pintado?.values() || [])].flat());
    for (const m of mats) { for (const v of Object.values(m)) if (v?.isTexture && !queda.has(v)) v.dispose(); m.dispose(); }
    return pintado;
  }
}

const f4 = (v) => Number(v).toFixed(4);
const vale = (x) => typeof x === 'function' ? x() : x;   // (un color, o cómo se saca del aspecto)
// Las rayas de una pared (la izquierda, el frontis y la derecha del trinquete), calculadas en el sombreador como las del
// suelo (rayasNitidas, abajo): cada píxel mide su distancia a la raya y solo se suaviza lo que ocupa un píxel, y a lo lejos
// la raya no baja de dos píxeles y medio. o.uv: las coordenadas de la cara en metros (x a lo largo, y de alto), a partir de
// la uv de la cara; o.cuerpo: el trozo de sombreador que, con p (esas coordenadas) y wx, wy (lo que ocupa un píxel),
// calcula a (cuánto de o.line, el blanco de las rayas) y r (cuánto de o.mark, el rojo de lo que es malo).
// franja(): una raya pegada por un borde a algo que la tapa (la chapa, el colchón): crece desde ese borde (s = −1, hacia
// abajo; 1, hacia arriba) y a lo lejos se ensancha solo hacia el lado que se ve.
const GLSL_RAYAS = `float raya(float d, float media, float w) { float m = max(media, w * 1.2); return 1.0 - smoothstep(m - w * 0.8, m + w * 0.8, abs(d)); }
float rayaP(float d, float media, float w) { float m = max(media, w * 0.9); return 1.0 - smoothstep(m - w * 0.6, m + w * 0.6, abs(d)); }
float franja(float y, float borde, float alto, float w, float s) { float d = (y - borde) * s, h = max(alto, w * 2.6); return smoothstep(-w * 0.7, w * 0.7, d) * (1.0 - smoothstep(h - w * 0.7, h + w * 0.7, d)); }`;
// (los postes de numStyle 'propio', cada uno con lo que mide y cómo remata en su foto; las mismas rayas de borde limpio que los demás)
function glslPoste(P, K4, K7, nK, Q) {
  const sq = P.saque ?? P.alto;
  return `  float sq = max(1.0 - step(0.1, abs(k - ${f4(K4)})), 1.0 - step(0.1, abs(k - ${f4(K7)}))), yt = mix(${f4(P.alto)}, ${f4(sq)}, sq);
` + (P.remate === 'placa' ? `  float dp = max(max(abs(dz) - ${f4(P.ancho / 2)}, p.y - yt), ${f4(P.desde)} + abs(dz) - p.y), wp = max(fwidth(dp), 1e-5);
  f = hay * (1.0 - smoothstep(-wp, wp, dp));` : `  a = hay * rayaP(dz, ${f4(P.ancho / 2)}, wx) * (1.0 - smoothstep(yt - wy, yt + wy, p.y)) * smoothstep(${f4(P.desde)} - wy, ${f4(P.desde)} + wy, p.y);`)
    + (P.remate === 'aro' || P.remate === 'disco' ? `
  float dq = length(vec2(dz, p.y - yt - ${f4(P.hueco + P.r)})) - ${f4(P.r)}, wq = max(fwidth(dq), 1e-5);
  ${P.remate === 'disco' ? 'f = hay * (1.0 - smoothstep(-wq, wq, dq));' : `a = max(a, hay * rayaP(dq + ${f4(P.trazo / 2)}, ${f4(P.trazo / 2)}, wq));`}` : '')
    + (P.saqueColor ? `
  f = a * sq; a *= 1.0 - sq;` : '')   // (saqueColor: los del 4 y el 7, de otro color, como los naranjas del Beotibar)
    + (P.medio ? `
  { float km = floor(p.x / ${f4(Q)}) + 0.5, dm = p.x - km * ${f4(Q)}; a = max(a, step(0.4, km) * step(km, ${f4(nK)}) * rayaP(dm, ${f4(P.ancho * 0.36)}, wx) * (1.0 - smoothstep(${f4(P.medio)} - wy, ${f4(P.medio)} + wy, p.y)) * smoothstep(${f4(P.desde)}, ${f4(P.desde + 0.03)}, p.y)); }` : '');
}
function rayasCara(T, mat, o) {
  const U = { uLine: { value: new T.Color() }, uMark: { value: new T.Color() }, uFill: { value: new T.Color() } };
  tinta(() => { const L = vale(o.line); U.uLine.value.set(L); U.uMark.value.set(vale(o.mark)); U.uFill.value.set(vale(o.fill) || L); });
  const clave = 'cara-' + [...(o.uv + o.cuerpo)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7);
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCara;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCara = ${o.uv};`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vCara; uniform vec3 uLine; uniform vec3 uMark; uniform vec3 uFill;
${GLSL_RAYAS}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec2 p = vCara; float wx = max(fwidth(p.x), 1e-5), wy = max(fwidth(p.y), 1e-5), a = 0.0, r = 0.0, f = 0.0;${o.cuerpo}
  diffuseColor.rgb = mix(diffuseColor.rgb, uFill, f);
  diffuseColor.rgb = mix(diffuseColor.rgb, uLine, a);
  diffuseColor.rgb = mix(diffuseColor.rgb, uMark, r); }`);
  };
  mat.customProgramCacheKey = () => clave;
  return U;
}

// Las rayas del suelo de la cancha, calculadas en el sombreador en vez de pintadas en la textura. Pintadas, se
// emborronaban a lo lejos: el suelo se ve muy de lado, la tarjeta gráfica lo mezcla con sus versiones pequeñas y en el
// móvil la textura va a la mitad (el autor, 17 de noviembre de 2026, con una captura del iPhone: «Las líneas del frontón
// se difuminan. La línea tiene que ser perfecta»). Aquí cada píxel mide su distancia exacta a cada raya y solo se suaviza
// lo que ocupa un píxel (fwidth), así que el borde sale limpio cerca y lejos; a lo lejos la raya no baja de unos dos
// píxeles y medio de ancho, con el borde fundido en píxel y medio (18 de noviembre de 2026: con algo más de un píxel, al
// moverse la cámara la raya saltaba de un píxel al de al lado y el autor la veía vibrar y parpadear). Todas, de 10 cm (RAYA.ancho, la mitad).
/** De qué color se pinta una raya en un suelo: del suyo, pero sin que destaque más que la pelota —el contraste con el suelo, RAYA.max como mucho— y sin que se pierda (RAYA.min) */
const RAYA = { min: 1.3, max: 1.6, ancho: 0.05 };
function colorRaya(T, raya, suelo) {
  const s = new T.Color(suelo), r = new T.Color(raya), lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, con = (c) => { const a = lum(c), b = lum(s); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  // (la raya que casi no se distingue de su suelo se aclara o, si el suelo ya es claro, se oscurece)
  if (con(r) < RAYA.min) r.set(lum(s) < 0.4 ? '#ffffff' : '#000000');
  if (con(r) <= RAYA.max) return r;
  let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (con(s.clone().lerp(r, m)) > RAYA.max) b = m; else a = m; } return s.clone().lerp(r, a);
}
function rayasNitidas(T, mat, o) {
  const C = COURT, f = (v) => Number(v).toFixed(4), FUERA = -9;
  // (falta, pasa y limite: a cuántos metros del frontis; FUERA, sin raya. En el trinquete, una sola raya de saque, la de los 17,5 m: no hay pasa; reglamento, art. 61. Las cambia setCuatro)
  const U = { uRaya: { value: new T.Color() }, uFalta: { value: o.TRQ ? TRINQ.SAQUE : C.FALTA }, uPasa: { value: o.TRQ ? FUERA : C.PASA }, uLimite: { value: FUERA } }, R = f(RAYA.ancho);
  tinta(() => U.uRaya.value.copy(colorRaya(T, vale(o.line), vale(o.suelo))));
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCancha;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCancha = vec2(${f(-o.W / 2)} + uv.x * ${f(o.fw)}, (1.0 - uv.y) * ${f(o.fl)});`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vCancha; uniform vec3 uRaya; uniform float uFalta; uniform float uPasa; uniform float uLimite;
float raya(float d, float media, float w) { float m = max(media, w * 1.2); return 1.0 - smoothstep(m - w * 0.8, m + w * 0.8, abs(d)); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ float x = vCancha.x, z = vCancha.y, wz = max(fwidth(z), 1e-5), wx = max(fwidth(x), 1e-5);
  float dentro = step(${f(-o.W / 2)}, x) * step(x, ${f(o.W / 2)});
  float a = max(raya(z - uFalta, ${R}, wz), max(raya(z - uPasa, ${R}, wz), raya(z - uLimite, ${R}, wz))) * dentro;
  // (la que separa la contracancha; en la plaza libre, que no tiene paredes, también la de la izquierda y la del fondo, que son sus límites; en el trinquete lo cierran las paredes)
  ${o.TRQ ? '' : `a = max(a, raya(x - ${f(o.W / 2)}, ${R}, wx) * step(z, ${f(o.PLZ ? o.L + RAYA.ancho : o.fl)}));`}
  ${o.PLZ ? `a = max(a, max(raya(x + ${f(o.W / 2 - RAYA.ancho)}, ${R}, wx) * step(z, ${f(o.L + RAYA.ancho)}), raya(z - ${f(o.L)}, ${R}, wz) * dentro));` : ''}
  diffuseColor.rgb = mix(diffuseColor.rgb, uRaya, a * 0.9); }`);
  };
  mat.customProgramCacheKey = () => `rayas-${o.TRQ ? 't' : o.PLZ ? 'p' : 'i'}-${f(o.fw)}-${f(o.fl)}-${f(o.L)}`;
  return U;
}
