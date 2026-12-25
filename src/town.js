// Plano del pueblo: qué hay y dónde. Se apoya en el terreno; sin nada de dibujo.
import { ROTULO } from './config.js';
import {
  CIMA,
  RIVER,
  ISLE,
  buildTerrain,
  despeja,
  ROADS,
  RAIL,
  nearestRoad,
  pad,
  ground,
  land,
  routeTo as route,
} from './terrain.js';
import { asienta, pavimenta, EXPLANADAS, FACHADAS } from './red.js';
import { alisa } from './alisa.js';
export { ROADS, RAIL } from './terrain.js';
CIMA.yaw = Math.atan2(0 - CIMA.x, 20 - CIMA.z);
/** La central, al pie de la presa. */
export const CENTRAL = {
    x: -52.5,
    z: -56,
    y: () => RIVER.S.reduce((b, p) => (Math.abs(p.z + 56) < Math.abs(b.z + 56) ? p : b)).y + 1.3,
  },
  /** Casa del farero. */
  FARERO = { x: ISLE.x + 5.4, z: ISLE.z - 1.6, yaw: Math.PI + 0.5, y: () => 1.75 };
export const PLAZA = { x: 0, z: 20, r: 9.5 };

/** Edificios. near: por dónde cae; se coloca solo en la calle (road), al lado que toque, mirando hacia ella. */
export const BUILDINGS = [
  {
    id: 'amparo',
    name: 'Se Arregla',
    short: 'La tienda',
    kind: 'shop',
    near: [-15, -9],
    w: 10,
    d: 8,
    h: 6.4,
    wall: 'brick',
    color: '#b5563f',
    awn: '#c7362c',
    sign: 'SE ARREGLA',
    sc: '#ffd27a',
    two: true,
  },
  {
    id: 'julia',
    name: 'Panadería de Margarita',
    short: 'Panadería',
    kind: 'shop',
    near: [18, -9],
    w: 9,
    d: 8,
    h: 4.4,
    wall: 'wood',
    color: '#e8c78d',
    awn: '#d9882f',
    sign: 'PANADERÍA',
    sc: '#ffb46a',
  },
  {
    id: 'omar',
    name: 'Recreativos de Lino',
    short: 'Recreativos',
    kind: 'shop',
    near: [-23, 8],
    w: 10,
    d: 8,
    h: 4.8,
    wall: 'plaster',
    color: '#3b4a78',
    awn: null,
    sign: 'RECREATIVOS',
    sc: '#6df0ff',
    neon: true,
  },
  {
    id: 'farah',
    name: 'Clínica del pueblo',
    short: 'Clínica',
    kind: 'shop',
    near: [21, 9],
    w: 11,
    d: 8.5,
    h: 4.6,
    wall: 'plaster',
    color: '#dfe9e6',
    awn: '#2f8f89',
    sign: 'CLÍNICA',
    sc: '#7ff0dc',
  },
  {
    id: 'hertha',
    name: 'Radio del valle',
    short: 'Radio',
    kind: 'radio',
    fixed: [84, -60.6, 0.12],
    court: 9,
    w: 9,
    d: 8,
    h: 4.6,
    wall: 'wood',
    color: '#8d7bc0',
    sign: 'RADIO DEL VALLE',
    sc: '#d9a8ff',
  },
  {
    id: 'walter',
    name: 'Casa de Tino',
    short: 'Tino',
    kind: 'house',
    road: 'roble',
    near: [-14, -45],
    w: 8,
    d: 7.5,
    h: 3.4,
    wall: 'wood',
    color: '#7f9f7a',
    roof: '#4a4f5c',
    two: true,
    messy: true,
  },
  {
    id: 'cine',
    name: 'Cine Lumen',
    short: 'Cine',
    kind: 'cinema',
    near: [5, -9],
    w: 12,
    d: 9,
    h: 7.2,
    wall: 'plaster',
    color: '#8f3b4c',
    sign: 'CINE LUMEN',
    sc: '#ffd98a',
    job: true,
  },
  {
    id: 'barberia',
    name: 'Barbería de Claudio',
    short: 'Barbería',
    kind: 'shop',
    near: [-43.2, -8],
    w: 7.5,
    d: 7,
    h: 4.4,
    wall: 'brick',
    color: '#7b8894',
    awn: '#33588f',
    sign: 'BARBERÍA',
    sc: '#cfe4ff',
    job: true,
    pole: true,
  },
  {
    id: 'cafeteria',
    name: 'Cafetería de Jaime',
    short: 'Cafetería',
    kind: 'diner',
    near: [38, -5],
    w: 13,
    d: 7,
    h: 3.8,
    wall: 'metal',
    color: '#c9ced4',
    sign: 'CAFETERÍA JAIME',
    sc: '#ff8a9a',
    job: true,
  },
  {
    id: 'gasolinera',
    name: 'Gasolinera de Radia',
    short: 'Gasolinera',
    kind: 'gas',
    near: [-77, -8],
    w: 8,
    d: 6,
    h: 3.6,
    wall: 'plaster',
    color: '#e9e2d2',
    sign: 'RADIA',
    sc: '#ffb05a',
    job: true,
    set: 9,
  },
  {
    id: 'escuela',
    name: 'Escuela',
    short: 'Escuela',
    kind: 'school',
    road: 'ronda',
    near: [-19, 33],
    w: 15,
    d: 8,
    h: 4.6,
    wall: 'brick',
    color: '#a8503f',
    sign: 'ESCUELA',
    sc: '#fff1c9',
    job: true,
  },
  {
    id: 'taller',
    name: 'Taller de Tino',
    short: 'Taller',
    kind: 'garage',
    road: 'ronda',
    near: [22, 34],
    w: 11,
    d: 8,
    h: 4.2,
    wall: 'metal',
    color: '#8a9aa8',
    sign: 'TALLER',
    sc: '#a8ff9a',
    job: true,
  },
  {
    id: 'bazar',
    name: 'Bazar de Simón',
    short: 'Bazar',
    kind: 'shop',
    near: [25.6, -8],
    w: 6,
    d: 7,
    h: 4,
    wall: 'wood',
    color: '#d8a3ae',
    awn: '#7a4fb5',
    sign: 'BAZAR SIMÓN',
    sc: '#ffd0f0',
    fun: true,
  },
  {
    name: 'Banco',
    kind: 'bank',
    near: [-26.4, -9],
    w: 8,
    d: 8,
    h: 5.4,
    wall: 'stone',
    color: '#cdc4b0',
    sign: 'BANCO',
    sc: '#4a4438',
  },
  {
    name: 'Discos',
    kind: 'shop',
    near: [-5.6, -10],
    w: 7,
    d: 7,
    h: 4.2,
    wall: 'wood',
    color: '#5f8f9f',
    awn: '#efb62c',
    sign: 'DISCOS',
    sc: '#9fe8ff',
  },
  {
    name: 'Zapatería',
    kind: 'shop',
    near: [-13.2, 7],
    w: 6,
    d: 7,
    h: 4.2,
    wall: 'brick',
    color: '#9a6b4b',
    awn: '#3f6f5a',
    sign: 'ZAPATOS',
    sc: '#ffe0a8',
  },
  {
    name: 'Correos',
    kind: 'shop',
    near: [31, 11],
    w: 5.6,
    d: 7,
    h: 4.4,
    wall: 'brick',
    color: '#c2a066',
    awn: '#efb62c',
    sign: 'CORREOS',
    sc: '#ffe88a',
  },
  {
    name: 'Estación',
    short: 'Estación',
    kind: 'station',
    road: 'estacion',
    near: [2, 54.2],
    w: 11,
    d: 4.6,
    h: 3.4,
    wall: 'wood',
    color: '#c98a52',
    sign: ROTULO,
    sc: '#fff1c9',
    fixed: [-8, 53.4, 0],
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'roble',
    near: [-46, -20],
    w: 7.5,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#d9c39a',
    roof: '#8a4335',
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'roble',
    near: [4, -42],
    w: 7.5,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#8fb0c4',
    roof: '#46566e',
    two: true,
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'roble',
    near: [20, -43],
    w: 8,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#d99a7a',
    roof: '#4a4f5c',
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'roble',
    near: [-28, -42],
    w: 7.5,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#c9b0d0',
    roof: '#5a4a5c',
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'ronda',
    near: [-40, 42],
    w: 7.5,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#a8c49a',
    roof: '#6d4a3a',
    two: true,
  },
  {
    name: 'Casa',
    kind: 'house',
    road: 'ronda',
    near: [54, 30],
    w: 7.5,
    d: 7,
    h: 3.2,
    wall: 'wood',
    color: '#e0b87a',
    roof: '#46566e',
  },
];
/** Sitios sin edificio propio. look: hacia dónde queda la cámara (ángulo). */
export const SPOTS = {
  cuadro: { name: 'Cuadro de la plaza', short: 'El cuadro', x: -10, z: 11, look: 1.25 },
  farola: { name: 'Farola 4', short: 'La farola', x: 13.2, z: 3.6, look: 3.8 },
  bruno: { name: 'El banco cerrado', short: 'TodoListo' }, // delante del banco: su sitio lo pone world.js
  caseta: { name: 'Caseta de la compañía', short: 'La caseta', x: -51.5, z: 12.6, look: 3.05 },
  cartel: { name: 'La plaza', short: 'La plaza', x: 0, z: 11.8, look: 3.14 },
  deposito: { name: 'Depósito de agua', short: 'Depósito', x: -47, z: -41, look: 1.0, job: true },
};
/** Diversión y rincones: tienen icono propio en el mapa. */
export const FUN = {
  tren: { name: 'Estación de tren', short: 'Tren', icon: '🚂', x: 3.6, z: 55.6 },
  tren1: { name: 'Apeadero de El Barrizal', short: 'Apeadero', icon: '🚂', stop: 1 },
  tren2: { name: 'Apeadero de La Granja', short: 'Apeadero', icon: '🚂', stop: 2 },
  noria: { name: 'La noria', short: 'Noria', icon: '🎡', x: 37.4, z: 86.6 },
  pesca: { name: 'Embarcadero de pesca', short: 'Pesca', icon: '🎣', x: 4, z: 86.5 },
  cisne: { name: 'Barcas cisne', short: 'Cisnes', icon: '🦢', x: 49, z: 92 },
  helados: { name: 'Helados de Helena', short: 'Helados', icon: '🍦', x: 45.6, z: 80 },
  refugio: { name: 'El refugio', short: 'Refugio', icon: '🏔️', x: -16.6, z: -99.9 },
  arcade: { name: 'Máquina «Bit a bit»', short: 'Recreativa', icon: '🕹️', at: 'omar' },
  bazar: { name: 'Bazar de Simón', short: 'Bazar', icon: '🛍️', at: 'bazar' },
  futbol: { name: 'Campo de fútbol', short: 'Balón', icon: '⚽', x: -24, z: 67.8, hide: true },
  barro: { name: 'Circuito El Barrizal', short: 'Barrizal', icon: '🏁', x: -81.5, z: 11.6, panel: 0.6 },
  bajada: { name: 'Descenso de la Radio', short: 'Descenso', icon: '🏁', x: 89.3, z: -41.7, panel: 1.86 },
  vuelta: { name: 'Vuelta al pueblo', short: 'Vuelta', icon: '🏁', x: 40.9, z: 12.5, panel: 1.81 },
  barca: { name: 'La barca de vuelta', short: 'Barca', icon: '⛵', x: 72.4, z: 103.2, hide: true },
  faro: { name: 'El faro', short: 'Faro', icon: '🗼', x: 79.4, z: 109 },
  presa: { name: 'La presa', short: 'Presa', icon: '⚡', x: -53.2, z: -47.2 },
  molinos: { name: 'Los aerogeneradores', short: 'Molinos', icon: '⚡', x: -113.4, z: -31.8 },
  granja: { name: 'La granja', short: 'Granja', icon: '🐄', x: 90, z: 31 },
  gallinero: { name: 'El gallinero de Tino', short: 'Gallinero', icon: '🐔', x: 92.9, z: 6 },
  camping: { name: 'El camping', short: 'Camping', icon: '⛺', x: -97, z: -40 },
  fuente: { name: 'La fuente de la plaza', short: 'La fuente', icon: '⚡', x: 2.8, z: 29 },
  cabina: { name: 'La cabina', short: 'Cabina', icon: '☎️', x: -5.4, z: 28.6, hide: true },
  caja: { name: 'Una caja', short: 'Caja', icon: '📦', x: 29.6, z: -6.6, hide: true },
  muneco: { name: 'Un muñeco de nieve', short: 'Muñeco', icon: '⛄', x: -106, z: -32.5, hide: true },
  gnomo: { name: 'Un enanito', short: 'Enanito', icon: '❔', x: 0, z: 60, hide: true },
  manzano: { name: 'Un manzano', short: 'Manzano', icon: '🍎', x: -41, z: -51, hide: true },
};
let done = false;
/** Coloca los edificios en sus calles y allana sus solares. */
export function layout() {
  if (done) return;
  done = true;
  buildTerrain();
  for (const b of BUILDINGS) {
    if (b.fixed) {
      [b.x, b.z, b.yaw] = b.fixed;
      if (b.court) {
        b.y = nearestRoad(b.x, b.z, 'radio').p.y + 0.1;
        pad(b.x, b.z + 2.5, b.yaw, b.w / 2 + 4.5, b.d + 3.5, b.y - 0.03, 7);
        continue;
      }
      b.y = ground(b.x + 9, b.z);
      pad(b.x, b.z - b.d / 2 + 1, b.yaw, b.w / 2 + 1, b.d / 2 + 2.4, b.y - 0.04, 3);
      continue;
    }
    const { r, p } = nearestRoad(b.near[0], b.near[1], b.road || 'mayor'),
      dx = b.near[0] - p.x,
      dz = b.near[1] - p.z,
      s = Math.sign(dx * p.tz - dz * p.tx) || 1,
      nx = p.tz * s,
      nz = -p.tx * s,
      off = r.w + r.side + (b.set ?? (b.kind === 'house' ? 5.4 : 0.35));
    b.x = p.x + nx * off;
    b.z = p.z + nz * off;
    b.yaw = Math.atan2(-nx, -nz);
    b.y = p.y + (b.kind === 'house' || b.set ? 0.12 : 0.09);
    const hd = b.d / 2 + (b.kind === 'house' ? 2.6 : b.kind === 'gas' ? 5 : 0.5),
      sh = b.kind === 'house' ? 2 : b.kind === 'gas' ? 4.4 : 0;
    pad(
      b.x + nx * (b.d / 2 - sh),
      b.z + nz * (b.d / 2 - sh),
      b.yaw,
      b.w / 2 + (b.kind === 'house' ? 1.6 : 0.8),
      hd,
      b.y - 0.02,
      b.kind === 'house' || b.set ? 5 : 2.5,
    );
  }
  pad(-86, 103, 0, 16, 9, land(-86, 103), 8);
  pad(PLAZA.x, PLAZA.z, 0, 8, 8, land(0, 12) * 0.5 + land(0, 28) * 0.5, 5);
  pad(-24, 67.8, 0, 9.4, 5.6, 2.5, 4);
  pad(-51.5, 11.8, 0, 2.6, 3.4, ground(-50, 6), 3);
  pad(-47, -41, 0, 4, 4, land(-47, -41), 5);
  pad(100.5, 26, 0, 7.5, 9.5, land(94, 25), 4);
  pad(-101, -43.6, 0, 7.4, 7.2, land(-99, -41), 6);
  pad(FUN.muneco.x, FUN.muneco.z, 0, 2.8, 2.8, land(FUN.muneco.x, FUN.muneco.z), 6);
  pad(CIMA.x, CIMA.z, CIMA.yaw, 7.5, 6, CIMA.y, 6);
  // rellanos: coches del taller, central de la presa y casa del farero
  {
    const t = BUILDINGS.find(b => b.id === 'taller'),
      s = Math.sin(t.yaw),
      c = Math.cos(t.yaw);
    pad(t.x - 10.3 * c - 2 * s, t.z + 10.3 * s - 2 * c, t.yaw, 3.4, 3.4, t.y - 0.02, 4);
  }
  pad(CENTRAL.x, CENTRAL.z, 0, 4.6, 4.2, CENTRAL.y(), 3.5);
  pad(FARERO.x + Math.sin(FARERO.yaw) * 0.6, FARERO.z + Math.cos(FARERO.yaw) * 0.6, FARERO.yaw, 3, 3, FARERO.y(), 2.2);
  // explanadas de asfalto: la de los surtidores y la de la radio
  for (const b of BUILDINGS) {
    const en = (u, v) => ({
      x: b.x + u * Math.cos(b.yaw) + v * Math.sin(b.yaw),
      z: b.z - u * Math.sin(b.yaw) + v * Math.cos(b.yaw),
      y: b.y - 0.05,
    });
    if (b.kind === 'gas') EXPLANADAS.push({ ...en(0, 5.7), yaw: b.yaw, hw: 7.5, hl: 6 });
    if (!b.fixed && !['house', 'gas', 'radio', 'station'].includes(b.kind))
      FACHADAS.push({ ...en(0, 0.5 + (b.set || 0) / 2), yaw: b.yaw, hw: b.w / 2 + 0.25, hl: 1.1 + (b.set || 0) / 2 });
    if (b.kind === 'radio') EXPLANADAS.push({ ...en(1.2, 4.6), r: 6.4 });
  }
  despeja();
  asienta();
  alisa(BUILDINGS);
  pavimenta();
  for (const o of [SPOTS, FUN]) for (const k in o) if (o[k].x !== undefined) o[k].y = ground(o[k].x, o[k].z);
}
const F = id => BUILDINGS.find(b => b.id === id) || SPOTS[id] || FUN[id];
export const nameOf = id => F(id)?.name,
  shortOf = id => F(id)?.short;
export const routeTo = route;
