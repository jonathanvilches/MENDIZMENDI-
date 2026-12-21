// LAS MISIONES DE HOY Y LOS LOGROS (src/pelota/misiones.js), sin navegador: que cada día salgan tres distintas y posibles, que se cumplan una sola
// vez, que lo de ayer se borre y lo de siempre no, y que jugando partidos de verdad (la máquina contra la máquina) se vayan cumpliendo.
//   node tools/pelota-misiones.mjs     acaba con «misiones: todo correcto» o «misiones: N MAL»
import { PelotaGame } from '../src/pelota/game.js';
import { medidas, misionesDe, MISIONES, LOGROS, apunta, alDia, llevas, PREMIO_TRES, PREMIO_MISION } from '../src/pelota/misiones.js';
let mal = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'MAL'} ${m}`); if (!c) mal++; };
const dias = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2026, 11, 21) + i * 864e5).toISOString().slice(0, 10).split('-').map(Number).join('-'));
const T = dias.map(misionesDe);
ok(T.every(t => t.length === 3 && new Set(t.map(x => x.k)).size === 3 && t.every(x => x.es && x.eu && x.n > 0)), 'cada día, tres misiones de cosas distintas, en los dos idiomas');
ok(MISIONES.flat().every(m => T.some(t => t.some(x => x.id === m.id))), 'todas salen algún día');
ok(T.every((t, i) => !i || t.some((x, j) => x.id !== T[i - 1][j].id)), 'nunca las mismas tres dos días seguidos');
ok(JSON.stringify(misionesDe('2026-12-21')) === JSON.stringify(misionesDe('2026-12-21')), 'las de un día, siempre las mismas');
const M0 = medidas({ win: true, score: { you: 9, rival: 1 } }, {}); ok([...MISIONES.flat(), ...LOGROS].every(x => x.k in M0 || x.k === 'dias'), 'todo lo que se pide se mide');
ok(new Set(LOGROS.map(l => l.id)).size === LOGROS.length, 'los logros, sin repetir');
// un día entero a mano: se cumplen una vez y las tres dan el premio
const S = {}, d = '2026-12-21', L = misionesDe(d), m = { ...M0 }; for (const x of L) m[x.k] = x.n;
const a = apunta(S, m, d), b = apunta(S, m, d);
ok(a.misiones.length === 3 && a.tres && a.tx >= PREMIO_MISION.reduce((x, y) => x + y) + PREMIO_TRES, 'cumplirlas da su premio y el de las tres');
ok(!b.misiones.length && !b.tres, 'y solo una vez'); alDia(S, '2026-12-22');
ok(!S.ok.length && llevas(S, misionesDe('2026-12-22')[0]) === 0 && S.tot.gana === 2 && S.log.primera, 'al día siguiente, misiones nuevas a cero; los logros se quedan');
// y con partidos de verdad
let hechas = 0, dadas = 0, log = 0, tx = 0; const R = {};
for (let k = 0; k < 20; k++) {
  const g = new PelotaGame({ seed: 31 + k * 97, target: 12, level: k % 2 ? 'normal' : 'facil', autoplay: true }); g.superOn = () => true; g.start(); let t = 0, fin = null;
  while (!fin && t < 1500) { for (const e of g.update(1 / 30, {})) if (e.type === 'end') fin = e; t += 1 / 30; }
  const r = apunta(R, medidas(fin, fin.stats, { nivel: g.level }), dias[k >> 1]); hechas += r.misiones.length; log += r.logros.length; tx += r.tx; dadas += k % 2 ? 3 : 0;
}
console.log(`  20 partidos en 10 días: ${hechas} de ${dadas} misiones, ${log} logros, ${tx} txanponak; lo acumulado ${JSON.stringify(R.tot)}`);
ok(hechas >= 6 && hechas <= 27, 'jugando dos partidos al día se cumplen algunas, no todas');
ok(log >= 2 && log < LOGROS.length, 'los logros van cayendo, sin acabarse');
console.log(mal ? `misiones: ${mal} MAL` : 'misiones: todo correcto'); process.exit(mal ? 1 : 0);
