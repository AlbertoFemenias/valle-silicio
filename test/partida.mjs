// El guardado: va y vuelve igual, traga basura sin romperse y no deja colar nada raro desde un fichero.
import { nueva, limpia, lee, aFichero, deFichero, VERSION } from '../src/partida.js';
import { bytes } from '../src/util.js';
let mal = 0,
  n = 0;
const ok = (c, t) => {
  n++;
  if (!c) {
    mal++;
    console.log('MAL ' + t);
  }
};
const P = {
  ...nueva(),
  name: 'Íñigo',
  done: { 0.1: 2, 0.2: 3 },
  sp: 1536,
  spk: [1, 5, 9],
  own: ['hatgorra'],
  wear: { hat: 'gorra', jacket: '#c7362c' },
  best: { barrobici: 33.25 },
  mus: false,
};
const F = aFichero(P, new Date('2026-12-23T10:00:00Z')),
  V = deFichero(F.texto);
ok(V.ok && JSON.stringify(V.partida) === JSON.stringify(limpia(P)), 'va y vuelve igual');
ok(V.partida.wear.jacket === '#c7362c' && V.partida.best.barrobici === 33.25 && V.partida.mus === false, 'conserva cada cosa');
ok(F.nombre === 'partida-inigo-2026-12-23.json', 'nombre de fichero sencillo: ' + F.nombre);
ok(aFichero({ ...P, name: '../../<b>' }).nombre.startsWith('partida-b-'), 'el nombre no puede llevar rutas');
// ficheros que no valen, siempre con un motivo legible
const j = JSON.parse(F.texto),
  con = o => JSON.stringify({ ...j, ...o });
for (const [t, q] of [
  ['', 'vacío'],
  ['hola', 'texto'],
  ['[]', 'lista'],
  ['null', 'null'],
  [F.texto.slice(0, 200), 'cortado'],
  [con({ juego: 'otro' }), 'de otro juego'],
  [con({ version: VERSION + 1 }), 'de una versión futura'],
  [con({ partida: j.partida.replace('1536', '9536') }), 'dañado'],
  [con({ partida: 5 }), 'sin partida'],
  ['x'.repeat(2e6 + 1), 'enorme'],
]) {
  const r = deFichero(t);
  ok(!r.ok && r.motivo?.length > 10, `fichero ${q}: tenía que rechazarse con motivo`);
}
// contenido hostil o torcido
const s = limpia(
  JSON.parse(
    '{"v":2,"name":"<img src=x onerror=alert(1)>","done":[1,2],"sp":-5,"spk":{"a":1},"__proto__":{"malo":1},"wear":{"hat":"\\"><script>"},"rides":"dos","nuevoCampo":{"a":[1,"b"]}}',
  ),
);
ok(!/[<>"]/.test(JSON.stringify([s.name, s.wear.hat]).slice(2, -2).replace(/","/, '')), 'sin HTML en los textos');
ok(!Array.isArray(s.done) && Array.isArray(s.spk) && s.rides === 0 && s.sp === 0, 'los tipos cambiados se ignoran');
ok({}.malo === undefined && s.malo === undefined, 'no contamina prototipos');
ok(s.nuevoCampo.a[1] === 'b', 'conserva campos que no conoce');
for (const x of [null, 5, 'a', [], { sp: NaN }, { sp: 1e300 }, { name: null }])
  ok(Number.isSafeInteger(limpia(x).sp) && typeof limpia(x).name === 'string', 'siempre sale una partida válida');
ok(lee('{roto').v === VERSION && lee(null).v === VERSION, 'un guardado roto no impide jugar');
// partida de la versión 1, con la moneda antigua
ok(limpia({ name: 'Ana', sp: 24 }).sp === 1536, 'las chispas antiguas pasan a bytes');
ok(limpia(limpia({ sp: 24 })).sp === 1536, 'y solo una vez');
// dinero
for (const [x, y] of [
  [0, '0 B'],
  [512, '512 B'],
  [1023, '1023 B'],
  [1024, '1 KB'],
  [1536, '1,5 KB'],
  [2047, '1,99 KB'],
  [1048575, '1023,99 KB'],
  [1048576, '1 MB'],
  [5000000, '4,76 MB'],
])
  ok(bytes(x) === y, `${x} → ${bytes(x)}, y tenía que ser ${y}`);
console.log(mal ? `${mal} fallos en el guardado` : `guardado y dinero: ${n} comprobaciones, bien`);
process.exit(mal ? 1 : 0);
