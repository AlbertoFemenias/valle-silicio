// Plantillas de preguntas. Cada una fabrica una pregunta nueva con la semilla que se le da, y las técnicas las resuelve el modelo.
//   O: una respuesta (la primera de la lista es la buena) · V: varias · N: número · W: una palabra · S: ordenar · P: señalar en el plano
import { ARTICULOS } from '../tienda.js';
import { CATALOGO, AGUJEROS } from '../catalogo.js';
import { Equipo, choques, coste, FONDO } from '../equipo.js';
import { PLANO } from '../planos.js';
import { IDEAS } from './ideas.js';
import { fmt } from '../util.js';

export const de = (r, a) => a[Math.floor(r() * a.length)];
export const baraja = (r, a) =>
  a
    .map(x => [r(), x])
    .sort((p, q) => p[0] - q[0])
    .map(x => x[1]);
const O = (q, op, how, x = {}) => ({ tipo: 'O', q, op, how, ...x }),
  V = (q, buenas, malas, how) => ({ tipo: 'V', q, buenas, malas, how }),
  N = (q, unit, value, how, tol = 0) => ({ tipo: 'N', q, unit, value, tol, how }),
  W = (q, acepta, how) => ({ tipo: 'W', q, acepta, how }),
  S = (q, pasos, how) => ({ tipo: 'S', q, pasos, how }),
  P = (q, clave, how, vale = [clave]) => ({ tipo: 'P', q, clave, vale, how });
const ART_REF = ARTICULOS.filter(a => a.ref);
const C = CATALOGO,
  por = c => Object.keys(C).filter(k => C[k].clase === c),
  n = k => C[k].nombre;

/** Procesador a tope con un montaje dado, según el modelo. */
function calor({ disi = 'disi-purerock', pasta = 'justa', film = false, cruz = true, vent = 'CPU_FAN', sala = 21 } = {}) {
  const e = new Equipo({ placa: 'placa-b650m', cpu: 'cpu-7600', r1: 'ddr5-16', d: disi });
  Object.assign(e, { detalle: true, pulsera: true, sala });
  e.muevepalanca(true);
  e.pon('cpu', 'placa.CPU');
  e.muevepalanca(false);
  e.pon('r1', 'placa.A2', FONDO);
  if (!film) e.quitaplastico();
  if (pasta !== 'nada') e.ponpasta(pasta);
  e.montadisipador();
  for (const i of cruz ? [0, 2, 1, 3] : [0, 1, 2, 3]) e.aprieta(i);
  e.enchufaventilador(vent);
  return e.termica();
}
const canales = (a, b) => new Set([a[0], b[0]]).size,
  RAN = ['A1', 'A2', 'B1', 'B2'];

export const PLANTILLAS = [];
const pon = (idea, ...fs) => fs.forEach((f, i) => PLANTILLAS.push({ id: `${idea}.${i}`, idea, f }));

