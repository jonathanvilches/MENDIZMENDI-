// EL CONTRASTE DE LA LETRA, MEDIDO SOBRE LO QUE SE VE (24 dic 2026; el autor, con Herri Pilota recién pasado al verde: «tienes que tener algún contraste
// con el verde porque si no queda todo demasiado plano y cuesta muchísimo leer… la legibilidad y el contraste»).
// Dos piezas:
//   · TEXTOS, una función que se ejecuta dentro de la página (page.evaluate): cada renglón de texto a la vista, con su caja, su color y su tamaño
//   · mide(png, textos): con la captura de esa misma pantalla, saca de los píxeles de cada caja el color que la letra tiene detrás —sea un panel, un
//     degradado, una foto o la cancha— y calcula el contraste como lo mide la norma de accesibilidad (WCAG 2: de 1 a 21)
// Un texto no llega si queda por debajo de 4,5 (la letra normal) o de 3 (la grande: 24 px, o 18,66 en negrita). Si la letra lleva cerco —una sombra
// oscura con cuerpo—, el contraste es el de la letra con su cerco, como dice la norma. Se mide sobre la imagen y no sobre el
// estilo porque el fondo de verdad lo pinta muchas veces otra capa (un ::after, una foto con su velo, la escena 3D) y por el estilo no se sabe.
// La usa tools/prueba-verde.mjs en cada pantalla por la que pasa.
import sharp from 'sharp';

export const TEXTOS = () => {
  const num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
    const s = /color\(srgb ([^)]+)\)/.exec(c || ''); if (s) { const p = s[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1]; } return null; };
  const nombre = (e) => { const c = String(e.className?.baseVal ?? e.className ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); const p = e.parentElement, pc = p ? String(p.className?.baseVal ?? p.className ?? '').trim().split(/\s+/).filter(Boolean)[0] : ''; return (pc ? '.' + pc + ' ' : '') + e.tagName.toLowerCase() + (c ? '.' + c : ''); };
  const W = innerWidth, H = innerHeight, out = [], cuenta = { apagados: 0, tapados: 0 }, rg = document.createRange();
  for (const e of document.querySelectorAll('body *')) {
    if (/^(SCRIPT|STYLE|CANVAS|IMG|VIDEO|TEMPLATE|OPTION)$/i.test(e.tagName) || e instanceof SVGElement) continue;
    const nodos = [...e.childNodes].filter(n => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent)); if (!nodos.length) continue;
    const txt = nodos.map(n => n.textContent).join('').replace(/\s+/g, ' ').trim(); if (txt.length < 2) continue;
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const cs = getComputedStyle(e), letra = num(cs.color); if (!letra) continue;
    if (cs.webkitTextFillColor && num(cs.webkitTextFillColor)?.[3] === 0) continue;   // (letra pintada con un degradado: no se mide así)
    // (lo apagado a propósito —un botón que no se puede tocar— y lo que está apareciendo o yéndose no cuentan)
    let op = 1, apagado = false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { op *= +getComputedStyle(n).opacity; if (n.disabled || n.getAttribute?.('aria-disabled') === 'true') apagado = true; }
    if (apagado || op < 0.55 || letra[3] < 0.3) { cuenta.apagados++; continue; }
    // (el primer renglón de su texto, entero dentro de la pantalla)
    rg.selectNodeContents(nodos[0]); const R = [...rg.getClientRects()].find(r => r.width >= 6 && r.height >= 6 && r.left >= 0 && r.top >= 0 && r.right <= W && r.bottom <= H); if (!R) continue;
    // (de verdad a la vista: lo que hay en su centro es él o algo suyo; si lo tapa otra cosa —una ventana encima—, no cuenta)
    { const t = document.elementFromPoint(R.left + R.width / 2, R.top + R.height / 2); if (t && t !== e && !e.contains(t) && !t.contains(e)) { cuenta.tapados++; continue; } }
    const tam = parseFloat(cs.fontSize), gorda = +cs.fontWeight >= 700;
    // (el cerco: una sombra de letra oscura y con cuerpo —2 px o más entre desplazamiento y difuminado— rodea la letra; es lo que se usa sobre una foto o
    // sobre la cancha, y la norma lo cuenta: con cerco, el contraste es el de la letra con su cerco)
    let cerco = null; if (cs.textShadow && cs.textShadow !== 'none') for (const m of cs.textShadow.matchAll(/(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/g)) { const c = num(m[1]), cuerpo = Math.abs(+m[2]) + Math.abs(+m[3]) + (+m[4] || 0); if (c && c[3] >= 0.4 && cuerpo >= 2 && (!cerco || c[3] > cerco[3])) cerco = c; }
    out.push({ x: R.left, y: R.top, w: R.width, h: R.height, letra: [letra[0], letra[1], letra[2]], a: letra[3] * op, tam: Math.round(tam * 10) / 10, gorda, cerco, quien: nombre(e), texto: txt.slice(0, 28) });
  }
  return { textos: out, cuenta, dpr: devicePixelRatio || 1 };
};

