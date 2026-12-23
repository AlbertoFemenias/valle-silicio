// Misiones, capítulos y vecinos. AHORA HAY DOS MISIONES DE EJEMPLO: enseñan el formato y mantienen vivas las pruebas. Sustitúyelas.
// Una etapa se supera cuando su «test» se cumple: vale cualquier montaje correcto, no solo el de «sol».
//   sol: acciones que la resuelven (las usan las pruebas y la última pista). Sin «sol» no hay misión.
import { fmt } from './util.js';
import { STORY } from './story.js';

/** Ficha de cada vecino. El id coincide con su muñeco (models.js), su retrato (bust.js) y su sitio (town.js). */
export const CAST = {
  amparo: { name: 'Amparo', role: 'lleva la tienda y enseña el oficio', color: '#e2574c' },
  walter: { name: 'Walter', role: 'manitas (dice él)', color: '#4f8f5b' },
  julia: { name: 'Julia', role: 'panadera', color: '#e59a2f' },
  farah: { name: 'Farah', role: 'enfermera', color: '#3aa6a0' },
  hertha: { name: 'Hertha', role: 'locutora de la radio', color: '#8d6bd1' },
  omar: { name: 'Omar', role: 'juega y hace directos', color: '#3f7fd8' },
  candela: { name: 'Candela', role: 'cine', color: '#a8475c' },
  kelvin: { name: 'Kelvin', role: 'barbero', color: '#5b7ea8' },
  celsa: { name: 'Celsa', role: 'cafetería', color: '#d96a7a' },
  becky: { name: 'Becky', role: 'gasolinera', color: '#d98a2f' },
  pascual: { name: 'Pascual', role: 'profesor', color: '#7a6bb0' },
};

/** noche: true pone el pueblo de noche en ese capítulo. rotulo: lo que sale en la tarjeta de arriba a la izquierda. */
export const CHAPTERS = [
  {
    id: 0,
    title: 'Capítulo de ejemplo',
    rotulo: 'Ejemplo',
    text: 'Dos misiones de muestra para ver cómo encajan historia, laboratorio, libreta y móvil.',
  },
];

const RAM = [
  ['r1', 'ddr5', -4.4, 0, { gb: 16, name: 'RAM 1' }],
  ['r2', 'ddr5', -3.4, 0, { gb: 16, name: 'RAM 2' }],
];
const lecturas = c =>
  c.arranca
    ? [
        ['Memoria', c.memoria.gb + ' GB'],
        ['Canales', c.memoria.canales > 1 ? 'Doble' : 'Simple'],
        ['Ancho de banda', fmt(c.memoria.ancho, 1) + ' GB/s'],
      ]
    : [['Equipo', c.encendido ? 'No arranca' : 'Apagado']];
const MANUAL = {
  t: 'Memory installation',
  html: '<p>The motherboard has four DIMM slots. From the CPU outwards: <b>A1, A2, B1, B2</b>.</p><p>With <b>two modules</b>, install them in <b>A2 and B2</b> to enable <b>dual-channel</b> mode.</p><p><b>CAUTION:</b> turn off the system and unplug the power cord before installing memory. Align the notch. Do not force the module.</p>',
};

