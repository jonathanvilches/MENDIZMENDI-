// LA MÁQUINA, PLANTADA PARA COGERLA DE AIRE, NO SE VA (28 dic 2026, la revisión golpe a golpe). Estaba en su sitio, quieta y con el gancho o la volea armados, y cuando a la
// pelota le faltaban cuatro décimas salía corriendo dos o tres metros a por el bote; una décima después volvía. Le pasaba en más de la mitad de las que esperaba de aire en
// Normal —75 de 131—: el cuerpo se iba y volvía, y alguna acababa en otro golpe, tarde y con la palma girada. La cuenta de si llegaba le sumaba siempre lo que tarda en
// reaccionar, aunque ya estuviera puesta (src/pelota/game.js, interceptFor). Aquí juegan dos máquinas, sin navegador, y se mira cada vez que una está plantada —a menos de 0,6 m/s y
// con la pelota a menos de 75 cm de donde la va a tocar— entre 0,65 y 0,42 s antes de un golpe de aire: su sitio no se puede ir a más de 1,2 m. Como mucho, una de cada diez.
// Acaba con «plantada: todo correcto».   node tools/pelota-plantada.mjs [partidos por nivel, 6]   FLAGS=__reaccionaSiempre: como antes (tiene que fallar)
import { PelotaGame } from '../src/pelota/game.js';
for (const k of (process.env.FLAGS || '').split(',').filter(Boolean)) globalThis[k] = 1;
const N = +(process.argv[2] || 6), LV = (process.env.LV || 'normal,experto').split(','); let mal = 0;
for (const level of LV) {
  let planta = 0, seVa = 0, aire = 0, golpes = 0, tu = 0, rival = 0;
  for (let m = 0; m < N; m++) {
    const g = new PelotaGame({ seed: 77 + m * 131, target: 12, level }), E = {}; g.superOn = () => false; g.autoplay = true; g.start();
    for (let t = 0; g.phase !== 'end' && t < 2500; t += 1 / 60) {
      for (const e of g.update(1 / 60, {})) if (e.type === 'hit') { golpes++; if (e.volea || e.shot?.volea) aire++; }
      const R = g.rally; if (g.phase !== 'rally' || !R) continue;
      for (const w of ['you', 'rival']) { if (g.side(w) !== R.turn) continue; const k = m + ':' + g.score.you + ':' + g.score.rival + ':' + R.hits, e = E[w]?.k === k ? E[w] : (E[w] = { k, x: null, ido: false }), p = g.players[w];
        if (e.x == null) { const tc = R.serve ? null : g.contactoEn(w, 0.8), q = tc != null ? g.contactoP : null;
          if (q && q.bn < 1 && tc < 0.65 && tc > 0.42 && Math.hypot(p.vx, p.vz) < 0.6 && Math.hypot(q.x - p.x, q.z - p.z) < 0.75) { e.x = p.irA?.x ?? p.x; e.z = p.irA?.z ?? p.z; planta++; }
        } else if (!e.ido && p.irA && Math.hypot(p.irA.x - e.x, p.irA.z - e.z) > 1.2) { e.ido = true; seVa++; } } }
    tu += g.score.you; rival += g.score.rival; }
  const bien = planta >= 25 && seVa <= planta * 0.1; if (!bien) mal++;
  console.log(`  ${bien ? 'OK ' : 'MAL'} ${level}: ${golpes} golpes, ${aire} de aire (tantos ${tu}-${rival}); plantada para cogerla de aire ${planta} veces, se va ${seVa}${planta < 25 ? ' (hacen falta 25)' : ''}`);
}
console.log(mal ? `plantada: ${mal} MAL` : 'plantada: todo correcto'); process.exit(mal ? 1 : 0);
