// EL SALUDO: CÓMO SE ENCUENTRAN DOS DISPOSITIVOS —el ordenador y el móvil que hace de mando; dos amigos, cada uno en su casa—. Los dos se apuntan a la misma sala en servidores
// que solo sirven para presentarse: por ellos se pasan la oferta y la respuesta de WebRTC, con las rutas de red de cada uno dentro. Después hablan directamente (union.js), sin
// pasar por ningún servidor; y, si no lo consiguen, lo que se dicen también puede ir por aquí.
// Para no depender de uno solo, se saluda a la vez por varios caminos y vale el primero que conteste:
//  · el servidor propio (servidor/mando-relevo, en Cloudflare, en la Unión Europea), el primero cuando esté desplegado: PROPIO vacío hasta entonces
//  · el servidor público de PeerJS
//  · de reserva, servidores públicos de MQTT: tres de siempre y dos por el puerto de las webs (443), que no corta ninguna wifi ni ningún operador
//  · y ntfy.sh, también por el 443: solo para presentarse (no deja mandar muchos mensajes seguidos)
// Un camino que se cae, o que no contestó, se vuelve a probar al rato, y el saludo no se da nunca por perdido. Lo que llega repetido por dos caminos se cuenta una vez.
// NINGÚN SERVIDOR PUEDE LEER NI FALSIFICAR NADA: todo va cerrado con las llaves de la sala o de la conexión (cifra.js), y el nombre con que se apuntan es una huella. Lo que
// llega de más —mensajes enormes, o cientos por segundo— se tira sin mirarlo.
// Hay dos clases de paquete, según su primer byte: 1, un saludo, cerrado con la llave de la sala; 2, lo que se dicen por aquí dos que ya están unidos, con el nombre de su
// conexión delante (8 bytes al azar) y cerrado con las llaves de esa conexión.
import { a64, abre, azar, cierra, letras } from './cifra.js';
// (las pruebas cambian los servidores en la dirección —tools/prueba-*.mjs—; solo en el propio equipo: en la web publicada, un enlace preparado no puede tocarlos)
const Q = (() => { try { return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? new URLSearchParams(location.search) : new URLSearchParams(); } catch (e) { return new URLSearchParams(); } })();
/** Un parámetro de prueba, o '' si no lo hay o no se está en el propio equipo */
export const dePrueba = (k) => Q.get(k) || '';
const lista = (k, d) => (Q.has(k) ? Q.get(k).split(',').filter(Boolean) : d);
const MQTT = lista('mqtt', ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io']);
const NTFY = lista('ntfy', ['https://ntfy.sh']), PEER = Q.has('sinpeer') ? [] : [Q.get('senal') || 'wss://0.peerjs.com/peerjs'];
const PROPIO = lista('propio', []);   // (al desplegarlo, su dirección aquí y en la lista connect-src de public/mando/index.html: servidor/mando-relevo/LEEME.md)
/** Prueba: ?sinp2p hace que los dos no puedan hablar directamente (para probar el relevo por el saludo). */
export const SIN_P2P = Q.has('sinp2p');
// (los de Google y Cloudflare para saber la ruta de cada uno y, si la wifi no deja hablar directamente, los de PeerJS de relevo)
export const ICE = SIN_P2P ? [] : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
/** Los parámetros de prueba que también tiene que llevar la página del mando (para el QR). */
export const SENAL_PRUEBA = ['senal', 'mqtt', 'ntfy', 'propio', 'sinpeer', 'sinp2p', 'trozo'].filter(k => Q.has(k)).map(k => `${k}=${encodeURIComponent(Q.get(k))}`).join('&');
const TIEMPO = 8000;   // (un camino que no contesta en 8 s no vale)
const TROZO = +Q.get('trozo') || 3000;   // (ntfy: hasta 4096 letras por mensaje; lo largo, en trozos)
const MAX = 65536, POR_SEGUNDO = 400, INUNDA = 1000;   // (lo más largo que se admite, y cuántos por segundo y camino: cada mando manda unos 90)
/** ¿Se mira lo que llega? Lo primero de todo, antes de abrirlo: lo que pasa del tope se tira, y al camino por el que inundan se le cuelga, que solo recibirlo ya frena el juego; se vuelve a probar al rato, como los que se caen. */
const cabe = (v) => { const t = performance.now(); if (t - (v.seg || 0) > 1000) { v.seg = t; v.van = 0; } if (++v.van === INUNDA) (v.cuelga || v.close)(); return v.van <= POR_SEGUNDO; };
// el nombre de cada camino, para enseñar en las dos pantallas cuáles contestan
const NOMBRES = [[/herrizherri/, 'Principal'], [/peerjs/, 'PeerJS'], [/emqx/, 'EMQX'], [/hivemq/, 'HiveMQ'], [/mosquitto/, 'Mosquitto'], [/eclipse/, 'Eclipse'], [/shiftr/, 'Shiftr'], [/ntfy/, 'ntfy']];
const nombre = (u) => { const U = new URL(u); return (NOMBRES.find(([r]) => r.test(U.hostname)) || [, U.host])[1]; };
const SALUDO = 1, PAQUETE = 2;
const con = (clase, ...L) => { const o = new Uint8Array(1 + L.reduce((n, b) => n + b.length, 0)); o[0] = clase; let i = 1; for (const b of L) { o.set(b, i); i += b.length; } return o; };

/**
 * Entra en una sala (cifra.js: { hue, pasos }). yo: '' el que espera en ella; el que llama, su nombre, distinto cada vez.
 * alEstado({ nombre: 'prueba' | 'ok' | 'mal' }): cada vez que un camino cambia.
 * Devuelve, ya:
 *  · listo: promesa de true en cuanto un camino lo acepta, o de false si de primeras no contesta ninguno (se sigue intentando)
 *  · saluda(a quién, tipo, datos, paso): un saludo, cerrado con ese paso de la sala
 *  · oye: lo que hace con los que llegan, { type, src, payload, paso }
 *  · manda(a quién, conexión, bytes) y escucha(conexión, fn(bytes) → true si era bueno): lo de los que ya están unidos
 *  · cierra()
 */
export function senal({ sala, yo = '', alEstado }) {
  const vias = [], visto = new Set(), est = {}, unidos = new Map(), veces = new Map(), soloEnviado = new Map(); let cerrado = false, pend = 0, cumple; const listo = new Promise(ok => { cumple = ok; });
  const pon = (n, e) => { est[n] = e; alEstado?.({ ...est }); };
  // (el nombre de cada uno en cada servidor: la huella de la sala y, detrás, «pc» el que espera o el del que llama)
  const dir = { peer: (x) => `hzh-${sala.hue.slice(0, 20)}${x && '-' + x}`, mqtt: (x) => `hzh/${sala.hue}/${x || 'pc'}`, ntfy: (x) => `hzh${sala.hue}-${x || 'pc'}`, propio: (x) => `${sala.hue}/${x || 'pc'}` };
  // lo que llega: si no se abre, no es de los nuestros. El camino por el que llega algo bueno queda probado: por él irá lo demás
  async function saludo(bytes) {
    for (const paso of [...sala.pasos]) {
      let m; try { m = await abre(paso.llave, bytes); } catch (e) { continue; }
      if (typeof m?.type !== 'string' || typeof m.src !== 'string' || typeof m.k !== 'string' || !m.payload || typeof m.payload !== 'object') return false;
      if (visto.has(m.k)) return true; visto.add(m.k); if (visto.size > 2000) visto.delete(visto.values().next().value);
      if (!cerrado) api.oye?.({ type: m.type, src: m.src, payload: m.payload, paso }); return true;
    }
    return false;
  }
  const recibe = async (b, v) => {
    if (cerrado || b.length < 30 || b.length > MAX) return;
    try { if (b[0] === SALUDO ? await saludo(b.subarray(1)) : b[0] === PAQUETE && await unidos.get(a64(b.subarray(1, 9)))?.(b.subarray(9))) v.oido = performance.now(); } catch (e) { /* roto: fuera */ }
  };
  // (lo de los que ya están unidos, por dos caminos: primero los probados, el que más recientemente trajo algo del otro antes; un servidor que acepta pero no entrega nada no se
  // queda con ello)
  const mejores = () => { const vs = vias.filter(x => !x.solo); return [...vs.filter(x => x.oido).sort((a, b) => b.oido - a.oido), ...vs.filter(x => !x.oido)].slice(0, 2); };
  const api = {
    listo, oye: null,
    // (k: la marca del mensaje; el que lo repite pone la misma, y cuenta como uno solo)
    async saluda(a, type, payload, paso = sala.pasos[0], k = a64(azar(9))) {
      const b = con(SALUDO, await cierra(paso.llave, { type, src: yo, payload, k })); if (cerrado) return;
      for (const v of vias) {
        if (v.solo) {   // (ntfy: lo que se repite cada poco, por ahí solo cada 6 s)
          if (type === 'CANDIDATE') continue; const q = soloEnviado.get(k); if (q && performance.now() - q < 6000) continue;
          soloEnviado.set(k, performance.now()); if (soloEnviado.size > 50) soloEnviado.delete(soloEnviado.keys().next().value);
        }
        v.send(dir[v.c.tipo](a), b);
      }
    },
    manda(a, conexion, bytes) { const b = con(PAQUETE, conexion, bytes); for (const v of mejores()) v.send(dir[v.c.tipo](a), b); },
    escucha(conexion, fn) { const k = a64(conexion); if (fn) unidos.set(k, fn); else unidos.delete(k); },
    cierra() { cerrado = true; cumple(false); for (const v of [...vias]) v.close(); vias.length = 0; unidos.clear(); },
  };
  const cae = (v) => { const i = vias.indexOf(v); if (i < 0) return; vias.splice(i, 1); if (cerrado) return; pon(v.n, 'mal'); if (performance.now() - v.t0 > 10000) veces.delete(v.c); otraVez(v.c); };
  // (otra vez al rato: a los 2 s, a los 4, a los 8 y luego cada 15; la cuenta vuelve a empezar si el camino aguanta 10 s: uno que acepta y se cae enseguida se prueba cada vez menos)
  const otraVez = (c) => { const n = veces.get(c) || 0; veces.set(c, n + 1); setTimeout(() => intenta(c), [2000, 4000, 8000][n] || 15000); };
  const intenta = (c, primera) => {
    if (cerrado || vias.some(v => v.c === c)) return; if (primera) pend++; pon(c.n, 'prueba');
    ({ peer, mqtt, ntfy, propio })[c.tipo](c, dir[c.tipo](yo), recibe, cae).then((v) => {
      if (cerrado) { v.close(); return; } v.t0 = performance.now(); vias.push(v); pon(c.n, 'ok'); cumple(true);
      v.cuelga = () => { v.close(); cae(v); };   // (al que inunda se le da por caído ya: si se esperara a que el servidor confirme el cierre y no lo hiciera, los móviles de siempre no volverían a entrar)
    }, () => { if (cerrado) return; pon(c.n, 'mal'); otraVez(c); }).finally(() => { if (primera && --pend === 0 && !vias.length) cumple(false); });
  };
  for (const c of CAMINOS) intenta(c, true); if (!CAMINOS.length) cumple(false);
  return api;
}

// ---------- el servidor de PeerJS (lo cerrado, dentro de un CANDIDATE: es lo que reenvía tal cual) ----------
function peer(c, yo, recibe, cae) {
  return new Promise((ok, ko) => {
    let ws, hb = 0, open = false;
    try { ws = new WebSocket(`${c.u}?key=peerjs&id=${encodeURIComponent(yo)}&token=${letras(10)}`); } catch (e) { ko(e); return; }
    const t = setTimeout(() => { if (!open) { ko(new Error('red')); try { ws.close(); } catch (e) { /* ya cerrado */ } } }, TIEMPO);
    const v = { n: c.n, c, send: (dst, bytes) => { if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'CANDIDATE', dst, payload: { x: b64(bytes) } })); }, close: () => { clearInterval(hb); try { ws.close(); } catch (e) { /* ya cerrado */ } } };
    ws.onmessage = (e) => {
      if (!cabe(v) || typeof e.data !== 'string' || e.data.length > MAX * 2) return; let m; try { m = JSON.parse(e.data); } catch (er) { return; }
      if (m.type === 'OPEN') { open = true; clearTimeout(t); hb = setInterval(() => ws.readyState === 1 && ws.send('{"type":"HEARTBEAT"}'), 5000); ok(v); }   // (sin latido, el servidor cierra al minuto)
      else if (!open && (m.type === 'ID-TAKEN' || m.type === 'ERROR' || m.type === 'INVALID-KEY')) { clearTimeout(t); ko(new Error(m.type)); }
      else if (m.type === 'CANDIDATE' && typeof m.payload?.x === 'string') { try { recibe(deB64(m.payload.x), v); } catch (er) { /* roto: fuera */ } }   // (los avisos del servidor, como EXPIRE, no: el otro puede estar por otro camino)
    };
    ws.onerror = () => { if (!open) { clearTimeout(t); ko(new Error('red')); } };
    ws.onclose = () => { clearInterval(hb); if (open) cae(v); else { clearTimeout(t); ko(new Error('red')); } };
  });
}

