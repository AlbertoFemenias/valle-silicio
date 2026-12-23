// Todo el sonido se sintetiza: no hay archivos.
let A = null,
  master,
  music,
  radio,
  fx,
  humO,
  humG,
  noise,
  amb,
  engO,
  engG,
  ST = 0;
export const S = { on: true, music: true };
const now = () => A.currentTime;
export function start() {
  if (A) {
    A.resume?.();
    return;
  }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  A = new C();
  // con la pestaña tapada o minimizada, silencio
  document.addEventListener('visibilitychange', () => (document.hidden ? A.suspend() : A.resume()));
  master = A.createGain();
  master.gain.value = S.on ? 0.8 : 0;
  const cmp = A.createDynamicsCompressor();
  master.connect(cmp).connect(A.destination);
  fx = A.createGain();
  fx.connect(master);
  music = A.createGain();
  music.gain.value = S.music ? 0.3 : 0;
  const lp = A.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1500;
  music.connect(lp).connect(master);
  noise = A.createBuffer(1, A.sampleRate, A.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  humO = A.createOscillator();
  humO.type = 'triangle';
  humO.frequency.value = 100;
  humG = A.createGain();
  humG.gain.value = 0;
  humO.connect(humG).connect(fx);
  humO.start();
  radio = A.createGain();
  radio.gain.value = S.music ? 0.26 : 0;
  const rl = A.createBiquadFilter();
  rl.type = 'lowpass';
  rl.frequency.value = 4200;
  radio.connect(rl).connect(master);
  const bed = (f, q, t = 'bandpass') => {
    const s = A.createBufferSource(),
      b = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = noise;
    s.loop = true;
    b.type = t;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(master);
    s.start();
    return { b, g };
  };
  amb = { water: bed(900, 0.5), wind: bed(320, 0.7) };
  engO = A.createOscillator();
  engO.type = 'sawtooth';
  engG = A.createGain();
  engG.gain.value = 0;
  const el = A.createBiquadFilter();
  el.type = 'lowpass';
  el.frequency.value = 420;
  engO.connect(el).connect(engG).connect(master);
  engO.start();
  loop();
}
export function setOn(v) {
  S.on = v;
  if (A) master.gain.setTargetAtTime(v ? 0.8 : 0, now(), 0.05);
}
export function setMusic(v) {
  S.music = v;
  if (A) {
    music.gain.setTargetAtTime(v ? 0.3 : 0, now(), 0.3);
    radio.gain.setTargetAtTime(v ? 0.26 : 0, now(), 0.3);
  }
}
export const STATIONS = ['Piano de tarde', 'Swing del Muelle', 'Onda 50, la electrónica', 'Apagada'];
export function station(i) {
  ST = i || 0;
}
/** Ambiente: agua cercana (0–1), viento (0–1), motor (0 parado, 1 a tope) y noche. */
export function ambient(w, v, e, n) {
  if (!A) return;
  const T = now();
  amb.water.g.gain.setTargetAtTime(w * 0.09, T, 0.3);
  amb.wind.g.gain.setTargetAtTime(v * 0.05, T, 0.5);
  engG.gain.setTargetAtTime(e > 0 ? 0.035 + e * 0.03 : 0, T, 0.08);
  engO.frequency.setTargetAtTime(48 + e * 95, T, 0.08);
  if (n > 0.6 && Math.random() < 0.035)
    for (let i = 0; i < 3; i++) tone(4300 + Math.random() * 90, i * 0.06, 0.04, 0.009, 'sine');
  if (n < 0.4 && Math.random() < 0.012) {
    const f = 2300 + Math.random() * 1400;
    for (let i = 0; i < 2 + Math.random() * 3; i++) {
      const o = tone(f, i * 0.12, 0.09, 0.014, 'sine');
      o?.frequency.exponentialRampToValueAtTime(f * 1.3, now() + i * 0.12 + 0.08);
    }
  }
}
function tone(f, t = 0, d = 0.2, g = 0.2, type = 'sine', out = fx, atk = 0.005) {
  if (!A) return;
  const o = A.createOscillator(),
    v = A.createGain();
  o.type = type;
  o.frequency.value = f;
  const T = now() + t;
  v.gain.setValueAtTime(0, T);
  v.gain.linearRampToValueAtTime(g, T + atk);
  v.gain.exponentialRampToValueAtTime(0.0001, T + d);
  o.connect(v).connect(out);
  o.start(T);
  o.stop(T + d + 0.05);
  return o;
}
function hiss(t, d, g, f, q = 1, type = 'bandpass') {
  if (!A) return;
  const s = A.createBufferSource(),
    v = A.createGain(),
    b = A.createBiquadFilter();
  s.buffer = noise;
  s.loop = true;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  const T = now() + t;
  v.gain.setValueAtTime(g, T);
  v.gain.exponentialRampToValueAtTime(0.0001, T + d);
  s.connect(b).connect(v).connect(fx);
  s.start(T, Math.random());
  s.stop(T + d + 0.05);
}
export const play = {
  click() {
    hiss(0, 0.03, 0.3, 2600, 2);
    tone(420, 0, 0.04, 0.08, 'square');
  },
  ui() {
    tone(660, 0, 0.07, 0.06, 'triangle');
  },
  /** Se ha perdido la misión: golpe seco y todo se viene abajo. */
  perdida() {
    hiss(0, 0.5, 0.5, 240, 0.7);
    for (const [f, t] of [
      [196, 0],
      [147, 0.18],
      [98, 0.42],
    ]) {
      const o = tone(f, t, 1.5, 0.2, 'sawtooth');
      o?.frequency.exponentialRampToValueAtTime(f * 0.6, now() + t + 1.4);
    }
  },
  /** Dos pestañas, dos clics. */
  clic2() {
    for (const t of [0, 0.13]) {
      hiss(t, 0.03, 0.5, 3200, 2);
      tone(1500, t, 0.035, 0.09, 'square');
      tone(190, t, 0.05, 0.16, 'triangle');
    }
  },
  palanca() {
    hiss(0, 0.16, 0.16, 1500, 3);
    tone(240, 0.15, 0.07, 0.2, 'triangle');
    hiss(0.15, 0.03, 0.4, 2600, 2);
  },
  tornillo() {
    for (let i = 0; i < 4; i++) hiss(i * 0.07, 0.05, 0.14 + i * 0.03, 1900 - i * 160, 6);
    tone(150, 0.29, 0.06, 0.12, 'triangle');
  },
  giro() {
    for (let i = 0; i < 3; i++) hiss(i * 0.08, 0.05, 0.16, 2400 + i * 200, 7);
  },
  pasta() {
    hiss(0, 0.22, 0.12, 620, 2);
    hiss(0.12, 0.12, 0.1, 380, 3);
  },
  peel() {
    hiss(0, 0.34, 0.2, 4200, 1.4);
    hiss(0.1, 0.22, 0.15, 2600, 2);
  },
  /** Un chasquido de emisora antes de la voz. */
  radio() {
    hiss(0, 0.13, 0.2, 1800, 0.8);
    tone(1180, 0.12, 0.07, 0.07, 'square');
    hiss(0.18, 0.2, 0.07, 2400, 0.7);
  },
  gallina() {
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const o = tone(560 + Math.random() * 90, i * 0.12, i === n - 1 ? 0.2 : 0.07, 0.09, 'sawtooth');
      o?.frequency.exponentialRampToValueAtTime(i === n - 1 ? 880 : 480, now() + i * 0.12 + 0.07);
    }
  },
  plug() {
    hiss(0, 0.05, 0.35, 1400, 2);
    tone(190, 0, 0.09, 0.2, 'triangle');
  },
  cut() {
    hiss(0, 0.05, 0.4, 4200, 1.5);
    hiss(0.05, 0.04, 0.25, 3000, 2);
  },
  trip() {
    hiss(0, 0.09, 0.9, 900, 0.8);
    tone(95, 0, 0.18, 0.5, 'square');
    hiss(0.03, 0.05, 0.4, 3200, 1);
  },
  spark() {
    for (let i = 0; i < 7; i++) hiss(i * 0.03 * Math.random() * 2, 0.06, 0.7, 3000 + Math.random() * 4000, 0.7);
    tone(60, 0, 0.3, 0.5, 'sawtooth');
  },
  blow() {
    hiss(0, 0.18, 0.6, 5200, 0.9);
    tone(1300, 0, 0.12, 0.12, 'triangle');
  },
  no() {
    tone(170, 0, 0.14, 0.16, 'sawtooth');
    tone(140, 0.1, 0.18, 0.16, 'sawtooth');
  },
  ok() {
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.35, 0.13, 'triangle'));
  },
  win() {
    [392, 523, 659, 784, 1047].forEach((f, i) => {
      tone(f, i * 0.11, 0.8, 0.13, 'triangle');
      tone(f / 2, i * 0.11, 0.8, 0.07);
    });
  },
  beep() {
    tone(2200, 0, 0.1, 0.06, 'square');
  },
  msg() {
    tone(880, 0, 0.09, 0.1);
    tone(1175, 0.09, 0.14, 0.1);
  },
  page() {
    hiss(0, 0.16, 0.14, 2400, 0.5);
  },
  talk(p = 1) {
    tone(230 * p + Math.random() * 40, 0, 0.045, 0.035, 'triangle');
  },
  step() {
    hiss(0, 0.05, 0.05, 500 + Math.random() * 300, 1);
  },
  water() {
    hiss(0, 2.6, 0.22, 3800, 0.6);
    hiss(0, 0.05, 0.4, 1800, 2);
  },
  ribbit(k = 1) {
    for (const a of [0, 0.13]) {
      const o = tone(210, a, 0.1, 0.13 * k, 'square');
      o?.frequency.linearRampToValueAtTime(330, now() + a + 0.08);
    }
  },
  meow(k = 1) {
    const o = tone(520, 0, 0.55, 0.12 * k, 'sawtooth', fx, 0.08);
    o?.frequency.linearRampToValueAtTime(860, now() + 0.2);
    o?.frequency.linearRampToValueAtTime(430, now() + 0.5);
  },
  dial() {
    [697, 770, 852, 941].forEach((f, i) => {
      tone(f, i * 0.13, 0.09, 0.08);
      tone(1336, i * 0.13, 0.09, 0.08);
    });
    for (const a of [0.75, 1.5]) tone(425, a, 0.45, 0.07);
  },
  ovni() {
    for (let i = 0; i < 5; i++) {
      const o = tone([392, 440, 349, 174, 262][i], i * 0.34, 0.4, 0.09, 'triangle');
    }
  },
  coin(n = 0) {
    const f = 880 * Math.pow(2, [0, 2, 4, 7, 9][n % 5] / 12);
    tone(f, 0, 0.09, 0.09, 'triangle');
    tone(f * 1.5, 0.06, 0.22, 0.09, 'triangle');
  },
  card() {
    [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.5, 0.09, 'triangle'));
  },
  ach() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.6, 0.09, 'triangle'));
  },
  buy() {
    hiss(0, 0.05, 0.3, 5200, 2);
    tone(1320, 0.06, 0.12, 0.09, 'triangle');
    tone(1760, 0.14, 0.3, 0.09, 'triangle');
  },
  jump() {
    const o = tone(260, 0, 0.16, 0.07, 'triangle');
    o?.frequency.exponentialRampToValueAtTime(520, now() + 0.14);
  },
  land(k = 1) {
    hiss(0, 0.1, 0.12 + k * 0.25, 260, 0.8, 'lowpass');
  },
  splash(k = 1) {
    hiss(0, 0.35, 0.3 * k, 1500, 0.6);
  },
  reel() {
    hiss(0, 0.02, 0.12, 3800, 3);
  },
  kick(k = 1) {
    tone(120, 0, 0.12, 0.35 * k, 'sine');
    hiss(0, 0.04, 0.2 * k, 900, 1);
  },
  gate() {
    tone(880, 0, 0.12, 0.09, 'triangle');
    tone(1175, 0.05, 0.2, 0.08, 'triangle');
  },
  go() {
    tone(1047, 0, 0.5, 0.14, 'square');
  },
  crowd() {
    hiss(0, 1.6, 0.35, 1100, 0.6);
    hiss(0.1, 1.2, 0.2, 2200, 0.7);
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.4, 0.1, 'triangle'));
  },
  bonk() {
    tone(420, 0, 0.09, 0.3, 'sine');
    tone(210, 0.02, 0.12, 0.25, 'sine');
  },
  shutter() {
    hiss(0, 0.04, 0.5, 3000, 1);
    hiss(0.09, 0.05, 0.4, 2200, 1);
  },
  tune() {
    hiss(0, 0.35, 0.16, 2600, 0.7);
    const o = tone(700, 0, 0.3, 0.05);
    o?.frequency.exponentialRampToValueAtTime(1500, now() + 0.28);
  },
  robot() {
    [300, 420, 260, 520].forEach((f, i) => tone(f, i * 0.09, 0.09, 0.12, 'square'));
  },
  whistle(k = 1) {
    for (const [a, d] of [
      [0, 0.35],
      [0.45, 0.9],
    ])
      for (const f of [587, 698, 880]) tone(f, a, d, 0.055 * k, 'triangle', fx, 0.05);
    hiss(0, 0.35, 0.06 * k, 2400, 1);
    hiss(0.45, 0.8, 0.06 * k, 2400, 1);
  },
  chuff(k = 1) {
    hiss(0, 0.13, 0.12 * k, 700, 0.7);
  },
  bell(k = 1) {
    tone(1250, 0, 0.35, 0.09 * k, 'triangle');
    tone(1870, 0, 0.25, 0.05 * k);
  },
  horn(k = 1) {
    tone(370, 0, 0.28, 0.1 * k, 'sawtooth');
    tone(466, 0, 0.28, 0.08 * k, 'sawtooth');
  },
  quack(k = 1) {
    for (const a of [0, 0.16]) {
      const o = tone(430, a, 0.11, 0.11 * k, 'sawtooth');
      o?.frequency.exponentialRampToValueAtTime(240, now() + a + 0.1);
    }
  },
  moo(k = 1) {
    const o = tone(165, 0, 1.1, 0.16 * k, 'sawtooth', fx, 0.15);
    o?.frequency.linearRampToValueAtTime(120, now() + 1);
  },
  baa(k = 1) {
    for (let i = 0; i < 7; i++) tone(390 - i * 6, i * 0.07, 0.07, 0.05 * k, 'sawtooth');
  },
  boom(k = 1) {
    hiss(0, 1.1, 0.5 * k, 160, 0.6, 'lowpass');
    hiss(0.12, 0.8, 0.1 * k, 5200, 0.6);
  },
  street() {
    hiss(0, 0.5, 0.35, 220, 0.6, 'lowpass');
    [110, 165, 220, 330].forEach((f, i) => tone(f, i * 0.12, 1.4, 0.09, 'sawtooth'));
  },
  off() {
    const o = tone(180, 0, 1.1, 0.3, 'sawtooth');
    o?.frequency.exponentialRampToValueAtTime(28, now() + 1);
  },
};
/** Zumbido de red: f en hercios, k entre 0 y 1. */
export function hum(f, k) {
  if (!A) return;
  humO.frequency.setTargetAtTime(Math.max(20, f), now(), 0.08);
  humG.gain.setTargetAtTime(k * 0.09, now(), 0.1);
}
// Música de fondo: acordes lentos de piano eléctrico, con notas elegidas al vuelo.
const CH = [
  [146.8, 220, 277.2, 329.6],
  [123.5, 185, 233.1, 293.7],
  [98, 146.8, 246.9, 293.7],
  [110, 164.8, 246.9, 277.2],
];
let bar = 0;
function swing() {
  const q = 60 / 138,
    c = [
      [98, 123.5, 146.8, 164.8],
      [130.8, 164.8, 196, 233.1],
      [98, 123.5, 146.8, 174.6],
      [110, 138.6, 164.8, 196],
      [146.8, 185, 220, 261.6],
      [98, 123.5, 146.8, 164.8],
    ][bar++ % 6];
  for (let i = 0; i < 4; i++) {
    tone(c[[0, 1, 2, 3][i]] / 2, i * q, q * 0.95, 0.34, 'triangle', radio);
    if (i % 2) hissTo(i * q, 0.05, 0.16, 7000);
    hissTo(i * q, 0.03, 0.08, 8000);
    hissTo((i + 0.66) * q, 0.03, 0.06, 8000);
  }
  for (const t of [0.66, 2.66]) c.slice(1).forEach(f => tone(f * 2, t * q, 0.16, 0.08, 'triangle', radio));
  for (let i = 0; i < 5; i++)
    if (Math.random() < 0.62)
      tone(
        c[Math.floor(Math.random() * 4)] * 4,
        (Math.floor(i * 0.8) + (i % 2 ? 0.66 : 0)) * q,
        0.2,
        0.09,
        'sawtooth',
        radio,
        0.02,
      );
  return q * 4000;
}
function synth() {
  const q = 60 / 104,
    c = [
      [110, 130.8, 164.8, 220],
      [87.3, 130.8, 174.6, 220],
      [130.8, 164.8, 196, 261.6],
      [98, 146.8, 196, 246.9],
    ][bar++ % 4];
  for (let i = 0; i < 4; i++) {
    const o = tone(120, i * q, 0.22, 0.6, 'sine', radio);
    o?.frequency.exponentialRampToValueAtTime(42, now() + i * q + 0.12);
    if (i % 2) hissTo(i * q, 0.12, 0.22, 2400);
    hissTo((i + 0.5) * q, 0.04, 0.09, 8500);
  }
  for (let i = 0; i < 8; i++) tone(c[0] / 2, (i * q) / 2, q * 0.4, 0.2, 'sawtooth', radio);
  for (let i = 0; i < 16; i++) tone(c[(i * 3) % 4] * (i % 8 > 5 ? 4 : 2), (i * q) / 4, 0.16, 0.055, 'square', radio);
  c.forEach(f => tone(f, 0, q * 4, 0.05, 'sawtooth', radio, 0.3));
  return q * 4000;
}
function hissTo(t, d, g, f) {
  if (!A) return;
  const s = A.createBufferSource(),
    v = A.createGain(),
    b = A.createBiquadFilter();
  s.buffer = noise;
  b.type = 'bandpass';
  b.frequency.value = f;
  const T = now() + t;
  v.gain.setValueAtTime(g, T);
  v.gain.exponentialRampToValueAtTime(0.0001, T + d);
  s.connect(b).connect(v).connect(radio);
  s.start(T, Math.random() * 0.5);
  s.stop(T + d + 0.05);
}
function loop() {
  if (document.hidden || ST === 3) {
    setTimeout(loop, 600);
    return;
  }
  if (ST) {
    setTimeout(loop, (ST === 1 ? swing : synth)());
    return;
  }
  const c = CH[bar++ % CH.length];
  c.forEach((f, i) => tone(f, 0.05 * i, 5.5, 0.12, 'sine', music, 0.4));
  for (let i = 0; i < 6; i++)
    if (Math.random() < 0.5) tone(c[1 + Math.floor(Math.random() * 3)] * 2, 0.4 + i * 0.8, 1.8, 0.07, 'triangle', music, 0.01);
  setTimeout(loop, 5200);
}
