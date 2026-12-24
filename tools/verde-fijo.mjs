// EL VERDE DE HERRI PILOTA, FIJO (24 dic 2026; el autor, 23 dic: «creo que habría que cambiar la identidad global por un verde como predominante»).
// Herri Pilota va en verde y Herriz Herri, que comparte el código, en su morado (src/ui/temaVerde.js, la regla; tools/tema-vite.mjs, el compilador).
// Esta prueba, sin navegador, vigila lo que haría que volviera el morado sin que nadie lo vea hasta jugar:
//   1) que el enchufe sigue puesto: la clase «verde» en la página, las variables en el estilo, el plugin en el compilador y la clase en el mando;
//   2) que el compilador cambia lo que tiene que cambiar y nada más (un color de un estilo sí; un nombre de elemento como «#fade», no; dos veces, igual);
//   3) que en los archivos de Herri Pilota no hay morados SUELTOS: un '#7b2ff7' fuera de un texto de estilo (va a un lienzo, a la escena 3D o a un
//      valor) no lo ve el compilador y saldría morado. Tiene que ir por verdeDe('#7b2ff7') —import { verdeDe } from '…/ui/temaVerde.js'—.
// Uso: node tools/verde-fijo.mjs   → acaba con «verde: todo correcto» o con la lista de lo que falla. La de pantalla es tools/prueba-verde.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { pasaCss, pasaJs, sueltosDe, temaCss } from './tema-vite.mjs';
const mal = [], lee = (f) => readFileSync(f, 'utf8'), M = (s) => mal.push(s);
// 1) el enchufe
for (const [f, re, que] of [['index.html', /className \+= ' verde'/, 'la clase «verde» que pone la página en Herri Pilota'], ['src/main.js', /import 'virtual:tema-verde\.css'/, 'las variables del verde en el estilo'],
  ['vite.config.js', /plugins: \[temaVerde\(\)/, 'el plugin del verde en el compilador'], ['public/mando/movil.js', /classList\.toggle\('verde', j === 'pilota'\)/, 'la clase «verde» en el mando de Herri Pilota'],
  ['public/manifest-pilota.webmanifest', /"theme_color": "#091f17"/, 'el verde en el manifiesto de Herri Pilota'], ['tiendas/capacitor.config.json', /"backgroundColor": "#091f17"/, 'el verde en el fondo de la app de las tiendas']])
  if (!re.test(lee(f))) M(`${f}: falta ${que}`);
// 2) el compilador
const css = 'a{color:#12052a;background:rgba(20, 9, 44, .92)} #fade { opacity: 0 } #fade.on{opacity:1} .b{color:#ffd166;border-color:#3f37e8}', c1 = pasaCss(css);
if (!c1.includes('var(--tv-12052a,#12052a)') || !c1.includes('rgb(var(--tvc-14092c,20 9 44)/.92)')) M('el compilador no cambia un morado de un estilo: ' + c1);
if (!c1.includes('#fade { opacity: 0 } #fade.on{opacity:1}')) M('el compilador toma «#fade» (un nombre de elemento) por un color: ' + c1);
if (!c1.includes('color:#ffd166;border-color:#3f37e8')) M('el compilador toca el dorado o el azul de equipo: ' + c1);
if (pasaCss(c1) !== c1) M('el compilador, pasado dos veces, no da lo mismo');
const js = "const a = '#7b2ff7'; el.innerHTML = `<i style=\"color:#ff7ac8\"></i><style>#fade{opacity:0}.x{background:#12052a}</style>`;", j1 = pasaJs(js);
if (!j1.includes("const a = '#7b2ff7'")) M('el compilador cambia un color suelto de un .js (no va por estilo: rompería un lienzo o la escena 3D)');
if (!j1.includes('color:var(--tv-ff7ac8,#ff7ac8)') || !j1.includes('background:var(--tv-12052a,#12052a)') || !j1.includes('#fade{opacity:0}')) M('el compilador no pasa bien un estilo escrito en un .js: ' + j1);
const hoja = temaCss(); if (!/^html\.verde\{--tv-/.test(hoja) || !hoja.includes('--tv-12052a:#0a291d') || !hoja.includes('.gx-card.t-plata')) M('la hoja de las variables del verde no sale como debe');
// 3) sin morados sueltos en lo de Herri Pilota. Se quedan como están, a propósito: las flores y los banderines del pueblo (lugar.js, entorno.js) y, en la
// cancha, el acero de la estructura y la ropa del público pintado
const NO = new Set(['src/pelota/lugar.js', 'src/pelota/entorno.js']), VALE = { 'src/pelota/court.js': ['#2a2440', '#d85a8a'] };
const ARCH = [...readdirSync('src/pelota').filter(f => f.endsWith('.js')).map(f => 'src/pelota/' + f), ...readdirSync('src/web').filter(f => /^pilota.*\.js$/.test(f)).map(f => 'src/web/' + f),
  'src/game/torneo.js', 'src/game/entrenamiento.js', 'src/game/rankingPelota.js', 'src/game/carrusel3d.js', 'src/ui/pantalla.js', 'src/ui/ficha.js', 'src/ui/champion.js', 'src/hub/progreso.js', 'src/futbol/liga.js', 'src/main.js'];
for (const f of ARCH) { if (NO.has(f)) continue; for (const [c, trozo] of sueltosDe(lee(f))) if (!(VALE[f] || []).includes(c.toLowerCase())) M(`${f}: morado suelto ${c} (ponlo como verdeDe('${c}')): …${trozo}…`); }
if (mal.length) { console.log('verde: FALLA'); for (const m of mal) console.log('  · ' + m); process.exit(1); }
console.log(`verde: todo correcto (${ARCH.length} archivos de Herri Pilota sin morados sueltos)`);
