// Modelos con detalle: personas, coches, tren, animales y barcas. Cada pieza se funde en una sola malla con colores por vértice.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mat, lbox as rbox, cyl, sphere, ltorus as torus, tube, group, canvasTex, glow, M } from './kit3d.js';
import { box, col, C, sign } from './build3d.js';
import { face, P as WHO } from './bust.js';
const tau = Math.PI * 2,
  FM = new Map();
const fm = m => {
  const r = m.roughness < 0.45 ? 0.32 : 0.8,
    k = m.metalness > 0.45 ? 0.7 : 0,
    i = r + '|' + k;
  if (!FM.has(i))
    FM.set(
      i,
      Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: k ? 0.36 : r, metalness: k }), {
        userData: { shared: true },
      }),
    );
  return FM.get(i);
};
/** ¿Se puede pasar su color a los vértices? Los materiales con dibujo, brillo propio o marcados como «own» se respetan. */
const plain = (m, one) =>
  m.isMeshStandardMaterial &&
  !m.map &&
  !m.transparent &&
  (!m.vertexColors || (one && m.userData.pelo)) &&
  !m.userData.own &&
  !m.alphaTest &&
  (one || m.side === THREE.FrontSide) &&
  m.emissive.getHex() === 0 &&
  !m.flatShading;
/** Funde en pocas mallas todo lo que cuelga de un grupo. Lo marcado con userData.live se queda aparte. */
export function fuse(root, one) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    by = new Map(),
    gone = [],
    c = new THREE.Color();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.live || Array.isArray(o.material) || !plain(o.material, one)) return;
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.live) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const pelo = o.material.userData.pelo && g.attributes.color.array;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const n = g.attributes.position.count,
      a = new Float32Array(n * 3);
    c.copy(o.material.color);
    for (let i = 0; i < n; i++) {
      a[i * 3] = c.r;
      a[i * 3 + 1] = c.g;
      a[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(pelo || a, 3));
    const m = one ? ONE : fm(o.material),
      k = m.uuid + (one ? '' : o.castShadow);
    (by.get(k) || by.set(k, { m, s: o.castShadow, l: [] }).get(k)).l.push(g);
    gone.push(o);
  });
  for (const o of gone) o.removeFromParent();
  for (const { m, s, l } of by.values()) {
    const o = new THREE.Mesh(mergeGeometries(l), m);
    o.castShadow = s;
    o.receiveShadow = true;
    root.add(o);
  }
  return root;
}
const ONE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide });
const shade = (c, l) => '#' + new THREE.Color(c).offsetHSL(0, 0, l).getHexString();
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
/** Perfil lateral (z hacia delante, y arriba) extruido a lo ancho con cantos suaves. */
function side(pts, w, m, b = 0.07, holes) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => {
    if (p.length > 2) s.absarc(p[0], p[1], p[2], p[3], p[4], false);
    else i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]);
  });
  const g = new THREE.ExtrudeGeometry(s, {
    depth: w - b * 2,
    bevelEnabled: b > 0,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 2,
    curveSegments: 7,
  });
  g.translate(0, 0, -(w - b * 2) / 2);
  g.rotateY(-Math.PI / 2);
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
}

