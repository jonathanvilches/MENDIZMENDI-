// Rehace src/util/simplificador.js desde node_modules/meshoptimizer/meshopt_simplifier.js: el mismo código, como fábrica (nuevoSimplificador).
import { readFileSync, writeFileSync } from 'fs';
const src = readFileSync('node_modules/meshoptimizer/meshopt_simplifier.js', 'utf8'), A = 'var MeshoptSimplifier = (function () {', Z = '})();\n\nexport { MeshoptSimplifier };';
const i = src.indexOf(A); if (i < 0 || !src.trimEnd().endsWith(Z)) throw new Error('el simplificador ha cambiado: revisar a mano');
const viejo = readFileSync('src/util/simplificador.js', 'utf8'), cab = viejo.slice(0, viejo.indexOf('// This file is part of meshoptimizer'));
writeFileSync('src/util/simplificador.js', cab + src.slice(0, i) + 'export function nuevoSimplificador() {\n\treturn (function () {' + src.slice(i + A.length, src.trimEnd().length - Z.length) + '})();\n}\n');
console.log('hecho');
