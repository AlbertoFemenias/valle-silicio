// Piezas básicas de modelado: materiales compartidos, formas redondeadas y rótulos dibujados.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Permite g.add(a, [b, c]): cómodo para piezas repetidas.
const add0 = THREE.Object3D.prototype.add;
THREE.Object3D.prototype.add = function (...a) {
  return add0.apply(this, a.flat(3).filter(Boolean));
};

const std = (color, rough = 0.6, metal = 0, o = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
export const M = {
  brass: std('#d9a441', 0.28, 1),
  steel: std('#c3cad3', 0.32, 1),
  dark: std('#22262e', 0.55),
  black: std('#14161b', 0.45),
  copper: std('#c8733a', 0.3, 1),
  white: std('#ece6da', 0.45),
  cream: std('#d9d0be', 0.6),
  grey: std('#7d8691', 0.6),
  red: std('#b02b25', 0.45),
  blue: std('#2f6fbf', 0.42),
  green: std('#2e8a57', 0.45),
  yellow: std('#efb62c', 0.42),
  orange: std('#e2712a', 0.45),
  purple: std('#7e58c2', 0.45),
  teal: std('#2b8f8a', 0.5),
  wood: std('#a9743f', 0.75),
  woodDark: std('#6d4526', 0.8),
  skin: std('#e8c9a6', 0.65),
  pcb: std('#14573f', 0.55),
  ferrite: std('#3b3f47', 0.85),
  rubber: std('#f08a9a', 0.85),
  alu: std('#aab3bd', 0.4, 0.9),
  panel: std('#a3acb7', 0.72, 0.1),
};
export const mat = std;
export const glow = (color, k = 1) =>
  new THREE.MeshStandardMaterial({ color: '#111', emissive: color, emissiveIntensity: k, roughness: 0.5 });
export const glass = (color = '#dfeaf2', op = 0.22) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    metalness: 0,
    transparent: true,
    opacity: op,
    clearcoat: 0.25,
    specularIntensity: 0.5,
    depthWrite: false,
  });

