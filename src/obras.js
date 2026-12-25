// Las obras del valle: túneles, presa, torrente, sendero y refugio, El Barrizal, la glorieta del Roble y la casa del farero.
import * as THREE from 'three';
import { box, pisa, rbox, cyl, sphere, torus, tube, group, canvasTex, M, C, col, tmat, sign, gable, bench } from './build3d.js';
import { cimiento, inclina } from './posar.js';
import {
  ROADS,
  RIVER,
  RES,
  DAM,
  CIMA,
  ARROYO,
  RAIL,
  monte,
  resD,
  BOCAS,
  FONDO,
  RAMPS,
  NIEVE,
  ground,
  land,
  nearestRoad,
  perfil,
} from './terrain.js';
import { FARERO, CENTRAL, FUN } from './town.js';
import { fall } from './water.js';
import { clamp } from './util.js';
import { flor } from './flores.js';
import { RACES, plano } from './fun.js';
import { roadSign } from './drawn.js';
import { person } from './models.js';
const V3 = THREE.Vector3,
  tau = Math.PI * 2;
const hor = Object.assign(col('#b9b7ad', 0.95), { side: THREE.DoubleSide }),
  roja = col('#c7362c', 0.55),
  tierra = col('#a9825a', 1),
  nieve = col('#eef2f7', 0.9),
  madera = col('#7a4a30', 0.9),
  noche = new THREE.MeshBasicMaterial({ color: '#05070c' });

/** Malla a partir de una rejilla f(i, j) → [x, y, z]. */
function rejilla(n, m, f, mt, uv) {
  const P = [],
    U = [],
    I = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      P.push(...f(i, j));
      U.push(...(uv ? uv(i, j) : [i / n, j / m]));
      if (i < n && j < m) {
        const a = j * (n + 1) + i;
        I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, mt);
  o.castShadow = o.receiveShadow = true;
  return o;
}

// ───── túneles ─────
/** El monte encima de la boca: tierra del mismo material que el suelo, desde la albardilla hasta donde el terreno ya sube solo. */
function lomo(W, b, w) {
  const { mt, paint } = W.tierra,
    s = Math.sin(b.yaw),
    c = Math.cos(b.yaw),
    A = w + 1.1,
    nx = Math.round(A * 2.5),
    nz = 15,
    P = [],
    N = [],
    K = [],
    I = [],
    // u: a lo ancho · d: hacia dentro del monte
    alt = (u, d) => {
      const x = b.x + c * u - s * d,
        z = b.z - s * u - c * d,
        t = land(x, z),
        m = monte(b, Math.abs(u), d, resD(x, z));
      return [x, Math.max(m, t < m + 3 ? t : m) + 0.05, z];
    };
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const u = (i / nx - 0.5) * 2 * A,
        d = 0.42 + (j / nz) * 5.4,
        p = alt(u, d),
        a = alt(u + 0.3, d),
        q = alt(u, d + 0.3),
        n = new V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).cross(new V3(a[0] - p[0], a[1] - p[1], a[2] - p[2])).normalize();
      // por los bordes se mete bajo el terreno, que ahí ya tiene su altura
      p[1] -=
        Math.max(0, Math.abs(u) - w - 0.05) * 1.3 +
        Math.max(0, d - 5) * 1.2 +
        clamp((Math.abs(u) - w) * 2.5) * Math.max(0, 1.6 - d) * 1.2;
      if (n.y < 0) n.negate();
      P.push(...p);
      N.push(n.x, n.y, n.z);
      const k = paint(p[0], p[2], p[1], n.y);
      K.push(k.r, k.g, k.b);
      if (i < nx && j < nz) {
        const v = j * (nx + 1) + i;
        I.push(v, v + 1, v + nx + 1, v + 1, v + nx + 2, v + nx + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  g.setIndex(I);
  const o = new THREE.Mesh(g, mt);
  o.castShadow = o.receiveShadow = true;
  o.userData.apoyado = true;
  W.scene.add(o);
}
/** Boca de túnel de fábrica, metida en el monte: arco de dovelas, bóveda, aletas a los lados y remate. */
export function tuneles(W) {
  const piedra = tmat('brick', '#a39c90');
  for (const b of BOCAS) {
    const { r, h } = b,
      w = r + 2.6,
      H = h + 2.4,
      a0 = h - r;
    const sh = new THREE.Shape();
    sh.moveTo(-w, -2.5);
    sh.lineTo(-r, -2.5);
    sh.lineTo(-r, a0);
    sh.absarc(0, a0, r, Math.PI, 0, true);
    sh.lineTo(r, -2.5);
    sh.lineTo(w, -2.5);
    sh.lineTo(w, H);
    sh.lineTo(-w, H);
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, curveSegments: 20 }), piedra);
    f.castShadow = f.receiveShadow = true;
    f.position.z = -2.6;
    const g = group(
      f,
      // albardilla: solo el canto del muro; por detrás ya es monte
      box(w * 2 + 0.5, 0.36, 0.95, C.curb, 0, H - 0.04, 0.02),
      box(w * 2 + 0.16, 0.22, 0.3, C.curb, 0, H - 0.75, 0.42),
    );
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(r * 2 + 0.2, h + 1), noche);
    bk.position.set(0, h / 2 - 0.2, -2.5);
    g.add(bk);
    // sombra que se cierra hacia dentro
    const so = new THREE.Mesh(
      new THREE.PlaneGeometry(r * 2, h),
      new THREE.MeshBasicMaterial({ color: '#05070c', transparent: true, opacity: 0.55, depthWrite: false }),
    );
    so.position.set(0, h / 2, -1.5);
    so.userData.live = true;
    g.add(so);
    const N = 13;
    for (let i = 0; i < N; i++) {
      const a = (i / (N - 1)) * Math.PI,
        c = i === (N - 1) / 2,
        d = box(0.62 * (r / 3.2), c ? 1.05 : 0.72, c ? 0.42 : 0.3 + (i % 2) * 0.04, i % 2 ? C.curb : C.side, 0, -0.36, 0),
        q = group(d);
      q.position.set(Math.cos(a) * (r + 0.34), a0 + Math.sin(a) * (r + 0.34), 0.45);
      q.rotation.z = a - Math.PI / 2;
      g.add(q);
    }
    for (const k of [-1, 1]) {
      for (let i = 0; i < Math.ceil((a0 + 0.2) / 0.62); i++)
        g.add(
          box(0.75 + (i % 2) * 0.02, 0.58, 0.26 + (i % 2) * 0.03, i % 2 ? C.curb : C.side, k * (r + 0.34), i * 0.62 - 0.5, 0.44),
        );
      // aletas que aguantan el talud, de más alta a más baja
      const al = new THREE.Shape();
      al.moveTo(0, -3);
      al.lineTo(5.4, -3);
      al.lineTo(5.4, 0.7);
      al.lineTo(0, H - 0.6);
      const e = new THREE.Mesh(new THREE.ExtrudeGeometry(al, { depth: 0.5, bevelEnabled: false }), piedra);
      e.castShadow = e.receiveShadow = true;
      e.position.set(k * (w - 0.3), 0, 0.3);
      e.rotation.y = -Math.PI / 2 + k * 0.42;
      if (k < 0) e.position.x += 0.2;
      g.add(e);
    }
    g.position.set(b.x, b.y, b.z);
    g.rotation.y = b.yaw;
    W.put(g);
    lomo(W, b, w);
    if (!b.coches) {
      // por la vía no se entra: ni a pie ni en bici
      W.box(b.x, b.z, b.yaw, r + 0.2, 1.4, b.y + h, 0, -1);
      const u = r + 1.35,
        [sx, sz] = [b.x + Math.cos(b.yaw) * u + Math.sin(b.yaw) * 1.5, b.z - Math.sin(b.yaw) * u + Math.cos(b.yaw) * 1.5],
        se = roadSign('prohibido', 1.75, 'solo trenes');
      se.position.set(sx, land(sx, sz) - 0.1, sz);
      se.rotation.y = b.yaw;
      W.put(se);
      W.cir(sx, sz, 0.12);
    }
    for (const k of [-1, 1]) {
      W.box(b.x, b.z, b.yaw, 1.3, 1.6, b.y + H, k * (r + 1.3), -1.1);
      W.box(b.x, b.z, b.yaw + k * 0.42, 0.4, 2.7, b.y + 4, k * (w + 1), 2.8);
    }
    if (b.coches) {
      const s = sign('TÚNEL DEL VALLE', 4.6, 0.5, '#ffd27a'),
        d = 0.66;
      s.position.set(b.x + Math.sin(b.yaw) * d, b.y + b.h + 1.24, b.z + Math.cos(b.yaw) * d);
      s.rotation.y = b.yaw;
      W.scene.add(s);
      W.glows.push(s);
    }
  }
}

