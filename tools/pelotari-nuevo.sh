#!/bin/bash
# UN PELOTARI NUEVO, DE UN SOLO PASO (10 dic 2026). El autor: «Tienes un personaje ya creado, con todos los movimientos… aplícalo a los demás
# personajes». Del 3D de Meshy con huesos y dedos (tools/meshy-lamina-3d.py con DEDOS=1, <nombre>-rig.glb) al pelotari del juego con todo lo
# del de rizos: dedos, párpados, boca, la camiseta azul y la colorada que dibuja el juego, los huesos de giro, la columna y el tronco como
# el de rizos, los tacos y todos sus movimientos y golpes. Salen <carpeta>/<nombre>.glb y <nombre>_rojo.glb (2048) y lod/ (1024).
# Lo que hace cada paso, en la cabecera de cada herramienta; el porqué, en investigacion/pelotaris-nuevos/FICHA-PELOTARI.md (3c).
# Uso: [BOCA_CURVA=0.007] bash tools/pelotari-nuevo.sh <rig.glb> <nombre> <carpeta>
set -eo pipefail
RIG=$(realpath "$1"); N=$2; mkdir -p "$3/lod" "$3/trabajo/ver"; O=$(realpath "$3"); T=$O/trabajo; cd "$(dirname "$0")/.."
PY=${BLENDER_PY:-/tmp/bl/bin/python}; f() { grep -v -E "^$|INFO|Draco|MeshOpt|WARNING" | tail -${1:-2}; }
echo "== dedos";    $PY tools/blender/meshy-dedos-completos.py -- "$RIG" $T/dedos.glb 2>&1 | f 1
echo "== párpados"; $PY tools/blender/parpados.py -- $T/dedos.glb $T/parpados.glb $T/ver 2>&1 | f 1
echo "== nombres";  node -e '
import("@gltf-transform/core").then(async ({NodeIO})=>{const {ALL_EXTENSIONS}=await import("@gltf-transform/extensions");
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(process.argv[1]);
for(const n of d.getRoot().listNodes()){const m=n.getMesh(); if(!m) continue; if(!/Eyelid/.test(n.getName())){n.setName("cuerpo");m.setName("cuerpo");}}
await io.write(process.argv[2],d); console.log("mallas: cuerpo y párpados")})' $T/parpados.glb $T/parpados2.glb
# (la boca, para abrirla al gritar: si no encuentra bien la línea de los labios —con la piel oscura casi no se distingue—, se sigue sin
# ella, como el de rizos, que tampoco la abre)
echo "== boca";     if ! $PY tools/blender/boca.py -- $T/parpados2.glb $T/boca.glb $T/ver > $T/boca.log 2>&1; then cp $T/parpados2.glb $T/boca.glb; echo "sin boca: no encuentra la línea de los labios (sigue sin abrirla, como el de rizos)"; else f 2 < $T/boca.log; fi
# (el de rizos, de la última versión guardada —no del archivo de la carpeta, que en una prueba puede estar cambiado por otro—)
for v in pelotari_nuevo pelotari_nuevo_rojo lod/pelotari_nuevo lod/pelotari_nuevo_rojo; do mkdir -p $T/rizos/lod; git show HEAD:src/assets/meshy/$v.glb > $T/rizos/$v.glb; done
echo "== camiseta"; git show 32b4520a:src/assets/meshy/pelotari_nuevo2.glb > $T/base-camiseta.glb
node tools/pelotari-camiseta-pon.mjs $T/boca.glb $T/base-camiseta.glb $T/camiseta.glb 2>&1 | grep -E "axila|camiseta nueva|hecho"
echo "== huesos";   node tools/pelotari-huesos.mjs $T/camiseta.glb $T/huesos.glb 2>&1 | tail -1
echo "== tronco";   node tools/pelotari-pesos-tronco.mjs $T/huesos.glb $T/rizos/pelotari_nuevo.glb $T/tronco.glb 2>&1 | grep -E "columna|tronco como"
echo "== tacos";    node tools/pelotari-tacos.mjs $T/tronco.glb $T/tacos.glb 2>&1 | tail -1
# (de pie exactamente como el de rizos —brazos y piernas apuntando adonde los suyos en reposo—: si no, la diferencia sale en cada fotograma
# de cada movimiento. El autor: «comprueba que son exactamente igual»)
echo "== reposo";   node tools/pelotari-reposo.mjs $T/tacos.glb $T/rizos/pelotari_nuevo.glb $T/reposo.glb 2>&1 | grep -E "reposo como|hecho"
echo "== colorada"; node tools/pelotari-colorada.mjs $T/reposo.glb $T/reposo-roja.glb
echo "== movimientos del de rizos"
node tools/pelotari-clips.mjs $T/reposo.glb $T/rizos/pelotari_nuevo.glb $O/$N.glb 2>&1 | grep hecho
node tools/pelotari-clips.mjs $T/reposo-roja.glb $T/rizos/pelotari_nuevo_rojo.glb $O/${N}_rojo.glb 2>&1 | grep hecho
PX=1024 node tools/pelotari-clips.mjs $T/reposo.glb $T/rizos/lod/pelotari_nuevo.glb $O/lod/$N.glb 2>&1 | grep hecho
PX=1024 node tools/pelotari-clips.mjs $T/reposo-roja.glb $T/rizos/lod/pelotari_nuevo_rojo.glb $O/lod/${N}_rojo.glb 2>&1 | grep hecho
echo "== listo: $O/$N.glb, ${N}_rojo.glb y lod/"
echo "   En el juego: su nombre en NUEVOS_COMO_RIZOS (src/actors/glbChar.js) —el juego le pasa todos los movimientos del de rizos, ya montados—,"
echo "   su altura en MESHY_H y su sitio en NUEVOS (src/pelota/estiloPelotari.js). Comprobación: node tools/pelotari-compara.mjs $N (todo a 0,0°)"
