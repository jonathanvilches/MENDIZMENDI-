// LA CAMISETA DE JUEGO EN UN PELOTARI NUEVO (10 dic 2026): camiseta() de tools/pelotari-camiseta.mjs sobre el modelo de Meshy, midiendo con el
// modelo base de la camiseta azul (el segundo chico, git 32b4520a:src/assets/meshy/pelotari_nuevo2.glb; tools/pelotari-nuevo.sh lo saca solo).
// Uso: node tools/pelotari-camiseta-pon.mjs <nuevo.glb> <base-camiseta.glb> <salida.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dequantize } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer'; import { camiseta } from './pelotari-camiseta.mjs';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const [,, ENT, BASE, SAL] = process.argv; const B = await io.read(ENT), F = await io.read(BASE); await F.transform(dequantize());
await camiseta(B, F); await io.write(SAL, B); console.log('hecho', SAL);
