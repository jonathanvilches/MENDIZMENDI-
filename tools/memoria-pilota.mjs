// MEMORIA DE HERRI PILOTA PARTIDO A PARTIDO, COMO EN EL IPHONE (21 dic 2026; el autor: «Que no se reinicie»: el iPhone cierra la página
// cuando pasa de lo que Safari le deja, y el juego vuelve a empezar). En un iPhone emulado (844×390, a ×3), con la web compilada: la
// portada, el menú y CINCO partidos libres seguidos hasta el final (el resumen, «Volver al menú») y vuelta a empezar. En cada paso y en el
// pico de cada partido: la gráfica de verdad (texturas, búferes y renderbúferes de WebGL), JavaScript, los datos binarios, los lienzos 2D y
// los procesos del navegador. Si la memoria después de cada partido sube de uno a otro, algo se queda sin soltar (una fuga): eso es lo
// que acaba cerrando la página al tercer o cuarto partido.
// En la calidad del iPhone (la baja); Q=mid o Q=high para las otras.
// CIRCUITO=1: en vez de partidos libres, El Circuito seguido, de cuartos a la final, cada ronda en su frontón (28 dic 2026; el autor: «al empezar la final, se ha
// reiniciado solo»).
// QUIEN=1: después de cada partido, quién hizo los lienzos 2D que siguen vivos (mejor con «npx vite», que da los nombres).
// Acaba con «mal []» si, a partir del segundo, de un partido a otro no se quedan más de 9 MB sin soltar (31 dic 2026: los pelotaris de cada partido se quedaban guardados para siempre), y «errores []».
// Uso: node tools/memoria-pilota.mjs [partidos=5]   (URL=http://127.0.0.1:5190: la web compilada, servida)
import { chromium } from 'playwright-core';
import { execSync } from 'child_process';
const N = +(process.argv[2] || 5), URL = (process.env.URL || 'http://127.0.0.1:5190').replace(/\/$/, ''), q = 'low';
const chromePids = () => { try { return execSync('ps -eo pid=,args=').toString().split('\n').filter(l => /chrome-linux(64)?\/chrome/.test(l) && !/--type=/.test(l)).map(l => +l.trim().split(/\s+/)[0]); } catch (e) { return []; } };
const before = new Set(chromePids());
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const ORD = process.env.VISTA === 'ordenador';   // (VISTA=ordenador: 1440 × 900 a ×2, con ratón, como un portátil; con Q=high, su calidad)
const ctx = await b.newContext(ORD ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } : { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' });
const p = await ctx.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text().slice(0, 160)); });
await p.addInitScript(() => { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-pelota-duracion', 'rapido'); });
await p.addInitScript((q) => {
  try { localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', seen: { heroBenat: true, dog: true }, settings: { quality: q } })); } catch (e) { }
  // ---- memoria de la gráfica: cada reserva y cada borrado, por contexto
  const M = window.__gm = { tex: 0, buf: 0, rb: 0, peak: 0, ctx: 0, ctxPeak: 0, lost: 0, byCtx: [] };
  const BPP = { 0x1908: 4, 0x1907: 4, 0x1903: 1, 0x8227: 2, 0x1909: 1, 0x190A: 2, 0x1906: 1, 0x1902: 4, 0x84F9: 4 };   // RGBA, RGB(4), RED, RG, LUMINANCE, LUM_ALPHA, ALPHA, DEPTH, DEPTH_STENCIL
  const IBPP = { 0x8058: 4, 0x8C43: 4, 0x8051: 4, 0x8C41: 4, 0x8229: 1, 0x822B: 2, 0x881A: 8, 0x8814: 16, 0x822D: 2, 0x822E: 4, 0x8230: 8, 0x8D62: 2, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8D48: 1, 0x8C3A: 4, 0x8C3D: 4, 0x8059: 4, 0x8056: 2, 0x8057: 2 };
  const typeMul = (t) => t === 0x1406 ? 4 : (t === 0x140B || t === 0x8D61) ? 2 : 1;   // FLOAT ×4, HALF_FLOAT ×2
  const st = (gl) => gl.__st || (gl.__st = (() => { const s = { tex: new Map(), buf: new Map(), rb: new Map(), bt: {}, bb: {}, brb: null, unit: 0, units: {}, total: 0 }; M.byCtx.push(s); M.ctx++; M.ctxPeak = Math.max(M.ctxPeak, M.ctx); return s; })());
  const upd = () => { const t = M.tex + M.buf + M.rb; if (t > M.peak) M.peak = t; };
  const add = (s, kind, d) => { M[kind] += d; s.total += d; upd(); };
  for (const P of [window.WebGL2RenderingContext?.prototype, window.WebGLRenderingContext?.prototype].filter(Boolean)) {
    const w = (name, f) => { const o = P[name]; if (!o) return; P[name] = function (...a) { try { f.call(this, st(this), ...a); } catch (e) { } return o.apply(this, a); }; };
    w('activeTexture', function (s, u) { s.unit = u; });
    w('bindTexture', function (s, target, t) { s.units[s.unit + ':' + (target === 0x8513 || (target >= 0x8515 && target <= 0x851A) ? 0x8513 : target)] = t; });
    const boundTex = (s, target) => s.units[s.unit + ':' + ((target >= 0x8515 && target <= 0x851A) ? 0x8513 : target)];
    const setLevel = (s, t, key, bytes) => { if (!t) return; let m = s.tex.get(t); if (!m) s.tex.set(t, m = new Map()); const old = m.get(key) || 0; m.set(key, bytes); add(s, 'tex', bytes - old); };
    w('texImage2D', function (s, target, level, ifmt, ...r) {
      let wdt, hgt, fmt, type;
      if (r.length >= 6) { [wdt, hgt, , fmt, type] = r; } else { [fmt, type] = r; const src = r[2]; wdt = src?.width || src?.videoWidth || 0; hgt = src?.height || src?.videoHeight || 0; }
      setLevel(s, boundTex(s, target), target + ':' + level, wdt * hgt * (IBPP[ifmt] || BPP[fmt] || 4) * (IBPP[ifmt] ? 1 : typeMul(type)));
    });
    w('texImage3D', function (s, target, level, ifmt, wdt, hgt, dep, border, fmt, type) { setLevel(s, boundTex(s, target), target + ':' + level, wdt * hgt * dep * (IBPP[ifmt] || 4)); });
    w('texStorage2D', function (s, target, levels, ifmt, wdt, hgt) { let by = 0; for (let l = 0; l < levels; l++) by += Math.max(1, wdt >> l) * Math.max(1, hgt >> l) * (IBPP[ifmt] || 4); setLevel(s, boundTex(s, target), 'storage', by * (target === 0x8513 ? 6 : 1)); });
    w('texStorage3D', function (s, target, levels, ifmt, wdt, hgt, dep) { let by = 0; for (let l = 0; l < levels; l++) by += Math.max(1, wdt >> l) * Math.max(1, hgt >> l) * dep * (IBPP[ifmt] || 4); setLevel(s, boundTex(s, target), 'storage', by); });
    w('compressedTexImage2D', function (s, target, level, ifmt, wdt, hgt, border, data) { setLevel(s, boundTex(s, target), target + ':' + level, data?.byteLength || 0); });
    w('generateMipmap', function (s, target) { const t = boundTex(s, target), m = t && s.tex.get(t); if (!m || m.has('storage')) return; const base = m.get(target + ':0') || 0; setLevel(s, t, target + ':mips', Math.round(base / 3)); });
    w('deleteTexture', function (s, t) { const m = s.tex.get(t); if (!m) return; let by = 0; for (const v of m.values()) by += v; add(s, 'tex', -by); s.tex.delete(t); });
    w('bindBuffer', function (s, target, buf) { s.bb[target] = buf; });
    w('bufferData', function (s, target, a1) { const buf = s.bb[target]; if (!buf) return; const by = typeof a1 === 'number' ? a1 : (a1?.byteLength || 0); const old = s.buf.get(buf) || 0; s.buf.set(buf, by); add(s, 'buf', by - old); });
    w('deleteBuffer', function (s, buf) { const by = s.buf.get(buf); if (by == null) return; add(s, 'buf', -by); s.buf.delete(buf); });
    w('bindRenderbuffer', function (s, target, rb) { s.brb = rb; });
    w('renderbufferStorage', function (s, target, ifmt, wdt, hgt) { const rb = s.brb; if (!rb) return; const by = wdt * hgt * (IBPP[ifmt] || 4); const old = s.rb.get(rb) || 0; s.rb.set(rb, by); add(s, 'rb', by - old); });
    w('renderbufferStorageMultisample', function (s, target, samples, ifmt, wdt, hgt) { const rb = s.brb; if (!rb) return; const by = wdt * hgt * (IBPP[ifmt] || 4) * Math.max(1, samples); const old = s.rb.get(rb) || 0; s.rb.set(rb, by); add(s, 'rb', by - old); });
    w('deleteRenderbuffer', function (s, rb) { const by = s.rb.get(rb); if (by == null) return; add(s, 'rb', -by); s.rb.delete(rb); });
  }
  // un contexto perdido o soltado (loseContext) libera todo lo suyo
  const lc = window.WEBGL_lose_context?.prototype;
  const release = (gl) => { const s = gl.__st; if (!s || s.dead) return; s.dead = true; M.tex -= [...s.tex.values()].reduce((a, m) => a + [...m.values()].reduce((x, y) => x + y, 0), 0); M.buf -= [...s.buf.values()].reduce((a, v) => a + v, 0); M.rb -= [...s.rb.values()].reduce((a, v) => a + v, 0); M.ctx--; M.lost++; };
  const gx = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) {
    const c = gx.call(this, type, ...a);
    if (c && /webgl/.test(type) && !c.__wired) { c.__wired = true; st(c).who = (new Error().stack.split('\n').slice(2, 6).map(x => x.trim().replace(/^at /, '').replace(/\(?https?:[^)]*\/(assets|src)\//, '').slice(0, 70)).join(' < ')); st(c).canvas = this; this.addEventListener('webglcontextlost', () => release(c)); }
    return c;
  };
  // sonidos ya descodificados que siguen vivos
  { const L = window.__audios = []; for (const P of [window.BaseAudioContext?.prototype]) if (P) { const d = P.decodeAudioData; P.decodeAudioData = function (...a) { const r = d.apply(this, a); r?.then?.(x => L.push(new WeakRef(x)), () => {}); return r; }; const c = P.createBuffer; P.createBuffer = function (...a) { const x = c.apply(this, a); L.push(new WeakRef(x)); return x; }; } }
  // lienzos 2D vivos
  const C = window.__canvases = [], quien = window.__quien = new WeakMap(), pila = () => new Error().stack.split('\n').slice(3, 7).map(x => x.trim().replace(/^at /, '').replace(/\(?https?:[^)]*\//, '').replace(/\?[^:]*/, '').slice(0, 52)).join(' < ');
  const ce = Document.prototype.createElement;
  Document.prototype.createElement = function (t, ...r) { const e = ce.call(this, t, ...r); if (String(t).toLowerCase() === 'canvas') { C.push(new WeakRef(e)); quien.set(e, pila()); } return e; };
  if (window.OffscreenCanvas) { const O = window.OffscreenCanvas; window.OffscreenCanvas = function (w, h) { const o = new O(w, h); C.push(new WeakRef(o)); quien.set(o, pila()); return o; }; window.OffscreenCanvas.prototype = O.prototype; }
}, q);
const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
// procesos de este navegador (renderizador y GPU): RSS en MB
const bpid = chromePids().find(x => !before.has(x));   // el proceso principal de este navegador (el recién abierto)
const procs = () => { try { const rows = execSync('ps -eo pid=,ppid=,rss=,args=', { maxBuffer: 1 << 24 }).toString().trim().split('\n').map(l => { const m = l.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/); return m && { pid: +m[1], ppid: +m[2], rss: +m[3], args: m[4] }; }).filter(Boolean);
  const kids = new Set([bpid]); let grew = true; while (grew) { grew = false; for (const r of rows) if (kids.has(r.ppid) && !kids.has(r.pid)) { kids.add(r.pid); grew = true; } }
  const mine = rows.filter(r => kids.has(r.pid)), sum = (re) => Math.round(mine.filter(r => re.test(r.args)).reduce((a, r) => a + r.rss, 0) / 1024);
  return { render: sum(/--type=renderer/), gpu: sum(/--type=gpu-process/) }; } catch (e) { return { render: 0, gpu: 0 }; } };
const MB = (x) => Math.round(x / 1048576);
const sample = async () => {
  const m = (await cdp.send('Performance.getMetrics')).metrics, heap = MB(m.find(x => x.name === 'JSHeapUsedSize')?.value || 0);
  const hu = await cdp.send('Runtime.getHeapUsage').catch(() => ({})), ab = MB(hu.backingStorageSize || 0);   // búferes binarios (ArrayBuffer): geometría, modelos, imágenes decodificadas en JS
  const g = await p.evaluate(() => { const M = window.__gm, cs = window.__canvases.map(w => w.deref()).filter(Boolean); return { tex: M.tex, buf: M.buf, rb: M.rb, peak: M.peak, ctx: M.ctx, ctxPeak: M.ctxPeak, lienzos: cs.length, lpx: cs.reduce((s, c) => s + (c.width || 0) * (c.height || 0), 0), fase: (document.querySelector('.ld-pc')?.textContent || '') + ' ' + (document.querySelector('.ld-pc')?.closest('div[class]')?.parentElement?.querySelector('.msg')?.textContent || document.querySelector('.msg')?.textContent || '').slice(0, 34) }; }).catch(() => null);
  return { heap, ab, ...(g || {}), ...procs() };
};
const linea = (t, s) => console.log(`${t.padEnd(30)} gráfica ${String(MB(s.tex + s.buf + s.rb)).padStart(4)} MB (texturas ${MB(s.tex)}, búferes ${MB(s.buf)}) · JS ${String(s.heap).padStart(4)} · binarios ${String(s.ab).padStart(4)} · lienzos ${s.lienzos} (${MB((s.lpx || 0) * 4)} MB) · contextos ${s.ctx} · página ${s.render} · GPU ${s.gpu}`);
const gc = async () => { await p.evaluate(() => window.gc?.()); await p.waitForTimeout(1200); };
// (lo que queda de verdad: el navegador recoge lo que ya no se usa cuando quiere, y midiendo una vez bailaban 10 o 15 MB de JavaScript de un partido a otro. Cuatro veces, justo después de recoger, y la más baja)
const limpia = async () => { let m = null; for (let i = 0; i < 4; i++) { await gc(); await p.evaluate(() => window.gc?.()); const s = await sample(); if (!m || s.heap + s.ab < m.heap + m.ab) m = s; } return m; };
let pico = { g: 0, heap: 0, ab: 0, suma: 0 }, vigila = null;
const empieza = () => { pico = { g: 0, heap: 0, ab: 0, suma: 0 }; vigila = setInterval(async () => { const s = await sample().catch(() => null); if (!s) return; const g = MB(s.tex + s.buf + s.rb); pico.g = Math.max(pico.g, g); pico.heap = Math.max(pico.heap, s.heap); pico.ab = Math.max(pico.ab, s.ab); pico.suma = Math.max(pico.suma, g + s.heap + s.ab); }, 700); };
const para = () => clearInterval(vigila);
const est = () => p.evaluate(() => { const G = window.__game, Ma = G?.pelotaMatch, g = Ma?.game, pm = document.querySelector('.pm-pant');
  return { partido: !!Ma, fase: g?.phase || '', resumen: !!document.querySelector('[data-pel-cont]'), menu: !!pm && getComputedStyle(pm).display !== 'none' && pm.getClientRects().length > 0, salida: !!Ma?.cere }; });
const corre = (seg) => p.evaluate((seg) => { const rt = window.__rt, G = rt?.game; if (!rt || !G) return;
  for (const x of ['[data-mat-go]', '.pel-panel [data-pel-go]', '.pel-toss-go']) { const e = document.querySelector(x); if (e && getComputedStyle(e).opacity !== '0') { e.click(); break; } }
  rt.active = false; try { for (let i = 0; i < seg * 30; i++) rt.step(1 / 30, G, rt.input); } finally { rt.active = true; } }, seg);
const filas = [], CIRC = !!process.env.CIRCUITO;
// (y el pico al entrar: de abrir la página al menú, con los jueces y botilleros ya bajados —el autor, 21 dic 2026: «Se me ha recargado 2 veces
// al entrar»—)
empieza();
await p.goto(URL + '/?app=pilota&q=' + (process.env.Q || 'low'), { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(3000);
await gc(); let s = await sample(); linea('portada', s); filas.push(['portada', s]);
await p.evaluate(() => document.querySelector('.hp-jugar')?.click()); await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(3000);
await gc(); s = await sample(); linea('menú', s); filas.push(['menú', s]);
await p.waitForTimeout(8000); para(); console.log(`  PICO de la entrada: gráfica ${pico.g} MB · JS ${pico.heap} MB · binarios ${pico.ab} MB · las tres juntas ${pico.suma} MB`);
for (let n = 1; n <= N; n++) {
  empieza();
  if (!CIRC) { await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('[data-a=libre]')?.click()); }
  else if (n === 1) { await p.evaluate(() => document.querySelector('.pm-pant [data-a=circuito]')?.click()); await p.waitForTimeout(1500); }
  for (let i = 0; i < 400; i++) { const e = await p.evaluate(() => { const q = (s) => document.querySelector(s); if (window.__game?.pelotaMatch?.game) return 'J';
    if (q('[data-pel-go]')) q('[data-pel-go]').click(); else if (q('.lg-root:not(.out) .c3-jugar')) q('.lg-root:not(.out) .c3-jugar').click(); else if (q('.lg-root:not(.out) [data-a=play]')) q('.lg-root:not(.out) [data-a=play]').click(); else if (q('[data-a=ok]')) q('[data-a=ok]').click(); return ''; });
    if (e === 'J') break; await p.waitForTimeout(500); }
  await p.evaluate(() => document.querySelector('[data-pel-go]')?.click());
  for (let i = 0; i < 160; i++) { const e = await est(); if (/^serve|rally/.test(e.fase) && !e.salida) break; await corre(1); await p.waitForTimeout(60); }
  // (un rato de partido de verdad, con la cámara moviéndose y el público animado)
  await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.autoplay = true; }); await p.waitForTimeout(15000);
  if (process.env.CENSO) { const L = await p.evaluate(() => { const T = new Map(), G = new Map(), rt = window.__rt, camino = (o) => { const L = []; for (let x = o; x && L.length < 7; x = x.parent) L.push(x.name || x.type); return L.reverse().join('/'); };
      const R = rt.renderer.properties; rt.scene.traverse(o => { if (o.geometry) { let by = 0; const g = o.geometry; for (const k in g.attributes) by += (g.attributes[k].isInterleavedBufferAttribute ? 0 : g.attributes[k].array?.byteLength || g.attributes[k].count * g.attributes[k].itemSize * 4); by += g.index?.array?.byteLength || (g.index?.count || 0) * 2; for (const k in g.morphAttributes) for (const m of g.morphAttributes[k]) by += m.array?.byteLength || 0; if (!G.has(g)) G.set(g, { by, quien: camino(o), n: 0 }); G.get(g).n++; if (o.isInstancedMesh) G.get(g).by += o.instanceMatrix.array.byteLength; if (o.skeleton?.boneTexture && !T.has(o.skeleton.boneTexture)) T.set(o.skeleton.boneTexture, 'huesos ' + camino(o)); }
        for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture && !T.has(m[k])) T.set(m[k], k + ' ' + camino(o)); for (const U of [m.uniforms, m.userData?.camisetaU, m.userData?.U]) if (U) for (const k in U) { const v = U[k]?.value; if (v?.isTexture && !T.has(v)) T.set(v, 'u.' + k + ' ' + camino(o)); } } });
      const bp = { 1023: 4, 1028: 1, 1030: 2 }, tm = { 1015: 4, 1016: 2 }, F = [...T].map(([t, q]) => { const i = t.image || t.source?.data, w = i?.width || 0, h = i?.height || 0, comp = t.isCompressedTexture ? t.mipmaps.reduce((a, m) => a + (m.data?.byteLength || 0), 0) : 0; return { by: comp || w * h * (bp[t.format] || 4) * (tm[t.type] || 1) * (t.generateMipmaps ? 1.33 : 1), w, h, q, n: t.name || '', sub: !!R.get(t).__webglTexture }; });
      return { tex: F.filter(f => f.sub).sort((a, b) => b.by - a.by).slice(0, 70), total: F.filter(f => f.sub).reduce((a, f) => a + f.by, 0), nt: F.length, geo: [...G.values()].sort((a, b) => b.by - a.by).slice(0, 25), gt: [...G.values()].reduce((a, g) => a + g.by, 0), info: rt.renderer.info.memory }; });
    console.log('TEXTURAS de la escena', MB(L.total), 'MB en', L.nt, JSON.stringify(L.info)); for (const f of L.tex) console.log('  ', (f.by / 1048576).toFixed(1).padStart(5), `${f.w}x${f.h}`.padEnd(10), f.n.slice(0, 40), '·', f.q.slice(0, 130));
    console.log('GEOMETRÍAS', MB(L.gt), 'MB'); for (const g of L.geo) console.log('  ', (g.by / 1048576).toFixed(1).padStart(5), '×' + g.n, g.quien.slice(0, 130)); }
  if (process.env.FOTO === String(n)) { const fs = await import('node:fs'); const f = fs.createWriteStream(process.env.SNAP || '/tmp/x.heapsnapshot'); const on = (e) => f.write(e.chunk); cdp.on('HeapProfiler.addHeapSnapshotChunk', on); await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false }); cdp.off('HeapProfiler.addHeapSnapshotChunk', on); await new Promise(r => f.end(r)); console.log('foto de la memoria hecha'); }
  if (process.env.CENSO) console.log(await p.evaluate(() => { const A = (window.__audios || []).map(w => w.deref()).filter(Boolean), im = [...document.images].filter(i => i.naturalWidth), u = new Map(im.map(i => [i.currentSrc, i.naturalWidth * i.naturalHeight * 4])); const bg = new Set(); for (const e of document.querySelectorAll('*')) { const b = getComputedStyle(e).backgroundImage; const m = b && b.match(/url\("([^"]+)"\)/); if (m) bg.add(m[1]); } return `SONIDOS descodificados ${A.length}: ${Math.round(A.reduce((a, b) => a + b.length * b.numberOfChannels * 4, 0) / 1048576)} MB (${A.map(b => Math.round(b.length * b.numberOfChannels * 4 / 1048576 * 10) / 10).sort((a, b) => b - a).slice(0, 12)}) · IMÁGENES de la página ${u.size}: ${Math.round([...u.values()].reduce((a, b) => a + b, 0) / 1048576)} MB · fondos ${bg.size}: ${[...bg].map(x => x.split('/').pop().slice(0, 40)).join(', ')} · elementos ${document.querySelectorAll('*').length}`; }));
  s = await sample(); if (CIRC) console.log('  ', await p.evaluate(() => { const M = window.__game.pelotaMatch; return `${M.o.comp} · ${M.o.camp?.ronda} · ${M.court?.opts?.mitico?.id || M.court?.opts?.nombre || ''} · geometrías ${window.__rt.renderer.info.memory.geometries} texturas ${window.__rt.renderer.info.memory.textures}`; })); linea(`partido ${n}, jugando`, s); filas.push([`partido ${n}, jugando`, s]);
  await p.evaluate(() => { const g = window.__game.pelotaMatch.game; g.score.you = Math.max(g.score.you, g.target - 1);
    const up = g.update.bind(g); g.update = (dt, inp) => { const ev = up(dt, inp); if (g.phase === 'rally' && (g.rally?.hits || 0) >= 2) { g.point('you', 'bote'); return g.events; } return ev; }; });
  for (let i = 0; i < 420; i++) { const e = await est(); if (e.resumen || !e.partido) break; await corre(1); await p.waitForTimeout(60); }
  await p.waitForTimeout(2500); s = await sample(); linea(`partido ${n}, resumen`, s); filas.push([`partido ${n}, resumen`, s]);
  await p.evaluate(() => document.querySelector('[data-pel-cont]')?.click());
  for (let i = 0; i < 90; i++) { const e = await est(); if ((e.menu || CIRC) && !e.partido) break; await p.waitForTimeout(1000); }
  await p.waitForTimeout(3000); para(); s = await limpia(); linea(`partido ${n}, de vuelta al menú`, s); filas.push([`partido ${n}, menú`, s]);
  if (process.env.QUIEN) for (const [k, v] of await p.evaluate(() => { const T = {}; for (const w of window.__canvases) { const c = w.deref(); if (!c) continue; const k = window.__quien.get(c) + (c.isConnected ? ' [en la página]' : ''); (T[k] ||= [0, 0]); T[k][0] += c.width * c.height * 4 / 1048576; T[k][1]++; } return Object.entries(T).sort((a, b) => b[1][0] - a[1][0]).slice(0, 22); })) console.log('   ', v[0].toFixed(1).padStart(6), 'MB ×' + v[1], k);
  console.log(`  PICO del partido ${n}: gráfica ${pico.g} MB · JS ${pico.heap} MB · binarios ${pico.ab} MB · las tres juntas ${pico.suma} MB`);
}
// (el menú de antes del primer partido no cuenta, y del primero al segundo tampoco: el juego se guarda a propósito lo que va a volver a usar —la pista, las voces, los programas de la
// tarjeta gráfica—. Lo que importa es que, a partir del segundo, un partido más no pese más)
const suma = (r) => MB(r.tex + r.buf + r.rb) + r.heap + r.ab, men = filas.filter(f => /^partido \d+, menú$/.test(f[0])).map(f => suma(f[1]));
console.log('menú tras cada partido (gráfica + JS + binarios):', men.join(' → '), 'MB');
console.log(errs.length ? 'errores: ' + [...new Set(errs)].slice(0, 6).join(' | ') : 'sin errores');
const mal = [], sube = men.slice(2).map((m, i) => m - men[i + 1]).sort((a, b) => a - b), crece = sube.length ? sube[sube.length >> 1] : 0;   // (lo de en medio y no la media: un partido suelto con 10 MB de más, que al siguiente ya no están, no es una fuga)
if (men.length < 5) mal.push('hacen falta cinco partidos o más para saber si crece'); if (crece > 9) mal.push(`cada partido deja memoria sin soltar: ${men.join(' → ')} MB`);
// (y los lienzos: de un partido a otro, los mismos. Lo que retenía al rival de cada partido —fila 279— se ve aquí antes que en la suma: tres lienzos y 3 MB más cada vez, sin parar)
const lz = filas.filter(f => /^partido \d+, menú$/.test(f[0])).map(f => f[1].lienzos), masL = lz.slice(2).map((m, i) => m - lz[i + 1]).sort((a, b) => a - b)[Math.floor((lz.length - 2) / 2)] || 0;
console.log(`lienzos tras cada partido: ${lz.join(' → ')}`); if (masL > 0) mal.push(`cada partido deja ${masL} lienzos sin soltar: ${lz.join(' → ')}`);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify([...new Set(errs)].slice(0, 6))); await b.close(); process.exit(mal.length || errs.length ? 1 : 0);
