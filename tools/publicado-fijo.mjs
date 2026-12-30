// QUÉ SALE PUBLICADO (sin navegador). 30 dic 2026: en la web seguían dos páginas de prueba del 9 de diciembre (public/pruebas), que no enlazaba nadie. En una, un trozo
// de vídeo de un pelotari de verdad con la ropa de sus patrocinadores; en el juego no sale nadie real ni ninguna marca. Todo lo que hay en public/ se publica tal cual,
// lo enlace alguien o no. Vigila:
//  A1 · en public/ solo está lo de la lista, y cada carpeta la usa de verdad el archivo que se dice
//  A2 · ninguna página de public/ nombra a un pelotari en activo
//  A3 · de cada pelotari, un solo modelo publicado, y la web cabe en el sitio (1.000 MB)
// Una prueba o un vídeo para enseñar no va en public/: va en la carpeta de trabajo.
// Uso: node tools/publicado-fijo.mjs        Acaba con «publicado: todo correcto» o con las líneas «FALLO …».
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'); let mal = 0; const fallo = (t) => { mal++; console.log('FALLO ' + t); };
const lee = (f) => readFileSync(join(R, f), 'utf8');
// (carpeta: [quién la usa, cómo la nombra]; null, la usa el servidor o el propio navegador)
const CARPETAS = { anatomia: ['src/ui/anatomia.js', 'anatomia/'], api: ['src/util/informe.js', 'api/'], apuntador: null, ar: ['src/ui/camaraAR.js', 'ar/'], capturas: ['public/manifest.webmanifest', 'capturas/'],
  mando: ['src/web/pilotaAjustes.js', 'mando/'], pilota: ['src/web/pilotaAjustes.js', 'pilota/'], splash: ['src/web/splash.js', 'splash/'], videos: ['src/ui/videos.js', 'videos/'] };
const SUELTOS = /^(\.vercelignore|vercel\.json|mudanza\.html|enlace\.jpg|girar\.webp|icon-[\w-]+\.png|manifest(-pilota)?\.webmanifest)$/;
for (const e of readdirSync(join(R, 'public'), { withFileTypes: true })) {
  if (!e.isDirectory()) { if (!SUELTOS.test(e.name)) fallo(`public/${e.name}: se publica y no está en la lista`); continue; }
  if (!(e.name in CARPETAS)) { fallo(`public/${e.name}/: se publica y no está en la lista`); continue; }
  const u = CARPETAS[e.name]; if (u && !(existsSync(join(R, u[0])) && lee(u[0]).includes(u[1]))) fallo(`public/${e.name}/: ya no la usa ${u[0]}; si no la usa nadie, fuera`);
}
const DE_VERDAD = /\b(laso|altuna|rekalde|elordi|ezkurdia|zabala|artola|irujo|olaizola|urrutikoetxea|bengoetxea|albisu|imaz|mariezkurrena|zubizarreta)\b/i;
for (const f of readdirSync(join(R, 'public'), { recursive: true }).map(f => 'public/' + String(f).replace(/\\/g, '/')).filter(f => /\.(html|json|webmanifest)$/.test(f))) {
  const m = lee(f).match(DE_VERDAD); if (m) fallo(`${f}: nombra a «${m[0]}», un pelotari de verdad`); }
// (los modelos: de cada pelotari de Herri Pilota, un solo archivo por camiseta. El 30 dic 2026 salían también su versión ligera y cuatro pelotaris de noviembre: 97 MB que no cargaba nadie.
// Y el sitio donde está publicado el juego admite 1.000 MB)
const DOCS = join(R, 'docs'); if (existsSync(join(DOCS, 'assets'))) {
  const N = {}; for (const f of readdirSync(join(DOCS, 'assets'))) { const m = /^(pelotari_nuev[oa]\w*?)-[\w-]{8}\.glb$/.exec(f); if (m) N[m[1]] = (N[m[1]] || 0) + 1; }
  const de = lee('src/actors/glbChar.js').match(/NUEVOS_COMO_RIZOS = \[([^\]]*)\]/)[1].match(/chic[ao]\d+/g), VAN = new Set(['pelotari_nuevo', ...de.map(k => 'pelotari_nuevo_' + k)].flatMap(k => [k, k + '_rojo']));
  for (const [k, n] of Object.entries(N)) if (n > 1) fallo(`${k}: ${n} archivos publicados y el juego carga uno`); else if (!VAN.has(k)) fallo(`${k}: se publica y no juega con él nadie`);
  for (const k of VAN) if (!N[k]) fallo(`${k}: no está publicado`);
  let b = 0; for (const f of readdirSync(DOCS, { recursive: true, withFileTypes: true })) if (f.isFile()) b += statSync(join(f.parentPath, f.name)).size;
  if (b > 1000e6) fallo(`la web pesa ${Math.round(b / 1e6)} MB; caben 1.000`); else console.log(`la web pesa ${Math.round(b / 1e6)} MB de 1.000`);
}
console.log(mal ? `publicado: FALLOS: ${mal}` : 'publicado: todo correcto'); process.exit(mal ? 1 : 0);
