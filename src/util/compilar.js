// Compilar los sombreadores de algo antes de enseñarlo, en paralelo si el navegador puede: lo mismo que
// renderer.compileAsync de three.js, pero sin romperse si mientras tanto se libera un material (un traje que se cambia,
// una escena que se cierra). three.js daba por hecho que cada material seguía teniendo su programa y, si no, saltaba un
// error («Cannot read properties of undefined (reading 'isReady')») y su espera ya no terminaba. Aquí, un material sin
// programa se da por listo.
export function compilarAsync(R, obj, cam, destino = null) {
  let mats; try { mats = R.compile(obj, cam, destino); } catch (e) { return Promise.resolve(obj); }
  const P = R.properties, paralelo = R.extensions?.get?.('KHR_parallel_shader_compile') != null, todos = [...mats];
  // (y luego su primer uso, uno por vuelta: el navegador enlaza el programa cuando se le pregunta por él, en el primer
  // dibujo, y sin la compilación en paralelo eso paraba la imagen allí; en el mapa, 1,8 s con la isla a medio subir, el
  // 17 de noviembre de 2026. Así se paga aquí, a trozos, y no al enseñarlo)
  // (de todos sus programas, no solo del último: un material transparente de dos caras se pinta en dos pasadas, primero por
  // dentro y luego por fuera, y tiene un programa para cada una; el de dentro se quedaba sin estrenar y se enlazaba al
  // pintarse por primera vez. En el mapa, 0,2 a 0,4 s de imagen parada justo al empezar el vuelo de dron de la isla, en el
  // vídeo del iPhone del 20 de noviembre de 2026)
  // (Y SEGUIDOS MIENTRAS NO CUESTEN —2 ene 2027; el autor, en «Tu frontón»: «tarda mucho en cargar… lo he probado en el Mac y aun así va lento»—. Se daba una vuelta por material aunque su
  // programa ya estuviera estrenado, y el navegador no da menos de 4 ms entre vuelta y vuelta: con los 150 a 250 materiales de un frontón, de 0,6 a 1 s con la imagen parada y sin hacer
  // nada, en cada montaje y en cualquier máquina. Ahora solo se cede la vuelta cuando estrenar alguno ha costado. tools/prueba-mifronton.mjs, N11)
  const usa = (res) => { const t0 = performance.now();
    while (todos.length) { const m = todos.pop();
      try { const pp = P.get(m); for (const pr of pp.programs?.values?.() || [pp.currentProgram]) pr?.getUniforms?.(); } catch (e) { }
      if (performance.now() - t0 > 6) { setTimeout(() => usa(res), 0); return; } }
    res(obj); };
  return new Promise((res) => {
    const mira = () => {
      for (const m of mats) { const pr = P.get(m).currentProgram; if (!pr || pr.isReady()) mats.delete(m); }
      if (!mats.size) usa(res); else setTimeout(mira, 10);
    };
    if (paralelo) mira(); else setTimeout(mira, 10);
  });
}
