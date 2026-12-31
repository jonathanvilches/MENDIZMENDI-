// LAS POSTURAS DE LOS GOLPES, MEDIDAS EN UN PARTIDO (23 dic 2026; el autor, con capturas de la derecha: «Estas posturas están mal», «no sé si hay algún
// movimiento que esté bien, están todos mal», «tienes que revisar todo a fondo»). Juega un partido —la máquina y tu pelotari llevado por la máquina— y en
// cada golpe mira el cuerpo, imagen a imagen, desde que arma hasta que acaba:
//   P1  al pegar, la mano toca la pelota: la palma, a menos de 24 cm de ella (de su superficie: HUECO)
//   P2  al pegar, la mano va por delante de la cadera —hacia el frontis—, no detrás del cuerpo
//   P3  al pegar, el brazo va largo: el codo, a más de 115°
//   P4  al pegar parado o andando, los pies van separados —una base—: más de 32 cm de tobillo a tobillo
//   P5  bajando, la mano no pasa por detrás de la espalda: si va por detrás del cuerpo, por su lado
//   P6  el golpe es el de la altura de la pelota: ni agachado a una pelota del pecho para arriba, ni de alto a una de la rodilla
//   P7  el tronco no se tumba: la espalda, a menos de 75° de la vertical
//   P8  cuando pega, las piernas son las del golpe o las de la carrera, no media de cada
//   P9  al pegar, la palma mira al frontis (el autor, 23 dic 2026: «en la mayoría de golpeos la palma de la mano siempre está mirando hacia el
//       frontis»): de cara a él —a menos de 50°: la palma mira adonde sale la pelota, algo hacia arriba y hacia la pared o el ancho—; la cortada y el gancho,
//       que la cruzan, a menos de 60. Antes de este arreglo iba de canto: 70° de media
//   P10 pegando parado o andando, pisa: el pie que apoya, en el suelo —ninguno de los dos queda en el aire a la vez—
//   P11 al pegar, no ha levantado la vista de la pelota (24 dic 2026, «la mirada»): la cara, a menos de 80° de ella. La cabeza la seguía con una décima de
//       retraso y en el contacto ya miraba al frontis: 79-88° de mediana en la derecha, la sotamano y la cortada. Ahora va al sitio del golpe antes que la pelota
//   P12 la cortada, con su gesto solo hasta el pecho (25 dic 2026): ninguna con la pelota por encima de 1,35 m. Su gesto pega a 74 cm con las piernas dobladas, y a
//       una pelota por la cabeza —una de cada ocho cortadas del partido— el pelotari se quedaba en cuclillas con el brazo recto hacia arriba. Y la dejada, igual:
//       ninguna por encima de 1,7 m (a 1,78 la mano se quedaba a medio metro de la pelota). FLAGS=__cortadaAlta
//   P13 ningún golpe entero al aire con la pelota lejos (25 dic 2026): quien está armando y ve que la pelota no viene —la máquina iba a cogerla de aire y la deja
//       botar, o corre atrás a por un globo—, baja el brazo. Con el armado a más de la mitad el golpe salía entero, con la pelota a 3-7 m: 2-3 de cada 100
//       golpes. Como mucho uno en toda la prueba con la pelota a más de 1,5 m de la mano. FLAGS=__aireArmando
//   P14 con la pelota a la altura del pecho, el brazo largo (26 dic 2026): la derecha, la izquierda, la cortada y la dejada pegan a 65-75 cm del suelo con la mano
//       a un palmo del cuerpo; a una pelota a un metro o más la mano subía donde estaba, pegada al hombro, con el codo a 60-77°. Ahora el cuerpo se hace sitio.
//       La prueba fuerza esas pelotas —en los partidos de la máquina casi no salen; jugando una persona, sí—: el codo, de mediana, a 95° o más. FLAGS=__sinSitioPecho
//   P15 a la carrera, a la pelota baja se llega (26 dic 2026): de los golpes con la pelota por debajo de 45 cm dados a 2,5 m/s o más, los que acaban con el brazo
//       estirado del todo —el codo a 168° o más— y la palma aún a 25 cm o más de la pelota, como mucho uno de cada diez. El partido arrima la figura a la mano
//       del golpe contando con dónde estará el pelotari al tocarla, y lo calculaba en línea recta: el que llega corriendo frena al final, la cuenta se quedaba
//       20-25 cm larga y la figura corregía tarde. Salía en 5-8 de cada 25 de esos golpes; ahora, en ninguno. FLAGS=__futuroRecto
//   P16 lo que venía armando, hasta el final (26 dic 2026): con la dejada o la cortada ya preparada y la pelota un palmo por encima del tope de su gesto, el
//       golpe sigue siendo ese; sin venir armándola, o con la pelota mucho más alta, el de su altura. Antes el gesto saltaba a otro al tocar la pelota (1 de 300).
//   P17 la mano, en la pelota (26 dic 2026): de las derechas, las izquierdas y las cortadas con la pelota a 30 cm del suelo o más, como mucho 5 de cada 100 con la
//       palma a más de 8 cm de la pelota al tocarla (de su superficie: HUECO). Después de colocar la mano venían el asiento del cuerpo y el alisado de tirones, que se
//       la llevaban 7-15 cm: 12 de cada 100. FLAGS=__manoSuelta,__sitioEntero
//   P18 lo armado no se deshace por un rato sin cita (26 dic 2026): con el golpe armándose y la pelota aún lejos, si el juego deja de decir cuánto falta durante
//       dos décimas —su cuenta, cerca de la raya de «llega/no llega»—, el golpe sigue armándose (como mucho 3 de cada 100 se deshacen: los que ya venían de otro
//       apagón de verdad). Antes se deshacían todos y volvían a armarse. FLAGS=__citaSeca
//   P19 el golpe no arranca en falso (26 dic 2026): en el partido, armar, deshacer y volver a armar dentro del mismo golpe, como mucho en 5 de cada 100. Pasaba en
//       uno de cada cuatro (y si el apagón era de una sola imagen, el tirón del brazo libre y de los pies de prueba-ritmo R4). FLAGS=__citaSeca
//   P20 la pelota, donde se dijo (26 dic 2026): al pegarle la máquina, la pelota está a más de 4 cm del sitio que el juego le había dicho al cuerpo —el de la
//       cita— como mucho en 18 de cada 100 golpes. Pegaba en la imagen más cercana a la cita, y si esa caía antes, la pelota aún estaba hasta 12 cm más allá —uno de
//       cada tres golpes, a más de 4—: la mano saltaba a por ella y se quedaba a medias (la cola de P17). FLAGS=__instanteTarde
//   P25 la derecha y la izquierda, con el brazo de su gesto (27 dic 2026): plantado y con la pelota a la altura de su gesto —50-75 cm—, el codo a menos de 130° como
//       mucho en 15 de cada 100 (su gesto lo lleva a 158°). El partido arrimaba la figura hasta meter la palma en el centro de la pelota y la mano se echaba 8-10 cm
//       atrás para tocarla por fuera: cuatro de cada diez pegaban con el codo a menos de 130°. FLAGS=__manoCentro
//   P26 a la pelota baja a la carrera, el tronco no se tumba (27 dic 2026): a 1,5 m/s o más y con la pelota a menos de 35 cm, la espalda a más de 75° de la
//       vertical como mucho en uno de cada diez; la cadera baja más y la espalda tiene su tope (glbChar.js, BAJO.tope y BAJO.minGolpe)
//   Y CADA GOLPE EN SU PROPIO CLIP, sin partido (C1-C3; 24 dic 2026, la revisión golpe a golpe):
//   C1  el codo, igual con los dos brazos: un golpe y su espejo no se llevan más de 8° en el contacto (el brazo izquierdo mide 1,3 cm menos y pegaba bloqueado, a 176°)
//   C2  el besagain no es el golpe alto: pega 15 cm o más por debajo y más abierto (desde el 23 dic eran el mismo, postura por postura)
//   C3  en los golpes bajos, la pierna de atrás no se pliega: su rodilla, a más de 68° al armar y más de 95° al pegar (estaba a 59° y 73°: sentado, no en zancada)
//   C4  en el besagain, el brazo no sube por encima de la línea de los hombros (el autor, 24 dic 2026, con una captura: «Aquí se produce demasiada deformación en el
//       hombro»): del armado al contacto, como mucho 15° sobre ella, contado en el tronco. Abierto en cruz y hacia arriba con el tronco recto, la manga se hunde;
//       el tronco se inclina hacia el otro lado y el brazo sigue la línea de los hombros
//   S1  EL SAQUE (24 dic 2026; el autor: «la posición del pelotari cuando va a sacar el brazo no está bien», «hay movimientos que estaban bien y han
//       empeorado»): mientras lleva la pelota —esperando con ella y en la carrerilla—, el codo derecho va abajo, junto al cuerpo: 12 cm o más por debajo
//       del hombro. Con el fallo iba a la altura del hombro (2 cm por debajo), el antebrazo colgando hacia abajo
//   S2  y la pelota va en la mano: a menos de 20 cm de la muñeca
//   S3  y apoyada en ella, no colgando por debajo: como mucho 9 cm más baja que la muñeca (con el fallo, 12)
//   S4  y saca en marcha (el autor, 24 dic 2026: «todos los pelotaris cuando sacan siguen corriendo… no se paran y golpean. Siguen la inercia del
//       movimiento»): del bote al golpe no baja de 1,5 m/s, y después de pegar no vuelve a arrancar —hacia el frontis no va más deprisa que al pegar—. Antes frenaba hasta
//       0,3 m/s cuatro décimas antes de pegar y luego arrancaba otra vez hasta 2,7
//   S5  y al pegar el saque, la palma en la pelota: a menos de 11 cm de su centro (con el fallo, 14-15 en todos los saques: el brazo estirado no llegaba)
// Cada regla admite unos pocos golpes forzados (MAX: la parte de los golpes que puede fallarla). Acaba con «mal []».
//   URL=http://127.0.0.1:5195 (o 5190, la web compilada) · SEG=70 · RE=^Hit (solo esos) · LOG=1 (cada golpe) · FLAGS=__derechaVieja,…
import { chromium } from 'playwright-core';
const URL = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 70), LOG = !!process.env.LOG, RE = process.env.RE || '.', N = +(process.env.N || 999), HILOS = +(process.env.HILOS || 3);
const MAX = { P1: 0.12, P2: 0.10, P3: 0.15, P4: 0.12, P5: 0.10, P6: 0.08, P7: 0.08, P8: 0.15, P9: 0.10, P10: 0.05, P11: 0.12, P12: 0 };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
// (abre el juego y entra en un partido libre: la página, con el partido listo)
async function abre(semilla) {
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  await p.addInitScript(({ fl, s }) => { for (const k of fl) window[k] = 1; let a = s >>> 0; if (s) Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-comentarios', 'no'); localStorage.setItem('herrizherri-pelota-repe', '0');
    localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } })); }, { fl: (process.env.FLAGS || '').split(',').filter(Boolean), s: semilla });
  await p.goto(URL + '/?app=pilota', { timeout: 120000 }); await p.waitForSelector('.hp-jugar', { timeout: 120000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 120000 }); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 120000, polling: 300 });
  return p;
}
async function partida(semilla) {
  const p = await abre(semilla);
  const clips = semilla !== 991 ? null : await p.evaluate(() => { const Ma = window.__game.pelotaMatch, T = window.__THREE, ch = Ma.o.you.rig.char, B = {}, V = () => new T.Vector3(); ch.root.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] ||= o; });
    const guarda = Object.values(B).map(o => [o, o.quaternion.clone(), o.position.clone()]), W = (k) => B[k].getWorldPosition(V()), ang = (a, b2, c) => a.sub(b2).angleTo(c.sub(b2)) * 180 / Math.PI, y0 = Ma.o.you.obj.getWorldPosition(V()).y, out = {};
    for (const [n, Gp] of Object.entries(ch.golpes)) { const clip = ch.actions[Gp.full]?.getClip(); if (!clip) continue; const izq = /^Gancho/.test(n) ? !/L$/.test(n) : /L$/.test(n), s = izq ? 'Left' : 'Right', tras = izq ? 'Left' : 'Right', m = {};   // (el gancho pega con la izquierda; su espejo, con la derecha)
      for (const [k, t] of [['arma', Gp.arma], ['med', Gp.arma + (Gp.imp - Gp.arma) * 0.7], ['imp', Gp.imp]]) { for (const [o, q, ps] of guarda) { o.quaternion.copy(q); o.position.copy(ps); }
        for (const tr of clip.tracks) { const { nodeName, propertyName } = T.PropertyBinding.parseTrackName(tr.name), bo = B[nodeName.replace(/^mixamorig:?/, '')]; if (!bo || (propertyName !== 'quaternion' && propertyName !== 'position')) continue; const v = tr.createInterpolant().evaluate(t); if (propertyName === 'quaternion') bo.quaternion.fromArray(v); else bo.position.fromArray(v); }
        ch.root.updateMatrixWorld(true); const hp = W('Hips'), ha = W(s + 'Hand'); m[k] = { sube: Math.asin(Math.max(-1, Math.min(1, W(s + 'ForeArm').sub(W(s + 'Arm')).normalize().dot(W('Neck').sub(hp).normalize())))) * 180 / Math.PI, codo: ang(W(s + 'Arm'), W(s + 'ForeArm'), W(s + 'Hand')), manoY: ha.y - y0, lado: Math.hypot(ha.x - hp.x, ha.z - hp.z), rodAtras: ang(W(tras + 'UpLeg'), W(tras + 'Leg'), W(tras + 'Foot')) }; }
      out[n] = m; }
    for (const [o, q, ps] of guarda) { o.quaternion.copy(q); o.position.copy(ps); } ch.root.updateMatrixWorld(true); return out; });
  const r = await p.evaluate(({ seg, N, bajos }) => {
    const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE, V = () => new T.Vector3(); rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null; rt.renderer.render = () => {};
    const B = {}, act = { you: null, rival: null }, out = [], saq = [], marcha = [], pases = [], esperas = []; let conBola = 0, saque = 0, antes = '', mar = null; for (const w of ['you', 'rival']) { const m = B[w] = {}; Ma.o[w].rig.char.root.traverse(o => { if (o.isBone) m[o.name.replace(/^mixamorig:?/, '')] ||= o; }); }
    const grp = Ma.court.group, o0 = V(), fz = V(), fx = V(), W = (w, n) => B[w][n].getWorldPosition(V());
    // (hacia dónde mira la palma: de los nudillos del índice a los del meñique y hacia los dedos, como tools/pelotari-posturas.html; y su ángulo con el frontis)
    const palma = (w, s) => { const H = W(w, s + 'Hand'), I = W(w, s + 'HandIndex1'), P = W(w, s + 'HandPinky1'), M = W(w, s + 'HandMiddle1'), n = V().crossVectors(M.sub(H), I.sub(P)).normalize(); if (s === 'Right') n.negate(); return Math.acos(Math.max(-1, Math.min(1, n.dot(fz)))) * 180 / Math.PI; };
    const _q = new T.Quaternion(), mirada = (w) => { const hd = W(w, 'Head'), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z)); return V().set(0, 0, 1).applyQuaternion(B[w].Head.getWorldQuaternion(_q)).angleTo(bw.sub(hd)) * 180 / Math.PI; };   // (cuánto se aparta la cara de la pelota)
    const suela = (w, s) => Math.min(W(w, s + 'ToeBase').y, W(w, s + 'Foot').y - 0.07) - W(w, 'LeftFoot').setY(0).y - grp.localToWorld(V().set(0, 0, 0)).y;
    const ang = (a, b2, c) => a.sub(b2).angleTo(c.sub(b2)) * 180 / Math.PI, t0 = performance.now(); let cuadro = 0;
    const FA = { you: { k: -1, armo: false, des: false }, rival: { k: -1, armo: false, des: false } }, falsos = [];   // (P19: los falsos arranques)
    // (P20: el sitio de la cita que el cuerpo tenía en la imagen de antes de pegar, y a cuánto de él está la pelota al pegarle)
    const CP = { you: null, rival: null }, CPd = (w) => { const q = CP[w]; CP[w] = null; return q ? Math.hypot(g.ball.p.x - q.x, g.ball.p.y - q.y, g.ball.p.z - q.z) : null; };
    // (los golpes de verdad, los que da el juego —28 dic 2026, P23—: quién, con la pelota a qué altura y con cuántos botes. El gesto puede acabar sin golpe, al aire, y entonces la pelota
    // que se mide es una a la que nadie le ha dado)
    const DADO = { you: null, rival: null }; { const st = g.strike; g.strike = function (who, q, aim, req, pow, dry, ...mas) { if (!dry && g.phase === 'rally' && DADO[who] !== undefined) DADO[who] = { cuadro, y: g.ball.p.y, bot: g.rally?.bounces ?? -1 }; return st.call(this, who, q, aim, req, pow, dry, ...mas); }; }
    // (y hasta tener la muestra de siempre, un golpe por segundo de los pedidos, aunque tarde más: con el ordenador cargado entraban 134 golpes en vez de 230 y faltaba
    // alguno de los que hacen falta para juzgar —28 dic 2026—)
    // (y, lo mismo, hasta tener su parte de los ocho golpes bajos a la carrera que pide P26: según el partido salían 6, 7 o 12 —30 dic 2026—)
    const faltan = () => out.length < seg || out.filter(s => s.imp.yB < 0.35 && s.imp.sp >= 1.5).length < bajos;
    while ((performance.now() - t0 < seg * 1000 || (faltan() && performance.now() - t0 < seg * 3000)) && out.length < N) {
      // (los huesos de la escena, al día tras cada paso, como hace el juego al dibujar —26 dic 2026; prueba-ritmo, lo mismo—. __sinMatrices: como antes)
      rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); if (!globalThis.__sinMatrices) G.scene.updateMatrixWorld(); cuadro++; if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) { Ma.endReplay(); continue; }
      grp.localToWorld(o0.set(0, 0, 0)); fz.copy(grp.localToWorld(V().set(0, 0, -1))).sub(o0).normalize();   // (hacia el frontis; el signo, comprobado abajo con la pelota)
      // (el saque: quien saca, mientras lleva la pelota. Esperando con ella, desde que lleva un tercio de segundo en la mano; en la carrerilla, siempre)
      { const w = g.serverP?.(); if (g.phase === 'serveWait' && antes !== 'serveWait') saque++;
        // (la marcha del que saca: la velocidad más baja del bote al golpe, la del golpe y la más alta, hacia el frontis, en el medio segundo siguiente: de lado,
        // el que ha sacado ya se va hacia su sitio y eso no es volver a arrancar)
        if (g.phase === 'servePrep' && w && g.players[w]) { const v = Math.hypot(g.players[w].vx, g.players[w].vz); if (!mar || mar.k !== saque) mar = { k: saque, w, min: v, imp: v, tras: 0, t: 0, n: 0 }; mar.min = Math.min(mar.min, v); mar.imp = v; mar.n++; }
        else if (mar && mar.k === saque && g.phase === 'rally' && antes === 'servePrep') { mar.pego = true; const ws = mar.w, pm = Ma.palmaGolpe(ws), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z));
          mar.c = { palma: palma(ws, 'Right'), dist: pm ? pm.distanceTo(bw) : 9, codo: ang(W(ws, 'RightArm'), W(ws, 'RightForeArm'), W(ws, 'RightHand')), mira: mirada(ws), manoY: W(ws, 'RightHand').y - o0.y, del: W(ws, 'RightHand').sub(W(ws, 'Hips')).dot(fz) }; }
        if (mar?.pego && !mar.fin) { mar.t += 1 / 60; const p = g.players[mar.w]; if (p?.inercia) mar.tras = Math.max(mar.tras, -p.vz); if (mar.t > 0.5 || !p?.inercia) { mar.fin = true; marcha.push(mar); } }
        antes = g.phase;
        // (el pase de la pelota antes del saque —PA1, PA2—: al soltarla, el último décimo del balanceo y el arranque del vuelo, hacia dónde mira la palma del
        // que la pasa —1, arriba; -1, abajo— y si la pelota va encima de la mano. La pelota que se ve es la de la cancha: la del juego aún no se mueve)
        { const RP = Ma.ritoInfo?.(), F = RP?.r; if (RP && B[RP.quien]?.RightHandMiddle1 && ((F.fase === 'balancea' && F.s >= 0.9) || (F.fase === 'pasa' && F.q < 0.08))) { const w = RP.quien, H = W(w, 'RightHand');
            const M1 = W(w, 'RightHandMiddle1'), n = V().crossVectors(M1.clone().sub(H), W(w, 'RightHandIndex1').sub(W(w, 'RightHandPinky1'))).normalize().negate(), bola = Ma.court.ball.getWorldPosition(V());
            // (encima de la palma: el centro de la pelota, más alto que el centro de la palma —entre la muñeca y los nudillos—; la muñeca sola no vale, que con el
            // antebrazo hacia abajo queda más alta que la palma)
            pases.push({ w, k: saque, ny: n.y, enc: F.fase === 'balancea' ? bola.y - (H.y + M1.y) / 2 : null }); } }
        // (PE1, PE2: el que espera de pie a que le pasen la pelota para sacar —a mitad del rito, mientras el otro la bota—: hacia dónde miran sus palmas —atras: 1, del
        // todo hacia atrás; muslo: 1, de cara a su muslo— y a cuánto del centro del cuerpo cuelga cada mano)
        { const RP = Ma.ritoInfo?.(); if (RP?.listo && RP.r.fase === 'bota' && B[RP.sv]?.LeftHandIndex1 && B[RP.sv].RightHandPinky1) { const ws = RP.sv, c = Ma.o[ws].rig.char, fw = V().set(0, 0, 1).transformDirection(c.root.matrixWorld).setY(0).normalize(), der = V().crossVectors(fw, V().set(0, 1, 0)).normalize(), hp = W(ws, 'Hips');
            for (const sd of ['Left', 'Right']) { const h = W(ws, sd + 'Hand'), n = V().crossVectors(W(ws, sd + 'HandIndex1').sub(h), W(ws, sd + 'HandPinky1').sub(h)).normalize(); if (sd === 'Left') n.negate();
              esperas.push({ w: ws, k: saque, sd, atras: -n.dot(fw), muslo: n.dot(der) * (sd === 'Left' ? 1 : -1), lado: Math.abs(h.sub(hp).dot(der)), clip: c.oneShot?.name || c.currentName }); } } }
        if (w && B[w] && g.phase === 'serveWait' && Ma.court.ball.visible) { const bw = Ma.court.ball.getWorldPosition(V()), h = W(w, 'RightHand'), d = h.distanceTo(bw); conBola = g.runUp || d < 0.22 ? conBola + 1 : 0;
          if (conBola > 20) { const a = W(w, 'RightArm'), e = W(w, 'RightForeArm'); saq.push({ w, k: saque, run: !!g.runUp, codo: a.y - e.y, d, bajo: h.y - bw.y }); } } else conBola = 0; }
      // (P19: dentro del mismo golpe —el mismo turno, sin haber pegado—, el gesto que se armaba se deshace y vuelve a armarse)
      for (const w of ['you', 'rival']) { const X = FA[w], R = g.rally, k = g.phase === 'rally' && R && R.turn === g.side(w) ? (R.hits || 0) : -1, ge = Ma.o[w].rig.char._ge, fa = ge && ge.n !== 'SaqueG' ? ge.fase : '';
        if (k !== X.k) { X.k = k; X.armo = X.des = false; if (k >= 0) CP[w] = null; } if (k < 0) continue; X.bot = R.bounces;
        { const tcw = Ma.recSt?.[w]?.tc; if (tcw != null && tcw < 0.06 && g.contactoP && g.players[w].cita != null) CP[w] = { x: g.contactoP.x, y: g.contactoP.y, z: g.contactoP.z }; }
        if (fa === 'arma' || fa === 'baja') { if (X.des) { falsos.push({ w, n: ge.n, cuadro }); X.des = false; } X.armo = true; } else if (X.armo && (fa === 'deshace' || !fa)) X.des = true; }
      for (const w of ['you', 'rival']) { const c = Ma.o[w].rig.char, ge = c._ge; let s = act[w];
        if (!ge || ge.n === 'SaqueG' || ge.fase === 'deshace' || ge.fase === 'pasa') { if (s?.imp) out.push(s); act[w] = null; continue; }
        if (!s || (s.imp && ge.fase === 'arma')) { if (s?.imp) out.push(s); s = act[w] = { w, L: [], imp: null }; }
        const q = c.golpeVivo || ge.n, izq = /L$/.test(ge.n) || /^Gancho/.test(ge.n), sd = izq ? 'Left' : 'Right';
        const hp = W(w, 'Hips'), a = W(w, sd + 'Arm'), e = W(w, sd + 'ForeArm'), h = W(w, sd + 'Hand'), l = W(w, 'LeftFoot'), r = W(w, 'RightFoot'), nk = W(w, 'Neck'), otro = W(w, (izq ? 'Right' : 'Left') + 'Arm');
        const lat = a.clone().sub(otro).setY(0).normalize(), d = h.clone().sub(hp), tr = nk.clone().sub(hp).normalize(), med = a.clone().add(otro).multiplyScalar(0.5), dP = h.clone().sub(med), frente = V().crossVectors(lat, V().set(0, izq ? -1 : 1, 0)).normalize();   // (frente: hacia dónde mira el pecho)
        const f = { dbg: globalThis.__dbgPies ? `I ${(suela(w, 'Left') * 100).toFixed(0)} D ${(suela(w, 'Right') * 100).toFixed(0)} pasoI ${c._anc?.paso[0]?.t.toFixed(2) ?? '-'} pasoD ${c._anc?.paso[1]?.t.toFixed(2) ?? '-'} w ${c._anc?.w.toFixed(2)} u ${c._abajo?.u?.toFixed(2)} h ${((c._abajo?.h || 0) * 100).toFixed(0)} a ${((c._abajo?.a || 0) * 57).toFixed(0)} pisa ${((c._pisaInfo?.alto || 0) * 100).toFixed(0)} cad ${(W(w, 'Hips').y - grp.localToWorld(V()).y).toFixed(2)}` : '', n: ge.n, fase: ge.fase, t: ge.t, sp: c.speed || 0, pi: ge.piernas || 0, codo: ang(a.clone(), e.clone(), h.clone()), del: d.dot(fz), pies: Math.hypot(l.x - r.x, l.z - r.z), tr: Math.acos(Math.min(1, tr.y)) * 57.3, lat: dP.dot(lat), tras: dP.dot(frente), y: h.y, cl: c.currentName, palma: palma(w, sd), piso: c._alturaPies?.() ?? 0, mira: mirada(w), rodI: ang(W(w, 'LeftUpLeg'), W(w, 'LeftLeg'), W(w, 'LeftFoot')), rodD: ang(W(w, 'RightUpLeg'), W(w, 'RightLeg'), W(w, 'RightFoot')) };
        s.L.push(f);
        // (la imagen en que pega: la primera de «sigue» o, si al golpe le faltaba un poco y aún lo está acabando —alcanza—, esa misma, no la de después: ahí la
        // pelota ya ha salido. 24 dic 2026: desde que el golpe va a compás con la pelota, le falta un pelo en uno de cada diez)
        if (!s.imp && (ge.fase === 'sigue' || (ge.fase === 'baja' && ge.hecho && ge.alcanza != null))) { const pm = Ma.palmaGolpe(w), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z)); s.imp = { ...f, n: ge.n, i: s.L.length - 1, yB: g.ball.p.y, dist: pm ? pm.distanceTo(bw) : 9, rB: Ma.radioBola(Ma.court.ball.scale.x), vz: g.ball.v?.z, cita: CPd(w), cuadro, bot: FA[w].bot ?? -1, dado: DADO[w] && cuadro - DADO[w].cuadro <= 6 ? DADO[w] : null, armo: s.L[Math.max(0, s.L.length - 14)].n }; } }
    }
    return { saq, marcha, pases, esperas, falsos, out: out.map(s => ({ w: s.w, imp: s.imp, tras: Math.min(...s.L.slice(Math.max(0, s.imp.i - 12), s.imp.i + 1).map(f => f.tras < -0.10 ? f.lat : 9)), tr: Math.max(...s.L.slice(Math.max(0, s.imp.i - 12), s.imp.i + 8).map(f => f.tr)), piA: s.L.slice(Math.max(0, s.imp.i - 5), s.imp.i + 1).map(f => f.pi) })), cuadro };
  }, { seg: SEG, N, bajos: Math.ceil(9 / HILOS) });
  await p.close(); r.clips = clips; return r;
}
// (P14: LA PELOTA A LA ALTURA DEL PECHO —26 dic 2026—. En los partidos de la máquina casi no sale —5 golpes de 950—, así que la prueba la fuerza: cuando la pelota
// vuelve del frontis hacia un pelotari, le cambia el camino para que le pase al lado de la mano a algo más de un metro tras un bote, y mide el golpe. Con la pelota de
// verdad, que bota tres centímetros más bajo, solo encontraba camino para 23 de cada 146: ahora la busca también más tirada hacia abajo —31 dic 2026—)
async function pecho() {
  const p = await abre(0);
  const r = await p.evaluate(({ seg }) => {
    const rt = window.__rt, G = window.__game, Ma = G.pelotaMatch, g = Ma.game, T = window.__THREE, V = () => new T.Vector3(); rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null; rt.renderer.render = () => {};
    const B = {}; for (const w of ['you', 'rival']) { const m = B[w] = {}; Ma.o[w].rig.char.root.traverse(o => { if (o.isBone) m[o.name.replace(/^mixamorig:?/, '')] ||= o; }); }
    const grp = Ma.court.group, W = (w, n) => B[w][n].getWorldPosition(V()), ang = (a, b2, c) => a.sub(b2).angleTo(c.sub(b2)) * 180 / Math.PI, out = [], t0 = performance.now();
    const camino = (P, lado, H) => { const x = P.x + lado * 0.4, zf = P.z - 0.3, z0 = Math.max(1.5, P.z - 9); let mejor = null;
      for (let vz = 8; vz <= 30; vz += 2) for (let y0 = 0.8; y0 <= 3.4; y0 += 0.15) for (let vy = -16; vy <= 6; vy += 0.5) { const c = g.ball.clone(); c.p.x = x; c.p.y = y0; c.p.z = z0; c.v.x = 0; c.v.y = vy; c.v.z = vz; let bot = 0, ok = false;
        for (let i = 0; i < 480; i++) { const ev = c.step(1 / 240, []); if (ev.some(e => e.type === 'floor')) bot++; if (bot > 1) break; if (c.p.z >= zf) { ok = bot === 1; break; } }
        if (!ok) continue; const coste = Math.abs(c.p.y - H) + 0.04 * Math.abs(c.v.y); if (!mejor || coste < mejor.coste) mejor = { coste, y0, vy, vz, x, z0 }; }
      return mejor; };
    let puesta = null, visto = -1, n = 0, libres = 0;   // (una de cada dos se deja como viene: de esas sale lo de P18)
    // (P18: DOS DÉCIMAS SIN CITA. Lo que el gesto le pregunta al juego —fuera del paso del juego, a un segundo vista o más— vuelve vacío doce imágenes seguidas, una
    // vez en cada golpe, mientras se arma. A las pelotas forzadas —las de P14—, no: se miden tal cual)
    let dentro = false, sinCita = null, sinN = 0, sinMal = '', inyK = -1, inyN = ''; const u0 = g.update.bind(g), c0 = g.contactoEn.bind(g), mem = { n: 0, des: [] };
    g.update = (...a) => { dentro = true; try { return u0(...a); } finally { dentro = false; } };
    g.contactoEn = (who, h, ...a) => (!dentro && sinCita === who && (h == null || h >= 1) ? null : c0(who, h, ...a));
    // (y como en el juego de verdad, que dibuja cada imagen: los huesos de toda la escena, al día al acabar cada paso. Sin ello, lo que el cuerpo lee al empezar
    // el paso siguiente no es lo que leería jugando)
    // (y hasta tener seis golpes, aunque tarde más: con el ordenador cargado, en los 100 s entraban dos o tres y la prueba fallaba por falta de muestra —28 dic 2026—)
    while ((performance.now() - t0 < seg * 1000 || ((out.length < 6 || mem.n < 8) && performance.now() - t0 < seg * 3000)) && (out.length < 9 || mem.n < 12)) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); G.scene.updateMatrixWorld(); if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) { Ma.endReplay(); continue; }
      const R = g.rally; if (g.phase !== 'rally' || !R) { puesta = null; sinCita = null; continue; }
      { const wT = R.turn === g.side('you') ? 'you' : 'rival', geT = Ma.o[wT].rig.char._ge;
        if (sinCita) { if (sinCita !== wT || inyK !== R.hits) sinCita = null; else { const f = geT?.fase || 'ninguno'; if (f !== 'arma' && f !== 'baja' && !sinMal) sinMal = f; if (--sinN <= 0) { mem.n++; if (sinMal) mem.des.push(`${wT} ${inyN}: pasa a «${sinMal}»`); sinCita = null; } } }
        else if (!puesta && inyK !== R.hits && geT && geT.fase === 'arma' && geT.n !== 'SaqueG') { const tc = Ma.recSt?.[wT]?.tc; if (tc != null && tc > 0.55 && tc < 0.9) { sinCita = wT; sinN = 12; sinMal = ''; inyK = R.hits; inyN = geT.n; } } }
      if (!puesta) { const w = R.turn === g.side('you') ? 'you' : 'rival', P = g.players[w], ge = Ma.o[w].rig.char._ge;
        if (R.front && g.ball.v.z > 0 && P.z - g.ball.p.z > 4 && P.z > 7 && !ge && visto !== R.hits) { visto = R.hits; if (out.length >= 9 || ++libres % 2) continue; const c = camino(P, n++ % 2 ? -1 : 1, 1.15);
          if (c && c.coste < 0.2) { g.ball.p.x = c.x; g.ball.p.y = c.y0; g.ball.p.z = c.z0; g.ball.v.x = 0; g.ball.v.y = c.vy; g.ball.v.z = c.vz; g.pred = null; g.predT = 0; R.bounces = 0; R.front = true; P.cita = null; puesta = { w, hits: R.hits, antes: '' };
            if (n % 2 === 0) g._plan = { k: w + ':' + (R.hits || 0), s: { aim: { x: -1, y: -1 }, drop: true, pow: 0.2 } }; } }   // (una de cada dos, de dejada: el plan de la máquina, puesto a mano)
        continue; }
      const w = puesta.w, ge = Ma.o[w].rig.char._ge;
      if (ge && ge.n !== 'SaqueG' && puesta.antes !== 'sigue' && (ge.fase === 'sigue' || (ge.fase === 'baja' && ge.hecho && ge.alcanza != null)) && R.hits !== puesta.hits) {
        const izq = /L$/.test(ge.n) || /^Gancho/.test(ge.n), sd = izq ? 'Left' : 'Right', pm = Ma.palmaGolpe(w), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z));
        out.push({ w, n: ge.n, yB: g.ball.p.y, dist: pm ? pm.distanceTo(bw) : 9, codo: ang(W(w, sd + 'Arm'), W(w, sd + 'ForeArm'), W(w, sd + 'Hand')) }); puesta = null; continue; }
      puesta.antes = ge?.fase || ''; if (R.hits !== puesta.hits && !ge) puesta = null; }
    // (P21: LA QUE CAE DELANTE, SE DEJA BOTAR. Cuando la pelota vuelve del frontis hacia un pelotari que no ha decidido cogerla de aire, se le cambia el camino para
    // que caiga desde arriba y bote a menos de un metro y cuarto de donde él se va a poner —lo dice el propio juego: interceptFor—, y se mira cómo le da: de bote o
    // de aire, y a qué altura. Con la pelota de 12 cm valía una de cada 48 maneras de tirarla; con la de verdad, que bota tres centímetros más bajo, ninguna: ahora hay más)
    const raso = [], cae = (w, P, lado) => { const R = g.rally, x = P.x + lado * 0.4; let mejor = null; const b0 = { x: g.ball.p.x, y: g.ball.p.y, z: g.ball.p.z, vx: g.ball.v.x, vy: g.ball.v.y, vz: g.ball.v.z }, bo0 = R.bounces;
        for (const vz of [3, 4, 5, 6.5, 8]) for (const y0 of [1.9, 2.2, 2.8, 3.4]) for (const dz of [1.9, 2.2, 2.8, 3.4, 4]) { g.ball.p.x = x; g.ball.p.y = y0; g.ball.p.z = P.z - dz; g.ball.v.x = 0; g.ball.v.y = -1; g.ball.v.z = vz; g.pred = null; g.predT = 0; R.bounces = 0; R.front = true;
          g._aire = { [w]: { k: w + ':' + (R.hits || 0), quiere: false, gancho: false } }; const c = g.interceptFor(w, 5, 0.25); if (!c || c.air || !c.llega || Math.hypot(c.x - P.x, c.z - P.z) > 1.2) continue;
          const L = g.prediction().samples, a = L.find(q => q.bounces < 1 && q.y > 0.15 && q.y < 0.7 && Math.hypot(q.x - c.x, q.z - c.z) < 1.1); if (!a) continue;
          const coste = Math.hypot(c.x - P.x, c.z - P.z); if (!mejor || coste < mejor.coste) mejor = { coste, x, y0, z0: P.z - dz, vz }; }
        g.ball.p.x = b0.x; g.ball.p.y = b0.y; g.ball.p.z = b0.z; g.ball.v.x = b0.vx; g.ball.v.y = b0.vy; g.ball.v.z = b0.vz; R.bounces = bo0; g.pred = null; g.predT = 0; return mejor; };
    { let puesta = null, visto = -1, n = 0; const t1 = performance.now();
      while (performance.now() - t1 < 110000 && raso.length < 6) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); G.scene.updateMatrixWorld(); if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) { Ma.endReplay(); continue; }
        const R = g.rally; if (g.phase !== 'rally' || !R) { puesta = null; continue; }
        if (!puesta) { const w = R.turn === g.side('you') ? 'you' : 'rival', P = g.players[w], ge = Ma.o[w].rig.char._ge;
          if (R.front && !R.serve && g.ball.v.z > 0 && P.z - g.ball.p.z > 4 && P.z > 7 && !ge && visto !== R.hits) { visto = R.hits; const c = cae(w, P, n++ % 2 ? -1 : 1);
            if (c) { g.ball.p.x = c.x; g.ball.p.y = c.y0; g.ball.p.z = c.z0; g.ball.v.x = 0; g.ball.v.y = -1; g.ball.v.z = c.vz; g.pred = null; g.predT = 0; R.bounces = 0; R.front = true; P.cita = null; g._aire = { [w]: { k: w + ':' + (R.hits || 0), quiere: false, gancho: false } }; puesta = { w, hits: R.hits, antes: '', bot: 0 }; } }
          continue; }
        const w = puesta.w, ge = Ma.o[w].rig.char._ge;
        if (R.hits === puesta.hits) puesta.bot = R.bounces;
        if (R.hits !== puesta.hits) { if (R.turn !== g.side(w) && ge && ge.n !== 'SaqueG') { const pm = Ma.palmaGolpe(w), bw = grp.localToWorld(V().set(g.ball.p.x, g.ball.p.y, g.ball.p.z)); raso.push({ w, n: ge.n, yB: g.ball.p.y, dist: pm ? pm.distanceTo(bw) : 9, bote: puesta.bot >= 1 }); } puesta = null; continue; }
        if (g.phase !== 'rally') puesta = null; } }
    // (P16: LO QUE VENÍA ARMANDO, HASTA EL FINAL. Se le pregunta al partido qué gesto da, como al tocar la pelota: con la dejada —o la cortada— ya preparada y la
    // pelota un palmo por encima del tope de su gesto; sin nada preparado, a esa misma altura; y con ella preparada pero la pelota mucho más arriba)
    sinCita = null;
    const firme = (() => { const w = 'rival', P = g.players[w], x0 = P.x, z0 = P.z, pA = Ma.prepAnt?.[w], pD = Ma.prepDe?.[w], gD = Ma.golpeDe?.[w], Rr = g.rally, sv = Rr?.serve; P.x = 0.5; P.z = 12;
      if (Rr) Rr.serve = false;   // (el resto del saque es siempre de sotamano: aquí se pregunta por un golpe del peloteo)
      const pon = (prep) => { (Ma.prepAnt ||= {})[w] = prep ? { g: prep, t: Ma.t } : null; (Ma.prepDe ||= {})[w] = prep || undefined; };
      const pide = (prep, req, y) => { pon(prep); return Ma.golpeQue(w, { x: P.x, z: P.z, yaw: Math.PI }, { x: 1.0, y, z: 11.7, aire: false }, { req }); };
      const pega = (prep, shot, y) => { pon(prep); Ma.swingAnim(w, { shot, x: 1.0, y, z: 11.7, volea: false }); return Ma.golpeDe?.[w]; };
      const r = { dejada: pide('Dejada', 'dejada', 1.6), cortada: pide('Cortada', 'cortada', 1.25), dejadaPega: pega('Dejada', 'dejada', 1.6), cortadaPega: pega('Cortada', 'cortada', 1.25),
        sinArmarD: pide(null, 'dejada', 1.6), sinArmarC: pide(null, 'cortada', 1.25), altaD: pide('Dejada', 'dejada', 1.95), altaC: pide('Cortada', 'cortada', 1.6) };
      // (y con el brazo ya bajando —el gesto que lleva el cuerpo— y el partido proponiendo, en las últimas décimas, el de la otra mano: la dejada de izquierda
      // bajando y preparada la de derecha, con la pelota a 31 cm del lado; el golpe alto esperando en su impacto y preparado el gancho, junto a la raya del cinco;
      // y la misma dejada con la pelota a 60 cm, claramente al otro lado: ahí sí cambia de mano)
      { const ch = Ma.o[w].rig.char, ge0 = ch._ge, baja = (cuerpo, prep, shot, dx, y, z) => { P.z = z + 0.2; ch._ge = { n: cuerpo, fase: 'baja', t: 0.4, k: 1 }; pon(prep); Ma.swingAnim(w, { shot, x: P.x + dx, y, z, volea: false }); const q = Ma.golpeDe?.[w]; ch._ge = ge0; return q; };
        r.bajaDejada = baja('DejadaL', 'Dejada', 'dejada', 0.31, 0.47, 11.7); r.bajaAlto = baja('High', 'GanchoL', 'ancho', 0.32, 1.77, 17.7); r.bajaLejos = baja('DejadaL', 'Dejada', 'dejada', 0.6, 0.47, 11.7); }
      P.x = x0; P.z = z0; Ma.prepAnt[w] = pA; Ma.prepDe[w] = pD; if (Ma.golpeDe) Ma.golpeDe[w] = gD; if (Rr) Rr.serve = sv; return r; })();
    // (P23: y preguntándoselo al juego: con la pelota a un metro por delante de la máquina y sin botar, ¿la tiene a mano? A 30 cm del suelo, no; a 80, sí; y botada, a 30, sí)
    for (let i = 0; i < 3600 && (g.phase !== 'rally' || !g.rally); i++) { rt.elapsed += 1 / 60; rt.step(1 / 60, G, rt.input); if (Ma.hud?.panelEl) Ma.hud.closePanel?.(); if (Ma.replay) Ma.endReplay(); }   // (hasta que haya peloteo)
    const mano = (() => { const R = g.rally; if (!R || g.phase !== 'rally') return null; const w = 'rival', P = g.players[w], b = g.ball.p, g0 = { x: b.x, y: b.y, z: b.z, bo: R.bounces, fr: R.front, tu: R.turn, sv: R.serve, est: P.est }, r = {};
      const pon = (y, bo) => { b.x = P.x + 0.3; b.z = P.z - 0.9; b.y = y; R.bounces = bo; R.front = true; R.turn = g.side(w); R.serve = false; P.est = null; return g.hittable(w); };
      r.aire30 = pon(0.3, 0); r.aire70 = pon(0.7, 0); r.aire80 = pon(0.85, 0); r.bote30 = pon(0.3, 1); r.alta22 = pon(2.0, 0); r.alta19 = pon(1.75, 0);
      b.x = g0.x; b.y = g0.y; b.z = g0.z; R.bounces = g0.bo; R.front = g0.fr; R.turn = g0.tu; R.serve = g0.sv; P.est = g0.est; return r; })();
    return { out, firme, mem, raso, mano }; }, { seg: +(process.env.SEG_PECHO || 100) });
  await p.close(); return r;
}
const R = (await Promise.all(Array.from({ length: HILOS }, (_, i) => partida(i ? 1000 + i * 77 : 991)))), todos = R.flatMap(r => r.out).filter(s => new RegExp(RE).test(s.imp.n) && s.imp.dist < 1.0);   // (a más de un metro de la pelota no es un golpe: es el gesto al aire del que no llegó)
// (hacia el frontis: el lado al que sale la pelota en la mayoría de los golpes)
const fam = (n) => n.replace(/L$/, ''), ALT = { Low: [0, 1.05], Cortada: [0, 1.15], DejadaBaja: [0, 1.05], BotePronto: [0, 0.75], Hit: [0.35, 1.6], Dejada: [0.35, 1.6], High: [1.1, 9], Volea: [0.85, 9], Besagain: [1.1, 9], Gancho: [1.0, 9] };
// (EL HUECO: DE LA PALMA A LA PELOTA QUE SE VE, NO A SU CENTRO —31 dic 2026—. Hasta la 258 la pelota medía siempre 6 cm de radio y bastaba con medir a su centro: 15 cm. Desde entonces
// mide lo de verdad, 3,15, y jugando crece lo que pide cada pantalla —hasta 9 de radio, TAM_BOLA en match.js—: la mano la toca por fuera, bien puesta, y su centro quedaba a 13-14 cm. P22
// daba por malos 18 de 34 golpes que no lo eran. Ahora se mide desde la superficie: tocarla son 4-6 cm, lo que
// abulta la palma y la cuna de los dedos. A ras de suelo, el límite de siempre, 15 - 6 = 9: con el fallo de entonces, 20 de 32; ahora, de 0 a 3 de cada 30. A media altura, donde la mano llega
// mejor, 8: con el fallo puesto adrede —FLAGS=__manoSuelta,__sitioEntero—, 7 de 125; sin él, de 0 a 3 de cada 150. P1 y P15, los suyos: 30 - 6 y 25 - 6)
const HUECO = { P1: 0.24, P15: 0.19, P17: 0.08, P22: 0.09 }, hueco = (s) => s.imp.dist - s.imp.rB;
const REG = { P1: s => hueco(s) > HUECO.P1, P2: s => s.imp.del < -0.03, P3: s => s.imp.codo < 115, P4: s => s.imp.sp < 2 && s.imp.pies < 0.32, P5: s => s.tras < 0.03, P6: s => { const a = ALT[fam(s.imp.n)]; return a && (s.imp.yB < a[0] - 0.1 || s.imp.yB > a[1] + 0.1); }, P7: s => s.tr > 75, P8: s => s.imp.pi > 0.15 && s.imp.pi < 0.6, P9: s => s.imp.palma > (/^(Cortada|Gancho)/.test(s.imp.n) ? 60 : 50), P10: s => s.imp.sp < 2 && s.imp.piso > 0.03, P11: s => s.imp.mira > 80, P12: s => (/^Cortada/.test(s.imp.n) && s.imp.yB > 1.35) || (/^Dejada/.test(s.imp.n) && s.imp.yB > 1.7) };
const mal = [], cuenta = {}; for (const [k, f] of Object.entries(REG)) { const m = todos.filter(f); cuenta[k] = m.length; for (const s of m) (s.mal ||= []).push(k); if (todos.length >= 10 && m.length > Math.max(1, MAX[k] * todos.length)) mal.push(`${k}: ${m.length} de ${todos.length} (${[...new Set(m.map(s => s.imp.n))].join(', ')})`); }
// (P17: LA MANO, EN LA PELOTA —26 dic 2026, la revisión golpe a golpe—. De las derechas, las izquierdas y las cortadas con la pelota a 30 cm del suelo o más —más
// abajo manda el alcance: el brazo ya va estirado del todo—, las que la tocan con la palma a más de 8 cm de ella —HUECO—: como mucho 5 de cada 100. Medido con el juego de antes: 16 de 137 —y con la pelota a la altura del pecho, la dejada a
// 25-34 cm—: después de colocar la mano, el cuerpo se asienta en el suelo y el alisado de tirones retrasa el tronco y el brazo, 7-8 cm cada uno. Ahora la muñeca
// vuelve a su sitio después de todo eso: 2 de 175. FLAGS=__manoSuelta,__sitioEntero)
{ const fam17 = todos.filter(s => /^(Hit|Cortada)/.test(s.imp.n) && s.imp.yB >= 0.3), lejos = fam17.filter(s => hueco(s) > HUECO.P17); cuenta.P17 = lejos.length;
  if (fam17.length >= 30 && lejos.length > Math.max(1, 0.05 * fam17.length)) mal.push(`P17: en ${lejos.length} de ${fam17.length} derechas, izquierdas y cortadas (pelota a 30 cm del suelo o más) la palma se queda a más de 8 cm de la pelota (hasta ${(Math.max(...lejos.map(hueco)) * 100).toFixed(0)} cm)`);
  if (LOG) console.log(`la mano, en la pelota: ${fam17.length} derechas, izquierdas y cortadas con la pelota a 30 cm o más, ${lejos.length} con la palma a más de 8 cm de ella`); }
