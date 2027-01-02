// LA GENTE QUE LLEGA ANDANDO A VER EL PARTIDO (2 ene 2027; el autor: «cuando el público no está sentado y está de pie, podemos ver cómo la gente llega
// para ver el partido, cómo se va acercando. Así le damos como más vida y mejora mucho más el ambiente del pueblo»).
// Detrás de las filas de siempre, que no pierden a nadie, hay sitio para una fila más (court.js, sitiosLlegan). La llenan, en el primer rato del
// partido, cuadrillas de una a cuatro personas que vienen andando desde el pueblo: a la vez, charlando una al lado de la otra, cada una a su paso.
// El camino de cada cuadrilla se mira con rayos al cargar: sobre el suelo que hay —sin escalones de más de un palmo— y sin tocar casas, muros, árboles
// ni vallas. Donde no cabe un camino de unos metros, nadie llega. Y nadie aparece de la nada: una cuadrilla echa a andar cuando el principio de su
// camino no se ve —detrás de una casa, fuera de la imagen o muy lejos— o en un corte de cámara, con parte del camino ya andada.
import * as THREE from 'three';

const PASO = 0.5, LARGO = 30, CORTO = 7;      // (metros: entre punto y punto del camino; lo más lejos desde donde se viene; el camino más corto que vale)
const ESCALON = 0.17, HOLGURA = 0.34;         // (lo que puede subir o bajar el suelo de un punto al siguiente; y lo que ocupa de ancho, a cada lado, una persona)
const RUMBOS = [0, 0.4, -0.4, 0.8, -0.8, 1.15, -1.15, 1.4, -1.4];   // (de dónde se puede venir, desde detrás del sitio hacia los lados)
const LEJISIMOS = 70, PARAR = 0.7, JUNTOS = 0.75;   // (más lejos, quien aparece no se nota —con 48 m, desde la cámara alta del vuelo se veía aparecer a una cuadrilla a 51 m—; los metros en los que se para; y lo cerca que puede pasar una cuadrilla de otra)
const ABAJO = new THREE.Vector3(0, -1, 0), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Sphere(), _p = [0, 0, 0, 0];
const baraja = (l) => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

/** Los sitios, en cuadrillas de una a cuatro personas que están juntas: [[número de sitio…]…] */
function cuadrillas(sitios, desde) {
  const L = sitios.map((s, k) => k).sort((a, b) => Math.sign(sitios[a][3]) - Math.sign(sitios[b][3]) || sitios[a][2] - sitios[b][2]), G = []; let g = null, cabe = 0;
  for (const k of L) { const u = g && sitios[g[g.length - 1]];
    if (!u || g.length >= cabe || Math.hypot(u[0] - sitios[k][0], u[2] - sitios[k][2]) > 1.1) { G.push(g = []); const r = Math.random(); cabe = r < 0.14 ? 1 : r < 0.5 ? 2 : r < 0.8 ? 3 : 4; }
    g.push(k); }
  return G.map(l => l.map(k => k + desde));
}

/** El camino de cada uno: los puntos [x, y, z, hacia dónde va], lo andado hasta cada punto y lo que mide */
class Camino {
  constructor(P) { this.P = P; this.l = new Float32Array(P.length); for (let k = 1; k < P.length; k++) this.l[k] = this.l[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2]); this.largo = this.l[P.length - 1]; }
  en(s, sale) { const { P, l } = this, n = P.length; let k = 1; while (k < n - 1 && l[k] < s) k++; const a = P[k - 1], b = P[k], u = Math.max(0, Math.min(1, (s - l[k - 1]) / Math.max(1e-6, l[k] - l[k - 1])));
    for (let j = 0; j < 3; j++) sale[j] = a[j] + (b[j] - a[j]) * u; sale[3] = a[3] + Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3])) * u; return sale; }
}

