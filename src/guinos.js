// Rincones con gracia: la fuente (de alimentación) de la plaza, la cabina, la caja de Schrödinger, el enanito, las ranas y lo que sale de noche.
import * as THREE from 'three';
import { mat, lbox as rbox, cyl, sphere, ltorus as torus, tube, group, canvasTex, glow, M } from './kit3d.js';
import { box, col, C, sign, tmat } from './build3d.js';
import { fuse, frog, person } from './models.js';
import { paper, warn } from './drawn.js';
import { ground, losa, land, nearestRoad } from './terrain.js';
import { FUN, BUILDINGS } from './town.js';
import { lerp, clamp } from './util.js';
const tau = Math.PI * 2,
  K = c => col(c, 0.6);
/** Dónde va cada panel respecto a su sitio: [x, z, hacia dónde mira]. */
export class Guinos {
  constructor(W) {
    this.W = W;
    this.t = 0;
    this.fan = [];
    const S = W.scene;
    this.S = S;
    this.fuente();
    this.cabina();
    this.caja();
    this.muneco();
    this.enano();
    this.ranas();
    this.ovni();
    this.banco();
  }
  at(g, x, z, r = 0, y) {
    g.position.set(x, y ?? ground(x, z), z);
    g.rotation.y = r;
    this.S.add(g);
    g.traverse(o => {
      if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true;
    });
    return g;
  }
  fuente() {
    const x = 6.6,
      z = 28.6,
      r = Math.atan2(-x, 20 - z),
      y = ground(x, z),
      dk = mat('#2a2f38', 0.45, 0.3),
      g = group(
        rbox(3.7, 0.5, 3.5, C.stone, 0, -0.18, 0.45, 0.08),
        box(2.4, 0.12, 2.2, dk, 0, 0.32, -0.1),
        rbox(2.4, 1.5, 2.2, dk, 0, 0.4, -0.1, 0.06),
      ); // carcasa
    losa(x + 0.45 * Math.sin(r), z + 0.45 * Math.cos(r), r, 1.85, 1.75, y + 0.42);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++)
        g.add(cyl(0.085, 0.085, 0.03, M.black, -1.0 + i * 0.13 + (j % 2) * 0.065, 1.7 - j * 0.12, 1.0, 6, 'z'));
    g.add(
      rbox(0.46, 0.36, 0.06, M.black, 0.72, 1.42, 1.0, 0.03),
      [-0.12, 0, 0.12].map(q => box(0.04, 0.13, 0.03, M.steel, 0.72 + q, 1.52, 1.03)),
      rbox(0.26, 0.38, 0.09, mat('#c7362c', 0.4), 0.28, 1.4, 1.0, 0.03),
    );
    fuse(g);
    const pl = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.8),
      new THREE.MeshStandardMaterial({
        roughness: 0.5,
        map: canvasTex(600, 320, c => {
          c.fillStyle = '#f4ead6';
          c.fillRect(0, 0, 600, 320);
          c.fillStyle = '#c7362c';
          c.fillRect(0, 0, 600, 66);
          c.fillStyle = '#fff';
          c.font = '700 48px "Barlow Condensed"';
          c.fillText('LA FUENTE DEL PUEBLO · 650 W', 20, 50);
          c.font = '700 40px "Barlow Condensed"';
          [
            ['+12 V', '54 A', '648 W', '#d9a21a'],
            ['+5 V', '20 A', '100 W', '#c7362c'],
            ['+3,3 V', '20 A', '66 W', '#e2712a'],
            ['5 VSB', '3 A', '15 W', '#7e58c2'],
          ].forEach(([a, b, d, k], i) => {
            const Y = 112 + i * 44;
            c.fillStyle = k;
            c.fillRect(20, Y - 30, 14, 36);
            c.fillStyle = '#1b222c';
            c.fillText(a, 48, Y);
            c.fillText(b, 260, Y);
            c.fillText(d, 440, Y);
          });
          c.font = '600 26px Barlow';
          c.fillStyle = '#6b5f4c';
          c.fillText('Omar entendió mal el encargo.', 20, 300);
        }),
      }),
    );
    pl.position.set(-0.28, 0.86, 1.012);
    g.add(pl);
    const lip = new THREE.Mesh(new THREE.RingGeometry(0, 0.86, 30), M.black);
    lip.rotation.x = -Math.PI / 2;
    lip.position.set(0, 1.905, -0.1);
    g.add(lip);
    const f = group(
      [0, 1, 2, 3, 4, 5, 6].map(i => {
        const b = rbox(0.62, 0.02, 0.24, mat('#5a6270', 0.5), 0.42, 0, 0, 0.01);
        b.rotation.x = 0.35;
        const h = group(b);
        h.rotation.y = (i * tau) / 7;
        return h;
      }),
      cyl(0.2, 0.2, 0.05, M.dark, 0, 0, 0, 18),
    );
    fuse(f);
    f.position.set(0, 1.925, -0.1);
    g.add(f);
    this.fan.push(f);
    g.add(
      fuse(
        group(
          [0.25, 0.42, 0.59, 0.76].map(q => {
            const o = torus(q, 0.012, M.steel, 0, 2.0, -0.1);
            return o;
          }),
          [0, 1].map(i => {
            const o = box(1.6, 0.02, 0.03, M.steel, 0, 0, 0),
              h = group(o);
            h.position.set(0, 1.99, -0.1);
            h.rotation.y = (i * Math.PI) / 2 + 0.6;
            return h;
          }),
        ),
      ),
    );
    // mazo de cables con el conector del que cae el agua
    const cs = ['#efb62c', '#c7362c', '#e2712a', '#1b1f27', '#7e58c2', '#2e8a57', '#1b1f27', '#efb62c'];
    g.add(
      fuse(
        group(
          cs.map((c, i) => {
            const a = (i / 8) * tau,
              u = Math.cos(a) * 0.09,
              v = Math.sin(a) * 0.09;
            return tube(
              [
                [1.2, 1.1 + v, -0.2 + u],
                [1.6, 1.25 + v, 0 + u],
                [1.72, 1.9 + v, 0.6 + u],
                [1.35 + v, 2.0 + v, 1.35 + u * 0.4],
                [0.95 + v * 0.6, 1.75, 1.62 + u * 0.4],
              ],
              0.045,
              K(c),
              22,
            );
          }),
          (() => {
            const o = rbox(0.42, 0.2, 0.3, mat('#ece6da', 0.5), 0, 0, 0, 0.03),
              h = group(
                o,
                [0, 1, 2, 3, 4, 5].map(i => box(0.045, 0.02, 0.09, M.dark, -0.15 + i * 0.06, -0.01, -0.07)),
                [0, 1, 2, 3, 4, 5].map(i => box(0.045, 0.02, 0.09, M.dark, -0.15 + i * 0.06, -0.01, 0.07)),
              );
            h.position.set(0.93, 1.55, 1.63);
            return h;
          })(),
        ),
      ),
    );
    const basin = fuse(
      group(torus(0.62, 0.11, C.stone, 0.9, 0.42, 1.72), cyl(0.6, 0.6, 0.06, mat('#5a6270', 0.9), 0.9, 0.31, 1.72, 26)),
    );
    g.add(basin);
    this.wm = new THREE.MeshStandardMaterial({
      color: '#6fc3da',
      roughness: 0.08,
      transparent: true,
      opacity: 0.75,
      emissive: '#2a7f98',
      emissiveIntensity: 0.15,
    });
    const wa = new THREE.Mesh(new THREE.CircleGeometry(0.56, 26), this.wm);
    wa.rotation.x = -Math.PI / 2;
    wa.position.set(0.9, 0.45, 1.72);
    g.add(wa);
    this.ch = [-0.1, 0, 0.1].map(q => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 1.1, 7), this.wm);
      o.position.set(0.93 + q, 1.0, 1.66);
      g.add(o);
      return o;
    });
    this.at(g, x, z, r, y + 0.1);
    const s = Math.sin(r),
      c = Math.cos(r);
    this.W.box(x, z, r, 1.3, 1.2, y + 2, 0, -0.1);
    this.W.cir(x + 0.9 * c + 1.72 * s, z - 0.9 * s + 1.72 * c, 0.75);
    this.fp = [x + 0.9 * c + 1.72 * s, y + 0.6, z - 0.9 * s + 1.72 * c];
  }
  cabina() {
    const f = FUN.cabina,
      x = f.x - 1.1,
      z = f.z - 0.5,
      r = 1.15,
      red = mat('#c7362c', 0.35),
      gl = new THREE.MeshStandardMaterial({ color: '#bcd8e4', roughness: 0.1, transparent: true, opacity: 0.28 }),
      g = group(
        rbox(1.15, 0.12, 1.15, C.stone, 0, 0, 0, 0.02),
        rbox(1.15, 0.3, 1.15, red, 0, 2.2, 0, 0.04),
        rbox(0.95, 0.12, 0.95, red, 0, 2.5, 0, 0.05),
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([a, b]) => box(0.09, 2.1, 0.09, red, a * 0.51, 0.12, b * 0.51)),
        [0.75, 1.3, 1.85].map(y =>
          [
            [0, -0.51, 1.0, 0.04],
            [-0.51, 0, 0.04, 1.0],
            [0.51, 0, 0.04, 1.0],
          ].map(([a, b, w, d]) => box(w, 0.045, d, red, a, y, b)),
        ),
        [
          [0, -0.51, 1.0, 0.05],
          [-0.51, 0, 0.05, 1.0],
          [0.51, 0, 0.05, 1.0],
        ].map(([a, b, w, d]) => box(w, 0.4, d, red, a, 0.12, b)),
        rbox(0.42, 0.6, 0.2, M.dark, 0, 1.15, -0.38, 0.04),
        rbox(0.1, 0.36, 0.09, M.black, -0.12, 1.28, -0.24, 0.03),
        [0, 1, 2].map(i => [0, 1, 2].map(j => box(0.045, 0.045, 0.02, C.white, 0.04 + i * 0.06, 1.35 + j * 0.065, -0.275))),
        tube(
          [
            [-0.12, 1.28, -0.24],
            [-0.16, 1.02, -0.18],
            [0, 0.95, -0.2],
            [0.05, 1.15, -0.3],
          ],
          0.012,
          M.steel,
          10,
        ),
      );
    fuse(g);
    for (const [a, b, q] of [
      [0, -0.51, 0],
      [-0.51, 0, 1],
      [0.51, 0, 1],
    ]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.7), gl);
      p.position.set(a, 1.35, b);
      p.rotation.y = (q * Math.PI) / 2;
      g.add(p);
    }
    for (let i = 0; i < 4; i++) {
      const s = sign('TELÉFONO', 0.9, 0.18, '#fff1c9');
      s.position.set(Math.sin((i * Math.PI) / 2) * 0.59, 2.35, Math.cos((i * Math.PI) / 2) * 0.59);
      s.rotation.y = (i * Math.PI) / 2;
      g.add(s);
      this.W.glows.push(s);
    }
    this.at(g, x, z, r);
    this.W.box(x, z, r, 0.58, 0.58, ground(x, z) + 2.6);
  }
  caja() {
    const f = FUN.caja,
      x = f.x + 0.75,
      z = f.z - 0.55,
      cb = mat('#b98a52', 0.95),
      g = group(
        box(0.95, 0.62, 0.75, cb, 0, 0, 0),
        [
          [-0.6, 0.66, 0, 0, 0.5],
          [0.6, 0.66, 0, 0, -0.5],
        ].map(([a, y, b, rx, rz]) => {
          const o = box(0.4, 0.02, 0.75, cb, 0, 0, 0),
            h = group(o);
          h.position.set(a, y - 0.08, b);
          h.rotation.z = rz;
          return h;
        }),
        box(0.9, 0.02, 0.7, M.black, 0, 0.605, 0),
        box(0.12, 0.63, 0.01, mat('#e6d3a6'), 0, 0, 0.38),
      );
    fuse(g);
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.36),
      paper(
        [
          ['NO ABRIR', 84],
          ['(o sí)', 46, 1],
        ],
        384,
        224,
        '#fff8e6',
        '#c7362c',
      ),
    );
    p.position.set(0.02, 0.32, 0.387);
    p.rotation.z = -0.05;
    g.add(p);
    const fur = mat('#4a4f5a', 0.95),
      ears = fuse(
        group(
          [-0.09, 0.09].map(q => cyl(0, 0.055, 0.13, fur, q, 0.12, 0, 5)),
          sphere(0.15, fur, 0, 0.06, 0, 12),
          [-0.055, 0.055].map(q => sphere(0.026, mat('#ffd257', 0.3), q, 0.1, 0.135, 8)),
        ),
      );
    this.ears = ears;
    ears.position.set(0.1, 0.45, 0);
    g.add(ears);
    this.at(g, x, z, -0.25);
    this.W.cir(x, z, 0.55);
  }
  muneco() {
    const f = FUN.muneco,
      x = f.x,
      z = f.z - 1.5,
      sn = mat('#f4f7fb', 0.8),
      g = group(
        sphere(0.55, sn, 0, 0.42, 0, 18),
        sphere(0.4, sn, 0, 1.12, 0, 16),
        sphere(0.28, sn, 0, 1.68, 0, 16),
        [-0.09, 0.09].map(q => sphere(0.032, M.black, q, 1.76, 0.25, 7)),
        [-2, -1, 0, 1, 2].map(i => sphere(0.018, M.black, i * 0.05, 1.6 - Math.cos(i * 0.6) * 0.03, 0.26, 6)),
        [1.0, 1.15, 1.3].map(y => sphere(0.032, M.black, 0, y, 0.385 - (y - 1.15) * 0.1, 7)),
        tube(
          [
            [0.36, 1.2, 0],
            [0.66, 1.42, 0.05],
            [0.86, 1.62, 0.02],
          ],
          0.022,
          C.wood,
          5,
        ),
        tube(
          [
            [-0.36, 1.2, 0],
            [-0.66, 1.3, 0.1],
            [-0.85, 1.2, 0.25],
          ],
          0.022,
          C.wood,
          5,
        ),
        torus(0.25, 0.07, mat('#2f8f89', 0.9), 0, 1.43, 0),
        rbox(0.12, 0.36, 0.05, mat('#2f8f89', 0.9), 0.14, 1.06, 0.34, 0.02),
        cyl(0.3, 0.3, 0.03, M.dark, 0, 1.9, 0, 20),
        cyl(0.19, 0.18, 0.26, M.dark, 0, 1.92, 0, 18),
        cyl(0.19, 0.19, 0.05, M.red, 0, 1.94, 0, 18),
        // nariz de zanahoria, como está mandado
        cyl(0.006, 0.05, 0.3, mat('#e8822e', 0.7), 0, 1.69, 0.4, 12, 'z'),
        // y un ventilador de ordenador en la barriga: marco, aspas y los brazos que sujetan el motor
        [-1, 1].flatMap(k => [
          box(0.44, 0.045, 0.12, M.dark, 0, 0.22 + (k > 0 ? 0.395 : 0), 0.52),
          box(0.045, 0.44, 0.12, M.dark, k * 0.2, 0.22, 0.52),
        ]),
        torus(0.19, 0.022, M.dark, 0, 0.44, 0.52, false),
        Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2,
            o = box(0.13, 0.055, 0.012, mat('#6fc3e8', 0.4), 0, 0, 0);
          o.position.set(Math.cos(a) * 0.105, 0.44 + Math.sin(a) * 0.105, 0.5);
          o.rotation.set(0.5, 0, a);
          return o;
        }),
        [0, 1, 2, 3].map(i => {
          const o = box(0.4, 0.016, 0.014, M.dark, 0, 0, 0);
          o.position.set(0, 0.44, 0.575);
          o.rotation.z = (i * Math.PI) / 4;
          return o;
        }),
        cyl(0.055, 0.055, 0.04, M.dark, 0, 0.44, 0.565, 16, 'z'),
      );
    fuse(g);
    this.at(g, x, z, 0);
    this.W.cir(x, z, 0.6);
    // la mancha de nieve, por anillos para que se amolde a la cuesta y muera en la hierba
    const d = new THREE.Mesh(new THREE.RingGeometry(0.01, 2.4, 40, 9), sn),
      P = d.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const u = P.getX(i),
        w = P.getY(i),
        r = Math.hypot(u, w) / 2.4,
        k = 0.85 + Math.sin(Math.atan2(w, u) * 5 + 1) * 0.07 * r,
        a = u * k,
        b = w * k;
      P.setXYZ(i, x + a, ground(x + a, z - b) + 0.09 * (1 - r * r) + 0.025, z - b);
    }
    d.geometry.computeVertexNormals();
    {
      const c = new Float32Array(P.count * 4).fill(1);
      for (let i = 0; i < P.count; i++) c[i * 4 + 3] = [1, 1, 1, 1, 1, 0.95, 0.8, 0.52, 0.22, 0][Math.floor(i / 41)];
      d.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
      d.material = sn.clone();
      Object.assign(d.material, { vertexColors: true, transparent: true, depthWrite: false });
    }
    d.receiveShadow = true;
    this.S.add(d);
  }
  enano() {
    const g = (this.gn = group(
      cyl(0.12, 0.16, 0.24, mat('#33588f', 0.8), 0, 0.05, 0, 12),
      [-0.07, 0.07].map(q => rbox(0.1, 0.07, 0.16, C.wood, q, 0, 0.03, 0.03)),
      sphere(0.12, mat('#e8b996', 0.6), 0, 0.39, 0, 14),
      sphere(0.03, mat('#d98a70', 0.6), 0, 0.38, 0.12, 8),
      [-0.045, 0.045].map(q => sphere(0.014, M.black, q, 0.43, 0.108, 6)),
      (() => {
        const o = sphere(0.12, mat('#f2efe6', 0.95), 0, 0.3, 0.055, 12);
        o.scale.set(1, 1.25, 0.7);
        return o;
      })(),
      sphere(0.128, M.yellow, 0, 0.45, -0.005, 14),
      cyl(0.15, 0.15, 0.015, M.yellow, 0, 0.455, 0.02, 16),
      torus(0.145, 0.02, C.wood, 0, 0.14, 0),
      cyl(0.012, 0.012, 0.2, M.steel, 0.17, 0.16, 0.08, 6),
      cyl(0.022, 0.018, 0.1, M.red, 0.17, 0.3, 0.08, 8),
    ));
    fuse(g);
    g.scale.setScalar(1.35);
    this.S.add(g);
    this.G = [
      [-20.6, -13.6],
      [12.4, 24.6],
      [30.4, 32],
      [-30, 48],
      [38, -24],
      [-42.6, 24],
      [20, 62.6],
      [-86, -14],
      [71, -6.5],
      [-9.4, 7],
    ].filter(([x, z]) => {
      const n = nearestRoad(x, z);
      return (
        n.d > n.r.w + n.r.side + 0.4 &&
        !this.W.BOX.some(b => {
          const a = x - b.x,
            c = z - b.z;
          return Math.abs(a * b.c - c * b.s) < b.hw + 0.5 && Math.abs(a * b.s + c * b.c) < b.hd + 0.5;
        }) &&
        !this.W.CIR.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + 0.4)
      );
    });
    this.gi = 0;
    this.move(Math.floor(Math.random() * this.G.length));
  }
  move(i = (this.gi + 1 + Math.floor(Math.random() * (this.G.length - 2))) % this.G.length) {
    this.gi = i;
    const [x, z] = this.G[i],
      p = this.W.places?.gnomo;
    this.gn.position.set(x, ground(x, z), z);
    if (p) {
      p.pos.copy(this.gn.position);
      p.at.copy(this.gn.position);
      p.y = p.pos.y + 1.4;
    }
  }
  ranas() {
    this.R = [
      [-31, 75.6],
      [-33.4, 78],
      [-29.4, 73.8],
      [-35.2, 80.6],
      [16, 70.2],
      [21.5, 70.6],
    ].map(([x, z], i) => {
      for (let k = 0; k < 14 && land(x, z) < 0.3; k++) z -= 0.4;
      for (let k = 0; k < 20 && land(x, z) > 0.5; k++) z += 0.3;
      const g = frog();
      this.at(g, x, z, i * 1.3);
      return { g, x, z, i, h: 0, away: 0 };
    });
  }
  ovni() {
    const m = mat('#aab3bd', 0.25, 0.8),
      g = group(
        (() => {
          const o = sphere(1, m, 0, 0, 0, 24);
          o.scale.set(3.1, 0.55, 3.1);
          return o;
        })(),
        torus(2.9, 0.16, M.dark, 0, 0, 0),
      );
    fuse(g);
    const dm = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 20, 10, 0, tau, 0, 1.6),
      new THREE.MeshStandardMaterial({
        color: '#7fe8d8',
        transparent: true,
        opacity: 0.55,
        roughness: 0.1,
        emissive: '#2fae9a',
        emissiveIntensity: 0.7,
      }),
    );
    dm.position.y = 0.32;
    g.add(dm);
    this.ol = Array.from({ length: 10 }, (_, i) => {
      const q = glow('#ffd257', 3),
        o = sphere(0.16, q, Math.cos((i * tau) / 10) * 2.6, -0.22, Math.sin((i * tau) / 10) * 2.6, 8);
      g.add(o);
      return q;
    });
    const bm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 3.2, 13, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#9dffe0',
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    bm.position.y = -6.7;
    g.add(bm);
    this.uf = g;
    g.visible = false;
    this.S.add(g);
  }
  banco() {
    // la mesa de Walter con un PC abierto
    const b = BUILDINGS.find(q => q.id === 'taller'),
      r = b.yaw,
      f = {
        x: b.x + Math.cos(r) * -3.6 + Math.sin(r) * 1.95,
        z: b.z - Math.sin(r) * -3.6 + Math.cos(r) * 1.95,
      },
      x = f.x - Math.sin(r) * 1.35,
      z = f.z - Math.cos(r) * 1.35,
      dk = mat('#262b34', 0.5),
      g = group(
        box(2, 0.08, 0.9, C.wood, 0, 0.84, 0),
        [
          [-0.9, -0.36],
          [0.9, -0.36],
          [-0.9, 0.36],
          [0.9, 0.36],
        ].map(([a, c]) => box(0.08, 0.84, 0.08, C.wood, a, 0, c)),
        box(1.9, 0.05, 0.8, C.wood, 0, 0.25, 0),
        box(0.07, 0.92, 0.78, dk, -0.92, 0.92, 0),
        box(0.85, 0.04, 0.78, dk, -0.5, 0.92, 0),
        box(0.85, 0.04, 0.78, dk, -0.5, 1.8, 0),
        box(0.85, 0.88, 0.03, dk, -0.5, 0.92, -0.38),
        box(0.62, 0.66, 0.02, mat('#14573f', 0.6), -0.46, 1.08, -0.35),
        rbox(0.2, 0.2, 0.1, M.steel, -0.5, 1.45, -0.32, 0.02),
        torus(0.09, 0.012, M.dark, -0.5, 1.55, -0.26, false),
        rbox(0.6, 0.1, 0.16, mat('#5a2f7f', 0.5), -0.46, 1.22, -0.26, 0.02),
        [0, 1, 2].map(i => box(0.03, 0.3, 0.05, M.blue, -0.3 + i * 0.05, 1.42, -0.32)),
        rbox(0.42, 0.24, 0.4, M.dark, 0.32, 0.92, -0.14, 0.02),
        torus(0.14, 0.012, M.steel, 0.32, 1.17, -0.14),
        torus(0.08, 0.012, M.steel, 0.32, 1.17, -0.14),
        ['#efb62c', '#c7362c', '#1b1f27', '#e2712a'].map((c, i) =>
          tube(
            [
              [0.12, 1.0 + i * 0.03, -0.1],
              [0.0, 1.1 + i * 0.05, 0.1],
              [-0.18, 1.15 + i * 0.05, -0.1],
              [-0.24, 1.3 + i * 0.03, -0.3],
            ],
            0.014,
            K(c),
            10,
          ),
        ),
        rbox(0.24, 0.05, 0.34, M.yellow, 0.72, 0.92, 0.12, 0.02),
        box(0.16, 0.012, 0.1, mat('#b9c79a'), 0.72, 0.97, 0.04),
        tube(
          [
            [0.66, 0.95, 0.28],
            [0.5, 0.94, 0.36],
            [0.3, 0.94, 0.26],
          ],
          0.01,
          M.red,
          8,
        ),
        tube(
          [
            [0.76, 0.95, 0.28],
            [0.6, 0.94, 0.4],
            [0.24, 0.94, 0.34],
          ],
          0.01,
          M.black,
          8,
        ),
        cyl(0.05, 0.045, 0.1, M.red, 0.9, 0.92, -0.25, 12),
      );
    fuse(g);
    const s = sign('SE ARREGLAN PC', 1.7, 0.24, '#a8ff9a'),
      e = (this.pl = glow('#58d7ff', 2.5));
    s.position.set(0, 0.6, 0.46);
    g.add(box(1.86, 0.34, 0.03, C.dark, 0, 0.5, 0.43), s, box(0.6, 0.02, 0.02, e, -0.46, 1.76, -0.3));
    this.W.glows.push(s);
    this.at(g, x, z, r);
    this.W.box(x, z, r, 1, 0.45, ground(x, z) + 1.8);
  }
  tick(dt, t, N) {
    const W = this.W,
      m = W.me,
      on = W.lampT || N < 0.4;
    for (const f of this.fan) f.rotation.y -= dt * (on ? 5 : 0.4);
    this.ch.forEach((o, i) => {
      o.scale.x = o.scale.z = 1 + Math.sin(t * 14 + i * 2) * 0.18;
      o.visible = !!on;
    });
    if (on && Math.random() < dt * 14 && Math.hypot(m.x - this.fp[0], m.z - this.fp[2]) < 30)
      W.life.burst(...this.fp, '#9fe0f0', 1);
    this.ears.position.y = lerp(this.ears.position.y, this.alive && t % 6 < 3.4 ? 0.6 : 0.3, 0.12);
    this.ears.rotation.y = Math.sin(t * 0.7) * 0.5;
    if (Math.floor(t / 6) !== this.ct) {
      this.ct = Math.floor(t / 6);
      this.alive = Math.random() < 0.5;
    }
    this.gn.rotation.y = Math.atan2(m.x - this.gn.position.x, m.z - this.gn.position.z);
    const gd = Math.hypot(m.x - this.gn.position.x, m.z - this.gn.position.z),
      an = Math.atan2(this.gn.position.x - m.x, this.gn.position.z - m.z),
      hid = Math.cos(an - W.cy) < 0.1;
    if (gd < 14) this.near = true;
    if (this.near && gd > 7 && hid) {
      this.near = false;
      this.move();
    }
    for (const r of this.R) {
      const d = Math.hypot(m.x - r.x, m.z - r.z);
      if (!r.away && d < 3.2 && W.walk) {
        r.away = 0.001;
        r.a = Math.atan2(24 - r.x, 108 - r.z) + ((r.i % 3) - 1) * 0.4;
        W.life.sfx('ribbit', r.x, r.z, 20);
      }
      if (r.away) {
        r.away += dt;
        const k = Math.min(1, r.away / 0.75),
          D = 3.4;
        r.g.position.set(
          r.x + Math.sin(r.a) * D * k,
          lerp(land(r.x, r.z), -0.4, k) + Math.sin(k * Math.PI) * 1.1,
          r.z + Math.cos(r.a) * D * k,
        );
        r.g.rotation.set(-0.5 + k, r.a, 0);
        if (k === 1 && !r.sp) {
          r.sp = 1;
          W.life.sfx('splash', r.x, r.z, 20);
          W.life.burst(r.g.position.x, 0.1, r.g.position.z, '#cfeaff', 10);
          r.g.visible = false;
        }
        if (r.away > 25 && d > 12) {
          r.away = 0;
          r.sp = 0;
          r.g.visible = true;
          r.g.position.set(r.x, land(r.x, r.z), r.z);
          r.g.rotation.x = 0;
        }
      } else {
        r.g.position.y = land(r.x, r.z);
        r.g.scale.y = 1 + Math.sin(t * 5 + r.i) * 0.03;
        if (Math.random() < dt * 0.05) W.life.sfx('ribbit', r.x, r.z, 22);
      }
    }
    const u = t % 150,
      show = N > 0.7 && u > 60 && u < 104 && W.walk;
    this.uf.visible = show;
    if (show) {
      const k = clamp((u - 60) / 7),
        e = clamp((u - 95) / 6),
        x = lerp(-150, -86, k * k * (3 - 2 * k)) + Math.sin(t * 0.5) * 4 - e * e * 160,
        y = 19 + Math.sin(t * 1.3) * 0.7 + (1 - k) * 25 + e * e * 80,
        z = 103 + Math.cos(t * 0.4) * 3;
      this.uf.position.set(x, y, z);
      this.uf.rotation.set(Math.sin(t * 1.1) * 0.06, t * 0.8, Math.cos(t * 0.9) * 0.06);
      this.ol.forEach((q, i) => {
        q.emissiveIntensity = Math.sin(t * 8 - i * 1.25) > 0.3 ? 7 : 0.6;
      });
      if (k < 0.1) this.us = 0;
      if (!this.us && k > 0.8 && Math.hypot(m.x - x, m.z - z) < 85 && Math.cos(Math.atan2(x - m.x, z - m.z) - W.cy) > 0.86) {
        this.us = 1;
        W.cb?.ovni?.();
      }
    }
  }
}
