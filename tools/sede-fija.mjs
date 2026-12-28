// EL FRONTÓN DE CADA RONDA (28 dic 2026). En un campeonato cada partido va a un frontón distinto y, muchas veces, le toca el cubierto de otro pueblo. La línea
// que lo ponía en la lista de sedes quedó detrás de un comentario el 30 de noviembre: el botón «Frontón» salía sin nombre y, al abrir la lista, el frontón
// donde se iba a jugar no estaba. Aquí se recorren campeonatos enteros, ronda a ronda, y se mira que el frontón que toca tenga nombre y esté en la lista.
// Sin navegador: los módulos del juego, cargados con Vite. Uso: node tools/sede-fija.mjs        Acaba con «sedes: todo correcto»
import { createServer } from 'vite';
const nada = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : nada(), apply: () => nada(), construct: () => nada(), set: () => true, has: () => true });
const G = globalThis, guarda = new Map(); G.localStorage = { getItem: (k) => guarda.has(k) ? guarda.get(k) : null, setItem: (k, v) => guarda.set(k, String(v)), removeItem: (k) => guarda.delete(k), key: () => null, get length() { return guarda.size; } };
const pon = (k, v) => { try { Object.defineProperty(G, k, { value: v, configurable: true, writable: true }); } catch { /* ya está */ } };
pon('window', G); pon('document', nada()); pon('location', new URL('http://127.0.0.1/herri-pilota/')); pon('addEventListener', () => { }); pon('removeEventListener', () => { }); pon('matchMedia', () => ({ matches: false, addEventListener() { } }));
pon('Image', class { }); pon('innerWidth', 844); pon('innerHeight', 390); pon('requestAnimationFrame', () => 0); pon('__WEB__', false); pon('__AF__', false); pon('__TIENDA__', false); pon('__HDMAP__', null);
const V = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
let mal = 0; const M = (t) => { if (mal++ < 8) console.log('  FALLO ' + t); };
try {
  const { torneo, yourMatch, playTorneoRound, ponSedes, sedeHtml, KINDS } = await V.ssrLoadModule('/src/game/torneo.js');
  const ctx = { comarca: 'bidasoa', comarcaName: 'Baztan-Bidasoa', towns: [['lesaka', 'Lesaka'], ['etxalar', 'Etxalar'], ['elizondo', 'Elizondo'], ['ituren', 'Ituren']].map(([id, name]) => ({ id, name })) };
  let n = 0, fuera = 0;
  for (const kind of Object.keys(KINDS)) for (let ed = 0; ed < 4; ed++) {
    const T = torneo({ name: 'Ane', town: 'Lesaka' }, ctx, ed > 0, kind);
    for (let r = 0; r < 9 && !T.done; r++) { const m = yourMatch(T);
      if (m) { const o = { sedes: KINDS[kind].trinquete || KINDS[kind].sede ? [] : ['plaza', 'cubierto', 'labrit'] }; ponSedes(T, m, o);
        if (o.sedes.length) { n++; if (o.sede === 'fuera') fuera++; const nombre = sedeHtml(o, 'Lesaka').replace(/<span>.*?<\/span>/, '').replace(/<[^>]+>/g, '').trim();
          if (!o.sedes.includes(o.sede)) M(`${kind}, ${m.round}: toca «${o.sede}» y no está en la lista (${o.sedes.join(', ')})`);
          if (!nombre || /undefined|null/.test(nombre)) M(`${kind}, ${m.round}: el botón del frontón sale sin nombre («${nombre}»)`); }
        playTorneoRound(T, m.target, 1); } else playTorneoRound(T); }
  }
  console.log(`${n} partidos con frontón a elegir; en ${fuera} toca el cubierto de otro pueblo`); if (!fuera) M('nunca toca el cubierto de otro pueblo: la prueba no mira lo que tiene que mirar');
} finally { await V.close(); }
console.log(mal ? `FALLOS: ${mal}` : 'sedes: todo correcto'); process.exit(mal ? 1 : 0);
