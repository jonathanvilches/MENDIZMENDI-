// LA CAMISETA DE JUEGO EN EL PELOTARI DE RIZOS (9 dic 2026). El autor: «el personaje que tenemos actualmente con todos los movimientos,
// pero arreglando la parte del culo que está mal, con la camiseta nueva». La camiseta de juego del pelotari base (celeste con la raya
// blanca en el pecho; la colorada, igual en rojo) en el de rizos sin tocar su malla: los dos están en el mismo esqueleto y en la misma
// postura de reposo (el base, puesto con tools/pelotari-trasplante.mjs). Del base salen su color y la altura de su raya; del de rizos,
// dónde acaban su bajo, sus mangas y su cuello. Desde el 10 dic, la dibuja el juego (abajo, «la camiseta la dibuja el juego»).
// La usa tools/pelotari-trasplante.mjs con CAMISETA=<glb del base ya trasplantado>.
import * as THREE from 'three';
import sharp from 'sharp';

const nom = (n) => n.getName().replace(/^mixamorig:/, '');
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d > 1e-6) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
const hueD = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

function cuerpo(doc) {
  const R = doc.getRoot(), node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom), ibm = S.getInverseBindMatrices().getArray();
  const K = new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ibm.slice(0, 16))));
  const JP = {}; J.forEach((j, i) => { JP[NJ[i]] = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.getWorldMatrix())); });
  return { node, K, JP };
}
async function imagen(tex) { const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { D: data, W: info.width, H: info.height, C: info.channels }; }
const mundo = (prim, K) => { const a = prim.getAttribute('POSITION').getArray(), n = a.length / 3, W = new Float64Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(K); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; } return W; };

// (el punto más cercano de un triángulo, en coordenadas baricéntricas: Ericson, Real-Time Collision Detection 5.1.5)
function cercano(p, a, b, c) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  const d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = [p[0] - b[0], p[1] - b[1], p[2] - b[2]], d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [0, 1 - w, w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [1 - v - w, v, w];
}

