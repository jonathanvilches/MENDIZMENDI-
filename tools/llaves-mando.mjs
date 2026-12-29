// LAS LLAVES DEL MANDO Y DEL PARTIDO CON UN AMIGO, sin navegador (29 dic 2026; el autor: «mejorar la seguridad con el tema del mando móvil. Quiero que sea la máxima seguridad
// posible»). src/mando/cifra.js, numero.js, conocidos.js y senal.js; lo que pasa con las páginas de verdad, tools/prueba-segura.mjs.
//  L1 · del secreto del QR sale siempre la misma sala, de otro sale otra, y su nombre no lo delata; lo cerrado con uno no se abre con otro;
//  L2 · la conexión: lo repetido, lo reflejado, lo muy viejo y lo de otra conexión no entran; lo desordenado, sí, y una sola vez aunque venga por dos caminos;
//  L3 · el código a mano: el mismo número en los dos lados; con alguien en medio no coincide; se atiende de uno en uno y como mucho a seis;
//  L4 · los móviles conocidos: una llamada con un número ya oído no vale; como mucho cuatro y ninguno de hace más de noventa días; olvidados, no queda nada guardado;
//  L5 · en la web publicada, un enlace preparado no cambia los servidores ni el juego del otro lado (?senal=…); en el propio equipo, para las pruebas, sí.
// Acaba con «mal []».
import { spawnSync } from 'node:child_process';
const mal = [], M = (c, t) => { if (!c) { mal.push(t); console.log('  MAL', t); } }, espera = (ms) => new Promise(r => setTimeout(r, ms));
// (L5, en un proceso aparte: la dirección se mira una vez, al cargar)
if (process.argv[2]) { globalThis.location = new URL(process.argv[2]); const s = await import('../src/mando/senal.js'); console.log(JSON.stringify({ caminos: s.CAMINOS.map(c => c.u), qr: s.SENAL_PRUEBA, web: s.dePrueba('mandoweb') })); process.exit(0); }
const cajon = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, m }; };
globalThis.localStorage = cajon(); globalThis.sessionStorage = cajon();
const C = await import('../src/mando/cifra.js'), { Atiende, pideEntrar } = await import('../src/mando/numero.js');

// L1
const s = C.nuevoSecreto(), [A, B, Z] = await Promise.all([s, s, C.nuevoSecreto()].map(C.salaDeSecreto));
M(C.SECRETO.test(s), 'L1 el secreto del QR no tiene 22 letras'); M(A.hue === B.hue && A.hue !== Z.hue, 'L1 la sala no sale solo del secreto'); M(!A.hue.includes(s) && !s.includes(A.hue.slice(0, 6)), 'L1 el nombre de la sala dice el secreto');
const cerrado = await C.cierra(A.pasos[0].llave, { a: 1 }); M((await C.abre(B.pasos[0].llave, cerrado)).a === 1, 'L1 un saludo no se abre con su llave'); M(await C.abre(Z.pasos[0].llave, cerrado).then(() => false, () => true), 'L1 un saludo se abre con otra llave');
M(new Set(Array.from({ length: 2000 }, () => C.nuevoSecreto())).size === 2000, 'L1 se repite un secreto');

// L2
const a = await C.parNuevo(), b = await C.parNuevo(), semilla = A.pasos[0].semilla, ca = await C.canal(a, b.pub, semilla, true), cb = await C.canal(b, a.pub, semilla, false), otra = await C.canal(b, a.pub, Z.pasos[0].semilla, false);
{ const p1 = await ca.cierra({ n: 1 }), p2 = await ca.cierra({ n: 2 }); M((await cb.abre(p2))?.n === 2 && (await cb.abre(p1))?.n === 1, 'L2 lo que llega desordenado no entra'); M(await cb.abre(p1) === null, 'L2 un mensaje repetido entra otra vez'); M(await ca.abre(p2) === null, 'L2 un mensaje devuelto a quien lo mandó entra');
  M(await otra.abre(await ca.cierra({})) === null, 'L2 se abre con la semilla de otra sala'); const d = await ca.cierra({}), dos = await Promise.all([cb.abre(d), cb.abre(d)]); M(dos.filter(Boolean).length === 1, 'L2 el mismo mensaje por dos caminos a la vez cuenta dos veces');
  const roto = await ca.cierra({ t: 'bt' }); roto[10] ^= 1; M(await cb.abre(roto) === null, 'L2 un mensaje cambiado por el camino entra'); for (let i = 0; i < 1500; i++) await cb.abre(await ca.cierra({ i })); M(await cb.abre(p1) === null, 'L2 un mensaje muy viejo entra'); }

