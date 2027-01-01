// EL MEDIDOR DE MEMORIA de las pruebas (memoria-pilota.mjs, los partidos; memoria-pantallas.mjs, los menús): se pone en la página antes que nada y apunta cada reserva y cada borrado de la tarjeta
// gráfica (texturas, búferes y renderbúferes de WebGL: window.__gm) y cada lienzo 2D que sigue vivo (window.__canvases, y quién lo hizo en window.__quien). Con esa cuenta se ve lo que se queda sin soltar
export const MEDIDOR = (q) => {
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
};
