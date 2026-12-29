// EL CAMPEONATO DE PAREJAS, SIEMPRE ABIERTO (29 dic 2026; el autor: «el campeonato de parejas debe estar accesible y se tiene que poder jugar en todo momento»). Sin
// navegador, con las cuentas del juego:
//  · D1 está abierto para quien acaba de empezar, y también con el escalafón más bajo; el Manomanista, el 4½ y el Trinquete siguen siendo de primera;
//  · D2 en segunda, los rivales son de tu altura (ninguno de los fuertes en la primera edición) y vale lo que un Abierto de Comarca; en primera, lo de siempre;
//  · D3 el que se sorteó cuando llevaba candado, sin empezar, se sortea otra vez; el empezado no se toca;
//  · D4 se juega entero —siete jornadas, semifinal y final— y se gana la txapela;
//  · D5 en el escalafón, que es de uno en uno, ninguna pareja cuenta como si fuera una persona, y ganarlo no abre de golpe los grandes campeonatos.
// Uso: node tools/parejas-datos.mjs [archivo donde dejar una partida guardada con la final por jugar]   Acaba con «parejas: todo correcto».
import { createServer } from 'vite'; import { writeFileSync } from 'node:fs';
const almacen = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, todo: () => Object.fromEntries(m) }; };
const nada = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : nada), apply: () => nada, construct: () => nada, set: () => true });
for (const [k, v] of Object.entries({ localStorage: almacen(), sessionStorage: almacen(), window: globalThis, self: globalThis, document: nada, location: { search: '?app=pilota', href: 'http://prueba/', pathname: '/', hash: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, Image: nada, requestAnimationFrame() {} })) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
const S = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }), mal = [], M = (q) => mal.push(q);
try {
  const T = await S.ssrLoadModule('/src/game/torneo.js'), C = await S.ssrLoadModule('/src/game/circuito.js'), R = await S.ssrLoadModule('/src/game/rankingPelota.js');
  const ctx = { comarca: 'bidasoa', comarcaName: 'Baztan-Bidasoa', towns: [{ id: 'lesaka', name: 'Lesaka' }, { id: 'elizondo', name: 'Elizondo' }] }, yo = { name: 'Iñigo', town: 'Lesaka' }, otra = (f) => T.torneo(yo, ctx, !!f, 'parejas');
  const rivales = (X) => X.players.filter(q => !q.you), PUESTO = () => R.rankingPelota(yo.name);
  // D1
  if (!C.puerta('parejas').abierto) M('D1 el de Parejas lleva candado para quien empieza'); for (const k of ['mano', 'cuatro', 'trinquete']) if (C.puerta(k).abierto) M(`D1 el de ${k} se abre sin ser de primera`);
  // D2
  let X = otra(); if (X.vale !== C.PAREJAS_SEGUNDA) M(`D2 en segunda vale ${X.vale}`); if (rivales(X).length !== 7 || rivales(X).some(q => q.mates?.length !== 2)) M('D2 no son siete parejas rivales'); if (rivales(X).some(q => q.lv > 2)) M('D2 sale una pareja de las fuertes en la primera edición');
  if (C.PAREJAS_SEGUNDA >= R.TXAPELA) M('D2 en segunda vale tanto como un grande');
  // D3
  { const K = 'herripilota-torneo-v1', A = JSON.parse(localStorage.getItem(K)), k = Object.keys(A).find(x => /parejas/.test(x)); delete A[k].vale; A[k].players[1].lv = 3; localStorage.setItem(K, JSON.stringify(A)); X = otra(); if (X.vale !== C.PAREJAS_SEGUNDA || rivales(X).some(q => q.lv > 2)) M('D3 el sorteado con candado, sin empezar, no se renueva');
    T.playTorneoRound(X, 5, 2); const B = JSON.parse(localStorage.getItem(K)); delete B[k].vale; localStorage.setItem(K, JSON.stringify(B)); if (otra().past.length !== 1) M('D3 uno ya empezado se ha vuelto a sortear'); X = otra(); X.vale = C.PAREJAS_SEGUNDA; }
  // D4
  const plan = T.planOf(X); while (!X.done) { if (!T.yourMatch(X)) { M(`D4 ganando todo, en «${plan[X.round]?.name}» no hay partido`); break; } if (X.round === plan.length - 1 && process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(localStorage.todo())); const m = T.yourMatch(X); if (!m.pairs || !m.partner?.name || !m.mate?.name) M(`D4 «${m.round}» no es por parejas`); T.playTorneoRound(X, m.target, 1); }
  if (plan.length !== 9) M(`D4 el campeonato tiene ${plan.length} partidos, y son nueve`); if (!X.players[X.champion]?.you || X.txapelas !== 1) M('D4 ganándolo todo no se gana la txapela');
  // D5
  const L = PUESTO(); const par = L.lista.filter(q => / · /.test(q.name)); if (par.length) M(`D5 en el escalafón hay parejas como si fueran una persona: ${par.slice(0, 3).map(q => q.name).join(', ')}`); const n = L.lista.map(q => q.name); if (new Set(n).size !== n.length) M('D5 en el escalafón hay alguien repetido');
  const tu = L.lista.find(q => q.you); if (tu.pts !== C.PAREJAS_SEGUNDA) M(`D5 la txapela de Parejas te da ${tu.pts} puntos`); if (C.puerta('mano').abierto) M('D5 ganar el de Parejas abre el Manomanista'); if (L.pos <= C.ESCALONES[3].puesto) M(`D5 ganar una vez el de Parejas te deja ya el ${L.pos}.º`);
  if (L.comps.find(c => c.k === 'parejas')?.lista.length !== 8) M('D5 en la clasificación de Parejas no están las ocho parejas');
  // (y en primera, el grande de siempre)
  C.ficha(C.EMPRESAS[0].id); X = otra(true); if (X.vale) M(`D2 en primera vale ${X.vale}`);
  console.log(`(la txapela de Parejas, en segunda: +${tu.pts} puntos, del 30.º al ${L.pos}.º)`);
} catch (e) { M(String(e?.stack || e).slice(0, 500)); }
await S.close(); for (const m of mal.slice(0, 12)) console.log('FALLO', m); console.log(mal.length ? `parejas: ${mal.length} mal` : 'parejas: todo correcto'); process.exit(mal.length ? 1 : 0);
