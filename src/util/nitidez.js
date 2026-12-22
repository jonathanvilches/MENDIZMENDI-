// LAS IMÁGENES, NÍTIDAS EN LAS PANTALLAS GRANDES (22 dic 2026; el autor, en el ordenador: «la imagen del pelotari sale pixelada», «salen todas
// pixeladas, la verdad… para La Blanca, Semana Grande, Aste Nagusia, San Mateo»). Las figuras y las portadas se cargan pequeñas —512 y 896 px—, que
// es lo que pide un móvil; en un monitor, y más en uno de doble densidad, se estiraban al doble o más. Medido a 1440 × 900 con doble densidad: las
// portadas de Campeonatos, a 1,6 veces su tamaño antes de acercarlas; las fotos de los frontones, a 2,2.
//  · registra(pequeña, [[ancho, url], …]): las hermanas mayores de una imagen que se pinta con <img>. Al cargar cualquier <img> registrada, si en
//    pantalla ocupa más píxeles de los que trae, se cambia por la primera que llegue (y se vuelve a mirar al cambiar la ventana de tamaño).
//  · afinaFotos(raíz): lo mismo para las que van de fondo con --foto: cada elemento dice las suyas en data-nit («url ancho,url ancho», de menor
//    a mayor) y lo que mide la que lleva en data-ancho; --fsz, si acerca la imagen, cuenta. Lo llama quien las pinta, al enseñarlas, y se repasa
//    solo cada poco por si un bloque ha crecido. Solo las de los bloques que están a la vista: las mayores, de 4096 px, pesan mucho en memoria y
//    en una fila que se pasa de lado no hace falta tenerlas todas.
// En el móvil no: allí la pequeña es la suya y la memoria no sobra. Solo se pide la mayor cuando hace falta, y nunca dos veces.
import { TACTIL } from './tactil.js';

const MAYOR = new Map(), abs = (u) => { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } };
const GRANDE = () => typeof window !== 'undefined' && (!TACTIL || Math.min(innerWidth, innerHeight) >= 700);
const dens = () => Math.min(3, window.devicePixelRatio || 1);
/** Las versiones mayores de una imagen: lista de [ancho en píxeles, url], de menor a mayor. */
export function registra(url, lista) { if (url && lista?.length) MAYOR.set(abs(url), lista.map(([w, u]) => [w, abs(u)])); }
function mira(im) {
  if (!im.isConnected || !im.naturalWidth) return; const L = MAYOR.get(im.dataset.nitDe || im.currentSrc || im.src); if (!L) return;
  const r = im.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
  // (lo que hace falta: lo que ocupa en la pantalla, en píxeles de verdad; con object-fit: contain manda el lado que la limita)
  const k = Math.min(r.width * dens() / im.naturalWidth, r.height * dens() / im.naturalHeight), cubre = getComputedStyle(im).objectFit === 'cover', kk = cubre ? Math.max(r.width * dens() / im.naturalWidth, r.height * dens() / im.naturalHeight) : k;
  if (kk <= 1.15) return; const hace = im.naturalWidth * kk, m = L.find(([w]) => w >= hace * 0.9 && w > im.naturalWidth) || (L[L.length - 1][0] > im.naturalWidth ? L[L.length - 1] : null); if (!m) return;
  im.dataset.nitDe = im.dataset.nitDe || im.currentSrc || im.src; im.src = m[1];
}
/** Los fondos con --foto de una pantalla, a la medida de lo que ocupan. tope: el ancho mayor que se llega a pedir. */
export function afinaFotos(raiz = document, tope = 4096) {
  if (!GRANDE() || !raiz?.querySelectorAll) return;
  for (const el of raiz.querySelectorAll('[data-nit]')) { const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) continue;
    const L = el.dataset.nit.split(',').map(x => { const i = x.lastIndexOf(' '); return [+x.slice(i + 1), x.slice(0, i)]; }).filter(x => x[0] && x[1] && x[0] <= tope); if (!L.length) continue;
    // (lo que hace falta: el ancho del bloque por lo que --fsz acerca la imagen; con «cover», que cubra el lado mayor)
    const ya = +(el.dataset.ancho || 0), fsz = /^([\d.]+)%/.exec(el.style.getPropertyValue('--fsz') || ''), hace = (fsz ? r.width * Math.max(1, parseFloat(fsz[1]) / 100) : Math.max(r.width, r.height)) * dens();
    if (hace <= ya * 1.15) continue; const m = L.find(([w]) => w >= hace * 0.9 && w > ya) || (L[L.length - 1][0] > ya ? L[L.length - 1] : null); if (!m || el.dataset.nitPide === m[1]) continue;
    el.dataset.nitPide = m[1]; const im = new Image(); im.onload = () => { if (el.dataset.nitPide !== m[1]) return; el.style.setProperty('--foto', `url('${m[1]}')`); el.dataset.ancho = String(m[0]); }; im.src = m[1]; }
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  let t = 0; const todas = () => { if (!GRANDE()) return; if (MAYOR.size) for (const im of document.querySelectorAll('img')) mira(im); afinaFotos(document); };
  document.addEventListener('load', (e) => { const im = e.target; if (im?.tagName === 'IMG' && MAYOR.size && GRANDE()) mira(im); }, true);
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(todas, 300); });
  // (y las que cargaron escondidas o crecieron después —un panel que entra, una carta que se abre—: un repaso tranquilo)
  setInterval(todas, 1500);
}