// (P22: A LA PELOTA A UN PALMO DEL SUELO, CON LA PALMA Y NO CON LA PUNTA DE LOS DEDOS —27 dic 2026, la revisión golpe a golpe; el autor: «Las manos deben estar
// perfectas»—. De los golpes de abajo dados plantado —a menos de 1,5 m/s— con la pelota a menos de 30 cm del suelo, los que la tocan con la palma a más de 9 cm de
// ella —HUECO—: como mucho uno de cada cuatro. Medido con el juego de antes: 20 de 32 y 17 de 30 —la pelota quedaba delante de los dedos, recogidos en cuna, y la mano entera se
// echaba atrás 6-9 cm para sacarlos de ella—. Ahora los dedos se abren y la mano se queda: 2 de 28. FLAGS=__dedosDuros)
{ const ras = todos.filter(s => /^(Low|DejadaBaja|Cortada|Dejada)/.test(s.imp.n) && s.imp.yB < 0.3 && s.imp.sp < 1.5), lejos = ras.filter(s => hueco(s) > HUECO.P22); cuenta.P22 = lejos.length;
  if (ras.length >= 12 && lejos.length > 0.25 * ras.length) mal.push(`P22: en ${lejos.length} de ${ras.length} golpes de abajo dados plantado, con la pelota a menos de 30 cm del suelo, la palma se queda a más de 9 cm de ella (hasta ${(Math.max(...lejos.map(hueco)) * 100).toFixed(0)} cm): con la punta de los dedos`);
  if (LOG) console.log(`a ras de suelo, plantado: ${ras.length} golpes, ${lejos.length} con la palma a más de 9 cm de ella`); }
