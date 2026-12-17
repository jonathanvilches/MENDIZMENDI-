// PÁRPADOS PROPIOS (14 dic 2026, el autor: «No admito errores»). Los párpados de parpadear que trae Meshy (Eyelid_Closed y
// Eyelid_Half) están mal puestos en muchos personajes: a Nekane le caen en la boca, a Koldo en el bigote, a Patxi no le tapan
// los ojos y a varios pelotaris les tapan medio ojo con un corte. Cada 2–5 s, al parpadear, se veía ese fallo en la cara.
// Aquí se hacen unos para cada personaje a partir de sus propios ojos: se buscan en su textura los blancos de los ojos (la
// pareja más simétrica por encima de la punta de la nariz), se mide el contorno de cada ojo hasta donde vuelve la piel, y el
// párpado es la propia malla de la cara en ese óvalo, copiada encima, con el color de la piel de su alrededor, la misma luz que
// la cara y la raya de las pestañas: cerrado, la raya abajo; entornado, a media altura y sin nada por debajo. Se calcula una
// vez por modelo (en reposo, en un rato libre) y cada personaje lleva sus dos mallas, con su esqueleto. Visto de cerca en los
// 32 de Meshy (pelotaris, jueces y botilleros) y en el partido.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { fillMaterial } from '../engine/charLight.js';

const cache = new WeakMap();
export let motivo = '';

/** Los párpados de este modelo (o null si no se encuentran bien sus ojos: entonces no parpadea). */
function calcula(root) {
  root.updateMatrixWorld(true);
  const cands = [];
  root.traverse(o => {
    if (!o.isSkinnedMesh || !o.material?.map || !o.geometry.attributes.uv) return;
    for (let p = o; p; p = p.parent) if (/^Eyelid/.test(p.name)) return;
    cands.push(o);
  });
  if (!cands.length) return (motivo = 'sin malla', null);
  // (en la postura de origen: root es una copia del modelo sin animar —ver calculaYa—. Todo en el espacio del personaje)
  const inv = root.matrixWorld.clone().invert(), v = new THREE.Vector3();
  let yMin = Infinity, yMax = -Infinity;
  for (const m of cands) { const c = m.geometry.attributes.position.count; for (let i = 0; i < c; i += 17) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (v.y < yMin) yMin = v.y; if (v.y > yMax) yMax = v.y; } }
  const AL = yMax - yMin; if (!(AL > 0)) return (motivo = 'sin alto', null);
  let head = null; root.traverse(o => { if (o.isBone && /Head$/.test(o.name) && !head) head = o; });
  if (!head) return (motivo = 'sin cabeza', null); const hp = head.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
  // (los ojos están en una de sus mallas: la cara; se prueba de la más grande a la más pequeña)
  cands.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
  const motivos = [];
  for (const body of cands) { const r = intenta(body, AL, hp, inv); if (r) return r; motivos.push(body.name + ':' + motivo); }
  motivo = motivos.join(' '); return null;
}

