// EL PARTIDO, IGUAL A CUALQUIER VELOCIDAD DE PANTALLA (el autor, 22 dic 2026, jugando en el ordenador, con capturas del brazo del rival gigante:
// «muchísimos errores en la versión ordenador», «había muchísimos parpadeos, los jugadores mantenían los brazos doblados», «que esto no vuelva a
// ocurrir»). Las demás pruebas juegan a 30 o 60 imágenes por segundo; un ordenador puede ir a 120, 144 o 240, y a trompicones. Aquí se juegan partidos
// de verdad —los dos pelotaris, distintos rivales— a esas velocidades y, en CADA imagen y en cada hueso del cuerpo de los dos, se comprueba:
//  · R1 TAMAÑO: ningún hueso crece ni encoge más de un 6 % de como está al empezar (el brazo gigante)
//  · R2 GIROS: el giro de cada hueso mide siempre uno (de ahí salía todo)
//  · R3 OBEDECE: el brazo y la pierna que se ven no se quedan a más de 25° de la postura que se les pide más de 0,35 s (los brazos doblados)
//  · R4 PARPADEO: codos, manos, rodillas y pies no van, vuelven y vuelven a ir —más de 1 cm cada vez— en menos de 7 centésimas (cambiar de sentido una
//    vez, sí: es el final del balanceo de correr); más de 5 cm, ni una vez, y los pequeños, menos de 1 cada 4 s de partido y pelotari
//  · R5 SALTOS: ninguna mano ni pie se mueve de una imagen a otra a más de 32 m/s respecto a la cadera (la de un pelotari, pegando, no pasa de 25); y en
//    las demás figuras —jueces y botilleros—, a más de 14 (al juez que se giraba se le subía el pie hasta la cadera y bajaba de golpe)
//  · R11 EL GOLPE, A COMPÁS CON LA PELOTA (24 dic 2026): en la imagen en que la toca, el golpe va por su impacto, no más allá. Iba una imagen entera por
//    delante —llevaba la cuenta sin contar la imagen en curso— y, como la pelota se da por tocada en la imagen de después, al tocarla ya iba de 16 a 31 ms
//    pasado: la mano había llegado a la pelota una imagen antes, esperaba ahí y, vista desde el cuerpo, retrocedía —el «parpadea» de R4 en la mano, una vez
//    cada 40-70 s de partido a 60 imágenes a trompicones—. Aquí se mide en cada golpe, no por azar: la mediana, a menos de 12 ms de su impacto (ahora, de 0
//    a 7). SIN=__sinCompas lo hace fallar
//  · R12 EL GOLPE QUE SE VA NO VUELVE (24 dic 2026): con el golpe acabándose —su peso bajando—, no vuelve a subir. Corriendo tras el saque a unos 3 m/s, el
//    «se va si corre a más de 3» se decidía en cada imagen y el brazo iba y venía 7-13 cm. SIN=__acabaDuda
//  · R6 PELOTA AGARRADA: mientras la lleva en la mano —esperando, yendo al saque, balanceándola—, a menos de 5 mm de su sitio entre los dedos (el autor, el
//    mismo día: «cuando va a sacar, la pelota no la tiene agarrada con la mano. La pelota sale y entra de la mano»)
//  · R10 LOS PASOS DE LADO, CORTOS Y DE PIE: la cadera no gira más de 20° de un lado a otro en cada paso ni la cabeza se balancea más de 8 cm (22 dic 2026)
//  · R16 A TODA CARRERA, LA CADERA NO BAJA DE MÁS (27 dic 2026): esprintando a 6,5 m/s o más, el cuerpo no baja la cadera para un golpe más de 37 cm
//    —el tope de antes de la publicación 231—. Con los 8 cm de más que la 231 dio a los golpes bajos, las piernas de la carrera no cabían y, una vez de
//    cada diez partidos a trompicones con el ordenador cargado, la rodilla daba un bote (R5: «LowL:baja: rival RightLeg a 36 m/s», y falló la puerta de la
//    232). Esa bajada de más entra al frenar, que es cuando se pega (glbChar.js, BAJO.vBaja). Con el juego de la 231 falla siempre que alguien esprinta con
//    un bajo armado: la cadera, 42 cm abajo. SIN=__cadSinV: como estaba
//  · R17 EL PIE QUE VA EN EL AIRE, LEJOS DE LA CADERA (28 dic 2026, publicación 234): agachándose a la carrera para una pelota baja, ningún pie pasa a menos de 20 cm de
//    su cadera (la rodilla de una persona no da para menos). La cadera bajaba y el talón, atrás, se quedaba a su altura: el pie pasaba pegado a ella y la rodilla
//    daba la vuelta entera —R5: «Low:baja: rival RightLeg a 42-48 m/s», una vez cada diez o quince minutos de partido—. Ahora ese pie baja con la cadera
//    (glbChar.js, devuelvePie). SIN=__pieArriba: como estaba
//  · R18 LA PIERNA PLANTADA NO SE BLOQUEA RECTA (28 dic 2026, publicación 235): al acabar un golpe, con el pie en el suelo y el cuerpo ya saliendo a correr, la pierna se
//    estiraba del todo y, un centímetro más cerca, la rodilla salía 5 o 10 cm de golpe —R4: «LowL:sigue: you LeftLeg parpadea 6 cm», una vez cada cinco o diez minutos, y con
//    ella falló la puerta de la 235—. Eran dos cuentas distintas para estirar la pierna y las dos la bloqueaban: 740 imágenes de cada 23.000. Ahora es una (glbChar.js,
//    hastaDonde): 0. SIN=__piernaBloquea: como estaba
//  · R7 CADA MOVIMIENTO, SOLO: todos los de todas las figuras, uno a uno a 240 y SIN el alisado de tirones, que los tapaba: ninguna mano, pie ni cabeza
//    cambia de velocidad más de 40 m/s de una imagen a otra (el hombro que se perdía al levantarse de la estirada, 224; el gesto que volvía a empezar
//    en su última imagen, 188)
//  · R8 LAS VUELTAS: los que se repiten —andar, correr, esprintar, los pasos de lado, esperar— acaban donde empiezan (al esprintar, 13 cm de golpe)
//  · R9 EL CUERPO, CON INERCIA (el autor, el mismo día: «todavía hay movimientos del pelotari que no son fluidos y orgánicos, son robóticos»): con el tanto
//    en juego, ni el pecho cambia su giro ni la cadera su velocidad de golpe. Nada de más de 900 rad/s² ni de 300 m/s² de una centésima y media a la
//    siguiente, y de más de 450 rad/s² o 150 m/s², como mucho uno cada 5 s de juego y pelotari (antes, el pecho se paraba en seco al pegar —hasta
//    3.700—, el cuerpo arrancaba y giraba a velocidad fija y, al cambiar de un paso a otro, la cadera se quedaba clavada a mitad de giro)
//  · Y EL GANCHO, UNO DETRÁS DE OTRO (23 dic 2026; el autor, con dos vídeos: «para mejorar el gancho»): un partido en que los dos pegan de gancho de izquierda
//    toda pelota que les llega a un metro del suelo o más —GY—. Con el gancho nuevo —el brazo sube por fuera y le pega arriba—, la mano daba un latigazo de hasta 40 cm
//    de una imagen a otra —39 m/s— al bajar y justo después de pegar, cuando la pelota quedaba baja o atrás, o la imagen del contacto llegaba tarde: el sitio
//    que se le pedía a la mano pasaba pegado al hombro. Aquí, además, la imagen del contacto de cada gancho llega siempre tarde. (Salía una vez cada dos o tres
//    minutos de partido: este caso, de 14 s, vigila el gancho pero no siempre lo habría cazado; se midió con partidos de 80 s, CASOS='[[144,1]]' SEG=80.
//    SIN=__manoBajaRecta,__manoSigueRecta: como antes)
//  · Y EL GOLPE QUE CAMBIA DE BRAZO (23 dic 2026; el autor: «arregla el tirón del golpe que cambia de brazo»): además del partido en que cada golpe pasa a la
//    otra mano al tocar la pelota, otro en que el rival arma siempre el gancho de izquierda y, dos décimas antes de tocarla, la jugada pasa a ser una cortada
//    —con la derecha—, como cuando la máquina cambia de idea tarde. Así, de vez en cuando, el golpe nuevo entraba entero en siete centésimas y el pecho daba
//    un latigazo de 1.200 rad/s²; la cadera, en el gancho, arrancaba de golpe —330-410 m/s²—; y la mano que dejaba de pegar iba a 33-42 m/s. Los mismos
//    límites de R5 y R9 valen ahí (glbChar.js: kt con «despacio», el muelle de haceSitio y el brazo libre con el cuerpo)
//  · Y EL GOLPE QUE LLEGA ANTES QUE LA PELOTA, LA ESPERA (R15 y el caso «con la pelota que llega más tarde de lo que el gesto contaba»; 26 dic 2026, auditoría general).
//    Los casos del golpe que cambia de brazo fallaban una puerta de cada diez con «…:baja: you RightHand a 52 m/s» o el pecho a más de 1.000 rad/s². Cazado con la
//    traza: el gesto llegaba a su impacto antes que la pelota —un golpe que cambia de gesto con el brazo ya bajando, y el nuevo tiene la bajada más corta—, la esperaba
//    12 centésimas, se daba por fallado —«pasa»— y, con la pelota aún viniendo, se retiraba y volvía a empezar el golpe entero desde cero con la pelota a 8 centésimas,
//    a tres veces su ritmo. Aquí se provoca en cada golpe: al cuerpo se le dice que la pelota llega dos décimas antes de lo que llega —hasta que le faltan tres—.
//    R15: ningún gesto se da por fallado con la pelota viniendo a menos de tres décimas; y los límites de R5 y R9 valen igual. SIN=__esperaCorta: como antes
//    (en 28 s de juego: R15 ×4, la mano a 33 m/s, el pecho a 1.817 rad/s² y 26 tirones; ahora, mano a 16, pecho a 403, ninguno)
//  · Y LA PELOTA TOCADA EN CUALQUIER SITIO ALREDEDOR DEL HOMBRO (28 dic 2026; falló la puerta de la 233: «Cortada:sigue: rival RightHand a 37 m/s»). Cuando el golpe
//    entra en el mismo instante de tocarla, la mano va a la pelota y de ahí vuelve a su golpe; volvía en línea recta, y si la recta pasaba junto al hombro el brazo
//    daba la vuelta de un latigazo: una vez cada seis u ocho minutos del partido que cambia de brazo, así que la puerta lo veía o no según la suerte. Aquí se provoca
//    en cada golpe: además de cambiar de brazo, la pelota se toca en un sitio al azar a 35-60 cm del hombro. Medido, en 12 golpes: antes, la mano a 47 y 38 m/s; ahora,
//    en 31, a 24 como mucho (actors/manoVuelve.js; la cuenta sola, en tools/arco-fijo.mjs). SIN=__manoRectaToque: como antes
// Uso: node tools/prueba-ritmo.mjs   URL=http://127.0.0.1:5190 (la web compilada). Unos 3 minutos. Acaba con «mal []» y «errores []».
//      SEG=20: más partido en cada caso. ROTO=1: con el suavizador que había antes del 22 dic, puesto aquí mismo: tiene que salir MAL a 120, 144 y 240
import { chromium } from 'playwright-core';
const BASE = process.env.URL || 'http://127.0.0.1:5190', SEG = +(process.env.SEG || 14), TOPE = +(process.env.TOPE || 75000), ROTO = process.env.ROTO === '1', SIN = (process.env.SIN || '').split(',').filter(Boolean);
// (velocidad, si va a trompicones y si, a propósito, cada golpe sale con el otro brazo que el que armaba: lo peor que le puede pasar al cuerpo, que en el
// partido es raro; el rival, el que toque en cada partido)
const CASOS = (process.env.CASOS ? JSON.parse(process.env.CASOS) : [[60, 1], [120, 0, 1], [120, 0, 2], [120, 0, 4], [144, 1], [144, 1, 3], [120, 0, 5], [240, 0]]), mal = [], errores = [], M = (q) => { mal.push(q); console.log('  MAL', q); };
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000);
// (R7 y R8, en la página de uno de los partidos, al acabarlo)
const SUELTOS = () => { const T = window.__THREE, G = window.__game, Ma = G.pelotaMatch, V = new T.Vector3(), R = { R7: [], R8: [], R10: [], n: 0, peor: 0 }, FPS = 240, dt = 1 / FPS, figs = [];
  (G.altScene || G.scene).traverse(o => { const c = o.userData?.glbChar; if (c && !figs.some(f => f.c === c)) figs.push({ c, n: c === Ma.o.you.rig.char ? 'you' : c === Ma.o.rival.rig.char ? 'rival' : 'figura ' + figs.length }); });
  // (con nadie a medio golpe: el partido se queda parado aquí y, si a uno le pillaba con la pelota recién tocada, volvía a pegarla una y otra vez mientras se
  // miraban los demás movimientos)
  for (let i = 0; i < 1200 && ['you', 'rival'].some(w => Ma.o[w].rig.char._ge || (Ma.game.players[w].swing || 0) > 0 || Ma.game.players[w].est); i++) window.__corre(1, 60, 0);
  for (const { c, n } of figs) { let hip; const H = {}; c.root.traverse(o => { if (o.isBone && /Hips$/.test(o.name)) hip = o; if (o.isBone && /(Left|Right)(Hand|Foot|ForeArm|Leg)$|Head$/.test(o.name)) H[o.name.replace('mixamorig', '')] = o; }); if (!hip) continue;
    const pos = () => { c.root.updateMatrixWorld(true); const h = V.setFromMatrixColumn(hip.matrixWorld, 0).length(), r = {}; for (const q in H) r[q] = hip.worldToLocal(V.setFromMatrixPosition(H[q].matrixWorld)).multiplyScalar(h).clone(); return r; };
    // (PARADA DE VERDAD —22 dic 2026—: el partido está detenido y nadie mueve a la figura, pero se quedaba con la velocidad de la última imagen. Si le
    // pillaba andando despacio —entre 0,25 y 0,45 m/s—, antes de cada movimiento echaba a andar en el sitio, y al empezarlo plantaba los pies a media
    // zancada y daba el paso de asentarse con las piernas del golpe encima: la rodilla, 20 cm de una imagen a otra. En el partido eso no pasa —los golpes
    // van por armSwing, con sus piernas, o llevan la marca de golpe, y los pies no se plantan—: fallaba una de cada tres veces, según cómo quedara)
    c.speed = 0; c._sinTirones = () => {};
    for (const [k, a] of Object.entries(c.actions)) { const cl = a.getClip(); if (cl.duration < 0.1) continue; R.n++; c.oneShot = null; c.play(c.actions.Ready ? 'Ready' : 'Idle'); for (let i = 0; i < 60; i++) c.update(dt); c.playOnce(k, cl.duration, false, null, 0.12);
      let P = pos(), W = null, peor = { v: 0 }; for (let i = 0; i < Math.min(cl.duration, 4) * FPS; i++) { c.update(dt); const A = pos(), v = {}; for (const q in A) { v[q] = A[q].distanceTo(P[q]) * FPS; if (W && i > 2) { const d = Math.abs(v[q] - W[q]); if (d > peor.v) peor = { v: d, q, t: i * dt }; } } P = A; W = v; }
      R.peor = Math.max(R.peor, Math.round(peor.v)); if (peor.v > 40) R.R7.push(`${n} ${k}: ${peor.q} ${peor.v.toFixed(0)} m/s de golpe a los ${peor.t.toFixed(2)} s`); }
    delete c._sinTirones;
    const mx = new T.AnimationMixer(c.root); for (const [k, a] of Object.entries(c.actions)) { if ((a._natural ? a._natural[0] : a.loop) !== T.LoopRepeat || !/^(Walk|Paseo|Run|Sprint|Lateral[LR]|Shuffle[LR]|Idle\w*|Still|Ready|Talk|Sienta\w*)$/.test(k)) continue; const cl = a.getClip(), d = cl.duration, ac = mx.clipAction(cl); mx.stopAllAction(); ac.reset().play();
      const en = (t) => { ac.time = t; mx.update(0); return pos(); }; en(d / 2); const A = en(0), A2 = en(dt), Z = en(d - dt - 1e-4), Z2 = en(d - 1e-4); for (const q in A) { const s = A[q].distanceTo(Z2[q]), nor = Math.max(A[q].distanceTo(A2[q]), Z[q].distanceTo(Z2[q])); if (s > Math.max(0.03, nor * 3)) { R.R8.push(`${n} ${k}: ${q} a ${(s * 100).toFixed(0)} cm de donde empieza`); break; } }
      // (R10: los pasos de lado, cortos y de pie: la cadera no gira de un lado a otro en cada paso —el de Meshy, 31-40°: «como de breakdance», el autor, 22 dic 2026— ni se balancea la cabeza)
      if (/^Lateral[LR]$/.test(k)) { const E = new T.Euler(); let y0 = 9, y1 = -9; const C = []; for (let i = 0; i < 32; i++) { C.push(en(d * i / 32).Head); E.setFromQuaternion(hip.quaternion, 'YXZ'); y0 = Math.min(y0, E.y); y1 = Math.max(y1, E.y); } let bal = 0; for (const a2 of C) for (const b2 of C) bal = Math.max(bal, a2.distanceTo(b2));
        if ((y1 - y0) * 57.3 > 20 || bal > 0.085) R.R10.push(`${n} ${k}: la cadera gira ${((y1 - y0) * 57.3).toFixed(0)}° en cada paso y la cabeza se balancea ${(bal * 100).toFixed(0)} cm`); }
      ac.stop(); } }
  return R; };
