// Personas: cuerpo esculpido de una pieza, con esqueleto dentro. Las articulaciones doblan la ropa en vez de separarse.
// Medidas en «unidades de persona» (1,28 de alto); el grupo va a escala 1,3.
import * as THREE from 'three';
import { cyl, sphere, ltorus as torus, lbox as rbox, tube, group, glow, mat, M } from './kit3d.js';
import { C } from './build3d.js';
import { elip, cono, une, resta, corta, infla, smin, smax, malla, cinta, posa } from './escultor.js';
import * as hueco from './hueco.js';
import { P as QUIEN, cabeza, rgb, tono, GORRO } from './cabezas.js';

const SX = 0.158, // hombro
  SY = 0.808,
  AB = 1.0, // brazos abiertos al esculpir…
  REP = 0.2, // …y caídos en reposo
  CODO = 0.165,
  PUNO = 0.315,
  CX = 0.082, // cadera
  CY = 0.42,
  ROD = 0.19, // de la cadera a la rodilla
  CUE = 0.93,
  K = 0.292, // de unidades de cara a unidades de persona
  KY = 1.075,
  sA = Math.sin(AB),
  cA = Math.cos(AB);
const suave = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Quién viste qué. leg: pantalón · x: prenda o complemento · ac: su color · an: ancho · tr: tripa · al: alto · bj: bajo del abrigo · zap: calzado · cu: cuello */
export const FOLKS = {
  amparo: {
    w: 'amparo',
    leg: '#3a4458',
    x: 'cinturon',
    cu: 'bufanda',
    ac: '#efb62c',
    an: 1.04,
    tr: 0.4,
    al: 0.95,
    zap: '#7a4a2a',
  },
  walter: { w: 'walter', leg: '#33415a', x: 'chaleco', cu: 'camisa', an: 1.08, tr: 0.8, zap: '#8a5a2e', vu: 1 },
  taller: { w: 'walter', leg: '#33415a', x: 'chaleco', cu: 'camisa', an: 1.08, tr: 0.8, zap: '#8a5a2e', vu: 1 },
  julia: { w: 'julia', leg: '#7a5a48', x: 'delantal', ac: '#c9605a', cu: 'camisa', an: 1.08, tr: 0.7, al: 0.96, zap: '#e8e2d4' },
  farah: { w: 'farah', leg: '#2f7f7a', x: 'bata', cu: 'pico', an: 0.95, al: 1.02, zap: '#f2efe8' },
  hertha: { w: 'hertha', leg: '#3a3150', x: 'botones', cu: 'bufanda', ac: '#e2574c', an: 0.95, bj: 0.3, zap: '#4a3a5a' },
  omar: { w: 'omar', leg: '#24262e', x: 'rayo', cu: 'capucha', an: 1.02, al: 1.02, zap: '#f2efe8' },
  cine: { w: 'candela', leg: '#3a1f33', x: 'chaqueta', cu: 'pajarita', ac: '#c7362c', an: 0.96, zap: '#1f1a1e' },
  barberia: { w: 'kelvin', leg: '#22314f', x: 'delantal', ac: '#2f6fbf', cu: 'camisa', an: 1.05, al: 1.03, zap: '#3a2a20' },
  gasolinera: { w: 'becky', leg: '#4a3a2a', x: 'peto', cu: 'camisa', al: 0.98, zap: '#6b4426', vu: 1 },
  cafeteria: {
    w: 'celsa',
    leg: '#33201c',
    x: 'delantal',
    ac: '#f4efe4',
    cu: 'camisa',
    an: 1.12,
    tr: 0.9,
    al: 1.03,
    zap: '#1f1a1e',
  },
  escuela: {
    w: 'pascual',
    leg: '#5a4a38',
    x: 'botones',
    cu: 'bufanda',
    ac: '#efb62c',
    an: 0.96,
    tr: 0.2,
    al: 0.97,
    zap: '#5a3a26',
  },
  deposito: { w: 'newton', leg: '#2b2f3f', x: 'botones', cu: 'solapa', an: 1.05, tr: 0.7, zap: '#1f1a1e' },
  bazar: { w: 'simon', leg: '#2b2436', x: 'chaqueta', cu: 'bufanda', ac: '#efb62c', an: 0.94, al: 1.04, zap: '#7a2f4a' },
  bruno: { w: 'bruno', leg: '#22283a', x: 'reparto', cu: 'camisa', an: 1.03, al: 1.03, zap: '#f2efe8' },
  nerea: { w: 'nerea', leg: '#2b3547', x: 'plumas', cu: 'bufanda', ac: '#e9e4d8', zap: '#6b4426', vu: 1 },
  v1: { w: 'v1', leg: '#3b4452', x: 'botones', cu: 'solapa', an: 1.06, tr: 0.5, zap: '#4a3324' },
  v2: { w: 'v2', leg: '#2f2a3a', x: 'bolso', cu: 'alto', bj: 0.3, an: 0.95, zap: '#7a2f4a' },
  v3: { w: 'v3', leg: '#46506a', x: 'botones', cu: 'bufanda', ac: '#c7362c', an: 0.94, zap: '#6b4426' },
  v4: { w: 'v4', leg: '#5a4a3a', x: 'botones', cu: 'solapa', tr: 0.6, al: 0.96, zap: '#3a2a20' },
  v5: { w: 'v5', leg: '#33415a', x: 'bolso', cu: 'capucha', an: 0.94, al: 0.98, zap: '#f2efe8' },
  v6: { w: 'v6', leg: '#22262e', x: 'plumas', cu: 'alto', al: 1.03, zap: '#e8e2d4' },
  v7: { w: 'v7', leg: '#22262e', x: 'cremallera', cu: 'alto', an: 1.1, tr: 0.4, al: 1.04, zap: '#4a3324' },
  v8: { w: 'v8', leg: '#4a3f5a', x: 'cremallera', cu: 'alto', tr: 0.6, al: 0.95, bj: 0.32, zap: '#5a3a26' },
  w1: { w: 'w1', leg: '#33415a', x: 'delantal', ac: '#c7362c', cu: 'camisa', an: 1.04, zap: '#4a3324' },
  w2: { w: 'w2', leg: '#22262e', x: 'delantal', ac: '#f4efe4', cu: 'camisa', zap: '#f2efe8' },
  w3: { w: 'w3', leg: '#5a4a6a', x: 'delantal', ac: '#fff6ea', cu: 'camisa', an: 0.95, al: 0.97, zap: '#c7362c' },
  w4: { w: 'w4', leg: '#4a3f33', x: 'peto', cu: 'camisa', an: 1.12, tr: 0.8, zap: '#6b4426', vu: 1 },
  w5: { w: 'w5', leg: '#33415a', x: 'cremallera', cu: 'alto', an: 1.06, tr: 0.7, zap: '#4a3324' },
};

// ───── huesos ─────
const H = { C: 0, H: 1, P: 2, A: 3, Am: 4, Af: 5, B: 6, Bm: 7, Bf: 8, L: 9, Lm: 10, Lf: 11, R: 12, Rm: 13, Rf: 14 },
  QI = new THREE.Quaternion(),
  Q1 = new THREE.Quaternion();
/** Codo y rodilla doblan solos según lleve el brazo o la pierna; «dobla» manda si alguien lo pone. */
const codo = x => -(0.16 + 0.42 * Math.min(1, Math.max(0, -x) / 1.1)),
  rodilla = x => (x >= 0 ? 0.08 + x * 0.75 : x > -0.7 ? 0.08 - x * 0.12 : 0.164 + Math.min(1, (-x - 0.7) / 0.6) * (-x - 0.1));