// ───── personas ─────
/** Quién viste qué. top: abrigo; leg: pantalón; extra: complemento. */
export const FOLKS = {
  amparo: { w: 'amparo', leg: '#3a4458', x: 'cinturon' },
  walter: { w: 'walter', leg: '#33415a', x: 'chaleco' },
  taller: { w: 'walter', leg: '#33415a', x: 'chaleco' },
  julia: { w: 'julia', leg: '#7a5a48', x: 'delantal', ac: '#ffffff' },
  farah: { w: 'farah', leg: '#2f3e4f', x: 'bata' },
  hertha: { w: 'hertha', leg: '#3a3150', x: 'bufanda', ac: '#e2574c' },
  omar: { w: 'omar', leg: '#24262e', x: 'rayo' },
  cine: { w: 'candela', leg: '#3a1f33', x: 'pajarita' },
  barberia: { w: 'kelvin', leg: '#22314f', x: 'delantal', ac: '#2f6fbf' },
  gasolinera: { w: 'becky', leg: '#4a3a2a', x: 'peto' },
  cafeteria: { w: 'celsa', leg: '#33201c', x: 'delantal', ac: '#f4efe4' },
  escuela: { w: 'pascual', leg: '#5a4a38', x: 'pajarita' },
  deposito: { w: 'newton', leg: '#2b2f3f', x: 'botones' },
  bazar: { w: 'simon', leg: '#2b2436', x: 'bufanda', ac: '#efb62c' },
  bruno: { w: 'bruno', leg: '#22283a', x: 'botones' },
  nerea: { w: 'nerea', leg: '#2b3547', x: 'bufanda', ac: '#efb62c' },
  v1: { w: 'v1', leg: '#3b4452', x: 'botones' },
  v2: { w: 'v2', leg: '#2f2a3a', x: 'bolso' },
  v3: { w: 'v3', leg: '#46506a', x: 'bufanda', ac: '#c7362c' },
  v4: { w: 'v4', leg: '#5a4a3a', x: 'botones' },
  v5: { w: 'v5', leg: '#33415a', x: 'bolso' },
  v6: { w: 'v6', leg: '#22262e', x: 'cremallera' },
  v7: { w: 'v7', leg: '#22262e', x: 'botones' },
  v8: { w: 'v8', leg: '#4a3f5a', x: 'cremallera' },
  w1: { w: 'w1', leg: '#33415a', x: 'delantal', ac: '#c7362c' },
  w2: { w: 'w2', leg: '#22262e', x: 'delantal', ac: '#f4efe4' },
  w3: { w: 'w3', leg: '#5a4a6a', x: 'delantal', ac: '#fff6ea' },
  w4: { w: 'w4', leg: '#4a3f33', x: 'peto' },
  w5: { w: 'w5', leg: '#33415a', x: 'bolso' },
};
const torso = t => {
  const o = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0, 0.36],
        [0.215, 0.36],
        [0.222, 0.4],
        [0.195, 0.6],
        [0.178, 0.76],
        [0.15, 0.86],
        [0.09, 0.925],
        [0, 0.93],
      ].map(p => new THREE.Vector2(...p)),
      16,
    ),
    t,
  );
  o.scale.z = 0.8;
  o.castShadow = true;
  return o;
};
/** Radio del cuerpo a cada altura, para que lo que lleva encima lo siga de verdad. */
const RT = [
  [0.36, 0.215],
  [0.4, 0.222],
  [0.6, 0.195],
  [0.76, 0.178],
  [0.86, 0.15],
  [0.925, 0.09],
];
const radio = y => {
  for (let i = 1; i < RT.length; i++)
    if (y <= RT[i][0]) {
      const [a, b] = [RT[i - 1], RT[i]],
        t = Math.max(0, (y - a[0]) / (b[0] - a[0]));
      return a[1] + (b[1] - a[1]) * t;
    }
  return 0.08;
};
/** Paño que sigue la curva del cuerpo. w(y): medio ancho · y0, y1: de dónde a dónde · x: descentrado · d: cuánto se separa. */
function pano(m, w, y0, y1, d = 0.012, x = 0, filas = 8, cols = 8) {
  const P = [],
    I = [],
    pon = (s, y, e) => {
      const r = radio(y),
        a = (x + s * w(y)) / r,
        R = r + e;
      P.push(Math.sin(a) * R, y, Math.cos(a) * R * 0.8 + e * 0.2);
    },
    n = cols + 3;
  // el borde vuelve hacia el cuerpo, para que no se vea el canto al aire
  for (let i = 0; i <= filas + 2; i++) {
    const f = clamp01((i - 1) / filas),
      y = y0 + (y1 - y0) * f,
      fuera = i === 0 || i === filas + 2;
    for (let j = 0; j < n; j++) pon(clamp01((j - 1) / cols) * 2 - 1, y, fuera || j === 0 || j === n - 1 ? -0.004 : d);
    if (i <= filas + 1)
      for (let j = 0; j < n - 1; j++) {
        const k = i * n + j;
        I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, m);
  o.castShadow = true;
  return o;
}
const clamp01 = v => Math.min(1, Math.max(0, v));
/** Franja que da la vuelta al cuerpo entre dos alturas. */
function franja(m, y0, y1, d = 0.007) {
  const o = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [radio(y0) - 0.01, y0],
        [radio(y0) + d, y0 + 0.004],
        [radio((y0 + y1) / 2) + d, (y0 + y1) / 2],
        [radio(y1) + d, y1 - 0.004],
        [radio(y1) - 0.01, y1],
      ].map(p => new THREE.Vector2(...p)),
      24,
    ),
    m,
  );
  o.scale.z = 0.8;
  o.castShadow = true;
  return o;
}
/** Asa de mochila: una cinta acolchada que sale de arriba, pasa por el hombro, baja pegada al pecho y vuelve por debajo del brazo. */
function asa(s, cuero, forro) {
  // ángulo alrededor del cuerpo (0 = pecho, ±π = espalda) y altura
  const K = [
      [2.55, 0.8],
      [2.3, 0.868],
      [1.6, 0.893],
      [0.86, 0.862],
      [0.62, 0.77],
      [0.68, 0.67],
      [0.95, 0.585],
      [1.5, 0.52],
      [2.1, 0.475],
      [2.8, 0.45],
    ],
    N = 44,
    cu = new THREE.CatmullRomCurve3(K.map(([a, y]) => new THREE.Vector3(a, y, 0))),
    en = (a, y, d) => {
      const r = radio(y) + d;
      return new THREE.Vector3(s * Math.sin(a) * r, y + d * (y > 0.8 ? 0.7 : 0), Math.cos(a) * r * (0.8 + d * 0.8));
    },
    cinta = (w, d1, d2, m, t0, t1) => {
      const P = [],
        I = [];
      for (let i = 0; i <= N; i++) {
        const t = t0 + ((t1 - t0) * i) / N,
          c = cu.getPoint(t),
          e = cu.getPoint(Math.min(1, t + 0.01)),
          c0 = t + 0.01 > 1 ? cu.getPoint(t - 0.01) : c,
          p = en(c0.x, c0.y, d1),
          q = en(e.x, e.y, d1),
          T = q.sub(p).normalize(),
          o = en(c.x, c.y, d1),
          n = en(c.x, c.y, d2).sub(o),
          l = new THREE.Vector3()
            .crossVectors(T, n)
            .normalize()
            .multiplyScalar(w / 2);
        // sección: dos cantos y un lomo algo abombado
        for (const [u, v] of [
          [-1, 0],
          [-1, 0.7],
          [-0.6, 1],
          [0.6, 1],
          [1, 0.7],
          [1, 0],
        ])
          P.push(o.x + l.x * u + n.x * v, o.y + l.y * u + n.y * v, o.z + l.z * u + n.z * v);
        if (i < N)
          for (let j = 0; j < 5; j++) {
            const k = i * 6 + j;
            I.push(...(s < 0 ? [k, k + 6, k + 1, k + 1, k + 6, k + 7] : [k, k + 1, k + 6, k + 1, k + 7, k + 6]));
          }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      const o = new THREE.Mesh(g, m);
      o.castShadow = true;
      return o;
    },
    h = en(0.64, 0.705, 0.024),
    heb = rbox(0.056, 0.03, 0.012, M.brass, 0, 0, 0, 0.004);
  heb.position.copy(h);
  heb.rotation.y = s * 0.7;
  return [cinta(0.056, -0.004, 0.022, forro, 0, 0.56), cinta(0.03, -0.004, 0.014, cuero, 0.54, 1), heb];
}
const leg = (m, boot, x) => {
  const g = group(cyl(0.068, 0.062, 0.36, m, 0, -0.38, 0, 9), rbox(0.115, 0.1, 0.2, boot, 0, -0.44, 0.03, 0.045));
  g.position.set(x, 0.44, 0);
  return g;
};
const arm = (m, sk, s) => {
  const g = group(
    sphere(0.066, m, 0, 0, 0, 9),
    cyl(0.056, 0.05, 0.32, m, 0, -0.33, 0, 9),
    cyl(0.054, 0.056, 0.05, mat(shade('#' + m.color.getHexString(), -0.1), 0.8), 0, -0.36, 0, 9),
    sphere(0.055, sk, 0, -0.4, 0.008, 9),
  );
  g.position.set(s * 0.19, 0.83, 0);
  g.rotation.z = s * 0.16;
  return g;
};
/** Un muñeco completo, articulado. g.limbs = { L, R, A, B }. */
export function person(id) {
  const o = FOLKS[id],
    w = WHO[o.w],
    t = mat(w.top, 0.85),
    sk = mat(w.skin, 0.65),
    l = mat(o.leg, 0.85),
    boot = mat('#2a2420', 0.6),
    dk = mat(shade(w.top, -0.12), 0.85),
    ac = mat(o.ac || '#efb62c', 0.75),
    F = 0.165;
  const L = leg(l, boot, -0.088),
    R = leg(l, boot, 0.088),
    A = arm(t, sk, -1),
    B = arm(t, sk, 1),
    hd = face(o.w, 0.34, false);
  hd.scale.setScalar(0.292);
  hd.position.y = 1.075;
  const bd = group(
    torso(t),
    hd,
    at(torus(0.105, 0.028, dk), 0, 0.905, 0, Math.PI / 2),
    at(torus(0.2, 0.018, dk), 0, 0.385, 0, Math.PI / 2),
  );
  bd.children.at(-1).scale.y = 0.82;
  const btn = [0.5, 0.62, 0.74].map(y => sphere(0.014, M.brass, 0, y, F - (y - 0.5) * 0.07, 6));
  const X = {
    botones: () => [btn, [-1, 1].map(s => at(rbox(0.09, 0.02, 0.02, dk, 0, 0, 0, 0.008), s * 0.11, 0.52, F - 0.03, 0, s * 0.5))],
    cremallera: () => [
      franja(dk, 0.6, 0.665),
      pano(dk, () => 0.016, 0.385, 0.885, 0.009, 0, 14, 2),
      pano(C.metal, () => 0.006, 0.39, 0.88, 0.013, 0, 14, 2),
      rbox(0.016, 0.034, 0.01, C.metal, 0, 0.8, 0.148, 0.004),
      [-1, 1].map(s => pano(dk, () => 0.045, 0.49, 0.512, 0.008, s * 0.12, 2, 4)),
    ],
    bufanda: () => [
      at(torus(0.12, 0.048, ac), 0, 0.915, 0.01, Math.PI / 2),
      pano(ac, () => 0.046, 0.6, 0.9, 0.024, 0.065, 8, 4),
      pano(mat(shade(o.ac || '#efb62c', -0.1)), () => 0.046, 0.615, 0.63, 0.027, 0.065, 1, 4),
    ],
    delantal: () => [
      // falda, peto, cinta a la cintura y tirantes al cuello
      pano(ac, y => 0.15 - (y - 0.385) * 0.12, 0.385, 0.575, 0.012),
      pano(ac, y => 0.1 - (y - 0.565) * 0.12, 0.565, 0.775, 0.013),
      franja(ac, 0.558, 0.58, 0.011),
      pano(mat(shade(o.ac || '#fff', -0.12)), () => 0.06, 0.505, 0.518, 0.016, 0, 1, 6),
      [-1, 1].map(s =>
        tube(
          [
            [s * 0.074, 0.77, 0.134],
            [s * 0.088, 0.85, 0.094],
            [s * 0.075, 0.915, 0.02],
            [s * 0.03, 0.925, -0.06],
          ],
          0.009,
          ac,
          10,
        ),
      ),
    ],
    cinturon: () => [
      at(torus(0.208, 0.026, C.wood), 0, 0.5, 0, Math.PI / 2),
      rbox(0.05, 0.05, 0.03, M.brass, 0, 0.475, F + 0.01, 0.01),
      rbox(0.1, 0.13, 0.07, C.wood, 0.17, 0.36, 0.09, 0.02),
      cyl(0.012, 0.012, 0.14, M.red, 0.16, 0.44, 0.09, 6),
      cyl(0.012, 0.012, 0.12, M.yellow, 0.19, 0.44, 0.09, 6),
    ],
    chaleco: () => {
      const v = torso(mat('#f08a24', 0.8));
      v.scale.set(1.05, 0.96, 0.86);
      v.position.y = 0.022;
      return [v, [0.52, 0.66].map(y => at(torus(0.2 - (y - 0.52) * 0.09, 0.016, mat('#f2f2d8', 0.5)), 0, y, 0, Math.PI / 2))];
    },
    bata: () => [
      pano(C.white, () => 0.009, 0.385, 0.88, 0.01, 0, 12, 2),
      tube(
        [
          [-0.1, 0.9, 0.06],
          [-0.07, 0.74, 0.155],
          [0, 0.68, 0.165],
          [0.07, 0.74, 0.155],
          [0.1, 0.9, 0.06],
        ],
        0.012,
        C.dark,
        10,
      ),
      at(cyl(0.028, 0.028, 0.014, M.steel, 0, 0, 0, 10, 'z'), 0, 0.665, 0.175),
      rbox(0.07, 0.06, 0.012, C.white, -0.09, 0.68, 0.14, 0.01),
      box(0.03, 0.01, 0.01, M.red, -0.09, 0.71, 0.148),
    ],
    rayo: () => {
      const s = new THREE.Shape(
          [
            [0.02, 0.1],
            [-0.06, -0.01],
            [-0.012, -0.01],
            [-0.03, -0.1],
            [0.06, 0.02],
            [0.012, 0.02],
          ].map(p => new THREE.Vector2(...p)),
        ),
        q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), M.yellow);
      return [at(q, 0, 0.66, F - 0.02, -0.08), at(torus(0.12, 0.035, dk), 0, 0.89, -0.03, Math.PI / 2 - 0.3)];
    },
    pajarita: () => [
      [-1, 1].map(s => at(cyl(0.001, 0.035, 0.07, M.red, 0, 0, 0, 6), s * 0.035, 0.87, 0.12, 0, 0, ((s * Math.PI) / 2) * -1)),
      btn,
    ],
    peto: () => [
      pano(l, y => 0.125 - (y - 0.4) * 0.09, 0.385, 0.79, 0.012),
      [-1, 1].map(s =>
        tube(
          [
            [s * 0.07, 0.775, 0.132],
            [s * 0.088, 0.85, 0.09],
            [s * 0.078, 0.915, 0.0],
            [s * 0.05, 0.88, -0.1],
          ],
          0.014,
          l,
          10,
        ),
      ),
      pano(dk, () => 0.05, 0.6, 0.68, 0.016, 0, 3, 4),
      [-1, 1].map(s => sphere(0.014, M.brass, s * 0.068, 0.765, 0.142, 6)),
    ],
    bolso: () => [
      tube(
        [
          [0.15, 0.88, 0],
          [0.02, 0.7, 0.16],
          [-0.2, 0.46, 0.05],
        ],
        0.012,
        C.wood,
        8,
      ),
      rbox(0.09, 0.15, 0.2, C.wood, -0.235, 0.34, 0.02, 0.03),
      btn,
    ],
  }[o.x];
  bd.add(...X().flat(3));
  for (const q of [L, R, A, B, bd]) fuse(q, true);
  const g = group(L, R, A, B, bd);
  g.scale.setScalar(1.3);
  const out = group(g);
  out.limbs = { L, R, A, B };
  out.pose = (ph, k) => {
    const s = Math.sin(ph) * 0.62 * k;
    L.rotation.x = s;
    R.rotation.x = -s;
    A.rotation.x = -s * 0.8;
    B.rotation.x = s * 0.8;
  };
  return out;
}
/** Saludo o gesto suave cuando está quieto. */
export function idle(n, t, wave) {
  const { A, B } = n.limbs;
  A.rotation.x = Math.sin(t * 1.3) * 0.05;
  B.rotation.x = wave ? -2.7 : -Math.sin(t * 1.3) * 0.05;
  B.rotation.z = wave ? 0.25 + Math.sin(t * 9) * 0.3 : 0.16;
}
export function hero() {
  const own = (c, r) => {
      const m = mat(c, r);
      m.userData.own = true;
      return m;
    },
    co = own('#e8912d', 0.8),
    hat = own('#2f7f8c', 0.85),
    hm = own('#c7362c', 0.3),
    dk = mat('#2b3547', 0.8),
    sk = mat('#d9a47c', 0.65),
    boot = mat('#6b4426', 0.6),
    cw = mat('#c9741c', 0.8);
  const L = leg(dk, boot, -0.088),
    R = leg(dk, boot, 0.088),
    A = arm(co, sk, -1),
    B = arm(co, sk, 1),
    lamp = glow('#ffe2a8', 0);
  for (const q of [L, R]) fuse(q, true);
  const tl = group(
    cyl(0.028, 0.034, 0.15, M.yellow, 0, -0.42, 0.07, 10, 'z'),
    cyl(0.045, 0.032, 0.05, M.dark, 0, -0.42, 0.155, 10, 'z'),
    sphere(0.036, lamp, 0, -0.42, 0.172, 10),
  );
  tl.visible = false; // solo sale cuando hace falta de verdad
  B.add(tl);
  const hd = face('jan', 0.45, false);
  hd.scale.setScalar(0.292);
  hd.position.y = 1.075;
  fuse(hd, true);
  // casco de bici: alargado, con rejillas, visera corta y correas en uve
  const HC = [0, 1.175, -0.015],
    HR = [0.232, 0.232, 0.268],
    onH = (b, a, k = 1) => [
      HC[0] + Math.sin(b) * HR[0] * k,
      HC[1] + Math.cos(b) * Math.cos(a) * HR[1] * k,
      HC[2] + Math.cos(b) * Math.sin(a) * HR[2] * k,
    ],
    arc = (b, a0, a1, r, q, k = 1) =>
      tube(
        [0, 1, 2, 3, 4, 5, 6].map(i => onH(b, a0 + ((a1 - a0) * i) / 6, k)),
        r,
        q,
        12,
      );
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 16, 0, tau, 0, 1.52), hm);
  shell.scale.set(...HR);
  shell.position.set(...HC);
  const hx = group(
    [-0.62, -0.31, 0, 0.31, 0.62].map(b => [
      arc(b, 0.42, 1.02, 0.017, M.dark, 1),
      arc(b, -0.22, 0.2, 0.017, M.dark, 1),
      arc(b, -1.02, -0.44, 0.017, M.dark, 1),
    ]),
    (() => {
      const t = torus(1, 0.05, M.dark);
      t.rotation.x = Math.PI / 2;
      const g = group(t);
      g.scale.set(HR[0], 0.25, HR[2]);
      g.position.set(0, 1.186, HC[2]);
      return g;
    })(),
    at(rbox(0.25, 0.016, 0.1, M.dark, 0, 0, 0, 0.008), 0, 1.195, 0.285, 0.16),
    [-1, 1].map(s => [
      tube(
        [
          [s * 0.222, 1.18, 0.08],
          [s * 0.2, 1.05, 0.045],
          [s * 0.13, 0.955, 0.075],
          [0, 0.93, 0.1],
        ],
        0.009,
        M.dark,
        10,
      ),
      tube(
        [
          [s * 0.222, 1.18, -0.1],
          [s * 0.2, 1.05, 0.045],
        ],
        0.009,
        M.dark,
        4,
      ),
    ]),
  );
  fuse(hx, true);
  const bk = group(shell, hx);
  bk.rotation.x = 0.1;
  bk.position.set(0, 0.006, -0.1 * 1.175 + 0.012);
  const helmet = group(bk);
  // casco de la minimoto: abierto por delante, con pantalla y franja
  const JR = 0.252,
    jc = (p, l, a, b, q) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(JR, 30, 14, p, l, a, b), q);
      s.position.set(0, 1.165, -0.01);
      return s;
    },
    W2 = 1.02,
    side2 = hm.clone();
  side2.side = THREE.DoubleSide;
  side2.userData = { own: true };
  const smoke = new THREE.MeshStandardMaterial({
    color: '#27384a',
    roughness: 0.08,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const edge = s =>
      tube(
        [0, 1, 2, 3, 4, 5, 6].map(i => {
          const th = 1.2 + (i / 6) * 0.98,
            ph = Math.PI / 2 + s * W2;
          return [
            -JR * Math.cos(ph) * Math.sin(th) * 1.01,
            1.165 + JR * Math.cos(th) * 1.01,
            -0.01 + JR * Math.sin(ph) * Math.sin(th) * 1.01,
          ];
        }),
        0.013,
        M.dark,
        12,
      ),
    jd = group(
      edge(1),
      edge(-1),
      tube(
        [-6, -4, -2, 0, 2, 4, 6].map(i => {
          const ph = Math.PI / 2 + (i / 6) * W2;
          return [
            -JR * Math.cos(ph) * Math.sin(1.2) * 1.01,
            1.165 + JR * Math.cos(1.2) * 1.01,
            -0.01 + JR * Math.sin(ph) * Math.sin(1.2) * 1.01,
          ];
        }),
        0.013,
        M.dark,
        16,
      ),
      [-0.045, 0.045].map(x =>
        tube(
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
            const a = 1.12 - (i / 8) * 2.7,
              r = Math.sqrt(JR * JR - x * x) * 1.004;
            return [x, 1.165 + Math.cos(a) * r, -0.01 + Math.sin(a) * r];
          }),
          0.011,
          C.white,
          20,
        ),
      ),
      [-1, 1].map(s => at(cyl(0.03, 0.03, 0.02, M.steel, 0, 0, 0, 12), s * 0.243, 1.2, 0.05, 0, 0, Math.PI / 2)),
    );
  fuse(jd, true);
  const jet = group(
    jc(0, tau, 0, 1.2, side2),
    jc(Math.PI / 2 + W2, tau - 2 * W2, 1.2, 0.98, side2),
    jd,
    (() => {
      const v = jc(Math.PI / 2 - W2 - 0.05, 2 * W2 + 0.1, 1.12, 0.52, smoke);
      v.scale.setScalar(1.05);
      v.position.y -= 0.008;
      return v;
    })(),
  );
  // gorro de lana: copa alta, vuelta acanalada y un pompón
  const dome = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.206, 1.2],
          [0.211, 1.26],
          [0.2, 1.33],
          [0.168, 1.392],
          [0.115, 1.436],
          [0.055, 1.456],
          [0, 1.46],
        ].map(p => new THREE.Vector2(...p)),
        28,
      ),
      hat,
    ),
    band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 4, true), hat);
  {
    const P = band.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const a = Math.atan2(P.getX(i), P.getZ(i)),
        v = P.getY(i) + 0.5,
        r = 0.206 + 0.02 * Math.sin(Math.PI * (0.12 + v * 0.76)) + 0.0045 * Math.cos(a * 32);
      P.setXYZ(i, Math.sin(a) * r, 1.182 + v * 0.088, Math.cos(a) * r);
    }
    band.geometry.computeVertexNormals();
  }
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 16), C.white);
  {
    const P = pom.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const k = 1 + 0.09 * Math.sin(P.getX(i) * 190) * Math.cos(P.getY(i) * 170 + P.getZ(i) * 210);
      P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k);
    }
    pom.geometry.computeVertexNormals();
    pom.position.y = 1.5;
  }
  const cap = group(dome, band, pom);
  cap.position.set(0, 0, -0.012);
  // mochila: lona azul, tapa, bolsillo, correas de cuero con hebilla y la esterilla enrollada debajo
  const lona = mat('#3c6a86', 0.85),
    lona2 = mat('#2f556d', 0.85),
    cuero = mat('#7a4a2a', 0.7);
  const pack = group(
    rbox(0.3, 0.33, 0.16, lona, 0, 0.51, -0.235, 0.055),
    rbox(0.315, 0.105, 0.19, lona2, 0, 0.775, -0.232, 0.045),
    rbox(0.22, 0.15, 0.06, lona2, 0, 0.545, -0.325, 0.025),
    [-1, 1].map(s => [
      rbox(0.028, 0.17, 0.012, cuero, s * 0.09, 0.66, -0.327, 0.004),
      rbox(0.042, 0.036, 0.014, M.brass, s * 0.09, 0.69, -0.334, 0.005),
      rbox(0.06, 0.17, 0.09, lona2, s * 0.165, 0.53, -0.235, 0.025),
    ]),
    at(torus(0.035, 0.01, cuero, 0, 0, 0, false, Math.PI), 0, 0.875, -0.225),
    cyl(0.056, 0.056, 0.3, mat('#a8433a', 0.9), 0, 0.455, -0.25, 16, 'x'),
    [-1, 1].map(s => [
      cyl(0.035, 0.035, 0.304, mat('#c46a5e', 0.9), 0, 0.455, -0.25, 12, 'x'),
      at(torus(0.06, 0.009, cuero, 0, 0, 0, false), s * 0.085, 0.455, -0.25, 0, Math.PI / 2),
    ]),
    [-1, 1].map(s => asa(s, cuero, lona2)),
  );
  pack.position.z = 0.034;
  fuse(pack, true);
  const front = group(
    box(0.014, 0.46, 0.012, M.brass, 0, 0.41, 0.166),
    [-1, 1].map(s => [at(rbox(0.1, 0.09, 0.02, cw, 0, 0, 0, 0.01), s * 0.105, 0.43, 0.142, 0, s * 0.5)]),
    rbox(0.1, 0.06, 0.02, mat('#2f7f8c'), -0.085, 0.7, 0.13, 0.01),
    at(torus(0.115, 0.04, mat('#a8433a', 0.9)), 0, 0.905, 0.005, Math.PI / 2),
  );
  fuse(front, true);
  const body = group(L, R, torso(co), A, B, hd, cap, helmet, jet, pack, front);
  body.scale.setScalar(1.3);
  body.traverse(o => {
    o.castShadow = true;
  });
  const g = group(body);
  g.parts = { L, R, A, B, lamp, body, cap, helmet, jet, tl, mats: { co, hat, hm } };
  return g;
}

