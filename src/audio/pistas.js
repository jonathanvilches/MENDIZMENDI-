// Las pistas grabadas (src/assets/sonidos, con licencia de Envato Elements para este juego: LICENCIAS.md, allí mismo):
// las músicas del menú, de Torneos y de los pueblos, el público de los partidos, la ovación del último tanto de pelota
// y el gol. Las músicas suenan desde un elemento <audio> conectado al bus de música del juego (src/audio.js): se leen
// a medida que suenan, sin descomprimirlas enteras (cada una, más de 30 MB en memoria; el iPhone cierra la página si se
// pasa). El público y los efectos, cortos, sí se descomprimen. Si una música no puede sonar, no suena nada (la
// sintetizada de antes ya no existe: se mezclaba con estas); si un efecto no puede, su sonido sintetizado.
const URLS = Object.fromEntries(Object.entries(import.meta.glob('../assets/sonidos/*.mp3', { eager: true, query: '?url', import: 'default' }))
  .map(([p, u]) => [p.split('/').pop().replace('.mp3', ''), u]));
// (el volumen de cada una, para que suenen como la música sintetizada, unos −33 dB a la salida)
// (la de acción, «Last Man Standing», para el encierro y las persecuciones: viene unos 3 dB más baja que la de los pueblos)
// (la del paseo por los pueblos viene 2,7 dB más baja que la de los juegos: un poco por debajo de ella, de fondo)
// (la de la pelota, «Sport», igualada al oído con la de Torneos: −13,6 LUFS el archivo, como ella)
const VOL = { 'musica-inicio': 0.35, 'musica-juego': 0.47, 'musica-torneos': 0.5, 'musica-pelota': 0.5, 'musica-accion': 0.55, 'musica-pueblo': 0.55 };

/** Las músicas grabadas de un contexto de audio: quiere(nombre) cada cuarto de segundo con la que toca (o null). Cambia
 *  de una a otra con un fundido corto. */
