// El Bazar de Simón: te lo pruebas en la puerta, lo ves puesto y, si quieres, lo pagas. Solo se vende lo que sirve para algo que ya tienes.
import { bytes, clamp } from './util.js';

/** k: qué se cambia · si: cuándo tiene sentido venderlo · v: [valor, nombre, precio, lo que dice Simón] */
export const SHOP = [
  {
    k: 'jacket',
    n: 'Abrigos',
    v: [
      ['#e8912d', 'Naranja aprendiz', 0, 'El tuyo. Se ve desde el refugio. Con niebla.'],
      ['#2f8f89', 'Verde lago', 768, 'Del color del lago. Si te caes, ni se nota. Ese es el problema.'],
      ['#c7362c', 'Rojo tractor', 1024, 'Se lo probó una vaca. No le gustó la talla.'],
      ['#3f5f9a', 'Azul de faena', 1024, 'Disimula la grasa. No la quita. La disimula.'],
      ['#7a5a9a', 'Morado radio', 1024, 'Hedy tiene uno igual. No le digas que te lo he vendido yo.'],
      ['#efe8d8', 'Crudo', 1280, 'Limpio, preciosísimo. A partir de ahí, cosa tuya.'],
      ['#2b2e36', 'Carbón', 1280, 'Combina con todo lo que se ha quemado en un taller.'],
      ['#d98aa0', 'Rosa palo', 1280, 'Pidieron rojo. Alguien lo lavó con agua caliente. Ahora es moda.'],
    ],
  },
  {
    k: 'scarf',
    n: 'Bufandas',
    v: [
      ['#b5453c', 'Teja', 0, 'La que traías. Le quedan muchos inviernos. Bueno, dos.'],
      ['#e6b53c', 'Mostaza', 384, 'Como la de Reme. Yo no he dicho nada.'],
      ['#2f8f89', 'Verde agua', 384, 'Lana de las ovejas de ahí arriba. Saludan al verla pasar.'],
      ['#efe8d8', 'Lana cruda', 512, 'Sin teñir. Es la manera elegante de decir que no me dio tiempo.'],
      ['#33415a', 'Azul noche', 512, 'De noche no se ve. De día, tampoco mucho.'],
    ],
  },
  {
    k: 'pack',
    n: 'Mochilas',
    v: [
      ['#3c6a86', 'Azul lona', 0, 'La de siempre. Dentro cabe un taller, y a veces va dentro.'],
      ['#7a4a2a', 'Cuero viejo', 1024, 'Perteneció a un cartero. Aún huele a prisa.'],
      ['#4f6b45', 'Verde monte', 768, 'Te sientas en la hierba, la dejas al lado y ya no la encuentras.'],
      ['#a8433a', 'Granate', 768, 'Muy sufrida. Yo también, y nadie me compra.'],
    ],
  },
  {
    k: 'hat',
    n: 'Gorros',
    v: [
      ['', 'Lana verde', 0, 'El tuyo. Pompón de serie.'],
      ['nada', 'Sin gorro', 0, 'Esto no te lo cobro. Me ha dolido, pero no te lo cobro.'],
      ['lana:#c7362c', 'Lana roja', 512, 'Tejido por mi prima. Lo empezó como calcetín.'],
      ['lana:#e6b53c', 'Lana mostaza', 512, 'Abriga. Y si se funde la luz, orienta.'],
      ['gorra', 'Gorra de reparto', 768, 'Visera curva. La plana la curvé yo sentándome encima.'],
      ['boina', 'Boina', 768, 'Te suma cuarenta años y tres opiniones sobre el tiempo.'],
      ['orejeras', 'Orejeras', 896, 'Calientan las orejas y filtran a quien habla mucho. Conmigo no funcionan.'],
      ['obra', 'Casco de obra', 1024, 'Tino tiene otro. El suyo está más usado, por lo que sea.'],
      ['vaquero', 'Sombrero de vaquero', 1536, 'Aquí hay vacas. Es lo más parecido a tener un motivo.'],
      ['navidad', 'Gorro de Navidad', 1024, 'Vale once meses menos que en noviembre.'],
      ['chistera', 'Chistera del cine', 2304, 'La usó un mago. Miré dentro: no queda nada.'],
      ['bombilla', 'Diadema de la idea', 2816, 'Se enciende sola. Las ideas las pones tú.'],
      ['corona', 'Corona del bit', 5632, 'Es la única. Las otras tres también.'],
    ],
  },
  {
    k: 'board',
    n: 'Monopatín',
    si: g => g.mono,
    con: 'mono',
    v: [
      ['#c7362c', 'Rojo gastado', 0, 'Tal como te lo dio Tino. La rueda chirría de fábrica.'],
      ['#2f8f89', 'Tabla turquesa', 768, 'La tabla. Las ruedas siguen siendo las que son.'],
      ['#efb62c', 'Tabla amarilla', 768, 'Te ven venir. Desde lejos. Y se apartan.'],
      ['#2b2e36', 'Tabla negra', 1024, 'No corre más, pero lo parece, que es más barato.'],
    ],
  },
  {
    k: 'bike',
    n: 'Bici',
    si: g => g.bici,
    con: 'bici',
    v: [
      ['', 'De serie', 0, 'El color con el que repartía Margarita. Los panes lo reconocen.'],
      ['#e6b53c', 'Amarillo cable', 1024, 'Pintura de primera. De la primera que encontré.'],
      ['#7a5a9a', 'Violeta', 1024, 'Dos manos. La segunda, para tapar la primera.'],
      ['#2b2e36', 'Negro mate', 1280, 'Ni brilla ni perdona un dedo.'],
      ['#d98aa0', 'Rosa chicle', 1280, 'No, no sabe a chicle. Ya lo han comprobado.'],
    ],
  },
  {
    k: 'moto',
    n: 'Minimoto',
    si: g => g.moto,
    con: 'moto',
    v: [
      ['', 'Rojo Tino', 0, 'El rojo original. Tino dice que es naranja. Dejémoslo.'],
      ['#2f8f89', 'Verde lago', 1280, 'Dos capas y una mosca. La mosca no la cobro.'],
      ['#e6b53c', 'Amarillo cable', 1280, 'Con este color, multa segura. Menos mal que no hay policía.'],
      ['#2b2e36', 'Negro mate', 1536, 'Seria. Todo lo seria que puede ser una moto de ese tamaño.'],
    ],
  },
  {
    k: 'helmet',
    n: 'Cascos',
    si: g => g.mono || g.bici || g.moto,
    con: 'casco',
    v: [
      ['#c7362c', 'Rojo', 0, 'El tuyo. Quien rueda, con casco. Eso ni lo negocio.'],
      ['#efb62c', 'Amarillo', 512, 'Homologado de verdad. Es lo único de la tienda que lo está.'],
      ['#33588f', 'Azul', 512, 'Igual de duro que el rojo, pero más tranquilo.'],
      ['#f2efe6', 'Blanco', 512, 'Fresco en verano. Estamos en diciembre, ya lo sé.'],
      ['#4f8f5b', 'Verde', 512, 'Protege lo mismo. La cabeza no distingue colores.'],
    ],
  },
  {
    k: 'horn',
    n: 'Timbres',
    si: g => g.bici || g.moto,
    suena: true,
    v: [
      ['', 'Timbre normal', 0, 'Hace «rin». No le pidas más.'],
      ['pato', 'Bocina de pato', 512, 'Los patos se giran. Alguno contesta.'],
      ['robot', 'Robot', 1280, 'Tino lo sacó de su invento número cuatro. El cuatro ya no habla.'],
      ['tren', 'Silbato de tren', 1536, 'No lo toques cerca de la estación. Por favor te lo pido.'],
    ],
  },
  {
    k: 'pesca',
    n: 'Pesca',
    si: g => g.cana,
    mejora: true,
    v: [
      [
        'cebo',
        'Cebo de maíz',
        1024,
        'Se acercan desde más lejos. Llevo toda la semana oliendo así, y de momento solo funciona con peces.',
        '🌽',
        'Los peces acuden desde más lejos. Para siempre.',
      ],
      [
        'hilo',
        'Hilo trenzado',
        1536,
        'Aguanta más que mi paciencia, que ya es.',
        '🧵',
        'El hilo aguanta más tensión antes de partirse.',
      ],
      [
        'carrete',
        'Carrete engrasado',
        2048,
        'Le he puesto grasa de la buena. No, pasta térmica no.',
        '🎣',
        'Recoges bastante más deprisa.',
      ],
    ],
  },
];
const mezcla = (c, k) =>
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(clamp(parseInt(c.slice(i, i + 2), 16) / 255 + k) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  svg = d => `<svg viewBox="0 0 80 80" aria-hidden="true">${d}</svg>`,
  DE_SERIE = { bike: '#2f9fa8', moto: '#c7362c' };
/** Dibujo de cada cosa en su color. */
const icono = (k, v) => {
  const c = v || DE_SERIE[k] || '#999999',
    o = c[0] === '#' ? mezcla(c, -0.13) : '#555',
    l = c[0] === '#' ? mezcla(c, 0.12) : '#aaa';
  return {
    jacket: () =>
      svg(
        `<path d="M29 12Q40 19 51 12L63 19Q68 23 70 33L74 55L64 58L59 40V69Q40 74 21 69V40L16 58L6 55L10 33Q12 23 17 19z" fill="${c}"/><path d="M29 12Q40 19 51 12L49 21Q40 27 31 21z" fill="${o}"/><path d="M40 23V71" stroke="${o}" stroke-width="3"/><path d="M25 52h10v9H25zM45 52h10v9H45z" fill="${o}"/><path d="M6 55L16 58L15 63L5 60zM74 55L64 58L65 63L75 60z" fill="${o}"/><path d="M21 40V31M59 40V31" stroke="${o}" stroke-width="2"/>`,
      ),
    scarf: () =>
      svg(
        `<path d="M46 36L58 68L45 72L36 42z" fill="${o}"/><path d="M14 27Q40 48 66 27Q70 38 61 44Q40 56 19 44Q10 38 14 27z" fill="${c}"/><path d="M17 24Q40 10 63 24Q66 30 60 33Q40 22 20 33Q14 30 17 24z" fill="${l}"/><path d="M46 68l1.5 7M51 67l2 7M56 65l2 7" stroke="${o}" stroke-width="2.4"/><path d="M24 38q5 5 9 6M44 45q8-1 13-6" stroke="${o}" stroke-width="2" fill="none"/>`,
      ),
    pack: () =>
      svg(
        `<path d="M33 14Q40 4 47 14" fill="none" stroke="#6b4426" stroke-width="4"/><rect x="12" y="38" width="11" height="24" rx="5" fill="${o}"/><rect x="57" y="38" width="11" height="24" rx="5" fill="${o}"/><rect x="19" y="16" width="42" height="52" rx="10" fill="${c}"/><path d="M18 26Q18 13 30 13H50Q62 13 62 26V34H18z" fill="${o}"/><rect x="26" y="44" width="28" height="18" rx="4" fill="${o}"/><path d="M30 24V46M50 24V46" stroke="#7a4a2a" stroke-width="4"/><path d="M27 37h6v5h-6zM47 37h6v5h-6z" fill="#d9a62c"/>`,
      ),
    board: () =>
      svg(
        `<g transform="rotate(-24 40 40)"><rect x="6" y="28" width="68" height="20" rx="10" fill="${c}"/><rect x="14" y="31" width="52" height="14" rx="7" fill="#2b2e36"/><path d="M34 38l6-6 6 6-6 6z" fill="${l}"/><rect x="16" y="23" width="9" height="6" rx="2.5" fill="#efe8d8"/><rect x="55" y="23" width="9" height="6" rx="2.5" fill="#efe8d8"/><rect x="16" y="47" width="9" height="6" rx="2.5" fill="#efe8d8"/><rect x="55" y="47" width="9" height="6" rx="2.5" fill="#efe8d8"/></g>`,
      ),
    bike: () =>
      svg(
        `<g fill="none" stroke="#2b2e36" stroke-width="3.4"><circle cx="18" cy="52" r="14"/><circle cx="62" cy="52" r="14"/></g><path d="M18 52L30 30H54L38 52H18M30 30L38 52M54 30L62 52M54 30L52 20H60" fill="none" stroke="${c}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M23 27H36" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/>`,
      ),
    moto: () =>
      svg(
        `<g fill="#d5d9de" stroke="#2b2e36" stroke-width="7"><circle cx="17" cy="55" r="11"/><circle cx="63" cy="55" r="11"/></g><path d="M22 40H50L56 30L63 55" fill="none" stroke="#6b737c" stroke-width="4"/><path d="M34 27Q46 24 52 33L48 41H32z" fill="${c}"/><path d="M8 40Q18 34 30 44" fill="none" stroke="${c}" stroke-width="5"/><path d="M52 44Q62 34 73 44" fill="none" stroke="${c}" stroke-width="5"/><rect x="12" y="31" width="24" height="8" rx="4" fill="#3a2a22"/><rect x="32" y="43" width="14" height="13" rx="3" fill="#aab0b6"/><circle cx="59" cy="29" r="5" fill="#ffd27a"/><path d="M50 22h10" stroke="#2b2e36" stroke-width="4" stroke-linecap="round"/>`,
      ),
    helmet: () =>
      svg(
        `<path d="M10 47Q10 16 41 16Q70 16 71 45L74 49Q74 53 68 53H14Q10 53 10 47z" fill="${c}"/><g fill="${mezcla('#2b2e36', 0)}"><path d="M22 27Q28 21 34 20L30 40H18Q18 32 22 27zM40 19Q48 19 53 22L52 40H36zM58 25Q65 31 66 40H57z"/></g><path d="M10 49H73" stroke="${o}" stroke-width="4"/><path d="M22 53Q26 68 38 70Q44 68 46 53" fill="none" stroke="#2b2e36" stroke-width="3"/>`,
      ),
  }[k]?.();
};
const SONIDO = { '': '🔔', pato: '🦆', robot: '🤖', tren: '🚂' };

/** X: { W, S, snd, el, on, close, toast, bolt, guarda, logro, monedas, cana, foto, cara, ocupa, libre } */
export function bazar(X) {
  const { W, S, snd, el, on, bolt } = X;
  return (cat = 0) => {
    if (!X.ocupa()) return;
    const s = S(),
      g = {
        mono: !!(s.mono || s.all),
        bici: !!(s.bici || s.all),
        moto: !!(s.rides > 1 || s.all),
        cana: X.cana(),
      };
    // las estelas ya no se venden: a quien las pagó, se le devuelve
    const dev = s.own.filter(o => o.startsWith('trail'));
    if (dev.length) {
      s.sp += dev.reduce((a, o) => a + ({ 'trail#ffb52e': 2048, 'trail#6fdcff': 2560, trailarco: 5120 }[o] || 0), 0);
      s.own = s.own.filter(o => !o.startsWith('trail'));
      s.wear.trail = '';
      X.guarda();
      X.toast('Simón ha retirado las estelas: «Era purpurina». Te devuelve lo que pagaste.', 'simon', false, 6000);
    }
    const L = SHOP.filter(c => !c.si || c.si(g)),
      me = W.me,
      antes = { x: me.x, z: me.z, yaw: me.yaw, ride: me.ride, cine: W.cine },
      p = W.places.bazar,
      ox = p.cam.x - p.pos.x,
      oz = p.cam.z - p.pos.z,
      ol = Math.hypot(ox, oz),
      [fx, fz] = [ox / ol, oz / ol],
      HX = p.pos.x + fx * 1.55 - fz * 0.75,
      HZ = p.pos.z + fz * 1.55 + fx * 0.75,
      base = Math.atan2(fx, fz);
    let c = L[clamp(cat, 0, L.length - 1)],
      sel = null,
      giro = 0.35,
      gv = 0,
      drag = null,
      quieto = 0,
      vivo = true,
      zoom = 0;
    W.frozen = true;
    W.hero.visible = true;
    document.body.classList.add('play', 'comprando');
    W.ride(null);
    W.put2(HX, HZ, base);
    const h = el(
      `<div class="baz"><section class="paper"><button class="x" aria-label="Salir del bazar">×</button><header><img alt="" src="${X.cara('simon')}"><div><span class="dymo" style="background:#7a4fb5">Bazar de Simón</span><p class="di"></p></div></header><nav class="tabs"></nav><div class="its"></div><footer><div class="qe"></div><button class="btn"></button></footer></section><div class="mon">${bolt}<b></b></div><p class="arr">Arrastra para darte la vuelta</p></div>`,
    );
    (document.querySelector('#ui') || document.body).append(h);
    const $ = q => h.querySelector(q),
      dice = t => ($('.di').textContent = `«${t}»`),
      lleva = (c, v) => (s.wear[c.k] ?? c.v[0][0]) === v,
      tuyo = (c, i) => !i[2] || s.own.includes(c.k + i[0]);
    const viste = () => {
      // lo puesto, más lo que se está probando
      const w = { ...s.wear };
      if (sel && !c.mejora) w[c.k] = sel[0];
      W.dress(w);
      const v = c.con === 'casco' ? (g.mono ? 'mono' : g.bici ? 'bici' : 'moto') : c.con || null;
      if (me.ride !== v) {
        W.ride(v);
        me.v = 0;
      }
      zoom = { hat: 1, scarf: 0.9, helmet: 1, pack: 0.35, bike: -0.35, moto: -0.35, board: -0.1 }[c.k] ?? 0;
      if (c.k === 'pack' && quieto <= 0) gv = Math.PI * 0.86;
      else if (quieto <= 0) gv = 0.35;
    };
    const pie = () => {
      const b = $('footer .btn'),
        q = $('.qe');
      $('.mon b').textContent = bytes(s.sp);
      if (!sel) return;
      const [v, n, pr, , , para] = sel,
        mio = tuyo(c, sel),
        puesto = c.mejora ? mio : lleva(c, v);
      q.innerHTML = `<b>${n}</b><small>${para || (mio ? (puesto ? (pr ? 'Tuyo y puesto' : 'Lo llevas puesto') : 'Ya es tuyo') : 'Te lo estás probando')}</small>`;
      b.disabled = puesto;
      b.classList.toggle('pap', !mio && s.sp < pr);
      b.innerHTML = puesto
        ? c.mejora
          ? 'Ya lo tienes'
          : 'Puesto'
        : mio
          ? 'Ponértelo'
          : s.sp < pr
            ? `Te faltan ${bytes(pr - s.sp)}`
            : `Comprar · ${bytes(pr)}`;
    };
    const pinta = () => {
      $('.tabs').innerHTML = L.map((q, i) => `<button data-c="${i}" class="${q === c ? 'on' : ''}">${q.n}</button>`).join('');
      $('.its').innerHTML = c.v
        .map((q, i) => {
          const mio = tuyo(c, q),
            on = c.mejora ? mio : lleva(c, q[0]),
            im =
              c.k === 'hat'
                ? q[0] === 'nada'
                  ? '<i class="em">🚫</i>'
                  : `<img alt="" src="${X.foto(q[0])}">`
                : c.suena
                  ? `<i class="em">${SONIDO[q[0]]}</i>`
                  : c.mejora
                    ? `<i class="em">${q[4]}</i>`
                    : icono(c.k, q[0]);
          return `<button data-i="${i}" class="${on ? 'on' : ''} ${q === sel ? 'sel' : ''}">${im}<b>${q[1]}</b><small>${on ? (c.mejora ? 'Tuyo' : 'Puesto') : mio ? (q[2] ? 'Tuyo' : 'Gratis') : bytes(q[2])}</small></button>`;
        })
        .join('');
      h.querySelectorAll('[data-c]').forEach(b =>
        on(b, null, () => {
          c = L[+b.dataset.c];
          sel = c.v.find(q => (c.mejora ? !tuyo(c, q) : lleva(c, q[0]))) || c.v[0];
          quieto = 0;
          dice(sel[3]);
          snd.play.click();
          viste();
          pinta();
          pie();
        }),
      );
      h.querySelectorAll('[data-i]').forEach(b =>
        on(b, null, () => {
          sel = c.v[+b.dataset.i];
          dice(sel[3]);
          if (c.suena) X.suena(sel[0]);
          else snd.play.click();
          viste();
          h.querySelectorAll('[data-i]').forEach(q => q.classList.toggle('sel', q === b));
          pie();
        }),
      );
      const o = $('.its .sel');
      o?.scrollIntoView({ block: 'nearest' });
    };
    on(h, 'footer .btn', () => {
      if (!sel) return;
      const [v, , pr] = sel;
      if (!tuyo(c, sel)) {
        if (s.sp < pr) {
          snd.play.no();
          dice(
            [
              'Fiado, no. Fiado se fue de viaje y no ha vuelto.',
              'Hay monedas por todo el valle. Y gente con averías, que pagan mejor.',
              'Te lo guardo. Bueno, no lo compra nadie: viene a ser lo mismo.',
            ][Math.floor(Math.random() * 3)],
          );
          return;
        }
        s.sp -= pr;
        s.own.push(c.k + v);
        snd.play.buy();
        dice(
          [
            'Buena compra. Devoluciones, en la puerta de al lado. Que no es mía.',
            'Te lo envuelvo. Ah, que ya lo llevas puesto.',
            'Vendido. Voy a apuntar el día.',
          ][Math.floor(Math.random() * 3)],
        );
        X.logro('estreno');
      } else snd.play.click();
      if (!c.mejora) s.wear[c.k] = v;
      X.guarda();
      X.monedas();
      viste();
      pinta();
      pie();
    });
    const gl = document.querySelector('#gl'),
      pd = e => {
        drag = e.clientX;
        quieto = 6;
      },
      pm = e => {
        if (drag === null) return;
        gv += (e.clientX - drag) * 0.012;
        drag = e.clientX;
        quieto = 6;
      },
      pu = () => (drag = null),
      kd = e => {
        if (e.key === 'Escape') sal();
      },
      sal = () => {
        if (!vivo) return;
        vivo = false;
        W.cine = antes.cine || null;
        W.dress(s.wear);
        W.ride(null);
        W.frozen = false;
        W.put2(HX, HZ, base);
        W.cy = base + Math.PI;
        h.remove();
        document.body.classList.remove('play', 'comprando');
        gl.removeEventListener('pointerdown', pd);
        h.removeEventListener('pointerdown', pdh);
        removeEventListener('pointermove', pm);
        removeEventListener('pointerup', pu);
        removeEventListener('keydown', kd);
        X.libre();
      },
      pdh = e => {
        if (e.target === h) pd(e);
      };
    gl.addEventListener('pointerdown', pd);
    h.addEventListener('pointerdown', pdh);
    addEventListener('pointermove', pm);
    addEventListener('pointerup', pu);
    addEventListener('keydown', kd);
    on(h, '.x', sal);
    let zz = 0;
    W.cine = (cam, tg, dt = 0.016) => {
      const k = 1 - Math.exp(-Math.min(0.05, dt) * 6);
      quieto = Math.max(0, quieto - dt);
      giro += (gv - giro) * k;
      zz += (zoom - zz) * k;
      me.yaw = base + giro;
      const ancho = innerWidth > 760,
        d = (ancho ? 3.7 : 4.6) - zz * 1.35,
        y = me.y + 0.92 + Math.max(0, zz) * 0.5,
        // la tienda ocupa la derecha (o la mitad de abajo): el centro del encuadre se corre
        lx = ancho ? d * 0.3 : 0,
        ly = ancho ? 0 : -d * 0.2;
      cam.set(HX + fx * d + fz * lx * 0.95, y + 0.28 + ly * 0.6, HZ + fz * d - fx * lx * 0.95);
      tg.set(HX + fz * lx, y + ly, HZ - fx * lx);
    };
    sel = c.v.find(q => (c.mejora ? !tuyo(c, q) : lleva(c, q[0]))) || c.v[0];
    const ruedas = g.mono || g.bici || g.moto;
    dice(
      !ruedas
        ? 'Cascos y timbres tengo, pero para ir a pie no te los vendo. Luego dicen que lo mío no sirve para nada.'
        : [
            'Todo legal, casi todo nuevo y nada que dé calambre.',
            'Si no te queda bien, es que el espejo está mal enchufado.',
            'Cobro en bytes. En billetes no: se los come el gato.',
          ][Math.floor(Math.random() * 3)],
    );
    viste();
    pinta();
    pie();
  };
}