class Hueso extends THREE.Bone {
  updateMatrix() {
    this.antes?.();
    super.updateMatrix();
  }
}
function esqueleto() {
  const h = Array.from({ length: 15 }, () => new Hueso()),
    [C, Hd, P, A, Am, Af, B, Bm, Bf, L, Lm, Lf, R, Rm, Rf] = h;
  C.add(Hd, A, Am, B, Bm, L, Lm, R, Rm);
  Hd.add(P);
  Hd.position.set(0, CUE, -0.01);
  P.position.set(0, KY + EYE[0] * K - CUE, EYE[1] * K + 0.01);
  for (const [s, u, m, f] of [
    [-1, A, Am, Af],
    [1, B, Bm, Bf],
  ]) {
    u.position.set(s * SX, SY, 0);
    m.position.copy(u.position);
    u.rotation.z = s * AB;
    u.add(f);
    f.position.y = -CODO;
  }
  for (const [s, u, m, f] of [
    [-1, L, Lm, Lf],
    [1, R, Rm, Rf],
  ]) {
    u.position.set(s * CX, CY, 0);
    m.position.copy(u.position);
    u.add(f);
    f.position.y = -ROD;
  }
  C.updateMatrixWorld(true);
  const inv = h.map(b => b.matrixWorld.clone().invert()),
    qA = A.quaternion.clone().invert(),
    qB = B.quaternion.clone().invert();
  // a medio camino entre el cuerpo y el brazo (o la pierna): evita que el hombro y la cadera se pellizquen
  const medio = (m, u, q0) => {
    m.antes = () => {
      Q1.copy(u.quaternion);
      if (q0) Q1.multiply(q0);
      m.quaternion.slerpQuaternions(QI, Q1, 0.5);
    };
  };
  medio(Am, A, qA);
  medio(Bm, B, qB);
  medio(Lm, L);
  medio(Rm, R);
  for (const [u, f, k] of [
    [A, Af, codo],
    [B, Bf, codo],
    [L, Lf, rodilla],
    [R, Rf, rodilla],
  ])
    f.antes = () => (f.rotation.x = u.dobla ?? k(u.rotation.x));
  // parpadeo: cada cual a su ritmo
  const fase = Math.random() * 7,
    cada = 2.6 + Math.random() * 2.4;
  P.antes = () => {
    const t = (performance.now() / 1000 + fase) % cada,
      c = t < 0.16 ? Math.sin((t / 0.16) * Math.PI) : 0;
    P.rotation.x = -0.62 + (P.caido || 0) + c * 1.35;
  };
  P.rotation.x = 0;
  A.rotation.z = -REP;
  B.rotation.z = REP;
  return { h, inv, limbs: { L, R, A, B }, C, Hd, P };
}
const EYE = [0.225, 0.415];

// ───── pesos: cuánto sigue cada punto a cada hueso ─────
const pesoRopa = (x, y, z) => {
  const s = x < 0 ? 0 : 1,
    px = Math.abs(x) - SX,
    py = y - SY,
    t = px * sA - py * cA,
    q = Math.sqrt(Math.max(0, px * px + py * py + z * z - t * t)),
    m = 1 - suave(0.075, 0.115, q),
    [u, me, f] = s ? [H.B, H.Bm, H.Bf] : [H.A, H.Am, H.Af];
  const wa = suave(-0.01, 0.06, t) * m,
    wh = Math.max(0, suave(-0.06, 0.005, t) * m - wa);
  if (wa + wh > 0.001) {
    const e = suave(CODO - 0.035, CODO + 0.035, t);
    return [H.C, 1 - wa - wh, me, wh, u, wa * (1 - e), f, wa * e];
  }
  // el bajo del abrigo acompaña un poco a los muslos
  const b = 0.55 * suave(0.47, 0.34, y),
    l = suave(0.07, -0.07, x);
  return b > 0 ? [H.C, 1 - b, H.Lm, b * l, H.Rm, b * (1 - l)] : [H.C, 1];
};
const pesoPierna = (x, y) => {
  const [u, m, f] = x < 0 ? [H.L, H.Lm, H.Lf] : [H.R, H.Rm, H.Rf],
    t = CY - y,
    wa = suave(0, 0.08, t),
    wh = suave(-0.08, 0, t) - wa,
    e = suave(ROD - 0.045, ROD + 0.045, t);
  return [H.C, 1 - wa - wh, m, wh, u, wa * (1 - e), f, wa * e];
};
const pesoCabeza = (x, y) => {
  const t = suave(CUE + 0.005, CUE - 0.055, y);
  return t > 0 ? [H.H, 1 - t, H.C, t] : [H.H, 1];
};
const fijo = b => () => [b, 1];

// ───── acopio: junta piezas en una sola malla con huesos ─────
class Acopio {
  constructor() {
    this.m = new Map();
  }
  /** g: geometría en unidades de persona · c: color o función · peso(x, y, z) · m: material propio, si lo lleva */
  pon(g, c, peso, m = null) {
    let b = this.m.get(m);
    if (!b) this.m.set(m, (b = { p: [], n: [], c: [], i: [], si: [], sw: [] }));
    const o = b.p.length / 3,
      P = g.attributes.position,
      N = g.attributes.normal,
      k = typeof c === 'function' ? null : rgb(c);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        q = k || c(x, y, z),
        w = peso(x, y, z);
      b.p.push(x, y, z);
      b.n.push(N.getX(i), N.getY(i), N.getZ(i));
      b.c.push(q[0], q[1], q[2]);
      for (let j = 0; j < 4; j++) {
        b.si.push(w[j * 2] ?? 0);
        b.sw.push(w[j * 2 + 1] ?? 0);
      }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(o + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) b.i.push(o + i);
  }
  /** Piezas sueltas hechas con las formas de siempre (hebillas, botones, mochila…). */
  objeto(o, peso, propio) {
    o.updateMatrixWorld(true);
    o.traverse(q => {
      if (!q.isMesh) return;
      const g = q.geometry.clone().applyMatrix4(q.matrixWorld);
      this.pon(
        g,
        propio && q.material.userData.own ? '#ffffff' : '#' + q.material.color.getHexString(),
        peso,
        propio && q.material.userData.own ? q.material : null,
      );
    });
  }
  fin() {
    const out = [];
    for (const [m, b] of this.m) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(b.si, 4));
      g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(b.sw, 4));
      g.setIndex(b.i);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.65, 0), 1);
      g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.35, 0, -0.35), new THREE.Vector3(0.35, 1.4, 0.35));
      out.push([m, g]);
    }
    return out;
  }
}
const PIEL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, side: THREE.DoubleSide });
PIEL.userData.shared = true;
PIEL.userData.pelo = true;