// (P24: A LA PELOTA BAJA A LA CARRERA, EL BRAZO LARGO —27 dic 2026, la revisión golpe a golpe—. De los golpes de abajo dados a 2,5 m/s o más con la pelota a menos
// de 35 cm del suelo, los que la tocan con el codo a menos de 125°: como mucho uno de cada tres. Medido con el juego de antes: 7 de 14 y 9 de 13 —el brazo, que no
// llegaba, quedaba a un palmo de su sitio; después el cuerpo se asentaba 12 cm más abajo y la muñeca, en vez de acabar de llegar, volvía a donde estaba: el codo, a
// 85-125°, y la palma, a 16-22 cm de la pelota—. Ahora la mano acaba de llegar: 0 de 10, el codo a 172° de mediana. FLAGS=__firmeDonde)
{ const cor = todos.filter(s => /^(Low|Cortada)/.test(s.imp.n) && s.imp.yB < 0.35 && s.imp.sp >= 2.5), enc = cor.filter(s => s.imp.codo < 125); cuenta.P24 = enc.length;
  if (cor.length >= 6 && enc.length > cor.length / 3) mal.push(`P24: en ${enc.length} de ${cor.length} golpes bajos a la carrera (pelota a menos de 35 cm) el codo va encogido, a menos de 125° (${enc.map(s => s.imp.codo.toFixed(0)).join(', ')}°)`);
  if (LOG) console.log(`bajos a la carrera, pelota a menos de 35 cm: ${cor.length}, con el codo a menos de 125°: ${enc.length}`); }
