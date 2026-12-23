// EL BOTILLERO, ANTES DEL SAQUE (sin gráficos). El autor, 22 dic 2026: «no quiero que hagas esa parada para hablar con el botillero. Solo habla con el
// botillero cuando pedimos el descanso. Puedes añadir alguna burbuja de conversación justo antes del saque… que los comentarios de los botilleros estén
// mejor, que son muy básicos, muy simples y se repiten constantemente». Juega partidos enteros, máquina contra máquina, y en cada tanto pide el apunte
// (src/pelota/botillero.js) como lo pide el partido. Comprueba que:
//  · no habla en todos los tantos (entre uno de cada cinco y la mitad) ni en dos seguidos, salvo en los momentos del partido
//  · no repite: en un partido, ninguna frase dos veces; y de un partido al siguiente, casi ninguna de las últimas 60
//  · lo que dice va con lo que ha pasado: al ganar el tanto, nada de «te ha ganado…»; a un tanto de ganar, el tanto de partido
//  · de cada cosa hay al menos tres frases, las mismas en castellano y en euskera, y ninguna sale con una llave sin rellenar
//  · y la parada para hablar entre tantos ya no existe (src/game/fronton.js)
// Uso: node tools/pelota-botillero.mjs        Acaba con «botillero: todo correcto» o con las líneas «FALLO …».
import { readFileSync } from 'fs';
import { PelotaGame } from '../src/pelota/game.js'; import { apunte, porQuePierdes } from '../src/pelota/botilleroDice.js'; import { APUNTE } from '../src/data/botilleroFrases.js';
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}`); };
const KS = Object.keys(APUNTE.es), cortas = KS.filter(k => APUNTE.es[k].length < 3 || APUNTE.eu[k]?.length !== APUNTE.es[k].length), largas = KS.flatMap(k => [...APUNTE.es[k], ...(APUNTE.eu[k] || [])]).filter(t => t.length > 118);
ok(KS.length >= 28 && !cortas.length, `${KS.length} cosas que decir, cada una con tres frases o más y las mismas en euskera${cortas.length ? ' — mal: ' + cortas : ''}`);
ok(!largas.length, `todas caben en la burbuja (${largas.length} de más de 118 letras${largas[0] ? ': ' + largas[0] : ''})`);
const CRIT = new Set(['ultimo', 'tantoPartido', 'salvar', 'iguales', 'remonta', 'rachaYo', 'rachaEl', 'pideDescanso', 'pDejada', 'pCortada', 'pSaque', 'pAire', 'pDos', 'eChapa', 'eLarga', 'eFuera', 'eSaque']);
const dichas = [], porClave = {}; let tantos = 0, habla = 0, seguidas = 0, repeEnPartido = 0, repeEntre = 0, llaves = 0, fuera = 0, tp = 0, tpDicho = 0;
for (let m = 0; m < 8 || (!tp && m < 30); m++) {   // (ocho partidos y, si en ninguno has llegado a un tanto de ganar —el piloto gana uno de cada varios—, los que hagan falta)
  const g = new PelotaGame({ seed: 311 + m * 97, target: 22, level: 'normal' }); g.superOn = () => false; g.autoplay = true; g.start();
  const M = {}, enEste = new Set(); let malos = 0, buenos = 0, causas = [], peor = 0, antes = -9, n = 0, t = 0, s = 12345 + m; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  while (g.phase !== 'end' && t < 4000) { for (const e of g.update(1 / 30, {})) { if (e.type !== 'call' || e.final) continue; n++; tantos++;
      const gano = e.winner === 'you'; malos = gano ? 0 : malos + 1; buenos = gano ? buenos + 1 : 0; if (gano) causas = []; else causas.push(porQuePierdes(e.call, g.rally)); peor = Math.min(peor, g.score.you - g.score.rival);
      const a = apunte({ gano, call: e.call, R: g.rally, sc: g.score, target: g.target, buenos, malos, causas, peorDif: peor, enYo: g.players.you.en, enEl: g.players.rival.en, descansos: g.descansos?.you || 0, superListo: false, chica: m % 2 === 1, yoChica: m % 3 === 0 }, m % 4 === 3 ? 'eu' : 'es', M, rnd);
      if (g.score.you === g.target - 1 && g.score.rival < g.target - 1) { tp++; if (a?.clave === 'tantoPartido') tpDicho++; }
      if (!a) continue; habla++; porClave[a.clave] = (porClave[a.clave] || 0) + 1; if (n - antes === 1 && !CRIT.has(a.clave)) seguidas++; antes = n;
      if (/[{}]/.test(a.texto)) llaves++; if (enEste.has(a.texto)) repeEnPartido++; enEste.add(a.texto); if (dichas.slice(-60).includes(a.texto)) repeEntre++; dichas.push(a.texto);
      if ((gano && /^[pe][A-Z]/.test(a.clave) && a.clave !== 'pideDescanso') || (!gano && /^g[A-Z]/.test(a.clave))) fuera++;
      if (process.env.V) console.log(`  ${g.score.you}-${g.score.rival} ${gano ? '+' : '-'}${e.call} [${a.clave}] ${a.texto}`); } t += 1 / 30; } }
const pc = Math.round(100 * habla / Math.max(1, tantos));
console.log(`  ${tantos} tantos en 8 partidos; habla en ${habla} (${pc} %); ${Object.keys(porClave).length} cosas distintas: ${Object.entries(porClave).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ')}`);
ok(pc >= 20 && pc <= 50, `habla en el ${pc} % de los tantos (entre el 20 y el 50)`); ok(seguidas === 0, `nunca en dos tantos seguidos, fuera de los momentos del partido y las rachas (${seguidas})`);
ok(repeEnPartido === 0, `ninguna frase dos veces en el mismo partido (${repeEnPartido})`); ok(repeEntre <= habla * 0.09, `de un partido a otro, ${repeEntre} de ${habla} frases estaban entre las últimas 60`);
ok(llaves === 0 && fuera === 0, `todo relleno y a cuento (${llaves} con llaves, ${fuera} que no van con el tanto)`); ok(tp > 0 && tpDicho === tp, `a un tanto de ganar, siempre el tanto de partido (${tpDicho} de ${tp})`); ok(Object.keys(porClave).length >= 16, 'en ocho partidos salen al menos 16 cosas distintas');
const F = readFileSync('src/game/fronton.js', 'utf8'); ok(!/match\.charla = \{/.test(F), 'la parada para hablar entre tantos ya no existe');
console.log(mal ? `botillero: FALLOS: ${mal}` : 'botillero: todo correcto'); process.exit(mal ? 1 : 0);
