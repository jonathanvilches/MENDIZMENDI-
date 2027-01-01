// TU PELOTARI, ENTERO Y EN 3D (28 dic 2026). El autor: «cuando seleccionas el pelotari las muñequeras se tiñen solo una parte» y «Debería verse el jugador
// completo en 3D también». Hasta ese día, «Tu pelotari» enseñaba la figura plana de la carta —cortada en las piernas— con una máscara de color encima, y la
// máscara solo cogía el centro blanco de la muñequera; las zapatillas, en otra imagen aparte. Aquí se ve el mismo pelotari de la cancha: su modelo
// (actors/glbChar.js), de la cabeza a los pies, y el color lo pone el propio modelo (actors/camisetaReal.js, ponDetalles), como en el partido. Un solo camino:
// lo que se ve es lo que sale a jugar.
// Y EN REPOSO, COMO EN LOS VIDEOJUEGOS (28 dic; el autor: «En los videojuegos cuando se personaliza el personaje aparece en 3D a cuerpo completo y se cambia
// en directo todo mientras el personaje está en modo reposo»): entero siempre —sin acercarse a lo que se toca— y vivo: respira, cambia el peso de una
// pierna a otra con los pies plantados, mira a un lado y a otro y, de vez en cuando, se aprieta los tacos o da un golpe al aire («El de
// tocarse los tacos o un golpeo», el autor), uno cada vez y con los mismos movimientos del partido.
// Y AL GIRARLO, NO GIRA ÉL (28 dic; el autor: «vibra un poco cuando lo giramos manualmente»): giran a su alrededor la cámara, las luces y el suelo. En la
// cancha, un pelotari que gira clava los pies y los va soltando de uno en uno; aquí, girando la figura con el dedo, sus pies se agarraban al suelo y se soltaban en
// cada imagen, de 1 a 4 cm. Se ve lo mismo y su cuerpo no se entera (tools/prueba-pelotari.mjs, T9. __giraFigura: como antes)
// Lo que cuida, por el iPhone: un lienzo pequeño, solo mientras la pantalla está abierta; al cambiar de cara se suelta la anterior —si la había traído esta
// pantalla— y al cerrar se devuelve todo. Si el dispositivo no puede con el 3D, avisa (alFallar) y la pantalla enseña la figura de siempre.
import * as THREE from 'three';
import { GlbRig, loadMeshy, loadedMeshy, nitido, sueltaModelos } from '../actors/glbChar.js';
import { ponDetalles } from '../actors/camisetaReal.js';
import { compilarAsync } from '../util/compilar.js';
import '../world/sky.js';   // (el tono de cine de los menús, con los colores vivos)

// (el encuadre: de la cabeza a los pies, siempre. y: a qué altura mira; alto y ancho: lo que tiene que caber, en metros)
const PLANO = { y: 0.895, alto: 1.98, ancho: 1.02 };
const FOV = 22;
const GESTOS = ['Tacos', 'HitFull'];
// (lo que ocupa de ancho al pegar, en metros, con los brazos abiertos y el paso: de frente, y lo que se añade si está de lado, que pega hacia fuera)
const GOLPE = [1.83, 0.47], APARTA = 0.55;   // (y lo que tarda la cámara en apartarse, antes de que arranque)
// (los modelos que ha traído esta pantalla y no el partido: al elegir otra cara, el de antes se suelta —actors/glbChar.js, sueltaModelos—. Se apuntan aquí, y no
// en cada visor, para que quien entra cinco veces y prueba cinco caras no deje cinco modelos en la memoria. Con un partido en marcha no se suelta nada: puede ser el suyo)
const TRAIDOS = new Set();
const sueltaOtros = (...quedan) => { if (globalThis.__game?.pelotaMatch || globalThis.__game?.pelotaLoading) return; const L = [...TRAIDOS].filter(x => !quedan.includes(x)); for (const x of L) TRAIDOS.delete(x); if (L.length) try { sueltaModelos(L, globalThis.__game?.scene); } catch (e) { console.warn('[tu pelotari 3D] soltar', e); } };

