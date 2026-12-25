// Une todo: estados del juego, historia, interfaz, guardado y bucle de dibujo.
import * as hueco from './hueco.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Lab, MARGEN } from './lab.js';
import { Mesa } from './mesa.js';
import { World } from './world.js';
import { escena } from './escena.js';
import { portraits, bodegon } from './gente.js';
import { TOMAS } from './tomas.js';
import { LEVELS, CHAPTERS, CAPS, PRONTO, JUEGOS, CAST, CONOCES } from './levels.js';
import { CHATS } from './extras.js';
import { rng, elige, apunta, buena, nivel, IDEAS } from './estudio/motor.js';
import { averia } from './estudio/averias.js';
import { enlace } from './estudio/busca.js';
import { dibujo } from './planos.js';
import { ART } from './tienda.js';
import { paneles } from './ui/paneles.js';
import { pinta } from './ui/preguntas.js';
import { estudio, buscador, APROBADO } from './ui/estudio.js';
import { nueva, lee, aFichero, deFichero } from './partida.js';
import { PORTADA, LLEGADA, FINAL, CHARLA, MIRAR, RECADO, PASEANTES } from './guion.js';
import { llana } from './habla.js';
import { JUEGO, CLAVE, GUIA } from './config.js';
import { fmt, readNum, clamp, bytes } from './util.js';
import * as snd from './audio.js';
import { JOBS } from './jobs.js';
import { nameOf, shortOf, routeTo, FUN } from './town.js';
import * as TR from './terrain.js';
import { land, RIVER } from './terrain.js';
import { ACH, RACES, makeFun } from './fun.js';
import { makeJuegos } from './juegos.js';
import * as MD from './models.js';
import * as map from './map.js';

const $ = s => document.querySelector(s),
  ui = $('#ui'),
  gl = $('#gl');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Crea un elemento a partir de HTML y lo añade a la interfaz. */
const el = (html, parent = ui) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const n = t.content.firstElementChild;
  parent.append(n);
  return n;
};
let ultimo = null,
  cuando = 0;
const on = (n, sel, f) => {
  const q = sel ? n.querySelector(sel) : n;
  q?.addEventListener('click', e => {
    e.stopPropagation();
    // con el ratón, el botón no se queda el foco: si no, Espacio lo volvería a pulsar en vez de saltar
    if (e.detail) q.blur();
    // un doble clic cuenta como uno: el segundo no repite, ni pulsa lo que acaba de aparecer debajo
    if (
      fading ||
      !q.isConnected ||
      ((q === ultimo || e.detail > 1) && !q.closest('.pho,.mg,.race') && e.timeStamp - cuando < 320)
    )
      return;
    ultimo = q;
    cuando = e.timeStamp;
    snd.start();
    snd.play.ui();
    f(e);
  });
  return q;
};
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : ms));
let FAST = false;

// ───── guardado ─────
const KEY = CLAVE;
let save = nueva();
try {
  save = lee(localStorage.getItem(KEY));
} catch {}
let sinSitio = false,
  /** Otra pestaña ha guardado encima: esta deja de escribir, para no borrarle nada. */
  ajena = false;
const store = () => {
  if (ajena) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    if (sinSitio || !world) return;
    sinSitio = true;
    toast(
      'Este navegador no deja guardar la partida. Antes de cerrar, guárdala en un fichero: Menú, Ajustes.',
      null,
      true,
      12000,
    );
  }
};
addEventListener('storage', e => {
  if (e.key !== KEY || !world || ajena) return;
  ajena = true;
  aviso(
    'La partida sigue en otra pestaña',
    'La tienes abierta dos veces, y aquí ya no se guarda nada para no pisar la otra. Cierra esta pestaña y sigue en la otra.<br><button class="btn" style="margin-top:18px" onclick="location.reload()">Prefiero seguir aquí</button>',
  );
});
const level = id => LEVELS.find(l => l.id === id) || JOBS.find(l => l.id === id),
  next = () => LEVELS.find(l => !(l.id in save.done)),
  open = l => save.all || l.id in save.done || (l === next() && goalNow().k === 'go');
/** Avisos que se pueden hacer ya. */
const openJobs = () => JOBS.filter(j => !(j.id in save.jobs) && (j.after in save.done || save.all));
const jobAt = id => openJobs().find(j => j.at === id);
/** Mensaje que hay que contestar antes de una misión, si lo hay y sigue pendiente. */
const gate = l => l && CHATS.find(c => c.before === l.id && save.chats[c.id] !== 'ok');
const unsealed = () => LEVELS.find(l => l.id in save.done && !save.seals[l.id]);
/** Juego de la historia que está esperando, si lo hay. */
const juego = () => JUEGOS.find(j => j.tras in save.done && !save.jg[j.id]);
/** Capítulo terminado sin examen aprobado. Con todas las misiones abiertas (clase), no se exige. */
const examenDe = () => (save.all ? null : CAPS.find(c => chDone(c.id) && !(save.exa[c.id] >= APROBADO)));
/** Qué toca ahora: sellar la página, jugar, contestar un mensaje, examinarse o ir a un sitio. */
const goalNow = () => {
  const u = unsealed(),
    n = next(),
    j = juego(),
    x = examenDe();
  return u
    ? { k: 'seal', l: u }
    : j
      ? { k: 'juego', j }
      : x
        ? { k: 'examen', c: x }
        : !n
          ? { k: 'end' }
          : gate(n)
            ? { k: 'chat', c: gate(n) }
            : { k: 'go', l: n };
};
const chDone = c => LEVELS.filter(l => l.ch === c).every(l => l.id in save.done),
  ended = () => LEVELS.every(l => l.id in save.done);

// ───── motor de dibujo ─────
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'high-performance' });
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.12;
const luzDeSala = () => new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
let env = luzDeSala();
/* Al suspender un portátil, el navegador puede tirar lo que había en la gráfica. three.js lo vuelve a subir todo menos esta luz, que se calculó allí mismo. */
gl.addEventListener('webglcontextrestored', () => {
  env = luzDeSala();
  for (const v of [world, view]) if (v) v.scene.environment = env;
  resize();
});
let FACE = {};
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }),
  comp = new EffectComposer(R, rt),
  pass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()),
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.5, 1.15);
comp.addPass(pass);
comp.addPass(bloom);
comp.addPass(new OutputPass());
let world,
  view,
  fun,
  juegos,
  PN,
  ES,
  where = 'world',
  B = null,
  L = null,
  quality = 2,
  slow = 0,
  frames = 0;
function resize() {
  const w = innerWidth,
    h = innerHeight,
    pr = Math.min(devicePixelRatio || 1, [0.8, 1.15, 2][quality]);
  R.setPixelRatio(pr);
  R.setSize(w, h, false);
  comp.setPixelRatio(pr);
  comp.setSize(w, h);
  world?.resize();
  safe();
}
function show(w) {
  where = w;
  world.active = w === 'world';
  view.active = w === 'bench';
  gl.style.cursor = 'default';
  if (w === 'world') world.resize();
}
let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (window.__hold || chico) return;
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  tick(dt);
  draw();
  if (!document.hidden && ++frames > 40 && !window.__cdwtest) {
    slow = slow * 0.97 + (dt > 0.034 ? 1 : 0) * 0.03;
    if (slow > 0.6 && quality > 0) {
      quality--;
      slow = 0;
      frames = 0;
      if (!quality) {
        bloom.enabled = false;
        world.low = true;
      }
      resize();
    }
  }
}
function tick(dt) {
  if (where === 'bench' && B) {
    if (!paused) B.step(dt);
    view.update(dt);
    hudTick(dt);
    ambience(dt, true);
  } else {
    world.halt = !!$('.modal');
    world.update(dt);
    pins();
    colocaGlobo();
    fun.tick(dt);
    juegos.tick(dt);
    ambience(dt);
  }
}
function draw() {
  pass.scene = where === 'bench' ? view.scene : world.scene;
  pass.camera = where === 'bench' ? view.camera : world.camera;
  // en la mesa solo brillan las luces de verdad, no lo blanco bien iluminado
  bloom.threshold = where === 'bench' ? 1.75 : 1.15;
  comp.render();
}
let fading = 0;
/* durante el fundido no se atiende ningún botón: lo que hay debajo se está desmontando */ const fade = async f => {
  fading++;
  try {
    $('#fade').classList.remove('o');
    await wait(400);
    await f();
    await wait(90);
  } finally {
    fading--;
    $('#fade').classList.add('o');
  }
};

/** Sonido de ambiente según dónde estés: río, viento en lo alto y motor de la minimoto. */
let ambT = 0;
function ambience(dt, dentro) {
  if ((ambT -= dt) > 0) return;
  ambT = 0.1;
  // en la mesa de trabajo no se oye ni el río ni la moto
  if (dentro) return snd.ambient(0, 0, 0, 0.5);
  const m = world.me,
    on = world.walk;
  let d = 99;
  for (let i = 8; i < RIVER.S.length; i += 6) d = Math.min(d, Math.hypot(RIVER.S[i].x - m.x, RIVER.S[i].z - m.z));
  if (m.z > 62) d = Math.min(d, land(m.x, m.z) * 5 + 6);
  snd.ambient(
    on ? clamp(1 - d / 26) : 0.3,
    on ? clamp((m.y - 6) / 12) + Math.min(0.6, Math.abs(m.v) / 22) : 0.1,
    on && m.ride === 'moto' ? 0.15 + Math.abs(m.v) / 18 : 0,
    world.night,
  );
}

// ───── diálogos ─────
let dlg = null;
/** Vecino → sitio donde vive su muñeco. */
const HOME = {
    candela: 'cine',
    kelvin: 'barberia',
    becky: 'gasolinera',
    celsa: 'cafeteria',
    pascual: 'escuela',
    newton: 'deposito',
    simon: 'bazar',
  },
  npcOf = w => HOME[w] || w;
const who = L =>
  [
    ...new Set(
      llana(L, save.dice)
        .map(l => l[0])
        .filter(w => !['narr', 'nerea', 'tu'].includes(w)),
    ),
  ].map(npcOf);
const all = () => ['amparo', 'walter', 'julia', 'farah', 'hertha', 'omar'];
/** De noche en los capítulos marcados con «noche». El resto del tiempo, atardecer. */
const dusk = () => {
  const n = next();
  return CHAPTERS[(n || LEVELS.at(-1)).ch].noche ? 1 : 0;
};
/** Señales de escena: el tercer valor de una línea de diálogo. */
const cues = {
  noche: () => world.time(1),
  dia: () => world.time(0),
  apagon: () => {
    world.state({ ...world.now, lit: [], street: false });
    snd.play.off();
  },
  luz: () => {
    street();
    snd.play.street();
  },
};
/** Quien juega contesta. No puntúa: solo cambia lo que le replican. Con el teclado: 1, 2, 3 o Intro. */
function elegir(d, op) {
  if (FAST) return Promise.resolve(0);
  world.speaks(null);
  return new Promise(r => {
    d.classList.add('eleg');
    const c = el(
      `<div class="resp" role="group" aria-label="Tu respuesta">${op.map(([t], i) => `<button data-i="${i}"><i>${i + 1}</i><span>${esc(t)}</span></button>`).join('')}</div>`,
      d,
    );
    d.scrollTop = 0;
    let ya = false;
    const fin = i => {
      if (ya) return;
      ya = true;
      snd.play.ui();
      c.remove();
      d.classList.remove('eleg');
      removeEventListener('keydown', k, true);
      r(i);
    };
    const k = e => {
      if (!d.isConnected) return removeEventListener('keydown', k, true);
      const n = +e.key;
      if (n >= 1 && n <= op.length) fin(n - 1);
    };
    addEventListener('keydown', k, true);
    c.querySelectorAll('button').forEach((b, i) =>
      b.addEventListener('click', e => {
        e.stopPropagation();
        fin(i);
      }),
    );
    // un clic fuera de las respuestas no elige por nadie; Intro y el botón «Saltar diálogo», la primera
    d.onclick = null;
    d.go = () => fin(Math.max(0, [...c.querySelectorAll('button')].indexOf(document.activeElement)));
  });
}
/** Lleva la cámara a un plano de cine del sitio, con sus bandas negras, o la devuelve a quien juega (null). */
let bandas = null;
async function plano(id) {
  if (FAST) return;
  await fade(() => {
    bandas?.remove();
    bandas = null;
    if (world.plano(id)) bandas = el('<div class="cinema toma"></div>');
    document.body.classList.toggle('toma', !!bandas);
  });
}
/** Mirar algo: plano, lo que se piensa al verlo y vuelta. */
async function mira(id, lines) {
  const con = !FAST && id && id in TOMAS;
  if (con) await plano(id);
  await talk(lines);
  if (con) await plano(null);
}
async function talk(lines) {
  if (!lines?.length) return;
  document.activeElement?.blur?.(); // si no, Intro volvería a pulsar el último botón en vez de pasar el diálogo
  closePop();
  const d = el(
    '<div id="dlg" class="paper" role="button" tabindex="0"><img alt=""><div class="t"><span class="dymo"></span><p aria-live="polite"></p></div><span class="nx">seguir ▸</span></div>',
  );
  dlg = d;
  document.body.classList.add('talking');
  if (where === 'bench') safe();
  const p = d.querySelector('p');
  // la conversación puede ramificarse: lo que responde cada opción se mete delante de lo que queda
  const cola = [...lines];
  while (cola.length) {
    let q = cola.shift();
    if (typeof q === 'function') q = q(save);
    if (!q) continue;
    if (q.tu) {
      const i = await elegir(d, q.tu);
      if (dlg !== d) return;
      if (q.id) {
        save.dice[q.id] = i;
        store();
      }
      cola.unshift(...q.tu[i][1]);
      continue;
    }
    const [who, txt, cue] = q;
    if (cue) await cues[cue]?.();
    const c = CAST[who];
    if (where === 'world' && world.troupe) {
      if (c && who !== 'nerea') world.speaks(npcOf(who), txt.length);
      else world.speaks(null);
    }
    d.classList.toggle('narr', !c);
    if (c) {
      d.querySelector('img').src = FACE[who];
      d.querySelector('.dymo').textContent = c.name + (who === 'nerea' ? ' · por radio' : '');
      d.querySelector('.dymo').style.background = c.color;
    }
    p.innerHTML = '<span></span><span style="opacity:0"></span>';
    const [a, b] = p.children;
    let i = 0,
      fin = false,
      go;
    const full = () => {
      fin = true;
      a.textContent = txt;
      b.textContent = '';
    };
    const step = () => {
      if (fin) return;
      i += 2;
      if (i >= txt.length) return full();
      a.textContent = txt.slice(0, i);
      b.textContent = txt.slice(i);
      if (c && i % 6 === 0)
        snd.play.talk(
          {
            amparo: 0.95,
            nerea: 1.2,
            walter: 0.65,
            julia: 1.25,
            farah: 1.05,
            hertha: 0.9,
            omar: 0.8,
            celsa: 0.6,
            pascual: 1.1,
            bruno: 1.15,
            candela: 0.98,
            kelvin: 1.3,
            becky: 0.7,
            simon: 0.85,
          }[who],
        );
      setTimeout(step, 22);
    };
    if (FAST) full();
    else step();
    if (!FAST)
      await new Promise(r => {
        go = r;
        d.onclick = () => {
          snd.start();
          if (!fin) full();
          else r();
        };
        d.go = d.onclick;
      });
  }
  d.remove();
  dlg = null;
  document.body.classList.remove('talking');
  if (where === 'bench') safe();
}
let toastT;
function toast(txt, who, bad, ms = 6500) {
  $('#toast')?.remove();
  if (world.photo) return;
  const n = el(
    `<div id="toast" class="${bad ? 'bad' : ''}" role="status">${who ? `<img src="${FACE[who]}" alt="">` : '<span></span>'}<span>${esc(txt)}</span></div>`,
  );
  clearTimeout(toastT);
  toastT = setTimeout(() => n.remove(), ms);
  n.onclick = () => n.remove();
}

