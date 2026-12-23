// Vista 3D del laboratorio: dibuja lo que hay en Lab y convierte los gestos en acciones. Aquí no se decide nada: las normas están en lab.js.
import * as THREE from 'three';
import { M, free, mat, glow, box, cyl, torus, group, label, canvasTex } from './kit3d.js';
import { CATALOGO } from './lab.js';
import { clamp, lerp } from './util.js';

const V3 = THREE.Vector3;
const oro = mat('#d9a441', 0.7, 0.4),
  pcb = mat('#1d4a3a', 0.6),
  pcb4 = mat('#2b3f6b', 0.6),
  chip = mat('#15181d', 0.45),
  negro = mat('#1b1f27', 0.6),
  gris = mat('#8d959e', 0.45, 0.5);

/** Un módulo de memoria tumbado, con la muesca a la vista: es lo que distingue una generación de otra. */
function modulo(p) {
  const m4 = p.type === 'ddr4',
    muesca = m4 ? 0.12 : -0.05,
    g = group(box(0.86, 0.1, 2.8, m4 ? pcb4 : pcb, 0, 0, 0, 0.02));
  for (let i = 0; i < 8; i++) if (i !== 3 || !m4) g.add(box(0.36, 0.06, 0.24, chip, 0.08, 0.1, -1.18 + i * 0.335, 0.01));
  const L = [-1.38, muesca - 0.06, muesca + 0.06, 1.38];
  for (const [a, b] of [
    [L[0], L[1]],
    [L[2], L[3]],
  ])
    g.add(box(0.12, 0.12, b - a, oro, -0.42, -0.01, (a + b) / 2, 0.01));
  return g;
}
/** Placa base esquemática: lo justo para situarse. */
function placa(p, view) {
  const g = group(
    box(6.4, 0.12, 5.6, mat('#16323a', 0.7), 0, 0, 0, 0.03),
    box(1.5, 0.12, 1.5, gris, -0.6, 0.12, -1, 0.03),
    box(1.15, 0.14, 1.15, mat('#c9ced4', 0.3, 0.8), -0.6, 0.18, -1, 0.02),
    box(3.6, 0.2, 0.22, negro, -0.9, 0.12, 1.2, 0.02),
    box(3.6, 0.2, 0.22, negro, -0.9, 0.12, 2, 0.02),
    box(0.5, 0.7, 2.2, gris, -2.8, 0.12, -1.3, 0.04),
    box(0.3, 0.35, 1.6, negro, 3, 0.12, -1.1, 0.03),
  );
  const led = (p.led = glow('#5dff9a', 0));
  g.add(cyl(0.07, 0.07, 0.05, led, 2.7, 0.12, 2.3, 12));
  for (const [k, [x, z]] of Object.entries(CATALOGO.placa.huecos)) {
    g.add(box(0.3, 0.2, 3, k[1] === '2' ? mat('#3c4654', 0.6) : negro, x, 0.12, z, 0.02));
    const t = label(k, { size: 0.26, w: 0.6 });
    t.position.set(x, 0.14, z + 1.75);
    g.add(t);
  }
  const t = label('CPU', { size: 0.24, w: 1, color: '#2a3038' });
  t.position.set(-0.6, 0.34, -1);
  g.add(t);
  return g;
}
const MODELOS = { placa, ddr5: modulo, ddr4: modulo };

