// Piezas del pueblo: texturas dibujadas, casas, tiendas, coches, personajes y vehículos.
import * as THREE from 'three';
import { poster, clockFace } from './drawn.js';
import { ground } from './terrain.js';
import { flor } from './flores.js';
import { mat, lbox as rbox, cyl, sphere, ltorus as torus, tube, group, canvasTex, glow, M } from './kit3d.js';
export { rbox, cyl, sphere, torus, tube, group, canvasTex, glow, M };
const V3 = THREE.Vector3,
  tau = Math.PI * 2,
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const cm = new Map(),
  col = (c, r = 0.85, m = 0) => {
    const k = c + r + m;
    if (!cm.has(k)) cm.set(k, mat(c, r, m));
    return cm.get(k);
  };
/** Marcas para world.js: lo que se pisa (un porche, un escalón) y lo que corta el paso (una jardinera, unas cajas). */
export const pisa = o => ((o.userData.pisa = true), o),
  corta = o => ((o.userData.corta = true), o);
/** Caja sencilla (12 triángulos) con las UV a escala real, para que las texturas no se estiren. */
export function box(w, h, d, m, x = 0, y = 0, z = 0, k = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (k) {
    const u = g.attributes.uv,
      dims = [
        [d, h],
        [d, h],
        [w, d],
        [w, d],
        [w, h],
        [w, h],
      ];
    for (let i = 0; i < 24; i++) {
      const [a, b] = dims[i >> 2];
      u.setXY(i, u.getX(i) * a * k, u.getY(i) * b * k);
    }
  }
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const rep = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping },
  TX = {};
export const tex = k =>
  (TX[k] ||= {
    brick: () =>
      canvasTex(
        256,
        256,
        x => {
          x.fillStyle = '#cfc4b8';
          x.fillRect(0, 0, 256, 256);
          for (let r = 0; r < 16; r++)
            for (let c = -1; c < 8; c++) {
              const l = 200 + Math.random() * 55;
              x.fillStyle = `rgb(${l},${l},${l})`;
              x.fillRect(c * 32 + (r % 2) * 16 + 1.5, r * 16 + 1.5, 29, 13);
            }
        },
        rep,
      ),
    wood: () =>
      canvasTex(
        256,
        256,
        x => {
          for (let r = 0; r < 12; r++) {
            const y = r * 21.33,
              l = 236 + Math.random() * 14;
            x.fillStyle = `rgb(${l},${l},${l})`;
            x.fillRect(0, y, 256, 21.4);
            x.fillStyle = 'rgba(30,25,20,.38)';
            x.fillRect(0, y + 18.6, 256, 2.8);
          }
        },
        rep,
      ),
    plaster: () =>
      canvasTex(
        128,
        128,
        x => {
          x.fillStyle = '#f4f4f4';
          x.fillRect(0, 0, 128, 128);
          for (let i = 0; i < 900; i++) {
            x.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
            x.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
          }
        },
        rep,
      ),
    stone: () =>
      canvasTex(
        256,
        256,
        x => {
          x.fillStyle = '#b8b8b8';
          x.fillRect(0, 0, 256, 256);
          for (let r = 0; r < 6; r++)
            for (let c = -1; c < 4; c++) {
              const l = 218 + Math.random() * 30;
              x.fillStyle = `rgb(${l},${l},${l})`;
              x.fillRect(c * 85 + (r % 2) * 42 + 2, r * 42.6 + 2, 81, 38.6);
            }
        },
        rep,
      ),
    metal: () =>
      canvasTex(
        128,
        128,
        x => {
          for (let i = 0; i < 16; i++) {
            x.fillStyle = i % 2 ? '#ffffff' : '#c6cbd0';
            x.fillRect(i * 8, 0, 8, 128);
          }
        },
        rep,
      ),
    shingle: () =>
      canvasTex(
        256,
        256,
        x => {
          x.fillStyle = '#8e8e8e';
          x.fillRect(0, 0, 256, 256);
          for (let r = 0; r < 12; r++)
            for (let c = -1; c < 12; c++) {
              const l = 190 + Math.random() * 65;
              x.fillStyle = `rgb(${l},${l},${l})`;
              x.fillRect(c * 22 + (r % 2) * 11 + 1, r * 21.3, 20, 19);
            }
        },
        rep,
      ),
  }[k]());
export const tm = new Map(),
  tmat = (k, c) => {
    const i = k + c;
    if (!tm.has(i))
      tm.set(
        i,
        new THREE.MeshStandardMaterial({
          map: tex(k),
          color: c,
          roughness: k === 'metal' ? 0.5 : 0.88,
          metalness: k === 'metal' ? 0.35 : 0,
        }),
      );
    return tm.get(i);
  };
export const C = {
  trim: col('#efe8da', 0.7),
  dark: col('#262b34', 0.7),
  stone: col('#9a9c9e', 0.95),
  side: col('#a8a59c', 0.95),
  curb: col('#c4c0b4', 0.9),
  road: col('#3b3f47', 0.95),
  line: col('#e6d27a', 0.8),
  white: col('#eeeae0', 0.8),
  grass: col('#5f7f45', 0.98),
  grass2: col('#6d9150', 0.98),
  trunk: col('#5e4230', 0.9),
  leaf: col('#4f7f43', 0.9),
  leaf2: col('#6a9449', 0.9),
  pine: col('#34614a', 0.9),
  metal: col('#8f98a3', 0.4, 0.7),
  wood: col('#8a5c3a', 0.85),
  autumn: col('#c9803a', 0.9),
};

export function sign(text, w, h, color, big) {
  const W = 1024,
    H = Math.round((W * h) / w),
    t = canvasTex(W, H, x => {
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      let f = H * 0.7;
      x.font = `700 ${f}px "Barlow Condensed"`;
      const tw = x.measureText(text).width;
      if (tw > W * 0.92) {
        f *= (W * 0.92) / tw;
        x.font = `700 ${f}px "Barlow Condensed"`;
      }
      if (big) {
        x.strokeStyle = color;
        x.lineWidth = f * 0.055;
        x.lineJoin = 'round';
        x.strokeText(text, W / 2, H / 2 + f * 0.04);
      } else {
        x.fillStyle = color;
        x.fillText(text, W / 2, H / 2 + f * 0.04);
      }
    });
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }),
  );
  o.userData.live = true;
  return o;
}
export function windowBox(W, w, h, x, y, z, bars = 1, seg) {
  // el cristal asoma por delante del marco y por detrás no llega a su plano: dos caras en el mismo sitio parpadean
  const pane = box(w, h, 0.09, W, 0, 0, 0.025);
  if (seg) {
    const u = pane.geometry.attributes.uv;
    for (let i = 16; i < 20; i++) u.setX(i, seg[0] + u.getX(i) * (seg[1] - seg[0]));
  }
  const g = group(box(w + 0.18, h + 0.18, 0.1, C.trim, 0, -0.09, 0), pane, box(w + 0.3, 0.09, 0.24, C.trim, 0, -0.16, 0.06));
  for (let i = 1; i <= bars; i++) g.add(box(0.06, h, 0.15, C.trim, -w / 2 + (w * i) / (bars + 1), 0, 0.01));
  if (h < 1.9) g.add(box(w, 0.06, 0.15, C.trim, 0, h * 0.55, 0.01));
  g.position.set(x, y, z);
  return g;
}
/** Pantalla del surtidor. El precio, cómo no, en potencias de dos. */
let CONT;
const contador = () =>
  (CONT ||= new THREE.MeshStandardMaterial({
    roughness: 0.35,
    map: canvasTex(232, 144, x => {
      x.fillStyle = '#18222b';
      x.fillRect(0, 0, 232, 144);
      x.fillStyle = '#c9d8b4';
      x.fillRect(14, 12, 204, 52);
      x.fillRect(14, 76, 204, 52);
      x.fillStyle = '#1c2a1c';
      x.textAlign = 'right';
      x.font = '700 46px "Barlow Condensed"';
      x.fillText('32,00 L', 208, 54);
      x.fillText('1,024 €/L', 208, 118);
    }),
  }));
