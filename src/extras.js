// Ejercicios de la libreta y mensajes del móvil. Los dos son obligatorios, y por eso tienen que ser variados y venir a cuento.
const pick = (r, a) => a[Math.floor(r() * a.length)];
/** Uno por misión. Devuelve { q, options, good, how } o { q, unit, value, tol, how }. Cambia con la semilla para poder repetirlo. */
export const EXERCISES = {
  0.1: r => {
    const [a, b] = pick(r, [
        ['A1', 'A2'],
        ['B1', 'B2'],
        ['A2', 'B2'],
        ['A1', 'B1'],
      ]),
      d = a[0] !== b[0];
    return {
      q: `Un equipo tiene las memorias en ${a} y ${b}. ¿En qué modo trabajan?`,
      options: ['Canal simple', 'Doble canal'],
      good: d ? 1 : 0,
      how: d ? 'Están en canales distintos, A y B: doble canal.' : `Las dos están en el canal ${a[0]}: canal simple.`,
    };
  },
  0.2: r => {
    const d = pick(r, ['DDR4', 'DDR5']);
    return {
      q: `La placa dice «${d} only». ¿Qué memoria compras?`,
      options: ['DDR4', 'DDR5', 'Cualquiera de las dos'],
      good: d === 'DDR4' ? 0 : 1,
      how: `«Only» es «solo»: ${d} y ninguna otra.`,
    };
  },
};
/** before: misión que no empieza hasta contestar. gen: la pregunta. bye: lo que responde al acertar. */
export const CHATS = [
  {
    id: 'm1',
    before: '0.2',
    who: 'celsa',
    text: ['¡Hola! El ordenador de la cafetería va a pedales.', 'Tiene 2 memorias de 8 GB y he visto otra de 16 en un cajón.'],
    gen: () => ({
      q: '¿Cuánta memoria tiene ahora el ordenador?',
      unit: 'GB',
      value: 16,
      tol: 0,
      how: 'Dos de 8: 2 × 8 = 16 GB.',
    }),
    bye: 'Pues eso. Pásate cuando puedas y lo vemos.',
  },
];
/** Generador pseudoaleatorio con semilla. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
