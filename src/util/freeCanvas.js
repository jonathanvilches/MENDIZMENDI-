// Lienzos 2D que solo sirven para crear una textura del pueblo (paredes del frontón, letreros…): en cuanto la
// textura está en la tarjeta gráfica, el lienzo se encoge a 1×1 px. Safari en iPhone tiene un tope de memoria
// total de lienzos y, si se pasa, deja de crear más y la carga falla. Solo para texturas que no se vuelven a
// subir (se tiran al salir del pueblo) y que no usa otro renderizador.
export function freeCanvasOnUpload(tex) {
  tex.onUpdate = () => {
    if (typeof tex.image?.getContext === 'function') sueltaImagen(tex.image);
    tex.onUpdate = null;
  };
  return tex;
}
/** Los píxeles de una imagen que ya no va a usarse, fuera al momento. Dejar de apuntar a ella no basta: el lienzo sigue entero en la memoria hasta que el navegador pasa a recoger, y el
 *  iPhone tarda (1 ene 2027; en «Tu pelotari», probando las 22 caras, se juntaban 290 MB de lienzos que ya no usaba nadie: «Se ha cerrado inesperado») */
export function sueltaImagen(im) {
  if (!im) return;
  if (typeof im.getContext === 'function') { if (im.width > 1) im.width = im.height = 1; }
  else if (typeof im.close === 'function') im.close();
  else if (typeof im.removeAttribute === 'function') im.removeAttribute('src');
}
/** ¿Se puede volver a subir a la tarjeta gráfica? (con su imagen entera: ni encogida después de subirla ni cerrada) */
export function seResube(tex) {
  const im = tex.image; if (tex.isRenderTargetTexture || tex.isVideoTexture || !im) return false;
  if (tex.isCompressedTexture) return !!tex.mipmaps?.[0]?.data?.byteLength;
  if (tex.isDataTexture) return !!im.data?.byteLength;
  return (im.naturalWidth ?? im.width ?? 0) > 1;
}