// ───── portada y calle ─────
/** Estado del pueblo: qué edificios tienen luz, farolas, cartel y adornos. */
function street() {
  world.now = { lit: all(), street: true, sign: true, xmas: false, water: false };
  world.state(world.now);
  progreso();
}
/** Lo que cambia en el valle según por dónde va la historia: nieve, luz del refugio, carteles y gallinero. */
function progreso(id) {
  const D = save.done,
    n = id ? level(id) : next();
  world.escena?.({
    nieve: CHAPTERS[(n || LEVELS.at(-1)).ch]?.nieve || 0,
    refugio: '2.4' in D ? 1 : '1.5' in D ? 0.12 : 0.8,
    todolisto: '1.5' in D,
    gallinas: 'gallinas' in save.jg ? 'dentro' : '1.4' in D ? 'fuera' : 'dentro',
    paquete: next()?.id === '1.3',
    siete: '1.4' in D ? ('gallinas' in save.jg ? 'ronda' : 'puerta') : 'apagado',
  });
}
function clearUi() {
  ui.replaceChildren();
  dlg = null;
  // si se corta una conversación a medias, nadie más va a quitar esto, y esconde las herramientas
  document.body.classList.remove('talking');
  pin = tag = null;
  world.walk = false;
  world.target = null;
}
/** Qué es el juego y qué se aprende. La lista sale de las propias fichas de teoría: si crece el juego, crece sola. */
function queEs() {
  snd.play.page();
  const m = el(
    `<div class="modal"><div class="sheet paper que"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Qué es este juego</span><h2>Montar ordenadores sin miedo a romper uno</h2><p class="ent">Llegas a un pueblo donde todo el mundo tiene un proyecto y un ordenador que no termina de ir. Reme se jubila y busca a quien se quede con su tienda. Tienes un mes para que se fíe de ti, y una vecina incomunicada en la montaña que solo puede montar lo que tú le expliques.</p><div class="tres">${[
      [
        'Tocas',
        'Memorias, tornillos, pasta térmica, procesadores. Las piezas se comportan como las de verdad: si algo está mal puesto, se nota en lo que mide.',
      ],
      [
        'Puedes perder',
        'Medir y experimentar es gratis. Probar al tuntún, no: tres fallos y se pierde. Se vuelve al mismo paso cuando sabes por qué.',
      ],
      [
        'Compruebas',
        'Las piezas existen, con sus datos reales. A veces toca buscarlos en la web del fabricante, como en un taller.',
      ],
    ]
      .map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`)
      .join('')}</div><h3 class="h3">Lo que se aprende</h3><div class="apr">${CAPS.map(
      c =>
        `<div><h4><i>${c.id}</i>${esc(c.title)}</h4><ul>${Object.values(IDEAS)
          .filter(i => i.ch === c.id)
          .map(i => `<li>${esc(i.t)}</li>`)
          .join('')}</ul></div>`,
    ).join(
      '',
    )}</div><h3 class="h3">Lo que está en camino</h3><div class="cam">${PRONTO.map(([n, a, b]) => `<p><i>${n}</i><span><b>${esc(a)}.</b> ${esc(b)}</span></p>`).join('')}</div><h3 class="h3">Además</h3><p class="ent">Examen al acabar cada capítulo, y un <b>modo estudio</b> con teoría, preguntas que cambian siempre, tarjetas de inglés técnico y averías al azar. La partida se guarda sola, y te la puedes llevar en un fichero.</p><p class="nota">Lo que un juego no enseña: la fuerza justa en las manos. Eso, en el taller. Las marcas son de sus dueños y no tienen relación con este juego. Los precios son de ejemplo.</p><div class="pie"><button class="btn ju">${Object.keys(save.done).length ? 'Seguir jugando' : 'Empezar'}</button><button class="btn pap es">Ver el modo estudio</button></div></div></div>`,
  );
  close(m);
  on(m, '.ju', () => {
    m.close();
    $('#title .go')?.click();
  });
  on(m, '.es', () => {
    m.close();
    ES.abre();
  });
}
function title() {
  world.cine = null;
  world.endMode();
  clearUi();
  show('world');
  world.look(null);
  world.side = 0.16;
  world.time(1, true);
  world.target = null;
  street();
  const has = Object.keys(save.done).length > 0;
  const t = el(
    `<div id="title"><div class="top"><h1>${esc(JUEGO)}</h1><p>${esc(PORTADA)}</p></div><div class="row">${has ? `<button class="btn go">Seguir${save.name ? ', ' + esc(save.name) : ''}</button><button class="btn sec new">Empezar de cero</button>` : `<input id="name" maxlength="24" value="${esc(save.name || '')}" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="off"><button class="btn go">Empezar</button>`}<button class="btn sec quees">Qué es</button><button class="btn sec est0">Estudiar</button><button class="btn sec abre">Abrir partida</button><button class="btn sec set">Ajustes</button></div></div>`,
  );
  on(t, '.go', () => {
    const n = t.querySelector('#name');
    if (n) {
      save.name = n.value.trim();
      store();
    }
    if (!has) {
      t.remove();
      arrival();
    } else hub(goalNow().l?.at || GUIA);
  });
  on(t, '.new', () =>
    ask2('¿Borrar la partida y empezar de cero?', 'Borrar', () => {
      save = { ...nueva(), snd: save.snd, mus: save.mus, vol: save.vol };
      store();
      fun.sync();
      for (const k of Object.keys(hub)) delete hub[k];
      world.ride(null);
      snd.station(0);
      title();
    }),
  );
  on(t, '.abre', abrePartida);
  on(t, '.est0', () => ES.abre());
  on(t, '.quees', queEs);
  on(t, '.set', settings);
}
/** Cierre de lo construido: la montaña de noche, con su luz. */
async function party() {
  if (FAST) return;
  const me = ++run;
  await fade(() => {
    clearUi();
    show('world');
    world.endMode();
    world.time(1, true);
    street();
    const t0 = world.t;
    world.hero.visible = false;
    world.cine = (c, g) => {
      const k = Math.min(1, (world.t - t0) / 17),
        q = k * k * (3 - 2 * k);
      c.set(6 - q * 14, 12 + q * 26, 62 - q * 74);
      g.set(-34 - q * 5, 34 + q * 30, -100);
    };
    setTimeout(() => world.guino(), 5000);
  });
  const b = el('<div class="cinema"><button class="btn sec sk">Saltar</button><p style="opacity:1"></p></div>'),
    p = b.querySelector('p');
  let skip = false;
  on(b, '.sk', () => {
    skip = true;
  });
  const t0 = performance.now(),
    fin = [...FINAL, 'Continuará.'];
  while (!skip && me === run && performance.now() - t0 < 19000) {
    p.textContent = fin[Math.min(fin.length - 1, Math.floor((performance.now() - t0) / 4600))];
    await new Promise(r => setTimeout(r, 80));
  }
  if (me !== run) return;
  await fade(() => {
    world.cine = null;
    world.hero.visible = true;
    hub(GUIA);
  });
}
/** Llegada al pueblo en tren, justo antes de la primera misión. */
async function arrival() {
  const first = LEVELS[0].id;
  if (FAST) return play(first);
  const me = ++run,
    L = world.life,
    st = world.stops[0],
    w = ms => new Promise(r => setTimeout(r, ms));
  snd.start();
  await fade(() => {
    clearUi();
    show('world');
    world.look(null);
    world.side = 0;
    world.time(0.55, true);
    street();
    L.nextStop = 0;
    L.wait = 0;
    L.stop = -1;
    L.ts = st.i - 118;
    L.tv = 10;
    world.hero.visible = false;
    world.cine = (cam, tg) => {
      const g = L.T[1].position,
        a = L.T[1].rotation.y,
        k = clamp((L.ts - st.i + 118) / 126),
        sx = Math.cos(a),
        sz = -Math.sin(a),
        out = 9 + k * 5;
      cam.set(g.x - sx * out + Math.sin(a) * (12 - k * 20), g.y + 3 + k * 2.5, g.z - sz * out + Math.cos(a) * (12 - k * 20));
      cam.y = Math.max(cam.y, land(cam.x, cam.z) + 1.4, 1.4);
      tg.set(g.x, g.y + 2, g.z);
    };
  });
  const box = el('<div class="cinema"><button class="btn sec sk">Saltar</button><p></p></div>'),
    P = box.querySelector('p');
  let skip = false;
  on(box, '.sk', () => {
    skip = true;
  });
  snd.play.whistle(0.7);
  const lines = LLEGADA;
  const t0 = performance.now();
  let i = 0;
  while (!skip && me === run && performance.now() - t0 < 14500) {
    if (i < lines.length && performance.now() - t0 > lines[i][0]) {
      P.style.opacity = 0;
      const q = lines[i++][1];
      setTimeout(() => {
        P.textContent = q;
        P.style.opacity = 1;
      }, 300);
    }
    await w(60);
  }
  if (me !== run) return;
  $('#fade').classList.remove('o');
  await w(400);
  world.cine = null;
  world.hero.visible = true;
  box.remove();
  play(first);
}
function ask2(q, yes, f) {
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:440px"><h2 style="font-size:26px">${q}</h2><div style="display:flex;gap:10px;margin-top:18px"><button class="btn y">${yes}</button><button class="btn pap n">Cancelar</button></div></div></div>`,
  );
  on(m, '.y', () => {
    m.remove();
    f();
  });
  on(m, '.n', () => m.remove());
}
const SITIO = {
  cartel: 'la plaza',
  cuadro: 'el cuadro de la plaza',
  farola: 'la farola que hay junto a la clínica',
  caseta: 'la caseta que hay junto al Puente Viejo',
  deposito: 'el depósito de agua',
  amparo: 'la tienda',
  walter: 'casa de Tino',
  julia: 'la panadería',
  farah: 'la clínica',
  hertha: 'la radio',
  omar: 'los recreativos',
  cine: 'el cine',
  barberia: 'la barbería',
  cafeteria: 'la cafetería',
  gasolinera: 'la gasolinera',
  escuela: 'la escuela',
  taller: 'el taller',
  tren: 'la estación',
  bazar: 'el Bazar de Simón',
};
const placeName = id => SITIO[id] || nameOf(id).replace(/^(El|La|Los|Un|Una) /, q => q.toLowerCase());
const to = id => ('a ' + placeName(id)).replace(/^a el /, 'al ');
/** Título, explicación y botón de lo que toca hacer ahora. */
function task() {
  const G = goalNow(),
    n = next();
  return {
    G,
    ...{
      seal: () => ({
        t: 'Apúntalo en la libreta',
        p: `${CAST[GUIA].name} no sigue hasta que apuntes lo de «${G.l.learn.t}».`,
        b: 'Abrir la libreta',
        f: () => notebook(G.l.id),
      }),
      chat: () => ({
        t: `Contesta a ${CAST[G.c.who].name}`,
        p: 'Te ha escrito al móvil. Lo que diga importa.',
        b: 'Abrir el móvil',
        f: () => phone(G.c.who),
      }),
      juego: () => ({ t: G.j.t, p: G.j.p, at: G.j.at }),
      examen: () => ({
        t: `Examen del capítulo ${G.c.id}`,
        p: `Reme te espera en la tienda. Diez preguntas y un equipo averiado.`,
        at: GUIA,
      }),
      go: () => ({ t: `Ve ${to(G.l.at)}`, p: G.l.why, at: G.l.at }),
      end: () => ({
        t: 'Continuará',
        p: 'Hasta aquí llega lo que está construido. Pasea, estudia o repite una misión.',
        b: 'Modo estudio',
        f: () => ES.abre(),
      }),
    }[G.k](),
  };
}
let mini,
  miniT = 0,
  wp = null;
