// El paisaje: suelo, calles, agua, vía y todos los sitios que merece la pena visitar.
import { PUEBLO, ROTULO } from './config.js';
import * as THREE from 'three';
import { bake } from './kit3d.js';
import { calle } from './red.js';
import {
  box,
  pisa,
  rbox,
  cyl,
  sphere,
  torus,
  tube,
  group,
  canvasTex,
  glow,
  M,
  C,
  col,
  tmat,
  sign,
  gable,
  bench,
} from './build3d.js';
import { swanBoat, rowboat, person, fuse, tractor, silo } from './models.js';
import {
  X0,
  X1,
  Z0,
  Z1,
  LAKE,
  ISLE,
  ROADS,
  RAIL,
  RIVER,
  DECKS,
  ground,
  land,
  kindAt,
  water,
  noise,
  nearestRoad,
  lakeD,
  RAMPS,
  relieve,
} from './terrain.js';
import { florGeo } from './flores.js';
import { mallaCalles, suelo } from './calles.js';
import { waters as W0 } from './water.js';
import { puenteTren, pasarela, tuneles, presa, torrente, sendero, corte, barrizal, glorieta, salidas, farero } from './obras.js';
import { roadSign, arrows, paper, showcase } from './drawn.js';
import { SPOTS, FUN, BUILDINGS } from './town.js';
import { clamp, lerp } from './util.js';
import { inclina, cimiento, tronco, falda, copa, contacto, hojas } from './posar.js';
const V3 = THREE.Vector3,
  tau = Math.PI * 2;
const K = {
  red: col('#c7362c', 0.55),
  blue: col('#33588f', 0.6),
  yel: col('#efb62c', 0.6),
  teal: col('#2f8f89', 0.6),
  rock: col('#8b8a88', 0.95),
  conc: col('#b9b7ae', 0.95),
  plank: col('#a87b4f', 0.9),
  dirt: col('#b08a5a', 1),
  grav: col('#8d857a', 1),
  rail: col('#6f7680', 0.35, 0.8),
  hay: col('#d9b45a', 0.95),
  pink: col('#e58fa6', 0.7),
  night: new THREE.MeshBasicMaterial({ color: '#05070c' }),
};
export const rng = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

// ───── suelo ─────
export function terrainMesh(W) {
  const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, userData: { suelo: true } }),
    c = new THREE.Color(),
    P = {
      a: new THREE.Color('#5f8544'),
      b: new THREE.Color('#7f9f52'),
      dry: new THREE.Color('#a3a45c'),
      sand: new THREE.Color('#d8c48e'),
      rock: new THREE.Color('#8f8a83'),
      snow: new THREE.Color('#f1f3f7'),
      dirt: new THREE.Color('#a9875a'),
      bed: new THREE.Color('#5d6a58'),
      lawn: new THREE.Color('#6d9150'),
    };
  suelo(mt);
  const paint = (x, z, h, ny) => {
    const n = noise(x * 1.7 + 50, z * 1.7),
      k = kindAt(x, z);
    c.lerpColors(P.a, P.b, clamp(n * 1.5 - 0.2));
    c.lerp(P.dry, clamp((h - 9) / 16) * 0.8);
    if (z > 60 && h < 1.7 && lakeD(x, z) < 1.42) {
      c.lerp(P.sand, clamp((1.7 - h) / 0.7));
      if (h < 0) c.lerp(P.bed, clamp(-h / 2.5));
    }
    c.lerp(P.rock, clamp((0.8 - ny) / 0.16) * clamp((h - 1) / 2));
    c.lerp(P.snow, clamp((h - 27 - n * 6) / 5) * clamp((ny - 0.35) / 0.2));
    if (k === 4) c.lerp(P.dirt, 0.4);
    if (k === 5) c.lerp(P.lawn, 0.6);
    return c;
  };
  W.tierra = { mt, paint };
  const N = 40;
  for (let cx = X0; cx < X1; cx += N)
    for (let cz = Z0; cz < Z1; cz += 50) {
      const w = N,
        d = 50,
        // más fino donde están los saltos del circuito
        saltos = RAMPS.some(q =>
          q.S.some((p, i) => i % 8 === 0 && p.x > cx - 2 && p.x < cx + N + 2 && p.z > cz - 2 && p.z < cz + 52),
        ),
        alto = saltos ? relieve : land,
        s = saltos ? 0.5 : 1,
        nx = w / s,
        nz = d / s,
        pos = [],
        nor = [],
        cl = [],
        ix = [],
        id = (i, j) => (j + 1) * (nx + 3) + i + 1;
      for (let j = -1; j <= nz + 1; j++)
        for (let i = -1; i <= nx + 1; i++) {
          const sk = i < 0 || j < 0 || i > nx || j > nz,
            x = cx + clamp(i, 0, nx) * s,
            z = cz + clamp(j, 0, nz) * s,
            h = alto(x, z),
            dx = alto(x + 1, z) - alto(x - 1, z),
            dz = alto(x, z + 1) - alto(x, z - 1),
            l = Math.hypot(dx, 2, dz);
          pos.push(x, h - (sk ? 2 : 0), z);
          nor.push(-dx / l, 2 / l, -dz / l);
          const q = paint(x, z, h, 2 / l);
          cl.push(q.r, q.g, q.b);
        }
      for (let j = -1; j <= nz; j++)
        for (let i = -1; i <= nx; i++) {
          const a = id(i, j),
            b = a + 1,
            e = a + nx + 3,
            f = e + 1;
          const y = n => pos[n * 3 + 1];
          if (Math.abs(y(b) - y(e)) <= Math.abs(y(a) - y(f))) ix.push(a, e, b, b, e, f);
          else ix.push(a, e, f, a, f, b);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      g.setIndex(ix);
      g.computeBoundingSphere();
      const o = new THREE.Mesh(g, mt);
      o.receiveShadow = true;
      W.scene.add(o);
      (W.suelos ||= []).push(o);
    }
}
/** Cinta a lo largo de una curva, entre dos distancias al eje. skip(i) deja huecos. */
export function strip(W, S, a, b, dy, m, { skip, closed, da = 0, db = 0, y, live, drape } = {}) {
  const n = S.length,
    last = closed ? n : n - 1,
    step = 30;
  for (let s = 0; s < last; s += step) {
    const pos = [],
      nor = [],
      uv = [];
    for (let i = s; i < Math.min(last, s + step); i++) {
      const p = S[i],
        q = S[(i + 1) % n];
      if (skip?.(i, p, q)) continue;
      const v = (r, k, e) => {
          const X = r.x + r.tz * k,
            Z = r.z - r.tx * k,
            h = y ? y(r) : r.y;
          return [X, (drape ? Math.max(h, land(X, Z)) : h) + dy + e, Z];
        },
        A = v(p, a, da),
        B = v(p, b, db),
        D = v(q, a, da),
        E = v(q, b, db);
      for (const [t, u, w] of [
        [A, 0, i],
        [B, 1, i],
        [D, 0, i + 1],
        [B, 1, i],
        [E, 1, i + 1],
        [D, 0, i + 1],
      ]) {
        pos.push(...t);
        uv.push(u, w);
      }
    }
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const N = g.attributes.normal;
    if (N.getY(0) < 0 || (Math.abs(N.getY(0)) < 0.01 && false)) {
      const P = g.attributes.position.array,
        U = g.attributes.uv.array;
      for (let k = 0; k < P.length; k += 9)
        for (let e = 0; e < 3; e++) [P[k + 3 + e], P[k + 6 + e]] = [P[k + 6 + e], P[k + 3 + e]];
      for (let k = 0; k < U.length; k += 6)
        for (let e = 0; e < 2; e++) [U[k + 2 + e], U[k + 4 + e]] = [U[k + 4 + e], U[k + 2 + e]];
      g.computeVertexNormals();
    }
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true;
    if (live) W.scene.add(o);
    else W.put(o, S[s].x, S[s].z);
  }
}
/** Calles de asfalto y aceras; los caminos de tierra van pintados en el terreno. */
export const roads = W => {
  const L = ROADS[0].S.filter(p => p.br),
    a = L[0],
    b = L.at(-1),
    len = Math.hypot(b.x - a.x, b.z - a.z) + 1.2,
    tx = (b.x - a.x) / (len - 1.2),
    tz = (b.z - a.z) / (len - 1.2);
  W.puente = { x: a.x - tx * 0.6, z: a.z - tz * 0.6, tx, tz, len, S: L };
  mallaCalles(W, strip);
};

/** Pasarela de madera por donde la senda del lago cruza el río. */
export const waters = W => pasarela(W) || W0(W, strip);

