// Las maquetas de los frontones de verdad que llevan algo más de lo que dan sus datos (court.js miticoSala, sala.maqueta):
// las estructuras que se ven en sus fotos y que no tiene ningún otro. Cada una, con todo lo que enseñan las fotos del
// autor, pieza a pieza. 29 nov 2026, el autor: «tenemos que hacer maquetas exactas, perfectas, atractivas de cada uno de
// los frontones… en el Navarra Arena yo veo muchísimas diferencias. El suelo no es igual, las gradas no es igual. Hay
// muchas estructuras que faltan de replicar».

const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

/** El Navarra Arena (Iruña, 2018), como en las tres fotos del autor (dos del Diario de Navarra en partido y una de la cancha
 *  vacía): alrededor del frontis, la pared de paneles negros cuadrados; a su derecha, el pilar de hormigón claro con el
 *  marcador y, pasada la contracancha, los palcos acristalados en dos pisos; encima de la pared izquierda, la banda negra y
 *  las lamas grises; el techo negro con la gran malla de tubos de acero, las pasarelas y los focos redondos; y el letrero
 *  del Gobierno de Navarra con su escudo de cadenas y el de la Agenda 2030. */
export function maquetaNavarraArena(court, T, M, X) {
  const { W, H, XL, xr, za, zb, EXT, canvasTex, boxesGeo, ponRelieve } = X, g = court.group, C = X.C;
  const mk = (list, mat, nm, sombra = false) => { if (!list.length) return null; const m = new T.Mesh(boxesGeo(T, list), mat); m.receiveShadow = true; m.castShadow = sombra; m.name = nm; g.add(m); return m; };

  // --- los paneles negros de alrededor del frontis: cuadrados de 1,5 m, cada uno de su tono, con su junta
  const panelTex = (n) => canvasTex(T, 256, 256, (c, w, h) => {
    const r = rnd(n * 97 + 5), q = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const k = 26 + r() * 9; c.fillStyle = `rgb(${k},${k + 1},${k + 4})`; c.fillRect(i * q, j * q, q, q); }
    c.fillStyle = 'rgba(0,0,0,.65)'; for (let k = 0; k <= 2; k++) { c.fillRect(k * q - 1.5, 0, 3, h); c.fillRect(0, k * q - 1.5, w, 3); }
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 2; k++) { c.fillRect(k * q + 2, 0, 1.5, h); c.fillRect(0, k * q + 2, w, 1.5); }
  }, [1, 1]);
  const negro = (w, h, n) => { const t = panelTex(n); t.repeat.set(w / 3, h / 3); return M({ map: t, roughness: 0.55, metalness: 0.15 }); };
  g.traverse(o => { if (o.name === 'sobre-frontis') o.material = negro(xr - XL, H - C.FRONT_H, 1); if (o.name === 'pared-contracancha') o.material = negro(xr - W / 2, C.FRONT_H, 2); });

  // --- el pilar de hormigón claro a la derecha del frontis (de encofrado, con sus juntas y los agujeros de los latiguillos)
  const xP0 = W / 2 + 1.55, xP1 = xP0 + 2.3, hP = 13.2;
  const horm = canvasTex(T, 256, 1024, (c, w, h) => {
    c.fillStyle = '#e2ded6'; c.fillRect(0, 0, w, h); const r = rnd(41);
    for (let i = 0; i < 2600; i++) { const v = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.04})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    const ph = h / (hP / 1.2); for (let y = 0; y < h; y += ph) { c.fillStyle = 'rgba(70,66,60,.25)'; c.fillRect(0, y, w, 1.5); for (const fx of [0.25, 0.75]) { c.fillStyle = 'rgba(50,48,44,.45)'; c.beginPath(); c.arc(w * fx, y + ph / 2, 2.4, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(70,66,60,.22)'; c.fillRect(w / 2 - 1, 0, 2, h);
    const gr = c.createLinearGradient(0, h, 0, h * 0.86); gr.addColorStop(0, 'rgba(60,54,46,.18)'); gr.addColorStop(1, 'rgba(60,54,46,0)'); c.fillStyle = gr; c.fillRect(0, h * 0.86, w, h * 0.14);
  });
  const pilarM = ponRelieve(T, M({ map: horm, roughness: 0.9 }), 'hormigon', xP1 - xP0, hP, 0.7);
  const pilar = new T.Mesh(new T.BoxGeometry(xP1 - xP0, hP, 0.7), pilarM); pilar.position.set((xP0 + xP1) / 2, hP / 2, za + 0.35); pilar.receiveShadow = true; pilar.castShadow = true; pilar.name = 'pilar'; g.add(pilar);

  // --- los palcos acristalados, en dos pisos, pasada la contracancha y encima del principio de la grada: el cristal oscuro con
  // las cortinas detrás, sus montantes, el canto de hormigón de cada forjado y, entre uno y otro, la pared negra
  const xV0 = xP1, xV1 = xr, zV = za + 0.32, wV = xV1 - xV0;
  const vidrio = canvasTex(T, 1024, 128, (c, w, h) => {
    const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#2c3238'); g2.addColorStop(0.55, '#181c20'); g2.addColorStop(1, '#22272c'); c.fillStyle = g2; c.fillRect(0, 0, w, h);
    const r = rnd(7); for (let x = 0; x < w; x += 6) { c.fillStyle = `rgba(${r() < 0.5 ? '90,96,104' : '10,12,14'},${0.12 + r() * 0.1})`; c.fillRect(x, h * 0.08, 3, h * 0.84); }   // (los pliegues de la cortina)
    for (let i = 0; i < 14; i++) { const x = r() * w; c.fillStyle = 'rgba(255,236,200,.10)'; c.fillRect(x, h * 0.2, 8 + r() * 30, h * 0.6); }   // (alguna luz de dentro)
    const n = Math.round(wV / 1.5); for (let i = 0; i <= n; i++) { c.fillStyle = '#4c5258'; c.fillRect(i * w / n - 2, 0, 4, h); }
    c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, h * 0.1, w, 2);
  });
  const vidM = M({ map: vidrio, roughness: 0.12, metalness: 0.35, emissive: '#ffffff', emissiveMap: vidrio, emissiveIntensity: 0.06 });
  const losa = M({ color: '#bdbab3', roughness: 0.85 });
  for (const [y0, y1] of [[6.6, 9.3], [10.9, 13.3]]) {
    const v = new T.Mesh(new T.PlaneGeometry(wV, y1 - y0), vidM); v.position.set((xV0 + xV1) / 2, (y0 + y1) / 2, zV + 0.02); v.name = 'palcos'; g.add(v);
    mk([{ w: wV, h: 0.38, d: 0.5, x: (xV0 + xV1) / 2, y: y0 - 0.19, z: zV + 0.2 }, { w: wV, h: 0.3, d: 0.4, x: (xV0 + xV1) / 2, y: y1 + 0.15, z: zV + 0.15 }], losa, 'palcos-forjado', true);
    mk([{ w: wV, h: 0.05, d: 0.05, x: (xV0 + xV1) / 2, y: y0 + 1.05, z: zV + 0.2 }], M({ color: '#9aa0a6', roughness: 0.4, metalness: 0.5 }), 'palcos-barandilla');
  }

  // --- encima de la pared izquierda, la pasarela acristalada del fondo (donde la pantalla): paneles de vidrio y montantes
  { const z0 = EXT - 9, z1 = EXT + 0.4, y0 = 14.2, y1 = 17.6;
    const t = canvasTex(T, 512, 128, (c, w, h) => { c.fillStyle = '#5d646b'; c.fillRect(0, 0, w, h); const n = 6; for (let i = 0; i < n; i++) { const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#aab3bb'); g2.addColorStop(1, '#6c757d'); c.fillStyle = g2; c.fillRect(i * w / n + 5, 8, w / n - 10, h - 16); } });
    const m = new T.Mesh(new T.PlaneGeometry(z1 - z0, y1 - y0), M({ map: t, roughness: 0.2, metalness: 0.3 })); m.rotation.y = Math.PI / 2; m.position.set(XL + 0.02, (y0 + y1) / 2, (z0 + z1) / 2); m.name = 'pasarela-izq'; g.add(m); }

  // --- el techo: la malla espacial de tubos de acero (cordón de arriba y de abajo en cuadrícula de 3 m y las diagonales),
  // las dos pasarelas de los técnicos a lo largo, con su barandilla, los racimos de altavoces y los focos redondos
  // (la malla, a 14-16 m, como en la foto: por debajo del techo negro del pabellón, que sigue más arriba)
  const yA = 16.4, yB = 14.2, x0 = XL - 0.6, x1 = xr, z0 = za, z1 = zb, P = 3, tubos = [], t = 0.11;
  const nx = Math.ceil((x1 - x0) / P), nz = Math.ceil((z1 - z0) / P);
  for (let i = 0; i <= nx; i++) { const x = Math.min(x1, x0 + i * P); for (const y of [yA, yB]) tubos.push({ w: t, h: t, d: z1 - z0, x, y, z: (z0 + z1) / 2 }); }
  for (let j = 0; j <= nz; j++) { const z = Math.min(z1, z0 + j * P); for (const y of [yA, yB]) tubos.push({ w: x1 - x0, h: t, d: t, x: (x0 + x1) / 2, y, z }); }
  const dg = Math.hypot(P / 2, yA - yB, P / 2);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + 0.5) * P, cz = z0 + (j + 0.5) * P;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const dx = sx * P / 2, dz = sz * P / 2;
      // (la diagonal, del nudo de abajo, en el centro del módulo, al de arriba de cada esquina)
      const len = dg, yaw = Math.atan2(-dz, dx), pitch = Math.asin((yA - yB) / len);
      tubos.push({ w: len, h: t * 0.8, d: t * 0.8, x: cx + dx / 2, y: (yA + yB) / 2, z: cz + dz / 2, ry: yaw, rz: pitch, orden: 'YZX' }); } }
  mk(tubos, M({ color: '#a3a9ae', roughness: 0.4, metalness: 0.55, emissive: '#3a3c40', emissiveIntensity: 0.35 }), 'malla-techo');
  // (el techo, negro, por encima de la malla)
  mk([{ w: x1 - x0 + 1, h: 0.2, d: z1 - z0 + 1, x: (x0 + x1) / 2, y: H + 0.1, z: (z0 + z1) / 2 }], M({ color: '#141518', roughness: 0.9 }), 'techo-negro');
  // (debajo de la malla, sobre la cancha, las lamas largas colgadas a lo largo, de delante atrás, que en la foto convergen
  // hacia el frontis; y las grandes cerchas de lado a lado cada 9 m, con sus cordones y sus montantes)
  const lamas = []; for (let x = x0 + 0.8; x < W / 2 + 6; x += 1.6) lamas.push({ w: 0.08, h: 0.55, d: z1 - z0 - 2, x, y: yB - 1.3 - (Math.round(x * 3) % 3) * 0.25, z: (z0 + z1) / 2 });
  mk(lamas, M({ color: '#5a5f65', roughness: 0.6, metalness: 0.3, emissive: '#1c1e21', emissiveIntensity: 0.4 }), 'lamas-techo');
  const cer = []; for (let z = z0 + 4.5; z < z1 - 1; z += 9) { const yT = yB - 0.1, yD = yB - 1.6;
    cer.push({ w: x1 - x0, h: 0.16, d: 0.16, x: (x0 + x1) / 2, y: yT, z: z - 0.45 }, { w: x1 - x0, h: 0.16, d: 0.16, x: (x0 + x1) / 2, y: yT, z: z + 0.45 }, { w: x1 - x0, h: 0.18, d: 0.18, x: (x0 + x1) / 2, y: yD, z });
    for (let x = x0 + 1; x < x1; x += 1.5) { const k = Math.round((x - x0) / 1.5) % 2 ? 1 : -1; cer.push({ w: 0.07, h: yT - yD, d: 0.07, x, y: (yT + yD) / 2, z: z + k * 0.22, rx: k * 0.28 }); } }
  mk(cer, M({ color: '#9aa0a6', roughness: 0.4, metalness: 0.55, emissive: '#2c2e32', emissiveIntensity: 0.35 }), 'cerchas-techo');
  // (las pasarelas: rejilla y barandilla)
  const pas = [];
  for (const x of [-1.5, W / 2 + 2.5]) { pas.push({ w: 0.9, h: 0.06, d: z1 - z0 - 1, x, y: yB - 0.5, z: (z0 + z1) / 2 }); for (const s of [-0.45, 0.45]) { pas.push({ w: 0.04, h: 0.04, d: z1 - z0 - 1, x: x + s, y: yB + 0.55, z: (z0 + z1) / 2 }); for (let z = z0 + 1; z < z1 - 1; z += 2) pas.push({ w: 0.035, h: 1.05, d: 0.035, x: x + s, y: yB, z }); }
    for (let z = z0 + 1.5; z < z1 - 1; z += 6) pas.push({ w: 0.03, h: 0.55, d: 0.03, x, y: yB - 0.2, z }); }
  mk(pas, M({ color: '#2a2d31', roughness: 0.6, metalness: 0.4 }), 'pasarelas');
  // (los altavoces, en racimos colgados sobre la cancha)
  const alt = []; for (const [x, z] of [[0, 8], [0, 26], [W / 2 + 6, 17]]) for (let k = 0; k < 4; k++) alt.push({ w: 0.7, h: 0.42, d: 0.55, x, y: yB - 1.0 - k * 0.44, z, rx: -0.08 * k });
  mk(alt, M({ color: '#151619', roughness: 0.7 }), 'altavoces');
  // (los focos: campanas redondas de leds, sobre la cancha y sobre la grada, con su luz y su halo)
  const focos = [];
  for (let x = -3.5; x <= W / 2 + 3; x += 3.5) for (let z = 2; z < EXT; z += 4) focos.push([x, z]);
  for (let x = W / 2 + 7; x < xr - 1; x += 5) for (let z = 3; z < EXT; z += 6) focos.push([x, z]);
  const campG = new T.CylinderGeometry(0.28, 0.34, 0.32, 14), luzG = new T.CircleGeometry(0.26, 16).rotateX(Math.PI / 2);
  const camp = new T.InstancedMesh(campG, M({ color: '#202226', roughness: 0.5, metalness: 0.5 }), focos.length), luz = new T.InstancedMesh(luzG, new T.MeshBasicMaterial({ color: '#fff6e6', toneMapped: false }), focos.length);
  const m4 = new T.Matrix4(); focos.forEach(([x, z], i) => { camp.setMatrixAt(i, m4.makeTranslation(x, yB - 0.25, z)); luz.setMatrixAt(i, m4.makeTranslation(x, yB - 0.42, z)); });
  camp.name = 'focos'; luz.name = 'focos-luz'; g.add(camp); g.add(luz);
  // (el halo de cada foco, visto desde la cancha: un brillo suave que se suma)
  const hc = document.createElement('canvas'); hc.width = hc.height = 64; const hx = hc.getContext('2d'); const gr = hx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,246,228,.9)'); gr.addColorStop(0.25, 'rgba(255,240,215,.35)'); gr.addColorStop(1, 'rgba(255,240,215,0)'); hx.fillStyle = gr; hx.fillRect(0, 0, 64, 64);
  const halo = new T.SpriteMaterial({ map: new T.CanvasTexture(hc), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.8 });
  for (const [x, z] of focos) { const s = new T.Sprite(halo); s.position.set(x, yB - 0.5, z); s.scale.set(1.6, 1.6, 1); s.name = 'halo'; g.add(s); }
  court.focosSala = focos.map(([x, z]) => [x, yB - 0.45, z]);   // (para los brillos del suelo)
}

