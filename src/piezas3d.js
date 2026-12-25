// Las piezas del ordenador en 3D. Solo formas: qué va dónde lo dicen planos.js y el modelo.
// Origen de cada pieza: el centro de su base. Unidad de la mesa: 1 = 38 mm (U convierte milímetros).
import * as THREE from 'three';
import { M, mat, glow, box, cyl, sphere, torus, tube, group, canvasTex, bake, label } from './kit3d.js';
import { CATALOGO, AGUJEROS } from './catalogo.js';
import { PLANO, AGUJERO, FORMATO, LUCES, CIFRAS } from './planos.js';

export const U = 0.0262;
const oro = mat('#d9a441', 0.45, 0.6),
  negro = mat('#1b1f27', 0.6),
  negro2 = mat('#2b313c', 0.55),
  acero = mat('#b9c0c9', 0.35, 0.8),
  acero2 = mat('#8d959e', 0.45, 0.6),
  blanco = mat('#d6d1c4', 0.62),
  chip = mat('#15181d', 0.45),
  cobre = mat('#c8733a', 0.35, 0.8);
const vivo = o => {
  o.userData.live = true;
  return o;
};
/** Marca un objeto como tocable. hace: () => acción | null · dice: () => texto de ayuda. */
export const tocable = (o, hace, dice) => {
  o.userData.toca = { hace, dice };
  return vivo(o);
};

// ───── placa ─────
const PCB = {
  'placa-b550m': ['#1a2422', '#47665d'],
  'placa-b550': ['#221d29', '#5c5070'],
  'placa-x570': ['#17191f', '#3b3f4a'],
  'placa-b650m': ['#1d2733', '#3d5268'],
};
/** Coordenadas del plano (mm) → sitio en la placa, con el origen en su centro. */
export const enPlaca = (modelo, x, y) => {
  const [w, h] = FORMATO[CATALOGO[modelo].formato];
  return [(x - w / 2) * U, (y - h / 2) * U];
};
function serigrafia(modelo) {
  const [w, h] = FORMATO[CATALOGO[modelo].formato],
    [base, pista] = PCB[modelo],
    k = 6;
  return canvasTex(w * k, h * k, x => {
    x.fillStyle = base;
    x.fillRect(0, 0, w * k, h * k);
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
      M = PLANO;
    // zonas de cobre macizo, apenas más claras que la placa
    x.fillStyle = pista;
    x.globalAlpha = 0.13;
    for (const [a, b, c, d] of [
      [30, 34, 96, 84],
      [198, 44, 40, 78],
      [28, 170, 90, 40],
      [150, 160, 78, 70],
      ...(h > 250 ? [[30, 222, 120, 66]] : []),
    ]) {
      x.beginPath();
      x.roundRect(a * k, b * k, c * k, d * k, 5 * k);
      x.fill();
    }
    /** Haz de pistas paralelas que doblan juntas. P: recorrido en mm. */
    const haz = (P, n, sep = 1.25, gr = 0.5) => {
      const N = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          u = [p[0] - a[0], p[1] - a[1]],
          v = [b[0] - p[0], b[1] - p[1]],
          n1 = m => {
            const l = Math.hypot(...m) || 1;
            return [-m[1] / l, m[0] / l];
          },
          p1 = i ? n1(u) : n1(v),
          p2 = i < P.length - 1 ? n1(v) : n1(u),
          m = [p1[0] + p2[0], p1[1] + p2[1]],
          l = (m[0] * p1[0] + m[1] * p1[1]) / 1 || 1;
        return [m[0] / l, m[1] / l];
      });
      x.lineWidth = gr * k;
      x.lineJoin = 'round';
      for (let j = 0; j < n; j++) {
        const d = (j - (n - 1) / 2) * sep;
        x.beginPath();
        P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p[0] + N[i][0] * d) * k, (p[1] + N[i][1] * d) * k));
        x.stroke();
        for (const i of [0, P.length - 1]) {
          x.beginPath();
          x.arc(p2x(P, N, i, d, 0) * k, p2x(P, N, i, d, 1) * k, 0.55 * k, 0, 7);
          x.fill();
        }
      }
    };
    const p2x = (P, N, i, d, e) => P[i][e] + N[i][e] * d;
    x.strokeStyle = x.fillStyle = pista;
    x.globalAlpha = 0.62;
    // del procesador a la memoria, a las tarjetas, al M.2 y al chipset; y del chipset a los discos y al panel
    for (const [y0, y1] of [
      [52, 40],
      [66, 62],
      [82, 84],
      [96, 106],
    ])
      haz(
        [
          [127, y0],
          [134, y0],
          [142, y0 + (y1 - y0)],
          [196, y1],
        ],
        7,
      );
    haz(
      [
        [88, 104],
        [88, 120],
        [74, 138],
        [74, 152],
      ],
      12,
    );
    haz(
      [
        [112, 104],
        [112, 116],
        [118, 124],
        [118, 152],
      ],
      8,
    );
    haz(
      [
        [134, 128],
        [150, 144],
        [168, 162],
        [168, 170],
      ],
      7,
    );
    haz(
      [
        [200, 186],
        [212, 186],
        [217, 188],
        [226, 188],
      ],
      6,
    );
    haz(
      [
        [188, 210],
        [188, 220],
        [198, 230],
        [202, 230],
      ],
      5,
    );
    haz(
      [
        [160, 196],
        [150, 196],
        [128, 174],
        [126, 163],
      ],
      8,
    );
    haz(
      [
        [160, 184],
        [146, 184],
        [140, 178],
        [66, 178],
      ],
      4,
    );
    haz(
      [
        [28, 60],
        [34, 60],
        [34, 112],
        [40, 120],
        [46, 120],
      ],
      4,
    );
    haz(
      [
        [52, 12],
        [64, 12],
        [72, 18],
      ],
      5,
      2,
      1,
    );
    haz(
      [
        [218, 60],
        [208, 60],
        [200, 68],
        [200, 104],
      ],
      5,
      1.8,
      0.9,
    );
    haz(
      [
        [24, 196],
        [40, 196],
        [52, 208],
        [120, 208],
      ],
      5,
    );
    if (h > 250) {
      haz(
        [
          [126, 215],
          [150, 215],
          [172, 212],
        ],
        8,
      );
      haz(
        [
          [126, 246],
          [152, 246],
          [176, 222],
          [176, 210],
        ],
        6,
      );
      haz(
        [
          [126, 272],
          [158, 272],
          [182, 248],
          [182, 211],
        ],
        6,
      );
    }
    // taladros metalizados
    for (let i = 0; i < 420; i++) {
      x.globalAlpha = 0.55;
      const a = 6 + r() * (w - 12),
        b = 6 + r() * (h - 12);
      x.fillStyle = pista;
      x.beginPath();
      x.arc(a * k, b * k, 0.62 * k, 0, 7);
      x.fill();
      x.fillStyle = base;
      x.beginPath();
      x.arc(a * k, b * k, 0.26 * k, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    // contorno blanco del hueco del M.2
    x.strokeStyle = 'rgba(206,203,192,.85)';
    x.lineWidth = 0.6 * k;
    x.strokeRect((M.M2.x - M.M2.w / 2 + 3) * k, (M.M2.y - M.M2.h / 2) * k, (M.M2.w - 6) * k, M.M2.h * k);
    x.fillStyle = 'rgba(208,205,194,.95)';
    x.textBaseline = 'middle';
    const T = (t, a, b, f = 6.4, al = 'center', giro = 0) => {
      x.save();
      x.translate(a * k, b * k);
      x.rotate(giro);
      x.textAlign = al;
      x.font = `700 ${f * k}px "Barlow Condensed"`;
      x.fillText(t, 0, 0);
      x.restore();
    };
    const P = PLANO;
    for (const q of ['A1', 'A2', 'B1', 'B2']) T(q, P[q].x, 151, 7);
    T('ATX_PWR', 214, 82, 5.6, 'center', -Math.PI / 2);
    T('ATX_12V', 51.5, 6, 4.8, 'left');
    T('CPU_FAN', 136, 17.5, 5);
    T('CHA_FAN1', 214, 157.5, 5);
    T('M.2_1', 52, 147.6, 5, 'left');
    T('PCIEX16_1', 128, 165, 5, 'left');
    T('PCIEX1', 66, 181, 5.4, 'left');
    T('SATA6G', 222, 177, 4.6, 'right');
    T('PANEL', 196, 236, 5.6, 'right');
    for (const [q, [a, b]] of Object.entries(LUCES)) T(q, a + 4, b, 5, 'left');
    T(CATALOGO[modelo].impreso, 88, h > 250 ? 291 : 217, 10);
    for (const q of Object.keys(AGUJERO)) {
      const [a, b] = AGUJERO[q];
      if (a > w || b > h) continue;
      x.strokeStyle = 'rgba(196,176,128,.95)';
      x.lineWidth = 2.2 * k;
      x.beginPath();
      x.arc(a * k, b * k, 4.2 * k, 0, 7);
      if (tiene(modelo, q)) {
        x.fillStyle = '#0b0d12';
        x.fill();
        x.stroke();
      }
      x.fillStyle = 'rgba(208,205,194,.95)';
    }
  });
}
const tiene = (modelo, a) => AGUJEROS[CATALOGO[modelo].formato].includes(a);

