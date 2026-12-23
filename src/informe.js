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

// ───── montar el disipador siguiendo un informe ─────
/** Lo que hace quien no lo sabe, dato a dato. Lo dice siempre. */
export const DISIPADOR_SIN = {
  plastico: { hace: 'deja el plástico', dice: 'La base venía con una lámina muy brillante. No ponía nada, así que ahí sigue.' },
  cantidad: { hace: 'pone poca', dice: 'De la pasta ponía «un poco». He puesto un poco. Muy poco.' },
  cruz: { hace: 'aprieta en círculo', dice: 'Los tornillos los he apretado seguidos, en el sentido del reloj. Por orden.' },
  conector: { hace: 'usa CHA_FAN', dice: 'El cable del ventilador lo he puesto en el primer conector que he visto.' },
};
export const lineaDisipador = ({ plastico = false, cantidad = false, cruz = false, conector = false } = {}) => ({
  que: 'disipador',
  plastico,
  cantidad,
  cruz,
  conector,
});
/** Monta disipador y ventilador en un equipo con el procesador puesto. Devuelve lo que ha tenido que suponer. */
export function sigueDisipador(e, l) {
  e.enchufa(false);
  if (e.disipador.en) e.desmontadisipador();
  if (e.pasta !== 'nada') e.limpiapasta();
  if (l.plastico && e.plastico) e.quitaplastico();
  e.ponpasta(l.cantidad ? 'justa' : 'poca');
  e.montadisipador();
  for (const i of l.cruz ? [0, 2, 1, 3] : [0, 1, 2, 3]) e.aprieta(i);
  e.enchufaventilador(l.conector ? 'CPU_FAN' : 'CHA_FAN');
  e.enchufa(true);
  e.pulsa();
  return { supone: Object.keys(DISIPADOR_SIN).filter(k => !l[k]) };
}