function intenta(body, AL, hp, inv) {
  const img = body.material.map.image; if (!img || !img.width || !img.height) return (motivo = 'sin imagen', null);
  const W = img.width, H = img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); const px = cx.getImageData(0, 0, W, H).data;
  const g = body.geometry, pos = g.attributes.position, uvA = g.attributes.uv, n = pos.count;
  const v = new THREE.Vector3(), P = new Float32Array(n * 3), C = new Uint8Array(n * 3);
  // (solo los puntos de la cabeza —los que mueve sobre todo el hueso Head o los que cuelgan de él—: el resto no hace falta y así tarda
  // una décima parte; los demás quedan sin sitio, NaN, y no entran en nada)
  const sk = body.skeleton, hb = sk?.bones.find(b => /Head$/.test(b.name)), deCabeza = new Uint8Array(sk ? sk.bones.length : 0);
  if (hb) sk.bones.forEach((b, j) => { for (let q = b; q; q = q.parent) if (q === hb) { deCabeza[j] = 1; break; } });
  const sI = g.attributes.skinIndex, sW = g.attributes.skinWeight; P.fill(NaN);
  for (let i = 0; i < n; i++) {
    if (hb && sI && sW) { let w = 0; for (let j = 0; j < 4; j++) if (deCabeza[sI.getComponent(i, j)]) w += sW.getComponent(i, j); if (w < 0.5) continue; }
    body.getVertexPosition(i, v).applyMatrix4(body.matrixWorld).applyMatrix4(inv); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
    const x = Math.min(W - 1, Math.max(0, Math.floor(uvA.getX(i) * W))), y = Math.min(H - 1, Math.max(0, Math.floor(uvA.getY(i) * H))), k = (y * W + x) * 4;
    C[i * 3] = px[k]; C[i * 3 + 1] = px[k + 1]; C[i * 3 + 2] = px[k + 2];
  }
  let nt = -1;
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (Math.abs(x - hp.x) < 0.02 * AL && y > hp.y && y < hp.y + 0.09 * AL && (nt < 0 || z > P[nt * 3 + 2])) nt = i; }
  if (nt < 0) return (motivo = 'sin nariz', null); const nx = P[nt * 3], ny = P[nt * 3 + 1], nz = P[nt * 3 + 2];
  const lum = (i) => (0.299 * C[i * 3] + 0.587 * C[i * 3 + 1] + 0.114 * C[i * 3 + 2]) / 255;
  const sat = (i) => { const M = Math.max(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]), m = Math.min(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]); return M ? (M - m) / M : 0; };
  // (el color de la piel: la mejilla, a los lados de la nariz y un poco por encima de su punta)
  const mej = [];
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], dx = Math.abs(x - nx);
    if (y > ny && y < ny + 0.02 * AL && dx > 0.012 * AL && dx < 0.04 * AL && z > nz - 0.05 * AL && lum(i) > 0.2) mej.push(i); }
  if (mej.length < 8) return (motivo = 'sin mejilla', null);
  const medDe = (L, j) => { const v2 = L.map(i => C[i * 3 + j]).sort((p, r) => p - r); return v2[v2.length >> 1]; };
  const PM = [medDe(mej, 0), medDe(mej, 1), medDe(mej, 2)], LM = (0.299 * PM[0] + 0.587 * PM[1] + 0.114 * PM[2]) / 255;
  const SM = (Math.max(...PM) - Math.min(...PM)) / Math.max(1, Math.max(...PM));
  const esPiel = (i) => { const d = Math.hypot(C[i * 3] - PM[0], C[i * 3 + 1] - PM[1], C[i * 3 + 2] - PM[2]); return d < 42; };
  // (los blancos de los ojos: claros y con mucho menos color que la piel, por encima de la punta de la nariz —el bigote blanco
  // queda por debajo—, a sus lados y poco por detrás)
  const blanco = (i) => lum(i) > 0.58 && sat(i) < Math.min(0.2, SM * 0.62) && !esPiel(i);
  const cand = [];
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], dx = x - nx;
    if (y < ny + 0.002 * AL || y > ny + 0.08 * AL || Math.abs(dx) < 0.016 * AL || Math.abs(dx) > 0.05 * AL || z < nz - 0.065 * AL) continue;
    if (blanco(i)) cand.push(i); }
  // (en manchas: lo que queda a menos de 1 cm, para que los dos lados del iris sean un solo ojo)
  const R2 = (0.006 * AL) ** 2, grupo = new Int32Array(cand.length).fill(-1), grupos = [];
  for (let s0 = 0; s0 < cand.length; s0++) { if (grupo[s0] >= 0) continue; const G = [s0]; grupo[s0] = grupos.length;
    for (let h = 0; h < G.length; h++) { const i = cand[G[h]];
      for (let t = 0; t < cand.length; t++) { if (grupo[t] >= 0) continue; const j = cand[t], ex = P[i * 3] - P[j * 3], ey = P[i * 3 + 1] - P[j * 3 + 1], ez = P[i * 3 + 2] - P[j * 3 + 2];
        if (ex * ex + ey * ey + ez * ez < R2) { grupo[t] = grupos.length; G.push(t); } } }
    grupos.push(G.map(t => cand[t])); }
  const mancha = (L) => { const m3 = (j) => L.reduce((t, i) => t + P[i * 3 + j], 0) / L.length; return { L, cx: m3(0), cy: m3(1), z: Math.max(...L.map(i => P[i * 3 + 2])), n: L.length }; };
  const M = grupos.filter(G => G.length >= 3).map(mancha);
  // (los dos ojos: la pareja más simétrica alrededor de la nariz)
  let mejor = null, nota = Infinity;
  for (const A of M) for (const B of M) { if (!(A.cx < nx && B.cx > nx)) continue;
    const sim = Math.abs((nx - A.cx) - (B.cx - nx)) + Math.abs(A.cy - B.cy) * 1.5 + Math.abs(A.z - B.z) - 0.0002 * AL * Math.min(A.n, B.n);
    if (sim < nota) { nota = sim; mejor = [A, B]; } }
  if (!mejor) return (motivo = 'sin pareja de ojos', null);
  if (nota > 0.012 * AL) return (motivo = 'ojos desparejos ' + (nota / AL).toFixed(3), null);
  // (el contorno de cada ojo: desde su centro hacia fuera, en 24 direcciones, hasta donde vuelve a haber piel —pasando el blanco, el
  // iris, la raya del párpado y las pestañas pintadas—)
  const ojos = [];
  for (const O of mejor) {
    const loc = []; for (let i = 0; i < n; i++) { const ex = P[i * 3] - O.cx, ey = P[i * 3 + 1] - O.cy; if (ex * ex + ey * ey < (0.04 * AL) ** 2 && P[i * 3 + 2] > O.z - 0.03 * AL) loc.push(i); }
    const cerca2 = (x, y) => { let bi = -1, bd = (0.0018 * AL) ** 2; for (const i of loc) { const d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
    let xmn = Infinity, xmx = -Infinity, ymn = Infinity, ymx = -Infinity;
    for (let k = 0; k < 24; k++) { const th = k / 24 * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th); let piel = 0, rr = 0;
      for (let t = 0.002 * AL; t < 0.032 * AL; t += 0.0007 * AL) { const i = cerca2(O.cx + cs * t, O.cy + sn * t); if (i < 0) continue;
        if (esPiel(i)) { if (++piel >= 2) break; } else { piel = 0; rr = t; } }
      if (!rr) rr = 0.004 * AL; const x = O.cx + cs * rr, y = O.cy + sn * rr; xmn = Math.min(xmn, x); xmx = Math.max(xmx, x); ymn = Math.min(ymn, y); ymx = Math.max(ymx, y); }
    // (16 dic 2026, el autor: «la rival parpadea todo el rato»: cerrado, el párpado era un óvalo de piel bastante más grande que el ojo —de la
    // ceja a la mejilla— y más claro que la cara, con pestañas pintadas asomando por agujeros; cada 2–5 s destellaba en la cara. Ahora, del
    // tamaño del ojo, sin agujeros, con el borde fundido y del tono de alrededor del ojo)
    const a = (xmx - xmn) / 2 * 1.03 + 0.001 * AL, b = (ymx - ymn) / 2 * 1.06 + 0.001 * AL;
    if (a < 0.006 * AL || a > 0.03 * AL || b > a * 1.3) return (motivo = 'ojo de tamaño raro ' + (a / AL * 100).toFixed(1) + 'x' + (b / AL * 100).toFixed(1), null);
    ojos.push({ cx: (xmn + xmx) / 2, cy: (ymn + ymx) / 2, z: O.z, a, b });
  }
  // (la cara es simétrica: si un ojo ha salido bastante más grande —se ha ido hasta la ceja o el pelo—, se toma el otro, reflejado;
  // y si no, los dos con el mismo tamaño)
  const eje = (mejor[0].cx + mejor[1].cx) / 2, area = (E) => E.a * E.b, [pq, gr] = area(ojos[0]) <= area(ojos[1]) ? [0, 1] : [1, 0];
  if (area(ojos[gr]) > 1.25 * area(ojos[pq])) { const R = ojos[pq]; ojos[gr] = { cx: 2 * eje - R.cx, cy: R.cy, z: ojos[gr].z, a: R.a, b: R.b }; }
  else { const a = (ojos[0].a + ojos[1].a) / 2, b = (ojos[0].b + ojos[1].b) / 2; for (const E of ojos) { E.a = a; E.b = b; } }
  // la malla: los triángulos de la cara dentro de cada óvalo (y no los de detrás), con su piel y sus huesos
  const idx = g.index ? g.index.array : Uint32Array.from({ length: n }, (_, i) => i), usa = new Int32Array(n).fill(-1), tris = [], ojoDe = new Int8Array(n).fill(-1);
  for (let t = 0; t < idx.length; t += 3) {
    const a0 = idx[t], a1 = idx[t + 1], a2 = idx[t + 2];
    const x = (P[a0 * 3] + P[a1 * 3] + P[a2 * 3]) / 3, y = (P[a0 * 3 + 1] + P[a1 * 3 + 1] + P[a2 * 3 + 1]) / 3, z = (P[a0 * 3 + 2] + P[a1 * 3 + 2] + P[a2 * 3 + 2]) / 3;
    for (let o = 0; o < 2; o++) { const E = ojos[o], u = (x - E.cx) / E.a, w = (y - E.cy) / E.b;
      if (!(u * u + w * w <= 1.15 && z >= E.z - 0.9 * E.a && z <= E.z + 0.6 * E.a)) continue;   // (así, los puntos sin sitio —NaN— no entran)
      // (de cara: la normal del triángulo, hacia delante)
      const e1 = new THREE.Vector3(P[a1 * 3] - P[a0 * 3], P[a1 * 3 + 1] - P[a0 * 3 + 1], P[a1 * 3 + 2] - P[a0 * 3 + 2]), e2 = new THREE.Vector3(P[a2 * 3] - P[a0 * 3], P[a2 * 3 + 1] - P[a0 * 3 + 1], P[a2 * 3 + 2] - P[a0 * 3 + 2]);
      const nn = e1.cross(e2); if (nn.z < -0.85 * nn.length()) continue;
      tris.push(a0, a1, a2); for (const q of [a0, a1, a2]) { usa[q] = 0; ojoDe[q] = o; } break; }
  }
  if (tris.length < 30) return (motivo = 'pocos triángulos', null);
  // el color de la piel: el de alrededor de cada punto, un poco por fuera del óvalo (así lleva el rubor de la mejilla y las sombras de
  // la cara); donde fuera cae una ceja, pestañas pintadas o pelo, el de la mejilla
  const cerca = ojos.map(E => { const L2 = []; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], u = (x - E.cx) / E.a, w = (y - E.cy) / E.b, r = Math.hypot(u, w);
    if (r > 1.2 && r < 1.9 && z > E.z - 1.5 * E.a) L2.push(i); } return L2; });
  const colorEn = (o, x, y) => { const E = ojos[o], u = (x - E.cx) / E.a, w = (y - E.cy) / E.b, r = Math.hypot(u, w) || 1, tx = E.cx + E.a * 1.45 * u / r, ty = E.cy + E.b * 1.45 * w / r;
    // (los cuatro más cercanos, sin ordenar todos)
    const bi = [-1, -1, -1, -1], bd = [Infinity, Infinity, Infinity, Infinity];
    for (const i of cerca[o]) { const d = (P[i * 3] - tx) ** 2 + (P[i * 3 + 1] - ty) ** 2; if (d >= bd[3]) continue; let q = 3; while (q > 0 && bd[q - 1] > d) { bd[q] = bd[q - 1]; bi[q] = bi[q - 1]; q--; } bd[q] = d; bi[q] = i; }
    const k3 = bi.filter(i => i >= 0 && (() => { const l = lum(i); return l > LM * 0.82 && l < LM * 1.25 && sat(i) < 0.6; })());
    if (!k3.length) return PM; return [0, 1, 2].map(j => k3.reduce((t, i) => t + C[i * 3 + j], 0) / k3.length * 0.5 + PM[j] * 0.5); };
  // (el color de alrededor, en 32 direcciones de cada ojo; cada punto del párpado toma el de la suya: mirar los puntos de alrededor
  // para cada punto tardaba casi dos décimas)
  const NA = 32, colAng = ojos.map((E, o) => Array.from({ length: NA }, (_, q) => { const th = q / NA * Math.PI * 2;
    const c3 = colorEn(o, E.cx + E.a * Math.cos(th), E.cy + E.b * Math.sin(th)); const cc = new THREE.Color().setRGB(c3[0] / 255, c3[1] / 255, c3[2] / 255, THREE.SRGBColorSpace); return [cc.r, cc.g, cc.b]; }));
  // geometría
  const usados = []; for (let i = 0; i < n; i++) if (usa[i] === 0) { usa[i] = usados.length; usados.push(i); }
  const m = usados.length, gp = new Float32Array(m * 3), gn = new Float32Array(m * 3), gc = new Float32Array(m * 3), go = new Float32Array(m * 2), si = new Uint16Array(m * 4), sw = new Float32Array(m * 4);
  const nA = g.attributes.normal;
  for (let k = 0; k < m; k++) { const i = usados[k], E = ojos[ojoDe[i]];
    gp[k * 3] = pos.getX(i); gp[k * 3 + 1] = pos.getY(i); gp[k * 3 + 2] = pos.getZ(i);
    if (nA) { gn[k * 3] = nA.getX(i); gn[k * 3 + 1] = nA.getY(i); gn[k * 3 + 2] = nA.getZ(i); }
    go[k * 2] = (P[i * 3] - E.cx) / E.a * (ojoDe[i] === 0 ? -1 : 1); go[k * 2 + 1] = (P[i * 3 + 1] - E.cy) / E.b;
    { const o = ojoDe[i], E = ojos[o], f = ((Math.atan2((P[i * 3 + 1] - E.cy) / E.b, (P[i * 3] - E.cx) / E.a) / (Math.PI * 2) + 1) % 1) * NA, a0 = Math.floor(f) % NA, a1 = (a0 + 1) % NA, t = f - Math.floor(f);
      for (let j = 0; j < 3; j++) gc[k * 3 + j] = colAng[o][a0][j] * (1 - t) + colAng[o][a1][j] * t; }
    for (let j = 0; j < 4; j++) { si[k * 4 + j] = sI.getComponent(i, j); sw[k * 4 + j] = sW.getComponent(i, j); } }
  // (la luz, como la de una piel lisa: la normal de cada punto, casi la media de su ojo; si no, el párpado enseñaba el relieve del
  // ojo abierto —el borde del párpado tallado—, como un ojo debajo de una sábana)
  if (nA) for (let o = 0; o < 2; o++) { const med3 = [0, 0, 0]; let c = 0; for (let k = 0; k < m; k++) if (ojoDe[usados[k]] === o) { for (let j = 0; j < 3; j++) med3[j] += gn[k * 3 + j]; c++; }
    const L3 = Math.hypot(...med3) || 1; for (let k = 0; k < m; k++) if (ojoDe[usados[k]] === o) { const q = [0, 1, 2].map(j => 0.2 * gn[k * 3 + j] + 0.8 * med3[j] / L3), lq = Math.hypot(...q) || 1; for (let j = 0; j < 3; j++) gn[k * 3 + j] = q[j] / lq; } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(gp, 3)); if (nA) geo.setAttribute('normal', new THREE.BufferAttribute(gn, 3)); else geo.computeVertexNormals();
  geo.setAttribute('aOjo', new THREE.BufferAttribute(go, 2)); geo.setAttribute('color', new THREE.BufferAttribute(gc, 3)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.setIndex(tris.map(q => usa[q]));
  // (con la misma luz que la cara: su aspereza, su color y la luz de relleno propia de los personajes —charLight.js fillMaterial—,
  // que en la cara toma el color de su textura y aquí el de cada punto; sin ella, en el partido el párpado salía mucho más oscuro)
  const ref = [].concat(body.material)[0];
  const mat = (modo) => { const M = new THREE.MeshStandardMaterial({ vertexColors: true, color: ref.color ? ref.color.clone() : 0xffffff, roughness: ref.roughness ?? 0.72, metalness: ref.metalness ?? 0, envMap: ref.envMap || null, envMapIntensity: ref.envMapIntensity ?? 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
    M.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aOjo;\nvarying vec2 vOjo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOjo = aOjo;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vOjo;').replace('#include <color_fragment>', `#include <color_fragment>
        { float r = length(vOjo); if (r > 1.0) discard;
          float u = vOjo.x, w = vOjo.y, q = 1.0 - u * u;
          // (la raya de las pestañas: cerrado, un arco hacia abajo; entornado, a media altura y sin nada por debajo)
          float yl = ${modo === 'Closed' ? '-0.12 - 0.2 * q' : '0.18 - 0.08 * q'};
          ${modo === 'Closed' ? '' : 'if (w < yl - 0.05) discard;'}
          float d = abs(w - yl), pest = (1.0 - smoothstep(0.03, 0.1, d)) * (1.0 - smoothstep(0.7, 1.0, abs(u + 0.12)));
          vec3 c = diffuseColor.rgb * (0.86 + 0.08 * smoothstep(yl, yl + 0.7, w));
          diffuseColor.rgb = mix(c, vec3(0.09, 0.06, 0.05), pest * 0.92);
          diffuseColor.a *= 1.0 - smoothstep(0.78, 1.0, r); }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance *= vColor.rgb * (1.0 - 0.9 * (1.0 - smoothstep(0.03, 0.1, abs(vOjo.y - (${modo === 'Closed' ? '-0.12 - 0.2 * (1.0 - vOjo.x * vOjo.x)' : '0.18 - 0.08 * (1.0 - vOjo.x * vOjo.x)'})))));`);
    };
    M.customProgramCacheKey = () => 'parpado-' + modo;
    if (ref.userData?.fillK != null && ref.emissive && M.emissive) fillMaterial(M, ref.userData.fillK);
    return M; };
  return { geo, mat: { Closed: mat('Closed'), Half: mat('Half') }, geoCara: body.geometry, ojos, alto: AL };
}

// (los de Meshy: Eyelid_Closed y Eyelid_Half; si hay un Eyelid_Open, son párpados hechos a mano para ese modelo y se dejan)
const deMeshy = (root) => { const L = []; let abierto = false; root.traverse(o => { if (/^Eyelid_(Closed|Half)$/.test(o.name)) L.push(o); if (o.name === 'Eyelid_Open') abierto = true; }); return abierto ? [] : L; };
const calculaYa = (gltf) => { let pp = cache.get(gltf); if (pp === undefined) { try { const quieto = SkeletonUtils.clone(gltf.scene); quieto.updateMatrixWorld(true); pp = calcula(quieto); } catch (e) { console.warn('párpados propios:', e.message); pp = null; } cache.set(gltf, pp); } return pp; };
// (las dos mallas de este personaje, con su esqueleto: [cerrado, entornado])
function pon(pp, root) {
  let body = null; root.traverse(o => { if (o.isSkinnedMesh && o.geometry === pp.geoCara && !body) body = o; });
  if (!body) return null;
  return ['Closed', 'Half'].map(modo => { const s = new THREE.SkinnedMesh(pp.geo, pp.mat[modo]); s.name = 'Eyelid_' + modo; s.frustumCulled = false; s.visible = false; s.renderOrder = 2;
    s.position.copy(body.position); s.quaternion.copy(body.quaternion); s.scale.copy(body.scale); s.userData.noShadow = true;
    body.parent.add(s); s.updateMatrixWorld(true); s.bind(body.skeleton, body.bindMatrix); return s; });
}

/** Pone a este personaje (root, clon del modelo gltf) sus párpados propios en vez de los de Meshy, ya. Devuelve si lo hizo. */
export function montaParpados(gltf, root) {
  const viejos = deMeshy(root); if (!viejos.length && !gltf.userData?.parpadosMeshy) return false;
  for (const o of viejos) { o.name = o.name.replace('Eyelid_', 'EyelidMeshy_'); o.visible = false; }
  const pp = calculaYa(gltf); if (!pp) return false;
  return !!pon(pp, root);
}

// (en el juego, sin parar la carga: los de Meshy se ocultan ya y los propios se hacen en un rato libre, de uno en uno; hasta entonces el
// personaje no parpadea)
const cola = []; let andando = false;
const libre = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 60));
function sigue() {
  if (!cola.length) { andando = false; return; } andando = true;
  libre(() => { const [gltf, ch] = cola.shift();
    try { const pp = calculaYa(gltf), L = pp && pon(pp, ch.root); if (L) ch.ponParpados(L); } catch (e) { console.warn('párpados propios:', e.message); }
    sigue(); });
}
// (FUERA DE LA MEMORIA los de Meshy: ya no se enseñan nunca y cada uno es una copia entera de la cara —de 30.000 a 45.000 puntos, dos
// mallas por párpado—; en el iPhone, unos 25 MB en el partido que solo ocupaban sitio. 17 dic 2026, el autor: «He empezado a jugar un
// partido y se me ha reiniciado el juego». Se quitan del modelo guardado —gltf.scene, para los personajes que vengan— y de este; el
// modelo recuerda que los tenía —userData.parpadosMeshy—, para seguir poniendo los propios)
const quitaMeshy = (root, L, ch = null) => { for (const o of L) { o.parent?.remove(o); o.traverse(m => { if (ch?.meshes?.[m.name] === m) delete ch.meshes[m.name]; }); } };
/** Para GlbChar: quita los párpados de Meshy y le pone los propios en cuanto haya un rato. Devuelve si tenía de Meshy. */
export function parpadosLuego(gltf, ch) {
  const viejos = deMeshy(ch.root), ud = gltf.userData || (gltf.userData = {});
  if (!viejos.length && !ud.parpadosMeshy) return false;
  if (!ud.parpadosMeshy) { const enModelo = deMeshy(gltf.scene); if (enModelo.length) { quitaMeshy(gltf.scene, enModelo); ud.parpadosMeshy = true; } }
  quitaMeshy(ch.root, viejos, ch);
  ch.groups.lid = [];
  const pp = cache.get(gltf);
  if (pp !== undefined) { const L = pp && pon(pp, ch.root); if (L) ch.ponParpados(L); return true; }
  cola.push([gltf, ch]); if (!andando) sigue(); return true;
}
