// La medida de la auditoría de diseño (tools/auditoria-diseno.mjs, tools/auditoria-ventanas.mjs y
// tools/auditoria-partidos.mjs): se ejecuta dentro de la página con page.evaluate(auditar, selector) y devuelve
// { cortado, encima, verde, esquina, neon, filo, sobresale, espacio, letra, color... } con lo que encuentra.
//   · sobresale: texto que se sale de la forma de su botón o de su caja (círculo, píldora, esquinas redondeadas o en ángulo)
//   · espacio: distancia de rótulo a título (12 px) y de título a texto (16 px) distinta de la común, ±2 px (de la línea
//     base de uno a lo alto de las mayúsculas del siguiente)
//   · letra: tamaño fuera de la escala (12 14 16 20 24 y de 32 en adelante) o fuente que no es del juego
//   · color: texto de un color fuera de la gama (blancos, lilas, morados y rosas)
//   · desborda: una caja (con fondo o borde) que se sale de la caja que la contiene
//   · estrecho: texto en una columna tan estrecha que va palabra a palabra, una por línea
//   · desplaza: una ventana o un bloque que hay que desplazar para verlo entero (solo vale si no se puede evitar)
//   · esquina: caja con las esquinas cortadas en ángulo (clip-path), la identidad de antes
//   · neon: el filo de neón fuera de las cartas de jugador (.gx-card), que son las únicas que lo llevan; y cajas con
//     borde, anillo o brillo de color (como mucho, una línea neutra muy tenue), o una carta de jugador sin su filo
//   · filo: botón con filo de neón, borde o anillo (los botones no llevan borde: relleno liso, y lo elegido, con relleno)
//   · forma: caja con esquinas de más de 12 px o casi rectas (la identidad: de 6 a 10 px; píldoras y círculos aparte)
//   · boton: botón con letra de lectura (Nunito) en lugar de la de los botones (estrecha o de rótulos grandes)
//   · composicion: bloques y botones que van juntos con alturas, anchos, bordes o huecos distintos; cajas con más relleno
//     a un lado que al otro; rellenos y huecos fuera de la rejilla de 4 px; bordes que casi coinciden (de 2 a 12 px)
//   · justo: texto de un botón que se sale de él o que va a menos de 2 px de su borde
//   · aire: en un botón con fondo o borde, menos de 12 px entre lo de dentro y su borde por los lados
//   · junto: texto, botones, tarjetas e imágenes seguidos con menos aire del mínimo, o texto pegado al borde de su caja
//     (sección 18: los mínimos, mayores en el ordenador)
//   · centrado: texto o icono descentrado dentro de su forma (botón, círculo, cuadrado, píldora, etiqueta), ±1,5 px
//   · imagen: imagen deformada, descentrada en su caja, recortada por un lado, con bandas vacías, desigual con sus
//     hermanas o con un encuadre que pierde mucho (va aparte: tools/auditoria-medida.mjs, sección 16)
// Con window.__auditTodo = true, «espacio» lista todas las distancias medidas (no solo las que se salen).
// MUESCA=1: los márgenes de la muesca del iPhone 12 tumbado (47 px a cada lado y 21 abajo), que estrechan las pantallas
// y los botones que respetan env(safe-area-inset-*); MUESCA=izq,der,arriba,abajo para otros. Se pone al crear la página.
export async function muesca(p, W, H) {
  const v = process.env.MUESCA; if (!v) return;
  const [left, right, top, bottom] = v === '1' ? (W > H ? [47, 47, 0, 21] : [0, 0, 47, 34]) : v.split(',').map(Number);
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { left, right, top, bottom } });
}
export const auditar = async (sel) => {
  const root = sel ? document.querySelector(sel) : document.body; if (!root) return { falta: sel };
  const st = (e) => getComputedStyle(e);
  // (visible de verdad: con tamaño, sin ocultar y sin un contenedor transparente por encima)
  const vis = (e) => { const r = e.getBoundingClientRect(), s = st(e); if (!(r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none') || e.closest('[hidden],[aria-hidden=true]')) return false;
    const d = e.closest('details:not([open])'); if (d && !e.closest('summary')) return false;   // (lo de dentro de un desplegable cerrado no se ve)
    for (let q = e; q && q !== document.body; q = q.parentElement) if (+st(q).opacity < 0.05) return false; return true; };
  const name = (e) => { const c = (typeof e.className === 'string' ? e.className : e.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); return (e.tagName.toLowerCase() + (c ? '.' + c : '')).slice(0, 34); };
  const txt = (e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const hasText = (e) => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const all = [...root.querySelectorAll('*')].filter(e => !['SCRIPT', 'STYLE', 'CANVAS'].includes(e.tagName));
  const texts = all.filter(e => hasText(e) && vis(e));
  const R = { cortado: [], encima: [], verde: [], esquina: [], neon: [], filo: [], sobresale: [], espacio: [], letra: [], color: [], desborda: [], estrecho: [], desplaza: [], forma: [], boton: [], composicion: [], justo: [], imagen: [], aire: [], junto: [], centrado: [] };
  // (tapado: lo que queda debajo de una capa opaca, como el HUD detrás de un panel, no se ve y no cuenta para «encima»
  // ni para «sobresale»; se mira qué hay encima en el centro de su primera línea, con todo tocable un momento)
  const pe = document.createElement('style'); pe.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(pe);
  const opaque = (q) => { const s = st(q), m = s.backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return (m && (m[4] == null ? 1 : +m[4]) >= 0.55) || /gradient|url/.test(s.backgroundImage); };
  const hidden = new Set();
  for (const e of texts) { const rg = document.createRange(); rg.selectNodeContents(e); const q = rg.getClientRects()[0]; if (!q) continue;
    const top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!top || top === e || e.contains(top) || top.contains(e)) continue;
    for (let a = top; a && !a.contains(e); a = a.parentElement) if (opaque(a)) { hidden.add(e); break; } }
  pe.remove();
  // 1. texto cortado
  const clips = (q) => { const s = st(q); return (/(hidden|clip)/.test(s.overflowX) || /(hidden|clip)/.test(s.overflowY) || s.clipPath !== 'none') && !/(auto|scroll)/.test(s.overflowX + s.overflowY); };
  // (un texto plegado con su botón «Ver más» se puede abrir entero: no está cortado)
  const foldable = (e) => e.classList.contains('vm-clamp') && (e.nextElementSibling?.classList.contains('vm-btn') || !!e.querySelector(':scope > .vm-btn'));
  for (const e of texts) {
    const s = st(e); if (foldable(e)) continue;
    if (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) { R.cortado.push(`${name(e)} «${txt(e)}» con puntos suspensivos`); continue; }
    if ((s.webkitLineClamp && s.webkitLineClamp !== 'none') && e.scrollHeight > e.clientHeight + 2) { R.cortado.push(`${name(e)} «${txt(e)}» recortado a ${s.webkitLineClamp} líneas`); continue; }
    // (lo que cuenta es el texto: no los brillos animados ni las sombras que también hacen crecer scrollWidth)
    if (/(hidden|clip)/.test(s.overflowX + s.overflowY)) { const rg0 = document.createRange(); rg0.selectNodeContents(e); const tr0 = rg0.getBoundingClientRect(), er = e.getBoundingClientRect();
      // (si solo se sale por arriba o por abajo, se mira la tinta: la caja de la línea de la Saira es más alta que sus letras,
      // y con line-height 1 asomaba sin que se cortase nada; se mide lo pintado, tildes y eñes incluidas, centrado en la línea)
      const fueraX = tr0.left < er.left - 1 || tr0.right > er.right + 1, fueraY = tr0.top < er.top - 2 || tr0.bottom > er.bottom + 2;
      const tintaCabe = () => { const c = document.createElement('canvas').getContext('2d'); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        const t = (s.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent).trim(), m = c.measureText(t), alto = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const fb = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, base = tr0.top + (tr0.height - fb) / 2 + m.fontBoundingBoxAscent;
        return base - m.actualBoundingBoxAscent >= er.top - 1 && base + m.actualBoundingBoxDescent <= er.bottom + 1 && alto > 0; };
      if (tr0.width && (fueraX || (fueraY && !tintaCabe()))) { R.cortado.push(`${name(e)} «${txt(e)}» no cabe en su caja`); continue; }
      // (lo que baja de la línea, como la «j» o la «g», recortado por abajo: se mide su tinta, no la caja de la línea)
      if (/(hidden|clip)/.test(s.overflowY) && /[gjpqyQç,;]/.test(s.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent)) {   /* (en mayúsculas no hay «g» ni «p» que bajen) */ const c = document.createElement('canvas').getContext('2d'); c.font = `${s.fontWeight} 100px ${s.fontFamily}`; const t = c.measureText('gjpqy'), A = t.fontBoundingBoxAscent / 100, D = t.fontBoundingBoxDescent / 100, K = t.actualBoundingBoxDescent / 100;
        let low = -Infinity; for (const n of e.childNodes) if (n.nodeType === 3 && /[gjpqyQç,;]/.test(n.textContent)) { const rg1 = document.createRange(); rg1.selectNodeContents(n); for (const q of rg1.getClientRects()) if (q.width > 1) { const k = q.height / (A + D); low = Math.max(low, q.top + A * k + K * k); } }
        if (low > er.bottom + 0.5) { R.cortado.push(`${name(e)} «${txt(e)}» con lo de debajo de la línea recortado (${(low - er.bottom).toFixed(1)} px)`); continue; } } }
    // (recortado por una caja de más arriba: se mira el texto en sí, no la caja)
    const rg = document.createRange(); rg.selectNodeContents(e); const tr = rg.getBoundingClientRect(); if (!tr.width) continue;
    for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) {
      if (/(auto|scroll)/.test(st(q).overflowX + st(q).overflowY)) break;   // (dentro de algo que se desplaza: se ve al desplazar)
      if (!clips(q)) continue; const qr = q.getBoundingClientRect();
      if (tr.top < qr.top - 1 || tr.bottom > qr.bottom + 1 || tr.left < qr.left - 1 || tr.right > qr.right + 1) { R.cortado.push(`${name(e)} «${txt(e)}» lo corta ${name(q)} (${Math.round(Math.max(qr.top - tr.top, tr.bottom - qr.bottom, qr.left - tr.left, tr.right - qr.right))} px)`); break; }
    }
  }
  // 2. texto encima de figuras o de otro texto (los rectángulos de las líneas de texto, no la caja entera)
  // (de cada línea, la parte con letra: sin el aire de arriba y de abajo de la caja de la línea)
  const lineRects = (e) => { const out = []; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n);
    // (de un texto que se pliega o se recorta, solo las líneas que se ven: las de dentro de su caja)
    const box = /(hidden|clip)/.test(st(e).overflowX + st(e).overflowY) ? e.getBoundingClientRect() : null;
    // (y recortado por lo que lo contiene: lo que queda fuera de una franja que se desplaza o de una caja que recorta no se ve)
    let vb = { left: -1e9, top: -1e9, right: 1e9, bottom: 1e9 };
    for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { const s2 = st(q); if (/(hidden|clip|auto|scroll)/.test(s2.overflowX + s2.overflowY)) { const qr = q.getBoundingClientRect(); vb = { left: Math.max(vb.left, qr.left), top: Math.max(vb.top, qr.top), right: Math.min(vb.right, qr.right), bottom: Math.min(vb.bottom, qr.bottom) }; } }
    for (const r of rg.getClientRects()) if (r.width > 2 && (!box || r.bottom <= box.bottom + 1)) { const h = r.height * 0.18, L = Math.max(r.left, vb.left), Rr = Math.min(r.right, vb.right), T = Math.max(r.top + h, vb.top), B = Math.min(r.bottom - h, vb.bottom);
      if (Rr - L > 1 && B - T > 1) out.push({ left: L, right: Rr, top: T, bottom: B, width: Rr - L, height: B - T }); } } return out; };
  // (¿va sobre una placa? un fondo opaco o un degradado entre el texto y la figura: entonces se lee bien)
  const onPlate = (e, f) => { for (let q = e; q && !q.contains(f); q = q.parentElement) { const s = st(q), m = s.backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    if (m && (m[4] == null ? 1 : +m[4]) >= 0.55) return true; if (/gradient/.test(s.backgroundImage)) return true; } return false; };
  const inter = (a, c) => Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)) * Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top));
  // (lo que se ve de una figura: su caja recortada por las de fuera que no dejan asomar lo que se sale, como la caja de la
  // figura de busto de las cartas de pelotari, que agranda la imagen y enseña solo su mitad de arriba)
  const visRect = (f) => { const r = f.getBoundingClientRect(); let L = r.left, T = r.top, Rr = r.right, B = r.bottom;
    for (let p = f.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect(); L = Math.max(L, q.left); T = Math.max(T, q.top); Rr = Math.min(Rr, q.right); B = Math.min(B, q.bottom); }
    return { left: L, top: T, right: Math.max(L, Rr), bottom: Math.max(T, B) }; };
  const figs = all.filter(e => (e.tagName === 'IMG' || e.tagName === 'svg') && vis(e)).filter(e => { const r = e.getBoundingClientRect(); return r.width >= 60 && r.height >= 60; });
  // (de una imagen con transparencia, solo cuenta lo pintado: se mira en un lienzo cuánta letra cae sobre píxeles opacos,
  // con su object-fit y object-position; si no se puede leer la imagen, cuenta su caja entera)
  const alphaCov = (img, rs) => { try {
    const r = img.getBoundingClientRect(), s = st(img), iw = img.naturalWidth, ih = img.naturalHeight; if (!iw || !ih) return null;
    let w = r.width, h = r.height, x = r.left, y = r.top; const fit = s.objectFit;
    if (fit === 'contain' || fit === 'cover' || fit === 'scale-down') { const k = (fit === 'cover' ? Math.max : Math.min)(r.width / iw, r.height / ih); w = iw * k; h = ih * k;
      const [px, py] = s.objectPosition.split(' ').map(v => /%$/.test(v) ? parseFloat(v) / 100 : 0.5); x = r.left + (r.width - w) * px; y = r.top + (r.height - h) * py; }
    const W = 96, H = Math.max(1, Math.round(96 * h / w)), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.drawImage(img, 0, 0, W, H); const d = c.getImageData(0, 0, W, H).data; let on = 0, n = 0;
    for (const q of rs) for (let yy = q.top; yy < q.bottom; yy += 2) for (let xx = q.left; xx < q.right; xx += 2) { n++; const u = Math.floor((xx - x) / w * W), v = Math.floor((yy - y) / h * H); if (u >= 0 && v >= 0 && u < W && v < H && d[(v * W + u) * 4 + 3] > 80) on++; }
    return n ? on / n : 0; } catch (e) { return null; } };
  const TL = texts.filter(e => !hidden.has(e)).map(e => ({ e, rs: lineRects(e) })).filter(x => x.rs.length);
  for (const { e, rs } of TL) {
    for (const f of figs) {
      if (f.contains(e) || e.contains(f) || onPlate(e, f)) continue;
      const fr = visRect(f), a = rs.reduce((s, r) => s + inter(r, fr), 0), tot = rs.reduce((s, r) => s + r.width * r.height, 0);
      // (se cuenta la figura que va por encima o que queda detrás sin un fondo opaco entre medias: lo que se ve)
      if (a > tot * 0.15 && f.tagName === 'IMG') { const cov = alphaCov(f, rs); if (cov !== null && cov < 0.1) continue; }
      if (a > tot * 0.15) { R.encima.push(`${name(e)} «${txt(e)}» pisa la figura ${name(f)} (${Math.round(a / tot * 100)} %)`); break; }
    }
  }
  for (let i = 0; i < TL.length; i++) for (let j = i + 1; j < TL.length; j++) {
    const A = TL[i], B = TL[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    let a = 0; for (const r of A.rs) for (const q of B.rs) a += inter(r, q);
    const m = Math.min(A.rs.reduce((s, r) => s + r.width * r.height, 0), B.rs.reduce((s, r) => s + r.width * r.height, 0));
    if (a > m * 0.08 && a > 20) R.encima.push(`${name(A.e)} «${txt(A.e)}» pisa el texto ${name(B.e)} «${txt(B.e)}»`);
  }
  // 3. verdes (tono de 75 a 170 grados, con color de verdad)
  const green = (c) => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m) return false; const [r, g, bb] = [m[1], m[2], m[3]].map(x => x / 255), al = m[4] == null ? 1 : +m[4]; if (al < 0.15) return false;
    const mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), l = (mx + mn) / 2, d = mx - mn; if (d < 0.12) return false; const sat = d / (1 - Math.abs(2 * l - 1));
    let h = mx === r ? ((g - bb) / d) % 6 : mx === g ? (bb - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return h >= 75 && h <= 170 && sat > 0.25 && l > 0.12 && l < 0.88; };
  // (los colores de los datos del juego de pelota, a propósito: cada cualidad y cada aro con el suyo, sinCajas.css 25; el
  // autor, 28 nov 2026: «añade algún color más; si no, es muy difícil diferenciar datos»)
  const DATO = '[data-q], .pz-aro.verde, .pz-aro.oro';
  const seen = new Set();
  for (const e of all) { if (!vis(e) || e.closest('svg') && e.tagName !== 'svg' || e.closest(DATO)) continue; const s = st(e);
    const cs = [['texto', hasText(e) ? s.color : ''], ['fondo', s.backgroundColor], ['borde', +parseFloat(s.borderTopWidth) ? s.borderTopColor : '']];
    for (const m of (s.backgroundImage.match(/rgba?\([^)]+\)/g) || [])) cs.push(['degradado', m]);
    for (const [k, c] of cs) if (c && green(c)) { const key = name(e) + k; if (seen.has(key)) continue; seen.add(key); R.verde.push(`${name(e)} ${k} ${c}${hasText(e) ? ` «${txt(e)}»` : ''}`); }
  }
  // 4. esquinas en ángulo: la identidad ya no las lleva (las cintas de premio, las dos mitades del VS y la silueta de escudo
  // de las cartas de pelotari, con su cinta del equipo y su filo de dentro, son formas, no cajas)
  for (const e of all) { if (!vis(e)) continue; const s = st(e); if (!/polygon/.test(s.clipPath) || e.matches('.pvs-side, .rb, .rib, #ribbons > i, .gx-card .gx-face, .gx-card .gx-eq, .gx-card .gx-lin')) continue;
    R.esquina.push(`${name(e)} con las esquinas cortadas en ángulo` + (window.__auditDetail ? ` [${s.clipPath}]` : '')); }
  // 4b. el filo de neón, solo en las cartas de jugador (.gx-card: las del torneo, la presentación, la Gran final y la
  // colección). Sobra en todo lo demás: paneles, ventanas, tarjetas, losas, rótulos y, sobre todo, botones. Se busca el
  // filo en sus tres hechuras (el contorno por dentro, el destello que gira y el aro con máscara) y además el borde o el
  // anillo de color y el brillo de color alrededor: una caja se separa del fondo con su relleno y una sombra oscura; como
  // mucho, una línea neutra muy tenue (blanca, hasta el 12 %).
  const col4 = (c) => { const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (m) return [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]];
    const k = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); return k ? [k[1] * 255, k[2] * 255, k[3] * 255, k[4] == null ? 1 : +k[4]] : null; };
  // (neutro: blanco o gris, sin tinte; tenue: hasta el 12 % de opacidad)
  const neutro = (c) => c && Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) <= 12;
  const oscuro = (c) => c && Math.max(c[0], c[1], c[2]) <= 70;
  // (las capas de una sombra: color, desplazamientos, difuminado, grosor y si va por dentro)
  const sombras = (v) => v && v !== 'none' ? v.split(/,(?![^(]*\))/).map(x => { const c = col4(x), n = x.replace(/rgba?\([^)]*\)|color\([^)]*\)/, '').match(/-?[\d.]+px/g) || []; return { c, x: parseFloat(n[0]) || 0, y: parseFloat(n[1]) || 0, blur: parseFloat(n[2]) || 0, spread: parseFloat(n[3]) || 0, inset: /inset/.test(x) }; }) : [];
  const aroMascara = (q) => ['::before', '::after'].some(ps => { const t = getComputedStyle(q, ps); return t.content !== 'none' && /xor|exclude/.test((t.webkitMaskComposite || '') + ' ' + (t.maskComposite || '')) && t.display !== 'none'; });
  const destello = (q) => /neon/.test(st(q).animationName) || ['::before', '::after'].some(ps => { const t = getComputedStyle(q, ps); return t.content !== 'none' && t.display !== 'none' && (/neon/.test(t.animationName) || (/conic-gradient/.test(t.backgroundImage) && /neon/.test(t.animationName + st(q).animationName))); });
  const contorno = (q) => { const t = st(q); return t.outlineStyle !== 'none' && parseFloat(t.outlineWidth) >= 1 && parseFloat(t.outlineOffset) <= 0 && !q.matches(':focus-visible') && (col4(t.outlineColor)?.[3] ?? 0) > 0.12; };
  const bordes = (s) => ['Top', 'Right', 'Bottom', 'Left'].filter(k => { const c = col4(s['border' + k + 'Color']); return parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] === 'solid' && c && c[3] > 0.02 && !(neutro(c) && c[3] <= 0.125); });
  const anillo = (s) => sombras(s.boxShadow).find(o => o.c && o.c[3] > 0.02 && o.blur === 0 && o.spread >= 1 && o.spread < 100 && !o.x && !o.y && !(neutro(o.c) && o.c[3] <= 0.125) && !oscuro(o.c));
  // (un velo por dentro que cubre toda la caja, de 100 px o más, es un relleno, no un anillo)
  const brillo = (s) => sombras(s.boxShadow).find(o => o.c && !o.inset && o.c[3] >= 0.2 && o.blur >= 6 && !oscuro(o.c) && !neutro(o.c));
  const esBoton = (e) => e.matches('button, [role=button], [role=tab], [role=switch], [role=radio], [role=option], a.btn, .btn, summary');
  const enCarta = (e) => !!e.closest('.gx-card');
  for (const e of all) { if (!vis(e) || e.closest('svg') || enCarta(e) || e.matches('input, select, textarea, option')) continue; const s = st(e), r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 16) continue;
    const quien = `${name(e)}${hasText(e) || esBoton(e) ? ` «${txt(e).slice(0, 20)}»` : ''}`, det = window.__auditDetail ? ` [${s.borderTopColor} ${s.borderTopWidth} · ${s.boxShadow.slice(0, 80)}]` : '';
    if (esBoton(e)) {
      // (los botones, sin filo ni borde: el principal con el degradado del juego y los demás con relleno liso; lo elegido,
      // con relleno. La raya de debajo de una pestaña también es borde: lo elegido se rellena)
      const b = bordes(s), a = anillo(s);
      if (destello(e) || aroMascara(e) || contorno(e)) R.filo.push(`${quien}: botón con filo de neón` + det);
      else if (b.length) R.filo.push(`${quien}: botón con borde (${b.join(', ').toLowerCase()})` + det);
      else if (a) R.filo.push(`${quien}: botón con anillo de ${a.spread} px` + det);
      continue; }
    if (destello(e) || aroMascara(e) || contorno(e)) { R.neon.push(`${quien} con filo de neón, y no es una carta de jugador` + det); continue; }
    if (r.width < 40 || r.height < 20) continue;
    const b = bordes(s), a = anillo(s), g = brillo(s);
    if (b.length >= 3) R.neon.push(`${quien} con borde de color` + det);
    else if (a) R.neon.push(`${quien} con anillo de color` + det);
    else if (g && !e.matches('.btn, [class*="-go"]')) R.neon.push(`${quien} con brillo de color alrededor` + det); }
  // (y al revés: una carta de jugador, salvo las de adorno, sin su filo)
  for (const e of root.querySelectorAll('.gx-card:not(.mini)')) { if (!vis(e)) continue; const t = getComputedStyle(e, '::after'); if (t.content === 'none' || t.display === 'none' || !/conic-gradient|rgb/.test(t.backgroundImage + t.backgroundColor)) R.neon.push(`${name(e)} «${txt(e).slice(0, 16)}»: carta de jugador sin filo de neón`); }

  // 5. texto que se sale de la forma de su caja: la caja pintada más cercana (fondo, borde o marco) y su forma de verdad
  const rgba = (c) => { const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const painted = (q) => { const s = st(q), bg = rgba(s.backgroundColor); if (bg && bg[3] >= 0.08) return true; if (s.backgroundImage !== 'none' || s.borderImageSource !== 'none') return true;
    // (una sola línea de borde es una raya divisoria, no una caja: hacen falta dos lados o más)
    return ['Top', 'Right', 'Bottom', 'Left'].filter(k => parseFloat(s['border' + k + 'Width']) > 0 && (rgba(s['border' + k + 'Color']) || [0, 0, 0, 0])[3] > 0.1).length >= 2; };
  // (polígono del clip-path en px: admite «12px», «50%» y «calc(100% - 12px)»)
  const coord = (v, L) => { v = v.trim(); let m = v.match(/^calc\(([\d.]+)%\s*([-+])\s*([\d.]+)px\)$/); if (m) return L * m[1] / 100 + (m[2] === '-' ? -1 : 1) * m[3];
    m = v.match(/^([-\d.]+)%$/); if (m) return L * m[1] / 100; m = v.match(/^([-\d.]+)px$/); if (m) return +m[1]; return null; };
  const poly = (q, r) => { const m = st(q).clipPath.match(/^polygon\((.*)\)$/); if (!m) return null; const pts = [];
    for (const pr of m[1].split(/,(?![^(]*\))/)) { const xy = pr.trim().match(/^(calc\([^)]*\)|\S+)\s+(calc\([^)]*\)|\S+)$/); if (!xy) return null; const x = coord(xy[1], r.width), y = coord(xy[2], r.height); if (x == null || y == null) return null; pts.push([r.left + x, r.top + y]); } return pts; };
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inside = (q, r, x, y, m) => { // (¿el punto x,y queda dentro de la forma de q, con m px de margen?)
    if (x < r.left - 0.5 || x > r.right + 0.5 || y < r.top - 0.5 || y > r.bottom + 0.5) return false;
    const P = poly(q, r); if (P) return inPoly(x, y, P);
    const s = st(q), rad = (k, d) => { const v = s['border' + k + 'Radius'].split(' ')[0]; return Math.min(/%$/.test(v) ? parseFloat(v) / 100 * d : parseFloat(v) || 0, d / 2); };
    for (const [k, cx, cy, sx, sy] of [['TopLeft', r.left, r.top, 1, 1], ['TopRight', r.right, r.top, -1, 1], ['BottomLeft', r.left, r.bottom, 1, -1], ['BottomRight', r.right, r.bottom, -1, -1]]) {
      const rx = rad(k, r.width), ry = rad(k, r.height); if (rx < 2 || ry < 2) continue; const ox = cx + sx * rx, oy = cy + sy * ry;
      if ((x - ox) * sx < 0 && (y - oy) * sy < 0 && ((x - ox) / (rx - m)) ** 2 + ((y - oy) / (ry - m)) ** 2 > 1) return false; }
    return true; };
  for (const e of texts) { if (hidden.has(e)) continue;
    let box = null; for (let q = e; q && q !== document.body && q !== root.parentElement; q = q.parentElement) { if (/(auto|scroll)/.test(st(q).overflowX + st(q).overflowY)) { box = null; break; } if (painted(q)) { box = q; break; } }
    if (!box) continue; const br = box.getBoundingClientRect(); if (br.width < 8 || br.height < 8) continue;
    let fuera = 0, dentro = 0;
    // (solo el texto propio de e: no el de lo que lleva dentro, como las opciones de un desplegable)
    const own = /(hidden|clip)/.test(st(e).overflowX + st(e).overflowY) ? e.getBoundingClientRect() : null;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n);
    for (const q of rg.getClientRects()) { if (q.width < 2 || (own && q.top >= own.bottom - 1)) continue; const h = q.height * 0.15;
      for (const [x, y] of [[q.left, q.top + h], [q.right, q.top + h], [q.left, q.bottom - h], [q.right, q.bottom - h]]) inside(box, br, x, y, 1) ? dentro++ : fuera++; } }
    // (todo fuera es un pie o una etiqueta junto a la caja, no un texto que se sale)
    if (fuera && dentro) R.sobresale.push(`${name(e)} «${txt(e)}» se sale de ${name(box)}`);
  }
  // 6. letra: escala y fuentes del juego
  const SCALE = [12, 14, 16, 20, 24], FONTS = /^["']?(Nunito|MZ Texto|MZ Display|MZ Cond|PL Titular|PL Rotulo|PL Texto)["']?$/;   // (PL: la Saira del juego de pelota, src/ui/sport.css)
  // (las cartas de pelotari se escalan enteras, como una ilustración; el texto de un SVG, a la escala con que se dibuja)
  for (const e of texts) { if (e.closest('.gx-card')) continue; const s = st(e), sv = e.closest('svg'), fz = parseFloat(s.fontSize) * (sv?.getScreenCTM?.()?.a || 1), f0 = s.fontFamily.split(',')[0].trim();
    if (fz < 31.5 && !SCALE.some(v => Math.abs(v - fz) < 0.3)) R.letra.push(`${name(e)} «${txt(e)}» ${+fz.toFixed(1)} px`);
    if (!FONTS.test(f0)) R.letra.push(`${name(e)} «${txt(e)}» fuente ${f0}`);
    if (e.style.letterSpacing === '0') R.letra.push(`${name(e)} «${txt(e)}» con las letras juntadas para caber en su botón`); }
  // 7. color del texto: blancos y grises, y la gama del juego (lilas, morados y rosas, de 240 a 345 grados)
  const hsl = (c) => { const [r, g, bb] = c.slice(0, 3).map(x => x / 255), mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), l = (mx + mn) / 2, d = mx - mn; if (d < 0.001) return [0, 0, l];
    const sat = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - bb) / d) % 6 : mx === g ? (bb - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return [h, sat, l]; };
  const cseen = new Set();
  for (const e of texts) { if (e.closest(DATO)) continue; const c = rgba(st(e).color); if (!c || c[3] < 0.3) continue; const [h, sat, l] = hsl(c);
    if (sat < 0.3 || l > 0.9 || l < 0.12 || (h >= 240 && h <= 345)) continue; const k = name(e) + st(e).color; if (cseen.has(k)) continue; cseen.add(k);
    R.color.push(`${name(e)} «${txt(e)}» ${st(e).color} (${Math.round(h)}°)`); }
  // 8. espacios: de la línea base del rótulo a la altura de mayúscula del título, y de la del título a la del texto
  // (las medidas de cada fuente se toman del lienzo: subida, bajada y altura de la H)
  const cv = document.createElement('canvas').getContext('2d'), FM = {};
  const metr = (s) => { const k = s.fontWeight + ' ' + s.fontFamily; if (!FM[k]) { cv.font = `${s.fontWeight} 100px ${s.fontFamily}`; const t = cv.measureText('H'); FM[k] = { asc: t.fontBoundingBoxAscent / 100, desc: t.fontBoundingBoxDescent / 100, cap: t.actualBoundingBoxAscent / 100 }; } return FM[k]; };
  // (el rótulo de un botón o de un campo no es un título, ni una cifra sola)
  const role = (e) => { const s = st(e), fz = parseFloat(s.fontSize); if (e.closest('button,a.btn,[role=button],input,select,label,svg') || !/\p{L}{2}/u.test(e.textContent)) return 'otro'; if (s.textTransform === 'uppercase' && fz <= 14) return 'rótulo'; if (fz >= 20 || (/^H[1-4]$/.test(e.tagName) && fz >= 16)) return 'título'; return 'texto'; };
  // (solo las líneas del texto propio, no la caja de un icono que vaya al lado: su alto no es el de la letra)
  const blocks = texts.map(e => { const rs = []; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); rs.push(...[...rg.getClientRects()].filter(q => q.width > 2)); } if (!rs.length) return null;
    const s = st(e), m = metr(s), fz = parseFloat(s.fontSize), first = rs[0], last = rs[rs.length - 1];
    // (la caja de la línea mide subida + bajada; la línea base queda a «subida» de arriba)
    const k = (first.height) / (m.asc + m.desc) || fz;
    // (un rótulo con fondo o borde, como una etiqueta, se ve hasta el borde de su caja, no hasta la línea base)
    const base = painted(e) ? e.getBoundingClientRect().bottom : last.top + m.asc * k;
    const top = painted(e) ? e.getBoundingClientRect().top : first.top + m.asc * k - m.cap * k;
    return { e, role: role(e), top, base, left: Math.min(...rs.map(q => q.left)), right: Math.max(...rs.map(q => q.right)), box: (() => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (painted(q)) return q; return null; })() }; }).filter(Boolean);
  // (lo común: 12 px de rótulo a título y 16 px de título a texto, ±2; --t-mt y --t-mb de src/style.css)
  const want = { 'rótulo→título': [10, 14], 'título→texto': [14, 18] };
  for (const A of blocks) { if (A.role === 'texto' || A.role === 'otro') continue;
    // (el bloque que va justo debajo, en la misma columna y en la misma caja)
    let best = null; for (const B of blocks) { if (B === A || B.box !== A.box || A.e.contains(B.e) || B.e.contains(A.e)) continue; const ov = Math.min(A.right, B.right) - Math.max(A.left, B.left);
      if (ov < Math.min(A.right - A.left, B.right - B.left) * 0.5) continue; const g = B.top - A.base; if (g < -4 || g > 40) continue; if (!best || g < best.g) best = { B, g }; }
    if (!best) continue;
    // (si entre los dos hay otra cosa con texto, como una fila de pestañas o de botones, no son título y texto seguidos)
    if (blocks.some(C => C !== A && C !== best.B && !A.e.contains(C.e) && !C.e.contains(A.e) && C.top > A.base - 1 && C.base < best.B.top + 1 && Math.min(A.right, C.right) > Math.max(A.left, C.left))) continue;
    // (ni si entre los dos, en el orden de la página, van unas pestañas: es la cabecera de un panel y su contenido)
    const after = (x, y) => !!(x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING);
    if ([...root.querySelectorAll('[role=tablist], .tabs')].some(T => vis(T) && after(A.e, T) && after(T, best.B.e))) continue;
    const kind = `${A.role}→${best.B.role}`; const w = want[kind]; if (!w) continue; const g = Math.round(best.g);
    // (con window.__auditDetail, también los márgenes, interlineados y el hueco del contenedor, para corregirlo)
    const det = (e) => { const s = st(e), pa = st(e.parentElement); return `[${e.parentElement.className || e.parentElement.tagName}|${pa.display} gap ${pa.rowGap}] mt ${s.marginTop} mb ${s.marginBottom} lh ${s.lineHeight} fs ${s.fontSize} pt ${s.paddingTop} pb ${s.paddingBottom}`; };
    if (window.__auditTodo || g < w[0] || g > w[1]) R.espacio.push(`${kind} ${g} px: ${name(A.e)} «${txt(A.e).slice(0, 22)}» → ${name(best.B.e)} «${txt(best.B.e).slice(0, 22)}»` + (window.__auditDetail ? `\n        A ${det(A.e)}\n        B ${det(best.B.e)}` : '')); }

  // (la regla de las hojas de estilo que pone una propiedad a un elemento: la última que le aplica, para saber dónde tocar)
  const ruleOf = (e, prop) => { let last = '?'; const walk = (rules) => { for (const r of rules) { if (r.cssRules && !r.selectorText) { if (!r.media || matchMedia(r.media.mediaText).matches) walk(r.cssRules); continue; }
    if (r.style?.[prop] && r.selectorText) { try { if (e.matches(r.selectorText)) last = r.selectorText; } catch (x) { } } } };
    for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (x) { } } return last.slice(0, 80); };
  // 9. cajas que se salen de su caja: lo que va en el flujo (no lo colocado aparte a propósito, como una etiqueta en la esquina)
  for (const e of all) { if (!vis(e) || hidden.has(e) || e.closest('svg')) continue; const s = st(e);
    // (el retrato de quien habla asoma a propósito por encima del cuadro del diálogo, como un medallón)
    if (!painted(e) || /absolute|fixed|sticky/.test(s.position) || s.transform !== 'none' || e.closest('.gx-card') || e.matches('#dialog .face')) continue;
    let P = null; for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { if (/(auto|scroll)/.test(st(q).overflowX + st(q).overflowY)) break; if (painted(q)) { P = q; break; } }
    if (!P) continue; const a = e.getBoundingClientRect(), b = P.getBoundingClientRect();
    const d = Math.max(b.left - a.left, a.right - b.right, b.top - a.top, a.bottom - b.bottom);
    if (d > 1.5) R.desborda.push(`${name(e)} «${txt(e).slice(0, 24)}» se sale de ${name(P)} (${Math.round(d)} px)`); }
  // 10. columnas tan estrechas que el texto va una palabra por línea
  for (const e of texts) { if (hidden.has(e)) continue; const words = (e.textContent || '').trim().split(/\s+/).filter(Boolean).length; if (words < 3) continue;
    const ys = new Set(); for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 2) ys.add(Math.round(q.top)); }
    if (ys.size >= 3 && words / ys.size < 1.6) R.estrecho.push(`${name(e)} «${txt(e).slice(0, 30)}» en ${ys.size} líneas de una palabra`); }
  // 11. lo que hay que desplazar para verlo entero (dentro de una ventana; la página del menú se desplaza por naturaleza)
  for (const e of all) { if (!vis(e) || e === root || e.matches('.hub-main, #hMain, .hub-main *:not(.mg-card, .mg-card *)')) continue; const s = st(e);
    if (!/(auto|scroll)/.test(s.overflowY)) continue; const d = e.scrollHeight - e.clientHeight; if (d > 4) R.desplaza.push(`${name(e)} esconde ${d} px que hay que desplazar`); }
  // 12. esquinas: redondeadas de 6 a 10 px (hasta 12), píldoras o círculos
  // (los interruptores de sí o no van en su píldora, como en todos los juegos)
  for (const e of all) { if (!vis(e) || hidden.has(e) || e.closest('svg, .gx-card, [role=switch], .pel-switch') || !painted(e)) continue; const s = st(e), r = e.getBoundingClientRect();
    const rad = Math.max(...['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'].map(k => { const v = s['border' + k + 'Radius'].split(' ')[0]; return /%$/.test(v) ? parseFloat(v) / 100 * Math.min(r.width, r.height) : parseFloat(v) || 0; }));
    const circle = Math.abs(r.width - r.height) < 2 && rad >= r.width / 2 - 1;
    // (las barras y los puntos, de menos de 17 px de alto, van redondeados: es su forma)
    const pill = rad >= r.height / 2 - 1, borde = ['Top', 'Right', 'Bottom', 'Left'].filter(k => parseFloat(s['border' + k + 'Width']) > 0).length >= 3 || s.outlineStyle !== 'none';
    if (!circle && !pill && r.height > 16 && (rad > 12.5 || (rad < 4.5 && borde && r.width >= 40))) R.forma.push(`${name(e)}${hasText(e) ? ` «${txt(e).slice(0, 20)}»` : ''} con esquinas de ${Math.round(rad)} px` + (window.__auditDetail ? ` [${ruleOf(e, 'borderRadius')}]` : '')); }
  // 13. botones con letra de lectura: los botones van en la letra estrecha o en la de rótulos grandes; las respuestas
  // de un cuestionario y las del diálogo, que son frases para leer, en la de lectura
  // (una tarjeta entera que se toca, con su nombre y sus datos, no es un rótulo de botón: se mira solo el botón de una
  // sola etiqueta)
  const label = (b) => [b, ...b.querySelectorAll('*')].filter(x => hasText(x)).length === 1 && (b.textContent || '').trim().length <= 40;
  for (const e of texts) { if (hidden.has(e)) continue; const b = e.closest('button, .btn, [role=button], [role=tab]'); if (!b || !label(b) || b.closest('.choices, .opt, .opts, .fc-opts, .q-opts') || b.matches('.opt')) continue;
    const f0 = st(e).fontFamily.split(',')[0].replace(/["']/g, '').trim(); if (!/^(MZ (Cond|Display)|PL (Rotulo|Titular))$/.test(f0)) R.boton.push(`${name(b)} «${txt(b).slice(0, 24)}» en ${f0}` + (window.__auditDetail ? ` [${ruleOf(e, 'fontFamily') + ' | ' + ruleOf(e, 'font')}]` : '')); }

  // 14. composición: lo que va junto, exacto. Los bloques (cajas con fondo o borde, botones) hermanos de una fila han de
  // tener la misma altura (si se estiran) o el mismo centro, y entre ellos el mismo hueco; los de una columna, el mismo
  // borde izquierdo y, si se estiran, el mismo ancho; una caja con bloques dentro, el mismo relleno arriba que abajo y a
  // la izquierda que a la derecha; y los rellenos y huecos, en la rejilla de 4 px (0, 1 y 2 px valen para filetes)
  const isBlock = (q) => vis(q) && !hidden.has(q) && !/absolute|fixed/.test(st(q).position) && (painted(q) || q.matches('button, .btn, [role=button]')) && q.getBoundingClientRect().width > 8;
  const px = (v) => parseFloat(v) || 0, grid = (v) => { v = Math.round(v * 100) / 100; return v <= 2 || Math.abs(v / 4 - Math.round(v / 4)) < 0.01; };
  const near = (a, b, t = 1) => Math.abs(a - b) <= t;
  for (const P of [root, ...root.querySelectorAll('*')]) { if (!vis(P) || hidden.has(P) || P.closest('svg, .gx-card')) continue; const ps = st(P);
    if (!/flex|grid/.test(ps.display) || /(auto|scroll)/.test(ps.overflowX + ps.overflowY)) continue;
    const kids = [...P.children].filter(isBlock); if (kids.length < 2) continue;
    // (en una rejilla, lo que ocupa varias filas, como un número al lado de un nombre y su barra, no se compara con
    // lo de una sola fila)
    const span = (k) => { const q = st(k); return /span\s*([2-9])/.test(q.gridRowStart + ' ' + q.gridRowEnd) || (+q.gridRowEnd - +q.gridRowStart > 1); };
    const scaledK = (k) => { const m = st(k).transform.match(/^matrix\(([^)]+)\)/); if (!m) return false; const v = m[1].split(',').map(Number); return Math.abs(v[1]) < 1e-6 && Math.abs(v[2]) < 1e-6 && (Math.abs(v[0] - 1) > 0.01 || Math.abs(v[3] - 1) > 0.01); };
    const R2 = kids.filter(k => (!/grid/.test(ps.display) || !span(k)) && !scaledK(k)).map(k => ({ k, r: k.getBoundingClientRect() }));
    // filas: los que se solapan en vertical más de la mitad
    const rows = []; for (const x of R2) { const row = rows.find(rw => { const a = rw[0].r; return Math.min(a.bottom, x.r.bottom) - Math.max(a.top, x.r.top) > Math.min(a.height, x.r.height) * 0.5; }); row ? row.push(x) : rows.push([x]); }
    const ai = ps.alignItems, colDir = /column/.test(ps.flexDirection) && /flex/.test(ps.display);
    for (const row of rows) { if (row.length < 2) continue; row.sort((a, b) => a.r.left - b.r.left);
      const hs = row.map(x => x.r.height), cs = row.map(x => x.r.top + x.r.height / 2), ts = row.map(x => x.r.top);
      const self = row.map(x => st(x.k).alignSelf);
      const stretch = /normal|stretch/.test(ai) && self.every(v => /auto|normal|stretch/.test(v));
      if (stretch && !hs.every(h => near(h, hs[0]))) R.composicion.push(`${name(P)}: fila de bloques de alturas distintas (${hs.map(Math.round).join(', ')} px)`);
      else if (/center/.test(ai) && !cs.every(c => near(c, cs[0], 1.5))) R.composicion.push(`${name(P)}: fila de bloques descentrados entre sí (${cs.map(c => Math.round(c - cs[0])).join(', ')} px)` + (window.__auditDetail ? ` [${row.map(x => name(x.k)).join(' + ')}]` : ''));
      else if (/start|baseline/.test(ai) && !ts.every(t => near(t, ts[0]))) R.composicion.push(`${name(P)}: fila de bloques que no empiezan a la misma altura`);
      // (los botones de una misma fila, del mismo alto aunque vayan centrados; no los redondos de solo icono, que son otra pieza)
      const bt = row.filter(x => x.k.matches('button, .btn, [role=button]') && !st(x.k).borderRadius.startsWith('50%') && (x.k.textContent || '').trim());
      if (bt.length > 1 && !bt.every(x => near(x.r.height, bt[0].r.height))) R.composicion.push(`${name(P)}: botones de una fila de alturas distintas (${bt.map(x => Math.round(x.r.height)).join(', ')} px)` + (window.__auditDetail ? ` [${bt.map(x => name(x.k)).join(' + ')}]` : ''));
      const gaps = row.slice(1).map((x, i) => x.r.left - row[i].r.right);
      if (gaps.length > 1 && !gaps.every(g => near(g, gaps[0]))) R.composicion.push(`${name(P)}: huecos distintos entre bloques de una fila (${gaps.map(Math.round).join(', ')} px)`);
    }
    // columnas: un bloque por fila, uno encima de otro
    if (rows.length >= 2 && rows.every(rw => rw.length === 1) && !colDir || (colDir && rows.length >= 2)) {
      const col = rows.map(rw => rw[0]).sort((a, b) => a.r.top - b.r.top);
      const ls = col.map(x => x.r.left), ws = col.map(x => x.r.width);
      const st2 = (/normal|stretch/.test(ai) || !colDir) && col.every(x => /auto|normal|stretch/.test(st(x.k).alignSelf)) && col.every(x => st(x.k).width === 'auto' || /%/.test(x.k.style.width));
      if (!/center/.test(ai) && !ls.every(l => near(l, ls[0]))) R.composicion.push(`${name(P)}: columna de bloques que no empiezan en el mismo borde (${ls.map(l => Math.round(l - ls[0])).join(', ')} px)`);
      if (st2 && /grid/.test(ps.display) === false && !ws.every(w => near(w, ws[0]))) R.composicion.push(`${name(P)}: columna de bloques de anchos distintos (${ws.map(Math.round).join(', ')} px)`);
      const vg = col.slice(1).map((x, i) => x.r.top - col[i].r.bottom);
      if (vg.length > 1 && !vg.every(g => near(g, vg[0]))) R.composicion.push(`${name(P)}: huecos distintos entre bloques de una columna (${vg.map(Math.round).join(', ')} px)`);
    }
    // la rejilla de los huecos
    for (const k of ['rowGap', 'columnGap']) { const v = px(ps[k]); if (v && !grid(v)) R.composicion.push(`${name(P)}: hueco de ${+v.toFixed(1)} px fuera de la rejilla de 4 px`); }
  }
  // cajas con bloques dentro: si su relleno es el mismo a los dos lados (lo que quiso quien la diseñó), lo que se ve ha de
  // serlo también; lo descuadran los márgenes de lo de dentro o un hijo que no llena el ancho. Se mide con las cajas de
  // los hijos (no con el texto, que acaba donde acaba la línea)
  for (const B of [root, ...root.querySelectorAll('*')]) { if (!vis(B) || hidden.has(B) || !painted(B) || B.closest('svg, .gx-card') || /^(TD|TH|TR|TABLE)$/.test(B.tagName)) continue; const bs = st(B);
    if (/(auto|scroll)/.test(bs.overflowY + bs.overflowX) || /inline/.test(bs.display) && !/inline-(flex|grid|block)/.test(bs.display)) continue;
    // (también los iconos, que van con aria-hidden: ocupan su sitio)
    const shown = (q) => { const r = q.getBoundingClientRect(), qs = st(q); return r.width > 0 && r.height > 0 && qs.visibility !== 'hidden' && qs.display !== 'none' && +qs.opacity > 0.05; };
    const kids = [...B.children].filter(q => shown(q) && !/absolute|fixed/.test(st(q).position) && !q.matches('script, style'));
    if (!kids.length || !kids.some(isBlock)) continue;
    // (de la cabecera de una ventana, sin fondo ni borde, cuenta lo que lleva dentro, no su caja)
    const extent = (q) => { if (!q.matches('header, [class*=head]') || painted(q) || q.matches('button, .btn, [role=button], img, svg, canvas, input, select, textarea') || hasText(q)) return [q.getBoundingClientRect()];
      const sub = [...q.children].filter(shown); return sub.length ? sub.flatMap(extent) : [q.getBoundingClientRect()]; };
    const rs = kids.flatMap(extent).filter(r => r.width > 0 && r.height > 0);
    for (const n of B.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width) rs.push(r); }
    if (!rs.length) continue;
    const br = B.getBoundingClientRect(), bl = px(bs.borderLeftWidth), brr = px(bs.borderRightWidth), bt = px(bs.borderTopWidth), bb = px(bs.borderBottomWidth);
    const U = { l: Math.min(...rs.map(r => r.left)), r: Math.max(...rs.map(r => r.right)), t: Math.min(...rs.map(r => r.top)), b: Math.max(...rs.map(r => r.bottom)) };
    const L = U.l - br.left - bl, Rr = br.right - brr - U.r, T = U.t - br.top - bt, Bo = br.bottom - bb - U.b;
    if (L < -1 || Rr < -1 || T < -1 || Bo < -1) continue;   // (lo que se sale ya lo dice «desborda»)
    // (no se mide la barra de progreso, que se llena a medias a propósito, ni la caja con algo puesto aparte a un lado, como
    // una flecha o una etiqueta; ni arriba y abajo la tarjeta con su foto pegada al borde de arriba)
    const deco = [...B.children].some(q => shown(q) && /absolute/.test(st(q).position) && q.getBoundingClientRect().width > 6);
    const cover = kids[0] && /^(IMG|PICTURE|CANVAS|FIGURE)$/.test(kids[0].tagName) || (kids[0] && st(kids[0]).backgroundImage.includes('url'));
    if (br.height <= 16 || deco) { /* (sin comparar a los lados) */ } else {
    const centeredH = /center/.test(bs.justifyContent) && !/column/.test(bs.flexDirection) || /center/.test(bs.alignItems) && /column/.test(bs.flexDirection);
    // (una fila alineada a la izquierda que acaba donde acaba lo de dentro deja aire a la derecha a propósito: no cuenta)
    const ragged = !centeredH && Math.abs(Rr - L) > 24;
    if ((near(px(bs.paddingLeft), px(bs.paddingRight), 0.5) || centeredH) && !ragged && !near(L, Rr, 1.5) && !/start|left|end|right/.test(bs.justifyItems + bs.justifyContent) && kids.some(q => !/start|end/.test(st(q).alignSelf + st(q).justifySelf)))
      R.composicion.push(`${name(B)}: relleno distinto a la izquierda y a la derecha (${Math.round(L)} y ${Math.round(Rr)} px)` + (window.__auditDetail ? ` [${ruleOf(B, 'padding')}]` : ''));
    const natural = (() => { const old = B.style.cssText; B.style.setProperty('height', 'auto', 'important'); B.style.setProperty('min-height', '0', 'important'); B.style.setProperty('flex', 'none', 'important'); B.style.setProperty('align-self', 'flex-start', 'important'); const h = B.getBoundingClientRect().height; B.style.cssText = old; return h; })();
    const centeredV = /center/.test(bs.alignItems) && !/column/.test(bs.flexDirection) && /flex/.test(bs.display) || /center/.test(bs.justifyContent) && /column/.test(bs.flexDirection) || /center/.test(bs.alignContent) && /grid/.test(bs.display);
    if (!(cover && T < 1) && (near(px(bs.paddingTop), px(bs.paddingBottom), 0.5) && near(natural, br.height, 1) || centeredV) && !near(T, Bo, 1.5))
      R.composicion.push(`${name(B)}: relleno distinto arriba y abajo (${Math.round(T)} y ${Math.round(Bo)} px)` + (window.__auditDetail ? ` [${ruleOf(B, 'padding')}]` : ''));
    }
    for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) { const v = px(bs[k]); if (v && !grid(v)) { R.composicion.push(`${name(B)}: relleno de ${+v.toFixed(1)} px fuera de la rejilla de 4 px`); break; } }
  }
  // 15. alineación: dentro de una misma caja (la caja pintada o el botón más cercano), lo que va uno encima de otro
  // empieza en el mismo borde, y lo que va uno al lado de otro con la misma altura, a la misma altura. Un borde que casi
  // coincide con otro (de 2 a 12 px) es un descuadre, no una decisión. Del texto cuenta donde empieza la letra, y solo si
  // va alineado a la izquierda; de las cajas, el borde de la caja (los dos lados)
  // (lo que va centrado en su fila o en su columna no se alinea por los bordes; y lo que crece un momento al pulsarlo o
  // al sonar, como un botón encendido, se mide sin ese aumento)
  const centeredIn = (q) => { const P = q.parentElement; if (!P) return false; const ps = st(P);
    return /flex/.test(ps.display) && (!/column/.test(ps.flexDirection) && /center|space-around|space-evenly/.test(ps.justifyContent) || /column/.test(ps.flexDirection) && /center/.test(ps.alignItems)) || /grid/.test(ps.display) && /center/.test(ps.justifyItems + st(q).justifySelf); };
  const holder = (q) => { for (let a = q.parentElement; a && a !== document.body; a = a.parentElement) if (a === root || painted(a) || a.matches('button, .btn, [role=button]') || /(auto|scroll)/.test(st(a).overflowX + st(a).overflowY)) return a; return document.body; };
  const groups = new Map();
  for (const q of root.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE'].includes(q.tagName) || q.closest('svg, .gx-card') || !vis(q) || hidden.has(q)) continue;
    // (una figura recortada, con fondo transparente, no enseña el borde de su caja: solo cuentan las fotos que la llenan)
    const pic = q.matches('img, picture, canvas') && (/cover|fill/.test(st(q).objectFit) || q.tagName === 'CANVAS');
    const blk = (painted(q) || q.matches('button, .btn, [role=button]') || pic) && !/inline$/.test(st(q).display), tx = !blk && hasText(q) && !/^inline$/.test(st(q).display);
    if (!blk && !tx) continue;
    const r0 = q.getBoundingClientRect(); if (r0.width < 16 || r0.height < 8) continue;
    // (una caja inclinada, como las barras y los botones en paralelogramo, se mide por su eje: sin las puntas)
    const mt = st(q).transform.match(/^matrix\(([^)]+)\)/), mv = mt ? mt[1].split(',').map(Number) : null, sk = mv && Math.abs(mv[1]) < 1e-6 && Math.abs(mv[2]) > 1e-6 ? Math.abs(mv[2]) * q.offsetHeight / 2 : 0;
    const r = { left: r0.left + sk, right: r0.right - sk, top: r0.top, bottom: r0.bottom, width: r0.width - 2 * sk, height: r0.height };
    let left = r.left;
    if (tx) { if (!/start|left/.test(st(q).textAlign) || /center/.test(st(q.parentElement).justifyContent + st(q.parentElement).alignItems) && /column/.test(st(q.parentElement).flexDirection)) continue;
      const rg = document.createRange(); rg.selectNodeContents(q); const lr = rg.getClientRects()[0]; if (!lr) continue; left = lr.left; }
    const h = holder(q); if (!groups.has(h)) groups.set(h, []);
    const sc = mv && Math.abs(mv[1]) < 1e-6 && Math.abs(mv[2]) < 1e-6 && (Math.abs(mv[0] - 1) > 0.01 || Math.abs(mv[3] - 1) > 0.01);
    groups.get(h).push({ q, blk, cen: centeredIn(q), scaled: sc, round: blk && st(q).borderRadius.startsWith('50%'), l: left, r: r.right, t: r.top, b: r.bottom, hgt: r.height, w: r.width });
  }
  const miss = (d) => d > 1.5 && d <= 12;
  // (de una fila de cosas, cuenta el borde de la primera, a la izquierda, y el de la última, a la derecha)
  // (las filas que se parten solas, como las de etiquetas, acaban donde acaban: su borde derecho no cuenta)
  const wraps = (q) => q.parentElement && /wrap/.test(st(q.parentElement).flexWrap) && !/nowrap/.test(st(q.parentElement).flexWrap);
  const beside = (a, c) => Math.min(a.b, c.b) - Math.max(a.t, c.t) > Math.min(a.hgt, c.hgt) * 0.3;
  for (const [h, m] of groups) { if (m.length < 2) continue; const out = new Set();
    // (lo que va de borde a borde de su caja, como una franja, no se alinea con lo de dentro: no cuenta)
    const hr = h.getBoundingClientRect(), hs = st(h), hl = hr.left + px(hs.borderLeftWidth), hrr = hr.right - px(hs.borderRightWidth);
    for (const a of m) { a.bleedL = a.blk && a.l <= hl + 1.5; a.bleedR = a.blk && a.r >= hrr - 1.5; }
    for (const a of m) { a.lead = !m.some(c => c !== a && !c.q.contains(a.q) && !a.q.contains(c.q) && c.r <= a.l + 1 && beside(a, c)); a.trail = !m.some(c => c !== a && !c.q.contains(a.q) && !a.q.contains(c.q) && c.l >= a.r - 1 && beside(a, c)); }
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const a = m[i], c = m[j];
      if (a.q.contains(c.q) || c.q.contains(a.q)) continue;
      const stacked = (a.b <= c.t + 1 || c.b <= a.t + 1) && Math.min(a.r, c.r) - Math.max(a.l, c.l) > 0;
      const side = (a.r <= c.l + 1 || c.r <= a.l + 1) && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 0;
      // (dos botones redondos uno encima del otro van centrados entre sí: cuenta su centro, no sus bordes)
      // (o alineados por un borde: también vale)
      if (a.round && c.round) { if (stacked && miss(Math.abs((a.l + a.r) / 2 - (c.l + c.r) / 2)) && Math.abs(a.l - c.l) > 1.5 && Math.abs(a.r - c.r) > 1.5) out.add(`${name(h)}: botones redondos casi centrados (${Math.round(Math.abs((a.l + a.r) / 2 - (c.l + c.r) / 2))} px de diferencia) [${name(a.q)} · ${name(c.q)}]`); continue; }
      if (a.cen || c.cen || a.scaled || c.scaled) continue;
      if (stacked && a.lead && c.lead && !a.bleedL && !c.bleedL && miss(Math.abs(a.l - c.l))) out.add(`${name(h)}: bordes izquierdos casi iguales (${Math.round(Math.abs(a.l - c.l))} px de diferencia) [${name(a.q)} · ${name(c.q)}]`);
      if (stacked && a.trail && c.trail && a.blk && c.blk && !a.bleedR && !c.bleedR && !wraps(a.q) && !wraps(c.q) && miss(Math.abs(a.r - c.r)) && a.w > 40 && c.w > 40) out.add(`${name(h)}: bordes derechos casi iguales (${Math.round(Math.abs(a.r - c.r))} px de diferencia) [${name(a.q)} · ${name(c.q)}]`);
      if (side && a.blk && c.blk && near(a.hgt, c.hgt) && miss(Math.abs(a.t - c.t))) out.add(`${name(h)}: cajas iguales a alturas casi iguales (${Math.round(Math.abs(a.t - c.t))} px de diferencia) [${name(a.q)} · ${name(c.q)}]`);
    }
    R.composicion.push(...out);
  }
  // 15. justo: texto de un botón que se sale de él, o que va a menos de 2 px de su borde por un lado (en el iPhone la
  // letra puede salir un pelo más ancha y entonces ya se sale). Se mide cada línea de texto contra el botón sin su borde;
  // lo de ir pegado solo cuenta en un botón con fondo o borde (un enlace o el pie de una lámina van a ras, es su forma)
  for (const b of all) { if (!b.matches('button, .btn, [role=button], [role=tab], summary') || !vis(b) || hidden.has(b) || b.closest('svg')) continue;
    const s = st(b), r = b.getBoundingClientRect(); if (r.width < 12 || r.height < 12) continue;
    const L = r.left + parseFloat(s.borderLeftWidth), Rt = r.right - parseFloat(s.borderRightWidth);
    let peor = Infinity, alto = 0; const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const pe2 = n.parentElement; if (!n.textContent.trim() || !vis(pe2) || hidden.has(pe2)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { if (q.width < 2) continue; const h = q.height * 0.2;
        peor = Math.min(peor, q.left - L, Rt - q.right); alto = Math.max(alto, r.top - (q.top + h), (q.bottom - h) - r.bottom); } }
    if (peor === Infinity) continue;
    if (peor < -0.5 || alto > 0.5) R.justo.push(`${name(b)} «${txt(b).slice(0, 30)}» se sale de su botón (${Math.round(Math.max(-peor, alto))} px)`);
    else if (peor < 2 && painted(b)) R.justo.push(`${name(b)} «${txt(b).slice(0, 30)}» pegado al borde (${peor.toFixed(1)} px)`); }
  // 16. imagen: cada imagen (las <img> y los fondos con url) centrada, cuadrada y entera en su marco
  //   · deformada: estirada, sin su proporción
  //   · descentrada: en una caja que la centra (o casi a ras) queda más a un lado que al otro, más de 1,5 px
  //   · recortada: la caja que la recorta le quita más por un lado que por el otro
  //   · bandas: una foto o lámina encajada entera que deja huecos vacíos en su marco
  //   · desiguales: las imágenes de tarjetas hermanas, de tamaños distintos o a alturas distintas
  //   · encuadre: cuánto se ve de una lámina o foto grande recortada (menos del 70 %: se pierde mucho)
  const nat = new Map();
  const bgUrl = (e) => { const m = st(e).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/); return m ? m[1] : null; };
  const pics = all.filter(e => vis(e) && !hidden.has(e) && !e.closest('svg') && (e.tagName === 'IMG' ? e.naturalWidth > 0 : !!bgUrl(e)));
  for (const e of pics) if (e.tagName !== 'IMG') { const u = bgUrl(e); if (!nat.has(u)) { const im = new Image(); im.src = u; try { await im.decode(); } catch (x) { } nat.set(u, [im.naturalWidth, im.naturalHeight]); } }
  const box = (e) => { const r = e.getBoundingClientRect(), s = st(e), px = (k) => parseFloat(s[k]) || 0;
    return { l: r.left + px('borderLeftWidth') + px('paddingLeft'), r: r.right - px('borderRightWidth') - px('paddingRight'), t: r.top + px('borderTopWidth') + px('paddingTop'), b: r.bottom - px('borderBottomWidth') - px('paddingBottom') }; };
  const nm = (e) => `${name(e)}${e.tagName === 'IMG' ? ' ' + (e.currentSrc || e.src).split('/').pop().split('?')[0].slice(0, 28) : ''}`;
  for (const e of pics) {
    const s = st(e), r = e.getBoundingClientRect(), isImg = e.tagName === 'IMG';
    const [nw, nh] = isImg ? [e.naturalWidth, e.naturalHeight] : nat.get(bgUrl(e)) || [0, 0]; if (!nw || !nh || r.width < 8 || r.height < 8) continue;
    const c = box(e), cw = c.r - c.l, ch = c.b - c.t; if (cw < 8 || ch < 8) continue;
    const big = nw >= 300 && nh >= 200 && cw >= 120;   // (una lámina o una foto, no un icono)
    // el tamaño con que se dibuja: object-fit o background-size
    let fit = isImg ? s.objectFit : 'bg', pw = cw, ph = ch;
    if (isImg) { if (fit === 'cover') { const k = Math.max(cw / nw, ch / nh); pw = nw * k; ph = nh * k; } else if (fit === 'contain' || fit === 'scale-down') { const k = Math.min(cw / nw, ch / nh, fit === 'scale-down' ? 1 : 1e9); pw = nw * k; ph = nh * k; } else if (fit === 'none') { pw = nw; ph = nh; } }
    else { const layers = s.backgroundImage.split(/,(?![^(]*\))/), i = layers.findIndex(x => /url\(/.test(x)); const sz = (s.backgroundSize.split(/,\s*/)[i] || s.backgroundSize.split(/,\s*/)[0] || 'auto').trim();
      if (sz === 'cover') { const k = Math.max(cw / nw, ch / nh); pw = nw * k; ph = nh * k; fit = 'cover'; } else if (sz === 'contain') { const k = Math.min(cw / nw, ch / nh); pw = nw * k; ph = nh * k; fit = 'contain'; }
      else { const v = sz.split(/\s+/), dim = (x, L, n) => /%$/.test(x) ? L * parseFloat(x) / 100 : /px$/.test(x) ? parseFloat(x) : null; let a = dim(v[0], cw), b2 = v[1] ? dim(v[1], ch) : null;
        if (a == null && b2 == null) { a = nw; b2 = nh; } else if (a == null) a = b2 * nw / nh; else if (b2 == null) b2 = a * nh / nw; pw = a; ph = b2; fit = 'size'; } }
    if (Math.abs((pw / ph) / (nw / nh) - 1) > 0.04) R.imagen.push(`${nm(e)} deformada: ${Math.round(cw)}×${Math.round(ch)} con una imagen de ${nw}×${nh}`);
    // (una figura con fondo transparente no deja bandas a la vista, ni una foto con su copia difuminada detrás)
    const clear = () => { if (!isImg) return false; try { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d'); g.drawImage(e, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; return d[3] < 200 || d[31] < 200 || d[227] < 200 || d[255] < 200; } catch (x) { return false; } };
    const filled = () => [...(e.parentElement?.children || [])].some(x => x !== e && /url\(/.test(st(x).backgroundImage));
    if (big && (fit === 'contain' || fit === 'scale-down') && (cw - pw > 4 || ch - ph > 4) && !clear() && !filled()) R.imagen.push(`${nm(e)} con bandas vacías de ${Math.round(Math.max(cw - pw, ch - ph))} px en su marco`);
    if (big && fit === 'cover' && !/blur/.test(s.filter)) { const vis2 = (cw * ch) / (pw * ph); if (vis2 < 0.7) R.imagen.push(`${nm(e)} encuadre: se ve el ${Math.round(vis2 * 100)} % (${Math.round(cw)}×${Math.round(ch)})`); }
    // recortada de un lado por la caja que la contiene
    for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { const qs = st(q); if (/(auto|scroll)/.test(qs.overflowX + qs.overflowY)) break;
      if (!(/(hidden|clip)/.test(qs.overflowX + qs.overflowY) || qs.clipPath !== 'none')) continue; const qr = q.getBoundingClientRect();
      const cl = Math.max(0, qr.left - r.left), cr = Math.max(0, r.right - qr.right), ct = Math.max(0, qr.top - r.top), cb = Math.max(0, r.bottom - qr.bottom);
      if ((cl > 2 || cr > 2) && Math.abs(cl - cr) > 2 && s.position !== 'absolute' && s.position !== 'fixed') R.imagen.push(`${nm(e)} recortada ${Math.round(cl)} px por la izquierda y ${Math.round(cr)} por la derecha (${name(q)})`);
      if ((ct > 2 || cb > 2) && Math.abs(ct - cb) > 2 && s.position !== 'absolute' && s.position !== 'fixed') R.imagen.push(`${nm(e)} recortada ${Math.round(ct)} px por arriba y ${Math.round(cb)} por abajo (${name(q)})`);
      break; }
    // centrada en su caja: la caja que la contiene (saltando envoltorios de su mismo tamaño)
    let p = e.parentElement; while (p && p !== document.body && st(p).display === 'contents') p = p.parentElement;
    for (let k = 0; p && k < 3; k++) { const pr = p.getBoundingClientRect(); if (Math.abs(pr.width - r.width) < 1 && Math.abs(pr.height - r.height) < 1 && p.parentElement) p = p.parentElement; else break; }
    if (!p || s.position === 'absolute' || s.position === 'fixed') continue;
    const ps = st(p), pc = box(p), kids = [...p.children].filter(x => x !== e && !x.contains(e) && vis(x) && !['absolute', 'fixed'].includes(st(x).position));
    const row = kids.some(x => { const xr = x.getBoundingClientRect(); return xr.bottom > r.top + 2 && xr.top < r.bottom - 2; });
    const col = kids.some(x => { const xr = x.getBoundingClientRect(); return xr.right > r.left + 2 && xr.left < r.right - 2; });
    const flex = /flex/.test(ps.display), grid = /grid/.test(ps.display), dir = ps.flexDirection;
    const wantX = (flex && dir.startsWith('column') && ps.alignItems === 'center') || (flex && dir.startsWith('row') && ps.justifyContent === 'center' && !row) || (grid && /center/.test(ps.justifyItems + s.justifySelf)) || (!flex && !grid && ps.textAlign === 'center' && /inline/.test(s.display));
    const wantY = (flex && dir.startsWith('row') && ps.alignItems === 'center') || (flex && dir.startsWith('column') && ps.justifyContent === 'center' && !col) || (grid && /center/.test(ps.alignItems + s.alignSelf));
    const gl = r.left - pc.l, gr = pc.r - r.right, gt = r.top - pc.t, gb = pc.b - r.bottom;
    if (!row && Math.abs(gl - gr) > 1.5 && (wantX || (Math.max(gl, gr) <= 24 && Math.min(gl, gr) >= -1))) R.imagen.push(`${nm(e)} descentrada en ${name(p)}: ${Math.round(gl)} px a la izquierda y ${Math.round(gr)} a la derecha`);
    if (!col && wantY && Math.abs(gt - gb) > 1.5) R.imagen.push(`${nm(e)} descentrada en vertical en ${name(p)}: ${Math.round(gt)} px arriba y ${Math.round(gb)} abajo`);
  }
  // desiguales: las imágenes que ocupan el mismo sitio en tarjetas hermanas (misma clase) han de medir lo mismo y estar a la misma altura
  const sig = (x) => x.tagName + '.' + [...x.classList].filter(k => !/^(on|seen|gray|got|done|ready|sel|active|locked|lock|new|pend|has-cov)$/.test(k)).sort().join('.');
  const igroups = new Map();
  for (const e of pics) { if (st(e).transform !== 'none') continue;   // (la elegida, agrandada a propósito)
    let a = e; while (a.parentElement && a.parentElement !== document.body) { const sib = [...a.parentElement.children].filter(x => x !== a && sig(x) === sig(a)); if (sib.length) break; a = a.parentElement; }
    if (!a.parentElement) continue; const path = []; for (let x = e; x && x !== a; x = x.parentElement) path.push(sig(x));
    const k2 = [sig(a), path.join('<'), sig(e)].join('|'); if (!igroups.has(a.parentElement)) igroups.set(a.parentElement, new Map());
    const g = igroups.get(a.parentElement); if (!g.has(k2)) g.set(k2, []); g.get(k2).push([e, a]); }
  for (const [par, g] of igroups) for (const [k2, list] of g) { if (list.length < 2) continue;
    const m = list.map(([e, a]) => { const r = e.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { e, w: e.offsetWidth ?? r.width, h: e.offsetHeight ?? r.height, dx: r.left - ar.left, dy: r.top - ar.top, rx: ar.right - r.right, by: ar.bottom - r.bottom }; });   // (el tamaño sin la escala de la selección o de una animación)
    const sp = (f) => Math.max(...m.map(f)) - Math.min(...m.map(f));
    if (sp(x => x.w) > 1.5 || sp(x => x.h) > 1.5) R.imagen.push(`${nm(list[0][0])} desiguales en ${name(par)}: de ${Math.round(Math.min(...m.map(x => x.w)))}×${Math.round(Math.min(...m.map(x => x.h)))} a ${Math.round(Math.max(...m.map(x => x.w)))}×${Math.round(Math.max(...m.map(x => x.h)))}`);
    else if ((sp(x => x.dy) > 1.5 && sp(x => x.by) > 1.5) || (sp(x => x.dx) > 1.5 && sp(x => x.rx) > 1.5))   // (apoyadas abajo o arriba, o a un lado, ya están en su sitio)
      R.imagen.push(`${nm(list[0][0])} desiguales en ${name(par)}: no están en el mismo sitio de su tarjeta (${Math.round(sp(x => x.dx))} px de lado, ${Math.round(sp(x => x.dy))} de alto)`); }
  for (const k of Object.keys(R)) R[k] = [...new Set(R[k])];
  // 17. aire: en un botón con fondo o borde, lo que queda entre lo de dentro (texto e iconos) y su borde por los lados,
  // medido a la altura del texto: en los botones inclinados o recortados (clip-path), desde el borde inclinado. Menos de
  // AIRE px (12) se ve pegado
  const AIRE = 12;
  const clipX = (b, r, yRel) => { const cp = st(b).clipPath; const m = cp && cp.match(/^polygon\((.+)\)$/); if (!m) return null;
    const val = (v, ref) => v.trim().endsWith('%') ? parseFloat(v) / 100 * ref : v.includes('calc') ? NaN : parseFloat(v);
    const pts = m[1].split(',').map(q => { const [x, y] = q.trim().split(/\s+/); return [val(x, r.width), val(y, r.height)]; });
    if (pts.some(([x, y]) => isNaN(x) || isNaN(y))) return null;
    const xs = []; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= yRel && y2 >= yRel) || (y2 <= yRel && y1 >= yRel)) xs.push(y1 === y2 ? x1 : x1 + (yRel - y1) / (y2 - y1) * (x2 - x1)); }
    return xs.length >= 2 ? [Math.min(...xs), Math.max(...xs)] : null; };
  for (const b of all) { if (!b.matches('button, .btn, [role=button], [role=tab]') || !vis(b) || hidden.has(b) || b.closest('svg') || !painted(b)) continue;
    const s2 = st(b), r = b.getBoundingClientRect(); if (r.width < 24 || r.height < 16) continue;
    let l = Infinity, rr = -Infinity, t = Infinity, bt = -Infinity, txt0 = false; const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const pe2 = n.parentElement; if (!n.textContent.trim() || !vis(pe2) || hidden.has(pe2)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { if (q.width < 2) continue; txt0 = true; l = Math.min(l, q.left); rr = Math.max(rr, q.right); t = Math.min(t, q.top); bt = Math.max(bt, q.bottom); } }
    if (!txt0) continue;   // (solo icono: es su forma)
    for (const ic of b.querySelectorAll('img, svg, canvas')) { if (ic.closest('svg') !== ic && ic.tagName !== 'svg' && ic.closest('svg')) continue; if (!vis(ic)) continue; const q = ic.getBoundingClientRect(); if (q.width < 4 || q.width > r.width * 0.45) continue; l = Math.min(l, q.left); rr = Math.max(rr, q.right); }   // (una foto de portada que llena la tarjeta no es un icono: no cuenta)
    let L = r.left + parseFloat(s2.borderLeftWidth), Rt = r.right - parseFloat(s2.borderRightWidth);
    const c = clipX(b, r, (t + bt) / 2 - r.top); if (c) { L = Math.max(L, r.left + c[0]); Rt = Math.min(Rt, r.left + c[1]); }
    const gap = Math.min(l - L, Rt - rr);
    if (gap < AIRE) R.aire.push(`${name(b)} «${txt(b).slice(0, 30)}» ${gap.toFixed(0)} px de aire por un lado (izq ${(l - L).toFixed(0)}, dcha ${(Rt - rr).toFixed(0)}${c ? ', borde inclinado' : ''})`); }
  // 18. junto: lo que va uno debajo de otro (o al lado) en la misma caja, con menos aire del mínimo. Se mide lo que se ve:
  // del texto, de lo alto de sus mayúsculas a su línea base; de botones, tarjetas e imágenes, su caja. Los mínimos, en el
  // ordenador (1200 × 700 o más) algo mayores: texto y botón 12 px (16), texto y tarjeta 12 (16), un texto que acaba y un
  // título que empieza otro bloque 16 (24), botones o tarjetas entre sí 8 (16 las tarjetas), imagen y texto 8, y entre dos
  // textos seguidos 6. También el texto pegado al borde de su caja (8 px; los botones van en «aire»). Rótulo → título y
  // título → texto van en «espacio», a la medida exacta
  const big = innerWidth >= 1200 && innerHeight >= 700;
  // (visible a la vista: un icono de adorno lleva aria-hidden para los lectores de pantalla, pero se ve)
  const shown = (e) => { const r = e.getBoundingClientRect(), s = st(e); if (!(r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none') || e.closest('[hidden]')) return false;
    for (let q = e; q && q !== document.body; q = q.parentElement) if (+st(q).opacity < 0.05) return false; return true; };
  // (de un icono cuenta lo pintado, no su caja: los márgenes transparentes de la imagen o del dibujo no se ven)
  const alphaBox = new Map();
  const inkOf = (ic) => { const q = ic.getBoundingClientRect();
    try {
      if (ic.tagName === 'svg') { const bb = ic.getBBox(), m = ic.getScreenCTM(); if (!bb.width || !m) return q; const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y + bb.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
        return { left: Math.max(q.left, Math.min(pts[0].x, pts[1].x)), right: Math.min(q.right, Math.max(pts[0].x, pts[1].x)), top: Math.max(q.top, Math.min(pts[0].y, pts[1].y)), bottom: Math.min(q.bottom, Math.max(pts[0].y, pts[1].y)) }; }
      if (ic.tagName === 'IMG' && ic.complete && ic.naturalWidth && /^(fill|contain)$/.test(st(ic).objectFit)) { let a = alphaBox.get(ic.currentSrc);
        if (!a) { const W = ic.naturalWidth, H = ic.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(ic, 0, 0); const d = g.getImageData(0, 0, W, H).data;
          let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          a = x1 < 0 ? [0, 0, 1, 1] : [x0 / W, y0 / H, (x1 + 1) / W, (y1 + 1) / H]; alphaBox.set(ic.currentSrc, a); }
        // (con «contain», la imagen va centrada en su caja con su proporción)
        let L = q.left, T = q.top, w = q.width, h = q.height; if (st(ic).objectFit === 'contain') { const k = Math.min(q.width / ic.naturalWidth, q.height / ic.naturalHeight); w = ic.naturalWidth * k; h = ic.naturalHeight * k; L += (q.width - w) / 2; T += (q.height - h) / 2; }
        return { left: L + a[0] * w, top: T + a[1] * h, right: L + a[2] * w, bottom: T + a[3] * h }; }
    } catch (e) { }
    return q; };
  const CTRL = 'button, .btn, a.btn, [role=button], [role=tab], input, select, textarea';
  const boxOf = (e) => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (painted(q)) return q; return null; };
  const loose = (e, upTo) => { for (let q = e; q && q !== upTo && q !== document.body; q = q.parentElement) if (/absolute|fixed|sticky/.test(st(q).position)) return true; return false; };
  const items = [];
  for (const B of blocks) { if (hidden.has(B.e) || B.e.closest(CTRL) || B.e.closest('svg, .gx-card') || loose(B.e, B.box)) continue;
    // (un texto plegado, como el de «Ver más», se ve hasta donde lo corta su caja)
    let bot = B.base, cut = Infinity; for (let q = B.e; q && q !== B.box && q !== document.body; q = q.parentElement) if (/(hidden|clip)/.test(st(q).overflowY)) cut = Math.min(cut, q.getBoundingClientRect().bottom);
    if (cut < bot) { const m = metr(st(B.e)), ls = []; for (const n of B.e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); ls.push(...[...rg.getClientRects()].filter(q => q.width > 2 && q.bottom <= cut + 1)); }
      const last = ls.sort((x, y) => y.bottom - x.bottom)[0]; bot = last ? last.top + m.asc * (last.height / (m.asc + m.desc)) : cut; }   // (la línea base de la última línea que se ve)
    items.push({ e: B.e, t: B.role, top: B.top, bot, left: B.left, right: B.right, box: B.box }); }
  for (const e of all) { if (!(e.matches('img, svg') ? shown(e) : vis(e)) || hidden.has(e) || e.closest('.gx-card')) continue;
    let t = null; if (e.matches(CTRL) && !e.parentElement.closest(CTRL)) t = 'botón';
    else if (e.matches('img, svg, canvas') && !e.parentElement.closest('svg') && !e.closest(CTRL)) t = 'imagen';
    else if (painted(e) && !e.closest(CTRL) && !e.closest('svg')) t = 'tarjeta';
    if (!t) continue; let r = e.getBoundingClientRect(); if (r.width < (t === 'imagen' ? 20 : 40) || r.height < (t === 'imagen' ? 20 : 24)) continue;
    // (un botón sin fondo ni borde, como una pestaña, se ve hasta donde llega lo que lleva: su texto y su icono)
    if (t === 'botón' && !painted(e)) { const q = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }, add = (k) => { q.left = Math.min(q.left, k.left); q.top = Math.min(q.top, k.top); q.right = Math.max(q.right, k.right); q.bottom = Math.max(q.bottom, k.bottom); };
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { if (!n.textContent.trim() || !vis(n.parentElement)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const k of rg.getClientRects()) if (k.width > 1) add(k); }
      for (const ic of e.querySelectorAll('img, svg')) if (shown(ic) && !ic.parentElement.closest('svg')) add(ic.getBoundingClientRect());
      if (q.left === Infinity) continue; r = q; }
    if (t === 'imagen') r = inkOf(e);   // (lo pintado del icono, no su caja)
    // (lo que se funde por un borde con una máscara no acaba en su caja: no se mide)
    const box = boxOf(e); if (loose(e, box) || st(e).maskImage !== 'none' || st(e).webkitMaskImage && st(e).webkitMaskImage !== 'none') continue; items.push({ e, t, top: r.top, bot: r.bottom, left: r.left, right: r.right, box }); }
  const cls = (t) => t === 'botón' ? 'botón' : t === 'imagen' ? 'imagen' : t === 'tarjeta' ? 'tarjeta' : 'texto';
  const MIN = (a, b) => { const A = cls(a.t), B = cls(b.t), k = [A, B].sort().join('+');
    if (a.t === 'rótulo' && /botón|tarjeta/.test(B)) return big ? 12 : 8;   // (el rótulo de una casilla, junto a ella)
    if (A === 'texto' && B === 'texto') return a.t === 'texto' && /título|rótulo/.test(b.t) ? (big ? 24 : 16) : 6;
    return ({ 'botón+texto': big ? 16 : 12, 'tarjeta+texto': big ? 16 : 12, 'botón+botón': 8, 'tarjeta+tarjeta': big ? 16 : 8, 'botón+tarjeta': big ? 16 : 8,
      'imagen+texto': 8, 'botón+imagen': 8, 'imagen+tarjeta': 8, 'imagen+imagen': 4 })[k]; };
  // (lo que va dentro de una tira que se desplaza y lo que va fuera no se miden juntos: al desplazar, uno pasa por debajo del otro)
  const roll = (e) => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/(auto|scroll)/.test(st(q).overflowX + st(q).overflowY)) return q; return null; };
  for (const it of items) it.roll = roll(it.e);
  const nested = (a, b) => a.e.contains(b.e) || b.e.contains(a.e) || a.roll !== b.roll;
  const seenJ = new Set();
  for (const A of items) {
    // debajo: lo más cercano que empieza por debajo de A y comparte columna con él
    let best = null; for (const B of items) { if (B === A || B.box !== A.box || nested(A, B)) continue; const ov = Math.min(A.right, B.right) - Math.max(A.left, B.left);
      if (ov < Math.min(24, (A.right - A.left) * 0.5, (B.right - B.left) * 0.5)) continue; const g = B.top - A.bot; if (g < -2 || B.top < (A.top + A.bot) / 2) continue; if (!best || g < best.g) best = { B, g }; }
    // al lado: lo más cercano a la derecha, en la misma fila (solo si uno de los dos es un botón, una tarjeta o una imagen)
    let side = null; for (const B of items) { if (B === A || B.box !== A.box || nested(A, B) || (cls(A.t) === 'texto' && cls(B.t) === 'texto')) continue;
      const ov = Math.min(A.bot, B.bot) - Math.max(A.top, B.top); if (ov < Math.min(A.bot - A.top, B.bot - B.top) * 0.5) continue; const g = B.left - A.right; if (g < -2) continue; if (!side || g < side.g) side = { B, g }; }
    for (const [hit, dir] of [[best, '↓'], [side, '→']]) { if (!hit) continue; const B = hit.B;
      if (A.t !== 'texto' && cls(A.t) === 'texto' && cls(B.t) === 'texto' && want[`${A.t}→${B.t}`]) continue;   // (va en «espacio»)
      let m = MIN(A, B); if (dir === '→' && cls(A.t) === 'texto' !== (cls(B.t) === 'texto')) m = Math.min(m, 8);   // (al lado de un texto, como un icono o un botón en su fila, 8 px)
      if (dir === '→' && (cls(A.t) === 'imagen' || cls(B.t) === 'imagen')) m = 4;   // (un icono junto a su texto)
      const g = Math.round(hit.g); if (g >= m) continue;
      const k2 = name(A.e) + txt(A.e).slice(0, 12) + dir + name(B.e) + txt(B.e).slice(0, 12); if (seenJ.has(k2)) continue; seenJ.add(k2);
      const det = (e) => { const s = st(e); return `[${ruleOf(e, 'margin') !== '?' ? ruleOf(e, 'margin') : ruleOf(e, 'marginTop')}] mt ${s.marginTop} mb ${s.marginBottom}`; };
      R.junto.push(`${A.t}${dir}${B.t} ${g} px (mín ${m}): ${name(A.e)} «${txt(A.e).slice(0, 22)}» → ${name(B.e)} «${txt(B.e).slice(0, 22)}»` + (window.__auditDetail ? `\n        A ${det(A.e)} · padre ${name(A.e.parentElement)} gap ${st(A.e.parentElement).rowGap}/${st(A.e.parentElement).columnGap}\n        B ${det(B.e)}` : '')); } }
  // (el texto pegado al borde de su caja: cajas de 80 × 40 px o más que no son botones)
  for (const A of items) { if (cls(A.t) !== 'texto' || !A.box || A.box.matches(CTRL) || A.box.closest(CTRL)) continue; const r = A.box.getBoundingClientRect(), s = st(A.box);
    if (r.width < 80 || r.height < 40 || r.height > innerHeight * 0.8 || A.box.contains(root) || /(auto|scroll)/.test(s.overflowX + s.overflowY)) continue;   // (no el fondo de toda la pantalla)
    const L = r.left + px(s.borderLeftWidth), Rr = r.right - px(s.borderRightWidth), T = r.top + px(s.borderTopWidth), Bt = r.bottom - px(s.borderBottomWidth);
    if (A.right < L || A.left > Rr || A.bot < T || A.top > Bt) continue;   // (fuera de la caja: no es suyo, va desplazado o recortado)
    const d = Math.min(A.left - L, Rr - A.right, A.top - T, Bt - A.bot); if (d >= 8) continue;
    const k2 = 'borde' + name(A.box) + txt(A.e).slice(0, 16); if (seenJ.has(k2)) continue; seenJ.add(k2);
    R.junto.push(`borde ${Math.round(d)} px (mín 8): ${name(A.e)} «${txt(A.e).slice(0, 22)}» en ${name(A.box)} (izq ${Math.round(A.left - L)}, dcha ${Math.round(Rr - A.right)}, arriba ${Math.round(A.top - T)}, abajo ${Math.round(Bt - A.bot)})`); }
  // 19. centrado: lo que va dentro de una forma (botón, círculo, cuadrado, píldora, etiqueta, casilla), su texto y su icono,
  // en el centro: lo mismo arriba que abajo y, si va centrado (un círculo, un cuadrado, un icono solo o lo alineado al
  // centro), lo mismo a la izquierda que a la derecha, ±1,5 px. Del texto cuenta lo que se ve: de lo alto de sus mayúsculas
  // a su línea base. Solo formas de hasta 120 px de alto (o cuadradas) y sin otras cajas dentro; lo colocado aparte, como
  // una marca en la esquina, no cuenta
  const TOL = 1.5;
  for (const P of all) {
    if (!vis(P) || hidden.has(P) || P.closest('svg, .gx-card') || P.matches('input, select, textarea, img, svg') || !painted(P)) continue;
    const r = P.getBoundingClientRect(), s = st(P), square = Math.abs(r.width - r.height) <= 2 && r.height <= 160;
    // (formas: botones, y cajas pequeñas como etiquetas, casillas y círculos; no una fila entera ni un panel)
    if (r.width < 16 || r.height < 16 || (!square && r.height > 120) || (!P.matches('button, .btn, a, [role=button], [role=tab]') && r.width > 320) || /(auto|scroll)/.test(s.overflowX + s.overflowY)) continue;
    let leaf = true; for (const q of P.querySelectorAll('*')) { if (q.parentElement.closest('svg') || q.matches('img, svg') || !shown(q) || loose(q, P)) continue; if (painted(q)) { leaf = false; break; } }
    if (!leaf) continue;
    const ink = [], w = document.createTreeWalker(P, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const pe = n.parentElement; if (!n.textContent.trim() || !vis(pe) || hidden.has(pe) || loose(pe, P)) continue; const m = metr(st(pe)), rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { if (q.width < 1) continue; const k = q.height / (m.asc + m.desc), base = q.top + m.asc * k; ink.push({ top: base - m.cap * k, bot: base, left: q.left, right: q.right }); } }
    for (const ic of P.querySelectorAll('img, svg')) { if (ic.parentElement.closest('svg') || !shown(ic) || loose(ic, P)) continue; if (ic.getBoundingClientRect().width < 4) continue; const q = inkOf(ic); ink.push({ top: q.top, bot: q.bottom, left: q.left, right: q.right, ic: true }); }
    if (!ink.length) continue;
    const T = Math.min(...ink.map(q => q.top)), B = Math.max(...ink.map(q => q.bot)), Lx = Math.min(...ink.map(q => q.left)), Rx = Math.max(...ink.map(q => q.right));
    const iT = r.top + px(s.borderTopWidth), iB = r.bottom - px(s.borderBottomWidth), iL = r.left + px(s.borderLeftWidth), iR = r.right - px(s.borderRightWidth);
    if (B < iT || T > iB || Rx < iL || Lx > iR) continue;   // (lo de dentro va fuera de la forma: eso es «sobresale»)
    const col = /column/.test(s.flexDirection) && /flex/.test(s.display), flex = /flex/.test(s.display), grid = /grid/.test(s.display);
    // (una flecha o una marca dibujada con ::before o ::after no se puede medir: entonces, solo arriba y abajo)
    const pseudo = ['::before', '::after'].some(k => { const q = getComputedStyle(P, k); return q.content !== 'none' && q.content !== 'normal' && !/absolute|fixed/.test(q.position) && q.display !== 'none'; });
    const hc = !pseudo && (square || (ink.length === 1 && ink[0].ic) || s.textAlign === 'center' || (flex && /center/.test(col ? s.alignItems : s.justifyContent)) || (grid && /center/.test(s.justifyItems + s.justifyContent)));
    const dy = ((T - iT) - (iB - B)) / 2, dx = ((Lx - iL) - (iR - Rx)) / 2, out = [];
    if (Math.abs(dy) > TOL) out.push(`${Math.abs(dy).toFixed(1)} px más ${dy > 0 ? 'abajo' : 'arriba'}`);
    if (hc && Math.abs(dx) > TOL) out.push(`${Math.abs(dx).toFixed(1)} px más a la ${dx > 0 ? 'derecha' : 'izquierda'}`);
    if (out.length) R.centrado.push(`${name(P)} «${txt(P).slice(0, 24)}» ${Math.round(r.width)}×${Math.round(r.height)}: ${out.join(' y ')}` + (window.__auditDetail ? ` [${ruleOf(P, 'padding') !== '?' ? ruleOf(P, 'padding') : ruleOf(P, 'paddingTop')}] pad ${s.padding} lh ${s.lineHeight}` : '')); }
  return R;
};
