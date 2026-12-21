// QUE EL PARTIDO VAYA SÚPER FLUIDO (21 dic 2026; el autor: «El juego tiene que ir súper fluido»). En el móvil tumbado (844×390, como un
// iPhone), entra en un partido libre de Herri Pilota y, con el partido jugándose solo, mide por separado:
//  1. la lógica (rt.step: pelotaris, pelota, cámara, público, jueces, botilleros, sonido), con el bucle parado y avanzando el juego a mano a
//     60 imágenes por segundo: cuánto tarda cada fotograma, los que pasan de 8 y de 16 ms, y las funciones que más tiempo se llevan
//     (perfil del procesador, por tiempo propio). En un iPhone la proporción es la misma, solo que el número cambia;
//  2. el dibujo en el procesador (three.js preparando cada imagen), con el bucle de verdad: llamadas de dibujo y triángulos por imagen.
//     La gráfica de software de las pruebas no mide lo que tarda la tarjeta: las llamadas y los triángulos son lo que la carga.
// Antes se espera a que estén compilados los sombreadores (si no, lo que sale son esperas de compilación).
// En la calidad del iPhone (la baja: main.js la pone en los móviles sin memoria conocida); Q=mid o Q=high para las otras.
// Uso: node tools/fluidez-pilota.mjs [fotogramas=900]   (BASE=http://127.0.0.1:5173/ el servidor de desarrollo, con nombres legibles;
//      o la web compilada en el 5190). SALIDA=archivo.json guarda el resultado.
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const NF = +(process.argv[2] || 900), BASE = (process.env.BASE || 'http://127.0.0.1:5173/').replace(/\/?$/, '/');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); });
const perfil = (profile) => {
  const self = new Map(), dt = profile.timeDeltas || [], porNodo = new Map();
  profile.samples.forEach((id, k) => porNodo.set(id, (porNodo.get(id) || 0) + (dt[k] || 0)));
  for (const n of profile.nodes) { const t = porNodo.get(n.id) || 0, c = n.callFrame; if (!t || /^\((idle|program)\)$/.test(c.functionName)) continue;
    const f = (c.url || '').replace(/^.*?\/(src|node_modules|tools|assets)\//, '$1/').replace(/\?.*$/, '').replace(/\.vite\/deps\/three\.module-\w+\.js/, 'three');
    const k = `${c.functionName || '(anónima)'} ${f}:${c.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + t); }
  const total = [...self.values()].reduce((x, y) => x + y, 0);
  return [...self.entries()].sort((x, y) => y[1] - x[1]).slice(0, 30).map(([k, t]) => `${(t / total * 100).toFixed(1).padStart(5)}% ${(t / 1000).toFixed(0).padStart(5)} ms  ${k}`);
};
await p.goto(BASE + '?app=pilota&q=' + (process.env.Q || 'low'), { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J'; if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; }); if (e === 'J') break; await p.waitForTimeout(500); }
await p.evaluate(() => document.querySelector('[data-pel-go]')?.click());
// (hasta el saque, con el juego avanzando a mano: la salida y la chapa)
for (let i = 0; i < 200; i++) { const f = await p.evaluate(() => { const rt = window.__rt, G = rt?.game, Ma = window.__game?.pelotaMatch, g = Ma?.game; for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
  if (/^serve|rally/.test(g?.phase || '') && !Ma?.cere) return g.phase; rt.active = false; try { for (let k = 0; k < 30; k++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } return ''; }); if (f) break; await p.waitForTimeout(80); }
await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.autoplay = true; });
await p.waitForFunction(() => { const rt = window.__rt, P = rt.renderer.info.programs || []; return P.length && P.every(x => x.isReady ? x.isReady() : true); }, null, { timeout: 600000, polling: 2000 }).catch(() => {});
await p.waitForTimeout(3000);
const cdp = await ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start'); const t0p = await p.evaluate(() => performance.timeOrigin + performance.now());
const logica = await p.evaluate((nf) => {
  const rt = window.__rt, G = rt.game, ts = [], tm = []; rt.active = false;
  const largos = window.__largos = [];
  for (let i = 0; i < nf; i++) { let t = performance.now(); rt.step(1 / 60, G, rt.input); rt.input?.endFrame?.(); const d = performance.now() - t; ts.push(d); if (d > 25) largos.push([performance.timeOrigin + t, performance.timeOrigin + t + d]);
    t = performance.now(); rt.scene.updateMatrixWorld(); tm.push(performance.now() - t); }
  rt.active = true; rt.clock?.getDelta?.();
  const est = (a) => { const s = [...a].sort((x, y) => x - y), q = (f) => +s[Math.min(s.length - 1, Math.floor(s.length * f))].toFixed(2);
    return { media: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p50: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1), mas16: a.filter(x => x > 16).length, mas8: a.filter(x => x > 8).length }; };
  return { fotogramas: nf, step: est(ts), matrices: est(tm), fase: window.__game.pelotaMatch?.game?.phase };
}, NF);
const { profile } = await cdp.send('Profiler.stop');
// (los fotogramas largos: qué funciones, con quién las llama, se llevan su tiempo)
{ const largos = await p.evaluate(() => window.__largos), base = t0p - profile.startTime / 1000, byId = new Map(profile.nodes.map(n => [n.id, n])), padre = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) padre.set(c, n.id);
  let t = profile.startTime / 1000; const cuenta = new Map(), nom = (n) => { const c = n.callFrame; return `${c.functionName || '(anónima)'} ${(c.url || '').replace(/^.*?\/(src|node_modules)\//, '$1/').replace(/\?.*$/, '').replace(/\.vite\/deps\/three\.module-\w+\.js/, 'three')}:${c.lineNumber + 1}`; };
  profile.samples.forEach((id, k) => { t += (profile.timeDeltas[k] || 0) / 1000; const tt = t + base; if (!largos.some(([a, b]) => tt >= a && tt <= b)) return;
    let n = byId.get(id); if (!n || /^\((idle|program)\)$/.test(n.callFrame.functionName)) return; const cad = []; for (let q = n; q && cad.length < 6; q = byId.get(padre.get(q.id))) if (q.callFrame.url) cad.push(nom(q));
    const k2 = cad.slice(0, 4).join(' < '); cuenta.set(k2, (cuenta.get(k2) || 0) + (profile.timeDeltas[k] || 0) / 1000); });
  console.log(`FOTOGRAMAS LARGOS (${largos.length}, más de 25 ms): ${largos.map(([a, b]) => Math.round(b - a)).join(', ')} ms`);
  console.log([...cuenta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `  ${v.toFixed(0).padStart(4)} ms  ${k}`).join('\n')); }
// (las matrices de three —updateMatrixWorld y compañía— se llevan un tercio de la lógica: quién las pide, por la primera función del
// juego que hay encima de ellas en la pila, sumando todo el rato medido)
const quienMatrices = (() => { const byId = new Map(profile.nodes.map(n => [n.id, n])), padre = new Map(), dt = profile.timeDeltas || [];
  for (const n of profile.nodes) for (const c of n.children || []) padre.set(c, n.id);
  const esThree = (c) => /three/.test(c.url || '') && !/\/src\//.test(c.url || ''), M = /^(updateMatrixWorld|updateWorldMatrix|multiplyMatrices|updateMatrix|compose|decompose|setFromRotationMatrix|setFromQuaternion|makeRotationFromQuaternion|applyMatrix4|onRotationChange|onQuaternionChange)$/;
  const cuenta = new Map(); let total = 0;
  profile.samples.forEach((id, k) => { let n = byId.get(id); if (!n || !M.test(n.callFrame.functionName) || !esThree(n.callFrame)) return; const t = (dt[k] || 0) / 1000; total += t;
    let q = n; while (q && (esThree(q.callFrame) || !q.callFrame.url)) q = byId.get(padre.get(q.id));
    const c = q?.callFrame, k2 = c ? `${c.functionName || '(anónima)'} ${(c.url || '').replace(/^.*?\/(src)\//, '$1/').replace(/\?.*$/, '')}:${c.lineNumber + 1}` : '(fuera)'; cuenta.set(k2, (cuenta.get(k2) || 0) + t); });
  return { total: Math.round(total), porQuien: [...cuenta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${v.toFixed(0).padStart(5)} ms  ${k}`) }; })();
console.log(`MATRICES: ${quienMatrices.total} ms en ${NF} fotogramas (${(quienMatrices.total / NF).toFixed(2)} ms por fotograma). Quién las pide:`); console.log(quienMatrices.porQuien.map(x => '  ' + x).join('\n'));
const dibujo = await p.evaluate(async () => {
  const rt = window.__rt, R = rt.renderer, td = [], calls = [], tris = [], largos = [];
  const f = R.render.bind(R); R.render = (...a) => { const t = performance.now(); try { return f(...a); } finally { td.push(performance.now() - t); calls.push(R.info.render.calls); tris.push(R.info.render.triangles); } };
  let ob; try { ob = new PerformanceObserver(l => { for (const e of l.getEntries()) largos.push(Math.round(e.duration)); }); ob.observe({ type: 'longtask' }); } catch (e) { }
  await new Promise(r => setTimeout(r, 10000)); R.render = f; ob?.disconnect();
  const m = (a) => { const s = [...a].sort((x, y) => x - y); return { p50: +(s[s.length >> 1] || 0).toFixed(1), p95: +(s[Math.floor(s.length * 0.95)] || 0).toFixed(1), max: +(s[s.length - 1] || 0).toFixed(1) }; };
  const inf = R.info, pr = R.getPixelRatio();
  return { imagenes: td.length, msDibujo: m(td), llamadas: m(calls), triangulos: m(tris), parones: largos.length, programas: inf.programs.length, geometrias: inf.memory.geometries, texturas: inf.memory.textures,
    pixelRatio: pr, lienzo: `${R.domElement.width}×${R.domElement.height}`, sombras: R.shadowMap.enabled };
});
// (qué hay en la escena: mallas visibles por tipo, para saber de dónde salen las llamadas)
const escena = await p.evaluate(() => { const S = window.__rt.scene, cuenta = {}; let vis = 0, inst = 0, skin = 0;
  S.traverseVisible(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; vis++; if (o.isInstancedMesh) inst++; if (o.isSkinnedMesh) skin++;
    let r = o; while (r.parent && r.parent !== S) r = r.parent; const k = (r.name || r.type || '?').slice(0, 30); cuenta[k] = (cuenta[k] || 0) + 1; });
  return { mallasVisibles: vis, instanciadas: inst, conHuesos: skin, porGrupo: Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 15) }; });
const r = { logica, dibujo, escena, matrices: quienMatrices, funciones: perfil(profile), errores: errs.slice(0, 4) };
console.log(JSON.stringify({ logica, dibujo }, null, 0)); console.log(JSON.stringify(escena)); console.log(r.funciones.join('\n')); console.log('errores', JSON.stringify(r.errores));
if (process.env.SALIDA) fs.writeFileSync(process.env.SALIDA, JSON.stringify(r, null, 1));
await b.close();