// (P25: LA DERECHA Y LA IZQUIERDA, CON EL BRAZO DE SU GESTO —27 dic 2026, la revisión golpe a golpe—. De las derechas y las izquierdas dadas plantado —a menos de
// 1,5 m/s— con la pelota a la altura de su gesto —de 50 a 75 cm del suelo—, las que la tocan con el codo a menos de 130°: como mucho 15 de cada 100; hacen falta 20.
// Su gesto lleva el codo a 158°. Medido con el juego de antes: 36 de 95, 32 de 72, 26 de 61 y 65 de 139 —el 38-47 %; el codo, a 130° de mediana—: el partido arrimaba
// la figura hasta meter el centro de la palma en el centro de la pelota y la mano, para tocarla por fuera, se echaba 8-10 cm atrás. Ahora la arrima hasta que la
// palma la toca: 0 de 63. FLAGS=__manoCentro)
{ const der = todos.filter(s => /^Hit/.test(s.imp.n) && s.imp.sp < 1.5 && s.imp.yB >= 0.5 && s.imp.yB <= 0.75), enc = der.filter(s => s.imp.codo < 130), md = der.map(s => s.imp.codo).sort((a, c) => a - c)[der.length >> 1]; cuenta.P25 = enc.length;
  if (der.length < 20) mal.push(`P25: solo ${der.length} derechas e izquierdas plantadas con la pelota a la altura de su gesto: hacen falta 20`);
  else if (enc.length > 0.15 * der.length) mal.push(`P25: en ${enc.length} de ${der.length} derechas e izquierdas plantadas, con la pelota a la altura de su gesto (50-75 cm), el codo va encogido, a menos de 130° (el codo, a ${md.toFixed(0)}° de mediana; su gesto lo lleva a 158°)`);
  if (LOG) console.log(`derechas e izquierdas plantadas, pelota a 50-75 cm: ${der.length}, con el codo a menos de 130°: ${enc.length}, el codo a ${md?.toFixed(0)}° de mediana`); }
