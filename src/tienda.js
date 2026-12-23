// PcCumpunentes: la tienda en línea del valle. Es inventada y es una broma; las piezas y sus referencias de fabricante (ref) son reales,
// comprobadas en la web del fabricante o en dos vendedores (docs/diseno.md, Fuentes). Precios, códigos de tienda y opiniones son de mentira.
// Sin dibujo: lo usan también las pruebas.
//   m: ficha del catálogo · ref: referencia de fabricante · t: título de la tienda (puede liar; la referencia, no) · x: datos que se añaden o cambian en la ficha
import { CATALOGO, FORMATOS } from './catalogo.js';

const A = (id, m, marca, ref, t, precio, op, x = {}) => ({
  id,
  m,
  marca,
  ref,
  t,
  precio,
  op,
  ...x,
  clase: x.clase || CATALOGO[m].clase,
});
export const ARTICULOS = [
  // ── placas
  A('b650m', 'placa-b650m', 'ASUS', '90MB1BG0-M0EAY0', 'ASUS TUF GAMING B650M-PLUS', 150, [
    5,
    '«Muy bonita. La tengo puesta en el salón. Sin ordenador.»',
  ]),
  A(
    'b650mw',
    'placa-b650m',
    'ASUS',
    '90MB1BF0-M0EAY0',
    'ASUS TUF GAMING B650M-PLUS WIFI',
    168,
    [4, '«La wifi va muy bien. En casa no tenemos internet.»'],
    {
      mas: [['Wifi', 'Wi-Fi 6']],
    },
  ),
  A('b550m', 'placa-b550m', 'ASUS', '90MB14A0-M0EAY0', 'ASUS TUF GAMING B550M-PLUS', 105, [
    5,
    '«Buscaba la B650 y pedí esta. Un cinco baila en cualquier sitio.»',
  ]),
  A('b550', 'placa-b550', 'ASUS', '90MB14G0-M0EAY0', 'ASUS TUF GAMING B550-PLUS', 125, [
    3,
    '«No cabe en mi caja. Tres estrellas a la caja.»',
  ]),
  // ── procesadores
  A(
    'r7600',
    'cpu-7600',
    'AMD',
    '100-100001015BOX',
    'AMD Ryzen 5 7600',
    185,
    [5, '«Pequeño. Venía un ventilador de regalo, creo.»'],
    {
      mas: [['Presentación', 'En caja (BOX), con disipador']],
      trae: true,
    },
  ),
  A('r7600t', 'cpu-7600', 'AMD', '100-000001015', 'AMD Ryzen 5 7600', 176, [2, '«Ha venido solo. Pero solo, solo.»'], {
    mas: [['Presentación', 'A granel (tray), sin disipador']],
  }),
  A(
    'r5600g',
    'cpu-5600g',
    'AMD',
    '100-100000252BOX',
    'AMD Ryzen 5 5600G',
    120,
    [4, '«La G es de “ganga”. Me lo ha dicho mi cuñado.»'],
    {
      mas: [['Presentación', 'En caja (BOX), con disipador']],
      trae: true,
    },
  ),
  // ── memorias
  A('u5', 'ddr5-16', 'Crucial', 'CT16G56C46U5', 'Crucial DDR5-5600 16 GB', 55, [5, '«Recuerda todo. Un poco rencorosa.»']),
  A('s5', 'so-ddr5-16', 'Crucial', 'CT16G56C46S5', 'Crucial DDR5-5600 16 GB', 52, [
    1,
    '«Es más corta que la foto. La foto era de otra.»',
  ]),
  A(
    'u5k',
    'ddr5-16',
    'Crucial',
    'CT2K16G56C46U5',
    'Crucial DDR5-5600 32 GB (2 × 16 GB)',
    108,
    [5, '«Vienen dos. Ya no están solas.»'],
    {
      gb: 32,
      mas: [['Contenido', 'Dos módulos de 16 GB']],
    },
  ),
  A('k8', 'ddr4-8', 'Kingston', 'KF432C16BB/8', 'Kingston FURY Beast 8 GB', 22, [4, '«Una bestia. Mansa.»']),
  A('k16', 'ddr4-16', 'Kingston', 'KF432C16BB1/16', 'Kingston FURY Beast 16 GB', 38, [5, '«El doble de bestia.»']),
  A(
    'tera',
    null,
    'Marca buena',
    null,
    'MEMORIA RAM 1 TERA ULTRA TURBO DDR9 (envío desde muy lejos)',
    9,
    [5, '«Aún no ha llegado. La pedí en otoño. De otro año.»'],
    {
      clase: 'memoria',
      datos: [
        ['Tipo', 'Todos'],
        ['Capacidad', 'Mucha'],
        ['Velocidad', 'Bastante'],
      ],
    },
  ),
  // ── cajas
  A('q300l', 'caja-q300l', 'Cooler Master', 'MCB-Q300L-KANN-S00', 'Cooler Master MasterBox Q300L', 55, [
    5,
    '«Buena caja. Llegó dentro de otra caja, que también estaba bien.»',
  ]),
  A('nr200', 'caja-nr200', 'Cooler Master', 'MCB-NR200-KNNN-S00', 'Cooler Master MasterBox NR200', 80, [
    5,
    '«Cabe de todo.» (Compra no verificada)',
  ]),
  A('c4000', 'caja-4000d', 'Corsair', 'CC-9011200-WW', 'Corsair 4000D Airflow', 95, [4, '«Enorme. El gato, encantado.»'], {
    mas: [['Color', 'Negro']],
  }),
  A('c4000w', 'caja-4000d', 'Corsair', 'CC-9011201-WW', 'Corsair 4000D Airflow', 97, [4, '«Blanca. Dos días.»'], {
    mas: [['Color', 'Blanco']],
  }),
  // ── disipadores
  A(
    'pr2',
    'disi-purerock',
    'be quiet!',
    'BK006',
    'be quiet! Pure Rock 2',
    40,
    [5, '«Tan silencioso que lo he devuelto por si no funcionaba.»'],
    { mas: [['Color', 'Plata']] },
  ),
  A(
    'pr2n',
    'disi-purerock',
    'be quiet!',
    'BK007',
    'be quiet! Pure Rock 2',
    43,
    [5, '«Negro como mi salón a las diez de la noche.»'],
    { mas: [['Color', 'Negro']] },
  ),
  A('drp5', 'disi-darkrock', 'be quiet!', 'BK036', 'be quiet! Dark Rock Pro 5', 80, [5, '«He tenido que mudarme.»'], {
    mas: [['Color', 'Negro']],
  }),
];
export const ART = Object.fromEntries(ARTICULOS.map(a => [a.id, a]));
/** Código que le pone la tienda. No sirve en ningún otro sitio: es la trampa de copiar el que no es. */
export const codigo = a => 'PCC-' + (40000 + ARTICULOS.indexOf(a) * 137);
export const SEGURO = { t: 'Seguro antimigas + ampliación de garantía a siete vidas', precio: 15 };
export const CLASES = {
  placa: 'Placas base',
  cpu: 'Procesadores',
  memoria: 'Memorias',
  chasis: 'Cajas',
  disipador: 'Disipadores',
};

