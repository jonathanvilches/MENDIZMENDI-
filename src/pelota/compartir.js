// COMPARTIR: el resultado de un partido, la portada de «El Frontis» y los logros.
// COMPARTIR EL RESULTADO (21 dic 2026, noche; el autor: «Añade todas las mejoras posibles al juego»): una imagen de pie con los dos pelotaris, el
// marcador y el frontón, para mandarla por WhatsApp o donde sea. Se hace entera en el aparato y solo sale si el jugador la comparte: el juego no
// manda nada a ningún sitio. Se prepara al salir el resumen (match.js, endPanel): al tocar el botón, el móvil tiene que abrir su menú de
// compartir al momento —Safari no deja si antes hay que esperar a que se pinte—. Donde no se puede compartir una imagen, en el ordenador,
// se guarda; en la app, sin menú de compartir del móvil, no sale el botón.
import { verdeDe } from '../ui/temaVerde.js';   // (el color que toca: en Herri Pilota, el verde de cada morado; ui/temaVerde.js)
import { JUEGO, DESDE_HERRIZ } from '../util/clave.js';
const W = 1080, H = 1350;
const foto = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
/** ¿Sale el botón? */
export const sePuede = () => { try { if (typeof File === 'undefined' || typeof HTMLCanvasElement === 'undefined') return false; if (navigator.canShare?.({ files: [new File([new Uint8Array(1)], 'a.png', { type: 'image/png' })] })) return true; } catch (e) { /* sin compartir */ }
  return !window.Capacitor?.isNativePlatform?.() && !matchMedia('(pointer: coarse)').matches; };

/** La imagen. o: { you, rival (los tantos), nombres: { you, rival }, cols: { you, rival } ('azul' | 'rojo'), figs: { you, rival } (sus imágenes),
 *  titulo, dato, sitio, comp }. Devuelve un File o null */
