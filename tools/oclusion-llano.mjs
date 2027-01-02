// LA SOMBRA DE LOS RINCONES NO RECORRE LO QUE QUEDA FUERA DE SU REJILLA (2 ene 2027; el autor, en «Tu frontón»: «Cuando escoges un acabado, una grada o lo que sea, tarda mucho en cargar»).
// El llano de alrededor de un frontón son triángulos de cientos de metros, y la rejilla (src/pelota/oclusion.js) solo el frontón y dieciséis metros más: se recorrían enteros, punto a punto, y una
// sola pieza paraba la imagen un segundo. Aquí, sin navegador, la misma escena con el llano justo y con el llano enorme:
//  O1 · sale la misma sombra, celda por celda;   O2 · el llano enorme no cuesta mucho más que el justo;   O3 · y ningún paso se pasa de largo: con miles de triángulos en una pieza, se para por el camino.
// Uso: node tools/oclusion-llano.mjs   Acaba con «mal []».
import * as T from 'three';
import { cuentaOclusion, calculaOclusion } from '../src/pelota/oclusion.js';
const mal = [], caja = { x0: -20, x1: 20, y0: -0.8, y1: 13, z0: -20, z1: 50, celda: 0.6 };
/** Un frontis, una pared y el llano, en cuatro trozos que se juntan en el centro: lado, lo que mide */
const escena = (lado) => { const g = new T.Group(), M = new T.MeshStandardMaterial(), pon = (geo, x, y, z) => { const m = new T.Mesh(geo, M); m.position.set(x, y, z); g.add(m); };
  pon(new T.BoxGeometry(10, 10, 0.6), 0, 5, 0); pon(new T.BoxGeometry(0.6, 9, 30), -5, 4.5, 15);
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const q = new T.PlaneGeometry(lado, lado); q.rotateX(-Math.PI / 2); pon(q, a * lado / 2, 0, 15 + b * lado / 2); } return g; };
const mide = (lado) => { let ms = Infinity, r = null; for (let i = 0; i < 3; i++) { const t = performance.now(); r = calculaOclusion(T, escena(lado), caja); ms = Math.min(ms, performance.now() - t); } return { ms, d: r.tex.image.data }; };
mide(60); const justo = mide(60), enorme = mide(1800);
// (las muestras del llano no caen en los mismos puntos según lo que mida: se admite alguna celda suelta, ninguna zona)
let otras = 0; for (let i = 0; i < justo.d.length; i++) if (Math.abs(justo.d[i] - enorme.d[i]) > 8) otras++;
if (otras > justo.d.length * 0.001) mal.push(`O1: con el llano enorme cambian ${otras} celdas de ${justo.d.length}`);
if (enorme.ms > justo.ms * 3 + 20) mal.push(`O2: con el llano enorme tarda ${Math.round(enorme.ms)} ms, y con el justo ${Math.round(justo.ms)}`);
const g = new T.Group(), muchos = new T.Mesh(new T.PlaneGeometry(60, 60, 400, 400), new T.MeshStandardMaterial()); muchos.rotation.x = -Math.PI / 2; muchos.position.z = 15; g.add(muchos);
let pasos = 0; for (const va = cuentaOclusion(T, g, caja); !va.next().done;) pasos++;
const capas = Math.ceil((caja.z1 - caja.z0) / caja.celda) + 4; if (pasos < capas + 3) mal.push(`O3: una pieza de 320.000 triángulos, de un tirón (${pasos} pasos, ${capas} capas)`);
console.log(`llano justo ${Math.round(justo.ms)} ms · enorme ${Math.round(enorme.ms)} ms · celdas distintas ${otras} · pasos ${pasos} (${capas} capas)`); console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