function hub(at) {
  document.body.classList.remove('perdida');
  clearUi();
  show('world');
  world.look(null);
  world.side = 0;
  street();
  world.time(dusk());
  world.walk = true;
  world.frozen = false;
  world.helado(/^#[0-9a-f]{6}$/.test(save.helado) ? save.helado : null);
  const T = task(),
    G = T.G,
    n = next();
  if (at) {
    world.endMode();
    world.stand(at);
  }
  world.ride(at ? null : world.me.ride);
  fun.after();
  world.amparoAt(G.k === 'go' && n.at !== 'tren' ? n.at : GUIA);
  if (G.k === 'go' && n.at === 'tren') world.vecino('julia', 'tren');
  else world.vecino('julia', null);
  if (G.k === 'juego' && G.j.id === 'nieve') world.vecino('escuela', 'cartel');
  else world.vecino('escuela', null);
  if (wp && !world.places[wp]) wp = null;
  {
    world.places.walter.n.visible = false; // Tino está siempre en el taller
    world.places.taller.n.visible = true;
  }
  world.target = wp || T.at || null;
  const jn = openJobs().length,
    h =
      el(`<div id="hub"><div class="card paper"><span class="dymo k">${esc(G.k === 'examen' ? 'Capítulo ' + G.c.id : n ? CHAPTERS[n.ch].rotulo : 'Capítulos 1 y 2')}</span><h2>${esc(T.t)}</h2><p>${esc(T.p)}</p><div class="cr">${T.b ? `<button class="btn go">${T.b}</button>` : ''}<button class="btn pap qu" title="Q">Qué hago ahora</button></div></div>
  <button id="mini" title="Abrir el mapa (M)"><canvas width="360" height="360"></canvas><b>Mapa</b></button><button id="coins" title="Tu dinero: abrir tu colección (C)"><i class="byt">01</i><b>${bytes(save.sp)}</b></button><div id="speed" class="hide"></div>
  <div class="dock"><button class="btn sec ph" title="Móvil (T)">Móvil${G.k === 'chat' ? ' <span class="bdg">1</span>' : ''}</button><button class="btn sec li" title="Libreta (N)">Libreta${G.k === 'seal' ? ' <span class="bdg">1</span>' : ''}</button><button class="btn sec bi" title="Monopatín, bici o minimoto (B)"></button><button class="btn sec al" title="Tu colección (C)">Álbum</button><button class="btn sec me">Menú</button></div><button class="btn hide" id="use"></button></div>`);
  h.classList.toggle('riding', !!world.mode);
  if (T.f) on(h, '.go', T.f);
  on(h, '.qu', quests);
  on(h, '#mini', () => bigMap());
  on(h, '.ph', () => phone());
  on(h, '.li', () => notebook());
  on(h, '.bi', cycleRide);
  on(h, '.me', menu);
  on(h, '.al', () => fun.album());
  on(h, '#coins', () => fun.album());
  on(h, '#use', () => use(world.near));
  rideBtn();
  mini = h.querySelector('canvas').getContext('2d');
  miniT = 0;
  if (world.target) {
    pin = el('<div class="pin next"><span class="dymo"></span></div>', h);
    pin.house = world.target;
    pin.style.pointerEvents = 'none';
  }
  near(world.near);
  if (G.k === 'chat' && !hub['m' + G.c.id]) {
    hub['m' + G.c.id] = 1;
    setTimeout(
      () => {
        if (!$('#hub') || $('.modal')) return;
        snd.play.msg();
        $('.ph')?.classList.add('buzz');
        toast(G.c.text.at(-1).length > 74 ? G.c.text.at(-1).slice(0, 70) + '…' : G.c.text.at(-1), G.c.who, false, 5000);
      },
      FAST ? 0 : 900,
    );
  } else if (G.k === 'go' && Object.keys(save.done).length === 1 && !hub.t) {
    hub.t = 1;
    toast(
      'Camina con WASD, corre con Mayús y salta con Espacio. Arrastra para mirar. Sigue la luz naranja y pulsa E.',
      GUIA,
      false,
      13000,
    );
  } else if (jn && jn > (hub.j || 0)) {
    const j = openJobs().at(-1);
    setTimeout(
      () => {
        if ($('#hub') && !$('.modal')) {
          snd.play.msg();
          toast(
            `Aviso nuevo en el pueblo: «${j.title}», en ${placeName(j.at)}. Lo tienes en azul en el mapa.`,
            j.who,
            false,
            8000,
          );
        }
      },
      FAST ? 0 : 900,
    );
  }
  hub.j = jn;
}
/** Lo que tienes para moverte. Cada cosa llega con la historia. */
const garaje = () => [
  ...(save.mono || save.all ? ['mono'] : []),
  ...(save.bici || save.all ? ['bici'] : []),
  ...(save.rides > 1 || save.all ? ['moto'] : []),
];
const VEH = { mono: 'Monopatín', bici: 'Bici', moto: 'Minimoto' };
function rideBtn() {
  const b = $('.bi');
  if (!b) return;
  const L = garaje();
  b.classList.toggle('hide', !L.length);
  b.textContent = world.me.ride ? 'Bajar' : VEH[L[0]] || '';
  b.classList.toggle('on', !!world.me.ride);
}
/** B: andando → monopatín → bici → minimoto (lo que tengas) → andando. */
function cycleRide() {
  if (save.helado && garaje().length) fun.come();
  if (world.mode || fun.busy() || !garaje().length) return;
  const L = [null, ...garaje()],
    k = L[(L.indexOf(world.me.ride) + 1) % L.length];
  world.ride(k);
  snd.play.plug();
  rideBtn();
  if (k && !cycleRide.t) {
    cycleRide.t = 1;
    toast('W acelera, S frena, A y D giran y Espacio salta. Con B te bajas.', null, false, 4500);
  }
}
/** Etiqueta sobre el destino. Si queda fuera de la vista, se pega al borde. */
function pins() {
  if (where !== 'world' || !$('#hub')) return;
  if (world.walk && (miniT -= 1) < 0) {
    miniT = 4;
    const m = world.me,
      tp = world.target && world.places[world.target].pos;
    mini &&
      map.mini(mini, 360, m, {
        route: tp && routeTo(m.x, m.z, tp.x, tp.z),
        target: tp,
        jobs: openJobs().map(j => world.places[j.at].pos),
        fun: funDots(),
        train: world.life.T.filter(g => g.visible),
        zoom: m.ride ? 2.7 : 3.6,
      });
    const sp = $('#speed');
    if (sp) {
      sp.classList.toggle('hide', !m.ride);
      if (m.ride) sp.textContent = `${Math.round(Math.abs(m.v) * 2.6)} km/h`;
    }
  }
  if (!pin?.isConnected) return;
  pin.classList.toggle('hide', !!world.mode || !!fun.busy());
  const p = world.project(pin.house),
    w = innerWidth,
    h = innerHeight;
  let { x, y } = p;
  if (!p.on) {
    x = x < w / 2 ? w - 70 : 70;
    y = h * 0.6;
  }
  // a la derecha están el mapa y los bytes; a la izquierda, la tarjeta de la tarea
  // el cartel entero tiene que caber: medio ancho por cada lado
  if (pin.tx !== pin.firstChild.textContent) {
    pin.tx = pin.firstChild.textContent;
    pin.an = pin.firstChild.offsetWidth / 2 + 8;
  }
  const m = Math.max(w < 760 ? 60 : 90, pin.an),
    alto = w < 760 || clamp(x, m, w - m) < 470 || clamp(x, m, w - m) > w - 300 ? (world.me.ride ? 352 : 326) : 80,
    out = !p.on || x < m || x > w - m;
  pin.style.left = clamp(x, m, w - m) + 'px';
  pin.style.top = clamp(y, alto, Math.max(alto, h - 200)) + 'px';
  const ps = world.places[pin.house].pos,
    d = Math.hypot(ps.x - world.me.x, ps.z - world.me.z),
    t = `${out && x < w / 2 ? '◂ ' : ''}${shortOf(pin.house)} · ${Math.round(d)} m${out && x >= w / 2 ? ' ▸' : ''}`,
    s = pin.firstChild;
  if (s.textContent !== t) s.textContent = t;
}
let pin, tag;
const funDots = () =>
  (funDots.l ||= Object.entries(FUN))
    .filter(([k, f]) => f.x !== undefined && k !== 'arcade' && (!f.hide || save.seen[k]))
    .map(([, f]) => f);
/** Fotografía el valle desde arriba, de día, sin nubes ni gente. Se hace una vez, al arrancar. */
function fotoMapa() {
  try {
    const A = map.AREA,
      k = 6,
      w = (A.x1 - A.x0) * k,
      h = (A.z1 - A.z0) * k,
      W = world,
      S = W.scene,
      cam = new THREE.OrthographicCamera((A.x0 - A.x1) / 2, (A.x1 - A.x0) / 2, (A.z1 - A.z0) / 2, (A.z0 - A.z1) / 2, 10, 400);
    cam.layers.enable(1);
    cam.position.set((A.x0 + A.x1) / 2, 260, (A.z0 + A.z1) / 2);
    cam.up.set(0, 0, -1);
    cam.lookAt(cam.position.x, 0, cam.position.z);
    W.time(0, true);
    W.now = { lit: [], street: false, sign: false, xmas: false };
    W.state(W.now);
    W.active = true;
    for (let i = 0; i < 3; i++) W.update(0.03);
    const off = [],
      hide = o => {
        if (o?.visible) {
          o.visible = false;
          off.push(o);
        }
      };
    const L = W.life;
    [
      W.sky,
      W.stars,
      W.moon,
      W.hero,
      W.lm,
      W.beam,
      L.si,
      W.balloons,
      ...Object.values(L).filter(o => o?.isInstancedMesh),
      L.bal?.g || L.bal,
      ...L.T,
      ...L.C.map(c => c.g),
      ...L.F.flatMap(f => [f.n, f.dog]),
      ...Object.values(W.npc ? Object.fromEntries(Object.keys(W.npc).map(q => [q, W.places[q].n])) : {}),
      ...(L.cd || []).map(c => c.o),
    ].forEach(o => o?.isObject3D && hide(o));
    S.traverse(o => {
      if (o.isSprite || o.isPoints || o.userData.nube) hide(o);
    });
    for (const [o] of W.far)
      if (!o.visible) {
        o.visible = true;
        off.push([o]);
      }
    hueco.apuntar();
    const f = [S.fog.near, S.fog.far, W.wu.fn.value, W.wu.ff.value, R.toneMappingExposure, W.lake.reflect];
    S.fog.near = W.wu.fn.value = 5000;
    S.fog.far = W.wu.ff.value = 9000;
    R.toneMappingExposure = 1.25;
    W.lake.reflect = false;
    W.wu.n.value = 0;
    W.sun.shadow.intensity = 0;
    R.setPixelRatio(1);
    R.setSize(w, h, false);
    comp.setPixelRatio(1);
    comp.setSize(w, h);
    pass.scene = S;
    pass.camera = cam;
    const bl = bloom.enabled;
    bloom.enabled = false;
    comp.render();
    bloom.enabled = bl;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.drawImage(gl, 0, 0, w, h);
    const px = x.getImageData(w >> 1, h >> 1, 1, 1).data;
    if (px[0] + px[1] + px[2] > 20) map.setShot(c);
    for (const o of off)
      if (Array.isArray(o)) o[0].visible = false;
      else o.visible = true;
    [S.fog.near, S.fog.far, W.wu.fn.value, W.wu.ff.value, R.toneMappingExposure, W.lake.reflect] = f;
    W.sun.shadow.intensity = 1;
    resize();
  } catch (e) {
    console.warn('mapa', e);
  }
}
/** Mapa grande. Al pulsar un sitio, se marca como destino; también se puede ir solo. */
function bigMap() {
  $('.modal')?.remove();
  snd.play.page();
  const T = task(),
    m = el(
      `<div class="modal"><div class="sheet paper mapa"><button class="x" aria-label="Cerrar">×</button><span class="dymo">${esc(JUEGO)}</span><div class="mp"></div><div class="lg"><span><i style="background:#c7362c"></i>Tu siguiente paso</span>${openJobs().length ? '<span><i style="background:#1f7fb0"></i>Aviso pendiente</span>' : ''}<span><i style="background:#ffb52e"></i>Tú</span><span class="hint">Pulsa un sitio para marcarlo como destino. Los dibujos son cosas que hacer.</span></div></div></div>`,
    ),
    box = m.querySelector('.mp');
  close(m, () => {
    if ($('#hub')) hub();
  });
  const c = map.base(6, innerWidth < 700 ? 1.9 : 1.32);
  box.append(c);
  const me = world.me,
    tp = world.target && world.places[world.target].pos;
  if (tp) {
    const x = c.getContext('2d');
    x.strokeStyle = '#c7362c';
    x.lineWidth = 1.5;
    x.setLineDash([2.6, 2]);
    x.lineJoin = 'round';
    x.beginPath();
    routeTo(me.x, me.z, tp.x, tp.z).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.stroke();
  }
  const dot = (p, cls, lab) => {
    const [a, b] = map.frac(p.x, p.z),
      d = document.createElement('button');
    d.className = 'dot ' + cls;
    d.style.left = a * 100 + '%';
    d.style.top = b * 100 + '%';
    if (lab) {
      d.title = lab;
      d.setAttribute('aria-label', lab);
    }
    box.append(d);
    return d;
  };
  const jobs = openJobs();
  for (const id in world.places) {
    // en casa de Tino no hay nadie: siempre está en el taller
    if ((id === 'bruno' || id === 'walter') && !world.places[id].n.visible) continue;
    const f = FUN[id];
    if (f && id !== 'bazar') {
      if (f.hide && !save.seen[id]) continue;
      const d = dot(world.places[id].pos, id === wp ? 'wp' : 'fun', placeName(id));
      d.textContent = f.icon;
      on(d, null, () => sel(id));
      continue;
    }
    const j = jobs.find(j => j.at === id),
      k = id === T.at ? 'goal' : j ? 'job' : id === wp ? 'wp' : 'spot';
    on(dot(world.places[id].pos, k, placeName(id)), null, () => sel(id, j));
  }
  const y = dot(me, 'you');
  y.style.transform = `translate(-50%,-50%) rotate(${180 - (me.yaw * 180) / Math.PI}deg)`;
  const sel = (id, j) => {
    m.querySelector('.go2')?.remove();
    const g = el(
      `<div class="go2"><b>${esc(placeName(id).replace(/^./, q => q.toUpperCase()))}</b><span>${id === T.at ? esc(T.p) : j ? `Aviso: ${esc(j.title)}` : FUN[id] ? esc(fun.label(id)) : ''}</span><button class="btn a">Marcar destino</button><button class="btn pap b">Ir solo</button></div>`,
      m.querySelector('.lg'),
    );
    on(g, '.a', () => {
      wp = id === T.at ? null : id;
      m.close();
    });
    on(g, '.b', () => {
      wp = id === T.at ? null : id;
      m.close();
      irA(id);
    });
  };
}
/** «Ir solo»: camina hasta un sitio. Si hay agua por medio, usa la barca. */
const enIsla = () => Math.hypot(world.me.x - TR.ISLE.x, world.me.z - TR.ISLE.z) < 14;
function irA(id) {
  if (world.mode) return toast('Primero tienes que bajarte.', null, false, 3500);
  if (enIsla() && id !== 'faro' && id !== 'barca') {
    toast('Primero, la barca de vuelta al muelle.', null, false, 4000);
    world.life.board('barca');
    const t = setInterval(() => {
      if (world.mode) return;
      clearInterval(t);
      if ($('#hub') && !enIsla()) irA(id);
    }, 300);
    return;
  }
  if (id === 'faro' && !enIsla()) {
    toast('Al faro se va por el agua: coge una barca cisne en el muelle y pedalea hacia el este.', null, false, 8000);
    id = 'cisne';
    if (Math.hypot(world.places.cisne.pos.x - world.me.x, world.places.cisne.pos.z - world.me.z) < 3) return;
  }
  const p = world.places[id].pos;
  autoRide(id);
  world.goto(id, routeTo(world.me.x, world.me.z, p.x, p.z).slice(1, -1));
}
/** Para trayectos largos, coge la bici si ya la tienes. */
function autoRide(id) {
  const p = world.places[id].pos;
  if (!world.me.ride && garaje().length && Math.hypot(p.x - world.me.x, p.z - world.me.z) > 34) {
    world.ride(garaje().at(-1));
    rideBtn();
  }
}
/** El menú que explica qué hacer, paso a paso. */
function quests() {
  $('.modal')?.remove();
  snd.play.page();
  const T = task(),
    G = T.G,
    n = next(),
    st = n
      ? [
          ['Apunta lo anterior en la libreta', G.k !== 'seal', G.k === 'seal'],
          ...(CHATS.some(c => c.before === n.id)
            ? [['Contesta el mensaje del móvil', !gate(n) && G.k !== 'seal', G.k === 'chat']]
            : []),
          ...(G.k === 'juego' ? [[`${G.j.t}: ${to(G.j.at)}`, false, true]] : []),
          ...(G.k === 'examen' ? [[`Haz el examen del capítulo ${G.c.id} con Reme`, false, true]] : []),
          [`Ve ${to(n.at)}`, false, G.k === 'go'],
          [`Resuelve «${n.title}»`, false, false],
        ]
      : [];
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:min(900px,100%)"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Qué hago ahora</span><div class="two" style="margin-top:6px"><div><h2>${esc(n ? CHAPTERS[n.ch].title : G.k === 'end' ? 'Has terminado' : T.t)}</h2><p style="margin:4px 0 12px">${esc(T.p)}</p>${n ? `<ol class="steps">${st.map(([t, d, c]) => `<li class="${d ? 'd' : c ? 'c' : ''}">${esc(t)}</li>`).join('')}</ol><p class="why" style="font-size:16px"><b>Para qué:</b> ${esc(n.why)}</p>` : ''}<button class="btn go" style="margin-top:12px">${T.b || 'Llévame allí'}</button></div><div><h3 class="h3">Si te apetece repasar</h3><button class="jb es"><img src="${FACE[GUIA]}" alt=""><span><b>Modo estudio</b><small>Teoría, preguntas, tarjetas y averías al azar</small></span></button><h3 class="h3">Por gusto</h3><div class="pgs">${fun
      .progress()
      .map(
        ([i, n, a, b]) => `<button data-al><span>${i} ${n}</span><b>${a}/${b}</b><i style="--p:${(a / b) * 100}%"></i></button>`,
      )
      .join('')}</div><h3 class="h3">Teclas</h3><div class="ks">${[
      ['WASD', 'moverte'],
      ['Mayús', 'correr'],
      ['Espacio', 'saltar'],
      ['E', 'usar o hablar'],
      ['B', 'monopatín'],
      ['M', 'mapa'],
      ['T', 'móvil'],
      ['N', 'libreta'],
      ['C', 'colección'],
      ['R', 'radio'],
      ['P', 'hacer fotos'],
      ['H', 'timbre'],
      ['Q', 'este menú'],
    ]
      .map(([a, b]) => `<span><kbd>${a}</kbd>${b}</span>`)
      .join('')}</div></div></div></div></div>`,
  );
  close(m, () => {
    if ($('#hub')) hub();
  });
  m.querySelectorAll('[data-al]').forEach(b => on(b, null, () => fun.album()));
  on(m, '.go', () => {
    m.close();
    if (T.f) T.f();
    else if (T.at) {
      wp = null;
      hub();
      irA(T.at);
    }
  });
  on(m, '.es', () => {
    m.remove();
    ES.abre();
  });
}
/** ¿Es aquí donde toca ir ahora, a por una misión o a por un juego? */
const meta = id => {
  const G = goalNow();
  return (G.k === 'go' && G.l.at === id) || (G.k === 'juego' && G.j.at === id);
};
/** Al acercarse a algo, aparece el botón para usarlo. */
function near(id) {
  const b = $('#use');
  if (!b) return;
  const G = goalNow(),
    who = id === 'amparo*' ? GUIA : id;
  let t = '';
  if (id === '!') t = world.mode?.label() || '';
  else if (id?.[0] === '@') t = `Hablar con ${PASEANTES[id.slice(1)].n}`;
  else if (id && FUN[id] && !fun.busy() && !meta(id)) t = fun.label(id);
  else if (id) {
    const per = CAST[who] || CAST[Object.keys(HOME).find(k => HOME[k] === who)] || (who === 'taller' ? CAST.walter : null);
    if (G.k === 'go' && (G.l.at === id || id === 'amparo*')) t = `Empezar: ${G.l.title}`;
    else if (G.k === 'juego' && G.j.at === id) t = `Jugar: ${G.j.t}`;
    else if (G.k === 'examen' && who === GUIA) t = `Examen del capítulo ${G.c.id}`;
    else if (jobAt(id)) t = `Aviso: ${jobAt(id).title}`;
    else
      t = per
        ? `Hablar con ${per.name}`
        : {
            cuadro: 'Saludar al gato',
            farola: 'Mirar la farola',
            caseta: 'Mirar la caseta',
            cartel: 'Mirar el cartel',
            deposito: 'Mirar el depósito',
          }[id];
  }
  b.classList.toggle('hide', !t);
  b.innerHTML = t ? `<span class="key">E</span>${esc(t)}` : '';
}
/** Lo siguiente que toca decir de una lista, en orden y dando la vuelta. */
const turnos = {},
  turno = (k, L) => L[(turnos[k] = (turnos[k] ?? -1) + 1) % L.length];
/** Bocadillo sobre alguien, sin parar el juego. donde(): punto del mundo a sus pies · alto: por encima de la cabeza · lejos: a partir de ahí se cierra. */
let globo = null;
function bocadillo(donde, nombre, txt, alto = 2.15, lejos = 7) {
  $('.globo')?.remove();
  const n = el(`<div class="globo" role="status"><b>${esc(nombre)}</b><span>${esc(txt)}</span></div>`, $('#hub'));
  globo = { n, donde, alto, lejos, t: performance.now() + 2600 + txt.length * 52 };
  snd.play.talk?.(nombre.length % 5);
  colocaGlobo();
}
function colocaGlobo() {
  if (!globo) return;
  const p = globo.donde(),
    { x, y, on } = world.punto(p.x, p.y + globo.alto, p.z);
  if (!globo.n.isConnected || performance.now() > globo.t || Math.hypot(p.x - world.me.x, p.z - world.me.z) > globo.lejos) {
    globo.n.remove();
    globo = null;
    return;
  }
  const w = innerWidth,
    a = Math.min(170, w / 2 - 10);
  globo.n.classList.toggle('hide', !on || !!$('.modal'));
  globo.n.style.left = clamp(x, a, w - a) + 'px';
  globo.n.style.top = clamp(y, 150, innerHeight - 150) + 'px';
}
/** Alguien que pasa: su nombre y una frase, la siguiente cada vez. */
function charla(id) {
  const p = PASEANTES[id],
    n = world.gente().find(g => g[0] === id)[1];
  bocadillo(() => n.position, p.n, turno('@' + id, p.L), id[0] === 'w' ? 2 : 2.15);
  if (!save.char[id]) {
    save.char[id] = 1;
    store();
    if (Object.keys(PASEANTES).every(k => save.char[k])) fun.ach('vecinos');
  }
}
async function use(id) {
  if (id === '!') {
    world.mode?.can() && world.mode.exit();
    return;
  }
  if (!id || dlg || $('.modal') || !$('#hub') || fun.busy() || fading || world.toma) return;
  if (id[0] === '@') return charla(id.slice(1));
  $('.globo')?.remove();
  if (id !== 'helados' && id !== 'refugio') fun.come();
  if (FUN[id] && !meta(id)) {
    if (wp === id) {
      wp = null;
      world.target = task().at || null;
      if (pin && world.target) pin.house = world.target;
    }
    fun.use(id);
    return;
  }
  const G = goalNow(),
    who = id === 'amparo*' ? GUIA : id;
  if (wp === id) {
    wp = null;
    world.target = task().at || null;
    if (pin) pin.house = world.target || pin.house;
  }
  if (G.k === 'go' && (G.l.at === id || id === 'amparo*')) {
    play(G.l.id);
    return;
  }
  if (G.k === 'juego' && G.j.at === id) {
    juega(G.j);
    return;
  }
  if (G.k === 'examen' && who === GUIA) {
    ES.examen(G.c.id, n => practica(G.c.id, n));
    return;
  }
  if (jobAt(id)) {
    play(jobAt(id).id);
    return;
  }
  let L, luego;
  const w = CAST[who] ? who : who === 'taller' ? 'walter' : Object.keys(HOME).find(k => HOME[k] === who);
  const dev = fun.devuelve(w);
  if (dev) ({ L, luego } = dev);
  else if (w === GUIA && ['seal', 'chat', 'go', 'juego'].includes(G.k))
    L = [
      [
        w,
        turno('r' + G.k, RECADO[G.k])
          .replace('{x}', G.k === 'chat' ? CAST[G.c.who].name : G.l ? placeName(G.l.at) : '')
          .replace(/(^|[.?!] )([a-zñáéíóú])/g, (_, a, b) => a + b.toUpperCase()),
      ],
    ];
  else if (w || CHARLA[who]) {
    const c = CHARLA[who] || CHARLA[w] || {},
      a = c[(next() || LEVELS.at(-1)).ch] || c[1] || ['Hola.'],
      q = w || Object.keys(HOME).find(k => HOME[k] === who);
    const t = turno(q, a);
    L = typeof t === 'string' ? [[q, t]] : t;
  } else L = [['narr', MIRAR[id] ? turno(id, MIRAR[id]) : 'Nada que ver aquí.']];
  if (who === 'cuadro') {
    save.gato = (save.gato || 0) + 1;
    store();
    if (save.gato >= 5) fun.ach('gato');
  }
  world.frozen = true;
  near(null);
  await (L.every(l => l[0] === 'narr') ? mira(who, L) : talk(L));
  world.frozen = false;
  luego?.();
  near(world.near);
}
const ICO = {
  seguir: '<path d="M8 5l12 7-12 7z" fill="currentColor"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  se: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
  estudio: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  misiones: '<path d="M5 3h14v18H5zM8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14.5 8.5H17M14.5 14.5H17"/>',
  libreta: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6"/>',
  movil: '<path d="M7 2h10v20H7zM10 19h4"/>',
  album: '<path d="M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15" cy="9" r="1.6"/>',
  radio: '<path d="M3 9h18v11H3zM6 9l11-6"/><circle cx="8.5" cy="14.5" r="2.5"/><path d="M14 13h4M14 16.5h4"/>',
  foto: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  salir: '<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>',
};
/** Menú: a la izquierda, cómo vas; a la derecha, todo lo que se puede abrir. */
function menu() {
  $('.modal')?.remove();
  snd.play.page();
  const T = task(),
    n = next(),
    hechas = LEVELS.filter(l => l.id in save.done).length,
    I = Object.keys(IDEAS),
    dom = I.filter(i => nivel(save.sabe, i) === 'dominada').length,
    lo = Object.keys(save.ach).length,
    c = CHAPTERS[(n || LEVELS.at(-1)).ch],
    barra = (t, a, b) => `<div class="ba"><span>${t}</span><b>${a}/${b}</b><i style="--p:${(a / b) * 100}%"></i></div>`,
    ficha = (k, t, p, tecla, cls = '') =>
      `<button class="${cls}" data-m="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg><span><b>${t}</b><small>${p}</small></span>${tecla ? `<kbd>${tecla}</kbd>` : ''}</button>`,
    m = el(
      `<div class="modal"><div class="sheet paper men"><button class="x" aria-label="Cerrar">×</button><aside><span class="dymo">${esc(c.rotulo)}</span><h2>${esc(save.name || 'Aprendiz')}</h2><p class="cap">${esc(c.title)}</p><div class="ah"><small>Ahora</small><b>${esc(T.t)}</b><p>${esc(T.p)}</p><button class="btn" data-m="seguir">Seguir jugando</button></div>${barra('Misiones', hechas, LEVELS.length)}${barra('Ideas dominadas', dom, I.length)}${barra('Logros', lo, fun.logros())}<p class="din"><i class="byt">01</i> ${bytes(save.sp)}</p></aside><div class="ops"><div class="gr">${ficha('mapa', 'Mapa', 'Dónde estás, qué hay cerca y viajar solo', 'M', 'gra az')}${ficha('se', 'Lo que ya sé', 'Fichas, fórmulas e inglés de lo que has aprendido', '', 'gra ro')}</div><h3 class="h3">Aprender</h3><div class="pe">${ficha('estudio', 'Modo estudio', 'Preguntas, tarjetas y averías')}${ficha('libreta', 'Libreta', 'Tus páginas y sus sellos', 'N')}${ficha('misiones', 'Misiones', 'Repetir una o ver qué viene')}</div><h3 class="h3">El pueblo</h3><div class="pe">${ficha('movil', 'Móvil', 'Mensajes y quién es quién', 'T')}${ficha('album', 'Álbum', 'Cromos, logros y bazar', 'C')}${ficha('radio', 'Radio', 'Cambiar de emisora', 'R')}${ficha('foto', 'Foto', 'Una postal del valle', 'P')}</div><div class="pi"><button class="btn pap" data-m="ajustes">Ajustes y partida</button><button class="btn pap" data-m="salir">Volver a la portada</button></div></div></div></div>`,
    );
  close(m);
  const F = {
    seguir: () => {},
    mapa: () => bigMap(),
    se: () => ES.chuleta(),
    estudio: () => ES.abre(),
    misiones: missions,
    libreta: () => notebook(),
    movil: () => phone(),
    album: () => fun.album(),
    radio: fun.radio,
    foto: fun.photo,
    ajustes: settings,
    salir: title,
  };
  m.querySelectorAll('[data-m]').forEach(b =>
    on(b, null, () => {
      m.remove();
      F[b.dataset.m]();
    }),
  );
}
function missions() {
  const m = el(
    `<div class="modal"><div class="sheet paper"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Misiones</span><div class="ms">${CAPS.map(
      c =>
        `<div><h3>${c.id} · ${c.title}</h3>${LEVELS.filter(l => l.ch === c.id)
          .map(
            l =>
              `<button data-l="${l.id}" ${open(l) ? '' : 'disabled'}><span>${esc(l.title)}</span><span style="white-space:nowrap">${l.id in save.done ? bolts(save.done[l.id]) : ''}</span></button>`,
          )
          .join('')}</div>`,
    ).join(
      '',
    )}<div><h3 style="color:var(--mute)">Lo que viene</h3>${PRONTO.map(([i, x]) => `<p class="pron">${i} · ${x}</p>`).join('')}</div></div></div></div>`,
  );
  close(m);
  m.querySelectorAll('[data-l]').forEach(b => on(b, null, () => play(b.dataset.l)));
}
const bolts = n => [1, 2, 3].map(i => `<i class="bolt ${i <= n ? 'on' : ''}"></i>`).join('');
const close = (m, f) => {
  const g = () => {
    m.remove();
    f?.();
  };
  const t0 = performance.now();
  on(m, '.x', g);
  // pulsar fuera cierra, salvo que sea el segundo clic del doble clic que la ha abierto
  m.addEventListener('pointerdown', e => {
    if (e.target === m && performance.now() - t0 > 400) g();
  });
  m.close = g;
};
function settings() {
  const m = el(
    `<div class="modal"><div class="sheet paper set" style="width:520px"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Ajustes</span><div style="height:10px"></div><label>Sonido<input type="checkbox" data-k="snd" ${save.snd ? 'checked' : ''}></label>${[
      ['m', 'Música'],
      ['a', 'Ambiente', 'Río, viento y motor'],
      ['f', 'Efectos'],
    ]
      .map(
        ([k, n, s]) =>
          `<label><span>${n}${s ? `<br><small>${s}</small>` : ''}</span><input type="range" min="0" max="100" step="5" data-v="${k}" aria-label="Volumen: ${n}" value="${k === 'm' && !save.mus ? 0 : Math.round(save.vol[k] * 100)}"></label>`,
      )
      .join(
        '',
      )}<label><span>Abrir todas las misiones<br><small>Para clase o para repasar un tema suelto</small></span><input type="checkbox" data-k="all" ${save.all ? 'checked' : ''}></label><div class="fich"><div><b>Tu partida</b><br><small>Se guarda sola en este navegador. Para seguir en otro ordenador, llévatela en un fichero.</small></div><div><button class="btn pap gu">Guardar en un fichero</button><button class="btn pap ab">Abrir un fichero</button></div></div><p style="color:var(--mute);margin:14px 0 0;font-size:16px">En el pueblo: pulsa Q y verás todas las teclas. En la mesa: H pista, Esc salir, rueda o + y − para acercarte, flechas para moverte, arrastra el fondo para girar y 0 para volver. También con los botones de abajo a la izquierda.</p></div></div>`,
  );
  close(m, () => {
    if ($('#hub')) hub();
  });
  on(m, '.gu', guardaPartida);
  on(m, '.ab', abrePartida);
  m.querySelectorAll('[data-k]').forEach(
    i =>
      (i.onchange = () => {
        save[i.dataset.k] = i.checked;
        store();
        snd.start();
        snd.setOn(save.snd);
      }),
  );
  m.querySelectorAll('[data-v]').forEach(i => {
    i.oninput = () => {
      const k = i.dataset.v;
      save.vol = { ...save.vol, [k]: i.value / 100 };
      if (k === 'm') save.mus = i.value > 0;
      snd.start();
      snd.setVol(save.vol);
      snd.setMusic(save.mus);
    };
    i.onchange = () => {
      store();
      if (i.dataset.v === 'f') snd.play.coin();
    };
  });
}

