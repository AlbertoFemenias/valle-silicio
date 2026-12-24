// Lo que se hace por gusto: carreras, pesca, recreativa, tienda, álbum, logros, foto y radio.
import { RADIO } from './guion.js';
import { JOBS } from './jobs.js';
import { CARDS, SPARKS } from './finds.js';
import { FUN } from './town.js';
import { ROADS } from './terrain.js';
import { HELADERA, TAQUILLERO, BALCON } from './guion.js';
import { clamp, lerp, fmt, bytes } from './util.js';
import { PUEBLO } from './config.js';

export const FISH = [
  { id: 'trucha', n: 'Trucha', a: 25, b: 48, w: 26, t: 'Le gusta el agua fría y movida, cerca del río.', c: '#8a9a6a' },
  { id: 'carpa', n: 'Carpa', a: 35, b: 80, w: 22, t: 'Come del fondo y crece despacio.', c: '#b98a4a' },
  { id: 'perca', n: 'Perca', a: 15, b: 32, w: 22, t: 'Rayada y muy curiosa.', c: '#7fa05a' },
  { id: 'lucio', n: 'Lucio', a: 50, b: 105, w: 9, t: 'Espera quieto entre las plantas y sale como un rayo.', c: '#5f7f4a' },
  { id: 'cangrejo', n: 'Cangrejo de río', a: 8, b: 14, w: 9, t: 'Se soltó en cuanto lo miraste.', c: '#b5463c' },
  { id: 'bota', n: 'Bota vieja', a: 26, b: 28, w: 6, t: 'Número 42. Walter lleva años buscándola.', c: '#5e4230' },
  {
    id: 'bombilla',
    n: 'Bombilla fundida',
    a: 10,
    b: 10,
    w: 5,
    t: 'Las bombillas van al punto limpio, no al lago.',
    c: '#cfd6de',
  },
  { id: 'llave', n: 'Llave inglesa', a: 20, b: 20, w: 3, t: 'Lleva grabado «Ferretería Amparo».', c: '#8f98a3' },
  {
    id: 'anguila',
    n: 'Anguila eléctrica',
    a: 120,
    b: 210,
    w: 3,
    t: 'Nadie sabe cómo llegó aquí: vive en Sudamérica. Una de sus especies suelta descargas de hasta 860 voltios. ¡Al agua otra vez!',
    c: '#efb62c',
  },
];
export const SHOP = [
  [
    'jacket',
    'Chaquetas',
    [
      ['#e8912d', 'Naranja aprendiz', 0],
      ['#2f8f89', 'Verde lago', 768],
      ['#c7362c', 'Rojo fase', 1024],
      ['#8d6bd1', 'Morado radio', 1024],
      ['#f2efe6', 'Blanco nieve', 1280],
      ['#22262e', 'Negro noche', 1280],
      ['#e58fa6', 'Rosa feria', 1280],
    ],
  ],
  [
    'hat',
    'Gorros',
    [
      ['', 'Gorro de lana', 0],
      ['gorra', 'Gorra roja', 768],
      ['obra', 'Casco de obra', 1024],
      ['vaquero', 'Sombrero vaquero', 1536],
      ['chistera', 'Chistera', 2304],
      ['bombilla', 'Diadema bombilla', 2816],
      ['corona', 'Corona del bit', 5632],
    ],
  ],
  [
    'helmet',
    'Cascos',
    [
      ['#c7362c', 'Rojo', 0],
      ['#efb62c', 'Amarillo', 512],
      ['#33588f', 'Azul', 512],
      ['#f2efe6', 'Blanco', 512],
    ],
  ],
  [
    'bike',
    'Bici y minimoto',
    [
      ['', 'De serie', 0],
      ['#efb62c', 'Amarillo cable', 1024],
      ['#8d6bd1', 'Violeta', 1024],
      ['#22262e', 'Negro mate', 1280],
      ['#e58fa6', 'Rosa chicle', 1280],
    ],
  ],
  [
    'trail',
    'Estelas',
    [
      ['', 'Ninguna', 0],
      ['#ffb52e', 'Chispas', 2048],
      ['#6fdcff', 'Arco azul', 2560],
      ['arco', 'Arcoíris', 5120],
    ],
  ],
  [
    'horn',
    'Bocinas',
    [
      ['', 'Timbre normal', 0],
      ['pato', 'Pato', 512],
      ['tren', 'Silbato de tren', 1536],
      ['robot', 'Robot', 1280],
    ],
  ],
];
export const ACH = {
  luz: ['Primeros pasos', 'Termina la primera misión'],
  caso: ['Hasta el final', 'Termina los capítulos 1 y 2'],
  avisos: ['Manos de confianza', 'Resuelve todos los avisos del pueblo'],
  perdido: ['Objetos perdidos', 'Pesca una bota y una llave, y devuélvelas a sus dueños'],
  ovni: ['Luces en el trigal', 'Vigila el trigal del oeste en noche cerrada'],
  gnomo: ['Te sigue con la mirada', 'Encuentra al enanito en tres sitios'],
  nariz: ['Refrigerado por aire', 'Averigua hacia dónde sopla el muñeco de nieve'],
  tunel: ['Agujero de gusano', 'Entra por un túnel de la carretera y sal por el otro'],
  cumbre: ['Hasta donde deja la nieve', 'Sube a pie por el Sendero del Refugio'],
  vecinos: ['Vida social', 'Habla con todas las personas que pasean por el pueblo'],
  helado: ['Con el frío que hace', 'Cómete un helado en diciembre'],
  cabina: ['Su llamada es importante', 'Llama desde la cabina'],
  chispa25: ['Memoria de pez', 'Recoge 25 bytes sueltos'],
  chispas: ['Ni un bit de menos', 'Recoge todos los bytes sueltos'],
  cromo1: ['Coleccionismo', 'Encuentra un cromo'],
  cromos: ['Álbum completo', 'Encuentra los 16 cromos'],
  medalla: ['Sobre ruedas', 'Gana una medalla en una carrera'],
  oros: ['Tres oros', 'Consigue el oro en las tres carreras'],
  salto: ['Sin toma de tierra', 'Pasa un segundo entero en el aire con la minimoto'],
  cuesta: ['Cuesta abajo', 'Alcanza 42 km/h bajando en minimoto'],
  pez: ['Paciencia', 'Pesca algo'],
  peces: ['Lago sin secretos', 'Completa la lista de pesca'],
  anguila: ['860 voltios', 'Pesca la anguila eléctrica'],
  gol: ['¡Gol!', 'Mete un gol en el campo'],
  goles: ['Máquina goleadora', 'Mete 10 goles'],
  tren: ['Viajeros al tren', 'Sube al tren del valle'],
  vuelta: ['La vuelta al valle', 'Da una vuelta entera en tren'],
  noria: ['Vistas de altura', 'Da una vuelta completa en la noria'],
  isla: ['Tierra a la vista', 'Llega a la isla del faro'],
  arcade: ['Récord de la casa', 'Supera a Lino en la recreativa'],
  manzana: ['Eureka', 'Descubre cómo cae una manzana'],
  gato: ['El gato te tolera', 'Saluda cinco veces al gato que duerme en el cuadro de la plaza'],
  estreno: ['Estreno', 'Compra algo en el bazar'],
  foto: ['Sonríe', 'Haz una foto del pueblo'],
  radio: ['Sintonía fina', 'Escucha todas las emisoras'],
};
const road = (id, a, b, step) => {
  const S = ROADS.find(r => r.id === id).S,
    o = [];
  if (a < b) for (let i = a; i <= b; i += step) o.push([S[i].x, S[i].z, Math.atan2(S[i].tx, S[i].tz)]);
  else for (let i = a; i >= b; i -= step) o.push([S[i].x, S[i].z, Math.atan2(S[i].tx, S[i].tz)]);
  return o;
};
export const RACES = {
  barro: {
    n: 'El Barrizal',
    d: 'Tres vueltas al circuito de tierra, con sus saltos.',
    laps: 3,
    pts: () => road('barrizal', 8, 86, 11),
    linea: () => road('barrizal', 8, 87, 1).concat(road('barrizal', 0, 7, 1)),
    t: { bici: [46, 37, 31], moto: [42, 34, 28] },
  },
  bajada: {
    n: 'Descenso de la Radio',
    d: 'De la antena de la radio al muelle, casi todo cuesta abajo. Ojo con el tren.',
    laps: 1,
    pts: () => [
      ...road('radio', 82, 4, 13),
      ...road('mayor', 212, 212, 9),
      ...road('ronda', 142, 114, 14),
      ...road('muelle', 8, 30, 11),
    ],
    linea: () => [
      ...road('radio', 82, 0, 1),
      ...road('mayor', 218, 204, 1),
      ...road('ronda', 146, 114, 1),
      ...road('muelle', 0, 30, 1),
    ],
    t: { bici: [29, 23, 19], moto: [21, 16.5, 13.5] },
  },
  vuelta: {
    n: 'Vuelta al pueblo',
    d: 'Sales de aquí, recorres el Paseo del Lago, cruzas el pueblo por la calle Mayor y vuelves a este mismo cruce. Ojo con los coches.',
    laps: 1,
    pts: () => [...road('ronda', 142, 4, 17), ...road('mayor', 122, 196, 18), ...road('ronda', 142, 142, 1)],
    vuelve: 1,
    linea: () => [...road('ronda', 142, 2, 1), ...road('mayor', 124, 203, 1)],
    t: { bici: [44, 36, 31], moto: [33.5, 26.5, 22] },
  },
};
/** Plano del recorrido: las calles en gris, la carrera en rojo con su sentido, y la salida. */
export function plano(x, r, a, b, w, h) {
  const P = r.pts(),
    c = P.map(p => p[0]),
    d = P.map(p => p[1]),
    m = 14,
    [x0, x1, z0, z1] = [Math.min(...c) - m, Math.max(...c) + m, Math.min(...d) - m, Math.max(...d) + m],
    k = Math.min(w / (x1 - x0), h / (z1 - z0)),
    q = p => [a + w / 2 + (p[0] - (x0 + x1) / 2) * k, b + h / 2 + (p[1] - (z0 + z1) / 2) * k],
    linea = (L, g, col, cierra) => {
      x.strokeStyle = col;
      x.lineWidth = g;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      L.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
      if (cierra) x.closePath();
      x.stroke();
    };
  x.save();
  x.beginPath();
  x.rect(a, b, w, h);
  x.clip();
  for (const o of ROADS)
    if (o.id !== 'refugio')
      linea(
        o.S.map(p => q([p.x, p.z])),
        o.kind === 'dirt' ? 7 : 13,
        '#c9bfa6',
        o.closed,
      );
  // la línea va por la calle, no a saltos de arco en arco
  const L = r.linea().map(q),
    cierra = r.laps > 1 || r.vuelve;
  linea(L, 9, '#c7362c', cierra);
  x.fillStyle = '#c7362c';
  const cada = Math.round(L.length / 5);
  for (let i = Math.round(cada / 2); i < L.length - 3; i += cada) {
    const [u, v] = L[i],
      t = Math.atan2(L[i + 3][1] - v, L[i + 3][0] - u);
    x.save();
    x.translate(u, v);
    x.rotate(t);
    x.beginPath();
    x.moveTo(22, 0);
    x.lineTo(-12, -17);
    x.lineTo(-12, 17);
    x.fill();
    x.restore();
  }
  const cartel = (p, t, col) => {
    x.font = '700 34px "Barlow Condensed"';
    x.textAlign = 'center';
    const an = x.measureText(t).width + 26,
      cx = Math.min(a + w - an / 2, Math.max(a + an / 2, p[0])),
      cy = p[1] - 38 < b + 24 ? p[1] + 44 : p[1] - 38;
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(p[0], p[1], 13, 0, 7);
    x.fill();
    x.lineWidth = 6;
    x.strokeStyle = col;
    x.stroke();
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(cx - an / 2, cy - 22, an, 42, 8);
    x.fill();
    x.fillStyle = '#fff';
    x.fillText(t, cx, cy + 11);
  };
  if (cierra) cartel(L[0], 'SALIDA Y META', '#1c222c');
  else {
    cartel(L[0], 'SALIDA', '#1c222c');
    cartel(L.at(-1), 'META', '#1c222c');
  }
  x.restore();
}
export function makeFun(X) {
  const { $, el, on, esc, close, toast, snd, world: W } = X,
    S = () => X.save(),
    store = X.store;
  let busy = null;
  const F = {};
  const bolt = '<i class="byt">01</i>',
    coins = () => {
      const c = $('#coins b');
      if (c) c.textContent = bytes(S().sp);
    };
  F.earn = (n, quiet) => {
    S().sp += n;
    store();
    coins();
    const c = $('#coins');
    if (c && !quiet) {
      c.classList.remove('pop');
      void c.offsetWidth;
      c.classList.add('pop');
    }
  };
  F.ach = id => {
    const s = S();
    if (s.ach[id] || !ACH[id]) return;
    s.ach[id] = 1;
    s.sp += 256;
    store();
    coins();
    cola.push(id);
    if (cola.length === 1) aviso();
  };
  const cola = [],
    aviso = () => {
      const id = cola[0];
      if (!id) return;
      snd.play.ach();
      const n = el(
        `<div class="ach" role="status"><i class="byt">01</i><span><small>Logro conseguido · +256 B</small><b>${ACH[id][0]}</b>${ACH[id][1]}</span></div>`,
        document.body,
      );
      const q = cola.length > 2 ? 2200 : 4200;
      setTimeout(() => n.classList.add('o'), q);
      setTimeout(() => {
        n.remove();
        cola.shift();
        aviso();
      }, q + 500);
    };
  F.sync = () => {
    const s = S();
    W.life.taken(s.spk, s.cards);
    W.dress(s.wear);
  };
  F.after = () => {
    const s = S(),
      n = Object.keys(s.done).length;
    if (n) F.ach('luz');
    if (X.ended()) F.ach('caso');
    if ((s.best && medals()) > 0) F.ach('medalla');
    if (Object.keys(s.fish).length) F.ach('pez');
    if (s.fish.anguila) F.ach('anguila');
    if (s.cards.length) F.ach('cromo1');
    if (s.own.length) F.ach('estreno');
    if (s.gol) F.ach('gol');
    for (const [k, [a, b]] of Object.entries(cuenta())) if (a >= b) F.ach(k);
  };
  /** Logros que se cuentan: lo que llevas y lo que hace falta. Se repasan al volver al pueblo, así que ninguno se pierde por cerrar a destiempo. */
  const cuenta = () => {
    const s = S(),
      n = o => Object.keys(o || {}).length;
    return {
      avisos: [n(s.jobs), JOBS.length || 99],
      perdido: [n(s.dev), 2],
      gnomo: [s.gn || 0, 3],
      chispa25: [s.spk.length, 25],
      chispas: [s.spk.length, SPARKS.length],
      cromos: [s.cards.length, CARDS.length],
      oros: [Object.keys(RACES).filter(k => bestOf(k) === 3).length, 3],
      peces: [n(s.fish), FISH.length],
      goles: [s.gol || 0, 10],
      gato: [s.gato || 0, 5],
      arcade: [s.arc || 0, 401],
      radio: [(s.heard || [0]).length, snd.STATIONS.length],
    };
  };
  // ── lo que se recoge
  F.spark = i => {
    const s = S();
    if (s.spk.includes(i)) return;
    s.spk.push(i);
    snd.play.coin(s.spk.length);
    F.earn(64);
    if (s.spk.length === 1)
      toast(
        `¡Bytes sueltos! Son la moneda del pueblo. Hay ${SPARKS.length} montoncitos por el valle, y se gastan en el Bazar de Simón.`,
        null,
        false,
        6500,
      );
    if (s.spk.length >= 25) F.ach('chispa25');
    if (s.spk.length >= SPARKS.length) F.ach('chispas');
  };
  F.card = i => {
    const s = S(),
      c = CARDS[i];
    if (s.cards.includes(i)) return;
    s.cards.push(i);
    F.earn(512);
    snd.play.card();
    W.frozen = true;
    F.ach('cromo1');
    if (s.cards.length >= CARDS.length) F.ach('cromos');
    const m = el(
      `<div class="modal"><div class="cromo paper"><span class="dymo b">Cromo ${i + 1} de ${CARDS.length}</span>${portrait(i)}<h2>${esc(c.n)}</h2><small>${c.y}</small><p>${esc(c.t)}</p><button class="btn x2">Al álbum (+512 B)</button></div></div>`,
    );
    const g = () => {
      m.remove();
      W.frozen = false;
    };
    on(m, '.x2', g);
    m.close = g;
  };
  // ── álbum
  F.album = (tab = 'cromos') => {
    $('.modal')?.remove();
    snd.play.page();
    const s = S(),
      T = {
        cromos: ['Cromos', s.cards.length, CARDS.length],
        pesca: ['Pesca', Object.keys(s.fish).length, FISH.length],
        carreras: ['Carreras', medals(), 9],
        logros: ['Logros', Object.keys(s.ach).length, Object.keys(ACH).length],
      };
    const m = el(
      `<div class="modal"><div class="sheet paper alb"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Tu colección</span><div class="tabs">${Object.entries(
        T,
      )
        .map(([k, [n, a, b]]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}<small>${a}/${b}</small></button>`)
        .join('')}</div><div class="bd"></div></div></div>`,
    );
    close(m);
    m.querySelectorAll('[data-t]').forEach(b => on(b, null, () => F.album(b.dataset.t)));
    const bd = m.querySelector('.bd');
    if (tab === 'cromos')
      bd.innerHTML = `<div class="cards">${CARDS.map((c, i) => (s.cards.includes(i) ? `<figure>${portrait(i)}<figcaption><b>${esc(c.n)}</b><small>${c.y}</small><p>${esc(c.t)}</p></figcaption></figure>` : `<figure class="no"><div class="ph0">?</div><figcaption><b>Cromo ${i + 1}</b><p>${esc(c.p)}</p></figcaption></figure>`)).join('')}</div>`;
    if (tab === 'pesca')
      bd.innerHTML = `<div class="cards f">${FISH.map(f => {
        const q = s.fish[f.id];
        return `<figure class="${q ? '' : 'no'}">${fishSvg(f, !q)}<figcaption><b>${q ? f.n : '¿?'}</b>${q ? `<small>Récord: ${q} cm</small><p>${f.t}</p>` : '<p>Sin pescar todavía.</p>'}</figcaption></figure>`;
      }).join('')}</div>`;
    if (tab === 'carreras')
      bd.innerHTML = `<table class="rt"><tr><th></th><th>Bronce</th><th>Plata</th><th>Oro</th><th>Tu tiempo</th></tr>${Object.entries(
        RACES,
      )
        .map(([k, r]) =>
          ['bici', 'moto']
            .map(
              (v, j) =>
                `<tr><td>${j ? '' : `<b>${r.n}</b>`} <small>${v === 'moto' ? 'minimoto' : 'bici'}</small></td>${r.t[v].map(t => `<td>${fmt(t, 1)} s</td>`).join('')}<td><b>${s.best[k + v] ? fmt(s.best[k + v], 2) + ' s ' + medal(k, v, s.best[k + v]) : '—'}</b></td></tr>`,
            )
            .join(''),
        )
        .join('')}</table><p class="hint">Cada carrera da una medalla: cuenta la mejor que tengas en bici o en minimoto.</p>`;
    if (tab === 'logros') {
      const C = cuenta();
      bd.innerHTML = `<div class="achs">${Object.entries(ACH)
        .map(
          ([k, [n, d]]) =>
            `<div class="${s.ach[k] ? '' : 'no'}"><i class="bolt ${s.ach[k] ? 'on' : ''}"></i><span><b>${n}</b><small>${d}</small>${!s.ach[k] && C[k] ? `<i class="pg" style="--p:${Math.min(1, C[k][0] / C[k][1]) * 100}%"></i><em>${Math.min(...C[k])}/${C[k][1]}</em>` : ''}</span></div>`,
        )
        .join('')}</div>`;
    }
  };
  const lvl = (k, v, t) => RACES[k].t[v].filter(q => t <= q).length,
    medal = (k, v, t) => ['', '🥉', '🥈', '🥇'][lvl(k, v, t)],
    bestOf = k => Math.max(0, ...['bici', 'moto'].map(v => (S().best[k + v] ? lvl(k, v, S().best[k + v]) : 0))),
    medals = () => Object.keys(RACES).reduce((a, k) => a + bestOf(k), 0);
  F.progress = () => {
    const s = S();
    return [
      ['🪙', 'Bytes sueltos', s.spk.length, SPARKS.length],
      ['🃏', 'Cromos', s.cards.length, CARDS.length],
      ['🏁', 'Medallas', medals(), 9],
      ['🎣', 'Pesca', Object.keys(s.fish).length, FISH.length],
      ['🏆', 'Logros', Object.keys(s.ach).length, Object.keys(ACH).length],
    ];
  };
  // ── tienda
  F.shop = (cat = 0) => {
    $('.modal')?.remove();
    const s = S(),
      [k, , items] = SHOP[cat],
      has = (k, v, p) => !p || s.own.includes(k + v);
    const m = el(
      `<div class="modal"><div class="sheet paper shop"><button class="x" aria-label="Cerrar">×</button><span class="dymo" style="background:#7a4fb5">Bazar de Simón</span> <span class="pur">${bolt} <b>${bytes(s.sp)}</b></span><p class="say">${['«Todo legal, casi todo nuevo y nada que dé calambre.»', '«Si no te queda bien, es que el espejo está mal enchufado.»', '«Cobro en bytes. En billetes no: se los come el gato.»'][Math.floor(Math.random() * 3)]}</p><div class="tabs">${SHOP.map(([, n], i) => `<button data-c="${i}" class="${i === cat ? 'on' : ''}">${n}</button>`).join('')}</div><div class="its">${items
        .map(([v, n, p], i) => {
          const h = has(k, v, p),
            w = (s.wear[k] || items[0][0]) === v;
          return `<button data-i="${i}" class="${w ? 'on' : ''}" ${!h && s.sp < p ? 'data-no' : ''}><i style="background:${v[0] === '#' ? v : k === 'trail' && v ? 'linear-gradient(90deg,#f55,#fb3,#5d8,#5bf,#a7f)' : '#d9c9a5'}">${v[0] === '#' ? '' : { gorra: '🧢', obra: '⛑️', vaquero: '🤠', chistera: '🎩', bombilla: '💡', corona: '👑', pato: '🦆', tren: '🚂', robot: '🤖' }[v] || ''}</i><b>${n}</b><small>${w ? 'Puesto' : h ? 'Ponértelo' : bytes(p)}</small></button>`;
        })
        .join('')}</div></div></div>`,
    );
    close(m, () => X.refresh());
    m.querySelectorAll('[data-c]').forEach(b => on(b, null, () => F.shop(+b.dataset.c)));
    m.querySelectorAll('[data-i]').forEach(b =>
      on(b, null, () => {
        const [v, n, p] = items[+b.dataset.i];
        if (!has(k, v, p)) {
          if (s.sp < p) {
            snd.play.no();
            toast(
              `Te faltan ${bytes(p - s.sp)}. Hay por todo el valle, y las misiones y carreras también dan.`,
              null,
              true,
              4000,
            );
            return;
          }
          s.sp -= p;
          s.own.push(k + v);
          snd.play.buy();
          F.ach('estreno');
        }
        s.wear[k] = v;
        store();
        W.dress(s.wear);
        if (k === 'horn') F.horn();
        F.shop(cat);
      }),
    );
  };
  F.horn = () => {
    const h = S().wear.horn;
    snd.play[{ pato: 'quack', tren: 'whistle', robot: 'robot' }[h] || (W.me.ride === 'moto' ? 'horn' : 'bell')](1);
  };
  // ── pesca
  F.fish = () => {
    if (busy) return;
    W.frozen = true;
    busy = 'pesca';
    document.body.classList.add('play');
    W.put2(4.1, 86.6, 0);
    W.cy = 0.3;
    W.cp = 0.3;
    W.life.bob(0);
    const p = el(
        `<div class="mg paper"><button class="x" aria-label="Dejar de pescar">×</button><span class="dymo b">Pesca</span><p class="st"></p><div class="ten"><i class="zone"></i><i class="ned"></i></div><div class="prog"><i style="width:0"></i></div><button class="btn act">Lanzar</button></div>`,
      ),
      st = p.querySelector('.st'),
      act = p.querySelector('.act'),
      zone = p.querySelector('.zone'),
      ned = p.querySelector('.ned'),
      bar = p.querySelector('.prog i');
    let ph = 'idle',
      t = 0,
      need = 0,
      hold = false,
      y = 30,
      vy = 0,
      z = 50,
      zt = 50,
      pr = 0.3,
      f,
      last = performance.now(),
      alive = true;
    const say = x => {
      st.innerHTML = x;
    };
    const idle = q => {
      ph = 'idle';
      W.life.bob(0);
      p.classList.remove('reel');
      act.textContent = 'Lanzar';
      say(q || 'Lanza el anzuelo y espera. Cuando pique, pulsa.');
    };
    const press = () => {
      if (ph === 'idle') {
        ph = 'wait';
        W.life.bob(1);
        t = 0;
        need = 1.4 + Math.random() * 3.6;
        snd.play.splash(0.5);
        act.textContent = 'Recoger';
        say('Silencio… se mueve el agua.');
      } else if (ph === 'wait') {
        idle('Demasiado pronto. El anzuelo ha vuelto vacío.');
      } else if (ph === 'bite') {
        const tot = FISH.reduce((a, q) => a + q.w, 0);
        let r = Math.random() * tot;
        f = FISH.find(q => (r -= q.w) < 0) || FISH[0];
        const falta = FISH.filter(q => !S().fish[q.id]);
        if (falta.length && Math.random() < Math.min(0.6, (S().rep || 0) * 0.12)) {
          r = Math.random() * falta.reduce((a, q) => a + q.w, 0);
          f = falta.find(q => (r -= q.w) < 0) || falta[0];
        }
        /* cuantas más repetidas seguidas, más fácil que salga una nueva */ ph = 'reel';
        W.life.bob(1);
        p.classList.add('reel');
        y = 30;
        vy = 0;
        z = 45;
        pr = 0.3;
        act.textContent = 'Mantén pulsado';
        say('¡Ha picado! Mantén la <b>tensión</b> del hilo dentro de la zona verde.');
        snd.play.reel();
      }
    };
    const down = e => {
        e?.preventDefault?.();
        hold = true;
        press();
      },
      up = () => {
        hold = false;
      };
    act.addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    const kd = e => {
        if ((e.key === ' ' || e.key.toLowerCase() === 'e') && !e.repeat) down(e);
        else if (e.key === ' ') e.preventDefault();
        else if (e.key === 'Escape') quit();
      },
      ku = e => {
        if (e.key === ' ' || e.key.toLowerCase() === 'e') up();
      };
    addEventListener('keydown', kd);
    addEventListener('keyup', ku);
    const quit = () => {
      alive = false;
      W.life.bob(-1);
      p.remove();
      busy = null;
      W.frozen = false;
      document.body.classList.remove('play');
      removeEventListener('pointerup', up);
      removeEventListener('keydown', kd);
      removeEventListener('keyup', ku);
      X.refresh();
    };
    on(p, '.x', quit);
    const win = () => {
      const s = S(),
        cm = Math.round(f.a + Math.random() * (f.b - f.a)),
        nw = !s.fish[f.id],
        rec = cm > (s.fish[f.id] || 0);
      if (rec) s.fish[f.id] = cm;
      s.rep = nw ? 0 : (s.rep || 0) + 1;
      const g = nw ? 512 : 64;
      F.earn(g);
      snd.play.ok();
      idle(
        `<span class="ct">${fishSvg(f)}</span><b>${f.n}, ${cm} cm.</b> ${nw ? f.t : rec ? '¡Es tu récord!' : 'De vuelta al agua.'} <b>+${bytes(g)}</b> ${bolt}`,
      );
      F.ach('pez');
      if (f.id === 'anguila') F.ach('anguila');
      if (Object.keys(s.fish).length >= FISH.length) F.ach('peces');
    };
    idle();
    const step = now => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      F._fish = {
        ph,
        get z() {
          return z;
        },
        y,
        press: down,
        up,
      };
      t += dt;
      if (ph === 'wait' && t > need) {
        ph = 'bite';
        W.life.bob(2);
        t = 0;
        say('<b class="big">¡PICA!</b>');
        act.textContent = '¡Tira!';
        snd.play.splash(1);
      } else if (ph === 'bite' && t > 1.1) idle('Se ha escapado con el cebo. Otra vez será.');
      else if (ph === 'reel') {
        const d = 14 + (f.w < 10 ? 13 : 5);
        if (Math.random() < dt * 1.3) zt = 18 + Math.random() * 64;
        z += clamp(zt - z, -d * dt * 1.7, d * dt * 1.7);
        vy += (hold ? 150 : -130) * dt;
        vy *= Math.exp(-dt * 2.4);
        y += vy * dt;
        if (y < 0) {
          y = 0;
          vy = 0;
        }
        if (y > 100) {
          y = 100;
          vy = -15;
        }
        const ok = Math.abs(y - z) < 14;
        pr += (ok ? 0.23 : -0.15) * dt;
        zone.style.left = z - 14 + '%';
        ned.style.left = y + '%';
        zone.classList.toggle('in', ok);
        bar.style.width = clamp(pr) * 100 + '%';
        if (ok && Math.random() < dt * 9) snd.play.reel();
        if (pr >= 1) win();
        else if (pr <= 0) {
          snd.play.splash(0.7);
          idle('El hilo se ha soltado. Era grande, seguro.');
        }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  // ── recreativa
  F.setBusy = v => (busy = v);
  F.arcade = despues => {
    if (busy) return;
    busy = 'arcade';
    W.frozen = true;
    const m = el(
        `<div class="modal"><div class="arc"><button class="x" aria-label="Salir">×</button><div class="mq">ELECTRÓN</div><canvas width="240" height="300"></canvas><div class="pad"><button class="btn l" aria-label="Izquierda">◀</button><button class="btn r" aria-label="Derecha">▶</button></div></div></div>`,
      ),
      c = m.querySelector('canvas'),
      x = c.getContext('2d');
    let on2 = true,
      mejor = 0,
      st = 'menu',
      ln = 1,
      px = 120,
      ob = [],
      v = 120,
      t = 0,
      sc = 0,
      sp = 0,
      last = performance.now(),
      shake = 0;
    const LX = [60, 120, 180],
      hi = () =>
        [
          ['LINO', 400],
          ['TINO', 260],
          ['EL GATO', 90],
          [(S().name || 'TÚ').toUpperCase().slice(0, 9), S().arc || 0],
        ].sort((a, b) => b[1] - a[1]);
    const go = d => {
      if (st !== 'play') {
        if (st === 'menu' || t > 0.6) {
          st = 'play';
          ob = [];
          v = 120;
          t = 0;
          sc = 0;
          sp = 0;
          ln = 1;
          snd.play.beep();
        }
        return;
      }
      ln = clamp(ln + d, 0, 2);
      snd.play.step();
    };
    const kd = e => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') go(-1);
      else if (k === 'arrowright' || k === 'd') go(1);
      else if (k === ' ' || k === 'enter') go(0);
      else if (k === 'escape') quit();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener('keydown', kd, true);
    let fin;
    const quit = () => {
      fin?.();
      on2 = false;
      const hecho = despues && st !== 'menu';
      busy = null;
      W.frozen = false;
      removeEventListener('keydown', kd, true);
      m.remove();
      X.refresh();
      despues?.(hecho ? Math.max(1, mejor) : null);
    };
    m.close = quit;
    on(m, '.x', quit);
    m.querySelector('.l').addEventListener('pointerdown', () => go(-1));
    m.querySelector('.r').addEventListener('pointerdown', () => go(1));
    c.addEventListener('pointerdown', e => {
      const r = c.getBoundingClientRect();
      go(e.clientX - r.left < r.width / 2 ? -1 : 1);
    });
    const T = (s, X2, Y, f, col, al = 'center') => {
      x.font = `700 ${f}px "Barlow Condensed"`;
      x.textAlign = al;
      x.fillStyle = col;
      x.fillText(s, X2, Y);
    };
    const dead = () => {
      st = 'over';
      t = 0;
      shake = 1;
      snd.play.trip();
      const s = S(),
        n = Math.floor(sc);
      mejor = Math.max(mejor, n);
      if (n > (s.arc || 0)) {
        s.arc = n;
        const g = Math.min(20, Math.floor(n / 40)) * 64;
        if (g) F.earn(g);
        store();
      }
      if (n > 400) F.ach('arcade');
    };
    fin = () => {
      if (st === 'play') dead();
    };
    const step = now => {
      if (!on2) return;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      t += dt;
      shake *= 0.9;
      F._arc = {
        st,
        ln,
        ob,
        get sc() {
          return sc;
        },
        go,
      };
      if (st === 'play') {
        v += dt * 4.2;
        sc += (dt * v) / 12;
        if (sc > 400) F.ach('arcade');
        sp -= dt * v;
        if (sp < 0) {
          sp = 74 + Math.random() * 26;
          const free = Math.floor(Math.random() * 3),
            two = Math.random() < clamp(sc / 300, 0.15, 0.8);
          [0, 1, 2].forEach(i => {
            if (i !== free && (two || i === (free + 1) % 3)) ob.push({ l: i, y: -20, k: Math.random() < 0.7 ? 'r' : 's' });
          });
          if (Math.random() < 0.6) ob.push({ l: free, y: -20, k: 'b' });
        }
        for (const o of ob) {
          o.y += v * dt;
          if (Math.abs(o.y - 250) < (o.k === 'b' ? 18 : 15) && Math.abs(LX[o.l] - px) < 22) {
            if (o.k === 'b') {
              o.y = 999;
              sc += 10;
              snd.play.beep();
            } else {
              dead();
              break;
            }
          }
        }
        ob = ob.filter(o => o.y < 330);
      }
      px = lerp(px, LX[ln], 1 - Math.exp(-dt * 22));
      x.save();
      x.fillStyle = '#080c1c';
      x.fillRect(0, 0, 240, 300);
      x.translate((Math.random() - 0.5) * shake * 10, 0);
      for (const l of LX) {
        x.strokeStyle = '#7a4326';
        x.lineWidth = 9;
        x.beginPath();
        x.moveTo(l, 0);
        x.lineTo(l, 300);
        x.stroke();
        x.strokeStyle = '#d98a4a';
        x.lineWidth = 4;
        x.setLineDash([14, 18]);
        x.lineDashOffset = (-now * (st === 'play' ? v : 60)) / 1000;
        x.beginPath();
        x.moveTo(l, 0);
        x.lineTo(l, 300);
        x.stroke();
        x.setLineDash([]);
      }
      for (const o of ob) {
        const l = LX[o.l];
        if (o.k === 'r') {
          x.fillStyle = '#e3cfa2';
          x.beginPath();
          x.roundRect(l - 14, o.y - 18, 28, 36, 8);
          x.fill();
          ['#c7362c', '#7e58c2', '#efb62c'].forEach((q, i) => {
            x.fillStyle = q;
            x.fillRect(l - 14, o.y - 11 + i * 9, 28, 4);
          });
        } else if (o.k === 's') {
          x.fillStyle = '#080c1c';
          x.fillRect(l - 7, o.y - 16, 14, 32);
          x.strokeStyle = '#cfd6de';
          x.lineWidth = 4;
          x.beginPath();
          x.moveTo(l, o.y + 16);
          x.lineTo(l + 15, o.y - 12);
          x.stroke();
        } else {
          x.fillStyle = '#ffd257';
          x.beginPath();
          [
            [3, -13],
            [-8, 2],
            [-1, 2],
            [-4, 13],
            [8, -3],
            [1, -3],
          ].forEach(([a, b], i) => (i ? x.lineTo(l + a, o.y + b) : x.moveTo(l + a, o.y + b)));
          x.fill();
        }
      }
      const g = x.createRadialGradient(px, 250, 2, px, 250, 24);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.3, '#6fdcff');
      g.addColorStop(1, 'rgba(111,220,255,0)');
      x.fillStyle = g;
      x.fillRect(px - 26, 224, 52, 52);
      T('−', px, 256, 20, '#06202b');
      T(`${Math.floor(sc)}`, 230, 26, 24, '#fff', 'right');
      T('mAh', 230, 40, 12, '#6fdcff', 'right');
      if (st !== 'play') {
        x.fillStyle = 'rgba(8,12,28,.82)';
        x.fillRect(14, 50, 212, 176);
        T(st === 'over' ? 'SIN CORRIENTE' : 'ELECTRÓN', 120, 82, 30, '#ffc06a');
        hi().forEach(([n, q], i) => {
          const me = n !== 'LINO' && n !== 'TINO' && n !== 'EL GATO';
          T(`${i + 1}. ${n}`, 44, 110 + i * 21, 17, me ? '#6fdcff' : '#e6d8bd', 'left');
          T(q, 196, 110 + i * 21, 17, me ? '#6fdcff' : '#e6d8bd', 'right');
        });
        if (now % 900 < 600) T('PULSA PARA JUGAR', 120, 208, 18, '#fff');
      }
      x.fillStyle = 'rgba(0,0,0,.16)';
      for (let i = 0; i < 300; i += 3) x.fillRect(0, i, 240, 1);
      x.restore();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  // ── carreras
  F.race = k => {
    const r = RACES[k],
      s = S(),
      v = W.me.ride;
    if (busy) return;
    const have = s.rides > 1 || 'moto' in s.jobs || s.all,
      bici = s.bici || s.all || s.rides > 1,
      m = el(
        `<div class="modal"><div class="sheet paper" style="width:560px"><button class="x" aria-label="Cerrar">×</button><span class="dymo g">Carrera contrarreloj</span><h2>${r.n}</h2><p style="margin:4px 0 8px">${r.d}</p><canvas class="pl" width="1000" height="420" style="width:100%;display:block;border-radius:8px"></canvas><p style="margin:10px 0 12px">Corres tú solo contra el reloj. Pasa por los <b>${r.pts().length * r.laps} arcos</b> en orden${r.laps > 1 ? ` (${r.laps} vueltas)` : ''}: el <b style="color:#b85a12">naranja</b> es el que toca y el <b style="color:#256f94">azul</b>, el siguiente. Cuanto menos tardes, mejor medalla.${bici ? '' : ' ¿No tienes bici? Te la prestan para la carrera.'}</p><table class="rt"><tr><th>Para ganar, en segundos</th><th>🥉</th><th>🥈</th><th>🥇</th><th>Tu mejor</th></tr>${['bici', 'moto'].map(q => `<tr><td>${q === 'moto' ? 'Minimoto' : 'Bici'}</td>${r.t[q].map(t => `<td>${fmt(t, 1)}</td>`).join('')}<td><b>${s.best[k + q] ? fmt(s.best[k + q], 2) : '—'}</b></td></tr>`).join('')}</table><div style="display:flex;gap:10px;margin-top:16px;align-items:center"><button class="btn b1">Correr en bici</button>${have ? '<button class="btn b2">Correr en minimoto</button>' : ''}</div></div></div>`,
      );
    {
      const x = m.querySelector('.pl').getContext('2d');
      x.fillStyle = '#e9dfc4';
      x.fillRect(0, 0, 1000, 420);
      plano(x, r, 40, 20, 920, 380);
    }
    close(m);
    on(m, '.b1', () => {
      m.remove();
      run(k, 'bici');
    });
    on(m, '.b2', () => {
      m.remove();
      run(k, 'moto');
    });
  };
  const run = (k, v) => {
    const r = RACES[k],
      pts = r.pts(),
      a = pts[0],
      b = pts[1],
      me = W.me;
    busy = 'carrera';
    document.body.classList.add('play');
    W.ride(v);
    const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    W.put2(a[0] - Math.sin(yaw) * 5, a[1] - Math.cos(yaw) * 5, yaw);
    W.frozen = true;
    W.cd = null;
    W.life.raceStart(pts, r.laps, () => fin());
    const h = el(
        '<div class="race"><b class="tm">0,0</b><span class="ck"></span><button class="btn sec q">Dejarlo</button></div>',
      ),
      cd = el('<div class="cdown">3</div>');
    let t0 = 0,
      live = true;
    const stop = () => {
        live = false;
        busy = null;
        W.life.raceEnd();
        // la bici prestada se queda en la salida
        if (v === 'bici' && !(S().bici || S().all || S().rides > 1)) W.ride(null);
        W.frozen = false;
        document.body.classList.remove('play');
        h.remove();
        cd.remove();
        F.raceT = null;
        removeEventListener('keydown', ek);
        X.refresh();
      },
      ek = e => {
        if (e.key === 'Escape') stop();
      };
    addEventListener('keydown', ek);
    on(h, '.q', stop);
    let n = 3;
    snd.play.beep();
    const tick = () => {
      if (!live) return;
      n--;
      if (n > 0) {
        cd.textContent = n;
        snd.play.beep();
        setTimeout(tick, X.fast() ? 1 : 750);
      } else {
        cd.textContent = '¡YA!';
        snd.play.go();
        W.frozen = false;
        t0 = W.t;
        setTimeout(() => cd.remove(), 700);
      }
    };
    setTimeout(tick, X.fast() ? 1 : 750);
    F.raceT = () => {
      const q = W.life.rc;
      if (!t0 || !q) return;
      h.querySelector('.tm').textContent = fmt(W.t - t0, 1);
      h.querySelector('.ck').textContent = `${q.i}/${q.n}`;
    };
    const fin = () => {
      const t = Math.round((W.t - t0) * 100) / 100,
        s = S(),
        old = bestOf(k),
        pb = !s.best[k + v] || t < s.best[k + v];
      if (pb) s.best[k + v] = t;
      const l = lvl(k, v, t),
        g = Math.max(0, bestOf(k) - old) * 512 + 128;
      stop();
      F.earn(g);
      snd.play.win();
      const nx = r.t[v][l];
      const m = el(
        `<div class="modal"><div class="sheet paper" style="width:440px;text-align:center"><button class="x" aria-label="Cerrar">×</button><span class="dymo g">${r.n}</span><div class="mdl">${['🏁', '🥉', '🥈', '🥇'][l]}</div><h2>${fmt(t, 2)} s</h2><p>${pb ? '<b>¡Tu mejor tiempo!</b> ' : ''}${l === 3 ? 'No hay medalla mejor que esta.' : `Te faltan ${fmt(t - nx, 2)} s para ${['el bronce', 'la plata', 'el oro'][l]}.`}</p><p><b>+${bytes(g)}</b> ${bolt}</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn a">Repetir</button><button class="btn pap b">Seguir</button></div></div></div>`,
      );
      close(m);
      on(m, '.a', () => {
        m.remove();
        run(k, v);
      });
      on(m, '.b', () => m.close());
      if (l) F.ach('medalla');
      if (Object.keys(RACES).every(q => bestOf(q) === 3)) F.ach('oros');
    };
  };
  // ── foto
  F.photo = () => {
    if (busy || W.mode?.k === 'x') return;
    busy = 'foto';
    W.photo = true;
    document.body.classList.add('foto');
    const f0 = W.camera.fov,
      p = el(
        `<div class="pho"><div class="fr"></div><div class="pb"><button class="btn sec z1" aria-label="Alejar">−</button><button class="btn sec z2" aria-label="Acercar">+</button><button class="btn sh">Hacer la foto</button><button class="btn sec q">Salir</button></div></div>`,
      );
    const z = d => {
        W.camera.fov = clamp(W.camera.fov + d, 16, 70);
        W.camera.updateProjectionMatrix();
        snd.play.click();
      },
      quit = () => {
        busy = null;
        W.photo = false;
        W.camera.fov = f0;
        W.camera.updateProjectionMatrix();
        document.body.classList.remove('foto');
        p.remove();
        removeEventListener('keydown', kd);
        X.refresh();
      },
      kd = e => {
        if (e.key === 'Escape') quit();
      };
    addEventListener('keydown', kd);
    on(p, '.z1', () => z(6));
    on(p, '.z2', () => z(-6));
    on(p, '.q', quit);
    on(p, '.sh', () => {
      X.draw();
      const g = $('#gl'),
        w = 1280,
        h = Math.round((w * g.height) / g.width),
        c = document.createElement('canvas');
      c.width = w + 60;
      c.height = h + 130;
      const x = c.getContext('2d');
      x.fillStyle = '#f7f1e3';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(g, 30, 30, w, h);
      x.fillStyle = '#141c27';
      x.font = '700 44px "Barlow Condensed"';
      x.fillText('Recuerdo de ' + PUEBLO, 34, h + 92);
      x.textAlign = 'right';
      x.font = '500 28px Barlow';
      x.fillStyle = '#6b5f4c';
      x.fillText(new Date().toLocaleDateString('es-ES'), w + 26, h + 90);
      snd.play.shutter();
      const fl = $('#flash');
      fl.classList.remove('go');
      void fl.offsetWidth;
      fl.classList.add('go');
      document.querySelector('#dip')?.closest('.modal').remove();
      const u = c.toDataURL('image/jpeg', 0.92),
        m = el(
          `<div class="modal"><div class="sheet paper" id="dip"><button class="x" aria-label="Cerrar">×</button><img alt="Tu foto" src="${u}"><div style="display:flex;gap:10px;margin-top:14px;align-items:center"><button class="btn dl">Descargar</button><span style="color:var(--mute);font-size:16px">Si no se descarga, pulsa la imagen con el botón derecho y guárdala.</span></div></div></div>`,
        );
      close(m);
      on(m, '.dl', () => {
        const a = document.createElement('a');
        a.href = u;
        a.download = 'foto.jpg';
        if (!X.bajar(u, 'foto.jpg')) a.click();
      });
      F.ach('foto');
    });
  };
  // ── radio
  let qi = Math.floor(Math.random() * RADIO.length),
    qt = 60;
  F.radio = () => {
    const s = S(),
      n = snd.STATIONS.length;
    s.st = ((s.st || 0) + 1) % n;
    s.heard = [...new Set([...(s.heard || [0]), s.st])];
    store();
    snd.station(s.st);
    snd.play.tune();
    toast(s.st === n - 1 ? 'Radio apagada.' : `Radio: ${snd.STATIONS[s.st]}`, null, false, 2600);
    qt = 14;
    if (s.heard.length >= n) F.ach('radio');
  };
  // ── subir, bajar y rincones
  const eta = k => {
    const L = W.life,
      n = 662,
      st = W.stops[k],
      left = (((st.i + 10 - L.ts) % n) + n) % n;
    return Math.max(5, Math.round(left / 10 + (L.wait > 0 ? L.wait : 0) + 4));
  };
  const TR = { tren: 0, tren1: 1, tren2: 2 };
  F.label = id =>
    id in TR
      ? W.life.stop === TR[id]
        ? 'Subir al tren'
        : 'Mirar el horario'
      : {
          noria: `Hablar con ${TAQUILLERO.n}`,
          gallinero: 'Mirar las gallinas',
          presa: 'Mirar la presa',
          molinos: 'Mirar los aerogeneradores',
          fuente: 'Mirar la fuente',
          pesca: 'Pescar',
          cisne: 'Coger una barca cisne',
          arcade: 'Jugar a «Electrón»',
          bazar: 'Entrar en el bazar',
          barro: 'Carrera contrarreloj: El Barrizal',
          bajada: 'Carrera contrarreloj: Descenso de la Radio',
          vuelta: 'Carrera contrarreloj: Vuelta al pueblo',
          faro: 'Mirar el faro',
          barca: 'Volver al muelle en barca',
          cabina: 'Llamar por teléfono',
          caja: 'Mirar dentro de la caja',
          muneco: 'Mirar el muñeco de nieve',
          gnomo: 'Saludar al enanito',
          granja: 'Saludar a las vacas',
          camping: 'Sentarse al fuego',
          manzano: 'Descansar bajo el manzano',
          helados: 'Comprar un helado',
          refugio: S().done['1.2'] ? 'Gritarle a Nerea' : 'Mirar el refugio',
          futbol: 'Poner el balón en el centro',
        }[id] || 'Mirar';
  // ── guiños
  const say = async (L, id) => {
      W.frozen = true;
      await X.mira(
        id,
        L.map(t => ['narr', t]),
      );
      W.frozen = false;
      X.refresh(true);
    },
    cyc = (k, L) => {
      const s = S();
      s.seen[k] = (s.seen[k] || 0) + 1;
      return L[(s.seen[k] - 2 + L.length * 9) % L.length];
    };
  const GAG = {
    cabina: async () => {
      snd.play.dial();
      F.ach('cabina');
      await say(
        cyc('cabina', [
          [
            '«Servicio técnico. Si su ordenador no enciende, pulse uno.»',
            '«Si ya ha pulsado uno, pruebe a apagar y volver a encender.»',
          ],
          ['«¿Sí? ¿Quién es?» Es Reme. Está a veinte metros. Os saludáis por la ventana.'],
          ['«Le habla el servicio de la hora. Son las… en punto.»', 'Miras el reloj de la estación. No dice lo mismo.'],
          ['Comunica. Luego comunica más deprisa. Luego suena un «miau» y cuelgan.'],
          ['«Ha llamado al contestador de Tino. Si es por las gallinas, ya lo sé.»'],
        ]),
        'cabina',
      );
    },
    caja: async () => {
      const v = W.gui.alive;
      snd.play[v ? 'meow' : 'page'](1);
      await say(
        v
          ? cyc('caja', [
              [
                'Dos ojos amarillos te miran desde dentro.',
                'No es el de la plaza. Es un gato gris que no estaba ahí hace un momento.',
              ],
              [
                'El gato está. Vivo y con cara de pocos amigos.',
                'Un tal Schrödinger dijo que, hasta abrir la caja, podía estar de las dos maneras.',
              ],
            ])
          : cyc('caja', [
              ['Vacía. Solo hay un cascabel y olor a atún.', 'Juraría que se movía.'],
              ['Nada. Cierras la caja. Algo dentro maúlla.'],
            ]),
        'caja',
      );
    },
    gnomo: async () => {
      const s = S();
      if (s.gl === W.gui.gi) return say(['Sigue aquí, mirándote. Aléjate y no lo pierdas de vista… o sí.'], 'gnomo');
      s.gl = W.gui.gi;
      s.gn = (s.gn || 0) + 1;
      store();
      await say(
        cyc('gnomo', [
          ['Un enanito de jardín con casco de obra. No parpadea.', 'Tú tampoco.'],
          ['¿Este no estaba en otro sitio?', 'Lleva un destornillador. Eso no lo recordabas.'],
          ['Te das la vuelta. Te vuelves a dar la vuelta. Sigue ahí. De momento.'],
          ['En la peana pone: «Soporte técnico. Pruebe a reiniciar».'],
        ]),
        'gnomo',
      );
      if (s.gn >= 3) F.ach('gnomo');
    },
    muneco: async () => {
      if (S().ach.nariz) return say(['Sigue con el ventilador puesto. En diciembre. Hay quien no se fía del tiempo.'], 'muneco');
      await say(
        [
          'Un muñeco de nieve con un ventilador de ordenador en la barriga.',
          'Al cuello lleva un cartel escrito a mano: «Refrigerado por aire. No me toquéis, que me derrito».',
        ],
        'muneco',
      );
      quiz(
        {
          t: '¿Por dónde sopla?',
          d: '<svg viewBox="0 0 520 150"><g fill="none" stroke="#141c27" stroke-width="5"><rect x="70" y="15" width="120" height="120" rx="10" fill="#dfe6ea"/><circle cx="130" cy="75" r="52" fill="#fffaf0"/><rect x="330" y="15" width="120" height="120" rx="10" fill="#dfe6ea"/><circle cx="390" cy="75" r="52" fill="#fffaf0"/></g><g fill="#6fc3e8" stroke="#141c27" stroke-width="2"><path id="a" d="M130 75C120 50 128 30 142 27C158 40 150 62 130 75Z"/><use href="#a" transform="rotate(72 130 75)"/><use href="#a" transform="rotate(144 130 75)"/><use href="#a" transform="rotate(216 130 75)"/><use href="#a" transform="rotate(288 130 75)"/><circle cx="130" cy="75" r="15" fill="#22303f"/></g><g stroke="#141c27" stroke-width="7"><path d="M390 23V127M338 75H442M353 38L427 112M427 38L353 112"/></g><circle cx="390" cy="75" r="19" fill="#22303f"/><g font-family="Barlow Condensed" font-weight="700" font-size="22" fill="#141c27" text-anchor="middle"><text x="250" y="70">por delante</text><text x="250" y="96">y por detrás</text></g></svg>',
          p: 'Un ventilador de caja tiene dos caras: una con las aspas a la vista y otra con unos brazos que sujetan el motor. El aire entra por una y sale por la otra. Al montar un PC hay que saber cuál es cuál.',
          q: '¿Por qué cara sale el aire?',
          o: ['Por la de las aspas a la vista', 'Por la de los brazos del motor', 'Depende de cómo gire ese día'],
          g: 1,
          e: 'El aire sale por la cara de los brazos. Algunos llevan además una flecha en el canto. Si dudas, una tira de papel delante y listo.',
        },
        () => {
          F.earn(256);
          F.ach('nariz');
        },
      );
    },
  };
  // ── helados
  const PRECIO = 16;
  GAG.helados = async () => {
    const s = S();
    if (s.helado) return toast(HELADERA.ya, null, false, 4000);
    snd.play.page();
    W.frozen = true;
    const m = el(
        `<div class="modal"><div class="sheet paper hel"><button class="x" aria-label="Cerrar">×</button><span class="dymo" style="background:#c2577a">${HELADERA.n}</span> <span class="pur">${bolt} <b>${bytes(s.sp)}</b></span><p class="say">${cyc('helera', HELADERA.hola)}</p><div class="sab">${HELADERA.sabores
          .map(
            ([n, c], i) =>
              `<button data-i="${i}"><svg viewBox="0 0 60 92" aria-hidden="true"><path d="M15 42h30L30 90z" fill="#d9a45a"/><path d="M19 52l19 14M24 66l12 9M41 52L22 66M36 66l-9 9" stroke="#b27d3a" stroke-width="2"/><circle cx="30" cy="28" r="19" fill="${c}"/><path d="M12 36q5 9 10 1q5 9 9 1q5 8 9 0q5 7 8-2" fill="${c}"/><ellipse cx="23" cy="20" rx="6" ry="4" fill="#fff" opacity=".45"/></svg><b>${n}</b></button>`,
          )
          .join('')}</div><p class="nota">Cada uno, ${PRECIO} bytes. Se lleva en la mano hasta que uses algo.</p></div></div>`,
      ),
      fin = () => {
        m.remove();
        W.frozen = false;
        X.refresh();
      };
    m.close = fin;
    on(m, '.x', fin);
    m.querySelectorAll('[data-i]').forEach(b =>
      on(b, null, () => {
        const c = HELADERA.sabores[+b.dataset.i][1],
          fia = s.sp < PRECIO;
        if (!fia) s.sp -= PRECIO;
        s.helado = c;
        store();
        coins();
        fin();
        W.ride(null);
        X.refresh();
        W.helado(c);
        snd.play.coin?.();
        toast(fia ? HELADERA.fia : cyc('helcomp', HELADERA.toma), null, false, 4500);
      }),
    );
  };
  // ── la noria: se compra el billete a Aquiles
  const VIAJE = 32;
  F.noria = () => {
    const s = S();
    if (W.dark) return toast(TAQUILLERO.oscuro, null, false, 4000);
    snd.play.page();
    W.frozen = true;
    const n = (s.viajes || 0) + 1,
      fia = s.sp < VIAJE,
      m = el(
        `<div class="modal"><div class="sheet paper hel"><button class="x" aria-label="Cerrar">×</button><span class="dymo" style="background:#b5382e">${TAQUILLERO.n}</span> <span class="pur">${bolt} <b>${bytes(s.sp)}</b></span><p class="say">${cyc('taq', TAQUILLERO.hola)}</p><svg viewBox="0 0 520 170" aria-hidden="true" style="width:min(460px,100%);display:block;margin:14px auto"><path d="M10 14h500v40a16 16 0 0 0 0 62v40H10v-40a16 16 0 0 0 0-62z" fill="#f2c14a" stroke="#8a4b00" stroke-width="3"/><path d="M372 22v126" stroke="#8a4b00" stroke-width="3" stroke-dasharray="7 7"/><g fill="none" stroke="#8a4b00" stroke-width="4"><circle cx="88" cy="85" r="44"/><path d="M88 41v88M44 85h88M57 54l62 62M119 54L57 116"/></g><g fill="#c7362c">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${88 + Math.cos((i * Math.PI) / 4) * 44}" cy="${85 + Math.sin((i * Math.PI) / 4) * 44}" r="8"/>`).join('')}</g><g font-family="Barlow Condensed" font-weight="700" fill="#4a2600"><text x="156" y="72" font-size="46">LA NORIA</text><text x="156" y="106" font-size="25">Vale por una vuelta</text><text x="156" y="134" font-size="21">Parque del Muelle</text><text x="441" y="78" font-size="42" text-anchor="middle">${VIAJE} B</text><text x="441" y="112" font-size="24" text-anchor="middle">n.º ${String(n).padStart(4, '0')}</text></g></svg><div style="display:flex;gap:10px;justify-content:center"><button class="btn b1">Comprar el billete</button><button class="btn pap b2">Otro día</button></div></div></div>`,
      ),
      fin = () => {
        m.remove();
        W.frozen = false;
        X.refresh();
      };
    m.close = fin;
    on(m, '.x', fin);
    on(m, '.b2', fin);
    on(m, '.b1', () => {
      if (!fia) s.sp -= VIAJE;
      s.viajes = n;
      store();
      coins();
      fin();
      snd.play.coin?.();
      toast(fia ? TAQUILLERO.fia : cyc('taqt', TAQUILLERO.toma), null, false, 6000);
      X.fade(() => W.life.board('noria'));
    });
  };
  /** Se acaba el helado: al usar cualquier cosa hacen falta las dos manos. */
  F.logros = () => Object.keys(ACH).length;
  F.come = () => {
    const s = S();
    if (!s.helado) return;
    s.helado = '';
    store();
    W.helado(null);
    toast('Te acabas el helado de dos bocados. Se te hiela hasta la frente.', null, false, 2600);
    F.ach('helado');
  };
  GAG.refugio = async () => {
    F.ach('cumbre');
    const s = S(),
      oscuro = s.done['1.5'] && !s.done['2.4'];
    if (!s.done['1.2'] || oscuro) return say([cyc(oscuro ? 'balo' : 'bala', oscuro ? BALCON.oscuro : BALCON.antes)], 'refugio');
    const p = W.nerea.getWorldPosition(W.nerea.position.clone());
    X.bocadillo(() => p, 'Nerea', cyc('balcon', BALCON.luego), 2.3, 30);
  };
  /** Ficha con dibujo, explicación y una pregunta. */
  const quiz = (R, win, head = '<span class="dymo b">Guiño</span>', foot = '') => {
    snd.play.page();
    W.frozen = true;
    const m = el(
      `<div class="modal"><div class="sheet paper ruta"><button class="x" aria-label="Cerrar">×</button>${head}<h2>${R.t}</h2><div class="dib">${R.d}</div><p>${R.p}</p><h3 class="h3">${R.q}</h3><div class="opts">${R.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><div class="fb"></div>${foot}</div></div>`,
    );
    const g = () => {
      m.remove();
      W.frozen = false;
      X.refresh();
    };
    m.close = g;
    on(m, '.x', g);
    const t0 = performance.now();
    m.addEventListener('pointerdown', e => {
      if (e.target === m && performance.now() - t0 > 400) g();
    });
    let ok = false;
    m.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
        if (ok) return;
        if (+b.dataset.i === R.g) {
          ok = true;
          b.classList.add('ok');
          snd.play.ok();
          const f = m.querySelector('.fb');
          f.className = 'fb ok';
          f.textContent = R.e;
          win();
        } else {
          b.classList.add('ko');
          b.disabled = true;
          snd.play.no();
        }
      }),
    );
    return m;
  };
  const LK = {
    presa: ['La presa. Al otro lado, el embalse.'],
    molinos: ['Giran despacio. Desde aquí se ve todo el valle.'],
    fuente: ['El agua sube, brilla y vuelve a bajar.'],
    faro: [
      'La lámpara del faro gasta menos que un secador. Lo que la hace llegar lejos es la lente, que junta toda la luz en un haz.',
      'Da una vuelta cada once segundos. Así los barcos saben qué faro es sin preguntar.',
    ],
    granja: [
      'Muuu. La valla no lleva alarma: aquí las vacas son de confianza.',
      'Desde arriba, el trigo del oeste dibuja algo raro. ¿Una serpiente?',
    ],
    gallinero: [
      'Ocho gallinas y un robot. Mandan las gallinas.',
      'Una pone huevos. Las otras siete ponen condiciones.',
      'Siete, el robot, les da las buenas noches a cada una. Por su nombre. Se llaman todas Puerto.',
    ],
    camping: [
      'El fuego calienta sin ventilador. Un procesador a tope también, y ese sí lo necesita.',
      'Se oyen grillos, el río y, muy a lo lejos, un ventilador.',
    ],
  };
  F.use = async id => {
    const s = S();
    s.seen ||= {};
    if (!s.seen[id]) {
      s.seen[id] = 1;
      store();
    }
    if (id in TR) {
      if (W.life.stop === TR[id]) {
        W.life.board('tren');
        F.ach('tren');
        toast('Próxima parada… ya lo verás. Arrastra para mirar el paisaje.', null, false, 4000);
      } else await say([`El próximo tren llega en unos ${eta(TR[id])} segundos. Es puntual: va con reloj de cuarzo.`], id);
      return;
    }
    if (id === 'noria') return F.noria();
    if (id === 'cisne') {
      if (W.dark) {
        toast('Está cerrado.', null, false, 3500);
        return;
      }
      W.life.board(id);
      toast('Pedalea con W y gira con A y D. La isla del faro está al este.', null, false, 5000);
      return;
    }
    if (id === 'barca') {
      W.life.board('barca');
      return;
    }
    if (id === 'pesca') return F.fish();
    if (id === 'arcade') {
      if (W.dark) {
        toast('La máquina está apagada: no hay corriente.', null, false, 3500);
        return;
      }
      return F.arcade();
    }
    if (id === 'bazar') return F.shop();
    if (id in RACES) return F.race(id);
    if (GAG[id]) return GAG[id]();
    if (id === 'futbol') {
      Object.assign(W.bp, { x: -24, z: 67.8, y: 3, vx: 0, vz: 0, vy: 0 });
      snd.play.kick(1);
      return;
    }
    if (id === 'faro') F.ach('isla');
    if (id === 'granja') snd.play.moo(1);
    if (id === 'gallinero') snd.play.gallina();
    if (id === 'manzano') {
      W.frozen = true;
      await X.plano('manzano');
      await X.talk([['narr', 'Te sientas bajo el árbol. Se está bien aquí. Pasa un minuto. Pasan dos.']]);
      await new Promise(r =>
        W.life.apple(() => {
          snd.play.bonk();
          r();
        }),
      );
      await X.talk([
        ['narr', '¡Toc! Justo en la cabeza.'],
        ['narr', 'Se te ocurre algo sobre por qué las cosas caen… pero de eso ya se encargó Newton. Lo tuyo son los tornillos.'],
      ]);
      await X.plano(null);
      W.frozen = false;
      F.ach('manzana');
      return;
    }
    const L = LK[id];
    if (L) {
      W.frozen = true;
      const i = s.seen[id] % L.length;
      s.seen[id]++;
      await X.mira(id, [['narr', L[(i + L.length - 1) % L.length]]]);
      W.frozen = false;
      X.refresh(true);
    }
  };
  F.busy = () => busy;
  F.goal = () => {
    const s = S();
    s.gol = (s.gol || 0) + 1;
    snd.play.crowd();
    F.ach('gol');
    if (s.gol <= 20) F.earn(64);
    if (s.gol >= 10) F.ach('goles');
    store();
    toast(`¡Gooool! Llevas ${s.gol}.`, null, false, 2200);
  };
  let tr = null;
  F.mode = k => {
    $('#hub')?.classList.toggle('riding', !!k);
    if (k === 'tren') tr = 0;
    if (!k) tr = null;
    X.refresh(true);
  };
  F.depart = () => {
    if (W.mode?.k === 'tren') tr++;
  };
  F.arrive = i => {
    if (W.mode?.k === 'tren') {
      toast(`Parada: ${W.stops[i].name}`, null, false, 3500);
      snd.play.bell(1);
      if (tr >= 3) F.ach('vuelta');
    }
  };
  F.land = (t, hit, ride) => {
    snd.play.land(Math.min(1, hit / 9));
    if (ride) W.life.dust(W.me.x, W.me.y, W.me.z, 6);
    if (t >= 1 && ride) F.ach('salto');
    if (ride && t > 0.65) {
      const n = el(`<div class="air">${fmt(t, 2)} s en el aire</div>`, document.body);
      setTimeout(() => n.remove(), 1500);
    }
  };
  F.tick = dt => {
    F.raceT?.();
    if (W.walk && W.me.ride && Math.abs(W.me.v) * 2.6 >= 42) F.ach('cuesta');
    const st = S().st || 0;
    if (W.walk && st > 0 && st < snd.STATIONS.length - 1 && !busy && (qt -= dt) < 0) {
      qt = 95;
      if ($('#hub') && !$('.modal') && !$('#dlg') && !$('#toast')) toast(RADIO[qi++ % RADIO.length], 'hertha', false, 6500);
    }
  };
  return F;
}
/** Retrato de cromo: silueta de época dibujada con cuatro formas. */
const LK2 = [
  ['#f0cbb0', '#6b5a4a', 0, '#2b2f3f', ''],
  ['#f0c3a0', '#3a2418', 3, '#7a3f6b', ''],
  ['#e6b796', '#4a4340', 3, '#5a6f4a', 'gafas'],
  ['#f0cbb0', '#8a8a86', 3, '#22314f', 'gafas'],
  ['#e8b48c', '#2a1c18', 4, '#5a4a38', ''],
  ['#f0cbb0', '#1a1a1d', 3, '#8d2f4a', ''],
  ['#e8b48c', '#5a4a3a', 4, '#3a4458', ''],
  ['#e8b996', '#8a8a86', 4, '#33415a', 'gafas'],
  ['#e8b996', '#b9b4ac', 4, '#2f6fbf', 'gafas'],
  ['#e8b48c', '#6b4a2e', 3, '#c9702e', 'gafas'],
  ['#d9a47c', '#4a4340', 4, '#23304a', 'gafas'],
  ['#f0cbb0', '#c79a4a', 3, '#3aa6a0', ''],
  ['#f0cbb0', '#8a8a86', 3, '#7a4fb5', 'gafas'],
  ['#f0cbb0', '#b98a4a', 3, '#2e8a57', ''],
  ['#e8b48c', '#c9b48a', 4, '#33415a', ''],
  ['#e8b48c', '#8a6a3a', 4, '#4a8f8a', 'gafas'],
];
const portrait = i => {
  const [sk, h, b, c, x] = LK2[i];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="hsl(${(i * 47) % 360} 32% 72%)"/><circle cx="60" cy="58" r="47" fill="hsl(${(i * 47) % 360} 40% 82%)"/>${b === 3 ? `<path d="M30 60c-4-44 64-44 60 0 2 18-6 26-12 24H42c-8 2-14-8-12-24z" fill="${h}"/><circle cx="60" cy="17" r="12" fill="${h}"/>` : ''}<path d="M14 122c2-28 22-36 46-36s44 8 46 36z" fill="${c}"/>${x === 'toga' ? '<path d="M30 122 74 88l16 6-34 28z" fill="#f4ead6"/>' : `<path d="M50 86h20l-10 20z" fill="#f7f1e3"/>${b < 3 ? `<path d="M53 92l7 5 7-5v10l-7-4-7 4z" fill="#1b222c"/>` : '<circle cx="60" cy="96" r="4" fill="#d9a441"/>'}`}<rect x="52" y="72" width="16" height="18" fill="${sk}"/><ellipse cx="60" cy="56" rx="23" ry="26" fill="${sk}"/><path d="M36 54c-2-34 50-36 48 0-3-12-10-17-24-17s-21 5-24 17z" fill="${h}"/>${b === 0 ? `<path d="M36 50c-6 12-3 24 3 28l1-26zM84 50c6 12 3 24-3 28l-1-26z" fill="${h}"/>` : ''}${b === 1 ? `<path d="M37 60c0 36 46 36 46 0-3 12-12 11-23 11s-20 1-23-11z" fill="${h}"/>` : ''}${b === 2 ? `<path d="M49 68c4-5 18-5 22 0-5 4-17 4-22 0z" fill="${h}"/>` : ''}<circle cx="51" cy="57" r="2.6" fill="#1b1410"/><circle cx="69" cy="57" r="2.6" fill="#1b1410"/>${x === 'gafas' ? '<g fill="none" stroke="#3a2a1a" stroke-width="2"><circle cx="51" cy="57" r="8"/><circle cx="69" cy="57" r="8"/><path d="M59 57h2"/></g>' : ''}${b !== 2 ? '<path d="M53 72q7 5 14 0" fill="none" stroke="#8a4a3a" stroke-width="2.4" stroke-linecap="round"/>' : ''}</svg>`;
};
/** Peces y cacharros del lago. Sin pescar, solo la silueta. */
const mix = (c, k) => {
  const n = parseInt(c.slice(1), 16),
    f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
let FN = 0;
const fishSvg = (f, no) => {
  const u = 'f' + FN++,
    c = f.c,
    dk = mix(c, -0.35),
    lt = mix(c, 0.62),
    W = (b, vb = '0 0 160 100') =>
      `<svg viewBox="${vb}" class="fi" aria-hidden="true">${no ? `<filter id="${u}"><feFlood flood-color="#b9a981"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${u})">${b}</g>` : b}</svg>`,
    eye = (x, y, r = 5) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8e0"/><circle cx="${x - r * 0.12}" cy="${y}" r="${r * 0.58}" fill="#14161b"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.2}" fill="#fff"/>`;
  // cuerpo de pez: h, altura; a, cuánto se afila la cabeza
  const pez = (h, o = {}) => {
    const y0 = 50,
      b = `M12 ${y0 + (o.m || 0)}C${26 - (o.a || 0)} ${y0 - h * 0.95} ${66} ${y0 - h * 1.12} ${100} ${y0 - h * 0.5}C112 ${y0 - h * 0.28} 118 ${y0 - 6} 124 ${y0 - 5}L124 ${y0 + 5}C116 ${y0 + 7} 108 ${y0 + h * 0.34} 98 ${y0 + h * 0.55}C66 ${y0 + h * 1.08} ${28 - (o.a || 0)} ${y0 + h * 0.86} 12 ${y0 + (o.m || 0)}z`;
    return W(`<defs><linearGradient id="g${u}" x2="0" y2="1"><stop offset="0" stop-color="${dk}"/><stop offset=".42" stop-color="${c}"/><stop offset=".8" stop-color="${lt}"/></linearGradient><clipPath id="c${u}"><path d="${b}"/></clipPath></defs>
    <path d="M120 50L150 ${50 - h * 0.86}Q141 50 150 ${50 + h * 0.86}z" fill="${o.ft || dk}"/><path d="M128 50L146 ${50 - h * 0.55}M128 50L147 50M128 50L146 ${50 + h * 0.55}" stroke="${mix(c, -0.5)}" stroke-width="1.5" opacity=".5"/><path d="${o.d || `M50 ${50 - h * 0.86}Q66 ${50 - h * 1.62} 92 ${50 - h * 0.62}z`}" fill="${o.f || dk}"/><path d="M58 ${50 + h * 0.8}L74 ${50 + h * 1.34}L80 ${50 + h * 0.74}zM90 ${50 + h * 0.6}L104 ${50 + h * 1.02}L106 ${50 + h * 0.38}z" fill="${o.f || dk}"/>
    <path d="${b}" fill="url(#g${u})"/><g clip-path="url(#c${u})">${[0, 1, 2, 3, 4].map(r => Array.from({ length: 11 }, (_, i) => `<path d="M${44 + i * 7.4 + (r % 2) * 3.7} ${50 - h * 0.62 + r * h * 0.3}q-5 ${h * 0.15} 0 ${h * 0.3}" fill="none" stroke="${dk}" stroke-width="1" opacity=".38"/>`).join('')).join('')}${o.p || ''}<path d="M20 ${50 + h * 0.5}Q66 ${50 + h * 0.86} 110 ${50 + h * 0.3}L110 90H20z" fill="#fff" opacity=".28"/></g><path d="M42 ${50 - h * 0.62}Q51 50 42 ${50 + h * 0.6}" fill="none" stroke="${mix(c, -0.5)}" stroke-width="2.4" opacity=".7"/><path d="M52 ${50 + h * 0.08}Q70 ${50 + h * 0.02} 76 ${50 + h * 0.42}Q62 ${50 + h * 0.5} 52 ${50 + h * 0.08}z" fill="${o.f || dk}" opacity=".85"/><path d="M13 ${51 + (o.m || 0)}q7 3 12 1" fill="none" stroke="${mix(c, -0.55)}" stroke-width="2.4" stroke-linecap="round"/>${eye(29, 50 - h * 0.24)}`);
  };
  const dots = (n, col, r = 2) =>
    Array.from(
      { length: n },
      (_, i) => `<circle cx="${40 + ((i * 37) % 78)}" cy="${32 + ((i * 23) % 24)}" r="${r}" fill="${col}"/>`,
    ).join('');
  return {
    trucha: () =>
      pez(20, {
        p:
          dots(20, '#3c4630') +
          dots(7, '#c7564a', 2.6) +
          '<path d="M36 50H122" stroke="#d98a7a" stroke-width="5" opacity=".55"/>',
      }),
    carpa: () => pez(30, { m: 6, d: 'M44 24Q60 6 104 32L96 38z', p: '' }),
    perca: () =>
      pez(25, {
        f: '#d9603a',
        ft: '#d9603a',
        d: 'M44 28L48 8 54 17 60 5 66 16 73 8 78 20 92 30z',
        p: [48, 62, 76, 90, 104]
          .map(x => `<path d="M${x} 14q5 22-1 46" stroke="#38502c" stroke-width="6" fill="none" opacity=".75"/>`)
          .join(''),
      }),
    lucio: () => pez(15, { a: 14, d: 'M92 38Q100 20 114 41z', p: dots(24, '#cbd6a0', 2.4) }),
    cangrejo: () =>
      W(
        `<g stroke="${dk}" stroke-width="4" fill="none" stroke-linecap="round">${[0, 1, 2, 3].map(i => `<path d="M${64 + i * 8} 44L${54 + i * 8} 20M${64 + i * 8} 58L${54 + i * 8} 82"/>`).join('')}<path d="M52 44L34 24M52 58L34 78"/><path d="M46 46Q24 44 8 34M46 56Q24 58 8 68" stroke-width="1.6"/></g><path d="M36 26Q16 30 12 14Q22 18 26 14Q22 8 30 4Q46 12 36 26zM36 76Q16 72 12 88Q22 84 26 88Q22 94 30 98Q46 90 36 76z" fill="${c}" stroke="${dk}" stroke-width="2"/><ellipse cx="66" cy="51" rx="25" ry="15" fill="${c}"/><path d="M62 37q8 14 0 28" stroke="${dk}" stroke-width="2.4" fill="none"/>${[0, 1, 2, 3].map(i => `<rect x="${88 + i * 11}" y="${40 + i * 1.6}" width="13" height="${22 - i * 3.2}" rx="5" fill="${i % 2 ? c : dk}"/>`).join('')}<path d="M130 51L152 32Q156 51 152 70z" fill="${c}" stroke="${dk}" stroke-width="2"/><path d="M50 40Q66 34 80 41" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>${eye(47, 44, 4)}${eye(47, 58, 4)}`,
      ),
    bota: () =>
      W(
        `<path d="M52 8H92V50Q96 58 122 64Q138 69 136 82H52z" fill="${c}"/><path d="M52 8H64V82H52z" fill="${dk}"/><rect x="48" y="80" width="92" height="9" rx="3" fill="#2a1f16"/><rect x="50" y="6" width="44" height="9" rx="4" fill="${mix(c, 0.2)}"/>${[24, 34, 44, 54].map((y, i) => `<path d="M80 ${y}L${96 + i * 3} ${y + 3}" stroke="#e8dcc0" stroke-width="2.6"/><circle cx="82" cy="${y}" r="2.2" fill="#d9a441"/>`).join('')}<path d="M112 68q9 5 7 13" stroke="#2a1f16" stroke-width="2" fill="none"/><path d="M60 8q-8-7-3-7M88 60q14 6 6 22" stroke="#5f9a4f" stroke-width="4" fill="none" stroke-linecap="round"/><text x="69" y="76" font-size="13" font-weight="700" font-family="Barlow Condensed" fill="#e8dcc0">42</text>`,
      ),
    bombilla: () =>
      W(
        `<defs><radialGradient id="g${u}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#a9b6c0"/></radialGradient></defs><path d="M64 66Q62 58 54 48A30 30 0 1 1 106 48Q98 58 96 66z" fill="url(#g${u})" opacity=".92"/><path d="M72 66V44L66 34M88 66V44L94 34" stroke="#6b5f4c" stroke-width="2" fill="none"/><path d="M66 34l5 5 3-6M94 34l-5 4" stroke="#3a3228" stroke-width="2" fill="none"/><path d="M60 24q10-13 26-10q-9 9-26 10z" fill="#3a3a3a" opacity=".32"/>${[0, 1, 2].map(i => `<rect x="64" y="${66 + i * 7}" width="32" height="5.5" rx="2.5" fill="${i % 2 ? '#8f98a3' : '#b9c0c8'}"/>`).join('')}<path d="M70 87h20l-6 8h-8z" fill="#22262e"/>`,
      ),
    llave: () =>
      W(
        `<g transform="rotate(-24 80 50)"><rect x="44" y="41" width="92" height="18" rx="7" fill="${c}"/><rect x="60" y="46" width="66" height="8" rx="3" fill="${dk}"/><circle cx="130" cy="50" r="4" fill="#3a4048"/><path d="M50 32Q22 16 8 28L22 40L20 54L6 66Q26 82 52 66Q60 50 50 32z" fill="${mix(c, 0.2)}"/><rect x="40" y="38" width="14" height="24" rx="3" fill="${dk}"/><path d="M43 41v18M47 41v18M51 41v18" stroke="#3a4048" stroke-width="1.4"/><text x="93" y="53.4" font-size="8.5" font-weight="700" text-anchor="middle" font-family="Barlow Condensed" fill="#fff">FERRETERÍA AMPARO</text></g>`,
      ),
    anguila: () =>
      W(
        `<defs><linearGradient id="g${u}" x2="0" y2="1"><stop offset="0" stop-color="#4a4436"/><stop offset=".6" stop-color="#7a6a3e"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><path d="M18 40C34 8 58 20 66 44S92 84 108 62S132 34 150 52" fill="none" stroke="#c9a53a" stroke-width="27" stroke-linecap="round" opacity=".45"/><path d="M18 40C34 8 58 20 66 44S92 84 108 62S132 34 150 52" fill="none" stroke="url(#g${u})" stroke-width="20" stroke-linecap="round"/><path d="M30 34C40 22 54 26 60 44S88 72 104 56" fill="none" stroke="#fff" stroke-width="2.4" opacity=".3"/><ellipse cx="20" cy="41" rx="15" ry="12.5" fill="#5a523c"/><path d="M8 46q8 5 16 1" stroke="#2a261c" stroke-width="2.4" fill="none"/>${eye(16, 36, 4.4)}<path d="M84 8L74 26h8l-5 14 17-20h-9l5-12zM136 72l-8 13h6l-3 11 13-15h-7l4-9zM40 62l-8 13h6l-3 11 13-15h-7l4-9z" fill="#ffd257" stroke="#e08a1c" stroke-width="1.6"/>`,
      ),
  }[f.id]();
};
