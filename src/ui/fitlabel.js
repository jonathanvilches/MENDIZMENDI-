// Rótulos dentro de los botones redondos (fútbol y pelota): el texto no puede salirse nunca del círculo. Se mide el texto
// de verdad (las cuatro esquinas de cada línea, sin el aire de arriba y de abajo) contra el círculo, con un margen; si no
// cabe, primero se parte en dos líneas y, si aún no cabe, se juntan las letras (sin bajar nunca de su tamaño: los botones
// se miden para que no haga falta, y tools/auditoria-partidos.mjs lo comprueba). Se vuelve a mirar al cambiar el rótulo y
// al girar o cambiar el tamaño de la pantalla.
//   fitCircle(boton)   fitCircles(contenedor)
// (cabe: true o false; null si el botón no se ve —sin medidas no se sabe—)
const fits = (btn, sp) => {
  const b = btn.getBoundingClientRect(); if (!b.width) return null;
  const r = Math.min(b.width, b.height) / 2 - 3, cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  const rg = document.createRange(); rg.selectNodeContents(sp);
  for (const q of rg.getClientRects()) {
    const h = q.height * 0.15;
    for (const [x, y] of [[q.left, q.top + h], [q.right, q.top + h], [q.left, q.bottom - h], [q.right, q.bottom - h]]) if (Math.hypot(x - cx, y - cy) > r) return false;
  }
  return true;
};
// (LO YA MEDIDO NO SE VUELVE A MEDIR —25 dic 2026; el autor: «Mejora rendimiento y fluidez en los golpes y movimientos»—: el botón del golpe cambia de
// rótulo en mitad del peloteo —«Gancho», «Volea»…—, y cada vez se medía de nuevo el texto contra el círculo; cada medida obliga al navegador a recolocar
// la página: 6 ms en un ordenador, en la misma imagen del golpe. Para un botón, con las mismas clases y el mismo texto, sale siempre lo mismo: se guarda,
// y se olvida al girar o cambiar la pantalla —fitCircles—. __mideYa: como antes)
export function fitCircle(btn) {
  const sp = btn?.querySelector('span'); if (!sp || !btn.isConnected) return;
  const C = btn._fit ||= new Map(), k = btn.className + '|' + sp.textContent, ya = globalThis.__mideYa ? null : C.get(k);
  if (ya) { sp.style.maxWidth = ya[0]; sp.style.letterSpacing = ya[1]; return; }
  sp.style.maxWidth = ''; sp.style.letterSpacing = '';
  let c = fits(btn, sp);
  if (c === false) { sp.style.maxWidth = '60%'; c = fits(btn, sp); if (c === false) sp.style.letterSpacing = '0'; }
  if (c !== null) C.set(k, [sp.style.maxWidth, sp.style.letterSpacing]);
}
export function fitCircles(root) {
  if (!root) return;
  requestAnimationFrame(() => { for (const b of root.querySelectorAll('button')) { b._fit = null; if (getComputedStyle(b).borderRadius.startsWith('50%')) fitCircle(b); } });
}