// ───── la partida en un fichero ─────
function guardaPartida() {
  const { nombre, texto } = aFichero(save),
    url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  if (!bajar(url, nombre)) {
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  toast(`Partida guardada en «${nombre}». Búscala en tus descargas.`, null, false, 6000);
}
function abrePartida() {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = '.json,application/json';
  i.onchange = async () => {
    const f = i.files[0];
    if (!f) return;
    const r = deFichero(await f.text().catch(() => ''));
    if (!r.ok) {
      snd.play.no();
      return toast(r.motivo, null, true, 6000);
    }
    const p = r.partida,
      n = Object.keys(p.done).length,
      quien = p.name ? `la partida de ${esc(p.name)}` : 'esta partida',
      carga = () => {
        save = p;
        store();
        for (const k of Object.keys(hub)) delete hub[k];
        snd.setOn(save.snd);
        snd.setVol(save.vol);
        snd.setMusic(save.mus);
        snd.station(save.st || 0);
        world.ride(null);
        fun.sync();
        document.querySelectorAll('.modal').forEach(x => x.remove());
        title();
        toast('Partida abierta.', null, false, 3500);
      };
    if (Object.keys(save.done).length)
      ask2(
        `¿Abrir ${quien} (${n} ${n === 1 ? 'misión hecha' : 'misiones hechas'})? Sustituye a la que hay ahora en este navegador.`,
        'Abrir',
        carga,
      );
    else carga();
  };
  i.click();
}

// ───── una misión ─────
let paused = false,
  run = 0,
  hintN = 0,
  tipLast = '';
async function play(id) {
  const l = level(id),
    me = ++run;
  L = l;
  world.endMode();
  snd.start();
  clearUi();
  save.helado = '';
  world.helado(null);
  world.vecino('julia', null);
  world.vecino('escuela', null);
  if (world.places[l.at].n) world.places[l.at].n.visible = true;
  const ch = CHAPTERS[l.ch],
    first = !l.job && LEVELS.find(x => x.ch === l.ch) === l;
  street();
  progreso(l.id);
  show('world');
  world.time(l.job ? dusk() : ch.noche ? 1 : 0);
  world.ride(null);
  if (!l.job) world.amparoAt(l.at === 'tren' ? GUIA : l.at);
  world.stand(l.at);
  world.look(l.at);
  world.cast(l.at, who(l.intro));
  paused = false;
  $('#fade').classList.add('o');
  const skip = el(
    '<button class="btn sec" id="skip" style="position:absolute;right:16px;top:16px;z-index:9">Saltar diálogo</button>',
  );
  let sk = false;
  on(skip, null, () => {
    sk = true;
    FAST = true;
    dlg?.go?.();
    dlg?.go?.();
  });
  if (first && l !== LEVELS[0]) {
    const t = el(
      `<div style="position:absolute;left:50%;top:12%;transform:translateX(-50%);text-align:center;pointer-events:none"><span class="dymo">${esc(ch.rotulo)}</span><div style="font:700 clamp(38px,6vw,72px)/1 var(--fc);margin-top:14px;text-shadow:0 3px 20px #000">${ch.title}</div></div>`,
    );
    snd.play.page();
    await wait(2100);
    t.remove();
  }
  const I = l.intro,
    k = I.length < 2 ? I.length : I.length - 1;
  await talk(I.slice(0, k));
  if (me !== run) {
    FAST = false;
    return;
  }
  await fade(() => {
    FAST = false;
    startBench(l);
    if (sk) FAST = true;
  });
  skip.remove();
  await talk(I.slice(k));
  FAST = false;
  if (me !== run) return;
  stage(me);
}
function startBench(l) {
  B = new Lab(l, save.inf);
  B.ready = false;
  hintN = 0;
  tipLast = '';
  l.stages?.[0]?.setup?.(B);
  B.guarda();
  B.on(event);
  view.load(B);
  show('bench');
  world.look(null);
  benchUi(true);
  safe();
  view.update(0.016);
}
function benchUi(vis) {
  for (const s of ['#work', '#tools', '#herr', '#tip', '#cam']) $(s)?.remove();
  PN.quita();
  closePop();
  if (!vis) return;
  const l = B.level;
  el('<div id="work" class="paper"></div>');
  const t = el(
    `<div id="tools">${l.practica ? '' : '<button class="btn hi">Pista</button>'}${l.manual ? '<button class="btn sec ma">Manual</button>' : ''}<button class="btn sec re" title="Volver al principio de este paso">Reiniciar</button><button class="btn sec out">Salir</button></div>`,
  );
  on(t, '.hi', hint);
  on(t, '.ma', () => manual(l.manual));
  on(t, '.re', () =>
    ask2('¿Volver al principio de este paso? Lo anterior se queda hecho.', 'Volver', () => {
      if (!B?.ready) return;
      const me = ++run,
        { fails, perdidas } = B;
      clearUi();
      fade(() => {
        B.retoma();
        Object.assign(B, { fails, perdidas });
        view.load(B);
        benchUi(true);
        safe();
        stage(me);
      });
    }),
  );
  on(t, '.out', () => {
    if (B?.done) return; // ya está hecha: falta un momento para la libreta
    run++;
    B = null;
    fade(() => hub(l.at || GUIA));
  });
  herramientas();
  camara();
  tip = el('<div id="tip" class="hide"></div>');
  work();
}
/** Controles de la vista, para quien no tiene rueda o no sabe que se puede arrastrar. */
const VISTA = {
  girar: ['Arrastrar gira la vista', '<path d="M5 12a7 5 0 1 0 3.5-4.4M5 5v4h4"/>'],
  mover: [
    'Arrastrar mueve la vista (o flechas y WASD)',
    '<path d="M12 4v16M4 12h16M9.5 6.5 12 4l2.5 2.5M9.5 17.5 12 20l2.5-2.5M6.5 9.5 4 12l2.5 2.5M17.5 9.5 20 12l-2.5 2.5"/>',
  ],
  planta: ['Ver desde arriba, y volver', '<rect x="5" y="5" width="14" height="14" rx="2"/><circle cx="12" cy="12" r="2.4"/>'],
  cerca: ['Acercar (+)', '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/>'],
  lejos: ['Alejar (−)', '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/>'],
  centro: [
    'Volver a la vista del principio (0)',
    '<path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/><circle cx="12" cy="12" r="2"/>',
  ],
};
function camara() {
  const c = el(
    `<div id="cam" role="toolbar" aria-label="Vista">${Object.entries(VISTA)
      .map(
        ([k, [t, d]]) =>
          `<button data-v="${k}" title="${t}" aria-label="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></button>`,
      )
      .join('')}</div>`,
  );
  const pinta = () =>
    ['girar', 'mover'].forEach(k => {
      const b = c.querySelector(`[data-v="${k}"]`),
        on = (view.modo || 'girar') === k;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  pinta();
  c.querySelectorAll('button').forEach(b => {
    const k = b.dataset.v;
    let t;
    const para = () => clearInterval(t);
    b.addEventListener('click', e => {
      if (e.detail) b.blur();
      if (k === 'girar' || k === 'mover') {
        view.modo = k;
        pinta();
      } else if (!b.ya) view.mueve(k);
      b.ya = false;
      snd.play.click();
    });
    // la lupa sigue mientras se mantiene pulsada
    if (k === 'cerca' || k === 'lejos') {
      b.addEventListener('pointerdown', () => {
        para();
        const t0 = performance.now();
        t = setInterval(() => {
          if (!b.isConnected) return para();
          if (performance.now() - t0 < 260) return;
          b.ya = true;
          view.mueve(k);
        }, 130);
      });
      for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, para);
    }
  });
}
/** Las mismas cosas, con el teclado. */
const TECLA_VISTA = {
  '+': 'cerca',
  '-': 'lejos',
  0: 'centro',
  q: 'giro-',
  e: 'giro+',
  arrowleft: 'izq',
  arrowright: 'der',
  arrowup: 'arr',
  arrowdown: 'aba',
  a: 'izq',
  d: 'der',
  w: 'arr',
  s: 'aba',
};
/** La fila de herramientas, abajo. Solo salen las que la misión necesita. */
const HER = {
  pulsera: [
    'Pulsera',
    '<path d="M8 20c0-8 24-8 24 0s-24 8-24 0z"/><path d="M31 22c8 2 4 12 12 12"/><rect x="16" y="11" width="9" height="7" rx="2" class="f"/>',
  ],
  PH2: [
    'Destornillador',
    '<rect x="5" y="16" width="17" height="9" rx="4" class="f"/><path d="M22 20.500h20"/><path d="M42 17v7"/>',
  ],
  llave: [
    'Llave de separadores',
    '<rect x="5" y="16" width="16" height="9" rx="4" class="f"/><path d="M21 20.500h14"/><path d="M35 15h7v11h-7z"/>',
  ],
  '6-32': ['Tornillo 6-32', '<path d="M14 9h20l-3 7H17z" class="f"/><path d="M19 16h10v17H19zM18 21h12M18 27h12"/>'],
  M3: ['Tornillo M3', '<path d="M16 9h16l-3 6H19z" class="f"/><path d="M21 15h6v19h-6zM20 19h8M20 23h8M20 27h8M20 31h8"/>'],
  pasta: [
    'Pasta térmica',
    '<rect x="13" y="15" width="21" height="11" rx="1" class="f"/><path d="M34 20.500h8M5 14v13M5 20.500h8"/>',
  ],
  alcohol: ['Alcohol y trapo', '<path d="M18 14h11v21H18zM21 8h5v6h-5z"/><path d="M18 22h11v13H18z" class="f"/>'],
};
function herramientas() {
  $('#herr')?.remove();
  const L = B?.level.herr;
  if (!L?.length) return;
  const e = B.eq,
    puesta = {
      pulsera: e?.pulsera,
      PH2: e?.mano === 'PH2',
      llave: e?.mano === 'llave',
      '6-32': B.rosca === '6-32',
      M3: B.rosca === 'M3',
    },
    h = el(
      `<div id="herr">${L.map(k => `<button data-h="${k}" class="${puesta[k] ? 'on' : ''}" aria-pressed="${!!puesta[k]}"><svg viewBox="0 0 48 42" aria-hidden="true">${HER[k][1]}</svg><span>${HER[k][0]}</span></button>`).join('')}</div>`,
    );
  h.querySelectorAll('[data-h]').forEach(b =>
    on(b, null, () => {
      if (!B?.ready) return;
      const k = b.dataset.h;
      if (k === 'pulsera') B.act(['pulsera', !e.pulsera]);
      else if (k === 'PH2' || k === 'llave') B.act(['mano', e.mano === k ? null : k]);
      else if (k === 'alcohol') B.act(['limpia']);
      else if (k === 'pasta') cantidades(b);
      else B.act(['rosca', k]);
    }),
  );
}
/** Al coger la pasta se elige cuánta. */
function cantidades(b) {
  if (pop) return closePop();
  const q = b.getBoundingClientRect();
  pop = el(
    `<div id="pop" class="paper" style="left:${q.left + q.width / 2}px;top:${q.top}px"><h3>¿Cuánta pasta?</h3><div class="cant">${[
      ['poca', 'Una pizca', 3],
      ['justa', 'Como un guisante', 6],
      ['mucha', 'Un buen montón', 12],
    ]
      .map(
        ([k, t, r]) =>
          `<button data-c="${k}"><svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="3" fill="#b9bdc4" stroke="#141c27" stroke-width="2"/><circle cx="20" cy="20" r="${r}" fill="#6b7078"/></svg>${t}</button>`,
      )
      .join('')}</div></div>`,
  );
  pop.querySelectorAll('[data-c]').forEach(c =>
    on(c, null, () => {
      closePop();
      if (B?.ready) B.act(['pasta', c.dataset.c]);
    }),
  );
}
/** Página del manual de la pieza, resumida con nuestras palabras. El vocabulario técnico va en inglés, como en los de verdad. */
function manual(k) {
  snd.play.page();
  const m = el(
    `<div class="modal"><div class="sheet paper man" style="width:${k.plano ? 900 : 560}px"><button class="x" aria-label="Cerrar">×</button><span class="dymo k">Quick reference</span><h2 style="margin-top:12px" lang="en">${esc(k.t)}</h2><div class="${k.plano ? 'cols2' : ''}"><div lang="en">${k.html}</div>${k.plano ? dibujo(k.plano.formato, k.plano) : ''}</div><p class="nota">Resumen para el juego, con el plano simplificado: en la placa de verdad hay más conectores y alguno cambia de sitio. El manual completo está en la web del fabricante: búscalo con el modelo exacto.</p></div></div>`,
  );
  close(m);
}
let tip;
/** Si el panel crece mientras se usa (la radio, un mensaje largo), la mesa se vuelve a encuadrar: nada de lo que hay que tocar puede quedar debajo. */
const alPanel = new ResizeObserver(() => where === 'bench' && safe());
function safe() {
  if (!view || !B) return;
  const pa = $('#panel');
  if (pa && !pa.vigila) {
    pa.vigila = 1;
    alPanel.observe(pa);
  }
  const l = Math.min(345, innerWidth * 0.36),
    b = dlg ? 190 : B.level.herr?.length ? 112 : 30,
    lado = { l, r: 16 + PN.ancho, t: PN.alto, b },
    pn = PN.ancho && $('#panel')?.getBoundingClientRect().bottom;
  // al lado del panel o, si el panel es bajo, debajo de él
  if (pn && pn < innerHeight * 0.55) view.setSafe(lado, { l, r: 16, t: pn + 10, b });
  else view.setSafe(lado);
}
/** Los fallos que quedan, siempre a la vista. */
const margen = () =>
  `<span class="mar" title="Te quedan ${MARGEN - B.fails} fallos. Al gastarlos se pierde la misión">${Array.from({ length: MARGEN }, (_, i) => `<i class="${i < MARGEN - B.fails ? 'on' : ''}"></i>`).join('')}</span>`;
function work(talking) {
  const w = $('#work');
  if (!w || !B) return;
  const l = B.level,
    s = talking ? null : B.cur;
  const old = l.stages
    .slice(0, B.stage)
    .map(q => `<li>${esc(q.goal)}</li>`)
    .join('');
  w.innerHTML = `<span class="dymo">${esc(l.title)}</span>${margen()}${old ? `<ul class="old">${old}</ul>` : ''}${s ? `<p class="g">${esc(s.goal)}</p>` : ''}${!old && l.why ? `<p class="why">${esc(l.why)}</p>` : ''}<div class="rows"></div>${s?.ask ? '<div class="askbox"></div>' : ''}`;
  rowsKey = '';
  if (s?.ask) askBox(w.querySelector('.askbox'), s.ask);
  if (s) PN.abre(B);
  else if (!s?.radio) PN.quita();
  safe();
}
/** Opciones en otro orden cada vez, con su número de verdad: no vale acordarse de «era la segunda». */
const mezcla = L =>
  L.map((o, i) => [Math.random(), o, i])
    .sort((a, b) => a[0] - b[0])
    .map(([, o, i]) => [o, i]);
function askBox(box, q) {
  if (q.busca) {
    box.innerHTML = `<div>${esc(q.q)}</div><div class="hueco"></div><div class="fb"></div>`;
    buscador(
      { esc, on },
      box.querySelector('.hueco'),
      q,
      v => {
        if (!B?.ready) return;
        const ok = B.answer(v);
        if (!ok) {
          snd.play.no();
          box.querySelector('.fb').textContent = 'No es lo que pone el fabricante. ¿Es el modelo exacto? ¿Es la línea que toca?';
        }
        return ok;
      },
      () => B?.act(['ficha']),
    );
  } else if (q.options) {
    box.innerHTML = `<div>${esc(q.q)}</div><div class="opts">${mezcla(q.options)
      .map(([o, i]) => `<button class="opt" data-i="${i}">${esc(o)}</button>`)
      .join('')}</div>`;
    box.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
        if (!B?.ready) return;
        const ok = B.answer(+b.dataset.i);
        b.classList.add(ok ? 'ok' : 'ko');
        if (!ok) {
          snd.play.no();
          b.disabled = true;
        }
      }),
    );
  } else {
    box.innerHTML = `<div>${esc(q.q)}</div><form class="in"><input inputmode="decimal" autocomplete="off" aria-label="Respuesta en ${esc(q.unit)}"><b>${esc(q.unit)}</b><button class="btn pap">OK</button></form><div class="fb"></div>`;
    box.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (!B?.ready) return;
      const i = box.querySelector('input'),
        n = readNum(i.value),
        g = typeof q.value === 'function' ? q.value(B) : q.value;
      if (isNaN(n)) return;
      if (!B.answer(i.value)) {
        snd.play.no();
        box.querySelector('.fb').textContent = [1000, 0.001].some(k => Math.abs(n * k - g) < g * 0.05)
          ? 'Las cifras están bien. Revisa la unidad: hay un «mil» de por medio.'
          : Math.abs(n - g) < g * 0.15
            ? 'Muy cerca. Mide otra vez y usa todos los decimales.'
            : 'No sale. Revisa las medidas o pide una pista.';
        i.select();
      } else i.blur();
    };
  }
}
let rowsKey = '';
function hudTick(dt) {
  const s = B.cur,
    rows = s?.hud && B.ready ? s.hud(B) : [],
    k = JSON.stringify(rows);
  if (k !== rowsKey) {
    rowsKey = k;
    const r = $('#work .rows');
    if (r) r.innerHTML = rows.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
  }
  if (s?.tip && B.ready && !dlg) {
    const t = s.tip(B);
    if (t && t !== tipLast) {
      tipT += dt;
      if (tipT > 1.6) {
        tipLast = t;
        tipT = 0;
        toast(t, GUIA, false, 11000);
      }
    } else tipT = 0;
  }
}
let tipT = 0;
async function stage(me) {
  const s = B.cur;
  if (!s) return;
  work();
  hintN = 0;
  view.ghost();
  // al volver a un paso, lo apostado sigue apostado
  if (s.predict && B.answers['p' + B.stage] === undefined)
    await new Promise(r => {
      const q = s.predict,
        p = el(
          `<div id="pred" class="paper"><span class="dymo b">¿Qué crees que pasará?</span><h3>${esc(q.q)}</h3><div class="opts">${mezcla(
            q.options,
          )
            .map(([o, i]) => `<button class="opt" data-i="${i}">${esc(o)}</button>`)
            .join('')}</div></div>`,
        );
      p.querySelectorAll('.opt').forEach(b =>
        on(b, null, () => {
          B?.predict(+b.dataset.i);
          p.remove();
          toast('Apostado. Ahora compruébalo.', null, false, 2600);
          r();
        }),
      );
    });
  if (me === run && B) B.ready = true;
}
/** Cómo suena cada acción. */
const SON = {
  pon: 'plug',
  asienta: 'clic2',
  quita: 'cut',
  enchufa: 'plug',
  on: 'click',
  off: 'click',
  pulsera: 'ui',
  mano: 'ui',
  rosca: 'ui',
  separador: 'giro',
  atornilla: 'tornillo',
  destornilla: 'tornillo',
  sacaplaca: 'cut',
  meteplaca: 'plug',
  palanca: 'palanca',
  gira: 'step',
  endereza: 'step',
  pasta: 'pasta',
  limpia: 'page',
  plastico: 'peel',
  disipador: 'plug',
  aprieta: 'tornillo',
  ventilador: 'clic2',
  marca: 'beep',
  choca: 'bonk',
  cambia: 'card',
  prueba: 'pasta',
  transmite: 'radio',
  pregunta: 'radio',
  pide: 'radio',
  manivela: 'reel',
};
async function event(type, d) {
  const P = snd.play;
  if (type === 'hecho') {
    P[SON[d.a[0]]]?.();
    view.ghost();
    if (['pulsera', 'mano', 'rosca'].includes(d.a[0])) herramientas();
    if (d.a[0] === 'marca') {
      PN.abre(B);
      safe();
    }
  } else if (type === 'no') {
    P.no();
    if (d.r.motivo === 'se-apaga') view.shake = 0.08;
    if (d.text) toast(d.text, d.r.motivo === 'se-apaga' ? null : GUIA, false, 5000);
  } else if (type === 'marca') {
    const m = $('#work .mar');
    if (m) {
      m.outerHTML = margen();
      $('#work .mar').classList.add('pum');
    }
    if (d.quedan === 1 && !dlg)
      setTimeout(() => B?.ready && toast('Un fallo más y toca empezar de nuevo. Para y piensa.', GUIA, true, 5000), 1800);
  } else if (type === 'perdida') {
    perdida(d);
  } else if (type === 'peligro') {
    P.no();
    view.shake = 0.12;
    toast(d.text, GUIA, true, 5000);
  } else if (type === 'stage') {
    const me = run,
      st = d.done,
      i = B.stage - 1,
      pr = st.predict && B.answers['p' + i];
    B.ready = false;
    P.ok();
    if (st.predict && !st.ask)
      toast(
        pr === st.predict.good
          ? 'Has acertado la apuesta.'
          : `Apostaste otra cosa: «${st.predict.options[pr]}». Ahora ya sabes por qué no.`,
        null,
        false,
        7000,
      );
    work(true);
    await wait(500);
    if (me !== run || !B) return; // ha salido en ese medio segundo
    // al repetir una misión perdida, lo ya oído no se repite
    if (!(visto[B.level.id] > i)) await talk(st.say || []);
    if (me !== run) return;
    visto[B.level.id] = Math.max(visto[B.level.id] || 0, i + 1);
    if (d.last) finish();
    else stage(me);
  }
}
function hint() {
  const s = B?.cur;
  if (!s || !B?.ready) return;
  B.hints++;
  if (hintN < s.hints.length) {
    toast(s.hints[hintN++], GUIA, false, 14000);
    return;
  }
  const a = B.siguiente();
  if (!a) {
    toast('Desde aquí se complica. Pulsa «Reiniciar» y vuelves al principio de este paso.', GUIA);
    return;
  }
  if (a[0] === 'a') {
    // la respuesta se da, pero cuesta; con un solo fallo de margen, no
    if (B.fails >= MARGEN - 1) return toast('Esta te toca a ti. ' + s.hints.at(-1), GUIA, false, 12000);
    B.fallo('tuntun', '');
  }
  view.ghost(a);
  toast(
    a[0] === 'a'
      ? `Es esta, pero te cuesta un fallo: «${s.ask.options ? s.ask.options[s.ask.good] : num(typeof s.ask.value === 'function' ? s.ask.value(B) : s.ask.value) + ' ' + s.ask.unit}».`
      : B.accion(a[0]).t(B, ...a.slice(1)),
    GUIA,
    false,
    12000,
  );
}
const num = x => fmt(x, Number.isInteger(x) ? 0 : 2);
async function finish() {
  if (B.level.taller) return finTaller();
  const l = B.level,
    st = B.stars(),
    f = B.fails,
    h = B.hints,
    me = run;
  await epilogue(l);
  if (me === run) done(l, st, f, h);
}
/** Hasta qué etapa se ha llegado ya en cada misión. */
const visto = {};
/** Misión perdida: rótulo, qué ha pasado, lo que hay que saber y una pregunta. Sin contestarla bien no se vuelve a la mesa. */
async function perdida({ titulo, texto, idea }) {
  const me = ++run,
    l = B.level,
    multa = Math.min(64, save.sp);
  save.sp -= multa;
  store();
  view.shake = 0.35;
  view.ghost();
  PN.quita();
  closePop();
  $('#toast')?.remove();
  $('#pred')?.remove();
  snd.play.perdida();
  document.body.classList.add('perdida');
  const c = el(`<div id="perd"><b>${esc(titulo)}</b></div>`);
  await wait(2300);
  c.remove();
  if (me !== run) return document.body.classList.remove('perdida');
  const I = IDEAS[idea],
    m = el(
      `<div class="modal"><div class="sheet paper perd"><span class="dymo">Misión perdida</span><h2>${esc(texto)}</h2><div class="two"><div class="apuntes"><h3 class="h3">Lo que hay que saber</h3><b>${esc(I.t)}</b><div>${I.html}</div><div class="ojo"><b>OJO</b> ${esc(I.ojo)}</div></div><div><h3 class="h3">Para volver a la mesa</h3>${l.taller ? '' : '<p class="nota">Contesta bien y sigues desde el paso en el que has fallado, con dos fallos de margen.</p>'}<div class="hueco"></div><div class="pie"></div>${multa ? `<p class="nota">Reme te descuenta ${bytes(multa)} por el susto.</p>` : ''}<button class="lk sal">Dejarlo por ahora</button></div></div></div></div>`,
    ),
    fuera = () => {
      m.remove();
      document.body.classList.remove('perdida');
    },
    pide = () => {
      const q = elige(rng(save.seed + exN++ * 7919 + Object.keys(save.sabe).length), [idea], save.sabe, { tipoAntes: exTipo }),
        pie = m.querySelector('.pie');
      exTipo = q.tipo;
      pie.innerHTML = '';
      pinta({ esc, on, snd }, m.querySelector('.hueco'), q, r => {
        apunta(save.sabe, q, r.ok);
        store();
        on(
          el(
            `<button class="btn ${r.ok ? 'rein' : 'pap otra'}">${r.ok ? (l.taller ? 'Probar con otra avería' : 'Volver a la mesa') : 'Otra pregunta'}</button>`,
            pie,
          ),
          null,
          () => {
            if (!r.ok) return pide();
            if (l.taller) {
              fuera();
              return taller(l.practica ? [l.practica.ch] : CAPS.map(c => c.id).filter(c => ideasAbiertas(c)), l.practica);
            }
            const yo = ++run;
            fade(() => {
              fuera();
              clearUi();
              paused = false;
              B.retoma();
              view.load(B);
              benchUi(true);
              safe();
              stage(yo);
            });
          },
        );
      });
    };
  on(m, '.sal', () => {
    run++;
    B = null;
    fade(() => {
      fuera();
      hub(l.at || GUIA);
    });
  });
  on(el('<button class="btn sinm">Ya lo sé: contestar sin mirar</button>', m.querySelector('.pie')), null, () => {
    m.querySelector('.apuntes').classList.add('tapa');
    pide();
  });
}
const ideasAbiertas = c => save.all || !next() || c <= next().ch;
/** Taller libre y práctica del examen: una avería sola, sin historia. */
function taller(caps, prac) {
  const l = averia(rng(save.seed + performance.now()), caps, !!prac);
  if (prac) Object.assign(l, { practica: prac, title: 'Práctica del examen' });
  const me = ++run;
  L = l;
  world.endMode();
  fade(() => {
    clearUi();
    paused = false;
    startBench(l);
    stage(me);
  });
}
const practica = (ch, nota) => taller([ch], { ch, nota });
async function finTaller() {
  const l = B.level,
    p = l.practica,
    fin = LEVELS.at(-1).ch;
  paused = true;
  benchUi(false);
  snd.play.win();
  $('#toast')?.remove();
  if (p) {
    save.exa[p.ch] = Math.max(p.nota, save.exa[p.ch] || 0);
    fun.earn(1024 * p.ch, true);
  } else fun.earn(64, true);
  store();
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:560px"><span class="dymo g">${p ? `Capítulo ${p.ch} aprobado` : 'Arreglado'}</span><h2>${p ? `${p.nota} de 10, y la práctica` : l.fin || 'Funciona'}</h2><p>${esc(l.era)}</p>${p ? `<p>${['', 'Reme guarda el examen en una carpeta. En la tapa pone tu nombre. Ya lo ponía antes de empezar.', 'Reme no dice nada. Saca el destornillador prestado, lo mira, y lo deja en tu lado de la mesa.'][p.ch] || ''}</p>` : ''}<p><b>+${bytes(p ? 1024 * p.ch : 64)}</b></p><div class="pie">${p ? '<button class="btn go">Seguir</button>' : '<button class="btn ot">Otra avería</button><button class="btn pap go">Volver al pueblo</button>'}</div></div></div>`,
  );
  on(m, '.ot', () => {
    m.remove();
    ES.taller();
  });
  on(m, '.go', async () => {
    run++;
    B = null;
    await fade(() => hub(GUIA));
    if (p && p.ch === fin) party();
  });
}
/** Lo que ocurre en la calle después de la misión. */
async function epilogue(l) {
  if (!l.end) return;
  await wait(700);
  await fade(() => {
    benchUi(false);
    show('world');
    world.look(l.at);
    world.stand(l.at);
    world.cast(l.at, [...new Set([...who(l.end), ...who(l.intro)])], { quick: true });
    street();
    $('#toast')?.remove();
  });
  await talk(l.end);
  if (l.id === '2.3' && !(l.id in save.done))
    toast('Ya tienes caña. En el embarcadero de pesca, pasado el muelle, puedes estrenarla cuando quieras.', null, false, 9000);
}
/** Para seguir por cuenta propia: qué escribir en un buscador. */
const masWeb = l =>
  l.web
    ? `<p class="web">Para ver más, busca: <a href="${enlace({ busca: l.web })}" target="_blank" rel="noopener noreferrer">${esc(l.web)}</a></p>`
    : '';
