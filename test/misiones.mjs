// Las misiones, sin navegador: se pueden resolver con su «sol», ninguna se supera sola, no se cae al hacer cosas al azar y sus textos están completos.
import assert from 'node:assert/strict';
import { LEVELS, CAST, CHAPTERS, CONOCES, JUEGOS } from '../src/levels.js';
import { CHATS } from '../src/extras.js';
import { CHARLA } from '../src/story.js';
import { Lab, ACC } from '../src/lab.js';
import { IDEAS, elige, rng } from '../src/estudio/motor.js';
import { averia } from '../src/estudio/averias.js';
import { BUSCA } from '../src/estudio/busca.js';
import { CATALOGO } from '../src/catalogo.js';
import { lineaDisipador } from '../src/informe.js';
import { layout, FUN, SPOTS, BUILDINGS } from '../src/town.js';

layout();
const SITIOS = new Set([...BUILDINGS.map(b => b.id), ...Object.keys(SPOTS), ...Object.keys(FUN)]);
let n = 0;
const ok = (c, m) => (n++, assert.ok(c, m));

/** Resuelve una misión con sus propias soluciones. */
export function resuelve(l, antes = {}, { salta = 0 } = {}) {
  const L = new Lab(l, antes);
  l.stages[0].setup?.(L);
  while (!L.done) {
    const s = L.cur,
      e = L.stage;
    // esperar no basta: hay que hacer algo
    for (let i = 0; i < 90; i++) L.step(1 / 30);
    if (!s.predict) ok(L.stage === e || e > 0, `${l.id}: la etapa ${e} se supera sola`);
    if (L.stage !== e) continue;
    if (s.predict) L.predict(s.predict.good);
    for (const a of s.sol)
      if (!L.hecha(a)) ok(L.act(a) || L.hecha(a) || L.d.intento, `${l.id}, etapa ${e}: ${JSON.stringify(a)} no se puede`);
    for (let i = 0; i < 90 && L.stage === e; i++) L.step(1 / 30);
    ok(L.stage > e, `${l.id}: la solución de la etapa ${e} no la supera`);
  }
  return L;
}

