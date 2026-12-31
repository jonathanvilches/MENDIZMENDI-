// EL COMIENZO DEL PARTIDO, UN SOLO DISEÑO (30 dic 2026; el autor: «Hay que revisar todas las páginas que van desde que empieza el partido… cada una tiene un diseño diferente… Hay que
// unificar todos los diseños y sobre todo aprovechar bien los espacios de cada dispositivo»). Monta las páginas de verdad (src/pelota/comienzo.js, con su estilo) —la carga, la ventana de
// antes del partido y sus opciones, la elección de material y el sorteo— en cada caso, en castellano y en euskera, con «Alto contraste» y con «Textos grandes», y en cada pantalla, del
// móvil de 320 a la tele, y mide:
//   I1 ningún texto pisa a otro, ni a una carta, ni al botón de al lado     I2 nada se sale ni se corta, ni una palabra por la mitad     I3 la letra, de 12 px o más, y los botones, de 38 px o más
//   I4 la composición: el mismo margen a los dos lados; las dos cartas, igual de grandes, a la misma altura y a la misma distancia de su lado; el título, en el centro; los dos datos, uno a cada
//      lado; y aire entre bloque y bloque     I5 se aprovecha la pantalla: las cartas llenan el alto que hay o el ancho que les toca
//   I6 de un paso a otro, lo que se repite no se mueve: la carga y la ventana de antes, con las cartas, el título y los datos en el mismo sitio; y el botón que manda, siempre en el suyo (en el sorteo, en el centro: I4)
//   I7 el aire («en euskera todavía el texto se junta demasiado… que respire todo el diseño, tanto en euskera como en castellano»): entre dos textos, seis décimas de la letra como poco, y seis
//      píxeles entre un texto y una carta o un botón que no es suyo     I8 el azul y el rojo se funden, sin línea ni corte («da igual, si hay líneas, colores, todas las transiciones tienen que ser muy suaves»)
// Con npx vite. Por partes: TAM=844x390,390x844 (con una i detrás, con los márgenes de un iPhone: la muesca a los lados y la raya de abajo) · CASO=previa,material · FOTOS=carpeta guarda una imagen de cada uno.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { TINTA, escalon } from './tinta.mjs';
const URL = (process.env.URL || 'http://127.0.0.1:5197').replace(/\/$/, ''), FOTOS = process.env.FOTOS || '', mal = [], errores = [];
const TAM = (process.env.TAM || '844x390i,390x844i,844x390,740x330,667x331,568x320,932x430,390x844,390x664,360x640,320x568,430x932,1024x768,768x1024,1280x720,1366x650,1920x1080').split(',');
const BASE = ['carga', 'carga-larga', 'carga-parejas', 'previa', 'previa-torneo', 'previa-larga', 'previa-parejas', 'previa-rey', 'previa-reto', 'ops', 'ops-reglas', 'ops-guia', 'material', 'material-tres', 'sorteo', 'sorteo-largo', 'sorteo-cae'];
const TODOS = [...BASE, ...BASE.map(c => `${c}:eu`), ...['alto-contraste', 'textos-grandes'].flatMap(m => ['previa', 'previa-larga', 'previa-parejas', 'ops', 'material-tres', 'sorteo'].map(c => `${c}:eu:${m}`))], pide = process.env.CASO ? process.env.CASO.split(',') : null;
const CASOS = pide ? TODOS.filter(c => pide.includes(c.split(':')[0]) || pide.includes(c)) : TODOS;
if (!CASOS.length) { console.log('mal ["ningún caso con ese nombre"]'); process.exit(1); }
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

