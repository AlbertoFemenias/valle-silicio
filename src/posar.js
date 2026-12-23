// Apoyar las cosas en el terreno, para que nada flote ni se hunda en una cuesta.
import * as THREE from 'three';
import { box, C } from './build3d.js';
import { canvasTex } from './kit3d.js';
import { ground } from './terrain.js';

/** Inclina algo ya colocado según la pendiente que tiene debajo. l: medio largo; a: medio ancho. */
export function inclina(g, l, a) {
  const { x, z } = g.position,
    r = g.rotation.y,
    s = Math.sin(r),
    c = Math.cos(r),
    h = (u, v) => ground(x + c * u + s * v, z - s * u + c * v),
    f = h(0, l),
    b = h(0, -l),
    d = h(a, 0),
    i = h(-a, 0);
  g.rotation.order = 'YXZ';
  g.rotation.x = -Math.atan((f - b) / (2 * l));
  g.rotation.z = Math.atan((d - i) / (2 * a));
  // la cuesta nunca es un plano: se baja hasta que la esquina más despegada quede cerca
  const m = (f + b + d + i) / 4,
    pu = (f - b) / (2 * l),
    pv = (d - i) / (2 * a);
  let aire = 0;
  for (const u of [-a, a]) for (const v of [-l, l]) aire = Math.max(aire, m + pv * u + pu * v - h(u, v));
  g.position.y = m - 0.02 - aire * 0.5;
  return g;
}
/** Zócalo de piedra bajo un edificio, hasta el punto más bajo de su huella. En coordenadas del propio edificio; y: altura a la que está. */
export function cimiento(w, d, x, z, yaw, y, cx = 0, cz = 0, m = C.stone) {
  let bajo = y;
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  for (let i = 0; i <= 6; i++)
    for (let j = 0; j <= 6; j++) {
      const u = cx + (i / 6 - 0.5) * w,
        v = cz + (j / 6 - 0.5) * d;
      bajo = Math.min(bajo, ground(x + c * u + s * v, z - s * u + c * v));
    }
  const h = y - bajo + 0.5;
  return box(w, h, d, m, cx, 0.06 - h, cz);
}

/** Ruido barato y repetible para deformar mallas. */
const rz = (x, y, z) =>
  Math.sin(x * 3.1 + 1.7 * Math.sin(z * 2.3)) * 0.5 + Math.sin(y * 4.3 + x * 2.1) * 0.3 + Math.sin(z * 5.2 - y * 1.9) * 0.2;
