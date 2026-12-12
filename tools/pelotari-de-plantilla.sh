#!/bin/bash
# UN PELOTARI DE LA PLANTILLA, DE PRINCIPIO A FIN (12 dic 2026). El autor: «Genérate sistemas de actuación: generas el nuevo pelotari o la
# nueva pelotari, lo añades al videojuego y cambias donde salga toda su imagen, en la card, en diferentes paneles, animaciones, y cuando
# termines pasas al siguiente».
#
# EL ORDEN, PARA CADA UNO (los pasos 2 a 4 los hace este guion; el resto, a mano, y no se pasa al siguiente hasta acabar el 9):
#  1. Lámina de cuatro vistas (Higgsfield, 3,25 créditos): el cuerpo del de rizos y solo su cabeza; las chicas, coleta o moño.
#     Con el visto bueno del autor, Meshy: DIR=<trabajo> DEDOS=1 python tools/meshy-lamina-3d.py <nombre>:1.812   (unos 41 créditos)
#  2. Dedos, párpados y boca del modelo de Meshy (tools/blender/…).
#  3. Su cabeza sobre el cuerpo del de rizos, a su escala (tools/pelotari-cabeza.mjs, CABEZA_ESC=1), de azul y de colorado, a 2048 y a 1024.
#  4. Los cuatro archivos, a su sitio en el juego (src/assets/meshy, meshy/lod y meshy-1024) y su altura medida.
#  5. Registrarlo: src/actors/glbChar.js (NUEVOS_COMO_RIZOS, CUELLO_MENOS 0.006 y MESHY_H con la altura que da este guion) y
#     src/pelota/estiloPelotari.js (DE_PLANTILLA nombre → modelo y NUEVOS.chico o NUEVOS.chica).
#  6. Su figura de carta: Higgsfield (gpt_image_2_6, 2:3, 1k, alta: 1,25 créditos) con la figura de otro pelotari nuevo y su lámina de
#     referencia, sobre verde croma; tools/pelotari-figura.mjs la recorta (azul) y saca la colorada (--rojo). A FIGURAS de estiloPelotari.js.
#     Con eso su imagen cambia sola en todo lo que pinta a un pelotari (carta, El Circuito, colección, liguilla, rótulo del tanto…):
#     src/ui/pelotariFig.js y match.js lo sacan de ahí.
#  7. Verlo: en el laboratorio, el cuello de cerca por delante, los lados y la nuca (ni raya ni escalón ni color distinto); y en un
#     partido de verdad a 1280×720 y 844×390: elegirlo, su carta, jugar, el rótulo del tanto.
#  8. Subirlo (commit) y publicarlo (WEB=1 npx vite build; docs y main), con su línea en COORDINACION.md.
#  9. Siguiente.
#
# Uso: bash tools/pelotari-de-plantilla.sh <nombre> <modelo> <trabajo>
#   nombre: el de la plantilla en minúsculas (inigo); modelo: el del juego (pelotari_nuevo_chico2); trabajo: la carpeta de Meshy
#   (con 3d/<nombre>-rig.glb, lo que deja tools/meshy-lamina-3d.py).
set -eo pipefail
N=$1; MOD=$2; W=$(realpath "$3"); cd "$(dirname "$0")/.."; M=src/assets; T=$W/$N; mkdir -p "$T/ver" "$T/juego"
PY=${BLENDER_PY:-/tmp/bl/bin/python}; f() { grep -v -E "^$|INFO|Draco|MeshOpt|WARNING" | tail -${1:-2}; }
[ -f "$W/3d/$N-rig.glb" ] || { echo "falta $W/3d/$N-rig.glb (paso 1)"; exit 1; }
# (DESDE=3 salta el paso 2 si ya está hecho: para volver a montar la cabeza tras un cambio en tools/pelotari-cabeza.mjs)
if [ "${DESDE:-2}" -le 2 ] || [ ! -f "$T/boca.glb" ]; then
echo "== 2. dedos, párpados y boca"
$PY tools/blender/meshy-dedos-completos.py -- "$W/3d/$N-rig.glb" "$T/dedos.glb" 2>&1 | f 1
$PY tools/blender/parpados.py -- "$T/dedos.glb" "$T/parpados.glb" "$T/ver" 2>&1 | f 1
node -e '
import("@gltf-transform/core").then(async ({NodeIO})=>{const {ALL_EXTENSIONS}=await import("@gltf-transform/extensions");
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read(process.argv[1]);
for(const n of d.getRoot().listNodes()){const m=n.getMesh(); if(!m) continue; if(!/Eyelid/.test(n.getName())){n.setName("cuerpo");m.setName("cuerpo");}}
await io.write(process.argv[2],d); console.log("mallas: cuerpo y párpados")})' "$T/parpados.glb" "$T/parpados2.glb"
# (la boca, para abrirla al gritar: si no encuentra la línea de los labios, se sigue sin ella, como el de rizos)
if ! $PY tools/blender/boca.py -- "$T/parpados2.glb" "$T/boca.glb" "$T/ver" > "$T/boca.log" 2>&1; then cp "$T/parpados2.glb" "$T/boca.glb"; echo "sin boca"; else f 2 < "$T/boca.log"; fi
fi
# (2b: MECHONES DE OTRO COLOR. A alguno Meshy le pinta un rizo suelto de un color que no es el de su pelo —a Garazi, de verde oliva el
# de la frente—. Para los apuntados aquí, tools/pelotari-retoque-pelo.mjs los repinta antes de montar la cabeza: tono mínimo y máximo
# del color raro, en grados, y saturación mínima. Se ve en la revisión de caras de cerca, paso 7.
# A Iñigo, en cambio, le salieron de color carne tres puntas del pelo de pincho: --piel-sobre=0.70 repinta de pelo lo que tenga color
# de piel por encima de donde nace el pelo (la altura se saca con --alturas; solo vale para pelo oscuro, que el rubio se confunde con la piel))
declare -A RETOQUE_PELO=( [garazi]="30 75 0.3" [inigo]="--piel-sobre=0.70" )
ENT="$T/boca.glb"
if [ -n "${RETOQUE_PELO[$N]:-}" ]; then echo "== 2b. mechones de otro color"; node tools/pelotari-retoque-pelo.mjs "$T/boca.glb" "$T/retocada.glb" ${RETOQUE_PELO[$N]} 2>&1 | grep -E "^cabeza|no encuentro" | sed "s#$W/##"; ENT="$T/retocada.glb"; fi
echo "== 3. su cabeza sobre el cuerpo del de rizos"
cab() { CABEZA_ESC=1 node tools/pelotari-cabeza.mjs "$1" "$ENT" "$2" $3 2>&1 | grep -E "^hecho|Error|cuelga de ella|^cabeza: [0-9]+ lazo|cremallera" | sed "s#$W/##"; }
cab $M/meshy/pelotari_nuevo.glb "$T/juego/$MOD.glb"; cab $M/meshy/pelotari_nuevo_rojo.glb "$T/juego/${MOD}_rojo.glb"
cab $M/meshy/pelotari_nuevo.glb "$T/juego/${MOD}_1024.glb" 1024; cab $M/meshy/pelotari_nuevo_rojo.glb "$T/juego/${MOD}_rojo_1024.glb" 1024
echo "== 4. a su sitio en el juego"
cp "$T/juego/$MOD.glb" $M/meshy/$MOD.glb; cp "$T/juego/${MOD}_rojo.glb" $M/meshy/${MOD}_rojo.glb
for d in meshy/lod meshy-1024; do cp "$T/juego/${MOD}_1024.glb" $M/$d/$MOD.glb; cp "$T/juego/${MOD}_rojo_1024.glb" $M/$d/${MOD}_rojo.glb; done
node tools/pelotari-alto.mjs $M/meshy/$MOD.glb
echo "hecho: $MOD. Ahora, los pasos 5 a 9 de la cabecera (registrarlo con esa altura en MESHY_H, su figura, verlo y publicarlo)."
