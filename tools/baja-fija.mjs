// A TODA CARRERA, LA CADERA NO BAJA DE MÁS (sin navegador; 27 dic 2026, publicación 232). Vigila src/actors/bajaCorre.js, que le dice a bajaAPor (glbChar.js)
// hasta dónde puede bajar la cadera para un golpe según lo que corre el pelotari, y que glbChar.js lo use:
//  · esprintando (6 m/s o más), los topes de antes de la 231: la cadera, a 62 cm del suelo o más, y 36 cm de bajada como mucho. Con los de la 231 —54 y 44—
//    las piernas de la carrera no cabían y la rodilla daba un bote (prueba-ritmo R5: «LowL:baja: rival RightLeg a 36 m/s»);
//  · frenando (3,5 m/s o menos), la bajada entera de la 231: 54 cm y 44 —doblar las rodillas en vez de tumbar la espalda: prueba-posturas, P26—;
//  · entre medias, de uno a otro sin escalones; y el saque, como siempre (62 cm y 44).
//  · Y EL PIE QUE VA EN EL AIRE, CON LA CADERA (28 dic 2026, publicación 234): el que pisa se queda donde pisa; el que va alto baja con ella, sin escalones, sin meterse
//    en el suelo y sin quedar pegado a la cadera —a 15 cm o más por debajo si iba a 30 o más—: la rodilla daba la vuelta entera, a 42-48 m/s (prueba-ritmo R5).
// Uso: node tools/baja-fija.mjs      Acaba con «baja: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'node:fs'; import { dirname, resolve, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'); let mal = 0; const fallo = (t) => { mal++; console.log('FALLO ' + t); }, casi = (a, b) => Math.abs(a - b) < 1e-9;
const { topesBaja, BAJA, devuelvePie, PIE } = await import(join(R, 'src/actors/bajaCorre.js'));
for (const v of [6, 7, 8.1, 12]) { const t = topesBaja(v); if (t.min < 0.62 - 1e-9 || t.cad > 0.36 + 1e-9) fallo(`a ${v} m/s la cadera puede bajar hasta ${(t.min * 100).toFixed(0)} cm del suelo y ${(t.cad * 100).toFixed(0)} de bajada: esprintando, 62 y 36 como mucho`); }
for (const v of [0, 1.5, 3.5]) { const t = topesBaja(v); if (!casi(t.min, 0.54) || !casi(t.cad, 0.44)) fallo(`a ${v} m/s los topes son ${t.min} y ${t.cad}: frenando, 0,54 y 0,44 (la bajada entera de la 231)`); }
{ let a = topesBaja(3.5); for (let v = 3.6; v <= 6.001; v += 0.1) { const t = topesBaja(v); if (t.min < a.min - 1e-9 || t.cad > a.cad + 1e-9 || t.min - a.min > 0.01 || a.cad - t.cad > 0.01) fallo(`entre 3,5 y 6 m/s hay un escalón a ${v.toFixed(1)} m/s`); a = t; } }
{ const s = topesBaja(8, true); if (!casi(s.min, 0.62) || !casi(s.cad, 0.44)) fallo(`el saque ya no lleva sus topes de siempre: ${s.min} y ${s.cad}`); }
{ const t = topesBaja(8, false, true); if (!casi(t.min, BAJA.minGolpe) || !casi(t.cad, BAJA.cad)) fallo('«sinV» ya no deja el juego como en la 231 (hace falta para comparar)'); }
{ for (const h of [0.1, 0.25, 0.36, 0.44]) for (const H of [0.8, 0.9, 1]) { if (H - h < 0.5) continue; let a = 0; for (let f = 0.04; f <= H; f += 0.01) { const f2 = f - h + devuelvePie(h, f, H), donde = `con la cadera a ${(H * 100).toFixed(0)} cm y ${(h * 100).toFixed(0)} de bajada, el pie a ${(f * 100).toFixed(0)}`;
    if (f <= PIE.suelo && !casi(f2, f)) fallo(`${donde}: pisa y se mueve ${((f2 - f) * 100).toFixed(1)} cm`); if (f2 < Math.min(f, 0.09) - 1e-9) fallo(`${donde}: se mete en el suelo (${(f2 * 100).toFixed(1)} cm)`);
    if (f2 < a - 1e-9 || f2 - a > 0.05) fallo(`${donde}: un escalón, de ${(a * 100).toFixed(1)} a ${(f2 * 100).toFixed(1)}`); if (H - f >= 0.3 && H - h - f2 < 0.15) fallo(`${donde}: queda a ${((H - h - f2) * 100).toFixed(0)} cm de la cadera`); a = f2; } }
  if (!casi(devuelvePie(-0.1, 0.5, 0.9), -0.1)) fallo('con la cadera subiendo, el pie ya no se queda donde estaba'); }
// (y el cuerpo lo usa: con lo que corre el pelotari, y pasa los dos topes a bajaAPor)
const g = readFileSync(join(R, 'src/actors/glbChar.js'), 'utf8');
if (!/import \{[^}]*\btopesBaja\b[^}]*\} from '\.\/bajaCorre\.js'/.test(g)) fallo('glbChar.js ya no trae topesBaja de bajaCorre.js');
if (!/topesBaja\(char\.speed/.test(g)) fallo('glbChar.js ya no pide los topes con lo que corre el pelotari (char.speed)');
if (!/bajaAPor\(dt, va \? \{ min: [^,]*tb\.min, cad: tb\.cad,/.test(g)) fallo('glbChar.js ya no pasa a bajaAPor los dos topes (min y cad) que da topesBaja');
if (!/Math\.min\(Q\.cad \?\? BAJO\.cad, \(Q\.I\.c \?\? 0\.95\) - \(Q\.min \?\? BAJO\.min\)\)/.test(g)) fallo('bajaAPor ya no cuenta la bajada con los topes que le pasan (Q.cad y Q.min)');
if (!/devuelvePie\(ST\.h, /.test(g)) fallo('bajaAPor ya no baja con la cadera el pie que va en el aire (devuelvePie)');
console.log(mal ? `baja: FALLOS: ${mal}` : 'baja: todo correcto'); process.exit(mal ? 1 : 0);