export class Llegadas {
  /** spots: los sitios del público, en el mundo [x, y, z, hacia dónde mira]; desde: a partir de cuál son de gente que llega; rayo(desde, hacia, hasta, basta): lo primero sólido que hay, o null (con basta, cualquier cosa que haya en medio: más barato); vel(i): a cuántos metros por segundo anda cada uno */
  constructor(spots, desde, rayo, vel) { Object.assign(this, { spots, rayo, vel, grupos: cuadrillas(spots.slice(desde), desde).map(ids => ({ ids, caminos: null, t0: 0, otra: 0, sale: null })), listo: false, corte: true, deQuien: new Map() }); this.busca = this.mira(); }
  /** Sigue buscando caminos, ms milisegundos como mucho. Devuelve true cuando ya están todos */
  prepara(ms) { const fin = performance.now() + ms; while (!this.listo && performance.now() < fin) if (this.busca.next().done) { this.listo = true; this.grupos = this.grupos.filter(g => g.caminos); for (const g of this.grupos) g.ids.forEach((i, k) => this.deQuien.set(i, [g, k])); } return this.listo; }
  * mira() {
    for (const g of this.grupos) {
      const S = g.ids.map(i => this.spots[i]), c = [0, 1, 2].map(j => S.reduce((a, s) => a + s[j], 0) / S.length), ry = Math.atan2(S.reduce((a, s) => a + Math.sin(s[3]), 0), S.reduce((a, s) => a + Math.cos(s[3]), 0));
      const fx = Math.sin(ry), fz = Math.cos(ry), ancho = Math.max(...S.map(s => Math.abs((s[0] - c[0]) * fz - (s[2] - c[2]) * fx))) + HOLGURA;
      const Q = [c[0] - fx * 3.4, c[1], c[2] - fz * 3.4]; let mejor = null;
      // (por dónde hay más sitio: un rayo a la altura de la cadera en cada rumbo; y de los tres mejores, el camino entero, punto a punto)
      const R = []; for (const a of baraja(RUMBOS)) { const dx = -Math.sin(ry + a), dz = -Math.cos(ry + a), q = this.rayo(_o.set(Q[0], Q[1] + 0.9, Q[2]), _d.set(dx, 0, dz), LARGO); R.push([Math.min(LARGO, q ? q.distance - 0.6 : LARGO) + Math.random() * 6, dx, dz]); yield; }
      for (const [L, dx, dz] of R.sort((a, b) => b[0] - a[0]).slice(0, 3)) { if (L < CORTO) break;
        const P = yield* this.pisa([Q[0] + dx * LARGO, 0, Q[2] + dz * LARGO], Q, c, ancho); if (P && (!mejor || P.length > mejor.length)) mejor = P; if (mejor && mejor.length * PASO > 16) break; }
      if (!mejor) continue;
      // (cada uno, por el suyo: al lado de los otros como va a quedar en su sitio, y con sus propios metros, para que los pies vayan con lo que anda)
      const r0 = mejor[mejor.length - 1][3];
      g.caminos = S.map(s => { const la = (s[0] - c[0]) * Math.cos(r0) - (s[2] - c[2]) * Math.sin(r0), lo = (s[0] - c[0]) * Math.sin(r0) + (s[2] - c[2]) * Math.cos(r0);
        return new Camino(mejor.map(([x, y, z, h]) => [x + la * Math.cos(h) + lo * Math.sin(h), y, z - la * Math.sin(h) + lo * Math.cos(h), h])); });
    }
  }
  // (el camino, desde el sitio hacia atrás —una curva suave que acaba de frente a la cancha— hasta donde deja de haber suelo o hay algo en medio)
  * pisa(A, Q, c, ancho) {
    const B = (k) => [0, 2].map(j => (1 - k) * (1 - k) * c[j] + 2 * (1 - k) * k * Q[j] + k * k * A[j]), P = [[c[0], c[1], c[2], 0]]; let k = 0;
    while (k < 1) { const u = P[P.length - 1], [x0, z0] = [u[0], u[2]]; let p = null; for (let q = k + 0.004; ; q += 0.004) { if (q >= 1) { k = 1; p = B(1); break; } p = B(q); if (Math.hypot(p[0] - x0, p[1] - z0) >= PASO) { k = q; break; } }
      const dx = p[0] - x0, dz = p[1] - z0, l = Math.hypot(dx, dz); if (l < 0.1) break;
      const s = this.rayo(_o.set(p[0], u[1] + 0.6, p[1]), ABAJO, 1.1), y = s ? s.point.y : null; if (y == null || Math.abs(y - u[1]) > ESCALON) break;
      // (y nada a los lados, a la altura de la espinilla y a la del pecho)
      let choca = false; for (const h of [0.35, 1.25]) for (const m of ancho > 0.6 ? [-1, 0, 1] : [-1, 1]) { const ox = (dz / l) * ancho * m, oz = (-dx / l) * ancho * m; if (this.rayo(_o.set(x0 + ox, Math.max(y, u[1]) + h, z0 + oz), _d.set(dx / l, 0, dz / l), l + 0.3)) { choca = true; break; } }
      if (choca) break; P.push([p[0], y, p[1], Math.atan2(-dx, -dz)]); if (P.length % 4 === 0) yield; }
    if ((P.length - 1) * PASO < CORTO) return null;
    P[0][3] = P[1][3]; return P.reverse();
  }
  /** Al empezar: cuándo sale cada cuadrilla. Cuatro de cada diez, ya por el camino cuando se ve el frontón; las demás, a lo largo de los primeros minutos */
  reparte(t) { baraja(this.grupos).forEach((g, k, L) => { const ya = Math.ceil(L.length * 0.4); g.t0 = k < ya ? t : t + 12 + 170 * Math.pow((k - ya + Math.random()) / Math.max(1, L.length - ya), 1.25); }); this.repartido = true; }
  /** ¿Se ve a alguien en ese punto del camino? Dentro de la imagen, no muy lejos y sin nada que lo tape entero: de los pies a la cabeza y de hombro a
   *  hombro. Un tronco o una farola no tapan a nadie, y lo que queda a menos de un metro tampoco cuenta (en Sartaguda, con los plátanos de la plaza,
   *  una cuadrilla salía a la vista de detrás de un tronco) */
  aLaVista(p, ve, cam) { _e.center.set(p[0], p[1] + 0.8, p[2]); _e.radius = 1.1; if (_e.center.distanceTo(cam) > LEJISIMOS || !ve(_e)) return false;
    const lx = p[2] - cam.z, lz = cam.x - p[0], l = Math.hypot(lx, lz) || 1;
    return [0.4, 1.2, 1.7].some(h => [0, -0.3, 0.3].some(m => { const d = _o.set(p[0] + lx / l * m, p[1] + h, p[2] + lz / l * m).distanceTo(cam); return !this.rayo(cam, _d.copy(_o).sub(cam).normalize(), d - 1, true); })); }
  /** ¿Se cruzaría esa cuadrilla, si sale ahora, con alguna de las que ya vienen? */
  seCruza(g, t) {
    const otros = this.grupos.filter(o => o !== g && o.sale != null).flatMap(o => o.ids); if (!otros.length) return false;
    for (let x = t, andan = true; andan; x += 0.4) { andan = false; const P = g.ids.map(i => { const p = [0, 0, 0, 0]; if (this.va(i, x, p) === 1) andan = true; return p; });
      for (const j of otros) if (this.va(j, x, _p) === 1 && P.some(p => Math.hypot(p[0] - _p[0], p[2] - _p[2]) < JUNTOS)) return true; }
    return false;
  }
  /** Las cuadrillas a las que les toca echan a andar, si no se las ve aparecer. ve(esfera): si eso cae dentro de la imagen; cam: dónde está la cámara */
  salen(t, ve, cam) {
    // (sin corte de cámara, una sola cuadrilla por vez: mirar si se la ve son hasta 36 rayos, y con varias esperando a la vez la imagen se paraba 35 ms)
    let mirada = false;
    for (const g of this.grupos) { if (g.sale != null || t < g.t0 || !this.corte && (mirada || t < g.otra)) continue; let u = 0;
      if (this.corte) u = Math.random() * 0.75;
      else { mirada = true; if (g.caminos.some(C => this.aLaVista(C.P[0], ve, cam))) { g.otra = t + 0.7; continue; } }   // (se vuelve a mirar en un rato; si la cámara cambia de plano, en ese momento)
      g.sale = t; g.u = u; g.tarda = g.ids.map(() => Math.random() * 0.8);
      if (this.seCruza(g, t)) { g.sale = null; g.otra = t + 2; } }   // (espera a que pasen)
    this.corte = false;
  }
  /** Por dónde va el i, 0, aún no ha salido; 1, andando (sale: [x, y, z, hacia dónde va], anda: los metros que lleva); 2, ya ha llegado (llego: cuándo) */
  va(i, t, sale) {
    const q = this.deQuien.get(i); if (!q || q[0].sale == null) return 0; const [g, k] = q, v = this.vel(i), C = g.caminos[k], L = C.largo, x = (t - g.sale - g.tarda[k]) + g.u * L / v, xp = (L - PARAR) / v, T = 1.5 * PARAR / v;
    // (los últimos pasos, cada vez más despacio: nadie se para en seco)
    const s = x <= xp ? Math.max(0, x * v) : x < xp + T ? L - PARAR + v * (x - xp) - v * (x - xp) ** 2 / (3 * T) : L;
    this.anda = s; if (x >= xp + T) { this.llego = g.sale + g.tarda[k] - g.u * L / v + xp + T; C.en(L, sale); return 2; }
    C.en(s, sale); this.queda = L - s; return 1;
  }
}
