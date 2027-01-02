// CUÁNTO DURA EL PARTIDO ALIGERADO (2 ene 2027; el autor: «Hay que hacer todo lo posible para que el juego no se pare tantas veces»). Cuando el
// iPhone cierra la página en un partido, los siguientes van aligerados (util/diag.js). Un corte suelto, 3 días —21 dic 2026; el autor, con el
// aligerado para siempre: «me parece poco público»—; si se vuelve a cortar antes de dos semanas, 30 días: ese dispositivo no puede con el
// partido normal. Sin navegador: el archivo de verdad, con un almacén y un reloj de mentira.
//   D1 sin marca, normal · D2 un corte: aligerado 3 días y ni uno más · D3 la marca antigua (solo la hora) vale igual
//   D4 dos apuntes seguidos (la imagen perdida y el cierre) cuentan una vez · D5 otro corte a los 5 días: 30 días y ni uno más
//   D6 otro corte a las tres semanas del anterior: vuelve a contar desde uno
// Acaba con «mal []». Uso: node tools/ligero-dura.mjs
const almacen = new Map(); globalThis.localStorage = { getItem: (k) => almacen.has(k) ? almacen.get(k) : null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: (k) => almacen.delete(k) };
globalThis.window = { __PILOTA__: true, localStorage: globalThis.localStorage };
let ahora = Date.UTC(2027, 0, 2, 20); const real = Date.now; Date.now = () => ahora;
const { pelotaLigera, marcaPelotaLigera, apuntaPerdida } = await import('../src/util/diag.js');
const DIA = 864e5, K = 'herripilota-pelota-ligera3', mal = [], mira = (n, ok, d) => { if (!ok) mal.push(`${n}: ${d}`); };
mira('D1', !pelotaLigera(), 'sin ningún corte, el partido sale aligerado');
marcaPelotaLigera(); mira('D2', pelotaLigera(), 'tras un corte, el partido no va aligerado');
ahora += 2.9 * DIA; mira('D2', pelotaLigera(), 'a los 2,9 días de un corte ya no va aligerado');
ahora += 0.2 * DIA; mira('D2', !pelotaLigera(), 'a los 3,1 días de un corte suelto sigue aligerado');
almacen.set(K, String(ahora - DIA)); mira('D3', pelotaLigera(), 'la marca antigua (solo la hora) no vale'); almacen.set(K, String(ahora - 4 * DIA)); mira('D3', !pelotaLigera(), 'la marca antigua no caduca a los 3 días');
almacen.clear(); apuntaPerdida('lesaka · pelota · entrada'); ahora += 40e3; marcaPelotaLigera(); mira('D4', almacen.get(K)?.endsWith('|1'), `la imagen perdida y el cierre de después cuentan como ${almacen.get(K)}`);
ahora += 5 * DIA; mira('D4', !pelotaLigera(), 'un solo corte, a los 5 días, sigue aligerado');
marcaPelotaLigera(); mira('D5', almacen.get(K)?.endsWith('|2'), `el segundo corte se apunta como ${almacen.get(K)}`);
ahora += 29 * DIA; mira('D5', pelotaLigera(), 'tras dos cortes, a los 29 días ya no va aligerado'); ahora += 2 * DIA; mira('D5', !pelotaLigera(), 'tras dos cortes, a los 31 días sigue aligerado');
marcaPelotaLigera(); mira('D6', almacen.get(K)?.endsWith('|1'), `un corte un mes después del anterior se apunta como ${almacen.get(K)}`);
Date.now = real; console.log('mal', JSON.stringify(mal)); process.exit(mal.length ? 1 : 0);
