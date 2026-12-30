// Sonidos sintetizados: golpe de mano, frontis, bote y el público (la gente de la grada: su murmullo, el
// «¡oooh!» y el aplauso de todos a la vez, de src/crowdAudio.js). Debajo, grabados (src/audio/pistas.js): el rumor de la
// grada llena durante todo el partido y la ovación del último tanto.
import { Crowd, PUBLICO } from '../crowdAudio.js';
import { Grada, carga, efecto } from '../audio/pistas.js';
// (los golpes grabados de la pelota: la mano, el frontis, el bote y la pared izquierda, tres de cada)
const GOLPES = ['mano', 'frontis', 'bote', 'pared'];
// (cuántas variantes tiene cada golpe: la tercera de la mano llevaba en su cola una voz del vídeo, un tono de unos 450 Hz
// durante un tercio de segundo, y el autor pidió quitarla: «hay un sonido que no corresponde ni al golpe de la pelota, ni
// al golpe de pie contra el suelo», 21 de noviembre de 2026)
// (y la tercera del bote no era un bote: una nota de unos 600 Hz que dura toda la muestra, como un zumbido o el chirrido
// de una zapatilla, y sonaba en uno de cada tres botes; el autor, 22 de noviembre: «sigo escuchando un sonido raro que no
// es ningún sonido referente a la pelota». Fuera: quedan las dos que son golpe de verdad)
// (las dos de la mano, desde el 25 de noviembre, la palmada contra los tacos que eligió el autor en la página de golpes,
// tools/sonidos/golpe-mano-tacos.py: las de antes sonaban a pelota contra el frontis o el suelo, no contra la mano)
const VARIANTES = { mano: 2, frontis: 3, bote: 2, pared: 3 };
const SHARED = { ctx: null };
// (dónde empieza de verdad cada muestra de golpe, en segundos: ver golpe)
const INICIO = new WeakMap();
export class PelotaAudio {
  constructor(ctx) { this.ctx = ctx || null; this.muted = false; }
  ensure() {
    if (this.muted) return null;
    try {
      // un solo contexto de sonido para todos los partidos (el iPhone admite pocos y no se liberan solos)
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = SHARED.ctx ||= new AC(); }
      if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume?.();   // (el iPhone también lo deja «interrupted», no solo «suspended»)
      if (!this.noiseBuf && SHARED.noise && SHARED.ctx === this.ctx) this.noiseBuf = SHARED.noise;
      if (!this.noiseBuf) {
        const n = this.ctx.sampleRate * 1.2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = SHARED.noise = b;
      }
    } catch (e) { return null; }
    // (el público y los aplausos van por su bus, que baja mientras habla el comentarista: los aplausos de después de un
    // tanto, hasta 0,95 durante 4 a 7 s, tapaban la frase que lo comenta, que llega justo entonces. Antes solo bajaba la
    // música. La voz va por el sonido del juego, audio.js, con otro contexto: avisa con el evento herrizherri-voz)
    if (!this.bus && !this.stopped) {
      // (a 0,75: el público, los golpes y los aplausos sonaban demasiado fuertes al lado de la música; el autor, noviembre de 2026)
      // (y todo, por el volumen general del juego: iba derecho a la salida y la barra de «Volumen» de Ajustes no tocaba ni la grada ni los golpes —con ella a cero se seguían oyendo—. Con el volumen de serie, 0,8, suenan igual que antes: de ahí la k. 29 dic 2026)
      const S = window.__sound, M = S?.master && S.ctx === this.ctx ? S.master : null, sal = M || this.ctx.destination, k = M ? 1 / 0.8 : 1;
      this.bus = this.ctx.createGain(); this.bus.gain.value = 0.75 * k; this.bus.connect(sal);
      // (baja sin prisa, en algo menos de un segundo, y vuelve igual de suave: de golpe se notaba el corte en los aplausos)
      // (los golpes de la pelota, por su propio canal: con el comentarista solo bajan un poco. Iban por el del público y,
      // como se habla casi todo el partido, sonaban a menos de la mitad: el autor, 21 de noviembre de 2026, «no me gusta
      // cómo está en el juego ahora mismo»)
      this.golpes = this.ctx.createGain(); this.golpes.gain.value = 0.75 * k; this.golpes.connect(sal);
      // (y la charanga, por el suyo: es música de fondo y se tiene que seguir oyendo debajo del comentarista —hinchada.js—)
      this.fondo = this.ctx.createGain(); this.fondo.gain.value = 0.75 * k; this.fondo.connect(sal);
      this.alHablar = (e) => { if (!this.bus) return; const t = this.ctx.currentTime;
        for (const [n, abajo] of [[this.bus, 0.34], [this.golpes, 0.6], [this.fondo, 0.5]]) { const g = n.gain; g.cancelScheduledValues(t); g.setTargetAtTime((e.detail ? abajo : 0.75) * k, t, e.detail ? 0.28 : 0.6); } };
      addEventListener('herrizherri-voz', this.alHablar);
    }
    // (el público, desde el primer toque: murmura en la presentación y durante todo el partido)
    if (PUBLICO && !this.crowdN && !this.stopped) try { this.crowdN = new Crowd(this.ctx, this.bus); this.crowdN.setLevel(0.4); } catch (e) { console.warn('público', e); this.crowdN = null; }
    // (la grada grabada suena siempre; la sintetizada, solo con PUBLICO)
    if (!this.grada && !this.stopped) { this.grada = new Grada(this.ctx, this.bus); this.grada.nivel(0.4); carga(this.ctx, 'aplausos-final'); carga(this.ctx, 'abucheo'); for (const k of GOLPES) for (let i = 1; i <= VARIANTES[k]; i++) carga(this.ctx, `pelota-${k}-${i}`); }
    return this.ctx;
  }
  /** Cómo está la grada: callada al sacar, más metida cuanto más largo es el peloteo, encendida tras un tanto */
  mood(v, tc) { this.crowdN?.setLevel(v, tc); this.grada?.nivel(v, tc); }
  stop() { this.stopped = true; this.crowdN?.stop(0.8); this.crowdN = null; this.grada?.para(0.8); this.grada = null;
    if (this.alHablar) removeEventListener('herrizherri-voz', this.alHablar); const b = this.bus; this.bus = null; if (b) setTimeout(() => { try { b.disconnect(); } catch (e) { } }, 1500); }
  /** Un tanto: el aplauso de todo el frontón, más corto si fue un fallo (chapa, fuera, falta). El último tanto, la
   *  ovación. Fallo o acierto, solo los aplausos: sin señal propia (las dos notas de madera, cue, no gustaban), sin el
   *  «¡clonc!» de la chapa y sin la pelota, que se calla al cantarse el tanto (match.js, callada). Antes, en cada fallo
   *  sonaba también el «¡oooh!» sintetizado de la grada */
  // (abucheo: el tanto lo has perdido tú con un fallo, chapa, fuera, falta o pasa; en vez del aplauso, la grada abuchea.
  // Lo pidió el autor el 17 de noviembre de 2026: «Abucheos para fallos jugando»)
  point(clean, mine, final, big = 0, abucheo = false) {
    const c = this.ensure(); if (!c) return;
    if (final) { this.ovation(); this.mood(0.6, 0.2); return; }
    if (abucheo && this.abucheo(0.62, 3.4)) return;
    // el aplauso de todo el frontón en cada tanto (antes solo con el público sintetizado, que está apagado: el tanto
    // sonaba con la señal y nada más). Más fuerte y más largo si el tanto ha sido bueno o el peloteo largo (big, de 0 a 1)
    // (largo: de 4 a 7 segundos, que se apaga despacio. Antes duraba 2 y se cortaba enseguida)
    // (de 3 a 5 segundos, con su fundido de entrada y de salida; la frase del comentarista llega cuando ya se apaga,
    // match.js, comTanto)
    this.aplauso((clean ? (mine ? 0.75 : 0.6) : (mine ? 0.55 : 0.45)) + big * 0.3, (clean ? 3.6 : 3.0) + big * 1.6);
    // (el murmullo de la grada no sube a la vez que el aplauso: los dos juntos sonaban a un zumbido, como una vibración)
    if (!PUBLICO) return;
    const C = this.crowdN;
    if (!C?.B) { this.crowd('clap', mine ? 1 : 0.6); return; }
    C.applause(clean ? (mine ? 1 : 0.8) : (mine ? 0.85 : 0.55), clean ? 0.04 : 0.2); C.setLevel(0.55, 0.15);
  }
  /** Un aplauso de la grada: un trozo de la ovación grabada (de un sitio distinto cada vez, para que no se repita igual),
   *  de dur segundos; v, cuánto se oye. Entra con un fundido de algo más de medio segundo, se mantiene y se apaga despacio
   *  (antes entraba de golpe, en una décima, y se notaba el corte) */
  aplauso(v = 0.6, dur = 2.4) {
    const c = this.ensure(); if (!c) return; const t = c.currentTime;
    const b = carga(c, 'aplausos-final').buf;
    if (b) {
      const s = c.createBufferSource(), g = c.createGain(), off = 0.4 + Math.random() * Math.max(0, b.duration - dur - 1.5);
      const V = Math.min(0.95, v), sube = Math.min(0.75, dur * 0.22), baja = Math.max(1.2, dur * 0.5), quieto = Math.max(t + sube, t + dur - baja);
      s.buffer = b; s.connect(g); g.connect(this.bus || c.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(V, t, sube / 3);
      g.gain.setTargetAtTime(0.0001, quieto, baja / 4);
      s.start(t, off); s.stop(t + dur + 0.6);
    }
    // (si la grabación aún no ha llegado, nada: las palmas sintetizadas sonaban a ruido)
  }
  /** El aplauso del saque del tanto de partido: empieza cuando el pelotari va a sacar y sigue todo el rato, sin cortarse,
   *  hasta que golpea el saque, como en los frontones (el autor, 25 nov: «cuando el jugador va a sacar, se le aplaude
   *  todo el rato hasta que termina de sacar»; antes eran 4,2 s fijos y, si se tardaba en sacar, se apagaba). La grabación
   *  en bucle, con su fundido de entrada. Devuelve para(baja), que lo apaga en baja segundos; null si no hay grabación */
  aplausoSostenido(v = 0.72) {
    const c = this.ensure(); if (!c) return null; const b = carga(c, 'aplausos-final').buf; if (!b || b.duration < 4) return null;
    this.paraAplausoSostenido?.(0.4);
    const t = c.currentTime, s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.loop = true; s.loopStart = 0.6; s.loopEnd = b.duration - 0.6;
    s.connect(g); g.connect(this.bus || c.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(Math.min(0.95, v), t, 0.22);
    s.start(t, 0.6 + Math.random() * Math.max(0, b.duration - 4));
    const para = (baja = 1.4) => {
      if (this.paraAplausoSostenido === para) this.paraAplausoSostenido = null;
      try { const t2 = c.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t2); g.gain.setTargetAtTime(0.0001, t2, baja / 4); s.stop(t2 + baja + 0.4); } catch (e) { /* ya parado */ }
    };
    this.paraAplausoSostenido = para; return para;
  }
  /** El abucheo de la grada: un trozo de la grabación (de un sitio distinto cada vez), con su fundido de entrada y de
   *  salida, como el aplauso. Si la grabación aún no ha llegado, false: entonces suena el aplauso de siempre */
  abucheo(v = 0.6, dur = 3.2) {
    const c = this.ensure(); if (!c) return false; const t = c.currentTime;
    const b = carga(c, 'abucheo').buf; if (!b) return false;
    const s = c.createBufferSource(), g = c.createGain(), off = 0.2 + Math.random() * Math.max(0, b.duration - dur - 1.4);
    const sube = 0.35, baja = Math.max(1, dur * 0.45), quieto = t + dur - baja;
    s.buffer = b; s.connect(g); g.connect(this.bus || c.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(Math.min(0.95, v), t, sube / 3);
    g.gain.setTargetAtTime(0.0001, quieto, baja / 4);
    s.start(t, off); s.stop(t + dur + 0.6);
    return true;
  }
  /** La señal del tanto: dos notas de madera, como de txalaparta afinada, que suben si el tanto es tuyo (falla el rival
   *  o le ganas) y bajan, más suaves, si es del rival (fallas tú) */
  cue(mine) {
    const c = this.ctx, t = c.currentTime + 0.02;
    (mine ? [659, 988] : [494, 370]).forEach((f, i) => {
      const u = t + i * 0.11, g = mine ? 0.16 : 0.11;
      this.tone(u, 0.32, f, g, 'sine'); this.tone(u, 0.12, f * 2, g * 0.25, 'sine'); this.tone(u, 0.04, f * 3.01, g * 0.2, 'triangle');
    });
  }
  noise(t, dur, freq, q, gain, type = 'bandpass') {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + 0.02);
  }
  tone(t, dur, freq, gain, type = 'sine', slide = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  /** Un golpe de la pelota con su sonido de frontón: los recortados del vídeo de un frontón cubierto que pasó el autor el
   *  20 de noviembre de 2026 (la mano, el frontis, la pared y el bote), cada uno solo con su impacto, y desde el 21 de
   *  noviembre con la cola de sala de un frontón cubierto (tools/sonidos/golpes-eco.py; el autor: «el sonido de la pelota
   *  ahora mismo no está bien»: los limpios sonaban secos, sin nada de frontón), las tres variantes de cada golpe igual de
   *  fuertes. Esa tarde volvieron un rato los fabricados del 17 de noviembre
   *  (tools/sonidos/golpes-pelota.py) y por la noche el autor pidió otra vez estos: «el sonido de pelota ha vuelto al sonido
   *  que no me gustaba. El anterior había uno que sí me gustaba, que era a raíz del último vídeo que te subí». El 21 de
   *  noviembre, el autor eligió en la página de golpes la versión A, «la primera del vídeo»: los primeros que se sacaron de
   *  su vídeo (commit 3bba7287), con el sonido de sala del propio frontón, sin eco añadido. El bote suena
   *  más sordo que el frontis (su brillo, hacia 1.100 a 1.800 Hz; el del frontis, hacia 4.300): una
   *  de sus tres variantes, distinta de la anterior, algo más aguda y fuerte cuanto más fuerte el golpe. false si aún no
   *  ha llegado, y entonces suena el sintetizado de antes */
  golpe(tipo, v) {
    const c = this.ctx; if (!c) return false;
    const nv = VARIANTES[tipo] || 3; let i = 1 + Math.floor(Math.random() * nv); if (i === this['ult' + tipo]) i = (i % nv) + 1;
    const b = carga(c, `pelota-${tipo}-${i}`).buf; if (!b) return false;
    this['ult' + tipo] = i;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b;
    s.playbackRate.value = 0.95 + Math.random() * 0.07 + Math.min(1, v) * 0.04; g.gain.value = Math.min(1, v);
    // (EL GOLPE, A SU HORA: el mp3 trae delante el silencio del codificador, unos 25 a 40 ms, que Chrome quita al
    // descodificar y Safari no: en el iPhone el golpe sonaba ese rato después de verse. Se mide una vez dónde empieza de
    // verdad cada muestra y se arranca desde ahí)
    // (el umbral, la décima parte del golpe más fuerte de esos primeros 120 ms, no un valor fijo: con un 0,02 fijo, el
    // soplido de fondo ya lo pasaba y el golpe que llegaba más tarde dentro de la muestra sonaba tarde)
    // (y desde el 3 dic, el golpe de verdad, no el primer ruido: uno de los botes trae 55 ms de soplido flojo delante del
    // golpe y con la décima parte ya arrancaba ahí, así que la mitad de los botes sonaban tarde —el autor: «el sonido de la
    // pelota va con retardo también»—. Ahora, desde donde pasa de la mitad del golpe más fuerte, con 4 ms de entrada)
    let ini = INICIO.get(b);
    if (ini == null) { const d = b.getChannelData(0), n = Math.min(d.length, (b.sampleRate * 0.12) | 0); let m = 0; for (let k = 0; k < n; k++) m = Math.max(m, Math.abs(d[k])); let k = 0; while (k < n && Math.abs(d[k]) < m * 0.5) k++; ini = k >= n ? 0 : Math.max(0, k / b.sampleRate - 0.004); INICIO.set(b, ini); }
    s.connect(g); g.connect(this.golpes || this.bus || c.destination); s.start(0, ini); return true;
  }
  // mano contra la pelota: «¡pac!» seco
  hit(power = 1) { const c = this.ensure(); if (!c) return; if (this.golpe('mano', 0.62 * power)) return; const t = c.currentTime; this.noise(t, 0.06, 1900, 1.2, 0.5 * power); this.tone(t, 0.09, 190, 0.45 * power, 'sine', 0.5); }
  // pelota en el frontis: golpe con eco de pared
  front(power = 1) { const c = this.ensure(); if (!c) return; if (this.golpe('frontis', 0.72 * power)) return; const t = c.currentTime; this.noise(t, 0.08, 1200, 0.9, 0.45 * power); this.tone(t, 0.12, 140, 0.35 * power, 'sine', 0.6); this.noise(t + 0.11, 0.1, 900, 0.8, 0.08 * power); }
  // la chapa del sorteo contra el suelo: el golpe metálico al caer, un rebote y el repiqueteo de la moneda que baila
  // sobre su canto, cada vez más rápido y más flojo hasta quedarse quieta (como la chapa 3D, chapa.js). Antes eran tres
  // «¡tin!» flojos y casi no se oía
  /** La cortinilla de la repetición: un soplo corto, como el de la tele (match.js, cortinilla). */
  cortinilla() { const c = this.ensure(); if (!c) return; const t = c.currentTime + 0.01; this.noise(t, 0.36, 1500, 0.7, 0.045); this.noise(t + 0.03, 0.28, 380, 0.8, 0.05, 'lowpass'); }
  /** El golpe grave con el que cae un rótulo grande (el final del partido y la palabra de la cortinilla): dentro de «en» segundos */
  remate(en = 0.3, f = 1) { const c = this.ensure(); if (!c) return; const t = c.currentTime + en; this.tone(t, 0.42, 118, 0.2 * f, 'sine', 0.36); this.noise(t, 0.16, 420, 0.8, 0.07 * f, 'lowpass'); this.noise(Math.max(c.currentTime, t - 0.3), 0.34, 1700, 0.7, 0.035 * f); }
  moneda() {
    const c = this.ensure(); if (!c) return; const t = c.currentTime + 0.01;
    const tin = (u, g) => { this.tone(u, 0.2, 2350, g, 'sine', 0.985); this.tone(u, 0.14, 3720, g * 0.6, 'sine', 0.99); this.tone(u, 0.08, 5480, g * 0.35, 'sine'); this.noise(u, 0.025, 6000, 1.5, g * 0.9); };
    tin(t, 0.34); tin(t + 0.2, 0.2);
    let u = t + 0.34, dt = 0.085, g = 0.12;
    for (let i = 0; i < 16; i++) { tin(u, g); u += dt; dt *= 0.88; g *= 0.86; }
  }
  charco(power = 1) { const c = this.ensure(); if (!c) return; this.floor(power * 0.55); const t = c.currentTime; this.noise(t, 0.11, 820, 0.8, 0.34 * power); this.noise(t + 0.018, 0.2, 2600, 0.9, 0.13 * power); for (let i = 0; i < 4; i++) this.tone(t + 0.05 + i * 0.035 + Math.random() * 0.02, 0.05, 900 + Math.random() * 900, 0.035 * power, 'sine', 1.5); }   // (la pelota en el agua)
  floor(power = 1) { const c = this.ensure(); if (!c) return; if (this.golpe('bote', 0.42 * power)) return; const t = c.currentTime; this.noise(t, 0.05, 700, 1, 0.3 * power); this.tone(t, 0.07, 110, 0.25 * power, 'sine', 0.7); }
  wall() { const c = this.ensure(); if (!c) return; if (this.golpe('pared', 0.5)) return; this.front(0.6); }
  // la pelota en la chapa, la de abajo o las de arriba: el golpe de la plancha de metal, con su vibración que se apaga, y el
  // golpe sordo del colchón de detrás. Antes en la chapa no sonaba nada (sintetizado: mejor con una grabación de chapa)
  chapa(power = 1) {
    const c = this.ensure(); if (!c) return; const t = c.currentTime, p = Math.min(1.2, power);
    this.noise(t, 0.05, 3600, 1.1, 0.45 * p, 'highpass');
    for (const [f, g, d] of [[392, 0.2, 0.6], [1031, 0.15, 0.48], [1777, 0.1, 0.38], [2690, 0.07, 0.3], [3810, 0.045, 0.22]]) this.tone(t, d, f * (0.97 + Math.random() * 0.06), g * p, 'triangle', 0.995);
    this.tone(t, 0.12, 120, 0.32 * p, 'sine', 0.6);
    this.noise(t + 0.01, 0.42, 2400, 6, 0.05 * p);
  }
  // el golpe del «VS» de la presentación: un bombo seco con chasquido y el público que ruge (largo y más grave sonaba a trueno)
  slam() { const c = this.ensure(); if (!c) return; const t = c.currentTime; this.tone(t, 0.35, 72, 0.6, 'sine', 0.35); this.tone(t, 0.25, 110, 0.3, 'triangle', 0.5); this.noise(t, 0.12, 2600, 0.7, 0.4); if (!PUBLICO) return; if (!this.crowdN?.roar(0.55)) this.crowd('clap', 0.7); else this.crowdN.applause(0.7, 0.25); }
  // el público: «¡oooh!» y el aplauso de todo el frontón (si aún no están calculados, ruido filtrado como antes)
  crowd(kind = 'oh', k = 1) {
    const c = this.ensure(); if (!c || !PUBLICO) return; const t = c.currentTime;
    if (kind === 'clap' && this.crowdN?.applause(k)) return;
    if (kind === 'oh' && this.crowdN?.ooh(k)) return;
    if (kind === 'clap') { for (let i = 0; i < 22; i++) this.noise(t + Math.random() * 1.1, 0.04, 2400 + Math.random() * 1200, 1.5, 0.12); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(640, t + 0.5); f.Q.value = 2.5;
    g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + 1.2);
  }
  // ovación del último tanto: todo el frontón en pie y aplaudiendo, grabado (once segundos que se apagan); si aún no está
  // a punto, la sintetizada: aplausos que crecen y se apagan, y el rugido
  ovation() {
    const c = this.ensure(); if (!c) return; const t = c.currentTime;
    if (efecto(c, 'aplausos-final', this.bus || c.destination, 0.7, 0.9)) { this.grada?.nivel(0.7, 0.6); return; }
    if (!PUBLICO || this.crowdN?.ovation()) return;
    for (let i = 0; i < 160; i++) { const u = Math.random() * 4.2, k = Math.min(1, u / 0.5) * Math.min(1, (4.4 - u) / 1.4); this.noise(t + u, 0.035, 2000 + Math.random() * 1800, 1.4, 0.14 * k); }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.5); g.gain.setValueAtTime(0.2, t + 2.4); g.gain.exponentialRampToValueAtTime(0.0008, t + 4.4);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + 4.5);
  }
  whistle() { const c = this.ensure(); if (!c) return; const t = c.currentTime; this.tone(t, 0.25, 2300, 0.08, 'sine'); this.tone(t, 0.25, 2350, 0.05, 'sine'); }
}