// (cada música se descarga entera al abrir, la del menú la primera, y suena desde esa copia: en el primer toque entra al
// momento, sin esperar a la red, y sin conexión también, porque la descarga pasa por la caché del juego. Desde su
// dirección, a trozos, el iPhone no empezaba a bajarla hasta el toque y tardaba en sonar; y los trozos no se guardan)
const TOQUE = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
export class Musica {
  constructor(ctx, dest) {
    this.ctx = ctx; this.dest = dest; this.P = {}; this.cur = null; this.cola = Promise.resolve();
    // (un contexto fuera de línea, el de tools/musica-inicio.mjs, no puede leer un <audio>: allí, la sintetizada)
    this.ok = typeof ctx.createMediaElementSource === 'function' && typeof Audio !== 'undefined';
    // (en cada toque o tecla: la que toca, si estaba esperando uno, empieza dentro de él, y las otras quedan libres)
    if (this.ok) { const f = () => this.alToque(); for (const k of TOQUE) addEventListener(k, f, true); }
  }
  pista(n) {
    if (this.P[n] || !this.ok || !URLS[n]) return this.P[n] || null;
    // (la del menú que ya suena desde la página de arranque, index.html: se pasa al bus de música del juego sin cortarla)
    const S0 = window.__sonido, pre = S0?.musica;
    if (pre && pre.n === n && !pre.tomada && pre.src?.context === this.ctx) {
      try {
        pre.tomada = true; const g = this.ctx.createGain(); g.gain.value = 0; pre.src.disconnect(); pre.src.connect(g); g.connect(this.dest);
        const p = this.P[n] = { n, a: pre.a, g, estado: pre.a.paused ? 'nada' : 'suena', libre: true, previa: true };
        pre.a.addEventListener('error', () => { if (pre.a.getAttribute('src')) p.estado = 'fallo'; });
        return p;
      } catch (e) { console.warn('música del arranque', e); }
    }
    try {
      // (los elementos del arranque, index.html: si ya hubo un toque, están libres para sonar sin otro)
      const S = window.__sonido, del = S?.pool?.length ? S.pool.shift() : null, a = del || new Audio(); a.preload = 'auto'; a.loop = true;
      const g = this.ctx.createGain(); g.gain.value = 0; this.ctx.createMediaElementSource(a).connect(g); g.connect(this.dest);
      const p = this.P[n] = { n, a, g, estado: 'nada', libre: !!(del && S.toco) };
      a.addEventListener('error', () => { if (a.getAttribute('src')) p.estado = 'fallo'; });
      this.baja(p);
      return p;
    } catch (e) { console.warn('música', n, e); this.ok = false; return null; }
  }
  // (la copia entera, una detrás de otra en el orden en que se piden; en el archivo único ya va dentro)
  baja(p) {
    const u = URLS[p.n];
    if (/^(data|blob):/.test(u)) { p.a.src = u; return; }
    p.bajando = true;
    this.cola = this.cola.then(() => p.a.getAttribute('src') ? null : fetch(u).then(r => r.ok ? r.blob() : null)).catch(() => null).then((b) => {
      p.bajando = false;
      if (b && !p.a.getAttribute('src')) p.a.src = URL.createObjectURL(b);
      if (p.estado === 'espera') { p.estado = 'nada'; if (this.cur === p && !this.calla) this.suena(p); }
    });
  }
  // (en el iPhone, un <audio> solo empieza a sonar dentro de un toque, o después de haber empezado o cargado en uno: si no
  // le deja, espera al siguiente, alToque)
  suena(p, toque) {
    if (p.estado === 'suena' || p.estado === 'fallo' || p.estado === 'pide') return;
    if (!p.a.getAttribute('src')) {
      // (aún bajando: se espera a la copia, salvo dentro de un toque, que solo vale ahora, o si ya puede sonar y tarda:
      // entonces a trozos desde la red)
      if (p.bajando && !toque) {
        p.estado = 'espera'; clearTimeout(p.tarda);
        if (this.ctx.state === 'running') p.tarda = setTimeout(() => { if (p.estado === 'espera' && this.cur === p && !this.calla) { p.estado = 'nada'; this.suena(p, true); } }, 600);
        return;
      }
      p.a.src = URLS[p.n];
    }
    p.estado = 'pide';
    let r; try { r = p.a.play(); } catch (e) { p.estado = 'bloqueada'; return; }
    if (toque) p.libre = true;
    if (!r?.then) { p.estado = 'suena'; return; }
    r.then(() => { if (p.estado === 'pide') p.estado = 'suena'; else p.a.pause(); }, (e) => {
      if (p.estado !== 'pide') return;
      // (NotAllowedError: falta el toque. AbortError: se paró antes de empezar, al esconder la página o cambiar de música)
      p.estado = e?.name === 'NotAllowedError' ? 'bloqueada' : e?.name === 'AbortError' ? 'nada' : 'fallo';
    });
  }
  alToque() {
    if (this.ctx.state !== 'running') this.ctx.resume?.();
    for (const p of Object.values(this.P)) {
      if (p === this.cur) { if (!this.calla && (p.estado === 'bloqueada' || p.estado === 'espera')) { p.estado = 'nada'; this.suena(p, true); } }
      else if (!p.libre && p.a.paused) { p.libre = true; try { p.a.load(); } catch (e) { } }
    }
  }
  /** Las crea ya, sin sonar, para que se vayan cargando: al pedir una, entra enseguida */
  // (si la del arranque no es la que toca ahora —se abrió en otra pantalla o con la música quitada—, calla)
  prepara(ns) { for (const n of ns) this.pista(n); for (const p of Object.values(this.P)) if (p.previa && p !== this.cur && !p.a.paused) { p.a.pause(); p.estado = 'nada'; } }
  quiere(n) {
    // (LA DEL ARRANQUE, SI NO ES LA QUE TOCA, CALLA —28 dic 2026, tools/prueba-interrumpe.mjs, N2—. La página pone la música del menú nada más abrir y el juego la recoge
    // cuando la pide; si pide otra —Herri Pilota abierta desde la página de los dos juegos: allí suena la de Herriz Herri—, nadie la recogía y seguía sonando debajo de la
    // otra todo el partido, y con el juego en segundo plano. Se recoge igual, para tenerla a mano, y se para)
    { const pre = window.__sonido?.musica; if (pre && !pre.tomada && n && n !== pre.n) { const q = this.pista(pre.n); pre.tomada = true; if (!pre.a.paused) pre.a.pause(); if (q) q.estado = 'nada'; } }
    const p = n ? this.pista(n) : null, t = this.ctx.currentTime;
    // (si el iPhone la ha parado por su cuenta —una llamada, un vídeo, la app de fondo, la memoria— seguía apuntada como
    // «suena» y no se volvía a pedir: la música se quedaba muda el resto de la partida. Ahora se vuelve a pedir; si falta
    // un toque, entra con el siguiente)
    const c = this.cur; if (c && c === p && !this.calla && c.estado === 'suena' && c.a.paused) { c.estado = 'nada'; this.suena(c); }
    if (p !== this.cur) {
      const q = this.cur; this.cur = p;
      if (q) { q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, 0.4); clearTimeout(q.calla); q.calla = setTimeout(() => { if (this.cur !== q) { q.a.pause(); q.estado = q.estado === 'fallo' ? 'fallo' : 'nada'; } }, 2000); }
      if (p) { clearTimeout(p.calla); if (p.estado !== 'suena') try { p.a.currentTime = 0; } catch (e) { } p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(VOL[n] || 0.4, t + 0.8); this.suena(p); }
    }
  }
  // (con la página escondida o la música quitada en Ajustes, calla y luego sigue donde iba)
  // (y todas, no solo la de ahora: la anterior, que se iba apagando, seguía sonando con la página escondida; 28 dic 2026, tools/prueba-interrumpe.mjs, N2)
  pausa(si) { this.calla = si; const p = this.cur; if (si) for (const q of Object.values(this.P)) if (q !== p && !q.a.paused) { q.a.pause(); if (q.estado !== 'fallo') q.estado = 'nada'; }
    if (!p || p.estado === 'fallo') return; if (si) { if (!p.a.paused) p.a.pause(); if (p.estado !== 'espera') p.estado = 'nada'; } else if (p.estado === 'nada') this.suena(p); }
  /** Al arrancar (src/audio.js, init): la del menú, la primera en bajarse; suena en cuanto se pueda */
  // (si ya sonaba desde el arranque, sigue a su volumen, sin bajar y volver a subir)
  arranca(n) { const p = this.pista(n); if (p) { this.cur = p; if (p.previa && p.estado === 'suena') { p.g.gain.value = VOL[n] || 0.4; return; } p.g.gain.value = 0; p.g.gain.setTargetAtTime(VOL[n] || 0.4, this.ctx.currentTime, 0.5); this.suena(p); } }
}

