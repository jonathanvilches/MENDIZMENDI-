// LA HORA DEL PARTIDO (sin gráficos). El autor, 22 dic 2026: «me parece bien que se haga de noche, pero luego no puede hacerse de día tan rápido.
// Un partido de pelota puede durar 2, 3 horas. No da para que se haga de día». El día seguía corriendo a su paso, uno entero cada 16 minutos.
//  · empiece a la hora que empiece, un partido avanza tres horas como mucho, y un cuarto de hora de juego, entre dos y tres
//  · empezado de tarde o de noche, nunca llega al amanecer (las seis), dure lo que dure
//  · el partido pone su reloj al empezar y lo quita al acabar (game/fronton.js), y mientras lo hay no manda otra velocidad (world/sky.js)
// Uso: node tools/hora-partido.mjs        Acaba con «hora: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'fs';
const S = readFileSync('src/world/sky.js', 'utf8'), F = readFileSync('src/game/fronton.js', 'utf8'); let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); };
const m = S.match(/export const relojPartido = (.+);/), reloj = m && (0, eval)(m[1]); ok(!!reloj, 'el reloj del partido existe');
const avanza = (t0, seg) => { const R = reloj(t0); let t = t0; for (let i = 0; i < seg * 10; i++) if (t < R.hasta) t = Math.min(R.hasta, t + 0.1 * R.vel); return t; };
for (const h of [13, 14.5, 16, 17.2, 18.9, 20, 22, 23.4, 23.9, 1, 4]) { const q = avanza(h, 900) - h, f = avanza(h, 7200);
  ok(q <= 3 && f - h <= 3.001 && (h > 20 || h < 5 || q >= 2) && f < 24 && (h > 5 || f <= 5), `desde las ${h}: en 15 minutos, ${q.toFixed(1)} h; y dure lo que dure, hasta las ${f.toFixed(1)}`); }
const L = F.match(/window\.__hora \?\? \(OB && !OB\.focos \? \[([\d., ]+)\] : \[([\d., ]+)\]\)/) || [], arr = L[2]?.split(',').map(Number) || [], sinFocos = L[1]?.split(',').map(Number) || [];   // (sinFocos: en el frontón de tu pueblo, mientras no le pongas focos)
ok(sinFocos.length > 2 && sinFocos.every(h => h >= 9 && avanza(h, 7200) <= 16), `en el frontón de tu pueblo sin focos, se juega de día: ${sinFocos.join(', ')}`); ok(arr.length > 2 && arr.every(h => h >= 12 && h < 20), `las horas de empezar: ${arr.join(', ')}`);
ok(arr.some(h => avanza(h, 600) > 19.2 && h < 18.5), 'en alguno anochece jugando');
ok(/G\.sky\.reloj = relojPartido\(G\.sky\.time\)/.test(F) && /function quitaLuzCancha\([^)]*\) \{[^}]*Object\.assign\(G\.sky, \{ reloj: null/.test(F) && /quitaLuzCancha\(G, relojAntes\)/.test(F), 'el partido pone su reloj al empezar y lo quita al acabar');
ok(/if \(this\.reloj\) \{[^\n]*\}\s*else if \(!frozen\) this\.time = /.test(S), 'mientras hay reloj, el día no corre a otra velocidad');
console.log(mal ? `hora: FALLOS: ${mal}` : 'hora: todo correcto'); process.exit(mal ? 1 : 0);
