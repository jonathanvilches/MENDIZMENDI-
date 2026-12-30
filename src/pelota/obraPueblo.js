// LO QUE SOLO TIENE EL FRONTÓN DE TU PUEBLO (data/miFronton.js; 29 dic 2026, el autor: «ir mejorando poco a poco el frontón… el suelo, la contracancha, las gradas, los vestuarios, la
// calefacción»). La cancha la monta la misma pieza que todas (court.js, con opts.obra); aquí, las piezas que no lleva ningún otro: el suelo agrietado y la contracancha de tierra de cuando
// lo encuentras, los vestuarios y la calefacción. Pocas mallas, juntas por material, y nada que se mueva.
import { canvasTex, boxesGeo, ASIENTO, LETRAS } from './court.js';
import { PantallaTele } from './pantallaTele.js';
import { QUALITY } from '../util/quality.js';
import { COURT } from './rules.js';

const azar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** El suelo viejo, sobre el lienzo de la cancha: grietas que serpentean y se abren en dos, remiendos de mortero y la hierba que sale por ellas. X, Z: de metros a píxeles */
export function sueloAgrietado(c, { X, Z, x0, x1, z1, k = 1, semilla = 5 }) {
  const r = azar(semilla * 131 + 7), px = X(1) - X(0), pz = Z(1) - Z(0), matas = [];
  for (let i = 0; i < 7 * k; i++) {   // (los remiendos)
    const x = x0 + 0.6 + r() * (x1 - x0 - 2.4), z = 1 + r() * (z1 - 3), w = 0.5 + r() * 1.3, d = 0.4 + r() * 1.5, claro = r() < 0.6;
    c.fillStyle = claro ? 'rgba(196,190,176,.30)' : 'rgba(52,47,41,.26)'; c.beginPath();
    for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2, q = 0.8 + r() * 0.3; c.lineTo(X(x + Math.cos(a) * w / 2 * q), Z(z + Math.sin(a) * d / 2 * q)); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,26,22,.28)'; c.lineWidth = 1.2; c.stroke();
  }
  const grieta = (x, z, a, largo, grueso) => {
    const pts = [[x, z]]; let n = Math.ceil(largo / 0.3); while (n-- > 0 && x > x0 && x < x1 && z > 0.2 && z < z1 - 0.2) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 0.3; z += Math.sin(a) * 0.3; pts.push([x, z]); if (r() < 0.09 && grueso > 1.4) grieta(x, z, a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6), largo * 0.4, grueso * 0.65); if (r() < 0.16) matas.push([x, z]); }
    for (const [dx, tinta, g] of [[0.9, 'rgba(255,248,236,.17)', grueso * 0.8], [0, 'rgba(24,19,15,.72)', grueso]]) { c.strokeStyle = tinta; c.lineWidth = g; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a1, b1], j) => (j ? c.lineTo(X(a1) + dx, Z(b1) + dx) : c.moveTo(X(a1) + dx, Z(b1) + dx))); c.stroke(); }
  };
  for (let i = 0; i < 11 * k; i++) grieta(x0 + 0.3 + r() * (x1 - x0 - 0.6), 0.6 + r() * (z1 - 1.2), r() * Math.PI * 2, 3 + r() * 6, 1.3 + r() * 1.3);
  for (let z = 0.4; z < z1; z += 0.35 + r() * 0.9) matas.push([x1 - r() * 0.12, z]);   // (y en la junta con la contracancha)
  hierba(c, matas, r, X, Z, px, pz);
}
function hierba(c, matas, r, X, Z, px, pz) {
  for (const [x, z] of matas) for (let j = 0; j < 7; j++) { c.fillStyle = ['rgba(92,112,54,.75)', 'rgba(118,128,66,.7)', 'rgba(70,92,44,.75)'][(r() * 3) | 0]; const w = (0.02 + r() * 0.05) * px, h = (0.03 + r() * 0.08) * pz; c.fillRect(X(x + (r() - 0.5) * 0.16), Z(z + (r() - 0.5) * 0.2), Math.max(1, w), Math.max(1, h)); }
}
/** La contracancha de tierra: pisada, con sus piedrecillas, y la hierba por el borde de fuera */
export function tierra(c, { X, Z, x0, x1, z1, semilla = 5 }) {
  const r = azar(semilla * 57 + 3), px = X(1) - X(0), pz = Z(1) - Z(0);
  for (let i = 0; i < 90; i++) { const x = X(x0 + r() * (x1 - x0)), z = Z(r() * z1), q = (0.25 + r() * 0.9) * px, claro = r() < 0.5, g = c.createRadialGradient(x, z, 0, x, z, q); g.addColorStop(0, claro ? 'rgba(206,184,140,.20)' : 'rgba(58,44,26,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.max(X(x0), x - q), z - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(222,208,178,.55)' : 'rgba(60,48,34,.5)'; const s = 1 + r() * 1.6; c.fillRect(X(x0 + 0.04 + r() * (x1 - x0 - 0.08)), Z(r() * z1), s, s); }
  const matas = []; for (let z = 0; z < z1; z += 0.10) matas.push([x1 - 0.05 - r() * r() * 0.9, z]); hierba(c, matas, r, X, Z, px, pz);
}
const chapaPuerta = (T, M, texto, alto = 2.15, ancho = 1.0) => new T.Mesh(new T.PlaneGeometry(ancho, alto + 0.5), M({ roughness: 0.6, metalness: 0.1, map: canvasTex(T, 256, 640, (c, w, h) => {
  const y0 = h * 0.5 / (alto + 0.5);   // (arriba, el rótulo; debajo, la puerta de chapa)
  c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#24465c'; c.fillRect(6, 8, w - 12, y0 - 20); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const L = [].concat(texto); L.forEach((t, i) => { let px = i ? 26 : 32; do { c.font = `${i ? 600 : 700} ${px}px "PL Texto", "Helvetica Neue", Arial, sans-serif`; px--; } while (c.measureText(t).width > w - 30 && px > 12); c.fillText(t, w / 2, 8 + (y0 - 20) * (i + 0.5) / L.length); });
  c.fillStyle = '#3d4a52'; c.fillRect(0, y0, w, h - y0); c.fillStyle = '#5d6c76'; c.fillRect(12, y0 + 12, w - 24, h - y0 - 12); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(30, y0 + 36, w - 60, (h - y0) * 0.36); c.fillRect(30, y0 + (h - y0) * 0.54, w - 60, (h - y0) * 0.36);
  c.fillStyle = '#d5d9dc'; c.fillRect(w - 46, y0 + (h - y0) * 0.46, 26, 8); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, h - 14, w, 14); }) }));