/** El escudo del Gobierno de Navarra en línea, como el del letrero del Navarra Arena: la corona y, debajo, el escudo con las
 *  cadenas en orla, en cruz y en aspa (los eslabones, en línea, sin relleno) y la esmeralda en el centro. En (cx, top), de
 *  alto e. Dibujado a partir del blasón, con trazo del color dado. */
export function escudoCadenas(c, cx, top, e, color = '#eef0ec') {
  const w = e * 0.62, hS = e * 0.66, y0 = top + e * 0.3, lw = e * 0.028;
  c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
  // (la corona: el aro, las puntas y la cruz de arriba)
  c.beginPath(); c.moveTo(cx - w * 0.42, y0 - e * 0.04); c.lineTo(cx + w * 0.42, y0 - e * 0.04); c.stroke();
  c.beginPath(); c.moveTo(cx - w * 0.42, y0 - e * 0.04); c.lineTo(cx - w * 0.48, y0 - e * 0.2); c.lineTo(cx - w * 0.22, y0 - e * 0.12); c.lineTo(cx, y0 - e * 0.24); c.lineTo(cx + w * 0.22, y0 - e * 0.12); c.lineTo(cx + w * 0.48, y0 - e * 0.2); c.lineTo(cx + w * 0.42, y0 - e * 0.04); c.stroke();
  c.beginPath(); c.moveTo(cx, y0 - e * 0.24); c.lineTo(cx, y0 - e * 0.31); c.moveTo(cx - e * 0.03, y0 - e * 0.28); c.lineTo(cx + e * 0.03, y0 - e * 0.28); c.stroke();
  // (el escudo)
  const S = new Path2D(); S.moveTo(cx - w / 2, y0); S.lineTo(cx + w / 2, y0); S.lineTo(cx + w / 2, y0 + hS * 0.55); S.quadraticCurveTo(cx + w / 2, y0 + hS * 0.92, cx, y0 + hS); S.quadraticCurveTo(cx - w / 2, y0 + hS * 0.92, cx - w / 2, y0 + hS * 0.55); S.closePath();
  c.stroke(S);
  // (las cadenas: eslabones ovalados a lo largo de cada línea)
  const eslabones = (xa, ya, xb, yb) => { const L = Math.hypot(xb - xa, yb - ya), n = Math.max(2, Math.round(L / (e * 0.07))), a = Math.atan2(yb - ya, xb - xa);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; c.save(); c.translate(xa + (xb - xa) * t, ya + (yb - ya) * t); c.rotate(a + (i % 2 ? Math.PI / 2 : 0) * 0); c.beginPath(); c.ellipse(0, 0, e * 0.032, i % 2 ? e * 0.012 : e * 0.02, 0, 0, Math.PI * 2); c.stroke(); c.restore(); } };
  c.lineWidth = lw * 0.7; const m = w * 0.1, ym = y0 + hS * 0.48;
  eslabones(cx - w / 2 + m, y0 + m, cx + w / 2 - m, y0 + m); eslabones(cx - w / 2 + m, y0 + m, cx - w / 2 + m, y0 + hS * 0.6); eslabones(cx + w / 2 - m, y0 + m, cx + w / 2 - m, y0 + hS * 0.6);
  eslabones(cx - w / 2 + m, y0 + hS * 0.6, cx, y0 + hS - m); eslabones(cx + w / 2 - m, y0 + hS * 0.6, cx, y0 + hS - m);
  eslabones(cx, y0 + m, cx, y0 + hS - m); eslabones(cx - w / 2 + m, ym, cx + w / 2 - m, ym);
  eslabones(cx - w / 2 + m * 1.4, y0 + m * 1.4, cx + w / 2 - m * 1.6, y0 + hS - m * 2.2); eslabones(cx + w / 2 - m * 1.4, y0 + m * 1.4, cx - w / 2 + m * 1.6, y0 + hS - m * 2.2);
  c.lineWidth = lw; c.beginPath(); c.arc(cx, ym, e * 0.035, 0, Math.PI * 2); c.stroke();   // (la esmeralda)
  c.restore();
}
/** El signo de la Agenda 2030, en línea: el aro de diecisiete gajos y, debajo, «AGENDA 2030». */
export function agenda2030(c, cx, cy, r, color = '#eef0ec') {
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = r * 0.28;
  for (let i = 0; i < 17; i++) { const a0 = -Math.PI / 2 + i * Math.PI * 2 / 17 + 0.04, a1 = a0 + Math.PI * 2 / 17 - 0.08; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke(); }
  c.font = `700 ${r * 0.42}px "PL Rotulo", "Arial Narrow", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillText('AGENDA', cx, cy + r * 1.35); c.font = `700 ${r * 0.62}px "PL Rotulo", "Arial Narrow", Arial, sans-serif`; c.fillText('2030', cx, cy + r * 1.85);
  c.restore();
}

/** Los reflejos de un cubierto: el entorno que ven las superficies que brillan (el suelo pulido, el plástico de las
 *  butacas, el cristal y el acero), un panorama con el techo y sus focos, las paredes y el suelo, pasado por el PMREM de la
 *  tarjeta. Así el suelo del Navarra Arena refleja los focos según desde dónde se mire, como en la foto. techo, pared,
 *  grada y suelo: sus colores; focos: cuántas filas; luz: su color. Devuelve la textura o null (sin tarjeta). */
export function entornoSala(T, { techo = '#1a1b1e', pared = '#3d6655', grada = '#3a3d42', suelo = '#8c7a68', luz = '#fff6e6', focos = 5, techoClaro = false } = {}) {
  const R = window.__renderer; if (!R?.isWebGLRenderer) return null;
  const c = document.createElement('canvas'), w = 1024, h = 512; c.width = w; c.height = h; const g = c.getContext('2d');
  // (las paredes y la grada, como se ven con los focos encendidos: más claras que su color, y el suelo, con su luz; si no,
  // el suelo pulido, visto de lado, reflejaba un entorno casi negro y se quedaba negro)
  const luzK = (hex, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  pared = luzK(pared, 1.25); grada = luzK(grada, 1.2); suelo = luzK(suelo, 1.0);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, techo); gr.addColorStop(0.3, techo); gr.addColorStop(0.42, pared); gr.addColorStop(0.5, grada); gr.addColorStop(0.53, suelo); gr.addColorStop(1, suelo);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // (a un lado, la pared izquierda; al otro, la grada: el horizonte no es de un color)
  g.fillStyle = pared; g.fillRect(w * 0.55, h * 0.3, w * 0.4, h * 0.2); g.fillStyle = grada; g.fillRect(w * 0.05, h * 0.3, w * 0.4, h * 0.2);
  // (los focos: puntos de luz en filas, más juntos cuanto más bajos, que es como se ven desde la cancha)
  g.fillStyle = luz;
  for (let f = 0; f < focos; f++) { const el = 0.2 + f * 0.13, y = h * (0.5 - el / 2) * 0.98, n = Math.round(20 + f * 6);
    for (let i = 0; i < n; i++) { const x = (i + (f % 2) * 0.5) / n * w, r = 2.2 + (1 - el) * 3.2; g.beginPath(); g.ellipse(x, y, r * (techoClaro ? 3 : 1), r, 0, 0, Math.PI * 2); g.fill(); } }
  const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
  try { const pm = new T.PMREMGenerator(R); const rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose(); return rt.texture; } catch (e) { console.warn('reflejos', e); return null; }
}

/** El sol que entra en un cubierto, como en su foto (look.sol): manchas de luz que se suman encima de la pared izquierda,
 *  del frontis y del suelo. tipo 'haces', las franjas en diagonal de los ventanales altos (el Erminea de Isaba; angulo, en
 *  grados desde la vertical, ancho y hueco en metros); 'rayas', las rayas largas y finas de las rendijas (Irañeta; alturas
 *  en metros); 'arboles', la luz moteada por las hojas de los árboles de fuera (Irañeta; zona [u0, u1, v0, v1] en metros);
 *  'ventanas', los rectángulos de los ventanales en el suelo. color y k: el color del sol y cuánto suma. */
export function solSala(court, T, cfg, { W, L, EXT, fw, fl, C, canvasTex }) {
  const g = court.group, col = cfg.color || '#fff4dc', K = cfg.k ?? 0.45;
  const pinta = (o, mW, mH) => canvasTex(T, Math.min(2048, Math.round(mW * 40)), Math.min(1024, Math.round(mH * 40)), (c, w, h) => {
    const px = w / mW, py = h / mH, r = rnd(o.semilla || 17); c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    c.filter = `blur(${Math.max(2, (o.suave ?? 0.12) * px)}px)`;
    if (o.tipo === 'haces') { const a = (o.angulo ?? 35) * Math.PI / 180, an = o.ancho ?? 0.8, hu = o.hueco ?? 2.6, dx = Math.tan(a) * mH;
      for (let x = (o.desde ?? 0) - dx - an; x < mW + dx; x += an + hu * (0.8 + r() * 0.4)) { const a0 = 0.55 + r() * 0.45; c.fillStyle = `rgba(255,255,255,${a0})`; const w0 = an * (0.7 + r() * 0.6);
        c.beginPath(); c.moveTo((x + dx) * px, 0); c.lineTo((x + dx + w0) * px, 0); c.lineTo((x + w0) * px, h); c.lineTo(x * px, h); c.closePath(); c.fill(); } }
    else if (o.tipo === 'rayas') { for (const y of o.alturas || [3, 5.2, 7]) { let x = (o.desde ?? 0) * px; while (x < w) { const L0 = (1.5 + r() * 3.5) * px; c.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; c.fillRect(x, h - y * py, L0, (o.grueso ?? 0.09) * py); x += L0 + (0.4 + r() * 1.2) * px; } } }
    else if (o.tipo === 'bandas') {
      // (el sol que entra por las lamas: franjas anchas y blandas a lo largo de la pared, una cada o.paso metros, entre
      // o.desde y o.hasta de alto; con o.pend, inclinadas, como caen sobre el frontis de Irañeta)
      const paso = o.paso ?? 0.78, gr = o.grueso ?? 0.42, pe = o.pend ?? 0, [u0, u1] = o.tramo || [0, mW];
      for (let y = o.desde ?? 0.6; y <= (o.hasta ?? mH); y += paso) { const a0 = 0.55 + r() * 0.45; c.fillStyle = `rgba(255,255,255,${a0})`;
        c.beginPath(); c.moveTo(u0 * px, h - y * py); c.lineTo(u1 * px, h - (y + pe * (u1 - u0)) * py); c.lineTo(u1 * px, h - (y + gr + pe * (u1 - u0)) * py); c.lineTo(u0 * px, h - (y + gr) * py); c.closePath(); c.fill(); } }
    else if (o.tipo === 'arboles') {
      // (el sol que entra entre los árboles: un charco de luz de borde blando y, recortadas, las sombras de las ramas, finas y
      // alargadas hacia donde cae el sol, o.angulo, con sus ramitas y algún racimo de hojas pequeño: en la foto de Irañeta son
      // hilos, no manchas)
      const [u0, u1, v0, v1] = o.zona || [0, mW, 0, mH], an = (o.angulo ?? 30) * Math.PI / 180;
      c.fillStyle = '#fff'; c.fillRect(u0 * px, h - v1 * py, (u1 - u0) * px, (v1 - v0) * py);
      // (un borde irregular: bocados de sombra grandes y blandos por fuera)
      /* (las sombras, pintadas de negro encima: borrando, el mapa no se oscurecía donde el borrado era a medias) */ c.filter = `blur(${Math.max(3, (o.suave ?? 0.5) * px)}px)`;
      for (let i = 0; i < (o.bocados ?? 14); i++) { const t = r() * 4 | 0, f = r(), x = t === 0 ? u0 : t === 1 ? u1 : u0 + f * (u1 - u0), y = t === 2 ? v0 : t === 3 ? v1 : v0 + f * (v1 - v0), rr = (0.6 + r() * 1.6) * px;
        c.fillStyle = 'rgba(0,0,0,.9)'; c.beginPath(); c.ellipse(x * px, h - y * py, rr * 1.6, rr, an, 0, Math.PI * 2); c.fill(); }
      c.filter = `blur(${Math.max(1, (o.filo ?? 0.035) * px)}px)`;
      // (cada rama, una sombra larga y casi recta hacia donde cae el sol, que se afina hacia la punta, con sus ramitas a los
      // lados y alguna hoja; repartidas por todo el charco, casi paralelas, como dedos)
      const [g0, g1] = o.grosor || [0.03, 0.09], [l0, l1] = o.largo || [2, 6], lin = (x0, y0, x1, y1, gr, al) => { c.strokeStyle = `rgba(0,0,0,${al})`; c.lineWidth = Math.max(1, gr * px); c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 * px, h - y0 * py); c.lineTo(x1 * px, h - y1 * py); c.stroke(); };
      for (let i = 0; i < (o.ramas ?? 16); i++) { let x = u0 + r() * (u1 - u0), y = v0 + r() * (v1 - v0), d = an + (r() - 0.5) * (o.abre ?? 0.4); const L0 = l0 + r() * (l1 - l0), g = g0 + r() * (g1 - g0), al = 0.55 + r() * 0.45, n = Math.max(3, Math.round(L0 / 0.4));
        x -= Math.cos(d) * L0 / 2; y -= Math.sin(d) * L0 / 2;
        for (let k = 0; k < n; k++) { d += (r() - 0.5) * 0.16; const x1 = x + Math.cos(d) * 0.4, y1 = y + Math.sin(d) * 0.4, gk = g * (1 - 0.7 * k / n); lin(x, y, x1, y1, gk, al);
          if (r() < (o.ramitas ?? 0.4)) { const dd = d + (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.6), lt = 0.3 + r() * 0.9, xt = x1 + Math.cos(dd) * lt, yt = y1 + Math.sin(dd) * lt; lin(x1, y1, xt, yt, gk * 0.45, al * 0.9);
            if (r() < (o.hojas ?? 0.5)) { c.fillStyle = `rgba(0,0,0,${al * 0.8})`; for (let q = 0; q < 3; q++) { c.beginPath(); c.ellipse((xt + (r() - 0.5) * 0.3) * px, h - (yt + (r() - 0.5) * 0.3) * py, (0.04 + r() * 0.08) * px, (0.025 + r() * 0.05) * py, r() * 3, 0, Math.PI * 2); c.fill(); } } }
          x = x1; y = y1; } } }
    else if (o.tipo === 'ventanas') { for (const [u, v, ww, hh] of o.rects || []) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(u * px, h - (v + hh) * py, ww * px, hh * py); } }
    c.filter = 'none';
  });
  const capa = (o, mW, mH, pon) => { if (!o) return; const t = pinta(o, mW, mH); if ('colorSpace' in t) t.colorSpace = T.NoColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(mW, mH), new T.MeshBasicMaterial({ color: col, alphaMap: t, map: null, transparent: true, opacity: (o.k ?? K), blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    // (el sol de verdad se mueve: el autor, 30 nov 2026, «si añadimos reflejos del sol, se tienen que mover porque son
    // reflejos reales del sol real que hay en el exterior». Las sombras de las ramas se mecen con el aire, cada trozo a su
    // aire, y toda la luz sube y baja despacio cuando pasan las nubes. Quien pide menos movimiento, solo las nubes, más lentas)
    const quieto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, mat = m.material, k0 = (o.k ?? K), fase = (o.semilla || 17) * 0.37;
    const mece = o.tipo === 'arboles' && !quieto ? (o.mece ?? 0.07) : 0;   // (metros que se mueve la sombra de una rama)
    if (mece) { mat.onBeforeCompile = (sh) => { sh.uniforms.uT = { value: 0 }; sh.uniforms.uAmp = { value: new T.Vector2(mece / mW, mece / mH) }; mat.userData.sh = sh;
        sh.fragmentShader = 'uniform float uT;\nuniform vec2 uAmp;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `#ifdef USE_ALPHAMAP
  vec2 solQ = vAlphaMapUv; vec2 solW = vec2(sin(uT * 1.1 + solQ.y * 31.0) + 0.5 * sin(uT * 2.3 + solQ.x * 57.0), cos(uT * 0.9 + solQ.x * 27.0) + 0.5 * cos(uT * 1.9 + solQ.y * 49.0)) * uAmp;
  diffuseColor.a *= texture2D( alphaMap, solQ + solW ).g;
#endif`); };
      mat.customProgramCacheKey = () => 'sol-mece'; }
    m.onBeforeRender = () => { const t = performance.now() / 1000, nube = 0.5 + 0.5 * Math.sin(t * (quieto ? 0.05 : 0.13) + 1.7 * Math.sin(t * 0.031));   // (la misma nube para todas las capas: es el mismo sol)
      mat.opacity = k0 * (0.74 + 0.26 * nube); if (mat.userData.sh) mat.userData.sh.uniforms.uT.value = t + fase; };
    pon(m); m.name = 'sol'; m.renderOrder = 1; g.add(m); };
  // (cada superficie, una capa o una lista de ellas: en la pared de Irañeta, las franjas anchas y, encima, la raya fina)
  const capas = (o, mW, mH, pon) => { for (const x of [].concat(o || [])) capa(x, mW, mH, pon); };
  capas(cfg.pared, EXT, C.LEFT_H, (m) => { m.rotation.y = Math.PI / 2; m.position.set(-W / 2 + 0.02, C.LEFT_H / 2, EXT / 2); });
  capas(cfg.frontis, W, C.FRONT_H, (m) => { m.position.set(0, C.FRONT_H / 2, 0.025); });
  capas(cfg.suelo, fw, fl, (m) => { m.rotation.x = -Math.PI / 2; m.position.set(-W / 2 + fw / 2, 0.012, fl / 2); });
}

