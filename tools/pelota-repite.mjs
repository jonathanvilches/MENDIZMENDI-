// REPETIR SIEMPRE EL MISMO GOLPE NO PUEDE GANAR (22 dic 2026): un jugador que llega a todas y juega siempre igual, contra el rival de cada nivel. Con solo
// dejadas ganaba el 95 % de los tantos en Normal y el 81 % en Experto: el rival no se enteraba, esperaba siempre atrás y se fundía corriendo. Ahora la lee
// (src/pelota/cabeza.js, leeCorto), espera más adelante y en el centro, y desde lejos la dejada es más difícil (game.js). Lo que tiene que ganar es variar.
//   node tools/pelota-repite.mjs [partidos por caso, 6]     V=1 enseña cómo acaban los tantos
import { PelotaGame } from '../src/pelota/game.js';
const N = +(process.argv[2] || 6), lejos = (g) => g.players.rival.x > 0 ? -0.8 : 0.8;
const JUEGA = {
  gancho: () => ({ hit: true, aimX: 0.85, aimY: 0, power: 0.9 }),
  golpe: () => ({ hit: true, aimX: 0, aimY: 0.2, power: 0.7 }), lados: (g, n) => ({ hit: true, aimX: n % 2 ? -0.8 : 0.8, aimY: 0.2, power: 0.7 }),
  dejada: () => ({ drop: true, aimX: 0, aimY: 0, power: 0.4 }), dejadaLado: (g) => ({ drop: true, aimX: lejos(g), aimY: 0, power: 0.4 }),
  cortada: () => ({ cut: true, aimX: -0.4, aimY: 0, power: 0.8 }), dos: () => ({ hit: true, aimX: -1, aimY: 0, power: 0.8 }),
  varia: (g) => { const r = g.rnd(); return r < 0.15 ? { drop: true, aimX: r < 0.07 ? -0.6 : 0.6, aimY: 0, power: 0.4 } : r < 0.4 ? { cut: true, aimX: r < 0.3 ? -0.5 : 0.5, aimY: 0, power: 0.8 } : { hit: true, aimX: (g.rnd() - 0.5) * 1.8, aimY: 0.3, power: 0.8 }; },
};
function gana(como, level) {
  let a = 0, b = 0; const fin = {};
  for (let m = 0; m < N; m++) { const g = new PelotaGame({ seed: 77 + m * 131, target: 12, level }); g.superOn = () => false; g.start(); let t = 0, hold = 0, n = 0, o = null;
    while (g.phase !== 'end' && t < 1500) {
      const you = g.players.you, inp = { mx: 0, mz: 0, hit: g.phase === 'serveWait' && g.server === 'you' && g.phaseT > 0.6, aimX: 0, aimY: 0, power: 0.6 };
      const mio = g.phase === 'rally' && g.rally?.turn === 'you', saca = g.phase === 'servePrep' && g.server === 'you', c = mio ? g.interceptFor('you', 6.2, 0.1) : null;
      if (c) { const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz); if (d > 0.3) { inp.mx = dx / d * Math.min(1, d * 1.5); inp.mz = dz / d * Math.min(1, d * 1.5); } }
      if (mio || saca) { if (!hold && g.rnd() < 0.08) hold = 0.01;
        if (hold) { hold += 1 / 30; inp.aiming = true; const ya = g.hittable('you') || hold > 1.6; if (saca) { if (ya) { inp.hit = true; inp.power = 0.7; hold = 0; } } else { o ||= JUEGA[como](g, n); inp.aimX = o.aimX; inp.aimY = o.aimY; if (ya) { Object.assign(inp, o); hold = 0; n++; o = null; } } } } else hold = 0;
      for (const e of g.update(1 / 30, inp)) if (e.type === 'call') { const k = `${e.winner === 'you' ? '+' : '-'}${e.call}`; fin[k] = (fin[k] || 0) + 1; } t += 1 / 30; }
    a += g.score.you; b += g.score.rival; }
  if (process.env.V) console.log(' ', como, level, JSON.stringify(fin)); return Math.round(a / (a + b) * 100);
}
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log(`  ${c ? 'OK ' : 'MAL'} ${t}`); };
const R = {}; for (const como of Object.keys(JUEGA)) { R[como] = { normal: gana(como, 'normal'), experto: gana(como, 'experto') }; console.log(`  ${como.padEnd(11)} Normal ${R[como].normal} %  ·  Experto ${R[como].experto} %`); }
ok(R.dejada.normal <= 68 && R.dejada.experto <= 35, 'solo dejadas, al centro: ni en Normal ni en Experto se gana a base de repetirla');
ok(R.dejadaLado.normal <= 90 && R.dejadaLado.experto <= 50, 'solo dejadas, siempre al lado contrario: en Experto, tampoco');
ok(R.gancho.normal <= 85 && R.gancho.experto <= 62, 'solo ganchos, y a la raya: en Experto, tampoco');
ok(['golpe', 'lados', 'cortada', 'dos'].every(k => R[k].normal <= 68 && R[k].experto <= 60), 'ningún otro golpe repetido gana solo');
ok(R.varia.normal >= 42 && R.varia.experto >= 32, 'variando, se puede ganar en todos los niveles');
console.log(mal ? `repite: ${mal} MAL` : 'repite: todo correcto'); process.exit(mal ? 1 : 0);