function done(l, st) {
  {
    const nw = l.job ? !(l.id in save.jobs) : !(l.id in save.done);
    if (nw) fun.earn(256 + st * 256, true);
  }
  if (l.informe) save.inf[l.informe] = B.linea;
  save.done[l.id] = Math.max(st, save.done[l.id] || 0);
  store();
  snd.play.win();
  $('#toast')?.remove();
  view.ghost();
  paused = true;
  benchUi(false);
  const k = l.learn;
  const m = el(
    `<div class="modal"><div class="sheet paper" id="res"><div class="two"><div class="apuntes"><span class="dymo g">Misión cumplida</span> <span class="st">${bolts(st)}</span>${l.clue ? `<div class="clue"><b>Lo que has descubierto</b>${esc(l.clue.t)}</div>` : ''}<h2>${esc(k.t)}</h2><div><span class="formula">${esc(k.f)}</span></div><div>${k.html}</div><div class="ojo"><b>OJO</b> ${esc(k.ojo)}</div><div class="real"><b>EN LA VIDA REAL</b> ${esc(l.real)}</div>${masWeb(l)}</div><div><span class="dymo k">Tu libreta</span><p style="margin:10px 0 0">${CAST[GUIA].name} no sigue hasta que lo tengas apuntado. Resuelve esto con lo que acabas de ver.</p><div class="ex"></div><button class="btn go" style="margin-top:16px" ${save.seals[l.id] ? '' : 'disabled'}>Seguir</button></div></div></div></div>`,
  );
  exercise(m.querySelector('.ex'), l.id, () => {
    m.querySelector('.go').disabled = false;
  });
  on(m, '.go', async () => {
    run++;
    B = null;
    const j = juego();
    await fade(() => hub(l.at));
    if (j && j.at === l.at) juega(j);
  });
}
/** Juego de la historia: se juega una vez y se sigue, salga como salga. */
async function juega(j) {
  world.target = null;
  $('.pin')?.remove();
  const me = ++run,
    marca = await juegos[j.id]();
  if (me !== run || marca === null) return $('#hub') || hub(j.at);
  const nuevo = !save.jg[j.id];
  save.jg[j.id] = Math.max(1, Math.round(marca), save.jg[j.id] || 0);
  if (nuevo) fun.earn(512, true);
  if (j.id === 'gallinas' && nuevo) save.mono = 1;
  store();
  hub(j.at);
  if (!nuevo) return;
  world.frozen = true;
  await talk(juegos.despues[j.id](marca));
  world.frozen = false;
  if (where === 'world') hub();
}

