// Cabezas: cara, pelo, barba, gafas y gorros. Todo en «unidades de cara» (la cabeza mide unos 0,66 de radio y mira hacia +z).
import * as THREE from 'three';
import { elip, cono, une, resta, corta, infla, espejo, smin, smax, malla, cinta, posa } from './escultor.js';

/** Cómo es cada quien. pelo: peinado · j: ancho de mandíbula · n: nariz · m: mofletes · ce: cejas (+ = enfadado) · bo: boca (1 sonríe, 0 seria, −1 torcida) */
export const P = {
  simon: {
    skin: '#d9a077',
    hair: '#2b2023',
    top: '#7a4fb5',
    bg: '#33224f',
    pelo: 'atras',
    bigote: 'fino',
    gorro: 'fez',
    ce: -0.2,
    n: 1.15,
    ojo: '#4a3320',
  },
  // gente de la calle: no tienen retrato
  jan: { g: 1, skin: '#dfac84', hair: '#5a3a26', top: '#e8912d', pelo: 'corto', ojo: '#4f6b3a' },
  v1: { g: 1, skin: '#e8b48c', hair: '#4a3020', top: '#7a8f5a', pelo: 'corto', gafas: '#2a2a30', j: 1.08, ojo: '#4a3320' },
  v2: { g: 1, skin: '#8f5d3c', hair: '#2a1c18', top: '#a85a7a', pelo: 'rizos', ojo: '#2e1d14' },
  v3: { g: 1, skin: '#f0c3a0', hair: '#c79a4a', top: '#5a7aa8', pelo: 'melena', ojo: '#3f6f93', j: 0.94 },
  v4: { g: 1, skin: '#e2ab84', hair: '#e0d8c8', top: '#c9a04a', pelo: 'corto', gorro: 'boina', barba: 1, n: 1.2, ojo: '#5b6f78' },
  v5: { g: 1, skin: '#e6b796', hair: '#8a3b22', top: '#4a8f8a', pelo: 'coleta', pecas: 1, ojo: '#4f7a4a' },
  v6: {
    g: 1,
    skin: '#a8744c',
    hair: '#1a1a1d',
    top: '#c26a4a',
    pelo: 'corto',
    gorro: 'lana',
    gc: ['#2f8f89', '#256f6a', '#ffffff'],
    ojo: '#33211a',
  },
  v7: {
    g: 1,
    skin: '#e8c4a0',
    hair: '#6b4a2e',
    top: '#33588f',
    pelo: 'corto',
    gorro: 'gorra',
    gc: ['#23304a', '#1b2438'],
    barba: 0.7,
    j: 1.1,
    ojo: '#3f5f7a',
  },
  v8: { g: 1, skin: '#f0cbb0', hair: '#9a9a96', top: '#8d6bd1', pelo: 'melena', gafas: '#2a2a30', m: 1.15, ojo: '#5a6a72' },
  w1: {
    g: 1,
    skin: '#e8b48c',
    hair: '#3a2418',
    top: '#f4efe4',
    pelo: 'corto',
    gorro: 'lana',
    gc: ['#c7362c', '#9c2a22', '#ffffff'],
    j: 1.06,
    ojo: '#4a3320',
  },
  w2: {
    g: 1,
    skin: '#9a653f',
    hair: '#1d1714',
    top: '#2f8f89',
    pelo: 'corto',
    gorro: 'gorra',
    gc: ['#c7362c', '#a02a22'],
    ojo: '#2e1d14',
  },
  w3: { g: 1, skin: '#f0c3a0', hair: '#b0481f', top: '#e58fa6', pelo: 'coleta', pecas: 1, ojo: '#4f7a4a' },
  w4: { g: 1, skin: '#e2ab84', hair: '#5a4030', top: '#5f7f62', pelo: 'corto', gorro: 'boina', barba: 1, j: 1.1, ojo: '#5a4a2a' },
  w5: {
    g: 1,
    skin: '#d9a47c',
    hair: '#8a8a86',
    top: '#c9702e',
    pelo: 'corto',
    gorro: 'gorra',
    gc: ['#33588f', '#26446f'],
    barba: 0.6,
    gafas: '#2a2a30',
    m: 1.15,
    ojo: '#5b6f78',
  },
  candela: { skin: '#f0c3a0', hair: '#b0481f', top: '#c94f7c', bg: '#4a1f33', pelo: 'rizosL', pecas: 1, ojo: '#4f7a4a', j: 0.95 },
  kelvin: { skin: '#8f5d3c', hair: '#2a1e18', top: '#eef0f2', bg: '#1f3558', pelo: 'calvo', barba: 1, j: 1.06, ojo: '#2e1d14' },
  becky: {
    skin: '#e8b48c',
    hair: '#c79a4a',
    top: '#c9702e',
    bg: '#4a2a14',
    pelo: 'trenza',
    gorro: 'gorra',
    gc: ['#c7362c', '#a02a22'],
    ojo: '#3f6f93',
  },
  celsa: {
    skin: '#c98f63',
    hair: '#4a4340',
    top: '#a05a3c',
    bg: '#47201c',
    pelo: 'entradas',
    barba: 0.8,
    ce: 0.75,
    bo: -0.7,
    n: 1.2,
    j: 1.12,
    pa: 0.16,
    ojo: '#33251c',
  },
  pascual: {
    skin: '#e6b796',
    hair: '#b9b4ac',
    top: '#7a6bb0',
    bg: '#2e2748',
    pelo: 'melena',
    gafas: '#2f4a7a',
    ce: -0.15,
    ojo: '#5b6f78',
  },
  nerea: {
    skin: '#e8b48c',
    hair: '#3a2418',
    top: '#c7362c',
    bg: '#22344f',
    pelo: 'largo',
    gorro: 'lana',
    gc: ['#e9e4d8', '#c7362c', '#c7362c'],
    ojo: '#5a3a1f',
    j: 0.94,
  },
  bruno: { skin: '#e2ab84', hair: '#2f2620', top: '#33415a', bg: '#4a2a14', pelo: 'tupe', ojo: '#4a3320', j: 1.05, bo: 1.3 },
  newton: {
    skin: '#d9a07a',
    hair: '#dcdcdc',
    top: '#6a6f86',
    bg: '#262a3a',
    pelo: 'corto',
    barba: 1.15,
    gorro: 'jefe',
    n: 1.2,
    ojo: '#5b6f78',
  },
  amparo: {
    skin: '#e8b996',
    hair: '#d8d8de',
    top: '#e2574c',
    bg: '#5b2a33',
    pelo: 'mono',
    gafas: '#c0392f',
    ce: 0.28,
    bo: 0.55,
    m: 1.1,
    ojo: '#4f6b7a',
  },
  walter: {
    skin: '#e2ab84',
    hair: '#6b4a2e',
    top: '#4f8f5b',
    bg: '#25412f',
    pelo: 'corto',
    bigote: 'gordo',
    gorro: 'obra',
    gc: ['#efb62c'],
    ce: -0.25,
    n: 1.2,
    m: 1.1,
    ojo: '#4f6b3a',
  },
  julia: {
    skin: '#f0c3a0',
    hair: '#8a3f22',
    top: '#f0e8d8',
    bg: '#5a3d18',
    pelo: 'dosmonos',
    gorro: 'toque',
    m: 1.2,
    pecas: 1,
    ojo: '#4f7a4a',
  },
  farah: { skin: '#b07a50', hair: '#1f1b1f', top: '#3aa6a0', bg: '#17413f', pelo: 'monobajo', ojo: '#33211a', j: 0.93, pa: 0.12 },
  hertha: {
    skin: '#f0cbb0',
    hair: '#d9cbb0',
    top: '#8d6bd1',
    bg: '#3a2c5c',
    pelo: 'flequillo',
    cascos: 'rojos',
    ojo: '#3f6f93',
    j: 0.95,
  },
  omar: {
    skin: '#9a653f',
    hair: '#17161a',
    top: '#3f7fd8',
    bg: '#1c325a',
    pelo: 'afro',
    cascos: 'micro',
    ce: -0.2,
    bo: 1.2,
    ojo: '#2e1d14',
  },
};
const L = new THREE.Color(),
  L2 = new THREE.Color();