// ───── vía ─────
export function rails(W) {
  const S = RAIL.S,
    n = S.length,
    o = { closed: true, skip: (i, p) => p.tun && S[(i + 6) % n].tun && S[(i - 6 + n) % n].tun };
  const cross = (i, p) => {
    if (o.skip(i, p)) return true;
    const q = nearestRoad(p.x, p.z);
    return q.d < q.r.w + q.r.side && Math.abs(q.p.tx * p.tx + q.p.tz * p.tz) < 0.8;
  };
  // el balasto pasa también por debajo de los pasos a nivel y llega hasta los estribos del puente
  const enPuente = (i, p, q) => o.skip(i, p) || (p.br && q.br);
  strip(W, S, -1.5, 1.5, 0.05, K.grav, { ...o, skip: (i, p, q) => cross(i, p) || enPuente(i, p, q) });
  strip(W, S, -1.5, 1.5, 0.0495, K.grav, { ...o, skip: (i, p, q) => !cross(i, p) || enPuente(i, p, q) });
  for (const k of [-1, 1]) {
    strip(W, S, k * 1.5, k * 2.5, 0.05, K.grav, { ...o, db: -0.5, skip: (i, p, q) => cross(i, p) || enPuente(i, p, q) });
    strip(W, S, k * 1.5, k * 2.5, 0.0495, K.grav, { ...o, db: -0.5, skip: (i, p, q) => !cross(i, p) || enPuente(i, p, q) });
    strip(W, S, k * 0.72 - 0.05, k * 0.72 + 0.05, 0.2, K.rail, o);
    strip(W, S, k * 0.72 - 0.05, k * 0.72 - 0.051, 0.2, K.rail, { ...o, db: -0.16 });
    strip(W, S, k * 0.72 + 0.05, k * 0.72 + 0.051, 0.2, K.rail, { ...o, db: -0.16 });
  }
  // en los pasos a nivel, un tablero de goma negra entre los carriles y por fuera, con su bordillo y una rampa de asfalto
  const enPaso = i => cross(i, S[i]) && !o.skip(i, S[i]) && cross((i + 1) % n, S[(i + 1) % n]),
    liso = i => !enPaso(i),
    goma = col('#4a4c51', 0.92),
    canto = col('#c9c3b4', 0.85),
    asf = C.road,
    // la rampa, solo en la calzada: en la acera y la hierba no pinta nada
    enCalle = i => {
      const q = nearestRoad(S[i].x, S[i].z);
      return q.d < q.r.w - 0.3;
    },
    deTierra = i => nearestRoad(S[i].x, S[i].z).r.kind === 'dirt',
    tierra = col('#a9805a', 1),
    junta = col('#2c2d31', 0.95);
  strip(W, S, -0.6, 0.6, 0.175, goma, { closed: true, skip: liso });
  for (const k of [-1, 1]) {
    const tira = (a, b, y, m, op = {}) =>
      strip(W, S, Math.min(k * a, k * b), Math.max(k * a, k * b), y, m, { closed: true, skip: liso, ...op });
    // hueco por donde pasa la pestaña de la rueda
    tira(0.6, 0.67, 0.175, junta, { [k < 0 ? 'da' : 'db']: -0.09 });
    tira(0.77, 0.84, 0.175, junta, { [k < 0 ? 'db' : 'da']: -0.09 });
    tira(0.84, 1.5, 0.175, goma);
    tira(1.5, 1.64, 0.182, canto);
    for (const [m, ti] of [
      [asf, false],
      [tierra, true],
    ])
      tira(1.64, 2.5, 0.18, m, {
        [k < 0 ? 'da' : 'db']: -0.2,
        skip: i => liso(i) || deTierra(i) !== ti || !enCalle(i) || !enCalle((i + 1) % n),
      });
  }
  // juntas entre las placas
  {
    const J = [];
    let l = 0;
    S.forEach((p, i) => {
      const q = S[(i + 1) % n],
        d = Math.hypot(q.x - p.x, q.z - p.z);
      if (!enPaso(i)) return void (l = 0);
      for (let t = 0.6 - (l % 0.6); t < d; t += 0.6)
        J.push([lerp(p.x, q.x, t / d), lerp(p.y, q.y, t / d), lerp(p.z, q.z, t / d), Math.atan2(p.tx, p.tz)]);
      l += d;
    });
    for (const [x0, w] of [
      [0, 1.2],
      [-1.17, 0.66],
      [1.17, 0.66],
    ]) {
      const m = new THREE.InstancedMesh(new THREE.BoxGeometry(w, 0.012, 0.03).translate(x0, 0.172, 0), junta, J.length),
        M = new THREE.Matrix4(),
        Q = new THREE.Quaternion();
      J.forEach(([x, y, z, r], i) =>
        m.setMatrixAt(i, M.compose(new V3(x, y, z), Q.setFromAxisAngle(new V3(0, 1, 0), r), new V3(1, 1, 1))),
      );
      m.receiveShadow = true;
      W.scene.add(m);
    }
  }
  const T = [];
  S.forEach((p, i) => {
    if (!cross(i, p)) T.push(p);
  });
  const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.1, 0.24), C.wood, T.length),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    up = new V3(0, 1, 0),
    one = new V3(1, 1, 1);
  T.forEach((p, i) =>
    tm.setMatrixAt(i, m.compose(new V3(p.x, p.y + 0.1, p.z), q.setFromAxisAngle(up, Math.atan2(p.tx, p.tz)), one)),
  );
  tm.receiveShadow = true;
  tm.layers.set(1);
  W.scene.add(tm);
  puenteTren(W);
  W.portals = [];
}
// ───── sitios ─────
const letter = (t, h, c) => {
  const T = canvasTex(256, 320, x => {
    x.font = '700 330px "Barlow Condensed"';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    x.fillText(t, 128, 178);
  });
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshStandardMaterial({
        map: T,
        alphaTest: 0.5,
        color: i === 3 ? c : '#b8b2a4',
        roughness: 0.8,
        side: THREE.DoubleSide,
      }),
      o = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.8, h), m);
    o.position.set(0, h / 2, i * 0.09);
    o.castShadow = i === 3;
    g.add(o);
    if (i === 3) g.face = m;
  }
  return g;
};
/** Señal de paso a nivel: mástil con el aspa, dos focos con visera, campana, armario y la barrera con su contrapeso. */
function pasoNivel(w) {
  const gris = col('#aab0b6', 0.45, 0.35),
    osc = col('#23262c', 0.6),
    rojo = col('#c7302a', 0.5),
    blanco = col('#f4f2ec', 0.55),
    hor = col('#b5afa2', 0.95);
  // brazo del aspa: punta en flecha, fondo rojo y franja blanca encima
  const pala = (L, an, g, z, m) => {
      const s = new THREE.Shape(),
        h = an / 2;
      s.moveTo(-L + h, -h);
      s.lineTo(L - h, -h);
      s.lineTo(L, 0);
      s.lineTo(L - h, h);
      s.lineTo(-L + h, h);
      s.lineTo(-L, 0);
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: g, bevelEnabled: false }), m);
      o.position.z = z;
      return o;
    },
    aspa = group(
      [0.52, -0.52].map((r, i) => {
        const g = group(
          pala(0.625, 0.175, 0.012, i * 0.03 - 0.013, gris),
          pala(0.62, 0.17, 0.022, i * 0.03, rojo),
          pala(0.545, 0.105, 0.026, i * 0.03 + 0.001, blanco),
        );
        g.rotation.z = r;
        return g;
      }),
    );
  aspa.position.set(0, 2.92, 0.065);
  const foco = x => [
    cyl(0.135, 0.135, 0.05, osc, x, 2.27, 0.1, 22, 'z'),
    // visera: media caña por encima del foco
    (() => {
      const m = osc.clone();
      m.side = THREE.DoubleSide;
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.2, 20, 1, true, -1.75, 3.5), m);
      v.rotation.x = Math.PI / 2;
      v.rotation.y = Math.PI;
      const g = group(v);
      g.position.set(x, 2.27, 0.2);
      return g;
    })(),
  ];
  const fijo = group(
    rbox(0.62, 0.22, 0.86, hor, 0, -0.08, 0.16, 0.03),
    cyl(0.12, 0.12, 0.05, osc, 0, 0.14, 0, 16),
    [0, 1, 2, 3].map(i =>
      cyl(0.018, 0.018, 0.05, gris, Math.sin(i * 1.571 + 0.785) * 0.095, 0.17, Math.cos(i * 1.571 + 0.785) * 0.095, 6),
    ),
    cyl(0.052, 0.062, 3.2, gris, 0, 0.14, 0, 14),
    cyl(0.058, 0.03, 0.05, gris, 0, 3.34, 0, 14),
    aspa,
    rbox(0.09, 0.3, 0.07, gris, 0, 2.77, 0.045, 0.01),
    // tablero de los focos, con ribete blanco
    rbox(0.86, 0.42, 0.045, blanco, 0, 2.06, 0.052, 0.09),
    rbox(0.8, 0.36, 0.045, osc, 0, 2.09, 0.062, 0.08),
    foco(-0.21),
    foco(0.21),
    // campana
    cyl(0.03, 0.11, 0.08, gris, 0, 3.42, 0, 18),
    sphere(0.024, gris, 0, 3.51, 0, 8),
    // cartelito con el número del paso
    rbox(0.34, 0.2, 0.02, col('#1f5f9e', 0.6), 0, 1.6, 0.065, 0.02),
    rbox(0.24, 0.03, 0.006, blanco, 0, 1.71, 0.076, 0.002),
    rbox(0.18, 0.03, 0.006, blanco, 0, 1.65, 0.076, 0.002),
    // máquina de la barrera
    rbox(0.32, 0.84, 0.3, gris, 0, 0.14, 0.32, 0.03),
    rbox(0.36, 0.05, 0.34, col('#8d949b', 0.45, 0.35), 0, 0.97, 0.32, 0.02),
    rbox(0.24, 0.5, 0.012, col('#969da4', 0.5, 0.3), 0, 0.28, 0.473, 0.01),
    [0, 1, 2].map(i => rbox(0.16, 0.012, 0.008, osc, 0, 0.62 + i * 0.035, 0.479, 0.002)),
    cyl(0.012, 0.012, 0.02, osc, 0.08, 0.5, 0.482, 8, 'z'),
  );
  // armario de mandos, al lado
  const arm2 = group(
    rbox(0.62, 0.1, 0.42, hor, 0, 0, 0, 0.02),
    rbox(0.56, 0.98, 0.36, gris, 0, 0.1, 0, 0.02),
    rbox(0.64, 0.05, 0.44, col('#8d949b', 0.45, 0.35), 0, 1.07, 0, 0.015),
    box(0.012, 0.86, 0.008, osc, 0, 0.16, 0.182),
    [-0.14, 0.14].map(x => [0, 1, 2, 3].map(i => box(0.17, 0.012, 0.01, osc, x, 0.84 + i * 0.035, 0.182))),
    rbox(0.02, 0.09, 0.02, osc, 0.04, 0.55, 0.19, 0.006),
  );
  arm2.position.set(0.95, 0, -0.35);
  fijo.add(arm2);
  const luces = new THREE.Group(),
    L = [-0.21, 0.21].map(x => {
      const m = glow('#ff2a1a', 0);
      m.color.set('#6e1511');
      m.roughness = 0.25;
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), m);
      o.rotation.x = Math.PI / 2;
      o.scale.y = 0.35;
      o.position.set(x, 2.27, 0.125);
      luces.add(o);
      return m;
    });
  // barrera: tubo que se afina, a franjas, con la luz de la punta y el contrapeso detrás
  const LG = w * 1.12,
    tr = 9,
    ra = i => 0.052 - 0.022 * (i / tr),
    arm = group(
      Array.from({ length: tr }, (_, i) =>
        cyl(ra(i + 1), ra(i), LG / tr, i % 2 ? rojo : blanco, 0.16 + ((i + 0.5) * LG) / tr, 0, 0, 12, 'x'),
      ),
      [0.28, 0.55, 0.82].map(t => rbox(0.05, 0.05, 0.012, col('#ff5a3a', 0.25), 0.16 + LG * t, -0.025, 0.045, 0.008)),
      sphere(0.036, col('#ff5a3a', 0.25), 0.18 + LG, 0, 0, 10),
      cyl(0.085, 0.085, 0.36, osc, 0, 0, 0, 18, 'z'),
      [-1, 1].map(s => [
        rbox(0.5, 0.07, 0.02, gris, -0.13, -0.035, s * 0.185, 0.01),
        rbox(0.2, 0.24, 0.07, osc, -0.36, -0.12, s * 0.23, 0.02),
      ]),
    );
  for (const c of [arm]) fuse(c, true);
  arm.traverse(o => (o.castShadow = true));
  return { fijo, luces, L, arm };
}
/** Lo que va pintado en el suelo antes de las vías: línea de detención y aspa. */
function pintaPaso(W, r, i0, k, lejos) {
  const N = r.S.length,
    PASO = Math.hypot(r.S[1].x - r.S[0].x, r.S[1].z - r.S[0].z), // metros entre muestra y muestra
    m = new THREE.MeshStandardMaterial({
      color: '#efece2',
      roughness: 0.9,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
    P = [],
    I = [],
    // u: metros a lo largo desde el paso · v: metros desde el eje, hacia el lado de quien llega
    pt = (u, v) => {
      const f = clamp(i0 + (k * u) / PASO, 0, N - 1.001),
        a = r.S[Math.floor(f)],
        b = r.S[Math.floor(f) + 1],
        t = f - Math.floor(f),
        x = lerp(a.x, b.x, t) + a.tz * v * k,
        z = lerp(a.z, b.z, t) - a.tx * v * k;
      P.push(x, ground(x, z) + 0.035, z);
      return P.length / 3 - 1;
    },
    banda = (u0, v0, u1, v1, an, n) => {
      const l = Math.hypot(u1 - u0, v1 - v0),
        nu = (-(v1 - v0) / l) * (an / 2),
        nv = ((u1 - u0) / l) * (an / 2);
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          u = lerp(u0, u1, t),
          v = lerp(v0, v1, t),
          a = pt(u + nu, v + nv);
        pt(u, v);
        pt(u - nu, v - nv);
        if (j) for (const e of [0, 1]) I.push(a - 3 + e, a - 2 + e, a + e, a - 2 + e, a + 1 + e, a + e);
      }
    };
  const d = lejos * PASO;
  banda(d - 0.4, 0.15, d - 0.4, r.w - 0.2, 0.32, 8);
  if (N * PASO > 20) {
    banda(d + 2.2, 0.45, d + 5, r.w - 0.5, 0.14, 12);
    banda(d + 2.2, r.w - 0.5, d + 5, 0.45, 0.14, 12);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const o = new THREE.Mesh(g, m);
  o.receiveShadow = true;
  W.scene.add(o);
}
export function landmarks(W) {
  const S = W.scene,
    put = W.put,
    at = (g, x, z, r = 0, y) => {
      if (g.isMesh) g = group(g);
      g.position.set(x, y ?? ground(x, z), z);
      g.rotation.y = r;
      return put(g);
    },
    live = (g, x, z, r = 0, y) => {
      g.position.set(x, y ?? ground(x, z), z);
      g.rotation.y = r;
      S.add(g);
      g.traverse(o => {
        if (o.isMesh && !o.userData.live) o.castShadow = true;
      });
      return g;
    },
    cir = (x, z, r) => W.cir(x, z, r),
    rn = rng(9917),
    bulbs = (W.bulbs = []);
  const garland = (a, b, n, sag = 0.8) => {
    put(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], b], 0.02, C.dark, 10), a[0], a[2]);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      bulbs.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t) * 0.98 - 0.08, lerp(a[2], b[2], t)]);
    }
  };
  // montañas del fondo
  {
    const n = 220,
      m = 16,
      pos = [],
      cl = [],
      ix = [],
      c = new THREE.Color(),
      lo = new THREE.Color('#5f7486'),
      mi = new THREE.Color('#8b99a8'),
      sn = new THREE.Color('#eef2f7');
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * tau,
          k = j / m,
          e = i % n,
          pk =
            34 +
            44 * Math.pow(Math.abs(Math.sin(a * 5.5 + 1) * 0.6 + Math.sin(a * 13) * 0.4), 0.8) +
            9 * Math.sin(a * 29 + 2) +
            4 * Math.sin(a * 61),
          up = k < 0.55 ? Math.pow(k / 0.55, 1.25) : 1 - (k - 0.55) * 0.5,
          R = 176 + k * 120 + 10 * Math.sin(a * 23 + j) * k,
          h = -12 + pk * 1.25 * up + (j > 2 ? noise(e * 9 + j * 31, j * 17 + e * 5) * 13 - 6 : 0) * (k < 0.55 ? 1 : 0.4);
        pos.push(Math.cos(a) * R, h, 20 + Math.sin(a) * R);
        c.lerpColors(lo, mi, clamp(h / 40)).lerp(sn, clamp((h - 38) / 14));
        cl.push(c.r, c.g, c.b);
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
      }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setIndex(ix);
    g = g.toNonIndexed();
    g.computeVertexNormals();
    S.add(
      new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, flatShading: true }),
      ),
    );
  }
  // puente cubierto
  {
    const S0 = ROADS[0].S,
      L = S0.filter(p => p.br),
      a = L[0],
      b = L.at(-1),
      x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2,
      len = Math.hypot(b.x - a.x, b.z - a.z) + 1.4,
      yaw = Math.atan2(b.x - a.x, b.z - a.z),
      y = (a.y + b.y) / 2,
      g = new THREE.Group(),
      red = tmat('wood', '#a8433a');
    for (const k of [-1, 1]) {
      g.add(
        box(0.26, 1.1, len, red, k * 4.1, 0, 0, 0.4),
        box(0.3, 0.22, len, C.trim, k * 4.1, 1.1, 0),
        box(0.3, 0.4, len, C.wood, k * 4.1, 4.4, 0),
      );
      for (let i = 0; i <= 6; i++) g.add(box(0.28, 4.5, 0.28, C.wood, k * 4.1, 0, -len / 2 + 0.2 + (i * (len - 0.4)) / 6));
      for (let i = 0; i < 6; i++)
        g.add(
          tube(
            [
              [k * 4.1, 1.2, -len / 2 + 0.2 + (i * (len - 0.4)) / 6],
              [k * 4.1, 4.4, -len / 2 + 0.2 + ((i + 1) * (len - 0.4)) / 6],
            ],
            0.09,
            C.wood,
            1,
          ),
        );
      W.box(x, z, yaw, 0.25, len / 2, y + 1.2, k * 4.1, 0);
    }
    const rf = gable(len, 8.2, 2.3, tmat('shingle', '#5a5f68'), 4.7, red, 0.5);
    rf.rotation.y = Math.PI / 2;
    g.add(rf, box(8.6, 0.5, len, C.wood, 0, -0.95, 0));
    for (const k of [-1, 1]) {
      const s = sign('PUENTE VIEJO · 1896', 4.6, 0.62, '#fff1c9');
      s.position.set(0, 5.35, k * (len / 2 + 0.56));
      if (k < 0) s.rotation.y = Math.PI;
      g.add(s);
      bulbs.push([x + Math.sin(yaw) * k * len * 0.25, y + 4.3, z + Math.cos(yaw) * k * len * 0.25]);
    }
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    put(g);
    W.bridge = { x, z, yaw, len, y };
    W.em.push({ x, y: y + 3.8, z, c: '#ffc27a', k: 14, g: 'c' });
    // tablones de lado a lado, a ras del asfalto en las dos bocas, y una pletina en cada junta
    {
      const { x: X, z: Z, tx, tz, len: D } = W.puente,
        alto = t => {
          const q = calle(X + tx * t, Z + tz * t);
          return q.y + 0.05;
        },
        n = Math.floor(D / 0.32),
        o = new THREE.InstancedMesh(new THREE.BoxGeometry(8.1, 0.12, D / n - 0.018), K.plank, n),
        M = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        E = new THREE.Euler(0, 0, 0, 'YXZ'),
        co = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * D) / n;
        E.set(-Math.atan2(alto(t + 0.3) - alto(t - 0.3), 0.6), Math.atan2(tx, tz), 0);
        o.setMatrixAt(i, M.compose(new V3(X + tx * t, alto(t) - 0.06, Z + tz * t), q.setFromEuler(E), new V3(1, 1, 1)));
        o.setColorAt(i, co.setScalar(0.72 + 0.26 * Math.abs(Math.sin(i * 12.9))));
      }
      o.receiveShadow = true;
      o.computeBoundingSphere();
      W.scene.add(o);
      for (const t of [0, D]) {
        const g = group(box(6.9, 0.05, 0.3, C.metal, 0, -0.035, 0));
        g.position.set(X + tx * t, alto(t), Z + tz * t);
        g.rotation.y = Math.atan2(tx, tz);
        g.userData.apoyado = true;
        put(g);
      }
    }
  }
  tuneles(W);
  // muelle, feria y embarcaderos
  for (const [x, z, hw, hl, a, y] of DECKS) {
    const g = group(box(hw * 2, 0.16, hl * 2, K.plank, 0, -0.16, 0));
    for (let i = 0; i < (hl * 2) / 0.6; i++) g.add(box(hw * 2 + 0.06, 0.02, 0.05, C.wood, 0, 0, -hl + 0.3 + i * 0.6));
    for (const k of [-1, 1])
      for (let i = 0; i <= Math.round(hl / 2); i++)
        g.add(
          cyl(0.16, 0.18, y + 4.4, C.wood, k * (hw - 0.2), -4.4 - y, -hl + 0.4 + (i * (hl * 2 - 0.8)) / Math.round(hl / 2), 8),
        );
    g.position.set(x, y, z);
    g.rotation.y = a;
    put(g);
  }
  const rail = (pts, y) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = Math.atan2(b[0] - a[0], b[1] - a[1]),
        x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2,
        g = group(box(0.09, 0.09, L, C.white, 0, 0.95, 0), box(0.06, 0.06, L, C.white, 0, 0.5, 0));
      for (let q = 0; q <= Math.round(L / 2); q++) g.add(box(0.1, 1, 0.1, C.white, 0, 0, -L / 2 + (q * L) / Math.round(L / 2)));
      g.position.set(x, y, z);
      g.rotation.y = r;
      put(g);
      W.box(x, z, r, 0.1, L / 2, y + 0.95);
    }
  };
  rail(
    [
      [50.08, 69.2],
      [50.08, 89.4],
    ],
    1.5,
  );
  rail(
    [
      [50.1, 94.6],
      [50.1, 96.9],
      [41.9, 96.9],
      [41.9, 98],
    ],
    1.5,
  );
  rail(
    [
      [41.92, 69.2],
      [41.92, 82.1],
    ],
    1.5,
  );
  rail(
    [
      [42.8, 97.9],
      [25.1, 97.9],
      [25.1, 82.1],
      [41.9, 82.1],
    ],
    1.5,
  );
  for (const z of [70, 77, 84, 91]) {
    for (const k of [-1, 1])
      at(group(cyl(0.07, 0.09, 4, C.white, 0, 0, 0, 8), sphere(0.13, K.red, 0, 4.05, 0, 8)), 46 + k * 3.9, z, 0, 1.5);
    garland([42.1, 5.4, z], [49.9, 5.4, z], 9, 0.7);
    if (z < 91) for (const k of [-1, 1]) garland([46 + k * 3.9, 5.4, z], [46 + k * 3.9, 5.4, z + 7], 8, 0.7);
  }
  {
    const s = sign('PARQUE DEL MUELLE', 6.6, 1, '#ffd27a', true);
    s.position.set(46, 7.16, 68.84);
    s.rotation.y = Math.PI;
    S.add(s);
    W.glows.push(s);
    at(
      group(
        box(0.3, 5.2, 0.3, K.red, -4, 0, 0),
        box(0.3, 5.2, 0.3, K.red, 4, 0, 0),
        box(8.6, 1.3, 0.2, C.dark, 0, 5, 0.1),
        box(8.9, 0.16, 0.4, K.yel, 0, 6.3, 0.1),
      ),
      46,
      69,
      0,
      1.5,
    );
  }
  {
    // noria
    const w = (W.wheel = new THREE.Group()),
      R = 8.2,
      cab = [];
    for (const k of [-1, 1]) {
      w.add(torus(R, 0.09, C.white, 0, 0, k * 0.75, false), torus(R * 0.6, 0.05, K.red, 0, 0, k * 0.75, false));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * tau;
        w.add(
          tube(
            [
              [0, 0, k * 0.75],
              [Math.cos(a) * R, Math.sin(a) * R, k * 0.75],
            ],
            0.05,
            i % 2 ? C.white : K.red,
            1,
          ),
        );
      }
    }
    w.add(cyl(0.5, 0.5, 2, K.yel, 0, 0, 0, 18, 'z'));
    W.rim = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 5), new THREE.MeshBasicMaterial({ toneMapped: false }), 60);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * tau;
      W.rim.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.cos(a) * R, Math.sin(a) * R, i % 2 ? 0.86 : -0.86));
      W.rim.setColorAt(i, new THREE.Color(1, 1, 1));
    }
    w.add(W.rim);
    const cs = ['#e2574c', '#efb62c', '#3aa6a0', '#3f7fd8', '#e2712a'];
    bake(w.children.length ? w : w);
    for (let i = 0; i < 10; i++) {
      // cabina abierta: suelo, antepecho, dos bancos corridos, postes y techo
      const m = col(cs[i % 5], 0.45),
        g = group(
          rbox(1.62, 0.1, 1.24, m, 0, -2.06, 0, 0.04),
          [-1, 1].map(k => [
            rbox(1.62, 0.62, 0.07, m, 0, -1.98, k * 0.585, 0.03),
            rbox(0.07, 0.62, 1.12, m, k * 0.775, -1.98, 0, 0.03),
            rbox(1.66, 0.06, 0.11, C.white, 0, -1.37, k * 0.585, 0.025),
            rbox(0.11, 0.06, 1.24, C.white, k * 0.775, -1.37, 0, 0.025),
            box(0.36, 0.06, 1.08, C.wood, k * 0.56, -1.6, 0),
            box(0.3, 0.3, 1.0, C.wood, k * 0.59, -1.95, 0),
            [-1, 1].map(q => cyl(0.03, 0.03, 1.08, C.white, k * 0.74, -1.38, q * 0.55, 8)),
          ]),
          cyl(0.06, 1.12, 0.34, m, 0, -0.32, 0, 24),
          cyl(1.12, 1.12, 0.05, C.white, 0, -0.36, 0, 24),
          cyl(0.07, 0.07, 1.62, C.metal, 0, 0, 0, 10, 'z'),
          cyl(0.04, 0.04, 0.3, C.metal, 0, -0.14, 0, 8),
        );
      fuse(g);
      cab.push(g);
      S.add(g);
    }
    W.cabs = cab;
    W.wheelAt = [34, 1.5 + R + 2.6, 93, R];
    w.position.set(34, W.wheelAt[1], 93);
    S.add(w);
    for (const k of [-1, 1])
      at(
        group(
          tube(
            [
              [-4.2, 0, 0],
              [0, R + 2.6, 0],
            ],
            0.2,
            C.white,
            1,
          ),
          tube(
            [
              [4.2, 0, 0],
              [0, R + 2.6, 0],
            ],
            0.2,
            C.white,
            1,
          ),
          box(5, 0.16, 0.16, C.white, 0, 4.4, 0),
        ),
        34,
        93 + k * 1.35,
        0,
        1.5,
      );
    // andén de madera con su escalón, y el puesto del taquillero
    at(
      group(
        box(4, 0.3, 2, K.red, 0, 0, 0),
        pisa(box(4.02, 0.05, 2.02, C.wood, 0, 0.29, 0)),
        pisa(box(2, 0.15, 0.4, C.wood, 0, 0, -1.2)),
      ),
      34,
      90.4,
      0,
      1.5,
    );
    {
      const v = person('w5'),
        x = FUN.noria.x,
        z = FUN.noria.z + 1.7,
        yaw = Math.PI,
        s = sign('BILLETES', 1.5, 0.34, '#ffd27a');
      v.position.set(x, 1.5, z);
      v.rotation.y = yaw;
      v.limbs.A.rotation.x = -0.75;
      v.limbs.B.rotation.x = -0.55;
      S.add(v);
      W.taquillero = v;
      // atril con el rollo de billetes, la caja y el precio
      at(
        group(
          rbox(1.5, 0.84, 0.42, K.red, 0, 0, 0, 0.03),
          [-0.5, 0, 0.5].map(q => box(0.24, 0.82, 0.02, C.white, q, 0.01, 0.212)),
          box(1.62, 0.06, 0.54, C.wood, 0, 0.84, 0),
          cyl(0.11, 0.11, 0.09, col('#f2c14a', 0.8), -0.48, 0.99, 0.02, 20, 'x'),
          cyl(0.035, 0.035, 0.1, C.dark, -0.48, 0.99, 0.02, 12, 'x'),
          rbox(0.3, 0.16, 0.24, C.metal, 0.45, 0.9, 0, 0.02),
          [-0.76, 0.76].map(q => cyl(0.03, 0.03, 2.35, C.white, q, 0, -0.12, 8)),
          box(1.72, 0.46, 0.06, C.dark, 0, 2.2, -0.12),
        ),
        x,
        z - 0.62,
        yaw,
        1.5,
      );
      s.position.set(x, 1.5 + 2.43, z - 0.62 + 0.08);
      s.rotation.y = yaw;
      s.position.z -= 0.0;
      S.add(s);
      W.glows.push(s);
      W.box(x, z - 0.62, yaw, 0.8, 0.27, 3.6);
      cir(x, z, 0.4);
    }
    for (const x of [-4.2, 4.2]) for (const k of [-1, 1]) cir(34 + x, 93 + k * 1.35, 0.35);
    W.em.push({ x: 34, y: 7, z: 88.5, c: '#ffb0c8', k: 26, g: 'c' });
  }
  const stall = (x, z, r, c, t, sc, who) => {
    const cc = col(c, 0.7),
      g = group(
        box(3, 1.05, 2, C.white, 0, 0, 0),
        box(3.16, 0.08, 2.16, C.wood, 0, 1.05, 0),
        box(3.04, 0.12, 2.04, C.wood, 0, 0, 0),
        [
          [-1.4, -0.9],
          [1.4, -0.9],
          [-1.4, 0.9],
          [1.4, 0.9],
        ].map(([a, b]) => box(0.09, 1.6, 0.09, C.white, a, 1.05, b)),
        box(2.8, 1.5, 0.06, cc, 0, 1.13, -0.92),
      );
    for (let i = 0; i < 10; i++)
      if (i % 2)
        g.add(
          box(0.3, 0.93, 0.02, cc, -1.35 + i * 0.3, 0.12, 1.005),
          box(0.02, 0.93, 0.2, cc, 1.505, 0.12, -0.9 + i * 0.2),
          box(0.02, 0.93, 0.2, cc, -1.505, 0.12, -0.9 + i * 0.2),
        );
    for (let i = 0; i < 6; i++) {
      const m = i % 2 ? C.white : cc;
      g.add(
        box(0.56, 0.08, 2.8, m, -1.4 + i * 0.56, 2.65 + (i % 2) * 0.002, 0),
        cyl(0.28, 0.28, 0.06, m, -1.4 + i * 0.56, 2.63, 1.4, 14, 'z'),
      );
    }
    const cone = (a, b, m, tops) => [cyl(0.09, 0.02, 0.26, m, a, 1.13, b, 10), tops];
    if (t === 'CHURROS') {
      g.add(cyl(0.3, 0.26, 0.3, C.metal, -1, 1.13, 0.3, 18), cyl(0.27, 0.27, 0.02, col('#d9982f', 0.2), -1, 1.42, 0.3, 18));
      for (let i = 0; i < 4; i++)
        g.add(
          cone(
            0.2 + i * 0.32,
            0.7,
            col(i % 2 ? '#f4efe4' : '#c7362c'),
            [0, 1, 2, 3].map(k =>
              tube(
                [
                  [0.2 + i * 0.32 + (k - 1.5) * 0.04, 1.3, 0.7],
                  [0.2 + i * 0.32 + (k - 1.5) * 0.07, 1.62, 0.7 + (k % 2) * 0.05],
                ],
                0.024,
                col('#c98a3f'),
                2,
              ),
            ),
          ),
        );
      g.add(
        box(0.7, 0.05, 0.4, C.metal, -0.2, 1.13, 0.6),
        [0, 1, 2, 3, 4, 5].map(i => cyl(0.028, 0.028, 0.5, col('#c98a3f'), -0.45 + i * 0.1, 1.2 + (i % 2) * 0.05, 0.6, 7, 'z')),
      );
    }
    if (t === 'PALOMITAS') {
      g.add(
        box(0.9, 0.06, 0.6, K.red, -0.7, 1.13, 0.45),
        box(0.95, 0.1, 0.65, K.red, -0.7, 1.95, 0.45),
        [
          [-1.12, 0.17],
          [-0.28, 0.17],
          [-1.12, 0.73],
          [-0.28, 0.73],
        ].map(([a, b]) => box(0.04, 0.8, 0.04, K.yel, a, 1.15, b)),
      );
      for (let i = 0; i < 50; i++) {
        const u = (i * 0.37) % 0.76;
        g.add(
          sphere(
            0.055,
            i % 4 ? col('#fff6d6') : col('#f6d98a'),
            -1.08 + u,
            1.23 + ((i * 0.61) % 1) * 0.36 * (1 - Math.abs(u / 0.76 - 0.5)),
            0.2 + ((i * 0.23) % 0.5),
            5,
          ),
        );
      }
      for (let i = 0; i < 4; i++)
        g.add(
          box(0.2, 0.28, 0.2, i % 2 ? K.red : C.white, 0.25 + i * 0.32, 1.13, 0.7),
          [0, 1, 2, 3, 4].map(k =>
            sphere(0.055, col('#fff6d6'), 0.25 + i * 0.32 + Math.cos(k * 1.3) * 0.06, 1.44, 0.7 + Math.sin(k * 1.3) * 0.06, 5),
          ),
        );
    }
    if (t === 'HELADOS') {
      ['#f4b8c4', '#fff4d8', '#8a5134', '#a8d8b0', '#e58fa6'].forEach((q, i) =>
        g.add(
          cyl(0.17, 0.15, 0.16, C.metal, -1.1 + i * 0.42, 1.13, 0.3, 14),
          sphere(0.15, col(q, 0.6), -1.1 + i * 0.42, 1.27, 0.3, 10),
          cone(-1.05 + i * 0.42, 0.75, col('#d9a45a'), [sphere(0.1, col(q, 0.6), -1.05 + i * 0.42, 1.44, 0.75, 10)]),
        ),
      );
      // la bandeja con agujeros que sujeta los cucuruchos
      g.add(
        box(2.1, 0.05, 0.26, C.white, -0.21, 1.27, 0.75),
        [-1.2, 0.78].map(q => box(0.05, 0.14, 0.24, C.white, q, 1.13, 0.75)),
      );
      g.add(
        cyl(0.3, 0.04, 0.8, col('#d9a45a'), 0, 2.95, 0.7, 14),
        sphere(0.32, K.pink, 0, 3.86, 0.7, 14),
        sphere(0.24, C.white, 0, 4.24, 0.7, 14),
        sphere(0.08, K.red, 0, 4.52, 0.7, 8),
      );
    }
    const v = person(who);
    v.position.set(0.15, 0.74, -0.35); // de pie en una tarima: se le ve de cintura para arriba
    v.limbs.A.rotation.x = -0.9;
    v.limbs.B.rotation.x = -0.7;
    g.add(v);
    // para charlar: el muñeco va dentro del puesto, así que se da el sitio de delante
    if (who !== 'w3')
      (W.puesteros ||= []).push([
        who,
        { position: { x: x + Math.sin(r) * 1.9, z: z + Math.cos(r) * 1.9, y: ground(x, z) + 0.7 }, visible: true },
      ]);
    const y = ground(x, z),
      s = sign(t, 2.7, 0.44, sc);
    g.add(box(3, 0.55, 0.08, C.dark, 0, 2.72, 1.38));
    s.position.set(x + Math.sin(r) * 1.45, y + 3, z + Math.cos(r) * 1.45);
    s.rotation.y = r;
    S.add(s);
    W.glows.push(s);
    W.box(x, z, r, 1.55, 1.05, y + 2.7);
    at(g, x, z, r);
    W.em.push({ x: x + Math.sin(r) * 1.8, y: y + 2.4, z: z + Math.cos(r) * 1.8, c: '#ffc27a', k: 7, g: 'c' });
  };
  stall(27.3, 85.4, Math.PI / 2, '#c7362c', 'CHURROS', '#ffd27a', 'w1');
  stall(27.3, 91, Math.PI / 2, '#2f8f89', 'PALOMITAS', '#8ff5e6', 'w2');
  stall(43.4, 80, Math.PI / 2, '#efb62c', 'HELADOS', '#ffb6d0', 'w3');
  {
    const g = new THREE.Group();
    ['#e2574c', '#efb62c', '#3aa6a0', '#8d6bd1', '#e58fa6', '#3f7fd8'].forEach((c, i) => {
      const a = i * 1.05,
        x = Math.cos(a) * 0.35,
        z = Math.sin(a) * 0.35,
        y = 2.1 + (i % 3) * 0.32;
      const b = sphere(0.24, col(c, 0.3), x, y, z, 14);
      b.scale.y = 1.2;
      g.add(
        b,
        tube(
          [
            [0, 0.95, 0],
            [x, y - 0.28, z],
          ],
          0.008,
          C.white,
          3,
        ),
      );
    });
    W.balloons = live(g, 44, 73.5, 0, 1.5);
    at(group(cyl(0.3, 0.36, 0.95, K.red, 0, 0, 0, 12)), 44, 73.5, 0, 1.5);
    cir(44, 73.5, 0.4);
  }
  at(bench(0, 0), 45, 95.8, Math.PI, 1.5);
  at(bench(0, 0), 47.6, 95.8, Math.PI, 1.5);
  cir(45, 95.8, 0.6);
  cir(47.6, 95.8, 0.6);
  // pesca: noray, nevera con hielo, cubo y una caja de aparejos
  at(
    group(
      cyl(0.13, 0.15, 0.5, C.wood, -0.95, 0, 0.95, 12),
      cyl(0.17, 0.17, 0.06, C.wood, -0.95, 0.46, 0.95, 12),
      rbox(0.62, 0.34, 0.4, K.blue, 0.95, 0, 0.55, 0.05),
      rbox(0.66, 0.09, 0.44, C.white, 0.95, 0.33, 0.55, 0.035),
      tube(
        [
          [0.66, 0.3, 0.55],
          [0.72, 0.56, 0.55],
          [1.18, 0.56, 0.55],
          [1.24, 0.3, 0.55],
        ],
        0.012,
        C.metal,
        12,
      ),
      cyl(0.15, 0.115, 0.28, C.metal, 0.92, 0, -0.05, 18),
      cyl(0.135, 0.135, 0.01, col('#3f7f97', 0.15), 0.92, 0.22, -0.05, 18),
      rbox(0.4, 0.14, 0.24, K.red, 0.9, 0, -0.55, 0.02),
      rbox(0.12, 0.025, 0.03, C.dark, 0.9, 0.14, -0.55, 0.01),
    ),
    4,
    87,
    0,
    0.9,
  );
  for (const [x, z] of [
    [2.8, 73],
    [5.2, 88.6],
  ]) {
    at(group(cyl(0.06, 0.08, 2.4, C.wood, 0, 0, 0, 7), box(0.3, 0.36, 0.3, C.dark, 0, 2.3, 0)), x, z, 0, 0.9);
    bulbs.push([x, 3.35, z]);
  }
  at(rowboat(), 7, 83.5, 0.1, 0.02);
  at(rowboat(), -12.5, 75.5, 2.3, 0.02);
  // barcas cisne
  W.swans = [
    [51.9, 90.5, 1.4],
    [52, 93.6, 1.7],
    [52.6, 87.3, 1.2],
  ].map(([x, z, r]) => {
    const g = swanBoat();
    live(g, x, z, r, 0.1);
    g.home = [x, z, r];
    return g;
  });
  // embarcadero de la isla: cartel de la barca de vuelta
  {
    const x = 74.9,
      z = 103.4,
      g = group(cyl(0.06, 0.07, 2.1, C.wood, 0, 0, 0, 8), box(1.7, 0.62, 0.07, K.blue, 0, 1.5, 0)),
      y = ground(x, z);
    at(g, x, z, 0.9 + Math.PI / 2, y);
    for (const k of [0, 1]) {
      const q = sign('BARCA DE VUELTA', 1.5, 0.36, '#ffffff');
      q.position
        .set(x, y + 1.82, z)
        .add(new V3(Math.sin(0.9 + Math.PI / 2 + k * Math.PI) * 0.05, 0, Math.cos(0.9 + Math.PI / 2 + k * Math.PI) * 0.05));
      q.rotation.y = 0.9 + Math.PI / 2 + k * Math.PI;
      S.add(q);
    }
  }
  // faro
  {
    const y = ground(ISLE.x, ISLE.z),
      g = group(
        cyl(2.4, 2.8, 0.7, C.stone, 0, -0.3, 0, 18),
        cyl(2.8, 3.4, 2.4, C.stone, 0, -2.6, 0, 18),
        [0, 1, 2, 3, 4].map(i =>
          cyl(1.75 - (i + 1) * 0.14, 1.75 - i * 0.14, 1.9, i % 2 ? K.red : C.white, 0, 0.4 + i * 1.9, 0, 20),
        ),
        // galería con barandilla, montantes de la linterna y la lente por dentro
        cyl(1.7, 1.15, 0.45, C.white, 0, 9.5, 0, 24),
        cyl(1.8, 1.7, 0.12, C.dark, 0, 9.95, 0, 24),
        [0.38, 0.72].map(q => torus(1.68, 0.025, C.dark, 0, 10.05 + q, 0)),
        Array.from({ length: 14 }, (_, i) => {
          const a = (i * tau) / 14;
          return cyl(0.025, 0.025, 0.74, C.dark, Math.sin(a) * 1.68, 10.05, Math.cos(a) * 1.68, 6);
        }),
        Array.from({ length: 8 }, (_, i) => {
          const a = (i * tau) / 8;
          return cyl(0.035, 0.035, 1.5, C.dark, Math.sin(a) * 0.86, 10.1, Math.cos(a) * 0.86, 6);
        }),
        torus(0.86, 0.035, C.dark, 0, 10.8, 0),
        cyl(0.95, 0.95, 0.16, C.dark, 0, 10.05, 0, 20),
        cyl(1.2, 1.2, 0.08, K.red, 0, 11.55, 0, 20),
        // ventanucos que suben con la escalera de caracol
        [
          [3.4, 0.7],
          [5.2, 2.2],
          [7.1, 3.7],
          [5.2, 5.3],
          [8.4, 0.2],
        ].map(([h, a]) => {
          const R = 1.75 - ((h - 0.4) / 1.9) * 0.14,
            o = group(
              box(0.52, 0.86, 0.14, C.white, 0, -0.06, 0),
              box(0.36, 0.68, 0.16, col('#31465a', 0.15, 0.25), 0, 0.03, 0),
              box(0.05, 0.68, 0.18, C.white, 0, 0.03, 0),
              box(0.62, 0.07, 0.26, C.stone, 0, -0.1, 0.02),
            );
          o.position.set(Math.sin(a) * (R - 0.02), h, Math.cos(a) * (R - 0.02));
          o.rotation.y = a;
          return o;
        }),
        cyl(
          0.85,
          0.85,
          1.5,
          new THREE.MeshStandardMaterial({ color: '#cfe4f5', roughness: 0.1, emissive: '#ffe2a0', emissiveIntensity: 0.8 }),
          0,
          10.1,
          0,
          14,
        ),
        cyl(0, 1.15, 0.9, K.red, 0, 11.6, 0, 16),
        sphere(0.14, M.brass, 0, 12.6, 0, 8),
        box(1.16, 1.98, 0.2, C.white, 0, 0.4, 1.66),
        box(0.9, 1.8, 0.24, K.blue, 0, 0.4, 1.68),
        [-0.23, 0.23].map(u => [0.2, 1].map(v => box(0.32, 0.6, 0.26, col('#28507f', 0.6), u, 0.4 + v, 1.68))),
        sphere(0.05, M.brass, 0.34, 1.3, 1.82, 10),
      );
    at(g, ISLE.x, ISLE.z, 2.4, y);
    cir(ISLE.x, ISLE.z, 2.5);
    W.box(ISLE.x, ISLE.z, 0, 1.7, 1.7, y + 12);
    W.em.push({ x: ISLE.x, y: y + 8, z: ISLE.z + 5, c: '#ffe2a8', k: 26, g: 'c' });
    const bm = new THREE.MeshBasicMaterial({
        color: '#ffe9b8',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
        alphaMap: canvasTex(4, 64, x => {
          const q = x.createLinearGradient(0, 0, 0, 64);
          q.addColorStop(0, '#fff');
          q.addColorStop(1, '#000');
          x.fillStyle = q;
          x.fillRect(0, 0, 4, 64);
        }),
      }),
      B = (W.beam = new THREE.Group());
    for (const k of [0, Math.PI]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 7, 46, 18, 1, true), bm);
      c.rotation.z = Math.PI / 2;
      c.position.x = 23;
      const h = group(c);
      h.rotation.y = k;
      B.add(h);
    }
    B.position.set(ISLE.x, y + 10.85, ISLE.z);
    S.add(B);
    farero(W);
  }
  // presa y central
  {
    presa(W, showcase);
    const mm = new THREE.SpriteMaterial({
      map: canvasTex(64, 64, x => {
        const q = x.createRadialGradient(32, 32, 2, 32, 32, 30);
        q.addColorStop(0, 'rgba(235,245,255,.7)');
        q.addColorStop(1, 'rgba(235,245,255,0)');
        x.fillStyle = q;
        x.fillRect(0, 0, 64, 64);
      }),
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    });
    W.mist = Array.from({ length: 12 }, () => {
      const s = new THREE.Sprite(mm);
      S.add(s);
      return s;
    });
    W.mistM = mm;
    torrente(W);
    sendero(W);
    corte(W);
  }
  // aerogeneradores
  W.rotors = [
    [-117, -34, 0.9],
    [-124, -54, 1.15],
    [-113, -12, 0.8],
  ].map(([x, z, s]) => {
    const y = ground(x, z),
      H = 17 * s;
    at(
      group(
        cyl(0.28 * s, 0.6 * s, H, C.white, 0, -0.5, 0, 14),
        rbox(0.8 * s, 0.8 * s, 2.2 * s, C.white, 0, H - 0.9 * s, 0, 0.2),
        box(0.8 * s, 1.7 * s, 0.1, K.teal, 0, 0, 0.6 * s),
      ),
      x,
      z,
      0.5,
      y,
    );
    cir(x, z, 0.8 * s);
    const r = group(
      sphere(0.44 * s, C.white, 0, 0, 0.06 * s, 18),
      [0, 1, 2].map(i => {
        // pala de verdad: raíz redonda, cuerda que se ensancha y se afila, y algo de torsión
        const N = 12,
          g = new THREE.CylinderGeometry(1, 1, 1, 14, N),
          A = g.attributes.position;
        for (let i = 0; i < A.count; i++) {
          const v = A.getY(i) + 0.5,
            e = clamp(v / 0.18, 0, 1),
            cu = lerp(0.15, 0.36, e * e * (3 - 2 * e)) * (v > 0.18 ? 1 - 0.78 * ((v - 0.18) / 0.82) : 1),
            gr = lerp(0.15, 0.06, e) * (1 - 0.6 * v),
            tw = 0.35 * (1 - v),
            u = A.getX(i) * cu + e * cu * 0.45,
            w = A.getZ(i) * gr;
          A.setXYZ(
            i,
            (u * Math.cos(tw) - w * Math.sin(tw)) * s,
            (0.25 + v * 6.65) * s,
            (u * Math.sin(tw) + w * Math.cos(tw)) * s,
          );
        }
        g.computeVertexNormals();
        const b = new THREE.Mesh(g, C.white);
        const q = group(b);
        q.rotation.z = (i * tau) / 3;
        return q;
      }),
    );
    r.position.set(x + Math.sin(0.5) * 1.35 * s, y + H - 0.55 * s, z + Math.cos(0.5) * 1.35 * s);
    r.rotation.order = 'YXZ';
    r.rotation.y = 0.5;
    r.traverse(o => {
      o.castShadow = true;
    });
    S.add(r);
    return r;
  });
  // tendido: de la presa y los molinos a la caseta
  {
    const P = [
        [-112, -40],
        [-92, -52],
        [-70, -58],
        [-45, -57],
        [-43.5, -30],
        [-49.5, -5.2],
      ],
      h = 8.6;
    let prev;
    for (const [x, z] of P) {
      const y = ground(x, z),
        i = P.findIndex(q => q[0] === x),
        nx = P[Math.min(P.length - 1, i + 1)],
        pv = P[Math.max(0, i - 1)],
        r = Math.atan2(nx[0] - pv[0], nx[1] - pv[1]);
      at(
        group(
          [
            [-0.7, -0.7],
            [0.7, -0.7],
            [-0.7, 0.7],
            [0.7, 0.7],
          ].map(([a, b]) =>
            tube(
              [
                [a * 1.19, -2, b * 1.19],
                [a * 0.18, h, b * 0.18],
              ],
              0.06,
              C.metal,
              1,
            ),
          ),
          [2, 4, 6].map(q => box(1.3 - q * 0.13, 0.05, 1.3 - q * 0.13, C.metal, 0, q, 0)),
          box(3.6, 0.1, 0.12, C.metal, 0, h - 0.6, 0),
          box(2.4, 0.1, 0.12, C.metal, 0, h - 1.7, 0),
        ),
        x,
        z,
        r,
        y,
      );
      cir(x, z, 0.8);
      const pt = [-1.7, 0, 1.7].map(k => [x + Math.cos(r) * k, y + h - 0.7 + (k ? 0 : 0.7), z - Math.sin(r) * k]);
      if (prev)
        pt.forEach((a, k) => {
          const b = prev[k];
          put(tube([b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.3, (a[2] + b[2]) / 2], a], 0.025, C.dark, 12), a[0], a[2]);
        });
      prev = pt;
    }
    const q = SPOTS.caseta,
      y = ground(q.x, q.z) + 3.4;
    prev.forEach((b, k) => put(tube([b, [q.x + (k - 1) * 0.6, y, q.z]], 0.025, C.dark, 2), q.x, q.z));
  }
  // granja
  {
    const x = 99.6,
      z = 24.6,
      y = ground(x, z),
      r = -Math.PI / 2,
      red = tmat('wood', '#a8433a');
    const g = group(
      box(9, 5, 11, red, 0, 0, 0, 0.4),
      box(3.2, 3.6, 0.1, C.white, 0, 0, 5.52),
      box(2.9, 3.3, 0.12, C.wood, 0, 0, 5.53),
      box(1.4, 1.2, 0.12, C.white, 0, 5.4, 5.6),
      // boquera del pajar abierta, con la paja asomando, y la viga con su polea
      box(1.1, 0.9, 0.14, C.dark, 0, 5.55, 5.6),
      rbox(1.02, 0.42, 0.3, K.hay, 0, 5.55, 5.58, 0.12),
      box(0.16, 0.18, 1.5, C.wood, 0, 7.0, 5.9),
      cyl(0.16, 0.16, 0.08, C.dark, 0, 6.8, 6.45, 16, 'x'),
      tube(
        [
          [0, 6.8, 6.6],
          [0, 5.2, 6.6],
        ],
        0.018,
        K.hay,
        1,
      ),
      torus(0.08, 0.02, C.dark, 0, 5.12, 6.6, false),
      box(0.05, 3.3, 0.14, C.dark, 0, 0, 5.53),
      [-0.28, 0.28].map(u => box(0.06, 0.36, 0.2, C.dark, u, 1.3, 5.55)),
      [-1, 1].map(k => [
        tube(
          [
            [-1.4 * k, 0.1, 5.62],
            [1.4 * k, 3.2, 5.62],
          ],
          0.07,
          C.white,
          1,
        ),
        [-3, 0, 3].map(z => [
          box(0.1, 1.2, 1.3, C.white, k * 4.52, 1.8, z),
          box(0.1, 1, 1.1, C.dark, k * 4.545, 1.9, z),
          box(0.14, 1, 0.07, C.white, k * 4.54, 1.9, z),
          box(0.14, 0.07, 1.1, C.white, k * 4.54, 2.36, z),
        ]),
        box(0.14, 5, 0.14, C.white, k * 4.5, 0, 5.5),
        box(0.14, 5, 0.14, C.white, k * 4.5, 0, -5.5),
      ]),
      box(3, 0.1, 0.12, C.white, 0, 3.3, 5.62),
    );
    const rf = gable(11, 9, 3.4, tmat('shingle', '#5a5f68'), 5, red);
    rf.rotation.y = Math.PI / 2;
    g.add(cimiento(9.3, 11.3, x, z, r, y), cyl(1.85, 1.95, 3, C.stone, 7.4, -2.85, -2, 20));
    g.add(rf, silo(7.4, 0, -2));
    at(g, x, z, r, y);
    W.box(x, z, r, 4.6, 5.6, y + 8);
    cir(x + 2, z + 7.4, 1.9);
    W.box(x + 2, z + 7.4, 0, 1.3, 1.3, y + 9);
    for (let i = 0; i < 4; i++)
      (inclina(at(cyl(0.6, 0.6, 1.1, K.hay, 0, 0.52, 0, 14, 'x'), 96.8 + i * 1.4, 33.4 + (i % 2) * 1.1, i), 0.6, 0.55),
        cir(96.8 + i * 1.4, 33.4 + (i % 2) * 1.1, 0.7));
    const F = [
      [84, 24],
      [73, 22],
      [68, 34],
      [78, 43],
      [90, 39],
    ];
    for (let i = 0; i < F.length - 1; i++) {
      const [a, b] = [F[i], F[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(L / 2.2);
      for (let k = 0; k < n; k++) {
        const u = k / n,
          v = (k + 1) / n,
          ax = lerp(a[0], b[0], u),
          az = lerp(a[1], b[1], u),
          bx = lerp(a[0], b[0], v),
          bz = lerp(a[1], b[1], v);
        at(box(0.13, 1.6, 0.13, C.white, 0, -0.5, 0), ax, az);
        for (const h of [0.45, 0.9])
          put(
            tube(
              [
                [ax, ground(ax, az) + h, az],
                [bx, ground(bx, bz) + h, bz],
              ],
              0.045,
              C.white,
              1,
            ),
            ax,
            az,
          );
      }
    }
    W.pen = F;
    const tr = tractor();
    inclina(at(tr, 95.2, 17.6, -1.75), 1.1, 0.8);
    cir(95.2, 17.6, 1.4);
  }
  // letras de la colina y dibujo en el trigo
  {
    W.hill = [];
    // letras del monte: ya no llevan nombre. El del pueblo se decide al final (docs/diseno.md)
    ''.split('').forEach((t, i) => {
      const x = 0 + i * 4.6,
        z = -70 + Math.sin(i * 0.5) * 0.6,
        g = letter(t, 5.4, '#f4f0e4');
      g.position.set(x, ground(x, z) - 0.5, z);
      g.rotation.z = [0, 0.03, -0.04, 0, 0.05, 0, -0.03, 0.02, 0][i];
      S.add(g);
      W.hill.push(g.face);
      put(box(0.14, 3, 0.14, C.wood, x, ground(x, z - 0.7) - 0.6, z - 0.7), x, z);
    });
    const cx = -86,
      cz = 103,
      A = [
        [-14, 0],
        [-9, 0],
        [-7.5, -4],
        [-4.5, 4],
        [-1.5, -4],
        [1.5, 4],
        [4.5, -4],
        [7.5, 4],
        [9, 0],
        [14, 0],
      ],
      dist = (x, z) => {
        let d = 99;
        for (let i = 0; i < A.length - 1; i++) {
          const [a, b] = A[i],
            [c, e] = A[i + 1],
            t = clamp(((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2));
          d = Math.min(d, Math.hypot(x - a - (c - a) * t, z - b - (e - b) * t));
        }
        return d;
      },
      L = [];
    for (let x = -16; x <= 16; x += 0.36)
      for (let z = -8.5; z <= 8.5; z += 0.36) {
        const u = x + (rn() - 0.5) * 0.3,
          v = z + (rn() - 0.5) * 0.3;
        if (dist(u, v) > 0.85) L.push([cx + u, cz + v]);
      }
    const wm = new THREE.InstancedMesh(
        new THREE.ConeGeometry(0.13, 1.1, 4),
        new THREE.MeshStandardMaterial({ roughness: 1 }),
        L.length,
      ),
      m = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(),
      k = new THREE.Color();
    L.forEach(([x, z], i) => {
      wm.setMatrixAt(
        i,
        m.compose(
          new V3(x, ground(x, z) + 0.42, z),
          q.setFromEuler(e.set((rn() - 0.5) * 0.25, rn() * 3, (rn() - 0.5) * 0.25)),
          new V3(1, 0.8 + rn() * 0.45, 1),
        ),
      );
      wm.setColorAt(i, k.setHSL(0.112 + rn() * 0.02, 0.72, 0.34 + rn() * 0.13));
    });
    wm.castShadow = wm.receiveShadow = true;
    wm.computeBoundingSphere();
    S.add(wm);
    wm.layers.set(1);
    W.far.push([wm, cx, cz, 130]);
    const gd = new THREE.PlaneGeometry(33.5, 18.5, 30, 16),
      P = gd.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = cx + P.getX(i),
        z = cz - P.getY(i);
      P.setXYZ(i, x, ground(x, z) + 0.05, z);
    }
    gd.computeVertexNormals();
    const go = new THREE.Mesh(gd, col('#b9914a', 1));
    go.receiveShadow = true;
    S.add(go);
    // espantapájaros con disipador
    const sx = cx - 11,
      sz = cz + 6;
    at(
      group(
        cyl(0.05, 0.06, 2.3, C.wood, 0, 0, 0, 7),
        cyl(0.045, 0.045, 1.7, C.wood, 0, 1.55, 0, 7, 'x'),
        cyl(0.2, 0.32, 0.8, K.blue, 0, 0.95, 0, 12),
        cyl(0.09, 0.1, 0.5, K.blue, -0.42, 1.55, 0, 9, 'x'),
        cyl(0.09, 0.1, 0.5, K.blue, 0.42, 1.55, 0, 9, 'x'),
        sphere(0.2, K.hay, 0, 2.05, 0, 12),
        cyl(0.38, 0.38, 0.03, C.wood, 0, 2.18, 0, 16),
        cyl(0.12, 0.2, 0.25, C.wood, 0, 2.2, 0, 14),
        [-0.07, 0.07].map(x => sphere(0.025, M.black, x, 2.08, 0.18, 6)),
        rbox(0.42, 0.42, 0.1, C.dark, 0, 1.25, 0.32, 0.03),
        torus(0.17, 0.02, C.metal, 0, 1.46, 0.38, false),
        [0, 1, 2, 3, 4].map(i => {
          const h = group(box(0.05, 0.15, 0.02, C.metal, 0, 0.02, 0));
          h.position.set(0, 1.46, 0.385);
          h.rotation.z = (i * tau) / 5;
          return h;
        }),
      ),
      sx,
      sz,
      0.4,
    );
    cir(sx, sz, 0.3);
  }
  // camping
  {
    const tent = (x, z, r, c) => {
      const sh = new THREE.Shape();
      sh.moveTo(-1.3, 0);
      sh.lineTo(1.3, 0);
      sh.lineTo(0, 1.7);
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }), col(c, 0.85));
      o.position.z = -1.3;
      o.castShadow = true;
      // puerta recogida a un lado, varillas, ventanita, vientos y piquetas
      const tri = (a, b, c, m, z) => {
          const q = new THREE.Shape();
          q.moveTo(...a);
          q.lineTo(...b);
          q.lineTo(...c);
          const e = new THREE.Mesh(new THREE.ShapeGeometry(q), m);
          e.position.z = z;
          return e;
        },
        claro = col('#f1e6cc', 0.9),
        d = group(
          tri([-0.55, 0.02], [0.55, 0.02], [0, 1.35], C.dark, 1.306),
          tri([0.3, 0.02], [0.62, 0.02], [0, 1.4], claro, 1.314),
          tri([-0.62, 0.02], [-0.5, 0.02], [0, 1.4], claro, 1.314),
          [-1.31, 1.31].map(z =>
            [-1, 1].map(k =>
              tube(
                [
                  [k * 1.32, 0, z],
                  [-k * 0.06, 1.78, z],
                ],
                0.022,
                C.metal,
                1,
              ),
            ),
          ),
          cyl(0.026, 0.026, 2.74, C.metal, 0, 1.69, 0, 8, 'z'),
          [-1, 1].map(z =>
            tube(
              [
                [0, 1.7, z * 1.36],
                [0, 0.02, z * 2.35],
              ],
              0.009,
              claro,
              1,
            ),
          ),
          [-1, 1].map(k =>
            [-0.75, 0.75].map(z => [
              tube(
                [
                  [k * 0.78, 0.68, z],
                  [k * 1.95, 0.02, z],
                ],
                0.009,
                claro,
                1,
              ),
              cyl(0.02, 0.02, 0.16, C.metal, k * 1.95, 0, z, 6),
            ]),
          ),
        );
      at(group(o, d), x, z, r);
      cir(x, z, 1.4);
    };
    tent(-104.5, -45, 1.1, '#e2712a');
    tent(-101, -48.6, 0.4, '#3f7fd8');
    tent(-105, -40, 1.9, '#4f8f5b');
    const x = -100,
      z = -43.5,
      y = ground(x, z);
    at(
      group(
        [0, 1, 2, 3, 4, 5, 6].map(i => {
          const q = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), K.rock);
          q.position.set(Math.cos(i * 0.9) * 0.7, 0.1, Math.sin(i * 0.9) * 0.7);
          return q;
        }),
        [0, 1, 2].map(i => {
          const q = cyl(0.08, 0.09, 1, C.trunk, 0, 0.15, 0, 7, 'x');
          q.rotation.y = i * 1.05;
          return group(q);
        }),
        [0.3, 2, 3.6].map(a => {
          const q = cyl(0.24, 0.24, 1.7, C.trunk, Math.cos(a) * 2.2, 0.24, Math.sin(a) * 2.2, 10, 'x');
          const h = group(q);
          return h;
        }),
      ),
      x,
      z,
    );
    cir(x, z, 0.8);
    W.fire = group(
      [0, 1, 2, 3].map(i => {
        const q = new THREE.Mesh(
          new THREE.ConeGeometry(0.2 - i * 0.03, 0.8 - i * 0.12, 6),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(
              ...[
                [2.2, 0.9, 0.2],
                [2.4, 1.3, 0.3],
                [2.6, 1.8, 0.6],
                [2.2, 0.7, 0.1],
              ][i],
            ),
            toneMapped: false,
          }),
        );
        q.position.set(Math.cos(i * 2) * 0.15, 0.55, Math.sin(i * 2) * 0.15);
        return q;
      }),
    );
    W.fire.position.set(x, y, z);
    S.add(W.fire);
    W.em.push({ x, y: y + 1.4, z, c: '#ff9a4a', k: 22, g: 'fire' });
    const cv = group(
      rbox(2.2, 1.9, 4.2, C.white, 0, 0.5, 0, 0.4),
      box(2.24, 0.3, 3.8, K.teal, 0, 1.1, 0),
      box(0.1, 0.7, 1.2, C.dark, 1.08, 1.5, 0.6),
      cyl(0.36, 0.36, 2.3, C.dark, 0, 0.36, -0.4, 14, 'x'),
      cyl(0.18, 0.18, 2.34, C.metal, 0, 0.36, -0.4, 12, 'x'),
      [-1, 1].map(k => [
        box(0.04, 0.62, 1, C.dark, k * 1.1, 1.45, 0.9),
        box(0.05, 0.05, 1.1, C.trim, k * 1.11, 1.42, 0.9),
        box(1.3, 0.62, 0.04, C.dark, 0, 1.45, k * 2.1),
      ]),
      box(0.05, 1.5, 0.7, C.trim, 1.09, 0.62, -0.9),
      box(0.06, 0.5, 0.42, C.dark, 1.1, 1.45, -0.9),
      [-0.8, 0.8].map(q => box(0.2, 0.12, 0.05, K.red, q, 0.8, -2.1)),
      box(0.12, 0.1, 1.1, C.metal, 0, 0.5, 2.6),
      cyl(0.05, 0.05, 0.5, C.metal, 0, 0, 3, 8),
      box(1.6, 0.05, 1.2, K.teal, 1.9, 2.1, -0.4),
      [-0.9, 0.1].map(q => cyl(0.025, 0.025, 2.1, C.metal, 2.6, 0, q, 6)),
    );
    inclina(at(cv, -95, -47.5, 0.7), 1.8, 1);
    W.box(-95, -47.5, 0.7, 1.2, 2.2, ground(-95, -47.5) + 2.5);
  }
  barrizal(W);
  glorieta(W);
  salidas(W);
  // fútbol
  {
    const y = ground(-24, 67.8);
    for (const k of [-1, 1])
      at(
        group(
          cyl(0.07, 0.07, 2.2, C.white, 0, 0, -2.2, 8),
          cyl(0.07, 0.07, 2.2, C.white, 0, 0, 2.2, 8),
          cyl(0.07, 0.07, 4.5, C.white, 0, 2.2, 0, 8, 'z'),
          [0, 1, 2, 3, 4, 5, 6].map(i =>
            tube(
              [
                [0, 2.2, -2.1 + i * 0.7],
                [k * 1.2, 0, -2.1 + i * 0.7],
              ],
              0.012,
              C.white,
              1,
            ),
          ),
        ),
        -24 + k * 8.4,
        67.8,
        0,
        y,
      );
    W.goals = [-32.4, -15.6];
    const ln = (w, d, x, z) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), C.white);
      o.rotation.x = -Math.PI / 2;
      o.position.set(-24 + x, y + 0.03, 67.8 + z);
      o.receiveShadow = true;
      put(o);
    };
    ln(16.9, 0.1, 0, -4.7);
    ln(16.9, 0.1, 0, 4.7);
    ln(0.1, 9.4, 0, 0);
    ln(0.1, 9.4, -8.4, 0);
    ln(0.1, 9.4, 8.4, 0);
    for (const k of [-1, 1]) {
      ln(0.1, 6, k * 5.9, 0);
      ln(2.5, 0.1, k * 7.15, -3);
      ln(2.5, 0.1, k * 7.15, 3);
    }
    const o = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.9, 28), C.white);
    o.rotation.x = -Math.PI / 2;
    o.position.set(-24, y + 0.03, 67.8);
    put(o);
    W.ball = live(
      group(
        sphere(
          0.3,
          new THREE.MeshStandardMaterial({
            roughness: 0.5,
            map: balon(),
          }),
          0,
          0,
          0,
          20,
        ),
      ),
      -24,
      67.8,
      0,
      y + 0.3,
    );
    W.bp = { x: -24, z: 67.8, y: y + 0.3, vx: 0, vz: 0, vy: 0 };
  }
  // manzano y cometa de Franklin
  {
    const f = FUN.manzano,
      y = ground(f.x, f.z),
      a = col('#c7362c', 0.4);
    W.tree(f.x, f.z, 1.7, 1);
    at(
      group(
        [
          [0.9, 3.1, 1],
          [-1, 3.4, 0.8],
          [0.3, 4.6, 1.2],
          [1.3, 3.9, -0.4],
          [-0.6, 2.9, 1.3],
        ].map(([p, q, r]) => sphere(0.13, a, p, q, r, 8)),
        [
          [1.2, 0.9],
          [0.9, 1.5],
        ].map(([p, q]) => sphere(0.13, a, p, ground(f.x + p, f.z + q) - y + 0.11, q, 8)),
      ),
      f.x,
      f.z,
      0,
      y,
    );
    W.apple = sphere(0.13, a, f.x - 0.3, y + 2.9, f.z + 1.1, 8);
    S.add(W.apple);
    W.appleY = [y + 2.9, ground(f.x - 0.3, f.z + 1.1) + 0.12];
    const kx = -30,
      kz = -52,
      ky = ground(kx, kz);
    W.tree(kx, kz, 2.1, 0);
    const k = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshStandardMaterial({ color: '#efb62c', side: THREE.DoubleSide, roughness: 0.8 }),
    );
    k.rotation.set(0.5, 0.6, 0.78);
    k.position.set(kx + 1.2, ky + 5.4, kz + 1.4);
    S.add(k);
    put(
      tube(
        [
          [kx + 1.2, ky + 5, kz + 1.4],
          [kx + 1.7, ky + 3.4, kz + 1.9],
          [kx + 1.5, ky + 1.5, kz + 2.2],
        ],
        0.015,
        C.white,
        10,
      ),
      kx,
      kz,
    );
    put(
      group(
        torus(0.09, 0.03, M.brass, 0, 0, 0, false),
        box(0.04, 0.26, 0.04, M.brass, 0, -0.34, 0),
        box(0.12, 0.04, 0.04, M.brass, 0.05, -0.32, 0),
      ),
    ).position.set(kx + 1.5, ky + 1.4, kz + 2.2);
  }
  // depósito de agua
  {
    const D = SPOTS.deposito,
      y = ground(D.x, D.z);
    at(
      group(
        [
          [-2, -2],
          [2, -2],
          [-2, 2],
          [2, 2],
        ].map(([x, z]) =>
          tube(
            [
              [x * 1.42, -4.6, z * 1.42],
              [x, 9, z],
            ],
            0.16,
            C.metal,
            1,
          ),
        ),
        [3, 6].map(h => {
          const q = 4.8 - h * 0.12,
            e = 2.3 - h * 0.04;
          return group(
            box(q, 0.1, 0.1, C.metal, 0, h, e),
            box(q, 0.1, 0.1, C.metal, 0, h, -e),
            box(0.1, 0.1, q, C.metal, e, h, 0),
            box(0.1, 0.1, q, C.metal, -e, h, 0),
          );
        }),
        cyl(3.1, 3.1, 3.6, tmat('metal', '#9fc0cc'), 0, 9, 0, 28),
        cyl(0, 3.5, 1.7, K.red, 0, 12.6, 0, 28),
        cyl(3.6, 3.6, 0.14, C.wood, 0, 8.95, 0, 28),
        cyl(0.3, 0.3, 12, C.metal, 0, -3, 0, 10),
      ),
      D.x,
      D.z,
      0,
      y,
    );
    const s = sign(ROTULO, 4.4, 1.1, '#c7362c');
    s.position.set(D.x + 2.35, y + 11.62, D.z + 2.35);
    s.rotation.y = 0.78;
    S.add(s);
    s.material.color.setScalar(0.8);
    // el gato a cuadraditos que nadie admite haber pintado, siguiendo la curva de la chapa
    {
      const G = [
          '...........z..z...',
          '.........zz.......',
          '..o...o...........',
          '..oo.oo..oooooo...',
          '.ooooooooodoodoo..',
          '.obboobbodoodoodo.',
          '.oooppoooooooooooo',
          '..ooooooooooooooob',
          '...wwwoooooooooobb',
          '..oooooobbbbbbbb..',
        ],
        K = { o: '#e8912d', d: '#b8611c', b: '#7a3d12', p: '#f4b8c4', w: '#fff4e0', z: '#f4efe4' },
        n = 16,
        m = new THREE.MeshStandardMaterial({
          roughness: 0.6,
          transparent: true,
          alphaTest: 0.5,
          map: canvasTex(18 * n, 10 * n, x =>
            G.forEach((f, j) =>
              [...f].forEach((c, i) => {
                if (!K[c]) return;
                x.fillStyle = K[c];
                x.fillRect(i * n, j * n, n - 1, n - 1);
              }),
            ),
          ),
        }),
        ar = 0.76,
        gt = new THREE.Mesh(new THREE.CylinderGeometry(3.13, 3.13, ((3.13 * ar) / 18) * 10, 20, 1, true, 0.785 - ar / 2, ar), m);
      gt.position.set(D.x, y + 10.42, D.z);
      S.add(gt);
    }
    for (const [x, z] of [
      [-2.4, -2.4],
      [2.4, -2.4],
      [-2.4, 2.4],
      [2.4, 2.4],
      [0, 0],
    ])
      cir(D.x + x, D.z + z, 0.4);
  }
  // señales de tráfico: a la derecha de quien circula, de cara a él
  const road = id => ROADS.find(r => r.id === id),
    idx = (id, x, z) => nearestRoad(x, z, id).i,
    sg = (k, id, i, d, under) => {
      const r = road(id),
        p = r.S[clamp(i, 0, r.S.length - 1)],
        o = r.w + (r.side && (r.from === undefined || (p.x > r.from && p.x < r.to)) ? 0.55 : 1),
        x = p.x - p.tz * d * o,
        z = p.z + p.tx * d * o;
      if (nearestRoad(x, z).d < nearestRoad(x, z).r.w + 0.2) return;
      at(roadSign(k, 2.05, under), x, z, Math.atan2(-p.tx * d, -p.tz * d));
      cir(x, z, 0.12);
    };
  sg('tren', 'mayor', idx('mayor', -122, 15) + 26, -1);
  sg('tren', 'mayor', idx('mayor', 116, -5) - 26, 1);
  sg('v22', 'mayor', idx('mayor', -78, 6), 1, 'km/h');
  sg('v22', 'mayor', idx('mayor', 62, 1), -1, 'km/h');
  sg('hosp', 'mayor', idx('mayor', 9, -2), 1);
  sg('stop', 'ronda', 9, -1);
  sg('stop', 'ronda', road('ronda').S.length - 9, 1);
  sg('stop', 'roble', 9, -1);
  sg('stop', 'radio', 9, -1);
  sg('fin', 'roble', 13, 1);
  sg('pato', 'muelle', 7, 1, 'con crías');
  sg('pato', 'lago', 60, 1);
  sg('vaca', 'granja', 8, 1);
  sg('tren', 'lago', idx('lago', 95, 43.5) - 18, 1);
  sg('tren', 'granja', road('granja').S.length - 3, 1);
  sg('v22', 'ronda', 40, 1, 'km/h');
  const Y = (x, z, a, b) => Math.atan2(a - x, b - z),
    post = (x, z, L) => {
      at(arrows(L.map(([t, a, b, c]) => [t, Y(x, z, a, b), c])), x, z);
      cir(x, z, 0.15);
    };
  post(49.6, 8.6, [
    ['La Radio', 87, -52, '#8d6bd1'],
    ['La Granja', 90, 30, '#a8433a'],
    ['El Muelle', 46, 80, '#2f8f89'],
    ['Plaza', 0, 20],
  ]);
  post(-47.6, 7.2, [
    ['El Camping', -97, -40, '#5f7f62'],
    ['El Barrizal', -85, 20, '#b0743a'],
    ['La Presa', -53, -46, '#33588f'],
    ['Plaza', 0, 20],
  ]);
  post(32.6, 46.6, [
    ['Muelle y feria', 46, 75, '#c7362c'],
    ['Estación', 0, 55, '#a8622f'],
    ['Escuela', -20, 36],
  ]);
  post(40.2, 67.6, [
    ['Vuelta al lago', 10, 66, '#2f8f89'],
    ['El centro', 30, 40],
  ]);
  // pasos a nivel
  W.gates = [];
  for (const [rx, rz, id] of [
    [-122.5, 15, 'mayor'],
    [116, -5, 'mayor'],
    [45, 58.5, 'muelle'],
    [97, 49, 'lago'],
  ]) {
    const r = ROADS.find(q => q.id === id),
      n = nearestRoad(rx, rz, id),
      p = n.p;
    for (const k of [-1, 1]) {
      const q = r.S[clamp(n.i + k * (id === 'lago' ? 7 : 5), 0, r.S.length - 1)],
        w = r.w + 0.7,
        sx = q.x + q.tz * w * k,
        sz = q.z - q.tx * w * k,
        y = q.y;
      const yaw = Math.atan2(q.tx * k, q.tz * k),
        P = pasoNivel(r.w);
      at(P.fijo, sx, sz, yaw, y);
      cir(sx, sz, 0.42);
      P.luces.position.set(sx, y, sz);
      P.luces.rotation.y = yaw;
      S.add(P.luces);
      const { arm, L } = P,
        hold = group(arm);
      hold.position.set(sx + Math.sin(yaw) * 0.3, y + 0.92, sz + Math.cos(yaw) * 0.3);
      hold.rotation.y = yaw + Math.PI;
      S.add(hold);
      // línea de detención y aspa pintada en el carril
      if (r.kind !== 'dirt') pintaPaso(W, r, n.i, k, 5);
      W.gates.push({ arm, L, x: p.x, z: p.z, k: 1, hx: q.x, hz: q.z });
    }
  }
  // andenes
  W.stops = [
    [2, 58.5, PUEBLO],
    [-84, 50, 'El Barrizal'],
    [111, 22, 'La Granja'],
  ].map(([x, z, name]) => {
    const i = RAIL.S.reduce(
        (b, p, k) => {
          const d = Math.hypot(p.x - x, p.z - z);
          return d < b[0] ? [d, k] : b;
        },
        [1e9],
      )[1],
      p = RAIL.S[i],
      yaw = Math.atan2(p.tx, p.tz);
    const cx = 0,
      side = -1;
    const nx = -p.tz * side,
      nz = p.tx * side;
    const out = { i, name, x: p.x, z: p.z };
    const dx = p.x - 0,
      dz = p.z - 40,
      s = nx * -dx + nz * -dz > 0 ? 1 : -1;
    const ox = nx * s,
      oz = nz * s;
    out.px = p.x + ox * 2.9;
    out.pz = p.z + oz * 2.9;
    if (name === PUEBLO) {
      DECKS.push([0, 55.45, 13.5, 1.45, 0, ground(-8, 54) + 0.08]);
      const pl = box(27, 0.6, 2.9, K.conc, 0, -0.52, 0);
      at(group(pl, box(27, 0.02, 0.18, K.yel, 0, 0.08, 1.2)), 0, 55.45, 0, ground(-8, 54));
      for (const q of [-13, -3, 7, 12.6]) {
        at(
          group(
            cyl(0.08, 0.1, 3.4, C.dark, 0, 0, 0, 8),
            box(0.1, 0.1, 1.5, C.dark, 0, 3.3, 0.5),
            cyl(0.2, 0.1, 0.2, C.dark, 0, 3.12, 1.1, 8),
          ),
          q,
          54.4,
          0,
        );
        bulbs.push([q, ground(q, 54.4) + 3.1, 55.5]);
        cir(q, 54.4, 0.15);
      }
    } else {
      const y = p.y + 0.1;
      DECKS.push([p.x + ox * 2.8, p.z + oz * 2.8, 4.5, 1.1, Math.atan2(ox, oz), y + 0.1]);
      at(
        group(
          box(9, 0.6, 2.2, K.conc, 0, -0.5, 0),
          box(0.12, 2.6, 0.12, C.wood, -3, 0.1, 0.6),
          box(0.12, 2.6, 0.12, C.wood, 3, 0.1, 0.6),
          box(7, 0.1, 1.9, tmat('shingle', '#5a5f68'), 0, 2.7, 0.3),
          box(4, 0.55, 0.08, C.dark, 0, 2.05, 0.6),
        ),
        p.x + ox * 2.8,
        p.z + oz * 2.8,
        Math.atan2(ox, oz),
        y,
      );
      const t = sign(name.toUpperCase(), 3.8, 0.42, '#fff1c9');
      t.position.set(p.x + ox * 3.32, y + 2.32, p.z + oz * 3.32);
      t.rotation.y = Math.atan2(-ox, -oz);
      S.add(t);
      const t2 = sign(name.toUpperCase(), 3.8, 0.42, '#fff1c9');
      t2.position.set(p.x + ox * 3.48, y + 2.32, p.z + oz * 3.48);
      t2.rotation.y = Math.atan2(ox, oz);
      S.add(t2);
      bulbs.push([p.x + ox * 2.8, y + 2.5, p.z + oz * 2.8]);
    }
    return out;
  });
}

