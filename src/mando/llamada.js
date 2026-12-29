// EL MÓVIL LLAMA AL ORDENADOR: cómo se conecta la página del mando (movil.js) y cómo vuelve sola. La otra mitad, en el ordenador: mando.js. Tres maneras de entrar:
//  · POR EL QR: el secreto que lleva detrás del «#». Se usa una vez y se borra de la dirección en cuanto se lee.
//  · SOLA, con la llave que el ordenador le dio a este móvil la primera vez. La guarda; si es el móvil del segundo jugador, solo mientras la página siga abierta.
//  · CON EL CÓDIGO ESCRITO A MANO: sale un número en las dos pantallas y, si en el ordenador dicen que sí, sigue como si hubiera leído el QR (numero.js).
import { letras, LETRAS, SECRETO, salaDeCasa, salaDeCodigo, salaDeSecreto } from './cifra.js';
import { CAMINOS, senal } from './senal.js';
import { llama } from './union.js';
import { pideEntrar } from './numero.js';

export { CAMINOS };
export const CODIGO = new RegExp(`^[${LETRAS}]{5}$`);
const GUARDA = 'herrizherri-mando-casa', ID = /^[A-Za-z0-9_-]{12}$/, ESPERA = 15000;   // (ESPERA: lo que se llama antes de volver a empezar)
const lee = (cual) => { try { const p = JSON.parse(globalThis[cual].getItem(GUARDA) || 'null'); return p && SECRETO.test(p.casa) && ID.test(p.id) && SECRETO.test(p.clave) ? p : null; } catch (e) { return null; } };
const escribe = (cual, p) => { try { if (p) globalThis[cual].setItem(GUARDA, JSON.stringify(p)); else globalThis[cual].removeItem(GUARDA); } catch (e) { /* sin guardar */ } };
const cajon = (yo) => (yo.fijo ? 'localStorage' : 'sessionStorage');
try { localStorage.removeItem('herrizherri-mando-pareja'); sessionStorage.removeItem('herrizherri-mando'); } catch (e) { /* sin guardar */ }   // (lo de antes de la 247: un secreto para todos)

/**
 * alCambiar(fase, por): 'busca', 'casa' (buscando a su ordenador de siempre), 'pide' (llamando con el código a mano), 'numero' (por: el que hay que enseñar), 'contesta', 'ok' y 'no', con el porqué:
 *   'usado' (ese QR ya no vale), 'nadie' (no contestan), 'ocupado' (hay otro móvil de mando), 'rechazado', 'roto' (alguien en medio), 'adios' (el juego ha cerrado el mando). alOir(m): lo que dice el ordenador. alVias({ servidor: estado })
 */
