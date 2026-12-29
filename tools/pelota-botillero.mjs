// EL BOTILLERO LEE EL PARTIDO (sin gráficos). El autor, 29 dic 2026: «lo que dice el botillero la mayoría de las veces no tiene nada que ver con el juego que estamos haciendo. Por lo tanto,
// el botillero debe leer el juego y ver qué debemos mejorar o cambiar de nuestro juego, de táctica o de estrategia para ganar el partido». Y lo de antes, que sigue en pie (22 dic): «los
// comentarios de los botilleros… se repiten constantemente»; «no quiero que hagas esa parada». Juega partidos enteros, máquina contra máquina, apunta POR SU CUENTA cada golpe y cada tanto
// —con lo que cuenta el partido, los avisos hit y call, no con lo que guarda para el botillero— y en cada tanto pide el apunte y, cada once, el consejo del descanso. Comprueba que:
//  B1 todo lo que dice es verdad: cuántos tantos, con qué, en qué cuadro, cuántos de los últimos golpes y a qué zona; y el número va escrito en la frase
//  B2 no es de relleno: en el descanso, siempre algo de este partido (en cuanto hay seis tantos); y antes del saque, nueve de cada diez frases hablan de lo jugado
//  B3 con partidos preparados —te gana siempre con la dejada, todo a la chapa, siempre a la pared, él atrás…—, dice eso y qué cambiar; y si lo cambias, lo nota
//  B4 no es un soniquete: habla en uno de cada cinco tantos o más y en la mitad como mucho; ninguna frase dos veces en un partido
//  B5 las frases: las mismas en castellano y en euskera, sin una llave sin rellenar, y caben en la burbuja; y cada cosa que puede leer tiene su frase
// Uso: node tools/pelota-botillero.mjs [V=1]        Acaba con «botillero: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'fs';
import { PelotaGame } from '../src/pelota/game.js'; import { lee, cuadro, zona } from '../src/pelota/lecturaPartido.js'; import { apunte, consejo, num } from '../src/pelota/botilleroDice.js'; import { LECTURA, MOMENTOS } from '../src/data/botilleroFrases.js';
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); }, V = process.env.V;
const fam = (k) => k === 'rebote' ? 'largo' : /^dp|dosparedes/.test(k || '') ? 'dosparedes' : k, NOM = ['dejada', 'cortada', 'gancho', 'dosparedes'];
const FALLA = { chapa: ['chapa'], alta: ['alta', 'pared'], larga: ['largo'], cuatro: ['cuatro'], fuera: ['fuera', 'lado', 'ladoIzq'], floja: ['corta', 'red'], saqueMal: ['falta', 'pasa', 'falta45', 'pasa45'] };
// ---- lo que ha pasado, contado aparte: T, los tantos [{ w, call, saca, g: [avisos hit] }]
function verdad(h, T) {
  const suyos = T.filter(t => t.w !== 'you'), mios = T.filter(t => t.w === 'you'), ult = (t) => t.g[t.g.length - 1], pel = T.flatMap(t => t.g).filter(x => x.side === 'you' && !x.saque), con = (t) => ult(t)?.saque ? 'saque' : fam(ult(t)?.real);
  const gana = (L, c) => L.filter(t => t.call === 'bote' && (c === 'aire' ? !NOM.includes(con(t)) && con(t) !== 'saque' && ult(t)?.volea : con(t) === c)).length, sinNombre = (L) => L.filter(t => t.call === 'bote' && !NOM.includes(con(t)) && con(t) !== 'saque' && !ult(t)?.volea).length;
  const id = h.id, b = id.replace(/^b_/, ''), L = id.startsWith('b_') ? mios : suyos;
  if (['dejada', 'cortada', 'gancho', 'dosparedes', 'saque', 'aire'].includes(b)) { const n = gana(L, b); if (n !== h.n) return `${id}: dice ${h.n} y son ${n}`; if (h.donde) { const z = L.filter(t => t.call === 'bote' && con(t) === b).map(t => ult(t).yoZ), m = z.reduce((s, v) => s + v, 0) / z.length; if (Math.abs(cuadro(m) - h.c) > 1) return `${id}: cuadro ${h.c}, y estabas en el ${cuadro(m)}`; } return ''; }
  if (['atras', 'lado', 'piernas'].includes(b)) return h.n <= sinNombre(L) ? '' : `${id}: dice ${h.n} y sin nombre hay ${sinNombre(L)}`;
  if (FALLA[id]) { const M = suyos.filter(t => FALLA[id].includes(t.call)); if (M.length !== h.n) return `${id}: dice ${h.n} y son ${M.length}`; if (h.con) { const n = M.filter(t => con(t) === h.con).length; if (n !== h.nc) return `${id}: ${h.nc} con ${h.con}, y son ${n}`; } return ''; }
  if (id === 'regalos') { const n = mios.filter(t => t.call !== 'bote').length; return n === h.n && mios.length === h.de ? '' : `regalos: dice ${h.n} de ${h.de} y son ${n} de ${mios.length}`; }
  if (id === 'resto') { const n = suyos.filter(t => t.call !== 'bote' && t.g.length === 2 && ult(t)?.side === 'you').length; return n === h.n ? '' : `resto: ${h.n} y son ${n}`; }
  if (id === 'largosBien' || id === 'largosMal') { const K = T.filter(t => t.g.length >= 10), n = K.filter(t => (t.w === 'you') === (id === 'largosBien')).length; return n === h.n && K.length === h.de ? '' : `${id}: ${h.n}/${h.de} y son ${n}/${K.length}`; }
  if (id === 'sacando' || id === 'sacandoMal') { const K = T.filter(t => t.saca === 'you'), n = K.filter(t => (t.w === 'you') === (id === 'sacando')).length; return n === h.n && K.length === h.de ? '' : `${id}: ${h.n}/${h.de} y son ${n}/${K.length}`; }
  if (id.startsWith('repite_')) { const n = pel.slice(-14).filter(x => zona(x.boteX) === id.slice(7)).length; return Math.abs(n - h.n) <= 1 ? '' : `${id}: ${h.n} y son ${n}`; }
  if (id === 'esperaAtras' || id === 'esperaDelante') { const z = pel.slice(-12).map(x => x.elZ), m = z.reduce((s, v) => s + v, 0) / z.length; return Math.abs(cuadro(m) - h.c) <= 1 && !(id === 'esperaAtras' && pel.slice(-12).some(x => fam(x.real) === 'dejada')) ? '' : `${id}: cuadro ${h.c} y es el ${cuadro(m)}`; }
  return '';
}
// (la racha: los n últimos, del mismo; y cuántos de ellos con lo que dice)
const CON = (t) => { const u = t.g[t.g.length - 1], k = u?.saque ? 'saque' : fam(u?.real); return t.call !== 'bote' ? Object.keys(FALLA).find(f => FALLA[f].includes(t.call)) || 'floja' : k === 'saque' || NOM.includes(k) ? k : u?.volea ? 'aire' : 'otro'; };
function rachaDe(r, T) { const L = T.slice(-r.n); if (L.length < r.n || L.some(t => (t.w === 'you') !== (r.lado === 'you'))) return `racha: dice ${r.n} seguidos y no lo son`; const de = r.c === 'regalo' ? L.filter(t => t.call !== 'bote').length : ['atras', 'lado'].includes(r.c) ? Math.max(r.de, 0) : L.filter(t => CON(t) === r.c).length; return de === r.de && r.de >= 2 ? '' : `racha: dice ${r.de} con ${r.c} y son ${de}`; }
const dichos = (texto, h, lang) => !h || h.n == null || /^cansado|^flojo|^espera|^corto|^nada/.test(h.id) || texto.toLowerCase().includes(num(h.n, lang));
// ---- partidos enteros
let tantos = 0, habla = 0, deJuego = 0, llaves = 0, largas = 0, sinN = 0, repe = 0, vacio = 0, cons = 0, rachas = 0; const falso = [], cl = {};
for (let m = 0; m < 9; m++) {
  const lang = m % 3 === 2 ? 'eu' : 'es', g = new PelotaGame({ seed: 311 + m * 97, target: 22, level: ['facil', 'normal', 'dificil'][m % 3] }); g.superOn = () => false; g.autoplay = true; g.start();
  const M = {}, D = new Set(), T = [], ya = new Set(); let G = [], buenos = 0, malos = 0, peor = 0, t = 0, n = 0;
  const mira = (texto, h) => { if (/[{}]|undefined|NaN/.test(texto)) llaves++; const f = h ? verdad(h, T) : ''; if (f) falso.push(`${g.score.you}-${g.score.rival} ${f} «${texto}»`); if (!dichos(texto, h, lang)) { sinN++; if (V) console.log('      ¡sin número!', h.id, h.n, texto); } };
  while (g.phase !== 'end' && t < 4000) { t += 1 / 30;
    for (const e of g.update(1 / 30, {})) {
      if (e.type === 'hit') { const saque = e.shot === 'saque'; if (saque) G = []; const u = g.tantoG?.[G.length]; G.push({ side: e.side, real: e.real, saque, volea: e.volea, yoZ: g.players.you.z, elZ: g.players.rival.z, boteX: u?.bx }); }
      if (e.type !== 'call') continue; const saca = T.length ? T[T.length - 1].w : g.leido[0].saca; T.push({ w: e.winner, call: e.call, saca, g: G }); G = []; if (e.final) continue; n++; tantos++;
      const gano = e.winner === 'you'; malos = gano ? 0 : malos + 1; buenos = gano ? buenos + 1 : 0; peor = Math.min(peor, g.score.you - g.score.rival);
      const lec = lee(g.leido, { en: { you: g.players.you.en, rival: g.players.rival.en }, descansos: 1 }), O = { lang, chica: m % 2 === 1, yoChica: m % 4 > 1 };
      const a = apunte({ gano, sc: g.score, target: g.target, buenos, malos, peorDif: peor, descansos: 1, superListo: false, ...O, lec }, lang, M);
      if (a) { habla++; cl[a.clave] = (cl[a.clave] || 0) + 1; mira(a.texto, a.racha ? null : a.h); if (a.racha) { rachas++; const f = rachaDe(a.racha, T); if (f) falso.push(`${g.score.you}-${g.score.rival} ${f} «${a.texto}»`); if (![a.racha.n, a.racha.de].every(k => a.texto.toLowerCase().includes(num(k, lang)))) sinN++; } if (a.texto.length > 118) largas++; if (ya.has(a.texto)) repe++; ya.add(a.texto);
        if (a.h || a.clave === 'ya' || a.clave === 'pideDescanso' || /,|con |por |de /.test(a.texto.split('.')[0]) && /^racha/.test(a.clave)) deJuego++; if (V) console.log(`  ${g.score.you}-${g.score.rival} ${gano ? '+' : '-'}${e.call} [${a.clave}] ${a.texto}`); }
      if (n % 11 === 0) { cons++; const c = consejo(lec, { ...O, dichos: D, M, final: m === 0 }); if (!c.lineas.length || c.lineas.some(l => l.h.id === 'nada')) vacio++; for (const l of c.lineas) { mira(l.tit + ' ' + l.texto, l.h.id === 'cansadoYoSin' ? null : l.h); if (l.tit.length > 62 || l.texto.length > 190) largas++; if (V) console.log(`      DESCANSO  ${l.tit} | ${l.texto}`); } } } } }
