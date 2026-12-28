// Sonido procedural con Web Audio: ambiente (río, viento, pájaros), pasos, animales, campanas y música
import { riverInfo, PLACES } from './world/layout.js';
import { clamp } from './util/math.js';
import { Musica, carga, Ambiente } from './audio/pistas.js';
import { Frases } from './audio/frases.js';

// --- la música por ambientes: solo las canciones grabadas (src/assets/sonidos, src/audio/pistas.js). La música
// sintetizada de antes ya no está: sonaba en los ambientes que no tenían canción y se mezclaba con las nuevas ---
// (explore: el pueblo de día · night y mystery: de noche, las leyendas y el monte · tension: el encierro y las
// persecuciones · game: los minijuegos · fiesta: San Fermín, el carnaval y los bailes · sport: los partidos y los
// campeonatos · pelota: el partido de pelota, con gaita y percusión, más viva · inicio: el menú · torneos: la pantalla
// de Torneos · none: nada)
// (el partido de pelota sigue con la épica de Torneos, la del autor: la de antes, «Minstrel Guild», era medieval y no se
// buscó él; se quitó en noviembre de 2026)
// (y desde el 17 de noviembre de 2026, todo el juego de pelota, sus pantallas de elegir y el partido, con «Sport», de
// rvstudio, que pasó el autor: «para el juego de pelota para todas las pantallas de selección y demás». Y desde el 20 de
// noviembre, también la pantalla de Torneos (hub.js, mood «pelota»), para que suene nada más entrar; el fútbol, con la épica)
// (Herri Pilota, la app de solo pelota: src/web/pilota.js)
const PILOTA_APP = typeof window !== 'undefined' && (!!window.__PILOTA__ || new URLSearchParams(location.search).get('app') === 'pilota');
const MUSICA = { explore: 'musica-juego', night: 'musica-juego', mystery: 'musica-juego', tension: 'musica-accion', game: 'musica-juego', fiesta: 'musica-juego',
  sport: 'musica-torneos', pelota: 'musica-pelota', inicio: 'musica-inicio', torneos: 'musica-torneos',
  // (de paseo por los pueblos, «Viking Village Dance» de Andy Slatter, que pasó el autor en noviembre de 2026)
  paseo: 'musica-pueblo' };

