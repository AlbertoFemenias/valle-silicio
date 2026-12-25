// EL MODELO DEL EQUIPO, sin dibujo. La mesa, la radio, el informe y las pruebas leen de aquí.
// Regla de oro: ninguna misión escribe una lectura. Todo sale de qué piezas hay y cómo están puestas.
// Toda acción devuelve { ok, motivo, …datos }. «motivo» es una clave: el texto que ve quien juega lo pone la interfaz.
import { CATALOGO, AGUJEROS, DEBAJO } from './catalogo.js';

export const SUELTA = 0,
  MEDIAS = 0.5,
  FONDO = 1;
/** Lo que añade el contacto entre procesador y disipador, en °C por vatio. De más ensucia, pero apenas cambia la temperatura. */
export const PASTA = { nada: 0.3, poca: 0.14, justa: 0.06, mucha: 0.06 };
const PLASTICO = 0.75, // la pegatina de la base, sin quitar
  TORCIDO = 0.12, // apretado por un lado antes que por el otro
  LENTO = 1.25, // ventilador en un conector de caja: gira, pero no acelera con el calor
  PARADO = 2.8, // disipador sin aire
  AIRE = 0.02; // lo que calienta la caja cada vatio que se queda dentro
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
    // Procesador y disipador en detalle. Donde no hace falta (capítulo 1), se dan por bien montados.
    this.detalle = false;
    this.palanca = false; // abierta
    this.tapa = true; // la tapa protectora del zócalo
    this.pasta = 'nada';
    this.plastico = true;
    this.apretados = []; // tornillos del disipador en el orden en que se han apretado: 0-1 / 3-2, como las agujas del reloj
    this.ventilador = null; // 'CPU_FAN' | 'CHA_FAN'
    this.rozado = false; // un cable no deja girar las aspas
    this.doblados = new Set(); // pines torcidos (PGA)
    this.sala = 21;
    for (const [id, modelo] of Object.entries(piezas)) this.trae(id, modelo);
  }
  trae(id, modelo) {
    if (!CATALOGO[modelo]) throw new Error('Modelo desconocido: ' + modelo);
    this.piezas.set(id, { id, modelo, ...CATALOGO[modelo], en: null, asiento: SUELTA, giro: 0 });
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
    if (this.detalle && this.cpu?.en && !this.disipador?.en) return 'sin-disipador';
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
    if (this.detalle && p.clase === 'cpu') {
      if (!this.palanca) return no('palanca-cerrada');
      if (p.giro) return no('girada');
      if (this.doblados.size) return no('pin-doblado');
      asiento = MEDIAS; // hasta que se baja la palanca
    }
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
    if (this.detalle && p.clase === 'cpu') {
      if (this.disipador?.en) return no('tapado', { por: this.disipador.id });
      if (!this.palanca) return no('palanca-cerrada');
    }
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

  // ───── procesador y disipador ─────
  get cpu() {
    return this.clase('cpu')[0];
  }
  get disipador() {
    return this.clase('disipador')[0];
  }
  /** Abre o cierra la palanca del zócalo. Al cerrarla con el procesador dentro, salta la tapa protectora. */
  muevepalanca(abrir = !this.palanca) {
    const t = this.toca();
    if (t) return t;
    if (this.disipador?.en) return no('tapado', { por: this.disipador.id });
    if (this.palanca === abrir) return no('ya-esta');
    this.palanca = abrir;
    const c = this.cpu;
    if (c?.en) {
      c.asiento = abrir ? MEDIAS : FONDO;
      if (!abrir) this.tapa = false;
    }
    return si();
  }
  /** La tapa no se quita a mano: protege los contactos y salta sola al cerrar la palanca. */
  tocatapa() {
    return no(this.tapa ? 'tapa' : 'tapa-fuera');
  }
  gira(id = this.cpu?.id) {
    const p = this.pieza(id);
    if (!p || p.en) return no('ya-puesta');
    const t = this.toca();
    if (t) return t;
    p.giro = (p.giro + 1) % 4;
    return si();
  }
  endereza(i) {
    const t = this.toca();
    if (t) return t;
    return this.doblados.delete(i) ? si() : no('pin-bien');
  }
  /** cantidad: poca | justa | mucha. Con pasta vieja debajo hay que limpiar antes. */
  ponpasta(cantidad) {
    const t = this.toca();
    if (t) return t;
    if (!this.cpu?.en) return no('falta-cpu');
    if (this.disipador?.en) return no('tapado', { por: this.disipador.id });
    if (this.pasta !== 'nada') return no('hay-pasta');
    if (!(cantidad in PASTA) || cantidad === 'nada') return no('no-existe');
    this.pasta = cantidad;
    return si();
  }
  limpiapasta() {
    const t = this.toca();
    if (t) return t;
    if (this.disipador?.en) return no('tapado', { por: this.disipador.id });
    if (this.pasta === 'nada') return no('ya-esta');
    this.pasta = 'nada';
    return si();
  }
  quitaplastico() {
    const t = this.toca();
    if (t) return t;
    if (this.disipador?.en) return no('tapado', { por: this.disipador.id });
    if (!this.plastico) return no('ya-esta');
    this.plastico = false;
    return si();
  }
  montadisipador() {
    const t = this.toca(),
      d = this.disipador,
      c = this.cpu;
    if (t) return t;
    if (!d) return no('no-existe');
    if (d.en) return no('ya-puesta');
    if (!c?.en || c.asiento < FONDO) return no('falta-cpu');
    if (!d.zocalos.includes(c.encaja)) return no('no-encaja', { pide: c.encaja, hay: d.zocalos });
    d.en = 'cpu';
    d.asiento = MEDIAS;
    this.apretados = [];
    return si();
  }
  aprieta(i) {
    const t = this.toca(),
      d = this.disipador;
    if (t) return t;
    if (!d?.en) return no('no-esta-puesta');
    if (!(i >= 0 && i < 4) || this.apretados.includes(i)) return no('ya-esta');
    this.apretados.push(i);
    if (this.apretados.length === 4) d.asiento = FONDO;
    return si();
  }
  /** En cruz: el segundo tornillo es el opuesto al primero, y el cuarto, el opuesto al tercero. */
  get encruz() {
    const [a, b, c, d] = this.apretados;
    return this.apretados.length === 4 && Math.abs(a - b) === 2 && Math.abs(c - d) === 2;
  }
  desmontadisipador() {
    const t = this.toca(),
      d = this.disipador;
    if (t) return t;
    if (!d?.en) return no('no-esta-puesta');
    d.en = null;
    d.asiento = SUELTA;
    this.apretados = [];
    this.ventilador = null;
    return si();
  }
  enchufaventilador(donde) {
    const t = this.toca();
    if (t) return t;
    if (!this.disipador?.en) return no('sin-ventilador');
    if (donde !== null && !['CPU_FAN', 'CHA_FAN'].includes(donde)) return no('no-existe');
    if (this.ventilador === donde) return no('ya-esta');
    this.ventilador = donde;
    return si();
  }
  aparta() {
    const t = this.toca();
    if (t) return t;
    if (!this.rozado) return no('ya-esta');
    this.rozado = false;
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
  /** Procesador a tope. Si llegaría al límite, baja su potencia hasta quedarse ahí, y rinde menos. */
  termica() {
    const c = this.cpu,
      d = this.disipador;
    if (!c?.en || !d?.en) return null;
    const contacto =
        PASTA[this.pasta] + (this.plastico ? PLASTICO : 0) + (this.apretados.length < 4 ? 0.35 : this.encruz ? 0 : TORCIDO),
      gira = !!this.ventilador && !this.rozado,
      aire = !gira ? PARADO : this.ventilador === 'CPU_FAN' ? 1 : LENTO,
      R = d.r * aire + contacto + AIRE,
      libre = this.sala + c.sostenido * R,
      frena = libre > c.limite,
      vatios = frena ? (c.limite - this.sala) / R : c.sostenido,
      temp = frena ? c.limite : libre;
    return {
      temp: Math.round(temp),
      subida: Math.round(temp) - this.sala,
      vatios: Math.round(vatios),
      rend: Math.round(100 * (vatios / c.sostenido) ** 0.4),
      frena,
      gira,
      porvatio: Math.round(((Math.round(temp) - this.sala) / Math.round(vatios)) * 100) / 100,
    };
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
    const cifras = CATALOGO[this.placa?.modelo]?.cifras;
    if (luz) return { estado: 'no-arranca', luz, ...(cifras && { codigo: cifras[luz] }) };
    const r = { estado: 'arranca', memoria: this.memoria(), ...(cifras && { codigo: cifras.bien }) };
    if (this.detalle && this.disipador) {
      r.calor = this.termica();
      if (this.ventilador !== 'CPU_FAN') r.aviso = 'CPU Fan Error';
    }
    return r;
  }
  /** Foto del montaje, para comparar y para deshacer. */
  foto() {
    return JSON.stringify([
      [...this.piezas.values()].map(p => [p.id, p.en, p.asiento]).sort(),
      [...this.separadores].sort(),
      [...this.tornillos].sort(),
      this.cables,
      this.palanca,
      this.pasta,
      this.plastico,
      this.apretados,
      this.ventilador,
      this.rozado,
      [...this.doblados],
      this.cpu?.giro,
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
