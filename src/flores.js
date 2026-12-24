// Flores de prado: tallo, hojas y pétalos, plantadas en la tierra. Pocos triángulos, que hay miles.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const VERDE = '#5f8f45',
  /** Diente de león, amapola, margarita y lavanda. */
  TIPOS = [
    { pet: '#f2c14a', cen: '#c98a22', n: 9, l: 0.085, w: 0.042, sube: 0.018 },
    { pet: '#d9402f', cen: '#26201d', n: 5, l: 0.095, w: 0.12, sube: 0.075 },
    { pet: '#fbf7ea', cen: '#efb62c', n: 10, l: 0.1, w: 0.036, sube: 0.012 },
    { espiga: 1, pet: '#9a7fd6', cen: '#7f63c4' },
  ];
/** Triángulos sueltos: cada pétalo u hoja es un rombo doblado por el nervio. */
const rombos = L => {
  const P = [];
  for (const [o, d, w, sube] of L) {
    // o: arranque · d: hacia dónde · w: medio ancho · sube: cuánto se levanta la punta
    const l = Math.hypot(d[0], d[2]) || 1,
      n = [-d[2] / l, d[0] / l],
      m = [o[0] + d[0] * 0.55, o[1] + d[1] * 0.55 + sube * 0.4, o[2] + d[2] * 0.55],
      a = [m[0] + n[0] * w, m[1] + w * 0.3, m[2] + n[1] * w],
      b = [m[0] - n[0] * w, m[1] + w * 0.3, m[2] - n[1] * w],
      t = [o[0] + d[0], o[1] + d[1] + sube, o[2] + d[2]];
    P.push(...o, ...a, ...t, ...o, ...t, ...b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
};
const suelta = g => {
  const o = g.index ? g.toNonIndexed() : g;
  o.deleteAttribute('uv');
  return o;
};
/** Piezas de una flor de unos 30 cm, con el pie enterrado: [geometría, color]. */
export function piezas(k) {
  const T = TIPOS[k % 4],
    alto = 0.27,
    tallo = suelta(new THREE.CylinderGeometry(0.007, 0.012, alto + 0.08, 4, 1, true).translate(0, (alto - 0.08) / 2, 0)),
    hojas = rombos([
      [[0, 0.01, 0], [0.1, 0.09, 0.03], 0.022, 0.01],
      [[0, 0.03, 0], [-0.09, 0.1, -0.05], 0.02, 0.01],
      [[0, 0.0, 0], [0.01, 0.07, -0.11], 0.02, 0.01],
    ]),
    verde = mergeGeometries([tallo, hojas]);
  if (T.espiga) {
    const G = [0, 1, 2, 3, 4, 5].map(i =>
      suelta(
        new THREE.OctahedronGeometry(0.03 - i * 0.0028, 0)
          .scale(1, 1.15, 1)
          .rotateY(i)
          .translate(Math.sin(i * 2.4) * 0.008, alto - 0.05 + i * 0.034, Math.cos(i * 2.4) * 0.008),
      ),
    );
    return [
      [verde, VERDE],
      [mergeGeometries(G.filter((_, i) => i % 2)), T.pet],
      [mergeGeometries(G.filter((_, i) => i % 2 === 0)), T.cen],
    ];
  }
  const pet = rombos(
      Array.from({ length: T.n }, (_, i) => {
        const a = (i / T.n) * Math.PI * 2;
        return [[0, alto, 0], [Math.cos(a) * T.l, 0, Math.sin(a) * T.l], T.w, T.sube];
      }),
    ),
    cen = suelta(new THREE.OctahedronGeometry(0.03, 0).scale(1, 0.6, 1).translate(0, alto + 0.012, 0));
  return [
    [verde, VERDE],
    [pet, T.pet],
    [cen, T.cen],
  ];
}
/** La misma flor en una sola geometría con colores, para repartirla a miles. */
export function florGeo(k) {
  const c = new THREE.Color();
  return mergeGeometries(
    piezas(k).map(([g, h]) => {
      const n = g.attributes.position.count,
        a = new Float32Array(n * 3);
      c.set(h);
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      return g;
    }),
  );
}
const MT = {};
/** Una flor suelta para jardineras y parterres; al fundir el mapa se junta con las demás de su color. */
export function flor(k, x, y, z, s = 1, giro = 0) {
  const g = new THREE.Group();
  for (const [q, c] of piezas(k)) {
    q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2));
    const o = new THREE.Mesh(
      q,
      (MT[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide })),
    );
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  }
  g.position.set(x, y, z);
  g.rotation.set(Math.sin(giro * 3) * 0.16, giro, Math.cos(giro * 5) * 0.16);
  g.scale.setScalar(s);
  return g;
}
