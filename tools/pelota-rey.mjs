// El rey de la pista (src/pelota/reyPista.js): la cuenta de la fila, las coronas y los duelos de los demás, sin gráficos.
// Se juegan muchas partidas enteras con resultados al azar y se comprueba que la rotación es la del juego: en la cancha, siempre
// tú y uno solo; en la fila, todos los demás, sin repetir ni faltar; cada duelo da una corona; se acaba cuando alguien llega a la
// meta; quien gana se queda y quien pierde va el último. Y la tarjeta de la rotación, que sale con lo que toca.
// Uso: node tools/pelota-rey.mjs
import { ReyPista, coronasDe, tarjetaRey } from '../src/pelota/reyPista.js';
import { pelotariStats } from '../src/pelota/rules.js';
import { PelotaGame } from '../src/pelota/game.js';
import { COURT } from '../src/pelota/rules.js';

let fails = 0;
const ok = (c, m) => { if (!c) { console.log(`  FALLO ${m}`); fails++; } return c; };
let s = 12345; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const NOMBRES = ['Aimar', 'Maddi', 'Iker', 'Nahia', 'Unai', 'Irati'];
const nueva = (n, meta) => new ReyPista({ tu: { nombre: 'Ane', stats: { fuerza: 3, agilidad: 3, velocidad: 3, precision: 3 } }, rivales: NOMBRES.slice(0, n).map(nombre => ({ nombre, stats: pelotariStats(nombre, 2) })), meta, rnd });

console.log('1. la rotación, partida a partida');
let partidas = 0, tuyas = 0, duelosTuyos = 0, simulados = 0, largas = 0;
for (const n of [2, 3, 4, 5]) for (const meta of [1, 3, 5, 7, 10]) for (let k = 0; k < 200; k++) {
  const R = nueva(n, meta); let pasos = 0, bien = true;
  while (R.campeon == null && pasos < 400) {
    const r0 = R.rival, c0 = R.coronas.slice(), f0 = R.fila.slice(), gana = rnd() < 0.5 ? 'you' : 'rival', res = R.trasDuelo(gana); pasos++; duelosTuyos++; simulados += res.duelos.length;
    const total = R.coronas.reduce((a, b) => a + b, 0), antes = c0.reduce((a, b) => a + b, 0);
    bien = ok(total === antes + 1 + res.duelos.filter(d => d.corona).length, 'cada duelo, una corona (menos la que decide, que no se gana mientras esperas)') && bien;
    bien = ok(!res.simulado && res.duelos.every(d => d.corona || R.coronas[d.g] === R.meta - 1), 'nadie se corona mientras esperas: al que le falta una, se queda a una') && bien;
    bien = ok(R.coronas.every(c => c <= R.meta), 'nadie pasa de la meta') && bien;
    if (R.campeon == null) bien = ok(R.coronas.every(c => c < R.meta), 'sin campeón, nadie tiene todas las coronas') && bien;
    if (R.campeon == null) {
      const todos = [0, R.rival, ...R.fila].slice().sort((a, b) => a - b);
      bien = ok(todos.length === n + 1 && todos.every((v, i) => v === i), `en la cancha tú y uno, y los demás en la fila (${[0, R.rival, ...R.fila]})`) && bien;
      bien = ok(R.rival !== 0 && !R.fila.includes(0), 'tú nunca te quedas en la fila al acabar la rotación') && bien;
      if (res.ganaste) { bien = ok(res.sale === r0 && R.fila[R.fila.length - 1] === r0, 'el que pierde contigo va el último') && bien; bien = ok(n === 1 || res.entra === (f0[0] ?? r0), 'entra el primero de la fila') && bien; bien = ok(R.coronas[0] === c0[0] + 1, 'tu corona') && bien; }
      else { bien = ok(res.espera === Math.min(res.duelos.length, n - 1) && res.duelos.length === n - 1, `esperas a que pasen los de delante (${res.duelos.length} de ${n - 1})`) && bien;
        // (el rey al volver: el que ganó el último duelo, o el que te ganó si no había nadie más)
        bien = ok(R.rival === (res.duelos.length ? res.duelos[res.duelos.length - 1].g : r0), 'vuelves contra el rey') && bien; }
    } else { bien = ok(R.coronas[R.campeon] === R.meta && R.coronas.filter(c => c >= R.meta).length === 1, 'un solo campeón, con la meta justa') && bien; bien = ok(R.campeon === 0 ? gana === 'you' : R.campeon === r0 && gana === 'rival', 'el juego se acaba en un duelo tuyo: o ganas tú o el que tienes delante') && bien; }
    if (!bien) break;
  }
  ok(R.campeon != null, 'la partida se acaba'); partidas++; if (R.campeon === 0) tuyas++; if (pasos > 60) largas++;
  // (acabada, no cambia nada más)
  const fin = JSON.stringify(R.coronas); R.trasDuelo('you'); ok(JSON.stringify(R.coronas) === fin, 'acabada la partida, ni una corona más');
}
console.log(`   ${partidas} partidas · ${duelosTuyos} duelos tuyos y ${simulados} de los demás · ganas el ${(tuyas / partidas * 100).toFixed(0)} % al azar · ${largas} de más de 60 duelos tuyos`);

