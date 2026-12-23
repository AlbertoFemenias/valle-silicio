// El laboratorio de una misión: junta el modelo del equipo, las etapas y lo que se ha hecho. Sin dibujo.
// La vista 3D, los paneles, las pistas y el jugador automático usan exactamente las mismas acciones: lab.act(['pon', 'r1', 'placa.A2']).
//   lab.eq: el equipo de la mesa · lab.ne: el de Nerea, si lo hay · lab.d: datos sueltos de la misión · lab.linea: lo que se ha escrito en el informe
import { FONDO } from './equipo.js';
import { CATALOGO, AGUJEROS } from './catalogo.js';
import { PLANO } from './planos.js';
import { readNum } from './util.js';

const HERR = { PH2: 'el destornillador', llave: 'la llave de separadores' };
/** Lo que se le dice a quien juega cuando algo no se puede. Las claves salen del modelo. */
export const MOTIVOS = {
  'con-corriente': 'Está enchufado. Primero se apaga, se desenchufa, y luego se toca.',
  'sin-corriente': 'No pasa nada: está desenchufado.',
  'no-hace-nada': 'No pasa nada. A la placa no le llega corriente.',
  'se-apaga': 'Un chasquido, un amago de girar… y se apaga.',
  'sin-disipador': 'Sin disipador no se enciende: en segundos se pondría a cien grados.',
  'no-encaja': 'No entra: la muesca no coincide. No se fuerza, se comprueba qué pieza es.',
  ocupado: 'Ahí ya hay algo.',
  'ya-puesta': 'Ya está puesta.',
  'palanca-cerrada': 'La palanca del zócalo está bajada. Ábrela antes.',
  girada: 'No asienta. Mira el triángulo dorado: tiene que caer en la esquina marcada del zócalo.',
  'pin-doblado': 'No baja: hay algún pin torcido. Si aprietas, lo rompes.',
  'pin-bien': 'Ese está recto. No lo toques.',
  tapado: r => `No llegas: lo tapa ${{ placa: 'la placa', disipador: 'el disipador' }[r.clase] || 'otra pieza'}.`,
  'hay-pasta': 'Ya tiene pasta. Límpiala antes de poner más.',
  'falta-cpu': 'Falta el procesador, o su palanca no está cerrada.',
  herramienta: r => `Con eso no. Hace falta ${HERR[r.hace]}.`,
  'no-entra': 'Ese tornillo es demasiado ancho para esta rosca.',
  'sin-separador': 'Debajo no hay separador: el tornillo no agarra nada.',
  'sin-separadores': 'Sin separadores, la placa tocaría el metal. Pon alguno antes.',
  atornillada: 'No sale: todavía tiene tornillos.',
  'no-cabe': 'Esa placa no cabe en esta caja.',
  'ya-esta': 'Eso ya está.',
};

