// Los programas de la tarjeta gráfica (los sombreadores ya compilados) se tiran cuando ningún material los usa. Donde se monta una cosa detrás de otra parecida —«Tu frontón», con cada obra que
// se prueba— eso era tirarlos y volver a compilar los mismos, segundos enteros en un móvil. Aquí se cuentan como usados mientras dure la pantalla, y al salir se sueltan.
export function guardaProgramas(R) {
  const L = R?.info?.programs, mios = new Set();
  return {
    /** Los que hay ahora, a guardar: antes de soltar lo que los usa. (Menos los escritos a mano —el polvo, la estela—: three.js les da otro número cada vez que se
     *  quedan sin material, así que los guardados no se volverían a usar; son cortos) */
    apunta() { for (const p of L || []) if (!mios.has(p) && !/ShaderMaterial$/.test(p.type)) { mios.add(p); p.usedTimes++; } },
    suelta() { for (const p of mios) if (--p.usedTimes === 0) { const i = L.indexOf(p); if (i >= 0) { L[i] = L[L.length - 1]; L.pop(); } p.destroy(); } mios.clear(); },
  };
}
