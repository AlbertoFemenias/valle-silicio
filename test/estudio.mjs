// Fabrica miles de preguntas y comprueba que cada una se puede contestar, que solo tiene una solución y que no falta materia.
import { IDEAS, PLANTILLAS, haz, corrige, buena, rng, elige, examen, apunta, nivel, casi } from '../src/estudio/motor.js';
import { PLANO } from '../src/planos.js';
let mal = 0,
  n = 0;
const vistos = new Set(),
  ok = (c, t) => {
    n++;
    if (!c && !vistos.has(t)) {
      vistos.add(t);
      mal++;
      console.log('MAL ' + t);
    }
  };
let hechas = 0;
for (const p of PLANTILLAS)
  for (let s = 1; s <= 120; s++) {
    const q = haz(p.id, rng(s * 7919)),
      d = `${p.id}: ${q.q?.slice(0, 60)}`;
    hechas++;
    ok(IDEAS[p.idea], `${p.id}: no hay teoría de «${p.idea}»`);
    ok(
      q.q && q.how && !/undefined|NaN|\[object/.test(q.q + q.how + buena(q) + (q.options || '')),
      `${d} → texto roto: ${buena(q)}`,
    );
    if (q.tipo === 'O') {
      ok(q.options.length >= 2 && new Set(q.options).size === q.op.length, `${d} → opciones repetidas`);
      ok(q.options.filter((_, i) => corrige(q, i).ok).length === 1, `${d} → no tiene una sola buena`);
    } else if (q.tipo === 'V') {
      ok(q.goods.length && q.goods.length < q.options.length && corrige(q, q.goods).ok, `${d} → varias mal`);
      ok(
        !corrige(q, q.goods.slice(1)).ok &&
          !corrige(
            q,
            q.options.map((_, i) => i),
          ).ok,
        `${d} → acepta respuestas incompletas`,
      );
    } else if (q.tipo === 'N') {
      const t = buena(q);
      ok(corrige(q, t).ok, `${d} → no acepta su propia solución (${t})`);
      ok(!corrige(q, q.value * 2 + 1).ok, `${d} → acepta un disparate`);
    } else if (q.tipo === 'W') {
      ok(
        q.acepta.every(a => corrige(q, a.toUpperCase()).ok) && !corrige(q, 'patata').ok && !corrige(q, '').ok,
        `${d} → palabra mal`,
      );
    } else if (q.tipo === 'S') {
      ok(corrige(q, q.pasos).ok && !corrige(q, q.options).ok, `${d} → orden mal`);
    } else if (q.tipo === 'P')
      ok(
        q.vale.every(k => PLANO[k]) && corrige(q, q.clave).ok && !corrige(q, 'SATA').ok === (q.clave !== 'SATA'),
        `${d} → plano mal`,
      );
    else ok(false, `${d} → tipo desconocido`);
  }
// que no se pueda acertar mirando el tamaño: ni la más larga ni la más corta suelen ser la buena, y todas miden parecido
{
  const { LEVELS } = await import('../src/levels.js'),
    Q = [];
  for (const p of PLANTILLAS)
    for (let s = 1; s <= 12; s++) {
      const q = haz(p.id, rng(s * 101));
      if (q.tipo === 'O') Q.push([p.id, q.options, q.good, 1 / 12]);
    }
  for (const l of LEVELS)
    for (const s of l.stages) for (const k of ['ask', 'predict']) if (s[k]?.options) Q.push([l.id, s[k].options, s[k].good, 1]);
  let larga = 0,
    corta = 0,
    todas = 0;
  for (const [id, o, g, peso] of Q) {
    const l = o.map(x => x.length),
      r = l.filter((_, i) => i !== g);
    if (Math.max(...l) < 16) continue;
    todas += peso;
    if (l[g] > Math.max(...r)) larga += peso;
    if (l[g] < Math.min(...r)) corta += peso;
    if (!/^(plano|ingles|compatibilidad\.1)/.test(id))
      ok(Math.max(...l) <= Math.min(...l) * 1.95, `${id}: opciones de tamaño muy distinto: ${o.join(' / ')}`);
    ok(o.length >= 3, `${id}: con dos opciones se acierta a cara o cruz`);
  }
  const pc = x => Math.round((100 * x) / todas);
  ok(pc(larga) <= 30 && pc(larga) >= 8, `la buena es la más larga en el ${pc(larga)} %`);
  ok(pc(corta) <= 30, `la buena es la más corta en el ${pc(corta)} %`);
  console.log(`  la buena es la más larga en el ${pc(larga)} % y la más corta en el ${pc(corta)} % (al azar, 26 %)`);
}
// cada idea: teoría completa, cuatro plantillas o más y tres formatos como mínimo
for (const [k, i] of Object.entries(IDEAS)) {
  const L = PLANTILLAS.filter(p => p.idea === k),
    T = new Set(L.map(p => haz(p.id, rng(1)).tipo));
  ok(i.t && i.html && i.ojo && i.real && i.en.length && /^2\.[1-8]$/.test(i.ca), `idea ${k}: ficha incompleta`);
  ok(L.length >= 4 && T.size >= 3, `idea ${k}: ${L.length} plantillas y ${T.size} formatos`);
}
// examen: diez preguntas, sin repetir plantilla, y tres de antes a partir del segundo
for (let s = 1; s < 200; s++)
  for (const ch of [1, 2]) {
    const E = examen(rng(s), ch);
    ok(E.length === 10 && new Set(E.map(q => q.id)).size === 10, `examen ${ch}: repite preguntas`);
    ok(new Set(E.map(q => q.tipo)).size >= 3, `examen ${ch}: poca variedad`);
    if (ch === 2) ok(E.filter(q => IDEAS[q.idea].ch === 1).length === 3, 'examen 2: faltan preguntas del 1');
  }
// el repaso insiste en lo flojo y termina
{
  const sabe = {},
    r = rng(5);
  let t = '';
  for (let i = 0; i < 400; i++) {
    const q = elige(r, ['ancho', 'holgura'], sabe, { tipoAntes: t });
    ok(q.tipo !== t, 'repite formato dos veces seguidas');
    t = q.tipo;
    apunta(sabe, q, i > 40);
  }
  ok(nivel(sabe, 'ancho') === 'dominada' && nivel(sabe, 'holgura') === 'dominada', 'no se llega a dominar');
}
ok(
  casi('separdor', 'separador') && casi('separadro', 'separador') === false && !casi('m2', 'm3') && !casi('ddr4', 'ddr5'),
  'perdona de más o de menos',
);
console.log(
  mal
    ? `${mal} fallos en las preguntas`
    : `estudio: ${Object.keys(IDEAS).length} ideas, ${PLANTILLAS.length} plantillas y ${hechas} preguntas fabricadas, bien`,
);
process.exit(mal ? 1 : 0);
