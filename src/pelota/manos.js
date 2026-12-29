// LAS MANOS DEL PELOTARI (29 dic 2026; el autor: «suele pasar que los pelotaris sufren de dolor en las manos en el golpeo… debe descansar… va por temporadas como el fútbol… tiene que
// ponerse más taco, más esparadrapo en la mano, modificar sus tacos para poder jugar mejor»).
// Cada mano lleva su cuenta, de 0 (como nueva) a 1 (no puede más): la carga cada golpe con esa mano, más cuanto más fuerte se pega y con la pelota más viva, y más con frío. Los tacos
// quitan parte de esa carga, y se gastan: con el uso pierden grosor, y en el descanso se rehacen. Más taco protege más, pero se siente menos la pelota: se afina un poco peor. Hasta
// DUELE no se nota nada; de ahí en adelante, esa mano pega con menos fuerza y con menos tino, poco a poco. Nunca impide jugar.
// De fuera se sabe (fuentes en investigacion/herri-pilota/mal-de-manos.md): que el mal de manos es una inflamación, que el frío lo empeora, que los tacos se gastan jugando, y que se
// cura parando. Que en el descanso se cambien, y cuánto protege cada grosor, es del juego: lo ha pedido el autor y no hay de dónde medirlo.
// Solo cuentas, sin pantalla: se lleva tal cual a otro motor (PORTAR.md). Lo guarda game/temporada.js; en el partido, match.js.
export const DUELE = 0.4, MUCHO = 0.7;
/** Los tacos: cuánto dejan pasar (pasa) y lo que quitan de tino (tino) */
export const TACOS = [{ id: 'finos', pasa: 1, tino: -0.02 }, { id: 'normales', pasa: 0.72, tino: 0 }, { id: 'gruesos', pasa: 0.45, tino: 0.05 }];
const K = { base: 0.0022, fuerza: 0.0052, saque: 0.6, frio: 1.3, viva: 0.25, gasta: 0.005, gastado: 0.5, alivio: 0.12, fuerzaMenos: 0.2, tinoMenos: 0.12 };
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export class Manos {
  /** dcha, izq: cómo llegan (0 a 1) · taco: 0, 1 o 2 · tantos: a cuántos se juega (un partido corto carga lo mismo que uno a 22) · frio: hace frío en ese frontón */
  constructor({ dcha = 0, izq = 0, taco = 1, tantos = 22, frio = false } = {}) { this.dolor = { d: lim(dcha), i: lim(izq) }; this.taco = lim(Math.round(taco), 0, 2); this.uso = { d: 0, i: 0 }; this.descansos = Math.max(1, Math.round(tantos * 5 / 22)); this.k = lim(22 / Math.max(1, tantos), 1, 3) * (frio ? K.frio : 1); this.golpes = { d: 0, i: 0 }; }
  /** Un golpe con esa mano ('d' o 'i'): fuerza (0 a 1), viva (0 a 1, lo viva que es la pelota), saque */
  golpe(m, fuerza = 0.5, { viva = 0.5, saque = false } = {}) {
    const T = TACOS[this.taco], pasa = T.pasa + (1 - T.pasa) * this.uso[m] * K.gastado, c = (K.base + K.fuerza * lim(fuerza) ** 1.5) * (1 + (viva - 0.5) * K.viva * 2) * (saque ? K.saque : 1);
    const antes = this.dolor[m]; this.dolor[m] = lim(antes + c * pasa * this.k); this.uso[m] = lim(this.uso[m] + K.gasta * (0.5 + lim(fuerza)) * this.k); this.golpes[m]++;
    return antes < DUELE && this.dolor[m] >= DUELE ? 'duele' : antes < MUCHO && this.dolor[m] >= MUCHO ? 'mucho' : '';   // (para que lo diga el botillero, una vez)
  }
  /** En el descanso: tacos nuevos —del grosor que se diga— y un respiro */
  rehace(taco = this.taco) { this.taco = lim(Math.round(taco), 0, 2); for (const m of ['d', 'i']) { this.uso[m] = 0; this.dolor[m] = lim(this.dolor[m] - K.alivio / this.descansos); } }
  /** Las de otro partido seguido: como las dejó el anterior, ya algo curadas, y con tacos nuevos */
  llega({ dcha, izq, taco }) { this.dolor = { d: lim(dcha), i: lim(izq) }; this.taco = taco; this.uso = { d: 0, i: 0 }; this.golpes = { d: 0, i: 0 }; }
  /** Lo que se nota esa mano, de 0 (nada) a 1 */
  nota(m) { return lim((this.dolor[m] - DUELE) / (1 - DUELE)); }
  /** Con esa mano: hasta dónde llega la fuerza (1, toda) y lo que se pierde de tino */
  fuerza(m) { return 1 - this.nota(m) * K.fuerzaMenos; }
  tino(m) { return this.nota(m) * K.tinoMenos + TACOS[this.taco].tino; }
  /** La que peor está */
  peor() { return this.dolor.d >= this.dolor.i ? 'd' : 'i'; }
  /** El grosor que pide: el siguiente si duele, el de menos si está bien y son gruesos */
  pide() { const x = Math.max(this.dolor.d, this.dolor.i); return x >= DUELE ? Math.min(2, this.taco + 1) : x < 0.15 && this.taco === 2 ? 1 : this.taco; }
}