export function placa(modelo) {
  const D = CATALOGO[modelo],
    [w, h] = FORMATO[D.formato],
    g = group(),
    fijo = group(),
    at = (k, y = 0.06) => {
      const [x, z] = enPlaca(modelo, PLANO[k].x, PLANO[k].y);
      return [x, y, z];
    },
    P = (x, y) => enPlaca(modelo, x, y);
  g.partes = { ranuras: {}, luces: {}, zonas: {} };
  // lámina, con la serigrafía encima
  const lado = mat(PCB[modelo][0], 0.6),
    lam = new THREE.Mesh(new THREE.BoxGeometry(w * U, 0.06, h * U), [
      lado,
      lado,
      new THREE.MeshStandardMaterial({ map: serigrafia(modelo), roughness: 0.55 }),
      lado,
      lado,
      lado,
    ]);
  lam.position.y = 0.03;
  g.add(lam);
  g.partes.lamina = lam;
  // panel trasero, de arriba abajo: teclado y USB 2.0, vídeo, USB 3.2, red y sonido
  {
    const lata = mat('#9aa1aa', 0.55, 0.45),
      azul = mat('#2f6fbf', 0.5),
      verdeA = mat('#2a9d8f', 0.5),
      X0 = P(0, 0)[0];
    /** Un bloque de conectores: y y alto en mm a lo largo del borde, al de altura. B: bocas [desde el centro, altura, ancho, alto, lengüeta] */
    const bloc = (y, an, al, fo, B, m = lata) => {
      const z = P(0, y)[1];
      fijo.add(box(fo * U, al * U, an * U, m, X0 + (fo / 2 - 1.5) * U, 0.06, z, 0.015));
      for (const [dz, dy, bw, bh, l] of B) {
        const xx = X0 - 1.5 * U;
        fijo.add(box(0.03, bh * U, bw * U, negro, xx, 0.06 + dy * U, z + dz * U, 0.004));
        if (l) fijo.add(box(0.034, bh * U * 0.3, bw * U * 0.78, l, xx - 0.004, 0.06 + (dy + bh * 0.42) * U, z + dz * U, 0.002));
      }
    };
    const usb = (dy, l) => [0, dy, 13, 5.4, l];
    bloc(49, 15, 27, 18, [usb(1.4, blanco), usb(8.4, blanco)]);
    fijo.add(cyl(6 * U, 6 * U, 0.03, mat('#6b4fa0', 0.6), X0 - 1.5 * U - 0.004, 0.06 + 20.5 * U, P(0, 49)[1], 22, 'x'));
    fijo.add(cyl(4.6 * U, 4.6 * U, 0.034, negro, X0 - 1.5 * U - 0.008, 0.06 + 20.5 * U, P(0, 49)[1], 22, 'x'));
    bloc(68, 18, 20, 18, [
      [0, 1.6, 14.5, 5.2],
      [0, 11.5, 15.5, 5.2],
    ]);
    bloc(87, 15, 16, 18, [usb(1.4, azul), usb(8.4, azul)]);
    bloc(105, 16, 29, 20, [usb(1.4, azul), usb(8.2, azul), [0, 15.5, 12, 11, oro]]);
    bloc(122, 15, 16, 18, [usb(1.4, verdeA), [0, 9.6, 9, 3.4]]);
    // sonido: clavijas de colores, de tres en tres
    {
      const z = P(0, 140)[1];
      fijo.add(box(16 * U, 34 * U, 14 * U, negro, X0 + 6.5 * U, 0.06, z, 0.015));
      ['#3f8fd0', '#59b04f', '#e58fa6', '#d98a2b', '#1b1f27'].forEach((c, i) =>
        fijo.add(
          cyl(
            2.7 * U,
            2.7 * U,
            0.05,
            mat(c, 0.5),
            X0 - 1.5 * U - 0.01,
            0.06 + (6 + Math.floor(i / 2) * 11) * U,
            z + ((i % 2) * 7 - 3.4) * U,
            16,
            'x',
          ),
          cyl(
            1.5 * U,
            1.5 * U,
            0.056,
            chip,
            X0 - 1.5 * U - 0.014,
            0.06 + (6 + Math.floor(i / 2) * 11) * U,
            z + ((i % 2) * 7 - 3.4) * U,
            12,
            'x',
          ),
        ),
      );
    }
  }
  // disipadores de la placa
  const aletas = (x, y, a, b, n, hor) => {
    const [px, pz] = P(x, y);
    fijo.add(box(a * U, 0.3, b * U, negro2, px, 0.06, pz, 0.04));
    for (let i = 0; i < n; i++)
      fijo.add(
        hor
          ? box((a * U) / n - 0.05, 0.12, b * U, negro2, px - (a * U) / 2 + ((i + 0.5) * a * U) / n, 0.36, pz, 0.01)
          : box(a * U, 0.12, (b * U) / n - 0.05, negro2, px, 0.36, pz - (b * U) / 2 + ((i + 0.5) * b * U) / n, 0.01),
      );
  };
  aletas(43, 76, 20, 78, 9, false);
  aletas(98, 25, 54, 14, 7, true);
  {
    const [x, z] = P(180, 190);
    fijo.add(box(38 * U, 0.2, 38 * U, negro2, x, 0.06, z, 0.06), box(30 * U, 0.04, 30 * U, acero2, x, 0.25, z, 0.03));
  }
  // pila y condensadores
  {
    const [x, z] = P(128, 190);
    fijo.add(cyl(0.29, 0.29, 0.06, negro, x, 0.06, z, 24), cyl(0.26, 0.26, 0.06, mat('#a9afb6', 0.6, 0.35), x, 0.09, z, 24));
    for (const [a, b] of [
      [141, 30],
      [141, 40],
      [140, 208],
      [150, 208],
      [205, 60],
      [205, 70],
      [205, 105],
      [205, 115],
      [150, 222],
      [160, 222],
      [58, 24],
      [64, 30],
    ]) {
      const [q, s] = P(a, b);
      fijo.add(
        cyl(0.075, 0.075, 0.2, acero2, q, 0.06, s, 14),
        cyl(0.077, 0.077, 0.03, negro, q, 0.06, s, 14),
        box(0.1, 0.004, 0.018, negro, q, 0.26, s, 0),
        box(0.018, 0.004, 0.1, negro, q, 0.26, s, 0),
      );
    }
    // bobinas de la alimentación del procesador: una por fase, junto a su disipador
    const bob = mat('#7c838c', 0.55, 0.35);
    for (const [a, b] of [...[49, 59, 69, 79, 89, 99].map(y => [60, y]), ...[73, 83, 93, 103, 113, 122].map(x => [x, 38])]) {
      const [q, s] = P(a, b);
      fijo.add(box(7.6 * U, 0.15, 7.6 * U, bob, q, 0.06, s, 0.025), box(3.4 * U, 0.004, 1.2 * U, negro2, q, 0.21, s, 0));
    }
    // postes roscados de la placa de atrás, donde agarran los tornillos del disipador
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [q, s] = P(PLANO.CPU.x, PLANO.CPU.y);
      fijo.add(
        cyl(0.11, 0.11, 0.05, negro2, q + i * 0.95, 0.06, s + j * 0.95, 6),
        cyl(0.085, 0.085, 0.2, acero2, q + i * 0.95, 0.06, s + j * 0.95, 16),
      );
    }
    // chips sueltos: red, sonido y BIOS, con sus patillas
    for (const [a, b, c, d] of [
      [36, 139, 8, 8],
      [28, 201, 7, 7],
      [190, 219, 8, 5],
      [146, 176, 5, 5],
    ]) {
      const [q, s] = P(a, b);
      fijo.add(
        box((c + 1.4) * U, 0.02, d * U * 0.86, acero2, q, 0.06, s, 0),
        box(c * U * 0.86, 0.02, (d + 1.4) * U, acero2, q, 0.06, s, 0),
        box(c * U, 0.05, d * U, chip, q, 0.065, s, 0.008),
      );
    }
  }
  // conectores de corriente: bloque con sus agujeros dibujados
  const bloque = (k, col, fil) => {
    const o = PLANO[k],
      t = canvasTex(col * 32, fil * 32, x => {
        x.fillStyle = '#23272f';
        x.fillRect(0, 0, col * 32, fil * 32);
        for (let i = 0; i < col; i++)
          for (let j = 0; j < fil; j++) {
            x.fillStyle = '#05070a';
            x.fillRect(i * 32 + 6, j * 32 + 6, 20, 20);
            x.fillStyle = '#c99a45';
            x.fillRect(i * 32 + 12, j * 32 + 12, 8, 8);
          }
      }),
      m = new THREE.Mesh(new THREE.BoxGeometry(o.w * U, 0.34, o.h * U), [
        negro,
        negro,
        new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }),
        negro,
        negro,
        negro,
      ]);
    m.position.set(...at(k, 0.23));
    g.add(m);
    return m;
  };
  bloque('ATX24', 2, 12);
  bloque('EPS', 4, 2);
  // conectores pequeños
  const pines = (k, n, filas = 1) => {
    const [x, , z] = at(k),
      o = PLANO[k];
    if (filas === 1)
      fijo.add(
        box(o.w * U, 0.05, o.h * U, blanco, x, 0.06, z, 0.01),
        box(o.w * U, 0.16, 0.03, blanco, x, 0.06, z - (o.h * U) / 2, 0.01),
      );
    else fijo.add(box(o.w * U, 0.04, o.h * U, negro, x, 0.06, z, 0.01));
    for (let j = 0; j < filas; j++)
      for (let i = 0; i < n; i++)
        fijo.add(
          box(0.022, 0.2, 0.022, oro, x - (o.w * U) / 2 + ((i + 0.5) * o.w * U) / n, 0.08, z + (j - (filas - 1) / 2) * 0.09, 0),
        );
  };
  pines('CPU_FAN', 4);
  pines('CHA_FAN', 4);
  pines('PANEL', 9, 2);
  // ranuras tumbadas
  const ranura = (k, m = negro) => {
    const [x, , z] = at(k),
      o = PLANO[k];
    fijo.add(box(o.w * U, 0.26, o.h * U, m, x, 0.06, z, 0.02), box(o.w * U - 0.1, 0.02, o.h * U * 0.32, chip, x, 0.315, z, 0));
  };
  ranura('PCIE', acero2);
  ranura('PCIE1');
  /** Ranura larga: la muesca que separa los dos tramos y la pestaña que sujeta la tarjeta. */
  const larga = (cx, cy, an) => {
    const [x, z] = P(cx, cy),
      e = (an * U) / 2;
    fijo.add(
      box(0.05, 0.03, 0.12, negro, x - e + 0.42, 0.31, z, 0),
      box(0.14, 0.2, 0.3, negro2, x + e + 0.08, 0.06, z, 0.02),
      box(0.1, 0.12, 0.16, negro2, x + e + 0.12, 0.24, z, 0.03),
    );
  };
  larga(PLANO.PCIE.x, PLANO.PCIE.y, PLANO.PCIE.w);
  if (h > 250)
    // las demás ranuras de cada placa ATX: [mm desde arriba, larga o corta]
    for (const [y, l] of modelo === 'placa-x570'
      ? [
          [215, 1],
          [272, 1],
        ]
      : [
          [215, 1],
          [246, 0],
          [272, 0],
        ]) {
      const an = l ? 90 : PLANO.PCIE1.w,
        [q, s] = P(l ? 80 : PLANO.PCIE1.x, y);
      fijo.add(box(an * U, 0.26, 9 * U, negro, q, 0.06, s, 0.02), box(an * U - 0.1, 0.02, 9 * U * 0.32, chip, q, 0.315, s, 0));
      if (l) larga(80, y, 90);
    }
  {
    const [x, , z] = at('M2'),
      o = PLANO.M2,
      e = (o.w * U) / 2;
    fijo.add(
      box(0.16, 0.16, o.h * U, negro, x - e + 0.08, 0.06, z, 0.02),
      box(0.02, 0.07, o.h * U * 0.86, oro, x - e + 0.165, 0.1, z, 0),
      cyl(0.075, 0.075, 0.08, oro, x + e - 0.08, 0.06, z, 6),
      cyl(0.045, 0.045, 0.02, negro, x + e - 0.08, 0.125, z, 12),
    );
  }
  {
    const [x, , z] = at('SATA');
    for (let i = 0; i < 4; i++) {
      const q = z - 0.25 + i * 0.165;
      // la boca mira al borde, con su lengüeta en L
      fijo.add(
        box(0.36, 0.2, 0.13, negro, x, 0.06, q, 0.02),
        box(0.02, 0.15, 0.09, chip, x + 0.175, 0.085, q, 0),
        box(0.03, 0.09, 0.016, oro, x + 0.178, 0.12, q, 0),
        box(0.03, 0.018, 0.05, oro, x + 0.178, 0.105, q + 0.017, 0),
      );
    }
  }
  // zócalo: marco, contactos, palanca y tapa
  {
    const [x, , z] = at('CPU'),
      lga = D.zocalo === 'AM5',
      cont = canvasTex(256, 256, c => {
        c.fillStyle = lga ? '#2a2d33' : '#d9d2c0';
        c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 26; i++)
          for (let j = 0; j < 26; j++) {
            c.fillStyle = lga ? '#d9a441' : '#4a443a';
            c.fillRect(i * 9.6 + 5, j * 9.6 + 5, lga ? 4 : 5, lga ? 4 : 5);
          }
      });
    fijo.add(
      box(1.62, 0.08, 1.62, lga ? acero2 : blanco, x, 0.06, z, 0.03),
      ...[
        [0, -0.72, 1.5, 0.1],
        [0, 0.72, 1.5, 0.1],
        [-0.72, 0, 0.1, 1.5],
        [0.72, 0, 0.1, 1.5],
      ].map(([a, b, c, d]) => box(c, 0.12, d, lga ? acero : blanco, x + a, 0.06, z + b, 0.02)),
    );
    const c = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.32),
      new THREE.MeshStandardMaterial({ map: cont, roughness: 0.4, metalness: 0.3 }),
    );
    c.rotation.x = -Math.PI / 2;
    c.position.set(x, 0.146, z);
    g.add(c);
    // triángulo del zócalo: abajo a la izquierda
    const tri = new THREE.Mesh(new THREE.CircleGeometry(0.09, 3), new THREE.MeshBasicMaterial({ color: '#ffc94d' }));
    tri.rotation.set(-Math.PI / 2, 0, -Math.PI * 0.42);
    tri.position.set(x - 0.72, 0.195, z + 0.72);
    g.add(tri);
    const pal = vivo(
      group(cyl(0.028, 0.028, 1.7, acero, 0, 0, 0, 10, 'x'), cyl(0.028, 0.028, 0.22, acero, 0.85, 0, 0.1, 10, 'z')),
    );
    pal.children[0].position.x = 0.85;
    pal.children[1].position.set(1.68, 0, 0.1);
    pal.position.set(x - 0.84, 0.18, z - 0.9);
    pal.zona = box(1.8, 0.3, 0.3, new THREE.MeshBasicMaterial({ visible: false }), 0.85, -0.14, 0, 0);
    pal.add(pal.zona);
    g.add(pal);
    g.partes.palanca = pal;
    const tapa = vivo(group(box(1.36, 0.07, 1.36, negro, 0, 0, 0, 0.05), box(0.34, 0.05, 0.12, negro2, 0, 0.06, 0.55, 0.02)));
    tapa.position.set(x, 0.17, z);
    g.add(tapa);
    g.partes.tapa = tapa;
    g.partes.zocalo = new THREE.Vector3(x, 0.15, z);
  }
  // ranuras de memoria con sus dos pestañas
  for (const k of ['A1', 'A2', 'B1', 'B2']) {
    const [x, , z] = at(k),
      L = PLANO[k].h * U,
      c = k[1] === '2' ? mat('#4a5a70', 0.55) : negro;
    fijo.add(
      box(0.05, 0.29, L, c, x - 0.075, 0.06, z, 0.01),
      box(0.05, 0.29, L, c, x + 0.075, 0.06, z, 0.01),
      box(0.1, 0.1, L, chip, x, 0.06, z, 0),
    );
    const pest = [-1, 1].map(s => {
      const p = vivo(group(box(0.17, 0.34, 0.1, blanco, 0, 0, 0, 0.02), box(0.17, 0.07, 0.16, blanco, 0, 0.3, -s * 0.04, 0.02)));
      p.position.set(x, 0.12, z + s * (L / 2 + 0.03));
      p.lado = s;
      g.add(p);
      return p;
    });
    g.partes.ranuras[k] = { pos: new THREE.Vector3(x, 0.17, z), pest, L };
  }
  for (const [k, [a, b]] of Object.entries(LUCES)) {
    const m = glow(k === 'BOOT' ? '#7dff9a' : k === 'DRAM' ? '#ffb52e' : '#ff5a4a', 0),
      [x, z] = P(a, b),
      o = vivo(box(0.08, 0.05, 0.08, m, x, 0.06, z, 0.01));
    g.add(o);
    g.partes.luces[k] = m;
  }
  if (D.cifras) {
    // visor de siete segmentos: la caja, fija; las cifras, en un lienzo que se repinta
    const [x, z] = P(CIFRAS.x, CIFRAS.y),
      W = CIFRAS.w * U,
      H = CIFRAS.h * U,
      pinta = t => (c, w, h) => {
        c.fillStyle = '#0a0405';
        c.fillRect(0, 0, w, h);
        c.font = '104px DSEG';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#2a0f10';
        c.fillText('88', w / 2, h / 2 + 4);
        if (!t) return;
        c.fillStyle = '#ff4636';
        c.fillText(t, w / 2, h / 2 + 4);
      },
      tex = canvasTex(224, 158, pinta('')),
      o = vivo(
        new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.88), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })),
      );
    fijo.add(box(W, 0.13, H, mat('#0c0d10', 0.4), x, 0.06, z, 0.012));
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, 0.194, z);
    g.add(o);
    let ya = '';
    g.partes.cifras = t => {
      if (t === ya) return;
      ya = t;
      tex.redraw(pinta(t));
      tex.needsUpdate = true;
    };
  }
  bake(fijo);
  g.add(fijo);
  // zonas invisibles para señalar
  for (const [k, o] of Object.entries(PLANO)) {
    const z = new THREE.Mesh(
      new THREE.BoxGeometry(o.w * U + 0.14, 0.5, o.h * U + 0.14),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#ffc06a' }),
    );
    z.position.set(...at(k, 0.2));
    z.visible = false;
    z.userData.live = true;
    z.userData.zona = k;
    g.partes.zonas[k] = z;
    g.add(z);
  }
  return g;
}