// ───── capítulo 1 ─────
pon(
  'seguridad',
  () =>
    S(
      'Ordena lo que haces antes de tocar una pieza.',
      ['Apagar el equipo', 'Desenchufar el cable', 'Ponerte la pulsera', 'Abrir y tocar'],
      'Apagar, desenchufar, pulsera. Y entonces se toca.',
    ),
  () =>
    O(
      'El equipo está apagado pero enchufado. ¿Se puede sacar una memoria?',
      [
        'No: a la placa le sigue llegando corriente',
        'Sí: apagado, por la placa no pasa corriente',
        'Sí, siempre que lleves puesta la pulsera',
        'No: al sacarla se borraría el sistema operativo',
      ],
      'Apagado no es desenchufado. La fuente mantiene una parte de la placa alimentada.',
    ),
  () =>
    W(
      '¿Qué te pones en la muñeca para no dañar las piezas con electricidad estática?',
      ['pulsera', 'pulsera antiestatica', 'pulsera antiestática', 'wrist strap', 'una pulsera'],
      'La pulsera antiestática, conectada a masa.',
    ),
  () =>
    V(
      '¿Qué ayuda a evitar daños por electricidad estática?',
      ['Pulsera conectada a masa', 'Coger las placas por los bordes', 'Guardar las piezas en su bolsa antiestática'],
      ['Soplar las piezas antes de montarlas', 'Trabajar sobre una alfombra gruesa'],
      'La alfombra y el roce la generan. Pulsera, bordes y bolsa la evitan.',
    ),
  () =>
    O(
      'Has tocado una memoria sin pulsera y funciona. ¿Qué significa?',
      [
        'Que esta vez ha habido suerte, nada más',
        'Que la estática no afecta a las memorias',
        'Que ya te habías descargado al tocar la mesa',
        'Que si funciona, no puede tener ningún daño',
      ],
      'Es un riesgo, no una certeza. Por eso se evita siempre.',
    ),
);
pon(
  'asentar',
  () => N('Una ranura con pestaña en cada punta. ¿Cuántos clics tienes que oír?', 'clics', 2, 'Uno por pestaña: dos.'),
  () =>
    O(
      'El equipo se enciende, los ventiladores giran y no hay imagen. Ayer limpiaste las memorias. ¿Qué miras primero?',
      [
        'Si las memorias tienen cerradas las pestañas',
        'Si la pasta térmica se ha secado con el polvo',
        'Si el disco de arranque sigue bien conectado',
        'Si la fuente da vatios de sobra para el equipo',
      ],
      'Lo último que se tocó es lo primero que se mira.',
    ),
  () =>
    O(
      'Una memoria no entra en la ranura. ¿Qué haces?',
      [
        'Sacarla y comparar la muesca y el tipo de las dos',
        'Apretar más fuerte, primero por un lado',
        'Probarla en otra ranura con más fuerza',
        'Darle la vuelta y apretar hasta que entre',
      ],
      'La muesca está para que no entre lo que no debe.',
    ),
  () =>
    S(
      'Ordena cómo se monta una memoria.',
      [
        'Abrir las pestañas de la ranura',
        'Hacer coincidir la muesca',
        'Apretar por los dos extremos',
        'Comprobar que las dos pestañas han cerrado',
      ],
      'Abrir, alinear, apretar y comprobar.',
    ),
  r => {
    const a = de(r, ['izquierda', 'derecha', 'de arriba', 'de abajo']);
    return O(
      `En una memoria, la pestaña ${a} no ha cerrado. ¿Cómo está?`,
      [
        'Mal: a medias no hace buen contacto',
        'Bien: con una cerrada ya queda sujeta',
        'Bien, mientras el equipo dé imagen',
        'Mal: esa ranura está rota y no se usa',
      ],
      'Si falta un clic, falta asentar.',
    );
  },
);
const LUZ = {
  CPU: ['el procesador o su cable de corriente', 'el procesador'],
  DRAM: ['la memoria y sus pestañas', 'la memoria'],
  VGA: ['la gráfica o la salida de imagen', 'la gráfica'],
  BOOT: ['el disco donde está el sistema', 'el arranque'],
};
pon(
  'luces',
  () => S('¿En qué orden comprueba la placa?', ['CPU', 'DRAM', 'VGA', 'BOOT'], 'CPU, memoria, imagen y arranque.'),
  r => {
    const k = de(r, Object.keys(LUZ));
    return O(
      `Se queda encendida la luz ${k}. ¿Por dónde empiezas a mirar?`,
      [
        'Por ' + LUZ[k][0],
        ...Object.keys(LUZ)
          .filter(x => x !== k)
          .slice(0, 3)
          .map(x => 'Por ' + LUZ[x][0]),
      ],
      `${k} señala ${LUZ[k][1]}.`,
    );
  },
  r => {
    const ks = Object.keys(LUZ),
      i = 1 + Math.floor(r() * 3);
    return O(
      `La luz que se queda encendida es ${ks[i]}. ¿Qué sabes de ${ks[i - 1]}?`,
      [
        'Que esa parte ya la ha pasado bien',
        'Que también falla, pero no se enciende',
        'Nada: el orden cambia en cada arranque',
        'Que todavía no la ha comprobado',
      ],
      `Comprueba en orden: si se para en ${ks[i]}, ${ks[i - 1]} ya estaba bien.`,
    );
  },
  () =>
    W(
      'El equipo no arranca y hay un módulo de memoria sin asentar. ¿Qué luz se queda encendida?',
      ['dram', 'la dram', 'luz dram', 'la de la memoria', 'memoria'],
      'DRAM es la de la memoria.',
    ),
  () =>
    O(
      'Tu placa enseña un código de dos cifras que no conoces. ¿Qué haces?',
      [
        'Buscarlo en el manual de esa placa',
        'Buscarlo en el manual del procesador',
        'Apagar y encender hasta que cambie',
        'Usar la lista de otra placa parecida',
      ],
      'Los códigos se consultan. Cambian de una marca a otra.',
    ),
);
const COD = [
  ['00', 'el procesador'],
  ['55', 'la memoria'],
  ['53', 'la memoria'],
  ['D6', 'la gráfica'],
  ['A2', 'el disco de arranque'],
];
const TABLA = 'Tabla del manual: 00, CPU · 53 y 55, Memory · D6, Graphics card · A0 y A2, Boot device · AA, System started.';
pon(
  'codigos',
  () =>
    V(
      '¿Qué es verdad de los códigos de dos cifras de una placa?',
      ['Se buscan en el manual de esa placa', 'Al encender pasan muchos seguidos', 'Alguno sale cuando todo va bien'],
      ['Son los grados del procesador', 'Son iguales en todas las marcas'],
      'Dicen en qué paso del arranque está la placa. Cada marca tiene su tabla, y no todos son averías.',
    ),
  () =>
    S(
      'La placa se queda en un código. Ordena lo que haces.',
      ['Apuntar el código fijo', 'Buscarlo en el manual', 'Apagar y desenchufar', 'Revisar la pieza que señala'],
      'Primero se lee y se busca. Para tocar, siempre apagado y desenchufado.',
    ),
  r => {
    const [c, p] = de(r, COD);
    return O(
      `${TABLA} Esa placa se queda en ${c}. ¿Por dónde empiezas a mirar?`,
      [
        'Por ' + p,
        ...['el procesador', 'la memoria', 'la gráfica', 'el disco de arranque', 'el ventilador de la caja']
          .filter(x => x !== p)
          .slice(0, 3)
          .map(x => 'Por ' + x),
      ],
      `${c} señala ${p}. Es por donde se empieza, no siempre lo que está roto.`,
    );
  },
  () =>
    O(
      'Al encender, el visor cambia de código muchas veces por segundo y luego se queda en uno. ¿Cuál apuntas?',
      [
        'El que se queda fijo al final',
        'El primero que sale de todos',
        'Todos los que pasen, sumados',
        'El más alto que hayas visto',
      ],
      'Los que pasan son pasos normales del arranque. El que se queda dice dónde se ha parado.',
    ),
  () =>
    O(
      'El equipo funciona, da imagen y el visor de una ROG Crosshair VIII Hero pone AA. ¿Qué haces?',
      [
        'Nada: el sistema ha arrancado bien',
        'Cambiar la pila de la placa, que está baja',
        'Asentar las memorias por si acaso',
        'Apagarlo ya, antes de que se estropee',
      ],
      'En esa placa, AA quiere decir que ha entrado el sistema operativo.',
    ),
  () =>
    O(
      'La placa de un cliente se queda en 55. Un vídeo de otra marca dice que 55 es el disco. ¿Qué haces?',
      [
        'Mirar la tabla del manual de su placa',
        'Hacer caso al vídeo, que es más nuevo',
        'Cambiar el disco y, si no, la memoria',
        'Esperar a que el código baje a 00',
      ],
      'Cada marca tiene su tabla. Vale la de la placa que tienes delante.',
    ),
  () =>
    W(
      `${TABLA} El visor se queda en 55. ¿Qué pieza revisas primero?`,
      ['memoria', 'la memoria', 'ram', 'la ram', 'las memorias', 'memoria ram', 'la memoria ram'],
      '55 señala la memoria: lo primero, mirar que las pestañas estén cerradas.',
    ),
);
const DESC = {
  ATX24: 'el conector que da corriente a la placa, de 24 pines',
  EPS: 'el conector de corriente del procesador, de 8 pines',
  CPU: 'donde va el procesador',
  CPU_FAN: 'donde se conecta el ventilador del procesador',
  M2: 'donde va un disco M.2',
  PCIE: 'donde va la tarjeta gráfica',
  PANEL: 'donde van el botón de encendido y las luces de la caja',
  SATA: 'donde se conecta un disco SATA',
};
pon(
  'plano',
  r => {
    const k = de(r, Object.keys(DESC));
    return P(`Señala en el plano ${DESC[k]}.`, k, `Es ${PLANO[k].en}.`);
  },
  r => {
    const k = de(r, Object.keys(DESC)),
      o = baraja(
        r,
        Object.keys(DESC).filter(x => x !== k),
      ).slice(0, 3);
    return O(
      `En el plano pone «${PLANO[k].en}». ¿Qué es?`,
      [k, ...o].map(x => DESC[x][0].toUpperCase() + DESC[x].slice(1)),
      `${PLANO[k].en}: ${DESC[k]}.`,
    );
  },
  () =>
    N(
      '¿Cuántos pines tiene el conector principal de corriente de una placa ATX?',
      'pines',
      24,
      'Veinticuatro, en dos filas de doce.',
    ),
  () =>
    W(
      '¿Cómo se llama en inglés el plano de la placa que viene en el manual?',
      ['layout', 'motherboard layout', 'the layout', 'board layout'],
      'Layout.',
    ),
  r => {
    const k = de(r, ['CPU_FAN', 'CHA_FAN']);
    return P(
      `El manual dice: «Connect the ${k === 'CPU_FAN' ? 'CPU cooler' : 'chassis'} fan here». Señálalo.`,
      k,
      `${k}. El otro es igual por fuera, pero no es ese.`,
    );
  },
);
const VOCAB = Object.values(IDEAS).flatMap(i => i.en);
pon(
  'ingles',
  r => {
    const [a, b] = de(r, VOCAB),
      o = [
        ...new Set(
          baraja(
            r,
            VOCAB.map(v => v[1]),
          ),
        ),
      ]
        .filter(x => x !== b)
        .slice(0, 3);
    return O(`En un manual, ¿qué significa «${a}»?`, [b, ...o], `«${a}»: ${b}.`);
  },
  r => {
    const [a, b] = de(
        r,
        VOCAB.filter(v => VOCAB.filter(w => w[1] === v[1]).length === 1),
      ),
      o = [
        ...new Set(
          baraja(
            r,
            VOCAB.map(v => v[0]),
          ),
        ),
      ]
        .filter(x => x !== a && VOCAB.find(v => v[0] === x)[1] !== b)
        .slice(0, 3);
    return O(`¿Cómo dice un manual en inglés «${b}»?`, [a, ...o], `«${b}» es «${a}».`);
  },
  r => {
    const [f, b, ...m] = de(r, [
      [
        'Keep the protective cap in place until the CPU is installed.',
        'No quitar la tapa hasta montar el procesador',
        'Quitar la tapa justo antes de montar el procesador',
        'Poner la tapa otra vez al montar el procesador',
        'Montar el procesador por encima de la tapa',
      ],
      [
        'Do not force the module.',
        'No hacer fuerza con el módulo',
        'No tocar el módulo al montarlo',
        'Hacer fuerza solo en el centro',
        'No usar ese módulo en esta placa',
      ],
      [
        'Remove the protective film before installation.',
        'Quitar la lámina antes de montar',
        'Quitar la lámina después de montar',
        'Poner la lámina antes de montar',
        'Montar sin tocar nunca la lámina',
      ],
      [
        'Install a standoff only where the board has a hole.',
        'Poner separador solo donde la placa tenga agujero',
        'Poner separador en todos los agujeros de la caja',
        'Poner separador donde la placa no tenga agujero',
        'Hacer un agujero donde falte un separador',
      ],
      [
        'With two modules, install them in A2 and B2.',
        'Con dos módulos, ponerlos en A2 y B2',
        'Con dos módulos, dejar libres A2 y B2',
        'Poner dos módulos en A2 y dos en B2',
        'Llenar A2 y B2 y luego poner dos más',
      ],
    ]);
    return O(`El manual dice: «${f}». ¿Qué hay que hacer?`, [b, ...m], b + '.');
  },
  r => {
    const [e, a, h] = de(r, [
      ['ranura', ['slot', 'a slot'], 'slot'],
      ['zócalo', ['socket', 'a socket'], 'socket'],
      ['separador', ['standoff', 'standoffs'], 'standoff'],
      ['ventilador', ['fan', 'a fan'], 'fan'],
      ['tornillo', ['screw', 'a screw', 'screws'], 'screw'],
    ]);
    return W(`Escribe en inglés de manual: ${e}.`, a, `Se dice «${h}».`);
  },
);
const EQ = r => ({
  p: de(r, por('placa')),
  c: de(r, por('cpu')),
  m: de(r, por('memoria')),
  k: de(r, por('chasis')),
  d: de(r, por('disipador')),
});
const QUE = {
  zocalo: 'El zócalo',
  memoria: 'El tipo de memoria',
  formato: 'El formato de la placa',
  alto: 'La altura del disipador',
};
pon(
  'compatibilidad',
  r => {
    // solo un motivo cada vez: o el tipo, o el tamaño
    let m, p, corto, tipo;
    do {
      m = de(r, por('memoria'));
      p = de(r, por('placa'));
      corto = C[m].encaja.startsWith('SO');
      tipo = !C[p].ofrece.A1.endsWith(C[m].gen);
    } while (corto && tipo);
    const op = [
        'Sí: coinciden el tipo y el tamaño',
        'No: el tipo de memoria no coincide',
        'No: ese módulo es de portátil',
        'Sí: por fuera todas son iguales',
      ],
      b = corto ? 2 : tipo ? 1 : 0;
    return O(
      `Placa con ranuras ${C[p].ofrece.A1.replace('DIMM-', '')} (DIMM). Módulo ${corto ? 'SO-DIMM' : 'DIMM'} ${C[m].gen}. ¿Va?`,
      [op[b], ...op.filter((_, i) => i !== b)],
      [
        'Mismo tipo y mismo tamaño.',
        `${C[m].gen} no entra en una ranura de otro tipo: la muesca está en otro sitio.`,
        'SO-DIMM es el módulo corto, de portátil. No entra.',
      ][b],
    );
  },
  r => {
    let e, c;
    do {
      e = EQ(r);
      c = choques(Object.values(e));
    } while (new Set(c.map(x => x.que)).size !== 1);
    const f = `Placa ${C[e.p].formato}, ${C[e.p].zocalo}, ${C[e.p].ofrece.A1.replace('DIMM-', '')} · procesador ${C[e.c].encaja} · memoria ${C[e.m].encaja.replace('-', ' ').replace('SODIMM', 'SO-DIMM')} · caja para ${C[e.k].formatos.join(', ')}, disipador hasta ${C[e.k].maxDisipador} mm · disipador de ${C[e.d].alto} mm`;
    return O(
      `${f}. ¿Qué choca?`,
      [
        QUE[c[0].que],
        ...Object.keys(QUE)
          .filter(q => q !== c[0].que)
          .map(q => QUE[q]),
      ],
      `${QUE[c[0].que]}: uno pide ${[c[0].pide].flat().join(', ')} y el otro ofrece ${[c[0].hay].flat().join(', ')}.`.replaceAll(
        'DIMM-',
        'DIMM ',
      ),
    );
  },
  r => {
    const c = de(r, por('cpu')),
      z = C[c].encaja;
    return O(
      `Un procesador ${z}. ¿Qué placa necesita?`,
      [
        `Una con zócalo ${z}`,
        `Una con zócalo ${z === 'AM4' ? 'AM5' : 'AM4'}`,
        'Una con zócalo LGA1700',
        'Cualquiera que sea ATX',
      ],
      `Procesador y placa llevan el mismo zócalo: ${z}.`,
    );
  },
  () =>
    V(
      '¿Qué hay que comprobar antes de abrir las cajas?',
      ['Zócalo de procesador y placa', 'Tipo de memoria', 'Altura del disipador y hueco de la caja'],
      ['Color de las memorias', 'Que todo sea de la misma marca'],
      'La marca y el color dan igual. El zócalo, el tipo y las medidas, no.',
    ),
  () =>
    O(
      'DDR4 y DDR5 tienen 288 contactos las dos. ¿Son intercambiables?',
      [
        'No: la muesca está en otro sitio',
        'Sí: tienen los mismos contactos',
        'Sí, pero la DDR5 iría más despacio',
        'No: la DDR5 es un módulo más corto',
      ],
      'Tener los mismos contactos no significa encajar.',
    ),
);
const PARES = [
  ['CT16G56C46U5', 'CT16G56C46S5', 'una es de sobremesa y la otra, de portátil'],
  ['90MB1BG0-M0EAY0', '90MB1BF0-M0EAY0', 'una trae wifi y la otra, no'],
  ['BK006', 'BK007', 'una es de color plata y la otra, negra'],
  ['100-100001015BOX', '100-000001015', 'una viene con disipador y la otra, no'],
];
pon(
  'referencia',
  r => {
    const [a, b, d] = de(r, PARES);
    return O(
      `Dos anuncios con el mismo título. Uno pone ${a} y el otro, ${b}. ¿Qué piensas?`,
      [
        'Que son dos versiones distintas',
        'Que es la misma en dos almacenes',
        'Que una es falsa, la más barata',
        'Que la tienda numera como quiere',
      ],
      `La referencia es del fabricante: si cambia, cambia la pieza. Aquí, ${d}.`,
    );
  },
  r => {
    const a = de(r, ART_REF);
    return W(
      `La etiqueta de una pieza rota dice: «${a.marca} · P/N: ${a.ref} · Made in Taiwan · S/N: 48${1000 + Math.floor(r() * 8999)}77». ¿Qué escribes en el buscador para pedir otra igual?`,
      [a.ref, a.marca + ' ' + a.ref],
      `El P/N: ${a.ref}. El S/N es el número de serie, y ese solo lo tiene la rota.`,
    );
  },
  () =>
    V(
      '¿Qué te dice con seguridad que dos tiendas venden la misma pieza?',
      ['Que coincide la referencia de fabricante', 'Que coincide el P/N de la caja'],
      ['Que coincide el código de la tienda', 'Que la foto es la misma', 'Que el título es parecido'],
      'El P/N es la referencia de fabricante. Las fotos se copian, y cada tienda tiene su código.',
    ),
  () =>
    S(
      'Tienes que cambiar una pieza rota por otra idéntica. Ordena los pasos.',
      [
        'Leer el P/N en la etiqueta',
        'Buscar ese P/N en la tienda',
        'Comparar la ficha letra a letra',
        'Repasar la cesta y pagar',
      ],
      'Primero la etiqueta y al final la cesta, por si han añadido algo.',
    ),
  () =>
    O(
      'En el título pone «para sobremesa» y en la ficha, «SO-DIMM». ¿Qué haces?',
      [
        'Buscar la referencia en la web del fabricante',
        'Fiarte del título, que es lo que se ve primero',
        'Pedirla: si no vale, será culpa de la tienda',
        'Mirar las opiniones y hacer caso a la mayoría',
      ],
      'Si no cuadran, decide el fabricante. SO-DIMM es de portátil.',
    ),
);
pon(
  'formato',
  r => {
    const k = de(r, por('chasis')),
      f = de(r, Object.keys(AGUJEROS)),
      ok = C[k].formatos.includes(f);
    return O(
      `Caja para ${C[k].formatos.join(', ')}. Placa ${f}. ¿Cabe?`,
      [
        ...(ok
          ? [`Sí: ${f} está en su lista`, `No: ${f} no está en su lista`]
          : [`No: ${f} no está en su lista`, `Sí: ${f} está en su lista`]),
        'Sí: el formato solo cambia el precio',
        'Depende de los vatios de la fuente',
      ],
      ok ? `${f} está en la lista de la caja.` : `${f} no está en la lista: es más grande que lo que admite.`,
    );
  },
  () => S('Ordena de más pequeña a más grande.', ['mini-ITX', 'micro-ATX', 'ATX'], '170 × 170, 244 × 244 y 305 × 244 mm.'),
  r => {
    const [f, a] = de(r, [
      ['ATX', '305 × 244 mm'],
      ['micro-ATX', '244 × 244 mm'],
      ['mini-ITX', '170 × 170 mm'],
    ]);
    return O(`Una placa mide ${a}. ¿Qué formato es?`, [f, ...Object.keys(AGUJEROS).filter(x => x !== f)], `${a} es ${f}.`);
  },
  () =>
    O(
      '¿Dónde se mira si una placa cabe en una caja?',
      [
        'En los formatos que admite la caja',
        'En el zócalo que lleva la placa',
        'En el número de ranuras de la placa',
        'En los vatios que da la fuente',
      ],
      'La ficha de la caja dice los formatos admitidos.',
    ),
  () => W('¿Qué formato de placa mide 170 × 170 mm?', ['mini-itx', 'mini itx', 'miniitx', 'itx'], 'mini-ITX.'),
);
pon(
  'holgura',
  r => {
    const h = 140 + Math.floor(r() * 9) * 5,
      d = h - 3 - Math.floor(r() * 25);
    return N(
      `La caja admite disipadores de hasta ${h} mm. El tuyo mide ${d}. ¿Cuánto sobra?`,
      'mm',
      h - d,
      `${h} − ${d} = ${h - d} mm.`,
    );
  },
  r => {
    const h = 300 + Math.floor(r() * 9) * 10,
      g = h + (r() < 0.5 ? 1 : -1) * (5 + Math.floor(r() * 30)),
      ok = g <= h;
    return O(
      `Hueco para gráfica: ${h} mm. La gráfica mide ${g}. ¿Cabe?`,
      [ok, !ok].flatMap(s => [0, 10].map(m => `${s ? 'Sí, sobran' : 'No, faltan'} ${Math.abs(h - g) + m} mm`)),
      `${h} − ${g} = ${h - g}. ${ok ? 'Positivo: cabe.' : 'Negativo: no cabe.'}`.replace('-', '−'),
    );
  },
  r => {
    const d = 120 + Math.floor(r() * 45),
      s = 5 + Math.floor(r() * 6);
    return N(
      `Tu disipador mide ${d} mm y quieres ${s} mm de holgura. ¿Qué altura mínima tiene que admitir la caja?`,
      'mm',
      d + s,
      `Al revés: ${d} + ${s} = ${d + s} mm.`,
    );
  },
  r => {
    const k = de(r, por('chasis')),
      h = C[k].maxDisipador,
      caben = por('disipador').filter(d => C[d].alto <= h),
      no = por('disipador').filter(d => C[d].alto > h);
    if (!caben.length || !no.length)
      return O(
        'La holgura sale negativa. ¿Qué significa?',
        ['Que la pieza no cabe', 'Que sobra ese sitio', 'Que la pieza va girada', 'Que se ha medido mal'],
        'Negativa: la pieza es más grande que el hueco.',
      );
    return V(
      `La caja admite hasta ${h} mm. ¿Qué disipadores caben?`,
      caben.map(d => `${n(d)} · ${C[d].alto} mm`),
      no.map(d => `${n(d)} · ${C[d].alto} mm`),
      `Caben los que miden ${h} mm o menos.`,
    );
  },
);
pon(
  'coste',
  r => {
    const L = baraja(r, Object.keys(C)).slice(0, 3);
    return N(
      `${L.map(k => `${n(k)}: ${C[k].precio} €`).join(' · ')}. ¿Cuánto suman?`,
      '€',
      coste(L),
      `${L.map(k => C[k].precio).join(' + ')} = ${coste(L)} €.`,
    );
  },
  r => {
    const t = 300 + Math.floor(r() * 40) * 10,
      g = t - 20 - Math.floor(r() * 90);
    return N(`Presupuesto: ${t} €. Llevas ${g}. ¿Cuánto queda?`, '€', t - g, `${t} − ${g} = ${t - g} €.`);
  },
  r => {
    const c = de(r, ['memoria', 'disipador', 'chasis']),
      [a, b] = baraja(r, por(c)),
      T = 400 + Math.floor(r() * 20) * 10;
    return N(
      `El total son ${T} €. Cambias ${n(a)} (${C[a].precio} €) por ${n(b)} (${C[b].precio} €). ¿Total nuevo?`,
      '€',
      T - C[a].precio + C[b].precio,
      `${T} − ${C[a].precio} + ${C[b].precio} = ${T - C[a].precio + C[b].precio} €.`,
    );
  },
  () =>
    O(
      'Dos disipadores caben y aguantan ese procesador. Uno cuesta 40 € y el otro 75. El presupuesto va justo. ¿Cuál justificas mejor?',
      [
        'El de 40: cumple lo que se pide',
        'El de 75: lo caro dura más años',
        'El de 75: si sobra, es que es mejor',
        'El de 40: lo barato siempre basta',
      ],
      'Se justifica lo que cumple, no lo que cuesta.',
    ),
);
pon(
  'separadores',
  () =>
    O(
      'Un equipo recién montado hace «clac» y se apaga al instante. ¿Qué sospechas?',
      [
        'Un separador que toca la placa por detrás',
        'Las dos memorias en el mismo canal',
        'Un disco que todavía no tiene sistema',
        'Un ventilador enchufado en el conector de la caja',
      ],
      'Es la protección de la fuente ante un cortocircuito.',
    ),
  r => {
    const f = de(r, ['ATX', 'mini-ITX']);
    return N(
      `Una placa ${f} tiene ${f === 'ATX' ? 'nueve' : 'cuatro'} agujeros. La bandeja trae ${f === 'ATX' ? 'diez' : 'seis'} separadores puestos debajo. ¿Cuántos quitas?`,
      'separadores',
      f === 'ATX' ? 1 : 2,
      'Los que no coinciden con ningún agujero.',
    );
  },
  () =>
    W(
      '¿Cómo se llama la pieza que separa la placa del metal de la caja?',
      ['separador', 'separadores', 'standoff', 'standoffs', 'un separador'],
      'Separador, en inglés standoff.',
    ),
  () =>
    O(
      'Tienes un separador que no cae en ningún agujero de la placa. ¿Qué haces?',
      [
        'Quitarlo antes de poner la placa',
        'Dejarlo: así la placa queda más firme',
        'Dejarlo, pero sin ponerle tornillo',
        'Taparlo con cinta y poner la placa',
      ],
      'El «por si acaso» es justo el problema.',
    ),
  () =>
    S(
      'Ordena cómo se monta la placa en la caja.',
      [
        'Comparar los agujeros de la placa con la bandeja',
        'Poner un separador en cada uno y quitar los que sobran',
        'Colocar la placa encima',
        'Atornillar sin apretar a tope hasta tenerlos todos',
      ],
      'Primero comparar. Con la placa puesta ya no se ven.',
    ),
);
pon(
  'roscas',
  () =>
    O(
      'Un tornillo entra en el separador, pero baila. ¿Qué pasa?',
      [
        'El tornillo es más fino que la rosca',
        'Al tornillo le falta media vuelta',
        'El separador está puesto del revés',
        'El tornillo es más largo de la cuenta',
      ],
      'Es un M3 en una rosca 6-32: más fino, entra y no sujeta.',
    ),
  r => {
    const [q, a] = de(r, [
      ['un disco duro de 3,5"', '6-32'],
      ['un SSD de 2,5"', 'M3'],
      ['un lector óptico', 'M3'],
      ['la fuente de alimentación', '6-32'],
    ]);
    return O(`¿Qué tornillo lleva normalmente ${q}?`, [a, a === 'M3' ? '6-32' : 'M3'], `Normalmente, ${a}.`);
  },
  () =>
    O(
      '¿Dónde se mira qué tornillo lleva la placa?',
      ['En el manual de la caja', 'En el manual de la placa', 'En el manual de la fuente', 'En la etiqueta de la memoria'],
      'Los separadores son de la caja, y su rosca también.',
    ),
  () =>
    O(
      'Un tornillo 6-32 no entra en una rosca. ¿Qué haces?',
      [
        'Parar: puede que la rosca sea M3',
        'Apretar: la rosca nueva va dura',
        'Girarlo al revés y luego apretar',
        'Engrasarlo y volver a intentarlo',
      ],
      'Forzarlo estropea la rosca.',
    ),
  () => W('De las dos roscas habituales, ¿cuál es la más fina?', ['m3', 'la m3', 'm 3'], 'M3.'),
);
pon(
  'doblecanal',
  r => {
    const [a, b] = baraja(r, RAN),
      d = canales(a, b) === 2;
    return O(
      `Dos memorias en ${a} y ${b}. ¿Cómo trabajan?`,
      [...(d ? ['Doble canal', 'Canal simple'] : ['Canal simple', 'Doble canal']), 'No arrancan', 'Cuatro canales'],
      d ? 'Una en cada letra: dos caminos.' : `Las dos en el canal ${a[0]}: se turnan.`,
    );
  },
  () =>
    V(
      '¿Qué parejas de ranuras dan doble canal?',
      ['A2 y B2', 'A1 y B1'],
      ['A1 y A2', 'B1 y B2'],
      'Letras distintas, canales distintos.',
    ),
  () =>
    P(
      'Tienes dos memorias. La primera va en A2. Señala dónde va la segunda según el manual.',
      'B2',
      'A2 y B2 es la pareja que recomienda.',
      ['B2'],
    ),
  () =>
    O(
      'Dos equipos iguales. Uno mide la mitad de ancho de banda. ¿Qué miras?',
      [
        'En qué ranuras de la placa están las memorias',
        'Si las dos memorias son de la misma marca',
        'Si la fuente da los vatios suficientes',
        'Cuántos grados marca cada procesador',
      ],
      'La mitad justa huele a canal simple.',
    ),
  () =>
    O(
      'Dos memorias en el mismo canal. ¿Arranca el equipo?',
      [
        'Sí, pero la memoria rinde la mitad',
        'No: la placa enciende la luz DRAM',
        'Sí, y rinde lo mismo que en dos canales',
        'No, salvo que sean de la misma marca',
      ],
      'Arranca sin quejarse. Por eso hay que medirlo.',
    ),
);
const VEL = [2666, 3200, 3600, 4800, 5600, 6000];
pon(
  'ancho',
  r => {
    const v = de(r, VEL),
      c = de(r, [1, 2]);
    return N(
      `Memoria a ${fmt(v, 0)} MT/s en ${c === 2 ? 'doble canal' : 'canal simple'}. ¿Cuántos GB/s?`,
      'GB/s',
      (v * 8 * c) / 1000,
      `${fmt(v, 0)} × 8 × ${c} ÷ 1.000 = ${fmt((v * 8 * c) / 1000, (v * 8 * c) % 1000 ? (((v * 8 * c) / 100) % 1 ? 2 : 1) : 0)} GB/s.`,
      0.006,
    );
  },
  r => {
    const v = de(r, VEL),
      c = de(r, [1, 2]),
      b = (v * 8 * c) / 1000;
    return O(
      `Con ${fmt(v, 0)} MT/s mide ${fmt(b, 1)} GB/s. ¿En qué modo está?`,
      [...(c === 1 ? ['Canal simple', 'Doble canal'] : ['Doble canal', 'Canal simple']), 'Cuatro canales', 'No se puede saber'],
      `${fmt(v, 0)} × 8 ÷ 1.000 = ${fmt((v * 8) / 1000, 1)} por canal. Mide ${c === 1 ? 'eso: un canal' : 'el doble: dos canales'}.`,
    );
  },
  r => {
    const v = de(r, VEL);
    return N(
      `Quieres ${fmt((v * 16) / 1000, 1)} GB/s en doble canal. ¿A cuántos MT/s tiene que ir la memoria?`,
      'MT/s',
      v,
      `Al revés: ${fmt((v * 16) / 1000, 1)} × 1.000 ÷ 8 ÷ 2 = ${fmt(v, 0)}.`,
      0.01,
    );
  },
  r => {
    const [a, b] = de(r, [
      [3200, 4800],
      [3600, 5600],
      [3200, 6000],
      [2666, 6000],
      [2666, 5600],
    ]);
    const x = (a * 16) / 1000,
      y = (b * 8) / 1000;
    return O(
      `¿Cuál tiene más ancho de banda? A: ${fmt(a, 0)} MT/s en doble canal. B: ${fmt(b, 0)} MT/s en canal simple.`,
      x > y ? ['A', 'B', 'Igual'] : ['B', 'A', 'Igual'],
      `A: ${fmt(x, 1)}. B: ${fmt(y, 1)} GB/s.`,
    );
  },
  () => N('En cada transferencia, ¿cuántos bytes lleva un canal de memoria?', 'bytes', 8, '64 bits, que son 8 bytes.'),
);
pon(
  'informe',
  () =>
    O(
      '¿Qué línea permite repetir el montaje?',
      [
        '«Memorias en A2 y B2, hasta los dos clics»',
        '«Memorias puestas con cuidado, y van bien»',
        '«Se montó toda la memoria según el manual»',
        '«Memoria instalada y comprobada, sin problemas»',
      ],
      'Dice dónde y hasta dónde.',
    ),
  () =>
    O(
      '¿Qué línea, además, explica el porqué?',
      [
        '«A2 y B2, para usar los dos canales»',
        '«A2 y B2, hasta oír los dos clics»',
        '«A2 y B2, como se ha hecho siempre»',
        '«A2 y B2, con la pulsera puesta y sin prisa»',
      ],
      'Qué, dónde y por qué.',
    ),
  () =>
    V(
      '¿Qué lleva un buen informe de montaje?',
      ['Modelo exacto de cada pieza', 'Medidas y temperaturas', 'Incidencias y cómo se resolvieron'],
      ['Una opinión sobre cada marca', 'La frase «todo funciona bien»'],
      '«Funciona» no es una medida.',
    ),
  () =>
    O(
      'Alguien sigue tu informe y le sale mal. ¿Qué es lo más probable?',
      [
        'Que diste algo por sabido y no lo escribiste',
        'Que no ha leído con atención',
        'Que sus piezas son peores',
        'Que le sobraba algún paso',
      ],
      'Lo que tú ya sabes es lo que se te olvida escribir.',
    ),
  () =>
    S(
      'Ordena los apartados de un informe de montaje.',
      ['Lista de piezas', 'Pasos del montaje', 'Medidas y pruebas', 'Conclusión'],
      'Qué tenías, qué hiciste, qué salió y qué opinas.',
    ),
);