export class LabView {
  constructor(env, dom, cb) {
    this.dom = dom;
    this.cb = cb;
    this.time = 0;
    this.shake = 0;
    this.zoom = 1;
    this.pan = new V3();
    this.pv = new Map();
    this.scene = new THREE.Scene();
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.38;
    this.scene.background = new THREE.Color('#0b0f18');
    this.scene.fog = new THREE.Fog('#0b0f18', 24, 46);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    const key = new THREE.SpotLight('#ffe6c4', 980, 60, 0.6, 0.8, 2);
    key.position.set(-5.5, 17, -3.5);
    key.target.position.set(0.5, 0, 0.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    key.shadow.camera.near = 6;
    key.shadow.camera.far = 34;
    key.shadow.radius = 5;
    const rim = new THREE.DirectionalLight('#7fa6ff', 0.7);
    rim.position.set(8, 6, 7);
    this.scene.add(new THREE.HemisphereLight('#b9cdf5', '#2a1c12', 0.6), key, key.target, rim);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.marca = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.06, 3.1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.4), transparent: true, opacity: 0.7, toneMapped: false }),
    );
    this.marca.visible = false;
    this.scene.add(this.marca);
    this.table();
    this.bind();
  }
  table() {
    const g = (this.tableG = new THREE.Group());
    const w = canvasTex(
      1024,
      1024,
      (x, W, H) => {
        for (let i = 0; i < 6; i++) {
          const y = (i * H) / 6;
          x.fillStyle = `hsl(24,${32 + (i % 3) * 4}%,${13 + ((i * 7) % 5)}%)`;
          x.fillRect(0, y, W, H / 6);
          for (let k = 0; k < 70; k++) {
            x.strokeStyle = `rgba(${k % 2 ? '10,5,2' : '150,100,60'},.09)`;
            x.lineWidth = 1 + Math.random() * 2;
            const q = y + (Math.random() * H) / 6;
            x.beginPath();
            x.moveTo(0, q);
            x.bezierCurveTo(W / 3, q + 8, W * 0.66, q - 8, W, q);
            x.stroke();
          }
          x.fillStyle = 'rgba(0,0,0,.6)';
          x.fillRect(0, y, W, 4);
        }
      },
      { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping },
    );
    w.repeat.set(3, 3);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ map: w, roughness: 0.62 }));
    t.rotation.x = -Math.PI / 2;
    t.position.y = -0.26;
    t.receiveShadow = true;
    g.add(t);
    // atrezo del taller, fuera de la zona de juego
    const mug = group(
      cyl(0.5, 0.45, 1, M.red),
      cyl(0.43, 0.43, 0.02, mat('#2a1509', 0.2), 0, 0.93),
      torus(0.28, 0.07, M.red, 0.55, 0.5, 0, false),
    );
    mug.position.set(-9.4, -0.25, -4.4);
    const sd = (c, x, z, r) => {
      const s = group(
        cyl(0.17, 0.2, 1.2, c, 0, 0, 0, 12),
        cyl(0.05, 0.05, 1.6, M.steel, 0, 1.2, 0, 10),
        box(0.16, 0.18, 0.03, M.steel, 0, 2.75, 0, 0),
      );
      s.rotation.set(Math.PI / 2, 0, r);
      s.position.set(x, -0.05, z);
      return s;
    };
    const tape = group(torus(0.55, 0.2, M.black, 0, 0.2, 0));
    tape.position.set(9.6, -0.25, -3.8);
    const tape2 = group(torus(0.42, 0.16, M.blue, 0, 0.16, 0));
    tape2.position.set(8.9, -0.25, -5);
    const roll = group([0, 1, 2, 3].map(i => torus(0.9, 0.09, i % 2 ? M.yellow : M.green, 0, 0.1 + i * 0.13, 0)));
    roll.position.set(-9.8, -0.25, 1);
    g.add(mug, sd(M.yellow, -8.9, 3.4, 0.35), sd(M.red, 9.2, 0.8, -0.4), tape, tape2, roll);
    this.scene.add(g);
  }

  /** Prepara la mesa para una misión. */
  load(lab) {
    free(this.root);
    this.root.clear();
    this.pv.clear();
    this.ghost();
    this.B = lab;
    this.drag = null;
    this.W = 14;
    this.H = 9;
    const tex = canvasTex(this.W * 128, this.H * 128, (x, W, H) => {
      x.fillStyle = '#1f3f5c';
      x.fillRect(0, 0, W, H);
      for (let i = 0; i * 32 < W; i++) {
        x.strokeStyle = i % 5 ? 'rgba(210,225,240,.1)' : 'rgba(210,225,240,.24)';
        x.beginPath();
        x.moveTo(i * 32, 0);
        x.lineTo(i * 32, H);
        x.moveTo(0, i * 32);
        x.lineTo(W, i * 32);
        x.stroke();
      }
      x.strokeStyle = 'rgba(230,240,245,.5)';
      x.lineWidth = 5;
      x.strokeRect(26, 26, W - 52, H - 52);
      x.fillStyle = 'rgba(230,240,245,.5)';
      x.font = '600 34px "Barlow Condensed"';
      x.fillText('ALFOMBRILLA ANTIESTÁTICA', 60, H - 52);
    });
    const top = new THREE.Mesh(
      new THREE.PlaneGeometry(this.W, this.H),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.y = -0.012;
    top.receiveShadow = true;
    this.root.add(box(this.W + 0.12, 0.22, this.H + 0.12, M.dark, 0, -0.24, 0, 0.09), top);
    for (const p of lab.parts) {
      const g = MODELOS[p.type](p, this);
      g.position.set(p.x, 0, p.z);
      g.traverse(o => {
        o.castShadow = o.receiveShadow = true;
        o.userData.part = p.id;
      });
      this.root.add(g);
      const fija = !CATALOGO[p.type].encaja,
        t = label(p.name, { size: 0.26, w: 2.4 });
      t.position.set(p.x, 0.02, p.z + CATALOGO[p.type].size[1] / 2 + (fija ? 0.35 : 0.3));
      this.root.add(t);
      this.pv.set(p.id, { p, g, t, fija, y: 0, a: 0 });
    }
    this.pan.set(0, 0, 0);
    this.zoom = 1;
    this.fit();
  }
  setSafe(s) {
    this.safe = s;
    this.fit();
  }
  /** Encuadra todas las piezas en la parte de pantalla que dejan libre los paneles. */
  fit() {
    const w = this.dom.clientWidth,
      h = this.dom.clientHeight;
    if (!w || !this.B) return;
    const c = this.camera;
    c.aspect = w / h;
    c.clearViewOffset();
    c.updateProjectionMatrix();
    const s = this.safe || { l: 0, r: 0, t: 0, b: 0 };
    let x0 = 99,
      x1 = -99,
      z0 = 99,
      z1 = -99;
    for (const p of this.B.parts) {
      const [a, b] = CATALOGO[p.type].size;
      x0 = Math.min(x0, p.x0 - a / 2 - 0.6);
      x1 = Math.max(x1, p.x0 + a / 2 + 0.6);
      z0 = Math.min(z0, p.z0 - b / 2 - 0.5);
      z1 = Math.max(z1, p.z0 + b / 2 + 0.9);
    }
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      dir = new V3(0, 0.86, 0.52).normalize(),
      sw = (w - s.l - s.r) / w,
      sh = (h - s.t - s.b) / h,
      q = new V3();
    let D = 5;
    for (; D < 70; D += 0.25) {
      c.position.set(cx, 0, cz).addScaledVector(dir, D);
      c.lookAt(cx, 0, cz);
      c.updateMatrixWorld();
      if (
        [
          [x0, z0],
          [x1, z0],
          [x0, z1],
          [x1, z1],
        ].every(([x, z]) => {
          q.set(x, 0.5, z).project(c);
          return Math.abs(q.x) < sw * 0.97 && Math.abs(q.y) < sh * 0.97;
        })
      )
        break;
    }
    this.scene.fog.near = D + 6;
    this.scene.fog.far = D + 34;
    this.home = new V3(cx, 0, cz);
    this.dist = D;
    this.dir = dir;
    c.setViewOffset(w, h, (s.r - s.l) / 2, (s.b - s.t) / 2, w, h);
    this.place();
  }
  place() {
    const c = this.camera,
      t = this.home.clone().add(this.pan);
    c.position.copy(t).addScaledVector(this.dir, this.dist / this.zoom);
    if (this.shake > 0.002) c.position.add(new V3(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(this.shake));
    c.lookAt(t);
    c.updateMatrixWorld();
  }
  screen(v) {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.dom.clientWidth, y: ((1 - p.y) / 2) * this.dom.clientHeight };
  }
  ray(x, y) {
    const r = (this._r ||= new THREE.Raycaster());
    r.setFromCamera(new THREE.Vector2((x / this.dom.clientWidth) * 2 - 1, 1 - (y / this.dom.clientHeight) * 2), this.camera);
    return r;
  }
  suelo(x, y, h = 0) {
    const r = this.ray(x, y).ray;
    return r.origin.clone().addScaledVector(r.direction, (h - r.origin.y) / r.direction.y);
  }

  // ───── gestos ─────
  /** Pieza bajo el ratón. Las fijas no se agarran. */
  pick(x, y) {
    this.root.updateMatrixWorld();
    const h = this.ray(x, y).intersectObjects(
        [...this.pv.values()].map(v => v.g),
        true,
      )[0],
      v = h && this.pv.get(h.object.userData.part);
    return v && !v.fija ? v : null;
  }
  /** Hueco más cercano en pantalla, encaje o no: si no encaja, lab.js lo explica. */
  cerca(x, y, max = 60) {
    let b = null,
      bd = max;
    for (const h of this.B.huecos()) {
      if (h.lleno) continue;
      for (const dz of [-1, 0, 1]) {
        const s = this.screen(new V3(h.x, 0.3, h.z + dz)),
          d = Math.hypot(s.x - x, s.y - y);
        if (d < bd) {
          bd = d;
          b = h;
        }
      }
    }
    return b;
  }
  bind() {
    const el = this.dom,
      xy = e => {
        const r = el.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
    el.addEventListener('pointerdown', e => {
      if (!this.active) return;
      const [x, y] = xy(e),
        v = e.button ? null : this.pick(x, y);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      this.cb.down?.();
      this.drag = { v, x0: x, y0: y, x, y, moved: false, pan: this.pan.clone() };
    });
    el.addEventListener('pointermove', e => {
      if (!this.active) return;
      const [x, y] = xy(e),
        d = this.drag;
      if (!d) {
        const v = this.pick(x, y);
        el.style.cursor = v ? 'grab' : 'default';
        this.cb.hover?.(v?.p, x, y);
        return;
      }
      d.x = x;
      d.y = y;
      if (!d.moved && Math.hypot(x - d.x0, y - d.y0) > 6) {
        d.moved = true;
        this.cb.hover?.(null);
        if (d.v?.p.en && !this.B.quita(d.v.p.id)) {
          this.drag = null;
          return;
        }
      }
      if (!d.moved) return;
      if (d.v) {
        el.style.cursor = 'grabbing';
        const g = this.suelo(x, y, 0.8);
        d.v.p.x = clamp(g.x, -this.W / 2 + 0.6, this.W / 2 - 0.6);
        d.v.p.z = clamp(g.z, -this.H / 2 + 1.5, this.H / 2 - 1.5);
        d.h = this.cerca(x, y);
      } else {
        const k = (this.dist / this.zoom / this.dom.clientHeight) * 0.6;
        this.pan.set(clamp(d.pan.x - (x - d.x0) * k, -5, 5), 0, clamp(d.pan.z - (y - d.y0) * k, -4, 4));
      }
    });
    const up = e => {
      const d = this.drag;
      this.drag = null;
      if (!d || !this.active) return;
      el.style.cursor = 'default';
      if (!d.v) return;
      if (d.moved) {
        if (!d.h || !this.cb.pon(d.v.p.id, d.h.id)) {
          d.v.p.x = d.v.p.x0;
          d.v.p.z = d.v.p.z0;
        }
      } else if (e.type !== 'pointercancel') this.cb.pieza?.(d.v.p.id);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener(
      'wheel',
      e => {
        if (!this.active) return;
        e.preventDefault();
        this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * 0.001), 0.8, 2.6);
      },
      { passive: false },
    );
  }
  /** Señala el siguiente paso: la pieza parpadea y su hueco se ilumina. */
  ghost(pieza, hueco) {
    this.gh = pieza || hueco ? { pieza, hueco } : null;
  }

  update(dt) {
    if (!this.B) return;
    this.time += dt;
    this.shake = lerp(this.shake, 0, 1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 12),
      agarrada = this.drag?.moved && this.drag.v;
    for (const v of this.pv.values()) {
      const p = v.p;
      if (v.fija) {
        if (p.led)
          p.led.emissiveIntensity = lerp(
            p.led.emissiveIntensity,
            this.B.arranca ? 4 : this.B.encendido ? 0.6 + Math.sin(this.time * 9) * 0.6 : 0,
            k,
          );
        continue;
      }
      const h = p.en && this.B.hueco(p.en),
        x = h ? h.x : p.x,
        z = h ? h.z : p.z,
        y = h ? 0.68 : agarrada === v ? 0.8 : 0,
        a = h || (agarrada === v && this.drag.h) ? 1 : 0;
      v.g.position.x = lerp(v.g.position.x, x, k);
      v.g.position.z = lerp(v.g.position.z, z, k);
      v.y = lerp(v.y, y + (this.gh?.pieza === p.id && !h ? 0.18 + Math.sin(this.time * 6) * 0.12 : 0), k);
      v.g.position.y = v.y;
      v.a = lerp(v.a, a, k);
      v.g.rotation.z = (v.a * Math.PI) / 2;
      v.t.visible = !h && agarrada !== v;
      v.t.position.x = v.g.position.x;
      v.t.position.z = v.g.position.z + 1.75;
    }
    const h = (agarrada && this.drag.h) || (this.gh?.hueco && this.B.hueco(this.gh.hueco));
    this.marca.visible = !!h && !h.lleno;
    if (h) {
      this.marca.position.set(h.x, 0.36, h.z);
      this.marca.material.opacity = 0.45 + Math.sin(this.time * 6) * 0.25;
    }
    this.place();
  }
}
