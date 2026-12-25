// La partida: qué se guarda, cómo se limpia y cómo viaja en un fichero de un ordenador a otro. Sin navegador: se prueba en Node.
// Un fichero lo puede abrir cualquiera con cualquier editor, así que de él solo se acepta lo que tiene la forma esperada.
import { CLAVE } from './config.js';

export const VERSION = 2;
/** Una chispa de las de antes, en bytes. Solo sirve para pasar partidas antiguas. */
const CHISPA = 64;
const MAX = 2 ** 50;

export const nueva = () => ({
  v: VERSION,
  name: '',
  done: {},
  seals: {},
  chats: {},
  first: {},
  jobs: {},
  rides: 0,
  mono: 0, // el monopatín
  sabe: {}, // lo que se domina de cada idea
  exa: {}, // mejor nota de cada examen
  dice: {}, // lo que has contestado en las conversaciones
  inf: {}, // informes escritos: lo que se dijo en una misión cuenta en otras
  jg: {}, // juegos de la historia ya jugados
  sp: 0, // dinero, en bytes
  spk: [],
  cards: [],
  ach: {},
  own: [],
  wear: {},
  best: {},
  fish: {},
  seen: {},
  helado: '', // color del que llevas en la mano
  char: {}, // paseantes con los que has hablado
  seed: Math.floor(Math.random() * 1e9),
  snd: true,
  mus: true,
  vol: { m: 0.7, a: 0.5, f: 0.7 },
  all: false,
});

const RARAS = new Set(['__proto__', 'constructor', 'prototype']),
  objeto = x => x !== null && typeof x === 'object' && !Array.isArray(x),
  numero = x => typeof x === 'number' && Number.isFinite(x),
  /** Texto corto y sin nada que pueda acabar siendo HTML. */
  texto = (s, n = 60) =>
    String(s)
      .replace(/[<>&"'`\u0000-\u001f]/g, '')
      .slice(0, n),
  valor = (x, h) =>
    typeof x === 'string'
      ? texto(x)
      : numero(x) || typeof x === 'boolean'
        ? x
        : h > 0 && Array.isArray(x)
          ? x
              .slice(0, 2000)
              .map(y => valor(y, h - 1))
              .filter(y => y !== undefined)
          : h > 0 && objeto(x)
            ? mapa(x, h - 1)
            : undefined,
  mapa = (o, h) =>
    Object.fromEntries(
      Object.entries(o)
        .slice(0, 2000)
        .filter(([k]) => !RARAS.has(k))
        .map(([k, x]) => [texto(k), valor(x, h)])
        .filter(([, x]) => x !== undefined),
    );

/** Pasa partidas antiguas a la forma de ahora. Cada versión, un escalón. */
function sube(s) {
  if ((s.v || 1) < 2) s = { ...s, sp: numero(s.sp) ? s.sp * CHISPA : 0 };
  return { ...s, v: VERSION };
}
/** Devuelve siempre una partida válida: lo que falta se rellena y lo que no cuadra se ignora. */
export function limpia(cruda) {
  const base = nueva();
  if (!objeto(cruda)) return base;
  const s = sube(cruda),
    r = { ...base };
  for (const [k, x] of Object.entries(s)) {
    if (RARAS.has(k)) continue;
    const m = base[k],
      y = valor(x, 3);
    if (y === undefined) continue;
    // Un campo conocido tiene que ser del mismo tipo. Uno que este juego no conoce se conserva.
    if (!(k in base) || (Array.isArray(m) ? Array.isArray(y) : objeto(m) ? objeto(y) : typeof m === typeof y)) r[texto(k)] = y;
  }
  r.sp = Math.min(MAX, Math.max(0, Math.floor(r.sp)));
  r.name = r.name.trim().slice(0, 24);
  r.vol = Object.fromEntries(
    Object.entries(base.vol).map(([k, v]) => [k, numero(r.vol[k]) ? Math.min(1, Math.max(0, r.vol[k])) : v]),
  );
  return r;
}
/** Lee lo que haya en el navegador. */
export function lee(txt) {
  try {
    return limpia(JSON.parse(txt || 'null'));
  } catch {
    return nueva();
  }
}

// ───── fichero ─────
/** Suma de control: avisa de un fichero cortado o dañado. No es un candado contra trampas. */
const suma = t => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16);
};
export function aFichero(save, hoy = new Date()) {
  const partida = JSON.stringify(limpia(save));
  return {
    nombre: `partida-${
      (save.name || 'aprendiz')
        .normalize('NFD')
        .replace(/[^a-zA-Z0-9]+/g, '')
        .toLowerCase() || 'aprendiz'
    }-${hoy.toLocaleDateString('sv-SE')}.json`,
    texto: JSON.stringify({ juego: CLAVE, version: VERSION, guardada: hoy.toISOString(), suma: suma(partida), partida }, null, 1),
  };
}
/** { ok, partida } o { ok: false, motivo } con un motivo que se le puede enseñar a quien juega. */
export function deFichero(txt) {
  let f;
  if (txt.length > 2e6) return { ok: false, motivo: 'Ese fichero es demasiado grande para ser una partida.' };
  try {
    f = JSON.parse(txt);
  } catch {
    return { ok: false, motivo: 'Ese fichero no es una partida, o está a medias.' };
  }
  if (!objeto(f) || f.juego !== CLAVE || typeof f.partida !== 'string')
    return { ok: false, motivo: 'Ese fichero no es una partida de este juego.' };
  if (f.version > VERSION)
    return { ok: false, motivo: 'Esa partida es de una versión más nueva del juego. Actualiza el juego y vuelve a probar.' };
  if (suma(f.partida) !== f.suma) return { ok: false, motivo: 'La partida está dañada. Prueba con otra copia del fichero.' };
  try {
    return { ok: true, partida: limpia(JSON.parse(f.partida)), guardada: numero(Date.parse(f.guardada)) ? f.guardada : null };
  } catch {
    return { ok: false, motivo: 'La partida está dañada. Prueba con otra copia del fichero.' };
  }
}
