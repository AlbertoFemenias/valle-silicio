// Fichas de las piezas: solo datos, nada de lógica. Marcas y modelos inventados; estándares, reales.
//   ofrece: huecos de la pieza { nombre: tipo } · encaja: tipo de hueco que necesita · tapa: qué deja inaccesible al montarse
// Medidas en milímetros, potencias en vatios, velocidades de memoria en MT/s, precios en euros (de ejemplo).

/** Agujeros de la bandeja, en ESQUEMA: letra = fila, número = columna. La fila M solo la usa micro-ATX y la C, solo ATX. */
export const AGUJEROS = {
  ATX: ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'],
  'micro-ATX': ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'M1', 'M2'],
  'mini-ITX': ['A1', 'A2', 'B1', 'B2'],
};
/** Agujeros de la bandeja que quedan DEBAJO de cada formato, tenga o no la placa agujero ahí. */
export const DEBAJO = {
  ATX: [...AGUJEROS.ATX, 'M1', 'M2'],
  'micro-ATX': AGUJEROS['micro-ATX'],
  'mini-ITX': AGUJEROS['mini-ITX'],
};
export const FORMATOS = {
  ATX: { alto: 305, ancho: 244 },
  'micro-ATX': { alto: 244, ancho: 244 },
  'mini-ITX': { alto: 170, ancho: 170 },
};
const DIMM = t => ({ A1: t, A2: t, B1: t, B2: t });

export const CATALOGO = {
  // ── placas ── canales: a qué canal va cada ranura · parejas: orden que recomienda el manual
  'placa-ribera': {
    clase: 'placa',
    nombre: 'Ribera M4',
    zocalo: 'AM4',
    formato: 'micro-ATX',
    ofrece: { CPU: 'AM4', ...DIMM('DIMM-DDR4'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 3200,
    manual: 12,
    precio: 75,
  },
  'placa-dehesa': {
    clase: 'placa',
    nombre: 'Dehesa A4',
    zocalo: 'AM4',
    formato: 'ATX',
    ofrece: { CPU: 'AM4', ...DIMM('DIMM-DDR4'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 3200,
    manual: 14,
    precio: 95,
  },
  'placa-cumbre': {
    clase: 'placa',
    nombre: 'Cumbre M5',
    zocalo: 'AM5',
    formato: 'micro-ATX',
    ofrece: { CPU: 'AM5', ...DIMM('DIMM-DDR5'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 5600,
    manual: 12,
    precio: 140,
  },
  // ── procesadores ── tdp: lo que pone la caja · sostenido: lo que puede gastar de verdad con carga larga
  'cpu-lince4': { clase: 'cpu', nombre: 'Lince 4', encaja: 'AM4', tdp: 65, sostenido: 88, precio: 90 },
  'cpu-lince5': { clase: 'cpu', nombre: 'Lince 5', encaja: 'AM5', tdp: 65, sostenido: 88, precio: 190 },
  // ── memorias ──
  'ddr4-8': { clase: 'memoria', nombre: 'Brasa 8 GB', gen: 'DDR4', encaja: 'DIMM-DDR4', gb: 8, mts: 3200, precio: 22 },
  'ddr4-16': { clase: 'memoria', nombre: 'Brasa 16 GB', gen: 'DDR4', encaja: 'DIMM-DDR4', gb: 16, mts: 3200, precio: 38 },
  'ddr5-16': { clase: 'memoria', nombre: 'Brasa 5 16 GB', gen: 'DDR5', encaja: 'DIMM-DDR5', gb: 16, mts: 5600, precio: 55 },
  'so-ddr5-16': {
    clase: 'memoria',
    nombre: 'Brasa Mini 16 GB',
    gen: 'DDR5',
    encaja: 'SODIMM-DDR5',
    gb: 16,
    mts: 5600,
    precio: 52,
  },
  // ── disipadores ── alto: con el ventilador puesto
  'disi-serie': { clase: 'disipador', nombre: 'Brisa (de serie)', zocalos: ['AM4', 'AM5'], alto: 54, precio: 15 },
  'disi-torre': { clase: 'disipador', nombre: 'Cierzo 155', zocalos: ['AM4', 'AM5'], alto: 155, precio: 40 },
  'disi-gigante': { clase: 'disipador', nombre: 'Galerna 168', zocalos: ['AM4', 'AM5'], alto: 168, precio: 75 },
  // ── chasis ── rosca: la de los separadores, según el manual de ESE chasis
  'caja-nido': {
    clase: 'chasis',
    nombre: 'Nido Mini',
    formatos: ['mini-ITX'],
    maxDisipador: 130,
    maxGrafica: 280,
    rosca: 'M3',
    precio: 80,
  },
  'caja-pinar': {
    clase: 'chasis',
    nombre: 'Pinar M',
    formatos: ['micro-ATX', 'mini-ITX'],
    maxDisipador: 160,
    maxGrafica: 320,
    rosca: '6-32',
    precio: 65,
  },
  'caja-robledal': {
    clase: 'chasis',
    nombre: 'Robledal',
    formatos: ['ATX', 'micro-ATX', 'mini-ITX'],
    maxDisipador: 170,
    maxGrafica: 380,
    rosca: '6-32',
    precio: 95,
  },
};
