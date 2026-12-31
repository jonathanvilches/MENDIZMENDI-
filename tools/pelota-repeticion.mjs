// EN LA REPETICIÓN SE VE A LOS DOS (31 dic 2026). El plano de abajo se acerca al que da el golpe que decide; si el otro estaba lejos, lo dejaba fuera de la imagen más de la mitad del
// rato: en uno de cada cien tantos con el móvil tumbado o en el ordenador, y en uno de cada seis con el móvil de pie. En un solo tanto —el que mira prueba-repe.mjs— casi nunca se veía.
// Aquí se juegan partidos enteros de máquina contra máquina y se traza la cámara de cada tanto, en las tres pantallas (src/pelota/repeticion.js, caminoBajo).
// Uso: node tools/pelota-repeticion.mjs [partidos=8]      Acaba con «repetición: todo correcto».
import { PelotaGame } from '../src/pelota/game.js';
import { COURT } from '../src/pelota/rules.js';
import { ritmo, caminoBajo } from '../src/pelota/repeticion.js';
const N = +(process.argv[2] || 8), bajo = [COURT.W / 2 + 0.6, 0.85, 1.4], G = 180 / Math.PI, PANTALLAS = [['móvil tumbado', 844 / 390], ['ordenador', 1280 / 720], ['móvil de pie', 390 / 844]], mal = [];
const poco = PANTALLAS.map(() => []), pega = PANTALLAS.map(() => []); let tantos = 0;
/** Un tanto grabado, visto por la cámara: qué parte del rato sale cada pelotari */
function mira(W, td, q, asp) {
  const T = W.map(f => f.ts), C = caminoBajo(bajo, T, W.map(f => f.P), q, td, asp), ve = { you: 0, rival: 0 }; let s = 0;
  for (let k = 0; k < W.length; k++) {
    const c = C.mira(k), dt = 1 / 60 / ritmo(T[k], td), az = Math.atan2(c[3] - c[0], c[5] - c[2]), h = Math.atan(Math.tan(c[6] / 2 / G) * asp); s += dt;
    for (const w in ve) { const [x, z] = W[k].P[w], a = Math.atan2(x - c[0], z - c[2]) - az; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < h) ve[w] += dt; }
  }
  return [Math.min(ve.you, ve.rival) / s, ve[q] / s];
}
for (let m = 0; m < N; m++) {
  const g = new PelotaGame({ mode: 'match', target: 12, level: ['facil', 'normal', 'dificil'][m % 3], autoplay: true, seed: 9001 * (m + 2) + 5 }); g.superOn = () => false; g.start();
  let F = [], t = 0, call = null, td = null, q = null;
  for (let s = 0; s < 60 * 1500 && g.phase !== 'end'; s++) {
    const ev = g.update(1 / 60, {}); t += 1 / 60; F.push({ ts: t, ph: g.phase, P: { you: [g.players.you.x, g.players.you.z], rival: [g.players.rival.x, g.players.rival.z] } });
    for (const e of ev) { if (e.type === 'hit' && call == null) { td = t; q = e.who; } if (e.type === 'call') call = t; }
    if (call == null || t - call < 1.5) { if (F.length > 1500) F = F.slice(-1200); continue; }
    if (td != null) {
      const t0 = Math.min(td - 3, call - 3.4), W = F.slice(Math.max(0, F.findIndex(f => f.ts >= t0 && !/^serve/.test(f.ph))));
      // (los tantos en que alguien pasa junto a la cámara no se ven desde aquí: match.js, trazaCamara)
      if (W.length > 200 && !W.some(f => Object.values(f.P).some(([a, b]) => Math.hypot(a - bajo[0], b - bajo[2]) < 4))) { tantos++; PANTALLAS.forEach(([, asp], i) => { const [a, b] = mira(W, td, q, asp); poco[i].push(a); pega[i].push(b); }); }
    }
    F = []; call = null; td = null;
  }
}
if (tantos < 60) mal.push(`solo ${tantos} tantos: no vale como prueba`);
PANTALLAS.forEach(([nom, asp], i) => {
  const peor = Math.min(...poco[i]), menos = poco[i].filter(x => x < 0.5).length / poco[i].length, p = (x) => Math.round(x * 100);
  console.log(`${nom}: ${tantos} tantos; el que menos sale, el ${p(peor)} % del rato en el peor y menos de la mitad en el ${(menos * 100).toFixed(1)} % de los tantos; el que pega, nunca menos del ${p(Math.min(...pega[i]))} %`);
  if (asp > 1 && peor < 0.55) mal.push(`${nom}: en un tanto, uno de los dos solo sale el ${p(peor)} % del rato`);
  if (menos > 0.02) mal.push(`${nom}: en ${(menos * 100).toFixed(1)} de cada cien tantos, uno de los dos falta más de la mitad del rato`);
  if (asp > 1 && Math.min(...pega[i]) < 0.9) mal.push(`${nom}: al que pega se le pierde de vista`);
});
console.log(mal.length ? 'MAL ' + JSON.stringify(mal) : 'repetición: todo correcto'); process.exit(mal.length ? 1 : 0);
