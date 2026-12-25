// Dibujos en 2D que visten el pueblo: escaparates, carteles, pósteres y señales.
import * as THREE from 'three';
import { canvasTex, cyl, group, M } from './kit3d.js';
import { box, C, col } from './build3d.js';
const F = (x, s, w = 700, f = 'Barlow Condensed') => {
    x.font = `${w} ${s}px "${f}"`;
  },
  tau = Math.PI * 2;
const R = (x, c, a, b, w, h, r = 0) => {
    x.fillStyle = c;
    x.beginPath();
    r ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
    x.fill();
  },
  O = (x, c, a, b, r, q = r) => {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(a, b, r, q, 0, 0, tau);
    x.fill();
  },
  Lp = (x, c, w, ...p) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.stroke();
  },
  Pg = (x, c, ...p) => {
    x.fillStyle = c;
    x.beginPath();
    p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.closePath();
    x.fill();
  };
const bulb = (x, a, b, s, c = '#ffe9a8') => {
  O(x, c, a, b, 13 * s);
  R(x, '#8d8f94', a - 6 * s, b + 10 * s, 12 * s, 11 * s, 3);
};
const room = (x, W, H, a, b, floor) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    if (floor) R(x, floor, 0, H * 0.84, W, H * 0.16);
  },
  shelf = (x, y, W, c = '#7a5434') => {
    R(x, c, 14, y, W - 28, 11, 3);
    R(x, 'rgba(0,0,0,.18)', 14, y + 11, W - 28, 7);
  };
