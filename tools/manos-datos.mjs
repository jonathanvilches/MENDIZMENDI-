// LAS MANOS DEL PELOTARI, LA CUENTA (29 dic 2026; el autor: «suele pasar que los pelotaris sufren de dolor en las manos… debe descansar… tiene que ponerse más taco»). Sin navegador:
//  · N1 un partido normal no llega a doler; cuatro seguidos sin parar, sí; con una jornada de descanso entre medias, no;
//  · N2 con más taco se carga menos y con menos, más; los tacos gastados protegen menos, y en el descanso se rehacen;
//  · N3 la mano que duele pega más flojo y afina menos, pero nunca menos de cuatro quintas partes de su fuerza: nunca impide jugar;
//  · N4 el juego: sin manos (la máquina, el uno contra uno, los retos y la demostración), igual que siempre; con ellas, solo cargan los golpes tuyos;
//  · N5 la temporada: cuatro tramos, y al acabar el año empieza otra; todo en su sitio después de guardar.
// Uso: node tools/manos-datos.mjs   Acaba con «mal []».
import './cargador-node.mjs';
const { Manos, DUELE, TACOS } = await import('../src/pelota/manos.js'), { PelotaGame } = await import('../src/pelota/game.js'), { temporada, juegaJornada, descansaJornada, JORNADAS, TRAMOS } = await import('../src/game/temporada.js');
const mal = [], ok = (c, t) => { if (!c) mal.push(t); console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); }, r2 = (x) => Math.round(x * 100) / 100;
// un partido de 40 tantos: dos tercios con la derecha, unos tres golpes tuyos por tanto
let s = 7; const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const partido = (M, { fuerza = 0.5, descansos = 0 } = {}) => { for (let t = 0; t < 40; t++) { if (descansos && t && t % Math.floor(40 / (descansos + 1)) === 0) M.rehace(); if (t % 2) M.golpe('d', 0.5, { saque: true }); for (let i = 0; i < 3; i++) M.golpe(azar() < 0.66 ? 'd' : 'i', Math.min(1, Math.max(0, fuerza + (azar() - 0.5) * 0.5))); } return M; };
{ const M = partido(new Manos()); ok(M.dolor.d < DUELE && M.dolor.d > 0.1, `N1 un partido normal: derecha ${r2(M.dolor.d)}, izquierda ${r2(M.dolor.i)}`);
  let d = { dcha: 0, izq: 0 }; for (let i = 0; i < 4; i++) { const m = partido(new Manos({ ...d, taco: 1 }), { fuerza: 0.65 }); d = { dcha: Math.max(0, m.dolor.d - 0.15), izq: Math.max(0, m.dolor.i - 0.15) }; } ok(d.dcha >= DUELE, `N1 cuatro seguidos pegando fuerte: ${r2(d.dcha)}`);
  let e = { dcha: 0, izq: 0 }; for (let i = 0; i < 4; i++) { const m = partido(new Manos({ ...e, taco: 1 }), { descansos: 3 }); e = { dcha: Math.max(0, m.dolor.d - 0.15 - 0.42), izq: Math.max(0, m.dolor.i - 0.57) }; } ok(e.dcha < 0.1, `N1 y descansando entre partido y partido: ${r2(e.dcha)}`); }
{ const L = TACOS.map((_, i) => { s = 7; return partido(new Manos({ taco: i })).dolor.d; }); ok(L[0] > L[1] && L[1] > L[2], `N2 finos ${r2(L[0])}, normales ${r2(L[1])}, gruesos ${r2(L[2])}`); const M = partido(new Manos()), u = M.uso.d, d = M.dolor.d; M.rehace(); ok(u > 0.2 && M.uso.d === 0 && M.dolor.d < d, `N2 en el descanso, tacos nuevos (iban gastados al ${Math.round(u * 100)} %)`); }
{ const M = new Manos({ dcha: 1, taco: 1 }); ok(M.fuerza('d') >= 0.8 && M.fuerza('d') < 0.9 && M.tino('d') > 0.05 && M.fuerza('i') === 1, `N3 del todo cargada: ${Math.round(M.fuerza('d') * 100)} % de fuerza; la otra, entera`); }
{ const nuevo = (o) => new PelotaGame({ mode: 'match', target: 22, seed: 5, ...o }), m = () => new Manos({ dcha: 0.2 });
  ok(nuevo({ dos: true, manos: m() }).manos === null && nuevo({ reto: 'diana', manos: m() }).manos === null && nuevo({}).manos === null, 'N4 uno contra uno, retos y sin ellas: ninguna');
  const juega = (o) => { const g = nuevo(o); g.autoplay = true; g.superOn = () => false; g.start(); for (let i = 0; i < 9000 && g.score.you + g.score.rival < 6; i++) g.update(1 / 30, {}); return g; }, a = juega({}), M = m(), b = juega({ manos: M });
  ok(a.score.you + a.score.rival > 0 && JSON.stringify(a.score) === JSON.stringify(b.score) && M.dolor.d === 0.2, `N4 en la demostración, el mismo partido con ellas y sin ellas (${a.score.you}-${a.score.rival})`); }
{ const e0 = temporada(); ok(e0.temporada === 1 && e0.jornada === 1 && e0.tramo.id === 'cuatro' && !e0.duele, `N5 al empezar: temporada ${e0.temporada}, jornada ${e0.jornada}, ${e0.tramo.es}`); const e1 = juegaJornada({ d: 0.6, i: 0.2 }, 2); ok(e1.dcha === 0.45 && e1.izq === 0.05 && e1.taco === 2 && e1.duele && e1.jornada === 2, 'N5 un partido: la mano, algo curada, y los tacos que llevabas'); const e2 = descansaJornada(); ok(e2.dcha < 0.05 && !e2.duele && e2.seguidos === 0, 'N5 una jornada de descanso');
  const vistos = new Set(); for (let i = 0; i < JORNADAS; i++) vistos.add(descansaJornada().tramo.id); const f = temporada(); ok(f.temporada === 2 && vistos.size === TRAMOS.length, `N5 al cabo de ${JORNADAS} jornadas, temporada ${f.temporada}`); }
console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
