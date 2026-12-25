// El laboratorio de una misión: junta el modelo del equipo, las etapas y lo que se ha hecho. Sin dibujo.
// La vista 3D, los paneles, las pistas y el jugador automático usan exactamente las mismas acciones: lab.act(['pon', 'r1', 'placa.A2']).
//   lab.eq: el equipo de la mesa · lab.ne: el de Nerea, si lo hay · lab.d: datos sueltos de la misión · lab.linea: lo que se ha escrito en el informe
import { FONDO, Equipo } from './equipo.js';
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
  'no-esta-puesta': 'Eso no está puesto todavía.',
  'sin-ventilador': 'Ahí va el cable del ventilador del disipador. Monta antes el disipador.',
  tapa: 'La tapa no se quita a mano: protege los contactos. Salta sola al cerrar la palanca con el procesador dentro.',
  'tapa-fuera': 'Guárdala con la caja de la placa: si algún día hay que mandarla a reparar, la suelen pedir.',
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
    t: (l, id) => `Arrastra ${l.nombre(id)} fuera de su ranura.`,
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
  tapa: { f: l => l.eq.tocatapa(), h: () => true },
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
    h: (l, k) => (l.cur?.busca || []).findIndex(b => b.k === k) < (l.d.marcadas?.length || 0),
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

