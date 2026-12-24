// EL JOYSTICK A LA DERECHA (sin gráficos). El autor, 22 dic 2026: «cuando voy a golpear y muevo el joystick hacia la derecha, la mayoría de veces
// es porque quiero hacer un gancho […] si voy de aire, sin que bote la pelota, es probablemente que sea un gancho hacia la derecha,
// independientemente de mi posición dentro de la cancha. Si le dejo botar, puede ser que haga una cortada al ancho».
// Un jugador de mentira va a por la pelota y, siempre que le toca, mantiene GOLPE con el joystick hacia un lado:
//  · a la derecha y de aire: gancho, del cuadro 5 hacia delante; dejándola botar: cortada al ancho
//  · y del cuadro 5 hacia atrás, ni gancho ni volea, vaya donde vaya el joystick: el golpe normal, sin su fuerza. La regla la cambió el autor el 23 dic
//    2026: «a partir del 5 hacia atrás, no se suele hacer gancho, se golpea normal… Y lo mismo de volea»; antes, «esté donde esté». Ni tú ni la máquina
//  · a la izquierda y de aire: nunca gancho, menos con la pelota pegada a la pared izquierda (el autor, antes: esa, siempre gancho)
// Y la fuerza y la dirección (el autor, el mismo día: «siento que el gancho no tiene fuerza… es uno de los golpeos más veloces… que se pueda dirigir
// bien y que vaya rápido según pulsamos el botón también, como si fuera una cortada»), desde varios sitios de la cancha:
//  · con la misma carga, el gancho sale más rápido que la cortada, y cuanto más se mantiene el botón, más; la cortada al ancho, a su par
//  · el joystick, de poco a del todo a la derecha, no le quita velocidad y lleva el bote del centro a la raya, siempre dentro
// Uso: node tools/pelota-gancho.mjs        Acaba con «gancho: todo correcto» o con las líneas «FALLO …».
import { PelotaGame, GANCHO_PARED, AIRE_HASTA } from '../src/pelota/game.js'; import { COURT } from '../src/pelota/rules.js'; import { Ball } from '../src/pelota/physics.js';
const R = {}, atras = { gancho: 0, volea: 0 }, delante = { gancho: 0, volea: 0 };
for (const [nom, ax, ay, aire] of [['derecha', 0.8, 0.1, true], ['espera', 0.8, 0, false], ['izquierda', -0.6, 0.2, true]]) { R[nom] = { aire: {}, bote: {} };
  for (let s = 0; s < 14; s++) { const g = new PelotaGame({ level: 'normal', seed: 31 + s * 17 });   // (catorce partidos, no seis: el 23 dic, con el golpe esperando a que la pelota llegue a la mano, en seis salían 17 de aire, y hacen falta 20; y el 24, con tu golpe más largo —GOLPE_TU—, en diez salían 19)
    g.autoplay = false; g.target = 99; g.start();
    for (let i = 0; i < 60 * 150; i++) { const r = g.rally, mio = g.phase === 'rally' && r?.turn === 'you' && r.front, sirvo = /^serve/.test(g.phase) && g.serverP() === 'you';
      const pega = mio && (aire || r.bounces >= 1), Y = g.players.you, cerca = pega && g.hittable('you') && Math.hypot(g.ball.p.x - Y.x, g.ball.p.z - Y.z) < 0.95;
      const bx = g.ball.p.x, ev = g.update(1 / 60, { aimX: ax, aimY: ay, aiming: pega && !cerca, cargaKind: 'hit', cargaPow: 0.6, power: 0.6, hit: cerca || (sirvo && i % 40 === 0) }) || [];
      for (const e of ev) if (e.type === 'hit' && (e.shot === 'gancho' || e.volea)) (e.z > AIRE_HASTA ? atras : delante)[e.shot === 'gancho' ? 'gancho' : 'volea']++;
      for (const e of ev) if (e.type === 'hit' && e.who === 'you' && !e.serve && e.shot !== 'saque' && !(nom === 'izquierda' && bx < -COURT.W / 2 + GANCHO_PARED + 0.15)) { const o = R[nom][e.volea ? 'aire' : 'bote']; o[e.shot] = (o[e.shot] || 0) + 1; } } } }
