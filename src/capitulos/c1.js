// Capítulo 1 · Las piezas arriba, los manuales abajo.
// Una etapa se supera cuando su «test» se cumple: vale cualquier forma correcta de llegar. «sol» es una de ellas.
// Una línea de diálogo es [quién, texto]. La última del intro se dice ya delante de la mesa.
import { Equipo, choques, coste, FONDO, MEDIAS } from '../equipo.js';
import { CATALOGO, AGUJEROS } from '../catalogo.js';
import { lineaMemoria, sigue } from '../informe.js';
import { fmt } from '../util.js';
import { investiga } from '../estudio/busca.js';
import { habla, escribe } from '../habla.js';
import { ART, SEGURO, SINREF } from '../tienda.js';

const MANUAL_M4 = {
  t: 'ASUS TUF GAMING B550M-PLUS · Memory',
  html: '<p>The motherboard has four DIMM slots. From the CPU outwards: <b>A1, A2, B1, B2</b>. Slots A1 and A2 belong to channel A; B1 and B2, to channel B.</p><p>With <b>two modules</b>, install them in <b>A2 and B2</b> to enable <b>dual-channel</b> mode.</p><p>1. Open the <b>latches</b>. 2. Align the notch. 3. Push down <b>until both latches click</b>.</p><p><b>CAUTION:</b> turn off the system and unplug the power cord before touching any component.</p><p><b>Q-LED:</b> CPU → DRAM → VGA → BOOT. The LED that stays on shows where the start-up stopped.</p>',
  plano: { ranuras: ['A2', 'B2'] },
};
const MANUAL_M5 = {
  t: 'ASUS TUF GAMING B650M-PLUS · Motherboard layout',
  html: '<p><b>ATX_PWR</b>: 24-pin main power connector. <b>ATX_12V</b>: 8-pin CPU power connector.</p><p><b>DIMM_A1–B2</b>: memory <b>slots</b>. <b>PCIEX16_1</b>: graphics card slot. <b>M.2_1</b>: slot for an M.2 SSD.</p><p><b>CPU_FAN</b>: 4-pin <b>header</b> for the CPU cooler fan. <b>CHA_FAN</b>: chassis fan header. <b>PANEL</b>: front panel header (power button and LEDs).</p><p><b>CPU socket</b>: keep the protective <b>cap</b> in place until the CPU is installed.</p>',
  plano: {},
};
const MANUAL_CAJA = {
  t: 'Corsair 4000D Airflow · Installing the motherboard',
  html: '<p>1. Compare the holes of your motherboard with the tray. Install a <b>standoff</b> only where the board has a hole.</p><p><b>WARNING:</b> an extra standoff under the board can cause a <b>short circuit</b>.</p><p>2. Place the board and fix it with <b>6-32</b> screws. M3 screws are for 2.5" drives only.</p><p>ATX: 9 holes. Micro-ATX: up to 9 holes, some of them in <b>different</b> positions.</p>',
};

/** El ordenador del mostrador. El viejo de Nerea es idéntico. */
export const mostrador = (r2 = FONDO, ranuras = ['A2', 'B2'], placa = 'placa-b550m') => {
  const e = new Equipo({ placa, cpu: 'cpu-5600g', r1: 'ddr4-8', r2: 'ddr4-8' });
  e.pulsera = true;
  e.pon('cpu', 'placa.CPU', FONDO);
  e.conecta('ATX24');
  e.conecta('EPS');
  if (ranuras) {
    e.pon('r1', 'placa.' + ranuras[0], FONDO);
    e.pon('r2', 'placa.' + ranuras[1], r2);
  }
  e.pulsera = false;
  return e;
};
export const estado = l => {
  const L = l.lecturas;
  if (L.estado === 'sin-corriente') return [['Equipo', 'Desenchufado']];
  if (L.estado === 'apagado') return [['Equipo', 'Apagado']];
  // en una placa con visor, la luz también está, pero lo que se lee es el código
  if (L.luz) return [['Pantalla', 'Sin imagen'], L.codigo ? ['Código', L.codigo] : ['Luz de la placa', L.luz]];
  return [
    ...(L.codigo ? [['Código', L.codigo]] : []),
    ['Memoria', L.memoria.gb + ' GB'],
    ['Canales', L.memoria.canales > 1 ? 'Doble' : 'Simple'],
    ['Ancho de banda', fmt(L.memoria.ancho, 1) + ' GB/s'],
  ];
};
const seguro = [['off'], ['enchufa', false], ['pulsera', true]];

