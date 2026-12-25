// El valle: relieve, lago, río, carreteras y vía. Todo son cuentas, sin dibujo, así que también corre en las pruebas.
// x crece hacia el este y z hacia el sur. El agua del lago está a y = 0.
import { clamp, lerp } from './util.js';

export const X0 = -160,
  X1 = 160,
  Z0 = -130,
  Z1 = 170,
  NX = X1 - X0 + 1,
  NZ = Z1 - Z0 + 1;
const sm = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const vn = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    v = z - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b);
};
export const noise = (x, z) => vn(x / 34, z / 34) * 0.6 + vn(x / 15 + 7, z / 15) * 0.28 + vn(x / 7, z / 7 + 3) * 0.12;

export const LAKE = { x: 35, z: 110, rx: 78, rz: 40 },
  ISLE = { x: 82, z: 112, r: 11 };
/** Embalse que hay detrás de la presa. y: nivel del agua. */
export const RES = { x: -53, z: -81, rx: 18.5, rz: 17.5, y: 14.85 };
/** Presa: tapa el valle del río justo aguas abajo del embalse. a: medio ancho de la garganta a la altura de la coronación. */
export const DAM = { x: -60, z: -67.5, a: 11, top: 16.2 };
/** Refugio de Nerea, en un rellano del monte. */
export const CIMA = { x: -31, z: -101, y: 38 };
export const resD = (x, z) => {
  const a = Math.atan2(z - RES.z, x - RES.x),
    // la orilla sur es ladera, menos en la garganta que cierra la presa
    o = z + 71.5 + 1.3 * Math.sin(x * 0.42),
    s = o > 0 && (Math.abs(x - DAM.x) > 8.5 || z > DAM.z) ? 1 + o * 0.2 : 0;
  return Math.max(s, orilla(x, z, a));
};
const orilla = (x, z, a) => {
  return Math.hypot((x - RES.x) / RES.rx, (z - RES.z) / RES.rz) / (1 + (z < RES.z ? 0.09 * Math.sin(a * 4 + 1) : 0));
};
export const lakeD = (x, z) => {
  const a = Math.atan2(z - LAKE.z, x - LAKE.x),
    w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5);
  return Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) / w;
};

/** Relieve natural, antes de pasar por él carreteras y casas. */
function wild(x, z) {
  const town = 1 - sm(38, 72, Math.hypot(x * 0.8, z - 14));
  let h = lerp(2.2, 7.5, sm(62, -34, z)) + sm(-30, -80, z) * 7;
  h += (noise(x, z) - 0.45) * lerp(11, 1.2, town);
  h += 13 * Math.exp(-(((x - 84) / 25) ** 2 + ((z + 50) / 22) ** 2));
  h += 7 * Math.exp(-(((x + 44) / 17) ** 2 + ((z + 46) / 15) ** 2));
  h += 9 * Math.exp(-(((x + 122) / 24) ** 2 + ((z + 40) / 34) ** 2));
  const ridge = sm(-72, -112, z + 7 * Math.sin(x / 21)) * (30 + 22 * vn(x / 24, 3) + 8 * vn(x / 9, z / 9));
  h += ridge;
  h += sm(128, 158, Math.abs(x) + 9 * (vn(z / 17, 5) - 0.5)) * (16 + 14 * vn(z / 26, 9));
  h += sm(157, 171, z) * 14;
  const e = resD(x, z);
  if (e < 1.5)
    h =
      e < 1
        ? Math.max(RES.y - 6.5, RES.y + 0.35 - (1 - e) * 16)
        : e < 1.1
          ? Math.max(RES.y + 0.35 + (e - 1) * 6, Math.min(h, RES.y + 2))
          : lerp(Math.max(RES.y + 0.95, Math.min(h, RES.y + 2)), h, sm(1.1, 1.5, e));
  const d = lakeD(x, z);
  if (d < 1.22) h = lerp(Math.max(-5.5, (d - 1) * 15), h, sm(1, 1.22, d));
  const q = Math.hypot(x - ISLE.x, z - ISLE.z);
  if (q < ISLE.r) h = Math.max(h, lerp(3.4, -2, sm(1.5, ISLE.r, q)) + vn(x / 3, z / 3) * 0.4);
  return d > 1.05 ? Math.max(h, 0.9 * sm(1.05, 1.22, d)) : h;
}

/** Curva suave por una lista de puntos, muestreada a 1 m. */
function spline(P, closed) {
  const n = P.length,
    g = i => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]),
    raw = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let k = 0; k < 40; k++) {
      const t = k / 40,
        f = j =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      raw.push([f(0), f(1)]);
    }
  }
  raw.push(closed ? raw[0] : P[n - 1].slice(0, 2));
  const out = [raw[0]];
  let acc = 0;
  for (let i = 1; i < raw.length; i++) {
    let [ax, az] = raw[i - 1];
    const [bx, bz] = raw[i];
    let L = Math.hypot(bx - ax, bz - az);
    while (acc + L >= 1) {
      const t = (1 - acc) / L;
      ax += (bx - ax) * t;
      az += (bz - az) * t;
      out.push([ax, az]);
      L = Math.hypot(bx - ax, bz - az);
      acc = 0;
    }
    acc += L;
  }
  if (closed) out.pop();
  const m = out.length;
  return out.map(([x, z], i) => {
    const a = out[closed ? (i - 1 + m) % m : Math.max(0, i - 1)],
      b = out[closed ? (i + 1) % m : Math.min(m - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x, z, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l, y: 0 };
  });
}
const smooth = (S, w, closed) => {
  const n = S.length,
    y = S.map(p => p.y);
  for (let i = 0; i < n; i++) {
    let s = 0,
      k = 0;
    for (let j = -w; j <= w; j++) {
      const q = closed ? (i + j + n) % n : clamp(i + j, 0, n - 1),
        f = 1 - Math.abs(j) / (w + 1);
      s += y[q] * f;
      k += f;
    }
    S[i].y = s / k;
  }
};

