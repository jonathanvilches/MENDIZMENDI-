// Los nombres de las miniaturas de pelotaris (la fila de Leyendas y la de «Elige tu pelotari»), enteros y legibles: si
// uno no cabe en su banda («Olaizola II» en el móvil tumbado), baja de letra un punto cada vez, hasta tres, en vez de
// quedarse en «OLAIZOL…» (el autor, 6 dic 2026: «que se lean bien los nombres de los pelotaris»).
// Se mide con un lienzo: con los puntos suspensivos, el navegador da al texto el ancho de su caja aunque no quepa. El
// tamaño va en data-f (1, 2 o 3 puntos menos) y cada pantalla lo pinta en su CSS: escrito en el style del elemento, algo
// del juego lo borraba al poco.
const lienzo = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

/** Mide los nombres (sel) dentro de cont y les pone data-f a los que no caben */
export function encajaNombres(cont, sel, max = 3) {
  if (!lienzo || !cont) return;
  cont.querySelectorAll(sel).forEach((s) => {
    // (escondida, mide 0: entonces no se toca y se queda como estaba)
    const cs = getComputedStyle(s), caja = s.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); if (caja <= 0) return;
    delete s.dataset.f;
    const txt = cs.textTransform === 'uppercase' ? s.textContent.toUpperCase() : s.textContent, f0 = parseFloat(cs.fontSize) || 11, esp = (parseFloat(cs.letterSpacing) || 0) / f0;
    const mide = (f) => { lienzo.font = `${cs.fontWeight} ${f}px ${cs.fontFamily}`; return lienzo.measureText(txt).width + txt.length * esp * f; };
    // (con 2 px de holgura: el lienzo mide algo más estrecho que la página)
    let k = 0; while (k < max && mide(f0 - k) > caja - 2) k++;
    if (k) s.dataset.f = String(k);
  });
}

/** Los mide ya, al cambiar de tamaño la fila y cuando llega su letra (la primera vez que se usa se baja). Devuelve con
 *  qué dejar de mirar */
export function vigilaNombres(cont, sel, extra) {
  if (!cont) return () => {};
  const f = () => { encajaNombres(cont, sel); extra?.(); };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(f) : null; ro?.observe(cont);
  const s0 = cont.querySelector(sel);
  if (s0 && document.fonts?.load) { const cs = getComputedStyle(s0); document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`).then(() => { if (cont.isConnected) f(); }, () => {}); }
  f();
  return () => ro?.disconnect();
}
