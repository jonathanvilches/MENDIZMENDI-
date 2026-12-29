// La página del mando en el móvil (public/mando/index.html): conectar con el ordenador, los botones de cada momento y lo que se manda al tocarlos. Cómo se conecta, en
// llamada.js. Va en su propio archivo para que la página no admita código escrito dentro de ella (su política de seguridad, en index.html, solo deja cargar esto y solo hablar con
// los servidores del saludo). Se publica entera en uno solo, mando/movil.js, con las mismas piezas que usa el juego (vite.config.js, mandoMovil): las dos mitades no pueden
// ser de versiones distintas.
import { CAMINOS, CODIGO, Llamada } from './llamada.js';
import { SECRETO } from './cifra.js';
import { TRAZO, trazo } from '../ui/iconosTrazo.js';
// ---------- textos (castellano y euskera: el ordenador dice cuál) ----------
const EU = {
  'Vale': 'Ados', 'Cancelar': 'Utzi', 'Mando en el móvil': 'Mugikorra aginte gisa', 'Conectar': 'Konektatu', 'Código': 'Kodea', 'Pantalla completa': 'Pantaila osoa',
  'Lee con la cámara el código que sale en el ordenador, en «Mando del móvil».': 'Irakurri kamerarekin ordenagailuan, «Mugikorreko agintea» atalean, ateratzen den kodea.',
  'Si no puedes, pulsa allí «Escribir un código» y ponlo aquí:': 'Ezin baduzu, sakatu han «Idatzi kode bat» eta jarri hemen:',
  'El móvil y el ordenador, mejor en la misma wifi.': 'Mugikorra eta ordenagailua, hobe wifi berean.', 'Mejor con el móvil en horizontal': 'Hobe mugikorra etzanda',
  'Escribir el código a mano': 'Kodea eskuz idatzi',
  'Conectando…': 'Konektatzen…', 'Conectado': 'Konektatuta', 'Reconectando…': 'Berriro konektatzen…',
  'No encuentro el juego con ese código. Mira el código en el ordenador y que su ventana del mando siga abierta.': 'Ez dut jokoa aurkitzen kode horrekin. Begiratu ordenagailuko kodea eta agintearen leihoa irekita dagoela.',
  'No llego a ningún servidor para presentarme al ordenador. Comprueba internet en el móvil: lo vuelvo a intentar…': 'Ez dut ordenagailuari aurkezteko zerbitzaririk lortzen. Begiratu mugikorraren internet: berriro saiatzen…',
  'Buscando el ordenador…': 'Ordenagailua bilatzen…', 'Mira si en el ordenador sale este mismo número y di que sí.': 'Begiratu ordenagailuan zenbaki bera ateratzen den eta esan baietz.',
  'Ese código ya no vale. Lee el que sale ahora en el ordenador.': 'Kode horrek ez du balio jada. Irakurri orain ordenagailuan ateratzen dena.', 'Ya hay otro móvil de mando en el ordenador. Para usar este, lee el código de su pantalla.': 'Beste mugikor bat dago jada aginte gisa. Hau erabiltzeko, irakurri ordenagailuko pantailako kodea.',
  'En el ordenador han dicho que no es este móvil.': 'Ordenagailuan esan dute ez dela mugikor hau.', 'Los dos números no cuadran: puede haber alguien en medio. Empieza otra vez con un código nuevo.': 'Bi zenbakiak ez datoz bat: norbait egon daiteke tartean. Hasi berriro kode berri batekin.',
  'El juego del ordenador es de otra versión. Recarga su página y vuelve a leer el código.': 'Ordenagailuko jokoa beste bertsio batekoa da. Berritu orria eta irakurri berriro kodea.', 'El ordenador ha contestado: conectando…': 'Ordenagailuak erantzun du: konektatzen…',
  'El código tiene cinco letras o números.': 'Kodeak bost letra edo zenbaki ditu.', 'El juego ha cerrado el mando.': 'Jokoak agintea itxi du.',
  'Mover': 'Mugitu',
  '¡A jugar!': 'Jolastera!',
  'Acción': 'Ekintza', 'Saltar': 'Jauzi', 'Prismáticos': 'Prismatikoak', 'Mochila': 'Motxila', 'Correr': 'Korrika', 'Mapa': 'Mapa', 'Cuaderno': 'Koadernoa', 'Menú': 'Menua', 'Perro': 'Txakurra',
  'Seguir': 'Jarraitu', 'Anotar': 'Idatzi', 'Salir': 'Irten', 'Atrás': 'Atzera', 'Golpe': 'Kolpea', 'Cortada': 'Moztua', 'Dejada': 'Utzia', 'Esprint': 'Esprinta', 'Globo': 'Globoa', 'Pausa': 'Pausa', 'Menú': 'Menua', 'Descanso': 'Atsedena', 'Pelota': 'Pilota',
  'Pase': 'Pasea', 'Tiro': 'Jaurtiketa', 'Cambiar': 'Aldatu', 'Sprint': 'Korrika', 'Robar': 'Kendu', 'Entrada': 'Sarrera', 'Saque largo': 'Sake luzea', 'Cámara': 'Kamera', 'Coser': 'Josi',
  'En el pueblo': 'Herrian', 'El encierro': 'Entzierroa', 'Hablando': 'Hizketan', 'Pregunta': 'Galdera', 'Pelota a mano': 'Esku pilota', 'Pasaka': 'Pasaka',
  'Fútbol': 'Futbola', 'El esquileo': 'Ardi-mozketa', 'La costura': 'Josketa', 'En el menú': 'Menuan',
  'Misiones': 'Misioak', 'Hecha': 'Eginda', 'En curso': 'Martxan', 'Nueva': 'Berria', 'La sigues': 'Jarraitzen', 'Toca una para seguirla': 'Ukitu bat jarraitzeko',
  'Instala la app «Mando»': 'Instalatu «Mando» aplikazioa', 'Instalar': 'Instalatu', 'Ahora no': 'Orain ez',
  'Se abre desde su icono, sin el navegador, a toda la pantalla y, la próxima vez, se conecta sola al ordenador.': 'Bere ikonotik irekitzen da, nabigatzailerik gabe, pantaila osoan, eta hurrengoan berez konektatzen da ordenagailura.',
  'Después, ábrela desde su icono. La primera vez, ponle el código que da el ordenador en «Escribir un código»; desde entonces se conecta sola.': 'Gero, ireki bere ikonotik. Lehen aldian, jarri ordenagailuak «Idatzi kode bat» atalean ematen duen kodea; ordutik berez konektatzen da.',
  'Después, ábrela desde su icono: se abre sin el navegador, a toda la pantalla, y se conecta sola.': 'Gero, ireki bere ikonotik: nabigatzailerik gabe irekitzen da, pantaila osoan, eta berez konektatzen da.',
  'Estás dentro de otra app. Abre este enlace en Safari o en Chrome, desde su menú, y allí podrás instalarla.': 'Beste aplikazio baten barruan zaude. Ireki esteka hau Safarin edo Chromen, bere menutik, eta han instalatu ahal izango duzu.',
  'Toca Compartir (el cuadrado con la flecha; en iOS 26, dentro del botón «⋯») y luego «Añadir a pantalla de inicio», con «Abrir como app web» activado.': 'Ukitu Partekatu (gezidun karratua; iOS 26n, «⋯» botoiaren barruan) eta gero «Gehitu hasierako pantailan», «Ireki web aplikazio gisa» aktibatuta.',
  'Toca Compartir, arriba a la derecha junto a la dirección, y luego «Añadir a pantalla de inicio».': 'Ukitu Partekatu, goian eskuinean helbidearen ondoan, eta gero «Gehitu hasierako pantailan».',
  'Abre el menú del navegador, toca Compartir y luego «Añadir a pantalla de inicio».': 'Ireki nabigatzailearen menua, ukitu Partekatu eta gero «Gehitu hasierako pantailan».',
  'Abre el menú del navegador (los tres puntos) y toca «Instalar app» o «Añadir a pantalla de inicio».': 'Ireki nabigatzailearen menua (hiru puntuak) eta ukitu «Instalatu aplikazioa» edo «Gehitu hasierako pantailan».',
  'Abre el menú (las tres rayas), toca «Añadir página a» y luego «Pantalla de inicio».': 'Ireki menua (hiru marrak), ukitu «Gehitu orria hona» eta gero «Hasierako pantaila».',
  'Abre el juego en el ordenador: el mando se conecta solo en cuanto esté.': 'Ireki jokoa ordenagailuan: agintea berez konektatuko da prest dagoenean.', 'Si no conecta, lee otra vez el código del ordenador.': 'Konektatzen ez bada, irakurri berriro ordenagailuko kodea.',
  '¡Todas hechas!': 'Denak eginda!', 'sello conseguido': 'zigilua lortuta', 'completa todas para ganar el sello': 'osatu denak zigilua irabazteko', 'Con': 'Nork:', 'Cerrar': 'Itxi',
};
let LANG = (navigator.language || 'es').toLowerCase().startsWith('eu') ? 'eu' : 'es';
const T = (s) => (LANG === 'eu' && EU[s]) || s;
const traduce = () => {
  document.documentElement.lang = LANG; document.querySelectorAll('[data-t]').forEach(n => { n.textContent = T(n.dataset.t); });
  $('#code').setAttribute('aria-label', T('Código')); $('#bFull').setAttribute('aria-label', T('Pantalla completa'));
};
const $ = (s) => document.querySelector(s);
traduce();