// R13 · EL CODO QUE LA PARED APARTA NO CAMBIA DE LADO (26 dic 2026, auditoría general: «Audita todo y soluciona»). El caso «cambiando de golpe y de brazo dos décimas antes de
// tocar» fallaba una puerta de cada cinco —R5: «GanchoL:sigue rival LeftForeArm a 33-49 m/s»—, y no era el cambio de golpe: pegado a la pared izquierda, el brazo largo
// del gancho toca la pared, la mano se dobla contra ella y el codo, que queda apuntando de lleno hacia la pared, se gira alrededor del brazo lo justo para salir. Hay dos
// sitios donde sale lo mismo —a un lado y a otro— y se iba al más cercano: con el codo de lleno hacia la pared, los dos quedan igual de lejos y de una imagen a otra salía
// por arriba o por abajo: 30-37 cm de golpe con la mano quieta. Aquí, sin esperar a que salga en un partido: a un pelotari se le pone una pared de prueba a 15 cm del hombro
// izquierdo y el brazo a lo largo de ella, con el codo hacia la pared, y ese codo se va girando alrededor del brazo —de 24° a un lado a 24° al otro de «de lleno hacia la
// pared»—, imagen a imagen. El codo no puede saltar más de 5 cm ni girar más de 25° de una imagen a la siguiente, ni quedarse dentro de la pared. Vale con cualquiera de los
// dos, esté donde esté y mire adonde mire; si los dos están en una postura que no deja —tumbados tras una estirada—, el partido sigue un poco y se repite.
// SIN=__codoLados: como antes (salta 18 cm, 67°)
const CODO_PARED = (quien) => { const Ma = window.__game.pelotaMatch, T = window.__THREE, sd = Ma.o[quien], c = sd?.rig?.char, W = c?.paredes; if (!W?.g || !c._sinParedes || !c.codoPared) return { sin: 'sin paredes' };
  const hueso = (n) => { let r = null; c.root.traverse(o => { if (o.isBone && o.name.endsWith(n) && !r) r = o; }); return r; }, A = hueso('LeftArm'), F = hueso('LeftForeArm'), Hn = hueso('LeftHand'); if (!A || !F || !Hn) return { sin: 'sin brazo' };
  const V = () => new T.Vector3(), pos = (o) => V().setFromMatrixPosition(o.matrixWorld), loc = (o) => W.g.worldToLocal(pos(o)), dirW = (x, y, z) => V().set(x, y, z).transformDirection(W.g.matrixWorld);
  const apunta = (b, hijo, a) => { c.root.updateMatrixWorld(true); const d0 = pos(hijo).sub(pos(b)).normalize(), q = new T.Quaternion().setFromUnitVectors(d0, a.clone().normalize()).multiply(b.getWorldQuaternion(new T.Quaternion())); b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); b.updateMatrixWorld(true); };
  const suelta = () => { if (c._pisa) { c._pisa.h.position.copy(c._pisa.p0); c._pisa = null; } }; suelta(); c.root.updateMatrixWorld(true); W.g.updateMatrixWorld(true);
  // (una pared de prueba, solo para esta figura, a 15 cm de su hombro izquierdo, por el lado en que el resto del cuerpo —cabeza, pies, el otro brazo— le queda más lejos:
  // así da igual dónde esté el pelotari y hacia dónde mire. Si el cuerpo queda a menos de 10 cm de ella —tumbado tras una estirada, por ejemplo—, no vale: se repite)
  const esc = W.g.localToWorld(V().set(1, 0, 0)).sub(W.g.localToWorld(V())).length() || 1, sx = loc(A).x, resto = []; c.root.traverse(o => { if (o.isBone && /(Head|HeadTop_End|Foot|ToeBase|Toe_End|RightHand|RightForeArm|RightHandMiddle4)$/.test(o.name)) resto.push(loc(o).x); });
  const D0 = 0.15 / esc, menos = Math.min(...resto) - (sx - D0), mas = (sx + D0) - Math.max(...resto), lado = menos >= mas ? -1 : 1, libre = Math.max(menos, mas) * esc; if (!(libre > 0.1)) return { sin: `el cuerpo queda a ${(libre * 100).toFixed(0)} cm de la pared de prueba` };
  const W0 = c.paredes; c.paredes = lado < 0 ? { g: W.g, x0: sx - D0 } : { g: W.g, x1: sx + D0 };
  const L1 = pos(A).distanceTo(pos(F)), L2 = pos(F).distanceTo(pos(Hn)), d = 0.7 * (L1 + L2), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const n = dirW(0, 0.35, -1).normalize(), dentro = dirW(lado, 0, 0), v = V().crossVectors(n, dentro).normalize(), q0 = [A, F, Hn].map(b => b.quaternion.clone());
  const R = { quien, pasos: 0, salto: 0, giro: 0, dentro: 0, actua: 0, lados: [] }; let Ea = null, ga = null;
  for (let f = -24; f <= 24; f += 1.5) { suelta(); [A, F, Hn].forEach((b, i) => b.quaternion.copy(q0[i])); c.root.updateMatrixWorld(true);
    const S0 = pos(A), u = dentro.clone().multiplyScalar(Math.cos(f / 57.3)).addScaledVector(v, Math.sin(f / 57.3)), E = S0.clone().addScaledVector(n, a).addScaledVector(u, h), H = S0.clone().addScaledVector(n, d);
    apunta(A, F, E.clone().sub(S0)); apunta(F, Hn, H.clone().sub(pos(F)));
    c._paredE = { x: 0, z: 0, vx: 0, vz: 0 }; c._sinParedes(1 / 120); c.root.updateMatrixWorld(true);
    // (dónde queda el codo: alrededor de la línea del hombro a la mano, y cuánto se mete aún en la pared)
    const S1 = pos(A), E1 = pos(F), H1 = pos(Hn), n1 = H1.clone().sub(S1).normalize(), e = E1.clone().sub(S1), ep = e.clone().addScaledVector(n1, -e.dot(n1)).normalize(), ref = dentro.clone().addScaledVector(n1, -dentro.dot(n1)).normalize();
    const g = Math.atan2(V().crossVectors(ref, ep).dot(n1), ref.dot(ep)) * 57.3, rel = E1.clone().sub(S1), ex = W.g.worldToLocal(E1.clone()).x;
    if (Ea) { R.salto = Math.max(R.salto, rel.distanceTo(Ea)); let dg = Math.abs(g - ga); if (dg > 180) dg = 360 - dg; R.giro = Math.max(R.giro, dg); }
    R.dentro = Math.max(R.dentro, (lado < 0 ? (sx - D0 + 0.03 / esc) - ex : ex - (sx + D0 - 0.03 / esc)) * esc); R.lados.push(Math.round(g)); if (Math.abs(Math.abs(g) - Math.abs(f)) > 6) R.actua++; Ea = rel; ga = g; R.pasos++; }
  [A, F, Hn].forEach((b, i) => b.quaternion.copy(q0[i])); suelta(); c._paredE = { x: 0, z: 0, vx: 0, vz: 0 }; c.paredes = W0; c.root.updateMatrixWorld(true);
  R.salto = +R.salto.toFixed(3); R.giro = Math.round(R.giro); R.dentro = +R.dentro.toFixed(3); R.h = +h.toFixed(2); R.libre = +libre.toFixed(2); return R; };
