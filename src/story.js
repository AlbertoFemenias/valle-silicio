// Lo que no es de ninguna misión: portada, llegada, charla suelta y finales. La trama está en src/capitulos/.
/** Quien acompaña y da pistas. */
export const GUIA = 'amparo';
export const PORTADA =
  'Un pueblo donde todo el mundo tiene un proyecto. Una tienda que busca quien se quede con las llaves. Y una luz, muy arriba.';
/** Llegada en tren: [milisegundo, texto]. */
export const LLEGADA = [
  [600, 'El último tren de la tarde. Huele a nieve.'],
  [4600, 'Un mes a prueba en una tienda que se llama «Se Arregla».'],
];
/** Fin de lo que hay construido por ahora. */
export const FINAL = [
  'Aquí arriba vuelve a haber una luz.',
  'Y ahora hay dos equipos gemelos: uno en la tienda y otro en la montaña.',
  'Falta casi todo por montar.',
];

/** Lo que dice cada vecino si le hablas sin tener nada pendiente con él. Una lista por capítulo. */
export const CHARLA = {
  amparo: {
    1: ['Lo que no se apunta, se olvida.', 'Mi destornillador es prestado. Desde hace treinta y cinco años.'],
    2: ['El calor siempre gana si le dejas.', '¿TodoListo? Un nombre muy valiente.'],
  },
  walter: {
    1: ['Esto lo tengo controlado.', 'Bajo la lona no hay nada. No mires.'],
    2: ['El robot ha aprendido a pedir perdón. Yo no se lo he enseñado.', 'Lo de la lona ya tiene… no, nada.'],
  },
  julia: {
    1: ['Hoy hay cruasanes. Y galletas. Las galletas las ha hecho… alguien.'],
    2: ['¿Las galletas? Ni idea de quién las dibuja. Qué bien dibuja, ¿no?'],
  },
  farah: {
    1: ['¿Has desayunado?', 'Esta noche habrá buen cielo. O nieve. Una de las dos.'],
    2: ['Abrígate. Lo digo como enfermera y como persona que va a tener guardia.'],
  },
  hertha: {
    1: ['Shhh. ¿Lo oyes? Yo tampoco. Es precioso.'],
    2: ['Con nieve, el valle suena más bajito. Es como si le pusieran una manta.'],
  },
  omar: {
    1: ['Dentro de un rato hago directo. Si te pasas, somos veinticuatro.'],
    2: ['Mi madre dice que quién ve esto. Alguien lo ve, mamá.'],
  },
  cine: {
    1: ['Hoy ponemos una de 1998. No es una película. Es el pueblo.'],
    2: ['Vino una persona. Le puse la película igual.'],
  },
  barberia: {
    1: ['Siéntate. ¿Lo de siempre? Claro, si no has venido nunca. Pues lo de nunca.'],
    2: ['Con este frío, el pelo se corta solo. No, no es verdad. Pero sonaba bien.'],
  },
  gasolinera: {
    1: ['¿Adónde vas? Da igual: hay tres caminos y el bueno no sale en el mapa.'],
    2: ['El camino del puerto está cortado. Lo he sobrevolado. Es muy bonito y no se puede pasar.'],
  },
  cafeteria: { 1: ['¿Café? Bien. ¿Ordenadores? No.'], 2: ['La pizarra es para mirar, no para tocar.'] },
  escuela: {
    1: ['El aula está vacía. Llevo quince años pidiendo ordenadores. Tengo las cartas. Corregidas.'],
    2: ['¿Y cómo lo sabes?'],
  },
  bazar: { 1: ['Todo universal. Todo.'], 2: ['Todo universal. Menos eso. Y eso.'] },
  bruno: { 2: ['¡Hola! TodoListo: lo enchufas y listo. ¿Dentro? Dentro hay… un ordenador.'] },
};
/** Lo que se lee al mirar un sitio sin vecino. */
export const MIRAR = {
  cuadro: 'El gato duerme encima. Abre un ojo y lo cierra.',
  farola: 'Una farola. Desde aquí se ve la montaña entera.',
  caseta: 'Una caseta cerrada. Dentro se oye un ventilador.',
  cartel: 'El cartel del pueblo: «La Muestra. Cada cual enseña lo suyo. Este año se vota quién equipa el aula».',
  deposito: 'El depósito de agua. Alguien ha pintado un gato a píxeles.',
};
