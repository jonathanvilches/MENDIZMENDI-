// Service worker de HERRIZHERRI (versión web): guarda lo que se descarga para que la segunda vez cargue al momento y se
// pueda jugar sin conexión. Los archivos de assets/ llevan su huella en el nombre (no cambian nunca): se sirven de la
// caché. La página y el manifiesto se piden primero a la red (para recibir la versión nueva) y, sin red, de la caché.
// Dos cachés:
//  · la de la página, con el nombre de la versión (lo pone vite.config.js): al llegar una versión nueva se cambia entera
//  · la de los archivos con huella, común a todas las versiones: al actualizar solo se descarga lo que ha cambiado
//    (modelos, texturas y sonidos que no se tocan siguen guardados) y se quitan los que esta versión ya no usa
const CACHE = 'herrizherri-__VERSION__';
const ASSETS = 'herrizherri-assets';
// (las cachés de cuando el juego tenía otro nombre, por partes para no escribirlo: lo descargado pasa a la de ahora)
const VIEJO = ['mend', 'imendiz-'].join('');
const KEEP = new Set(__FILES__);   // los archivos de assets/ de esta versión (lo pone vite.config.js)
const name = (url) => new URL(url).pathname.split('/').pop();
// al instalarse guarda la página y lo imprescindible para arrancar (código, estilos y fuentes; unos 2,5 MB): así el
// juego abre sin conexión desde la primera visita. Modelos, texturas y sonidos se guardan según se usan.
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    // (cada una por su cuenta: con addAll, si faltaba una no se guardaba ninguna; pilota.html, Herri Pilota)
    await caches.open(CACHE).then(c => Promise.all(['./', './manifest.webmanifest', './herriz-herri/', './herriz-herri/manifest.webmanifest', './herri-pilota/', './herri-pilota/manifest.webmanifest'].map(u => c.add(u).catch(() => {})))).catch(() => {});
    const a = await caches.open(ASSETS);
    // (si ya está en la caché de una versión anterior, se copia en vez de volver a descargarlo)
    // (DE SEIS EN SEIS, NO TODO A LA VEZ —23 dic 2026; el autor, con el juego recién añadido a la pantalla de inicio del iPhone: «al cargar… va
    // súper lento todo»—: son casi 2.000 archivos de código —12 MB—, y se pedían todos de golpe justo mientras el juego baja sus modelos y sus
    // imágenes para arrancar; con la caché vacía —una instalación nueva— competían con él por la conexión. Ahora, como mucho seis a la vez)
    const cola = [...KEEP].filter(f => /\.(js|css|woff2)$/.test(f)); let i = 0;
    const uno = async () => { while (i < cola.length) { const u = new URL('./assets/' + cola[i++], self.location).href;
      try { if (await a.match(u)) continue; const hit = await caches.match(u); if (hit) await a.put(u, hit); else await a.add(u); } catch (er) { /* la siguiente */ } } };
    await Promise.all(Array.from({ length: 6 }, uno));
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = await caches.open(ASSETS);
    for (const k of await caches.keys()) {
      if (k === CACHE || k === ASSETS) continue;
      // cachés de versiones anteriores: lo que esta versión sigue usando pasa a la caché común antes de borrarlas
      if (k.startsWith('herrizherri-') || k.startsWith(VIEJO)) {
        const old = await caches.open(k);
        for (const r of await old.keys()) if (new URL(r.url).pathname.includes('/assets/') && KEEP.has(name(r.url)) && !(await keep.match(r))) { const res = await old.match(r); if (res) await keep.put(r, res); }
      }
      await caches.delete(k);
    }
    for (const r of await keep.keys()) if (!KEEP.has(name(r.url))) await keep.delete(r);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // (el mando del móvil, mando/, va siempre a la red: solo funciona con internet, y así nunca se guarda una copia vieja
  // ni, sin red, se abre el juego en su lugar)
  if (u.pathname.includes('/mando/')) return;
  // (los archivos para descargar, docs/descargas, tampoco: son de más de 40 MB y no se guardan en la caché del juego. Ni
  // lo que se pide por trozos, como las músicas de un <audio> en el iPhone: Safari solo las toca si le llega el trozo
  // pedido, y una copia entera guardada no le vale)
  if (u.pathname.includes('/descargas/') || r.headers.has('range')) return;
  if (u.pathname.includes('/assets/')) {
    // con huella: caché primero; lo que no esté se descarga y se guarda
    e.respondWith(caches.open(ASSETS).then(async c => (await c.match(r)) || fetch(r).then(res => { if (res.status === 200) c.put(r, res.clone()).catch(() => {}); return res; })));
    return;
  }
  // la página: red primero (versión nueva), y si no hay red, la guardada. Se pide sin la copia del navegador
  // (GitHub Pages deja guardar la página 10 minutos: la app instalada abría a veces la versión de antes)
  const net = r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html') ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r);
  e.respondWith(net.then(res => { if (res.status === 200) caches.open(CACHE).then(c => c.put(r, res.clone())).catch(() => {}); return res; })
    .catch(async () => (await caches.match(r)) || (await caches.match(/\/herri-pilota\//.test(u.pathname) || u.pathname.endsWith('pilota.html') ? './herri-pilota/' : /\/herriz-herri\//.test(u.pathname) ? './herriz-herri/' : './'))));   // (sin red, Herri Pilota abre la suya, en su carpeta)
});