// ───── coches ─────
let PLT;
const plate = () =>
  (PLT ||= new THREE.MeshStandardMaterial({
    roughness: 0.6,
    map: canvasTex(256, 64, x => {
      x.fillStyle = '#f4f0e2';
      x.fillRect(0, 0, 256, 64);
      x.fillStyle = '#1f5f9e';
      x.fillRect(0, 0, 26, 64);
      x.strokeStyle = '#26303c';
      x.lineWidth = 5;
      x.strokeRect(2, 2, 252, 60);
      x.fillStyle = '#1c222c';
      x.font = '700 48px "Barlow Condensed"';
      x.textAlign = 'center';
      x.fillText('2210 VSI', 142, 49);
    }),
  }));
const glassM = new THREE.MeshStandardMaterial({
  color: '#1d2b38',
  roughness: 0.08,
  metalness: 0.1,
  transparent: true,
  opacity: 0.62,
});
const WH = 0.355;
function tyre(x, z) {
  return group(
    cyl(WH, WH, 0.22, M.black, x, WH, z, 16, 'x'),
    cyl(0.21, 0.21, 0.236, M.steel, x, WH, z, 12, 'x'),
    cyl(0.07, 0.07, 0.26, C.dark, x, WH, z, 8, 'x'),
    [0, 1, 2, 3, 4].map(i => {
      const b = box(0.246, 0.1, 0.03, C.dark, 0, 0.08, 0);
      const g = group(b);
      g.position.set(x, WH, z);
      g.rotation.x = (i * tau) / 5;
      return g;
    }),
  );
}
const KIND = {
  turismo: {
    r: [-0.9, -0.78, 0.2, 0.42],
    b: [
      [-2, 0.72],
      [-1.92, 0.93],
      [-1.22, 0.98],
      [0.86, 0.96],
      [1.72, 0.88],
      [1.95, 0.74],
    ],
    g: [
      [-1.36, 0.95],
      [-0.86, 1.46],
      [0.24, 1.48],
      [0.92, 0.94],
    ],
  },
  familiar: {
    r: [-1.72, -1.62, 0.2, 0.42],
    b: [
      [-2, 0.72],
      [-1.96, 0.96],
      [0.86, 0.96],
      [1.72, 0.88],
      [1.95, 0.74],
    ],
    g: [
      [-1.9, 0.95],
      [-1.68, 1.5],
      [0.24, 1.5],
      [0.92, 0.94],
    ],
  },
  redondo: {
    r: [-0.7, -0.5, 0.22, 0.42],
    b: [
      [-1.86, 0.62],
      [-1.68, 0.86],
      [-1.2, 0.98],
      [0.75, 0.95],
      [1.5, 0.86],
      [1.82, 0.62],
    ],
    g: [
      [-1.42, 0.92],
      [-0.98, 1.32],
      [-0.5, 1.52],
      [0.2, 1.52],
      [0.62, 1.3],
      [0.86, 0.92],
    ],
  },
  camioneta: {
    r: [-0.42, -0.36, 0.3, 0.5],
    b: [
      [-2.1, 0.94],
      [-0.55, 0.96],
      [0.92, 0.98],
      [1.78, 0.9],
      [1.98, 0.74],
    ],
    g: [
      [-0.55, 0.94],
      [-0.44, 1.52],
      [0.32, 1.52],
      [0.96, 0.96],
    ],
  },
};
/** Quien conduce: cabeza, hombros y brazos al volante. */
function conductor(driver, y = 0, z = 0) {
  const h = face(driver, 0.3, false);
  h.scale.setScalar(0.215);
  h.position.set(-0.36, 1.235, -0.14);
  const ro = mat(WHO[driver].top),
    sh = sphere(0.2, ro, -0.36, 0.93, -0.16, 14);
  sh.scale.set(1.05, 0.72, 0.7);
  const g = group(
    h,
    sh,
    [-1, 1].map(k => [
      tube(
        [
          [-0.36 + k * 0.17, 0.99, -0.13],
          [-0.36 + k * 0.21, 0.99, 0.12],
          [-0.36 + k * 0.13, 1.12, 0.33],
        ],
        0.045,
        ro,
        8,
      ),
      sphere(0.045, mat(WHO[driver].skin || '#e0b08a'), -0.36 + k * 0.125, 1.14, 0.36, 8),
    ]),
  );
  g.position.set(0, y, z);
  return g;
}
export function car(c, x = 0, z = 0, r = 0, { kind = 'turismo', hl, tl, driver, lema = 'REPARTO' } = {}) {
  const p = mat(c, 0.28, 0.15),
    ch = M.steel,
    W = 1.68,
    g = new THREE.Group(),
    H = hl || mat('#fff3d0', 0.3),
    T = tl || mat('#c7362c', 0.3);
  if (kind === 'furgon') {
    g.add(
      // caja y morro en una pieza; la cabina va encima, abierta y con cristales
      side(
        [
          [-2.05, 0.36],
          [-2.05, 1.95],
          [0.36, 1.98],
          [0.42, 1.12],
          [1.42, 1.1],
          [1.9, 0.98],
          [2, 0.72],
          [2, 0.36],
          [1.68, 0.36],
          [1.25, 0.36, 0.43, 0, Math.PI],
          [-0.82, 0.36],
          [-1.25, 0.36, 0.43, 0, Math.PI],
        ],
        1.76,
        p,
        0.08,
      ),
      box(0.02, 1.35, 0.03, C.dark, 0, 0.5, -2.13),
      [-1, 1].map(k => [
        box(0.02, 0.05, 2.2, ch, k * 0.89, 1.02, -0.75),
        // puerta, tirador y retrovisor
        box(0.012, 0.62, 0.018, C.dark, k * 0.882, 0.46, 0.46),
        box(0.012, 0.5, 0.018, C.dark, k * 0.882, 0.6, 1.36),
        rbox(0.03, 0.035, 0.16, ch, k * 0.892, 0.92, 0.6, 0.01),
        rbox(0.06, 0.2, 0.12, C.dark, k * 0.98, 1.2, 1.3, 0.02),
        tube(
          [
            [k * 0.8, 1.16, 1.34],
            [k * 0.96, 1.28, 1.3],
          ],
          0.012,
          C.dark,
          1,
        ),
      ]),
      // techo de la cabina
      side(
        [
          [0.3, 1.9],
          [0.3, 1.99],
          [0.92, 1.97],
          [1.06, 1.88],
        ],
        1.66,
        p,
        0.05,
      ),
      // salpicadero, volante y asientos
      box(1.56, 0.04, 0.95, mat('#2c2a2e', 0.9), 0, 1.08, 0.9),
      rbox(1.5, 0.13, 0.24, mat('#33363d', 0.85), 0, 1.1, 1.3, 0.04),
      at(torus(0.16, 0.02, C.dark, 0, 0, 0, false), -0.36, 1.28, 1.12, -0.6),
      [-0.36, 0.36].map(k => rbox(0.5, 0.52, 0.13, mat('#5a4a3f'), k, 1.1, 0.5, 0.05)),
      // limpiaparabrisas
      [-0.3, 0.34].map(x =>
        tube(
          [
            [x, 1.13, 1.47],
            [x + 0.36, 1.24, 1.42],
          ],
          0.009,
          C.dark,
          1,
        ),
      ),
    );
    const vi = side(
      [
        [0.44, 1.1],
        [0.44, 1.92],
        [1.0, 1.92],
        [1.47, 1.1],
      ],
      1.52,
      glassM,
      0.02,
    );
    vi.castShadow = false;
    g.add(
      vi,
      [-1, 1].map(k => [
        tube(
          [
            [k * 0.76, 1.08, 1.48],
            [k * 0.74, 1.93, 0.99],
          ],
          0.045,
          p,
          1,
        ),
        tube(
          [
            [k * 0.77, 1.08, 0.43],
            [k * 0.75, 1.95, 0.43],
          ],
          0.05,
          p,
          1,
        ),
      ]),
    );
    if (driver) g.add(conductor(driver, 0.14, 0.76));
    const s = sign(lema, 2, 0.42, '#c7362c'),
      s2 = sign(lema, 2, 0.42, '#c7362c');
    g.add(at(s, 0.9, 1.5, -0.75, 0, Math.PI / 2), at(s2, -0.9, 1.5, -0.75, 0, -Math.PI / 2));
  } else {
    const K = KIND[kind],
      [r0, r1] = K.r,
      r3 = (kind === 'redondo' ? K.g.at(-3) : K.g.at(-2))[0] + 0.07,
      r2 = r3 - 0.14,
      top = K.g[1][1] === 1.32 ? 1.52 : K.g[1][1];
    g.add(
      side(
        [
          [-1.98, 0.36],
          ...K.b,
          [1.96, 0.36],
          [1.66, 0.36],
          [1.24, 0.36, 0.42, 0, Math.PI],
          [-0.82, 0.36],
          [-1.24, 0.36, 0.42, 0, Math.PI],
        ],
        W,
        p,
        0.08,
      ),
    );
    const gl = side(K.g, W - 0.24, glassM, 0.03);
    gl.castShadow = false;
    g.add(
      gl,
      side(
        [
          [r0, top - 0.03],
          [r1, top + 0.05],
          [r2, top + 0.06],
          [r3, top - 0.01],
        ],
        W - 0.16,
        p,
        0.04,
      ),
    );
    const px = W / 2 - 0.12,
      P = (a, b, t = 0.032) =>
        [-1, 1].map(k =>
          tube(
            [
              [k * px, a[1], a[0]],
              [k * (px - 0.02), b[1], b[0]],
            ],
            t,
            p,
            1,
          ),
        );
    g.add(P(K.g.at(-1), K.g.at(-2), 0.03), P(K.g[0], K.g[1], 0.045), P([-0.3, 0.95], [-0.32, top], 0.03));
    if (kind === 'redondo') g.add(P(K.g[1], K.g[2], 0.045), P(K.g.at(-2), K.g.at(-3), 0.03));
    if (kind === 'familiar')
      g.add(
        P([-1.1, 0.95], [-1.1, top], 0.03),
        [-1, 1].map(k => [
          box(0.02, 0.24, 2.6, C.wood, k * (W / 2 + 0.002), 0.6, -0.5),
          box(0.03, 0.03, 2.6, mat('#d8b98a'), k * (W / 2 + 0.004), 0.84, -0.5),
        ]),
        [-0.5, 0.5].map(k => box(0.04, 0.04, 1.7, ch, k, 1.6, -0.75)),
      );
    if (kind === 'camioneta')
      g.add(
        box(W - 0.3, 0.03, 1.35, C.dark, 0, 0.955, -1.32),
        [-1, 1].map(k => rbox(0.1, 0.16, 1.45, p, k * (W / 2 - 0.12), 0.94, -1.32, 0.03)),
        rbox(W - 0.16, 0.16, 0.1, p, 0, 0.94, -2.04, 0.03),
        [0, 1, 2].map(i =>
          rbox(0.42, 0.3, 0.36, i % 2 ? C.wood : mat('#c98a52'), -0.45 + i * 0.45, 0.97, -1.2 - (i % 2) * 0.4, 0.03),
        ),
      );
    {
      const a = K.g[0][0] + 0.12,
        b = K.g.at(-1)[0] - 0.1;
      g.add(box(W - 0.34, 0.03, b - a, mat('#2c2a2e', 0.9), 0, 1.03, (a + b) / 2));
    }
    g.add(
      [-0.36, 0.36].map(k => rbox(0.5, 0.62, 0.14, mat('#5a4a3f'), k, 0.7, -0.4, 0.05)),
      at(torus(0.15, 0.02, C.dark, 0, 0, 0, false), -0.36, 1.1, 0.38, -0.5),
    );
    if (driver) g.add(conductor(driver));
    g.add(
      [-1, 1].map(k => [
        box(0.012, 0.5, 0.018, C.dark, k * (W / 2 + 0.002), 0.44, 0.62),
        box(0.012, 0.5, 0.018, C.dark, k * (W / 2 + 0.002), 0.44, -0.32),
        rbox(0.03, 0.035, 0.16, ch, k * (W / 2 + 0.01), 0.8, -0.16, 0.01),
        rbox(0.14, 0.1, 0.08, p, k * (W / 2 + 0.05), 0.98, 0.66, 0.03),
      ]),
    );
  }
  const f = kind === 'redondo' ? 1.86 : kind === 'furgon' ? 2.05 : 2.02,
    b = kind === 'redondo' ? -1.94 : kind === 'furgon' ? -2.13 : kind === 'camioneta' ? -2.14 : -2.06;
  g.add(
    rbox(W + 0.02, 0.14, 0.14, ch, 0, 0.36, f, 0.05),
    rbox(W + 0.02, 0.14, 0.14, ch, 0, 0.36, b, 0.05),
    rbox(0.72, 0.14, 0.04, C.dark, 0, 0.55, f, 0.02),
    [0, 1, 2].map(i => box(0.7, 0.012, 0.05, ch, 0, 0.575 + i * 0.04, f + 0.004)),
    [-1, 1].map(k => [
      cyl(0.125, 0.125, 0.05, ch, k * 0.62, 0.64, f - 0.02, 14, 'z'),
      cyl(0.1, 0.1, 0.06, H, k * 0.62, 0.64, f - 0.005, 14, 'z'),
      rbox(0.24, 0.13, 0.05, T, k * 0.66, 0.6, b + 0.02, 0.02),
    ]),
    [1.24, -1.24].map(q => [-1, 1].map(k => tyre(k * (W / 2 - 0.08), q))),
  );
  for (const [q, k] of [
    [f + 0.075, 0],
    [b - 0.075, Math.PI],
  ]) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.11), plate());
    g.add(at(o, 0, 0.43, q, 0, k));
  }
  fuse(g);
  g.position.set(x, 0, z);
  g.rotation.y = r;
  return g;
}

