// Todo lo que se mueve en el pueblo: tren, coches, gente, animales, noria, balón, chispas, cromos y carreras.
import * as THREE from 'three';
import { bake } from './kit3d.js';
import { smokeFx } from './kit3d.js';
import { rbox, box, cyl, sphere, torus, tube, group, canvasTex, glow, M, C, col, tmat, sign } from './build3d.js';
import * as MD from './models.js';
import { ROADS, RAIL, ground, land, water, onDeck, LAKE, nearestRoad, resD } from './terrain.js';
import { SPARKS, CARDS } from './finds.js';
import { clamp, lerp } from './util.js';
const V3 = THREE.Vector3,
  tau = Math.PI * 2,
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  M4 = new THREE.Matrix4(),
  Q = new THREE.Quaternion(),
  E = new THREE.Euler(),
  UP = new V3(0, 1, 0),
  one = new V3(1, 1, 1),
  P0 = new V3(),
  S0 = new V3();
const soft = () =>
  canvasTex(64, 64, x => {
    const g = x.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
/** Punto de una curva cerrada muestreada a 1 m. */
const onS = (S, s) => {
  const n = S.length;
  s = ((s % n) + n) % n;
  const i = Math.floor(s),
    a = S[i],
    b = S[(i + 1) % n],
    t = s - i;
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), tx: a.tx, tz: a.tz, tun: a.tun };
};