const inf = {};
for (const l of LEVELS) {
  for (const k of ['title', 'why', 'clue', 'learn', 'real', 'web']) ok(l[k], `${l.id}: falta ${k}`);
  ok(SITIOS.has(l.at), `${l.id}: sitio ${l.at}`);
  ok(CHAPTERS[l.ch], `${l.id}: capítulo`);
  for (const [w, t] of [...l.intro, ...l.end, ...l.stages.flatMap(s => s.say || [])])
    ok((w === 'narr' || CAST[w]) && t && t.length < 170, `${l.id}: línea de ${w} «${t}»`);
  for (const i of l.ideas) ok(IDEAS[i], `${l.id}: idea ${i}`);
  for (const s of l.stages) {
    ok(s.goal && s.hints?.length && s.sol?.length, `${l.id}: etapa sin objetivo, pistas o solución`);
    for (const a of s.sol)
      ok(
        typeof (l.acc?.[a[0]] || ACC[a[0]])?.t === 'function' || a[0] === 'a',
        `${l.id}: ${a[0]} no tiene texto para la última pista`,
      );
  }
  const L = resuelve(l, inf);
  ok(!L.fails && L.stars() === 3, `${l.id}: la solución buena da ${L.stars()} estrellas y ${L.fails} fallos`);
  if (l.informe) inf[l.informe] = L.linea;
}
// 95 grados: se puede terminar con cualquier informe que se haya escrito antes
for (let m = 0; m < 16; m++) {
  const lin = lineaDisipador({ plastico: m & 1, cantidad: m & 2, cruz: m & 4, conector: m & 8 }),
    l = LEVELS.find(x => x.id === '2.4'),
    L = new Lab(l, { m22: lin });
  ok(!l.stages[1].test(L), `2.4 con el informe ${m}: no hay nada que averiguar`);
  resuelve(l, { m22: lin });
}
// averías al azar: todas tienen arreglo
for (let i = 0; i < 150; i++) for (const c of [[1], [2], [1, 2]]) resuelve(averia(rng(i), c));
// a lo loco: tocar cualquier cosa en cualquier orden no rompe nada
{
  const r = rng(11),
    de = a => a[Math.floor(r() * a.length)],
    AG = ['F', 'J', 'M', 'C', 'R', 'K'],
    G = [
      () => ['pon', de(['r1', 'r2', 'cpu']), 'placa.' + de(['A1', 'A2', 'B1', 'B2', 'CPU'])],
      () => ['quita', de(['r1', 'r2', 'cpu'])],
      () => ['asienta', de(['r1', 'r2'])],
      () => ['enchufa', r() < 0.5],
      () => [de(['on', 'off'])],
      () => ['pulsera', r() < 0.7],
      () => ['mano', de(['PH2', 'llave', null])],
      () => ['separador', de(AG), r() < 0.5],
      () => ['atornilla', de(AG), de(['6-32', 'M3'])],
      () => ['destornilla', de(AG)],
      () => [de(['sacaplaca', 'meteplaca'])],
      () => ['palanca', r() < 0.5],
      () => [de(['gira', 'limpia', 'plastico'])],
      () => ['pasta', de(['poca', 'justa', 'mucha'])],
      () => ['disipador', r() < 0.5],
      () => ['aprieta', de([0, 1, 2, 3])],
      () => ['ventilador', de(['CPU_FAN', 'CHA_FAN', null])],
    ];
  for (const l of LEVELS.filter(l => !['1.2', '1.3'].includes(l.id)))
    for (let v = 0; v < 25; v++) {
      const L = new Lab(l, {}),
        E = L.eq,
        hay = a =>
          !(['pon', 'quita', 'asienta'].includes(a[0]) && !E.pieza(a[1])) &&
          !(/tornilla|separador|placa$/.test(a[0]) && !E.chasis) &&
          !(/disipador|aprieta|ventilador|plastico|pasta|limpia/.test(a[0]) && !E.disipador) &&
          !(/palanca|gira/.test(a[0]) && !E.detalle);
      L.ready = true;
      for (let i = 0; i < 120; i++) {
        const a = de(G)();
        if (!hay(a)) continue;
        try {
          L.act(a);
          L.step(0.05);
        } catch (e) {
          assert.fail(`${l.id}: ${JSON.stringify(a)} rompe: ${e.message}`);
        }
      }
      n++;
    }
}
// quien prueba suerte no pasa: contestar por descarte hace perder la misión antes de dar con la buena más de una vez de cada tantas
{
  const r = rng(3);
  let pasa = 0,
    v = 0;
  for (const l of LEVELS.filter(l => l.stages.some(s => s.ask)))
    for (let k = 0; k < 60; k++) {
      const L = new Lab(l, inf);
      l.stages[0].setup?.(L);
      while (!L.done && !L.perdida) {
        const s = L.cur,
          e = L.stage;
        if (s.predict) L.predict(0);
        if (s.ask) {
          const quedan = s.ask.options?.map((_, i) => i);
          while (L.stage === e && !L.perdida && L.answers['a' + e] !== true)
            L.answer(quedan ? quedan.splice(Math.floor(r() * quedan.length), 1)[0] : Math.round(r() * 200));
        } else for (const a of s.sol) if (!L.hecha(a)) L.act(a);
        for (let i = 0; i < 90 && L.stage === e && !L.perdida; i++) L.step(1 / 30);
      }
      v++;
      if (L.done) pasa++;
    }
  ok(pasa / v < 0.4, `contestando al azar se pasa el ${Math.round((100 * pasa) / v)} % de las misiones con preguntas`);
  console.log(
    `  contestando al azar (y montando bien) se superan ${Math.round((100 * pasa) / v)} de cada 100 misiones con preguntas`,
  );
}
// mensajes, vecinos y juegos
for (const c of CHATS) {
  ok(CAST[c.who] && LEVELS.some(l => l.id === c.before) && c.bye && c.text.length, `mensaje ${c.id}`);
  // no se pregunta lo que aún no se ha visto
  const vistas = new Set(
    LEVELS.slice(
      0,
      LEVELS.findIndex(l => l.id === c.before),
    ).flatMap(l => l.ideas),
  );
  for (const i of c.ideas) ok(vistas.has(i), `mensaje ${c.id}: pregunta «${i}» antes de haberlo visto`);
  ok(elige(rng(1), c.ideas), c.id);
}
for (const [w, l] of Object.entries(CONOCES)) ok(CAST[w]?.uno && LEVELS.some(x => x.id === l), `agenda: ${w}`);
for (const j of JUEGOS) ok(LEVELS.some(l => l.id === j.tras) && SITIOS.has(j.at), `juego ${j.id}`);
for (const [w, c] of Object.entries(CHARLA)) for (const k in c) ok(c[k].length, w);
// lo que se busca en internet coincide con lo que usa el juego
const V = {
  darkrock: CATALOGO['disi-darkrock'].alto,
  purerock: CATALOGO['disi-purerock'].alto,
  tjmax: CATALOGO['cpu-7600'].limite,
  q300l: CATALOGO['caja-q300l'].maxDisipador,
  d4000: CATALOGO['caja-4000d'].maxDisipador,
  nr200: CATALOGO['caja-nr200'].maxGrafica,
  tdp: CATALOGO['cpu-5600g'].tdp,
  ram: CATALOGO['placa-b550m'].memMax,
};
for (const [k, v] of Object.entries(V)) assert.equal(BUSCA.find(b => b.id === k).value, v, 'busca ' + k);
console.log(`misiones: ${LEVELS.length} misiones, ${CHATS.length} mensajes, 450 averías y ${n} comprobaciones, bien`);