// ───── puente de madera de la Senda del Lago ─────
export function pasarela(W) {
  const L = ROADS.find(r => r.id === 'lago').S,
    a = L.findIndex(p => p.br),
    b = L.length - 1 - [...L].reverse().findIndex(p => p.br),
    P = L.slice(a - 1, b + 2),
    n = P.length,
    viga = col('#6d4630', 0.9),
    tabla = [col('#a87b4f', 0.9), col('#9c7046', 0.9), col('#b2865a', 0.9)],
    pone = (o, x, y, z, r = 0) => {
      const g = group(o);
      g.position.set(x, y, z);
      g.rotation.y = r;
      g.userData.apoyado = true;
      return W.put(g);
    },
    lado = (p, u) => [p.x + p.tz * u, p.z - p.tx * u];
  // tablero de tablas sueltas, dos por metro
  for (let i = 0; i < n - 1; i++)
    for (const f of [0.25, 0.75]) {
      const p = P[i],
        q = P[i + 1],
        r = Math.atan2(p.tx, p.tz),
        k = i * 2 + (f > 0.5);
      pone(
        box(3.7 + ((k * 7) % 3) * 0.05, 0.09, 0.47, tabla[(k * 5) % 3], 0, 0, 0),
        p.x + (q.x - p.x) * f,
        p.y + (q.y - p.y) * f - 0.02,
        p.z + (q.z - p.z) * f,
        r,
      );
    }
  for (const k of [-1, 1]) {
    // vigas maestras, pasamanos y barra de en medio, siguiendo la curva
    const linea = (u, dy, w, h, m) => {
      for (let i = 0; i < n - 1; i++) {
        const [x1, z1] = lado(P[i], u),
          [x2, z2] = lado(P[i + 1], u),
          l = Math.hypot(x2 - x1, z2 - z1),
          o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l + 0.03), m);
        o.castShadow = o.receiveShadow = true;
        o.userData.apoyado = true;
        o.position.set((x1 + x2) / 2, (P[i].y + P[i + 1].y) / 2 + dy, (z1 + z2) / 2);
        o.rotation.order = 'YXZ';
        o.rotation.y = Math.atan2(x2 - x1, z2 - z1);
        o.rotation.x = -Math.atan2(P[i + 1].y - P[i].y, l);
        W.put(o);
      }
    };
    linea(k * 1.62, -0.2, 0.16, 0.34, viga);
    linea(k * 1.68, 1.06, 0.15, 0.07, viga);
    linea(k * 1.68, 0.94, 0.05, 0.09, viga);
    linea(k * 1.68, 0.22, 0.05, 0.08, viga);
    // postes cada tres metros, con sus aspas entre medias
    const T = [];
    for (let i = 0; i < n; i++) if (i % 3 === 0 || i === n - 1) if (i === n - 1 || n - 1 - i > 1) T.push(i);
    T.forEach((i, e) => {
      const p = P[i],
        [x, z] = lado(p, k * 1.68),
        r = Math.atan2(p.tx, p.tz);
      pone(group(box(0.14, 1.3, 0.14, viga, 0, -0.3, 0), box(0.2, 0.05, 0.2, viga, 0, 1.1, 0)), x, p.y, z, r);
      W.cir(x, z, 0.1);
      const j = T[e + 1];
      if (j === undefined) return;
      const [x2, z2] = lado(P[j], k * 1.68);
      for (const [u, v] of [
        [0.27, 0.9],
        [0.9, 0.27],
      ])
        W.put(
          tube(
            [
              [x, p.y + u, z],
              [(x + x2) / 2, (p.y + P[j].y) / 2 + (u + v) / 2, (z + z2) / 2],
              [x2, P[j].y + v, z2],
            ],
            0.026,
            viga,
            4,
          ),
          x,
          z,
        );
      // que nadie se cuele entre poste y poste
      const l = Math.hypot(x2 - x, z2 - z);
      W.box((x + x2) / 2, (z + z2) / 2, Math.atan2(x2 - x, z2 - z), 0.06, l / 2, p.y + 1);
    });
  }
  // caballetes: dos pilotes hasta el fondo, travesaño y riostras
  for (let i = 2; i < n - 1; i += 4) {
    const p = P[i],
      r = Math.atan2(p.tx, p.tz),
      fondo = Math.min(...[-1.4, 1.4].map(u => land(...lado(p, u)))),
      h = p.y - fondo + 0.8;
    if (p.y - fondo < 0.7) continue;
    pone(
      group(
        [-1.4, 1.4].map(u => cyl(0.13, 0.16, h, viga, u, -h - 0.2, 0, 10)),
        box(3.5, 0.2, 0.24, viga, 0, -0.55, 0),
        h > 2 &&
          [-1, 1].map(s =>
            tube(
              [
                [s * 1.4, -0.6, 0.1 * s],
                [0, -(h * 0.35 + 0.3), 0.1 * s],
                [-s * 1.4, -h * 0.7, 0.1 * s],
              ],
              0.05,
              viga,
              4,
            ),
          ),
      ),
      p.x,
      p.y,
      p.z,
      r,
    );
  }
}

