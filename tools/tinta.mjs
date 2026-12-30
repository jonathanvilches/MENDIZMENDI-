// LA TINTA DE LOS TEXTOS (30 dic 2026), para las pruebas que miran que nada se pise: dónde está dibujada de verdad cada línea de texto —no su renglón, que con la letra de los
// títulos es mucho más alto— y sus botones. Y el aire que queda entre ellos: aire(T). La usan prueba-cartel.mjs y prueba-comienzo.mjs, que la meten en la página: await p.evaluate(TINTA) y, dentro, tinta('.fp').
export const TINTA = `window.tinta = (raiz, { salta = '', pasa = null } = {}) => {
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { a.pause(); a.currentTime = a.effect.getTiming().delay; } });   // (las que no acaban —lo que flota—, en su sitio de partida)
  const ctx = (window.__ctx ||= document.createElement('canvas').getContext('2d')), T = [], R = typeof raiz === 'string' ? document.querySelector(raiz) : raiz, it = document.createTreeWalker(R, NodeFilter.SHOW_TEXT);
  for (let n; (n = it.nextNode());) {
    if (!n.data.trim()) continue; const el = n.parentElement, cs = getComputedStyle(el); if (cs.visibility === 'hidden' || !el.getClientRects().length || el.closest('svg, script, style') || (salta && el.closest(salta)) || (pasa && !pasa(el))) continue;
    const g = document.createRange(); g.selectNodeContents(n); const px = parseFloat(cs.fontSize), txt = cs.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data;
    ctx.font = \`\${cs.fontStyle} \${cs.fontWeight} \${px}px \${cs.fontFamily}\`; const m = ctx.measureText(txt.trim());
    for (const q of g.getClientRects()) { if (q.width < 1) continue; const base = q.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
      T.push({ txt: txt.trim().replace(/\\s+/g, ' ').slice(0, 26), px, x0: q.left, x1: q.right - (parseFloat(cs.letterSpacing) || 0), y0: base - m.actualBoundingBoxAscent, y1: base + m.actualBoundingBoxDescent, b: el.closest('button'), el }); }
  }
  return T;
};
// (el aire entre dos textos distintos, uno debajo del otro: seis décimas de la letra más pequeña, como poco —en las líneas de una misma lista, un tercio—; y entre dos que van seguidos, media letra. «El texto se junta demasiado… que respire todo el diseño»)
window.aire = (T, { pasa = () => false, lista = '' } = {}) => {
  const mal = [];
  T.forEach((t, i) => T.slice(i + 1).forEach(u => {
    if (t.el === u.el || t.el.contains(u.el) || u.el.contains(t.el) || t.txt === '·' || u.txt === '·' || pasa(t, u)) return; const p = Math.min(t.px, u.px), k = (t.el.parentElement === u.el.parentElement && t.el.tagName === u.el.tagName) || (lista && t.el.closest(lista) && u.el.closest(lista)) ? 0.33 : 0.6, x = Math.min(t.x1, u.x1) - Math.max(t.x0, u.x0), y = Math.min(t.y1, u.y1) - Math.max(t.y0, u.y0);
    if (x > 1 && y <= 0 && -y < k * p - 0.5) mal.push(\`«\${t.txt}» y «\${u.txt}», a \${(-y).toFixed(1)} px (letra de \${p.toFixed(0)}: \${(k * p).toFixed(1)})\`);
    if (y > 1 && x <= 0 && -x < Math.min(10, 0.5 * p) - 0.5) mal.push(\`«\${t.txt}» y «\${u.txt}», uno al lado del otro a \${(-x).toFixed(1)} px\`);
  }));
  return mal;
}`;

/** Los escalones de color del fondo de un cartel, mirados en la imagen (el autor, 30 dic 2026: «si hay líneas, colores, todas las transiciones tienen que ser muy suaves, muy fluidas, muy
    orgánicas»): se deja solo el fondo y el difuminado del pie, sin textos, figuras ni chispas, con los haces a mitad de camino, y se busca el salto más grande entre dos puntos a cuatro píxeles.
    Devuelve [salto (0-255), x, y]: un degradado suave no pasa de unos pocos; una línea, un corte o el borde de un haz, de veinte para arriba. p: la página */
// (con el dispositivo ahogado, la foto pilla a veces una chispa que aún no se ha escondido: 15 niveles donde siempre hay 7. Una línea de verdad sale en todas las fotos: si pasa, se mira otra vez)
export async function escalon(p, limite = 14) { let r = await mira(p); for (let i = 0; i < 2 && r[0] > limite; i++) { const o = await mira(p); if (o[0] < r[0]) r = o; } return r; }
async function mira(p) {
  const st = await p.addStyleTag({ content: '.fp *, .fp *::before, .fp *::after { visibility: hidden !important; } .fp-fondo, .fp-fondo i:not(.fp-chispas), .fp-plano u, .fp .fp-pie, .fp .fp-pie::before { visibility: visible !important; }' });
  await p.evaluate(() => document.getAnimations().forEach(a => { const q = a.effect.getTiming(); if (q.iterations === Infinity) { a.pause(); a.currentTime = q.delay + q.duration * 0.5; } else a.finish(); }));
  const img = (await p.screenshot({ type: 'png', scale: 'css' })).toString('base64');
  const r = await p.evaluate(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'), w = c.width = i.width, h = c.height = i.height, x = c.getContext('2d'); x.drawImage(i, 0, 0); const D = x.getImageData(0, 0, w, h).data; let m = [0, 0, 0];
    for (let y = 0; y < h - 4; y += 3) for (let k = 0; k < w - 4; k += 1) { const a = (y * w + k) * 4; for (const b of [a + 16, a + w * 16]) for (let e = 0; e < 3; e++) { const v = Math.abs(D[a + e] - D[b + e]); if (v > m[0]) m = [v, k, y]; } } return m; }, img);
  await st.evaluate(e => e.remove()); await p.evaluate(() => document.getAnimations().forEach(a => { if (a.playState === 'paused') a.play(); })); return r;
}
