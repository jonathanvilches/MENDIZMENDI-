// Para las pruebas sin navegador: deja importar el código del juego desde node. Los datos (.json), tal cual; las fotos, los sonidos y los modelos, por su nombre; y un localStorage de mentira.
// Se importa lo primero; lo del juego, después, con await import(…).
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
export const MEM = {}; globalThis.localStorage ??= { getItem: (k) => MEM[k] ?? null, setItem: (k, v) => { MEM[k] = String(v); }, removeItem: (k) => { delete MEM[k]; }, get length() { return Object.keys(MEM).length; }, key: (i) => Object.keys(MEM)[i] ?? null };
const FOTO = /\.(webp|png|jpe?g|svg|mp3|glb|css|woff2?)$/;
registerHooks({
  resolve: (n, c, sig) => { const [r, q] = n.split('?'); if (!/^\.|^file:/.test(r)) return sig(n, c); const u = () => new URL(r, c.parentURL).href; return q || FOTO.test(r) ? { url: u() + '?foto', shortCircuit: true } : r.endsWith('.json') ? { url: u(), shortCircuit: true } : sig(n, c); },
  load: (u, c, sig) => u.endsWith('?foto') ? { format: 'module', source: `export default ${JSON.stringify(u)}`, shortCircuit: true } : u.endsWith('.json') ? { format: 'module', source: 'export default ' + readFileSync(new URL(u), 'utf8'), shortCircuit: true } : sig(u, c),
});