// ---------- el servidor propio (servidor/mando-relevo): una sala por partida, con su huella ----------
// yo: «sala/nombre». Lo que se manda, en binario: [largo del nombre][nombre del destino][lo cerrado]; llega solo lo cerrado.
// MARCA: la de esta página; al reconectarse con ella, el servidor la reconoce y cierra la conexión vieja, aunque esa siga colgada. Otra página en la misma sala lleva otra y
// recibe «ID-TAKEN», como en PeerJS
const MARCA = letras(12);
function propio(c, yo, recibe, cae) {
  return new Promise((ok, ko) => {
    let ws, open = false, ping = 0;
    try { ws = new WebSocket(`${c.u.replace(/\/+$/, '')}/s/${yo}?t=${MARCA}`); ws.binaryType = 'arraybuffer'; } catch (e) { ko(e); return; }
    const t = setTimeout(() => { if (!open) { ko(new Error('red')); try { ws.close(); } catch (e) { /* ya cerrado */ } } }, TIEMPO);
    const fin = () => { clearInterval(ping); try { ws.close(); } catch (e) { /* ya cerrado */ } };
    const v = { n: c.n, c, close: fin, send: (dst, bytes) => { if (ws.readyState !== 1) return; const d = TE.encode(dst.slice(dst.indexOf('/') + 1)), out = new Uint8Array(1 + d.length + bytes.length); out[0] = d.length; out.set(d, 1); out.set(bytes, 1 + d.length); ws.send(out); } };
    ws.onmessage = (e) => {
      if (typeof e.data === 'string') {   // (el saludo del servidor y la respuesta al latido, que da Cloudflare solo)
        if (e.data === 'OPEN' && !open) { open = true; clearTimeout(t); ping = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25000); ok(v); }
        else if (e.data === 'ID-TAKEN' && !open) { clearTimeout(t); ko(new Error('ID-TAKEN')); try { ws.close(); } catch (er) { /* ya cerrado */ } }
        return;
      }
      if (open && cabe(v)) recibe(new Uint8Array(e.data), v);
    };
    ws.onerror = () => { if (!open) { clearTimeout(t); ko(new Error('red')); } };
    // (cerrada porque esta misma página ha vuelto a entrar, 4001, o por lo que sea: se vuelve a probar al rato, como todas)
    ws.onclose = (e) => { clearInterval(ping); if (open) cae(v); else { clearTimeout(t); ko(new Error(e.code === 4002 ? 'ID-TAKEN' : 'red')); } };
  });
}