// (dentro de la página: monta un caso, con los textos del juego)
const monta = async ([caso, eu]) => {
  const C = await import('/src/pelota/comienzo.js'), { pastillas } = await import('/src/pelota/cartel.js'), { TEXT, LEVEL_ORDER } = await import('/src/pelota/rules.js'), { bolaSVG } = await import('/src/pelota/bola.js'), { guiaHtml } = await import('/src/pelota/guia.js');
  const t = TEXT[eu ? 'eu' : 'es'], [que, var_ = ''] = caso.split('-'), dos = /parejas/.test(caso), larga = /larg/.test(caso), col = { you: 'azul', rival: 'rojo' }, st = (a, b, c) => ({ fuerza: a, agilidad: b, velocidad: c });
  const N = dos ? [['Iñigo', 'Oihana'], ['Amaia', 'Xabier']] : larga ? [['Bartolomé'], ['Maialen']] : [['Iñigo'], ['Amaia']], pueblo = larga ? 'Donamaria' : 'Lesaka';
  const lado = (i, c) => ({ col: c, cartas: N[i].map((n, j) => C.cartaDe({ name: n, town: i ? 'Leitza' : pueblo, stats: st(3 + i, 4, 3), color: c, role: dos ? ['delantero', 'zaguero'][j] : 'mano', you: !i && !j }, eu, { attr: 'data-pel-ficha="x"', tag: 'button' })) }), you = lado(0, 'azul'), rival = lado(1, 'rojo');
  const torneo = /torneo|parejas|larga/.test(caso), kick = torneo ? (dos ? (eu ? 'Bigarren mailako Binakakoa' : 'Parejas de Aficionados') : eu ? 'Bigarren mailako Lau eta Erdikoa' : 'Cuatro y Medio de Aficionados') : '', titulo = torneo ? (eu ? 'Final-laurdenak' : 'Cuartos de final') : /rey/.test(caso) ? (eu ? 'Pistako erregea' : 'El rey de la pista') : eu ? 'Partida librea' : 'Partido libre';
  const nombre = larga ? (eu ? 'Doneztebeko San Miguel frontoia · Doneztebe' : 'Frontón cubierto de San Martín de Unx') : dos ? 'Beotibar · Tolosa' : eu ? 'Lesaka' : 'Frontón de Lesaka', F = C.trozosFronton(nombre, eu), D = t.dur;
  const base = { you, rival, kick, titulo, tantos: { n: /rey/.test(caso) ? 7 : 22, que: C.queCuenta(eu, /rey/.test(caso)) }, fronton: { ...F, det: F.de.join(' · ') } };
  let h;
  if (que === 'carga') h = C.carga({ ...base, filas: torneo ? 2 : 3, espera: eu ? 'Frontoia prestatzen…' : 'Preparando el frontón…' });
  else if (que === 'previa' || que === 'ops') {
    const E = C.elige, R = t.reto, L = t.levels || {}, tab = { ops: 0, reglas: 1, guia: 2 }[var_ || que] ?? 0, pane = (i, c, d) => `<div class="ini-pane ${c}" data-pane="${i}"${tab === i ? '' : ' hidden'}>${d}</div>`, P = t.pairs || TEXT.es.pairs;
    const ops = `${pastillas('data-pel-tab', t.optTabs.map((l, i) => [String(i), l]), String(tab), t.moreTitle)}${pane(0, 'par', `${E(D[0], 'data-pel-dur', Object.keys(D[1]).map((k, i) => [k, `${D[1][k]} · ${[5, 11, 18, 22][i]}`]), 'pro', 'largo')}${E(t.plano[0], 'data-pel-plano', Object.keys(t.plano[1]).map(k => [k, t.plano[1][k]]), Object.keys(t.plano[1])[0])}${E(P.label, 'data-pel-mod', [['mano', P.single], ['delantero', P.front], ['zaguero', P.back], ['cuatro', P.four]], 'mano', 'todo largo')}${C.interruptor('data-pel-cam', t.camDyn, true)}${C.interruptor('data-pel-repe', t.repe, false)}`)}${pane(1, '', `<ol>${t.rules.map(r => `<li>${r}</li>`).join('')}</ol>`)}${pane(2, '', guiaHtml(t, { eu, touch: innerWidth < 1000 }))}`;
    const nombres = LEVEL_ORDER.map(k => [k, t.levels[k]]);
    h = C.previa({ ops, t: { later: t.later, play: t.play, mas: t.moreTitle, volver: t.optBack, tour: t.tour.btn }, nivel: torneo ? '' : pastillas('data-pel-lv', nombres.map(([k, x], i) => [k, x, i === 2 ? (eu ? 'Probatu' : 'Prueba') : '']), 'normal', t.level),
      ...(/reto/.test(caso) ? { you: { col: 'azul' }, arte: window.__arte, kick: eu ? 'Frontoiko erronka' : 'Reto del frontón', titulo: R.name.diana || Object.values(R.name)[0], como: R.como.diana || Object.values(R.como)[0], metas: [6, 10, 14].map((n, i) => ['★'.repeat(i + 1), n, R.unidad.diana || Object.values(R.unidad)[0]]) }
        : { ...base, tantos: { ...base.tantos, dura: D[1].pro, attr: 'data-pel-durc' }, fronton: { ...base.fronton, det: [...F.de, eu ? 'Frontis bizia' : 'Frontis vivo'].join(' · '), attr: 'data-pel-court' }, extra: /rey/.test(caso) ? `<p class="ini-nota">${eu ? 'Tantu bat partida bakoitzean: irabazten duenak jarraitzen du.' : 'Un tanto por duelo: quien gana, sigue en la pista.'}</p>` : '' }) });
  } else if (que === 'material') {
    const m = t.mat, tres = var_ === 'tres', K = Object.keys(m.kinds), L = (a) => a.map((n, i) => C.bola(bolaSVG(), n, `${m.kinds[K[i % K.length]]} · 104,5 g`, i, tres)).join('');
    h = C.material({ you: 'azul', rival: 'rojo', kick: tres ? m.second('Bartolomé') : m.first, titulo: m.title, tuyas: m.tuyas, suyas: m.rival, ops: ['mixto', 'pegador', 'manos'].map(k => [k, m.cortos[k]]), cual: 'mixto', como: m.como, t: { salir: t.later, go: m.go } })
      .replace('data-mat-tuyas>', `data-mat-tuyas>${L(tres ? [2, 5, 10] : [2, 9])}`).replace('data-mat-rv>', `data-mat-rv>${tres ? L([1, 7, 8]) : C.luego(2, m.luego)}`).replace('aria-live="polite">', `aria-live="polite">${Object.values(m.que).sort((a, b) => b.length - a.length)[0]}`);
  } else {
    const T = t.toss, pie = (c) => [c === 'azul' ? T.azul : T.rojo, eu ? '3. denboraldia' : '3.ª temporada']; h = C.sorteo({ azul: { cartas: you.cartas.join(''), pie: pie('azul') }, rojo: { cartas: rival.cartas.join(''), pie: pie('rojo') }, titulo: T.title, porque: T.auto, lanza: T.throw });
  }
  const s = que === 'sorteo'; document.body.innerHTML = `<div class="pel-root paneled" style="position:fixed;inset:0;${s ? 'background:linear-gradient(#5f7a5c,#8a9a80 55%,#9fa39a)' : ''}"><div class="${s ? `pel-toss tres${/cae/.test(caso) ? ' cae' : ''}` : 'pel-panel entero'}">${h}</div></div>`;
  if (que === 'ops') document.querySelector('.fp').dataset.ve = 'opciones'; if (/cae/.test(caso)) { document.querySelector('.pel-toss-p.azul').classList.add('gana'); C.cambiaTitulo(document.querySelector('.pel-toss'), t.toss.title, t.toss.serves(N[0][0])); }
  for (let i = 0; i < 200 && [...document.images].some(im => !im.complete || !im.naturalWidth); i++) await new Promise(r => setTimeout(r, 50));   // (la nítida entra sola por la de siempre: util/nitidez.js)
  const falta = [...document.images].find(im => !im.naturalWidth); if (falta) throw new Error('sin imagen: ' + falta.currentSrc); await document.fonts.ready;
};
// (dentro de la página: lo que se ve, medido)
const mide = () => {
  const mal = [], W = innerWidth, H = innerHeight, pie = W < H, caja = (e) => { const q = e.getBoundingClientRect(); return { x0: q.left, x1: q.right, y0: q.top, y1: q.bottom, w: q.width, h: q.height }; }, ve = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', $ = (s) => [...document.querySelectorAll(s)].filter(ve);
  const PZ = $('.ini-pane').find(e => e.scrollHeight > e.clientHeight + 1), hueco = PZ && caja(PZ), T = tinta('.fp', { salta: '.gx-card' }).filter(t => !(PZ?.contains(t.el) && (t.y1 < hueco.y0 || t.y0 > hueco.y1))), toca = (a, b, m = 0) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > m && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > m;
  const K = $('.gx-card').map(e => ({ e, ...caja(e) })), B = $('.fp button:not(.gx-card)').map(e => ({ e, t: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 22), ...caja(e) })), dentro = (t) => PZ?.contains(t.el || t.e);
  for (const t of T) {
    if (t.px < 12) mal.push(`I3 letra de ${t.px.toFixed(1)} px: ${t.txt}`);
    if (t.x0 < 4 || t.x1 > W - 4 || t.y0 < 3 || (t.y1 > H - 3 && !dentro(t))) mal.push(`I2 se sale: ${t.txt} (${[t.x0, t.x1, t.y0, t.y1].map(Math.round)})`);
    if (t.b && !t.b.matches('.ini-dato, .ini-si')) { const b = caja(t.b); if (t.x0 < b.x0 + 5 || t.x1 > b.x1 - 5 || t.y0 < b.y0 - 1 && !t.el.dataset.prueba) mal.push(`I2 no cabe en su botón: ${t.txt} (${Math.round(b.x1 - b.x0)} px)`); }
    for (const u of T) if (T.indexOf(u) > T.indexOf(t) && dentro(t) === dentro(u) && toca(t, u, 0.5)) mal.push(`I1 se pisan: «${t.txt}» y «${u.txt}»`);
    for (const k of K) if (toca(t, k, 0.5)) mal.push(`I1 «${t.txt}» pisa una carta`);
    for (const b of B) if (t.b !== b.e && !(dentro(t) !== dentro(b)) && toca(t, b)) mal.push(`I1 el botón «${b.t}» pisa «${t.txt}»`);
  }
  B.forEach((b, i) => { if (b.h < 38 && !(dentro(b))) mal.push(`I3 botón bajo (${Math.round(b.h)} px): ${b.t}`); if (b.x0 < 2 || b.x1 > W - 2 || (b.y1 > H - 2 && !dentro(b))) mal.push(`I2 botón fuera: ${b.t}`);
    for (const c of B.slice(i + 1)) if (dentro(b) === dentro(c) && !b.e.contains(c.e) && toca(b, c)) mal.push(`I1 botones montados: ${b.t} y ${c.t}`); for (const k of K) if (toca(b, k)) mal.push(`I1 el botón «${b.t}» pisa una carta`); });
  K.forEach((a, i) => { if (a.x0 < 4 || a.x1 > W - 4 || a.y0 < 3 || a.y1 > H - 4) mal.push(`I2 carta fuera (${[a.x0, a.x1, a.y0, a.y1].map(Math.round)})`); K.slice(i + 1).forEach(b => { if (toca(a, b)) mal.push('I1 dos cartas montadas'); }); });
  // I4: los márgenes, las cartas y el centro
  const junto = (que, a, b, h = 2) => { if (Math.abs(a - b) > h) mal.push(`I4 ${que}: ${Math.round(a)} y ${Math.round(b)}`); }, P = $('.fp-bts, .ini-espera').map(caja)[0], tit = T.filter(t => t.el.matches('h2')), solo = !!document.querySelector('.fp.solo'), manda = $('.fp-sigue .pel-go').map(caja)[0];
  if (P) { junto('márgenes distintos a los lados', P.x0, W - P.x1, 1); if (manda) junto('el botón que manda no llega a su margen', manda.x1, P.x1, 1); }
  // (el sorteo, un solo bloque en el centro de la pantalla: 31 dic 2026, «está todo muy arriba y mal alineado». El mismo aire arriba que abajo; tumbado, el título empieza con las cartas y el botón acaba con sus rótulos; y el botón, en el centro)
  if (document.querySelector('.fp.sorteo')) { const pies = T.filter(t => t.el.closest('.ini-cartas > small')), abajo = Math.max(manda.y1, ...pies.map(t => t.y1)), arriba = Math.min(...K.map(k => k.y0), ...tit.map(t => t.y0)), cima = Math.min(...T.filter(t => t.el.closest('.fp-cab')).map(t => t.y0)), q = document.querySelector('.gana') ? 9 : 0;
    junto('el botón no está en el centro', (manda.x0 + manda.x1) / 2, W / 2, 1); if (!pie) { junto('más aire arriba que abajo, o al revés', arriba, H - abajo, H * 0.035 + q); junto('el título no empieza a la altura de las cartas', cima, K[0].y0, 14 + q); junto('el botón no acaba a la altura de los rótulos', manda.y1, Math.max(...pies.map(t => t.y1)), 12); }
    else junto('más aire arriba que abajo, o al revés', cima, H - abajo, H * 0.06); }
  // (y en las demás, las cartas, en el medio de lo que queda encima de los botones)
  else if (K.length && P && !pie && !solo) { const y0 = Math.min(...K.map(k => k.y0)), y1 = Math.max(...K.map(k => k.y1), ...T.filter(t => t.el.closest('.ini-cartas > small')).map(t => t.y1)); if (y0 < 14) mal.push(`I4 las cartas, pegadas arriba (${Math.round(y0)} px)`); junto('las cartas no están en el medio de su sitio', y0, P.y0 - y1, 14); }
  if (tit.length && !(solo && !pie)) junto('el título no está en el centro', (Math.min(...tit.map(t => t.x0)) + Math.max(...tit.map(t => t.x1))) / 2, W / 2, 3);
  const lados = ['.you', '.rival'].map(l => $(`.ini-cartas${l} .gx-card`).map(caja)); if (lados[0].length && lados[1].length) { const [a, b] = lados, izq = Math.min(...a.map(q => q.x0)), der = W - Math.max(...b.map(q => q.x1)); junto('las cartas, a distinta distancia de su lado', izq, der, 1.5);
    a.forEach((q, i) => { junto('una carta más grande que la otra', q.w, b[i].w, 1); if (!document.querySelector('.gana')) junto('una carta más alta que la otra', q.y0, b[i].y0, 1); });
    const alto = Math.max(...a.map(q => q.y1)) - Math.min(...a.map(q => q.y0)), ancho = Math.max(...a.map(q => q.x1)) - Math.min(...a.map(q => q.x0)), sort = document.querySelector('.fp.sorteo');
    if (!pie && alto < H * (sort ? 0.5 : a.length > 1 ? 0.45 : 0.6) && ancho < W * (sort ? 0.18 : 0.23)) mal.push(`I5 las cartas, pequeñas: ${Math.round(alto / H * 100)} % del alto y ${Math.round(ancho / W * 100)} % del ancho`); if (pie && !sort && a.length < 2 && ancho < W * 0.36 && alto < H * 0.36) mal.push(`I5 las cartas, pequeñas de pie: ${Math.round(ancho / W * 100)} % del ancho`); }
  const D = $('.ini-dato').map(caja); if (D.length > 1 && !pie) { junto('los dos datos no están a la misma altura', D[0].y0, D[1].y0, 1); if (D[0].x1 > D[1].x0 - 12) mal.push('I4 los dos datos, pegados'); }
  const cab = $('.fp-cab').map(e => T.filter(t => e.contains(t.el)))[0], sig = T.filter(t => t.el.closest('.ini-datos, .ini-metas')); if (cab?.length && sig.length && $('.ini-datos, .ini-metas')[0].getBoundingClientRect().top > 0) { const y = Math.max(...cab.map(t => t.y1)), z = Math.min(...sig.map(t => t.y0)); if (z > y - 40 && z - y < 10) mal.push(`I4 poco aire bajo el título: ${Math.round(z - y)} px`); }
  if (PZ && !pie && !document.body.classList.contains('textos-grandes') && document.querySelector('[data-pane="0"]') === PZ) mal.push(`I2 las opciones no caben tumbado (sobran ${PZ.scrollHeight - PZ.clientHeight} px)`);
  // I7: el aire entre los textos, y entre cada texto y las cartas o los botones que no son suyos
  for (const x of aire(T, { pasa: (t, u) => dentro(t) !== dentro(u) })) mal.push(`I7 poco aire: ${x}`);
  for (const t of T) for (const k of [...K, ...B.filter(b => b.e !== t.b)]) if (dentro(t) === dentro(k)) { const x = Math.max(k.x0 - t.x1, t.x0 - k.x1), y = Math.max(k.y0 - t.y1, t.y0 - k.y1); if (Math.max(x, y) < 6) mal.push(`I7 «${t.txt}», a ${Math.max(x, y).toFixed(1)} px de ${k.t ? `«${k.t}»` : 'una carta'}`); }
  return { mal: [...new Set(mal)], sitio: { cartas: K.map(k => [k.x0, k.y0, k.w]), tit: tit.map(t => [t.x0, t.y0])[0], n: $('.ini-dato .n').map(e => [caja(e).x0, caja(e).y0])[0] }, manda: manda && !document.querySelector('.fp.sorteo') && [manda.x1, manda.y0, manda.h] };
};

