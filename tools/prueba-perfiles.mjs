// VARIOS PERFILES EN EL MISMO DISPOSITIVO (27 dic 2026; el autor: «me gustaría lo primero que se puedan crear varios perfiles»). Con la web compilada en el 5190, en el
// ordenador (1280 × 720, con ratón) y en el móvil tumbado (844 × 390, con el dedo), hace de principio a fin lo que hará una casa con dos jugadores:
//  F1 · con un solo perfil, la portada no enseña «quién juega»; en Ajustes › Perfiles sale ese perfil, con su nombre, la figura de su pelotari y «Jugando»;
//  F2 · «Nuevo perfil» sin nombre no crea nada y lo dice; con nombre, crea el perfil, recarga y pasa a jugar él: la portada enseña su nombre;
//  F3 · lo del perfil nuevo se guarda aparte —con su número delante— y lo del primero sigue como estaba (su nombre, sus partidos); lo que es del dispositivo
//       —el alto contraste— se guarda sin número, para todos;
//  F4 · «Cambiar nombre» cambia el del que juega, y la portada se pone al día;
//  F5 · desde la portada se vuelve al primero: recarga y juega él, con lo suyo;
//  F6 · «Borrar» pregunta antes; al decir que sí, se va el perfil con todo lo suyo y no queda ni una clave con su número; el último no se puede borrar;
//  F7 · la pantalla cabe: nada se sale de lado, cada botón mide 44 px o más de alto y ningún nombre queda cortado por arriba o por abajo.
// Acaba con «mal []» y «errores []».   URL=http://127.0.0.1:5195 (el juego sin compilar) · FOTOS=carpeta (guarda una captura de la pantalla en cada tamaño)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const URL = process.env.URL || 'http://127.0.0.1:5190', FOTOS = process.env.FOTOS || '', mal = [], errores = [], t0 = Date.now(); if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const M = 'herripilota-';
for (const [nom, vw, vh, dedo] of [['ordenador', 1280, 720, false], ['móvil', 844, 390, true]]) {
  const falla = (t) => mal.push(`${nom}: ${t}`);
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: dedo, isMobile: dedo });
  const p = await ctx.newPage(); p.on('pageerror', e => errores.push(`${nom}: ${e.message.slice(0, 160)}`));
  // (el primer perfil, ya con su partida; solo la primera vez: las recargas no lo vuelven a sembrar)
  await p.addInitScript(() => { if (sessionStorage.getItem('pf-sembrado')) return; sessionStorage.setItem('pf-sembrado', '1');
    localStorage.setItem('herripilota-lang', 'es'); localStorage.setItem('herripilota-mando-noofrecer', '1'); localStorage.setItem('herripilota-pelota-repe', '1');
    localStorage.setItem('herripilota-perfil-v1', JSON.stringify({ v: 1, name: 'Ane', avatar: 'pelotari', seen: { heroBenat: true, dog: true }, settings: { quality: 'low' }, pelotari: { xp: 900, partidos: 3, ganados: 2 } })); });
  const portada = async () => { await p.waitForSelector('.hp-jugar', { timeout: 300000 }); await p.waitForFunction(() => !document.querySelector('#hp-inicio.hp-carga') && !!document.querySelector('.hp-aj'), null, { timeout: 300000 }); await p.waitForTimeout(1900); };
  const toca = async (sel) => { const h = await p.waitForSelector(sel, { timeout: 20000, state: 'visible' }); await h.scrollIntoViewIfNeeded(); if (dedo) await h.tap(); else await h.click(); };
  const guardado = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('herripilota-')) o[k] = localStorage.getItem(k); } return o; });
  const quien = () => p.evaluate(() => document.querySelector('.hp-quien b')?.textContent || null);
  const perfilesDesdeAjustes = async () => { await toca('.hp-aj'); await toca('.aj-hp [data-aj=perfiles]'); await p.waitForSelector('.pfh .pfh-lista li', { timeout: 20000 }); await p.waitForTimeout(500); };
  const filas = () => p.evaluate(() => [...document.querySelectorAll('.pfh .pfh-lista li')].map(li => ({ id: +li.dataset.id, n: li.querySelector('.pfh-q b')?.textContent || '', aqui: !!li.querySelector('.pfh-aqui'), meta: li.querySelector('small')?.textContent || '', fig: !!li.querySelector('.pfh-fig img')?.naturalWidth })));
  const cabe = async (donde) => { const r = await p.evaluate(() => { const W = innerWidth, H = innerHeight, m = [], raiz = document.querySelector('.pfh');
      if (document.documentElement.scrollWidth > W + 1) m.push(`la página se sale de lado (${document.documentElement.scrollWidth} de ${W})`);
      for (const e of raiz.querySelectorAll('.pfh-bt, .pfh-in')) { const c = e.getBoundingClientRect(); if (c.height < 43.5) m.push(`«${(e.textContent || e.placeholder || '').trim().slice(0, 18)}» mide ${c.height.toFixed(0)} px de alto`); if (c.left < -0.5 || c.right > W + 0.5) m.push(`«${(e.textContent || '').trim().slice(0, 18)}» se sale de lado`); }
      for (const e of raiz.querySelectorAll('.pfh-q b')) { const c = e.getBoundingClientRect(), f = e.closest('li').getBoundingClientRect(); if (getComputedStyle(e).overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 2) m.push(`el nombre «${e.textContent}» queda cortado de alto`); if (c.top < f.top - 0.5 || c.bottom > f.bottom + 0.5 || c.right > W + 0.5) m.push(`el nombre «${e.textContent}» se sale de su fila`); }
      const cab = raiz.querySelector('.pt-cab, header, .pt-atras')?.getBoundingClientRect(); if (cab && (cab.top < -1 || cab.bottom > H)) m.push('la cabecera no se ve entera');
      { const f = raiz.closest('.lg-root'); if (f) { f.scrollTop = 300; if (f.scrollTop > 0) m.push(`la pantalla entera se desplaza ${f.scrollTop} px al enfocar algo, y se lleva la cabecera`); f.scrollTop = 0; } }
      return m; }); for (const t of r) falla(`F7 (${donde}): ${t}`); };
  await p.goto(URL + '/?app=pilota', { timeout: 300000 }); await portada();
  // F1
  if (await quien() !== null) falla('F1: con un solo perfil la portada ya enseña «quién juega»');
  await perfilesDesdeAjustes();
  { const F = await filas(); if (F.length !== 1 || F[0].n !== 'Ane' || !F[0].aqui) falla(`F1: se esperaba solo a Ane, jugando, y sale ${JSON.stringify(F)}`); if (!/3/.test(F[0]?.meta || '')) falla(`F1: no salen sus 3 partidos (${F[0]?.meta})`); if (F.some(x => !x.fig)) falla(`F1: el perfil no enseña la figura de su pelotari`); }
  // F2: sin nombre, nada
  await toca('.pfh [data-pf=crea]'); await toca('.pfh [data-pf=crea-si]'); await p.waitForTimeout(300);
  { const G = await guardado(), av = await p.evaluate(() => document.querySelector('.pfh-aviso')?.textContent || ''); if (G[M + 'perfiles'] || Object.keys(G).some(k => /^herripilota-p\d+-/.test(k))) falla('F2: sin nombre ha creado un perfil'); if (!av) falla('F2: sin nombre no avisa de que hace falta'); }
  await cabe('creando un perfil');
  await p.fill('#pfhNuevo', 'Jon'); if (FOTOS) await p.screenshot({ path: `${FOTOS}/perfiles-${nom}-nuevo.png` });
  await Promise.all([p.waitForNavigation({ timeout: 300000 }), toca('.pfh [data-pf=crea-si]')]); await portada();
  if (await quien() !== 'Jon') falla(`F2: tras crear a Jon, la portada enseña «${await quien()}»`);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/perfiles-${nom}-portada.png` });
  { const r = await p.evaluate(() => { const q = document.querySelector('.hp-quien').getBoundingClientRect(), a = document.querySelector('.hp-aj').getBoundingClientRect(); const t = document.querySelector('.hp-quien b'); return { alto: q.height, pisa: q.right > a.left + 0.5, fuera: q.left < 0 || a.right > innerWidth || q.top < 0, nombre: t.scrollWidth > t.clientWidth + 1 }; }); if (r.alto < 43.5 || r.pisa || r.fuera || r.nombre) falla(`F7: arriba a la derecha, en la portada, quién juega y los ajustes: ${JSON.stringify(r)}`); }
  // F3: lo suyo, aparte
  { const G = await guardado(); let L = null, A = {}, J = {}; try { L = JSON.parse(G[M + 'perfiles']); A = JSON.parse(G[M + 'perfil-v1']); J = JSON.parse(G[M + 'p2-perfil-v1']); } catch (e) { /* se dice abajo */ }
    if (!L || L.activo !== 2 || L.lista?.length !== 2) falla(`F3: la lista de perfiles no apunta a Jon: ${G[M + 'perfiles']}`);
    if (A.name !== 'Ane' || A.pelotari?.partidos !== 3) falla(`F3: lo de Ane ha cambiado: ${JSON.stringify(A).slice(0, 120)}`);
    if (J.name !== 'Jon') falla(`F3: el perfil de Jon no lleva su nombre: ${G[M + 'p2-perfil-v1']}`); }
  await toca('.hp-aj'); await toca('.aj-hp [data-ajp=juego]'); await toca('.aj-hp #ajRepe'); await toca('.aj-hp [data-ajp=imagen]'); await toca('.aj-hp #ajCo'); await p.waitForTimeout(300);
  { const G = await guardado(); if (G[M + 'p2-pelota-repe'] !== '0') falla(`F3: las repeticiones de Jon no se han guardado con su número (${G[M + 'p2-pelota-repe']})`); if (G[M + 'pelota-repe'] !== '1') falla('F3: al cambiar las repeticiones de Jon han cambiado las de Ane');
    if (!G[M + 'accesible'] || G[M + 'p2-accesible']) falla('F3: el alto contraste, que es del aparato, se ha guardado solo para Jon'); }
  await toca('.aj-hp #ajCo'); await toca('.aj-hp [data-aj=perfiles]'); await p.waitForSelector('.pfh .pfh-lista li'); await p.waitForTimeout(500);
  { const F = await filas(); if (F.length !== 2 || !F.find(x => x.n === 'Jon')?.aqui || F.find(x => x.n === 'Ane')?.aqui) falla(`F3: en la lista no juega Jon: ${JSON.stringify(F)}`); if (F.some(x => !x.fig)) falla(`F3: algún perfil no enseña la figura de su pelotari: ${JSON.stringify(F)}`); }
  await cabe('con dos perfiles'); if (FOTOS) await p.screenshot({ path: `${FOTOS}/perfiles-${nom}.png` });
  // F4: cambiar el nombre del que juega
  await toca('.pfh [data-pf=nombre]'); await p.fill('#pfhNom', 'Jontxu'); await cabe('cambiando el nombre'); await toca('.pfh [data-pf=nombre-si]'); await p.waitForTimeout(300);
  { const G = await guardado(); let J = {}; try { J = JSON.parse(G[M + 'p2-perfil-v1']); } catch (e) { /* abajo */ } if (J.name !== 'Jontxu') falla(`F4: el nombre nuevo no se ha guardado (${J.name})`); if (await quien() !== 'Jontxu') falla(`F4: la portada sigue enseñando «${await quien()}»`); }
  // F6 (a medias): borrar pregunta antes, y «No» no borra
  await toca('.pfh li[data-id="1"] [data-pf=borra]'); await cabe('preguntando si borra');
  if (!(await p.evaluate(() => !!document.querySelector('.pfh .pfh-preg')))) falla('F6: «Borrar» no pregunta antes');
  await toca('.pfh [data-pf=borra-no]'); { const G = await guardado(); if (!G[M + 'perfil-v1']) falla('F6: al decir que no, ha borrado a Ane'); }
  // F5: volver al primero
  await Promise.all([p.waitForNavigation({ timeout: 300000 }), toca('.pfh li[data-id="1"] [data-pf=juega]')]); await portada();
  if (await quien() !== 'Ane') falla(`F5: al volver a Ane, la portada enseña «${await quien()}»`);
  { const G = await guardado(); let L = null; try { L = JSON.parse(G[M + 'perfiles']); } catch (e) { /* abajo */ } if (L?.activo !== 1) falla('F5: la lista no apunta a Ane'); }
  // F6: borrar al otro, con todo lo suyo
  await toca('.hp-quien'); await p.waitForSelector('.pfh .pfh-lista li'); await p.waitForTimeout(500);
  await toca('.pfh li[data-id="2"] [data-pf=borra]'); await toca('.pfh [data-pf=borra-si]'); await p.waitForTimeout(400);
  { const G = await guardado(), F = await filas(), restos = Object.keys(G).filter(k => /^herripilota-p2-/.test(k));
    if (restos.length) falla(`F6: quedan claves del perfil borrado: ${restos.join(', ')}`); if (F.length !== 1 || F[0].n !== 'Ane') falla(`F6: tras borrar, la lista es ${JSON.stringify(F)}`);
    if (await p.evaluate(() => !!document.querySelector('.pfh [data-pf=borra]'))) falla('F6: al único perfil que queda se le ofrece borrarlo');
    if (!G[M + 'perfil-v1']) falla('F6: al borrar a Jon se ha ido lo de Ane'); if (await quien() !== null) falla('F6: con un solo perfil la portada sigue enseñando «quién juega»'); }
  await ctx.close();
}
await b.close();
console.log('mal', JSON.stringify(mal, null, 1)); console.log('errores', JSON.stringify(errores, null, 1)); console.log('tiempo', Math.round((Date.now() - t0) / 1000), 's');
process.exit(mal.length || errores.length ? 1 : 0);
