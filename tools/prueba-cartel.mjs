// EL FINAL DEL PARTIDO, UN CARTEL (30 dic 2026; el autor: «No me gusta absolutamente nada la página final del resumen del partido» y «que los textos no se pisen entre sí… que la
// composición sea perfecta»). Monta la página de verdad (src/pelota/finPartido.js, con su estilo) en cada caso —ganar, perder, por parejas, el rey de la pista, un reto, sin nada que
// llevarse, con el nombre más largo—, en castellano y en euskera, con «Alto contraste» y con «Textos grandes», y en cada pantalla, del móvil de 320 a la tele, y mide cada texto:
//   C1 ningún texto pisa a otro, ni al botón de al lado          C2 ninguno se sale de la pantalla ni de su botón, ni se corta
//   C3 las caras de los pelotaris, enteras: ni cortadas por arriba ni tapadas por un texto      C4 la letra, de 12 px o más, y los botones, de 40 px o más de alto
//   C5 los botones, en el mismo sitio en el cartel y en los datos     C6 los datos: tumbado, enteros sin bajar; de pie, bajando se llega a todo     C7 solo los pelotaris de Herri Pilota
//   C9 los gráficos («cuidado que se te montan las diferentes gráficas»): cada uno en su sitio, sin montarse con otro ni con un texto que no sea suyo
//   C8 la composición («que la composición global tenga un sentido: de distancias, de espacios, de márgenes»): el mismo margen a los dos lados en todo; el título, el marcador y el corte, en el centro; los dos
//      pelotaris, igual de grandes, con la misma luz y a la misma distancia de su lado; los datos y los botones, alineados con lo suyo; y entre bloque y bloque, siempre aire
//   C10 el aire entre texto y texto, en los dos idiomas (tools/tinta.mjs, aire)     C11 el azul y el rojo se funden, sin línea ni corte     C12 cada cifra del marcador, del color de su pelotari
//      («quizá los números 22-17 pueden ir a color también»), nunca encima de una figura, y las figuras, fundidas por abajo y no cortadas
// Con npx vite. Por partes: TAM=844x390,390x844 · CASO=gana,parejas · FOTOS=carpeta guarda una imagen de cada uno.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { TINTA, escalon } from './tinta.mjs';
const URL = (process.env.URL || 'http://127.0.0.1:5197').replace(/\/$/, ''), FOTOS = process.env.FOTOS || '', mal = [], errores = [];
const TAM = (process.env.TAM || '844x390i,390x844i,844x390,740x330,667x331,568x320,932x430,390x844,390x664,360x640,320x568,430x932,1024x768,768x1024,1280x720,1366x650,1920x1080').split(',');
const BASE = ['gana', 'pierde', 'largo', 'parejas', 'parejas-pierde', 'rey', 'reto', 'entreno', 'dos', 'libre'], TODOS = [...BASE, ...BASE.map(c => `${c}:eu`), 'gana:es:alto-contraste', 'gana:eu:alto-contraste', 'libre:es:textos-grandes', 'libre:eu:textos-grandes', 'parejas:es:textos-grandes', 'parejas:eu:textos-grandes', 'largo:eu:textos-grandes'];
const CASOS = process.env.CASO ? TODOS.filter(c => process.env.CASO.split(',').includes(c.split(':')[0]) || process.env.CASO.split(',').includes(c)) : TODOS;
if (!CASOS.length) { console.log('mal ["ningún caso con ese nombre"]'); process.exit(1); }
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