export const rgb = c => (L.set(c), [L.r, L.g, L.b]);
const mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const tono = (c, l, s = 0) => '#' + L2.set(c).offsetHSL(0, s, l).getHexString();
const gau = (x, y, z, r) => Math.exp(-(x * x + y * y + z * z) / (r * r));
const suave = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const EY = 0.225,
  EZ = 0.415,
  EX = 0.232,
  ER = 0.158;

/** Devuelve las piezas de una cabeza: [{ g: geometría, c: color (o función), b: 'H' cabeza | 'P' párpado }]. h: tamaño de celda. */
export function cabeza(who, h = 0.075, { gorro = true } = {}) {
  const d = P[who],
    { j = 1, n = 1, m = 1, ce = 0, bo = 1, pa = 0 } = d,
    out = [],
    pon = (g, c, b = 'H') => out.push({ g, c, b });
  const craneo = elip(0, 0.3, -0.05, 0.6, 0.57, 0.6),
    quijada = elip(0, -0.05, 0.08, 0.47 * j, 0.44, 0.47),
    menton = elip(0, -0.33, 0.33, 0.16 * j, 0.13, 0.13),
    mof = espejo(elip(0.29, -0.03, 0.32, 0.2 * m, 0.18 * m, 0.2)),
    nariz = une(
      0.06,
      cono([0, 0.2, 0.5], [0, 0.085, 0.62], 0.05, 0.078 * n),
      espejo(elip(0.062 * n, 0.062, 0.585, 0.05 * n, 0.042 * n, 0.055)),
    ),
    oreja = resta(
      0.03,
      espejo(elip(0.625, 0.14, -0.03, 0.07, 0.165, 0.115)),
      espejo(elip(0.705, 0.155, 0.015, 0.05, 0.1, 0.065)),
    ),
    cuello = cono([0, -0.2, -0.06], [0, -0.74, -0.04], 0.215, 0.215),
    cuenca = espejo(elip(EX, EY, 0.62, 0.15, 0.14, 0.09)),
    base = une(0.22, craneo, quijada, mof),
    piel = (() => {
      const cara = une(0.09, resta(0.07, une(0.12, base, menton), cuenca), nariz);
      const conOreja = une(0.05, cara, oreja);
      return une(0.1, conOreja, cuello);
    })();
  const S = rgb(d.skin),
    rubor = rgb('#d9483e'),
    pelo = rgb(d.hair),
    osc = mez(S, [0.02, 0, 0], 0.2),
    sombra = d.barba && d.barba < 1 ? 0.0 : 0;
  let tapa = null; // lo que esconde el pelo o el gorro no se esculpe
  // ── ojos: globo, iris, pupila, brillo y un párpado que se cierra
  const casq = (r, a, seg, giro) => {
    const g = new THREE.SphereGeometry(r, seg, a > 1 ? 5 : a > 0.5 ? 2 : 1, 0, Math.PI * 2, 0, a);
    g.rotateX(Math.PI / 2);
    g.rotateY(giro);
    return g;
  };
  const fino = h < 0.05;
  for (const s of [-1, 1]) {
    const lleva = g => g.translate(s * EX, EY, EZ),
      gi = -s * 0.05;
    pon(lleva(casq(ER, 1.45, fino ? 26 : 16, 0)), '#fbf8f2');
    pon(lleva(casq(ER * 1.012, 0.56, fino ? 26 : 16, gi)), tono(d.ojo, -0.06));
    pon(lleva(casq(ER * 1.019, 0.48, fino ? 26 : 16, gi)), tono(d.ojo, 0.07));
    pon(lleva(casq(ER * 1.028, 0.3, fino ? 22 : 14, gi)), '#100d10');
    {
      const g = new THREE.SphereGeometry(0.026, 8, 6);
      g.translate(0.035, 0.05, Math.sqrt(ER * ER - 0.0037) + 0.004);
      pon(lleva(g), '#ffffff');
    }
    // párpado: media esfera cuyo borde hace de línea de pestañas
    const l = new THREE.SphereGeometry(ER * 1.075, fino ? 18 : 10, fino ? 9 : 5, 0, Math.PI, 0, Math.PI / 2);
    pon(lleva(l), tono(d.skin, -0.035, 0.02), 'P');
    const t = new THREE.TorusGeometry(ER * 1.078, 0.013, fino ? 6 : 4, fino ? 22 : 12, Math.PI);
    t.rotateX(Math.PI / 2);
    pon(lleva(t), tono(d.hair, -0.12), 'P');
  }
  // ── cejas y boca, dibujadas sobre la propia cara
  const cejaC = d.hair === '#d9cbb0' ? '#b09a72' : tono(d.hair, d.barba && d.g ? 0 : -0.03);
  for (const s of [-1, 1])
    pon(
      cinta(
        piel,
        [
          [s * 0.115, 0.44 - ce * 0.075, 0.6],
          [s * 0.235, 0.485 - ce * 0.01, 0.58],
          [s * 0.375, 0.435 + ce * 0.05, 0.5],
        ],
        t => 0.062 * (0.55 + 0.9 * Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.18))) * (t > 0.8 ? 1 - (t - 0.8) * 3 : 1),
        0.03,
        { n: fino ? 18 : 9 },
      ),
      cejaC,
    );
  if (!(d.barba > 1.1))
    pon(
      cinta(
        piel,
        [
          [-0.185, -0.135 + 0.028 * bo, 0.55],
          [-0.095, -0.15 - 0.022 * bo, 0.6],
          [0.01, -0.158 - 0.036 * bo, 0.62],
          [0.1, -0.15 - 0.018 * bo, 0.6],
          [0.19, -0.13 + 0.04 * bo, 0.55],
        ],
        t => 0.012 + 0.036 * Math.sin(Math.PI * t),
        t => 0.004 + 0.012 * Math.sin(Math.PI * t),
        { n: fino ? 26 : 14 },
      ),
      '#' +
        L2.set(d.skin)
          .lerp(L.set('#7a1f1c'), d.barba ? 0.4 : 0.5)
          .getHexString(),
    );

  // ── pelo
  const alto = { lana: 0.36, gorra: 0.36, boina: 0.4, obra: 0.4, toque: 0.5, jefe: 0.42, fez: 0.42 }[gorro && d.gorro] ?? 9,
    mecha = (x, y, z) => {
      const a = Math.atan2(x, z + 0.25),
        r = Math.hypot(x, z + 0.25);
      return 0.013 * Math.min(1, r * 3) * (Math.sin(a * 17 + y * 1.6) + 0.5 * Math.sin(a * 31 - y * 2.1));
    },
    onda = (x, y, z, f = 9, k = 0.05) =>
      k * (Math.sin(x * f + 1.3) * Math.sin(y * f * 1.07) + Math.sin(y * f + z * 2.1) * Math.sin(z * f * 0.96 + 0.7)),
    casco = g => elip(0, 0.31, -0.06, 0.6 + g, 0.57 + g, 0.61 + g),
    cara = (y = 0.52, ax = 0.5) => elip(0, y - 0.55, 0.62, ax, 0.55, 0.5),
    sinOreja = espejo(elip(0.66, 0.08, 0.02, 0.16, 0.22, 0.17)),
    nuca = y0 => (x, y) => y0 - y;
  const rizo = (f, k) =>
    d.pelo === 'afro' || d.pelo === 'rizos' || d.pelo === 'rizosL'
      ? (x, y, z) => f(x, y, z) - onda(x, y, z, k ? 13 : 11, 0.045)
      : (x, y, z) => f(x, y, z) - mecha(x, y, z);
  const T = {
    calvo: null,
    corto: () =>
      une(
        0.05,
        resta(0.05, resta(0.05, corta(0.06, casco(0.055), nuca(-0.2)), cara(0.56, 0.5)), sinOreja),
        cono([0.22, 0.74, 0.28], [-0.12, 0.66, 0.52], 0.09, 0.065),
        cono([0.05, 0.75, 0.3], [-0.34, 0.58, 0.43], 0.09, 0.05),
        cono([0.3, 0.7, 0.25], [0.4, 0.55, 0.39], 0.085, 0.04),
      ),
    entradas: () =>
      resta(
        0.05,
        resta(0.05, resta(0.05, corta(0.06, casco(0.045), nuca(-0.2)), cara(0.62, 0.5)), sinOreja),
        espejo(elip(0.33, 0.68, 0.5, 0.2, 0.25, 0.34)),
      ),
    atras: () => resta(0.05, resta(0.05, corta(0.06, casco(0.06), nuca(-0.25)), cara(0.6, 0.5)), sinOreja),
    tupe: () =>
      une(
        0.06,
        resta(0.04, resta(0.05, corta(0.06, casco(0.045), nuca(-0.18)), cara(0.58, 0.5)), sinOreja),
        cono([0.26, 0.8, 0.28], [-0.2, 0.88, 0.46], 0.13, 0.13),
        cono([-0.2, 0.86, 0.4], [-0.4, 0.68, 0.4], 0.12, 0.05),
        cono([0.05, 0.86, 0.1], [-0.3, 0.86, 0.12], 0.14, 0.1),
      ),
    rizos: () => resta(0.05, une(0.1, casco(0.14), elip(0, 0.05, -0.34, 0.5, 0.4, 0.34)), cara(0.53, 0.47)),
    rizosL: () =>
      resta(
        0.05,
        une(0.14, casco(0.17), espejo(elip(0.56, -0.1, -0.12, 0.24, 0.42, 0.3)), elip(0, -0.12, -0.36, 0.56, 0.5, 0.34)),
        cara(0.54, 0.45),
      ),
    afro: () => resta(0.05, corta(0.1, elip(0, 0.46, -0.1, 0.83, 0.72, 0.76), nuca(-0.12)), cara(0.55, 0.48)),
    melena: () =>
      une(
        0.05,
        resta(
          0.05,
          une(0.12, casco(0.065), corta(0.08, elip(0, -0.02, -0.1, 0.71, 0.62, 0.62), nuca(-0.42))),
          une(0.08, cara(0.55, 0.47), elip(0, -0.3, 0.5, 0.42, 0.6, 0.5)),
        ),
        cono([0.18, 0.8, 0.3], [-0.36, 0.6, 0.46], 0.1, 0.06),
        cono([0.22, 0.8, 0.28], [0.43, 0.5, 0.38], 0.09, 0.05),
      ),
    largo: () =>
      resta(
        0.05,
        une(0.12, casco(0.06), corta(0.1, elip(0, -0.25, -0.16, 0.66, 0.86, 0.52), nuca(-0.86))),
        une(0.08, cara(0.5, 0.45), elip(0, -0.5, 0.42, 0.4, 0.85, 0.5)),
      ),
    flequillo: () =>
      une(
        0.04,
        resta(
          0.05,
          une(0.12, casco(0.065), corta(0.1, elip(0, -0.1, -0.12, 0.68, 0.72, 0.56), nuca(-0.62))),
          une(0.08, cara(0.52, 0.46), elip(0, -0.4, 0.45, 0.41, 0.7, 0.5)),
        ),
        ...[-0.3, -0.1, 0.1, 0.3].map(x => cono([x * 0.8, 0.82, 0.28], [x * 1.12, 0.5, 0.54 - Math.abs(x) * 0.28], 0.11, 0.07)),
      ),
    coleta: () =>
      une(
        0.05,
        resta(0.05, resta(0.04, corta(0.08, casco(0.055), nuca(-0.18)), cara(0.57, 0.5)), sinOreja),
        cono([0, 0.5, -0.66], [0, 0.42, -0.86], 0.09, 0.15),
        cono([0, 0.42, -0.86], [0, -0.32, -0.9], 0.17, 0.05),
        cono([0.1, 0.82, 0.3], [-0.38, 0.56, 0.42], 0.09, 0.05),
      ),
    trenza: () =>
      une(
        0.03,
        resta(0.04, corta(0.08, casco(0.055), nuca(-0.3)), cara(0.55, 0.47)),
        ...[0, 1, 2, 3, 4].map(i =>
          elip(0.5 - i * 0.02, -0.2 - i * 0.155, -0.12 + i * 0.075, 0.13 - i * 0.012, 0.115, 0.125 - i * 0.01),
        ),
      ),
    mono: () =>
      une(
        0.04,
        resta(0.04, resta(0.05, corta(0.08, casco(0.06), nuca(-0.18)), cara(0.6, 0.5)), sinOreja),
        elip(0, 0.98, -0.24, 0.25, 0.22, 0.25),
      ),
    monobajo: () =>
      une(
        0.04,
        resta(0.04, resta(0.05, corta(0.08, casco(0.055), nuca(-0.24)), cara(0.59, 0.5)), sinOreja),
        elip(0, 0.02, -0.7, 0.24, 0.24, 0.2),
      ),
    dosmonos: () =>
      une(
        0.04,
        resta(0.05, corta(0.08, casco(0.055), nuca(-0.24)), cara(0.55, 0.47)),
        espejo(elip(0.62, -0.1, -0.16, 0.19, 0.2, 0.19)),
      ),
  }[d.pelo];
  const caja = {
    largo: [-0.85, -1.0, -0.95, 0.85, 1.05, 0.75],
    flequillo: [-0.85, -0.75, -0.95, 0.85, 1.05, 0.8],
    coleta: [-0.8, -0.45, -1.15, 0.8, 1.05, 0.75],
    trenza: [-0.8, -1.0, -0.85, 0.8, 1.05, 0.75],
    mono: [-0.8, -0.35, -0.85, 0.8, 1.3, 0.7],
    monobajo: [-0.8, -0.4, -1.0, 0.8, 1.05, 0.7],
    dosmonos: [-0.95, -0.4, -0.85, 0.95, 1.05, 0.7],
    afro: [-1.05, -0.3, -1.05, 1.05, 1.35, 0.85],
    rizosL: [-1.0, -0.8, -0.95, 1.0, 1.2, 0.8],
    rizos: [-0.95, -0.5, -0.95, 0.95, 1.2, 0.8],
  }[d.pelo] || [-0.8, -0.5, -0.85, 0.8, 1.2, 0.8];
  if (T) {
    const f0 = rizo(T());
    tapa = f0;
    const f = alto < 9 ? corta(0.04, f0, (x, y) => y - alto) : f0,
      c1 = mez(pelo, [0, 0, 0], 0.32),
      c2 = mez(pelo, [1, 0.94, 0.85], 0.1),
      riz = /rizo|afro/.test(d.pelo);
    pon(
      malla(f, caja, h * 1.12, (x, y, z) => piel(x, y, z) < -0.08),
      (x, y, z) => {
        const v = riz ? onda(x, y, z, 11, 0.045) / 0.06 : mecha(x, y, z) / 0.016,
          t = Math.max(-1, Math.min(1, v));
        return t < 0 ? mez(pelo, c1, -t) : mez(pelo, c2, t);
      },
    );
  }
  if (d.pelo === 'mono' || d.pelo === 'coleta') {
    const g = new THREE.TorusGeometry(0.13, 0.035, 8, 18);
    if (d.pelo === 'mono') g.rotateX(Math.PI / 2 - 0.2).translate(0, 0.85, -0.2);
    else g.translate(0, 0.48, -0.72);
    pon(g, '#c7362c');
  }
  pon(
    malla(
      piel,
      [-0.78, -0.86, -0.75, 0.78, 0.95, 0.85],
      h,
      (x, y, z) => y < -0.72 || y > alto + 0.12 || (tapa && tapa(x, y, z) < -0.03),
    ),
    (x, y, z) => {
      const ax = Math.abs(x);
      let t =
        0.3 * gau(ax - 0.36, y + 0.02, z - 0.42, 0.17) +
        0.22 * gau(x, y - 0.07, z - 0.68, 0.1) +
        0.2 * gau(ax - 0.66, y - 0.14, z, 0.14);
      let c = mez(S, rubor, t);
      if (d.pecas) {
        const p = Math.sin(x * 61 + y * 23) * Math.sin(y * 71 - x * 17);
        if (p > 0.55 && y < 0.14 && y > -0.02 && ax < 0.42 && z > 0.3) c = mez(c, rgb('#a5552e'), 0.45);
      }
      // sombra suave bajo la barbilla y en las cuencas
      c = mez(c, osc, 0.55 * suave(-0.38, -0.62, y) * suave(0.45, 0.1, z));
      return sombra ? mez(c, pelo, sombra) : c;
    },
  );
  // ── barba y bigote
  if (d.barba) {
    const g = 0.03 + 0.05 * d.barba,
      zona = une(
        0.1,
        elip(0, -0.4, 0.3, 0.5 * j + 0.06, 0.32 + 0.03 * d.barba, 0.55),
        espejo(elip(0.5 * j, -0.02, 0.1, 0.12, 0.3, 0.16)),
      ),
      hueco = elip(0, -0.15, 0.66, 0.17, 0.05, 0.2);
    let f = corta(0.06, infla(une(0.12, base, menton), g), zona);
    f = une(0.03, resta(0.04, f, hueco), espejo(cono([0.02, -0.055, 0.63], [0.2, -0.12, 0.53], 0.045 + 0.02 * d.barba, 0.035)));
    const b = (x, y, z) => f(x, y, z) - mecha(x, y * 3, z) * 0.8;
    pon(
      malla(b, [-0.7, -0.75, -0.25, 0.7, 0.35, 0.85], h * 0.9, (x, y, z) => piel(x, y, z) < -0.06),
      (x, y, z) => mez(pelo, [0, 0, 0], 0.18 + 0.12 * Math.sin(x * 40)),
    );
  }
  if (d.bigote === 'gordo')
    pon(
      malla(
        espejo(
          une(
            0.04,
            cono([0.03, -0.045, 0.66], [0.17, -0.09, 0.58], 0.075, 0.07),
            cono([0.17, -0.09, 0.58], [0.3, -0.05, 0.47], 0.065, 0.02),
          ),
        ),
        [-0.4, -0.25, 0.35, 0.4, 0.12, 0.85],
        h * 0.6,
      ),
      (x, y) => mez(pelo, [0, 0, 0], 0.15 + 0.15 * Math.sin(x * 60 + y * 20)),
    );
  if (d.bigote === 'fino')
    for (const s of [-1, 1])
      pon(
        cinta(
          piel,
          [
            [s * 0.02, -0.045, 0.62],
            [s * 0.16, -0.085, 0.58],
            [s * 0.27, -0.03, 0.5],
            [s * 0.3, 0.03, 0.47],
          ],
          t => 0.07 * (1 - t * 0.75),
          t => 0.035 * (1 - t * 0.5),
          { n: 14 },
        ),
        d.hair,
      );
  // ── gafas: montura redonda, puente y patillas hasta la oreja
  if (d.gafas) {
    for (const s of [-1, 1]) {
      const g = new THREE.TorusGeometry(0.195, 0.02, 8, fino ? 40 : 24);
      g.scale(1, 0.95, 1).rotateY(s * 0.16);
      pon(g.translate(s * 0.235, 0.215, 0.655), d.gafas);
      pon(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(s * 0.42, 0.25, 0.625),
            new THREE.Vector3(s * 0.58, 0.245, 0.4),
            new THREE.Vector3(s * 0.655, 0.23, 0.05),
          ]),
          8,
          0.015,
          6,
        ),
        d.gafas,
      );
    }
    pon(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.055, 0.25, 0.685),
          new THREE.Vector3(0, 0.27, 0.7),
          new THREE.Vector3(0.055, 0.25, 0.685),
        ]),
        6,
        0.017,
        6,
      ),
      d.gafas,
    );
  }
  if (gorro && d.gorro) out.push(...GORRO[d.gorro](h, ...(d.gc || [])));
  if (d.cascos) out.push(...cascos(d.cascos, h));
  if (who === 'amparo') {
    // el lápiz de siempre, detrás de la oreja
    const g = new THREE.CylinderGeometry(0.028, 0.028, 0.58, 6),
      p = new THREE.ConeGeometry(0.028, 0.08, 6).translate(0, 0.33, 0),
      e = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 6).translate(0, -0.31, 0);
    for (const [q, c] of [
      [g, '#efb62c'],
      [p, '#e8d3b0'],
      [e, '#e58fa6'],
    ])
      pon(q.rotateX(1.25).rotateY(-0.1).translate(0.7, 0.36, 0.1), c);
  }
  if (who === 'candela' || who === 'farah')
    for (const s of [-1, 1])
      pon(new THREE.SphereGeometry(who === 'farah' ? 0.03 : 0.05, 10, 8).translate(s * 0.68, -0.05, 0.0), '#d9a62c');
  if (who === 'farah')
    // cinta del pelo
    pon(
      malla(
        corta(0.02, casco(0.085), (x, y, z) => Math.abs(z - 0.02 - (y - 0.3) * 0.18) - 0.07),
        [-0.8, 0.2, -0.3, 0.8, 1.05, 0.4],
        h * 0.8,
        (x, y, z) => casco(0.02)(x, y, z) < 0,
      ),
      '#3aa6a0',
    );
  if (who === 'kelvin') {
    const g = new THREE.TorusGeometry(0.045, 0.012, 6, 14).translate(-0.68, -0.04, 0.0);
    pon(g, '#d9a62c');
  }
  return out;
}

