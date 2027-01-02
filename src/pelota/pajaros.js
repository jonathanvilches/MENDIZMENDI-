// LOS PÁJAROS DEL FRONTÓN (30 dic 2026; el autor: «algún pájaro que pase para generar un poco más movimiento… un toque más de dinamismo»).
// Solo al aire libre y de día. Unos pocos, posados en lo alto del frontis y de la pared o picoteando por la plaza, lejos de la cancha, que echan a volar todos a la vez cuando la grada
// celebra el tanto, dan una vuelta por encima de los tejados y vuelven a posarse; y, de tarde en tarde, algo que cruza el cielo: estorninos
// en bandada o, en el Pirineo, un milano dando vueltas. Con la pelota en juego no sale ninguno nuevo: nada que se confunda con ella.
import { Especie } from '../world/ave.js';

const VUELTA = { z: -13, r: 13 };   // (la vuelta que dan, detrás del frontis)
const suave = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const entre = (a, b) => a + Math.random() * (b - a);
export class Pajaros {
  /** ramas: dónde se posan, [{ x, y, z, ry }], en las medidas de la cancha; tejados: hasta dónde llegan las casas por donde dan la vuelta; tierra: la del frontón (atlantic, pyrenean, ribera…) */
  constructor(T, grupo, { ramas, tejados = 0, alto, tierra = 'central', ligero = false }) {
    this.t = Math.random() * 50; this.cielo = null; this.visto = this.dormidos = false; this.alto = alto;
    // (en la montaña y en la zona media, palomas; en la Ribera, gorriones, que son más y más pequeños)
    const gorrion = tierra === 'ribera', n = Math.min(ramas.length - 1, gorrion ? (ligero ? 8 : 12) : ligero ? 6 : 9);
    this.E = new Especie(grupo, gorrion ? 'gorrion' : 'paloma', Math.max(1, n));   // (siempre con algún sitio libre: al volver, cada uno elige otro)
    this.talla = gorrion ? 1.9 : 1.4;   // (algo más grandes que los de verdad: desde donde se juega están a treinta metros)
   
    this.sitios = ramas.map(r => ({ ...r, de: null }));
    this.aves = Array.from({ length: Math.max(0, n) }, (_, i) => { const s = this.sitios[i]; s.de = i; return { s, est: 0, k: 0, espera: 0, f: Math.random() * 6.28, dr: entre(-2.5, 2.5), dy: entre(-0.9, 1.9), x: s.x, y: s.y, z: s.z, yaw: s.ry }; });
    // (la vuelta: por detrás del frontis y por encima de los tejados, nunca por encima de la cancha)
    this.vuelta = { ...VUELTA, x: 0, h: Math.max(alto + 3.4, tejados + 2.8), w: gorrion ? 0.85 : 0.72, dura: 0 };
    this.milano = tierra === 'pyrenean'; const m = this.milano ? 1 : ligero ? 7 : 11;
    this.A = new Especie(grupo, this.milano ? 'milano' : 'estornino', m); this.pasa = { t: this.milano ? 0 : -entre(6, 22), v: 11, s: 1, h: 0, z: 0, aves: Array.from({ length: m }, () => ({ x: entre(-4.5, 4.5), y: entre(-1.5, 1.5), z: entre(-5, 5), f: Math.random() * 6.28 })) };
    for (const e of [this.E, this.A]) { e.mesh.name = 'pajaros'; e.mesh.receiveShadow = false; }
    this.tick(0);
  }
  /** La grada celebra: todos a volar, uno detrás de otro */
  asusta() { if (this.aves.some(a => a.est)) return; this.vuelta.dura = entre(9, 15); this.vuelta.a = Math.random() * 6.28; for (const a of this.aves) { a.de = { x: a.x, y: a.s.y, z: a.z }; a.est = 1; a.k = 0; a.espera = Math.random() * 0.5; } }
  // (lo que tarda en coger la vuelta, según lo lejos que esté: a paso de paloma, no de cohete)
  tarda(s) { return 1.8 + 0.1 * Math.hypot(s.x - this.vuelta.x, s.z - this.vuelta.z); }
  /** quieto: con la pelota en juego (no empieza a pasar nadie) */
  tick(dt, quieto = false) {
    dt = Math.min(dt, 0.05); const t = this.t += dt, V = this.vuelta, oscurece = (this.cielo?.night ?? 0) > 0.4;
    // (al hacerse de noche se van a dormir: salen a volar, suben y se pierden de vista. Si el partido empieza de noche, ya no están)
    if (oscurece) { if (!this.visto) this.dormidos = true; else { this.asusta(); V.dura = 1; V.h += dt * 5; V.r += dt * 7; if (V.h > this.alto + 75) this.dormidos = true; } } else if (this.cielo) this.visto = true;
    this.E.mesh.visible = !this.dormidos && this.aves.length > 0; this.A.mesh.visible = !this.dormidos; if (this.dormidos) return;
    if (this.aves.some(a => a.est)) V.a += V.w * dt; if (V.dura > 0) V.dura -= dt;
    this.aves.forEach((a, i) => {
      if (!a.est && a.s.suelo) {   // (en el suelo: anda unos pasos hacia donde le parece, se para y picotea)
        if ((a.anda = (a.anda ?? 0) - dt) <= 0) { a.anda = entre(1.2, 4.5); a.come = Math.random() < 0.55; const an = Math.random() * 6.283, r = Math.random() * 0.9; a.tx = a.s.x + Math.cos(an) * r; a.tz = a.s.z + Math.sin(an) * r; }
        const dx = (a.tx ?? a.x) - a.x, dz = (a.tz ?? a.z) - a.z, d = Math.hypot(dx, dz), va = !a.come && d > 0.06;
        if (va) { const p = Math.min(d, 0.32 * dt); a.x += dx / d * p; a.z += dz / d * p; let g = Math.atan2(dx, dz) - a.yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); a.yaw += g * Math.min(1, dt * 6); }
        a.y = a.s.y; const pica = a.come ? Math.max(0, Math.sin(t * 5.2 + a.f)) * 0.75 : va ? Math.sin(t * 11 + a.f) * 0.09 : 0;
        this.E.pon(i, a.x, a.y + this.E.alto * this.talla, a.z, a.yaw, pica, 0, 0, 0, this.talla); return;
      }
      if (!a.est) {   // (posado: mira a un lado y a otro, de golpe, como los de verdad)
        const g = Math.floor(t * 0.8 + a.f), m = Math.sin(g * 12.9898 + i * 78.2) * 0.9; a.yaw += (a.s.ry + m - a.yaw) * Math.min(1, dt * 9); a.x = a.s.x; a.y = a.s.y; a.z = a.s.z;
        this.E.pon(i, a.x, a.y + this.E.alto * this.talla, a.z, a.yaw, -0.08 + 0.05 * Math.sin(t * 2.1 + a.f), 0, 0, 0, this.talla); return;
      }
      if (a.espera > 0 && a.est === 1) { a.espera -= dt; this.E.pon(i, a.x, a.y + this.E.alto * this.talla, a.z, a.yaw, -0.2, 0, 0, 0, this.talla); return; }
      if (a.espera > 0) a.espera -= dt;   // (el que va a bajar más tarde sigue dando la vuelta)
      else if (a.est === 1) { a.k = Math.min(1, a.k + dt / this.tarda(a.de)); if (a.k >= 1 && V.dura <= 0) { a.est = 2; a.k = 0; a.espera = Math.random() * 0.9; a.s.de = null; const L = this.sitios.filter(s => s.de === null); a.s = L[Math.random() * L.length | 0]; a.s.de = i; a.de = a.s; } }
      else a.k = Math.min(1, a.k + dt / (this.tarda(a.de) + 0.8));
      // (del sitio a la vuelta y de la vuelta al sitio: el mismo camino, mezclado; el rumbo sale de por dónde va)
      const an = V.a + i * 0.16, r = V.r + a.dr + Math.sin(t * 0.6 + a.f), q = suave(a.est === 1 ? a.k : 1 - a.k);
      const cx = V.x + Math.cos(an) * r, cz = V.z + Math.sin(an) * r * 0.8, cy = V.h + a.dy + Math.sin(t * 0.8 + a.f) * 0.9;
      const D = a.de, x = D.x + (cx - D.x) * q, z = D.z + (cz - D.z) * q, y = D.y + (cy - D.y) * suave(q * 1.5) + this.E.alto * (1 - q);
      const vx = x - a.x, vy = y - a.y, vz = z - a.z, h = Math.hypot(vx, vz); if (dt > 0 && h > 1e-4) { let d = Math.atan2(vx, vz) - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += d * Math.min(1, dt * 7); a.gira = (a.gira || 0) + (d - (a.gira || 0)) * Math.min(1, dt * 4); }
      a.x = x; a.y = y; a.z = z; const sube = Math.max(-0.6, Math.min(0.6, Math.atan2(vy, h + 1e-4)));
      const plana = q > 0.95 && (t * 0.5 + a.f) % 2 > 1.35, cerca = a.est === 2 ? suave((1 - a.k) * 6) : 1;
      if (a.est === 2 && a.k >= 1) { a.est = 0; a.k = 0; a.anda = 0; a.x = a.s.x; a.y = a.s.y; a.z = a.s.z; }
      this.E.pon(i, x, y, z, a.yaw, -sube * 0.7, Math.max(-0.6, Math.min(0.6, -(a.gira || 0) * 0.9)), Math.max(0.35, cerca), plana ? 0.05 : 1, this.talla);
    });
    this.E.fin(t);
    const P = this.pasa;
    if (this.milano) {   // (el milano, muy alto y casi sin aletear)
      P.t += dt; const an = P.t * 0.13 + P.aves[0].f, r = 34 + 5 * Math.sin(P.t * 0.09); this.A.pon(0, Math.cos(an) * r, this.alto + 27 + Math.sin(P.t * 0.11) * 4, -46 + Math.sin(an) * r, Math.atan2(-Math.sin(an), Math.cos(an)), 0.04, -0.34, 1, Math.max(0, Math.sin(P.t * 0.4) - 0.88) * 5, 1.25);
    } else {
      if (P.t < 0) { if (!quieto || P.t < -1) P.t = Math.min(quieto ? -0.5 : 0, P.t + dt); if (P.t >= 0) { P.s = Math.random() < 0.5 ? -1 : 1; P.h = this.alto + entre(8, 15); P.z = -entre(16, 30); } }
      else { P.t += dt; if (P.t * P.v > 190) P.t = -entre(35, 80); }
      this.A.mesh.visible = P.t >= 0;
      if (P.t >= 0) { const X = P.s * (P.t * P.v - 95), est = 1 + 0.3 * Math.sin(P.t * 0.5);
        P.aves.forEach((a, i) => this.A.pon(i, X + a.z * est + Math.sin(t * 0.6 + a.f) * 0.9, P.h + a.y + Math.sin(P.t * 0.4) * 1.6 + Math.sin(t * 0.9 + a.f) * 0.6, P.z + a.x + Math.sin(t * 0.8 + a.f) * 0.8, P.s * Math.PI / 2 + Math.sin(t * 1.1 + a.f) * 0.1, Math.sin(t * 0.9 + a.f) * 0.06, 0, 1, (t * 0.55 + a.f) % 2 < 1.25 ? 1 : 0, 1.7)); }
    }
    this.A.fin(t);
  }
}

