// LA LÍNEA ENTRE DOS AMIGOS (28 dic 2026; el autor: «me gustaría que también se pudiera jugar online», «prueba lo del partido online contra un amigo»): dos juegos, cada uno en su
// casa, unidos como el ordenador y el móvil de mando (mando/union.js). Sin cuenta, sin servidor nuestro y sin coste. Si no consiguen hablar directamente (alguna red de empresa,
// algunos operadores), lo que se dicen va por el mismo saludo, más despacio: se juega, con más retraso.
//  · QUIÉN PUEDE ENTRAR (29 dic 2026; el autor: «quiero que sea la máxima seguridad posible»): el que abre el enlace, que lleva un secreto de 128 bits, o el que escribe el código, de
//    diez letras. Los dos nacen al abrir la sala y se tiran al cerrarla. En cuanto entra el amigo, el código deja de valer: para volver tiene el secreto. Si se va
//    antes de empezar, sale otro.
//  · LA SALA ES DE DOS: con el amigo dentro no entra nadie más. A él se le conoce por un nombre al azar que solo saben los dos.
//  · Dos caminos: el seguro (quién es cada uno, empezar, parar) y el rápido (la foto del partido, lo que se pulsa: si se pierde uno, lo suyo va en el siguiente, espejo.js).
//  · Si se corta —se va el wifi, se bloquea el móvil—, el invitado vuelve a llamar solo y el partido sigue donde estaba (partidoOnline.js).
import { nuevoCodigo, nuevoSecreto, salaDeCodigo, salaDeSecreto, SECRETO } from '../mando/cifra.js';
import { llama, Puerta } from '../mando/union.js';
const VUELTAS = 600000;   // (el código es más corto que el secreto: probarlos todos cuesta esto cada vez, cifra.js)
const RELEVO_MS = 80;   // (por el saludo, como mucho una foto cada tanto: los servidores públicos no son para más)
const DIRECTA = 4000, NADIE = 9000, OTRA_VEZ = 14000;   // (lo que se espera a hablar directamente; a decir que no hay nadie, y a volver a llamar desde el principio)

/**
 * sede: el que invita (true) o el invitado, que llega con el secreto del enlace o con el código escrito. alHablar(m): lo que llega; alCambiar(estado): 'saludo' (llegando a los servidores),
 * 'espera' (falta el otro), 'ok' (los dos dentro), 'caido' (se ha cortado; se vuelve solo), 'mal' (sin red, sigue intentándolo), 'nohay' (en esa sala no contesta nadie), 'llena' (ya son
 * dos) y 'adios' (el otro se ha ido).
 */
