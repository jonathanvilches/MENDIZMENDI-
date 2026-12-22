// EL JOYSTICK A LA DERECHA (sin gráficos). El autor, 22 dic 2026: «cuando voy a golpear y muevo el joystick hacia la derecha, la mayoría de veces
// es porque quiero hacer un gancho […] si voy de aire, sin que bote la pelota, es probablemente que sea un gancho hacia la derecha,
// independientemente de mi posición dentro de la cancha. Si le dejo botar, puede ser que haga una cortada al ancho».
// Un jugador de mentira va a por la pelota y, siempre que le toca, mantiene GOLPE con el joystick hacia un lado:
//  · a la derecha y de aire: gancho, esté donde esté; dejándola botar: cortada al ancho
//  · a la izquierda y de aire: nunca gancho, menos con la pelota pegada a la pared izquierda (el autor, antes: esa, siempre gancho)
// Uso: node tools/pelota-gancho.mjs        Acaba con «gancho: todo correcto» o con las líneas «FALLO …».
import { PelotaGame, GANCHO_PARED } from '../src/pelota/game.js'; import { COURT } from '../src/pelota/rules.js';
const R = {};
for (const [nom, ax, ay, aire] of [['derecha', 0.8, 0.1, true], ['espera', 0.8, 0, false], ['izquierda', -0.6, 0.2, true]]) { R[nom] = { aire: {}, bote: {} };
  for (let s = 0; s < 6; s++) { const g = new PelotaGame({ level: 'normal', seed: 31 + s * 17 }); g.autoplay = false; g.target = 99; g.start();
    for (let i = 0; i < 60 * 150; i++) { const r = g.rally, mio = g.phase === 'rally' && r?.turn === 'you' && r.front, sirvo = /^serve/.test(g.phase) && g.serverP() === 'you';
      const pega = mio && (aire || r.bounces >= 1), Y = g.players.you, cerca = pega && g.hittable('you') && Math.hypot(g.ball.p.x - Y.x, g.ball.p.z - Y.z) < 0.95;
      const bx = g.ball.p.x, ev = g.update(1 / 60, { aimX: ax, aimY: ay, aiming: pega && !cerca, cargaKind: 'hit', cargaPow: 0.6, power: 0.6, hit: cerca || (sirvo && i % 40 === 0) }) || [];
      for (const e of ev) if (e.type === 'hit' && e.who === 'you' && !e.serve && e.shot !== 'saque' && !(nom === 'izquierda' && bx < -COURT.W / 2 + GANCHO_PARED + 0.15)) { const o = R[nom][e.volea ? 'aire' : 'bote']; o[e.shot] = (o[e.shot] || 0) + 1; } } } }
let mal = 0; const suma = (o) => Object.values(o).reduce((a, x) => a + x, 0), pide = (que, o, k, min, n) => { const t = suma(o), v = (o[k] || 0) / Math.max(1, t); console.log(`${que}: ${JSON.stringify(o)} — ${k} ${Math.round(v * 100)} %`); if (t < n) { mal++; console.log(`FALLO ${que}: solo ${t} golpes, no prueba nada`); } else if (v < min) { mal++; console.log(`FALLO ${que}: ${k} solo en el ${Math.round(v * 100)} %`); } };
pide('a la derecha, de aire', R.derecha.aire, 'gancho', 0.9, 20); pide('a la derecha, tras el bote', R.espera.bote, 'ancho', 0.9, 15);
console.log('a la izquierda, de aire:', JSON.stringify(R.izquierda.aire)); if (R.izquierda.aire.gancho) { mal++; console.log(`FALLO a la izquierda sale gancho ${R.izquierda.aire.gancho} veces`); }
console.log(mal ? `gancho: FALLOS: ${mal}` : 'gancho: todo correcto'); process.exit(mal ? 1 : 0);
