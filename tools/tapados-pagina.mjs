// BOTONES TAPADOS (27 dic 2026; auditoría: en la sala del uno contra uno, la letra del «VS» —tan grande que se salía de su caja— tapaba el centro del botón
// «Conectar un móvil»: se veía entero, pero un toque de verdad en su centro le daba al «VS» y no pasaba nada. Las pruebas que pulsan «por dentro», con click(),
// no lo ven). TAPADOS es una función que se ejecuta dentro de la página (page.evaluate): de cada cosa que se pulsa y está a la vista, mira qué hay en su centro;
// si no es ella —ni algo suyo— y lo que la tapa no es otra cosa que se pulsa (un botón pequeño puesto adrede encima de una carta) ni otra ventana abierta
// encima (entonces el botón es de la pantalla de debajo), la apunta.
// Devuelve la lista (vacía, si no hay ninguna). La usa tools/prueba-verde.mjs en cada pantalla por la que pasa.
export const TAPADOS = () => {
  const PULSA = 'button, a[href], [role=button], [role=tab], [role=radio], [role=option], [role=switch], input, select, textarea, label, summary, [data-a]', out = [], W = innerWidth, H = innerHeight;
  const nombre = (e) => { const c = String(e.className?.baseVal ?? e.className ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); return e.tagName.toLowerCase() + (c ? '.' + c : ''); };
  for (const e of document.querySelectorAll(PULSA)) {
    if (e.disabled || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 12 || r.height < 12 || x < 1 || y < 1 || x > W - 1 || y > H - 1) continue;
    if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    let op = 1, toca = true, recortado = false;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); op *= +cs.opacity; if (cs.pointerEvents === 'none' && n === e) toca = false;
      if (n !== e && /(hidden|auto|scroll|clip)/.test(cs.overflowX + cs.overflowY)) { const q = n.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) recortado = true; } }
    if (op < 0.35 || !toca || recortado || getComputedStyle(e).pointerEvents === 'none') continue;
    const t = document.elementFromPoint(x, y); if (!t || e.contains(t)) continue;
    // (lo que la tapa: si es otra cosa que se pulsa —o va dentro de una—, está puesta encima adrede; y un <label> tapado por su propio control tampoco cuenta)
    if (t.closest(PULSA) && !t.closest(PULSA).contains(e)) continue;
    // (y si lo que hay encima es otra ventana —una capa que ocupa la pantalla y no es la suya—, el botón es de la pantalla de debajo: no está «a la vista»)
    { let capa = false; for (let n = t; n && n.nodeType === 1 && !n.contains(e); n = n.parentElement) { const q = n.getBoundingClientRect(); if (q.width >= W * 0.9 && q.height >= H * 0.9) { capa = true; break; } } if (capa) continue; }
    const txt = (e.getAttribute('aria-label') || e.textContent || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 26);
    out.push(`${nombre(e)} «${txt}» ${Math.round(r.width)}×${Math.round(r.height)} tapado por ${nombre(t)}`);
  }
  return [...new Set(out)];
};

// EL BOTÓN QUE MANDA, SIEMPRE A LA VISTA (27 dic 2026; auditoría: con el móvil en vertical, «Volver al menú» quedaba por debajo de la pantalla al acabar el partido).
// De cada botón principal —el rosa: «Jugar», «¡A jugar!», «Volver al menú»— de la ventana de encima, su centro tiene que estar dentro de la pantalla sin desplazar nada.
export const FUERA = () => {
  const vis = (e) => e.getClientRects().length && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
  const caja = [...document.querySelectorAll('.pel-panel, .lg-root:not(.out), .pel-menu.on .pm-hoja, .mnd-ov')].filter(vis).at(-1); if (!caja) return [];
  return [...caja.querySelectorAll('.pel-go:not(.alt), .lg-btn.go, .c3-jugar, [data-pel-go], [data-sd=jugar]')].filter(vis).filter(e => { const r = e.getBoundingClientRect(), y = r.top + r.height / 2, x = r.left + r.width / 2; return r.width > 12 && (y > innerHeight - 4 || y < 4 || x < 4 || x > innerWidth - 4); }).map(e => `«${e.textContent.trim().slice(0, 30)}» (a ${Math.round(e.getBoundingClientRect().top)} px, la pantalla mide ${innerHeight})`);
};