/** w: medio ancho · side: acera · kind: town, road o dirt */
export const ROADS = [
  {
    id: 'mayor',
    name: 'Calle Mayor',
    w: 3.3,
    side: 2.7,
    kind: 'town',
    from: -47,
    to: 52,
    P: [
      [-158, 26],
      [-120, 14],
      [-88, 6],
      [-62, 7],
      [-36, 0],
      [-8, -3],
      [20, -1.5],
      [42, 4],
      [66, 1],
      [92, -9],
      [122, -3],
      [158, 10],
    ],
  },
  {
    id: 'ronda',
    name: 'Paseo del Lago',
    w: 2.7,
    side: 1.8,
    kind: 'town',
    P: [
      [-36.5, 0],
      [-43, 17],
      [-36, 33],
      [-16, 42],
      [8, 44],
      [32, 40],
      [46, 26],
      [43, 4.2],
    ],
  },
  {
    id: 'roble',
    name: 'Calle del Roble',
    w: 2.5,
    side: 1.5,
    kind: 'town',
    P: [
      [-30, -1],
      [-37, -15],
      [-30, -29],
      [-10, -34],
      [12, -30],
      [30, -33],
    ],
  },
  {
    id: 'radio',
    name: 'Subida de la Radio',
    w: 2.4,
    side: 0,
    kind: 'road',
    P: [
      [56, 2.6],
      [63, -14],
      [55, -28],
      [66, -37],
      [82, -31],
      [93, -41],
      [87, -52],
    ],
  },
  {
    id: 'muelle',
    name: 'Camino del Muelle',
    w: 2.5,
    side: 1.4,
    kind: 'town',
    P: [
      [33, 39.7],
      [41, 48],
      [45, 58],
      [46, 69],
    ],
  },
  {
    id: 'estacion',
    name: 'Paseo de la Estación',
    w: 2.4,
    side: 1.4,
    kind: 'town',
    P: [
      [4, 43.8],
      [3.4, 47],
      [3, 49.6],
    ],
  },
  {
    id: 'presa',
    name: 'Camino de la Presa',
    w: 1.9,
    side: 0,
    kind: 'dirt',
    P: [
      [-51, 4],
      [-55.5, -14],
      [-57, -28],
      [-53.5, -38],
      [-53, -46],
    ],
  },
  {
    id: 'camping',
    name: 'Senda del Camping',
    w: 1.8,
    side: 0,
    kind: 'dirt',
    P: [
      [-86, 6],
      [-92, -10],
      [-90, -26],
      [-97, -38],
    ],
  },
  {
    id: 'granja',
    name: 'Camino de la Granja',
    w: 1.9,
    side: 0,
    kind: 'dirt',
    P: [
      [86, -7],
      [90, 8],
      [84, 20],
      [91, 30],
    ],
  },
  {
    id: 'barrizal',
    name: 'El Barrizal',
    w: 2.6,
    side: 0,
    kind: 'dirt',
    closed: true,
    P: [
      [-83, 14],
      [-74, 21],
      [-78, 31],
      [-88, 28],
      [-96, 35],
      [-105, 28],
      [-101, 17],
      [-92, 19],
    ],
  },
];
{
  const P = [];
  for (let k = 0; k <= 26; k++) {
    const a = -1.52 - (k / 26) * 5.42,
      c = Math.cos(a),
      s = Math.sin(a);
    let q = 1;
    for (let i = 0; i < 6; i++) q *= 1.14 / lakeD(LAKE.x + c * LAKE.rx * q, LAKE.z + s * LAKE.rz * q);
    const x = LAKE.x + c * LAKE.rx * q,
      z = LAKE.z + s * LAKE.rz * q,
      // junto al campo de fútbol se arrima a la orilla, para no pisar la esquina
      m = 1.5 * Math.exp(-(((x + 15) / 6) ** 2) - ((z - 73) / 7) ** 2);
    P.push([x + m, z + m]);
  }
  // sale de la calle del Muelle y acaba donde acaba el camino de la granja: es el mismo camino
  P.unshift([45.5, 62.5]);
  P.push([104, 62], [95, 44], [91, 30]);
  // del final del camino de la presa al refugio, en zigzag por la ladera
  ROADS.push({
    id: 'refugio',
    name: 'Sendero del Refugio',
    w: 1.1,
    side: 0,
    kind: 'dirt',
    P: [
      [-53, -46],
      [-46, -48.5],
      [-38.5, -55],
      [-29, -63],
      [-12, -67.5],
      [-5, -73],
      [-12, -78.5],
      [-23, -80],
      [-29, -84.5],
      [-22, -89.5],
      [-9, -89],
      [-3.5, -94],
      [-9, -99],
      [-18, -100],
      [-26, -99],
    ],
  });
  ROADS.push({ id: 'lago', name: 'Senda del Lago', w: 1.7, side: 0, kind: 'dirt', P });
}
export const RAIL = {
  w: 1.5,
  P: [
    [2, 58.5],
    [44, 58.5],
    [84, 50],
    [110, 26],
    [116, -14],
    [102, -58],
    [58, -90],
    [0, -99],
    [-54, -92],
    [-102, -68],
    [-128, -22],
    [-118, 26],
    [-84, 50],
    [-42, 58.5],
  ],
};
export const RIVER = {
  w: 3.4,
  P: [
    [-60, -76],
    [-63.5, -58],
    [-60, -44],
    [-66, -24],
    [-61, -4],
    [-64, 14],
    [-59, 34],
    [-65, 54],
    [-50, 72],
    [-26, 92],
    [-6, 104],
  ],
};
/** Saltos de tierra del circuito, sobre la curva S desde el punto i: subida, mesa y bajada (m), y alto. */
export const RAMPS = [];
/** Tarimas sobre el agua: rectángulos girados [x, z, medio ancho, medio largo, giro, alto] */
export const DECKS = [
  [46, 82, 4.2, 15, 0, 1.5],
  [34, 90, 9, 8, 0, 1.5],
  [4, 78, 1.5, 11, 0, 0.9],
  // el de la isla llega hasta donde la arena está a su altura
  [74.55, 104.94, 1.4, 5.7, 0.9, 0.8],
];