// ───── gestos del laboratorio ─────
let pop = null;
function closePop() {
  pop?.remove();
  pop = null;
}
const CB = {
  down() {
    closePop();
    tip?.classList.add('hide');
  },
  act: a => !!B?.ready && B.act(a),
  nada(id) {
    const p = id && B?.eq?.pieza(id);
    toast(
      !p
        ? 'Ahí no hay nada que hacer ahora.'
        : p.en
          ? 'Ya está en su sitio. Si quieres sacar la pieza, arrástrala fuera.'
          : 'Arrástrala hasta su sitio.',
      null,
      false,
      2400,
    );
  },
  hover(t, x, y) {
    if (!tip?.isConnected || where !== 'bench') return;
    tip.classList.toggle('hide', !t);
    if (t) {
      tip.textContent = t;
      tip.style.left = Math.min(x, innerWidth - 250) + 'px';
      tip.style.top = Math.min(y, innerHeight - 60) + 'px';
    }
  },
};

// ───── libreta ─────
function notebook(id) {
  $('.modal')?.remove();
  snd.play.page();
  id ||= unsealed()?.id || 'caso';
  const ok = l => l.id in save.done || save.all;
  const m = el(
    `<div class="modal"><div class="sheet paper"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Libreta de ${esc(save.name || 'aprendiz')}</span><div class="nb" style="margin-top:14px"><ol><li><button data-l="caso" class="case ${id === 'caso' ? 'on' : ''}"><b>La historia</b></button></li>${CAPS.map(
      c =>
        `<li class="h">${c.title}</li>` +
        LEVELS.filter(l => l.ch === c.id)
          .map(
            l =>
              `<li><button data-l="${l.id}" class="${l.id === id ? 'on' : ''}" ${ok(l) ? '' : 'disabled'}><span>${ok(l) ? esc(l.learn.t) : '· · ·'}</span><span>${save.seals[l.id] ? '✓' : ok(l) ? '<b style="color:var(--red)">pendiente</b>' : ''}</span></button></li>`,
          )
          .join(''),
    ).join('')}</ol><div class="pg"></div></div></div></div>`,
  );
  close(m, () => {
    if ($('#hub')) hub();
  });
  m.querySelectorAll('[data-l]').forEach(b =>
    on(b, null, () => {
      m.querySelector('.on')?.classList.remove('on');
      b.classList.add('on');
      page(b.dataset.l);
    }),
  );
  const pg = m.querySelector('.pg');
  const page = id => {
    pg.scrollTop = 0;
    if (id === 'caso') {
      casePage(pg);
      return;
    }
    const l = level(id),
      k = l.learn;
    pg.innerHTML = `<div class="apuntes"><h2 style="margin-top:0">${esc(k.t)}</h2><span class="formula">${esc(k.f)}</span><div>${k.html}</div><div class="ojo"><b>OJO</b> ${esc(k.ojo)}</div><div class="real"><b>EN LA VIDA REAL</b> ${esc(l.real)}</div>${masWeb(l)}</div><div class="ex"></div>`;
    exercise(pg.querySelector('.ex'), id);
  };
  page(id);
  m.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
}
/** Primera página: por qué estás aquí y lo que has ido descubriendo. */
function casePage(pg) {
  const cl = LEVELS.filter(l => l.clue && l.id in save.done),
    n = next();
  pg.innerHTML = `<h2 style="margin-top:0">${esc(JUEGO)}</h2>${n ? `<p style="margin:4px 0 12px"><b>Ahora:</b> ${esc(n.why)}</p>` : ''}<p style="margin:14px 0 4px;color:var(--mute)">Lo que has descubierto:</p><ol class="cl2">${cl.map(l => `<li>${esc(l.clue.t)}</li>`).join('') || '<li>Todavía nada.</li>'}</ol>`;
}
let exN = 0,
  exTipo = '';
