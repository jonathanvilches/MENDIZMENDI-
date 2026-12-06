// LA ESPALDA DEL PELOTARI NUEVO, EN V (6 dic 2026, el autor: «el personaje actual tiene más músculo en el riñón, en la parte
// de los riñones, que en la parte de la espalda, que en la musculatura de la espalda»). La malla de Meshy tiene el tronco como
// un barril: a la altura de los riñones es casi tan ancho como en los hombros y abulta por detrás y por los lados, y la
// espalda alta —dorsales y trapecio— queda plana. Al cargar el modelo, en la postura con que se pegó la piel, cada punto del
// tronco se acerca o se aleja del eje de la columna según su altura:
//  · en los riñones (de la cadera a algo más de un tercio del tronco), la cintura un 14 % más estrecha y la parte de atrás un
//    16 % más plana;
//  · en la espalda alta (de la mitad a los omóplatos), los dorsales un 9 % más anchos y la espalda un 11 % más llena por detrás.
// Los brazos, el cuello y las piernas no se tocan (lo que pesa en sus huesos). Las normales se quedan como estaban: el
// cambio es suave y, recalculadas, salían costuras en los cortes de la textura.
import * as THREE from 'three';

const liso = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// (una campana de a a d que vale 1 entre b y c)
const campana = (h, a, b, c, d) => h <= a || h >= d ? 0 : h < b ? liso((h - a) / (b - a)) : h > c ? 1 - liso((h - c) / (d - c)) : 1;

export function espaldaEnV(mesh) {
  const g = mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = mesh.skeleton;
  if (!pos || !si || !sw || !sk || g.userData?.espaldaV != null || globalThis.__sinEspaldaV) return false;
  const idx = {}; sk.bones.forEach((b, i) => { idx[b.name.replace(/^mixamorig:?/, '')] = i; });
  const P = (n) => idx[n] == null ? null : new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[idx[n]].clone().invert());
  const cad = P('Hips'), hi = P('LeftArm'), hd = P('RightArm'), sp = [P('Spine'), P('Spine1'), P('Spine2')].filter(Boolean);
  if (!cad || !hi || !hd || !sp.length) return false;
  const y0 = cad.y, y1 = (hi.y + hd.y) / 2, alto = y1 - y0; if (!(alto > 0)) return false;
  // (el eje de la columna a cada altura: x en medio de los hombros; z, el de los huesos de la espalda)
  const ejes = [cad, ...sp].sort((a, b) => a.y - b.y), xc = (hi.x + hd.x) / 2;
  const zEje = (y) => { if (y <= ejes[0].y) return ejes[0].z; for (let i = 1; i < ejes.length; i++) if (y <= ejes[i].y) { const u = (y - ejes[i - 1].y) / (ejes[i].y - ejes[i - 1].y); return ejes[i - 1].z + (ejes[i].z - ejes[i - 1].z) * u; } return ejes[ejes.length - 1].z; };
  // (hacia dónde mira: la punta del pie, por delante del tobillo)
  const pie = P('LeftFoot'), punta = P('LeftToeBase'), frente = pie && punta && punta.z < pie.z ? -1 : 1;
  // (lo que no es tronco: brazos, cuello y cabeza, piernas)
  const fuera = new Set(Object.entries(idx).filter(([n]) => /(Arm|ForeArm|Hand|Neck|Head|UpLeg|Leg|Foot|Toe|Deltoid)/.test(n)).map(([, i]) => i));
  const bind = mesh.bindMatrix, inv = mesh.bindMatrixInverse, v = new THREE.Vector3(); let n = 0;
  for (let i = 0; i < pos.count; i++) {
    let wf = 0; for (let k = 0; k < 4; k++) if (fuera.has(si.getComponent(i, k))) wf += sw.getComponent(i, k);
    if (wf > 0.35) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(bind);
    const h = (v.y - y0) / alto; if (h < -0.05 || h > 1.02) continue;
    const k = 1 - wf / 0.35, rin = campana(h, -0.02, 0.1, 0.32, 0.5) * k, alta = campana(h, 0.42, 0.58, 0.82, 0.98) * k;
    if (!rin && !alta) continue;
    const zc = zEje(v.y), atras = (v.z - zc) * frente < 0;
    const sx = 1 - 0.14 * rin + 0.09 * alta, sz = atras ? 1 - 0.16 * rin + 0.11 * alta : 1 - 0.05 * rin;
    v.x = xc + (v.x - xc) * sx; v.z = zc + (v.z - zc) * sz;
    v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); n++;
  }
  pos.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); g.userData = { ...(g.userData || {}), espaldaV: n };
  return n;
}