/** Glorieta del final de la calle del Roble. */
export const FONDO = { x: 0, z: 0, y: 0, r: 6 };
const H = new Float32Array(NX * NZ),
  H2 = new Float32Array(NX * NZ),
  K = new Uint8Array(NX * NZ); // altura y tipo de suelo (0 hierba, 1 asfalto, 2 acera, 3 tierra, 4 vía, 5 solar)
const UP = [],
  id = (i, j) => j * NX + i;
let ready = false;
/** Altura de la curva justo al lado de un punto: la de la muestra más cercana más lo que sube o baja hasta él. Sin esto, las cuestas salen en escalones. */
const alLado = (S, n, x, z) => {
  const p = S[n],
    a = S[n - 1] || p,
    b = S[n + 1] || p,
    l = Math.hypot(b.x - a.x, b.z - a.z);
  if (!l || p.tx === undefined || l > 3) return p.y;
  return p.y + clamp((x - p.x) * p.tx + (z - p.z) * p.tz, -1, 1) * ((b.y - a.y) / l);
};
function stamp(S, core, blend, type, lower = 0, skip) {
  const R = core + blend,
    best = new Map();
  S.forEach((p, n) => {
    if (skip?.(p, n)) return;
    const i0 = Math.max(0, Math.floor(p.x - R - X0)),
      i1 = Math.min(NX - 1, Math.ceil(p.x + R - X0)),
      j0 = Math.max(0, Math.floor(p.z - R - Z0)),
      j1 = Math.min(NZ - 1, Math.ceil(p.z + R - Z0));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const d = Math.hypot(i + X0 - p.x, j + Z0 - p.z);
        if (d > R) continue;
        const k = id(i, j),
          b = best.get(k);
        if (!b || d < b[0]) best.set(k, [d, alLado(S, n, i + X0, j + Z0)]);
      }
  });
  for (const [k, [d, y]] of best) {
    const t = sm(core, R, d);
    H[k] = lerp(y - lower, H[k], t);
    if (d <= core && type) K[k] = type;
    if (lower && d <= core - 1) UP.push(k, y + 0.05);
  }
}
export function pad(x, z, yaw, hw, hd, y, blend = 4) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    R = Math.hypot(hw, hd) + blend;
  for (let j = Math.max(0, Math.floor(z - R - Z0)); j <= Math.min(NZ - 1, z + R - Z0); j++)
    for (let i = Math.max(0, Math.floor(x - R - X0)); i <= Math.min(NX - 1, x + R - X0); i++) {
      const dx = i + X0 - x,
        dz = j + Z0 - z,
        a = Math.abs(dx * c - dz * s),
        b = Math.abs(dx * s + dz * c),
        d = Math.hypot(Math.max(0, a - hw), Math.max(0, b - hd));
      if (d > blend) continue;
      const k = id(i, j);
      if (K[k] === 1 || K[k] === 2) continue;
      H[k] = lerp(y, H[k], sm(0, blend, d));
      H2[k] = H[k];
      if (d < 0.6) K[k] = Math.max(K[k], 5);
    }
}