const ranura = h => h.split('.')[1];
/** Cada acción: f la hace, h dice si ya está hecha y t es el texto de la última pista. */
export const ACC = {
  pon: {
    f: (l, id, h) => l.eq.pon(id, h),
    h: (l, id, h) => l.eq.pieza(id).en === h,
    t: (l, id, h) => `Lleva ${l.nombre(id)} ${ranura(h) === 'CPU' ? 'al zócalo' : 'a la ranura ' + ranura(h)}.`,
  },
  quita: {
    f: (l, id) => l.eq.quita(id),
    h: (l, id) => !l.eq.pieza(id).en,
    t: (l, id) => `Saca ${l.nombre(id)} de su ranura.`,
  },
  asienta: {
    f: (l, id) => (l.eq.pieza(id)?.asiento === FONDO ? { ok: false, motivo: 'ya-esta' } : l.eq.asienta(id)),
    h: (l, id) => l.eq.pieza(id).asiento === FONDO,
    t: (l, id) => `Pulsa ${l.nombre(id)} para apretarla hasta que cierren las dos pestañas.`,
  },
  enchufa: {
    f: (l, v) => l.eq.enchufa(v),
    h: (l, v) => l.eq.enchufado === v,
    t: (l, v) => (v ? 'Enchufa el cable de la corriente.' : 'Desenchufa el cable de la corriente.'),
  },
  on: {
    f: l => {
      if (l.eq.encendido) return { ok: true };
      const r = l.eq.pulsa();
      if (r.motivo === 'se-apaga') l.d.intento = true;
      return r;
    },
    h: l => l.eq.encendido || (!!l.d.intento && l.stage === 0),
    t: () => 'Pulsa el botón de encendido.',
  },
  rosca: { f: (l, r) => ((l.rosca = r), { ok: true }), h: (l, r) => l.rosca === r, t: (l, r) => `Coge un tornillo ${r}.` },
  off: {
    f: l => (l.eq.encendido ? l.eq.pulsa() : { ok: true }),
    h: l => !l.eq.encendido,
    t: () => 'Apágalo con el botón de encendido.',
  },
  pulsera: {
    f: (l, v = true) => ((l.eq.pulsera = v), { ok: true }),
    h: (l, v = true) => l.eq.pulsera === v,
    t: () => 'Ponte la pulsera antiestática. Está abajo, con las herramientas.',
  },
  mano: {
    f: (l, h) => ((l.eq.mano = h), { ok: true }),
    h: (l, h) => l.eq.mano === h,
    t: (l, h) => (h ? `Coge ${HERR[h]}. Está abajo.` : 'Deja la herramienta.'),
  },
  separador: {
    f: (l, a, v) => l.eq.separador(a, v),
    h: (l, a, v) => l.eq.separadores.has(a) === v,
    t: (l, a, v) =>
      v ? 'Pon un separador donde está la marca.' : 'Quita el separador que no coincide con ningún agujero de la placa.',
  },
  sacaplaca: {
    f: l => l.eq.quita(l.eq.placa.id),
    h: l => l.eq.placa.en !== 'chasis',
    t: () => 'Pulsa la placa para sacarla de la caja.',
  },
  meteplaca: { f: l => l.eq.meteplaca(), h: l => l.eq.placa.en === 'chasis', t: () => 'Pulsa la placa para meterla en la caja.' },
  atornilla: {
    f: (l, a, r) => l.eq.atornilla(a, r),
    h: (l, a) => !!l.eq.tornillos.get(a)?.firme,
    t: (l, a, r) => `Pon un tornillo ${r} en el agujero marcado.`,
  },
  destornilla: { f: (l, a) => l.eq.destornilla(a), h: (l, a) => !l.eq.tornillos.has(a), t: () => 'Quita el tornillo marcado.' },
  palanca: {
    f: (l, v) => l.eq.muevepalanca(v),
    h: (l, v) => l.eq.palanca === v,
    t: (l, v) => (v ? 'Levanta la palanca del zócalo.' : 'Baja la palanca del zócalo.'),
  },
  gira: {
    f: l => l.eq.gira(),
    h: l => !l.eq.cpu.giro,
    t: () => 'Pulsa el procesador para girarlo hasta que su triángulo quede en la esquina marcada.',
  },
  endereza: { f: (l, i) => l.eq.endereza(i), h: (l, i) => !l.eq.doblados.has(i), t: () => 'Endereza el pin marcado.' },
  pasta: { f: (l, c) => l.eq.ponpasta(c), h: (l, c) => l.eq.pasta === c, t: (l, c) => `Pon pasta térmica: ${c}.` },
  limpia: { f: l => l.eq.limpiapasta(), h: l => l.eq.pasta === 'nada', t: () => 'Limpia la pasta vieja con alcohol.' },
  plastico: { f: l => l.eq.quitaplastico(), h: l => !l.eq.plastico, t: () => 'Despega el plástico de la base del disipador.' },
  disipador: {
    f: (l, v) => (v ? l.eq.montadisipador() : l.eq.desmontadisipador()),
    h: (l, v) => !!l.eq.disipador.en === v,
    t: (l, v) => (v ? 'Pulsa el disipador para ponerlo sobre el procesador.' : 'Pulsa el disipador para quitarlo.'),
  },
  aprieta: {
    f: (l, i) => l.eq.aprieta(i),
    h: (l, i) => l.eq.apretados.includes(i),
    t: () => 'Aprieta el tornillo marcado. Después, el de la esquina contraria.',
  },
  ventilador: {
    f: (l, d) => l.eq.enchufaventilador(d),
    h: (l, d) => l.eq.ventilador === d,
    t: (l, d) => `Conecta el ventilador a ${d}.`,
  },
  marca: {
    f: (l, k) => {
      const b = l.cur.busca[l.d.marcadas?.length || 0];
      if (!b || !PLANO[k]) return { ok: false, motivo: 'nada' };
      // Las cuatro ranuras de memoria valen todas cuando se busca «una ranura de memoria».
      if (k !== b.k && !(b.vale || []).includes(k))
        return { ok: false, motivo: 'otra', texto: `Eso es «${PLANO[k].es}». ${b.no || 'No es lo que describe.'}` };
      (l.d.marcadas ||= []).push(k);
      return { ok: true, dice: b.si };
    },
    h: () => false,
    t: (l, k) => `Es ${PLANO[k].en} en el plano del manual: ${PLANO[k].es.toLowerCase()}.`,
  },
  linea: {
    f: (l, k, v) => ((l.linea[k] = v), { ok: true }),
    h: (l, k, v) => String(l.linea[k]) === String(v),
    t: l => l.level.pistaInforme || 'Completa el informe.',
  },
  // Pedir la ficha de Reme cuando no hay internet: ayuda, así que cuenta como pista.
  ficha: {
    f: l => ((l.d.ficha = l.stage), l.hints++, { ok: true }),
    h: l => l.d.ficha === l.stage,
    t: () => 'Pide la ficha a Reme.',
  },
  p: { f: (l, i) => (l.predict(i), { ok: true }), h: () => true },
  a: { f: (l, x) => ({ ok: l.answer(typeof x === 'function' ? x(l) : x) }), h: l => l.answers['a' + l.stage] === true },
};