const PUERTAS = (nivel) => [['VESTUARIO 1', '1. ALDAGELA'], ['VESTUARIO 2', '2. ALDAGELA'], ...(nivel > 1 ? [['MASAJE', 'MASAJEA']] : []), ...(nivel > 2 ? [['GIMNASIO', 'GIMNASIOA'], ['PRENSA', 'PRENTSA']] : [])];
/** Los vestuarios, en su caseta junto al frontis: revocada, con tejado a un agua del color del pueblo, sus puertas y sus ventanucos altos. Devuelve su huella */
export function casetaVestuarios(court, T, M, { x0, nivel, teja = '#a4553c' }) {
  const g = court.group, n = PUERTAS(nivel).length, w = 0.7 + n * 2.5, d = 4, H = 2.9, zf = -1.7, cx = x0 + w / 2, cz = zf - d / 2, muro = [], piedra = [], vano = [];
  muro.push({ w, h: H, d, x: cx, y: H / 2, z: cz }); piedra.push({ w: w + 0.08, h: 0.55, d: d + 0.08, x: cx, y: 0.275, z: cz });
  for (let i = 0; i < n; i++) vano.push({ w: 0.7, h: 0.42, d: 0.06, x: x0 + 2.35 + i * 2.5, y: 2.25, z: zf + 0.01 });
  const ang = Math.atan2(0.9, d + 0.9), lu = Math.hypot(0.9, d + 0.9);
  const mt = new T.Mesh(new T.BoxGeometry(w + 0.7, 0.14, lu), M({ roughness: 0.85, map: canvasTex(T, 256, 256, (c, a, b) => { c.fillStyle = teja; c.fillRect(0, 0, a, b); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const q = ((i * 7 + j * 13) % 5 - 2) * 0.05; c.fillStyle = q > 0 ? `rgba(255,236,210,${q})` : `rgba(30,10,4,${-q})`; c.fillRect(i * a / 8, j * b / 8, a / 8, b / 8); c.fillStyle = 'rgba(30,12,6,.34)'; c.fillRect(i * a / 8, j * b / 8, 3, b / 8); c.fillRect(i * a / 8, (j + 1) * b / 8 - 4, a / 8, 4); } }, [Math.round(w / 1.6), 3]) }));
  mt.rotation.x = ang; mt.position.set(cx, H + 0.52, cz + 0.05); mt.castShadow = true; mt.name = 'vestuarios-tejado'; g.add(mt);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(d, 0); sh.lineTo(d, 0.72); sh.closePath(); const cu = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); cu.rotateY(Math.PI / 2); cu.translate(x0, H, zf);   // (la cuña de debajo del tejado)
  const mr = M({ color: '#e7dfcd', roughness: 0.94 }), cuna = new T.Mesh(cu, mr); cuna.castShadow = true; cuna.name = 'vestuarios-cuna'; g.add(cuna);
  const revoco = new T.Mesh(boxesGeo(T, muro), mr); revoco.castShadow = revoco.receiveShadow = true; revoco.name = 'vestuarios'; g.add(revoco);
  const zoc = new T.Mesh(boxesGeo(T, piedra), M({ color: '#9b9284', roughness: 0.95 })); zoc.receiveShadow = true; zoc.name = 'vestuarios-zocalo'; g.add(zoc);
  const cr = new T.Mesh(boxesGeo(T, vano), M({ color: '#2f3d46', roughness: 0.25, metalness: 0.2 })); cr.name = 'vestuarios-ventanas'; g.add(cr);
  PUERTAS(nivel).forEach((t, i) => { const p = chapaPuerta(T, M, t); p.position.set(x0 + 1.05 + i * 2.5, 2.65 / 2, zf + 0.055); p.receiveShadow = true; p.name = 'vestuarios-puerta'; g.add(p); });
  return { x: cx, z: cz, w: w + 0.3, d: d + 0.3 };
}
/** Y a cubierto, sus puertas en la pared de delante, junto a la de salida */
export function puertasVestuarios(court, T, M, { x0, z, nivel }) { PUERTAS(nivel).forEach((t, i) => { const p = chapaPuerta(T, M, t); p.position.set(x0 + i * 1.2, 2.65 / 2, z); p.name = 'vestuarios-puerta'; court.group.add(p); }); }
/** La calefacción de un frontón cerrado: 1, estufas de infrarrojos en la pared, encima de la última fila; 2, paneles radiantes colgados del techo, entre las luces, que secan la pared y el suelo;
 *  3, el aire limpio y templado de los pabellones grandes: dos conductos redondos a lo largo, con sus aros y sus rejillas */