// ───── cuerpo ─────
/** Volúmenes del cuerpo de alguien: T tronco (sin brazos), J tronco con mangas, L pantalón. */
function cuerpo({ an = 1, tr = 0, bj = 0.365 }) {
  const lado = f => (x, y, z) => f(Math.abs(x), y, z),
    ab = [SX + sA * CODO, SY - cA * CODO, 0],
    mu = [SX + sA * (PUNO + 0.02), SY - cA * (PUNO + 0.02), 0],
    T0 = une(
      0.1,
      elip(0, 0.725, -0.004, 0.148 * an, 0.155, 0.11),
      elip(0, 0.545, 0.004 + tr * 0.012, 0.142 * an + tr * 0.012, 0.16, 0.112 + tr * 0.022),
      cono([-0.02, 0.41, 0], [0.02, 0.41, 0], 0.142 * an + tr * 0.01, undefined, 0.8),
    ),
    falda = bj < 0.35 ? cono([0, 0.42, 0], [0, bj - 0.06, 0], 0.15 * an, 0.175 * an, 0.82) : null,
    hombros = cono([-0.115, 0.815, -0.006], [0.115, 0.815, -0.006], 0.062),
    T1 = falda ? une(0.05, T0, hombros, falda) : une(0.05, T0, hombros),
    bajo = (f, y0) => (x, y, z) => smax(f(x, y, z), y0 - y, 0.014),
    T = bajo(T1, bj),
    manga = lado(une(0.02, cono([SX - 0.02, SY + 0.002, 0], ab, 0.061, 0.051), cono(ab, mu, 0.051, 0.046))),
    pliegue = (x, y, z) => {
      const t = (Math.abs(x) - SX) * sA - (y - SY) * cA;
      return 0.0028 * Math.exp(-Math.pow((t - CODO) / 0.045, 2)) * Math.sin(t * 190 + z * 30);
    },
    corteM = f => (x, y, z) => smax(f(x, y, z), (Math.abs(x) - SX) * sA - (y - SY) * cA - PUNO, 0.01),
    M0 = corteM((x, y, z) => manga(x, y, z) + pliegue(x, y, z)),
    J = (x, y, z) => smin(T(x, y, z), M0(x, y, z), 0.045);
  const cadera = elip(0, 0.43, 0, 0.142 * an, 0.095, 0.108),
    pier = une(
      0.02,
      cono([CX, CY - 0.02, 0], [CX + 0.004, CY - ROD, 0.004], 0.076, 0.064),
      cono([CX + 0.004, CY - ROD, 0.004], [CX + 0.004, 0.06, -0.004], 0.064, 0.059),
    ),
    Lg = (x, y, z) => smax(smin(cadera(x, y, z), pier(Math.abs(x), y, z), 0.03), 0.078 - y, 0.01);
  return { T, T1, J, manga, Lg, pier: lado(pier), bj, an };
}
/** Mano: palma, cuatro dedos algo recogidos y el pulgar hacia delante. En el sistema del brazo: u a lo largo, v hacia delante, w hacia fuera. */
const mano = (() => {
  const palma = elip(0.352, 0, 0, 0.044, 0.036, 0.022),
    muneca = cono([0.29, 0, 0], [0.34, 0, 0], 0.024, 0.024),
    dedos = [-1.5, -0.5, 0.5, 1.5].map((k, i) => {
      const l = [0.03, 0.04, 0.043, 0.036][i];
      return une(
        0.006,
        cono([0.372, k * 0.0175, 0], [0.372 + l * 0.6, k * 0.0185, -0.004], 0.0118, 0.0112),
        cono([0.372 + l * 0.6, k * 0.0185, -0.004], [0.372 + l * 1.05, k * 0.018, -0.016], 0.0112, 0.0095),
      );
    }),
    pulgar = une(
      0.008,
      cono([0.335, 0.026, -0.004], [0.362, 0.05, -0.012], 0.015, 0.0125),
      cono([0.362, 0.05, -0.012], [0.386, 0.05, -0.02], 0.0125, 0.0105),
    );
  return une(0.014, palma, muneca, une(0.004, ...dedos), pulgar);
})();
const aBrazo = f => (x, y, z) => {
  const px = Math.abs(x) - SX,
    py = y - SY;
  return f(px * sA - py * cA, z, px * cA + py * sA);
};
const pie = (() => {
  const x = CX + 0.006,
    emp = une(0.045, elip(x, 0.045, -0.032, 0.048, 0.05, 0.052), elip(x + 0.006, 0.036, 0.062, 0.053, 0.042, 0.08)),
    cana = cono([x - 0.002, 0.05, -0.012], [x - 0.002, 0.12, -0.004], 0.049, 0.045);
  return { emp, cana };
})();

