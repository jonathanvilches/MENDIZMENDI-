// La chapa del sorteo del saque, en 3D, dentro del frontón (match.js tossChapa): una chapa de un palmo con una cara azul y
// otra colorada, el canto dorado y estriado y, en cada cara, la pelota y su color en castellano y en euskera. Mientras se
// espera, gira de canto en la mano del juez enseñando las dos caras; al lanzarla sube dando vueltas, cae al suelo de la
// cancha, rebota un poco y se asienta con la cara que saca hacia arriba. La cámara la sigue de cerca (camara()).
// Todo en coordenadas de la cancha (el grupo del frontón): x a lo ancho, y arriba, z del frontis hacia el rebote.

// (LA CHAPA, DE SU TAMAÑO: un palmo, 10 cm. El autor, 15 dic 2026: «cuando sacan o tiran la chapa, no tira la chapa que vemos en primer plano,
// tira una pequeña chapa, pero nosotros vemos en primer plano la grande». Era de 34 cm, para que se leyera desde lejos: en la mano del juez
// parecía un escudo y, echada, desde la cámara del sorteo se veía pequeña; ya en el suelo, de cerca, otra vez enorme. Ahora es una sola, de
// su tamaño, y la cámara se le acerca —camara()— lo que haga falta para verla bien en la mano, en el aire y en el suelo)
import { bolaLienzo } from './bola.js';
const R = 0.05, H = 0.008;
// (lo que tarda cada plano de la cámara en soltar lo que traía del anterior, en segundos: camara())
const ENLACE = { aire: 0.9, suelo: 0.35 };
// (el hueco que deja el cartel del sorteo —comienzo.css, «el sorteo»—. De pie, encima de las cartas, para la jueza sola: a qué altura de la pantalla está su centro y qué parte de ella ocupa; y de la
// jueza, de la coronilla a la mano con la chapa, en metros. Tumbado, entre las dos cartas y debajo del título, para los tres —la jueza y, a cada lado, el pelotari de esa carta—: lo que hay del centro
// de la pantalla a la carta, en partes del ancho, y a qué altura quedan las cabezas; y de ellos, lo alto que son y lo que asoma el de al lado por fuera de su sitio, en metros)
const HUECO = { tumbado: { centro: 0.56, alto: 0.6 }, pie: { centro: 0.36, alto: 0.37 }, medio: (a) => a > 1.9 ? 0.2 : 0.245, cabeza: (a) => 0.5 - 0.1665 * a + 46 * Math.min(a / 844, 1 / 390) }, JUEZ = { arriba: 1.84, alto: 0.86 }, AL_LADO = 0.3;
// (mover lo que se mira a otra altura de la pantalla, sin mover la cámara: k, en altos de pantalla a un metro)
const sube = ([p, l], k) => { const d = l.map((v, i) => v - p[i]), D = Math.hypot(...d), n = d.map(v => v / D), a = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]], A = Math.hypot(...a) || 1; return [p, l.map((v, i) => v + a[i] / A * k * D)]; };

// una cara: el color con su brillo, dos aros, la pelota en medio y el nombre del color arriba (castellano) y abajo (euskera)
function cara(T, col, es, eu) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const [claro, medio, oscuro] = col === 'azul' ? ['#a9c6ff', '#2f74ff', '#0b1f66'] : ['#ffb3bd', '#ee2b48', '#5c0716'];   // (el azul y el colorado de las cartas del sorteo, ui/sport.css; 23 dic 2026: «Falta poner rojo y azul»)
  // (la cara de abajo del cilindro tiene el «arriba» al revés que la de arriba: dibujada girada, las dos se leen derechas)
  if (col !== 'azul') { g.translate(S, S); g.rotate(Math.PI); }
  const fondo = g.createRadialGradient(S * 0.36, S * 0.3, S * 0.05, S / 2, S / 2, S * 0.52);
  fondo.addColorStop(0, claro); fondo.addColorStop(0.5, medio); fondo.addColorStop(1, oscuro);
  g.fillStyle = fondo; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.fill();
  // (los aros: uno dorado al borde y otro fino, claro, por dentro)
  g.lineWidth = 22; g.strokeStyle = '#f2c94c'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 12, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 52, 0, Math.PI * 2); g.stroke();
  bolaLienzo(g, S / 2, S / 2, S * 0.16);   // (la pelota del juego, la misma que se saca: bola.js)
  // (el nombre del color en arco: arriba de izquierda a derecha y abajo al revés, para leerse los dos derechos)
  const arco = (txt, rad, arriba) => {
    g.save(); g.translate(S / 2, S / 2); g.fillStyle = '#ffffff'; g.font = '900 54px "MZ Display", "Lilita One", Nunito, Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 6;
    const letras = [...txt.toUpperCase()], paso = 0.15, a0 = -((letras.length - 1) * paso) / 2;
    letras.forEach((ch, i) => { g.save(); const a = a0 + i * paso; if (arriba) { g.rotate(a); g.translate(0, -rad); } else { g.rotate(-a); g.translate(0, rad); } g.fillText(ch, 0, 0); g.restore(); });
    g.restore();
  };
  arco(es, S * 0.335, true); arco(eu, S * 0.335, false);
  // (unas estrellitas a los lados, entre los dos nombres)
  g.fillStyle = '#f2c94c'; for (const x of [S * 0.16, S * 0.84]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 22; g.lineTo(x + Math.cos(a) * r, S / 2 + Math.sin(a) * r); } g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// el canto: dorado, con sus estrías