const pc = Math.round(100 * habla / tantos), pj = Math.round(100 * deJuego / habla);
console.log(`  ${tantos} tantos en 9 partidos (${rachas} rachas); habla en ${habla} (${pc} %): ${Object.entries(cl).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ')}`);
ok(!falso.length, `B1 todo lo que dice es verdad (${falso.length} de ${habla + cons * 2} no lo eran)${falso.length ? '\n        ' + falso.slice(0, 6).join('\n        ') : ''}`); ok(sinN === 0, `B1 con su número escrito en la frase (${sinN} sin él)`);
ok(vacio === 0, `B2 en ${cons} descansos, siempre algo de este partido (${vacio} sin nada)`); ok(pj >= 85, `B2 antes del saque, el ${pj} % habla de lo jugado (85 o más)`);
// ---- partidos preparados: tantos hechos a mano
const gp = (s, k, o = {}) => ({ s, id: s, k, aire: false, q: 0.7, x: 0, z: 14, bx: 0, bz: 17, ox: 0, oz: 16, t: 0, ...o }), tanto = (w, call, fin, saca = 'rival', medio = []) => ({ w, call, saca, g: [gp(saca, 'saque', { bz: 18 }), ...medio, fin], alAire: 0 }), veces = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const enD = (P, o) => consejo(lee(P, o), { lang: 'es' }).lineas, primero = (P, o) => enD(P, o)[0];
const base = veces(3, () => tanto('you', 'bote', gp('you', 'ancho', { bx: 4.5, ox: -1 }), 'you'));
{ const a = primero([...base, ...veces(5, () => tanto('rival', 'bote', gp('rival', 'dejada', { oz: 21, bz: 5 })))]); ok(a.h.id === 'dejada' && /cuadro seis/.test(a.texto) && /adelante|cuatro|atrás mirando/.test(a.texto), `B3 cinco dejadas suyas y tú atrás: «${a.tit}. ${a.texto}»`); }
{ const a = primero([...base, ...veces(5, () => tanto('rival', 'bote', gp('rival', 'dejada', { oz: 11, bz: 5 })))]); ok(a.h.id === 'dejada' && !a.h.donde && !/cuadro \w+\. /.test(a.texto.slice(0, 26)), `B3 lo mismo, pero ya estabas delante: no dice que te coge atrás: «${a.texto}»`); }
{ const a = primero([...base, ...veces(4, () => tanto('rival', 'chapa', gp('you', 'cortada'), 'rival', [gp('you', 'normal'), gp('rival', 'normal')]))]); ok(a.h.id === 'chapa' && a.h.con === 'cortada' && /cort/i.test(a.tit + a.texto), `B3 cuatro cortadas a la chapa: «${a.tit}. ${a.texto}»`); }
{ const L = enD([...base, ...veces(4, (i) => tanto(i % 2 ? 'you' : 'rival', 'bote', gp(i % 2 ? 'you' : 'rival', 'normal', { bx: 0.5 }), 'you', veces(4, () => gp('you', 'pared', { bx: -4 }))))]); ok(L.some(l => l.h.id === 'repite_pared'), `B3 todas a la pared: «${L.map(l => l.tit).join(' / ')}»`); }
{ const L = enD(veces(5, (i) => tanto(i % 2 ? 'you' : 'rival', 'bote', gp(i % 2 ? 'you' : 'rival', 'normal', { bx: 0.5, oz: 22, bz: 21 }), 'you', veces(3, (j) => gp('you', 'normal', { bx: j * 4 - 4, oz: 23 }))))); ok(L.some(l => l.h.id === 'esperaAtras' && /corta|dejada/.test(l.texto)), `B3 él atrás y tú sin una corta: «${L.map(l => l.tit + '. ' + l.texto).join(' / ')}»`); }
{ const L = lee([...base, ...veces(4, () => tanto('rival', 'bote', gp('rival', 'dejada', { oz: 21, bz: 5 })))], { en: { you: 0.9, rival: 0.3 } }).hallazgos; ok(L.some(h => h.id === 'cansadoEl') && !L.some(h => /^cansadoYo/.test(h.id)), 'B3 si está cansado, lo ve; y no te lo dice a ti si no lo estás'); }
{ const a = consejo(lee([...veces(9, () => tanto('you', 'bote', gp('you', 'dejada', { bz: 5, oz: 19 }), 'you')), ...veces(3, () => tanto('rival', 'chapa', gp('you', 'normal'), 'rival', [gp('you', 'normal'), gp('rival', 'normal')]))]), { lang: 'es' }); ok(a.bien && a.lineas[0].h.id === 'b_dejada', `B3 si vas ganando con la dejada, que sigas: «${a.lineas[0].tit}. ${a.lineas[0].texto}»`); }
{ const M = {}, P = [...base]; let y = 3, r = 0, dijo = null, nota = null; const pide = (w, p, b = 1, ml = 1) => { P.push(p); w === 'you' ? y++ : r++; const a = apunte({ gano: w === 'you', sc: { you: y, rival: r }, target: 22, buenos: w === 'you' ? b : 0, malos: w === 'you' ? 0 : ml, peorDif: -1, descansos: 0, lec: lee(P) }, 'es', M, () => 0.9); return a; };
  for (let i = 0; i < 3; i++) { const a = pide('rival', tanto('rival', 'bote', gp('rival', 'dejada', { oz: 21, bz: 5 })), 1, i + 1); if (a?.h?.id === 'dejada') dijo ||= a.texto; }
  for (let i = 0; i < 12 && !nota; i++) { const w = i % 3 === 2 ? 'rival' : 'you', a = pide(w, w === 'you' ? tanto('you', 'bote', gp('you', 'normal', { bx: 0.5 }), 'you') : tanto('rival', 'bote', gp('rival', 'normal', { bx: 0.5 })), 1, 1); if (a?.clave === 'ya') nota = a.texto; }
  ok(dijo && nota, `B3 te avisa de la dejada («${dijo}») y, cuando ya no te gana así, lo nota: «${nota}»`); }