/** Ejercicio de la libreta. Para sellar la página hacen falta dos bien seguidas: con una se puede acertar por suerte. */
const SEGUIDAS = 2;
function exercise(box, id, done, racha = 0, tapado = !!save.seals[id]) {
  const ap = box.closest('.sheet')?.querySelector('.apuntes');
  // primero se lee; para sellar, se contesta con los apuntes tapados
  if (!tapado) {
    ap?.classList.remove('tapa');
    box.innerHTML =
      '<b>Léelo antes de seguir</b><p class="nota">Al contestar, los apuntes se tapan. Dos bien seguidas y la página queda sellada.</p><button class="btn sinm">Contestar sin mirar</button>';
    on(box, '.sinm', () => exercise(box, id, done, 0, true));
    return;
  }
  if (!save.seals[id]) ap?.classList.add('tapa');
  const q = elige(rng(save.seed + exN++ * 7919 + id.charCodeAt(0) * 131 + id.charCodeAt(2) * 17), level(id).ideas, save.sabe, {
      tipoAntes: exTipo,
    }),
    seal = () => (save.seals[id] ? '<span class="seal">SELLADA</span>' : ''),
    puntos = n =>
      `<span class="puntos">${Array.from({ length: SEGUIDAS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  exTipo = q.tipo;
  box.innerHTML = `${seal()}<b>${save.seals[id] ? 'Página sellada. Otro más, si quieres' : 'Dos bien seguidas sellan la página'}</b>${save.seals[id] ? '' : puntos(racha)}<div class="hueco"></div><div class="pie"></div>`;
  pinta(
    { esc, on, snd },
    box.querySelector('.hueco'),
    q,
    r => {
      apunta(save.sabe, q, r.ok);
      racha = r.ok ? racha + 1 : 0;
      const p = box.querySelector('.puntos');
      if (p) p.outerHTML = puntos(racha);
      if (racha >= SEGUIDAS && !save.seals[id]) {
        save.seals[id] = 1;
        box.insertAdjacentHTML('afterbegin', seal());
        ap?.classList.remove('tapa');
      }
      store();
      if (save.seals[id]) done?.();
      const b = el(
        `<button class="btn pap otra">${save.seals[id] ? 'Otra' : r.ok ? 'La segunda' : 'Volver a empezar la racha'}</button>`,
        box.querySelector('.pie'),
      );
      on(b, null, () => exercise(box, id, done, racha, true));
      if (!save.seals[id] && !r.ok)
        on(el('<button class="btn pap leer">Volver a leer</button>', box.querySelector('.pie')), null, () =>
          exercise(box, id, done),
        );
    },
    { otra: true, foco: false },
  );
}

// ───── móvil ─────
const chatSt = c =>
  save.chats[c.id] === 'ok' || c.before in save.done ? 'ok' : goalNow().k === 'chat' && goalNow().c === c ? 'new' : null;
const conoce = w => (CONOCES[w] || '99') in save.done || save.all || CHATS.some(c => c.who === w && chatSt(c));
function phone(who) {
  $('.modal')?.remove();
  snd.play.ui();
  const m = el('<div class="modal"><div class="phone"><div></div></div></div>'),
    d = m.querySelector('.phone>div'),
    out = () => {
      m.remove();
      if ($('#hub')) hub();
    };
  const t0 = performance.now();
  m.addEventListener('pointerdown', e => {
    if (e.target === m && performance.now() - t0 > 400) out();
  });
  m.close = out;
  const by = w => CHATS.filter(c => c.who === w && chatSt(c)),
    cab = k =>
      `<header>Móvil<button class="x" aria-label="Cerrar">×</button></header><nav><button data-n="m" class="${k === 'm' ? 'on' : ''}">Mensajes</button><button data-n="g" class="${k === 'g' ? 'on' : ''}">Gente</button></nav>`,
    pon = () => {
      on(d, '.x', out);
      on(d, '[data-n="m"]', list);
      on(d, '[data-n="g"]', gente);
    };
  const list = () => {
    const ws = Object.keys(CAST)
      .filter(w => by(w).length)
      .sort((a, b) => CHATS.indexOf(by(b).at(-1)) - CHATS.indexOf(by(a).at(-1)));
    d.innerHTML = `${cab('m')}<div class="cl">${
      ws
        .map(w => {
          const c = by(w).at(-1),
            nw = chatSt(c) === 'new';
          return `<button data-w="${w}"><img src="${FACE[w]}" alt=""><span><b>${CAST[w].name}</b><small>${esc(nw ? c.text.at(-1) : c.bye)}</small></span>${nw ? '<span class="bdg">1</span>' : ''}</button>`;
        })
        .join('') || '<p style="padding:20px">Todavía no tienes mensajes.</p>'
    }</div>`;
    pon();
    d.querySelectorAll('[data-w]').forEach(b => on(b, null, () => chat(b.dataset.w)));
  };
  // la agenda: lo que has ido sabiendo de cada cual
  const gente = () => {
    const G = Object.keys(CAST).filter(w => CONOCES[w]),
      S0 = G.filter(conoce);
    d.innerHTML = `${cab('g')}<div class="cl">${S0.map(w => `<button data-w="${w}"><img src="${FACE[w]}" alt=""><span><b>${CAST[w].name}</b><small>${esc(CAST[w].role)}</small></span></button>`).join('') || '<p style="padding:20px">Aún no conoces a nadie. Dales tiempo.</p>'}${S0.length && S0.length < G.length ? `<p class="faltan">Te faltan ${G.length - S0.length} por conocer. De momento.</p>` : ''}</div>`;
    pon();
    d.querySelectorAll('[data-w]').forEach(b => on(b, null, () => carta(b.dataset.w)));
  };
  const carta = w => {
    const c = CAST[w];
    d.innerHTML = `<header><button class="bk" aria-label="Volver">‹</button>${c.name}<button class="x" aria-label="Cerrar">×</button></header><div class="cl carta"><img src="${FACE[w]}" alt=""><h3>${c.name}</h3><small>${esc(c.role)}</small><dl><dt>Su cosa</dt><dd>${esc(c.hace)}</dd><dt>Dónde</dt><dd>${esc(c.vive)}</dd></dl><p>${esc(c.uno)}</p>${(c.juego ? c.juego in save.jg : c.tras in save.done) ? `<p>${esc(c.dos)}</p>` : ''}</div>`;
    on(d, '.x', out);
    on(d, '.bk', gente);
  };
  const chat = w => {
    const cs = by(w),
      P = cs.find(c => chatSt(c) === 'new');
    d.innerHTML = `<header><button class="bk" aria-label="Volver">‹</button><img src="${FACE[w]}" alt="">${CAST[w].name}<button class="x" aria-label="Cerrar">×</button></header><div class="msgs">${cs.map(c => c.text.map(t => `<div class="bb">${esc(t)}</div>`).join('') + (c === P ? '' : (save.dicho?.[c.id] || []).map((t, i) => `<div class="bb ${i ? 'me' : ''}">${esc(t)}</div>`).join('') + `<div class="bb">${esc(c.bye)}</div>`)).join('')}</div><div class="rep"></div>`;
    const ms = d.querySelector('.msgs'),
      rp = d.querySelector('.rep');
    ms.scrollTop = 1e6;
    on(d, '.x', out);
    on(d, '.bk', list);
    if (!P) {
      rp.innerHTML = '<span style="color:#4c463b">No hay nada pendiente.</span>';
      return;
    }
    const add = (t, me) => {
        ms.insertAdjacentHTML('beforeend', `<div class="bb ${me ? 'me' : ''}">${t}</div>`);
        ms.scrollTop = 1e6;
        snd.play.msg();
      },
      later = (f, t) => setTimeout(f, FAST ? 0 : t);
    let k = 0,
      faltan = 1;
    const pide = () => {
      const q = elige(rng(save.seed + exN++ * 7919 + P.id.charCodeAt(2) * 131), P.ideas, save.sabe, { tipoAntes: exTipo });
      exTipo = q.tipo;
      rp.innerHTML = '<div class="hueco"></div><div class="pie"></div><button class="lk">Consultar la libreta</button>';
      on(rp, '.lk', () => {
        const L = LEVELS.filter(l => l.id in save.done).at(-1);
        notebook(L ? L.id : 'caso');
      });
      pinta(
        { esc, on, snd },
        rp.querySelector('.hueco'),
        q,
        r => {
          apunta(save.sabe, q, r.ok);
          k++;
          const pie = rp.querySelector('.pie');
          faltan = r.ok ? faltan - 1 : 2;
          if (r.ok && faltan > 0) {
            later(() => add('Ahora sí. Dime otra, que la de antes me ha dejado con dudas.'), 500);
            on(el('<button class="btn otra" style="width:100%">Contestar otra</button>', pie), null, pide);
          } else if (r.ok) {
            save.chats[P.id] = 'ok';
            (save.dicho ||= {})[P.id] = [q.q, q.tipo === 'P' ? 'Aquí (y le mandas la foto del plano).' : buena(q)];
            if (k === 1) save.first[P.id] = 1;
            rp.querySelector('.lk').remove();
            later(() => add(esc(P.bye)), 700);
            on(el('<button class="btn ok2" style="width:100%">Seguir</button>', pie), null, out);
          } else {
            later(() => add('Mmm, no me cuadra. ¿Lo miras en la libreta y me dices otra cosa?'), 500);
            on(el('<button class="btn otra" style="width:100%">Volver a intentarlo</button>', pie), null, pide);
          }
          store();
          ms.scrollTop = 1e6;
        },
        { otra: true, foco: false },
      );
      ms.scrollTop = 1e6;
    };
    pide();
  };
  who ? chat(who) : list();
}

/** Descarga dentro del visor de Claude, si lo hay. Fuera de él devuelve false y se usa el enlace de siempre. */
let DL = null;
window.claude
  ?.use?.('downloads')
  .then(d => {
    DL = d;
  })
  .catch(() => {});
function bajar(url, filename) {
  if (!DL) return false;
  fetch(url)
    .then(r => r.blob())
    .then(data => DL.save({ filename, data }))
    .catch(() => toast('No se ha guardado. Prueba con el botón derecho sobre la imagen.', null, true, 4000));
  return true;
}

// ───── arranque ─────
addEventListener('keydown', e => {
  // Ctrl+R, Ctrl+P y compañía son del navegador
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target.tagName === 'INPUT' && e.key !== 'Escape') || fading || fun?.busy() === 'arcade') return;
  const k = e.key;
  if (where === 'bench' && !dlg && !$('.modal') && TECLA_VISTA[k.toLowerCase()]) {
    e.preventDefault();
    return view.mueve(TECLA_VISTA[k.toLowerCase()]);
  }
  if (e.repeat && k !== 'Enter' && k !== ' ') return;
  if ((k === ' ' || k === 'Enter') && dlg && !e.target.closest?.('button')) {
    e.preventDefault();
    dlg.go?.();
  } else if (k === 'Escape') {
    const m = $('.modal');
    // con una ventana abierta, Escape es para ella: nunca para lo que hay detrás
    if (m) (m.querySelector('.x') || m.querySelector('.n') || m.querySelector('.sal'))?.click();
    else if (pop) closePop();
    else if (world?.mode?.can?.()) world.mode.exit();
    else if ($('#hub') && !dlg && !fading && !world.frozen && !fun.busy()) menu();
    else $('#tools .out')?.click();
  } else if (/^[mqc]$/i.test(k) && $('.modal') && $('#hub') && !dlg) $('.modal .x')?.click();
  else if ($('#hub') && !$('.modal') && !dlg && !world.frozen && !fun.busy() && /^[etnbmqcrph]$/i.test(k)) {
    e.preventDefault();
    const c = k.toLowerCase();
    if (c === 'e') use(world.near);
    else if (c === 't') phone();
    else if (c === 'n') notebook();
    else if (c === 'b') cycleRide();
    else if (c === 'm') bigMap();
    else if (c === 'q') quests();
    else if (c === 'c') fun.album();
    else if (c === 'r') fun.radio();
    else if (c === 'p') fun.photo();
    else if (c === 'h') fun.horn();
  } else if (/^h$/i.test(k) && where === 'bench') $('#tools .hi')?.click();
});
addEventListener('resize', resize);
/** Solo ordenador: hace falta teclado y sitio en pantalla. */
const movil = () =>
  !window.__cdwtest &&
  (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(navigator.userAgent) ||
    (/Mac/.test(navigator.platform || navigator.userAgent) && navigator.maxTouchPoints > 1) ||
    !matchMedia('(any-pointer:fine)').matches);
const aviso = (t, p) => {
  const n = document.createElement('div');
  n.id = 'pc';
  n.innerHTML = `<div class="paper"><span class="dymo">${esc(JUEGO)}</span><svg viewBox="0 0 220 130" aria-hidden="true"><rect x="38" y="10" width="144" height="88" rx="8" fill="#22303f"/><rect x="47" y="19" width="126" height="70" rx="3" fill="#ffc06a"/><path d="M118 27L92 58h15l-9 24 30-33h-16z" fill="#141c27"/><path d="M20 102h180l12 16H8z" fill="#22303f"/></svg><h2>${t}</h2><p>${p}</p></div>`;
  document.body.append(n);
  return n;
};
let chico;
function tamano() {
  const no = !window.__cdwtest && (innerWidth < 900 || innerHeight < 480);
  if (no && !chico)
    chico = aviso(
      'Haz la ventana más grande',
      'El pueblo no cabe aquí. Agranda la ventana o ponla a pantalla completa y sigues donde estabas.',
    );
  else if (!no && chico) {
    chico.remove();
    chico = null;
  }
}
(async () => {
  if (movil()) {
    aviso(
      'Este juego es para ordenador',
      'Hacen falta teclado y ratón (o el panel táctil de un portátil). Abre esta misma página en un ordenador.',
    );
    document.body.dataset.ready = 'movil';
    document.getElementById('carga')?.remove();
    return;
  }
  await Promise.all(
    [
      '500 20px Barlow',
      '600 20px Barlow',
      '700 20px Barlow',
      '600 20px "Barlow Condensed"',
      '700 20px "Barlow Condensed"',
      '20px DSEG',
    ].map(f => document.fonts.load(f).catch(() => {})),
  );
  snd.setOn(save.snd);
  snd.setVol(save.vol);
  snd.setMusic(save.mus);
  FACE = portraits(R, env);
  const gorros = new Map(),
    fotoGorro = v => gorros.get(v) || gorros.set(v, bodegon(R, env, world.sombrero(v))).get(v);
  world = new World(env, gl);
  escena(world);
  view = new Mesa(env, gl, CB);
  PN = paneles({ el, on, esc, snd, dice: t => toast(t, null, false, 5200) });
  ES = estudio({
    $,
    el,
    on,
    esc,
    close,
    snd,
    store,
    save: () => save,
    caps: () => {
      const n = next();
      return CAPS.map(c => c.id).filter(c => save.all || !n || c <= n.ch);
    },
    sabidas: () =>
      (save.all ? LEVELS : LEVELS.filter(l => l.id in save.done)).map(l => ({
        id: l.id,
        t: l.title,
        ch: l.ch,
        f: l.learn,
        ideas: l.ideas,
      })),
    taller,
    vuelve: () => {
      if ($('#hub')) hub();
    },
  });
  fun = makeFun({
    $,
    el,
    on,
    esc,
    close,
    toast,
    snd,
    world,
    store,
    ended,
    talk,
    mira,
    plano,
    fade,
    draw,
    save: () => save,
    fast: () => FAST,
    bajar,
    bocadillo,
    frag: h => {
      const t = document.createElement('template');
      t.innerHTML = h;
      return t.content.firstElementChild;
    },
    cara: w => FACE[w],
    fotoGorro,
    refresh: () => {
      if ($('#hub') && where === 'world') {
        near(null);
        near(world.near);
        rideBtn();
      }
    },
  });
  juegos = makeJuegos({ $, el, on, snd, world, toast, fast: () => FAST, busy: fun.setBusy, arcade: fun.arcade });
  world.cb = {
    tunel: b =>
      fade(() => {
        world.sale(b);
        fun.ach('tunel');
        if (!save.seen.tunel) {
          save.seen.tunel = 1;
          store();
          toast(
            'Entras por una punta del valle y sales por la otra. Radia dice que es un atajo. Nadie ha preguntado más.',
            null,
            false,
            7000,
          );
        }
      }),
    near,
    use,
    step: () => snd.play.step(),
    jump: () => snd.play.jump(),
    land: fun.land,
    spark: fun.spark,
    card: fun.card,
    goal: fun.goal,
    mode: fun.mode,
    depart: fun.depart,
    noria: () => fun.ach('noria'),
    isla: () => fun.ach('isla'),
    ovni: () => {
      fun.ach('ovni');
      snd.play.ovni();
    },
    arrive: fun.arrive,
    sfx: (k, v) => snd.play[k]?.(v),
  };
  fun.sync();
  snd.station(save.st || 0);
  resize();
  tamano();
  addEventListener('resize', tamano);
  title();
  requestAnimationFrame(frame);
  $('#fade').classList.add('o');
  fotoMapa();
  window.__cdw = {
    ART,
    RACES,
    averia,
    rng,
    ACH,
    epilogue,
    irA,
    MD,
    TR,
    THREE,
    get FACE() {
      return FACE;
    },
    party,
    fun,
    FUN,
    near,
    routeTo,
    arrival,
    JOBS,
    bigMap,
    quests,
    cycleRide,
    openJobs,
    goalNow,
    use,
    CHATS,
    get B() {
      return B;
    },
    view,
    world,
    get save() {
      return save;
    },
    LEVELS,
    play,
    title,
    hub,
    startBench,
    stage,
    notebook,
    phone,
    ES,
    PN,
    juegos,
    juega,
    store,
    missions,
    tick,
    draw,
    show,
    clearUi,
    level,
    setSave(s) {
      Object.assign(save, s);
    },
    fast(v) {
      FAST = v;
    },
    comp,
    R,
  };
  document.body.dataset.ready = 1;
  document.getElementById('carga')?.remove();
})();