// L3: los dos lados, con un cable entre medias que puede tocar lo que pasa
const cable = (toca = (m) => m) => { const pc = { oye: null }, mo = { oye: null }; pc.saluda = (x, type, payload) => setTimeout(() => mo.oye?.({ type, src: '', payload: toca(type, { ...payload }) }), 1); mo.saluda = (x, type, payload) => setTimeout(() => pc.oye?.({ type, src: 'movil', payload: toca(type, { ...payload }) }), 1); return { pc, mo }; };
const empareja = (w) => { const r = { pc: '', movil: '', fin: '' }; r.at = new Atiende({ sig: w.pc, secreto: () => s, alNumero: (n) => { if (n) r.pc = n; } }); r.p = pideEntrar({ sig: w.mo, alNumero: (n) => { r.movil = n; } }).then((v) => { r.fin = v; }, (e) => { r.fin = e.message; }); return r; };
const [bien, no, medio] = [empareja(cable((t, p) => p)), empareja(cable((t, p) => p)), await C.parNuevo().then((k) => empareja(cable((t, p) => { if (t === 'PIDE') p.a = k.pub; if (t === 'TOMA') p.b = k.pub; return p; })))]; await espera(2500);
M(/^\d{3} \d{3}$/.test(bien.pc) && bien.pc === bien.movil, `L3 los dos números no son el mismo: ${bien.pc} y ${bien.movil}`); bien.at.acepta(); no.at.rechaza(); await espera(300); M(bien.fin === s, 'L3 aceptado, el móvil no recibe el secreto'); M(no.fin === 'no', `L3 rechazado, el móvil dice «${no.fin}»`);
M(medio.fin === 'roto' || medio.pc !== medio.movil, `L3 con alguien en medio, los dos números coinciden: ${medio.pc}`); for (const r of [bien, no, medio]) r.at.cierra();
{ let nums = 0; const sig = { oye: null, saluda() { } }, at = new Atiende({ sig, secreto: () => s, alNumero: (n) => { if (n) nums++; } }), pide = async (i) => { const k = await C.parNuevo(); sig.oye({ type: 'PIDE', src: 'm' + i, payload: { id: C.nuevoSecreto(), a: k.pub } }); await espera(10); };
  for (let i = 0; i < 8; i++) await pide(i); M(at.veces === 1, `L3 atiende a ${at.veces} a la vez`); for (let i = 0; i < 12; i++) { at.suelta(); await pide(i); } M(at.veces === 6, `L3 con el mismo código atiende ${at.veces} veces`); at.cierra(); }

// L4 (con uno guardado hace cien días)
{ const viejo = { id: 'movildehace1', clave: C.nuevoSecreto(), n: 5, visto: Date.now() - 100 * 864e5 }; for (const k of ['herripilota-mando-v2', 'herrizherri-mando-v2']) localStorage.setItem(k, JSON.stringify({ casa: C.nuevoSecreto(), moviles: [viejo] }));
  const K = await import('../src/mando/conocidos.js'); M(!K.quien(viejo.id), 'L4 un móvil de hace cien días sigue valiendo'); const m = K.alta({ fijo: true }); M(K.vale(m, 10) && !K.vale(m, 10) && !K.vale(m, 9) && K.vale(m, 11), 'L4 una llamada ya oída vale otra vez');
  for (let i = 0; i < 6; i++) K.alta({ fijo: true }); M(K.cuantos() === 4, `L4 se recuerdan ${K.cuantos()} móviles`); const v = K.alta({ fijo: false }); M(![...localStorage.m.values()].join().includes(v.id) && [...sessionStorage.m.values()].join().includes(v.id), 'L4 el móvil del segundo jugador se guarda para siempre');
  const guardado = () => [...localStorage.m, ...sessionStorage.m].some(([k, t]) => /mando/.test(k) && t.includes('"clave"') && !t.includes(viejo.id)); M(guardado(), 'L4 la prueba no ve lo guardado'); K.olvida(); M(!K.cuantos() && !guardado(), 'L4 olvidados, queda alguna llave guardada'); }

// L5
{ const q = '?senal=wss://malo.example&mqtt=wss://malo.example&ntfy=https://malo.example&propio=wss://malo.example&mandoweb=https://malo.example/', mira = (d) => JSON.parse(spawnSync(process.execPath, ['--no-warnings', process.argv[1], d + q], { encoding: 'utf8' }).stdout || '{}'), web = mira('https://pelota.example/herri-pilota/'), aqui = mira('http://127.0.0.1:5190/');
  M(web.caminos?.length > 3 && !JSON.stringify(web).includes('malo'), 'L5 en la web publicada, un enlace preparado cambia los servidores'); M(JSON.stringify(aqui).includes('malo'), 'L5 la prueba no mira nada: en el propio equipo tampoco cambian'); }
console.log('mal', JSON.stringify(mal, null, 1)); process.exit(mal.length ? 1 : 0);
