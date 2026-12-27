// Las voces de los comentaristas de pelota (las frases, comenta.js): siempre grabadas, nunca la voz sintética del sistema.
// src/assets/voz/<hombre|mujer>/<es|eu>/<clave>.mp3: en hombre, las de Mikel, y en mujer, las de Edurne (ElevenLabs,
// noviembre de 2026; antes, la voz del autor, que se guarda en old/voz-autor). Si no está la de esa voz, la de la otra;
// y si en ese idioma no hay grabación (el euskera, de momento), la misma frase en castellano. Cada frase lleva su voz
// (comenta.js) y las de un diálogo o una presentación van sin la otra de repuesto (estricta), cada una justo detrás de
// la anterior (.sigue); tiene() dice si están grabadas todas antes de empezar. Sin ninguna grabación de esa frase, no
// se dice nada. Una frase cada vez: si llega otra mientras habla, espera, y solo la última. Mientras habla, la música
// baja a un tercio para que no lo tape (audio.js, voz) y vuelve al acabar.
// (LAS DIRECCIONES, TODAS JUNTAS —27 dic 2026—: cada frase tenía su propio archivo de una línea con la dirección de su mp3 —1.779 archivos—, y la primera vez que se abría
// el juego se pedían todos, seis a la vez, mientras cargaba el partido. En la web compilada van dentro de este mismo; sin compilar, como antes: el servidor de desarrollo
// los pediría uno a uno)
const CLIPS = import.meta.env.DEV ? import.meta.glob('../assets/voz/*/*/*.mp3', { query: '?url', import: 'default' }) : import.meta.glob('../assets/voz/*/*/*.mp3', { eager: true, query: '?url', import: 'default' });
const direccion = async (L) => (typeof L === 'function' ? L() : L);
const clip = (voz, lang, id) => CLIPS[`../assets/voz/${voz}/${lang}/${id}.mp3`];
const otra = (v) => (v === 'hombre' ? 'mujer' : 'hombre');

const busca = (c) => { const quien = c.estricta ? [c.voz] : [c.voz, otra(c.voz)]; let L = null; for (const lang of [c.lang, 'es']) { for (const v of quien) if ((L = clip(v, lang, c.id))) break; if (L) break; } return L; };
/** ¿Está grabada la frase (o todos los turnos de un diálogo)? */
export const tiene = (c) => Array.isArray(c) ? c.length > 0 && c.every(tiene) : !!(c && c.voz && busca(c));

