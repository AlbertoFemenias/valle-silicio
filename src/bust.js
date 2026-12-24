// Retratos: bustos 3D de los vecinos, fotografiados una sola vez al arrancar.
import * as THREE from 'three';
import { lbox, mat, sphere as S0, cyl as C0, torus as T0, box as B0, lathe as L0, tube as U0, group, M } from './kit3d.js';
// det: finura de las formas. 1 para el retrato; menos para los muñecos que andan por la calle.
let det = 1;
const box = (...a) => (det < 1 ? lbox(...a) : B0(...a));
const q = (n, m) => Math.max(m, Math.round(n * det)),
  sphere = (r, m, x, y, z, s = 24) => S0(r, m, x, y, z, q(s, 6)),
  cyl = (a, b, h, m, x, y, z, s = 28, ax) => C0(a, b, h, m, x, y, z, q(s, 8), ax),
  lathe = (p, m, x, y, z, s = 32) => L0(p, m, x, y, z, q(s, 10)),
  tube = (p, r, m, s = 40, c) =>
    det === 1
      ? U0(p, r, m, s, c)
      : (() => {
          const o = U0(p, r, m, q(s, 4), c);
          return o;
        })();
const TG = new Map(),
  torus = (R, r, m, x = 0, y = 0, z = 0, flat = true, arc = Math.PI * 2) => {
    if (det === 1) return T0(R, r, m, x, y, z, flat, arc);
    const k = [R, r, arc] + '';
    if (!TG.has(k)) TG.set(k, new THREE.TorusGeometry(R, r, 6, 16, arc));
    const o = new THREE.Mesh(TG.get(k), m);
    o.position.set(x, y, z);
    if (flat) o.rotation.x = Math.PI / 2;
    return o;
  };
