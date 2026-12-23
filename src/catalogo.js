// Fichas de las piezas: solo datos, nada de lógica. PIEZAS REALES, con los datos del fabricante, para que se puedan buscar en internet.
// Comprobados en fuente (docs/diseno.md, Fuentes): zócalo, formato, medidas, memoria, TDP, consumo máximo (PPT) y temperatura límite.
// De ejemplo, y el juego lo dice: precios y «r» (grados por vatio del disipador), que ningún fabricante publica.
//   ofrece: huecos de la pieza { nombre: tipo } · encaja: tipo de hueco que necesita · tapa: qué deja inaccesible al montarse
// impreso: lo que se lee en la pieza · memMax: velocidad máxima oficial del procesador que lleva
// Medidas en milímetros, potencias en vatios, velocidades de memoria en MT/s, precios en euros (de ejemplo).

/** Agujeros de cada formato, con las letras de la norma (posiciones en planos.js). */
export const AGUJEROS = {
  ATX: ['F', 'J', 'M', 'C', 'H', 'L', 'A', 'G', 'K'],
  'micro-ATX': ['F', 'J', 'M', 'C', 'H', 'L', 'B', 'R', 'S'],
  'mini-ITX': ['F', 'J', 'C', 'H'],
};
/** Agujeros de la bandeja que quedan DEBAJO de cada formato, tenga o no la placa agujero ahí. */
export const DEBAJO = {
  ATX: [...AGUJEROS.ATX, 'B', 'R', 'S'],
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
  'placa-b550m': {
    clase: 'placa',
    nombre: 'ASUS TUF GAMING B550M-PLUS',
    impreso: 'TUF GAMING B550M-PLUS',
    zocalo: 'AM4',
    formato: 'micro-ATX',
    ofrece: { CPU: 'AM4', ...DIMM('DIMM-DDR4'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 3200,
    precio: 105,
  },
  'placa-b550': {
    clase: 'placa',
    nombre: 'ASUS TUF GAMING B550-PLUS',
    impreso: 'TUF GAMING B550-PLUS',
    zocalo: 'AM4',
    formato: 'ATX',
    ofrece: { CPU: 'AM4', ...DIMM('DIMM-DDR4'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 3200,
    precio: 125,
  },
  // con pantallita de dos cifras (Q-Code), además de las luces
  'placa-x570': {
    clase: 'placa',
    nombre: 'ASUS ROG CROSSHAIR VIII HERO',
    impreso: 'ROG CROSSHAIR VIII HERO',
    zocalo: 'AM4',
    formato: 'ATX',
    ofrece: { CPU: 'AM4', ...DIMM('DIMM-DDR4'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 3200,
    cifras: { CPU: '00', DRAM: '55', bien: 'AA' },
    precio: 330,
  },
  'placa-b650m': {
    clase: 'placa',
    nombre: 'ASUS TUF GAMING B650M-PLUS',
    impreso: 'TUF GAMING B650M-PLUS',
    zocalo: 'AM5',
    formato: 'micro-ATX',
    ofrece: { CPU: 'AM5', ...DIMM('DIMM-DDR5'), ATX24: 'ATX24', EPS: 'EPS8' },
    canales: { A1: 'A', A2: 'A', B1: 'B', B2: 'B' },
    parejas: ['A2', 'B2'],
    memMax: 5200,
    precio: 150,
  },
  // ── procesadores ── tdp: lo que pone la caja · sostenido: lo que puede gastar de verdad con carga larga
  'cpu-5600g': {
    clase: 'cpu',
    nombre: 'AMD Ryzen 5 5600G',
    impreso: 'RYZEN 5 5600G',
    encaja: 'AM4',
    pines: 'cpu',
    limite: 95,
    tdp: 65,
    sostenido: 88,
    precio: 120,
  },
  // pines: dónde están. 'cpu' es PGA (en el procesador) y 'placa' es LGA (en el zócalo)
  'cpu-7600': {
    clase: 'cpu',
    nombre: 'AMD Ryzen 5 7600',
    impreso: 'RYZEN 5 7600',
    encaja: 'AM5',
    pines: 'placa',
    limite: 95,
    tdp: 65,
    sostenido: 88,
    precio: 185,
  },
  // ── memorias ──
  'ddr4-8': {
    clase: 'memoria',
    nombre: 'Kingston FURY Beast 8 GB',
    gen: 'DDR4',
    encaja: 'DIMM-DDR4',
    gb: 8,
    mts: 3200,
    precio: 22,
  },
  'ddr4-16': {
    clase: 'memoria',
    nombre: 'Kingston FURY Beast 16 GB',
    gen: 'DDR4',
    encaja: 'DIMM-DDR4',
    gb: 16,
    mts: 3200,
    precio: 38,
  },
  'ddr5-16': {
    clase: 'memoria',
    nombre: 'Crucial DDR5-5600 16 GB',
    gen: 'DDR5',
    encaja: 'DIMM-DDR5',
    gb: 16,
    mts: 5600,
    precio: 55,
  },
  'so-ddr5-16': {
    clase: 'memoria',
    nombre: 'Crucial DDR5-5600 SO-DIMM 16 GB',
    gen: 'DDR5',
    encaja: 'SODIMM-DDR5',
    gb: 16,
    mts: 5600,
    precio: 52,
  },
  // ── disipadores ── el Wraith Stealth viene en la caja de esos dos procesadores: por eso no cuesta nada · alto: con el ventilador puesto · r: grados que sube por cada vatio (°C/W), sin contar el contacto
  'disi-stealth': {
    clase: 'disipador',
    nombre: 'AMD Wraith Stealth',
    impreso: 'WRAITH STEALTH',
    zocalos: ['AM4', 'AM5'],
    alto: 54,
    r: 0.62,
    precio: 0,
  },
  'disi-purerock': {
    clase: 'disipador',
    nombre: 'be quiet! Pure Rock 2',
    impreso: 'PURE ROCK 2',
    zocalos: ['AM4', 'AM5'],
    alto: 155,
    r: 0.36,
    precio: 40,
  },
  'disi-darkrock': {
    clase: 'disipador',
    nombre: 'be quiet! Dark Rock Pro 5',
    impreso: 'DARK ROCK PRO 5',
    zocalos: ['AM4', 'AM5'],
    alto: 168,
    r: 0.3,
    precio: 80,
  },
  // ── chasis ── rosca: la de los separadores, según el manual de ESE chasis
  'caja-nr200': {
    clase: 'chasis',
    nombre: 'Cooler Master NR200',
    impreso: 'NR200',
    formatos: ['mini-ITX'],
    maxDisipador: 155,
    maxGrafica: 330,
    rosca: '6-32',
    precio: 80,
  },
  'caja-q300l': {
    clase: 'chasis',
    nombre: 'Cooler Master MasterBox Q300L',
    impreso: 'Q300L',
    formatos: ['micro-ATX', 'mini-ITX'],
    maxDisipador: 159,
    maxGrafica: 360,
    rosca: '6-32',
    precio: 55,
  },
  'caja-4000d': {
    clase: 'chasis',
    nombre: 'Corsair 4000D Airflow',
    impreso: '4000D AIRFLOW',
    formatos: ['ATX', 'micro-ATX', 'mini-ITX'],
    maxDisipador: 170,
    maxGrafica: 360,
    rosca: '6-32',
    precio: 95,
  },
};