// ───── capítulo 2 ─────
pon(
  'zocalo',
  () =>
    O(
      'En un zócalo LGA, ¿dónde están los pines?',
      ['En la placa', 'En el procesador', 'En el disipador', 'Mitad en cada uno'],
      'LGA: en la placa. PGA: en el procesador.',
    ),
  r => {
    const [z, t] = de(r, [
      ['AM4', 'PGA'],
      ['AM5', 'LGA'],
    ]);
    return O(
      `${z}: ¿LGA o PGA?`,
      [
        [t, t === 'LGA' ? 'la placa' : 'el procesador'],
        [t, t === 'LGA' ? 'el procesador' : 'la placa'],
        [t === 'LGA' ? 'PGA' : 'LGA', 'la placa'],
        [t === 'LGA' ? 'PGA' : 'LGA', 'el procesador'],
      ].map(([a, b]) => `${a}, con los pines en ${b}`),
      `${z} es ${t}: los pines van en ${t === 'LGA' ? 'la placa' : 'el procesador'}.`,
    );
  },
  () =>
    O(
      '¿Cuándo sale la tapa protectora del zócalo?',
      [
        'Al cerrar la palanca, con el procesador dentro',
        'Antes de levantar la palanca, para ver los pines',
        'Al abrir la palanca, para meter el procesador',
        'Después de montar el disipador y el ventilador',
      ],
      'Protege hasta el último momento.',
    ),
  () => W('Un procesador lleva los pines debajo. ¿Qué tipo de zócalo usa? (tres letras)', ['pga'], 'PGA.'),
  () =>
    V(
      '¿Qué puede estropear un zócalo LGA?',
      ['Tocar los contactos con el dedo', 'Pasar un trapo por dentro', 'Dejar caer el procesador de lado'],
      ['Dejar puesta la tapa protectora', 'Bajar la palanca con el procesador bien colocado'],
      'Los contactos son muelles finísimos.',
    ),
);
pon(
  'orientar',
  () =>
    S(
      'Ordena cómo se pone un procesador.',
      ['Levantar la palanca', 'Hacer coincidir los triángulos', 'Dejarlo caer sin apretar', 'Bajar la palanca'],
      'Sin fuerza en ningún paso, salvo la palanca.',
    ),
  () =>
    O(
      'El procesador no baja del todo. ¿Qué haces?',
      [
        'Levantarlo y mirar los triángulos',
        'Apretar un poco con los dos pulgares',
        'Bajar la palanca, que lo empuja',
        'Moverlo a los lados hasta que baje',
      ],
      'Si no cae solo, está girado o hay un pin torcido.',
    ),
  () =>
    W(
      '¿Qué forma tiene la marca que indica cómo va el procesador?',
      ['triangulo', 'triángulo', 'un triangulo', 'un triángulo', 'triangle'],
      'Un triángulo, en una esquina.',
    ),
  () => N('Un procesador cuadrado, ¿de cuántas formas entra bien?', 'forma', 1, 'De una sola.'),
);
pon(
  'pasta',
  () =>
    O(
      '¿Para qué sirve la pasta térmica?',
      [
        'Para rellenar los huecos de aire que quedan',
        'Para pegar el disipador y que no caiga',
        'Para enfriar el metal, porque es fría',
        'Para aislar el procesador del metal',
      ],
      'El aire aísla. La pasta conduce mejor.',
    ),
  () =>
    O(
      'Has puesto pasta de más. ¿Qué pasa con la temperatura?',
      ['Casi igual que con la justa', 'Sube mucho: la pasta aísla', 'Baja: cuanta más, mejor', 'Sube: el disipador no llega'],
      'Lo que sobra sale por los lados: ensucia, pero casi no cambia la temperatura.',
    ),
  () => {
    const p = calor({ pasta: 'poca' }).temp,
      j = calor().temp;
    return O(
      `Mismo equipo, dos montajes: ${j} °C y ${p} °C. ¿Cuál lleva poca pasta?`,
      [`El de ${p} °C`, `El de ${j} °C`, 'Los dos', 'Ninguno'],
      'Con poca quedan huecos de aire, y el calor sale peor.',
    );
  },
  () =>
    S(
      'Ordena cómo se cambia la pasta.',
      [
        'Quitar el disipador',
        'Limpiar la pasta vieja con alcohol',
        'Poner una gota como un guisante',
        'Montar y apretar en cruz',
      ],
      'Nunca se pone pasta nueva sobre vieja.',
    ),
  () =>
    W(
      '¿Con qué se limpia la pasta vieja?',
      ['alcohol', 'alcohol isopropilico', 'alcohol isopropílico', 'isopropilico', 'isopropílico', 'con alcohol'],
      'Con alcohol isopropílico y un paño que no suelte pelusa.',
    ),
);
pon(
  'plastico',
  () => {
    const f = calor({ film: true });
    return O(
      `Equipo nuevo. Ventilador girando, pasta bien puesta, y ${f.temp} °C en segundos. ¿Qué miras?`,
      [
        'Si la base del disipador conserva el plástico',
        'Si las memorias están en el mismo canal',
        'Si el TDP del procesador pasa de 65 vatios',
        'Si la caja necesita otro ventilador delante',
      ],
      'La lámina separa el metal del procesador.',
    );
  },
  () =>
    O(
      '«Remove film before use». ¿Dónde lo puedes leer?',
      [
        'En la base de un disipador nuevo',
        'En los contactos de una memoria',
        'En la bolsa antiestática de la placa',
        'En la tapa negra del zócalo',
      ],
      '«Quitar la lámina antes de usar».',
    ),
  () =>
    V(
      '¿Qué piezas suelen traer una lámina protectora que hay que quitar?',
      ['La base del disipador del procesador', 'El disipador del disco M.2'],
      ['Los contactos de la memoria', 'El conector de 24 pines'],
      'Las que tienen que tocar algo para sacar el calor.',
    ),
  () =>
    O(
      'Has montado el disipador y te das cuenta de que no quitaste el plástico. ¿Qué haces?',
      [
        'Desmontar, quitarlo y poner pasta nueva',
        'Desmontar, quitarlo y montar con la misma pasta',
        'Apretar más: así el calor pasa mejor',
        'Subir el ventilador y vigilar los grados',
      ],
      'No hay atajo: se desmonta.',
    ),
);
const ESQ = ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la derecha', 'abajo a la izquierda'];
pon(
  'cruz',
  r => {
    const i = Math.floor(r() * 4);
    return O(
      `Has apretado el tornillo de ${ESQ[i]}. ¿Cuál toca?`,
      [`El de ${ESQ[(i + 2) % 4]}`, `El de ${ESQ[(i + 1) % 4]}`, `El de ${ESQ[(i + 3) % 4]}`, 'El mismo, hasta que no gire'],
      'El de la esquina contraria.',
    );
  },
  () => {
    const t = calor({ cruz: false }).temp,
      j = calor().temp;
    return O(
      `Apretado en cruz, ${j} °C. Apretado primero un lado, ${t} °C. ¿Por qué?`,
      [
        'Al inclinarse, la base no toca entera',
        'Al apretar un lado, entra más aire',
        'La pasta se enfría antes de repartirse',
        'El ventilador queda más lejos del metal',
      ],
      'Un lado aprieta y el otro deja hueco.',
    );
  },
  () =>
    O(
      '¿Por qué se aprieta en cruz?',
      [
        'Para que el disipador baje recto y por igual',
        'Para que los tornillos no se aflojen',
        'Para que la pasta no toque la placa',
        'Para que el ventilador gire centrado',
      ],
      'Reparte la presión.',
    ),
  () =>
    W(
      'En inglés, «cross pattern». ¿Cómo hay que apretar?',
      ['en cruz', 'cruz', 'en forma de cruz', 'cruzado', 'en x', 'en diagonal'],
      'En cruz.',
    ),
);
pon(
  'cpufan',
  () => P('Señala dónde va el ventilador del disipador del procesador.', 'CPU_FAN', 'CPU_FAN. CHA_FAN es para los de la caja.'),
  () =>
    O(
      'Al arrancar sale «CPU Fan Error», pero el ventilador gira. ¿Qué pasa?',
      ['Está enchufado en CHA_FAN', 'Está puesto del revés', 'Le falta pasta térmica', 'Necesita más corriente de la fuente'],
      'La placa busca un ventilador en CPU_FAN y no lo encuentra.',
    ),
  () =>
    O(
      '¿Qué gana el ventilador en CPU_FAN?',
      [
        'Acelera si el procesador se calienta',
        'Recibe más corriente que en los otros',
        'Gira siempre a la velocidad máxima',
        'Enfría también las memorias y la caja',
      ],
      'La placa lo regula según el procesador.',
    ),
  () =>
    O(
      '¿En qué se diferencian CPU_FAN y CHA_FAN por fuera?',
      [
        'En el nombre impreso en la placa',
        'En que uno tiene cuatro pines y otro no',
        'En que uno encaja solo del revés',
        'En que CHA_FAN es bastante más ancho',
      ],
      'Son iguales. Manda el letrero.',
    ),
);
pon(
  'pegado',
  () =>
    S(
      'Un disipador lleva años puesto. Ordena cómo se quita.',
      [
        'Encender unos minutos para templar la pasta',
        'Apagar y desenchufar',
        'Soltar los tornillos y girar un poco a los lados',
        'Levantar despacio',
      ],
      'Templar, apagar, girar y levantar.',
    ),
  () =>
    O(
      '¿Por qué se gira antes de levantar?',
      [
        'Para despegar poco a poco la pasta seca',
        'Para aflojar los pines torcidos',
        'Para desenroscar el procesador',
        'Para que el metal se enfríe',
      ],
      'La pasta seca hace ventosa.',
    ),
  () =>
    O(
      '¿Con qué tipo es más fácil que el procesador salga pegado?',
      [
        'PGA: solo lo sujetan los pines',
        'LGA: no lo sujeta ningún marco',
        'LGA: lleva más pasta que PGA',
        'Con los dos pasa igual de fácil',
      ],
      'En LGA lo sujeta un marco de metal.',
    ),
  () =>
    O(
      'El procesador ha salido con un pin torcido. ¿Qué haces?',
      [
        'Enderezarlo despacio, una sola vez',
        'Montarlo: la palanca lo pondrá recto',
        'Doblarlo a los dos lados hasta que ceda',
        'Dejarlo: con más de mil, uno no importa',
      ],
      'Con algo de plástico fino. Si se dobla varias veces, se parte.',
    ),
);
pon(
  'subida',
  r => {
    const s = 10 + Math.floor(r() * 20),
      t = s + 30 + Math.floor(r() * 25);
    return N(`Marca ${t} °C y en la habitación hay ${s}. ¿Cuánto sube?`, '°C', t - s, `${t} − ${s} = ${t - s} °C.`);
  },
  r => {
    const d = 36 + Math.floor(r() * 12),
      s1 = 10 + Math.floor(r() * 6),
      s2 = s1 + 8 + Math.floor(r() * 6),
      k = de(r, [0, 0, 6]);
    return O(
      `Equipo A: ${s1 + d} °C, sala a ${s1}. Equipo B: ${s2 + d + k} °C, sala a ${s2}. ¿Cuál saca mejor el calor?`,
      k ? ['A', 'B', 'Igual'] : ['Igual', 'A', 'B'],
      `A sube ${d}. B sube ${d + k}.`,
    );
  },
  r => {
    const d = 35 + Math.floor(r() * 15),
      s = 28 + Math.floor(r() * 7);
    return N(
      `En invierno sube ${d} °C sobre la sala. En agosto la sala está a ${s}. ¿Qué marcará?`,
      '°C',
      s + d,
      `Al revés: ${s} + ${d} = ${s + d} °C.`,
    );
  },
  () =>
    O(
      '¿Por qué se resta la temperatura de la sala?',
      [
        'Para comparar equipos que están en sitios distintos',
        'Porque el sensor suma la de la sala por error',
        'Para saber cuántos vatios gasta el equipo',
        'Porque el límite del procesador es sin sala',
      ],
      'El mismo montaje marca más en un sitio más caliente.',
    ),
);
pon(
  'porvatio',
  r => {
    const w = 60 + Math.floor(r() * 9) * 10,
      k = de(r, [0.3, 0.4, 0.5, 0.6]);
    return N(
      `Gasta ${w} W y su disipador tiene ${fmt(k, 1)} °C/W en total. ¿Cuántos grados sube?`,
      '°C',
      w * k,
      `${w} × ${fmt(k, 1)} = ${fmt(w * k, (w * k) % 1 ? 1 : 0)} °C.`,
      0.01,
    );
  },
  r => {
    const w = de(r, [80, 100, 120]),
      k = de(r, [0.35, 0.45, 0.55]);
    return N(
      `Sube ${fmt(w * k, (w * k) % 1 ? 1 : 0)} °C gastando ${w} W. ¿Cuántos °C por vatio?`,
      '°C/W',
      k,
      `${fmt(w * k, 1)} ÷ ${w} = ${fmt(k, 2)}.`,
      0.02,
    );
  },
  r => {
    const k = de(r, [0.4, 0.5]),
      m = de(r, [40, 50, 60]);
    return N(
      `Quieres que no suba más de ${m} °C. El conjunto tiene ${fmt(k, 1)} °C/W. ¿Cuántos vatios puede gastar como mucho?`,
      'W',
      m / k,
      `Al revés: ${m} ÷ ${fmt(k, 1)} = ${m / k} W.`,
      0.01,
    );
  },
  r => {
    const [a, b] = baraja(r, [de(r, [0.3, 0.36, 0.4]), de(r, [0.5, 0.62, 0.7])]),
      m = Math.min(a, b);
    return O(
      `Dos disipadores: ${fmt(a, 2)} y ${fmt(b, 2)} °C/W. ¿Cuál enfría mejor?`,
      [`El de ${fmt(m, 2)}`, `El de ${fmt(Math.max(a, b), 2)}`, 'Los dos igual', 'No se puede saber'],
      'Menos grados por cada vatio es mejor.',
    );
  },
  () =>
    O(
      'Un procesador pone «TDP 65 W» y mides 88 W a tope. ¿Está roto?',
      [
        'No: el TDP no es el consumo máximo',
        'Sí: nunca debe pasar de sus 65 W',
        'No: los 23 de más son del ventilador',
        'Sí: tiene el disipador mal puesto',
      ],
      'El fabricante permite gastar más durante un rato, o siempre.',
    ),
);
pon(
  'freno',
  r => {
    const L = [calor(), calor({ film: true })],
      g = r() < 0.5 ? 1 : 0,
      [a, b] = g ? L : [L[1], L[0]];
    return O(
      `A: ${a.temp} °C, ${a.vatios} W, ${a.rend} %. B: ${b.temp} °C, ${b.vatios} W, ${b.rend} %. ¿Cuál se está frenando?`,
      [g ? 'B' : 'A', g ? 'A' : 'B', 'Los dos', 'Ninguno'],
      'Temperatura en el límite, menos vatios y menos rendimiento.',
    );
  },
  () =>
    O(
      'Al llegar a su temperatura límite, ¿qué hace el procesador?',
      [
        'Baja su potencia, y por eso rinde menos',
        'Se apaga para no estropearse',
        'Sigue igual hasta que se quema',
        'Sube el ventilador y no pierde nada',
      ],
      'Se protege solo. Se llama throttling.',
    ),
  () =>
    V(
      '¿Qué puede hacer que un procesador se frene?',
      ['El plástico de la base sin quitar', 'El ventilador parado', 'Un disipador pequeño para sus vatios'],
      ['Un poco de pasta de más', 'Una sala más fría de lo normal'],
      'Todo lo que impide que salga el calor.',
    ),
  () =>
    W(
      '¿Cómo se llama en inglés que el procesador se frene por calor? (una palabra)',
      ['throttling', 'thermal throttling', 'throttle'],
      'Throttling.',
    ),
  () =>
    O(
      'El rendimiento es bajo y la temperatura, normal. ¿Es por calor?',
      [
        'No: sin llegar al límite, no se frena',
        'Sí: frenarse es lo que la mantiene normal',
        'Sí: el calor baja siempre el rendimiento',
        'No: el calor solo afecta a la gráfica',
      ],
      'Si no llega al límite, no se frena por calor.',
    ),
);

