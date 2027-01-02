// LA PLAZA DEL FRONTÓN DE CADA PUEBLO, EN LOS PARTIDOS (30 nov 2026; el autor, después de jugar en la calle: «necesito que
// haya más texturas, más elementos en los partidos que se jueguen en la calle, en el pueblo. Son polígonos sin texturas, sin
// nada… Hay que añadir el mayor número de texturas sin que sobrepase el juego, pero hay que darle más realismo a los
// escenarios y a los frontones»). El frontón de la calle de un pueblo se levanta donde hay sitio llano (game/fronton.js,
// findFrontonSpot) y muchas veces queda suelto en el campo, con el pueblo lejos. Mientras se juega un partido en él, se le
// arma alrededor una plaza de pueblo con las piezas de lugar.js (las mismas de los frontones de verdad): una fila de casas a
// la espalda de la grada, otra al fondo, tras el rebote, otra detrás del frontis y otra tras la pared izquierda; árboles de
// sombra, farolas, bancos y el suelo de la calle. Todo con la piedra, el revoco, la teja y los árboles de su tierra
// (def.family, data/levels.js: la montaña atlántica, el Pirineo, la zona media o la Ribera).
// Cada pieza se pone solo si su sitio está libre en el pueblo (ni casas, ni árboles, ni caminos, ni agua: «libre») y es
// llano, asentada en el terreno («suelo»), fuera de lo que ya rodea al frontón (la iglesia, la casa consistorial, las casas
// de la calle: «fuera») y nunca donde se pone la cámara del partido. Solo datos: lo monta lugar.js (buildLugar).
import { COURT } from './rules.js';

