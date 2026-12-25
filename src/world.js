// El pueblo: se camina, se pedalea, se conduce, se monta en tren y se salta. El paisaje está en scenery.js y lo que se mueve, en life.js.
import { ROTULO } from './config.js';
import * as hueco from './hueco.js';
import * as THREE from 'three';
import { bake } from './kit3d.js';
import { inclina, cimiento } from './posar.js';
import { smokeFx } from './kit3d.js';
import {
  rbox,
  box,
  pisa,
  cyl,
  sphere,
  torus,
  tube,
  group,
  canvasTex,
  glow,
  C,
  col,
  tmat,
  sign,
  building,
  bike,
  moto,
  monopatin,
  bench,
} from './build3d.js';
import { showcase, roadSign, warn } from './drawn.js';
import { TOMAS } from './tomas.js';
import { fuse, person, idle, car, hero, gato, FOLKS } from './models.js';
import { detalle, alcanza, gorroDe } from './gente.js';
import { BUILDINGS, SPOTS, FUN, PLAZA, layout, routeTo } from './town.js';
import { ROADS, BOCAS, ground, losa, land, water, onDeck, nearestRoad, enSendero } from './terrain.js';
import { terrainMesh, roads, waters, rails, landmarks, forest } from './scenery.js';
import { Life } from './life.js';
import { Guinos } from './guinos.js';
import { clamp, lerp } from './util.js';

const V3 = THREE.Vector3,
  tau = Math.PI * 2;
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Punto local (lx a la derecha, lz hacia delante) de algo colocado en (x, z) y girado. */
const loc = (b, lx, lz) => [b.x + lx * Math.cos(b.yaw) + lz * Math.sin(b.yaw), b.z - lx * Math.sin(b.yaw) + lz * Math.cos(b.yaw)];
const M4 = new THREE.Matrix4();

/** Solo en las pruebas: cuánto se despega del suelo cada cosa que se coloca (test/posado.py). Por cada pieza que llega abajo, sus cuatro esquinas. */
const audita = (o, pila) => {
  // lo que se apoya en otra cosa (el tablero de un puente, una tubería) lo dice al colocarse
  if (o.userData.apoyado) return { peor: [0, 0, 0, 0], menos: 0, de: '' };
  o.updateMatrixWorld(true);
  const T = new THREE.Box3().setFromObject(o),
    r = [];
  o.traverse(m => {
    if (!m.isMesh || !m.geometry.attributes.position) return;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox,
      E = [];
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) E.push(new V3(x, y, z).applyMatrix4(m.matrixWorld));
    E.sort((p, q) => p.y - q.y);
    // solo lo que está cerca del suelo del conjunto: lo demás se apoya en otra pieza
    if (E[0].y > T.min.y + 0.35) return;
    r.push([
      Math.max(...E.slice(0, 4).map(p => p.y - ground(p.x, p.z))),
      E[0].x,
      E[0].z,
      Math.max(b.max.x - b.min.x, b.max.z - b.min.z),
    ]);
  });
  // el conjunto está posado si alguna pieza toca suelo; lo que importa es la que más se despega de las que deberían tocar
  r.sort((p, q) => q[0] - p[0]);
  return {
    peor: r[0] || [0, 0, 0, 0],
    menos: r.at(-1)?.[0] ?? 0,
    de: (pila.match(/at \w[^\n]*/g) || []).slice(1, 5).join(' < ').slice(0, 160),
  };
};