/** Balón de verdad: 12 pentágonos negros y 20 hexágonos blancos (un icosaedro con las puntas cortadas), con sus costuras. */
function balon() {
  const f = (1 + Math.sqrt(5)) / 2,
    V = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const L = Math.hypot(1, f),
    C5 = V.map(v => v.map(q => q / L)),
    C6 = [],
    cer = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.44;
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++)
        if (cer(C5[i], C5[j]) && cer(C5[j], C5[k]) && cer(C5[i], C5[k])) {
          const c = [0, 1, 2].map(q => C5[i][q] + C5[j][q] + C5[k][q]),
            l = Math.hypot(...c);
          C6.push(c.map(q => q / l));
        }
  // cada cara está a una distancia del centro: manda la primera que se cruza
  const caras = [...C5.map(c => [c, 2.32744, 1]), ...C6.map(c => [c, 2.26728, 0])];
  return canvasTex(512, 256, (x, w, h) => {
    const I = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = ((i + 0.5) / w) * tau,
          v = ((j + 0.5) / h) * Math.PI,
          d = [-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)];
        let a = 99,
          b = 99,
          n = 0;
        for (const [c, r, k] of caras) {
          const e = d[0] * c[0] + d[1] * c[1] + d[2] * c[2];
          if (e < 0.3) continue;
          const t = r / e;
          if (t < a) {
            b = a;
            a = t;
            n = k;
          } else if (t < b) b = t;
        }
        const cos = b - a < 0.035,
          q = cos ? [120, 118, 112] : n ? [30, 33, 40] : [246, 243, 234];
        I.data.set([...q, 255], (j * w + i) * 4);
      }
    x.putImageData(I, 0, 0);
  });
}
/** Bosques: se reparten solos por donde el terreno lo permite. */
export function forest(W) {
  const rn = rng(4242),
    ok = (x, z, m) => {
      if (kindAt(x, z) || (x > -98 && x < 6 && z > 50 && z < 80)) return false;
      const pav = calle(x, z);
      if (pav.hay && Math.min(pav.a, pav.e) < m) return false;
      const h = land(x, z);
      if (h < 1.2 || h > 34 || water(x, z) !== null) return false;
      if (Math.hypot(land(x + 1, z) - h, land(x, z + 1) - h) > 1.1) return false;
      const cam = nearestRoad(x, z);
      // en el sendero, más sitio: si no, las ramas tapan a quien sube
      if (cam.d < cam.r.w + cam.r.side + m + (cam.r.id === 'refugio' && m > 1 ? 1.8 : 0)) return false;
      for (const p of RAIL.S) if (!p.tun && Math.abs(p.x - x) < 4.5 && Math.abs(p.z - z) < 4.5) return false;
      for (const p of RIVER.S) if (Math.hypot(p.x - x, p.z - z) < 5) return false;
      return true;
    };
  const keep = [
      [34, 90, 16],
      [-24, 67.8, 12],
      [-51, -58, 8],
      [99.6, 24.6, 13],
      [99, 34, 6],
      [80, 32, 14],
      [-86, 103, 21],
      [-100, -44, 9],
      [82, 112, 6],
      [0, 20, 15],
      [84, -60, 15],
      [18, -66, 24, 9],
      [-47, -41, 7],
      [97.5, 6, 6], // gallinero
      [-90, 24, 15],
      [-8, 54, 14],
      ...Object.values(FUN)
        .filter(f => f.x !== undefined)
        .map(f => [f.x, f.z, 3.4]),
    ],
    // por donde mira la cámara al llegar en tren (arrival, en main.js): ahí un árbol taparía la escena
    vista = Array.from({ length: 43 }, (_, i) => {
      const k = i / 42,
        n = RAIL.S.length,
        p = RAIL.S[((Math.round(W.stops[0].i - 118 + 126 * k - 5) % n) + n) % n],
        o = 9 + k * 5,
        d = 12 - k * 20;
      return [p.x, p.z, p.x - p.tz * o + p.tx * d, p.z + p.tx * o + p.tz * d];
    }),
    tapa = (x, z) =>
      vista.some(([ax, az, bx, bz]) => {
        const dx = bx - ax,
          dz = bz - az,
          t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
        return Math.hypot(ax + dx * t - x, az + dz * t - z) < 1.4 + 3 * t;
      }),
    free = (x, z, m = 2.2) =>
      !keep.some(([a, b, r, rz]) => Math.hypot(x - a, (z - b) * (rz ? r / rz : 1)) < r) &&
      !W.BOX.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.hw, b.hd) + m) &&
      !W.TREES.some(t => Math.abs(t[0] - x) < 1.6 && Math.abs(t[1] - z) < 1.6);
  for (let i = 0; i < 4200 && W.TREES.length < 900; i++) {
    const x = -150 + rn() * 300,
      z = -112 + rn() * 272,
      h = land(x, z),
      town = Math.hypot(x * 0.8, z - 10) < 52,
      d = noise(x * 1.3 + 9, z * 1.3 + 4);
    if (rn() > (town ? 0.16 : d > 0.52 ? 1 : 0.16)) continue;
    if (!ok(x, z, 1.6) || !free(x, z) || tapa(x, z)) continue;
    W.tree(
      x,
      z,
      (town ? 1.05 : 1.1) + rn() * (town ? 0.4 : 1.1),
      h > 11 ? (rn() < 0.9 ? 0 : 1) : rn() < 0.45 ? 0 : rn() < 0.72 ? 1 : 2,
    );
  }
  const F = [],
    Rk = [],
    G = [];
  for (let i = 0; i < 9000; i++) {
    const x = -135 + rn() * 270,
      z = -80 + rn() * 235,
      r = rn();
    if (r < 0.16 && G.length < 0) continue;
    if (!ok(x, z, 0.5) || !free(x, z, 0.3)) continue;
    if (r < 0.05) Rk.push([x, z, 0.25 + rn() * 0.8]);
    else if (r < 0.42 && noise(x * 2 + 80, z * 2) > 0.5) F.push([x, z, Math.floor(rn() * 4)]);
    else G.push([x, z]);
  }
  // ni flores ni hierba encima de las piedras
  for (const L of [F, G])
    for (let i = L.length; i--;) if (Rk.some(([x, z, s]) => Math.hypot(L[i][0] - x, L[i][1] - z) < s + 0.55)) L.splice(i, 1);
  W.flowers = F;
  const m4 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    cl = new THREE.Color();
  const inst = (g, m, L, f, sh, far) => {
    const by = new Map();
    L.forEach((a, i) => {
      const k = Math.floor((a[0] + 160) / (far ? 40 : 80)) + ',' + Math.floor((a[1] + 130) / (far ? 40 : 75));
      (by.get(k) || by.set(k, []).get(k)).push([a, i]);
    });
    for (const l of by.values()) {
      const o = new THREE.InstancedMesh(g, m, l.length);
      l.forEach(([a, i], j) => f(o, j, a, i));
      o.castShadow = !!sh;
      o.receiveShadow = true;
      o.computeBoundingSphere();
      W.scene.add(o);
      if (far) o.layers.set(1);
      if (far) W.far.push([o, o.boundingSphere.center.x, o.boundingSphere.center.z, far + o.boundingSphere.radius]);
    }
  };
  const Y = (x, z) => ground(x, z);
  inst(
    new THREE.IcosahedronGeometry(1, 0),
    K.rock,
    Rk,
    (o, j, [x, z, s]) => {
      o.setMatrixAt(j, m4.compose(new V3(x, Y(x, z) + s * 0.15, z), q.setFromEuler(e.set(x, z, s * 9)), new V3(s, s * 0.7, s)));
      if (s > 0.7) W.cir(x, z, s * 0.8);
    },
    1,
  );
  inst(
    new THREE.ConeGeometry(0.1, 0.34, 4),
    new THREE.MeshStandardMaterial({ roughness: 1 }),
    G.flatMap(([x, z], i) => [
      [x, z, 0],
      [x + 0.16, z + 0.09, 1],
      [x - 0.1, z + 0.15, 2],
    ]),
    (o, j, [x, z, k]) => {
      o.setMatrixAt(
        j,
        m4.compose(
          new V3(x, Y(x, z) + 0.13, z),
          q.setFromEuler(e.set((k - 1) * 0.3, x, (k - 1) * 0.25)),
          new V3(1, 0.8 + (k === 0) * 0.5, 1),
        ),
      );
      o.setColorAt(j, cl.set(['#86a855', '#6f9548', '#97b562'][k]));
    },
    0,
    45,
  );
  // cada mata, de cinco a siete flores de la misma clase, cada una a su altura y mirando a su aire
  const azf = (i, n) => {
      const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
      return v - Math.floor(v);
    },
    mf = new THREE.MeshStandardMaterial({ roughness: 0.85, vertexColors: true, side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++)
    inst(
      florGeo(k),
      mf,
      F.flatMap(([x, z, t], i) =>
        t === k
          ? Array.from({ length: 5 + (i % 3) }, (_, j) => {
              const a = j * 2.4 + i,
                r = j ? 0.14 + 0.13 * Math.sqrt(j) + azf(i + j * 31, 1) * 0.1 : 0;
              return [x + Math.cos(a) * r, z + Math.sin(a) * r];
            })
          : [],
      ),
      (o, j, [x, z]) => {
        const u = azf(x * 9 + z, 2),
          s = 0.75 + azf(x + z * 7, 3) * 0.55;
        o.setMatrixAt(
          j,
          m4.compose(
            new V3(x, Y(x, z), z),
            q.setFromEuler(e.set((u - 0.5) * 0.4, u * 6.28, (azf(x, 4) - 0.5) * 0.4)),
            new V3(s, s, s),
          ),
        );
      },
      0,
      60,
    );
  const T = W.TREES,
    P = T.filter(t => t[3] === 0),
    Rn = T.filter(t => t[3] !== 0);
  // giro, inclinación y tono propios de cada árbol, siempre los mismos
  const azar = (x, z, n = 0) => {
      const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.7) * 43758.5453;
      return v - Math.floor(v);
    },
    copas = (W.copas = []),
    hoja = () => {
      const m = new THREE.MeshStandardMaterial({ roughness: 0.92, vertexColors: true });
      copas.push(m);
      return m;
    };
  inst(
    tronco(),
    new THREE.MeshStandardMaterial({ color: '#7a5539', roughness: 0.95, vertexColors: true }),
    T,
    (o, j, [x, z, s, k]) =>
      o.setMatrixAt(
        j,
        m4.compose(
          new V3(x, Y(x, z), z),
          q.setFromEuler(e.set((azar(x, z, 1) - 0.5) * 0.09, azar(x, z) * 6.28, (azar(x, z, 2) - 0.5) * 0.09)),
          new V3(s * 1.12, s * (k ? 1.12 : 1), s * 1.12),
        ),
      ),
    1,
  );
  // pinos: cuatro faldas en picos, cada una girada, más anchas abajo
  inst(
    falda(),
    Object.assign(hoja(), { side: THREE.DoubleSide }),
    P.flatMap(t => [0, 1, 2, 3].map(k => [...t, k])),
    (o, j, [x, z, s, , k]) => {
      const fino = 0.88 + azar(x, z, 3) * 0.24,
        alto = 0.95 + azar(x, z, 4) * 0.25,
        r = [1.42, 1.16, 0.88, 0.56][k] * fino;
      o.setMatrixAt(
        j,
        m4.compose(
          new V3(x, Y(x, z) + [0.86, 1.62, 2.36, 3.02][k] * s * alto, z),
          q.setFromEuler(e.set((azar(x, z, 5 + k) - 0.5) * 0.08, azar(x, z, 9 + k) * 6.28, (azar(x, z, 13 + k) - 0.5) * 0.08)),
          new V3(r * s, [1.32, 1.24, 1.16, 1.1][k] * s * alto, r * s),
        ),
      );
      const h = land(x, z),
        v = azar(x, z, 6);
      cl.setHSL(0.385 - v * 0.05, 0.4 + v * 0.08, 0.2 + v * 0.05 + k * 0.01).lerp(
        new THREE.Color('#dfe8ee'),
        clamp((h - 17) / 12) * (0.35 + k * 0.22),
      );
      o.setColorAt(j, cl);
    },
    1,
  );
  // árboles de hoja: una masa grande y varias más pequeñas alrededor
  const c0 = ['#5b8f45', '#76a24c', '#d0853a', '#dfa443', '#c96a3a'].map(c => new THREE.Color(c)),
    MASAS = [
      [0, 2.25, 0, 1.06],
      [0.66, 1.86, 0.24, 0.7],
      [-0.6, 1.95, 0.34, 0.68],
      [-0.12, 1.84, -0.66, 0.72],
      [0.16, 3.02, -0.08, 0.68],
      [0.42, 2.6, -0.42, 0.56],
    ];
  [0, 1].forEach(grande =>
    inst(
      copa(grande ? 2 : 1, grande ? 0.4 : 2.1),
      Object.assign(hoja(), { map: hojas() }),
      Rn.flatMap(t => MASAS.map((b, i) => [...t, b, i])).filter(a => (a[5] === 0) === !!grande),
      (o, j, [x, z, s, k, [a, b, c, r], i]) => {
        const g = azar(x, z) * 6.28,
          A = a * Math.cos(g) + c * Math.sin(g),
          B = c * Math.cos(g) - a * Math.sin(g),
          v = r * (0.92 + azar(x, z, 20 + i) * 0.2);
        o.setMatrixAt(
          j,
          m4.compose(
            new V3(x + A * s, Y(x, z) + b * s, z + B * s),
            q.setFromEuler(e.set(0, g + i * 1.9, 0)),
            new V3(v, v * 0.94, v).multiplyScalar(s),
          ),
        );
        const t = azar(x, z, 7);
        cl.copy(k === 2 ? c0[2 + Math.floor(t * 3)] : c0[t < 0.55 ? 0 : 1]).offsetHSL(
          (azar(x, z, 8) - 0.5) * 0.03,
          0,
          (azar(x, z, 30 + i) - 0.5) * 0.045,
        );
        o.setColorAt(j, cl);
      },
      1,
    ),
  );
  contacto(W, W.suelos);
}
