// ¿RESTA EL RIVAL TODOS LOS SAQUES? (el autor, 30 nov 2026, con su vídeo: «todos los saques que hago a la derecha… el
// contrincante no llega a restar ninguno. Podría ganar el partido simplemente haciendo saques a la derecha»). Con la
// lógica del partido sola (pelota/game.js, sin gráficos), sacas tú muchas veces hacia cada lado (pegado a la pared, al
// medio, hacia la contracancha y del todo a la raya del ancho), flojo, medio y a tope, en cada nivel, y se cuenta cuántos
// resta bien el rival (vuelve buena), cuántos resta mal (a la chapa, fuera…), cuántos se le van a dos botes y cuántos
// son falta o pasa. El saque, como en el juego: mantienes GOLPE
// con la palanca hacia un lado y sueltas (sin piloto automático: el mismo camino que tu dedo, update › serveWait)
// Uso: node tools/saques-resto.mjs [saques por caso=60]   (NIVELES=normal,dificil  AY=palanca arriba/abajo  FICHA=5  CORTADA=1: el saque de cortada  PAREJAS=1  CUATRO=1: el Cuatro y Medio)
import { PelotaGame } from '../src/pelota/game.js';
const N = +(process.argv[2] || 60);
const LADOS = [['pared', -1], ['medio', 0], ['contracancha', 0.55], ['raya del ancho', 1]], FUERZAS = [['flojo', 0.25], ['medio', 0.6], ['a tope', 1]];
const NIVELES = (process.env.NIVELES || 'iniciacion,facil,normal,dificil,experto').split(','), AY = +(process.env.AY || 0), F = +(process.env.FICHA || 3), CORTA = !!process.env.CORTADA;
const ficha = (n) => ({ velocidad: n, agilidad: n, fuerza: n, precision: n });
function un(nivel, ax, pow, seed) {
  const g = new PelotaGame({ mode: 'match', level: nivel, target: 99, seed, autoplay: false, youStats: ficha(F), rivalStats: ficha(3), pairs: !!process.env.PAREJAS, youRole: 'delantero', cuatro: !!process.env.CUATRO });
  g.server = 'you'; g.toServe?.(); if (process.env.CANSADO) { const up = g.update.bind(g); g.update = (dt, i) => { g.players.rival.en = +process.env.CANSADO; return up(dt, i); }; }   // (CANSADO=0.4: el rival cansado todo el rato)
  let t = 0, res = null, sacado = false, dado = false, restado = false;
  const pt0 = g.point.bind(g); g.point = (w, call) => { if (!res) res = w === 'you' ? (call === 'bote' ? 'dos botes' : 'punto:' + call) : 'rival:' + call; return pt0(w, call); };
  while (t < 30 && !res) {
    // (un toque de GOLPE con la palanca hacia ese lado, al empezar; luego nada: tu pelotari, quieto)
    const inp = !dado && g.phase === 'serveWait' ? { [CORTA ? 'cut' : 'hit']: true, power: pow, aimX: ax, aimY: AY } : {};
    if (inp.hit) dado = true;
    const ev = g.update(1 / 60, inp) || []; t += 1 / 60;
    for (const e of ev) {
      if (e.type === 'hit' && e.who === 'you' && !sacado) { sacado = true; un.vel?.push(e.vel); }
      if (e.type === 'hit' && /^rival/.test(e.who) && sacado) restado = true;
    }
    // (restado: ¿vuelve buena del frontis hacia ti, o se le va?)
    if (restado && !res && g.rally?.turn === 'you' && g.rally.front) res = 'resta';
  }
  return res === 'rival:fuera' || res === 'rival:chapa' || res === 'rival:pasa' || res === 'rival:falta' ? res : restado && res?.startsWith('punto') ? 'resto malo' : res || 'nada';
}
un.vel = [];
for (const nivel of NIVELES) {
  console.log(`\n${nivel}`);
  for (const [ln, ax] of LADOS) {
    const fila = [];
    for (const [fn, pow] of FUERZAS) {
      const c = {}; for (let i = 0; i < N; i++) { const r = un(nivel, ax, pow, 1000 + i * 37); const k = r === 'resta' ? 'resta' : /^dos botes/.test(r) ? 'dos botes' : r.startsWith('rival') ? 'falta/pasa' : r; c[k] = (c[k] || 0) + 1; }
      fila.push(`${fn}: resta ${Math.round(100 * (c.resta || 0) / N)} %${c['dos botes'] ? ` · dos botes ${Math.round(100 * c['dos botes'] / N)} %` : ''}${Object.entries(c).filter(([k]) => !['resta', 'dos botes'].includes(k)).map(([k, v]) => ` · ${k} ${Math.round(100 * v / N)} %`).join('')}`);
    }
    console.log(`  ${ln.padEnd(15)} ${fila.join('   |   ')}`);
  }
}
const v = un.vel.sort((a, b) => a - b); console.log(`\nvelocidad del saque: ${Math.round(v[0] * 3.6)}–${Math.round(v[v.length - 1] * 3.6)} km/h`);
