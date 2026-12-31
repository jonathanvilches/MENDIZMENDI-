// UN PUESTO DE MANDO: el móvil de un jugador (29 dic 2026). Hay dos —mando.js—: el del primero, cuyos toques se presentan como un mando de verdad que vale en todo el juego, y el
// del segundo del uno contra uno, que va aparte para no mover al primero (pad.js, PAD2). Hasta la 246 eran dos copias del mismo código.
// LO QUE LLEGA DE UN MÓVIL NO SE CREE SIN MIRARLO: solo valen los mensajes de esta lista, con números de verdad y textos cortos. Un móvil puede tocar los botones que se le enseñan
// y nada más: no abre direcciones, no escribe código ni lee nada guardado.
import { PAD, PAD2, botonMovil, palancaMovil, vigilaMovil, palanca2, boton2 } from './pad.js';
import { ctxActual, seguirMision } from './contextos.js';
import { tocaMovil } from './control.js';
import { mueve, clic, rueda, pulsar, aLaVista } from './cursor.js';
import { PILOTA } from '../util/clave.js';
const num = (v) => typeof v === 'number' && Number.isFinite(v), hasta = (v, n) => Number.isInteger(v) && v >= 0 && v <= n, texto = (v, n) => v === undefined || (typeof v === 'string' && v.length <= n), corto = (v, n) => Math.max(-n, Math.min(n, v));
const VALE = {
  ej: (m) => num(m.x) && num(m.y), bt: (m) => hasta(m.i, 16), esp: (m) => hasta(m.n, 500) && texto(m.k, 500) && texto(m.g, 500) && (num(m.v) || texto(m.v, 14)),
  mira: (m) => num(m.dx) && num(m.dy), cur: (m) => num(m.dx) && num(m.dy), rueda: (m) => num(m.dy), clic: () => true, jugar: () => true, seguir: (m) => hasta(m.i, 500),
  ping: () => true, eco: (m) => num(m.n), tengo: () => true,
};
const NUMERADO = new Set(['ej', 'bt', 'esp']);   // (la palanca y los botones llevan número: ver nuevo)
const CALLA = 1500;   // (ms: lo que el móvil mantiene apretado lo repite cada poco; si deja de decirlo, el «soltar» se ha perdido y se suelta aquí)

export class Puesto {
  /** n: 1 o 2. rol2: con un solo móvil, el del primer puesto puede ser el del segundo jugador (mando.js, rolDos) */
  constructor(n) { this.n = n; this.union = null; this.id = ''; this.tuvo = false; this.rol2 = false; this.apretados = new Map(); this.ultimo = new Map(); this.repite = false; this.limpia(); setInterval(() => this.vigila(), 500); }
  limpia() { this.ultimo.clear(); this.repite = false; this.dicho = this.mis = ''; this.dice = this.llave = null; }
  get vivo() { return !!this.union && this.union.viva && !this.union.fin; }
  get segundo() { return this.n === 2 || this.rol2; }
  /** Se sienta un móvil. llave: el mensaje con la suya, para la próxima vez */
  sienta(union, id, llave = null) { this.levanta(); this.union = union; this.id = id; this.tuvo = true; this.llave = llave; }
  /** Se queda vacío, y lo que tuviera apretado se suelta */
  levanta() { this.union = null; this.limpia(); for (const n of [...this.apretados.keys()]) this.suelta(n); }
  di(m) { if (this.vivo) this.union.di(m); }
  /** Lo que tiene que enseñar, si ha cambiado */
  ensena(ctx) { const k = JSON.stringify(ctx); if (k === this.dicho) return; this.dicho = k; this.dice = ctx; this.di(ctx); }