// ───── tren ─────
export function loco(head) {
  const red = mat('#a8261f', 0.32, 0.1),
    blk = mat('#1e2229', 0.4, 0.3),
    grn = mat('#1f4d3f', 0.32, 0.1),
    br = M.brass,
    st = M.steel,
    wh = mat('#f1e6cc', 0.5),
    Z = (r, l, m, y, z, s = 24, r2) => cyl(r, r2 ?? r, l, m, 0, y, z, s, 'z'),
    g = new THREE.Group();
  g.add(
    box(1.5, 0.22, 5.7, blk, 0, 0.92, 0),
    box(1.96, 0.07, 5.2, blk, 0, 1.13, 0),
    [-1, 1].map(k => box(0.05, 0.14, 5.2, red, k * 0.98, 1.05, 0)),
    Z(0.7, 2.9, grn, 1.98, 0.62),
    [-0.7, 0.1, 0.9, 1.7].map(z => Z(0.715, 0.07, br, 1.98, z)),
    Z(0.73, 0.62, blk, 1.98, 2.18),
    Z(0.66, 0.08, blk, 1.98, 2.5),
    Z(0.6, 0.05, mat('#2f343d', 0.4, 0.3), 1.98, 2.55),
    Z(0.09, 0.08, br, 1.98, 2.6),
    at(
      tube(
        [
          [-0.16, 0, 0],
          [0.16, 0, 0],
        ],
        0.02,
        br,
        1,
      ),
      0,
      1.98,
      2.66,
    ),
    [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      sphere(0.028, st, Math.cos((i * tau) / 8) * 0.61, 1.98 + Math.sin((i * tau) / 8) * 0.61, 2.55, 6),
    ),
  );
  g.add(
    cyl(0.17, 0.2, 0.62, blk, 0, 2.6, 2.1, 18),
    cyl(0.36, 0.17, 0.46, blk, 0, 3.2, 2.1, 20),
    cyl(0.38, 0.36, 0.1, br, 0, 3.64, 2.1, 20),
    cyl(0.3, 0.3, 0.03, M.black, 0, 3.735, 2.1, 18),
    cyl(0.29, 0.31, 0.24, br, 0, 2.6, 1.2, 20),
    sphere(0.29, br, 0, 2.84, 1.2, 18),
    cyl(0.23, 0.25, 0.26, grn, 0, 2.6, 0.25, 18),
    sphere(0.23, grn, 0, 2.86, 0.25, 16),
    cyl(0.05, 0.07, 0.2, br, 0.12, 2.66, -0.35, 10),
    cyl(0.03, 0.05, 0.16, br, -0.12, 2.66, -0.35, 10),
    [-0.13, 0.13].map(x => box(0.03, 0.34, 0.03, blk, x, 2.66, 0.72)),
    cyl(0.07, 0.12, 0.17, br, 0, 2.78, 0.72, 14),
    sphere(0.03, br, 0, 2.76, 0.72, 8),
  );
  g.add(
    rbox(0.4, 0.42, 0.34, blk, 0, 2.62, 2.42, 0.06),
    Z(0.17, 0.05, br, 2.83, 2.6, 18),
    Object.assign(sphere(0.13, head, 0, 2.83, 2.6, 14), {}),
    [-1, 1].map(k =>
      tube(
        [
          [k * 0.76, 2.28, 2.2],
          [k * 0.76, 2.28, -0.8],
        ],
        0.022,
        br,
        1,
      ),
    ),
    [-1, 1].map(k => [1.9, 0.8, -0.3].map(z => box(0.08, 0.03, 0.03, br, k * 0.73, 2.26, z))),
  );
  // cabina con ventanas de verdad
  g.add(
    [-1, 1].map(k => [
      box(0.07, 0.72, 1.7, grn, k * 0.92, 1.16, -1.75),
      box(0.07, 0.16, 1.7, grn, k * 0.92, 2.72, -1.75),
      [-2.55, -1.75, -0.95].map(z => box(0.075, 0.9, 0.12, grn, k * 0.92, 1.85, z)),
      box(0.03, 0.05, 1.6, br, k * 0.965, 1.9, -1.75),
      box(0.03, 0.03, 1.5, br, k * 0.965, 1.3, -1.75),
    ]),
    box(1.8, 1.0, 0.07, grn, 0, 1.16, -0.93),
    box(1.8, 0.2, 0.07, grn, 0, 2.7, -0.93),
    [-0.85, 0.85].map(x => box(0.12, 0.7, 0.07, grn, x, 2.1, -0.93)),
    box(1.8, 0.75, 0.07, grn, 0, 1.16, -2.58),
  );
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.2, 20, 1, false, -0.78, 1.56), blk);
  rf.rotation.x = -Math.PI / 2;
  rf.position.set(0, 1.72, -1.8);
  rf.castShadow = true;
  g.add(rf, box(2.12, 0.1, 2.2, blk, 0, 2.8, -1.8));
  const mq = face('v7', 0.34, false);
  mq.scale.setScalar(0.38);
  mq.position.set(0.42, 2.15, -1.7);
  g.add(mq, cyl(0.17, 0.26, 0.5, mat('#33588f'), 0.42, 1.45, -1.72, 12));
  g.add(
    box(1.96, 0.34, 0.16, red, 0, 0.86, 2.86),
    [-0.62, 0.62].map(x => [cyl(0.07, 0.07, 0.2, blk, x, 1.03, 3, 10, 'z'), cyl(0.15, 0.15, 0.05, st, x, 1.03, 3.12, 14, 'z')]),
    [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i =>
      tube(
        [
          [i * 0.2, 0.86, 2.92],
          [i * 0.1, 0.24, 3.42],
        ],
        0.032,
        red,
        1,
      ),
    ),
    tube(
      [
        [-0.42, 0.24, 3.42],
        [0.42, 0.24, 3.42],
      ],
      0.04,
      red,
      1,
    ),
    [-1, 1].map(k => [
      cyl(0.21, 0.21, 0.72, blk, k * 0.86, 0.74, 1.95, 16, 'z'),
      cyl(0.22, 0.22, 0.05, br, k * 0.86, 0.74, 2.3, 16, 'z'),
      cyl(0.22, 0.22, 0.05, br, k * 0.86, 0.74, 1.6, 16, 'z'),
      box(0.3, 0.05, 0.3, blk, k * 0.95, 0.52, -1.75),
      box(0.03, 0.6, 0.03, blk, k * 1.02, 0.55, -1.62),
    ]),
  );
  const num = canvasTex(256, 128, x => {
      x.fillStyle = '#d9a441';
      x.beginPath();
      x.roundRect(4, 4, 248, 120, 22);
      x.fill();
      x.fillStyle = '#1e2229';
      x.beginPath();
      x.roundRect(14, 14, 228, 100, 16);
      x.fill();
      x.fillStyle = '#ffe3a0';
      x.font = '700 84px "Barlow Condensed"';
      x.textAlign = 'center';
      x.fillText('22·10', 128, 94);
    }),
    pm = new THREE.MeshStandardMaterial({ map: num, roughness: 0.5, transparent: true }),
    pl = (x, y, z, r, s = 1) => at(new THREE.Mesh(new THREE.PlaneGeometry(0.62 * s, 0.31 * s), pm), x, y, z, 0, r);
  g.add(pl(0, 2.28, 2.585, 0, 0.8), pl(0.965, 1.6, -1.75, Math.PI / 2, 1.5), pl(-0.965, 1.6, -1.75, -Math.PI / 2, 1.5));
  fuse(g);
  // ruedas y bielas, que se mueven
  const wheel = (R, z, k) => {
    const q = group(
      torus(R - 0.05, 0.055, st, 0, 0, 0, false),
      torus(R - 0.12, 0.05, red, 0, 0, 0, false),
      cyl(0.1, 0.1, 0.13, red, 0, 0, 0, 12, 'z'),
      Array.from({ length: 8 }, (_, i) => {
        const s = group(box(0.045, R - 0.1, 0.045, red, 0, 0, 0));
        s.rotation.z = (i * tau) / 8;
        return s;
      }),
      R > 0.4 ? cyl(0.05, 0.05, 0.16, st, 0, -0.24, 0.05, 8, 'z') : null,
    );
    fuse(q);
    const o = group(q);
    o.rotation.y = Math.PI / 2;
    o.position.set(k * 0.74, R + 0.2, z);
    o.spin = q;
    o.R = R;
    return o;
  };
  g.wheels = [];
  for (const k of [-1, 1])
    for (const [R, z] of [
      [0.52, 0.75],
      [0.52, -0.45],
      [0.52, -1.65],
      [0.3, 2.25],
    ]) {
      const w = wheel(R, z, k);
      g.wheels.push(w);
      g.add(w);
    }
  g.rods = [-1, 1].map(k => {
    const o = fuse(
      group(
        box(0.05, 0.1, 2.55, st, 0, -0.05, -0.45),
        [0.75, -0.45, -1.65].map(z => cyl(0.085, 0.085, 0.07, st, 0, 0, z, 10, 'x')),
      ),
    );
    o.k = k;
    g.add(o);
    return o;
  });
  g.roll = s => {
    for (const w of g.wheels) w.spin.rotation.z = (-s / w.R) * 1;
    const a = -s / 0.52;
    for (const r of g.rods) r.position.set(r.k * 0.87, 0.72 - Math.cos(a) * 0.24, Math.sin(a) * -0.24 * -1);
  };
  g.roll(0);
  return g;
}
export function wagon(c, n) {
  const m = mat(c, 0.45),
    dk = mat(shade(c, -0.14), 0.5),
    cr = mat('#f3e8cf', 0.6),
    blk = mat('#1e2229', 0.45, 0.2),
    br = M.brass,
    g = new THREE.Group();
  g.add(
    box(1.7, 0.2, 5.5, blk, 0, 0.92, 0),
    box(1.98, 0.09, 5.5, C.wood, 0, 1.12, 0),
    [-1, 1].map(k => [
      box(0.07, 0.56, 5.5, m, k * 0.95, 1.18, 0),
      [-2.2, -1.1, 0, 1.1, 2.2].map(z => box(0.085, 0.36, 0.86, dk, k * 0.95, 1.28, z)),
      box(0.09, 0.045, 5.5, br, k * 0.95, 1.22, 0),
      box(0.125, 0.07, 5.62, cr, k * 0.95, 1.74, 0),
      box(0.09, 0.2, 5.5, m, k * 0.95, 2.9, 0),
      [-2.7, -1.35, 0, 1.35, 2.7].map(z => [
        cyl(0.053, 0.053, 1.1, cr, k * 0.95, 1.8, z, 8),
        tube(
          [
            [k * 0.95, 2.62, z],
            [k * 0.95, 2.86, z + 0.26],
          ],
          0.025,
          cr,
          1,
        ),
        tube(
          [
            [k * 0.95, 2.62, z],
            [k * 0.95, 2.86, z - 0.26],
          ],
          0.025,
          cr,
          1,
        ),
      ]),
      box(0.4, 0.05, 0.9, blk, k * 1, 0.5, -2.1),
      box(0.4, 0.05, 0.9, blk, k * 1, 0.5, 2.1),
    ]),
    [-1, 1].map(k => [
      box(1.86, 0.56, 0.08, m, 0, 1.18, k * 2.72),
      box(1.9, 0.07, 0.12, cr, 0, 1.74, k * 2.72),
      cyl(0.09, 0.09, 0.16, br, 0.6, 2.62, k * 2.6, 10),
    ]),
  );
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 6.02, 22, 1, false, -0.63, 1.26), cr);
  rf.rotation.x = -Math.PI / 2;
  rf.position.set(0, 1.62, 0);
  rf.castShadow = true;
  g.add(
    rf,
    box(2.08, 0.1, 5.95, m, 0, 3, 0),
    [-1.6, 0, 1.6].map(z => cyl(0.12, 0.14, 0.14, blk, 0, 3.34, z, 10)),
  );
  g.add(
    [-1.95, -0.65, 0.65, 1.95].map(z => [
      rbox(1.6, 0.09, 0.46, C.wood, 0, 1.52, z, 0.03),
      [0, 1, 2].map(i => box(1.6, 0.1, 0.04, mat('#a9743f'), 0, 1.64 + i * 0.15, z - 0.25 - i * 0.02)),
      [-0.7, 0.7].map(x => box(0.06, 0.4, 0.4, blk, x, 1.16, z)),
    ]),
    [-1, 1].map(k => [
      box(1.5, 0.18, 1.5, blk, 0, 0.68, k * 1.75),
      [-0.5, 0.5].map(d =>
        [-1, 1].map(s => [
          cyl(0.32, 0.32, 0.1, M.steel, s * 0.74, 0.52, k * 1.75 + d, 16, 'x'),
          cyl(0.12, 0.12, 0.13, blk, s * 0.76, 0.52, k * 1.75 + d, 10, 'x'),
        ]),
      ),
      cyl(0.05, 0.05, 0.5, blk, 0, 0.9, k * 2.9, 8, 'z'),
    ]),
  );
  const s = k => {
    const t = sign(n || 'FERROCARRIL DEL VALLE', 3.6, 0.17, '#fff1c9');
    at(t, k * 1.0, 2.96, 0, 0, (k * Math.PI) / 2);
    return t;
  };
  g.add(s(1), s(-1));
  return fuse(g);
}

