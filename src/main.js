// HERRIZHERRI · Navarra pueblo a pueblo
// Arranque: centro de mando (hub) + motor 3D que carga cada localidad con sus misiones.
import { montadaDebajo } from './ui/encima.js';
import { verdeDe } from './ui/temaVerde.js';   // (el color que toca: en Herri Pilota, el verde de cada morado; ui/temaVerde.js)
import './util/migra.js';   // (lo primero: lo guardado con el nombre de antes pasa al de ahora)
import './util/tactil.js';   // (<html class="tactil"> en el móvil y la tableta: los controles de pantalla)
import './util/tele.js';   // (en una pantalla grande, la interfaz crece con ella)
import './util/giro.js';   // (al girar el móvil, se vuelve a medir la pantalla hasta que da la medida nueva)
import './util/fantasma.js';   // (los clics fantasma del móvil: el clic de un toque no cae en lo que aparece al levantar el dedo)
import './util/informe.js';   // (en el artefacto de claude.ai, el informe en directo para Claude: errores y fluidez)
import * as THREE from 'three';
// muchas piezas llaman a toNonIndexed() sobre geometría que ya lo es: three.js devuelve la misma y avisa en la consola
// (decenas de avisos al arrancar). Mismo resultado, sin el aviso.
{ const tni = THREE.BufferGeometry.prototype.toNonIndexed; THREE.BufferGeometry.prototype.toNonIndexed = function () { return this.index === null ? this : tni.call(this); }; }
// tipografías incrustadas: el juego funciona igual sin conexión
// (Lilita One y Nunito 600, 700, 800, 900 y 700 cursiva, la voz del narrador: src/ui/fonts.css, solo en WOFF2)
import './hojas.js';   // (los estilos, todos y en su orden)
import * as HF from './world/heightfield.js';
import * as LAYOUT from './world/layout.js';
import * as COLISION from './world/colliders.js';
import * as NAV from './world/nav.js';
import { TOWN as TOWN_B } from './world/townBuilder.js';
import { PLACES } from './world/layout.js';
import { esc } from './util/html.js';
import { LANDMARKS } from './world/landmarks.js';
import { Runtime } from './engine/runtime.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { UI } from './ui.js';
import { vigilaEncaje } from './ui/encaje.js';
import { pilotaInicio } from './web/pilota.js';
import { aHerriPilota, vueltaDePelota } from './web/desdeHerriz.js';
import { isDidactico } from './util/modo.js';
import { profile, saveProfile, townState, checkBadges, salazarState, townProgress } from './game/profile.js';
import { missionSlots, edadDe } from './data/edad.js';
import { levelById, LEVELS, sedeDePueblo, esExterior } from './data/levels.js';
import { rotulo, quitaRotulo } from './ui/rotulo.js';
import { iconSVG } from './ui/icons.js';
import { townImg } from './assets.js';
import { armsReady } from './ui/escudoImg.js';
import { armsOfTown } from './data/armas-navarra.js';
import { laminaUrl, laminaById, focoDe, focoPortada, portadaDe } from './ui/laminas.js';
import { videoDe } from './ui/videos.js';
import COMARCAS from './data/comarcas.json';
import { preloadNpcs, juecesListos } from './actors/npcGlb.js';
import { animalsSettled } from './actors/animalGlb.js';
import { preloadFood } from './world/products3d.js';
import { avatarPortrait } from './ui/portraits.js';
import { releaseOffscreen, setOffscreenHost } from './util/offscreen.js';
import { loadStore, queueMode } from './util/store.js';
import { startI18n, isEU } from './i18n.js';
import { startVerMas } from './ui/vermas.js';
import { cartasVivas, continuidad } from './ui/motion.js';
import { watchUpdates, adelanta, falloDeModulo, recargaPorModulo, paginaNueva, puedeRecargarSola, apuntaRecarga } from './web/update.js';
import { startHD } from './web/hd.js';
import { startVercel } from './web/vercel.js';
import { sencillo } from './util/sencillo.js';
import './util/accesible.js';   // (textos grandes y alto contraste: las clases de <body>, desde el principio)
import { apuntaPerdida } from './util/diag.js';
import { calidadOrdenador, apuntaGpu, fijaCalidad, gpuNombre } from './util/gpu.js';
import { sonidosInterfaz } from './audio/interfaz.js';
import { sueltaCerca } from './actors/vecinoCerca.js';
import { clave, PILOTA } from './util/clave.js';

