// LAS MISIONES DE HOY Y LOS LOGROS (21 dic 2026, noche; el autor: «Añade todas las mejoras posibles al juego»). Un motivo para volver cada día y
// para probar golpes que uno no busca: tres misiones al día —una fácil, una media y una difícil, las mismas para todos ese día—, que se
// hacen en cualquier partido (torneo, libre, el rey de la pista), y una colección de logros para siempre. Dan txanponak: las tres misiones del
// día, 100, lo que cuesta un sobre de leyenda (game/leyendas.js). Aquí, solo la cuenta, sin pantalla ni guardado (se prueba sin navegador:
// tools/pelota-misiones.mjs); lo guarda game/pelotariProgreso.js y lo enseña game/misionesPanel.js.

/** Lo que has hecho en un partido, en números, a partir de su resultado (game.js, 'end'). ctx: { nivel, rey } */
export function medidas(r, st = {}, ctx = {}) {
  const you = r?.score?.you || 0, riv = r?.score?.rival || 0, log = st.log || [], win = !!r?.win;
  const mios = log.filter(x => x.w === 'you'), de = (k) => mios.filter(x => x.con === k).length;   // (con: tu último golpe, el que lo gana, la falle el rival o no llegue)
  let seg = 0, max = 0, peor = 0;
  for (const x of log) { seg = x.w === 'you' ? seg + 1 : 0; max = Math.max(max, seg); peor = Math.max(peor, x.rival - x.you); }
  return {
    juega: 1, gana: win ? 1 : 0, super: st.supers || 0,
    saque: mios.filter(x => x.saca === 'you' && x.hits <= 2).length,   // (de saque: el que no se resta o se resta fuera, como se cuenta en el frontón)
    dejada: de('dejada'), cortada: de('cortada'), dosparedes: de('dosparedes'), gancho: de('gancho'),
    volea: mios.filter(x => x.aire).length,
    largo10: mios.filter(x => x.hits >= 10).length, largo: mios.reduce((a, x) => Math.max(a, x.hits), 0),   // (los tantos largos, los que ganas)
    seguidos: max, ventaja: win ? you - riv : 0, remonta: win ? peor : 0,
    // (en casa, sin dejarle hacer: los partidos cortos de pocos tantos no cuentan)
    paliza: win && you >= 7 && riv <= 2 ? 1 : 0, dificil: win && /^(dificil|experto)$/.test(ctx.nivel) ? 1 : 0, rey: win && ctx.rey ? 1 : 0,
  };
}

