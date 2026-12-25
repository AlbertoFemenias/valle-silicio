// Vecinos, capítulos y la lista de misiones. Cada capítulo vive en src/capitulos/: aquí solo se juntan.
import { NIVELES1 } from './capitulos/c1.js';
import { NIVELES2 } from './capitulos/c2.js';

/** Ficha de cada vecino. El id es el de su muñeco (models.js), su cara (cabezas.js) y su sitio (town.js): viene de la base y no se ve nunca.
 *  hace: su afición · vive: dónde encontrarle · uno: lo que apuntas al conocerle · dos: lo que añades después de ayudarle (tras la misión «tras», o tras su juego). */
export const CAST = {
  amparo: {
    name: 'Reme',
    role: 'lleva la tienda y enseña el oficio',
    color: '#b5563f',
    hace: 'Guarda los manuales de todo el valle',
    vive: 'Se Arregla',
    uno: 'Abrió la tienda con un destornillador prestado. Aún lo guarda y aún no lo ha devuelto. Apunta todo en fichas de cartón.',
    dos: 'Paga lo que apuesta. El café era bueno.',
    tras: '2.2',
  },
  nerea: {
    name: 'Nerea',
    role: 'hace el parte del tiempo',
    color: '#2f6fbf',
    hace: 'Un modelo propio para predecir la nieve',
    vive: 'El refugio, arriba del todo',
    uno: 'Subió al refugio para un invierno y lleva cuatro. Habla con la estufa. Dice que la estufa empezó.',
    dos: 'Sabe hacer señales con la luz. Dos veces, despacio: es para mí.',
    tras: '2.4',
  },
  hertha: {
    name: 'Hedy',
    role: 'la voz de la radio',
    color: '#8d6bd1',
    hace: 'Graba los sonidos del valle',
    vive: 'La radio',
    uno: 'Conoce a la gente por cómo anda. A mí me oyó llegar antes de verme.',
    dos: 'Le da a la manivela sin quejarse. Bueno, quejándose.',
    tras: '2.4',
  },
  walter: {
    name: 'Tino',
    role: 'inventor (dice él)',
    color: '#4f8f5b',
    hace: 'Robots caseros. El del gallinero tiene opiniones',
    vive: 'El taller',
    uno: 'Tiene once inventos empezados. El robot del gallinero es el número siete.',
    dos: 'Ya no pone cosas «por si acaso». Casi nunca. Hay un bulto bajo una lona del que no quiere hablar.',
    tras: '1.4',
  },
  julia: {
    name: 'Margarita',
    role: 'panadera',
    color: '#e59a2f',
    hace: 'Dibuja a píxeles, y luego lo hornea',
    vive: 'La panadería',
    uno: 'Dibuja a las cinco, mientras sube el pan. No se lo enseña a nadie.',
    dos: 'Me ha dado una galleta con un dibujo. No ha dicho de quién era. No hacía falta.',
    tras: '1.3',
  },
  celsa: {
    name: 'Jaime',
    role: 'cafetería',
    color: '#a05a3c',
    hace: 'Nada con ordenadores. Que conste',
    vive: 'La cafetería',
    uno: 'No le gustan los ordenadores y le gusta que se lo pregunten.',
    dos: 'La pizarra del tiempo acierta siempre. Dice que mira por la ventana.',
    tras: '2.3',
  },
  omar: {
    name: 'Lino',
    role: 'juega y hace directos',
    color: '#3f7fd8',
    hace: 'Juegos y directos',
    vive: 'Los recreativos',
    uno: 'Tiene 23 seguidores y se sabe el nombre de todos.',
    dos: 'Me ha puesto en su lista de mejores marcas. En letra pequeña.',
    juego: 'arcade',
  },
  pascual: {
    name: 'Ángela',
    role: 'maestra',
    color: '#7a6bb0',
    hace: 'Programa juegos con su clase',
    vive: 'La escuela',
    uno: 'Dio clase a medio pueblo. Todavía corrige los carteles.',
    dos: 'Tira las bolas de nieve con efecto. Nadie me había avisado.',
    juego: 'nieve',
  },
  farah: { name: 'Gracia', role: 'enfermera', color: '#3aa6a0', hace: 'Fotografía el cielo de noche', vive: 'La clínica' },
  candela: { name: 'Ada', role: 'lleva el cine', color: '#a8475c', hace: 'Restaura películas del pueblo', vive: 'El cine' },
  kelvin: { name: 'Claudio', role: 'barbero', color: '#5b7ea8', hace: 'Modela peinados en 3D', vive: 'La barbería' },
  becky: {
    name: 'Radia',
    role: 'gasolinera y reparto',
    color: '#d98a2f',
    hace: 'Mapas en 3D con su dron',
    vive: 'La gasolinera',
  },
  simon: { name: 'Simón', role: 'lleva el bazar', color: '#7a4fb5', hace: 'Música con consolas viejas', vive: 'El bazar' },
  bruno: { name: 'Bruno', role: 'vende TodoListo', color: '#c9702e', hace: 'Dice que nada', vive: 'Una furgoneta' },
};
/** Desde qué misión hecha se conoce a cada vecino. */
export const CONOCES = {
  amparo: '1.1',
  hertha: '1.2',
  nerea: '1.2',
  julia: '1.3',
  walter: '1.4',
  pascual: '2.1',
  omar: '2.2',
  celsa: '2.3',
};