// ───── un tercer formato para las que solo tenían dos ─────
const mas = (idea, ...fs) => fs.forEach((f, i) => PLANTILLAS.push({ id: `${idea}.x${i}`, idea, f }));
mas('ingles', () =>
  V(
    'En un manual, ¿qué palabras avisan de un peligro?',
    ['Caution', 'Warning'],
    ['Layout', 'Step', 'Install'],
    'Caution: precaución. Warning: advertencia. Esas frases se leen enteras.',
  ),
);
mas('compatibilidad', () =>
  W('Procesador y placa tienen que tener el mismo… (una palabra)', ['zócalo', 'zocalo', 'socket'], 'El mismo zócalo.'),
);
mas('coste', () =>
  V(
    '¿Qué lleva un presupuesto de verdad?',
    ['El modelo exacto de cada pieza', 'El precio de cada una', 'El total'],
    ['El color de cada caja', 'Lo que pesa cada pieza'],
    'Modelo, precio y total. Si no, nadie puede comprobarlo.',
  ),
);
mas('roscas', () =>
  V(
    '¿Qué suele llevar tornillos M3?',
    ['Un SSD de 2,5"', 'Un lector óptico'],
    ['La fuente de alimentación', 'Un disco de 3,5"'],
    'La fuente y los discos grandes, 6-32.',
  ),
);
mas('ancho', r => {
  const L = baraja(r, [
    [3200, 1],
    [4800, 1],
    [3200, 2],
    [6000, 1],
    [5600, 2],
    [2666, 2],
  ])
    .slice(0, 3)
    .sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  return S(
    'Ordena de menos a más ancho de banda.',
    L.map(([v, c]) => `${fmt(v, 0)} MT/s, ${c === 2 ? 'doble canal' : 'un canal'}`),
    L.map(([v, c]) => fmt((v * c * 8) / 1000, 1)).join(' < ') + ' GB/s.',
  );
});
mas('plastico', () =>
  S(
    'Dejaste el plástico puesto. Ordena cómo se arregla.',
    ['Apagar y desenchufar', 'Quitar el disipador', 'Despegar la lámina y limpiar la pasta', 'Pasta nueva y volver a montar'],
    'La pasta se cambia siempre que se levanta el disipador.',
  ),
);
mas('cruz', () =>
  V(
    'El disipador ha quedado torcido. ¿Qué puedes notar?',
    ['Más temperatura de la que toca', 'Pasta que asoma solo por un lado'],
    ['La memoria pasa a canal simple', 'El equipo se apaga al instante'],
    'Aprieta por un lado y deja hueco por el otro.',
  ),
);
mas('cpufan', () =>
  W('Escribe el nombre del conector para el ventilador del procesador.', ['cpu_fan', 'cpu fan', 'cpufan', 'cpu-fan'], 'CPU_FAN.'),
);
mas('pegado', () =>
  V(
    'Vas a quitar un disipador viejo. ¿Qué ayuda?',
    ['Que la pasta esté templada', 'Girarlo un poco a los lados'],
    ['Tirar fuerte hacia arriba', 'Hacer palanca con un destornillador'],
    'Templar y girar. Nunca tirones.',
  ),
);
mas('subida', r => {
  const L = baraja(r, [34, 38, 42, 46, 50])
    .slice(0, 3)
    .sort((a, b) => a - b)
    .map((d, i) => [d, [24, 12, 18][i]]);
  return S(
    'Ordena de mejor a peor montaje.',
    L.map(([d, s]) => `${d + s} °C con la sala a ${s}`),
    `Suben ${L.map(l => l[0]).join(', ')} °C. Menos subida, mejor.`,
  );
});
mas('porvatio', () =>
  V(
    '¿Qué hace que suban los °C por vatio?',
    ['Poca pasta', 'El ventilador parado', 'El plástico de la base'],
    ['Una habitación más caliente', 'Un poco de pasta de más'],
    'La sala cambia la temperatura, pero no los grados por vatio.',
  ),
);
