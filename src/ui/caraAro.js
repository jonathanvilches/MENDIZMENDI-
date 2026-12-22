// LA CARA DE CADA PELOTARI EN SU ARO, TODAS IGUAL DE GRANDES Y CENTRADAS (22 dic 2026; el autor, con una captura del marcador: «las imágenes dentro
// del círculo de energía no están bien centradas y escaladas igual»). Las figuras tienen los ojos a la misma altura, pero no la cabeza: unos llevan
// el pelo rapado y otros rizos, y con el mismo recorte para todos la de uno llenaba el aro y la del otro se quedaba pequeña y a un lado. Aquí se
// mide la cabeza en la propia figura —con su pelo, sin el moño ni la coleta— y se encaja: mismo tamaño y en el centro. Vale para cualquier figura
// de cuerpo entero con el fondo transparente, también las que vengan
/** En una figura (rgba, ancho, alto): { x, y, d }, el centro y el diámetro del círculo que la encuadra, en píxeles; null si no se ve la cabeza */
export function mideCara(px, W, H) {
  const L = [], R = [], n = Math.round(H * 0.3);
  for (let y = 0; y < n; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 128) { if (a < 0) a = x; b = x; } L.push(a); R.push(b); }
  const w = (y) => L[y] < 0 ? 0 : R[y] - L[y] + 1;
  // (la barbilla: el cuello, lo más estrecho por debajo de la cara)
  let ch = -1, mn = Infinity; for (let y = Math.round(H * 0.22); y < n; y++) { const v = w(y); if (v > 0 && v < mn) { mn = v; ch = y; } }
  if (ch < 0) return null;
  const oj = w(Math.round(ch - H * 0.06)); let top = 0; while (top < ch && w(top) < oj * 0.62) top++;   // (sin el moño: desde donde la cabeza ya es ancha)
  if (!oj || ch - top < H * 0.08) return null;
  let cx = 0, k = 0; const an = []; for (let y = top; y < ch - H * 0.02; y++) { cx += (L[y] + R[y]) / 2; k++; an.push(w(y)); }
  an.sort((p, q) => p - q); const m = Math.sqrt((ch - top) * an[Math.floor(an.length * 0.6)]);
  return { x: cx / k, y: (top + ch) / 2 + m * 0.02, d: m * 1.42 };
}
const HECHAS = new Map();
/** Encaja la figura de un aro (img, dentro de su círculo) en cuanto está cargada */
export function encajaCara(img) {
  const pon = () => {
    let e = HECHAS.get(img.src);
    if (e === undefined) try { const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = Math.round(H * 0.32); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
      const r = mideCara(x.getImageData(0, 0, W, c.height).data, W, H); e = r && { w: W / r.d, x: r.x / r.d, y: r.y / r.d }; HECHAS.set(img.src, e); } catch (er) { e = null; }
    if (e) img.style.cssText = `width:${(e.w * 100).toFixed(1)}%;height:auto;left:${((0.5 - e.x) * 100).toFixed(1)}%;top:${((0.5 - e.y) * 100).toFixed(1)}%;transform:none`;
  };
  if (img.complete && img.naturalWidth) pon(); else img.addEventListener('load', pon, { once: true });
}