// ---- los cortos: descomprimidos una vez por contexto de audio ----
const CACHE = new WeakMap();
const decodifica = (ctx, b) => new Promise((res, rej) => { const p = ctx.decodeAudioData(b, res, rej); if (p?.then) p.then(res, rej); });   // (Safari antiguo: solo con funciones)
/** La pista n de ese contexto, descomprimida (una promesa; null si no se puede) */
export function carga(ctx, n) {
  let M = CACHE.get(ctx); if (!M) CACHE.set(ctx, M = new Map());
  if (!M.has(n)) {
    const pr = URLS[n] ? fetch(URLS[n]).then(r => r.arrayBuffer()).then(b => decodifica(ctx, b)).catch((e) => { console.warn('sonido', n, e); return null; }) : Promise.resolve(null);
    pr.then(b => { pr.buf = b; }); M.set(n, pr);
  }
  return M.get(n);
}
/** Olvida la copia descomprimida de n (los ambientes, una vez hecho su bucle: si no, la de 30 s se quedaba en memoria) */
export function suelta(ctx, n) { CACHE.get(ctx)?.delete(n); }
/** Suena una vez, si ya está descomprimida (si aún no, empieza a descomprimirla y devuelve false: entonces, el sonido
 *  sintetizado de antes). carga(ctx, n) al empezar el partido la deja a punto */