const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const hex = (c) => '#' + c.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export const razon = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };

/** png: la captura (Buffer); T: lo que devuelve TEXTOS. Devuelve { mal: [los que no llegan, del peor al mejor], medidos, sinMedir } */
export async function mide(png, T) {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, d = T.dpr || 1, mal = []; let medidos = 0, sinMedir = 0;
  for (const t of T.textos) {
    const x0 = Math.max(0, Math.floor(t.x * d)), y0 = Math.max(0, Math.floor(t.y * d)), x1 = Math.min(W, Math.ceil((t.x + t.w) * d)), y1 = Math.min(H, Math.ceil((t.y + t.h) * d)); if (x1 - x0 < 4 || y1 - y0 < 4) { sinMedir++; continue; }
    // (los píxeles de la caja: los que se parecen al color de la letra son letra; el resto, fondo)
    const fondo = []; let deLetra = 0, n = 0; const paso = Math.max(1, Math.floor(Math.sqrt((x1 - x0) * (y1 - y0) / 6000)));
    for (let y = y0; y < y1; y += paso) for (let x = x0; x < x1; x += paso) { const i = (y * W + x) * 3, r = data[i], g = data[i + 1], b = data[i + 2]; n++;
      if (Math.abs(r - t.letra[0]) + Math.abs(g - t.letra[1]) + Math.abs(b - t.letra[2]) < 70) deLetra++; else fondo.push([r, g, b]); }
    // (si no hay ni un píxel del color de la letra, la captura y la medida no son del mismo momento —un rótulo que corre— o la letra va medio transparente: no se mide)
    if (!deLetra || fondo.length < n * 0.25) { sinMedir++; continue; }
    // (el fondo que cuenta: no el más frecuente, sino el que peor le va a la letra dentro de lo normal —el 15 % más cercano a su luz—: en una foto o
    // un degradado, la parte clara para una letra clara)
    const Lt = lum(t.letra); fondo.sort((a, b) => Math.abs(lum(a) - Lt) - Math.abs(lum(b) - Lt));
    // (lo más cercano de todo es el borde suavizado de la propia letra: se salta el 12 % primero)
    const k0 = Math.floor(fondo.length * 0.12), k1 = Math.max(k0 + 1, Math.floor(fondo.length * 0.3)), tr = fondo.slice(k0, k1); let F = [0, 1, 2].map(j => tr.reduce((s, c) => s + c[j], 0) / tr.length);
    // (y si el fondo es liso —más de un tercio de sus píxeles, del mismo color—, ese color: en una letra pequeña y gruesa el borde suavizado ocupa tanto
    // que lo de arriba tomaba por fondo la mezcla de letra y fondo —menta sobre oscuro daba «verde medio»—)
    { const cubos = new Map(); for (const c of fondo) { const k = (c[0] >> 3) << 10 | (c[1] >> 3) << 5 | (c[2] >> 3); let q = cubos.get(k); if (!q) cubos.set(k, q = [0, 0, 0, 0]); q[0] += c[0]; q[1] += c[1]; q[2] += c[2]; q[3]++; }
      let top = null; for (const q of cubos.values()) if (!top || q[3] > top[3]) top = q; if (top && top[3] >= fondo.length * 0.34) F = [top[0] / top[3], top[1] / top[3], top[2] / top[3]]; }
    const a = Math.min(1, t.a), ink = [0, 1, 2].map(j => t.letra[j] * a + F[j] * (1 - a)); let r = razon(ink, F);
    if (t.cerco) { const k = Math.min(1, t.cerco[3]), halo = [0, 1, 2].map(j => t.cerco[j] * k + F[j] * (1 - k)); r = Math.max(r, razon(ink, halo)); }
    const grande = t.tam >= 24 || (t.tam >= 18.66 && t.gorda), pide = grande ? 3 : 4.5; medidos++;
    if (r < pide) mal.push({ r: +r.toFixed(2), pide, tam: Math.round(t.tam), gorda: t.gorda, letra: hex(ink), fondo: hex(F), quien: t.quien, texto: t.texto });
  }
  mal.sort((a, b) => a.r - b.r);
  return { mal, medidos, sinMedir };
}