// ───── presa, central y torrente ─────
export function presa(W, showcase) {
  const R = 24,
    A = 0.62,
    y0 = RIVER.S[RIVER.k].y,
    top = DAM.top,
    H = top - y0 + 3.5,
    vano = 0.135; // medio ángulo que ocupa el aliviadero
  const g = new THREE.Group(),
    junta = new THREE.MeshStandardMaterial({
      roughness: 0.95,
      side: THREE.DoubleSide,
      map: canvasTex(512, 512, x => {
        x.fillStyle = '#c3c0b5';
        x.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 900; i++) {
          x.fillStyle = `rgba(${i % 2 ? '90,88,80' : '235,232,222'},${0.03 + (i % 5) * 0.012})`;
          x.fillRect((i * 97) % 512, (i * 211) % 512, 6 + (i % 23), 20 + ((i * 7) % 90));
        }
        for (let j = 0; j < 8; j++) {
          x.fillStyle = 'rgba(70,68,62,.38)';
          x.fillRect(0, j * 64, 512, 3);
          x.fillStyle = 'rgba(255,255,255,.22)';
          x.fillRect(0, j * 64 + 3, 512, 2);
        }
        for (let i = 0; i < 4; i++) {
          x.fillStyle = 'rgba(70,68,62,.45)';
          x.fillRect(i * 128, 0, 3, 512);
        }
      }),
    });
  junta.map.wrapS = junta.map.wrapT = THREE.RepeatWrapping;
  // un arco con el lomo hacia el agua; la cara de abajo se abre hacia la base
  const en = (a, y, fuera) => {
      const r = R - fuera;
      return [Math.sin(a) * r, y, R - Math.cos(a) * r];
    },
    alto = a => (Math.abs(a) < vano ? H - 1.7 : H),
    grueso = y => 1.7 + Math.pow(1 - y / H, 1.6) * 2.6;
  const N = 48,
    ang = i => ((i / N) * 2 - 1) * A;
  for (const [a, b] of [
    [-A, -vano],
    [-vano, vano],
    [vano, A],
  ]) {
    const n = Math.round(((b - a) / (2 * A)) * N),
      q = i => a + ((b - a) * i) / n,
      t = alto((a + b) / 2),
      u = (i, j) => [(q(i) * R) / 6, (j * t) / 8 / 6];
    g.add(
      rejilla(n, 8, (i, j) => en(q(i), (j / 8) * t, grueso((j / 8) * t)), junta, u),
      rejilla(n, 8, (i, j) => en(q(n - i), (j / 8) * t, 0), junta, u),
      rejilla(n, 1, (i, j) => en(q(i), t, j ? 0 : grueso(t)), hor),
      rejilla(1, 8, (i, j) => en(b, (j / 8) * t, i ? 0 : grueso((j / 8) * t)), hor),
      rejilla(1, 8, (i, j) => en(a, (j / 8) * t, i ? grueso((j / 8) * t) : 0), hor),
    );
  }
  // coronación: paseo volado, pretil y farolas
  const anillo = (r1, r2, y, h, m, a = -A, b = A) => {
    const n = Math.max(4, Math.round(((b - a) / A) * 20)),
      q = i => a + ((b - a) * i) / n,
      P = [
        [r1, y],
        [r1, y + h],
        [r2, y + h],
        [r2, y],
        [r1, y],
      ];
    return rejilla(n, 4, (i, j) => [Math.sin(q(i)) * P[j][0], P[j][1], R - Math.cos(q(i)) * P[j][0]], m);
  };
  const plano = (o, m) => {
    o.geometry = o.geometry.toNonIndexed();
    o.geometry.computeVertexNormals();
    o.material = m;
    o.material.side = THREE.DoubleSide;
    return o;
  };
  const acera = col('#cfccc2', 0.95),
    pretil = col('#a9a79d', 0.95);
  g.add(
    plano(anillo(R - 2.5, R + 0.45, H, 0.28, acera), acera),
    plano(anillo(R + 0.2, R + 0.45, H + 0.28, 0.75, pretil), pretil),
    plano(anillo(R - 2.5, R - 2.25, H + 0.28, 0.75, pretil), pretil),
  );
  for (const e of [-1, 1])
    for (const a of [0.24, 0.42]) {
      const [x, , z] = en(e * a, 0, 2.1),
        l = group(cyl(0.05, 0.07, 2.6, C.dark, 0, 0, 0, 8), sphere(0.17, W.farol || C.white, 0, 2.7, 0, 10));
      l.position.set(x, H + 0.28, z);
      g.add(l);
    }
  // aliviadero: tres vanos con su compuerta roja entre pilas
  for (let i = 0; i < 4; i++) {
    const a = -vano + (i * vano * 2) / 3,
      p = box(0.5, 2.1, 3, hor, 0, 0, 0),
      [x, , z] = en(a, 0, 1.1);
    p.position.set(x, H - 1.7, z);
    p.rotation.y = -a;
    p.position.y += 1.05 - 0.2;
    g.add(p);
  }
  for (let i = 0; i < 3; i++) {
    const a = -vano + ((i + 0.5) * vano * 2) / 3,
      [x, , z] = en(a, 0, 0.5),
      q = group(
        box(1.7, 0.75, 0.12, roja, 0, 0.75, 0),
        [-0.55, 0, 0.55].map(k => box(0.08, 0.75, 0.2, roja, k, 0.75, 0.06)),
        cyl(0.05, 0.05, 0.9, M.steel, 0, 1.4, 0, 8),
      );
    q.position.set(x, H - 1.7, z);
    q.rotation.y = -a;
    g.add(q);
    const [fx, , fz] = en(a, 0, 1.75);
    fall(W, DAM.x + fx, DAM.z + fz, 1.75, top - 1.75, y0, 2.9, -a);
  }
  // casetas de los extremos
  for (const e of [-1, 1]) {
    const [x, , z] = en(e * (A - 0.05), 0, 1),
      q = group(
        box(2.4, 2.4, 2.4, hor, 0, 0, 0),
        box(2.8, 0.22, 2.8, C.dark, 0, 2.4, 0),
        rbox(0.9, 1.8, 0.08, C.dark, 0, 0.05, 1.22, 0.02),
        box(0.7, 0.5, 0.06, C.trim, 0, 1.75, -1.22),
      );
    if (e < 0) {
      q.position.set(x - 0.6, H + 0.2, z);
      q.rotation.y = e * A * -1;
      g.add(q);
    }
  }
  g.position.set(DAM.x, y0 - 3.5, DAM.z);
  W.put(g, DAM.x, DAM.z);
  for (let i = -5; i <= 5; i++) {
    const a = (i / 5) * A * 0.98,
      [x, , z] = en(a, 0, 1.5);
    W.box(DAM.x + x, DAM.z + z, -a, 1.6, 1.6, top + 0.1);
  }
  // los arranques del muro, metidos en la ladera
  for (const k of [-1, 1]) {
    const [x, , z] = en(k * A, 0, 0.6);
    W.box(DAM.x + x, DAM.z + z, -k * A, 1.2, 1.7, top + 0.1);
  }
  W.fall = [DAM.x, y0, DAM.z + 3.4];
  // muros que encauzan la salida
  for (const k of [-1, 1]) {
    const m = box(0.6, 4.6, 7, hor, 0, 0, 0);
    m.position.set(DAM.x - 1.2 + k * 5.6, y0 - 1.2, DAM.z + 7);
    m.rotation.y = -0.16;
    W.put(m);
    W.box(DAM.x - 1.2 + k * 5.6, DAM.z + 7, -0.16, 0.4, 3.5, y0 + 2.4);
  }
  // torre de toma, dentro del embalse
  {
    const t = group(
      cyl(1.1, 1.3, 9, hor, 0, -6.5, 0, 18),
      cyl(1.45, 1.45, 0.25, acera, 0, 2.5, 0, 18),
      torus(1.38, 0.035, M.steel, 0, 3.5, 0),
      ...Array.from({ length: 8 }, (_, i) =>
        cyl(0.03, 0.03, 0.8, M.steel, Math.cos((i * tau) / 8) * 1.38, 2.7, Math.sin((i * tau) / 8) * 1.38, 6),
      ),
      cyl(0.5, 0.5, 1, roja, 0, 2.7, 0, 12),
    );
    t.position.set(DAM.x + 7, RES.y - 0.4, DAM.z - 8);
    W.put(t);
  }
  // central, al pie
  const hx = CENTRAL.x,
    hz = CENTRAL.z,
    hy = ground(hx, hz) - 0.04,
    ladrillo = tmat('brick', '#b9a58a');
  const casa = group(
    box(7, 3.6, 5.4, ladrillo, 0, 0, 0, 0.4),
    cimiento(7.3, 5.7, hx, hz, 0, hy),
    box(7.4, 0.3, 5.8, C.trim, 0, 3.6, 0),
    box(7.1, 0.5, 5.5, ladrillo, 0, 3.9, 0, 0.4),
    box(7.4, 0.14, 5.8, C.trim, 0, 4.4, 0),
    [-3.4, -1.1, 1.1, 3.4].map(q => box(0.34, 3.6, 0.24, C.trim, q, 0, 2.74)),
    [-2.2, 0, 2.2].map(q => [
      box(1.4, 2.3, 0.1, C.trim, q, 0.6, 2.72),
      box(1.15, 2.05, 0.12, (W.Wt ||= W.extra(showcase('central'))), q, 0.72, 2.73),
      box(1.6, 0.14, 0.3, C.trim, q, 0.5, 2.8),
    ]),
    // transformador en el patio
    group(
      box(1.5, 1.2, 1, C.metal, 0, 0.25, 0),
      box(1.9, 0.25, 1.4, hor, 0, 0, 0),
      [-0.45, 0, 0.45].map(q => [cyl(0.06, 0.09, 0.5, madera, q, 1.45, 0, 8), sphere(0.08, M.brass, q, 2, 0, 8)]),
      [-0.6, -0.3, 0, 0.3, 0.6].map(q => box(0.05, 0.9, 0.24, C.dark, q, 0.38, 0.6)),
    )
      .translateX(-1.6)
      .translateZ(4.4),
  );
  casa.position.set(hx, hy, hz);
  W.put(casa);
  const s = sign('CENTRAL HIDROELÉCTRICA', 4.5, 0.5, '#8fe0ff');
  s.position.set(hx, hy + 4.15, hz + 2.95);
  W.scene.add(s);
  W.glows.push(s);
  W.box(hx, hz, 0, 3.7, 2.9, hy + 4.6);
  W.box(hx - 1.6, hz + 4.4, 0, 0.9, 0.7, hy + 1.6);
  // tubería forzada: sale del pie de la presa y baja apoyada en la ladera hasta la central
  {
    const tub = col('#2f7f79', 0.5),
      a = 0.34,
      [px, , pz] = en(a, 0, 2.2),
      P = [
        [DAM.x + px, y0 + 4.2, DAM.z + pz - 0.6],
        [DAM.x + px + 0.15, y0 + 4, DAM.z + pz + 1.2],
        [hx - 0.9, hy + 2.3, hz - 5],
        [hx - 0.4, hy + 1.5, hz - 3.4],
        [hx - 0.4, hy + 1.5, hz - 2.4],
      ];
    W.put(tube(P, 0.5, tub, 30), hx, hz);
    for (const i of [1, 2, 3]) {
      const [x, y, z] = P[i],
        h = Math.max(0.6, y - land(x, z) + 0.6),
        q = box(1.4, h, 0.6, hor, 0, 0, 0);
      q.position.set(x, y - h + h / 2 - 0.35, z);
      W.put(q);
      const t = torus(0.55, 0.07, C.dark, x, y, z, false);
      t.userData.apoyado = true;
      W.put(t);
    }
  }
  W.em.push({ x: hx, y: hy + 3, z: hz + 5, c: '#bfe6ff', k: 12, g: 'c' });
  W.dam = [hx, hy, hz];
}
/** Rocas a los lados del torrente. */
export function torrente(W) {
  const roca = [col('#9a9289', 0.95), col('#8a837b', 0.95), col('#a59d92', 0.95)],
    blanca = new THREE.MeshStandardMaterial({ color: '#f3fbff', roughness: 0.6, transparent: true, opacity: 0.8 });
  let n = 0;
  const piedra = (x, z, e, sube = 0.25, y) => {
    const o = new THREE.Mesh(new THREE.DodecahedronGeometry(e, 1), roca[n++ % 3]),
      A = o.geometry.attributes.position;
    // cada una, un poco distinta
    for (let i = 0; i < A.count; i++) {
      const k = 1 + 0.13 * Math.sin(A.getX(i) * 7 + n) * Math.sin(A.getY(i) * 6 + n * 2) + 0.08 * Math.sin(A.getZ(i) * 11 + n);
      A.setXYZ(i, A.getX(i) * k, A.getY(i) * k * 0.82, A.getZ(i) * k);
    }
    o.geometry.computeVertexNormals();
    o.position.set(x, (y ?? Math.min(...[-0.5, 0, 0.5].flatMap(a => [-0.5, 0, 0.5].map(b => land(x + a, z + b))))) + e * sube, z);
    o.rotation.set(n * 0.7, n * 1.9, n * 0.4);
    o.castShadow = o.receiveShadow = true;
    o.userData.apoyado = true;
    W.put(o);
  };
  for (const { x, z, top, bot, w } of ARROYO.L) {
    // dos láminas de agua, una algo adelantada, para que tenga cuerpo
    fall(W, x, z + 0.12, w, top + 0.06, bot, 1.5);
    fall(W, x + 0.25, z + 0.3, w * 0.55, top + 0.02, bot, 1.75);
    for (const k of [-1, 1]) {
      if (land(x + k * (w / 2 + 1.4), z - 0.5) > top - 0.3) piedra(x + k * (w / 2 + 0.7), z - 0.5, 0.75, 0.1, top - 0.1);
      if (land(x + k * (w / 2 + 1.2), z + 2) > bot - 0.6) piedra(x + k * (w / 2 + 0.75), z + 1.9, 0.75, 0.1, bot - 0.2);
      piedra(x + k * (w / 2 + 0.2), z + 2.5, 0.55, 0.1, bot - 0.1);
    }
    for (let i = 0; i < 15; i++) {
      const o = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + ((i * 7) % 5) * 0.06, 2), blanca);
      o.position.set(x + (((i * 0.618) % 1) - 0.5) * (w + 0.5), bot + 0.02, z + 1.55 + ((i * 0.37) % 1) * 1.1);
      o.scale.y = 0.5;
      o.userData.apoyado = true;
      W.put(o);
    }
  }
  // cantos por las orillas de los tramos llanos
  for (const S of ARROYO.T)
    for (let i = 1; i < S.length - 1; i += 2)
      for (const k of [-1, 1]) {
        if ((i * 5 + k) % 3 === 0) continue;
        const p = S[i],
          d = 2.25 + ((i * 7) % 5) * 0.12;
        piedra(p.x + p.tz * d * k, p.z - p.tx * d * k, 0.28 + ((i * 13 + k) % 6) * 0.07);
      }
}

