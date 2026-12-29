// La intro del frontón antes del partido, como en la tele: un vuelo de dron por encima de la grada llena hasta la cancha,
// con el nombre del frontón abajo a la izquierda (el autor, 28 nov 2026: «una intro con el nombre y una vista de dron antes
// del inicio del partido… las intros hazlas tú»). Es la cámara del partido moviéndose por el propio frontón, que ya está
// montado aparte del pueblo: no hay que cargar nada más (los vuelos sobre el pueblo entero se quitaron porque en el
// iPhone se pasaban de memoria, game/llegadas.js). En los frontones de verdad: los míticos, los del menú «Frontones» y el
// Labrit. Se va sola a los 5 s o al tocar la pantalla (o con una tecla); luego salen los pelotaris.
import './introDron.css';
import { esc } from '../util/html.js';
import { COURT } from '../pelota/rules.js';
import { DESTACADOS } from '../data/frontones.js';
import { MITICOS } from '../data/frontonesMiticos.js';
import { datoDelFronton, tiempoLeer } from '../pelota/cultura.js';
import { PILOTA } from '../web/pilota.js';

const DUR = 5, SALE = 0.5;

/** La ficha del frontón de v (la cancha del partido): data/frontonesMiticos.js o data/frontones.js; null si es la plaza
 *  del pueblo o el cubierto de la comarca, que no son un frontón con nombre */
const fichaDe = (v) => { const id = v?.court?.labrit ? 'labrit' : v?.realId; return id ? MITICOS.find(f => f.id === id) || DESTACADOS.find(f => f.id === id) || null : null; };

/** El vuelo, en las medidas de la cancha (el frontis en z = 0, la pared izquierda en x = −W/2 y la grada a la derecha):
 *  de lo alto de la grada, cerca del rebote, hasta delante de la cancha mirando al frontis. k de 0 a 1 */
function vuelo(C) {
  const W = COURT.W, R = COURT.REBOTE, contra = C.contra || 2.6, techo = C.camTecho ?? Infinity, cubierto = !!(C.hall || C.labrit || Number.isFinite(techo));
  // (lo alto de la grada: por sus asientos; sin grada, un poco más allá de la contracancha)
  let xg = W / 2 + contra + 4, yg = 3; for (const q of C.standSpots || []) { if (q[0] > xg) xg = q[0]; if (q[1] > yg) yg = q[1]; }
  const tope = (y) => Math.min(y, techo - 1.2);
  const P = cubierto
    ? [[W / 2 + contra + (xg - W / 2 - contra) * 0.55, tope(yg + 4.5), R - 1.6], [W / 2 + contra * 0.6 + 2.5, tope(11.5), R * 0.58], [1.6, tope(8.2), 17]]
    : [[W / 2 + contra + 14, 26, R + 14], [W / 2 + 7, 17, R * 0.62], [1.8, 9.5, 18]];
  const Lk = [[-1.2, 2.2, R * 0.55], [-1.4, 3.2, R * 0.3], [-0.4, 4.4, 0]];
  const bz = (a, k) => [0, 1, 2].map(i => (1 - k) * (1 - k) * a[0][i] + 2 * (1 - k) * k * a[1][i] + k * k * a[2][i]);
  return (k) => { const e = k * k * (3 - 2 * k), p = bz(P, e), l = bz(Lk, Math.min(1, e * 1.15));
    p[0] += Math.sin(k * Math.PI) * 0.8;   // (el dron se mece algo de lado, como uno de verdad)
    return [p, l]; };
}

/** La intro del frontón v en el partido m (con la cámara del partido libre: durante la llegada, m.flying). lang 'es' o 'eu'.
 *  null si no es un frontón con nombre; si no, { fin (una promesa: se cumple al acabar su tiempo o al tocar), quita () (se
 *  va fundiendo el nombre y la cámara vuelve al partido), arranca () (el vuelo empieza de cero y sale su nombre) } */
export function introDron(v, m, lang = 'es') {
  const F = fichaDe(v), C = v?.court; if (!F || !C || !m) return null;
  const lugar = String(F.lugar || '').trim(), dato = [lugar, F.anio ? String(F.anio) : ''].filter(Boolean).join(' · ');
  // (y lo que se cuenta de ese frontón —29 dic 2026; el autor: «datos sobre el frontón donde se está jugando»—: una o dos frases, data/cultura.js. El vuelo dura lo que se tarda en leerlas, entre
  // cinco segundos y ocho y medio, y se salta como siempre, tocando)
  const cuenta = PILOTA ? datoDelFronton(F.id, lang) : '';
  const el = document.createElement('div'); el.className = 'idr'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', [F.nombre, lugar].filter(Boolean).join(', '));
  el.innerHTML = `<div class="idr-sombra" aria-hidden="true"></div>
    <div class="idr-cab"><small class="idr-k">${lang === 'eu' ? 'Pilotalekua' : 'Frontón'}</small><h2 class="idr-t">${esc(nombreCorto(F.nombre))}</h2>${dato ? `<small class="idr-s">${esc(dato)}</small>` : ''}${cuenta ? `<p class="idr-d" data-notr>${esc(cuenta)}</p>` : ''}</div>`;
  el.style.visibility = 'hidden';   // (hasta que se quita el velo, arranca: si no, el nombre salía encima del «Preparando el frontón…»)
  document.body.appendChild(el);
  // (la cámara: match.js, mientras dura la llegada, la pone donde diga m.dronCam, en las medidas de la cancha)
  // (window.__introLenta: en las pruebas, el vuelo n veces más lento, para fotografiarlo con la tarjeta gráfica de software)
  const ruta = vuelo(C), fov = innerWidth < innerHeight ? 66 : 52, dur = Math.min(8.5, Math.max(DUR, cuenta ? 0.9 + tiempoLeer(cuenta) : 0)) * (window.__introLenta || 1); let t0 = performance.now();
  m.dronCam = () => { const [p, l] = ruta(Math.min(1, (performance.now() - t0) / (dur * 1000))); return [p, l, fov]; };
  let acabado = false, fuera = false, finRes;
  const fin = new Promise(r => { finRes = r; });
  const acaba = () => { if (acabado) return; acabado = true; clearTimeout(timer); el.removeEventListener('pointerdown', salta); removeEventListener('keydown', salta, true); finRes(); };
  // (tocar o una tecla la salta, pero no en los primeros 0,4 s: que el toque que abrió el partido no la cierre)
  const salta = (e) => { if (performance.now() - t0 < 400) return; e?.stopPropagation?.(); acaba(); };
  let timer = setTimeout(acaba, dur * 1000);
  el.addEventListener('pointerdown', salta); addEventListener('keydown', salta, true);
  const quita = () => { if (fuera) return; fuera = true; acaba(); if (m.dronCam) m.dronCam = null; el.classList.add('sale'); setTimeout(() => el.remove(), SALE * 1000); };
  // (arranca: el vuelo empieza de cero y su nombre sale cuando el velo se quita, que es cuando se ve; hasta entonces la
  // cámara espera en su primer punto. game/llegadas.js)
  const arranca = () => { if (acabado) return; t0 = performance.now(); clearTimeout(timer); timer = setTimeout(acaba, dur * 1000); el.style.visibility = ''; };
  return { fin, quita, arranca };
}

// (en el rótulo grande, sin «Frontón» delante: ya lo dice la línea de encima. «Frontón del Club Deportivo» → «Club Deportivo»)
const nombreCorto = (n) => String(n || '').replace(/^Front[oó]n\s+(de\s+la\s+|del\s+|de\s+)?/i, '').trim() || String(n || '');
