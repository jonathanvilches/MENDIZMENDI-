// LA CARA DE CADA PELOTARI EN SU ARO, TODAS IGUAL DE GRANDES Y CENTRADAS (22 dic 2026; el autor, con una captura del marcador: «las imágenes dentro
// del círculo de energía no están bien centradas y escaladas igual»; después, «hay mucho espacio en la parte superior» y «las jugadoras con coleta las
// cuentas como cara»). Primero se medía la cabeza con su pelo, y una coleta o unos rizos hacían la cara más pequeña y la echaban a un lado. Pero todas
// las figuras son de cuerpo entero y la cara mide lo mismo en todas: aquí se busca solo dónde está —el cuello y, encima, la mandíbula— y se encuadra
// igual para todos; el pelo, la coleta o el moño quedan alrededor. Vale para cualquier figura de cuerpo entero con el fondo transparente, también las
// que vengan
const LADO = 0.236, SUBE = 0.1;   // (el diámetro del aro y lo que sube su centro desde el cuello, en alturas de la figura)
/** En una figura (rgba, ancho, alto): { x, y, d }, el centro y el diámetro del círculo que la encuadra, en píxeles; null si no se ve la cabeza */
export function mideCara(px, W, H) {
  const lleno = (x, y) => px[(y * W + x) * 4 + 3] > 128;
  // (los tramos seguidos de una fila: la coleta suelta es un tramo, y el cuello, otro)
  const tramos = (y) => { const T = []; let a = -1; for (let x = 0; x <= W; x++) { const si = x < W && lleno(x, y); if (si && a < 0) a = x; else if (!si && a >= 0) { T.push([a, x - 1]); a = -1; } } return T; };
  // (el cuello: lo más estrecho por debajo de la cara, cerca del eje del cuerpo)
  let cuello = null, eje = 0, k = 0; for (let y = Math.round(H * 0.3); y < H * 0.318; y++) for (const [a, b] of tramos(y)) if (b - a > W * 0.12) { eje += (a + b) / 2; k++; }
  eje = k ? eje / k : W / 2;
  for (let y = Math.round(H * 0.235); y < H * 0.3; y++) for (const [a, b] of tramos(y)) { const w = b - a + 1; if (w > H * 0.05 && Math.abs((a + b) / 2 - eje) < H * 0.05 && (!cuello || w < cuello.w)) cuello = { w, y, x: (a + b) / 2 }; }
  if (!cuello) return null;
  // (y el centro, el de la mandíbula: el tramo que sigue al cuello hacia arriba)
  const cs = []; for (let y = cuello.y - Math.round(H * 0.045); y < cuello.y - H * 0.008; y++) { const t = tramos(y).find(([a, b]) => cuello.x >= a && cuello.x <= b); if (t) cs.push((t[0] + t[1]) / 2); }
  cs.sort((p, q) => p - q); return { x: cs.length ? cs[cs.length >> 1] : cuello.x, y: cuello.y - H * SUBE, d: H * LADO };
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
