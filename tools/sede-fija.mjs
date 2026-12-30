// EL FRONTÓN DE CADA RONDA (28 dic 2026; rehecha el 29, cuando el autor pidió que los campeonatos «empiecen en frontones… más viejos, más antiguos, pueblos más pequeños, y conforme
// vayamos jugando cuartos de final, semifinales y final, mejore el frontón»). Se recorren campeonatos enteros, ronda a ronda, en las tres categorías, y se mira que:
//  · S1 cada frontón con foto del juego esté en un nivel, y en uno solo (circuito.js, NIVELES): uno nuevo no se queda fuera del sorteo;
//  · S2 cada ronda se juegue en un frontón distinto y mejor que el de la anterior, y se empiece y se acabe donde toca a esa categoría: la final, de aficionado en un buen
//    cubierto de pueblo, en segunda en el Labrit y en primera en el Navarra Arena;
//  · S3 lo mismo, ronda por ronda, sea mejor en segunda que de aficionado y en primera que en segunda; y también en los escalones del Circuito y en el Trinquete;
//  · S4 el frontón tenga su nombre, y el torneo del Circuito, el del pueblo de su final;
//  · S5 no toque siempre lo mismo: «teniendo tantos frontones tenemos que cambiar y variar»;
//  · S6 un campeonato guardado de antes, a medias, reciba los suyos; y ninguno vaya a un parque o a un monte.
// Sin navegador: los módulos del juego, cargados con Vite. Uso: node tools/sede-fija.mjs        Acaba con «sedes: todo correcto»
import { createServer } from 'vite';
const nada = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : nada(), apply: () => nada(), construct: () => nada(), set: () => true, has: () => true });
const G = globalThis, guarda = new Map(); G.localStorage = { getItem: (k) => guarda.has(k) ? guarda.get(k) : null, setItem: (k, v) => guarda.set(k, String(v)), removeItem: (k) => guarda.delete(k), clear: () => guarda.clear(), key: (i) => [...guarda.keys()][i] ?? null, get length() { return guarda.size; } };
const pon = (k, v) => { try { Object.defineProperty(G, k, { value: v, configurable: true, writable: true }); } catch { /* ya está */ } };
pon('window', G); pon('document', nada()); pon('location', new URL('http://127.0.0.1/herri-pilota/?app=pilota')); pon('addEventListener', () => { }); pon('removeEventListener', () => { }); pon('matchMedia', () => ({ matches: false, addEventListener() { } }));
pon('Image', class { }); pon('innerWidth', 844); pon('innerHeight', 390); pon('requestAnimationFrame', () => 0); pon('__WEB__', false); pon('__AF__', false); pon('__TIENDA__', false); pon('__HDMAP__', null);
const V = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
let mal = 0; const M = (t) => { if (mal++ < 8) console.log('  FALLO ' + t); };
try {
  const { torneo, yourMatch, playTorneoRound, sedeDe, nombreSede, planOf, KINDS, TRINQ_JUEGO } = await V.ssrLoadModule('/src/game/torneo.js'), { NIVELES, CATEGORIAS, ESCALONES, sedesDe, nivelesDe } = await V.ssrLoadModule('/src/game/circuito.js'), { DESTACADOS } = await V.ssrLoadModule('/src/data/frontones.js');
  const ctx = { comarca: 'bidasoa', comarcaName: 'Baztan-Bidasoa', towns: [['lesaka', 'Lesaka'], ['etxalar', 'Etxalar'], ['elizondo', 'Elizondo'], ['ituren', 'Ituren']].map(([id, name]) => ({ id, name })) }, yo = { name: 'Ane', town: 'Lesaka' };
  const KT = 'herripilota-torneo-v1', KC = 'herripilota-circuito-v1', orden = [...NIVELES.flat(), 'elizondo-trinquete', 'lekunberri', ...TRINQ_JUEGO.map(f => f.id)], TQ = (id) => ['elizondo-trinquete', 'lekunberri'].indexOf(id) + (TRINQ_JUEGO.some(f => f.id === id) ? 3 : 0), nivel = (id) => NIVELES.findIndex(L => L.includes(id));
  { const { canchaImg } = await V.ssrLoadModule('/src/ui/frontonFotos.js'), { LEVELS, SEDES_PELOTA, hayFronton, pueblosCampeonato } = await V.ssrLoadModule('/src/data/levels.js'), sin = LEVELS.filter(l => hayFronton(l.id) && !canchaImg(l.id, 'cubierto')).map(l => l.id); if (sin.length) M(`sin imagen de su cubierto: ${sin.join(', ')}`);
    for (const s of SEDES_PELOTA) { const P = pueblosCampeonato(LEVELS.find(l => l.id === s)), raro = P.filter(v => { const l = LEVELS.find(x => x.id === v.id); return l.bosque || l.special || l.id === 'irulegi'; }); if (P.length < 8) M(`S6 ${s}: solo ${P.length} pueblos para su campeonato`); if (raro.length) M(`S6 ${s}: hay rivales de sitios sin frontón: ${raro.map(v => v.name).join(', ')}`); } }
  // S1
  for (const f of DESTACADOS) { const n = NIVELES.filter(L => L.includes(f.id)).length, toca = f.foto && f.tipo !== 'trinquete' ? 1 : 0; if (n !== toca) M(`S1 «${f.id}» está en ${n} niveles y tendría que estar en ${toca}`); }
  for (const id of NIVELES.flat()) if (!DESTACADOS.some(f => f.id === id)) M(`S1 «${id}» no es ningún frontón del juego`);
  // (las partidas de cada categoría: quien empieza; quien ya ha ganado dos campeonatos de aficionado; y quien ya ha fichado)
  const partida = (P) => { localStorage.clear(); for (const [k, v] of P) localStorage.setItem(k, v); }, copia = () => [KT, KC].map(k => [k, localStorage.getItem(k)]).filter(([, v]) => v);
  const recorre = (T, que) => { const L = [], N = []; for (let r = 0; r < 12 && !T.done; r++) { const m = yourMatch(T); if (!m) { M(`${que}: en la ronda ${T.round} no hay partido`); break; }
    const F = sedeDe(T, m), nombre = F ? nombreSede(F).join(' ').trim() : ''; L.push(F?.id); N.push(m.round); if (!nombre || /undefined|null|\/|,/.test(nombre)) M(`S4 ${que}, ${m.round}: el frontón se llama «${nombre}»`); playTorneoRound(T, m.target, 1); } return [L, N]; };
  const sube = (L, N, que, igual = false) => L.forEach((id, i) => { const d = !i ? 1 : igual ? TQ(id) - TQ(L[i - 1]) : orden.indexOf(id) - orden.indexOf(L[i - 1]); if (orden.indexOf(id) < 0) M(`S2 ${que}, ${N[i]}: «${id}» no está en ningún nivel`); else if (d < 0 || (!d && !igual)) M(`S2 ${que}: ${N[i]} en «${id}», que no es mejor que «${L[i - 1]}»`); });
  const P1 = []; localStorage.clear(); for (const k of ['cuatro', 'parejas']) recorre(torneo(yo, ctx, true, k), k); const P2 = copia(), P3 = [...P2.filter(([k]) => k !== KC), [KC, JSON.stringify({ empresa: 'ezkerra' })]];
  const van = {}, FINAL = [3, 4, 5]; let n = 0;
  for (const [c, P] of [P1, P2, P3].entries()) for (const kind of Object.keys(KINDS)) {
    if (kind === 'circuito') continue; partida(P); const que = `${kind} (${CATEGORIAS[c].id})`, T = torneo(yo, ctx, true, kind), [L, N] = recorre(T, que); n += L.length;
    if (KINDS[kind].feria) { if (L.some(id => id !== KINDS[kind].sede)) M(`S2 la feria ${kind} no se juega entera en «${KINDS[kind].sede}»: ${L}`); continue; }
    sube(L, N, que, kind === 'trinquete'); if (kind === 'trinquete') { if (!TRINQ_JUEGO.some(f => f.id === L[L.length - 1])) M(`S2 ${que}: la final, en «${L[L.length - 1]}»`); }
    else { const k = kind === 'promesas' ? 0 : c; if (nivel(L[L.length - 1]) !== FINAL[k]) M(`S2 ${que}: la final, en «${L[L.length - 1]}»`); if (N[0] !== 'Cuartos de final' && nivel(L[0]) !== k) M(`S2 ${que}: se empieza en «${L[0]}»`); }
    const A = van[kind]; if (A && kind !== 'promesas' && L.some((id, i) => (kind === 'trinquete' ? TQ(id) < TQ(A[i]) : nivel(id) <= nivel(A[i])))) M(`S3 ${que} no se juega en mejores frontones que en la categoría de abajo: ${A} | ${L}`); van[kind] = L;
  }
  // (los escalones del Circuito, uno detrás de otro, con el nombre del pueblo de su final)
  { localStorage.clear(); let antes = null; const van = new Set(); for (let v = 0; v < 24 && van.size < 4; v++) { const T = torneo(yo, ctx, v > 0, 'circuito'), esc = ESCALONES.find(e => e.id === T.cat), [L, N] = recorre(T, `Circuito (${T.cat})`); n += L.length; sube(L, N, `Circuito (${T.cat})`); van.add(T.cat);
      if (L.some((id, i) => nivel(id) !== esc.niveles[i])) M(`S2 Circuito (${T.cat}): ${L}`); if (T.cat !== 'segunda' && !T.nombre.es.endsWith(T.lugar)) M(`S4 «${T.nombre.es}» acaba en ${T.lugar}`); const F = DESTACADOS.find(f => f.id === L[L.length - 1]); if (!String(F.lugar).startsWith(T.lugar)) M(`S4 «${T.nombre.es}» tiene la final en ${F.nombre}`);
      if (antes && antes.cat !== T.cat && L.reduce((q, id) => q + nivel(id), 0) / L.length <= antes.media) M(`S3 el escalón «${T.cat}» no tiene mejores frontones que «${antes.cat}»`); antes = { cat: T.cat, media: L.reduce((q, id) => q + nivel(id), 0) / L.length }; } if (van.size < 4) M(`Circuito: solo ${[...van].join(', ')}`); }
  // S2 y S5, con muchos sorteos seguidos: nunca repetido dentro de uno, siempre a mejor, y con variedad entre unos y otros
  for (const [c, C] of CATEGORIAS.entries()) for (const [fmt, plan] of [['mano', planOf({ fmt: 'ko16' })], ['cuatro', planOf({ fmt: 'grupos16' })], ['parejas', planOf({ fmt: 'liga8' })], ['ocho', planOf({ fmt: 'ko8' })]]) {
    localStorage.clear(); const N = nivelesDe(C.id, plan), por = plan.map(() => new Set()); let ant = [], seguidos = 0;
    for (let i = 0; i < 24; i++) { const L = sedesDe(N, 1000 + i * 77); if (L.length !== plan.length || new Set(L).size !== L.length) M(`S2 ${fmt} (${C.id}): ${L}`); sube(L, plan.map(R => R.name), `${fmt} (${C.id}), sorteo ${i}`); L.forEach((id, k) => { por[k].add(id); if (id === ant[k] && NIVELES[N[k]].length > 3 * N.filter(x => x === N[k]).length) seguidos++; }); ant = L; }
    for (const n of new Set(N)) { const van = new Set(N.flatMap((x, k) => (x === n ? [...por[k]] : []))), faltan = NIVELES[n].filter(id => !van.has(id)); if (faltan.length) M(`S5 ${fmt} (${C.id}): en 24 campeonatos no se ha jugado nunca en ${faltan.join(', ')}`); } if (seguidos) M(`S5 ${fmt} (${C.id}): ${seguidos} veces el mismo frontón en la misma ronda dos campeonatos seguidos`); }
  // S6: uno a medias, de cuando el frontón se elegía
  { partida(P1); const T = torneo(yo, ctx, false, 'mano'); playTorneoRound(T, yourMatch(T).target, 1); const G0 = JSON.parse(localStorage.getItem(KT)); for (const t of Object.values(G0)) { delete t.sedes; t.venues = [{ id: 'senorio-bertiz', name: 'Señorío de Bertiz' }]; t.sede = { ri: 1, edition: 1, kind: 'fuera' }; } localStorage.setItem(KT, JSON.stringify(G0));
    const V2 = torneo(yo, ctx, false, 'mano'), [L, N] = recorre(V2, 'uno a medias'); if (L.length !== 3 || nivel(L[0]) !== 1) M(`S6 uno a medias sigue en ${L}`); sube(L, N, 'uno a medias'); }
  console.log(`${n} partidos de campeonato mirados. De aficionado, el Manomanista: ${(localStorage.clear(), sedesDe(nivelesDe('aficionados', planOf({ fmt: 'ko16' })), 5)).join(' → ')}; en segunda: ${sedesDe(nivelesDe('segunda', planOf({ fmt: 'ko16' })), 5).join(' → ')}; en primera: ${van.mano.join(' → ')}`);
} finally { await V.close(); }
console.log(mal ? `FALLOS: ${mal}` : 'sedes: todo correcto'); process.exit(mal ? 1 : 0);