/** Fallos que se perdonan en una misión. Al tercero, se pierde y se vuelve a empezar. */
export const MARGEN = 3;
/** Qué se rotula al perder y qué idea hay que repasar, según la causa. */
const CAUSA = {
  'con-corriente': ['CHISPAZO', 'seguridad'],
  'sin-disipador': ['RECALENTADO', null],
  'se-apaga': ['CORTOCIRCUITO', 'separadores'],
  'no-encaja': ['A LA FUERZA, NO', 'asentar'],
  girada: ['A LA FUERZA, NO', 'orientar'],
  'no-entra': ['A LA FUERZA, NO', 'roscas'],
  baila: ['A LA FUERZA, NO', 'roscas'],
  tuntun: ['AL TUNTÚN, NO', null],
};
const CUENTAN = ['con-corriente', 'no-encaja', 'otra', 'no-entra', 'mal', 'girada', 'sin-disipador'];
/** Probar a encender no es tocar. Lo demás, sí. */
const NO_TOCA = ['on', 'off', 'enchufa', 'pulsera', 'mano', 'rosca'];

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
    this.casis = 0;
    this.perdida = null; // { titulo, texto, idea } cuando la misión se ha perdido
    this.hints = 0;
    this.d = {};
    this.linea = {};
    this.vistas = new Set(); // lecturas que ya se han visto con el equipo encendido
    this.eq = null;
    this.ne = null;
    level.monta(this);
    this.perdidas = 0;
    this.guarda();
  }
  /** Apunta cómo está todo al empezar la etapa, por si se pierde y hay que volver aquí. */
  guarda() {
    const { eq, ne, d, linea, answers, rosca, stage, hist } = this;
    this.punto = structuredClone({
      eq: eq && { ...eq },
      ne: ne && { ...ne },
      d,
      linea,
      answers,
      rosca,
      stage,
      vistas: this.vistas,
    });
    this.punto.hist = hist.length;
  }
  /** Vuelve al principio de la etapa donde se perdió. Se conserva lo hecho antes y quedan dos fallos de margen. */
  retoma() {
    const p = structuredClone({ ...this.punto, hist: 0 }),
      viva = e => e && Object.assign(Object.create(Equipo.prototype), e),
      apuesta = this.answers['p' + p.stage];
    Object.assign(this, {
      eq: viva(p.eq),
      ne: viva(p.ne),
      d: p.d,
      linea: p.linea,
      answers: p.answers,
      rosca: p.rosca,
      vistas: p.vistas,
    });
    if (apuesta !== undefined) this.answers['p' + p.stage] = apuesta;
    this.perdida = null;
    this.mal = undefined;
    this.hold = 0;
    this.fails = 1;
    this.perdidas++;
    this.ready = false;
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

  /** Un fallo de verdad. grave: se pierde la misión en el acto. */
  fallo(motivo, texto, grave = false) {
    if (this.perdida) return;
    this.fails++;
    const [titulo, idea] = CAUSA[motivo] || CAUSA.tuntun;
    if (grave || this.fails >= MARGEN) {
      this.perdida = { titulo, texto, idea: idea || this.cur?.idea || this.level.ideas?.[0] || 'seguridad' };
      this.ready = false;
      this.emit('perdida', this.perdida);
    } else this.emit('marca', { quedan: MARGEN - this.fails });
  }

  // ───── acciones ─────
  accion(k) {
    return this.level.acc?.[k] || ACC[k];
  }
  act(a) {
    const [k, ...x] = a,
      A = this.accion(k);
    if (!A) throw new Error('Acción desconocida: ' + k);
    if (this.perdida) return false;
    if (k === 'p' || k === 'a') return A.f(this, ...x).ok;
    const r = A.f(this, ...x) || { ok: true };
    if (r.ok) {
      this.mira();
      this.emit('hecho', { a, r });
      if (r.mal) this.fallo('tuntun', r.mal);
      if (k === 'atornilla' && !this.eq.tornillos.get(x[0])?.firme)
        this.fallo('baila', 'Ese tornillo baila: es más fino que la rosca. Cuál toca lo dice el manual de la caja.');
      // averías: encender para ver si ha habido suerte no es diagnosticar
      if (this.level.intentos) {
        if (!NO_TOCA.includes(k)) this.d.tocado = true;
        else if (k === 'on' && this.d.tocado) {
          this.d.tocado = false;
          if (!this.cur?.test(this))
            this.fallo('tuntun', 'Has cambiado algo y sigue sin ir. Piensa qué te dicen las medidas antes de volver a probar.');
        }
      }
    } else {
      const tapa = r.por && this.eq.pieza(r.por)?.clase,
        m = r.texto || MOTIVOS[r.motivo],
        text = typeof m === 'function' ? m({ ...r, clase: tapa }) : m;
      // Tocar con corriente o forzar algo cuenta como fallo. Que algo esté tapado o ya puesto, no.
      this.emit(r.motivo === 'con-corriente' ? 'peligro' : 'no', { a, r, text });
      // En la primera misión se avisa. Después ya se sabe: tocar con corriente es perder.
      if (CUENTAN.includes(r.motivo)) this.fallo(r.motivo, text, r.motivo === 'con-corriente' && this.level.id !== '1.1');
      else if (r.motivo === 'se-apaga' && this.stage > 0)
        this.fallo('se-apaga', 'Lo has vuelto a encender con el cortocircuito dentro. Antes de dar corriente, se comprueba.');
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

  /** Una copia de la misión tal y como está, para probar cosas sin tocar la de verdad. */
  copia() {
    const viva = e => e && Object.assign(Object.create(Equipo.prototype), e),
      { eq, ne, d, linea, answers, rosca, vistas } = this,
      p = structuredClone({ eq: eq && { ...eq }, ne: ne && { ...ne }, d, linea, answers, rosca, vistas });
    return Object.assign(Object.create(Lab.prototype), this, p, {
      eq: viva(p.eq),
      ne: viva(p.ne),
      listeners: [],
      hist: [],
      fails: -99,
      perdida: null,
    });
  }
  /** Lo siguiente que hay que hacer desde donde se está: el tramo final más corto de la solución que supera la etapa y la deja como debe quedar.
   *  Si ninguno llega, se prueba con «repara», para lo que se arregla deshaciendo. null: no hay forma sin empezar la etapa otra vez. */
  siguiente() {
    const s = this.cur,
      prueba = (c, sol) => {
        let primera = null;
        for (const a of sol)
          if (!c.hecha(a)) {
            primera ||= a;
            c.act(a);
          }
        return { va: s.ask ? c.answers['a' + c.stage] === true : !!s.test(c), primera, queda: c.eq?.foto() };
      },
      ideal = this.copia(),
      p = structuredClone({ ...this.punto, hist: 0 });
    Object.assign(ideal, {
      eq: p.eq && Object.assign(Object.create(Equipo.prototype), p.eq),
      ne: p.ne && Object.assign(Object.create(Equipo.prototype), p.ne),
      d: p.d,
      linea: p.linea,
    });
    const meta = prueba(ideal, s.sol).queda;
    let vale = null;
    for (const sol of [s.sol, s.repara || []])
      for (let k = sol.length; k >= 0; k--) {
        const r = prueba(this.copia(), sol.slice(k));
        if (!r.va) continue;
        if (r.queda === meta) return r.primera;
        vale ||= r;
      }
    return vale?.primera || null;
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
    else {
      this.level.stages[this.stage].setup?.(this);
      this.guarda();
    }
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
      this.emit('wrong');
      // un despiste con la unidad o por muy poco no cuenta, dos veces como mucho
      const cerca = !q.options && [1000, 0.001].some(k => Math.abs(n * k - g) < Math.abs(g) * 0.05);
      // la misma pregunta mal dos veces es ir por descarte
      const otra = q.options && this.mal === this.stage;
      this.mal = this.stage;
      if (!(cerca && this.casis++ < 2))
        this.fallo(
          'tuntun',
          q.options
            ? otra
              ? 'Dos veces mal la misma pregunta: ibas por descarte.'
              : 'Has respondido sin tenerlo claro. Fallar es normal; probar suerte, no.'
            : 'Ese número no sale de las medidas. Se calcula, no se tantea.',
          otra,
        );
    }
    return ok;
  }
  stars() {
    return 1 + (this.fails || this.perdidas ? 0 : 1) + (this.hints ? 0 : 1);
  }
}
export { CATALOGO, AGUJEROS };