const shoe = (x, a, b, s, c) => {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(a, b - 34 * s);
  x.quadraticCurveTo(a + 14 * s, b - 40 * s, a + 26 * s, b - 32 * s);
  x.quadraticCurveTo(a + 44 * s, b - 14 * s, a + 72 * s, b - 14 * s);
  x.quadraticCurveTo(a + 82 * s, b - 10 * s, a + 80 * s, b);
  x.closePath();
  x.fill();
  R(x, '#f1e9d8', a - 2, b - 3, 84 * s, 7 * s, 3);
  Lp(x, 'rgba(255,255,255,.8)', 2, [a + 28 * s, b - 28 * s], [a + 38 * s, b - 22 * s]);
};
/** Escaparates. Cada uno es una escena de 1024 × 360. */
const SHOW = {
  // la tienda: placas colgadas, cajas de pieza, manuales y un monitor viejo
  amparo(x, W, H) {
    room(x, W, H, '#e9cfa0', '#c79a62');
    x.fillStyle = 'rgba(90,55,25,.35)';
    for (let i = 0; i < 40; i++) for (let j = 0; j < 9; j++) x.fillRect(14 + i * 26, 14 + j * 22, 4, 4);
    const placa = (a, b, c) => {
      R(x, c, a, b, 104, 128, 5);
      R(x, '#c9ced6', a + 26, b + 22, 34, 34, 3);
      for (let i = 0; i < 4; i++) R(x, '#14181f', a + 70 + i * 8, b + 12, 5, 62, 1);
      R(x, '#8f98a3', a, b + 14, 12, 52, 2);
      for (let i = 0; i < 3; i++) R(x, i ? '#14181f' : '#c9ced6', a + 14, b + 82 + i * 13, 54, 6, 1);
      O(x, '#d9dde2', a + 84, b + 92, 8);
      O(x, '#8a5c3a', a + 52, b - 5, 4);
    };
    placa(44, 34, '#1f5a3c');
    placa(168, 34, '#2a3040');
    placa(292, 34, '#5a2f6b');
    for (const [i, c] of [
      [0, '#c7362c'],
      [1, '#efb62c'],
      [2, '#33588f'],
      [3, '#2e8a57'],
    ]) {
      R(x, c, 430 + i * 36, 34, 18, 54, 7);
      Lp(x, '#8d8f94', 6, [439 + i * 36, 88], [439 + i * 36, 148]);
    }
    for (let i = 0; i < 3; i++) {
      const a = 612 + i * 74;
      R(x, '#14181f', a, 40, 62, 62, 8);
      O(x, '#39424f', a + 31, 71, 27);
      for (let k = 0; k < 7; k++)
        Lp(x, '#6fdcff', 5, [a + 31, 71], [a + 31 + Math.cos(k * 0.9) * 22, 71 + Math.sin(k * 0.9) * 22]);
      O(x, '#14181f', a + 31, 71, 8);
    }
    R(x, '#fffaf0', 850, 32, 140, 118, 4);
    F(x, 30);
    x.fillStyle = '#c7362c';
    x.fillText('NO SE TIRA', 862, 74, 118);
    x.fillStyle = '#141c27';
    x.fillText('SE ARREGLA', 862, 118, 118);
    shelf(x, 200, W);
    for (let i = 0; i < 9; i++) {
      const h = 34 + ((i * 7) % 3) * 4;
      R(x, ['#33588f', '#c7362c', '#e8d9b5', '#2e8a57'][i % 4], 30 + i * 26, 200 - h, 22, h, 2);
      R(x, 'rgba(255,255,255,.7)', 34 + i * 26, 208 - h, 14, 6);
    }
    for (const [i, s] of ['CPU', 'RAM', 'SSD', 'GPU', 'RAM', 'CPU'].entries()) {
      R(x, ['#e8812a', '#23304a', '#c7362c'][i % 3], 300 + i * 84, 148, 70, 52, 4);
      F(x, 26);
      x.fillStyle = '#fff';
      x.fillText(s, 314 + i * 84, 184);
    }
    x = ante(x);
    shelf(x, 318, W);
    R(x, '#8a5f3c', 0, 329, W, 31);
    R(x, '#d9d0ba', 40, 226, 120, 92, 9);
    R(x, '#1d3a33', 54, 238, 92, 62, 7);
    Lp(x, '#7dff9a', 4, [66, 256], [100, 256]);
    Lp(x, '#7dff9a', 4, [66, 270], [122, 270]);
    for (let i = 0; i < 5; i++) {
      const a = 200 + i * 96;
      R(x, i % 2 ? '#1b222c' : '#3a4454', a, 222, 74, 96, 5);
      O(x, '#58d7ff', a + 58, 236, 4);
      for (let k = 0; k < 5; k++) R(x, 'rgba(255,255,255,.13)', a + 10, 252 + k * 12, 54, 4);
    }
    for (let i = 0; i < 4; i++) R(x, i % 2 ? '#b98a56' : '#c79a64', 700 + i * 76, 262 - (i % 2) * 18, 66, 56 + (i % 2) * 18, 3);
  },
  julia(x, W, H) {
    room(x, W, H, '#ffe6b0', '#e6b877');
    shelf(x, 120, W);
    shelf(x, 230, W);
    const loaf = (a, b, w, h, c) => {
      O(x, c, a, b, w, h);
      for (let i = -1; i < 2; i++) Lp(x, '#f0cf96', 5, [a + i * w * 0.4 - 7, b - h * 0.5], [a + i * w * 0.4 + 9, b + h * 0.2]);
    };
    for (let i = 0; i < 8; i++) loaf(80 + i * 122, 95, 46, 24, i % 2 ? '#c07c38' : '#a9652b');
    for (let i = 0; i < 6; i++) {
      x.strokeStyle = '#cf8b40';
      x.lineWidth = 27;
      x.lineCap = 'round';
      x.beginPath();
      x.arc(110 + i * 88, 222, 25, Math.PI * 1.1, Math.PI * 1.9);
      x.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const a = 660 + i * 96;
      R(x, ['#f4b8c4', '#fff4e2', '#8a5134', '#f4b8c4'][i], a - 36, 178, 72, 50, 8);
      R(x, '#fffaf0', a - 36, 172, 72, 16, 8);
      O(x, '#c7362c', a, 166, 8);
    }
    x = ante(x);
    R(x, '#7a5434', 0, 326, W, 34);
    R(x, '#8f6440', 0, 322, W, 8);
    for (let i = 0; i < 14; i++) Lp(x, '#c58440', 20, [54 + i * 68, 322], [74 + i * 68, 250]);
  },
  omar(x, W, H) {
    room(x, W, H, '#16163a', '#2a1c52', '#141230');
    for (let i = 0; i < 6; i++) {
      x = i % 2 ? ante(x) : atras(x);
      const a = 60 + i * 164,
        c = ['#ff5a8a', '#58d7ff', '#ffd257', '#7dff9a', '#c58bff', '#ff9a4a'][i];
      R(x, '#0d0d20', a, 60, 116, 270, 12);
      R(x, c, a, 60, 116, 38, 12);
      F(x, 24);
      x.fillStyle = '#12122a';
      x.textAlign = 'center';
      x.fillText(['PELOTA', 'PIXEL-MAN', 'BLOQUES', 'CHISPAS', 'TURBO 286', 'MEGABYTE'][i], a + 58, 87, 108);
      x.textAlign = 'left';
      R(x, '#05050f', a + 12, 112, 92, 78, 6);
      for (let k = 0; k < 7; k++) R(x, c, a + 20 + ((k * 37) % 72), 120 + ((k * 23) % 58), 11, 11, 2);
      Pg(x, '#2c2c50', [a, 214], [a + 116, 214], [a + 128, 246], [a - 12, 246]);
      O(x, '#ff4a3a', a + 34, 222, 9);
      O(x, '#ffd257', a + 72, 226, 7);
      O(x, '#7dff9a', a + 92, 226, 7);
    }
  },
  farah(x, W, H) {
    room(x, W, H, '#e2f5ef', '#b9dfd6', '#8fbdb3');
    for (let i = 0; i < 26; i++) R(x, i % 2 ? '#f7fffc' : '#d8efe8', i * 13, 0, 13, 300);
    R(x, '#fff', 420, 50, 150, 190, 6);
    O(x, '#efe6d2', 495, 92, 22, 26);
    Lp(x, '#d6c9ab', 8, [495, 118], [495, 176]);
    for (let i = 0; i < 4; i++) Lp(x, '#d6c9ab', 6, [470, 130 + i * 13], [520, 130 + i * 13]);
    F(x, 20);
    x.fillStyle = '#2f8f89';
    x.fillText('UN CUERPO: ~1 kΩ', 428, 230);
    x = ante(x);
    R(x, '#1f6f6a', 660, 226, 16, 110);
    R(x, '#1f6f6a', 930, 226, 16, 110);
    R(x, '#2f8f89', 640, 200, 330, 26, 8);
    for (let i = 0; i < 4; i++) R(x, '#3aa6a0', 646 + i * 82, 150, 74, 56, 12);
    R(x, '#a86d4a', 906, 240, 56, 62, 6);
    for (let i = -3; i < 4; i++) Lp(x, '#3f8a52', 12, [934, 244], [934 + i * 26, 150 + Math.abs(i) * 18]);
  },
  hertha(x, W, H) {
    room(x, W, H, '#3a2c5c', '#241a3f', '#1a1230');
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 4; j++)
        Pg(x, (i + j) % 2 ? '#4a3a72' : '#322650', [i * 60, j * 62], [i * 60 + 60, j * 62], [i * 60 + 30, j * 62 + 62]);
    R(x, '#c7362c', 400, 24, 224, 56, 10);
    F(x, 40);
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.fillText('EN EL AIRE', 512, 66);
    x.textAlign = 'left';
    x = ante(x);
    R(x, '#54386a', 150, 276, 22, 84);
    R(x, '#54386a', 850, 276, 22, 84);
    R(x, '#6d4a86', 120, 250, 784, 26, 8);
    R(x, '#17122a', 610, 180, 250, 72, 8);
    for (let i = 0; i < 9; i++) {
      R(x, '#5a5278', 626 + i * 25, 190, 6, 50, 3);
      R(x, ['#7dff9a', '#ffd257', '#ff5a8a'][i % 3], 620 + i * 25, 200 + ((i * 17) % 32), 18, 9, 3);
    }
    Lp(x, '#c9ced6', 8, [330, 250], [380, 170], [470, 150]);
    R(x, '#d9dde2', 456, 118, 44, 66, 20);
    for (let i = 0; i < 4; i++) R(x, '#8d95a0', 460, 128 + i * 12, 36, 4);
    O(x, '#111', 180, 220, 52);
    O(x, '#c7362c', 180, 220, 17);
    O(x, '#eee', 180, 220, 3);
  },
  barberia(x, W, H) {
    room(x, W, H, '#dfe9f2', '#b7c8d8', '#6e7d90');
    for (let i = 0; i < 3; i++) {
      const a = 90 + i * 300;
      R(x, '#8a5c3a', a, 40, 180, 130, 10);
      R(x, '#f2f9ff', a + 10, 50, 160, 110, 6);
      Pg(x, 'rgba(255,255,255,.9)', [a + 30, 150], [a + 90, 60], [a + 116, 60], [a + 56, 150]);
      x = ante(x);
      R(x, '#c7362c', a + 50, 210, 90, 66, 16);
      R(x, '#c7362c', a + 64, 158, 62, 64, 14);
      R(x, '#c9ced4', a + 86, 274, 18, 40);
      R(x, '#c9ced4', a + 60, 308, 70, 12, 5);
      x = atras(x);
    }
    for (let i = 0; i < 8; i++) R(x, ['#58a7d8', '#e0b04a', '#7fbf7a'][i % 3], 300 + i * 22 + (i > 3 ? 230 : 0), 130, 13, 42, 5);
  },
  discos(x, W, H) {
    room(x, W, H, '#6a4a3a', '#3f2a24');
    const A = [
      'Los Megabytes',
      'Doble Canal',
      'ROM Sweet ROM',
      'Mucha RAM',
      'Radio Módem',
      'Los Cookies',
      'Bajo Consumo',
      'Modo Avión',
    ];
    for (let i = 0; i < 16; i++) {
      if (i === 8) {
        x = ante(x);
        R(x, '#7a5434', 0, 322, W, 38);
        R(x, '#93683f', 0, 316, W, 9);
      }
      const a = 26 + (i % 8) * 124,
        b = 20 + Math.floor(i / 8) * 164,
        c = `hsl(${(i * 67) % 360} 60% ${44 + (i % 3) * 10}%)`;
      R(x, '#111', a + 26, b + 6, 104, 120, 60);
      R(x, c, a, b, 112, 132, 4);
      if (i % 3 === 0) O(x, 'rgba(255,255,255,.75)', a + 56, b + 48, 28);
      else if (i % 3 === 1)
        Pg(
          x,
          'rgba(255,240,180,.9)',
          [a + 66, b + 12],
          [a + 32, b + 58],
          [a + 54, b + 58],
          [a + 42, b + 92],
          [a + 80, b + 42],
          [a + 58, b + 42],
        );
      else for (let k = 0; k < 5; k++) R(x, 'rgba(255,255,255,.55)', a + 12, b + 14 + k * 15, 88 - k * 14, 8);
      F(x, 17);
      x.fillStyle = '#fff';
      x.fillText(A[i % 8], a + 7, b + 122, 100);
    }
  },
  zapatos(x, W, H) {
    room(x, W, H, '#f0dcc0', '#cfae86');
    for (let r = 0; r < 3; r++) {
      const y = 112 + r * 108;
      if (r === 2) x = ante(x);
      shelf(x, y, W, '#5f7f62');
      for (let i = 0; i < 9; i++)
        shoe(x, 34 + i * 110, y, 0.95, ['#a8433a', '#33588f', '#5e4230', '#efb62c', '#2f8f89', '#22262e'][(i + r * 2) % 6]);
    }
  },
  correos(x, W, H) {
    room(x, W, H, '#f7e6a8', '#dcbc66', '#8a6a34');
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 4; j++) {
        R(x, '#a97d3e', 20 + i * 46, 24 + j * 52, 42, 46, 3);
        if ((i * 7 + j * 3) % 4) R(x, ['#fff8e6', '#e3d2a4', '#c7dbe8'][(i + j) % 3], 25 + i * 46, 42 + j * 52, 32, 26);
      }
    x = ante(x);
    R(x, '#8a5c3a', 590, 306, 434, 54, 3);
    R(x, '#a5714a', 580, 300, 444, 12, 3);
    for (const [a, b, w, h] of [
      [620, 220, 130, 90],
      [760, 190, 160, 120],
      [660, 150, 110, 74],
      [930, 240, 74, 70],
    ]) {
      R(x, '#b98a52', a, b, w, h, 4);
      R(x, '#e6d3a6', a + w / 2 - 9, b, 18, h);
      R(x, '#fff', a + 12, b + 12, 40, 24, 2);
    }
  },
  bazar(x, W, H) {
    room(x, W, H, '#5b3d86', '#3b2560');
    shelf(x, 170, W, '#a87b4f');
    O(x, '#4aa3c8', 110, 112, 44);
    Pg(x, '#6fbf6a', [90, 84], [122, 80], [130, 112], [104, 130]);
    R(x, '#8a5c3a', 96, 156, 28, 14);
    R(x, '#9fb0bd', 230, 70, 84, 98, 10);
    R(x, '#22303a', 246, 86, 52, 26, 6);
    O(x, '#ff5a4a', 260, 99, 6);
    O(x, '#ff5a4a', 284, 99, 6);
    Lp(x, '#9fb0bd', 7, [272, 70], [272, 46]);
    O(x, '#ffd257', 272, 42, 8);
    O(x, '#c98a45', 440, 126, 32, 40);
    O(x, '#c98a45', 440, 82, 24, 28);
    Lp(x, '#7a4a28', 13, [440, 80], [440, 16]);
    O(x, '#2a1a10', 440, 118, 11);
    Pg(x, '#efb62c', [560, 60], [660, 60], [690, 130], [530, 130]);
    R(x, '#8a5c3a', 602, 130, 16, 40);
    O(x, '#f4efe4', 800, 110, 52);
    F(x, 30);
    x.fillStyle = '#222';
    x.textAlign = 'center';
    x.fillText('21:00', 800, 120);
    x.textAlign = 'left';
    R(x, '#c7362c', 900, 84, 84, 86, 8);
    O(x, '#fff', 942, 126, 20);
    x = ante(x);
    R(x, '#7a5434', 0, 330, W, 30);
    shelf(x, 322, W, '#a87b4f');
    for (let i = 0; i < 8; i++) R(x, `hsl(${i * 47} 55% 55%)`, 40 + i * 46, 246 - (i % 3) * 12, 38, 80 + (i % 3) * 12, 3);
    R(x, '#e2712a', 460, 262, 140, 62, 30);
    O(x, '#fff', 494, 286, 8);
    R(x, '#2f8f89', 660, 240, 110, 84, 10);
    O(x, '#133', 715, 282, 28);
    O(x, '#6fdcff', 715, 282, 14);
    bulb(x, 850, 290, 1.7);
    bulb(x, 920, 296, 1.3, '#bfe8ff');
  },
  cine(x, W, H) {
    room(x, W, H, '#ffd79a', '#a8433a', '#6d1f2a');
    for (const a of [60, 760]) {
      R(x, '#4a1520', a, 40, 200, 250, 8);
      R(x, '#120a10', a + 16, 58, 168, 214, 4);
      R(x, '#ffe2a8', a + 90, 160, 20, 6);
    }
    x = ante(x);
    R(x, '#7a2430', 340, 190, 344, 130, 14);
    R(x, '#d9a441', 340, 184, 344, 16, 6);
    for (let i = 0; i < 4; i++) {
      R(x, '#fff', 380 + i * 74, 116, 48, 70, 6);
      for (let k = 0; k < 3; k++) R(x, '#c7362c', 384 + i * 74 + k * 16, 116, 8, 70);
      for (let k = 0; k < 6; k++) O(x, '#fff3c0', 388 + i * 74 + k * 7, 112 - (k % 2) * 8, 9);
    }
  },
  cafeteria(x, W, H) {
    room(x, W, H, '#ffe8c8', '#f0c79a', '#b5463c');
    // al fondo, la barra con su cafetera, las baldas y la pizarra
    R(x, '#23302b', 60, 40, 250, 130, 8);
    F(x, 34);
    R(x, '#8a5c3a', 360, 92, W - 380, 11, 3);
    x.fillStyle = '#f4efe4';
    x.fillText('CAFÉ', 84, 88);
    x.fillText('BOLLOS', 84, 132);
    for (let i = 0; i < 13; i++) R(x, ['#fff', '#2f8f89', '#efb62c', '#c7362c'][i % 4], 380 + i * 48, 92 - 34, 28, 34, 6);
    R(x, '#7a3a2e', 0, 210, W, 100, 4);
    R(x, '#f4efe4', 0, 200, W, 14, 4);
    R(x, '#aeb6bd', 560, 128, 150, 74, 10);
    R(x, '#7d8790', 580, 146, 110, 30, 5);
    O(x, '#c7362c', 604, 136, 6);
    O(x, '#ffd257', 624, 136, 6);
    x = ante(x);
    for (let i = 0; i < 4; i++) {
      const a = 40 + i * 250;
      R(x, '#c7362c', a, 190, 56, 170, 16);
      R(x, '#a82a22', a + 8, 250, 40, 110, 6);
      R(x, '#c7362c', a + 150, 190, 56, 170, 16);
      R(x, '#a82a22', a + 158, 250, 40, 110, 6);
      R(x, '#f4efe4', a + 40, 236, 126, 14, 6);
      R(x, '#9aa3ad', a + 97, 250, 12, 110);
      R(x, '#fff', a + 66, 212, 30, 24, 6);
      O(x, '#e58fa6', a + 128, 226, 15, 10);
      Lp(x, '#555', 4, [a + 103, 0], [a + 103, 60]);
      Pg(x, '#2f8f89', [a + 70, 96], [a + 136, 96], [a + 118, 58], [a + 88, 58]);
      O(x, '#fff3c0', a + 103, 98, 13);
    }
  },
  gasolinera(x, W, H) {
    room(x, W, H, '#f4e2bf', '#d9b987');
    for (let r = 0; r < 3; r++) {
      const y = 110 + r * 106;
      if (r === 2) x = ante(x);
      shelf(x, y, W, '#c9702e');
      for (let i = 0; i < 15; i++) {
        const c = ['#c7362c', '#33588f', '#efb62c', '#2e8a57', '#f4efe4'][(i * 3 + r) % 5];
        (i + r) % 3 ? R(x, c, 34 + i * 64, y - 66, 34, 66, 9) : R(x, c, 28 + i * 64, y - 48, 50, 48, 4);
      }
    }
  },
  escuela(x, W, H) {
    room(x, W, H, '#fbe9bd', '#e3c58a', '#a9743f');
    R(x, '#8a5c3a', 120, 40, 780, 210, 8);
    R(x, '#24503f', 136, 56, 748, 178, 4);
    F(x, 92);
    x.fillStyle = 'rgba(255,255,255,.92)';
    x.fillText('1 KB = 1.024 B', 170, 160);
    F(x, 30, 600);
    x.fillText('para mañana: pág. 22', 590, 215);
    x = ante(x);
    for (let i = 0; i < 4; i++) {
      R(x, '#c98a52', 90 + i * 240, 280, 130, 14, 4);
      R(x, '#7a5434', 104 + i * 240, 294, 10, 60);
      R(x, '#7a5434', 196 + i * 240, 294, 10, 60);
    }
  },
  banco(x, W, H) {
    room(x, W, H, '#d9cfb8', '#b3a68a', '#6e5a48');
    R(x, '#7a6a55', W * 0.1, H * 0.2, W * 0.26, H * 0.36, 6);
    R(x, '#c9b98f', W * 0.12, H * 0.24, W * 0.22, H * 0.28, 4);
    R(x, '#5e4230', W * 0.3, H * 0.62, W * 0.6, H * 0.3, 6);
    R(x, '#2f5f4a', W * 0.42, H * 0.5, W * 0.16, H * 0.05, 8);
    R(x, '#c9a24a', W * 0.49, H * 0.54, W * 0.02, H * 0.1);
    x = ante(x);
    // persiana a medio subir
    for (let i = 0; i < 9; i++) R(x, i % 2 ? '#f0f3f5' : '#cfd8de', 0, i * 21, W, 13);
    Lp(x, '#8b98a3', 5, [W * 0.32, 0], [W * 0.32, 186]);
    Lp(x, '#8b98a3', 5, [W * 0.68, 0], [W * 0.68, 186]);
  },
  central(x, W, H) {
    room(x, W, H, '#cfe6f2', '#8fb4c6', '#5a7382');
    R(x, '#5a4a3f', 60, 90, 170, 220, 8);
    for (let i = 0; i < 6; i++)
      O(x, ['#7dff9a', '#ff5a4a', '#ffd257'][i % 3], 92 + (i % 3) * 52, 130 + Math.floor(i / 3) * 60, 16);
    x = ante(x);
    R(x, '#2f8f89', 330, 150, 380, 150, 70);
    R(x, '#25716c', 470, 130, 100, 190, 12);
    O(x, '#efb62c', 330, 225, 46, 74);
    for (let i = 0; i < 6; i++) R(x, '#1f5f5b', 590 + i * 18, 170, 8, 110);
  },
  taller(x, W, H) {
    // solo se ve la parte izquierda, por la puerta abierta: herramientas en la pared y un motor en marcha
    room(x, W, H, '#8b97a3', '#66717d', '#4b525b');
    R(x, '#a8744a', 24, 36, 210, 130, 6);
    for (let i = 0; i < 6; i++) {
      const a = 44 + i * 31;
      R(x, i % 2 ? '#c7362c' : '#efb62c', a, 100, 10, 46, 4);
      R(x, '#d5dae0', a + 2, 56, 6, 46, 2);
      R(x, '#d5dae0', a - 3, 50, 16, 12, 5);
    }
    R(x, '#f4efe4', 262, 50, 78, 96, 3);
    R(x, '#c7362c', 262, 50, 78, 24, 3);
    for (let i = 0; i < 12; i++) R(x, '#5b636d', 270 + (i % 4) * 17, 84 + Math.floor(i / 4) * 18, 10, 10, 2);
    R(x, '#dfe9f2', 60, 6, 240, 10, 4);
    x = ante(x);
    // armario de cajones
    R(x, '#b5291f', 30, 196, 120, 132, 6);
    for (let i = 0; i < 4; i++) {
      R(x, '#d8433b', 38, 206 + i * 30, 104, 24, 3);
      R(x, '#e6e2d8', 70, 215 + i * 30, 40, 5, 2);
    }
    O(x, '#1c222b', 50, 334, 9);
    O(x, '#1c222b', 130, 334, 9);
    // ruedas apiladas y bidón
    for (let i = 0; i < 3; i++) R(x, '#20262f', 196, 292 - i * 34, 86, 32, 14);
    for (let i = 0; i < 3; i++) R(x, '#3b434e', 212, 304 - i * 34, 54, 8, 4);
    R(x, '#33588f', 296, 236, 60, 92, 8);
    R(x, '#4a73ad', 296, 262, 60, 6);
  },
  casa(x, W, H, i = 0) {
    const c = ['#c7564a', '#5f86a8', '#e6d2a0', '#7f9f7a'][i % 4];
    room(x, W, H, ['#d8c7a4', '#c9d2c4', '#dcc3a8', '#cfc6d6'][i % 4], '#a8946e', '#7a5a3c');
    // al fondo: cuadro, estantería, sofá y lámpara de pie
    R(x, '#6d4a30', W * 0.3, H * 0.12, W * 0.24, H * 0.24, 4);
    R(x, ['#7fb0c9', '#e0b35a', '#7a9f6a', '#d98a7a'][i % 4], W * 0.32, H * 0.15, W * 0.2, H * 0.18);
    R(x, '#7a5434', W * 0.62, H * 0.16, W * 0.26, H * 0.7, 4);
    for (let r = 0; r < 3; r++) {
      R(x, '#50341f', W * 0.635, H * (0.2 + r * 0.21), W * 0.23, H * 0.17);
      for (let k = 0; k < 7; k++)
        R(
          x,
          ['#c7564a', '#efb62c', '#5f86a8', '#7f9f7a'][(k + r + i) % 4],
          W * (0.64 + k * 0.03),
          H * (0.235 + r * 0.21),
          W * 0.024,
          H * 0.135,
        );
    }
    R(x, c, W * 0.14, H * 0.58, W * 0.44, H * 0.3, 14);
    R(x, 'rgba(0,0,0,.16)', W * 0.17, H * 0.7, W * 0.38, H * 0.13, 10);
    R(x, '#5a4a3a', W * 0.095, H * 0.36, W * 0.012, H * 0.52);
    Pg(x, '#ffe9b0', [W * 0.04, H * 0.4], [W * 0.16, H * 0.4], [W * 0.13, H * 0.22], [W * 0.07, H * 0.22]);
    x = ante(x);
    // cortinas recogidas a los lados y una maceta en el alféizar
    for (const k of [0, 1])
      for (let j = 0; j < 4; j++) {
        const w = W * 0.05,
          a = k ? W - (j + 1) * w : j * w;
        x.fillStyle = c;
        x.fillRect(a, 0, w + 1, H);
        if (j % 2) {
          x.fillStyle = 'rgba(0,0,0,.15)';
          x.fillRect(a, 0, w, H);
        }
      }
    R(x, c, 0, 0, W, H * 0.1);
    R(x, 'rgba(0,0,0,.15)', 0, H * 0.1, W, 6);
    if (i % 2) {
      R(x, '#b8653a', W * 0.44, H * 0.84, W * 0.12, H * 0.16, 4);
      for (let k = -2; k < 3; k++)
        O(x, k % 2 ? '#4f8a46' : '#3f7a3c', W * (0.5 + k * 0.03), H * (0.76 - (k % 2 ? 0.03 : 0)), W * 0.035, H * 0.09);
    }
  },
};
/** Los dibujos van en dos capas: lo que está al fondo y lo que está cerca del cristal. */
function ante(x) {
  return x.ante;
}
function atras(x) {
  return x.atras;
}
/** Convierte un material en un cristal con una habitación detrás: se sigue la mirada hasta el fondo, las paredes o lo que haya delante. */
function vidriera(m) {
  m.onBeforeCompile = s => {
    s.uniforms.hondo = { value: m.userData.hondo };
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <map_pars_fragment>',
        `#include <map_pars_fragment>
        uniform float hondo;
        vec4 capa(vec2 p, float k, vec2 a, vec2 b) {
          p = clamp(p, vec2(.002, .006), vec2(.998, .994));
          return textureGrad(map, vec2(p.x, p.y * .5 + k), a * vec2(1., .5), b * vec2(1., .5));
        }`,
      )
      .replace(
        '#include <map_fragment>',
        `vec3 dentro = vec3(0.);
        {
          vec3 P = -vViewPosition, dx = dFdx(P), dy = dFdy(P), n = normalize(cross(dx, dy)), r = normalize(P);
          vec2 q = vMapUv, ax = dFdx(q), ay = dFdy(q);
          if (dot(n, r) > 0.) n = -n;
          float de = ax.x * ay.y - ax.y * ay.x, k = max(-dot(r, n), .07);
          vec3 T = (dx * ay.y - dy * ax.y) / de, B = (dy * ax.x - dx * ay.x) / de;
          // lo que se corre el dibujo por cada metro hacia dentro
          vec2 m = vec2(dot(r, T) / dot(T, T), dot(r, B) / dot(B, B)) / k;
          vec2 c = vec2(m.x > 0. ? (1. - q.x) / m.x : m.x < 0. ? -q.x / m.x : 99., m.y > 0. ? (1. - q.y) / m.y : m.y < 0. ? -q.y / m.y : 99.);
          float t = min(hondo, min(c.x, c.y)), f = t / hondo;
          vec2 h = q + m * t;
          if (t >= hondo) {
            dentro = capa(h, .5, ax, ay).rgb * .9;
            dentro *= 1. - .4 * capa(h + vec2(.015, .03), 0., ax * 5., ay * 5.).a;
          } else if (c.x < c.y) dentro = capa(vec2(m.x > 0. ? .985 : .015, h.y), .5, ax, ay).rgb * mix(.8, .6, f);
          else dentro = capa(vec2(h.x, m.y > 0. ? .97 : .03), .5, ax, ay).rgb * mix(.95, .66, f);
          float g = hondo * .26;
          if (g < t) {
            vec4 e = capa(q + m * g, 0., ax, ay);
            dentro = dentro * (1. - e.a) + e.rgb;
          }
          // el cristal: refleja más cuanto más de lado se mira
          float re = .05 + .6 * pow(1. - k, 4.), d = q.x - q.y * .22;
          re += .07 * (smoothstep(.07, .075, d) - smoothstep(.15, .155, d)) + .04 * (smoothstep(.18, .185, d) - smoothstep(.2, .205, d));
          diffuseColor.rgb *= mix(dentro, vec3(.78, .88, .97), re);
          dentro *= 1. - re;
        }`,
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= dentro;');
  };
  m.customProgramCacheKey = () => 'vidriera';
  m.clone = () => vidriera(new THREE.MeshStandardMaterial().copy(m));
  return m;
}
/** Material de escaparate: cristal con fondo de verdad (hondo, en metros); se ve algo de día y brilla de noche. */
export function showcase(id, i) {
  const k = SHOW[id] ? id : 'casa',
    W = k === 'casa' ? 512 : 1024,
    H = 360,
    t = canvasTex(W, H * 2, x => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const y = c.getContext('2d');
      x.ante = y.ante = y;
      x.atras = y.atras = x;
      SHOW[k](x, W, H, i);
      x.clearRect(0, H, W, H);
      x.drawImage(c, 0, H);
    });
  t.premultiplyAlpha = true;
  return vidriera(
    new THREE.MeshStandardMaterial({
      color: '#a3a7ad',
      map: t,
      emissive: '#ffd9a0',
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.05,
      userData: { hondo: k === 'casa' || k === 'banco' ? 1.1 : k === 'central' ? 1.4 : 1.7 },
    }),
  );
}