/** Un emblema de una tinta, para los letreros cuyo escudo aún no está dibujado (el de Ziordia, negro con figuras blancas):
 *  la silueta del escudo, dos puntas arriba y dos espirales, de frente, como pintado con plantilla. Mientras llega el de
 *  verdad (entrega/escudos-higgsfield.md). */
export function emblemaTinta(c, cx, top, h, tinta = '#141414', claro = '#f4f2ec') {
  const w = h * 0.62; c.save(); c.fillStyle = tinta;
  c.beginPath(); c.moveTo(cx - w / 2, top + h * 0.22); c.lineTo(cx + w / 2, top + h * 0.22); c.lineTo(cx + w / 2, top + h * 0.62); c.quadraticCurveTo(cx + w / 2, top + h * 0.95, cx, top + h); c.quadraticCurveTo(cx - w / 2, top + h * 0.95, cx - w / 2, top + h * 0.62); c.closePath(); c.fill();
  // (las dos puntas de arriba, curvas, como cuernos)
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w * 0.12, top + h * 0.24); c.quadraticCurveTo(cx + s * w * 0.18, top + h * 0.02, cx + s * w * 0.42, top); c.quadraticCurveTo(cx + s * w * 0.28, top + h * 0.1, cx + s * w * 0.3, top + h * 0.24); c.closePath(); c.fill(); }
  // (dentro, en blanco: una figura en medio y dos espirales abajo)
  c.strokeStyle = claro; c.fillStyle = claro; c.lineWidth = h * 0.035; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, top + h * 0.3); c.lineTo(cx, top + h * 0.6); c.stroke();
  c.beginPath(); c.moveTo(cx - w * 0.2, top + h * 0.36); c.quadraticCurveTo(cx, top + h * 0.28, cx + w * 0.2, top + h * 0.36); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); for (let a = 0; a < Math.PI * 3.2; a += 0.15) { const r = h * 0.012 * a, x = cx + s * w * 0.2 + Math.cos(a) * r * s, y = top + h * 0.74 + Math.sin(a) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.restore();
}

