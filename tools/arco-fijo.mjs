// LA MANO, DE LA PELOTA A SU GOLPE, POR UN ARCO (sin navegador; 28 dic 2026, publicación 233). Vigila src/actors/manoVuelve.js, que lleva la mano de la pelota al
// camino de su golpe cuando el golpe ha entrado en el mismo instante de tocarla, y que glbChar.js lo use. De cualquier sitio a cualquier otro alrededor del hombro:
//  · la mano no se acerca al hombro más que donde empieza y donde acaba: por una recta que pase a su lado, el brazo da la vuelta de un latigazo;
//  · no pasa de 25 m/s —la de un pelotari, pegando—, ni aunque tenga que dar la vuelta entera;
//  · sale de la pelota, llega a su golpe y no da saltos. Y con la recta de antes, esto mismo falla: la prueba ve el fallo que vigila;
//  · y con el golpe moviéndose mientras tanto —entra desde la guardia y luego acompaña—, en 6.000 casos al azar, tampoco pasa de 28 m/s. Con el arco yendo derecho
//    hacia el golpe que se mueve —la primera versión, 28 dic, puerta de la 234—, 1 de cada 60 pasaba de 32: cambiaba de lado a mitad de camino.
// Uso: node tools/arco-fijo.mjs      Acaba con «arco: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'node:fs'; import { dirname, resolve, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'); let mal = 0; const fallo = (t) => { mal++; console.log('FALLO ' + t); };
const { duraVuelta, parteVuelta, vueltaMano, ARCO } = await import(join(R, 'src/actors/manoVuelve.js'));
const L = (a) => Math.hypot(a.x, a.y, a.z), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), dir = (az, el, r) => ({ x: r * Math.cos(el) * Math.sin(az), y: r * Math.sin(el), z: r * Math.cos(el) * Math.cos(az) });
const recta = (o, b, f, p) => { for (const e of ['x', 'y', 'z']) o[e] = b[e] + (f[e] - b[e]) * p; return o; };
const mide = (camino, dura) => { const r = { v: 0, vDe: '', cerca: 1, n: 0, giro: 0, fin: 0 }; for (let ea = -80; ea <= 80; ea += 32) for (let aa = 0; aa < 360; aa += 45) for (let eb = -80; eb <= 80; eb += 32) for (let ab = 0; ab < 360; ab += 45) for (const [ra, rb] of [[0.55, 0.55], [0.35, 0.55], [0.55, 0.42]]) {
  const g = Math.PI / 180, b = dir(aa * g, ea * g, ra), f = dir(ab * g, eb * g, rb), T = dura(b, f), dt = 1 / 240, o = { x: 0, y: 0, z: 0 }; let a = { ...b }; r.n++; r.fin = Math.max(r.fin, D(camino(o, b, f, 0), b), D(camino(o, b, f, 1), f));
  for (let t = dt; t < T + dt; t += dt) { camino(o, b, f, parteVuelta(t, T)); const v = D(o, a) / dt; if (v > r.v) { r.v = v; r.vDe = `de (${aa}°, ${ea}°) a (${ab}°, ${eb}°)`; } r.cerca = Math.min(r.cerca, L(o) / Math.min(ra, rb)); r.giro = Math.max(r.giro, L(a) > 0.02 && L(o) > 0.02 ? Math.acos(Math.max(-1, Math.min(1, (a.x * o.x + a.y * o.y + a.z * o.z) / (L(a) * L(o))))) / dt : 1e3); a = { ...o }; } }
  return r; };
