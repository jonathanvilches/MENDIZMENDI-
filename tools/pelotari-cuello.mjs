// EL CUELLO DEL PELOTARI DE RIZOS, CON SUS ARTICULACIONES EN SU SITIO (9 dic 2026). El autor: «veo en algunos planos que tiene el cuello
// muy largo, en otros es como si mirara hacia arriba y se quedara sin nuca prácticamente. Hay que revisar cómo está el cuello, cómo se
// mueve, cómo funciona toda la biomecánica del cuello».
// Medido en el modelo (de perfil, por el medio): los dos huesos del cuello estaban DELANTE DEL CUELLO, a 2 cm por delante de la garganta
// —el del cuello a la altura del cuello de la camiseta y el de la cabeza en la esquina de la barbilla con la garganta—, 6-8 cm por delante
// de donde está la columna. Girar la cabeza sobre ese punto es girarla sobre la barbilla: mirando arriba, la barbilla subía y se iba hacia
// delante —la garganta se estiraba: el cuello «muy largo»— y la nuca, que está 18 cm por detrás, bajaba 11-13 cm hasta clavarse en la
// camiseta —«sin nuca»—; mirando abajo, al revés, la nuca se estiraba. Y la piel de la nuca, justo debajo del pelo, iba casi la mitad con
// el pecho: no seguía a la cabeza.
// Aquí, en el reposo del modelo y sin tocar su forma:
//  1. EL HUESO DEL CUELLO, EN LA BASE DEL CUELLO Y SOBRE LA COLUMNA (la séptima vértebra: a la altura del cuello de la camiseta, en el
//     tercio de atrás del cuello) y EL DE LA CABEZA, DONDE EL CRÁNEO SE APOYA EN LA COLUMNA (los cóndilos del occipital: entre la esquina de
//     la mandíbula y el nacimiento del pelo de la nuca, en el tercio de atrás). Los dos se miden en la malla: la barbilla —donde el perfil
//     de delante salta hacia fuera—, el nacimiento del pelo —donde el de atrás empieza a abultar— y la garganta y la nuca entre medias. Los
//     huesos solo cambian de sitio, no de orientación: los movimientos del modelo —giros— valen igual, y ahora giran sobre la columna.
//  2. LA PIEL DEL CUELLO, REPARTIDA DE ABAJO ARRIBA: del pecho al cuello en la base (el cuello de la camiseta va un poco con el cuello) y
//     del cuello a la cabeza al subir, de modo que la piel de justo debajo de la barbilla y de la nuca bajo el pelo va casi entera con la
//     cabeza, como en una persona. La altura de cada punto en el cuello se mide entre dos planos: el de la base (el cuello de la camiseta,
//     más alto detrás que delante) y el de la cabeza (de la esquina de la barbilla al nacimiento del pelo). Solo cerca del eje del cuello:
//     los hombros, la cara y el pelo se quedan como estaban.
// La usa tools/pelotari-trasplante.mjs con NUCA=1 (después de la camiseta, que mira los pesos para pintar).
import * as THREE from 'three';

