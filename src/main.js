// Une todo: estados del juego, historia, interfaz, guardado y bucle de dibujo.
import * as hueco from './hueco.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Lab } from './lab.js';
import { LabView } from './labview.js';
import { World } from './world.js';
import { portraits } from './bust.js';
import { LEVELS, CHAPTERS, CAST } from './levels.js';
import { EXERCISES, CHATS, rng } from './extras.js';
import { nueva, lee, aFichero, deFichero } from './partida.js';
import { GUIA, PORTADA, LLEGADA, FINAL, CHARLA, MIRAR } from './story.js';
import { JUEGO, CLAVE } from './config.js';
import { fmt, readNum, clamp, bytes } from './util.js';
import * as snd from './audio.js';
import { JOBS } from './jobs.js';
import { nameOf, shortOf, routeTo, BUILDINGS, SPOTS, FUN } from './town.js';
import * as TR from './terrain.js';
import { land, RIVER } from './terrain.js';
import { ACH, makeFun } from './fun.js';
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
const on = (n, sel, f) => {
  const q = sel ? n.querySelector(sel) : n;
  q?.addEventListener('click', e => {
    e.stopPropagation();
    if (fading) return;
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
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {}
};
const level = id => LEVELS.find(l => l.id === id) || JOBS.find(l => l.id === id),
  next = () => LEVELS.find(l => !(l.id in save.done)),
  open = l => save.all || l.id in save.done || (l === next() && goalNow().k === 'go');
/** Avisos que se pueden hacer ya. */
const openJobs = () => JOBS.filter(j => !(j.id in save.jobs) && (j.after in save.done || save.all));
const jobAt = id => openJobs().find(j => j.at === id);
/** Mensaje que hay que contestar antes de una misión, si lo hay y sigue pendiente. */
const gate = l => l && CHATS.find(c => c.before === l.id && save.chats[c.id] !== 'ok');
const unsealed = () => LEVELS.find(l => l.id in save.done && !save.seals[l.id]);
/** Qué toca ahora: sellar la página, contestar un mensaje o ir a un sitio. */
const goalNow = () => {
  const u = unsealed(),
    n = next();
  return u ? { k: 'seal', l: u } : !n ? { k: 'end' } : gate(n) ? { k: 'chat', c: gate(n) } : { k: 'go', l: n };
};
const chDone = c => LEVELS.filter(l => l.ch === c).every(l => l.id in save.done),
  ended = () => LEVELS.every(l => l.id in save.done);

// ───── motor de dibujo ─────
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'high-performance' });
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.12;
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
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
  } else {
    world.halt = !!$('.modal');
    world.update(dt);
    pins();
    fun.tick(dt);
    ambience(dt);
  }
}
function draw() {
  pass.scene = where === 'bench' ? view.scene : world.scene;
  pass.camera = where === 'bench' ? view.camera : world.camera;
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
function ambience(dt) {
  if ((ambT -= dt) > 0) return;
  ambT = 0.1;
  const m = world.me,
    on = world.walk;
  let d = 99;
  for (let i = 8; i < RIVER.S.length; i += 6) d = Math.min(d, Math.hypot(RIVER.S[i].x - m.x, RIVER.S[i].z - m.z));
  if (m.z > 62) d = Math.min(d, land(m.x, m.z) * 5 + 6);
  snd.ambient(
    on ? clamp(1 - d / 26) : 0.2,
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
  npcOf = w => HOME[w] || w,
  CROWD = ['walter', 'julia', 'hertha', 'farah', 'omar', 'candela', 'celsa', 'kelvin'];
const who = L => [...new Set((L || []).map(l => l[0]).filter(w => w !== 'narr'))].map(npcOf);
const all = () => ['amparo', 'walter', 'julia', 'farah', 'hertha', 'omar'];
/** De noche en los capítulos marcados con «noche». El resto del tiempo, atardecer. */
const dusk = () => {
  const n = next();
  return n && CHAPTERS[n.ch].noche ? 1 : 0;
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
  for (const [who, txt, cue] of lines) {
    if (cue) await cues[cue]?.();
    const c = CAST[who];
    if (where === 'world' && world.troupe) {
      if (c) world.speaks(npcOf(who), txt.length);
      else world.speaks(null);
    }
    d.classList.toggle('narr', !c);
    if (c) {
      d.querySelector('img').src = FACE[who];
      d.querySelector('.dymo').textContent = c.name;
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
      if (c && i % 6 === 0) snd.play.talk({ amparo: 1, walter: 0.65, julia: 1.25, farah: 1.05, hertha: 0.9, omar: 0.75 }[who]);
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
}
function clearUi() {
  ui.replaceChildren();
  dlg = null;
  pin = tag = null;
  world.walk = false;
  world.target = null;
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
    `<div id="title"><div class="top"><h1>${esc(JUEGO)}</h1><p>${esc(PORTADA)}</p></div><div class="row">${has ? `<button class="btn go">Seguir${save.name ? ', ' + esc(save.name) : ''}</button><button class="btn sec new">Empezar de cero</button>` : `<input id="name" maxlength="24" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="off"><button class="btn go">Empezar</button>`}<button class="btn sec abre">Abrir partida</button><button class="btn sec set">Ajustes</button></div></div>`,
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
      save = { ...nueva(), snd: save.snd, mus: save.mus };
      store();
      fun.sync();
      for (const k of Object.keys(hub)) delete hub[k];
      snd.station(0);
      title();
    }),
  );
  on(t, '.abre', abrePartida);
  on(t, '.set', settings);
}
/** Final: fuegos artificiales en el muelle y diploma. */
async function party() {
  if (FAST) {
    diploma();
    return;
  }
  const me = ++run;
  await fade(() => {
    clearUi();
    show('world');
    world.endMode();
    world.time(1, true);
    street();
    world.life.fireworks(40);
    const t0 = world.t;
    world.cine = (c, t) => {
      const k = Math.min(1, (world.t - t0) / 16);
      c.set(4 + k * 16, 5 + k * 4, 52 + k * 3);
      t.set(36, 15 + k * 3, 104);
    };
  });
  const b = el('<div class="cinema"><button class="btn sec sk">Saltar</button><p style="opacity:1"></p></div>'),
    p = b.querySelector('p');
  let skip = false;
  on(b, '.sk', () => {
    skip = true;
  });
  const L = FINAL,
    t0 = performance.now();
  while (!skip && me === run && performance.now() - t0 < 16000) {
    p.textContent = L[Math.min(L.length - 1, Math.floor((performance.now() - t0) / 5200))];
    await new Promise(r => setTimeout(r, 80));
  }
  world.cine = null;
  if (me !== run) return;
  await fade(() => hub('noria'));
  diploma();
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
const placeName = id =>
  id === 'cartel'
    ? 'la plaza'
    : id === 'cuadro'
      ? 'el cuadro de la plaza'
      : id === 'farola'
        ? 'la farola que hay junto a la clínica'
        : id === 'caseta'
          ? 'la caseta de la compañía, junto al Puente Viejo'
          : id === 'deposito'
            ? 'el depósito de agua'
            : {
                amparo: 'la ferretería',
                walter: 'casa de Walter',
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
                bazar: 'el Bazar de Simón',
              }[id] || nameOf(id).replace(/^(El|La|Los|Un|Una) /, q => q.toLowerCase());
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
      go: () => ({ t: `Ve ${to(G.l.at)}`, p: G.l.why, at: G.l.at }),
      end: () => ({
        t: 'Has terminado',
        p: 'Pasea, termina los avisos del pueblo o mira tu diploma.',
        b: 'Ver diploma',
        f: diploma,
      }),
    }[G.k](),
  };
}
let mini,
  miniT = 0,
  wp = null;