const q = new URLSearchParams(location.search);
// el código de jugar en los pueblos (Otsagabia y los demás, con la pelota, las misiones y los minijuegos) va en archivos
// aparte: el menú arranca sin él, se descarga cuando el navegador está desocupado (más abajo, idle) y, si aún no está, al
// entrar en un pueblo, mientras se monta (antes iba todo en el archivo principal, 2,8 MB)
const juego = () => Promise.all([import('./game/game.js'), import('./game/townGame.js')]);
// (en la carga de un pueblo, sin consejo de juego: el autor, 26 nov, «no me gusta lo del consejo», y eligió quitarlo. Antes,
// arriba a la derecha, un consejo al azar —«Sigue la luz dorada…», «Pulsa C para abrir el cuaderno…»— y el nombre del sitio
// de la lámina. En la pelota y la pasaka sigue el «¿Sabías que…?» con un dato de su historia)
// el «¿Sabías que…?» de la carga de un partido de pelota: un dato de la historia de la pelota a mano, y no lo que se está
// preparando (antes salía «Preparando el frontón…» como si fuera un dato). Comprobados en octubre de 2026: el Labrit
// (Ayuntamiento de Pamplona), los Juegos Olímpicos (COI y Universidad de Navarra) y la pelota (Dialnet). Sin datos que nombren a
// un pelotari de verdad, en la web y en la app (el autor, 21 dic 2026: «Tiene que ser todo igual en todas las versiones»). Y en la pasaka, los de su ficha (data/pasaka.js, con sus fuentes)
const DATOS_PELOTA = {
  es: ['El primer campeonato del Cuatro y Medio se jugó en 1989.',
    'El frontón Labrit de Iruña se construyó en 1952. Lo llaman «la Bombonera» y ha acogido dos Mundiales de pelota, en 1962 y en 2002.',
    'La pelota vasca estuvo en los Juegos Olímpicos de 1924, 1968 y 1992 como deporte de exhibición. En México 1968 también se jugó a mano.',
    'La pelota de mano mide unos 6 centímetros y pesa alrededor de 100 gramos: por dentro, un núcleo y capas de hilo; por fuera, cuero cosido a mano.',
    'En muchos pueblos el frontón está en la plaza, junto a la iglesia: antiguamente se jugaba contra sus muros.',
    'La pelota a mano viene del juego de pelota de la Edad Media, el mismo del que salió el tenis.',
    'Al campeón le ponen la txapela en la cabeza en el mismo frontón, nada más ganar la final.'],
  eu: ['Lau t\'erdiko lehen txapelketa 1989an jokatu zen.',
    'Iruñeko Labrit frontoia 1952an eraiki zen. «Bonbonera» deitzen diote, eta pilotako bi Munduko Txapelketa hartu ditu, 1962an eta 2002an.',
    'Euskal pilota 1924, 1968 eta 1992ko Joko Olinpikoetan izan zen, erakustaldi gisa. Mexikon, 1968an, eskuz ere jokatu zen.',
    'Esku pilotak 6 zentimetro inguru ditu eta 100 gramo inguru pisatzen du: barruan, muina eta hari geruzak; kanpoan, eskuz josiriko larrua.',
    'Herri askotan frontoia plazan dago, elizaren ondoan: lehen, haren hormen kontra jokatzen zen.',
    'Esku pilota Erdi Aroko pilota jokotik dator, tenisa sortu zen joko beretik.',
    'Txapeldunari frontoian bertan janzten diote txapela, finala irabazi bezain laster.'],
};
const DATOS_PASAKA = {
  es: ['La pasaka es pariente del jeu de paume francés y antecesora del tenis: de ahí viene el tanteo a 15, 30, 40 y juego.',
    'En Pamplona jugaban a pasaka los canónigos, en el claustro de la catedral. Hubo procesos por arremangarse la sotana para jugar mejor.',
    'En la pasaka, dos parejas juegan frente a frente, con una red de 1,20 metros de altura por medio.',
    'Los partidos de pasaka de verdad son a trece juegos. Aquí juegas una versión corta, a tres.'],
  eu: ['Pasaka jeu de paume frantsesaren ahaidea eta tenisaren aurrekoa da: hortik datoz 15, 30, 40 eta jokoa.',
    'Iruñean kalonjeek jokatzen zuten pasakan, katedraleko klaustroan. Sotana jasotzeagatik epaiketak ere izan ziren.',
    'Pasakan bi bikote aurrez aurre jokatzen dute, 1,20 metroko sare bat erdian dutela.',
    'Benetako pasaka partidak hamahiru jokotara dira. Hemen bertsio laburra jokatzen duzu, hirura.'],
};
// el icono de cada misión en la pantalla de carga (si la misión no trae el suyo)
const MISSION_ICON = { visit: 'church', process: 'basket', harvest: 'wheat', herd: 'sheep', dance: 'dance', carnival: 'mask', trade: 'anvil', legend: 'legend', race: 'running', observe: 'binoculars', tradition: 'music', quiz: 'quiz', summit: 'peak', pelota: 'pelota', figure: 'person', feria: 'cow', dolmen: 'dolmen', castle: 'castle', mirador: 'binoculars' };

// (el menú de Herriz Herri, a la vez que lo demás)
const MENU = PILOTA ? null : import('./hub/hub.js');