/** Moneda con canto estriado y borde levantado. Grupo 0: canto y borde; grupo 1: las dos caras, con su dibujo del derecho. */
function moneda() {
  const R = 0.3,
    r = 0.245,
    H = 0.04,
    h = 0.026,
    n = 48,
    P = [],
    U = [],
    G = [[], []],
    v = (a, q, z, u = 0, w = 0) => (P.push(Math.cos(a) * q, Math.sin(a) * q, z), U.push(u, w), P.length / 3 - 1),
    cara4 = (k, a, b, c, d) => G[k].push(a, b, c, b, d, c);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      b = ((i + 1) / n) * Math.PI * 2,
      e = i % 2 ? 0.008 : 0;
    cara4(0, v(a, R - e, -H), v(b, R - e, -H), v(a, R - e, H), v(b, R - e, H));
    for (const s of [1, -1]) {
      const m = (q, w) => (s > 0 ? q : w),
        A = m(a, b),
        B = m(b, a);
      // canto levantado y bisel
      cara4(0, v(A, R - 0.004, H * s), v(B, R - 0.004, H * s), v(A, r + 0.012, H * s), v(B, r + 0.012, H * s));
      cara4(0, v(A, r + 0.012, H * s), v(B, r + 0.012, H * s), v(A, r, h * s), v(B, r, h * s));
      const uv = t => [0.5 + Math.cos(t) * 0.42 * s, 0.5 + Math.sin(t) * 0.42];
      G[1].push(v(0, 0, h * s, 0.5, 0.5), v(A, r, h * s, ...uv(A)), v(B, r, h * s, ...uv(B)));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex([...G[0], ...G[1]]);
  g.addGroup(0, G[0].length, 0);
  g.addGroup(G[0].length, G[1].length, 1);
  g.computeVertexNormals();
  return g;
}
export class Life {
  constructor(W) {
    this.W = W;
    const S = (this.S = W.scene);
    this.soft = soft();
    this.train();
    this.cars();
    this.folk();
    this.animals();
    this.sky();
    this.finds();
    this.fx();
  }
  sfx(k, x, z, r = 40) {
    const m = this.W.me,
      d = Math.hypot(m.x - x, m.z - z);
    if (this.W.walk && d < r) this.W.cb?.sfx?.(k, 1 - d / r);
  }

  // ───── tren ─────
  train() {
    this.head = glow('#fff0c0', 0);
    this.T = [MD.loco(this.head), MD.wagon('#2f8f89'), MD.wagon('#d9a441'), MD.wagon('#33588f')];
    for (const g of this.T) {
      g.traverse(o => {
        if (o.isMesh && !o.material.transparent) o.castShadow = true;
      });
      this.S.add(g);
    }
    [
      ['v2', 2, 0.42, -0.65],
      ['v5', 2, -0.4, 1.95],
      ['v3', 3, 0.35, -1.95],
      ['v8', 3, -0.38, 0.65],
    ].forEach(([id, w, x, z]) => {
      const p = MD.person(id);
      p.limbs.L.rotation.x = p.limbs.R.rotation.x = -1.5;
      p.limbs.A.rotation.x = p.limbs.B.rotation.x = -0.6;
      p.position.set(x, 1.06, z);
      this.T[w].add(p);
    });
    this.smoke = smokeFx(10);
    this.smoke.scale.setScalar(1.7);
    this.S.add(this.smoke);
    this.ts = this.W.stops[0].i - 34;
    this.tv = 0;
    this.stop = -1;
    this.wait = 0;
    this.nextStop = 0;
    this.L = [0, 6, 12, 18];
    for (const g of this.W.gates)
      g.i = RAIL.S.reduce(
        (b, p, k) => {
          const d = Math.hypot(p.x - g.x, p.z - g.z);
          return d < b[0] ? [d, k] : b;
        },
        [1e9, 0],
      )[1];
    this.pwr = 1;
  }
  trainTick(dt, t, N) {
    const S = RAIL.S,
      n = S.length,
      W = this.W,
      st = W.stops[this.nextStop],
      goal = st.i + 10,
      left = (((goal - this.ts) % n) + n) % n;
    if (this.wait > 0) {
      this.wait -= dt;
      this.tv = 0;
      if (this.wait <= 0) {
        this.stop = -1;
        this.nextStop = (this.nextStop + 1) % W.stops.length;
        const p = onS(S, this.ts);
        this.sfx('whistle', p.x, p.z, 120);
        this.W.cb?.depart?.();
      }
    } else {
      const v = left < 34 && left > 0.05 ? Math.max(0.5, Math.sqrt(left) * 1.75) : 10.5;
      this.tv = lerp(this.tv, v, 1 - Math.exp(-dt * (v < this.tv ? 4 : 0.7)));
      this.ts += this.tv * dt;
      if (left < 0.35) {
        this.stop = this.nextStop;
        this.wait = 15;
        this.W.cb?.arrive?.(this.stop);
      }
    }
    this.T.forEach((g, i) => {
      const s = this.ts - this.L[i],
        a = onS(S, s + 1.8),
        b = onS(S, s - 1.8);
      g.position.set(
        (a.x + b.x) / 2,
        (a.y + b.y) / 2 + 0.06 + (this.tv > 1 ? Math.sin(t * 13 + i * 2) * 0.012 : 0),
        (a.z + b.z) / 2,
      );
      g.rotation.order = 'YXZ';
      g.rotation.y = Math.atan2(a.x - b.x, a.z - b.z);
      g.rotation.x = -Math.atan2(a.y - b.y, 3.6);
      g.under = a.tun && b.tun;
      g.visible = !(g.under && (land(g.position.x, g.position.z) > g.position.y + 4 || resD(g.position.x, g.position.z) < 1.4));
    });
    const L = this.T[0],
      y = L.rotation.y;
    this.smoke.position.set(L.position.x + Math.sin(y) * 1.75, L.position.y + 3.6, L.position.z + Math.cos(y) * 1.75);
    this.smoke.run(L.visible ? 0.55 : 0, t * (this.tv > 2 ? 2 : 1));
    this.head.emissiveIntensity = lerp(0.6, 6, N);
    L.roll(this.ts);
    if (this.tv > 2 && (this.ch = (this.ch || 0) + this.tv * dt) > 2.4) {
      this.ch = 0;
      this.sfx('chuff', L.position.x, L.position.z, 34);
    }
    for (const g of W.gates) {
      const a = (((g.i - this.ts) % n) + n) % n,
        b = (((this.ts - g.i) % n) + n) % n,
        c = (a < 46 && (this.wait <= 0 || a < 8)) || b < 26;
      if (c && !g.c) this.sfx('bell', g.x, g.z, 50);
      g.c = c;
      g.k = lerp(g.k, c ? 0 : 1, 1 - Math.exp(-dt * 2.5));
      g.arm.rotation.z = g.k * 1.35;
      const on = c && (t * 2) % 1 < 0.5;
      g.L[0].emissiveIntensity = c ? (on ? 7 : 0.2) : 0;
      g.L[1].emissiveIntensity = c ? (on ? 0.2 : 7) : 0;
      if (c && Math.floor(t * 2) !== g.b) {
        g.b = Math.floor(t * 2);
        if (W.gates.indexOf(g) % 2 === 0) this.sfx('bell', g.x, g.z, 45);
      }
    }
  }

  // ───── coches y gente ─────
  cars() {
    this.hl = glow('#fff0c8', 0);
    this.tl = glow('#ff3020', 0);
    const cs = [
      ['#d9b45a', 'familiar', 'v1'],
      ['#4b7ea8', 'redondo', 'v3'],
      ['#b3443a', 'turismo', 'v4'],
      ['#e9e2d2', 'furgon', 'v6'],
      ['#5f8f6a', 'camioneta', 'v7'],
      ['#e58fa6', 'redondo', 'v5'],
    ];
    this.C = cs.map(([c, kind, driver], i) => {
      const g = MD.car(c, 0, 0, 0, { kind, driver, hl: this.hl, tl: this.tl });
      g.traverse(o => {
        if (o.isMesh && !o.material.transparent) o.castShadow = true;
      });
      this.S.add(g);
      return { g, d: i % 2 ? 1 : -1, s: 20 + i * 48, v: 0, max: 6.5 + (i % 3) * 0.8, r: 0 };
    });
  }
  carTick(dt, N) {
    this.hl.emissiveIntensity = lerp(0.3, 5, N);
    this.tl.emissiveIntensity = lerp(0.2, 2.5, N);
    const S = ROADS[0].S,
      n = S.length,
      m = this.W.me,
      A = 17,
      B = n - 18;
    for (const c of this.C) {
      c.s += c.v * dt * c.d;
      if (c.s > B) {
        c.s = A;
      } else if (c.s < A) c.s = B;
      const i = Math.floor(c.s),
        p = S[i],
        q = S[Math.min(n - 1, i + 1)],
        f = c.s - i,
        x = lerp(p.x, q.x, f) - p.tz * 1.65 * c.d,
        z = lerp(p.z, q.z, f) + p.tx * 1.65 * c.d,
        dx = p.tx * c.d,
        dz = p.tz * c.d;
      let go = c.max;
      if (c.s < A + 4 || c.s > B - 4) go = c.max;
      for (const o of this.C)
        if (o !== c && o.d === c.d) {
          const g = (o.s - c.s) * c.d;
          if (g > 0 && g < 9) go = Math.min(go, g < 6 ? 0 : o.v);
        }
      if (this.W.walk) {
        const a = (m.x - x) * dx + (m.z - z) * dz,
          b = Math.abs((m.x - x) * dz - (m.z - z) * dx);
        if (a > 0 && a < 8 && b < 1.7) {
          go = 0;
          c.hw = (c.hw || 0) + dt;
          if (c.hw > 2.5) {
            c.hw = -3;
            this.sfx('horn', x, z, 25);
          }
        } else c.hw = 0;
      }
      for (const g of this.W.gates)
        if (g.c) {
          const a = (g.hx - x) * dx + (g.hz - z) * dz;
          if (a > 2 && a < 9 && Math.abs((g.hx - x) * dz - (g.hz - z) * dx) < 5) go = 0;
        }
      c.v = lerp(c.v, go, 1 - Math.exp(-dt * (go < c.v ? 5 : 1.2)));
      c.x = x;
      c.z = z;
      c.g.position.set(x, lerp(p.y, q.y, f) + 0.07, z);
      {
        const q = this.W.camera.position;
        c.g.visible = !!this.W.walk || Math.hypot(q.x - x, q.z - z) > 11;
      }
      c.g.rotation.order = 'YXZ';
      c.g.rotation.y = Math.atan2(dx, dz);
      c.g.rotation.x = -Math.atan2((q.y - p.y) * c.d, 1);
    }
  }
  /** Empuja a quien juega fuera de coches, tren y animales. */
  push(m, R) {
    if (!(m.to && m.stuck > 1.5))
      for (const c of this.C)
        if (Math.abs(c.x - m.x) < 4 && Math.abs(c.z - m.z) < 4 && Math.abs(c.g.position.y - m.y) < 1.4) {
          const a = c.g.rotation.y;
          for (const s of [-1.1, 0, 1.1]) {
            const x = c.x + Math.sin(a) * s,
              z = c.z + Math.cos(a) * s,
              dx = m.x - x,
              dz = m.z - z,
              d = Math.hypot(dx, dz) || 0.01;
            if (d < 0.95 + R) {
              m.x = x + (dx / d) * (0.95 + R);
              m.z = z + (dz / d) * (0.95 + R);
            }
          }
        }
    for (const g of this.T) {
      if (!g.visible) continue;
      const dx = m.x - g.position.x,
        dz = m.z - g.position.z;
      if (Math.abs(dx) > 5 || Math.abs(dz) > 5 || Math.abs(m.y - g.position.y) > 2) continue;
      const s = Math.sin(g.rotation.y),
        c = Math.cos(g.rotation.y),
        u = dx * c - dz * s,
        v = dx * s + dz * c;
      if (Math.abs(u) < 1.15 + R && Math.abs(v) < 2.9 + R) {
        const nu = (u < 0 ? -1 : 1) * (1.15 + R);
        m.x = g.position.x + nu * c + v * s;
        m.z = g.position.z - nu * s + v * c;
      }
    }
    for (const a of this.cows) {
      const dx = m.x - a.x,
        dz = m.z - a.z,
        d = Math.hypot(dx, dz) || 0.01,
        r = a.r + R;
      if (d < r) {
        m.x = a.x + (dx / d) * r;
        m.z = a.z + (dz / d) * r;
      }
    }
  }
  folk() {
    const w = [
      ['v1', 'mayor', 1, 106, 205, '#6b4a2e'],
      ['v2', 'mayor', -1, 115, 200],
      ['v3', 'ronda', -1, 14, 96],
      ['v4', 'roble', 1, 6, 88, '#e8dcc4'],
      ['v5', 'ronda', -1, 60, 140],
      ['v6', 'muelle', 1, 8, 22],
      ['v8', 'mayor', 1, 118, 190],
      ['v7', 'roble', -1, 20, 88],
    ];
    this.F = w.map(([id, r, k, a, b, dc], i) => {
      const n = MD.person(id);
      this.S.add(n);
      const S = ROADS.find(q => q.id === r);
      let dog;
      if (dc) {
        dog = MD.dog(dc);
        this.S.add(dog);
      }
      return {
        id,
        n,
        S: S.S,
        o: k * (S.w + S.side * 0.5),
        a,
        b: Math.min(b, S.S.length - 3),
        s: lerp(a, Math.min(b, S.S.length - 3), (i * 0.37) % 1),
        d: 1,
        dog,
        sp: 1.15 + (i % 3) * 0.2,
      };
    });
  }
  folkTick(dt, t) {
    const m = this.W.me;
    for (const w of this.F) {
      const near = this.W.walk && Math.hypot(w.n.position.x - m.x, w.n.position.z - m.z) < 2.2;
      if (!near) {
        w.s += w.sp * dt * w.d;
        if (w.s > w.b) w.d = -1;
        if (w.s < w.a) w.d = 1;
      }
      const p = onS(w.S, clamp(w.s, w.a, w.b)),
        x = p.x + p.tz * w.o,
        z = p.z - p.tx * w.o,
        far = Math.hypot(x - m.x, z - m.z) > 75;
      w.n.visible = !this.W.dark && !far && !(this.W.shot && Math.hypot(x - this.W.shot.c.x, z - this.W.shot.c.z) < 6.5);
      if (w.dog) w.dog.visible = w.n.visible;
      if (!w.n.visible) continue;
      w.n.position.set(x, ground(x, z) + (near ? 0 : Math.abs(Math.sin(t * 5.4)) * 0.03), z);
      if (near) MD.idle(w.n, t, true);
      else w.n.pose(t * 5.4, w.sp / 1.5);
      const y = near ? Math.atan2(m.x - x, m.z - z) : Math.atan2(p.tx * w.d, p.tz * w.d);
      w.n.rotation.y += wrap(y - w.n.rotation.y) * 0.1;
      if (w.dog) {
        const q = onS(w.S, clamp(w.s + w.d * 0.9, w.a, w.b)),
          o = w.o - Math.sign(w.o) * 0.45,
          dx = q.x + q.tz * o,
          dz = q.z - q.tx * o;
        w.dog.position.set(dx, ground(dx, dz) + (near ? 0 : Math.abs(Math.sin(t * 9)) * 0.04), dz);
        w.dog.rotation.y = w.n.rotation.y;
        w.dog.tail.rotation.z = Math.sin(t * 14) * 0.6;
      }
    }
  }

  // ───── animales ─────
  animals() {
    const S = this.S;
    this.cows = [];
    for (let i = 0; i < 8; i++) {
      const c = i < 4,
        g = c ? MD.cow(i) : MD.sheep(i);
      g.traverse(o => {
        o.castShadow = true;
      });
      S.add(g);
      this.cows.push({ g, c, r: c ? 0.75 : 0.5, x: 74 + (i % 4) * 2.7, z: 29 + Math.floor(i / 4) * 5, a: i, w: i, v: 0 });
    }
    this.ducks = [];
    for (let i = 0; i < 11; i++) {
      const s = i % 4 ? 0.55 : 1,
        g = MD.duck(i % 8 === 0, i % 4 > 0);
      g.scale.setScalar(s * 1.2);
      S.add(g);
      this.ducks.push({
        g,
        i,
        lead: i % 4 ? i - (i % 4) : i,
        x: 14 + Math.floor(i / 4) * 24,
        z: 84 + Math.floor(i / 4) * 7,
        a: i,
      });
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.35, 0, 0, -0.25, 0.9, 0.0, -0.1], 3));
    bg.computeVertexNormals();
    this.bw = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: '#3a3f4c', side: THREE.DoubleSide }), 44);
    this.bw.frustumCulled = false;
    S.add(this.bw);
    this.B = Array.from({ length: 22 }, (_, i) => ({
      f: i % 2,
      o: [((i * 37) % 11) - 5, ((i * 53) % 7) * 0.4, ((i * 71) % 13) - 6],
      p: i * 1.3,
    }));
    const fg = new THREE.PlaneGeometry(0.13, 0.16);
    fg.translate(0.065, 0, 0);
    this.bf = new THREE.InstancedMesh(fg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 28);
    this.bf.frustumCulled = false;
    const bc = ['#f2c14a', '#e8e2f5', '#e2712a', '#7fb4e6'];
    for (let i = 0; i < 28; i++) this.bf.setColorAt(i, new THREE.Color(bc[(i >> 1) % 4]));
    S.add(this.bf);
    this.ff = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3)),
      new THREE.PointsMaterial({
        map: this.soft,
        color: new THREE.Color(1.6, 2, 0.6),
        size: 0.42,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    this.ff.frustumCulled = false;
    S.add(this.ff);
  }
  animalTick(dt, t, N) {
    const m = this.W.me,
      far = Math.hypot(m.x - 80, m.z - 33) > 95;
    for (const a of this.cows) {
      a.g.visible = !far;
      if (far) continue;
      if ((a.w -= dt) < 0) {
        a.w = 3 + Math.random() * 6;
        a.go = Math.random() < 0.55;
        const h = Math.atan2(79 - a.x, 33 - a.z);
        a.a = Math.hypot(a.x - 79, a.z - 33) > 5 ? h : a.a + (Math.random() - 0.5) * 2.4;
        if (Math.random() < 0.18) this.sfx(a.c ? 'moo' : 'baa', a.x, a.z, 26);
      }
      a.v = lerp(a.v, a.go && Math.hypot(m.x - a.x, m.z - a.z) > 1.8 ? 0.55 : 0, 0.05);
      a.x += Math.sin(a.a) * a.v * dt;
      a.z += Math.cos(a.a) * a.v * dt;
      a.g.position.set(a.x, land(a.x, a.z) + Math.abs(Math.sin(t * 5.5)) * a.v * 0.03, a.z);
      a.g.rotation.y += wrap(a.a - a.g.rotation.y) * 0.04;
      // parada, agacha la cabeza y pasta; de vez en cuando la levanta y mira
      a.come = lerp(
        a.come || 0,
        a.go || a.v > 0.1 || Math.sin(t * 0.23 + a.r * 9 + this.cows.indexOf(a) * 1.9) > 0.55 ? 0 : 1,
        0.035,
      );
      a.g.paso(t + this.cows.indexOf(a) * 1.7, Math.min(1, a.v / 0.5), a.come);
    }
    for (const d of this.ducks) {
      if (d.lead === d.i) {
        d.a += Math.sin(t * 0.3 + d.i) * 0.3 * dt;
        const x = d.x + Math.sin(d.a) * 3,
          z = d.z + Math.cos(d.a) * 3;
        if (land(x, z) > -0.5 || onDeck(x, z)) d.a += 2.2 * dt;
        const near = Math.hypot(m.x - d.x, m.z - d.z) < 5;
        const v = near ? 2 : 0.6;
        if (near) d.a += wrap(Math.atan2(d.x - m.x, d.z - m.z) - d.a) * dt * 2;
        const nx = d.x + Math.sin(d.a) * v * dt,
          nz = d.z + Math.cos(d.a) * v * dt;
        if (land(nx, nz) < -0.2 && !onDeck(nx, nz)) {
          d.x = nx;
          d.z = nz;
        }
        if (Math.random() < dt * 0.04) this.sfx('quack', d.x, d.z, 26);
      } else {
        const L = this.ducks[d.i - 1],
          dx = L.x - d.x,
          dz = L.z - d.z,
          q = Math.hypot(dx, dz);
        if (q > 0.62) {
          d.a = Math.atan2(dx, dz);
          const v = Math.min(3, q * 1.4) * dt;
          d.x += (dx / q) * v;
          d.z += (dz / q) * v;
        }
      }
      d.g.position.set(d.x, 0.02 + Math.sin(t * 2.2 + d.i) * 0.025, d.z);
      d.g.rotation.y += wrap(d.a - d.g.rotation.y) * 0.08;
    }
    this.B.forEach((b, i) => {
      const a = t * 0.09 * (b.f ? 1 : -0.8) + b.f * 2,
        R = b.f ? 60 : 42,
        cx = b.f ? 0 : 30,
        cz = b.f ? 10 : 100,
        y = (b.f ? 30 : 13) + Math.sin(t * 0.3 + b.f) * 3,
        h = a + (b.f ? 0 : Math.PI),
        fl = Math.sin(t * 9 + b.p) * 0.6;
      P0.set(cx + Math.sin(a) * R + b.o[0], y + b.o[1], cz + Math.cos(a) * R + b.o[2]);
      for (const k of [0, 1]) {
        Q.setFromEuler(E.set(0, h + Math.PI / 2, 0));
        this.bw.setMatrixAt(
          i * 2 + k,
          M4.compose(
            P0,
            Q.multiply(new THREE.Quaternion().setFromEuler(E.set(0, 0, k ? Math.PI - fl : fl))),
            S0.setScalar(N > 0.7 ? 0 : 1),
          ),
        );
      }
    });
    this.bw.instanceMatrix.needsUpdate = true;
    const day = N < 0.5;
    this.bf.visible = day;
    if (day) {
      for (let i = 0; i < 14; i++) {
        const k = i * 7.3,
          x = m.x + ((((k * 13.7 - m.x) % 30) + 30) % 30) - 15 + Math.sin(t * 0.7 + k) * 1.4,
          z = m.z + ((((k * 7.1 - m.z) % 30) + 30) % 30) - 15 + Math.cos(t * 0.6 + k) * 1.4,
          y = Math.max(land(x, z), 0) + 0.8 + Math.sin(t * 1.9 + k) * 0.35,
          f = Math.sin(t * 16 + k) * 1.1;
        for (const s of [0, 1]) {
          Q.setFromEuler(E.set(-1.2, t * 0.5 + k, 0));
          this.bf.setMatrixAt(
            i * 2 + s,
            M4.compose(P0.set(x, y, z), Q.multiply(new THREE.Quaternion().setFromEuler(E.set(0, s ? Math.PI - f : f, 0))), one),
          );
        }
      }
      this.bf.instanceMatrix.needsUpdate = true;
    }
    this.ff.visible = !day;
    if (!day) {
      const P = this.ff.geometry.attributes.position;
      for (let i = 0; i < 90; i++) {
        const k = i * 5.17,
          x = m.x + ((((k * 13.7 - m.x) % 44) + 44) % 44) - 22 + Math.sin(t * 0.5 + k) * 1.6,
          z = m.z + ((((k * 9.31 - m.z) % 44) + 44) % 44) - 22 + Math.cos(t * 0.43 + k) * 1.6,
          g = nearestCheap(x, z);
        P.setXYZ(i, x, g && Math.sin(t * 1.3 + k * 2) > 0 ? Math.max(land(x, z), 0) + 0.7 + Math.sin(t * 0.9 + k) * 0.5 : -50, z);
      }
      P.needsUpdate = true;
    }
  }

  // ───── cielo ─────
  sky() {
    const g = new THREE.IcosahedronGeometry(1, 2),
      n = 16,
      L = [
        [0, 0, 0, 1],
        [1.1, -0.12, 0.2, 0.75],
        [-1.1, -0.1, -0.1, 0.8],
        [0.5, 0.4, -0.2, 0.7],
        [-0.45, 0.32, 0.25, 0.65],
        [2, -0.25, 0, 0.45],
        [-1.95, -0.25, 0.1, 0.5],
      ];
    this.cm = new THREE.MeshStandardMaterial({ color: '#fff4e6', roughness: 1, emissive: '#ffcfa0', emissiveIntensity: 0.18 });
    this.cl = new THREE.InstancedMesh(g, this.cm, n * L.length);
    this.cl.frustumCulled = false;
    this.S.add(this.cl);
    this.CL = Array.from({ length: n }, (_, i) => ({
      x: ((i * 97) % 440) - 220,
      y: 52 + ((i * 31) % 34),
      z: ((i * 173) % 400) - 190,
      s: 6 + ((i * 7) % 7),
      v: 0.7 + (i % 4) * 0.2,
    }));
    this.cL = L;
    const cs = ['#c7362c', '#f4ead6'],
      b = group();
    for (let i = 0; i < 12; i++) {
      const q = new THREE.Mesh(new THREE.SphereGeometry(4.2, 3, 16, (i * tau) / 12, tau / 12), col(cs[i % 2], 0.6));
      q.scale.y = 1.12;
      q.position.y = 8;
      b.add(q);
    }
    this.bb = glow('#ffb060', 0.5);
    b.add(
      cyl(1.4, 0.8, 1.8, col('#c7362c', 0.6), 0, 2.4, 0, 14),
      box(1.3, 0.95, 1.3, C.wood, 0, 0, 0),
      sphere(0.2, this.bb, 0, 1.9, 0, 8),
      [
        [-0.55, -0.55],
        [0.55, -0.55],
        [-0.55, 0.55],
        [0.55, 0.55],
      ].map(([x, z]) =>
        tube(
          [
            [x, 0.9, z],
            [x * 1.6, 2.7, z * 1.6],
          ],
          0.025,
          C.dark,
          1,
        ),
      ),
    );
    bake(b);
    this.bal = b;
    this.S.add(b);
  }
  skyTick(dt, t, N) {
    this.cm.color.setRGB(lerp(1, 0.1, N), lerp(0.9, 0.13, N), lerp(0.82, 0.24, N));
    this.cm.emissiveIntensity = lerp(0.22, 0.0, N);
    let k = 0;
    for (const c of this.CL) {
      c.x += c.v * dt;
      if (c.x > 230) c.x = -230;
      for (const [x, y, z, s] of this.cL)
        this.cl.setMatrixAt(
          k++,
          M4.compose(
            P0.set(c.x + x * c.s, c.y + y * c.s, c.z + z * c.s),
            Q.identity(),
            S0.set(s * c.s, s * c.s * 0.55, s * c.s * 0.8),
          ),
        );
    }
    this.cl.instanceMatrix.needsUpdate = true;
    const a = t * 0.02 + 1;
    this.bal.position.set(Math.cos(a) * 70, 42 + Math.sin(t * 0.17) * 3, 60 + Math.sin(a) * 55);
    this.bal.rotation.y = t * 0.05;
    this.bb.emissiveIntensity = Math.sin(t * 0.6) > 0.5 ? 6 : 0.6;
  }

  // ───── cosas que mueve el pueblo ─────
  sceneTick(dt, t, N) {
    const W = this.W,
      on = W.lampT || N < 0.4;
    W.rotors.forEach((r, i) => {
      r.rotation.z -= dt * (0.9 - i * 0.14);
    });
    W.beam.rotation.y = t * 0.55;
    W.beam.visible = N > 0.3;
    W.wv = lerp(W.wv ?? 0.13, on ? 0.13 : 0, 1 - Math.exp(-dt));
    W.wa = (W.wa || 0) + W.wv * dt;
    const [wx, wy, wz, R] = W.wheelAt;
    W.wheel.rotation.z = W.wa;
    W.cabs.forEach((g, i) => {
      const a = W.wa + (i / 10) * tau;
      g.position.set(wx + Math.cos(a) * R, wy + Math.sin(a) * R, wz);
      g.rotation.z = Math.sin(t * 1.1 + i) * 0.05;
    });
    const c = (this._cc ||= new THREE.Color());
    if ((this.rt = (this.rt || 0) - dt) < 0) {
      this.rt = 0.08;
      for (let i = 0; i < 60; i++)
        W.rim.setColorAt(
          i,
          c
            .setHSL(((i / 60) * 2 + t * 0.12) % 1, 0.8, 0.6)
            .multiplyScalar(0.35 + (W.LK || 0) * (Math.sin(i * 0.8 - t * 5) > 0 ? 2.4 : 0.8)),
        );
      W.rim.instanceColor.needsUpdate = true;
    }
    W.balloons.rotation.z = Math.sin(t * 0.9) * 0.06;
    W.balloons.rotation.x = Math.cos(t * 0.7) * 0.05;
    W.swans.forEach((g, i) => {
      if (g.ridden) return;
      g.position.y = 0.1 + Math.sin(t * 1.2 + i) * 0.04;
      g.rotation.z = Math.sin(t * 0.9 + i) * 0.03;
    });
    W.fire.children.forEach((q, i) => {
      q.scale.set(1, 0.8 + Math.sin(t * (9 + i) + i) * 0.3, 1);
    });
    W.pigeon.rotation.y = Math.sin(t * 0.5) > 0 ? 0.6 : -0.8;
    W.pigeon.children[1].position.z = 0.08 + Math.max(0, Math.sin(t * 5)) * 0.025;
    W.mist.forEach((s, i) => {
      const a = (t * 0.35 + i / 12) % 1;
      s.position.set(W.fall[0] + (((i * 37) % 13) - 6) * 0.42, W.fall[1] + a * 3, W.fall[2] + Math.sin(i * 5) * 1.2);
      s.scale.setScalar(1.6 + a * 3);
    });
    W.mistM.opacity = lerp(0.34, 0.07, N);
    // balón
    const b = W.bp,
      m = W.me;
    b.vy -= 13 * dt;
    const f = Math.exp(-dt * (b.y - 0.3 < ground(b.x, b.z) + 0.05 ? 0.75 : 0.05));
    b.vx *= f;
    b.vz *= f;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.y += b.vy * dt;
    const g = ground(b.x, b.z);
    if (b.y < g + 0.3) {
      b.y = g + 0.3;
      b.vy = b.vy < -1.5 ? -b.vy * 0.55 : 0;
      const sx = land(b.x + 0.5, b.z) - land(b.x - 0.5, b.z),
        sz = land(b.x, b.z + 0.5) - land(b.x, b.z - 0.5);
      if (Math.hypot(sx, sz) > 0.06) {
        b.vx -= sx * 6 * dt;
        b.vz -= sz * 6 * dt;
      }
    }
    const dx = b.x - m.x,
      dz = b.z - m.z,
      d = Math.hypot(dx, dz) || 0.01;
    if (W.walk && !W.mode && d < 0.75 + (m.ride ? 0.3 : 0) && Math.abs(b.y - m.y) < 1.4) {
      const v = 2.5 + Math.abs(m.v) * 1.5;
      b.vx = ((dx / d) * 0.35 + Math.sin(m.yaw) * 0.65) * v;
      b.vz = ((dz / d) * 0.35 + Math.cos(m.yaw) * 0.65) * v;
      b.vy = Math.max(b.vy, Math.abs(m.v) * 0.55);
      if (!(this.kt > t - 0.3)) {
        this.kt = t;
        W.cb?.sfx?.('kick', 1);
        W.cb?.kick?.();
      }
    }
    const wt = water(b.x, b.z);
    if (Math.hypot(b.x + 24, b.z - 67.8) > 34 || wt !== null || (b.gt && t > b.gt))
      Object.assign(b, { x: -24, z: 67.8, y: 5, vx: 0, vy: 0, vz: 0, gt: 0 });
    if (
      !b.gt &&
      Math.abs(b.z - 67.8) < 2.1 &&
      b.y < g + 2.2 &&
      (b.x > W.goals[1] || b.x < W.goals[0]) &&
      Math.abs(b.x + 24) < 9.6
    ) {
      b.gt = t + 2.2;
      b.vx *= 0.2;
      b.vz *= 0.2;
      W.cb?.goal?.();
    }
    W.ball.position.set(b.x, b.y, b.z);
    W.ball.rotation.x += (b.vz * dt) / 0.3;
    W.ball.rotation.z -= (b.vx * dt) / 0.3;
    for (const c of W.CIR) {
      const x = b.x - c[0],
        z = b.z - c[1],
        q = Math.hypot(x, z);
      if (q < c[2] + 0.3 && q > 0.01) {
        b.x = c[0] + (x / q) * (c[2] + 0.3);
        b.z = c[1] + (z / q) * (c[2] + 0.3);
        b.vx = (x / q) * 2;
        b.vz = (z / q) * 2;
      }
    }
    if (this.bk > 0) {
      this.bo.position.set(4.8, this.bk === 2 ? -0.12 + Math.sin(t * 24) * 0.1 : 0.04 + Math.sin(t * 2) * 0.04, 95);
      if (this.bk === 2 && Math.random() < 0.3) this.burst(4.8, 0.1, 95, '#cfeaff', 2);
    }
    if (this.ap) {
      this.ap.v += 13 * dt;
      W.apple.position.y -= this.ap.v * dt;
      if (W.apple.position.y < W.appleY[1]) {
        W.apple.position.y = W.appleY[1];
        if (this.ap.v > 2) {
          this.ap.v *= -0.35;
        } else {
          const f = this.ap.f;
          this.ap = null;
          f();
        }
      }
    }
  }
  /** Boya de pesca: 0 fuera, 1 esperando, 2 pica. */
  bob(k) {
    if (!this.bo) {
      this.bo = group(
        sphere(0.16, col('#c7362c', 0.4), 0, 0.05, 0, 12),
        cyl(0.165, 0.165, 0.05, C.white, 0, 0, 0, 14),
        cyl(0.02, 0.02, 0.3, C.white, 0, 0.18, 0, 6),
      );
      this.ln = tube(
        [
          [5.1, 2.9, 89],
          [5, 1.4, 92],
          [4.8, 0.2, 95],
        ],
        0.012,
        C.white,
        10,
      );
      this.rod = tube(
        [
          [4.35, 1.75, 86.7],
          [4.8, 2.5, 88],
          [5.1, 2.9, 89],
        ],
        0.03,
        C.wood,
        6,
      );
      this.S.add(this.bo, this.ln, this.rod);
    }
    this.bk = k;
    this.bo.visible = this.ln.visible = k > 0;
    this.rod.visible = k >= 0;
  }
  apple(f) {
    this.W.apple.position.y = this.W.appleY[0];
    this.ap = { v: 0, f };
  }

  // ───── chispas y cromos ─────
  finds() {
    // Bytes sueltos: monedas de oro acuñadas. Ocho puntos alrededor, uno por bit, y el 01 en relieve.
    const g = moneda(),
      cara = canvasTex(256, 256, x => {
        const c = 128,
          disco = (r, a, b) => {
            const q = x.createLinearGradient(c - r * 0.7, c - r * 0.7, c + r * 0.7, c + r * 0.7);
            q.addColorStop(0, a);
            q.addColorStop(1, b);
            x.fillStyle = q;
            x.beginPath();
            x.arc(c, c, r, 0, 7);
            x.fill();
          };
        x.fillStyle = '#e39a24';
        x.fillRect(0, 0, 256, 256);
        disco(128, '#ffe08a', '#d98a1c');
        // el campo, hundido: la sombra va al revés que en el borde
        disco(103, '#a85f10', '#ffe9a6');
        disco(99, '#f7b63a', '#eda42c');
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8,
            u = c + Math.cos(a) * 82,
            v = c + Math.sin(a) * 82;
          for (const [d, q] of [
            [2.5, '#9c560c'],
            [-2, '#fff0b4'],
            [0, '#ffd25e'],
          ]) {
            x.fillStyle = q;
            x.beginPath();
            x.arc(u + d, v + d, 7.5, 0, 7);
            x.fill();
          }
        }
        x.font = '700 112px "Barlow Condensed"';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        for (const [d, q] of [
          [4, '#8a4a08'],
          [-3, '#fff3c0'],
          [0, '#ffd564'],
        ]) {
          x.fillStyle = q;
          x.fillText('01', c + d, c + 6 + d);
        }
      });
    this.sp = SPARKS.map(([x, z, h], i) => ({ i, x, z, y: Math.max(ground(x, z), 0) + 0.95 + (h || 0), on: true }));
    this.si = new THREE.InstancedMesh(
      g,
      [
        new THREE.MeshStandardMaterial({
          color: '#f0a62e',
          emissive: '#b8660c',
          emissiveIntensity: 0.55,
          roughness: 0.28,
          metalness: 0.35,
        }),
        new THREE.MeshStandardMaterial({
          map: cara,
          emissive: '#fff',
          emissiveMap: cara,
          emissiveIntensity: 0.32,
          roughness: 0.3,
          metalness: 0.2,
        }),
      ],
      this.sp.length,
    );
    this.si.frustumCulled = false;
    this.S.add(this.si);
    const back = canvasTex(128, 176, x => {
        x.fillStyle = '#f4ead6';
        x.fillRect(0, 0, 128, 176);
        x.fillStyle = '#1f5f9e';
        x.fillRect(8, 8, 112, 160);
        x.fillStyle = '#ffc06a';
        x.beginPath();
        [
          [70, 30],
          [36, 94],
          [60, 94],
          [50, 148],
          [96, 78],
          [68, 78],
        ].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
        x.fill();
      }),
      cm = new THREE.MeshStandardMaterial({
        map: back,
        roughness: 0.5,
        emissive: '#fff',
        emissiveMap: back,
        emissiveIntensity: 0.5,
      }),
      hm = new THREE.SpriteMaterial({ map: this.soft, color: '#6fdcff', transparent: true, opacity: 0.55, depthWrite: false });
    this.cd = CARDS.map((c, i) => {
      if (c.stop) {
        const s = this.W.stops[c.stop];
        c.x = s.px;
        c.z = s.pz + 2.6;
      }
      const o = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.03), cm),
        h = new THREE.Sprite(hm),
        y = Math.max(ground(c.x, c.z), 0) + 0.95 + (c.h || 0);
      h.scale.setScalar(1.7);
      const q = group(o, h);
      q.position.set(c.x, y, c.z);
      this.S.add(q);
      return { i, x: c.x, z: c.z, y, on: true, o: q, m: o };
    });
  }
  /** Marca lo ya recogido (listas de índices de la partida). */
  taken(sp, cd) {
    for (const s of this.sp) s.on = !sp.includes(s.i);
    for (const c of this.cd) {
      c.on = !cd.includes(c.i);
      c.o.visible = c.on;
    }
  }
  findTick(t) {
    const m = this.W.me,
      can = this.W.walk && !this.W.frozen && this.W.mode?.k !== 'noria',
      my = this.W.mode?.cam ? this.W.mode.cam()[1] : m.y + 1;
    let k = 0;
    for (const s of this.sp) {
      const d = s.on ? Math.hypot(s.x - m.x, s.z - m.z) : 99;
      if (can && d < 1.15 && Math.abs(s.y - my) < 1.8) {
        s.on = false;
        this.burst(s.x, s.y, s.z, '#ffc04a', 9);
        this.W.cb?.spark?.(s.i);
      }
      M4.compose(
        P0.set(s.x, s.y + Math.sin(t * 2.2 + s.i) * 0.1, s.z),
        Q.setFromAxisAngle(UP, t * 2 + s.i),
        S0.setScalar(s.on && !this.W.shot && !this.W.toma ? 0.86 : 0),
      );
      this.si.setMatrixAt(k++, M4);
    }
    this.si.instanceMatrix.needsUpdate = true;
    for (const c of this.cd)
      if (c.on) {
        c.m.rotation.y = t * 1.6;
        c.o.position.y = c.y + Math.sin(t * 1.8 + c.i) * 0.12;
        if (can && !this.rc && Math.hypot(c.x - m.x, c.z - m.z) < 1.3 && Math.abs(c.y - my) < 2.2) {
          c.on = false;
          c.o.visible = false;
          this.burst(c.x, c.y, c.z, '#6fdcff', 18);
          this.W.cb?.card?.(c.i);
        }
      }
  }

  // ───── partículas y fuegos artificiales ─────
  fx() {
    const n = 700,
      g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-99), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.pp = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        map: this.soft,
        size: 0.42,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    this.pp.frustumCulled = false;
    this.S.add(this.pp);
    this.pa = [];
    this.pn = n;
    const d = new THREE.SpriteMaterial({ map: this.soft, color: '#c9b391', transparent: true, depthWrite: false, opacity: 0.5 });
    this.du = Array.from({ length: 22 }, () => {
      const s = new THREE.Sprite(d.clone());
      s.visible = false;
      this.S.add(s);
      return s;
    });
    this.di = 0;
    const G = new THREE.PointsMaterial({
        map: this.soft,
        size: 2.6,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        fog: false,
      }),
      h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1400 * 3).fill(-99), 3));
    h.setAttribute('color', new THREE.BufferAttribute(new Float32Array(1400 * 3), 3));
    this.fw = new THREE.Points(h, G);
    this.fw.frustumCulled = false;
    this.S.add(this.fw);
    this.fp = [];
    this.fire = 0;
  }
  burst(x, y, z, c, n = 10) {
    const q = new THREE.Color(c);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * tau,
        u = Math.random() * 2 - 0.4,
        v = 1.2 + Math.random() * 2.4;
      this.pa.push({
        x,
        y,
        z,
        vx: Math.cos(a) * v,
        vy: u * 2 + 1.2,
        vz: Math.sin(a) * v,
        l: 0.5 + Math.random() * 0.4,
        t: 0,
        c: q,
        g: 6,
      });
    }
  }
  dust(x, y, z, n = 3) {
    for (let i = 0; i < n; i++) {
      const s = this.du[this.di++ % this.du.length];
      s.visible = true;
      s.t = 0;
      s.position.set(x + (Math.random() - 0.5) * 0.7, y + 0.15, z + (Math.random() - 0.5) * 0.7);
    }
  }
  partTick(dt, t) {
    const m = this.W.me;
    if (this.W.trailC && m.ride && Math.abs(m.v) > 3 && !m.air) {
      const c = this.W.trailC === 'arco' ? new THREE.Color().setHSL((t * 0.5) % 1, 0.9, 0.6) : new THREE.Color(this.W.trailC);
      for (let i = 0; i < 2; i++)
        this.pa.push({
          x: m.x - Math.sin(m.yaw) * 0.9 + (Math.random() - 0.5) * 0.2,
          y: m.y + 0.25 + Math.random() * 0.2,
          z: m.z - Math.cos(m.yaw) * 0.9,
          vx: 0,
          vy: 0.4,
          vz: 0,
          l: 0.9,
          t: 0,
          c,
          g: 0,
        });
    }
    if (this.pa.length > this.pn) this.pa.splice(0, this.pa.length - this.pn);
    const P = this.pp.geometry.attributes.position,
      K = this.pp.geometry.attributes.color;
    this.pa = this.pa.filter(p => (p.t += dt) < p.l);
    for (let i = 0; i < this.pn; i++) {
      const p = this.pa[i];
      if (!p) {
        if (P.getY(i) < -90) break;
        P.setY(i, -99);
        continue;
      }
      p.vy -= p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const k = (1 - p.t / p.l) * 1.6;
      P.setXYZ(i, p.x, p.y, p.z);
      K.setXYZ(i, p.c.r * k, p.c.g * k, p.c.b * k);
    }
    P.needsUpdate = K.needsUpdate = true;
    for (const s of this.du)
      if (s.visible) {
        s.t += dt * 1.6;
        s.position.y += dt * 0.5;
        s.scale.setScalar(0.5 + s.t * 1.5);
        s.material.opacity = 0.4 * (1 - s.t);
        if (s.t > 1) s.visible = false;
      }
    if (
      m.ride === 'moto' &&
      m.v > 9 &&
      !m.air &&
      this.W.walk &&
      Math.random() < dt * 14 &&
      nearestRoad(m.x, m.z).d > nearestRoad(m.x, m.z).r.w * (nearestRoad(m.x, m.z).r.kind === 'dirt' ? 0 : 1)
    )
      this.dust(m.x - Math.sin(m.yaw), m.y, m.z - Math.cos(m.yaw), 1);
    if (this.fire > 0 || this.fp.length) {
      this.fire -= dt;
      if (this.fire > 0 && Math.random() < dt * 2.6) {
        const x = 12 + Math.random() * 60,
          z = 95 + Math.random() * 30,
          y = 28 + Math.random() * 20,
          c = new THREE.Color().setHSL(Math.random(), 0.85, 0.6),
          n = 80,
          ring = Math.random() < 0.3;
        for (let i = 0; i < n; i++) {
          const a = i * 2.4,
            u = ring ? 0 : 1 - (2 * (i + 0.5)) / n,
            r = Math.sqrt(1 - u * u),
            v = 11 + Math.random() * 2;
          this.fp.push({
            x,
            y,
            z,
            vx: Math.cos(a) * r * v,
            vy: u * v,
            vz: Math.sin(a) * r * v,
            l: 1.5 + Math.random() * 0.7,
            t: 0,
            c,
          });
        }
        this.W.cb?.sfx?.('boom', 0.7);
      }
      this.fp = this.fp.filter(p => (p.t += dt) < p.l).slice(-1400);
      const P = this.fw.geometry.attributes.position,
        K = this.fw.geometry.attributes.color,
        f = Math.exp(-dt * 1.6);
      for (let i = 0; i < 1400; i++) {
        const p = this.fp[i];
        if (!p) {
          P.setY(i, -99);
          continue;
        }
        p.vx *= f;
        p.vz *= f;
        p.vy = p.vy * f - 3 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const k = (1 - p.t / p.l) * 2.4 * (p.t > 1 ? 0.5 + Math.random() : 1);
        P.setXYZ(i, p.x, p.y, p.z);
        K.setXYZ(i, p.c.r * k, p.c.g * k, p.c.b * k);
      }
      P.needsUpdate = K.needsUpdate = true;
    }
  }
  fireworks(s = 40) {
    this.fire = s;
  }

  // ───── carreras: arcos por los que hay que pasar ─────
  raceStart(pts, laps, done) {
    this.raceEnd();
    const mk = c => {
      const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, toneMapped: false }),
        g = new THREE.Group(),
        a = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.16, 8, 28, Math.PI), m);
      a.position.y = 0.7;
      g.add(
        a,
        ...[-1, 1].map(k => {
          const q = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 8), m);
          q.position.set(k * 2.7, 0, 0);
          return q;
        }),
      );
      this.S.add(g);
      return g;
    };
    this.rc = {
      pts,
      n: pts.length * laps,
      i: 0,
      a: mk(new THREE.Color(2, 1.1, 0.3)),
      b: mk(new THREE.Color(0.35, 0.8, 1.1)),
      done,
      laps,
    };
    this.raceDraw();
  }
  raceDraw() {
    const r = this.rc,
      put = (g, i) => {
        g.visible = i < r.n;
        if (!g.visible) return;
        const p = r.pts[i % r.pts.length],
          q = r.pts[(i + 1) % r.pts.length],
          o = r.pts[(i - 1 + r.pts.length) % r.pts.length];
        g.position.set(p[0], ground(p[0], p[1]), p[1]);
        g.rotation.y = p[2] ?? Math.atan2(q[0] - o[0], q[1] - o[1]);
      };
    put(r.a, r.i);
    put(r.b, r.i + 1);
  }
  raceTick(t) {
    const r = this.rc;
    if (!r) return;
    const m = this.W.me,
      p = r.pts[r.i % r.pts.length];
    r.a.scale.setScalar(1 + Math.sin(t * 5) * 0.03);
    if (Math.hypot(p[0] - m.x, p[1] - m.z) < 3.1) {
      this.burst(p[0], m.y + 1.5, p[1], '#ffc04a', 12);
      r.i++;
      this.W.cb?.sfx?.('gate', 1);
      if (r.i >= r.n) {
        const d = r.done;
        this.raceEnd();
        d();
      } else this.raceDraw();
    }
  }
  raceEnd() {
    if (this.rc) {
      this.S.remove(this.rc.a, this.rc.b);
      this.rc = null;
    }
  }

  // ───── subirse a cosas ─────
  seat(x, y, z, yaw, k = 1) {
    const W = this.W,
      m = W.me,
      h = W.hero,
      P = h.parts;
    m.x = x;
    m.z = z;
    m.y = y;
    m.yaw = yaw;
    m.v = 0;
    h.position.set(x, y, z);
    h.rotation.set(0, yaw, 0);
    h.scale.setScalar(1);
    P.body.position.set(0, 0, 0);
    P.body.rotation.x = 0;
    P.L.rotation.x = P.R.rotation.x = -1.35;
    P.A.rotation.x = P.B.rotation.x = -0.7;
    W.torch.intensity = 0;
    W.dest.visible = false;
    if (performance.now() - (W.dragT || 0) > 2500) W.cy += wrap(yaw + k * 0.55 - W.cy) * 0.02;
  }
  off(x, z, yaw) {
    const W = this.W;
    W.mode = null;
    W.put2(x, z, yaw);
    W.cb?.mode?.(null);
  }
  board(k) {
    const W = this.W,
      L = this;
    if (W.mode) return;
    W.ride(null);
    if (k === 'tren') {
      W.cp = 0.1;
      W.mode = {
        k,
        cam: () => {
          const g = L.T[1].position,
            u = L.T[1].under,
            y = u ? land(g.x, g.z) + 3 : g.y + 2.6;
          L.cyy = lerp(L.cyy ?? y, y, 0.06);
          return [g.x, L.cyy, g.z, 4];
        },
        can: () => L.stop >= 0,
        label: () => `Bajar en ${W.stops[L.stop]?.name}`,
        tick: () => {
          const g = L.T[1];
          L.seat(
            g.position.x - Math.sin(g.rotation.y) * 0.2,
            g.position.y + 0.96,
            g.position.z - Math.cos(g.rotation.y) * 0.2,
            g.rotation.y,
          );
          W.hero.visible = g.visible;
        },
        exit: () => {
          const s = W.stops[L.stop];
          W.hero.visible = true;
          L.cyy = undefined;
          L.off(s.i === W.stops[0].i ? 3.6 : s.px, s.i === W.stops[0].i ? 55.4 : s.pz, 0);
        },
      };
    }
    if (k === 'noria') {
      let i = 0,
        b = 9;
      W.cabs.forEach((g, j) => {
        const d = g.position.y - 0;
        if (d < b || j === 0) {
          b = d;
          i = j;
        }
      });
      const a0 = W.wa;
      W.mode = {
        k,
        cam: () => {
          const g = W.cabs[i].position;
          return [g.x, g.y - 0.5, g.z, 3.2];
        },
        can: () => W.wa - a0 > 0.5,
        label: () => 'Bajarse de la noria',
        tick: dt => {
          const g = W.cabs[i].position;
          W.wa += dt * 0.09;
          // sentado en el banco de atrás, mirando al pueblo
          L.seat(g.x, g.y - 1.93, g.z + 0.45, Math.PI, 0);
          if (W.wa - a0 > tau) W.mode.exit(true);
        },
        exit: full => {
          L.off(34, 86.5, Math.PI);
          if (full) W.cb?.noria?.();
        },
      };
      W.cy = 0;
      W.dragT = 0;
    }
    if (k === 'barca') {
      const g = W.swans[0],
        A = [69.4, 100.6],
        Z = [53.6, 91.6];
      g.ridden = true;
      [g.position.x, g.position.z] = A;
      const y = Math.atan2(Z[0] - A[0], Z[1] - A[1]),
        D = Math.hypot(Z[0] - A[0], Z[1] - A[1]);
      let s = 0,
        v = 0;
      W.mode = {
        k,
        cam: () => [g.position.x, 1.6, g.position.z, 3],
        can: () => false,
        label: () => '',
        tick: dt => {
          v = lerp(v, s > D - 4 ? 1.6 : 5.2, 1 - Math.exp(-dt * 1.4));
          s += v * dt;
          g.position.set(lerp(A[0], Z[0], s / D), 0.1 + Math.sin(L.t * 1.4) * 0.05, lerp(A[1], Z[1], s / D));
          g.rotation.set(0, y, 0);
          L.seat(g.position.x, 0.12, g.position.z, y, 0);
          L.wk = (L.wk || 0) + v * dt;
          if (L.wk > 1.4) {
            L.wk = 0;
            W.cb?.sfx?.('splash', 0.25);
          }
          if (s >= D) W.mode.exit();
        },
        exit: () => {
          g.ridden = false;
          [g.position.x, g.position.z, g.rotation.y] = g.home;
          L.off(48.6, 91.2, -1.57);
        },
      };
    }
    if (k === 'cisne') {
      const g = W.swans[0];
      g.ridden = true;
      let v = 0,
        y = g.rotation.y,
        far = 0;
      W.mode = {
        k,
        cam: () => [g.position.x, 1.6, g.position.z, 3],
        can: () =>
          Math.hypot(g.position.x - g.home[0], g.position.z - g.home[1]) < 5 ||
          Math.hypot(g.position.x - 74, g.position.z - 104) < 9,
        label: () => (Math.hypot(g.position.x - 74, g.position.z - 104) < 9 ? 'Desembarcar en la isla' : 'Bajarse de la barca'),
        tick: (dt, on, K) => {
          let fx = 0,
            fz = 0;
          if (on) {
            fx = (K.has('d') || K.has('arrowright') ? 1 : 0) - (K.has('a') || K.has('arrowleft') ? 1 : 0);
            fz = (K.has('w') || K.has('arrowup') ? 1 : 0) - (K.has('s') || K.has('arrowdown') ? 1 : 0);
            if (W.joy) {
              fx = W.joy.x;
              fz = -W.joy.y;
            }
          }
          v = lerp(v, fz > 0 ? 4.6 : fz < 0 ? -1.2 : 0, 1 - Math.exp(-dt * 0.9));
          y -= fx * dt * (0.5 + Math.abs(v) * 0.2);
          const nx = g.position.x + Math.sin(y) * v * dt,
            nz = g.position.z + Math.cos(y) * v * dt,
            ok = (x, z) => land(x, z) < -0.45 && !onDeck(x, z);
          if (ok(nx + Math.sin(y) * 1.3, nz + Math.cos(y) * 1.3) || (v < 0 && ok(nx, nz))) {
            g.position.x = nx;
            g.position.z = nz;
          } else v *= -0.3;
          g.position.y = 0.1 + Math.sin(L.t * 1.4) * 0.05;
          g.rotation.set(0, y, -fx * v * 0.02);
          L.seat(g.position.x, 0.12, g.position.z, y, 0);
          L.wk = (L.wk || 0) + Math.abs(v) * dt;
          if (L.wk > 1.4) {
            L.wk = 0;
            W.cb?.sfx?.('splash', 0.25);
          }
        },
        exit: () => {
          const isle = Math.hypot(g.position.x - 74, g.position.z - 104) < 9;
          g.ridden = false;
          if (isle) {
            L.off(75.5, 105.8, 1);
            W.cb?.isla?.();
          } else {
            [g.position.x, g.position.z, g.rotation.y] = g.home;
            L.off(48.6, 91.2, -1.57);
          }
        },
      };
    }
    W.cb?.mode?.(k);
  }

  update(dt, t, N) {
    this.t = t;
    this.trainTick(dt, t, N);
    this.carTick(dt, N);
    this.folkTick(dt, t);
    this.animalTick(dt, t, N);
    this.skyTick(dt, t, N);
    this.sceneTick(dt, t, N);
    this.findTick(t);
    this.raceTick(t);
    this.partTick(dt, t);
  }
}
/** Luciérnagas solo sobre hierba (ni calle ni casas). */
const nearestCheap = (x, z) => {
  const h = land(x, z);
  return h > -0.3 && h < 14;
};
