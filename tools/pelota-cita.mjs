// LA CITA DE LA MANO Y LA PELOTA, EN EL JUEGO (sin gráficos; 23 dic 2026; el autor: «Cómo calcula el cuerpo, el golpeo, el contacto con la pelota, es la base del
// juego. Si esto no está bien, el juego no está bien»). El cuerpo lleva la mano a donde el juego dice que se va a tocar la pelota —game.js, contactoEn—. Aquí,
// en partidos de la máquina y de una persona de mentira que suelta el botón antes, a tiempo o tarde:
//  · dónde dice que se tocará, una imagen antes, y dónde se toca: la mitad, a menos de 6 cm; nueve de cada diez, a menos de 30. (Antes, 16-26 cm la mitad: la previsión de la
//    pelota iba dos centésimas adelantada, y la máquina pegaba con otra regla que la que decía)
//  · soltando pronto, el golpe espera a que la pelota llegue a la mano: la mitad, a menos de 75 cm del cuerpo (antes, 1,27 m: en cuanto entraba en el alcance)
//  · y no por eso es más fácil ni más difícil: devuelve más de siete de cada diez y no pega al aire
// Uso: node tools/pelota-cita.mjs   Acaba con «cita: todo correcto» (unos 6 s). VIEJO=1: con lo de antes, tiene que fallar
if (process.env.VIEJO) { globalThis.__contactoViejo = 1; globalThis.__golpeYa = 1; }
const { PelotaGame } = await import('../src/pelota/game.js'); let mal = 0; const falla = (t) => { mal++; console.log('FALLO ' + t); }, dec = (L, k) => { L = L.slice().sort((a, b) => a - b); return L[Math.min(L.length - 1, Math.floor(L.length * k))] ?? NaN; };
{ const T = []; for (let sd = 1; sd <= 5; sd++) { const g = new PelotaGame({ level: 'normal', seed: sd }); g.start(); g.autoplay = true; g.target = 99; const ant = {};
    for (let i = 0; i < 60 * 110; i++) { for (const e of g.update(1 / 60, {}) || []) if (e.type === 'hit' && ant[e.who] && g.phase === 'rally') { const c = ant[e.who]; T.push(Math.hypot(e.x - c.x, e.y - c.y, e.z - c.z)); }
      for (const w of ['you', 'rival']) ant[w] = g.phase === 'rally' && g.contactoEn(w, 0.5) != null ? { ...g.contactoP } : null; } }
  console.log(`la máquina: ${T.length} golpes; de donde se dijo a donde se tocó, la mitad a ${(dec(T, 0.5) * 100).toFixed(0)} cm y nueve de cada diez a ${(dec(T, 0.9) * 100).toFixed(0)}`);
  if (T.length < 80) falla('pocos golpes, no prueba nada'); if (dec(T, 0.5) > 0.06 || dec(T, 0.9) > 0.3) falla('el juego no sabe dónde se va a tocar la pelota'); }
for (const [nom, r0, r1] of [['pronto', 0.1, 0.25], ['a tiempo', 0, 0.08], ['tarde', -0.1, -0.02]]) { let turnos = 0, golpes = 0, aire = 0; const d = [];
  for (let sd = 1; sd <= (+process.env.SEM || 14); sd++) { let z = sd * 991; const rnd = () => (z = (z * 1664525 + 1013904223) >>> 0) / 4294967296, g = new PelotaGame({ level: 'normal', seed: sd * 13 }); g.autoplay = false; g.target = 99; g.start(); let k = null, r = 0, ya = false, ideal = null, ax = 0;
    for (let i = 0; i < 60 * 130; i++) { const R = g.rally, mio = g.phase === 'rally' && R?.turn === 'you', sirvo = /^serve/.test(g.phase) && g.serverP() === 'you'; let inp = { aimX: 0, aimY: 0, hit: sirvo && i % 40 === 0, power: 0.6 };
      if (mio) { const q = `${R.hits}/${g.score.you}/${g.score.rival}`; if (k !== q) { k = q; r = r0 + rnd() * (r1 - r0); ya = false; ideal = null; turnos++; ax = rnd() * 1.4 - 0.7; } const ti = g.idealIn('you'), t = ti ? ti.b ?? ti.v : null; if (t > 0.03) ideal = g.clock + t;
        const suelta = !ya && ideal != null && ideal - g.clock <= r; if (suelta) ya = true; inp = { aimX: ax, aimY: 0.1, aiming: !ya, cargaKind: 'hit', cargaPow: 0.6, power: 0.6, hit: suelta }; }
      for (const e of g.update(1 / 60, inp) || []) { if (e.type === 'hit' && e.who === 'you' && e.shot !== 'saque') { golpes++; d.push(Math.hypot(e.x - g.players.you.x, e.z - g.players.you.z)); } if (e.type === 'whiff' && !e.libre) aire++; } } }
  console.log(`soltando ${nom}: devuelve ${(golpes / turnos * 100).toFixed(0)} % de ${turnos}, al aire ${aire}; la toca a ${(dec(d, 0.5) * 100).toFixed(0)} cm del cuerpo la mitad, y a ${(dec(d, 0.9) * 100).toFixed(0)} nueve de cada diez`);
  if (golpes / turnos < 0.7) falla(`soltando ${nom}, solo devuelve el ${(golpes / turnos * 100).toFixed(0)} %`); if (aire > turnos * 0.03) falla(`soltando ${nom}, ${aire} golpes al aire`); // (LEJOS DEL CUERPO: pronto o a tiempo, la mitad a menos de 75 cm. Tarde, a menos de 90: la pelota ya ha pasado —a 10 m/s, seis centésimas son 60 cm— y se
  // la alcanza con el brazo estirado —18 cm de hombro y 75 de brazo—; medido con 28 partidos el 23 dic 2026, 82 cm. Acercar más al jugador —ponerlo 45 cm
  // detrás de la pelota en vez de 25— la dejaba en 72, pero «a toques, justo» bajaba al 93 % en Fácil —tools/pelota-acierto.mjs, mínimo 97—, y eso manda.
  // Con 7 partidos la cifra bailaba 4 cm arriba y abajo: ahora, 14; SEM=28 para medir fino)
  const lim = nom === 'tarde' ? 0.9 : 0.75; if (dec(d, 0.5) > lim) falla(`soltando ${nom}, la toca lejos del cuerpo: ${dec(d, 0.5).toFixed(2)} m la mitad (como mucho ${lim})`); }
console.log(mal ? `cita: FALLOS: ${mal}` : 'cita: todo correcto'); process.exit(mal ? 1 : 0);
