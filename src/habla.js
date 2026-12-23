// Une el guion (guion.js) con las misiones y sabe leer sus líneas. Sin navegador: lo usan también las pruebas.
import { MISIONES, MENSAJES } from './guion.js';

/** Le pone a una misión lo que se dice en ella. datos: lo que va entre llaves en el texto. */
export function habla(l, x, datos = {}) {
  const pon = L => L?.map(q => (Array.isArray(q) ? [q[0], q[1].replace(/\{(\w+)\}/g, (_, k) => datos[k]), ...q.slice(2)] : q)),
    G = MISIONES[l.id];
  Object.assign(l, x, { intro: pon(G.intro), end: pon(G.end) });
  if (G.say.length !== l.stages.length)
    throw Error(`guion.js, ${l.id}: ${G.say.length} grupos de frases para ${l.stages.length} etapas`);
  l.stages.forEach((s, i) => (s.say = pon(G.say[i])));
}
export const escribe = C => C.forEach(c => Object.assign(c, MENSAJES[c.id]));

/** Todas las líneas posibles, con las respuestas incluidas y sin las condiciones. dice: lo que se supone contestado. */
export const llana = (L, dice = {}) =>
  (L || []).flatMap(q =>
    typeof q === 'function'
      ? llana([q({ dice, name: 'Ana' })].filter(Boolean), dice)
      : q.tu
        ? q.tu.flatMap(([t, r]) => [['tu', t], ...llana(r, dice)])
        : [q],
  );
