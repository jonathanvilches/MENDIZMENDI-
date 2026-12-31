// LOS PERSONAJES DE LEJOS, CON MENOS TRIÁNGULOS (16 dic 2026; el autor: «revisa la optimización para que vaya más rápido ahora va muy
// lento»). Los pelotaris y los jueces llevan unos 100.000 triángulos cada uno y los botilleros 55.000: en el partido eran 700.000, más que
// todo el público. Cuando uno se ve pequeño —menos de unos 330 puntos de alto en la imagen—, va con la misma malla simplificada con
// meshoptimizer (los mismos vértices, con su textura, sus huesos y sus pesos: solo cambian los triángulos), a una cuarta parte; en los
// primeros planos, la saque o la repetición de cerca, con la entera. Se prepara poco a poco, uno cada vez, sin parar la imagen.
import * as THREE from 'three';
import { nuevoSimplificador } from '../util/simplificador.js';

// EN OTRO HILO (31 dic 2026; el autor: «Mejorar fluidez, porque se me ha vuelto a parar»): cada figura son 70 a 135 ms de cuentas seguidas, y se hacían con el partido recién empezado, parando la imagen
// una vez por figura. Ahora las hace un hilo aparte, que se cierra al acabar la última y devuelve su memoria —unos 21 MB, que antes se quedaban cuatro segundos más—. Donde no se pueda abrir un hilo, aquí mismo.
let hilo = null;
const enHilo = (I, pos, at, meta) => new Promise((ok, mal) => {
  hilo ||= new Worker(URL.createObjectURL(new Blob([`const S = (${nuevoSimplificador})(); onmessage = ({ data: [I, pos, at, meta] }) => S.ready.then(() => { const [r] = S.simplifyWithAttributes(I, pos, 3, at, 2, [1.5, 1.5], null, meta, 0.02, []); postMessage(r, [r.buffer]); }).catch(() => postMessage(null));`], { type: 'text/javascript' })));
  hilo.onmessage = ({ data }) => (data ? ok(data) : mal(new Error('el hilo no ha podido'))); hilo.onerror = () => mal(new Error('sin hilo')); hilo.postMessage([I, pos, at, meta]);
});
const cierraHilo = () => { hilo?.terminate(); hilo = null; };
const aqui = async (I, pos, at, meta) => { const S = nuevoSimplificador(); await S.ready; return S.simplifyWithAttributes(I, pos, 3, at, 2, [1.5, 1.5], null, meta, 0.02, [])[0]; };
const MIN_TRIS = 20000, PARTE = 0.25, PX_LOD = 330, PX_ENTERA = 400;   // (con una franja entre las dos: sin saltos de ida y vuelta)
const _v = new THREE.Vector3();
let mallas = [], tBusca = -1, ocupado = false;
const hechas = new WeakMap();   // (la simplificada de cada malla entera: los personajes clonados comparten malla)

async function simplificada(g) {
  const I = new Uint32Array(g.index.array), P = g.attributes.position, U = g.attributes.uv, n = P.count;
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); }
  const at = new Float32Array(n * 2); if (U) for (let i = 0; i < n; i++) { at[i * 2] = U.getX(i); at[i * 2 + 1] = U.getY(i); }
  const meta = Math.floor(I.length * PARTE / 3) * 3; let out; try { out = await enHilo(I, pos, at, meta); } catch (e) { cierraHilo(); out = await aqui(I, pos, at, meta); }
  const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
  h.morphAttributes = g.morphAttributes; h.morphTargetsRelative = g.morphTargetsRelative;
  h.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(out) : out, 1));
  h.boundingBox = g.boundingBox; h.boundingSphere = g.boundingSphere;
  return h;
}

/** Cada imagen: a cada personaje grande de la escena, la malla que le toca por lo grande que se ve. */
export function lodPersonajes(scene, camera, altoPx, t) {
  if (!scene || !camera) return;
  // (cada dos segundos, qué mallas grandes hay: entran y salen personajes)
  if (t - tBusca > 2 || t < tBusca) { tBusca = t; const L = [];
    scene.traverse(o => { if (o.isSkinnedMesh && o.geometry?.index && !o.geometry.groups.length) { const e = o.userData._lod || (o.geometry.index.count / 3 > MIN_TRIS ? (o.userData._lod = { entera: o.geometry }) : null); if (e) L.push(o); } });
    mallas = L; }
  const k = altoPx / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov || 50) / 2));
  let quedan = false;
  for (const m of mallas) {
    if (!m.visible) continue;   // (los párpados de recambio, escondidos casi siempre)
    // (la distancia, a lo más cercano de la figura, de los pies a la cabeza, no a sus pies: con la cámara a la altura de la cara y a un metro, la
    // figura está a un metro, no a dos; y al subir la cámara detrás de la ficha del sorteo no «se aleja» de quien la tiene delante. 25 dic 2026)
    const e = m.userData._lod; m.getWorldPosition(_v); if (!globalThis.__lodAntes) _v.y = Math.min(_v.y + 1.8, Math.max(_v.y, camera.position.y));
    const px = 1.8 / Math.max(0.2, _v.distanceTo(camera.position)) * k;
    const pequeño = m.geometry === e.entera ? px < PX_LOD : px < PX_ENTERA, lod = hechas.get(e.entera);
    if (pequeño && !lod) { quedan = true; if (!ocupado) { ocupado = true; simplificada(e.entera).catch(() => e.entera).then(h => { hechas.set(e.entera, h); ocupado = false; }); } continue; }
    // (y nunca dos cambios seguidos: entre uno y otro, al menos un segundo y medio. El autor, 15 dic 2026: «cuando hacemos un descanso el
    // rival sigue vibrando y parpadeando»; con la cámara justo en el límite —el plano del descanso, la cámara que se acerca—, la figura podía
    // ir y volver de la malla entera a la simplificada y se veía saltar)
    const g = pequeño ? lod : e.entera; if (g && m.geometry !== g && !(t - (e.t ?? -9) < 1.5 && t >= (e.t ?? -9))) { m.geometry = g; e.t = t; }
  }
  if (hilo && !quedan && !ocupado) cierraHilo();
}