export class World {
  constructor(env, dom) {
    this.dom = dom;
    const S = (this.scene = new THREE.Scene());
    S.environment = env;
    this.night = 1;
    this.nightT = 1;
    this.t = 0;
    S.fog = new THREE.Fog('#121a33', 40, 130);
    this.BOX = [];
    this.CIR = [];
    this.TREES = [];
    this.glows = [];
    this.far = [];
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.3, 520);
    this.camera.layers.enable(1);
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { n: { value: 1 } },
        vertexShader:
          'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;uniform float n;void main(){float h=clamp(p.y*1.5,0.,1.);float w=smoothstep(-.2,1.,-p.x)*.5+.5;vec3 d=mix(mix(vec3(1.,.56,.27),vec3(.95,.66,.42),1.-w),vec3(.12,.27,.52),pow(h,.55));vec3 k=mix(vec3(.12,.12,.25),vec3(.012,.018,.055),pow(h,.5));gl_FragColor=vec4(mix(d,k,n),1.);}',
      }),
    );
    S.add(this.sky);
    this.hemi = new THREE.HemisphereLight('#fff', '#444', 1);
    this.sun = new THREE.DirectionalLight('#fff', 2);
    const s = this.sun;
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    Object.assign(s.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 5, far: 150 });
    s.shadow.bias = -0.00015;
    s.shadow.normalBias = 0.025;
    S.add(this.hemi, s, s.target);
    this.pool = Array.from({ length: 8 }, () => {
      const l = new THREE.PointLight('#ffb66b', 0, 14, 1.5);
      S.add(l);
      return l;
    });
    this.em = [];
    this.houses = {};
    this.places = {};
    this.lampK = 0;
    this.lampT = 0;
    this.signK = 0;
    this.signT = 0;
    layout();
    this.build();
    this.people();
    this.life = new Life(this);
    this.gui = new Guinos(this);
    this.gui.move(this.gui.gi);
    for (const c of this.life.C) hueco.preparar(c.g, true);
    hueco.preparar(S);
    this.bind();
    this.keys = new Set();
    this.now = {};
    this.fcam = {};
  }
  /** Ventanas que se encienden con el alumbrado. */
  extra(m) {
    (this.WL ||= []).push(m);
    return m;
  }
  curtain(i) {
    return ((this.CU ||= [])[i % 4] ||= this.extra(showcase('casa', i % 4)));
  }
  /** Obstáculos: cajas giradas y círculos. top: altura del techo. */
  box(x, z, yaw, hw, hd, top, lx = 0, lz = 0) {
    const [a, b] = loc({ x, z, yaw }, lx, lz);
    this.BOX.push({ x: a, z: b, s: Math.sin(yaw), c: Math.cos(yaw), hw, hd, top, R: Math.hypot(hw, hd) });
  }
  cir(x, z, r) {
    this.CIR.push([x, z, r]);
  }
  tree(x, z, s = 1, k = 0) {
    this.TREES.push([x, z, s, k]);
    this.CIR.push([x, z, 0.28 * s]);
  }
  build() {
    const S = this.scene,
      ch = new Map();
    this.put = (o, x = o.position.x, z = o.position.z) => {
      const k = Math.floor((x + 200) / 54) + ',' + Math.floor((z + 200) / 54);
      if (!ch.has(k)) ch.set(k, new THREE.Group());
      o.updateMatrixWorld(true);
      o.traverse(q => {
        if (!q.userData.pisa && !q.userData.corta) return;
        // la medida sale de la propia pieza: caja de su geometría, girada como esté
        q.geometry.computeBoundingBox();
        const b = q.geometry.boundingBox,
          e = q.matrixWorld.elements,
          c = new V3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).applyMatrix4(q.matrixWorld),
          yaw = Math.atan2(e[8], e[10]),
          hw = (b.max.x - b.min.x) / 2,
          hl = (b.max.z - b.min.z) / 2;
        if (q.userData.pisa) losa(c.x, c.z, yaw, hw, hl, c.y);
        else this.box(c.x, c.z, yaw, hw, hl, c.y);
      });
      ch.get(k).add(o);
      if (window.__cdwtest) (this.puestos ||= []).push(audita(o, new Error().stack));
      return o;
    };
    const put = this.put,
      at = (g, x, z, r = 0, y) => {
        if (g.isMesh) g = group(g);
        g.position.set(x, y ?? ground(x, z), z);
        g.rotation.y = r;
        return put(g);
      };
    this.Wc = new THREE.MeshStandardMaterial({
      color: '#2a3440',
      emissive: '#ffc071',
      emissiveIntensity: 0,
      roughness: 0.18,
      metalness: 0.2,
    });
    this.sigs = [];
    terrainMesh(this);
    roads(this);
    waters(this);
    rails(this);
    this.LP = [];
    this.town(at);
    landmarks(this);
    this.funPlaces(at);
    this.lamps(at);
    forest(this);
    // bombillas de guirnaldas y farolas
    this.bm = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
    const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 7, 5), this.bm, this.bulbs.length);
    this.bulbs.forEach((p, i) => bi.setMatrixAt(i, M4.makeTranslation(...p)));
    S.add(bi);
    this.lm = new THREE.MeshBasicMaterial({ color: '#ffd49a', toneMapped: false });
    const li = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), this.lm, this.LP.length);
    this.LP.forEach((p, i) => li.setMatrixAt(i, M4.makeTranslation(...p)));
    S.add(li);
    for (const g of ch.values()) {
      fuse(g);
      bake(g);
      S.add(g);
    }
    const pt = [],
      rn = (
        n => () =>
          (n = (n * 16807) % 2147483647) / 2147483647
      )(77);
    for (let i = 0; i < 900; i++) {
      const a = rn() * tau,
        e = Math.pow(rn(), 1.4) * 1.4 + 0.08;
      pt.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380);
    }
    const sg2 = new THREE.BufferGeometry();
    sg2.setAttribute('position', new THREE.Float32BufferAttribute(pt, 3));
    this.stars = new THREE.Points(
      sg2,
      new THREE.PointsMaterial({ color: '#dfe8ff', size: 1.7, sizeAttenuation: false, fog: false, transparent: true }),
    );
    S.add(this.stars);
    this.moon = new THREE.Mesh(
      new THREE.CircleGeometry(12, 36),
      new THREE.MeshBasicMaterial({ color: '#fff3d6', fog: false, transparent: true }),
    );
    S.add(this.moon);
  }
  town(at) {
    const S = this.scene,
      P = PLAZA,
      py = ground(P.x, P.z),
      put = this.put;
    this.py = py;
    // el pavimento de la plaza y sus paseos van en la red de calles (red.js)
    at(cyl(3.6, 3.7, 0.34, C.curb, 0, 0, 0, 40), P.x, P.z, 0, py);
    at(cyl(3.35, 3.35, 0.4, C.grass2, 0, 0, 0, 40), P.x, P.z, 0, py);
    this.cir(P.x, P.z, 3.75);
    {
      const g = group(cyl(0.16, 0.22, 1.4, C.trunk, 0, 0, 0, 9));
      // cada piso de ramas, con las puntas caídas y sin quedar dos seguidas iguales
      for (let i = 0; i < 5; i++) {
        const o = new THREE.CylinderGeometry(0, 1.75 - i * 0.28, 1.9, 22, 1),
          A = o.attributes.position;
        for (let j = 0; j < A.count; j++)
          if (A.getY(j) < 0 && Math.hypot(A.getX(j), A.getZ(j)) > 0.1) {
            const c = Math.round((Math.atan2(A.getX(j), A.getZ(j)) / tau) * 22) & 1;
            A.setXYZ(j, A.getX(j) * (c ? 1.05 : 0.84), A.getY(j) - (c ? 0.16 : 0), A.getZ(j) * (c ? 1.05 : 0.84));
          }
        o.computeVertexNormals();
        const q = new THREE.Mesh(o, C.pine);
        q.position.y = 1.85 + i * 1.05;
        q.rotation.y = i * 1.3;
        q.castShadow = q.receiveShadow = true;
        g.add(q);
      }
      // la estrella de la punta
      const e = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.16 : 0.38,
          a = (i * Math.PI) / 5;
        e[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
      }
      const m = new THREE.Mesh(
        new THREE.ExtrudeGeometry(e, { depth: 0.05, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 }),
        new THREE.MeshStandardMaterial({ color: '#ffd257', roughness: 0.35, emissive: '#ffb52e', emissiveIntensity: 0.55 }),
      );
      m.position.set(0, 7.2, -0.025);
      g.add(m);
      at(g, P.x, P.z, 0, py + 0.3);
    }
    // la tira de luces va apoyada en las ramas: el radio sale del piso que más sobresale a cada altura
    const vuelo = h => {
        let r = 0;
        for (let i = 0; i < 5; i++) {
          const k = (h - 0.9 - i * 1.05) / 1.9;
          if (k >= 0 && k < 1) r = Math.max(r, (1.75 - i * 0.28) * (1 - k));
        }
        return r + 0.04;
      },
      luz = i => {
        const a = i * 0.7,
          h = 1.0 + i * 0.079,
          r = vuelo(h);
        return [Math.cos(a) * r, h, Math.sin(a) * r];
      };
    {
      const L = [];
      for (let i = 0; i <= 69; i += 0.5) L.push(luz(i));
      at(group(tube(L, 0.014, C.dark, 280)), P.x, P.z, 0, py + 0.3);
    }
    this.gar = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.09, 7, 5),
      new THREE.MeshBasicMaterial({ toneMapped: false }),
      70,
    );
    for (let i = 0; i < 70; i++) {
      const [a, h, b] = luz(i);
      this.gar.setMatrixAt(i, M4.makeTranslation(P.x + a, py + 0.3 + h, P.z + b));
    }
    this.gar.setColorAt(0, new THREE.Color());
    S.add(this.gar);
    this.gc = ['#ff5a4a', '#ffd257', '#58d7ff', '#7dff9a'].map(c => new THREE.Color(c));
    for (const a of [0.5, 2.6, 3.7, 5.7]) {
      const x = P.x + Math.cos(a) * 7,
        z = P.z + Math.sin(a) * 7;
      at(bench(0, 0), x, z, Math.atan2(-Math.cos(a), -Math.sin(a)), py);
      this.cir(x, z, 0.7);
    }
    this.spr = [0.3, 1.9, 3.4, 5].map(a => [P.x + Math.cos(a) * 2.6, P.z + Math.sin(a) * 2.6]);
    this.drops = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.045, 5, 4),
      new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.75 }),
      240,
    );
    this.drops.count = 0;
    this.drops.frustumCulled = false;
    S.add(this.drops);
    // cartel del pueblo
    const cz = SPOTS.cartel.z,
      cy = SPOTS.cartel.y;
    at(
      group(
        box(0.2, 3.9, 0.14, C.wood, -3, -0.5, 0),
        box(0.2, 3.9, 0.14, C.wood, 3, -0.5, 0),
        box(6.6, 1.9, 0.2, col('#1a2432', 0.6), 0, 1.35, 0),
        box(6.9, 0.14, 0.36, C.trim, 0, 3.25, 0),
      ),
      0,
      cz,
      0,
      cy,
    );
    this.box(0, cz, 0, 3.3, 0.2, cy + 3.4);
    const sg = (this.sg = sign(ROTULO, 6.1, 1.35, '#ffd27a', true));
    sg.position.set(0, cy + 2.1, cz - 0.12);
    sg.rotation.y = Math.PI;
    S.add(sg);
    const sb = (this.sb = sign('BIENVENIDOS A', 3, 0.36, '#6fdcff'));
    sb.position.set(0, cy + 2.94, cz - 0.12);
    sb.rotation.y = Math.PI;
    S.add(sb);
    for (const [t, w, h, y, c] of [
      ['¡VUELVE PRONTO!', 5.2, 0.95, 2.35, '#ffd27a'],
      ['y apaga la luz al salir', 3.6, 0.4, 1.68, '#6fdcff'],
    ]) {
      const q = sign(t, w, h, c);
      q.position.set(0, cy + y, cz + 0.12);
      S.add(q);
      this.glows.push(q);
    }
    this.em.push({ x: 0, y: cy + 4.8, z: cz - 3, c: '#ffce85', k: 24, g: 'sign' });
    // edificios
    for (const b of BUILDINGS) {
      const bi = BUILDINGS.indexOf(b),
        key = b.id || { Discos: 'discos', Zapatería: 'zapatos', Correos: 'correos', Banco: 'banco' }[b.name],
        cu = this.curtain(bi),
        W = b.kind === 'house' ? (b.id ? cu.clone() : cu) : key ? (b.id ? showcase(key) : this.extra(showcase(key))) : cu,
        W2 = b.id ? cu.clone() : cu,
        g = building(b, W, W2);
      if (b.id === 'hertha') W.emissive.set('#ffc8e8');
      g.position.set(b.x, b.y, b.z);
      g.rotation.y = b.yaw;
      const lv = [];
      g.traverse(o => {
        if (o.userData.live) lv.push(o);
      });
      g.updateMatrixWorld(true);
      for (const o of lv) S.attach(o);
      if (g.bulbs) {
        this.cb2 = new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false });
        g.updateMatrixWorld(true);
        for (const e of g.bulbs) {
          e.material = this.cb2;
          e.castShadow = false;
          S.add(e);
          e.position.applyMatrix4(g.matrixWorld);
        }
      }
      put(g);
      this.box(b.x, b.z, b.yaw, b.w / 2, b.d / 2, b.y + b.h + (b.kind === 'house' ? (b.two ? 4.9 : 2.3) : 1.4), 0, -b.d / 2);
      if (b.kind === 'house')
        for (const k of [-1, 1]) this.box(b.x, b.z, b.yaw, b.w / 4 + 0.35, 0.1, b.y + 0.8, k * (b.w / 4 + 1.15), 4.2);
      const post = (x, z, r) => this.cir(...loc(b, x, z), r);
      if (b.kind === 'gas') for (const x of [-4, -2, 2, 4]) post(x, 4.6, Math.abs(x) === 2 ? 0.75 : 0.25);
      if (b.kind === 'bank') for (const x of [-3, -1.2, 1.2, 3]) post(x, 0.9, 0.4);
      if (b.kind === 'school') post(6.9, 1.2, 0.15);
      if (b.kind === 'radio') this.box(b.x, b.z, b.yaw, 1.5, 1.5, b.y + 12, -b.w / 2 - 2.6, -b.d / 2);
      if (b.kind === 'garage') {
        post(b.w / 2 + 0.9, 0.6, 0.6);
        post(b.w / 2 + 2, 0.4, 0.4);
      }
      {
        const flat = (geo, lx, lz, m, dy = 0.035) => {
          const o = new THREE.Mesh(geo, m),
            [x, z] = loc(b, lx, lz);
          o.rotation.x = -Math.PI / 2;
          const q = group(o);
          q.position.set(x, b.y + dy, z);
          q.rotation.y = b.yaw;
          put(q);
        };
        if (b.kind === 'gas') {
          for (const k of [-1, 1]) flat(new THREE.PlaneGeometry(0.12, 4.4), k * 3.4, 4.6, C.line, 0.045);
        }
        if (b.kind === 'radio') {
          flat(new THREE.PlaneGeometry(b.w, 1.5), 0, 0.8, C.side, 0.05);
        }
      }
      if (g.signs) this.sigs.push(...g.signs.map(s => ({ s, id: b.id })));
      const E = loc(b, 0, b.kind === 'house' ? 2.6 : 3.2);
      this.em.push({ x: E[0], y: b.y + 2.7, z: E[1], c: b.sc || '#ffc27a', k: b.id ? 9 : 6, g: b.id ? 'h:' + b.id : 'c' });
      if (g.lampBox) {
        const [x, z] = loc(b, 0, 4.6);
        this.em.push({ x, y: b.y + 4.2, z, c: '#fff1d6', k: 16, g: 'h:' + b.id });
      }
      if (b.id) {
        const hs = b.kind === 'house',
          off = b.kind === 'garage' ? 1.8 : b.kind === 'gas' ? 0.4 : b.kind === 'cinema' ? 3.2 : hs ? 1.4 : 1.6,
          nz = hs ? 5.2 : b.kind === 'cinema' ? 2.1 : b.kind === 'garage' || b.kind === 'school' ? 1.45 : 2;
        this.houses[b.id] = { W, W2, lit: 0, t: 0, b };
        const V = (lx, y, lz) => {
          const [x, z] = loc(b, lx, lz);
          return new V3(x, y === null ? ground(x, z) : b.y + y, z);
        };
        const p = (this.places[b.id] = {
          pos: V(off, null, nz),
          r: 2.1,
          who: true,
          y: b.y + (hs ? 6.8 : b.h + 2.6),
          at: V(0, 0, 0),
          cam: V(-2.2, 2.9, hs ? 11.4 : b.kind === 'garage' ? 8.6 : 10.2),
          tgt: V(0.4, 1.75, 0.5),
        });
        if (b.kind === 'cinema') {
          p.cam = V(-5, 2.4, 11.4);
          p.tgt = V(0, 3.5, 0);
        }
        if (b.kind === 'radio') {
          p.cam = V(-3, 2.6, 9.5);
        }
      }
    }
    // cuadro de la plaza con el gato
    const Q = SPOTS.cuadro,
      led = (this.led = glow('#ff4a3a', 3)),
      cab = group(
        rbox(1.7, 2.1, 0.75, col('#e0a92f', 0.6), 0, 0.15, 0, 0.05),
        box(1.45, 1.75, 0.05, col('#c8932a', 0.6), 0, 0.32, 0.38),
        box(2.1, 0.5, 1.1, C.stone, 0, -0.35, 0),
        sphere(0.07, led, 0.5, 1.95, 0.42, 8),
      );
    cab.position.set(Q.x, Q.y, Q.z);
    cab.rotation.y = Q.look;
    S.add(cab);
    this.cir(Q.x, Q.z, 1);
    const tr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.7),
      new THREE.MeshStandardMaterial({
        map: canvasTex(128, 128, x => {
          x.fillStyle = '#ffd428';
          x.beginPath();
          x.moveTo(64, 8);
          x.lineTo(122, 116);
          x.lineTo(6, 116);
          x.fill();
          x.strokeStyle = '#111';
          x.lineWidth = 8;
          x.stroke();
          x.fillStyle = '#111';
          x.beginPath();
          x.moveTo(70, 36);
          x.lineTo(46, 78);
          x.lineTo(62, 78);
          x.lineTo(54, 106);
          x.lineTo(84, 66);
          x.lineTo(67, 66);
          x.fill();
        }),
        transparent: true,
      }),
    );
    tr.position.set(-0.05, 1.3, 0.42);
    cab.add(tr);
    const cat = (this.cat = gato());
    cat.scale.setScalar(1.25);
    cat.rotation.y = -0.2;
    // encima de una manta doblada que le ha puesto alguien
    cab.add(rbox(1.15, 0.07, 0.68, col('#b8473d', 0.95), 0, 2.24, 0, 0.03), rbox(1.17, 0.02, 0.1, C.white, 0, 2.3, 0.2, 0.008));
    cat.position.y = 2.31;
    cab.add(cat);
    const spot = (id, d, side, camD, camS, tY, r, y, who) => {
      const s = SPOTS[id],
        f = { x: s.x, z: s.z, yaw: s.look },
        [x, z] = loc(f, side, d),
        [cx, cz2] = loc(f, camS, camD);
      this.places[id] = {
        pos: new V3(x, ground(x, z), z),
        r,
        y: s.y + y,
        who,
        at: new V3(s.x, s.y, s.z),
        cam: new V3(cx, Math.max(s.y, ground(cx, cz2)) + 2.3, cz2),
        tgt: new V3(s.x, s.y + tY, s.z),
      };
    };
    spot('cuadro', 1.7, 0.6, 6.4, 2.2, 1.3, 2.3, 3.6);
    spot('farola', 1.1, 0.5, 6.6, -2, 1.9, 1.9, 5.4);
    spot('cartel', 2.2, 0, 7, 1.5, 1.8, 2.6, 4.3);
    {
      // papeles que se leen al pararse: el aviso de La Muestra, colgado del cartel, y el de la zapatilla, en la farola
      const papel = (w, h, d) => {
          const t = canvasTex(w * 300, h * 300, x => {
            x.fillStyle = '#f7f0dc';
            x.fillRect(0, 0, w * 300, h * 300);
            x.textAlign = 'center';
            d(x, w * 300, h * 300);
          });
          return box(w, h, 0.02, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0, 0, 0);
        },
        f = (x, s, t, X, Y, c = '#1b222c') => {
          x.font = `700 ${s}px "Barlow Condensed"`;
          x.fillStyle = c;
          x.fillText(t, X, Y);
        },
        mu = group(
          papel(1.7, 0.94, (x, w) => {
            f(x, 74, 'LA MUESTRA', w / 2, 74, '#c7362c');
            f(x, 35, 'Cada cual enseña lo suyo.', w / 2, 124);
            f(x, 33, 'Este año se vota quién equipa el aula.', w / 2, 168);
            f(x, 40, 'haber quien gana', w / 2, 224, '#5b6470');
            x.strokeStyle = '#d02a20';
            x.lineWidth = 6;
            x.beginPath();
            for (const k of [0, 9, 18]) {
              x.moveTo(w / 2 - 128, 206 + k);
              x.lineTo(w / 2 + 128, 200 + k);
            }
            x.stroke();
            f(x, 44, '¡A ver quién gana!', w / 2, 270, '#d02a20');
          }),
          [-0.7, 0.7].map(k => cyl(0.012, 0.012, 0.24, C.dark, k, 0.92, 0, 6)),
        );
      mu.position.set(1.55, cy + 0.24, cz);
      mu.rotation.y = Math.PI;
      S.add(mu);
      const L = SPOTS.farola,
        c = this.places.farola.pos,
        za = papel(0.42, 0.5, (x, w) => {
          f(x, 30, 'SE BUSCA', w / 2, 32, '#c7362c');
          f(x, 27, 'ZAPATILLA', w / 2, 60);
          x.fillStyle = '#2f8f89';
          x.beginPath();
          x.moveTo(24, 104);
          x.quadraticCurveTo(22, 78, 46, 78);
          x.quadraticCurveTo(66, 92, 98, 94);
          x.quadraticCurveTo(108, 98, 104, 106);
          x.closePath();
          x.fill();
          f(x, 14, 'Preguntar en el refugio', w / 2, 134);
        }),
        a = Math.atan2(c.x - L.x, c.z - L.z);
      za.position.set(L.x + Math.sin(a) * 0.15, L.y + 1.7, L.z + Math.cos(a) * 0.15);
      za.rotation.y = a;
      S.add(za);
    }
    {
      const B = BUILDINGS.find(b => b.name === 'Banco'),
        [x, z] = loc(B, 1.3, 2.5);
      Object.assign(SPOTS.bruno, { x, z, look: B.yaw, y: ground(x, z) });
    }
    spot('bruno', 0, 0, 5.5, -1.6, 1.3, 2.1, 2.6, true);
    spot('caseta', 2.8, 0.4, 8.6, -2, 1.6, 2.2, 4.4);
    spot('deposito', 4.4, 0, 12.5, 3.4, 3, 2.2, 5, true);
    {
      const s = SPOTS.caseta;
      at(
        group(
          box(3.6, 4, 3, tmat('plaster', '#d9d2c0'), 0, -1, 0, 0.4),
          box(4, 0.24, 3.4, C.dark, 0, 3, 0),
          box(1.6, 2.3, 0.12, C.metal, 0, 0, 1.52),
          [0, 1, 2, 3].map(i => box(1.3, 0.08, 0.08, C.dark, 0, 1.5 + i * 0.17, 1.6)),
          warn(0.72, 1.28, 1.85, 1.53),
          // por detrás y a los lados también es una caseta: zócalo, rejillas de ventilación, aisladores y la bajada del cable
          box(3.72, 0.9, 3.12, C.curb, 0, -0.9, 0, 0),
          [-1, 1].map(k => [
            box(0.04, 0.9, 1.5, C.dark, k * 1.8, 1.5, 0),
            [0, 1, 2, 3, 4].map(i => box(0.12, 0.05, 1.4, C.metal, k * 1.86, 1.58 + i * 0.17, 0)),
          ]),
          box(1.9, 0.8, 0.04, C.dark, 0, 1.6, -1.5),
          [0, 1, 2, 3].map(i => box(1.8, 0.05, 0.12, C.metal, 0, 1.68 + i * 0.19, -1.56)),
          (o => ((o.rotation.y = Math.PI), o))(warn(0.5, -1.35, 1.75, -1.53)),
          [-1, 0, 1].map(k => [
            cyl(0.07, 0.1, 0.3, C.white, k * 0.6, 3.24, 0, 10),
            cyl(0.13, 0.13, 0.05, C.white, k * 0.6, 3.34, 0, 10),
          ]),
          box(0.09, 3, 0.09, C.metal, 1.5, 0, -1.55),
        ),
        s.x,
        s.z,
        s.look,
      );
      this.box(s.x, s.z, s.look, 1.8, 1.5, s.y + 3.2);
    }
  }
  funPlaces(at) {
    for (const id in FUN) {
      const f = FUN[id];
      if (id === 'bazar') continue;
      if (f.stop) {
        const q = this.stops[f.stop];
        f.x = q.px;
        f.z = q.pz;
        f.y = ground(q.px, q.pz, 99);
      }
      let x = f.x,
        z = f.z,
        y = f.y;
      if (id === 'pc') {
        [x, z] = loc(
          BUILDINGS.find(b => b.id === 'taller'),
          -3,
          2.6,
        );
        y = ground(x, z);
        f.x = x;
        f.z = z;
      }
      if (id === 'arcade') {
        [x, z] = loc(
          BUILDINGS.find(b => b.id === 'omar'),
          -3.7,
          1.7,
        );
        y = ground(x, z);
        f.x = x;
        f.z = z;
      }
      this.places[id] = {
        fun: true,
        pos: new V3(x, y, z),
        r:
          {
            faro: 3,
            barca: 4.6,
            noria: 2.4,
            pesca: 2.2,
            barro: 2.6,
            bajada: 3,
            vuelta: 2.4,
            tren: 3.5,
            tren1: 3.5,
            tren2: 3.5,
            cisne: 2.4,
            presa: 3,
            granja: 3.4,
            camping: 4,
            futbol: 5,
            molinos: 3,
            fuente: 2.4,
            torre: 2.2,
            trafo: 1.9,
            contador: 2,
            pc: 2,
            cabina: 1.8,
            caja: 1.8,
            muneco: 2.6,
            gnomo: 1.9,
          }[id] || 2,
        y: y + 3,
        at: new V3(x, y, z),
        cam: new V3(x + 6, y + 4, z + 6),
        tgt: new V3(x, y + 1, z),
      };
    }
    {
      const b = BUILDINGS.find(q => q.id === 'omar'),
        [x, z] = loc(b, -3.7, 0.65),
        g = group(
          rbox(0.95, 0.9, 0.9, col('#7a4fb5', 0.5), 0, 0, 0, 0.05),
          rbox(0.95, 1.05, 0.5, col('#7a4fb5', 0.5), 0, 0.9, -0.2, 0.05),
          box(0.95, 0.3, 0.75, col('#efb62c'), 0, 1.85, -0.08),
          box(0.72, 0.1, 0.3, C.dark, 0, 0.9, 0.2),
          sphere(0.05, col('#c7362c'), -0.2, 1.1, 0.24, 8),
        );
      at(g, x, z, b.yaw);
      this.cir(x, z, 0.6);
      this.scr = new THREE.MeshBasicMaterial({ color: '#58d7ff', toneMapped: false });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), this.scr);
      s.position.set(
        ...loc({ x, z, yaw: b.yaw }, 0, 0.07).slice(0, 1),
        ground(x, z) + 1.45,
        loc({ x, z, yaw: b.yaw }, 0, 0.07)[1],
      );
      s.rotation.y = b.yaw;
      this.scene.add(s);
    }
  }
  lamps(at) {
    const S = this.scene,
      P = PLAZA;
    // farolas a lo largo de las calles
    const near = (x, z, r) =>
      this.BOX.some(b => {
        const dx = x - b.x,
          dz = z - b.z;
        return Math.abs(dx * b.c - dz * b.s) < b.hw + r && Math.abs(dx * b.s + dz * b.c) < b.hd + r;
      }) ||
      this.CIR.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + r) ||
      Object.values(this.places).some(p => Math.hypot(p.pos.x - x, p.pos.z - z) < (p.fun ? 1.5 : 3.4));
    const lamp = (x, z, r) => {
      const y = ground(x, z);
      at(
        group(
          cyl(0.09, 0.14, 4.1, C.dark, 0, 0, 0, 8),
          cyl(0.2, 0.24, 0.5, C.dark, 0, 0, 0, 8),
          box(0.1, 0.1, 1.1, C.dark, 0, 4, 0.45),
          cyl(0.26, 0.12, 0.24, C.dark, 0, 3.86, 0.95, 10),
        ),
        x,
        z,
        r,
      );
      this.cir(x, z, 0.2);
      const lx = x + Math.sin(r) * 0.95,
        lz = z + Math.cos(r) * 0.95;
      this.LP.push([lx, y + 3.84, lz]);
      this.em.push({ x: lx, y: y + 3.4, z: lz, c: '#ffb66b', k: 24, g: 'lamp' });
    };
    lamp(SPOTS.farola.x, SPOTS.farola.z, Math.PI - 0.1);
    for (const a of [1.5, 2.95, 4.45, 6.1])
      lamp(P.x + Math.cos(a) * 8.4, P.z + Math.sin(a) * 8.4, Math.atan2(-Math.cos(a), -Math.sin(a)));
    for (const r of ROADS)
      if (r.kind === 'town') {
        let k = 1;
        for (let i = 6; i < r.S.length - 3; i += 11) {
          const p = r.S[i];
          if (r.from !== undefined && (p.x < r.from || p.x > r.to)) continue;
          k = -k;
          for (const s of [k, -k]) {
            const o = r.w + 0.5,
              x = p.x + p.tz * o * s,
              z = p.z - p.tx * o * s;
            if (
              near(x, z, 0.5) ||
              nearestRoad(x, z).d < nearestRoad(x, z).r.w + 0.35 ||
              this.LP.some(l => Math.hypot(l[0] - x, l[2] - z) < 7)
            )
              continue;
            lamp(x, z, Math.atan2(p.x - x, p.z - z));
            break;
          }
        }
      }
    // atrezo de la calle
    const bz = id => BUILDINGS.find(b => b.id === id);
    for (const [c, b, lx, lz, r, kind, placa] of [
      ['#b3443a', bz('taller'), -8.2, -2.7, 0, 'turismo', '8088'],
      ['#5f8f6a', bz('taller'), -10.8, -2.9, 0.04, 'familiar', '1969'],
      ['#d9b45a', bz('gasolinera'), 0, 7.6, Math.PI / 2, 'turismo', '0386'],
      ['#4b6a8c', BUILDINGS.find(q => q.kind === 'station'), 9.8, -1.6, 0.4, 'camioneta', '1998'],
    ]) {
      const [x, z] = loc(b, lx, lz);
      if (nearestRoad(x, z).d < nearestRoad(x, z).r.w + 1) continue;
      const coche = at(car(c, 0, 0, 0, { kind, placa }), x, z, b.yaw + r);
      // en los solares, encima de la losa; si no, apoyado en la cuesta
      if (b.kind !== 'garage') inclina(coche, 1.5, 0.8);
      else coche.position.y = b.y + 0.04;
      for (const s of [-1.1, 0, 1.1]) this.cir(x + Math.sin(b.yaw + r) * s, z + Math.cos(b.yaw + r) * s, 0.95);
    }
    // aparcamiento de zahorra al lado del taller, con sus rayas
    {
      const b = bz('taller'),
        [x, z] = loc(b, -9.5, -2.75),
        g = group(
          (() => {
            const o = cimiento(6.2, 5.4, x, z, b.yaw, b.y, 0, 0, C.curb);
            o.position.y -= 0.05;
            return o;
          })(),
          pisa(box(6, 0.06, 5.2, col('#a39a8b', 1), 0, -0.03, 0)),
          [-2.75, 0, 2.75].map(k => box(0.08, 0.01, 4.4, C.white, k, 0.031, 0)),
          [-1.35, 1.35].map(k => box(1.5, 0.12, 0.2, C.curb, k, 0.03, -2.25)),
        );
      g.position.set(x, b.y, z);
      g.rotation.y = b.yaw;
      this.put(g);
    }
    const S0 = ROADS[0].S;
    [
      [-34, -1, 0],
      [-9, -1, 0],
      [11, 1, 1],
      [30, -1, 0],
      [-19, 1, 1],
      [24, 1, 0],
      [46, -1, 1],
    ].forEach(([x, s, k]) => {
      const p = S0.reduce((b, q) => (Math.abs(q.x - x) < Math.abs(b.x - x) ? q : b)),
        o = 3.3 + 0.55,
        X = p.x + p.tz * s * o,
        Z = p.z - p.tx * s * o;
      if (near(X, Z, 0.4) || nearestRoad(X, Z).d < nearestRoad(X, Z).r.w + 0.3) return;
      {
        const r = col('#c7362c', 0.45),
          gr = col('#3f6f5a', 0.6);
        at(
          k
            ? group(
                cyl(0.24, 0.26, 0.08, r, 0, 0, 0, 14),
                cyl(0.16, 0.18, 0.55, r, 0, 0.06, 0, 14),
                cyl(0.2, 0.2, 0.05, r, 0, 0.6, 0, 14),
                sphere(0.165, r, 0, 0.64, 0, 14),
                cyl(0.05, 0.05, 0.07, r, 0, 0.78, 0, 6),
                cyl(0.07, 0.07, 0.46, r, 0, 0.42, 0, 10, 'x'),
                cyl(0.085, 0.085, 0.06, C.metal, 0.24, 0.42, 0, 8, 'x'),
                cyl(0.085, 0.085, 0.06, C.metal, -0.24, 0.42, 0, 8, 'x'),
                cyl(0.1, 0.1, 0.14, C.metal, 0, 0.36, 0.17, 10, 'z'),
              )
            : group(
                cyl(0.27, 0.23, 0.82, gr, 0, 0.04, 0, 14),
                [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
                  box(0.03, 0.74, 0.03, C.dark, Math.cos((i * tau) / 8) * 0.262, 0.08, Math.sin((i * tau) / 8) * 0.262),
                ),
                torus(0.28, 0.035, C.dark, 0, 0.87, 0),
                cyl(0.2, 0.2, 0.02, C.dark, 0, 0.85, 0, 14),
              ),
          X,
          Z,
          Math.atan2(p.x - X, p.z - Z),
        );
      }
      this.cir(X, Z, 0.3);
    });
    {
      const p = SPOTS.farola,
        g = group(
          sphere(0.12, col('#8d96a8'), 0, 0.12, 0, 10),
          sphere(0.07, col('#7a8398'), 0, 0.25, 0.08, 8),
          cyl(0, 0.02, 0.06, col('#e2712a'), 0, 0.23, 0.15, 5, 'z'),
        );
      g.children[0].scale.set(0.8, 0.8, 1.4);
      this.pigeon = g;
      g.position.set(p.x, p.y + 4.12, p.z - 0.5);
      S.add(g);
    }
    {
      const b = bz('julia'),
        [x, z] = loc(b, b.w * 0.3, -b.d + 1.5);
      this.smoke = smokeFx(9);
      this.smoke.position.set(x, b.y + b.h + 1.8, z);
      this.smoke.scale.setScalar(1.3);
      S.add(this.smoke);
    }
  }
  /** Cables enterrados: del cuadro de la plaza sale uno para cada edificio. */
  people() {
    const S = this.scene;
    this.npc = {};
    for (const id in FOLKS) {
      if (!this.places[id]) continue;
      this.npc[id] = 1;
      const n = person(id),
        p = this.places[id];
      n.position.copy(p.pos);
      n.rotation.y = Math.atan2(p.cam.x - p.pos.x, p.cam.z - p.pos.z);
      n.home = n.position.clone();
      n.hr = n.rotation.y;
      p.n = n;
      S.add(n);
    }
    const h = (this.hero = hero());
    S.add(h);
    this.rides = { mono: monopatin(), bici: bike(), moto: moto() };
    for (const q of Object.values(this.rides)) {
      for (const w of q.w) {
        fuse(w.spin, true);
        w.userData.live = true;
      }
      if (q.crank) {
        fuse(q.crank, true);
        q.crank.userData.live = true;
      }
      fuse(q);
    }
    for (const k in this.rides) {
      this.rides[k].visible = false;
      h.add(this.rides[k]);
      this.rides[k].traverse(o => {
        o.castShadow = true;
      });
    }
    this.me = { x: -12, z: -3.6, y: 6, vy: 0, yaw: 1, v: 0, to: null, ph: 0, ride: null, st: 0 };
    this.cy = 1;
    this.cp = 0.26;
    this.distK = 1;
    this.torch = new THREE.SpotLight('#ffe2b0', 0, 24, 0.5, 0.6, 1.3);
    S.add(this.torch, this.torch.target);
    this.dest = torus(0.38, 0.05, glow('#ffc06a', 3), 0, 0.09, 0);
    this.dest.visible = false;
    S.add(this.dest);
    const bm = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.6, 0.9, 0.35),
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
      alphaMap: canvasTex(4, 64, x => {
        const g = x.createLinearGradient(0, 0, 0, 64);
        g.addColorStop(0, '#000');
        g.addColorStop(1, '#fff');
        x.fillStyle = g;
        x.fillRect(0, 0, 4, 64);
      }),
    });
    this.beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 7, 24, 1, true), bm);
    this.beacon.visible = false;
    S.add(this.beacon);
  }
  /** Baja de lo que sea sin avisar (al cambiar de escena). */
  endMode() {
    this.mode = null;
    this.hero.visible = true;
    this.hero.scale.setScalar(1);
    const g = this.swans[0];
    if (g.ridden) {
      g.ridden = false;
      [g.position.x, g.position.z, g.rotation.y] = g.home;
    }
    this.life.raceEnd();
  }
  /** Ropa y pintura compradas en el bazar. */
  dress(o = {}) {
    const P = this.hero.parts,
      m = P.mats;
    m.co.color.set(o.jacket || '#e8912d');
    m.hat.color.set(o.hat?.startsWith('lana:') ? o.hat.slice(5) : '#2f7f8c');
    m.bu.color.set(o.scarf || '#b5453c');
    m.pk.color.set(o.pack || '#3c6a86');
    m.pk2.color.copy(m.pk.color).multiplyScalar(0.66);
    this.rides.mono.paint.color.set(o.board || '#c7362c');
    this.sinGorro = o.hat === 'nada';
    m.hm.color.set(o.helmet || '#c7362c');
    P.jet.children.forEach(q => q.material?.userData.own && q.material.color.copy(m.hm.color));
    this.rides.bici.paint.color.set(o.bike || '#2f9fa8');
    this.rides.moto.paint.color.set(o.moto || '#c7362c');
    this.trailC = null;
    if (P.xhat) {
      P.cabeza.remove(P.xhat);
      P.xhat = null;
    }
    const mk = !o.hat || this.sinGorro || o.hat.startsWith('lana:') ? null : this.sombrero(o.hat);
    if (mk) {
      P.xhat = mk;
      P.xhat.traverse(q => {
        q.castShadow = true;
      });
      P.cabeza.add(P.xhat);
    }
    this.hats();
  }
  /** Un gorro del bazar, suelto. */
  sombrero(v) {
    const y = 1.21,
      z = -0.012;
    if (!v || v.startsWith('lana:')) return gorroDe('lana', v ? v.slice(5) : '#2f7f8c');
    if (v === 'corona') {
      const m = col('#e6b53c', 0.25, 0.9),
        g = group(
          cyl(0.215, 0.205, 0.07, m, 0, y, z, 40),
          torus(0.212, 0.012, m, 0, y + 0.004, z),
          torus(0.218, 0.01, m, 0, y + 0.07, z),
          [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
            const a = (i / 8) * tau;
            return [
              cyl(0.004, 0.05, 0.12, m, Math.cos(a) * 0.206, y + 0.06, z + Math.sin(a) * 0.206, 4),
              sphere(0.02, col(i % 2 ? '#c7362c' : '#58d7ff', 0.2), Math.cos(a) * 0.206, y + 0.19, z + Math.sin(a) * 0.206, 10),
              sphere(
                0.014,
                col(i % 2 ? '#58d7ff' : '#c7362c', 0.2),
                Math.cos(a + 0.39) * 0.222,
                y + 0.036,
                z + Math.sin(a + 0.39) * 0.222,
                8,
              ),
            ];
          }),
        );
      g.traverse(o => o.isMesh && (o.material.side = 2));
      return g;
    }
    if (v === 'bombilla')
      return group(
        tube(
          Array.from({ length: 13 }, (_, i) => [
            Math.cos((i / 12) * Math.PI) * 0.214,
            1.13 + Math.sin((i / 12) * Math.PI) * 0.222,
            z,
          ]),
          0.013,
          C.dark,
          30,
        ),
        [0, 1, 2].map(i => cyl(0.04 - i * 0.002, 0.038 - i * 0.002, 0.02, C.metal, 0, 1.352 + i * 0.021, z, 18)),
        sphere(0.092, glow('#ffd77a', 2.2), 0, 1.5, z, 22),
        cyl(0.066, 0.04, 0.07, glow('#ffd77a', 1.6), 0, 1.41, z, 20),
      );
    return gorroDe(v);
  }
  hats() {
    const P = this.hero.parts,
      k = !!this.me.ride;
    P.helmet.visible = this.me.ride === 'bici' || this.me.ride === 'mono';
    P.jet.visible = this.me.ride === 'moto';
    P.tl.visible = !k;
    P.cap.visible = !k && !P.xhat && !this.sinGorro;
    if (P.xhat) P.xhat.visible = !k;
  }
  ride(k) {
    const m = this.me;
    if (this.mode) k = null;
    m.ride = k;
    for (const r in this.rides) this.rides[r].visible = r === k;
    m.to = null;
    this.hats();
  }
  amparoAt(id) {
    const p = this.places.amparo,
      n = p.n,
      q = this.places[id];
    if (!q || id === 'amparo') {
      n.position.copy(n.home);
      n.rotation.y = n.hr;
      this.aid = 'amparo';
      return;
    }
    this.aid = id;
    const o = new V3(q.cam.x - q.pos.x, 0, q.cam.z - q.pos.z).normalize(),
      s = new V3(-o.z, 0, o.x);
    n.position
      .copy(q.pos)
      .addScaledVector(s, q.who ? -1.15 : -0.95)
      .addScaledVector(o, q.who ? 0.15 : 0);
    n.position.y = ground(n.position.x, n.position.z);
    n.rotation.y = Math.atan2(q.cam.x - n.position.x, q.cam.z - n.position.z);
  }
  stand(id) {
    const p = this.places[id];
    if (!p) return;
    const m = this.me,
      o = new V3(p.cam.x - p.pos.x, 0, p.cam.z - p.pos.z).normalize(),
      s = new V3(-o.z, 0, o.x),
      q = p.pos.clone().addScaledVector(s, 1.1).addScaledVector(o, 0.7);
    m.x = q.x;
    m.z = q.z;
    m.yaw = Math.atan2(p.pos.x - q.x, p.pos.z - q.z);
    this.cy = Math.atan2(-o.x, -o.z);
    m.to = null;
    m.v = 0;
    this.push();
    m.y = ground(m.x, m.z);
    m.vy = 0;
    this.ct = null;
  }
  put2(x, z, yaw = this.me.yaw) {
    const m = this.me;
    m.x = x;
    m.z = z;
    m.y = ground(x, z);
    m.vy = 0;
    m.v = 0;
    m.to = null;
    m.yaw = yaw;
    this.cy = yaw;
    this.ct = null;
  }
  push() {
    const m = this.me,
      R = m.ride ? 0.5 : 0.32;
    for (let k = 0; k < 2; k++) {
      for (const b of this.BOX) {
        const dx = m.x - b.x,
          dz = m.z - b.z;
        if (Math.abs(dx) > b.R + 1 || Math.abs(dz) > b.R + 1 || m.y > b.top) continue;
        const u = dx * b.c - dz * b.s,
          v = dx * b.s + dz * b.c,
          a = b.hw + R - Math.abs(u),
          e = b.hd + R - Math.abs(v);
        if (a <= 0 || e <= 0) continue;
        let nu = u,
          nv = v;
        if (a < e) nu = (u < 0 ? -1 : 1) * (b.hw + R);
        else nv = (v < 0 ? -1 : 1) * (b.hd + R);
        m.x = b.x + nu * b.c + nv * b.s;
        m.z = b.z - nu * b.s + nv * b.c;
      }
      for (const c of this.CIR) {
        const dx = m.x - c[0],
          dz = m.z - c[1],
          r = c[2] + R;
        if (dx > r || dx < -r || dz > r || dz < -r) continue;
        const d = Math.hypot(dx, dz) || 0.01;
        if (d < r) {
          m.x = c[0] + (dx / d) * r;
          m.z = c[1] + (dz / d) * r;
        }
      }
      if (!m.ride)
        for (const id in this.npc) {
          if (!this.places[id].n.visible) continue;
          const n = this.places[id].n.position,
            dx = m.x - n.x,
            dz = m.z - n.z,
            d = Math.hypot(dx, dz) || 0.01;
          if (d < 0.65) {
            m.x = n.x + (dx / d) * 0.65;
            m.z = n.z + (dz / d) * 0.65;
          }
        }
      this.life?.push(m, R);
    }
    // en el túnel de la carretera se entra; en el resto del borde, no
    const t = Math.abs(m.x) > 134 && BOCAS.find(b => b.coches === Math.sign(m.x));
    if (t) {
      const dx = m.x - t.x,
        dz = m.z - t.z,
        v = -(dx * Math.sin(t.yaw) + dz * Math.cos(t.yaw)),
        u = Math.abs(dx * Math.cos(t.yaw) - dz * Math.sin(t.yaw));
      if (u < 3.4 && v > -7) {
        if (v > 0.5 && !this.tunel) {
          this.tunel = true;
          this.cb?.tunel?.(BOCAS.find(b => b.coches === -t.coches));
        }
        if (v > 1.6) {
          m.x = t.x - Math.sin(t.yaw) * 1.6 + dx + v * Math.sin(t.yaw);
          m.z = t.z - Math.cos(t.yaw) * 1.6 + dz + v * Math.cos(t.yaw);
        }
        return;
      }
    }
    m.x = clamp(m.x, -137, 137);
    m.z = clamp(m.z, -104, 160);
  }
  /** Sale por la otra boca del túnel, mirando hacia fuera. */
  sale(b) {
    const m = this.me,
      s = Math.sin(b.yaw),
      c = Math.cos(b.yaw);
    Object.assign(m, { x: b.x + s * 3.5, z: b.z + c * 3.5, yaw: b.yaw, to: null, way: null, air: false, vy: 0 });
    m.y = ground(m.x, m.z);
    this.cy = b.yaw;
    this.tunel = false;
  }
  /** Le pone un helado en la mano (color) o se lo quita (null). */
  helado(c) {
    const P = this.hero.parts;
    if (P.hel) {
      P.B.remove(P.hel);
      P.hel = null;
    }
    if (!c) return;
    P.hel = group(
      cyl(0.045, 0.008, 0.15, col('#d9a45a'), 0, -0.05, 0, 10),
      sphere(0.062, col(c, 0.55), 0, 0.125, 0, 14),
      sphere(0.045, col(c, 0.55), 0.012, 0.185, 0, 12),
    );
    P.hel.position.set(0, -0.42, 0.05);
    P.hel.rotation.x = 1.35;
    P.hel.traverse(o => (o.castShadow = true));
    P.B.add(P.hel);
  }
  /** ¿Se puede pisar? Ni aguas hondas ni paredones. */
  can(x, z, y) {
    const g = ground(x, z, y + 0.7);
    if (g > y + 0.75 || !enSendero(x, z)) return false;
    if (onDeck(x, z) && g > -0.2) return true;
    const w = water(x, z);
    return !(w !== null && w - g > 0.55);
  }
  walkTick(dt) {
    const m = this.me,
      K = this.keys,
      on = this.walk && !this.frozen && !this.halt;
    if (this.mode) {
      this.mode.tick(dt, on, K);
      this.nearTick(on);
      return;
    }
    const top = { mono: 7.8, bici: 10.5, moto: 15.5 }[m.ride] || 4;
    let fx = 0,
      fz = 0;
    if (on) {
      fx = (K.has('d') || K.has('arrowright') ? 1 : 0) - (K.has('a') || K.has('arrowleft') ? 1 : 0);
      fz = (K.has('w') || K.has('arrowup') ? 1 : 0) - (K.has('s') || K.has('arrowdown') ? 1 : 0);
      if (this.joy) {
        fx = Math.abs(this.joy.x) > 0.25 ? -this.joy.x * -1 : 0;
        fz = -this.joy.y;
        if (Math.hypot(this.joy.x, this.joy.y) < 0.2) fx = fz = 0;
      }
    }
    let want = 0,
      yaw = m.yaw;
    const slope =
        (ground(m.x + Math.sin(m.yaw) * 0.8, m.z + Math.cos(m.yaw) * 0.8, m.y) -
          ground(m.x - Math.sin(m.yaw) * 0.8, m.z - Math.cos(m.yaw) * 0.8, m.y)) /
        1.6,
      up = clamp(1 - slope * (m.ride === 'moto' ? 0.7 : m.ride ? 1.3 : 0.6), 0.45, m.ride ? 1.4 : 1.1);
    if (fx || fz) {
      m.to = null;
      m.use = null;
      if (m.ride) {
        want = fz > 0.1 ? top * up : fz < -0.1 ? (m.v > 1 ? -1 : -2.5) : m.v > 0.5 ? m.v * 0.97 : 0;
        if (fx && Math.abs(fz) < 0.1 && m.v < 1.5) want = 2;
        yaw = m.yaw - fx * Math.min(1, Math.abs(m.v) / 3 + 0.25) * 0.9 * (m.v < 0 ? -1 : 1);
      } else {
        yaw = this.cy + Math.atan2(-fx, fz);
        want = (K.has('shift') ? 6.8 : top) * up;
      }
    } else if (on && m.to) {
      const dx = m.to.x - m.x,
        dz = m.to.z - m.z,
        d = Math.hypot(dx, dz),
        near = m.ride ? (m.way?.length ? 1.3 : 0.7) : m.way?.length ? 0.8 : 0.25;
      if (d < near) {
        m.to = m.way?.length ? m.way.shift() : null;
        if (!m.to) m.v *= 0.3; // al llegar, frena: que no se pase de largo
      } else {
        yaw = Math.atan2(dx, dz);
        const last = !m.way?.length;
        want = last ? Math.min(top * 1.1, 1.2 + d * (m.ride ? 1.6 : 3)) : top * 1.1;
        if (m.way?.length) {
          const w = m.way[Math.min(1, m.way.length - 1)],
            tn = Math.abs(wrap(Math.atan2(w.x - m.x, w.z - m.z) - m.yaw));
          if (m.ride) want *= clamp(1.25 - tn, 0.35, 1);
        }
        if (Math.abs(wrap(yaw - m.yaw)) > 0.9) want = Math.min(want, 3);
        yaw += this.avoid(m, yaw);
      }
    }
    if (m.air) want = m.v;
    m.yaw += wrap(yaw - m.yaw) * (1 - Math.exp(-dt * (m.air ? 1 : m.ride ? 3.2 : 11)));
    m.v = lerp(m.v, want, 1 - Math.exp(-dt * (m.ride ? (want < m.v ? 3 : 1.5) : 9)));
    if (!on) m.v *= 0.8;
    const ox = m.x,
      oz = m.z;
    m.x += Math.sin(m.yaw) * m.v * dt;
    m.z += Math.cos(m.yaw) * m.v * dt;
    if (!this.can(m.x, m.z, m.y)) {
      const nx = m.x,
        nz = m.z;
      if (this.can(nx, oz, m.y)) m.z = oz;
      else if (this.can(ox, nz, m.y)) m.x = ox;
      else {
        m.x = ox;
        m.z = oz;
      }
      m.v *= 0.9;
    }
    const px = m.x,
      pz = m.z;
    this.push();
    if ((px !== m.x || pz !== m.z) && !this.can(m.x, m.z, m.y)) {
      m.x = ox;
      m.z = oz;
    }
    const mv = Math.hypot(m.x - ox, m.z - oz);
    if (mv < Math.abs(m.v) * dt * 0.4) m.v *= 0.7;
    // al ir solo: si lleva un rato sin acercarse, busca cómo rodear lo que tenga delante
    if (on && m.to) {
      const d = Math.hypot(m.to.x - m.x, m.to.z - m.z);
      if (m.tras !== m.to || d < m.cerca - 0.4) {
        m.tras = m.to;
        m.cerca = d;
        m.quieto = 0;
      } else if ((m.quieto += dt) > 1.2) {
        m.quieto = 0;
        if (Math.hypot(m.x - (m.rx ?? 999), m.z - (m.rz ?? 0)) > 10) m.re = 0;
        m.rx = m.x;
        m.rz = m.z;
        m.re = (m.re || 0) + 1;
        const c = m.re < 9 && this.rodea(m);
        if (c) {
          m.way = [...c, ...(m.way || [])];
          m.to = m.way.shift();
        } else if (m.way?.length && m.re < 9)
          m.to = m.way.shift(); // hay algo justo encima de ese punto: al siguiente
        else {
          m.to = m.way = null;
          m.re = 0;
        }
      }
    } else m.tras = null;
    // suelo, saltos y caídas
    const g = ground(m.x, m.z, m.y + 0.7);
    if (m.air) {
      m.vy -= 13 * dt;
      m.y += m.vy * dt;
      m.at += dt;
      if (m.y <= g) {
        const hit = -m.vy;
        m.y = g;
        m.vy = 0;
        m.air = false;
        this.squash = Math.min(1, hit / 9);
        this.cb?.land?.(m.at, hit, m.ride);
        m.gv = 0;
      }
    } else {
      const vs = (g - m.y) / Math.max(dt, 0.004),
        fall = m.y - g;
      if (m.gv > 1.6 && m.v > 6 && vs < m.gv - 2.2) {
        m.air = true;
        m.at = 0;
        m.vy = Math.min(m.gv * 1.02, 7);
        m.y += m.vy * dt;
      } else if (fall > 0.6) {
        m.air = true;
        m.at = 0;
        m.vy = 0;
      } else {
        m.gv = lerp(m.gv || 0, clamp(vs, -8, 8), 0.5);
        m.y = Math.abs(fall) < 0.02 ? g : lerp(m.y, g, 1 - Math.exp(-dt * 26));
        // cuesta arriba y deprisa, que las ruedas no vayan por dentro del suelo (un escalón sí se sube poco a poco)
        if (fall < 0 && fall > -0.3) m.y = Math.max(m.y, g - 0.02);
        if (m.y < g - 0.25) m.y = g - 0.25;
      }
      if (on && (K.has(' ') || this.jump) && !m.air) {
        m.air = true;
        m.at = 0;
        m.vy = m.ride ? 4 : 4.7;
        m.v *= m.ride ? 1 : 1.05;
        this.cb?.jump?.();
      }
    }
    this.jump = false;
    this.squash = lerp(this.squash || 0, 0, 1 - Math.exp(-dt * 9));
    const h = this.hero,
      P = h.parts,
      a = m.ride || m.air ? 0 : Math.min(1, m.v / 3.4);
    m.ph += mv * (m.ride ? 1.6 : 2.5);
    h.position.set(m.x, m.y + Math.abs(Math.sin(m.ph)) * 0.05 * a, m.z);
    h.rotation.order = 'YXZ';
    const s = Math.sin(m.ph) * 0.75 * a,
      lean = m.ride ? clamp(-wrap(yaw - m.yaw) * m.v * 0.06, -0.4, 0.4) : 0;
    m.lean = lerp(m.lean || 0, lean, 0.12);
    m.pitch = lerp(
      m.pitch || 0,
      m.ride ? (m.air ? clamp(-m.vy * 0.05, -0.35, 0.3) : -Math.atan(slope)) : 0,
      1 - Math.exp(-dt * 12),
    );
    h.rotation.set(m.pitch, m.yaw, m.lean);
    h.scale.set(1 + this.squash * 0.12, 1 - this.squash * 0.18, 1 + this.squash * 0.12);
    if (m.ride) {
      const r = this.rides[m.ride];
      P.body.position.set(...r.seat);
      if (m.ride === 'mono') {
        P.A.dobla = P.B.dobla = P.L.dobla = P.R.dobla = null;
        P.L.rotation.z = P.R.rotation.z = 0;
        // de pie; al arrancar, un pie empuja
        const e = clamp(1.4 - m.v / 4) * Math.min(1, m.v * 2);
        P.body.rotation.x = 0.1;
        P.A.rotation.x = -0.5;
        P.B.rotation.x = 0.45;
        P.L.rotation.x = 0.22;
        P.R.rotation.x = -0.25 + Math.sin(m.ph * 1.6) * 0.8 * e;
      } else {
        // sentado: el cuerpo se inclina con la marcha, y manos y pies van a su sitio de verdad
        const q = r.inclina + clamp(Math.abs(m.v) / 16) * 0.16,
          c = Math.cos(q),
          n = Math.sin(q),
          e = 1 / 1.3,
          // el giro es alrededor de la cadera, no de los pies
          hy = 0.546,
          [bx, by, bz] = [r.seat[0], r.seat[1] + hy - hy * c, r.seat[2] - hy * n],
          al = (u, [x, y, z], br) => {
            const dy = y - by,
              dz = z - bz;
            alcanza(u, [(x - bx) * e, (dy * c + dz * n) * e, (dz * c - dy * n) * e], br);
          };
        P.body.position.set(bx, by, bz);
        P.body.rotation.x = q;
        const [pd, pi] = r.pies();
        al(P.R, pd);
        al(P.L, pi);
        al(P.B, r.manos, true);
        al(P.A, [-r.manos[0], r.manos[1], r.manos[2]], true);
        P.cuello.rotation.x = -q * 0.8;
      }
      for (const w of r.w) w.spin.rotation.z -= ((m.v < 0 ? -1 : 1) * mv) / r.r;
      if (r.crank) r.crank.rotation.x += mv * 1.6;
      if (r.beam) r.beam.emissiveIntensity = this.night * 6;
    } else {
      P.body.position.set(0, 0, 0);
      P.body.rotation.x = 0;
      P.cuello.rotation.x = 0;
      P.A.dobla = P.B.dobla = P.L.dobla = P.R.dobla = null;
      P.L.rotation.z = P.R.rotation.z = 0;
      if (m.air) {
        P.L.rotation.x = -0.6;
        P.R.rotation.x = 0.5;
        P.A.rotation.x = P.B.rotation.x = -2.2;
      } else {
        h.pasos(m.ph, a * 1.1);
        P.B.rotation.x = P.hel ? -1.35 + s * 0.08 : lerp(s * 0.8, -0.9, this.dark ? 1 : 0);
      }
      if (m.v > 1 && on && !m.air) {
        const f = Math.floor(m.ph / Math.PI);
        if (f !== m.sf) {
          m.sf = f;
          this.cb?.step?.();
        }
      }
    }
    const since = performance.now() - (this.dragT || 0);
    if (on && since > 1100 && (m.ride ? Math.abs(m.v) > 1 : m.to || ((fx || fz) && fz >= 0)))
      this.cy += wrap(m.yaw - this.cy) * dt * (m.ride ? 2.4 : 0.95);
    const L = this.torch,
      beam = this.walk && (this.dark || (m.ride && this.night > 0.5));
    if (beam && (this.beamN = (this.beamN || 0) + 1) % 6 === 1) {
      let d = 1;
      while (d < 5 && this.can(m.x + Math.sin(m.yaw) * d, m.z + Math.cos(m.yaw) * d, m.y)) d += 0.5;
      this.beamK = 0.12 + 0.88 * Math.pow(d / 5, 1.4);
    }
    /* junto a una pared, menos luz: si no, deslumbra */ L.intensity = lerp(
      L.intensity,
      beam ? (12 + 26 * this.night) * (this.beamK ?? 1) : 0,
      0.15,
    );
    P.tl.visible = !!this.dark && !m.ride;
    P.lamp.emissiveIntensity = this.dark && !m.ride ? 2 + this.night * 4 : 0;
    const sx = Math.sin(m.yaw),
      sz = Math.cos(m.yaw);
    L.position.set(m.x + sx * 0.5, m.y + 1.3, m.z + sz * 0.5);
    L.target.position.set(m.x + sx * 8, ground(m.x + sx * 8, m.z + sz * 8) + 0.2, m.z + sz * 8);
    this.dest.visible = !!m.to && !m.way?.length;
    if (m.to) this.dest.position.set(m.to.x, ground(m.to.x, m.to.z) + 0.12, m.to.z);
    this.nearTick(on);
  }
  nearTick(on) {
    const m = this.me;
    let near = null,
      bd = 9;
    if (on && this.mode) near = this.mode.can?.() ? '!' : null;
    else if (on) {
      for (const id in this.places) {
        const p = this.places[id],
          d = Math.hypot(p.pos.x - m.x, p.pos.z - m.z);
        if (
          d < p.r + (m.ride ? 0.4 : 0) &&
          d < bd &&
          (!p.fun || Math.abs(p.pos.y - m.y) < 2.5) &&
          (!p.n || p.n.visible || id === this.target) &&
          !(id === 'amparo' && this.aid !== 'amparo')
        ) {
          bd = p.fun ? d + 0.8 : d;
          near = id;
        }
      }
      const n = this.places.amparo.n.position,
        d = Math.hypot(n.x - m.x, n.z - m.z);
      if (this.aid !== 'amparo' && d < 1.7 && d < bd) near = 'amparo*';
      // y si no hay nada mejor, quien pase por ahí
      if (!near && !m.ride) {
        let e = 2.1;
        for (const [q, p] of this.gente()) {
          const d = Math.hypot(p.position.x - m.x, p.position.z - m.z);
          if (d < e && p.visible) {
            e = d;
            near = '@' + q;
          }
        }
      }
    }
    if (near !== this.near) {
      this.near = near;
      this.cb?.near?.(near);
    }
    if (m.use && !m.to) {
      const u = m.use;
      m.use = null;
      if (this.near && (this.near === u || this.near === 'amparo*')) this.cb?.use?.(u);
    }
  }
  /** Con quién se puede charlar de paso: [clave, muñeco]. */
  gente() {
    return (this.gen ||= [...this.life.F.map(f => [f.id, f.n]), ...(this.puesteros || [])]);
  }
  /** Punto del mundo en la pantalla. */
  punto(x, y, z) {
    const v = (this.pv ||= new THREE.Vector3()).set(x, y, z).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.dom.clientWidth, y: ((1 - v.y) / 2) * this.dom.clientHeight, on: v.z < 1 };
  }
  /** ¿Cabe alguien de radio R en este punto? Edificios, árboles, vallas y coches. */
  hueco(x, z, y, R) {
    for (const b of this.BOX) {
      const dx = x - b.x,
        dz = z - b.z;
      if (y <= b.top && Math.abs(dx * b.c - dz * b.s) < b.hw + R && Math.abs(dx * b.s + dz * b.c) < b.hd + R) return false;
    }
    for (const c of this.CIR) if (Math.hypot(x - c[0], z - c[1]) < c[2] + R) return false;
    for (const c of this.life.C) if (Math.hypot(c.x - x, c.z - z) < 2.2 + R) return false;
    for (const c of this.life.cows) if (Math.hypot(c.x - x, c.z - z) < c.r + R) return false;
    return true;
  }
  /** Camino corto hasta m.to esquivando de verdad: por casillas de medio metro, en los alrededores. null si no hay. */
  rodea(m) {
    const P = 0.6,
      N = 48,
      R = (m.ride ? 0.5 : 0.32) + 0.12,
      T = m.to,
      k = (i, j) => (i + N) * (2 * N + 1) + j + N,
      de = new Int32Array((2 * N + 1) ** 2).fill(-1),
      cola = [[0, 0, m.y]];
    de[k(0, 0)] = k(0, 0);
    let mejor = null,
      dm = Math.hypot(T.x - m.x, T.z - m.z) - 1;
    for (let q = 0; q < cola.length; q++) {
      const [i, j, y] = cola[q],
        d = Math.hypot(T.x - m.x - i * P, T.z - m.z - j * P);
      if (d < dm) {
        dm = d;
        mejor = [i, j];
        if (d < P) break;
      }
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        const I = i + a,
          J = j + b;
        if (Math.abs(I) > N || Math.abs(J) > N || de[k(I, J)] >= 0) continue;
        const x = m.x + I * P,
          z = m.z + J * P;
        // para salir de donde está arrimado, sin exigir holgura
        if (!this.can(x, z, y) || !this.hueco(x, z, y, Math.max(Math.abs(I), Math.abs(J)) < 4 ? R - 0.15 : R)) continue;
        de[k(I, J)] = k(i, j);
        cola.push([I, J, ground(x, z, y + 0.7)]);
      }
    }
    if (!mejor) return null;
    const c = [];
    for (let q = k(...mejor); q !== de[q]; q = de[q])
      c.push({ x: m.x + (Math.floor(q / (2 * N + 1)) - N) * P, z: m.z + ((q % (2 * N + 1)) - N) * P });
    c.reverse();
    // un punto de cada dos basta; si se ha llegado, el último es el destino
    const r = c.filter((_, i) => i % 2 || i === c.length - 1);
    if (dm < P * 1.5) r.push(T);
    return r;
  }
  /** Desvío para rodear lo que haya delante cuando se camina solo hacia un punto. */
  avoid(m, yaw) {
    const free = a => {
      for (const d of [0.8, 1.6, 2.6]) {
        const x = m.x + Math.sin(a) * d,
          z = m.z + Math.cos(a) * d,
          R = m.ride ? 0.6 : 0.42;
        for (const b of this.BOX) {
          const dx = x - b.x,
            dz = z - b.z;
          if (
            Math.abs(dx) < b.R + 1 &&
            Math.abs(dz) < b.R + 1 &&
            Math.abs(dx * b.c - dz * b.s) < b.hw + R &&
            Math.abs(dx * b.s + dz * b.c) < b.hd + R
          )
            return false;
        }
        for (const c of this.CIR) {
          const dx = x - c[0],
            dz = z - c[1],
            r = c[2] + R;
          if (dx < r && dx > -r && dz < r && dz > -r && dx * dx + dz * dz < r * r) return false;
        }
        for (const c of this.life.C)
          if (Math.abs(c.x - x) < 2.4 && Math.abs(c.z - z) < 2.4 && Math.hypot(c.x - x, c.z - z) < 2) return false;
      }
      return true;
    };
    if (Math.hypot(m.to.x - m.x, m.to.z - m.z) < 2.2 || free(yaw)) {
      m.side = 0;
      return 0;
    }
    const o = m.side ? [m.side, -m.side] : [1, -1];
    for (let k = 1; k < 9; k++)
      for (const s of o)
        if (free(yaw + s * k * 0.28)) {
          m.side = s;
          return s * k * 0.28 + s * 0.12;
        }
    return Math.PI * 0.6;
  }
  walkCam(dt) {
    const m = this.me;
    if ((this.ntT = (this.ntT || 0) - dt) < 0) {
      this.ntT = 0.3;
      this.nt = this.TREES.filter(e => Math.abs(e[0] - m.x) < 22 && Math.abs(e[1] - m.z) < 22);
      for (const e of this.nt) e[4] ??= ground(e[0], e[1]);
    }
    const q = this.mode?.cam?.(),
      k = 1 - Math.exp(-dt * 9),
      hx = q ? q[0] : m.x,
      hy = q ? q[1] : m.y + (m.ride ? 1.9 : 1.7),
      hz = q ? q[2] : m.z,
      t = (this.ct ||= new V3(hx, hy, hz));
    const kk = q || m.ride ? 1 - Math.exp(-dt * 14) : k;
    t.x = lerp(t.x, hx, kk);
    t.z = lerp(t.z, hz, kk);
    t.y = lerp(t.y, hy, q ? kk : 1 - Math.exp(-dt * 7));
    const port = this.camera.aspect < 1,
      D = ((port ? 9.5 : 7.8) + (m.ride ? 1.2 + Math.abs(m.v) * 0.14 : 0) + (q?.[3] || 0)) * this.distK;
    let d = D,
      muro = false;
    const dx = -Math.sin(this.cy) * Math.cos(this.cp),
      dz = -Math.cos(this.cy) * Math.cos(this.cp),
      dy = Math.sin(this.cp);
    if (!q)
      o: for (let q = 0.6; q <= D; q += 0.25) {
        const x = t.x + dx * q,
          z = t.z + dz * q,
          y = t.y + 0.4 + dy * q;
        if (y < land(x, z) + 0.35) {
          d = Math.max(1.6, q - 0.3);
          break;
        }
        for (const e of this.nt || [])
          if (
            Math.abs(x - e[0]) < 1.5 * e[2] &&
            Math.abs(z - e[1]) < 1.5 * e[2] &&
            y > e[4] + (e[3] ? 1 : 0.8) * e[2] &&
            y < e[4] + (e[3] ? 3.7 : 4.6) * e[2]
          ) {
            d = Math.max(1.8, q - 0.4);
            break o;
          }
        for (const b of this.BOX) {
          if (y > b.top) continue;
          const ex = x - b.x,
            ez = z - b.z;
          if (Math.abs(ex * b.c - ez * b.s) < b.hw + 0.3 && Math.abs(ex * b.s + ez * b.c) < b.hd + 0.3) {
            d = Math.max(0.35, q - 0.3);
            muro = true;
            break o;
          }
        }
      }
    // una pared no espera: si se acercase poco a poco, al girar deprisa se vería la casa por dentro
    this.cd = muro && d < (this.cd ?? d) ? d : lerp(this.cd ?? d, d, d < (this.cd ?? d) ? 0.4 : k * 0.3);
    const cx = t.x + dx * this.cd,
      cz = t.z + dz * this.cd;
    this.camera.position.set(cx, Math.max(t.y + dy * this.cd + 0.4, ground(cx, cz) + 0.5), cz);
    this.camera.lookAt(t.x, t.y + 0.4, t.z);
  }
  /** Camina (o conduce) solo hasta un sitio. way: puntos de paso por las calles. */
  goto(id, way) {
    const p = this.places[id];
    if (!p) return;
    const m = this.me,
      d = new V3(m.x - p.pos.x, 0, m.z - p.pos.z);
    if (d.length() < p.r * 0.8) {
      this.cb?.use?.(id);
      return;
    }
    const o = new V3(p.cam.x - p.pos.x, 0, p.cam.z - p.pos.z).normalize(),
      f = p.fun ? 0 : 1.1,
      e = { x: p.pos.x + o.x * f, z: p.pos.z + o.z * f };
    m.way = [...(way || []).map(([x, z]) => ({ x, z })), e];
    m.to = m.way.shift();
    m.re = 0;
    m.use = id;
  }
  bind() {
    const el = this.dom;
    let d = null;
    const xy = e => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    el.addEventListener('pointerdown', e => {
      if (!this.active || !this.walk) return;
      const [x, y] = xy(e);
      d = { id: e.pointerId, x, y, yaw: this.cy, p: this.cp, m: false };
    });
    el.addEventListener('pointermove', e => {
      if (!this.active) return;
      const [x, y] = xy(e);
      if (d) {
        if (d.id !== e.pointerId) return;
        if (Math.hypot(x - d.x, y - d.y) > 7) d.m = true;
        if (d.m) {
          this.cy = d.yaw - (x - d.x) * 0.006;
          this.cp = clamp(d.p + (y - d.y) * 0.004, -0.2, 1.15);
          this.dragT = performance.now();
        }
      } else el.style.cursor = this.walk && !this.photo && this.at(x, y) ? 'pointer' : 'default';
    });
    el.addEventListener('pointerup', e => {
      if (!this.active || !d || d.id !== e.pointerId) return;
      const [x, y] = xy(e),
        tap = !d.m;
      d = null;
      if (!tap || !this.walk || this.frozen || this.halt || this.mode || this.photo) return;
      const h = this.at(x, y);
      if (h) {
        this.goto(h);
        return;
      }
      const r = this._r.ray,
        p = r.origin.clone();
      for (let q = 0; q < 110; q += 0.5) {
        p.addScaledVector(r.direction, 0.5);
        if (p.y <= ground(p.x, p.z)) {
          this.me.way = null;
          this.me.to = { x: p.x, z: p.z };
          this.me.use = null;
          break;
        }
      }
    });
    el.addEventListener('pointercancel', () => {
      d = null;
    });
    el.addEventListener(
      'wheel',
      e => {
        if (!this.active) return;
        e.preventDefault();
        this.distK = clamp(this.distK * Math.exp(e.deltaY * 0.0008), 0.45, 2.6);
      },
      { passive: false },
    );
    addEventListener('keydown', e => {
      if (e.target.tagName !== 'INPUT' && this.active && this.walk && !e.ctrlKey && !e.metaKey) {
        this.keys.add(e.key.toLowerCase());
        if (e.key === ' ' && !e.target.closest?.('button')) e.preventDefault();
      }
    });
    addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => this.keys.clear());
  }
  at(x, y) {
    const r = (this._r ||= new THREE.Raycaster());
    r.setFromCamera(new THREE.Vector2((x / this.dom.clientWidth) * 2 - 1, 1 - (y / this.dom.clientHeight) * 2), this.camera);
    let best = null,
      bd = 32;
    const c = new V3();
    for (const id in this.places) {
      const p = this.places[id],
        q = p.n && id !== 'amparo' ? p.n.position : p.who ? p.pos : p.at,
        s = new THREE.Sphere(c.set(q.x, q.y + (p.who ? 0.9 : 1.3), q.z), p.who ? 0.95 : p.fun ? 1 : 1.4);
      if (r.ray.intersectsSphere(s)) {
        const d = r.ray.origin.distanceTo(c);
        if (d < bd) {
          bd = d;
          best = id;
        }
      }
    }
    return best;
  }
  state({ lit = [], street = true, sign: sg = false, xmas = false, water = false }) {
    this.dark = !street;
    for (const id in this.houses)
      this.houses[id].t = street && (lit.includes(id) || this.houses[id].b.job || this.houses[id].b.fun) ? 1 : 0;
    this.lampT = street ? 1 : 0;
    this.signT = sg && street ? 1 : 0;
    this.xmas = xmas;
    this.water = water;
  }
  /** Plano de cine de un sitio (tomas.js), o null para volver a quien juega. */
  plano(id) {
    const T = id && TOMAS[id]?.(this);
    this.toma = T ? { ...T, t0: this.t } : null;
    this.hero.visible = !T?.solo;
    this.oculto = false;
    this.fT = 0;
    if (!T) this.ct = null;
    return !!T;
  }
  time(k, now) {
    this.nightT = k;
    if (now) this.night = k;
  }
  look(id) {
    this.focus = id || null;
    if (id) this.fc = this.places[id];
    else this.uncast();
  }
  // ── escenas habladas ──
  /** Reúne en un sitio a quienes hablan y prepara el plano. ids: vecinos que tienen que estar. */
  cast(at, ids, { quick } = {}) {
    this.uncast();
    const p = this.places[at];
    if (!p) return;
    if (at === 'taller') ids = ids.map(i => (i === 'walter' ? at : i));
    const m = this.me,
      o = new V3(p.cam.x - p.pos.x, 0, p.cam.z - p.pos.z).normalize(),
      s = new V3(-o.z, 0, o.x),
      near = n => Math.hypot(n.position.x - p.pos.x, n.position.z - p.pos.z) < 3.2,
      G = (this.troupe = []);
    for (const id in this.npc) {
      const n = this.places[id].n;
      if (n.visible && near(n) && (id === at || ids.includes(id))) G.push({ id, n });
    }
    const libre = (x, z) => {
      const y = ground(x, z);
      if (Math.abs(y - p.pos.y) > 0.9 || water(x, z) > y + 0.1) return false;
      if (Math.hypot(m.x - x, m.z - z) < 0.95 || G.some(g => Math.hypot(g.n.position.x - x, g.n.position.z - z) < 0.95))
        return false;
      for (const [a, b, r] of this.CIR) if (Math.hypot(a - x, b - z) < r + 0.4) return false;
      for (const b of this.BOX) {
        const dx = x - b.x,
          dz = z - b.z;
        if (y < b.top && Math.abs(dx * b.c - dz * b.s) < b.hw + 0.35 && Math.abs(dx * b.s + dz * b.c) < b.hd + 0.35) return false;
      }
      return true;
    };
    const slots = [
      [2.2, 0.2],
      [-2.2, 0.35],
      [0, -0.1],
      [3.2, 0.5],
      [-3.2, 0.6],
      [1.6, -1],
      [-1.6, -1],
      [0.1, -1.3],
      [2.8, -0.8],
      [-2.8, -0.8],
      [4.2, 0.8],
      [-4.2, 0.9],
      [3.9, -0.6],
      [-3.9, -0.6],
      [2.2, 1.6],
      [-2.2, 1.7],
      [3.4, 1.9],
      [-3.4, 2],
    ];
    for (const id of ids) {
      const n = this.places[id]?.n;
      if (!n || G.some(g => g.id === id)) continue;
      for (const [a, b] of slots) {
        const x = p.pos.x + s.x * a + o.x * b,
          z = p.pos.z + s.z * a + o.z * b;
        if (!libre(x, z)) continue;
        n.vis0 = n.visible;
        n.away = true;
        n.visible = true;
        n.position.set(x, ground(x, z), z);
        n.base = undefined;
        n.children.forEach(q => {
          q.visible = true;
        });
        n.rotation.y = Math.atan2(p.cam.x - x, p.cam.z - z);
        G.push({ id, n });
        break;
      }
    }
    // plano: todo el grupo en la mitad de arriba, por encima del cuadro de texto
    const P = [...G.map(g => g.n.position), new V3(m.x, m.y, m.z)],
      K = P.map(q => (q.x - p.pos.x) * s.x + (q.z - p.pos.z) * s.z),
      a = Math.min(...K),
      b = Math.max(...K),
      tan = Math.tan((this.camera.fov * Math.PI) / 360),
      d = clamp((b - a + 1.7) / (2 * tan * this.camera.aspect * 0.8), p.who ? 5.9 : at === 'cartel' ? 8.2 : 7.2, 15),
      c = p.pos.clone().addScaledVector(s, (a + b) / 2),
      y = Math.max(...P.map(q => q.y)),
      base = Math.atan2(o.x, o.z);
    let best = null;
    for (const f of [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1]) {
      const cam = new V3(c.x + Math.sin(base + f) * d, 0, c.z + Math.cos(base + f) * d);
      cam.y = Math.max(y + 1.55 + d * 0.07, ground(cam.x, cam.z) + 1.1);
      let bad = Math.abs(f) * 2;
      const ex = (b - a) / 2 + 1.5,
        lat = k => {
          const v = c.clone();
          v.x += Math.cos(base + f) * k;
          v.z -= Math.sin(base + f) * k;
          v.y = y;
          return v;
        };
      for (const [q, W, H] of [...P.map(q => [q, 3, 1.4]), ...P.map(q => [q, 1, 0.5]), [lat(ex), 1, 1.2], [lat(-ex), 1, 1.2]])
        for (let i = 0; i < 16; i++) {
          const t = i / 16,
            x = lerp(cam.x, q.x, t),
            z = lerp(cam.z, q.z, t),
            h = lerp(cam.y, q.y + H, t);
          if (W < 3 && t > 0.7) break;
          if (
            this.CIR.some(
              k => k[2] < 3 && Math.hypot(k[0] - x, k[1] - z) < k[2] * 0.8 + 0.12 && Math.hypot(k[0] - q.x, k[1] - q.z) > 0.7,
            ) ||
            this.TREES.some(k => Math.hypot(k[0] - x, k[1] - z) < 1.5 * k[2]) ||
            this.BOX.some(k => {
              const dx = x - k.x,
                dz = z - k.z;
              return h < k.top && Math.abs(dx * k.c - dz * k.s) < k.hw && Math.abs(dx * k.s + dz * k.c) < k.hd;
            })
          ) {
            bad += W;
            break;
          }
        }
      if (!best || bad < best[0]) best = [bad, cam];
    }
    this.shot = { cam: best[1], tg: new V3(c.x, y + 0.95 - 0.3 * d * tan, c.z), t0: this.t - (quick ? 9 : 0), c };
    this.sp = null;
  }
  uncast() {
    for (const id in this.npc) {
      const n = this.places[id].n;
      if (!n.away) continue;
      n.away = false;
      n.visible = n.vis0;
      n.position.copy(n.home);
      n.rotation.y = n.hr;
      n.base = undefined;
    }
    this.troupe = null;
    this.shot = null;
    this.sp = null;
  }
  /** Quién habla ahora: gesticula, y los demás le miran. */
  speaks(id, len = 0) {
    this.sp = id;
    this.spT = this.t + Math.min(5, len * 0.022 + 0.5);
  }
  acting(t) {
    const c = this.camera.position,
      S = this.troupe.find(g => g.id === this.sp),
      turn = (x, z) => {
        const a = Math.atan2(c.x - x, c.z - z);
        if (!S || Math.hypot(S.n.position.x - x, S.n.position.z - z) < 0.1) return a;
        return a + clamp(wrap(Math.atan2(S.n.position.x - x, S.n.position.z - z) - a), -1, 1);
      };
    for (const { n } of this.troupe) n.rotation.y += wrap(turn(n.position.x, n.position.z) - n.rotation.y) * 0.09;
    this.me.yaw += wrap(turn(this.me.x, this.me.z) - this.me.yaw) * 0.09;
    if (S && t < this.spT) {
      const { A, B } = S.n.limbs;
      A.rotation.x = -0.75 + Math.sin(t * 5.2) * 0.32;
      B.rotation.x = -0.55 + Math.sin(t * 4.1 + 1.3) * 0.38;
      S.n.children[0].position.y = Math.abs(Math.sin(t * 5.2)) * 0.018;
    }
  }
  project(id) {
    const p = this.places[id],
      v = (p.at || p.pos).clone().setY(p.y).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.dom.clientWidth, y: ((1 - v.y) / 2) * this.dom.clientHeight, on: v.z < 1 };
  }
  resize() {
    const w = this.dom.clientWidth,
      h = this.dom.clientHeight;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 56 : 42;
    this.camera.updateProjectionMatrix();
    this.sd = null;
  }
  update(dt) {
    const t = (this.t += dt),
      S = this.scene,
      U = (a, b, r) => lerp(a, b, 1 - Math.exp(-dt * r));
    detalle(this.camera);
    this.night = U(this.night, this.nightT, 1.4);
    const N = this.night;
    this.life.update(dt, t, N);
    this.gui.tick(dt, t, N);
    this.escenaTick?.(dt);
    this.walkTick(dt);
    this.beacon.visible = !!this.target && this.walk && !this.mode && !this.photo;
    if (this.target) {
      const p = this.places[this.target].pos;
      this.beacon.position.set(p.x, p.y + 3.4, p.z);
      this.beacon.rotation.y = t * 0.5;
      this.beacon.material.opacity = 0.26 + 0.1 * Math.sin(t * 3);
    }
    // quien pone su propia cámara andando (la pesca) manda sobre la de siempre
    if (this.walk && this.cine) this.pasoExtra?.(dt);
    if (this.walk && !this.toma && !this.cine) this.walkCam(dt);
    else {
      this.ct = null;
      const cam = (this._c ||= new V3()),
        tg = (this._t ||= new V3());
      if (this.toma) {
        // travelín corto: de un punto a otro, sin prisa y sin parar en seco
        const k = 1 - Math.exp(-(t - this.toma.t0) / (this.toma.s || 7)),
          P = (o, a, b) =>
            o.set(
              lerp(a[0], b[0], k),
              lerp(a[3] ? a[1] : Math.max(0, ground(a[0], a[2])) + a[1], b[3] ? b[1] : Math.max(0, ground(b[0], b[2])) + b[1], k),
              lerp(a[2], b[2], k),
            );
        P(cam, this.toma.c[0], this.toma.c[1] || this.toma.c[0]);
        P(tg, this.toma.t[0], this.toma.t[1] || this.toma.t[0]);
      } else if (this.cine) this.cine(cam, tg, dt);
      else if (this.focus) {
        cam.copy(this.fc.cam);
        cam.x += Math.sin(t * 0.35) * 0.25;
        if (this.camera.aspect < 1) cam.lerp(this.fc.tgt, -0.35);
        cam.y = Math.max(cam.y, ground(cam.x, cam.z) + 1.2);
        tg.copy(this.fc.tgt);
        if (this.shot) {
          const q = clamp((t - this.shot.t0 - 1.3) / 1.9),
            k = q * q * (3 - 2 * q);
          (this._s ||= new V3()).copy(this.shot.cam);
          this._s.x += Math.sin(t * 0.35) * 0.12;
          cam.lerp(this._s, k);
          tg.lerp(this.shot.tg, k);
        }
      } else {
        const a = Math.sin(t * 0.05) * 0.5 + 0.12;
        cam.set(33 + Math.sin(a) * 52, 15 + Math.sin(t * 0.08) * 2, 95 + Math.cos(a) * 32);
        tg.set(22, 6, 52);
      }
      this.camera.position.copy(cam);
      this.camera.lookAt(tg);
    }
    if (this.walk && !this.mode && !this.cine && !this.toma) {
      const lejos = this.cd > 1.15 || !!this.me.ride;
      if (this.hero.visible !== lejos) this.hero.visible = lejos;
      this.oculto = !lejos;
    } else if (this.oculto) {
      this.hero.visible = true;
      this.oculto = false;
    }
    if (this.walk && !this.mode && !this.photo && !this.toma) hueco.apuntar(this.camera, this.me.x, this.me.y + 1.05, this.me.z);
    else hueco.apuntar();
    const sd = this.side && !this.walk && !this.focus && !this.cine && this.dom.clientWidth > 900 ? this.side : 0;
    if (sd !== this.sd) {
      this.sd = sd;
      const w = this.dom.clientWidth,
        h = this.dom.clientHeight;
      if (sd) this.camera.setViewOffset(w, h, -w * sd, 0, w, h);
      else this.camera.clearViewOffset();
    }
    if ((this.fT = (this.fT || 0) - dt) < 0) {
      this.fT = 0.25;
      const q = this.camera.position;
      for (const [o, x, z, r] of this.far) o.visible = Math.hypot(q.x - x, q.z - z) < r;
      for (const id in this.npc) {
        const n = this.places[id].n;
        n.children.forEach(o => {
          o.visible = Math.hypot(q.x - n.position.x, q.z - n.position.z) < 95;
        });
      }
    }
    {
      const q = this.camera.position,
        k = Math.hypot((q.x - 35) / 78, (q.z - 110) / 40);
      this.lake.reflect = !this.low && k < 2.3;
    }
    // luz del cielo
    const c = this.camera.position,
      mp = this.mode?.cam?.(),
      fx = this.walk ? (mp ? mp[0] : this.me.x) : this.focus ? this.fc.tgt.x : this._t.x,
      fz = this.walk ? (mp ? mp[2] : this.me.z) : this.focus ? this.fc.tgt.z : this._t.z,
      fy = this.walk ? this.me.y : land(fx, fz);
    this.sky.position.copy(c);
    this.stars.position.copy(c);
    this.moon.position.set(c.x - 160, c.y + 120, c.z - 280);
    this.moon.lookAt(c);
    this.sky.material.uniforms.n.value = N;
    this.stars.material.opacity = N * 0.9;
    this.moon.material.opacity = N;
    const A = (this._a ||= {
      hd: new THREE.Color('#a9c6f5'),
      hn: new THREE.Color('#6f8bd0'),
      gd: new THREE.Color('#8a7a58'),
      gn: new THREE.Color('#1a2018'),
      sd: new THREE.Color('#ffc98a'),
      sn: new THREE.Color('#a9bfff'),
      fd: new THREE.Color('#d9a878'),
      fn: new THREE.Color('#101834'),
    });
    this.hemi.color.lerpColors(A.hd, A.hn, N);
    this.hemi.groundColor.lerpColors(A.gd, A.gn, N);
    this.hemi.intensity = lerp(0.72, 0.75, N);
    this.sun.color.lerpColors(A.sd, A.sn, N);
    this.sun.intensity = lerp(2.4, 0.8, N);
    S.fog.color.lerpColors(A.fd, A.fn, N);
    S.fog.near = lerp(95, 45, N);
    S.fog.far = lerp(430, 260, N);
    this.wu.t.value = t;
    this.wu.n.value = N;
    this.wu.fn.value = S.fog.near;
    this.wu.ff.value = S.fog.far;
    S.environmentIntensity = lerp(0.28, 0.12, N);
    const g = (72 / 2048) * 8,
      sx = Math.round(fx / g) * g,
      sz = Math.round(fz / g) * g,
      sy = Math.round(fy / 2) * 2;
    this.sun.position.set(sx - 40, sy + 46, sz + 35);
    this.sun.target.position.set(sx, sy, sz);
    // luces eléctricas
    this.lampK = U(this.lampK, this.lampT * (N > 0.35 ? 1 : 0), 6);
    const fl = this.lampK > 0.05 && this.lampK < 0.94 && Math.random() < 0.4 ? 0.25 : 1,
      LK = this.lampK * fl;
    this.LK = LK;
    this.lm.color.setRGB(1, 0.8, 0.55).multiplyScalar(0.35 + LK * 2.2);
    this.bm.color.setRGB(1, 0.78, 0.48).multiplyScalar(0.4 + LK * 1.9);
    for (const s of this.glows) s.material.color.setScalar(lerp(0.85, 0.16, N) + LK * 1.2);
    for (const id in this.houses) {
      const h = this.houses[id];
      h.lit = U(h.lit, h.t, 5);
      const f = h.lit > 0.05 && h.lit < 0.93 && h.t ? (Math.random() > 0.35 ? 1 : 0.2) : 1;
      h.v = h.lit * f;
      h.W.emissiveIntensity = h.v * lerp(0.3, 1.15, N);
      h.W2.emissiveIntensity = h.v * lerp(0.15, 0.8, N);
    }
    for (const m of this.WL) m.emissiveIntensity = this.lampK * 0.8;
    for (const { s, id } of this.sigs) {
      const v = id ? this.houses[id].v : this.lampT ? 1 : 0;
      s.material.color.setScalar(lerp(0.85, 0.16, N) + v * lerp(0.2, 1.25, N));
    }
    this.scr.color.setHSL((t * 0.13) % 1, 0.7, 0.55).multiplyScalar(this.lampT ? 1.4 : 0.05);
    this.signK = U(this.signK, this.signT, 1.4);
    const sf = this.signK > 0.02 && this.signK < 0.9 ? (Math.random() > 0.45 ? 1 : 0.1) : 1,
      sv = lerp(0.42, 0.14, N) + this.signK * sf * 1.6;
    this.sg.material.color.setScalar(sv);
    this.sb.material.color.setScalar(sv);
    this.hill.forEach((m, i) => {
      m.emissive.set('#ffe0a8');
      m.emissiveMap = m.map;
      m.emissiveIntensity = this.signK * N * (Math.sin(t * 0.8 - i * 0.5) > -0.9 ? 0.75 : 0.3);
    });
    const cv = this.houses.cine.v;
    this.cb2?.color.setRGB(1, 0.82, 0.5).multiplyScalar(0.25 + cv * (this.cineOk ? 1.5 + 0.7 * Math.sin(t * 7) : 0.15));
    this.led.emissiveIntensity = this.dark ? (t % 1 < 0.5 ? 6 : 0.4) : 0;
    if ((this.pt = (this.pt || 0) - dt) < 0) {
      this.pt = 0.25;
      const on = this.em.filter(e => e.g !== 'sign' || this.signK > 0.05),
        ox = this.walk ? fx + Math.sin(this.cy) * 5 : fx,
        oz = this.walk ? fz + Math.cos(this.cy) * 5 : fz;
      for (const e of on) e.d = Math.hypot(e.x - ox, e.z - oz);
      on.sort((a, b) => a.d - b.d);
      const near = on.slice(0, 8);
      for (const l of this.pool) if (!near.includes(l.e)) l.e = null;
      for (const e of near)
        if (!this.pool.some(l => l.e === e)) {
          const l = this.pool.find(l => !l.e);
          l.e = e;
          l.intensity = 0;
          l.position.set(e.x, e.y, e.z);
          l.color.set(e.c);
        }
    }
    for (const l of this.pool) {
      const e = l.e,
        v = !e
          ? 0
          : e.g === 'lamp'
            ? LK
            : e.g === 'c'
              ? this.lampK
              : e.g === 'fire'
                ? 0.8 + Math.sin(t * 13) * 0.15
                : e.g === 'sign'
                  ? this.signK * sf
                  : this.houses[e.g.slice(2)].v;
      l.intensity = lerp(l.intensity, e ? v * e.k * lerp(0.05, 1, N) : 0, 0.25);
    }
    for (let i = 0; i < 70; i++) {
      const k = this.xmas && this.lampT ? (Math.sin(t * 2 + i * 1.7) > -0.2 ? 1.9 : 0.5) : 0.25;
      this.gar.setColorAt(i, (this._g ||= new THREE.Color()).copy(this.gc[i % 4]).multiplyScalar(k));
    }
    this.gar.instanceColor.needsUpdate = true;
    {
      // respira despacio, y de vez en cuando mueve una oreja o la punta del rabo
      const c = this.cat,
        r = Math.sin(t * 1.5) * 0.022;
      c.lomo.scale.set(1 + r * 0.4, 1 + r, 1 + r * 0.4);
      const e = (t % 7.3) / 0.35;
      c.orejas[0].rotation.x = e < 1 ? Math.sin(e * Math.PI * 3) * 0.3 : 0;
      c.rabo.rotation.y = Math.max(0, Math.sin(t * 0.55) - 0.8) * 0.5;
    }
    this.smoke.run(0.5, t);
    for (const id in this.npc) {
      const p = this.places[id],
        n = p.n;
      if (n.base === undefined || id === 'amparo') n.base = ground(n.position.x, n.position.z);
      n.position.y = n.base;
      const hi = this.walk && Math.hypot(this.me.x - n.position.x, this.me.z - n.position.z);
      idle(n, t + n.position.x, hi > 3 && hi < 9 && (t + n.position.x * 3) % 7 < 1.6);
      n.children[0].position.y = Math.sin(t * 1.6 + n.position.x) * 0.006;
      if (this.walk) {
        const dx = this.me.x - n.position.x,
          dz = this.me.z - n.position.z,
          d = Math.hypot(dx, dz),
          y = d < 4.5 ? Math.atan2(dx, dz) : id === 'amparo' && this.aid !== 'amparo' ? n.rotation.y : n.hr;
        n.rotation.y += wrap(y - n.rotation.y) * 0.08;
      }
    }
    if (!this.walk && this.troupe) this.acting(t);
    let n = 0;
    if (this.water) {
      M4.identity();
      for (const [x, z] of this.spr)
        for (let i = 0; i < 60; i++) {
          const a = i * 2.4 + t * 1.2,
            q = (t * 0.9 + i * 0.137) % 1,
            r = q * 3.4 * (0.6 + (i % 5) * 0.1);
          M4.setPosition(x + Math.cos(a) * r, this.py + 0.6 + q * 5 - q * q * 5.4, z + Math.sin(a) * r);
          this.drops.setMatrixAt(n++, M4);
        }
      this.drops.instanceMatrix.needsUpdate = true;
    }
    this.drops.count = n;
  }
}
