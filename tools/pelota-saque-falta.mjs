// Pelota: TU SAQUE PUEDE SER FALTA O PASA (24 dic 2026; el autor: «cuando vayamos a sacar podemos cometer falta, que es que la pelota no llegue hasta la
// línea. Y en el saque también podemos cometer pasa, que se pase de la línea»). Antes el joystick recorría de 15,4 a 23,4 m con la fuerza que fuera y tu
// saque no llevaba error: ni queriendo era falta (la raya, a 14 m) ni pasa (a 24,5). Sin gráficos: se juega el saque entero, con el juego de verdad —la
// carrera, el bote, el golpe y lo que canta el juez—, muchas veces:
//   · casi sin cargar y con el joystick abajo: falta, y el tanto es del rival;
//   · a tope y con el joystick arriba: pasa; la primera se repite y la segunda es tanto del rival;
//   · con el joystick quieto, con cualquier fuerza, y a media fuerza con el joystick donde sea: ni falta ni pasa.
// ANTES=1: el juego como estaba (sin abrir los topes): tiene que fallar. Acaba con «saque con falta y pasa: todo correcto».
// Uso: node tools/pelota-saque-falta.mjs [saques por caso]
import { PelotaGame } from '../src/pelota/game.js';
const N = +(process.argv[2] || 24); if (process.env.ANTES === '1') globalThis.__saqueSinFalta = true;
let fallos = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'FALLO'} ${m}`); if (!c) fallos++; };
// (un saque tuyo: se espera a tener la pelota, se pulsa GOLPE con esa fuerza y ese joystick, y se sigue hasta que el juez canta algo o resta el rival)
function saque(seed, power, aimY, veces = 1) {
  const g = new PelotaGame({ mode: 'match', target: 9, level: 'normal', seed, firstServe: 'you', youStats: { fuerza: 3, agilidad: 3, velocidad: 3 } }); g.start();
  const out = []; let t = 0, pulsado = 0, bota = null;
  while (g.phase !== 'end' && t < 60 && out.length < veces) {
    const esperando = g.phase === 'serveWait' && g.side(g.serverP?.() || g.server) === 'you' && !g.runUp && g.enManoT != null;
    const inp = esperando && pulsado <= out.length ? { hit: true, power, aimX: 0, aimY } : {}; if (inp.hit) { pulsado = out.length + 1; bota = null; }
    const ev = g.update(1 / 60, inp); t += 1 / 60;
    for (const e of ev) {
      if (e.type === 'floor' && !e.soft && !e.dead && g.rally?.serve !== false && bota == null && pulsado > out.length) bota = e.z;
      if (pulsado > out.length && (e.type === 'call' || e.type === 'point' || e.type === 'pasaRepite')) { out.push({ que: e.call || e.reason || e.type, z: bota, para: e.who ?? e.winner ?? null }); break; }
      if (pulsado > out.length && e.type === 'hit' && e.who && g.side(e.who) !== 'you') { out.push({ que: 'resta', z: bota }); break; } }
  }
  return { out, score: { ...g.score } };
}
const caso = (nombre, power, aimY) => { const R = []; for (let k = 0; k < N; k++) R.push(saque(7919 * (k + 3) + 11, power, aimY).out[0] || { que: 'nada' });
  const n = (q) => R.filter(r => r.que === q).length, zs = R.map(r => r.z).filter(z => z != null).sort((a, b) => a - b);
  console.log(`${nombre}: falta ${n('falta')}, pasa ${n('pasa')}, resta el rival ${n('resta')}, otros ${R.length - n('falta') - n('pasa') - n('resta')} de ${R.length}; bota entre ${zs[0]?.toFixed(1)} y ${zs[zs.length - 1]?.toFixed(1)} m`);
  return { falta: n('falta'), pasa: n('pasa'), R }; };
console.log(`tu saque, ${N} veces por caso${process.env.ANTES === '1' ? ' (el juego como estaba)' : ''}`);
{ const c = caso('casi sin cargar, joystick abajo', 0.15, -1); ok(c.falta >= N * 0.9, `flojo y hacia abajo no llega a la raya: falta en ${c.falta} de ${N}`); }
{ const c = caso('a tope, joystick arriba', 1, 1); ok(c.pasa >= N * 0.9, `a tope y hacia arriba se pasa: pasa en ${c.pasa} de ${N}`); }
for (const p of [0.15, 0.4, 0.7, 1]) { const c = caso(`fuerza ${p}, joystick quieto`, p, 0); ok(c.falta + c.pasa === 0, `con el joystick quieto y fuerza ${p}, ni falta ni pasa (${c.falta + c.pasa})`); }
for (const a of [-1, 1]) { const c = caso(`media fuerza, joystick ${a < 0 ? 'abajo' : 'arriba'}`, 0.6, a); ok(c.falta + c.pasa === 0, `a media fuerza con el joystick ${a < 0 ? 'abajo' : 'arriba'}, ni falta ni pasa (${c.falta + c.pasa})`); }
// (lo que vale cada una: la falta, tanto del rival; la pasa, se repite y a la segunda es tanto del rival)
{ const r = saque(104729, 0.15, -1, 1); ok(r.out[0]?.que === 'falta' && r.score.rival === 1 && r.score.you === 0, `la falta es tanto del rival (${r.out[0]?.que}; ${r.score.you}-${r.score.rival})`); }
{ const r = saque(104729, 1, 1, 2), q = r.out.map(o => o.que).join(', '); ok(r.out.length === 2 && r.out.every(o => o.que === 'pasa') && r.score.rival === 1 && r.score.you === 0, `dos pasas seguidas: la primera se repite y la segunda es tanto del rival (${q}; ${r.score.you}-${r.score.rival})`); }
console.log(fallos ? `saque con falta y pasa: ${fallos} fallos` : 'saque con falta y pasa: todo correcto'); process.exit(fallos ? 1 : 0);
