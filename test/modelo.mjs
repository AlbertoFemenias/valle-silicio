// Pruebas del modelo del equipo: no miran misiones, miran que el mundo tenga sentido.
import { CATALOGO, AGUJEROS, DEBAJO } from '../src/catalogo.js';
import { Equipo, choques, coste, MEDIAS, FONDO } from '../src/equipo.js';
import { lineaMemoria, calidad, sigue, PREGUNTAS } from '../src/informe.js';
import { rng } from '../src/extras.js';
import { readNum } from '../src/util.js';

let mal = 0,
  hechas = 0;
const ok = (c, t) => {
  hechas++;
  if (!c) {
    mal++;
    console.log('MAL ' + t);
  }
};
const mostrador = () => {
  const e = new Equipo({ placa: 'placa-b550m', cpu: 'cpu-5600g', r1: 'ddr4-8', r2: 'ddr4-8', caja: 'caja-4000d' });
  e.pulsera = true;
  e.pon('cpu', 'placa.CPU', FONDO);
  e.conecta('ATX24');
  e.conecta('EPS');
  return e;
};
const enciende = e => (e.enchufa(), e.pulsa(), e.lecturas());

// ── memoria: cuentas y canales
for (const [a, b, canales, ancho] of [
  ['A1', 'A2', 1, 25.6],
  ['B1', 'B2', 1, 25.6],
  ['A2', 'B2', 2, 51.2],
  ['A1', 'B1', 2, 51.2],
]) {
  const e = mostrador();
  e.pon('r1', 'placa.' + a, FONDO);
  e.pon('r2', 'placa.' + b, FONDO);
  const m = enciende(e).memoria;
  ok(m?.canales === canales && Math.abs(m.ancho - ancho) < 1e-9 && m.gb === 16, `${a}+${b}: ${JSON.stringify(m)}`);
}
// ── a medias se ve casi igual y no funciona
{
  const e = mostrador();
  e.pon('r1', 'placa.A2', FONDO);
  e.pon('r2', 'placa.B2', MEDIAS);
  ok(enciende(e).luz === 'DRAM', 'una pestaña abierta deja encendida la luz DRAM');
  ok(e.asienta('r2').motivo === 'con-corriente', 'con corriente no se toca');
  e.enchufa(false);
  ok(e.asienta('r2').ok && enciende(e).estado === 'arranca', 'al asentarla, arranca');
}
// ── corriente, estática y encaje
{
  const e = mostrador();
  ok(e.pulsa().motivo === 'sin-corriente', 'sin enchufar no enciende');
  ok(enciende(e).luz === 'DRAM', 'sin memoria, luz DRAM');
  e.enchufa(false);
  e.trae('x', 'ddr5-16').trae('y', 'so-ddr5-16');
  ok(e.pon('x', 'placa.A1').motivo === 'no-encaja', 'DDR5 no entra en DDR4');
  ok(e.pon('y', 'placa.A1').motivo === 'no-encaja', 'SO-DIMM no entra en DIMM');
  ok(!e.notas.length, 'con pulsera no hay nota');
  e.pulsera = false;
  e.pon('r1', 'placa.A1');
  e.quita('r1');
  ok(e.notas.filter(n => n === 'sin-pulsera').length === 1, 'sin pulsera queda apuntado, una vez');
  ok(e.conecta('EPS', MEDIAS).ok && enciende(e).luz === 'CPU', 'sin corriente en la CPU, su luz es la primera');
}
// ── separadores: el de más hace corto SOLO si queda debajo de la placa
const enCaja = extra => {
  const e = mostrador();
  e.pon('r1', 'placa.A2', FONDO);
  e.mano = 'llave';
  for (const a of [...AGUJEROS['micro-ATX'], ...extra]) e.separador(a);
  e.meteplaca();
  return e;
};
ok(enciende(enCaja([])).estado === 'arranca', 'con sus separadores, arranca');
ok(enciende(enCaja(['A'])).estado === 'arranca', 'un separador fuera de la placa no molesta');
{
  const e = new Equipo({ placa: 'placa-b550', caja: 'caja-4000d' });
  e.mano = 'llave';
  for (const a of [...AGUJEROS.ATX, 'S']) e.separador(a);
  e.meteplaca();
  e.conecta('ATX24');
  e.enchufa();
  ok(e.pulsa().motivo === 'se-apaga' && e.corto()[0] === 'S' && !e.encendido, 'el que sobra debajo de la placa hace corto');
  e.enchufa(false);
  ok(e.separador('S', false).motivo === 'tapado', 'con la placa puesta no se llega al separador');
  e.quita('placa');
  ok(e.separador('S', false).ok && !e.corto().length, 'se saca la placa y se quita');
}
// ── tornillos y herramienta
{
  const e = enCaja([]);
  ok(e.atornilla('F', '6-32').motivo === 'herramienta', 'la llave no atornilla');
  e.mano = 'PH2';
  ok(e.atornilla('F', '6-32').firme === true, '6-32 en 6-32 sujeta');
  ok(e.atornilla('J', 'M3').firme === false, 'M3 en 6-32 entra y no sujeta');
  ok(e.tornillos.get('F').firme && !e.tornillos.get('J').firme, 'y queda guardado cuál sujeta');
  ok(e.quita('placa').motivo === 'atornillada', 'atornillada no sale');
  const f = new Equipo({ placa: 'placa-b550m', caja: 'caja-nr200' });
  f.piezas.get('placa').formato = 'mini-ITX';
  f.chasis.rosca = 'M3';
  f.mano = 'llave';
  f.separador('F');
  f.meteplaca();
  f.mano = 'PH2';
  ok(f.atornilla('F', '6-32').motivo === 'no-entra', '6-32 no entra en M3');
}
// ── compatibilidad: el pedido de Margarita, y que tenga más de un arreglo
{
  const pedido = ['placa-b650m', 'cpu-7600', 'ddr4-16', 'caja-nr200', 'disi-darkrock'],
    c = choques(pedido).map(x => x.que);
  ok(['memoria', 'formato', 'alto'].every(q => c.includes(q)) && c.length === 3, `choques del pedido: ${c}`);
  const cl = m => CATALOGO[m].clase,
    todos = Object.keys(CATALOGO);
  let sol = [[]];
  for (const p of pedido) sol = sol.flatMap(s => todos.filter(m => cl(m) === cl(p)).map(m => [...s, m]));
  sol = sol.filter(s => !choques(s).length).sort((a, b) => coste(a) - coste(b));
  ok(sol.length > 1, 'tiene que haber más de una solución');
  ok(
    sol.every(s => cl(s[0]) === 'placa'),
    'soluciones completas',
  );
}
// ── el orden no cambia el resultado
for (let s = 1; s <= 200; s++) {
  const r = rng(s * 7919),
    e = new Equipo({ placa: 'placa-b550m', cpu: 'cpu-5600g', r1: 'ddr4-8', r2: 'ddr4-8' }),
    A = [
      () => e.pon('cpu', 'placa.CPU', FONDO),
      () => e.pon('r1', 'placa.A2', FONDO),
      () => e.pon('r2', 'placa.B2', FONDO),
      () => e.conecta('ATX24'),
      () => e.conecta('EPS'),
    ];
  while (A.length) A.splice(Math.floor(r() * A.length), 1)[0]();
  const m = enciende(e).memoria;
  if (m?.ancho !== 51.2) {
    ok(false, `orden ${s}: ${JSON.stringify(m)}`);
    break;
  }
}
// ── romperlo: 60.000 acciones al azar
{
  const r = rng(2026),
    de = a => a[Math.floor(r() * a.length)];
  let e, antes;
  for (let i = 0; i < 60000; i++) {
    if (i % 300 === 0) e = mostrador().trae('x', 'ddr5-16');
    antes = e.foto();
    const vivo = e.enchufado,
      id = de(['r1', 'r2', 'x', 'cpu', 'placa', 'caja', 'nada']),
      h = de(['placa.A1', 'placa.A2', 'placa.B1', 'placa.B2', 'placa.CPU', 'placa.Z9', 'nada.A1', 'chasis']),
      g = de([...DEBAJO.ATX, 'Z9']);
    const [n, f] = de([
      ['pon', () => e.pon(id, h, de([MEDIAS, FONDO]))],
      ['asienta', () => e.asienta(id)],
      ['quita', () => e.quita(id)],
      ['enchufa', () => e.enchufa(r() < 0.4)],
      ['pulsa', () => e.pulsa()],
      ['mano', () => ((e.mano = de([null, 'PH2', 'llave'])), { ok: true })],
      ['separador', () => e.separador(g, r() < 0.6)],
      ['meteplaca', () => e.meteplaca()],
      ['atornilla', () => e.atornilla(g, de(['M3', '6-32']))],
      ['destornilla', () => e.destornilla(g)],
      ['conecta', () => e.conecta(de(['ATX24', 'EPS', 'X']), de([MEDIAS, FONDO]))],
    ]);
    const x = f(),
      p = [...e.piezas.values()].filter(q => q.en),
      falla =
        typeof x?.ok !== 'boolean' || (!x.ok && !x.motivo)
          ? 'no dice qué ha pasado'
          : vivo && e.foto() !== antes
            ? 'cambia el montaje con corriente'
            : !x.ok && e.foto() !== antes
              ? 'dice que no, pero cambia algo'
              : new Set(p.map(q => q.en)).size !== p.length
                ? 'dos piezas en el mismo sitio'
                : e.encendido && e.corto().length
                  ? 'encendido con cortocircuito'
                  : e.encendido && !e.enchufado
                    ? 'encendido sin enchufar'
                    : e.memorias().some(q => q.encaja !== 'DIMM-DDR4')
                      ? 'una DDR5 dentro de una DDR4'
                      : '';
    e.lecturas();
    if (falla) {
      ok(false, `azar ${i} (${n}): ${falla}`);
      break;
    }
  }
  ok(true, '');
}
// ── el informe: Nerea lo sigue al pie de la letra
{
  const caso = l => {
    const e = mostrador(),
      s = sigue(e, lineaMemoria(l));
    return { s: s.supone.join(), h: Object.values(PREGUNTAS).map(f => f(e)), e };
  };
  const todo = caso({ ranuras: ['A2', 'B2'], fondo: true, por: 'manual, apartado de memoria' }),
    vaga = caso({ fondo: true }),
    media = caso({ ranuras: ['A2', 'B2'] }),
    nada = caso({});
  ok(!todo.s && todo.e.lecturas().memoria.ancho === 51.2, 'informe completo: doble canal');
  ok(vaga.s === 'ranuras' && vaga.e.lecturas().memoria.ancho === 25.6, 'sin ranuras usa las dos primeras: canal simple');
  ok(media.s === 'fondo' && media.e.lecturas().luz === 'DRAM', 'sin avisar de las pestañas: luz DRAM');
  ok(new Set([todo, vaga, media, nada].map(c => c.h.join())).size === 4, 'toda avería se distingue preguntando');
  // corregir el informe siempre lo arregla, venga de donde venga
  for (const c of [vaga, media, nada]) {
    sigue(c.e, lineaMemoria({ ranuras: ['A2', 'B2'], fondo: true }));
    ok(c.e.lecturas().memoria?.ancho === 51.2, 'al corregir la línea, queda bien');
  }
  const q = calidad(lineaMemoria({ ranuras: ['A2', 'B2'] }));
  ok(!q.repetible && q.falta[0] === 'fondo' && !q.justificada, 'calidad dice qué falta');
}
// ── fichas completas
for (const [k, d] of Object.entries(CATALOGO)) ok(d.clase && d.nombre && d.precio >= 0, `${k}: ficha incompleta`);

// ── lo que se escribe en una casilla de número
for (const [s, v] of [
  ['0,44', 0.44],
  ['.44', 0.44],
  [',44', 0.44],
  ['0.44', 0.44],
  ['1.024', 1024],
  ['3 200', 3200],
  ['3.200 MT/s', 3200],
  ['1.024,5', 1024.5],
  ['13 mm', 13],
  ['25.6 GB/s', 25.6],
])
  ok(readNum(s) === v, `«${s}» se lee ${readNum(s)}`);
ok(isNaN(readNum('nada')), 'un texto no es un número');

console.log(mal ? `${mal} fallos en el modelo` : `modelo del equipo: ${hechas} comprobaciones y 60.000 acciones al azar, bien`);
process.exit(mal ? 1 : 0);
