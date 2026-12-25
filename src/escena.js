// Lo que cuenta la historia en el propio pueblo: nieve, refugio con su luz, gallinero, paquete del andén y carteles. No decide nada: main.js le dice cómo va la partida.
import * as THREE from 'three';
import { tube, rbox, cyl, sphere, group, canvasTex, box, C, tm, sign, gable } from './build3d.js';
import { mat, glow } from './kit3d.js';
import { fuse, car } from './models.js';
import { inclina } from './posar.js';
import { BUILDINGS, FUN } from './town.js';
import { ground } from './terrain.js';
import { refugio } from './obras.js';
import { lerp, clamp } from './util.js';

// ───── nieve: un solo número la sube o la baja en todo el valle ─────
const NV = { value: 0 };
/** Añade nieve a un material según la altura y la inclinación. suelo: respeta la cota; si no (tejados y pinos), cae en todos. */
function nevar(m, suelo) {
  if (m.userData.nevado) return;
  m.userData.nevado = 1;
  const antes = m.userData.hueco || suelo ? m.onBeforeCompile : null;
  m.onBeforeCompile = s => {
    antes?.(s);
    s.uniforms.nv = NV;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vNw;\nvarying vec3 vPw;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        mat4 mw = modelMatrix;
        #ifdef USE_INSTANCING
          mw = modelMatrix * instanceMatrix;
        #endif
        vNw = mat3(mw) * objectNormal;
        vPw = (mw * vec4(transformed, 1.)).xyz;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vNw;\nvarying vec3 vPw;\nuniform float nv;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float w = sin(vPw.x * .31 + 1.3 * sin(vPw.z * .23)) * sin(vPw.z * .27 + 1.1 * sin(vPw.x * .19)) + .4 * sin(vPw.x * 1.3) * sin(vPw.z * 1.1);
          float up = normalize(vNw).y;
          ${
            suelo
              ? 'float lim = mix(29., -4., nv); float k = smoothstep(lim, lim + 7., vPw.y + w * 4.) * smoothstep(.5, .78, up) * step(.01, nv);'
              : 'float k = smoothstep(.3, .8, nv) * smoothstep(.35, .7, up + w * .08);'
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .87, .94), k * .94);
        }`,
      );
  };
  m.customProgramCacheKey = () => 'nieve' + (suelo ? 1 : 0) + (antes ? 1 : 0);
  m.needsUpdate = true;
}

const loc = (b, lx, lz) => [b.x + lx * Math.cos(b.yaw) + lz * Math.sin(b.yaw), b.z - lx * Math.sin(b.yaw) + lz * Math.cos(b.yaw)];

export function gallina(c = '#f4efe4') {
  const b = mat(c, 0.9),
    r = mat('#c7362c', 0.7),
    y = mat('#e8a02c', 0.6),
    cu = sphere(0.2, b, 0, 0.3, 0, 12),
    co = sphere(0.13, b, 0, 0.42, -0.19, 9);
  cu.scale.set(0.85, 0.85, 1.15);
  co.scale.set(0.5, 1.2, 0.8);
  const cab = group(
    cyl(0.06, 0.1, 0.2, b, 0, 0, 0, 8),
    sphere(0.085, b, 0, 0.23, 0.01, 10),
    rbox(0.02, 0.07, 0.1, r, 0, 0.29, 0.01, 0.01),
    rbox(0.03, 0.05, 0.02, r, 0, 0.13, 0.085, 0.01),
    cyl(0, 0.025, 0.07, y, 0, 0, 0, 6),
    sphere(0.013, C.dark, 0.06, 0.25, 0.06, 5),
    sphere(0.013, C.dark, -0.06, 0.25, 0.06, 5),
  );
  cab.children[4].position.set(0, 0.225, 0.11);
  cab.children[4].rotation.x = Math.PI / 2;
  cab.position.set(0, 0.36, 0.16);
  const ala = s => {
    const a = sphere(0.13, mat(c === '#f4efe4' ? '#ddd5c4' : '#8a4a2a', 0.9), 0, -0.06, 0, 8);
    a.scale.set(0.3, 0.7, 1.05);
    const g = group(a);
    g.position.set(s * 0.17, 0.38, -0.02);
    return g;
  };
  const pata = s => {
    const g = group(cyl(0.014, 0.014, 0.16, y, 0, -0.16, 0, 5), rbox(0.05, 0.015, 0.1, y, 0, -0.165, 0.025, 0.005));
    g.position.set(s * 0.07, 0.17, 0);
    return g;
  };
  const A = ala(-1),
    B = ala(1),
    L = pata(-1),
    R = pata(1),
    g = group(cu, co, cab, A, B, L, R);
  for (const q of [cab, A, B, L, R]) fuse(q, true);
  g.paso = (t, v) => {
    L.rotation.x = Math.sin(t * 16) * 0.7 * v;
    R.rotation.x = -L.rotation.x;
    cab.position.z = 0.16 + Math.sin(t * 16) * 0.03 * v;
    A.rotation.z = -Math.abs(Math.sin(t * 22)) * 1.1 * Math.max(0, v - 0.6);
    B.rotation.z = -A.rotation.z;
  };
  g.traverse(o => (o.castShadow = o.isMesh));
  g.scale.setScalar(1.25);
  return g;
}

export function escena(W) {
  const S = W.scene,
    e = { nieve: 0, refugio: 0.8, todolisto: false, gallinas: 'dentro', paquete: false, siete: 'apagado' },
    ed = id => BUILDINGS.find(b => b.id === id || b.name === id);

  // nieve en suelo, tejados y pinos
  const tejado = new Set([...tm].filter(([k]) => k.startsWith('shingle')).map(([, m]) => m)),
    pino = new Set([C.pine, C.trim, C.grass2, C.leaf, C.leaf2, C.autumn]);
  S.traverse(o => {
    for (const m of [o.material].flat())
      if (m && (m.userData.suelo || tejado.has(m) || pino.has(m) || W.copas.includes(m))) nevar(m, !!m.userData.suelo);
  });
  const N = 700,
    pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) pos[i] = Math.random();
  const copos = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({
      color: '#ffffff',
      size: 0.1,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      map: canvasTex(32, 32, x => {
        const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.5, 'rgba(255,255,255,.8)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 32, 32);
      }),
    }),
  );
  copos.frustumCulled = false;
  copos.visible = false;
  S.add(copos);
  const P0 = pos.slice();

  // refugio de Nerea, en la cima
  const luz = glow('#ffd08a', 0),
    ref = refugio(W, luz);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: canvasTex(128, 128, x => {
        const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,240,205,1)');
        g.addColorStop(0.12, 'rgba(255,205,130,.75)');
        g.addColorStop(0.4, 'rgba(255,170,80,.18)');
        g.addColorStop(1, 'rgba(255,150,60,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.set(-1.6, 1.3, 4.6);
  ref.add(halo);
  let k = 0.8,
    guino = -9;

  // gallinero, en la granja: la puerta da al camino
  const T = { yaw: -Math.PI / 2 },
    G = { x: FUN.gallinero.x + 4.6, z: FUN.gallinero.z, r: 2.3 };
  const gy = ground(G.x, G.z),
    pal = mat('#c9a06a', 0.9),
    gal = group(
      box(1.7, 1.1, 1.4, mat('#b5563f', 0.85), 0, 0.45, -1),
      gable(1.7, 1.4, 0.6, mat('#4a4f5c', 0.85), 1.55, mat('#b5563f', 0.85), 0.18),
      // puerta con su marco, rampa con travesaños, ventana de malla, nidal y zócalo
      box(0.62, 0.7, 0.05, C.trim, 0, 0.47, -0.3),
      box(0.48, 0.58, 0.06, C.dark, 0, 0.49, -0.295),
      ...(() => {
        const q = group(
          box(0.46, 0.04, 1.05, pal, 0, 0, 0),
          [-0.4, -0.2, 0, 0.2, 0.4].map(z => box(0.46, 0.03, 0.04, C.wood, 0, 0.035, z)),
        );
        q.position.set(0, 0.22, 0.2);
        q.rotation.x = 0.42;
        return [q];
      })(),
      ...[-1, 1].flatMap(k => [
        box(0.05, 0.42, 0.56, C.trim, k * 0.855, 0.92, -1),
        box(0.06, 0.32, 0.46, C.dark, k * 0.855, 0.97, -1),
        ...[-0.12, 0, 0.12].map(z => box(0.07, 0.32, 0.018, C.trim, k * 0.855, 0.97, -1 + z)),
        box(0.07, 0.018, 0.46, C.trim, k * 0.855, 1.12, -1),
        box(0.09, 1.1, 0.09, C.trim, k * 0.83, 0.45, -0.32),
        box(0.09, 1.1, 0.09, C.trim, k * 0.83, 0.45, -1.68),
      ]),
      [-0.7, 0.7].flatMap(x => [-1.55, -0.45].map(z => box(0.12, 0.5, 0.12, C.wood, x, -0.02, z))),
      ...Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + Math.PI / 2;
        // hueco de la puerta
        if (i === 0) return null;
        return cyl(0.05, 0.05, 1, pal, Math.cos(a) * G.r, -0.06, Math.sin(a) * G.r, 6);
      }).filter(Boolean),
    );
  gal.children.slice(1, 2).forEach(q => q.position.setZ(-1));
  for (const y of [0.35, 0.78]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(G.r, 0.028, 5, 40, Math.PI * 2 - 0.62), pal);
    t.rotation.x = Math.PI / 2;
    t.rotation.z = -Math.PI / 2 - Math.PI + 0.31;
    t.position.y = y;
    gal.add(t);
  }
  fuse(gal);
  gal.position.set(G.x, gy, G.z);
  gal.rotation.y = T.yaw;
  S.add(gal);
  const puerta = group(
    [0.18, 0.72].map(y => box(1.26, 0.08, 0.04, pal, 0.65, y, -0.02)),
    [0.06, 0.35, 0.65, 0.95, 1.24].map(x => box(0.12, 0.98, 0.04, pal, x, -0.02, 0.02)),
    tube(
      [
        [0.08, 0.24, -0.02],
        [1.22, 0.74, -0.02],
      ],
      0.025,
      pal,
      1,
    ),
    box(0.1, 0.05, 0.08, C.dark, 1.2, 0.5, 0.05),
  );
  puerta.position.set(
    ...(([a, b]) => [a, Math.min(gy, ground(a, b)) + 0.05, b])([
      G.x + 2.3 * Math.sin(T.yaw) - 0.68 * Math.cos(T.yaw),
      G.z + 2.3 * Math.cos(T.yaw) + 0.68 * Math.sin(T.yaw),
    ]),
  );
  puerta.rotation.y = T.yaw;
  S.add(puerta);
  for (let i = 0; i < 10; i++) {
    const a = T.yaw + Math.PI / 2 + 0.5 + (i / 9) * (Math.PI * 2 - 1);
    W.cir(G.x + Math.cos(-a) * -G.r, G.z + Math.sin(-a) * -G.r, 0.32);
  }
  W.box(G.x - Math.sin(T.yaw), G.z - Math.cos(T.yaw), T.yaw, 0.85, 0.7, gy + 1.6);
  const H = Array.from({ length: 8 }, (_, i) => {
    const g = gallina(i % 3 === 1 ? '#a85a34' : '#f4efe4');
    g.x = G.x + Math.cos(i * 2.4) * 1.3;
    g.z = G.z + Math.sin(i * 2.4) * 1.1 + 0.4;
    g.a = i;
    g.v = 0;
    g.t = i * 0.7;
    S.add(g);
    return g;
  });
  const dentro = (g, dt) => {
    g.t -= dt;
    if (g.t < 0) {
      g.t = 1 + Math.random() * 3;
      g.v = Math.random() < 0.5 ? 0 : 0.6;
      g.a += (Math.random() - 0.5) * 2.4;
    }
    const nx = g.x + Math.sin(g.a) * g.v * dt,
      nz = g.z + Math.cos(g.a) * g.v * dt;
    if (Math.hypot(nx - G.x, nz - G.z) > G.r - 0.5) g.a = Math.atan2(G.x - g.x, G.z - g.z) + (Math.random() - 0.5);
    else {
      g.x = nx;
      g.z = nz;
    }
  };

  // Siete, el robot de Tino. Sin cerebro se queda a la puerta; con él, hace la ronda por fuera de la valla
  const ojos = glow('#6fdcff', 0),
    piloto = glow('#7dff9a', 0),
    lata = mat('#d9a441', 0.45, 0.3),
    chapa = mat('#8a94a2', 0.4, 0.6),
    goma = mat('#23282f', 0.9),
    siete = group(),
    cab = group(
      rbox(0.46, 0.32, 0.36, lata, 0, 0, 0, 0.06),
      rbox(0.38, 0.22, 0.04, goma, 0, 0.05, 0.175, 0.02),
      [-0.09, 0.09].map(x => sphere(0.05, ojos, x, 0.17, 0.195, 12)),
      cyl(0.012, 0.012, 0.2, chapa, 0.12, 0.32, 0, 6),
      sphere(0.035, piloto, 0.12, 0.54, 0, 10),
      [-1, 1].map(k => cyl(0.05, 0.05, 0.04, chapa, k * 0.25, 0.17, 0, 12, 'x')),
    ),
    brazo = group(
      cyl(0.03, 0.03, 0.34, chapa, 0, -0.34, 0, 8),
      box(0.12, 0.03, 0.06, chapa, 0, -0.37, 0),
      [-1, 1].map(k => box(0.025, 0.1, 0.05, chapa, k * 0.05, -0.47, 0)),
    ),
    pecho = sign('7', 0.26, 0.26, '#7a2f12');
  {
    const cu = group(
      rbox(0.56, 0.56, 0.42, lata, 0, 0.22, 0, 0.07),
      box(0.58, 0.05, 0.44, chapa, 0, 0.3, 0),
      cyl(0.07, 0.09, 0.1, chapa, 0, 0.77, 0, 12),
      [-1, 1].map(k => [
        cyl(0.19, 0.19, 0.1, goma, k * 0.34, 0.19, 0.04, 18, 'x'),
        cyl(0.09, 0.09, 0.12, chapa, k * 0.34, 0.19, 0.04, 12, 'x'),
      ]),
      cyl(0.08, 0.08, 0.06, goma, 0, 0.08, -0.2, 12, 'x'),
      // el otro brazo lleva el cubo del pienso
      cyl(0.03, 0.03, 0.3, chapa, 0.33, 0.36, 0, 8),
      cyl(0.13, 0.1, 0.18, chapa, 0.34, 0.17, 0.16, 14),
    );
    fuse(cu);
    fuse(cab);
    fuse(brazo);
    pecho.position.set(0, 0.52, 0.216);
    cab.position.y = 0.87;
    brazo.position.set(-0.33, 0.66, 0);
    siete.add(cu, cab, brazo, pecho);
    siete.traverse(o => (o.castShadow = o.isMesh));
    siete.scale.setScalar(1.15);
    S.add(siete);
  }
  // vuelta por fuera: empieza y acaba a los lados de la puerta, para no estorbar a quien entra
  const RS = G.r + 0.95,
    A0 = Math.PI + 0.62,
    A1 = Math.PI * 3 - 0.62,
    tope = [0, 0, 0.36],
    s7 = { a: A0, d: 1, para: 0, yaw: 0, x: 0, z: 0 };
  W.CIR.push(tope);
  const robot = dt => {
    const on = e.siete !== 'apagado',
      me = W.me,
      cerca = me ? Math.hypot(me.x - s7.x, me.z - s7.z) < 2.6 : false,
      anda = e.siete === 'ronda' && !W.pastor && !cerca && s7.para <= 0;
    s7.para -= dt;
    if (e.siete !== 'ronda' || W.pastor) s7.a = A0;
    else if (anda) {
      s7.a += (s7.d * dt * 0.55) / RS;
      if (s7.a > A1 || s7.a < A0) {
        s7.d *= -1;
        s7.a = clamp(s7.a, A0, A1);
        s7.para = 3;
      } else if (Math.random() < dt * 0.12) s7.para = 2.5; // una gallina, unas buenas noches
    }
    s7.x = tope[0] = G.x + Math.cos(s7.a) * RS;
    s7.z = tope[1] = G.z + Math.sin(s7.a) * RS;
    const y = ground(s7.x, s7.z);
    siete.visible = Math.hypot(s7.x - W.camera.position.x, s7.z - W.camera.position.z) < 90;
    if (!siete.visible) return;
    // anda de lado al corral; parado, mira a las gallinas; si te acercas, te mira a ti
    const quiere = !on
        ? Math.PI * 1.5
        : cerca
          ? Math.atan2(me.x - s7.x, me.z - s7.z)
          : anda
            ? Math.atan2(-Math.sin(s7.a) * s7.d, Math.cos(s7.a) * s7.d)
            : Math.atan2(G.x - s7.x, G.z - s7.z),
      dif = Math.atan2(Math.sin(quiere - s7.yaw), Math.cos(quiere - s7.yaw));
    s7.yaw += dif * Math.min(1, dt * 4);
    siete.position.set(s7.x, y, s7.z);
    siete.rotation.y = s7.yaw;
    cab.rotation.x = on ? Math.sin(W.t * 1.3) * 0.05 : 0.42;
    cab.rotation.y = on && !anda ? Math.sin(W.t * 0.9) * 0.3 : 0;
    // saluda con la pinza
    brazo.rotation.x = 0;
    brazo.rotation.z = on && cerca ? -2.5 + Math.sin(W.t * 7) * 0.35 : 0;
    ojos.emissiveIntensity = on ? (W.t % 4.1 < 0.12 ? 0.05 : 1.6) : 0;
    piloto.emissiveIntensity = on ? 1.2 + Math.sin(W.t * 3) * 0.8 : 0;
  };

  // paquete de Margarita en el andén
  W.places.tren.cam.set(W.places.tren.pos.x + 7, W.places.tren.pos.y + 2.6, W.places.tren.pos.z - 1.6); // a lo largo del andén
  const tr = W.places.tren.pos,
    paq = group(
      rbox(1.3, 0.8, 0.9, mat('#b98a56', 0.95), 0, 0, 0, 0.03),
      rbox(0.7, 0.42, 0.55, mat('#c79a64', 0.95), 0.12, 0.8, 0.05, 0.03),
      box(1.31, 0.05, 0.14, mat('#e8d9b5', 0.7), 0, 0.78, 0),
      box(0.14, 0.81, 0.91, mat('#e8d9b5', 0.7), 0, 0, 0),
    ),
    et = sign('MARGARITA', 0.52, 0.15, '#2a1a05');
  et.position.set(-0.36, 0.45, 0.47);
  fuse(paq);
  paq.add(et);
  paq.position.set(tr.x + 1.7, ground(tr.x + 1.7, tr.z - 0.5), tr.z - 0.5);
  paq.rotation.y = -0.3;
  paq.visible = false;
  S.add(paq);

  // cartel de TodoListo en el banco cerrado, y pizarra de la cafetería
  const B = ed('Banco'),
    tl = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.25),
      new THREE.MeshStandardMaterial({
        roughness: 0.85,
        map: canvasTex(920, 250, (x, w, h) => {
          x.fillStyle = '#e8812a';
          x.fillRect(0, 0, w, h);
          x.fillStyle = '#fff';
          x.textAlign = 'center';
          x.font = '700 128px "Barlow Condensed"';
          x.fillText('TodoListo', w / 2, 128);
          x.font = '600 52px "Barlow Condensed"';
          x.fillText('Lo enchufas y listo. MUY PRONTO', w / 2, 205);
        }),
      }),
    );
  tl.position.set(...(([a, b]) => [a, B.y + 3.3, b])(loc(B, 0, 1.36)));
  tl.rotation.y = B.yaw;
  tl.castShadow = true;
  tl.visible = false;
  S.add(tl);
  // la furgoneta de Bruno, que llega con el cartel
  const furgo = car('#e8812a', 0, 0, 0, { kind: 'furgon', lema: 'TodoListo' }),
    [vx, vz] = loc(B, -3.4, 3.1);
  furgo.position.set(vx, 0, vz);
  furgo.rotation.y = B.yaw + Math.PI / 2;
  inclina(furgo, 1.5, 0.8);
  furgo.visible = false;
  S.add(furgo);
  const choca = [-1.2, 0, 1.2].map(k => [...loc(B, -3.4 + k, 3.1), 1]);
  const K = ed('cafeteria'),
    piz = group(
      rbox(1.15, 1.5, 0.08, C.wood, 0, 0.1, 0, 0.02),
      cyl(0.03, 0.03, 0.9, C.wood, -0.45, 0, -0.35, 6),
      cyl(0.03, 0.03, 0.9, C.wood, 0.45, 0, -0.35, 6),
    ),
    tiza = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1.32),
      new THREE.MeshStandardMaterial({
        roughness: 0.95,
        map: canvasTex(400, 528, (x, w, h) => {
          x.fillStyle = '#23302b';
          x.fillRect(0, 0, w, h);
          x.fillStyle = '#e9ede4';
          x.textAlign = 'center';
          x.font = '700 58px "Barlow Condensed"';
          x.fillText('EL TIEMPO', w / 2, 84);
          x.font = '600 48px "Barlow Condensed"';
          ['Sol hasta', 'las cinco.', 'Luego, no.'].forEach((t, i) => x.fillText(t, w / 2, 190 + i * 62));
          x.font = '600 36px "Barlow Condensed"';
          x.fillStyle = '#ffd27a';
          x.fillText('Café, a cualquier hora', w / 2, 470);
        }),
      }),
    );
  tiza.position.set(0, 0.85, 0.045);
  fuse(piz);
  piz.add(tiza);
  piz.position.set(...(([a, b]) => [a, ground(a, b), b])(loc(K, -2, 1.35)));
  piz.rotation.y = K.yaw + 0.25;
  piz.rotation.x = -0.06;
  S.add(piz);
  W.cir(piz.position.x, piz.position.z, 0.5);

  /** Mueve a un vecino a otro sitio mientras dure lo suyo. null: a su casa. */
  W.vecino = (id, sitio) => {
    const n = W.places[id]?.n;
    if (!n) return;
    n.h0 ||= [n.home.clone(), n.hr];
    if (sitio) {
      const q = W.places[sitio],
        a = Math.atan2(q.cam.x - q.pos.x, q.cam.z - q.pos.z),
        x = q.pos.x + Math.cos(a) * 1.1,
        z = q.pos.z - Math.sin(a) * 1.1;
      n.home.set(x, ground(x, z), z);
      n.hr = a;
    } else {
      n.home.copy(n.h0[0]);
      n.hr = n.h0[1];
    }
    n.position.copy(n.home);
    n.rotation.y = n.hr;
    n.base = undefined;
    n.visible = true;
  };
  W.gallinero = { G, H, puerta, dentro };
  W.guino = () => (guino = W.t);
  W.escena = o => {
    if (o.refugio > e.refugio && e.refugio < 0.5) guino = W.t + 1.5;
    Object.assign(e, o);
    copos.visible = e.nieve > 0.4;
    tl.visible = furgo.visible = W.places.bruno.n.visible = e.todolisto;
    for (const c of choca) if (e.todolisto !== W.CIR.includes(c)) e.todolisto ? W.CIR.push(c) : W.CIR.splice(W.CIR.indexOf(c), 1);
    paq.visible = e.paquete;
    if (!W.pastor) puerta.rotation.y = T.yaw - (e.gallinas === 'fuera' ? 1.7 : 0);
  };
  W.escenaTick = dt => {
    NV.value = lerp(NV.value, e.nieve, 1 - Math.exp(-dt * 1.5));
    // la luz del refugio: tiembla cuando va mal, y saluda dos veces cuando vuelve
    const t = W.t,
      g = t - guino,
      sal = g > 0 && g < 4.4 ? (Math.floor(g / 1.1) % 2 ? 1 : 0) : 1,
      tie = e.refugio < 0.95 ? 0.82 + 0.18 * Math.sin(t * 7.3) * Math.sin(t * 2.1) : 1;
    k = lerp(k, e.refugio * sal * tie, 1 - Math.exp(-dt * 7));
    luz.color.set('#ffd08a').multiplyScalar(k * 3 + 0.02);
    luz.emissive?.set('#ffd08a').multiplyScalar(k * 2);
    const d = W.camera.position.distanceTo(ref.position);
    halo.scale.setScalar(clamp(d * 0.1, 3, 17) * (0.45 + 0.55 * W.night) * Math.sqrt(k));
    halo.material.opacity = k * (0.4 + 0.6 * W.night);
    if (copos.visible) {
      const c = W.camera.position,
        q = copos.geometry.attributes.position,
        L = 26;
      for (let i = 0; i < N; i++) {
        const f = (a, b) => ((((a - b) % L) + L) % L) + b - L / 2,
          y = P0[i * 3 + 1] * L - t * (0.9 + (i % 7) * 0.12);
        const a = f(P0[i * 3] * L + Math.sin(t * 0.7 + i) * 0.5, c.x),
          b = f(y, c.y),
          d = f(P0[i * 3 + 2] * L, c.z);
        // los que caen pegados a la cámara, fuera: taparían media pantalla
        q.setXYZ(i, a, Math.abs(a - c.x) + Math.abs(b - c.y) + Math.abs(d - c.z) < 3 ? -99 : b, d);
      }
      q.needsUpdate = true;
      copos.material.opacity = 0.25 + 0.6 * clamp((e.nieve - 0.4) * 2);
    }
    robot(dt);
    if (!W.pastor) for (const g of H) dentro(g, dt);
    for (const g of H) {
      if (Math.hypot(g.x - W.camera.position.x, g.z - W.camera.position.z) > 90) {
        g.visible = false;
        continue;
      }
      g.visible = true;
      g.position.set(g.x, ground(g.x, g.z) + (g.salto || 0), g.z);
      g.rotation.y = g.a;
      g.paso(t + g.t, Math.min(1, g.v / 2));
    }
  };
}