// ───── el pedido de Margarita ─────
export const PEDIDO = ['placa-b650m', 'cpu-7600', 'ddr4-16', 'caja-nr200', 'disi-darkrock'];
export const TOPE = 545;

export const NIVELES1 = [
  {
    id: '1.1',
    at: 'amparo',
    title: 'Casi puesta',
    why: 'El ordenador del mostrador no da imagen, y sin él la tienda no puede cobrar.',
    clue: { t: 'Una memoria con una pestaña abierta parece puesta, pero no lo está. Y la placa lo dice.' },
    manual: MANUAL_M4,
    herr: ['pulsera'],
    vista: { tipo: 'mostrador' },
    nombres: { r1: 'la memoria', r2: 'la memoria que está más alta' },
    monta: l => {
      // cada vez falla una distinta: no vale acordarse de cuál era
      l.eq = mostrador(MEDIAS, Math.random() < 0.5 ? ['A2', 'B2'] : ['B2', 'A2']);
      l.eq.enchufa(true);
    },
    stages: [
      {
        goal: 'Enciende el ordenador y mira qué pasa.',
        hud: estado,
        test: l => l.lecturas.luz === 'DRAM',
        hold: 1.4,
        hints: ['El botón de encendido es el redondo de la caja, abajo a la izquierda.'],
        sol: [['on']],
      },
      {
        goal: 'Prepárate para tocar: apagado, desenchufado y con la pulsera puesta.',
        hud: estado,
        test: l => !l.eq.enchufado && l.eq.pulsera,
        hints: [
          'Apágalo con su botón y pulsa el cable de la corriente para desenchufarlo.',
          'La pulsera está abajo, con las herramientas.',
        ],
        sol: seguro,
      },
      {
        goal: 'Busca qué memoria no está bien puesta y asiéntala.',
        hud: estado,
        test: l => l.eq.memorias().length === 2 && l.eq.memorias().every(p => p.asiento === FONDO),
        hints: [
          'Acércate con la rueda y arrastra el fondo para girar la vista. Una de las dos está más alta.',
          'Cada ranura tiene una pestaña en cada punta. Las cuatro tienen que estar cerradas.',
        ],
        sol: [['asienta', 'r2']],
      },
      {
        goal: 'Enchúfalo, enciéndelo y comprueba que arranca.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca',
        hold: 1.2,
        hints: ['Primero el cable de la corriente. Luego, el botón.'],
        sol: [['enchufa', true], ['on']],
      },
    ],
    learn: {
      t: 'Asentar una memoria',
      f: 'Dos pestañas, dos clics',
      html: '<p>Un módulo a medio poner toca unos contactos y otros no. El equipo se enciende, gira, y no arranca.</p><p>La placa comprueba siempre en el mismo orden: <b>CPU, DRAM, VGA, BOOT</b>. La luz que se queda encendida dice dónde se ha parado.</p>',
      ojo: 'Antes de tocar: apagar, desenchufar y pulsera. En ese orden y siempre.',
    },
    real: 'Las luces se llaman «EZ Debug LED» o «Q-LED», según la marca. Algunas placas llevan además una pantallita con dos cifras: el código se busca en el manual.',
    web: 'ASUS Q-LED DRAM light',
    ideas: ['asentar', 'seguridad', 'luces'],
  },

  {
    id: '1.2',
    at: 'hertha',
    title: 'El mapa',
    why: 'Nerea llama desde el refugio. Tiene las piezas de un ordenador, y sus manuales están aquí abajo.',
    clue: { t: 'Las piezas están arriba y los manuales, abajo. Nerea solo sabrá lo que tú le expliques.' },
    manual: MANUAL_M5,
    vista: { tipo: 'placa' },
    acc: {
      // aquí la tapa es justo la pregunta: no se le chiva la respuesta
      tapa: {
        f: () => ({ ok: false, motivo: 'tapa', texto: 'Las manos quietas. Mira antes lo que dice el manual de esa tapa.' }),
      },
    },
    monta: l => {
      l.eq = new Equipo({ placa: 'placa-b650m' });
      l.eq.detalle = true;
      l.d.marcadas = [];
    },
    stages: [
      {
        goal: 'Escucha a Nerea y señala en tu placa lo que describe. El manual es tu mapa.',
        radio: true,
        busca: [
          {
            k: 'ATX24',
            q: 'Empiezo por lo grande: un conector larguísimo, casi en el borde. 24 agujeros en dos filas. Los he contado dos veces.',
            si: 'ATX_PWR: por ahí le entra la corriente a la placa. Papelito puesto.',
            no: 'Mmm, no. El mío tiene 24 agujeros en dos filas y está casi en el borde.',
          },
          {
            k: 'CPU',
            q: 'Un cuadrado con una tapa negra de plástico y una palanquita de metal al lado. Tiene pinta de trampa para ratones.',
            si: 'El zócalo: ahí va el procesador. Vale, vale, no le quito la tapa. Ya tenía la uña puesta.',
            no: 'No, no. Es un cuadrado grande, con tapa y con palanca.',
          },
          {
            k: 'A2',
            vale: ['A1', 'B1', 'B2'],
            q: 'Cuatro ranuras larguísimas, iguales, con una pestaña en cada punta. Una hace clic. Perdón, ya no la toco más.',
            si: 'Las de memoria: DIMM_A1, A2, B1 y B2. Les iba a poner nombres de gato, pero veo que ya tienen.',
            no: 'Son cuatro, iguales y con pestañas en las puntas.',
          },
          {
            k: 'CPU_FAN',
            q: 'Cuatro patitas en fila, diminutas, pegadas al cuadrado grande. Y ahora lo raro: más abajo hay otras idénticas. ¿Son las mismas?',
            si: 'CPU_FAN, el ventilador del procesador. En las otras pone CHA_FAN: son para los de la caja. Idénticas, y no es lo mismo. Qué ganas de fastidiar.',
            no: 'Las que digo están pegadas al cuadrado grande.',
          },
          {
            k: 'M2',
            q: 'Una ranura enana, tumbada, entre el cuadrado y otra más larga. Dos centímetros de ancho y ocho de largo. Justo lo que mide mi dedo.',
            si: 'M.2_1: ahí va el disco. ¿Un disco, de ese tamaño? El primero de mi madre pesaba como un gato.',
            no: 'Está tumbada y mide unos ocho centímetros.',
          },
        ],
        test: l => l.d.marcadas.length === 5,
        hints: [
          'Abre el manual: tiene el plano de la placa con los nombres.',
          'Fíjate en lo que mide, en dónde está y en cuántas hay.',
        ],
        sol: [
          ['marca', 'ATX24'],
          ['marca', 'CPU'],
          ['marca', 'A2'],
          ['marca', 'CPU_FAN'],
          ['marca', 'M2'],
        ],
      },
      {
        goal: 'Nerea lee letreros. Señálalos tú en la placa.',
        radio: true,
        setup: l => (l.d.marcadas = []),
        busca: [
          {
            k: 'PCIE',
            q: '«PCIEX16_1». Parece una contraseña.',
            si: 'La ranura de la tarjeta gráfica. La más larga de las tumbadas.',
            no: 'PCIEX16_1 es la de la tarjeta gráfica.',
          },
          {
            k: 'EPS',
            q: '«ATX_12V». ¿Esto no es lo mismo que el de 24?',
            si: 'No: este tiene 8 agujeros, está en la esquina y solo da de comer al procesador. Un enchufe para él solito. Qué señorito.',
            no: 'ATX_12V tiene 8 agujeros y está en una esquina.',
          },
          {
            k: 'PANEL',
            q: '«PANEL». Un puñado de pinchitos al aire, sin tapa ni nada. ¿A esto le falta una pieza?',
            si: 'El panel frontal: ahí van el botón de encendido y las luces de la caja. O sea, que estaba bien así. Perdón, pinchitos.',
            no: 'PANEL está abajo del todo.',
          },
        ],
        test: l => l.d.marcadas.length === 3,
        hints: ['Los tres nombres están en el plano del manual, tal cual.'],
        sol: [
          ['marca', 'PCIE'],
          ['marca', 'EPS'],
          ['marca', 'PANEL'],
        ],
      },
      {
        goal: 'Resuélvele una duda a Nerea.',
        ask: {
          q: 'El manual dice «Keep the protective cap in place until the CPU is installed». ¿Qué hago con la tapa negra?',
          options: [
            'Quitarla justo antes de montar el procesador',
            'Dejarla puesta hasta montar el procesador',
            'Quitarla ya, para ver los contactos de dentro',
            'Tirarla: solo protege durante el viaje',
          ],
          good: 1,
        },
        hints: ['«Cap» es tapa. «Until» es hasta que.'],
        sol: [['a', 1]],
      },
    ],
    learn: {
      t: 'El plano de la placa',
      f: 'Slot, socket, header',
      html: '<p>El manual trae siempre un plano (<i>layout</i>) con todos los conectores y su nombre exacto. Ese nombre está también impreso en la placa.</p><p><b>Socket</b> es un zócalo; <b>slot</b>, una ranura; <b>header</b>, un grupo de pines para un cable; <b>latch</b>, una pestaña.</p>',
      ojo: 'Dos conectores pueden parecer iguales y no serlo. CPU_FAN y CHA_FAN tienen los mismos cuatro pines.',
    },
    real: 'El manual se descarga gratis de la web del fabricante, con el modelo exacto de la placa. El modelo está impreso en ella.',
    web: 'ASUS TUF GAMING B650M-PLUS manual',
    ideas: ['plano', 'ingles'],
  },

  {
    id: '1.3',
    at: 'tren',
    who: 'julia',
    title: 'No cabe',
    why: 'En el tren llega el pedido de Margarita, la panadera. Son piezas de oferta, y quiere saber si van juntas.',
    clue: { t: 'Cinco piezas buenas pueden no valer juntas. Se comprueba con la ficha, antes de abrir.' },
    herr: [],
    vista: { tipo: 'pedido' },
    monta: l => {
      l.eq = null;
      l.d.lista = [...PEDIDO];
      l.d.cesta = { placa: 'b650m', cpu: 'r7600', memoria: 'k16', chasis: 'nr200', disipador: 'drp5' };
      l.d.seguro = true;
      l.d.tope = TOPE;
      l.d.vistos = [];
    },
    acc: {
      choca: {
        f: (l, a, b) => {
          const c = choques(l.d.lista).find(x => [x.a, x.b].includes(a) && [x.a, x.b].includes(b));
          if (!c)
            return {
              ok: false,
              motivo: 'mal',
              texto: `${CATALOGO[a].nombre} y ${CATALOGO[b].nombre} se llevan bien. Mira otra pareja.`,
            };
          if (l.d.vistos.includes(c.que)) return { ok: false, motivo: 'visto', texto: 'Ese choque ya lo tienes.' };
          l.d.vistos.push(c.que);
          return { ok: true, c };
        },
        h: (l, a, b) => l.d.vistos.includes(choques(PEDIDO).find(x => [x.a, x.b].includes(a) && [x.a, x.b].includes(b))?.que),
        t: (l, a, b) => `Compara ${CATALOGO[a].nombre} con ${CATALOGO[b].nombre}.`,
      },
      presenta: {
        f: l => {
          const c = choques(l.d.lista).length,
            t = Object.values(l.d.cesta).reduce((a, id) => a + (ART[id]?.precio || 0), 0) + (l.d.seguro ? SEGURO.precio : 0),
            mem = ART[l.d.cesta.memoria],
            falta = !l.d.lista.includes('cpu-7600')
              ? 'Has cambiado el procesador, y Reme dijo que ese no se toca.'
              : c
                ? `${c === 1 ? 'Queda una pareja' : `Quedan ${c} parejas`} de piezas que no pueden ir juntas.`
                : l.d.cesta.disipador === 'trae' && !ART[l.d.cesta.cpu].trae
                  ? 'Ese procesador es el que se vende a granel. No trae disipador, y sin disipador no se monta.'
                  : (mem.gb || CATALOGO[mem.m].gb) < 16
                    ? 'Margarita necesita 16 GB por lo menos.'
                    : l.d.seguro
                      ? 'En la cesta hay un «seguro antimigas» que nadie ha pedido. Venía marcado de casa.'
                      : t > TOPE
                        ? `Cuesta ${t} €, y Margarita puede llegar a ${TOPE}.`
                        : null;
          if (falta) {
            l.d.revisado = true;
            return { ok: false, motivo: 'mal', texto: falta };
          }
          l.d.presentado = true;
          return { ok: true };
        },
        h: l => !!l.d.presentado,
        t: () => 'Repasa la lista entera y pulsa «Presentar el pedido».',
      },
      compra: {
        f: (l, id) => {
          l.d.revisado = false;
          if (id === 'trae') {
            l.d.cesta.disipador = 'trae';
            l.d.lista[4] = 'disi-stealth';
            return { ok: true };
          }
          const a = ART[id];
          if (!a.ref) return { ok: false, motivo: 'mal', texto: SINREF };
          l.d.cesta[a.clase] = id;
          l.d.lista[l.d.lista.findIndex(m => CATALOGO[m].clase === a.clase)] = a.m;
          return { ok: true };
        },
        h: (l, id) => Object.values(l.d.cesta).includes(id),
        t: (l, id) =>
          id === 'trae'
            ? 'Usa el disipador que trae el procesador.'
            : `Busca «${ART[id].ref}» en la tienda y cámbiala por la que hay.`,
      },
      seguro: {
        f: (l, v) => ((l.d.seguro = !!v), { ok: true }),
        h: (l, v) => l.d.seguro === v,
        t: () => 'En la cesta, desmarca el seguro que nadie ha pedido.',
      },
    },
    stages: [
      {
        goal: 'Compara el albarán con lo que ha venido.',
        panel: 'albaran',
        ask: {
          q: '¿Qué no es lo que pidió?',
          options: ['La placa', 'La memoria', 'La caja', 'El disipador'],
          good: 1,
        },
        hints: ['Lee línea a línea: a la izquierda, lo pedido; a la derecha, lo que pone en cada caja.'],
        sol: [['a', 1]],
      },
      {
        goal: 'En la caja del Dark Rock Pro 5 no pone cuánto mide. Búscalo en internet.',
        panel: 'albaran',
        ask: investiga('darkrock'),
        hints: ['Escribe el modelo exacto y entra en la web de quien lo fabrica, no en la primera tienda que salga.'],
        sol: [['a', 168]],
      },
      {
        goal: 'Encuentra las tres parejas que no pueden ir juntas.',
        panel: 'choques',
        test: l => l.d.vistos.length === 3,
        hints: [
          'Pulsa dos fichas para compararlas. Busca el mismo dato en las dos: tipo de memoria, formato, altura.',
          'La placa choca con dos cosas. La caja, también con dos.',
        ],
        sol: [
          ['choca', 'ddr4-16', 'placa-b650m'],
          ['choca', 'placa-b650m', 'caja-nr200'],
          ['choca', 'disi-darkrock', 'caja-nr200'],
        ],
      },
      {
        goal: `Devuelve lo que no vale y pide lo otro en PcCumpunentes: que todo encaje, con el Ryzen 5 7600, 16 GB y sin pasar de ${TOPE} €.`,
        panel: 'tienda',
        idea: 'referencia',
        test: l => !!l.d.presentado,
        hold: 0.3,
        hints: [
          'Abre la cesta: ahí están las cinco piezas. Pulsa «Buscar otra» en la que haya que cambiar.',
          'Entra en la ficha de cada pieza y lee los datos, no el título: hay dos memorias con el mismo nombre y no son iguales.',
          'La caja tiene que admitir micro-ATX, y el disipador, caber en ella. Y antes de presentar, repasa la cesta línea a línea.',
        ],
        sol: [['compra', 'u5'], ['compra', 'q300l'], ['compra', 'pr2'], ['seguro', false], ['presenta']],
      },
      {
        goal: 'Calcula la holgura del disipador.',
        hud: l => {
          const [, , , c, d] = l.d.lista.map(m => CATALOGO[m]);
          return [
            ['La caja admite', c.maxDisipador + ' mm'],
            ['El disipador mide', d.alto + ' mm'],
          ];
        },
        ask: {
          q: '¿Cuántos milímetros sobran entre el disipador y la tapa?',
          unit: 'mm',
          tol: 0,
          value: l => CATALOGO[l.d.lista[3]].maxDisipador - CATALOGO[l.d.lista[4]].alto,
        },
        hints: ['Holgura es lo que sobra: el hueco menos la pieza.'],
        sol: [['a', l => CATALOGO[l.d.lista[3]].maxDisipador - CATALOGO[l.d.lista[4]].alto]],
      },
    ],
    learn: {
      t: 'Antes de montar, se mira',
      f: 'Holgura = hueco − pieza',
      html: '<p>Cuatro preguntas que se contestan con la ficha:</p><p><b>¿Mismo zócalo?</b> Procesador y placa. <b>¿Mismo tipo de memoria?</b> DDR4 y DDR5 no son intercambiables. <b>¿Cabe la placa?</b> El formato tiene que estar en la lista de la caja. <b>¿Caben el disipador y la gráfica?</b> Milímetros contra milímetros.</p>',
      ojo: 'Una caja grande admite placas pequeñas. Al revés, no.',
    },
    real: 'Las tiendas en línea de verdad enseñan la referencia de fabricante en la ficha, a veces como «P/N», «MPN» o «Modelo». Con ella encuentras la misma pieza en cualquier otra tienda y en la web de quien la hace.',
    web: 'be quiet! Dark Rock Pro 5 specifications',
    ideas: ['compatibilidad', 'referencia', 'formato', 'holgura', 'coste'],
  },

  {
    id: '1.4',
    at: 'taller',
    who: 'walter',
    title: 'Uno de más',
    why: 'El ordenador que mueve el robot del gallinero de Tino se apaga nada más encenderlo.',
    clue: { t: 'Un separador donde la placa no tiene agujero la toca por detrás y la cortocircuita.' },
    manual: MANUAL_CAJA,
    herr: ['pulsera', 'PH2', 'llave', '6-32', 'M3'],
    vista: { tipo: 'caja' },
    monta: l => {
      const e = (l.eq = new Equipo({ placa: 'placa-b550', cpu: 'cpu-5600g', r1: 'ddr4-8', caja: 'caja-4000d' }));
      e.pulsera = true;
      e.pon('cpu', 'placa.CPU', FONDO);
      e.pon('r1', 'placa.A2', FONDO);
      e.conecta('ATX24');
      e.conecta('EPS');
      e.mano = 'llave';
      for (const a of [...AGUJEROS.ATX, 'R']) e.separador(a);
      e.meteplaca();
      e.mano = 'PH2';
      for (const a of ['F', 'M', 'A', 'K']) e.atornilla(a, '6-32');
      e.mano = null;
      e.pulsera = false;
      e.enchufa(true);
      l.rosca = '6-32';
    },
    stages: [
      {
        goal: 'Enciéndelo y mira qué hace.',
        predict: {
          q: 'Tino ha puesto un separador de más debajo de la placa. ¿Qué crees que pasa?',
          options: ['Que la placa queda más firme', 'Que toca la placa por detrás', 'Que arranca, pero va más lento'],
          good: 1,
        },
        hud: l => [['Equipo', l.d.intento ? 'Se apaga solo' : 'Apagado']],
        test: l => !!l.d.intento,
        hold: 1.2,
        hints: ['Pulsa el botón de encendido de la caja.'],
        sol: [['on']],
      },
      {
        goal: 'Saca la placa de la caja sin forzarla.',
        test: l => l.eq.placa.en !== 'chasis',
        hints: [
          'Desenchufa, ponte la pulsera y coge el destornillador.',
          'Quita los cuatro tornillos de las esquinas y luego pulsa la placa.',
        ],
        sol: [
          ['enchufa', false],
          ['pulsera', true],
          ['mano', 'PH2'],
          ['destornilla', 'F'],
          ['destornilla', 'M'],
          ['destornilla', 'A'],
          ['destornilla', 'K'],
          ['sacaplaca'],
        ],
      },
      {
        goal: 'Quita el separador que sobra.',
        test: l => !l.eq.separadores.has('R') && AGUJEROS.ATX.every(a => l.eq.separadores.has(a)),
        hud: l => [
          ['Agujeros de la placa', '9'],
          ['Separadores', String(l.eq.separadores.size)],
        ],
        tip: l =>
          AGUJEROS.ATX.some(a => !l.eq.separadores.has(a))
            ? 'Ese sí hacía falta: la placa tiene un agujero ahí. Vuelve a ponerlo.'
            : '',
        hints: [
          'Hace falta la llave de separadores. Está abajo.',
          'Hay tres filas de tres… y uno que va por libre, en el centro.',
        ],
        sol: [
          ['mano', 'llave'],
          ['separador', 'R', false],
        ],
      },
      {
        goal: 'Vuelve a montar la placa y atorníllala entera: nueve tornillos.',
        test: l => l.eq.placa.en === 'chasis' && AGUJEROS.ATX.every(a => l.eq.tornillos.get(a)?.firme),
        hud: l => [['Tornillos firmes', [...l.eq.tornillos.values()].filter(t => t.firme).length + ' de 9']],
        tip: l =>
          [...l.eq.tornillos.values()].some(t => !t.firme)
            ? 'Ese tornillo baila: es M3 y la rosca es 6-32. Quítalo y mira el manual de la caja.'
            : '',
        hints: [
          'El manual de la caja dice qué tornillo lleva la placa.',
          'Hay dos cajitas de tornillos abajo. Los M3 son más finos: entran y no sujetan.',
        ],
        sol: [['meteplaca'], ['mano', 'PH2'], ...AGUJEROS.ATX.map(a => ['atornilla', a, '6-32'])],
      },
      {
        goal: 'Enchúfalo y comprueba que arranca.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca',
        hold: 1,
        hints: ['El cable de la corriente y el botón.'],
        sol: [['enchufa', true], ['on']],
      },
    ],
    learn: {
      t: 'Separadores',
      f: 'Un agujero, un separador',
      html: '<p>Los separadores (<i>standoffs</i>) mantienen la placa lejos del metal de la caja. Por detrás, la placa está llena de soldaduras: si una toca metal, hay cortocircuito.</p><p>Se ponen <b>solo</b> donde la placa tiene agujero. Cada formato tiene los suyos.</p>',
      ojo: 'Hay dos roscas parecidas: 6-32, más gruesa, y M3, más fina. Cuál lleva la placa lo dice el manual de la caja.',
    },
    real: 'En las cajas, los agujeros suelen llevar una marca: A para ATX, M para micro-ATX, I para mini-ITX. Lo habitual para la placa es 6-32, pero hay cajas con M3.',
    web: 'Corsair 4000D Airflow manual standoffs',
    ideas: ['separadores', 'roscas', 'seguridad'],
    juego: 'gallinas',
  },

  {
    id: '1.5',
    at: 'hertha',
    title: 'Dos ranuras y un informe',
    why: 'El ordenador viejo de Nerea va lentísimo desde que le limpió el polvo. Es igual que el del mostrador.',
    clue: { t: 'Con las mismas piezas, dos ranuras dan el doble que otras dos. Y si no lo escribes, nadie lo repite.' },
    manual: MANUAL_M4,
    herr: ['pulsera'],
    vista: { tipo: 'mostrador' },
    nombres: { r1: 'una memoria', r2: 'la otra memoria' },
    monta: l => {
      l.eq = mostrador();
      l.ne = mostrador(FONDO, ['A1', 'A2']);
      l.ne.enchufa(true);
      l.ne.pulsa();
      l.linea = lineaMemoria();
      l.d.dicho = [];
    },
    acc: {
      transmite: {
        f: l => {
          const { supone } = sigue(l.ne, lineaMemoria(l.linea)),
            L = l.ne.lecturas(),
            D = [];
          D.push(
            supone.includes('ranuras')
              ? 'No ponía en qué ranuras, así que he usado las dos primeras. Me parecieron simpáticas.'
              : `Listo: ${l.linea.ranuras.join(' y ')}.`,
          );
          if (supone.includes('fondo')) D.push('Las he apoyado con muchísimo cuidado. No ponía que hubiera que apretar.');
          D.push(
            L.luz
              ? `Pues ahora no da imagen, y se ha quedado encendida una luz que pone ${L.luz}.`
              : `Mide ${fmt(L.memoria.ancho, 1)} GB/s.`,
          );
          l.d.dicho = D;
          l.d.veces = (l.d.veces || 0) + 1;
          const bien = L.memoria?.canales === 2;
          // la primera vez se aprende; a partir de la segunda, ya es probar suerte
          return {
            ok: true,
            D,
            bien,
            mal:
              !bien && l.d.veces > 1
                ? 'Nerea ha seguido tu informe y sigue igual. Antes de transmitir, léelo como si no supieras nada.'
                : null,
          };
        },
        h: l => l.ne.lecturas().memoria?.canales === 2,
        t: () => 'Transmite el informe a Nerea.',
      },
    },
    stages: [
      {
        goal: 'Enchufa el del mostrador, enciéndelo y mira cuánto mide.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca',
        hold: 1.4,
        hints: ['Cable de la corriente y botón.'],
        sol: [['enchufa', true], ['on']],
      },
      {
        goal: 'Consigue que el tuyo vaya igual de mal que el de Nerea: 25,6 GB/s.',
        hud: estado,
        predict: {
          q: 'Las dos memorias están en A2 y B2. ¿Qué lo pondría a la mitad?',
          options: ['Juntarlas en la misma letra', 'Cambiarlas de sitio entre ellas', 'Dejar una a medio poner'],
          good: 0,
        },
        test: l => l.lecturas.estado === 'arranca' && l.lecturas.memoria.canales === 1 && l.eq.memorias().length === 2,
        hold: 1.2,
        tip: l =>
          l.lecturas.estado === 'arranca' && l.eq.memorias().length === 1
            ? 'Con una sola también mide 25,6, pero a Nerea le funcionan las dos. Pon la otra.'
            : '',
        hints: [
          'Apaga, desenchufa, pulsera. Luego saca una memoria arrastrándola y prueba otra ranura.',
          'El manual dice qué ranuras son del canal A y cuáles del canal B.',
        ],
        sol: [...seguro, ['quita', 'r2'], ['pon', 'r2', 'placa.A1'], ['asienta', 'r2'], ['enchufa', true], ['on']],
      },
      {
        goal: 'Pon número a un solo camino.',
        hud: () => [
          ['Velocidad', '3.200 millones/s'],
          ['Cada vez lleva', '8 bytes'],
        ],
        ask: {
          q: '3.200 millones de veces por segundo, 8 bytes cada vez. ¿Cuántos GB/s son? (1 GB/s = 1.000 millones de bytes por segundo)',
          unit: 'GB/s',
          value: 25.6,
          tol: 0.004,
        },
        hints: [
          'Multiplica 3.200 por 8. Sale en millones de bytes: divide entre 1.000.',
          '3.200 × 8 = 25.600. Entre 1.000, 25,6.',
        ],
        sol: [['a', 25.6]],
      },
      {
        goal: 'Déjalo otra vez en doble canal y compruébalo.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca' && l.lecturas.memoria.canales === 2,
        hold: 1,
        hints: [
          'Una memoria en una ranura A y otra en una B. El manual recomienda dos en concreto.',
          'Apaga y desenchufa antes de tocar.',
        ],
        sol: [
          ['off'],
          ['enchufa', false],
          ['quita', 'r2'],
          ['pon', 'r2', 'placa.B2'],
          ['asienta', 'r2'],
          ['enchufa', true],
          ['on'],
        ],
      },
      {
        goal: 'Escribe la línea del informe y transmítela. Nerea hará lo que ponga. Solo lo que ponga.',
        panel: 'informe',
        test: l => l.ne.lecturas().memoria?.canales === 2,
        hold: 0.2,
        hints: [
          '¿Sabe en qué ranuras van? ¿Sabe hasta dónde hay que apretar?',
          'Di las dos ranuras, y que aprieten hasta oír los dos clics.',
        ],
        sol: [
          ['linea', 'ranuras', ['A2', 'B2']],
          ['linea', 'fondo', true],
          ['linea', 'por', 'Manual, apartado de memoria'],
          ['transmite'],
        ],
      },
    ],
    informe: 'm15',
    pistaInforme: 'Elige una línea completa en cada apartado del informe.',
    learn: {
      t: 'Doble canal',
      f: 'GB/s = velocidad × 8 × canales ÷ 1.000',
      html: '<p>Cada letra es un <b>canal</b>: un camino entre la memoria y el procesador. Dos memorias en el mismo canal se turnan. Una en cada canal trabajan a la vez.</p><p>DDR4-3200: 3.200 × 8 = 25.600, es decir, <b>25,6 GB/s</b> por canal. Con dos canales, <b>51,2</b>.</p>',
      ojo: 'De las dos maneras enciende. Si nadie lo mide, nadie se entera.',
    },
    real: 'En CPU-Z, pestaña «Memory». Con DDR4 pone «Dual» o «2 x 64-bit». Con DDR5, dos módulos bien puestos salen como «4 x 32-bit»: no son cuatro canales, es que cada módulo cuenta por dos.',
    web: 'CPU-Z memory dual channel DDR4',
    ideas: ['doblecanal', 'ancho', 'informe'],
  },
];
NIVELES1.forEach(l => habla(l, { ch: 1, who: l.who || l.at }, { pagado: coste(PEDIDO), tope: TOPE }));

export const CHATS1 = [
  {
    id: 'c12',
    before: '1.2',
    who: 'hertha',
    ideas: ['asentar', 'luces'],
  },
  {
    id: 'c13',
    before: '1.3',
    who: 'julia',
    ideas: ['ingles', 'plano'],
  },
  {
    id: 'c14',
    before: '1.4',
    who: 'walter',
    ideas: ['holgura', 'formato', 'compatibilidad'],
  },
  {
    id: 'c15',
    before: '1.5',
    who: 'hertha',
    ideas: ['separadores', 'roscas'],
  },
];
escribe(CHATS1);