/** Lo que tienen alrededor, tanteado desde arriba con lo que haya montado. ramas, dónde se posarían: en lo alto del frontis y de la pared izquierda, si la hay; tejados, lo más alto que hay por donde dan la vuelta.
 *  A TROZOS: se para después de cada tanteo, para quien tenga la cancha ya a la vista («Tu frontón»: fronton.js, sigue); quien no, lo recorre de una vez */
export function* tanteaSitios(T, court, { W, izq }) {
  const L = [], rayo = new T.Raycaster(), p = new T.Vector3(), ab = new T.Vector3(0, -1, 0), G = court.group, cosas = [], caja = new T.Box3(), debajo = []; G.updateMatrixWorld(true);
  // (de cada cosa, el rectángulo que ocupa vista desde arriba: el rayo baja a plomo y solo se prueba con lo que tiene debajo. Probarlo con todo —las miles de piezas de un pueblo entero, en
  // cada uno de los ciento y pico tanteos— era de un cuarto a más de medio segundo en cada montaje: 2 ene 2027, «Tu frontón» lento)
  G.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible && !/^(ball|sombra|estela|nubes|cielo|bruma|humo|marca|polvo|haces|pajaros|monte)/i.test(o.name) && !o.material?.transparent && !(o.material?.alphaTest > 0)) {
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); caja.copy(g.boundingBox).applyMatrix4(o.matrixWorld); cosas.push([o, caja.min.x, caja.max.x, caja.min.z, caja.max.z]); } });
  const alto = (x, z) => { p.set(x, 40, z).applyMatrix4(G.matrixWorld); debajo.length = 0; for (const c of cosas) if (p.x >= c[1] && p.x <= c[2] && p.z >= c[3] && p.z <= c[4]) debajo.push(c[0]);
    rayo.set(p, ab); const h = rayo.intersectObjects(debajo, false)[0]; return h ? G.worldToLocal(p.copy(h.point)).y : 0; };
  const tantea = (x, z, ry) => { const y = alto(x, z); if (y > 3.5 && y < 24) L.push({ x, y, z, ry }); };
  for (const f of [0.22, 0.34, 0.41, 0.63, 0.7, 0.86]) { tantea(W * (f - 0.5) + entre(-0.25, 0.25), -0.14, entre(-0.6, 0.6)); yield; }
  if (izq) for (const z of [2.2, 3.1, 5.4, 9.2]) { tantea(-W / 2 - 0.14, z + entre(-0.4, 0.4), Math.PI / 2 + entre(-0.6, 0.6)); yield; }
  // (y en el suelo de la plaza, en dos corros, donde no haya nada encima en metro y medio: a los lados del frontis, lejos de la gente; al salir y al volver no pasan por la cancha)
  for (const [cx, cz] of izq ? [[W / 2 + 11, -1], [W / 2 + 17, 8]] : [[-W / 2 - 9, -1], [W / 2 + 11, -1]]) for (let k = 0, n = 0; k < 14 && n < 5; k++) {
    yield; const x = cx + entre(-3, 3), z = cz + entre(-3.5, 3.5), y = alto(x, z); if (y > 0.35 || y < -0.3 || [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].some(([a, b]) => Math.abs(alto(x + a, z + b) - y) > 0.3)) continue;
    if (L.some(o => o.suelo && Math.hypot(o.x - x, o.z - z) < 0.7)) continue; L.push({ x, y, z, ry: entre(0, 6.28), suelo: true }); n++; }
  let tejados = 0; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; tejados = Math.max(tejados, alto(Math.cos(a) * VUELTA.r, VUELTA.z + Math.sin(a) * VUELTA.r * 0.8)); yield; }
  // (de cada tres, uno arriba y dos en el suelo, mientras haya)
  L.sort(() => Math.random() - 0.5); const arriba = L.filter(s => !s.suelo), abajo = L.filter(s => s.suelo), ramas = []; while (arriba.length || abajo.length) ramas.push(...arriba.splice(0, 1), ...abajo.splice(0, 2));
  return { ramas, tejados };
}
