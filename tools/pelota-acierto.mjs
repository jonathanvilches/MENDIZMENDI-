// ACERTAR A LA PELOTA CON EL BOTÓN (sin gráficos). El autor, 20 dic 2026: «me cuesta mucho golpear la pelota. Aunque le dé al botón de golpeo,
// me cuesta mucho acertar. Tiene que ser mucho más sensible».
// Un jugador de prueba que juega como una persona: mantiene GOLPE mientras le viene la pelota (el pelotari va solo a por ella) y suelta
// cuando cree que le llega —el momento que marca el aro del botón— con un error de tiempo: adelantado, justo o tarde, y con más o menos
// pulso (σ). O juega a toques: se coloca con el joystick y toca el botón. Cuenta, de las pelotas que le tocan, cuántas golpea.
//   node tools/pelota-acierto.mjs            tabla entera
//   node tools/pelota-acierto.mjs viejo      la tabla con el botón de antes del 20 dic (__botonViejo), para comparar
//   node tools/pelota-acierto.mjs fijo       solo comprueba los mínimos (para tools/errores-fijos.mjs): acaba con «Todo correcto» o «FALLO»
import { PelotaGame } from '../src/pelota/game.js';
const FIJO = process.argv[2] === 'fijo', DT = 1 / 60; if (process.argv.includes('viejo')) globalThis.__botonViejo = true;
const gauss = (r) => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / Math.sqrt(0.5); };
function mide({ nivel = 'normal', estilo = 'manten', sesgo = 0, sigma = 0.1, partidos = 6, semilla = 11 }) {
  const T = { turnos: 0, golpes: 0, aire: 0, sinIntento: 0, aMano: 0, golpesMano: 0 };
  for (let m = 0; m < partidos; m++) {
    const g = new PelotaGame({ seed: semilla + m * 17, level: nivel }); g.start();
    let s = (semilla * 7919 + m * 104729) >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    let t = 0, turno = null, antes = '';
    while (g.phase !== 'end' && t < 600) {
      const you = g.players.you, inp = { mx: 0, mz: 0, hit: false, aimX: 0, aimY: 0, power: 0.55 };
      if (g.phase === 'serveWait' && g.server === 'you') inp.hit = g.phaseT > 0.6;
      const mio = g.phase === 'rally' && g.rally?.turn === 'you';
      if (mio && !turno) { turno = { t0: g.clock, err: sesgo + sigma * gauss(rnd), suelta: null, hecho: false, pulsa: g.clock + 0.22 + rnd() * 0.15, otra: null, intentos: 0 }; T.turnos++; }
      if (!mio && turno) { if (!turno.hecho) { if (turno.intentos) T.aire++; else T.sinIntento++; const k = turno.intentos ? 'aire' : turno.suelta == null ? 'sinMomento' : 'noLlego'; (T.porque ||= {})[k] = ((T.porque ||= {})[k] || 0) + 1; if (turno.dMin != null) (T.dist ||= []).push(+turno.dMin.toFixed(2)); } turno = null; }
      if (turno && !turno.hecho && mio && g.rally?.front && g.rally.bounces <= 1) { const b = g.ball.p, d = Math.hypot(b.x - you.x, b.z - you.z); if (b.y > 0.1 && b.y < 2.4 && (turno.dMin == null || d < turno.dMin)) turno.dMin = d; if (g.hittable('you') && !turno.aMano) { turno.aMano = true; T.aMano++; } }
      if (turno && !turno.hecho) {
        // (cuándo cree que le llega: el momento justo que marca el juego —tras el bote si va a botar a su alcance, si no de aire—)
        const ia = you.idealAt || {}, ref = ia.b ?? ia.v; if (ref != null && ref > g.clock - 0.05) turno.suelta = ref + turno.err; else if (turno.suelta == null && g.hittable('you')) turno.suelta = g.clock + Math.max(0, turno.err);   // (sin momento calculado: cuando la ve a mano)
        const sostiene = estilo === 'manten' && g.clock >= turno.pulsa && (turno.otra == null || g.clock >= turno.otra);
        if (estilo === 'manten') { inp.aiming = sostiene; if (sostiene) { inp.cargaPow = 0.55; inp.cargaKind = 'hit'; } } else if (estilo === 'perfecto') {}
        else { const c = g.interceptFor('you', 6.2, 0.1); if (c) { const dx = c.x - you.x, dz = c.z - you.z, d = Math.hypot(dx, dz); if (d > 0.3) { inp.mx = dx / d * Math.min(1, d * 1.5); inp.mz = dz / d * Math.min(1, d * 1.5); } } }
        let toca = turno.suelta != null && g.clock >= turno.suelta && (turno.otra == null || g.clock >= turno.otra + 0.12);
        if (estilo === 'perfecto') { inp.aiming = g.clock >= turno.pulsa; toca = g.hittable('you') && g.clock >= turno.pulsa; }
        if (toca && (estilo !== 'manten' || sostiene)) { inp.hit = true; inp.aiming = false; inp.cargaPow = null; turno.intentos++; turno.otra = g.clock + 0.3 + rnd() * 0.15; turno.suelta = g.clock + 0.3 + rnd() * 0.2; }   // (si falla, otra vez tres o cuatro décimas después, como quien reacciona)
      }
      const ev = g.update(DT, inp); t += DT;
      for (const e of ev) if (e.type === 'hit' && e.who === 'you' && turno && !turno.hecho) { turno.hecho = true; T.golpes++; if (!turno.aMano) { turno.aMano = true; T.aMano++; } T.golpesMano++; }
      antes = g.phase;
    }
  }
  return { ...T, pct: T.turnos ? Math.round(1000 * T.golpes / T.turnos) / 10 : 0, mano: T.aMano ? Math.round(1000 * T.golpesMano / T.aMano) / 10 : 0 };
}
const CASOS = [];
for (const estilo of ['manten', 'toque']) for (const sigma of [0.06, 0.12, 0.2]) for (const sesgo of [-0.3, -0.15, 0, 0.15, 0.3]) CASOS.push({ estilo, sigma, sesgo });
if (process.argv[2] === 'porque') {
  for (const nivel of ['facil', 'normal', 'dificil']) for (const [e, sg] of [['perfecto', 0], ['manten', 0], ['manten', 0.15], ['toque', 0]]) {
    const r = mide({ nivel, estilo: e, sesgo: sg, sigma: 0.08, partidos: 5 }); const d = (r.dist || []).sort((a, b) => a - b);
    console.log(`${nivel} ${e} ${sg}: ${r.mano}% de ${r.aMano} a mano (${r.pct}% de ${r.turnos} turnos) · motivos ${JSON.stringify(r.porque || {})} · distancia mínima de las falladas: ${d.slice(0, 40).join(' ')}`); }
  process.exit(0);
}
if (!FIJO) {
  for (const nivel of ['iniciacion', 'facil', 'normal', 'dificil']) {
    console.log(`\n— nivel ${nivel}: de las pelotas que tuvo a su alcance, % golpeadas (filas: pulso; columnas: suelta 0,30 s antes · 0,15 antes · justo · 0,15 tarde · 0,30 tarde)`);
    for (const estilo of ['manten', 'toque']) for (const sigma of [0.06, 0.12, 0.2]) {
      const fila = [-0.3, -0.15, 0, 0.15, 0.3].map(sesgo => mide({ nivel, estilo, sesgo, sigma, partidos: 4 }));
      console.log(`  ${estilo.padEnd(7)} σ ${sigma.toFixed(2)}  ` + fila.map(r => String(r.mano).padStart(5) + '%').join('  ') + `   (${fila[2].aMano} a mano de ${fila[2].turnos}; al aire ${fila.map(r => r.aire).join('/')})`);
    }
  }
}
// LOS MÍNIMOS QUE QUEDAN FIJOS: quien suelta con un error de hasta dos décimas —antes o después— tiene que golpear casi siempre
let fallos = 0; const ok = (c, m) => { console.log(`  ${c ? 'OK ' : 'FALLO'} ${m}`); if (!c) fallos++; };
console.log('\n— mínimos');
for (const nivel of ['facil', 'normal', 'dificil']) {
  const min = { facil: 97, normal: 96, dificil: 93 }[nivel];
  for (const [nombre, o] of [['manteniendo, justo', { estilo: 'manten', sesgo: 0, sigma: 0.12 }], ['manteniendo, 0,15 s antes', { estilo: 'manten', sesgo: -0.15, sigma: 0.12 }], ['manteniendo, 0,15 s tarde', { estilo: 'manten', sesgo: 0.15, sigma: 0.12 }], ['manteniendo, 0,30 s antes', { estilo: 'manten', sesgo: -0.3, sigma: 0.12 }], ['manteniendo, 0,30 s tarde', { estilo: 'manten', sesgo: 0.3, sigma: 0.12 }], ['a toques, justo', { estilo: 'toque', sesgo: 0, sigma: 0.08 }]]) {
    const r = mide({ nivel, ...o, partidos: 5 }); ok(r.mano >= min, `${nivel} · ${nombre}: golpea ${r.mano} % de las ${r.aMano} que tuvo a su alcance (mínimo ${min} %)`);
  }
}
console.log(fallos ? `FALLO (${fallos})` : 'Todo correcto');
process.exit(fallos ? 1 : 0);