// ───── memoria, de pie ─────
export function memoria(modelo) {
  const D = CATALOGO[modelo],
    corta = D.encaja.startsWith('SO'),
    L = corta ? 1.8 : 3.49,
    H = 0.8,
    d4 = D.gen === 'DDR4',
    pcb = mat(d4 ? '#1f5a3c' : '#1c2a4a', 0.55),
    muesca = (d4 ? 0.14 : -0.05) * (corta ? 0.6 : 1),
    g = group();
  // la muesca corta la placa por abajo: es lo que distingue una generación de otra
  g.add(box(0.06, H - 0.16, L, pcb, 0, 0.16, 0, 0.01));
  for (const [a, b] of [
    [-L / 2, muesca - 0.05],
    [muesca + 0.05, L / 2],
  ]) {
    g.add(box(0.06, 0.17, b - a, pcb, 0, 0, (a + b) / 2, 0));
    for (const s of [-1, 1]) g.add(box(0.012, 0.12, b - a - 0.05, oro, s * 0.033, 0.02, (a + b) / 2, 0));
  }
  const n = corta ? 4 : 8;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) g.add(box(0.05, 0.36, (L / n) * 0.7, chip, s * 0.05, 0.28, -L / 2 + ((i + 0.5) * L) / n, 0.01));
  const t = label(`${D.gen} ${D.gb} GB`, { size: 0.16, w: 1.4, bg: '#f4ead6', color: '#141c27' });
  t.rotation.set(0, Math.PI / 2, 0);
  t.position.set(0.082, 0.66, 0);
  g.add(t);
  bake(g);
  return g;
}

