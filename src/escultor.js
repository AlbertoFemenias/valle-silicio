// Escultor: formas de una sola pieza a partir de volúmenes que se funden entre sí.
// Cada volumen es una función (x, y, z) → distancia a la superficie (negativa por dentro). «malla» la convierte en triángulos.
import * as THREE from 'three';

export const elip = (cx, cy, cz, rx, ry, rz) => {
  const a = 1 / rx,
    b = 1 / ry,
    c = 1 / rz,
    m = -Math.min(rx, ry, rz);
  return (x, y, z) => {
    const u = (x - cx) * a,
      v = (y - cy) * b,
      w = (z - cz) * c,
      k0 = Math.sqrt(u * u + v * v + w * w),
      k1 = Math.sqrt(u * u * a * a + v * v * b * b + w * w * c * c);
    return k1 < 1e-5 ? m : (k0 * (k0 - 1)) / k1;
  };
};
/** Cápsula de a hasta b con un radio en cada punta. sz aplana (o ensancha) de delante a atrás. */
export const cono = (a, b, ra, rb = ra, sz = 1) => {
  const [ax, ay, az] = a,
    dx = b[0] - ax,
    dy = b[1] - ay,
    dz = (b[2] - az) / sz,
    L = 1 / (dx * dx + dy * dy + dz * dz || 1e-9);
  return (x, y, z) => {
    const px = x - ax,
      py = y - ay,
      pz = (z - az) / sz;
    let t = (px * dx + py * dy + pz * dz) * L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const u = px - dx * t,
      v = py - dy * t,
      w = pz - dz * t;
    return Math.sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t;
  };
};
export const smin = (a, b, k) => {
  const h = k - Math.abs(a - b);
  return (a < b ? a : b) - (h > 0 ? (h * h) / (4 * k) : 0);
};
export const smax = (a, b, k) => -smin(-a, -b, k);
/** Une volúmenes con una transición de anchura k. */
export const une =
  (k, ...f) =>
  (x, y, z) => {
    let d = f[0](x, y, z);
    for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k);
    return d;
  };
export const resta = (k, f, g) => (x, y, z) => smax(f(x, y, z), -g(x, y, z), k);
export const corta = (k, f, g) => (x, y, z) => smax(f(x, y, z), g(x, y, z), k);
export const infla = (f, d) => (x, y, z) => f(x, y, z) - d;
/** Lo mismo a los dos lados: f se escribe solo para x > 0. */
export const espejo = f => (x, y, z) => f(x < 0 ? -x : x, y, z);

const G = [0, 0, 0];
const grad = (f, x, y, z, e) => {
  const a = f(x + e, y - e, z - e),
    b = f(x - e, y - e, z + e),
    c = f(x - e, y + e, z - e),
    d = f(x + e, y + e, z + e);
  G[0] = a - b - c + d;
  G[1] = -a - b + c + d;
  G[2] = -a + b - c + d;
  const l = Math.sqrt(G[0] * G[0] + G[1] * G[1] + G[2] * G[2]) || 1e-9;
  G[0] /= l;
  G[1] /= l;
  G[2] /= l;
  return l / (4 * e); // cuánto cambia la distancia al avanzar
};
/** Lleva un punto hasta la superficie de f. Devuelve [x, y, z, nx, ny, nz]. */
export function posa(f, x, y, z, vueltas = 6) {
  for (let i = 0; i < vueltas; i++) {
    const d = f(x, y, z),
      l = Math.max(0.35, grad(f, x, y, z, 0.002));
    x -= (G[0] * d) / l;
    y -= (G[1] * d) / l;
    z -= (G[2] * d) / l;
  }
  grad(f, x, y, z, 0.004);
  return [x, y, z, G[0], G[1], G[2]];
}
/** Triángulos de la superficie f = 0 dentro de la caja [x0, y0, z0, x1, y1, z1], con celdas de lado h.
 *  quita(x, y, z): verdadero en lo que queda tapado y no hace falta dibujar. */
