// La red de calles como una sola pieza. En vez de una cinta por calle, se calcula a qué distancia está cada punto del borde de todas a la vez:
// así los cruces salen unidos y con las esquinas redondeadas. Sin dibujo: también corre en las pruebas.
import { clamp } from './util.js';
import { ROADS, RAIL, FONDO, X0, X1, Z0, Z1, land, piso, kindAt } from './terrain.js';

export const sm = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Mínimo suave: redondea el rincón donde se juntan dos bordes. */
export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
// puntos de todas las calles, por casillas de 6 m
const L = 6;
let B = null;
const cas = (x, z) => Math.floor(x / L) * 1000 + Math.floor(z / L);
let vias = [];
function indice() {
  vias = RAIL.S.filter(
    p => !p.tun && ROADS.some(r => r.kind !== 'dirt' && r.S.some(q => Math.hypot(q.x - p.x, q.z - p.z) < r.w + r.side + 5)),
  );
  B = new Map();
  for (const r of ROADS)
    r.S.forEach((p, i) => {
      const k = cas(p.x, p.z);
      B.has(k) ? B.get(k).push([r, i]) : B.set(k, [[r, i]]);
    });
}
/** Lo que hay cerca de un punto, una entrada por calle: u, a un lado; fuera, cuánto se pasa del final; y, altura. */
export function cerca(x, z) {
  if (!B) indice();
  const m = new Map();
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const [r, k] of B.get(cas(x + i * L, z + j * L)) || []) {
        const p = r.S[k],
          d = (p.x - x) ** 2 + (p.z - z) ** 2,
          b = m.get(r);
        if (!b || d < b.d) m.set(r, { r, i: k, p, d });
      }
  for (const h of m.values()) {
    // del punto más cercano se pasa a la curva: posición, dirección y altura interpoladas, para que los bordes salgan lisos
    const { r, i, p } = h,
      n = r.S.length,
      en = k => r.S[r.closed ? (k + n) % n : clamp(k, 0, n - 1)],
      v = (x - p.x) * p.tx + (z - p.z) * p.tz,
      o = en(i + (v < 0 ? -1 : 1)),
      paso = Math.hypot(o.x - p.x, o.z - p.z),
      t = paso > 0.01 ? clamp(Math.abs(v) / paso) : 0,
      tx = p.tx + (o.tx - p.tx) * t,
      tz = p.tz + (o.tz - p.tz) * t,
      l = Math.hypot(tx, tz) || 1;
    h.u = ((x - p.x - (o.x - p.x) * t) * tz - (z - p.z - (o.z - p.z) * t) * tx) / l;
    h.d = Math.sqrt(h.d);
    // negativo por dentro, positivo por fuera del final
    h.fuera = r.closed ? -99 : Math.max(-i - v, i + v - n + 1);
    h.y = p.y + (o.y - p.y) * t;
  }
  return [...m.values()];
}
const redondo = (a, b, r) => Math.hypot(Math.max(a + r, 0), Math.max(b + r, 0)) + Math.min(Math.max(a + r, b + r), 0) - r;
/** Distancia al borde del asfalto (a) y al de la acera (e), negativas por dentro, y altura de la calle. */
export function calle(x, z, L = cerca(x, z)) {
  let a = 9,
    e = 9,
    y = 0,
    w = 0,
    v = 5,
    via = null;
  const pon = (val, h) => {
    const q = 1 / Math.pow(Math.max(0, val) + 0.15, 3);
    y += h * q;
    w += q;
  };
  for (const { r, u, fuera, y: h, p } of L) {
    if (r.kind === 'dirt') continue;
    const U = Math.abs(u);
    if (r.id === 'estacion') {
      // no es una calle: es la explanada que va de la acera al andén
      const q = Math.max(U - 3.9, fuera - 6);
      e = smin(e, q, 2);
      pon(q, h + (2.15 - h) * sm(-2, 6, fuera));
      continue;
    }
    const q = Math.max(U - r.w, fuera);
    a = smin(a, q, 2.6);
    pon(q, h);
    if (r.side) e = smin(e, redondo(U - r.w - r.side, r.from === undefined ? fuera : Math.max(r.from - p.x, p.x - r.to), 1.1), 2);
  }
  const f = Math.hypot(x - FONDO.x, z - FONDO.z) - FONDO.r;
  if (f < 9) {
    a = smin(a, f, 2.6);
    e = smin(e, f - 1.5, 2);
    pon(f, FONDO.y);
  }
  y = w ? y / w : 0;
  // en los pasos a nivel, la calle va a la altura del carril en todo su ancho
  if (Math.min(a, e) < 1)
    for (const p of vias) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < v) {
        v = d;
        via = p;
      }
    }
  if (via) y = via.y + (y - via.y) * sm(1.7, 5, v);
  return { a, e, y, hay: w > 0 };
}
/** El terreno sube hasta el canto del asfalto y pasa por debajo de calzadas y aceras. */
export function asienta() {
  B = null;
  for (let z = Z0; z <= Z1; z++)
    for (let x = X0; x <= X1; x++) {
      const k = kindAt(x, z);
      if (k !== 0 && k !== 1) continue;
      const c = calle(x, z);
      if (!c.hay || Math.min(c.a, c.e) > 4.5) continue;
      // junto a la vía manda el balasto
      if (c.a > 0.25 && c.e > 0.25 && RAIL.S.some(p => Math.abs(p.x - x) < 3.4 && Math.abs(p.z - z) < 3.4 && !p.tun)) continue;
      const dentro = c.a < 0.25 || c.e < 0.25,
        h = land(x, z);
      if (dentro) {
        const t = c.y - 0.16;
        piso(x, z, Math.min(h, t) < t - 0.5 && k === 0 ? h : t, c.a < 0 ? c.y + 0.05 : c.y + 0.13);
      } else if (h < c.y - 0.03 && h > c.y - 0.6) {
        const t = Math.min(c.y - 0.03, h + 0.22 * (1 - sm(1.6, 4.5, Math.min(c.a, c.e))));
        piso(x, z, t, t);
      }
    }
}
