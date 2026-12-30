// QUÉ SALE PUBLICADO (sin navegador). 30 dic 2026: en la web seguían dos páginas de prueba del 9 de diciembre (public/pruebas), que no enlazaba nadie. En una, un trozo
// de vídeo de un pelotari de verdad con la ropa de sus patrocinadores; en el juego no sale nadie real ni ninguna marca. Todo lo que hay en public/ se publica tal cual,
// lo enlace alguien o no. Vigila:
//  A1 · en public/ solo está lo de la lista, y cada carpeta la usa de verdad el archivo que se dice
//  A2 · ninguna página de public/ nombra a un pelotari en activo
// Una prueba o un vídeo para enseñar no va en public/: va en la carpeta de trabajo.
// Uso: node tools/publicado-fijo.mjs        Acaba con «publicado: todo correcto» o con las líneas «FALLO …».
import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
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
console.log(mal ? `publicado: FALLOS: ${mal}` : 'publicado: todo correcto'); process.exit(mal ? 1 : 0);