// (P26: A LA PELOTA BAJA A LA CARRERA, EL TRONCO NO SE TUMBA —27 dic 2026, la revisión golpe a golpe—. De los golpes dados a 1,5 m/s o más con la pelota a menos
// de 35 cm del suelo, los que la tocan con la espalda a más de 75° de la vertical: como mucho uno de cada diez; hacen falta 8. Medido con el juego de antes: 5 de
// 49 y 7 de 34 —el 10-20 %, a 76-84°, casi tumbado—: la cadera no bajaba de 62 cm —el tope de la rodilla del saque— y lo que faltaba lo ponía la espalda. Ahora
// la cadera baja hasta 54 cm, la espalda tiene su tope —70°— y, si el brazo no alcanza, la cadera se arrima: 0 de 44, 0 de 36 y 0 de 27, con la palma igual de
// cerca. P7 ya contaba los troncos tumbados, pero entre todos los golpes: estos, que son pocos, se le escapaban. FLAGS=__sinTope,__cadVieja,__sinArrima,__sinPisaCuenta)
{ const baj = todos.filter(s => s.imp.yB < 0.35 && s.imp.sp >= 1.5), tum = baj.filter(s => s.tr > 75); cuenta.P26 = tum.length;
  if (baj.length < 8) mal.push(`P26: solo ${baj.length} golpes a la carrera con la pelota a menos de 35 cm: hacen falta 8`);
  else if (tum.length > 0.1 * baj.length) mal.push(`P26: en ${tum.length} de ${baj.length} golpes a la carrera con la pelota baja (menos de 35 cm), la espalda va a más de 75° de la vertical, casi tumbado (${tum.map(s => s.imp.n + ' ' + s.tr.toFixed(0) + '°').join(', ')})`); }
