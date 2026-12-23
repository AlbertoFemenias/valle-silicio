// Capítulo 2 · El calor.
import { Equipo, FONDO } from '../equipo.js';
import { lineaDisipador, sigueDisipador, DISIPADOR_SIN } from '../informe.js';
import { fmt } from '../util.js';
import { investiga } from '../estudio/busca.js';

const MANUAL_CPU = {
  t: 'ASUS TUF GAMING B650M-PLUS · Installing the CPU',
  html: '<p>1. Lift the <b>lever</b>. Keep the protective <b>cap</b> in place.</p><p>2. Align the golden <b>triangle</b> on the CPU with the triangle on the socket. The CPU drops in by its own weight. <b>Do not force it.</b></p><p>3. Close the lever. The cap pops off by itself: keep it.</p><p><b>CAUTION:</b> never touch the socket contacts. On this board the pins are in the socket (<b>LGA</b>).</p>',
  plano: { marca: ['CPU'] },
};
const MANUAL_DISI = {
  t: 'be quiet! Pure Rock 2 · Mounting the cooler',
  html: '<p>1. <b>Remove the protective film</b> from the base.</p><p>2. Apply a pea-sized amount of <b>thermal paste</b> on the CPU.</p><p>3. Place the cooler and tighten the screws <b>in a cross pattern</b>, a little at a time.</p><p>4. Connect the fan to the <b>CPU_FAN</b> header.</p><p>Thermal resistance: 0.36 °C/W.</p>',
  plano: { marca: ['CPU_FAN'] },
};
const seguro = [['off'], ['enchufa', false], ['pulsera', true]];

/** Equipo gemelo con el procesador puesto y el disipador en la mesa. */
export const gemelo = () => {
  const e = new Equipo({ placa: 'placa-b650m', cpu: 'cpu-7600', r1: 'ddr5-16', r2: 'ddr5-16', disi: 'disi-purerock' });
  e.detalle = true;
  e.pulsera = true;
  e.muevepalanca(true);
  e.pon('cpu', 'placa.CPU');
  e.muevepalanca(false);
  e.pon('r1', 'placa.A2', FONDO);
  e.pon('r2', 'placa.B2', FONDO);
  e.conecta('ATX24');
  e.conecta('EPS');
  e.pulsera = false;
  return e;
};
const calor = l => {
  const L = l.lecturas;
  if (L.estado !== 'arranca') return [['Equipo', L.luz ? 'Luz ' + L.luz : L.estado === 'apagado' ? 'Apagado' : 'Desenchufado']];
  const c = L.calor;
  return [
    ['Procesador a tope', c.temp + ' °C'],
    ['Consumo', c.vatios + ' W'],
    ['Rendimiento', c.rend + ' %'],
    ...(L.aviso ? [['Aviso', L.aviso]] : []),
  ];
};
const puesto = l => l.eq.disipador?.en && l.eq.apretados.length === 4 && l.eq.ventilador;

