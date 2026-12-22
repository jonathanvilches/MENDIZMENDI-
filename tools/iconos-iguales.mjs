// LOS ICONOS, IGUALES EN EL MANDO Y EN EL JUEGO (sin gráficos). El autor, 22 dic 2026: «hay iconos que son viejos, hay que unificar toda la identidad
// visual. Hay que poner todos los iconos iguales tanto en el mando como en el juego».
//  · los dibujos de src/ui/iconosTrazo.js y los de public/mando/movil.js (que no se compila y lleva su copia), idénticos uno a uno
//  · en la pelota, la pasaka y el fútbol, y en los botones de atrás, salir y seguir, ninguno de los viejos de madera
//  · el partido (src/pelota/hud.js), sin iconos 3D en sus botones; y el reloj del descanso, el mismo en la pausa
// Uso: node tools/iconos-iguales.mjs        Acaba con «iconos: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'fs';
const lee = (f) => readFileSync(f, 'utf8'), saca = (s) => Object.fromEntries([...(s.match(/const TRAZO = \{\n([\s\S]*?)\n\};/)?.[1] || '').matchAll(/^\s*(\w+): '(.*)',$/gm)].map(m => [m[1], m[2]]));
const J = saca(lee('src/ui/iconosTrazo.js')), M = saca(lee('public/mando/movil.js')), X = lee('src/mando/contextos.js'), H = lee('src/pelota/hud.js'), P = lee('src/ui/pausa.js'); let mal = 0;
const ok = (c, t) => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); }, ks = [...new Set([...Object.keys(J), ...Object.keys(M)])], dif = ks.filter(k => J[k] !== M[k]);
ok(ks.length > 10 && !dif.length, `los ${ks.length} dibujos, iguales en el juego y en el mando${dif.length ? ' — distintos: ' + dif : ''}`);
const viejos = []; for (const m of ['pelota', 'pasaka', 'futbol']) for (const [, , i] of (X.match(new RegExp(`^  ${m}: \\{.*$`, 'm'))?.[0] || '').matchAll(/\['([^']+)', (?:'[^']*'|null), '(\w+)'\]/g)) if (!J[i]) viejos.push(`${m}: ${i}`);
for (const i of ['close', 'back', 'play', 'descanso', 'tackle', 'dive', 'slide']) if (!J[i]) viejos.push(i); ok(!viejos.length, `ningún botón del partido con un icono viejo${viejos.length ? ' — ' + viejos : ''}`);
ok(!/icon3DReady|icons3d/.test(H), 'el partido, sin iconos 3D en sus botones'); ok(P.includes(J.descanso), 'el reloj del descanso, el mismo en la pausa');
console.log(mal ? `iconos: FALLOS: ${mal}` : 'iconos: todo correcto'); process.exit(mal ? 1 : 0);