export function calefaccion(court, T, M, { nivel, W, xr, H, z0, z1, alto }) {
  const g = court.group, caja = [], tubo = [], hilo = [];
  if (nivel === 3) {
    const R = 0.5, lz = z1 - z0 + 1, xs = [W / 2 + 1.4, xr - 5], y = H - 2.1, m4 = new T.Matrix4(), aros = Math.floor(lz / 1.5), chapa = M({ color: '#c6ccd1', roughness: 0.42, metalness: 0.45, emissive: '#c6ccd1', emissiveIntensity: 0.12 });
    const pon = (geo, mat, n, donde, nm) => { const I = new T.InstancedMesh(geo.rotateX(Math.PI / 2), mat, n); for (let i = 0; i < n; i++) I.setMatrixAt(i, m4.makeTranslation(...donde(i))); I.name = nm; g.add(I); };
    pon(new T.CylinderGeometry(R, R, lz, 18, 1), chapa, 2, (i) => [xs[i], y, (z0 + z1) / 2], 'conductos'); pon(new T.CylinderGeometry(R + 0.035, R + 0.035, 0.09, 18, 1), chapa, aros * 2, (i) => [xs[i % 2], y, z0 + 0.4 + (i >> 1) * 1.5], 'conductos-aros');
    for (const x of xs) for (let z = z0 + 2; z < z1; z += 4.5) { hilo.push({ w: 0.03, h: 1.6, d: 0.03, x, y: H - 0.8, z }); caja.push({ w: 0.6, h: 0.05, d: 1.1, x, y: y - R - 0.01, z: z + 1.5 }); }
    const rej = new T.Mesh(boxesGeo(T, caja), M({ color: '#3a3f45', roughness: 0.6, metalness: 0.3 })); rej.name = 'conductos-rejillas'; g.add(rej); const col = new T.Mesh(boxesGeo(T, hilo), M({ color: '#7d8288', roughness: 0.5, metalness: 0.5 })); col.name = 'conductos-cuelgues'; g.add(col); return;
  }
  if (nivel === 1) { const n = 4, y = Math.min(H - 1.4, alto + 2.5);
    for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; caja.push({ w: 0.34, h: 0.12, d: 3.4, x: xr - 0.42, y: y + 0.12, z, rz: 0.5 }, { w: 0.4, h: 0.05, d: 0.05, x: xr - 0.2, y: y + 0.22, z }); tubo.push({ w: 0.07, h: 0.07, d: 3.1, x: xr - 0.47, y: y + 0.02, z }); }
    const t = new T.Mesh(boxesGeo(T, tubo), new T.MeshBasicMaterial({ color: '#ff9348', toneMapped: false })); court.materials.push(t.material); t.name = 'estufas-tubo'; g.add(t); }
  else for (const x of [-W / 4, W / 4]) for (let z = 4.8; z < z1; z += 4) { caja.push({ w: 1.15, h: 0.06, d: 2.5, x, y: H - 1.45, z }); for (const a of [-0.45, 0.45]) for (const b of [-1, 1]) hilo.push({ w: 0.015, h: 1.4, d: 0.015, x: x + a, y: H - 0.75, z: z + b }); for (const a of [-0.36, -0.12, 0.12, 0.36]) tubo.push({ w: 0.05, h: 0.02, d: 2.4, x: x + a, y: H - 1.49, z }); }
  const m = new T.Mesh(boxesGeo(T, caja), nivel === 1 ? M({ color: '#b9bec3', roughness: 0.35, metalness: 0.6 }) : M({ color: '#f1efe9', roughness: 0.6, emissive: '#f1efe9', emissiveIntensity: 0.25 })); m.name = 'calefaccion'; g.add(m);
  if (hilo.length) { const h = new T.Mesh(boxesGeo(T, hilo), M({ color: '#7d8288', roughness: 0.5, metalness: 0.5 })); h.name = 'calefaccion-cables'; g.add(h); const t = new T.Mesh(boxesGeo(T, tubo), M({ color: '#cfd3d6', roughness: 0.4, metalness: 0.4, emissive: '#cfd3d6', emissiveIntensity: 0.2 })); t.name = 'calefaccion-tubos'; g.add(t); }
}