export class Lab {
  /** antes: lo que se escribió en informes de misiones anteriores. */
  constructor(level, antes = {}) {
    this.level = level;
    this.antes = antes;
    this.t = 0;
    this.stage = 0;
    this.hold = 0;
    this.done = false;
    this.ready = true;
    this.listeners = [];
    this.hist = [];
    this.answers = {};
    this.fails = 0;
    this.hints = 0;
    this.d = {};
    this.linea = {};
    this.vistas = new Set(); // lecturas que ya se han visto con el equipo encendido
    this.eq = null;
    this.ne = null;
    level.monta(this);
  }
  on(f) {
    this.listeners.push(f);
  }
  emit(type, data = {}) {
    this.hist.push({ type, k: data.a?.[0], t: this.t });
    for (const f of this.listeners) f(type, data);
  }
  nombre(id) {
    const p = this.eq.pieza(id);
    return (
      this.level.nombres?.[id] ||
      { cpu: 'el procesador', memoria: 'la memoria', placa: 'la placa', disipador: 'el disipador' }[p.clase]
    );
  }
  get encendido() {
    return !!this.eq?.encendido;
  }
  get lecturas() {
    return this.eq.lecturas();
  }

  // ───── acciones ─────
  accion(k) {
    return this.level.acc?.[k] || ACC[k];
  }
  act(a) {
    const [k, ...x] = a,
      A = this.accion(k);
    if (!A) throw new Error('Acción desconocida: ' + k);
    if (k === 'p' || k === 'a') return A.f(this, ...x).ok;
    const r = A.f(this, ...x) || { ok: true };
    if (r.ok) {
      this.mira();
      this.emit('hecho', { a, r });
    } else {
      const tapa = r.por && this.eq.pieza(r.por)?.clase,
        m = r.texto || MOTIVOS[r.motivo],
        text = typeof m === 'function' ? m({ ...r, clase: tapa }) : m;
      // Tocar con corriente o forzar algo cuenta como fallo. Que algo esté tapado o ya puesto, no.
      if (['con-corriente', 'no-encaja', 'otra', 'no-entra', 'mal'].includes(r.motivo)) this.fails++;
      this.emit(r.motivo === 'con-corriente' ? 'peligro' : 'no', { a, r, text });
    }
    return r.ok;
  }
  /** Apunta lo que se está leyendo ahora mismo: hay etapas que piden haber visto las dos caras de algo. */
  mira() {
    if (!this.eq) return;
    const L = this.eq.lecturas();
    if (L.estado === 'arranca') this.vistas.add('canales' + L.memoria.canales);
    if (L.luz) this.vistas.add('luz' + L.luz);
  }
  hecha([k, ...x]) {
    return !!this.accion(k)?.h?.(this, ...x);
  }

  // ───── progreso ─────
  get cur() {
    return this.level.stages?.[this.stage];
  }
  step(dt) {
    this.t += dt;
    const s = this.cur;
    if (!s || this.done || !this.ready) return;
    if (s.predict && this.answers['p' + this.stage] === undefined) return;
    const ok = s.ask ? this.answers['a' + this.stage] === true : !!s.test(this);
    this.hold = ok ? this.hold + dt : 0;
    if (ok && this.hold >= (s.ask ? 0 : (s.hold ?? 0.6))) this.advance();
  }
  advance() {
    const s = this.cur;
    this.hold = 0;
    this.stage++;
    const last = this.stage >= this.level.stages.length;
    if (last) this.done = true;
    else this.level.stages[this.stage].setup?.(this);
    this.emit('stage', { done: s, last });
  }
  predict(i) {
    this.answers['p' + this.stage] = i;
  }
  answer(x) {
    const q = this.cur?.ask;
    if (!q) return false;
    const g = typeof q.value === 'function' ? q.value(this) : q.value,
      n = typeof x === 'number' ? x : readNum(x),
      ok = q.options ? x === q.good : Math.abs(n - g) <= Math.abs(g) * (q.tol ?? 0.02) + 1e-9;
    if (ok) this.answers['a' + this.stage] = true;
    else {
      this.fails++;
      this.emit('wrong');
    }
    return ok;
  }
  stars() {
    return 1 + (this.fails ? 0 : 1) + (this.hints ? 0 : 1);
  }
}
export { CATALOGO, AGUJEROS };
