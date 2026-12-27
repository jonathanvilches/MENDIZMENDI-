// El súper golpe de la pelota (src/pelota/game.js, SUPER), sin navegador: partidos enteros con los dos lados llevados por la
// máquina —tú, pelotando al centro con media fuerza y, con la emoción llena, GOLPE a tope—. Mide cada cuánto se llena la
// emoción, cuántos súper golpes salen por partido, cuántos acaban en tanto tuyo y cuántas veces la grada empuja. Comprueba que:
//  1. la emoción solo existe en los partidos (no en los retos ni en el peloteo de entrenar) y empieza a cero
//  2. se llena en los peloteos largos: ni a cada tanto ni nunca (entre 1 y 6 súper golpes en un partido a 9)
//  3. el súper golpe gasta la emoción y gana bastantes más tantos que un golpe normal a tope
//  4. la grada empuja en los tantos largos (desde el golpe SUPER.empuje) y solo una vez por tanto
// Uso: node tools/pelota-super.mjs [partidos, 8]
import { PelotaGame } from '../src/pelota/game.js';
const N = +(process.argv[2] || 8), DT = 1 / 60;
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'MAL'} ${m}`); if (!c) bad++; };

function partido(seed, conSuper = true, target = 9) {
  const g = new PelotaGame({ seed, target, autoplay: true, level: 'normal', estrellaYo: process.env.ESTRELLA || ['cortada', 'dosparedes', 'gancho', 'dejada', 'largo'][seed % 5] });
  // (la máquina lleva tu lado: autoplay apaga el súper golpe, así que aquí se enciende a mano)
  g.superOn = () => g.mode === 'match' && !g.reto;
  const base = g.aiShot.bind(g);
  g.aiShot = (who) => { if (who !== 'you' || g.phase === 'servePrep') return base(who);
    if (g.superListo() && conSuper) return { aim: { x: (g.rnd() - 0.5) * 0.6, y: 0.2 }, drop: false, pow: 1 };
    return { aim: { x: (g.rnd() - 0.5) * 0.6, y: 0.3 }, drop: false, pow: g.rnd() < 0.25 ? 1 : 0.55 }; };
  g.start(); let t = 0, listos = 0, supers = 0, superGana = 0, fuertes = 0, fuerteGana = 0, empujes = 0, empujesTanto = 0, pend = null, ultE = null, tantos = 0, largos = 0;
  const golpesTanto = [], porE = {};
  while (g.phase !== 'end' && t < 1200) {
    g.update(DT, {}); t += DT;
    for (const e of g.events) {
      if (e.type === 'superListo') listos++;
      if (e.type === 'empuje') { empujes++; empujesTanto++; }
      // (el tanto en el que has dado un súper golpe, frente al tanto en el que has dado un golpe a tope normal: ¿cuántos acabas ganando?)
      if (e.type === 'hit' && e.who === 'you') { if (e.super) { supers++; pend = 'super'; ultE = e.super; porE[e.super] ||= [0, 0]; porE[e.super][0]++; } else if (e.pow >= 0.97 && e.shot !== 'saque' && pend !== 'super') { if (pend !== 'fuerte') fuertes++; pend = 'fuerte'; } }
      if (e.type === 'call') { tantos++; golpesTanto.push(g.stats.tantos.at(-1) || 0); if (empujesTanto > 1) bad++; empujesTanto = 0;
        if (pend && e.winner === 'you') { if (pend === 'super') { superGana++; porE[ultE][1]++; } else fuerteGana++; } pend = null; }
    }
    g.events.length = 0;
  }
  for (const n of golpesTanto) if (n >= 10) largos++;
  return { porE, fin: g.phase === 'end', listos, supers, superGana, fuertes, fuerteGana, empujes, tantos, largos, golpesTanto, score: `${g.score.you}-${g.score.rival}`, emo: g.emo };
}

console.log('1. solo en los partidos');
{ const a = new PelotaGame({ seed: 1, target: 5, level: 'normal' }), b = new PelotaGame({ seed: 1, mode: 'rally', level: 'normal' }), c = new PelotaGame({ seed: 1, reto: 'peloteo', level: 'normal' }), d = new PelotaGame({ seed: 1, autoplay: true, level: 'normal' });
  ok(a.superOn() && !b.superOn() && !c.superOn() && !d.superOn(), 'el partido lo tiene; el peloteo de entrenar, los retos y la demostración, no');
  ok(a.emo === 0 && !a.superListo(), 'empieza con la emoción a cero'); }

const R = []; for (let i = 0; i < N; i++) R.push(partido(2000 + i * 7919));
const S = (k) => R.reduce((s, r) => s + r[k], 0), todos = R.flatMap(r => r.golpesTanto);
console.log('2. cada cuánto');
console.log(`  golpes por tanto: media ${(todos.reduce((a, v) => a + v, 0) / todos.length).toFixed(1)}, 10 o más en el ${Math.round(todos.filter(n => n >= 10).length / todos.length * 100)} % de los tantos`);
console.log(`  súper golpes por partido: ${R.map(r => r.supers).join(' ')}  (emoción llena ${S('listos')} veces en ${S('tantos')} tantos)`);
ok(R.every(r => r.fin), 'todos los partidos acaban');
const mS = S('supers') / R.length;
ok(mS >= 1.2 && mS <= 4 && R.every(r => r.supers <= 6), `de media entre 1,2 y 4 súper golpes por partido a 9 tantos (${mS.toFixed(1)}), nunca más de 6`);
console.log('3. lo que vale');
const pS = S('superGana') / Math.max(1, S('supers')), pF = S('fuerteGana') / Math.max(1, S('fuertes'));
console.log(`  tantos ganados de los que llevan un súper golpe tuyo ${Math.round(pS * 100)} % (${S('superGana')}/${S('supers')})  ·  de los que llevan un golpe tuyo a tope normal ${Math.round(pF * 100)} % (${S('fuerteGana')}/${S('fuertes')})`);
{ const T = {}; for (const r of R) for (const [k, [n, w]] of Object.entries(r.porE)) { T[k] ||= [0, 0]; T[k][0] += n; T[k][1] += w; }
  console.log(`  por golpe estrella: ${Object.entries(T).map(([k, [n, w]]) => `${k} ${w}/${n}`).join(' · ')}`); }
ok(pS > pF + 0.15, 'el súper golpe gana bastantes más tantos que un golpe a tope cualquiera');
ok(pS < 0.92, 'pero no es un tanto seguro');
console.log('4. la grada empuja');
console.log(`  tantos de 10 golpes o más: ${S('largos')}, veces que empuja: ${S('empujes')}`);
ok(S('empujes') === S('largos') && S('empujes') > 0, 'empuja en cada tanto largo, una vez');
// (y con el botón, como juega una persona —el de tools/pelota-humano.mjs—: corre a por la pelota, mantiene GOLPE y lo suelta con la pelota a
// tiro; con la emoción llena, a tope. Cada golpe estrella, varios partidos)
console.log('5. jugando con el botón');
const real = {}; let golpesH = 0, supH = 0, partH = 0, buenas = 0, tantosH = 0, largosH = 0;
for (const E of ['cortada', 'dosparedes', 'gancho', 'dejada', 'largo']) for (let m = 0; m < Math.max(2, N / 4); m++) {
  const g = new PelotaGame({ seed: 77 + m * 13, target: 9, level: ['facil', 'normal'][m % 2], estrellaYo: E }); g.start(); partH++;
  let t = 0, hold = 0, mira = null;
  while (g.phase !== 'end' && t < 900) {
    const you = g.players.you, inp = { mx: 0, mz: 0, hit: false, aimX: 0, aimY: 0, power: 0.6 };
    if (g.phase === 'serveWait' && g.server === 'you') inp.hit = g.phaseT > 0.6;
    const c = g.phase === 'rally' && g.rally?.turn === 'you' ? g.interceptFor('you', 6.2, 0.1) : null;
    if (c) { const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz); if (d > 0.3) { inp.mx = dx / d * Math.min(1, d * 1.5); inp.mz = dz / d * Math.min(1, d * 1.5); } }
    if ((g.phase === 'rally' && g.rally?.turn === 'you') || (g.phase === 'servePrep' && g.server === 'you')) {
      if (!hold && g.rnd() < 0.08) hold = 0.01;
      if (hold) { hold += 1 / 30; inp.aiming = true; if (g.hittable('you') || hold > 1.6) { inp.hit = true; inp.power = g.superListo() ? 1 : Math.min(1, 0.15 + hold); hold = 0; } }
    } else hold = 0;
    for (const e of g.update(1 / 30, inp)) {
      if (e.type === 'hit' && e.who === 'you' && e.shot !== 'saque') { golpesH++; if (e.super) { supH++; (real[e.super] ||= {})[e.real] = (real[e.super][e.real] || 0) + 1; mira = { t: 0 }; } else mira = null; }
      if (e.type === 'call') { tantosH++; if ((g.stats.tantos.at(-1) || 0) >= 10) largosH++; if (mira && !['bote'].includes(e.call) && e.winner !== 'you') real.malas = (real.malas || 0) + 1; else if (mira) buenas++; mira = null; }
    }
    t += 1 / 30;
  }
}
console.log(`  ${partH} partidos: ${(supH / partH).toFixed(1)} súper golpes por partido (${golpesH} golpes, ${tantosH} tantos, ${largosH} de 10 golpes o más)`);
console.log(`  lo que hace la pelota, por golpe estrella: ${JSON.stringify(real)}`);
ok(supH > 0, 'también sale jugando con el botón: GOLPE a tope con la emoción llena');
// (27 dic 2026: como mucho 4 de cada 100, no 10. Con el tope en 10 la prueba pasaba por los pelos —9 a 12 de 119— y tapaba un fallo: el súper golpe al ancho salía
// sin el efecto con el que se le apuntaba y uno de cada dos se iba fuera o largo —34 de 65—, mientras los demás no fallaban casi nunca —2 de 310—. Arreglado el
// efecto, 3 de 366. Con el juego de antes —__superSinEfecto— falla)
ok(!(real.malas > supH * 0.04), `el súper golpe no se va fuera ni a la chapa (${real.malas || 0} de ${supH})`);
console.log(`resultados: ${R.map(r => r.score).join(' ')}`);
console.log(bad ? `súper golpe: ${bad} MAL` : 'súper golpe: todo correcto');
process.exit(bad ? 1 : 0);