const wrapT = (x, s, a, b, w, lh) => {
  let l = '';
  for (const q of s.split(' ')) {
    if (x.measureText(l + q).width > w && l) {
      x.fillText(l.trim(), a, b);
      b += lh;
      l = '';
    }
    l += q + ' ';
  }
  x.fillText(l.trim(), a, b);
  return b;
};
const POST = [
  (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1c2b55');
    g.addColorStop(0.7, '#d9634a');
    g.addColorStop(1, '#f2b04a');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    O(x, '#ffe2a0', W / 2, 250, 92);
    Pg(x, '#141a30', [0, 380], [120, 210], [220, 330], [330, 190], [W, 360], [W, H], [0, H]);
    R(x, '#141a30', 170, 260, 92, 120);
    Pg(x, '#141a30', [156, 262], [216, 210], [276, 262]);
    R(x, '#ffd257', 196, 300, 34, 34);
    x.textAlign = 'center';
    F(x, 92);
    x.fillStyle = '#fff';
    x.fillText('REGRESO', W / 2, 92, 400);
    F(x, 116);
    x.fillStyle = '#ffd257';
    x.fillText('AL BIOS', W / 2, 470);
    F(x, 25, 600);
    x.fillStyle = '#fff';
    x.fillText('Una pila. Y se borró la hora.', W / 2, 512, 400);
  },
  (x, W, H) => {
    x.fillStyle = '#20382f';
    x.fillRect(0, 0, W, H);
    O(x, '#d9a441', W / 2, 250, 128);
    O(x, '#20382f', W / 2, 250, 92);
    Pg(
      x,
      '#ffe2a0',
      [W / 2 + 20, 150],
      [W / 2 - 46, 262],
      [W / 2 - 4, 262],
      [W / 2 - 26, 356],
      [W / 2 + 52, 232],
      [W / 2 + 8, 232],
    );
    x.textAlign = 'center';
    F(x, 50);
    x.fillStyle = '#f1e6cc';
    x.fillText('EL SEÑOR DE LOS', W / 2, 66, 400);
    F(x, 98);
    x.fillStyle = '#ffd98a';
    x.fillText('PÍXELES', W / 2, 460, 400);
    F(x, 25, 600);
    x.fillStyle = '#cfe0d4';
    x.fillText('Uno para encenderlos a todos', W / 2, 505, 400);
  },
];
export const poster = i =>
  new THREE.MeshStandardMaterial({
    map: canvasTex(432, 540, (x, W, H) => {
      POST[i](x, W, H);
      x.textAlign = 'left';
    }),
    roughness: 0.6,
  });