// (dentro de la página: monta un caso)
const monta = async ([caso, eu]) => {
  const { finPartido, cambiaVista } = await import('/src/pelota/finPartido.js'), { pelotariSrc } = await import('/src/ui/pelotariFig.js'), { TEXT } = await import('/src/pelota/rules.js');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, G = (n) => Array.from({ length: n }, () => [(r() - 0.5) * 9, 6 + r() * 26]);
  const pierde = /pierde/.test(caso), solo = /reto|entreno/.test(caso), t = TEXT[eu ? 'eu' : 'es'], R = t.reto, fin = pierde ? [15, 22] : [22, 17], log = []; let y = 0, v = 0;
  while (y < fin[0] || v < fin[1]) { const w = y >= fin[0] - (pierde ? 0 : 1) && v < fin[1] ? 'rival' : v >= fin[1] - (pierde ? 1 : 0) && y < fin[0] ? 'you' : r() > 0.45 ? 'you' : 'rival'; if (w === 'you') y++; else v++; log.push({ you: y, rival: v, w }); }
  const N = /parejas/.test(caso) ? [['Oihana', 'Ekaitz'], ['Maialen', 'Xabier']] : caso === 'largo' ? [['Bartolomé Iñaki'], ['Maialen']] : [['Iñigo'], ['Amaia']];
  const lado = (i, col, n) => ({ col, n, nombres: N[i], figs: N[i].map(x => pelotariSrc(x, col)) }), you = lado(0, 'azul', solo ? 14 : fin[0]), rival = solo ? null : lado(1, 'rojo', fin[1]);
  const premios = caso === 'dos' ? null : { xp: 1240, sube: !pierde, nivel: pierde ? 'Nivel 12' : eu ? '13. mailara igo zara!' : '¡Subes al nivel 13!', barra: 38, cualidades: [['fuerza', eu ? 'Indarra' : 'Potencia', 0.12], ['velocidad', eu ? 'Abiadura' : 'Velocidad', 0.13], ['agilidad', eu ? 'Eskuak' : 'Manos', 0.13], ['precision', eu ? 'Zehaztasuna' : 'Precisión', 0.19]],
    tx: caso === 'entreno' ? [] : solo ? [['', 4]] : [[eu ? 'partida' : 'partido', 35], [eu ? 'zure frontoia' : 'tu frontón', 130], [eu ? '3 jarraian' : '3 seguidas', 20], [eu ? 'auzokoak' : 'vecinos', 60], [eu ? 'misioak' : 'misiones', 45]] };
  const quien = N[pierde ? 1 : 0].join(eu ? ' eta ' : ' y '), otra = /libre|largo|parejas|dos/.test(caso);
  const datos = solo ? null : { filas: eu ? [['Pilotakada onak', 91, 78, '%'], ['Irabazitako tantoak', 14, 9], ['Hutsak', 8, 8], ['Sakea', 3, 1], ['Dejada', 4, 2], ['Bolea', 5, 6]] : [['Pelotazos buenos', 91, 78, '%'], ['Tantos hechos', 14, 9], ['Fallos', 8, 8], ['Saque', 3, 1], ['Dejada', 4, 2], ['Volea', 5, 6]],
    golpes: { you: G(40), rival: G(36) }, log, clave: eu ? `17na zirela, ${N[0][0]}k irabazi zuen tantorik erabakigarriena dejada batekin` : `Con 17 iguales, ${N[0][0]} se llevó el tanto de la decisión con una dejada`, clasif: caso === 'rey' ? [['Iñigo', 7, true], ['Amaia', 5], ['Xabier', 4], ['Maialen', 2]] : null };
  document.body.innerHTML = '<div class="pel-root paneled" style="position:fixed;inset:0"><div class="pel-panel entero"></div></div>';
  document.querySelector('.pel-panel').innerHTML = finPartido({ lang: eu ? 'eu' : 'es', comp: caso === 'rey' ? (eu ? 'Pistako erregea' : 'El rey de la pista') : /parejas/.test(caso) ? (eu ? 'Bigarren mailako Binakakoa · Finalerdiak' : 'Parejas de Aficionados · Semifinales') : solo ? (eu ? 'Frontoiko erronka · Itsuak' : 'Reto del frontón · Las dianas') : eu ? 'Bigarren mailako Lau eta Erdikoa · Final-laurdenak' : 'Cuatro y Medio de Aficionados · Cuartos de final',
    titulo: solo ? (caso === 'entreno' ? (eu ? 'Entrenamendua eginda' : 'Entreno hecho') : R.win) : pierde ? t.lose : N[0].length > 1 ? (eu ? `${quien} irabazle!` : `¡Ganan ${quien}!`) : t.ganaN(quien), you, rival,
    reto: solo ? { de: 20, estrellas: 2, aria: '2 de 3 estrellas', notas: [R.mejor(14)] } : null, premios, datos,
    extras: solo ? [['data-pel-comp', eu ? 'Partekatu' : 'Compartir']] : [['data-pel-hl', eu ? 'Une onenak' : 'Lo mejor'], ['data-pel-fichas', eu ? 'Fitxak' : 'Fichas'], ['data-pel-comp', eu ? 'Partekatu' : 'Compartir']],
    seguir: solo ? (eu ? 'Erronketara itzuli' : 'Volver a los retos') : otra ? t.contMenu : t.contTorneo, otra: solo ? (eu ? 'Beste saiakera bat' : 'Otro intento') : otra ? t.again : '' });
  window.__vista = () => cambiaVista(document.querySelector('[data-fp-ve]'));
  for (let i = 0; i < 200 && [...document.images].some(im => !im.complete || !im.naturalWidth); i++) await new Promise(r => setTimeout(r, 50));   // (la nítida entra sola por la de siempre: util/nitidez.js)
  const falta = [...document.images].find(im => !im.naturalWidth); if (falta) throw new Error('sin imagen: ' + falta.currentSrc); await document.fonts.ready;
};
// (dentro de la página: la tinta de cada texto —no su renglón, que con esta letra es mucho más alto— y lo que tiene alrededor)
const mide = () => {
  const mal = [], W = innerWidth, H = innerHeight, datos = document.querySelector('.fp').dataset.ve === 'datos', caja = datos ? document.querySelector('.fp-datos') : null, baja = caja && caja.scrollHeight > caja.clientHeight + 1, hueco = caja?.getBoundingClientRect();
  const T = tinta('.fp').map(t => Object.assign(t, { d: t.el.closest('.fp-datos') })).filter(t => !(t.d && baja && (t.y1 < hueco.top || t.y0 > hueco.bottom)));
  for (const t of T) {
    if (t.px < 12) mal.push(`C4 letra de ${t.px.toFixed(1)} px: ${t.txt}`);
    if (t.x0 < 4 || t.x1 > W - 4 || t.y0 < 3 || (t.y1 > H - 3 && !(t.d && baja))) mal.push(`C2 se sale: ${t.txt} (${[t.x0, t.x1, t.y0, t.y1].map(Math.round)})`);
    if (t.b) { const b = t.b.getBoundingClientRect(); if (t.x0 < b.left + 6 || t.x1 > b.right - 6) mal.push(`C2 no cabe en su botón: ${t.txt}`); }
    for (const u of T) if (u !== t && T.indexOf(u) > T.indexOf(t) && !(baja && !!u.d !== !!t.d) && Math.min(t.x1, u.x1) - Math.max(t.x0, u.x0) > 0.5 && Math.min(t.y1, u.y1) - Math.max(t.y0, u.y0) > 0.5) mal.push(`C1 se pisan: «${t.txt}» y «${u.txt}»`);
  }
  for (const el of document.querySelectorAll('.fp *')) if (getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).visibility !== 'hidden') mal.push(`C2 cortado: ${el.textContent.slice(0, 26)}`);
  const B = [...document.querySelectorAll('.fp-bts button')].filter(b => b.getClientRects().length).map(b => { const q = b.getBoundingClientRect(); return { t: b.innerText.trim().slice(0, 20), x0: q.left, x1: q.right, y0: q.top, y1: q.bottom }; });
  B.forEach((b, i) => { if (b.y1 - b.y0 < 40) mal.push(`C4 botón bajo (${Math.round(b.y1 - b.y0)} px): ${b.t}`); if (b.x0 < 2 || b.x1 > W - 2 || b.y1 > H - 2) mal.push(`C2 botón fuera: ${b.t}`);
    for (const c of B.slice(i + 1)) if (Math.min(b.x1, c.x1) - Math.max(b.x0, c.x0) > -4 && Math.min(b.y1, c.y1) - Math.max(b.y0, c.y0) > -4) mal.push(`C1 botones pegados: ${b.t} y ${c.t}`);
    for (const t of T) if (!t.b && Math.min(b.x1, t.x1) - Math.max(b.x0, t.x0) > 0 && Math.min(b.y1, t.y1) - Math.max(b.y0, t.y0) > 0 && !(t.d && baja)) mal.push(`C1 el botón ${b.t} pisa «${t.txt}»`); });
  if (!datos) for (const im of document.querySelectorAll('.fp-fig img')) {   // (la cara: el tercio de arriba de lo dibujado)
    if (!/pelotaris-nuevos/.test(im.currentSrc)) mal.push(`C7 figura antigua: ${im.currentSrc.split('/').slice(-3).join('/')}`);
    const c = (window.__alfa ||= {}), k = im.currentSrc; if (!c[k]) { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 96; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 64, 96); const d = x.getImageData(0, 0, 64, 96).data; let y0 = 96, a = 64, b = 0;
      for (let i = 0; i < 64 * 96; i++) if (d[i * 4 + 3] > 60) y0 = Math.min(y0, i / 64 | 0); for (let y = y0; y < y0 + 26; y++) for (let x2 = 0; x2 < 64; x2++) if (d[(y * 64 + x2) * 4 + 3] > 60) { a = Math.min(a, x2); b = Math.max(b, x2); } c[k] = { y0: y0 / 96, y1: (y0 + 26) / 96, a: a / 64, b: (b + 1) / 64 }; }
    const q = im.getBoundingClientRect(), A = c[k], gira = getComputedStyle(im).transform.startsWith('matrix(-1'), f = { y0: q.top + A.y0 * q.height, y1: q.top + A.y1 * q.height, x0: q.left + (gira ? 1 - A.b : A.a) * q.width, x1: q.left + (gira ? 1 - A.a : A.b) * q.width }, quien = k.split('/').pop();
    if (f.y0 < 2 || f.x0 < -1 || f.x1 > W + 1) mal.push(`C3 cara cortada: ${quien} (${[f.x0, f.x1, f.y0].map(Math.round)})`);
    for (const t of T) if (Math.min(f.x1, t.x1) - Math.max(f.x0, t.x0) > 1 && Math.min(f.y1, t.y1) - Math.max(f.y0, t.y0) > 1) mal.push(`C3 «${t.txt}» tapa la cara de ${quien}`);
  }
  if (baja && W > H) mal.push(`C6 los datos no caben tumbado (sobran ${caja.scrollHeight - caja.clientHeight} px)`);
  // C8, la composición: los bordes y las distancias, en la tinta de cada texto (con la holgura del hueco propio de cada letra)
  const de = (s) => T.filter(t => t.el.closest(s)), x0 = (L) => Math.min(...L.map(t => t.x0)), x1 = (L) => Math.max(...L.map(t => t.x1)), y0 = (L) => Math.min(...L.map(t => t.y0)), y1 = (L) => Math.max(...L.map(t => t.y1));
  const pie = document.querySelector('.fp-bts').getBoundingClientRect(), izq = pie.left, der = W - pie.right, junto = (que, a, b, h = 2) => { if (Math.abs(a - b) > h) mal.push(`C8 ${que}: ${Math.round(a)} y ${Math.round(b)}`); };
  junto('márgenes distintos a los lados', izq, der, 1); junto('el botón que manda no llega a su margen', B.at(-1).x1, pie.right, 1); junto('el primer botón no sale del margen', B[0].x0, izq, 1);
  const bajo = (que, a, b, min) => { if (a.length && b.length && y0(b) - y1(a) < min) mal.push(`C8 poco aire ${que}: ${Math.round(y0(b) - y1(a))} px`); };
  if (!datos) {
    const cab = de('header'), tit = de('h2'), pre = de('.fp-premios'), solo = !!document.querySelector('.fp.solo'), n = de(solo ? '.fp-reto' : '.fp-n');
    if (H > W || !solo) junto('el título no está en el centro', (x0(tit) + x1(tit)) / 2, W / 2, 3);
    if (!solo) {
      const [a, b] = ['you', 'rival'].map(l => de(`.fp-n.${l}`)), [fa, fb] = ['you', 'rival'].map(l => [...document.querySelectorAll(`.fp-fig.${l} img`)]), caja = (e) => e.getBoundingClientRect(), hueco = W / 2 - x1(a); junto('el marcador no está en el centro', W / 2 - x1(a), x0(b) - W / 2, 6);
      if (hueco < 12) mal.push(`C8 las cifras, pegadas al corte: ${Math.round(hueco)} px`); if (Math.max(...a.map(t => t.px)) !== Math.max(...b.map(t => t.px))) mal.push('C8 las dos cifras no son igual de grandes'); { const [c, d] = [...document.querySelectorAll('.fp-n b')].map(caja); if (Math.abs(c.bottom - d.bottom) > 1) mal.push(`C8 las dos cifras no están a la misma altura: ${c.bottom.toFixed(1)} y ${d.bottom.toFixed(1)}`); }
      fa.forEach((im, i) => { const p = caja(im), q = caja(fb[i]); junto('un pelotari más grande que el otro', p.height, q.height, 1); junto('un pelotari más alto que el otro', p.top, q.top, 1); junto('los pelotaris, a distinta distancia de su lado', p.left, W - q.right, 1); });
      for (const im of [...fa, ...fb]) for (let e = im; e && !e.matches('.fp'); e = e.parentElement) { const cs = getComputedStyle(e); if (cs.filter !== 'none' || +cs.opacity < 1) mal.push(`C8 un pelotari oscurecido o apagado: ${im.currentSrc.split('/').pop()}`); }
    }
    bajo('entre el título y las cifras', cab, n, 8); bajo('entre los nombres y lo que te llevas', de('.fp-n, .fp-reto'), pre, 10); if (pre.length) { if (H < W || !solo) junto('lo que te llevas no sale del margen', x0(pre), izq, 4); const tx = de('.fp-tx'), ni = de('.fp-nivel'); if (tx.length) junto('los txanponak no llegan al margen', x1(tx), W - der, 4); junto(solo ? 'el nivel no está debajo del título' : 'el nivel no está en el centro', (x0(ni) + x1(ni)) / 2, solo ? (x0(tit) + x1(tit)) / 2 : W / 2, 4); if (B[0].y0 - y1(pre) < 8 && W > H) mal.push('C8 poco aire entre lo que te llevas y los botones'); }
  } else {
    const U = W > H ? Math.min(W / 844, H / 390) : Math.min(W / 390, H / 760), AIRE = (W > H && H < 346 ? 8 : 12) * U;   // (el aire de menos entre dos bloques, a la medida de la pantalla: «están un poquito apretados», el autor, 30 dic 2026)
    const c = de('.fp-datos > header'), k = document.querySelector('.fp-cancha, .fp-clasif'), f = document.querySelector('.fp-filas').getBoundingClientRect(), m = de('.fp-datos > header > span'); junto('el marcador de los datos no está en el centro', (x0(m) + x1(m)) / 2, W / 2, 6);
    junto('las cifras no salen del margen', f.left, izq, 1); if (k) junto('la cancha no llega al margen', [...k.querySelectorAll('svg, p')].reduce((a, e) => Math.max(a, e.getBoundingClientRect().right), 0), pie.right, 1.5); bajo('entre el marcador y las cifras', c, de('.fp-filas'), AIRE);
    const P = [...document.querySelector('.fp-datos').children], cj = P.map(e => { const D = [e, ...e.querySelectorAll('*')].filter(x => getComputedStyle(x).display !== 'inline').map(x => x.getBoundingClientRect()).filter(q => q.width && q.height), t = T.filter(t => e.contains(t.el)); return { e: e.className || 'marcador', x0: Math.min(...D.map(q => q.left)), x1: Math.max(...D.map(q => q.right)), y0: Math.min(...D.map(q => q.top), ...t.map(t => t.y0)), y1: Math.max(...D.map(q => q.bottom)) }; });
    cj.forEach((a, i) => cj.slice(i + 1).forEach(b => { const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (x > 0 && y > -AIRE) mal.push(`C9 ${a.e} y ${b.e}, ${y > 0 ? `montados ${Math.round(y)} px` : 'pegados'}`); if (y > 0 && x > -14) mal.push(`C9 ${a.e} y ${b.e}, sin aire entre los dos`); }));
    for (const g of document.querySelectorAll('.fp-datos svg, .fp-tira, .fp-fila > i, .fp-clasif i')) { const q = g.getBoundingClientRect(); if (!q.width) continue; for (const t of T) if (t.d && Math.min(q.right, t.x1) - Math.max(q.left, t.x0) > 0.5 && Math.min(q.bottom, t.y1) - Math.max(q.top, t.y0) > 0.5) mal.push(`C9 el gráfico ${g.closest('section, .fp-filas').className} se monta con «${t.txt}»`); }
  }
  if (!baja) { const N = [...document.querySelectorAll('.fp-n b, .fp-reto > b')], tono = (e) => getComputedStyle(e).color.match(/\d+/g).map(Number); if (N.length === 2) { const [a, r] = N.map(tono); if (!(a[2] > a[0] + 40 && r[0] > r[2] + 40)) mal.push(`C12 las cifras no llevan el color de cada uno: ${a} y ${r}`); }
    if (H > W) for (const f of document.querySelectorAll('.fp-fig')) { const q = f.getBoundingClientRect(), y = Math.min(...T.filter(t => t.el.closest('.fp-n, .fp-reto')).map(t => t.y0)); if (q.bottom > y + 4) mal.push(`C12 la figura llega hasta la cifra (${Math.round(q.bottom - y)} px)`); for (const i of f.querySelectorAll('img')) { const k = i.getBoundingClientRect(); if (k.bottom < q.bottom - q.height * 0.06) mal.push(`C12 una figura cortada por abajo, sin fundirse (${Math.round(q.bottom - k.bottom)} px)`); } } }
  for (const x of aire(T, { pasa: (t, u) => baja && !!t.d !== !!u.d, lista: '.fp-lleva p' })) mal.push(`C10 poco aire: ${x}`);
  return { mal: [...new Set(mal)], sigue: B.at(-1), ve: B[0] };
};

