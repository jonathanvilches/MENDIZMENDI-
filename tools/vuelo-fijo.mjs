// EL VUELO DE UN SALTO DA LO MISMO QUE PASO A PASO (28 dic 2026). Las cuentas de los golpes adelantan la pelota de una pared a otra de una vez (vuela, physics.js) en
// lugar de ir de paso en paso. Aquí se comparan las dos maneras con miles de golpes —__pasoAPaso, como antes— y se cuenta cuánto se ha ahorrado.
// Y se juegan partidos enteros contando los pasos de cálculo que se hacen en un solo fotograma: al sacar y al pegar un dos paredes eran 20.000; ninguno pasa de 3.000.
// Sin gráficos. Uso: node tools/vuelo-fijo.mjs [casos]        Acaba con «vuelo: todo correcto»
import { Ball, landingOf, twoWallsTo, solveShot, setFeel, FEEL } from '../src/pelota/physics.js';
import { PelotaGame } from '../src/pelota/game.js';
let s = 12345; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296, en = (a, b) => a + (b - a) * rnd(), N = +(process.argv[2] || 4000);
let mal = 0; const M = (t) => { if (mal++ < 6) console.log('  FALLO ' + t); }, T = { salto: 0, paso: 0 };
const cerca = (a, b, e) => a === b || (a != null && b != null && Math.abs(a - b) <= e), punto = (a, b, e) => (!a && !b) || (!!a && !!b && cerca(a.x, b.x, e) && cerca(a.y, b.y, e) && cerca(a.z, b.z, e) && cerca(a.t, b.t, 1e-9));
const dos = (f) => { globalThis.__pasoAPaso = false; let t = performance.now(); const a = f(); T.salto += performance.now() - t; globalThis.__pasoAPaso = true; t = performance.now(); const b = f(); T.paso += performance.now() - t; globalThis.__pasoAPaso = false; return [a, b]; };
for (const tipo of ['izquierda', 'trinquete', 'plaza']) for (const cub of [0, 14]) { setFeel({ tipo, backH: cub, leftH: cub, front: en(0.92, 1.05), floor: en(0.9, 1.08), run: en(0.94, 1.04) });
  for (let i = 0; i < N / 6; i++) { const p = { x: en(-4.8, 4.8), y: en(0.12, 3), z: en(3, 33) }, spin = rnd() < 0.3 ? 1 : 0, v = { x: en(-22, 16), y: en(-9, 17), z: -en(6, 60) };
    const [a, b] = dos(() => landingOf(p, v, spin)); for (const k of ['front', 'land', 'floorBefore', 'back', 'left']) if (!punto(a[k], b[k], 1e-6)) M(`${tipo}: ${k} no coincide: ${JSON.stringify(a[k])} y ${JSON.stringify(b[k])}`);
    if (i % 12 === 0) { const tx = en(-3, 3), lz = en(8, 26), sp = en(16, 50), [c, d] = dos(() => solveShot(p, tx, lz, sp)); if (!cerca(c.ty, d.ty, 1e-6) || !punto(c.land, d.land, 1e-5)) M(`${tipo}: solveShot no coincide: ${JSON.stringify(c.land)} y ${JSON.stringify(d.land)}`); }
    if (tipo === 'izquierda' && i % 6 === 0) { const q = { x: en(-3, 4.5), y: en(0.5, 1.8), z: en(8, 28) }, sp = en(18, 48), t = { x: en(0.4, 4.6), z: en(8, 19) }, o = rnd() < 0.5 ? { low: en(0.5, 3.5), minFront: 1.12, maxFront: en(1.8, 5) } : {};
      const [c, d] = dos(() => twoWallsTo(q, sp, t, o)); if (!c !== !d || (c && (!cerca(c.score, d.score, 1e-6) || !punto(c.land, d.land, 1e-5) || !cerca(c.v.x, d.v.x, 1e-6)))) M(`dos paredes: ${JSON.stringify(c?.land)} y ${JSON.stringify(d?.land)}`); } } }
setFeel(); console.log(`de un salto ${T.salto.toFixed(0)} ms; paso a paso ${T.paso.toFixed(0)} ms: ${(T.paso / T.salto).toFixed(1)} veces menos (${FEEL.tipo})`);
{ let n = 0, peor = 0, que = ''; const st = Ball.prototype.step; Ball.prototype.step = function (...a) { n++; return st.apply(this, a); };
  for (let k = 0; k < 3; k++) { const g = new PelotaGame({ mode: 'match', target: 7, autoplay: true, level: 'hard', seed: 1000 + k * 77, pairs: k === 2 }); g.start(); let t = 0;
    while (g.phase !== 'end' && t < 600) { n = 0; const ev = g.update(1 / 60, {}); t += 1 / 60; if (n > peor) { peor = n; que = [...(ev || []), ...g.events].map(e => e.shot || e.type)[0] || g.phase; } g.events.length = 0; } }
  Ball.prototype.step = st; console.log(`el fotograma con más cuentas, jugando: ${peor} (${que})`); if (peor > 3000) M(`un fotograma con ${peor} pasos de cálculo (${que}): se nota un tirón`); }
console.log(mal ? `FALLOS: ${mal}` : 'vuelo: todo correcto'); process.exit(mal ? 1 : 0);