// ───── animales y barcas ─────
/** Cuerpo torneado a lo largo de z: secciones [z, y, medio ancho, medio alto] y color por punto. q < 1, más cuadrado. */
function bulto(secs, c, seg = 30, lados = 22, q = 0.86, lona) {
  const n = secs.length - 1,
    en = t => {
      const f = t * n,
        i = Math.min(n - 1, Math.floor(f)),
        u = f - i,
        g = k => secs[Math.max(0, Math.min(n, k))];
      return [0, 1, 2, 3].map(j => {
        const [a, b, d, e] = [g(i - 1)[j], g(i)[j], g(i + 1)[j], g(i + 2)[j]];
        return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
      });
    },
    P = [],
    K = [],
    I = [],
    uv = [],
    co = new THREE.Color(),
    cu = v => Math.sign(v) * Math.pow(Math.abs(v), q);
  for (let i = 0; i <= seg; i++) {
    const [z, y, rx, ry] = en(i / seg);
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * tau,
        x = cu(Math.cos(a)) * Math.max(0, rx),
        Y = y + cu(Math.sin(a)) * Math.max(0, ry);
      P.push(x, Y, z);
      uv.push(j / lados, i / seg);
      co.set(lona ? '#ffffff' : c(x, Y, z));
      K.push(co.r, co.g, co.b);
      if (i < seg && j < lados) {
        const k = i * (lados + 1) + j;
        I.push(k, k + 1, k + lados + 1, k + 1, k + lados + 2, k + lados + 1);
      }
    }
  }
  const o = pelaje(P, K, I, lados + 1);
  if (!lona) return o;
  // capa pintada en una lona: el dibujo sale nítido sin gastar más triángulos
  const N = lona,
    D = new Uint8ClampedArray(N * N * 4);
  for (let i = 0; i < N; i++) {
    const [z, y, rx, ry] = en((i + 0.5) / N);
    for (let j = 0; j < N; j++) {
      const a = ((j + 0.5) / N) * tau;
      co.set(c(cu(Math.cos(a)) * rx, y + cu(Math.sin(a)) * ry, z)).getRGB(RGB, THREE.SRGBColorSpace);
      D.set([RGB.r * 255, RGB.g * 255, RGB.b * 255, 255], ((N - 1 - i) * N + j) * 4);
    }
  }
  o.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  o.material = new THREE.MeshStandardMaterial({
    map: canvasTex(N, N, x => x.putImageData(new ImageData(D, N, N), 0, 0)),
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  return o;
}
const RGB = {};
function pelaje(P, K, I, fila) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  if (fila) {
    // la costura: la misma normal en los dos bordes
    const N = g.attributes.normal,
      v = new THREE.Vector3(),
      w = new THREE.Vector3();
    for (let i = 0; i < N.count; i += fila) {
      v.fromBufferAttribute(N, i)
        .add(w.fromBufferAttribute(N, i + fila - 1))
        .normalize();
      for (const k of [i, i + fila - 1]) N.setXYZ(k, v.x, v.y, v.z);
    }
  }
  const o = new THREE.Mesh(g, LANA);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const LANA = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.9,
  side: THREE.DoubleSide,
  userData: { pelo: true },
});
const giro = (g, x, y, z) => {
  g.position.set(x, y, z);
  return g;
};
/** Pone patas, cabeza y rabo a andar, a pastar o a mirar. g.paso(t, v: 0 quieto a 1 andando, come: 0 a 1). */
function anda(g, { patas, cuello, testa, rabo, gira, cabeza }) {
  for (const q of [...patas, testa, rabo]) fuse(q, true);
  // el cuello se funde sin llevarse la cabeza
  testa.removeFromParent();
  fuse(cuello, true);
  cuello.add(testa);
  g.paso = (t, v, come) => {
    patas.forEach((p, i) => (p.rotation.x = Math.sin(t * 5.5 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42 * v));
    cuello.rotation.x = gira * come + Math.sin(t * 5.5) * 0.04 * v;
    testa.rotation.x = cabeza[0] + (cabeza[1] - cabeza[0]) * come + (come > 0.9 ? Math.sin(t * 3.1) * 0.07 : 0);
    cuello.rotation.y = (1 - come) * Math.sin(t * 0.37) * 0.3 * (1 - v);
    rabo.rotation.z = Math.sin(t * 1.7) * 0.22 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.31)));
  };
  g.paso(0, 0, 0);
  return g;
}
/** Vaca berrenda: en negro las pares y en colorado las otras, cada una con sus manchas. */
export const cow = i => {
  const cl = '#f3ede0',
    os = i % 2 ? '#8a4b28' : '#2b2725',
    ro = '#dfa091',
    w = mat(cl, 0.9),
    b = mat(os, 0.9),
    p = mat(ro, 0.8),
    h = mat('#d8c9a6', 0.55),
    pez = mat('#3b332d', 0.7),
    s = i * 2.7 + 0.6,
    tono = (x, y, z) =>
      Math.sin(x * 4.1 + s) * Math.sin(y * 3.7 + s * 1.7 + x) +
      Math.sin(z * 4.6 + s * 2.3 + x * 1.5) * 0.95 +
      0.3 * Math.sin(z * 11 + x * 7 + s) -
      0.18,
    mancha = (x, y, z) => tono(x, y, z) > 0,
    // el borde se funde en un par de dedos: así la mancha sale redonda y no a escalones
    C0 = new THREE.Color(cl),
    C1 = new THREE.Color(os),
    pinta = (x, y, z) => new THREE.Color().lerpColors(C0, C1, Math.min(1, Math.max(0, tono(x, y, z) / 0.07 + 0.5)));
  const lomo = bulto(
    [
      [-0.8, 1.06, 0, 0],
      [-0.79, 1.06, 0.13, 0.14],
      [-0.7, 1.02, 0.27, 0.29],
      [-0.5, 0.98, 0.335, 0.36],
      [-0.2, 0.94, 0.375, 0.385],
      [0.1, 0.93, 0.385, 0.395],
      [0.36, 0.96, 0.34, 0.385],
      [0.58, 1.0, 0.255, 0.335],
      [0.7, 1.04, 0.16, 0.22],
      [0.74, 1.06, 0, 0],
    ],
    pinta,
    30,
    32,
    0.86,
    256,
  );
  const cuerpo = group(
    lomo,
    // ubre
    (() => {
      const u = sphere(0.18, p, 0, 0.6, -0.32, 18);
      u.scale.set(0.95, 0.72, 1.05);
      return u;
    })(),
    [-1, 1].map(k => [-0.39, -0.25].map(z => cyl(0.02, 0.016, 0.07, p, k * 0.07, 0.43, z, 8))),
  );
  fuse(cuerpo, true);
  const pata = (k, z, de) =>
    giro(
      group(
        (() => {
          // el muslo entra en el cuerpo, más ancho de lado que de frente
          const o = cyl(de ? 0.125 : 0.16, 0.06, 0.5, w, 0, -0.4, 0, 20),
            A = o.geometry.attributes.position;
          for (let j = 0; j < A.count; j++) if (A.getY(j) > 0) A.setX(j, A.getX(j) * 0.45 - k * 0.03);
          o.geometry.computeVertexNormals();
          return o;
        })(),
        sphere(0.063, w, 0, -0.41, 0, 12),
        cyl(0.055, 0.052, 0.27, w, 0, -0.66, 0, 12),
        sphere(0.055, w, 0, -0.65, 0.004, 10),
        cyl(0.06, 0.082, 0.1, pez, 0, -0.76, 0.012, 14),
      ),
      k * 0.185,
      0.76,
      z,
    );
  const patas = [pata(-1, 0.43, 1), pata(1, 0.43, 1), pata(-1, -0.53, 0), pata(1, -0.53, 0)];
  const oreja = k => {
    const o = sphere(0.1, b, 0, 0, 0, 12),
      d = sphere(0.075, p, 0, 0.004, 0.022, 10);
    o.scale.set(1.15, 0.55, 0.3);
    d.scale.set(1.1, 0.45, 0.22);
    // crotal amarillo, uno en cada oreja, como manda la ley
    const g = group(o, d, rbox(0.055, 0.06, 0.012, mat('#f0c531', 0.6), k * 0.03, -0.075, 0.03, 0.01));
    g.position.set(k * 0.225, 0.075, -0.05);
    g.rotation.z = -k * 0.2;
    return g;
  };
  const testa = group(
    bulto(
      [
        [-0.15, 0.03, 0, 0],
        [-0.14, 0.03, 0.09, 0.09],
        [-0.06, 0.03, 0.145, 0.15],
        [0.05, 0.015, 0.145, 0.15],
        [0.17, -0.005, 0.112, 0.125],
        [0.28, -0.02, 0.098, 0.1],
        [0.37, -0.03, 0.118, 0.1],
        [0.43, -0.03, 0.1, 0.082],
        [0.455, -0.03, 0, 0],
      ],
      (x, y, z) => (z > 0.31 ? ro : Math.abs(x) < 0.035 + Math.max(0, z) * 0.16 && y > -0.02 ? cl : os),
      30,
      24,
      0.86,
      128,
    ),
    [-1, 1].map(k => [
      (() => {
        const o = sphere(0.02, mat('#7c3f38', 0.6), k * 0.052, 0.005, 0.436, 8);
        o.scale.set(1, 0.75, 0.6);
        return o;
      })(),
      sphere(0.037, M.white, k * 0.118, 0.062, 0.05, 12),
      sphere(0.031, mat('#1d1512', 0.25), k * 0.129, 0.062, 0.058, 12),
      sphere(0.009, M.white, k * 0.153, 0.076, 0.07, 6),
      // párpado con pestañas: mirada de sueño
      (() => {
        const o = sphere(0.043, b, k * 0.115, 0.074, 0.046, 12);
        o.scale.set(1, 0.72, 1.05);
        return o;
      })(),
      tube(
        [
          [k * 0.075, 0.15, -0.06],
          [k * 0.17, 0.185, -0.055],
          [k * 0.215, 0.26, -0.03],
          [k * 0.195, 0.325, 0.0],
        ],
        0.021,
        h,
        10,
      ),
      sphere(0.022, pez, k * 0.195, 0.33, 0.0, 8),
      oreja(k),
    ]),
    // boca y flequillo
    tube(
      [
        [-0.085, -0.075, 0.41],
        [0, -0.082, 0.446],
        [0.085, -0.075, 0.41],
      ],
      0.006,
      mat('#a8635a', 0.8),
      8,
    ),
    [-0.045, 0, 0.045].map((x, j) => {
      const o = sphere(0.055, i % 2 ? mat('#6e3a1e', 0.95) : b, x, 0.165 - Math.abs(x) * 0.3, -0.005 + j * 0.008, 10);
      o.scale.set(0.75, 0.6, 1.1);
      return o;
    }),
  );
  const cuello = group(
    bulto(
      [
        [-0.22, -0.1, 0.17, 0.25],
        [-0.02, -0.02, 0.165, 0.235],
        [0.16, 0.07, 0.135, 0.185],
        [0.32, 0.155, 0.115, 0.15],
        [0.42, 0.2, 0.09, 0.11],
      ],
      (x, y, z) => new THREE.Color().lerpColors(C0, C1, Math.min(1, Math.max(0, (z - 0.17) / 0.09))),
      24,
      26,
    ),
  );
  if (i === 0) {
    // la que manda lleva el cencerro
    // la correa se ciñe al cuello: el mismo contorno, un dedo más ancho
    const a = bulto(
      [
        [0.225, 0.103, 0.11, 0.15],
        [0.227, 0.104, 0.134, 0.182],
        [0.25, 0.117, 0.131, 0.177],
        [0.275, 0.13, 0.127, 0.171],
        [0.277, 0.131, 0.1, 0.14],
      ],
      () => '#9a3a2c',
      12,
      26,
    );
    cuello.add(a, cyl(0.045, 0.07, 0.12, M.brass, 0, -0.175, 0.262, 14), sphere(0.02, M.black, 0, -0.18, 0.262, 8));
  }
  giro(testa, 0, 0.23, 0.4);
  cuello.add(testa);
  giro(cuello, 0, 1.08, 0.56);
  const rabo = giro(
    group(
      tube(
        [
          [0, 0, 0.03],
          [0, -0.02, -0.06],
          [0, -0.22, -0.1],
          [0, -0.52, -0.07],
        ],
        0.022,
        mancha(0, 1.2, -0.75) ? b : w,
        12,
      ),
      (() => {
        const o = sphere(0.055, b, 0, -0.6, -0.066, 12);
        o.scale.set(0.8, 1.9, 0.8);
        return o;
      })(),
    ),
    0,
    1.22,
    -0.76,
  );
  return anda(group(cuerpo, patas, cuello, rabo), { patas, cuello, testa, rabo, gira: 1.5, cabeza: [0.36, -0.14] });
};
const VELLON = Array.from({ length: 84 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 84,
    r = Math.sqrt(1 - y * y),
    a = i * 2.39996 + Math.sin(i * 12.9) * 0.5;
  return new THREE.Vector3(Math.cos(a) * r, y + Math.sin(i * 7.3) * 0.07, Math.sin(a) * r).normalize();
});
/** Vellón: una bola con rizos de lana, los huecos más oscuros. */
function vellon(rx, ry, rz, n, claro, hondo) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, n).deleteAttribute('normal').deleteAttribute('uv')),
    a = g.attributes.position,
    v = new THREE.Vector3(),
    P = [],
    K = [],
    c1 = new THREE.Color(claro),
    c0 = new THREE.Color(hondo),
    q = new THREE.Color();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).normalize();
    let b = 9;
    for (const p of VELLON) b = Math.min(b, p.distanceToSquared(v));
    const e = Math.sqrt(Math.max(0, 1 - b / 0.052)),
      R = 0.9 + 0.14 * e;
    P.push(v.x * rx * R, v.y * ry * R, v.z * rz * R);
    q.lerpColors(c0, c1, Math.min(1, 0.15 + e * 1.1));
    K.push(q.r, q.g, q.b);
  }
  return pelaje(P, K, [...g.index.array]);
}
/** Oveja con su vellón. Una de cada cuatro sale de cara negra. */
export const sheep = (i = 0) => {
  const negra = i % 4 === 1,
    ca = negra ? '#35302d' : '#eadfcb',
    k = mat(ca, 0.9),
    lana = negra ? ['#efe7d8', '#a89c88'] : ['#faf5ea', '#b9ad98'],
    pez = mat('#2f2926', 0.7),
    ros = mat(negra ? '#54403c' : '#dba79a', 0.85),
    cuerpo = group(giro(vellon(0.35, 0.34, 0.52, 18, ...lana), 0, 0.65, -0.02));
  fuse(cuerpo, true);
  const pata = (s, z) =>
    giro(
      group(
        cyl(0.062, 0.036, 0.34, k, 0, -0.24, 0, 10),
        sphere(0.038, k, 0, -0.24, 0, 8),
        cyl(0.032, 0.032, 0.14, k, 0, -0.36, 0, 10),
        cyl(0.034, 0.045, 0.06, pez, 0, -0.42, 0.006, 10),
      ),
      s * 0.14,
      0.42,
      z,
    );
  const patas = [pata(-1, 0.25), pata(1, 0.25), pata(-1, -0.29), pata(1, -0.29)];
  const testa = group(
    bulto(
      [
        [-0.12, 0.01, 0, 0],
        [-0.1, 0.01, 0.07, 0.08],
        [-0.02, 0.01, 0.098, 0.108],
        [0.08, 0, 0.085, 0.095],
        [0.18, -0.022, 0.06, 0.07],
        [0.245, -0.035, 0.052, 0.052],
        [0.27, -0.038, 0, 0],
      ],
      () => ca,
      30,
      22,
      0.95,
    ),
    giro(vellon(0.105, 0.085, 0.105, 7, ...lana), 0, 0.09, -0.045),
    [-1, 1].map(s => [
      (() => {
        const o = sphere(0.075, k, s * 0.145, 0.03, -0.03, 12),
          d = sphere(0.05, ros, s * 0.15, 0.027, -0.012, 10);
        o.scale.set(1.15, 0.42, 0.6);
        d.scale.set(1.1, 0.3, 0.45);
        o.rotation.z = d.rotation.z = -s * 0.35;
        return [o, d];
      })(),
      sphere(0.024, mat(negra ? '#e8d9a8' : '#fffaf0', 0.4), s * 0.076, 0.035, 0.055, 10),
      sphere(0.018, mat('#1b1512', 0.25), s * 0.087, 0.035, 0.062, 10),
      sphere(0.006, M.white, s * 0.1, 0.043, 0.07, 5),
      sphere(0.009, pez, s * 0.02, -0.02, 0.262, 6),
    ]),
    (() => {
      const o = sphere(0.03, ros, 0, -0.018, 0.25, 10);
      o.scale.set(1.1, 0.7, 0.7);
      return o;
    })(),
  );
  const cuello = group(
    (() => {
      const o = vellon(0.15, 0.15, 0.23, 9, ...lana);
      o.position.set(0, 0.03, 0.05);
      o.rotation.x = -0.6;
      return o;
    })(),
  );
  giro(testa, 0, 0.16, 0.2);
  cuello.add(testa);
  giro(cuello, 0, 0.72, 0.38);
  const rabo = giro(group(giro(vellon(0.05, 0.11, 0.05, 5, ...lana), 0, -0.07, 0)), 0, 0.74, -0.5);
  return anda(group(cuerpo, patas, cuello, rabo), { patas, cuello, testa, rabo, gira: 1.55, cabeza: [0.22, -0.35] });
};
/** Silo de grano: chapa ondulada en anillos sobre patas, tolva abajo, techo cónico con su tapa, escalera y tubo de carga. */
export function silo(x, y, z) {
  const R = 1.6,
    y0 = 2.35,
    y1 = 6.6,
    ch = mat('#c3c9cf', 0.42, 0.55),
    os = mat('#8d959d', 0.5, 0.5),
    ro = mat('#b4bbc2', 0.45, 0.55),
    P = [[0.16, 0.95]];
  P.push([0.2, 1.0], [R - 0.02, y0]);
  // ondas de la chapa
  const n = 34;
  for (let i = 0; i <= n; i++) P.push([R + (i % 2 ? 0.035 : 0), y0 + ((y1 - y0) * i) / n]);
  const cu = new THREE.Mesh(
      new THREE.LatheGeometry(
        P.map(p => new THREE.Vector2(...p)),
        36,
      ),
      ch,
    ),
    te = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [R + 0.14, y1 - 0.04],
          [R + 0.14, y1 + 0.02],
          [0.34, y1 + 0.98],
          [0.34, y1 + 1.12],
          [0.4, y1 + 1.14],
          [0.3, y1 + 1.24],
          [0, y1 + 1.28],
        ].map(p => new THREE.Vector2(...p)),
        36,
      ),
      ro,
    );
  cu.castShadow = te.castShadow = cu.receiveShadow = te.receiveShadow = true;
  te.material.side = THREE.DoubleSide;
  const g = group(
    cu,
    te,
    // nervios del techo y juntas de la chapa
    Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * tau;
      return tube(
        [
          [Math.cos(a) * (R + 0.12), y1 + 0.03, Math.sin(a) * (R + 0.12)],
          [Math.cos(a) * 0.36, y1 + 0.99, Math.sin(a) * 0.36],
        ],
        0.022,
        os,
        1,
      );
    }),
    [y0, y0 + 1.42, y0 + 2.84].map(h => cyl(R + 0.05, R + 0.05, 0.07, os, 0, h, 0, 36)),
    // patas arriostradas
    Array.from({ length: 6 }, (_, i) => {
      const a = ((i + 0.5) / 6) * tau,
        b = a + tau / 6,
        p = (q, h) => [Math.cos(q) * (R - 0.02), h, Math.sin(q) * (R - 0.02)];
      return [
        cyl(0.065, 0.065, y0 + 0.75, os, ...(q => [q[0] * 1.03, 0, q[2] * 1.03])(p(a, 0)), 10),
        cyl(0.15, 0.15, 0.05, os, ...(q => [q[0] * 1.03, 0.14, q[2] * 1.03])(p(a, 0)), 10),
        i === 2 ? null : tube([p(a, 0.3), p(b, y0 - 0.15)], 0.022, os, 1),
        i === 2 ? null : tube([p(b, 0.3), p(a, y0 - 0.15)], 0.022, os, 1),
      ];
    }),
    // boca de la tolva
    cyl(0.17, 0.17, 0.2, os, 0, 0.8, 0, 14),
    box(0.5, 0.04, 0.3, mat('#c7362c', 0.5), 0.12, 0.84, 0),
    // tubo de carga, del suelo a la tapa
    tube(
      [
        [-R - 0.42, 0.3, 0.5],
        [-R - 0.42, y1 + 0.5, 0.5],
        [-R - 0.2, y1 + 1.25, 0.34],
        [-0.12, y1 + 1.3, 0],
      ],
      0.075,
      ro,
      26,
    ),
    rbox(0.42, 0.34, 0.42, os, -R - 0.42, 0.06, 0.5, 0.04),
    [2.9, 4.6, 6.2].map(h => box(0.46, 0.04, 0.05, os, -R - 0.2, h, 0.45)),
    // escalera con aros
    [-0.2, 0.2].map(k => cyl(0.02, 0.02, y1 - 0.2, os, k, 0.3, R + 0.2, 6)),
    Array.from({ length: 21 }, (_, i) =>
      tube(
        [
          [-0.2, 0.5 + i * 0.29, R + 0.2],
          [0.2, 0.5 + i * 0.29, R + 0.2],
        ],
        0.014,
        os,
        1,
      ),
    ),
    [2.7, 3.7, 4.7, 5.7, 6.45].map(h =>
      tube(
        Array.from({ length: 9 }, (_, i) => {
          const a = (i / 8) * Math.PI;
          return [Math.cos(a) * 0.33, h, R + 0.2 + Math.sin(a) * 0.5];
        }),
        0.016,
        os,
        14,
      ),
    ),
    [0.3, Math.PI / 2, Math.PI - 0.3].map(a =>
      tube(
        [
          [Math.cos(a) * 0.33, 2.7, R + 0.2 + Math.sin(a) * 0.5],
          [Math.cos(a) * 0.33, 6.45, R + 0.2 + Math.sin(a) * 0.5],
        ],
        0.012,
        os,
        1,
      ),
    ),
  );
  fuse(g);
  g.position.set(x, y, z);
  return g;
}
/** Tractor de los de toda la vida: capó estrecho, ruedas de tacos, asiento de chapa y arco de seguridad. */
export function tractor() {
  const az = mat('#2f6fa8', 0.42),
    azo = mat('#24557f', 0.5),
    cr = mat('#efe3c6', 0.5),
    ne = mat('#23262b', 0.92),
    hi = mat('#4a4f57', 0.55),
    ac = mat('#a9b0b8', 0.35),
    g = new THREE.Group();
  // rueda tumbada sobre x: cubierta torneada, tacos en espiga, llanta y buje
  const rueda = (R, w, lado, n) => {
    const r = R * 0.62,
      h = w / 2,
      perfil = [
        [r, -h * 0.82],
        [R * 0.8, -h],
        [R * 0.92, -h * 0.86],
        [R * 0.95, 0],
        [R * 0.92, h * 0.86],
        [R * 0.8, h],
        [r, h * 0.82],
      ],
      cub = new THREE.Mesh(
        new THREE.LatheGeometry(
          perfil.map(p => new THREE.Vector2(...p)),
          40,
        ),
        mat('#23262b', 0.92),
      ),
      disco = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            [0, h * 0.35],
            [R * 0.2, h * 0.35],
            [R * 0.26, h * 0.1],
            [r * 0.82, h * 0.2],
            [r * 0.9, h * 0.62],
            [r * 1.03, h * 0.84],
            [r * 1.03, -h * 0.84],
            [r * 0.9, -h * 0.6],
            [0, -h * 0.3],
          ].map(p => new THREE.Vector2(...p)),
          32,
        ),
        cr,
      );
    cub.material.side = disco.material.side = THREE.DoubleSide;
    const q = group(cub, disco, cyl(R * 0.1, R * 0.12, h * 0.5, hi, 0, h * 0.3, 0, 14));
    for (let i = 0; i < 6; i++)
      q.add(
        cyl(R * 0.028, R * 0.028, 0.03, hi, Math.cos((i * tau) / 6) * R * 0.17, h * 0.34, Math.sin((i * tau) / 6) * R * 0.17, 8),
      );
    if (n)
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
          const a = ((i + (s > 0 ? 0.5 : 0)) / n) * tau,
            t = rbox(R * 0.085, h * 1.12, R * 0.1, ne, 0, -h * 0.56, 0, 0.012),
            e = group(t);
          t.rotation.x = s * 0.62;
          t.position.set(0, 0, 0);
          e.position.set(Math.cos(a) * R * 0.955, s * h * 0.45, Math.sin(a) * R * 0.955);
          e.rotation.y = -a;
          q.add(e);
        }
    q.rotation.z = lado > 0 ? -Math.PI / 2 : Math.PI / 2;
    return group(q);
  };
  for (const k of [-1, 1]) {
    g.add(at(rueda(0.74, 0.4, k, 15), k * 0.72, 0.74, -0.62), at(rueda(0.4, 0.22, k, 0), k * 0.56, 0.4, 1.08));
    // aleta: media caña sobre la rueda de atrás
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.88, 0.25, 2.75, false);
    s.absarc(0, 0, 0.84, 2.75, 0.25, true);
    const a = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false, curveSegments: 22 }), az),
      l = new THREE.Shape();
    l.absarc(0, 0, 0.87, 0.25, 2.75, false);
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(l, { depth: 0.03, bevelEnabled: false, curveSegments: 22 }), az);
    for (const [o, x] of [
      [a, k > 0 ? 0.5 : -0.92],
      [t, k * 0.5 - 0.015],
    ]) {
      o.rotation.y = Math.PI / 2;
      o.position.set(x, 0.74, -0.62);
      o.castShadow = true;
      const p = group(o);
      g.add(p);
    }
    g.add(
      cyl(0.07, 0.07, 0.06, mat('#d9402f', 0.4), k * 0.72, 1.36, -1.26, 12, 'z'),
      // faros sobre orejetas
      cyl(0.085, 0.07, 0.1, ac, k * 0.36, 1.02, 1.2, 18, 'z'),
      cyl(0.072, 0.072, 0.012, mat('#fff3cf', 0.25), k * 0.36, 1.02, 1.257, 18, 'z'),
      box(0.12, 0.04, 0.04, hi, k * 0.3, 1.0, 1.18),
      // rejillas del capó, faldón y estribo
      [0, 1, 2, 3, 4].map(i => box(0.012, 0.2, 0.05, ne, k * 0.281, 0.93, 0.42 + i * 0.1)),
      box(0.3, 0.035, 0.42, hi, k * 0.4, 0.5, 0.1),
      // brazos del enganche
      tube(
        [
          [k * 0.2, 0.62, -1.02],
          [k * 0.3, 0.45, -1.5],
        ],
        0.03,
        hi,
        2,
      ),
      tube(
        [
          [k * 0.18, 0.95, -1.05],
          [k * 0.27, 0.5, -1.34],
        ],
        0.018,
        ac,
        2,
      ),
    );
  }
  const capo = side(
    [
      [0.1, 0.84],
      [1.26, 0.8],
      [1.34, 0.88],
      [1.33, 1.16],
      [1.22, 1.25],
      [0.1, 1.33],
    ],
    0.52,
    az,
    0.05,
  );
  g.add(
    capo,
    // motor, caja de cambios y eje delantero
    rbox(0.36, 0.42, 1.2, hi, 0, 0.5, 0.65, 0.05),
    rbox(0.44, 0.5, 1.0, hi, 0, 0.5, -0.45, 0.08),
    cyl(0.12, 0.12, 1.1, hi, 0, 0.74, -0.62, 14, 'x'),
    box(0.95, 0.1, 0.12, hi, 0, 0.36, 1.08),
    // calandra
    rbox(0.4, 0.34, 0.04, cr, 0, 0.84, 1.35, 0.03),
    [0, 1, 2, 3, 4, 5].map(i => box(0.32, 0.018, 0.05, ne, 0, 0.88 + i * 0.047, 1.352)),
    // escape con su tapa y prefiltro del aire
    cyl(0.035, 0.035, 0.75, ne, 0.15, 1.2, 0.85, 12),
    cyl(0.06, 0.06, 0.3, ne, 0.15, 1.36, 0.85, 14),
    at(cyl(0.042, 0.042, 0.012, ac, 0, 0, 0, 12), 0.15, 1.97, 0.83, -0.5),
    cyl(0.03, 0.03, 0.2, hi, -0.14, 1.24, 0.62, 10),
    cyl(0.075, 0.075, 0.1, ac, -0.14, 1.42, 0.62, 16),
    // salpicadero, volante, palancas
    rbox(0.44, 0.3, 0.1, azo, 0, 1.12, 0.06, 0.03),
    [-0.11, 0.02, 0.13].map((x, i) =>
      at(cyl(0.045 - i * 0.006, 0.045 - i * 0.006, 0.012, cr, 0, 0, 0, 14), x, 1.33, 0.006, Math.PI / 2),
    ),
    tube(
      [
        [0, 1.2, 0.05],
        [0, 1.46, -0.16],
      ],
      0.022,
      ne,
      2,
    ),
    at(torus(0.185, 0.018, ne), 0, 1.47, -0.17, Math.PI / 2 - 0.68),
    [0, 1, 2].map(i =>
      at(cyl(0.01, 0.01, 0.18, ac, 0, 0, 0, 6), 0, 1.47, -0.17, Math.PI / 2 - 0.68, 0, 0).rotateZ((i * tau) / 3),
    ),
    tube(
      [
        [0.16, 0.98, -0.1],
        [0.2, 1.25, -0.2],
      ],
      0.012,
      ac,
      2,
    ),
    sphere(0.03, mat('#c7362c', 0.4), 0.2, 1.26, -0.2, 10),
    box(0.9, 0.04, 0.55, hi, 0, 0.92, -0.18),
    // asiento de chapa sobre ballesta
    tube(
      [
        [0, 0.95, -0.35],
        [0, 1.02, -0.62],
        [0, 1.12, -0.55],
      ],
      0.025,
      hi,
      8,
    ),
    rbox(0.42, 0.06, 0.36, ne, 0, 1.12, -0.55, 0.03),
    at(rbox(0.42, 0.24, 0.05, ne, 0, 0, 0, 0.03), 0, 1.26, -0.74, -0.18),
    // arco de seguridad
    tube(
      [
        [-0.46, 0.8, -0.9],
        [-0.46, 1.6, -0.92],
        [-0.43, 2.02, -0.93],
        [-0.33, 2.12, -0.93],
        [0.33, 2.12, -0.93],
        [0.43, 2.02, -0.93],
        [0.46, 1.6, -0.92],
        [0.46, 0.8, -0.9],
      ],
      0.035,
      ne,
      40,
    ),
    // barra de tiro y luz giratoria
    box(0.12, 0.05, 0.5, hi, 0, 0.4, -1.2),
    cyl(0.02, 0.02, 0.12, ac, 0, 0.4, -1.4, 8),
    cyl(0.05, 0.055, 0.03, ne, 0.2, 2.15, -0.93, 14),
    cyl(0.04, 0.045, 0.09, mat('#f09a2a', 0.3), 0.2, 2.18, -0.93, 14),
  );
  return fuse(g, true);
}
export const duck = (male, kid) => {
  const b = mat(kid ? '#f2d45e' : male ? '#8d7f70' : '#a5835c', 0.85),
    h = mat(kid ? '#f2d45e' : male ? '#1f6b45' : '#8a6a48', 0.5),
    y = mat('#e8a02c', 0.6),
    g = group(
      (() => {
        const o = sphere(0.24, b, 0, 0.1, -0.02, 14);
        o.scale.set(0.82, 0.68, 1.35);
        return o;
      })(),
      [-1, 1].map(s => {
        const o = sphere(0.17, mat(kid ? '#e6c24a' : male ? '#6f6558' : '#8a6a48', 0.9), s * 0.13, 0.17, -0.06, 10);
        o.scale.set(0.45, 0.6, 1.35);
        return o;
      }),
      at(cyl(0.02, 0.12, 0.2, b, 0, 0, 0, 8), 0, 0.2, -0.36, -1),
      cyl(0.07, 0.1, 0.2, h, 0, 0.18, 0.22, 10),
      male && !kid ? at(torus(0.075, 0.018, M.white), 0, 0.25, 0.225, Math.PI / 2) : null,
      sphere(0.115, h, 0, 0.44, 0.25, 12),
      rbox(0.09, 0.035, 0.15, y, 0, 0.4, 0.38, 0.015),
      [-1, 1].map(s => sphere(0.018, M.black, s * 0.075, 0.47, 0.33, 6)),
    );
  return fuse(g);
};
export const dog = c => {
  const f = mat(c, 0.95),
    d = mat(shade(c, -0.15), 0.95),
    g = group(
      rbox(0.2, 0.22, 0.46, f, 0, 0.2, 0, 0.09),
      at(rbox(0.13, 0.2, 0.14, f, 0, 0, 0, 0.05), 0, 0.4, 0.2, 0.4),
      rbox(0.2, 0.18, 0.2, f, 0, 0.46, 0.28, 0.07),
      rbox(0.11, 0.09, 0.13, mat(shade(c, 0.12), 0.9), 0, 0.46, 0.42, 0.035),
      sphere(0.026, M.black, 0, 0.545, 0.49, 7),
      [-1, 1].map(k => [
        sphere(0.02, M.black, k * 0.055, 0.585, 0.375, 6),
        at(rbox(0.05, 0.13, 0.08, d, 0, 0, 0, 0.02), k * 0.115, 0.55, 0.26, 0, 0, k * 0.25),
        [0.15, -0.15].map(z => [
          cyl(0.032, 0.028, 0.22, f, k * 0.07, 0, z, 7),
          rbox(0.065, 0.04, 0.09, d, k * 0.07, 0, z + 0.01, 0.015),
        ]),
      ]),
      at(torus(0.085, 0.016, M.red), 0, 0.43, 0.22, 1.1),
      rbox(0.06, 0.012, 0.06, mat('#e58a8a'), 0, 0.455, 0.45, 0.005),
    );
  const t = fuse(
    group(
      tube(
        [
          [0, 0, 0],
          [0, 0.09, -0.08],
          [0, 0.2, -0.1],
        ],
        0.026,
        f,
        5,
      ),
    ),
  );
  t.position.set(0, 0.36, -0.21);
  fuse(g);
  g.add(t);
  g.tail = t;
  return g;
};
export const swanBoat = () => {
  const w = mat('#f7f4ec', 0.5),
    o = mat('#e2712a', 0.5),
    g = new THREE.Group(),
    hull = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 12), w);
  hull.scale.set(0.95, 0.55, 1.65);
  hull.position.y = 0.08;
  hull.castShadow = true;
  g.add(
    hull,
    [-1, 1].map(k =>
      [0, 1, 2, 3].map(i => {
        const q = sphere(0.5, i % 2 ? w : mat('#e9e4d6', 0.6), k * (0.84 + i * 0.015), 0.34 + i * 0.07, -0.15 - i * 0.32, 12);
        q.scale.set(0.22, 0.52 - i * 0.05, 1 - i * 0.1);
        return q;
      }),
    ),
    [0, 1, 2].map(i => at(cyl(0.02, 0.24 - i * 0.05, 0.7 - i * 0.1, w, 0, 0, 0, 8), (i - 1) * 0.22, 0.5, -1.6, -0.75)),
    tube(
      [
        [0, 0.25, 1.25],
        [0, 0.8, 1.72],
        [0, 1.45, 1.6],
        [0, 2.02, 1.3],
        [0, 2.32, 1.42],
      ],
      0.17,
      w,
      18,
    ),
    sphere(0.25, w, 0, 2.34, 1.5, 14),
    at(cyl(0.03, 0.13, 0.42, o, 0, 0, 0, 10), 0, 2.29, 1.72, Math.PI / 2 + 0.12),
    rbox(0.2, 0.1, 0.12, M.black, 0, 2.33, 1.7, 0.04),
    [-1, 1].map(k => sphere(0.045, M.black, k * 0.2, 2.42, 1.62, 8)),
    rbox(1.15, 0.12, 0.55, M.red, 0, 0.44, -0.42, 0.05),
    at(rbox(1.15, 0.5, 0.12, M.red, 0, 0, 0, 0.05), 0, 0.82, -0.72, -0.12),
    box(1.0, 0.05, 1.1, C.wood, 0, 0.36, 0.3),
    torus(0.17, 0.02, C.dark, 0, 0.95, 0.55),
    cyl(0.02, 0.02, 0.5, C.metal, 0, 0.45, 0.55, 6),
  );
  return fuse(g);
};
export const rowboat = () => {
  const h = mat('#2f8f89', 0.6),
    i = mat('#c08a52', 0.8),
    sh = new THREE.Shape();
  sh.moveTo(0, 1.9);
  sh.quadraticCurveTo(0.95, 1.1, 0.78, -1.5);
  sh.lineTo(-0.78, -1.5);
  sh.quadraticCurveTo(-0.95, 1.1, 0, 1.9);
  const ring = sh.clone(),
    ho = new THREE.Path();
  ho.moveTo(0, 1.7);
  ho.quadraticCurveTo(-0.82, 1.0, -0.67, -1.38);
  ho.lineTo(0.67, -1.38);
  ho.quadraticCurveTo(0.82, 1.0, 0, 1.7);
  ring.holes.push(ho);
  const E = (s, d, m, y) => {
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), m);
    o.rotation.x = -Math.PI / 2;
    o.rotation.z = Math.PI;
    o.position.y = y;
    o.castShadow = o.receiveShadow = true;
    return o;
  };
  return fuse(
    group(
      E(ring, 0.42, h, -0.02),
      E(ring, 0.05, mat('#f1e6cc', 0.6), 0.4),
      (() => {
        // el fondo, algo más estrecho que el casco: no asoma por el costado
        const o = E(sh, 0.05, i, 0.06);
        o.scale.set(0.95, 0.96, 1);
        return o;
      })(),
      [-0.7, 0.35].map(z => box(1.34, 0.06, 0.28, i, 0, 0.27, z)),
      [-1, 1].map(k => [
        at(cyl(0.025, 0.025, 1.9, i, 0, 0, 0, 7), k * 0.35, 0.36, -0.2, Math.PI / 2 - 0.05, 0, k * 0.1),
        torus(0.05, 0.014, C.metal, k * 0.82, 0.5, 0.1, false),
      ]),
    ),
  );
};
export const frog = () => {
  const g = mat('#5f9a3f', 0.6),
    l = mat('#c9d98a', 0.7);
  return fuse(
    group(
      (() => {
        const o = sphere(0.13, g, 0, 0.1, 0, 10);
        o.scale.set(1, 0.75, 1.2);
        return o;
      })(),
      (() => {
        const o = sphere(0.1, l, 0, 0.075, 0.04, 8);
        o.scale.set(0.95, 0.6, 1.2);
        return o;
      })(),
      [-1, 1].map(k => [
        sphere(0.042, g, k * 0.065, 0.19, 0.08, 8),
        sphere(0.024, M.black, k * 0.075, 0.2, 0.105, 6),
        (() => {
          const o = sphere(0.07, g, k * 0.12, 0.05, -0.06, 8);
          o.scale.set(0.6, 0.7, 1.4);
          return o;
        })(),
        rbox(0.07, 0.02, 0.09, g, k * 0.11, 0, 0.1, 0.01),
      ]),
    ),
  );
};