export async function imagen(o) {
  const F = (p, t) => `${p} ${t}px 'MZ Display', 'MZ Texto', sans-serif`, B = (p, t) => `${p} ${t}px 'MZ Cond', 'MZ Texto', sans-serif`;
  try { await Promise.all([document.fonts?.load?.(F(400, 40)), document.fonts?.load?.(B(800, 40))]); } catch (e) { /* con la letra que haya */ }
  const [fy, fr] = await Promise.all([foto(o.figs?.you), foto(o.figs?.rival)]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x) return null;
  const COL = { azul: ['#2f63ff', '#8fb2ff'], rojo: [verdeDe('#e0147e'), '#ff8fa0'] }, cy = COL[o.cols?.you] || COL.azul, cr = COL[o.cols?.rival] || COL.rojo;
  // el fondo: el morado del juego, con la luz de cada uno en su lado y las rayas finas de las pantallas
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, verdeDe('#1d0c47')); g.addColorStop(0.55, verdeDe('#120733')); g.addColorStop(1, verdeDe('#0a041c')); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const [px, col] of [[W * 0.24, cy[0]], [W * 0.76, cr[0]]]) { g = x.createRadialGradient(px, 560, 20, px, 560, 520); g.addColorStop(0, col + 'b0'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = -H; i < W; i += 62) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H * 0.46, 0); x.stroke(); } x.restore();
  // los pelotaris, a la misma altura, el que gana un poco delante
  const pon = (img, cx, alto) => { if (!img) return; const k = alto / img.naturalHeight, w = img.naturalWidth * k; x.save(); x.shadowColor = 'rgba(4,1,12,.6)'; x.shadowBlur = 34; x.shadowOffsetY = 16; x.drawImage(img, cx - w / 2, 1000 - alto, w, alto); x.restore(); };
  const gana = o.you > o.rival, L = [[fy, W * 0.27, gana], [fr, W * 0.73, !gana]].sort((a, b) => a[2] - b[2]); for (const [im, cx, g1] of L) pon(im, cx, g1 ? 810 : 740);
  g = x.createLinearGradient(0, 700, 0, 960); g.addColorStop(0, verdeDe('rgba(10,4,28,0)')); g.addColorStop(0.6, verdeDe('rgba(10,4,28,.72)')); g.addColorStop(1, verdeDe('rgba(10,4,28,1)')); x.fillStyle = g; x.fillRect(0, 700, W, H - 700);
  // el texto: lo que manda, el marcador; lo demás, más pequeño
  const cabe = (t, f, tam, max) => { let s = tam; x.font = f(s); while (x.measureText(t).width > max && s > 18) x.font = f(--s); };
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = verdeDe('#ff7ac8'); cabe(o.comp.toUpperCase(), (s) => B(800, s), 30, W - 160); try { x.letterSpacing = '4px'; } catch (e) { /* sin espaciado */ } x.fillText(o.comp.toUpperCase(), W / 2, 84); try { x.letterSpacing = '0px'; } catch (e) { /* nada */ }
  x.fillStyle = '#fff'; cabe(o.titulo.toUpperCase(), (s) => F(400, s), 68, W - 120); x.fillText(o.titulo.toUpperCase(), W / 2, 166);
  const y = 1080; x.fillStyle = cy[1]; x.font = F(400, 210); x.fillText(String(o.you), W * 0.27, y); x.fillStyle = cr[1]; x.fillText(String(o.rival), W * 0.73, y);
  x.fillStyle = 'rgba(255,255,255,.5)'; x.font = F(400, 90); x.fillText('–', W / 2, y - 45);
  x.fillStyle = '#fff'; for (const [n, px] of [[o.nombres.you, W * 0.27], [o.nombres.rival, W * 0.73]]) { cabe(n.toUpperCase(), (s) => B(800, s), 46, W * 0.42); x.fillText(n.toUpperCase(), px, y + 62); }
  if (o.dato) { x.fillStyle = '#ffd97a'; x.font = B(600, 34);   // (la frase del partido, en dos líneas parejas si no cabe en una)
    const P = o.dato.split(' '), an = (t) => x.measureText(t).width; let k = P.length;
    if (an(o.dato) > W - 160) { let m = Infinity; for (let i = 1; i < P.length; i++) { const a = Math.max(an(P.slice(0, i).join(' ')), an(P.slice(i).join(' '))); if (a < m) { m = a; k = i; } } if (m > W - 140) x.font = B(600, Math.floor(34 * (W - 140) / m)); }
    [P.slice(0, k), P.slice(k)].filter(a => a.length).forEach((a, i) => x.fillText(a.join(' '), W / 2, y + 126 + i * 42)); }
  x.fillStyle = verdeDe('#cfc4ea'); cabe(o.sitio || '', (s) => B(600, s), 28, W * 0.6); x.textAlign = 'left'; x.fillText(o.sitio || '', 70, H - 46);
  x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = F(400, 40); x.fillText(JUEGO.toUpperCase(), W - 70, H - 44);
  const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); c.width = c.height = 0;   // (el lienzo, fuera enseguida: en el iPhone hay un tope para todos juntos)
  return b ? new File([b], JUEGO.toLowerCase().replace(' ', '-') + '.png', { type: 'image/png' }) : null;
}
// (una foto desenfocada de fondo: pequeña y vuelta a agrandar, que Safari no tiene filtros en el lienzo)
function borrosa(x, im, X, Y, w, h) {
  const p = document.createElement('canvas'), q = p.getContext('2d'), k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; let a = 56, b = Math.max(1, Math.round(56 * h / w)); p.width = a; p.height = b;
  q.imageSmoothingQuality = 'high'; q.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, a, b); x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(p, X, Y, w, h); x.restore(); p.width = p.height = 0;
}
// (el texto en líneas parejas: tantas como hagan falta, sin dejar una palabra sola)
function lineas(x, texto, max) { const P = String(texto).split(' '), L = []; let l = ''; for (const w of P) { if (l && x.measureText(l + ' ' + w).width > max) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) L.push(l);
  if (L.length === 2) { let m = Infinity, k = 1; for (let i = 1; i < P.length; i++) { const v = Math.max(x.measureText(P.slice(0, i).join(' ')).width, x.measureText(P.slice(i).join(' ')).width); if (v < m) { m = v; k = i; } } return [P.slice(0, k).join(' '), P.slice(k).join(' ')]; } return L; }
const archivo = async (c, nombre) => { const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); c.width = c.height = 0; return b ? new File([b], nombre, { type: 'image/png' }) : null; };   // (el lienzo, fuera enseguida: en el iPhone hay un tope para todos juntos)

/** LA PORTADA DE «EL FRONTIS», DE PIE (22 dic 2026; el autor: «estaría bien que pudiéramos compartir cada logro, cada campeonato, cada
 *  txapela»): la del campeonato que se acaba de ganar, a la medida de Instagram. d: lo de game/portadaCampeon.js y el fondo */