// ---- cuánto habla y las frases
ok(pc >= 20 && pc <= 50, `B4 habla en el ${pc} % de los tantos (entre el 20 y el 50)`); ok(repe === 0, `B4 ninguna frase dos veces en un partido (${repe})`);
const dif = []; const igual = (a, b, k) => { for (const x of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const p = a?.[x], q = b?.[x]; if (p == null || q == null || typeof p !== typeof q || Array.isArray(p) && p.length !== q.length) dif.push(k + x); else if (typeof p === 'object' && !Array.isArray(p)) igual(p, q, k + x + '.'); } }; igual(LECTURA.es, LECTURA.eu, ''); igual(MOMENTOS.es, MOMENTOS.eu, 'm.');
ok(!dif.length, `B5 las mismas en castellano y en euskera${dif.length ? ' — ' + dif : ''}`); ok(!llaves && !largas, `B5 sin llaves sin rellenar (${llaves}) y todas caben (${largas} de más)`);
const LP = readFileSync('src/pelota/lecturaPartido.js', 'utf8'), ids = new Set([...LP.matchAll(/pon\((?:id|'([a-zA-Z_]+)')/g)].map(x => x[1]).filter(Boolean).filter(x => !/_$/.test(x))); const sin = [...ids, ...Object.keys(FALLA), 'tarde', 'pronto', 'repite_pared', 'repite_medio', 'repite_ancho', 'b_atras', 'b_lado', 'b_aire', 'b_saque', 'atras', 'lado', 'piernas', 'aire', 'saque', ...NOM, ...NOM.map(k => 'b_' + k)].filter(k => !LECTURA.es[k]); ok(!sin.length, `B5 cada cosa que lee tiene su frase${sin.length ? ' — faltan ' + sin : ''}`);
const F = readFileSync('src/game/fronton.js', 'utf8'); ok(!/match\.charla = \{/.test(F), 'la parada para hablar entre tantos ya no existe');
console.log(mal ? `botillero: FALLOS: ${mal}` : 'botillero: todo correcto'); process.exit(mal ? 1 : 0);
