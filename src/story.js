// La trama. Cada misión existe porque la historia la necesita:
//   at: sitio (town.js) · why: para qué sirve · intro: antes · end: después, en la calle · clue: lo que se descubre
// Una línea es [quién, texto]. «narr» es la voz del narrador. La última línea del intro se dice ya delante del laboratorio.

/** Quien acompaña y da pistas. */
export const GUIA = 'amparo';
export const PORTADA = 'Texto de portada: de qué va la historia, en una o dos frases.';
/** Llegada en tren: [milisegundo, texto]. */
export const LLEGADA = [
  [600, 'Llegas al pueblo en el último tren de la tarde.'],
  [4600, 'Aquí empieza tu historia. Este texto es provisional.'],
];
export const FINAL = ['Aquí va el final.', 'El pueblo entero está en el muelle.', 'Enhorabuena.'];

export const STORY = {
  0.1: {
    at: 'amparo',
    why: 'Es la primera misión de ejemplo.',
    intro: [
      ['amparo', 'Hola. Soy Amparo. Esta escena es un ejemplo: cuéntalo a tu manera.'],
      ['amparo', 'Tienes una placa y dos memorias. Móntalas.'],
    ],
    end: [['amparo', 'Buen trabajo. Apúntalo en la libreta y contesta el móvil.']],
    clue: { t: 'Un equipo puede encender y aun así estar mal montado.' },
  },
  0.2: {
    at: 'cafeteria',
    why: 'El ordenador de la cafetería va lento y Celsa ha encontrado una memoria en un cajón.',
    intro: [
      ['celsa', 'He encontrado esta memoria en un cajón. Más es mejor, ¿no?'],
      ['amparo', 'Depende. Vamos a ver qué admite la placa.'],
    ],
    clue: { t: 'No todas las memorias valen para todas las placas.' },
  },
};

/** Lo que dice cada vecino si le hablas sin tener nada pendiente con él. */
export const CHARLA = {
  amparo: ['Lo que no se apunta, se olvida.'],
  walter: ['Yo también arreglo cosas. A veces.'],
  julia: ['Hoy hay cruasanes.'],
  farah: ['¿Has desayunado?'],
  hertha: ['Estás escuchando la radio del valle.'],
  omar: ['Dentro de un rato hago directo.'],
};
/** Lo que se lee al mirar un sitio sin vecino. */
export const MIRAR = {
  cuadro: 'El gato duerme encima. Abre un ojo y lo cierra.',
  farola: 'Una farola.',
  caseta: 'Una caseta cerrada.',
  cartel: 'El cartel del pueblo.',
};