const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const tam of TAM) {
  const [w, h] = tam.replace('i', '').split('x').map(Number), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: FOTOS && w < 1100 ? 1.5 : 1 }), p = await c.newPage(); let n = 0;
  if (tam.endsWith('i')) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: w > h ? { left: 59, right: 59, bottom: 21 } : { top: 59, bottom: 34 } });   // (con la i, los márgenes de un iPhone)
  p.on('pageerror', e => errores.push(`${tam}: ${e.message.slice(0, 200)}`));
  await p.route('**/_cartel*', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="es" class="pilota"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__PILOTA__=true</script><body></body></html>' }));
  await p.goto(`${URL}/_cartel?app=pilota`); await p.evaluate(TINTA); await p.evaluate(async () => { await import('/src/style.css'); await import('/src/hojas.js'); (await import('/src/pelota/hud.js')).pelotaStyle(); });
  for (const k of CASOS) {
    const [caso, l = 'es', modo = ''] = k.split(':'); await p.evaluate((m) => { document.body.className = m; }, modo); await p.evaluate(monta, [caso, l === 'eu']);
    const foto = async (v) => { if (FOTOS) await p.waitForTimeout(120); if (FOTOS) await p.screenshot({ path: `${FOTOS}/${tam}-${k.replace(/:/g, '_')}${v}.jpg`, type: 'jpeg', quality: 88 }); };
    const A = await p.evaluate(mide); n++; for (const x of A.mal) mal.push(`${tam} ${k}: ${x}`); await foto('');
    if (['gana', 'reto'].includes(k)) { const [d, x, y] = await escalon(p); if (d > 14) mal.push(`${tam} ${k}: C11 un corte de color en el fondo: ${d} niveles en 4 px (${x}, ${y})`); }
    if (await p.$('[data-fp-ve]')) { await p.evaluate(() => window.__vista()); await p.waitForTimeout(20); const D = await p.evaluate(mide); for (const x of D.mal) mal.push(`${tam} ${k} (datos): ${x}`); await foto('-datos');
      if (Math.abs(A.sigue.x0 - D.sigue.x0) + Math.abs(A.sigue.y0 - D.sigue.y0) > 1 || Math.abs(A.ve.y0 - D.ve.y0) > 1) mal.push(`${tam} ${k}: C5 los botones se mueven al pasar a los datos`); }
  }
  console.log('ok', tam, n, 'casos'); await c.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores)); process.exitCode = mal.length || errores.length ? 1 : 0;