const lin = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Esculpe a alguien. q: tamaño de celda (menos = más fino). Devuelve [[material, geometría]…]. */
function esculpe({ who, leg, x: que, ac = '#efb62c', cu = 'alto', zap = '#4a3324', vu, top, matTop = null, ...med }, q, extra) {
  const a = new Acopio(),
    B = cuerpo(med),
    { T, J, manga, Lg, bj } = B,
    w = QUIEN[who],
    ct = top || w.top,
    piel = w.skin,
    osc = tono(ct, -0.1),
    caja = (y0 = bj - 0.03, y1 = 0.92) => [-0.52, y0, -0.2, 0.52, y1, 0.22],
    torsoC = (y0, y1) => [-0.24, y0, -0.21, 0.24, y1, 0.23];
  // tela: un punto más oscura en los pliegues, bajo los brazos y hacia el bajo
  const tela = (c, y0, y1) => {
    const k = rgb(c),
      o = rgb(tono(c, -0.075, 0.02));
    return (x, y) => lin(o, k, 0.35 + 0.65 * suave(y0, y1, y));
  };
  /** Prenda que sigue la forma de otra, separada d, en la zona que diga r (negativa dentro). */
  const capa = (f, d, r, c, box, h = q * 0.8, peso = pesoRopa, m) =>
    a.pon(
      malla(
        (x, y, z) => smax(f(x, y, z) - d, r(x, y, z), 0.006),
        box,
        h,
        (x, y, z) => f(x, y, z) < -0.004,
      ),
      c,
      peso,
      m,
    );
  const alBrazo = (x, y) => (Math.abs(x) - SX) * sA - (y - SY) * cA;
  const zona = (x0, x1, y0, y1) => (x, y, z) => Math.max(x0 - x, x - x1, y0 - y, y - y1, 0.02 - z);
  const cose = (pts, an, gr, c, n = 16, f = T, peso = pesoRopa, m = null) => a.pon(cinta(f, pts, an, gr, { n }), c, peso, m);
  const boton = (x, y, r = 0.0125, c = '#d9a62c', d = 0) => {
    const p = posa(T, x, y, 0.16);
    a.objeto(
      (() => {
        const o = sphere(r, mat(c), p[0] + p[3] * d, p[1] + p[4] * d, p[2] + p[5] * d, 8);
        return group(o);
      })(),
      pesoRopa,
    );
  };

  // ── cabeza
  for (const p of cabeza(who, Math.min(q / K, 0.115), extra?.cabeza)) {
    const g = p.g.scale(K, K, K).translate(0, KY, 0),
      f = p.c;
    a.pon(g, typeof f === 'function' ? (x, y, z) => f(x / K, (y - KY) / K, z / K) : f, p.b === 'P' ? fijo(H.P) : pesoCabeza);
  }
  // ── manos
  for (const s of [-1, 1])
    a.pon(
      malla(
        aBrazo(mano),
        s < 0 ? [-0.56, 0.5, -0.06, -0.38, 0.7, 0.08] : [0.38, 0.5, -0.06, 0.56, 0.7, 0.08],
        Math.max(0.0062, q * 0.5),
        (x, y) => alBrazo(x, y) < PUNO - 0.015,
      ),
      piel,
      pesoRopa,
    );
  // ── pantalón, zapatos y suela
  a.pon(
    malla(
      Lg,
      [-0.2, 0.05, -0.15, 0.2, 0.55, 0.15],
      q,
      (x, y, z) => y > 0.44 || (y < 0.09 && Math.hypot(Math.abs(x) - CX, z) < 0.045),
    ),
    tela(leg, 0.06, 0.4),
    pesoPierna,
  );
  capa(
    Lg,
    vu ? 0.009 : 0.0035,
    (x, y) => Math.max(0.076 - y, y - (vu ? 0.125 : 0.092)),
    tono(leg, vu ? 0.09 : -0.05),
    [-0.2, 0.05, -0.12, 0.2, 0.15, 0.12],
    q * 0.75,
    pesoPierna,
  );
  {
    const f = (x, y, z) => smax(smin(pie.emp(Math.abs(x), y, z), pie.cana(Math.abs(x), y, z), 0.03), 0.016 - y, 0.008),
      su = (x, y, z) => smax(pie.emp(Math.abs(x), 0.03, z) - 0.007, Math.abs(y - 0.011) - 0.011, 0.006),
      bx = [-0.18, 0, -0.12, 0.18, 0.13, 0.17],
      c1 = rgb(zap),
      c2 = rgb(tono(zap, -0.07));
    a.pon(
      malla(f, bx, q * 0.78, (x, y) => y > 0.105),
      (x, y, z) => (z > 0.085 ? c2 : c1),
      pesoPierna,
    );
    a.pon(
      malla(su, [-0.18, -0.012, -0.12, 0.18, 0.05, 0.17], q * 0.7),
      zap === '#f2efe8' || zap === '#e8e2d4' ? '#c9c3b6' : '#2a2320',
      pesoPierna,
    );
    // cordones
    for (const s of [-1, 1])
      for (const [y, z] of [
        [0.083, 0.035],
        [0.074, 0.058],
      ])
        a.pon(
          cinta(
            f,
            [
              [s * (CX - 0.02), y - 0.004, z],
              [s * (CX + 0.008), y + 0.012, z + 0.002],
              [s * (CX + 0.036), y - 0.004, z],
            ],
            0.009,
            0.006,
            { n: 5 },
          ),
          tono(zap, zap === '#f2efe8' || zap === '#e8e2d4' ? -0.35 : 0.3),
          pesoPierna,
        );
  }
  // ── abrigo, con su bajo y sus puños
  const plumas = que === 'plumas',
    JP = plumas
      ? (x, y, z) =>
          J(x, y, z) - 0.011 * Math.abs(Math.sin((alBrazo(x, y) > 0.03 && Math.abs(x) > 0.17 ? alBrazo(x, y) : y) * 43))
      : J,
    camisa = que === 'peto' || que === 'delantal' || que === 'chaleco';
  a.pon(
    malla(
      JP,
      caja(),
      q,
      (x, y, z) => (y < bj + 0.02 && T(x, y, z) < -0.03) || (alBrazo(x, y) > PUNO - 0.012 && manga(x, y, z) < -0.012),
    ),
    matTop
      ? (x, y) => {
          const v = 0.8 + 0.2 * suave(bj, 0.7, y);
          return [v, v, v];
        }
      : tela(ct, bj, 0.7),
    pesoRopa,
    matTop,
  );
  capa(
    manga,
    camisa ? 0.004 : 0.006,
    (x, y) => Math.max(PUNO - (camisa ? 0.03 : 0.042) - alBrazo(x, y), alBrazo(x, y) - PUNO - 0.006),
    extra?.puno || osc,
    [-0.52, 0.55, -0.08, 0.52, 0.75, 0.08],
    q * 0.75,
  );
  if (!camisa)
    capa(
      B.T1,
      plumas ? 0.01 : 0.005,
      (x, y) => Math.max(bj - 0.006 - y, y - bj - 0.034),
      extra?.puno || osc,
      torsoC(bj - 0.03, bj + 0.06),
    );

  // ── cuello
  const aro = (y0, y1, r0, r1, g, c, z0 = -0.014) => {
    const f = (x, y, z) => {
      const t = (y - y0) / (y1 - y0),
        r = r0 + (r1 - r0) * t,
        d = Math.hypot(x, (z - z0 - 0.012 * t) / 0.96) - r;
      return smax(Math.abs(d) - g, Math.max(y0 - y, y - y1), 0.01);
    };
    a.pon(malla(f, [-0.16, y0 - 0.02, -0.17, 0.16, y1 + 0.02, 0.17], q * 0.62), c, pesoRopa);
  };
  const C2 = {
    alto: () => aro(0.85, 0.925, 0.092, 0.084, 0.011, extra?.puno || osc),
    camisa: () => {
      aro(0.845, 0.905, 0.084, 0.075, 0.011, tono(ct, 0.03));
      for (const s of [-1, 1])
        cose(
          [
            [s * 0.074, 0.915, 0.02],
            [s * 0.066, 0.875, 0.085],
            [s * 0.03, 0.835, 0.115],
          ],
          t => 0.05 * (1 - t * 0.55),
          0.013,
          tono(ct, 0.05),
          8,
        );
    },
    pico: () => aro(0.845, 0.9, 0.088, 0.08, 0.011, tono(ct, -0.05)),
    solapa: () => {
      aro(0.85, 0.915, 0.092, 0.084, 0.01, osc);
      for (const s of [-1, 1])
        cose(
          [
            [s * 0.085, 0.91, 0.0],
            [s * 0.09, 0.855, 0.08],
            [s * 0.055, 0.78, 0.12],
            [s * 0.012, 0.7, 0.13],
          ],
          t => 0.062 * (1 - t * 0.75),
          0.014,
          osc,
          12,
        );
    },
    capucha: () => {
      aro(0.85, 0.915, 0.096, 0.09, 0.014, osc);
      const f = resta(0.02, elip(0, 0.86, -0.11, 0.115, 0.075, 0.075), elip(0, 0.91, -0.085, 0.085, 0.055, 0.055));
      a.pon(malla(f, [-0.14, 0.76, -0.21, 0.14, 0.96, 0], q * 0.8), osc, pesoRopa);
      for (const s of [-1, 1]) {
        cose(
          [
            [s * 0.035, 0.875, 0.12],
            [s * 0.038, 0.8, 0.12],
            [s * 0.036, 0.73, 0.13],
          ],
          0.009,
          0.009,
          '#f2efe8',
          6,
        );
      }
    },
    bufanda: () => {
      const mB = extra?.bufanda || null, // la del protagonista se tiñe en el bazar
        k = mB ? [1, 1, 1] : rgb(ac),
        o = mB ? [0.72, 0.72, 0.72] : rgb(tono(ac, -0.1)),
        f = (x, y, z) => {
          const g = Math.atan2(x, z + 0.012),
            y0 = 0.888 + 0.012 * Math.cos(g) * -1 + 0.006 * Math.sin(g * 2 + 1),
            R = Math.hypot(x, (z + 0.012) / 0.97) - 0.101,
            u = y - y0;
          return (Math.hypot(R, u * 0.78) - 0.04 + 0.006 * Math.sin(u * 105 + g * 2.2)) * 0.9;
        };
      a.pon(
        malla(f, [-0.18, 0.8, -0.19, 0.18, 0.98, 0.18], q * 0.72),
        (x, y, z) => lin(o, k, 0.5 + 0.5 * Math.sin((y - 0.888) * 105 + Math.atan2(x, z + 0.012) * 2.2)),
        pesoRopa,
        mB,
      );
      cose(
        [
          [0.05, 0.87, 0.14],
          [0.062, 0.79, 0.13],
          [0.066, 0.7, 0.13],
          [0.06, 0.62, 0.13],
        ],
        t => 0.066 + t * 0.012,
        t => 0.02 - t * 0.004,
        mB ? '#ffffff' : ac,
        12,
        T,
        pesoRopa,
        mB,
      );
      for (const i of [0, 1, 2, 3, 4])
        cose(
          [
            [0.036 + i * 0.0125, 0.622, 0.14],
            [0.034 + i * 0.0135, 0.594, 0.14],
          ],
          0.008,
          0.011,
          mB ? '#d8d8d8' : tono(ac, -0.08),
          2,
          T,
          pesoRopa,
          mB,
        );
    },
    pajarita: () => {
      aro(0.845, 0.91, 0.084, 0.076, 0.011, '#f4efe4');
      const f = (x, y, z) => {
        const u = Math.abs(x),
          h = 0.011 + u * 0.42;
        return Math.max((Math.abs(y - 0.862) - h) * 0.85, u - 0.058, Math.abs(z - 0.108 + u * 0.35) - 0.011) * 0.9;
      };
      a.pon(
        malla(une(0.006, f, elip(0, 0.862, 0.112, 0.014, 0.016, 0.013)), [-0.08, 0.81, 0.06, 0.08, 0.92, 0.14], q * 0.45),
        ac,
        pesoRopa,
      );
    },
  }[cu];
  C2();

  // ── lo que lleva encima
  const linea = (y0, y1, an, gr, c, x = 0, f = T) => {
    const n = 7;
    cose(
      Array.from({ length: n }, (_, i) => [x, y0 + ((y1 - y0) * i) / (n - 1), 0.15]),
      an,
      gr,
      c,
      14,
      f,
    );
  };
  const bolsillo = (x, y, w, h, c = osc) => {
    capa(
      T,
      0.009,
      (X, Y, z) => Math.max(Math.abs(X - x) - w, Math.abs(Y - y) - h, -z),
      c,
      [x - w - 0.03, y - h - 0.03, 0, x + w + 0.03, y + h + 0.03, 0.2],
      q * 0.6,
    );
    capa(
      T,
      0.013,
      (X, Y, z) => Math.max(Math.abs(X - x) - w - 0.002, Math.abs(Y - y - h + 0.008) - 0.012, -z),
      tono(ct, -0.15),
      [x - w - 0.03, y - 0.03, 0, x + w + 0.03, y + h + 0.03, 0.2],
      q * 0.6,
    );
  };
  const mandil = (c, ancho, yT) => {
    capa(
      T,
      0.0125,
      (x, y, z) =>
        Math.max(
          Math.abs(x) - (y > 0.6 ? ancho * 0.68 - (y - 0.6) * 0.12 : ancho * 0.68 + ancho * 0.45 * suave(0.6, 0.5, y)),
          bj + 0.012 - y,
          y - yT,
          0.01 - z,
        ),
      tela(c, 0.36, 0.6),
      torsoC(bj - 0.02, yT + 0.03),
      q * 0.72,
    );
    capa(T, 0.0165, (x, y) => Math.abs(y - 0.575) - 0.011, tono(c, -0.12), torsoC(0.54, 0.61), q * 0.62);
    for (const s of [-1, 1])
      cose(
        [
          [s * ancho * 0.52, yT - 0.012, 0.13],
          [s * 0.09, 0.85, 0.09],
          [s * 0.082, 0.89, 0.01],
          [s * 0.05, 0.86, -0.1],
          [s * -0.02, 0.72, -0.13],
          [s * -0.06, 0.58, -0.13],
        ],
        0.026,
        0.011,
        tono(c, -0.06),
        22,
      );
  };
  const X = {
    botones: () => {
      linea(bj + 0.01, 0.8, 0.012, 0.004, tono(ct, -0.16), 0.012);
      for (const y of [0.47, 0.56, 0.65, 0.74]) boton(-0.012, y, 0.0125, '#e8d3a0', 0.002);
      for (const s of [-1, 1]) bolsillo(s * 0.085, 0.475, 0.038, 0.034);
    },
    cremallera: () => {
      capa(T, 0.006, (x, y) => Math.abs(y - 0.64) - 0.034, tono(ct, 0.12), torsoC(0.58, 0.7), q * 0.75);
      linea(bj, 0.86, 0.026, 0.006, osc);
      linea(bj + 0.004, 0.855, 0.009, 0.0105, '#c9ced6');
      for (const s of [-1, 1])
        cose(
          [
            [s * 0.06, 0.52, 0.14],
            [s * 0.1, 0.46, 0.12],
          ],
          0.014,
          0.007,
          tono(ct, -0.16),
          6,
        );
    },
    plumas: () => {
      linea(bj, 0.86, 0.024, 0.02, osc);
      linea(bj + 0.004, 0.855, 0.009, 0.024, '#c9ced6');
    },
    chaqueta: () => {
      // abierta: se ve la camisa y las solapas
      capa(
        T,
        0.0045,
        (x, y, z) => Math.max(Math.abs(x) - 0.012 - suave(0.6, 0.88, y) * 0.058, 0.56 - y, -z),
        '#f4efe4',
        torsoC(0.54, 0.9),
        q * 0.6,
      );
      for (const s of [-1, 1]) {
        cose(
          [
            [s * 0.09, 0.885, 0.02],
            [s * 0.088, 0.84, 0.08],
            [s * 0.062, 0.74, 0.12],
            [s * 0.018, 0.59, 0.13],
          ],
          t => 0.02 + 0.045 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.15)),
          0.013,
          osc,
          14,
        );
        bolsillo(s * 0.09, 0.475, 0.036, 0.02);
      }
      for (const y of [0.53, 0.47]) boton(0.0, y, 0.0125, '#d9a62c', 0.002);
      cose(
        [
          [-0.095, 0.735, 0.12],
          [-0.06, 0.74, 0.12],
        ],
        0.024,
        0.012,
        ac,
        4,
      );
    },
    delantal: () => {
      mandil(ac, 0.135, 0.765);
      capa(
        T,
        0.0175,
        (x, y, z) => Math.max(Math.abs(x) - 0.062, Math.abs(y - 0.49) - 0.038, -z),
        tono(ac, -0.045),
        [-0.09, 0.43, 0, 0.09, 0.55, 0.2],
        q * 0.6,
      );
    },
    peto: () => {
      mandil(leg, 0.15, 0.755);
      capa(
        T,
        0.0175,
        (x, y, z) => Math.max(Math.abs(x) - 0.052, Math.abs(y - 0.675) - 0.036, -z),
        tono(leg, 0.06),
        [-0.08, 0.62, 0, 0.08, 0.73, 0.2],
        q * 0.6,
      );
      capa(T, 0.0115, (x, y) => Math.max(bj - 0.004 - y, y - 0.57), tela(leg, 0.36, 0.6), torsoC(bj - 0.02, 0.6), q * 0.8);
      for (const s of [-1, 1]) boton(s * 0.076, 0.74, 0.014, '#d9a62c', 0.017);
    },
    cinturon: () => {
      linea(0.56, 0.82, 0.012, 0.004, tono(ct, -0.14));
      for (const y of [0.6, 0.69, 0.78]) boton(0.0, y, 0.0125, '#f2efe8', 0.003);
      capa(T, 0.013, (x, y) => Math.abs(y - 0.5) - 0.02, '#6b4426', torsoC(0.46, 0.54), q * 0.65);
      const f = B.T1;
      const p = posa(f, 0.15, 0.45, 0.07);
      a.objeto(
        group(
          rbox(0.05, 0.05, 0.02, M.brass, 0, 0.476, posa(f, 0, 0.5, 0.15)[2] + 0.012, 0.008),
          (() => {
            const g = group(
              rbox(0.095, 0.11, 0.05, mat('#7a4f2c'), 0, -0.055, 0, 0.018),
              rbox(0.1, 0.036, 0.056, mat('#6b4426'), 0, 0.03, 0, 0.012),
              cyl(0.011, 0.011, 0.13, M.red, -0.025, 0.03, 0.008, 8),
              cyl(0.011, 0.011, 0.11, M.yellow, 0.004, 0.03, 0.008, 8),
              cyl(0.0065, 0.0065, 0.12, C.metal, 0.028, 0.03, 0.008, 6),
            );
            g.position.set(p[0] + 0.016, 0.43, p[2] + 0.012);
            g.rotation.y = 1.05;
            return g;
          })(),
        ),
        pesoRopa,
      );
    },
    chaleco: () => {
      const v = '#f08a24';
      capa(
        une(0.03, T, cono([-0.125, 0.815, -0.006], [0.125, 0.815, -0.006], 0.062)),
        0.013,
        (x, y, z) =>
          Math.max(bj + 0.02 - y, Math.abs(x) - 0.162, z > 0 ? 0.016 + suave(0.62, 0.86, y) * 0.05 - Math.abs(x) : -1, y - 0.9),
        tela(v, 0.36, 0.6),
        torsoC(bj, 0.93),
        q * 0.8,
      );
      for (const [y0, y1] of [
        [0.47, 0.505],
        [0.585, 0.62],
      ])
        capa(
          T,
          0.0175,
          (x, y, z) => Math.max(y0 - y, y - y1, z > 0 ? 0.018 - Math.abs(x) : -1),
          '#f4f2cf',
          torsoC(y0 - 0.03, y1 + 0.03),
          q * 0.62,
        );
      for (const s of [-1, 1])
        capa(
          T,
          0.0165,
          (x, y, z) => Math.max(Math.abs(x * s - 0.092) - 0.016, 0.62 - y, y - 0.86, z > 0 ? -1 : 0),
          '#f4f2cf',
          torsoC(0.59, 0.89),
          q * 0.62,
        );
    },
    bata: () => {
      // bata blanca abierta, con mangas, y el fonendo al cuello
      const f = (x, y, z) => smin(B.T1(x, y, z), manga(x, y, z), 0.045);
      a.pon(
        malla(
          (x, y, z) =>
            smax(
              f(x, y, z) - 0.013,
              Math.max(0.27 - y, alBrazo(x, y) - PUNO - 0.004, z > 0 ? 0.03 + suave(0.45, 0.88, y) * 0.035 - Math.abs(x) : -1),
              0.012,
            ),
          caja(0.24, 0.9),
          q * 0.9,
          (x, y, z) => f(x, y, z) < 0,
        ),
        tela('#f7f6f2', 0.26, 0.6),
        pesoRopa,
      );
      const cable = [
        [-0.075, 0.9, 0.03],
        [-0.082, 0.8, 0.12],
        [-0.04, 0.68, 0.145],
        [0.015, 0.655, 0.15],
        [0.06, 0.72, 0.14],
        [0.085, 0.82, 0.11],
        [0.075, 0.9, 0.03],
      ];
      a.objeto(
        group(
          tube(
            cable.map(p => {
              const s = posa(f, ...p);
              return [s[0] + s[3] * 0.022, s[1], s[2] + s[5] * 0.022];
            }),
            0.0085,
            mat('#2a2c34'),
            24,
          ),
          cyl(0.024, 0.024, 0.014, M.steel, 0.012, 0.65, posa(T, 0.012, 0.65, 0.15)[2] + 0.026, 14, 'z'),
          rbox(0.05, 0.038, 0.008, mat('#ffffff'), -0.098, 0.735, posa(f, -0.098, 0.735, 0.15)[2] + 0.022, 0.004),
          rbox(0.034, 0.008, 0.004, M.red, -0.098, 0.757, posa(f, -0.098, 0.735, 0.15)[2] + 0.028, 0.002),
        ),
        pesoRopa,
      );
    },
    rayo: () => {
      const s = new THREE.Shape(
        [
          [0.02, 0.085],
          [-0.052, -0.01],
          [-0.01, -0.01],
          [-0.026, -0.085],
          [0.052, 0.018],
          [0.01, 0.018],
        ].map(p => new THREE.Vector2(...p)),
      );
      // el dibujo va pegado al pecho, no flotando delante
      const g = new THREE.ShapeGeometry(s).toNonIndexed(),
        t = g.attributes.position;
      let L = [];
      for (let i = 0; i < t.count; i += 3) L.push([0, 1, 2].map(k => [t.getX(i + k), t.getY(i + k)]));
      const med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (let k = 0; k < 2; k++)
        L = L.flatMap(([a, b, c]) => {
          const d = med(a, b),
            e = med(b, c),
            f = med(c, a);
          return [
            [a, d, f],
            [d, b, e],
            [f, e, c],
            [d, e, f],
          ];
        });
      const P = [],
        N = [];
      for (const p of L.flat()) {
        const v = posa(T, p[0], 0.665 + p[1], 0.14);
        P.push(v[0] + v[3] * 0.004, v[1] + v[4] * 0.004, v[2] + v[5] * 0.004);
        N.push(v[3], v[4], v[5]);
      }
      const r = new THREE.BufferGeometry();
      r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      a.pon(r, '#efb62c', pesoRopa);
      // bolsillo de canguro
      capa(
        T,
        0.01,
        (x, y, z) => Math.max(Math.abs(x) - 0.1 + suave(0.44, 0.52, y) * 0.035, Math.abs(y - 0.48) - 0.042, -z),
        osc,
        [-0.13, 0.4, 0, 0.13, 0.56, 0.2],
        q * 0.65,
      );
    },
    reparto: () => {
      linea(bj, 0.83, 0.024, 0.005, osc);
      capa(T, 0.006, (x, y) => Math.abs(y - 0.6) - 0.022, '#efb62c', torsoC(0.56, 0.64), q * 0.7);
      // acreditación colgada
      cose(
        [
          [-0.07, 0.89, 0.04],
          [-0.06, 0.8, 0.12],
          [-0.012, 0.69, 0.14],
        ],
        0.012,
        0.008,
        '#efb62c',
        10,
      );
      cose(
        [
          [0.07, 0.89, 0.04],
          [0.06, 0.8, 0.12],
          [0.012, 0.69, 0.14],
        ],
        0.012,
        0.008,
        '#efb62c',
        10,
      );
      const z = posa(T, 0, 0.655, 0.15)[2] + 0.014;
      a.objeto(
        group(
          rbox(0.066, 0.05, 0.01, mat('#ffffff'), 0, 0.628, z, 0.004),
          rbox(0.02, 0.026, 0.006, mat('#8aa3b8'), -0.017, 0.64, z + 0.005, 0.002),
        ),
        pesoRopa,
      );
    },
    bolso: () => {
      linea(bj + 0.01, 0.82, 0.012, 0.004, tono(ct, -0.16), 0.012);
      for (const y of [0.45, 0.55, 0.65, 0.75]) boton(-0.008, y, 0.012, '#e8d3a0', 0.002);
      cose(
        [
          [-0.15, 0.45, -0.04],
          [-0.06, 0.55, -0.12],
          [0.05, 0.7, -0.12],
          [0.1, 0.83, -0.06],
          [0.11, 0.87, 0.0],
          [0.08, 0.82, 0.08],
          [0.0, 0.68, 0.13],
          [-0.09, 0.54, 0.11],
          [-0.15, 0.44, 0.03],
        ],
        0.024,
        0.012,
        '#7a4f2c',
        34,
      );
      a.objeto(
        (() => {
          const g = group(
            rbox(0.06, 0.13, 0.17, mat('#8a5a34'), 0, -0.07, 0, 0.026),
            rbox(0.068, 0.07, 0.178, mat('#7a4f2c'), 0, 0.0, 0, 0.02),
            rbox(0.012, 0.024, 0.03, M.brass, -0.036, -0.008, 0, 0.004),
          );
          g.position.set(-0.188, 0.4, 0.02);
          g.rotation.z = -0.06;
          return g;
        })(),
        pesoRopa,
      );
    },
  }[que];
  X?.();
  extra?.mas?.({ a, B, T, J, cose, capa, bolsillo, linea, boton, torsoC, q });
  return a.fin();
}