// ---------- de reserva: un servidor de MQTT (versión 3.1.1, lo justo: conectar, apuntarse a un tema y publicar) ----------
const TE = new TextEncoder(), b64 = (b) => a64(b).replace(/-/g, '+').replace(/_/g, '/'), deB64 = (s) => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
const str = (s) => { const b = TE.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const largo = (n) => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; o.push(d); } while (n); return o; };
const paquete = (h, cuerpo) => { const L = largo(cuerpo.length), out = new Uint8Array(1 + L.length + cuerpo.length); out[0] = h; out.set(L, 1); out.set(cuerpo, 1 + L.length); return out; };
function mqtt(c, yo, recibe, cae) {
  return new Promise((ok, ko) => {
    let ws, open = false, ping = 0, buf = new Uint8Array(0);
    // (el usuario y la contraseña, si el servidor los pide, van en la dirección: se pasan al conectar, no al navegador)
    const U = new URL(c.u), user = decodeURIComponent(U.username), pass = decodeURIComponent(U.password); U.username = ''; U.password = '';
    try { ws = new WebSocket(U.href, 'mqtt'); ws.binaryType = 'arraybuffer'; } catch (e) { ko(e); return; }
    const t = setTimeout(() => { if (!open) { ko(new Error('red')); try { ws.close(); } catch (e) { /* ya cerrado */ } } }, TIEMPO);
    const fin = () => { clearInterval(ping); try { ws.close(); } catch (e) { /* ya cerrado */ } }, no = () => { clearTimeout(t); ko(new Error('red')); fin(); };
    const v = { n: c.n, c, send: (dst, bytes) => { if (ws.readyState === 1) ws.send(paquete(0x30, new Uint8Array([...str(dst), ...bytes]))); }, close: fin };
    ws.onopen = () => {
      const quien = [...str('hzh' + letras(12)), ...(user ? str(user) : []), ...(pass ? str(pass) : [])];
      ws.send(paquete(0x10, new Uint8Array([...str('MQTT'), 4, 2 | (user ? 0x80 : 0) | (pass ? 0x40 : 0), 0, 60, ...quien])));
    };
    ws.onmessage = (e) => {
      const nuevo = new Uint8Array(e.data), b2 = new Uint8Array(buf.length + nuevo.length); b2.set(buf); b2.set(nuevo, buf.length); buf = b2;
      // (un mensaje del servidor puede venir partido en varios trozos, o varios en uno)
      while (buf.length >= 2) {
        let n = 0, m = 1, i = 1, d;
        do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128);
        if (n > MAX * 2) { fin(); return; }   // (nadie de los nuestros manda algo así)
        if (buf.length < i + n) return;
        const h = buf[0], cuerpo = buf.slice(i, i + n), tipo = h >> 4; buf = buf.slice(i + n);
        if (tipo === 2) { if (cuerpo[1] !== 0) { no(); return; } ws.send(paquete(0x82, new Uint8Array([0, 1, ...str(yo), 0]))); }   // CONNACK: dentro; se apunta a su tema
        else if (tipo === 9) { if (cuerpo[2] === 0x80) { no(); return; } open = true; clearTimeout(t); ping = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xc0, 0])), 30000); ok(v); }   // SUBACK: ya escucha
        else if (tipo === 3 && cabe(v)) { const tl = (cuerpo[0] << 8) | cuerpo[1], qos = (h >> 1) & 3; recibe(cuerpo.slice(2 + tl + (qos ? 2 : 0)), v); }   // PUBLISH: un mensaje cerrado
      }
    };
    ws.onerror = () => { if (!open) { clearTimeout(t); ko(new Error('red')); } };
    ws.onclose = () => { clearInterval(ping); if (open) cae(v); else { clearTimeout(t); ko(new Error('red')); } };
  });
}

