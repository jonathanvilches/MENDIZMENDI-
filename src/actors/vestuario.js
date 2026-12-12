// VESTUARIO DEL PÚBLICO: con pocas figuras, muchos espectadores distintos (12 de diciembre de 2026; el autor: «puedes crear un
// sistema para que luego sea muy sencillo cambiarles el color de la camiseta, el color del pelo, para que con pocos vecinos
// hagamos un montón de espectadores»; y «gente que vaya con las camisetas o azules o rojas para apoyar a su pelotari favorito.
// Suele ir gente en cuadrillas»).
//
// Cómo funciona:
//  1. De cada figura se sacan, una vez, tres zonas (zonasVestuario): la prenda de arriba, el pelo y el pantalón. Salen de sus
//     huesos (qué mueve cada vértice) y del color de su textura bajo cada vértice. La prenda de arriba es lo que, del cuello a
//     las piernas, no es piel y tiene el color que más abunda en el pecho y los brazos (así entran las mangas y el bajo del
//     jersey, y no los brazos al aire ni la camisa de debajo); el pantalón, lo que tiene el color que más abunda en las
//     piernas; el pelo, lo que en la cabeza tiene el color de lo alto de la cabeza, en trozos grandes (los ojos, la boca y las
//     cejas sueltas se quedan como son). No hace falta preparar nada a mano ni guardar imágenes de más: sirve para cualquier
//     figura nueva que tenga huesos y textura.
//  2. Cada espectador lleva tres colores (vestuarioDe): el sombreador del público (crowdAnim.js) cambia el tono de cada zona por
//     el suyo y conserva la luz y las arrugas de la textura. Todos los espectadores de una figura se siguen dibujando de una vez.
//  3. Las cuadrillas (cuadrillas): grupos de asientos vecinos con la camiseta del mismo pelotari, colorada o azul.
import * as THREE from 'three';

// ---- paletas (en sRGB) ----
/** La prenda de arriba, de calle. */
export const PRENDAS = ['#c2553f', '#2f6f9f', '#3f7d4e', '#d6a23c', '#74508c', '#d98466', '#4b5563', '#e6dfcc', '#22335a', '#8a2f3b', '#5a9ea0', '#b9628e', '#f1f1ee', '#6f7f3a'];
/** La camiseta de cada bando (la de su pelotari). */
export const BANDO = { rojo: '#d7263d', azul: '#2f62d6' };
/** El pelo: de joven y de mayor. */
export const PELOS = ['#1c1613', '#35231a', '#5f3d24', '#8a5c33', '#c39a57', '#d9bd7c', '#8a3c1f'];
export const CANAS = ['#6e6e6e', '#9a9a9a', '#c4c4c4', '#e8e8e8'];
/** El pantalón o la falda. */
export const PANTALONES = ['#3b5a8c', '#25304d', '#5c5c5c', '#b7a17a', '#5a3d2b', '#2b2b2e', '#6a7a8f'];

const num = (hex) => parseInt(hex.slice(1), 16);   // (el color en un solo número, como lo lee el sombreador del público)
const al = (a) => a[Math.floor(Math.random() * a.length)];

/**
 * Los tres colores de un espectador: [prenda de arriba, pelo, pantalón], cada uno en un número (0xRRGGBB) o -1 (se queda
 * con el suyo). nombre: el de su figura (los mayores, con canas). bando: 'rojo', 'azul' o null.
 */
export function vestuarioDe(nombre = '', bando = null, siempreArriba = false) {
  const mayor = /abuel|mayor/.test(nombre);
  // (siempreArriba: la figura lleva un complemento que solo desaparece al teñir la prenda —el pañuelo rojo—: siempre teñida)
  return [bando ? num(BANDO[bando]) : siempreArriba || Math.random() < 0.78 ? num(al(PRENDAS)) : -1,
    Math.random() < (mayor ? 0.6 : 0.72) ? num(al(mayor ? CANAS : PELOS)) : -1,
    Math.random() < 0.6 ? num(al(PANTALONES)) : -1];
}