// ───── procesador ─────
export const LADO_CPU = 1.16;
/** De pie sobre su base, con la tapa metálica arriba. boca: para la lupa, pines de verdad por debajo. */
export function procesador(modelo, torcidos = null) {
  const D = CATALOGO[modelo],
    pga = D.pines === 'cpu',
    g = group(),
    e = LADO_CPU;
  g.add(box(e, 0.06, e, mat(pga ? '#1f5a3c' : '#24513f', 0.5), 0, 0, 0, 0.01));
  g.add(box(e * 0.82, 0.09, e * 0.82, acero, 0, 0.06, 0, 0.05));
  if (!pga)
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ])
      g.add(box(0.16, 0.05, 0.16, acero, a * 0.46, 0.06, b * 0.46, 0.02));
  const t = label(D.impreso, { size: 0.2, w: 0.95, color: '#39414d' });
  t.position.set(0, 0.156, -0.12);
  const t2 = label(D.encaja, { size: 0.13, w: 0.6, color: '#5a6472' });
  t2.position.set(0, 0.156, 0.14);
  const tri = new THREE.Mesh(new THREE.CircleGeometry(0.075, 3), new THREE.MeshBasicMaterial({ color: '#ffc94d' }));
  tri.rotation.set(-Math.PI / 2, 0, -Math.PI * 0.42);
  tri.position.set(-e / 2 + 0.07, 0.063, e / 2 - 0.07);
  g.add(t, t2, tri);
  if (pga) {
    const N = 20,
      paso = (e * 0.9) / N,
      im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 6), oro, N * N),
      m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      s1 = new THREE.Vector3(1, 1, 1);
    g.pin = i => new THREE.Vector3((-(N - 1) / 2 + (i % N)) * paso, -0.055, (-(N - 1) / 2 + Math.floor(i / N)) * paso);
    g.N = N;
    g.pinta = tor => {
      for (let i = 0; i < N * N; i++) {
        const p = g.pin(i),
          mal = tor?.has(i);
        q.setFromEuler(new THREE.Euler(mal ? 0.75 : 0, 0, mal ? -0.6 : 0));
        if (mal) p.x += 0.02;
        im.setMatrixAt(i, m4.compose(p, q, s1));
        im.setColorAt(i, new THREE.Color(mal ? '#fff0c0' : '#ffffff'));
      }
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
    };
    g.pinta(torcidos);
    g.pines = im;
    im.userData.live = true;
    g.add(im);
  }
  return g;
}