// ───── muñecos ─────
const HECHOS = new Map();
/** Geometrías de alguien, guardadas: la misma persona puede estar en la calle y en el tren. */
const formas = (id, q) => {
  const k = id + q;
  if (!HECHOS.has(k)) HECHOS.set(k, esculpe({ who: FOLKS[id].w, ...FOLKS[id] }, q));
  return HECHOS.get(k);
};
function arma(piezas) {
  const e = esqueleto(),
    g = group(e.C),
    sk = new THREE.Skeleton(e.h, e.inv);
  for (const [m, geo] of piezas) {
    const o = piel(geo, sk);
    if (m) o.material = m;
    g.add(o);
  }
  return { g, e };
}
const GENTE = [],
  VP = new THREE.Vector3();
const piel = (geo, sk) => {
  const o = new THREE.SkinnedMesh(geo, PIEL);
  o.castShadow = o.receiveShadow = true;
  o.bind(sk, new THREE.Matrix4());
  o.userData.live = true;
  // la caja de una malla con huesos cambia cada fotograma: basta con una esfera holgada
  o.boundingSphere = geo.boundingSphere;
  o.boundingBox = geo.boundingBox;
  return o;
};
const fina = id => (/^[vw]\d/.test(id) ? 0.0245 : 0.0205);
/** De lejos, cada persona se dibuja con una versión ligera. La fina se esculpe al acercarse o, de una en una, en los ratos muertos. */
export function detalle(camara) {
  const k = Math.tan((camara.fov * Math.PI) / 360);
  let toca = true;
  const saca = p => p.g.add((p.cerca = piel(formas(p.id, fina(p.id))[0][1], p.lejos.skeleton)));
  for (const p of GENTE) {
    const d = VP.setFromMatrixPosition(p.g.matrixWorld).distanceTo(camara.position) * k,
      f = d > (p.lejos.visible ? 3.1 : 3.6);
    if (!f && !p.cerca && p.g.parent?.visible) saca(p);
    p.lejos.visible = f || !p.cerca;
    if (p.cerca) p.cerca.visible = !f;
  }
  if ((detalle.n = (detalle.n || 0) + 1) % 5 === 0)
    for (const p of GENTE)
      if (toca && !p.cerca) {
        toca = false;
        saca(p);
        p.cerca.visible = !p.lejos.visible;
      }
}
export function person(id) {
  const o = FOLKS[id],
    e = esqueleto(),
    g = group(e.C),
    lejos = piel(formas(id, 0.05)[0][1], new THREE.Skeleton(e.h, e.inv));
  g.add(lejos);
  GENTE.push({ id, lejos, cerca: null, g });
  g.scale.setScalar(1.3 * (o.al || 1));
  const out = group(g);
  out.limbs = e.limbs;
  out.cabeza = e.Hd;
  e.P.caido = o.w === 'celsa' ? 0.24 : 0;
  out.pose = (ph, k) => {
    anda(e, ph, k);
  };
  return out;
}
/** Paso natural: brazos y piernas al contrario, la cadera cede y la cabeza se queda quieta. */
function anda({ limbs: { L, R, A, B }, C, Hd }, ph, k) {
  const s = Math.sin(ph) * 0.6 * k;
  L.rotation.x = s;
  R.rotation.x = -s;
  A.rotation.x = -s * 0.75;
  B.rotation.x = s * 0.75;
  A.rotation.z = -REP;
  B.rotation.z = REP;
  C.rotation.y = s * 0.12;
  C.rotation.z = Math.cos(ph) * 0.025 * k;
  Hd.rotation.y = -s * 0.12;
}
/** Gesto suave cuando está quieto: respira y mira un poco a los lados. */
export function idle(n, t, wave) {
  const { A, B, L, R } = n.limbs,
    f = n.id % 7;
  A.rotation.x = Math.sin(t * 1.3 + f) * 0.05;
  B.rotation.x = wave ? -2.55 : -Math.sin(t * 1.3 + f) * 0.05;
  B.rotation.z = wave ? 0.45 + Math.sin(t * 9) * 0.28 : REP;
  A.rotation.z = -REP;
  L.rotation.x = R.rotation.x = 0;
  const h = n.cabeza;
  if (h) {
    h.rotation.y = Math.sin(t * 0.37 + f * 2) * Math.sin(t * 0.21 + f) * 0.28;
    h.rotation.x = Math.sin(t * 0.8 + f) * 0.025;
    h.parent.rotation.set(Math.sin(t * 1.3 + f) * 0.008, 0, 0);
  }
}
/** Alguien en una postura, convertido en malla corriente (para quien va dentro de un coche). */
export function quieto(id, postura, q = 0.027, y0 = -1) {
  const { g, e } = arma(formas(id, q));
  postura(e);
  g.updateMatrixWorld(true);
  const M4 = e.h.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, e.inv[i])),
    v = new THREE.Vector3(),
    u = new THREE.Vector3(),
    n = new THREE.Vector3(),
    out = [];
  for (const [, geo] of formas(id, q)) {
    const r = geo.clone(),
      P = r.attributes.position,
      N = r.attributes.normal,
      I = r.attributes.skinIndex,
      W = r.attributes.skinWeight;
    for (let i = 0; i < P.count; i++) {
      u.set(0, 0, 0);
      n.set(0, 0, 0);
      for (let k = 0; k < 4; k++) {
        const w = W.array[i * 4 + k];
        if (!w) continue;
        const m = M4[I.array[i * 4 + k]];
        u.addScaledVector(v.fromBufferAttribute(P, i).applyMatrix4(m), w);
        n.addScaledVector(v.fromBufferAttribute(N, i).transformDirection(m), w);
      }
      n.normalize();
      P.setXYZ(i, u.x, u.y, u.z);
      N.setXYZ(i, n.x, n.y, n.z);
    }
    if (y0 > -1) {
      const L = [];
      for (let i = 0; i < r.index.count; i += 3) {
        const t = [0, 1, 2].map(k => r.index.getX(i + k));
        if (t.some(k => P.getY(k) > y0)) L.push(...t);
      }
      r.setIndex(L);
    }
    r.deleteAttribute('skinIndex');
    r.deleteAttribute('skinWeight');
    r.boundingBox = r.boundingSphere = null;
    out.push(new THREE.Mesh(r, PIEL));
  }
  return group(...out);
}