// ---------- de qué juego es mando ----------
// (cada juego, con su nombre: el que trae el enlace del QR —j=pilota—, el que dice el ordenador al conectar y, al abrir la app sola, el último. 22 dic 2026;
// el autor: «Hay que desvincular un juego de otro»: abierta desde Herri Pilota, esta página decía «Herrizherri»)
const JGO = 'herrizherri-mando-juego', NOMBRE = { pilota: 'Herri Pilota', herriz: 'Herriz Herri' };
function ponJuego(j) { if (!NOMBRE[j]) return; try { localStorage.setItem(JGO, j); } catch (e) { /* sin guardar */ } document.getElementById('jgo').textContent = NOMBRE[j]; document.documentElement.classList.toggle('hp', j === 'pilota'); document.title = NOMBRE[j] + ' · Mando'; }
{ let j = new URLSearchParams(location.search).get('j'); if (!j) { if (SECRETO.test(location.hash.slice(1))) j = 'herriz'; else try { j = localStorage.getItem(JGO); } catch (e) { /* sin leer */ } } ponJuego(j); }

// ---------- la conexión (llamada.js) ----------
const DICE = {
  busca: 'Buscando el ordenador…', casa: 'Buscando el ordenador…', pide: 'Buscando el ordenador…', numero: 'Mira si en el ordenador sale este mismo número y di que sí.', contesta: 'El ordenador ha contestado: conectando…',
  usado: 'Ese código ya no vale. Lee el que sale ahora en el ordenador.', nadie: 'No encuentro el juego con ese código. Mira el código en el ordenador y que su ventana del mando siga abierta.',
  ocupado: 'Ya hay otro móvil de mando en el ordenador. Para usar este, lee el código de su pantalla.', rechazado: 'En el ordenador han dicho que no es este móvil.', roto: 'Los dos números no cuadran: puede haber alguien en medio. Empieza otra vez con un código nuevo.',
  adios: 'El juego ha cerrado el mando.', antes: 'El juego del ordenador es de otra versión. Recarga su página y vuelve a leer el código.', red: 'No llego a ningún servidor para presentarme al ordenador. Comprueba internet en el móvil: lo vuelvo a intentar…',
};
let conectado = false, tardaT = 0;
const msg = (t, mal) => { $('#msg').textContent = t ? T(t) : ''; $('#msg').classList.toggle('mal', !!mal); };
// (la pantalla de conectar: el formulario del código, o la rueda mientras se conecta; si tarda, los servidores con que se presenta, en verde los que contestan, y la opción de
// escribir el código)
function pantalla(esperando) {
  $('#espera').classList.toggle('hide', !esperando); $('#forma').classList.toggle('hide', esperando); $('#num').classList.add('hide'); $('#conn').classList.remove('num'); $('#otro').classList.add('hide'); clearTimeout(tardaT); $('#go').disabled = esperando;
  if (esperando) tardaT = setTimeout(() => { for (const x of ['#otro', '#vias']) $(x).classList.remove('hide'); }, 5000); else $('#vias').classList.toggle('hide', !$('#msg').classList.contains('mal'));
}
const vias = (e = {}) => {
  $('#vias').innerHTML = CAMINOS.map(c => `<span class="${e[c.n] || ''}">${c.n}</span>`).join('');
  const L = CAMINOS.map(c => e[c.n]); if (!conectado && L.length && L.every(x => x === 'mal')) msg(DICE.red, true);
};
function cambia(fase, por) {
  const estaba = conectado; conectado = fase === 'ok';
  if (conectado) { clearTimeout(tardaT); msg(''); $('#go').disabled = false; vista(true); estado(); despierta(); ofrece(); return; }
  if (estaba) { soltarTodo(); estado(); }   // (si se corta, los botones siguen a la vista mientras vuelve; si no lo consigue, la pantalla de conectar)
  if (fase === 'no') { vista(false); msg(DICE[por], por !== 'adios'); pantalla(false); return; }
  if (fase === 'numero') { pantalla(true); clearTimeout(tardaT); $('#espera').classList.add('hide'); $('#num').textContent = por; $('#num').classList.remove('hide'); $('#conn').classList.add('num'); msg(DICE.numero); vibra(30); return; }
  if (fase === 'casa' && por === 'espera') { vista(false); $('#msg').textContent = T('Abre el juego en el ordenador: el mando se conecta solo en cuanto esté.') + ' ' + T('Si no conecta, lee otra vez el código del ordenador.'); $('#msg').classList.remove('mal'); return; }
  msg(DICE[fase]); if (fase !== 'contesta') pantalla(true);
}
const L = new Llamada({ alCambiar: cambia, alOir: del, alVias: vias });
const dicho = [];
const envia = (m) => { if (demo) { dicho.push(m); if (dicho.length > 200) dicho.shift(); } L.manda(m); };   // (demo: de prueba, sin ordenador: lo que se habría mandado; tools/prueba-mandotodo.mjs, M6)
// lo que dice el ordenador
let C = { m: 'menu', tit: '', pal: '', mira: false, tac: true, b: {}, fijo: [], esp: [] }, ctxK = '', demo = false, MIS = null;
function del(m) {
  if (m.t === 'hola') { if (m.juego) ponJuego(m.juego); LANG = m.lang === 'eu' ? 'eu' : 'es'; traduce(); pinta(); pintaMis(); }
  else if (m.t === 'ctx') { const k = JSON.stringify(m); if (k === ctxK) return; const igual = forma(m) === forma(C) && ctxK, ant = C, ctx0 = ctxK; ctxK = k; C = m; if (igual) retoca(); else if (ctx0 && mano(m) === mano(ant)) { pintaArriba(deArriba()); retoca(); } else { soltarTodo(); pinta(); } }
  else if (m.t === 'mis') { MIS = m.lista?.length ? m : null; pintaMis(); estado(); }
}
setInterval(() => { if (conectado) envia({ t: 'ping' }); }, 2000);   // (señal de vida: el ordenador contesta con sus botones, por si algo se perdió)
// (arriba a la izquierda: verde y en qué se está; amarillo mientras se vuelve a conectar)
function estado() {
  const ok = conectado || demo;
  $('#est').classList.toggle('ok', ok);
  $('#estT').innerHTML = ok ? '<b></b>' : '';
  $('#est').dataset.jug = ok && C.jug || '';   // (uno contra uno: qué jugador es este móvil, con su color)
  if (ok) $('#estT b').textContent = T(C.tit || 'Conectado'); else $('#estT').textContent = T('Reconectando…');
  // (en el pueblo, en vez de «En el pueblo», la misión que sigues)
  const q = ok && MIS && C.m === 'juego'; $('#qst').classList.toggle('hide', !q); $('#estT').classList.toggle('hide', !!q);
}
// las misiones: la que sigues arriba, y todas en su panel
function pintaMis() {
  if (!MIS) { $('#mis').classList.add('hide'); return; }
  const L = MIS.lista, f = L.find(x => x.sigue), hechas = L.filter(x => x.st === 'hecha').length;
  $('#qst small').textContent = f ? f.t : MIS.pueblo; $('#qst b').textContent = f ? f.pasos[Math.min(f.k, f.pasos.length - 1)] || '' : T('¡Todas hechas!');
  $('#qst').setAttribute('aria-label', T('Misiones') + ': ' + $('#qst small').textContent + '. ' + $('#qst b').textContent);
  $('#misH').textContent = T('Misiones') + ' · ' + MIS.pueblo;
  $('#misP').textContent = `${hechas}/${L.length} · ${T(MIS.sello ? 'sello conseguido' : 'completa todas para ganar el sello')}`;
  $('.mis-bar i').style.width = (hechas / L.length * 100) + '%';
  const ol = $('#misL'); ol.innerHTML = '';
  for (const M of L) {
    const li = document.createElement('li'), b = document.createElement('button'); li.className = M.st + (M.sigue ? ' sigue' : '');
    const est = M.sigue ? 'La sigues' : { hecha: 'Hecha', curso: 'En curso', nueva: 'Nueva' }[M.st];
    b.innerHTML = '<b></b><em></em>'; b.querySelector('b').textContent = M.t; b.querySelector('em').textContent = T(est);
    if (M.sigue) { const o = document.createElement('ol'); M.pasos.forEach((t, k) => { const x = document.createElement('li'); x.textContent = t; if (k < M.k) x.className = 'ok'; else if (k === M.k) x.className = 'now'; o.appendChild(x); }); b.appendChild(o); }
    else if (M.pasos[0]) { const p = document.createElement('p'); p.textContent = M.pasos[0]; b.appendChild(p); }
    if (M.con) { const s = document.createElement('small'); s.textContent = T('Con') + ' ' + M.con; b.appendChild(s); }
    if (M.st !== 'hecha' && !M.sigue) b.onclick = () => { vibra(); envia({ t: 'seguir', i: M.i }); L.forEach(x => { x.sigue = x === M; }); pintaMis(); };
    else b.disabled = M.st === 'hecha';
    li.appendChild(b); ol.appendChild(li);
  }
}
$('#qst').onclick = () => { soltarTodo(); vibra(); $('#mis').classList.remove('hide'); $('#misL').scrollTop = 0; };
$('#misX').onclick = () => $('#mis').classList.add('hide');
$('#misX').setAttribute('aria-label', T('Cerrar'));
function vista(mando) { $('#conn').classList.toggle('hide', mando); $('#pad').classList.toggle('hide', !mando); if (mando) requestAnimationFrame(coloca); }
// (la pantalla no se apaga mientras se juega)
async function despierta() { try { await navigator.wakeLock?.request('screen'); } catch (e) { } }
// (al volver a la página, por ejemplo desde otra app, la pantalla sigue encendida; y si iOS cortó la conexión mientras tanto, se vuelve a llamar)
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (conectado) despierta(); else L.despierta(); });

