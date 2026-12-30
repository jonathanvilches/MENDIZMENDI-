// LOS RÓTULOS DEL PARTIDO, MEDIDOS UNO A UNO (28 dic 2026; el autor, con dos capturas del entrenamiento: «no sale la imagen del pelotari en la circunferencia, el texto se
// sobresale, los rótulos se sobresalen… se mezclan viejos diseños y nuevos diseños… mira todo uno por uno, bloque por bloque»). ROTULOS se ejecuta dentro de la página
// (page.evaluate) y mira todo lo que hay a la vista del marcador, los avisos y los botones del partido —.pel-root, sin las ventanas—:
//  · cada cara, con su foto cargada, y nada escrito dentro de su círculo;
//  · cada texto, entero y dentro de su bloque, con aire a los lados: se mide la tinta de la letra, también lo que sobresale la cursiva;
//  · ningún bloque con marco —borde o filo claro alrededor—: el diseño de ahora son bloques lisos;
//  · ningún bloque fuera de la pantalla, ni encima de otro.
// Devuelve la lista de lo que está mal (vacía, si nada). La usa tools/prueba-rotulos.mjs
export const ROTULOS = () => {
  const R0 = document.querySelector('.pel-root'), out = []; if (!R0) return ['no hay marcador'];
  const W = innerWidth, H = innerHeight, num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const seVe = (e) => { if (!e.getClientRects().length) return false; let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none') return false; if (n === e && c.visibility === 'hidden') return false; op *= +c.opacity; } return op > 0.35; };
  const nom = (e) => { const c = String(e.className?.baseVal ?? e.className ?? '').trim().split(/\s+/).filter(x => x && !/^(on|d|solo|largo|azul|rojo)$/.test(x))[0], q = e.closest('[data-side]')?.dataset.side; return (c ? '.' + c : e.tagName.toLowerCase()) + (q ? ` (${q === 'you' ? 'tú' : 'rival'})` : ''); };
  // (los adornos de los rótulos grandes —la palabra repetida detrás, los tantos que pasan antes del último, la onda de la pelota— no son texto que leer)
  const EXCLUYE = '.pel-panel,.pm-hoja,.pel-stick,.pel-stickhint,.pel-teclas,.pf-eco,.pw-e,.pw-o,.pf-m u:not(:last-child)'; const dentro = (e) => !e.closest(EXCLUYE);
  // (el fondo de un bloque: suyo o de su ::before, que es donde van las franjas inclinadas)
  const pinta = (e) => { const f = (c) => (num(c.backgroundColor)?.[3] ?? 0) > 0.25 || /gradient/.test(c.backgroundImage); const c = getComputedStyle(e); if (f(c) && !/text/.test(c.webkitBackgroundClip || c.backgroundClip || '')) return true; const p = getComputedStyle(e, '::before'); return p.content && p.content !== 'none' && p.display !== 'none' && p.position === 'absolute' && f(p); };
  // 1 · las caras
  for (const c of R0.querySelectorAll('.ps-cara')) { if (!seVe(c)) continue; const im = c.querySelector('img,svg'), tx = c.textContent.trim(); if (tx) out.push(`cara ${nom(c)}: dentro del círculo pone «${tx.slice(0, 16)}»`); if (!im) out.push(`cara ${nom(c)}: el círculo está vacío, sin foto`); }
  for (const im of R0.querySelectorAll('img')) if (dentro(im) && seVe(im) && !(im.complete && im.naturalWidth > 0)) out.push(`foto ${nom(im.parentElement)}: no carga (${(im.getAttribute('src') || 'sin dirección').split('/').pop().slice(0, 40)})`);
  // (los dos nombres del marcador, con la misma letra)
  { const F = [...R0.querySelectorAll('.ps-cab>span')].filter(seVe).map(e => parseFloat(getComputedStyle(e).fontSize)); if (F.length === 2 && Math.abs(F[0] - F[1]) > 0.2) out.push(`marcador: un nombre va a ${F[0]} px y el otro a ${F[1]}`); }
  // 2 · los textos, en su bloque (la tinta: canvas, con la misma letra)
  const x = (window.__tinta ||= document.createElement('canvas').getContext('2d')), w = document.createTreeWalker(R0, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let t; (t = w.nextNode());) { const s = t.data.trim(), e = t.parentElement; if (!s || !dentro(e) || e.closest('.ps-cara') || !seVe(e)) continue;
    const cs = getComputedStyle(e), fz = parseFloat(cs.fontSize); if (fz < 4) continue; r.selectNodeContents(t); const L = [...r.getClientRects()].filter(q => q.width > 1); if (!L.length) continue;
    let ini = Math.min(...L.map(q => q.left)), fin = Math.max(...L.map(q => q.right)); const alto = Math.min(...L.map(q => q.top)), bajo = Math.max(...L.map(q => q.bottom)), z = e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1;   // (z: lo que está ampliado, para contar el espacio entre letras)
    if (L.length === 1) { x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; try { x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch (er) { /* sin esa medida */ } const m = x.measureText(cs.textTransform === 'uppercase' ? s.toUpperCase() : s); const esc = m.width > 1 ? (fin - ini) / m.width : 1; fin = Math.max(ini + m.actualBoundingBoxRight * Math.min(esc, 1.6), fin - (parseFloat(cs.letterSpacing) || 0) * z); ini = ini - Math.max(0, m.actualBoundingBoxLeft); }
    let b = e; while (b && b !== R0 && !pinta(b)) b = b.parentElement; const suelta = !b || b === R0, q = suelta ? { left: 0, right: W, top: 0, bottom: H } : b.getBoundingClientRect(), aire = suelta ? 0 : e.closest('.pel-btn') ? 0 : 2, que = `«${s.slice(0, 30)}» ${nom(e)}`;
    // (con puntos suspensivos basta con que falte medio píxel para que se coma tres letras —«MAIAL…»—, y scrollWidth va redondeado: se mide el nombre suelto, aparte)
    const puntos = cs.textOverflow === 'ellipsis' && /hidden|clip/.test(cs.overflowX) && (() => { const c = e.cloneNode(true); c.style.cssText += ';position:absolute;visibility:hidden;flex:none;width:auto;max-width:none;overflow:visible;text-overflow:clip;transition:none'; e.parentElement.appendChild(c); const w = c.getBoundingClientRect().width; c.remove(); return w > e.getBoundingClientRect().width + 0.05; })();
    // (y lo que tapa una caja que recorta, aunque el texto vaya en un trozo suyo: los dos nombres de una pareja)
    const cp = e.parentElement, rec = cp && cp !== R0 && /hidden|clip/.test(getComputedStyle(cp).overflowX) && !cp.matches('.pel-emo,.ps-emo') ? cp.getBoundingClientRect() : null, er = e.getBoundingClientRect();
    if (rec && er.width > 0 && (er.right > rec.right + 0.6 || er.left < rec.left - 0.6)) out.push(`texto ${que}: cortado por ${nom(cp)}`);
    if (puntos) out.push(`texto ${que}: cortado con puntos suspensivos`);
    else if (/hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1) out.push(`texto ${que}: cortado, mide ${e.scrollWidth} y hay ${e.clientWidth}`);
    if (ini < q.left + aire - 0.6 || fin > q.right - aire + 0.6) out.push(`texto ${que}: se sale de ${suelta ? 'la pantalla' : nom(b)} (de ${Math.round(ini)} a ${Math.round(fin)}, y el bloque va de ${Math.round(q.left)} a ${Math.round(q.right)})`);
    if (bajo - fz * 0.3 > q.bottom + 1 || alto + fz * 0.3 < q.top - 1) out.push(`texto ${que}: se sale por ${bajo - fz * 0.3 > q.bottom + 1 ? 'abajo' : 'arriba'} de ${suelta ? 'la pantalla' : nom(b)}`); }
  // 3 · sin marcos: ni borde por tres lados o más, ni filo claro alrededor (el aro de color de los botones de golpe es su dibujo)
  const claro = (c) => { const k = num(c); return !!k && k[3] > 0.35 && (k[0] + k[1] + k[2]) / 3 > 150; };
  for (const e of R0.querySelectorAll('*')) { if (e instanceof SVGElement || !dentro(e) || !seVe(e) || e.matches('.pel-pulso,.ps-serve,.pel-serve')) continue; const g = e.getBoundingClientRect(); if (g.width < 12 || g.height < 10) continue; const c = getComputedStyle(e); let n = 0;
    for (const l of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(c[`border${l}Width`]) >= 1 && c[`border${l}Style`] !== 'none' && claro(c[`border${l}Color`])) n++;
    let filo = false; for (const m of String(c.boxShadow || '').matchAll(/(rgba?\([^)]+\)) 0px 0px 0px (\d+(?:\.\d+)?)px/g)) if (claro(m[1]) && +m[2] >= 1 && +m[2] < 90) filo = true;
    if (n >= 3 || filo) out.push(`marco ${nom(e)}: lleva ${filo ? 'un filo' : 'un borde'} claro alrededor`); }
  // 4 · ninguno fuera de la pantalla ni encima de otro
  // (el rótulo del final va inclinado: sus bloques se miden con el grupo puesto recto, que un rectángulo inclinado ocupa más de lo que se ve)
  const recto = (a) => { const g = a.closest('.pf-g'); if (!g) return a.getBoundingClientRect(); g.style.setProperty('transform', 'none', 'important'); const q = a.getBoundingClientRect(); g.style.removeProperty('transform'); return q; };
  const B = [...R0.querySelectorAll('.pel-score,.pel-mid,.pa-in,.pel-golpe,.pel-q b,.pel-call h3,.pel-call .pc-placa,.pel-call:not(.d),.pel-com,.pel-tip,.pel-camya,.pr-b,.pr-aviso,.pr-bhoja,.pel-btn,.pel-rey,.pel-rep-b,.pel-rep-p,.pel-hl-que,.pel-rep small,.pf-l2,.pf-s,.pf-r,.pw-t')].filter(e => dentro(e) && seVe(e) && getComputedStyle(e).display !== 'contents' && (e.textContent.trim() || e.matches('.pr-b,.pel-btn'))).map(e => [e, e.getBoundingClientRect()]).filter(([, q]) => q.width > 3 && q.height > 3);
  for (const [e, q] of B) if (q.left < -1 || q.right > W + 1 || q.top < -1 || q.bottom > H + 1) out.push(`bloque ${nom(e)} «${e.textContent.trim().slice(0, 24)}»: se sale de la pantalla (${Math.round(q.left)}-${Math.round(q.right)} × ${Math.round(q.top)}-${Math.round(q.bottom)} de ${W}×${H})`);
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const [a, p] = B[i], [b, q] = B[j]; if (a.contains(b) || b.contains(a) || (a.matches('.pel-btn') && b.matches('.pel-btn')) || (a.closest('.pel-call') && a.closest('.pel-call') === b.closest('.pel-call')) || !!a.closest('.pel-wipe') !== !!b.closest('.pel-wipe')) continue;
    const [P, Q] = a.closest('.pf-g') && b.closest('.pf-g') ? [recto(a), recto(b)] : [p, q], X = Math.min(P.right, Q.right) - Math.max(P.left, Q.left), Y = Math.min(P.bottom, Q.bottom) - Math.max(P.top, Q.top); if (X > 2 && Y > 2) out.push(`bloque ${nom(a)} «${a.textContent.trim().slice(0, 20)}» y ${nom(b)} «${b.textContent.trim().slice(0, 20)}»: uno encima del otro (${Math.round(X)}×${Math.round(Y)})`); }
  return [...new Set(out)];
};