// ───── protagonista ─────
export function hero(gear) {
  const own = (c, r) => {
      const m = mat(c, r);
      m.userData.own = true;
      return m;
    },
    co = own('#e8912d', 0.8),
    hat = own('#2f7f8c', 0.85),
    hm = own('#c7362c', 0.3),
    cw = '#c9741c',
    lamp = glow('#ffe2a8', 0);
  const bu = own('#b5453c', 0.9),
    pk = own('#3c6a86', 0.85),
    pk2 = own('#2f556d', 0.85);
  for (const m of [co, bu, pk, pk2]) m.vertexColors = true;
  for (const m of [co, bu, pk2]) m.side = THREE.DoubleSide;
  const mas = ({ a, B, T, cose, capa, linea, torsoC, q }) => {
    // solapa de la cremallera, bolsillos con tapa, parche y capucha
    linea(0.37, 0.86, 0.03, 0.006, cw);
    linea(0.372, 0.855, 0.0095, 0.011, '#d9b45a');
    for (const s of [-1, 1]) {
      capa(
        T,
        0.01,
        (x, y, z) => Math.max(Math.abs(x - s * 0.088) - 0.04, Math.abs(y - 0.465) - 0.042, -z),
        cw,
        [s * 0.088 - 0.07, 0.39, 0, s * 0.088 + 0.07, 0.54, 0.2],
        q * 0.6,
      );
      capa(
        T,
        0.0155,
        (x, y, z) => Math.max(Math.abs(x - s * 0.088) - 0.043, Math.abs(y - 0.5) - 0.015, -z),
        '#b5661a',
        [s * 0.088 - 0.07, 0.45, 0, s * 0.088 + 0.07, 0.54, 0.2],
        q * 0.55,
      );
    }
    capa(
      T,
      0.006,
      (x, y, z) => Math.max(Math.hypot(x + 0.0905, y - 0.705) - 0.024, -z),
      '#2f7f8c',
      [-0.13, 0.66, 0, -0.05, 0.75, 0.2],
      q * 0.5,
    );
    // mochila: correas acolchadas que siguen el hombro
    const cu = '#7a4a2a';
    for (const s of [-1, 1]) {
      cose(
        [
          [s * 0.075, 0.76, -0.12],
          [s * 0.092, 0.855, -0.06],
          [s * 0.1, 0.885, 0.0],
          [s * 0.1, 0.84, 0.075],
          [s * 0.105, 0.74, 0.115],
          [s * 0.112, 0.655, 0.1],
        ],
        0.05,
        0.019,
        '#ffffff',
        26,
        T,
        pesoRopa,
        pk2,
      );
      cose(
        [
          [s * 0.111, 0.665, 0.11],
          [s * 0.13, 0.58, 0.08],
          [s * 0.148, 0.51, 0.02],
          [s * 0.14, 0.47, -0.06],
          [s * 0.09, 0.45, -0.12],
        ],
        0.024,
        0.012,
        cu,
        18,
      );
      const p = posa(T, s * 0.112, 0.665, 0.1);
      a.objeto(
        (() => {
          const o = rbox(0.056, 0.026, 0.014, M.brass, 0, 0, 0, 0.004),
            g = group(o);
          g.position.set(p[0] + p[3] * 0.02, p[1] - 0.012, p[2] + p[5] * 0.02);
          g.rotation.y = Math.atan2(p[3], p[5]);
          return g;
        })(),
        pesoRopa,
      );
    }
    a.objeto(gear.mochila(pk, pk2), fijo(H.C), true);
  };
  const { g: body, e } = arma(
    esculpe({ who: 'jan', leg: '#33415a', x: null, cu: 'bufanda', ac: '#b5453c', zap: '#8a5a2e', vu: 1, matTop: co }, 0.0175, {
      mas,
      puno: cw,
    }),
  );
  body.scale.setScalar(1.3);
  const { L, R, A, B } = e.limbs,
    tl = group(
      cyl(0.024, 0.029, 0.13, M.yellow, 0, 0, 0.03, 14, 'z'),
      cyl(0.04, 0.027, 0.045, M.dark, 0, 0, 0.11, 14, 'z'),
      sphere(0.032, lamp, 0, 0, 0.124, 12),
    );
  tl.position.set(-0.012, -(0.36 - CODO), 0.012);
  tl.rotation.x = 0.75;
  tl.visible = false; // solo sale cuando hace falta de verdad
  e.h[H.Bf].add(tl);
  const { helmet, jet, cap } = gear.gorros({ hm, hat }),
    cab = group(cap, helmet, jet);
  cab.position.set(0, -CUE, 0.01);
  e.Hd.add(cab);
  body.traverse(o => {
    o.castShadow = true;
  });
  const g = group(body);
  g.parts = {
    L,
    R,
    A,
    B,
    lamp,
    body,
    cap,
    helmet,
    jet,
    tl,
    cabeza: cab,
    cuello: e.Hd,
    tronco: e.C,
    mats: { co, hat, hm, bu, pk, pk2 },
  };
  g.pasos = (ph, k) => anda(e, ph, k);
  return g;
}

