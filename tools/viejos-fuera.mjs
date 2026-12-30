// LOS PELOTARIS ANTIGUOS, FUERA (el autor, 30 dic 2026: «personajes antiguos. Esto elimínalo»). Sin navegador, va en errores-fijos.mjs.
// Eran los 22 de noviembre: sus dibujos (src/assets/pelotaris), sus figuras animadas (public/videos/figuras, 101 MB) y sus modelos
// (pelotari_<nombre>.glb). Ya no salían en Herri Pilota, pero seguían dentro del juego y en los retratos de las charlas de Herriz Herri. Mira que:
//  · no vuelva ninguna de sus carpetas, ni ninguno de sus modelos en ninguna de las tres medidas;
//  · cada nombre de la plantilla tenga su figura y su modelo, de azul y de rojo: si a uno le falta, saldría otro en su sitio;
//  · nadie pida en el código lo de antes.
// Uso: node tools/viejos-fuera.mjs        Acaba con «viejos: todo correcto» o con las líneas «MAL …».
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), mal = [], lee = (f) => readFileSync(join(R, f), 'utf8');
for (const d of ['src/assets/pelotaris', 'src/assets/pelotaris10', 'public/videos/figuras']) if (existsSync(join(R, d))) mal.push(`ha vuelto ${d}`);
const figura = lee('src/ui/pelotariFig.js'), estilo = lee('src/pelota/estiloPelotari.js');
const llano = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plantilla = [...figura.matchAll(/^const CHIC[OA]S = \[(.*)\];/gm)].flatMap(m => m[1].split(',').map(n => llano(n.replace(/['\s]/g, ''))));
if (plantilla.length !== 22) mal.push(`la plantilla tiene ${plantilla.length} pelotaris y eran 22 (src/ui/pelotariFig.js, CHICOS y CHICAS)`);
const MODELOS = ['src/assets/meshy', 'src/assets/meshy-1024', 'src/assets/meshy/lod'].filter(d => existsSync(join(R, d)));
for (const id of [...plantilla, 'rojo']) for (const d of MODELOS) if (existsSync(join(R, d, `pelotari_${id}.glb`))) mal.push(`ha vuelto ${d}/pelotari_${id}.glb`);
// (cada uno, con lo suyo: DE_PLANTILLA dice qué modelo es el de cada nombre; de lejos no tienen otro, que en la cancha siempre se ven enteros)
const suyo = Object.fromEntries([...(estilo.match(/DE_PLANTILLA = \{[\s\S]*?\};/) || [''])[0].replace(/\/\/.*$/gm, '').matchAll(/(\w+): '?(\w*)'?/g)].map(m => [m[1], m[2]]));
for (const id of plantilla) {
  if (!(id in suyo)) { mal.push(`${id} no tiene modelo propio (src/pelota/estiloPelotari.js, DE_PLANTILLA)`); continue; }
  const k = suyo[id].replace(/^pelotari_nuevo_?/, '');
  for (const rojo of ['', 'rojo']) {
    const f = `src/assets/pelotaris-nuevos/figura-pelotari-${[k || 'nuevo', rojo].filter(Boolean).join('-')}.webp`, m = `pelotari_${['nuevo', k, rojo].filter(Boolean).join('_')}.glb`;
    if (!existsSync(join(R, f))) mal.push(`a ${id} le falta su figura: ${f}`);
    for (const d of MODELOS.filter(d => !/lod$/.test(d))) if (!existsSync(join(R, d, m))) mal.push(`a ${id} le falta su modelo: ${d}/${m}`);
  }
}
const VIEJO = /pelotari_rojo\b|assets\/pelotaris\/|pelotaris10\/|videos\/figuras|figuraAnimada|hayNuevos|@pelotaris\b/;
const anda = (d) => readdirSync(join(R, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'assets' ? [] : anda(join(d, e.name))) : /\.(js|css)$/.test(e.name) ? [join(d, e.name)] : []);
for (const f of [...anda('src'), 'vite.config.js']) lee(f).split('\n').forEach((l, i) => { const m = l.replace(/(^|\s)\/\/.*$/, '').match(VIEJO); if (m) mal.push(`${f}:${i + 1} pide lo de antes («${m[0]}»)`); });
mal.forEach(m => console.log('MAL ' + m));
console.log(mal.length ? `viejos: ${mal.length} fallos` : 'viejos: todo correcto');
process.exit(mal.length ? 1 : 0);