// ───── disipadores ───── base en y = 0
export function disipador(modelo) {
  const D = CATALOGO[modelo],
    g = group(),
    x = group(),
    H = D.alto * U;
  g.cuerpo = x;
  if (D.alto < 80) {
    // Wraith Stealth: bloque redondo de aluminio con aletas curvas, y encima el ventilador en su carcasa negra
    x.add(
      cyl(0.56, 0.56, 0.1, acero, 0, 0, 0, 36),
      cyl(0.4, 0.4, H * 0.62, acero, 0, 0.06, 0, 30),
      cyl(1.02, 0.86, 0.09, acero, 0, 0.1, 0, 40),
    );
    {
      const P = [],
        I = [],
        N = 40,
        A = 6;
      for (let b = 0; b < N; b++)
        for (let i = 0; i <= A; i++) {
          const u = i / A,
            r = 0.36 + 0.69 * u,
            an = (b / N) * Math.PI * 2 + u * u * 0.34;
          for (const [y, d] of [
            [0.17, -0.011],
            [H * 0.63, -0.011],
            [H * 0.63, 0.011],
            [0.17, 0.011],
          ])
            P.push(Math.cos(an) * r - Math.sin(an) * d, y, Math.sin(an) * r + Math.cos(an) * d);
          if (i < A) {
            const q = (b * (A + 1) + i) * 4;
            for (let j = 0; j < 4; j++) {
              const k = (j + 1) % 4;
              I.push(q + j, q + k, q + j + 4, q + k, q + k + 4, q + j + 4);
            }
          } else {
            const q = (b * (A + 1) + i) * 4;
            I.push(q, q + 1, q + 2, q, q + 2, q + 3);
          }
        }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.setIndex(I);
      const ni = geo.toNonIndexed();
      ni.computeVertexNormals();
      const m = acero.clone();
      m.side = THREE.DoubleSide;
      const o = new THREE.Mesh(ni, m);
      o.castShadow = o.receiveShadow = true;
      x.add(o);
    }
    const torno = (Q, m) => {
      const o = new THREE.Mesh(
        new THREE.LatheGeometry(
          Q.map(q => new THREE.Vector2(...q)),
          52,
        ),
        m,
      );
      o.castShadow = o.receiveShadow = true;
      return o;
    };
    const y0 = H * 0.6;
    x.add(
      torno(
        [
          [1.06, y0],
          [1.17, y0],
          [1.19, y0 + 0.05],
          [1.19, H - 0.05],
          [1.16, H],
          [1.08, H],
          [1.06, H - 0.04],
          [1.06, y0],
        ],
        negro,
      ),
      // tres radios que sujetan el motor, por debajo de las palas
      [0, 1, 2].map(i => {
        const q = group(box(0.08, 0.03, 1.08, negro, 0, y0 + 0.02, 0.54, 0));
        q.rotation.y = (i / 3) * Math.PI * 2 + 0.4;
        return q;
      }),
    );
    // patas: bajan de la carcasa a cada tornillo
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const q = group(
        box(0.26, y0 - 0.12, 0.07, negro, 0, 0.2, 1.1, 0.02),
        box(0.3, 0.06, 0.42, negro, 0, 0.2, 1.24, 0.03),
        cyl(0.17, 0.17, 0.06, negro, 0, 0.2, 1.343, 20),
      );
      q.rotation.y = Math.atan2(a, b);
      x.add(q);
    }
    bake(x);
    g.aspas = vivo(helice(0.36, 1.02, 7, 0.8, 0.26, '#3a424e', 'y'));
    g.aspas.position.y = H - 0.17;
  } else {
    // torre: base, tubos de calor, aletas muy juntas y ventilador enganchado delante (mira a la memoria y sopla hacia el panel trasero)
    const doble = modelo === 'disi-darkrock',
      ale = doble ? mat('#33373e', 0.4, 0.55) : mat('#b7bdc5', 0.3, 0.75),
      tb = doble ? mat('#2a2d33', 0.35, 0.6) : cobre,
      an = (doble ? 136 : 121) * U,
      n = doble ? 7 : 4,
      y0 = 1.12,
      y1 = H - 0.14,
      // cada torre, de x a x
      T = doble
        ? [
            [0.02, 0.9],
            [-1.54, -0.66],
          ]
        : [[-0.98, 0.62]];
    x.add(
      box(1.16, 0.2, 1.16, doble ? cobre : acero, 0, 0, 0, 0.03),
      box(1.22, 0.16, 1.22, doble ? ale : acero2, 0, 0.2, 0, 0.03),
    );
    // la Pure Rock 2 apoya los propios tubos en el procesador
    if (!doble) for (let i = 0; i < 4; i++) x.add(box(1.17, 0.03, 0.2, cobre, 0, -0.004, -0.36 + i * 0.24, 0.01));
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5,
        z = u * 0.86,
        Z = u * an * 0.78;
      T.forEach(([a, b], t) => {
        const c = (a + b) / 2,
          lados = doble ? [t ? -1 : 1] : [-1, 1];
        for (const l of lados) {
          const fin = doble ? c + (i % 2 ? 0.14 : -0.14) : c + l * 0.42;
          x.add(
            tube(
              [
                [l * 0.25, 0.12, z],
                [l * 0.62, 0.2, z],
                [(fin + l * 0.62) / 2 + l * 0.05, 0.62, (z + Z) / 2],
                [fin, y0 - 0.02, Z],
                [fin, (y0 + y1) / 2, Z],
                [fin, y1 + 0.1, Z],
              ],
              0.078,
              tb,
              26,
            ),
          );
          x.add(sphere(0.078, doble ? tb : acero, fin, y1 + 0.1, Z, 12));
        }
      });
    }
    // aletas: 55 la de una torre; se dibujan todas, en una sola malla por torre
    const N = 55;
    for (const [a, b] of T) {
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(b - a, 0.016, an), ale, N),
        m4 = new THREE.Matrix4();
      for (let i = 0; i < N; i++) im.setMatrixAt(i, m4.makeTranslation((a + b) / 2, y0 + (i * (y1 - y0)) / (N - 1), 0));
      im.castShadow = im.receiveShadow = true;
      x.add(im);
      // tapa
      x.add(box(b - a + 0.02, 0.05, an + 0.02, doble ? negro : acero, (a + b) / 2, y1 + 0.05, 0, 0.02));
    }
    if (doble) x.add(box(2.46, 0.04, an * 0.6, negro2, -0.32, y1 + 0.1, 0, 0.02));
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      x.add(
        box(0.5, 0.05, 0.2, acero2, a * 0.8, 0.26, b * 0.95, 0.03),
        box(0.16, 0.05, 1, acero2, a * 0.58, 0.26, b * 0.5, 0.02),
      );
    const fy = (y0 + y1) / 2,
      gr = 25 * U,
      LV = 120 * U;
    // primero lo que se funde; los marcos y la hélice van aparte
    const fx = doble ? 0.92 + gr / 2 : 0.63 + gr / 2;
    const mf = marco(LV, gr, LV / 2 - 0.07);
    mf.position.set(fx, fy, 0);
    x.add(mf);
    if (doble) {
      const m2 = marco(135 * U, gr * 0.9, (135 * U) / 2 - 0.07);
      m2.position.set(-0.32, fy - 0.05, 0);
      x.add(m2);
    } else
      // grapas de alambre que sujetan el ventilador a las aletas
      for (const s of [-1, 1])
        x.add(
          tube(
            [
              [fx + gr / 2 + 0.02, fy + 1.3, s * (LV / 2 - 0.2)],
              [fx, fy + 1.2, s * (LV / 2 + 0.03)],
              [0.1, fy + 0.9, s * (an / 2 + 0.015)],
              [0.05, fy, s * (an / 2 + 0.015)],
              [0.1, fy - 0.9, s * (an / 2 + 0.015)],
              [fx, fy - 1.2, s * (LV / 2 + 0.03)],
              [fx + gr / 2 + 0.02, fy - 1.3, s * (LV / 2 - 0.2)],
            ],
            0.016,
            acero,
            40,
          ),
        );
    const n2 = label(D.impreso, { size: 0.26, w: 2.2, color: doble ? '#b8bec6' : '#3a424e' });
    n2.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    n2.position.set(doble ? -0.32 : -0.18, y1 + (doble ? 0.145 : 0.105), 0);
    x.add(n2);
    // las dos hélices comparten eje
    g.aspas = vivo(group(helice(0.42, LV / 2 - 0.13, 9, 0.62, gr * 0.62, '#2b313c', 'x')));
    if (doble) {
      const h2 = helice(0.46, (135 * U) / 2 - 0.13, 9, 0.62, gr * 0.6, '#2b313c', 'x');
      h2.position.x = -0.32 - fx;
      g.aspas.add(h2);
    }
    g.aspas.position.set(fx, fy, 0);
    g.ejeX = true;
  }
  g.add(x, g.aspas);
  // plástico de la base: se ve desde abajo, con su lengüeta
  const lam = tocable(
    group(
      new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.012, 1.16),
        new THREE.MeshPhysicalMaterial({ color: '#8fd0ff', transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1 }),
      ),
      box(0.4, 0.014, 0.44, mat('#e2362c', 0.6), 0.36, -0.007, 0.74, 0),
    ),
    () => ['plastico'],
    () => 'Lámina de plástico',
  );
  lam.position.y = -0.012;
  const pe = label('PEEL OFF', { size: 0.15, w: 0.5, color: '#fff' });
  pe.rotation.set(Math.PI / 2, 0, 0);
  pe.position.set(0.36, -0.012, 0.74);
  lam.add(pe);
  g.add(lam);
  g.lamina = lam;
  // tornillos, como las agujas del reloj desde arriba a la izquierda
  g.tornillos = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b], i) => {
    const t = tocable(
      group(
        cyl(0.13, 0.13, 0.12, acero, 0, 0, 0, 20),
        box(0.17, 0.02, 0.035, negro, 0, 0.115, 0, 0),
        box(0.035, 0.02, 0.17, negro, 0, 0.115, 0, 0),
        cyl(0.06, 0.06, 0.3, acero2, 0, -0.28, 0, 10),
      ),
      () => ['aprieta', i],
      () => 'Tornillo del disipador',
    );
    t.position.set(a * 0.95, 0.34, b * 0.95);
    t.zona = box(0.55, 0.5, 0.55, new THREE.MeshBasicMaterial({ visible: false }), 0, -0.1, 0, 0);
    t.add(t.zona);
    g.add(t);
    return t;
  });
  return g;
}
/** Vuelve translúcido el cuerpo del disipador para llegar a los tornillos. */
export function rayosX(d, k) {
  d.cuerpo.traverse(o => {
    if (!o.isMesh || o.material.map) return;
    o.material0 ||= o.material;
    if (k > 0.98) {
      o.material = o.material0;
      return;
    }
    o.material1 ||= Object.assign(o.material0.clone(), { transparent: true, depthWrite: false });
    o.material1.opacity = k;
    o.material = o.material1;
  });
  d.aspas.visible = k > 0.6;
}

