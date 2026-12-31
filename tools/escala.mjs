// LA ESCALA: LA GENTE, LOS ASIENTOS Y LA CANCHA, EN METROS (30 dic 2026; el autor: «revisa si el tamaño de los pelotaris y de los demás personajes están bien hechos a escala o tienen el
// tamaño correcto con respecto al frontón»). Todo se mide en la geometría que se dibuja, no en las tablas:
//  · E1 la cancha, la del reglamento: 10 m de alto y de ancho, cuadros de 3,5 m, chapa a 1 m; y nada la encoge ni la estira (la escala del frontón es 1).
//  · E2 los pelotaris, de 1,75 a 1,87 m con su pelo; los jueces y los botilleros, de 1,60 a 1,85; el público adulto, de 1,50 a 1,85, y los niños, de 1,10 a 1,35.
//  · E3 cada asiento, a la altura de una silla (de 39 a 47 cm) sobre el suelo donde se apoyan los pies: de cada sitio del público se baja una plomada al asiento y otra al suelo de delante.
//  · E4 sentados: el culo encima del asiento, ni metido ni en el aire, y los pies de los mayores en el suelo.
//  · E5 la pelota, de 6 a 6,5 cm, y la que se dibuja mide lo que la del juego: ni la costura ni nada le sobresale.
// URL=http://127.0.0.1:5197 node tools/escala.mjs [id…]   (con `npx vite`; sin id, todos los frontones: los que no tienen asientos, con su gente de pie, solo E1)   → «mal []» y «errores []»
import { chromium } from 'playwright-core';
const URL = process.env.URL || 'http://127.0.0.1:5197', ids = process.argv.slice(2), mal = [], errores = [], cm = (x) => Math.round(x * 100);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errores.push(e.message.slice(0, 200)));
await p.addInitScript(() => localStorage.setItem('herripilota-mando-noofrecer', '1'));
await p.goto(URL + '/?app=pilota&q=low', { timeout: 90000 }); await p.waitForFunction(() => window.__THREE && window.__rt, null, { timeout: 90000 }); await p.evaluate(() => { window.__rt.active = false; });

// ── la cancha ──
const c = await p.evaluate(async () => { const { COURT } = await import('/src/pelota/rules.js'); return { ...COURT }; });
for (const [k, v, que] of [['W', 10, 'el ancho'], ['LINE', 10, 'la línea de arriba'], ['CUADRO', 3.5, 'el cuadro'], ['CHAPA', 1, 'la chapa']]) if (k in c && Math.abs(c[k] - v) > 0.011) mal.push(`E1 ${que}: ${c[k]} m, no ${v}`);

// ── la pelota: la de mano, de 6 a 6,5 cm, con la costura metida en el cuero (no sobresale) ──
const bola = await p.evaluate(async () => { const T = window.__THREE, { COURT } = await import('/src/pelota/rules.js'), { bolaMalla } = await import('/src/pelota/bola.js'); const m = bolaMalla(T, COURT.BALL_R).group; m.updateMatrixWorld(true); let max = 0, min = 9; const v = new T.Vector3(); m.traverse(o => { if (!o.isMesh || /cerco/.test(o.name)) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const d = v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).length(); max = Math.max(max, d); min = Math.min(min, d); } }); return { juego: COURT.BALL_R * 2, max: max * 2, min: min * 2 }; });
if (!(bola.juego >= 0.06 && bola.juego <= 0.065)) mal.push(`E5 la pelota mide ${cm(bola.juego)} cm (de 6 a 6,5)`);
if (Math.abs(bola.max - bola.juego) > 0.002 || bola.max - bola.min > 0.002) mal.push(`E5 la pelota dibujada va de ${cm(bola.min)} a ${cm(bola.max)} cm, y la del juego mide ${cm(bola.juego)}: algo le sobresale`);
console.log('pelota', JSON.stringify(bola));

// ── los personajes, de pie ──
const alto = await p.evaluate(async () => { const T = window.__THREE, { loadMeshy } = await import('/src/actors/glbChar.js'), o = {};
  for (const n of ['pelotari_nuevo', 'pelotari_nuevo_rojo', 'pelotari_nuevo_chica1', 'juez_pilota', 'jueza_pilota', 'botillero_patxi', 'botillero_arantxa']) { let g; try { g = await loadMeshy(n, /^(juez|botillero)/.test(n)); } catch (e) { throw new Error(n + ': ' + e.message); } const s = g.scene; s.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(s, true); o[n] = (bx.max.y - bx.min.y) * (s.parent ? s.parent.scale.y : 1); }
  return o; });
for (const [n, h] of Object.entries(alto)) { const [a, z] = /^pelotari/.test(n) ? [1.75, 1.87] : [1.6, 1.85]; if (!(h > a && h < z)) mal.push(`E2 ${n}: ${cm(h)} cm (de ${cm(a)} a ${cm(z)})`); }