export function buildTerrain() {
  if (ready) return;
  ready = true;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[id(i, j)] = wild(i + X0, j + Z0);
  RIVER.S = spline(RIVER.P);
  RIVER.k = RIVER.S.findIndex(p => p.z > DAM.z + 1.5);
  {
    const n = RIVER.S.length;
    let y = 99;
    RIVER.S.forEach((p, i) => {
      const f = i / n;
      y = Math.min(y, i < RIVER.k ? 15.5 : Math.min(raw(p.x, p.z) - 0.8, lerp(8.6, 0, Math.pow(Math.min(1, f / 0.86), 0.72))));
      p.y = Math.max(0, y);
    });
    const s = RIVER.S.slice(RIVER.k + 3);
    smooth(s, 6);
    for (let i = 1; i < n; i++) RIVER.S[i].y = Math.min(RIVER.S[i].y, RIVER.S[i - 1].y);
  }
  const bed = RIVER.S.map(p => ({ ...p, y: p.y - 1.7 }));
  stamp(bed, RIVER.w * 0.75, 7.5, 0, 0, p => p.z < DAM.z || wild(p.x, p.z) < -1.2);
  for (const r of ROADS) {
    r.S = spline(r.P, r.closed);
    for (const p of r.S) p.y = clamp(raw(p.x, p.z), 1.1, r.id === 'mayor' ? 9 : 99);
    const over = p =>
      (r.id === 'mayor' || r.id === 'lago') &&
      RIVER.S.some(q => Math.abs(q.x - p.x) < 8.5 && Math.abs(q.z - p.z) < 8.5 && Math.hypot(q.x - p.x, q.z - p.z) < 8.5);
    r.S.forEach(p => {
      p.br = over(p);
    });
    let i = 0;
    while (i < r.S.length) {
      if (!r.S[i].br) {
        i++;
        continue;
      }
      let j = i;
      while (j < r.S.length && r.S[j].br) j++;
      const a = r.S[Math.max(0, i - 1)].y,
        b = r.S[Math.min(r.S.length - 1, j)].y,
        wy = Math.max(
          ...RIVER.S.filter(q => Math.hypot(q.x - r.S[(i + j) >> 1].x, q.z - r.S[(i + j) >> 1].z) < 10).map(q => q.y),
          0,
        );
      for (let k = i; k < j; k++) r.S[k].y = Math.max(lerp(a, b, (k - i) / (j - i)), wy + 1.9);
      i = j;
    }
    smooth(r.S, r.kind === 'town' ? 14 : r.id === 'radio' || r.id === 'camping' ? 20 : 9, r.closed);
  }
  const limit = (S, g, a = 0) => {
    for (let i = a + 1; i < S.length; i++) S[i].y = clamp(S[i].y, S[i - 1].y - g, S[i - 1].y + g);
    for (let i = a - 1; i >= 0; i--) S[i].y = clamp(S[i].y, S[i + 1].y - g, S[i + 1].y + g);
  };
  {
    const S = ROADS.find(r => r.id === 'barrizal').S;
    RAMPS.length = 0;
    // tres saltos con recepción y dos badenes
    for (const [i, a, b, c, t] of [
      [24, 3.4, 1.8, 4.2, 1.25],
      [36, 3.2, 1.4, 3.8, 1.1],
      [70, 3.6, 2, 4.2, 1.35],
      [82, 1.3, 0.2, 1.3, 0.36],
      [85, 1.3, 0.2, 1.3, 0.36],
    ])
      RAMPS.push({ S, i, a, b, c, t, n: a + b + c });
  }
  // los ramales arrancan a la altura de la calle de la que salen
  const main = ROADS[0].S,
    near = (S, p) =>
      S.reduce(
        (b, q) => {
          const d = Math.hypot(q.x - p.x, q.z - p.z);
          return d < b[0] ? [d, q] : b;
        },
        [1e9],
      )[1];
  const tie = (r, end, S, lar = 40) => {
    const n = r.S.length,
      p = r.S[end ? n - 1 : 0],
      y = near(S, p).y - p.y;
    for (let k = 0; k < Math.min(lar, n); k++) r.S[end ? n - 1 - k : k].y += y * (1 - sm(0, Math.min(lar, n), k));
  };
  const R = k => ROADS.find(r => r.id === k);
  tie(R('ronda'), 0, main);
  tie(R('ronda'), 1, main);
  for (const k of ['roble', 'radio', 'presa', 'camping', 'granja']) tie(R(k), 0, main);
  for (const k of ['muelle', 'estacion']) tie(R(k), 0, R('ronda').S);
  RAIL.S = spline(RAIL.P, true);
  for (const p of RAIL.S) p.y = clamp(raw(p.x, p.z), 1.7, 9);
  smooth(RAIL.S, 34, true);
  smooth(RAIL.S, 20, true);
  for (const p of RAIL.S) {
    p.tun = wild(p.x, p.z) > p.y + 7.5 || resD(p.x, p.z) < 1.3;
    p.br = RIVER.S.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 8) || raw(p.x, p.z) < p.y - 3;
  }
  {
    const S = RAIL.S,
      n = S.length;
    for (let i = 0; i < n; i++)
      if (S[i].tun !== S[(i + 1) % n].tun) {
        let k = 1;
        while (k < 14 && S[(i + 1 + k) % n].tun === S[(i + 1) % n].tun) k++;
        if (k < 14) for (let q = 0; q <= k; q++) S[(i + 1 + q) % n].tun = S[i].tun;
      }
  }
  for (const k of ['muelle']) {
    const r = R(k),
      y = near(RAIL.S, { x: 45, z: 58.5 }).y;
    r.S.forEach(p => {
      p.y = lerp(p.y, p.z > 59 ? lerp(y, 1.5, (p.z - 59) / 9) : y, sm(41, 57, p.z));
    });
    smooth(r.S, 3);
  }
  {
    const r = R('estacion'),
      y = near(RAIL.S, { x: 2, z: 58.5 }).y + 0.35;
    r.S.forEach(p => {
      p.y = lerp(p.y, y, sm(45, 53, p.z));
    });
  }
  for (const p of [...main, ...R('lago').S])
    for (const q of [near(RAIL.S, p)]) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 30 && !q.tun && (p.x < 20 || p.x > 60 || p.z < 45)) p.y = lerp(q.y + 0.02, p.y, sm(3, 30, d));
    }
  limit(main, 0.13, 158);
  limit(R('radio').S, 0.19);
  limit(R('presa').S, 0.2);
  smooth(R('radio').S, 5);
  for (const k of ['ronda', 'roble', 'radio', 'presa', 'camping', 'granja']) tie(R(k), 0, main);
  tie(R('ronda'), 1, main);
  tie(R('granja'), 1, R('lago').S, 16);
  tie(R('lago'), 0, R('muelle').S, 14);
  // la senda sale de la acera del muelle a su misma altura
  const sale = near(R('muelle').S, R('lago').S[6]).y + 0.1;
  R('lago')
    .S.slice(0, 22)
    .forEach((p, k) => {
      p.y = lerp(sale, p.y, sm(6, 21, k));
    });
  {
    const S = R('refugio').S,
      a = near(R('presa').S, S[0]).y,
      n = S.length - 1;
    // sube a su aire: se arrima al monte donde puede, en vez de ir como una rampa
    S.forEach((p, i) => {
      const l = lerp(a, CIMA.y, i / n);
      p.y = l + clamp(raw(p.x, p.z) - l, -2.2, 2.2) * 0.75 * sm(0, 10, i) * (1 - sm(n - 14, n - 4, i));
    });
    smooth(S, 6);
    const y0 = a - S[0].y,
      y1 = CIMA.y - S[n].y;
    S.forEach((p, i) => {
      p.y += y0 * (1 - sm(0, 14, i)) + y1 * sm(n - 14, n, i);
    });
  }
  stamp(RAIL.S, 3, 5, 4, 0.2, p => p.tun || p.br);
  for (const r of [...ROADS].reverse())
    stamp(
      r.S,
      r.id === 'refugio' ? 1.45 : r.w + r.side + 1.6,
      r.id === 'refugio' ? 3.2 : r.kind === 'town' ? 6 : 4.5,
      r.kind === 'dirt' ? 3 : 1,
      r.kind === 'dirt' ? 0 : 0.25,
      p => p.br,
    );
  // la calle del Roble acaba en una glorieta para dar la vuelta
  {
    const p = R('roble').S.at(-1);
    Object.assign(FONDO, { x: p.x + p.tx * 5.6, z: p.z + p.tz * 5.6, y: p.y });
    stamp([FONDO], 8.8, 6, 1, 0.25);
  }
  H2.set(H);
  for (let i = 0; i < UP.length; i += 2) H2[UP[i]] = UP[i + 1];
}
/** Última pasada: nada de tierra por encima de calles ni vías, vengan de donde vengan las explanadas. */
export function despeja() {
  const cerca = (S, R, no) => {
    const m = new Map();
    for (let n = 0; n < S.length; n++) {
      const p = S[n];
      if (no(p)) continue;
      for (let j = Math.max(0, Math.floor(p.z - R - Z0)); j <= Math.min(NZ - 1, p.z + R - Z0); j++)
        for (let i = Math.max(0, Math.floor(p.x - R - X0)); i <= Math.min(NX - 1, p.x + R - X0); i++) {
          const d = Math.hypot(i + X0 - p.x, j + Z0 - p.z);
          if (d > R) continue;
          const k = id(i, j),
            b = m.get(k);
          if (!b || d < b[0]) m.set(k, [d, alLado(S, n, i + X0, j + Z0)]);
        }
    }
    return m;
  };
  const L = [
    // los caminos de tierra son el terreno mismo: ni se levantan ni se hunden
    ...ROADS.map(r =>
      r.kind === 'dirt'
        ? [r.S, r.id === 'refugio' ? 1 : r.w + 0.4, p => p.br, 0, 0]
        : [r.S, r.w + r.side + 0.5, p => p.br, r.w + r.side - 0.2, 0.12],
    ),
    [RAIL.S, 2.7, p => p.tun || p.br, 0, 0.12],
  ].map(([S, core, no, up, q]) => [cerca(S, core + 4, no), core, up, q]);
  for (const [m, core, , q] of L)
    for (const [k, [d, y]] of m) {
      const t = y - q + Math.max(0, d - core) * 0.75;
      if (H[k] > t) H[k] = t;
      if (H2[k] > t + (q ? 0.05 : 0)) H2[k] = t + (q ? 0.05 : 0);
    }
  // y si una explanada se ha comido parte de un camino de tierra, se le devuelve su sitio
  ROADS.forEach((r, i) => {
    if (r.kind !== 'dirt') return;
    const [m, core] = L[i];
    for (const [k, [d, y]] of m) {
      const t = y - Math.max(0, d - core) * 1.1;
      if (K[k] !== 1 && K[k] !== 2 && K[k] !== 4 && H[k] < t) H[k] = H2[k] = t;
    }
  });
  const alto = new Map();
  for (const [m, , up] of L) for (const [k, [d, y]] of m) if (d < up) alto.set(k, Math.max(alto.get(k) ?? -99, y + 0.05));
  for (const [k, y] of alto) H2[k] = y;
  cauce(RIVER.S.slice(RIVER.k), 2.4, 4.8, 1.6, 0.75);
  garganta();
  arroyo();
  mirador();
  bocas();
  peraltes();
}
/** El Barrizal: el prado de dentro a ras de pista, y un talud por fuera en las curvas cerradas. */
function peraltes() {
  const r = ROADS.find(q => q.id === 'barrizal'),
    S = r.S,
    n = S.length,
    M = new Map();
  S.forEach((p, i) => {
    const a = S[(i - 5 + n) % n],
      b = S[(i + 5) % n],
      g = Math.atan2(b.tx * a.tz - b.tz * a.tx, a.tx * b.tx + a.tz * b.tz);
    p.cu = Math.abs(g) > 0.62 ? Math.sign(g) * Math.min(1, (Math.abs(g) - 0.62) * 3 + 0.35) : 0;
    for (let j = -9; j <= 9; j++)
      for (let k = -9; k <= 9; k++) {
        const x = Math.round(p.x) + k,
          z = Math.round(p.z) + j,
          d = Math.hypot(x - p.x, z - p.z),
          q = id(x - X0, z - Z0);
        if (d < 9 && (!M.has(q) || d < M.get(q)[0])) M.set(q, [d, p, x, z, alLado(S, i, x, z)]);
      }
  });
  for (const [k, [d, p, x, z, y]] of M) {
    if (K[k] === 4 || (K[k] === 1 && (d > 5 || ROADS[0].S.some(q => Math.hypot(q.x - x, q.z - z) < 4.6)))) continue;
    let h = d < r.w + 0.9 ? y - 0.03 : lerp(y - 0.03, H[k], sm(r.w + 0.9, 9, d));
    // el lado de fuera de la curva
    const u = (x - p.x) * p.tz - (z - p.z) * p.tx;
    if (p.cu && u * p.cu < 0) {
      const t = sm(r.w - 0.2, r.w + 1.7, d) * (1 - sm(r.w + 2.1, r.w + 4.6, d));
      h += t * 1.15 * Math.abs(p.cu);
      if (t > 0.25) K[k] = 3;
    }
    H[k] = H2[k] = h;
  }
}
/** Hombros de la presa: la ladera sube hasta la coronación a los dos lados. */
function garganta() {
  for (let z = -72; z <= -50; z++)
    for (let x = DAM.x - 26; x <= DAM.x + 26; x++) {
      const s = Math.abs(x - DAM.x),
        y =
          Math.min(DAM.top - 0.1, DAM.top + (s - DAM.a) * 1.3) -
          Math.max(0, z - DAM.z - 3 - 2.6 * sm(9.5, 13, s)) * 0.95 -
          Math.max(0, s - 17) * 0.6,
        k = id(x - X0, z - Z0);
      // aguas arriba del arco, tierra firme donde no hay embalse
      if (Math.hypot(x - DAM.x, z - DAM.z - 24) > 23.6 && resD(x, z) >= 1 && s < 20 && z < -60)
        H[k] = H2[k] = Math.max(H[k], RES.y + 0.8);
      if (s > 5 && resD(x, z) > 1.03 && H[k] < y && !K[k]) H[k] = H2[k] = y;
    }
}
/** Vuelve a abrir un cauce, por si calles o explanadas lo han tapado. b: medio fondo · o: orilla · h: hondo · m: pendiente de la ribera */
function cauce(S, b, o, h, m) {
  const R = 9,
    best = new Map();
  for (const p of S)
    for (let j = Math.max(0, Math.ceil(p.z - R - Z0)); j <= Math.min(NZ - 1, p.z + R - Z0); j++)
      for (let i = Math.max(0, Math.ceil(p.x - R - X0)); i <= Math.min(NX - 1, p.x + R - X0); i++) {
        const d = Math.hypot(i + X0 - p.x, j + Z0 - p.z),
          k = id(i, j),
          q = best.get(k);
        if (d < R && (!q || d < q[0])) best.set(k, [d, p.y]);
      }
  for (const [k, [d, y]] of best) {
    const c = y + 0.15 - (d < b ? h : d < o ? h * (1 - (d - b) / (o - b)) : 0) + Math.max(0, d - o) * m;
    if (H[k] <= c || (d > 6.5 && K[k] && K[k] !== 5)) continue;
    H[k] = H2[k] = c;
    if (d < 6.5 && K[k] !== 5) K[k] = 0;
  }
}
/** Delante del refugio la ladera cae hacia el valle: sin lomas que lo tapen ni que dejen el sendero en una zanja. */
function mirador() {
  const S = ROADS.find(r => r.id === 'refugio').S;
  for (let z = -112; z <= -60; z++)
    for (let x = -46; x <= 8; x++) {
      const k = id(x - X0, z - Z0);
      if (K[k] === 3 || K[k] === 5 || resD(x, z) < 1.25) continue;
      let t = 0;
      for (const p of S) t = Math.max(t, p.y + 0.3 - Math.max(0, Math.hypot(p.x - x, p.z - z) - 2) * 0.9);
      const c = Math.max(
        t,
        15.5 + (-73 - z) * 1.05 + Math.max(0, x - 1) * 2 + Math.max(0, -z - 95) * 0.9 + noise(x * 3, z * 3) * 1.2,
        // el hombro donde se apoya la presa no se rebaja
        z > -74 ? 16.1 + (-42 - x) * 0.9 : -99,
      );
      if (H[k] > c) H[k] = H2[k] = c;
    }
}
/** Torrente que baja del deshielo al embalse en tres saltos: T, los tramos llanos; L, las cascadas (borde, pie y ancho). */
export const ARROYO = {
  P: [
    [-65, -129],
    [-68, -122],
    [-61.5, -116],
    [-60, -109],
    [-59, -104],
    [-58, -98],
  ],
};
function arroyo() {
  const S = (ARROYO.S = spline(ARROYO.P)),
    // hasta dónde llega cada rellano, y a qué altura corre
    R = [
      [-109, 62, 0.16],
      [-104, 46, 0.05],
      [-99, 29.5, 0.05],
    ],
    agua = z => {
      for (const [f, y, m] of R) if (z <= f) return y + (f - z) * m;
      return RES.y;
    },
    ejeX = z => S.reduce((a, b) => (Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a)).x;
  for (const p of S) p.y = agua(p.z);
  for (let z = -130; z <= -97; z++) {
    const c = ejeX(Math.min(-98, z)),
      y = agua(z);
    for (let x = Math.floor(c - 15); x <= c + 15; x++) {
      const d = Math.abs(x - c),
        k = id(x - X0, z - Z0);
      if (z < Z0 || K[k] === 5) continue;
      // el lecho, la orilla, y a partir de ahí el monte tal como era, sin tapar ni quedar colgado
      const o = Math.max(0, d - 2.4),
        r = noise(x * 5, z * 5) * 1.4,
        lo = z > -99 ? -99 : y + 0.4 - o * 2.6,
        hi = y + 0.45 + o * (2.1 + r);
      const h = d < 1.5 ? y - 0.75 : d < 2.4 ? lerp(y - 0.75, y + 0.45, (d - 1.5) / 0.9) : clamp(H[k], lo, hi);
      if (z > -99 && H[k] < h) continue;
      H[k] = H2[k] = h;
    }
  }
  ARROYO.T = [];
  let z0 = -130;
  ARROYO.L = R.map(([f, y], i) => {
    const T = S.filter(p => p.z > z0 && p.z < f - 0.2),
      u = T.at(-1);
    T.push({ ...u, x: ejeX(f + 0.5), z: f + 0.45, tx: 0, tz: 1 });
    if (z0 > -130) T.unshift({ ...T[0], x: ejeX(z0), z: z0 + 0.3, tx: 0, tz: 1 });
    ARROYO.T.push(T);
    z0 = f + 0.9;
    return { x: ejeX(f + 0.5), z: f, top: y, bot: agua(f + 1), w: 3.1 + i * 0.35 };
  });
}
/** Bocas de túnel: el monte se echa encima de cada una, para que por arriba y por los lados sea tierra y no un decorado. */
export const BOCAS = [];
function bocas() {
  BOCAS.length = 0;
  const S0 = ROADS[0].S;
  for (const e of [-1, 1]) {
    const p = S0.reduce((b, q) => (Math.abs(q.x - e * 141) < Math.abs(b.x - e * 141) ? q : b));
    BOCAS.push({ x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-p.tx * e, -p.tz * e), r: 4.2, h: 6, coches: e });
  }
  const S = RAIL.S,
    n = S.length;
  for (let i = 0; i < n; i++) {
    const a = S[i],
      b = S[(i + 1) % n];
    if (a.tun === b.tun) continue;
    const d = b.tun ? 1 : -1,
      p = S[(i + d + n) % n];
    BOCAS.push({ x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-p.tx * d, -p.tz * d), r: 2.5, h: 4.6 });
  }
  // primero el monte de todas y después los huecos: hay dos bocas tan juntas que una tapaba a la otra
  for (const [b, hueco] of [...BOCAS.map(b => [b, false]), ...BOCAS.map(b => [b, true])]) {
    const s = Math.sin(b.yaw),
      c = Math.cos(b.yaw);
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const dx = i + X0 - b.x,
          dz = j + Z0 - b.z,
          e = resD(i + X0, j + Z0);
        if (Math.abs(dx) > 26 || Math.abs(dz) > 26) continue;
        const v = -(dx * s + dz * c),
          u = Math.abs(dx * c - dz * s),
          k = id(i, j);
        // el hueco: suelo llano hasta el fondo oscuro, y ahí el monte sube de golpe, detrás de la pared
        if (u < b.r + 1.5 && v < 3.9) {
          if (hueco && v > -2.5 && u < b.r + 0.9) H[k] = H2[k] = Math.min(H[k], b.y - (b.coches ? 0.16 : 0.1));
          continue;
        }
        if (hueco || (e < 1.02 && (v > 10 || v < 0))) continue;
        if (v < 0.35 && (u < b.r + 2.5 + Math.max(0, -v) * 0.46 || (K[k] && K[k] < 5))) continue;
        const y = monte(b, u, v, e);
        if (y > H[k]) H[k] = H2[k] = y;
      }
  }
}
/** Altura del monte que tapa una boca: a ras de la albardilla, cayendo por los lados y, por delante, a la par que las aletas. */
export const monte = (b, u, v, e = 9) => {
  const w = b.r + 2.6,
    y =
      b.y +
      b.h +
      2.5 -
      Math.max(0, u - w) * 0.62 -
      Math.max(0, 0.35 - v) * 1.2 -
      clamp((0.35 - v) * 0.8, 0, 0.5) -
      Math.max(0, v - 9) * 0.45;
  // la que da al embalse le gana unos metros a la orilla y baja al agua en talud
  return y - clamp((1.45 - e) * 5) * Math.max(0, v - 6.2) * 1.7;
};
const raw = (x, z, H1 = H) => {
  const H = H1;
  const i = clamp(x - X0, 0, NX - 1.001),
    j = clamp(z - Z0, 0, NZ - 1.001),
    a = Math.floor(i),
    b = Math.floor(j),
    u = i - a,
    v = j - b,
    k = id(a, b);
  return lerp(lerp(H[k], H[k + 1], u), lerp(H[k + NX], H[k + NX + 1], u), v);
};
/** El suelo tal como se dibuja: cada casilla son dos triángulos, partidos por la misma diagonal que en la malla (scenery.js). Así se pisa justo lo que se ve. */
const tri = (x, z, H1 = H) => {
  const i = clamp(x - X0, 0, NX - 1.001),
    j = clamp(z - Z0, 0, NZ - 1.001),
    a = Math.floor(i),
    b = Math.floor(j),
    u = i - a,
    v = j - b,
    k = id(a, b),
    p = H1[k],
    q = H1[k + 1],
    r = H1[k + NX],
    s = H1[k + NX + 1];
  if (Math.abs(q - r) <= Math.abs(p - s))
    return u + v <= 1 ? p + (q - p) * u + (r - p) * v : s + (r - s) * (1 - u) + (q - s) * (1 - v);
  return u >= v ? p + (q - p) * u + (s - q) * v : p + (s - r) * u + (r - p) * v;
};
export const land = tri;
/** Lo pavimentado se pisa a la altura exacta de su malla. La cuenta la pone red.js cuando la red está hecha. */
let firme = null;
export const ponFirme = f => {
  firme = f;
};
export const kindAt = (x, z) => K[id(clamp(Math.round(x - X0), 0, NX - 1), clamp(Math.round(z - Z0), 0, NZ - 1))];
/** Terreno (h) y altura a la que se pisa (g) de un punto. */
export const piso = (x, z, h, g, tipo) => {
  const k = id(Math.round(x - X0), Math.round(z - Z0));
  H[k] = h;
  H2[k] = g;
  if (tipo) K[k] = Math.max(K[k], tipo);
};
/** El terreno como se ve: con los saltos del circuito, que son de la misma tierra. */
export const relieve = (x, z) => {
  let h = tri(x, z);
  for (const q of RAMPS) h += salto(q, x, z);
  return h;
};
export const setLand = (x, z, h) => {
  H[id(Math.round(x - X0), Math.round(z - Z0))] = h;
};

