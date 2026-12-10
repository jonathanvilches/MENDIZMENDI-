#!/bin/bash
# LOS PELOTARIS NUEVOS, DE UNA VEZ (10 dic 2026; el autor: «lo preparamos ya para crear también nuevos pelotaris, que sería interesante
# tener más pelotaris»). La receta entera del pelotari de rizos, desde sus fuentes hasta los cuatro archivos del juego —azul y colorado,
# el completo (2048 px) y el ligero (1024 px; el que llevan los rivales y, en Herri Pilota, también tu pelotari)—, con todos los arreglos
# en orden: el cuello (CUELLO, NUCA), los rizos de la nuca del color del pelo (PELO_NUCA), el culo y la entrepierna (CULO), el deltoides (DELTOIDES), las axilas (AXILAS), la camiseta de juego
# (CAMISETA: la de juego de Baiko de 2025, azul o colorada, y las muñequeras de tela, que dibuja el juego) y las costuras de la textura (BORDES). Lo que el juego hace al
# cargarlo —la espalda en V y sus músculos, src/actors/espaldaCuerpo.js; la piel de los hombros, pielCentros.js— no está aquí.
#
# Las fuentes salen del historial de git, para no depender de ninguna carpeta de trabajo:
#   · el de rizos tal como salió para el juego, antes de los arreglos (commit d0fcec68): da el cuerpo, la cara, el esqueleto y los clips;
#   · la camiseta de juego, la del pelotari base ya puesto sobre ese esqueleto (commit 32b4520a, pelotari_nuevo2 y pelotari_nuevo2_rojo).
#
# Uso:
#   bash tools/pelotari-genera.sh [carpeta]          el de rizos; por defecto, en src/assets (los cuatro del juego)
#   BASE=<glb azul> BASE_ROJO=<glb colorado> NOMBRE=pelotari_nuevo3 bash tools/pelotari-genera.sh [carpeta]
#                                                    UN PELOTARI NUEVO: otro modelo de Meshy con huesos de Mixamo (tools/meshy-lamina-3d.py,
#                                                    unos 41 créditos de Meshy cada uno, siempre con el visto bueno del autor). Su cuerpo se
#                                                    lleva al esqueleto del de rizos, hueso a hueso (tools/pelotari-trasplante.mjs), y sale
#                                                    con sus movimientos, sus golpes y todos los arreglos. Su camiseta tiene que ser azul
#                                                    para que se midan sus bordes; sin BASE_ROJO, el colorado sale del mismo modelo, con la
#                                                    camiseta pintada de rojo (un solo modelo de Meshy por pelotari). Después, en
#                                                    src/pelota/estiloPelotari.js, NUEVOS y FIGURAS (y su figura de carta).
# Cada archivo tarda alrededor de un minuto; de dos en dos.
set -e
cd "$(dirname "$0")/.."
OUT=${1:-src/assets}
NOMBRE=${NOMBRE:-pelotari_nuevo}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/meshy/lod" "$OUT/meshy/lod"
for f in meshy/pelotari_nuevo.glb meshy/pelotari_nuevo_rojo.glb meshy/lod/pelotari_nuevo.glb meshy/lod/pelotari_nuevo_rojo.glb; do
  git show d0fcec68:src/assets/$f > "$TMP/$f"
done
git show 32b4520a:src/assets/meshy/pelotari_nuevo2.glb > "$TMP/camiseta.glb"
git show 32b4520a:src/assets/meshy/pelotari_nuevo2_rojo.glb > "$TMP/camiseta_rojo.glb"

# (uno: <archivo del de rizos que da el esqueleto y los clips> <cuerpo> <salida> <px> <camiseta> <limpia> [<color con que se pinta>])
uno() {
  CAMISETA_PINTA=$7 CUELLO=0.012 LIMPIA=$6 CULO=1 DELTOIDES=1 AXILAS=1 CAMISETA=$5 NUCA=1 PELO_NUCA=1 BORDES=1 PX=$4 \
    node tools/pelotari-trasplante.mjs "$1" "$2" "$3" 2>&1 | grep -E "camiseta nueva|KB|rror|at file" | sed "s|^|$(basename "$3"): |"
}
if [ -z "$BASE" ]; then
  # el de rizos: él mismo es el esqueleto y el cuerpo (y su textura ya viene limpia: LIMPIA=0)
  for c in "" "_rojo"; do
    uno "$TMP/meshy/pelotari_nuevo$c.glb" "$TMP/meshy/pelotari_nuevo$c.glb" "$OUT/meshy/$NOMBRE$c.glb" 2048 "$TMP/camiseta$c.glb" 0 &
  done; wait
  for c in "" "_rojo"; do
    uno "$TMP/meshy/lod/pelotari_nuevo$c.glb" "$TMP/meshy/lod/pelotari_nuevo$c.glb" "$OUT/meshy/lod/$NOMBRE$c.glb" 1024 "$TMP/camiseta$c.glb" 0 &
  done; wait
else
  # un pelotari nuevo: su cuerpo al esqueleto del de rizos, con la espalda y el culo limpios (LIMPIA=1, tools/pelotari-limpieza.mjs)
  for px in 2048 1024; do
    d=meshy; [ $px = 1024 ] && d=meshy/lod
    uno "$TMP/meshy/pelotari_nuevo.glb" "$BASE" "$OUT/$d/$NOMBRE.glb" $px "$TMP/camiseta.glb" 1 &
    # (el colorado: de su propio modelo, si lo hay; si no, del azul, con la camiseta pintada de rojo —un solo modelo de Meshy por pelotari—)
    if [ -n "$BASE_ROJO" ]; then uno "$TMP/meshy/pelotari_nuevo_rojo.glb" "$BASE_ROJO" "$OUT/$d/${NOMBRE}_rojo.glb" $px "$TMP/camiseta_rojo.glb" 1 &
    else uno "$TMP/meshy/pelotari_nuevo_rojo.glb" "$BASE" "$OUT/$d/${NOMBRE}_rojo.glb" $px "$TMP/camiseta.glb" 1 rojo & fi
    wait
  done
fi
echo "hecho: $OUT/meshy/$NOMBRE*.glb y $OUT/meshy/lod/$NOMBRE*.glb"
