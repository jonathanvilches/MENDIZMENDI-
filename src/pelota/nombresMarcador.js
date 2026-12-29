// LOS NOMBRES DEL MARCADOR, SIEMPRE ENTEROS EN SU SITIO (29 dic 2026; el autor: «que los nombres también estén bien encajados, que sea 100% responsive»). Con un nombre largo
// —«Oiartzabal III», «Juan Francisco»— la letra bajaba a 10 px y aun así se cortaba por la mitad. Aquí se decide, para el ancho y el alto que haya, cómo se escriben los dos lados,
// siempre a la misma letra: seguido; si así queda pequeño, en dos líneas; y si ni así llega a la letra mínima, acortado como en la tele: «Oiartz. III», «Juan F.».
// Sin tocar la página: quien llama da los anchos y una regla para medir (hud.js, nombres; y el marcador de la pared, marcadorPared.js. Lo prueba tools/prueba-marcador.mjs).
export const LETRA_MIN = 11;
const HOLGURA = 0.5, ENTRE_LINEAS = 3;   // (px: lo que el navegador redondea, y el aire entre las dos líneas y sus bordes)
const ORDINAL = /^[IVX]+$/;

/** Los nombres de un lado: «Maialen · Jokin» son dos; lo que va entre paréntesis no sale en el marcador */
export const separa = (v) => String(v ?? '').replace(/\s*\([^)]*\)/g, '').split(' · ').filter(Boolean);

/** El nombre más largo que cabe en `max` según la regla `ancho(texto)`: entero, sin apellidos o cortado con punto; el ordinal («III») se queda siempre */
export function acorta(nombre, max, ancho) {
  if (ancho(nombre) <= max) return nombre;
  const P = nombre.split(' '), num = P.length > 1 && ORDINAL.test(P.at(-1)) ? ' ' + P.pop() : '', base = P.join(' ');
  if (P.length > 1 && !num) for (const t of [`${P[0]} ${P[1][0]}.`, P[0]]) if (ancho(t) <= max) return t;
  const raiz = num ? base : P[0]; let t = raiz;
  for (let n = raiz.length - 1; n >= 1; n--) { t = `${raiz.slice(0, n).trimEnd()}.${num}`; if (ancho(t) <= max) break; }
  return t;
}
/** «Juan Francisco» en dos líneas, partido por el espacio que las deja más parecidas; sin espacios, null */
function parte(nombre, ancho) {
  const P = nombre.split(' '); if (P.length < 2) return null;
  const L = P.slice(1).map((_, i) => [P.slice(0, i + 1).join(' '), P.slice(i + 1).join(' ')]), largo = (l) => Math.max(...l.map(ancho));
  return L.sort((a, b) => largo(a) - largo(b))[0];
}
/**
 * Cómo se escriben los dos lados. nombres: ['Maialen', 'Unai · Aitor']; cajas: el ancho en px de cada uno (Infinity: el que crece con su texto); letra: la de una línea;
 * alto: el de la barra; ancho(texto): lo que mide a 1 px de letra; minima: la letra más pequeña que se admite. Devuelve { letra, lados: [líneas de uno, líneas del otro] }
 */
export function encajaNombres(nombres, cajas, { letra, alto, ancho, minima = LETRA_MIN }) {
  const N = nombres.map(separa), dos = Math.min(letra, Math.floor((alto - ENTRE_LINEAS) / 2)), caja = cajas.map(c => Math.max(1, c - HOLGURA));
  const cabe = (lineas, i) => caja[i] / Math.max(...lineas.map(ancho)), redondo = (v) => Math.floor(v * 10) / 10;
  const solo = N.every(n => n.length < 2), seguido = N.map(n => [n.join(' ')]);
  const una = solo ? Math.min(letra, ...seguido.map(cabe)) : 0;
  // (cada lado, como más grande le quepa: seguido o en dos líneas; por parejas, siempre uno encima del otro)
  const lados = N.map((n, i) => { if (n.length > 1) return n; const p = parte(n[0] || '', ancho); return p && cabe(seguido[i], i) < dos && cabe(p, i) > cabe(seguido[i], i) ? p : seguido[i]; });
  const varias = Math.min(dos, ...lados.map(cabe));
  if (una >= minima && una >= varias) return { letra: redondo(una), lados: seguido };
  if (varias >= minima) return { letra: redondo(varias), lados };
  // (ni así: a la letra mínima, y lo que no quepa, acortado)
  return { letra: minima, lados: N.map((n, i) => { const max = caja[i] / minima, p = n.length > 1 ? n : parte(n[0] || '', ancho); return p && p.every(x => ancho(x) <= max) ? p : n.map(x => acorta(x, max, ancho)); }) };
}