function canto(T) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 16; const g = c.getContext('2d');
  for (let x = 0; x < 256; x += 4) { g.fillStyle = (x / 4) % 2 ? '#c9952e' : '#f6d469'; g.fillRect(x, 0, 4, 16); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.repeat.x = 6; return t;
}

export class Chapa3D {
  /** T: three; padre: el grupo del frontón; x, z: dónde la echa el juez; txt: { azul: [es, eu], rojo: [es, eu] } */
  constructor(T, padre, x, z, txt) {
    this.T = T; this.x = x; this.z = z; this.padre = padre;
    const tAz = cara(T, 'azul', ...txt.azul), tRo = cara(T, 'rojo', ...txt.rojo), tCa = canto(T);
    // (algo de luz propia: sin un entorno que reflejar, el metal salía casi negro)
    const M = (map, metal) => new T.MeshStandardMaterial({ map, metalness: metal, roughness: 0.35, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.28 });
    this.mats = [M(tCa, 0.75), M(tAz, 0.3), M(tRo, 0.3)]; this.texs = [tAz, tRo, tCa];
    const geo = new T.CylinderGeometry(R, R, H, 64, 1);
    this.mesh = new T.Mesh(geo, this.mats); this.mesh.name = 'chapa-sorteo'; this.mesh.castShadow = true;
    this.sombra = new T.Mesh(new T.CircleGeometry(R * 1.05, 32), new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2; this.sombra.position.set(x, 0.004, z);
    this.grupo = new T.Group(); this.grupo.add(this.mesh, this.sombra); padre.add(this.grupo);
    this.estado = 'espera'; this.t = 0; this.y0 = 1.35; this.giroY = 0;
    this.desde([0.73, 0.68]);
    this.update(0);
  }
  /** Desde dónde la mira la cámara —[x, z], de largo 1—: en la mano, en el aire y en el suelo; y en el suelo se asienta con el texto derecho para ella. fila, la de la salida (match.js): { x, z: la jueza de la chapa, sep: a cuánto tiene a los de al lado } */
  desde(d, fila = null) { this.d = d; this.fila = fila; this.giroLee = Math.atan2(d[0], d[1]) + Math.PI / 2; }
  /** La lanza: win, 'azul' o 'rojo' (la cara que queda arriba). Se cumple al quedarse quieta en el suelo; alSuelo, al tocarlo. */
  lanza(win, alSuelo) {
    this.win = win; this.estado = 'aire'; this.t = 0; this.alSuelo = alSuelo; this.tumbada = !!this.nMano;   // (de la palma, ya tumbada: sale así, sin ponerse de canto)
    this.vueltas = 6 + Math.floor(Math.random() * 2); this.giro0 = this.giroY;
    const P = Math.PI * 2; this.giroFin = this.giro0 + (((this.giroLee - this.giro0) % P) + P) % P;
    return new Promise(res => { this.listo = res; });
  }
  update(dt) {
    const m = this.mesh, T_AIRE = 1.5, TOPE = 2.5, SUELO = H / 2 + 0.006;
    this.t += dt;
    if (this.estado === 'espera') {
      // (de canto en la mano del juez, girando despacio: se ven las dos caras, con el texto derecho. Con el juez en la cancha
      // —enMano, la salida del partido de match.js—, como lo haría una persona: la enseña de una cara a la cámara, gira la muñeca
      // y la enseña de la otra, sin prisa, y quieta en su mano —quieta— mientras saluda; nada de girar sola ni de flotar)
      if (this.enMano) {
        const c = (this.t * 0.42) % 2, s = (a) => { const k = Math.min(1, Math.max(0, a)); return k * k * (3 - 2 * k); };
        if (!this.quieta && !this.nMano) this.giroY = this.giroLee + Math.PI * (c < 1 ? s((c - 0.55) / 0.45) : 1 - s((c - 1.55) / 0.45));
        else this.giroY = this.giroLee;
        m.position.set(this.x, this.y0, this.z);
      } else { this.giroY += dt * 1.6; m.position.set(this.x, this.y0 + Math.sin(this.t * 2.2) * 0.03, this.z); }
      // (TUMBADA EN LA PALMA —nMano, hacia donde mira la palma de la jueza; match.js—: antes iba de canto y se le metía entre los dedos. El
      // autor, 16 dic 2026: «la jueza, la chapa le atraviesa la mano». Con el texto derecho para la cámara del sorteo, que la mira desde arriba)
      if (this.enMano && this.nMano) { this._q ||= new this.T.Quaternion(); this._q2 ||= new this.T.Quaternion(); this._up ||= new this.T.Vector3(0, 1, 0);
        m.quaternion.copy(this._q.setFromUnitVectors(this._up, this.nMano)).multiply(this._q2.setFromAxisAngle(this._up, this.giroY)); }
      else m.rotation.set(0, this.giroY, Math.PI / 2, 'YXZ');
    } else if (this.estado === 'aire') {
      // (sube y baja en parábola: del 1,35 de la mano al suelo, con el punto más alto en TOPE; da sus vueltas y frena al
      // final, para caer tumbada con la cara que toca hacia arriba y el texto derecho para la cámara)
      const k = Math.min(1, this.t / T_AIRE), sube = 0.42, y = k < sube ? this.y0 + (TOPE - this.y0) * (1 - (1 - k / sube) ** 2) : TOPE - (TOPE - SUELO) * ((k - sube) / (1 - sube)) ** 2;
      const fin = this.win === 'azul' ? 0 : Math.PI, gira = 1 - (1 - k) ** 3;
      m.position.set(this.x, y, this.z);
      m.rotation.set((Math.PI * 2 * this.vueltas + fin) * gira, this.giro0 + (this.giroFin - this.giro0) * gira, this.tumbada ? 0 : Math.PI / 2 * (1 - gira), 'YXZ');
      if (k >= 1) { this.estado = 'suelo'; this.t = 0; this.alSuelo?.(); }
    } else if (this.estado === 'suelo' || this.estado === 'quieta') {
      // (rebota un poco y se asienta bailando sobre su canto, cada vez menos)
      const s = this.t, bote = s < 0.28 ? Math.sin(s / 0.28 * Math.PI) * 0.035 : 0, baile = Math.exp(-s * 4.5) * 0.22;
      const fin = this.win === 'azul' ? 0 : Math.PI;
      m.position.set(this.x, SUELO + bote, this.z); m.rotation.set(fin + Math.sin(s * 22) * baile, this.giroFin, Math.cos(s * 22) * baile, 'YXZ');
      if (this.estado === 'suelo' && s > 0.9) { this.estado = 'quieta'; this.listo?.(); }
    }
    // (su sombra en el suelo: más pequeña y clara cuanto más alta va)
    const alto = Math.max(0, m.position.y - SUELO), f = 1 / (1 + alto * 0.9);
    this.sombra.scale.setScalar(f); this.sombra.material.opacity = 0.38 * f;
  }
  /** La cámara: [posición, mira], en coordenadas de la cancha. Cerca de la chapa, desde la contracancha, con la pared
   *  izquierda detrás; en el aire la sigue; en el suelo baja a verla de arriba, con la cara que ha salido */
  // (con la chapa de su tamaño, más cerca que antes: en la mano, a un metro, que se vean la chapa y el pecho y el brazo del juez; en el aire,
  // a un metro, subiendo y bajando con ella; y en el suelo, baja hasta medio metro de ella, mirándola desde arriba con la cara que ha salido)
  // (UN PLANO ENLAZA CON EL SIGUIENTE —25 dic 2026; el autor: «La jueza cuando tira la ficha parpadea»—. Cada estado tenía su plano y, al pasar de uno a
  // otro, la cámara cambiaba de sitio en una sola imagen: 35-40 cm al soltar la ficha —del plano «en la mano» al plano «en el aire»— y 5 cm al tocar el
  // suelo; a un metro de la jueza, eso es un bote de toda la figura en pantalla. Ahora cada plano empieza donde acabó el anterior —lo que la cámara tenía
  // de más respecto a la ficha se va soltando poco a poco, ENLACE—, y solo hay un sitio que lo decide: este. Lo vigila tools/prueba-fijos.mjs, F11;
  // __camFichaCorta: como antes)
  // (Y ENCUADRADA EN EL SITIO QUE DEJA EL CARTEL —30 dic 2026: la jueza salía sin cabeza, con el título encima, y con el móvil de pie la mano quedaba
  // detrás de las cartas—. `lente`, la cámara que la dibuja: su apertura y su forma dicen a qué distancia cabe la jueza de la cabeza a la chapa, y a qué
  // altura de la pantalla está el hueco: entre las dos cartas, o encima de ellas con el móvil de pie: HUECO)
  camara(lente) {
    const p = this.mesh.position, x = this.x, z = this.z, est = this.estado === 'quieta' ? 'suelo' : this.estado, [dx, dz] = this.d;
    let r;
    // (en la mano. Con la fila de la salida —fila, match.js— y la pantalla tumbada, de frente y a la distancia en que caben los tres: antes, de lado, y el colorado salía detrás de la carta azul y el
    // azul, junto a la colorada; el autor, 31 dic 2026: «está mal alineado». De pie, o sin la fila, la jueza sola —o la chapa—, de cerca)
    const a = lente?.aspect, pie = a < 1, tg = lente ? Math.tan(lente.fov * Math.PI / 360) : 0, F = this.fila, tres = est === 'espera' && lente && F && !pie, H = pie ? HUECO.pie : HUECO.tumbado;
    if (est === 'espera') {
      const cx = F ? F.x : x, cz = F ? F.z : z, alto = tres ? (F.sep + AL_LADO) / (HUECO.medio(a) * a) : JUEZ.alto / H.alto, d = lente ? alto / (2 * tg) : 0.85;
      const y = tres ? JUEZ.arriba + (HUECO.cabeza(a) - 0.5) * alto : lente ? JUEZ.arriba - JUEZ.alto / 2 : p.y - 0.02; r = [[cx + dx * d, y + d * (tres ? 0.08 : 0.12), cz + dz * d], [cx, y, cz]];
    }
    // (y en el aire y en el suelo, por el mismo lado, acercándose: así, de las figuras, solo la jueza queda detrás de la chapa. De lado, asomaban por abajo las cabezas de todos, cortadas)
    else if (est === 'aire') { const k = Math.min(1, this.t / 1.5), c = 1.1 - k * 0.14; r = [[x + dx * c, Math.max(0.5, p.y + 0.12 - k * 0.1), z + dz * c], [x, p.y, z]]; }
    else { const s = Math.min(1, this.t / 0.8), e = 1 - (1 - s) ** 3, c = 0.955 - e * 0.658; r = [[x + dx * c, 0.55 - e * 0.23, z + dz * c], [x, 0.01 + (1 - e) * 0.05, z]]; }   // (en el suelo, se acerca y la mira desde arriba)
    if (lente && !tres) r = sube(r, (H.centro - 0.5) * 2 * tg);
    const C = [x, p.y, z], de = (q) => q.map(v => v.map((c, j) => c - C[j]));
    if (est !== this._camEst) { const U = this._camEst && !globalThis.__camFichaCorta ? this._camUlt : null, N = de(r); this._camDe = U ? U.map((v, i) => v.map((c, j) => c - N[i][j])) : null; this._camEst = est; }
    if (this._camDe) { const u = Math.min(1, this.t / (ENLACE[est] || 0.4));
      if (u >= 1) this._camDe = null; else { const e = 1 - u * u * (3 - 2 * u), D = this._camDe; r = r.map((v, i) => v.map((c, j) => c + D[i][j] * e)); } }
    this._camUlt = de(r);
    return r;
  }
  dispose() {
    this.padre.remove(this.grupo); this.mesh.geometry.dispose(); this.sombra.geometry.dispose(); this.sombra.material.dispose();
    for (const m of this.mats) m.dispose(); for (const t of this.texs) t.dispose();
  }
}