// ---------- de reserva por el 443: ntfy.sh (solo para presentarse, en trozos si es largo) ----------
function ntfy(c, yo, recibe, cae) {
  return new Promise((ok, ko) => {
    let ws = null, open = false; const partes = new Map(), base = c.u.replace(/\/+$/, '');
    const t = setTimeout(() => { if (!open) { ko(new Error('red')); try { ws?.close(); } catch (e) { /* ya cerrado */ } } }, TIEMPO);
    const v = {
      n: c.n, c, solo: true,
      send: (dst, bytes) => {
        if (!open) return; const txt = b64(bytes), mid = letras(8), n = Math.ceil(txt.length / TROZO);
        for (let i = 0; i < n; i++) fetch(`${base}/${dst}?cache=no&firebase=no`, { method: 'POST', mode: 'no-cors', body: `${mid}.${i}.${n}.${txt.slice(i * TROZO, (i + 1) * TROZO)}` }).catch(() => { /* por otro camino */ });
      },
      close: () => { try { ws?.close(); } catch (e) { /* ya cerrado */ } },
    };
    try { ws = new WebSocket(`${base.replace(/^http/, 'ws')}/${yo}/ws`); } catch (e) { clearTimeout(t); ko(e); return; }
    ws.onmessage = (e) => {
      if (!cabe(v) || typeof e.data !== 'string' || e.data.length > MAX) return; let m; try { m = JSON.parse(e.data); } catch (er) { return; }
      if (m.event === 'open') { if (!open) { open = true; clearTimeout(t); ok(v); } return; }
      if (m.event !== 'message' || typeof m.message !== 'string') return;
      const p = /^([a-z0-9]{1,12})\.(\d{1,2})\.(\d{1,2})\.([A-Za-z0-9+/=]+)$/.exec(m.message.trim()); if (!p || !+p[3] || +p[3] > 32 || +p[2] >= +p[3]) return;
      let a = partes.get(p[1]); if (!a) { a = []; partes.set(p[1], a); if (partes.size > 20) partes.delete(partes.keys().next().value); }
      a[+p[2]] = p[4]; if (a.filter(Boolean).length < +p[3]) return;
      partes.delete(p[1]); try { recibe(deB64(a.join('')), v); } catch (er) { /* roto: fuera */ }
    };
    ws.onerror = () => { if (!open) { clearTimeout(t); ko(new Error('red')); } };
    ws.onclose = () => { if (open) cae(v); else { clearTimeout(t); ko(new Error('red')); } };
  });
}
/** Los caminos del saludo: { n (su nombre), tipo, u }. */
export const CAMINOS = [['propio', PROPIO], ['peer', PEER], ['mqtt', MQTT], ['ntfy', NTFY]].flatMap(([tipo, L]) => L.map(u => ({ tipo, u, n: nombre(u) })));