/**
 * Quién va con la camiseta de un pelotari: cuadrillas de asientos vecinos. spots = [[x, y, z, …], …]; lado(s) dice qué
 * bando tira más en ese sitio (1 o 2). Devuelve por asiento 0 (ropa de calle), 1 (colorado) o 2 (azul).
 * parte: cuánta grada va de un color u otro; con «grupo» se elige de cuántos es cada cuadrilla.
 */
export function cuadrillas(spots, lado, { parte = 0.5, grupo = [3, 6], radio = 1.7 } = {}) {
  const n = spots.length, eq = new Uint8Array(n), orden = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
  let puestos = 0; const meta = Math.round(n * parte), r2 = radio * radio;
  for (const i of orden) {
    if (puestos >= meta) break; if (eq[i]) continue;
    const s = spots[i], l = lado(s), color = Math.random() < 0.7 ? l : 3 - l, cuantos = grupo[0] + Math.floor(Math.random() * (grupo[1] - grupo[0] + 1));
    // (los asientos libres más cercanos: los de al lado y los de la fila de delante o de detrás)
    const cerca = [];
    for (let j = 0; j < n; j++) { if (eq[j] || j === i) continue; const t = spots[j], d = (t[0] - s[0]) ** 2 + (t[1] - s[1]) ** 2 + (t[2] - s[2]) ** 2; if (d < r2) cerca.push([d, j]); }
    cerca.sort((a, b) => a[0] - b[0]);
    eq[i] = color; puestos++;
    for (let k = 0; k < cuantos - 1 && k < cerca.length; k++) { eq[cerca[k][1]] = color; puestos++; }
  }
  return eq;
}

// ---- zonas de una figura ----
// (el color, en un espacio en el que la distancia se parece a lo que ve el ojo: OKLab)
function oklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
// (dos colores de la misma tela se parecen en el tono; la luz —arrugas, sombras— cuenta mucho menos)
const dist = (a, b, kl = 0.35) => Math.hypot((a[0] - b[0]) * kl, a[1] - b[1], a[2] - b[2]);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sinPrefijo = (x) => x.replace(/[.:]/g, '').replace(/^mixamorig/, '');
const CABEZA = 1, ARRIBA = 2, ABAJO = 3, MANO = 4, CADERA = 5, CUELLO = 6, NC = 7;
function claseHueso(nm) {
  const s = sinPrefijo(nm);
  if (/neck/i.test(s)) return CUELLO;
  if (/head/i.test(s)) return CABEZA;
  if (/Hand/.test(s)) return MANO;
  if (/^(Spine\d*|Chest|UpperChest)$/.test(s) || /Shoulder$/.test(s) || /(Arm|ForeArm)$/.test(s)) return ARRIBA;
  if (/^Hips$/.test(s)) return CADERA;
  if (/(UpLeg|Leg)$/.test(s)) return ABAJO;
  return 0;   // (los pies, con sus zapatos, y lo demás)
}
// el color que más abunda entre unos cuantos (por casillas de color), y su media
function dominante(cols) {
  if (!cols.length) return null;
  const cas = new Map();
  for (const c of cols) { const k = Math.round(c[0] / 0.12) + '|' + Math.round(c[1] / 0.035) + '|' + Math.round(c[2] / 0.035); let e = cas.get(k); if (!e) cas.set(k, e = { n: 0, c }); e.n++; }
  let mejor = null; for (const e of cas.values()) if (!mejor || e.n > mejor.n) mejor = e;
  const m = [0, 0, 0]; let k = 0; for (const c of cols) if (dist(c, mejor.c) < 0.07) { m[0] += c[0]; m[1] += c[1]; m[2] += c[2]; k++; }
  return k ? [m[0] / k, m[1] / k, m[2] / k] : mejor.c;
}

