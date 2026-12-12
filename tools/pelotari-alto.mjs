// la altura de un modelo del juego, de los pies a lo más alto (pelo incluido): lo que va en MESHY_H de src/actors/glbChar.js. node tools/pelotari-alto.mjs modelo.glb …
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'; import { dequantize } from '@gltf-transform/functions'; import * as THREE from 'three';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const matK = (skin) => { const J = skin.listJoints(), ib = skin.getInverseBindMatrices().getArray(); return new THREE.Matrix4().fromArray(J[0].getWorldMatrix()).multiply(new THREE.Matrix4().fromArray(Array.from(ib.slice(0, 16)))); };
for (const f of process.argv.slice(2)) { const d = await io.read(f); await d.transform(dequantize()); let y0 = 9, y1 = -9;
  for (const n of d.getRoot().listNodes()) { if (!n.getMesh()) continue; const K = n.getSkin() ? matK(n.getSkin()) : new THREE.Matrix4().fromArray(n.getWorldMatrix());
    for (const p of n.getMesh().listPrimitives()) { const P = p.getAttribute('POSITION'), v = []; for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); const y = new THREE.Vector3(...v).applyMatrix4(K).y; if (y < y0) y0 = y; if (y > y1) y1 = y; } } }
  console.log(f.split('/').pop(), 'de', y0.toFixed(4), 'a', y1.toFixed(4), 'alto', (y1 - y0).toFixed(4)); }