let mal = 0; const suma = (o) => Object.values(o).reduce((a, x) => a + x, 0), pide = (que, o, k, min, n) => { const t = suma(o), v = (o[k] || 0) / Math.max(1, t); console.log(`${que}: ${JSON.stringify(o)} — ${k} ${Math.round(v * 100)} %`); if (t < n) { mal++; console.log(`FALLO ${que}: solo ${t} golpes, no prueba nada`); } else if (v < min) { mal++; console.log(`FALLO ${que}: ${k} solo en el ${Math.round(v * 100)} %`); } };
pide('a la derecha, de aire', R.derecha.aire, 'gancho', 0.9, 20); pide('a la derecha, tras el bote', R.espera.bote, 'ancho', 0.9, 15);
console.log('a la izquierda, de aire:', JSON.stringify(R.izquierda.aire)); if (R.izquierda.aire.gancho) { mal++; console.log(`FALLO a la izquierda sale gancho ${R.izquierda.aire.gancho} veces`); }
{ const g = new PelotaGame({ level: 'normal', seed: 5 }); g.start(); g.autoplay = false; g.phase = 'rally'; const falla = (t) => { mal++; console.log('FALLO ' + t); };
  const tira = (n, x, z, aim, pow) => { const s = g.strike('you', 0.9, aim, n === 'cortada' ? 'cortada' : false, pow, true, { x, y: n === 'gancho' ? 1.9 : 1, z }, n === 'gancho' ? { volea: true, gancho: true } : {}), b = new Ball(), out = []; b.set(s.p, s.v); b.spin = s.spin; let front = false;
    for (let t = 0; t < 5; t += 1 / 240) { out.length = 0; b.step(1 / 240, out); for (const e of out) { if (e.type === 'front') front = true; else if (e.type === 'floor') return { v: Math.hypot(s.v.x, s.v.y, s.v.z), x: front ? b.p.x : NaN, z: b.p.z }; } } return { v: 0, x: NaN, z: NaN }; };
  const T = {}; for (const [x, z] of [[-4, 12], [-1, 16], [2.5, 17], [0, 8]]) {
    const F = (n) => [0.35, 0.7, 1].map(w => tira(n, x, z, { x: n === 'cortada' ? 0 : 0.8, y: 0 }, w).v), G = F('gancho'), C = F('cortada'), A = F('ancho'); T[`${x},${z}`] = `gancho ${G.map(v => v.toFixed(0))} · cortada ${C.map(v => v.toFixed(0))} · al ancho ${A.map(v => v.toFixed(0))} m/s`;
    if (G.some((v, i) => v < C[i])) falla(`desde x ${x}, z ${z}: el gancho sale más despacio que la cortada`); if (!(G[1] > G[0] + 2 && G[2] > G[1] + 2)) falla(`desde x ${x}, z ${z}: mantener el botón no da más fuerza al gancho`); if (A.some((v, i) => v < C[i] - 4)) falla(`desde x ${x}, z ${z}: la cortada al ancho sale floja`);
    const D = [0.35, 0.55, 0.75, 1].map(a => tira('gancho', x, z, { x: a, y: 0 }, 0.7)); T[`${x},${z}`] += ` · bota en x ${D.map(d => d.x.toFixed(1))}`;
    if (D.some((d, i) => !(d.x < COURT.W / 2) || (i && d.x < D[i - 1].x + 0.4)) || D[3].x < 4 || D[0].x > 2.4) falla(`desde x ${x}, z ${z}: el joystick no lleva el gancho del centro a la raya`); if (Math.max(...D.map(d => d.v)) - Math.min(...D.map(d => d.v)) > 3) falla(`desde x ${x}, z ${z}: apuntar a la derecha frena el gancho`); }
  // (Y CON FUERZA DE VERDAD —22 dic 2026, tarde; el autor, otra vez: «los golpes van un poco flojos, sobre todo la cortada va muy floja, el gancho va muy
  // flojo también, tiene que ir mucho más rápido, con más fuerza si presionas más»—: a tope, la cortada a más de 52 m/s y el gancho a más de 58; de un
  // tercio de carga a tope, 15 m/s más; y el golpe de siempre, a tope, el doble de rápido que tocado)
  for (const [x, z] of [[-1, 16], [2.5, 17]]) { const C = [0.35, 1].map(w => tira('cortada', x, z, { x: 0, y: 0 }, w).v), G = [0.35, 1].map(w => tira('gancho', x, z, { x: 0.8, y: 0 }, w).v), N = [0.15, 1].map(w => tira('golpe', x, z, { x: 0, y: 0 }, w).v);
    console.log(`  (${x},${z}) a tope: cortada ${C[1].toFixed(0)}, gancho ${G[1].toFixed(0)}, golpe ${N[1].toFixed(0)} m/s (tocado, ${N[0].toFixed(0)})`);
    if (C[1] < 52 || C[1] - C[0] < 15) falla(`desde x ${x}, z ${z}: la cortada a tope sale floja (${C[0].toFixed(0)} → ${C[1].toFixed(0)} m/s)`); if (G[1] < 58 || G[1] - G[0] < 15) falla(`desde x ${x}, z ${z}: el gancho a tope sale flojo (${G[0].toFixed(0)} → ${G[1].toFixed(0)} m/s)`); if (N[1] < 40 || N[1] < N[0] * 1.9) falla(`desde x ${x}, z ${z}: el golpe a tope sale flojo (${N[0].toFixed(0)} → ${N[1].toFixed(0)} m/s)`); }
  // (DEL CINCO HACIA ATRÁS, EL GOLPE NORMAL: pidiendo gancho y volea, sale uno normal —a la derecha, «ancho», que es solo hacia dónde va—, más despacio que el gancho de delante)
  for (const [x, z] of [[-4, 18], [2.5, 20], [0, 25]]) for (const ax of [0.8, 0]) { const s = g.strike('you', 0.9, { x: ax, y: 0 }, false, 0.7, true, { x, y: 1.6, z }, { volea: true, gancho: ax > 0 }), v = Math.hypot(s.v.x, s.v.y, s.v.z), d = tira('gancho', x, 16, { x: 0.8, y: 0 }, 0.7).v;
    if (/gancho|cortada/.test(s.shot || '')) falla(`desde x ${x}, z ${z}: de aire y detrás del cinco sale ${s.shot}`); if (v > d - 4) falla(`desde x ${x}, z ${z}: detrás del cinco sale con la fuerza del gancho (${v.toFixed(0)} y ${d.toFixed(0)} m/s)`); }
  for (const k in T) console.log(`  (${k}) ${T[k]}`); }
console.log(`del 5 hacia delante: ${JSON.stringify(delante)} · del 5 hacia atrás: ${JSON.stringify(atras)}`); if (atras.gancho || atras.volea) { mal++; console.log('FALLO del 5 hacia atrás salen ganchos o voleas'); } if (delante.gancho < 20 || delante.volea < 5) { mal++; console.log('FALLO del 5 hacia delante casi no salen ganchos o voleas'); }
console.log(mal ? `gancho: FALLOS: ${mal}` : 'gancho: todo correcto'); process.exit(mal ? 1 : 0);