/** La ficha técnica de un artículo, tal y como la enseña la tienda. */
export function datos(a) {
  if (a.datos) return a.datos;
  const d = CATALOGO[a.m];
  return [
    ...{
      placa: () => [
        ['Zócalo', d.zocalo],
        ['Memoria', d.ofrece.A1.replace('DIMM-', '') + ' (DIMM)'],
        ['Formato', `${d.formato}, ${FORMATOS[d.formato].alto} × ${FORMATOS[d.formato].ancho} mm`],
      ],
      cpu: () => [
        ['Zócalo', d.encaja],
        ['TDP', d.tdp + ' W'],
      ],
      memoria: () => [
        ['Tipo', d.gen],
        ['Formato', d.encaja.startsWith('SO') ? 'SO-DIMM' : 'DIMM'],
        ['Capacidad', (a.gb || d.gb) + ' GB'],
        ['Velocidad', d.mts.toLocaleString('es-ES') + ' MT/s'],
      ],
      chasis: () => [
        ['Placas', d.formatos.join(', ')],
        ['Disipador, hasta', d.maxDisipador + ' mm'],
        ['Gráfica, hasta', d.maxGrafica + ' mm'],
      ],
      disipador: () => [
        ['Zócalos', d.zocalos.join(', ')],
        ['Altura', d.alto + ' mm'],
      ],
    }[d.clase](),
    ...(a.mas || []),
  ];
}
const liso = s =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
/** Busca por nombre, referencia, código de tienda o dato. Da igual con guiones, espacios o mayúsculas. */
export const busca = (q, clase) => {
  const P = q.trim().split(/\s+/).map(liso).filter(Boolean);
  return ARTICULOS.filter(a => {
    if (clase && a.clase !== clase) return false;
    const h = [a.t, a.marca, a.ref || '', codigo(a), CLASES[a.clase], ...datos(a).map(d => d[1])].map(liso).join('|');
    return P.every(p => h.includes(p));
  });
};
export const SINREF = 'Ese anuncio no pone referencia de fabricante. Sin ella no sabes qué te van a mandar.';

/** Encargar una sola pieza, idéntica a otra: s.pide es el artículo. seguro: si se ha dejado puesta la casilla. */
export const ENCARGO = {
  encarga: {
    f: (l, id, seguro) => {
      const a = ART[id],
        b = ART[l.cur?.pide];
      if (!a || !b) return { ok: false, motivo: 'nada' };
      if (!a.ref) return { ok: false, motivo: 'mal', texto: SINREF };
      if (a !== b)
        return {
          ok: false,
          motivo: 'mal',
          texto: `Has pedido la ${a.ref} y hacía falta la ${b.ref}. Se parecen, pero no es la misma pieza.`,
        };
      if (seguro)
        return {
          ok: false,
          motivo: 'mal',
          texto: `La pieza es esa, pero te han colado ${SEGURO.precio} € de seguro. Repasa la cesta antes de pagar.`,
        };
      l.d.encargo = id;
      return { ok: true };
    },
    h: l => l.d.encargo === l.cur?.pide,
    t: l => `Busca «${ART[l.cur?.pide]?.ref}» en la tienda, quita lo que no hayas pedido y compra.`,
  },
};