async function boot() {
  // la música, lo primero, antes de esperar a nada (los idiomas, las imágenes guardadas, el mundo 3D): la del menú empieza
  // a bajarse ya y suena en cuanto el navegador deja, al abrir donde se puede (la app instalada en el ordenador) y si no
  // con el primer toque o tecla, también el de la portada del arranque (index.html, sonido-primero). Con la música y el
  // volumen de Ajustes (antes, en el menú sonaba aunque se hubiera quitado). En los pueblos y en los partidos, la música
  // la elige runtime.js según lo que pasa; en el menú, el tema de inicio (también al volver: exit y futbolSport)
  const sound = window.__sound = new Sound();
  sonidosInterfaz(sound);   // (los botones y las ventanas de los partidos y los campeonatos, que no ponían los suyos)
  { const S = profile().settings; sound.setMood(PILOTA ? 'pelota' : 'inicio'); sound.setMusic(S.music !== false); sound.init(); if (S.volume != null) sound.setVolume(S.volume); }
  await startI18n();   // (en euskera, espera a sus diccionarios: se cargan aparte)
  startVerMas();   // (los textos largos, plegados con «Ver más»)
  startHD();   // (archivo único con conexión: las imágenes grandes, de la web publicada)
  startVercel();   // (servido desde Vercel: sus visitas, src/web/vercel.js)
  // (con tope de 2,5 s: en algunos visores de iPhone la base de datos del navegador no responde nunca)
  await Promise.race([loadStore(), new Promise(r => setTimeout(r, 2500))]);
  const canvas = document.getElementById('c');
  const input = new Input(canvas);
  const ui = new UI(input, sound);
  vigilaEncaje();   // (ninguna palabra partida ni cortada con «…»: src/ui/encaje.js)
  const P = profile();
  // calidad automática: ordenador según su tarjeta gráfica (src/util/gpu.js); móvil baja (en iPhone no se puede saber la memoria y Safari cierra la página
  // si se pasa), salvo móviles que dicen tener mucha memoria (6 GB o más), que van en media
  const bigMem = navigator.deviceMemory && navigator.deviceMemory >= 6;
  // en ordenador, una calidad bajada sola (por un fallo de carga o de memoria) no se queda para siempre: se vuelve a
  // la automática una vez (las elegidas a mano en Ajustes se respetan)
  if (!input.touch && (P.settings.qualityAuto || !P.q3)) { P.settings.quality = null; P.settings.qualityAuto = false; P.q3 = true; saveProfile(); }
  // (en el modo sencillo, src/util/sencillo.js, siempre la baja; y en el móvil sin memoria conocida, el iPhone, también:
  // en Alta o Media perdía la imagen al entrar en los partidos de pelota, en Tafalla con 1,7 millones de triángulos)
  const movilJusto = input.touch && !bigMem;
  const quality = q.get('q') || (sencillo() || movilJusto ? 'low' : P.settings.quality) || (input.touch ? (bigMem ? 'mid' : 'low') : calidadOrdenador(P.settings.slowPc));
  const rt = new Runtime({ canvas, input, sound, quality });
  fijaCalidad(quality); if (!input.touch) apuntaGpu(rt.renderer.getContext());   // (src/util/gpu.js)
  // (en un ordenador sin tarjeta gráfica potente, los paneles sin el cristal desenfocado, como en el móvil: style.css)
  if (!input.touch && quality !== 'high') document.documentElement.classList.add('sin-cristal');
  // si el ordenador no llega a la fluidez mínima, el juego se aligera solo (runtime.lighten): se avisa una vez y se
  // apunta para arrancar la próxima vez un escalón más abajo (si la calidad se eligió a mano en Ajustes, se respeta)
  rt.onLighten = (n) => {
    const S = P.settings;
    if (!input.touch && !S.quality && !q.get('q') && !S.slowPc) { S.slowPc = true; saveProfile(); }
    if (n === 1) game?.ui?.toast?.(isEU() ? 'Irudia arindu dugu jokoa arin ibil dadin' : 'Imagen aligerada para que el juego vaya fluido', 'exclaim', 3600);
  };
  // y si ni así llega y la gráfica es la del procesador (Intel), una vez: muchos portátiles llevan además otra tarjeta
  // (NVIDIA, AMD) y Windows le da a Chrome la floja; desde la web no se puede elegir, se elige en Windows
  rt.onVistaCorta = () => {
    if (input.touch || !/intel/i.test(gpuNombre() || '')) return;
    try { if (localStorage.getItem(clave('aviso-grafica'))) return; localStorage.setItem(clave('aviso-grafica'), '1'); } catch (e) { return; }
    setTimeout(() => game?.ui?.toast?.(isEU() ? 'Joko motela: ordenagailuak NVIDIA edo AMD txartela badu, Windowsen Ezarpenak › Pantaila › Grafikoak atalean jarri Chrome «Errendimendu handia»-n'
      : 'Va lento con la gráfica Intel. Si el ordenador tiene NVIDIA o AMD: Configuración de Windows › Pantalla › Gráficos, Chrome en «Alto rendimiento»', 'exclaim', 12000), 4000);
  };
  // retratos, fichas, iconos y figuras del público se dibujan con este mismo renderizador (sin un segundo contexto WebGL)
  setOffscreenHost(rt.renderer);
  // si el dispositivo se queda sin memoria para dibujar (pantalla apagada), la próxima vez arranca con menos calidad
  canvas.addEventListener('webglcontextlost', () => { const S = P.settings, next = { high: 'mid', mid: 'low' }[S.quality || quality]; if (next) { S.quality = next; S.qualityAuto = true; saveProfile(); }
    // (y se apunta dónde estabas, para Ajustes › Diagnóstico: «se me sale solo del partido» suele ser esto)
    apuntaPerdida(`${def?.id || 'menú'} · ${game?.pelotaMatch ? 'partido de pelota' : game?.pelotaLoading ? 'preparando la pelota' : game?.sportMode ? 'campeonatos' : game?.mode || 'menú'} · calidad ${S.quality || quality}`); });
  canvas.style.visibility = 'hidden';
  window.__renderer = rt.renderer; window.__hf = HF; window.__layout = LAYOUT; window.__colliders = COLISION; window.__nav = NAV; window.__townB = TOWN_B; window.__THREE = THREE; window.__LANDMARKS = LANDMARKS; window.__rt = rt;

  let game = null, def = null, loading = false;
  cartasVivas(); continuidad();   // (las cartas que se inclinan hacia el ratón y la ventana que nace de la carta tocada: ui/motion.js)
  // (el centro de mando es de Herriz Herri: Herri Pilota ni lo baja ni lo monta. 30 dic 2026)
  const hub = MENU ? new (await MENU).Hub({ sound, onPlay: (d, o) => play(d, o) }) : null;
  // campeonatos desde el menú, sin misiones: la pelota en el frontón del pueblo elegido; el fútbol, en su propia escena
  // (la pelota es Herri Pilota, entera: web/desdeHerriz.js. 29 dic 2026)
  if (hub) hub.onSport = (kind, townId) => kind === 'futbol' ? futbolSport() : kind === 'pasaka' ? play(levelById(townId) || LEVELS[0], { sport: 'pasaka' }) : aHerriPilota();
  if (hub) hub.onSettings = (S) => { sound.setMusic(S.music); sound.setVolume(S.volume); };
  { const first = () => { removeEventListener('pointerup', first, true); removeEventListener('keydown', first, true); if (!game && !loading) sound.init(); };
    addEventListener('pointerup', first, true); addEventListener('keydown', first, true); }
  window.__hub = hub;
  // el fútbol, el encierro, los minijuegos 3D de los oficios y Pamplona van en archivos aparte (se cargan al entrar): se descargan
  // sin prisa cuando el navegador está desocupado, así quedan guardados para jugar sin conexión y no esperan al tocarlos
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1));
  // (en el modo didáctico no se juega: no hace falta)
  // (en Herri Pilota, lo suyo: las pantallas que se abren desde la portada y el menú. Se bajaba lo de Herriz Herri —el fútbol, el encierro, los minijuegos, Pamplona—, que
  // aquí no se usa nunca y, si no llegaba, recargaba la página con el partido a medias. 28 dic 2026; web/update.js)
  const PIEZAS = [juego, () => import('./web/pilotaAjustes.js'), () => import('./web/pilotaPerfiles.js'), () => import('./web/pilotaPelotari.js'), () => import('./web/pelotari3d.js'), () => import('./web/pilotaLegal.js'), () => import('./mando/mando.js'), () => import('./game/salaDos.js')];
  if (!(typeof __TIENDA__ !== 'undefined' && __TIENDA__)) PIEZAS.push(() => import('./online/salaAmigo.js'));
  if (PILOTA) setTimeout(() => idle(() => adelanta(PIEZAS), { timeout: 8000 }), 6000);
  else if (!isDidactico()) setTimeout(() => idle(() => { juego().catch(() => {}); import('./game/futbol.js').catch(() => {}); import('./game/encierro.js').catch(() => {}); import('./ui/mini3d/index.js').catch(() => {}); import('./world/pamplona.js').catch(() => {}); }, { timeout: 20000 }), 15000);

  // pasos, saltos y salpicaduras
  const hookPlayer = (player) => {
    player.onStep = (surf, speed, pos) => {
      sound.step(surf, speed);
      if (surf !== 'water') rt.weather?.footprint(pos, player.heading);   // huellas si ha nevado
      if (surf === 'water') rt.particles?.emit({ x: pos.x, y: pos.y + 0.1, z: pos.z }, { n: 6, color: '#dff4ff', speed: 1.6, size: 0.22, life: 0.5, gravity: 6 });
      else if (surf === 'dirt' && speed > 4) rt.particles?.emit({ x: pos.x, y: pos.y + 0.1, z: pos.z }, { n: 2, color: '#b09a78', speed: 0.6, size: 0.35, life: 0.6, gravity: -0.2 });
    };
    player.onJump = () => sound.jump();
    player.onLand = (v) => sound.land(v);
    player.onSplash = (p, v) => sound.splash(p, v);
  };

  async function play(d, opt = {}) {
    if (loading) return;
    loading = true;
    sound.init();
    def = d;
    queueMode('off');
    const cm = COMARCAS.find(c => c.id === d.comarca), eu = isEU(), pasaka = opt.sport === 'pasaka';
    // (al campeonato de pelota se va a jugar: sin la historia del pueblo ni sus misiones en la pantalla de carga)
    const title = pasaka ? 'Pasaka · Iruña' : opt.sport ? `${eu ? 'Esku pilota' : 'Pelota a mano'} · ${d.name.split(' /')[0]}` : d.name;
    // (en la pelota y la pasaka, un dato de su historia; en un pueblo, nada: ver arriba, junto a DATOS_PELOTA)
    const azar = (L) => L[Math.floor(Math.random() * L.length)], datos = pasaka ? DATOS_PASAKA : DATOS_PELOTA;
    const sub = opt.sport ? azar(eu ? datos.eu : datos.es) : '';
    const lam = opt.sport ? 'dep-fronton' : d.id, left = (pr => Math.max(0, pr.total - pr.done))(townProgress(P, d));
    // (también desde el mapa del inicio, tras su zoom rápido: la carga entera, con la portada del pueblo, y luego el vuelo
    // de llegada. Antes, desde el mapa, la carga era corta, sin portada, y no había vuelo: parecía que faltaba la intro)
    const entrada = ui.showLoading(title, sub, (opt.sport && laminaUrl('dep-fronton')) || townImg(d), {
      foco: opt.sport && laminaUrl('dep-fronton') ? focoDe('dep-fronton') : focoPortada(d), comarca: cm?.name, tipTitle: '¿Sabías que…?', caption: opt.sport && laminaUrl(lam) ? laminaById(lam).title : '', avatar: PILOTA ? '' : avatarPortrait(P.avatar),   /* (en Herri Pilota, sin la carita del personaje de Herriz Herri en la barra: 23 dic 2026, «No debe quedar nada de el otro juego») */
      intro: opt.sport ? '' : d.intro, video: videoDe(opt.sport ? 'dep-fronton' : portadaDe(d)), missions: opt.sport ? [] : missionSlots(d, edadDe(P)).map(({ m }) => m.icon || MISSION_ICON[m.type] || 'star'), left: opt.sport ? 0 : left,
    });
    // (el menú se queda debajo mientras la pantalla de carga entra con su fundido y se va cuando ha entrado; si la carga
    // acaba antes, se va entonces: que no asome a través de la pantalla de carga cuando se desvanece)
    // (entrando directamente en un pueblo, sin pasar por el menú —al recargar tras perder la imagen en el iPhone—, el menú
    // no se había abierto pero estaba en la página: se quedaba encima del pueblo y del partido, como si el juego te hubiera
    // sacado al inicio. Se quita igual)
    let conHub = true; const sinHub = () => { if (!hub || !conHub) return; conHub = false; if (hub.visible || !hub.root.classList.contains('hidden')) hub.hide(); };
    entrada.then(sinHub);
    // (la carga, vigilada: cada quinto del progreso queda en el informe, y si en 40 s no avanza nada —sin contar el rato con
    // la app de fondo o el móvil en vertical—, se vuelve al mapa del inicio en vez de quedarse para siempre en «cargando».
    // Pasó al recargar tras perder la imagen en el iPhone: el juego entraba directo al partido y no acababa de cargar)
    const prog0 = ui.progress; let progT = performance.now(), progP = -1;
    ui.progress = (p, m) => { if (p !== progP) { if (Math.floor(p * 5) !== Math.floor(progP * 5)) window.__informeEvento?.(`carga ${Math.round(p * 100)} %${m ? ' · ' + m : ''}`); progP = p; progT = performance.now(); } return prog0.call(ui, p, m); };
    const vigila = setInterval(() => {
      if (!loading) { clearInterval(vigila); delete ui.progress; return; }
      if (document.hidden || window.__girado) { progT = performance.now(); return; }
      if (performance.now() - progT < 40000) return;
      clearInterval(vigila);
      // (y no en bucle: con dos recargas solas en 5 minutos, se sigue esperando —web/update.js, puedeRecargarSola—)
      if (!puedeRecargarSola()) { window.__informeEvento?.(`carga atascada en ${Math.round(Math.max(0, progP) * 100)} %: sin recargar, ya van dos`); return; }
      window.__informeEvento?.(`carga atascada en ${Math.round(Math.max(0, progP) * 100)} %: vuelta al mapa`);
      try { sessionStorage.removeItem(clave('volver')); } catch (e) { }
      apuntaRecarga('carga atascada'); location.replace(paginaNueva());   // (en Herri Pilota, a su portada: web/update.js)
    }, 1000);
    try {
      // (el escudo del pueblo, y el de Pamplona del Labrit, con su acabado: listos antes de montar la plaza y el frontón)
      // (con un tope de 4 segundos: si la imagen no llega, se pinta el dibujo de siempre y la carga sigue)
      await Promise.race([Promise.all([armsReady(armsOfTown(d.id)?.id), armsReady('pamplona')]), new Promise(r => setTimeout(r, 4000))]);
      // (en los campeonatos, los mensajes de la carga hablan del frontón, no de plantar árboles ni de saludar a los vecinos)
      const sportMsg = (p) => pasaka ? (eu ? 'Klaustroa prestatzen…' : 'Preparando el claustro…') : p < 0.3 ? (eu ? 'Frontoia irekitzen…' : 'Abriendo el frontón…') : p < 0.6 ? (eu ? 'Kantxa prestatzen…' : 'Preparando la cancha…') : p < 0.9 ? (eu ? 'Harmailak betetzen…' : 'Llenando la grada…') : (eu ? 'Pilotariak berotzen…' : 'Calentando a los pelotaris…');
      // (el campeonato de pelota, solo con su frontón: ni el pueblo ni sus vecinos; con suelo, los frontones al aire libre,
      // que van en su calle; engine/runtime.js, load)
      const campeonato = opt.sport === 'pelota';
      // (los vecinos, con los datos del pueblo: así carga solo sus vecinos de Meshy, actors/npcGlb.js)
      const modP = juego(), npcP = preloadNpcs(campeonato ? null : d); await preloadFood(); await Promise.all([rt.load(d, P.avatar, (p, m) => ui.progress(p, opt.sport ? sportMsg(p) : m), { soloFronton: campeonato, conSuelo: campeonato && esExterior(d.id) }), npcP]);
      const [{ Game }, { TownGame }] = await modP;
      const ctx = { scene: rt.scene, camera: rt.camera, player: rt.player, follow: rt.follow, ui, sound, input, sky: rt.sky, fauna: rt.fauna, particles: rt.particles, beacon: rt.beacon, rt, onExit: exit, campeonato };
      hookPlayer(rt.player);
      if (d.special === 'salazar') {
        game = new Game(ctx);
        game.onExit = exit;
        game.kind = 'salazar';
        window.__game = game;
        ui.buildHUD(game);
        game.spawn();
        await animalsSettled();   // los animales del pueblo (cada uno baja su modelo al aparecer)
        const st = game.state;
        st.name = P.name || st.name; st.started = true;
        rt.sky.time = q.get('t') ? +q.get('t') : (st.time ?? 9.3);
        game.applySettings();
        await rt.precompile();
        if (opt.resumeAt) rt.player.place(opt.resumeAt.x, opt.resumeAt.z, opt.resumeAt.h ?? 0);   // (de vuelta de Herri Pilota, o tras perderse la imagen: donde se estaba)
        else if (st.pos && st.introDone) rt.player.place(st.pos.x, st.pos.z, st.pos.h);
        else rt.player.place(PLACES.crucero.x - 2, PLACES.crucero.z + 5, Math.PI * 0.9);
        rt.follow.snap(rt.player);
        rt.dibujoTapado();   // (el primer dibujo, aún tapado por la carga: runtime.js)
        ui.progress(1, '¡Listo!');
        rt.start(game);
        sinHub(); ui.hideLoading(); queueMode('light');
        sound.setMusic(P.settings.music); sound.setVolume(P.settings.volume);
        // (sin intro desde el aire: al acabar la carga, ya en el pueblo; la primera vez, el aviso de con quién hablar)
        ui.hudVisible(true); game.mode = 'play';
        if (!st.introDone && !q.get('skipintro')) game.intro();
      } else {
        game = new TownGame(ctx, d);
        // (medio segundo entre soltar un pueblo y levantar el siguiente: así el navegador recoge el anterior antes de
        // reservar el nuevo. Con 60 ms los dos coincidían en memoria, unos 350 MB de datos a la vez, y en el iPhone era
        // lo justo para que el sistema cerrase el juego al viajar)
        game.onPlayTown = (id) => { exit(); setTimeout(() => play(levelById(id)), 500); };
        window.__game = game;
        ui.buildHUD(game);
        game.spawn();
        await animalsSettled();   // los animales del pueblo (cada uno baja su modelo al aparecer)
        rt.sky.time = q.get('t') ? +q.get('t') : 10;
        game.applySettings();
        if (!opt.sport) releaseOffscreen();   // (el renderizador oculto de la carga se suelta antes de jugar)
        // (la aventura, ya ahora: así se compila con lo demás y no para la imagen nada más empezar; townGame.montaAventura)
        if (!opt.sport) game.montaAventura?.();
        // (en Campeonatos, el menú no espera a compilar el frontón ni a su primer dibujo: lo tapa, y se hace antes del primer
        // partido; runtime.js, diferir)
        if (opt.sport === 'pelota') rt.diferir();
        else { await rt.precompile(); rt.dibujoTapado(); }   // (el primer dibujo, aún tapado por la carga: runtime.js)
        ui.progress(1, '¡Listo!');
        rt.start(game);
        sinHub(); ui.hideLoading(); queueMode('light');
        saveProfile();
        if (opt.resumeAt) { rt.player.place(opt.resumeAt.x, opt.resumeAt.z, opt.resumeAt.h ?? 0); rt.follow.snap(rt.player); }
        if (opt.sport) { loading = false; if (opt.sport === 'pasaka') game.pasakaOnly(); else game.sportOnly({ torneo: opt.torneo, seguir: opt.seguir }); return; }
        // (si se perdió en un partido de pelota del pueblo, otra vez su menú: antes te quedabas en la puerta del frontón y
        // parecía que el juego te había echado del partido)
        if (opt.resumed) { const g = game; setTimeout(() => { if (!g || g !== game) return; g.ui.toast(opt.pelota ? 'Imagen recuperada: el partido se ha cortado, vuelve a empezar' : 'Imagen recuperada: sigues donde estabas', 'exclaim', 3600); }, 700); }
        else {   // (sin vuelo de llegada desde el aire: en el iPhone, el pueblo entero visto desde lo alto se pasaba de memoria y
          // se perdía la imagen. Al acabar la carga, ya en el pueblo, y a quién buscar)
          // (el nombre del pueblo en un rótulo de televisión, con su comarca encima; la primera vez en una comarca, «Nueva
          // comarca», en amarillo. Y luego, en el aviso de siempre, a quién buscar. ui/rotulo.js)
          const g = game; setTimeout(() => { if (!g || g !== game) return;
            const nombre = d.name.split(' /')[0], P2 = profile(), nM = g.missions?.length || 0;
            const nueva = !opt.volver && !Object.entries(P2.towns || {}).some(([id, t]) => id !== d.id && t.visits > 0 && levelById(id)?.comarca === d.comarca);
            rotulo({ antetitulo: nueva ? `Nueva comarca · ${cm?.name || 'Navarra'}` : cm?.name || 'Navarra', titulo: opt.volver ? `De vuelta en ${nombre}` : nombre, icono: iconSVG('church', 26),
              datos: nM ? [{ n: nM, unidad: nM === 1 ? 'misión' : 'misiones' }] : [], color: nueva ? '#ffd166' : '', ms: 3600 });
            if (!opt.volver) setTimeout(() => { if (g === game) g.ui.toast(`Habla con ${g.missions[0]?.host?.name || 'tu guía'} para empezar`, 'exclaim', 4200); }, 1800);
          }, 300);
        }
      }
    } catch (e) {
      // antes se volvía al menú sin decir nada («me saca del juego»): ahora se avisa, y si no estaba ya en calidad
      // baja se guarda la baja para el siguiente intento
      console.error(e);
      // (si lo que falló es una parte del juego de una versión ya sustituida, se recarga la nueva y se entra aquí mismo;
      // web/update.js, recargaPorModulo)
      if (falloDeModulo(e) && recargaPorModulo(d.id + (opt.sport === 'pelota' ? '|pelota' : ''))) return;
      ui.hideLoading(); loading = false; queueMode('all');
      try { rt.unload(); } catch (e2) { }
      const S = P.settings, lowered = (S.quality || rt.quality) !== 'low';
      if (lowered) { S.quality = 'low'; S.qualityAuto = true; saveProfile(); }
      // (en Herri Pilota, su portada con «Reintentar», que recarga la página, ya con la calidad bajada; no el mapa de los pueblos)
      if (PILOTA) { conHub = false; if (pilotaCarga) pilotaCarga.ko(e); else pilotaInicio({ listo: Promise.reject(e) }); return; }
      conHub = false; hub.show('home');
      showLoadError(d, e, lowered);
      return;
    }
    loading = false;
  }

  // Campeonato de fútbol desde el menú, sin entrar en un pueblo: el partido tiene su propia escena y se dibuja con el
  // mismo renderizador (sin un segundo WebGL). Entre partido y partido, de fondo, una escena vacía bajo los menús
  async function futbolSport() {
    if (loading || game) return;
    loading = true; sound.init(); hub.hide(); queueMode('off');
    const blank = new THREE.Scene(); blank.background = new THREE.Color(verdeDe('#1e1830'));
    const cam = new THREE.PerspectiveCamera();
    let alt = null, altCam = null;
    // fundido propio (el del interfaz del pueblo se crea con su marcador, que aquí no hay)
    const fade = document.createElement('div'); fade.className = 'fundido'; fade.style.cssText = 'position:fixed;inset:0;z-index:29999;opacity:0;pointer-events:none;transition:opacity .45s';
    document.body.appendChild(fade);
    const pause = (ms) => new Promise(r => setTimeout(r, ms));
    // (con mensaje, como el del pueblo: el fondo de los deportes con la pelota que bota, en vez del negro)
    const gui = Object.create(ui); gui.fadeOut = async (msg = '') => { fade.innerHTML = msg ? `<div class="fade-msg"><i></i><span>${esc(msg)}</span></div>` : ''; fade.classList.toggle('msg', !!msg); fade.style.opacity = '1'; await pause(480); };
    // (si entre tanto empieza otro fundido, su mensaje se queda: como el fadeIn de ui.js)
    gui.fadeIn = async () => { fade.style.opacity = '0'; await pause(320); if (fade.style.opacity === '0') { fade.classList.remove('msg'); fade.innerHTML = ''; } };
    const G = { mode: 'menu', ui: gui, sound, input, rt, player: { frozen: false }, follow: null, altUpdate: null,
      get altScene() { return alt || blank; }, set altScene(v) { alt = v; }, get altCamera() { return altCam || cam; }, set altCamera(v) { altCam = v; } };
    const ownScene = !rt.scene; if (ownScene) rt.scene = blank;
    try {
      const [{ Futbol }, { CLUBS }, { season, clubPick, clubPanel }, { addXP }] = await Promise.all([import('./game/futbol.js'), import('./futbol/clubs.js'), import('./futbol/liga.js'), import('./game/profile.js')]);
      rt.start(G); loading = false; game = null;
      let club = CLUBS[P.futbolClub] ? P.futbolClub : null, prev = null;
      for (;;) {
        // (al cambiar de club, «Volver» deja el que tenías)
        if (!club) { const c = await clubPick(prev); if (!c) { if (!prev) break; club = prev; } else { club = c; P.futbolClub = club; saveProfile(); } }
        const S = season(club), C = CLUBS[club];
        const items = [['liga', 'Liga Navarra', 'Contra los clubes de tu grupo', S.j < S.rounds.length ? `Jornada ${S.j + 1} de ${S.rounds.length}` : 'Nueva temporada'],
          ['amistoso', 'Amistoso', 'Contra cualquier club de Navarra'], ['sadar', 'Partido rápido', 'Iruña contra el visitante'], ['club', 'Cambiar de club', C.name], ['exit', 'Salir', '']];
        const pick = await clubPanel(club, items, 'Campeonato de fútbol');
        if (pick === 'exit') break;
        if (pick === 'club') { prev = club; club = null; continue; }
        const fut = new Futbol(G, null, {});   // (un solo fútbol: ya no hay fútbol sala)
        if (pick === 'liga') { const r = await fut.liga(club); if (!r.quit && r.win) addXP(30); }
        else if (pick === 'amistoso') await fut.friendly(club);
        else if (pick === 'sadar') await fut.match(undefined, 'normal', 3);
      }
    } catch (e) { console.error('[fútbol] campeonato', e); }
    finally {
      document.querySelectorAll('.lg-root:not(.out)').forEach(r => r.remove()); fade.remove();   // (el que se está desvaneciendo, que acabe)
      rt.active = false; rt.game = null; if (ownScene && rt.scene === blank) rt.scene = null;
      canvas.style.visibility = 'hidden'; loading = false;
      sound.setMood('inicio'); queueMode('all'); hub.show('sports');   // (de vuelta a Torneos, de donde se vino)
    }
  }
  window.__futbolSport = futbolSport;

  // aviso cuando no se ha podido entrar en un pueblo: qué ha pasado (para poder contarlo) y botón para reintentar
  function showLoadError(d, e, lowered) {
    document.querySelector('.loaderr')?.remove();
    const o = document.createElement('div'); o.className = 'mg-overlay loaderr';
    const msg = String(e?.message || e).slice(0, 160).replace(/[<>&]/g, '');
    o.innerHTML = `<div class="mg-card"><h3>No se ha podido entrar en ${d.name.split(' /')[0]}</h3><p>${lowered ? 'El dispositivo se ha quedado corto. Hemos bajado la calidad gráfica para que funcione: vuelve a intentarlo.' : 'Ha ocurrido un problema al cargar el pueblo.'}</p><p class="hint">Detalle: ${msg}</p><button class="btn primary">${lowered ? 'Volver a cargar' : 'Cerrar'}</button></div>`;
    o.querySelector('button').onclick = () => { if (lowered) location.reload(); else o.remove(); };
    document.body.appendChild(o);
  }

  function exit(to, luego = null) {
    quitaRotulo();   // (el rótulo que hubiera, fuera: no se queda encima del menú)
    if (!game) return;
    try { game.save?.(); } catch (e) { }
    // el valle de Salazar completo cuenta como sello
    if (def?.special === 'salazar') { const s = salazarState(); if (s?.done) { townState(P, def.id).stamp = true; checkBadges(); saveProfile(); } }
    // (cada paso por su cuenta: si soltar el pueblo falla, se vuelve al menú igual; antes la imagen se quedaba
    // congelada con el aviso de error encima)
    try { game.dispose?.(); } catch (e) { console.error('[salir]', e); (window.__errors ||= []).push('salir'); }
    try { sueltaCerca(); } catch (e) { }   // (los vecinos de cerca, también los de Otsagabia, con su textura ligera otra vez)
    try { ui.destroyHUD(); ui.setCinematic(false); } catch (e) { console.error('[salir]', e); }
    try { rt.unload(); } catch (e) { console.error('[salir]', e); (window.__errors ||= []).push('salir'); rt.active = false; rt.game = null; canvas.style.visibility = 'hidden'; }
    // (que nada siga apuntando al pueblo que se deja: si no, se queda en memoria mientras se carga el siguiente)
    if (window.__game === game) window.__game = null;
    if (ui.game === game) ui.game = null;
    game = null;
    // (desde un campeonato, de vuelta a Torneos, de donde se vino; y en el menú, su tema)
    // (en Herri Pilota, de vuelta a su portada, y no al mapa de los pueblos; si se va a jugar a otro frontón, a cargarlo)
    sound.setMood(PILOTA ? 'pelota' : 'inicio'); queueMode('all'); if (PILOTA) { if (!luego?.pelota) aPilota(); else try { localStorage.setItem(clave('pueblo'), luego.pelota); } catch (e) { } } else if (to === 'home' || to === 'sports' || to === 'pasaka') hub.show(to); else hub.show('home', def?.comarca);   // (de un pueblo, al mapa con su comarca levantada; la casa, de ahí a toda Navarra)
    // (desde el menú de pelota de Campeonatos, a jugar en el frontón de otro pueblo: se carga ese pueblo)
    if (luego?.pelota && levelById(luego.pelota)) setTimeout(() => { const d = levelById(luego.pelota), o = { sport: 'pelota', torneo: luego.torneo }; aPilota(d, o, true); }, 60);
  }
  window.__exit = exit;
  // Herri Pilota: la portada y, detrás, cargándose ya, el menú de pelota: al tocar «Jugar» se entra directo en la elección
  // de campeonato, sin pantalla de carga (el autor, 28 nov 2026: «después de la pantalla principal, que pase directamente a
  // la selección de torneos, que no se abra la pantalla de cargando»). Si aún no está, el botón espera («Preparando…»;
  // web/pilota.js). El frontón: el último elegido en el menú de pelota («Frontón ▾») o, sin él, el de la comarca, como en
  // Torneos de Herrizherri (antes, el Labrit de Iruña, el más pesado de montar: en el iPhone se quedaba atascado)
  let pilotaCarga = null;
  // (d, opt, carga: a jugar en el frontón de otro pueblo elegido en el menú —«Frontón ▾»—. Antes se cargaba con la pantalla de carga de
  // Herriz Herri, con la comarca, el «¿Sabías que…?» y el avatar: el autor, 14 dic 2026, «aún se cuela una imagen de carga del otro juego».
  // Ahora, la portada de Herri Pilota con su botón en «Preparando…», que se va sola cuando el frontón está listo: web/pilota.js, carga)
  function aPilota(d0 = null, opt = { sport: 'pelota' }, carga = false) {
    let k = null; try { k = localStorage.getItem(clave('pueblo')); } catch (e) { }
    const d = d0 || levelById(k) || levelById(sedeDePueblo(profile().last || LEVELS[0].id));
    let iv = 0; const listo = new Promise((ok, ko) => {
      pilotaCarga = { ko: (e) => { clearInterval(iv); pilotaCarga = null; ko(e); } };
      // (listo: el menú ya montado y la pantalla de carga, que estaba debajo de la portada, ya desvanecida del todo)
      // (y si la carga ya se ha ido y en 8 segundos no hay menú ni partido —una reanudación que no abre el de pelota—, la portada se quita
      // igual: nunca se queda puesta para siempre encima del juego)
      // (montadaDebajo: el menú, no cualquier ventana. Quien abría Ajustes en la portada mientras cargaba tenía el juego «listo» sin menú. 28 dic 2026)
      let sinMenu = 0;
      iv = setInterval(() => { const L = document.getElementById('loading'), fuera = !L || L.classList.contains('hidden'); sinMenu = fuera && !loading ? sinMenu + 1 : 0;
        if (fuera && (document.querySelector('.pel-root') || montadaDebajo() || sinMenu > 53)) { clearInterval(iv); pilotaCarga = null; ok(); } }, 150);
    });
    pilotaInicio({ listo, carga });
    // (los jueces —y con ellos los botilleros, de los que toman el andar: glbChar.js—, unos 10 MB: con el menú ya puesto, mientras se
    // elige; antes se bajaban antes de abrirlo y lo retrasaban unos 4 s con 4G. El partido los espera si aún no han llegado: fronton.js)
    listo.then(() => (window.requestIdleCallback || setTimeout)(() => juecesListos(), { timeout: 1500 }), () => {});
    play(d, opt);
  }
  // («Volver» en el menú de pelota: la portada otra vez, con el juego detrás tal cual, y con «Jugar», de nuevo el menú;
  // game/townDeportes.js. Antes se soltaba el frontón y al volver a jugar se cargaba entero otra vez)
  if (PILOTA) window.__pilotaVolver = () => new Promise(r => pilotaInicio({ jugar: r }));
  // memoria gráfica perdida (en el iPhone, al volver de otra aplicación o con poca memoria): si el navegador la
  // devuelve, se rehace el pueblo en el que estabas (las geometrías del pueblo sueltan su copia tras subirlas a la
  // tarjeta, así que no se pueden volver a subir tal cual); si no vuelve, el botón recarga y entra en el mismo pueblo
  rt.onContextRestored = () => {
    if (!game || !def || loading) return;
    // pelota (el menú, el torneo, un partido preparándose o en juego): se rehace el pueblo y se vuelve a la puerta del
    // frontón, con el menú de pelota si venías de Campeonatos. Antes se volvía a la llegada del pueblo y el partido que
    // se estaba preparando ponía sus controles encima («me ha llevado al inicio del juego con los controles del partido»)
    const pelota = game.fronton && (game.mode === 'pelota' || game.pelotaLoading || game.pelotaMatch || game.sportMode || document.querySelector('.pel-root, .lg-root'));
    // en mitad de un minijuego, el encierro o un diálogo es más seguro recargar y volver al mismo pueblo
    if (!pelota && (game.mode !== 'play' || game.altScene || ui.dialogOpen || document.querySelector('.mg-overlay:not(.ctxlost), .fb-root'))) { rt.onReload(); return; }
    const d = def, F = game.fronton, pp = rt.player?.pos;
    const resumeAt = pelota ? (() => { const e = F.entry, c = F.out || F.toWorld(0, 12); return { x: e.x, z: e.z, h: Math.atan2(c.x - e.x, c.z - e.z) }; })() : pp ? { x: pp.x, z: pp.z, h: rt.player.heading } : null;
    const seguir = PILOTA && game.sportMode ? game.enTorneo || '' : '';   // (en Herri Pilota, de vuelta al mismo campeonato, con su ronda por jugar, y no al menú: parecía que el juego se había reiniciado. 28 dic 2026)
    const sport = game.sportMode ? (PILOTA ? 'pelota' : 'pasaka') : undefined, pelotaOtra = !!pelota && !game.sportMode;
    try { game.save?.(); } catch (e) { }
    try { game.dispose?.(); } catch (e) { }
    ui.destroyHUD(); ui.setCinematic(false);
    try { rt.unload(); } catch (e) { }
    game = null;
    // (en Herri Pilota, con su portada en «Preparando…» por delante, como al ir a otro frontón —aPilota—: aquí se rehacía el frontón con la
    // pantalla de carga de Herriz Herri —la comarca, el «¿Sabías que…?», el avatar— a la vista. El autor, 16 dic 2026, noche, con su captura
    // de «Pelota a mano · Lesaka · Calentando a los pelotaris… 95 %»: «me ha vuelto a salir entremedias esta pantalla»)
    const o = { resumeAt, sport, resumed: true, pelota: pelotaOtra, seguir };
    if (PILOTA) aPilota(d, o, true); else play(d, o);   // (donde estabas, y no en la llegada del pueblo)
  };
  rt.onReload = () => {
    try { game?.save?.(); } catch (e) { }
    // (de vuelta al mismo pueblo; si se estaba en los campeonatos de pelota, a su menú y no a la llegada del pueblo)
    try { if (game && def) sessionStorage.setItem(clave('volver'), def.id + (game.sportMode ? (PILOTA ? '|pelota' : '|pasaka') : '')); } catch (e) { }
    location.reload();
  };

  addEventListener('visibilitychange', () => { if (document.hidden) { try { game?.save(); } catch (e) { } } });
  addEventListener('pagehide', () => { try { game?.save(); } catch (e) { } });

  // parámetros de prueba: ?town=olite (&autostart)
  let back = null; try { back = sessionStorage.getItem(clave('volver')); sessionStorage.removeItem(clave('volver')); } catch (e) { }
  const [volver, volverA] = (back || '').split('|'), t = q.get('town') || volver;
  if (t && levelById(t) && isDidactico()) hub.show('pueblo', t);   // (en el modo didáctico, su página)
  // (y al recargar la página en mitad de la pelota —la imagen perdida que no vuelve, o una carga atascada—, en Herri Pilota igual: su portada
  // por delante, nunca la pantalla de carga del otro juego)
  else if (t && levelById(t)) { if (!P.name) { P.name = 'Iñigo'; saveProfile(); } const o = volverA && !q.get('town') ? { sport: volverA } : undefined;
    if (PILOTA && !q.get('town')) aPilota(levelById(t), o || { sport: 'pelota' }, true); else play(levelById(t), o); }
  else {
    // (Herri Pilota, el juego de pelota aparte: su portada y, de ella, el menú de pelota; web/pilota.js)
    // (y de vuelta de Herri Pilota, abierta desde aquí: a Torneos o a la puerta del frontón del pueblo donde se estaba)
    const de = PILOTA || isDidactico() ? null : vueltaDePelota();
    if (PILOTA) aPilota();
    else if (de?.id && levelById(de.id) && isFinite(de.x) && isFinite(de.z)) play(levelById(de.id), { resumeAt: de, volver: true });
    else hub.show(q.get('screen') || (de && 'sports') || (isDidactico() ? 'aprende' : 'home'), q.get('arg') || undefined);   // (el material didáctico abre con su portada, encima del mapa)
  }
  window.__ready = true;
}

