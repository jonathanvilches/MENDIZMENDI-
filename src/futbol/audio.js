// Sonidos del fútbol, sintetizados: golpeo según la potencia, toques de conducción, postes, red y silbato del árbitro. Y,
// grabados (src/audio/pistas.js), el rumor del estadio lleno, el grito de gol y, como en la pelota, la gente aplaudiendo,
// silbando y animando («aplausos-final»): un trozo en cada parada, poste o remate, tras cada gol y al final de cada parte,
// y entera al ganar el partido. Usa el contexto de audio del juego si lo hay.
import { Grada, carga, efecto } from '../audio/pistas.js';
export class FutbolAudio {
  constructor({ ctx = null, out = null } = {}) {
    try { this.ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    if (!this.ctx) return;
    this.own = !ctx;
    const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = 0.9; this.out.connect(out || c.destination);
    const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = w * 0.6 + b * 2; }
    this.noise = buf;
    this.level = 0.25; this.target = 0.25;
    this.grada = new Grada(c, this.out); this.grada.nivel(0.4); carga(c, 'gol'); carga(c, 'aplausos-final');
  }
  resume() { if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {}); }
  tone(f, dur, type = 'sine', vol = 0.2, t0 = 0, glide = null) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + t0;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  hiss(dur, f, q, vol, t0 = 0, type = 'bandpass') {
    const c = this.ctx; if (!c) return; const t = c.currentTime + t0;
    const s = c.createBufferSource(); s.buffer = this.noise; const bf = c.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bf); bf.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  kick(power = 10) { const k = Math.min(1, power / 28); this.tone(150, 0.12, 'sine', 0.25 + 0.4 * k, 0, 55); this.hiss(0.05, 1800 + 1200 * k, 1, 0.25 + 0.5 * k); }
  touch() { this.tone(120, 0.06, 'sine', 0.1, 0, 70); this.hiss(0.03, 1200, 1, 0.06); }
  post() { this.tone(980, 0.5, 'triangle', 0.28); this.tone(1490, 0.35, 'triangle', 0.16); this.hiss(0.08, 4000, 2, 0.25); }
  net() { this.hiss(0.45, 1400, 0.5, 0.35, 0, 'lowpass'); this.hiss(0.25, 3200, 0.8, 0.12, 0.03); }
  board() { this.tone(90, 0.12, 'square', 0.12, 0, 60); this.hiss(0.08, 700, 1, 0.15); }
  /** Silbato: n = 1 corto (saque, falta), 2 dos cortos, 3 largo (final de parte) */
  whistle(n = 1) {
    const c = this.ctx; if (!c) return;
    const blow = (t0, dur) => {
      const t = c.currentTime + t0, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = 2750; lfo.frequency.value = 32; lg.gain.value = 120; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.02); g.gain.setValueAtTime(0.16, t + dur - 0.04); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.out); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    };
    if (n === 3) { blow(0, 0.28); blow(0.36, 0.28); blow(0.72, 0.9); } else if (n === 2) { blow(0, 0.18); blow(0.26, 0.18); } else blow(0, 0.35);
  }
  /** Un aplauso de la grada, grabado (la gente aplaudiendo, silbando y animando de la pelota): un trozo de un sitio
   *  distinto cada vez, de dur segundos y v de fuerte, que entra y se apaga con un fundido; t0, cuánto espera */
  aplauso(v = 0.5, dur = 3, t0 = 0) {
    const c = this.ctx; if (!c) return false; const b = carga(c, 'aplausos-final').buf; if (!b) return false;
    const t = c.currentTime + t0, s = c.createBufferSource(), g = c.createGain(), off = 0.4 + Math.random() * Math.max(0, b.duration - dur - 1.5);
    const V = Math.min(0.9, v), sube = Math.min(0.75, dur * 0.22), baja = Math.max(1.2, dur * 0.5), quieto = Math.max(t + sube, t + dur - baja);
    s.buffer = b; s.connect(g); g.connect(this.out);
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(V, t, sube / 3); g.gain.setTargetAtTime(0.0001, quieto, baja / 4);
    s.start(t, off); s.stop(t + dur + 0.6); return true;
  }
  /** La ovación entera del final (al ganar el partido): todo el estadio en pie */
  ovacion() { if (this.ctx && efecto(this.ctx, 'aplausos-final', this.out, 0.65, 0.9)) this.bump(1, 6); }
  /** Una ocasión (una parada, un poste o un remate): un aplauso corto de la grada */
  ooh() { this.aplauso(0.42, 2.6); this.bump(0.75, 1.4); }
  /** el gol del equipo propio: el estadio entero gritándolo, grabado, y detrás la gente que
   *  sigue aplaudiendo y animando mientras se apaga el grito */
  gol() { if (this.ctx && efecto(this.ctx, 'gol', this.out, 0.5)) this.bump(1, 6); this.aplauso(0.6, 5.5, 2.2); }
  /** aplauso de toda la grada (el final de cada parte, una buena parada, el gol del rival): k de 0 a 1 */
  clap(k = 1) { this.aplauso(0.3 + 0.4 * k, 2.4 + 2 * k); }
  bump(v, secs) { this.target = Math.max(this.target, v); this.bumpT = secs; }
  update(dt, tension = 0.25) {
    if (!this.ctx) return;
    if ((this.bumpT -= dt) <= 0) this.target = tension;
    this.level += (this.target - this.level) * Math.min(1, dt * 2.5);
    // (el murmullo de la grada: el estadio lleno siempre suena, y sube con las ocasiones y los goles)
    if (Math.abs(this.level - (this.crL ?? -1)) > 0.02) { this.crL = this.level; this.grada?.nivel(0.3 + this.level * 0.5, 0.25); }
  }
  dispose() {
    if (!this.ctx) return;
    this.grada?.para(0.6);
    try { this.out.disconnect(); } catch (e) { }
    if (this.own) this.ctx.close?.();
  }
}