// (cuántas frases ya descodificadas se guardan: en el móvil, 12 —cada una, de 0,5 a 1 MB en la memoria—; antes, 40 y luego se
// tiraban todas de golpe. Se van las más antiguas. El autor, 15 dic 2026, iPhone 12: «cuando acaba el partido se reinicia el juego»)
const TOPE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 12 : 40;
// (UNA SOLA VOZ PARA TODO —17 dic 2026; el autor: «Se oye mejor pero se pisan los comentarios»—: los comentaristas del partido y las frases de
// las pantallas —«¡Gran final!», «¡Txapeldun!», audio/interfaz.js— iban por dos reproductores distintos y, entrando un partido o acabándolo,
// podían sonar a la vez. Ahora los dos usan este, que dice una frase cada vez)
export const vozComun = () => (globalThis.__vozComun ||= new Voz());
export class Voz {
  constructor() { this.cola = null; this.habla_ = false; this.buf = new Map(); }
  /** Dice la frase c ({ id, texto, r, voz, lang }) con la grabación. true si se va a oír */
  habla(c) {
    if (!c || !c.voz) return false;
    // (primero el idioma, luego la voz elegida y, si falta, la otra; en los diálogos, solo la suya)
    const L = busca(c);
    if (!L) return false;
    // (EDURNE NO SE CONTESTA A SÍ MISMA —16 dic 2026, noche; el autor: «a veces habla Edurne y se contesta Edurne mismo»—: las frases se
    // piden por tandas —la chapa, la vuelta a su sitio, el campeonato, cómo llega cada uno— y varias de Edurne caían seguidas, y casi todas
    // las suyas son respuestas o explicaciones. Ahora, si la última que sonó fue suya y acabó hace menos de 3,5 s, esta no se dice —salvo
    // un diálogo, que ya va alternando— y pasa a la siguiente de la tanda; con Mikel entre medias, sí)
    if (c.r === 'e' && !this.habla_ && this.ultR === 'e' && !(c.g && c.g === this.ultG && /^d-/.test(c.g)) && performance.now() - (this.ultFin || 0) < 3500) {
      const f = c.alFin; if (f) { c.alFin = null; try { f(); } catch (e) { /* que no pare la voz */ } }
      return c.sigue ? this.habla(c.sigue) : false;
    }
    // (si la anterior no avisó de su final —el iPhone para el sonido al ir la app de fondo—, se da por acabada a su tiempo:
    // si no, se quedaba «hablando» para siempre y ya no se oía ninguna frase más)
    if (this.habla_ && performance.now() > (this.fin || 0) + 1500) { try { this.src?.stop(); } catch (e) { /* ya había acabado */ } this.src = null; this.sigue(); }   // (y si aún sonaba —el iPhone para el audio un momento y luego lo suelta con retraso—, se corta: si no, sonaba encima de la siguiente)
    // (encola: va detrás de lo que esté diciendo y de lo que ya esperaba, en orden —el final del partido: el ganador, el apretón de manos y
    // la despedida, cada cosa en su momento—; lo demás, solo la última)
    if (this.habla_) { if (c.encola) { (this.colaL ||= []).push({ c, t: performance.now() }); if (this.colaL.length > 4) this.colaL.shift(); } else this.cola = { c, t: performance.now() }; return true; }
    this.grabada(L, c); return true;
  }
  // (al acabar una, la que esperaba, si no es de hace más de 5 s; si no hay otra, la música vuelve)
  sigue() {
    // (alFin: quien la dijo quiere saber cuándo acaba —la salida del partido espera a que acaben de presentarlo antes de la chapa, match.js—)
    const a = this.actual; if (a?.alFin) { const f = a.alFin; a.alFin = null; try { f(); } catch (e) { /* que no pare la voz */ } }
    if (a) { this.ultR = a.r; this.ultG = a.g; this.ultFin = performance.now(); }   // (quién habló el último y cuándo acabó: habla)
    this.habla_ = false; const nx = a?.sigue; this.actual = null;
    // (el turno siguiente de un diálogo va antes que lo que esperaba y entra en cuanto acaba el otro: la grabación ya está
    // descodificada y cada frase trae 50 ms de silencio en cada borde, que hacen de respiro. Antes, 250 ms y luego 110 de
    // espera, más lo que tardaba en bajarse. Si no se dice —Edurne detrás de Edurne—, lo que esperaba)
    if (nx) { this.habla(nx); if (this.habla_) return; }
    while (this.colaL?.length) { const q2 = this.colaL.shift(); if (performance.now() - q2.t < 25000) { this.habla(q2.c); if (this.habla_) return; } }
    const q = this.cola; this.cola = null; if (q && performance.now() - q.t < 5000) this.habla(q.c); if (!this.habla_) this.musica(false);
  }
  musica(on) { try { window.__sound?.voz?.(on); } catch (e) { /* sin audio */ } }
  // (la grabación descodificada, una sola vez: la promesa se guarda, así el turno siguiente de un diálogo se pide mientras
  // habla el primero y, cuando le toca, ya está lista. Antes se bajaba y descodificaba al acabar el primero, y entre la
  // frase de Miren y la de Iñaki quedaba un hueco)
  carga(L, ctx) {
    let p = this.buf.get(L);
    if (!p) { p = direccion(L).then(url => fetch(url)).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => { const q = ctx.decodeAudioData(a, res, rej); if (q?.then) q.then(res, rej); })); if (this.buf.size >= TOPE) this.buf.delete(this.buf.keys().next().value); this.buf.set(L, p); p.catch(() => this.buf.delete(L)); }
    return p;
  }
  async grabada(L, c) {
    const S = window.__sound, ctx = S?.ctx; this.habla_ = true; this.actual = c;
    // (lo ya oído en este partido, por frase y por grupo: al saltar la salida, la presentación no repite lo que ya sonó; match.js, comInicio)
    (this.oidas ||= new Set()).add(c.id); if (c.g) this.oidas.add(c.g);
    // (mientras se baja, un plazo provisional: con el de la frase anterior, una que llegaba entonces la daba por acabada y
    // sonaban las dos a la vez)
    this.fin = performance.now() + 6000;
    try {
      if (!ctx) throw new Error('sin audio');
      const nx = c.sigue && busca(c.sigue); if (nx) this.carga(nx, ctx).catch(() => {});   // (el turno siguiente, ya pedido)
      const tk = this.tok, b = await this.carga(L, ctx); if (tk !== this.tok || this.actual !== c) return;   // (si mientras se bajaba se calló, nada; y si tardó tanto que ya habla otra —el plazo de habla—, tampoco: sonaba luego encima de ella)
      // (si el contexto está parado —el iPhone lo deja «interrupted» tras una llamada o al volver de fondo—, se despierta
      // antes: una frase que empieza con él parado no suena ni avisa de su final)
      if (ctx.state !== 'running') { try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]); } catch (e) { /* sin permiso aún */ } if (tk !== this.tok || this.actual !== c) return; }
      try { this.src?.stop(); } catch (e) { /* ya había acabado */ }   // (nunca dos a la vez: si quedaba otra sonando, fuera)
      const s = this.src = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.1; s.buffer = b; s.connect(g); g.connect(S.master); s.onended = () => { if (this.src !== s) return; this.src = null; this.sigue(); }; this.fin = performance.now() + b.duration * 1000; this.musica(true); s.start();   // (onended: cortada con calla —o ya sustituida— no sigue: su aviso de final llegaba tarde, con la frase nueva sonando, y arrancaba la siguiente encima: se pisaban —el autor, 16 dic 2026, al tirar la chapa—. El arranque, delante del comentario: detrás, quedaba dentro y no sonaba ninguna frase —el autor, 16 dic—)
    } catch (e) { this.habla_ = false; this.musica(false); }
  }
  /** Calla al momento (al salir del partido o en la pausa) */
  calla() {
    if (this.actual) { this.ultR = this.actual.r; this.ultG = this.actual.g; this.ultFin = performance.now(); }
    this.cola = null; this.colaL = null; this.habla_ = false; this.actual = null; this.tok = (this.tok || 0) + 1; this.musica(false);
    try { this.src?.stop(); } catch (e) { /* ya había acabado */ } this.src = null;
  }
}
