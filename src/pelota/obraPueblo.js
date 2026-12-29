// LO QUE SOLO TIENE EL FRONTÓN DE TU PUEBLO (data/miFronton.js; 29 dic 2026, el autor: «ir mejorando poco a poco el frontón… el suelo, la contracancha, las gradas, los vestuarios, la
// calefacción»). La cancha la monta la misma pieza que todas (court.js, con opts.obra); aquí, las piezas que no lleva ningún otro: el suelo agrietado y la contracancha de tierra de cuando
// lo encuentras, los vestuarios y la calefacción. Pocas mallas, juntas por material, y nada que se mueva.
import { canvasTex, boxesGeo } from './court.js';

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
const PUERTAS = (nivel) => [['VESTUARIO 1', '1. ALDAGELA'], ['VESTUARIO 2', '2. ALDAGELA'], ...(nivel > 1 ? [['MASAJE', 'MASAJEA']] : [])];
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
/** La calefacción de un frontón cerrado: 1, estufas de infrarrojos en la pared, encima de la última fila; 2, paneles radiantes colgados del techo, entre las luces, que secan la pared y el suelo */
export function calefaccion(court, T, M, { nivel, W, xr, H, z0, z1, alto }) {
  const g = court.group, caja = [], tubo = [], hilo = [];
  if (nivel === 1) { const n = 4, y = Math.min(H - 1.4, alto + 2.5);
    for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; caja.push({ w: 0.34, h: 0.12, d: 3.4, x: xr - 0.42, y: y + 0.12, z, rz: 0.5 }, { w: 0.4, h: 0.05, d: 0.05, x: xr - 0.2, y: y + 0.22, z }); tubo.push({ w: 0.07, h: 0.07, d: 3.1, x: xr - 0.47, y: y + 0.02, z }); }
    const t = new T.Mesh(boxesGeo(T, tubo), new T.MeshBasicMaterial({ color: '#ff9348', toneMapped: false })); court.materials.push(t.material); t.name = 'estufas-tubo'; g.add(t); }
  else for (const x of [-W / 4, W / 4]) for (let z = 4.8; z < z1; z += 4) { caja.push({ w: 1.15, h: 0.06, d: 2.5, x, y: H - 1.45, z }); for (const a of [-0.45, 0.45]) for (const b of [-1, 1]) hilo.push({ w: 0.015, h: 1.4, d: 0.015, x: x + a, y: H - 0.75, z: z + b }); for (const a of [-0.36, -0.12, 0.12, 0.36]) tubo.push({ w: 0.05, h: 0.02, d: 2.4, x: x + a, y: H - 1.49, z }); }
  const m = new T.Mesh(boxesGeo(T, caja), nivel === 1 ? M({ color: '#b9bec3', roughness: 0.35, metalness: 0.6 }) : M({ color: '#f1efe9', roughness: 0.6, emissive: '#f1efe9', emissiveIntensity: 0.25 })); m.name = 'calefaccion'; g.add(m);
  if (hilo.length) { const h = new T.Mesh(boxesGeo(T, hilo), M({ color: '#7d8288', roughness: 0.5, metalness: 0.5 })); h.name = 'calefaccion-cables'; g.add(h); const t = new T.Mesh(boxesGeo(T, tubo), M({ color: '#cfd3d6', roughness: 0.4, metalness: 0.4, emissive: '#cfd3d6', emissiveIntensity: 0.2 })); t.name = 'calefaccion-tubos'; g.add(t); }
}