// Las misiones. k: lo que se cuenta; n: cuánto; max: en un mismo partido (si no, se suma entre los partidos del día)
const F = [
  { id: 'gana1', k: 'gana', n: 1, es: 'Gana un partido', eu: 'Irabazi partida bat' },
  { id: 'juega2', k: 'juega', n: 2, es: 'Juega dos partidos', eu: 'Jokatu bi partida' },
  { id: 'super1', k: 'super', n: 1, es: 'Haz un súper golpe', eu: 'Egin super kolpe bat' },
  { id: 'saque1', k: 'saque', n: 1, es: 'Haz un tanto de saque', eu: 'Egin sakeko tanto bat' },
  { id: 'dejada1', k: 'dejada', n: 1, es: 'Haz un tanto de dejada', eu: 'Egin dejada bidezko tanto bat' },
  { id: 'largo1', k: 'largo10', n: 1, es: 'Gana un tanto de 10 golpes', eu: 'Irabazi 10 kolpeko tanto bat' },
], M = [
  { id: 'super3', k: 'super', n: 3, es: 'Haz tres súper golpes', eu: 'Egin hiru super kolpe' },
  { id: 'cortada3', k: 'cortada', n: 3, es: 'Haz tres tantos de cortada', eu: 'Egin cortada bidezko hiru tanto' },
  { id: 'dejada3', k: 'dejada', n: 3, es: 'Haz tres tantos de dejada', eu: 'Egin dejada bidezko hiru tanto' },
  { id: 'gancho2', k: 'gancho', n: 2, es: 'Haz dos tantos de gancho', eu: 'Egin gantxo bidezko bi tanto' },
  { id: 'seguidos4', k: 'seguidos', n: 4, max: true, es: 'Gana cuatro tantos seguidos', eu: 'Irabazi lau tanto jarraian' },
  { id: 'volea3', k: 'volea', n: 3, es: 'Haz tres tantos de aire', eu: 'Egin airetik hiru tanto' },
  { id: 'largo3', k: 'largo10', n: 3, es: 'Gana tres tantos de 10 golpes', eu: 'Irabazi 10 kolpeko hiru tanto' },
], D = [
  { id: 'gana3', k: 'gana', n: 3, es: 'Gana tres partidos', eu: 'Irabazi hiru partida' },
  { id: 'ventaja5', k: 'ventaja', n: 5, max: true, es: 'Gana por cinco tantos o más', eu: 'Irabazi bost tantoko aldearekin' },
  { id: 'largo16', k: 'largo', n: 16, max: true, es: 'Gana un tanto de 16 golpes', eu: 'Irabazi 16 kolpeko tanto bat' },
  { id: 'remonta3', k: 'remonta', n: 3, max: true, es: 'Remonta tres tantos y gana', eu: 'Hiru tanto atzetik joan eta irabazi' },
  { id: 'dospar3', k: 'dosparedes', n: 3, es: 'Haz tres tantos a dos paredes', eu: 'Egin bi paretara hiru tanto' },
  { id: 'seguidos6', k: 'seguidos', n: 6, max: true, es: 'Gana seis tantos seguidos', eu: 'Irabazi sei tanto jarraian' },
];
export const MISIONES = [F, M, D], PREMIO_MISION = [15, 20, 25], PREMIO_TRES = 40;
const dia = (d) => Math.floor(Date.UTC(...d.split('-').map((v, i) => (i === 1 ? +v - 1 : +v))) / 864e5);
/** Las tres misiones de un día ('2026-12-21'): cada lista da la vuelta a su paso, sin que salgan dos de lo mismo */
export function misionesDe(d) {
  const n = dia(d), out = [];
  MISIONES.forEach((L, i) => { let j = ((n * [1, 3, 5][i] + i * 2) % L.length + L.length) % L.length; while (out.some(m => m.k === L[j].k || m.k.slice(0, 5) === L[j].k.slice(0, 5))) j = (j + 1) % L.length; out.push({ ...L[j], premio: PREMIO_MISION[i] }); });
  return out;
}

