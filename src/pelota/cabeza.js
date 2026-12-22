// LA CABEZA DEL RIVAL (el autor, 30 nov 2026: «al rival también hay que aplicarle una lógica, que él pueda ser más
// autónomo en pensamiento de juego»). Antes el rival elegía cada golpe mirando solo la jugada de ese momento (dónde estás
// tú, dónde está él) y unas ganas fijas por golpe: no aprendía nada de ti en todo el partido. Ahora, como un pelotari de
// verdad, va leyendo cómo juegas y cambia su plan:
//  · hacia dónde sacas tú, para restarte colocado (si sacas siempre a la derecha, se va despegando de la pared);
//  · adónde mandas la pelota en el peloteo y dónde te quedas tú, para esperarte en su sitio (si juegas corto, adelantado;
//    si juegas largo, atrás) y para buscarte donde no estás;
//  · si repites la dejada, la ve venir: te espera cada vez más adelante y sale antes a por ella (corto; y si entonces la
//    mandas larga, le pillas);
//  · con qué golpes suyos te gana tantos (los repite) y con cuáles le castigas (los deja);
//  · con qué saque suyo te cuesta restar, para sacarte ahí;
//  · el marcador: por detrás o con el partido en contra arriesga más; muy por delante, juega seguro;
//  · y si le haces varios tantos seguidos, cambia de plan (y, si puede, pide un descanso para cortarte la racha).
// Lo que aprende pesa según lo listo que es (smart, el del nivel): el de iniciación apenas se fija; el experto te lee
// enseguida. Y nunca del todo: lo que ve, lo cree poco a poco (conf). Lógica pura, sin gráficos (se lleva tal cual a otro
// motor). game.js le cuenta lo que pasa (tuSaque, tuGolpe, suGolpe, tanto) y le pregunta (peso, riesgo, resto, espera,
// saque); lo que ha leído y merece aviso sale en lecturas() (el botillero te lo dice: match.js).
export const FAMILIAS = ['normal', 'largo', 'dejada', 'cortada', 'dosparedes', 'pared', 'ancho', 'gancho'];
const ARRIESGA = new Set(['dejada', 'cortada', 'dosparedes', 'gancho']);
const ZONAS = ['pared', 'medio', 'ancho'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** La familia de un golpe por su nombre real (game.js, nombreReal: normal, pared, ancho, largo, dejada, cortada…) */
export const familia = (k) => FAMILIAS.includes(k) ? k : k === 'rebote' ? 'largo' : /^dp|dosparedes/.test(k || '') ? 'dosparedes' : 'normal';
/** La zona de un saque por dónde bota a lo ancho (x, de la pared izquierda, −5, a la raya del ancho, +5) */
export const zonaSaque = (x) => x < -2.4 ? 'pared' : x > 2.5 ? 'ancho' : 'medio';

export class Cabeza {
  constructor(smart = 0.6, rnd = Math.random) {
    this.smart = smart; this.rnd = rnd;
    this.saques = { n: 0, x: 0, zona: { pared: 0, medio: 0, ancho: 0 } };   // (tus saques: dónde botan a lo ancho, media que olvida)
    this.tiros = { n: 0, x: 0, z: 0 };                                    // (tus golpes del peloteo: dónde botan)
    this.corto = 0;                                                       // (cuánto repites la dejada: de 0, nunca, a 1, siempre; olvida en unos golpes)
    this.lado = 0;                                                        // (cuánto repites el mismo lado: de −1, siempre a la pared, a 1, siempre al ancho; olvida en unos golpes)
    this.sitio = { n: 0, x: 0, z: 0 };                                    // (dónde estás tú cuando él golpea)
    this.fam = Object.fromEntries(FAMILIAS.map(k => [k, { u: 0, g: 0, c: 0 }]));   // (sus golpes: usados, tantos que le dan, tantos que le cuestan)
    this.tuyos = Object.fromEntries(FAMILIAS.map(k => [k, 0]));           // (tus tantos ganados, por golpe)
    this.resto = Object.fromEntries(ZONAS.map(z => [z, { n: 0, f: 0 }])); // (tus restos a sus saques, por zona: intentos y fallos)
    this.ultimo = null; this.saqueZona = null; this.racha = 0; this.plan = null; this.planN = 0; this.dichas = new Set(); this.nuevas = [];
  }
  /** Lo que se fía de algo visto n veces: más deprisa cuanto más listo */
  conf(n) { return n / (n + 8 - this.smart * 5); }
  // ---------------------------------------------------------------- lo que ve
  /** Tu saque: dónde bota a lo ancho */
  tuSaque(x) { if (!Number.isFinite(x)) return; const S = this.saques, a = S.n < 3 ? 1 / (S.n + 1) : 0.3; S.x += (x - S.x) * a; S.n++; S.zona[zonaSaque(x)]++; }
  /** Tu golpe en el peloteo: dónde bota (x a lo ancho, z de largo) */
  tuGolpe(x, z) { if (this.saqueZona) { this.resto[this.saqueZona].n++; this.saqueZona = null; }   // (le has restado el saque)
    if (!Number.isFinite(x) || !Number.isFinite(z)) return; this.corto += ((z < 7 ? 1 : 0) - this.corto) * 0.28; this.lado += ((x > 2.2 ? 1 : x < -2.2 ? -1 : 0) - this.lado) * 0.25; const T = this.tiros, a = T.n < 4 ? 1 / (T.n + 1) : 0.18; T.x += (x - T.x) * a; T.z += (z - T.z) * a; T.n++; }
  /** Él golpea: con qué, y dónde estás tú en ese momento; si es su saque, su zona */
  suGolpe(fam, tu, saque = false, x = 0) {
    if (saque) { this.saqueZona = zonaSaque(x); return; }
    this.fam[fam].u++; this.ultimo = fam;
    if (tu) { const P = this.sitio, a = P.n < 4 ? 1 / (P.n + 1) : 0.2; P.x += (tu.x - P.x) * a; P.z += (tu.z - P.z) * a; P.n++; }
  }
  /** Se acaba un tanto. gana: 'rival' | 'you'; R: el peloteo (game.js: serve, hits, striker, real, kind); bote: si fue a
   *  dos botes (lo hizo el que golpeó) */
  tanto(gana, R, bote, marcador) {
    if (!R) return;
    // (el saque suyo: si no se lo has restado, te cuesta esa zona)
    if (this.saqueZona && gana === 'rival') { const Z = this.resto[this.saqueZona]; Z.n++; Z.f++; }   // (no se lo has restado; si gana el que resta, fue falta suya: no cuenta)
    if (gana === 'rival') { if (this.ultimo && !R.serve) this.fam[this.ultimo].g++; this.racha = 0; }
    else {
      this.racha++;
      // (si le haces el tanto justo después de un golpe suyo, ese golpe le ha salido caro)
      if (this.ultimo && !R.serve) this.fam[this.ultimo].c++;
      if (bote && R.striker === 'you') this.tuyos[familia(R.real || R.kind)]++;
      // (tres seguidos: cambia de plan. Un golpe que le esté saliendo bien y que no le castigues, a por él unos tantos)
      if (this.racha >= 3 && this.racha % 3 === 0 && this.smart > 0.3) {
        const cand = FAMILIAS.filter(k => k !== 'normal' && k !== this.plan).map(k => { const f = this.fam[k]; return [k, (f.g + 1) / (f.u + 2) - f.c / (f.u + 2) * 0.6 + this.rnd() * 0.25]; }).sort((a, b) => b[1] - a[1]);
        this.plan = cand[0][0]; this.planN = 4; this.avisa('plan', this.plan);
      }
    }
    if (this.planN > 0 && --this.planN === 0) this.plan = null;
    this.mira(marcador);
    this.ultimo = null; this.saqueZona = null;
  }
  // ---------------------------------------------------------------- lo que decide
  /** Cuánto más (o menos) quiere un golpe suyo, por lo que le ha dado en este partido y por su plan */
  peso(fam) {
    const F = this.fam, f = F[fam]; if (!f) return 1;
    let U = 0, G = 0; for (const k of FAMILIAS) { U += F[k].u; G += F[k].g; }
    const base = (G + 1) / (U + 2), bien = (f.g + 1) / (f.u + 2), caro = f.c / (f.u + 2), k = this.conf(f.u) * this.smart;
    return clamp(1 + k * ((bien - base) * 2.6 - caro * 1.1), 0.5, 1.9) * (this.plan === fam ? 1 + 0.9 * this.smart : 1);
  }
  /** Lo que arriesga por el marcador: por detrás, y más con el partido en contra, más; muy por delante, menos. fam: el golpe
   *  (los arriesgados lo notan entero; pelotear, al revés) */
  riesgo(fam, sc, target) {
    const dif = sc.rival - sc.you, contra = sc.you >= target - 1, suyo = sc.rival >= target - 1;
    let r = 1 + (dif <= -3 ? 0.22 : dif < 0 ? 0.08 : dif >= 4 ? -0.2 : 0) + (contra ? 0.18 : 0) - (suyo && !contra ? 0.1 : 0);
    r = 1 + (r - 1) * (0.4 + this.smart * 0.6);
    return ARRIESGA.has(fam) ? r : fam === 'normal' ? 2 - r : 1;
  }
  /** Al restar: cuánto se corre a lo ancho hacia donde sueles sacar (metros; + hacia la raya del ancho) */
  restoX() { const S = this.saques; return clamp((S.x - 0.8) * 0.45 * this.conf(S.n) * this.smart, -0.8, 1.6); }
  /** Esperando tu golpe: hacia dónde se corre (dx a lo ancho, dz hacia el frontis −, hacia atrás +) por lo que sueles hacer */
  espera() {
    const T = this.tiros, c = this.conf(T.n) * this.smart; if (!T.n) return { dx: 0, dz: 0, d: 0 }; const D = this.leeCorto();
    // (juegas corto, con dejadas: te espera adelantado; juegas largo, al rebote: más atrás)
    // (y si la mandas siempre al mismo lado —el gancho a la raya, una y otra vez—, te espera allí: hasta 2,4 m más; si entonces cambias de lado, le pillas)
    const L = this.leeLado();
    return { dx: clamp(T.x * 0.3 * c, -1.4, 1.4) + 2.4 * L, dz: clamp((T.z - 19) * 0.32 * c, -2.6, 1.8) - 6.5 * D, d: D };
  }
  /** Cuánto se espera otra dejada (de 0 a 1), por lo que las repites. Con una suelta, nada; con dos o tres seguidas, sí. (22 dic 2026: con un jugador
   *  que solo hacía dejadas —tools/pelota-repite.mjs—, ganaba el 95 % de los tantos en Normal y el 81 % en Experto: no se enteraba nunca, seguía
   *  esperando a 18 m, se fundía corriendo y ya no llegaba a ninguna) */
  leeCorto() { return clamp((this.corto - 0.28) / 0.4, 0, 1) * (0.62 + 0.38 * this.smart); }
  /** Cuánto se espera otra al mismo lado (de −1, a la pared, a 1, al ancho): con una suelta, nada; con tres o cuatro seguidas, sí */
  leeLado() { return Math.sign(this.lado) * clamp((Math.abs(this.lado) - 0.4) / 0.4, 0, 1) * (0.35 + 0.65 * this.smart); }
  /** Con qué saque te saca: las ganas de cada zona (pared, medio, ancho), más donde te cuesta restar */
  saque() {
    const W = { pared: 0.3, medio: 0.55, ancho: 0.15 }; let N = 0, Fa = 0; for (const z of ZONAS) { N += this.resto[z].n; Fa += this.resto[z].f; }
    const media = (Fa + 0.5) / (N + 2); for (const z of ZONAS) { const R = this.resto[z], k = this.conf(R.n) * this.smart; W[z] *= clamp(1 + k * ((R.f + 0.5) / (R.n + 2) - media) * 4, 0.4, 2.6); }
    return W;
  }
  /** ¿Te busca donde no estás? Dónde te quedas tú cuando él golpea: z (largo) y x (a lo ancho) */
  dondeEstas() { return this.sitio.n >= 3 ? { x: this.sitio.x, z: this.sitio.z, c: this.conf(this.sitio.n) * this.smart } : null; }
  // ---------------------------------------------------------------- lo que merece aviso
  avisa(que, dato) { const k = que + ':' + dato; if (this.dichas.has(k)) return; this.dichas.add(k); this.nuevas.push({ que, dato }); }
  mira() {
    // (repites la dejada: ya la espera delante)
    if (this.leeCorto() > 0.45) this.avisa('corto', 'dejada');
    // (tu saque: si casi siempre va al mismo lado, ya te lo lee)
    const S = this.saques; if (S.n >= 4 && this.smart >= 0.3) for (const z of ['ancho', 'pared']) if (S.zona[z] / S.n >= 0.6 && this.conf(S.n) * this.smart > 0.25) this.avisa('saque', z);
    // (un golpe suyo que te está haciendo daño)
    for (const k of FAMILIAS) { if (k === 'normal') continue; const f = this.fam[k]; if (f.u >= 3 && f.g >= 2 && (f.g + 1) / (f.u + 2) >= 0.5 && this.peso(k) > 1.25) this.avisa('busca', k); }
  }
  /** Lo nuevo que ha leído desde la última vez (y se olvida de ello): [{ que: 'saque'|'busca'|'plan'|'corto', dato }] */
  lecturas() { const n = this.nuevas; this.nuevas = []; return n; }
}
