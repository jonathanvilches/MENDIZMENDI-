// Ayudantes de cálculo comunes: acotar, interpolar, suavizar, ángulos, azar con semilla y distancia a un segmento.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const angleDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const dampAngle = (a, b, lambda, dt) => a + angleDiff(a, b) * (1 - Math.exp(-lambda * dt));
// (GIRAR COMO UNA PERSONA: un muelle con velocidad —arranca poco a poco, gira y frena al llegar— y un tope, sin el salto del principio
// de dampAngle —que empieza a toda velocidad— ni el giro a velocidad fija, de robot. El autor, 15 dic 2026: «No giros que resbalen o
// movimientos rápidos». s guarda la velocidad de giro, s.yawV; w0, lo vivo del muelle; vMax, rad/s. Devuelve el ángulo nuevo)
export const giraMuelle = (s, a, b, dt, w0 = 3.4, vMax = 1.8) => {
  const err = angleDiff(a, b); let v = s.yawV || 0;
  if (Math.abs(err) < 0.004 && Math.abs(v) < 0.03) { s.yawV = 0; return b; }
  v += (w0 * w0 * err - 2 * w0 * v) * Math.min(dt, 0.1); v = clamp(v, -vMax, vMax); s.yawV = v; return a + v * dt;
};

// Números al azar repetibles: la misma semilla da siempre la misma serie
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Otras dos series repetibles, más sencillas (las de la liga y el torneo, y las de las texturas pintadas): no se
// cambian por mulberry32 porque con otra serie saldrían otros calendarios y otros dibujos
export function minstd(seed) { let s = seed | 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
export function lcg(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Número repetible a partir de un texto (FNV-1a): el mismo nombre da siempre el mismo número
export function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// Distancia de un punto a un segmento: { d, t } (t, de 0 a 1, dónde cae sobre el segmento)
export function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1e-9;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  const x = ax + dx * t, z = az + dz * t;
  return { d: Math.hypot(px - x, pz - z), t };
}