const gc = new Map();
const cached = (k, f) => {
  if (!gc.has(k)) {
    const g = f();
    g.userData.keep = true;
    gc.set(k, g);
  }
  return gc.get(k);
};
/** Libera la memoria de la gráfica de todo lo que cuelga de un grupo, salvo lo compartido. */
export function free(root) {
  const shared = new Set(Object.values(M));
  root.traverse(o => {
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose();
    for (const m of [o.material].flat())
      if (m && !shared.has(m)) {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
  });
}
export function box(w, h, d, m, x = 0, y = 0, z = 0, r = 0.05) {
  const g = cached(`b${w},${h},${d},${r}`, () =>
    r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d),
  );
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** Versiones ligeras para el pueblo, donde hay miles de piezas. */
export function lbox(w, h, d, m, x = 0, y = 0, z = 0, r = 0.05) {
  const o = new THREE.Mesh(
    cached(`B${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
    m,
  );
  o.position.set(x, y + h / 2, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function ltorus(R, r, m, x = 0, y = 0, z = 0, flat = true, arc = Math.PI * 2) {
  const o = new THREE.Mesh(
    cached(`T${R},${r},${arc}`, () => new THREE.TorusGeometry(R, r, r / R > 0.2 ? 8 : 6, R > 2 ? 44 : 20, arc)),
    m,
  );
  o.position.set(x, y, z);
  if (flat) o.rotation.x = Math.PI / 2;
  o.castShadow = true;
  return o;
}
export function cyl(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 28, axis = 'y') {
  const o = new THREE.Mesh(
    cached(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)),
    m,
  );
  o.position.set(x, axis === 'y' ? y + h / 2 : y, z);
  if (axis === 'x') o.rotation.z = -Math.PI / 2;
  if (axis === 'z') o.rotation.x = Math.PI / 2;
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function sphere(r, m, x = 0, y = 0, z = 0, seg = 24) {
  const o = new THREE.Mesh(
    cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7))),
    m,
  );
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}
export function torus(R, r, m, x = 0, y = 0, z = 0, flat = true, arc = Math.PI * 2) {
  const o = new THREE.Mesh(
    cached(`t${R},${r},${arc}`, () => new THREE.TorusGeometry(R, r, 12, 36, arc)),
    m,
  );
  o.position.set(x, y, z);
  if (flat) o.rotation.x = Math.PI / 2;
  o.castShadow = true;
  return o;
}
export function lathe(pts, m, x = 0, y = 0, z = 0, seg = 32) {
  const o = new THREE.Mesh(
    new THREE.LatheGeometry(
      pts.map(p => new THREE.Vector2(p[0], p[1])),
      seg,
    ),
    m,
  );
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}
export function tube(points, r, m, seg = 40, closed = false) {
  const c = new THREE.CatmullRomCurve3(
    points.map(p => new THREE.Vector3(...p)),
    closed,
  );
  const o = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 8, closed), m);
  o.castShadow = true;
  return o;
}
export const group = (...a) => {
  const g = new THREE.Group();
  for (const o of a.flat()) if (o) g.add(o);
  return g;
};

/** Lienzo → textura. draw(ctx, w, h). */
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  Object.assign(t, o);
  t.redraw = d => {
    x.clearRect(0, 0, w, h);
    d(x, w, h);
    t.needsUpdate = true;
  };
  return t;
}
/** Rótulo plano sobre el tablero, que se redibuja solo si cambia el texto. */
export function label(
  text,
  { size = 0.26, color = '#f4ead6', bg = null, weight = 600, w = 3, font = 'Barlow Condensed', align = 'center' } = {},
) {
  const H = 64,
    W = Math.round((H * w) / (size * 1.5));
  const draw = s => x => {
    x.font = `${weight} 44px "${font}"`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const tw = x.measureText(s).width;
    if (bg && s) {
      x.fillStyle = bg;
      const p = 16;
      x.beginPath();
      x.roundRect(W / 2 - tw / 2 - p, 4, tw + 2 * p, H - 8, 12);
      x.fill();
    }
    x.fillStyle = color;
    x.fillText(s, W / 2, H / 2 + 3, W - 8);
  };
  const tex = canvasTex(W, H, draw(text));
  const o = new THREE.Mesh(
    new THREE.PlaneGeometry(w, size * 1.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  o.rotation.x = -Math.PI / 2;
  o.renderOrder = 2;
  o.text = text;
  o.set = s => {
    if (s !== o.text) {
      o.text = s;
      tex.redraw(draw(s));
    }
  };
  return o;
}

/** Une todas las mallas estáticas de un grupo en una por material: muchas menos llamadas de dibujo. */
export function bake(root) {
  root.updateMatrixWorld(true);
  const by = new Map(),
    out = new THREE.Group(),
    inv = root.matrixWorld.clone().invert(),
    gone = [];
  root.traverse(o => {
    if (
      !o.isMesh ||
      o.isInstancedMesh ||
      o.userData.live ||
      o.material.transparent ||
      o.material.vertexColors ||
      o.isReflector ||
      Array.isArray(o.material)
    )
      return;
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.live) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid + o.castShadow;
    (by.get(key) || by.set(key, { m: o.material, s: o.castShadow, l: [] }).get(key)).l.push(g);
    gone.push(o);
  });
  for (const o of gone) o.removeFromParent();
  for (const { m, s, l } of by.values()) {
    const o = new THREE.Mesh(mergeGeometries(l), m);
    o.castShadow = s;
    o.receiveShadow = true;
    out.add(o);
  }
  root.add(out);
  return root;
}

export function smokeFx(n = 14) {
  const tex = canvasTex(64, 64, x => {
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(200,200,205,.55)');
    g.addColorStop(1, 'rgba(200,200,205,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
    g.add(s);
  }
  g.run = (k, t) => {
    g.visible = k > 0.01;
    g.children.forEach((s, i) => {
      const a = (t * 0.45 + i / n) % 1;
      s.position.set(Math.sin(i * 7 + t) * 0.25 + (((i * 37) % 10) - 5) * 0.2, a * 2.4, Math.cos(i * 3 + t) * 0.2);
      s.scale.setScalar(0.4 + a * 1.3);
      s.material.opacity = k * (1 - a) * Math.min(1, a * 6) * 0.7;
    });
  };
  return g;
}