/** noche: el capítulo ocurre de noche. nieve: cuánta hay (0 a 1). rotulo: lo que sale en la tarjeta de arriba a la izquierda. */
export const CHAPTERS = [
  null,
  { id: 1, title: 'Las piezas arriba, los manuales abajo', rotulo: 'Capítulo 1', nieve: 0.45 },
  { id: 2, title: 'El calor', rotulo: 'Capítulo 2', nieve: 0.85 },
];
export const CAPS = CHAPTERS.filter(Boolean);
/** Lo que viene, para que se vea hacia dónde va la historia. */
export const PRONTO = [
  [3, 'Lo que se guarda', 'Discos M.2, SATA y de 3,5". Leer si un disco se muere y copiar a tiempo. Portátil y mini PC.'],
  [4, 'Todo dentro', 'El montaje completo y su orden. Fuente, gráfica, panel frontal, refrigeración líquida, aire y cables.'],
  [5, 'Antes del sistema', 'La UEFI: perfiles de memoria, arranque, ventiladores, borrado de CMOS y actualizar la BIOS.'],
  [6, 'Mide antes de opinar', 'Pruebas de rendimiento y diagnóstico. Qué número dice que algo está mal montado.'],
  [7, 'Se corre la voz', 'Todo mezclado, con varias averías a la vez.'],
  [8, 'Se arregla', 'Elegir con presupuesto, montar, comprobar y defender un equipo entero.'],
];
export const LEVELS = [...NIVELES1, ...NIVELES2];

/** Juegos de la historia: se juega una vez y se sigue, salga como salga. tras: misión que los trae. */
export const JUEGOS = [
  {
    id: 'gallinas',
    tras: '1.4',
    at: 'gallinero',
    t: 'Fuga de gallinas',
    p: 'El robot de Tino ha abierto el gallinero, en la granja. Ayúdale a meterlas.',
    marca: ['Tino', 3],
  },
  {
    id: 'nieve',
    tras: '2.2',
    at: 'cartel',
    t: 'Bolas de nieve',
    p: 'La clase de Ángela te espera en la plaza. Vienen con munición.',
    marca: ['Ángela', 20],
  },
  {
    id: 'arcade',
    tras: '2.4',
    at: 'omar',
    t: 'La recreativa',
    p: 'Lino te reta en su salón. Una partida.',
    marca: ['Lino', 400],
  },
];