// ───── puente del tren ─────
/** Caballete de madera: pilotes con riostras cada cuatro metros, vigas que siguen la curva, traviesas y guardarraíles. */
export function puenteTren(W) {
  const S = RAIL.S,
    i0 = S.findIndex((p, i) => p.br && !S[i - 1]?.br && Math.abs(p.z - 55) < 6),
    B = [];
  for (let i = i0 - 1; i < S.length; i++) {
    B.push(S[i]);
    if (i > i0 && !S[i].br) break;
  }
  const mad = tmat('wood', '#8a5f3c'),
    osc = tmat('wood', '#6d4a30'),
    pto = (p, u, h) => [p.x + p.tz * u, p.y + h, p.z - p.tx * u],
    // viga recta entre dos puntos
    viga = (a, b, w, h, m) => {
      const A = new V3(...a),
        D = new V3(...b).sub(A),
        L = D.length(),
        o = new THREE.Mesh(new THREE.BoxGeometry(w, h, L + 0.04), m);
      o.position.copy(A).addScaledVector(D, 0.5);
      o.lookAt(new V3(...b));
      o.castShadow = o.receiveShadow = true;
      o.userData.apoyado = true;
      W.put(o);
    };
  // largueros bajo los carriles y guardarraíl en las puntas de las traviesas
  for (let i = 0; i < B.length - 1; i++) {
    for (const u of [-0.95, -0.6, 0.6, 0.95]) viga(pto(B[i], u, -0.2), pto(B[i + 1], u, -0.2), 0.24, 0.44, mad);
    for (const u of [-1.42, 1.42]) viga(pto(B[i], u, 0.2), pto(B[i + 1], u, 0.2), 0.16, 0.14, osc);
  }
  // traviesas largas, cada medio metro
  for (let i = 0; i < B.length - 1; i++)
    for (const t of [0, 0.5]) {
      const a = B[i],
        b = B[i + 1],
        p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, tx: a.tx, tz: a.tz };
      viga(pto(p, -1.6, 0.08), pto(p, 1.6, 0.08), 0.24, 0.13, osc);
    }
  // caballetes
  let antes = null;
  for (let i = 3; i < B.length - 2; i += 4) {
    const p = B[i],
      suelo = Math.min(...[-2.2, 0, 2.2].map(u => land(p.x + p.tz * u, p.z - p.tx * u))),
      h = p.y - suelo + 0.7;
    viga(pto(p, -1.75, -0.57), pto(p, 1.75, -0.57), 0.34, 0.3, mad);
    const pie = u => u * (1 + 0.2 * h * 0.3);
    for (const u of [-1.35, -0.45, 0.45, 1.35]) viga(pto(p, u, -0.7), pto(p, Math.abs(u) > 1 ? pie(u) : u, -h), 0.25, 0.25, mad);
    if (h > 2.2) {
      const a = 1.4,
        b = 1.35 * (1 + 0.06 * (h - 1));
      viga(pto(p, -a, -0.85), pto(p, b, -h + 0.95), 0.08, 0.2, osc);
      viga(pto(p, a, -0.85), pto(p, -b, -h + 0.95), 0.08, 0.2, osc);
    }
    // durmientes a lo largo, de caballete a caballete
    if (antes && h > 2.4 && antes.h > 2.4)
      for (const u of [-1.5, 1.5]) viga(pto(antes, u, -1.45), pto(p, u, -1.45), 0.1, 0.18, osc);
    antes = Object.assign(Object.create(p), { h });
  }
  // estribos de piedra
  for (const [p, k] of [
    [B[0], 1],
    [B.at(-1), -1],
  ]) {
    const g = group(
      box(4.2, 3.6, 1.3, tmat('stone', '#a39d92'), 0, -3.9, k * 0.5),
      box(4.5, 0.18, 1.5, tmat('stone', '#8f897e'), 0, -0.5, k * 0.5),
    );
    g.position.set(p.x, p.y, p.z);
    g.rotation.y = Math.atan2(p.tx, p.tz);
    W.put(g);
  }
}