// ── los asientos de cada frontón ──
const asientos = {}; if (!ids.length) ids.push(...await p.evaluate(async () => [...(await import('/src/data/frontones.js')).DESTACADOS, ...(await import('/src/data/frontonesMiticos.js')).MITICOS].map(f => f.id)));
for (const id of ids) {
  const r = await p.evaluate(async (id) => { const T = window.__THREE, FR = await import('/src/game/fronton.js'), D = await import('/src/data/frontones.js'), MI = await import('/src/data/frontonesMiticos.js');
    const F = [...D.DESTACADOS, ...MI.MITICOS].find(f => f.id === id), s = new T.Scene(), C = (id === 'labrit' ? FR.labrit(s, { x: 0, z: 0 }) : FR.realVenue(s, { x: 0, z: 0 }, F)).court; s.updateMatrixWorld(true);
    const e = C.group.getWorldScale(new T.Vector3()), o = { escala: [e.x, e.y, e.z], sentados: !!C.seated, asiento: C.asiento, n: 0, asi: [], suelo: [] }; if (!C.seated) return o;
    const rc = new T.Raycaster(); rc.camera = new T.PerspectiveCamera(); const abajo = new T.Vector3(0, -1, 0), v = new T.Vector3(), baja = (x, y, z) => { rc.set(C.group.localToWorld(v.set(x, y, z)), abajo.clone()); rc.far = 1.2; const h = rc.intersectObject(C.group, true).find(q => q.object.visible && !q.object.isSprite); return h ? C.group.worldToLocal(h.point.clone()).y : null; };
    // (los sitios repartidos por toda la grada; y los de detrás del rebote, si los hay)
    const S = [...C.standSpots, ...(C.spotsFondo || [])], paso = Math.max(1, Math.floor(S.length / 40));
    for (let i = 0; i < S.length; i += paso) { const [x, y, z, ry] = S[i], a = baja(x, y + 0.25, z), sx = Math.sin(ry), sz = Math.cos(ry); let f = null; for (const d of [0.34, 0.4]) { f = baja(x + sx * d, y + 0.02, z + sz * d); if (f != null) break; }
      o.n++; if (a != null) o.asi.push(+(a - y).toFixed(3)); if (f != null) o.suelo.push(+(y - f).toFixed(3)); }
    return o; }, id);
  asientos[id] = r; if (r.escala.some(e => Math.abs(e - 1) > 1e-6)) mal.push(`E1 ${id}: el frontón está a escala ${r.escala}`);
  if (!r.sentados) continue;
  const lejosAsi = r.asi.filter(d => Math.abs(d) > 0.05).length, malos = r.suelo.filter(h => h < 0.39 || h > 0.47);
  if (r.asi.length < r.n * 0.8 || lejosAsi > r.n * 0.1) mal.push(`E3 ${id}: ${lejosAsi + r.n - r.asi.length} de ${r.n} sitios sin su asiento debajo`);
  if (r.suelo.length < r.n * 0.8 || malos.length > r.n * 0.1) mal.push(`E3 ${id}: asientos a ${[...new Set(malos.map(cm))].slice(0, 6).join(', ') || '?'} cm del suelo (${malos.length} de ${r.suelo.length} medidos, ${r.n} sitios)`);
  if (!(r.asiento > 0.389 && r.asiento < 0.48)) mal.push(`E3 ${id}: el público se sienta para un asiento de ${cm(r.asiento || 0)} cm`);
}

if (ids.length > 9 && Object.values(asientos).filter(r => r.sentados).length < 9) mal.push('E3 casi ningún frontón tiene asientos: la medida no vale');

// ── el público, sentado y de pie ──
const alAs = Object.values(asientos).find(r => r.asiento)?.asiento ?? 0.4;
const gente = await p.evaluate(async (culo) => { const CA = await import('/src/actors/crowdAnim.js'), { figure } = await import('/src/actors/crowdSprites.js'), P = await CA.posturasRetrato('aficionPilota', culo), E = await CA.posturasRetrato('aficionPilota', 'pie'), mide = (g, f) => { const a = g.attributes.position.array; let m = Infinity; for (let i = 0; i < a.length; i += 3) m = Math.min(m, f(a[i], a[i + 1], a[i + 2])); return m; };
  return P.map((q, i) => { const s = q[0], d = E[i][0]; return { n: figure('aficionPilota', i).meshy, alto: -mide(d.geometry, (x, y) => -y) - mide(d.geometry, (x, y) => y), pies: mide(s.geometry, (x, y) => y), culo: mide(s.geometry, (x, y, z) => z < 0.05 && Math.abs(x) < 0.25 ? y : 9) }; }); }, alAs - 0.02);
for (const g of gente) { const nino = /_nin[oa]$/.test(g.n), [a, z] = nino ? [1.1, 1.35] : [1.5, 1.85];
  if (!(g.alto > a && g.alto < z)) mal.push(`E2 ${g.n}: ${cm(g.alto)} cm de pie (de ${cm(a)} a ${cm(z)})`);
  if (Math.abs(g.culo - (alAs - 0.02)) > 0.03) mal.push(`E4 ${g.n}: el culo, a ${cm(g.culo)} cm, y el asiento, a ${cm(alAs - 0.02)}`);
  if (g.pies < -0.03 || (!nino && g.pies > 0.05)) mal.push(`E4 ${g.n}: los pies, a ${cm(g.pies)} cm del suelo`); }

console.log(JSON.stringify({ alto: Object.fromEntries(Object.entries(alto).map(([k, v]) => [k, cm(v)])), asientos: Object.fromEntries(Object.entries(asientos).filter(([, r]) => r.sentados).map(([k, r]) => [k, { n: r.n, asi: [...new Set(r.asi.map(cm))], suelo: [...new Set(r.suelo.map(cm))] }])), gente: gente.map(g => [g.n.replace('publico_', ''), cm(g.alto), cm(g.culo), cm(g.pies)].join(' ')) }));
await b.close(); console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); process.exit(mal.length || errores.length ? 1 : 0);
