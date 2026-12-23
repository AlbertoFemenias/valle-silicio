// Plantillas de preguntas. Cada una fabrica una pregunta nueva con la semilla que se le da, y las técnicas las resuelve el modelo.
//   O: una respuesta (la primera de la lista es la buena) · V: varias · N: número · W: una palabra · S: ordenar · P: señalar en el plano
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
      ['No: a la placa le sigue llegando corriente', 'Sí: apagado es apagado', 'Sí, si se hace deprisa'],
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
      ['Que esta vez no ha pasado nada', 'Que la pulsera no sirve', 'Que esa memoria es a prueba de estática'],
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
        'Si las dos memorias tienen las pestañas cerradas',
        'Si el monitor es compatible con la memoria',
        'Si la pasta térmica está seca',
      ],
      'Lo último que se tocó es lo primero que se mira.',
    ),
  () =>
    O(
      'Una memoria no entra en la ranura. ¿Qué haces?',
      ['Sacarla y comprobar la muesca y el tipo', 'Apretar más fuerte', 'Limar un poco la muesca'],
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
      ['Mal: a medias no hace buen contacto', 'Bien: con una sobra', 'Bien, si el equipo está tumbado'],
      'Si falta un clic, falta asentar.',
    );
  },
);
const LUZ = {
  CPU: ['el procesador o su cable de corriente', 'el procesador'],
  DRAM: ['la memoria', 'la memoria'],
  VGA: ['la gráfica o la salida de imagen', 'la gráfica'],
  BOOT: ['el disco de arranque', 'el arranque'],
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
      ['Que esa parte la ha pasado bien', 'Que también está mal', 'Nada: el orden es al azar'],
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
      ['Buscarlo en el manual de esa placa', 'Memorizar la lista completa', 'Cambiar la fuente por si acaso'],
      'Los códigos se consultan. Cambian de una marca a otra.',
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
        'Dejar la tapa puesta hasta que el procesador esté montado',
        'Quitar la tapa antes de montar el procesador',
        'Poner la tapa encima del procesador',
      ],
      ['Do not force the module.', 'No forzar el módulo', 'Apretar el módulo con fuerza', 'No usar ese módulo'],
      [
        'Remove the protective film before installation.',
        'Quitar la lámina antes de montar',
        'Poner la lámina antes de montar',
        'Quitar la lámina después de montar',
      ],
      [
        'Install a standoff only where the board has a hole.',
        'Poner separador solo donde la placa tenga agujero',
        'Poner separador en todos los agujeros de la caja',
        'Hacer un agujero donde haya separador',
      ],
      [
        'With two modules, install them in A2 and B2.',
        'Con dos módulos, ponerlos en A2 y B2',
        'Poner dos módulos en A2 y dos en B2',
        'No usar A2 y B2 a la vez',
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
    const m = de(r, por('memoria')),
      p = de(r, por('placa')),
      ok = !choques([m, p]).length;
    return O(
      `Placa con ranuras ${C[p].ofrece.A1.replace('DIMM-', '')} (DIMM). Módulo ${m.startsWith('so') ? 'SO-DIMM' : 'DIMM'} ${C[m].gen}. ¿Va?`,
      ok ? ['Sí', 'No'] : ['No', 'Sí'],
      ok
        ? 'Mismo tipo y mismo tamaño.'
        : C[m].encaja.startsWith('SO')
          ? 'SO-DIMM es el módulo corto, de portátil. No entra.'
          : `${C[m].gen} no entra en una ranura de otro tipo: la muesca está en otro sitio.`,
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
      [`Una con zócalo ${z}`, `Cualquiera ATX`, `Una con zócalo ${z === 'AM4' ? 'AM5' : 'AM4'}`],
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
        'No: la muesca está en otro sitio y trabajan con otra tensión',
        'Sí: tienen los mismos contactos',
        'Sí, pero más despacio',
      ],
      'Tener los mismos contactos no significa encajar.',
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
      ok ? ['Sí', 'No'] : ['No', 'Sí'],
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
      ['En la lista de formatos que admite la caja', 'En el peso de la placa', 'En los vatios de la fuente'],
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
      ok ? [`Sí, sobran ${h - g} mm`, `No, faltan ${h - g} mm`] : [`No, faltan ${g - h} mm`, `Sí, sobran ${g - h} mm`],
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
        ['Que no cabe', 'Que sobra sitio', 'Que hay que girar la pieza'],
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
      ['El de 40: cumple lo que se pide', 'El de 75: lo caro siempre rinde', 'Ninguno: mejor sin disipador'],
      'Se justifica lo que cumple, no lo que cuesta.',
    ),
);
pon(
  'separadores',
  () =>
    O(
      'Un equipo recién montado hace «clac» y se apaga al instante. ¿Qué sospechas?',
      ['Un separador donde la placa no tiene agujero', 'La memoria en canal simple', 'Falta el sistema operativo'],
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
      ['Quitarlo', 'Dejarlo por si acaso', 'Doblarlo para que no toque'],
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
      ['Es M3 y la rosca es 6-32', 'Falta apretarlo más', 'Es normal en las placas'],
      'M3 es más fino: entra y no sujeta.',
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
      ['En el manual de la caja', 'En el manual de la memoria', 'Se prueba con fuerza'],
      'Los separadores son de la caja, y su rosca también.',
    ),
  () =>
    O(
      'Un tornillo 6-32 no entra en una rosca. ¿Qué haces?',
      ['Parar: seguramente la rosca es M3', 'Forzarlo: ya hará camino', 'Ponerle aceite'],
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
      d ? ['Doble canal', 'Canal simple'] : ['Canal simple', 'Doble canal'],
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
      ['En qué ranuras están las memorias', 'El color de las memorias', 'La temperatura de la sala'],
      'La mitad justa huele a canal simple.',
    ),
  () =>
    O(
      'Dos memorias en el mismo canal. ¿Arranca el equipo?',
      ['Sí, pero va más lento', 'No, se apaga', 'Sí, y va igual'],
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
      b = (v * 8) / 1000;
    return O(
      `Con ${fmt(v, 0)} MT/s mide ${fmt(b, 1)} GB/s. ¿En qué modo está?`,
      ['Canal simple', 'Doble canal'],
      `${fmt(v, 0)} × 8 ÷ 1.000 = ${fmt(b, 1)}: un solo canal.`,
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
    ]);
    const x = (a * 16) / 1000,
      y = (b * 8) / 1000;
    return O(
      `¿Cuál tiene más ancho de banda? A: ${fmt(a, 0)} MT/s en doble canal. B: ${fmt(b, 0)} MT/s en canal simple.`,
      x > y ? ['A', 'B'] : ['B', 'A'],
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
      ['«Memorias en A2 y B2, hasta los dos clics»', '«Se montó la memoria correctamente»', '«Memoria instalada sin problemas»'],
      'Dice dónde y hasta dónde.',
    ),
  () =>
    O(
      '¿Qué línea, además, explica el porqué?',
      ['«A2 y B2, para doble canal (manual, apartado de memoria)»', '«A2 y B2»', '«Donde siempre»'],
      'Qué, dónde y por qué.',
    ),
  () =>
    V(
      '¿Qué lleva un buen informe de montaje?',
      ['Modelo exacto de cada pieza', 'Medidas y temperaturas', 'Incidencias y cómo se resolvieron'],
      ['Lo que costó encontrar aparcamiento', 'Solo que «funciona»'],
      '«Funciona» no es una medida.',
    ),
  () =>
    O(
      'Alguien sigue tu informe y le sale mal. ¿Qué es lo más probable?',
      ['Que diste algo por sabido', 'Que no sabe leer', 'Que su equipo está roto'],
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
      ['En la placa', 'En el procesador', 'En el disipador'],
      'LGA: en la placa. PGA: en el procesador.',
    ),
  r => {
    const [z, t] = de(r, [
      ['AM4', 'PGA'],
      ['AM5', 'LGA'],
    ]);
    return O(
      `${z}: ¿LGA o PGA?`,
      [t, t === 'LGA' ? 'PGA' : 'LGA'],
      `${z} es ${t}: los pines van en ${t === 'LGA' ? 'la placa' : 'el procesador'}.`,
    );
  },
  () =>
    O(
      '¿Cuándo sale la tapa protectora del zócalo?',
      ['Al cerrar la palanca con el procesador dentro', 'Antes de abrir la palanca', 'Después de poner el disipador'],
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
      ['Levantarlo y mirar el triángulo', 'Apretar con el pulgar', 'Bajar la palanca para que lo empuje'],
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
      ['Para rellenar los huecos de aire', 'Para pegar el disipador', 'Para enfriar: es fría'],
      'El aire aísla. La pasta conduce mejor.',
    ),
  () =>
    O(
      'Has puesto pasta de más. ¿Qué pasa con la temperatura?',
      ['Casi nada: el problema es la suciedad', 'Sube veinte grados', 'Baja mucho'],
      'Lo que sobra sale por los lados.',
    ),
  () => {
    const p = calor({ pasta: 'poca' }).temp,
      j = calor().temp;
    return O(
      `Mismo equipo, dos montajes: ${j} °C y ${p} °C. ¿Cuál lleva poca pasta?`,
      [`El de ${p} °C`, `El de ${j} °C`],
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
      ['Si quedó el plástico de la base del disipador', 'Si la memoria está en doble canal', 'Si el monitor está encendido'],
      'La lámina separa el metal del procesador.',
    );
  },
  () =>
    O(
      '«Remove film before use». ¿Dónde lo puedes leer?',
      ['En la base de un disipador nuevo', 'En una ranura de memoria', 'En el botón de encendido'],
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
      ['Desmontar, quitarlo, limpiar y poner pasta nueva', 'Subir la velocidad del ventilador', 'Dejarlo: se derrite solo'],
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
      [`El de ${ESQ[(i + 2) % 4]}`, `El de ${ESQ[(i + 1) % 4]}`, `El de ${ESQ[(i + 3) % 4]}`],
      'El de la esquina contraria.',
    );
  },
  () => {
    const t = calor({ cruz: false }).temp,
      j = calor().temp;
    return O(
      `Apretado en cruz, ${j} °C. Apretado primero un lado, ${t} °C. ¿Por qué?`,
      ['Quedó inclinado y no toca igual en toda la base', 'El ventilador gira al revés', 'La pasta era de otra marca'],
      'Un lado aprieta y el otro deja hueco.',
    );
  },
  () =>
    O(
      '¿Por qué se aprieta en cruz?',
      ['Para que el disipador baje recto', 'Para gastar menos tornillos', 'Para que suene menos'],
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
      ['Está conectado en CHA_FAN', 'La memoria está mal', 'El procesador es muy nuevo'],
      'La placa busca un ventilador en CPU_FAN y no lo encuentra.',
    ),
  () =>
    O(
      '¿Qué gana el ventilador en CPU_FAN?',
      ['Se acelera cuando sube la temperatura del procesador', 'Recibe más corriente', 'No hace ruido nunca'],
      'La placa lo regula según el procesador.',
    ),
  () =>
    O(
      '¿En qué se diferencian CPU_FAN y CHA_FAN por fuera?',
      ['En el nombre impreso', 'En el número de pines', 'En el color, siempre'],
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
      ['Para despegar la pasta seca', 'Para desenroscar el procesador', 'Para enfriar el metal'],
      'La pasta seca hace ventosa.',
    ),
  () =>
    O(
      '¿Con qué tipo es más fácil que el procesador salga pegado?',
      ['PGA (AM4)', 'LGA (AM5)', 'Con los dos igual'],
      'En LGA lo sujeta un marco de metal.',
    ),
  () =>
    O(
      'El procesador ha salido con un pin torcido. ¿Qué haces?',
      ['Enderezarlo despacio con algo de plástico fino', 'Montarlo igual: ya se colocará', 'Cortarlo'],
      'Una vez y despacio. Si se dobla dos veces, se parte.',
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
      ['Para comparar montajes en sitios distintos', 'Porque el termómetro suma de más', 'Para que salga un número más bonito'],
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
  () =>
    O(
      'Dos disipadores: 0,36 y 0,62 °C/W. ¿Cuál enfría mejor?',
      ['El de 0,36', 'El de 0,62'],
      'Menos grados por cada vatio es mejor.',
    ),
  () =>
    O(
      'Un procesador pone «TDP 65 W» y mides 88 W a tope. ¿Está roto?',
      ['No: el TDP no es el consumo máximo', 'Sí: nunca puede pasar de 65', 'Sí, si es nuevo'],
      'El fabricante permite gastar más durante un rato, o siempre.',
    ),
);
pon(
  'freno',
  () => {
    const a = calor(),
      b = calor({ film: true });
    return O(
      `A: ${a.temp} °C, ${a.vatios} W, ${a.rend} %. B: ${b.temp} °C, ${b.vatios} W, ${b.rend} %. ¿Cuál se está frenando?`,
      ['B', 'A', 'Ninguno'],
      'Temperatura en el límite, menos vatios y menos rendimiento.',
    );
  },
  () =>
    O(
      'Al llegar a su temperatura límite, ¿qué hace el procesador?',
      ['Baja su potencia y rinde menos', 'Se apaga siempre', 'Sigue igual hasta quemarse'],
      'Se protege solo. Se llama throttling.',
    ),
  () =>
    V(
      '¿Qué puede hacer que un procesador se frene?',
      ['El plástico de la base sin quitar', 'El ventilador parado', 'Un disipador pequeño para sus vatios'],
      ['Un poco de pasta de más', 'La sala fría'],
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
      ['No: hay que buscar otra causa', 'Sí, siempre', 'Sí, si hace frío'],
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
    ['Solo el total', '«Un ordenador bueno»'],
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
