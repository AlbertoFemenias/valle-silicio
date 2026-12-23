// Capítulo 1 · Las piezas arriba, los manuales abajo.
// Una etapa se supera cuando su «test» se cumple: vale cualquier forma correcta de llegar. «sol» es una de ellas.
// Una línea de diálogo es [quién, texto]. La última del intro se dice ya delante de la mesa.
import { Equipo, choques, coste, FONDO, MEDIAS } from '../equipo.js';
import { CATALOGO, AGUJEROS } from '../catalogo.js';
import { lineaMemoria, sigue } from '../informe.js';
import { fmt } from '../util.js';
import { investiga } from '../estudio/busca.js';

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
export const mostrador = (r2 = FONDO, ranuras = ['A2', 'B2']) => {
  const e = new Equipo({ placa: 'placa-b550m', cpu: 'cpu-5600g', r1: 'ddr4-8', r2: 'ddr4-8' });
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
  if (L.luz)
    return [
      ['Pantalla', 'Sin imagen'],
      ['Luz de la placa', L.luz],
    ];
  return [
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
    intro: [
      ['amparo', 'Llegas con el último tren. Buena señal: has llegado.'],
      ['amparo', 'Soy Reme. Me jubilo, y busco a quien dejarle esto. Tienes un mes para que me fíe.'],
      ['amparo', 'Tu cuarto está arriba. Pero antes… el ordenador del mostrador no da imagen desde que le limpié el polvo.'],
      ['amparo', 'No te voy a decir qué le pasa. Te voy a mirar. Es distinto.'],
    ],
    end: [
      ['amparo', 'No has soplado, no has rezado y no lo has golpeado. Vas mejor que la mitad del valle.'],
      ['amparo', 'Lo que no se apunta, se olvida. Toma una libreta: es tuya.'],
      ['narr', 'Desde la puerta se ve la montaña. Hay una lucecita, muy arriba. Tiembla.'],
    ],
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
        say: [
          ['amparo', 'Los ventiladores giran, pero no hay imagen. ¿Ves la lucecita que se ha quedado encendida en la placa?'],
          ['amparo', 'Pone DRAM. La placa comprueba por orden, y se ha parado ahí. No sabe explicarse mejor, la pobre.'],
        ],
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
        say: [
          ['amparo', 'La pulsera es por la electricidad estática. No la ves ni la notas, y a veces rompe algo. A veces.'],
          ['amparo', 'Como no sabes cuál es la vez, te la pones siempre.'],
        ],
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
        say: [['amparo', 'Clic, clic. Dos pestañas, dos clics. Si oyes uno, te falta uno.']],
      },
      {
        goal: 'Enchúfalo, enciéndelo y comprueba que arranca.',
        hud: estado,
        test: l => l.lecturas.estado === 'arranca',
        hold: 1.2,
        hints: ['Primero el cable de la corriente. Luego, el botón.'],
        sol: [['enchufa', true], ['on']],
        say: [['amparo', 'Ahí está. Llevaba así una semana y ha sido medio milímetro.']],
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
    intro: [
      ['hertha', 'Te he oído subir la cuesta. Pisas como quien lleva prisa y no sabe adónde.'],
      ['hertha', 'Soy Hedy, la voz de la radio. Tienes una llamada. De muy arriba.'],
      ['nerea', '¿Hola? ¿Me oís? Soy Nerea, la del refugio. El parte del tiempo lo hago yo. Bueno, lo hacía.'],
      ['nerea', 'Mi ordenador se muere. Reme me subió una caja con uno nuevo, en piezas, y luego la nieve cortó el camino.'],
      ['amparo', 'Se la subí yo, sí. Y me quedé otra igual en la tienda, para enseñarte a ti.'],
      ['nerea', 'Reme. En mi caja no hay ni un manual.'],
      ['amparo', '…Están todos en la mía.'],
      ['hertha', 'Silencio en antena. Qué bonito.'],
      ['nerea', 'Yo te digo lo que veo y tú me dices qué es. Tengo un metro y mucho tiempo.'],
    ],
    end: [
      ['nerea', 'He pegado un papelito en cada conector. Ahora la placa parece una nevera.'],
      ['nerea', 'De momento aguanto con el viejo. Hablamos.'],
      ['hertha', 'Cuando la veas encendida, está bien. La luz de arriba, digo. Yo la miro cada noche.'],
    ],
    clue: { t: 'Las piezas están arriba y los manuales, abajo. Nerea solo sabrá lo que tú le expliques.' },
    manual: MANUAL_M5,
    vista: { tipo: 'placa' },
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
            q: 'Un conector largo, casi en el borde. Tiene 24 agujeros en dos filas.',
            si: 'Pone ATX_PWR. La corriente de la placa.',
            no: 'Este tiene 24 agujeros en dos filas y está en el borde.',
          },
          {
            k: 'CPU',
            q: 'Un cuadrado con una tapa negra de plástico y una palanquita de metal al lado.',
            si: 'El zócalo. Ahí va el procesador. ¡No quites la tapa todavía!',
            no: 'Busca un cuadrado grande con tapa.',
          },
          {
            k: 'A2',
            vale: ['A1', 'B1', 'B2'],
            q: 'Cuatro ranuras larguísimas, iguales, con una pestaña en cada punta.',
            si: 'Las ranuras de memoria: DIMM_A1, A2, B1 y B2.',
            no: 'Son cuatro, iguales y con pestañas.',
          },
          {
            k: 'CPU_FAN',
            q: 'Cuatro patitas en fila, muy pequeñas, pegadas al cuadrado grande. Pero hay otras iguales más abajo…',
            si: 'CPU_FAN, el ventilador del procesador. Las otras son CHA_FAN, para los de la caja. No es lo mismo.',
            no: 'Las que busca están junto al zócalo.',
          },
          {
            k: 'M2',
            q: 'Una ranura enana, tumbada, entre el cuadrado y otra más larga. Mide dos centímetros de ancho y ocho de largo.',
            si: 'M.2_1. Ahí va el disco. Sí, un disco de ese tamaño.',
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
        say: [
          ['nerea', 'Vale. Ahora al revés: leo lo que pone y tú me dices dónde está y qué es. Está en inglés y muy pequeño.'],
        ],
      },
      {
        goal: 'Nerea lee letreros. Señálalos tú en la placa.',
        radio: true,
        setup: l => (l.d.marcadas = []),
        busca: [
          {
            k: 'PCIE',
            q: '«PCIEX16_1».',
            si: 'La ranura de la tarjeta gráfica. La más larga de las tumbadas.',
            no: 'PCIEX16_1 es la de la tarjeta gráfica.',
          },
          {
            k: 'EPS',
            q: '«ATX_12V». ¿Esto no es lo mismo que el de 24?',
            si: 'No: este lleva corriente solo al procesador. Tiene 8 agujeros y está en la esquina.',
            no: 'ATX_12V tiene 8 agujeros y está en una esquina.',
          },
          {
            k: 'PANEL',
            q: '«PANEL». Son un montón de pinchitos sin protección.',
            si: 'El panel frontal: ahí van el botón de encendido y las luces.',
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
        say: [['nerea', 'Pues ahí se queda. Me caes bien: no me has dicho «es fácil» ni una vez.']],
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
    intro: [
      ['narr', 'El tren silba dos veces. En el andén hay una caja con olor a pan.'],
      ['julia', '¡Tú eres quien está con Reme! Soy Margarita. Esto es mío: un ordenador entero, en piezas. Todo de oferta.'],
      ['julia', 'Es para… cosas mías. Dibujos. Bueno, da igual. ¿Me lo montas?'],
      ['amparo', 'Antes de montar se mira. En el andén, que si algo no vale se devuelve y ni sale de la estación.'],
    ],
    end: [
      ['julia', 'O sea, que si lo llego a montar yo en casa…'],
      ['amparo', '…te habrías enterado en la tercera pieza, con las otras dos ya abiertas.'],
      ['julia', 'Os debo una hornada. Dos.'],
    ],
    clue: { t: 'Cinco piezas buenas pueden no valer juntas. Se comprueba con la ficha, antes de abrir.' },
    herr: [],
    vista: { tipo: 'pedido' },
    monta: l => {
      l.eq = null;
      l.d.lista = [...PEDIDO];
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
            falta = !l.d.lista.includes('cpu-7600')
              ? 'Has cambiado el procesador, y Reme dijo que ese no se toca.'
              : c
                ? `${c === 1 ? 'Queda una pareja' : `Quedan ${c} parejas`} de piezas que no pueden ir juntas.`
                : CATALOGO[l.d.lista[2]].gb < 16
                  ? 'Margarita necesita 16 GB por lo menos.'
                  : coste(l.d.lista) > TOPE
                    ? `Cuesta ${coste(l.d.lista)} €, y Margarita puede llegar a ${TOPE}.`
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
      cambia: {
        f: (l, de, a) => {
          l.d.revisado = false;
          const i = l.d.lista.findIndex(m => CATALOGO[m].clase === CATALOGO[a].clase);
          l.d.lista[i] = a;
          return { ok: true };
        },
        h: (l, de, a) => l.d.lista.includes(a),
        t: (l, de, a) => `Cambia «${CATALOGO[de].nombre}» por «${CATALOGO[a].nombre}».`,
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
        say: [
          ['julia', 'Pedí DDR5 y ha venido DDR4. ¿Tanto cambia un número?'],
          ['amparo', 'Ese sí. Y ya que estamos, vamos a mirar el resto, que tampoco me convence.'],
        ],
      },
      {
        goal: 'En la caja del Dark Rock Pro 5 no pone cuánto mide. Búscalo en internet.',
        panel: 'albaran',
        ask: investiga('darkrock'),
        hints: ['Escribe el modelo exacto y entra en la web de quien lo fabrica, no en la primera tienda que salga.'],
        sol: [['a', 168]],
        say: [
          ['julia', '¿Y si en una tienda pone otra cosa?'],
          ['amparo', 'Manda quien lo fabrica. Las tiendas copian, y copiando se equivoca uno.'],
        ],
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
        say: [
          ['julia', 'Tres. Y yo que venía por si le faltaba un tornillo.'],
          [
            'julia',
            `He pagado ${coste(PEDIDO)} €. Puedo llegar a ${TOPE}, ni uno más. Y necesito 16 GB por lo menos: los dibujos pesan.`,
          ],
          ['amparo', 'El procesador está bien y le hace falta. Ese no se toca.'],
        ],
      },
      {
        goal: `Cambia lo que haga falta: que todo encaje, con el Ryzen 5 7600, 16 GB y sin pasar de ${TOPE} €.`,
        panel: 'cambios',
        test: l => !!l.d.presentado,
        hold: 0.3,
        hud: l => [
          ['Memoria', CATALOGO[l.d.lista[2]].gb + ' GB'],
          ['Total', coste(l.d.lista) + ' €'],
          ['Queda', TOPE - coste(l.d.lista) + ' €'],
        ],
        hints: [
          'Arregla primero la memoria: tiene que ser del tipo que admite la placa.',
          'La caja tiene que admitir micro-ATX. Mira después qué altura de disipador permite.',
          'El disipador más alto no siempre hace falta. Y cuesta.',
        ],
        sol: [
          ['cambia', 'ddr4-16', 'ddr5-16'],
          ['cambia', 'caja-nr200', 'caja-q300l'],
          ['cambia', 'disi-darkrock', 'disi-purerock'],
          ['presenta'],
        ],
        say: [['amparo', 'Había más de una forma. Lo importante es que sabes por qué has elegido esta.']],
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
        say: [['amparo', 'Si sale cero, cabe en el papel y roza en la vida. Si sale negativo, ni en el papel.']],
      },
    ],
    learn: {
      t: 'Antes de montar, se mira',
      f: 'Holgura = hueco − pieza',
      html: '<p>Cuatro preguntas que se contestan con la ficha:</p><p><b>¿Mismo zócalo?</b> Procesador y placa. <b>¿Mismo tipo de memoria?</b> DDR4 y DDR5 no son intercambiables. <b>¿Cabe la placa?</b> El formato tiene que estar en la lista de la caja. <b>¿Caben el disipador y la gráfica?</b> Milímetros contra milímetros.</p>',
      ojo: 'Una caja grande admite placas pequeñas. Al revés, no.',
    },
    real: 'Las tiendas en línea tienen configuradores que avisan de casi todo. De la altura del disipador, no siempre.',
    web: 'be quiet! Dark Rock Pro 5 specifications',
    ideas: ['compatibilidad', 'formato', 'holgura', 'coste'],
  },

  {
    id: '1.4',
    at: 'taller',
    who: 'walter',
    title: 'Uno de más',
    why: 'El ordenador que mueve el robot del gallinero de Tino se apaga nada más encenderlo.',
    intro: [
      ['walter', '¡Hombre! ¿Tú eres quien está con Reme? Tino. Inventor. Esto lo tengo controlado.'],
      ['narr', 'Detrás de él, un robot da vueltas a un gallinero. Las gallinas lo siguen con la mirada.'],
      ['walter', 'Lo he montado yo entero. Se enciende, hace «clac» y se apaga. Será la corriente del valle.'],
      ['walter', 'La placa la puse firme, ¿eh? Hasta le metí un separador de más, por si acaso.'],
    ],
    end: [
      ['walter', 'O sea, que el «por si acaso» era el problema.'],
      ['walter', 'Bueno, ya que está arreglado, conecto el robot y así ves cómo… uy.'],
      ['narr', 'El robot abre la puerta del gallinero. De par en par.'],
    ],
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
        say: [
          ['walter', '¿Ves? Clac.'],
          ['amparo', 'Eso es la fuente protegiéndose. Hay un cortocircuito. Mira debajo de la placa.'],
        ],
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
        say: [['amparo', 'Ahora compara. La placa tiene nueve agujeros. ¿Cuántos separadores ves?']],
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
        say: [['walter', 'Pues parecía muy suyo, ese.']],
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
        say: [['amparo', 'Firme, no apretado a muerte. Si cruje, ya es tarde.']],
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
    intro: [
      ['hertha', 'Llegas antes que la otra vez. Y suenas a ruedas.'],
      ['nerea', '¡Hola! Vergüenza me da. Le he quitado el polvo al viejo, he sacado las memorias y no me acuerdo de dónde iban.'],
      ['nerea', 'Las he puesto en dos ranuras, encajan, arranca… y va a pedales. Mide 25,6 de algo.'],
      ['amparo', 'Ese ordenador es idéntico al de mi mostrador. Me lo he traído. Pesa más que antes, o yo menos.'],
      ['amparo', 'Averigua qué le pasa al suyo tocando el tuyo.'],
    ],
    end: [
      ['nerea', '¡Vuela! Bueno, trota. Te dejo, que tengo que sacar el parte de las ocho.'],
      ['hertha', '…'],
      ['hertha', 'Se ha cortado. No, no es la radio. Es ella.'],
      ['narr', 'Arriba, en la montaña, la luz parpadea dos veces. Y se apaga.'],
      ['nerea', 'Estoy bien. Con una linterna. Ha hecho «pop» y huele a quemado: la fuente. Ese ya no arranca más.'],
      ['amparo', 'Pues se acabó el viejo. Mañana empezamos a montar el nuevo. Los dos a la vez: tú aquí y ella allí.'],
    ],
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
              ? 'No ponía en qué ranuras, así que he usado las dos primeras.'
              : `Listo: ${l.linea.ranuras.join(' y ')}.`,
          );
          if (supone.includes('fondo')) D.push('Las he apoyado con cuidado. No ponía si había que apretar.');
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
        say: [
          ['nerea', '¿Cincuenta y uno? El mío da la mitad. ¡Si son iguales!'],
          ['amparo', 'Entonces no son las piezas. Es cómo están puestas.'],
        ],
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
        say: [
          ['amparo', 'Ahí lo tienes: roto igual que el suyo. Eso es entender una avería.'],
          ['amparo', 'Cada letra es un camino hasta el procesador. Con las dos en el mismo, se turnan.'],
        ],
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
        say: [['nerea', '¡Es justo lo que mide el mío! Con dos caminos, el doble: 51,2.']],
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
        say: [['amparo', 'Ahora viene lo difícil: que lo haga ella, sin verte.']],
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
        say: [
          ['nerea', '¡51,2! ¡El doble! Y no he entendido nada hasta que lo has puesto por escrito.'],
          ['amparo', 'Guárdalo. Lo que no está escrito, no ha pasado.'],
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
NIVELES1.forEach(l => Object.assign(l, { ch: 1, who: l.who || l.at }));

export const CHATS1 = [
  {
    id: 'c12',
    before: '1.2',
    who: 'hertha',
    text: [
      'Hola. Soy Hedy, de la radio. Reme me ha dado tu número.',
      'Alguien pregunta por ti por la emisora. Antes de subir, una duda:',
    ],
    ideas: ['asentar', 'luces'],
    bye: 'Eso me ha dicho también Reme. Sube, que la llamada no espera. Es la casa morada del monte.',
  },
  {
    id: 'c13',
    before: '1.3',
    who: 'julia',
    text: [
      '¡¡Hola!! Soy Margarita, la de la panadería',
      'En el próximo tren me llega un paquete enorme. ¿Me ayudas?',
      'A ver si me entero de algo antes',
    ],
    ideas: ['ingles', 'plano'],
    bye: 'Aaah, vale. ¡Te espero en el andén! Llevo magdalenas',
  },
  {
    id: 'c14',
    before: '1.4',
    who: 'walter',
    text: [
      'Buenas, soy Tino, el del taller',
      'Dice Reme que vengas. Que conste que lo tengo controlado',
      'Oye, una cosa. Es para un amigo',
    ],
    ideas: ['holgura', 'formato', 'compatibilidad'],
    bye: 'Ya lo sabía. Era por si lo sabías tú. Trae destornillador',
  },
  {
    id: 'c15',
    before: '1.5',
    who: 'hertha',
    text: ['Nerea otra vez. Dice que ha limpiado el polvo.', 'Lo ha dicho en voz muy baja.'],
    ideas: ['separadores', 'roscas'],
    bye: 'Sube cuando puedas. Y coge el monopatín: la bajada es lo mejor de este sitio.',
  },
];
