// Lo que sale del lago, esculpido. El morro mira hacia +z; miden 1 de largo y luego se escalan a sus centímetros.
import * as THREE from 'three';
import { elip, cono, une, corta, resta, espejo, malla, smax } from './escultor.js';
import { cyl, sphere, group, mat, tube, M } from './kit3d.js';
import { rgb, tono } from './cabezas.js';
const mz = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  sv = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
const PM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.12, side: THREE.DoubleSide });
const pinta = (g, f) => {
  const P = g.attributes.position,
    a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) a.set(f(P.getX(i), P.getY(i), P.getZ(i)), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  const o = new THREE.Mesh(g, PM);
  o.castShadow = true;
  return o;
};
/** Aleta plana y fina a partir de su contorno (z, y). */
const aleta = (pts, c, g = 0.012) => {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))),
    q = new THREE.ExtrudeGeometry(s, {
      depth: g,
      bevelEnabled: true,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      bevelSegments: 1,
      steps: 1,
    });
  q.translate(0, 0, -g / 2);
  q.rotateY(-Math.PI / 2);
  const o = new THREE.Mesh(q, mat(c, 0.5));
  o.castShadow = true;
  return o;
};
const PEZ = {
  trucha: {
    al: 0.115,
    an: 0.06,
    c: '#8a8f5a',
    v: '#efe4c8',
    cola: 0.13,
    moteado: 1,
    dorsal: [
      [0.02, 0.1],
      [-0.02, 0.19],
      [-0.13, 0.17],
      [-0.14, 0.09],
    ],
  },
  carpa: {
    al: 0.165,
    an: 0.095,
    c: '#a8743a',
    v: '#f0cf8c',
    cola: 0.16,
    escamas: 1,
    dorsal: [
      [0.1, 0.14],
      [0.06, 0.25],
      [-0.05, 0.22],
      [-0.2, 0.17],
      [-0.22, 0.1],
    ],
  },
  perca: {
    al: 0.15,
    an: 0.07,
    c: '#7f9a4a',
    v: '#f2ecc2',
    cola: 0.13,
    rayas: 1,
    al2: '#d8622e',
    dorsal: [
      [0.13, 0.13],
      [0.11, 0.26],
      [0.02, 0.27],
      [-0.05, 0.19],
      [-0.07, 0.24],
      [-0.16, 0.19],
      [-0.17, 0.09],
    ],
  },
  lucio: {
    al: 0.085,
    an: 0.058,
    c: '#5f7a42',
    v: '#e9e6b8',
    cola: 0.12,
    largo: 1,
    motas: 1,
    dorsal: [
      [-0.2, 0.07],
      [-0.21, 0.17],
      [-0.31, 0.15],
      [-0.32, 0.05],
    ],
  },
};
function pez(id) {
  const d = PEZ[id],
    h = 0.017,
    f = une(
      0.12,
      elip(0, 0, 0.08, d.an, d.al, 0.3),
      elip(0, -0.005, 0.3, d.an * 0.86, d.al * (d.largo ? 0.62 : 0.74), d.largo ? 0.2 : 0.14),
      cono([0, 0, -0.05], [0, 0.005, -0.37], d.an * 0.62, 0.022),
    ),
    boca = elip(0, -d.al * 0.24, 0.47, 0.05, 0.012, 0.08),
    c = rgb(d.c),
    cl = rgb(tono(d.c, 0.09, 0.05)),
    v = rgb(d.v),
    o = rgb(tono(d.c, -0.2)),
    g = group(
      pinta(malla(resta(0.012, f, boca), [-0.14, -0.22, -0.44, 0.14, 0.22, 0.54], h), (x, y, z) => {
        let k = mz(c, v, sv(0.02, -0.75, y / d.al));
        k = mz(k, cl, 0.5 * sv(0.5, 0, Math.abs(y / d.al - 0.1)));
        if (d.rayas) k = mz(k, o, 0.75 * sv(0.35, 0.85, Math.sin(z * 34 + 0.6)) * sv(-0.55, 0.1, y / d.al) * sv(0.33, 0.24, z));
        if (d.moteado || d.motas) {
          const m = Math.sin(z * 61 + y * 23) * Math.sin(y * 74 - z * 11);
          k = mz(k, d.motas ? v : o, 0.8 * sv(0.62, 0.8, m) * sv(-0.5, 0, y / d.al) * sv(0.34, 0.28, z));
          if (d.moteado) k = mz(k, rgb('#d9714f'), 0.45 * sv(0.22, 0, Math.abs(y / d.al + 0.05)) * sv(0.3, 0.2, z));
        }
        if (d.escamas)
          k = mz(k, o, 0.4 * sv(0.45, 0.95, Math.sin(z * 58 + Math.sin(y * 46) * 1.4) * Math.sin(y * 46 + 1)) * sv(0.26, 0.2, z));
        // la agalla
        const a = Math.hypot((z - 0.36) * 1.0, y * 0.9) - (d.largo ? 0.14 : 0.16);
        if (z < 0.36) k = mz(k, o, 0.6 * sv(0.014, 0, Math.abs(a)) * sv(0.9, 0.6, Math.abs(y / d.al)));
        return k;
      }),
    ),
    al = d.al2 || tono(d.c, -0.06),
    t = d.cola;
  g.add(
    aleta(d.dorsal, al),
    aleta(
      [
        [-0.16, -d.al * 0.45],
        [-0.2, -d.al - 0.05],
        [-0.27, -d.al * 0.95],
        [-0.27, -d.al * 0.25],
      ],
      al,
    ),
  );
  const cola = group(
    aleta(
      [
        [0.03, 0.018],
        [-0.05, 0.05],
        [-0.15, t],
        [-0.11, 0.0],
        [-0.15, -t],
        [-0.05, -0.05],
        [0.03, -0.018],
      ],
      al,
      0.01,
    ),
  );
  cola.position.set(0, 0.004, -0.36);
  g.add(cola);
  for (const s of [-1, 1]) {
    const p = aleta(
      [
        [0, 0.015],
        [-0.11, 0.035],
        [-0.13, -0.025],
        [-0.02, -0.02],
      ],
      al,
      0.008,
    );
    p.position.set(s * d.an * 0.86, -d.al * 0.35, 0.2);
    p.rotation.set(0.3, -s * 0.6, 0);
    const y = d.al * 0.2,
      z = 0.37,
      x = d.an * 0.62;
    g.add(
      p,
      sphere(0.021, mat('#f3e7b0', 0.2), s * x, y, z, 12),
      sphere(0.0135, mat('#0f0f12', 0.1), s * (x + 0.0105), y, z + 0.003, 10),
      sphere(0.004, mat('#fff', 0.2), s * (x + 0.022), y + 0.006, z + 0.007, 6),
    );
  }
  g.cola = cola;
  return g;
}
const OTROS = {
  cangrejo() {
    const c = '#b5463c',
      k = rgb(c),
      o = rgb(tono(c, -0.12)),
      cuerpo = une(
        0.03,
        elip(0, 0.02, 0.1, 0.105, 0.075, 0.17),
        ...[0, 1, 2, 3, 4].map(i => elip(0, 0.012 - i * 0.004, -0.09 - i * 0.075, 0.09 - i * 0.008, 0.062 - i * 0.005, 0.047)),
      ),
      cola = espejo(une(0.01, elip(0, 0, -0.46, 0.035, 0.014, 0.065), elip(0.06, 0, -0.44, 0.042, 0.014, 0.06))),
      pinza = espejo(
        une(
          0.02,
          cono([0.08, 0.01, 0.2], [0.19, 0.03, 0.27], 0.022, 0.024),
          resta(0.01, elip(0.205, 0.035, 0.4, 0.06, 0.038, 0.13), elip(0.195, 0.035, 0.5, 0.013, 0.08, 0.085)),
        ),
      );
    const patas = [-1, 1].flatMap(s =>
      [0, 1, 2, 3].map(i =>
        tube(
          [
            [s * 0.07, 0, 0.14 - i * 0.06],
            [s * 0.19, 0.05, 0.16 - i * 0.085],
            [s * 0.26, -0.08, 0.15 - i * 0.1],
          ],
          0.012,
          mat(tono(c, -0.05), 0.5),
          8,
        ),
      ),
    );
    return group(
      pinta(malla(une(0.012, cuerpo, cola), [-0.16, -0.1, -0.56, 0.16, 0.13, 0.32], 0.016), (x, y, z) =>
        mz(k, o, 0.5 + 0.5 * Math.sin(z * 84)),
      ),
      pinta(malla(pinza, [-0.3, -0.06, 0.12, 0.3, 0.12, 0.58], 0.015), (x, y, z) => mz(k, [0.2, 0.02, 0.02], sv(0.46, 0.54, z))),
      patas,
      [-1, 1].map(s => [
        sphere(0.02, mat('#101014', 0.2), s * 0.045, 0.085, 0.24, 10),
        tube(
          [
            [s * 0.03, 0.04, 0.26],
            [s * 0.1, 0.12, 0.45],
            [s * 0.2, 0.09, 0.66],
          ],
          0.004,
          mat(c),
          10,
        ),
      ]),
    );
  },
  bota() {
    const c = '#6b4a34',
      k = rgb(c),
      o = rgb(tono(c, -0.1)),
      f0 = une(
        0.12,
        cono([0, 0.1, -0.2], [0, 0.62, -0.24], 0.155, 0.16),
        elip(0, 0.05, 0.12, 0.145, 0.13, 0.3),
        elip(0, 0.05, -0.2, 0.15, 0.13, 0.17),
      ),
      hueco = cono([0, 0.3, -0.235], [0, 0.9, -0.25], 0.12, 0.13),
      f = resta(
        0.02,
        corta(0.02, f0, (x, y) => Math.max(y - 0.62, -0.05 - y)),
        hueco,
      );
    const g = group(
      pinta(malla(f, [-0.22, -0.1, -0.46, 0.22, 0.68, 0.48], 0.027), (x, y, z) =>
        mz(k, o, 0.5 + 0.5 * Math.sin(x * 30 + y * 17) * Math.sin(z * 21)),
      ),
      pinta(
        malla(
          corta(
            0.012,
            (x, y, z) => f0(x, 0.04, z) - 0.02,
            (x, y) => Math.abs(y + 0.075) - 0.03,
          ),
          [-0.22, -0.13, -0.46, 0.22, 0, 0.5],
          0.027,
        ),
        () => rgb('#2a2019'),
      ),
      [0.22, 0.32, 0.42, 0.52].map(y =>
        tube(
          [
            [-0.06, y, -0.04 - y * 0.1],
            [0, y + 0.03, -0.015 - y * 0.12],
            [0.06, y, -0.04 - y * 0.1],
          ],
          0.012,
          mat('#d9c9a4'),
          6,
        ),
      ),
      // algas de tantos años
      tube(
        [
          [0.1, 0.63, -0.2],
          [0.19, 0.55, -0.16],
          [0.18, 0.36, -0.12],
        ],
        0.018,
        mat('#4f7f3f'),
        8,
      ),
      tube(
        [
          [-0.08, 0.63, -0.3],
          [-0.18, 0.52, -0.3],
          [-0.17, 0.4, -0.33],
        ],
        0.015,
        mat('#5f8f45'),
        8,
      ),
    );
    g.position.y = -0.25;
    return group(g);
  },
  bombilla() {
    const v = new THREE.MeshStandardMaterial({
        color: '#dfe7ea',
        roughness: 0.06,
        metalness: 0,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
      ampolla = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            [0.11, 0],
            [0.12, 0.08],
            [0.2, 0.2],
            [0.29, 0.36],
            [0.3, 0.48],
            [0.24, 0.62],
            [0.12, 0.7],
            [0, 0.72],
          ].map(p => new THREE.Vector2(...p)),
          30,
        ),
        v,
      ),
      g = group(
        ampolla,
        [0, 1, 2, 3].map(i => cyl(0.125 - i * 0.006, 0.118 - i * 0.006, 0.05, C2, 0, -0.06 - i * 0.055, 0, 20)),
        cyl(0.05, 0.1, 0.04, mat('#22262e'), 0, -0.265, 0, 14),
        [-1, 1].map(s =>
          tube(
            [
              [s * 0.03, 0, 0],
              [s * 0.05, 0.25, 0],
              [s * 0.1, 0.4, 0],
            ],
            0.007,
            mat('#6b5f4c'),
            6,
          ),
        ),
        tube(
          [
            [-0.1, 0.4, 0],
            [-0.05, 0.46, 0.02],
            [-0.02, 0.4, 0],
          ],
          0.005,
          mat('#2a2622'),
          6,
        ),
        sphere(0.05, mat('#3a3633', 0.9), 0.12, 0.62, 0.1, 8),
      );
    g.children.at(-1).scale.set(1.6, 0.4, 1.2);
    g.position.y = -0.2;
    return group(g);
  },
  llave() {
    const s = new THREE.Shape();
    s.moveTo(-0.5, -0.045);
    s.lineTo(0.18, -0.06);
    s.bezierCurveTo(0.24, -0.16, 0.36, -0.2, 0.5, -0.12);
    s.lineTo(0.46, -0.06);
    s.lineTo(0.31, -0.065);
    s.lineTo(0.31, 0.055);
    s.lineTo(0.47, 0.07);
    s.lineTo(0.49, 0.14);
    s.bezierCurveTo(0.36, 0.2, 0.22, 0.15, 0.18, 0.06);
    s.lineTo(-0.5, 0.045);
    s.absarc(-0.5, 0, 0.045, Math.PI / 2, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    g.translate(0, 0, -0.025);
    g.rotateY(-Math.PI / 2);
    const o = new THREE.Mesh(g, mat('#98a1ab', 0.35, 0.6));
    o.castShadow = true;
    return group(
      o,
      cyl(0.035, 0.035, 0.09, mat('#6b737c', 0.4, 0.6), -0.045, -0.005, 0.22, 14, 'x'),
      tube(
        [
          [0.04, 0.05, -0.2],
          [0.07, -0.05, -0.14],
          [0.03, -0.14, -0.2],
        ],
        0.014,
        mat('#4f7f3f'),
        8,
      ),
    );
  },
  anguila() {
    const k = rgb('#5a523c'),
      v = rgb('#e0a83a'),
      P = Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.95) * 0.05, 0, 0.42 - i * 0.115]),
      f = une(
        0.05,
        ...P.slice(1).map((p, i) => cono(P[i], p, 0.05 - Math.max(0, i - 3) * 0.006, 0.05 - Math.max(0, i - 2) * 0.006)),
        elip(0, 0.004, 0.44, 0.052, 0.046, 0.075),
      );
    return group(
      pinta(
        malla(resta(0.01, f, elip(0, -0.014, 0.53, 0.05, 0.007, 0.06)), [-0.14, -0.1, -0.62, 0.14, 0.1, 0.56], 0.014),
        (x, y) => mz(k, v, sv(0.0, -0.035, y)),
      ),
      [-1, 1].map(s => [
        sphere(0.012, mat('#e9d9a0', 0.2), s * 0.036, 0.022, 0.475, 8),
        sphere(0.008, mat('#0f0f12', 0.1), s * 0.043, 0.024, 0.478, 8),
      ]),
    );
  },
};
const C2 = mat('#b9c0c8', 0.35, 0.6);
const HECHO = new Map();
/** Modelo de una captura, con su tamaño de verdad (algo exagerado para que se vea). */
export function captura(id, cm) {
  if (!HECHO.has(id)) HECHO.set(id, PEZ[id] ? pez(id) : OTROS[id]());
  const o = HECHO.get(id);
  o.scale.setScalar(Math.min(1.15, 0.16 + (cm / 100) * 0.95));
  return o;
}
void [M, smax];