export async function camiseta(doc, fuente, { log = console.log } = {}) {
  // ---- la camiseta del base: su color y la altura de su raya blanca
  const F = cuerpo(fuente), pf = F.node.getMesh().listPrimitives()[0], WF = mundo(pf, F.K), IF = pf.getIndices().getArray(), UF = pf.getAttribute('TEXCOORD_0').getArray();
  const TF = await imagen(pf.getMaterial().getBaseColorTexture());
  const muestra = (u, v) => { const x = Math.min(TF.W - 1, Math.max(0, u * TF.W - 0.5)), y = Math.min(TF.H - 1, Math.max(0, v * TF.H - 0.5)), x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(TF.W - 1, x0 + 1), y1 = Math.min(TF.H - 1, y0 + 1), fx = x - x0, fy = y - y0;
    const g = (xx, yy, e) => TF.D[(yy * TF.W + xx) * TF.C + e] / 255; return [0, 1, 2].map((e) => (g(x0, y0, e) * (1 - fx) + g(x1, y0, e) * fx) * (1 - fy) + (g(x0, y1, e) * (1 - fx) + g(x1, y1, e) * fx) * fy); };
  const yCadF = F.JP.Hips.y, cuello = F.JP.Neck.y;
  // (los colores del tronco del base, en el centro de cada triángulo entre la cintura y el cuello)
  const cols = [];
  for (let t = 0; t < IF.length; t += 3) { const c = [0, 1, 2].map((e) => (WF[IF[t] * 3 + e] + WF[IF[t + 1] * 3 + e] + WF[IF[t + 2] * 3 + e]) / 3); if (c[1] < yCadF + 0.1 || c[1] > cuello - 0.06 || Math.abs(c[0]) > 0.15) continue;
    const u = (UF[IF[t] * 2] + UF[IF[t + 1] * 2] + UF[IF[t + 2] * 2]) / 3, v = (UF[IF[t] * 2 + 1] + UF[IF[t + 1] * 2 + 1] + UF[IF[t + 2] * 2 + 1]) / 3; cols.push(muestra(u, v)); }
  const hs = cols.map((c) => hsv(...c)).filter(([, s2]) => s2 > 0.25).sort((a, b) => a[0] - b[0]); const hCam = hs.length ? hs[hs.length >> 1][0] : 205, rojo = hueD(hCam, 0) < 30;
  // (solo los colores vivos de su camiseta: los pálidos son brillos pintados en su textura —en las axilas, junto a la raya— y, copiados,
  // salían en el de rizos como trozos blancos al levantar el brazo y como un borde deshilachado en la raya; 10 dic 2026, el autor:
  // «la arruga de la axila, cómo se estira la camiseta». Medido: su azul y sus manchas de camuflaje pasan de 0,8 de saturación; los
  // brillos se quedan por debajo de 0,5)
  // (y relativo a lo viva que es la propia camiseta: un brillo es algo menos saturado que el fondo —en la colorada, los brillos rosados
  // pasan de 0,6—. Se mide el fondo con la regla suelta y luego se exige poco menos que él: CAMISETA_SAT, lo que se le quita)
  const suelta = (c) => { const [h, s2, v] = hsv(...c); return hueD(h, hCam) < (rojo ? 25 : 30) && s2 > (rojo ? 0.45 : 0.25) && v > 0.12; };
  const satF = (() => { const L = cols.filter(suelta).map((c) => hsv(...c)[1]).sort((x, y) => x - y); return L.length ? L[L.length >> 1] : 0.8; })();
  const SAT = Math.max(rojo ? 0.45 : 0.25, satF - +(process.env.CAMISETA_SAT || 0.2));
  const esCamF = (c) => suelta(c) && hsv(...c)[1] > SAT;
  const esBlanco = (c) => Math.min(...c) > 0.75 && Math.max(...c) - Math.min(...c) < 0.12;
  const esPielF = (c) => { const [h, s2, v] = hsv(...c); return c[0] > c[1] && c[1] >= c[2] * 0.9 && h > 8 && h < 48 && s2 > 0.15 && s2 < 0.75 && v > 0.3; };
  let media = [0, 0, 0], nm = 0; for (const c of cols) if (esCamF(c)) { for (let e = 0; e < 3; e++) media[e] += c[e]; nm++; }
  media = media.map((x) => x / Math.max(1, nm));
  // (y donde no hay un color suyo que valga, el fondo de su camiseta —el color más repetido, sin las manchas del camuflaje—, no la media)
  const vivos = cols.filter(esCamF), fondo = vivos.length ? [0, 1, 2].map((e) => { const L = vivos.map((c) => c[e]).sort((x, y) => x - y); return L[L.length >> 1]; }) : media;
  if (!nm) throw new Error('camiseta: no encuentro la camiseta del base');
  log(`camiseta del base: tono ${hCam.toFixed(0)}°${rojo ? ' (colorada)' : ''}, saturación ${satF.toFixed(2)} (vale desde ${SAT.toFixed(2)}), color medio ${media.map((x) => Math.round(x * 255)).join(',')} (${nm} muestras)`);

  // (la raya blanca del base: a qué altura va por delante y por detrás. Se dibuja limpia, recta y de borde suave alrededor del tronco
  // —en el base salía dentada al pasarla píxel a píxel—, a esa altura, de RAYA_ANCHO de ancho)
  const yb = { f: [], d: [] };
  for (let t = 0; t < IF.length; t += 3) { const c = [0, 1, 2].map((e) => (WF[IF[t] * 3 + e] + WF[IF[t + 1] * 3 + e] + WF[IF[t + 2] * 3 + e]) / 3); if (c[1] < yCadF + 0.2 || c[1] > cuello - 0.04 || Math.abs(c[0]) > 0.06) continue;
    const u = (UF[IF[t] * 2] + UF[IF[t + 1] * 2] + UF[IF[t + 2] * 2]) / 3, v = (UF[IF[t] * 2 + 1] + UF[IF[t + 1] * 2 + 1] + UF[IF[t + 2] * 2 + 1]) / 3; if (esBlanco(muestra(u, v))) yb[c[2] > F.JP.Spine1.z ? 'f' : 'd'].push(c[1]); }
  const med = (a) => { a.sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
  const yF = med(yb.f), yD = med(yb.d) ?? yF, ANCHO = +(process.env.RAYA_ANCHO || 0.011);
  if (yF == null) log('camiseta: el base no lleva raya'); else log(`raya blanca: por delante a ${((yF - yCadF) * 100).toFixed(1)} cm sobre la cadera, por detrás a ${((yD - yCadF) * 100).toFixed(1)}; ${(ANCHO * 100).toFixed(1)} cm de ancho`);

  // ---- el de rizos: de qué parte es cada punto de su cuerpo y cada píxel de su textura
  const T = cuerpo(doc), NJ = T.node.getSkin().listJoints().map(nom), zEje = T.JP.Spine1.z;
  // (solo donde puede haber camiseta: el tronco, el cuello de la camiseta, los hombros y los brazos; nunca la cabeza —va en la misma malla,
  // y en la colorada el rojo se parece a la piel—, las manos ni las piernas; y para los bordes, también lo de al lado: el pantalón bajo
  // el bajo, el antebrazo bajo la manga)
  const CAMI_X = new Set(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftArmTwist', 'RightArmTwist', 'LeftDeltoid', 'RightDeltoid', 'LeftUpLeg', 'RightUpLeg', 'LeftForeArm', 'RightForeArm', 'LeftForeArmTwist', 'RightForeArmTwist']);
  const JP = T.JP, xc = (JP.LeftArm.x + JP.RightArm.x) / 2, yCad = JP.Hips.y, Ncu = JP.Neck;
  const brazos = ['Left', 'Right'].map((L) => { const A = JP[L + 'Arm'], Ec = JP[L + 'ForeArm'], u = [Ec.x - A.x, Ec.y - A.y, Ec.z - A.z], lu = Math.hypot(...u); u.forEach((x, e) => { u[e] = x / lu; });
    const b2 = [0, 0, 1].map((x, e) => x - u[e] * u[2]), l2 = Math.hypot(...b2); b2.forEach((x, e) => { b2[e] = x / l2; }); const b1 = [u[1] * b2[2] - u[2] * b2[1], u[2] * b2[0] - u[0] * b2[2], u[0] * b2[1] - u[1] * b2[0]];
    return { A, u, b1, b2 }; });
  // (LA MUÑEQUERA, DE TELA DE VERDAD. El autor, 10 dic 2026: «dale un pelín más de grosor a la muñequera, porque parece piel… un poquito
  // más de textura y que se elevara un poquito más del brazo. Nada, milímetros». Meshy la trae solo pintada en la piel, sin relieve y con
  // el borde difuminado. Aquí: dónde empieza y dónde acaba en cada brazo —donde la textura pasa a blanco, a lo largo del antebrazo, con la
  // muñeca en 0—; en cada punto, a cuánto está del borde (dentro, positivo), su sitio a lo largo y alrededor del brazo; el juego la dibuja
  // —blanca, de canalé y rizo de toalla, con el borde nítido y su sombrita en la piel, camisetaReal.js— y la malla se levanta MUNECA_ALTO)
  const MU = ['Left', 'Right'].map((L) => { const A = JP[L + 'ForeArm'], B = JP[L + 'Hand'], u = [B.x - A.x, B.y - A.y, B.z - A.z], lu = Math.hypot(...u); u.forEach((x, e) => { u[e] = x / lu; });
    const b2 = [0, 1, 0].map((x, e) => x - u[e] * u[1]), l2 = Math.hypot(...b2); b2.forEach((x, e) => { b2[e] = x / l2; }); const b1 = [u[1] * b2[2] - u[2] * b2[1], u[2] * b2[0] - u[0] * b2[2], u[0] * b2[1] - u[1] * b2[0]];
    return { B, u, b1, b2 }; });
  const enMuneca = (L, p) => { const M = MU[L], d = [p[0] - M.B.x, p[1] - M.B.y, p[2] - M.B.z], t = d[0] * M.u[0] + d[1] * M.u[1] + d[2] * M.u[2], r = d.map((x, e) => x - t * M.u[e]);
    return { t, r: Math.hypot(...r), a: Math.atan2(r[0] * M.b1[0] + r[1] * M.b1[1] + r[2] * M.b1[2], r[0] * M.b2[0] + r[1] * M.b2[1] + r[2] * M.b2[2]) }; };
  // (alrededor, en metros, con un número entero de rayitas de canalé de 1,6 mm en la vuelta: así no hay salto donde se cierra)
  const ARCO = 157 * 0.0016 / (2 * Math.PI);
  // (pl, pr, pn: cuánto va el punto con el brazo izquierdo, con el derecho y con el cuello y la cabeza)
  const enBrazo = (pl, pr, p) => { const L = pl > 0.5 ? 0 : pr > 0.5 ? 1 : -1; if (L < 0) return null; const B = brazos[L], d = [p[0] - B.A.x, p[1] - B.A.y, p[2] - B.A.z], t = d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2];
    const r = d.map((x, e) => x - t * B.u[e]); return { L, t, a: Math.atan2(r[0] * B.b1[0] + r[1] * B.b1[1] + r[2] * B.b1[2], r[0] * B.b2[0] + r[1] * B.b2[1] + r[2] * B.b2[2]) }; };
  // (EL CUELLO, COMO UNO DE VERDAD: POR LA DISTANCIA AL CENTRO DEL CUELLO. Medido por alturas, en la pendiente del trapecio el corte quedaba
  // bajo y la piel bajaba en solapas hasta el pecho; medido en un cono alrededor de la articulación —que está en la nuca, no en el centro—,
  // subía por los lados del cuello y bajaba en pico por delante (el autor, 10 dic 2026: «ese cuello no puede quedar así, es un horror»).
  // Una camiseta de cuello redondo empieza donde el cuello se ensancha hacia los hombros, el pecho y la espalda: el corte, a cada ángulo
  // alrededor del eje del cuello —por el centro de dos cortes del cuello, a 1-4 y 5-8 cm sobre su articulación—, es una distancia a ese eje:
  // más lejos, camiseta. Y nunca más arriba de CUELLO_TOPE sobre el corte bajo del cuello, que la mandíbula también se ensancha)
  let EJE = null;
  const ejeCuello = () => { if (EJE) return EJE; const P = [];
    // (un corte del cuello, de 2,5 a 4,5 cm sobre su articulación —más arriba entra la mandíbula; más abajo, el trapecio—: todos los puntos
    // de la malla a menos de 11 cm, y el círculo que mejor pasa por ellos, en tres pasadas, cada vez con los de cerca del anterior. El eje,
    // vertical por su centro)
    for (const prim of T.node.getMesh().listPrimitives()) { const W = mundo(prim, T.K); for (let i = 0; i < W.length / 3; i++) { const y = W[i * 3 + 1] - Ncu.y; if (y >= 0.025 && y < 0.045) P.push([W[i * 3], W[i * 3 + 2]]); } }
    let cx = Ncu.x, cz = Ncu.z, R = 0.06;
    for (let it = 0; it < 3; it++) { const Q = P.filter(([x, z]) => { const d = Math.hypot(x - cx, z - cz); return it === 0 ? d < 0.11 : Math.abs(d - R) < 0.025; }); if (Q.length < 30) break;
      // (círculo de Kåsa: x² + z² + D x + E z + F = 0, por mínimos cuadrados)
      let Sxx = 0, Sxz = 0, Szz = 0, Sx = 0, Sz = 0, Sb = 0, Sbx = 0, Sbz = 0; const n = Q.length;
      for (const [x, z] of Q) { const b = -(x * x + z * z); Sxx += x * x; Sxz += x * z; Szz += z * z; Sx += x; Sz += z; Sb += b; Sbx += b * x; Sbz += b * z; }
      const M = [[Sxx, Sxz, Sx], [Sxz, Szz, Sz], [Sx, Sz, n]], v = [Sbx, Sbz, Sb], det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const d0 = det(M); if (Math.abs(d0) < 1e-18) break; const sol = [0, 1, 2].map((k) => det(M.map((row, r) => row.map((x, c) => (c === k ? v[r] : x)))) / d0);
      cx = -sol[0] / 2; cz = -sol[1] / 2; R = Math.sqrt(Math.max(1e-6, cx * cx + cz * cz - sol[2])); }
    const A = [cx, Ncu.y + 0.035, cz], u = [0, 1, 0], ex = [1, 0, 0], ez = [0, 0, -1];
    log(`cuello: eje vertical por el centro del cuello, ${((Ncu.z - cz) * 100).toFixed(1)} cm por delante de su articulación y ${((cx - Ncu.x) * 100).toFixed(1)} de lado; radio ${(R * 100).toFixed(1)} cm`);
    return (EJE = { A, u, ex, ez }); };
  const cuel = (p) => { const E = ejeCuello(), d = [p[0] - E.A[0], p[1] - E.A[1], p[2] - E.A[2]], t = d[0] * E.u[0] + d[1] * E.u[1] + d[2] * E.u[2], q = d.map((x, e) => x - t * E.u[e]);
    return { t, r: Math.hypot(...q), a: Math.atan2(q[0] * E.ex[0] + q[1] * E.ex[1] + q[2] * E.ex[2], -(q[0] * E.ez[0] + q[1] * E.ez[1] + q[2] * E.ez[2])) }; };
  const angC = (p) => cuel(p).a;
  const enCuello = (p) => { const c = cuel(p); return c.t > -0.12 && c.t < 0.06 && c.r < 0.13; };
  // (la piel del cuello va a ratos con la cabeza: en la nuca y la garganta, puntos de la cabeza mezclados con los del cuello. Dados por fuera
  // de la camiseta, el borde salía en dientes; por debajo de 6 cm sobre la articulación del cuello, cuentan como los demás)
  const vale = (b, p) => CAMI_X.has(NJ[b]) || (/^Head/.test(NJ[b]) && p[1] < Ncu.y + 0.06);
  const NB = 72, bin = (a) => ((Math.floor((a + Math.PI) / (2 * Math.PI) * NB) % NB) + NB) % NB;
  // (una curva por ángulos, leída sin escalones: entre los centros de dos ángulos vecinos, la recta que los une)
  const enCurva = (v, a) => { const f = (a + Math.PI) / (2 * Math.PI) * NB - 0.5, b0 = Math.floor(f), t = f - b0; return v[((b0 % NB) + NB) % NB] * (1 - t) + v[(((b0 + 1) % NB) + NB) % NB] * t; };
  // (en cada ángulo, el corte que deja menos píxeles mal: camiseta por debajo —o arriba— del corte; luego alisado alrededor)
  const corte = (L, dentroArriba, sig) => { const pb = Array.from({ length: NB }, () => []); for (const [b, x, es] of L) pb[b].push([x, es]);
    const v = pb.map((Q) => { if (Q.length < 12) return null; Q.sort((a, b) => a[0] - b[0]); let err = Q.filter(([, es]) => dentroArriba ? !es : es).length, best = err, at = Q[0][0] - 1e-4;
      for (const [x, es] of Q) { err += (dentroArriba ? (es ? 1 : -1) : (es ? -1 : 1)); if (err < best) { best = err; at = x; } } return at; });
    for (let b = 0; b < NB; b++) if (v[b] == null) { let a = 1; while (a < NB && v[(b + a) % NB] == null && v[(b - a + NB) % NB] == null) a++; v[b] = v[(b + a) % NB] ?? v[(b - a + NB) % NB] ?? 0; }
    return v.map((_, b) => { let sw = 0, sv = 0; for (let d = -3 * sig; d <= 3 * sig; d++) { const w = Math.exp(-(d * d) / (2 * sig * sig)); sw += w; sv += w * v[(b + d + NB) % NB]; } return sv / sw; }); };
  const SIN_RAYA = process.env.SIN_RAYA === '1';
  const BRAZO = new Set(['LeftArm', 'RightArm', 'LeftArmTwist', 'RightArmTwist', 'LeftDeltoid', 'RightDeltoid']);
  const BLANCO = [0.96, 0.96, 0.96], sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // LA CAMISETA LA DIBUJA EL JUEGO, PÍXEL A PÍXEL DE LA PANTALLA (10 dic 2026; el autor: «tenemos que ir a pixel perfect… no me vale que lo
  // amplíes y se pixele… tiene que ser como si fuera una camiseta real»). Pintada en la textura, el borde nunca podía ser más fino que un
  // píxel de ella: en la espalda del rival, con la textura reducida del móvil, cerca de un centímetro, y el bajo salía en escalones (los
  // «picos» que veía el autor). Ahora este programa no pinta la camiseta: deja en cada punto del cuerpo
  //   · a cuántos centímetros está del borde de la camiseta (dentro, positivo) —el bajo, el final de las mangas y el cuello, líneas suaves
  //     alrededor del cuerpo, en 3D: a cada ángulo, la altura (el bajo, el cuello) o la distancia desde el hombro (las mangas) que mejor
  //     separa lo que en la textura del de rizos era camiseta de lo que no, alisada alrededor (el bajo, recto como el de una de verdad)—,
  //   · a cuántos de la raya, y cuánta raya lleva,
  // en un dato más de cada punto (_CAMISETA), y el color de la camiseta en su material (extras.camiseta). Entre dos puntos el juego reparte
  // esas distancias en cada píxel de la pantalla, y donde la del borde pasa por cero está el borde: recto y nítido de cerca y de lejos
  // (src/actors/glbChar.js, camisetaReal). La camiseta, de un color liso: el camuflaje de la textura es justo lo que se pixelaba.
  // Y en la textura, donde va la camiseta (y un poco más allá del borde), lo de alrededor —la piel, el pantalón, el cuello—, para que al
  // borde no le llegue ni un píxel de camiseta pintada.
  // (el reborde del cuello: a cada ángulo, la malla cortada por el plano vertical del eje del cuello —lo de más fuera a cada altura, cada
  // milímetro—; el corte de la textura, donde lo deja la curva medida; y, bajando desde 2,2 cm por encima de él hasta 3 cm por debajo, el
  // primer sitio donde en 2,5 mm la superficie sale más de CUELLO_PEND veces lo que baja: el escalón. Devuelve su altura a cada ángulo —t,
  // alisada— y la distancia de un punto a la línea que forma)
  const reborde = () => {
    const E = ejeCuello(), tris = [], PEND = +(process.env.CUELLO_PEND || 1), PASO = 0.001;
    for (const q of T.node.getMesh().listPrimitives()) { if (!q.getAttribute('POSITION') || !q.getIndices()) continue; const W = mundo(q, T.K), I = q.getIndices().getArray(), L = (i) => [W[i * 3] - E.A[0], W[i * 3 + 1] - E.A[1], W[i * 3 + 2] - E.A[2]];
      for (let t = 0; t < I.length; t += 3) { const P = [L(I[t]), L(I[t + 1]), L(I[t + 2])]; if (P.some((v) => v[1] < -0.12 || v[1] > 0.06 || Math.hypot(v[0], v[2]) > 0.18)) continue; tris.push(P); } }
    const TR = new Array(NB).fill(NaN), T0 = new Array(NB).fill(NaN), ENV = [];
    for (let b = 0; b < NB; b++) { const a = (b + 0.5) / NB * 2 * Math.PI - Math.PI, sa = Math.sin(a), ca = Math.cos(a), segs = [];
      for (const P of tris) { const d = P.map((v) => v[0] * ca - v[2] * sa), X = [];
        for (let e = 0; e < 3; e++) { const d0 = d[e], d1 = d[(e + 1) % 3]; if ((d0 > 0) === (d1 > 0)) continue; const f = d0 / (d0 - d1), A = P[e], B = P[(e + 1) % 3]; X.push([A[1] + (B[1] - A[1]) * f, (A[0] + (B[0] - A[0]) * f) * sa + (A[2] + (B[2] - A[2]) * f) * ca]); }
        if (X.length === 2 && X[0][0] !== X[1][0] && (X[0][1] > 0 || X[1][1] > 0)) segs.push(X); }
      const rho = (t) => { let m = NaN; for (const [p, q] of segs) { if ((p[0] - t) * (q[0] - t) > 0) continue; const r = p[1] + (q[1] - p[1]) * (t - p[0]) / (q[0] - p[0]); if (r > 0 && !(r <= m)) m = r; } return m; };
      ENV.push(rho); const R0 = curva.cuello[b], sv = (t) => Math.min(rho(t) - R0, TOPE - t);
      for (let t = -0.1; t < 0.05; t += PASO) { const s0 = sv(t), s1 = sv(t + PASO); if (s0 > 0 && s1 <= 0) { T0[b] = t + PASO * s0 / (s0 - s1); break; } }
      if (Number.isNaN(T0[b])) continue;
      for (let t = T0[b] + 0.022; t > T0[b] - 0.03; t -= PASO) { const r = rho(t), rb = rho(t - 0.0025); if (r > 0 && rb - r > 0.0025 * PEND) { TR[b] = t; break; } }
      if (Number.isNaN(TR[b])) TR[b] = T0[b]; }
    for (let b = 0; b < NB; b++) if (Number.isNaN(TR[b])) { let k = 1; while (k < NB && Number.isNaN(TR[(b + k) % NB]) && Number.isNaN(TR[(b - k + NB) % NB])) k++; TR[b] = Number.isNaN(TR[(b + k) % NB]) ? TR[(b - k + NB) % NB] : TR[(b + k) % NB]; }
    const sig = +(process.env.CUELLO_RSIG || 1.5), TS = TR.map((_, b) => { let sw = 0, sv = 0; for (let d = -Math.ceil(3 * sig); d <= Math.ceil(3 * sig); d++) { const w = Math.exp(-(d * d) / (2 * sig * sig)); sw += w; sv += w * TR[(b + d + NB) % NB]; } return sv / sw; });
    const PT = TS.map((t, b) => { const a = (b + 0.5) / NB * 2 * Math.PI - Math.PI; let r = ENV[b](t); for (let k = 1; Number.isNaN(r) && k < 20; k++) r = ENV[b](t - k * PASO); return [E.A[0] + r * Math.sin(a), E.A[1] + t, E.A[2] + r * Math.cos(a)]; });
    const dist = (p) => { let m = Infinity; for (let b = 0; b < NB; b++) { const A = PT[b], B = PT[(b + 1) % NB], ab = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], ap = [p[0] - A[0], p[1] - A[1], p[2] - A[2]];
      const f = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2] + 1e-12))), d = Math.hypot(ap[0] - f * ab[0], ap[1] - f * ab[1], ap[2] - f * ab[2]); if (d < m) m = d; } return m; };
    const h = (b) => (TS[b] + E.A[1] - Ncu.y) * 100, sube = (b) => (TS[b] - T0[b]) * 100;
    log(`cuello: el reborde de la malla, sobre la articulación del cuello: delante ${h(36).toFixed(1)} cm (${sube(36) >= 0 ? '+' : ''}${sube(36).toFixed(1)} sobre el corte de la textura), lados ${h(18).toFixed(1)} y ${h(54).toFixed(1)} (${sube(18).toFixed(1)}, ${sube(54).toFixed(1)}), detrás ${h(0).toFixed(1)} (${sube(0).toFixed(1)})`);
    if (process.env.CAMI_CUELLO) log('cuello por ángulos (corte de la textura → reborde): ' + TS.map((t, b) => `${((b + 0.5) / NB * 360 - 180).toFixed(0)}°:${((T0[b] + E.A[1] - Ncu.y) * 100).toFixed(1)}→${((TR[b] + E.A[1] - Ncu.y) * 100).toFixed(1)}`).join(' '));
    return { t: TS, dist }; };
  // (EL ESTAMPADO SIGUE LA TELA, COMO EN UNA CAMISETA COSIDA. Proyectado sobre tres planos y mezclado —de frente, de lado, de arriba—, en
  // los costados se veían dos rejillas de puntos cruzadas y los puntos estirados. Una camiseta de verdad es tela plana cosida: el panel de
  // delante y el de detrás, con las costuras en los costados y por encima de los hombros. Aquí, igual: a cada altura, la vuelta al tronco
  // —sin los brazos, las piernas ni la cabeza—, medida a lo largo de la piel desde el centro del pecho (delante) o de la espalda (detrás);
  // y en vertical, a lo largo de la piel —por encima del hombro, también—. En metros)
  const estampa = () => {
    const PH = 0.005, h0 = yCad - 0.25, nh = Math.ceil((Ncu.y + 0.08 - h0) / PH) + 1, NA = 360, rows = Array.from({ length: nh }, () => []);
    const fuera = /^(Left|Right)(Arm|ArmTwist|Deltoid|ForeArm|ForeArmTwist|Hand|UpLeg|Leg|Foot)|^Head/;
    for (const q of T.node.getMesh().listPrimitives()) { if (!q.getAttribute('POSITION') || !q.getAttribute('JOINTS_0') || !q.getIndices()) continue;
      const W = mundo(q, T.K), I = q.getIndices().getArray(), JO = q.getAttribute('JOINTS_0').getArray(), WE = q.getAttribute('WEIGHTS_0').getArray(), n = W.length / 3, ok = new Uint8Array(n);
      for (let i = 0; i < n; i++) { let f = 0; for (let c = 0; c < 4; c++) if (fuera.test(NJ[JO[i * 4 + c]])) f += WE[i * 4 + c]; ok[i] = f < 0.5 ? 1 : 0; }
      for (let t = 0; t < I.length; t += 3) { const ids = [I[t], I[t + 1], I[t + 2]]; if (!ok[ids[0]] || !ok[ids[1]] || !ok[ids[2]]) continue; const P = ids.map((i) => [W[i * 3] - xc, W[i * 3 + 1], W[i * 3 + 2] - zEje]);
        const ya = Math.min(P[0][1], P[1][1], P[2][1]), yb = Math.max(P[0][1], P[1][1], P[2][1]);
        for (let r = Math.max(0, Math.ceil((ya - h0) / PH)); r < nh && h0 + r * PH <= yb; r++) { const y = h0 + r * PH, X = [];
          for (let e = 0; e < 3; e++) { const A = P[e], B = P[(e + 1) % 3]; if ((A[1] > y) === (B[1] > y)) continue; const f = (y - A[1]) / (B[1] - A[1]); X.push([A[0] + (B[0] - A[0]) * f, A[2] + (B[2] - A[2]) * f]); }
          if (X.length === 2) rows[r].push(X); } } }
    // (lo de más fuera en cada dirección, cada grado; los huecos —las axilas, sin los brazos—, de los vecinos)
    const RH = rows.map((S) => { const o = new Float64Array(NA).fill(NaN);
      for (let k = 0; k < NA; k++) { const th = (k + 0.5) / NA * 2 * Math.PI - Math.PI, dx = Math.sin(th), dz = Math.cos(th);
        for (const [A, B] of S) { const ex = B[0] - A[0], ez = B[1] - A[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-12) continue; const tt = (A[0] * ez - A[1] * ex) / den, uu = (A[0] * dz - A[1] * dx) / den; if (uu < 0 || uu > 1 || tt <= 0) continue; if (!(tt <= o[k])) o[k] = tt; } }
      const L = []; for (let k = 0; k < NA; k++) if (!Number.isNaN(o[k])) L.push(k); if (!L.length) return null;
      for (let k = 0; k < NA; k++) if (Number.isNaN(o[k])) { let a = 1; while (Number.isNaN(o[(k - a + NA) % NA])) a++; let b = 1; while (Number.isNaN(o[(k + b) % NA])) b++; o[k] = (o[(k - a + NA) % NA] * b + o[(k + b) % NA] * a) / (a + b); }
      return o; });
    for (let r = 0; r < nh; r++) if (!RH[r]) { let a = 1; while (r - a >= 0 && !RH[r - a] && r + a < nh && !RH[r + a]) a++; RH[r] = RH[r - a] || RH[r + a] || new Float64Array(NA).fill(0.1); }
    // (u: la vuelta, desde el centro de su panel; v: hacia arriba, a lo largo de la piel, desde la raya)
    // (u de delante, desde el centro del pecho, y u de detrás, desde el centro de la espalda, las dos alrededor de todo el tronco: el juego
    // escoge en cada píxel la de su lado, y la costura sale recta, en los costados y por encima de los hombros, y no en dientes por los
    // triángulos de la malla)
    const dA = 2 * Math.PI / NA, UF = [], UB = [];
    for (const o of RH) { const len = Array.from({ length: NA }, (_, k) => { const d = (o[(k + 1) % NA] - o[(k - 1 + NA) % NA]) / 2; return Math.hypot(o[k], d / dA) * dA; }), f = new Float64Array(NA), g = new Float64Array(NA);
      let a = 0; for (let k = NA / 2; k < NA; k++) { f[k] = a + len[k] / 2; a += len[k]; } a = 0; for (let k = NA / 2 - 1; k >= 0; k--) { f[k] = -(a + len[k] / 2); a += len[k]; }
      a = 0; for (let k = 0; k < NA / 2; k++) { g[k] = a + len[k] / 2; a += len[k]; } a = 0; for (let k = NA - 1; k >= NA / 2; k--) { g[k] = -(a + len[k] / 2); a += len[k]; }
      UF.push(f); UB.push(g); }
    const rRef = Math.max(0, Math.min(nh - 1, Math.round(((yF ?? yCad + 0.27) - h0) / PH))), V = Array.from({ length: nh }, () => new Float64Array(NA));
    for (let k = 0; k < NA; k++) { for (let r = rRef + 1; r < nh; r++) V[r][k] = V[r - 1][k] + Math.hypot(PH, RH[r][k] - RH[r - 1][k]); for (let r = rRef - 1; r >= 0; r--) V[r][k] = V[r + 1][k] - Math.hypot(PH, RH[r][k] - RH[r + 1][k]); }
    log(`estampado: la vuelta al tronco a la altura de la raya, ${(UF[rRef][NA - 1] - UF[rRef][0]).toFixed(2)} m; del bajo a la raya ${(-Math.min(...V[0])).toFixed(2)} m`);
    return (p) => { const th = Math.atan2(p[0] - xc, p[2] - zEje), fk = (th + Math.PI) / dA - 0.5, fr = Math.max(0, Math.min(nh - 1.001, (p[1] - h0) / PH)), r0 = Math.floor(fr), tr = fr - r0;
      const k0 = ((Math.floor(fk) % NA) + NA) % NA, k1 = (k0 + 1) % NA, tk = fk - Math.floor(fk);
      const bi = (G) => (G[r0][k0] * (1 - tk) + G[r0][k1] * tk) * (1 - tr) + (G[r0 + 1][k0] * (1 - tk) + G[r0 + 1][k1] * tk) * tr;
      return [bi(UF), bi(UB), bi(V), Math.cos(th)]; }; };
  let TOPE = null, PIEL_G = null, RIM = null, EST = null; const pielM = [];
  const zonG = { bajo: [], cuello: [], m0: [], m1: [], mu0: [], mu1: [] }; let curva = null, nV = 0, nCon = 0, nRell = 0;
  for (const fase of ['mide', 'pinta']) for (const prim of T.node.getMesh().listPrimitives()) {
    const tex = prim.getMaterial()?.getBaseColorTexture(); if (!tex || !prim.getAttribute('TEXCOORD_0') || !prim.getAttribute('JOINTS_0')) continue;
    const img = await imagen(tex), WT = mundo(prim, T.K), IT = prim.getIndices().getArray(), UT = prim.getAttribute('TEXCOORD_0').getArray(), JO = prim.getAttribute('JOINTS_0').getArray(), WE = prim.getAttribute('WEIGHTS_0').getArray();
    const nv = WT.length / 3, dom = new Int16Array(nv); for (let i = 0; i < nv; i++) { let b = 0, bw = -1; for (let c = 0; c < 4; c++) if (WE[i * 4 + c] > bw) { bw = WE[i * 4 + c]; b = JO[i * 4 + c]; } dom[i] = b; }
    // (cuánto va cada punto con el brazo —el brazo, su giro y el deltoides; la clavícula no, que sube poco—: donde la piel ya sigue al brazo, la raya se acaba)
    const conBrazo = new Float32Array(nv); for (let i = 0; i < nv; i++) for (let c = 0; c < 4; c++) if (BRAZO.has(NJ[JO[i * 4 + c]])) conBrazo[i] += WE[i * 4 + c];
    const parte = (re) => { const o = new Float32Array(nv); for (let i = 0; i < nv; i++) for (let c = 0; c < 4; c++) if (re.test(NJ[JO[i * 4 + c]])) o[i] += WE[i * 4 + c]; return o; };
    const vL = parte(/^Left(Arm|ArmTwist|Deltoid|ForeArm|ForeArmTwist|Hand)/), vR = parte(/^Right(Arm|ArmTwist|Deltoid|ForeArm|ForeArmTwist|Hand)/), vN = parte(/^(Neck|Head)/), fL = parte(/^Left(ForeArm|ForeArmTwist|Hand)/), fR = parte(/^Right(ForeArm|ForeArmTwist|Hand)/);
    const N = img.W * img.H, rgb = (k) => [img.D[k * img.C] / 255, img.D[k * img.C + 1] / 255, img.D[k * img.C + 2] / 255];
    // (la camiseta del de rizos: azul vivo, o roja viva —la piel no pasa de 0,6 de saturación—; y algo de su color, aunque sea mezclado)
    const esCamT = (c) => { const [h, s2, v] = hsv(...c); return rojo ? (hueD(h, 0) < 18 && s2 > 0.62 && v > 0.15) : (hueD(h, 220) < 28 && s2 > 0.35 && v > 0.12); };
    const blancoC = (c) => { const [, s2, v] = hsv(...c); return s2 < 0.16 && v > 0.62; };
    const tinte = (c) => { const [h, s2] = hsv(...c); return rojo ? (hueD(h, 355) < 12 && s2 > 0.22) : (hueD(h, 215) < 40 && s2 > 0.12); };

    if (fase === 'mide') {
      // 1. el punto del cuerpo de cada píxel y de qué parte es; 2. por zonas, en cada ángulo, dónde es camiseta
      const PX = new Float32Array(N * 3), HB = new Int16Array(N).fill(-1), PL = new Float32Array(N), PR = new Float32Array(N), PN = new Float32Array(N);
      for (let t = 0; t < IT.length; t += 3) {
        const ids = [IT[t], IT[t + 1], IT[t + 2]], X = ids.map((i) => UT[i * 2] * img.W - 0.5), Y = ids.map((i) => UT[i * 2 + 1] * img.H - 0.5);
        const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
        const xa = Math.max(0, Math.floor(Math.min(...X)) - 1), xb = Math.min(img.W - 1, Math.ceil(Math.max(...X)) + 1), ya = Math.max(0, Math.floor(Math.min(...Y)) - 1), ybb = Math.min(img.H - 1, Math.ceil(Math.max(...Y)) + 1);
        for (let yy = ya; yy <= ybb; yy++) for (let xx = xa; xx <= xb; xx++) {
          const k = yy * img.W + xx; if (HB[k] >= 0) continue;
          const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
          if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue; const L = [l0, l1, l2]; let bi = 0; for (let c = 1; c < 3; c++) if (L[c] > L[bi]) bi = c;
          HB[k] = dom[ids[bi]]; PL[k] = l0 * vL[ids[0]] + l1 * vL[ids[1]] + l2 * vL[ids[2]]; PR[k] = l0 * vR[ids[0]] + l1 * vR[ids[1]] + l2 * vR[ids[2]]; PN[k] = l0 * vN[ids[0]] + l1 * vN[ids[1]] + l2 * vN[ids[2]]; for (let e = 0; e < 3; e++) PX[k * 3 + e] = l0 * WT[ids[0] * 3 + e] + l1 * WT[ids[1] * 3 + e] + l2 * WT[ids[2] * 3 + e];
        }
      }
      for (let k = 0; k < N; k += 3) { if (HB[k] < 0) continue; const y = PX[k * 3 + 1]; if (y < Ncu.y || y > Ncu.y + 0.07) continue; const c = rgb(k), [h, s2, v] = hsv(...c); if (h > 8 && h < 45 && s2 > 0.15 && s2 < 0.6 && v > 0.45) pielM.push(c); }
      for (let k = 0; k < N; k++) { if (HB[k] < 0) continue; const p = [PX[k * 3], PX[k * 3 + 1], PX[k * 3 + 2]];
        for (let L = 0; L < 2; L++) { if ((L ? PR : PL)[k] < 0.5) continue; const m = enMuneca(L, p); if (m.t > -0.09 && m.t < 0.09 && m.r < 0.06) zonG['mu' + L].push([m.t, blancoC(rgb(k))]); }
        if (!vale(HB[k], p)) continue; const es = esCamT(rgb(k));
        const br = enBrazo(PL[k], PR[k], p); if (br) { if (br.t > -0.02 && br.t < 0.36) zonG['m' + br.L].push([bin(br.a), br.t, es]); continue; }
        // (en el cuello, el ribete blanco de la camiseta de Meshy también es camiseta: contado fuera, el corte bajaba en V por delante, por
        // debajo del cuello redondo que la malla trae modelado, y quedaba un pico de piel con el borde dentado)
        if (enCuello(p)) { const c = cuel(p); zonG.cuello.push([bin(c.a), c.r, es || blancoC(rgb(k))]); continue; }
        if (p[1] > yCad - 0.2 && p[1] < yCad + 0.25) zonG.bajo.push([bin(Math.atan2(p[0] - xc, p[2] - zEje)), p[1], es]); }
      continue;
    }
    if (PIEL_G == null && pielM.length > 50) { PIEL_G = [0, 1, 2].map((e) => med(pielM.map((c) => c[e]))); log(`piel del cuello: ${PIEL_G.map((x) => Math.round(x * 255)).join(',')} (${pielM.length} muestras)`); }
    if (!curva) { curva = { bajo: corte(zonG.bajo, true, +(process.env.BAJO_SIG || 6)), cuello: corte(zonG.cuello, true, +(process.env.CUELLO_SIG || 4)), m0: corte(zonG.m0, false, 3), m1: corte(zonG.m1, false, 3) };
      // (EL BORDE DEL CUELLO, EN EL REBORDE QUE TRAE LA MALLA. Meshy modela el cuello redondo de su camiseta: un escalón de medio
      // centímetro alrededor del cuello —la tela doblada— y, encima, la piel. Con el borde por debajo de él —por delante, 1,6 cm, donde la
      // textura de Meshy pinta el cuello de gris y no se contaba—, el escalón quedaba sobre la piel y la luz lo marcaba como una raya clara
      // en la garganta, un collar; por detrás quedaba medio centímetro de azul sobre la nuca. A cada ángulo, cerca del corte de la textura,
      // la altura del escalón —bajando desde el cuello, el primer sitio donde la superficie sale hacia fuera más de lo que baja, CUELLO_PEND—;
      // alrededor, una línea suave, y el borde es esa línea)
        RIM = reborde(); EST = estampa();
      // (la muñequera: a cada 2 mm a lo largo del antebrazo, qué parte de la textura es blanca; empieza y acaba donde pasa de la mitad, y se
      // mantiene 6 mm)
      curva.mu = [0, 1].map((L) => { const NBm = 90, f = new Float64Array(NBm), n = new Float64Array(NBm); for (const [t, w] of zonG['mu' + L]) { const b = Math.floor((t + 0.09) / 0.002); if (b >= 0 && b < NBm) { n[b]++; if (w) f[b]++; } }
        const fr = (b) => (n[b] > 3 ? f[b] / n[b] : 0), sigue = (b, d) => [0, 1, 2].every((k) => fr(b + d * k) >= 0.5);
        let t1 = null, t2 = null; for (let b = 1; b < NBm - 3; b++) if (fr(b - 1) < 0.5 && sigue(b, 1)) { t1 = -0.09 + b * 0.002; break; }
        for (let b = NBm - 2; b >= 3; b--) if (fr(b + 1) < 0.5 && sigue(b, -1)) { t2 = -0.09 + (b + 1) * 0.002; break; }
        return t1 != null && t2 != null && t2 - t1 > 0.02 ? [t1, t2] : null; });
      log(`muñequeras: ${curva.mu.map((m, L) => (m ? `${L ? 'derecha' : 'izquierda'} de ${(m[0] * 100).toFixed(1)} a ${(m[1] * 100).toFixed(1)} cm de la muñeca` : `${L ? 'derecha' : 'izquierda'}, no la encuentro`)).join('; ')}`); }
      { const mm = (v) => `${(Math.min(...v) * 100).toFixed(1)}…${(Math.max(...v) * 100).toFixed(1)}`;
      if (process.env.CAMI_CURVAS) for (const z of ['cuello', 'bajo']) log(`curva ${z}: ` + curva[z].map((v, b) => `${((b + 0.5) / NB * 360 - 180).toFixed(0)}°:${((v - (z === 'bajo' ? yCad : 0)) * 100).toFixed(1)}`).join(' '));
      log(`bordes: bajo ${mm(curva.bajo.map((y) => y - yCad))} cm sobre la cadera; cuello ${mm(curva.cuello)} cm del eje del cuello; mangas ${mm(curva.m0)} y ${mm(curva.m1)} cm desde el hombro (${zonG.bajo.length}, ${zonG.cuello.length}, ${zonG.m0.length}, ${zonG.m1.length} píxeles)`); }

    // 3. en cada punto del cuerpo: la distancia al borde (s), a la raya (d) y cuánta raya (r), en decímetros para que quepan en ±1
    // (y de qué borde es cada punto —ZONA: 1 el cuello, 2 la manga, 3 el bajo—, para la tira del cuello y los dobladillos)
    let ZONA = 0;
    // (LA AXILA: LA PIEL DE DENTRO DEL BRAZO ES BRAZO. En la chica de Meshy, junto a la axila, la cara de dentro del brazo va menos de la
    // mitad con el brazo —el resto, con el pecho y la clavícula—: contada como tronco, era camiseta, y bajo la manga salían jirones de
    // camiseta y un trozo de la raya en el brazo (10 dic 2026). Lo que va algo con el brazo y mira hacia el cuerpo —su normal, hacia dentro—
    // es la cara de dentro del brazo: se mide con la manga. El costado del tronco mira hacia fuera y el pecho hacia delante: no cambian)
    const NOa = prim.getAttribute('NORMAL')?.getArray(), NM = new THREE.Matrix3().getNormalMatrix(T.K), nv3 = new THREE.Vector3();
    const haciaDentro = (i, L) => { if (!NOa) return false; nv3.set(NOa[i * 3], NOa[i * 3 + 1], NOa[i * 3 + 2]).applyMatrix3(NM).normalize(); const lado = Math.sign(JP[(L ? 'Right' : 'Left') + 'Arm'].x - xc); return nv3.x * lado < -(+(process.env.AXILA_N || 0.35)); };
    let nAxila = 0;
    const sDe = (i, p) => { ZONA = 0; if (!vale(dom[i], p)) return -1; const br = enBrazo(vL[i], vR[i], p); if (br) { ZONA = 2; return enCurva(curva['m' + br.L], br.a) - br.t; }
      { const L = vL[i] > 0.15 ? 0 : vR[i] > 0.15 ? 1 : -1; if (L >= 0 && haciaDentro(i, L)) { const b = enBrazo(L ? 0 : 1, L ? 1 : 0, p); if (b.t > 0) { const s = enCurva(curva['m' + L], b.a) - b.t; if (s < 0) { nAxila++; ZONA = 2; return s; } } } }
      if (p[1] < yCad + 0.25) { ZONA = 3; return p[1] - enCurva(curva.bajo, Math.atan2(p[0] - xc, p[2] - zEje)); }
      // (cerca del cuello, la distancia de verdad, por el cuerpo, a la línea del borde: así la tira del cuello mide lo mismo en la pendiente
      // del trapecio que en el pecho —medida desde el eje, por delante salía el doble de ancha y en pico—; fuera, si es camiseta o no)
      // (y lejos del cuello, camiseta sin más: medido desde el eje del cuello, a media espalda la piel se acerca a él lo bastante para dar
      // menos de 1,5 cm, y salía allí un trozo de la tira del cuello, en uve)
      ZONA = 1; const c = cuel(p); if (c.t > 0.07) return -0.1; if (c.r > 0.16 || c.t < -0.1) return 0.1;
      return (c.t < enCurva(RIM.t, c.a) ? 1 : -1) * RIM.dist(p); };
    const dm = (x) => Math.max(-1, Math.min(1, x * 10));
    const AT = new Float32Array(nv * 4), AZ = new Float32Array(nv * 4), SV = new Float32Array(nv);
    for (let i = 0; i < nv; i++) { const p = [WT[i * 3], WT[i * 3 + 1], WT[i * 3 + 2]]; SV[i] = dm(sDe(i, p)); AZ[i * 4] = 1 - sm(0.25, 0.6, conBrazo[i]); AZ[i * 4 + 1] = ZONA === 1 ? 1 : 0; AZ[i * 4 + 2] = ZONA === 2 ? 1 : 0; AZ[i * 4 + 3] = ZONA === 3 ? 1 : 0; AT[i * 4] = SV[i]; AT[i * 4 + 1] = 1; AT[i * 4 + 2] = 0; AT[i * 4 + 3] = 0;
      if (yF != null && !SIN_RAYA) { const th = Math.atan2(p[0], p[2] - zEje), wy = (1 - Math.cos(th)) / 2, yS = yF * (1 - wy) + yD * wy; AT[i * 4 + 1] = dm(p[1] - yS);
        // (la raya da toda la vuelta al tronco y llega a la costura de las mangas, nítida, como en la camiseta de Baiko: la corta el juego,
        // con el camuflaje; antes, solo en los puntos que iban con los huesos del tronco, se acababa antes de la axila)
        AT[i * 4 + 2] = 1; }
      if (SV[i] > 0) nCon++; }
    if (nAxila) log(`axila: ${nAxila} puntos de la cara de dentro del brazo, medidos con la manga y no con el tronco`);
    const MV = new Float32Array(nv).fill(-0.1), MUA = new Float32Array(nv * 4);
    for (let i = 0; i < nv; i++) { MUA[i * 4] = -1; const L = fL[i] >= fR[i] ? 0 : 1, M = curva.mu[L]; if ((L ? fR : fL)[i] < 0.5 || !M) continue; const m = enMuneca(L, [WT[i * 3], WT[i * 3 + 1], WT[i * 3 + 2]]);
      if (m.r > 0.06 || m.t < M[0] - 0.03 || m.t > M[1] + 0.03) continue; MV[i] = Math.min(m.t - M[0], M[1] - m.t); MUA[i * 4] = dm(MV[i]); MUA[i * 4 + 1] = dm(m.t); MUA[i * 4 + 2] = dm(m.a * ARCO); }
    prim.setAttribute('_MUNECA', doc.createAccessor().setArray(MUA).setType('VEC4').setBuffer(doc.getRoot().listBuffers()[0]));
    prim.setAttribute('_CAMISETA', doc.createAccessor().setArray(AT).setType('VEC4').setBuffer(doc.getRoot().listBuffers()[0])); nV += nv;
    prim.setAttribute('_CAMISETA2', doc.createAccessor().setArray(AZ).setType('VEC4').setBuffer(doc.getRoot().listBuffers()[0]));
    { const ES = new Float32Array(nv * 4), q = (x) => Math.max(-1, Math.min(1, x / 0.6)); for (let i = 0; i < nv; i++) { const e = EST([WT[i * 3], WT[i * 3 + 1], WT[i * 3 + 2]]); ES[i * 4] = q(e[0]); ES[i * 4 + 1] = q(e[1]); ES[i * 4 + 2] = q(e[2]); ES[i * 4 + 3] = e[3]; }
      prim.setAttribute('_ESTAMPA', doc.createAccessor().setArray(ES).setType('VEC4').setBuffer(doc.getRoot().listBuffers()[0])); }
    // (EL DISEÑO DE LA CAMISETA DE JUEGO DE BAIKO, LA DE 2025, SIN SUS MARCAS: el autor, 10 dic 2026, «mira cómo está la camiseta… y aplica el
    // diseño… tiene que quedar igual». Sus colores, medidos en las fotos de su tienda: el azul y el rojo; el camuflaje digital de puntos, del
    // mismo color más oscuro —en la colorada, rojo sobre rojo, apenas—; y la raya dorada. El juego dibuja el resto, camisetaReal.js)
    // (DESDE EL 21 DIC 2026, DISEÑO PROPIO: «puntos» es el color de la franja del pecho y del cuello, y «raya» ya no se usa: camisetaReal.js)
    // (CAMISETA_PINTA=rojo o azul: el color con que se pinta, aunque el modelo traiga la otra —así, de un solo modelo de Meshy salen el
    // pelotari azul y el colorado: los bordes se miden con su color de verdad y el juego dibuja la camiseta del otro—)
    const rojoP = process.env.CAMISETA_PINTA ? process.env.CAMISETA_PINTA === 'rojo' : rojo;
    const DIS = rojoP ? { color: [208, 48, 44], puntos: [178, 34, 33], raya: [198, 130, 54] } : { color: [0, 135, 234], puntos: [4, 78, 182], raya: [198, 130, 54] };
    const mat = prim.getMaterial(); mat.setExtras({ ...(mat.getExtras() || {}), camiseta: { color: DIS.color.map((x) => +(x / 255).toFixed(4)), puntos: DIS.puntos.map((x) => +(x / 255).toFixed(4)), raya: DIS.raya.map((x) => +(x / 255).toFixed(4)), ancho: 0.01 } });

    // 4. en la textura: lo que es de fuera y está lejos del borde se queda; lo demás (la camiseta, su borde, lo que quedaba del color de la
    // camiseta junto a él y los huecos entre trozos de la textura) se rellena con lo de alrededor, de fuera hacia dentro (empujar y tirar:
    // la media de lo conocido en cada escala, de la más fina a la más gruesa y vuelta)
    const SP = new Float32Array(N).fill(NaN), MP = new Float32Array(N).fill(-0.1), TSP = new Float32Array(N), YP = new Float32Array(N), P3 = new Float32Array(N * 3), ok = new Uint8Array(N);
    for (let t = 0; t < IT.length; t += 3) {
      const ids = [IT[t], IT[t + 1], IT[t + 2]], X = ids.map((i) => UT[i * 2] * img.W - 0.5), Y = ids.map((i) => UT[i * 2 + 1] * img.H - 0.5);
      const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
      const Pt = ids.map((i) => [WT[i * 3], WT[i * 3 + 1], WT[i * 3 + 2]]), e1 = [0, 1, 2].map((e) => Pt[1][e] - Pt[0][e]), e2 = [0, 1, 2].map((e) => Pt[2][e] - Pt[0][e]);
      const a3 = 0.5 * Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]), tsT = Math.sqrt(a3 / Math.max(1e-9, Math.abs(den) / 2));
      const xa = Math.max(0, Math.floor(Math.min(...X)) - 1), xb = Math.min(img.W - 1, Math.ceil(Math.max(...X)) + 1), ya = Math.max(0, Math.floor(Math.min(...Y)) - 1), ybb = Math.min(img.H - 1, Math.ceil(Math.max(...Y)) + 1);
      for (let yy = ya; yy <= ybb; yy++) for (let xx = xa; xx <= xb; xx++) {
        const k = yy * img.W + xx; if (ok[k]) continue;
        const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
        if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue; ok[k] = 1; TSP[k] = tsT; SP[k] = (l0 * SV[ids[0]] + l1 * SV[ids[1]] + l2 * SV[ids[2]]) / 10; MP[k] = l0 * MV[ids[0]] + l1 * MV[ids[1]] + l2 * MV[ids[2]]; YP[k] = l0 * WT[ids[0] * 3 + 1] + l1 * WT[ids[1] * 3 + 1] + l2 * WT[ids[2] * 3 + 1]; for (let e = 0; e < 3; e++) P3[k * 3 + e] = l0 * WT[ids[0] * 3 + e] + l1 * WT[ids[1] * 3 + e] + l2 * WT[ids[2] * 3 + e];
      }
    }
    // (lo de fuera se queda si está a más de 6 mm y pico del borde —más cuanto más grande es allí el píxel de la textura, que en el móvil va
    // reducida a la cuarta parte— y si no tiene nada del color de la camiseta: fuera de ella nunca hay nada de su color, y lo que quedaba
    // —el azul oscuro de dentro del cuello de Meshy, en el hueco de la garganta— salía como una mancha. Junto al cuello, tampoco el ribete
    // blanco del cuello original, que asomaba deshilachado por encima del borde nuevo)
    // (y junto al cuello, 2,5 cm de piel como poco: lo de más cerca lo trae de más arriba del cuello)
    // (y en el cuello, solo lo que es piel: la textura de Meshy traía allí el cuello alto de su propia camiseta —blanco, gris, con sombras
    // marrones— y, con el cuello redondo de verdad, más bajo, quedaba a la vista a manchas. La piel del cuello, la mediana de lo que es piel
    // entre su articulación y 7 cm más arriba; lo que se aparta de ella, a rellenar con la piel más cercana)
    const pielC = PIEL_G;
    // (todo el cuello por delante y por los lados —de 16 cm bajo el centro del cuello a 7 cm sobre él, a menos de 11 cm de su eje; la nuca no,
    // que allí están los rizos—, también lo que va con la cabeza)
    const malC = new Uint8Array(N), cerca = new Uint8Array(N);
    for (let k = 0; k < N; k++) { if (!ok[k]) continue; const c3 = cuel([P3[k * 3], P3[k * 3 + 1], P3[k * 3 + 2]]); if (c3.t < -0.16 || c3.t > 0.07 || c3.r > 0.11) continue; cerca[k] = 1;
      if (pielC && Math.abs(c3.a) > 1.0) { const c = rgb(k); if (Math.hypot(c[0] - pielC[0], c[1] - pielC[1], c[2] - pielC[2]) > 0.16) malC[k] = 1; } }
    if (process.env.CAMI_LOG) { let a = 0, b = 0; for (let k = 0; k < N; k++) { a += cerca[k]; b += malC[k]; } log(`cuello en la textura: ${a} píxeles cerca del cuello, ${b} que no son piel`); }
    const conoce = new Uint8Array(N);
    for (let k = 0; k < N; k++) { if (!ok[k] || malC[k] || MP[k] > -0.012) continue; const s = SP[k], cu = YP[k] > Ncu.y - 0.16; if (s > -Math.max(cu ? 0.025 : 0, 0.006 + 6 * TSP[k])) continue; const c = rgb(k); if (s > -0.099 && tinte(c)) continue;
      if (s > -0.05 && cu && blancoC(c)) continue; conoce[k] = 1; }
    // (junto al borde —de 4 cm fuera a 3 cm dentro—, cada píxel por rellenar toma el color de lo conocido más cercano EN EL CUERPO, la media
    // de lo que hay a menos de 1,2 cm de ese punto: rellenado por la imagen, a la piel del cuello le llegaban el pelo y los ojos, que en la
    // textura están al lado, y salía a manchas)
    { const CEL = 0.01, rej = new Map(), ck = (x, y, z) => `${Math.floor(x / CEL)},${Math.floor(y / CEL)},${Math.floor(z / CEL)}`;
      for (let k = 0; k < N; k++) if (conoce[k] && (SP[k] > -0.099 || cerca[k] || MP[k] > -0.04)) { const c0 = ck(P3[k * 3], P3[k * 3 + 1], P3[k * 3 + 2]); (rej.get(c0) || rej.set(c0, []).get(c0)).push(k); }
      const nuevo = [];
      for (let k = 0; k < N; k++) { if (!ok[k] || conoce[k] || !(malC[k] || (SP[k] > (YP[k] > Ncu.y - 0.16 ? -0.099 : -0.04) && SP[k] < 0.03) || (MP[k] > -0.012 && MP[k] < 0.004))) continue; const x = P3[k * 3], y = P3[k * 3 + 1], z = P3[k * 3 + 2], cx = Math.floor(x / CEL), cy = Math.floor(y / CEL), cz = Math.floor(z / CEL);
        let best = null, bd = Infinity;
        for (let R = 1; R <= 10 && best == null; R++) for (let dx = -R; dx <= R; dx++) for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) { if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== R) continue; const L = rej.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue;
          for (const q of L) { const d = (P3[q * 3] - x) ** 2 + (P3[q * 3 + 1] - y) ** 2 + (P3[q * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = q; } } }
        if (best == null) continue; const bx = P3[best * 3], by = P3[best * 3 + 1], bz = P3[best * 3 + 2], ccx = Math.floor(bx / CEL), ccy = Math.floor(by / CEL), ccz = Math.floor(bz / CEL); let sr = 0, sg = 0, sb = 0, n = 0;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const L = rej.get(`${ccx + dx},${ccy + dy},${ccz + dz}`); if (!L) continue;
          for (const q of L) { if ((P3[q * 3] - bx) ** 2 + (P3[q * 3 + 1] - by) ** 2 + (P3[q * 3 + 2] - bz) ** 2 > 0.012 * 0.012) continue; sr += img.D[q * img.C]; sg += img.D[q * img.C + 1]; sb += img.D[q * img.C + 2]; n++; } }
        nuevo.push([k, sr / n, sg / n, sb / n]); }
      for (const [k, r, g, b] of nuevo) { img.D[k * img.C] = Math.round(r); img.D[k * img.C + 1] = Math.round(g); img.D[k * img.C + 2] = Math.round(b); conoce[k] = 1; } }
    nRell += rellena(img, conoce);
    // (LA PIEL DEL CUELLO, SIN COSTURA: la garganta va en dos trozos de la textura —la costura, 2 cm a un lado del centro— y el color de
    // cada lado no casaba del todo: una rayita clara de arriba abajo (el autor, 10 dic 2026: «en el cuello no puedes dejar esa línea
    // blanca»). Cada píxel de la piel del cuello por delante y por los lados toma la media de lo que hay a menos de 5 mm de su punto EN EL
    // CUERPO, de los dos trozos a la vez: a cada lado de la costura, el mismo color)
    { const CEL = 0.004, R2 = 0.005 * 0.005, rej = new Map(), sel = [], ck = (x, y, z) => `${Math.floor(x / CEL)},${Math.floor(y / CEL)},${Math.floor(z / CEL)}`;
      for (let k = 0; k < N; k++) { if (!ok[k] || !(SP[k] < 0)) continue; const c3 = cuel([P3[k * 3], P3[k * 3 + 1], P3[k * 3 + 2]]); if (c3.t < -0.08 || c3.t > 0.07 || c3.r > 0.1 || Math.abs(c3.a) > 2.0) continue;
        sel.push(k); const c0 = ck(P3[k * 3], P3[k * 3 + 1], P3[k * 3 + 2]); (rej.get(c0) || rej.set(c0, []).get(c0)).push(k); }
      const nuevo = new Float32Array(sel.length * 3);
      sel.forEach((k, j) => { const x = P3[k * 3], y = P3[k * 3 + 1], z = P3[k * 3 + 2], cx = Math.floor(x / CEL), cy = Math.floor(y / CEL), cz = Math.floor(z / CEL); let r = 0, g = 0, b = 0, n = 0;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const L = rej.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue;
          for (const q of L) { if ((P3[q * 3] - x) ** 2 + (P3[q * 3 + 1] - y) ** 2 + (P3[q * 3 + 2] - z) ** 2 > R2) continue; r += img.D[q * img.C]; g += img.D[q * img.C + 1]; b += img.D[q * img.C + 2]; n++; } }
        nuevo[j * 3] = r / n; nuevo[j * 3 + 1] = g / n; nuevo[j * 3 + 2] = b / n; });
      sel.forEach((k, j) => { for (let e = 0; e < 3; e++) img.D[k * img.C + e] = Math.round(nuevo[j * 3 + e]); });
      if (sel.length) log(`piel del cuello sin costura: ${sel.length} píxeles con la media de su alrededor en el cuerpo`); }
    // (LA TELA, POR ENCIMA DE LA PIEL: la malla se levanta, por su normal, en la muñequera —MUNECA_ALTO, entera, con el canto vivo— y en los
    // últimos centímetros de la camiseta —el bajo, BAJO_ALTO, y las mangas, MANGA_ALTO—, más en el borde y a nada 8 cm más arriba (5 en las
    // mangas): la camiseta cae suelta sobre el pantalón y sobre el brazo, con su escalón, y no como una raya pintada en el cuerpo (el autor,
    // 10 dic 2026: «el final de la camiseta, el corte de la camiseta con el pantalón, eso hay que mejorarlo»). Después de la textura, que se
    // mide con la malla de antes)
    { const HM = +(process.env.MUNECA_ALTO ?? 0.0025), HB = +(process.env.BAJO_ALTO ?? 0.004), HS = +(process.env.MANGA_ALTO ?? 0.0025), PA = prim.getAttribute('POSITION'), NO = prim.getAttribute('NORMAL');
      if (NO) { const pos = PA.getArray().slice(), nor = NO.getArray().slice(), Ki = T.K.clone().invert(), M3 = new THREE.Matrix3().setFromMatrix4(T.K), Mi = new THREE.Matrix3().setFromMatrix4(Ki), v = new THREE.Vector3(), n = new THREE.Vector3(); let nm = 0, nb = 0;
        // (la tira del cuello, sin filo claro: dentro de ella queda el escalón del reborde de Meshy —medio centímetro— y la luz le daba por
        // arriba como un filo claro y deshilachado sobre el azul (el autor, 10 dic 2026: «en el cuello no puedes dejar esa línea blanca»).
        // Los puntos no se mueven —movidos, el borde salía en dientes y el estampado se estiraba—: se alisa solo hacia dónde mira la tela, de
        // su borde a 2,5 cm, media con sus vecinos CUELLO_LISO veces; la luz cae sobre ella como sobre una tira lisa)
        const WN = WT, suelda = new Int32Array(nv), ids = new Map(); for (let i = 0; i < nv; i++) { const k0 = `${Math.round(WT[i * 3] * 2e4)},${Math.round(WT[i * 3 + 1] * 2e4)},${Math.round(WT[i * 3 + 2] * 2e4)}`; if (!ids.has(k0)) ids.set(k0, ids.size); suelda[i] = ids.get(k0); }
        const nU = ids.size, mueve = new Uint8Array(nU), vec = Array.from({ length: nU }, () => new Set());
        let NN = new Float64Array(nU * 3); for (let i = 0; i < nv; i++) { const u = suelda[i], s = SV[i] / 10; if (AZ[i * 4 + 1] && s > -0.001 && s < 0.025) mueve[u] = 1; n.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]).applyMatrix3(M3).normalize(); NN[u * 3] += n.x; NN[u * 3 + 1] += n.y; NN[u * 3 + 2] += n.z; }
        for (let u = 0; u < nU; u++) { const l = Math.hypot(NN[u * 3], NN[u * 3 + 1], NN[u * 3 + 2]) || 1; for (let e = 0; e < 3; e++) NN[u * 3 + e] /= l; }
        for (let t = 0; t < IT.length; t += 3) for (let e = 0; e < 3; e++) { const a = suelda[IT[t + e]], b = suelda[IT[t + (e + 1) % 3]]; if (a !== b) { vec[a].add(b); vec[b].add(a); } }
        for (let it = 0; it < +(process.env.CUELLO_LISO ?? 12); it++) { const Q = NN.slice(); for (let u = 0; u < nU; u++) { if (!mueve[u] || !vec[u].size) continue; let x = 0, y = 0, z = 0; for (const w of vec[u]) { x += NN[w * 3]; y += NN[w * 3 + 1]; z += NN[w * 3 + 2]; }
          x = 0.5 * NN[u * 3] + 0.5 * x / vec[u].size; y = 0.5 * NN[u * 3 + 1] + 0.5 * y / vec[u].size; z = 0.5 * NN[u * 3 + 2] + 0.5 * z / vec[u].size; const l = Math.hypot(x, y, z) || 1; Q[u * 3] = x / l; Q[u * 3 + 1] = y / l; Q[u * 3 + 2] = z / l; } NN = Q; }
        let nl = 0; for (let i = 0; i < nv; i++) { const u = suelda[i]; if (!mueve[u]) continue; n.set(NN[u * 3], NN[u * 3 + 1], NN[u * 3 + 2]).applyMatrix3(Mi).normalize(); nor[i * 3] = n.x; nor[i * 3 + 1] = n.y; nor[i * 3 + 2] = n.z; nl++; }
        if (nl) { NO.setArray(nor); log(`tira del cuello alisada: ${nl} puntos (su luz)`); }
        for (let i = 0; i < nv; i++) { const s = SV[i] / 10, borde = sm(-0.001, 0.003, s);
          const lev = HM * sm(-0.002, 0.002, MV[i]) + (AZ[i * 4 + 3] ? HB * borde * (1 - sm(0.025, 0.08, s)) : 0) + (AZ[i * 4 + 2] ? HS * borde * (1 - sm(0.015, 0.05, s)) : 0);
          if (lev <= 1e-6) continue; if (MV[i] > -0.002) nm++; else nb++;
          n.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]).applyMatrix3(M3).normalize(); v.set(WN[i * 3], WN[i * 3 + 1], WN[i * 3 + 2]).addScaledVector(n, lev).applyMatrix4(Ki); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; }
        PA.setArray(pos); if (nm + nb) log(`tela levantada: ${nm} puntos de las muñequeras (${(HM * 1000).toFixed(1)} mm) y ${nb} del bajo y las mangas (${(HB * 1000).toFixed(1)} y ${(HS * 1000).toFixed(1)} mm)`); } }
    const png = await sharp(Buffer.from(img.D.buffer, img.D.byteOffset, img.D.length), { raw: { width: img.W, height: img.H, channels: img.C } }).png().toBuffer();
    tex.setImage(new Uint8Array(png)).setMimeType('image/png');
  }
  log(`camiseta nueva, dibujada por el juego: ${nV} puntos del cuerpo con su distancia al borde (${nCon} dentro), diseño de Baiko ${(process.env.CAMISETA_PINTA ? process.env.CAMISETA_PINTA === 'rojo' : rojo) ? 'colorado' : 'azul'}; ${nRell} píxeles de la textura rellenados con lo de alrededor`);
}