  // ---------- lo que manda
  /** Llega algo del móvil */
  oye(m) { if (NUMERADO.has(m.t) && !Number.isSafeInteger(m.s)) return; this.usa(m); }
  usa(m) { if (!Object.hasOwn(VALE, m.t) || !VALE[m.t](m) || (NUMERADO.has(m.t) && !this.nuevo(m))) return; if (!this.segundo && (m.d || m.x || m.y || /^(cur|clic|rueda)$/.test(m.t))) tocaMovil(); this[m.t](m); }
  // (por el relevo, lo del móvil puede llegar desordenado: va por dos caminos, cada uno a su paso. De la palanca y de cada botón vale solo lo más nuevo, por su número; si no,
  // un «pulsado» que llegaba después de su «soltar» lo dejaba pulsado. Las pruebas mandan sin número)
  nuevo(m) {
    if (m.s === undefined) return true; if (!this.repite) { this.repite = true; if (!this.segundo) vigilaMovil(true); }
    const k = m.t + (m.i ?? m.n ?? ''); if (m.s <= (this.ultimo.get(k) ?? -1)) return false; this.ultimo.set(k, m.s); return true;
  }
  ej(m) { (this.segundo ? palanca2 : palancaMovil)(corto(m.x, 1), corto(m.y, 1)); }
  bt(m) { (this.segundo && m.i !== 9 ? boton2 : botonMovil)(m.i, !!m.d); }   // (9: su «Menú», que es el de los dos)
  mira(m) { if (this.segundo) return; PAD.mx += corto(m.dx, 400) * 2; PAD.my += corto(m.dy, 400) * 2; }   // (Input lo reparte en varios fotogramas)
  cur(m) { mueve(corto(m.dx, 400) * 1.8, corto(m.dy, 400) * 1.8); }
  rueda(m) { rueda(corto(m.dy, 600) * 2); }
  clic() { clic(); }
  // (el botón de jugar del menú; si se está en otra pestaña, se va antes a Inicio, que lo tiene)
  jugar() { const b = () => [...document.querySelectorAll('#hub [data-play]')].find(x => x.offsetWidth), ya = b(); if (ya) { ya.click(); return; } document.querySelector('#hub [data-s="home"]')?.click(); setTimeout(() => b()?.click(), 400); }
  seguir(m) { if (!this.segundo) seguirMision(m.i); }
  // (a cada señal suya, cada 2 s, se le contesta con sus botones: si algo se pierde por el camino, se arregla solo. Al móvil, lo que ya tiene no le cambia nada)
  ping() { this.di({ t: 'eco', n: performance.now() }); if (this.dice) this.di(this.dice); if (this.llave) this.di(this.llave); }
  tengo() { this.llave = null; }
  // (lo que tarda en llegar lo que pulsas: la mitad de la ida y vuelta, suavizada. El partido de pelota lo descuenta: pad.js, lat)
  eco(m) { const l = (performance.now() - m.n) / 2000, P = this.segundo ? PAD2 : PAD; if (l >= 0 && l < 1) P.lat += (Math.min(0.3, l) - P.lat) * 0.3; }

  // ---------- los botones de la pantalla que el móvil copia: se apoya y se levanta el dedo sobre el botón de verdad
  // (EL BOTÓN QUE SE VE EN EL MÓVIL, NO EL QUE OCUPE AHORA SU NÚMERO —auditoría del 27 dic 2026—: si en la pantalla salía uno nuevo justo antes del toque —«Compartir», que tarda
  // un segundo en el final del partido—, los números se corrían y «Revancha» pulsaba «Compartir». El móvil dice también su nombre, k, y su grupo, g)
  esp(m) {
    if (!m.d) { this.suelta(m.n); return; }
    const L = ctxActual().esp, es = (x) => x && (m.k == null || (x.r || x.t) === m.k) && (m.g == null || (x.g || '') === m.g), q = es(L[m.n]) ? L[m.n] : L.find(es), b = q?.haz ? null : q?.el, a = this.apretados.get(m.n), t = performance.now();
    if (!q) { this.suelta(m.n); return; } if (a && a.b === b) { a.t = t; return; }   // (la repetición de uno que ya está apretado solo dice que sigue)
    if (PILOTA) aLaVista(q.el); this.suelta(m.n); this.apretados.set(m.n, { b, t });
    if (q.haz) q.haz(m.v); else pulsar(b, true);   // (haz: el volumen, que sube o baja un punto; o el nombre que se ha escrito en el móvil)
  }
  suelta(n) { const a = this.apretados.get(n); this.apretados.delete(n); if (a?.b) pulsar(a.b, false); }
  vigila() { if (!this.repite) return; const t = performance.now(); for (const [n, a] of this.apretados) if (t - a.t > CALLA) this.suelta(n); }
}