// ── gorros
const vuelta = (perfil, seg = 26) =>
  new THREE.LatheGeometry(
    perfil.map(p => new THREE.Vector2(...p)),
    seg,
  );
export const GORRO = {
  vaquero(h, a = '#9a6a3c') {
    const copa = resta(
        0.08,
        corta(0.03, une(0.1, elip(0, 0.62, -0.05, 0.66, 0.5, 0.7), elip(0, 0.84, -0.05, 0.42, 0.34, 0.5)), (x, y) => 0.42 - y),
        une(0.08, elip(0, 1.24, -0.05, 0.13, 0.2, 0.5), espejo(elip(0.4, 1.0, 0.3, 0.14, 0.18, 0.24))),
      ),
      ala = corta(
        0.02,
        elip(0, 0.6, -0.03, 1.12, 1.4, 1.2),
        (x, y, z) => Math.abs(y - 0.43 - 0.2 * x * x * Math.abs(x) + 0.09 * z * z) - 0.028,
      );
    return [
      {
        g: malla(
          resta(0.02, une(0.05, copa, ala), elip(0, 0.2, -0.05, 0.64, 0.6, 0.66)),
          [-1.25, 0.2, -1.35, 1.25, 1.3, 1.3],
          h * 0.95,
        ),
        c: a,
        b: 'H',
      },
      {
        g: new THREE.TorusGeometry(0.665, 0.045, 8, 40)
          .rotateX(Math.PI / 2)
          .scale(1, 1, 1.06)
          .translate(0, 0.52, -0.05),
        c: '#5a3a22',
        b: 'H',
      },
      { g: new THREE.BoxGeometry(0.03, 0.09, 0.09).translate(0.69, 0.52, -0.05), c: '#d9a62c', b: 'H' },
    ];
  },
  chistera() {
    const t = g => g.rotateZ(-0.06).translate(0, 0, -0.05);
    return [
      {
        g: t(
          vuelta(
            [
              [0.66, 0.44],
              [0.64, 0.6],
              [0.6, 0.95],
              [0.62, 1.35],
              [0.66, 1.5],
              [0.64, 1.54],
              [0, 1.55],
            ],
            40,
          ),
        ),
        c: '#23252c',
        b: 'H',
      },
      {
        g: t(
          vuelta(
            [
              [0.6, 0.42],
              [0.85, 0.42],
              [0.98, 0.47],
              [1.0, 0.5],
              [0.97, 0.5],
              [0.85, 0.46],
              [0.6, 0.46],
            ],
            40,
          ),
        ),
        c: '#23252c',
        b: 'H',
      },
      { g: t(new THREE.CylinderGeometry(0.65, 0.675, 0.2, 40, 1, true).translate(0, 0.58, 0)), c: '#c7362c', b: 'H' },
    ];
  },
  orejeras(h, a = '#c7362c') {
    const pl = (x, y, z) => 0.03 * Math.sin(x * 26) * Math.sin(y * 24 + 1) * Math.sin(z * 25 + 2),
      f = espejo(elip(0.72, 0.13, -0.03, 0.12, 0.24, 0.23)),
      P = Array.from({ length: 13 }, (_, i) => {
        const q = (i / 12) * Math.PI;
        return new THREE.Vector3(Math.cos(q) * 0.76, 0.16 + Math.sin(q) * 0.79, -0.04);
      });
    return [
      { g: malla((x, y, z) => f(x, y, z) + pl(x, y, z), [-0.95, -0.2, -0.35, 0.95, 0.45, 0.3], h * 0.8), c: a, b: 'H' },
      { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.034, 8), c: '#2b2e36', b: 'H' },
    ];
  },
  navidad(h, a = '#c7362c') {
    const cu = une(
        0.12,
        cono([0, 0.5, -0.05], [0.12, 0.98, -0.1], 0.69, 0.46),
        cono([0.12, 0.95, -0.1], [0.5, 1.2, -0.12], 0.4, 0.19),
        cono([0.5, 1.2, -0.12], [0.82, 0.86, -0.06], 0.18, 0.09),
      ),
      pl = (x, y, z) => 0.022 * Math.sin(x * 21 + 2) * Math.sin(y * 23) * Math.sin(z * 22 + 1),
      vu = (x, y, z) => Math.hypot(Math.hypot(x, z + 0.05) - 0.69, (y - 0.46) * 0.8) - 0.1;
    return [
      {
        g: malla(
          corta(0.03, cu, (x, y) => 0.44 - y),
          [-0.75, 0.4, -0.85, 1.05, 1.55, 0.7],
          h,
          (x, y) => y < 0.47,
        ),
        c: a,
        b: 'H',
      },
      {
        g: malla(
          (x, y, z) => vu(x, y, z) + pl(x, y, z),
          [-0.9, 0.25, -0.95, 0.9, 0.68, 0.85],
          h * 0.9,
          (x, y, z) => Math.hypot(x, z + 0.05) < 0.62,
        ),
        c: '#fbf8f2',
        b: 'H',
      },
      {
        g: malla(
          (x, y, z) => elip(0.84, 0.74, -0.05, 0.15, 0.15, 0.15)(x, y, z) + pl(x, y, z),
          [0.62, 0.52, -0.28, 1.08, 0.96, 0.18],
          h * 0.7,
        ),
        c: '#fbf8f2',
        b: 'H',
      },
    ];
  },
  /** Gorro de lana: copa, vuelta acanalada y pompón. */
  lana(h, a = '#2f7f8c', b = a, c = '#ffffff') {
    const fino = h < 0.05,
      n = fino ? 96 : 52,
      v = new THREE.CylinderGeometry(1, 1, 1, n, 4, true),
      V = v.attributes.position,
      cp = vuelta(
        [
          [0.7, 0.42],
          [0.725, 0.62],
          [0.69, 0.86],
          [0.58, 1.07],
          [0.4, 1.22],
          [0.19, 1.29],
          [0, 1.3],
        ],
        fino ? 40 : 24,
      ),
      p = new THREE.SphereGeometry(0.2, fino ? 22 : 12, fino ? 16 : 8),
      Q = p.attributes.position;
    for (let i = 0; i < V.count; i++) {
      const t = Math.atan2(V.getX(i), V.getZ(i)),
        u = V.getY(i) + 0.5,
        r = 0.7 + 0.07 * Math.sin(Math.PI * (0.12 + u * 0.76)) + 0.016 * Math.cos(t * (n / 3));
      V.setXYZ(i, Math.sin(t) * r, 0.37 + u * 0.28, Math.cos(t) * r);
    }
    v.computeVertexNormals();
    for (let i = 0; i < Q.count; i++) {
      const k = 1 + 0.1 * Math.sin(Q.getX(i) * 55) * Math.cos(Q.getY(i) * 50 + Q.getZ(i) * 61);
      Q.setXYZ(i, Q.getX(i) * k, Q.getY(i) * k, Q.getZ(i) * k);
    }
    p.computeVertexNormals();
    return [
      [cp, a],
      [v, b],
      [p.translate(0, 1.42, 0), c],
    ].map(([g, c]) => ({ g: g.translate(0, 0, -0.045), c, b: 'H' }));
  },
  gorra(h, a = '#c7362c', b = '#a02a22') {
    const copa = corta(0.03, elip(0, 0.4, -0.05, 0.72, 0.6, 0.73), (x, y) => 0.36 - y),
      vis = corta(0.03, elip(0, 0.3, 0.5, 0.52, 0.17, 0.56), (x, y, z) => Math.abs(y - 0.42 + z * 0.06 + x * x * 0.12) - 0.022);
    return [
      {
        // los gajos se notan en unas costuras muy finas
        g: malla(
          (x, y, z) =>
            copa(x, y, z) +
            0.012 * Math.exp(-Math.pow(Math.sin(Math.atan2(x, z + 0.05) * 3) * 9, 2)) * Math.min(1, Math.hypot(x, z + 0.05) * 3),
          [-0.8, 0.3, -0.85, 0.8, 1.05, 0.75],
          h * 0.85,
          (x, y) => y < 0.34,
        ),
        c: a,
        b: 'H',
      },
      {
        g: malla(resta(0.02, vis, elip(0, 0.4, -0.05, 0.69, 0.6, 0.7)), [-0.6, 0.2, 0.3, 0.6, 0.55, 1.12], h * 0.55),
        c: b,
        b: 'H',
      },
      { g: new THREE.SphereGeometry(0.045, 8, 6).translate(0, 1.0, -0.05), c: b, b: 'H' },
    ];
  },
  boina(h) {
    const f = une(
      0.08,
      elip(0.1, 0.72, -0.06, 0.82, 0.2, 0.8),
      corta(0.03, elip(0, 0.45, -0.05, 0.69, 0.5, 0.7), (x, y) => Math.abs(y - 0.5) - 0.09),
    );
    return [
      { g: malla(f, [-0.85, 0.35, -1, 1.05, 1, 0.85], h, (x, y) => y < 0.36), c: '#4a5568', b: 'H' },
      { g: new THREE.CylinderGeometry(0.02, 0.03, 0.12, 6).translate(0.1, 0.96, -0.06), c: '#3b4557', b: 'H' },
    ];
  },
  obra(h, a = '#efb62c') {
    const copa = corta(0.03, elip(0, 0.42, -0.04, 0.76, 0.66, 0.8), (x, y) => 0.42 - y),
      ner = corta(0.03, elip(0, 0.44, -0.04, 0.3, 0.71, 0.86), (x, y, z) =>
        smax(Math.abs(Math.abs(x) - 0.1) - 0.035, 0.6 - y, 0.03),
      ),
      ala = corta(0.02, elip(0, 0.42, 0.06, 0.84, 0.3, 0.95), (x, y) => Math.abs(y - 0.43) - 0.045);
    return [
      {
        g: malla(
          une(0.04, copa, ner, ala),
          [-0.9, 0.34, -0.95, 0.9, 1.2, 1.05],
          h * 0.8,
          (x, y, z) => y < 0.45 && Math.hypot(x, z) < 0.68,
        ),
        c: a,
        b: 'H',
      },
      { g: new THREE.BoxGeometry(0.3, 0.14, 0.03).rotateX(-0.28).translate(0, 0.66, 0.715), c: '#ffffff', b: 'H' },
    ];
  },
  toque(h) {
    const pl = (x, y, z) => 0.035 * Math.sin(Math.atan2(x, z + 0.06) * 9) * Math.min(1, Math.hypot(x, z) * 2),
      copa = une(0.12, elip(0, 1.12, -0.08, 0.72, 0.34, 0.7), elip(0.16, 1.22, -0.1, 0.46, 0.3, 0.46));
    return [
      { g: malla((x, y, z) => copa(x, y, z) + pl(x, y, z), [-0.85, 0.7, -0.9, 0.85, 1.6, 0.75], h), c: '#fbf9f4', b: 'H' },
      {
        g: vuelta(
          [
            [0.6, 0.5],
            [0.655, 0.5],
            [0.66, 0.54],
            [0.63, 0.92],
            [0.6, 1],
          ],
          30,
        ).translate(0, 0, -0.06),
        c: '#efebe0',
        b: 'H',
      },
    ];
  },
  jefe(h) {
    const t = (g, y = 0) => g.translate(0, y, -0.05);
    return [
      {
        g: t(
          vuelta(
            [
              [0.7, 0.42],
              [0.71, 0.66],
              [0.82, 0.86],
              [0.8, 0.93],
              [0.6, 0.97],
              [0, 0.98],
            ],
            30,
          ),
        ),
        c: '#2f3d5e',
        b: 'H',
      },
      { g: t(new THREE.CylinderGeometry(0.722, 0.715, 0.13, 30, 1, true), 0.56), c: '#c7362c', b: 'H' },
      {
        g: malla(
          resta(
            0.02,
            corta(
              0.02,
              elip(0, 0.3, 0.42, 0.56, 0.2, 0.52),
              (x, y, z) => Math.abs(y - 0.5 + (z - 0.5) * 0.35 + x * x * 0.1) - 0.02,
            ),
            elip(0, 0.45, -0.05, 0.69, 0.6, 0.69),
          ),
          [-0.62, 0.15, 0.3, 0.62, 0.6, 1.0],
          h * 0.55,
        ),
        c: '#15181f',
        b: 'H',
      },
      { g: new THREE.SphereGeometry(0.075, 12, 8).scale(1, 1, 0.5).translate(0, 0.7, 0.71), c: '#d9a62c', b: 'H' },
    ];
  },
  fez() {
    const t = g => g.rotateX(-0.08).rotateZ(-0.1).translate(0.03, 0, -0.08);
    return [
      {
        g: t(
          vuelta(
            [
              [0.66, 0.44],
              [0.68, 0.46],
              [0.6, 1.0],
              [0.57, 1.04],
              [0, 1.05],
            ],
            30,
          ),
        ),
        c: '#7a4fb5',
        b: 'H',
      },
      { g: t(new THREE.CylinderGeometry(0.668, 0.688, 0.11, 30, 1, true).translate(0, 0.52, 0)), c: '#efb62c', b: 'H' },
      {
        g: t(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, 1.07, 0),
              new THREE.Vector3(-0.4, 1.08, 0.12),
              new THREE.Vector3(-0.68, 0.98, 0.2),
              new THREE.Vector3(-0.71, 0.72, 0.22),
            ]),
            14,
            0.022,
            6,
          ),
        ),
        c: '#efb62c',
        b: 'H',
      },
      { g: t(new THREE.ConeGeometry(0.06, 0.2, 10).translate(-0.71, 0.63, 0.22)), c: '#efb62c', b: 'H' },
    ];
  },
};
/** Cascos: 'rojos' de estudio (Hedy) o de directo con micro (Lino). */
function cascos(k, h) {
  const micro = k === 'micro',
    R = micro ? 0.9 : 0.72,
    fino = h < 0.05,
    out = [],
    tubo = (p, r, c, n = 24) =>
      out.push({
        g: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))),
          fino ? n * 2 : n,
          r,
          fino ? 10 : 7,
        ),
        c,
        b: 'H',
      }),
    aro = (r, a0, a1, y) =>
      Array.from({ length: 11 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / 10;
        return [Math.cos(a) * r, y + Math.sin(a) * (micro ? 1.13 : 0.86), -0.05];
      });
  const col = micro ? ['#2b2f38', '#3f7fd8', '#1b1e25', '#e9ecf1'] : ['#2a2c34', '#c74a40', '#2a2c34', '#e2574c'];
  tubo(aro(R - 0.02, 0, Math.PI, 0.13), 0.045, col[0]);
  tubo(aro(R - 0.05, Math.PI * 0.27, Math.PI * 0.73, 0.12), 0.07, col[1], 14);
  for (const s of [-1, 1]) {
    const x = micro ? 0.68 : 0.64,
      n = fino ? 26 : 16;
    out.push({
      g: new THREE.TorusGeometry(0.15, 0.075, fino ? 12 : 7, n)
        .rotateY(Math.PI / 2)
        .scale(1, 1.15, 1)
        .translate(s * x, 0.12, -0.03),
      c: col[2],
      b: 'H',
    });
    out.push({
      g: new THREE.SphereGeometry(0.21, n, fino ? 14 : 9).scale(0.42, 1.12, 1).translate(s * (x + 0.075), 0.12, -0.03),
      c: col[3],
      b: 'H',
    });
    out.push({
      g: new THREE.TorusGeometry(0.1, 0.016, 6, n).rotateY(Math.PI / 2).translate(s * (x + 0.158), 0.12, -0.03),
      c: micro ? '#35e0ff' : '#ffd9c9',
      b: 'H',
    });
  }
  if (micro) {
    tubo(
      [
        [-0.76, 0.02, 0.05],
        [-0.72, -0.16, 0.36],
        [-0.5, -0.27, 0.62],
        [-0.27, -0.25, 0.73],
      ],
      0.022,
      col[0],
      12,
    );
    out.push({ g: new THREE.SphereGeometry(0.06, 10, 8).scale(1.2, 1, 1).translate(-0.24, -0.245, 0.735), c: col[2], b: 'H' });
  }
  return out;
}
export { posa, smin };
