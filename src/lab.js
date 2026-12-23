// El laboratorio, sin dibujo: piezas, huecos, normas y progreso de la misión.
// La vista 3D (labview.js) y el jugador automático de las pruebas usan exactamente las mismas acciones.
//
// EJEMPLO MÍNIMO. Solo sabe de placas y memorias. Está para enseñar el contrato que usa main.js:
//   lab.cur · lab.stage · lab.ready · lab.step(dt) · lab.act([…]) · lab.predict(i) · lab.answer(x) · lab.hints · lab.fails · lab.stars() · lab.on(f)
// Al crecer, cada tipo de pieza va en CATALOGO con lo que mide, dónde encaja y qué aporta a las lecturas.
import { readNum } from './util.js';

/** size: ancho y fondo en la mesa. encaja: tipo de hueco que admite. huecos: [x, z, tipo] respecto al centro de la pieza. */
export const CATALOGO = {
  placa: {
    name: 'Placa base',
    size: [6.4, 5.6],
    huecos: { A1: [1.0, -0.6, 'ddr5'], A2: [1.55, -0.6, 'ddr5'], B1: [2.1, -0.6, 'ddr5'], B2: [2.65, -0.6, 'ddr5'] },
  },
  ddr5: { name: 'Módulo DDR5', size: [0.4, 3], encaja: 'ddr5' },
  ddr4: { name: 'Módulo DDR4', size: [0.4, 3], encaja: 'ddr4' },
};

export class Lab {
  constructor(level) {
    this.level = level;
    this.parts = [];
    this.map = new Map();
    this.t = 0;
    this.stage = 0;
    this.hold = 0;
    this.done = false;
    this.ready = true;
    this.encendido = false;
    this.listeners = [];
    this.hist = [];
    this.answers = {};
    this.fails = 0;
    this.hints = 0;
    for (const [id, type, x, z, props] of level.parts || []) this.addPart(id, type, x, z, props);
  }
  on(f) {
    this.listeners.push(f);
  }
  emit(type, data = {}) {
    this.hist.push({ type, id: data.part?.id, t: this.t });
    for (const f of this.listeners) f(type, data);
  }
  addPart(id, type, x, z, props = {}) {
    const D = CATALOGO[type];
    if (!D) throw new Error('Pieza desconocida: ' + type);
    const p = { id, type, x, z, x0: x, z0: z, name: D.name, en: null, ...props };
    this.parts.push(p);
    this.map.set(id, p);
    return p;
  }
  part(id) {
    return this.map.get(id);
  }

  // ───── huecos ─────
  /** Todos los huecos de la mesa: { id: 'placa.A2', x, z, tipo, lleno }. */
  huecos() {
    return this.parts.flatMap(p =>
      Object.entries(CATALOGO[p.type].huecos || {}).map(([k, [x, z, tipo]]) => {
        const id = p.id + '.' + k;
        return { id, k, x: p.x + x, z: p.z + z, tipo, lleno: this.parts.find(q => q.en === id) };
      }),
    );
  }
  hueco(id) {
    return this.huecos().find(h => h.id === id);
  }

  // ───── acciones del jugador ─────
  /** Con el equipo encendido no se toca nada: es la misma norma que en el taller. */
  vivo() {
    if (!this.encendido) return false;
    this.fails++;
    this.emit('peligro', { text: 'Con el equipo encendido no se toca nada. Primero se apaga y se desenchufa.' });
    return true;
  }
  pon(id, hueco) {
    const p = this.part(id),
      h = this.hueco(hueco);
    if (!p || !h || this.vivo()) return false;
    if (h.lleno) {
      this.emit('msg', { text: 'Esa ranura ya está ocupada.' });
      return false;
    }
    if (CATALOGO[p.type].encaja !== h.tipo) {
      this.emit('noencaja', {
        part: p,
        text: 'No entra: la muesca no coincide con la ranura. No se fuerza, se comprueba qué pieza es.',
      });
      return false;
    }
    p.en = hueco;
    this.emit('pon', { part: p });
    return true;
  }
  quita(id) {
    const p = this.part(id);
    if (!p?.en || this.vivo()) return false;
    p.en = null;
    p.x = p.x0;
    p.z = p.z0;
    this.emit('quita', { part: p });
    return true;
  }
  enciende(v = !this.encendido) {
    this.encendido = v;
    this.emit(v ? 'enciende' : 'apaga');
  }

  // ───── lecturas: lo que diría un programa de diagnóstico ─────
  /** Memoria montada. DDR5-5600: 5.600 millones de transferencias por segundo × 8 bytes = 44,8 GB/s por canal. */
  get memoria() {
    const m = this.parts.filter(p => p.en && p.gb),
      canales = new Set(m.map(p => p.en.split('.')[1][0])).size;
    return { modulos: m.length, gb: m.reduce((a, p) => a + p.gb, 0), canales, ancho: canales * 44.8 };
  }
  /** ¿Arranca? De momento basta con tener memoria. */
  get arranca() {
    return this.encendido && this.memoria.modulos > 0;
  }

  // ───── progreso ─────
  get cur() {
    return this.level.stages?.[this.stage];
  }
  step(dt) {
    this.t += dt;
    this.check(dt);
  }
  check(dt) {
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
      ok = q.options ? x === q.good : Math.abs(n - g) <= Math.abs(g) * (q.tol ?? 0.04) + 1e-9;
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

  /** Una acción escrita como lista. La usan las pruebas y las pistas. */
  act(a) {
    const [k, x, y] = a;
    return k === 'pon'
      ? this.pon(x, y)
      : k === 'quita'
        ? this.quita(x)
        : k === 'on'
          ? this.enciende(true)
          : k === 'off'
            ? this.enciende(false)
            : k === 'p'
              ? this.predict(x)
              : k === 'a'
                ? this.answer(typeof x === 'function' ? x(this) : x)
                : undefined;
  }
  /** ¿Está ya hecha esta acción? Sirve para que la pista señale el primer paso que falta. */
  hecha([k, x, y]) {
    return k === 'pon'
      ? this.part(x).en === y
      : k === 'quita'
        ? !this.part(x).en
        : k === 'on'
          ? !!this.encendido
          : k === 'off'
            ? !this.encendido
            : k === 'a'
              ? this.answers['a' + this.stage] === true
              : true;
  }
}