// Los logros, para siempre. k y n, como las misiones; max: la mejor marca y no la suma. ico: iconoLogro (game/misionesPanel.js)
export const LOGROS = [
  { id: 'primera', k: 'gana', n: 1, tx: 20, ico: 'copa', es: ['Primera victoria', 'Gana un partido'], eu: ['Lehen garaipena', 'Irabazi partida bat'] },
  { id: 'veinte', k: 'gana', n: 20, tx: 60, ico: 'copa', es: ['Fijo en el frontón', 'Gana 20 partidos'], eu: ['Frontoian finko', 'Irabazi 20 partida'] },
  { id: 'cien', k: 'gana', n: 100, tx: 200, ico: 'copa', es: ['Cien victorias', 'Gana 100 partidos'], eu: ['Ehun garaipen', 'Irabazi 100 partida'] },
  { id: 'estrella', k: 'super', n: 1, tx: 20, ico: 'estrella', es: ['Golpe estrella', 'Haz un súper golpe'], eu: ['Izar kolpea', 'Egin super kolpe bat'] },
  { id: 'espectaculo', k: 'super', n: 50, tx: 80, ico: 'estrella', es: ['Puro espectáculo', 'Haz 50 súper golpes'], eu: ['Ikuskizun hutsa', 'Egin 50 super kolpe'] },
  { id: 'peloteo', k: 'largo', n: 20, max: true, tx: 40, ico: 'pelota', es: ['Peloteo eterno', 'Gana un tanto de 20 golpes'], eu: ['Pilotaldi amaigabea', 'Irabazi 20 kolpeko tanto bat'] },
  { id: 'pulmones', k: 'largo', n: 30, max: true, tx: 80, ico: 'pelota', es: ['Pulmones de acero', 'Gana un tanto de 30 golpes'], eu: ['Altzairuzko birikak', 'Irabazi 30 kolpeko tanto bat'] },
  { id: 'imparable', k: 'seguidos', n: 8, max: true, tx: 60, ico: 'llama', es: ['Imparable', 'Gana 8 tantos seguidos'], eu: ['Gelditu ezina', 'Irabazi 8 tanto jarraian'] },
  { id: 'remontada', k: 'remonta', n: 5, max: true, tx: 60, ico: 'llama', es: ['La remontada', 'Gana yendo 5 abajo'], eu: ['Buelta ematea', 'Irabazi 5 atzetik joanda'] },
  { id: 'paliza', k: 'paliza', n: 1, tx: 40, ico: 'llama', es: ['Ni respirar', 'Gana dejándole en 2 o menos'], eu: ['Arnasarik ere ez', 'Irabazi aurkaria 2an edo gutxiagoan utzita'] },
  { id: 'sacador', k: 'saque', n: 25, tx: 60, ico: 'saque', es: ['Sacador', '25 tantos de saque'], eu: ['Sakelaria', 'Sakeko 25 tanto'] },
  { id: 'seda', k: 'dejada', n: 40, tx: 60, ico: 'dejada', es: ['Mano de seda', '40 tantos de dejada'], eu: ['Zetazko eskua', 'Dejada bidezko 40 tanto'] },
  { id: 'chapa', k: 'cortada', n: 40, tx: 60, ico: 'cortada', es: ['A ras de chapa', '40 tantos de cortada'], eu: ['Txaparen parean', 'Cortada bidezko 40 tanto'] },
  { id: 'gancho', k: 'gancho', n: 25, tx: 60, ico: 'gancho', es: ['Gancho de hierro', '25 tantos de gancho'], eu: ['Burdinazko gantxoa', 'Gantxo bidezko 25 tanto'] },
  { id: 'paredes', k: 'dosparedes', n: 25, tx: 60, ico: 'dosparedes', es: ['Geometría pura', '25 tantos a dos paredes'], eu: ['Geometria hutsa', 'Bi paretara 25 tanto'] },
  { id: 'rey', k: 'rey', n: 1, tx: 60, ico: 'corona', es: ['Rey de la pista', 'Gana una partida del rey'], eu: ['Pistako erregea', 'Irabazi erregearen partida bat'] },
  { id: 'dificil', k: 'dificil', n: 10, tx: 100, ico: 'corona', es: ['Contra los mejores', '10 victorias en Difícil o Experto'], eu: ['Onenen aurka', '10 garaipen Zaila edo Aditua mailan'] },
  { id: 'constante', k: 'dias', n: 7, tx: 100, ico: 'corona', es: ['Constancia', 'Haz las tres misiones 7 días'], eu: ['Iraunkortasuna', 'Egin hiru misioak 7 egunez'] },
];

/** El estado guardado, puesto al día (S: lo guardado o {}; hoy: '2026-12-21'). Las misiones de ayer se van; lo demás se queda */
export function alDia(S, hoy) {
  S.tot ||= {}; S.log ||= {}; if (S.dia !== hoy) { S.dia = hoy; S.hoy = {}; S.ok = []; } S.hoy ||= {}; S.ok ||= [];
  return S;
}
export const llevas = (S, m) => Math.min(m.n, S.hoy?.[m.k] || 0);
export const llevasLogro = (S, l) => Math.min(l.n, (S.log?.[l.id] ? l.n : S.tot?.[l.k]) || 0);
const MAX = new Set(['seguidos', 'ventaja', 'remonta', 'largo']);
/** Apunta un partido (m: medidas). Devuelve lo que se ha cumplido con él: { misiones: [...], tres, logros: [...], tx } */
export function apunta(S, m, hoy) {
  alDia(S, hoy);
  const suma = (o) => { for (const k in m) o[k] = MAX.has(k) ? Math.max(o[k] || 0, m[k]) : (o[k] || 0) + m[k]; };
  suma(S.hoy); suma(S.tot);
  const L = misionesDe(hoy), misiones = L.filter(x => !S.ok.includes(x.id) && llevas(S, x) >= x.n); let tx = 0;
  for (const x of misiones) { S.ok.push(x.id); tx += x.premio; }
  const tres = !!misiones.length && L.every(x => S.ok.includes(x.id));
  if (tres) { tx += PREMIO_TRES; S.tot.dias = (S.tot.dias || 0) + 1; }
  const logros = LOGROS.filter(l => !S.log[l.id] && (S.tot[l.k] || 0) >= l.n);
  for (const l of logros) { S.log[l.id] = hoy; tx += l.tx; }
  return { misiones, tres, logros, tx };
}