/** Lo que se le puede preguntar a Nerea. Cada respuesta se lee de su equipo: aquí no hay guion. */
const PREGUNTAS = {
  temp: { q: '¿Qué temperatura marca?', r: c => `${c.k.temp} grados a los veinte segundos. Aquí en la cocina hay ${c.e.sala}.` },
  rend: {
    q: '¿Qué rendimiento da?',
    r: c =>
      c.k.frena
        ? `Un ${c.k.rend} %. Y consume ${c.k.vatios} vatios, menos que el tuyo. Como si se frenara.`
        : `El ${c.k.rend} %. Consume ${c.k.vatios} vatios.`,
  },
  gira: {
    q: '¿Gira el ventilador?',
    r: c => (c.k.gira ? 'Gira. Noto el aire en la mano.' : 'No. Tiembla, pero no gira. Se oye un tac, tac, tac.'),
  },
  conector: {
    q: '¿Qué pone en el conector del ventilador?',
    r: c => `Pone ${c.e.ventilador}.${c.e.ventilador === 'CHA_FAN' ? ' Ah, y en la pantalla sale «CPU Fan Error».' : ''}`,
  },
  base: {
    q: 'Mira la base de lado: ¿brilla algo?',
    r: c => (c.e.plastico ? 'Asoma una puntita de plástico. Tiene una flecha y pone «peel off».' : 'Metal con metal. Nada raro.'),
  },
  pasta: {
    q: '¿Asoma pasta por el borde?',
    r: c => (c.e.pasta === 'poca' ? 'Nada. Ni rastro. Puse menos que una lenteja.' : 'Un hilito, por los cuatro lados.'),
  },
  tornillos: {
    q: '¿Está recto el disipador?',
    r: c => (c.e.encruz ? 'Recto como una regla.' : 'Mmm. Cae un poquito hacia un lado. Un milímetro.'),
  },
};
export const ARREGLOS = {
  plastico: { q: 'Quita el plástico de la base', mal: e => e.plastico },
  cantidad: { q: 'Pon pasta como un guisante', mal: e => e.pasta === 'poca' },
  cruz: { q: 'Afloja y aprieta en cruz', mal: e => !e.encruz },
  conector: { q: 'Pásalo a CPU_FAN', mal: e => e.ventilador !== 'CPU_FAN' },
  cable: { q: 'Aparta el cable que toca las aspas', mal: e => e.rozado },
};
/** Rehace el montaje de Nerea corrigiendo una sola cosa. */
export function arregla(e, k) {
  const l = {
    plastico: !e.plastico || k === 'plastico',
    cantidad: e.pasta === 'justa' || k === 'cantidad',
    cruz: e.encruz || k === 'cruz',
    conector: e.ventilador === 'CPU_FAN' || k === 'conector',
  };
  if (k === 'cable') e.rozado = false; // lo demás no lo toca: si rozaba, sigue rozando
  sigueDisipador(e, l);
}