// versión web: el service worker guarda lo descargado (la segunda vez carga al momento y funciona sin conexión)
// (no en la app de las tiendas: el juego va dentro y se actualiza con la tienda; su envoltura nativa, web/nativo.js)
if (typeof __TIENDA__ !== 'undefined' && __TIENDA__) import('./web/nativo.js').then(m => m.arranca()).catch(e => console.warn('app', e));
else if (typeof __WEB__ !== 'undefined' && __WEB__ && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // (y, con el juego ya abierto y tranquilo, que guarde lo que hace falta para abrirlo sin conexión: el código y lo que la página ha bajado antes de que él estuviera)
  const pide = async () => { const r = await navigator.serviceWorker.ready; r.active?.postMessage({ t: 'guarda', juego: PILOTA ? 'pilota' : 'herriz', ya: performance.getEntriesByType('resource').map(x => x.name).filter(u => u.includes('/assets/')).slice(0, 600) }); };
  addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').then(() => setTimeout(() => pide().catch(() => {}), 9000)).catch(e => console.warn('service worker', e)); });
  watchUpdates();
}
boot().catch(e => {
  console.error(e);
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#1e1830;color:#fff;font:600 18px system-ui;padding:24px;text-align:center;z-index:99';
  d.innerHTML = `<div><p>No se ha podido cargar el juego en este dispositivo.</p><p style="color:#cbc2e0;font-size:14px">${String(e.message || e)}</p><p style="color:#cbc2e0;font-size:14px">Prueba a recargar o a usar un navegador actualizado con WebGL.</p></div>`;
  document.body.appendChild(d);
});