const azar = (seed) => { let s = (Math.abs(Math.round(seed)) * 7919 + 13) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
// lo de cada tierra: los muros de sus casas (el revoco de un color o la piedra), su zócalo, sus esquinas y sus marcos, la
// madera, las contraventanas, la teja y el alero, y los árboles
export const TIERRA = {
  atlantic: { piedra: 'roja', muros: ['#f2efe8', '#ece7da', '#f4f2ec', '#e9e2d0', ['piedra', 'roja', 0.3]], zocalo: [0.8, ['sillar', 'roja', 0.3]], esquinas: '#9a5a4a', marco: ['sillar', '#9a5a4a'], carp: '#5a3a2a',
    contras: ['#7a3a2e', '#3f6a4a', '#2f4a66', '#7a3a2e'], teja: '#a25c44', tejado: 2.2, vuelo: 1.0, canto: '#4a3020', hierro: '#5a3a2a', copas: ['#4f8a34', '#3f7a34', '#5a9a3a'], arboles: ['beech', 'oak', 'chestnut'], tres: 0.45 },
  pyrenean: { piedra: 'gris', muros: [['piedra', 'gris', 0.3], '#eceae4', ['piedra', 'parda', 0.3], '#e4e0d6', ['piedra', 'gris', 0.34]], zocalo: null, esquinas: null, marco: ['sillar', '#8e8e88'], carp: '#4a3426',
    contras: ['#5a3a2a', '#3a4a3a', '#6a3a30'], teja: '#5a5e66', tejado: 3.1, vuelo: 0.7, canto: '#3a2e26', hierro: '#1c1c20', copas: ['#3f6a3a', '#4a7a3e', '#2f5a3a'], arboles: ['beech', 'fir', 'pine'], tres: 0.3 },
  central: { piedra: 'dorada', muros: [['piedra', 'dorada', 0.3], '#e6dcc4', '#d9c8a4', '#eceef2', ['piedra', 'parda', 0.3], '#e8dcc0'], zocalo: [0.9, ['sillar', 'dorada', 0.34]], esquinas: null, marco: ['sillar', '#b89a68'], carp: '#5a3a2a',
    contras: ['#6a4a34', '#3a5a4a', '#5a3a2a'], teja: '#8f6a56', tejado: 1.9, vuelo: 0.6, canto: '#4a3626', hierro: '#1c1c20', copas: ['#5a8a3e', '#4f7a3a', '#648f44'], arboles: ['oak', 'chestnut', 'beech'], tres: 0.5 },
  ribera: { piedra: 'clara', muros: [['ladrillo', '#b0714e'], '#efe6d2', '#e8d8b8', ['ladrillo', '#a8684a'], '#f0ead8'], zocalo: [0.7, ['sillar', 'clara', 0.34]], esquinas: null, marco: null, carp: '#3a2a22',
    contras: ['#4a6a4a', '#6a4a34', '#3a4a66'], teja: '#a4553c', tejado: 1.5, vuelo: 0.45, canto: '#4a3626', hierro: '#1c1c20', copas: ['#6a9440', '#5a8a3e', '#74a04a'], arboles: ['poplar', 'oak', 'olive'], tres: 0.35 },
};
TIERRA.city = TIERRA.central;

/** Una casa de pueblo de L metros de fachada: dos o tres plantas, con su puerta, sus ventanas con reja abajo, sus balcones
 *  de hierro con macetas en la primera y sus contraventanas, de lo que se lleva en su tierra */
export function casaDe(T, r, a, b, o = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tres = o.tres ?? r() < T.tres, alto = (tres ? 8.9 : 6.2) + r() * 0.6, nc = Math.max(2, Math.round(L / 3.3)), puerta = Math.floor(r() * nc), hs = [];
  const muro = T.muros[Math.floor(r() * T.muros.length)], piedra = Array.isArray(muro), contras = T.contras[Math.floor(r() * T.contras.length)], bal = r() < 0.75 ? Math.floor(r() * nc) : -1, corrido = bal >= 0 && nc >= 3 && r() < 0.35;
  for (let i = 0; i < nc; i++) { const u = L * (i + 0.5) / nc;
    if (i === puerta) hs.push(r() < 0.45 ? [u, 0, 1.6, 2.6, 'a', { puerta: T.carp, dovela: T.marco?.[1] || '#b0a898' }] : [u, 0, 1.25, 2.25, 'p']); else hs.push([u, 1.05, 0.95, 1.2, 'v', { reja: true }]);
    if (i === bal) hs.push([u, 3.3, 1.1, 2.1, 'b', { balcon: corrido ? Math.min(L - 1.2, 5.2) : 2.3, macetas: r() < 0.7, hierro: T.hierro, bu: corrido ? Math.max(2.9, Math.min(L - 2.9, u)) : u }]); else hs.push([u, 3.7, 1, 1.35]);
    if (tres) hs.push([u, 6.4, 0.95, 1.2]); }
  return { t: 'casa', a, b, fondo: o.fondo || 8.5 + r() * 2, alto, muro, ...(T.zocalo && !piedra ? { zocalo: T.zocalo } : {}), ...(T.esquinas && !piedra ? { esquinas: T.esquinas } : {}), ...(T.marco ? { marco: T.marco } : {}), carp: T.carp, contras, flores: 0.35,
    huecos: hs, chimeneas: [[L * (0.2 + r() * 0.6), 0.3 + r() * 0.4, 1.1 + r() * 0.4]], tejado: { color: T.teja, alto: T.tejado * (0.9 + r() * 0.25), vuelo: T.vuelo, lado: 0.03, canto: T.canto, bajo: T.canto } };
}

/** Los huecos de un costado que da a la plaza: dos alturas de ventanas, sin puerta ni balcón (T: su tierra; fondo, lo que mide el costado) */
export function huecosCostado(T, r, fondo, alto) {
  const n = Math.max(1, Math.round(fondo / 4.2)), hs = [];
  for (let i = 0; i < n; i++) { const u = fondo * (i + 0.5) / n; if (r() < 0.75) hs.push([u, 1.1, 0.9, 1.15, 'v', { reja: true }]); hs.push([u, 3.7, 0.95, 1.3]); if (alto > 8) hs.push([u, 6.4, 0.9, 1.2]); }
  return hs;
}

/** Las piezas de la plaza (para lugar.js). familia: la de su tierra; estilo: lo que ya rodea al frontón (entorno.js);
 *  fuera: { x0, x1, z0, z1 }, lo que ocupa eso; libre(x0, x1, z0, z1): si ese sitio está vacío en el pueblo; suelo(x, z): lo
 *  que sube o baja allí el terreno respecto al suelo de la cancha; ligero: en el móvil, menos piezas. Medidas de la cancha:
 *  x de lado (la pared izquierda en -5, la contracancha hacia +), z desde el frontis. Las casas y el suelo llevan su huella
 *  ([x0, x1, z0, z1]), para quitar de debajo los árboles y las matas del pueblo.
 *  EL NIVEL: la cancha va sobre su zócalo, a la altura del punto más alto del terreno que pisa, y lo de alrededor suele
 *  quedar más bajo. La plaza va a la altura de la cancha, como una terraza: cada casa baja sus cimientos de piedra hasta el
 *  terreno y la calle de la derecha se cierra por sus dos cabos con un pretil. (Asentadas en el terreno, de las casas solo
 *  asomaba el tejado por detrás de la grada.) Donde el terreno sube por encima de la cancha, cada pieza se asienta en él. */
export function plazaPueblo({ familia = 'central', estilo = 'plaza', seed = 7, fuera, libre = () => true, suelo = () => 0, ligero = false } = {}) {
  const T = TIERRA[familia] || TIERRA.central, r = azar(seed * 13 + 5), L = COURT.L, out = [], E = fuera || { x0: -5.6, x1: 10.9, z0: -0.8, z1: COURT.REBOTE + 0.4 };
  // (lo que sube y baja el terreno bajo una pieza: null si es demasiada cuesta)
  const terreno = (x0, x1, z0, z1, cuesta = 3.6) => { let mn = 1e9, mx = -1e9; for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) { const h = suelo(x0 + (x1 - x0) * i / 3, z0 + (z1 - z0) * j / 3); mn = Math.min(mn, h); mx = Math.max(mx, h); } return mx - mn > cuesta ? null : { mn, mx, terraza: mx <= 0.6 && mn >= -3.4 }; };
  const toca = (x0, x1, z0, z1) => x0 < E.x1 + 0.8 && x1 > E.x0 - 0.8 && z0 < E.z1 + 0.8 && z1 > E.z0 - 0.8;
  // (donde va la cámara del partido, detrás del rebote hasta 11 m y a los lados de la cancha: ahí, nada)
  const camara = (x0, x1, z0, z1) => x0 < E.x1 + 0.4 && x1 > -6.2 && z0 < L + 13.5 && z1 > -1;
  // (por qué no cabe lo que no cabe, para las pruebas: out.no)
  const no = { fuera: 0, camara: 0, ocupado: 0, cuesta: 0 };
  const cabe = (x0, x1, z0, z1, cuesta) => { if (toca(x0, x1, z0, z1)) { no.fuera++; return null; } if (camara(x0, x1, z0, z1)) { no.camara++; return null; } if (!libre(x0, x1, z0, z1)) { no.ocupado++; return null; } const s = terreno(x0, x1, z0, z1, cuesta); if (!s) no.cuesta++; return s; };
  // una casa de a a b (su fachada, de izquierda a derecha según se mira de frente), con su fondo hacia atrás
  const casa = (a, b, o) => { const c = casaDe(T, r, a, b, o), dx = b[0] - a[0], dz = b[1] - a[1], Lf = Math.hypot(dx, dz), nx = dz / Lf, nz = -dx / Lf;   // (hacia atrás: a la derecha del sentido de la fachada)
    const xs = [a[0], b[0], a[0] + nx * c.fondo, b[0] + nx * c.fondo], zs = [a[1], b[1], a[1] + nz * c.fondo, b[1] + nz * c.fondo], huella = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], s = cabe(...huella);
    if (!s) return false;
    if (!s.terraza) { if (s.mx - s.mn > 2.2) { no.cuesta++; return false; } out.push({ ...c, huella, y: s.mn - 0.12 }); return true; }   // (en la cuesta de arriba: asentada en el terreno)
    const d = Math.max(0, -s.mn) + 0.12;   // (los cimientos: lo que baja hasta el terreno; puertas y ventanas, a la altura de la plaza)
    out.push({ ...c, huella, y: -d, alto: c.alto + d, huecos: c.huecos.map(([u, y, ...q]) => [u, y + d, ...q]), ...(d > 0.5 ? { zocalo: [d + 0.85, ['piedra', T.piedra, 0.3]] } : {}) }); return true; };
  // un árbol de los de su tierra (las especies de world/arbol.js): en la terraza, a su nivel; fuera de ella, en el terreno
  // y tanto más alto cuanto más abajo quede. Lo que abre su copa lo ajusta lugar.js a lo que tenga alrededor
  const arbol = (x, z, alto, k = 0, enTerraza = false) => { const s = cabe(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 1.6); if (!s) return; const especie = T.arboles[k % T.arboles.length], y = enTerraza && s.terraza ? 0.02 : s.mn - 0.05, h = alto + (enTerraza ? 0 : Math.max(0, -s.mn));
    out.push({ t: 'arbol', x, z, y, especie, alto: especie === 'fir' ? h * 1.15 : especie === 'poplar' ? h * 1.35 : especie === 'olive' ? Math.min(h, 5.5) : h, copa: T.copas[k % T.copas.length], giro: r() * 6.28 }); };
  const xd = Math.max(E.x1 + 7.4, 18.3);   // (la fila de la derecha: una calle de siete metros a la espalda de la grada, con sitio para los árboles)
  // --- a la espalda de la grada: la fila de casas que mira a la cancha (de z menor a mayor), pared con pared
  const filaD = estilo === 'calle' ? [] : ligero ? [-2, 9.6, 21.2, 33] : [-8.5, 2.6, 12.8, 24.2, 35.6, 47], puestas = [];
  for (let i = 0; i + 1 < filaD.length; i++) if (casa([xd, filaD[i]], [xd, filaD[i + 1]])) puestas.push([filaD[i], filaD[i + 1]]);
  // --- al fondo, tras el rebote y más allá de donde llega la cámara: la que cierra la plaza (de x mayor a menor)
  { const f = ligero ? [13, 1, -11] : [xd - 1, 5, -6.6, -18]; for (let i = 0; i + 1 < f.length; i++) casa([f[i], L + 16.5], [f[i + 1], L + 16.5]); }
  // --- detrás del frontis, si ahí no hay ya iglesia ni casa consistorial (de x menor a mayor): asoman sus tejados
  if (estilo === 'plaza' || estilo === 'calle') { const f = ligero ? [5.8, 16.4] : [-16.5, -5.6, 5.4, 16.4]; for (let i = 0; i + 1 < f.length; i++) casa([f[i], -7.6], [f[i + 1], -7.6], { tres: true }); }
  // --- tras la pared izquierda (de z mayor a menor): en el ordenador, casas; y en todas partes, árboles altos que asoman
  if (!ligero && estilo !== 'calle') { const f = [35, 23.6, 12, 0.6]; for (let i = 0; i + 1 < f.length; i++) casa([-19.5, f[i]], [-19.5, f[i + 1]]); }
  // (a seis metros de la pared: que asome su copa por encima, sin llegar a ella ni colgar sobre la cancha)
  if (estilo !== 'calle') (ligero ? [8, 24] : [5, 16.5, 28]).forEach((z, i) => arbol(-12.2, z, 11.5 + r() * 1.5, i));
  // --- la calle de la derecha, a la altura de la cancha: su suelo, el pretil de sus cabos, un árbol de sombra entre casa y
  // casa (más pequeños que las fachadas, que no las tapen), sus farolas y sus bancos
  if (puestas.length) { const z0 = puestas[0][0], z1 = puestas[puestas.length - 1][1], xa = E.x1 + 0.9, xb = xd - 0.15, S = terreno(xa, xb, z0, z1, 9);
    if (S?.terraza) {
      for (let z = z0; z < z1 - 0.1; z += (z1 - z0) / 3) { const zb = Math.min(z1, z + (z1 - z0) / 3); if (cabe(xa, xb, z, zb, 9)) out.push({ t: 'suelo', x0: xa, x1: xb, z0: z, z1: zb, tipo: 'adoquin', color: '#9a948a', y: 0.02, huella: [xa, xb, z, zb] }); }
      for (const z of [z0, z1]) out.push({ t: 'muro', a: [xa, z], b: [xb, z], y: S.mn - 0.15, alto: 0.95 - S.mn + 0.15, grosor: 0.42, muro: ['piedra', T.piedra, 0.3] });
    }
    const juntas = puestas.slice(1).map(q => q[0]); [...juntas, ...(ligero ? [] : [z0 + 1.2, z1 - 1.2])].forEach((z, i) => arbol(E.x1 + 3.7, z, 6.4 + r() * 1.2, i + 1, true));
    const y = S?.terraza ? 0.02 : null, pon = (x0, x1, za, zb, p) => { const s = cabe(x0, x1, za, zb, 9); if (s && (y != null || s.mx - s.mn < 0.8)) out.push({ ...p, y: y ?? s.mx }); };
    for (const [a, b] of puestas) pon(E.x1 + 1.0, E.x1 + 1.5, (a + b) / 2 - 0.3, (a + b) / 2 + 0.3, { t: 'farola', tipo: 'clasica', x: E.x1 + 1.25, z: (a + b) / 2, alto: 3.9 });
    puestas.forEach(([a, b], i) => { if (ligero ? i === 1 : i % 2 === 0) { const z = a + (b - a) * 0.28; pon(E.x1 + 1.2, E.x1 + 2, z - 1.3, z + 1.3, { t: 'banco', x: E.x1 + 1.5, z, giro: Math.PI / 2, color: ['#a8262c', '#2e6a3e', '#6a4a2e'][Math.floor(r() * 3)] }); } });
  }
  // --- y en las esquinas del fondo y de detrás del frontis, más árboles
  if (!ligero) { arbol(xd - 2, L + 13.8, 9, 2); arbol(-9, L + 14, 9.5, 0); if (estilo === 'plaza') { arbol(9.5, -3.6, 9, 1); arbol(-10, -3.8, 10, 2); } }
  out.no = no;
  return out;
}
