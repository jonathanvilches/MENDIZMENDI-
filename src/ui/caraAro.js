// LA CARA DE CADA PELOTARI EN SU ARO, TODAS IGUAL DE GRANDES Y CENTRADAS (22 dic 2026; el autor, con una captura del marcador: «las imágenes dentro
// del círculo de energía no están bien centradas y escaladas igual»; después, «hay mucho espacio en la parte superior» y «las jugadoras con coleta las
// cuentas como cara»). Primero se medía la cabeza con su pelo, y una coleta o unos rizos hacían la cara más pequeña y la echaban a un lado. Pero todas
// las figuras son de cuerpo entero y la cara mide lo mismo en todas: aquí se busca solo dónde está —el cuello y, encima, la mandíbula— y se encuadra
// igual para todos; el pelo, la coleta o el moño quedan alrededor. Vale para cualquier figura de cuerpo entero con el fondo transparente, también las
// que vengan
import { CARAS } from '../data/carasPelotaris.js';
// (TODAS IGUAL DE GRANDES, DE VERDAD —23 dic 2026; el autor: «Sigo viendo diferentes tamaños en las caras… Algunas cabezas son más pequeñas que otras»—: cada
// figura está medida de antemano por los ojos, la mejilla, la barbilla y la coronilla —tools/mide-caras.mjs, data/carasPelotaris.js—, y el marcador y la tabla de
// la liguilla usan esa medida. Lo de aquí abajo, para una figura que no esté en la tabla)
// (CON AIRE ALREDEDOR —23 dic 2026; el autor, con la captura del partido: «la cabeza ocupa todo el círculo. Tiene que tener un poquito de margen para que se
// vea un poquito el fondo»—. El círculo se medía del cuello a la frente, y el pelo se salía por arriba y por los lados. Ahora, la misma escala para todos
// —la cara mide lo mismo—, más abierta, y la altura según cada pelo: por encima de la coronilla queda siempre el mismo aire, AIRE, y por debajo asoman el
// cuello y la camiseta. Un pelo muy alto abre el círculo lo justo, CABE)
const LADO = 0.292, AIRE = 0.1, CABE = 0.76;   // (el diámetro del aro, en alturas de la figura; el aire de arriba y lo que ocupa como mucho la cabeza, del pelo a la barbilla, en diámetros)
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
  cs.sort((p, q) => p - q); const x = cs.length ? cs[cs.length >> 1] : cuello.x;
  // (la coronilla: la primera fila casi tan ancha como la cabeza. Un moño, más estrecho, no cuenta como cara —si no, a las del moño se les encogía—: solo sube
  // un tercio de lo que asoma, para que quepa casi entero en el aire de arriba)
  const desde = (ancho) => { for (let y = 0; y < cuello.y; y++) if (tramos(y).some(([a, b]) => b - a > H * ancho && a < x + H * 0.05 && b > x - H * 0.05)) return y; return 0; };
  const pelo = desde(0.02), corona = desde(0.082), alto = corona - Math.max(0, corona - pelo - H * 0.015) / 3;
  const d = Math.max(H * LADO, (cuello.y - H * 0.012 - alto) / CABE); return { x, y: alto - d * AIRE + d / 2, d };
}
/** En un busto con el fondo transparente (rgba, ancho, alto): { x, alto, h }, el centro de la cara, la coronilla —o la txapela— y lo que mide la cabeza hasta la
 *  barbilla, en píxeles. La barbilla, donde la silueta es más estrecha entre la cabeza y los hombros */