const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const tam of TAM) {
  const [w, h] = tam.replace('i', '').split('x').map(Number), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1200, deviceScaleFactor: FOTOS && w < 1100 ? 1.5 : 1 }), p = await c.newPage(); let n = 0; const visto = {};
  p.on('pageerror', e => errores.push(`${tam}: ${e.message.slice(0, 200)}`));
  if (tam.endsWith('i')) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: w > h ? { left: 59, right: 59, bottom: 21 } : { top: 59, bottom: 34 } });
  await p.route('**/_comienzo*', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="es" class="pilota"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__PILOTA__=true</script><body></body></html>' }));
  await p.goto(`${URL}/_comienzo?app=pilota`); await p.evaluate(async () => { await import('/src/style.css'); await import('/src/hojas.js'); (await import('/src/pelota/hud.js')).pelotaStyle(); const M = await import('/src/ui/retoArte.js'); window.__arte = M.RETO_ART.diana || Object.values(M.RETO_ART)[0]; }); await p.evaluate(TINTA);
  for (const k of CASOS) {
    const [caso, l = 'es', modo = ''] = k.split(':'); await p.evaluate((m) => { document.body.className = m; }, modo); await p.evaluate(monta, [caso, l === 'eu']);
    const A = await p.evaluate(mide); n++; for (const x of A.mal) mal.push(`${tam} ${k}: ${x}`); visto[k] = A;
    if (['carga', 'previa', 'previa-reto', 'material', 'sorteo'].includes(k)) { const [d, x, y] = await escalon(p); if (d > 14) mal.push(`${tam} ${k}: I8 un corte de color en el fondo: ${d} niveles en 4 px (${x}, ${y})`); }
    if (FOTOS) { await p.evaluate(() => document.getAnimations().forEach((a, i) => { const q = a.effect.getTiming(); if (q.iterations === Infinity) a.currentTime = q.delay + q.duration * (0.12 + 0.17 * i % 0.4); })); await p.waitForTimeout(120); await p.screenshot({ path: `${FOTOS}/${tam}-${k.replace(/:/g, '_')}.jpg`, type: 'jpeg', quality: 88 }); }
  }
  // I6
  const lejos = (a, b) => a && b && Math.max(...a.flat().map((x, i) => Math.abs(x - b.flat()[i]))) > 2; for (const l of ['', ':eu']) { const a = visto['carga-larga' + l], z = visto['previa-larga' + l]; if (a && z) for (const q of ['cartas', 'tit', 'n']) if (lejos(a.sitio[q], z.sitio[q])) mal.push(`${tam} I6 de la carga a la ventana${l} se mueve: ${q} (${a.sitio[q]} → ${z.sitio[q]})`); }
  const M = Object.entries(visto).filter(([, v]) => v.manda); for (const [k, v] of M) if (lejos([v.manda], [M[0][1].manda])) mal.push(`${tam} ${k}: I6 el botón que manda no está en su sitio (${v.manda.map(Math.round)} y ${M[0][1].manda.map(Math.round)})`);
  console.log('ok', tam, n, 'casos'); await c.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); process.exitCode = mal.length || errores.length ? 1 : 0;