/** Bandera al viento, 1:2:1, colgada del mástil que está en x. */
const bandera = (x, y, z) =>
  group(
    [
      ['#c7362c', 0, 0.25],
      ['#efb62c', 0.25, 0.5],
      ['#c7362c', 0.75, 0.25],
    ].map(([c, b, a]) => {
      const o = new THREE.PlaneGeometry(1.5, a, 14, 1),
        P = o.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const u = 0.5 - P.getX(i) / 1.5;
        P.setZ(i, Math.sin(u * 7) * 0.09 * u);
        P.setY(i, P.getY(i) - u * u * 0.12);
      }
      o.computeVertexNormals();
      const m = col(c, 0.8).clone();
      m.side = THREE.DoubleSide;
      const q = new THREE.Mesh(o, m);
      q.position.set(x - 0.75, y + b + a / 2, z);
      q.castShadow = true;
      return q;
    }),
  );
/** Dos brillos en diagonal: lo que hace que un cristal oscuro parezca cristal y no un agujero. */
const reflejo = (w, h, x, y, z) => {
  const P = [];
  for (const [a, b] of [
    [0.12, 0.34],
    [0.42, 0.5],
  ]) {
    const q = (u, v) => [x + (u - 0.5) * w, y + v * h, z];
    const A = q(a, 0.04),
      B = q(b, 0.04),
      D = q(a + 0.42, 0.96),
      E = q(b + 0.42, 0.96);
    P.push(...A, ...B, ...E, ...A, ...E, ...D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  g.computeVertexNormals();
  return new THREE.Mesh(g, col('#6f8ba3', 0.2));
};
export const door = (c, x, z, h = 2.0, w = 1.05) =>
  group(
    box(w + 0.24, h + 0.12, 0.12, C.trim, x, 0, z),
    box(w, h, 0.16, col(c, 0.6), x, 0, z),
    // junquillo, cristal con su reflejo y cuarterón de abajo
    box(w * 0.7, h * 0.46, 0.175, C.trim, x, h * 0.46, z),
    box(w * 0.6, h * 0.41, 0.185, col('#31465a', 0.12, 0.25), x, h * 0.485, z),
    reflejo(w * 0.6, h * 0.41, x, h * 0.485, z + 0.106),
    box(w * 0.62, h * 0.24, 0.18, col(c, 0.75), x, h * 0.13, z),
    sphere(0.05, M.brass, x + w * 0.36, h * 0.45, z + 0.12, 8),
    pisa(box(w + 0.7, 0.1, 0.8, C.stone, x, 0, z + 0.4)),
  );
/** Toldo a rayas. */
export function awning(w, c, y, z, dep = 1.3) {
  const g = group(),
    n = Math.round(w / 0.55);
  for (let i = 0; i < n; i++) {
    const s = box(w / n, 0.06, dep, i % 2 ? C.white : col(c, 0.8), -w / 2 + ((i + 0.5) * w) / n, 0, 0);
    s.position.y = 0;
    g.add(s);
    const v = box(w / n, 0.24, 0.04, i % 2 ? C.white : col(c, 0.8), -w / 2 + ((i + 0.5) * w) / n, -0.24, dep / 2);
    g.add(v);
  }
  g.position.set(0, y, z + (dep / 2) * 0.92);
  g.rotation.x = 0.42;
  return g;
}
export function gable(w, d, h, m, y, wall, over = 0.45) {
  const s = Math.hypot(d / 2 + over, (h * (d / 2 + over)) / (d / 2)),
    a = Math.atan2(h, d / 2),
    g = group();
  for (const k of [1, -1]) {
    const p = box(w + over * 2, 0.14, s, m, 0, 0, 0, 0.35);
    p.position.set(0, y + h - (Math.sin(a) * s) / 2 + 0.05, (k * Math.cos(a) * s) / 2);
    p.rotation.x = k * a;
    g.add(p);
  }
  const sh = new THREE.Shape();
  sh.moveTo(-d / 2, 0);
  sh.lineTo(d / 2, 0);
  sh.lineTo(0, h);
  const t = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }), wall);
  t.rotation.y = Math.PI / 2;
  t.position.set(-w / 2, y, 0);
  t.castShadow = true;
  g.add(t);
  return g;
}
export const planter = (x, z) =>
  group(
    corta(box(1, 0.38, 0.45, C.wood, x, 0, z)),
    box(0.9, 0.02, 0.36, col('#5b4030', 1), x, 0.375, z),
    [-0.32, -0.02, 0.3].map((i, k) => {
      const o = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), k % 2 ? C.leaf2 : C.leaf);
      o.scale.set(1.05, 0.8, 0.9);
      o.position.set(x + i, 0.44, z - 0.03);
      o.castShadow = true;
      return o;
    }),
    // las flores nacen de la mata, no encima de ella
    [-0.4, -0.27, -0.12, 0.03, 0.16, 0.29, 0.41].map((i, k) =>
      flor(
        [1, 0, 2][(k + Math.round(Math.abs(x) * 3)) % 3],
        x + i,
        0.41,
        z + (k % 2 ? 0.09 : -0.02),
        0.85 + (k % 3) * 0.13,
        k * 1.7 + x,
      ),
    ),
  );
export const bench = (x, z, r = 0) => {
  const g = group(
    box(1.7, 0.07, 0.5, C.wood, 0, 0.42, 0),
    box(1.7, 0.4, 0.07, C.wood, 0, 0.55, -0.24),
    box(0.08, 0.42, 0.45, C.dark, -0.7, 0, 0),
    box(0.08, 0.42, 0.45, C.dark, 0.7, 0, 0),
  );
  g.position.set(x, 0, z);
  g.rotation.y = r;
  return g;
};