// (entra, si se pide, con un fundido de «entra» segundos en vez de golpe)
export function efecto(ctx, n, dest, vol = 1, entra = 0) {
  const b = carga(ctx, n).buf; if (!b) return false;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b;
  if (entra > 0) { g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(vol, t, entra / 3); } else g.gain.value = vol;
  s.connect(g); g.connect(dest); s.start(); return true;
}

/** El público de la grada (pelota y fútbol): un rumor de estadio lleno en bucle, que sube y baja con el partido. Se
 *  queda con 40 s en un canal (unos 8 MB en vez de 25) y funde su final con su principio para que el bucle no se note */
// (el archivo, ya en un canal y con los 41 s que se usan: 17 dic 2026. Descomprimido entero, el de antes —65 s en dos canales— ocupaba unos
// 25 MB de golpe al empezar el partido, justo cuando más memoria pide todo lo demás; el autor: «He empezado a jugar un partido y se me ha
// reiniciado el juego». Ahora, unos 8 MB y el mismo sonido)
export class Grada {
  constructor(ctx, dest) {
    this.ctx = ctx; this.g = ctx.createGain(); this.g.gain.value = 0; this.g.connect(dest); this.v = 0.3;
    // (y la copia entera descomprimida, fuera en cuanto está hecho su bucle: se quedaba en la memoria todo el partido, unos 25 MB, que en el
    // iPhone cuentan para el tope de la página; 16 dic 2026)
    carga(ctx, 'publico-grada').then(b => { suelta(ctx, 'publico-grada'); if (!b || this.fin) return; const s = this.s = ctx.createBufferSource(); s.buffer = bucle(ctx, b, 40, 3); s.loop = true; s.connect(this.g); s.start(); this.nivel(this.v, 1.2); });
  }
  /** v de 0 a 1: la emoción del partido (tc, lo que tarda en llegar) */
  nivel(v, tc = 0.3) { this.v = v; if (this.s) this.g.gain.setTargetAtTime(0.75 * v, this.ctx.currentTime, tc); }
  para(s = 0.8) { this.fin = true; const t = this.ctx.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, s / 3); if (this.s) this.s.stop(t + s + 0.1); }
}
/** Un ambiente grabado en bucle (los pájaros, el pueblo): seg segundos en un canal, con su final fundido sobre el
 *  principio. nivel(v) lo sube o lo baja con suavidad; mientras no está descomprimido, no suena nada */
export class Ambiente {
  constructor(ctx, dest, n, seg = 20) {
    this.ctx = ctx; this.v = 0; this.g = ctx.createGain(); this.g.gain.value = 0; this.g.connect(dest);
    carga(ctx, n).then(b => { suelta(ctx, n); if (!b) return; const s = this.s = ctx.createBufferSource(); s.buffer = bucle(ctx, b, seg, 2.5); s.loop = true; s.connect(this.g); s.start(); this.listo = true; this.g.gain.setTargetAtTime(this.v, ctx.currentTime, 1); });
  }
  nivel(v, tc = 0.8) { if (Math.abs(v - this.v) < 0.002) return; this.v = v; if (this.s) this.g.gain.setTargetAtTime(v, this.ctx.currentTime, tc); }
}
// (los primeros seg segundos en mono; los últimos f, fundidos sobre el principio)
function bucle(ctx, b, seg, f) {
  const sr = b.sampleRate, n = Math.min(b.length, Math.round(seg * sr)), F = Math.min(Math.round(f * sr), n >> 2), L = n - F;
  const out = ctx.createBuffer(1, L, sr), o = out.getChannelData(0), ch = [...Array(b.numberOfChannels)].map((_, i) => b.getChannelData(i)), k = 1 / ch.length;
  const m = (i) => { let v = 0; for (const c of ch) v += c[i]; return v * k; };
  for (let i = 0; i < L; i++) o[i] = m(i);
  for (let i = 0; i < F; i++) { const u = i / F; o[i] = o[i] * Math.sin(u * Math.PI / 2) + m(L + i) * Math.cos(u * Math.PI / 2); }
  return out;
}