// ---------- los botones de cada momento ----------
// Los mismos que se ven en la pantalla del juego al jugar en el móvil, para no confundir: en el fútbol y en la pelota, sus
// botones (forma, color, icono y sitio: src/futbol/hud.js y src/pelota/hud.js); en lo demás, los círculos morados del
// pueblo, con el principal en rosa. Cada uno con su nombre dentro; si el nombre no cabe, solo el icono.
const vibra = (ms = 12) => { try { navigator.vibrate?.(ms); } catch (e) { } };
const pulsados = new Map();   // botón → mensaje para soltarlo
function soltarTodo() { for (const [, m] of pulsados) envia(m); pulsados.clear(); document.querySelectorAll('.down, .on').forEach(b => { b.classList.remove('down', 'on'); if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false'); }); }
// un botón: al apoyar el dedo se pulsa y al levantarlo se suelta (los que se quedan puestos, como Correr en el pueblo, se
// quitan al tocarlos otra vez)
function enlaza(b, down, up, queda) {
  // (atrapa, de lejos: el dedo ha caído fuera, pero este es el botón más cercano)
  const pulsa = (e) => {
    e.preventDefault(); e.stopPropagation(); vibra();
    if (queda) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); envia(on ? down : up); if (on) pulsados.set(b, up); else pulsados.delete(b); return; }
    try { b.setPointerCapture(e.pointerId); } catch (er) { }
    b.classList.add('down'); envia(down); pulsados.set(b, up);
  };
  b.addEventListener('pointerdown', pulsa); b._pulsa = pulsa;
  const fin = () => { if (!b.classList.contains('down')) return; b.classList.remove('down'); pulsados.delete(b); envia(up); };
  b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin); b.addEventListener('lostpointercapture', fin);
}
// (en una lista que se desplaza: el toque vale al levantar el dedo donde se apoyó; si se mueve, es que se está desplazando)
function toque(b, haz) {
  let p = null; const deja = () => { p = null; b.classList.remove('down'); };
  b.addEventListener('pointerdown', (e) => { e.stopPropagation(); p = { x: e.clientX, y: e.clientY }; b.classList.add('down'); });
  b.addEventListener('pointermove', (e) => { if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) deja(); });
  b.addEventListener('pointerup', () => { if (!p) return; deja(); vibra(); haz(); });
  b.addEventListener('pointercancel', deja); b.addEventListener('pointerleave', deja);
}
// (lo que en el ordenador se escribe, como el nombre de un perfil: con el teclado del móvil)
function escribe(t, v, vale) {
  const f = $('#escribe'), i = f.querySelector('input'); f.querySelector('label').textContent = t; i.value = v; f.classList.remove('hide'); i.focus(); i.select();
  const fin = (ok) => { f.classList.add('hide'); i.blur(); f.onsubmit = null; if (ok) vale(i.value.trim()); };
  f.onsubmit = (e) => { e.preventDefault(); fin(true); }; f.querySelector('[data-no]').onclick = () => fin(false);
}
const bt = (i, d) => ({ t: 'bt', i, d });
// (los iconos de los botones: de trazo, los mismos que en la pantalla del juego, ui/iconosTrazo.js. Los de pasear por el pueblo, que en su pantalla son de madera, siguen en
// iconos/<nombre>.webp)
const ico = (i) => { const n = C.ic?.[i]; return !n || !/^[a-z]+$/.test(n) ? '' : TRAZO[n] ? trazo(n) : `<img src="iconos/${n}.webp" alt="" draggable="false">`; };
const FUT = { 0: 'fb-pass', 1: 'fb-shoot', 4: 'fb-swap', 7: 'fb-sprint' }, PEL = { 0: 'pel-hit', 1: 'pel-drop', 2: 'pel-drop pel-cut', 7: 'pel-drop pel-sprint' };
// (arriba, redondos y con su icono; si no tuviera, su nombre)
// (en la pelota, como los de su pantalla: la pausa, el descanso con los que te quedan —en oro si ya está pedido— y la pelota)
function sis(i) {
  const x = document.createElement('button'), n = T(C.b[i]); x.className = 'sis'; x.dataset.b = i; x.setAttribute('aria-label', n);
  x.innerHTML = ico(i) || '<span class="txt"></span>'; const t = x.querySelector('.txt'); if (t) t.textContent = n;
  x.insertAdjacentHTML('beforeend', '<i class="n"></i>'); marca(x, i); return x;
}
function marca(x, i) { const k = x.querySelector('.n'); if (k) k.textContent = C.n?.[i] || ''; x.classList.toggle('pedido', !!C.on?.[i]); }
// (los de acción, en su estilo; los de la pelota, sin icono, como en su pantalla: el icono sale solo si el nombre no cabe;
// los del pueblo, solo con su icono, que ya se entiende: Acción, Saltar, Correr, Mochila, Anotar, Seguir…)
function accion(i, prim) {
  const x = document.createElement('button'), n = T(C.b[i]), e = C.estilo;
  x.className = 'bt ' + (e === 'futbol' ? 'fb ' + (FUT[i] || '') : e === 'pelota' ? 'pel ' + (PEL[i] || '') : 'cb' + (prim ? ' prim' : ''));
  x.dataset.b = i; x.setAttribute('aria-label', n);
  x.innerHTML = ico(i) + '<span class="nom"></span>';
  x.querySelector('.nom').textContent = n; if (e !== 'futbol' && e !== 'pelota' && ico(i)) x.classList.add('icono'); return x;
}
const CIERRA = /cerrar|salir|volver|atrás|ahora no|itxi|irten|itzuli|^(✕|×|x)$/i;
// (cada botón copiado: su nombre, si es el elegido y si es el principal; de un juego anterior, solo el nombre)
const boton = (x) => typeof x === 'string' ? { t: x } : { t: String(x?.t || ''), on: !!x?.on, p: typeof x?.p === 'boolean' ? x.p : undefined, g: String(x?.g || ''), c: !!x?.c, v: typeof x?.v === 'string' ? x.v : undefined };
const deArriba = (c = C) => [...(c.arriba || []), 4, 5, 8, 9].filter((i, n, L) => (c.b || {})[i] && !(c.der || []).includes(i) && L.indexOf(i) === n);
function pintaArriba(top) {
  const sup = $('#sup'); for (const x of sup.children) if (pulsados.has(x)) { envia(pulsados.get(x)); pulsados.delete(x); }
  sup.innerHTML = ''; $('#top').classList.toggle('fila', top.length > 3);
  // (en la pelota, como los de su pantalla: un bloque con los colores del juego; index.html, #sup.depel —«pel» a secas es la clase de los botones de golpe—)
  { const pel = C.estilo === 'pelota'; sup.classList.toggle('depel', pel); $('#top').classList.toggle('depel', pel); }
  for (const i of top) { const x = sis(i); sup.appendChild(x); enlaza(x, bt(i, 1), bt(i, 0)); }
}
let ofreceYa = null;   // (ofrece(), en cuanto esté lista: el mando se pinta por primera vez antes)
function pinta() {
  const b = C.b || {}, esp = C.esp || [], fijos = (C.fijo || []).filter(i => b[i]), der = C.der || [], e = C.estilo;
  // arriba, los de sistema (cuaderno, mapa, perro, menú, pausa, salir…) y, delante, los de acción que se usan poco (en el
  // pueblo, la mochila y los prismáticos); a la derecha, los de acción: en el fútbol y en la pelota, los de su pantalla; en
  // lo demás, el principal, los demás y, al final, los que se quedan puestos
  const top = deArriba();
  const acc = esp.length ? [] : e === 'futbol' ? [1, 0, 7, 4].filter(i => b[i]) : e === 'pelota' ? [0, 1, 2, 7].filter(i => b[i])
    : [0, 1, 2, 3, ...der, 7].filter((i, n, L) => b[i] && L.indexOf(i) === n && !top.includes(i) && !fijos.includes(i)).concat(fijos.filter(i => !top.includes(i)));
  pintaArriba(top);
  // izquierda: la palanca, o el panel táctil
  $('#base').classList.toggle('hide', !C.pal); ofreceYa?.();   // (el aviso de instalar: fuera mientras se juega)
  $('#tp').classList.toggle('hide', !C.tac || !!C.pal);
  // derecha: los botones de acción, la copia de los del minijuego o «¡A jugar!»
  const bts = $('#bts'); bts.innerHTML = ''; bts.className = e === 'futbol' ? C.modo || 'atk' : '';
  acc.forEach((i, n) => {
    const q = fijos.includes(i), x = accion(i, !n && !q);
    if (q) { x.classList.add('queda'); x.setAttribute('aria-pressed', 'false'); }
    bts.appendChild(x); enlaza(x, bt(i, 1), bt(i, 0), q);
  });
  // (LA LISTA ENTERA —28 dic 2026; el autor: «algunos botones del mando no funcionaban. Tenía que recurrir al cursor del ordenador»—: con más de diez, se desplaza con el
  // dedo —y entonces se pulsa al levantarlo, si no se ha movido—, con el título de cada grupo y el principal siempre arriba, a mano. Si solo cambia algún nombre —«Jugar con
  // Unai»—, se queda donde estaba)
  const E = $('#esp'), larga = esp.length > 10 || esp.some(x => x?.g || x?.v != null), sube = E._de === C.m + C.tit ? E.scrollTop : 0; let grupo = ''; E._de = C.m + C.tit;
  E.innerHTML = ''; E.classList.toggle('hide', !esp.length); E.classList.toggle('dos', esp.length > 4); E.classList.toggle('larga', larga);
  esp.map(boton).forEach(({ t, on, p, g, c, v }, n) => {
    if (larga && g !== grupo && !p) { grupo = g; if (g) { const h = document.createElement('small'); h.textContent = g; E.appendChild(h); } }
    // (solo su nombre: el móvil es un mando, la explicación está en la pantalla del ordenador)
    const x = document.createElement('button'); x.textContent = t;
    x.className = (p ?? !n) ? 'prim' : CIERRA.test(t) ? 'cierra' : ''; x.classList.toggle('on', !!on); x.classList.toggle('cerrado', c);
    const m = { t: 'esp', n, k: t, g }; E.appendChild(x);
    if (v != null) { x.classList.add('campo'); x.textContent = v ? `${t}: ${v}` : t; toque(x, () => escribe(t, v, (w) => { envia({ ...m, d: 1, v: w }); envia({ ...m, d: 0 }); })); }
    else if (larga) toque(x, () => { envia({ ...m, d: 1 }); envia({ ...m, d: 0 }); });
    else enlaza(x, { ...m, d: 1 }, { ...m, d: 0 });   // (k: cómo se llama, para que el ordenador pulse ese y no el que ocupe su número)
  });
  E.scrollTop = sube;
  $('#jugar').classList.toggle('hide', !C.jugar || !!esp.length);
  estado(); coloca();
}
// (en el mismo momento solo cambian los nombres, como PASE, que al defender es ROBAR: se cambian en su sitio, sin soltar lo
// que se tiene pulsado, como el Sprint)
// (y en una lista para elegir, como las razas del perro, solo cuál está elegida: se marca en su sitio)
const forma = (c) => JSON.stringify([c.m, c.estilo, c.esq || '', Object.keys(c.b || {}), c.fijo, c.der, c.arriba, (c.esp || []).map(x => { const o = boton(x); return [o.t, o.p, o.g, o.c, o.v]; }), c.pal, c.tac, c.mira, c.jugar]);
// (SI SOLO CAMBIAN LOS DE ARRIBA, LA MANO NO SE SUELTA —22 dic 2026; el autor: «en el mando… me cuesta bastante golpear»—. Al echarse a rodar la
// pelota desaparece el botón de cambiarla, y al acabar el tanto sale el del descanso: con cada uno se volvía a pintar el mando entero y se soltaba lo
// que tenías apretado. Si estabas cargando GOLPE, el golpe salía solo a medio cargar, o el dedo se quedaba sin botón. Ahora se cambian ellos solos)
const mano = (c) => { const T = new Set(deArriba(c)); return JSON.stringify([c.m, c.estilo, c.esq || '', Object.keys(c.b || {}).filter(i => !T.has(+i)), c.fijo, c.der, (c.esp || []).map(x => { const o = boton(x); return [o.t, o.p, o.g, o.c, o.v]; }), c.pal, c.tac, c.mira, c.jugar]); };
function retoca() {
  estado();   // (el título, que puede cambiar con los mismos botones: «Jugador 2 · Ane»)
  $('#bts').className = C.estilo === 'futbol' ? C.modo || 'atk' : '';
  for (const x of document.querySelectorAll('#bts .bt')) {
    const i = +x.dataset.b, n = T(C.b[i]); x.setAttribute('aria-label', n); x.querySelector('.nom').textContent = n;
    if (C.estilo === 'futbol' && TRAZO[C.ic?.[i]]) { x.querySelector('svg')?.remove(); x.insertAdjacentHTML('afterbegin', trazo(C.ic[i])); }
  }
  const E = [...$('#esp').querySelectorAll('button')]; (C.esp || []).forEach((o, n) => E[n]?.classList.toggle('on', !!boton(o).on));
  for (const x of document.querySelectorAll('#sup .sis')) marca(x, +x.dataset.b);
  estado(); encaja();
}
// dónde va cada cosa, a la medida de cada mitad: la palanca abajo a la izquierda; a la derecha, en el fútbol y en la
// pelota, sus botones como en su pantalla, a la escala de la mitad; en lo demás, el principal en la esquina y los demás a
// su izquierda, encima y en diagonal; si hay uno que se queda puesto (Correr), ese a la izquierda del principal y los demás
// encima, como en la pantalla del pueblo con el móvil en vertical: Acción en la esquina, Saltar encima y Correr a su
// izquierda. Con tres o menos, más grandes, que son los que más se usan
const lim = (v, a, z) => Math.max(a, Math.min(z, v));
const FUTP = { 1: [10, 8, 84], 0: [101, 1, 82], 7: [18, 108, 68], 4: [105, 92, 74] };   // (fútbol, a escala 1: hueco a la derecha, hueco abajo y tamaño)
function coloca() {
  const zi = $('#izq'), zd = $('#der'), m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--m')) || 16;
  if (!zd.clientWidth) return;
  const db = Math.round(lim(Math.min(zi.clientWidth * 0.5, zi.clientHeight * 0.36), 96, 124));
  zi.style.setProperty('--db', db + 'px'); ponBase(m + db / 2, zi.clientHeight - m - db / 2);
  const W = zd.clientWidth, H = zd.clientHeight, ks = [...$('#bts').children], e = C.estilo, arriba = 32;   // (arriba: el aviso de mirar)
  const pon = (x, px, py, d) => { x.style.left = px + 'px'; x.style.top = py + 'px'; x.style.setProperty('--d', d + 'px'); };
  if (e === 'futbol') {
    const u = lim(Math.min((W - 2 * m) / 240, (H - 2 * m - arriba) / 178), 0.7, 1.4); zd.style.setProperty('--u', u);
    for (const x of ks) { const [r, bo, s] = FUTP[x.dataset.b] || FUTP[1]; pon(x, W - m - (r + s / 2) * u, H - m - (bo + s / 2) * u, s * u); }
  } else if (e === 'pelota') {
    // (en arco, como en la pantalla del partido: GOLPE en la esquina y DEJADA, CORTADA y ESPRINT a la misma distancia de su
    // centro, a 180°, 135° y 90°; el autor, 19 de noviembre de 2026: «la misma distancia entre los tres botones… GOLPE…
    // redúcelo un poquito». En la pasaka, sin esprint, el globo va donde la cortada)
    // (ESPRINT EN LA ESQUINA Y GOLPE ENCIMA, de serie desde la noche del 22 dic 2026 —el autor: «quiero que sprint esté… donde el golpe, y donde pone
    // sprint, que sea golpe»—: el esprint abajo, donde descansa el pulgar, y GOLPE encima. Con «Botón de la esquina: Golpe» en Ajustes —esq: 'golpe'—,
    // al revés)
    // (y LOS TRES GOLPES, IGUALES, Y EL ESPRINT, UN POCO MENOR —esa misma noche; el autor: «Quiero que el botón de golpe tenga el mismo tamaño que el
    // resto, pero que dejada, cortada y golpe… sean un poquito más grandes que el de sprint»—: 112 cada golpe —más que los pequeños de antes— y 96 el esprint)
    // (y LOS CUATRO, IGUALES —23 dic 2026; el autor: «No. Quiero que todos los botones sean iguales»—: el esprint, 112 como los golpes, igual que en la pantalla del juego)
    // (y COMO EN EL FIFA DEL MÓVIL: UNO GRANDE EN LA ESQUINA Y TRES IGUALES, MÁS PEQUEÑOS, EN ABANICO —23 dic 2026; el autor: «No, más grande el de sprint.
    // Aplica una lógica como el FIFA», «la separación entre los 4 es demasiada, mira la referencia de FIFA» y, con una foto de cerca de esos botones, «mira la
    // foto del mando»—: el de la esquina —el ESPRINT, o GOLPE con esq: 'golpe'—, grande; los otros tres, iguales, 0,73 veces su diámetro, a 1,2 diámetros de
    // su centro: el de arriba, un poco hacia el borde —4°—; el del medio, en diagonal; el de la izquierda, un poco hacia abajo. Igual que en la pantalla del
    // juego: pelota/hud.js)
    // (y más juntos que en la foto —«Mucho espacio entre botones, reduce»—: R, de 162 a 132, y el abanico un poco más abierto, 6°: unos 14 px entre vecinos)
    const esp = ks.some(x => +x.dataset.b === 7), e7 = esp && C.esq !== 'golpe', G = 136, S = 100, R = 132, Rk = R * 0.9945, Rj = R * 0.1045, Q = R * Math.SQRT1_2;
    const mb = 10, u = lim(Math.min((W - m - 8) / (G / 2 + Rk + S / 2), (H - mb - 6) / (G / 2 + (esp ? Rk : Q) + S / 2)), 0.66, 1.2); zd.style.setProperty('--u', u);   // (22 dic 2026, el autor: «hacer los botones un poco más grandes porque me cuesta acertar»: hasta donde deja el alto)
    const cx = W - m - G / 2 * u, cy = H - mb - G / 2 * u, esquina = e7 ? 7 : 0, encima = e7 ? 0 : 7;
    for (const x of ks) { const i = +x.dataset.b; if (i === esquina) pon(x, cx, cy, G * u); else if (i === encima) pon(x, cx + Rj * u, cy - Rk * u, S * u); else if (i === 1) pon(x, cx - Rk * u, cy + Rj * u, S * u); else pon(x, cx - Q * u, cy - Q * u, S * u); }
  } else {
    const pocos = ks.length <= 3, dA = Math.round(pocos ? lim(Math.min(W * 0.3, H * 0.36), 80, 120) : lim(Math.min(W * 0.25, H * 0.31), 72, 104));
    const dS = Math.round(pocos ? lim(dA * 0.8, 64, 96) : lim(dA * 0.76, 56, 80)), cx = W - m - dA / 2, cy = H - m - dA / 2, D = dA / 2 + dS / 2 + 14;
    const huecos = ks.some(x => x.classList.contains('queda')) ? [[0, -D], [-D, -D], [-2 * D, 0]] : [[-D, 0], [0, -D], [-D, -D]];
    let n = 0;
    ks.forEach((x, k) => {
      if (!k && !x.classList.contains('queda')) { pon(x, cx, cy, dA); return; }
      if (x.classList.contains('queda')) { pon(x, cx - D, cy, dS); return; }
      const [hx, hy] = huecos[Math.min(n++, 2)]; pon(x, cx + hx, cy + hy, dS);
    });
  }
  encaja();
}
// cada nombre, entero dentro de su botón (las cuatro esquinas del rótulo dentro del círculo): si no cabe, la letra baja
// hasta 11 px y, si aun así no cabe, se queda solo el icono (con su nombre para el lector de pantalla). Los nombres de los
// botones copiados del minijuego, enteros: si no caben, la letra baja hasta 12 px.
function enCirculo(c, s) {
  const r = c.getBoundingClientRect(), R = r.width / 2 - 6, cx = r.left + r.width / 2, cy = r.top + r.height / 2, rg = document.createRange(); rg.selectNodeContents(s); const t = rg.getBoundingClientRect();   // (lo que ocupa el texto de verdad, aunque se salga de su caja)
  return [[t.left, t.top], [t.right, t.top], [t.left, t.bottom], [t.right, t.bottom]].every(([px, py]) => Math.hypot(px - cx, py - cy) <= R);
}
function encaja() {
  for (const x of document.querySelectorAll('#bts .bt:not(.icono)')) {
    const s = x.querySelector('.nom'); x.classList.remove('solo'); s.style.fontSize = ''; if (!s.textContent) continue;
    for (let f = parseFloat(getComputedStyle(s).fontSize); !enCirculo(x, s) && f > 11; f--) s.style.fontSize = (f - 1) + 'px';
    if (!enCirculo(x, s) && x.querySelector('img, svg')) x.classList.add('solo');
  }
  // (en la pelota, la palabra de los cuatro botones al mismo tamaño: el de la que menos sitio tiene)
  { const N = [...document.querySelectorAll('#bts .bt.pel .nom')].filter(s => s.textContent), f = Math.min(...N.map(s => parseFloat(getComputedStyle(s).fontSize))); if (N.length > 1 && isFinite(f)) for (const s of N) s.style.fontSize = f + 'px'; }
  for (const s of document.querySelectorAll('.txt')) {
    s.style.fontSize = ''; if (!s.textContent) continue;
    const cabe = () => s.scrollWidth <= s.clientWidth + 1 && s.scrollHeight <= s.clientHeight + 1;
    for (let f = parseFloat(getComputedStyle(s).fontSize); !cabe() && f > 10; f--) s.style.fontSize = (f - 1) + 'px';
  }
  // (en la lista larga cada fila mide lo que pide su nombre: no hay que encogerlo)
  if ($('#esp').classList.contains('larga')) { for (const x of $('#esp').children) x.style.fontSize = ''; return; }
  for (const x of document.querySelectorAll('#esp button')) {
    x.style.fontSize = '';
    const cabe = () => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 1;
    for (let f = parseFloat(getComputedStyle(x).fontSize); !cabe() && f > 12; f--) x.style.fontSize = (f - 1) + 'px';
  }
  // (y todos con la misma letra, la del que menos cabe: si no, uno se veía grande y el de al lado pequeño)
  const E = [...document.querySelectorAll('#esp button')], f = Math.min(...E.map(x => parseFloat(getComputedStyle(x).fontSize)));
  for (const x of E) x.style.fontSize = f + 'px';
}
addEventListener('resize', () => requestAnimationFrame(coloca));
document.fonts?.addEventListener?.('loadingdone', () => requestAnimationFrame(encaja));   // (con la letra del juego ya cargada, se mide otra vez)
$('#bJugar').addEventListener('click', () => { vibra(); envia({ t: 'jugar' }); });
// (pantalla completa: donde se puede; en el iPhone no hay, y el botón no sale)
const fullOk = !!document.documentElement.requestFullscreen;
$('#bFull').classList.toggle('hide', !fullOk);
$('#bFull').onclick = () => { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen?.() : d.requestFullscreen?.({ navigationUI: 'hide' }))?.catch?.(() => {}); try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) { } };

