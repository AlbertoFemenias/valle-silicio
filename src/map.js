// Mapa y minimapa: el mismo plano con relieve, dibujado a dos escalas.
import { BUILDINGS, SPOTS, FUN, PLAZA, layout } from './town.js';
import { ROADS, RAIL, RIVER, ISLE, RES, land, water, DECKS } from './terrain.js';
import { clamp } from './util.js';
const B = { x0: -144, x1: 144, z0: -118, z1: 168 },
  W = B.x1 - B.x0,
  H = B.z1 - B.z0;
/** Foto del valle desde arriba, hecha una vez con el propio mundo 3D: así el mapa siempre coincide con lo que se pisa. */
let SHOT = null;
export const setShot = c => {
  SHOT = c;
  MB = null;
};
export const AREA = B;
let RL;
function relief() {
  if (RL) return RL;
  layout();
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'),
    I = x.createImageData(W, H),
    D = I.data;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const X = B.x0 + i + 0.5,
        Z = B.z0 + j + 0.5,
        h = land(X, Z),
        lake = h < 0 && Z > 60,
        s = (land(X - 1, Z) - land(X + 1, Z)) * 9 + (land(X, Z - 1) - land(X, Z + 1)) * 9,
        band = Math.abs(((h + 100) % 4) - 0.15) < 0.16 && h > 3 ? -9 : 0;
      let q = lake
        ? [110 + h * 7, 172 + h * 6, 196 + h * 3]
        : h > 30
          ? [240, 238, 232]
          : h > 20
            ? [196, 186, 168]
            : [186 + h * 1.6, 202 - h * 0.4, 146 + h * 0.4];
      if (!lake && Z > 62 && h < 0.8) q = [232, 214, 165];
      const k = (j * W + i) * 4;
      for (let e = 0; e < 3; e++) D[k + e] = clamp(q[e] + (lake ? 0 : clamp(s, -34, 26) + band), 0, 255);
      D[k + 3] = 255;
    }
  x.putImageData(I, 0, 0);
  return (RL = c);
}
const line = (x, S, f = () => true) => {
  x.beginPath();
  let up = true;
  S.forEach((p, i) => {
    if (!f(p)) {
      up = true;
      return;
    }
    if (up) x.moveTo(p.x, p.z);
    else if (i % 2 === 0 || i === S.length - 1) x.lineTo(p.x, p.z);
    up = false;
  });
  x.stroke();
};
/** Dibuja el plano fijo a k píxeles por metro. */
export function base(k, names) {
  const c = document.createElement('canvas');
  c.width = W * k;
  c.height = H * k;
  const x = c.getContext('2d'),
    R = SHOT || relief();
  x.scale(k, k);
  x.translate(-B.x0, -B.z0);
  x.imageSmoothingQuality = 'high';
  x.drawImage(R, B.x0, B.z0, W, H);
  x.lineCap = x.lineJoin = 'round';
  if (!SHOT) vector(x);
  else {
    x.fillStyle = 'rgba(255,244,214,.10)';
    x.fillRect(B.x0, B.z0, W, H);
    for (const b of BUILDINGS)
      if (b.id) {
        x.save();
        x.translate(b.x, b.z);
        x.rotate(-b.yaw);
        x.globalAlpha = 0.72;
        x.fillStyle = b.color;
        x.fillRect(-b.w / 2 + 0.3, -b.d + 0.3, b.w - 0.6, b.d - 0.6);
        x.globalAlpha = 1;
        x.strokeStyle = 'rgba(30,24,18,.55)';
        x.lineWidth = 0.35;
        x.strokeRect(-b.w / 2, -b.d, b.w, b.d);
        x.restore();
      }
    x.strokeStyle = 'rgba(255,248,230,.75)';
    x.lineWidth = 0.9;
    x.setLineDash([1.8, 2.6]);
    line(x, [...RAIL.S, RAIL.S[0]], p => p.tun);
    x.setLineDash([]);
  }
  if (names) nombres(x, names);
  return c;
}
function vector(x) {
  x.strokeStyle = '#6fb0c8';
  x.lineWidth = 5;
  line(x, RIVER.S.slice(8));
  x.strokeStyle = '#8cc4d6';
  x.lineWidth = 3;
  line(x, RIVER.S.slice(8));
  x.fillStyle = '#b08a5a';
  for (const [a, b, hw, hl, r] of DECKS) {
    x.save();
    x.translate(a, b);
    x.rotate(-r);
    x.fillRect(-hw, -hl, hw * 2, hl * 2);
    x.restore();
  }
  const out = p => !p.tun;
  x.strokeStyle = '#5a4f45';
  x.lineWidth = 1.9;
  line(x, [...RAIL.S, RAIL.S[0]], out);
  x.strokeStyle = '#efe6d2';
  x.lineWidth = 1.1;
  x.setLineDash([2.2, 2.2]);
  x.lineCap = 'butt';
  line(x, [...RAIL.S, RAIL.S[0]], out);
  x.setLineDash([]);
  x.strokeStyle = 'rgba(90,79,69,.45)';
  x.lineWidth = 0.8;
  x.setLineDash([1.5, 2.5]);
  line(x, [...RAIL.S, RAIL.S[0]], p => p.tun);
  x.setLineDash([]);
  x.lineCap = 'round';
  const S = r => (r.closed ? [...r.S, r.S[0]] : r.S);
  for (const r of ROADS)
    if (r.kind === 'dirt') {
      x.strokeStyle = '#8f6c43';
      x.lineWidth = r.w * 1.5 + 0.8;
      line(x, S(r));
      x.strokeStyle = '#d3b27c';
      x.lineWidth = r.w * 1.5;
      line(x, S(r));
    }
  for (const [e, col] of [
    [1, '#fff8e6'],
    [0, '#8b8f96'],
  ])
    for (const r of ROADS)
      if (r.kind !== 'dirt') {
        x.strokeStyle = col;
        x.lineWidth = r.w * 2 + e * (r.side ? 2.6 : 1.2);
        line(x, S(r));
      }
  x.fillStyle = '#e6dcc2';
  x.beginPath();
  x.arc(PLAZA.x, PLAZA.z, 8.6, 0, 7);
  x.fill();
  x.fillStyle = '#6f9a55';
  x.beginPath();
  x.arc(PLAZA.x, PLAZA.z, 3.7, 0, 7);
  x.fill();
  for (const b of BUILDINGS) {
    x.save();
    x.translate(b.x, b.z);
    x.rotate(-b.yaw);
    x.fillStyle = 'rgba(40,30,20,.28)';
    x.fillRect(-b.w / 2 + 0.6, -b.d + 0.8, b.w, b.d);
    x.fillStyle = b.id || b.kind === 'station' ? b.color : '#b8a98c';
    x.strokeStyle = 'rgba(30,24,18,.7)';
    x.lineWidth = 0.35;
    x.fillRect(-b.w / 2, -b.d, b.w, b.d);
    x.strokeRect(-b.w / 2, -b.d, b.w, b.d);
    x.restore();
  }
  for (const id of ['cuadro', 'caseta', 'deposito']) {
    const s = SPOTS[id];
    x.fillStyle = { cuadro: '#e0a92f', caseta: '#d9d2c0', deposito: '#9fc0cc' }[id];
    x.strokeStyle = '#3a3226';
    x.lineWidth = 0.35;
    x.beginPath();
    if (id === 'deposito') x.arc(s.x, s.z, 3.4, 0, 7);
    else x.rect(s.x - 1.6, s.z - 1.4, 3.2, 2.8);
    x.fill();
    x.stroke();
  }
  x.fillStyle = '#e0bd55';
  x.fillRect(-102.5, 94, 33, 18);
  x.strokeStyle = '#a58228';
  x.lineWidth = 1.1;
  x.beginPath();
  [
    [-100, 103],
    [-95, 103],
    [-93.5, 99],
    [-90.5, 107],
    [-87.5, 99],
    [-84.5, 107],
    [-81.5, 99],
    [-78.5, 107],
    [-77, 103],
    [-72, 103],
  ].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
  x.strokeStyle = '#c7362c';
  x.lineWidth = 0.7;
  x.beginPath();
  x.arc(34, 93, 5, 0, 7);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI) / 5;
    x.moveTo(34 + Math.cos(a) * 5, 93 + Math.sin(a) * 5);
    x.lineTo(34 - Math.cos(a) * 5, 93 - Math.sin(a) * 5);
  }
  x.stroke();
  x.fillStyle = '#c7362c';
  x.beginPath();
  x.arc(ISLE.x, ISLE.z, 2.2, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(ISLE.x, ISLE.z, 1, 0, 7);
  x.fill();
}
function nombres(x, names) {
  {
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const T = (t, a, b, f, c = '#241d14', r = 0) => {
      f *= names;
      x.save();
      x.translate(a, b);
      x.rotate(r);
      x.font = `700 ${f}px "Barlow Condensed"`;
      x.lineWidth = f * 0.3;
      x.strokeStyle = 'rgba(248,240,222,.9)';
      x.lineJoin = 'round';
      x.strokeText(t, 0, 0);
      x.fillStyle = c;
      x.fillText(t, 0, 0);
      x.restore();
    };
    for (const b of BUILDINGS)
      if (b.id) {
        const o = b.d + 2.6 + ({ julia: 3.4, cine: 0.4 }[b.id] || 0);
        T(b.short, b.x - Math.sin(b.yaw) * o, b.z - Math.cos(b.yaw) * o, 3.4);
      }
    T('Depósito', SPOTS.deposito.x, SPOTS.deposito.z + 6, 3.6);
    T('Caseta', SPOTS.caseta.x + 1, SPOTS.caseta.z + 5.4, 3.4);
    T('Plaza', -13, 22, 3.6);
    T('Estación', -8, 47.6, 3.6);
    const g = '#5a5348',
      w = '#2c6a80';
    T('El lago', 30, 118, 6.4, w);
    T('El río', -65, 40, 3.4, w, 1.4);
    T('Calle Mayor', 104, -10, 3.2, g, 0.18);
    T('Senda del Lago', 30, 159, 3.4, g);
    T('La montaña', 14, -92, 5.4, g);
    T('El Barrizal', -90, 40, 3.8, g);
    T('La Granja', 104, 45, 3.6, g);
    T('El Trigal', -86, 114, 3.8, g);
    T('Camping', -108, -47, 3.6, g);
    T('Isla del Faro', 82, 125, 3.6, w);
    T('Central', -40, -55, 3.4, g);
    T('Molinos', -118, -26, 3.6, g);
    T('Embalse', RES.x, RES.z + 6, 3.8, w);
    T('Fútbol', -24, 60.6, 3.2, g);
  }
}
/** Punto del mundo → fracción del mapa grande. */
export const frac = (x, z) => [(x - B.x0) / W, (z - B.z0) / H];
let MB;
const R = 4;
/** Minimapa redondo centrado en quien juega, con el norte arriba. */
export function mini(x, w, me, { route, target, jobs = [], fun = [], train, zoom = 2.2 }) {
  MB ||= base(R);
  const s = zoom;
  x.save();
  x.clearRect(0, 0, w, w);
  x.beginPath();
  x.arc(w / 2, w / 2, w / 2 - 1, 0, 7);
  x.clip();
  x.fillStyle = '#8d9a6c';
  x.fillRect(0, 0, w, w);
  x.translate(w / 2, w / 2);
  x.scale(s, s);
  x.translate(-me.x, -me.z);
  x.drawImage(MB, B.x0, B.z0, W, H);
  // por los bordes el plano se difumina: ahí ya solo hay monte
  for (const [a, b, c, d] of [
    [B.x0, 0, 1, 0],
    [B.x1, 0, -1, 0],
    [0, B.z0, 0, 1],
    [0, B.z1, 0, -1],
  ]) {
    const g = x.createLinearGradient(a, b, a + c * 16, b + d * 16);
    g.addColorStop(0, 'rgba(141,154,108,1)');
    g.addColorStop(0.1, 'rgba(141,154,108,1)');
    g.addColorStop(1, 'rgba(141,154,108,0)');
    x.fillStyle = g;
    if (c) x.fillRect(Math.min(a, a + c * 16) - 0.5, B.z0 - 1, 17, H + 2);
    else x.fillRect(B.x0 - 1, Math.min(b, b + d * 16) - 0.5, W + 2, 17);
  }
  if (route) {
    x.strokeStyle = '#c7362c';
    x.lineWidth = 6 / s;
    x.lineJoin = 'round';
    x.setLineDash([9 / s, 7 / s]);
    x.beginPath();
    route.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.stroke();
    x.setLineDash([]);
  }
  if (train) {
    x.fillStyle = '#23272f';
    for (const g of train) {
      x.save();
      x.translate(g.position.x, g.position.z);
      x.rotate(-g.rotation.y);
      x.fillRect(-1.4, -2.7, 2.8, 5.4);
      x.restore();
    }
  }
  const e = 1 / s,
    P = (a, b, c, r) => {
      x.fillStyle = c;
      x.strokeStyle = '#fff';
      x.lineWidth = 2.6 * e;
      x.beginPath();
      x.arc(a, b, r * e, 0, 7);
      x.fill();
      x.stroke();
    },
    rad = (w / 2 - 16) / s,
    put = (p, c, r) => {
      let dx = p.x - me.x,
        dz = p.z - me.z;
      const d = Math.hypot(dx, dz);
      if (d > rad) {
        dx *= rad / d;
        dz *= rad / d;
      }
      P(me.x + dx, me.z + dz, c, r);
    };
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `${24 * e}px sans-serif`;
  for (const f of fun)
    if (Math.hypot(f.x - me.x, f.z - me.z) < rad) {
      P(f.x, f.z, '#fffaf0', 14);
      x.fillStyle = '#000';
      x.font = `${18 * e}px sans-serif`;
      x.fillText(f.icon, f.x, f.z + e);
    }
  for (const j of jobs) put(j, '#1f7fb0', 10);
  if (target) put(target, '#c7362c', 13);
  x.translate(me.x, me.z);
  x.scale(4.4 * e, 4.4 * e);
  x.rotate(-me.yaw + Math.PI);
  x.fillStyle = '#ffb52e';
  x.strokeStyle = '#1b1406';
  x.lineWidth = 0.7;
  x.beginPath();
  x.moveTo(0, -4.2);
  x.lineTo(2.8, 3);
  x.lineTo(0, 1.6);
  x.lineTo(-2.8, 3);
  x.closePath();
  x.fill();
  x.stroke();
  x.restore();
}