// LOS ESCUDOS DE LAS PAREDES, COMO EN SU FOTO (30 nov 2026; el autor: «los escudos, si vas a replicarlos, replícalos bien. Los
// estás replicando fatal y no están en la misma distancia que en la realidad»). Cada uno, dibujado mirando el recorte de su
// foto: sus piezas, sus colores planos de pintura de pared y su silueta. Todos con la misma firma: (lienzo, centro x,
// arriba, alto). Dónde va cada uno y cuánto mide, en data/frontonArq.js (letrero.zm, y, ancho, alto), medido en la foto
// con los postes de los cuadros como regla.
const camino = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
/** Escudo de forma española (recto arriba y redondo abajo), como los pintados de Cabanillas, Petilla y Mirafuentes */
const formaEsp = (c, cx, y0, w, h) => { c.beginPath(); c.moveTo(cx - w / 2, y0); c.lineTo(cx + w / 2, y0); c.lineTo(cx + w / 2, y0 + h * 0.52); c.bezierCurveTo(cx + w / 2, y0 + h * 0.86, cx + w * 0.2, y0 + h, cx, y0 + h); c.bezierCurveTo(cx - w * 0.2, y0 + h, cx - w / 2, y0 + h * 0.86, cx - w / 2, y0 + h * 0.52); c.closePath(); };
/** Las cadenas de Navarra en un cuartel: la orla, la cruz y el aspa de eslabones dorados, con la esmeralda en medio */
function cadenas(c, x, y, w, h, oro = '#f0dc8c') {
  const cx = x + w / 2, cy = y + h / 2, m = Math.min(w, h) * 0.13, g = Math.max(1.4, Math.min(w, h) * 0.05);
  c.save(); c.strokeStyle = oro; c.lineWidth = g; c.lineCap = 'round';
  const tramo = (x0, y0, x1, y1) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (g * 3.4))); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.72) / n; c.beginPath(); c.moveTo(x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0); c.lineTo(x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1); c.stroke(); } };
  const x0 = x + m, x1 = x + w - m, y0 = y + m, y1 = y + h - m;
  tramo(x0, y0, x1, y0); tramo(x1, y0, x1, y1); tramo(x1, y1, x0, y1); tramo(x0, y1, x0, y0); tramo(x0, cy, x1, cy); tramo(cx, y0, cx, y1); tramo(x0, y0, x1, y1); tramo(x1, y0, x0, y1);
  c.fillStyle = oro; for (const [px, py] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [cx, y0], [cx, y1], [x0, cy], [x1, cy]]) { c.beginPath(); c.arc(px, py, g * 1.1, 0, 7); c.fill(); }
  c.fillStyle = '#2e9a5a'; c.beginPath(); c.arc(cx, cy, g * 1.7, 0, 7); c.fill(); c.restore();
}
/** Un león rampante, de un color, mirando a la izquierda (silueta de heráldica: erguido, las dos manos al frente, una pata
 *  adelantada, la melena, la boca abierta y la cola en S con su borla) */