// EL GRAN PABELLÓN (30 dic 2026; el autor: «puedes tener un frontón totalmente cerrado del todo… con más gradas… hacer un frontón mucho más grande para que el jugador quiera seguir jugando y ganando
// torneos para tener el mejor frontón del mundo»). Desde el tercer techo, la nave es otra: de 16 o 20 metros de alto, con costillas de madera y lucernarios, y dentro lo que se le vaya poniendo. La
// grada larga, la del fondo, el rebote de cristal, la banda de encima y la cortina son las piezas de los frontones grandes (court.js, buildHall y miticoSala); esto les dice cuáles y de qué color.
/** Las paredes de lo alto de la nave: oscuras, para que se vea la pelota, pero no negras */
export const ALTO_SALA = '#4a5064', FONDO_SALA = '#9098b0';   // (la del fondo mira hacia el frontis y casi no le llega la luz: con su mismo color se veía negra)
/** Lo que lleva la sala de tu gran pabellón, como la ficha de los grandes (data/frontonesMiticos.js, sala). OB: la obra (game/miFronton.js, fichaMiFronton); th: el aspecto, que se repinta */
export function salaMia(OB, th, nombre) {
  const S = { alto: OB.alto, filas: OB.filas || 3, fondo: 0.8, subida: 0.45, gradaColor: '#8d9097', gradaCanto: '#d9dade', gradaPasillo: '#70747b' };
  if (OB.filas > 17) S.salto = { fila: 14, alto: 1.8, barandilla: '#aab0b6' };
  if (OB.banda) S.banda = { desde: 10, alto: 2.8, get color() { return th.banda; }, arriba: ALTO_SALA, fuera: ALTO_SALA, rayas: [], izq: OB.banda > 1 && nombre ? [{ t: nombre.toLocaleUpperCase(), z: 17.5, y: 1.45, alto: Math.min(1.9, 26 / nombre.length), fuente: 'palo', color: '#f6f3ea', aire: 0.06 }] : null };
  if (OB.cortina) S.cortina = { get color() { return th.cortina; }, desde: 2.75, hasta: 10, x: 4.75, ancho: 1.9 };   // (en la pared del frontis, colgada de su barra a la derecha del marcador, que se queda donde siempre: junto a la raya)
  if (OB.fondo) { S.rebote = OB.fondo === 2 ? { alto: 8.5, cristal: true } : { alto: 5.4, get color() { return th.wall; } };
    S.gradaFondo = { desde: OB.fondo === 2 ? 0.6 : 5.4, filas: OB.fondo === 2 ? 16 : 8, fondo: 0.85, subida: 0.6, get color() { return th.seat; }, frente: '#e4e5e7', pared: FONDO_SALA, sinRed: OB.fondo === 2, sinTecho: true }; }
  return S;
}
/** El techo, también por encima de la grada del fondo: costillas de madera laminada de lado a lado, las tablas del color que se elija y los lucernarios que lo recorren —uno en el de 16 metros, dos en el de 20—, siempre sobre la grada:
 *  encima de la cancha, el sol le daría en los ojos al que juega. Cinco mallas */