export const P = {
  simon: { skin: '#d9a077', hair: '#2b2023', top: '#7a4fb5', bg: '#33224f' },
  // gente de la calle: no tienen retrato, solo cabeza
  jan: { g: 1, skin: '#d9a47c', hair: '#5a3a26', top: '#e8912d', s: 'corto' },
  v1: { g: 1, skin: '#e8b48c', hair: '#4a3020', top: '#7a8f5a', s: 'corto', gl: 1 },
  v2: { g: 1, skin: '#8f5d3c', hair: '#2a1c18', top: '#a85a7a', s: 'rizos' },
  v3: { g: 1, skin: '#f0c3a0', hair: '#c79a4a', top: '#5a7aa8', s: 'melena' },
  v4: { g: 1, skin: '#e2ab84', hair: '#e0d8c8', top: '#c9a04a', s: 'boina', be: 1 },
  v5: { g: 1, skin: '#e6b796', hair: '#8a3b22', top: '#4a8f8a', s: 'coleta' },
  v6: { g: 1, skin: '#a8744c', hair: '#1a1a1d', top: '#c26a4a', s: 'gorro' },
  v7: { g: 1, skin: '#e8c4a0', hair: '#6b4a2e', top: '#33588f', s: 'visera', be: 1 },
  v8: { g: 1, skin: '#f0cbb0', hair: '#9a9a96', top: '#8d6bd1', s: 'melena', gl: 1 },
  w1: { g: 1, skin: '#e8b48c', hair: '#3a2418', top: '#f4efe4', s: 'gorro' },
  w2: { g: 1, skin: '#9a653f', hair: '#1d1714', top: '#2f8f89', s: 'visera' },
  w3: { g: 1, skin: '#f0c3a0', hair: '#b0481f', top: '#e58fa6', s: 'coleta' },
  w4: { g: 1, skin: '#e2ab84', hair: '#5a4030', top: '#5f7f62', s: 'boina', be: 1 },
  w5: { g: 1, skin: '#d9a47c', hair: '#8a8a86', top: '#c9702e', s: 'visera', be: 1, gl: 1 },
  candela: { skin: '#f0c3a0', hair: '#b0481f', top: '#c94f7c', bg: '#4a1f33' },
  kelvin: { skin: '#8f5d3c', hair: '#2a1e18', top: '#eef0f2', bg: '#1f3558' },
  becky: { skin: '#e8b48c', hair: '#c79a4a', top: '#c9702e', bg: '#4a2a14' },
  celsa: { skin: '#c98f63', hair: '#4a4340', top: '#a05a3c', bg: '#47201c' },
  pascual: { skin: '#e6b796', hair: '#b9b4ac', top: '#7a6bb0', bg: '#2e2748' },
  nerea: { skin: '#e8b48c', hair: '#3a2418', top: '#c7362c', bg: '#22344f' },
  bruno: { skin: '#e2ab84', hair: '#2f2620', top: '#33415a', bg: '#4a2a14' },
  newton: { skin: '#d9a07a', hair: '#dcdcdc', top: '#6a6f86', bg: '#262a3a' },
  amparo: { skin: '#e8b996', hair: '#d8d8de', top: '#e2574c', bg: '#5b2a33' },
  walter: { skin: '#e2ab84', hair: '#6b4a2e', top: '#4f8f5b', bg: '#25412f' },
  julia: { skin: '#f0c3a0', hair: '#8a3f22', top: '#f0e8d8', bg: '#5a3d18' },
  farah: { skin: '#b07a50', hair: '#1f1b1f', top: '#3aa6a0', bg: '#17413f' },
  hertha: { skin: '#f0cbb0', hair: '#d9cbb0', top: '#8d6bd1', bg: '#3a2c5c' },
  omar: { skin: '#9a653f', hair: '#17161a', top: '#3f7fd8', bg: '#1c325a' },
};
/** Cabeza (y, si se pide, hombros) de alguien. Mira hacia +z. */
export function face(who, d0 = 1, torso = true) {
  det = d0;
  try {
    return face0(who, torso);
  } finally {
    det = 1;
  }
}
function face0(who, torso) {
  const d = P[who],
    sk = mat(d.skin, 0.55),
    h = mat(d.hair, 0.8),
    t = mat(d.top, 0.75),
    w = mat('#fff', 0.25),
    k = mat('#1b1a20', 0.2),
    lip = mat('#a8484a', 0.6);
  const g = group();
  if (torso)
    g.add(
      lathe(
        [
          [0, -1.6],
          [1.15, -1.6],
          [1.05, -0.95],
          [0.62, -0.62],
          [0.3, -0.52],
          [0, -0.5],
        ],
        t,
      ),
    );
  g.add(cyl(0.22, 0.27, 0.5, sk, 0, -0.75, 0));
  const hd = sphere(0.66, sk, 0, 0.2, 0, 40);
  hd.scale.set(0.93, 1.04, 0.92);
  g.add(
    hd,
    sphere(0.13, sk, -0.62, 0.12, 0),
    sphere(0.13, sk, 0.62, 0.12, 0),
    sphere(0.095, mat(new THREE.Color(d.skin).offsetHSL(0, 0.06, -0.05), 0.6), 0, 0.1, 0.62),
  );
  for (const s of [-1, 1]) {
    const e = sphere(0.115, w, s * 0.225, 0.25, 0.515);
    e.scale.z = 0.5;
    const b = box(0.2, 0.045, 0.06, h, s * 0.235, 0.41, 0.56, 0.02);
    b.rotation.z = -s * (who === 'amparo' ? 0.2 : 0.06);
    g.add(
      e,
      sphere(0.06, k, s * 0.215, 0.245, 0.575),
      sphere(0.017, w, s * 0.215 + 0.02, 0.27, 0.632),
      b,
      sphere(0.1, mat(new THREE.Color(d.skin).lerp(new THREE.Color('#e0564a'), 0.35), 0.9), s * 0.38, 0.03, 0.43),
    );
  }
  const m = tube(
    [
      [-0.17, -0.12, 0.56],
      [0, -0.19, 0.61],
      [0.17, -0.12, 0.56],
    ],
    0.026,
    lip,
    16,
  );
  g.add(m);
  const cap = (r = 0.69, th = 1.75, y = 0.24, z = -0.05, tilt = -0.55) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(r, q(36, 14), q(24, 7), 0, Math.PI * 2, 0, th), h);
    o.position.set(0, y, z);
    o.rotation.x = tilt;
    return o;
  };
  h.side = THREE.DoubleSide;
  const beard = () => {
      const b = sphere(0.45, h, 0, -0.17, 0.2);
      b.scale.set(1.05, 0.72, 0.86);
      const q = tube(
        [
          [-0.24, -0.06, 0.56],
          [0, -0.01, 0.64],
          [0.24, -0.06, 0.56],
        ],
        0.05,
        h,
        14,
      );
      return [b, q];
    },
    glasses = c => [-1, 1].map(s => torus(0.165, 0.02, mat(c, 0.4), s * 0.225, 0.25, 0.62, false));
  if (who === 'candela') {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        y = 1 - (i / 46) * 1.5,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        z = Math.sin(a) * r * 0.62 - 0.16;
      if (z > 0.22 && y < 0.72) continue;
      g.add(sphere(0.2, h, Math.cos(a) * r * 0.66, 0.22 + y * 0.68, z, 10));
    }
    g.add([-1, 1].map(s => sphere(0.06, M.brass, s * 0.68, -0.04, 0.06, 12)));
  }
  if (who === 'kelvin')
    g.add(beard(), torus(0.3, 0.05, M.dark, 0, -0.6, 0.02), torso ? box(0.7, 0.8, 0.04, M.blue, 0, -1.55, 0.98, 0.02) : null);
  if (who === 'becky') {
    g.add(cap(0.7, 1.9), cyl(0.7, 0.71, 0.34, mat('#c7362c'), 0, 0.6, -0.04, 30), sphere(0.7, mat('#c7362c'), 0, 0.72, -0.05));
    g.children.at(-1).scale.y = 0.5;
    const v = cyl(0.5, 0.5, 0.05, mat('#a02a22'), 0, 0.6, 0.45, 24);
    g.add(v);
    const tl = sphere(0.22, h, 0.55, -0.3, -0.3);
    tl.scale.y = 2;
    g.add(tl);
  }
  if (who === 'celsa')
    // Jaime: pelo corto, barba y mandil
    g.add(cap(0.68, 1.35, 0.22, -0.07, -0.7), beard(), torso ? box(0.8, 0.7, 0.05, M.white, 0, -1.6, 0.98, 0.03) : null);
  const melena = (y = 1.8) => [
    ...[-1, 1].map(s => {
      const o = sphere(0.24, h, s * 0.56, -0.2, -0.08);
      o.scale.y = y;
      return o;
    }),
    (() => {
      const o = sphere(0.56, h, 0, -0.12, -0.32);
      o.scale.y = 1.15;
      return o;
    })(),
  ];
  if (who === 'pascual')
    // Ángela: melena corta, gafas y pañuelo
    g.add(cap(0.71, 1.75), melena(1.35), glasses('#2f4a7a'), torus(0.32, 0.12, mat('#efb62c'), 0, -0.62, 0.02));
  if (who === 'nerea') {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.76, q(30, 14), q(16, 7), 0, 7, 0, 1.5), mat('#e9e4d8', 0.9));
    o.position.set(0, 0.44, -0.06);
    g.add(
      cap(0.7, 1.75),
      melena(2.1),
      o,
      torus(0.72, 0.1, mat('#c7362c', 0.9), 0, 0.52, -0.06),
      sphere(0.17, mat('#c7362c', 0.9), 0, 1.24, -0.06, 12),
      torus(0.34, 0.14, mat('#e9e4d8', 0.9), 0, -0.62, 0.02),
    );
  }
  if (who === 'bruno')
    g.add(
      cap(0.7, 1.55),
      box(0.8, 0.18, 0.22, h, -0.06, 0.6, 0.38, 0.08),
      torso ? box(0.14, 0.7, 0.04, mat('#efb62c'), 0, -1.35, 0.93, 0.02) : null,
      torso ? box(0.4, 0.26, 0.04, M.white, 0, -0.95, 0.72, 0.02) : null,
    );
  if (who === 'newton') {
    g.add(
      cap(0.68, 1.6),
      beard(),
      cyl(0.7, 0.72, 0.3, mat('#2f3d5e'), 0, 0.62, -0.05, 30),
      cyl(0.76, 0.76, 0.08, mat('#232e48'), 0, 0.92, -0.05, 30),
      box(0.8, 0.05, 0.34, mat('#14181f'), 0, 0.58, 0.68, 0.02),
      sphere(0.08, M.brass, 0, 0.78, 0.66, 10),
    );
  }
  if (who === 'amparo') {
    g.add(
      cap(),
      sphere(0.3, h, 0, 0.95, -0.2),
      [-1, 1].map(s => torus(0.165, 0.022, mat('#c0392f', 0.4), s * 0.225, 0.25, 0.62, false)),
      box(0.12, 0.025, 0.02, mat('#c0392f', 0.4), 0, 0.26, 0.64, 0),
      torus(0.32, 0.13, M.yellow, 0, -0.62, 0.02),
    );
    const p = cyl(0.03, 0.03, 0.55, M.yellow, 0.55, 0.45, 0.25, 8);
    p.rotation.x = 1.1;
    g.add(p);
  }
  if (who === 'walter') {
    g.add(cap(0.68, 1.5, 0.2, -0.04, -0.5));
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.76, q(36, 14), q(20, 6), 0, 7, 0, 1.45), M.yellow);
    hm.position.set(0, 0.36, -0.02);
    g.add(hm, torus(0.74, 0.05, M.yellow, 0, 0.44, 0), box(0.14, 0.1, 1.2, M.yellow, 0, 1.05, -0.02, 0.05));
    const mo = tube(
      [
        [-0.27, -0.09, 0.55],
        [-0.1, -0.01, 0.63],
        [0, -0.03, 0.65],
        [0.1, -0.01, 0.63],
        [0.27, -0.09, 0.55],
      ],
      0.065,
      h,
      20,
    );
    g.add(mo, box(0.16, 0.07, 0.02, M.white, -0.36, 0.5, 0.52, 0.02));
  }
  if (who === 'julia') {
    g.add(
      cap(),
      sphere(0.24, h, -0.6, -0.12, -0.12),
      sphere(0.24, h, 0.6, -0.12, -0.12),
      cyl(0.52, 0.5, 0.3, M.white, 0, 0.72, -0.08, 32),
    );
    for (const [x, z, r] of [
      [0, -0.1, 0.42],
      [-0.32, 0, 0.32],
      [0.32, 0, 0.32],
      [0, 0.22, 0.32],
    ])
      g.add(sphere(r, M.white, x, 1.12, z));
  }
  if (who === 'farah') {
    g.add(cap(0.71, 1.9), sphere(0.36, h, 0, -0.1, -0.45), box(0.5, 0.05, 0.05, mat('#3aa6a0'), 0, 0.68, 0.45, 0.02));
    if (torso)
      g.add(
        tube(
          [
            [-0.42, -0.6, 0.35],
            [-0.3, -1.05, 0.72],
            [0, -1.2, 0.85],
            [0.3, -1.05, 0.72],
            [0.42, -0.6, 0.35],
          ],
          0.04,
          mat('#22303a'),
          24,
        ),
        cyl(0.11, 0.11, 0.05, M.steel, 0, -1.25, 0.88, 20, 'z'),
      );
  }
  if (who === 'hertha') {
    g.add(
      cap(0.7, 1.8),
      [-1, 1].map(s => {
        const o = sphere(0.24, h, s * 0.58, -0.2, 0);
        o.scale.y = 1.7;
        return o;
      }),
      box(1.0, 0.2, 0.2, h, 0, 0.62, 0.4, 0.09),
      torus(0.72, 0.05, mat('#23242c'), 0, 0.25, 0, false, Math.PI),
      [-1, 1].map(s => cyl(0.2, 0.2, 0.16, mat('#e2574c'), s * 0.7, 0.15, 0, 24, 'x')),
    );
  }
  if (who === 'simon') {
    g.add(
      cap(0.7, 1.7),
      tube(
        [
          [-0.2, -0.05, 0.6],
          [-0.34, -0.03, 0.56],
          [-0.42, 0.06, 0.5],
        ],
        0.028,
        h,
        8,
      ),
      tube(
        [
          [0.2, -0.05, 0.6],
          [0.34, -0.03, 0.56],
          [0.42, 0.06, 0.5],
        ],
        0.028,
        h,
        8,
      ),
      box(0.4, 0.06, 0.06, h, 0, -0.05, 0.6, 0.03),
      cyl(0.66, 0.7, 0.42, mat('#7a4fb5'), 0, 0.62, -0.08, 26),
      cyl(0.71, 0.71, 0.1, M.yellow, 0, 0.6, -0.08, 26),
      torus(0.33, 0.12, M.yellow, 0, -0.62, 0.02),
    );
  }
  if (d.g) {
    if (d.s === 'corto') g.add(cap(0.7, 1.6), box(0.8, 0.16, 0.2, h, 0.05, 0.6, 0.38, 0.08));
    if (d.s === 'rizos')
      for (let i = 0; i < 30; i++) {
        const a = i * 2.4,
          y = 1 - (i / 30) * 1.35,
          r = Math.sqrt(Math.max(0, 1 - y * y)),
          z = Math.sin(a) * r * 0.62 - 0.14;
        if (z > 0.24 && y < 0.72) continue;
        g.add(sphere(0.23, h, Math.cos(a) * r * 0.64, 0.24 + y * 0.66, z, 10));
      }
    if (d.s === 'melena') {
      g.add(
        cap(0.71, 1.8),
        [-1, 1].map(s => {
          const o = sphere(0.24, h, s * 0.56, -0.2, -0.08);
          o.scale.y = 1.8;
          return o;
        }),
        (() => {
          const o = sphere(0.56, h, 0, -0.12, -0.32);
          o.scale.y = 1.15;
          return o;
        })(),
      );
    }
    if (d.s === 'coleta') {
      const o = sphere(0.2, h, 0, -0.05, -0.78);
      o.scale.y = 2;
      g.add(cap(0.7, 1.75), o, torus(0.1, 0.04, M.red, 0, 0.26, -0.74, false));
    }
    if (d.s === 'boina') {
      const o = sphere(0.78, mat('#4a5568'), 0.06, 0.62, -0.06);
      o.scale.y = 0.34;
      g.add(cap(0.68, 1.5), o, cyl(0.66, 0.66, 0.1, mat('#3b4557'), 0, 0.46, -0.04, 24));
    }
    if (d.s === 'gorro')
      g.add(
        cap(0.69, 1.7),
        (() => {
          const o = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 8, 0, 7, 0, 1.5), mat('#2f8f89'));
          o.position.set(0, 0.32, -0.04);
          return o;
        })(),
        torus(0.71, 0.09, mat('#256f6a'), 0, 0.38, -0.04),
        sphere(0.15, M.white, 0, 1.12, -0.04, 10),
      );
    if (d.s === 'visera')
      g.add(
        cap(0.69, 1.6),
        (() => {
          const o = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 8, 0, 7, 0, 1.45), mat('#23304a'));
          o.position.set(0, 0.34, -0.04);
          return o;
        })(),
        box(0.8, 0.06, 0.5, mat('#1b2438'), 0, 0.42, 0.74, 0.03),
      );
    if (d.be) g.add(beard());
    if (d.gl) g.add(glasses('#2a2a30'));
  }
  if (who === 'omar') {
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4,
        y = 1 - (i / 60) * 0.95,
        r = Math.sqrt(1 - y * y);
      const z = Math.sin(a) * r * 0.66 - 0.1;
      if (z > 0.33 && y < 0.7) continue;
      g.add(sphere(0.17, h, Math.cos(a) * r * 0.64, 0.24 + y * 0.66, z, 10));
    }
    g.add(
      // cascos de los que tapan la oreja: diadema por encima del pelo, almohadillas, tapa con su aro de luz y micro
      tube(
        Array.from({ length: 15 }, (_, i) => {
          const a = (i / 14) * Math.PI;
          return [Math.cos(a) * 0.86, 0.16 + Math.sin(a) * 1.0, -0.04];
        }),
        0.06,
        mat('#2b2f38', 0.5),
        36,
      ),
      tube(
        Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (0.27 + (i / 8) * 0.46);
          return [Math.cos(a) * 0.8, 0.16 + Math.sin(a) * 0.94, -0.04];
        }),
        0.075,
        mat('#3f7fd8', 0.8),
        24,
      ),
      [-1, 1].map(s => {
        const al = sphere(0.27, mat('#1b1e25', 0.9), s * 0.7, 0.1, 0),
          ta = sphere(0.25, mat('#e9ecf1', 0.35), s * 0.83, 0.1, 0),
          luz = mat('#35e0ff', 0.4);
        al.scale.set(0.42, 1.08, 0.95);
        ta.scale.set(0.42, 1.05, 0.92);
        luz.emissive.set('#35e0ff');
        luz.emissiveIntensity = 0.55;
        const aro = torus(0.14, 0.022, luz, s * 0.915, 0.1, 0, false);
        aro.rotation.y = Math.PI / 2;
        return [al, ta, aro, box(0.07, 0.24, 0.1, mat('#2b2f38', 0.5), s * 0.87, 0.26, -0.04, 0.03)];
      }),
      tube(
        [
          [-0.8, -0.04, 0.08],
          [-0.74, -0.22, 0.36],
          [-0.52, -0.3, 0.6],
          [-0.3, -0.27, 0.7],
        ],
        0.026,
        mat('#2b2f38', 0.5),
        18,
      ),
      sphere(0.07, mat('#1b1e25', 0.95), -0.27, -0.265, 0.71),
      tube(
        [
          [-0.3, -0.62, 0.2],
          [0, -0.85, 0.62],
          [0.3, -0.62, 0.2],
        ],
        0.09,
        t,
        16,
      ),
    );
    g.children.at(-3);
  }
  return g;
}
export function portraits(renderer, env) {
  const out = {},
    S = new THREE.Scene();
  S.environment = env;
  S.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(27, 1, 0.1, 30);
  cam.position.set(0.5, 0.35, 5.4);
  cam.lookAt(0, 0.08, 0);
  const a = new THREE.DirectionalLight('#ffe0b8', 2.6),
    b = new THREE.DirectionalLight('#6f9cff', 2);
  a.position.set(-3, 3, 4);
  b.position.set(4, 1, -2);
  S.add(a, b);
  const sz = 320,
    old = renderer.getSize(new THREE.Vector2()),
    pr = renderer.getPixelRatio(),
    tm = renderer.toneMapping;
  renderer.setPixelRatio(1);
  renderer.setSize(sz, sz, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  for (const who in P) {
    if (P[who].g) continue;
    const f = face(who);
    f.rotation.y = 0.12;
    S.add(f);
    S.background = new THREE.Color(P[who].bg);
    renderer.render(S, cam);
    out[who] = renderer.domElement.toDataURL('image/jpeg', 0.88);
    S.remove(f);
    f.traverse(o => o.geometry?.dispose?.());
  }
  renderer.setPixelRatio(pr);
  renderer.setSize(old.x, old.y, false);
  renderer.toneMapping = tm;
  return out;
}