function leon(c, cx, cy, s, col = '#f0dc8c') {
  c.save(); c.translate(cx, cy); c.scale(s / 100, s / 100); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  // (el tronco, erguido e inclinado hacia delante)
  c.beginPath(); c.moveTo(-6, -26); c.bezierCurveTo(14, -30, 22, -6, 16, 14); c.bezierCurveTo(12, 30, -2, 30, -6, 16); c.bezierCurveTo(-12, 4, -16, -12, -6, -26); c.fill();
  // (la melena y la cabeza, con el hocico abierto)
  c.beginPath(); c.arc(-8, -32, 12, 0, 7); c.fill(); c.beginPath(); c.moveTo(-16, -40); c.lineTo(-32, -38); c.lineTo(-24, -32); c.lineTo(-33, -27); c.lineTo(-16, -24); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-10, -44); c.lineTo(-6, -52); c.lineTo(-2, -43); c.closePath(); c.fill();
  // (las dos manos, al frente, y las dos patas)
  c.lineWidth = 7; for (const pts of [[[-8, -18], [-24, -22], [-36, -32]], [[-8, -6], [-26, -6], [-38, -12]], [[2, 20], [-10, 34], [-24, 34]], [[12, 20], [16, 38], [4, 46]]]) { c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); c.stroke(); }
  c.lineWidth = 4; for (const [x, y, a] of [[-36, -32, -0.6], [-38, -12, -0.2], [-24, 34, 0.1], [4, 46, 0.5]]) for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a + d) * 7, y + Math.sin(a + d) * 7 - 2); c.stroke(); }
  // (la cola)
  c.lineWidth = 4.5; c.beginPath(); c.moveTo(16, 10); c.bezierCurveTo(40, 14, 44, -10, 30, -20); c.bezierCurveTo(22, -26, 26, -38, 36, -40); c.stroke(); c.beginPath(); c.ellipse(38, -42, 6, 4, -0.5, 0, 7); c.fill();
  c.restore();
}
/** Una cruz patada (de brazos que se ensanchan), como la blanca del segundo cuartel de Cabanillas */
function cruzPatada(c, cx, cy, s, col = '#ffffff') {
  c.fillStyle = col; const a = s * 0.11, b = s * 0.3;
  for (let k = 0; k < 4; k++) { c.save(); c.translate(cx, cy); c.rotate(k * Math.PI / 2); c.beginPath(); c.moveTo(-a, 0); c.lineTo(-b, -s / 2); c.lineTo(b, -s / 2); c.lineTo(a, 0); c.closePath(); c.fill(); c.restore(); }
  c.beginPath(); c.arc(cx, cy, a * 1.3, 0, 7); c.fill();
}
/** Una corona real abierta, de oro: el aro con sus piedras y, encima, cinco florones de hojas con sus perlas entre medias */
function corona(c, cx, y0, w, h, oro = '#e2b23a') {
  c.save(); const aro = h * 0.3, yA = y0 + h - aro;
  c.fillStyle = oro; c.strokeStyle = '#9a7418'; c.lineWidth = Math.max(0.8, h * 0.03);
  for (let i = 0; i < 5; i++) { const x = cx - w * 0.42 + i * w * 0.21, alto = h * (i % 2 ? 0.52 : 0.68), r = w * 0.055;   // (los florones: un tallo y tres hojas)
    c.beginPath(); c.moveTo(x - r * 0.5, yA); c.lineTo(x - r * 0.3, yA - alto * 0.55); c.lineTo(x + r * 0.3, yA - alto * 0.55); c.lineTo(x + r * 0.5, yA); c.closePath(); c.fill();
    for (const [dx, dy] of [[0, -alto], [-r * 1.1, -alto * 0.7], [r * 1.1, -alto * 0.7]]) { c.beginPath(); c.ellipse(x + dx, yA + dy + r, r * 0.75, r * 1.1, dx ? Math.sign(dx) * 0.7 : 0, 0, 7); c.fill(); c.stroke(); }
    if (i < 4) { c.save(); c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(x + w * 0.105, yA - h * 0.14, r * 0.5, 0, 7); c.fill(); c.restore(); } }
  c.beginPath(); c.moveTo(cx - w / 2, yA); c.lineTo(cx + w / 2, yA); c.lineTo(cx + w * 0.46, y0 + h); c.lineTo(cx - w * 0.46, y0 + h); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#2e6aa8' : '#b8342e'; c.beginPath(); c.ellipse(cx - w * 0.36 + i * w * 0.18, yA + aro * 0.5, aro * 0.24, aro * 0.2, 0, 0, 7); c.fill(); }
  c.restore();
}