// (el suelo: una luz morada con la sombra del cuerpo encima, para que la suela oscura no se pierda en el fondo)
function suelo() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const disco = (r, L) => { const d = g.createRadialGradient(128, 128, 2, 128, 128, r); for (const [k, q] of L) d.addColorStop(k, q); g.fillStyle = d; g.fillRect(0, 0, 256, 256); };
  disco(126, [[0, 'rgba(150,84,255,.62)'], [0.45, 'rgba(140,60,240,.34)'], [1, 'rgba(120,40,220,0)']]);
  g.save(); g.translate(128, 128); g.scale(1, 0.62); g.translate(-128, -128); disco(74, [[0, 'rgba(8,2,22,.6)'], [0.6, 'rgba(8,2,22,.4)'], [1, 'rgba(8,2,22,0)']]); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; return m;
}

// EL REPOSO: lo que se añade al del partido, que casi no se mueve —medio centímetro—, para que de cerca no parezca una estatua. Va encima de lo que deja
// rig.update, y se quita antes del siguiente (el mezclador de three no reescribe un hueso que no cambia: sin quitarlo, se iría sumando)
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), EJE = new THREE.Vector3();
class Reposo {
  constructor(obj) { const H = {}; obj.traverse(o => { if (o.isBone) H[o.name.replace(/^.*?mixamorig:?/, '')] ??= o; }); this.obj = obj; this.H = H; this.t = Math.random() * 4; this.k = 0; this.puestos = [];
    this.vale = ['Hips', 'Spine', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].every(n => H[n]); }
  quita() { for (const [o, q, p] of this.puestos) { o.quaternion.copy(q); if (p) o.position.copy(p); } this.puestos.length = 0; }
  // (gira un hueso en el mundo: q por delante de su giro)
  _gira(o, q) { o.parent.getWorldQuaternion(Q2); Q.copy(Q2).invert().multiply(q).multiply(Q2); o.quaternion.premultiply(Q); o.updateMatrixWorld(true); }
  _ang(o, x, y, z) { const g = this.obj.getWorldQuaternion(new THREE.Quaternion()), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); this._gira(o, g.clone().multiply(q).multiply(g.invert())); }
  // (pega: en pleno golpe no se le añade nada, que el golpe ya lleva su peso y sus pies; vuelve poco a poco)
  pon(dt, pega = false) {
    if (!this.vale) return; const H = this.H; this.t += dt; this.k = pega ? Math.max(0, this.k - dt / 0.12) : Math.min(1, this.k + dt / 1.2); if (!this.k) return; const t = this.t, k = this.k, S = (T, f = 0) => Math.sin(2 * Math.PI * (t / T + f));
    this.puestos = ['Hips', 'Spine', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].map(n => [H[n], H[n].quaternion.clone(), n === 'Hips' ? H[n].position.clone() : null]);
    this.obj.updateMatrixWorld(true);
    const pies = ['Left', 'Right'].map(l => ({ l, p: H[l + 'Foot'].getWorldPosition(new THREE.Vector3()), q: H[l + 'Foot'].getWorldQuaternion(new THREE.Quaternion()) }));
    // (el peso: la cadera va de una pierna a la otra en ocho segundos, parándose un poco en cada lado, y el tronco compensa; el aire: cada cuatro)
    const peso = Math.tanh(1.8 * S(8.4)) / Math.tanh(1.8), aire = S(3.9), h = H.Hips;
    h.getWorldPosition(V1); V2.set(0.026 * peso * k, (-0.011 + 0.0025 * aire) * k, 0.004 * S(6.3, 0.2) * k).applyQuaternion(this.obj.getWorldQuaternion(new THREE.Quaternion())); V1.add(V2); h.parent.worldToLocal(V1); h.position.copy(V1); h.updateMatrixWorld(true);
    this._ang(h, 0, 0.03 * peso * k, 0.022 * peso * k); this._ang(H.Spine, 0, -0.02 * peso * k, -0.03 * peso * k); this._ang(H.Spine2, -0.016 * aire * k, 0, 0.004 * peso * k);
    this._ang(H.Neck, 0.01 * aire * k, 0.05 * S(11, 0.1) * k, 0); this._ang(H.Head, (0.02 * S(9.5, 0.3) + 0.006 * aire) * k, (0.09 * S(11, 0.1) + 0.05 * S(6.1)) * k, 0.012 * S(8.4, 0.05) * k);
    for (const f of pies) this._pierna(H[f.l + 'UpLeg'], H[f.l + 'Leg'], H[f.l + 'Foot'], f);
  }
  // (cada pie, donde estaba: la rodilla se dobla lo justo, el muslo apunta y el pie guarda su giro)
  _pierna(A, B, C, f) {
    const a = A.getWorldPosition(new THREE.Vector3()), b = B.getWorldPosition(new THREE.Vector3()), c = C.getWorldPosition(new THREE.Vector3()), l1 = a.distanceTo(b), l2 = b.distanceTo(c), d = Math.min(a.distanceTo(f.p), (l1 + l2) * 0.9995), cs = (x) => Math.acos(Math.max(-1, Math.min(1, x)));
    const quiere = cs((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)), va = cs(V1.copy(a).sub(b).normalize().dot(V2.copy(c).sub(b).normalize()));
    EJE.crossVectors(V1, V2); if (EJE.lengthSq() < 1e-6) EJE.set(-1, 0, 0).applyQuaternion(this.obj.quaternion); EJE.normalize();
    this._gira(B, new THREE.Quaternion().setFromAxisAngle(EJE, quiere - va)); C.getWorldPosition(c);
    this._gira(A, new THREE.Quaternion().setFromUnitVectors(V1.copy(c).sub(a).normalize(), V3.copy(f.p).sub(a).normalize()));
    C.parent.getWorldQuaternion(Q2); C.quaternion.copy(Q2.invert().multiply(f.q)); C.updateMatrixWorld(true);
  }
}