export const NIVELES2 = [
  {
    id: '2.1',
    at: 'amparo',
    title: 'El triángulo',
    why: 'Empieza el equipo nuevo. El de aquí y el de Nerea son gemelos: lo que hagas tú, lo hará ella.',
    intro: [
      ['narr', 'Por la mañana hay nieve en los tejados. En el banco cerrado, alguien cuelga un cartel: «TodoListo. Muy pronto».'],
      ['amparo', 'Ordenadores cerrados con precinto. Iguales para todos. Ya hablaremos de esos.'],
      ['amparo', 'Hoy, el gemelo. Y se empieza por la pieza más cara. Así, si tiembla la mano, tiembla pronto.'],
      ['amparo', 'El procesador entra de una sola forma y sin fuerza. Si tienes que apretar, es que no.'],
    ],
    end: [['amparo', 'La tapa negra, a la caja. Si un día hay que mandar la placa a reparar y va sin tapa, no la cogen.']],
    clue: { t: 'El procesador cae solo en su sitio cuando el triángulo coincide. La tapa salta al cerrar.' },
    manual: MANUAL_CPU,
    herr: ['pulsera'],
    vista: { tipo: 'cpu' },
    nombres: { r1: 'una memoria', r2: 'la otra memoria' },
    monta: l => {
      l.eq = new Equipo({ placa: 'placa-b650m', cpu: 'cpu-7600', r1: 'ddr5-16', r2: 'ddr5-16' });
      l.eq.detalle = true;
      l.eq.cpu.giro = 2;
    },
    stages: [
      {
        goal: 'Ponte la pulsera y abre el zócalo.',
        test: l => l.eq.pulsera && l.eq.palanca,
        hints: ['La pulsera está abajo. La palanca es la varilla de metal que hay junto al zócalo.'],
        sol: [
          ['pulsera', true],
          ['palanca', true],
        ],
        say: [['amparo', 'Eso que ves dentro son contactos. Más de mil. Si tocas uno con el dedo, te acuerdas toda la vida.']],
      },
      {
        goal: 'Coloca el procesador en el zócalo.',
        predict: {
          q: 'El procesador es cuadrado. ¿De cuántas formas entra?',
          options: ['De cuatro, porque es cuadrado', 'De una sola, la del triángulo', 'De dos, porque es simétrico'],
          good: 1,
        },
        test: l => !!l.eq.cpu.en,
        hints: [
          'Tiene un triángulo dorado en una esquina. El zócalo tiene otro.',
          'Pulsa el procesador para girarlo. Cuando coincidan, arrástralo.',
        ],
        sol: [['gira'], ['gira'], ['gira'], ['pon', 'cpu', 'placa.CPU']],
      },
      {
        goal: 'Cierra el zócalo.',
        test: l => !l.eq.palanca && l.eq.cpu.asiento === FONDO,
        hints: ['Baja la palanca. Va un poco dura: es normal.'],
        sol: [['palanca', false]],
        say: [
          ['amparo', '¿Has visto? La tapa ha saltado sola. Por eso no se quita antes: mientras está, protege.'],
          ['amparo', 'Y ya que estás, las memorias. Esa parte te la sabes.'],
        ],
      },
      {
        goal: 'Monta las dos memorias en doble canal.',
        hud: l => {
          const m = l.eq.memoria();
          return [
            ['Memorias', l.eq.memorias().filter(p => p.asiento === FONDO).length + ' asentadas'],
            ['Canales', m.canales > 1 ? 'Doble' : m.canales ? 'Simple' : '—'],
          ];
        },
        test: l => l.eq.memoria().canales === 2 && l.eq.memorias().every(p => p.asiento === FONDO),
        hints: ['Una en una ranura A y otra en una B. Y dos clics cada una.'],
        sol: [
          ['pon', 'r1', 'placa.A2'],
          ['asienta', 'r1'],
          ['pon', 'r2', 'placa.B2'],
          ['asienta', 'r2'],
        ],
        say: [['amparo', 'Sin mirar el manual. Bien. Bueno, míralo igual.']],
      },
    ],
    learn: {
      t: 'Poner el procesador',
      f: 'Triángulo con triángulo, y cae solo',
      html: '<p>En los zócalos <b>LGA</b> los contactos están en la placa; el procesador lleva solo puntos dorados. Así son AM5 y los de Intel de sobremesa.</p><p>La tapa de plástico protege esos contactos hasta el último momento: al cerrar la palanca, salta.</p>',
      ojo: 'Un contacto doblado en el zócalo puede estropear la placa entera. Ni dedos, ni trapos, ni soplar.',
    },
    real: 'En Intel, además del triángulo, el procesador lleva unas muescas a los lados. Con cualquiera de las dos marcas basta para orientarlo.',
    web: 'AMD AM5 CPU installation',
    ideas: ['zocalo', 'orientar', 'doblecanal'],
  },

  {
    id: '2.2',
    at: 'amparo',
    title: 'Como un guisante',
    why: 'Toca el disipador. Reme apuesta un café a que no sabes cuánta pasta lleva.',
    intro: [
      ['amparo', 'Entre el procesador y el disipador parece que no cabe nada. Pues cabe aire, y el aire es un abrigo.'],
      ['amparo', 'Por eso la pasta: rellena los huecos. ¿Cuánta? Hay gente que se pega por esto.'],
      ['amparo', 'Un café a que no aciertas. Y no me lo digas: mídelo.'],
    ],
    end: [
      ['amparo', 'Te debo un café.'],
      ['amparo', 'Y tú le debes un informe a Nerea. Ya lo tiene. Ahora, a esperar.'],
    ],
    clue: { t: 'Poca pasta calienta. De más, ensucia y casi no cambia la temperatura.' },
    manual: MANUAL_DISI,
    herr: ['pulsera', 'pasta', 'alcohol'],
    vista: { tipo: 'disipador' },
    nombres: { disi: 'el disipador' },
    monta: l => {
      l.eq = gemelo();
      l.d.medidas = {};
      l.linea = lineaDisipador();
    },
    acc: {
      prueba: {
        f: (l, c) => {
          const e = l.eq,
            film = e.plastico,
            v = e.ventilador || 'CPU_FAN';
          e.enchufa(false);
          e.pulsera = true;
          e.desmontadisipador();
          e.limpiapasta();
          e.ponpasta(c);
          e.plastico = film;
          e.montadisipador();
          for (const i of [0, 2, 1, 3]) e.aprieta(i);
          e.enchufaventilador(v);
          e.enchufa(true);
          e.pulsa();
          l.d.medidas[c] = e.lecturas().calor.temp;
          return { ok: true };
        },
        h: (l, c) => c in l.d.medidas,
        t: (l, c) => `Prueba con pasta ${c}.`,
      },
      transmite: {
        f: l => ((l.d.enviado = true), { ok: true, D: ['(Por la radio, un «recibido». Y viento.)'] }),
        h: l => !!l.d.enviado,
        t: () => 'Transmite el informe a Nerea.',
      },
    },
    stages: [
      {
        goal: 'Prepara el disipador y móntalo: base, pasta, tornillos y ventilador.',
        test: l => !!puesto(l) && !l.eq.enchufado,
        tip: l =>
          l.eq.disipador.en && l.eq.apretados.length === 4 && !l.eq.encruz
            ? 'Ha quedado un poco torcido: has apretado primero un lado. Puedes quitarlo y volver a empezar.'
            : '',
        hints: [
          'Ponte la pulsera. Mira la base del disipador: tiene algo pegado.',
          'Coge la pasta de abajo y elige cuánta. Luego pulsa el disipador.',
          'Los cuatro tornillos, en cruz: uno y el de la esquina contraria. Y el ventilador, a CPU_FAN.',
        ],
        sol: [
          ['pulsera', true],
          ['plastico'],
          ['pasta', 'justa'],
          ['disipador', true],
          ['aprieta', 0],
          ['aprieta', 2],
          ['aprieta', 1],
          ['aprieta', 3],
          ['ventilador', 'CPU_FAN'],
        ],
        say: [['amparo', 'Ahora a tope, y a ver qué marca. Aquí hay 21 grados.']],
      },
      {
        goal: 'Enciéndelo y mide la temperatura con el procesador a tope.',
        hud: calor,
        test: l => {
          const L = l.lecturas;
          return L.estado === 'arranca' && !!L.calor && !l.eq.plastico;
        },
        hold: 1.4,
        tip: l =>
          l.lecturas.estado === 'arranca' && l.eq.plastico
            ? '¡95 grados! ¿No te habrás dejado el plástico de la base? Apaga, quita el disipador y mira.'
            : '',
        repara: [
          ['off'],
          ['enchufa', false],
          ['pulsera', true],
          ['disipador', false],
          ['limpia'],
          ['plastico'],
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
        hints: ['Cable de la corriente y botón.', 'Si pasa de 90 grados, algo separa el disipador del procesador.'],
        sol: [['enchufa', true], ['on']],
        setup: l => (l.d.pasta = l.eq.pasta),
        say: [['amparo', 'Una medida no dice nada. Tres, sí. Prueba con menos y con más. Te ayudo a limpiar entre una y otra.']],
      },
      {
        goal: 'Prueba las tres cantidades y compara.',
        panel: 'pasta',
        predict: {
          q: '¿Qué crees que pasa si pones pasta de más?',
          options: ['Que se calienta muchísimo más', 'Que la temperatura casi no cambia', 'Que enfría bastante más que la justa'],
          good: 1,
        },
        setup: l => {
          const L = l.lecturas;
          if (L.calor) l.d.medidas[l.eq.pasta] = L.calor.temp;
        },
        hud: calor,
        test: l => ['poca', 'justa', 'mucha'].every(c => c in l.d.medidas),
        hold: 1.4,
        hints: ['Pulsa las cantidades que te faltan en el panel.'],
        sol: [
          ['prueba', 'poca'],
          ['prueba', 'mucha'],
          ['prueba', 'justa'],
        ],
        say: [
          ['amparo', 'Poca, mal. De más, casi igual que la justa… y mira cómo ha quedado el trapo.'],
          ['amparo', 'La mayoría cree que de más es un desastre. Tú ya no lo crees: lo has medido.'],
        ],
      },
      {
        goal: 'Calcula cuánto sube.',
        hud: l => [
          ['Procesador', l.d.medidas.justa + ' °C'],
          ['La tienda', '21 °C'],
        ],
        ask: {
          q: 'Con la cantidad justa, ¿cuántos grados sube por encima de la tienda?',
          unit: '°C',
          value: l => l.d.medidas.justa - 21,
          tol: 0,
        },
        hints: ['Lo que marca menos lo que hay en la tienda.'],
        sol: [['a', l => l.d.medidas.justa - 21]],
        say: [['amparo', 'Esa cuenta vale oro. En la cocina de Nerea hace 12 grados. Si no restas, comparas mal.']],
      },
      {
        goal: 'Escribe el informe para Nerea. Hará solo lo que ponga.',
        panel: 'informe',
        test: l => !!l.d.enviado,
        hold: 0.2,
        hints: ['Repasa lo que has hecho tú: base, pasta, tornillos y conector.'],
        sol: [
          ['linea', 'plastico', true],
          ['linea', 'cantidad', true],
          ['linea', 'cruz', true],
          ['linea', 'conector', true],
          ['transmite'],
        ],
      },
    ],
    informe: 'm22',
    pistaInforme: 'Elige en cada apartado la frase que no deje dudas.',
    learn: {
      t: 'La pasta térmica',
      f: 'Subida = temperatura − sala',
      html: '<p>Dos metales que parecen lisos se tocan en pocos puntos. La pasta rellena los huecos de aire, que es un aislante.</p><p><b>Poca</b>: quedan huecos y sube la temperatura. <b>De más</b>: sobra por los lados, mancha, y la temperatura casi no cambia.</p><p>Se aprieta <b>en cruz</b> para que baje recto.</p>',
      ojo: 'El error más tonto y más repetido: dejar el plástico de la base. No hay pasta que lo arregle.',
    },
    real: 'Las cifras son de ejemplo, pero la idea está medida: en las pruebas publicadas, pasarse de pasta cambia un grado o ninguno. Muchos disipadores de serie traen la pasta puesta: esos, sin nada más.',
    web: 'thermal paste amount test',
    ideas: ['pasta', 'plastico', 'cruz', 'subida', 'cpufan'],
  },

  {
    id: '2.3',
    at: 'cafeteria',
    who: 'celsa',
    title: 'Se ha venido pegado',
    why: 'La caja de la cafetería hacía ruido. Jaime ha tirado del disipador, y ha salido con el procesador colgando.',
    intro: [
      ['celsa', 'No me gustan los ordenadores. Que quede claro. Este cobra cafés y con eso me vale.'],
      ['narr', 'En la pared, una pizarra con el tiempo de hoy, escrito con tiza: «Sol hasta las cinco. Luego, no».'],
      ['celsa', 'Hacía ruido. Tiré de esto para limpiarlo y ha salido todo junto. ¿Eso es malo?'],
      ['amparo', 'Depende de los pines. Este es de los antiguos: los lleva el procesador, no la placa.'],
    ],
    end: [
      ['celsa', 'Cobra. Y no suena. Cinco cafés gratis. Seis, no.'],
      ['amparo', 'A las cinco en punto se ha nublado. ¿Cómo lo sabías?'],
      ['celsa', 'Miro por la ventana.'],
    ],
    clue: { t: 'Hay procesadores con los pines debajo. Si el disipador está pegado, se calienta y se gira. No se tira.' },
    manual: {
      t: 'ASUS TUF GAMING B550M-PLUS · Removing the cooler',
      html: '<p>Run the system for a few minutes so the thermal paste gets <b>warm</b>. Turn it off and unplug it.</p><p><b>Twist</b> the cooler gently left and right to break the seal. Then lift it. <b>Never pull it straight up while cold.</b></p><p>AM4 processors have the pins on the CPU (<b>PGA</b>). A bent pin will not enter the socket.</p>',
      plano: { marca: ['CPU'] },
    },
    herr: ['pulsera', 'pasta', 'alcohol'],
    vista: { tipo: 'pines' },
    monta: l => {
      const e = (l.eq = new Equipo({ placa: 'placa-b550m', cpu: 'cpu-5600g', r1: 'ddr4-8', disi: 'disi-stealth' }));
      e.detalle = true;
      e.pulsera = true;
      e.pon('r1', 'placa.A2', FONDO);
      e.conecta('ATX24');
      e.conecta('EPS');
      e.pulsera = false;
      e.plastico = false;
      e.tapa = false;
      e.doblados = new Set([23, 118, 301]);
      e.cpu.giro = 1;
    },
    stages: [
      {
        goal: 'Mira los pines con lupa y endereza los torcidos.',
        hud: l => [['Pines torcidos', l.eq.doblados.size ? 'Quedan ' + l.eq.doblados.size : 'Ninguno']],
        test: l => !l.eq.doblados.size,
        hints: [
          'Ponte la pulsera. Acércate con la rueda y busca los que no siguen la fila.',
          'Brillan distinto porque están inclinados. Hay tres.',
        ],
        sol: [
          ['pulsera', true],
          ['endereza', 23],
          ['endereza', 118],
          ['endereza', 301],
        ],
        say: [
          ['amparo', 'Con una tarjeta de plástico, despacio, y una sola vez. Si lo doblas dos veces, se parte.'],
          ['amparo', 'Aquí el juego te lo pone fácil. En el taller, respira antes.'],
        ],
      },
      {
        goal: 'Coloca el procesador en su zócalo y ciérralo.',
        setup: l => (l.d.girado = true),
        test: l => l.eq.cpu.asiento === FONDO,
        hints: [
          'Primero la palanca. Luego, triángulo con triángulo.',
          'Pulsa el procesador para girarlo. Arrástralo cuando coincida, y baja la palanca.',
        ],
        sol: [['palanca', true], ['gira'], ['gira'], ['gira'], ['pon', 'cpu', 'placa.CPU'], ['palanca', false]],
        say: [['amparo', 'Igual que el otro, pero con los pines al revés. Aquí el zócalo es el que tiene los agujeritos.']],
      },
      {
        goal: 'Pon pasta nueva y monta el disipador.',
        test: l => !!puesto(l) && l.eq.ventilador === 'CPU_FAN',
        tip: l =>
          l.eq.ventilador === 'CHA_FAN' ? 'Ese conector es para los ventiladores de la caja. El del procesador es CPU_FAN.' : '',
        hints: ['Pasta, disipador, cuatro tornillos en cruz y el ventilador.'],
        sol: [
          ['pasta', 'justa'],
          ['disipador', true],
          ['aprieta', 0],
          ['aprieta', 2],
          ['aprieta', 1],
          ['aprieta', 3],
          ['ventilador', 'CPU_FAN'],
        ],
      },
      {
        goal: 'Enciéndelo y mide.',
        hud: calor,
        test: l => l.lecturas.estado === 'arranca',
        hold: 1.4,
        hints: ['Cable y botón.'],
        sol: [['enchufa', true], ['on']],
        say: [['celsa', '¿Ya? ¿Y si vuelve a hacer ruido?']],
      },
      {
        goal: 'Dile a Jaime cómo se hace la próxima vez.',
        ask: {
          q: '¿Cómo se quita un disipador que lleva años puesto?',
          options: [
            'En frío, tirando recto y fuerte hacia arriba',
            'Se templa, se apaga y se gira antes de levantar',
            'En frío, con un destornillador y haciendo palanca',
            'Con el equipo encendido, girándolo poco a poco',
          ],
          good: 1,
        },
        hints: ['El manual de la placa lo explica: «warm» es templado y «twist», girar.'],
        sol: [['a', 1]],
        say: [['celsa', 'La próxima vez no lo toco.']],
      },
    ],
    learn: {
      t: 'LGA y PGA',
      f: '¿Dónde están los pines?',
      html: '<p><b>PGA</b>: los pines van en el procesador (AM4). <b>LGA</b>: van en el zócalo de la placa (AM5, Intel).</p><p>Con los años, la pasta se seca y pega. Si tiras en frío, un procesador PGA puede salir arrancado con la palanca bajada.</p>',
      ojo: 'Templar, apagar, desenchufar, girar y levantar. En ese orden.',
    },
    real: 'Los pines se enderezan con una tarjeta de plástico o una mina de portaminas vacía, con lupa y paciencia. Si se parte uno, normalmente hay que cambiar el procesador.',
    web: 'AM4 bent CPU pins',
    ideas: ['zocalo', 'pegado', 'orientar'],
  },

  {
    id: '2.4',
    at: 'hertha',
    title: '95 grados',
    why: 'Nerea ha montado el disipador siguiendo tu informe. Algo va mal, y solo tienes su voz.',
    intro: [
      ['hertha', 'Está arriba, con la antena a mano. No le queda mucha batería.'],
      ['nerea', '¡Ha arrancado! He gritado. Me ha contestado un zorro.'],
      ['nerea', 'Y luego lo he puesto a tope, como tú. Se ha ido a 95 grados en veinte segundos.'],
      ['hertha', 'Pregunta poco y pregunta bien.'],
    ],
    end: [
      ['nerea', 'He dejado la luz de la ventana encendida. Hacía días.'],
      ['narr', 'Arriba, en la montaña, vuelve a haber una luz. Se apaga y se enciende dos veces, despacio.'],
      ['hertha', 'Eso es para ti.'],
    ],
    clue: {
      t: 'Cuando se calienta demasiado, el procesador se frena solo. El fallo se ve en la temperatura y en el rendimiento.',
    },
    manual: MANUAL_DISI,
    vista: { tipo: 'gemelo' },
    monta: l => {
      const e = (l.eq = gemelo()),
        n = (l.ne = gemelo()),
        lin = l.antes.m22 || {};
      e.pulsera = n.pulsera = true;
      sigueDisipador(e, lineaDisipador({ plastico: true, cantidad: true, cruz: true, conector: true }));
      n.sala = 12;
      // Lo que no ponía en tu informe, está mal arriba. Si lo ponía todo, pasa algo que solo pasa allí.
      const { supone } = sigueDisipador(n, lin);
      l.d.supone = supone;
      if (!supone.includes('plastico')) {
        n.enchufa(false);
        n.rozado = true;
        n.enchufa(true);
        n.pulsa();
      }
      l.d.dicho = supone.length
        ? ['He hecho lo que ponía. Y lo que no ponía, a ojo.', ...supone.map(k => DISIPADOR_SIN[k].dice)]
        : ['He seguido tu informe letra a letra, y ha quedado precioso. Pero algo hace tac, tac, tac.'];
      l.d.bateria = 7;
      l.d.preg = [];
    },
    acc: {
      pregunta: {
        f: (l, k) => {
          if (l.d.bateria < 1)
            return { ok: false, motivo: 'bateria', texto: 'No queda batería. Hedy está dándole a la manivela.' };
          l.d.bateria--;
          const e = l.ne,
            t = PREGUNTAS[k].r({ e, k: e.lecturas().calor });
          l.d.preg.push(k);
          l.d.dicho = [t];
          return { ok: true, q: PREGUNTAS[k].q, D: [t] };
        },
        h: () => true,
      },
      manivela: {
        f: l => {
          l.d.bateria = 5;
          return {
            ok: true,
            mal: 'Has gastado la batería de la radio. Pregunta lo que parta el problema en dos, no todo.',
            D: ['(Ruido de manivela.) Hedy resopla: «Ya. Cinco más».'],
          };
        },
        h: () => true,
      },
      pide: {
        f: (l, k) => {
          const A = ARREGLOS[k],
            e = l.ne;
          if (!A.mal(e)) {
            return {
              ok: true,
              q: A.q + '.',
              D: ['Eso ya estaba bien. Lo he mirado dos veces.'],
              mal: 'Le has pedido cambiar algo que estaba bien. Primero pregunta; luego, pide.',
            };
          }
          arregla(e, k);
          const c = e.lecturas().calor;
          return { ok: true, q: A.q + '.', D: [`Hecho. Vuelvo a medir… ${c.temp} grados y ${c.rend} %.`], bueno: true };
        },
        h: (l, k) => !ARREGLOS[k].mal(l.ne),
        t: (l, k) => `Pídele esto: «${ARREGLOS[k].q}».`,
      },
    },
    stages: [
      {
        goal: 'Nerea pregunta si 95 grados es mucho. Busca en internet cuánto aguanta su procesador.',
        hud: () => [
          ['Procesador', 'AMD Ryzen 5 7600'],
          ['El de Nerea marca', '95 °C'],
        ],
        ask: investiga('tjmax'),
        hints: ['En la ficha de AMD se llama «Max. Operating Temperature» o «Tjmax».'],
        sol: [['a', 95]],
        say: [
          ['nerea', '¿Justo 95? ¿El límite y lo que marca son el mismo número?'],
          ['amparo', 'No es casualidad. Se está frenando él solo para no pasar de ahí.'],
        ],
      },
      {
        goal: 'Averigua qué le pasa al equipo de Nerea y pídele que lo arregle.',
        panel: 'radio95',
        hud: l => {
          const c = l.eq.lecturas().calor;
          return [
            ['El tuyo, a tope', c.temp + ' °C'],
            ['Tu tienda', l.eq.sala + ' °C'],
            ['Tu rendimiento', c.rend + ' %'],
          ];
        },
        test: l => Object.values(ARREGLOS).every(a => !a.mal(l.ne)),
        hold: 0.4,
        hints: [
          'Empieza por lo que parte el problema en dos: ¿gira el ventilador?',
          'Si gira y aun así llega a 95, algo separa el disipador del procesador.',
          'No des por bueno el primer arreglo: compara su subida con la tuya. En su cocina hay 12 grados.',
        ],
        sol: [
          ['pide', 'cable'],
          ['pide', 'plastico'],
          ['pide', 'cantidad'],
          ['pide', 'cruz'],
          ['pide', 'conector'],
        ],
        say: [['nerea', '¡51 grados! ¿Y eso está bien? Porque el tuyo marca 60.']],
      },
      {
        goal: 'Contéstale: ¿el suyo va mejor que el tuyo?',
        hud: () => [
          ['El tuyo', '60 °C · tienda a 21'],
          ['El de Nerea', '51 °C · cocina a 12'],
        ],
        ask: {
          q: 'Marca nueve grados menos. ¿Por qué?',
          options: [
            'Porque está mejor montado que el tuyo',
            'Porque en su cocina hace más frío',
            'Porque gasta menos vatios que el tuyo',
            'Porque lleva más pasta que el tuyo',
          ],
          good: 1,
        },
        hints: ['Resta la temperatura de la sala en los dos: 60 − 21 y 51 − 12.'],
        sol: [['a', 1]],
        say: [['nerea', '39 y 39. Somos gemelos. Los ordenadores, digo.']],
      },
      {
        goal: 'Un último número, para el informe.',
        hud: () => [
          ['Sube', '39 °C'],
          ['Consume', '88 W'],
        ],
        ask: { q: '¿Cuántos grados sube por cada vatio? Con dos decimales.', unit: '°C/W', value: 39 / 88, tol: 0.02 },
        hints: ['Lo que sube, dividido entre lo que consume.', '39 ÷ 88 = 0,443…'],
        sol: [['a', 39 / 88]],
        say: [['amparo', 'Ese número no cambia aunque haga frío o calor. Dice cómo de bien está montado. Punto.']],
      },
    ],
    learn: {
      t: 'Cuando se frena',
      f: 'Subida = vatios × °C por vatio',
      html: '<p>Cada procesador tiene un límite. Al llegar, baja su potencia para no pasar de ahí: se llama <i>thermal throttling</i>. No se apaga ni avisa: simplemente rinde menos.</p><p>Los <b>°C por vatio</b> dicen lo bien que sale el calor. Con el mismo montaje, sale el mismo número en verano y en invierno.</p>',
      ojo: 'Un cambio cada vez, y medir después de cada uno. Si cambias tres cosas, no sabrás cuál era.',
    },
    real: 'Se vigila con HWiNFO mientras corre una prueba como Cinebench u OCCT. El TDP de la caja no es el consumo máximo: este procesador es de 65 W y gasta 88 a tope.',
    web: 'AMD Ryzen 5 7600 specifications',
    ideas: ['freno', 'porvatio', 'subida', 'informe'],
  },
];
NIVELES2.forEach(l => Object.assign(l, { ch: 2, who: l.who || l.at }));
export { PREGUNTAS };

export const CHATS2 = [
  {
    id: 'c21',
    before: '2.1',
    who: 'pascual',
    text: [
      'Hola. Soy Ángela, la maestra. Reme dice que aprendes deprisa.',
      'Yo a eso siempre pregunto lo mismo: ¿y cómo lo sabes?',
    ],
    ideas: ['compatibilidad', 'doblecanal', 'ancho'],
    bye: 'Bien contestado. Cuando quieras, mi clase te reta a bolas de nieve. No pienso ayudarte.',
  },
  {
    id: 'c22',
    before: '2.2',
    who: 'omar',
    text: [
      '¡Ey! Soy Lino, el de los recreativos. Tengo 23 seguidores.',
      'Un seguidor pregunta esto en el directo y no sé qué decirle. AYUDA',
    ],
    ideas: ['zocalo', 'orientar', 'asentar'],
    bye: 'Lo he dicho en directo y ha quedado genial. 24 seguidores. Ah, no, 23.',
  },
  {
    id: 'c23',
    before: '2.3',
    who: 'celsa',
    text: ['Soy Jaime. El de la cafetería.', 'Tengo un problema con el trasto. Antes de venir, demuéstrame que sabes.'],
    ideas: ['pasta', 'plastico', 'cruz', 'cpufan'],
    bye: 'Vale. Ven. No toques la pizarra.',
  },
  {
    id: 'c24',
    before: '2.4',
    who: 'hertha',
    text: ['Nerea está en antena. Suena contenta. Y luego, no.', 'Sube con esto fresco:'],
    ideas: ['subida', 'pegado', 'separadores'],
    bye: 'Eso es. Aquí te espero.',
  },
];