export function malla(f, [x0, y0, z0, x1, y1, z1], h, quita) {
  const nx = Math.ceil((x1 - x0) / h) + 1,
    ny = Math.ceil((y1 - y0) / h) + 1,
    nz = Math.ceil((z1 - z0) / h) + 1,
    N = nx * ny * nz,
    D = new Float32Array(N).fill(9),
    sy = nx,
    sz = nx * ny,
    B = 4,
    lejos = h * B * 0.87 * 2.1 + h;
  // primero a grandes bloques: lo que está lejos de la superficie ni se mira
  const vivos = [];
  for (let k = 0; k < nz - 1; k += B)
    for (let j = 0; j < ny - 1; j += B)
      for (let i = 0; i < nx - 1; i += B) {
        const d = f(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h);
        if (Math.abs(d) > lejos) continue;
        vivos.push(i, j, k);
        for (let c = k; c <= Math.min(k + B, nz - 1); c++)
          for (let b = j; b <= Math.min(j + B, ny - 1); b++)
            for (let a = i, q = i + b * sy + c * sz; a <= Math.min(i + B, nx - 1); a++, q++)
              if (D[q] === 9) D[q] = f(x0 + a * h, y0 + b * h, z0 + c * h);
      }
  const V = new Int32Array(N).fill(-1),
    P = [],
    Nn = [],
    I = [],
    T = [];
  const E = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1],
    AR = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];
  const cada = fn => {
    for (let v = 0; v < vivos.length; v += 3) {
      const [i, j, k] = [vivos[v], vivos[v + 1], vivos[v + 2]];
      for (let c = k; c < Math.min(k + B, nz - 1); c++)
        for (let b = j; b < Math.min(j + B, ny - 1); b++)
          for (let a = i; a < Math.min(i + B, nx - 1); a++) fn(a, b, c, a + b * sy + c * sz);
    }
  };
  cada((a, b, c, q) => {
    let m = 0;
    for (let e = 0; e < 8; e++) if (D[q + E[e]] < 0) m |= 1 << e;
    if (m === 0 || m === 255) return;
    let x = 0,
      y = 0,
      z = 0,
      n = 0;
    for (const [e, g] of AR) {
      if (((m >> e) & 1) === ((m >> g) & 1)) continue;
      const da = D[q + E[e]],
        t = da / (da - D[q + E[g]]);
      x += (e & 1) + ((g & 1) - (e & 1)) * t;
      y += ((e >> 1) & 1) + (((g >> 1) & 1) - ((e >> 1) & 1)) * t;
      z += (e >> 2) + ((g >> 2) - (e >> 2)) * t;
      n++;
    }
    const X = x0 + (a + x / n) * h,
      Y = y0 + (b + y / n) * h,
      Z = z0 + (c + z / n) * h;
    // el vértice se acaba de apoyar en la superficie de verdad
    const d = f(X, Y, Z),
      l = Math.max(0.5, grad(f, X, Y, Z, h * 0.3)),
      r = Math.max(-h * 0.6, Math.min(h * 0.6, d / l)),
      p = [X - G[0] * r, Y - G[1] * r, Z - G[2] * r];
    V[q] = P.length / 3;
    P.push(p[0], p[1], p[2]);
    Nn.push(G[0], G[1], G[2]);
    T.push(quita ? (quita(p[0], p[1], p[2]) ? 1 : 0) : 0);
  });
  const cara = (a, b, c, d, dentro) => {
    if (a < 0 || b < 0 || c < 0 || d < 0 || (T[a] && T[b] && T[c] && T[d])) return;
    if (dentro) I.push(a, b, c, a, c, d);
    else I.push(a, c, b, a, d, c);
  };
  cada((a, b, c, q) => {
    const m = D[q] < 0;
    if (b && c && m !== D[q + 1] < 0) cara(V[q - sy - sz], V[q - sz], V[q], V[q - sy], m);
    if (a && c && m !== D[q + sy] < 0) cara(V[q - 1 - sz], V[q - 1], V[q], V[q - sz], m);
    if (a && b && m !== D[q + sz] < 0) cara(V[q - 1 - sy], V[q - sy], V[q], V[q - 1], m);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setIndex(I);
  return g;
}
/** Cinta cosida a la superficie de f: pasa por los puntos dados, con el ancho w y el grosor g (número o función de 0 a 1). */
export function cinta(f, pts, w, g, { n = 24, hondo = 0.004 } = {}) {
  const cu = new THREE.CatmullRomCurve3(
      pts.map(p => new THREE.Vector3(...p)),
      false,
      'centripetal',
    ),
    Q = [],
    P = [],
    I = [],
    W = typeof w === 'function' ? w : () => w,
    Gr = typeof g === 'function' ? g : () => g,
    v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    cu.getPoint(i / n, v);
    Q.push(posa(f, v.x, v.y, v.z));
  }
  const S = [
    [-1, 0],
    [-1, 0.7],
    [-0.62, 1],
    [0.62, 1],
    [1, 0.7],
    [1, 0],
  ];
  for (let i = 0; i <= n; i++) {
    const p = Q[i],
      a = Q[Math.max(0, i - 1)],
      b = Q[Math.min(n, i + 1)],
      T = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
      N = new THREE.Vector3(p[3], p[4], p[5]),
      l = new THREE.Vector3().crossVectors(T, N).normalize(),
      m = W(i / n) / 2,
      e = Gr(i / n);
    for (const [u, k] of S) {
      // el borde también se apoya, para que no quede al aire en las curvas
      const s = Math.abs(u) === 1 || m > 0.03 ? posa(f, p[0] + l.x * m * u, p[1] + l.y * m * u, p[2] + l.z * m * u, 3) : null,
        [x, y, z, nx, ny, nz] = s || [p[0] + l.x * m * u, p[1] + l.y * m * u, p[2] + l.z * m * u, N.x, N.y, N.z],
        o = k ? e * k : -hondo;
      P.push(x + nx * o, y + ny * o, z + nz * o);
    }
    if (i < n)
      for (let j = 0; j < 5; j++) {
        const k = i * 6 + j;
        I.push(k, k + 6, k + 1, k + 1, k + 6, k + 7);
      }
  }
  for (const k of [0, n * 6]) for (let j = 1; j < 5; j++) I.push(...(k ? [k, k + j, k + j + 1] : [k, k + j + 1, k + j]));
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  q.setIndex(I);
  q.computeVertexNormals();
  return q;
}