// ───── caja ─────
/** Bandeja de una caja tumbada. Origen: donde va el centro de la placa. */
export function bandeja(formato, modeloCaja) {
  const [w, h] = FORMATO[formato],
    chapa = mat('#525b68', 0.55, 0.45),
    canto = mat('#39414d', 0.5, 0.4),
    x0 = (-w / 2) * U - 0.13,
    x1 = (w / 2) * U + 3.5,
    z0 = (-h / 2) * U - 0.45,
    z1 = (h / 2) * U + 0.45,
    g = group(),
    f = group(),
    Z = y => (y - h / 2) * U;
  f.add(box(x1 - x0, 0.08, z1 - z0, chapa, (x0 + x1) / 2, -0.08, (z0 + z1) / 2, 0.02));
  for (const [a, b, c, d] of [
    [(x0 + x1) / 2, z0, x1 - x0 + 0.16, 0.14],
    [(x0 + x1) / 2, z1, x1 - x0 + 0.16, 0.14],
    [x1, (z0 + z1) / 2, 0.14, z1 - z0],
  ])
    f.add(box(c, 0.85, d, canto, a, -0.08, b, 0.03));
  // pared de atrás: el hueco de los conectores de la placa y, debajo, las tapas de las tarjetas
  const pared = (a, b, y0, y1, m = canto) => f.add(box(0.1, y1 - y0, b - a, m, x0, y0, (a + b) / 2, 0.01)),
    AL = 1.36,
    io = [Z(37), Z(156)];
  pared(z0, io[0], -0.08, AL);
  pared(io[0], io[1], -0.08, 0.3);
  pared(io[0], io[1], 1.26, AL);
  pared(io[1], Z(168), -0.08, AL);
  const nt = h > 200 ? (h > 250 ? 6 : 3) : 1;
  let zf = Z(168);
  for (let i = 0; i < nt && zf + 0.53 < z1; i++) {
    pared(zf, zf + 0.44, -0.08, AL, acero2);
    for (let j = 0; j < 5; j++)
      f.add(
        box(0.012, 0.8, 0.03, chip, x0 - 0.05, 0.3, zf + 0.1 + j * 0.06, 0),
        box(0.012, 0.8, 0.03, chip, x0 + 0.05, 0.3, zf + 0.1 + j * 0.06, 0),
      );
    f.add(cyl(0.06, 0.06, 0.03, acero, x0, AL, zf + 0.22, 12));
    pared(zf + 0.44, zf + 0.53, -0.08, AL);
    zf += 0.53;
  }
  pared(zf, z1, -0.08, AL);
  // pasacables de goma, a la derecha de la placa
  for (const y of h > 200 ? [40, 110, 190] : [40, 110])
    f.add(
      box(0.44, 0.03, 1.2, negro, (w / 2) * U + 0.42, -0.01, Z(y), 0.05),
      box(0.24, 0.032, 1, chip, (w / 2) * U + 0.42, -0.008, Z(y), 0.05),
    );
  bake(f);
  g.add(f);
  const t = label(CATALOGO[modeloCaja]?.impreso || '', { size: 0.26, w: 2, color: '#c9d2dd' });
  t.position.set(x1 - 1.6, 0.01, z0 + 0.4);
  g.add(t);
  g.lim = { x0, x1, z0, z1 };
  return g;
}
/** Caña roscada que cuelga de y=0: radio r, paso entre hilos, largo l. */
function cana(r, paso, l, mat) {
  const n = Math.floor(l / paso),
    h = l / n,
    P = [
      [0, -l - 0.015],
      [r * 0.62, -l - 0.013],
    ];
  for (let i = 0; i < n; i++) P.push([r * 0.74, -l + i * h], [r, -l + (i + 0.5) * h]);
  P.push([r * 0.74, 0.004]);
  const L = new THREE.LatheGeometry(
      P.map(q => new THREE.Vector2(...q)),
      16,
    ),
    A = L.attributes.position;
  // la rosca sube al dar la vuelta: cada columna de puntos va un poco más alta que la anterior
  for (let c = 0; c <= 16; c++)
    for (let i = 2; i < P.length - 1; i++) {
      const k = c * P.length + i;
      A.setY(k, Math.min(0.004, A.getY(k) + (c / 16) * h));
    }
  L.computeVertexNormals();
  const v = new THREE.Mesh(L, mat);
  v.castShadow = true;
  return v;
}
const zinc = mat('#9aa3ad', 0.62, 0.35); // mate: a la luz del flexo, una cabeza pulida se quema y no se ve cuál es
const K = U * 1.35; // los tornillos van un tercio más grandes de lo que toca, para que se distingan
/** Separador de latón: hexagonal, con su espiga roscada por debajo y el agujero por arriba. */
export function separador() {
  return group(
    cyl(0.12, 0.12, 0.28, oro, 0, 0, 0, 6),
    cyl(0.05, 0.05, 0.012, negro, 0, 0.275, 0, 12),
    cana(1.75 * K, 0.794 * K, 0.16, oro),
  );
}
/** Los dos tornillos de un PC, distintos a simple vista: el 6-32 es más gordo, de rosca ancha (32 hilos por pulgada: 0,79 mm) y cabeza hexagonal;
 * el M3, más fino, de rosca apretada (0,5 mm) y cabeza redonda. */