// ───── sendero y refugio ─────
/** El sendero es la propia ladera, pisada (red.js). Aquí van las marcas blancas y verdes de sendero local, los hitos y las piedras sueltas. */
export function sendero(W) {
  const S = ROADS.find(r => r.id === 'refugio').S,
    n = S.length,
    lado = (k, d, alto) =>
      [1, -1].map(e => [S[k].x + S[k].tz * d * e, S[k].z - S[k].tx * d * e]).sort((a, b) => (land(...b) - land(...a)) * alto)[0],
    verde = col('#2f8a4e', 0.7);
  for (let k = 9; k < n - 10; k += 24) {
    const [x, z] = lado(k, 1.5, 1);
    if (nearestRoad(x, z).d < 1.25) continue;
    const g = group(
      cyl(0.07, 0.085, 1.5, C.wood, 0, -0.45, 0, 10),
      cyl(0.076, 0.076, 0.1, C.white, 0, 0.84, 0, 12),
      cyl(0.076, 0.076, 0.1, verde, 0, 0.73, 0, 12),
    );
    g.position.set(x, land(x, z), z);
    W.put(g);
    W.cir(x, z, 0.12);
  }
  const piedra = (x, z, e, i, f) => {
    const o = new THREE.Mesh(new THREE.DodecahedronGeometry(e, 1), C.stone);
    o.scale.set(1.2, f, 0.9);
    o.rotation.y = i * 1.7;
    o.position.set(
      x,
      Math.min(land(x + e * 0.6, z), land(x - e * 0.6, z), land(x, z + e * 0.6), land(x, z - e * 0.6)) + e * f * 0.3,
      z,
    );
    o.castShadow = o.receiveShadow = true;
    o.userData.apoyado = true;
    W.put(o);
  };
  // piedras: medio enterradas en la huella donde aprieta la cuesta, y sueltas por el borde
  for (let k = 5; k < n - 5; k++) {
    const p = S[k],
      cuesta = Math.abs(S[k + 1].y - S[k - 1].y) / 2,
      u = Math.sin(k * 12.9) * 0.75;
    if (cuesta > 0.12 && k % 2 === 0) piedra(p.x + p.tz * u, p.z - p.tx * u, 0.17 + 0.1 * Math.abs(Math.sin(k * 3.3)), k, 0.3);
    if (k % 3 === 0) {
      const e = k % 2 ? 1 : -1,
        d = 1.1 + 0.5 * Math.abs(Math.sin(k * 5.1));
      piedra(p.x + p.tz * d * e, p.z - p.tx * d * e, 0.1 + 0.16 * Math.abs(Math.sin(k * 7.7)), k, 0.65);
    }
  }
  // hitos de piedra en las curvas
  for (const k of [Math.round(n * 0.44), Math.round(n * 0.64), Math.round(n * 0.83)]) {
    const l = lado(k, 1.55, 1);
    const g = group(
      [0.36, 0.3, 0.24, 0.17, 0.1].map((r, i) => {
        const o = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), C.stone);
        o.scale.y = 0.55;
        o.position.set(Math.sin(i * 3) * 0.05, 0.14 + i * 0.26 - i * i * 0.012, Math.cos(i * 4) * 0.05);
        o.castShadow = true;
        return o;
      }),
    );
    // asienta en lo más bajo de su hueco: en cuesta, medio metida en la ladera
    g.position.set(l[0], Math.min(...[-0.35, 0, 0.35].flatMap(a => [-0.35, 0, 0.35].map(b => land(l[0] + a, l[1] + b)))), l[1]);
    W.put(g);
    W.cir(l[0], l[1], 0.4);
  }
}
/** La nevada que corta el sendero justo antes del refugio, con su cartel y su cinta. */
export function corte(W) {
  const N = 26,
    o = rejilla(
      N,
      N,
      (i, j) => {
        const u = (i / N) * 2 - 1,
          v = (j / N) * 2 - 1,
          x = NIEVE.x + u * 2.7,
          z = NIEVE.z + v * 3.3,
          r = Math.min(1, Math.hypot(u, v)),
          h = Math.pow(1 - r * r, 0.7) * (2 + 0.35 * Math.sin(z * 1.7) + 0.25 * Math.sin(x * 2.9 + z));
        return [x, land(x, z) + h - (r > 0.97 ? 0.15 : 0.02), z];
      },
      nieve,
    );
  o.material.side = THREE.DoubleSide;
  W.put(o, NIEVE.x, NIEVE.z);
  for (const [dx, dz, e] of [
    [3.1, 2.6, 0.42],
    [2.7, -3, 0.5],
  ]) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(e, 2), nieve);
    b.position.set(NIEVE.x + dx, land(NIEVE.x + dx, NIEVE.z + dz) + e * 0.4, NIEVE.z + dz);
    b.scale.y = 0.8;
    b.castShadow = b.receiveShadow = true;
    W.put(b);
  }
  const x = NIEVE.x + 3.1,
    z = NIEVE.z - 1.3,
    mt = new THREE.MeshStandardMaterial({
      roughness: 0.8,
      map: canvasTex(512, 256, c => {
        c.fillStyle = '#f2c33c';
        c.fillRect(0, 0, 512, 256);
        c.strokeStyle = '#1c1f26';
        c.lineWidth = 12;
        c.strokeRect(14, 14, 484, 228);
        c.fillStyle = '#1c1f26';
        c.textAlign = 'center';
        c.font = '700 66px "Barlow Condensed"';
        c.fillText('SENDERO CORTADO', 256, 100);
        c.font = '600 44px "Barlow Condensed"';
        c.fillText('nieve blanda: 4 m', 256, 158);
        c.fillText('(medidos por Nerea)', 256, 208);
      }),
    }),
    g = group(
      box(1.3, 0.65, 0.05, mt, 0, 0.75, 0),
      [-0.5, 0.5].map(k => box(0.07, 1.2, 0.07, C.wood, k, -0.3, -0.05)),
    );
  g.position.set(x, land(x, z), z);
  g.rotation.y = 1.45;
  W.put(g);
  W.cir(x, z, 0.5);
  // banco con vistas, en la última curva
  const S = ROADS.find(r => r.id === 'refugio').S,
    p = S.reduce((b, q) => (Math.hypot(q.x + 12.5, q.z + 99.5) < Math.hypot(b.x + 12.5, b.z + 99.5) ? q : b)),
    e = land(p.x + p.tz * 1.9, p.z - p.tx * 1.9) > land(p.x - p.tz * 1.9, p.z + p.tx * 1.9) ? 1 : -1,
    q = [p.x + p.tz * 1.2 * e, p.z - p.tx * 1.2 * e],
    b = bench(0, 0, 0);
  b.position.set(q[0], ground(...q), q[1]);
  b.rotation.y = Math.atan2(p.x - q[0], p.z - q[1]);
  W.put(b);
  W.box(q[0], q[1], b.rotation.y, 0.9, 0.35, ground(...q) + 0.6);
}
/** Un refugio de montaña de verdad: planta baja de piedra, madera arriba, tejado con nieve, terraza y leña. */
export function refugio(W, luz) {
  const piedra = tmat('brick', '#8f8b84'),
    tabla = tmat('wood', '#8a5636'),
    azul = col('#2f6fbf', 0.7),
    teja = tmat('shingle', '#4c4f58');
  const ref = group(
    cimiento(9, 6.6, CIMA.x, CIMA.z, CIMA.yaw, CIMA.y),
    box(8.4, 2.2, 6, piedra, 0, 0, 0, 0.45),
    box(8.8, 0.2, 6.4, madera, 0, 2.2, 0),
    box(8.4, 2, 6, tabla, 0, 2.4, 0, 0.4),
    // la cumbrera va de delante a atrás: el hastial mira al valle
    (() => {
      const t = group(gable(6.6, 8.4, 3.4, teja, 4.4, tabla, 0.9));
      // nieve encima del tejado
      const s = Math.hypot(4.2 + 0.7, (3.4 * (4.2 + 0.7)) / 4.2),
        a = Math.atan2(3.4, 4.2);
      for (const k of [1, -1]) {
        const o = rbox(8.2, 0.26, s, nieve, 0, 0, 0, 0.12);
        o.position.set(0, 4.4 + 3.4 - (Math.sin(a) * s) / 2 + 0.23, (k * Math.cos(a) * s) / 2);
        o.rotation.x = k * a;
        t.add(o);
      }
      t.rotation.y = Math.PI / 2;
      return t;
    })(),
    box(1, 4.6, 1, piedra, 2.6, 4.4, -1.6),
    box(1.3, 0.2, 1.3, C.stone, 2.6, 9, -1.6),
    rbox(1.2, 0.25, 1.2, nieve, 2.6, 9.2, -1.6, 0.1),
    // puerta con sus dos escalones
    box(1.5, 2, 0.12, C.trim, 2.3, 0, 3.0),
    rbox(1.15, 1.85, 0.14, azul, 2.3, 0, 3.04, 0.02),
    box(1.9, 0.14, 0.9, C.stone, 2.3, -0.02, 3.5),
    // balcón
    box(6.4, 0.14, 1.3, madera, 0, 2.3, 3.6),
    box(6.4, 0.1, 0.1, madera, 0, 3.2, 4.2),
    Array.from({ length: 17 }, (_, i) => box(0.09, 0.85, 0.05, madera, -3.12 + i * 0.39, 2.4, 4.2)),
    [-3.1, 3.1].map(x => box(0.16, 2.3, 0.16, madera, x, 0, 4.1)),
    // contraventanas y marcos
    [-2.7, 2.7].map(x => [
      box(1.1, 1.2, 0.1, C.trim, x, 2.85, 3.0),
      box(0.94, 1.04, 0.12, C.dark, x, 2.93, 3.01),
      [-1, 1].map(k => rbox(0.42, 1.2, 0.07, azul, x + k * 0.78, 2.85, 3.05, 0.02)),
    ]),
    box(3, 1.75, 0.1, C.trim, -1.6, 0.4, 3.0),
    [-1, 1].map(k => rbox(0.5, 1.75, 0.07, azul, -1.6 + k * 1.78, 0.4, 3.05, 0.02)),
    // leña apilada bajo el alero
    Array.from({ length: 21 }, (_, i) =>
      cyl(
        0.13,
        0.13,
        0.7,
        i % 3 ? C.wood : col('#b98a5a', 0.9),
        -4.62,
        0.14 + Math.floor(i / 7) * 0.25,
        -1.5 + (i % 7) * 0.27,
        8,
        'x',
      ),
    ),
    // mástil con la antena y la bandera
    cyl(0.05, 0.06, 8, C.metal, -5.2, 0, 1.5, 7),
    [7.6, 7, 6.4].map((y, i) => box(1.7 - i * 0.35, 0.05, 0.05, C.metal, -5.2, y, 1.5)),
    box(0.95, 0.6, 0.03, roja, -4.7, 4.8, 1.5),
    // terraza
    box(1.6, 0.08, 0.7, madera, -2.4, 0.7, 5.9),
    [-0.6, 0.6].map(k => box(0.08, 0.7, 0.6, madera, -2.4 + k, 0, 5.9)),
    [-0.65, 0.65].map(k => box(1.6, 0.07, 0.28, madera, -2.4, 0.42, 5.9 + k)),
  );
  const ven = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.45, 0.14), luz);
  ven.position.set(-1.6, 1.28, 3.02);
  ven.userData.live = true;
  const cruz = group(box(0.07, 1.45, 0.05, C.trim, -1.6, 0.55, 3.1), box(2.7, 0.07, 0.05, C.trim, -1.6, 1.25, 3.1));
  ref.add(ven, cruz);
  // Nerea, asomada al balcón
  const ne = person('nerea');
  ne.position.set(-0.6, 2.42, 3.75);
  ne.userData.live = true;
  ref.add(ne);
  W.nerea = ne;
  ref.position.set(CIMA.x, CIMA.y, CIMA.z);
  ref.rotation.y = CIMA.yaw;
  W.scene.add(ref);
  W.box(CIMA.x, CIMA.z, CIMA.yaw, 4.7, 3.4, CIMA.y + 9);
  return ref;
}

