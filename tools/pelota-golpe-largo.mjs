// Pelota: MÁS POTENCIA EN TU GOLPE (tools/pelota-golpe-largo.mjs; tools/pelota-potencia.mjs es otra, más vieja) (24 dic 2026; el autor: «si conseguimos una buena postura y llegar con toda la energía y golpear, podemos llegar hasta el
// rebote. Ahora mismo se queda un poco flojo. Hay que darle más potencia al golpe»). A tope botaba hacia el cuadro 6 y medio —23,7 m— desde cualquier sitio,
// y al rebote solo llegaba con el joystick casi arriba del todo. Sin gráficos, con el golpe de verdad (game.js, strike) y la física de la pelota:
//   · a tope y bien dado, con el joystick quieto, bota pasado el cuadro 7 (24,5 m) y antes del 8;
//   · cuanta más carga, más largo y más deprisa: un toque, a medias, al 80 % y a tope, cada uno más que el anterior;
//   · a tope, bien dado y bien colocado, con el joystick un poco hacia arriba: al rebote (da en la pared de atrás);
//   · y sigue siendo de vez en cuando (21 dic: «alguna vez… pero es raro»): mal dado, o al 80 %, o con el joystick quieto, no llega.
//   · el golpe de la máquina no cambia: a tope, antes del cuadro 7.
//   · Y CON LA PALANCA ARRIBA DEL TODO, LA PELOTA NO SE VA DEL FRONTÓN (26 dic 2026, auditoría): ese mismo golpe —a tope, bien dado, bien colocado— con la palanca
//     a 0,6 o arriba del todo salía a 190-200 km/h, daba en lo alto del frontis y cruzaba el fondo a 14-28 m de altura: «¡fuera!»… y el tanto, para ti. La pared de
//     atrás era «todo lo que hay detrás de los 36 m»: la pelota que la pasaba por arriba aparecía, al bajar, pegada a su cara, y por eso la cuenta de «jugada buena»
//     la daba por buena. Aquí: con la palanca a 0,6 y a 1, desde 12, 16 y 22 m, la pelota no pasa del rebote y sigue viva; la que pasa por encima de la pared de
//     atrás no vuelve a aparecer; y si alguien la manda por encima sin botar, el tanto es del otro.
// ANTES=1: el golpe como estaba: tiene que fallar. ANTES=2: la pared de atrás como estaba: tiene que fallar. Acaba con «potencia: todo correcto».
if (process.env.ANTES === '1') globalThis.__golpeFlojo = true;
if (process.env.ANTES === '2') globalThis.__fondoTraga = true;
const { PelotaGame } = await import('../src/pelota/game.js'), { Ball, predict } = await import('../src/pelota/physics.js'), { COURT } = await import('../src/pelota/rules.js');
let fallos = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'FALLO'} ${m}`); if (!c) fallos++; };
const nuevo = (auto) => { const g = new PelotaGame({ seed: 5, target: 9, level: 'normal', youStats: { fuerza: 3, agilidad: 3, velocidad: 3 } }); g.start(); g.phase = 'rally'; g.rally = { hits: 4, turn: 'you', front: true, bounces: 1 }; g.autoplay = !!auto; return g; };
const sale = (g, z, q, ay, pow) => { const r = g.strike('you', q, { x: 0, y: ay }, false, pow, true, { x: 0, y: 1, z }, { volea: false }), b = new Ball(); b.set(r.p, r.v); b.spin = r.spin; const pr = predict(b, 6, 1 / 120);
  const f1 = pr.events.find(e => e.type === 'floor' && e.n === 1), f2 = pr.events.find(e => e.type === 'floor' && e.n === 2), bk = pr.events.find(e => e.type === 'back' && !e.over);   // (over: la pasa por encima, no la toca)
  return { z: f1?.z ?? 0, v: Math.hypot(r.v.x, r.v.y, r.v.z), rebote: !!bk && (!f2 || bk.t < f2.t), shot: r.shot }; };
const g = nuevo(false), C7 = COURT.CUADRO * 7, C8 = COURT.CUADRO * 8, m = (x) => x.toFixed(1);
console.log(`tu golpe${process.env.ANTES === '1' ? ' (como estaba)' : ''}`);
for (const z of [12, 18, 24]) { const r = sale(g, z, 0.9, 0, 1); ok(r.z > C7 + 0.3 && r.z < C8, `a tope y bien dado desde ${z} m, con el joystick quieto, bota pasado el cuadro 7 y antes del 8 (${m(r.z)} m; el 7 está a ${m(C7)})`); }
{ const R = [0, 0.5, 0.8, 1].map(p => sale(g, 18, 0.9, 0, p)); ok(R.every((r, i) => !i || (r.z > R[i - 1].z + 1.5 && r.v > R[i - 1].v + 2)), `cuanta más carga, más largo y más deprisa (${R.map(r => `${m(r.z)} m a ${r.v.toFixed(0)} m/s`).join(' · ')})`); }
for (const z of [12, 18, 24]) { const r = sale(g, z, 0.9, 0.3, 1); ok(r.shot === 'rebote' && r.rebote, `a tope, bien dado y con el joystick un poco hacia arriba, desde ${z} m llega al rebote (${r.shot}${r.rebote ? ', da en la pared de atrás' : ', no llega a la pared de atrás'})`); }
{ const mal = sale(g, 18, 0.7, 0.3, 1), medio = sale(g, 18, 0.9, 0.3, 0.8), quieto = sale(g, 18, 0.9, 0, 1), lejos = sale(g, 30, 0.9, 0.3, 1);
  ok(mal.shot !== 'rebote' && medio.shot !== 'rebote' && quieto.shot !== 'rebote' && lejos.shot !== 'rebote', `sigue siendo de vez en cuando: mal dado (${mal.shot}), al 80 % (${medio.shot}), con el joystick quieto (${quieto.shot}) o desde el fondo (${lejos.shot}) no va al rebote`); }
{ const a = nuevo(true), r = sale(a, 18, 0.9, 0, 1); ok(r.z < C7, `el golpe de la máquina no cambia: a tope bota antes del cuadro 7 (${m(r.z)} m)`); }
console.log('la palanca arriba del todo, la pared de atrás y la izquierda');
// (el golpe de verdad, en el juego andando, con la máquina del otro lado quieta: hasta dónde llega la pelota y qué se canta)
const vuela = (z, ay) => { const j = nuevo(false); j.rally = { striker: 'rival', turn: 'you', front: true, bounces: 1, hits: 4 }; j.ball.p = { x: 0, y: 1, z }; j.ball.v = { x: 0, y: 0, z: 0 }; Object.assign(j.players.rival, { x: 0, z: 14, cool: 1 }); j.driveAI = () => {};
  j.strike('you', 0.9, { x: 0, y: ay }, false, 1); const shot = j.events.find(e => e.type === 'hit')?.shot; j.events.length = 0; let zmax = 0, alto = 0, canto = null, rebote = false, salto = 0, zp = j.ball.p.z;
  for (let t = 0; t < 9 && !canto; t += 1 / 120) { j.players.rival.cool = 1; j.update(1 / 120, {}); const b = j.ball.p; zmax = Math.max(zmax, b.z); alto = Math.max(alto, b.y); salto = Math.max(salto, zp - b.z); zp = b.z; for (const e of j.events) { if (e.type === 'back' && e.live) rebote = true; if (e.type === 'call') canto = e; } j.events.length = 0; }
  return { shot, zmax, alto, rebote, canto: canto?.call, gana: canto?.winner, salto }; };
for (const ay of [0.6, 1]) { const R = [12, 16, 22].map(z => vuela(z, ay));
  ok(R.every(r => r.shot === 'rebote' && r.zmax <= COURT.REBOTE + 0.2 && r.canto === 'bote' && r.gana === 'you'), `a tope, bien dado y con la palanca ${ay === 1 ? 'arriba del todo' : 'a 0,6'}, desde 12, 16 y 22 m la pelota no se va del frontón y sigue viva (${R.map(r => `llega a ${m(r.zmax)} m, sube a ${m(r.alto)}${r.rebote ? ', da en el rebote' : ''}: ${r.canto}`).join(' · ')}; el rebote, a ${COURT.REBOTE})`); }
{ // (la física sola: una pelota que pasa por encima de la pared de atrás no vuelve a aparecer pegada a ella)
  const b = new Ball(); b.set({ x: 0, y: 13, z: 30 }, { x: 0, y: 3, z: 16 }); const out = []; let pasa = 0, toca = 0, atras = 0, zp = b.p.z; for (let t = 0; t < 5; t += 1 / 120) { out.length = 0; b.step(1 / 120, out); for (const e of out) if (e.type === 'back') { if (e.over) pasa++; else toca++; } atras = Math.max(atras, zp - b.p.z); zp = b.p.z; }
  ok(pasa === 1 && !toca && atras < 0.05 && b.p.z > COURT.REBOTE + 5, `la pelota que pasa por encima de la pared de atrás se ha ido: lo avisa una vez (${pasa}), no la toca (${toca}) y no vuelve hacia la cancha (lo más que retrocede de una imagen a otra, ${m(atras)} m; acaba a ${m(b.p.z)} m)`);
  // (y la pared izquierda, igual: la que la pasa por encima volaba hasta 10 m fuera y, al bajar, aparecía pegada a ella)
  { const b2 = new Ball(); b2.set({ x: -2, y: 8, z: 20 }, { x: -9, y: 9, z: 3 }); let pasa2 = 0, toca2 = 0, vuelve = 0, xp = b2.p.x; for (let t = 0; t < 4; t += 1 / 120) { out.length = 0; b2.step(1 / 120, out); for (const e of out) if (e.type === 'left') { if (e.over) pasa2++; else toca2++; } vuelve = Math.max(vuelve, b2.p.x - xp); xp = b2.p.x; }
    ok(pasa2 === 1 && !toca2 && vuelve < 0.05 && b2.p.x < -COURT.W / 2 - 1, `y la que pasa por encima de la pared izquierda, igual: lo avisa una vez (${pasa2}), no la toca después (${toca2}) y no vuelve hacia la cancha (lo más que vuelve de una imagen a otra, ${m(vuelve)} m; acaba a ${m(-COURT.W / 2 - b2.p.x)} m de la pared, por fuera)`); }
  // (y en el juego: mandada por encima sin botar, larga, para el otro)
  const j = nuevo(false); j.rally = { striker: 'you', turn: 'rival', front: true, bounces: 0, hits: 4 }; j.driveAI = () => {}; j.ball.set({ x: 0, y: 12, z: 28 }, { x: 0, y: 3, z: 18 }); j.events.length = 0; let canto = null;
  for (let t = 0; t < 6 && !canto; t += 1 / 120) { j.update(1 / 120, {}); for (const e of j.events) if (e.type === 'call') canto = e; j.events.length = 0; }
  ok(canto && canto.winner === 'rival' && canto.call === 'largo', `la que tú mandas por encima de la pared de atrás sin botar es larga y el tanto es del otro (${canto ? canto.call + ', para ' + canto.winner : 'no se canta'})`); }
console.log(fallos ? `potencia: ${fallos} fallos` : 'potencia: todo correcto'); process.exit(fallos ? 1 : 0);
