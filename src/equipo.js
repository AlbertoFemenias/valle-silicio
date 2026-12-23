// EL MODELO DEL EQUIPO, sin dibujo. La mesa, la radio, el informe y las pruebas leen de aquí.
// Regla de oro: ninguna misión escribe una lectura. Todo sale de qué piezas hay y cómo están puestas.
// Toda acción devuelve { ok, motivo, …datos }. «motivo» es una clave: el texto que ve quien juega lo pone la interfaz.
import { CATALOGO, AGUJEROS, DEBAJO } from './catalogo.js';

export const SUELTA = 0,
  MEDIAS = 0.5,
  FONDO = 1;
const si = (d = {}) => ({ ok: true, ...d }),
  no = (motivo, d = {}) => ({ ok: false, motivo, ...d });

export class Equipo {
  /** piezas: { id: modelo }. */
  constructor(piezas = {}) {
    this.piezas = new Map();
    this.enchufado = false;
    this.encendido = false;
    this.pulsera = false;
    this.mano = null; // herramienta: 'PH2' | 'llave' | null
    this.separadores = new Set(); // agujeros de la bandeja con separador
    this.tornillos = new Map(); // agujero → { rosca, firme }
    this.cables = { ATX24: SUELTA, EPS: SUELTA };
    this.notas = []; // lo que acabará en el informe sin que nadie lo pida
    for (const [id, modelo] of Object.entries(piezas)) this.trae(id, modelo);
  }
  trae(id, modelo) {
    if (!CATALOGO[modelo]) throw new Error('Modelo desconocido: ' + modelo);
    this.piezas.set(id, { id, modelo, ...CATALOGO[modelo], en: null, asiento: SUELTA });
    return this;
  }
  pieza(id) {
    return this.piezas.get(id);
  }
  clase(c) {
    return [...this.piezas.values()].filter(p => p.clase === c);
  }
  get placa() {
    return this.clase('placa')[0];
  }
  get chasis() {
    return this.clase('chasis')[0];
  }
  /** Qué pieza ocupa un hueco: 'placa.A2'. */
  ocupa(hueco) {
    return [...this.piezas.values()].find(p => p.en === hueco);
  }

  // ───── corriente ─────
  enchufa(v = true) {
    this.enchufado = v;
    if (!v) this.encendido = false;
    return si();
  }
  /** Botón. Un cortocircuito corta la corriente al momento: se intenta y no se queda encendido. */
  pulsa() {
    if (this.encendido) {
      this.encendido = false;
      return si();
    }
    const e = this.energia();
    if (e !== 'bien') return no(e);
    this.encendido = true;
    return si();
  }
  energia() {
    if (!this.enchufado) return 'sin-corriente';
    if (this.cables.ATX24 < FONDO) return 'no-hace-nada';
    if (this.corto().length) return 'se-apaga';
    return 'bien';
  }
  /** Separadores que tocan la placa por detrás donde no hay agujero. */
  corto() {
    const p = this.placa;
    if (p?.en !== 'chasis') return [];
    const suyos = new Set(AGUJEROS[p.formato]);
    return DEBAJO[p.formato].filter(a => this.separadores.has(a) && !suyos.has(a));
  }

  // ───── tocar ─────
  /** Antes de tocar nada: sin corriente. La estática no rompe al azar, pero queda apuntada. */
  toca() {
    if (this.enchufado) return no('con-corriente');
    if (!this.pulsera && !this.notas.includes('sin-pulsera')) this.notas.push('sin-pulsera');
    return null;
  }
  /** Coloca una pieza en un hueco. asiento MEDIAS: apoyada, sin que cierren las pestañas. */
  pon(id, hueco, asiento = MEDIAS) {
    const p = this.pieza(id),
      [due, k] = hueco.split('.'),
      d = this.pieza(due);
    if (!p || !d?.ofrece?.[k]) return no('no-existe');
    const t = this.toca();
    if (t) return t;
    if (p.en) return no('ya-puesta');
    if (this.ocupa(hueco)) return no('ocupado');
    if (p.encaja !== d.ofrece[k]) return no('no-encaja', { pide: p.encaja, hay: d.ofrece[k] });
    p.en = hueco;
    p.asiento = asiento;
    return si();
  }
  /** Aprieta hasta el fondo: cierran las dos pestañas. */
  asienta(id) {
    const p = this.pieza(id);
    if (!p?.en) return no('no-esta-puesta');
    const t = this.toca();
    if (t) return t;
    p.asiento = FONDO;
    return si();
  }
  quita(id) {
    const p = this.pieza(id);
    if (!p?.en) return no('no-esta-puesta');
    const t = this.toca();
    if (t) return t;
    if (p.clase === 'placa' && this.tornillos.size) return no('atornillada');
    p.en = null;
    p.asiento = SUELTA;
    return si();
  }
  conecta(cable, asiento = FONDO) {
    if (!(cable in this.cables)) return no('no-existe');
    const t = this.toca();
    if (t) return t;
    this.cables[cable] = asiento;
    return si();
  }

