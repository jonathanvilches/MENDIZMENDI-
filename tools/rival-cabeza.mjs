// ¿PIENSA EL RIVAL? (el autor, 30 nov 2026: «al rival también hay que aplicarle una lógica, que él pueda ser más autónomo
// en pensamiento de juego»; pelota/cabeza.js). Partidos enteros con la lógica sola (pelota/game.js, sin gráficos): juegas
// tú con el piloto, pero con manías (MANIA): 'saque' (sacas siempre de cortada a la derecha, a tope, como en el vídeo del
// autor), 'ancho' (además, casi todo lo mandas al ancho), 'nada' (el piloto tal cual). Contra el rival con su cabeza y
// sin ella (o.sinCabeza), en el mismo sorteo de partidos. Cuenta los tantos de cada uno, cuántos de tus saques resta y lo
// que el rival te ha leído (los avisos que te daría tu botillero).
// Uso: node tools/rival-cabeza.mjs [partidos=24]   (NIVEL=normal  MANIA=saque|ancho|nada  TANTOS=12)
import { PelotaGame } from '../src/pelota/game.js';
const N = +(process.argv[2] || 24), NIVEL = process.env.NIVEL || 'normal', MANIA = process.env.MANIA || 'ancho', TANTOS = +(process.env.TANTOS || 12);
function partido(seed, sinCabeza) {
  const g = new PelotaGame({ mode: 'match', level: NIVEL, target: TANTOS, seed, autoplay: true, sinCabeza, youStats: { velocidad: 3, agilidad: 3, fuerza: 3, precision: 3 }, rivalStats: { velocidad: 3, agilidad: 3, fuerza: 3, precision: 3 } });
  const ai0 = g.aiShot.bind(g), r = g.rnd;
  g.aiShot = (who) => {
    if (who !== 'you' || MANIA === 'nada') return ai0(who);
    if (g.phase === 'servePrep') return { aim: { x: 1, y: 0 }, drop: 'cortada', pow: 1 };
    if (MANIA === 'ancho' && r() < 0.7) return { aim: { x: 0.75 + r() * 0.2, y: r() < 0.3 ? 0.5 : 0 }, drop: false, pow: 0.5 + r() * 0.4 };
    return ai0(who);
  };
  const lect = [], saques = { tuyos: 0, restados: 0 }; let sacas = false;
  g.start?.(); g.toServe();
  for (let t = 0; g.phase !== 'end' && t < 6000; t += 1 / 60) {
    for (const e of g.update(1 / 60, {}) || []) {
      if (e.type === 'lectura') lect.push(`${e.que}:${e.dato}`);
      if (e.type === 'hit' && e.who === 'you' && e.shot === 'saque') { saques.tuyos++; sacas = true; }
      else if (e.type === 'hit' && sacas) { if (e.who === 'rival') saques.restados++; sacas = false; }
      if (e.type === 'call') sacas = false;
    }
  }
  return { you: g.score.you, rival: g.score.rival, lect, saques, rx: g.cab.rival?.restoX() ?? 0 };
}
for (const sin of [true, false]) {
  let you = 0, rival = 0, gana = 0, st = 0, sr = 0, rx = 0; const L = {};
  for (let i = 0; i < N; i++) { const p = partido(4000 + i * 101, sin); you += p.you; rival += p.rival; if (p.rival > p.you) gana++; st += p.saques.tuyos; sr += p.saques.restados; rx += p.rx; for (const l of p.lect) L[l] = (L[l] || 0) + 1; }
  console.log(`${sin ? 'sin cabeza' : 'con cabeza'}: el rival gana ${gana} de ${N} · tantos ${rival}–${you} · resta ${Math.round(100 * sr / Math.max(1, st))} % de tus saques${sin ? '' : ` · se corre al restar ${(rx / N).toFixed(2)} m`}${Object.keys(L).length ? ` · te lee: ${Object.entries(L).map(([k, v]) => `${k} (${v})`).join(', ')}` : ''}`);
}