// los sonidos grabados (src/assets/sonidos, Envato Elements: LICENCIAS.md): de cada lista, uno al azar sin repetir el
// último. Si aún no está descomprimido suena el sintetizado de antes, que sigue aquí debajo; los de los menús y los
// pasos se descomprimen al abrir el juego, los de los animales al entrar en un pueblo
const GRAB = {
  perro: ['perro-1', 'perro-2', 'perro-3'], oveja: ['oveja-1', 'oveja-2', 'oveja-3', 'oveja-4'], vaca: ['vaca'], cerdo: ['cerdo-1', 'cerdo-2', 'cerdo-3'],
  relincho: ['caballo-relincho'], resoplido: ['caballo-resoplido'],
  burro: ['burro'], gallina: ['gallina-1', 'gallina-2', 'gallina-3'], gorriones: ['gorriones-1', 'gorriones-2', 'gorriones-3'], pez: ['pez-1', 'pez-2', 'pez-3', 'pez-4'], pezSalto: ['pez-salto'],
  piedra: ['paso-piedra-1', 'paso-piedra-2', 'paso-piedra-3', 'paso-piedra-4', 'paso-piedra-5', 'paso-piedra-6'], agua: ['paso-agua-1', 'paso-agua-2', 'paso-agua-3', 'paso-agua-4'],
  // (los cencerros grabados de las figuras de carnaval y del Zarratrako, hechos con los efectos de ElevenLabs en noviembre
  // de 2026: el autor, «estaría bien extraer sonidos para cuando se escuchen los cencerros de los personajes, de las leyendas»)
  cencerro: ['cencerro-1', 'cencerro-2', 'cencerro-3'],
  click: ['ui-click'], open: ['ui-abre'], coin: ['ui-moneda'], card: ['ui-carta'], error: ['ui-error'], magia: ['ui-magia'], fanfarria: ['ui-fanfarria'],
};
// (lo fuerte que va cada uno: los grabados vienen a −3 dB de pico; así quedan como los sintetizados, algo por encima)
const GVOL = { perro: 0.3, oveja: 0.2, vaca: 0.26, cerdo: 0.24, relincho: 0.26, resoplido: 0.3, burro: 0.26, gallina: 0.2, gorriones: 0.16, pez: 0.22, pezSalto: 0.22, click: 0.22, open: 0.22, coin: 0.2, card: 0.2, error: 0.14, magia: 0.22, fanfarria: 0.24 };
const AL_ABRIR = ['click', 'open', 'coin', 'card', 'error', 'magia', 'fanfarria', 'piedra', 'agua'], EN_PUEBLO = ['perro', 'oveja', 'vaca', 'cerdo', 'relincho', 'resoplido', 'burro', 'gallina', 'gorriones', 'pez', 'pezSalto', 'cencerro'];
export class Sound {
  constructor() {
    this.ctx = null; this.enabled = true; this.musicOn = true; this.musVol = 0.42;   // (la música, con más protagonismo: 0,32 antes; y los efectos, más bajos, sfx)
    this.listener = { x: 0, y: 0, z: 0, yaw: 0 };
    this.birdT = 1; this.bellT = 5;
  }
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // (el del arranque, index.html, si lo hay: el toque en la portada ya lo puso en marcha)
    const pre = window.__sonido?.ctx, ctx = this.ctx = pre && pre.state !== 'closed' ? pre : new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0.8; this.master.connect(ctx.destination);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.62;   // (todos los efectos y ambientes, un tercio más bajos: 0,9 antes; el autor, noviembre de 2026: «todos los sonidos son muy fuertes»)
    // (y conectados a la salida: desde el 11 de noviembre esta conexión se quedó metida al final del comentario de arriba y
    // ningún efecto del pueblo llegaba a los altavoces, solo un poco de su eco; ni los cencerros del Zarratrako y de los
    // momotxorros. El autor, 20 de noviembre: «sobre todo es muy importante que se escuchen los cencerros»)
    this.sfx.connect(this.master);
    this.musicBus = ctx.createGain(); this.musicBus.gain.value = this.musVol; this.musicBus.connect(this.master);
    // reverb sencilla
    this.verb = ctx.createConvolver(); this.verb.buffer = this.impulse(2.2); const vg = ctx.createGain(); vg.gain.value = 0.25; this.verb.connect(vg); vg.connect(this.master);
    this.noiseBuf = this.makeNoise(2);
    // río: ruido filtrado en bucle
    this.river = this.loopNoise(700, 0.9); this.river.g.gain.value = 0;
    // viento
    this.wind = this.loopNoise(300, 0.4); this.wind.g.gain.value = 0.02;
    this.startMusic();   // (su reloj, cada cuarto de segundo, también apaga el ambiente que el pueblo ya no manda: quietAmbient)
    // (las canciones: la que toca se baja la primera y suena en cuanto el navegador deja, desde el primer toque o tecla, y
    // las otras se bajan después: al cambiar de pantalla, la nueva entra sin esperar a que llegue)
    this.pistas = new Musica(ctx, this.musicBus); if (this.musicOn && MUSICA[this.mood]) this.pistas.arranca(MUSICA[this.mood]);
    // (las otras, después, y una a una: en Herri Pilota solo suena la de la pelota; en Herrizherri, pasados 25 s, cuando el
    // mapa o el pueblo ya tienen lo suyo. Antes se pedían todas al abrir, unos 12 MB, a la vez que los modelos y las
    // texturas del arranque. La que se pida antes de tiempo se baja en ese momento, pista)
    this.pistas.prepara([]);
    const resto = PILOTA_APP ? ['musica-pelota'] : [...new Set(Object.values(MUSICA))];
    this._prepT = setTimeout(() => this.pistas?.prepara(resto), PILOTA_APP ? 0 : 25000);
    // la música del paseo: frases cortas y silencio (audio/frases.js); la familia de la comarca la pone runtime.js (aire)
    this.frases = new Frases(ctx, this.master, this.verb);
    for (const k of AL_ABRIR) for (const n of GRAB[k]) carga(ctx, n);
  }
  impulse(sec) {
    const ctx = this.ctx, len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    return b;
  }
  makeNoise(sec) {
    const ctx = this.ctx, b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.5 + last * 3; }
    return b;
  }
  loopNoise(freq, q) {
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(this.sfx); src.start();
    return { src, f, g };
  }
  /** Un grabado de la lista k, al azar y sin repetir el último, en dest (si no se da, el canal de efectos con su
   *  volumen). false si aún no hay ninguno descomprimido (entonces, el sintetizado) */
  grab(k, dest, rate = 1) {
    if (!this.ctx) return false;
    const L = GRAB[k].filter(n => carga(this.ctx, n).buf); if (!L.length) return false;
    const U = this.ultG ||= {}; let n = L[Math.floor(Math.random() * L.length)]; if (L.length > 1 && n === U[k]) n = L[(L.indexOf(n) + 1) % L.length]; U[k] = n;
    if (!dest) { dest = this.ctx.createGain(); dest.gain.value = GVOL[k] ?? 0.25; dest.connect(this.sfx); }
    const s = this.ctx.createBufferSource(); s.buffer = carga(this.ctx, n).buf; s.playbackRate.value = rate; s.connect(dest); s.start(); return true;
  }
  /** ¿Hay alguno de la lista k listo para sonar? (para no crear su salida en balde) */
  hay(k) { return !!this.ctx && GRAB[k].some(n => carga(this.ctx, n).buf); }
  // posición 3D simple: atenuación + panorama
  spatial(pos, maxD = 40) {
    if (!pos) return { gain: 1, pan: 0 };
    const dx = pos.x - this.listener.x, dz = pos.z - this.listener.z, d = Math.hypot(dx, dz);
    const gain = clamp(1 - d / maxD, 0, 1) ** 1.5;
    const ang = Math.atan2(dx, dz) - this.listener.yaw;
    return { gain, pan: clamp(-Math.sin(ang), -1, 1) * 0.8 };
  }
  out(pos, maxD, vol = 1, verb = 0) {
    const ctx = this.ctx, s = this.spatial(pos, maxD);
    if (s.gain * vol < 0.005) return null;
    const g = ctx.createGain(); g.gain.value = s.gain * vol;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = s.pan; g.connect(p); p.connect(this.sfx); if (verb) { const vg = ctx.createGain(); vg.gain.value = verb; p.connect(vg); vg.connect(this.verb); } }
    else g.connect(this.sfx);
    return g;
  }
  tone(freq, dur, type, vol, dest, t0 = 0, attack = 0.005, glide) {
    const ctx = this.ctx, t = ctx.currentTime + t0;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  noiseBurst(dur, freq, q, vol, dest, t0 = 0, type = 'bandpass') {
    const ctx = this.ctx, t = ctx.currentTime + t0;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  // ---- efectos ----
  step(surf, speed) {
    if (!this.ctx) return;
    const v = 0.18 + clamp(speed / 7, 0, 1) * 0.15;
    // (sobre piedra y en el agua, pasos grabados: el empedrado de las calles y los puentes, y el chapoteo en el río)
    if ((surf === 'stone' || surf === 'water') && this.hay(surf === 'stone' ? 'piedra' : 'agua')) {
      const g = this.ctx.createGain(); g.gain.value = v * (surf === 'stone' ? 0.85 : 1.1); g.connect(this.sfx);
      if (this.grab(surf === 'stone' ? 'piedra' : 'agua', g, 0.94 + Math.random() * 0.12)) return;
    }
    const d = this.sfx;
    if (surf === 'stone') { this.noiseBurst(0.07, 1800, 1.2, v * 0.9, d); this.tone(140 + Math.random() * 30, 0.05, 'triangle', v * 0.3, d); }
    else if (surf === 'wood') { this.tone(190 + Math.random() * 40, 0.1, 'triangle', v * 0.7, d); this.noiseBurst(0.05, 900, 2, v * 0.3, d); }
    else if (surf === 'water') { this.noiseBurst(0.22, 1300, 0.7, v * 1.1, d); this.noiseBurst(0.15, 3000, 1, v * 0.5, d, 0.04); }
    else if (surf === 'leaves') { this.noiseBurst(0.16, 2600, 0.6, v * 0.9, d); }
    else if (surf === 'dirt') { this.noiseBurst(0.09, 900, 0.9, v * 0.9, d); }
    else this.noiseBurst(0.12, 2100, 0.5, v * 0.55, d);
  }
  jump() { if (this.ctx) this.noiseBurst(0.12, 1200, 0.8, 0.12, this.sfx); }
  land(v) { if (this.ctx) { this.noiseBurst(0.15, 500, 0.8, clamp(v / 10, 0.1, 0.4), this.sfx); } }
  splash(pos, v = 0.5) { if (!this.ctx) return; const o = this.out(pos, 30, v); if (o) { this.noiseBurst(0.35, 1500, 0.5, 1, o); this.noiseBurst(0.2, 3500, 1, 0.5, o, 0.05); } }
  ui(kind = 'click') {
    if (!this.ctx) return;
    if (GRAB[kind] && this.grab(kind)) return;   // (los de los menús, grabados; la foto y el habla siguen sintetizados)
    const d = this.sfx;
    if (kind === 'click') this.tone(880, 0.06, 'sine', 0.12, d);
    else if (kind === 'open') { this.tone(520, 0.08, 'sine', 0.1, d); this.tone(780, 0.1, 'sine', 0.1, d, 0.05); }
    else if (kind === 'talk') this.tone(420 + Math.random() * 200, 0.05, 'triangle', 0.05, d);
    else if (kind === 'coin') { this.tone(988, 0.08, 'square', 0.06, d); this.tone(1319, 0.25, 'square', 0.06, d, 0.07); }
    else if (kind === 'card') { [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.1, d, i * 0.07)); }
    else if (kind === 'error') this.tone(200, 0.15, 'square', 0.06, d, 0, 0.005, 150);
    else if (kind === 'photo') { this.noiseBurst(0.05, 4000, 1, 0.3, d); this.tone(1200, 0.04, 'square', 0.05, d, 0.06); }
  }
  fanfare() {
    if (!this.ctx) return;
    if (this.grab('fanfarria')) return;
    const d = this.sfx, notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((f, i) => { this.tone(f, 0.35, 'triangle', 0.14, d, i * 0.11); this.tone(f / 2, 0.35, 'sine', 0.08, d, i * 0.11); });
  }
  baa(pos) { if (!this.ctx) return; if (this.hay('oveja')) { const g = this.out(pos, 38, GVOL.oveja, 0.15); if (g) this.grab('oveja', g, 0.92 + Math.random() * 0.16); return; } const o = this.out(pos, 35, 0.5); if (!o) return; const f0 = 280 + Math.random() * 120; const osc = this.tone(f0, 0.7, 'sawtooth', 0.12, o, 0, 0.05); const lfo = this.ctx.createOscillator(); lfo.frequency.value = 22; const lg = this.ctx.createGain(); lg.gain.value = 18; lfo.connect(lg); lg.connect(osc.frequency); lfo.start(); lfo.stop(this.ctx.currentTime + 0.8); }
  oink(pos) { if (!this.ctx) return; if (this.hay('cerdo')) { const g = this.out(pos, 32, GVOL.cerdo, 0.1); if (g) this.grab('cerdo', g, 0.94 + Math.random() * 0.12); return; } const o = this.out(pos, 30, 0.5); if (!o) return; for (let i = 0; i < 2; i++) this.tone(150 + Math.random() * 40, 0.16, 'sawtooth', 0.12, o, i * 0.2, 0.02, 95); }
  // encierro: bufido de toro y retumbar de pezuñas sobre el adoquín
  snort(v = 0.6) { if (!this.ctx) return; this.noiseBurst(0.45, 380, 0.7, 0.5 * v, this.sfx, 0, 'lowpass'); this.tone(70, 0.5, 'sawtooth', 0.08 * v, this.sfx, 0.02, 0.04, 48); }
  hooves(v = 0.5) { if (!this.ctx) return; for (let i = 0; i < 4; i++) { this.noiseBurst(0.05, 160 + Math.random() * 120, 1.2, v * (0.6 + Math.random() * 0.4), this.sfx, i * 0.075); this.tone(55, 0.06, 'sine', 0.2 * v, this.sfx, i * 0.075); } }
  moo(pos) { if (!this.ctx) return; if (this.hay('vaca')) { const g = this.out(pos, 55, GVOL.vaca, 0.2); if (g) this.grab('vaca', g, 0.9 + Math.random() * 0.15); return; } const o = this.out(pos, 50, 0.6); if (!o) return; this.tone(110, 1.3, 'sawtooth', 0.14, o, 0, 0.2, 85); }
  bark(pos) { if (!this.ctx) return; if (this.hay('perro')) { const g = this.out(pos, 48, GVOL.perro, 0.12); if (g) this.grab('perro', g, 0.95 + Math.random() * 0.1); return; } const o = this.out(pos, 45, 0.7); if (!o) return; for (let i = 0; i < 2; i++) { this.tone(420, 0.1, 'square', 0.12, o, i * 0.18, 0.005, 250); this.noiseBurst(0.08, 900, 1, 0.3, o, i * 0.18); } }
  // el caballo de montar (game/montura.js): relincho al montar, algún resoplido parado y los cascos al trote y al galope
  relincho(pos) { if (!this.ctx) return; const g = this.out(pos, 60, GVOL.relincho, 0.25); if (g) this.grab('relincho', g, 0.96 + Math.random() * 0.08); }
  resoplido(pos) { if (!this.ctx) return; const g = this.out(pos, 30, GVOL.resoplido, 0.1); if (g) this.grab('resoplido', g, 0.92 + Math.random() * 0.16); }
  // (los grabados de Envato del 12 de noviembre de 2026, LICENCIAS.md: el burro de montar y el de la feria, las gallinas
  // de las casas, las bandadas de gorriones y los peces del río; sin grabado listo, no suenan)
  rebuzno(pos) { if (!this.ctx || !this.hay('burro')) return; const g = this.out(pos, 60, GVOL.burro, 0.25); if (g) this.grab('burro', g, 0.95 + Math.random() * 0.1); }
  cacareo(pos) { if (!this.ctx || !this.hay('gallina')) return; const g = this.out(pos, 24, GVOL.gallina, 0.1); if (g) this.grab('gallina', g, 0.94 + Math.random() * 0.12); }
  gorriones(pos) { if (!this.ctx || !this.hay('gorriones')) return; const g = this.out(pos, 30, GVOL.gorriones, 0.12); if (g) this.grab('gorriones', g, 0.96 + Math.random() * 0.1); }
  chapoteo(pos, salto = false) { const k = salto ? 'pezSalto' : 'pez'; if (!this.ctx || !this.hay(k)) return; const g = this.out(pos, salto ? 30 : 22, GVOL[k], 0.12); if (g) this.grab(k, g, 0.92 + Math.random() * 0.16); }
  /** Los cascos de la montura (game/montura.js): k de 0 a 1, lo rápido que va (0, parada). La grabación del galope en
   *  bucle, que se acelera con ella y se calla al paso. (Del 10 al 11 de noviembre de 2026 cada pisada se armó con trozos
   *  de la grabación, un golpe grave, eco y el sonido del suelo; el autor prefiere el de antes y se ha vuelto a él) */
  cascos(k) {
    if (!this.ctx) return; this.cascosAt = performance.now();
    if (!this.galope) { const b = carga(this.ctx, 'caballo-galope').buf; if (!b || k <= 0) return; const g = this.ctx.createGain(); g.gain.value = 0; g.connect(this.sfx); const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); this.galope = { s, g }; }
    const t = this.ctx.currentTime, v = clamp((k - 0.28) / 0.4, 0, 1) * 0.32;
    this.galope.g.gain.setTargetAtTime(v, t, 0.15); this.galope.s.playbackRate.setTargetAtTime(0.78 + clamp(k, 0, 1) * 0.36, t, 0.3);
  }
  cowbell(pos, v = 0.4) { if (!this.ctx) return; const o = this.out(pos, 45, v, 0.3); if (!o) return; const f = 520 + Math.random() * 90; this.tone(f, 0.5, 'square', 0.05, o); this.tone(f * 1.48, 0.4, 'triangle', 0.05, o); this.tone(f * 2.7, 0.2, 'sine', 0.03, o); }
  /** Los cencerros que hay que seguir para encontrar a alguien (el Zarratrako de Otsagabia, las figuras de carnaval de los
   *  demás pueblos): se oyen en todo el pueblo, más fuertes cuanto más cerca y con la dirección en cada oído, y por encima
   *  de la música. El cencerro de siempre (cowbell) solo llegaba a 45 m, a 30 m ya casi no se oía y, con la música más alta
   *  desde noviembre, quedaba tapado: el autor, 17 de noviembre de 2026, «se han eliminado cosas muy necesarias, como que
   *  se escuchen los cencerros en Ochagavía para encontrar al Zarratrako». n: golpes seguidos */
  // (desde el 20 de noviembre de 2026, el cencerro grabado y la música apartada mientras se buscan: el autor, «escucha los
  // cencerros de Zarratraco y no se escuchan los cencerros, no puedo saber hacia dónde ir». El sintetizado, si aún no está)
  cencerroGuia(pos, n = 3) {
    if (!this.ctx) return; const ctx = this.ctx, s = this.spatial(pos, 220);
    this.buscaCencerros();
    const L = GRAB.cencerro.map(k => carga(ctx, k).buf).filter(Boolean);
    const g = ctx.createGain(); g.gain.value = L.length ? 0.2 + 0.62 * s.gain : 0.26 + 1.05 * s.gain;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = s.pan; g.connect(p); p.connect(this.sfx); const vg = ctx.createGain(); vg.gain.value = 0.3 + (1 - s.gain) * 0.35; p.connect(vg); vg.connect(this.verb); } else g.connect(this.sfx);
    if (L.length) {   // (un trozo del grabado: tantos golpes como pide, uno cada 0,4 s, y un poco más agudo si está cerca)
      const b = L[(this.cenU = ((this.cenU || 0) + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length)], src = ctx.createBufferSource();
      src.buffer = b; src.playbackRate.value = (0.95 + Math.random() * 0.08) * (n >= 3 ? 1 : 1.03); src.connect(g);
      src.start(ctx.currentTime, 0, Math.min(b.duration, 0.42 * n + 0.45)); return;
    }
    const f = 540 + Math.random() * 70;
    for (let i = 0; i < n; i++) { const t = i * 0.16 + Math.random() * 0.03, k = 1 - i * 0.12;
      this.tone(f, 0.6, 'square', 0.06 * k, g, t); this.tone(f * 1.48, 0.5, 'triangle', 0.065 * k, g, t); this.tone(f * 2.71, 0.3, 'sine', 0.04 * k, g, t); this.tone(f * 0.5, 0.35, 'sine', 0.05 * k, g, t); }
  }
  /** Un cencerro grabado que se oye de cerca (n golpes, hasta 70 m), sin apartar la música: los de las figuras de carnaval
   *  que pasan, y los del desfile. false si aún no está el grabado */
  cencerroCerca(pos, n = 2, v = 0.6) {
    if (!this.ctx) return false; const L = GRAB.cencerro.map(k => carga(this.ctx, k).buf).filter(Boolean); if (!L.length) return false;
    const o = this.out(pos, 70, v, 0.25); if (!o) return true;
    const b = L[Math.floor(Math.random() * L.length)], src = this.ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = 0.92 + Math.random() * 0.14; src.connect(o);
    src.start(this.ctx.currentTime, Math.random() * 0.3, Math.min(b.duration, 0.42 * n + 0.4)); return true;
  }
  /** El rumor de cencerros de una comparsa que pasa (el desfile de momotxorros: townLeyendas.js), en bucle, a v (0 a 1);
   *  con 0 se apaga despacio. La primera vez solo lo prepara */
  bucleCencerros(v = 0) {
    if (!this.ctx) return; const b = carga(this.ctx, 'cencerros-desfile').buf;
    if (!this.cenBucle && b && v > 0) { const g = this.ctx.createGain(); g.gain.value = 0; g.connect(this.sfx); const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); this.cenBucle = { s, g }; }
    const B = this.cenBucle; if (!B) return; const t = this.ctx.currentTime;
    B.g.gain.setTargetAtTime(Math.max(0, Math.min(1, v)) * 0.55, t, v > 0 ? 0.4 : 1.2);
    if (v <= 0) { clearTimeout(B.fin); B.fin = setTimeout(() => { if (this.cenBucle === B) { try { B.s.stop(); } catch (e) { } this.cenBucle = null; } }, 5000); } else clearTimeout(B.fin);
  }
  woodpecker(pos) { if (!this.ctx) return; const o = this.out(pos, 70, 0.8, 0.5); if (!o) return; for (let i = 0; i < 16; i++) this.noiseBurst(0.025, 1400, 3, 0.5 * (1 - i / 20), o, i * 0.055); }
  bird(pos) {
    if (!this.ctx) return; const o = this.out(pos, 50, 0.1, 0.3); if (!o) return;   // (más bajo: 0,35, luego 0,2)
    const base = 2200 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 5), kind = Math.random();
    for (let i = 0; i < n; i++) {
      const t = i * (0.08 + Math.random() * 0.06);
      if (kind < 0.5) this.tone(base, 0.07, 'sine', 0.1, o, t, 0.005, base * (1.3 + Math.random() * 0.4));
      else this.tone(base * 1.2, 0.09, 'sine', 0.1, o, t, 0.005, base * 0.8);
    }
  }
  // el aleteo de una bandada de pajarillos que sale volando de golpe: muchos golpes de ala cortos y sordos, casi a la vez,
  // que se apagan mientras se alejan, y algún pío
  aleteo(pos, n = 8) {
    if (!this.ctx) return; const o = this.out(pos, 30, 0.55, 0.15); if (!o) return;
    for (let i = 0; i < n * 4; i++) { const k = i / (n * 4); this.noiseBurst(0.035 + Math.random() * 0.02, 500 + Math.random() * 900, 1.1, 0.07 * (1 - k) ** 1.4, o, k * 0.55 + Math.random() * 0.03); }
    if (Math.random() < 0.7) this.tone(3600 + Math.random() * 900, 0.06, 'sine', 0.035, o, 0.05, 0.004, 4400);
  }
  cuckoo(pos) { if (!this.ctx) return; const o = this.out(pos, 90, 0.5, 0.5); if (!o) return; for (let r = 0; r < 2; r++) { this.tone(650, 0.2, 'sine', 0.1, o, r * 0.9, 0.02, 630); this.tone(540, 0.32, 'sine', 0.1, o, r * 0.9 + 0.26, 0.02, 520); } }
  owl(pos) { if (!this.ctx) return; const o = this.out(pos, 80, 0.4, 0.6); if (!o) return; this.tone(380, 0.35, 'sine', 0.12, o, 0, 0.05, 360); this.tone(380, 0.6, 'sine', 0.12, o, 0.5, 0.05, 350); }
  // sonido propio de cada criatura: 'call' al avisar de que se mueve, 'ambient' de fondo
  creature(who, kind, pos) {
    if (!this.ctx) return; const o = this.out(pos, 70, kind === 'call' ? 0.9 : 0.55, 0.7); if (!o) return;
    if (who === 'lamia') { this.tone(620, 1.1, 'sine', 0.08, o, 0, 0.2, kind === 'call' ? 980 : 700); this.tone(930, 0.9, 'sine', 0.04, o, 0.15, 0.3, 860); }
    else if (who === 'momotxorro') { if (!this.cencerroCerca(pos, kind === 'call' ? 4 : 2, kind === 'call' ? 0.75 : 0.5)) for (let i = 0; i < (kind === 'call' ? 4 : 2); i++) this.cowbell(pos, 0.6); if (kind === 'call') this.noiseBurst(0.3, 300, 0.6, 0.35, o); }
    else { this.tone(62, kind === 'call' ? 1.2 : 0.8, 'sawtooth', 0.12, o, 0, 0.15, 48); this.noiseBurst(kind === 'call' ? 0.9 : 0.5, 180, 0.5, 0.3, o, 0, 'lowpass'); }
  }
  cricket() { if (!this.ctx) return; for (let i = 0; i < 3; i++) this.tone(4200, 0.03, 'sine', 0.015, this.sfx, i * 0.05); }
  // campana de la iglesia: tono grave con armónicos que se apagan despacio
  churchBell(n = 3) { if (!this.ctx) return; for (let i = 0; i < n; i++) { const t = i * 1.1; this.tone(392, 2.6, 'sine', 0.16, this.sfx, t, 0.004); this.tone(392 * 2.4, 1.6, 'sine', 0.06, this.sfx, t, 0.004); this.tone(392 * 0.5, 3, 'sine', 0.09, this.sfx, t, 0.01); this.tone(392 * 3.1, 0.8, 'triangle', 0.03, this.sfx, t, 0.002); } }
  magic() { if (!this.ctx) return; if (this.grab('magia')) return; [1047, 1319, 1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.06, this.sfx, i * 0.06)); }
  whoosh() { if (this.ctx) this.noiseBurst(0.4, 600, 0.4, 0.2, this.sfx, 0, 'lowpass'); }
  // público del estadio: rumor de muchas voces (ruido filtrado) que sube con las ocasiones y estalla en los goles
  crowd(v = 0.3) { if (!this.ctx) return; this.noiseBurst(1.3, 700, 0.6, 0.12 * v, this.sfx, 0, 'bandpass'); this.noiseBurst(1.1, 1500, 0.8, 0.05 * v, this.sfx, 0.1, 'bandpass'); }
  pelota(v = 1) { if (this.ctx) { this.tone(160, 0.08, 'sine', 0.3 * v, this.sfx); this.noiseBurst(0.06, 2500, 1.2, 0.5 * v, this.sfx); } }
  // ---- ambiente continuo ----
  update(dt, player, camYaw, night, inIrati, sport = false, bosque = false) {
    if (!this.ctx) return;
    // (una posición sin número, por un salto raro o un fallo, no puede romper el bucle del juego: se ignora)
    if (!Number.isFinite(player.pos.x) || !Number.isFinite(player.pos.y) || !Number.isFinite(player.pos.z)) return;
    const L = this.listener; L.x = player.pos.x; L.y = player.pos.y; L.z = player.pos.z; L.yaw = camYaw + Math.PI; this.ambAt = performance.now(); this.ambQuiet = false;
    // (en el pueblo: los animales grabados, y dos ambientes grabados en bucle, los pájaros y el pueblo, de día; en el monte
    // los pájaros más fuertes y sin pueblo; de noche, ninguno de los dos, y en los partidos nada)
    // (se bajan al pisar el pueblo por primera vez, no en los partidos ni en Herri Pilota, donde nunca suenan: eran casi
    // 1 MB que Herri Pilota bajaba en su menú)
    const enPueblo = !sport && !PILOTA_APP;
    if (enPueblo && !this.animPre) { this.animPre = true; for (const k of EN_PUEBLO) for (const n of GRAB[k]) carga(this.ctx, n); carga(this.ctx, 'caballo-galope'); }
    if (enPueblo) {
      this.pajaros ||= new Ambiente(this.ctx, this.sfx, 'ambiente-pajaros'); this.pueblo ||= new Ambiente(this.ctx, this.sfx, 'ambiente-pueblo');
      // (las ovejas y sus cencerros en un monte del País Vasco, la grabación que pasó el autor: en el monte y en las cimas, de día)
      this.ovejas ||= new Ambiente(this.ctx, this.sfx, 'ambiente-ovejas', 30);
    }
    if (this.pajaros) { const dia = clamp((0.62 - night) / 0.25, 0, 1), monte = inIrati || bosque, alto = player.pos.y > 900;
      this.pajaros.nivel(sport || alto ? 0 : dia * (monte ? 0.04 : 0.018), sport ? 0.12 : 0.8);   // (más bajos: 0,26 y 0,13 al principio, luego 0,15 y 0,075, y aún se oían demasiado)
      this.pueblo.nivel(sport || alto || monte ? 0 : dia * 0.05, sport ? 0.12 : 0.8);
      this.ovejas.nivel(sport ? 0 : dia * (alto ? 0.16 : monte ? 0.06 : 0), sport ? 0.12 : 1.5); }   // (la grabación del pueblo también es casi todo pájaros, en los agudos: de 0,24 a 0,1)
    const r = riverInfo(player.pos.x, player.pos.z);
    const wf = PLACES.waterfall, dp = wf ? Math.hypot(player.pos.x - wf.x, player.pos.z - wf.z) : 1e9;
    const rv = clamp(1 - r.edge / 30, 0, 1) ** 1.6 * 0.5 + clamp(1 - dp / 60, 0, 1) ** 1.5 * 0.7;
    if (Number.isFinite(rv)) this.river.g.gain.setTargetAtTime(sport ? 0 : rv, this.ctx.currentTime, sport ? 0.12 : 0.3);
    // (en los deportes, sin viento; y la altura solo cuenta en el monte: en los recintos de los partidos, a 2400 m, el viento sonaba a tope y parecía lluvia)
    this.wind.g.gain.setTargetAtTime(sport || player.pos.y > 900 ? 0 : 0.03 + clamp((player.pos.y - 20) / 60, 0, 0.1), this.ctx.currentTime, sport ? 0.12 : 0.5);
    // (los pájaros sueltos, los grillos y el búho, tampoco en los partidos: sonaban en el frontón entre golpe y golpe, sobre
    // todo de noche, y no eran de la pelota; el autor, 22 de noviembre de 2026: «un sonido raro»)
    this.birdT -= dt;
    if (this.birdT < 0 && !sport) {
      this.birdT = night > 0.5 ? 2 + Math.random() * 6 : (inIrati ? 0.6 : 1.2) + Math.random() * 2.5;
      const a = Math.random() * 6.28, d = 8 + Math.random() * 25;
      const p = { x: player.pos.x + Math.cos(a) * d, z: player.pos.z + Math.sin(a) * d };
      if (night > 0.5) { if (Math.random() < (inIrati ? 0.5 : 0.3)) this.owl(p); else this.cricket(); }
      else if (!this.pajaros?.listo || Math.random() < 0.08) this.bird(p);   // (con los grabados, alguno suelto alrededor, de vez en cuando)
    }
    // monte adentro, de día: de vez en cuando el tamborileo del pito negro o el cuco, lejos
    if (inIrati && night < 0.5 && !sport && (this.drumT = (this.drumT ?? 8) - dt) < 0) {
      this.drumT = (bosque ? 16 : 30) + Math.random() * 30;
      const a = Math.random() * 6.28, p = { x: player.pos.x + Math.cos(a) * 35, z: player.pos.z + Math.sin(a) * 35 };
      if (Math.random() < 0.6) this.woodpecker(p); else this.cuckoo(p);
    }
  }
  // ---- la música: la canción de cada ambiente (MUSICA), que cambia con un fundido ----
  setMood(m) { if (m && m !== this.mood) { this.mood = m; this.moodT = 0; } }
  startMusic() {
    this.mood = this.mood || 'explore'; this.musCur = this.mood;
    this.musicTimer = setInterval(() => this.musicTick(), 250);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.musicTick(); });   // (al esconderse la página, ya: el móvil puede parar los relojes antes del siguiente cuarto de segundo)
  }
  // cada cuarto de segundo, la canción que toca; al pasar a sin música o al volver, el bus se funde
  musicTick() {
    const ctx = this.ctx;
    this.quietAmbient();
    if (this.buscando && ctx.currentTime > this.buscandoHasta) { this.buscando = false;   // (ya no suenan cencerros: la música vuelve)
      if (this.musicBus && this.musicOn && this.mood !== 'none' && (this.duckUntil || 0) <= ctx.currentTime) { const g = this.musicBus.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.volMus(), t, 0.8); } }
    if (!this.musicOn || document.hidden) { this.pistas?.pausa(true); this.frases?.tick(0.25, false); return; }
    this.pistas?.pausa(false);
    // (de paseo por un pueblo no suena la canción de continuo: frases sueltas y el ambiente. La canción vuelve con lo que
    // pasa: una persecución, una leyenda de noche, un minijuego, un partido, una fiesta)
    // (ahora suena la canción del pueblo que pasó el autor; las frases sintetizadas de antes, audio/frases.js, solo si no
    // se pueden poner las grabadas: el autor no quiere música hecha por nosotros)
    const paseo = this.mood === 'explore' && !!this.paseo, grab = !!this.pistas?.ok;
    this.frases?.tick(0.25, !grab && paseo && (this.duckUntil || 0) <= ctx.currentTime, this.aire || 'media', this.volMus(), this.noche || 0);
    this.pistas?.quiere(this.mood === 'none' || (paseo && !grab) ? null : paseo ? MUSICA.paseo : MUSICA[this.mood] || MUSICA.explore);
    if (this.mood !== this.musCur) {
      this.musCur = this.mood; const g = this.musicBus.gain, t = ctx.currentTime; g.cancelScheduledValues(t);
      if (this.mood === 'none') g.setTargetAtTime(0, t, 0.35);
      else if ((this.duckUntil || 0) > t) { g.setTargetAtTime(0, t, 0.08); g.setTargetAtTime(this.volMus(), this.duckUntil, 0.4); }   // (apartada: vuelve al acabar)
      else g.setTargetAtTime(this.volMus(), t, 0.3);
    }
  }
  setMusic(on) { this.musicOn = on; if (this.musicBus) { const t = this.ctx.currentTime, g = this.musicBus.gain, d = (this.duckUntil || 0) > t; g.cancelScheduledValues(t); g.setTargetAtTime(on && !d ? this.volMus() : 0, t, 0.3); if (on && d) g.setTargetAtTime(this.volMus(), this.duckUntil, 0.4); } }
  /** Lo fuerte que va la música (0,32 lo normal): en el partido de pelota, mientras se juega, baja para que manden la
   *  pelota y la grada; en la presentación, el sorteo, las repeticiones y el final, vuelve */
  nivelMusica(v) {
    if (Math.abs(v - this.musVol) < 1e-3) return; this.musVol = v;
    if (!this.musicBus || !this.musicOn || this.mood === 'none' || (this.duckUntil || 0) > this.ctx.currentTime) return;
    const g = this.musicBus.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.volMus(), t, 0.6);
  }
  /** Lo fuerte que suena la música ahora: mientras habla el comentarista, algo más de la mitad, para que no lo tape */
  // (antes a un tercio, y en el partido, a 0,14 mientras se jugaba: con el comentarista hablando casi todo el rato, la
  // música no se oía en el iPhone. Ahora a 0,24 jugando y a 0,55 de eso cuando habla, noviembre de 2026)
  volMus() { return this.musVol * (this.hablando ? 0.55 : 1) * (this.buscando ? 0.35 : 1) * (this.asustado ? 0.12 : 1); }
  /** Mientras suenan los cencerros que hay que seguir, la música baja a un tercio para que se oigan y se sepa hacia dónde
   *  ir; vuelve sola 4 s después del último (musicTick) */
  buscaCencerros() {
    if (!this.ctx) return; this.buscandoHasta = this.ctx.currentTime + 4;
    if (this.buscando) return; this.buscando = true;
    if (!this.musicBus || !this.musicOn || this.mood === 'none' || (this.duckUntil || 0) > this.ctx.currentTime) return;
    const g = this.musicBus.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.volMus(), t, 0.25);
  }
  /** El comentarista empieza (on) o acaba de hablar: la música baja deprisa y vuelve despacio (pelota/voz.js). También
   *  lo oye el sonido del partido (pelota/audio.js, con su propio contexto), que baja el público y los aplausos */
  voz(on) {
    on = !!on; if (on === !!this.hablando) return; this.hablando = on;
    try { dispatchEvent(new CustomEvent('herrizherri-voz', { detail: on })); } catch (e) { /* sin eventos */ }
    if (!this.musicBus || !this.musicOn || this.mood === 'none' || (this.duckUntil || 0) > this.ctx.currentTime) return;
    const g = this.musicBus.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.volMus(), t, on ? 0.1 : 0.6);
  }
  /** El miedo del final de los momotxorros (townLeyendas.js), a k (0 a 1): un zumbido muy grave que va y viene, por el
   *  bus de efectos (no es música: la música es siempre la del autor, y mientras dura se queda casi fuera); con 0 se apaga
   *  despacio y a los 6 s se para */
  terror(k = 0) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime;
    if (!this.miedo && k > 0) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(this.sfx);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 150; f.Q.value = 5; f.connect(g);
      const os = [43.65, 44.2, 87.6].map((hz, i) => { const o = ctx.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = hz; o.connect(f); return o; });
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.11; lg.gain.value = 60; lfo.connect(lg); lg.connect(f.frequency); os.push(lfo);
      os.forEach(o => o.start()); this.miedo = { g, os };
    }
    const M = this.miedo; if (!M) return;
    M.k = k; M.g.gain.setTargetAtTime(k * 0.45, t, k > 0 ? 0.7 : 1.5);
    const quiere = k > 0.05;
    if (quiere !== !!this.asustado) { this.asustado = quiere;
      if (this.musicBus && this.musicOn && this.mood !== 'none' && !((this.duckUntil || 0) > t)) { const mg = this.musicBus.gain; mg.cancelScheduledValues(t); mg.setTargetAtTime(this.volMus(), t, quiere ? 0.6 : 2); } }
    clearTimeout(M.fin);
    if (k <= 0) M.fin = setTimeout(() => { if (this.miedo === M && !(M.k > 0)) { M.os.forEach(o => { try { o.stop(); } catch (e) { } }); M.g.disconnect(); this.miedo = null; } }, 6000);
  }
  /** Un latido (dos golpes sordos), para el miedo del final de los momotxorros */
  latido(v = 0.5) {
    if (!this.ctx || !(v > 0.01)) return;
    this.tone(62, 0.16, 'sine', v, this.sfx, 0, 0.006, 40); this.tone(58, 0.2, 'sine', v * 0.75, this.sfx, 0.24, 0.006, 38);
  }
  /** La música se aparta s segundos (al escuchar un instrumento en su ficha: antes sonaban los dos a la vez) y vuelve sola. */
  duck(s) {
    if (!this.musicBus) return; const t = this.ctx.currentTime, g = this.musicBus.gain;
    this.duckUntil = t + s; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.08); if (this.musicOn && this.mood !== 'none') g.setTargetAtTime(this.volMus(), this.duckUntil, 0.4);
  }
  // trueno: si el rayo cae cerca, primero un chasquido seco; luego el retumbar grave y largo, que va y viene (ruido muy
  // filtrado con varios golpes) y resuena en el eco. dist en metros: más lejos, más tarde, más grave y más flojo
  thunder(dist = 600, pan = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx, near = clamp(1 - dist / 1400, 0.2, 1), t0 = dist / 343;
    const bus = ctx.createGain(); bus.gain.value = 0.85 * near;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = pan; bus.connect(p); p.connect(this.sfx); const vg = ctx.createGain(); vg.gain.value = 0.6; p.connect(vg); vg.connect(this.verb); } else bus.connect(this.sfx);
    if (dist < 650) this.noiseBurst(0.4, 1800, 0.5, 0.45 * near, bus, t0, 'highpass');
    const t = ctx.currentTime + t0 + 0.06, dur = 4 + Math.random() * 3;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; s.playbackRate.value = 0.3 + Math.random() * 0.15;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 150 + 250 * near; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.15);
    let k = t + 0.15; for (let i = 0; i < 4; i++) { k += dur * 0.16 * (0.6 + Math.random() * 0.6); g.gain.exponentialRampToValueAtTime(0.2 + Math.random() * 0.7, k); }
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.1);
  }
  // (sutil: un rumor suave de fondo, más grave y más bajo que antes, que no tapa nada; fast, para callarla enseguida al
  // empezar un partido)
  setRain(k, fast = false) { if (!this.ctx) return; this.rainAt = performance.now(); this.rainQuiet = false; if (!this.rain && k > 0) this.rain = this.loopNoise(1900, 0.5); if (this.rain) this.rain.g.gain.setTargetAtTime(k * 0.03, this.ctx.currentTime, fast ? 0.12 : 0.6); }
  // el ambiente del pueblo (lluvia, río y viento) lo manda el pueblo en cada fotograma: si deja de mandarlo (en el menú,
  // en el fútbol desde Torneos, al salir del pueblo), se apaga solo; antes se quedaba sonando como estaba (1,5 s: un
  // tirón del pueblo en un móvil lento no lo corta)
  quietAmbient() {
    const now = performance.now(), t = this.ctx.currentTime;
    if (this.rain && !this.rainQuiet && now - (this.rainAt || 0) > 1500) { this.rainQuiet = true; this.rain.g.gain.setTargetAtTime(0, t, 0.12); }
    if (!this.ambQuiet && now - (this.ambAt || 0) > 1500) { this.ambQuiet = true; this.river.g.gain.setTargetAtTime(0, t, 0.12); this.wind.g.gain.setTargetAtTime(0, t, 0.12); this.pajaros?.nivel(0, 0.12); this.pueblo?.nivel(0, 0.12); }
    if (this.galope && now - (this.cascosAt || 0) > 400) this.galope.g.gain.setTargetAtTime(0, t, 0.1);   // (al bajarse o al salir del pueblo, los cascos se callan)
  }
  setVolume(v) { if (this.master) this.master.gain.value = v; }
}