const pinta = (g, f) => {
  const P = g.attributes.position,
    c = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const v = f(P.getX(i), P.getY(i), P.getZ(i));
    c.set([v, v, v], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
};
/** Tronco con raíces que se abren y se meten en la tierra: en una cuesta no asoma el corte. Mide 1 de alto sobre el suelo. */
export function tronco() {
  const g = new THREE.LatheGeometry(
    [
      [0.3, -0.75],
      [0.31, -0.12],
      [0.225, 0.06],
      [0.165, 0.3],
      [0.14, 0.75],
      [0.115, 1.35],
      [0.05, 1.75],
    ].map(p => new THREE.Vector2(...p)),
    9,
  );
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i),
      a = Math.atan2(P.getZ(i), P.getX(i)),
      k = 1 + Math.max(0, 0.3 - y) * 0.75 * Math.cos(a * 3 + 0.6) + 0.05 * Math.sin(a * 2 + y * 4);
    P.setX(i, P.getX(i) * k);
    P.setZ(i, P.getZ(i) * k);
  }
  g.computeVertexNormals();
  return pinta(g, (x, y) => 0.62 + 0.38 * Math.min(1, Math.max(0, y + 0.1) * 2));
}
/** Falda de ramas de un pino: borde en picos que caen, hueca por debajo y con las puntas más claras. Radio 1, alto 1. */
export function falda(n = 11) {
  const pos = [],
    col = [],
    P = (a, r, y, c) => [Math.cos(a) * r, y, Math.sin(a) * r, c],
    tri = (...v) => v.forEach(([x, y, z, c]) => (pos.push(x, y, z), col.push(c, c, c)));
  for (let i = 0; i < n; i++) {
    const w = (Math.PI * 2) / n,
      a = i * w,
      b = a + w,
      m = a + w / 2,
      l = 1 + 0.13 * Math.sin(i * 2.4),
      top = P(m, 0, 1, 1.02),
      A = P(a, 0.42, 0.4, 0.84),
      B = P(b, 0.42, 0.4, 0.84),
      pico = P(m, l, -0.17 + 0.05 * Math.sin(i * 3.7), 1.3),
      va = P(a, 0.72, 0.1, 0.92),
      vb = P(b, 0.72, 0.1, 0.92),
      den = P(m, 0.1, 0.16, 0.42);
    tri(top, B, A);
    tri(A, B, pico);
    tri(A, pico, va);
    tri(B, vb, pico);
    tri(va, pico, den);
    tri(pico, vb, den);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
/** Masa de hojas: una bola abollada, oscura por debajo y clara por arriba. */
export function copa(det = 1, sem = 0) {
  const g = new THREE.IcosahedronGeometry(1, det),
    P = g.attributes.position,
    N = g.attributes.normal,
    v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    const k = 1 + 0.17 * rz(v.x * 1.6 + sem, v.y * 1.6, v.z * 1.6 - sem);
    P.setXYZ(i, v.x * k, v.y * k * (v.y < 0 ? 0.78 : 1), v.z * k);
    // normales de bola con algo del relieve: se ve blando, no a facetas
    N.setXYZ(i, v.x, v.y, v.z);
  }
  return pinta(g, (x, y, z) => 0.6 + 0.3 * (y + 0.8) + 0.16 * rz(x * 3, y * 3, z * 3));
}

/** Sombra de contacto: oscurece el terreno pintado donde se apoya algo. Se hace una vez, con todo ya colocado. */
export function contacto(W, suelos) {
  const K = new Map(),
    clave = (i, j) => i * 4096 + j,
    pon = (x, z, r, f) => {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++)
        for (let j = Math.floor(z - r); j <= Math.ceil(z + r); j++) {
          const v = f(Math.hypot(i - x, j - z), i, j);
          if (v > 0) K.set(clave(i + 400, j + 400), Math.min(0.55, (K.get(clave(i + 400, j + 400)) || 0) + v));
        }
    };
  for (const [x, z, s, k] of W.TREES) pon(x, z, 2.1 * s, d => 0.4 * Math.max(0, 1 - d / ((k ? 1.5 : 1.35) * s + 0.6)));
  for (const [x, z, r] of W.CIR)
    if (r >= 0.5 && r < 3) pon(x, z, r + 1.2, d => 0.42 * Math.max(0, 1 - Math.max(0, d - r * 0.7) / 1.3));
  for (const b of W.BOX) {
    if (b.R < 0.9) continue;
    pon(b.x, b.z, b.R + 1.6, (_, i, j) => {
      const dx = i - b.x,
        dz = j - b.z,
        u = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hw),
        v = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hd);
      return 0.42 * Math.max(0, 1 - Math.hypot(u, v) / 1.6);
    });
  }
  for (const o of suelos) {
    const P = o.geometry.attributes.position,
      c = o.geometry.attributes.color;
    for (let i = 0; i < P.count; i++) {
      const v = K.get(clave(Math.round(P.getX(i)) + 400, Math.round(P.getZ(i)) + 400));
      if (v) c.setXYZ(i, c.getX(i) * (1 - v), c.getY(i) * (1 - v * 0.82), c.getZ(i) * (1 - v * 0.9));
    }
    c.needsUpdate = true;
  }
}

/** Textura de hojas: pinceladas claras y oscuras sobre blanco, para que la copa no parezca de plástico. */
let tex;
export function hojas() {
  if (tex) return tex;
  const r = n => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  tex = canvasTex(256, 256, (x, w) => {
    x.fillStyle = '#dcdcdc';
    x.fillRect(0, 0, w, w);
    for (let i = 0; i < 620; i++) {
      const a = r(i) * w,
        b = r(i + 700) * w,
        t = r(i + 1400);
      x.fillStyle = t < 0.45 ? `rgba(120,130,120,${0.16 + t * 0.4})` : `rgba(255,255,240,${0.2 + (t - 0.45) * 0.7})`;
      // repetida en los bordes para que no se vea la costura
      for (const dx of [-w, 0, w])
        for (const dy of [-w, 0, w]) {
          x.beginPath();
          x.ellipse(a + dx, b + dy, 9 + r(i + 90) * 5, 4 + r(i + 50) * 2.5, r(i + 30) * 6.28, 0, 6.29);
          x.fill();
        }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}
