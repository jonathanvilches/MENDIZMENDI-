// REPINTAR UNA CANCHA SIN VOLVER A MONTARLA (30 dic 2026; el autor, en «Tu frontón»: «cuando tú seleccionas cualquier cosa, el color de la pared… va un poco lento»). Cada color que se
// tocaba tiraba la cancha entera y la hacía otra vez: las paredes, la plaza de alrededor, la sombra de cada rincón y los programas de la tarjeta gráfica, para cambiar un verde por otro.
//
// Cómo va: mientras se monta, el aspecto (look) se lee a través de un vigilante. Lo que se pinta —un lienzo, el color de un material, el de una raya— se hace con apunta(), que se queda con
// qué claves ha mirado; lo que se lee fuera de ahí da forma a la cancha (una chapa, un poste, una cubierta). Para cambiar de aspecto se comparan las claves: si las que cambian son solo de
// pintar, se vuelve a pintar lo que las mira, y nada más; si alguna da forma, cambia() dice que no, y se monta otra. Así no hay una lista de colores que mantener al día.
export class Pintura {
  constructor(look) {
    this.valores = { ...look }; this.trazos = []; this.forma = new Set(); this.mira = null; this.montando = true;
    this.look = new Proxy(this.valores, { get: (o, k) => { if (this.mira) this.mira.add(k); else if (this.montando) this.forma.add(k); return o[k]; } });
  }
  /** Pinta algo y apunta de qué claves sale, para poder repetirlo */
  apunta(hace) { const antes = this.mira, claves = this.mira = new Set(); try { hace(); } finally { this.mira = antes; } if (claves.size) this.trazos.push({ claves, hace }); }
  /** El aspecto nuevo. Devuelve si ha bastado con repintar */
  cambia(look) {
    const V = this.valores, otras = [...new Set([...Object.keys(V), ...Object.keys(look)])].filter(k => V[k] !== look[k] && JSON.stringify(V[k]) !== JSON.stringify(look[k]));
    if (otras.some(k => this.forma.has(k))) return false;
    for (const k of otras) V[k] = look[k];
    for (const { claves, hace } of this.trazos) if (otras.some(k => claves.has(k))) hace();
    return true;
  }
}
