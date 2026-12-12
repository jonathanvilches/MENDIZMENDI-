#!/bin/bash
# UN JUEZ, UNA JUEZA O UN BOTILLERO DISEÑADO ENTERO EN MESHY, LISTO PARA EL JUEGO (12 dic 2026). El autor: «quiero que diseñes tanto los
# jueces como los vecinos y los botilleros en Meshy y que tengan sus propias animaciones» (investigacion/gente-fronton/LEEME.md).
# Antes:
#  1. lámina de cuatro vistas (Higgsfield) y DIR=<trabajo> DEDOS=1 python tools/meshy-lamina-3d.py <nombre>:<altura>  (40 créditos);
#  2. DIR=<trabajo> python3 tools/meshy-animaciones.py <nombre>:<números de la biblioteca>  (3 créditos cada una).
# Aquí: los cinco dedos con los nombres de Mixamo, los párpados y la boca (los mismos pasos que los pelotaris), y su andar, su correr y sus
# animaciones de Meshy en un solo GLB con la textura a 1024 (tools/juez-clips.mjs), con los nombres de clip que se le den.
# Uso: bash tools/gente-de-meshy.sh <nombre> <trabajo> <salida.glb> <nombres de sus animaciones, en el orden pedido, con comas>
#   p. ej.: bash tools/gente-de-meshy.sh juez $S/meshy5 src/assets/meshy/lod/juez_hombre.glb Idle3,Wave1*1.36,Chat
set -eo pipefail
N=$1; W=$(realpath "$2"); SAL=$3; NOMBRES=$4; cd "$(dirname "$0")/.."; T=$W/$N; mkdir -p "$T/ver"
PY=${BLENDER_PY:-/tmp/bl/bin/python}; f() { grep -v -E "^$|INFO|Draco|MeshOpt|WARNING" | tail -${1:-2}; }
[ -f "$W/3d/$N-rig.glb" ] || { echo "falta $W/3d/$N-rig.glb"; exit 1; }
[ -f "$W/3d/$N-anims.glb" ] || { echo "falta $W/3d/$N-anims.glb (tools/meshy-animaciones.py)"; exit 1; }
echo "== $N: dedos, párpados y boca"
$PY tools/blender/meshy-dedos-completos.py -- "$W/3d/$N-rig.glb" "$T/dedos.glb" 2>&1 | f 1
$PY tools/blender/parpados.py -- "$T/dedos.glb" "$T/parpados.glb" "$T/ver" 2>&1 | f 1
node -e '
import("@gltf-transform/core").then(async ({NodeIO})=>{const {ALL_EXTENSIONS}=await import("@gltf-transform/extensions");
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(process.argv[1]);
for(const n of d.getRoot().listNodes()){const m=n.getMesh(); if(!m) continue; if(!/Eyelid/.test(n.getName())){n.setName("cuerpo");m.setName("cuerpo");}}
await io.write(process.argv[2],d); console.log("mallas: cuerpo y párpados")})' "$T/parpados.glb" "$T/parpados2.glb"
# (la boca: si no encuentra la línea de los labios —una sonrisa con los dientes a la vista—, se sigue sin ella)
if ! $PY tools/blender/boca.py -- "$T/parpados2.glb" "$T/boca.glb" "$T/ver" > "$T/boca.log" 2>&1; then cp "$T/parpados2.glb" "$T/boca.glb"; echo "sin boca"; else f 2 < "$T/boca.log"; fi
echo "== $N: andar, correr y sus animaciones"
CLIPS="$W/3d/$N-anims.glb:$NOMBRES" node tools/juez-clips.mjs "$T/boca.glb" "$W/3d/$N-walking.glb" "$W/3d/$N-running.glb" "$SAL" 2>&1 | tail -12
