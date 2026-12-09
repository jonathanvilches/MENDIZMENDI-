// LAS COSTURAS DE LA TEXTURA, SIN RAYAS (9 dic 2026). El autor: «el pelo tal y perfecto». De cerca, en el nacimiento del pelo (sienes y
// patillas) y en el cuello de la camiseta salían rayitas y puntos claros: la textura de Meshy está hecha de trozos, y en el borde de cada
// trozo hay píxeles claros —o el fondo de fuera— que la tarjeta mezcla al verlo de lejos o en ángulo. Aquí, en cada textura del cuerpo:
//  1. se mira qué píxeles caen dentro de algún triángulo (los de cada trozo);
//  2. el borde de cada trozo, de EROSION píxeles, se tira (ahí está lo contaminado) y
//  3. se rellena hacia fuera, PX píxeles, con el color de dentro (la media de los vecinos ya buenos), anillo a anillo.
// La malla no se toca. La usa tools/pelotari-trasplante.mjs con BORDES=1.
import sharp from 'sharp';

export async function rellenaBordes(doc, { log = console.log, erosion = +(process.env.BORDES_EROSION ?? 1), px = +(process.env.BORDES_PX || 16) } = {}) {
  const R = doc.getRoot(), hechas = new Set();
  for (const node of R.listNodes()) {
    const mesh = node.getMesh(); if (!mesh || !node.getSkin() || mesh.getName().replace(/\.\d+$/, '') !== 'cuerpo') continue;
    for (const prim of mesh.listPrimitives()) {
      const tex = prim.getMaterial()?.getBaseColorTexture(), UV = prim.getAttribute('TEXCOORD_0'); if (!tex || !UV || hechas.has(tex)) continue; hechas.add(tex);
      const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const W = info.width, H = info.height, C = info.channels, uv = UV.getArray(), I = prim.getIndices().getArray();
      // 1. los píxeles de dentro: los que cubre algún triángulo (con medio píxel de margen)
      let dentro = new Uint8Array(W * H);
      for (const p2 of mesh.listPrimitives()) { if (p2.getMaterial()?.getBaseColorTexture() !== tex) continue; const u2 = p2.getAttribute('TEXCOORD_0').getArray(), I2 = p2.getIndices().getArray();
        for (let t = 0; t < I2.length; t += 3) {
          const X = [0, 1, 2].map((c) => u2[I2[t + c] * 2] * W - 0.5), Y = [0, 1, 2].map((c) => u2[I2[t + c] * 2 + 1] * H - 0.5);
          const den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2]); if (Math.abs(den) < 1e-12) continue;
          const xa = Math.max(0, Math.floor(Math.min(...X))), xb = Math.min(W - 1, Math.ceil(Math.max(...X))), ya = Math.max(0, Math.floor(Math.min(...Y))), yb = Math.min(H - 1, Math.ceil(Math.max(...Y)));
          for (let yy = ya; yy <= yb; yy++) for (let xx = xa; xx <= xb; xx++) {
            const l0 = ((Y[1] - Y[2]) * (xx - X[2]) + (X[2] - X[1]) * (yy - Y[2])) / den, l1 = ((Y[2] - Y[0]) * (xx - X[2]) + (X[0] - X[2]) * (yy - Y[2])) / den, l2 = 1 - l0 - l1;
            if (l0 >= -0.01 && l1 >= -0.01 && l2 >= -0.01) dentro[yy * W + xx] = 1; } } }
      const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
      // 2. el borde de cada trozo, fuera (solo donde el trozo es lo bastante ancho: un píxel con vecinos dentro por los dos lados se queda)
      let tirados = 0;
      for (let e = 0; e < erosion; e++) { const nd = dentro.slice();
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!dentro[k]) continue;
          let fuera = 0; for (const [dx, dy] of N8) if (!dentro[k + dy * W + dx]) fuera++;
          if (fuera > 0 && fuera < 5) { nd[k] = 0; tirados++; } }
        dentro = nd; }
      // 3. hacia fuera, anillo a anillo, con la media de los vecinos buenos
      let rellenos = 0;
      for (let it = 0; it < px + erosion; it++) { const nd = dentro.slice(); let cambia = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (dentro[k]) continue;
          let r = 0, g = 0, b = 0, n = 0; for (const [dx, dy] of N8) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (!dentro[j]) continue; r += data[j * C]; g += data[j * C + 1]; b += data[j * C + 2]; n++; }
          if (!n) continue; data[k * C] = Math.round(r / n); data[k * C + 1] = Math.round(g / n); data[k * C + 2] = Math.round(b / n); if (C === 4) data[k * C + 3] = 255; nd[k] = 1; cambia++; }
        dentro = nd; rellenos += cambia; if (!cambia) break; }
      const png = await sharp(Buffer.from(data.buffer, data.byteOffset, data.length), { raw: { width: W, height: H, channels: C } }).png().toBuffer();
      tex.setImage(new Uint8Array(png)).setMimeType('image/png');
      log(`bordes de «${tex.getName() || 'textura'}» (${W}×${H}): ${tirados} píxeles del borde tirados y ${rellenos} rellenos con el color de dentro`);
    }
  }
}
