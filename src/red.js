// La red de calles como una sola pieza. En vez de una cinta por calle, se calcula a qué distancia está cada punto del borde de todas a la vez:
// así los cruces salen unidos y con las esquinas redondeadas. Sin dibujo: también corre en las pruebas.
import { clamp, lerp } from './util.js';
import { ROADS, RAIL, RIVER, FONDO, X0, X1, Z0, Z1, land, piso, kindAt, ponFirme } from './terrain.js';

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
/** Explanadas de asfalto pegadas a la calle (gasolinera y radio): son parte de la misma red, así que empalman con ella sin escalón ni junta.
 * Rectángulo { x, z, yaw, hw, hl, y } o círculo { x, z, r, y }. */
export const EXPLANADAS = [];
/** Aceras hasta la fachada: delante de cada tienda, el pavimento llega a la pared, sin una tira de hierba en medio. */
export const FACHADAS = [];
const explanada = (q, x, z) => {
  const dx = x - q.x,
    dz = z - q.z;
  if (q.r) return Math.hypot(dx, dz) - q.r;
  const s = Math.sin(q.yaw),
    c = Math.cos(q.yaw);
  return redondo(Math.abs(dx * c - dz * s) - q.hw, Math.abs(dx * s + dz * c) - q.hl, 0.6);
};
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
  if (w) for (const q of FACHADAS) if (Math.abs(x - q.x) < 9 && Math.abs(z - q.z) < 9) e = smin(e, explanada(q, x, z), 0.5);
  for (const q of EXPLANADAS) {
    if (Math.abs(x - q.x) > 20 || Math.abs(z - q.z) > 20) continue;
    const d = explanada(q, x, z);
    if (d > 6) continue;
    // llana en los surtidores, y en los últimos metros baja o sube hasta donde esté la calle
    const h = w ? lerp(y, q.y, sm(0, 5.5, a) * (1 - sm(0, 4, d))) : q.y;
    a = smin(a, d, 2.6);
    y = h;
    w = 1;
  }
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
/** A qué altura llega el terreno al canto: un dedo por debajo del asfalto, o de la acera si es ella la que da a la hierba. */
const borde = c => (c.e < c.a - 0.3 ? 0.07 : -0.005);
/** El terreno sube hasta el canto del asfalto y pasa por debajo de calzadas y aceras. */
export function asienta() {
  B = null;
  preparaParque();
  for (let z = Z0; z <= Z1; z++)
    for (let x = X0; x <= X1; x++) {
      const k = kindAt(x, z);
      const c = calle(x, z);
      if (!c.hay || Math.min(c.a, c.e) > 4.5) continue;
      // el solar de una casa no se toca, salvo lo que quede debajo de la calle
      if (k !== 0 && k !== 1 && Math.min(c.a, c.e) > 0.25 && parque(x, z) > 4) continue;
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
        // por debajo del pavimento, y en su borde casi a ras: que la hierba o la tierra empalmen sin escalón
        let t = c.y + lerp(borde(c), -0.16, sm(0.9, 2, -Math.min(c.a, c.e)));
        // en los pasos a nivel, que la hierba no tape el balasto ni las traviesas
        for (const p of vias)
          if (Math.abs(p.x - x) < 3 && Math.abs(p.z - z) < 3 && Math.hypot(p.x - x, p.z - z) < 3) t = Math.min(t, p.y - 0.16);
        piso(x, z, Math.min(h, t) < t - 0.5 && k === 0 ? h : t, c.a < 0 ? c.y + 0.05 : c.y + 0.13, pq < 0.8 ? 5 : 0);
      } else if (h < c.y + borde(c) && h > c.y - 1.3 && !RIVER.S.some(p => Math.hypot(p.x - x, p.z - z) < 7)) {
        // si la hierba queda más baja, sube en rampa hasta el canto: nada de escalón ni zanja junto a la calzada
        const t = lerp(c.y + borde(c), h, sm(0.5, 4.5, Math.min(c.a, c.e)));
        piso(x, z, t, t);
      } else {
        // y si queda más alta, un talud suave: el monte no se come la glorieta ni las explanadas
        const d = Math.min(c.a, c.e),
          t = c.y + borde(c) + Math.max(0, d - 0.4) * 0.55;
        if (h > t && (Math.hypot(x - FONDO.x, z - FONDO.z) < FONDO.r + 7 || EXPLANADAS.some(q => explanada(q, x, z) < 5)))
          piso(x, z, t, t);
      }
    }
}

/** Malla de la red cada medio metro: la usan el dibujo (calles.js) y las pisadas, para que sean la misma superficie. */
export const PASO = 0.5;
let V = new Map();
export const nudo = (i, j) => {
  const k = i * 10000 + j;
  let v = V.get(k);
  if (!v) {
    const x = (i - 2000) * PASO,
      z = (j - 2000) * PASO,
      c = calle(x, z);
    V.set(k, (v = [x, z, c.a, c.e, c.y, c.hay]));
  }
  return v;
};
/** Alturas sobre la red: calzada, y acera con su bordillo. */
export const ALTO = { calzada: 0.05, acera: 0.13 };
export function pavimenta() {
  V = new Map();
  const via = new Map();
  RAIL.S.forEach((p, i) => {
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const k = (Math.floor(p.x / 3) + a) * 1000 + Math.floor(p.z / 3) + b;
        via.has(k) ? via.get(k).push(i) : via.set(k, [i]);
      }
  });
  const n = RAIL.S.length;
  /** Balasto y traviesas, y el tablero de goma de los pasos a nivel. */
  const carril = (x, z, f) => {
    let p = null,
      m = 3,
      i = 0;
    for (const k of via.get(Math.floor(x / 3) * 1000 + Math.floor(z / 3)) || []) {
      const q = RAIL.S[k],
        d = Math.hypot(q.x - x, q.z - z);
      if (d < m) [m, p, i] = [d, q, k];
    }
    if (!p || p.br) return f;
    const v = (x - p.x) * p.tx + (z - p.z) * p.tz,
      o = RAIL.S[(i + (v < 0 ? n - 1 : 1)) % n],
      y = lerp(p.y, o.y, clamp(Math.abs(v) / (Math.hypot(o.x - p.x, o.z - p.z) || 1))),
      u = Math.abs((x - p.x) * p.tz - (z - p.z) * p.tx);
    if (u > 2.5) return f;
    if (f !== null) return Math.max(f, y + (u < 1.64 ? 0.175 : lerp(0.18, -0.02, (u - 1.64) / 0.86)));
    const h = land(x, z);
    return h > y + 0.5 ? null : Math.max(h, y + (u < 1.3 ? 0.13 : u < 1.5 ? 0.05 : lerp(0.05, -0.45, u - 1.5)));
  };
  const suelo = (x, z) => {
    if (x < X0 || x > X1 || z < Z0 || z > Z1) return null;
    const I = x / PASO + 2000,
      J = z / PASO + 2000,
      i = Math.floor(I),
      j = Math.floor(J),
      A = nudo(i, j),
      B = nudo(i + 1, j),
      C = nudo(i, j + 1),
      D = nudo(i + 1, j + 1);
    if (!(A[5] && B[5] && C[5] && D[5])) return null;
    const u = I - i,
      v = J - j,
      f = k => lerp(lerp(A[k], B[k], u), lerp(C[k], D[k], u), v);
    return f(2) < 0 ? f(4) + ALTO.calzada : f(3) < 0 ? f(4) + ALTO.acera : null;
  };
  ponFirme((x, z) => carril(x, z, suelo(x, z)));
}
