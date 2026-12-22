// NADIE SALE REPETIDO: en cada campeonato que se sortea, ningún compañero ni rival lleva la cara del pelotari con el que juegas (un pelotari
// estrella lleva la de uno de la plantilla) y no hay dos con el mismo nombre. El autor, 22 dic 2026: «cuidado con el parejas, que se repite
// el jugador y está mal». Uso: node tools/pelota-caras.mjs    Acaba con «caras: todo correcto».
import { createServer } from 'vite';
const caja = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }; };
const nada = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : nada), apply: () => nada, construct: () => nada, set: () => true });
for (const [k, v] of Object.entries({ localStorage: caja(), sessionStorage: caja(), window: globalThis, self: globalThis, document: nada, location: { search: '?app=pilota', href: 'http://prueba/', pathname: '/', hash: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, Image: nada, requestAnimationFrame() {} })) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
const S = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
let n = 0; const mal = [];
try {
  const T = await S.ssrLoadModule('/src/game/torneo.js'), E = await S.ssrLoadModule('/src/pelota/estiloPelotari.js'), { ESTRELLAS } = await S.ssrLoadModule('/src/data/estrellas.js');
  const ctx = { comarca: 'navarra', comarcaName: 'Navarra', towns: [{ id: 'leitza', name: 'Leitza' }] }, yo = { name: 'Ane', town: 'Leitza' };
  E.ponEstilo('nuevo'); if (E.caraDe('Iker Garaioa', true) !== E.caraDe('Unai')) mal.push('la prueba no reconoce la cara de un pelotari estrella');
  for (const tipo of ['parejas', 'mano', 'cuatro']) for (const e of ESTRELLAS) for (let i = 0; i < 6; i++) {
    if (!i) localStorage.removeItem('herrizherri-torneo-v1');
    const X = T.torneo(yo, ctx, true, tipo); X.done = true; T.ponPelotari(X, { name: e.name, town: e.town, lv: 3, estrella: e.id }, yo); n++;
    const Y = X.players.find(q => q.you), mia = E.caraDe(Y.mates?.[0] || Y.name, true), otros = X.players.flatMap(q => (q.you ? (q.mates || []).slice(1) : q.mates || [q.name]));
    const rep = otros.filter(o => E.caraDe(o) === mia); if (rep.length) mal.push(`${tipo}, con ${e.name}: sale también ${rep.join(', ')}`); if (new Set(otros).size !== otros.length) mal.push(`${tipo}, con ${e.name}: un nombre dos veces`);
  }
} catch (e) { mal.push(String(e?.stack || e).slice(0, 400)); }
await S.close(); for (const m of [...new Set(mal)].slice(0, 10)) console.log('FALLO', m);
console.log(mal.length ? `caras: ${mal.length} mal de ${n}` : `caras: todo correcto (${n} sorteos)`); process.exit(mal.length ? 1 : 0);
