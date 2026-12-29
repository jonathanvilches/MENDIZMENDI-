// TODOS LOS FRONTONES, ENTEROS (28 dic 2026). Al rehacerlos uno por uno, al de Lekunberri le desapareció la pared derecha: el programa que la pinta no
// compilaba —una raya en escalón que solo tiene él— y la tarjeta gráfica no dibuja lo que no compila: ni error en la página ni aviso, solo un hueco. Aquí se
// monta cada frontón del juego, los de Navarra y los míticos, se dibuja desde tres sitios y se mira que ninguno de sus programas falle, que no salte ningún
// error y que cada pared pinte algo (con ella y sin ella, la imagen no puede ser la misma).
// Uso: URL=http://127.0.0.1:5195 [PARTE=1/2] node tools/frontones-enteros.mjs [id…]        Acaba con «mal []» y «errores []»
import { chromium } from 'playwright-core';
const URL = (process.env.URL || 'http://127.0.0.1:5173').replace(/\/$/, ''), [PA, DE] = (process.env.PARTE || '1/1').split('/').map(Number), solo = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 480, height: 300 } }), mal = [], errores = []; let ahora = '';
p.on('pageerror', e => errores.push(`${ahora}: ${e.message.slice(0, 200)}`));
p.on('console', m => { const t = m.text(); if (/Shader Error|Program Info Log|ERROR: \d+:\d+|program not valid/.test(t)) mal.push(`${ahora}: un programa de la tarjeta gráfica no compila (${(t.match(/ERROR: [^\n]{0,120}/) || [t.slice(0, 120)])[0]})`); });
await p.addInitScript(() => { for (const k of ['mando-noofrecer', 'mando-ofrecido']) localStorage.setItem('herripilota-' + k, '1'); });
const t0 = Date.now(); await p.goto(URL + '/?app=pilota&q=mid', { timeout: 120000 }); await p.waitForFunction(() => document.querySelector('.hp-jugar') && !document.querySelector('#hp-inicio.hp-carga'), null, { timeout: 120000 });
await p.evaluate(() => document.querySelector('.hp-jugar').click()); await p.waitForTimeout(1500);
const ids = await p.evaluate(async () => { window.__rt.active = false; const D = await import('/src/data/frontones.js'), MI = await import('/src/data/frontonesMiticos.js'); return [...D.DESTACADOS, ...MI.MITICOS].map(f => f.id); });
// (el Labrit, el último: es otro montaje y se queda en la escena)
const lista = (solo.length ? solo : ids.filter(i => i !== 'labrit').concat('labrit')).filter((_, i) => i % DE === PA - 1); let n = 0;
for (const id of lista) { ahora = id;
  const r = await p.evaluate(async (id) => {
    const FR = await import('/src/game/fronton.js'), D = await import('/src/data/frontones.js'), MI = await import('/src/data/frontonesMiticos.js'), T = window.__THREE, R = window.__renderer;
    const F = [...D.DESTACADOS, ...MI.MITICOS].find(f => f.id === id); if (!F) return { mal: ['no existe'] };
    R.debug.checkShaderErrors = true;   // (en el juego va apagado, que cuesta: el fallo solo dejaba «program not valid»)
    const scene = new T.Scene(); scene.add(new T.HemisphereLight('#ffffff', '#888888', 2)); { const s = new T.DirectionalLight('#ffffff', 1.5); s.position.set(20, 40, 30); scene.add(s); }
    const v = F.id === 'labrit' ? FR.labrit(scene, { x: 0, z: 0 }) : FR.realVenue(scene, { x: 0, z: 0 }, F), C = v.court, g = C.group; await new Promise(r => setTimeout(r, 120)); g.updateMatrixWorld(true);
    const cam = new T.PerspectiveCamera(40, 1.6, 0.1, 4000), mal = [], TQ = C.tipo === 'trinquete', gl = R.getContext(); R.setPixelRatio(1); R.setSize(160, 100, false); R.setRenderTarget(null);
    // (lo que se ve mirando a cada pared, desde dentro, con dos fondos distintos: lo que cambia de uno a otro es un hueco)
    const pinta = (col) => { scene.background = new T.Color(col); R.render(scene, cam); const px = new Uint8Array(160 * 100 * 4); gl.readPixels(0, 0, 160, 100, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const mira = (P, L) => { cam.position.copy(g.localToWorld(new T.Vector3(...P))); cam.lookAt(g.localToWorld(new T.Vector3(...L))); cam.updateMatrixWorld(true); const a = pinta('#ff0000'), b = pinta('#0000ff'); let h = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 2] - b[i + 2]) > 120) h++; return Math.round(h / 160); };
    const V = { 'el frontis': [[0, 3.4, 8], [0, 3.4, 0]], ...(C.tipo === 'plaza' || F.pared === false ? {} : { 'la pared izquierda': [[3, 3, 14], [-5, 3, 12]] }), ...(TQ ? { 'la pared derecha': [[-3, 3, 14], [5, 3, 12]] } : {}), 'el suelo': [[0, 7, 20], [0, 0, 14]] };
    for (const [k, [P, L]] of Object.entries(V)) { const h = mira(P, L); if (h > 2) mal.push(`en ${k} hay un hueco (${h} % de lo que se ve)`); }
    // (y el velo de la zona de saque, solo junto a las rayas del 4 y del 7: en medio, casi nada. Salía entero y al sacar el suelo cambiaba de color)
    { const im = C.serveZone?.material?.alphaMap?.image, q = im?.getContext?.('2d')?.getImageData(im.width >> 1, im.height >> 1, 1, 1).data; if (q && q[1] > 60) mal.push(`el velo de la zona de saque tiñe todo el suelo (en medio, ${Math.round(q[1] / 2.55)} %)`); }
    const llam = R.info.render.calls; scene.remove(g); g.traverse(o => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) { m.map?.dispose?.(); m.dispose?.(); } }); return { mal, llam };
  }, id).catch(e => ({ mal: ['no se monta: ' + e.message.slice(0, 160)] }));
  await p.waitForTimeout(20); n++; for (const q of r.mal) mal.push(`${id}: ${q}`); }
console.log(`${n} frontones montados y mirados en ${Math.round((Date.now() - t0) / 1000)} s`); console.log('mal', JSON.stringify([...new Set(mal)], null, 1)); console.log('errores', JSON.stringify([...new Set(errores)])); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
