// LAS LLAVES DEL MANDO Y DEL PARTIDO CON UN AMIGO (29 dic 2026; el autor: «me gustaría mejorar la seguridad con el tema del mando móvil. Quiero que sea la máxima seguridad
// posible»). Todo lo que se cierra y se abre está aquí, con lo que trae el navegador (Web Crypto) y sin inventar nada:
//  · Una SALA es donde se encuentran dos dispositivos, en los servidores que los presentan. Sale de un secreto: 128 bits al azar los del QR y los de cada móvil conocido, o un
//    código para escribir a mano. De él salen su nombre (una huella: el servidor no ve el secreto), la llave de los saludos y una semilla.
//  · Cada CONEXIÓN estrena llaves: cada lado hace un par nuevo (ECDH P-256) y de los dos, más la semilla, sale una llave para cada sentido (AES-GCM de 256 bits). Se tiran al
//    acabar: ni con el secreto se puede abrir después lo que se grabó. Cada mensaje lleva su número y uno repetido no entra.
//  · Quien escribe el código a mano pasa por EL NÚMERO DE SEIS CIFRAS, el mismo en las dos pantallas, como al unir unos auriculares: numero.js.
// La página del mando usa este mismo archivo (vite.config.js, mandoMovil).
const TE = new TextEncoder(), TD = new TextDecoder(), SAL = TE.encode('herri-mando-2'), SC = () => crypto.subtle;
const junta = (...L) => { const o = new Uint8Array(L.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of L) { o.set(b, i); i += b.length; } return o; };
const resumen = async (que, ...L) => new Uint8Array(await SC().digest('SHA-256', junta(TE.encode(que + '\0'), ...L)));

export const azar = (n) => crypto.getRandomValues(new Uint8Array(n));
/** Bytes en letras que valen en una dirección, y al revés */
export const a64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const de64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
/** Un secreto nuevo: 128 bits al azar */
export const nuevoSecreto = () => a64(azar(16));
export const SECRETO = /^[A-Za-z0-9_-]{22}$/;
/** Un código para escribir a mano (sin 0/O ni 1/I/L, que se confunden) */
export const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const nuevoCodigo = (n) => [...crypto.getRandomValues(new Uint32Array(n))].map(x => LETRAS[x % LETRAS.length]).join('');
/** n letras pequeñas y números al azar: nombres que no dicen nada */
export const letras = (n) => [...crypto.getRandomValues(new Uint32Array(n))].map(x => (x % 36).toString(36)).join('');

// ---------- las salas
const saca = async (de, que, n = 32, sal = SAL) => new Uint8Array(await SC().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info: TE.encode(que) }, await SC().importKey('raw', de, 'HKDF', false, ['deriveBits']), n * 8));
const llaveDe = (b) => SC().importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt']);
const huella = async (b) => [...await saca(b, 'sala', 12)].map(x => x.toString(16).padStart(2, '0')).join('');
const paso = async (b, quien = null) => ({ quien, llave: await llaveDe(await saca(b, 'saludo')), semilla: await saca(b, 'semilla') });
/** La sala de un secreto (el del QR): { hue: su nombre en los servidores, pasos: las llaves que abren } */
export async function salaDeSecreto(s) { const b = de64(s); return { hue: await huella(b), pasos: [await paso(b)] }; }
/** La de un código escrito a mano: PBKDF2, lento a propósito */
export async function salaDeCodigo(code, vueltas = 100000) {
  const b = new Uint8Array(await SC().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: SAL, iterations: vueltas }, await SC().importKey('raw', TE.encode(code), 'PBKDF2', false, ['deriveBits']), 256));
  return { hue: await huella(b), pasos: [await paso(b)] };
}
/** La de los móviles conocidos: una para todos los de este ordenador (casa) y, dentro, cada móvil con su propia llave. moviles: [{ id, clave }] */
export async function salaDeCasa(casa, moviles) { return { hue: await huella(de64(casa)), pasos: await Promise.all(moviles.map(pasoDe)) }; }
/** El paso de un móvil conocido, para añadirlo a una sala ya abierta */
export const pasoDe = (m) => paso(de64(m.clave), m);

