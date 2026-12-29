// EL CÓDIGO ESCRITO A MANO, CON SU NÚMERO DE SEIS CIFRAS (29 dic 2026). Un código de cinco letras se escribe bien, pero es corto: quien espiara los servidores públicos podría
// adivinarlo probando, y con él hacerse pasar por el móvil. Por eso el código ya no cierra nada: solo sirve para encontrarse. Lo que vale es lo que se hace al unir unos
// auriculares o un reloj: los dos dispositivos estrenan llaves, de ellas sale un número y ese número sale en las dos pantallas. Si es el mismo, no hay nadie en medio y ese móvil
// es el que se tiene en la mano; se acepta en el ordenador y el móvil recibe el secreto del QR, como si lo hubiera leído.
// El orden importa (es la «comparación numérica» de Bluetooth): el ordenador promete su parte antes de ver la del móvil y la enseña después. Así, quien se ponga en medio solo
// tiene una posibilidad entre un millón de que los dos números coincidan, y ninguna forma de buscarla.
//  móvil → PIDE { id, a } · ordenador → TOMA { id, b, c } · móvil → ABRE { id, na } · ordenador → NUM { id, nb } · (se acepta) → DAR { id, x } o NO { id }
import { a64, abre, azar, cierra, de64, llaveDelNumero, parNuevo, promesa, SECRETO, seisCifras } from './cifra.js';
const CADA = 1000, CALLA = 6000, VECES = 6, B16 = /^[A-Za-z0-9_-]{22}$/, PUB = /^[A-Za-z0-9_-]{87}$/;

/** En el ordenador. sig: el saludo de la sala del código (senal.js); secreto(): el del QR que se está enseñando; alNumero(n): hay un número que enseñar, o null si ya no */
export class Atiende {
  constructor({ sig, secreto, alNumero }) { Object.assign(this, { sig, secreto, alNumero }); this.uno = null; this.veces = 0; this.no = new Set(); sig.oye = (m) => this.recibe(m); this.reloj = setInterval(() => { if (this.uno && performance.now() - this.uno.t > CALLA) this.suelta(); }, 1000); }
  di(tipo, mas = {}) { const u = this.uno; if (u) this.sig.saluda(u.src, tipo, { id: u.id, ...mas }); }
  suelta() { const n = this.uno?.num; this.uno = null; if (n) this.alNumero(null); }
  async recibe({ type, src, payload: p }) {
    const id = p?.id; if (!src || !B16.test(id || '') || this.no.has(id)) return; let u = this.uno;
    if (type === 'PIDE' && PUB.test(p.a || '')) {
      if (u?.id === id) { u.t = performance.now(); if (u.c) this.di('TOMA', { b: u.par.pub, c: u.c }); return; }
      if (u || this.veces >= VECES) return;   // (de uno en uno; y si alguien no para de llamar, este código ya no atiende: al abrir otra vez el panel sale otro)
      this.veces++; u = this.uno = { src, id, a: p.a, nb: a64(azar(16)), t: performance.now() }; u.par = await parNuevo(); u.c = await promesa(u.a, u.par.pub, u.nb); if (this.uno === u) this.di('TOMA', { b: u.par.pub, c: u.c });
    } else if (type === 'ABRE' && u?.id === id && u.c && B16.test(p.na || '')) {
      u.t = performance.now(); if (u.na && u.na !== p.na) return;
      if (!u.na) { u.na = p.na; try { u.llave = await llaveDelNumero(u.par.priv, u.a, u.a, u.par.pub, u.na, u.nb); } catch (e) { this.suelta(); return; } u.num = await seisCifras(u.a, u.par.pub, u.na, u.nb); if (this.uno !== u) return; this.alNumero(u.num); }
      if (u.x) this.di('DAR', { x: u.x }); else if (u.num) this.di('NUM', { nb: u.nb });
    }
  }
  /** Es el suyo: se le da el secreto (y se le repite mientras siga preguntando, por si se pierde) */
  async acepta() { const u = this.uno; if (!u?.num) return; const x = a64(await cierra(u.llave, { s: this.secreto() })); if (this.uno !== u) return; u.x = x; u.num = ''; this.alNumero(null); this.di('DAR', { x }); }
  /** No lo es: a ese no se le vuelve a escuchar */
  rechaza() { const u = this.uno; if (!u) return; this.no.add(u.id); this.di('NO'); this.suelta(); }
  cierra() { clearInterval(this.reloj); if (this.uno) this.di('NO'); this.suelta(); this.sig.oye = null; }
}

/** En el móvil: pide entrar y, cuando lo aceptan, cumple con el secreto del QR. alNumero(n): el que hay que enseñar. Falla con 'no' (no lo han aceptado), 'nadie' (en ese código no contestan) o 'roto' (hay alguien en medio) */
export function pideEntrar({ sig, alNumero, espera = 120000 }) {
  let quita = () => { };
  const p = new Promise((ok, ko) => {
    const id = a64(azar(16)), na = a64(azar(16)), t0 = performance.now(); let par = null, b = '', c = '', llave = null, reloj = 0;
    const fin = (f, v) => { clearInterval(reloj); sig.oye = null; f(v); }, mal = (t) => fin(ko, new Error(t)); quita = () => mal('fuera');
    const di = () => { if (!par) return; if (!b && performance.now() - t0 > 20000) { mal('nadie'); return; } if (performance.now() - t0 > espera) { mal('no'); return; } if (b) sig.saluda('', 'ABRE', { id, na }); else sig.saluda('', 'PIDE', { id, a: par.pub }); };
    sig.oye = async ({ type, src, payload: q }) => {
      if (src || q?.id !== id) return;
      if (type === 'TOMA' && !b && PUB.test(q.b || '') && typeof q.c === 'string') { b = q.b; c = q.c; di(); }
      else if (type === 'NUM' && b && !llave && B16.test(q.nb || '')) {
        if (await promesa(par.pub, b, q.nb) !== c) { mal('roto'); return; }   // (no es lo que prometió)
        try { llave = await llaveDelNumero(par.priv, b, par.pub, b, na, q.nb); } catch (e) { mal('roto'); return; } alNumero(await seisCifras(par.pub, b, na, q.nb));
      } else if (type === 'DAR' && llave && typeof q.x === 'string') { let s; try { s = (await abre(llave, de64(q.x))).s; } catch (e) { return; } if (SECRETO.test(s || '')) fin(ok, s); }
      else if (type === 'NO') mal('no');
    };
    parNuevo().then((k) => { par = k; reloj = setInterval(di, CADA); di(); }, () => mal('roto'));
  });
  p.deja = () => quita(); return p;
}