/** Tablón de papel: texto suelto. */
export const paper = (lines, w = 512, h = 384, bg = '#f4ead6', c = '#1c222c') =>
  new THREE.MeshStandardMaterial({
    roughness: 0.85,
    map: canvasTex(w, h, x => {
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);
      x.textAlign = 'center';
      let y = 0;
      for (const [t, s, k] of lines) {
        F(x, s, k ? 600 : 700, k ? 'Barlow' : undefined);
        x.fillStyle = c;
        y += s * 1.16;
        y = wrapT(x, t, w / 2, y, w - 44, s * 1.08);
        y += s * 0.12;
      }
      x.textAlign = 'left';
    }),
  });

// ───── señales ─────
const tri = (x, f) => {
  x.lineJoin = 'round';
  x.fillStyle = '#fff';
  x.strokeStyle = '#c7362c';
  x.lineWidth = 26;
  x.beginPath();
  x.moveTo(128, 34);
  x.lineTo(232, 214);
  x.lineTo(24, 214);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = x.strokeStyle = '#1b1f27';
  f(x);
};
const SG = {
    tren: x =>
      tri(x, x => {
        R(x, '#1b1f27', 78, 134, 66, 34, 4);
        R(x, '#1b1f27', 132, 108, 40, 60, 4);
        R(x, '#fff', 142, 118, 20, 20, 2);
        R(x, '#1b1f27', 90, 110, 13, 28);
        O(x, '#1b1f27', 96, 180, 13);
        O(x, '#1b1f27', 126, 180, 13);
        O(x, '#1b1f27', 158, 178, 15);
        O(x, '#1b1f27', 88, 98, 9);
        O(x, '#1b1f27', 104, 88, 7);
      }),
    pato: x =>
      tri(x, x => {
        const d = (a, b, s) => {
          O(x, '#1b1f27', a, b, 30 * s, 17 * s);
          O(x, '#1b1f27', a + 25 * s, b - 25 * s, 12 * s);
          Pg(x, '#1b1f27', [a + 34 * s, b - 28 * s], [a + 52 * s, b - 22 * s], [a + 34 * s, b - 18 * s]);
          Pg(x, '#1b1f27', [a - 24 * s, b], [a - 44 * s, b - 16 * s], [a - 14 * s, b - 12 * s]);
          R(x, '#1b1f27', a + 14 * s, b - 24 * s, 14 * s, 22 * s);
        };
        d(134, 176, 1);
        d(76, 188, 0.42);
      }),
    vaca: x =>
      tri(x, x => {
        R(x, '#1b1f27', 78, 128, 86, 42, 12);
        R(x, '#1b1f27', 150, 112, 36, 30, 9);
        for (const a of [84, 100, 136, 152]) R(x, '#1b1f27', a, 160, 9, 34);
        Lp(x, '#1b1f27', 5, [80, 134], [66, 160]);
        Lp(x, '#1b1f27', 5, [160, 114], [156, 100]);
        Lp(x, '#1b1f27', 5, [176, 114], [182, 100]);
      }),
    rayo: x => {
      x.lineJoin = 'round';
      x.fillStyle = '#ffd428';
      x.strokeStyle = '#1b1f27';
      x.lineWidth = 16;
      x.beginPath();
      x.moveTo(128, 26);
      x.lineTo(238, 218);
      x.lineTo(18, 218);
      x.closePath();
      x.fill();
      x.stroke();
      Pg(x, '#1b1f27', [140, 74], [92, 152], [124, 152], [106, 206], [166, 128], [134, 128]);
    },
    v22: x => {
      O(x, '#c7362c', 128, 128, 118);
      O(x, '#fff', 128, 128, 98);
      F(x, 88); // 22, en binario
      x.fillStyle = '#1b1f27';
      x.textAlign = 'center';
      x.fillText('10110', 128, 159);
      x.textAlign = 'left';
    },
    stop: x => {
      const o = (r, c) =>
        Pg(
          x,
          c,
          ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
            128 + Math.cos(((i + 0.5) * tau) / 8) * r,
            128 + Math.sin(((i + 0.5) * tau) / 8) * r,
          ]),
        );
      o(122, '#fff');
      o(112, '#c7362c');
      F(x, 88);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.fillText('STOP', 128, 160);
      x.textAlign = 'left';
    },
    fin: x => {
      R(x, '#fff', 8, 8, 240, 240, 24);
      R(x, '#1f5f9e', 18, 18, 220, 220, 18);
      R(x, '#fff', 110, 96, 36, 130);
      R(x, '#c7362c', 70, 62, 116, 38);
    },
    prohibido: x => {
      O(x, '#fff', 128, 128, 120);
      O(x, '#c7362c', 128, 128, 112);
      R(x, '#fff', 46, 106, 164, 44, 4);
    },
    hosp: x => {
      R(x, '#fff', 8, 8, 240, 240, 24);
      R(x, '#1f5f9e', 18, 18, 220, 220, 18);
      F(x, 190);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.fillText('H', 128, 196);
      x.textAlign = 'left';
    },
  },
  sm = {};
