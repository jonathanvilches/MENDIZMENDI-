// SIN MARCOS (24 dic 2026; el autor, con una captura de la ventana de antes del partido dentro de un panel con borde: «no quiero que lo encuadres, quiero
// que aproveches todo el ancho de la pantalla; no quiero que encuadres por bloques, no hace falta» y «Aplícalo para todo lo demás»).
// MARCOS es una función que se ejecuta dentro de la página (page.evaluate): busca los BLOQUES ENCUADRADOS que hay a la vista —una zona grande de la
// pantalla, más de una décima parte, metida en una caja: con borde por tres lados o más, con un filo alrededor, o con fondo propio y esquinas redondas
// sin llegar de lado a lado—. Los botones, las pestañas, las cartas de los pelotaris y las tarjetas que se tocan no son marcos: son cosas que se pulsan.
// Devuelve la lista (vacía, si no hay ninguno). La usa tools/prueba-verde.mjs en cada pantalla por la que pasa.
export const MARCOS = () => {
  const num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const nombre = (e) => { const c = String(e.className?.baseVal ?? e.className ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); const p = e.parentElement, pc = p ? String(p.className?.baseVal ?? p.className ?? '').trim().split(/\s+/).filter(Boolean)[0] : ''; return (pc ? '.' + pc + ' ' : '') + e.tagName.toLowerCase() + (c ? '.' + c : ''); };
  const W = innerWidth, H = innerHeight, out = [];
  const PULSA = 'button, a, label, input, select, textarea, [role=button], [role=tab], [role=option], [role=radio], [role=menuitemradio], [role=switch], [data-a], [data-g], .gx-card';
  for (const e of document.querySelectorAll('body *')) {
    if (e instanceof SVGElement || /^(CANVAS|IMG|VIDEO|SCRIPT|STYLE)$/.test(e.tagName) || e.closest(PULSA) || e.closest('.mnd-qr')) continue;   // (el código QR lleva su margen blanco: sin él, la cámara no lo lee)
    const R = e.getBoundingClientRect(), x0 = Math.max(0, R.left), y0 = Math.max(0, R.top), x1 = Math.min(W, R.right), y1 = Math.min(H, R.bottom); if (x1 <= x0 || y1 <= y0 || (x1 - x0) * (y1 - y0) < W * H * 0.1) continue;
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op *= +getComputedStyle(n).opacity; if (op < 0.5) continue;
    const cs = getComputedStyle(e);
    // (el borde y el filo, suyos o de su ::before / ::after cuando ocupan toda la caja: muchos marcos van pintados ahí)
    const bordes = (c) => { let n = 0; for (const l of ['Top', 'Right', 'Bottom', 'Left']) { const w = parseFloat(c[`border${l}Width`]), k = num(c[`border${l}Color`]); if (w >= 0.5 && c[`border${l}Style`] !== 'none' && k && k[3] > 0.06) n++; } return n; };
    const conFilo = (c) => { for (const m of String(c.boxShadow || '').matchAll(/(rgba?\([^)]+\)) 0px 0px 0px (\d+(?:\.\d+)?)px/g)) { const k = num(m[1]); if (k && k[3] > 0.06 && +m[2] >= 0.5) return true; } return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 0.5 && (num(c.outlineColor)?.[3] ?? 0) > 0.06; };
    let lados = bordes(cs), filo = conFilo(cs), donde = '';
    for (const ps of ['::before', '::after']) { const p = getComputedStyle(e, ps); if (!p.content || p.content === 'none' || p.display === 'none' || +p.opacity < 0.3 || p.position !== 'absolute') continue;
      if (parseFloat(p.width) < R.width * 0.9 || parseFloat(p.height) < R.height * 0.9) continue;
      // (el filo hecho con máscara: un fondo que solo se deja ver en el borde —padding de 1 o 2 px y mask-composite—)
      const mascara = (p.maskImage && p.maskImage !== 'none') || (p.webkitMaskImage && p.webkitMaskImage !== 'none'), pintado = p.backgroundImage !== 'none' || (num(p.backgroundColor)?.[3] ?? 0) > 0.06;
      const b = bordes(p), f2 = conFilo(p) || (mascara && pintado && parseFloat(p.paddingTop) >= 0.5 && parseFloat(p.paddingTop) <= 6); if (b >= 3 || f2) { lados = Math.max(lados, b); filo = filo || f2; donde = ' en su ' + ps; } }
    const bg = num(cs.backgroundColor), conFondo = (bg && bg[3] > 0.25) || (cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage) && !/url\(/.test(cs.backgroundImage));
    const redondo = parseFloat(cs.borderTopLeftRadius) >= 6 && parseFloat(cs.borderBottomRightRadius) >= 6, suelto = R.left > 2 && R.right < W - 2;
    // (y la caja a medio quitar —28 dic 2026, la ficha de «Elige tu pelotari»: sin borde ni márgenes, pero con su fondo—: un fondo suelto con el texto pegado a su borde. El autor,
    // 23 dic: «La información y el texto está muy pegada a la línea que engloba el bloque»)
    const pegado = () => { const r = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { if (!t.data.trim() || t.parentElement.closest(PULSA)) continue; r.selectNodeContents(t); const q = r.getBoundingClientRect(); if (q.width > 1 && q.height > 1 && (q.left - R.left < 5 || R.right - q.right < 5) && q.left >= R.left - 1 && q.right <= R.right + 1) return true; } return false; };
    const por = lados >= 3 ? 'borde' : filo ? 'filo' : conFondo && redondo && suelto ? 'caja con fondo y esquinas redondas' : conFondo && suelto && !/text/.test(cs.backgroundClip || cs.webkitBackgroundClip || '') && pegado() ? 'caja con fondo y el texto pegado a su borde' : '';
    if (por) out.push(`${nombre(e)} (${por}${donde}; ${Math.round(R.width)}×${Math.round(R.height)})`);
  }
  return out;
};