// ---------- izquierda: la palanca o el panel táctil ----------
// (como en el juego: donde se apoye el pulgar, en toda la mitad, sale el aro y el botón blanco se mueve desde su centro;
// en reposo, abajo, el círculo de trazos de MOVER)
const izq = $('#izq'), base = $('#base'), knob = $('#knob'), bola = $('#knob i');
let st = null, ej = { x: 0, y: 0 }, ejSucio = false, cur = { dx: 0, dy: 0 }, toques = new Map(), rue = 0;
const ponBase = (x, y) => { base.style.left = x + 'px'; base.style.top = y + 'px'; };
const empuja = (e) => {
  const R = knob.offsetWidth * 0.45; let dx = e.clientX - st.ox, dy = e.clientY - st.oy; const l = Math.hypot(dx, dy);
  if (l > R) { dx *= R / l; dy *= R / l; }
  bola.style.transform = `translate(${dx}px, ${dy}px)`;
  ej = { x: +(dx / R).toFixed(3), y: +(-dy / R).toFixed(3) }; ejSucio = true;
};
izq.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  e.preventDefault(); try { izq.setPointerCapture(e.pointerId); } catch (er) { }
  if (C.pal) {
    // (otro dedo en la palanca manda él: si el anterior se quedó enganchado sin su «soltar», tocar otra vez lo arregla)
    if (st) { if (e.pointerId === st.id) return; paraPalanca(); }
    const r = izq.getBoundingClientRect(); st = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    knob.style.left = (e.clientX - r.left) + 'px'; knob.style.top = (e.clientY - r.top) + 'px'; knob.classList.remove('hide'); base.classList.add('activa'); empuja(e);
  } else if (C.tac) toques.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), mov: 0 });
});
izq.addEventListener('pointermove', (e) => {
  if (st && e.pointerId === st.id) empuja(e);
  else if (toques.has(e.pointerId)) {
    const p = toques.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.mov += Math.abs(dx) + Math.abs(dy);
    if (toques.size >= 2) rue += dy / toques.size; else { cur.dx += dx; cur.dy += dy; }   // (dos dedos: desplazar la lista)
  }
});
// (al soltar, el «quieto» se manda tres veces, por si alguno se pierde por el camino: si no, el jugador seguía andando
// hacia donde apuntaba el pulgar)
let quieto = [];
function paraPalanca() {
  if (!st) return;
  st = null; knob.classList.add('hide'); bola.style.transform = ''; base.classList.remove('activa'); ej = { x: 0, y: 0 }; ejSucio = false;
  envia({ t: 'ej', x: 0, y: 0 }); quieto.forEach(clearTimeout);
  quieto = [150, 450].map(ms => setTimeout(() => { if (!st) envia({ t: 'ej', x: 0, y: 0 }); }, ms));
}
const sueltaIzq = (e) => {
  if (st && e.pointerId === st.id) paraPalanca();
  const p = toques.get(e.pointerId);
  if (p) { toques.delete(e.pointerId); if (e.type === 'pointerup' && p.mov < 12 && performance.now() - p.t < 350 && !toques.size) { vibra(8); envia({ t: 'clic' }); } }
};
izq.addEventListener('pointerup', sueltaIzq); izq.addEventListener('pointercancel', sueltaIzq); izq.addEventListener('lostpointercapture', sueltaIzq);
// (en el iPhone, a veces el «soltar» no llega a la zona: un gesto del sistema desde el borde, un aviso encima o el dedo que
// sale de la pantalla. Se suelta también desde la ventana y cuando ningún dedo queda dentro de la mitad izquierda)
addEventListener('pointerup', sueltaIzq, true); addEventListener('pointercancel', sueltaIzq, true);
const sinDedos = (e) => {
  if (!st) return; const r = izq.getBoundingClientRect();
  for (const t of e.touches) if (t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom) return;
  paraPalanca();
};
addEventListener('touchend', sinDedos, true); addEventListener('touchcancel', sinDedos, true);
// (si la página se va, por una llamada, otra app o el bloqueo, todo suelto)
const sueltaYa = () => { paraPalanca(); toques.clear(); soltarTodo(); };
addEventListener('blur', sueltaYa); addEventListener('pagehide', sueltaYa);
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') sueltaYa(); });