// (P15: los bajos a la carrera, con el brazo estirado y la pelota aún lejos)
{ const corr = todos.filter(s => s.imp.yB < 0.45 && s.imp.sp >= 2.5), cortos = corr.filter(s => s.imp.codo >= 168 && hueco(s) >= HUECO.P15); cuenta.P15 = cortos.length;
  if (corr.length >= 8 && cortos.length > Math.max(1, 0.1 * corr.length)) mal.push(`P15: en ${cortos.length} de ${corr.length} golpes bajos a la carrera el brazo va estirado del todo y la palma se queda a ${(Math.min(...cortos.map(hueco)) * 100).toFixed(0)}-${(Math.max(...cortos.map(hueco)) * 100).toFixed(0)} cm de la pelota`);
  if (LOG) console.log(`bajos a la carrera: ${corr.length}, con el brazo estirado y la palma a 19 cm o más de ella: ${cortos.length}`); }
// (P20: LA PELOTA, DONDE SE DIJO —26 dic 2026, la revisión golpe a golpe; el autor: «Las manos deben estar perfectas»—. El cuerpo lleva la mano al sitio de la cita
// —donde el juego dice que la máquina va a tocar la pelota—, y el juego le pegaba en la imagen más cercana a ese instante: la mitad de las veces, hasta media imagen
// antes, con la pelota aún 5-12 cm más allá. La mano saltaba a por ella en esa imagen y se quedaba a medias: la palma, a 16-20 cm con el brazo aún doblado, en 3-4 de
// cada 100 derechas —la cola de P17, sobre todo con la pelota a 40-48 cm—. Ahora la pelota se pone en su instante también cuando el golpe cae antes —game.js,
// alInstante—. Medido: de la pelota al sitio dicho, el 90 % a menos de 7-8 cm antes y de 1-3 ahora. FLAGS=__instanteTarde)
{ const D = todos.map(s => s.imp.cita).filter(x => x != null).sort((a, c) => a - c), q = (f) => D.length ? D[Math.min(D.length - 1, Math.floor(f * D.length))] : 0, lejos = D.filter(x => x > 0.04).length; cuenta.P20 = lejos;
  if (LOG) console.log(`la pelota, donde se dijo: ${D.length} golpes con cita · al sitio dicho: mediana ${(q(0.5) * 100).toFixed(1)} cm, el 90 % a menos de ${(q(0.9) * 100).toFixed(1)}, el peor ${D.length ? (D[D.length - 1] * 100).toFixed(1) : '-'} · a más de 4 cm: ${lejos}`);
  if (D.length < 30) mal.push(`P20: solo ${D.length} golpes con cita medidos: hacen falta 30`); else if (lejos > 0.18 * D.length) mal.push(`P20: al pegarle, la pelota no está donde el juego le había dicho al cuerpo: en ${lejos} de ${D.length} golpes, a más de 4 cm del sitio de la cita (el 90 %, a menos de ${(q(0.9) * 100).toFixed(1)} cm)`); }
{ const aire = R.flatMap(r => r.out).filter(s => s.imp.dist >= 1.5); cuenta.P13 = aire.length; if (aire.length > 1) mal.push(`P13: ${aire.length} golpes enteros al aire, con la pelota a más de metro y medio de la mano (${[...new Set(aire.map(s => s.imp.n))].join(', ')}; el primero, a ${aire[0].imp.dist.toFixed(1)} m)`);
  if (LOG) for (const s of aire) console.log(`al aire    ${s.w} ${s.imp.n} con la pelota a ${s.imp.dist.toFixed(1)} m de la mano y a ${s.imp.yB.toFixed(2)} m del suelo`); }
if (LOG) for (const s of todos.sort((a, c) => a.imp.n.localeCompare(c.imp.n))) console.log(`${s.imp.n.padEnd(11)} ${s.imp.armo !== s.imp.n ? ('de ' + s.imp.armo).padEnd(14) : ''.padEnd(14)} pelota ${s.imp.yB.toFixed(2)} palma ${(s.imp.dist * 100).toFixed(0).padStart(3)} delante ${(s.imp.del * 100).toFixed(0).padStart(4)} codo ${s.imp.codo.toFixed(0)} pies ${(s.imp.pies * 100).toFixed(0).padStart(3)} v ${s.imp.sp.toFixed(1)} piernas ${s.imp.pi.toFixed(2)} tronco ${s.tr.toFixed(0)} palma-frontis ${s.imp.palma.toFixed(0)} mira ${s.imp.mira.toFixed(0)} rodillas ${s.imp.rodI.toFixed(0)}/${s.imp.rodD.toFixed(0)} piso ${(s.imp.piso * 100).toFixed(0)} tras ${s.tras > 5 ? '-' : (s.tras * 100).toFixed(0)} ${(s.mal || []).join(' ')} ${s.imp.dbg}`);
// (el saque: de cada saque, la parte de las imágenes llevando la pelota que cumple; un saque falla la regla si la incumple en más de una de cada diez)
{ const S = {}; for (const [i, r] of R.entries()) for (const x of r.saq) (S[i + '-' + x.k] ||= []).push(x);
  const saques = Object.values(S).filter(L => L.length >= 20), REGS = { S1: x => x.codo < 0.12, S2: x => x.d > 0.20, S3: x => x.bajo > 0.09 }, med = (L, f) => { const v = L.map(f).sort((a, c) => a - c); return v[v.length >> 1]; };
  for (const [k, f] of Object.entries(REGS)) { const m = saques.filter(L => L.filter(f).length > L.length * 0.1); cuenta[k] = m.length; if (m.length > Math.max(0, 0.1 * saques.length)) mal.push(`${k}: ${m.length} de ${saques.length} saques (${m[0][0].w}: codo ${(med(m[0], x => x.codo) * 100).toFixed(0)} cm bajo el hombro, pelota a ${(med(m[0], x => x.d) * 100).toFixed(0)} cm de la muñeca y ${(med(m[0], x => x.bajo) * 100).toFixed(0)} por debajo)`); }
  if (LOG) for (const L of saques) console.log(`saque de ${L[0].w.padEnd(6)} ${String(L.length).padStart(4)} imágenes (${L.filter(x => x.run).length} corriendo)  codo ${(med(L, x => x.codo) * 100).toFixed(0)} cm bajo el hombro (el peor ${(Math.min(...L.map(x => x.codo)) * 100).toFixed(0)})  pelota a ${(med(L, x => x.d) * 100).toFixed(0)} cm de la muñeca (la peor ${(Math.max(...L.map(x => x.d)) * 100).toFixed(0)}) y ${(med(L, x => x.bajo) * 100).toFixed(0)} por debajo (la peor ${(Math.max(...L.map(x => x.bajo)) * 100).toFixed(0)})`);
  // (S4: en marcha)
  const M = R.flatMap(r => r.marcha).filter(m => m.n >= 20), parados = M.filter(m => m.min < 1.5 || m.tras > m.imp + 0.3); cuenta.S4 = parados.length;
  if (parados.length > Math.max(0, 0.1 * M.length)) mal.push(`S4: ${parados.length} de ${M.length} saques (${parados[0].w}: baja a ${parados[0].min.toFixed(1)} m/s antes de pegar, pega a ${parados[0].imp.toFixed(1)} y después llega a ${parados[0].tras.toFixed(1)})`);
  if (LOG) for (const m of M) console.log(`saque de ${m.w.padEnd(6)} en marcha: la más baja ${m.min.toFixed(2)} m/s, al pegar ${m.imp.toFixed(2)}, después hasta ${m.tras.toFixed(2)}` + (m.c ? ` · al pegar: palma-frontis ${m.c.palma.toFixed(0)}°, palma a ${(m.c.dist * 100).toFixed(0)} cm de la pelota, codo ${m.c.codo.toFixed(0)}°, mano a ${m.c.manoY.toFixed(2)} m y ${(m.c.del * 100).toFixed(0)} cm delante, mira a ${m.c.mira.toFixed(0)}° de la pelota` : ''));
  // (S5: Y AL PEGAR EL SAQUE, LA PALMA EN LA PELOTA —24 dic 2026—. Medido antes: la pelota botaba 52 cm por delante y 50 de lado, la mano de su saque pasa a
  // 23 y 27, y el brazo, estirado del todo, dejaba la palma a 14-15 cm de la pelota en todos los saques; con el juego a trompicones la mano daba un bote de 3-5 cm
  // al tocarla —tools/prueba-ritmo.mjs, R4—. Ahora, a 4-9 cm: tocándola. FLAGS=__saqueLejos,__bajaSinGirar: como antes, y falla)
  const lejos = M.filter(m => m.c && m.c.dist > 0.11); cuenta.S5 = lejos.length;
  if (lejos.length > Math.max(0, 0.1 * M.length)) mal.push(`S5: ${lejos.length} de ${M.length} saques (${lejos[0].w}: al pegar, la palma a ${(lejos[0].c.dist * 100).toFixed(0)} cm de la pelota)`);
  if (M.length < 4) mal.push('muy pocos saques medidos en marcha: ' + M.length);
  console.log('saques', saques.length, 'con ' + ['you', 'rival'].map(w => `${saques.filter(L => L[0].w === w).length} de ${w}`).join(' y ')); if (saques.length < 4) mal.push('muy pocos saques: ' + saques.length); }