// ---------- los saludos: con la llave de la sala
export async function cierra(llave, obj) { const iv = azar(12); return junta(iv, new Uint8Array(await SC().encrypt({ name: 'AES-GCM', iv }, llave, TE.encode(JSON.stringify(obj))))); }
export async function abre(llave, b) { return JSON.parse(TD.decode(await SC().decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, llave, b.subarray(12)))); }

// ---------- las llaves de una conexión
/** Un par recién hecho: { priv, pub } */
export async function parNuevo() { const k = await SC().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']); return { priv: k.privateKey, pub: a64(new Uint8Array(await SC().exportKey('raw', k.publicKey))) }; }
const comun = async (priv, pub) => new Uint8Array(await SC().deriveBits({ name: 'ECDH', public: await SC().importKey('raw', de64(pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, priv, 256));
const VENTANA = 1024;   // (lo que llega desordenado, hasta tantos mensajes atrás; lo de antes, fuera)
/** El canal cerrado de una conexión: cierra(obj) → bytes y abre(bytes) → obj, o null si es repetido o de otro. llama: true, el que ha llamado. id: su nombre, el mismo en los dos lados */
export async function canal(par, suya, semilla, llama) {
  const [a, b] = llama ? [par.pub, suya] : [suya, par.pub], sal = await resumen('conexion', de64(a), de64(b), semilla), z = junta(await comun(par.priv, suya), semilla);
  const [ida, vuelta] = await Promise.all(['ida', 'vuelta'].map(async q => llaveDe(await saca(z, q, 32, sal)))), sale = llama ? ida : vuelta, entra = llama ? vuelta : ida;
  const iv = (n) => { const v = new Uint8Array(12); new DataView(v.buffer).setUint32(8, n); return v; }, vistos = new Set(); let mio = 0, alto = 0;
  const viejo = (n) => n <= alto - VENTANA || vistos.has(n);
  return {
    id: (await saca(z, 'nombre', 8, sal)),
    async cierra(obj) { const n = ++mio, cab = new Uint8Array(4); new DataView(cab.buffer).setUint32(0, n); return junta(cab, new Uint8Array(await SC().encrypt({ name: 'AES-GCM', iv: iv(n) }, sale, TE.encode(JSON.stringify(obj))))); },
    async abre(bytes) {
      if (bytes.length < 21) return null; const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0); if (viejo(n)) return null;
      let t; try { t = await SC().decrypt({ name: 'AES-GCM', iv: iv(n) }, entra, bytes.subarray(4)); } catch (e) { return null; }
      if (viejo(n)) return null;   // (el mismo, por dos caminos a la vez)
      vistos.add(n); if (n > alto) { alto = n; if (vistos.size > VENTANA * 2) for (const v of vistos) if (v <= alto - VENTANA) vistos.delete(v); }
      return JSON.parse(TD.decode(t));
    },
  };
}

// ---------- el número de seis cifras (numero.js)
/** Lo que el ordenador promete antes de ver nada del móvil: así nadie en medio puede buscar un número que coincida */
export const promesa = async (a, b, nb) => a64(await resumen('promesa', de64(a), de64(b), de64(nb)));
/** El número que sale en las dos pantallas, «482 913» */
export const seisCifras = async (a, b, na, nb) => { const n = String(new DataView((await resumen('numero', de64(a), de64(b), de64(na), de64(nb))).buffer).getUint32(0) % 1000000).padStart(6, '0'); return n.slice(0, 3) + ' ' + n.slice(3); };
/** Y la llave con que se le da el secreto al móvil aceptado */
export const llaveDelNumero = async (priv, suya, a, b, na, nb) => llaveDe(await saca(await comun(priv, suya), 'emparejar', 32, await resumen('emparejar', de64(a), de64(b), de64(na), de64(nb))));