// ---------- derecha: arrastrar fuera de los botones gira la cámara ----------
const der = $('#der'); let mi = null, acc = { dx: 0, dy: 0 };
// (IMPOSIBLE FALLAR EL BOTÓN —22 dic 2026; el autor: «me cuesta acertar en el botón»—: jugando se mira a la tele, no al móvil. En la pelota y en el
// fútbol, tocar en cualquier sitio de la mitad derecha pulsa el botón más cercano a su borde; GOLPE, con ventaja, que es el que más se usa)
function atrapa(e) {
  let mejor = null, d0 = Infinity;
  for (const x of $('#bts').children) { const r = x.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) - r.width / 2 - (x.dataset.b === '0' && C.estilo === 'pelota' ? 14 : 0); if (d < d0) { d0 = d; mejor = x; } }
  if (mejor && innerWidth < innerHeight && d0 > 120) mejor = null;   // (con el móvil de pie, la mitad derecha es media pantalla: solo cerca de los botones)
  if (mejor) mejor._pulsa(e); return !!mejor;
}
der.addEventListener('pointerdown', (e) => { if (e.target.closest('button, #esp') || mi) return; if (!C.mira) { if (C.estilo === 'pelota' || C.estilo === 'futbol') atrapa(e); return; } e.preventDefault(); try { der.setPointerCapture(e.pointerId); } catch (er) { } mi = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
der.addEventListener('pointermove', (e) => { if (!mi || e.pointerId !== mi.id) return; acc.dx += e.clientX - mi.x; acc.dy += e.clientY - mi.y; mi.x = e.clientX; mi.y = e.clientY; });
const sueltaMi = (e) => { if (mi && e.pointerId === mi.id) mi = null; };
der.addEventListener('pointerup', sueltaMi); der.addEventListener('pointercancel', sueltaMi);
// (la palanca, la cámara y la flecha, unas 30 veces por segundo y solo si cambian)
// lo que se mantiene, se repite: la palanca fuera del centro cada 0,3 s y los botones apretados cada 0,5 s. El ordenador
// suelta lo que no se repita en 1,5 s; así un «soltar» perdido por el camino ya no deja nada pulsado
let ejT = 0, btT = 0;
setInterval(() => {
  if (!conectado) return;
  const n = performance.now();
  if (ejSucio || (st && (ej.x || ej.y) && n - ejT > 300)) { envia({ t: 'ej', x: ej.x, y: ej.y }); ejSucio = false; ejT = n; }
  if (n - btT > 500) { btT = n; for (const [, m] of pulsados) envia({ ...m, d: 1 }); }
  if (acc.dx || acc.dy) { envia({ t: 'mira', dx: acc.dx, dy: acc.dy }); acc = { dx: 0, dy: 0 }; }
  if (cur.dx || cur.dy) { envia({ t: 'cur', dx: cur.dx, dy: cur.dy }); cur = { dx: 0, dy: 0 }; }
  if (Math.abs(rue) >= 1) { envia({ t: 'rueda', dy: -Math.round(rue) * 3 }); rue = 0; }
}, 33);

// ---------- fija: sin zoom ni desplazarse ----------
// El iPhone no hace caso a «user-scalable=no» de la página: con el pellizco o el doble toque se agrandaba y los botones se
// salían de la pantalla (el SPRINT, cortado). Se frenan el pellizco y el doble toque fuera de los botones y, si aun así se
// agranda (un gesto del sistema), la página vuelve a su tamaño. Los dos dedos del panel táctil siguen funcionando: van
// por los eventos de puntero, que no se frenan.
const noZoom = (e) => e.preventDefault();
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, noZoom, { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
let toqueT = 0;
document.addEventListener('touchend', (e) => { const n = e.timeStamp; if (n - toqueT < 320 && e.touches.length === 0 && !e.target.closest('button, input, a')) e.preventDefault(); toqueT = n; }, { passive: false });
const VP = document.querySelector('meta[name=viewport]'), VPC = VP.content;
const encoge = () => { if ((visualViewport?.scale || 1) <= 1.01) return; VP.content = VPC.replace('maximum-scale=1', 'maximum-scale=1.01'); requestAnimationFrame(() => { VP.content = VPC; scrollTo(0, 0); }); };
visualViewport?.addEventListener('resize', encoge); visualViewport?.addEventListener('scroll', () => { if (visualViewport.scale <= 1.01 && (visualViewport.offsetTop || visualViewport.offsetLeft)) scrollTo(0, 0); });
addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); });

