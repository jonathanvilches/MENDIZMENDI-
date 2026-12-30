// EL VERDE DE HERRI PILOTA, FIJO (24 dic 2026; el autor, 23 dic: «creo que habría que cambiar la identidad global por un verde como predominante»).
// Herri Pilota va en verde y Herriz Herri, que comparte el código, en su morado (src/ui/temaVerde.js, la regla; tools/tema-vite.mjs, el compilador).
// Esta prueba, sin navegador, vigila lo que haría que volviera el morado sin que nadie lo vea hasta jugar:
//   1) que el enchufe sigue puesto: la clase «verde» en la página, las variables en el estilo, el plugin en el compilador y la clase en el mando;
//   2) que el compilador cambia lo que tiene que cambiar y nada más (un color de un estilo sí; un nombre de elemento como «#fade», no; dos veces, igual);
//   3) que en los archivos de Herri Pilota no hay morados SUELTOS: un '#7b2ff7' fuera de un texto de estilo (va a un lienzo, a la escena 3D o a un
//      valor) no lo ve el compilador y saldría morado. Tiene que ir por verdeDe('#7b2ff7') —import { verdeDe } from '…/ui/temaVerde.js'—.
// Uso: node tools/verde-fijo.mjs   → acaba con «verde: todo correcto» o con la lista de lo que falla. La de pantalla es tools/prueba-verde.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { pasaCss, pasaJs, sueltosDe, temaCss, VERDE_ACTIVO } from './tema-vite.mjs';
import { verde, esDeBoton, esRosa, esMorado } from '../src/ui/temaVerde.js';
const mal = [], lee = (f) => readFileSync(f, 'utf8'), M = (s) => mal.push(s);
// 1) el enchufe. EL VERDE ESTÁ APAGADO desde el 24 dic 2026 (el autor: «Creo que volvería a lo que teníamos antes, al diseño que teníamos ya de base»):
// VERDE_ACTIVO, en tools/tema-vite.mjs. Se vigila que todo vaya a una: apagado, ni la página lleva la clase «verde», ni el mando, y el manifiesto y la app
// arrancan en el morado de siempre; encendido, lo contrario. Un verde a medias —la clase puesta sin las variables, o el arranque en verde y el juego en
// morado— es lo que no puede pasar.
const V = VERDE_ACTIVO, INI = V ? '#091f17' : '#12061f';
for (const [f, re, que, siempre] of [['index.html', /className \+= ' pilota'/, 'la clase «pilota» que pone la página en Herri Pilota', true], ['src/main.js', /import '\.\/hojas\.js'/, 'las hojas de estilo, en su orden (hojas.js)', true], ['src/hojas.js', /import 'virtual:tema-verde\.css'/, 'la hoja del verde (vacía, si está apagado)', true],
  ['vite.config.js', /plugins: \[temaVerde\(\)/, 'el plugin del verde en el compilador (no hace nada, si está apagado)', true],
  ['public/manifest-pilota.webmanifest', new RegExp(`"theme_color": "${INI}"`), `el color de arranque (${INI}) en el manifiesto de Herri Pilota`, true], ['tiendas/capacitor.config.json', new RegExp(`"backgroundColor": "${INI}"`), `el color de arranque (${INI}) en la app de las tiendas`, true]])
  if (!re.test(lee(f))) M(`${f}: falta ${que}`);
if (/className \+= ' verde'/.test(lee('index.html'))) M('index.html pone la clase «verde» a mano: la añade el compilador solo si VERDE_ACTIVO');
if (!V && /classList\.toggle\('verde'/.test(lee('src/mando/movil.js'))) M('el mando pone la clase «verde» con el verde apagado');
if (V && !/classList\.toggle\('verde', j === 'pilota'\)/.test(lee('src/mando/movil.js'))) M('con el verde encendido, al mando le falta su clase «verde» (git show 4aac498a -- public/mando/movil.js)');
// 2) el compilador
const css = 'a{color:#12052a;background:rgba(20, 9, 44, .92)} #fade { opacity: 0 } #fade.on{opacity:1} .b{color:#ffd166;border-color:#3f37e8}', c1 = pasaCss(css);
if (!c1.includes('var(--tv-12052a,#12052a)') || !c1.includes('rgb(var(--tvc-14092c,20 9 44)/.92)')) M('el compilador no cambia un morado de un estilo: ' + c1);
if (!c1.includes('#fade { opacity: 0 } #fade.on{opacity:1}')) M('el compilador toma «#fade» (un nombre de elemento) por un color: ' + c1);
if (!c1.includes('color:#ffd166;border-color:#3f37e8')) M('el compilador toca el dorado o el azul de equipo: ' + c1);
if (pasaCss(c1) !== c1) M('el compilador, pasado dos veces, no da lo mismo');
const js = "const a = '#7b2ff7'; el.innerHTML = `<i style=\"color:#ff7ac8\"></i><style>#fade{opacity:0}.x{background:#12052a}</style>`;", j1 = pasaJs(js);
if (!j1.includes("const a = '#7b2ff7'")) M('el compilador cambia un color suelto de un .js (no va por estilo: rompería un lienzo o la escena 3D)');
if (!j1.includes('color:var(--tv-ff7ac8,#ff7ac8)') || !j1.includes('background:var(--tv-12052a,#12052a)') || !j1.includes('#fade{opacity:0}')) M('el compilador no pasa bien un estilo escrito en un .js: ' + j1);
const hoja = temaCss(); if (!/^html\.verde\{--tv-/.test(hoja) || !hoja.includes('--tv-12052a:#071c14') || !hoja.includes('.gx-card.t-plata')) M('la hoja de las variables del verde no sale como debe');
// 3) sin morados sueltos en lo de Herri Pilota. Se quedan como están, a propósito: las flores y los banderines del pueblo (lugar.js, entorno.js) y, en la
// cancha, el acero de la estructura y la ropa del público pintado
// (con el verde apagado no se mira: un morado suelto es lo que tiene que haber)
const NO = new Set(['src/pelota/lugar.js', 'src/pelota/entorno.js']), VALE = { 'src/pelota/court.js': ['#2a2440', '#d85a8a'] };
const ARCH = [...readdirSync('src/pelota').filter(f => f.endsWith('.js')).map(f => 'src/pelota/' + f), ...readdirSync('src/web').filter(f => /^pilota.*\.js$/.test(f)).map(f => 'src/web/' + f),
  'src/game/torneo.js', 'src/game/entrenamiento.js', 'src/game/rankingPelota.js', 'src/game/carrusel3d.js', 'src/ui/pantalla.js', 'src/ui/ficha.js', 'src/ui/champion.js', 'src/hub/progreso.js', 'src/futbol/liga.js', 'src/main.js'];
if (V) for (const f of ARCH) { if (NO.has(f)) continue; for (const [c, trozo] of sueltosDe(lee(f))) if (!(VALE[f] || []).includes(c.toLowerCase())) M(`${f}: morado suelto ${c} (ponlo como verdeDe('${c}')): …${trozo}…`); }
// 4) CON CONTRASTE (24 dic 2026; el autor: «tienes que tener algún contraste con el verde porque si no queda todo demasiado plano y cuesta muchísimo
// leer», y al ver un botón mitad amarillo: «No me gusta eso que estás haciendo con ese amarillo en los botones»). Sin navegador se vigila la regla:
//   · la letra blanca se lee sobre cualquier fondo de botón del código: 4,5:1 o más (con la primera regla del verde bajaba a 3:1)
//   · el rosa que destaca va en verde neón (el autor: «tienes que tener como más verdes neones»), nunca en amarillo; en el degradado de un botón, el verde
//     claro del botón, que aguanta la letra blanca
{ const luz = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }, conBlanco = (c) => 1.05 / (luz(c) + 0.05);
  const tono = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (!d) return -1; return (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; }, sat = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 510; return M === m ? 0 : (M - m) / 255 / (1 - Math.abs(2 * l - 1)); };
  const vistos = new Map(), anda = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = d + '/' + f.name; if (f.isDirectory()) { if (!/assets|node_modules/.test(f.name)) anda(p); } else if (/\.(js|css)$/.test(f.name)) for (const m of lee(p).matchAll(/#([0-9a-fA-F]{6})\b/g)) vistos.set(m[1].toLowerCase(), p); } }; anda('src');
  let botones = 0, rosas = 0; const amarillo = (c) => { const h = tono(c); return h >= 25 && h <= 75 && sat(c) > 0.35; };
  for (const [k, donde] of vistos) { const c = [0, 2, 4].map(i => parseInt(k.slice(i, i + 2), 16)); if (!esMorado(...c)) continue;
    if (esDeBoton(...c)) { botones++; const r = conBlanco(verde(...c)); if (r < 4.5) M(`la letra blanca no se lee sobre el botón #${k} pasado a verde: ${r.toFixed(2)}:1, y hacen falta 4,5 (${donde})`); }
    if (esRosa(...c)) { rosas++; const g = verde(...c, 'g'), f = verde(...c, 'f'), t = verde(...c);
      if (conBlanco(g) < 4.5) M(`la letra blanca no se lee sobre el rosa #${k} de un degradado de botón pasado a verde: ${conBlanco(g).toFixed(2)}:1`);
      if (amarillo(g) || amarillo(f) || amarillo(t)) M(`el rosa #${k} sale amarillo (${amarillo(g) ? 'en un degradado de botón' : amarillo(f) ? 'en un fondo liso' : 'de tinta'}): lo que destaca va en verde neón, no en amarillo`);
      if (luz(f) < 0.3) M(`el rosa #${k} de un fondo liso no sale claro: la letra oscura que lleva encima no se leería (hace falta una luz de 0,3: 4,5:1 con el verde oscuro)`);
      if (sat(c) > 0.8 && !(tono(t) >= 125 && tono(t) <= 165 && sat(t) > 0.8 && luz(t) > 0.55)) M(`el rosa #${k} de tinta no sale en verde neón (sale #${t.map(v => v.toString(16).padStart(2, '0')).join('')})`); } }   // (los rosas apagados —#d8b4d2— salen en un verde pálido: no cuentan)
  if (botones < 20 || rosas < 20) M(`la prueba del contraste ha mirado pocos colores (${botones} de botón y ${rosas} rosas): no vale`);
  const c2 = pasaCss('.a{background:linear-gradient(100deg,#ff4fc8,#7b2ff7);color:#ff4fc8}.d{background:#ff7ac8;color:#2a0638}.f{border:1px solid #ff2bd6}');
  if (!c2.includes('linear-gradient(100deg,var(--tvg-ff4fc8,#ff4fc8),var(--tv-7b2ff7,#7b2ff7))')) M('el compilador no distingue el rosa del degradado de un botón (tendría que ir por --tvg-): ' + c2);
  if (!c2.includes('.d{background:var(--tvf-ff7ac8,#ff7ac8)')) M('el compilador no distingue el rosa de un fondo liso (tendría que ir por --tvf-): ' + c2);
  if (!c2.includes('color:var(--tv-ff4fc8,#ff4fc8)') || !c2.includes('solid var(--tv-ff2bd6,#ff2bd6)')) M('el compilador no deja en tinta el rosa de una letra o de un filo: ' + c2);
  if (pasaCss(c2) !== c2) M('el compilador, pasado dos veces sobre un degradado de botón, no da lo mismo');
  const hoja2 = temaCss(); if (!/--tvg-[0-9a-f]{6}:#/.test(hoja2) || !/--tvf-[0-9a-f]{6}:#/.test(hoja2)) M('la hoja de variables no lleva las de los fondos (--tvg-, --tvf-)'); }
if (mal.length) { console.log('verde: FALLA'); for (const m of mal) console.log('  · ' + m); process.exit(1); }
console.log(`verde: todo correcto (${ARCH.length} archivos de Herri Pilota sin morados sueltos)`);