/** ISABA: el sello del Ayuntamiento, entero, como en su pared (0,9 de ancho por 1 de alto). Alrededor, en U (baja por la
 *  izquierda, da la vuelta por debajo y sube por la derecha), el letrero amarillo «AYUNTAMIENTO DE ISABA • IZABAKO
 *  AIZA-BULGUA», de letra estrecha y gruesa, con la cabeza de las letras hacia dentro. Dentro, el marco blanco de cueros
 *  recortados, con dos cabezas de águila arriba y el lazo abajo; y en él, el escudo: filete blanco con su leyenda, campo
 *  azul, el rey de perfil (corona roja y oro, barba negra), su brazo blanco con el cetro de oro, y las peñas grises. */
export function selloIsaba(c, cx, top, h) {
  const U = h, B = '#f4f3ee', N = '#262b34', X = (x) => cx + x * U, Y = (y) => top + y * U, P = (pts) => camino(c, pts.map(([x, y]) => [X(x), Y(y)])); c.save();
  // --- el letrero, en U: los puntos de su camino y, a lo largo, cada letra con su giro
  const txt = 'AYUNTAMIENTO DE ISABA • IZABAKO AIZA-BULGUA', xr = 0.408, yA = 0.03, yC = 0.62, ry = 0.333, yB = 0.2, pts = [];
  for (let i = 0; i <= 40; i++) pts.push([-xr, yA + (yC - yA) * i / 40]);
  for (let i = 1; i <= 120; i++) { const a = Math.PI * i / 120; pts.push([-xr * Math.cos(a), yC + ry * Math.sin(a)]); }
  for (let i = 1; i <= 30; i++) pts.push([xr, yC - (yC - yB) * i / 30]);
  const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = acc[acc.length - 1] * U, en = (s) => { let i = 1; while (i < acc.length - 1 && acc[i] * U < s) i++; const t = (s - acc[i - 1] * U) / Math.max(1e-6, (acc[i] - acc[i - 1]) * U), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const FAM = '"PL Rotulo", "MZ Cond", "Arial Narrow", Arial, sans-serif'; c.font = `700 100px ${FAM}`;
  const cap = c.measureText('H').actualBoundingBoxAscent || 70, fs = 100 * U * 0.084 / cap; c.font = `700 ${fs}px ${FAM}`;
  const an = [...txt].map(ch => c.measureText(ch).width), tw = an.reduce((a, b) => a + b, 0), sx = Math.min(1, L * 0.99 / tw), hueco = (L - tw * sx) / (txt.length - 1);
  c.fillStyle = '#ecc932'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let s = 0;
  [...txt].forEach((ch, i) => { const [x, y, a] = en(s + an[i] * sx / 2); c.save(); c.translate(X(x), Y(y)); c.rotate(a); c.scale(sx, 1); c.fillText(ch, 0, U * 0.042); c.restore(); s += an[i] * sx + hueco; });
  // --- el marco blanco: el cuerpo, los rollos de los lados, las dos cabezas de águila y el lazo
  const esc = (hw, y0, y1) => { const yy = y1 - y0; c.beginPath(); c.moveTo(X(-hw), Y(y0)); c.lineTo(X(hw), Y(y0)); c.lineTo(X(hw), Y(y0 + yy * 0.58)); c.bezierCurveTo(X(hw), Y(y0 + yy * 0.84), X(hw * 0.5), Y(y1 - yy * 0.04), X(0), Y(y1)); c.bezierCurveTo(X(-hw * 0.5), Y(y1 - yy * 0.04), X(-hw), Y(y0 + yy * 0.84), X(-hw), Y(y0 + yy * 0.58)); c.closePath(); };
  c.fillStyle = B; esc(0.262, 0.15, 0.81); c.fill();
  for (const sg of [-1, 1]) {
    for (const [x, y, rx, r2, g] of [[0.27, 0.185, 0.05, 0.04, 0.5], [0.285, 0.29, 0.042, 0.06, 0], [0.29, 0.43, 0.042, 0.065, 0], [0.275, 0.57, 0.045, 0.065, -0.15], [0.215, 0.69, 0.05, 0.05, -0.6]]) { c.beginPath(); c.ellipse(X(sg * x), Y(y), U * rx, U * r2, sg * g, 0, 7); c.fill(); }
    // (el cuello, que sale del hombro y se vuelve hacia fuera, la cabeza, el pico y el penacho)
    c.strokeStyle = B; c.lineWidth = U * 0.062; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(sg * 0.21), Y(0.2)); c.quadraticCurveTo(X(sg * 0.1), Y(0.13), X(sg * 0.17), Y(0.085)); c.stroke();
    c.beginPath(); c.ellipse(X(sg * 0.19), Y(0.075), U * 0.05, U * 0.04, 0, 0, 7); c.fill();
    P([[sg * 0.215, 0.04], [sg * 0.315, 0.085], [sg * 0.265, 0.1], [sg * 0.275, 0.135], [sg * 0.205, 0.11]]); c.fill();
    P([[sg * 0.15, 0.05], [sg * 0.095, 0.03], [sg * 0.13, 0.1]]); c.fill();
    // (las colas del lazo, abiertas, y su lazada)
    P([[sg * 0.005, 0.8], [sg * 0.05, 0.795], [sg * 0.115, 0.88], [sg * 0.055, 0.893]]); c.fill();
    c.beginPath(); c.ellipse(X(sg * 0.075), Y(0.8), U * 0.055, U * 0.022, sg * 0.35, 0, 7); c.fill();
  }
  c.beginPath(); c.arc(X(0), Y(0.812), U * 0.027, 0, 7); c.fill();
  // (los recortes entre rollo y rollo, que dejan ver la pared, y el ojo de cada águila)
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
  for (const sg of [-1, 1]) { for (const [x, y, r] of [[0.325, 0.36, 0.016], [0.325, 0.5, 0.016]]) { c.beginPath(); c.arc(X(sg * x), Y(y), U * r, 0, 7); c.fill(); }
    c.beginPath(); c.arc(X(sg * 0.2), Y(0.07), U * 0.009, 0, 7); c.fill(); }
  c.restore();
  // --- el escudo: su perfil oscuro, el filete blanco con la leyenda (de lejos, unos trazos) y el campo azul
  esc(0.2135, 0.171, 0.773); c.fillStyle = N; c.fill(); esc(0.203, 0.18, 0.762); c.fillStyle = B; c.fill();
  c.save(); c.strokeStyle = N; c.lineWidth = U * 0.02; c.setLineDash([U * 0.013, U * 0.009]); esc(0.185, 0.197, 0.744); c.stroke(); c.restore();
  c.fillStyle = N; c.fillRect(X(-0.203), Y(0.18), U * 0.036, U * 0.036); c.fillRect(X(0.167), Y(0.18), U * 0.036, U * 0.036);
  esc(0.166, 0.216, 0.724); c.fillStyle = '#3d8fde'; c.fill(); c.save(); esc(0.166, 0.216, 0.724); c.clip();
  // (las peñas grises, con sus caras claras y sus sombras)
  c.fillStyle = '#b3b6ba'; P([[-0.18, 0.76], [-0.18, 0.635], [-0.105, 0.585], [-0.055, 0.605], [0.005, 0.505], [0.055, 0.575], [0.1, 0.548], [0.18, 0.645], [0.18, 0.76]]); c.fill();
  c.fillStyle = '#d9dbdd'; P([[0.005, 0.505], [-0.055, 0.605], [-0.02, 0.66], [0.0, 0.6]]); c.fill(); P([[-0.105, 0.585], [-0.18, 0.635], [-0.15, 0.68], [-0.11, 0.63]]); c.fill(); P([[0.1, 0.548], [0.055, 0.575], [0.08, 0.63]]); c.fill();
  c.fillStyle = '#8f9398'; P([[0.005, 0.505], [0.055, 0.575], [0.04, 0.68], [0.01, 0.6]]); c.fill(); P([[0.1, 0.548], [0.18, 0.645], [0.13, 0.67]]); c.fill();
  // (el rey, de perfil hacia la izquierda: el busto oscuro, el brazo blanco con el cetro de oro, la barba, la cara y la corona)
  c.fillStyle = N; P([[-0.125, 0.5], [-0.07, 0.43], [0.03, 0.415], [0.075, 0.45], [0.06, 0.5]]); c.fill();
  c.fillStyle = B; P([[-0.005, 0.425], [0.15, 0.455], [0.158, 0.49], [-0.01, 0.468]]); c.fill();
  c.fillStyle = '#e6c63a'; P([[0.118, 0.47], [0.126, 0.385], [0.142, 0.385], [0.146, 0.47]]); c.fill(); for (const [x, y, rx, r2, g] of [[0.134, 0.36, 0.014, 0.028, 0], [0.108, 0.378, 0.013, 0.024, -0.7], [0.158, 0.378, 0.013, 0.024, 0.7]]) { c.beginPath(); c.ellipse(X(x), Y(y), U * rx, U * r2, g, 0, 7); c.fill(); }
  c.fillStyle = N; P([[-0.105, 0.385], [-0.005, 0.372], [0.045, 0.4], [0.06, 0.445], [-0.04, 0.47], [-0.12, 0.445]]); c.fill();
  c.fillStyle = '#eeb9a0'; P([[-0.085, 0.332], [-0.015, 0.328], [0.012, 0.36], [0.0, 0.394], [-0.06, 0.4], [-0.09, 0.386], [-0.104, 0.366], [-0.086, 0.356]]); c.fill();
  c.fillStyle = '#e06a26'; P([[-0.07, 0.345], [-0.078, 0.268], [-0.045, 0.292], [-0.02, 0.248], [0.012, 0.288], [0.05, 0.25], [0.068, 0.296], [0.1, 0.28], [0.092, 0.352], [0.03, 0.365]]); c.fill();
  c.fillStyle = '#c93a26'; P([[-0.07, 0.345], [-0.072, 0.322], [0.03, 0.338], [0.094, 0.327], [0.092, 0.352], [0.03, 0.365]]); c.fill();
  c.fillStyle = '#f2d24a'; for (const [x, y] of [[-0.078, 0.266], [-0.02, 0.246], [0.05, 0.248], [0.1, 0.278], [-0.03, 0.335], [0.03, 0.348], [0.07, 0.338]]) { c.beginPath(); c.arc(X(x), Y(y), U * 0.0085, 0, 7); c.fill(); }
  c.restore();
  c.restore();
}

