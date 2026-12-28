// Pelota: la dirección manda. Desde varios sitios de la cancha, con el joystick de izquierda a derecha: a qué punto de la pared va la
// pelota (de la pared izquierda, por la esquina, al frontis hasta la raya, siempre en orden), cuándo sale a dos paredes (izquierda del
// todo) y que dé donde dice la diana. Sin gráficos. Uso: node tools/pelota-direccion.mjs
// (28 dic 2026: medía dónde BOTA. Desde el 16 de diciembre —el autor: «muchísimo más control hacia dónde va la pelota»— el joystick elige el
// punto de la pared, dianaPared, y la que va a la esquina o a la pared izquierda vuelve cruzada: el bote ya no va en orden, el golpe sí)
import { PelotaGame } from '../src/pelota/game.js';
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'FALLO'} ${m}`); if (!c) fails++; };
function shot(from, aim, pow = 0.6, seed = 1) {
  const g = new PelotaGame({ seed, level: 'normal' }); g.start?.(); g.phase = 'rally'; g.rally = { striker: 'rival', turn: 'you', front: true, bounces: 1, hits: 1 };
  g.ball.p = { ...from }; g.ball.v = { x: 0, y: 0, z: 0 }; g.players.you.x = from.x + 0.3; g.players.you.z = from.z + 0.4;
  const pv = g.strike('you', 1, aim, false, pow, true, from);
  g.strike('you', 1, aim, false, pow);
  const M = g.dianaMeta ? { ...g.dianaMeta } : null; let land = null, wall = null, front = false, toca = null;
  for (let t = 0; t < 5 && !land; t += 1 / 240) { g.players.rival.cool = 99; g.players.rival.z = 60; g.update?.(1 / 240); for (const e of g.events) { if ((e.type === 'wall' || e.type === 'front') && !toca) toca = { tipo: e.type === 'front' ? 'front' : 'left', x: e.x, y: e.y, z: e.z }; if (e.type === 'wall' && !front) wall = e; if (e.type === 'front') front = true; if (e.type === 'floor' && front && !land) land = e; } }
  // (u: el sitio de la pared, desplegada: del frontis, su x; de la pared izquierda, lo que se aleja del frontis, en negativo)
  const u = (m) => !m ? null : m.tipo === 'left' ? -5 - (m.z || 0) : m.x; return { u: u(toca), meta: u(M), shot: pv.shot, land: land && { x: +land.x.toFixed(2), z: +land.z.toFixed(1) }, wall: !!wall };
}
for (const from of [{ x: 0, y: 1, z: 20 }, { x: 2.5, y: 1, z: 22 }, { x: -2, y: 1, z: 17 }]) {
  const xs = [-0.6, -0.25, 0, 0.5, 1].map(ax => shot(from, { x: ax, y: 0 }));
  console.log(JSON.stringify(from), xs.map(r => `${r.shot}:${r.u?.toFixed(1)}`).join('  '));
  ok(xs.every((r, i) => i === 0 || (r.u != null && xs[i - 1].u != null && r.u > xs[i - 1].u + 0.3)), 'de izquierda a derecha, el golpe va de la pared izquierda a la raya, en orden');
  ok(xs[4].u - xs[0].u > 5, `abanico ancho: ${(xs[4].u - xs[0].u).toFixed(1)} m de lado a lado`);
  ok(xs.every(r => r.meta == null || Math.abs(r.u - r.meta) < 0.35), `da donde dice la diana (se aparta ${Math.max(...xs.map(r => r.meta == null ? 0 : Math.abs(r.u - r.meta))).toFixed(2)} m como mucho)`);
  const dp = [{ x: -1, y: 0 }, { x: -0.8, y: -0.3 }, { x: -0.9, y: -0.8 }].map(a => shot(from, a));
  console.log('   dos paredes', dp.map(r => `${r.shot}:${r.land?.x}/${r.land?.z}`).join('  '));
  ok(dp.filter(r => r.shot === 'dosparedes' && r.land && r.land.x > -1).length >= 2, 'izquierda del todo: dos paredes, sale cruzada hacia la derecha');
  const up = shot(from, { x: -0.8, y: 0.8 });
  ok(up.shot !== 'dosparedes' && up.u != null && up.u < -4 && up.land && up.land.z > 12, `arriba-izquierda: a la pared y larga (da en ${up.u?.toFixed(1)} y bota en el ${(up.land?.z / 3.5).toFixed(1)})`);
}
console.log(fails ? fails + ' fallos' : 'Todo correcto');
