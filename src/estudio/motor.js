// Fabrica preguntas, corrige respuestas y lleva la cuenta de lo que se domina. Sin navegador.
import { PLANTILLAS, baraja, de } from './plantillas.js';
import { IDEAS } from './ideas.js';
import { readNum, fmt } from '../util.js';
export { IDEAS, PLANTILLAS };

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
/** Pregunta lista para enseñar: opciones barajadas y buena localizada. */
export function haz(id, r) {
  const T = PLANTILLAS.find(p => p.id === id),
    q = { ...T.f(r), id, idea: T.idea };
  if (q.tipo === 'O') {
    const buena = q.op[0];
    q.options = baraja(r, [...new Set(q.op)]);
    q.good = q.options.indexOf(buena);
  } else if (q.tipo === 'V') {
    q.options = baraja(r, [...q.buenas, ...q.malas]);
    q.goods = q.buenas.map(b => q.options.indexOf(b)).sort((a, b) => a - b);
  } else if (q.tipo === 'S') {
    do q.options = baraja(r, q.pasos);
    while (q.options.every((x, i) => x === q.pasos[i]));
  }
  return q;
}
const llano = s =>
  String(s)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,;:!¡¿?«»"']/g, '')
    .replace(/^(el|la|los|las|un|una|the|a) /, '')
    .replace(/\s+/g, ' ');
/** ¿Se diferencian en una sola letra? Solo se perdona en palabras de cinco o más. */
export function casi(a, b) {
  if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const r1 = a.slice(i),
    r2 = b.slice(i);
  return r1.slice(1) === r2.slice(1) || r1.slice(1) === r2 || r1 === r2.slice(1);
}
/** x: índice, lista de índices, texto, lista ordenada o clave del plano. Devuelve { ok, casi }. */
export function corrige(q, x) {
  switch (q.tipo) {
    case 'O':
      return { ok: x === q.good };
    case 'V':
      return { ok: [...x].sort((a, b) => a - b).join() === q.goods.join() };
    case 'N': {
      const v = typeof x === 'number' ? x : readNum(x);
      return { ok: Math.abs(v - q.value) <= Math.abs(q.value) * q.tol + 1e-9 };
    }
    case 'W': {
      const t = llano(x),
        L = q.acepta.map(llano);
      if (L.includes(t)) return { ok: true };
      const c = L.some(a => casi(t, a));
      return { ok: c, casi: c };
    }
    case 'S':
      return { ok: x.every((p, i) => p === q.pasos[i]) };
    case 'P':
      return { ok: q.vale.includes(x) };
  }
}
/** La respuesta buena, escrita. */
export const buena = q =>
  q.tipo === 'O'
    ? q.options[q.good]
    : q.tipo === 'V'
      ? q.buenas.join(' · ')
      : q.tipo === 'N'
        ? `${fmt(q.value, Number.isInteger(q.value) ? 0 : Math.abs(q.value * 10 - Math.round(q.value * 10)) < 1e-9 ? 1 : 2)} ${q.unit}`
        : q.tipo === 'W'
          ? q.acepta[0]
          : q.tipo === 'S'
            ? q.pasos.join(' → ')
            : q.how;

// ───── lo que se domina ─────
/** save.sabe[idea] = { ok: aciertos seguidos en plantillas distintas, ult: última plantilla, mal: fallos pendientes } */
export const DOMINA = 3;
export function apunta(sabe, q, ok) {
  const s = (sabe[q.idea] ||= { ok: 0, ult: '', mal: 0 });
  if (ok) {
    if (s.ult !== q.id) s.ok = Math.min(DOMINA, s.ok + 1);
    s.mal = Math.max(0, s.mal - 1);
  } else {
    s.ok = Math.max(0, s.ok - 1);
    s.mal = Math.min(3, s.mal + 1);
  }
  s.ult = q.id;
  return s.ok >= DOMINA;
}
export const nivel = (sabe, i) =>
  !sabe[i] ? 'nueva' : sabe[i].ok >= DOMINA && !sabe[i].mal ? 'dominada' : sabe[i].mal ? 'floja' : 'usada';

/** Elige una plantilla de esas ideas: primero lo que peor va, y nunca el formato que acaba de salir. */
export function elige(r, ideas, sabe = {}, { antes = [], tipoAntes = '' } = {}) {
  const peso = i => ({ floja: 6, nueva: 3, usada: 2, dominada: 1 })[nivel(sabe, i)];
  let L = PLANTILLAS.filter(p => ideas.includes(p.idea) && !antes.includes(p.id));
  if (!L.length) L = PLANTILLAS.filter(p => ideas.includes(p.idea));
  const tipo = p => p.f(rng(7)).tipo,
    M = L.filter(p => tipo(p) !== tipoAntes);
  if (M.length) L = M;
  const B = L.flatMap(p => Array(peso(p.idea)).fill(p));
  // Alguna plantilla cambia de formato según lo que le toca: si repite, se saca otra.
  let q;
  for (let i = 0; i < 12; i++) if ((q = haz(de(r, B).id, r)).tipo !== tipoAntes) break;
  return q;
}
export const ideasDe = ch => Object.keys(IDEAS).filter(i => (Array.isArray(ch) ? ch.includes(IDEAS[i].ch) : IDEAS[i].ch === ch));
/** Examen: n preguntas, sin repetir idea mientras se pueda, con al menos «viejas» de capítulos anteriores. */
export function examen(r, ch, sabe = {}, n = 10, viejas = 3) {
  // por azar pueden salir casi todas del mismo formato: entonces se baraja otra vez
  let Q;
  for (let i = 0; i < 12; i++) {
    Q = unExamen(r, ch, sabe, n, viejas);
    if (new Set(Q.map(q => q.tipo)).size > 2) break;
  }
  return Q;
}
function unExamen(r, ch, sabe, n, viejas) {
  const antes = ideasDe(Array.from({ length: ch - 1 }, (_, i) => i + 1)),
    k = antes.length ? viejas : 0,
    orden = L => baraja(r, L).sort((a, b) => (nivel(sabe, b) === 'floja') - (nivel(sabe, a) === 'floja')),
    ideas = [...orden(ideasDe(ch)).slice(0, n - k), ...orden(antes).slice(0, k)];
  while (ideas.length < n) ideas.push(de(r, ideasDe(ch)));
  const Q = [];
  for (const i of baraja(r, ideas)) Q.push(elige(r, [i], {}, { antes: Q.map(q => q.id), tipoAntes: Q.at(-1)?.tipo }));
  return Q;
}