export class Pelotari3D {
  /** hueco: el elemento donde va. alListo: ya se ve el que se ha pedido. alCargar: empieza a cargarse otro. alFallar: aquí no se puede. */
  constructor(hueco, { alListo = null, alCargar = null, alFallar = null } = {}) {
    this.hueco = hueco; this.alListo = alListo; this.alCargar = alCargar; this.alFallar = alFallar;
    this.vivo = true; this.cargando = false; this.D = null; this.id = null; this.fig = null;
    this.giro = -0.34; this.vel = 0; this.tocado = false; this.t = 0; this.tic = 4; this.vez = 0; this.lejos = 1; this.vaLejos = 0; this.espera = null;
    this.quieto = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const R = this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
    R.debug.checkShaderErrors = false; R.setClearColor(0, 0); R.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1;   // (el de los menús: con el pastel de la cancha, el rojo elegido salía rosa)
    const el = this.el = R.domElement; el.className = 'p3d'; el.setAttribute('aria-hidden', 'true'); el.__p3d = this;   // (__p3d: por aquí lo miran las pruebas)
    hueco.appendChild(el);
    const S = this.escena = new THREE.Scene(); this.camara = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
    const sala = this.sala = new THREE.Group(); S.add(sala);   // (lo que gira alrededor de él, con la cámara)
    S.add(new THREE.HemisphereLight('#fff6ec', '#6d5a8c', 0.9));
    const foco = new THREE.DirectionalLight('#fff3e2', 1.5); foco.position.set(1.8, 3.4, 3.6); sala.add(foco, foco.target); foco.target.position.set(0, 0.9, 0);
    const borde = new THREE.DirectionalLight('#c9a6ff', 1.2); borde.position.set(-2.6, 2.4, -2.8); sala.add(borde, borde.target); borde.target.position.set(0, 1, 0);
    sala.add(suelo());
    el.addEventListener('webglcontextlost', this._perdido = (e) => { e.preventDefault(); if (this.vivo) { this.suelta(); this.alFallar?.(); } });
    // (se gira con el dedo o con el ratón, y se queda donde se deja)
    el.addEventListener('pointerdown', this._baja = (e) => { this.tocado = true; this.agarre = { x: e.clientX, id: e.pointerId, ms: performance.now() }; this.vel = 0; try { el.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ } });
    el.addEventListener('pointermove', this._mueve = (e) => { const a = this.agarre; if (!a || a.id !== e.pointerId) return; const dx = e.clientX - a.x, ms = performance.now(), g = dx * 0.0105; a.x = e.clientX; this.giro += g; this.vel = g / Math.max(0.008, (ms - a.ms) / 1000); a.ms = ms; });
    this._sube = (e) => { const a = this.agarre; if (!a || a.id !== e.pointerId) return; if (performance.now() - a.ms > 90) this.vel = 0; this.agarre = null; };
    el.addEventListener('pointerup', this._sube); el.addEventListener('pointercancel', this._sube);
    this.ultimo = performance.now(); this._vuelta = this._vuelta.bind(this); this.raf = requestAnimationFrame(this._vuelta);
  }
  /** El pelotari de ese modelo (pelota/estiloPelotari.js, modeloDeAspecto) con esos detalles. Mientras llega, sigue el de antes */
  async pon(id, D) {
    this.D = D; if (!this.vivo) return; if (id === this.pedido) { this.detalles(D); return; }
    this.pedido = id; this.alCargar?.(); if (this.cargando) return;
    // (de uno en uno, y siempre el último que se ha tocado: tocando caras deprisa se cargaban todas a la vez. 1 ene 2027)
    this.cargando = true;
    while (this.vivo && this.pedido && this.id !== this.pedido) { const cual = this.pedido;
      try { await this._trae(cual); } catch (e) { console.warn('[tu pelotari 3D]', cual, e); if (cual === this.pedido) this.pedido = null; }
      sueltaOtros(this.id, this.pedido); }   // (solo quedan el que se ve y el que se ha pedido)
    this.cargando = false; if (this.vivo && !this.pedido) { this.alFallar?.(); return; }
    if (this.vivo) { this.detalles(this.D); this.alListo?.(this.id); }
  }
  async _trae(id) {
    const estaba = loadedMeshy(id); nitido(id); const g = await loadMeshy(id); if (!estaba) TRAIDOS.add(id);
    if (!this.vivo || id !== this.pedido) return;   // (se cerró mientras llegaba, o ya se ha pedido otro)
    const rig = new GlbRig(g, id); rig.update(0.016, 0, true, 0);
    // (sus sombreadores, antes de enseñarlo: si no, el primer dibujo para la pantalla)
    await compilarAsync(this.R, rig.obj, this.camara, this.escena); if (!this.vivo || id !== this.pedido) { rig.dispose(); return; }
    this._quita(); this.rig = rig; this.fig = rig.obj; this.id = id;
    // (el color va en los materiales del modelo, que son los mismos del partido: se apunta cómo estaban y al soltarlo se dejan igual)
    const U = new Set(); rig.obj.traverse(o => { for (const m of [].concat(o.material || [])) if (m?.userData?.camisetaU?.uMzMuneca) U.add(m.userData.camisetaU); });
    this.antes = [...U].flatMap(u => ['uMzMuneca', 'uMzZapa', 'uMzSuela'].map(k => [u[k].value, u[k].value.clone()]));
    this.reposo = this.quieto ? null : new Reposo(rig.obj); this.escena.add(rig.obj);
  }
  /** Su gesto de reposo: se aprieta los tacos y, a la siguiente, un golpe de derecha al aire */
  gesto() { const c = this.rig?.char, L = GESTOS.filter(n => c?.actions[n]); if (!L.length || c.oneShot || this.espera) return; const n = L[this.vez++ % L.length];
    if (/Full$/.test(n)) this.espera = { n, t: APARTA }; else c.playOnce(n); }
  /** Los colores, al momento, sobre el pelotari */
  detalles(D) { this.D = D; if (this.rig) ponDetalles(this.rig.char.root, D); }
  _quita() { if (!this.rig) return; this.escena.remove(this.fig); for (const [v, era] of this.antes || []) v.copy(era); this.antes = null; this.rig.dispose(); this.rig = this.fig = this.reposo = this.id = null; }
  _vuelta(ahora) {
    if (!this.vivo) return; if (!this.el.isConnected) { this.suelta(); return; } this.raf = requestAnimationFrame(this._vuelta);
    const dt = Math.max(0, Math.min(0.05, (ahora - this.ultimo) / 1000)); this.ultimo = ahora; this.t += dt;
    const w = this.hueco.clientWidth, h = this.hueco.clientHeight; if (!w || !h) return;
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.R.setSize(w, h, false); this.camara.aspect = w / h; }
    // (el giro: con su inercia al soltar; sin tocarlo, un vaivén lento para que se vea que es de bulto)
    if (!this.agarre && this.vel) { this.giro += this.vel * dt; this.vel *= Math.pow(0.02, dt); if (Math.abs(this.vel) < 0.02) this.vel = 0; }
    const giro = this.giro + (this.tocado || this.quieto ? 0 : Math.sin(this.t * 0.42) * 0.22), gira = globalThis.__giraFigura ? 0 : giro; this.sala.rotation.y = -gira;
    if (this.fig) { if (globalThis.__giraFigura) this.fig.rotation.y = giro;
      if (this.reposo) { this.reposo.quita(); if ((this.tic -= dt) <= 0) { this.tic = 9 + Math.random() * 5; this.gesto(); } }
      if (this.espera && (this.espera.t -= dt) <= 0) { const n = this.espera.n; this.espera = null; this.rig.char.playOnce(n); }
      this.rig.update(dt, 0, true, 0); const pega = /Full$/.test(this.rig.char.oneShot?.name || ''); this.reposo?.pon(dt, pega);
      // (en el golpe da un paso y abre los brazos: la cámara se aparta antes, sin tirón —un muelle sin rebote—, lo justo para que entre entero, y luego vuelve)
      const hace = pega || this.espera, quiere = hace ? Math.max(1.12, (GOLPE[0] + GOLPE[1] * Math.sin(this.giro) ** 2) / Math.max(PLANO.ancho, PLANO.alto * this.camara.aspect)) : 1, w = hace ? 9 : 4;
      this.vaLejos += (w * w * (quiere - this.lejos) - 2 * w * this.vaLejos) * dt; this.lejos += this.vaLejos * dt; }
    const tg = Math.tan(FOV * Math.PI / 360), d = this.lejos * Math.max(PLANO.alto / 2 / tg, PLANO.ancho / 2 / (tg * this.camara.aspect));
    this.camara.position.set(-Math.sin(gira) * d, PLANO.y + 0.045 * d, Math.cos(gira) * d); this.camara.lookAt(0, PLANO.y, 0); this.camara.updateProjectionMatrix();
    if (this.fig) this.R.render(this.escena, this.camara);
  }
  /** Al cerrar: fuera todo, menos el modelo elegido, que es el del próximo partido */
  suelta() {
    if (!this.vivo) return; this.vivo = false; cancelAnimationFrame(this.raf); this._quita();
    sueltaOtros(this.pedido);
    this.escena.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
    const el = this.el; el.removeEventListener('webglcontextlost', this._perdido); el.removeEventListener('pointerdown', this._baja); el.removeEventListener('pointermove', this._mueve); el.removeEventListener('pointerup', this._sube); el.removeEventListener('pointercancel', this._sube);
    el.remove(); try { this.R.dispose(); this.R.forceContextLoss(); } catch (e) { /* ya perdido */ } el.width = el.height = 1;
  }
}
