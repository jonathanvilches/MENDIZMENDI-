// El pueblo (game/townGame.js), sus deportes: la pelota en el frontón del pueblo, los campeonatos con su frontón de cada
// ronda, el fútbol en el campo del pueblo y en El Sadar, y la pasaka del claustro de Iruña. Son métodos de TownGame:
// townGame.js los une a su clase (util/mezcla.js), con su this.

import { KINDS, EXTRA, planOf, reglaDe, fueraDe, trinqueteDe, pelotaMenu, menuDesdePortada, frontonesMenu, playTorneoRound, sedeDe, torneo, estDe, otrosDe, torneoPanel, youBonus, yourMatch, retosMenu, retosMios, apuntaReto, eligePelotari, eligePelotariLibre, sinEmpezar, tusStats, circuitoPanel, youOut } from './torneo.js';
import { ficha } from './circuito.js';
import { destacado } from '../data/frontones.js';
import { LEVELS, esExterior, pueblosCampeonato } from '../data/levels.js';
import { PASAKA } from '../data/pasaka.js';
import { PLACES } from '../world/layout.js';
import { addXP, checkBadges, profile, saveProfile, townState } from './profile.js';
import { clubOfTown, teamOfClub } from '../futbol/clubs.js';
import { clubPanel, season as ligaSeason } from '../futbol/liga.js';
import { freeVenues, hallVenue, labrit, realVenue, IGUALES } from './fronton.js';
import { armsOfTown } from '../data/armas-navarra.js';
import { armsReady } from '../ui/escudoImg.js';
import { infoCard } from '../ui/minigames.js';
import { isEU, tr } from '../i18n.js';
import { laminaUrl } from '../ui/laminas.js';
import { fondoSuave } from '../ui/fondoSuave.js';
import { pasakaMenu, pasakaReward } from '../ui/pasaka.js';
import { pasakaVenue, playPasaka } from './pasaka3d.js';
import { showChampion } from '../ui/champion.js';
import { showPortada } from '../ui/portadaDiario.js';
import { datosPortada } from './portadaCampeon.js';
import { canchaFoto } from '../ui/frontonFotos.js';
import { guardaPortada } from './portadas.js';
import { llegaFronton } from './llegadas.js';
import { miticoDe } from '../data/frontonesMiticos.js';
import { CLUBS } from '../futbol/clubs.js';
import { COURT, rondaGrande, tantosDe } from '../pelota/rules.js';
import { PILOTA } from '../web/pilota.js';
import { tomaEnlace } from '../online/enlace.js';
import { pelotariCard } from '../ui/sportCard.js';
import { nombreTuyo } from '../ui/pelotariFig.js';
import { esc } from '../util/html.js';
import { tusCualidades, ENTRENOS, entrena } from './pelotariProgreso.js';
import { entrenoPanel, entrenoHecho } from './entrenamiento.js';
import { hayNuevos, estiloElegido, figuraNuevo, colorNuevo, tieneModeloNuevo, prestaCara } from '../pelota/estiloPelotari.js';
import { estrellaPorId } from '../data/estrellas.js';

// (las texturas que usa algo, menos lo que cuelga de salvo: sus materiales, también los mapas que van en los uniformes de
// los sombreadores propios)
function texturasDe(raiz, out = new Set(), salvo = null) {
  const dentro = (o) => { for (let x = o; x; x = x.parent) if (x === salvo) return true; return false; };
  raiz.traverse((o) => { if (salvo && dentro(o)) return; const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms) { for (const v of Object.values(m)) if (v?.isTexture) out.add(v); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u?.value?.isTexture) out.add(u.value); } });
  return out;
}
const loadFutbol = () => import('./futbol.js').then(m => m.Futbol);
const CLUBS_NAME = (id) => CLUBS[id]?.name || '';

