// GOLPES REALES PARA EL PELOTARI NUEVO (5 dic 2026; el autor: «quiero movimientos humanos reales»). Pasa el esqueleto de un
// pelotari de verdad, sacado de su vídeo (investigacion/movimientos-reales/*.json, MediaPipe: los 33 puntos del cuerpo en la
// imagen y en metros, fotograma a fotograma), a las posturas del juego (pelotaMoves.js: c, H, S, S1, S2, N, Hd, Rm, Rc, Lm,
// Lc, Lp, Rp, Lr, Rr), una por fotograma, y las guarda en src/actors/golpesReales.js; pelotaMoves.js hace con ellas el golpe
// entero del pelotari nuevo. Cómo, como tools/blender/pose-a-esqueleto.py, que ya lo hacía para Blender:
//  · las marcas que el detector ve cambiadas de lado (cree que el jugador mira al otro lado), al derecho;
//  · las poco fiables o fuera de la imagen, de los fotogramas buenos de al lado;
//  · el cuerpo en 3D: la forma, de la imagen; la profundidad, de lo largo que es cada hueso (lo que se ve más corto va hacia
//    la cámara o hacia el fondo, Pitágoras); del detector, solo hacia qué lado. De espaldas, su profundidad falla mucho: con
//    ella sola el tronco salía tumbado y la mano que pega, abajo, cuando en el vídeo sube recta por encima de la cabeza;
//  · la rodilla, solo hacia delante; fuera los fotogramas imposibles; suavizado de 1,2 fotogramas;
//  · la cadera, a su altura desde el pie que pisa y a su sitio siguiendo el pie apoyado; la pelvis, de la línea de las caderas
//    con media inclinación del tronco; el pecho, de la de los hombros, girando sobre la pelvis lo que da la cintura (menos con
//    el brazo arriba), y repartido entre los tres huesos de la espalda; la cabeza, derecha, con un tercio del giro del pecho
//    (de espaldas no se le ve la cara);
//  · cada mano, desde su hombro y contada en el pecho, a lo largo del brazo del juego; el codo, hacia donde va el de verdad;
//    los pies, desde su sitio, y quietos mientras pisan (el detector los mueve unos centímetros aunque estén en el suelo).
// Las medidas, en las del cuerpo de siempre, como las demás posturas (valor() las pasa al nuevo).
// Uso: node tools/golpes-reales.mjs   (escribe src/actors/golpesReales.js)
import * as THREE from 'three';
import { readFileSync, writeFileSync } from 'node:fs';
const RAIZ = 'investigacion/movimientos-reales/';
const REF = { LA: [0.18, 1.044, 0.002], RA: [-0.18, 1.044, 0.002], brazo: 0.388, cadera: 0.728 };
// (cada golpe: el vídeo, desde dónde está grabado, del fotograma en que empieza al que acaba, el del armado —la mano arriba del
// todo— y el del contacto. Hasta el 44: después, al volver, se lleva la mano a la cara)
export const GOLPES = {
  Hit: { f: 'tabar-derecha-3.json', vista: 'espalda', desde: 0, hasta: 44, arma: 19, imp: 25 },
  // (la izquierda, hasta el 37: desde el 38 sube la mano hacia la cara —en el vídeo se la lleva a la cara al acabar— y en el
  // juego la mano que pega le cruzaba por delante de la cara)
  HitL: { f: 'tabar-izquierda-2.json', vista: 'espalda', desde: 0, hasta: 37, arma: 26, imp: 32 },
  // (el golpe del saque, de Altuna III en la semifinal del Manomanista 2025, con la cámara baja de la tele que le mira de
  // frente desde el lado del frontis. Después del bote sube el brazo derecho atrás, por encima del hombro, con el izquierdo
  // abierto hacia delante —el armado, 15—, lo baja de latigazo y le pega de abajo arriba a la altura de la cadera —19, la
  // mano más deprisa—, y sigue con el brazo hacia arriba y adelante. Hasta el 23: luego la cámara corta)
  // CORREGIDO el 6 dic 2026 (el autor: «la cámara comienza frontal, pero se va ladeando hacia su hombro derecho… en la
  // realidad la imagen cambia de frontal al lateral derecho»). La cámara no está en el frontis: está en un lado de la cancha,
  // baja, mirando a la pared izquierda (los cuadros bajan hacia la derecha de la imagen, el 4 a la izquierda y el 2 a la
  // derecha), así que el frontis queda a la derecha de la imagen y Altuna, al botar, está de lado, con el pecho hacia la
  // cámara y el hombro izquierdo hacia el frontis. Y la cámara le sigue girando hacia la derecha: el punto de fuga de las
  // rayas del suelo (medido en cada fotograma, fuga-saque.py) va de x≈267 a x≈−90 en los 27 fotogramas, unos 13,7 px por
  // fotograma; con la lente que tiene (f≈430 px: unos 73° de ancho, sacado de las dos fugas del suelo) son 19° de giro de la
  // vista entre el fotograma 7 y el 23. Con camara, cada fotograma se gira a los ejes del frontón (adelante, hacia el
  // frontis; a la izquierda, hacia la pared izquierda) antes de pasarlo al juego.
  // (seGira: de botar de cara a la cámara acaba de espaldas a ella —el detector le sigue bien, sin saltos—, así que no se le
  // cambian los lados: antes, en los 7 últimos se le cambiaban y el remate salía del revés)
  // (hasta el 21: en el 22 y el 23, ya de espaldas a la cámara y con el brazo por delante de la cabeza, el detector pone la
  // mano a la altura del hombro y en medio, y en el juego le tapaba la cara; desde el 21 vuelve a la espera)
  // (y desde el 2, recién botada la pelota: ya viene de lado, acercándose al cuadro a pasos laterales, y el giro hasta ponerse
  // de lado es el suyo, no una mezcla con la espera. En el 0 y el 1 cruza las piernas y el detector pierde el pie izquierdo)
  SaqueG: { f: 'altuna-saque.json', vista: 'frente', desde: 2, hasta: 21, arma: 15, imp: 19, seGira: true,
    camara: { f: 430, fugaX: [267.4, -13.7], fugaY: [120.5, 0.72], frontis: 'derecha' } },
  // (EL SAQUE DE REKALDE, el del vídeo que pasó el autor —contra Bakaikoa—, para calcarlo (7 dic 2026, noche; el autor: «Imita los
  // golpes de las referencias. Hay que calcar los golpes»). El móvil, en la grada, mirando a la pared izquierda —los postes amarillos
  // con su número—, con el frontis a la derecha, siguiéndole poco en el golpe. Después de botar: la mano abajo, el brazo atrás a la
  // altura del hombro y arriba, por detrás —el armado, 45—, y de latigazo hacia delante y abajo, delante del pie —el contacto, 51—.
  // Hasta el 56: luego la cámara gira deprisa y el detector se va al juez)
  SaqueR: { f: 'rekalde-saque.json', vista: 'frente', desde: 28, hasta: 56, arma: 45, imp: 51, seGira: true,
    camara: { vista: Array(84).fill(0), frontis: 'derecha' } },
  // (el golpe de aire de Altuna III en una repetición de la final, de un salto y por detrás —final.mp4, 872,6 a 874,4 s—, no
  // vale: probado el 6 dic 2026, en el salto los dos pies dejan el suelo, la cadera se queda sin apoyo y el cuerpo salía
  // sentado; y de tan lejos, en 640×360, el brazo bailaba de un fotograma a otro. Las repeticiones de la tele, para golpes
  // de parado y de cerca)
  // (EL GOLPE ALTO, el de Erik Jaka en su entrenamiento —jaka-golpe-por-arriba.json, 7,6 a 9,3 s del vídeo que pasó el autor—.
  // Rehecho el 6 dic 2026 (el autor: «míralo todo bien… que si no, confundes las perspectivas y los ángulos»). El móvil no
  // está delante: está en la contracancha, cerca, mirando a la pared izquierda, con el frontis a la derecha —los postes 4, 3 y
  // 2 bajan hacia la derecha—, y gira mucho siguiéndole. Jaka espera la pelota de lado, con el pecho hacia el móvil y el hombro
  // izquierdo al frontis; sube el brazo derecho atrás —el armado, 27— y le pega por encima de la cabeza girando hacia el frontis
  // —30, la mano más deprisa—. La vista de cada fotograma, de los postes (camara-jaka.py: dónde está el móvil y cuánto gira) y,
  // como la lente no sale fina, el giro de más o de menos, del contacto: la mano va hacia el frontis; ajuste 'mano')
  High: { f: 'jaka-golpe-por-arriba.json', vista: 'frente', desde: 10, hasta: 44, arma: 27, imp: 30, seGira: true,
    camara: { vista: [-28.3, -27.0, -25.8, -24.9, -23.8, -23.0, -22.5, -22.0, -21.4, -20.7, -20.0, -19.3, -18.5, -18.0, -17.6, -17.1, -16.8, -16.3, -15.9, -15.2, -14.6, -14.0, -13.2, -12.7, -12.0, -11.3, -10.7, -10.0, -9.2, -8.9, -8.6, -8.1, -7.6, -7.1, -6.0, -5.5, -4.7, -3.9, -3.3, -2.6, -1.9, -1.2, -0.5, 0.0, 0.6, 1.4, 2.0, 2.9, 3.8, 4.5, 5.2], ajuste: 'mano', frontis: 'derecha' } },
  // (antes, el 5 dic, se probó como si el móvil estuviera delante, y no valía: «en ese ejercicio da una zancada de lado
  // de casi un metro y el vídeo parece grabado en espejo, así que los lados salen cambiados; y en su izquierda el detector ve a
  // otra persona en muchos fotogramas. Probado el 5 dic 2026: el cuerpo se iba de lado y se salía del sitio)
};
const PARES = [[1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32]];
const I = { nariz: 0, orejaL: 7, orejaR: 8, hL: 11, hR: 12, cL: 13, cR: 14, mL: 15, mR: 16, kL: 23, kR: 24, rL: 25, rR: 26, tL: 27, tR: 28, taL: 29, taR: 30, pL: 31, pR: 32 };
const G = 180 / Math.PI, r1 = (x) => +x.toFixed(1), r3 = (x) => +x.toFixed(3);
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 1; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function esqueleto(def) {
  const D = JSON.parse(readFileSync(RAIZ + def.f, 'utf8'));
  // (siempre la misma persona: la más cerca de la del fotograma de antes. Si en un fotograma el detector solo ve a otra —en el
  // vídeo de la izquierda de Jaka hay más gente—, ese fotograma se rellena con los de al lado)
  const cen0 = (() => { const c = D.fotos.flatMap(f => f.gente || []); return { cx: med(c.map(q => q.cx)), cy: med(c.map(q => q.cy)) }; })();
  let ant = null;
  let sel = D.fotos.map(f => { const g = f.gente || []; if (!g.length) return null; const ref = ant || cen0;
    const q = g.reduce((m, x) => Math.hypot(x.cx - ref.cx, x.cy - ref.cy) < Math.hypot(m.cx - ref.cx, m.cy - ref.cy) ? x : m);
    if (ant && Math.hypot(q.cx - ref.cx, q.cy - ref.cy) > 0.08) return null; ant = q; return q; });
  for (let i = 0; i < sel.length; i++) if (!sel[i]) sel[i] = sel[i - 1] || sel.find(Boolean);
  const N = sel.length;
  const img = sel.map(p => p.img.map(q => q.slice())), mun = sel.map(p => p.mundo.map(q => q.slice()));
  // 0) las marcas cambiadas de lado: de espaldas, el hombro izquierdo sale a la izquierda de la imagen; de frente, a la
  // derecha. Si el detector lo ve al revés en un fotograma, cree que mira al otro lado: se cambian izquierda y derecha y
  // la profundidad se da la vuelta
  let cambiados = 0;
  for (let i = 0; i < N; i++) {
    const izqEnIzq = img[i][11][0] < img[i][12][0];
    if (!def.seGira && izqEnIzq !== (def.vista === 'espalda')) {
      cambiados++;
      for (const [a, b] of PARES) { [img[i][a], img[i][b]] = [img[i][b], img[i][a]]; [mun[i][a], mun[i][b]] = [mun[i][b], mun[i][a]]; }
      for (const q of mun[i]) q[2] = -q[2];
    }
  }
  // 1) marcas fiables; las demás, de los fotogramas buenos de al lado
  const fiable = (q) => (q[2] ?? 1) >= 0.08 && q[0] > 0.01 && q[0] < 0.99 && q[1] > 0.005 && q[1] < 0.995;
  for (let k = 0; k < 33; k++) {
    const buenos = []; for (let i = 0; i < N; i++) if (fiable(img[i][k])) buenos.push(i);
    if (!buenos.length) continue;
    for (let i = 0; i < N; i++) {
      if (fiable(img[i][k])) continue;
      let a = null, b = null; for (const j of buenos) { if (j < i) a = j; if (j > i && b == null) b = j; }
      a ??= b; b ??= a; const t = a === b ? 0 : (i - a) / (b - a);
      img[i][k] = [0, 1].map(c => img[a][k][c] * (1 - t) + img[b][k][c] * t).concat([0]);
      mun[i][k] = [0, 1, 2].map(c => mun[a][k][c] * (1 - t) + mun[b][k][c] * t);
    }
  }
  // 2) la forma, de la imagen; la profundidad, de la longitud de cada hueso (Pitágoras); del detector, solo el lado
  const VIRT = { mc: [23, 24], mh: [11, 12], mo: [7, 8] };
  const gi = (i, j) => VIRT[j] ? [0, 1].map(c => (img[i][VIRT[j][0]][c] + img[i][VIRT[j][1]][c]) / 2) : img[i][j];
  const gw = (i, j) => VIRT[j] ? [0, 1, 2].map(c => (mun[i][VIRT[j][0]][c] + mun[i][VIRT[j][1]][c]) / 2) : mun[i][j];
  const ARBOL = [['mc', 23], ['mc', 24], ['mc', 'mh'], ['mh', 11], ['mh', 12], ['mh', 'mo'], ['mo', 7], ['mo', 8], ['mo', 0],
    [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [12, 14], [14, 16], [16, 18], [16, 20], [16, 22],
    [23, 25], [25, 27], [27, 29], [27, 31], [24, 26], [26, 28], [28, 30], [28, 32]];
  const ASP = D.alto / D.ancho;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const L = new Map(ARBOL.map(e => [e.join('-'), med(Array.from({ length: N }, (_, i) => dist(gw(i, e[0]), gw(i, e[1]))))]));
  let esc = Array.from({ length: N }, (_, i) => { const r = []; for (const [a, b] of ARBOL) { const dx = gi(i, b)[0] - gi(i, a)[0], dy = (gi(i, b)[1] - gi(i, a)[1]) * ASP, li = Math.hypot(dx, dy); if (li > 0.012) r.push(Math.hypot(gw(i, b)[0] - gw(i, a)[0], gw(i, b)[1] - gw(i, a)[1]) / li); } return med(r); });
  esc = esc.map((_, i) => { let s = 0, w = 0; for (let j = 0; j < N; j++) { const k = Math.exp(-0.5 * ((j - i) / 4) ** 2); s += esc[j] * k; w += k; } return s / w; });
  // (en los ejes de Blender: X a la derecha de la imagen, Y hacia el fondo, Z arriba)
  let W = [];
  for (let i = 0; i < N; i++) {
    const s = esc[i], pos = { mc: V() };
    const tramo = (a, b, sg) => { const dX = (gi(i, b)[0] - gi(i, a)[0]) * s, dZ = -(gi(i, b)[1] - gi(i, a)[1]) * ASP * s, l = L.get(a + '-' + b); return V(dX, Math.sqrt(Math.max(l * l - dX * dX - dZ * dZ, 0)) * sg, dZ); };
    for (const [a, b] of ARBOL) pos[b] = pos[a].clone().add(tramo(a, b, Math.tanh((gw(i, b)[2] - gw(i, a)[2]) / 0.06)));
    // (la rodilla, solo hacia delante: de las cuatro combinaciones del muslo y la espinilla, la primera que lo cumple)
    const izq_ = pos[23].clone().sub(pos[24]), arr_ = pos.mh.clone().sub(pos.mc), dl_ = izq_.clone().cross(arr_).normalize();
    for (const [ca, ro, to, pies] of [[23, 25, 27, [29, 31]], [24, 26, 28, [30, 32]]]) {
      const st = gw(i, ro)[2] >= gw(i, ca)[2] ? 1 : -1, ss = gw(i, to)[2] >= gw(i, ro)[2] ? 1 : -1; let mejor = null;
      for (const [a1, a2] of [[st, ss], [st, -ss], [-st, ss], [-st, -ss]]) {
        const k_ = pos[ca].clone().add(tramo(ca, ro, a1)), t_ = k_.clone().add(tramo(ro, to, a2)), fw = k_.clone().sub(pos[ca].clone().add(t_).multiplyScalar(0.5)).dot(dl_);
        if (!mejor || fw > mejor[0] + 1e-9) mejor = [fw, k_, t_];
        if (fw >= -0.015) { mejor = [fw, k_, t_]; break; }
      }
      const mov = mejor[2].clone().sub(pos[to]); pos[ro] = mejor[1]; pos[to] = mejor[2]; for (const pk of pies) pos[pk] = pos[pk].clone().add(mov);
    }
    W.push(Array.from({ length: 33 }, (_, k) => pos[k] || V(mun[i][k][0], mun[i][k][2], -mun[i][k][1])));
  }
  // (con camara: cada fotograma, de los ejes de la cámara a los del frontón. La vista de cada fotograma —el rayo de la cámara al
  // pelotari— forma con las rayas del suelo, que van hacia la pared izquierda, el ángulo que da su punto de fuga menos el que
  // da el sitio del pelotari en la imagen; X pasa a ser hacia el frontis e Y hacia la pared izquierda)
  // (o, con vista, el ángulo de la vista en cada fotograma, ya medido —el rayo al pelotari respecto a la perpendicular de la
  // pared, en grados, + hacia el frontis—; con ajuste 'mano', girado todo lo que haga falta para que en el contacto la mano
  // que pega vaya hacia el frontis)
  if (def.camara) {
    const K = def.camara, cx = D.ancho / 2, cy = D.alto / 2, m = (def.mano || 'R') === 'R' ? I.mR : I.mL;
    let off = 0;
    if (K.vista && K.ajuste === 'mano') { const a = W[def.imp - 1][m], b = W[def.imp + 1][m]; off = Math.atan2(b.y - a.y, b.x - a.x) * G - K.vista[def.imp]; }
    W = W.map((w, i) => {
      const vx = K.vista ? 0 : K.fugaX[0] + K.fugaX[1] * i, vy = K.vista ? 0 : K.fugaY[0] + K.fugaY[1] * i, b = K.vista ? 0 : Math.atan((cy - vy) / K.f);
      const th = K.vista ? -(K.vista[i] + off) / G : Math.atan((vx - cx) * Math.cos(b) / K.f) - Math.atan((gi(i, 'mc')[0] * D.ancho - cx) / K.f);
      const pared = V(Math.sin(th), Math.cos(th), 0), fr = V(Math.cos(th), -Math.sin(th), 0);
      if (K.frontis !== 'derecha') fr.negate();
      return w.map(v => V(v.dot(fr), v.dot(pared), v.z));
    });
  }
  // (fotogramas imposibles: el tronco tumbado más de 70°: se rellenan con los de al lado)
  const tronco = (w) => w[11].clone().add(w[12]).multiplyScalar(0.5).sub(w[23].clone().add(w[24]).multiplyScalar(0.5)).normalize();
  const malo = W.map(w => tronco(w).z < Math.cos(70 / G)), buenos = malo.map((m, i) => m ? -1 : i).filter(i => i >= 0);
  for (let i = 0; i < N; i++) if (malo[i] && buenos.length) { let a = null, b = null; for (const j of buenos) { if (j < i) a = j; if (j > i && b == null) b = j; } a ??= b; b ??= a; const t = a === b ? 0 : (i - a) / (b - a); W[i] = W[i].map((_, m) => W[a][m].clone().lerp(W[b][m], t)); }
  // (suavizado gaussiano, sigma 1,2 fotogramas)
  const kz = [-3, -2, -1, 0, 1, 2, 3].map(d => [d, Math.exp(-0.5 * (d / 1.2) ** 2)]);
  W = W.map((_, i) => { let ws = 0; const acc = Array.from({ length: 33 }, () => V()); for (const [d, k] of kz) { const j = Math.min(N - 1, Math.max(0, i + d)); ws += k; for (let m = 0; m < 33; m++) acc[m].addScaledVector(W[j][m], k); } return acc.map(v => v.divideScalar(ws)); });
  // (a los ejes del juego: x a su izquierda, y arriba, z hacia delante; de espaldas, delante es el fondo de la imagen)
  // (con camara, ya en los del frontón: x hacia la pared izquierda, z hacia el frontis)
  const aJuego = def.camara ? (v) => V(v.y, v.z, v.x) : def.vista === 'espalda' ? (v) => V(-v.x, v.z, v.y) : (v) => V(v.x, v.z, -v.y);
  return { D, P: W.map(w => w.map(aJuego)), cambiados, malos: malo.filter(Boolean).length };
}

function convierte(def) {
  const { D, P: suave, cambiados, malos } = esqueleto(def), n = suave.length;
  // la cadera: altura desde el pie más bajo; sitio en el suelo siguiendo el pie apoyado
  const bajo = (q, L) => Math.min(q[L ? I.tL : I.tR].y, q[L ? I.taL : I.taR].y, q[L ? I.pL : I.pR].y);
  const alto = suave.map(q => -Math.min(bajo(q, true), bajo(q, false)));
  const h0 = med(alto.slice(def.desde, def.desde + 4)), esc = REF.cadera / h0;
  const kB = REF.brazo / med(suave.map(q => q[I.hR].distanceTo(q[I.cR]) + q[I.cR].distanceTo(q[I.mR])));
  const cad = [V()];
  for (let i = 1; i < n; i++) {
    const est = [true, false].map(L => ({ d: suave[i - 1][L ? I.tL : I.tR].clone().sub(suave[i][L ? I.tL : I.tR]), suelo: bajo(suave[i], L) <= -alto[i] + 0.04 })).filter(e => e.suelo);
    const paso = est.length ? est.reduce((v, e) => v.add(e.d), V()).divideScalar(est.length) : V();
    cad.push(cad[i - 1].clone().add(V(paso.x, 0, paso.z)));
  }
  const q0 = suave[def.desde], cen = q0[I.tL].clone().add(q0[I.tR]).multiplyScalar(0.5).add(cad[def.desde]); cen.y = 0;
  const anchoC = q0[I.kL].distanceTo(q0[I.kR]) / 2, altoT = med(suave.slice(def.desde, def.desde + 4).map(q => Math.min(q[I.tL].y, q[I.tR].y))) + h0;
  const base = (x, y) => { const X = x.clone().normalize(), Y = y.clone().addScaledVector(X, -y.dot(X)).normalize(), Z = V().crossVectors(X, Y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
  const UP = V(0, 1, 0), eul = (q) => { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return [r1(e.x * G), r1(e.y * G), r1(e.z * G)]; };
  const pot = (q, k) => new THREE.Quaternion().slerp(q, k);
  // (el pecho gira sobre la pelvis lo que da la cintura: ±40° de giro, menos con el brazo arriba)
  const limita = (q, yawMax) => { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); e.y = Math.max(-yawMax, Math.min(yawMax, e.y)); e.x = Math.max(-25 / G, Math.min(45 / G, e.x)); e.z = Math.max(-30 / G, Math.min(30 / G, e.z)); return new THREE.Quaternion().setFromEuler(e); };
  const out = [];
  for (let i = def.desde; i <= def.hasta; i++) {
    const q = suave[i], c = cad[i];
    const mh = q[I.kL].clone().add(q[I.kR]).multiplyScalar(0.5), ms = q[I.hL].clone().add(q[I.hR]).multiplyScalar(0.5), tr = ms.clone().sub(mh).normalize();
    const pel = base(q[I.kL].clone().sub(q[I.kR]), UP.clone().lerp(tr, 0.5));
    let pecW = base(q[I.hL].clone().sub(q[I.hR]), tr);
    const brazoArriba = Math.max(q[I.mL].y - q[I.hL].y, q[I.mR].y - q[I.hR].y) > 0.1;
    const relE = limita(pel.clone().invert().multiply(pecW), (brazoArriba ? 25 : 40) / G); pecW = pel.clone().multiply(relE);
    // (la cabeza: de espaldas no se le ve la cara; derecha, mirando al frente, con un tercio del giro del pecho)
    const cabW = new THREE.Quaternion().slerp(pecW, 0.35), relC = pecW.clone().invert().multiply(cabW), pecInv = pecW.clone().invert();
    const P = { c: [r3((c.x - cen.x) * esc), r3((alto[i] - h0) * esc), r3((c.z - cen.z) * esc)],
      H: eul(pel), S: eul(pot(relE, 0.45)), S1: eul(pot(relE, 0.33)), S2: eul(pot(relE, 0.22)), N: eul(pot(relC, 0.4)), Hd: eul(pot(relC, 0.6)) };
    for (const [L, a] of [['L', REF.LA], ['R', REF.RA]]) {
      const h = q[I['h' + L]], co = q[I['c' + L]], m = q[I['m' + L]];
      const d = m.clone().sub(h).applyQuaternion(pecInv).multiplyScalar(kB); P[L + 'm'] = [0, 1, 2].map(j => r3(a[j] + d.getComponent(j)));
      const polo = co.clone().sub(h.clone().add(m).multiplyScalar(0.5)).applyQuaternion(pecInv); if (polo.length() > 1e-4) polo.normalize(); else polo.set(L === 'L' ? 0.3 : -0.3, -1, -0.4).normalize();
      P[L + 'c'] = [r3(polo.x), r3(polo.y), r3(polo.z)];
      const t = q[I['t' + L]].clone().add(c), reposo = V(L === 'L' ? anchoC : -anchoC, 0, 0).add(cen), ty = q[I['t' + L]].y + alto[i];
      P[L + 'p'] = [r3((t.x - reposo.x) * esc), r3(Math.max(0, ty - altoT) * esc), r3((t.z - reposo.z) * esc)];
      const tp = q[I['p' + L]].clone().sub(q[I['ta' + L]]);
      P[L + 'r'] = [r1(Math.atan2(-tp.y, Math.hypot(tp.x, tp.z)) * G), r1(Math.atan2(tp.x, tp.z) * G), 0];
    }
    out.push(P);
  }
  for (const L of ['L', 'R']) { const p0 = out[0][L + 'r'][0]; for (const P of out) P[L + 'r'][0] = r1(P[L + 'r'][0] - p0); }
  // (los pies apoyados, quietos: el detector los mueve unos centímetros de un fotograma a otro aunque estén en el suelo; en
  // cada tramo apoyado —a ras de suelo y casi sin moverse—, el pie en su sitio y con su giro, y un fotograma de paso a cada lado)
  for (const L of ['L', 'R']) {
    const k = L + 'p', kr = L + 'r', n = out.length;
    const apoyado = out.map((P, i) => P[k][1] < 0.02 && (i === 0 || Math.hypot(P[k][0] - out[i - 1][k][0], P[k][2] - out[i - 1][k][2]) < 0.035));
    for (let i = 0; i < n;) {
      if (!apoyado[i]) { i++; continue; }
      let j = i; while (j + 1 < n && apoyado[j + 1]) j++;
      if (j - i >= 2) {
        const T = out.slice(i, j + 1), p = [r3(med(T.map(P => P[k][0]))), 0, r3(med(T.map(P => P[k][2])))], r = [r1(med(T.map(P => P[kr][0]))), r1(med(T.map(P => P[kr][1]))), 0];
        for (let m = i; m <= j; m++) { out[m][k] = p.slice(); out[m][kr] = r.slice(); }
        for (const m of [i - 1, j + 1]) if (m >= 0 && m < n && !apoyado[m]) { out[m][k] = out[m][k].map((x, c) => r3((x + p[c]) / 2)); out[m][kr] = out[m][kr].map((x, c) => r1((x + r[c]) / 2)); }
      }
      i = j + 1;
    }
  }
  return { fps: D.fps, desde: def.desde, arma: def.arma - def.desde, imp: def.imp - def.desde, fuente: D.fuente, cambiados, malos, posturas: out };
}

const R = Object.fromEntries(Object.entries(GOLPES).map(([k, d]) => [k, convierte(d)]));
const txt = `// GENERADO por tools/golpes-reales.mjs (no se edita a mano): los golpes del pelotari nuevo sacados del esqueleto de
// pelotaris de verdad, en vídeo (investigacion/movimientos-reales). Una postura por fotograma (30 por segundo), en las
// medidas de pelotaMoves.js; arma e imp, el fotograma del armado y el del contacto, contados desde el primero; desde, el
// fotograma del vídeo en que empieza.
export const GOLPES_REALES = ${JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, v]) => [k, { fps: v.fps, desde: v.desde, arma: v.arma, imp: v.imp, posturas: v.posturas }])))};
`;
writeFileSync('src/actors/golpesReales.js', txt);
for (const [k, v] of Object.entries(R)) console.log(k, v.posturas.length, 'posturas · armado', v.arma, '· contacto', v.imp, '· marcas cambiadas de lado', v.cambiados, '· fotogramas imposibles', v.malos);