const A = mide(vueltaMano, duraVuelta), V = mide(recta, () => 0.046);
if (A.fin > 1e-6) fallo(`la vuelta no sale de la pelota o no llega a su golpe: ${(A.fin * 100).toFixed(1)} cm`);
if (A.cerca < 0.999) fallo(`en la vuelta la mano se mete hacia el hombro: al ${(A.cerca * 100).toFixed(0)} % de donde empieza y acaba`);
if (A.v > 25) fallo(`en la vuelta la mano va a ${A.v.toFixed(0)} m/s ${A.vDe}: 25 como mucho`);
if (A.giro > 25 / 0.35) fallo(`en la vuelta el brazo gira a ${A.giro.toFixed(0)} rad/s`);
if (V.cerca > 0.5 || V.giro < 100) fallo(`la recta de antes ya no se ve como fallo (al ${(V.cerca * 100).toFixed(0)} % del hombro, ${V.giro.toFixed(0)} rad/s): la prueba no mide lo que vigila`);
if (!(duraVuelta({ x: 0, y: -0.5, z: 0.1 }, { x: 0.02, y: -0.5, z: 0.12 }) <= ARCO.min + 1e-9)) fallo('de cerca, la vuelta dura más de lo que duraba');
{ // (el golpe, moviéndose: de la guardia g a su impacto f, a 12 por segundo y liso, y luego acompañando a 8 m/s; b, donde se tocó la pelota)
  let sem = 7; const al = () => { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; }, V = (x, y, z) => ({ x, y, z }), por = (a, k) => V(a.x * k, a.y * k, a.z * k), uni = () => { for (;;) { const a = V(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1), l = L(a); if (l > 0.1 && l < 1) return por(a, 1 / l); } };
  const gira = (v, a, c, q) => { const x = V(a.y * c.z - a.z * c.y, a.z * c.x - a.x * c.z, a.x * c.y - a.y * c.x), s = L(x); if (s < 1e-9) return v; const th = Math.atan2(s, a.x * c.x + a.y * c.y + a.z * c.z) * q, u = por(x, 1 / s), C = Math.cos(th), S = Math.sin(th), d = (u.x * v.x + u.y * v.y + u.z * v.z) * (1 - C); return V(v.x * C + (u.y * v.z - u.z * v.y) * S + u.x * d, v.y * C + (u.z * v.x - u.x * v.z) * S + u.y * d, v.z * C + (u.x * v.y - u.y * v.x) * S + u.z * d); };
  const corre = (camino) => { sem = 7; let mx = 0, pasan = 0; for (let n = 0; n < 6000; n++) { const b = por(uni(), 0.35 + al() * 0.2), f = por(uni(), 0.55), g0 = gira(f, f, uni(), al() * 0.8), eje = uni(), k0 = al() < 0.5 ? 0.45 : 0, T = duraVuelta(b, f, (1 - k0) / 12), dt = 1 / 120; let a = b, vm = 0;
      for (let t = dt; t < 0.22; t += dt) { const k = Math.min(1, k0 + t * 12), c0 = gira(g0, g0, f, k * k * (3 - 2 * k)), c = gira(c0, f, eje, Math.min(0.9, 8 * t / 0.55 / Math.PI)), p = parteVuelta(t, T), o = p >= 1 ? c : camino(b, f, c, p); vm = Math.max(vm, D(o, a) / dt); a = { ...o }; }
      mx = Math.max(mx, vm); if (vm > 32) pasan++; } return { mx, pasan }; };
  const ya = corre((b, f, c, p) => vueltaMano({}, b, f, p, c)), pri = corre((b, f, c, p) => vueltaMano({}, b, c, p));
  if (ya.mx > 28) fallo(`con el golpe moviéndose, la mano llega a ${ya.mx.toFixed(0)} m/s en la vuelta: 28 como mucho`);
  if (pri.pasan < 20) fallo(`yendo derecho al golpe que se mueve ya no se ve el fallo (${pri.pasan} de 6000 por encima de 32): la prueba no mide lo que vigila`); }
const g = readFileSync(join(R, 'src/actors/glbChar.js'), 'utf8');
if (!/import \{[^}]*\bvueltaMano\b[^}]*\} from '\.\/manoVuelve\.js'/.test(g)) fallo('glbChar.js ya no trae la vuelta de manoVuelve.js');
if (!/sigueArco = duraVuelta\(sgB, /.test(g)) fallo('glbChar.js ya no mide cuánto dura la vuelta al tocar la pelota (duraVuelta)');
if (!/vueltaMano\(_sgO, sgB, sgF, parteVuelta\(sigueAge, sigueArco\), _sgC\)/.test(g)) fallo('glbChar.js ya no lleva la mano por el arco fijo, con el golpe sumado aparte (vueltaMano)');
console.log(mal ? `arco: FALLOS: ${mal}` : `arco: todo correcto · ${A.n} vueltas, la más rápida a ${A.v.toFixed(0)} m/s`); process.exit(mal ? 1 : 0);