/** Un edificio completo. W es el material de sus ventanas, que se enciende. */
/** Lo que tiene cualquier edificio por los lados y por detrás: ventanas, puerta de servicio, contador de la luz, bajantes. */
function around(b, W2, g) {
  const { w, d, h } = b,
    hs = b.kind === 'house',
    turn = (o, x, z, r) => {
      const q = group(o);
      q.position.set(x, 0, z);
      q.rotation.y = r;
      g.add(q);
    },
    y = b.kind === 'cinema' ? 2.4 : 1.05;
  for (const k of [-1, 1]) {
    for (const z of d > 7.4 ? [-d * 0.3, -d * 0.7] : [-d * 0.5])
      turn(windowBox(W2, 1.05, 1.25, 0, y, 0), k * (w / 2 + 0.02), z, (k * Math.PI) / 2);
    if (b.two)
      for (const z of [-d * 0.3, -d * 0.7])
        turn(
          windowBox(W2, 0.95, 1.15, 0, hs ? h + 0.75 : h - 1.85, 0),
          k * (hs ? w * 0.47 + 0.02 : w / 2 + 0.02),
          hs ? z * 0.94 - 0.2 : z,
          (k * Math.PI) / 2,
        );
    g.add(cyl(0.05, 0.05, h, C.metal, k * (w / 2 + 0.07), 0, -d + 0.15, 8));
  }
  turn(door(hs ? '#5f7f62' : '#5d6672', 0, 0.02, 2, 0.95), -w * 0.22, -d, Math.PI);
  turn(windowBox(W2, 1.3, 1.15, 0, 1.05, 0.02), w * 0.24, -d, Math.PI);
  turn(box(0.1, 0.16, 0.2, C.dark, 0, 2.3, 0.1), -w * 0.22, -d, Math.PI);
  // contador de la luz con su tubo
  const m = group(
    rbox(0.44, 0.58, 0.14, col('#c9ced4', 0.5), 0, 1.15, 0.08, 0.04),
    cyl(0.13, 0.13, 0.05, C.white, 0, 1.52, 0.16, 16, 'z'),
    box(0.2, 0.05, 0.02, C.dark, 0, 1.28, 0.155),
    box(0.05, 0.05, 0.02, col('#c7362c'), 0.13, 1.28, 0.155),
    cyl(0.032, 0.032, h - 1.75, C.metal, 0, 1.73, 0.06, 8),
    cyl(0.032, 0.032, 1.2, C.metal, 0, 0, 0.06, 8),
  );
  turn(m, w / 2 + 0.02, -d * (d > 7.4 ? 0.5 : 0.22), Math.PI / 2);
  if (!hs && b.kind !== 'station') {
    const x = -w * 0.22,
      z = -d * 0.62;
    g.add(
      rbox(1.5, 0.75, 1, col('#aeb6bd', 0.6), x, h + 0.25, z, 0.06),
      torus(0.32, 0.03, C.dark, x, h + 1.01, z),
      torus(0.18, 0.025, C.dark, x, h + 1.01, z),
      cyl(0.3, 0.3, 0.02, C.dark, x, h + 0.99, z, 18),
      cyl(0.12, 0.12, 0.7, C.metal, w * 0.3, h + 0.25, z, 10),
      cyl(0.2, 0.2, 0.1, C.metal, w * 0.3, h + 0.95, z, 10),
    );
  }
}
export function building(b, W, W2 = W) {
  const g = group();
  around(b, W2, g);
  const { w, d, h } = b,
    wall = tmat(b.wall, b.color),
    k = b.wall === 'metal' ? 0.6 : 0.45,
    F = 0.02;
  const add = (...a) => g.add(...a.flat(9));
  add(box(w, h, d, wall, 0, 0, -d / 2, k));
  const S = (t, sw, sh, y, z = 0.2, big) => {
    const s = sign(t, sw, sh, b.sc, big);
    s.position.set(0, y, z);
    g.add(s);
    (g.signs ||= []).push(s);
  };
  if (b.kind === 'house') {
    add(box(w + 0.1, 1.8, d + 0.1, C.stone, 0, -1.78, -d / 2), box(w - 0.08, 1.6, 1.96, C.stone, 0, -1.6, 0.98));
    if (b.two) add(box(w, 2.6, d, wall, 0, h, -d / 2, k), box(w + 0.08, 0.2, d + 0.08, C.trim, 0, h - 0.1, -d / 2));
    const top = b.two ? h + 2.6 : h;
    for (const x of [-1, 1])
      for (const z of [0, -d]) add(box(0.2, top, 0.2, C.trim, x * (w / 2 - 0.06), 0, z + (z ? 0.06 : -0.06)));
    add(gable(w, d, 2.2, tmat('shingle', b.roof), top, wall));
    g.children.at(-1).position.z = -d / 2;
    add(box(0.8, 2, 0.8, tmat('brick', '#9a5b48'), w * 0.28, top + 0.6, -d / 2 - 1, 0.5));
    add(pisa(box(w, 0.28, 2, C.wood, 0, 0, 1)), box(w + 0.3, 0.14, 2.3, tmat('shingle', b.roof), 0, 2.75, 1.05));
    for (const x of [-w / 2 + 0.2, -w / 6, w / 6, w / 2 - 0.2]) add(box(0.16, 2.5, 0.16, C.trim, x, 0.28, 1.85));
    add(
      box(w * 0.34, 0.07, 0.07, C.trim, -w / 3 + 0.05, 1.05, 1.85),
      box(w * 0.34, 0.07, 0.07, C.trim, w / 3 - 0.05, 1.05, 1.85),
      pisa(box(1.6, 0.14, 0.6, C.stone, 0, 0, 2.25)),
    );
    const dr = door(b.messy ? '#7a4a30' : '#a83c32', 0, F);
    dr.position.y = 0.28;
    add(dr, windowBox(W, 1.3, 1.3, -w * 0.31, 0.95, F), windowBox(W, 1.3, 1.3, w * 0.31, 0.95, F));
    if (b.two) for (const x of [-w * 0.27, 0, w * 0.27]) add(windowBox(W, 1, 1.2, x, h + 0.7, F));
    if (b.messy) {
      const l = group(
        box(0.08, 5.4, 0.08, C.wood, -0.28, 0, 0),
        box(0.08, 5.4, 0.08, C.wood, 0.28, 0, 0),
        [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(0.56, 0.06, 0.06, C.wood, 0, 0.5 + i * 0.62, 0)),
      );
      l.position.set(-w / 2 - 0.6, 0, -1);
      l.rotation.set(-0.12, Math.PI / 2, 0.0);
      add(
        l,
        tube(
          [
            [w / 2, 3, 0.1],
            [w / 2 + 1, 1, 0.8],
            [w / 2 + 0.3, 0.1, 2],
            [w / 2 - 1.5, 0.06, 2.8],
          ],
          0.04,
          col('#e2712a'),
          26,
        ),
        corta(box(1.2, 0.7, 0.8, C.wood, w / 2 + 1.2, 0, 1)),
      );
    }
    // la valla, el buzón y la entrada siguen la cuesta
    const gy = (lx, lz) =>
      ground(b.x + lx * Math.cos(b.yaw) + lz * Math.sin(b.yaw), b.z - lx * Math.sin(b.yaw) + lz * Math.cos(b.yaw)) - b.y;
    for (let x = -w / 2 - 1.2; x <= w / 2 + 1.2; x += 0.42)
      if (Math.abs(x) > 0.9) add(box(0.12, 1.05, 0.05, C.white, x, gy(x, 4.2) - 0.28, 4.2));
    for (const s of [-1, 1])
      for (const h of [0.2, 0.52])
        add(
          tube(
            [0, 0.25, 0.5, 0.75, 1].map(t => {
              const x = s * (0.86 + t * (w / 2 + 0.36));
              return [x, gy(x, 4.2) + h, 4.16];
            }),
            0.028,
            C.white,
            8,
          ),
        );
    {
      const P = [],
        n = 9,
        q = (s, i) => {
          const z = 2.3 + (i / n) * 2.9;
          return [s * 0.62, Math.max(gy(s * 0.62, z), gy(0, z)) + 0.045, z];
        };
      for (let i = 0; i < n; i++) {
        const [a, c, d, e] = [q(-1, i), q(1, i), q(-1, i + 1), q(1, i + 1)],
          baja = v => [v[0], v[1] - 0.4, v[2]];
        P.push(a, d, c, c, d, e, a, baja(a), d, d, baja(a), baja(d), c, e, baja(c), e, baja(e), baja(c));
      }
      P.push(
        q(-1, n),
        [-0.62, q(-1, n)[1] - 0.4, 5.2],
        q(1, n),
        q(1, n),
        [-0.62, q(-1, n)[1] - 0.4, 5.2],
        [0.62, q(1, n)[1] - 0.4, 5.2],
      );
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3));
      G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length * 2), 2));
      G.computeVertexNormals();
      const o = new THREE.Mesh(G, C.side);
      o.receiveShadow = true;
      add(o);
    }
    const by = gy(1.2, 4.5);
    add(cyl(0.05, 0.05, 1.4, C.wood, 1.2, by - 0.4, 4.5, 6), rbox(0.24, 0.24, 0.44, col('#3b5f8f'), 1.2, by + 1, 4.5, 0.06));
    return g;
  }
  // locales: escaparates, puerta, cornisa y rótulo
  const flat = !['cinema', 'gas', 'diner', 'school', 'garage', 'station'].includes(b.kind),
    dx = b.kind === 'garage' ? w * 0.36 : flat ? (b.two ? w * 0.3 : w * 0.28) : 0;
  if (!['gas', 'station', 'diner'].includes(b.kind)) add(box(w + 0.3, 0.25, d + 0.3, C.trim, 0, h, -d / 2));
  add(box(w + 0.1, 1.6, d + 0.1, C.stone, 0, -1.58, -d / 2));
  add(box(w + 0.02, 0.5, 0.14, C.stone, 0, 0, F));
  if (flat && b.kind !== 'bank') {
    const ww = w * 0.5;
    add(windowBox(W, ww, 1.75, -w * 0.18, 0.62, F, 2), door(b.awn || '#2f3a55', dx, F));
    if (b.awn) {
      const a = awning(w * 0.94, b.awn, 2.95, 0.05);
      add(a);
    }
    add(
      box(w, 1.25, 0.3, wall, 0, h + 0.2, -0.13, k),
      box(w + 0.3, 0.16, 0.5, C.trim, 0, h + 1.42, -0.13),
      box(w * 0.88, 0.95, 0.1, C.dark, 0, h - 0.95 + (b.two ? -2.2 : 0), 0.03),
    );
    S(b.sign, w * 0.84, 0.85, h - 0.48 + (b.two ? -2.2 : 0), 0.12, b.neon);
    if (b.two) for (let i = 0; i < 4; i++) add(windowBox(W2, 1.05, 1.35, -w * 0.36 + i * w * 0.24, h - 1.85, F));
    add(planter(-w * 0.18 + 1.2, 1), planter(-w * 0.18 - 1.2, 1));
  }
  if (b.kind === 'radio') {
    const T = group();
    for (let i = 0; i < 9; i++) {
      const y = i * 1.5,
        r = 1.1 * (1 - i / 10);
      for (let q = 0; q < 3; q++) {
        const a = (q * tau) / 3,
          a2 = ((q + 1) * tau) / 3,
          r2 = 1.1 * (1 - (i + 1) / 10);
        T.add(
          tube(
            [
              [Math.cos(a) * r, y, Math.sin(a) * r],
              [Math.cos(a) * r2, y + 1.5, Math.sin(a) * r2],
            ],
            0.05,
            i % 2 ? C.white : col('#c7362c'),
            1,
          ),
          tube(
            [
              [Math.cos(a) * r, y, Math.sin(a) * r],
              [Math.cos(a2) * r2, y + 1.5, Math.sin(a2) * r2],
            ],
            0.025,
            C.metal,
            1,
          ),
        );
      }
    }
    T.position.set(-w / 2 - 2.6, 0, -d / 2);
    add(T, box(3, 0.3, 3, C.stone, -w / 2 - 2.6, -0.1, -d / 2));
    const ds = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 8, 0, 7, 0, 1.1), col('#e9e6df', 0.6));
    ds.material.side = THREE.DoubleSide;
    ds.position.set(w * 0.3, h + 1.9, -2.5);
    ds.rotation.set(2.3, 0, 0.4);
    ds.castShadow = true;
    add(ds, cyl(0.06, 0.06, 1.2, C.metal, w * 0.3, h + 0.2, -2.6, 6));
  }
  if (b.kind === 'bank') {
    for (const x of [-3, -1.2, 1.2, 3]) add(cyl(0.3, 0.34, 3.9, C.white, x, 0.3, 0.9, 14));
    add(pisa(box(w, 0.3, 1.9, C.stone, 0, 0, 0.8)), box(w, 0.7, 1.7, C.trim, 0, 4.2, 0.8), door('#5a3a28', 0, F, 2.6, 1.4));
    add(windowBox(W, 1, 1.8, -2.1, 1.1, F), windowBox(W, 1, 1.8, 2.1, 1.1, F));
    S(b.sign, 3, 0.55, 4.55, 1.68);
  }
  if (b.kind === 'cinema') {
    add(
      box(w + 0.3, 0.6, 0.62, C.trim, 0, h + 0.2, 0),
      box(5, 2.2, 0.46, wall, 0, h + 0.4, 0, k),
      box(w * 0.8, 1.25, 2.4, C.dark, 0, 3, 1.2),
      box(w * 0.8 + 0.1, 0.12, 2.5, col('#d9a441', 0.4, 0.6), 0, 2.95, 1.2),
      box(w * 0.8 + 0.1, 0.12, 2.5, col('#d9a441', 0.4, 0.6), 0, 4.2, 1.2),
      box(w * 0.74, 0.95, 0.06, C.white, 0, 3.15, 2.42),
      box(w * 0.55, 2.2, 0.12, W, 0, 0.3, F),
    );
    for (const x of [-1.5, 0, 1.5]) add(box(0.1, 2.4, 0.2, C.trim, x, 0.2, F));
    const now = sign('HOY: SESIÓN DE NOCHE', w * 0.7, 0.6, '#1c222c');
    now.position.set(0, 3.62, 2.47);
    add(now);
    S(b.sign, w * 0.78, 1.7, h - 1.15, 0.12, true);
    add(
      box(1.4, 1.6, 0.1, C.dark, -w * 0.4, 0.6, 0.06),
      box(1.4, 1.6, 0.1, C.dark, w * 0.4, 0.6, 0.06),
      box(1.2, 1.4, 0.12, poster(0), -w * 0.4, 0.7, 0.07),
      box(1.2, 1.4, 0.12, poster(1), w * 0.4, 0.7, 0.07),
    );
    g.bulbs = [];
    for (let i = 0; i < 26; i++) {
      const e = sphere(0.085, null, -w * 0.4 + (i * w * 0.8) / 25, 3.02 + (i % 2) * 1.24, 2.48, 6);
      g.bulbs.push(e);
    }
  }
  if (b.kind === 'diner') {
    add(
      rbox(w + 0.4, 0.5, d + 0.4, col('#c7362c', 0.35), 0, h - 0.1, -d / 2, 0.2),
      windowBox(W, w * 0.36, 1.5, -w * 0.28, 1, F, 4),
      windowBox(W, w * 0.36, 1.5, w * 0.28, 1, F, 4),
      door('#c7362c', 0, F),
      box(w + 0.05, 0.16, 0.08, col('#c7362c', 0.35), 0, 0.72, 0.05),
      box(w * 0.6, 1.4, 0.2, C.dark, 0, h + 0.4, -0.3),
    );
    S(b.sign, w * 0.58, 1.15, h + 1.1, -0.17, true);
  }
  if (b.kind === 'school') {
    add(gable(5, 2.4, 1.7, tmat('shingle', '#4a4f5c'), h, wall));
    g.children.at(-1).rotation.y = Math.PI / 2;
    g.children.at(-1).position.z = -1.6;
    add(
      box(1.8, 1.1, 1.8, C.white, 0, h + 1, -3),
      // campanario abierto: cuatro pilares, barandilla y la campana colgada de su yugo
      box(2, 0.12, 2, C.trim, 0, h + 2.08, -3),
      [-1, 1].map(i => [-1, 1].map(j => box(0.22, 1.35, 0.22, C.white, i * 0.78, h + 2.2, -3 + j * 0.78))),
      box(1.8, 0.14, 1.8, C.white, 0, h + 3.5, -3),
      box(1.5, 0.1, 0.12, C.wood, 0, h + 3.28, -3),
      cyl(0.13, 0.2, 0.2, M.brass, 0, h + 3.04, -3, 16),
      cyl(0.2, 0.36, 0.36, M.brass, 0, h + 2.68, -3, 18),
      cyl(0.39, 0.39, 0.06, M.brass, 0, h + 2.64, -3, 18),
      sphere(0.08, C.dark, 0, h + 2.6, -3, 10),
      cyl(0, 1.5, 1.6, tmat('shingle', '#4a4f5c'), 0, h + 3.6, -3, 4),
    );
    g.children.at(-1).rotation.y = Math.PI / 4;
    [-5.6, -3.4, 3.4, 5.6].forEach((x, i) => add(windowBox(W, 1.5, 1.9, x, 1.1, F, 1, [i / 4, (i + 1) / 4])));
    add(
      door('#2f5f8f', 0, F, 2.3, 1.7),
      cyl(0.06, 0.06, 6, C.metal, 6.9, 0, 1.2, 8),
      sphere(0.1, M.brass, 6.9, 6.05, 1.2, 10),
      bandera(6.86, 4.9, 1.2),
    );
    S(b.sign, 4, 0.75, 3.3, 0.12);
  }
  if (b.kind === 'garage') {
    for (const x of [-w * 0.27, w * 0.04]) {
      const pano = box(2.6, 2.6, 0.24, x < 0 ? W : col('#b9bfc6', 0.6), x, 0, F);
      // por la puerta abierta se ve el taller: del dibujo solo entra el trozo de la izquierda
      if (x < 0) {
        const u = pano.geometry.attributes.uv;
        for (let i = 16; i < 20; i++) u.setX(i, u.getX(i) * 0.36);
      }
      add(box(2.9, 2.8, 0.12, C.trim, x, 0, F), pano);
      if (x > 0) for (let i = 1; i < 6; i++) add(box(2.6, 0.05, 0.28, C.dark, x, i * 0.43, F));
    }
    add(door('#c9702e', dx, F), box(w * 0.7, 0.95, 0.12, C.dark, 0, h - 1.05, 0.04));
    S(b.sign, w * 0.6, 0.85, h - 0.58, 0.14);
    add(
      [0, 1, 2].map(i => torus(0.42, 0.17, C.dark, w / 2 + 0.9, 0.18 + i * 0.32, 0.6)),
      cyl(0.36, 0.36, 1, col('#33588f'), w / 2 + 2, 0, 0.4, 14),
    );
  }
  if (b.kind === 'gas') {
    add(
      box(w + 0.4, 0.25, d + 0.4, col('#c9702e'), 0, h, -d / 2),
      windowBox(W, 3.2, 1.6, -1.7, 0.8, F, 2),
      door('#c9702e', 2.2, F),
      box(11, 0.5, 6.4, C.white, 0, 4.5, 4.6),
      box(11.1, 0.22, 6.5, col('#c9702e'), 0, 4.62, 4.6),
    );
    for (const x of [-4, 4]) add(cyl(0.16, 0.16, 4.5, C.white, x, 0, 4.6, 10));
    for (const x of [-2, 2]) {
      add(
        pisa(box(1.6, 0.16, 2.2, C.stone, x, 0, 4.6)),
        rbox(0.85, 1.7, 0.6, col('#c7362c', 0.4), x, 0.16, 4.6, 0.12),
        box(0.87, 0.14, 0.62, C.white, x, 0.86, 4.6),
        box(0.66, 0.44, 0.64, C.white, x, 1.18, 4.6),
        box(0.58, 0.36, 0.66, contador(), x, 1.22, 4.6),
        cyl(0.16, 0.2, 0.12, C.metal, x, 1.84, 4.6, 14),
        sphere(0.3, C.white, x, 2.18, 4.6, 16),
        // boquerel colgado en el costado y su manguera, que llega al suelo y vuelve
        box(0.06, 0.34, 0.2, C.dark, x + 0.45, 1.05, 4.6),
        box(0.07, 0.1, 0.24, C.metal, x + 0.5, 1.22, 4.66),
        box(0.05, 0.2, 0.07, C.dark, x + 0.5, 1.04, 4.56),
        tube(
          [
            [x + 0.5, 1.06, 4.56],
            [x + 0.56, 0.6, 4.6],
            [x + 0.6, 0.28, 4.75],
            [x + 0.56, 0.3, 4.95],
            [x + 0.48, 0.7, 4.86],
            [x + 0.42, 1.5, 4.72],
          ],
          0.028,
          C.dark,
          22,
        ),
      );
    }
    S(b.sign, 5, 0.42, 4.77, 7.87);
    g.lampBox = [0, 4.45, 4.6];
  }
  if (b.kind === 'station') {
    add(gable(w + 1.2, d + 1, 2, tmat('shingle', '#8a4335'), h, wall, 0.7));
    g.children.at(-1).position.z = -d / 2;
    add(
      box(w + 0.6, 0.14, 2.2, tmat('shingle', '#8a4335'), 0, 2.9, 1),
      door('#2f5f8f', 0, F, 2.1, 1.3),
      windowBox(W, 1.6, 1.4, -3, 0.9, F),
      windowBox(W, 1.6, 1.4, 3, 0.9, F),
      box(2.4, 0.66, 0.1, C.dark, 0, 2.3, 2.075),
    );
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) add(box(0.14, 2.9, 0.14, C.trim, x, 0, 1.9));
    S(b.sign, 2.3, 0.5, 2.63, 2.14);
    const T = (o, x, y, z, r = 0) => {
        o.position.set(x, y, z);
        o.rotation.y = r;
        add(o);
      },
      cf = clockFace(),
      D = () => new THREE.Mesh(new THREE.CircleGeometry(0.42, 26), cf);
    T(D(), 4.4, 2.3, 0.14);
    add(cyl(0.45, 0.45, 0.1, C.dark, 4.4, 2.3, 0.06, 26, 'z'));
    const bk = sign('ESTACIÓN', 3.2, 0.62, '#fff1c9');
    add(box(3.6, 0.8, 0.1, C.dark, 0.6, 2.35, -d - 0.06));
    T(bk, 0.6, 2.76, -d - 0.13, Math.PI);
    add(cyl(0.45, 0.45, 0.1, C.dark, 3.6, 2.45, -d - 0.06, 26, 'z'));
    T(D(), 3.6, 2.45, -d - 0.13, Math.PI);
  }
  if (b.id === 'amparo')
    // cajas de cartón y un monitor de tubo que espera turno
    add(
      corta(rbox(0.8, 0.62, 0.62, mat('#b98a56', 0.95), w / 2 - 0.75, 0, 0.85, 0.03)),
      rbox(0.6, 0.45, 0.5, mat('#c79a64', 0.95), w / 2 - 0.7, 0.62, 0.85, 0.03),
      corta(rbox(0.74, 0.62, 0.5, mat('#d9d0ba', 0.8), -w / 2 + 0.75, 0, 1, 0.06)),
      rbox(0.46, 0.4, 0.4, mat('#cfc5ac', 0.8), -w / 2 + 0.75, 0.1, 0.62, 0.06),
      rbox(0.58, 0.44, 0.02, C.dark, -w / 2 + 0.75, 0.1, 1.25, 0.05),
    );
  if (b.id === 'barberia') {
    // el poste de barbero, con sus rayas en espiral
    const x = (dx + 0.65 + w / 2) / 2,
      m = new THREE.MeshStandardMaterial({
        roughness: 0.3,
        map: canvasTex(128, 256, c => {
          c.fillStyle = '#f6f1e6';
          c.fillRect(0, 0, 128, 256);
          for (let i = -2; i < 6; i++)
            for (const [q, o] of [
              ['#c7362c', 0],
              ['#2f5fa8', 32],
            ]) {
              const y = i * 64 + o;
              c.fillStyle = q;
              c.beginPath();
              c.moveTo(0, y);
              c.lineTo(128, y + 64);
              c.lineTo(128, y + 80);
              c.lineTo(0, y + 16);
              c.fill();
            }
        }),
      });
    add(
      cyl(0.11, 0.11, 0.8, m, x, 1.35, 0.3, 20),
      cyl(0.14, 0.14, 0.07, C.metal, x, 1.28, 0.3, 18),
      cyl(0.14, 0.14, 0.07, C.metal, x, 2.15, 0.3, 18),
      sphere(0.12, C.metal, x, 2.26, 0.3, 14),
      sphere(0.09, C.metal, x, 1.26, 0.3, 12),
      box(0.08, 0.05, 0.3, C.metal, x, 1.29, 0.14),
      box(0.08, 0.05, 0.3, C.metal, x, 2.16, 0.14),
    );
  }
  if (b.name === 'Correos') {
    // buzón amarillo de los de toda la vida
    const x = w / 2 - 0.55,
      am = col('#f2bd1d', 0.45),
      s = sign('CORREOS', 0.46, 0.12, '#24406e');
    s.position.set(x, 0.86, 1.315);
    add(
      cyl(0.33, 0.33, 0.1, C.dark, x, 0, 1, 20),
      corta(cyl(0.29, 0.29, 1.02, am, x, 0.1, 1, 24)),
      cyl(0.32, 0.32, 0.07, am, x, 1.12, 1, 24),
      cyl(0.14, 0.31, 0.14, am, x, 1.19, 1, 24),
      box(0.3, 0.045, 0.04, C.dark, x, 1.0, 1.28),
      box(0.36, 0.02, 0.06, am, x, 1.055, 1.295),
      s,
    );
  }
  if (b.id === 'julia')
    add(
      [0, 1, 2, 3, 4].map(i => {
        const q = sphere(0.17, col('#c98a45'), -w * 0.34 + i * 0.7, 0.86, 0.22, 10);
        q.scale.set(1.5, 0.75, 0.7);
        return q;
      }),
      cyl(0.5, 0.5, 1.6, tmat('brick', '#9a5b48'), w * 0.3, h + 0.2, -d + 1.5, 12),
    );
  if (b.id === 'farah')
    add(box(0.32, 1.1, 0.12, col('#d8433b'), dx, 3.2 - 0.05, 0.12), box(1.1, 0.32, 0.12, col('#d8433b'), dx, 3.54, 0.12));
  return g;
}

