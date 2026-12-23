// Pruebas rápidas, sin navegador: cada misión se puede resolver, no se resuelve sola y todo lo que nombra existe.
import { LEVELS, CHAPTERS, CAST } from '../src/levels.js';
import { JOBS } from '../src/jobs.js';
import { EXERCISES, CHATS, rng } from '../src/extras.js';
import { GUIA, CHARLA } from '../src/story.js';
import { BUILDINGS, SPOTS, FUN, layout } from '../src/town.js';
import { Lab } from '../src/lab.js';

let mal = 0;
const ok = (c, t) => {
  if (!c) {
    mal++;
    console.log('MAL ' + t);
  }
};
layout();
const sitios = new Set([...BUILDINGS.map(b => b.id), ...Object.keys(SPOTS), ...Object.keys(FUN)]);
const corre = (lab, s) => {
  for (let i = 0; i < s * 30; i++) lab.step(1 / 30);
};

const ids = new Set();
for (const l of [...LEVELS, ...JOBS]) {
  ok(!ids.has(l.id), `${l.id}: id repetido`);
  ids.add(l.id);
  ok(sitios.has(l.at), `${l.id}: el sitio «${l.at}» no existe`);
  ok(l.job || CHAPTERS[l.ch], `${l.id}: no hay capítulo ${l.ch}`);
  ok(
    l.why && l.intro?.length && l.real && l.learn?.t && l.learn.f && l.learn.html && l.learn.ojo,
    `${l.id}: falta why, intro, learn o real`,
  );
  for (const [quien] of [...l.intro, ...(l.end || []), ...l.stages.flatMap(s => s.say || [])])
    ok(quien === 'narr' || CAST[quien], `${l.id}: habla «${quien}», que no está en CAST`);
  const lab = new Lab(l);
  l.stages[0].setup?.(lab);
  l.stages.forEach((s, i) => {
    ok(s.goal && s.hints?.length && s.sol?.length, `${l.id} etapa ${i + 1}: falta goal, hints o sol`);
    ok(!!s.test !== !!s.ask, `${l.id} etapa ${i + 1}: tiene que llevar «test» o «ask», uno de los dos`);
    if (s.predict) lab.predict(s.predict.good);
    corre(lab, 2);
    ok(lab.stage === i, `${l.id} etapa ${i + 1}: se supera sin hacer nada`);
    for (const a of s.sol) lab.act(a);
    corre(lab, 3);
    ok(lab.stage === i + 1, `${l.id} etapa ${i + 1}: «sol» no la resuelve`);
  });
  ok(lab.fails === 0 && lab.stars() === 3, `${l.id}: la solución comete fallos`);
}
for (const l of LEVELS) {
  ok(EXERCISES[l.id], `${l.id}: falta su ejercicio de libreta`);
  for (let s = 1; s < 60 && EXERCISES[l.id]; s++) pregunta(EXERCISES[l.id](rng(s * 7919)), `ejercicio ${l.id}`);
}
for (const c of CHATS) {
  ok(
    LEVELS.some(l => l.id === c.before),
    `mensaje ${c.id}: «before» no existe`,
  );
  ok(CAST[c.who], `mensaje ${c.id}: quién lo manda no existe`);
  ok(c.text?.length && c.bye, `mensaje ${c.id}: falta text o bye`);
  pregunta(c.gen(), `mensaje ${c.id}`);
}
function pregunta(q, d) {
  ok(q.q && q.how, `${d}: falta q o how`);
  if (q.options) ok(q.options[q.good] !== undefined && new Set(q.options).size === q.options.length, `${d}: opciones mal`);
  else ok(Number.isFinite(q.value) && q.unit !== undefined && q.tol !== undefined, `${d}: falta value, unit o tol`);
}
ok(CAST[GUIA] && CHARLA[GUIA], 'la guía no está en CAST o no tiene charla');

// Normas del laboratorio que no dependen de ninguna misión
{
  const l = new Lab({
    parts: [
      ['placa', 'placa', 0, 0],
      ['a', 'ddr4', 0, 0, { gb: 8 }],
      ['b', 'ddr5', 0, 0, { gb: 8 }],
    ],
  });
  ok(!l.pon('a', 'placa.A1'), 'una DDR4 no puede entrar en una ranura DDR5');
  ok(l.pon('b', 'placa.A1'), 'una DDR5 tiene que entrar');
  l.enciende(true);
  ok(!l.quita('b') && l.fails === 1, 'encendido no se puede sacar una pieza, y cuenta como fallo');
}

console.log(
  mal ? `${mal} fallos` : `${LEVELS.length} misiones y ${JOBS.length} avisos resolubles · ejercicios y mensajes correctos`,
);
process.exit(mal ? 1 : 0);