/** Señal de tráfico con poste. Mira hacia +z. */
export function roadSign(k, h = 2.05, under) {
  const m = (sm[k] ||= new THREE.MeshStandardMaterial({
      map: canvasTex(256, 256, SG[k]),
      transparent: true,
      alphaTest: 0.4,
      roughness: 0.5,
    })),
    back = (sm.b ||= new THREE.MeshStandardMaterial({ color: '#8d949c', roughness: 0.5, side: THREE.BackSide, alphaTest: 0.4 })),
    s = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), m);
  s.position.set(0, h + 0.2, 0.05);
  s.castShadow = true;
  const bk = (sm['b' + k] ||= (() => {
      const q = back.clone();
      q.map = canvasTex(256, 256, x => {
        SG[k](x);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = '#b4bac1';
        x.fillRect(0, 0, 256, 256);
      });
      q.transparent = true;
      return q;
    })()),
    b = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), bk);
  b.position.set(0, h + 0.2, 0.045);
  const g = group(cyl(0.035, 0.035, h + 0.5, C.metal, 0, 0, 0, 8), s, b);
  if (under) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.26), paper([[under, 62]], 384, 128, '#fff'));
    p.position.set(0, h - 0.36, 0.05);
    g.add(p, box(0.78, 0.26, 0.02, C.metal, 0, h - 0.49, 0.035));
  }
  return g;
}
/** Poste con flechas de madera: [texto, ángulo del mundo hacia el que apunta]. */
export function arrows(list) {
  const g = group(cyl(0.07, 0.085, 2.9, C.wood, 0, 0, 0, 10), cyl(0, 0.1, 0.14, C.wood, 0, 2.9, 0, 10));
  list.forEach(([t, a, c], i) => {
    const T = canvasTex(512, 112, x => {
        Pg(x, c || '#f4ead6', [6, 8], [440, 8], [506, 56], [440, 104], [6, 104]);
        x.strokeStyle = '#5e4230';
        x.lineWidth = 7;
        x.stroke();
        F(x, 62);
        x.fillStyle = c ? '#fff' : '#2a1f16';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(t, 226, 60, 400);
      }),
      T2 = canvasTex(512, 112, x => {
        Pg(x, c || '#f4ead6', [506, 8], [72, 8], [6, 56], [72, 104], [506, 104]);
        x.strokeStyle = '#5e4230';
        x.lineWidth = 7;
        x.stroke();
        F(x, 62);
        x.fillStyle = c ? '#fff' : '#2a1f16';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(t, 286, 60, 400);
      }),
      q = new THREE.Group(),
      A = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.33),
        new THREE.MeshStandardMaterial({ map: T, alphaTest: 0.5, roughness: 0.8 }),
      ),
      B = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.33),
        new THREE.MeshStandardMaterial({ map: T2, alphaTest: 0.5, roughness: 0.8 }),
      );
    A.position.set(0.62, 0, 0.09);
    B.position.set(0.62, 0, 0.075);
    B.rotation.y = Math.PI;
    A.castShadow = true;
    q.add(A, B);
    q.position.y = 2.62 - i * 0.38;
    q.rotation.y = a - Math.PI / 2;
    g.add(q);
  });
  return g;
}
export const clockFace = () =>
  new THREE.MeshStandardMaterial({
    roughness: 0.4,
    map: canvasTex(256, 256, x => {
      O(x, '#1b222c', 128, 128, 126);
      O(x, '#fbf6e8', 128, 128, 112);
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12;
        Lp(
          x,
          '#1b222c',
          i % 3 ? 5 : 11,
          [128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88],
          [128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104],
        );
      }
      const h = ((10 + 10 / 60) * tau) / 12,
        m = (10 * tau) / 60;
      Lp(x, '#1b222c', 12, [128, 128], [128 + Math.sin(h) * 54, 128 - Math.cos(h) * 54]);
      Lp(x, '#1b222c', 8, [128, 128], [128 + Math.sin(m) * 82, 128 - Math.cos(m) * 82]);
      O(x, '#c7362c', 128, 128, 9);
    }),
  });
/** Triángulo amarillo de riesgo eléctrico, para pegar en una puerta. */
export function warn(s, x, y, z) {
  const m = (sm.rayo ||= new THREE.MeshStandardMaterial({
      map: canvasTex(256, 256, SG.rayo),
      transparent: true,
      alphaTest: 0.4,
      roughness: 0.5,
    })),
    o = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m);
  o.position.set(x, y, z);
  return o;
}
