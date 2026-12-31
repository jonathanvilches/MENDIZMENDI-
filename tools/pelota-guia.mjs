// CÓMO SE GOLPEA, EN DIBUJOS (src/pelota/guia.js): que estén los diez golpes, con su dibujo, su botón y sus palabras, en castellano y en euskera, con
// botones y con teclas, y sin nada roto dentro (un «undefined» o un número imposible en un dibujo no da error: solo sale mal).
//   node tools/pelota-guia.mjs
import { guiaHtml, guiaTitulo, cssGuia } from '../src/pelota/guia.js';
import { TEXT } from '../src/pelota/rules.js';
let mal = 0; const ok = (c, t) => { if (!c) { mal++; console.log('  MAL', t); } };
const ids = (h) => [...h.matchAll(/class="gg-c gg-(\w+)"/g)].map(m => m[1]).join();
let base = null;
for (const l of ['es', 'eu']) {
  const h = guiaHtml(TEXT[l], { eu: l === 'eu' }), q = l;   // (cada tarjeta lleva las tres maneras —su botón, su tecla y su botón del mando de consola— y se ve la de lo que se use: src/mando/control.js. 31 dic 2026)
  ok((h.match(/class="gg-c /g) || []).length === 10, `${q}: no son diez golpes`); ok(!/undefined|NaN|null|\[object/.test(h), `${q}: algo sin definir`);
  ok((h.match(/<b>[^<]+<\/b><small>[^<]{6,}<\/small>/g) || []).length === 10, `${q}: falta un nombre o su explicación`);
  for (const k of ['hit', 'cut', 'drop', 'sprint']) ok(h.includes(`>${TEXT[l][k]}<`), `${q}: el botón «${TEXT[l][k]}» no lleva su nombre del partido`);
  for (const k of ['hitKey', 'cutKey', 'dropKey', 'sprintKey']) ok(h.includes(`>${TEXT[l][k] || TEXT.es[k]}<`), `${q}: falta la tecla ${TEXT[l][k] || TEXT.es[k]}`);
  ok((h.match(/class="gg-m de-con"><kbd class="gg-k" data-bt="[0127]">/g) || []).length === 10, `${q}: algún golpe sin su botón del mando de consola`);
  base ??= ids(h); ok(ids(h) === base, `${q}: los golpes no van en el mismo orden`);
  const L = TEXT[l].pausa?.guia; ok(L?.[0] === guiaTitulo(l === 'eu') && L[1], `${l}: la fila de la pausa no se llama igual que la guía`);
}
ok(cssGuia.length > 500, 'sin estilos');
console.log(mal ? `guía: ${mal} MAL` : 'guía: todo correcto'); process.exit(mal ? 1 : 0);