const nom = (n) => n.getName().replace(/^mixamorig:?/, '');
const M4 = (a) => new THREE.Matrix4().fromArray(a);
const liso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function cuelloPivotes(doc, { log = console.log } = {}) {
  const R = doc.getRoot();
  const node = R.listNodes().find((n) => n.getSkin() && n.getMesh()?.getName().replace(/\.\d+$/, '') === 'cuerpo');
  const S = node.getSkin(), J = S.listJoints(), NJ = J.map(nom);
  const iS2 = NJ.indexOf('Spine2'), iN = NJ.indexOf('Neck'), iH = NJ.indexOf('Head'); if (iS2 < 0 || iN < 0 || iH < 0) { log('nuca: sin huesos del cuello'); return; }
  const neck = J[iN], head = J[iH];
  const Kde = (Sk) => { const jj = Sk.listJoints(), ib = Sk.getInverseBindMatrices().getArray(); return M4(jj[0].getWorldMatrix()).multiply(M4(Array.from(ib.slice(0, 16)))); };
  const K = Kde(S);
  const P = (n) => new THREE.Vector3().setFromMatrixPosition(M4(n.getWorldMatrix()));
  const N0 = P(neck), H0 = P(head);
  // ---- el perfil del cuello por el medio (una franja de 2,4 cm), cada 5 mm: lo más adelantado y lo más atrasado
  const v = new THREE.Vector3(), prims = node.getMesh().listPrimitives(), pts = [];
  for (const p of prims) { const po = p.getAttribute('POSITION').getArray();
    for (let i = 0; i < po.length / 3; i++) { v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K); if (Math.abs(v.x - H0.x) < 0.02 && v.y > N0.y - 0.08 && v.y < H0.y + 0.15) pts.push([v.y, v.z]); } }
  // (la malla tiene filas de puntos sueltas: cada altura, con lo de ±6 mm; delante y detrás, a un lado y otro de 6 cm por detrás del hueso)
  const paso = 0.005, zM = H0.z - 0.06, fila = (y) => pts.filter(([py]) => Math.abs(py - y) < 0.006);
  const delante = (y) => { const f = fila(y).filter((a) => a[1] > zM); return f.length ? Math.max(...f.map((a) => a[1])) : NaN; }, detras = (y) => { const f = fila(y).filter((a) => a[1] < zM); return f.length ? Math.min(...f.map((a) => a[1])) : NaN; };
  // (la barbilla: donde lo de delante salta hacia fuera más de 3 cm en 1 cm)
  let yB = NaN; for (let y = N0.y - 0.03; y < H0.y + 0.08; y += paso) if (delante(y) - delante(y - 0.01) > 0.03) { yB = y; break; }
  // (el nacimiento del pelo en la nuca: por encima de la barbilla, donde lo de atrás empieza a abultar)
  let yP = NaN; for (let y = yB; y < yB + 0.08; y += paso) if (detras(y) < detras(y - 0.01) - 0.008) { yP = y; break; }
  if (!(yB > 0) || !(yP > 0)) { log('nuca: no encuentro la barbilla o el pelo', yB, yP); return; }
  const zG = delante(yB - 0.01), zN = detras(yP - 0.01);           // la garganta bajo la barbilla y la nuca bajo el pelo
  const yCd = yB - 0.068, yCt = yP - 0.075, zCd = delante(yCd), zCt = detras(yCt);   // el cuello de la camiseta, delante y detrás
  // (los dos planos —en el perfil, dos rectas—: la base, por el cuello de la camiseta; la cabeza, de la esquina de la barbilla al pelo)
  const plano = (y1, z1, y2, z2) => { const d = new THREE.Vector2(y2 - y1, z2 - z1).normalize(); const n = new THREE.Vector2(-d.y, d.x); if (n.x < 0) n.negate(); return { y: y1, z: z1, n }; };
  const base = plano(yCd, zCd, yCt, zCt), cab = plano(yB - 0.005, zG, yP, zN);
  const alto = (pl, y, z) => (y - pl.y) * pl.n.x + (z - pl.z) * pl.n.y;
  // (en cada plano, la altura que tiene a una profundidad z)
  const yEn = (pl, z) => pl.y - (z - pl.z) * pl.n.y / pl.n.x;
  // ---- los huesos nuevos: el del cuello en la base, en el tercio de atrás; el de la cabeza 1,5 cm por encima del plano de la cabeza, en
  // el tercio de atrás entre la garganta y la nuca
  const zNk = zCd + 0.6 * (zCt - zCd), zHd = zG + 0.62 * (zN - zG);
  const N1 = new THREE.Vector3(N0.x, yEn(base, zNk) + 0.004, zNk), H1 = new THREE.Vector3(H0.x, yEn(cab, zHd) + 0.015, zHd);
  const f3 = (p) => p.toArray().map((x) => x.toFixed(3)).join(' ');
  log(`nuca: barbilla ${yB.toFixed(3)} (garganta z ${zG.toFixed(3)}), pelo ${yP.toFixed(3)} (nuca z ${zN.toFixed(3)}); cuello de la camiseta ${yCd.toFixed(3)}/${yCt.toFixed(3)}`);
  log(`nuca: hueso del cuello ${f3(N0)} → ${f3(N1)}; de la cabeza ${f3(H0)} → ${f3(H1)}`);
  // ---- moverlos: solo su sitio (los hijos de la cabeza, si los hay, se quedan donde estaban)
  const hijosCab = head.listChildren().map((c) => [c, P(c)]);
  const local = (n, mundo) => { const par = R.listNodes().find((x) => x.listChildren().includes(n)); const inv = par ? M4(par.getWorldMatrix()).invert() : new THREE.Matrix4(); return mundo.clone().applyMatrix4(inv).toArray(); };
  neck.setTranslation(local(neck, N1)); head.setTranslation(local(head, H1));
  for (const [c, pc] of hijosCab) c.setTranslation(local(c, pc));
  // (y en cada piel que los tenga, su matriz de reposo con el mismo espacio de la malla: inversa(mundo)·K)
  for (const Sk of R.listSkins()) { const jj = Sk.listJoints(), Kk = Kde(Sk) /* (K no depende de qué hueso: se calcula con el primero, la cadera) */, ib = Sk.getInverseBindMatrices().getArray().slice();
    const mov = new Set([neck, head, ...head.listChildren()]);
    jj.forEach((j, i) => { if (mov.has(j)) ib.set(M4(j.getWorldMatrix()).invert().multiply(Kk).elements, i * 16); });
    Sk.getInverseBindMatrices().setArray(ib); }
  // ---- la piel del cuello: del pecho al cuello en la base y del cuello a la cabeza al subir
  const eje = H1.clone().sub(N1).normalize(); let tocados = 0; const hist = {};
  for (const p of prims) {
    const PO = p.getAttribute('POSITION'), JO = p.getAttribute('JOINTS_0'), WE = p.getAttribute('WEIGHTS_0'); if (!JO || !WE) continue;
    const po = PO.getArray(), jo = JO.getArray(), we = WE.getArray(), n = PO.getCount();
    for (let i = 0; i < n; i++) {
      v.set(po[i * 3], po[i * 3 + 1], po[i * 3 + 2]).applyMatrix4(K);
      if (v.y < N1.y - 0.09 || v.y > H1.y + 0.1) continue;
      // (lo lejos que está del eje del cuello: el cuello entero dentro de 8,5 cm; de ahí a 11,5, cada vez menos)
      const r = v.clone().sub(N1), a = r.dot(eje), rad = r.addScaledVector(eje, -a).length(), cerca = 1 - liso(0.085, 0.115, rad);
      if (cerca <= 0) continue;
      // (su altura en el cuello: 0 en la base, 1 en el plano de la cabeza)
      const dB = alto(base, v.y, v.z), dH = alto(cab, v.y, v.z), s = dB - dH > 1e-4 ? dB / (dB - dH) : (dH > 0 ? 2 : -1);
      const g = cerca * liso(-0.75, -0.35, s) * (1 - liso(1.35, 1.6, s)); if (g <= 0.005) continue;
      const u1 = liso(-0.3, 0.4, s), u2 = liso(0.3, 1.1, s);
      const nuevo = new Map([[iS2, 1 - u1], [iN, Math.max(0, u1 - u2)], [iH, u2]]);
      const m = new Map(); for (let c = 0; c < 4; c++) { const w = we[i * 4 + c]; if (w > 0) m.set(jo[i * 4 + c], (m.get(jo[i * 4 + c]) || 0) + w * (1 - g)); }
      for (const [j, w] of nuevo) if (w > 0) m.set(j, (m.get(j) || 0) + w * g);
      const top = [...m].sort((x, y) => y[1] - x[1]).slice(0, 4), su = top.reduce((x, [, w]) => x + w, 0) || 1;
      for (let c = 0; c < 4; c++) { jo[i * 4 + c] = top[c] ? top[c][0] : 0; we[i * 4 + c] = top[c] ? top[c][1] / su : 0; }
      tocados++; const k = Math.round(Math.min(1.4, Math.max(-0.4, s)) * 5) / 5; hist[k] = (hist[k] || 0) + 1;
    }
    JO.setArray(jo); WE.setArray(we);
  }
  log('nuca: piel del cuello repartida en', tocados, 'puntos; por altura en el cuello', JSON.stringify(hist));
  return { N0, N1, H0, H1 };
}
