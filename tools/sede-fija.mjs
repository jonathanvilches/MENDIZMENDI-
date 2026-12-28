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
  const { torneo, yourMatch, playTorneoRound, ponSedes, sedeHtml, fueraDe, KINDS } = await V.ssrLoadModule('/src/game/torneo.js');
  const ctx = { comarca: 'bidasoa', comarcaName: 'Baztan-Bidasoa', towns: [['lesaka', 'Lesaka'], ['etxalar', 'Etxalar'], ['elizondo', 'Elizondo'], ['ituren', 'Ituren']].map(([id, name]) => ({ id, name })) };
  // (y el cubierto de cualquier pueblo tiene su imagen: los que no tenían salían con la carta vacía en la lista)
  { const { canchaImg } = await V.ssrLoadModule('/src/ui/frontonFotos.js'), { LEVELS, SEDES_PELOTA, hayFronton, pueblosCampeonato } = await V.ssrLoadModule('/src/data/levels.js'), sin = LEVELS.filter(l => hayFronton(l.id) && !canchaImg(l.id, 'cubierto')).map(l => l.id); if (sin.length) M(`sin imagen de su cubierto: ${sin.join(', ')}`);
    // (y ningún campeonato va a un parque o a un monte, ni los que ya estaban empezados con esa lista)
    for (const s of SEDES_PELOTA) { const P = pueblosCampeonato(LEVELS.find(l => l.id === s)), raro = P.filter(v => { const l = LEVELS.find(x => x.id === v.id); return l.bosque || l.special || l.id === 'irulegi'; }); if (P.length < 8) M(`${s}: solo ${P.length} pueblos para su campeonato`); if (raro.length) M(`${s}: el campeonato va a sitios sin frontón: ${raro.map(v => v.name).join(', ')}`); }
    const viejo = { players: [{ you: true, town: 'Lesaka' }, { town: 'Señorío de Bertiz', townId: 'senorio-bertiz' }], venues: [{ id: 'senorio-bertiz', name: 'Señorío de Bertiz' }, { id: 'etxalar', name: 'Etxalar' }], round: 0, matches: [{ a: 0, b: 1 }], past: [] }, f = fueraDe(viejo, 0); if (f?.id !== 'etxalar') M(`un campeonato ya empezado va a «${f?.name}»`); }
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
