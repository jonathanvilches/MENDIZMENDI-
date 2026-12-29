// LOS CHARCOS (29 dic 2026; el autor: «en los frontones que están descubiertos, si ha llovido, si hay algún charco en el frontón para dificultar, sobre todo cuando estamos empezando en las
// primeras fases como pelotaris, cada vez que bote en el charco la pelota sale más rápida»). Donde hay agua la pelota no agarra: resbala, sube menos y sale rasa y deprisa (physics.js, el bote).
// Aquí, sin pantalla: cuándo ha llovido, dónde queda el agua y cuánta hay en cada punto. La misma cuenta la usan la física, la máquina que piensa el golpe y el dibujo (charcosDibujo.js): lo
// que se ve es donde resbala. Todo sale de una semilla: el mismo partido, abierto otra vez, tiene los mismos charcos, y los dos juegos de un partido contra un amigo, también.
const azar = (s) => { let h = (s >>> 0) || 1; return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
export const semillaDe = (...x) => { let h = 2166136261; for (const c of x.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** ¿En este frontón se queda el agua? Solo en algunos (el autor, 29 dic 2026: «Solo en algunos frontones, ¿eh?»): los descubiertos que en sus fotos tienen verdín en las paredes —donde de
 *  verdad hay humedad y el suelo es viejo: Areso, Leitza, Luquin, Nazar y Roncal— y el de tu pueblo mientras tenga el suelo agrietado. look: el del frontón (data/frontonReal.js) */
export const encharca = (look, suelo = null) => suelo != null ? suelo === 0 : (look?.desgaste?.verdin || 0) >= 0.7;
/** ¿Ha llovido antes de este partido? Solo al aire libre y donde el agua se queda (encharca). En las primeras fases —los campeonatos por los que se empieza—, casi la mitad de los días; luego, uno de cada cuatro. En la montaña y
 *  en la costa, más; en la Ribera, menos. firme: lo bueno que es el suelo, de 0 (cemento agrietado) a 3: cuanto mejor, menos agua se queda. Devuelve cuántos charcos (0: seco) */
export function charcosHoy({ semilla = 1, cubierto = false, seco = false, primeras = false, tierra = 'central', firme = 0 } = {}) {
  if (cubierto || seco) return 0;
  const r = azar(semilla), llueve = (primeras ? 0.46 : 0.25) * ({ atlantic: 1.25, pyrenean: 1.15, ribera: 0.6 }[tierra] || 1); r();
  return r() < llueve ? Math.max(1, Math.round((primeras ? 5 : 3) + r() * 2 - firme * 1.2)) : 0;
}
// (el sitio del saque, seco: SERVE_X y la carrera, game.js. Botarla para sacar en un charco sería mala suerte, no juego)
const SAQUE = { x: 2.1, z0: 14, z1: 21, r: 1 };
/** Dónde quedan: n charcos en la cancha, sin pisarse, alargados hacia donde corre el agua, uno de cada tres al pie de la pared izquierda. Cada uno, { x, z, a, b (medios ejes), g (giro), f, h (su orilla) } */
export function charcosEn({ semilla = 1, n = 0, W = 10, z0 = 5, z1 = 29 } = {}) {
  const r = azar(semilla ^ 0x9e3779b9), out = []; r();
  for (let i = 0; out.length < n && i < 240; i++) {
    const a = 0.75 + r() * 0.75, b = a * (0.5 + r() * 0.22), pie = out.length % 3 === 1, x = pie ? -W / 2 + b * 0.75 + r() * 0.3 : -W / 2 + 1.4 + r() * (W - 2.8), z = z0 + r() * (z1 - z0), g = Math.PI / 2 + (r() - 0.5) * (pie ? 0.2 : 1.1);
    if (x + a > W / 2 - 0.1) continue; const zs = Math.max(SAQUE.z0, Math.min(SAQUE.z1, z)); if (Math.hypot(x - SAQUE.x, z - zs) < SAQUE.r + a) continue; if (out.some(o => Math.hypot(o.x - x, o.z - z) < o.a + a + 0.7)) continue;
    out.push({ x, z, a, b, g, f: r() * 6.28, h: r() * 6.28 });
  }
  return out;
}
/** La orilla en ese ángulo: 1 en el óvalo, con sus entrantes (la misma cuenta que el dibujo) */
export const orilla = (c, t) => 1 + 0.13 * Math.sin(2 * t + c.f) + 0.08 * Math.sin(3 * t + c.h) + 0.04 * Math.sin(5 * t + c.f * 2);
/** Cuánta agua hay en (x, z): 0, seco; 1, charco hecho. agua: lo que queda por secarse, de 0 a 1 (encoge desde la orilla). En los tres últimos dedos de la orilla, a medias */
export function aguaEn(L, x, z, agua = 1) {
  if (!L || agua <= 0) return 0;
  for (const c of L) {
    const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > c.a * c.a * 1.6) continue;
    const s = Math.sin(c.g), k = Math.cos(c.g), u = (dx * k + dz * s) / c.a, v = (dz * k - dx * s) / c.b, q = Math.hypot(u, v) / (orilla(c, Math.atan2(v, u)) * (0.55 + 0.45 * agua));
    if (q < 1) return Math.min(1, (1 - q) / 0.12);
  }
  return 0;
}
/** Cuánta queda tras tantos tantos jugados: se va secando durante el partido (cuenta tantos, no minutos: igual en los dos juegos de un partido contra un amigo). Solo cambia entre tanto y tanto */
export const quedaAgua = (tantos, hasta = 22) => Math.max(0.15, 1 - 0.75 * Math.min(1, tantos / Math.max(8, hasta * 1.6)));