export class Llamada {
  constructor({ alCambiar, alOir, alVias }) { Object.assign(this, { alCambiar, alOir, alVias }); this.u = null; this.yo = lee('sessionStorage') || lee('localStorage'); this.qr = ''; this.vez = 0; this.reloj = 0; this.fase = ''; this.sec = 0; }
  di(fase, por = '') { this.fase = fase; this.alCambiar(fase, por); }
  get viva() { return !!this.u?.viva; }
  /** ¿Hay un ordenador al que volver solo? */
  get conocida() { return !!this.yo; }
  /** Deja lo que estuviera haciendo */
  suelta() { this.vez++; clearTimeout(this.reloj); this.u?.cierra(); this.u = null; this.sig?.cierra(); this.sig = null; this.pide?.catch(() => { /* ya no importa */ }); this.pide?.deja(); this.pide = null; }
  // ---------- las tres maneras
  async porQr(secreto, veces = 2) {
    this.suelta(); const v = this.vez; this.qr = secreto; this.di('busca'); const sala = await salaDeSecreto(secreto); if (v !== this.vez) return;
    this.une(sala, { antes: this.yo?.id }, () => { if (veces > 1) this.porQr(secreto, veces - 1); else { this.qr = ''; this.di('no', 'nadie'); } });
  }
  async sola(primera = true) {
    if (!this.yo) return; this.suelta(); const v = this.vez; this.qr = ''; this.dormida = false; this.di('casa', primera ? '' : 'espera');
    // (cada llamada, con un número más alto que la anterior: una grabada y vuelta a mandar, el ordenador no la atiende)
    this.yo.n = Math.max((this.yo.n || 0) + 1, Date.now()); this.guarda(); const sala = await salaDeCasa(this.yo.casa, [this.yo]); if (v !== this.vez) return;
    this.une(sala, { n: this.yo.n }, () => { if (document.visibilityState === 'visible') this.sola(false); else this.dormida = true; });
  }
  async porCodigo(code) {
    this.suelta(); const v = this.vez; this.di('pide'); const sala = await salaDeCodigo(code); if (v !== this.vez) return;
    this.sig = senal({ sala, yo: letras(10), alEstado: (e) => { if (v === this.vez) this.alVias(e); } }); const p = this.pide = pideEntrar({ sig: this.sig, alNumero: (n) => { if (v === this.vez) this.di('numero', n); } });
    try { const s = await p; if (v === this.vez) this.porQr(s); } catch (e) { if (v !== this.vez) return; this.pide = null; this.suelta(); this.di('no', { nadie: 'nadie', no: 'rechazado' }[e.message] || 'roto'); }
  }
  /** Se ha vuelto a la página: si se había dejado de llamar, otra vez */
  despierta() { if (this.dormida && !this.viva) this.sola(false); }
  // ---------- la unión
  une(sala, datos, nadie) {
    const v = this.vez, sigue = (f) => (...a) => { if (v === this.vez) f(...a); };
    this.u = llama({
      sala, datos, espera: ESPERA, alEstado: sigue(this.alVias), alSaludo: sigue(() => this.di('contesta')), alNacer: sigue(() => { this.di('ok'); this.manda({ t: 'ping' }); }), alOir: sigue((m) => this.oye(m)),
      alNo: sigue((por) => { this.qr = ''; this.di('no', por === 'ocupado' ? 'ocupado' : 'usado'); }),
      alMorir: sigue(() => { if (this.fase === 'ok') { this.di('casa', 'corte'); this.reloj = setTimeout(sigue(() => { if (this.qr) this.porQr(this.qr); else this.sola(); }), 1000); } else nadie(); }),   // (con el QR, si se cortó antes de tener su llave)
    });
  }
  guarda() { escribe(cajon(this.yo), this.yo); }
  oye(m) {
    if (m.t === 'pareja') { if (SECRETO.test(m.casa || '') && ID.test(m.id || '') && SECRETO.test(m.clave || '')) { this.yo = { casa: m.casa, id: m.id, clave: m.clave, fijo: !!m.fijo, n: 0 }; this.qr = ''; this.guarda(); this.manda({ t: 'tengo' }); } }
    else if (m.t === 'adios') { if (this.yo) { escribe(cajon(this.yo), null); this.yo = null; } this.suelta(); this.di('no', 'adios'); }
    else if (m.t === 'ocupado') { this.suelta(); this.di('no', 'ocupado'); }
    else if (m.t === 'eco') this.manda({ t: 'eco', n: m.n });   // (el ordenador mide lo que tarda en llegarle lo que pulsas, para descontarlo en el golpe)
    else this.alOir(m);
  }
  /** (la palanca y los botones van numerados: por el relevo pueden llegar desordenados y el ordenador se queda con el más nuevo. Por el camino rápido, lo que se mueve; el «quieto»
   *  de la palanca, por el seguro, que no se pierde) */
  manda(m) {
    if (!this.viva) return; if (m.t === 'ej' || m.t === 'bt' || m.t === 'esp') m = { ...m, s: ++this.sec };
    if (/^(ej|mira|cur|rueda)$/.test(m.t) && !(m.t === 'ej' && !m.x && !m.y)) this.u.diRapido(m); else this.u.di(m);
  }
}