function hub(at) {
  clearUi();
  show('world');
  world.look(null);
  world.side = 0;
  street();
  world.time(dusk());
  world.walk = true;
  world.frozen = false;
  const T = task(),
    G = T.G,
    n = next();
  if (at) {
    world.endMode();
    world.stand(at);
  }
  world.ride(at ? null : world.me.ride);
  fun.after();
  world.amparoAt(n && G.k !== 'seal' ? n.at : GUIA);
  if (wp && !world.places[wp]) wp = null;
  {
    const home = n?.at === 'walter';
    world.places.walter.n.visible = home;
    world.places.taller.n.visible = !home || !!jobAt('taller');
  }
  world.target = wp || T.at || null;
  const jn = openJobs().length,
    h =
      el(`<div id="hub"><div class="card paper"><span class="dymo k">${esc(n ? CHAPTERS[n.ch].rotulo : 'Fin')}</span><h2>${esc(T.t)}</h2><p>${esc(T.p)}</p><div class="cr">${T.b ? `<button class="btn go">${T.b}</button>` : ''}<button class="btn pap qu" title="Q">Qué hago ahora</button></div></div>
  <button id="mini" title="Abrir el mapa (M)"><canvas width="360" height="360"></canvas><b>Mapa</b></button><button id="coins" title="Tu dinero: abrir tu colección (C)"><i class="byt">01</i><b>${bytes(save.sp)}</b></button><div id="speed" class="hide"></div>
  <div class="dock"><button class="btn sec ph" title="Móvil (T)">Móvil${G.k === 'chat' ? ' <span class="bdg">1</span>' : ''}</button><button class="btn sec li" title="Libreta (N)">Libreta${G.k === 'seal' ? ' <span class="bdg">1</span>' : ''}</button><button class="btn sec bi" title="Bici o minimoto (B)"></button><button class="btn sec al" title="Tu colección (C)">Álbum</button><button class="btn sec me">Menú</button></div><button class="btn hide" id="use"></button></div>`);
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
function rideBtn() {
  const b = $('.bi');
  if (!b) return;
  const have = LEVELS[0].id in save.done || save.all;
  b.classList.toggle('hide', !have);
  b.textContent = world.me.ride ? 'Bajar' : 'moto' in save.jobs || save.rides > 1 ? 'Minimoto' : 'Bici';
  b.classList.toggle('on', !!world.me.ride);
}
/** B: andando → bici → minimoto (cuando la tengas) → andando. */
function cycleRide() {
  if (world.mode || fun.busy()) return;
  if (!(LEVELS[0].id in save.done || save.all)) return;
  const L = save.rides > 1 || save.all ? [null, 'moto', 'bici'] : [null, 'bici'],
    k = L[(L.indexOf(world.me.ride) + 1) % L.length];
  world.ride(k);
  snd.play.plug();
  rideBtn();
  if (k && !cycleRide.t) {
    cycleRide.t = 1;
    toast('W acelera, S frena, A y D giran, Espacio salta y H toca el timbre. Con B te bajas.', null, false, 4500);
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
  const m = w < 760 ? 60 : 90,
    out = !p.on || x < m || x > w - m;
  pin.style.left = clamp(x, m, w - m) + 'px';
  pin.style.top = clamp(y, w < 760 || clamp(x, m, w - m) < 470 || clamp(x, m, w - m) > w - 300 ? 290 : 80, h - 200) + 'px';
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
      `<div class="modal"><div class="sheet paper mapa"><button class="x" aria-label="Cerrar">×</button><span class="dymo">${esc(JUEGO)}</span><div class="mp"></div><div class="lg"><span><i style="background:#c7362c"></i>Tu siguiente paso</span><span><i style="background:#1f7fb0"></i>Aviso pendiente</span><span><i style="background:#ffb52e"></i>Tú</span><span class="hint">Pulsa un sitio para marcarlo como destino. Los dibujos son cosas que hacer.</span></div></div></div>`,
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
  if (world.mode) return;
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
  if (!world.me.ride && LEVELS[0].id in save.done && Math.hypot(p.x - world.me.x, p.z - world.me.z) > 34) {
    world.ride(save.rides > 1 ? 'moto' : 'bici');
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
    jobs = openJobs(),
    soon = JOBS.filter(j => !(j.id in save.jobs) && !jobs.includes(j)).length,
    st = n
      ? [
          ['Apunta lo anterior en la libreta', G.k !== 'seal', G.k === 'seal'],
          ...(CHATS.some(c => c.before === n.id)
            ? [['Contesta el mensaje del móvil', !gate(n) && G.k !== 'seal', G.k === 'chat']]
            : []),
          [`Ve ${to(n.at)}`, false, G.k === 'go'],
          [`Resuelve «${n.title}»`, false, false],
        ]
      : [];
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:min(900px,100%)"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Qué hago ahora</span><div class="two" style="margin-top:6px"><div><h2>${esc(n ? CHAPTERS[n.ch].title : 'Has terminado')}</h2><p style="margin:4px 0 12px">${esc(n ? CHAPTERS[n.ch].text : T.p)}</p>${n ? `<ol class="steps">${st.map(([t, d, c]) => `<li class="${d ? 'd' : c ? 'c' : ''}">${esc(t)}</li>`).join('')}</ol><p class="why" style="font-size:16px"><b>Para qué:</b> ${esc(n.why)}</p>` : ''}<button class="btn go" style="margin-top:12px">${T.b || 'Llévame allí'}</button></div><div><h3 class="h3">Avisos del pueblo</h3><p style="margin:2px 0 8px;color:var(--mute);font-size:16px">Encargos sueltos. No frenan la historia, y alguno trae premio.</p>${jobs.map(j => `<button class="jb" data-j="${j.at}"><img src="${FACE[j.who]}" alt=""><span><b>${esc(j.title)}</b><small>${esc(j.why)}</small></span></button>`).join('') || '<p style="margin:0">Ahora mismo no hay ninguno pendiente.</p>'}${soon ? `<p style="margin:8px 0 0;color:var(--mute);font-size:15px">${soon === 1 ? 'Queda 1 por llegar: aparece' : `Quedan ${soon} por llegar: aparecen`} cuando aprendas lo necesario.</p>` : ''}<h3 class="h3">Por gusto</h3><div class="pgs">${fun
      .progress()
      .map(
        ([i, n, a, b]) => `<button data-al><span>${i} ${n}</span><b>${a}/${b}</b><i style="--p:${(a / b) * 100}%"></i></button>`,
      )
      .join('')}</div><h3 class="h3">Teclas</h3><div class="ks">${[
      ['WASD', 'moverte'],
      ['Mayús', 'correr'],
      ['Espacio', 'saltar'],
      ['E', 'usar o hablar'],
      ['B', 'bici o minimoto'],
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
  m.querySelectorAll('[data-j]').forEach(b =>
    on(b, null, () => {
      wp = b.dataset.j;
      m.close();
    }),
  );
}
/** Al acercarse a algo, aparece el botón para usarlo. */
function near(id) {
  const b = $('#use');
  if (!b) return;
  const G = goalNow(),
    who = id === 'amparo*' ? GUIA : id;
  let t = '';
  if (id === '!') t = world.mode?.label() || '';
  else if (id && FUN[id] && !fun.busy()) t = fun.label(id);
  else if (id) {
    const per = CAST[who] || CAST[JOBS.find(j => j.at === who)?.who];
    if (G.k === 'go' && (G.l.at === id || id === 'amparo*')) t = `Empezar: ${G.l.title}`;
    else if (jobAt(id)) t = `Aviso: ${jobAt(id).title}`;
    else
      t = per
        ? `Hablar con ${per.name}`
        : { cuadro: 'Saludar al gato', farola: 'Mirar la farola', caseta: 'Mirar la caseta', cartel: 'Mirar el cartel' }[id];
  }
  b.classList.toggle('hide', !t);
  b.innerHTML = t ? `<span class="key">E</span>${esc(t)}` : '';
}
async function use(id) {
  if (id === '!') {
    world.mode?.can() && world.mode.exit();
    return;
  }
  if (!id || dlg || $('.modal') || !$('#hub') || fun.busy()) return;
  if (FUN[id]) {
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
  if (jobAt(id)) {
    play(jobAt(id).id);
    return;
  }
  {
    const w = who === 'taller' ? 'walter' : who,
      k = { walter: 'bota', amparo: 'llave' }[w];
    if (k && save.fish[k] && !(save.dev ||= {})[k]) {
      save.dev[k] = 1;
      fun.earn(1024);
      world.frozen = true;
      near(null);
      await talk(
        k === 'bota'
          ? [
              ['walter', '¿Eso es…? ¡Mi bota! ¡Del 42! ¡La izquierda!'],
              ['walter', 'Llevo tres años yendo a la pata coja a pescar. Toma, te lo has ganado.'],
              ['narr', 'Dentro de la bota vivía un pez. Lo devolvéis al lago.'],
            ]
          : [
              [GUIA, 'Mi llave inglesa. Se la presté a Walter en 2019 «para cinco minutos».'],
              [GUIA, 'Esto te lo quedas tú, y esto se lo cobro a él.'],
            ],
      );
      world.frozen = false;
      if (save.dev.bota && save.dev.llave) fun.ach('perdido');
      near(world.near);
      return;
    }
  }
  let L;
  const jb = JOBS.find(j => j.at === who),
    w = CAST[who] ? who : jb?.who;
  if (w === GUIA && next())
    L = [
      [
        w,
        {
          seal: 'Antes de seguir, apúntalo en la libreta. Lo que no se apunta, se olvida.',
          chat: `Contesta a ${G.c && CAST[G.c.who].name} en el móvil. Puede ser importante.`,
          go: `Nos vemos en ${G.l && placeName(G.l.at)}.`,
        }[G.k],
      ],
    ];
  else if (w) {
    const a = CHARLA[w] || ['Hola.'];
    L = [[w, a[(use.n = (use.n || 0) + 1) % a.length]]];
  } else L = [['narr', MIRAR[id] || 'Nada que ver aquí.']];
  if (who === 'cuadro') {
    save.gato = (save.gato || 0) + 1;
    store();
    if (save.gato >= 5) fun.ach('gato');
  }
  world.frozen = true;
  near(null);
  await talk(L);
  world.frozen = false;
  near(world.near);
}
function menu() {
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:420px"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Menú</span><div style="display:grid;gap:12px;margin-top:18px"><button class="btn pap a">Misiones</button><button class="btn pap f">Radio</button><button class="btn pap p">Hacer una foto</button><button class="btn pap c">Ajustes</button>${ended() ? '<button class="btn pap d">Diploma</button>' : ''}<button class="btn pap e">Volver a la portada</button></div></div></div>`,
  );
  close(m);
  for (const [k, f] of [
    ['.a', missions],
    ['.c', settings],
    ['.f', fun.radio],
    ['.p', fun.photo],
    ['.d', diploma],
    ['.e', title],
  ])
    on(m, k, () => {
      m.remove();
      f();
    });
}
function missions() {
  const m = el(
    `<div class="modal"><div class="sheet paper"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Misiones</span><div class="ms">${CHAPTERS.map(
      c =>
        `<div><h3>${c.id} · ${c.title}</h3>${LEVELS.filter(l => l.ch === c.id)
          .map(
            l =>
              `<button data-l="${l.id}" ${open(l) ? '' : 'disabled'}><span>${esc(l.title)}</span><span style="white-space:nowrap">${l.id in save.done ? bolts(save.done[l.id]) : ''}</span></button>`,
          )
          .join('')}</div>`,
    ).join('')}</div></div></div>`,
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
  on(m, '.x', g);
  m.addEventListener('pointerdown', e => {
    if (e.target === m) g();
  });
  m.close = g;
};
function settings() {
  const m = el(
    `<div class="modal"><div class="sheet paper set" style="width:520px"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Ajustes</span><div style="height:10px"></div><label>Sonido<input type="checkbox" data-k="snd" ${save.snd ? 'checked' : ''}></label><label>Música<input type="checkbox" data-k="mus" ${save.mus ? 'checked' : ''}></label><label><span>Abrir todas las misiones<br><small>Para clase o para repasar un tema suelto</small></span><input type="checkbox" data-k="all" ${save.all ? 'checked' : ''}></label><div class="fich"><div><b>Tu partida</b><br><small>Se guarda sola en este navegador. Para seguir en otro ordenador, llévatela en un fichero.</small></div><div><button class="btn pap gu">Guardar en un fichero</button><button class="btn pap ab">Abrir un fichero</button></div></div><p style="color:var(--mute);margin:14px 0 0;font-size:16px">En el pueblo: pulsa Q y verás todas las teclas. En la mesa: H pista, V tensión, Esc salir, rueda para acercarte.</p></div></div>`,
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
        snd.setMusic(save.mus);
      }),
  );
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
        snd.setMusic(save.mus);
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
  if (world.places[l.at].n) world.places[l.at].n.visible = true;
  const ch = CHAPTERS[l.ch],
    first = !l.job && LEVELS.find(x => x.ch === l.ch) === l;
  street();
  show('world');
  world.time(l.job ? dusk() : ch.noche ? 1 : 0);
  world.ride(null);
  if (!l.job) world.amparoAt(l.at);
  world.stand(l.at);
  world.look(l.at);
  world.cast(l.at, who(l.intro));
  paused = false;
  $('#fade').classList.add('o');
  const skip = el('<button class="btn sec" id="skip" style="position:absolute;right:16px;top:16px">Saltar diálogo</button>');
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
  B = new Lab(l);
  B.ready = false;
  hintN = 0;
  tipLast = '';
  l.stages?.[0]?.setup?.(B);
  B.on(event);
  view.load(B);
  show('bench');
  world.look(null);
  benchUi(true);
  safe();
  view.update(0.016);
}
function benchUi(vis) {
  for (const s of ['#work', '#tools']) $(s)?.remove();
  closePop();
  if (!vis) return;
  const l = B.level;
  el('<div id="work" class="paper"></div>');
  const t = el(
    `<div id="tools"><button class="btn on1"></button>${l.exam ? '' : '<button class="btn hi">Pista</button>'}${l.manual ? '<button class="btn sec ma">Manual</button>' : ''}<button class="btn sec re" title="Empezar de nuevo">Reiniciar</button><button class="btn sec out">Salir</button></div>`,
  );
  on(t, '.on1', () => {
    if (B.ready) B.enciende();
  });
  power();
  on(t, '.hi', hint);
  on(t, '.ma', () => manual(l.manual));
  on(t, '.re', () =>
    ask2('¿Empezar esta misión de nuevo?', 'Reiniciar', () => {
      run++;
      clearUi();
      fade(() => {
        startBench(level(l.id));
        stage(run);
      });
    }),
  );
  on(t, '.out', () => {
    run++;
    B = null;
    fade(() => hub(l.at || GUIA));
  });
  tip = el('<div id="tip" class="hide"></div>');
  work();
}
const power = () => {
  const b = $('#tools .on1');
  if (b) b.textContent = B.encendido ? 'Apagar' : 'Encender';
};
/** Página del manual de la pieza. El vocabulario técnico va en inglés, como en los de verdad. */
function manual(k) {
  snd.play.page();
  const m = el(
    `<div class="modal"><div class="sheet paper" style="width:560px"><button class="x" aria-label="Cerrar">×</button><span class="dymo k">User manual</span><h2 style="margin-top:12px">${esc(k.t)}</h2><div>${k.html}</div></div></div>`,
  );
  close(m);
}
let tip;
function safe() {
  if (!view || !B) return;
  view.setSafe({ l: Math.min(345, innerWidth * 0.36), r: 16, t: 62, b: dlg ? 190 : 30 });
}
function work(talking) {
  const w = $('#work');
  if (!w || !B) return;
  const l = B.level,
    s = talking ? null : B.cur;
  const old = l.stages
    .slice(0, B.stage)
    .map(q => `<li>${esc(q.goal)}</li>`)
    .join('');
  w.innerHTML = `<span class="dymo">${esc(l.title)}</span>${old ? `<ul class="old">${old}</ul>` : ''}${s ? `<p class="g">${esc(s.goal)}</p>` : ''}${!old && l.why ? `<p class="why">${esc(l.why)}</p>` : ''}<div class="rows"></div>${s?.ask ? '<div class="askbox"></div>' : ''}`;
  rowsKey = '';
  if (s?.ask) askBox(w.querySelector('.askbox'), s.ask);
}
function askBox(box, q) {
  if (q.options) {
    box.innerHTML = `<div>${esc(q.q)}</div><div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    box.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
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
  if (s.predict)
    await new Promise(r => {
      const q = s.predict,
        p = el(
          `<div id="pred" class="paper"><span class="dymo b">¿Qué crees que pasará?</span><h3>${esc(q.q)}</h3><div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`,
        );
      p.querySelectorAll('.opt').forEach(b =>
        on(b, null, () => {
          B.predict(+b.dataset.i);
          p.remove();
          toast('Apostado. Ahora compruébalo.', null, false, 2600);
          r();
        }),
      );
    });
  if (me === run && B) B.ready = true;
}
async function event(type, d) {
  const P = snd.play;
  if (type === 'pon') {
    P.plug();
    view.ghost();
  } else if (type === 'quita') {
    P.cut();
    view.ghost();
  } else if (type === 'enciende' || type === 'apaga') {
    P.click();
    view.ghost();
    power();
  } else if (type === 'noencaja' || type === 'msg') {
    P.no();
    toast(d.text, GUIA);
  } else if (type === 'peligro') {
    P.no();
    view.shake = 0.12;
    toast(d.text, GUIA, true);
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
    await talk(st.say || []);
    if (me !== run) return;
    if (d.last) finish();
    else stage(me);
  }
}
function hint() {
  const s = B?.cur;
  if (!s || !B.ready) return;
  B.hints++;
  if (hintN < s.hints.length) {
    toast(s.hints[hintN++], GUIA, false, 14000);
    return;
  }
  const a = s.sol.find(
    a =>
      !B.hecha(a) &&
      !(a[0] === 'off' && s.sol.at(-1)[0] === 'on' && s.sol.slice(1, -1).every(q => q[0] === 'quita' || B.hecha(q))) &&
      !(a[0] === 'quita' && s.sol.some(q => q[0] === 'pon' && q[1] === a[1] && B.hecha(q))),
  );
  if (!a) {
    toast('Lo tienes casi. Si te has liado, reinicia la misión.', GUIA);
    return;
  }
  const n = B.part(a[1])?.name;
  view.ghost(a[0] === 'on' || a[0] === 'off' || a[0] === 'a' ? null : a[1], a[0] === 'pon' ? a[2] : null);
  toast(
    {
      pon: () => `Lleva ${n} a la ranura ${a[2].split('.')[1]}.`,
      quita: () => `Saca ${n} de su ranura.`,
      on: () => 'Pulsa «Encender».',
      off: () => 'Pulsa «Apagar» antes de tocar nada.',
      a: () =>
        `Es esta: «${s.ask.options ? s.ask.options[s.ask.good] : fmt(typeof s.ask.value === 'function' ? s.ask.value(B) : s.ask.value) + ' ' + s.ask.unit}».`,
    }[a[0]](),
    GUIA,
    false,
    12000,
  );
}
async function finish() {
  const l = B.level,
    st = B.stars(),
    f = B.fails,
    h = B.hints,
    me = run;
  await epilogue(l);
  if (me === run) done(l, st, f, h);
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
}
function done(l, st, fails, hints) {
  {
    const nw = l.job ? !(l.id in save.jobs) : !(l.id in save.done);
    if (nw) fun.earn(256 + st * 256, true);
  }
  if (l.job) {
    save.jobs[l.id] = Math.max(st, save.jobs[l.id] || 0);
    if (l.reward) save.rides = 2;
    store();
    snd.play.win();
    $('#toast')?.remove();
    paused = true;
    benchUi(false);
    const k = l.learn,
      m = el(
        `<div class="modal"><div class="sheet paper" style="width:640px"><span class="dymo g">Aviso resuelto</span> <span class="st">${bolts(st)}</span>${l.reward ? '<div class="clue"><b>Premio</b>¡La minimoto es tuya! Pulsa B en la calle para subirte.</div>' : ''}<h2 style="margin-top:14px">${esc(k.t)}</h2><div><span class="formula">${esc(k.f)}</span></div><div>${k.html}</div><div class="ojo"><b>OJO</b> ${esc(k.ojo)}</div><div class="real"><b>EN LA VIDA REAL</b> ${esc(l.real)}</div><button class="btn go" style="margin-top:16px">Volver al pueblo</button></div></div>`,
      );
    on(m, '.go', () => {
      run++;
      B = null;
      if (wp === l.at) wp = null;
      fade(() => hub(l.at));
    });
    return;
  }
  save.done[l.id] = Math.max(st, save.done[l.id] || 0);
  store();
  snd.play.win();
  $('#toast')?.remove();
  view.ghost();
  paused = true;
  benchUi(false);
  const k = l.learn;
  const m = el(
    `<div class="modal"><div class="sheet paper" id="res"><div class="two"><div><span class="dymo g">Misión cumplida</span> <span class="st">${bolts(st)}</span>${l.clue ? `<div class="clue"><b>Lo que has descubierto</b>${esc(l.clue.t)}</div>` : ''}<h2>${esc(k.t)}</h2><div><span class="formula">${esc(k.f)}</span></div><div>${k.html}</div><div class="ojo"><b>OJO</b> ${esc(k.ojo)}</div><div class="real"><b>EN LA VIDA REAL</b> ${esc(l.real)}</div></div><div><span class="dymo k">Tu libreta</span><p style="margin:10px 0 0">${CAST[GUIA].name} no sigue hasta que lo tengas apuntado. Resuelve esto con lo que acabas de ver.</p><div class="ex"></div><button class="btn go" style="margin-top:16px" ${save.seals[l.id] ? '' : 'disabled'}>Seguir</button></div></div></div></div>`,
  );
  exercise(m.querySelector('.ex'), l.id, () => {
    m.querySelector('.go').disabled = false;
  });
  on(m, '.go', async () => {
    const n = next();
    if (n && n.at === l.at && n.ch === l.ch && !gate(n) && l !== LEVELS.at(-1)) {
      play(n.id);
      return;
    }
    run++;
    B = null;
    const fin = ended() && l === LEVELS.at(-1);
    await fade(() => hub(l.at));
    if (fin) await party();
  });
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
  pon: (id, h) => B.ready && B.pon(id, h),
  pieza() {
    toast('Arrástrala hasta su sitio.', null, false, 2400);
  },
  hover(p, x, y) {
    if (!tip?.isConnected || where !== 'bench') return;
    tip.classList.toggle('hide', !p);
    if (p) {
      tip.textContent = p.gb ? `${p.name} · ${p.gb} GB` : p.name;
      tip.style.left = Math.min(x, innerWidth - 250) + 'px';
      tip.style.top = y + 'px';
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
    `<div class="modal"><div class="sheet paper"><button class="x" aria-label="Cerrar">×</button><span class="dymo">Libreta de ${esc(save.name || 'aprendiz')}</span><div class="nb" style="margin-top:14px"><ol><li><button data-l="caso" class="case ${id === 'caso' ? 'on' : ''}"><b>La historia</b></button></li>${CHAPTERS.map(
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
    pg.innerHTML = `<h2 style="margin-top:0">${esc(k.t)}</h2><span class="formula">${esc(k.f)}</span><div>${k.html}</div><div class="ojo"><b>OJO</b> ${esc(k.ojo)}</div><div class="ex"></div>`;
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
/** Baraja las opciones (salvo los sí/no) para que la buena no caiga siempre en el mismo sitio. */
function mix(e) {
  if (!e.options || (e.options.length < 3 && /^(Sí|No|Verdad)/.test(e.options[0]))) return e;
  const g = e.options[e.good];
  e.options = e.options
    .map(o => [Math.random(), o])
    .sort((a, b) => a[0] - b[0])
    .map(o => o[1]);
  e.good = e.options.indexOf(g);
  return e;
}
let exN = 0;
function exercise(box, id, done) {
  const e = EXERCISES[id](rng(save.seed + exN++ * 7919 + id.charCodeAt(0) * 131 + id.charCodeAt(2) * 17));
  let tries = 0;
  mix(e);
  const seal = () => (save.seals[id] ? '<span class="seal">SELLADA</span>' : '');
  box.innerHTML = `${seal()}<b>${save.seals[id] ? 'Página sellada. Otro más, si quieres' : 'Resuélvelo para sellar la página'}</b><div style="margin-top:4px">${esc(e.q)}</div>${e.options ? `<div class="opts">${e.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>` : `<form style="display:flex;gap:8px;align-items:center;margin-top:10px;max-width:340px"><input inputmode="decimal" autocomplete="off" aria-label="Respuesta"><b>${esc(e.unit)}</b><button class="btn">OK</button></form>`}<div class="fb"></div>`;
  const fb = box.querySelector('.fb');
  const end = ok => {
    if (ok) {
      snd.play.ok();
      if (!save.seals[id]) {
        save.seals[id] = 1;
        if (!box.bad) save.first['p' + id] = 1;
      }
      store();
      done?.();
      if (!box.querySelector('.seal')) box.insertAdjacentHTML('afterbegin', seal());
    } else {
      box.bad = true;
      snd.play.no();
    }
    fb.className = 'fb' + (ok ? ' ok' : '');
    if (ok || e.options || tries > 1) {
      fb.innerHTML = `${ok ? 'Bien. ' : 'Así se hace: '}${esc(e.how)}<br>`;
      const b = document.createElement('button');
      b.className = 'btn pap';
      b.style.marginTop = '8px';
      b.textContent = ok ? 'Otro' : 'Probar con otros números';
      fb.append(b);
      on(b, null, () => exercise(box, id, done));
      box.querySelectorAll('.opt,input,form .btn').forEach(x => (x.disabled = true));
    } else fb.textContent = 'No sale. Mira la fórmula de arriba y prueba otra vez.';
  };
  if (e.options)
    box.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
        const ok = +b.dataset.i === e.good;
        b.classList.add(ok ? 'ok' : 'ko');
        end(ok);
      }),
    );
  else
    box.querySelector('form').onsubmit = q => {
      q.preventDefault();
      const v = readNum(box.querySelector('input').value);
      if (isNaN(v)) return;
      tries++;
      end(Math.abs(v - e.value) <= e.value * e.tol + 1e-9);
    };
}

// ───── móvil ─────
const chatSt = c =>
  save.chats[c.id] === 'ok' || c.before in save.done ? 'ok' : !unsealed() && next()?.id === c.before ? 'new' : null;
function phone(who) {
  $('.modal')?.remove();
  snd.play.ui();
  const m = el('<div class="modal"><div class="phone"><div></div></div></div>'),
    d = m.querySelector('.phone>div'),
    out = () => {
      m.remove();
      if ($('#hub')) hub();
    };
  m.addEventListener('pointerdown', e => {
    if (e.target === m) out();
  });
  m.close = out;
  const by = w => CHATS.filter(c => c.who === w && chatSt(c));
  const list = () => {
    const ws = Object.keys(CAST)
      .filter(w => by(w).length)
      .sort((a, b) => CHATS.indexOf(by(b).at(-1)) - CHATS.indexOf(by(a).at(-1)));
    d.innerHTML = `<header>Vecinos<button class="x" aria-label="Cerrar">×</button></header><div class="cl">${
      ws
        .map(w => {
          const c = by(w).at(-1),
            nw = chatSt(c) === 'new';
          return `<button data-w="${w}"><img src="${FACE[w]}" alt=""><span><b>${CAST[w].name}</b><small>${esc(nw ? c.text.at(-1) : c.bye)}</small></span>${nw ? '<span class="bdg">1</span>' : ''}</button>`;
        })
        .join('') || '<p style="padding:20px">Todavía no tienes mensajes.</p>'
    }</div>`;
    on(d, '.x', out);
    d.querySelectorAll('[data-w]').forEach(b => on(b, null, () => chat(b.dataset.w)));
  };
  const chat = w => {
    const cs = by(w),
      P = cs.find(c => chatSt(c) === 'new'),
      ans = q => (q.options ? q.options[q.good] : `${fmt(q.value, q.value % 1 ? (q.value < 1 ? 2 : 1) : 0)} ${q.unit}`);
    d.innerHTML = `<header><button class="bk" aria-label="Volver">‹</button><img src="${FACE[w]}" alt="">${CAST[w].name}<button class="x" aria-label="Cerrar">×</button></header><div class="msgs">${cs.map(c => c.text.map(t => `<div class="bb">${esc(t)}</div>`).join('') + (c === P ? '' : `<div class="bb me">${esc(ans(c.gen()))}</div><div class="bb">${esc(c.bye)}</div>`)).join('')}</div><div class="rep"></div>`;
    const ms = d.querySelector('.msgs'),
      rp = d.querySelector('.rep');
    ms.scrollTop = 1e6;
    on(d, '.x', out);
    on(d, '.bk', list);
    if (!P) {
      rp.innerHTML = '<span style="color:#4c463b">No hay nada pendiente.</span>';
      return;
    }
    const q = mix(P.gen()),
      add = (t, me) => {
        ms.insertAdjacentHTML('beforeend', `<div class="bb ${me ? 'me' : ''}">${t}</div>`);
        ms.scrollTop = 1e6;
        snd.play.msg();
      },
      later = (f, t) => setTimeout(f, FAST ? 0 : t);
    let bad = 0;
    const good = () => {
        save.chats[P.id] = 'ok';
        if (!bad) save.first[P.id] = 1;
        store();
        rp.innerHTML = '<button class="btn ok2" style="width:100%">Seguir</button>';
        on(rp, '.ok2', out);
        later(() => add(esc(P.bye)), 700);
      },
      no = () => {
        bad++;
        later(
          () =>
            add(
              bad > 1
                ? `Le he preguntado a ${CAST[GUIA].name} y dice: «${esc(q.how)}»`
                : 'Mmm, no me cuadra. ¿Lo miras en la libreta?',
            ),
          600,
        );
      };
    rp.innerHTML =
      `<div style="margin-bottom:8px;font-weight:600">${esc(q.q)}</div>` +
      (q.options
        ? `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`
        : '<form class="in"><input inputmode="decimal" autocomplete="off" placeholder="Escribe un número" aria-label="Respuesta"><button class="btn">Enviar</button></form>') +
      '<button class="lk">Consultar la libreta</button>';
    ms.scrollTop = 1e6;
    on(rp, '.lk', () => {
      const L = LEVELS.filter(l => l.id in save.done).at(-1);
      notebook(L ? L.id : 'caso');
    });
    if (q.options)
      rp.querySelectorAll('.opt').forEach(b =>
        on(b, null, () => {
          add(esc(b.textContent), true);
          if (+b.dataset.i === q.good) good();
          else {
            b.disabled = true;
            b.classList.add('ko');
            no();
          }
        }),
      );
    else
      rp.querySelector('form').onsubmit = e => {
        e.preventDefault();
        const i = rp.querySelector('input'),
          v = readNum(i.value);
        if (isNaN(v)) return;
        add(`${esc(i.value)} ${esc(q.unit)}`, true);
        i.value = '';
        if (Math.abs(v - q.value) <= q.value * q.tol + 1e-9) good();
        else no();
      };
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

// ───── diploma ─────
function diploma() {
  const W = 1600,
    H = 1130,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#f4ead6';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = '#141c27';
  x.lineWidth = 6;
  x.strokeRect(40, 40, W - 80, H - 80);
  x.lineWidth = 2;
  x.strokeRect(56, 56, W - 112, H - 112);
  x.fillStyle = '#c7362c';
  x.fillRect(W / 2 - 250, 100, 500, 58);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.font = '700 34px "Barlow Condensed"';
  x.fillText('D I P L O M A   D E   A P R E N D I Z', W / 2, 141);
  x.fillStyle = '#141c27';
  x.font = '700 150px "Barlow Condensed"';
  x.fillText(JUEGO.toUpperCase(), W / 2, 300);
  x.font = '500 32px Barlow';
  x.fillText('El pueblo entero certifica que', W / 2, 372);
  x.font = '700 78px "Barlow Condensed"';
  x.fillText(save.name || 'Aprendiz sin nombre', W / 2, 462);
  x.font = '500 30px Barlow';
  x.fillText('ha terminado su aprendizaje.', W / 2, 520);
  const st = Object.values(save.done).reduce((a, b) => a + b, 0),
    F = Object.keys(save.first),
    se = F.filter(k => k[0] === 'p').length,
    ch = F.filter(k => k[0] === 'm').length;
  [
    ['Misiones', `${Object.keys(save.done).length} / ${LEVELS.length}`],
    ['Avisos resueltos', `${Object.keys(save.jobs).length} / ${JOBS.length}`],
    ['Páginas a la primera', `${se} / ${LEVELS.length}`],
    ['Mensajes a la primera', `${ch} / ${CHATS.length}`],
  ].forEach(([a, b], i) => {
    const X = 310 + i * 327;
    x.font = '700 62px "Barlow Condensed"';
    x.fillStyle = '#c7362c';
    x.fillText(b, X, 640);
    x.font = '600 26px Barlow';
    x.fillStyle = '#4b4334';
    x.fillText(a, X, 680);
  });
  x.textAlign = 'left';
  x.fillStyle = '#4b4334';
  CHAPTERS.forEach((q, i) => {
    const X = 150 + (i % 2) * 680,
      Y = 762 + Math.floor(i / 2) * 44,
      ls = LEVELS.filter(l => l.ch === q.id);
    x.font = '600 26px Barlow';
    x.fillText(q.title, X, Y);
    const n = ls.filter(l => save.first['p' + l.id]).length;
    x.fillStyle = '#d6c6a5';
    x.fillRect(X + 390, Y - 18, 200, 16);
    x.fillStyle = '#e08a2a';
    x.fillRect(X + 390, Y - 18, (200 * n) / ls.length, 16);
    x.fillStyle = '#4b4334';
  });
  x.font = '500 22px Barlow';
  x.fillText('Las barras indican los ejercicios de la libreta resueltos a la primera en cada tema.', 150, 958);
  x.textAlign = 'right';
  x.font = '600 26px Barlow';
  x.fillText(CAST[GUIA].name + ' · ' + new Date().toLocaleDateString('es-ES'), W - 120, 1030);
  x.textAlign = 'left';
  x.font = '500 20px Barlow';
  x.fillText('Diploma de un juego: no es un título oficial.', 120, 1030);
  const m = el(
    `<div class="modal"><div class="sheet paper" id="dip"><button class="x" aria-label="Cerrar">×</button><img alt="Diploma" src="${c.toDataURL('image/png')}"><div style="display:flex;gap:10px;margin-top:14px"><button class="btn dl">Descargar</button><span style="align-self:center;color:var(--mute);font-size:16px">Si no se descarga, pulsa la imagen con el botón derecho y guárdala.</span></div></div></div>`,
  );
  close(m, () => {
    if ($('#hub')) hub();
  });
  on(m, '.dl', () => {
    const u = c.toDataURL('image/png');
    if (bajar(u, 'diploma.png')) return;
    const a = document.createElement('a');
    a.href = u;
    a.download = 'diploma.png';
    a.click();
  });
}

// ───── arranque ─────
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || fading || fun?.busy() === 'arcade') return;
  const k = e.key;
  if ((k === ' ' || k === 'Enter') && dlg && !e.target.closest?.('button')) {
    e.preventDefault();
    dlg.go?.();
  } else if (k === 'Escape') {
    const m = $('.modal');
    if (m && m.querySelector('.x')) m.querySelector('.x').click();
    else if (pop) closePop();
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
  snd.setMusic(save.mus);
  FACE = portraits(R, env);
  world = new World(env, gl);
  view = new LabView(env, gl, CB);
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
    draw,
    save: () => save,
    fast: () => FAST,
    bajar,
    frag: h => {
      const t = document.createElement('template');
      t.innerHTML = h;
      return t.content.firstElementChild;
    },
    refresh: () => {
      if ($('#hub') && where === 'world') {
        near(null);
        near(world.near);
        rideBtn();
      }
    },
  });
  world.cb = {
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
    diploma,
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
})();