  // ───── chasis, separadores y tornillos ─────
  separador(agujero, poner = true) {
    if (!DEBAJO.ATX.includes(agujero) || !this.chasis) return no('no-existe');
    const t = this.toca();
    if (t) return t;
    if (this.placa?.en === 'chasis') return no('tapado', { por: this.placa.id });
    if (this.mano !== 'llave') return no('herramienta', { hace: 'llave' });
    if (this.separadores.has(agujero) === poner) return no(poner ? 'ocupado' : 'no-esta-puesta');
    this.separadores[poner ? 'add' : 'delete'](agujero);
    return si();
  }
  meteplaca() {
    const p = this.placa,
      c = this.chasis;
    if (!p || !c) return no('no-existe');
    const t = this.toca();
    if (t) return t;
    if (p.en) return no('ya-puesta');
    if (!c.formatos.includes(p.formato)) return no('no-cabe', { pide: p.formato, hay: c.formatos });
    if (!AGUJEROS[p.formato].some(a => this.separadores.has(a))) return no('sin-separadores');
    p.en = 'chasis';
    p.asiento = FONDO;
    return si();
  }
  atornilla(agujero, rosca) {
    const p = this.placa,
      c = this.chasis;
    if (p?.en !== 'chasis') return no('no-esta-puesta');
    const t = this.toca();
    if (t) return t;
    if (this.mano !== 'PH2') return no('herramienta', { hace: 'PH2' });
    if (!AGUJEROS[p.formato].includes(agujero)) return no('no-hay-agujero');
    if (!this.separadores.has(agujero)) return no('sin-separador');
    if (this.tornillos.has(agujero)) return no('ocupado');
    // 6-32 es más ancho (3,5 mm) que M3 (3 mm): en rosca M3 no entra; al revés, entra y no sujeta.
    if (rosca === '6-32' && c.rosca === 'M3') return no('no-entra', { pide: c.rosca });
    this.tornillos.set(agujero, { rosca, firme: rosca === c.rosca });
    return si({ firme: rosca === c.rosca });
  }
  destornilla(agujero) {
    if (!this.tornillos.has(agujero)) return no('no-esta-puesta');
    const t = this.toca();
    if (t) return t;
    if (this.mano !== 'PH2') return no('herramienta', { hace: 'PH2' });
    this.tornillos.delete(agujero);
    return si();
  }

  // ───── lecturas ─────
  /** Primera luz de aviso que se queda encendida, en el orden en que la placa comprueba. null: arranca. */
  aviso() {
    const cpu = this.placa && this.ocupa(this.placa.id + '.CPU');
    if (!cpu || cpu.asiento < FONDO || this.cables.EPS < FONDO) return 'CPU';
    const m = this.memorias();
    // Un módulo a medias da contactos dudosos. En la realidad a veces arranca sin él; aquí la placa siempre se queja.
    if (!m.length || m.some(p => p.asiento < FONDO)) return 'DRAM';
    return null;
  }
  memorias() {
    return this.clase('memoria').filter(p => p.en);
  }
  /** Ancho de banda = velocidad × 8 bytes × canales. DDR4-3200: 25,6 GB/s por canal. */
  memoria() {
    const m = this.memorias(),
      b = this.placa;
    if (!m.length) return { gb: 0, modulos: 0, canales: 0, mts: 0, ancho: 0 };
    const canales = new Set(m.map(p => b.canales[p.en.split('.')[1]])).size,
      mts = Math.min(b.memMax, ...m.map(p => p.mts));
    return { gb: m.reduce((a, p) => a + p.gb, 0), modulos: m.length, canales, mts, ancho: (mts * 8 * canales) / 1000 };
  }
  /** Todo lo que se puede saber desde fuera, ahora mismo. */
  lecturas() {
    if (!this.encendido) return { estado: this.enchufado ? 'apagado' : 'sin-corriente' };
    const luz = this.aviso();
    return luz ? { estado: 'no-arranca', luz } : { estado: 'arranca', memoria: this.memoria() };
  }
  /** Foto del montaje, para comparar y para deshacer. */
  foto() {
    return JSON.stringify([
      [...this.piezas.values()].map(p => [p.id, p.en, p.asiento]).sort(),
      [...this.separadores].sort(),
      [...this.tornillos].sort(),
      this.cables,
    ]);
  }
}

// ───── compatibilidad: se calcula con las fichas, antes de abrir ninguna caja ─────
const REGLAS = [
  ['cpu', 'placa', (c, p) => c.encaja !== p.zocalo && ['zocalo', c.encaja, p.zocalo]],
  ['memoria', 'placa', (m, p) => !Object.values(p.ofrece).includes(m.encaja) && ['memoria', m.encaja, p.ofrece.A1]],
  ['placa', 'chasis', (p, c) => !c.formatos.includes(p.formato) && ['formato', p.formato, c.formatos]],
  ['disipador', 'cpu', (d, c) => !d.zocalos.includes(c.encaja) && ['anclaje', d.zocalos, c.encaja]],
  ['disipador', 'chasis', (d, c) => d.alto > c.maxDisipador && ['alto', d.alto, c.maxDisipador]],
];
/** modelos: lista de claves del catálogo. Devuelve cada choque con los dos datos que lo demuestran. */
export function choques(modelos) {
  const P = modelos.map(m => ({ modelo: m, ...CATALOGO[m] })),
    r = [];
  for (const [a, b, f] of REGLAS)
    for (const x of P.filter(p => p.clase === a))
      for (const y of P.filter(p => p.clase === b)) {
        const c = f(x, y);
        if (c) r.push({ a: x.modelo, b: y.modelo, que: c[0], pide: c[1], hay: c[2] });
      }
  return r;
}
export const coste = modelos => modelos.reduce((a, m) => a + CATALOGO[m].precio, 0);