// (empujar y tirar: rellena los píxeles que no se conocen con la media de los conocidos de alrededor, escala a escala; los conocidos no se tocan)
function rellena(img, conoce) {
  const { W, H, C, D } = img; let w = W, h = H, col = new Float32Array(W * H * 3), pes = new Float32Array(W * H); let n = 0;
  for (let k = 0; k < W * H; k++) if (conoce[k]) { pes[k] = 1; for (let e = 0; e < 3; e++) col[k * 3 + e] = D[k * C + e]; } else n++;
  const niv = [{ w, h, col, pes }];
  while (w > 1 || h > 1) { const w2 = Math.max(1, (w + 1) >> 1), h2 = Math.max(1, (h + 1) >> 1), c2 = new Float32Array(w2 * h2 * 3), p2 = new Float32Array(w2 * h2), A = niv.at(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, q = A.pes[k]; if (!q) continue; const k2 = (y >> 1) * w2 + (x >> 1); p2[k2] += q; for (let e = 0; e < 3; e++) c2[k2 * 3 + e] += A.col[k * 3 + e] * q; }
    for (let k = 0; k < w2 * h2; k++) if (p2[k] > 0) { for (let e = 0; e < 3; e++) c2[k * 3 + e] /= p2[k]; p2[k] = Math.min(1, p2[k]); }
    niv.push({ w: w2, h: h2, col: c2, pes: p2 }); w = w2; h = h2; }
  for (let l = niv.length - 2; l >= 0; l--) { const A = niv[l], B = niv[l + 1];
    for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const k = y * A.w + x, q = A.pes[k]; if (q >= 1) continue;
      // (lo de la escala gruesa, repartido entre sus cuatro vecinos más cercanos)
      const fx = Math.min(B.w - 1, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(B.h - 1, Math.max(0, (y + 0.5) / 2 - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(B.w - 1, x0 + 1), y1 = Math.min(B.h - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
      for (let e = 0; e < 3; e++) { const g = (xx, yy) => B.col[(yy * B.w + xx) * 3 + e], v = (g(x0, y0) * (1 - tx) + g(x1, y0) * tx) * (1 - ty) + (g(x0, y1) * (1 - tx) + g(x1, y1) * tx) * ty; A.col[k * 3 + e] = A.col[k * 3 + e] * q + v * (1 - q); }
      A.pes[k] = 1; } }
  for (let k = 0; k < W * H; k++) if (!conoce[k]) for (let e = 0; e < 3; e++) D[k * C + e] = Math.max(0, Math.min(255, Math.round(col[k * 3 + e])));
  return n;
}
