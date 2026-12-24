// Los planos de cine: dónde se pone la cámara cuando se mira algo. No hay que saber programar para retocarlos.
// c: de dónde a dónde va la cámara · t: a qué mira al empezar y al acabar · s: cuanto más alto, más despacio.
// solo: 1 quita de en medio a quien juega, para los planos cortos.
// Cada punto es [x, alto, z]: el alto se mide desde el suelo; con un 1 detrás, es altura absoluta.
const sitio = (W, id) => W.places[id].pos;
/** Para lo que no tiene plano propio: medio giro alrededor. */
const vuelta = (x, z, d, h, a = 0.6, alto = 1) => ({
  c: [
    [x + Math.sin(a) * d, h, z + Math.cos(a) * d],
    [x + Math.sin(a + 0.55) * d * 0.86, h * 0.9, z + Math.cos(a + 0.55) * d * 0.86],
  ],
  t: [[x, alto, z]],
  solo: 1,
});
export const TOMAS = {
  presa: () => ({
    c: [
      [-65, 2.2, -34],
      [-63, 5, -41],
    ],
    t: [
      [-60, 9, -67, 1],
      [-59.5, 14, -69, 1],
    ],
    s: 9,
  }),
  molinos: () => ({
    c: [
      [-108, 1.2, -26],
      [-111, 1.8, -28],
    ],
    t: [
      [-116, 6, -40],
      [-116, 12, -42],
    ],
    s: 9,
  }),
  fuente: () => ({
    c: [
      [6.5, 1.1, 27.5],
      [2.5, 1.7, 28.5],
    ],
    t: [
      [0, 1.2, 20],
      [0, 3, 20],
    ],
  }),
  faro: () => ({
    c: [
      [64, 2.6, 97, 1],
      [67, 5, 94, 1],
    ],
    t: [
      [82, 6, 112, 1],
      [82, 11, 112, 1],
    ],
    s: 9,
  }),
  granja: W => {
    const v = W.life.cows[0];
    return {
      c: [
        [v.x - 3.2, 0.9, v.z + 3.4],
        [v.x - 2.6, 1.3, v.z + 2.6],
      ],
      t: [[v.x + 0.4, 0.95, v.z]],
    };
  },
  gallinero: W => ({
    c: [
      [W.gallinero.G.x - 5, 0.8, W.gallinero.G.z + 3.2],
      [W.gallinero.G.x - 4.2, 1.3, W.gallinero.G.z + 1.2],
    ],
    t: [[W.gallinero.G.x, 0.5, W.gallinero.G.z]],
  }),
  camping: W => {
    const p = sitio(W, 'camping');
    return vuelta(p.x - 3, p.z - 4, 6.5, 1.5, 0.3, 0.7);
  },
  refugio: () => ({
    c: [
      [-15, 41.5, -86, 1],
      [-18, 42.5, -89, 1],
    ],
    t: [[-31, 41, -101, 1]],
    s: 9,
  }),
  cuadro: () => ({
    c: [
      [-7.9, 2.9, 13.1],
      [-8.6, 2.75, 12.3],
    ],
    t: [[-10, 2.42, 11]],
    solo: 1,
  }),
  farola: () => ({
    c: [
      [15.5, 1.6, 8.5],
      [17, 11, 11],
    ],
    t: [
      [12.9, 4.2, 3.6],
      [-30, 40, -99, 1],
    ],
    s: 5,
  }),
  caseta: () => ({
    c: [
      [-47.6, 1.3, 7.4],
      [-49, 1.6, 8],
    ],
    t: [[-51.5, 1.5, 12.6]],
  }),
  cartel: () => ({
    c: [
      [-5.2, 1.1, 4.6],
      [-1.5, 1.7, 4.2],
    ],
    t: [[0, 2.3, 11.8]],
    solo: 1,
  }),
  muneco: W => vuelta(sitio(W, 'muneco').x, sitio(W, 'muneco').z, 3.6, 1.3, 0.2, 0.9),
  gnomo: W => {
    // de frente: el enanito siempre mira a quien se le acerca
    const p = sitio(W, 'gnomo');
    return vuelta(p.x, p.z, 1.8, 0.7, Math.atan2(W.me.x - p.x, W.me.z - p.z) - 0.3, 0.42);
  },
  caja: W => vuelta(sitio(W, 'caja').x, sitio(W, 'caja').z, 2.4, 1.7, 0.5, 0.35),
  cabina: W => vuelta(sitio(W, 'cabina').x, sitio(W, 'cabina').z, 4.6, 1.7, 0.2, 1.3),
  manzano: W => vuelta(sitio(W, 'manzano').x, sitio(W, 'manzano').z, 6, 1.8, -1.35, 1.5),
  tren: () => ({
    c: [
      [12, 1.9, 54.6],
      [9, 1.7, 55],
    ],
    t: [
      [-10, 2, 57.5],
      [-30, 2, 59],
    ],
  }),
};
for (const [id, k] of [
  ['tren1', 1],
  ['tren2', 2],
])
  TOMAS[id] = W => {
    const s = W.stops[k],
      nx = (s.px - s.x) / 2.9,
      nz = (s.pz - s.z) / 2.9,
      e = k === 1 ? 1 : -1;
    return {
      // desde el otro lado de la vía, que en el andén tapan los árboles
      c: [
        [s.x - nx * 4.5 + nz * 5 * e, 2.3, s.z - nz * 4.5 - nx * 5 * e],
        [s.x - nx * 4 + nz * 2.5 * e, 2, s.z - nz * 4 - nx * 2.5 * e],
      ],
      t: [[s.px, 1.8, s.pz]],
    };
  };
