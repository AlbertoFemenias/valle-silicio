// El informe: lo que quien juega decide contar. Y lo que hace con él alguien que no estaba delante.
import { MEDIAS, FONDO } from './equipo.js';

/** Línea sobre la memoria. Lo que no se dice, no está: ranuras (cuáles), fondo (hasta que cierren las pestañas), por (de dónde sale). */
export const lineaMemoria = ({ ranuras = null, fondo = false, por = null } = {}) => ({ que: 'memoria', ranuras, fondo, por });

/** ¿Permite repetir el montaje? ¿Se entiende por qué? No puntúa la redacción: mira qué datos hay. */
export function calidad(l) {
  const falta = ['ranuras', 'fondo'].filter(k => !l[k]);
  return { repetible: !falta.length, justificada: !!l.por, falta };
}

/** Lo razonable para quien no lo sabe. Una sola vez por dato, y siempre se dice en voz alta. */
const SIN_DECIR = {
  ranuras: e => Object.keys(e.placa.canales), // «las dos primeras»
};
/** Alguien monta las memorias siguiendo la línea. Devuelve los datos que tuvo que suponer. */
export function sigue(equipo, linea) {
  const supone = [],
    ranuras = linea.ranuras || (supone.push('ranuras'), SIN_DECIR.ranuras(equipo));
  if (!linea.fondo) supone.push('fondo');
  const e = equipo;
  e.enchufa(false);
  for (const p of e.memorias()) e.quita(p.id);
  e.clase('memoria').forEach((p, i) => {
    if (ranuras[i]) e.pon(p.id, `${e.placa.id}.${ranuras[i]}`, linea.fondo ? FONDO : MEDIAS);
  });
  e.enchufa(true);
  e.pulsa();
  return { supone };
}

/** Lo que se le puede preguntar por radio. Cada respuesta es una lectura del modelo, nunca un guion. */
export const PREGUNTAS = {
  pantalla: e => e.lecturas().estado,
  luz: e => e.lecturas().luz || 'ninguna',
  ancho: e => e.lecturas().memoria?.ancho ?? 'no se ve',
  ranuras: e =>
    e
      .memorias()
      .map(p => p.en.split('.')[1])
      .sort()
      .join(' y '),
  pestanas: e => (e.memorias().every(p => p.asiento === FONDO) ? 'cerradas' : 'abiertas'),
};