// ───── El Barrizal ─────
export function barrizal(W) {
  const r = ROADS.find(q => q.id === 'barrizal'),
    S = r.S,
    n = S.length,
    P = i => S[((i % n) + n) % n];
  // los saltos son el propio terreno (relieve); aquí, el canto pintado y las banderas del labio
  for (const q of RAMPS) {
    if (q.t < 0.6) continue;
    const a = P(q.i + Math.round(q.a));
    // la raya va pintada en la tierra: sigue el lomo del salto punto a punto
    {
      const pos = [],
        id = [],
        N = 14;
      for (let j = 0; j <= N; j++)
        for (const v of [-0.12, 0.12]) {
          const u = (j / N - 0.5) * 4.4,
            x = a.x + a.tz * u + a.tx * v,
            z = a.z - a.tx * u + a.tz * v;
          pos.push(x, ground(x, z) + 0.03, z);
          if (j < N && v < 0) id.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      g.setIndex(id);
      g.computeVertexNormals();
      if (g.attributes.normal.getY(0) < 0) {
        g.setIndex(id.map((_, k) => id[k - (k % 3) + [0, 2, 1][k % 3]]));
        g.computeVertexNormals();
      }
      const lab = new THREE.Mesh(g, C.white);
      lab.receiveShadow = true;
      W.put(lab, a.x, a.z);
    }
    for (const k of [-1, 1]) {
      const x = a.x + a.tz * 3.5 * k,
        z = a.z - a.tx * 3.5 * k,
        f = group(
          cyl(0.03, 0.03, 2.3, C.white, 0, -0.3, 0, 6),
          box(0.7, 0.45, 0.02, k > 0 ? roja : col('#efb62c', 0.6), 0.36, 1.5, 0),
        );
      f.position.set(x, land(x, z), z);
      f.rotation.y = 0.6;
      W.put(f);
      W.cir(x, z, 0.12);
    }
  }
  // muros de neumáticos por fuera de las curvas
  const goma = col('#23262c', 0.9),
    rueda = [goma, goma, goma].map(() => goma);
  const neu = (x, z, h, c) => {
    const g = group(
      Array.from({ length: h }, (_, j) =>
        torus(
          0.33,
          0.15,
          j === h - 1 ? c : rueda[0],
          Math.sin(x * 9 + j * 2) * 0.04,
          0.13 + j * 0.27,
          Math.cos(z * 7 + j) * 0.04,
        ),
      ),
    );
    inclina(Object.assign(g, {}), 0.4, 0.4);
    return g;
  };
  let puesto = 0;
  for (let i = 0; i < n; i++) {
    const p = P(i);
    if (Math.abs(p.cu) < 0.9 || i % 2) continue;
    const k = -Math.sign(p.cu),
      d = r.w + 3.1,
      x = p.x + p.tz * d * k,
      z = p.z - p.tx * d * k,
      q = nearestRoad(x, z);
    if (q.d < q.r.w + q.r.side + (q.r.id === 'barrizal' ? 0.6 : 1.4) || i % 8 > 5) continue;
    if (Math.max(Math.abs(land(x + 0.8, z) - land(x - 0.8, z)), Math.abs(land(x, z + 0.8) - land(x, z - 0.8))) > 0.6) continue;
    const g = group(
      Array.from({ length: 2 }, (_, j) =>
        torus(0.36, 0.16, (puesto >> 1) % 2 ? (j ? C.white : goma) : j ? roja : goma, 0, 0.13 + j * 0.28, 0),
      ),
    );
    g.position.set(x, 0, z);
    inclina(g, 0.4, 0.4);
    W.put(g);
    W.cir(x, z, 0.5);
    puesto++;
  }
  // balas de paja por dentro
  for (let i = 3; i < n; i += 9) {
    const p = P(i),
      k = Math.sign(p.cu || 1),
      x = p.x + p.tz * (r.w + 1.3) * k,
      z = p.z - p.tx * (r.w + 1.3) * k;
    if (nearestRoad(x, z).d < r.w + 0.9) continue;
    const g = group(
      rbox(1.3, 0.62, 0.7, col('#d9b45a', 0.95), 0, 0, 0, 0.07),
      [-0.35, 0.35].map(q => box(0.05, 0.64, 0.72, C.wood, q, 0, 0)),
    );
    g.position.set(x, 0, z);
    g.rotation.y = Math.atan2(p.tx, p.tz) + Math.PI / 2;
    inclina(g, 0.4, 0.6);
    W.put(g);
    W.box(x, z, g.rotation.y, 0.65, 0.35, land(x, z) + 0.6);
  }
  // arco de salida con parrilla a cuadros
  {
    const p = P(8),
      a = Math.atan2(p.tx, p.tz),
      cv = canvasTex(1024, 160, x => {
        x.fillStyle = '#c7362c';
        x.fillRect(0, 0, 1024, 160);
        for (let i = 0; i < 32; i++) {
          x.fillStyle = i % 2 ? '#111' : '#f4f0e6';
          x.fillRect(i * 32, 0, 32, 18);
          x.fillStyle = i % 2 ? '#f4f0e6' : '#111';
          x.fillRect(i * 32, 142, 32, 18);
        }
        x.fillStyle = '#fff';
        x.font = '700 104px "Barlow Condensed"';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('EL BARRIZAL', 512, 84);
      }),
      mt = new THREE.MeshStandardMaterial({ map: cv, roughness: 0.8 }),
      g = group(
        [-1, 1].map(k => [box(0.3, 4.2, 0.3, C.dark, k * 3.5, -0.4, 0), box(0.9, 0.3, 0.9, hor, k * 3.5, -0.2, 0)]),
        box(6.7, 1.12, 0.16, mt, 0, 3.1, 0),
        box(7.4, 0.12, 0.3, C.dark, 0, 4.22, 0),
      );
    g.position.set(p.x, p.y, p.z);
    g.rotation.y = a + Math.PI;
    W.put(g);
    for (const k of [-1, 1]) W.cir(p.x + p.tz * 3.5 * k, p.z - p.tx * 3.5 * k, 0.4);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 2; j++) {
        const b = box(0.5, 0.012, 0.5, (i + j) % 2 ? C.white : C.dark, 0, 0, 0),
          u = (i - 4.5) * 0.5,
          v = (j - 0.5) * 0.5;
        b.position.set(p.x + p.tz * u + p.tx * v, p.y + 0.085, p.z - p.tx * u + p.tz * v);
        b.rotation.y = a;
        W.put(b);
      }
  }
  // grada de tablones dentro del circuito, mirando a la recta
  {
    const x = -97.5,
      z = 25.5,
      a = 2.2,
      g = group(
        [0, 1, 2].map(i => [
          box(4.4, 0.08, 0.42, madera, 0, 0.4 + i * 0.42, -i * 0.62),
          box(4.4, 0.06, 0.3, madera, 0, 0.12 + i * 0.42, -i * 0.62 + 0.36),
          [-1.9, 0, 1.9].map(k => box(0.1, 0.45 + i * 0.42, 0.1, C.dark, k, -0.05, -i * 0.62)),
        ]),
        [-2.1, 2.1].map(k => cyl(0.05, 0.05, 3, C.dark, k, 0, -1.5, 8)),
        (() => {
          const t = box(4.9, 0.05, 2.3, roja, 0, 0, 0);
          t.position.set(0, 3, -0.7);
          t.rotation.x = -0.14;
          return t;
        })(),
        [-2.1, 2.1].map(k => cyl(0.05, 0.05, 2.7, C.dark, k, 0, 0.3, 8)),
      );
    g.position.set(x, 0, z);
    g.rotation.y = a;
    inclina(g, 1, 2);
    W.put(g);
    W.box(x, z, a, 2.4, 1.1, land(x, z) + 3, 0, -0.6);
  }
  // vallas con publicidad del pueblo
  const val = (t, c, i, d = 5.4) => {
    const p = P(i),
      k = -Math.sign(p.cu || 1),
      x = p.x + p.tz * d * k,
      z = p.z - p.tx * d * k,
      q = nearestRoad(x, z);
    if (q.d < q.r.w + q.r.side + 0.6) return;
    const mt = new THREE.MeshStandardMaterial({
        roughness: 0.8,
        map: canvasTex(768, 160, y => {
          y.fillStyle = c;
          y.fillRect(0, 0, 768, 160);
          y.strokeStyle = '#fff';
          y.lineWidth = 6;
          y.strokeRect(10, 10, 748, 140);
          y.fillStyle = '#fff';
          y.textAlign = 'center';
          y.textBaseline = 'middle';
          let f = 92;
          y.font = `700 ${f}px "Barlow Condensed"`;
          const w = y.measureText(t).width;
          if (w > 700) y.font = `700 ${(f * 700) / w}px "Barlow Condensed"`;
          y.fillText(t, 384, 84);
        }),
      }),
      g = group(
        box(3.6, 0.75, 0.07, mt, 0, 0.25, 0),
        [-1.5, 1.5].map(e => box(0.09, 1.3, 0.09, madera, e, -0.4, -0.08)),
      );
    g.position.set(x, land(x, z), z);
    g.rotation.y = Math.atan2(p.x - x, p.z - z);
    W.put(g);
    W.box(x, z, g.rotation.y, 1.8, 0.12, land(x, z) + 1);
  };
  val('TALLER REME: SI SE ROMPE, MEJOR', '#2f6f8f', 2);
  val('CAFETERÍA: AQUÍ SÍ HAY COBERTURA', '#7a4a2a', 18);
  val('RADIO VALLE · 101.0', '#8d3f8f', 47);
  val('BAZAR SIMÓN: TODO TIENE CABLE', '#2f8f57', 62);
}

