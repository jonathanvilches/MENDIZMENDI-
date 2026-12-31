// NINGÚN PARTIDO SE QUEDA PARADO (sin gráficos). El autor, 31 dic 2026: «Mejorar fluidez porque se me ha vuelto a parar». Se juegan partidos enteros con el motor del juego, de todas las formas
// —a solas, por parejas, el cuatro y medio, el uno contra uno, el trinquete, la plaza, con charcos— y con jugadores de prueba que hacen de todo: el que juega, el que no toca nada, el que
// aprieta a lo loco y el que no suelta la palanca. Y se mira que:
//  · P1 ninguna fase dure más de lo que puede durar: siempre pasa algo (se saca, se acaba el tanto, se vuelve al saque);
//  · P2 el partido se acabe (el peloteo del entrenamiento no: ahí se está lo que se quiera);
//  · P3 nada valga «no es un número»: con eso en la pelota o en un pelotari, el tanto no se acababa nunca.
//   node tools/pelota-no-se-para.mjs [partidos de cada clase, 6]      Acaba con «sin parones: todo correcto»
import { PelotaGame } from '../src/pelota/game.js';
import { setFeel } from '../src/pelota/physics.js';
import { courtFeel } from '../src/pelota/rules.js';
const N = +process.argv[2] || 6, DT = 1 / 60, TOPE = { serveWait: 34, servePrep: 8, rally: 200, point: 8, descanso: 70 };
const minstd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
/** Los jugadores de prueba: lo que pulsan en cada paso */
const MANOS = {
  juega: (g, r, m) => { const y = g.players.you, i = { mx: 0, mz: 0, power: 0.3 + r() * 0.7, aimX: r() * 2 - 1, aimY: r() * 2 - 1 }; if (g.phase === 'serveWait') i.hit = g.phaseT > 0.8; else if (g.phase === 'rally' && g.rally?.turn === 'you') { const c = g.interceptFor('you', 6.2, 0.1); if (c) { const dx = c.x - y.x, dz = c.z - y.z, d = Math.hypot(dx, dz); if (d > 0.3) { i.mx = dx / d; i.mz = dz / d; } } if (g.hittable('you') && r() < 0.3) i[['hit', 'hit', 'hit', 'drop', 'cut'][r() * 5 | 0]] = true; } return i; },
  quieto: () => ({}),
  loco: (g, r) => ({ mx: r() * 2 - 1, mz: r() * 2 - 1, hit: r() < 0.2, drop: r() < 0.05, cut: r() < 0.05, aiming: r() < 0.5, aimX: r() * 2 - 1, aimY: r() * 2 - 1, power: r(), cargaPow: r(), cargaKind: 'hit' }),
  palanca: (g, r, m) => { if (!m.t || g.clock > m.t) { m.t = g.clock + 0.4 + r() * 2; m.a = r() * 6.283; } return { mx: Math.cos(m.a), mz: Math.sin(m.a), aiming: true, cargaPow: 1, cargaKind: 'hit', aimX: Math.cos(m.a), aimY: Math.sin(m.a), power: 1, hit: r() < 0.02, sprint: true }; },
};
const CLASES = { mano: {}, parejas: { pairs: true }, zaguero: { pairs: true, youRole: 'zaguero' }, cuatro: { cuatro: true }, dos: { dos: true }, dificil: { level: 'dificil', target: 12 }, facil: { level: 'facil' }, plaza: { tipo: 'plaza' }, trinquete: { tipo: 'trinquete' }, entreno: { mode: 'rally' } };
let mal = 0, partidos = 0, largo = {}; const M = (t) => { if (mal++ < 12) console.log('  FALLO ' + t); };
for (const [clase, o] of Object.entries(CLASES)) for (const [quien, mano] of Object.entries(MANOS)) for (let k = 0; k < N; k++) {
  const { tipo = 'izquierda', ...resto } = o; setFeel(courtFeel({ tipo }));
  const seed = 1000 + k * 7919 + clase.length * 131 + quien.length * 17, r = minstd(seed), m = {}, m2 = {}, g = new PelotaGame({ seed, level: 'normal', target: 7, ...resto }); g.start(); partidos++;
  let t = 0, fase = '', t0 = 0, malo = false; const que = `${clase}, ${quien}, semilla ${seed}`;
  while (g.phase !== 'end' && t < 5400 && !malo) {
    const inp = mano(g, r, m); if (g.phase === 'descanso' && r() < 0.01) inp.descansoFin = true; if (r() < 0.0004 && g.pideDescanso) g.pideDescanso('you');
    try { g.update(DT, inp, o.dos ? MANOS[quien === 'juega' ? 'palanca' : quien](g, r, m2) : null); } catch (e) { M(`${que}: ${e.message} ${String(e.stack).split('\n')[1]}`); malo = true; }
    t += DT; if (g.phase !== fase || g.phaseT < DT * 1.5) { fase = g.phase; t0 = t; }
    const d = t - t0; if (d > (largo[fase]?.d || 0)) largo[fase] = { d, que };
    if (TOPE[fase] && d > TOPE[fase]) { M(`P1 ${que}: ${Math.round(d)} s en «${fase}» con ${g.score.you}-${g.score.rival}, pelota ${['x', 'y', 'z'].map(e => g.ball.p[e].toFixed(2))} a ${Math.hypot(g.ball.v.x, g.ball.v.y, g.ball.v.z).toFixed(1)} m/s`); malo = true; }
    const b = g.ball; if (![b.p.x, b.p.y, b.p.z, b.v.x, b.v.y, b.v.z, ...g.ids.flatMap(id => [g.players[id].x, g.players[id].z, g.players[id].vx, g.players[id].vz, g.players[id].en])].every(Number.isFinite)) { M(`P3 ${que}, en «${fase}»`); malo = true; }
  }
  if (!malo && g.phase !== 'end' && o.mode !== 'rally') M(`P2 ${que}: no se acaba en hora y media (${g.score.you}-${g.score.rival})`);
}
console.log(`${partidos} partidos. Lo más que ha durado cada fase: ${Object.entries(largo).map(([f, q]) => `${f} ${q.d.toFixed(1)} s`).join(' · ')}`);
if (mal) { console.log(`${mal} fallos`); process.exitCode = 1; } else console.log('sin parones: todo correcto');