export class PuebloDeportes {
  // el músico de la plaza enseña el instrumento de su zona (ui/instrumentos.js): habla, se toca y, si sale, carta de tradiciones
  // el canónigo del claustro enseña la pasaka (game/pasaka3d.js): habla, se juega de pareja con él en el sobreclaustro y,
  // si se gana, carta de tradiciones (ui/pasaka.js)
  async pasakaCon(a) {
    // (el toque que cierra el último diálogo no vuelve a empezar la pasaka: un respiro al salir)
    if (this.sportBusy || this.mode !== 'play' || this.elapsed < (this.pasakaCool || 0)) return;
    a.say(3); a.wave = 1.2; this.player.frozen = true; this.mode = 'mini'; this.sportBusy = true;
    try {
      await this.say(a, PASAKA.lines.ask);
      if (this.disposed) return;
      const r = await this.playPasaka(a);
      if (this.disposed || r.quit) return;
      this.player.frozen = true; this.mode = 'mini';
      const isNew = await pasakaReward(this.ui, r, { who: a.name });
      await this.say(a, r.win ? PASAKA.lines.win : PASAKA.lines.lose);
      if (r.win) { this.player.rig?.doCheer?.(); if (isNew) for (const bd of checkBadges()) await infoCard(this.ui, { icon: bd.icon, kicker: 'Nueva insignia', title: bd.name, text: bd.text, button: '¡Bien!' }); }
    } finally { if (!this.disposed) { this.player.frozen = false; this.mode = 'play'; this.sportBusy = false; a.talking = 0; this.pasakaCool = this.elapsed + 1.5; this.ui.hudVisible?.(true); } }
  }
  // el sobreclaustro: muy por encima y fuera del pueblo, como el frontón cubierto, pero al otro lado
  pasakaVenue() { return pasakaVenue(this.scene, { x: PLACES.plaza.x, z: PLACES.plaza.z + 2600 }); }
  // llegada: un plano desde el fondo de la galería, con el público ya puesto
  async pasakaIntro(V) {
    if (window.__autoWin) return;
    this.sky.flood = 1; this.sky.indoor = true; this.sky.floodCur = 1; this.ui.hudVisible?.(false); this.perro?.away?.();
    this.player.place(V.entry.x, V.entry.z, 0); this.player.frozen = true;
    try {
      const rt = this.rt, shot = async (pos, look, ms) => { this.follow.cinematic = { pos, look, t: 0, lookCur: look.clone() }; this.camera.position.copy(pos); this.camera.lookAt(look);
        const f0 = rt?.frameNo ?? 0, t0 = performance.now(); await new Promise(r => { const k = () => (performance.now() - t0 >= ms && (rt?.frameNo ?? 1e9) - f0 >= 30) || performance.now() - t0 > ms + 12000 ? r() : setTimeout(k, 50); k(); }); };
      this.ui.toast?.(tr('Sobreclaustro de la catedral · Iruña'), 'pelota', 2600);
      await shot(V.toWorld(3.2, 26.5, 4.2), V.toWorld(-0.5, 2, 1.3), 1900);
    } finally { this.follow.cinematic = null; }
  }
  /** Un partido de pasaka en el sobreclaustro con `a` de pareja: { win, g } o { quit }. stay: sin volver al pueblo al acabar. */
  async playPasaka(a, { stay = false } = {}) {
    const V = this.pasakaVenue(); if (!V) return { quit: true };
    const P = this.player, home = { x: P.pos.x, z: P.pos.z, h: P.heading };   // (adonde se vuelve: antes de la llegada al claustro)
    await this.pasakaIntro(V);
    if (this.disposed) return { quit: true };
    return await playPasaka(this, V, a, { stay, home });
  }
  // Pasaka desde el menú (sin misiones): Pamplona en modo campeonato, directo al sobreclaustro; entre partido y partido,
  // el menú de la pasaka; al salir, de vuelta a su pantalla del menú
  async pasakaOnly() {
    this.sportMode = true; this.sportBusy = true; this.ui.hudVisible(false); this.perro?.away?.();
    try {
      const a = this.canonigo;
      for (;;) {
        this.ui.hudVisible(false); this.player.frozen = true; this.perro?.away?.();
        const r = await this.playPasaka(a, { stay: true });
        if (this.disposed) return;
        if (!r.quit) await pasakaReward(this.ui, r, { who: a?.name || PASAKA.canonigo.name });
        if (this.disposed) return;
        const pick = await pasakaMenu(this.ui);
        if (this.disposed || pick !== 'again') return;
      }
    } finally { if (!this.disposed) { if (this.sky) { this.sky.flood = 0; this.sky.indoor = false; } this.onExit?.('pasaka'); } }
  }
  // un solo menú o partido a la vez (pelota o fútbol): mientras dura, nada del pueblo responde y el jugador no se mueve
  // detrás de los menús; al acabar, todo como estaba (si el pueblo se ha rehecho o se ha viajado, el nuevo manda)
  async sportGuard(fn) {
    if (this.sportBusy || this.mode !== 'play') return;
    this.sportBusy = true; this.player.frozen = true;
    try { return await fn(); }
    finally { if (!this.disposed) { this.sportBusy = false; this.player.frozen = false; this.ui.hudVisible(true); } }
  }
  // Partido de fútbol en El Sadar con la entrenadora de la cantera
  playFutbol() { return this.sportGuard(() => this.futbolSadar()); }
  async futbolSadar() {
    const a = this.coach; if (!a) return;
    this.player.frozen = true;
    try {
      const first = !this.futSeen; this.futSeen = true;
      await this.say(a, first ? ['¡Kaixo! Soy Leire, entrenadora de la cantera de Iruña. ¿Te atreves a jugar en El Sadar?',
        'Un partido once contra once en el campo de El Sadar, con porteros y árbitro. ¡Al campo!',
        'Con el balón: PASE y TIRO (mantenlo pulsado para chutar más fuerte). Sin balón: ROBO cuando se le separe del pie, o ENTRADA. ¡Aupa Iruña!'] : ['¿Otro partido? ¡La grada está llena!']);
    } finally { a.talking = 0; }
    const Futbol = await loadFutbol();
    this.futbol = new Futbol(this, this.sadar);
    const r = await this.futbol.run();
    if (r.quit) return;
    const best = (townState(profile(), this.def.id).best ||= {});
    if (r.win) { best.futbol = (best.futbol || 0) + 1; saveProfile(); }
    await this.say(a, [r.win ? `¡${r.you} a ${r.cpu}! Juegas como un rojillo de verdad.` : r.you === r.cpu ? `${r.you} a ${r.cpu}. ¡Empate! Muy buen partido.` : `${r.you} a ${r.cpu}. ¡Casi! Vuelve cuando quieras para la revancha.`]);
  }
  // Fútbol en el pueblo con el entrenador del club. Es un minijuego: la primera vez, un partido contra el equipo vecino
  // da el sello de fútbol del pasaporte; después, otro partido cuando quieras.
  playFutsal() { return this.sportGuard(() => this.futbolPueblo()); }
  async futbolPueblo() {
    const a = this.futsalCoach; if (!a) return;
    const st = (townState(profile(), this.def.id).futsal ||= { step: 0, tries: 0, sello: false });
    const town = this.def.name.split(' /')[0], club = clubOfTown(this.def.id);
    const local = club ? teamOfClub(club.id) : { name: town, short: town.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() };
    // el rival del partido del pueblo: el club vecino más parecido de la liga (o el equipo de los vecinos)
    const rivalId = club ? ligaSeason(club.id).teams[1] : null, rivalTeam = rivalId ? teamOfClub(rivalId) : null, rivalName = rivalTeam?.name || 'los vecinos';
    const Futbol = await loadFutbol();
    // (un solo fútbol, el de once, y todos los partidos en El Sadar: con sus gradas llenas es más espectacular que el
    // campo del pueblo)
    const fut = new Futbol(this, null, { campo: 'sadar', title: 'El Sadar', sub: 'Partido de fútbol', local });
    this.player.frozen = true;
    try {
      if (st.step === 0 && !st.met) {
        await this.say(a, [club ? `¡Kaixo! Entreno al equipo de ${club.name}. Aquí puedes jugar con nosotros.` : `¡Kaixo! Esta es la pista de ${town}.`,
          this.pista ? 'Tienes la Liga Navarra contra los clubes de la zona, amistosos contra cualquier club de Navarra y el partido del pueblo. Todos se juegan en El Sadar, el estadio de Iruña.' : 'Tienes la Liga Navarra contra los clubes de la zona y amistosos contra cualquier club de Navarra. Todos se juegan en El Sadar, el estadio de Iruña.',
          ...(this.pista ? [`Juega un partido contra ${rivalName}. Si ganas, te pongo el sello de fútbol en el pasaporte.`] : [])].filter(Boolean));
        st.step = this.pista ? 2 : 0; if (!this.pista) st.met = true; saveProfile();
      } else await this.say(a, [club ? `¡Aupa ${club.name}! ¿Qué jugamos hoy?` : '¿Qué jugamos hoy?']);
    } finally { a.talking = 0; }   // (el jugador sigue quieto con el menú del club delante)
    // menú del club (como en los juegos de fútbol): liga, partido del pueblo, amistoso. En la liga juegas con «tu club» (el del primer pueblo
    // en el que la empezaste); todas las jornadas, en El Sadar, desde cualquier pueblo
    const P = profile(), myClub = P.futbolClub || club?.id, S = myClub ? ligaSeason(myClub) : null;
    if (st.step === 1) st.step = 2;   // (ya no hay entrenamiento previo: directo al partido por el sello)
    const sala = !this.pista ? null : st.step === 2 ? ['sala', 'Partido por el sello', `Contra ${rivalName} · en El Sadar`] : ['sala', 'Partido de fútbol', 'En El Sadar'];
    const ligaSub = `${P.futbolClub ? CLUBS_NAME(myClub) + ' · ' : ''}en El Sadar`;
    const items = (club ? [['liga', 'Liga Navarra', ligaSub, S.j < S.rounds.length ? `Jornada ${S.j + 1} de ${S.rounds.length}` : 'Nueva temporada'], sala, ['amistoso', 'Amistoso', 'Contra cualquier club de Navarra'], ['exit', 'Salir', '']] : [sala, ['exit', 'Salir', '']]).filter(Boolean);
    const pick = club ? await clubPanel(club.id, items, `${town} · tu club`) : 'sala';
    if (pick === 'exit' || (pick === 'sala' && !this.pista)) return;
    if (pick === 'liga') {
      if (!P.futbolClub) { P.futbolClub = club.id; saveProfile(); }
      const r = await fut.liga(myClub); if (!r.quit && r.win) addXP(30);
      return;
    }
    if (pick === 'amistoso') { const r = await fut.friendly(club.id); if (r.quit) return; await this.say(a, [r.win ? `¡${r.you} a ${r.cpu}! ¡Qué partidazo!` : r.you === r.cpu ? `${r.you} a ${r.cpu}. Empate.` : `${r.you} a ${r.cpu}. La próxima, seguro.`]); return; }
    if (st.step === 2) {
      const r = await fut.match('vecinos', 'facil', 2, rivalTeam); if (r.quit) return;
      if (r.win) {
        st.step = 3; st.sello = true; addXP(60); saveProfile();
        await this.say(a, [`¡${r.you} a ${r.cpu}! Has ganado a ${rivalName}. Toma: el sello de fútbol de ${town} para tu pasaporte.`, 'Vuelve cuando quieras a jugar otro partido.']);
        this.ui.toast?.(`Sello de fútbol de ${town}`, 'balon', 2600);
      } else await this.say(a, [r.you === r.cpu ? `${r.you} a ${r.cpu}. ¡Empate! Para el sello hay que ganar: ¿la revancha?` : `${r.you} a ${r.cpu}. ¡Casi! Habla conmigo para la revancha.`]);
      return;
    }
    const r = await fut.run(); if (r.quit) return;
    await this.say(a, [r.win ? `¡${r.you} a ${r.cpu}! ¡Qué partidazo!` : r.you === r.cpu ? `${r.you} a ${r.cpu}. Empate.` : `${r.you} a ${r.cpu}. La próxima, seguro.`]);
  }
  // los pueblos del juego donde se juega el torneo de la comarca: los de la comarca y, si son pocos, los más cercanos
  comarcaVenues() { return pueblosCampeonato(this.def); }   // (data/levels.js)
  // Partido libre en el frontón del pueblo (fuera de las misiones): contra el pelotari o el anfitrión de la misión
  // (un solo menú o partido de pelota a la vez: mientras dura, el jugador quieto y sin los botones del pueblo debajo
  // del menú; al acabar, todo como estaba)
  async freePelota() {
    const a = this.pelotari || this.missions.find(M => M.type === 'pelota')?.host;
    if (!this.fronton || !a || this.mode !== 'play' || this.sportBusy) return;
    this.sportBusy = true; this.player.frozen = true;
    try {
      const first = !this.pelotaSeen; this.pelotaSeen = true;
      await this.say(a, first ? ['¡Aupa! ¿Echamos un partido de pelota a mano?', 'La pelota tiene que dar en el frontis por encima de la chapa, la raya roja. Ve al círculo verde y pulsa GOLPE cuando brille.']
        : ['¿Otro partido? ¡Vamos!']);
      a.talking = 0;
      // partido libre o el torneo de mano de la comarca (la txapela, parte de la misión de la comarca)
      const P = profile(), town = this.def.name.split(' /')[0], cm = this.comarca?.name || 'la comarca';
      const ctx = { comarca: this.def.comarca, comarcaName: cm, towns: this.comarcaVenues() };
      const you = { name: nombreTuyo(), town };
      this.ui.hudVisible(false);
      // (el partido libre, en el frontón que elijas: de primeras, el de la plaza, que es donde estás)
      const S0 = this.sedes(), sel = { sedes: S0, sede: this.fronton.court.labrit ? 'labrit' : S0.libre ? 'cubierto' : 'plaza' };   // (sin pared izquierda en la plaza, de entrada el cubierto)
      const pick = await pelotaMenu(torneo(you, ctx), town, torneo(you, ctx, false, 'parejas'), sel, torneo(you, ctx, false, 'cuatro'), EXTRA.map(k => torneo(you, ctx, false, k)), torneo(you, ctx, false, 'trinquete'));
      if (this.disposed || pick === 'exit') return;
      if (pick.startsWith('t:')) return await this.pelotaTorneo(a, ctx, pick.slice(2));   // (los campeonatos inventados)
      if (pick === 'torneo') return await this.pelotaTorneo(a, ctx);
      if (pick === 'torneoParejas') return await this.pelotaTorneo(a, ctx, 'parejas');
      if (pick === 'torneoCuatro') return await this.pelotaTorneo(a, ctx, 'cuatro');
      if (pick === 'torneoTrinquete') return await this.pelotaTorneo(a, ctx, 'trinquete');
      if (pick === 'retos') return await this.pelotaRetos(a, sel);
      if (pick === 'entrenar') return await this.pelotaEntreno(a, sel);
      if (pick === 'frontones') return await this.pelotaFrontones(a);
      const v = await this.venueListo(sel.sede); await this.venuePrep(v);
      if (this.disposed) return;
      const r = await v.play(this, a, { ...(v === this.fronton ? {} : { returnTo: this.fronton }), intro: (m) => llegaFronton(this, v, m), camara: pick === 'camara',   // (con la cámara: la pelota en casa)
        ...(pick === 'rey' ? { rey: true, comp: isEU() ? 'Pistako erregea' : 'El rey de la pista' } : {}) });   // (el rey de la pista: pelota/reyPista.js)
      if (this.disposed) return;   // (el pueblo se rehízo durante el partido: el fondo de los campeonatos ya es del nuevo)
      this.sportBackdrop(false);
      if (r.quit || r.error) return;
      const best = (townState(profile(), this.def.id).best ||= {});
      if (r.win) { best.pelota = (best.pelota || 0) + 1; saveProfile(); }
      this.player.frozen = true;
      await this.say(a, [r.win ? `¡${r.you} a ${r.cpu}! Juegas como un pelotari de verdad. Vuelve cuando quieras.` : `${r.you} a ${r.cpu}. ¡Casi! Aquí estaré para la revancha.`]);
    } finally { if (!this.disposed) { this.sportBusy = false; this.player.frozen = false; a.talking = 0; this.sportBackdrop(false); this.ui.hudVisible(true); if (this.rt?.quality === 'low') freeVenues(); } }   // (de vuelta al pueblo, en el móvil, sin los frontones de los campeonatos)
  }
  // Los retos del frontón (torneo.js retosMenu; pelota/game.js): eliges uno, se juega en el frontón elegido y, al
  // acabar, de vuelta a los retos con tu marca apuntada; con «Volver», al menú de pelota (o al pueblo)
  async pelotaRetos(a, sel) {
    for (;;) {
      const k = await retosMenu(); if (!k || this.disposed) return;
      const v = await this.venueListo(sel.sede); await this.venuePrep(v);
      if (this.disposed) return;
      const r = await v.play(this, a, { ...(v === this.fronton && !this.sportMode ? {} : { returnTo: this.fronton }), stay: this.sportMode, comp: 'Reto del frontón', intro: (m) => llegaFronton(this, v, m),
        mode: 'rally', reto: k, retoMejor: retosMios()[k]?.n || 0 });
      this.trasPartido();   // (en el móvil, el frontón del partido fuera de la memoria en cuanto acaba: fronton.js freeVenues)
      if (this.disposed) return;
      this.sportBackdrop(true);
      if (r.reto) { apuntaReto(r.reto); saveProfile(); }
    }
  }
  // EL ENTRENAMIENTO (game/entrenamiento.js): eliges qué cualidad entrenas; la velocidad, la precisión y la agilidad, con su
  // ejercicio en el frontón elegido (los retos: el peloteo, la diana y las dejadas), que cuenta según las estrellas; la fuerza,
  // en el gimnasio, sin partido. Al acabar, lo que ha subido, y otra vez al entrenamiento; con «Volver», al menú de pelota.
  // Si dejas el ejercicio a medias, no cuenta ni gasta el entrenamiento del día
  async pelotaEntreno(a, sel) {
    const P = profile(), yo = { nombre: nombreTuyo(), town: this.def.name.split(' /')[0] };
    for (;;) {
      const q = await entrenoPanel(yo); if (!q || this.disposed) return;
      let estrellas = 0;
      const reto = ENTRENOS[q]?.reto;
      if (reto) {
        const v = await this.venueListo(sel.sede); await this.venuePrep(v);
        if (this.disposed) return;
        const r = await v.play(this, a, { ...(v === this.fronton && !this.sportMode ? {} : { returnTo: this.fronton }), stay: this.sportMode, comp: isEU() ? 'Entrenamendua' : 'Entrenamiento', intro: (m) => llegaFronton(this, v, m),
          mode: 'rally', reto, retoMejor: retosMios()[reto]?.n || 0 });
        this.trasPartido();   // (en el móvil, el frontón del partido fuera de la memoria en cuanto acaba: fronton.js freeVenues)
        if (this.disposed) return;
        this.sportBackdrop(true);
        if (r.quit || r.error || !r.reto) continue;
        apuntaReto(r.reto); estrellas = r.reto.estrellas || 0;
      }
      const res = entrena(q, estrellas); saveProfile();
      if (res) { await entrenoHecho(res, yo); if (this.disposed) return; }
    }
  }
  // Campeonato de pelota desde el menú (sin misiones): el frontón del pueblo elegido con su menú de pelota (partido
  // libre o torneo por la txapela, todos los partidos aquí, sin viajar). Al salir del menú, de vuelta al inicio
  /** En Campeonatos solo el frontón con lo que lo rodea: ni vecinos, ni animales, ni bosque, ni las casas a más de 60 m
   *  de la cancha (las de alrededor se quedan: en los frontones de calle el público está en sus balcones). Para jugar a
   *  pelota no hacen falta, el pueblo aquí es solo el decorado y al salir se suelta entero; así la tarjeta gráfica no
   *  llega a cargarlo. En el iPhone la imagen se perdía al empezar el partido o al volver al menú (octubre de 2026) */
  soloFronton() {
    if (!this.fronton || this.soloCancha) return;
    this.soloCancha = { keep: this.pelotari || this.missions.find(M => M.type === 'pelota')?.host };
    try { this.rt?.nature?.campeonato(); } catch (e) { console.warn('campeonato', e); }
    if (this.rt?.fauna) this.rt.fauna.visDist = 0;
    try {
      // (y si el pueblo juega a cubierto, levels.js esExterior, ninguna: aquí no se juega ningún partido)
      const C = this.fronton.toWorld(0, COURT.L / 2), R = esExterior(this.def.id) ? 60 : -Infinity, town = this.scene.children.find(o => o.name === 'town');
      // (fuera de la escena y sin su memoria gráfica, si llegó a subirse; el pueblo no vuelve a usarse)
      const fuera = [];
      if (town) for (const m of [...town.children]) { const s = m.geometry?.boundingSphere; if (s && Math.hypot(s.center.x - C.x, s.center.z - C.z) - s.radius > R) { town.remove(m); m.geometry.dispose(); fuera.push(m); } }
      // (y sus texturas, si ya no las usa nada de lo que queda: antes solo se soltaba la geometría)
      if (fuera.length) { const usadas = texturasDe(this.scene); for (const m of fuera) for (const t of texturasDe(m)) if (!usadas.has(t)) t.dispose(); }
      // (y la del explorador, 2048 × 2048, que en el campeonato no sale: se subía en el primer dibujo tapado y se quedaba
      // en la tarjeta gráfica todo el campeonato, 21 MB de los 92 del partido del Labrit con el perfil del iPhone, 19 de
      // noviembre de 2026. Si vuelve a dibujarse, three.js la sube otra vez)
      const yo = this.player?.obj;
      if (yo) { const usadas = texturasDe(this.scene, new Set(), yo); for (const t of texturasDe(yo)) if (!usadas.has(t)) t.dispose(); }
    } catch (e) { console.warn('campeonato: casas', e); }
    // y en el móvil, lo que queda (el frontón, sin el personaje del jugador, que no juega aquí), subido ya a la tarjeta
    // poco a poco mientras se elige partido: así no llega todo de golpe en la entrada a la cancha (rt.subePoco). Los
    // modelos de los pelotaris, no: si el rival es una chica, el del colorado no se usaba y ocupaba 5 MB
    if (this.rt?.quality === 'low' && this.rt.subePoco) this.rt.subePoco(this.scene, false, new Set([this.player?.obj].filter(Boolean)));
  }
  // En el pueblo, el pelotari junto al frontón te invita al campeonato de la comarca: el que elijas (Manomanista, Parejas,
  // Cuatro y Medio o Trinquete); si te apuntas, se va a jugarlo (main.js: solo el frontón, con su cuadro ya abierto) y, al acabar,
  // vuelves aquí, a la puerta del frontón. En el pueblo no se juega a pelota: cada partido, en un frontón distinto
  async invitaCampeonato() {
    const a = this.pelotari; if (!a || this.campeonato || this.disposed) return;
    const P = profile(), cm = this.comarca?.name || 'la comarca'; let kind = null;
    a.say?.(2);
    await this.say(a, [`¡Aupa${P.name ? ', ' + P.name : ''}! Se está jugando el campeonato de pelota de ${cm}.`,
      { text: '¿Te apuntas? Cada partido, en un frontón distinto, y la final en el Labrit de Iruña; el de trinquete, en los trinquetes. ¿En cuál?', choices: ['Manomanista', 'Parejas', 'Cuatro y Medio', 'Trinquete', 'Ahora no'],
        onChoice: (j) => { kind = ['mano', 'parejas', 'cuatro', 'trinquete'][j] || null; return kind ? [] : ['Cuando quieras, aquí estaré.']; } }]);
    if (!kind || this.disposed) return;
    const e = this.fronton?.entry || this.player.pos, c = this.fronton?.toWorld?.(0, 12);
    this.onExit?.('pueblo', { pelota: this.def.id, torneo: kind, vuelta: { id: this.def.id, x: e.x, z: e.z, h: c ? Math.atan2(c.x - e.x, c.z - e.z) : this.player.heading } });
  }
  async sportOnly(o = {}) {
    this.sportMode = true; this.sportBusy = true; this.ui.hudVisible(false);
    this.soloFronton();
    this.perro?.away?.();   // (en el campeonato no hace falta el perro: ni saluda ni avisa entre partido y partido)
    const a = this.pelotari || this.missions.find(M => M.type === 'pelota')?.host;
    this.sportBackdrop(true);
    try {
      if (!this.fronton || !a) return;
      const e = this.fronton.entry, c = this.fronton.toWorld(0, 12);
      this.player.place(e.x, e.z, Math.atan2(c.x - e.x, c.z - e.z)); this.follow.snap(this.player);
      const P = profile(), town = this.def.name.split(' /')[0], cm = this.comarca?.name || 'la comarca';
      const ctx = { comarca: this.def.comarca, comarcaName: cm, towns: this.comarcaVenues() };
      // (el frontón cubierto ya no se monta ni se compila antes de enseñar el menú: se hace antes del partido, venuePrep, como
      // lo demás del frontón. El menú esperaba a esto; el autor, el 19 de noviembre de 2026: «tarda muchísimo»)
      // (desde el pueblo, apuntado por el pelotari: derecho al cuadro del campeonato elegido; al salir, de vuelta al pueblo)
      if (o.torneo) { this.vuelta = o.vuelta || null; await this.pelotaTorneo(a, ctx, o.torneo); return; }
      // (se perdió la imagen jugando un campeonato —el móvil, sin memoria— y se ha vuelto a montar todo: al mismo campeonato, con la ronda por jugar; src/main.js)
      if (o.seguir) { setTimeout(() => { if (!this.disposed) this.ui.toast?.(isEU() ? 'Irudia galdu da une batez. Partida berriro hasiko da.' : 'La imagen se ha perdido un momento. El partido vuelve a empezar.', 'pelota', 4200); }, 900);
        if (o.seguir === 'circuito') await this.pelotaCircuito(a, ctx); else await this.pelotaTorneo(a, ctx, o.seguir); if (this.disposed) return; }
      for (;;) {
        // (entre partido y partido, el jugador quieto en la puerta del frontón y sin el perro, que vuelve al acabar
        // cada partido; delante, el fondo de los campeonatos: el pueblo no se ve ni se dibuja)
        this.ui.hudVisible(false); this.player.frozen = true; this.perro?.away?.(); this.sportBackdrop(true);
        const you = { name: nombreTuyo(), town };
        // (el frontón del partido libre, a elegir: el de la plaza, el cubierto, el Labrit u otro pueblo; se recuerda)
        const S = this.sedes(), sel = { sedes: S, sede: S.includes(P.pelotaSede) ? P.pelotaSede : this.fronton.court.labrit ? 'labrit' : S.libre ? 'cubierto' : S[0], otro: true, onSede: (k) => { P.pelotaSede = k; saveProfile(); } };
        // (con el enlace de un amigo en la dirección, derechos a su sala)
        const enlace = PILOTA && !(typeof __TIENDA__ !== 'undefined' && __TIENDA__) ? tomaEnlace() : null;
        this.enMenu = true;   // (en el menú de pelota, y no en un campeonato ni en un partido: si falta una parte del juego, aquí sí se puede cargar la versión nueva; web/update.js)
        const pick = enlace ? 'amigo' : await pelotaMenu(torneo(you, ctx), town, torneo(you, ctx, false, 'parejas'), sel, torneo(you, ctx, false, 'cuatro'), EXTRA.map(k => torneo(you, ctx, false, k)), torneo(you, ctx, false, 'trinquete'));
        this.enMenu = false;
        // (en Herri Pilota, «Volver» lleva a su portada y el juego sigue aquí detrás; con «Jugar», otra vez el menú: src/main.js)
        if (pick === 'exit' && window.__pilotaVolver && !this.disposed) { this.sportBackdrop(true); await window.__pilotaVolver(); menuDesdePortada(); if (this.disposed) return; continue; }
        if (this.disposed || pick === 'exit') return;
        if (pick === 'circuito') { await this.pelotaCircuito(a, ctx); if (this.disposed) return; continue; }   // (el camino a los grandes: game/circuito.js)
        if (pick.startsWith('t:')) { await this.pelotaTorneo(a, ctx, pick.slice(2)); if (this.disposed) return; continue; }   // (los campeonatos inventados)
        if (pick.startsWith('otro:')) { if (pick.slice(5) !== this.def.id) { this.luego = { pelota: pick.slice(5) }; return; } continue; }
        if (pick === 'torneo' || pick === 'torneoParejas' || pick === 'torneoCuatro' || pick === 'torneoTrinquete') { await this.pelotaTorneo(a, ctx, pick === 'torneoParejas' ? 'parejas' : pick === 'torneoCuatro' ? 'cuatro' : pick === 'torneoTrinquete' ? 'trinquete' : 'mano'); if (this.disposed) return; continue; }
        if (pick === 'retos') { await this.pelotaRetos(a, sel); if (this.disposed) return; continue; }
        if (pick === 'entrenar') { await this.pelotaEntreno(a, sel); if (this.disposed) return; continue; }
        if (pick === 'frontones') { await this.pelotaFrontones(a); if (this.disposed) return; continue; }
        // (con qué pelotari juegas este partido, como elegir equipo antes de un amistoso: el anillo de «Elige tu pelotari»,
        // torneo.js; con «Volver», al menú. Antes solo salía al empezar un campeonato nuevo)
        // (EL REY DE LA PISTA, pelota/reyPista.js: como el partido libre, pero un tanto por duelo contra una fila de rivales)
        // (EL UNO CONTRA UNO —27 dic 2026—: la sala dice quién es el segundo y con qué juega cada uno —game/salaDos.js—; el partido, como el libre, sin elegir
        // nivel ni contar para tu marca: es entre dos personas)
        if (pick === 'dos') { const { salaDos } = await import('./salaDos.js'), { segundoMando, nombresDos } = await import('../mando/mando.js'), J2 = await salaDos(); if (this.disposed) return; if (!J2) continue;
          const nomDos = isEU() ? 'Bat baten aurka' : 'Uno contra uno';
          await this.preparando(this.nombreSede(sel.sede), { yo: this.cartaYo(null), comp: nomDos });
          const hv2 = await this.venueListo(sel.sede); await this.venuePrep(hv2); if (this.disposed) return;
          nombresDos(nombreTuyo(), J2.name);
          await hv2.play(this, a, { returnTo: this.fronton, comp: nomDos, stay: true, intro: (m) => llegaFronton(this, hv2, m), yo: null, dos: J2, rivalName: J2.name, level: 'normal', fixedLevel: true });
          nombresDos(); segundoMando(false); this.trasPartido(); if (this.disposed) return; this.preparando(false); this.sportBackdrop(true); continue; }
        if (pick === 'amigo') { await this.pelotaAmigo(a, sel, enlace); if (this.disposed) return; continue; }
        const reyP = pick === 'rey', reyN = isEU() ? 'Pistako erregea' : 'El rey de la pista';
        const yoP = await eligePelotariLibre(you, pick === 'camara' ? (isEU() ? 'Pilota etxean' : 'Pelota en casa') : reyP ? reyN : (isEU() ? 'Partida librea' : 'Partido libre'));
        if (this.disposed) return; if (yoP === undefined) continue;
        // (el fondo sigue delante mientras se preparan los pelotaris: lo quita el vuelo de la llegada; antes se veía al
        // jugador quieto en la puerta del frontón hasta que empezaba el partido)
        await this.preparando(this.nombreSede(sel.sede), { yo: this.cartaYo(yoP), comp: pick === 'camara' ? (isEU() ? 'Pilota etxean' : 'Pelota en casa') : reyP ? reyN : (isEU() ? 'Partida librea' : 'Partido libre') });
        const hv = await this.venueListo(sel.sede); await this.venuePrep(hv);
        if (this.disposed) return;
        // (al acabar, de vuelta al menú de pelota sin pasar por el pueblo: el resultado ya se ha visto en la cancha)
        const r = await hv.play(this, a, { returnTo: this.fronton, comp: pick === 'camara' ? (isEU() ? 'Pilota etxean' : 'Pelota en casa') : reyP ? reyN : (isEU() ? 'Partida librea' : 'Partido libre'), stay: true, intro: (m) => llegaFronton(this, hv, m), camara: pick === 'camara', yo: yoP, rey: reyP });   // (con la cámara: la pelota en casa)
        this.trasPartido();   // (en el móvil, el frontón del partido fuera de la memoria en cuanto acaba: fronton.js freeVenues)
        if (this.disposed) return;   // (si el pueblo se rehízo durante el partido, el fondo ya es del nuevo: no se toca)
        this.preparando(false); this.sportBackdrop(true);
        if (r.quit || r.error) continue;
        const best = (townState(profile(), this.def.id).best ||= {});
        if (r.win) { best.pelota = (best.pelota || 0) + 1; saveProfile(); }
      }
    } finally { if (!this.disposed) this.onExit?.('sports', this.luego || (this.vuelta ? { vuelta: this.vuelta } : null)); }   // (de vuelta a Torneos, de donde se vino, al frontón de otro pueblo o, si te apuntaste en el pueblo, a él; si el pueblo se rehízo, el nuevo sigue)
  }
  /** Fondo de los menús de los campeonatos de pelota: la lámina del frontón, desenfocada bajo el morado de los
   *  deportes, a pantalla completa. Antes, entre menú y menú se veía el pueblo y su frontón de la calle, que en los
   *  campeonatos no pinta nada; además, con él delante el pueblo no se dibuja (runtime: covered). Solo en Campeonatos. */
  sportBackdrop(on, force = false, ya = false) {
    // (fuera de Campeonatos, solo el velo de ir al cubierto o al Labrit, force; cualquier otro, lo quita)
    if (!this.sportMode && !force) on = false;
    let el = document.querySelector('.sport-bg');
    if (!el && on) {
      el = document.createElement('div'); el.className = 'sport-bg gx-bg';
      // (la lámina ya reducida, ui/fondoSuave.js, sin filtro: con el desenfoque de CSS el carrusel de campeonatos iba a
      // 1-4 fotogramas por segundo; si no se puede reducir, la de siempre con su filtro)
      const u = laminaUrl('dep-fronton'); if (u) { const i = document.createElement('i'); el.appendChild(i);
        fondoSuave(u, { ancho: 32, saturacion: 1.1 }).then(d => { i.style.backgroundImage = `url("${d}")`; i.classList.add('suave'); }).catch(() => { i.style.backgroundImage = `url("${u}")`; }); }
      document.body.appendChild(el);
    }
    // (ya: delante al momento, sin fundido; el siguiente cambio ya funde)
    if (el && ya) { el.classList.add('ya'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('ya'))); }
    el?.classList.toggle('on', !!on);
    this.rt?.checkCover?.();   // (al quitarlo, el frontón cubierto se dibuja ya: sin un momento de la imagen vieja)
  }
  // PREPARANDO EL FRONTÓN (29 nov 2026; el autor, con el recorrido delante: «el flujo tampoco [está bien]»). Entre elegir
  // el pelotari y la llegada a la cancha se montan el frontón y el partido, y la pantalla se quedaba varios segundos con el
  // fondo borroso y nada encima, como si se hubiera colgado. Ahora, sobre ese fondo, la pelota que bota y «Preparando el
  // frontón…», con su nombre si lo tiene. Lo quita la llegada (llegadas.js) o, si el partido no llega a empezar, quien
  // vuelve al menú (preparando(false))
  async preparando(nombre = '', cara = null) {
    // (LA RONDA, EN GRANDE: cuartos, semifinal y final. El autor, 15 dic 2026: «Quiero que se vea en grande si son cuartos de final o semifinales
    // o la final. Aumenta más esa tipografía porque es importante, si es un partido importante». Antes, «MANOMANISTA · FINAL» en una línea
    // pequeña encima del VS; ahora, el campeonato pequeño y, debajo, la ronda en letras grandes y doradas, pelota/rules.js rondaGrande)
    const compRonda = (c) => { const L = String(c || '').replace(/[<>&"]/g, '').split(/\s+·\s+/).filter(Boolean), r = rondaGrande(L[L.length - 1], isEU());
      return r ? `<small>${L.slice(0, -1).join(' · ')}</small><strong class="sb-ronda">${r}</strong>` : L.length ? `<small>${L.join(' · ')}</small>` : ''; };
    if (nombre === false) { document.querySelector('.sport-bg')?.classList.remove('prep'); return; }
    this.sportBackdrop(true, true);
    const el = document.querySelector('.sport-bg'); if (!el) return;
    let m = el.querySelector('.sb-prep'); if (!m) { m = document.createElement('div'); m.className = 'sb-prep'; m.setAttribute('role', 'status'); el.appendChild(m); }
    const eu = isEU(), limpio = (t) => String(t || '').replace(/[<>&"]/g, ''), n = limpio(nombre).replace(/^Front[oó]n\s+(de\s+la\s+|del\s+|de\s+)?/i, '');   // (sin «Frontón» delante: ya lo dice su etiqueta)
    // CARA A CARA, como la pantalla de carga de los juegos de fútbol (29 de noviembre de 2026; el autor: «sigue la identidad
    // visual del FIFA», el diseño D): tu carta a la izquierda y la del rival a la derecha, el VS en medio con el campeonato
    // y el frontón, y debajo la barra mientras se monta. Si el rival aún no se sabe (partido libre, Frontones: lo sortea el
    // partido), su carta va boca abajo. Antes, una pelota botando y el nombre del frontón. Las figuras, fijas: mientras se
    // monta el frontón el móvil va justo (sin data-an, la animada)
    // (con el pelotari nuevo, su figura en las dos cartas, como en El Circuito y en el cuadro: la tuya con tu camiseta y la del
    // rival con la otra; con una leyenda o un pelotari de la plantilla, la suya)
    // (12 dic 2026: el rival, con la figura nueva solo si ya tiene su modelo; si no, la misma que en el panel de antes del partido —la de
    // su carta, ui/pelotariFig.js—. El autor mandó dos capturas de Uxue, aún sin modelo: en el panel salía con su ilustración y aquí con
    // la figura de otra pelotari nueva, de recambio)
    // (el invitado de un partido contra un amigo va de colorado: su carta, a la derecha, como en la sala)
    const inv = !!cara?.invitado, iz = inv ? cara.rival : cara?.yo, de = inv ? cara.yo : cara?.rival, nv = hayNuevos() && estiloElegido() === 'nuevo', cYo = colorNuevo(), figN = (p) => (nv && !p.fig && (p.yo || p.amigo || tieneModeloNuevo(p.name)) ? figuraNuevo(!!p.yo !== inv ? cYo : cYo === 'rojo' ? 'azul' : 'rojo', p.name, !!p.yo) : undefined);
    const carta = (p, side) => (p ? pelotariCard({ figura: (p.yo || p === cara?.rival) ? figN(p) : undefined, name: p.name, town: p.town, stats: p.stats, semilla: p.semilla, side, w: 160, bonus: p.bonus || 0, tag: 'span', lang: eu ? 'eu' : 'es', premium: !!p.fig, fig: p.fig, yo: !!p.yo })
      : pelotariCard({ name: '?', lock: true, side, w: 160, tag: 'span' })).replace(/ data-an="[^"]*"/g, '');
    m.innerHTML = `<div class="sb-cara"><div class="sb-lado azul" data-notr>${carta(iz, 'azul')}<em>${esc(String(iz?.name || nombreTuyo()).split(/[,·]/)[0].trim())}</em></div>
      <div class="sb-vs">${compRonda(cara?.comp)}<b>VS</b>${n ? `<span class="sb-fr"><i>${eu ? 'Frontoia' : 'Frontón'}</i><span data-notr>${n}</span></span>` : ''}</div>
      <div class="sb-lado rojo" data-notr>${carta(de, 'rojo')}<em>${cara?.rival?.amigo ? esc(String(de.name).split(/[,·]/)[0].trim()) : eu ? 'Aurkaria' : 'Rival'}</em></div></div>
      <div class="sb-carga"><span>${eu ? 'Frontoia prestatzen…' : 'Preparando el frontón…'}</span><i><em></em></i></div>`;
    el.classList.add('prep');
    // (que se pinte antes de ponerse a montar, que eso tiene el hilo ocupado un rato; las entradas y la barra son
    // transformaciones, que siguen moviéndose aunque el hilo esté ocupado)
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  /** Tu carta para el cara a cara: el pelotari con el que juegas (yo: { name, town, stats, estrella } de «Elige tu
   *  pelotari») o el tuyo */
  cartaYo(yo = null, bonus = 0) {
    if (yo) { const E = estrellaPorId(yo.estrella); return { name: yo.name, town: yo.town, stats: yo.stats, fig: E?.rareza ? E.name : E?.base, bonus: yo.bonus ?? 0 }; }
    return { name: nombreTuyo(), town: this.def.name.split(' /')[0], stats: tusCualidades(), yo: true, bonus };
  }
  /** El nombre del frontón de cada sede, para el cara a cara */
  nombreSede(k, fuera = null) {
    const town = this.def.name.split(' /')[0];
    return k === 'labrit' ? 'Labrit' : k === 'cubierto' ? (isEU() ? `${town} · estalia` : `Cubierto de ${town}`) : k === 'plaza' ? town : k === 'fuera' && fuera ? (isEU() ? `${fuera.name} · estalia` : `Cubierto de ${fuera.name}`) : '';
  }
  /** EL CIRCUITO (game/circuito.js): su pantalla, con la escalera, el torneo que te ha tocado y el escalafón; «Jugar» abre
   *  el cuadro de ese torneo y sus partidos, en su frontón; al acabarlo (o caer), cuenta lo que has sacado y sortea otro */
  async pelotaCircuito(a, ctx) {
    const P = profile(), town = this.def.name.split(' /')[0], yo = { name: nombreTuyo(), town };
    for (;;) {
      this.ui.hudVisible(false); this.player.frozen = true; this.sportBackdrop(true);
      let T = torneo(yo, ctx, false, 'circuito');
      // (eliminado: lo que queda del cuadro se juega solo, para que el torneo acabe y los demás sumen lo suyo)
      if (!T.done && youOut(T)) { for (let i = 0; i < 6 && !T.done; i++) playTorneoRound(T); }
      const act = await circuitoPanel(T);
      if (this.disposed || act === 'exit') return;
      if (act === 'siguiente') { torneo(yo, ctx, true, 'circuito'); continue; }
      if (act.startsWith('ficha:')) { ficha(act.slice(6)); continue; }   // (campeón de Segunda: firmas con una empresa y pasas a primera)
      await this.pelotaTorneo(a, ctx, 'circuito'); if (this.disposed) return;
    }
  }
  // el torneo entero se juega en este frontón (los rivales vienen aquí): el del pueblo elegido en Campeonatos o el
  // del pueblo en el que estás
  async pelotaTorneo(a, ctx, kind = 'mano') {
    const P = profile(), town = this.def.name.split(' /')[0], pairs = kind === 'parejas';
    const yo = { name: nombreTuyo(), town };
    let T = torneo(yo, ctx, false, kind), played = false;
    this.enTorneo = kind;
    try {
      for (;;) {
        this.ui.hudVisible(false); this.player.frozen = true; this.sportBackdrop(true);   // (con el cuadro del torneo delante, nada del pueblo debajo)
        // (el torneo del Circuito, acabado o ya sin ti: de vuelta a su pantalla, que cuenta lo que has sacado)
        if (kind === 'circuito' && (T.done || youOut(T))) return;
        // (antes de la primera ronda de un campeonato nuevo, con qué pelotari lo juegas: como elegir equipo en el FIFA)
        if (sinEmpezar(T) && !T.elegido) { await eligePelotari(T, yo); if (this.disposed) return; }
        // (las ferias se juegan enteras en su frontón: sin elegir sede; data/frontonesMiticos.js o el Labrit)
        const tq = KINDS[kind]?.trinquete, SEDE = KINDS[kind]?.sede, sel = { sedes: tq || SEDE ? [] : this.sedes() }, act = await torneoPanel(T, town, sel);
        if (this.disposed || act === 'exit') return;   // (el pueblo se rehízo mientras tanto: este torneo ya no sigue)
        if (act === 'pick') { await eligePelotari(T, yo); continue; }
        if (act === 'new') { T = torneo(yo, ctx, true, kind); continue; }
        if (act === 'sim') { playTorneoRound(T); continue; }
        const m = yourMatch(T);
        // (sin vídeo de entrada: el de los dos pelotaris chocando el puño se quitó a petición del autor, 21 de noviembre de
        // 2026, «no me gusta nada, elimínala»; queda la carga de siempre hasta que salen los pelotaris)
        // (en el frontón elegido para este partido; si no, en el que le toca a la ronda, distinto del de la anterior: el
        // del pueblo, su cubierto o el cubierto de otro pueblo; la final, en el Labrit de Iruña)
        // (el Torneo de Trinquete, en el trinquete de verdad de su ronda: trinqueteDe)
        const sedeK = tq ? 'trinquete' : sedeDe(T, m, this.sedes()), MIT = SEDE && SEDE !== 'labrit' ? (miticoDe(SEDE) || destacado(SEDE)) : null;   // (o uno de los de verdad del catálogo: el del torneo del Circuito)
        await this.preparando(MIT?.nombre || (SEDE === 'labrit' ? 'Labrit' : tq ? '' : this.nombreSede(sedeK, fueraDe(T))), {
          yo: T.yo ? this.cartaYo({ name: T.yo.name, town: T.yo.town, stats: tusStats(T), estrella: T.yo.estrella, bonus: youBonus(T) }) : this.cartaYo(null, youBonus(T)),
          rival: { name: pairs ? m.rival.mates[0] : m.rival.name, town: m.rival.town, stats: m.stats, bonus: ((m.rival.lv || 2) - 2) * 3 },
          comp: `${(KINDS[kind] || KINDS.mano).name} · ${m.round}` });
        const venue = tq ? this.realVenue(trinqueteDe(T, m)) : SEDE === 'labrit' ? this.labritVenue() : MIT ? this.realVenue(MIT) : await this.venueListo(sedeK, fueraDe(T));
        await this.venuePrep(venue);
        if (this.disposed) return;
        // (por parejas: juegas con tu compañero contra el delantero y el zaguero rivales)
        // (stay: del partido, al cuadro del torneo, sin volver al pueblo entre ronda y ronda)
        // (tu resultado, apuntado en cuanto se acaba el partido —alAcabar, pelota/match.js finPartido—: si el juego se cierra después, en la
        // despedida, las repeticiones o el panel del final, ya cuenta. Y una sola vez)
        let apuntado = false;
        const apunta = (x) => { if (apuntado || this.disposed) return; apuntado = true; if (x.color) T.tuColor = x.color; T.remonta = !!(x.win && x.remonta); playTorneoRound(T, x.you, x.cpu); };
        const r = await venue.play(this, a, { alAcabar: apunta, target: m.target, level: m.level, rivalName: `${pairs ? m.rival.mates[0] : m.rival.name} (${m.rival.town})`, fixedLevel: true, returnTo: this.fronton, rivalStats: m.stats, stay: true,
          pairs: pairs ? { partner: m.partner, rivalMate: m.mate } : null, rivalTown: m.rival.townId ? { id: m.rival.townId, name: m.rival.town } : null,
          comp: `${(KINDS[kind] || KINDS.mano).name} · ${m.round}`, final: m.round === 'Final', youBonus: youBonus(T),
          rivalBonus: ((m.rival.lv || 2) - 2) * 3, intro: (pm) => llegaFronton(this, venue, pm), cuatro: reglaDe(kind) === 'cuatro',
          yo: T.yo ? { name: T.yo.name, town: T.yo.town, stats: tusStats(T) } : null,   // (el pelotari con el que juegas el campeonato, si no es el tuyo)
          camp: { kind, ronda: m.round, fase: m.ri / Math.max(1, planOf(T).length - 1), fuera: sedeK === 'fuera', est: estDe(T, m), otros: otrosDe(T, m),
            titulo: (KINDS[kind] || KINDS.mano).full, donde: KINDS[kind]?.donde || (KINDS[kind]?.global ? 'Navarra' : ctx.comarcaName) } });   // (titulo y donde: el rótulo de la entrega de la txapela, pelota/ceremonia.js)   // (el campeonato y la ronda, si se juega en el frontón del rival y cómo llegas, para los comentarios: comenta.js)
        this.trasPartido();   // (en el móvil, el frontón del partido fuera de la memoria en cuanto acaba: fronton.js freeVenues)
        if (this.disposed) return;   // (si el pueblo se rehízo durante el partido, el fondo ya es del nuevo: no se toca)
        this.preparando(false); this.sportBackdrop(true);
        played = true;
        if (r.quit && r.later) continue;   // («Ahora no» antes de empezar: de vuelta al cuadro del torneo, de donde se vino)
        // (si el partido no se pudo montar o falló jugando, de vuelta al cuadro sin apuntar nada: antes contaba como un
        // 0 a 0 perdido o te sacaba del torneo al pueblo, «se me sale solo de la partida»)
        if (r.error) { this.ui.toast?.(isEU() ? 'Partidak ezin izan du jarraitu. Saiatu berriro.' : 'El partido no ha podido seguir. Vuelve a intentarlo.', 'pelota', 3200); continue; }
        if (r.quit) return;   // (salir del partido es salir: de vuelta al pueblo, no al panel del torneo otra vez)
        // (el color con que jugaste —el de tu carta de campeón—, si lo ganaste remontando —lo cuenta Edurne en el partido siguiente, torneo.js
        // estDe— y el resultado: si no se apuntó ya al acabar el partido)
        apunta({ color: r.color, win: r.win, remonta: r.remonta, you: r.you, cpu: r.cpu });
        if (T.done && T.players[T.champion].you) {
          P.txapelas = (P.txapelas || 0) + 1; addXP(150); saveProfile();
          this.player.rig.doCheer?.(); this.particles.confetti?.(this.player.pos, 120);
          // la portada de «El Frontis», con tu foto de campeón en el frontón de la final (22 dic 2026); en Herriz Herri, donde se juega con el
          // explorador y no hay fotos, la gran celebración de siempre: la txapela baja, confeti, fuegos y el frontón en pie
          const D = datosPortada(T, { txapelas: P.txapelas, color: r.color || T.tuColor }), lugar = tq ? trinqueteDe(T, m) : MIT;
          if (D) { const cancha = [lugar && 'fr-' + lugar.id, sedeK === 'labrit' ? '' : sedeK === 'fuera' ? `${fueraDe(T, m.ri)?.id}-cubierto` : `${this.def.id}-${sedeK}`, 'pamplona-labrit'].find(k => canchaFoto(k)); guardaPortada(D, cancha); await showPortada({ ...D, sound: this.sound, fondo: canchaFoto(cancha) }); }
          else if (pairs) {
            if (!r.ceremonia) await showChampion({ kind: 'pelota', kicker: `${KINDS.parejas.full} · ${ctx.comarcaName}`, title: '¡Txapeldunak!', name: T.players[T.champion].name, sub: `La txapela de parejas de ${ctx.comarcaName} es vuestra. Llevas ${P.txapelas} ${P.txapelas === 1 ? 'txapela' : 'txapelas'}. Zorionak!`, score: `Final · ${r.you} – ${r.cpu}`, sound: this.sound, button: 'Ponerme la txapela' });
          } else {
            const gran = KINDS[kind]?.global, donde = KINDS[kind]?.donde || (gran ? 'Navarra' : ctx.comarcaName);   // (el acontecimiento del año, de toda Navarra)
            // (la txapela de cada uno de toda Navarra con su nombre: antes todos decían la Gran Txapela)
            const suTx = KINDS[kind]?.evento ? 'La Gran Txapela de Navarra' : gran ? `La txapela ${/^Feria/.test(KINDS[kind].full) ? 'de la' : 'del'} ${KINDS[kind].full}` : `La txapela de ${donde}`;
            // (si ya se le ha visto subir al podio con la txapela y la copa en el frontón, pelota/ceremonia.js, sin la de antes)
            if (!r.ceremonia) await showChampion({ kind: 'pelota', kicker: gran ? KINDS[kind].full : `${(KINDS[kind] || KINDS.mano).full} · ${donde}`, title: '¡Txapeldun!', name: T.yo?.name || P.name || 'Campeón', sub: `${suTx} es tuya. Llevas ${P.txapelas} ${P.txapelas === 1 ? 'txapela' : 'txapelas'}. Zorionak!`, score: `Final · ${r.you} – ${r.cpu}`, sound: this.sound, button: 'Ponerme la txapela' });
          }
        }
        // (sin charla en el pueblo entre ronda y ronda: el cuadro del torneo ya dice si sigues, la ronda que viene y dónde)
      }
    } finally { this.enTorneo = ''; if (played && !this.sportMode && !this.disposed) this.perro?.release?.(); }   // (el perro, que se quedó en casa durante el torneo, vuelve al acabar)
  }
  // el frontón de un partido: el de la plaza (el de la calle del pueblo, cada uno de su comarca), el cubierto o el Labrit
  // (en Iruña, el de la calle ya es el Labrit)
  // (fuera: el cubierto de otro pueblo, { id, name } de torneo.js fueraDe)
  // CONTRA UN AMIGO, CADA UNO EN SU CASA (28 dic 2026; online/salaAmigo.js y online/partidoOnline.js). Los dos cargan el mismo frontón: el Labrit o el cubierto del pueblo
  // del que invita —la plaza de un pueblo solo la tiene quien está en él—. El partido, como el uno contra uno: sin nivel y sin contar para la marca de nadie
  async pelotaAmigo(a, sel, enlace = null) {
    const { salaAmigo } = await import('../online/salaAmigo.js'), lab = sel.sede === 'labrit', donde = lab ? { k: 'labrit' } : { k: 'cubierto', id: this.def.id };
    const s = await salaAmigo({ donde, lugar: this.nombreSede(lab ? 'labrit' : 'cubierto'), tantos: tantosDe(5), enlace }); if (this.disposed) { s?.red.fin(); return; } if (!s) return;
    const eu = isEU(), comp = eu ? 'Lagun baten aurka' : 'Contra un amigo', otro = s.donde.k === 'cubierto' && s.donde.id !== this.def.id ? LEVELS.find(l => l.id === s.donde.id) : null, sede = s.donde.k === 'labrit' ? 'labrit' : otro ? 'fuera' : 'cubierto';
    try {
      prestaCara(s.otro.nombre, s.otro.aspecto);
      await this.preparando(otro ? (eu ? `${otro.name.split(' /')[0]} · frontoi estalia` : `Frontón cubierto de ${otro.name.split(' /')[0]}`) : this.nombreSede(sede), { yo: { ...this.cartaYo(null), stats: IGUALES, semilla: '' }, rival: { name: s.otro.nombre, stats: IGUALES, semilla: '', amigo: true }, invitado: !s.red.sede, comp });
      const hv = await this.venueListo(sede, otro ? { id: otro.id, name: otro.name } : null); await this.venuePrep(hv); if (this.disposed) return;
      await hv.play(this, a, { returnTo: this.fronton, comp, stay: true, intro: (m) => llegaFronton(this, hv, m), yo: null, dos: { ...s.otro, red: s.red, tantos: s.tantos }, rivalName: s.otro.nombre, level: 'normal', fixedLevel: true });
    } catch (e) { console.warn('[amigo]', e); } finally { prestaCara(); s.red.fin(); }
    this.trasPartido(); if (this.disposed) return; this.preparando(false); this.sportBackdrop(true);
  }
  // (los frontones para jugar aquí: el del pueblo solo si tiene su entorno, levels.js esExterior; si no, el cubierto y el Labrit)
  // (libre: el del pueblo es una plaza libre, sin pared izquierda; en los campeonatos va el último, torneo.js sedeRonda)
  sedes() { const S = this.fronton?.court.labrit ? ['labrit', 'cubierto'] : esExterior(this.def.id) ? ['plaza', 'cubierto', 'labrit'] : ['cubierto', 'labrit']; S.libre = this.fronton?.court?.tipo === 'plaza'; return S; }
  // (igual, pero con el escudo de ese pueblo ya cargado: si no, la pared izquierda del cubierto de otro pueblo salía con
  // el escudo dibujado de antes y no con el del autor; el del pueblo en el que estás ya lo carga main.js al entrar)
  async venueListo(sede, fuera = null) {
    const otro = sede === 'fuera' && fuera ? fuera.id : null, A = otro && armsOfTown(otro);
    if (A) await Promise.race([armsReady(A.id), new Promise(r => setTimeout(r, 4000))]);
    return this.venueDe(sede, fuera);
  }
  venueDe(sede, fuera = null) {
    const otro = sede === 'fuera' && fuera ? LEVELS.find(l => l.id === fuera.id) : null;
    if (otro) return this.hallVenue(otro);
    // (en un campeonato que no se juega en el pueblo, el frontón del pueblo es solo el sitio de espera: fronton.js anclaFronton)
    const F = this.fronton?.ancla ? null : this.fronton;
    if (this.fronton?.court.labrit) return sede === 'cubierto' ? this.hallVenue() : F || this.labritVenue();
    return sede === 'plaza' && F ? F : sede === 'labrit' ? this.labritVenue() : this.hallVenue();
  }
  // ir al cubierto o al Labrit: el pueblo se tapa (el velo de los campeonatos) mientras se preparan los pelotaris y el
  // jugador va allí (el cielo y las sombras van con él); la llegada, con el partido ya montado (llegadas.js), es quien
  // quita el velo. Al de la plaza, donde ya estás, solo el velo: si no, al elegir en el menú se veía un momento la calle
  async venuePrep(v) {
    if (window.__autoWin) return;
    this.sportBackdrop(true, true);
    await this.rt?.preparaDiferido?.();   // (lo que el menú de los campeonatos no esperó: compilar el frontón y su primer dibujo, tapado; runtime.js, diferir)
    // (en el móvil, solo el frontón que se va a usar: fronton.js. En Herri Pilota, en todos los dispositivos: desde que cada ronda tiene su frontón, en el ordenador se
    // quedaban montados los de las rondas de antes, unos 48 MB de imágenes más en cada una. 28 dic 2026)
    if (this.rt?.quality === 'low' || PILOTA) freeVenues(v);
    if (v === this.fronton) return;
    await this.rt?.warm?.(v.court.group);   // (sus sombreadores, antes de verlo: si no, la llegada se quedaba congelada un momento)
    if (this.disposed) return;
    this.sky.flood = 1; this.sky.indoor = true; this.sky.floodCur = 1; this.ui.hudVisible?.(false); this.perro?.away?.();
    this.player.place(v.entry.x, v.entry.z, 0); this.player.frozen = true;
  }
  // AL ACABAR UN PARTIDO DE LOS CAMPEONATOS (15 dic 2026; el autor, con un iPhone 12: «cuando acaba el partido se reinicia el juego»). En el
  // móvil, el frontón del partido —sus texturas, su grada y su público, unos 190 MB entre la gráfica y la memoria— se quedaba montado
  // detrás del menú hasta el partido siguiente, y el menú cargaba encima sus portadas: el iPhone se quedaba sin memoria y Safari recargaba
  // la página. Ahora se suelta en cuanto se vuelve al menú (el siguiente partido lo monta otra vez, con «Preparando el frontón…»)
  trasPartido() { if (this.rt?.quality === 'low' && !this.disposed) freeVenues(); }
  // el frontón Labrit: muy por encima del pueblo y fuera de sus límites (solo se ve por dentro y en la llegada)
  labritVenue() { return labrit(this.scene, { x: PLACES.plaza.x + 2600, z: PLACES.plaza.z }); }
  // «Frontones» (pelota a mano): eliges un frontón de verdad (torneo.js frontonesMenu) y juegas en él un partido libre; al
  // acabar, de vuelta a la lista, hasta «Volver». La plaza libre, sin pared izquierda; el trinquete, con su red, su
  // tejadillo y su pared derecha (pelota/physics.js y court.js); el Labrit, el de siempre
  async pelotaFrontones(a) {
    for (;;) {
      this.ui.hudVisible(false); this.player.frozen = true; this.sportBackdrop(true, true);
      const F = await frontonesMenu();
      if (this.disposed || !F) { if (!this.disposed && !this.sportMode) this.sportBackdrop(false); return; }
      // (y con qué pelotari: «Elige tu pelotari»; con «Volver», otra vez a los frontones)
      const yoP = await eligePelotariLibre({ name: nombreTuyo(), town: this.def.name.split(' /')[0] }, F.nombre);
      if (this.disposed) return; if (yoP === undefined) continue;
      await this.preparando(F.nombre, { yo: this.cartaYo(yoP), comp: isEU() ? 'Partida librea' : 'Partido libre' });
      const v = F.id === 'labrit' ? this.labritVenue() : this.realVenue(F);
      await this.venuePrep(v);
      if (this.disposed) return;
      const r = await v.play(this, a, { returnTo: this.fronton, comp: F.nombre, stay: true, intro: (m) => llegaFronton(this, v, m), yo: yoP });
      this.trasPartido();   // (en el móvil, el frontón del partido fuera de la memoria en cuanto acaba: fronton.js freeVenues)
      if (this.disposed) return;
      this.preparando(false); this.sportBackdrop(true, true);
      if (r.error) this.ui.toast?.(isEU() ? 'Partidak ezin izan du jarraitu. Saiatu berriro.' : 'El partido no ha podido seguir. Vuelve a intentarlo.', 'pelota', 3200);
    }
  }
  // (el frontón de verdad elegido en «Frontones»: aparte, como el cubierto, por el otro lado del pueblo)
  realVenue(F) { return realVenue(this.scene, { x: PLACES.plaza.x, z: PLACES.plaza.z - 2600 }, F); }
  // el frontón cubierto del pueblo (los campeonatos): también muy por encima y fuera de sus límites, al otro lado
  hallVenue(def = this.def) { return hallVenue(this.scene, { x: PLACES.plaza.x - 2600, z: PLACES.plaza.z }, def); }
}