// ───── final de la calle del Roble ─────
export function glorieta(W) {
  const p = ROADS.find(r => r.id === 'roble').S.at(-1);
  // isleta con su roble, que para algo se llama así la calle
  const is = group(
    cyl(1.8, 1.86, 0.3, C.curb, 0, -0.1, 0, 36),
    cyl(1.62, 1.62, 0.1, col('#6d9150', 0.98), 0, 0.14, 0, 36),
    Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.39996,
        r = 0.55 + 0.95 * Math.sqrt(((i * 7) % 34) / 34);
      return flor([1, 0, 2, 3][i % 4], Math.cos(a) * r, 0.235, Math.sin(a) * r, 0.9 + (i % 5) * 0.1, i * 1.3);
    }),
  );
  is.position.set(FONDO.x, FONDO.y, FONDO.z);
  W.put(is);
  W.cir(FONDO.x, FONDO.z, 1.9);
  W.tree(FONDO.x, FONDO.z, 1.15, 1);
  const b = bench(0, 0, 0);
  const q = [FONDO.x + p.tx * (FONDO.r + 2.6), FONDO.z + p.tz * (FONDO.r + 2.6)];
  b.position.set(q[0], ground(...q), q[1]);
  b.rotation.y = Math.atan2(-p.tx, -p.tz);
  W.put(b);
  W.box(q[0], q[1], b.rotation.y, 0.9, 0.35, ground(...q) + 0.6);
}