// (EL PASE DE LA PELOTA, CON LA PALMA HACIA ARRIBA —24 dic 2026; el autor: «cuando el rival nos pasa la pelota antes del saque, la pelota la pasa con la palma
// de la mano mirando hacia abajo. Y nosotros, cuando pasamos una pelota, la solemos pasar con la palma mirando hacia arriba»—: de cada pase, al soltarla.
// PA1: la palma mira hacia arriba (a menos de 60° de la vertical). PA2: la pelota va encima de la mano, no colgando debajo. Un pase falla si la mediana no cumple)
{ const P = {}; for (const [i, r] of R.entries()) for (const x of r.pases || []) (P[i + '-' + x.k] ||= []).push(x); const pases = Object.values(P).filter(L => L.length >= 4), med = (L, f) => { const v = L.map(f).filter(x => x != null).sort((a, c) => a - c); return v.length ? v[v.length >> 1] : 0; };
  const pa1 = pases.filter(L => med(L, x => x.ny) < 0.5), pa2 = pases.filter(L => med(L, x => x.enc) < 0.01); cuenta.PA1 = pa1.length; cuenta.PA2 = pa2.length;
  if (pa1.length) mal.push(`PA1: en ${pa1.length} de ${pases.length} pases de la pelota la palma no mira hacia arriba al soltarla (${pa1[0][0].w}: ${med(pa1[0], x => x.ny).toFixed(2)}; 1 es hacia arriba y -1 hacia abajo)`);
  if (pa2.length) mal.push(`PA2: en ${pa2.length} de ${pases.length} pases la pelota no va encima de la palma al soltarla (${pa2[0][0].w}: ${(med(pa2[0], x => x.enc) * 100).toFixed(1)} cm sobre ella)`);
  if (LOG) for (const L of pases) console.log(`pase de ${L[0].w.padEnd(6)} palma ${med(L, x => x.ny).toFixed(2)} (1, arriba) · la pelota, ${(med(L, x => x.enc) * 100).toFixed(1)} cm sobre la palma`);
  console.log('pases', pases.length, 'con ' + ['you', 'rival'].map(w => `${pases.filter(L => L[0].w === w).length} de ${w}`).join(' y ')); if (pases.length < 3) mal.push('muy pocos pases de la pelota medidos: ' + pases.length); }
// (EL QUE ESPERA DE PIE A QUE LE PASEN LA PELOTA PARA SACAR —26 dic 2026; el autor: «El rival espera la pelota para sacar con las palmas hacia atrás. Esas posturas no
// son muy normales»—: de cada espera, la mediana de cada mano. PE1: la palma no mira hacia atrás (menos de 0,45; era 0,7-0,8) y mira a su muslo (más de 0,5).
// PE2, de guarda —no era el fallo: la muñeca iba a 24-27 cm y ahora a 22-26—: los brazos, caídos junto al cuerpo, cada mano a menos de 30 cm del centro.
// FLAGS=__reposoTieso: como estaba, y PE1 falla en todas las manos)
{ const E = {}; for (const [i, r] of R.entries()) for (const x of r.esperas || []) (E[i + '-' + x.k + x.w + x.sd] ||= []).push(x); const esp = Object.values(E).filter(L => L.length >= 6), med = (L, f) => { const v = L.map(f).sort((a, c) => a - c); return v[v.length >> 1]; };
  const pe1 = esp.filter(L => med(L, x => x.atras) > 0.45 || med(L, x => x.muslo) < 0.5), pe2 = esp.filter(L => med(L, x => x.lado) > 0.30); cuenta.PE1 = pe1.length; cuenta.PE2 = pe2.length;
  if (pe1.length) mal.push(`PE1: en ${pe1.length} de ${esp.length} manos del que espera la pelota para sacar, la palma no mira a su muslo (${pe1[0][0].w} ${pe1[0][0].sd}, ${pe1[0][0].clip}: hacia atrás ${med(pe1[0], x => x.atras).toFixed(2)}, hacia el muslo ${med(pe1[0], x => x.muslo).toFixed(2)}; 1 es del todo)`);
  if (pe2.length) mal.push(`PE2: en ${pe2.length} de ${esp.length} manos del que espera la pelota para sacar, el brazo no cae junto al cuerpo (${pe2[0][0].w} ${pe2[0][0].sd}: la mano, a ${(med(pe2[0], x => x.lado) * 100).toFixed(0)} cm del centro)`);
  if (LOG) for (const L of esp) console.log(`espera de ${L[0].w.padEnd(6)} ${L[0].sd.padEnd(5)} ${L[0].clip.padEnd(8)} hacia atrás ${med(L, x => x.atras).toFixed(2)} · al muslo ${med(L, x => x.muslo).toFixed(2)} · a ${(med(L, x => x.lado) * 100).toFixed(0)} cm del centro`);
  console.log('esperas del que saca', esp.length / 2); if (esp.length < 4) mal.push('muy pocas esperas del que saca medidas: ' + esp.length / 2); }
// (los clips, sin partido: C1-C3)
{ const C = R.find(r => r.clips)?.clips; if (!C) mal.push('no se han podido medir los clips de los golpes'); else { const f0 = (x) => x.toFixed(0);
    const c1 = Object.keys(C).filter(n => C[n + 'L'] && Math.abs(C[n].imp.codo - C[n + 'L'].imp.codo) > 8).map(n => `${n} ${f0(C[n].imp.codo)}° y ${n}L ${f0(C[n + 'L'].imp.codo)}°`); cuenta.C1 = c1.length; if (c1.length) mal.push('C1: el codo no dobla igual con los dos brazos al pegar: ' + c1.join(', '));
    // (C2, solo la altura desde el 24 dic por la tarde: pedía además que el besagain pegara más abierto que el alto —la mano 3 cm más lejos de la cadera—, y el
    // alto, que ahora se da con el tronco inclinado —C5—, abre tanto como él. Lo que los distingue es la altura: 25 cm)
    const c2 = C.Besagain && C.High && C.High.imp.manoY - C.Besagain.imp.manoY < 0.15; cuenta.C2 = c2 ? 1 : 0; if (c2) mal.push(`C2: el besagain es como el golpe alto: pega a ${C.Besagain.imp.manoY.toFixed(2)} m y el alto a ${C.High.imp.manoY.toFixed(2)}`);
    const c3 = ['Low', 'LowL', 'DejadaBaja', 'DejadaBajaL', 'BotePronto', 'BoteProntoL'].filter(n => C[n] && (C[n].arma.rodAtras < 68 || C[n].imp.rodAtras < 95)).map(n => `${n} ${f0(C[n].arma.rodAtras)}° al armar y ${f0(C[n].imp.rodAtras)}° al pegar`); cuenta.C3 = c3.length; if (c3.length) mal.push('C3: en los golpes bajos la pierna de atrás se pliega: ' + c3.join(', '));
    const c4 = ['Besagain', 'BesagainL'].filter(n => C[n] && Math.max(C[n].arma.sube, C[n].med.sube, C[n].imp.sube) > 15).map(n => `${n} ${f0(Math.max(C[n].arma.sube, C[n].med.sube, C[n].imp.sube))}°`); cuenta.C4 = c4.length; if (c4.length) mal.push('C4: en el besagain el brazo sube por encima de la línea de los hombros: ' + c4.join(', '));
    // (C5: EL GOLPE ALTO, CON EL TRONCO —24 dic 2026, la revisión golpe a golpe: «cómo se colocan los brazos… la cadera»; el hombro del besagain, fila 71—:
    // el golpe alto pegaba con el tronco de pie y el brazo 39° por encima de la línea de los hombros, y como las clavículas van quietas la manga se hundía.
    // El tronco se inclina hacia el otro lado y el brazo sigue la línea de los hombros: no sube más de 30° sobre ella, y la mano sigue pegando arriba, a 1,55 m
    // o más)
    const c5 = ['High', 'HighL'].filter(n => C[n] && (Math.max(C[n].arma.sube, C[n].med.sube, C[n].imp.sube) > 30 || C[n].imp.manoY < 1.55)).map(n => `${n} ${f0(Math.max(C[n].arma.sube, C[n].med.sube, C[n].imp.sube))}° y la mano a ${C[n].imp.manoY.toFixed(2)} m`); cuenta.C5 = c5.length; if (c5.length) mal.push('C5: en el golpe alto el brazo sube más de 30° sobre la línea de los hombros, o pega bajo: ' + c5.join(', '));
    if (LOG) console.log('clips', Object.entries(C).map(([n, m]) => `${n}: codo ${f0(m.imp.codo)}° mano ${m.imp.manoY.toFixed(2)} m rodilla de atrás ${f0(m.arma.rodAtras)}/${f0(m.imp.rodAtras)}° brazo sobre los hombros ${f0(m.arma.sube)}/${f0(m.med.sube)}/${f0(m.imp.sube)}°`).join(' · ')); } }
