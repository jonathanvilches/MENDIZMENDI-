// LA CAMISETA COLORADA, LA MISMA DE TODOS (10 dic 2026). El autor: «todos tienen que tener la misma camiseta azul y roja, con el mismo patrón
// de camiseta, no vale que sean diferentes». La camiseta la dibuja el juego (src/actors/camisetaReal.js) con los datos de cada punto del
// cuerpo (_CAMISETA: dónde acaba; _ESTAMPA: su sitio en la tela) y los colores del material (extras.camiseta: el fondo, las manchas del
// camuflaje y la raya; desde el 21 dic 2026, el fondo y la franja del pecho, que va en «puntos»). Para un pelotari nuevo, los datos se sacan una vez con la azul (tools/pelotari-camiseta.mjs mide en su textura de
// Meshy, que es azul, dónde va la camiseta) y la colorada es ese mismo modelo con los colores de la colorada del de rizos: así las dos son
// iguales en todo menos el color. (Medida con la colorada, en su textura azul no encontraba la camiseta: salía mitad roja y mitad azul.)
// Uso: node tools/pelotari-colorada.mjs <azul.glb> <colorada.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const [,, ENT, SAL] = process.argv;
// (los de la colorada del de rizos, src/assets/meshy/pelotari_nuevo_rojo.glb; los de la azul, para comprobar que de verdad es la azul)
const AZUL = { color: [0, 0.5294, 0.9176], puntos: [0.0157, 0.3059, 0.7137], raya: [0.7765, 0.5098, 0.2118], ancho: 0.01 };
const ROJA = { color: [0.8157, 0.1882, 0.1725], puntos: [0.698, 0.1333, 0.1294], raya: [0.7765, 0.5098, 0.2118], ancho: 0.01 };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(ENT); let n = 0;
for (const m of d.getRoot().listMaterials()) { const e = m.getExtras() || {}; if (!e.camiseta) continue;
  if (Math.abs(e.camiseta.color[2] - AZUL.color[2]) > 0.05) console.warn(`aviso: ${m.getName()} no lleva la camiseta azul de siempre`, JSON.stringify(e.camiseta));
  m.setExtras({ ...e, camiseta: { ...ROJA } }); n++; }
if (!n) throw new Error('sin camiseta dibujada por el juego (extras.camiseta): pasa antes tools/pelotari-camiseta.mjs');
await io.write(SAL, d); console.log(`colorada: ${n} materiales con los colores de la colorada → ${SAL}`);