/** ZIORDIA: el emblema del Ayuntamiento, de dos tintas, como en su pared (tan ancho como alto: en la foto se ve estrecho por
 *  la perspectiva). El cuerpo negro, de dos hombros en arco apuntado, con el borde de abajo en tres picos; en medio, la
 *  horquilla blanca, más alta que el cuerpo: el brazo izquierdo, rematado en un travesaño, y el derecho, más corto, en una
 *  cabeza negra de pico; y a cada lado, dos habas blancas: la de arriba lisa y la de abajo, mayor, con su mancha. */
export function emblemaZiordia(c, cx, top, h, tinta = '#161616', claro = '#eceae4') {
  const W = h * 1.02, X = (u) => cx + u * W, Y = (v) => top + v * h, P = (pts) => camino(c, pts.map(([x, y]) => [X(x), Y(y)])); c.save();
  // (el cuerpo: sube por la izquierda, los dos hombros con su hondonada en la horquilla, baja por la derecha y los tres picos)
  c.fillStyle = tinta; c.beginPath(); c.moveTo(X(-0.5), Y(0.93)); c.lineTo(X(-0.5), Y(0.37));
  c.quadraticCurveTo(X(-0.5), Y(0.27), X(-0.41), Y(0.21)); c.quadraticCurveTo(X(-0.3), Y(0.3), X(-0.17), Y(0.36)); c.lineTo(X(0.17), Y(0.36));
  c.quadraticCurveTo(X(0.3), Y(0.3), X(0.41), Y(0.21)); c.quadraticCurveTo(X(0.5), Y(0.27), X(0.5), Y(0.37)); c.lineTo(X(0.5), Y(0.93));
  for (const [x, y] of [[0.17, 0.925], [0.11, 0.965], [0.055, 0.935], [0, 1], [-0.055, 0.935], [-0.11, 0.965], [-0.17, 0.925]]) c.lineTo(X(x), Y(y)); c.closePath(); c.fill();
  // (la horquilla: el tronco, que se ensancha hacia abajo, y los dos brazos)
  c.fillStyle = claro; P([[-0.1, 0.33], [0.1, 0.33], [0.17, 0.585], [-0.17, 0.585]]); c.fill();
  c.strokeStyle = claro; c.lineCap = 'butt'; c.lineJoin = 'round'; c.lineWidth = W * 0.13;
  c.beginPath(); c.moveTo(X(-0.335), Y(0.035)); c.quadraticCurveTo(X(-0.17), Y(0.14), X(-0.045), Y(0.37)); c.stroke();
  c.beginPath(); c.moveTo(X(0.3), Y(0.115)); c.quadraticCurveTo(X(0.15), Y(0.18), X(0.045), Y(0.37)); c.stroke();
  P([[-0.5, 0.045], [-0.4, 0.0], [-0.25, 0.0], [-0.27, 0.075], [-0.39, 0.06]]); c.fill();   // (el remate del brazo izquierdo, en punta hacia fuera)
  c.fillStyle = tinta; P([[0.2, 0.065], [0.33, 0.04], [0.5, 0.1], [0.4, 0.118], [0.37, 0.165], [0.24, 0.15]]); c.fill();   // (la cabeza negra del derecho, con su pico)
  // (las cuatro habas)
  for (const sg of [-1, 1]) {
    c.fillStyle = claro; c.beginPath(); c.ellipse(X(sg * 0.325), Y(0.47), W * 0.095, h * 0.078, sg * -0.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(X(sg * 0.285), Y(0.715), W * 0.125, h * 0.105, sg * -0.6, 0, 7); c.fill();
    c.fillStyle = tinta; c.beginPath(); c.ellipse(X(sg * 0.4), Y(0.765), W * 0.07, h * 0.05, sg * -0.6, 0, 7); c.fill();   // (el entrante, que le da forma de haba)
    c.beginPath(); c.ellipse(X(sg * 0.275), Y(0.72), W * 0.03, h * 0.04, sg * -0.6, 0, 7); c.fill();   // (y su mancha)
  }
  c.restore();
}

/** CABANILLAS: el escudo de la pared. Cuartelado: las cadenas de Navarra en campo rojo; la cruz patada blanca en campo azul
 *  claro; el león rampante de oro en campo rojo; y otra vez las cadenas; en medio, un óvalo pequeño. Arriba, el yelmo
 *  blanco de perfil, con sus plumas azul, roja y amarilla. */
export function escudoCabanillas(c, cx, top, h) {
  const yH = h * 0.3, w = h * 0.5, y0 = top + yH, hh = h - yH, rojo = '#d9442e', azul = '#74b8ea'; c.save();
  formaEsp(c, cx, y0, w, hh); c.save(); c.clip();
  c.fillStyle = rojo; c.fillRect(cx - w / 2, y0, w, hh); c.fillStyle = azul; c.fillRect(cx, y0, w / 2, hh * 0.48);
  cadenas(c, cx - w / 2, y0, w / 2, hh * 0.48); cruzPatada(c, cx + w / 4, y0 + hh * 0.24, w * 0.34); leon(c, cx - w / 4 + w * 0.02, y0 + hh * 0.72, w * 0.5); cadenas(c, cx, y0 + hh * 0.48, w / 2, hh * 0.46);
  c.restore();
  c.strokeStyle = '#f4efe2'; c.lineWidth = Math.max(1.2, h * 0.008); c.beginPath(); c.moveTo(cx, y0); c.lineTo(cx, y0 + hh); c.moveTo(cx - w / 2, y0 + hh * 0.48); c.lineTo(cx + w / 2, y0 + hh * 0.48); c.stroke(); formaEsp(c, cx, y0, w, hh); c.stroke();
  c.fillStyle = '#bfe0c4'; c.beginPath(); c.ellipse(cx, y0 + hh * 0.48, w * 0.045, w * 0.07, 0, 0, 7); c.fill();
  // (el yelmo, de perfil hacia la izquierda, y sus plumas)
  for (const [col, dx, dy, r] of [['#3f7fd0', 0.02, 0.02, 0.11], ['#e2542e', 0.2, 0.04, 0.1], ['#f0d870', 0.26, 0.15, 0.1]]) { c.fillStyle = col; c.beginPath(); c.ellipse(cx + dx * w, top + dy * h, w * r * 1.3, w * r, -0.4, 0, 7); c.fill(); }
  // (el yelmo blanco: la celada redonda, la visera en punta hacia la izquierda y la gola que baja hasta el escudo)
  c.fillStyle = '#fbfaf6'; c.beginPath(); c.arc(cx - w * 0.02, top + h * 0.15, w * 0.17, 0, 7); c.fill();
  camino(c, [[cx - w * 0.16, top + h * 0.12], [cx - w * 0.3, top + h * 0.17], [cx - w * 0.17, top + h * 0.2]]); c.fill();
  camino(c, [[cx - w * 0.14, top + h * 0.2], [cx - w * 0.22, y0 + hh * 0.03], [cx + w * 0.24, y0 + hh * 0.03], [cx + w * 0.13, top + h * 0.2]]); c.fill();
  c.restore();
}

/** PETILLA DE ARAGÓN: las armas de Aragón con su corona, como en su pared. Cuartelado: el árbol de Sobrarbe con la cruz roja,
 *  en oro; la cruz blanca de Íñigo Arista, en azul; la cruz de San Jorge con las cuatro cabezas, en blanco; y los cuatro
 *  palos rojos en oro. */
export function escudoPetilla(c, cx, top, h) {
  const hc = h * 0.3, w = h * 0.615, y0 = top + hc, hh = h - hc, oro = '#f0c838', rojo = '#d8342c'; c.save();
  formaEsp(c, cx, y0, w, hh); c.save(); c.clip();
  c.fillStyle = oro; c.fillRect(cx - w / 2, y0, w, hh); c.fillStyle = '#5aa0e0'; c.fillRect(cx, y0, w / 2, hh * 0.48); c.fillStyle = '#f6f4ee'; c.fillRect(cx - w / 2, y0 + hh * 0.48, w / 2, hh * 0.52);
  // 1: el árbol y su cruz
  c.fillStyle = '#6a4a2a'; c.fillRect(cx - w * 0.265, y0 + hh * 0.26, w * 0.03, hh * 0.18); c.fillStyle = '#2e8a4a'; c.beginPath(); c.ellipse(cx - w / 4, y0 + hh * 0.24, w * 0.15, hh * 0.1, 0, 0, 7); c.fill();
  c.fillStyle = rojo; c.fillRect(cx - w * 0.262, y0 + hh * 0.04, w * 0.024, hh * 0.1); c.fillRect(cx - w * 0.3, y0 + hh * 0.07, w * 0.1, hh * 0.028);
  // 2: la cruz blanca, arriba a la izquierda del cuartel
  cruzPatada(c, cx + w * 0.16, y0 + hh * 0.14, w * 0.2, '#f6f4ee');
  // 3: la cruz de San Jorge y las cuatro cabezas
  c.fillStyle = rojo; c.fillRect(cx - w * 0.27, y0 + hh * 0.48, w * 0.04, hh * 0.52); c.fillRect(cx - w / 2, y0 + hh * 0.66, w / 2, hh * 0.05);
  c.fillStyle = '#2a2420'; for (const [dx, dy] of [[-0.38, 0.58], [-0.13, 0.58], [-0.38, 0.8], [-0.14, 0.8]]) { c.beginPath(); c.arc(cx + dx * w, y0 + hh * dy, w * 0.045, 0, 7); c.fill(); }
  // 4: los palos
  c.fillStyle = rojo; for (let i = 0; i < 4; i++) c.fillRect(cx + w * (0.035 + i * 0.118), y0 + hh * 0.48, w * 0.058, hh * 0.52);
  c.restore();
  c.strokeStyle = '#3a3226'; c.lineWidth = Math.max(1, h * 0.007); c.beginPath(); c.moveTo(cx, y0); c.lineTo(cx, y0 + hh); c.moveTo(cx - w / 2, y0 + hh * 0.48); c.lineTo(cx + w / 2, y0 + hh * 0.48); c.stroke(); formaEsp(c, cx, y0, w, hh); c.stroke();
  // (en medio, el escusón rosado del pueblo)
  c.fillStyle = '#f2a8b2'; c.strokeStyle = '#d07c8c'; c.lineWidth = Math.max(0.8, h * 0.006); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; c.beginPath(); c.arc(cx - w * 0.04 + Math.cos(a) * w * 0.105, y0 + hh * 0.45 + Math.sin(a) * w * 0.105, w * 0.1, 0, 7); c.fill(); } c.beginPath(); c.arc(cx - w * 0.04, y0 + hh * 0.45, w * 0.12, 0, 7); c.fill(); c.beginPath(); c.arc(cx - w * 0.04, y0 + hh * 0.45, w * 0.07, 0, 7); c.stroke();
  corona(c, cx, top, h * 0.82, hc * 1.04);
  c.restore();
}

/** MIRAFUENTES: el escudo pintado en lo alto del frontis. De perfil fino gris, en crema, con tres rosas: dos arriba y una
 *  abajo. */
export function escudoMirafuentes(c, cx, top, h) {
  const w = h * 0.8; c.save();
  formaEsp(c, cx, top, w, h); c.fillStyle = '#efede4'; c.fill(); c.strokeStyle = '#9a9890'; c.lineWidth = Math.max(1, h * 0.014); c.stroke();
  for (const [dx, dy] of [[-0.2, 0.3], [0.2, 0.26], [0, 0.66]]) { const x = cx + dx * w, y = top + dy * h, r = w * 0.13;
    c.fillStyle = '#e2a6b0'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, 7); c.fill(); }
    c.fillStyle = '#c98592'; c.beginPath(); c.arc(x, y, r * 0.4, 0, 7); c.fill(); c.fillStyle = '#eadfc8'; c.beginPath(); c.arc(x, y, r * 0.15, 0, 7); c.fill(); }
  c.restore();
}
export const ESCUDOS_FOTO = { isaba: selloIsaba, ziordia: emblemaZiordia, cabanillas: escudoCabanillas, petilla: escudoPetilla, mirafuentes: escudoMirafuentes };