export function techoCostillas(court, T, M, { th, xl, xr, xs, H, za, zb: zb0, z0 }) {
  const GF = court.mitico.gradaFondo, zb = zb0 + (GF ? GF.filas * GF.fondo + 0.3 : 0), z1 = zb + 0.3, g = court.group, span = xr - xl, gran = court.obra.alto > 16, R = gran ? 4.2 : 3.2, N = 20, curva = (k) => [xl + span * k, H + R * Math.sin(Math.PI * k)], luces = (gran ? [[0.14, 0.27], [0.6, 0.73]] : [[0.34, 0.66]]).map(L => L.map(k => (xs + (xr - xs) * k - xl) / span));
  const cinta = (k0, k1, dy, n) => { const pos = [], uv = [];
    for (let i = 0; i < n; i++) { const a = k0 + (k1 - k0) * i / n, b = k0 + (k1 - k0) * (i + 1) / n, [x0, y0] = curva(a), [x1, y1] = curva(b);
      pos.push(x0, y0 + dy, z0, x1, y1 + dy, z0, x1, y1 + dy, z1, x0, y0 + dy, z0, x1, y1 + dy, z1, x0, y0 + dy, z1); uv.push(a, 0, b, 0, b, 1, a, 0, b, 1, a, 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.computeVertexNormals(); return G; };
  const tablas = canvasTex(T, 512, 512, (c, w, h) => { const n = 20, ph = w / n, v = [1, 3, 5].map(i => parseInt(th.techo.slice(i, i + 2), 16));   // (cada tabla, de su tono, a lo largo de la nave)
    for (let i = 0; i < n; i++) { const k = 0.9 + ((i * 29) % 9) / 45; c.fillStyle = `rgb(${v.map(x => Math.min(255, Math.round(x * k))).join(',')})`; c.fillRect(i * ph, 0, ph + 1, h); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(i * ph, 0, 1.6, h); } }, [span / 5, 5]);
  const pon = (geo, mat, nm) => { const m = new T.Mesh(geo, mat); m.name = nm; g.add(m); return m; };
  pon(cinta(0, 1, 0, N), M({ map: tablas, side: T.DoubleSide, roughness: 0.8, emissive: '#ffffff', emissiveMap: tablas, emissiveIntensity: 0.3 }), 'techo-costillas');   // (mira hacia abajo: con algo de luz propia, como las bóvedas)
  { const L = luces.map(([a, b]) => cinta(a, b, -0.07, 3)), pos = L.flatMap(G => [...G.attributes.position.array]), uv = L.flatMap(G => [...G.attributes.uv.array]), G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.computeVertexNormals();
    pon(G, M({ color: '#eef4fa', emissive: '#e6eefa', emissiveIntensity: 0.85, roughness: 0.35, side: T.DoubleSide }), 'lucernario'); }
  const mad = [], paso = gran ? 4.4 : 4.9, n = Math.floor((zb - za - 3) / paso);
  for (let j = 0; j <= n; j++) { const z = za + 1.9 + (zb - za - 3.4) * j / n; for (let i = 0; i < N; i++) { const [x0, y0] = curva(i / N), [x1, y1] = curva((i + 1) / N); mad.push({ w: Math.hypot(x1 - x0, y1 - y0) + 0.06, h: gran ? 0.8 : 0.62, d: 0.26, x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 0.42, z, rz: Math.atan2(y1 - y0, x1 - x0) }); } }
  for (const k of [0.12, 0.42, 0.58, 0.88]) { const [x, y] = curva(k); mad.push({ w: 0.2, h: 0.3, d: zb - za, x, y: y - 0.24, z: (za + zb) / 2 }); }   // (las correas)
  pon(boxesGeo(T, mad), M({ color: '#b98850', roughness: 0.62, emissive: '#b98850', emissiveIntensity: 0.1 }), 'costillas');
  for (const [z, color] of [[za, ALTO_SALA], [zb, FONDO_SALA]]) { const pos = []; for (let i = 0; i < N; i++) { const [x0, y0] = curva(i / N), [x1, y1] = curva((i + 1) / N); pos.push(x0, H, z, x1, H, z, x1, y1, z, x0, H, z, x1, y1, z, x0, y0, z); }   // (y lo que lo cierra por delante y por detrás)
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.computeVertexNormals(); pon(G, M({ color, roughness: 0.9, side: T.DoubleSide }), z === za ? 'hastial-frontis' : 'hastial-fondo'); }
}
/** Los palcos: galerías voladas, como las de los frontones de siempre, y de una pieza de verdad: el forjado que sale de la pared, los tabiques entre palco y palco, la puerta de cada uno por detrás, sus
 *  butacas acolchadas —la segunda fila, un peldaño más arriba—, las luces de su techo y la barandilla de vidrio. La gente que hay es la del partido, sentada en ellas (court.standSpots). El primer
 *  nivel, encima de la última fila de la grada, con sitio para pasar por debajo de pie; el segundo, además, en la pared del frontis, pasada la contracancha, en dos pisos y con una sola fila */
function palcos(court, T, M, { th, nivel, XF, xs, xr, za, z0, z1, suelo, mk, tira }) {
  const forjado = [], madera = [], puertas = [], luces = [], vidrio = [], acero = [], sitios = [], HP = 2.5;
  const galeria = (lado, a, largo, y, P) => {
    const n = Math.max(1, Math.round(largo / 5.4)), m = largo / n, zF = za + 0.31, c = (L, u, v, yy, lu, lv, h) => L.push(lado ? { w: lv, h, d: lu, x: xr - v, y: yy, z: a + u } : { w: lu, h, d: lv, x: a + u, y: yy, z: zF + v });
    c(forjado, largo / 2, P / 2, y - 0.17, largo + 0.24, P, 0.34); c(forjado, largo / 2, P / 2, y + HP + 0.11, largo + 0.24, P, 0.22); c(madera, largo / 2, 0.05, y + HP / 2, largo, 0.1, HP);
    const filas = P > 2.4 ? [P - 1.02, P - 1.9] : [P - 1.02]; if (filas.length > 1) c(forjado, largo / 2, (P - 1.42) / 2 + 0.05, y + 0.1, largo - 0.12, P - 1.52, 0.2);
    for (let k = 0; k <= n; k++) c(madera, k * m, (P - 0.3) / 2, y + HP / 2, 0.12, P - 0.3, HP);
    for (let k = 0; k < n; k++) { c(puertas, (k + 0.5) * m, 0.12, y + (filas.length > 1 ? 0.2 : 0) + 1.03, 0.9, 0.06, 2.06); for (const e of [0.22, 0.5, 0.78]) c(luces, (k + e) * m, P * 0.55, y + HP - 0.015, 0.7, 0.14, 0.03);
      const N = Math.floor((m - 0.4) / 0.58); filas.forEach((v, f) => { for (let i = 0; i < N; i++) { const u = (k + 0.5) * m + (i - (N - 1) / 2) * 0.58, yy = y + f * 0.2; sitios.push(lado ? [xr - v, yy, a + u, 0] : [a + u, yy, zF + v, 0, Math.PI / 2]); } }); }
    c(vidrio, largo / 2, P - 0.06, y + 0.52, largo, 0.02, 1.0); c(acero, largo / 2, P - 0.06, y + 1.05, largo, 0.06, 0.05); for (let k = 0; k <= n * 2; k++) c(acero, k * m / 2, P - 0.06, y + 0.52, 0.045, 0.045, 1.04);
    if (lado) tira(0.06, 0.05, largo, xr - P + 0.3, y - 0.36, a + largo / 2); else tira(largo, 0.05, 0.06, a + largo / 2, y - 0.36, zF + P - 0.3); };
  galeria(true, z0 + 0.2, z1 - z0 - 0.4, suelo, 2.9);
  if (nivel > 1) { const a = XF + 7, largo = Math.max(6, xs + 14 * 0.8 - a); galeria(false, a, largo, 9.4, 1.9); galeria(false, a, largo, 12.9, 1.9); }
  mk(forjado, M({ color: '#c9c8c4', roughness: 0.85 }), 'palcos-forjado'); mk(madera, M({ color: '#a9804f', roughness: 0.7, emissive: '#a9804f', emissiveIntensity: 0.22 }), 'palcos-madera'); mk(puertas, M({ color: '#3b3f47', roughness: 0.6 }), 'palcos-puertas');
  const luz = new T.MeshBasicMaterial({ color: '#ffe6bd', toneMapped: false }); court.materials.push(luz); mk(luces, luz, 'palcos-luces').receiveShadow = false;
  mk(acero, M({ color: '#a7adb3', roughness: 0.38, metalness: 0.55 }), 'palcos-barandilla'); mk(vidrio, M({ color: '#cfe3ea', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false }), 'palcos-vidrio');
  court.butacas(T, M, sitios, ASIENTO, () => th.seat, true); for (const [x, y, z, , giro] of sitios) court.standSpots.push([x, y + ASIENTO, z, giro ? 0 : -Math.PI / 2]);
}
/** Las pantallas gigantes, de 7 por 4 metros, en lo alto de la pared izquierda: enfrente de la grada, que es quien las mira, y por encima de donde vale la pelota. Una en el centro o dos, cada una delante de media
 *  grada. Ponen la repetición (pantallaTele.js) y, si no la hay, el nombre del frontón sobre el color de su pared; el tanteo, en el marcador, donde siempre */
function pantallas(court, T, M, { th, XL, nombre, escudo }) {
  const g = court.group, w = 7.1, h = 4, carta = canvasTex(T, 1024, 576, (c, cw, ch) => {
    const v = [1, 3, 5].map(i => parseInt(th.banda.slice(i, i + 2), 16)), tono = (k) => `rgb(${v.map(x => Math.round(x * k)).join(',')})`, gr = c.createRadialGradient(cw / 2, ch * 0.42, 0, cw / 2, ch * 0.42, cw * 0.62); gr.addColorStop(0, tono(0.95)); gr.addColorStop(0.55, tono(0.5)); gr.addColorStop(1, tono(0.2)); c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    const F = LETRAS.palo; let px = 150; c.font = `${F[1]} ${px}px ${F[0]}`; px = Math.min(px, px * cw * 0.84 / Math.max(1, c.measureText(nombre).width)); c.font = `${F[1]} ${px}px ${F[0]}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f6f3ea';
    if (escudo) { escudo(c, cw / 2, 70, 240); c.fillText(nombre, cw / 2, 430); } else c.fillText(nombre, cw / 2, ch / 2); });
  carta.colorSpace = T.NoColorSpace;   // (la pantalla la enseña tal cual, sin pasarla por la luz de la sala)
  const P = court.pantallas = new PantallaTele(T, { carta, fina: QUALITY !== 'low' }), marcos = [];
  for (const z of court.obra.pantallas > 1 ? [12.5, 25.5] : [18.5]) { const m = P.malla(w, h); m.position.set(XL + 0.68, 15.4, z); m.rotation.y = Math.PI / 2; g.add(m); marcos.push({ w: 0.32, h: h + 0.24, d: w + 0.24, x: XL + 0.5, y: 15.4, z }); }
  const m = new T.Mesh(boxesGeo(T, marcos), M({ color: '#1b1d23', roughness: 0.5, metalness: 0.4 })); m.name = 'pantallas-marco'; g.add(m);
}
/** Lo de dentro que no tiene ningún otro: los palcos, las pantallas y las luces de la grada. alto: la altura de cada fila de la grada; za: la pared del frontis */
export function interiorPabellon(court, T, M, { th, W, XF, XL, xs, xr, za, zb, z0, z1, filas, alto, nombre, escudo }) {
  const g = court.group, OB = court.obra, tiras = [], mk = (list, mat, nm) => { const m = new T.Mesh(boxesGeo(T, list), mat); m.receiveShadow = true; m.name = nm; g.add(m); return m; };
  const tira = (w, h, d, x, y, z) => tiras.push({ w, h, d, x, y, z });
  // (el suelo de los pasillos de los dos extremos, entre la contracancha y la grada, y el de debajo del rebote: sin él se veía el cielo a ras de suelo)
  { const x0 = -W / 2, z2 = zb + 1, m = new T.Mesh(new T.PlaneGeometry(xr - x0, z2 - za), M({ color: '#6b6d72', roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.set((x0 + xr) / 2, -0.06, (za + z2) / 2); m.receiveShadow = true; m.name = 'suelo-pasillos'; g.add(m); }
  if (OB.palcos) palcos(court, T, M, { th, nivel: OB.palcos, XF, xs, xr, za, z0, z1, suelo: alto(filas - 1) + 2.9, mk, tira });
  if (OB.pantallas) pantallas(court, T, M, { th, XL, nombre, escudo });
  if (!OB.cintas) return;
  // (las luces de la grada, del color que se elija. Primero, las balizas: una en el canto de cada peldaño de los pasillos, las que hay que llevar donde la gente sube a oscuras. Después, además, la luz
  // indirecta: escondida debajo del forjado de los palcos y en lo alto de la pared de detrás de la última fila. Ninguna en el frontis, en la pared izquierda ni en el rebote: deslumbran al que juega)
  if (OB.cintas < 2) tiras.length = 0;
  for (const zp of [z0 + (z1 - z0) / 3, z0 + 2 * (z1 - z0) / 3]) for (let i = 1; i < filas; i++) tira(0.02, 0.03, 0.9, xs + (i - 0.5) * 0.8 - 0.012, (alto(i - 1) + alto(i)) / 2 - 0.05, zp);
  if (OB.cintas > 1) {
    if (!OB.palcos) tira(0.05, 0.06, z1 - z0, xr - 0.06, alto(filas - 1) + 2.6, (z0 + z1) / 2);
    if (OB.fondo) { const G = court.mitico.gradaFondo; tira(xr + W / 2 - 1, 0.06, 0.05, (xr - W / 2) / 2, G.desde + 0.4 + G.filas * G.subida + 2.2, zb + G.filas * G.fondo + 0.24); }
  }
  const luz = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); court.pintura?.apunta(() => luz.color.set(th.cintas)); court.materials.push(luz); mk(tiras, luz, 'tiras-de-luz').receiveShadow = false;
}
