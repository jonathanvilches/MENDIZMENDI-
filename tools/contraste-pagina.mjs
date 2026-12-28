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
    // (el nombre a medio salir en el borde de una fila que sigue —el degradado que dice «hay más»: ep2-fila—: se difumina a propósito; al deslizar se lee entero)
    { let difumina = false; for (let n = e.parentElement; n && n !== document.body && !difumina; n = n.parentElement) { if (n.scrollWidth <= n.clientWidth + 1) continue; const c = getComputedStyle(n), g = String(c.maskImage && c.maskImage !== 'none' ? c.maskImage : c.webkitMaskImage || ''); if (!/linear-gradient\(90deg/.test(g)) continue; const q = n.getBoundingClientRect();
        // (y si la fila va en marcha —la cinta de «Última hora»—, con más margen: entre medir y hacer la foto la palabra se corre, y en la máquina cargada llegaba ya difuminada; 28 dic 2026)
        let marcha = false; for (let x = e; x && x !== n; x = x.parentElement) { const k = getComputedStyle(x); if (k.animationName !== 'none' && k.animationIterationCount === 'infinite') marcha = true; }
        const borde = marcha ? 110 : 28; difumina = R.right > q.right - borde || (R.left < q.left + borde && /^linear-gradient\(90deg, rgba\(0, 0, 0, 0\)/.test(g)); }
      if (difumina) { cuenta.apagados++; continue; } }
    // (de verdad a la vista: lo que hay en su centro es él o algo suyo; si lo tapa otra cosa —una ventana encima—, no cuenta)
    { const t = document.elementFromPoint(R.left + R.width / 2, R.top + R.height / 2); if (t && t !== e && !e.contains(t) && !t.contains(e)) { cuenta.tapados++; continue; } }
    const tam = parseFloat(cs.fontSize), gorda = +cs.fontWeight >= 700;
    // (el cerco: una sombra de letra oscura y con cuerpo —2 px o más entre desplazamiento y difuminado— rodea la letra; es lo que se usa sobre una foto o
    // sobre la cancha, y la norma lo cuenta: con cerco, el contraste es el de la letra con su cerco)
    let cerco = null; if (cs.textShadow && cs.textShadow !== 'none') for (const m of cs.textShadow.matchAll(/(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/g)) { const c = num(m[1]), cuerpo = Math.abs(+m[2]) + Math.abs(+m[3]) + (+m[4] || 0); if (c && c[3] >= 0.4 && cuerpo >= 2 && (!cerco || c[3] > cerco[3])) cerco = c; }
    // (hasta dónde se puede mirar alrededor del renglón sin salirse de lo suyo: la caja de su elemento —una etiqueta, una barra con su nombre—; si el
    // elemento es el propio renglón —un texto en línea—, la de su padre)
    let E = e.getBoundingClientRect(); if (E.width - R.width < 4 && E.height - R.height < 4 && e.parentElement) E = e.parentElement.getBoundingClientRect();
    out.push({ caja: [E.left, E.top, E.right, E.bottom], x: R.left, y: R.top, w: R.width, h: R.height, letra: [letra[0], letra[1], letra[2]], a: letra[3] * op, tam: Math.round(tam * 10) / 10, gorda, cerco, quien: nombre(e), texto: txt.slice(0, 28) });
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
    // (la caja del renglón, con un margen alrededor: en una letra pequeña y gruesa la caja justa es casi toda letra y borde suavizado, y apenas queda fondo que mirar)
    const m = Math.max(2, Math.round(t.h * 0.2)), C = t.caja || [-1e9, -1e9, 1e9, 1e9];   // (el margen, sin salirse de la caja de su elemento: fuera de una etiqueta pequeña ya es otra cosa —la foto de debajo—)
    const x0 = Math.max(0, Math.floor(Math.max(t.x - m, Math.min(C[0], t.x)) * d)), y0 = Math.max(0, Math.floor(Math.max(t.y - m, Math.min(C[1], t.y)) * d)), x1 = Math.min(W, Math.ceil(Math.min(t.x + t.w + m, Math.max(C[2], t.x + t.w)) * d)), y1 = Math.min(H, Math.ceil(Math.min(t.y + t.h + m, Math.max(C[3], t.y + t.h)) * d)); if (x1 - x0 < 4 || y1 - y0 < 4) { sinMedir++; continue; }
    // (los píxeles de la caja: los que se parecen al color de la letra son letra. EL FONDO QUE CUENTA ES EL QUE RODEA A LA LETRA: los píxeles que quedan a
    // 2, 3 o 4 de alguno de letra —el de al lado es su borde suavizado, mezcla de los dos, y no vale—. Lo demás de la caja (un filo que cruza por debajo, la
    // foto de más allá) no es lo que hay detrás de la letra)
    const w = x1 - x0, h = y1 - y0, st = Math.max(1, Math.floor(Math.sqrt(w * h / 20000))), gw = Math.ceil(w / st), gh = Math.ceil(h / st), px = (gx, gy) => ((y0 + Math.min(h - 1, gy * st)) * W + x0 + Math.min(w - 1, gx * st)) * 3;
    let L = new Uint8Array(gw * gh), deLetra = 0; for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { const i = px(gx, gy); if (Math.abs(data[i] - t.letra[0]) + Math.abs(data[i + 1] - t.letra[1]) + Math.abs(data[i + 2] - t.letra[2]) < 70) { L[gy * gw + gx] = 1; deLetra++; } }
    // (si no hay ni un píxel del color de la letra, la captura y la medida no son del mismo momento —un rótulo que corre— o la letra va medio transparente: no se mide)
    if (!deLetra || deLetra > gw * gh * 0.75) { sinMedir++; continue; }
    const crece = (A) => { const B = new Uint8Array(A.length); for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { let v = 0; for (let dy = -1; dy <= 1 && !v; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = gy + dy, xx = gx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw && A[yy * gw + xx]) { v = 1; break; } } B[gy * gw + gx] = v; } return B; };
    const D1 = crece(L), D4 = crece(crece(crece(D1))); let fondo = [];
    // (sin salirse a los lados del propio renglón: al lado puede haber otro texto —la cifra junto a su rótulo: «72 VEL»— y sus píxeles no son fondo)
    const gx0 = Math.max(0, Math.floor((t.x * d - 1 - x0) / st)), gx1 = Math.min(gw - 1, Math.ceil(((t.x + t.w) * d + 1 - x0) / st));
    // (ni lo que es de OTRO texto: la cifra que va justo encima de su rótulo —«72» sobre «VEL»— queda a tres píxeles y es blanca; no es su fondo)
    const otros = T.textos.filter(o => o !== t && o.x < (x1 / d) && o.x + o.w > (x0 / d) && o.y < (y1 / d) && o.y + o.h > (y0 / d)), deOtro = (gx, gy) => { const X = (x0 + gx * st) / d, Y = (y0 + gy * st) / d; for (const o of otros) if (X >= o.x - 1 && X <= o.x + o.w + 1 && Y >= o.y + o.h * 0.12 && Y <= o.y + o.h * 0.88 && !(Y >= t.y && Y <= t.y + t.h && X >= t.x && X <= t.x + t.w)) return true; return false; };
    for (let k = 0; k < L.length; k++) if (D4[k] && !D1[k] && k % gw >= gx0 && k % gw <= gx1 && !deOtro(k % gw, (k / gw) | 0)) { const i = px(k % gw, (k / gw) | 0); fondo.push([data[i], data[i + 1], data[i + 2]]); }
    if (fondo.length < 12) { fondo = []; for (let k = 0; k < L.length; k++) if (!D1[k]) { const i = px(k % gw, (k / gw) | 0); fondo.push([data[i], data[i + 1], data[i + 2]]); } }
    if (fondo.length < 6) { sinMedir++; continue; }
    // (y de ese cerco, no el color más frecuente sino el que peor le va a la letra dentro de lo normal —el 35 % más cercano a su luz—: en una foto o un
    // degradado, la parte clara para una letra clara)
    const Lt = lum(t.letra); fondo.sort((p, q) => Math.abs(lum(p) - Lt) - Math.abs(lum(q) - Lt));
    const tr = fondo.slice(0, Math.max(3, Math.floor(fondo.length * 0.35))), F = [0, 1, 2].map(j => tr.reduce((s2, c) => s2 + c[j], 0) / tr.length);
    const a = Math.min(1, t.a), ink = [0, 1, 2].map(j => t.letra[j] * a + F[j] * (1 - a)); let r = razon(ink, F);
    if (t.cerco) { const k = Math.min(1, t.cerco[3]), halo = [0, 1, 2].map(j => t.cerco[j] * k + F[j] * (1 - k)); r = Math.max(r, razon(ink, halo)); }
    const grande = t.tam >= 24 || (t.tam >= 18.66 && t.gorda), pide = grande ? 3 : 4.5; medidos++;
    if (r < pide) mal.push({ r: +r.toFixed(2), pide, tam: Math.round(t.tam), gorda: t.gorda, letra: hex(ink), fondo: hex(F), quien: t.quien, texto: t.texto });
  }
  mal.sort((a, b) => a.r - b.r);
  return { mal, medidos, sinMedir };
}
