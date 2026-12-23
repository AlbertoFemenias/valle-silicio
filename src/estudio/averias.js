// Averías al azar para el taller libre y la práctica del examen. Devuelve una misión de una sola etapa. Sin dibujo: se prueba en Node.
import { FONDO, MEDIAS } from '../equipo.js';
import { sigueDisipador, lineaDisipador } from '../informe.js';
import { mostrador, estado } from '../capitulos/c1.js';
import { gemelo, MANUAL_CODIGO } from '../capitulos/c2.js';
import { de } from './plantillas.js';
import { ARTICULOS, ENCARGO } from '../tienda.js';

const memorias = [
  // [ranuras, asiento de la segunda, cómo se arregla]
  { que: 'asiento', ran: ['A2', 'B2'], r2: MEDIAS, sol: [['asienta', 'r2']], era: 'Una memoria estaba a medio poner.' },
  {
    que: 'canal',
    ran: ['A1', 'A2'],
    r2: FONDO,
    sol: [
      ['quita', 'r1'],
      ['pon', 'r1', 'placa.B2'],
      ['asienta', 'r1'],
    ],
    era: 'Las dos memorias compartían canal.',
  },
  {
    que: 'las dos',
    ran: ['B1', 'B2'],
    r2: MEDIAS,
    sol: [
      ['quita', 'r1'],
      ['pon', 'r1', 'placa.A2'],
      ['asienta', 'r1'],
      ['asienta', 'r2'],
    ],
    era: 'Compartían canal y, además, una estaba a medio poner.',
  },
];
const seguro = [['off'], ['enchufa', false], ['pulsera', true]];
const base = { intentos: true, ch: 0, at: 'amparo', who: 'amparo', taller: true, intro: [], hints: [], learn: null };

function deMemoria(r, visor) {
  const a = de(r, memorias);
  return {
    ...base,
    id: 'taller',
    title: 'Avería: memoria',
    why: 'Han dejado este equipo en el mostrador. «Va mal», dice la nota. Nada más.',
    herr: ['pulsera'],
    manual: visor ? MANUAL_CODIGO : undefined,
    vista: { tipo: 'mostrador' },
    nombres: { r1: 'una memoria', r2: 'la otra memoria' },
    era: a.era,
    monta: l => {
      l.eq = mostrador(a.r2, a.ran, visor ? 'placa-x570' : undefined);
      l.eq.enchufa(true);
    },
    stages: [
      {
        goal: 'Encuentra qué pasa, arréglalo y demuéstralo: que arranque con 51,2 GB/s.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca' && l.lecturas.memoria.canales === 2,
        hold: 1.2,
        hints: [
          'Enciéndelo antes de tocar nada. ¿Da imagen? ¿Cuánto mide?',
          'Mira las pestañas y en qué ranuras están las memorias.',
        ],
        sol: [...seguro, ...a.sol, ['enchufa', true], ['on']],
      },
    ],
  };
}
const FALLOS = {
  plastico: 'La base llevaba puesta la lámina de plástico.',
  cantidad: 'Tenía poca pasta.',
  cruz: 'Los tornillos no estaban apretados en cruz.',
  conector: 'El ventilador estaba en CHA_FAN.',
};
function deCalor(r) {
  const k = de(r, Object.keys(FALLOS));
  return {
    ...base,
    id: 'taller',
    title: 'Avería: calor',
    why: 'Este equipo se calienta más de la cuenta. Quien lo montó dice que «está todo bien».',
    herr: ['pulsera', 'pasta', 'alcohol'],
    vista: { tipo: 'disipador' },
    nombres: { disi: 'el disipador' },
    era: FALLOS[k],
    monta: l => {
      l.eq = gemelo();
      const lin = { plastico: true, cantidad: true, cruz: true, conector: true };
      lin[k] = false;
      sigueDisipador(l.eq, lineaDisipador(lin));
    },
    stages: [
      {
        goal: 'Averigua por qué se calienta, arréglalo y demuéstralo: 60 °C a tope y sin avisos.',
        hud: l => {
          const L = l.lecturas;
          if (L.estado !== 'arranca') return [['Equipo', L.estado === 'apagado' ? 'Apagado' : 'Desenchufado']];
          return [
            ['Procesador a tope', L.calor.temp + ' °C'],
            ['Rendimiento', L.calor.rend + ' %'],
            ...(L.aviso ? [['Aviso', L.aviso]] : []),
          ];
        },
        test: l => l.lecturas.estado === 'arranca' && l.lecturas.calor.temp <= 60 && !l.lecturas.aviso,
        hold: 1.2,
        hints: [
          'Mira primero lo que se ve sin desmontar: el aviso, el conector, si está recto.',
          'Si por fuera todo parece bien, hay que levantar el disipador: base, pasta y vuelta a apretar en cruz.',
        ],
        sol:
          k === 'conector'
            ? [...seguro, ['ventilador', 'CPU_FAN'], ['enchufa', true], ['on']]
            : [
                ...seguro,
                ['disipador', false],
                ...(k === 'plastico' ? [['plastico']] : []),
                ['limpia'],
                ['pasta', 'justa'],
                ['disipador', true],
                ['aprieta', 0],
                ['aprieta', 2],
                ['aprieta', 1],
                ['aprieta', 3],
                ['ventilador', 'CPU_FAN'],
                ['enchufa', true],
                ['on'],
              ],
      },
    ],
  };
}
/** Una pieza muerta: hay que pedir otra idéntica por la referencia de su etiqueta. */
function deEncargo(r) {
  const a = de(
      r,
      ARTICULOS.filter(x => x.ref && x.clase !== 'chasis'),
    ),
    que = { placa: 'la placa', cpu: 'el procesador', memoria: 'la memoria', disipador: 'el disipador' }[a.clase];
  return {
    ...base,
    id: 'taller',
    title: 'Avería: pieza muerta',
    fin: 'Pedida, y es la buena',
    why: `Ya está probado: ${que} no revive. Quien lo trae quiere «otra igual, igual».`,
    herr: [],
    vista: { tipo: 'pedido' },
    era: `Era pedir la ${a.ref}, y no otra parecida.`,
    acc: ENCARGO,
    monta: l => {
      l.eq = null;
    },
    stages: [
      {
        goal: `Encarga otra idéntica. En la etiqueta de la rota pone: P/N ${a.ref}.`,
        panel: 'tienda',
        idea: 'referencia',
        pide: a.id,
        test: l => l.d.encargo === a.id,
        hold: 0.3,
        hints: [
          'Escribe el P/N en el buscador de la tienda.',
          'Compara la referencia letra a letra y repasa la cesta antes de comprar.',
        ],
        sol: [['encarga', a.id, false]],
      },
    ],
  };
}
/** caps: capítulos de los que puede salir. */
export const averia = (r, caps, prac) =>
  // en la práctica del examen se monta algo; encargar piezas, solo en el taller libre
  !prac && r() < 0.22
    ? deEncargo(r)
    : caps.includes(2) && (!caps.includes(1) || r() < 0.6)
      ? deCalor(r)
      : deMemoria(r, caps.includes(2) && r() < 0.6);