/** Lleva la mano o el pie de una extremidad a un punto (en el sistema del cuerpo): dobla codo o rodilla lo justo. */
export function alcanza(u, [x, y, z], brazo) {
  const a = brazo ? CODO : ROD,
    b = brazo ? 0.185 : CY - ROD,
    p = u.position,
    dy = y - p.y,
    dz = z - p.z - (brazo ? 0 : 0.012),
    dx = Math.abs(x) - Math.abs(p.x),
    d = Math.min(a + b - 0.002, Math.max(0.09, Math.hypot(dx, dy, dz))),
    al = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)))),
    be = Math.PI - Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - d * d) / (2 * a * b)))),
    s = brazo ? 1 : -1;
  u.rotation.x = Math.atan2(-dz, -dy) + s * al;
  u.rotation.z = Math.sign(p.x) * Math.asin(Math.min(0.9, Math.max(-0.9, dx / d)));
  u.dobla = -s * be;
}
/** Retratos: la misma persona que anda por el pueblo, de cerca y con luz de estudio. */
export function portraits(renderer, env) {
  const out = {},
    S = new THREE.Scene();
  S.environment = env;
  S.environmentIntensity = 0.38;
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  cam.position.set(0.13, 1.17, 1.72);
  cam.lookAt(0.005, 1.095, 0);
  const a = new THREE.DirectionalLight('#ffe6c8', 1.9),
    b = new THREE.DirectionalLight('#7fa6ff', 2.2),
    c = new THREE.DirectionalLight('#ffffff', 0.5);
  a.position.set(-2.4, 2.8, 3);
  b.position.set(3, 2, -2.4);
  c.position.set(2, 0.6, 3);
  S.add(a, b, c);
  const sz = 320,
    foto = id => {
      const old = renderer.getSize(new THREE.Vector2()),
        pr = renderer.getPixelRatio(),
        tm = renderer.toneMapping,
        o = FOLKS[id];
      hueco.apuntar(); // sin el agujero que deja ver al protagonista
      renderer.setPixelRatio(1);
      renderer.setSize(sz, sz, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const { g, e } = arma(formas(id, fina(id)));
      e.P.antes = null;
      e.P.rotation.x = -0.62 + (o.w === 'celsa' ? 0.24 : 0);
      e.Hd.rotation.y = 0.1;
      e.Hd.rotation.z = -0.03;
      g.rotation.y = -0.16;
      S.add(g);
      S.background = new THREE.Color(QUIEN[o.w].bg);
      renderer.render(S, cam);
      const u = renderer.domElement.toDataURL('image/jpeg', 0.88);
      S.remove(g);
      renderer.setPixelRatio(pr);
      renderer.setSize(old.x, old.y, false);
      renderer.toneMapping = tm;
      return u;
    };
  // cada retrato se hace la primera vez que hace falta
  for (const id in FOLKS) {
    const who = FOLKS[id].w;
    if (QUIEN[who].g || who in out) continue;
    let u;
    Object.defineProperty(out, who, { enumerable: true, get: () => (u ||= foto(id)) });
  }
  return out;
}
/** Un gorro suelto, a la medida de la cabeza. */
export function gorroDe(tipo, ...col) {
  const g = new THREE.Group();
  for (const p of GORRO[tipo](0.045, ...col)) {
    const o = new THREE.Mesh(
      p.g
        .translate(0, -0.3, 0.04)
        .scale(K * 1.05, K * 1.04, K * 1.05)
        .translate(0, KY + 0.3 * K, -0.04 * K),
      mat(p.c, 0.8),
    );
    o.material.side = THREE.DoubleSide;
    g.add(o);
  }
  return g;
}
/** Foto de un objeto con fondo transparente, para el mostrador. */
export function bodegon(renderer, env, obj) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(26, 1, 0.01, 30),
    a = new THREE.DirectionalLight('#fff0dc', 1.7),
    b = new THREE.DirectionalLight('#9fbcff', 0.6),
    c = new THREE.Box3().setFromObject(obj),
    m = c.getCenter(new THREE.Vector3()),
    r = c.getSize(new THREE.Vector3()).length() / 2;
  hueco.apuntar();
  S.environment = env;
  S.environmentIntensity = 0.32;
  a.position.set(-2, 3, 4);
  b.position.set(3, 1, -2);
  S.add(obj, a, b);
  cam.position.set(m.x + r * 2.2, m.y + r * 1.5, m.z + r * 3.9);
  cam.lookAt(m);
  const old = renderer.getSize(new THREE.Vector2()),
    pr = renderer.getPixelRatio(),
    rt = new THREE.WebGLRenderTarget(192, 192, { samples: 4, colorSpace: THREE.SRGBColorSpace }),
    ca = renderer.getClearAlpha();
  void [old, pr];
  renderer.setClearAlpha(0);
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(S, cam);
  const px = new Uint8Array(192 * 192 * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, 192, 192, px);
  renderer.setRenderTarget(null);
  renderer.setClearAlpha(ca);
  rt.dispose();
  const cv = document.createElement('canvas');
  cv.width = cv.height = 192;
  const x = cv.getContext('2d'),
    im = x.createImageData(192, 192),
    g = v => 255 * Math.pow(v / 255, 1 / 2.2);
  // la imagen sale del revés y en luz lineal
  for (let j = 0; j < 192; j++)
    for (let i = 0; i < 192; i++) {
      const p = (j * 192 + i) * 4,
        q = ((191 - j) * 192 + i) * 4;
      for (let e = 0; e < 3; e++) im.data[p + e] = g(px[q + e]);
      im.data[p + 3] = px[q + 3];
    }
  x.putImageData(im, 0, 0);
  return cv.toDataURL();
}
export { REP, QUIEN, esculpe };