console.log('2. a cuántas coronas y la tarjeta');
ok(coronasDe('rapido') === 3 && coronasDe('normal') === 5 && coronasDe('largo') === 7 && coronasDe('pro') === 10 && coronasDe('x') === 5, 'tres, cinco, siete o diez coronas');
{ const R = nueva(4, 5), a = R.trasDuelo('you'), t1 = tarjetaRey(R, a, 'es');
  ok(/Eres el rey/.test(t1) && /Entra Maddi/.test(t1) && /Fila/.test(t1), 'ganas el primero: «¡Eres el rey!» y quién entra');
  const b = R.trasDuelo('you'), t2 = tarjetaRey(R, b, 'es'); ok(/Sigues de rey/.test(t2), 'ganas otro: «¡Sigues de rey!»');
  const c = R.trasDuelo('rival'), t3 = tarjetaRey(R, c, 'es'); ok(/Te toca/.test(t3) && /El rey es/.test(t3) && (t3.match(/<li>/g) || []).length === 3, 'pierdes: los tres duelos de los demás y «¡Te toca!»');
  const d = R.trasDuelo('you'); ok(/Eres el rey/.test(tarjetaRey(R, d, 'es')), 'vuelves de la fila y ganas: otra vez «¡Eres el rey!»');
  const eu = tarjetaRey(R, c, 'eu'); ok(/Zure txanda/.test(eu) && /Pistako erregea/.test(eu), 'y en euskera');
  ok(!/undefined|NaN|\[object/.test(t1 + t2 + t3 + eu), 'sin huecos en el texto'); }
{ const R = nueva(4, 1), a = R.trasDuelo('you'); ok(a.campeon === 0 && /Rey de la pista/.test(tarjetaRey(R, a, 'es')), 'a una corona, la primera lo decide'); }

// ------------------------------------------------------------------------------------------------ 3. el motor del partido
console.log('3. el motor: saque libre, cambio de rival y espera de la rotación');
{ // (un saque que bota antes de la falta o más allá de la pasa: en el partido de siempre se canta; con saque libre, sigue)
  const bota = (libre, z) => { const g = new PelotaGame({ mode: 'match', level: 'normal', target: 5, seed: 7, autoplay: true, saqueLibre: libre });
    g.start(); g.phase = 'rally'; g.rally = { striker: 'you', turn: 'rival', serve: true, front: true, bounces: 0 };
    let call = null; const pt = g.point.bind(g); g.point = (w, c) => { call = c; return pt(w, c); }; const ps = g.pasaSaque.bind(g); g.pasaSaque = (w, c) => { call = c; return ps(w, c); };
    g.onBallEvent({ type: 'floor', x: 0, y: 0, z }); return { call, fase: g.phase, botes: g.rally?.bounces }; };
  const corta = COURT.FALTA - 3, larga = COURT.PASA + 2;
  ok(bota(false, corta).call === 'falta' && bota(false, larga).call === 'pasa', 'sin saque libre: falta y pasa, como siempre');
  const a = bota(true, corta), b = bota(true, larga);
  ok(a.call == null && a.fase === 'rally' && a.botes === 1 && b.call == null && b.fase === 'rally' && b.botes === 1, 'con saque libre: ni falta ni pasa, la pelota sigue en juego'); }
{ const g = new PelotaGame({ mode: 'match', level: 'normal', target: 5, seed: 11, autoplay: true, saqueLibre: true });
  g.start(); let t = 0; while (g.phase !== 'point' && t < 240) { g.update(1 / 60, {}); t += 1 / 60; }
  ok(g.phase === 'point', 'se juega un tanto');
  g.retiene = true; for (let i = 0; i < 60 * 8; i++) g.update(1 / 60, {});
  ok(g.phase === 'point', 'retenido: ocho segundos después sigue sin ir al saque');
  g.cambiaRival({ fuerza: 5, agilidad: 1, velocidad: 2, precision: 4 }, true, 0.2);
  ok(g.qual.rival.fuerza === 5 && g.qual.rival.agilidad === 1 && g.zurdo.rival === true && g.players.rival.en === 1 && g.players.you.en <= 1, 'entra otro rival: sus cualidades, su mano y descansado');
  g.retiene = false; for (let i = 0; i < 30; i++) g.update(1 / 60, {});
  ok(g.phase !== 'point', 'al soltarlo, va al saque');
  t = 0; while (g.phase !== 'end' && t < 1200) { g.update(1 / 60, {}); t += 1 / 60; }
  ok(g.phase === 'end', 'y el partido se acaba'); }

console.log(fails ? `\n${fails} FALLOS` : '\nTodo correcto');
process.exit(fails ? 1 : 0);
