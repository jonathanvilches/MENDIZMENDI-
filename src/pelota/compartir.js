// COMPARTIR EL RESULTADO (21 dic 2026, noche; el autor: «Añade todas las mejoras posibles al juego»): una imagen de pie con los dos pelotaris, el
// marcador y el frontón, para mandarla por WhatsApp o donde sea. Se hace entera en el aparato y solo sale si el jugador la comparte: el juego no
// manda nada a ningún sitio. Se prepara al salir el resumen (match.js, endPanel): al tocar el botón, el móvil tiene que abrir su menú de
// compartir al momento —Safari no deja si antes hay que esperar a que se pinte—. Donde no se puede compartir una imagen, en el ordenador,
// se guarda; en la app, sin menú de compartir del móvil, no sale el botón.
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
  const COL = { azul: ['#2f63ff', '#8fb2ff'], rojo: ['#e0147e', '#ff8fa0'] }, cy = COL[o.cols?.you] || COL.azul, cr = COL[o.cols?.rival] || COL.rojo;
  // el fondo: el morado del juego, con la luz de cada uno en su lado y las rayas finas de las pantallas
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d0c47'); g.addColorStop(0.55, '#120733'); g.addColorStop(1, '#0a041c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const [px, col] of [[W * 0.24, cy[0]], [W * 0.76, cr[0]]]) { g = x.createRadialGradient(px, 560, 20, px, 560, 520); g.addColorStop(0, col + 'b0'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = -H; i < W; i += 62) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H * 0.46, 0); x.stroke(); } x.restore();
  // los pelotaris, a la misma altura, el que gana un poco delante
  const pon = (img, cx, alto) => { if (!img) return; const k = alto / img.naturalHeight, w = img.naturalWidth * k; x.save(); x.shadowColor = 'rgba(4,1,12,.6)'; x.shadowBlur = 34; x.shadowOffsetY = 16; x.drawImage(img, cx - w / 2, 1000 - alto, w, alto); x.restore(); };
  const gana = o.you > o.rival, L = [[fy, W * 0.27, gana], [fr, W * 0.73, !gana]].sort((a, b) => a[2] - b[2]); for (const [im, cx, g1] of L) pon(im, cx, g1 ? 810 : 740);
  g = x.createLinearGradient(0, 700, 0, 960); g.addColorStop(0, 'rgba(10,4,28,0)'); g.addColorStop(0.6, 'rgba(10,4,28,.72)'); g.addColorStop(1, 'rgba(10,4,28,1)'); x.fillStyle = g; x.fillRect(0, 700, W, H - 700);
  // el texto: lo que manda, el marcador; lo demás, más pequeño
  const cabe = (t, f, tam, max) => { let s = tam; x.font = f(s); while (x.measureText(t).width > max && s > 18) x.font = f(--s); };
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#ff7ac8'; cabe(o.comp.toUpperCase(), (s) => B(800, s), 30, W - 160); try { x.letterSpacing = '4px'; } catch (e) { /* sin espaciado */ } x.fillText(o.comp.toUpperCase(), W / 2, 84); try { x.letterSpacing = '0px'; } catch (e) { /* nada */ }
  x.fillStyle = '#fff'; cabe(o.titulo.toUpperCase(), (s) => F(400, s), 68, W - 120); x.fillText(o.titulo.toUpperCase(), W / 2, 166);
  const y = 1080; x.fillStyle = cy[1]; x.font = F(400, 210); x.fillText(String(o.you), W * 0.27, y); x.fillStyle = cr[1]; x.fillText(String(o.rival), W * 0.73, y);
  x.fillStyle = 'rgba(255,255,255,.5)'; x.font = F(400, 90); x.fillText('–', W / 2, y - 45);
  x.fillStyle = '#fff'; for (const [n, px] of [[o.nombres.you, W * 0.27], [o.nombres.rival, W * 0.73]]) { cabe(n.toUpperCase(), (s) => B(800, s), 46, W * 0.42); x.fillText(n.toUpperCase(), px, y + 62); }
  if (o.dato) { x.fillStyle = '#ffd97a'; x.font = B(600, 34);   // (la frase del partido, en dos líneas parejas si no cabe en una)
    const P = o.dato.split(' '), an = (t) => x.measureText(t).width; let k = P.length;
    if (an(o.dato) > W - 160) { let m = Infinity; for (let i = 1; i < P.length; i++) { const a = Math.max(an(P.slice(0, i).join(' ')), an(P.slice(i).join(' '))); if (a < m) { m = a; k = i; } } if (m > W - 140) x.font = B(600, Math.floor(34 * (W - 140) / m)); }
    [P.slice(0, k), P.slice(k)].filter(a => a.length).forEach((a, i) => x.fillText(a.join(' '), W / 2, y + 126 + i * 42)); }
  x.fillStyle = '#cfc4ea'; cabe(o.sitio || '', (s) => B(600, s), 28, W * 0.6); x.textAlign = 'left'; x.fillText(o.sitio || '', 70, H - 46);
  x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = F(400, 40); x.fillText('HERRI PILOTA', W - 70, H - 44);
  const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); c.width = c.height = 0;   // (el lienzo, fuera enseguida: en el iPhone hay un tope para todos juntos)
  return b ? new File([b], 'herri-pilota.png', { type: 'image/png' }) : null;
}
/** Compartirla (o guardarla). Devuelve 'ok', 'no' (el jugador se lo ha pensado mejor) o 'mal' */
export async function comparte(f, texto = '') {
  if (!f) return 'mal';
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return 'ok'; } } catch (e) { if (e?.name === 'AbortError') return 'no'; }
  if (window.Capacitor?.isNativePlatform?.()) return 'mal';
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return 'ok';
}
