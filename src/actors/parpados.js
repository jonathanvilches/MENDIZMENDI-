// (DESDE EL 21 DIC 2026 EL JUEGO NO LOS PONE: el autor, «Quita los párpados»; ver parpadosLuego, abajo.)
// PÁRPADOS PROPIOS (14 dic 2026, el autor: «No admito errores»). Los párpados de parpadear que trae Meshy (Eyelid_Closed y
// Eyelid_Half) están mal puestos en muchos personajes: a Nekane le caen en la boca, a Koldo en el bigote, a Patxi no le tapan
// los ojos y a varios pelotaris les tapan medio ojo con un corte. Cada 2–5 s, al parpadear, se veía ese fallo en la cara.
// Aquí se hacen unos para cada personaje a partir de sus propios ojos: se buscan en su textura los blancos de los ojos (la
// pareja más simétrica por encima de la punta de la nariz), se mide el contorno de cada ojo hasta donde vuelve la piel, y el
// párpado es la propia malla de la cara en ese óvalo, copiada encima, con el color de la piel de su alrededor, la misma luz que
// la cara y la raya de las pestañas: cerrado, la raya abajo; entornado, a media altura y sin nada por debajo. Se calcula una
// vez por modelo (en reposo, en un rato libre) y cada personaje lleva sus dos mallas, con su esqueleto. Visto de cerca en los
// 32 de Meshy (pelotaris, jueces y botilleros) y en el partido.

export let motivo = '';



// (los de Meshy: Eyelid_Closed y Eyelid_Half; si hay un Eyelid_Open, son párpados hechos a mano para ese modelo y se dejan)
const deMeshy = (root) => { const L = []; let abierto = false; root.traverse(o => { if (/^Eyelid_(Closed|Half)$/.test(o.name)) L.push(o); if (o.name === 'Eyelid_Open') abierto = true; }); return abierto ? [] : L; };


// (FUERA DE LA MEMORIA los de Meshy: ya no se enseñan nunca y cada uno es una copia entera de la cara —de 30.000 a 45.000 puntos, dos
// mallas por párpado—; en el iPhone, unos 25 MB en el partido que solo ocupaban sitio. 17 dic 2026, el autor: «He empezado a jugar un
// partido y se me ha reiniciado el juego». Se quitan del modelo guardado —gltf.scene, para los personajes que vengan— y de este; el
// modelo recuerda que los tenía —userData.parpadosMeshy—, para seguir poniendo los propios)
const quitaMeshy = (root, L, ch = null) => { for (const o of L) { o.parent?.remove(o); o.traverse(m => { if (ch?.meshes?.[m.name] === m) delete ch.meshes[m.name]; }); } };
/** Para GlbChar: quita los párpados de Meshy. Devuelve si los tenía. Los propios ya no se ponen: SIN PÁRPADOS (21 dic 2026; el autor: «Quita
 *  los párpados»): nadie parpadea, y el partido se ahorra su cálculo —seis lienzos de 8 MB y la cara entera recorrida por cada modelo, en
 *  mitad del partido— y sus dos mallas por personaje. Lo de arriba (montaParpados) se queda para las herramientas de tools/pelo. */
export function parpadosLuego(gltf, ch) {
  const viejos = deMeshy(ch.root), ud = gltf.userData || (gltf.userData = {});
  if (!viejos.length && !ud.parpadosMeshy) return false;
  if (!ud.parpadosMeshy) { const enModelo = deMeshy(gltf.scene); if (enModelo.length) { quitaMeshy(gltf.scene, enModelo); ud.parpadosMeshy = true; } }
  quitaMeshy(ch.root, viejos, ch);
  ch.groups.lid = [];
  return true;
}