export function wheel(r, t, z, { llanta = 0.35, radios = 9 } = {}) {
  const g = group(
    torus(r, t, C.dark, 0, 0, 0, false),
    torus(r - t * 0.75, t * llanta, C.metal, 0, 0, 0, false),
    Array.from({ length: radios }, (_, i) => {
      const s = cyl(0.0045, 0.0045, (r - t * 0.7) * 2, C.metal, 0, -(r - t * 0.7), 0, 4),
        h = group(s);
      h.rotation.set(0.05 * (i % 2 ? 1 : -1), 0, (i * Math.PI) / radios);
      return h;
    }),
    cyl(0.026, 0.026, 0.09, C.metal, 0, 0, 0, 10, 'z'),
  );
  const o = group(g);
  o.rotation.y = Math.PI / 2;
  o.position.set(0, r + t, z);
  o.spin = g;
  return o;
}
const recta = (a, b, r, m, n = 1) => tube([a, b], r, m, n);
/** Guardabarros: una chapa curva que abraza la rueda entre dos ángulos (0 = delante, π/2 = arriba). */
function guarda(R, w, y, z, a0, a1, m) {
  const P = [],
    I = [],
    N = 14,
    S = [
      [-1, -0.35],
      [-0.7, 0.55],
      [0, 1],
      [0.7, 0.55],
      [1, -0.35],
    ];
  for (let i = 0; i <= N; i++) {
    const a = a0 + ((a1 - a0) * i) / N;
    for (const [u, v] of S) {
      const r = R + v * w * 0.35;
      P.push((u * w) / 2, y + Math.sin(a) * r, z + Math.cos(a) * r);
    }
    if (i < N)
      for (let k = 0; k < 4; k++) {
        const q = i * 5 + k;
        I.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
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
const pintura = (c, r, me) => {
  const m = mat(c, r, me);
  m.side = THREE.DoubleSide;
  m.userData = { own: true };
  return m;
};
/** Bici de reparto, a la medida de quien la lleva: cuadro bajo, guardabarros, luz y un cajón pequeño delante. */
export function bike() {
  const c = pintura('#2f9fa8', 0.35, 0.2),
    R = 0.225,
    T = 0.021,
    Y = R + T,
    za = 0.4,
    zt = -0.36,
    w1 = wheel(R, T, za),
    w2 = wheel(R, T, zt),
    cuero = mat('#7a4a2a', 0.6),
    luz = glow('#fff0c0', 0),
    ped = [0, 0.235, -0.02];
  luz.color.set('#d9d3bf');
  const g = group(
    w1,
    w2,
    // cuadro abierto: un tubo gordo que baja de la dirección y sube al sillín
    tube(
      [
        [0, 0.63, 0.265],
        [0, 0.47, 0.215],
        [0, 0.3, 0.1],
        [0, 0.235, -0.02],
      ],
      0.02,
      c,
      14,
    ),
    tube(
      [
        [0, 0.555, 0.245],
        [0, 0.42, 0.14],
        [0, 0.36, 0.02],
        [0, 0.36, -0.085],
      ],
      0.013,
      c,
      12,
    ),
    recta(ped, [0, 0.52, -0.155], 0.017, c),
    recta([0, 0.5, -0.145], [0, 0.6, -0.193], 0.011, C.metal),
    [-1, 1].map(s => [
      recta([s * 0.012, 0.235, -0.03], [s * 0.034, Y, zt], 0.0095, c),
      recta([s * 0.01, 0.49, -0.142], [s * 0.034, Y, zt], 0.0085, c),
      tube(
        [
          [s * 0.018, 0.56, 0.262],
          [s * 0.035, 0.47, 0.3],
          [s * 0.036, 0.34, 0.352],
          [s * 0.036, Y, za],
        ],
        0.0105,
        c,
        8,
      ),
    ]),
    cyl(0.021, 0.021, 0.12, c, 0, 0.53, 0.257, 12),
    // manillar de paseo, puños, potencia y timbre
    recta([0, 0.62, 0.26], [0, 0.735, 0.232], 0.011, C.metal),
    tube(
      [
        [-0.2, 0.745, 0.1],
        [-0.19, 0.752, 0.16],
        [-0.1, 0.745, 0.228],
        [0, 0.735, 0.236],
        [0.1, 0.745, 0.228],
        [0.19, 0.752, 0.16],
        [0.2, 0.745, 0.1],
      ],
      0.0095,
      C.metal,
      24,
    ),
    [-1, 1].map(s => recta([s * 0.196, 0.75, 0.145], [s * 0.201, 0.744, 0.07], 0.0145, cuero)),
    sphere(0.02, M.brass, 0.095, 0.765, 0.226, 10),
    // sillín con muelles
    rbox(0.135, 0.036, 0.105, cuero, 0, 0.59, -0.245, 0.018),
    rbox(0.06, 0.032, 0.13, cuero, 0, 0.592, -0.17, 0.015),
    [-1, 1].map(s => cyl(0.011, 0.011, 0.035, C.metal, s * 0.04, 0.56, -0.245, 8)),
    guarda(Y + 0.012, 0.06, Y, za, 0.35, 2.5, c),
    guarda(Y + 0.012, 0.06, Y, zt, 0.75, 3.35, c),
    // portabultos con su cajón de madera, sujeto a la rueda
    [-1, 1].map(s => recta([s * 0.045, Y, za], [s * 0.085, 0.545, 0.42], 0.0055, C.metal)),
    rbox(0.24, 0.012, 0.19, C.wood, 0, 0.545, 0.405, 0.004),
    [0.565, 0.605, 0.645].map(y => [
      rbox(0.255, 0.03, 0.01, C.wood, 0, y, 0.31, 0.003),
      rbox(0.255, 0.03, 0.01, C.wood, 0, y, 0.5, 0.003),
      [-1, 1].map(s => rbox(0.01, 0.03, 0.19, C.wood, s * 0.122, y, 0.405, 0.003)),
    ]),
    [-1, 1].map(s => [0.316, 0.494].map(z => rbox(0.014, 0.125, 0.014, mat('#8a5a34'), s * 0.112, 0.552, z, 0.003))),
    cyl(0.03, 0.024, 0.045, C.metal, 0, 0.5, 0.345, 14, 'z'),
    cyl(0.026, 0.026, 0.006, luz, 0, 0.5, 0.371, 14, 'z'),
    rbox(0.034, 0.024, 0.012, M.red, 0, 0.36, -0.605, 0.004),
    // cubrecadena
    rbox(0.012, 0.045, 0.34, c, 0.044, 0.215, -0.19, 0.02),
  );
  const L = 0.085,
    cr = group(
      cyl(0.05, 0.05, 0.008, C.metal, 0.036, 0, 0, 18, 'x'),
      cyl(0.014, 0.014, 0.12, C.metal, 0, 0, 0, 8, 'x'),
      rbox(0.01, L + 0.02, 0.018, C.metal, 0.062, -L - 0.01, 0, 0.004),
      rbox(0.01, L + 0.02, 0.018, C.metal, -0.062, -0.01, 0, 0.004),
    );
  cr.position.set(...ped);
  g.add(cr);
  // los pedales se quedan siempre horizontales
  const pd = [1, -1].map(s => {
    const o = rbox(0.075, 0.018, 0.065, C.dark, 0, -0.009, 0, 0.006),
      q = group(o);
    g.add(q);
    q.userData.live = true;
    q.s = s;
    return q;
  });
  g.pies = () => {
    const f = cr.rotation.x;
    return pd.map(q => {
      q.position.set(q.s * 0.105, ped[1] - q.s * L * Math.cos(f), ped[2] - q.s * L * Math.sin(f));
      return [q.position.x, q.position.y + 0.009, q.position.z];
    });
  };
  g.pies();
  g.manos = [0.2, 0.752, 0.1];
  g.inclina = 0.13;
  g.w = [w1, w2];
  g.crank = cr;
  g.r = Y;
  g.seat = [0, 0.085, -0.2];
  g.beam = luz;
  g.paint = c;
  return g;
}
/** Monopatín viejo, con pegatinas. */
export function monopatin() {
  const c = Object.assign(mat('#c7362c', 0.5), { userData: { own: true } }),
    R = 0.033,
    eje = z =>
      [-1, 1].map(s => {
        const w = wheel(R * 0.55, 0.022 + R * 0.45, z, { radios: 0 });
        w.position.set(s * 0.13, R + 0.022, z);
        return w;
      }),
    W = [...eje(0.27), ...eje(-0.27)],
    g = group(
      ...W,
      rbox(0.26, 0.03, 0.66, c, 0, 0.13, 0, 0.014),
      rbox(0.24, 0.008, 0.62, C.dark, 0, 0.158, 0, 0.004),
      [1, -1].map(s => {
        const p = rbox(0.25, 0.03, 0.2, c, 0, 0, 0, 0.014);
        p.position.set(0, 0.165, s * 0.41);
        p.rotation.x = -s * 0.38;
        return p;
      }),
      // ejes: base atornillada, brazo y eje de rueda a rueda
      [0.27, -0.27].map(z => [
        rbox(0.1, 0.02, 0.13, C.dark, 0, 0.112, z, 0.004),
        cyl(0.02, 0.028, 0.04, C.metal, 0, 0.074, z, 10),
        cyl(0.017, 0.017, 0.16, C.metal, 0, 0.055, z, 10, 'x'),
        cyl(0.008, 0.008, 0.3, C.metal, 0, 0.055, z, 8, 'x'),
      ]),
      rbox(0.09, 0.004, 0.09, C.white, 0.02, 0.127, 0.1, 0.002),
    );
  g.w = W;
  g.r = R + 0.022;
  g.seat = [0, 0.16, 0];
  g.paint = c;
  return g;
}
/** Minimoto hecha en el taller de Tino: pequeña, de rueda gorda y con el motor a la vista. */
export function moto() {
  const c = pintura('#c7362c', 0.28, 0.15),
    R = 0.165,
    T = 0.068,
    Y = R + T,
    za = 0.45,
    zt = -0.4,
    w1 = wheel(R, T, za, { radios: 5, llanta: 0.5 }),
    w2 = wheel(R, T, zt, { radios: 5, llanta: 0.5 }),
    e = glow('#fff0c0', 0),
    cu = mat('#3a2a22', 0.7);
  e.color.set('#d9d3bf');
  const deposito = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), c);
  deposito.scale.set(0.095, 0.085, 0.175);
  deposito.position.set(0, 0.545, 0.1);
  deposito.rotation.x = -0.16;
  const g = group(
    w1,
    w2,
    deposito,
    cyl(0.026, 0.026, 0.014, C.metal, 0, 0.622, 0.115, 14),
    // bastidor de tubo
    [-1, 1].map(s => [
      tube(
        [
          [s * 0.03, 0.6, 0.26],
          [s * 0.05, 0.42, 0.2],
          [s * 0.07, 0.19, 0.12],
          [s * 0.07, 0.17, -0.1],
          [s * 0.075, Y, zt],
        ],
        0.014,
        C.dark,
        18,
      ),
      tube(
        [
          [s * 0.03, 0.56, 0.25],
          [s * 0.055, 0.48, 0.02],
          [s * 0.065, 0.45, -0.2],
          [s * 0.065, 0.455, -0.45],
        ],
        0.013,
        C.dark,
        14,
      ),
      // horquilla y amortiguadores
      recta([s * 0.055, 0.64, 0.275], [s * 0.085, Y, za], 0.0155, C.metal),
      cyl(0.024, 0.021, 0.16, c, s * 0.0655, 0.42, 0.358, 12),
      recta([s * 0.078, 0.445, -0.3], [s * 0.09, Y + 0.02, zt], 0.009, C.metal),
      cyl(0.02, 0.02, 0.1, C.metal, s * 0.084, 0.3, -0.36, 10),
      // estriberas
      cyl(0.011, 0.011, 0.08, C.dark, s * 0.125, 0.2, 0.05, 8, 'x'),
    ]),
    // motor con aletas
    rbox(0.13, 0.13, 0.17, C.metal, 0, 0.19, 0.01, 0.03),
    [0, 1, 2, 3, 4].map(i => rbox(0.125 - i * 0.004, 0.011, 0.125, C.metal, 0, 0.332 + i * 0.024, 0.045, 0.004)),
    cyl(0.043, 0.043, 0.13, C.dark, 0, 0.32, 0.045, 14),
    cyl(0.05, 0.05, 0.012, C.dark, 0.07, 0.25, 0.0, 16, 'x'),
    cyl(0.05, 0.05, 0.012, C.dark, -0.07, 0.25, 0.0, 16, 'x'),
    // escape
    tube(
      [
        [0.03, 0.4, 0.11],
        [0.075, 0.34, 0.17],
        [0.1, 0.2, 0.13],
        [0.11, 0.17, -0.12],
        [0.115, 0.185, -0.3],
      ],
      0.016,
      C.metal,
      22,
    ),
    tube(
      [
        [0.115, 0.182, -0.28],
        [0.12, 0.215, -0.58],
      ],
      0.031,
      C.metal,
      2,
    ),
    tube(
      [
        [0.12, 0.213, -0.565],
        [0.1203, 0.216, -0.59],
      ],
      0.022,
      C.dark,
      1,
    ),
    // asiento cosido y colín
    rbox(0.17, 0.07, 0.42, cu, 0, 0.475, -0.24, 0.032),
    [-0.1, -0.18, -0.26, -0.34].map(z => rbox(0.172, 0.006, 0.008, mat('#5a4436', 0.8), 0, 0.541, z, 0.002)),
    // guardabarros
    guarda(Y + 0.03, 0.15, Y, za, 0.55, 2.35, c),
    guarda(Y + 0.03, 0.16, Y, zt, 0.9, 3.0, c),
    // manillar, puños, faro, relojes e intermitentes
    tube(
      [
        [-0.235, 0.775, 0.13],
        [-0.13, 0.765, 0.2],
        [-0.06, 0.7, 0.265],
        [0.06, 0.7, 0.265],
        [0.13, 0.765, 0.2],
        [0.235, 0.775, 0.13],
      ],
      0.0115,
      C.dark,
      24,
    ),
    [-1, 1].map(s => [
      recta([s * 0.17, 0.772, 0.172], [s * 0.245, 0.776, 0.124], 0.018, cu),
      sphere(0.017, mat('#f0902a', 0.4), s * 0.075, 0.615, 0.355, 8),
      sphere(0.017, mat('#f0902a', 0.4), s * 0.07, 0.4, -0.66, 8),
    ]),
    sphere(0.062, C.dark, 0, 0.625, 0.325, 16),
    cyl(0.064, 0.06, 0.05, C.metal, 0, 0.625, 0.365, 20, 'z'),
    cyl(0.054, 0.054, 0.012, e, 0, 0.625, 0.392, 20, 'z'),
    cyl(0.03, 0.03, 0.02, C.metal, 0, 0.7, 0.29, 14),
    rbox(
      0.075,
      0.036,
      0.026,
      new THREE.MeshStandardMaterial({ color: '#c02418', emissive: '#a01208', emissiveIntensity: 0.7 }),
      0,
      0.43,
      -0.655,
      0.01,
    ),
  );
  g.w = [w1, w2];
  g.r = Y;
  g.seat = [0, -0.01, -0.2];
  g.pies = () => [1, -1].map(s => [s * 0.125, 0.212, 0.05]);
  g.manos = [0.215, 0.782, 0.14];
  g.inclina = 0.1;
  g.beam = e;
  g.paint = c;
  return g;
}