/** Tubo de grosor variable: r(t) da el radio y c(t, a) el color, con t de 0 a 1 y a alrededor. */
function gordo(pts, r, c, seg = 40, lados = 18) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))),
    fr = cu.computeFrenetFrames(seg, false),
    P = [],
    K = [],
    I = [],
    q = new THREE.Color();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg,
      o = cu.getPointAt(t),
      R = r(t);
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * tau,
        n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
      P.push(o.x + n.x * R, Math.max(0.004, o.y + n.y * R), o.z + n.z * R);
      q.set(c(t, n.y, a));
      K.push(q.r, q.g, q.b);
      if (i < seg && j < lados) {
        const k = i * (lados + 1) + j;
        I.push(k, k + lados + 1, k + 1, k + 1, k + lados + 1, k + lados + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const o = new THREE.Mesh(
    g,
    (PELO ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide })),
  );
  o.castShadow = o.receiveShadow = true;
  o.userData.live = true;
  return o;
}
let PELO;
/** Gato naranja atigrado, hecho una rosca y dormido. Devuelve el grupo con .lomo (respira), .rabo y .orejas. */
export function gato() {
  const a = '#dd8a3e',
    b = '#a85a22',
    w = '#f6eadb',
    raya =
      (n, k = 0.5) =>
      (t, y) =>
        y < -0.45 ? w : Math.sin(t * n) > k && y > -0.15 ? b : a,
    pelo = mat(a, 0.92),
    claro = mat(w, 0.92),
    osc = mat(b, 0.92),
    rosa = mat('#d98484', 0.7),
    ojo = mat('#3a2415', 0.6);
  // lomo en media luna, de la grupa a los hombros
  const lomo = gordo(
      [
        [-0.13, 0.13, 0.2],
        [-0.31, 0.16, 0.08],
        [-0.33, 0.175, -0.13],
        [-0.13, 0.18, -0.28],
        [0.13, 0.17, -0.24],
        [0.27, 0.155, -0.08],
        [0.225, 0.15, 0.05],
      ],
      t => 0.02 + 0.175 * Math.pow(Math.sin(Math.PI * (0.13 + t * 0.79)), 0.55),
      raya(44),
      46,
      20,
    ),
    // muslo recogido
    muslo = sphere(0.155, pelo, -0.17, 0.13, 0.13, 20),
    rabo = gordo(
      [
        // sigue la curva de la grupa y se recoge hasta las patas
        [-0.19, 0.12, 0.17],
        [-0.07, 0.09, 0.265],
        [0.05, 0.062, 0.305],
        [0.16, 0.05, 0.285],
        [0.25, 0.05, 0.215],
      ],
      t => (0.046 + 0.05 * Math.pow(1 - t, 3)) * (t > 0.92 ? Math.sqrt(Math.max(0.02, (1 - t) / 0.08)) : 1),
      t => (t > 0.86 ? w : Math.sin(t * 34) > 0.25 ? b : a),
      30,
      12,
    );
  muslo.scale.set(1.1, 0.85, 0.95);
  // cabeza apoyada en las patas
  const cab = group(
    (() => {
      const o = sphere(0.145, pelo, 0, 0, 0, 24);
      o.scale.set(1.08, 0.9, 0.95);
      return o;
    })(),
    [-1, 1].map(s => {
      const o = sphere(0.06, claro, s * 0.04, -0.045, 0.108, 14);
      o.scale.set(1, 0.75, 0.8);
      return o;
    }),
    sphere(0.019, rosa, 0, -0.012, 0.152, 10),
    // ojos cerrados: dos arcos contentos
    [-1, 1].map(s =>
      tube(
        [-1, -0.5, 0, 0.5, 1].map(k => [
          s * 0.064 + k * 0.03,
          0.014 - (1 - k * k) * 0.012,
          0.128 - Math.abs(s * 0.064 + k * 0.03) * 0.32 + 0.012,
        ]),
        0.0055,
        ojo,
        10,
      ),
    ),
    // rayas de la frente
    [-0.035, 0, 0.035].map(x =>
      tube(
        [
          [x, 0.072, 0.108],
          [x * 1.3, 0.112, 0.062],
          [x * 1.5, 0.13, 0.005],
        ],
        0.0085,
        osc,
        8,
      ),
    ),
    // bigotes
    [-1, 1].flatMap(s =>
      [-0.02, 0, 0.02].map(y =>
        tube(
          [
            [s * 0.06, -0.035 + y * 0.3, 0.14],
            [s * 0.13, -0.035 + y, 0.15],
            [s * 0.195, -0.05 + y * 1.8, 0.13],
          ],
          0.0017,
          M.white,
          6,
        ),
      ),
    ),
  );
  const orejas = [-1, 1].map(s => {
    const o = group(
      (() => {
        const e = cyl(0.004, 0.062, 0.1, pelo, 0, 0, 0, 4);
        e.scale.z = 0.45;
        return e;
      })(),
      (() => {
        const e = cyl(0.003, 0.04, 0.074, rosa, 0, 0.006, 0.013, 4);
        e.scale.z = 0.3;
        return e;
      })(),
    );
    o.position.set(s * 0.082, 0.088, 0.0);
    o.rotation.z = -s * 0.28;
    cab.add(o);
    return o;
  });
  cab.position.set(0.2, 0.15, 0.1);
  cab.rotation.set(0.16, 0.42, -0.14);
  const patas = [
    [0.16, 0.05, 0.2],
    [0.29, 0.05, 0.12],
  ].map(([x, y, z]) => {
    const o = sphere(0.052, claro, x, y, z, 14);
    o.scale.set(1, 0.8, 1.5);
    o.rotation.y = 0.5;
    return o;
  });
  const g = group(lomo, muslo, rabo, cab, patas);
  Object.assign(g, { lomo, rabo, orejas, cab });
  return g;
}
