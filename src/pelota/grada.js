// Las piezas de la grada de los frontones cubiertos (court.js buildHall): la butaca de plástico moldeado, de una pieza,
// con el asiento algo hundido, el canto de delante redondeado y el respaldo curvo que se inclina hacia atrás, sobre su
// pie de acero; el canto de cada escalón; los peldaños de los pasillos y su pasamanos; y el antepecho de delante.
// Antes, cada butaca eran dos cajas (asiento y respaldo) y los escalones, bloques lisos. 29 nov 2026, el autor: «tómate tu
// tiempo hasta generar ese realismo en cada diseño… como en las butacas… en el graderío».

/** La concha de la butaca, mirando a −x (a la cancha si la grada está a la derecha), con lo alto del asiento en
 *  y = alto y el centro del asiento en x = 0; de 0,44 m de ancho, centrada en z. fino: sin biselar (el móvil). */
export function butacaGeo(T, alto, fino = false) {
  // (la línea media del perfil, de delante atrás: el labio de delante, el asiento, la curva y el respaldo)
  const L = [[-0.215, -0.04], [-0.2, -0.008], [-0.12, 0.004], [0.02, 0.0], [0.12, 0.012], [0.175, 0.045], [0.2, 0.11], [0.215, 0.22], [0.232, 0.34], [0.248, 0.44]];
  const t = 0.028, arriba = [], abajo = [];
  for (let i = 0; i < L.length; i++) {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    arriba.push([L[i][0] + nx * t / 2, L[i][1] + ny * t / 2]); abajo.push([L[i][0] - nx * t / 2, L[i][1] - ny * t / 2]);
  }
  const sh = new T.Shape(), pts = abajo.concat(arriba.reverse());
  sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
  const ancho = fino ? 0.44 : 0.42;
  const g = new T.ExtrudeGeometry(sh, fino ? { depth: ancho, bevelEnabled: false, curveSegments: 1 } : { depth: ancho, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, alto, -ancho / 2); g.computeVertexNormals();
  return g;
}
/** El pie de la butaca: el poste de acero del escalón al asiento, con su pletina, y la barra que sujeta el respaldo. */
export function pieGeo(T, alto, boxesGeo) {
  return boxesGeo(T, [{ w: 0.05, h: alto - 0.03, d: 0.05, x: 0.06, y: (alto - 0.03) / 2, z: 0 }, { w: 0.16, h: 0.012, d: 0.12, x: 0.06, y: 0.006, z: 0 },
    { w: 0.03, h: 0.05, d: 0.3, x: 0.06, y: alto - 0.045, z: 0 }]);
}
/** El acolchado de una butaca: el cojín del asiento y el del respaldo, con los cantos matados. */
export function cojinGeo(T, alto) {
  const almohada = (w, h, d) => { const r = 0.03, sh = new T.Shape(), a = w / 2, b = h / 2; sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.lineTo(a, -b + r); sh.lineTo(a, b - r); sh.lineTo(a - r, b); sh.lineTo(-a + r, b); sh.lineTo(-a, b - r); sh.lineTo(-a, -b + r); sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
  const as = almohada(0.34, 0.07, 0.38), re = almohada(0.07, 0.34, 0.38); as.translate(-0.03, alto + 0.04, 0); re.rotateZ(-0.08); re.translate(0.17, alto + 0.27, 0);
  const pos = [], nrm = []; for (const g of [as, re]) { const q = g.index ? g.toNonIndexed() : g; pos.push(...q.attributes.position.array); nrm.push(...q.attributes.normal.array); g.dispose(); if (q !== g) q.dispose(); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); o.computeBoundingSphere(); return o;
}