/** Perfil de un salto a v metros de su arranque, y cuánto levanta en un punto del mapa. */
export const perfil = (q, v) =>
  v <= 0 || v >= q.n ? 0 : v < q.a ? q.t * Math.pow(v / q.a, 1.25) : v < q.a + q.b ? q.t : q.t * (1 - sm(0, q.c, v - q.a - q.b));
function salto(q, x, z) {
  const m = q.S[(q.i + Math.round(q.n / 2)) % q.S.length];
  if (Math.hypot(m.x - x, m.z - z) > q.n / 2 + 4) return 0;
  let b = null,
    bd = 16;
  for (let k = -1; k <= q.n + 1; k++) {
    const p = q.S[(q.i + k + q.S.length) % q.S.length],
      d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < bd) {
      bd = d;
      b = [p, k];
    }
  }
  if (!b) return 0;
  const [p, k] = b,
    v = k + (x - p.x) * p.tx + (z - p.z) * p.tz,
    u = Math.abs((x - p.x) * p.tz - (z - p.z) * p.tx);
  return perfil(q, v) * (1 - sm(2.1, 3.3, u));
}

/** Losas: porches, escalones y tarimas que se pisan. Las apunta el dibujo (world.js) con la medida exacta de cada pieza. */
const LOSAS = new Map();
export const losa = (x, z, yaw, hw, hl, top) => {
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    R = Math.hypot(hw, hl),
    L = [x, z, s, c, hw, hl, top];
  for (let i = Math.floor((x - R) / 4); i <= (x + R) / 4; i++)
    for (let j = Math.floor((z - R) / 4); j <= (z + R) / 4; j++) {
      const k = i * 1000 + j;
      LOSAS.has(k) ? LOSAS.get(k).push(L) : LOSAS.set(k, [L]);
    }
};
/** Altura del suelo que se pisa: terreno, puentes, tarimas y rampas. */
let BR;
export function ground(x, z, y = 99) {
  const f = firme && firme(x, z);
  let h = f ?? tri(x, z, firme ? H : H2);
  if (!BR) {
    BR = [];
    const mete = (S, alto, w, vale) =>
      S.forEach((p, i) => {
        if (!vale(p)) return;
        const a = S[i - 1] || p,
          b = S[i + 1] || p;
        // en los extremos el tablero se acaba ahí: ni un palmo de escalón antes de llegar
        BR.push([p.x, p.z, p.y + alto, w, p.tx, p.tz, (b.y - a.y) / 2, vale(a) ? -9 : -0.5, vale(b) ? 9 : 0.5]);
      });
    for (const r of ROADS) mete(r.S, r.kind === 'dirt' ? 0.03 : 0.05, r.kind === 'dirt' ? 1.85 : r.w + 0.7, p => p.br);
    // el puente de madera del tren, por encima de las traviesas
    mete(RAIL.S, 0.14, 1.6, p => p.br && !p.tun);
  }
  if (h < 1e9) {
    let b = null,
      bd = 1e9;
    for (const q of BR) {
      const d = Math.hypot(q[0] - x, q[1] - z);
      // a lo ancho, lo que mide el tablero de verdad; a lo largo, hasta la muestra siguiente
      if (d < q[3] + 0.6 && d < bd && Math.abs((x - q[0]) * q[5] - (z - q[1]) * q[4]) < q[3]) {
        bd = d;
        b = q;
      }
    }
    if (b) {
      const v = (x - b[0]) * b[4] + (z - b[1]) * b[5],
        y = b[2] + clamp(v, -1, 1) * b[6];
      if (v > b[7] && v < b[8] && y > h) h = y;
    }
  }
  for (const [dx, dz, hw, hl, a, t] of DECKS) {
    const s = Math.sin(a),
      c = Math.cos(a),
      u = (x - dx) * c - (z - dz) * s,
      v = (x - dx) * s + (z - dz) * c;
    if (Math.abs(u) < hw && Math.abs(v) < hl && t > h && y > t - 1) h = t;
  }
  for (const q of RAMPS) h += salto(q, x, z);
  for (const [a, b, s, c, hw, hl, t] of LOSAS.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || [])
    if (t > h && y > t - 1 && Math.abs((x - a) * c - (z - b) * s) < hw && Math.abs((x - a) * s + (z - b) * c) < hl) h = t;
  return h;
}
/** Agua en un punto: altura de la superficie o null. */
export function water(x, z) {
  const h = raw(x, z);
  if (h < -0.05 && z > 60) return 0;
  if (z < -60 && h < RES.y && resD(x, z) < 1.04) return RES.y;
  for (const p of ARROYO.S || []) if (z < -94 && Math.hypot(p.x - x, p.z - z) < 2 && p.y > h) return p.y;
  let b = null,
    bd = RIVER.w + 0.6;
  for (const p of RIVER.S) {
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < bd) {
      bd = d;
      b = p.y;
    }
  }
  return b !== null && b > h ? b : null;
}
export const onDeck = (x, z) =>
  DECKS.some(([dx, dz, hw, hl, a]) => {
    const s = Math.sin(a),
      c = Math.cos(a);
    return Math.abs((x - dx) * c - (z - dz) * s) < hw && Math.abs((x - dx) * s + (z - dz) * c) < hl;
  }) || (BR || []).some(q => Math.hypot(q[0] - x, q[1] - z) < q[3]);