export function mideBusto(px, W, H) {
  const lleno = (x, y) => px[(y * W + x) * 4 + 3] > 128, fila = (y) => { let a = -1, b = -1; for (let x = 0; x < W; x++) if (lleno(x, y)) { if (a < 0) a = x; b = x; } return a < 0 ? null : [a, b]; };
  let alto = -1; const F = []; for (let y = 0; y < H; y++) { const r = fila(y); F.push(r); if (alto < 0 && r && r[1] - r[0] > W * 0.05) alto = y; } if (alto < 0) return null;
  const w = (y) => F[y] ? F[y][1] - F[y][0] : 0; let ancha = alto; for (let y = alto; y < alto + H * 0.4 && y < H; y++) if (w(y) > w(ancha)) ancha = y;
  let cuello = ancha; for (let y = ancha; y < Math.min(H, alto + H * 0.62); y++) if (w(y) < w(cuello)) cuello = y;
  // (el centro, a medias entre sus dos bordes, con el pelo y la txapela: el mismo aire a un lado y a otro)
  let a = W, b = 0; for (let y = alto; y < cuello; y++) if (F[y]) { a = Math.min(a, F[y][0]); b = Math.max(b, F[y][1]); }
  return { x: b > a ? (a + b) / 2 : W / 2, alto, h: Math.max(H * 0.2, cuello - alto), w: b > a ? b - a : W / 2 };
}
const HECHAS = new Map();
/** El círculo de una figura por el nombre de su archivo, medido de antemano (data/carasPelotaris.js); null si no está en la tabla */
export const caraDeArchivo = (url) => CARAS[/figura-pelotari-(?:nuevo|chic[oa]\d+)(?:-rojo)?(?=[-.])/.exec(String(url).split('/').pop() || '')?.[0]] || null;
/** El estilo de la imagen de esa figura dentro de su círculo, sin esperar a que cargue (todas las figuras son de 2 × 3); '' si no está en la tabla */
export const estiloCara = (url) => { const t = caraDeArchivo(url); return t ? `position:absolute;max-width:none;width:${(200 / 3 / t[2]).toFixed(1)}%;height:auto;left:${(50 - t[0] / t[2] * 100).toFixed(1)}%;top:${(50 - t[1] / t[2] * 100).toFixed(1)}%` : ''; };
/** Encaja la figura de un aro (img, dentro de su círculo) en cuanto está cargada: por la tabla y, si no está en ella —una leyenda—, midiéndola aquí */
export function encajaCara(img) {
  const pon = () => {
    let e = HECHAS.get(img.src);
    if (e === undefined) try { const W = img.naturalWidth, H = img.naturalHeight, t = caraDeArchivo(img.src); let r = t && { x: t[0] * H, y: t[1] * H, d: t[2] * H };
      if (!r) { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(H * 0.32); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); r = mideCara(x.getImageData(0, 0, W, c.height).data, W, H); }
      e = r && { w: W / r.d, x: r.x / r.d, y: r.y / r.d }; HECHAS.set(img.src, e); } catch (er) { e = null; }
    if (e) img.style.cssText = `position:absolute;max-width:none;width:${(e.w * 100).toFixed(1)}%;height:auto;left:${((0.5 - e.x) * 100).toFixed(1)}%;top:${((0.5 - e.y) * 100).toFixed(1)}%;transform:none`;
  };
  if (img.complete && img.naturalWidth) pon(); else img.addEventListener('load', pon, { once: true });
}
/** Encaja un busto en su caja: la cabeza, centrada, ocupa «cabe» de la altura y deja «aire» por encima; giro: los grados que está inclinada la caja (se endereza).
 *  (EN CUALQUIER PANTALLA —29 dic 2026; el autor: «cuidado, que la imagen del botillero, depende del responsive, no cuadra bien»—. Se medía una sola vez, al abrir: al
 *  girar el móvil, o si la caja crecía con el texto, se quedaba con la medida de antes; y en una caja estrecha y alta el busto encogía para caber a lo ancho y se
 *  quedaba flotando, con un hueco debajo. Ahora se vuelve a encajar cada vez que la caja cambia y el busto llega siempre hasta abajo: si sobra sitio, por encima de la
 *  cabeza. tools/prueba-descanso.mjs, D4) */
export function encajaBusto(img, { cabe = 0.66, aire = 0.1, giro = 0 } = {}) {
  let antes = '';
  const pon = () => { try { const k = 'b:' + img.src; let e = HECHAS.get(k); if (e === undefined) { const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const r = mideBusto(x.getImageData(0, 0, W, H).data, W, H); e = r && { x: r.x / W, alto: r.alto / H, h: r.h / H, w: r.w / H }; HECHAS.set(k, e); }
    // (y a lo ancho, como mucho 0,72 de la caja: una txapela llegaba al borde)
    const C = img.parentElement; if (!e || !C?.clientHeight || !C.clientWidth) return; const prop = C.clientWidth / C.clientHeight, al = Math.min(cabe / e.h, 0.72 * prop / e.w), top = Math.max(aire - e.alto * al, 1.004 - al), t = `${al.toFixed(4)} ${top.toFixed(4)}`; if (t === antes) return; antes = t;
    img.style.cssText = `position:absolute;left:50%;top:${(top * 100).toFixed(1)}%;bottom:auto;height:${(al * 100).toFixed(1)}%;width:auto;max-width:none;transform-origin:${(e.x * 100).toFixed(1)}% ${((0.5 - top) / al * 100).toFixed(1)}%;transform:translateX(-${(e.x * 100).toFixed(1)}%)${giro ? ` skewX(${giro}deg)` : ''}`; } catch (er) { /* como estaba */ } };
  const listo = () => { pon(); if (typeof ResizeObserver === 'function' && img.parentElement) new ResizeObserver(pon).observe(img.parentElement); };   // (al quitar la caja, el observador se va con ella)
  if (img.complete && img.naturalWidth) listo(); else img.addEventListener('load', listo, { once: true });
}