/**
 * Las zonas de una figura: pone en su malla el atributo aZona —cuánto es cada vértice de prenda de arriba, de pelo y de
 * pantalón— y devuelve la luz de referencia de cada zona y cuánto conserva sus arrugas, { luz: [arriba, pelo, abajo],
 * arrugas: […], hay: [bool, bool, bool] }.
 * g: la malla (con aHueso, aPeso, position y uv o color); vbNombre: el nombre de cada hueso; px: la textura reducida
 * (crowd3d.pixels) o null si va con color por vértice; gorro: la figura lleva txapela o gorro (su pelo es el que asoma);
 * conArriba: colores ('#rrggbb') de complementos que van con la prenda de arriba y toman su color (un pañuelo al cuello).
 * ref: las zonas ya sacadas de la malla entera (para la de lejos, que debe coincidir con ella).
 */
export function zonasVestuario(g, vbNombre, px, { gorro = false, conArriba = [], ref = null } = {}) {
  const H = g.attributes.aHueso.array, W = g.attributes.aPeso.array, P = g.attributes.position.array, U = g.attributes.uv?.array, C = g.attributes.color?.array, n = H.length / 4;
  const clase = vbNombre.map(claseHueso), col = new Array(n), lum = new Float32Array(n), peso = new Float32Array(n * NC), c3 = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let r = 1, gg = 1, b = 1;
    if (px && U) { const u = U[i * 2], v = U[i * 2 + 1], x = Math.min(px.w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * px.w))), yy = px.flipY ? 1 - (v - Math.floor(v)) : v - Math.floor(v), y = Math.min(px.h - 1, Math.max(0, Math.floor(yy * px.h))), q = (y * px.w + x) * 4;
      c3.setRGB(px.d[q] / 255, px.d[q + 1] / 255, px.d[q + 2] / 255, THREE.SRGBColorSpace); r = c3.r; gg = c3.g; b = c3.b; }
    else if (C) { r = C[i * 3]; gg = C[i * 3 + 1]; b = C[i * 3 + 2]; }
    col[i] = oklab(r, gg, b); lum[i] = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
    for (let k = 0; k < 4; k++) peso[i * NC + clase[H[i * 4 + k]]] += W[i * 4 + k];
  }
  const de = (i, cl) => peso[i * NC + cl], cabeza = (i) => peso[i * NC + CABEZA] + peso[i * NC + CUELLO];   // (la cabeza, con su cuello)
  let R = ref;
  if (!R) {
    // la piel: el color de las manos (y si no hay manos a la vista, el de la cara)
    const manos = []; for (let i = 0; i < n; i++) if (de(i, MANO) > 0.6) manos.push(col[i]);
    const piel = dominante(manos.length > 8 ? manos : (() => { const a = []; for (let i = 0; i < n; i++) if (cabeza(i) > 0.6) a.push(col[i]); return a; })());
    const esPiel = (c) => piel ? 1 - suave(0.045, 0.085, dist(c, piel, 0.22)) : 0;
    const telas = (cl, filtro = null) => { const a = []; for (let i = 0; i < n; i++) if ((cl === CABEZA ? cabeza(i) : de(i, cl)) > 0.6 && esPiel(col[i]) < 0.5 && (!filtro || filtro(i))) a.push(col[i]); return a; };
    const arriba = dominante(telas(ARRIBA)), abajo = dominante(telas(ABAJO));   // (el pecho y los brazos; las piernas)
    // el pelo: lo que más abunda en lo alto de la cabeza; con gorro, lo que más abunda fuera del gorro (lo que asoma, el bigote, la barba)
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) if (de(i, CABEZA) > 0.6) { y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); }   // (la cabeza sin el cuello)
    const alto = (i) => P[i * 3 + 1] > y0 + (y1 - y0) * 0.68;
    let pelo = dominante(telas(CABEZA, alto));
    if (gorro && pelo) { const gor = pelo; pelo = dominante(telas(CABEZA, (i) => !alto(i) && dist(col[i], gor) > 0.1)); }
    R = { piel, arriba, pelo, abajo, barbilla: y0 + (y1 - y0) * 0.14, mas: conArriba.map(h => { const c = new THREE.Color(h); return oklab(c.r, c.g, c.b); }) };
  }
  const esPiel = (c) => R.piel ? 1 - suave(0.045, 0.085, dist(c, R.piel, 0.22)) : 0;
  const az = new Float32Array(n * 3), cerca = (c, cref, a = 0.07, b = 0.125) => 1 - suave(a, b, dist(c, cref));
  // (una tela del color de la piel —un pantalón beis— no se puede separar de la piel por el color: esa zona se queda como es)
  const vale = (cref) => cref && (!R.piel || dist(cref, R.piel) > 0.05) ? cref : null;
  const cA = vale(R.arriba), cB = vale(R.abajo), cP = R.pelo;
  // (tela y no piel: lo que se parece más a la tela que a la piel)
  const masQuePiel = (c, cref) => !R.piel || dist(c, cref) < dist(c, R.piel);
  // la prenda de arriba y el pantalón: del cuello a las piernas, cada vértice va con la tela a cuyo color se parece más (el
  // bajo del jersey cuelga de la cadera y es jersey); si las dos telas son del mismo color, mandan los huesos
  const distintas = cA && cB && dist(cA, cB) > 0.1;
  for (let i = 0; i < n; i++) {
    const wa = de(i, ARRIBA), wc = de(i, CADERA), wb = de(i, ABAJO), cuerpo = Math.min(1, (wa + wc + wb) * 1.25); if (cuerpo <= 0) continue;
    const dA = cA ? dist(col[i], cA) : 9, dB = cB ? dist(col[i], cB) : 9, esArriba = distintas ? dA <= dB : wa > wb + wc * 0.5;
    if (esArriba) { if (cA && masQuePiel(col[i], cA)) az[i * 3] = cuerpo * cerca(col[i], cA); } else if (cB && masQuePiel(col[i], cB)) az[i * 3 + 2] = cuerpo * cerca(col[i], cB);
  }
  // (con la prenda de arriba van también su capucha y su cuello, que cuelgan del hueso del cuello o quedan por debajo de la
  // barbilla —de ahí para arriba no: las cejas y los labios no son ropa—, si la prenda no es del color del pelo; y los
  // complementos que se digan: el pañuelo al cuello toma el color del jersey)
  if (cA) { const conCuello = !cP || dist(cA, cP) > 0.1;
    for (let i = 0; i < n; i++) { const bajo = P[i * 3 + 1] < R.barbilla, wn = bajo ? cabeza(i) : de(i, CUELLO); if (!bajo && de(i, CABEZA) > 0.5) continue;
      if (conCuello && wn > 0 && masQuePiel(col[i], cA)) az[i * 3] = Math.max(az[i * 3], Math.min(1, wn * 1.6) * cerca(col[i], cA));
      const tronco = Math.min(1, (de(i, ARRIBA) + de(i, CADERA) + wn) * 1.25);
      for (const m of R.mas || []) if (tronco > 0) az[i * 3] = Math.max(az[i * 3], tronco * cerca(col[i], m, 0.1, 0.16)); } }
  let nCab = 0;
  if (cP) for (let i = 0; i < n; i++) { const w = cabeza(i); if (w > 0.5) nCab++; if (w > 0 && masQuePiel(col[i], cP)) az[i * 3 + 1] = Math.min(1, w * 1.25) * cerca(col[i], cP, 0.1, 0.17); }
  // los vecinos de cada vértice (los repetidos en las costuras de la textura cuentan como uno: se juntan por su sitio)
  const rep = new Int32Array(n), sitio = new Map(), I = g.index.array;
  for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 4000) + '|' + Math.round(P[i * 3 + 1] * 4000) + '|' + Math.round(P[i * 3 + 2] * 4000); const j = sitio.get(k); if (j == null) { sitio.set(k, i); rep[i] = i; } else rep[i] = j; }
  // cada zona, sin motas: el color de un vértice suelto puede caer en la costura de la textura y quedarse fuera (o dentro) él
  // solo; cada vértice se queda con lo que diga su vecindad
  const yo = new Float32Array(n), cu = new Float32Array(n), ac = new Float32Array(n), nv = new Float32Array(n);
  for (let z = 0; z < 3; z++) {
    for (let pasada = 0; pasada < 2; pasada++) {
      yo.fill(0); cu.fill(0); ac.fill(0); nv.fill(0);
      for (let i = 0; i < n; i++) { yo[rep[i]] += az[i * 3 + z]; cu[rep[i]]++; }
      for (let i = 0; i < n; i++) if (cu[i]) yo[i] /= cu[i];
      for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = rep[I[t + e]], b = rep[I[t + (e + 1) % 3]]; if (a === b) continue; ac[a] += yo[b]; nv[a]++; ac[b] += yo[a]; nv[b]++; }
      for (let i = 0; i < n; i++) { const r = rep[i]; az[i * 3 + z] = nv[r] ? 0.45 * yo[r] + 0.55 * ac[r] / nv[r] : yo[r]; }
    }
    for (let i = 0; i < n; i++) az[i * 3 + z] = suave(0.3, 0.7, az[i * 3 + z]);
  }
  // el pelo, solo los trozos grandes: los ojos —el iris suele ser del color del pelo y el blanco, del de las canas—, la boca y
  // las cejas sueltas son trozos pequeños rodeados de piel y se quedan como son
  if (cP) {
    const pad = Int32Array.from(rep, (r) => r), raiz = (x) => { while (pad[x] !== x) x = pad[x] = pad[pad[x]]; return x; };
    const es = (i) => az[i * 3 + 1] > 0.5;
    for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; if (es(a) && es(b)) { const ra = raiz(rep[a]), rb = raiz(rep[b]); if (ra !== rb) pad[ra] = rb; } }
    const tam = new Map(); let mayor = 0; for (let i = 0; i < n; i++) if (es(i)) { const r = raiz(rep[i]), v = (tam.get(r) || 0) + 1; tam.set(r, v); if (v > mayor) mayor = v; }
    // (si lo mayor que hay de ese color es poca cosa —el blanco de los ojos de uno que va con txapela—, no hay pelo que teñir)
    const hayPelo = mayor >= Math.max(12, nCab * 0.04);
    const chico = new Uint8Array(n); for (let i = 0; i < n; i++) if (es(i) && tam.get(raiz(rep[i])) < mayor * 0.1) chico[i] = 1;
    for (let i = 0; i < n; i++) if (!hayPelo || chico[i]) az[i * 3 + 1] = 0;
    if (hayPelo) {   // (y el borde suave de un trozo pequeño quitado, fuera también: se queda solo lo que toca a un trozo grande)
      const toca = new Uint8Array(n); for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (es(a) || es(b) || es(c)) toca[rep[a]] = toca[rep[b]] = toca[rep[c]] = 1; }
      for (let i = 0; i < n; i++) if (az[i * 3 + 1] && !es(i) && !toca[rep[i]]) az[i * 3 + 1] = 0;
    }
  }
  // (lo que es pelo no es prenda: un pelo del color del jersey)
  for (let i = 0; i < n; i++) az[i * 3] *= 1 - az[i * 3 + 1];
  const media = (z) => { let s = 0, sl = 0; for (let i = 0; i < n; i++) { const w = az[i * 3 + z]; s += w; sl += w * lum[i]; } return s > 4 ? Math.max(0.004, sl / s) : 0; };
  const lz = [media(0), media(1), media(2)];
  g.setAttribute('aZona', new THREE.BufferAttribute(az, 3));
  // (cuánto se conservan las arrugas de cada zona: en una tela muy oscura lo que hay es casi todo ruido, y pasado a un color claro
  // saldría a manchas; y el pelo, más suave que la ropa)
  const luz = ref?.luz || lz, arrugas = [0.4 + 0.45 * suave(0.01, 0.12, luz[0]), 0.35 + 0.3 * suave(0.01, 0.15, luz[1]), 0.4 + 0.45 * suave(0.01, 0.12, luz[2])];
  return { ...R, luz, arrugas, hay: lz.map(l => l > 0) };
}
