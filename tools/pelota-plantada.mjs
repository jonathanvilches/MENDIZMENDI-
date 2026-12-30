// LA MÁQUINA, PLANTADA PARA COGERLA DE AIRE, NO SE VA (28 dic 2026, la revisión golpe a golpe). Estaba en su sitio, quieta y con el gancho o la volea armados, y cuando a la
// pelota le faltaban cuatro décimas salía corriendo dos o tres metros a por el bote; una décima después volvía. Le pasaba en más de la mitad de las que esperaba de aire en
// Normal —75 de 131—: el cuerpo se iba y volvía, y alguna acababa en otro golpe, tarde y con la palma girada. La cuenta de si llegaba le sumaba siempre lo que tarda en
// reaccionar, aunque ya estuviera puesta (src/pelota/game.js, interceptFor). Aquí juegan dos máquinas, sin navegador, y se mira cada vez que una está plantada —a menos de 0,6 m/s y
// con la pelota a menos de 75 cm de donde la va a tocar— entre 0,65 y 0,42 s antes de un golpe de aire: su sitio no se puede ir a más de 1,2 m. Como mucho, una de cada diez.
// Y AL REVÉS, LA QUE NO PUEDE TOCAR, NO LA ESPERA PLANTADA: en el Cuatro y Medio, a un gancho tuyo que le llega de aire a menos de 80 cm del suelo —la máquina no le da a esa altura:
// aireRaso— se tira a por ella, como siempre. Con el primer arreglo se quedaba de pie mirando cómo le pasaba a un palmo: 60 veces en 18 partidos en Fácil (lo vio la revisión del
// mismo 28 dic, antes de publicarlo). Como mucho, 15 de cada 1.000 pelotas. FLAGS=__plantadaSiempre: con aquel primer arreglo (tiene que fallar: 60 de cada 1.000).
// (30 dic 2026: se cuentan las que le pasan DE PIE —parada o andando, a menos de 3 m/s—, que es el fallo. Antes entraban también las que le pasan a la carrera, a contrapié, a
// menos de 80 cm del suelo: esas son un tanto bien ganado. Y la pelota de la prueba medía 10 cm, la del juego antiguo; la de Herri Pilota, 6.)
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
for (const level of process.env.LV ? [] : ['facil', 'normal']) {
  let bolas = 0, pasan = 0, corriendo = 0, estiradas = 0;
  for (let m = 0; m < N * 2; m++) {
    const g = new PelotaGame({ seed: 977 + m * 131, target: 12, level, cuatro: true }); g.superOn = () => false; g.puedeEst = { you: true, rival: true }; g.start(); let h = -1, cerca = 9, va = 0, dio = false;
    for (let t = 0; g.phase !== 'end' && t < 1200; t += 1 / 60) {
      const you = g.players.you, mio = g.phase === 'rally' && g.rally?.turn === 'you', saca = g.phase === 'servePrep' && g.server === 'you', c = mio ? g.interceptFor('you', 6.2, 0.1) : null, inp = { mx: 0, mz: 0, hit: g.phase === 'serveWait' && g.server === 'you' && g.phaseT > 0.6, aimX: 0, aimY: 0, power: 0.6 };
      if (c) { const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz); if (d > 0.3) { inp.mx = dx / d * Math.min(1, d * 1.5); inp.mz = dz / d * Math.min(1, d * 1.5); } }
      if ((mio || saca) && g.hittable('you')) Object.assign(inp, { hit: true, power: 0.95, aimX: 0.85, aimY: 0.2 });   // (siempre de gancho o a la derecha, a tope)
      const antes = g.phase === 'rally' && g.rally?.turn === 'rival' ? g.rally.hits : -1, ev = g.update(1 / 60, inp);
      if (antes >= 0 && antes !== h) { h = antes; cerca = 9; dio = false; bolas++; }
      if (antes >= 0) { const p = g.players.rival, b = g.ball.p; if (p.est) { if (!dio) estiradas++; dio = true; } if (g.rally?.hits !== antes) dio = true; else if (g.rally?.front && b.y < 1.9) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < cerca) { cerca = d; va = Math.hypot(p.vx, p.vz); } } }
      if (ev.some(e => e.type === 'call')) { if (h >= 0 && antes >= 0 && !dio && cerca < 0.9 && ev.find(e => e.type === 'call').winner === 'you') { if (va < 3) pasan++; else corriendo++; } h = -1; } } }
  const bien = bolas >= 100 && pasan <= bolas * 0.015; if (!bien) mal++;
  console.log(`  ${bien ? 'OK ' : 'MAL'} Cuatro y Medio, ${level}: ${bolas} pelotas tuyas a la derecha, le pasan a menos de 90 cm de pie, sin tocarla ni tirarse, ${pasan} (corriendo, ${corriendo}; se tira ${estiradas})`);
}
console.log(mal ? `plantada: ${mal} MAL` : 'plantada: todo correcto'); process.exit(mal ? 1 : 0);