export class Linea {
  constructor({ sede, code = '', secreto = '', alHablar, alCambiar }) {
    this.sede = !!sede; this.code = sede ? '' : code; this.secreto = sede ? nuevoSecreto() : secreto; this.alHablar = alHablar; this.alCambiar = alCambiar;
    this.estado = ''; this.u = null; this.enlace = this.mano = null; this.yo = nuevoSecreto(); this.otro = ''; this.viva = true; this.tuvo = false; this.partido = false; this.vez = 0;
    this.lat = 0.03; this.paciencia = 8000; this.oido = this.ultLate = performance.now(); this.ultRel = 0; this.latido = setInterval(() => this.late(), 1000);
  }
  pon(e) { if (this.estado === e) return; this.estado = e; try { this.alCambiar(e); } catch (er) { console.warn('[amigo]', er); } }
  async abre() {
    this.pon('saludo'); if (!this.sede) { this.llama(); return; }
    // (la del enlace se queda abierta, para que el amigo pueda volver; la del código, hasta que entre)
    const sala = await salaDeSecreto(this.secreto); if (!this.viva) return;
    this.enlace = new Puerta({ sala, alEstado: (e) => this.vias(e), entra: ({ datos }) => this.entra(datos.yo) }); await this.ponCodigo();
  }
  /** Un código recién hecho, con su puerta */
  async ponCodigo() {
    const code = nuevoCodigo(10), sala = await salaDeCodigo(code, VUELTAS); if (!this.viva || this.mano) return;
    this.mano = new Puerta({ sala, entra: ({ datos }) => this.entra(datos.yo) }); this.code = code; this.alCambiar(this.estado);
  }
  quitaCodigo() { this.mano?.cierra(); this.mano = null; this.code = ''; }
  /** ¿Contesta algún servidor de los que presentan? */
  vias(e) { if (['ok', 'nohay', 'caido', 'adios', 'llena'].includes(this.estado)) return; const v = Object.values(e); if (v.includes('ok')) this.pon('espera'); else if (v.length && v.every(x => x === 'mal')) this.pon('mal'); }
  // ---------- el que invita
  /** ¿Hay sitio para quien dice ser ese? El de antes, siempre; otro, solo si no hay nadie dentro ni un partido empezado */
  cabe(quien) { return !this.otro || quien === this.otro || (this.estado !== 'ok' && !(this.tuvo && this.partido)); }
  entra(quien) {
    if (!SECRETO.test(quien || '')) return ''; if (!this.cabe(quien)) return 'llena';
    return { ...this.cosas(), alNacer: (u) => { if (!this.cabe(quien)) { u.di({ t: 'llena' }); setTimeout(() => u.cierra(), 400); return; } this.otro = quien; this.dentro(u); u.di({ t: 'sala', s: this.secreto }); } };
  }
  // ---------- el invitado
  async llama() {
    const v = ++this.vez; this.deja(); const sala = await (this.secreto ? salaDeSecreto(this.secreto) : salaDeCodigo(this.code, VUELTAS)); if (v !== this.vez || !this.viva) return;
    clearTimeout(this.aviso); this.aviso = setTimeout(() => { if (v === this.vez && !this.tuvo && this.estado !== 'mal') this.pon('nohay'); }, NADIE);
    this.llamada = llama({ sala, datos: { yo: this.yo }, ...this.cosas(), espera: OTRA_VEZ, alEstado: (e) => { if (v === this.vez) this.vias(e); }, alNacer: (u) => { u.di({ t: 'aqui' }); this.dentro(u); }, alNo: () => { if (v === this.vez) this.acaba('llena'); } });
  }
  deja() { const u = this.llamada; this.llamada = null; if (u && u !== this.u) u.cierra(); }
  // ---------- los dos
  /** (una red que tropieza vuelve sola: no se corta por eso, sino cuando el otro lleva callado más de la cuenta, en late()) */
  cosas() { return { directa: DIRECTA, calla: Infinity, aguanta: true, alOir: (m, relevo, u) => { if (u === this.u) this.llega(m); }, alMorir: (u) => this.muere(u) }; }
  dentro(u) { const v = this.u; this.u = u; this.oido = performance.now(); this.tuvo = true; clearTimeout(this.aviso); if (v && v !== u) v.cierra(); this.pon('ok'); }
  muere(u) {
    if (!this.viva || (this.u && u !== this.u)) return; const estaba = u === this.u; this.u = null; if (this.estado === 'adios') return; if (this.tuvo) this.pon('caido');
    if (this.sede && !this.partido && !this.mano) this.ponCodigo();   // (se ha ido antes de empezar: que pueda volver a escribirlo)
    if (!this.sede) { const v = this.vez; clearTimeout(this.otra); this.otra = setTimeout(() => { if (v === this.vez && this.viva) this.llama(); }, estaba ? 300 : 0); }
  }
  llega(m) {
    this.oido = performance.now();
    if (m.t === 'pi') this.rapido({ t: 'po', n: m.n });
    else if (m.t === 'po') { const l = (performance.now() - m.n) / 2000; if (l >= 0 && l < 2) this.lat += (l - this.lat) * 0.3; }
    else if (m.t === 'sala') { if (!this.sede && SECRETO.test(m.s || '')) { this.secreto = m.s; this.manda({ t: 'tengo' }); } }
    else if (m.t === 'tengo') { if (this.sede) this.quitaCodigo(); }   // (ya tiene el secreto para volver: el código, fuera)
    else if (m.t === 'aqui') { /* lo primero que dice quien va por el relevo, para que se le oiga */ }
    else if (m.t === 'llena') { if (!this.sede) this.acaba('llena'); }
    else if (m.t === 'adios') this.pon('adios');
    else this.alHablar(m);
  }
  /** Por el camino seguro */
  manda(m) { return !!this.u?.di(m); }
  /** Por el rápido. Por el saludo, con cuentagotas: lo último, cuando toque */
  rapido(m) {
    if (!this.u) return false; if (!this.u.esDirecta && m.t !== 'po' && m.t !== 'pi') { const t = performance.now(); if (t - this.ultRel < RELEVO_MS) return false; this.ultRel = t; }
    return this.u.diRapido(m);
  }
  // (cada segundo se saludan: mide el retraso y, si el otro calla ocho segundos —treinta mientras se carga el frontón, que deja el dispositivo parado un rato: paciencia—, la
  // línea está cortada aunque el navegador no lo diga. Si el que ha estado parado es este, primero se lee lo que ha llegado)
  late() {
    const t = performance.now(), parado = t - this.ultLate > 2500; this.ultLate = t; if (this.estado !== 'ok') return;
    if (parado) this.oido = Math.max(this.oido, t - this.paciencia + 4000); this.rapido({ t: 'pi', n: t }); if (t - this.oido > this.paciencia && document.visibilityState !== 'hidden') this.u?.muere();
  }
  acaba(estado) { this.pon(estado); this.cierra(false); }
  cierra(avisa = true) {
    if (!this.viva) return; if (avisa) this.manda({ t: 'adios' }); this.viva = false; this.vez++; clearInterval(this.latido); clearTimeout(this.otra); clearTimeout(this.aviso);
    setTimeout(() => { this.deja(); this.u?.cierra(); this.enlace?.apaga(); this.mano?.apaga(); }, avisa ? 250 : 0);   // (que le llegue el adiós)
  }
}
