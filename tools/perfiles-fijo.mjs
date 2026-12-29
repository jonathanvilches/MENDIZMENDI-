// CADA PERFIL, LO SUYO (sin navegador; 27 dic 2026, varios perfiles en el mismo aparato: src/util/clave.js). Con un almacén de mentira, vigila que:
//  1 · con un solo perfil —como hasta hoy— las claves son las de siempre: nadie pierde su partida ni hay nada que mudar;
//  2 · el segundo perfil guarda lo suyo con su número delante, y lo del aparato (la gráfica, el idioma, el alto contraste, el mando) sin número;
//  3 · crear un perfil lo apunta como el que juega y le pone su nombre; cambiar apunta al otro; borrar se lleva todas sus claves y ninguna de los demás
//      ni del aparato, y el último no se borra;
//  4 · llevar la partida a otro aparato (util/traspaso.js) lleva la del que juega, con los nombres de siempre, y al traerla cambia la suya y deja la de
//      los demás como estaba.
// Cada caso, en su propio proceso: clave.js mira quién juega al cargarse. Uso: node tools/perfiles-fijo.mjs   Acaba con «perfiles: todo correcto».
import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { dirname, resolve } from 'node:path';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), YO = fileURLToPath(import.meta.url);
const almacen = (ini) => { const m = new Map(Object.entries(ini)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, claves: () => [...m.keys()].sort() }; };
const M = 'herripilota-', perfil = (n, extra = {}) => JSON.stringify({ v: 1, name: n, ...extra });
if (process.argv[2]) {
  const caso = process.argv[2], mal = []; const ok = (c, t) => { if (!c) mal.push(t); };
  const base = { [M + 'perfil-v1']: perfil('Ane', { pelotari: { xp: 900, partidos: 3 } }), [M + 'torneo-v1']: '{"t":1}', [M + 'lang']: 'es', [M + 'accesible']: '{"contraste":true}', [M + 'gpu']: 'x', 'herrizherri-perfil-v1': perfil('Otro juego') };
  const dos = { ...base, [M + 'perfiles']: JSON.stringify({ v: 1, activo: 2, lista: [{ id: 1 }, { id: 2 }] }), [M + 'p2-perfil-v1']: perfil('Jon'), [M + 'p2-torneo-v1']: '{"t":2}', [M + 'p2-pelota-zurda']: '1' };
  const LS = almacen(caso === 'uno' ? base : dos);
  globalThis.window = { __PILOTA__: true, location: { search: '' }, localStorage: LS }; globalThis.localStorage = LS;
  globalThis.btoa ||= (s) => Buffer.from(s, 'binary').toString('base64'); globalThis.atob ||= (s) => Buffer.from(s, 'base64').toString('binary');
  const C = await import(pathToFileURL(resolve(R, 'src/util/clave.js')).href);
  if (caso === 'uno') {
    ok(C.PERFIL === 1, 'con un solo perfil no juega el 1');
    ok(C.clave('perfil-v1') === M + 'perfil-v1' && C.clave('torneo-v1') === M + 'torneo-v1' && C.clave('lang') === M + 'lang', 'con un solo perfil las claves no son las de siempre');
    const L = C.perfiles(); ok(L.length === 1 && L[0].nombre === 'Ane' && L[0].activo && L[0].partidos === 3, `la lista de un solo perfil: ${JSON.stringify(L)}`);
    ok(!C.borraPerfil(1) && LS.getItem(M + 'perfil-v1'), 'el único perfil se ha podido borrar');
    const id = C.creaPerfil('Miren'), Lp = JSON.parse(LS.getItem(M + 'perfiles') || 'null');
    ok(id === 2 && Lp?.activo === 2 && Lp.lista.length === 2 && JSON.parse(LS.getItem(M + 'p2-perfil-v1')).name === 'Miren', 'crear un perfil no lo apunta como el que juega, con su nombre');
    ok(JSON.parse(LS.getItem(M + 'perfil-v1')).name === 'Ane', 'al crear un perfil ha cambiado el primero');
    ok(C.cambiaPerfil(1) && JSON.parse(LS.getItem(M + 'perfiles')).activo === 1 && !C.cambiaPerfil(9), 'cambiar de perfil no apunta al otro (o deja apuntar a uno que no existe)');
    for (let i = 0; i < 8; i++) C.creaPerfil('P' + i); ok(C.perfiles().length === C.MAX_PERFILES, `se han creado ${C.perfiles().length} perfiles: el tope es ${C.MAX_PERFILES}`);
  } else {
    ok(C.PERFIL === 2, 'con el segundo apuntado no juega el 2');
    ok(C.clave('perfil-v1') === M + 'p2-perfil-v1' && C.clave('torneo-v1') === M + 'p2-torneo-v1' && C.clave('pelota-zurda') === M + 'p2-pelota-zurda', 'lo del segundo perfil no lleva su número');
    for (const k of ['lang', 'accesible', 'gpu', 'mando-v2', 'version', 'perfiles', 'sencillo', 'pelota-ligera3', 'volver']) ok(C.clave(k) === M + k, `«${k}», que es del aparato, lleva número de perfil`);
    ok(C.nombreDe(M + 'p2-torneo-v1') === 'torneo-v1' && C.nombreDe(M + 'torneo-v1') === null && C.nombreDe(M + 'lang') === 'lang' && C.nombreDe('herrizherri-perfil-v1') === null, 'nombreDe no separa lo del que juega de lo de los demás');
    if (caso === 'traspaso') {
      const T = await import(pathToFileURL(resolve(R, 'src/util/traspaso.js')).href), cod = T.codigoPartida(), P = T.leePartida(cod), claves = Object.fromEntries(P?.claves || []);
      ok(P?.nombre === 'Jon', `el código no lleva la partida del que juega (${P?.nombre})`);
      ok(claves['herrizherri-torneo-v1'] === '{"t":2}' && claves['herrizherri-pelota-zurda'] === '1', 'el código no lleva lo del que juega con sus nombres de siempre');
      ok(!Object.keys(claves).some(k => /-(p\d+-|perfiles$|gpu$)/.test(k)), `el código lleva claves de otros perfiles o del aparato: ${Object.keys(claves).join(', ')}`);
      // (y al traer otra partida: cambia la del que juega y deja la del primero)
      LS.setItem(M + 'p2-perfil-v1', perfil('Borrada')); LS.setItem(M + 'p2-liga-v1', '{"vieja":1}');
      ok(T.traePartida(cod), 'no se ha podido traer la partida');
      ok(JSON.parse(LS.getItem(M + 'p2-perfil-v1')).name === 'Jon' && LS.getItem(M + 'p2-liga-v1') === null, 'traer la partida no cambia la del que juega');
      ok(JSON.parse(LS.getItem(M + 'perfil-v1')).name === 'Ane' && LS.getItem(M + 'torneo-v1') === '{"t":1}' && LS.getItem(M + 'perfiles') && LS.getItem(M + 'lang') === 'es', 'traer la partida ha tocado la de otro perfil o lo del aparato');
    } else {
      const antes = LS.claves();
      ok(C.borraPerfil(2), 'no se ha podido borrar el segundo perfil');
      const ahora = LS.claves(), quedan = ahora.filter(k => k.startsWith(M + 'p2-')), perdidas = antes.filter(k => !k.startsWith(M + 'p2-') && !ahora.includes(k));
      ok(!quedan.length, `quedan claves del perfil borrado: ${quedan.join(', ')}`); ok(!perdidas.length, `al borrar se han ido claves que no eran suyas: ${perdidas.join(', ')}`);
      const Lp = JSON.parse(LS.getItem(M + 'perfiles')); ok(Lp.activo === 1 && Lp.lista.length === 1, 'tras borrar al que jugaba no pasa a jugar el primero');
      // (y borrar el primero —el de las claves sin número— no se lleva lo del aparato ni lo de otro)
      const LS2 = almacen(dos); globalThis.localStorage = LS2; globalThis.window.localStorage = LS2;
      ok(C.borraPerfil(1), 'no se ha podido borrar el primer perfil');
      ok(LS2.getItem(M + 'perfil-v1') === null && LS2.getItem(M + 'torneo-v1') === null, 'al borrar el primero queda lo suyo');
      ok(LS2.getItem(M + 'lang') === 'es' && LS2.getItem(M + 'accesible') && LS2.getItem(M + 'gpu') && LS2.getItem(M + 'p2-perfil-v1') && LS2.getItem('herrizherri-perfil-v1'), 'al borrar el primero se ha ido lo del aparato, lo de otro perfil o lo del otro juego');
    }
  }
  for (const t of mal) console.log('FALLO ' + caso + ': ' + t); process.exit(mal.length ? 1 : 0);
}
let fallos = 0;
for (const caso of ['uno', 'dos', 'traspaso']) { const r = spawnSync(process.execPath, [YO, caso], { encoding: 'utf8' }); if (r.status !== 0) { fallos++; console.log((r.stdout || '') + (r.stderr || '').split('\n').slice(0, 6).join('\n')); } }
console.log(fallos ? `perfiles: ${fallos} caso(s) con fallos` : 'perfiles: todo correcto'); process.exit(fallos ? 1 : 0);