export const LEVELS = [
  {
    id: '0.1',
    ch: 0,
    who: 'amparo',
    title: 'Cuatro ranuras, dos memorias',
    manual: MANUAL,
    parts: [['placa', 'placa', 1.2, 0], ...RAM],
    stages: [
      {
        goal: 'Monta las dos memorias en la placa y enciende el equipo.',
        hud: lecturas,
        predict: {
          q: 'Hay cuatro ranuras y dos memorias. ¿Da igual dónde las pongas?',
          options: ['Sí, cualquier ranura vale', 'No, depende de las ranuras'],
          good: 1,
        },
        test: c => c.arranca && c.memoria.modulos === 2,
        hints: ['Arrastra cada memoria hasta una ranura de la placa. Cuando estén las dos, pulsa «Encender».'],
        sol: [['pon', 'r1', 'placa.A1'], ['pon', 'r2', 'placa.A2'], ['on']],
        say: [['amparo', 'Enciende. Pero encender no es lo mismo que ir bien. Mira las lecturas.']],
      },
      {
        goal: 'Consigue que las lecturas digan «Doble canal».',
        hud: lecturas,
        test: c => c.arranca && c.memoria.canales === 2,
        tip: c =>
          c.arranca && c.memoria.canales === 1
            ? 'Las dos memorias comparten el mismo camino. El manual de la placa dice qué ranuras usar.'
            : '',
        hints: ['Apaga antes de tocar nada.', 'Abre el manual: busca «two modules».'],
        sol: [['off'], ['quita', 'r1'], ['quita', 'r2'], ['pon', 'r1', 'placa.A2'], ['pon', 'r2', 'placa.B2'], ['on']],
        say: [['amparo', 'El doble de ancho de banda con las mismas piezas. Eso no se ve desde fuera: se mide.']],
      },
    ],
    learn: {
      t: 'Doble canal',
      f: '2 canales = el doble de ancho de banda',
      html: '<p>Cada canal es un camino entre la memoria y el procesador. Con las dos memorias en el mismo canal, comparten camino. Con una en cada canal, usan los dos a la vez.</p>',
      ojo: 'El equipo enciende igual de las dos maneras. Si nadie lo comprueba, nadie se entera.',
    },
    real: 'Se mira en el manual de la placa y se comprueba con CPU-Z, en la pestaña «Memory».',
  },

  {
    id: '0.2',
    ch: 0,
    who: 'celsa',
    title: 'La que no entra',
    manual: MANUAL,
    parts: [
      ['placa', 'placa', 1.2, 0],
      ['r1', 'ddr4', -5.9, 0, { gb: 16, name: 'La del cajón' }],
      ['r2', 'ddr5', -4.5, 0, { gb: 16, name: 'Nueva 1' }],
      ['r3', 'ddr5', -3.1, 0, { gb: 16, name: 'Nueva 2' }],
    ],
    stages: [
      {
        goal: 'Deja el ordenador de la cafetería con 32 GB en doble canal.',
        hud: lecturas,
        test: c => c.arranca && c.memoria.gb === 32 && c.memoria.canales === 2,
        hints: [
          'Hay una memoria que no es del mismo tipo. Fíjate en dónde tiene la muesca.',
          'Si no entra, no se fuerza: prueba otra.',
        ],
        sol: [['pon', 'r2', 'placa.A2'], ['pon', 'r3', 'placa.B2'], ['on']],
        say: [
          ['celsa', '¡Ya va! ¿Y la del cajón?'],
          ['amparo', 'Es DDR4, y esta placa es DDR5. La muesca está en otro sitio justo para que no te equivoques.'],
        ],
      },
      {
        goal: 'Contesta a Celsa.',
        hud: lecturas,
        ask: {
          q: '¿Qué habría pasado si aprieto con fuerza la del cajón?',
          options: ['Habría entrado y funcionado más despacio', 'Se rompe la ranura o la memoria'],
          good: 1,
        },
        hints: ['La muesca está para que no entre.'],
        sol: [['a', 1]],
        say: [['celsa', 'Menos mal que no soy de apretar.']],
      },
    ],
    learn: {
      t: 'La muesca manda',
      f: 'DDR4 ≠ DDR5',
      html: '<p>Cada generación de memoria tiene la muesca en un sitio distinto. No es un capricho: trabajan con tensiones y señales diferentes.</p>',
      ojo: 'Si una pieza no entra, para y comprueba. Casi nunca es cuestión de fuerza.',
    },
    real: 'Antes de comprar memoria se mira en el manual de la placa qué tipo admite y su lista de compatibilidad (QVL).',
  },
];
for (const l of LEVELS) Object.assign(l, STORY[l.id]);