export function tornillo(tipo) {
  const m3 = tipo === 'M3';
  return group(
    m3
      ? [cyl(0.115, 0.14, 0.045, zinc, 0, 0.03, 0, 24), cyl(0.14, 0.14, 0.032, zinc, 0, 0, 0, 24)]
      : [cyl(0.165, 0.165, 0.018, zinc, 0, 0, 0, 24), cyl(0.135, 0.135, 0.062, zinc, 0, 0.016, 0, 6)],
    box(0.15, 0.012, 0.03, negro, 0, m3 ? 0.066 : 0.069, 0, 0),
    box(0.03, 0.012, 0.15, negro, 0, m3 ? 0.066 : 0.069, 0, 0),
    m3 ? cana(1.5 * K, 0.5 * K, 0.255, zinc) : cana(1.75 * K, 0.794 * K, 0.255, zinc),
  );
}

// ───── corriente ─────
/** Hélice: palas finas y reviradas, no tablillas. r0, r1: radio del buje y de la punta · n palas · c: cuerda en radianes · p: paso */
const helice = (r0, r1, n, c, p, col, eje) => {
  const P = [],
    I = [],
    A = 7,
    B = 6;
  for (let b = 0; b < n; b++)
    for (let i = 0; i <= A; i++)
      for (let j = 0; j <= B; j++) {
        const u = i / A,
          v = j / B - 0.5,
          r = r0 + (r1 - r0) * u,
          // la pala se abre hacia fuera y se adelanta por la punta
          an = (b / n) * Math.PI * 2 + v * c * (0.75 + 0.35 * u) + u * u * 0.32,
          y = -v * p * (1.15 - 0.4 * u) + 0.02 * Math.sin((v + 0.5) * Math.PI);
        P.push(Math.cos(an) * r, y, Math.sin(an) * r);
        if (i < A && j < B) {
          const q = b * (A + 1) * (B + 1) + i * (B + 1) + j;
          I.push(q, q + 1, q + B + 1, q + 1, q + B + 2, q + B + 1);
        }
      }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setIndex(I);
  geo.computeVertexNormals();
  const m = mat(col, 0.45).clone();
  m.side = THREE.DoubleSide;
  const h = new THREE.Mesh(geo, m);
  h.castShadow = true;
  const q = group(
    h,
    cyl(r0, r0, p * 0.95, negro2, 0, -p * 0.47, 0, 30),
    cyl(r0 * 0.62, r0 * 0.62, 0.012, acero2, 0, p * 0.48, 0, 24),
  );
  if (eje === 'x') q.rotation.z = -Math.PI / 2;
  return q;
};
/** Marco de ventilador: cuadrado, con su hueco redondo, taladros en las esquinas y los radios que sujetan el motor. Centro en el origen, soplando en x. */
const marco = (lado, gr, hueco) => {
  const f = new THREE.Shape(),
    l = lado / 2,
    e = 0.16;
  f.moveTo(-l + e, -l);
  f.lineTo(l - e, -l);
  f.quadraticCurveTo(l, -l, l, -l + e);
  f.lineTo(l, l - e);
  f.quadraticCurveTo(l, l, l - e, l);
  f.lineTo(-l + e, l);
  f.quadraticCurveTo(-l, l, -l, l - e);
  f.lineTo(-l, -l + e);
  f.quadraticCurveTo(-l, -l, -l + e, -l);
  const c = new THREE.Path();
  c.absarc(0, 0, hueco, 0, Math.PI * 2, true);
  f.holes.push(c);
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const t = new THREE.Path();
    t.absarc(a * (l - 0.2), b * (l - 0.2), 0.075, 0, Math.PI * 2, true);
    f.holes.push(t);
  }
  const geo = new THREE.ExtrudeGeometry(f, { depth: gr, bevelEnabled: false, curveSegments: 40 });
  geo.translate(0, 0, -gr / 2);
  geo.rotateY(Math.PI / 2);
  const o = new THREE.Mesh(geo, negro);
  o.castShadow = o.receiveShadow = true;
  const q = group(o, cyl(hueco * 0.3, hueco * 0.3, 0.05, negro, -gr / 2 + 0.03, 0, 0, 24, 'x'));
  for (let i = 0; i < 4; i++) {
    const t = group(box(0.045, hueco, 0.07, negro, -gr / 2 + 0.03, 0, 0, 0));
    t.rotation.x = i * (Math.PI / 2) + 0.5;
    q.add(t);
  }
  return q;
};

