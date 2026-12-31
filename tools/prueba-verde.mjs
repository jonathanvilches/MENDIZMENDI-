// Prueba del VERDE (24 dic 2026; el autor, 23 dic: «creo que habría que cambiar la identidad global por un verde como predominante»).
// Herri Pilota va en verde y Herriz Herri, que comparte el código, sigue en su morado (src/ui/temaVerde.js, tools/tema-vite.mjs). Aquí se abre Herri
// Pilota con la web compilada y se recorre: la portada, el menú con sus pestañas, los ajustes, el partido (el saque, la pausa) y el final con sus
// pestañas. En cada parada se miran todos los elementos a la vista —su letra, su fondo, sus degradados, sus bordes, sus sombras, el relleno y el trazo de
// sus dibujos, y lo de sus ::before y ::after— y no puede quedar ninguno morado, rosa ni fucsia (el azul y el rojo de los pelotaris, el dorado y el
// verde sí). Y al revés: Herriz Herri abre sin la clase «verde» y con su fondo de siempre.
// Uso: node tools/prueba-verde.mjs [carpeta de fotos]   URL=http://127.0.0.1:5190 (la web compilada, por defecto); LISTA=1: solo lista lo que queda;
//      TAM=844x390: en el móvil tumbado (por defecto, 1280x720). TAM=390x844: en vertical, con el dedo.
//      ALTO=1: con Ajustes › Alto contraste puesto (el autor juega así).
//      Acaba con «mal [...]» y «errores [...]»: las dos listas tienen que salir vacías.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs';
const OUT = process.argv[2] || '/tmp/prueba-verde', BASE = process.env.URL || 'http://127.0.0.1:5190', t0 = Date.now(); mkdirSync(OUT, { recursive: true });
import { TEXTOS, mide } from './contraste-pagina.mjs';
import { MARCOS } from './marcos-pagina.mjs';
import { TAPADOS, FUERA } from './tapados-pagina.mjs';   // (y que cada botón se pueda pulsar de verdad: nada encima de su centro)
import { VERDE_ACTIVO } from './tema-vite.mjs';   // (EL VERDE, APAGADO desde el 24 dic 2026 —el autor volvió al diseño morado de base—: entonces no se busca morado; se mira que Herri Pilota NO lleve la clase «verde», y lo demás igual: que se lea y que no haya marcos)   // (sin marcos: ningún bloque encuadrado)
import { writeFileSync } from 'node:fs';   // (la letra, que se lea: el contraste de cada texto con su fondo)
const mal = [], errores = [], M = (s) => { mal.push(s); console.log('  MAL', s); };
const poco = new Map(), medido = { medidos: 0, sinMedir: 0, apagados: 0 };   // (los textos que no llegan al contraste que pide la norma, en todas las pantallas)
// (lo que se ejecuta en la página: los elementos a la vista con algún color de la gama morada o rosa, de mayor a menor superficie)
const ESCANEA = () => {
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const morado = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return (h >= 252 && h < 327 && s > 0.18 && l > 0.03 && l < 0.97) || (h >= 327 && h < 346 && s > 0.45 && l > 0.12 && l < 0.9); };
  const cols = (v) => { const L = []; for (const m of String(v || '').matchAll(/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g)) { const k = m[2] ? 255 : 1, p = (m[1] || m[2]).split(/[\s,/]+/).filter(Boolean).map(Number); if (p.length >= 3 && (p[3] ?? 1) > 0.1) L.push(p.slice(0, 3).map(x => Math.round(x * k))); } return L; };
  const hex = (c) => '#' + c.map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join(''), W = innerWidth, H = innerHeight, out = new Map();
  const nombre = (e) => { const c = String(e.className?.baseVal ?? e.className ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); const p = e.parentElement, pc = p ? String(p.className?.baseVal ?? p.className ?? '').trim().split(/\s+/).filter(Boolean)[0] : ''; return (pc ? '.' + pc + ' ' : '') + e.tagName.toLowerCase() + (c ? '.' + c : ''); };
  const apunta = (e, prop, v, area, ps = '') => { for (const c of cols(v)) if (morado(...c)) { const k = `${hex(c)} ${prop} ${nombre(e)}${ps}`; out.set(k, (out.get(k) || 0) + area); } };
  const mira = (e, cs, area, ps, conLetra) => {
    apunta(e, 'fondo', cs.backgroundColor, area, ps); if (cs.backgroundImage !== 'none') apunta(e, 'degradado', cs.backgroundImage, area, ps);
    for (const l of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${l}Width`]) > 0 && cs[`border${l}Style`] !== 'none') apunta(e, 'borde', cs[`border${l}Color`], area / 8, ps);
    if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) apunta(e, 'contorno', cs.outlineColor, area / 8, ps);
    if (cs.boxShadow !== 'none') apunta(e, 'sombra', cs.boxShadow, area / 6, ps); if (conLetra) { apunta(e, 'letra', cs.color, area / 3, ps); if (cs.textShadow !== 'none') apunta(e, 'sombra de letra', cs.textShadow, area / 8, ps); } };
  for (const e of document.querySelectorAll('body *')) {
    if (/^(SCRIPT|STYLE|CANVAS|IMG|VIDEO|TEMPLATE|DEFS|LINEARGRADIENT|RADIALGRADIENT|STOP)$/i.test(e.tagName) && !/stop/i.test(e.tagName)) continue;
    const R = e.getBoundingClientRect(); if (R.width < 3 || R.height < 3 || R.right < 0 || R.bottom < 0 || R.left > W || R.top > H) continue;
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const cs = getComputedStyle(e), area = Math.min(R.width, W) * Math.min(R.height, H);
    if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) { if (cs.fill !== 'none') apunta(e, 'relleno', cs.fill, area); if (cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0) apunta(e, 'trazo', cs.stroke, area / 3); continue; }
    const conLetra = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); mira(e, cs, area, '', conLetra);
    for (const ps of ['::before', '::after']) { const p = getComputedStyle(e, ps); if (p.content && p.content !== 'none' && p.display !== 'none' && +p.opacity !== 0) mira(e, p, area, ps, p.content !== '""' && p.content !== "''"); }
  }
  // (los degradados de los dibujos: sus paradas)
  for (const s of document.querySelectorAll('svg stop')) { const sv = s.closest('svg'); if (!sv || (sv.checkVisibility && !sv.checkVisibility())) continue; const R = sv.getBoundingClientRect(); if (R.width > 3 && R.height > 3) apunta(s, 'parada', getComputedStyle(s).stopColor, R.width * R.height / 2); }
  // (LAS CARTAS POR CATEGORÍA —bronce, plata, oro, especial—: su cuerpo va en dos colores, --c1 y --c2, que eran lilas de 249°, por debajo de lo que la
  // regla llama morado para no tocar el azul del pelotari azul. Aquí se miran aparte: ni lila ni morado; en el cara a cara van de azul o de colorado)
  const lila = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return h >= 246.8 && h < 346 && s > 0.18 && l > 0.03 && l < 0.97; };
  for (const e of document.querySelectorAll('.gx-card[class*=" t-"], .gx-card[class^="t-"]')) { const R = e.getBoundingClientRect(); if (R.width < 20 || R.right < 0 || R.bottom < 0 || R.left > W || R.top > H || (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))) continue;
    const cs = getComputedStyle(e), cat = (String(e.className).match(/\bt-[a-z]+/) || [''])[0];
    for (const v of ['--c1', '--c2']) { const x = cs.getPropertyValue(v).trim(), m = /^#([0-9a-f]{6})$/i.exec(x), c = m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : cols(x)[0];
      if (c && lila(...c)) { const k = `${hex(c)} ${v} de la carta ${cat}`; out.set(k, (out.get(k) || 0) + R.width * R.height); } } }
  return [...out].filter(([, a]) => a >= 30).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, a]) => `${k} (${Math.round(a)})`);
};
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const todo = [];
try {
  const [VW, VH] = (process.env.TAM || '1280x720').split('x').map(Number), p = await b.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: Math.min(VW, VH) < 600 ? 2 : 1, ...(VH > VW ? { hasTouch: true, isMobile: true } : {}) }); p.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  // (ALTO=1: con Ajustes › Alto contraste, como juega el autor —25 dic 2026, «Sale negro… Revisa todo»—: las mismas reglas, que se lea y sin marcos)
  await p.addInitScript((alto) => { for (const m of ['herripilota-', 'herrizherri-']) { localStorage.setItem(m + 'lang', 'es'); localStorage.setItem(m + 'mando-noofrecer', '1'); localStorage.setItem(m + 'comentarios', 'no'); localStorage.setItem(m + 'pelota-repe', '0'); if (alto) localStorage.setItem(m + 'accesible', JSON.stringify({ contraste: true })); } }, !!process.env.ALTO);
  // (EL BRILLO QUE CRUZA LAS CARTAS NO ES SU COLOR —24 dic 2026—: las cartas y el botón de jugar llevan una banda de luz que las cruza cada 3 a 7 s
  // (ui/sport.css, gx-sweep: dos quintos del tiempo pasando y el resto fuera). Si la foto con que se mide el contraste caía justo cuando pasaba por encima
  // de un rótulo, medía la letra contra la luz y no contra la carta: «Def» y «Rem», 1,5:1, una vez de cada muchas —la batería de la 216—, con la carta tan
  // oscura como siempre. Para medir, esas bandas se dejan en su tramo de reposo, fuera de la carta, y al acabar siguen; y la del botón del final —ui/cartel.css, fp-brilla—, igual)
  const brillos = (parar) => p.evaluate((parar) => { if (parar) { window.__brillos = document.getAnimations().filter(a => ['gx-sweep', 'fp-brilla'].includes(a.animationName) && a.playState === 'running'); for (const a of window.__brillos) { const d = +a.effect?.getComputedTiming?.().duration || 0; if (d > 0) { a.pause(); a.currentTime = (+a.effect.getComputedTiming().delay || 0) + d * 0.9; } } return window.__brillos.length; } for (const a of window.__brillos || []) a.play(); window.__brillos = null; return 0; }, parar).catch(() => 0);
  // (CON LA PANTALLA YA QUIETA —26 dic 2026—: cada pantalla se mide cuando sus animaciones de entrada han acabado. La etiqueta «NUEVO» de la portada entra
  // 1,35 s después de la portada y tarda medio segundo en aparecer; con el ordenador cargado, la medida caía a veces en ese medio segundo y la leía medio
  // transparente —2,67:1 donde hay 11:1—: la prueba fallaba sola una puerta de cada muchas. Se espera a que no quede ninguna animación de las que acaban
  // —las que dan vueltas sin fin no cuentan—, como mucho 3,5 s)
  const quieta = () => p.evaluate(() => new Promise(res => { const t0 = performance.now(), mira = () => { const vivas = document.getAnimations().filter(a => { if (a.playState !== 'running') return false; const t = a.effect?.getComputedTiming?.(); return !!t && Number.isFinite(t.endTime) && t.endTime < 6000; });
    if (!vivas.length || performance.now() - t0 > 3500) res(vivas.length); else setTimeout(mira, 100); }; mira(); }));
  const para = async (nombre) => { await p.waitForTimeout(700); await quieta(); await brillos(true); try { await para0(nombre); } finally { await brillos(false); } };
  const para0 = async (nombre) => { const L = await p.evaluate(ESCANEA); await p.screenshot({ path: `${OUT}/${nombre}.jpg`, type: 'jpeg', quality: 80 }); console.log(VERDE_ACTIVO ? `${nombre}: ${L.length ? L.length + ' con morado' : 'limpio'}` : `${nombre}`);
    for (const x of L) { todo.push(`${nombre}: ${x}`); if (process.env.LISTA) console.log('    ' + x); } if (VERDE_ACTIVO && L.length && !process.env.LISTA) M(`${nombre}: quedan ${L.length} en morado o rosa: ${L.slice(0, 5).join(' · ')}`);
    // (Y QUE SE LEA —24 dic 2026; el autor: «tienes que tener algún contraste con el verde porque si no queda todo demasiado plano y cuesta muchísimo
    // leer… la legibilidad y el contraste»—: cada texto de la pantalla, con su fondo; tools/contraste-pagina.mjs)
    const T = await p.evaluate(TEXTOS), png = await p.screenshot({ type: 'png' }), K = await mide(png, T);
    if (process.env.DEPURA && K.mal.length) { writeFileSync(`${OUT}/contraste-${nombre}.png`, png); for (const x of K.mal) { const t = T.textos.find(q => q.quien === x.quien && q.texto === x.texto); console.log('    DEPURA', JSON.stringify({ ...x, caja: t && [t.x, t.y, t.w, t.h].map(Math.round), suya: t && t.caja.map(Math.round) })); } }
    // (Y SIN MARCOS —24 dic 2026; el autor: «no quiero que lo encuadres… no quiero que encuadres por bloques, no hace falta», «Aplícalo para todo lo demás»—)
    { const Q = await p.evaluate(MARCOS); if (Q.length) { console.log(`    ${Q.length} bloque(s) encuadrado(s): ${Q.slice(0, 4).join(' · ')}`); if (process.env.MARCOS !== 'lista') M(`${nombre}: ${Q.length} bloque(s) encuadrado(s) —sin marcos: a todo lo ancho y sin cajas—: ${Q.slice(0, 4).join(' · ')}`); } }
    // (Y QUE SE PUEDA PULSAR —27 dic 2026, auditoría—: ningún botón a la vista con otra cosa encima de su centro; tools/tapados-pagina.mjs)
    { const Q = await p.evaluate(FUERA); if (Q.length) M(`${nombre}: el botón principal no se ve sin desplazar: ${Q.slice(0, 3).join(' · ')}`); }
    { const Q = await p.evaluate(TAPADOS); if (Q.length) { console.log(`    ${Q.length} botón(es) tapado(s): ${Q.slice(0, 6).join(' · ')}`); if (process.env.TAPADOS !== 'lista') M(`${nombre}: ${Q.length} botón(es) tapado(s) —un toque en su centro no los pulsa—: ${Q.slice(0, 4).join(' · ')}`); } }
    if (process.env.HASTA === nombre) throw new Error('hasta aquí (HASTA)'); medido.medidos += K.medidos; medido.sinMedir += K.sinMedir; medido.apagados += T.cuenta.apagados;
    for (const x of K.mal) { const k = `${x.quien} ${x.letra} sobre ${x.fondo}`, v = poco.get(k); if (!v) poco.set(k, { ...x, donde: [nombre] }); else { if (!v.donde.includes(nombre)) v.donde.push(nombre); if (x.r < v.r) v.r = x.r; } }
    if (K.mal.length) console.log(`    ${K.mal.length} textos con poco contraste (el peor, ${K.mal[0].r}:1 «${K.mal[0].texto}»)`); };
  const q = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
  // (cerrar lo que se haya abierto encima: Escape y, si queda, su botón de cerrar o de volver)
  const cierra = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(500); await p.evaluate(() => { for (const s of ['.pfx-x', '.con-guia .pz-x', '.pf-x', '.pf-cerrar', '[data-a=cerrar]', '[aria-label="Cerrar"]', '[aria-label="Volver"]', '[aria-label="Itxi"]']) { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (e) { e.click(); break; } } }); await p.waitForTimeout(600); };
  // 1) la portada
  await p.goto(BASE + '/?app=pilota', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(900);
  { const cl = await p.evaluate(() => ({ verde: document.documentElement.classList.contains('verde'), pilota: document.documentElement.classList.contains('pilota') })); if (cl.verde !== VERDE_ACTIVO) M(VERDE_ACTIVO ? 'Herri Pilota abre sin la clase «verde» en <html>' : 'Herri Pilota abre con la clase «verde» y el verde está apagado (tools/tema-vite.mjs, VERDE_ACTIVO)'); if (!cl.pilota) M('Herri Pilota abre sin la clase «pilota» en <html>: las ventanas saldrían con marco (src/ui/sinCajas.css)'); }
  await para('1-portada');
  // 2) los ajustes
  if (await q('.hp-aj')) { await p.waitForTimeout(1200); for (const h of await p.evaluate(() => [...document.querySelectorAll('.aj-hp [data-ajp]')].map(x => x.dataset.ajp))) { await q(`.aj-hp [data-ajp=${h}]`); await p.waitForTimeout(350); await para(`2-ajustes-${h}`); } if (await q('.aj-hp [data-aj=perfiles]')) { await p.waitForTimeout(800); await para('2b-perfiles'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); } if (await q('.aj-hp [data-aj=pelotari]')) { await p.waitForSelector('.tp-fig.listo', { timeout: 30000 }).catch(() => M('2c-pelotari: el pelotari en 3D no sale')); await p.waitForTimeout(500); await para('2c-pelotari'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); } if (await q('.aj-hp [data-aj=mando]')) { await p.waitForTimeout(1500); await para('2d-mando'); await p.evaluate(() => document.querySelector('.mnd-ov [data-close]')?.click()); await p.waitForTimeout(500); } await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('.pa-x, .aj-x, [data-aj-x], [data-a=cerrar]')?.click()); await p.waitForTimeout(400); }
  // 3) el menú y sus pestañas
  const menu = async (denuevo) => { if (denuevo) { await p.goto(BASE + '/?app=pilota', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(900); }
    await q('.hp-jugar'); await p.waitForSelector('.pm-pant', { timeout: 120000 }); await p.waitForTimeout(900); };
  await menu(false);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.pm-pant [data-tab]')].map(x => x.dataset.tab));
  for (const t of tabs) { await q(`.pm-pant [data-tab="${t}"]`); await p.waitForTimeout(700); await para(`3-menu-${t}`);
    // (la pestaña que abre su propia pantalla —Frontones—: se vuelve al menú antes de la siguiente; si no, «Retos» y «Leyendas» se miraban con la de frontones encima)
    if (await p.evaluate(() => { const L = [...document.querySelectorAll('.lg-root:not(.out)')]; return !!L.length && !L.at(-1).querySelector('.pm-pant'); })) { await p.keyboard.press('Escape'); await p.waitForTimeout(900); } }
  // (LO QUE CUELGA DEL MENÚ: tu perfil, El Circuito, tus pelotaris, el entreno, un reto y un campeonato con su cuadro. Cada uno se abre desde el menú
  // recién cargado y se mira lo que sale; el que no se abra es un fallo de la prueba, que se dice)
  const CUELGA = [['dos', '[data-a="dos"]'], ['perfil', '[data-a="mio"]'], ['circuito', '[data-a="circuito"]'], ['pelotaris', '[data-a="pelotaris"]'], ['entreno', '[data-a="entrenar"]'], ['retos', '[data-a="retos"]'], ['campeonato', '.pm-camps .pm-c:not(.pm-diario):not(.lock)']];
  for (const [nom, sel] of CUELGA) { await menu(true); if (nom === 'campeonato') { await q('.pm-pant [data-tab="camps"]'); await p.waitForTimeout(500); }
    const antes = await p.evaluate(() => document.body.innerText.length + ':' + document.querySelectorAll('body *').length);
    if (!(await q('.pm-pant ' + sel))) { M(`3-${nom}: no está en el menú (${sel})`); continue; } await p.waitForTimeout(1800);
    if (antes === await p.evaluate(() => document.body.innerText.length + ':' + document.querySelectorAll('body *').length)) console.log(`3-${nom}: al tocarlo no ha cambiado nada`);
    await para(`3-${nom}`);
    // (el campeonato: de su portada, al cuadro)
    if (nom === 'campeonato') for (const s of ['[data-a=new]', '[data-a=ok]', '[data-a=play]']) if (await p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (e) e.click(); return !!e; }, s)) { await p.waitForTimeout(1800); await para(`3-campeonato-${s.replace(/\W/g, '')}`); if (await p.evaluate(() => !!window.__game?.pelotaMatch)) break; } }
  await menu(true);
  // 4) el partido: de la elección al saque
  await q('.pm-pant [data-tab=jugar]'); await p.waitForTimeout(300); await q('[data-a=libre]'); await p.waitForTimeout(1500); await para('4-eleccion');
  // (y el cara a cara que sale al aceptar: se espera a verlo, sin tocar nada)
  for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]']) if (await q(s)) break;
  if (await p.waitForSelector('.sb-prep', { timeout: 20000 }).then(() => true, () => false)) { await p.waitForTimeout(900); await para('4-cara-a-cara'); } else console.log('4-cara-a-cara: no ha salido');
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 120000, polling: 300 });
  // (la ventana de antes del partido —las dos cartas, a cuántos tantos, el frontón y «¡A jugar!»—: la de la captura del autor del 24 dic)
  if (await p.waitForSelector('[data-pel-go]', { timeout: 6000 }).then(() => true, () => false)) { await p.waitForTimeout(900); await para('4-antes-del-partido'); } else console.log('4-antes-del-partido: no ha salido');
  const corre = (cond) => p.evaluate((c) => { const qq = (s) => document.querySelector(s); for (const s of ['[data-pel-go]', '[data-a=ok]']) if (qq(s)) qq(s).click(); const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma?.game; if (!g) return false; g.autoplay = true; if (g.phase === 'intro') g.start(); if (Ma.replay) Ma.endReplay?.();
    const vale = () => (c === 'saque' ? g.phase === 'serveWait' && g.phaseT > 0.5 : c === 'juego' ? g.phase === 'rally' && g.rally?.hits >= 2 : !!qq('.fp[data-ve]')); if (!vale()) { const r0 = rt.renderer.render; rt.renderer.render = () => {}; for (let i = 0; i < 120 && !vale(); i++) { rt.elapsed += 1 / 30; rt.step(1 / 30, G, rt.input); } rt.renderer.render = r0; } return vale(); }, cond);
  for (let k = 0; k < 300 && !(await corre('saque')); k++) await p.waitForTimeout(60); await para('5-saque');
  // (la carga y las pantallas de antes, fuera de la página y no solo transparentes: el 30 dic 2026 el cartel de la carga seguía puesto, sin verse y con sus animaciones en marcha, todo el partido)
  { const q = await p.evaluate(() => [...document.querySelectorAll('.sb-prep, .fp')].map(e => e.className)); if (q.length) mal.push(`5-saque: sigue puesta, sin verse, una pantalla de antes del partido (${q.join(' · ')})`); }
  for (let k = 0; k < 300 && !(await corre('juego')); k++) await p.waitForTimeout(60); await para('6-peloteo');
  // 5) la pausa
  if (await q('.pm-btn')) { await p.waitForTimeout(700); await para('7-pausa');
    // (y la pausa se ve: su hoja ocupa la pantalla y el título está dentro. 24 dic 2026: esta parada fotografió durante un día una pausa invisible sin decir nada)
    { const h = await p.evaluate(() => { const e = document.querySelector('.pel-menu.on .pm-hoja'), t = document.querySelector('.pel-menu.on .pz-tit'); if (!e || !t) return null; const r = e.getBoundingClientRect(), k = t.getBoundingClientRect(); return [r.width / innerWidth, r.height / innerHeight, k.width > 40 && k.top >= 0 && k.bottom <= innerHeight]; });
      if (!h || h[0] < 0.95 || h[1] < 0.95 || !h[2]) mal.push('7-pausa: la ventana de la pausa no se ve (' + (h ? Math.round(h[0] * 100) + ' % × ' + Math.round(h[1] * 100) + ' % de la pantalla' : 'no está') + ')'); }
    // (y desde la pausa, las fichas de los pelotaris y los dibujos de cómo se golpea)
    if (await q('.pm-fichas:not([hidden])')) { await p.waitForTimeout(1800); await para('7-fichas'); await cierra(); await p.waitForTimeout(500); }
    if (!(await p.evaluate(() => document.querySelector('.pel-menu')?.classList.contains('on')))) await q('.pm-btn'); await p.waitForTimeout(500);
    if (await q('.pm-guia')) { await p.waitForTimeout(1200); await para('7-guia'); await q('.con-guia .pz-x'); await p.waitForTimeout(600); }
    if (await p.evaluate(() => document.querySelector('.pel-menu')?.classList.contains('on'))) { await q('.pm-seguir'); await p.waitForTimeout(400); } }
  // 6) el final: el cartel y sus datos
  await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.score.you = Math.max(g.score.you, g.target - 1); });
  for (let k = 0; k < 600 && !(await corre('fin')); k++) await p.waitForTimeout(40); await p.waitForSelector('.fp[data-ve]', { timeout: 60000 }); await p.waitForTimeout(2200); await para('8-final');
  if (await q('[data-fp-ve]')) { await p.waitForTimeout(700); await para('8-final-datos'); } else mal.push('8-final: no tiene «Datos»');
  await p.close();
  // 7) y Herriz Herri, como siempre
  const h = await b.newPage({ viewport: { width: 1280, height: 720 } }); h.on('pageerror', e => errores.push('herriz: ' + String(e.message).slice(0, 160)));
  await h.goto(BASE + '/', { timeout: 120000 }); await h.waitForTimeout(6000);
  const hz = await h.evaluate(() => ({ verde: document.documentElement.classList.contains('verde'), v: getComputedStyle(document.documentElement).getPropertyValue('--tv-12052a').trim() }));
  if (hz.verde || hz.v) M(`Herriz Herri sale con el verde puesto (clase ${hz.verde}, variable «${hz.v}»)`); await h.screenshot({ path: `${OUT}/9-herriz.jpg`, type: 'jpeg', quality: 80 }); await h.close();
} catch (e) { M('la prueba se ha cortado: ' + String(e.message).split('\n')[0].slice(0, 200)); }
await b.close();
if (process.env.LISTA) { const porColor = new Map(); for (const x of todo) { const c = x.split(': ')[1].split(' ')[0]; porColor.set(c, (porColor.get(c) || 0) + 1); } console.log('colores que quedan:', [...porColor].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([c, n]) => `${c}×${n}`).join(' ')); }
// (EL CONTRASTE: la lista entera, del peor al mejor. CONTRASTE=lista la escribe y no cuenta como fallo —para mirar—; sin eso, cada texto que no llega es un fallo)
{ const L = [...poco.values()].sort((a, b) => a.r - b.r); console.log(`contraste: ${medido.medidos} textos medidos sobre la imagen (${medido.sinMedir} sin poder medir y ${medido.apagados} apagados a propósito); ${L.length} no llegan`);
  const linea = (x) => `${x.r}:1 (pide ${x.pide}) ${x.quien} «${x.texto}» ${x.letra} sobre ${x.fondo}, ${x.tam} px${x.gorda ? ' negrita' : ''} · ${x.donde.slice(0, 4).join(', ')}`;
  if (process.env.CONTRASTE === 'lista') for (const x of L) console.log('    ' + linea(x)); else for (const x of L.slice(0, 12)) M('poco contraste: ' + linea(x)); if (process.env.CONTRASTE !== 'lista' && L.length > 12) M(`y otros ${L.length - 12} textos con poco contraste (CONTRASTE=lista los enseña todos)`); }
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores.slice(0, 8))); console.log(`tiempo ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(mal.length || errores.length ? 1 : 0);