// (P14: de los golpes forzados, los de abajo —derecha, izquierda, cortada, dejada— que tocan la pelota entre 0,84 y 1,35 m: el codo, de mediana, a 95° o más.
// Medido con el juego de antes: 60-77° —mediana 71—, la mano pegada al hombro; ahora, 107-145° —mediana 119—. FLAGS=__sinSitioPecho: como antes)
{ const PE0 = RE === '.' ? await pecho() : null, PE = PE0?.out || null, FI = PE0?.firme;
  // (P18 y P19: EL GOLPE NO ARRANCA EN FALSO —26 dic 2026—. La cuenta del juego de cuándo va a tocarla la máquina —contactoEn— tiene dos rayas —llega o no llega a la
  // pelota; falta más o menos de un segundo— y cerca de ellas deja de decirlo un rato y vuelve: de 12 a 30 veces cada 75 s de partido, de 0,03 a 0,4 s cada vez, casi
  // siempre recién empezado a armar. El cuerpo deshacía el golpe y lo volvía a armar —uno de cada cuatro golpes—; y con el juego a trompicones, si el apagón era de una
  // sola imagen, el brazo libre y los pies daban un tirón de 4 a 9 cm —prueba-ritmo R4 fallaba una puerta de cada tres—. El cuerpo ahora recuerda cuatro décimas lo que
  // sabía —match.js, citaDe—. P18 le quita la cita dos décimas a cada golpe de un rato de partido, mientras arma: sigue armando. P19 cuenta en el partido los golpes que
  // se arman, se deshacen y se vuelven a armar. Con el juego de antes fallan las dos. FLAGS=__citaSeca)
  if (PE0?.mem) { const m = PE0.mem; cuenta.P18 = m.des.length; if (LOG || m.des.length) console.log(`dos décimas sin cita: ${m.n} golpes armándose, ${m.des.length} deshechos`);
    if (m.n < 8) mal.push(`P18: solo ${m.n} golpes armándose a los que quitarles la cita dos décimas: hacen falta 8`); else if (m.des.length > Math.max(1, 0.03 * m.n)) mal.push(`P18: con el golpe armándose, dos décimas sin saber cuánto falta y el golpe se deshace (${m.des.length} de ${m.n}): ${m.des.slice(0, 4).join('; ')}`); }
  { const fl = R.flatMap(r => r.falsos || []), nG = R.reduce((a, r) => a + r.out.length, 0); cuenta.P19 = fl.length; if (LOG || fl.length) console.log(`falsos arranques: ${fl.length} en ${nG} golpes${fl.length ? ' (' + fl.slice(0, 8).map(x => x.w + ' ' + x.n).join(', ') + ')' : ''}`);
    if (nG >= 40 && fl.length > Math.max(2, 0.05 * nG)) mal.push(`P19: ${fl.length} golpes de ${nG} se arman, se deshacen y se vuelven a armar antes de pegar (${[...new Set(fl.map(x => x.n))].slice(0, 6).join(', ')})`); }
  // (P16: LO QUE VENÍA ARMANDO, HASTA EL FINAL —26 dic 2026, la revisión golpe a golpe—. Uno de cada 300 golpes del partido: el rival armaba una dejada, la pelota
  // le llegaba a 1,56 m —seis centímetros por encima del tope del gesto— y al tocarla el partido daba «golpe alto»: el brazo saltaba de media bajada de la dejada al
  // impacto del golpe alto en una imagen, y la mano, a 45-103 cm de la pelota. El palmo de margen para «el que ya venía armando» miraba un dato que nunca dice
  // dejada ni cortada —armaDe, el gesto de la altura—. Ahora mira lo que de verdad se prepara. Con el juego de antes: dejada → High, cortada → Hit)
  if (FI) { const d = /^Dejada/, c = /^Cortada/, f = [];
    if (!d.test(FI.dejada) || !d.test(FI.dejadaPega)) f.push(`armando la dejada y con la pelota a 1,60 m da «${FI.dejada}» (al pegar, «${FI.dejadaPega}»)`);
    if (!c.test(FI.cortada) || !c.test(FI.cortadaPega)) f.push(`armando la cortada y con la pelota a 1,25 m da «${FI.cortada}» (al pegar, «${FI.cortadaPega}»)`);
    if (d.test(FI.sinArmarD) || c.test(FI.sinArmarC)) f.push(`sin venir armándola, a 1,60 m da «${FI.sinArmarD}» y a 1,25 m «${FI.sinArmarC}»: el tope del gesto ya no vale`);
    if (d.test(FI.altaD) || c.test(FI.altaC)) f.push(`con la pelota mucho más alta sigue con su gesto: dejada a 1,95 m «${FI.altaD}», cortada a 1,60 m «${FI.altaC}»`);
    // (27 dic 2026: Y EL BRAZO QUE YA BAJA NO CAMBIA DE MANO AL TOCARLA. Otro golpe de cada 400: el cuerpo bajaba la dejada de izquierda y el partido, que en las
    // últimas décimas ya proponía la de derecha, daba esa: el brazo derecho salía de golpe, con la mano a 95 cm de la pelota; o el golpe alto esperando en su impacto
    // y, al tocarla, el gancho con el otro brazo, a 133 cm. Con el juego de antes: «Dejada» y «GanchoL». FLAGS=__manoCambia)
    if (FI.bajaDejada !== 'DejadaL' || FI.bajaAlto !== 'High') f.push(`con el brazo ya bajando, al tocarla sale el otro: bajando la dejada de izquierda da «${FI.bajaDejada}»; con el golpe alto en su impacto da «${FI.bajaAlto}»`);
    if (FI.bajaLejos !== 'Dejada') f.push(`con la pelota a 60 cm del otro lado no cambia de mano: da «${FI.bajaLejos}»`);
    cuenta.P16 = f.length; if (LOG || f.length) console.log('lo armado, firme:', JSON.stringify(FI)); if (f.length) mal.push('P16: el gesto cambia al tocar la pelota: ' + f.join('; ')); }
  // (P21: LA QUE VA A COGER DE BOTE, LA DEJA BOTAR —27 dic 2026, la revisión golpe a golpe—. Uno o dos golpes de cada 400 eran un gesto entero al aire, con la mano a
  // un metro o metro y medio de la pelota: la máquina, colocada para pegarle después del bote, le daba de aire a ras de suelo —a 15 cm— en cuanto la pelota le entraba
  // en el alcance, sin haber decidido cogerla de aire. Aquí se le fuerzan pelotas que caen delante de ella: ninguna se da de aire por debajo de 0,9 m. Con el juego de
  // antes, casi todas. FLAGS=__aireRaso)
  if (PE0?.raso) { const L = PE0.raso, f = L.filter(s => !s.bote && s.yB < 0.9); cuenta.P21 = f.length;
    if (LOG) for (const s of L) console.log(`cae delante ${s.w} ${s.n.padEnd(9)} ${s.bote ? 'de bote' : 'de aire'} pelota ${s.yB.toFixed(2)} palma ${(s.dist * 100).toFixed(0)}`);
    console.log(`la que cae delante: ${L.length} forzadas, ${f.length} de aire a ras de suelo${f.length ? ' (a ' + f.map(s => s.yB.toFixed(2)).join(', ') + ' m; la mano, a ' + f.map(s => (s.dist * 100).toFixed(0)).join(', ') + ' cm)' : ''}`);
    if (L.length < 4) mal.push(`P21: solo ${L.length} pelotas forzadas que caen delante de la máquina: hacen falta 4`); else if (f.length) mal.push(`P21: la máquina le da de aire, a ras de suelo, a la pelota que iba a coger de bote: ${f.length} de ${L.length} (a ${f.map(s => s.yB.toFixed(2)).join(', ')} m del suelo; la mano, a ${f.map(s => (s.dist * 100).toFixed(0)).join(', ')} cm)`); }
  // (P23: DE AIRE, LA MÁQUINA NO LE DA A RAS DE SUELO —27 dic 2026, la revisión golpe a golpe—. Quitada la de P21, seguían saliendo de 0 a 3 golpes de cada 400 con la
  // mano a 56-138 cm de la pelota. Medido en casi mil golpes: todos eran de aire con la pelota por debajo de 60 cm —nueve de mil; de bote y a la altura de la volea,
  // ni uno—. Al juego le valía cualquier altura dentro de su alcance. Aquí: en el partido, ningún golpe de aire por debajo de 55 cm; y preguntándoselo al juego, con
  // la pelota sin botar a un metro de la máquina, a 30 cm del suelo no la tiene a mano y a 80 sí. Con el juego de antes fallan las dos. FLAGS=__aireRaso)
  // (27 dic, publicación 229: la cota de aire sube a 80 cm —desde donde pega la volea— y hay otra por arriba, 1,85 m: en el partido, ningún golpe de aire por debajo
  // de 75 cm ni golpe alguno por encima de 1,95 m; y al juego: de aire a 70 cm no la tiene a mano y a 85 sí; a 2 m no y a 1,75 sí. FLAGS=__aireRaso,__muyAlta)
  // (y solo los golpes que da el juego, a la altura a la que los da —28 dic 2026—: salió «Low a 0,43 m, la mano a 98 cm» y no era un golpe, era el gesto de quien ya bajaba el brazo
  // cuando el tanto se acabó —la pelota del otro dio en la chapa: le pasa a uno de cada veinte tantos—; el juego no da ninguno así en 14.000 golpes simulados. Los gestos al aire son cosa de P13)
  { const ras = R.flatMap(r => r.out).filter(s => s.imp.dado && ((s.imp.dado.bot === 0 && s.imp.dado.y < 0.75) || s.imp.dado.y > 1.95)), M = PE0?.mano, al = R.flatMap(r => r.out).filter(s => !s.imp.dado); cuenta.P23 = ras.length;
    if (LOG) console.log(`gestos que acaban sin golpe del juego: ${al.length} de ${R.flatMap(r => r.out).length} (${al.map(s => `${s.w} ${s.imp.n} pelota a ${s.imp.yB.toFixed(2)} m, botes ${s.imp.bot}, la mano a ${(s.imp.dist * 100).toFixed(0)} cm`).join('; ')})`);
    if (R.flatMap(r => r.out).length >= 30 && al.length > 0.2 * R.flatMap(r => r.out).length) mal.push(`P23: la prueba no reconoce los golpes que da el juego (${al.length} sin reconocer)`);
    if (LOG || ras.length) console.log(`de aire a ras de suelo o por encima de 1,95 m, en el partido: ${ras.length}${ras.length ? ' (' + ras.map(s => `${s.w} ${s.imp.n} a ${s.imp.yB.toFixed(2)} m, la mano a ${(s.imp.dist * 100).toFixed(0)} cm`).join('; ') + ')' : ''}${M ? ' · a mano: ' + JSON.stringify(M) : ''}`);
    if (ras.length) mal.push(`P23: la máquina le da a una pelota que su cuerpo no alcanza —de aire por debajo de 75 cm o por encima de 1,95 m—: ${ras.length} golpes (${ras.map(s => `${s.imp.n} a ${s.imp.yB.toFixed(2)} m, la mano a ${(s.imp.dist * 100).toFixed(0)} cm`).join('; ')})`);
    if (PE0 && !M) mal.push('P23: no se pudo preguntar al juego si tiene a mano la pelota de aire'); else if (M && (M.aire30 || M.aire70 || !M.aire80 || !M.bote30 || M.alta22 || !M.alta19)) mal.push(`P23: lo que la máquina tiene a mano, a un metro: de aire a 30 cm ${M.aire30 ? 'sí' : 'no'}, a 70 cm ${M.aire70 ? 'sí' : 'no'} y a 2 m ${M.alta22 ? 'sí' : 'no'} (tienen que ser no); de aire a 85 cm ${M.aire80 ? 'sí' : 'no'}, a 1,75 m ${M.alta19 ? 'sí' : 'no'} y botada a 30 cm ${M.bote30 ? 'sí' : 'no'} (tienen que ser sí)`); }
  if (PE) { const v = PE.filter(s => /^(Hit|Cortada|Dejada)L?$/.test(s.n) && s.yB >= 0.84 && s.yB <= 1.35 && s.dist < 0.4), c = v.map(s => s.codo).sort((a, c2) => a - c2), med = c.length ? c[c.length >> 1] : 0; cuenta.P14 = c.filter(x => x < 95).length;
    if (LOG) for (const s of PE) console.log(`al pecho   ${s.w} ${s.n.padEnd(9)} pelota ${s.yB.toFixed(2)} palma ${(s.dist * 100).toFixed(0)} codo ${s.codo.toFixed(0)}`);
    console.log(`al pecho: ${v.length} golpes de ${PE.length} forzados, el codo a ${med.toFixed(0)}° de mediana (${c.map(x => x.toFixed(0)).join(' ')})`);
    if (v.length < 4) mal.push(`P14: solo ${v.length} golpes a la altura del pecho de ${PE.length} forzados: hacen falta 4`); else if (med < 95) mal.push(`P14: con la pelota a la altura del pecho, el codo encogido: ${med.toFixed(0)}° de mediana en ${v.length} golpes (${c.map(x => x.toFixed(0)).join(' ')})`); } }
const porG = {}; for (const s of todos) { const k = fam(s.imp.n); (porG[k] ||= [0, 0]); porG[k][0]++; if (s.mal) porG[k][1]++; }
console.log('golpes', todos.length, JSON.stringify(porG), 'por regla', JSON.stringify(cuenta)); if (todos.length < 10) mal.push('muy pocos golpes: ' + todos.length);
console.log('mal', JSON.stringify(mal)); console.log('errores', JSON.stringify(errores)); await b.close(); process.exit(mal.length || errores.length ? 1 : 0);
