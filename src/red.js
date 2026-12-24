// La red de calles como una sola pieza. En vez de una cinta por calle, se calcula a qué distancia está cada punto del borde de todas a la vez:
// así los cruces salen unidos y con las esquinas redondeadas. Sin dibujo: también corre en las pruebas.
import { clamp, lerp } from './util.js';
import { ROADS, RAIL, RIVER, FONDO, X0, X1, Z0, Z1, land, piso, kindAt } from './terrain.js';

export const sm = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Mínimo suave: redondea el rincón donde se juntan dos bordes. */
export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** La plaza y sus paseos: acera como la de las calles, para que se unan sin costura. [x1, z1, x2, z2, medio ancho] */
export const PARQUE = {
  x: 0,
  z: 20,
  r: 8.6,
  y: 0,
  P: [
    [-5.6, 1, -4.2, 14, 1.15],
    [5.6, 1, 4.2, 14, 1.15],
    [0, 27, 0.9, 41.5, 1.35],
  ],
};
const tramo = ([a, b, c, e], x, z) => clamp(((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2));
/** Distancia al borde del parque pavimentado, negativa por dentro. */
export function parque(x, z) {
  if (Math.abs(x) > 14 || z < -3 || z > 46) return 9;
  let d = Math.hypot(x - PARQUE.x, z - PARQUE.z) - PARQUE.r;
  for (const p of PARQUE.P) {
    const t = tramo(p, x, z);
    d = smin(d, Math.hypot(x - lerp(p[0], p[2], t), z - lerp(p[1], p[3], t)) - p[4], 2.2);
  }
  return d;
}
/** Altura del parque: la plaza, llana; cada paseo, una rampa seguida de la plaza a la acera. */
function alturaParque(x, z) {
  let y = PARQUE.y,
    d = Math.hypot(x - PARQUE.x, z - PARQUE.z) - PARQUE.r;
  for (const p of PARQUE.P) {
    const t = tramo(p, x, z),
      e = Math.hypot(x - lerp(p[0], p[2], t), z - lerp(p[1], p[3], t)) - p[4];
    if (e < d) {
      d = e;
      y = lerp(p.y0, p.y1, sm(p.t0, p.t1, t));
    }
  }
  return y;
}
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
let SIN = false;
/** Alturas del parque: se toman una vez, antes de tocar el terreno. */
function preparaParque() {
  PARQUE.y = land(PARQUE.x, PARQUE.z) - 0.05;
  SIN = true;
  for (const p of PARQUE.P) {
    // de la orilla de la acera (o de la plaza) a la otra punta
    const en = t => [lerp(p[0], p[2], t), lerp(p[1], p[3], t)],
      calleEn = t => calle(...en(t)),
      plaza0 = Math.hypot(p[0] - PARQUE.x, p[1] - PARQUE.z) < PARQUE.r + 1;
    let a = 0,
      b = 1;
    if (plaza0) {
      while (b > 0 && calleEn(b).e < 0) b -= 0.02;
      while (a < 1 && Math.hypot(en(a)[0] - PARQUE.x, en(a)[1] - PARQUE.z) < PARQUE.r) a += 0.02;
      p.y0 = PARQUE.y;
      p.y1 = calleEn(b).y;
    } else {
      while (a < 1 && calleEn(a).e < 0) a += 0.02;
      while (b > 0 && Math.hypot(en(b)[0] - PARQUE.x, en(b)[1] - PARQUE.z) < PARQUE.r) b -= 0.02;
      p.y0 = calleEn(a).y;
      p.y1 = PARQUE.y;
    }
    [p.t0, p.t1] = [a, b];
  }
  SIN = false;
}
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
  const pq = SIN ? 9 : parque(x, z);
  if (pq < 5) {
    const h = alturaParque(x, z);
    y = w ? lerp(y, h, clamp((e + 0.1) / 1.4)) : h;
    w = 1;
    e = smin(e, pq, 2.4);
  }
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
  preparaParque();
  for (let z = Z0; z <= Z1; z++)
    for (let x = X0; x <= X1; x++) {
      const k = kindAt(x, z);
      if (k !== 0 && k !== 1 && parque(x, z) > 4) continue;
      const c = calle(x, z);
      if (!c.hay || Math.min(c.a, c.e) > 4.5) continue;
      // junto a la vía manda el balasto
      if (c.a > 0.25 && c.e > 0.25 && RAIL.S.some(p => Math.abs(p.x - x) < 3.4 && Math.abs(p.z - z) < 3.4 && !p.tun)) continue;
      // la plaza y sus paseos, a ras de hierba: ni bordillo al aire ni surco
      const pq = parque(x, z);
      if (pq < 4 && c.a > 1 && Math.abs(c.e - pq) < 1.2) {
        // la altura, la del punto del pavimento que queda más cerca
        const e = Math.max(0, pq + 0.3),
          gx = parque(x + 0.2, z) - parque(x - 0.2, z),
          gz = parque(x, z + 0.2) - parque(x, z - 0.2),
          l = Math.hypot(gx, gz) || 1,
          y = calle(x - (gx / l) * e, z - (gz / l) * e).y,
          t = y + 0.05 + (land(x, z) - y - 0.05) * sm(0.9, 4.5, pq);
        if (pq < 0) piso(x, z, pq < -0.7 ? c.y - 0.12 : c.y + 0.04, c.y + 0.13, 5);
        else piso(x, z, t, t, pq < 0.8 ? 5 : 0);
        continue;
      }
      const dentro = c.a < 0.25 || c.e < 0.25,
        h = land(x, z);
      if (dentro) {
        const t = c.y - 0.16;
        piso(x, z, Math.min(h, t) < t - 0.5 && k === 0 ? h : t, c.a < 0 ? c.y + 0.05 : c.y + 0.13, pq < 0.8 ? 5 : 0);
      } else if (h < c.y - 0.03 && h > c.y - 1.3 && !RIVER.S.some(p => Math.hypot(p.x - x, p.z - z) < 7)) {
        // si la hierba queda más baja, sube en rampa hasta el canto: nada de escalón ni zanja junto a la calzada
        const t = lerp(c.y - 0.03, h, sm(0.5, 4.5, Math.min(c.a, c.e)));
        piso(x, z, t, t);
      }
    }
}