/** Fuente ATX con el ventilador hacia arriba. zc: a qué altura del fondo cae la toma de corriente (cara derecha); los cables salen por la izquierda. */
export function fuente(zc = -0.9) {
  const g = group(),
    f = group(),
    ch = mat('#2a2f38', 0.6, 0.3),
    ch2 = mat('#3a414d', 0.55, 0.35),
    W = 3.1,
    H = 1.78,
    D = 2.9,
    hz = -0.12,
    R = 1.08;
  // tapa con su hueco redondo: el cuerpo son paredes, para que se vea el ventilador dentro
  f.add(
    box(W, 0.06, D, ch, 0, 0, 0, 0.02),
    box(W, H - 0.06, 0.06, ch, 0, 0, D / 2 - 0.03, 0.02),
    box(W, H - 0.06, 0.06, ch, 0, 0, -D / 2 + 0.03, 0.02),
    box(0.06, H - 0.06, D, ch, W / 2 - 0.03, 0, 0, 0.02),
    box(0.06, H - 0.06, D, ch, -W / 2 + 0.03, 0, 0, 0.02),
  );
  {
    const t = new THREE.Shape();
    t.moveTo(-W / 2, -D / 2);
    t.lineTo(W / 2, -D / 2);
    t.lineTo(W / 2, D / 2);
    t.lineTo(-W / 2, D / 2);
    t.closePath();
    const c = new THREE.Path();
    c.absarc(0, -hz, R, 0, Math.PI * 2, true);
    t.holes.push(c);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 0.06, bevelEnabled: false, curveSegments: 48 }), ch);
    o.rotation.x = -Math.PI / 2;
    o.position.y = H - 0.06;
    o.castShadow = o.receiveShadow = true;
    f.add(o, box(W - 0.1, 0.03, D - 0.1, chip, 0, H - 0.62, 0, 0));
  }
  // rejilla de alambre: aros y dos varillas
  for (let i = 0; i < 6; i++) f.add(torus(0.2 + i * 0.172, 0.016, acero2, 0, H + 0.015, hz));
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const v = group(box(R * 2 + 0.16, 0.02, 0.03, acero2, 0, 0, 0, 0));
    v.position.set(0, H + 0.02, hz);
    v.rotation.y = a;
    f.add(v);
    for (const s of [-1, 1])
      f.add(cyl(0.06, 0.06, 0.03, acero, Math.cos(a) * s * (R + 0.09), H + 0.01, hz - Math.sin(a) * s * (R + 0.09), 12));
  }
  // cara de atrás: panal, toma de tres patillas e interruptor
  const X = W / 2;
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++) {
      const z = -D / 2 + 0.3 + i * 0.29 + (j % 2) * 0.145,
        y = 0.28 + j * 0.27;
      if (Math.abs(z - zc) < 0.52 || z > D / 2 - 0.2) continue;
      f.add(cyl(0.1, 0.1, 0.012, chip, X, y, z, 6, 'x'));
    }
  f.add(
    box(0.05, 0.62, 0.8, ch2, X, 0.72, zc, 0.03),
    box(0.03, 0.42, 0.62, chip, X + 0.02, 0.82, zc, 0.03),
    box(0.05, 0.3, 0.4, negro2, X, 0.3, zc, 0.03),
  );
  // salida de los cables, con su goma
  for (const [y, z, w] of [
    [0.72, -0.6, 0.86],
    [0.42, -1.12, 0.5],
  ])
    f.add(box(0.05, 0.3, w, chip, -X, y, z, 0.03));
  bake(f);
  g.add(f);
  g.aspas = vivo(helicePSU(R));
  g.aspas.position.set(0, H - 0.3, hz);
  g.add(g.aspas);
  const t = label('550 W', { size: 0.26, w: 1.1, color: '#ffc06a' });
  t.position.set(-0.95, H + 0.012, D / 2 - 0.2);
  g.add(t);
  return g;
}
const helicePSU = R => helice(0.34, R - 0.06, 9, 0.6, 0.24, '#39414d', 'y');
/** Base de enchufe y su clavija, de las de casa: redonda, con dos patillas y el cable saliendo por un lado.
 *  cl gira hacia el cable; cl.cuerpo se tumba al desenchufar; cl.salida es donde empieza el cable. */
export function toma() {
  const gris = mat('#d9d3c6', 0.6),
    goma = mat('#2a2f38', 0.55),
    goma2 = mat('#3c434f', 0.6),
    torno = (P, m) => {
      const o = new THREE.Mesh(
        new THREE.LatheGeometry(
          P.map(p => new THREE.Vector2(...p)),
          36,
        ),
        m,
      );
      o.castShadow = o.receiveShadow = true;
      return o;
    },
    base = group(
      box(1.26, 0.3, 1.26, blanco, 0, 0, 0, 0.1),
      // el hueco redondo donde entra la clavija
      torno(
        [
          [0.5, 0.29],
          [0.5, 0.36],
          [0.47, 0.385],
          [0.43, 0.36],
          [0.41, 0.31],
          [0, 0.31],
        ],
        gris,
      ),
      [-1, 1].map(s => cyl(0.055, 0.055, 0.02, negro, s * 0.15, 0.305, 0, 14)),
      [-1, 1].map(s => box(0.12, 0.06, 0.05, acero, 0, 0.31, s * 0.37, 0.01)),
    ),
    salida = new THREE.Object3D(),
    cuerpo = group(
      torno(
        [
          [0, 0],
          [0.37, 0],
          [0.385, 0.03],
          [0.385, 0.13],
          [0.36, 0.17],
          [0.36, 0.23],
          [0.3, 0.32],
          [0.16, 0.36],
          [0, 0.365],
        ],
        goma,
      ),
      torus(0.372, 0.018, goma2, 0, 0.15, 0),
      // refuerzo del cable, en anillos cada vez más finos
      [0, 1, 2, 3].map(i =>
        cyl(0.125 - i * 0.012, 0.13 - i * 0.012, 0.075, i % 2 ? goma2 : goma, -0.38 - i * 0.075, 0.16, 0, 18, 'x'),
      ),
      [-1, 1].map(s => cyl(0.048, 0.048, 0.34, acero, s * 0.15, -0.34, 0, 14)),
      [-1, 1].map(s => sphere(0.048, acero, s * 0.15, -0.34, 0, 12)),
    ),
    cl = group(cuerpo);
  salida.position.set(-0.68, 0.16, 0);
  cuerpo.add(salida);
  cl.cuerpo = cuerpo;
  cl.salida = salida;
  return { base, cl };
}
export function boton() {
  const luz = glow('#6fdcff', 0),
    g = group(cyl(0.42, 0.46, 0.16, mat('#39414d', 0.5, 0.4), 0, 0, 0, 30), torus(0.3, 0.035, luz, 0, 0.17, 0)),
    b = vivo(cyl(0.25, 0.25, 0.14, acero, 0, 0.1, 0, 26));
  g.add(b);
  g.luz = luz;
  g.boton = b;
  return g;
}
/** Mazo de cables de un punto a otro, con clavija en la punta. */
export function mazo(pts, n = 5, r = 0.035, colores = ['#1b1f27', '#e0a52c', '#c7362c', '#1b1f27', '#e2712a']) {
  const g = group();
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * r * 2.1;
    g.add(
      tube(
        pts.map(([x, y, z], j) => {
          const a = pts[Math.max(0, j - 1)],
            b = pts[Math.min(pts.length - 1, j + 1)],
            dx = b[0] - a[0],
            dz = b[2] - a[2],
            l = Math.hypot(dx, dz) || 1;
          return [x + (-dz / l) * d, y, z + (dx / l) * d];
        }),
        r,
        mat(colores[i % colores.length], 0.6),
        40,
      ),
    );
  }
  return g;
}
export { oro, acero, acero2, negro, negro2, blanco, cobre, chip };

/** La caja de Margarita, cerrada y de lado: 376 × 185 × 292 mm, con su panel de rejilla. */
export function torreNR200() {
  const g = group(),
    f = group(),
    L = 376 * U,
    A = 185 * U,
    H = 274 * U,
    ch = mat('#e4e2dc', 0.6),
    hu = mat('#3a4049', 0.7);
  f.add(box(L, H, A, ch, 0, 0.45, 0, 0.12));
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    f.add(box(0.7, 0.45, 0.4, hu, a * (L / 2 - 0.9), 0, b * (A / 2 - 0.5), 0.05));
  // rejilla de ranuras del lateral y salida de aire de arriba
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 26; i++) f.add(box(0.11, 1.75, 0.02, hu, -L / 2 + 0.95 + i * 0.32, 0.95 + j * 2.05, A / 2, 0.02));
  for (let i = 0; i < 26; i++) f.add(box(0.11, 0.02, A - 1.3, hu, -L / 2 + 0.95 + i * 0.32, 0.445 + H, 0, 0.02));
  bake(f);
  g.add(f);
  return g;
}
