// Pelota: MÁS POTENCIA EN TU GOLPE (tools/pelota-golpe-largo.mjs; tools/pelota-potencia.mjs es otra, más vieja) (24 dic 2026; el autor: «si conseguimos una buena postura y llegar con toda la energía y golpear, podemos llegar hasta el
// rebote. Ahora mismo se queda un poco flojo. Hay que darle más potencia al golpe»). A tope botaba hacia el cuadro 6 y medio —23,7 m— desde cualquier sitio,
// y al rebote solo llegaba con el joystick casi arriba del todo. Sin gráficos, con el golpe de verdad (game.js, strike) y la física de la pelota:
//   · a tope y bien dado, con el joystick quieto, bota pasado el cuadro 7 (24,5 m) y antes del 8;
//   · cuanta más carga, más largo y más deprisa: un toque, a medias, al 80 % y a tope, cada uno más que el anterior;
//   · a tope, bien dado y bien colocado, con el joystick un poco hacia arriba: al rebote (da en la pared de atrás);
//   · y sigue siendo de vez en cuando (21 dic: «alguna vez… pero es raro»): mal dado, o al 80 %, o con el joystick quieto, no llega.
//   · el golpe de la máquina no cambia: a tope, antes del cuadro 7.
// ANTES=1: el golpe como estaba: tiene que fallar. Acaba con «potencia: todo correcto».
if (process.env.ANTES === '1') globalThis.__golpeFlojo = true;
const { PelotaGame } = await import('../src/pelota/game.js'), { Ball, predict } = await import('../src/pelota/physics.js'), { COURT } = await import('../src/pelota/rules.js');
let fallos = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'FALLO'} ${m}`); if (!c) fallos++; };
const nuevo = (auto) => { const g = new PelotaGame({ seed: 5, target: 9, level: 'normal', youStats: { fuerza: 3, agilidad: 3, velocidad: 3 } }); g.start(); g.phase = 'rally'; g.rally = { hits: 4, turn: 'you', front: true, bounces: 1 }; g.autoplay = !!auto; return g; };
const sale = (g, z, q, ay, pow) => { const r = g.strike('you', q, { x: 0, y: ay }, false, pow, true, { x: 0, y: 1, z }, { volea: false }), b = new Ball(); b.set(r.p, r.v); b.spin = r.spin; const pr = predict(b, 6, 1 / 120);
  const f1 = pr.events.find(e => e.type === 'floor' && e.n === 1), f2 = pr.events.find(e => e.type === 'floor' && e.n === 2), bk = pr.events.find(e => e.type === 'back');
  return { z: f1?.z ?? 0, v: Math.hypot(r.v.x, r.v.y, r.v.z), rebote: !!bk && (!f2 || bk.t < f2.t), shot: r.shot }; };
const g = nuevo(false), C7 = COURT.CUADRO * 7, C8 = COURT.CUADRO * 8, m = (x) => x.toFixed(1);
console.log(`tu golpe${process.env.ANTES === '1' ? ' (como estaba)' : ''}`);
for (const z of [12, 18, 24]) { const r = sale(g, z, 0.9, 0, 1); ok(r.z > C7 + 0.3 && r.z < C8, `a tope y bien dado desde ${z} m, con el joystick quieto, bota pasado el cuadro 7 y antes del 8 (${m(r.z)} m; el 7 está a ${m(C7)})`); }
{ const R = [0, 0.5, 0.8, 1].map(p => sale(g, 18, 0.9, 0, p)); ok(R.every((r, i) => !i || (r.z > R[i - 1].z + 1.5 && r.v > R[i - 1].v + 2)), `cuanta más carga, más largo y más deprisa (${R.map(r => `${m(r.z)} m a ${r.v.toFixed(0)} m/s`).join(' · ')})`); }
for (const z of [12, 18, 24]) { const r = sale(g, z, 0.9, 0.3, 1); ok(r.shot === 'rebote' && r.rebote, `a tope, bien dado y con el joystick un poco hacia arriba, desde ${z} m llega al rebote (${r.shot}${r.rebote ? ', da en la pared de atrás' : ', no llega a la pared de atrás'})`); }
{ const mal = sale(g, 18, 0.7, 0.3, 1), medio = sale(g, 18, 0.9, 0.3, 0.8), quieto = sale(g, 18, 0.9, 0, 1), lejos = sale(g, 30, 0.9, 0.3, 1);
  ok(mal.shot !== 'rebote' && medio.shot !== 'rebote' && quieto.shot !== 'rebote' && lejos.shot !== 'rebote', `sigue siendo de vez en cuando: mal dado (${mal.shot}), al 80 % (${medio.shot}), con el joystick quieto (${quieto.shot}) o desde el fondo (${lejos.shot}) no va al rebote`); }
{ const a = nuevo(true), r = sale(a, 18, 0.9, 0, 1); ok(r.z < C7, `el golpe de la máquina no cambia: a tope bota antes del cuadro 7 (${m(r.z)} m)`); }
console.log(fallos ? `potencia: ${fallos} fallos` : 'potencia: todo correcto'); process.exit(fallos ? 1 : 0);