let codoHecho = false;
async function caso([FPS, JIT, CAMBIA]) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), nom = `${FPS}${JIT ? ' a trompicones' : ''}${CAMBIA === 5 ? ' tocando la pelota en cualquier sitio alrededor del hombro' : CAMBIA === 4 ? ' con la pelota que llega más tarde de lo que el gesto contaba' : CAMBIA === 3 ? ' de gancho todo lo alto' : CAMBIA === 2 ? ' cambiando de golpe y de brazo dos décimas antes de tocar' : CAMBIA ? ' cambiando de brazo al tocar' : ''}`; p.on('pageerror', e => errores.push(nom + ': ' + e.message.slice(0, 200)));
  await p.addInitScript((SIN) => { for (const k of SIN) window[k] = 1; localStorage.setItem('herrizherri-lang', 'es'); localStorage.setItem('herrizherri-mando-noofrecer', '1'); localStorage.setItem('herrizherri-pelota-repe', '0'); localStorage.setItem('herrizherri-comentarios', 'no');
    localStorage.setItem('herrizherri-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' } }));
  }, SIN);
  await p.goto(BASE + '/?app=pilota', { timeout: 300000 }); await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.hp-jugar')?.click());
  await p.waitForSelector('.pm-pant', { timeout: 300000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.pm-pant [data-tab=jugar]')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-a=libre]')?.click());
  await p.waitForFunction(() => { const q = (s) => document.querySelector(s); for (const s of ['.lg-root:not(.out) .c3-jugar', '[data-mat-go]', '[data-pel-go]', '[data-a=ok]']) if (q(s)) { q(s).click(); break; } return !!window.__game?.pelotaMatch?.o?.you?.rig?.char?.golpes; }, null, { timeout: 300000, polling: 300 });
  const quien = await p.evaluate(([ROTO, CAMBIA, GY]) => {
    const rt = window.__rt, G0 = window.__game, Ma = G0.pelotaMatch, T = window.__THREE, g = Ma.game; rt.active = false; Ma.hud?.closePanel?.(); Ma.paused = false; g.autoplay = true; g.target = 99; if (g.phase === 'intro') g.start(); Ma.cere = null;
    // (2: y el rival arma el gancho de izquierda y, dos décimas antes de tocarla, la jugada pasa a ser una cortada)
    if (CAMBIA === 2) { const ap = Ma.armaPara.bind(Ma); Ma.armaPara = (who, P, cp, tc) => { const r = ap(who, P, cp, tc); return who !== 'rival' || !r || tc == null ? r : tc < 0.2 ? 'Cortada' : 'GanchoL'; }; }
    // (3: y los dos, de gancho de izquierda toda pelota que les llegue a un metro del suelo o más: las bajas son las que más le cuestan al brazo)
    // (4: Y LA PELOTA QUE LLEGA MÁS TARDE DE LO QUE EL GESTO CONTABA —26 dic 2026—: al cuerpo se le dice que la pelota llega dos décimas antes de lo que llega —hasta que
    // le faltan tres—: el brazo baja pronto, llega a su impacto antes que ella y tiene que esperarla. Es lo que pasa cuando un golpe cambia de gesto con el brazo ya
    // bajando y el nuevo tiene la bajada más corta. R15)
    if (CAMBIA === 4) { const cd = Ma.citaDe.bind(Ma); Ma.citaDe = (who) => { const tc = cd(who); return tc != null && tc > 0.3 ? Math.max(0.3, tc - 0.2) : tc; }; }
    if (CAMBIA === 3) { const ap = Ma.armaPara.bind(Ma); Ma.armaPara = (who, P, cp, tc) => { const r = ap(who, P, cp, tc); return r && cp && cp.y >= GY ? 'GanchoL' : r; };
      const sw = Ma.swingAnim.bind(Ma); Ma.swingAnim = (who, e) => { sw(who, e); const ge = Ma.o[who]?.rig?.char?._ge; if (e && ge?.n === 'GanchoL') Ma.golpeDe[who] = 'GanchoL'; }; }
    if (CAMBIA && CAMBIA !== 3 && CAMBIA !== 4) { const sw = Ma.swingAnim.bind(Ma); Ma.swingAnim = (who, e) => { sw(who, e); const ge = Ma.o[who]?.rig?.char?._ge; if (e && ge && ge.n !== 'SaqueG' && !g.rally?.serve) Ma.golpeDe[who] = /L$/.test(ge.n) ? 'Cortada' : 'GanchoL'; }; }
    if (CAMBIA === 5) for (const w of ['you', 'rival']) { const sd = Ma.o[w], an = sd.animate, off = new T.Vector3(), hu = {}; let sw0 = null; sd.rig.char.root.traverse(o => { if (o.isBone && /(Left|Right)Arm$/.test(o.name)) hu[/Left/.test(o.name) ? 'L' : 'R'] = o; });
      sd.animate = function (obj, st, dt) { if (st.contacto && st.swing >= 0 && st.swing < 0.22 && !g.rally?.serve) {
          if (sw0 == null || st.swing < sw0) { window.__tocadas = (window.__tocadas || 0) + 1; const h = hu[/L$|^Gancho/.test(Ma.golpeDe[w] || st.golpe || '') ? 'L' : 'R'].getWorldPosition(new T.Vector3()); off.copy(h).addScaledVector(new T.Vector3().randomDirection(), 0.35 + Math.random() * 0.25).sub(st.contacto); }
          sw0 = st.swing; st.contacto = st.contacto.clone().add(off); } else sw0 = null;
        return an.call(this, obj, st, dt); }; }
    const D = window.__ritmo = { n: 0, s: 0, juego: 0, R1: [], R2: [], R3: [], R4: [], R5: [], R6: [], R9: [], R12: [], R15: [], R16: [], R17: [], R18: [], toca: [], comp: [], brusco: { you: 0, rival: 0 }, bruscos: [], c: { R1: 0, R2: 0, R3: 0, R4: 0, R5: 0, R6: 0, R9: 0, R12: 0, R15: 0, R16: 0, R17: 0, R18: 0 }, agarrada: 0, temblor: { you: 0, rival: 0 }, peor: { tam: 1, lejos: 0, salto: 0, v: 0, hueco: 0, giro: 0, tiron: 0 }, golpes: {} }, V = new T.Vector3();
    const apunta = (k, t) => { D.c[k]++; if (D[k].length < 4) D[k].push(t); };
    const CUERPO = /(Hips|Spine\d?|Neck|Shoulder|Arm|ForeArm|Hand|UpLeg|Leg|Foot)$/, PUNTA = /(ForeArm|Hand|Leg|Foot)$/, S = {};
    for (const w of ['you', 'rival']) { const c = Ma.o[w].rig.char, H = []; c.root.traverse(o => { if (o.isBone && CUERPO.test(o.name)) H.push(o); });
      const X = S[w] = { c, H, hip: H.find(o => /Hips$/.test(o.name)), tam: null, lejos: new Map(), p: new Map(), pide: new Map() };
      // (la postura que se pide a cada hueso, justo antes del suavizador; y la que deja)
      // (ROTO: el de antes, tal cual: seguía el giro de las dos últimas imágenes, sin contar el tiempo que las separa ni volver a medir uno)
      const f = !ROTO ? c._sinTirones : function (dt) { let Z = this._viejo; if (!Z) { Z = this._viejo = H.map(o => ({ o, a: o.quaternion.clone(), b: o.quaternion.clone() })); return; } const TT = 28 * (dt * 30) ** 2, sd = new T.Quaternion(), sp = new T.Quaternion();
        for (const z of Z) { const q = z.o.quaternion; sd.copy(z.b).invert(); sp.copy(z.a).multiply(sd.multiply(z.a)); const an = 2 * Math.acos(Math.min(1, Math.abs(sp.dot(q)))) * 180 / Math.PI; if (an > TT) q.copy(sp.slerp(q, Math.max(0.22, TT / an))); z.b.copy(z.a); z.a.copy(q); } };
      c._sinTirones = function (dt) { for (const o of H) { let q = X.pide.get(o); if (!q) X.pide.set(o, q = new T.Quaternion()); q.copy(o.quaternion).normalize(); } f.call(this, dt);
        for (const o of H) { if (!/(Arm|Leg|Hand)$/.test(o.name)) continue; const q = o.quaternion, l = q.length() || 1, d = Math.min(1, Math.abs(q.dot(X.pide.get(o))) / l), a = 2 * Math.acos(d) * 57.3, z = X.lejos.get(o) || 0; D.peor.lejos = Math.max(D.peor.lejos, a > 25 ? z + dt : 0);
          const n = a > 25 ? z + dt : 0; X.lejos.set(o, n); if (n > 0.35 && n - dt <= 0.35) apunta('R3', `${w} ${o.name.replace('mixamorig', '')} a ${a.toFixed(0)}° de su postura, más de 0,35 s (${c._ge ? c._ge.n + ' ' + c._ge.fase : c.currentName})`); } }; }
    const tag = (c) => `${g.phase} t${D.s.toFixed(1)} ${c._ge ? c._ge.n + ':' + c._ge.fase : c.oneShot?.name || c.currentName}`;
    // (CON LA PANTALLA EN NEGRO NO SE JUZGA —28 dic 2026—: al entrar en el descanso y al volver, un fundido a negro —match.js, velo— y, con él cerrado del todo, cada uno
    // aparece en su sitio: sentado en la silla o ya en la cancha. Ese cambio no lo ve nadie y R5 lo contaba como un pie a 39 m/s. Solo con el negro entero, opacidad 1: si
    // un día la figura cambiara de sitio con el fundido a medias, sigue saltando)
    const negro = () => +(Ma.veloEl?.style.opacity || 0) >= 1;
    window.__mira = (dt) => { if (negro()) for (const w of ['you', 'rival']) S[w].p.clear(); for (const w of ['you', 'rival']) { const X = S[w], c = X.c; c.root.updateMatrixWorld(true); { const A = c._abajo, v = c.speed || 0; if (A && v > 6.5) { const baja = (A.cad || 0) * Math.max(0, A.u || 0); if (baja > 0.05) D.r16n = (D.r16n || 0) + 1; if (baja > 0.375) apunta('R16', `${tag(c)}: ${w} esprinta a ${v.toFixed(1)} m/s con la cadera ${(baja * 100).toFixed(0)} cm más abajo`); } }
      if ((c._bajo || 0) > 0.05) { X.pa ||= ['Left', 'Right'].map(L => [X.H.find(o => o.name.endsWith(L + 'UpLeg')), X.H.find(o => o.name.endsWith(L + 'Foot')), L]); for (const [A, P, L] of X.pa) if (A && P) { D.r17n = (D.r17n || 0) + 1; const d = V.setFromMatrixPosition(A.matrixWorld).distanceTo((X.v2 ||= new T.Vector3()).setFromMatrixPosition(P.matrixWorld)); if (d < (D.r17 ?? 9)) D.r17 = +d.toFixed(3); if (d < 0.2) apunta('R17', `${tag(c)}: ${w} ${L === 'Left' ? 'el pie izquierdo' : 'el pie derecho'} a ${(d * 100).toFixed(0)} cm de su cadera, a ${(c.speed || 0).toFixed(1)} m/s`); } }
      // (R18: con el pie plantado, la pierna no se bloquea recta: de ahí, un centímetro saca la rodilla cinco de golpe)
      if (g.phase === 'rally' && c._anc?.w > 0.05) { X.r18 ||= ['Left', 'Right'].map(L => ['UpLeg', 'Leg', 'Foot'].map(k => X.H.find(o => o.name.endsWith(L + k)))); X.r18.forEach((B, i) => { if (B.some(o => !o)) return; const [P0, P1, P2] = B.map(o => new T.Vector3().setFromMatrixPosition(o.matrixWorld)), falta = P0.distanceTo(P1) + P1.distanceTo(P2) - P0.distanceTo(P2); D.r18n = (D.r18n || 0) + 1; if (falta < 0.0008) apunta('R18', `${tag(c)}: ${w} la pierna ${i ? 'derecha' : 'izquierda'}, bloqueada recta`); }); }
      const e = (o) => [0, 1, 2].map(k => V.setFromMatrixColumn(o.matrixWorld, k).length()), h = e(X.hip)[0], ya = !!X.tam; X.tam ||= new Map();
      for (const o of X.H) { const t = e(o).map(x => x / h); if (!ya) X.tam.set(o, t); else { const r = Math.max(...t.map((x, k) => { const q = x / X.tam.get(o)[k]; return q > 1 ? q : 1 / q; })); if (!(r <= D.peor.tam)) D.peor.tam = +r.toFixed(3); if (!(r < 1.06)) apunta('R1', `${tag(c)}: ${w} ${o.name.replace('mixamorig', '')} ×${r.toFixed(2)}`); }
        const l = o.quaternion.length(); if (!(Math.abs(l - 1) < 0.01)) apunta('R2', `${tag(c)}: ${w} ${o.name.replace('mixamorig', '')} mide ${l.toFixed(3)}`);
        // (respecto a la cadera: lo que se mueve el cuerpo entero no cuenta)
        if (PUNTA.test(o.name)) { const a = X.hip.worldToLocal(V.setFromMatrixPosition(o.matrixWorld)).multiplyScalar(h).clone(), P = X.p.get(o); if (P) { const v = a.clone().sub(P.a), m = Math.min(v.length(), P.v.length()), vel = v.length() / Math.max(dt, 1 / 144); if (vel > D.peor.v) D.peor.v = +vel.toFixed(1); if (vel > 32) apunta('R5', `${tag(c)}: ${w} ${o.name.replace('mixamorig', '')} a ${vel.toFixed(0)} m/s`);
          if (v.dot(P.v) < 0 && m > 0.01 && v.angleTo(P.v) > 2.1) { if (D.s - P.t < 0.07) { const k = Math.min(m, P.m); D.temblor[w]++; D.peor.salto = Math.max(D.peor.salto, +k.toFixed(3)); if (k > 0.05) apunta('R4', `${tag(c)}: ${w} ${o.name.replace('mixamorig', '')} parpadea ${(k * 100).toFixed(1)} cm`); } P.t = D.s; P.m = m; } P.v = v; P.a = a; } else X.p.set(o, { a, v: new T.Vector3(), t: -9, m: 0 }); }
      }
      // (R9: el pecho y la cadera, cada centésima y media como poco, sea cual sea la velocidad de la pantalla)
      { const pe = X.pecho ||= X.H.find(o => /Spine2$/.test(o.name)) || X.hip, Z = X.z9 ||= { t: 0, a: [] }; Z.t += dt;
        if (!/^(rally|point)$/.test(g.phase)) { Z.a.length = 0; Z.t = 0; } else if (Z.t >= 0.0155 || !Z.a.length) {
          Z.a.push({ t: Z.t, h: Ma.court.group.worldToLocal(new T.Vector3().setFromMatrixPosition(X.hip.matrixWorld)), q: pe.getWorldQuaternion(new T.Quaternion()) }); Z.t = 0; if (Z.a.length > 3) Z.a.shift();
          if (Z.a.length === 3) { const [A, B, C] = Z.a, gi = (a, b, t) => { const q = b.clone().multiply(a.clone().invert()); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z); return s < 1e-9 ? new T.Vector3() : new T.Vector3(q.x, q.y, q.z).multiplyScalar(2 * Math.atan2(s, q.w) / s / t); }, tm = (B.t + C.t) / 2;
            const G = gi(B.q, C.q, C.t).sub(gi(A.q, B.q, B.t)).length() / tm, H = C.h.clone().sub(B.h).divideScalar(C.t).sub(B.h.clone().sub(A.h).divideScalar(B.t)).length() / tm; if (B.h.distanceTo(C.h) > 0.6) Z.a.length = 0; else {
              D.peor.giro = Math.max(D.peor.giro, Math.round(G)); D.peor.tiron = Math.max(D.peor.tiron, Math.round(H)); const d = `${tag(c)}: ${w} pecho ${G.toFixed(0)} rad/s², cadera ${H.toFixed(0)} m/s²`; if (G > 900 || H > 300) apunta('R9', d); if (G > 450 || H > 150) { D.brusco[w]++; if (D.bruscos.length < 4) D.bruscos.push(d); } } } } }
      // (R11: por dónde va el golpe en la imagen en que pasa a «sigue» —la del contacto, o la de después si le faltaba un pelo—, en milésimas desde su impacto.
      // R12: el golpe que ya se iba —su peso bajando, en «sigue»— no vuelve a entrar)
      { const ge = c._ge, Z = X.z11 ||= { ge: null, fase: '', k: 0, bajo: false }; if (ge !== Z.ge) { Z.ge = ge || null; Z.fase = ''; Z.k = ge ? ge.k : 0; Z.bajo = false; }
        if (ge) { const Gg = c.golpes?.[ge.n]; if (Z.fase === 'baja' && ge.fase === 'sigue' && Gg && g.phase === 'rally' && ge.n !== 'SaqueG') D.toca.push(Math.round((ge.t - Gg.imp) * 1000));
          // (el compás: en las seis últimas centésimas antes de tocarla, lo que le queda al golpe para su impacto menos lo que le queda a la pelota, las dos cosas
          // al acabar la imagen. Cero: van juntos. Negativo: el golpe va por delante)
          { const tcN = Ma.recSt?.[w]?.tc; if (ge.fase === 'baja' && Gg && tcN != null && tcN > 0.004 && tcN <= 0.06 && ge.n !== 'SaqueG' && !ge.alcanza && g.phase === 'rally') D.comp.push(Math.round((Gg.imp - ge.t - tcN) * 1000)); }
          if (ge.fase === 'sigue') { if (ge.k < Z.k - 1e-4) Z.bajo = true; else if (Z.bajo && ge.k > Z.k + 0.02) { apunta('R12', `${tag(c)}: ${w}, el golpe se iba (pesaba ${Z.k.toFixed(2)}) y vuelve (${ge.k.toFixed(2)})`); Z.bajo = false; } }
          // (R15: el golpe que llega a su impacto antes que la pelota la espera: no se da por fallado —«pasa»— con la pelota viniendo, a menos de tres décimas)
          { const tcN = Ma.recSt?.[w]?.tc; if (Z.fase === 'baja' && ge.fase === 'pasa' && tcN != null && tcN > 0.02 && tcN < 0.3 && g.phase === 'rally' && ge.n !== 'SaqueG') apunta('R15', `${tag(c)}: ${w}, el golpe llegó antes que la pelota y se da por fallado con la pelota a ${(tcN * 100).toFixed(0)} centésimas`); }
          Z.fase = ge.fase; Z.k = ge.k; } }
      if (c._ge?.hecho) D.golpes[w + ':' + c._ge.n] = 1; }
      // (la pelota del saque, en la mano de quien la lleva)
      const RP = Ma.ritoInfo?.(), rito = RP && RP.r.fase !== 'recibido', q = rito ? RP.quien : g.serverP?.();
      if (/^serve/.test(g.phase) && Ma.bolaEn === 'mano') { const B = S[q]?.c._bolaMano; if (B?.h) { D.agarrada++; const h = B.h.localToWorld(V.copy(B.l)).distanceTo(Ma.court.ball.getWorldPosition(new T.Vector3())); D.peor.hueco = Math.max(D.peor.hueco, +(h * 1000).toFixed(1)); if (h > 0.005) apunta('R6', `${tag(S[q].c)}: ${q} lleva la pelota a ${(h * 100).toFixed(1)} cm de su mano`); } } };
    // (las demás figuras de la cancha)
    const OTRAS = []; (G0.altScene || G0.scene).traverse(o => { const c = o.userData?.glbChar; if (!c || c === S.you.c || c === S.rival.c || OTRAS.some(x => x.c === c)) return; const B = []; c.root.traverse(q => { if (q.isBone && /(Hips|ForeArm|Hand|Leg|Foot)$/.test(q.name)) B.push(q); }); const hip = B.find(q => /Hips$/.test(q.name)); if (hip) OTRAS.push({ c, hip, B: B.filter(q => q !== hip), p: new Map(), nom: 'figura ' + (OTRAS.length + 1) }); }); D.otras = OTRAS.length;
    const FR = new T.Frustum(), MF = new T.Matrix4(), SF = new T.Sphere();
    window.__miraOtras = (dt) => { Ma.cam.updateMatrixWorld(); FR.setFromProjectionMatrix(MF.multiplyMatrices(Ma.cam.projectionMatrix, Ma.cam.matrixWorldInverse)); for (const X of OTRAS) { X.hip.getWorldPosition(SF.center); SF.radius = 1; let ve = FR.intersectsSphere(SF);   // (solo a la vista: fuera de cámara se quedan quietas para no gastar, y se ponen al día al volver)
      for (let z = X.c.root; z; z = z.parent) if (!z.visible) ve = false; if (!ve) { X.p.clear(); continue; } X.c.root.updateMatrixWorld(true); const h = V.setFromMatrixColumn(X.hip.matrixWorld, 0).length();
      for (const o of X.B) { const a = X.hip.worldToLocal(V.setFromMatrixPosition(o.matrixWorld)).multiplyScalar(h).clone(), P = X.p.get(o); if (P) { const v = a.distanceTo(P) / Math.max(dt, 1 / 144); if (v > 14) apunta('R5', `${g.phase} t${D.s.toFixed(1)}: ${X.nom} ${o.name.replace('mixamorig', '')} a ${v.toFixed(0)} m/s [${X.c.oneShot?.name || X.c.currentName}]`); } X.p.set(o, a); } } };
    window.__corre = (N, FPS, JIT) => { for (let i = 0; i < N; i++) { if (Ma.hud?.panelEl) Ma.hud.closePanel(); if (Ma.replay) Ma.replay = null; const r = Math.random(),
        // (3: y la imagen en que el gancho toca la pelota, siempre tarde —35 ms—: el clip ya va por delante de donde se tocó, y la mano tiene que alcanzarlo)
        tarde = CAMBIA === 3 && ['you', 'rival'].some(w => { const c = Ma.o[w].rig.char, ge = c._ge, I = c.golpes?.GanchoL?.imp; return !!ge && ge.n === 'GanchoL' && ge.fase === 'baja' && I != null && ge.t >= I - 0.012; }),
        dt = tarde ? 0.035 : JIT ? (r < 0.15 ? 0.0012 : r < 0.25 ? 0.035 : (0.6 + 0.8 * Math.random()) / FPS) : 1 / FPS;
      // (Y LOS HUESOS DE LA ESCENA, AL DÍA TRAS CADA PASO, COMO EN EL JUEGO —26 dic 2026—: el juego dibuja cada imagen y al dibujar pone al día la posición de todo
      // —scene.updateMatrixWorld—; aquí no se dibuja, y lo que la prueba y el propio cuerpo leían al paso siguiente podía ser de a medias del paso anterior. Con un
      // golpe que se deshacía, R9 leyó así una cadera a 315 m/s² que en 7 minutos de partido medidos aparte no pasa de 151. __sinMatrices: como antes)
      rt.elapsed += dt; rt.step(dt, G0, rt.input); if (!globalThis.__sinMatrices) G0.scene.updateMatrixWorld(); D.n++; D.s += dt; if (g.phase === 'rally') D.juego += dt; window.__mira(dt); window.__miraOtras(dt); } return D.juego; };
    return Ma.names?.rival || '';
  }, [ROTO, CAMBIA, +(process.env.GY || 1.0)]);
  // (se cuenta el tiempo con la pelota en juego)
  // (LOS DOS CASOS DEL GOLPE QUE CAMBIA DE BRAZO, EL TRIPLE DE PARTIDO —24 dic 2026—: el tirón de pierna que quedaba —los pies se soltaban una décima al
  // relevar un golpe a otro: glbChar.js, _anclaPies, el puente— salía una vez cada minuto o dos de ese juego, y con 14 s lo cazaba una pasada de cada cinco)
  // (Y A TROMPICONES, EL DOBLE DE PARTIDO —24 dic 2026—: R11 mira la mediana de cada caso y, con los 14 s de siempre, a trompicones salían 5 golpes; si
  // a tres les tocaba una imagen larga justo después de pegar, la mediana daba 18 ms y la prueba fallaba sin que el juego hubiera cambiado —medido: el mismo
  // juego, con 15 golpes, 1 ms—. Con el doble de partido salen diez o más; y R11 no opina con menos de ocho)
  const SEG_C = CAMBIA === 1 || CAMBIA === 2 || CAMBIA === 5 ? SEG * 3 : (JIT && !CAMBIA) || CAMBIA === 4 ? SEG * 2 : SEG, TOPE_C = CAMBIA === 1 || CAMBIA === 2 || CAMBIA === 5 ? TOPE * 2.2 : (JIT && !CAMBIA) || CAMBIA === 4 ? TOPE * 1.7 : TOPE;
  // (Y HASTA 16 GOLPES MEDIDOS —26 dic 2026—: con el doble de partido aún salían solo 10 de vez en cuando, y con 10 la mediana de R11 dio 17 ms en una pasada de
  // la puerta y 0-2 en las cuatro siguientes —25 a 29 golpes—, con el mismo juego. Si al acabar no hay 16, el partido sigue hasta tenerlos: como mucho, otro tanto)
  const t1 = Date.now(); let s = 0, nT = 99; while ((s < SEG_C || (JIT && !CAMBIA && nT < 16 && s < SEG_C * 2)) && Date.now() - t1 < TOPE_C * (s < SEG_C ? 1 : 2)) { s = await p.evaluate(([N, F, J]) => window.__corre(N, F, J), [40, FPS, JIT]); if (JIT && !CAMBIA && s >= SEG_C) nT = await p.evaluate(() => window.__ritmo.toca.length); }
  // (Y SI CON ESOS 16 LA MEDIANA SALE ALTA, EL PARTIDO SIGUE HASTA 40 ANTES DE OPINAR —28 dic 2026—: con 16 dio 14 ms en la puerta de la 235, y en todas las pasadas de 28
  // golpes o más, antes y después, de -1 a 4, con el mismo juego. El límite es el mismo; un golpe que de verdad vaya adelantado, lo irá igual con 40)
  if (JIT && !CAMBIA) { const med = () => p.evaluate(() => { const t = [...window.__ritmo.toca].sort((a, b) => a - b); return [t.length, t[t.length >> 1] || 0]; }); let [n, m] = await med(); while (m > 12 && n < 40 && s < SEG_C * 6 && Date.now() - t1 < TOPE_C * 5) { s = await p.evaluate(([N, F, J]) => window.__corre(N, F, J), [40, FPS, JIT]); [n, m] = await med(); } }
  const D = await p.evaluate(() => { window.__ritmo.tocadas = window.__tocadas || 0; return window.__ritmo; });
  if (!codoHecho && !ROTO) { codoHecho = true; let R = null, por = '';
    for (let k = 0; k < 8 && !R; k++) { for (const q of ['rival', 'you']) { const r = await p.evaluate(CODO_PARED, q); if (!r.sin && r.actua >= 25) { R = r; break; } por = r.sin || `la pared solo ha apartado el codo en ${r.actua} de ${r.pasos} imágenes`; }
      if (!R) await p.evaluate(([N, F, J]) => window.__corre(N, F, J), [40, FPS, JIT]); }
    if (!R) M(`R13: no se ha podido medir el codo contra la pared (${por})`); else { console.log(`el codo contra la pared (${R.quien}): ${R.pasos} imágenes, ${R.actua} con el codo apartado; de una a otra, como mucho ${(R.salto * 100).toFixed(1)} cm y ${R.giro}°; dentro de la pared, ${(R.dentro * 100).toFixed(1)} cm`);
      if (R.salto > 0.05 || R.giro > 25) M(`R13: el codo que la pared aparta cambia de lado de una imagen a otra: ${(R.salto * 100).toFixed(0)} cm, ${R.giro}° (dónde queda, en grados: ${R.lados.join(' ')})`);
      if (R.dentro > 0.012) M(`R13: el codo se queda ${(R.dentro * 100).toFixed(1)} cm dentro de la pared`); } }
  if (FPS === CASOS[CASOS.length - 1][0] && !ROTO) { const R = await p.evaluate(SUELTOS); console.log(`cada movimiento, solo: ${R.n}, el peor cambio de golpe ${R.peor} m/s`); for (const k of ['R7', 'R8', 'R10']) if (R[k].length) M(`${k} ×${R[k].length}: ${R[k].slice(0, 6).join(' | ')}`); if (R.n < 60) M(`R7: solo ${R.n} movimientos, no vale como prueba`); }
  await p.close();
  console.log(`${nom} imágenes/s contra ${quien}: ${D.n} imágenes, ${D.juego.toFixed(0)} s de juego de ${D.s.toFixed(0)}, golpes ${Object.keys(D.golpes).length}; peor tamaño ×${D.peor.tam}, lejos de su postura ${D.peor.lejos.toFixed(2)} s, parpadeo ${(D.peor.salto * 100).toFixed(1)} cm, ${D.temblor.you}/${D.temblor.rival} veces, mano a ${D.peor.v} m/s, pelota agarrada ${D.agarrada} imágenes a ${D.peor.hueco} mm, ${D.otras} figuras más; el cuerpo, como mucho ${D.peor.giro} rad/s² y ${D.peor.tiron} m/s², de golpe ${D.brusco.you}/${D.brusco.rival} veces (${seg()} s)`);
  console.log(`   esprintando con un golpe armado (R16): ${D.r16n || 0} imágenes; agachándose (R17): ${D.r17n || 0}, el pie que más se arrima a su cadera, a ${((D.r17 ?? 0) * 100).toFixed(0)} cm`);
  for (const k of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R9', 'R12', 'R15', 'R16', 'R17', 'R18']) if (D.c[k]) M(`${nom} ${k} ×${D.c[k]}: ${D[k].join(' | ')}`);
  if (CAMBIA === 5) { const n = D.tocadas || 0; console.log(`   golpes: ${n}`); if (!(n >= 8)) M(`${nom}: solo ${n} golpes, hacen falta 8 para que valga como prueba`); }
  if (CAMBIA === 4) { console.log(`   golpes: ${D.toca.length}`); if (!(D.toca.length >= 8)) M(`${nom}: solo ${D.toca.length} golpes, hacen falta 8 para que valga como prueba`); }
  { const t = [...D.toca].sort((a, b) => a - b), med = t.length ? t[t.length >> 1] : 0; const cm = D.comp.length ? D.comp.reduce((a, b) => a + b, 0) / D.comp.length : 0, dtM = D.n ? D.s / D.n * 1000 : 16;
    if (!CAMBIA && JIT && t.length < 8) M(`${nom} R11: solo ${t.length} golpes medidos: hacen falta 8 para que la mediana valga`);
    console.log(`   al tocarla, el golpe va a ${med} ms de su impacto (mediana de ${t.length}); el compás, en las 6 últimas centésimas: ${cm.toFixed(1)} ms de media en ${D.comp.length} imágenes (${(cm / dtM).toFixed(2)} imágenes de ${dtM.toFixed(1)} ms)`);
    if (!CAMBIA && t.length >= 8 && med > 12) M(`${nom} R11: al tocarla, el golpe va ya ${med} ms más allá de su impacto (mediana de ${t.length} golpes: ${t.join(' ')}): llega antes que la pelota, la mano espera en ella y, con la cadera girando, retrocede`); }
  // (cambiando de brazo a propósito en todos los golpes, ni los temblores pequeños ni cuántos golpes son bruscos: esas dos cuentas son las de un partido
  // normal. Que ninguno sea un latigazo ni un parpadeo grande, sí: arriba. Pendiente: la mano que deja de pegar tiembla a veces 1,5 cm)
  if (!CAMBIA) for (const w of ['you', 'rival']) if (D.temblor[w] > Math.max(4, D.s / 4)) M(`${nom} R4 temblor: ${w} ${D.temblor[w]} veces en ${D.s.toFixed(0)} s`);
  if (!CAMBIA) for (const w of ['you', 'rival']) if (D.brusco[w] > Math.max(3, D.juego / 5)) M(`${nom} R9 a tirones: ${w} ${D.brusco[w]} veces en ${D.juego.toFixed(0)} s de juego: ${D.bruscos.join(' | ')}`);
  if (D.juego < Math.min(SEG_C, CAMBIA === 1 || CAMBIA === 2 ? 14 : 6)) M(`${nom}: solo ${D.juego.toFixed(1)} s de juego, no vale como prueba`);
}
// (de dos en dos, para no ahogar la máquina)
for (let i = 0; i < CASOS.length; i += 2) await Promise.all(CASOS.slice(i, i + 2).map(c => caso(c).catch(e => M(`${c[0]}: no ha podido jugar (${String(e).slice(0, 160)})`))));
await b.close(); console.log('mal', JSON.stringify(mal), 'errores', JSON.stringify(errores.slice(0, 6)), `${seg()} s`); process.exit(mal.length || errores.length ? 1 : 0);