// ───── casa del farero ─────
export function farero(W) {
  const cal = tmat('wood', '#eee9dc'),
    azul = col('#2f5f9e', 0.6),
    y = ground(FARERO.x, FARERO.z) - 0.02,
    v = (x, z, r) => {
      const g = group(
        box(0.86, 0.96, 0.08, C.trim, 0, 0, 0),
        box(0.68, 0.78, 0.08, W.Wc, 0, 0.09, 0.022),
        box(0.05, 0.78, 0.04, C.trim, 0, 0.09, 0.06),
        box(0.68, 0.05, 0.04, C.trim, 0, 0.45, 0.06),
        [-1, 1].map(k => rbox(0.34, 0.96, 0.05, azul, k * 0.62, 0, 0.02, 0.015)),
      );
      g.position.set(x, 1, z);
      g.rotation.y = r;
      return g;
    },
    g = group(
      cimiento(5, 4, FARERO.x, FARERO.z, FARERO.yaw, y),
      box(4.6, 2.5, 3.6, cal, 0, 0, 0, 0.4),
      box(4.7, 0.35, 3.7, C.stone, 0, 0, 0),
      gable(4.6, 3.6, 1.5, tmat('shingle', '#46566e'), 2.5, cal, 0.35),
      [-1, 1].flatMap(a => [-1, 1].map(b => box(0.16, 2.5, 0.16, C.trim, a * 2.28, 0, b * 1.78))),
      // porche
      pisa(box(1.9, 0.14, 1.3, madera, 0, 0, 2.4)),
      [-0.8, 0.8].map(k => cyl(0.06, 0.06, 2.1, C.trim, k, 0.1, 2.9, 8)),
      (() => {
        const t = box(2.2, 0.1, 1.5, tmat('shingle', '#46566e'), 0, 0, 0, 0.35);
        t.position.set(0, 2.32, 2.45);
        t.rotation.x = 0.22;
        return t;
      })(),
      box(1.05, 1.95, 0.08, C.trim, 0, 0.14, 1.82),
      rbox(0.85, 1.8, 0.1, azul, 0, 0.14, 1.84, 0.02),
      sphere(0.04, M.brass, 0.3, 1.05, 1.93, 8),
      box(0.6, 2, 0.6, tmat('brick', '#a65d45'), 1.4, 2.9, -0.5),
      box(0.74, 0.12, 0.74, C.trim, 1.4, 4.9, -0.5),
      // salvavidas y barril
      torus(0.3, 0.075, roja, 0.95, 1.5, 1.9, false),
      cyl(0.28, 0.28, 0.75, C.wood, -2.75, 0, 1.2, 14),
      [0.12, 0.58].map(q => torus(0.285, 0.018, C.dark, -2.75, q, 1.2)),
    );
  g.add(v(-1.45, 1.82, 0), v(1.6, 1.82, 0), v(0, -1.82, Math.PI), v(2.32, 0, Math.PI / 2), v(-2.32, 0, -Math.PI / 2));
  g.position.set(FARERO.x, y, FARERO.z);
  g.rotation.y = FARERO.yaw;
  W.put(g);
  W.box(FARERO.x, FARERO.z, FARERO.yaw, 2.4, 1.9, y + 4);
}

// ───── salidas de las carreras ─────
/** Panel de salida: qué es, en qué se corre y por dónde va, y la raya a cuadros en el suelo. */
export function salidas(W) {
  const cuadros = canvasTex(256, 64, x => {
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? '#15181d' : '#f4f2ec';
        x.fillRect(i * 16, j * 16, 16, 16);
      }
  });
  for (const id in RACES) {
    const r = RACES[id],
      pts = r.pts(),
      f = FUN[id],
      [px, pz] = [f.x + Math.sin(f.panel) * -1.15, f.z + Math.cos(f.panel) * -1.15],
      t = canvasTex(768, 640, (x, w, h) => {
        x.fillStyle = '#f6efdd';
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#c7362c';
        x.fillRect(0, 0, w, 132);
        x.textAlign = 'center';
        x.fillStyle = '#fff';
        x.font = '700 88px "Barlow Condensed"';
        x.fillText(r.n.toUpperCase(), w / 2, 97, w - 50);
        x.fillStyle = '#1c222c';
        x.font = '700 47px "Barlow Condensed"';
        x.fillText('CARRERA CONTRARRELOJ', w / 2, 190);
        x.font = '600 40px "Barlow Condensed"';
        x.fillText('Con ruedas propias. Aquí no se presta nada.', w / 2, 238);
        plano(x, r, 60, 262, w - 120, h - 290);
      }),
      g = group(
        cyl(0.05, 0.06, 2.5, C.wood, -0.86, -0.4, 0, 8),
        cyl(0.05, 0.06, 2.5, C.wood, 0.86, -0.4, 0, 8),
        box(1.84, 1.56, 0.06, C.wood, 0, 0.62, 0),
      ),
      c = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.45), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })),
      ba = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.22),
        new THREE.MeshStandardMaterial({ map: cuadros, roughness: 0.8, side: THREE.DoubleSide }),
      );
    c.position.set(0, 1.4, 0.035);
    ba.position.set(0, 2.3, 0.02);
    g.add(c, ba);
    g.position.set(px, land(px, pz), pz);
    g.rotation.y = f.panel;
    W.put(g);
    W.box(px, pz, f.panel, 0.95, 0.12, land(px, pz) + 2.3);
    // en asfalto, la raya de salida; El Barrizal ya tiene su arco
    if (id === 'barro') continue;
    const [a, b] = pts,
      R = nearestRoad(a[0], a[1]),
      s = new THREE.Mesh(
        new THREE.PlaneGeometry(R.r.w * 2 - 0.3, 0.9),
        new THREE.MeshStandardMaterial({ map: cuadros, roughness: 0.9 }),
      );
    s.rotation.x = -Math.PI / 2;
    const l = group(s);
    l.position.set(a[0], R.p.y + 0.085, a[1]);
    l.rotation.order = 'YXZ';
    l.rotation.y = Math.atan2(R.p.tx, R.p.tz);
    const q = R.r.S[Math.min(R.r.S.length - 1, R.i + 1)],
      o = R.r.S[Math.max(0, R.i - 1)];
    l.rotation.x = -Math.atan2(q.y - o.y, 2);
    l.userData.apoyado = true;
    W.put(l);
    void b;
  }
}