export async function imagenPortada(d) {
  const R = (p, t) => `${p} ${t}px 'FR Romana', Georgia, serif`, X = (p, t) => `${p} ${t}px 'MZ Texto', sans-serif`, C = (p, t) => `${p} ${t}px 'MZ Cond', 'MZ Texto', sans-serif`, D = (p, t) => `${p} ${t}px 'MZ Display', 'MZ Texto', sans-serif`;
  try { await Promise.all([R(700, 40), X(500, 40), C(800, 40), D(400, 40)].map(f => document.fonts?.load?.(f))); } catch (e) { /* con la letra que haya */ }
  const F = await Promise.all((d.fotos || []).map(foto)), fondo = await foto(d.fondo); if (!F.length || F.some(f => !f)) return null;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x) return null; const M = 60, w = W - M * 2;
  x.fillStyle = '#f1ebde'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'center'; x.fillStyle = '#1d1a17';
  x.font = R(700, 122); x.fillText('El Frontis', W / 2, 138); x.fillStyle = '#575047'; x.font = X(600, 26); x.textAlign = 'left'; x.fillText(d.dia || '', M, 188); x.textAlign = 'right'; x.fillText(d.lema || '', W - M, 188);
  x.fillStyle = '#1d1a17'; x.fillRect(M, 208, w, 4); x.fillRect(M, 216, w, 2);
  // la foto: el frontón de la final, desenfocado; el confeti; y los campeones, como en la página
  const Y = 240, h = 630; x.save(); x.beginPath(); x.rect(M, Y, w, h); x.clip(); x.fillStyle = '#1f4638'; x.fillRect(M, Y, w, h); if (fondo) borrosa(x, fondo, M - 30, Y - 30, w + 60, h + 60); x.fillStyle = 'rgba(12,10,8,.3)'; x.fillRect(M, Y, w, h);
  let s = 31; const az = () => (s = s * 16807 % 2147483647) / 2147483647, papel = (n, a, b) => { for (let i = 0; i < n; i++) { const z = a + az() * b; x.save(); x.translate(M + az() * w, Y + az() * h); x.rotate(az() * 6.3); x.scale(1, 0.25 + az() * 0.75); x.fillStyle = ['#f3c84a', '#ffe28a', '#c98f1d', '#fff3c4'][(az() * 4) | 0]; x.fillRect(-z / 2, -z * 0.3, z, z * 0.6); x.restore(); } };
  papel(80, 8, 9); const dos = F.length > 1, alto = h * (dos ? 0.95 : 1.02);
  F.forEach((im, i) => { const cx = M + w * (dos ? (i ? 0.652 : 0.348) : 0.5); x.save(); x.translate(cx, Y + h - alto + 6); if (dos && !i) x.scale(-1, 1); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 26; x.drawImage(im, -alto / 2, 0, alto, alto); x.restore(); });
  papel(24, 15, 17); x.restore();
  // y el titular: lo más grande de la página, en tres líneas como mucho
  x.textAlign = 'left'; x.fillStyle = '#b01f2a'; x.font = C(800, 32); try { x.letterSpacing = '2px'; } catch (e) { /* sin espaciado */ } x.fillText(String(d.seccion || '').toUpperCase(), M, 930); try { x.letterSpacing = '0px'; } catch (e) { /* nada */ }
  let t = 92, L; do { x.font = R(700, t); L = lineas(x, d.titular, w); } while ((L.length > 2 || L.some(l => x.measureText(l).width > w)) && (t -= 3) > 48);
  x.fillStyle = '#1d1a17'; let y = 930; for (const l of L) { y += t * 1.0; x.fillText(l, M, y); }
  x.fillStyle = '#2d2823'; x.font = X(500, 36); y += 24; for (const l of lineas(x, d.entradilla, w).slice(0, 2)) { y += 44; x.fillText(l, M, y); }
  x.fillStyle = '#1d1a17'; x.fillRect(M, H - 88, w, 2); x.font = D(400, 38); x.fillText(JUEGO.toUpperCase(), M, H - 36);
  return archivo(c, 'el-frontis.png');
}
/** Un logro: un reto, un ascenso, un fichaje, una leyenda. o: { arriba, titulo, grande, estrellas (0 a 3), dato, figura (su imagen), color } */
export async function imagenLogro(o) {
  const F = (p, t) => `${p} ${t}px 'MZ Display', 'MZ Texto', sans-serif`, B = (p, t) => `${p} ${t}px 'MZ Cond', 'MZ Texto', sans-serif`;
  try { await Promise.all([document.fonts?.load?.(F(400, 40)), document.fonts?.load?.(B(800, 40))]); } catch (e) { /* con la letra que haya */ }
  const im = await foto(o.figura), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x) return null; const col = o.color === 'rojo' ? verdeDe('#e0147e') : '#2f63ff';
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, verdeDe('#1d0c47')); g.addColorStop(0.55, verdeDe('#120733')); g.addColorStop(1, verdeDe('#0a041c')); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W / 2, 560, 20, W / 2, 560, 640); g.addColorStop(0, col + 'c0'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = -H; i < W; i += 62) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H * 0.46, 0); x.stroke(); } x.restore();
  if (im) { const a = 1240, k = a / im.naturalHeight, w = im.naturalWidth * k; x.save(); x.shadowColor = 'rgba(4,1,12,.6)'; x.shadowBlur = 34; x.shadowOffsetY = 16; x.drawImage(im, W / 2 - w / 2, 130, w, a); x.restore(); }
  g = x.createLinearGradient(0, 640, 0, 930); g.addColorStop(0, verdeDe('rgba(10,4,28,0)')); g.addColorStop(0.6, verdeDe('rgba(10,4,28,.72)')); g.addColorStop(1, verdeDe('rgba(10,4,28,1)')); x.fillStyle = g; x.fillRect(0, 640, W, H - 640);
  x.textAlign = 'center'; const cabe = (t, f, tam, max) => { let s = tam; x.font = f(s); while (x.measureText(t).width > max && s > 18) x.font = f(--s); };
  x.fillStyle = verdeDe('#ff7ac8'); cabe(String(o.arriba || '').toUpperCase(), (s) => B(800, s), 34, W - 160); try { x.letterSpacing = '4px'; } catch (e) { /* sin espaciado */ } x.fillText(String(o.arriba || '').toUpperCase(), W / 2, 92); try { x.letterSpacing = '0px'; } catch (e) { /* nada */ }
  let y = o.grande ? 1010 : 1040; if (o.grande) { x.fillStyle = '#fff'; x.font = F(400, 190); x.fillText(o.grande, W / 2, y); y += 20; }
  if (o.estrellas != null) { const r = 34; for (let i = 0; i < 3; i++) { x.save(); x.translate(W / 2 + (i - 1) * 96, y + 34); x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.46 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fillStyle = i < o.estrellas ? '#ffd97a' : 'rgba(255,255,255,.18)'; x.fill(); x.restore(); } y += 90; }
  x.fillStyle = '#fff'; cabe(String(o.titulo || '').toUpperCase(), (s) => F(400, s), 78, W - 120); y += 74; x.fillText(String(o.titulo || '').toUpperCase(), W / 2, y);
  if (o.dato) { x.fillStyle = '#ffd97a'; x.font = B(600, 36); for (const l of lineas(x, o.dato, W - 160).slice(0, 2)) { y += 50; x.fillText(l, W / 2, y); } }
  x.fillStyle = '#fff'; x.font = F(400, 40); x.fillText(JUEGO.toUpperCase(), W / 2, H - 44);
  return archivo(c, JUEGO.toLowerCase().replace(' ', '-') + '.png');
}
/** Un botón de compartir: la imagen (haz, que devuelve su File) se prepara al rato de salir la pantalla y el botón se enseña cuando está lista */
export function enchufa(b, haz, texto = '', ms = 700) {
  if (!b) return; let f = null;
  setTimeout(async () => { if (!b.isConnected) return; try { f = await haz(); } catch (e) { console.warn('compartir', e); } if (f) { b.hidden = false; b.disabled = false; } else b.remove(); }, ms);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (f) comparte(f, texto); });
}
/** La dirección del juego, para quien reciba la imagen (en la app de las tiendas, nada: aún no hay ficha a la que llevar) */
export const enlace = () => { try { return window.Capacitor?.isNativePlatform?.() || !/^https?:$/.test(location.protocol) || /claude/.test(location.hostname) ? '' : DESDE_HERRIZ ? new URL('./herri-pilota/', document.baseURI).href : location.origin + location.pathname; } catch (e) { return ''; } };
/** Compartirla (o guardarla). Devuelve 'ok', 'no' (el jugador se lo ha pensado mejor) o 'mal' */
export async function comparte(f, texto = '') {
  if (!f) return 'mal'; const url = enlace(); if (url) texto = `${texto}\n${url}`;   // (dentro del texto: con la dirección aparte, algunas apps se quedan con ella y tiran la imagen)
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return 'ok'; } } catch (e) { if (e?.name === 'AbortError') return 'no'; }
  if (window.Capacitor?.isNativePlatform?.()) return 'mal';
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return 'ok';
}
