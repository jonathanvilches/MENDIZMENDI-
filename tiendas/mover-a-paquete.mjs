// Antes de hacer el AAB de Google Play (tiendas/LEEME.md): pasa los modelos 3D, las imágenes y los sonidos de la app
// (android/app/src/main/assets/public/assets) al paquete de recursos que se instala con ella (android/recursos), porque el
// módulo principal de un AAB no puede pasar de 200 MB. El código, la página y lo pequeño se quedan en la app.
// «npx cap sync android» vuelve a copiarlo todo a la app: este paso va siempre después, justo antes de bundleRelease
// (npm run android:aab lo hace todo seguido).
import { readdirSync, mkdirSync, renameSync, statSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const DE = join(D, 'android/app/src/main/assets/public/assets'), A = join(D, 'android/recursos/src/main/assets/public/assets');
if (!existsSync(DE)) { console.error('No está android/app/src/main/assets/public/assets: haz antes «npx cap sync android»'); process.exit(1); }
rmSync(A, { recursive: true, force: true }); mkdirSync(A, { recursive: true });
let n = 0, b = 0, queda = 0;
for (const f of readdirSync(DE)) {
  const s = statSync(join(DE, f)).size;
  if (/\.(glb|webp|mp3|parche|png|jpg)$/i.test(f)) { renameSync(join(DE, f), join(A, f)); n++; b += s; } else queda += s;
}
const mb = (x) => (x / 1e6).toFixed(0) + ' MB';
console.log(`Al paquete de recursos: ${n} archivos (${mb(b)}). En la app se quedan ${mb(queda)} de assets.`);
if (b > 1e9) console.warn('¡Ojo! Los paquetes «install-time» no pueden pasar de 1 GB en total: habría que partirlo.');