/** Punto de una calle más cercano a (x, z). */
export function nearestRoad(x, z, only) {
  let b = null,
    bd = 1e9;
  for (const r of ROADS)
    if (!only || r.id === only)
      r.S.forEach((p, i) => {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < bd) {
          bd = d;
          b = { r, i, p, d };
        }
      });
  return b;
}
/** Grafo de calles para indicar el camino. */
let G;
const PATHS = [
  [
    [46, 66],
    [41, 65.8],
  ],
  [
    [46, 69],
    [46, 86],
    [47, 92],
  ],
  [
    [46, 86],
    [38, 86],
    [34, 84],
  ],
  [
    [4, 66],
    [4, 71],
    [4, 86],
  ],
  [
    [-92, 29],
    [-88, 38],
    [-84.5, 45.5],
  ],
  [
    [-82, 6.4],
    [-82, 14.4],
  ],
  [
    [-14, 43],
    [-14, 52],
  ],
  [
    [-49, 5],
    [-50, -4],
  ],
].map(P => ({ S: spline(P) }));
function graph() {
  if (G) return G;
  G = [];
  for (const r of [...ROADS, ...PATHS]) {
    const n = r.S.length,
      first = G.length;
    for (let i = 0; i < n; i += 4) G.push({ x: r.S[i].x, z: r.S[i].z, r, e: [] });
    if ((n - 1) % 4) G.push({ x: r.S[n - 1].x, z: r.S[n - 1].z, r, e: [] });
    for (let i = first; i < G.length - 1; i++) link(i, i + 1);
    if (r.closed) link(first, G.length - 1);
  }
  for (let i = 0; i < G.length; i++)
    for (let j = i + 1; j < G.length; j++)
      if (G[i].r !== G[j].r && Math.hypot(G[i].x - G[j].x, G[i].z - G[j].z) < 4.6) link(i, j);
  return G;
}
const link = (a, b) => {
  const d = Math.hypot(G[a].x - G[b].x, G[a].z - G[b].z);
  G[a].e.push([b, d]);
  G[b].e.push([a, d]);
};
export function routeTo(x, z, tx, tz) {
  if (Math.hypot(tx - x, tz - z) < 16)
    return [
      [x, z],
      [tx, tz],
    ];
  const N = graph(),
    pick = (a, b) =>
      N.reduce(
        (s, n, i) => {
          const d = Math.hypot(n.x - a, n.z - b);
          return d < s[0] ? [d, i] : s;
        },
        [1e9],
      )[1],
    A = pick(x, z),
    B = pick(tx, tz),
    D = new Float64Array(N.length).fill(1e9),
    P = new Int32Array(N.length).fill(-1),
    done = new Uint8Array(N.length);
  D[A] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < N.length; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i;
    if (u < 0 || u === B) break;
    done[u] = 1;
    for (const [v, w] of N[u].e)
      if (D[u] + w < D[v]) {
        D[v] = D[u] + w;
        P[v] = u;
      }
  }
  const out = [[tx, tz]];
  for (let k = B; k >= 0; k = P[k]) out.push([N[k].x, N[k].z]);
  out.push([x, z]);
  return out.reverse();
}

/** En el monte del refugio solo se anda por el sendero, y hasta donde lo corta la nieve. */
export const NIEVE = { x: -21.6, z: -99.7 };
export function enSendero(x, z) {
  if (z > -78 || x < -47 || x > 12) return true;
  const S = ROADS.find(r => r.id === 'refugio').S;
  if (x < NIEVE.x + 1.9 && z < -95) return false;
  for (const p of S) if (Math.abs(p.x - x) < 3.2 && Math.hypot(p.x - x, p.z - z) < 3.2) return true;
  return false;
}