// ---------- arranque ----------
document.addEventListener('contextmenu', (e) => e.preventDefault());
const escrito = () => { const v = $('#code').value.trim().toUpperCase(); if (CODIGO.test(v)) L.porCodigo(v); else { msg('El código tiene cinco letras o números.', true); pantalla(false); } };
$('#go').onclick = escrito;
$('#otro').onclick = () => { L.suelta(); msg(''); pantalla(false); $('#code').value = ''; $('#code').focus(); };
$('#code').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 5); if (e.target.value.length === 5) escrito(); });
$('#code').addEventListener('keydown', (e) => { if (e.key === 'Enter') escrito(); });
pinta();
// (del QR llega el secreto, detrás del «#»: se lee y se borra de la dirección, que se puede copiar o quedarse en el historial. Sin él, al ordenador de siempre)
{ const h = location.hash.slice(1); if (h) history.replaceState(null, '', location.pathname + location.search); if (SECRETO.test(h)) L.porQr(h); else if (L.conocida) L.sola(); else if (/^\w{5}(\.|$)/.test(h)) cambia('no', 'antes'); }
// ---------- la app «Mando» ----------
// Instalada, se abre desde su icono como una app más, sin la barra del navegador, en horizontal y a toda la pantalla, y se
// conecta sola. En Android (Chrome, Edge), con su botón; en lo demás, con los pasos de cada navegador: en el iPhone, desde
// Compartir, también en Chrome (iOS 16.4 o más nuevo); dentro de otra app (Instagram, WhatsApp…), abriendo antes el enlace
// en el navegador. Se ofrece en la pantalla de conectar y, una vez, al conectar
const instalada = () => ['fullscreen', 'standalone'].some(d => matchMedia(`(display-mode: ${d})`).matches) || navigator.standalone === true;
const UA = navigator.userAgent, IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const MOVIL = IOS || /Android|Mobi/i.test(UA) || matchMedia('(pointer: coarse)').matches;
const PASOS = {
  dentro: 'Estás dentro de otra app. Abre este enlace en Safari o en Chrome, desde su menú, y allí podrás instalarla.',
  safari: 'Toca Compartir (el cuadrado con la flecha; en iOS 26, dentro del botón «⋯») y luego «Añadir a pantalla de inicio», con «Abrir como app web» activado.',
  chromeIos: 'Toca Compartir, arriba a la derecha junto a la dirección, y luego «Añadir a pantalla de inicio».',
  otroIos: 'Abre el menú del navegador, toca Compartir y luego «Añadir a pantalla de inicio».',
  android: 'Abre el menú del navegador (los tres puntos) y toca «Instalar app» o «Añadir a pantalla de inicio».',
  samsung: 'Abre el menú (las tres rayas), toca «Añadir página a» y luego «Pantalla de inicio».',
};
const navegador = () => /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|TikTok|; wv\)/.test(UA) || (IOS && /GSA\//.test(UA)) ? 'dentro'
  : IOS ? (/CriOS/.test(UA) ? 'chromeIos' : /FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser/.test(UA) ? 'otroIos' : 'safari')
    : /SamsungBrowser/.test(UA) ? 'samsung' : 'android';
const VISTO = 'herrizherri-mando-instalar';
let aviso = null;   // (el de Android para instalar)
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e; ofrece(); });
addEventListener('appinstalled', () => { aviso = null; ofrece(); });
function ofrece() {
  const ver = !instalada() && (!!aviso || MOVIL), txt = T(aviso ? 'Se abre desde su icono, sin el navegador, a toda la pantalla y, la próxima vez, se conecta sola al ordenador.' : PASOS[navegador()]);
  // (en el iPhone, la app instalada no ve lo que se guardó en el navegador: la primera vez hay que darle un código)
  const fin = aviso ? '' : T(IOS ? 'Después, ábrela desde su icono. La primera vez, ponle el código que da el ordenador en «Escribir un código»; desde entonces se conecta sola.' : 'Después, ábrela desde su icono: se abre sin el navegador, a toda la pantalla, y se conecta sola.');
  $('#inst').classList.toggle('hide', !ver); $('#instT').textContent = txt; $('#instF').textContent = fin; $('#instB').classList.toggle('hide', !aviso);
  let visto = false; try { visto = !!localStorage.getItem(VISTO); } catch (e) { }
  // (NUNCA ENCIMA DEL MANDO —auditoría del 27 dic 2026—: el aviso seguía puesto al empezar el partido y tapaba CORTADA y la zona de la palanca hasta que se cerraba a
  // mano. Con la palanca a la vista —se está jugando— se aparta; en los menús, vuelve a ofrecerse)
  $('#instP').classList.toggle('hide', !ver || visto || !conectado || !!C.pal); $('#instPT').textContent = txt + (fin ? ' ' + fin : ''); $('#instPsi').classList.toggle('hide', !aviso);
}
async function instala() { if (!aviso) return; const a = aviso; aviso = null; a.prompt(); try { await a.userChoice; } catch (e) { } ofrece(); }
$('#instB').onclick = instala; $('#instPsi').onclick = () => { vibra(); instala(); };
$('#instPno').onclick = () => { try { localStorage.setItem(VISTO, '1'); } catch (e) { } $('#instP').classList.add('hide'); };
ofreceYa = ofrece; ofrece();
$('.lee').classList.toggle('hide', IOS && instalada());   // (leído con la cámara, el código se abre en el navegador, no aquí)
// (su service worker: para poder instalarla y que abra al momento; la página, siempre de la red si la hay)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
window.__mandoMovil = { get dicho() { return dicho; }, get conectado() { return conectado; }, get relevo() { return conectado && !L.u?.esDirecta; }, get rapido() { return L.u?.dr?.readyState === 'open'; }, get numero() { return $('#num').classList.contains('hide') ? '' : $('#num').textContent; }, llamada: L, get ctx() { return C; }, get mis() { return MIS; }, prueba(m) { demo = true; del(m); vista(true); } };   // (para las pruebas: prueba pinta un momento sin conexión)
