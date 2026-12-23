// Las piezas del ordenador en 3D. Solo formas: qué va dónde lo dicen planos.js y el modelo.
// Origen de cada pieza: el centro de su base. Unidad de la mesa: 1 = 38 mm (U convierte milímetros).
import * as THREE from 'three';
import { M, mat, glow, box, cyl, sphere, torus, tube, group, canvasTex, bake, label } from './kit3d.js';
import { CATALOGO, AGUJEROS } from './catalogo.js';
import { PLANO, AGUJERO, FORMATO, LUCES, CIFRAS } from './planos.js';

export const U = 0.0262;
const oro = mat('#d9a441', 0.45, 0.6),
  negro = mat('#1b1f27', 0.6),
  negro2 = mat('#2b313c', 0.55),
  acero = mat('#b9c0c9', 0.35, 0.8),
  acero2 = mat('#8d959e', 0.45, 0.6),
  blanco = mat('#e9e4d8', 0.55),
  chip = mat('#15181d', 0.45),
  cobre = mat('#c8733a', 0.35, 0.8);
const vivo = o => {
  o.userData.live = true;
  return o;
};
/** Marca un objeto como tocable. hace: () => acción | null · dice: () => texto de ayuda. */
export const tocable = (o, hace, dice) => {
  o.userData.toca = { hace, dice };
  return vivo(o);
};

// ───── placa ─────
const PCB = {
  'placa-b550m': ['#173a34', '#2a5f52'],
  'placa-b550': ['#33283f', '#5a4670'],
  'placa-x570': ['#17191f', '#3b3f4a'],
  'placa-b650m': ['#1d2733', '#3d5268'],
};
/** Coordenadas del plano (mm) → sitio en la placa, con el origen en su centro. */
export const enPlaca = (modelo, x, y) => {
  const [w, h] = FORMATO[CATALOGO[modelo].formato];
  return [(x - w / 2) * U, (y - h / 2) * U];
};
function serigrafia(modelo) {
  const [w, h] = FORMATO[CATALOGO[modelo].formato],
    [base, pista] = PCB[modelo],
    k = 6;
  return canvasTex(w * k, h * k, x => {
    x.fillStyle = base;
    x.fillRect(0, 0, w * k, h * k);
    // pistas: rectas con quiebros a 45°, siempre las mismas
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.strokeStyle = pista;
    x.globalAlpha = 0.5;
    for (let i = 0; i < 90; i++) {
      let a = r() * w * k,
        b = r() * h * k;
      const n = 2 + Math.floor(r() * 5),
        hor = r() < 0.5;
      x.lineWidth = 2 + r() * 2.5;
      for (let j = 0; j < n; j++) {
        const L = 60 + r() * 260;
        x.beginPath();
        x.moveTo(a + j * 9, b + j * 9);
        x.lineTo(a + j * 9 + (hor ? L : 40), b + j * 9 + (hor ? 40 : L));
        x.lineTo(a + j * 9 + (hor ? L * 2 : 40), b + j * 9 + (hor ? 40 : L * 2));
        x.stroke();
      }
    }
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(240,238,228,.92)';
    x.textBaseline = 'middle';
    const T = (t, a, b, f = 6.4, al = 'center', giro = 0) => {
      x.save();
      x.translate(a * k, b * k);
      x.rotate(giro);
      x.textAlign = al;
      x.font = `700 ${f * k}px "Barlow Condensed"`;
      x.fillText(t, 0, 0);
      x.restore();
    };
    const P = PLANO;
    for (const q of ['A1', 'A2', 'B1', 'B2']) T(q, P[q].x, 151, 7);
    T('ATX_PWR', 214, 82, 5.6, 'center', -Math.PI / 2);
    T('ATX_12V', 51.5, 6, 4.8, 'left');
    T('CPU_FAN', 136, 17.5, 5);
    T('CHA_FAN1', 214, 157.5, 5);
    T('M.2_1', 52, 147.6, 5, 'left');
    T('PCIEX16_1', 128, 165, 5, 'left');
    T('PCIEX1', 66, 181, 5.4, 'left');
    T('SATA6G', 222, 177, 4.6, 'right');
    T('PANEL', 196, 236, 5.6, 'right');
    for (const [q, [a, b]] of Object.entries(LUCES)) T(q, a + 4, b, 5, 'left');
    T(CATALOGO[modelo].impreso, 88, h > 250 ? 291 : 217, 10);
    for (const q of Object.keys(AGUJERO)) {
      const [a, b] = AGUJERO[q];
      if (a > w || b > h) continue;
      x.strokeStyle = 'rgba(230,225,205,.9)';
      x.lineWidth = 2.2 * k;
      x.beginPath();
      x.arc(a * k, b * k, 4.2 * k, 0, 7);
      if (tiene(modelo, q)) {
        x.fillStyle = '#0b0d12';
        x.fill();
        x.stroke();
      }
      x.fillStyle = 'rgba(240,238,228,.92)';
    }
  });
}
const tiene = (modelo, a) => AGUJEROS[CATALOGO[modelo].formato].includes(a);

export function placa(modelo) {
  const D = CATALOGO[modelo],
    [w, h] = FORMATO[D.formato],
    g = group(),
    fijo = group(),
    at = (k, y = 0.06) => {
      const [x, z] = enPlaca(modelo, PLANO[k].x, PLANO[k].y);
      return [x, y, z];
    },
    P = (x, y) => enPlaca(modelo, x, y);
  g.partes = { ranuras: {}, luces: {}, zonas: {} };
  // lámina, con la serigrafía encima
  const lado = mat(PCB[modelo][0], 0.6),
    lam = new THREE.Mesh(new THREE.BoxGeometry(w * U, 0.06, h * U), [
      lado,
      lado,
      new THREE.MeshStandardMaterial({ map: serigrafia(modelo), roughness: 0.55 }),
      lado,
      lado,
      lado,
    ]);
  lam.position.y = 0.03;
  g.add(lam);
  g.partes.lamina = lam;
  // panel trasero
  const [ix, iz] = P(12, 96);
  fijo.add(box(26 * U, 0.72, 112 * U, mat('#59616c', 0.5, 0.5), ix, 0.06, iz, 0.03));
  for (let i = 0; i < 5; i++) fijo.add(box(0.1, 0.24, 0.42, negro, ix - 13 * U - 0.02, 0.2, iz - 1.1 + i * 0.55, 0.02));
  // disipadores de la placa
  const aletas = (x, y, a, b, n, hor) => {
    const [px, pz] = P(x, y);
    fijo.add(box(a * U, 0.3, b * U, negro2, px, 0.06, pz, 0.04));
    for (let i = 0; i < n; i++)
      fijo.add(
        hor
          ? box((a * U) / n - 0.05, 0.12, b * U, negro2, px - (a * U) / 2 + ((i + 0.5) * a * U) / n, 0.36, pz, 0.01)
          : box(a * U, 0.12, (b * U) / n - 0.05, negro2, px, 0.36, pz - (b * U) / 2 + ((i + 0.5) * b * U) / n, 0.01),
      );
  };
  aletas(43, 76, 20, 78, 9, false);
  aletas(98, 25, 54, 14, 7, true);
  {
    const [x, z] = P(180, 190);
    fijo.add(box(38 * U, 0.2, 38 * U, negro2, x, 0.06, z, 0.06), box(30 * U, 0.04, 30 * U, acero2, x, 0.25, z, 0.03));
  }
  // pila y condensadores
  {
    const [x, z] = P(128, 190);
    fijo.add(cyl(0.29, 0.29, 0.06, negro, x, 0.06, z, 24), cyl(0.26, 0.26, 0.06, acero, x, 0.09, z, 24));
    for (const [a, b] of [
      [60, 40],
      [60, 50],
      [60, 108],
      [131, 34],
      [131, 44],
      [140, 208],
      [150, 208],
      [205, 60],
      [205, 70],
      [205, 105],
      [205, 115],
      [150, 222],
      [160, 222],
    ]) {
      const [q, s] = P(a, b);
      fijo.add(cyl(0.075, 0.075, 0.2, acero2, q, 0.06, s, 12), cyl(0.076, 0.076, 0.03, negro, q, 0.06, s, 12));
    }
  }
  // conectores de corriente: bloque con sus agujeros dibujados
  const bloque = (k, col, fil) => {
    const o = PLANO[k],
      t = canvasTex(col * 32, fil * 32, x => {
        x.fillStyle = '#23272f';
        x.fillRect(0, 0, col * 32, fil * 32);
        for (let i = 0; i < col; i++)
          for (let j = 0; j < fil; j++) {
            x.fillStyle = '#05070a';
            x.fillRect(i * 32 + 6, j * 32 + 6, 20, 20);
            x.fillStyle = '#c99a45';
            x.fillRect(i * 32 + 12, j * 32 + 12, 8, 8);
          }
      }),
      m = new THREE.Mesh(new THREE.BoxGeometry(o.w * U, 0.34, o.h * U), [
        negro,
        negro,
        new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }),
        negro,
        negro,
        negro,
      ]);
    m.position.set(...at(k, 0.23));
    g.add(m);
    return m;
  };
  bloque('ATX24', 2, 12);
  bloque('EPS', 4, 2);
  // conectores pequeños
  const pines = (k, n, filas = 1) => {
    const [x, , z] = at(k),
      o = PLANO[k];
    if (filas === 1)
      fijo.add(
        box(o.w * U, 0.05, o.h * U, blanco, x, 0.06, z, 0.01),
        box(o.w * U, 0.16, 0.03, blanco, x, 0.06, z - (o.h * U) / 2, 0.01),
      );
    else fijo.add(box(o.w * U, 0.04, o.h * U, negro, x, 0.06, z, 0.01));
    for (let j = 0; j < filas; j++)
      for (let i = 0; i < n; i++)
        fijo.add(
          box(0.022, 0.2, 0.022, oro, x - (o.w * U) / 2 + ((i + 0.5) * o.w * U) / n, 0.08, z + (j - (filas - 1) / 2) * 0.09, 0),
        );
  };
  pines('CPU_FAN', 4);
  pines('CHA_FAN', 4);
  pines('PANEL', 9, 2);
  // ranuras tumbadas
  const ranura = (k, m = negro) => {
    const [x, , z] = at(k),
      o = PLANO[k];
    fijo.add(box(o.w * U, 0.26, o.h * U, m, x, 0.06, z, 0.02), box(o.w * U - 0.1, 0.02, o.h * U * 0.32, chip, x, 0.315, z, 0));
  };
  ranura('PCIE', acero2);
  ranura('PCIE1');
  if (h > 250) for (const y of [215, 246, 272]) fijo.add(box(90 * U, 0.26, 9 * U, negro, P(80, y)[0], 0.06, P(80, y)[1], 0.02));
  {
    const [x, , z] = at('M2'),
      o = PLANO.M2,
      e = (o.w * U) / 2;
    fijo.add(
      box(0.16, 0.16, o.h * U, negro, x - e + 0.08, 0.06, z, 0.02),
      cyl(0.07, 0.07, 0.1, oro, x + e - 0.08, 0.06, z, 14),
      box(o.w * U - 0.3, 0.012, 0.02, blanco, x, 0.06, z - (o.h * U) / 2, 0),
      box(o.w * U - 0.3, 0.012, 0.02, blanco, x, 0.06, z + (o.h * U) / 2, 0),
    );
  }
  {
    const [x, , z] = at('SATA');
    for (let i = 0; i < 4; i++) fijo.add(box(0.36, 0.2, 0.13, negro, x, 0.06, z - 0.25 + i * 0.165, 0.02));
  }
  // zócalo: marco, contactos, palanca y tapa
  {
    const [x, , z] = at('CPU'),
      lga = D.zocalo === 'AM5',
      cont = canvasTex(256, 256, c => {
        c.fillStyle = lga ? '#2a2d33' : '#d9d2c0';
        c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 26; i++)
          for (let j = 0; j < 26; j++) {
            c.fillStyle = lga ? '#d9a441' : '#4a443a';
            c.fillRect(i * 9.6 + 5, j * 9.6 + 5, lga ? 4 : 5, lga ? 4 : 5);
          }
      });
    fijo.add(
      box(1.62, 0.08, 1.62, lga ? acero2 : blanco, x, 0.06, z, 0.03),
      ...[
        [0, -0.72, 1.5, 0.1],
        [0, 0.72, 1.5, 0.1],
        [-0.72, 0, 0.1, 1.5],
        [0.72, 0, 0.1, 1.5],
      ].map(([a, b, c, d]) => box(c, 0.12, d, lga ? acero : blanco, x + a, 0.06, z + b, 0.02)),
    );
    const c = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.32),
      new THREE.MeshStandardMaterial({ map: cont, roughness: 0.4, metalness: 0.3 }),
    );
    c.rotation.x = -Math.PI / 2;
    c.position.set(x, 0.146, z);
    g.add(c);
    // triángulo del zócalo: abajo a la izquierda
    const tri = new THREE.Mesh(new THREE.CircleGeometry(0.09, 3), new THREE.MeshBasicMaterial({ color: '#ffc94d' }));
    tri.rotation.set(-Math.PI / 2, 0, -Math.PI * 0.42);
    tri.position.set(x - 0.72, 0.195, z + 0.72);
    g.add(tri);
    const pal = vivo(
      group(cyl(0.028, 0.028, 1.7, acero, 0, 0, 0, 10, 'x'), cyl(0.028, 0.028, 0.22, acero, 0.85, 0, 0.1, 10, 'z')),
    );
    pal.children[0].position.x = 0.85;
    pal.children[1].position.set(1.68, 0, 0.1);
    pal.position.set(x - 0.84, 0.18, z - 0.9);
    pal.zona = box(1.8, 0.3, 0.3, new THREE.MeshBasicMaterial({ visible: false }), 0.85, -0.14, 0, 0);
    pal.add(pal.zona);
    g.add(pal);
    g.partes.palanca = pal;
    const tapa = vivo(group(box(1.36, 0.07, 1.36, negro, 0, 0, 0, 0.05), box(0.34, 0.05, 0.12, negro2, 0, 0.06, 0.55, 0.02)));
    tapa.position.set(x, 0.17, z);
    g.add(tapa);
    g.partes.tapa = tapa;
    g.partes.zocalo = new THREE.Vector3(x, 0.15, z);
  }
  // ranuras de memoria con sus dos pestañas
  for (const k of ['A1', 'A2', 'B1', 'B2']) {
    const [x, , z] = at(k),
      L = PLANO[k].h * U,
      c = k[1] === '2' ? mat('#4a5a70', 0.55) : negro;
    fijo.add(
      box(0.05, 0.24, L, c, x - 0.075, 0.06, z, 0.01),
      box(0.05, 0.24, L, c, x + 0.075, 0.06, z, 0.01),
      box(0.1, 0.1, L, chip, x, 0.06, z, 0),
    );
    const pest = [-1, 1].map(s => {
      const p = vivo(group(box(0.17, 0.34, 0.1, blanco, 0, 0, 0, 0.02), box(0.17, 0.07, 0.16, blanco, 0, 0.3, -s * 0.04, 0.02)));
      p.position.set(x, 0.12, z + s * (L / 2 + 0.03));
      p.lado = s;
      g.add(p);
      return p;
    });
    g.partes.ranuras[k] = { pos: new THREE.Vector3(x, 0.17, z), pest, L };
  }
  for (const [k, [a, b]] of Object.entries(LUCES)) {
    const m = glow(k === 'BOOT' ? '#7dff9a' : k === 'DRAM' ? '#ffb52e' : '#ff5a4a', 0),
      [x, z] = P(a, b),
      o = vivo(box(0.08, 0.05, 0.08, m, x, 0.06, z, 0.01));
    g.add(o);
    g.partes.luces[k] = m;
  }
  if (D.cifras) {
    // visor de siete segmentos: la caja, fija; las cifras, en un lienzo que se repinta
    const [x, z] = P(CIFRAS.x, CIFRAS.y),
      W = CIFRAS.w * U,
      H = CIFRAS.h * U,
      pinta = t => (c, w, h) => {
        c.fillStyle = '#0a0405';
        c.fillRect(0, 0, w, h);
        c.font = '104px DSEG';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#2a0f10';
        c.fillText('88', w / 2, h / 2 + 4);
        if (!t) return;
        c.fillStyle = '#ff4636';
        c.fillText(t, w / 2, h / 2 + 4);
      },
      tex = canvasTex(224, 158, pinta('')),
      o = vivo(
        new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.88), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })),
      );
    fijo.add(box(W, 0.13, H, mat('#0c0d10', 0.4), x, 0.06, z, 0.012));
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, 0.194, z);
    g.add(o);
    let ya = '';
    g.partes.cifras = t => {
      if (t === ya) return;
      ya = t;
      tex.redraw(pinta(t));
      tex.needsUpdate = true;
    };
  }
  bake(fijo);
  g.add(fijo);
  // zonas invisibles para señalar
  for (const [k, o] of Object.entries(PLANO)) {
    const z = new THREE.Mesh(
      new THREE.BoxGeometry(o.w * U + 0.14, 0.5, o.h * U + 0.14),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: '#ffc06a' }),
    );
    z.position.set(...at(k, 0.2));
    z.visible = false;
    z.userData.live = true;
    z.userData.zona = k;
    g.partes.zonas[k] = z;
    g.add(z);
  }
  return g;
}

// ───── memoria, de pie ─────
export function memoria(modelo) {
  const D = CATALOGO[modelo],
    corta = D.encaja.startsWith('SO'),
    L = corta ? 1.8 : 3.49,
    H = 0.8,
    d4 = D.gen === 'DDR4',
    pcb = mat(d4 ? '#1f5a3c' : '#1c2a4a', 0.55),
    muesca = (d4 ? 0.14 : -0.05) * (corta ? 0.6 : 1),
    g = group();
  // la muesca corta la placa por abajo: es lo que distingue una generación de otra
  g.add(box(0.06, H - 0.16, L, pcb, 0, 0.16, 0, 0.01));
  for (const [a, b] of [
    [-L / 2, muesca - 0.05],
    [muesca + 0.05, L / 2],
  ]) {
    g.add(box(0.06, 0.17, b - a, pcb, 0, 0, (a + b) / 2, 0));
    for (const s of [-1, 1]) g.add(box(0.012, 0.12, b - a - 0.05, oro, s * 0.033, 0.02, (a + b) / 2, 0));
  }
  const n = corta ? 4 : 8;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) g.add(box(0.05, 0.36, (L / n) * 0.7, chip, s * 0.05, 0.28, -L / 2 + ((i + 0.5) * L) / n, 0.01));
  const t = label(`${D.gen} ${D.gb} GB`, { size: 0.16, w: 1.4, bg: '#f4ead6', color: '#141c27' });
  t.rotation.set(0, Math.PI / 2, 0);
  t.position.set(0.082, 0.66, 0);
  g.add(t);
  bake(g);
  return g;
}

// ───── procesador ─────
export const LADO_CPU = 1.16;
/** De pie sobre su base, con la tapa metálica arriba. boca: para la lupa, pines de verdad por debajo. */
export function procesador(modelo, torcidos = null) {
  const D = CATALOGO[modelo],
    pga = D.pines === 'cpu',
    g = group(),
    e = LADO_CPU;
  g.add(box(e, 0.06, e, mat(pga ? '#1f5a3c' : '#24513f', 0.5), 0, 0, 0, 0.01));
  g.add(box(e * 0.82, 0.09, e * 0.82, acero, 0, 0.06, 0, 0.05));
  if (!pga)
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ])
      g.add(box(0.16, 0.05, 0.16, acero, a * 0.46, 0.06, b * 0.46, 0.02));
  const t = label(D.impreso, { size: 0.2, w: 0.95, color: '#39414d' });
  t.position.set(0, 0.156, -0.12);
  const t2 = label(D.encaja, { size: 0.13, w: 0.6, color: '#5a6472' });
  t2.position.set(0, 0.156, 0.14);
  const tri = new THREE.Mesh(new THREE.CircleGeometry(0.075, 3), new THREE.MeshBasicMaterial({ color: '#ffc94d' }));
  tri.rotation.set(-Math.PI / 2, 0, -Math.PI * 0.42);
  tri.position.set(-e / 2 + 0.07, 0.063, e / 2 - 0.07);
  g.add(t, t2, tri);
  if (pga) {
    const N = 20,
      paso = (e * 0.9) / N,
      im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 6), oro, N * N),
      m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      s1 = new THREE.Vector3(1, 1, 1);
    g.pin = i => new THREE.Vector3((-(N - 1) / 2 + (i % N)) * paso, -0.055, (-(N - 1) / 2 + Math.floor(i / N)) * paso);
    g.N = N;
    g.pinta = tor => {
      for (let i = 0; i < N * N; i++) {
        const p = g.pin(i),
          mal = tor?.has(i);
        q.setFromEuler(new THREE.Euler(mal ? 0.75 : 0, 0, mal ? -0.6 : 0));
        if (mal) p.x += 0.02;
        im.setMatrixAt(i, m4.compose(p, q, s1));
        im.setColorAt(i, new THREE.Color(mal ? '#fff0c0' : '#ffffff'));
      }
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
    };
    g.pinta(torcidos);
    g.pines = im;
    im.userData.live = true;
    g.add(im);
  }
  return g;
}

// ───── disipadores ───── base en y = 0
export function disipador(modelo) {
  const D = CATALOGO[modelo],
    g = group(),
    x = group(),
    H = D.alto * U;
  g.cuerpo = x;
  const aspa = (r, eje) => {
    const f = vivo(group(cyl(r * 0.32, r * 0.32, 0.16, negro2, 0, 0, 0, 20, eje)));
    for (let i = 0; i < 7; i++) {
      const b = box(r * 0.62, 0.03, r * 0.42, mat('#4a5362', 0.5), r * 0.62, -0.015, 0, 0.01);
      b.rotation.x = 0.5;
      const q = group(b);
      if (eje === 'x') {
        q.rotation.set((i / 7) * Math.PI * 2, 0, 0);
        b.position.set(0, -0.015, 0);
        b.rotation.set(0, 0.5, Math.PI / 2);
        const c = group(b);
        c.position.y = r * 0.62;
        q.add(c);
      } else q.rotation.y = (i / 7) * Math.PI * 2;
      f.add(q);
    }
    return f;
  };
  if (D.alto < 80) {
    // de serie: aletas redondas y ventilador encima
    x.add(cyl(0.42, 0.42, 0.12, cobre, 0, 0, 0, 28));
    for (let i = 0; i < 26; i++) {
      const b = box(0.62, H * 0.52, 0.035, acero, 0.62, 0.12, 0, 0),
        q = group(b);
      q.rotation.y = (i / 26) * Math.PI * 2;
      x.add(q);
    }
    x.add(torus(1.05, 0.07, negro, 0, H * 0.8, 0), cyl(0.36, 0.36, H * 0.55, acero2, 0, 0.12, 0, 24));
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      x.add(box(0.5, 0.05, 0.14, negro, a * 0.86, 0.1, b * 0.86, 0.02));
    bake(x);
    g.aspas = aspa(0.95, 'y');
    g.aspas.position.y = H * 0.8;
  } else {
    x.add(box(1.1, 0.22, 1.1, cobre, 0, 0, 0, 0.03), box(1.2, 0.12, 1.2, acero2, 0, 0.22, 0, 0.03));
    for (const z of [-0.42, -0.14, 0.14, 0.42])
      x.add(
        tube(
          [
            [-0.3, 0.2, z],
            [-0.34, 0.9, z * 1.5],
            [-0.34, H - 0.1, z * 1.9],
          ],
          0.055,
          cobre,
          14,
        ),
        tube(
          [
            [0.3, 0.2, z],
            [0.34, 0.9, z * 1.5],
            [0.34, H - 0.1, z * 1.9],
          ],
          0.055,
          cobre,
          14,
        ),
      );
    for (let i = 0; i < 20; i++) x.add(box(1.24, 0.028, 3.1, acero, 0, 1 + (i * (H - 1.2)) / 19, 0, 0));
    x.add(box(1.28, 0.06, 3.14, negro, 0, H - 0.1, 0, 0.02));
    const fx = 0.98,
      fy = 1 + (H - 1.2) / 2;
    for (const s of [-1, 1])
      x.add(
        box(0.6, 3.1, 0.12, negro, fx, fy - 1.55, s * 1.5, 0.02),
        box(0.6, 0.12, 3.1, negro, fx, fy + s * 1.5 - 0.06, 0, 0.02),
      );
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      x.add(box(0.6, 0.06, 0.16, acero, a * 0.72, 0.24, b * 0.72, 0.02));
    bake(x);
    const n = label(D.impreso, { size: 0.3, w: 2.2, color: '#ffc06a' });
    n.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    n.position.set(0, H - 0.02, 0);
    x.add(n);
    g.aspas = aspa(1.36, 'x');
    g.aspas.position.set(fx, fy, 0);
    g.ejeX = true;
  }
  g.add(x, g.aspas);
  // plástico de la base: se ve desde abajo, con su lengüeta
  const lam = tocable(
    group(
      new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.012, 1.16),
        new THREE.MeshPhysicalMaterial({ color: '#8fd0ff', transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1 }),
      ),
      box(0.4, 0.014, 0.44, mat('#e2362c', 0.6), 0.36, -0.007, 0.74, 0),
    ),
    () => ['plastico'],
    () => 'Lámina de plástico',
  );
  lam.position.y = -0.012;
  const pe = label('PEEL OFF', { size: 0.15, w: 0.5, color: '#fff' });
  pe.rotation.set(Math.PI / 2, 0, 0);
  pe.position.set(0.36, -0.012, 0.74);
  lam.add(pe);
  g.add(lam);
  g.lamina = lam;
  // tornillos, como las agujas del reloj desde arriba a la izquierda
  g.tornillos = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b], i) => {
    const t = tocable(
      group(
        cyl(0.13, 0.13, 0.12, acero, 0, 0, 0, 20),
        box(0.17, 0.02, 0.035, negro, 0, 0.115, 0, 0),
        box(0.035, 0.02, 0.17, negro, 0, 0.115, 0, 0),
        cyl(0.06, 0.06, 0.3, acero2, 0, -0.28, 0, 10),
      ),
      () => ['aprieta', i],
      () => 'Tornillo del disipador',
    );
    t.position.set(a * 0.95, 0.34, b * 0.95);
    t.zona = box(0.55, 0.5, 0.55, new THREE.MeshBasicMaterial({ visible: false }), 0, -0.1, 0, 0);
    t.add(t.zona);
    g.add(t);
    return t;
  });
  return g;
}
/** Vuelve translúcido el cuerpo del disipador para llegar a los tornillos. */
export function rayosX(d, k) {
  d.cuerpo.traverse(o => {
    if (!o.isMesh || o.material.map) return;
    o.material0 ||= o.material;
    if (k > 0.98) {
      o.material = o.material0;
      return;
    }
    o.material1 ||= Object.assign(o.material0.clone(), { transparent: true, depthWrite: false });
    o.material1.opacity = k;
    o.material = o.material1;
  });
  d.aspas.visible = k > 0.6;
}

// ───── caja ─────
/** Bandeja de una caja tumbada. Origen: donde va el centro de la placa. */
export function bandeja(formato, modeloCaja) {
  const [w, h] = FORMATO[formato],
    chapa = mat('#525b68', 0.55, 0.45),
    canto = mat('#39414d', 0.5, 0.4),
    x0 = (-w / 2) * U - 0.42,
    x1 = (w / 2) * U + 3.5,
    z0 = (-h / 2) * U - 0.45,
    z1 = (h / 2) * U + 0.45,
    g = group(),
    f = group();
  f.add(box(x1 - x0, 0.08, z1 - z0, chapa, (x0 + x1) / 2, -0.08, (z0 + z1) / 2, 0.02));
  for (const [a, b, c, d] of [
    [(x0 + x1) / 2, z0, x1 - x0 + 0.16, 0.14],
    [(x0 + x1) / 2, z1, x1 - x0 + 0.16, 0.14],
    [x0, (z0 + z1) / 2, 0.14, z1 - z0],
    [x1, (z0 + z1) / 2, 0.14, z1 - z0],
  ])
    f.add(box(c, 0.85, d, canto, a, -0.08, b, 0.03));
  bake(f);
  g.add(f);
  const t = label(CATALOGO[modeloCaja]?.impreso || '', { size: 0.26, w: 2, color: '#c9d2dd' });
  t.position.set(x1 - 1.6, 0.01, z0 + 0.4);
  g.add(t);
  g.lim = { x0, x1, z0, z1 };
  return g;
}
export function separador() {
  return group(cyl(0.12, 0.12, 0.28, oro, 0, 0, 0, 6), cyl(0.05, 0.05, 0.012, negro, 0, 0.275, 0, 12));
}
export function tornillo(tipo) {
  const g = group(
    cyl(0.15, 0.13, 0.08, acero, 0, 0, 0, 20),
    box(0.18, 0.02, 0.035, negro, 0, 0.07, 0, 0),
    box(0.035, 0.02, 0.18, negro, 0, 0.07, 0, 0),
    cyl(tipo === 'M3' ? 0.045 : 0.065, tipo === 'M3' ? 0.045 : 0.065, 0.26, acero2, 0, -0.26, 0, 10),
  );
  return g;
}

// ───── corriente ─────
export function fuente() {
  const g = group(),
    f = group(box(2.7, 1.5, 2.3, mat('#2a2f38', 0.6, 0.3), 0, 0, 0, 0.05), box(2.1, 0.03, 1.7, negro, 0, 1.49, 0, 0.02));
  for (let i = 0; i < 6; i++) f.add(torus(0.16 + i * 0.12, 0.016, acero2, 0, 1.53, 0));
  f.add(box(1.9, 0.02, 0.03, acero2, 0, 1.52, 0, 0), box(0.03, 0.02, 1.6, acero2, 0, 1.52, 0, 0));
  bake(f);
  g.add(f);
  const t = label('550 W', { size: 0.3, w: 1.2, color: '#ffc06a' });
  t.position.set(-0.7, 1.55, 0.92);
  g.add(t);
  return g;
}
/** Base de enchufe y su clavija, de las de casa: redonda, con dos patillas y el cable saliendo por un lado.
 *  cl gira hacia el cable; cl.cuerpo se tumba al desenchufar; cl.salida es donde empieza el cable. */
export function toma() {
  const gris = mat('#d9d3c6', 0.6),
    goma = mat('#2a2f38', 0.55),
    goma2 = mat('#3c434f', 0.6),
    torno = (P, m) => {
      const o = new THREE.Mesh(
        new THREE.LatheGeometry(
          P.map(p => new THREE.Vector2(...p)),
          36,
        ),
        m,
      );
      o.castShadow = o.receiveShadow = true;
      return o;
    },
    base = group(
      box(1.26, 0.3, 1.26, blanco, 0, 0, 0, 0.1),
      // el hueco redondo donde entra la clavija
      torno(
        [
          [0.5, 0.29],
          [0.5, 0.36],
          [0.47, 0.385],
          [0.43, 0.36],
          [0.41, 0.31],
          [0, 0.31],
        ],
        gris,
      ),
      [-1, 1].map(s => cyl(0.055, 0.055, 0.02, negro, s * 0.15, 0.305, 0, 14)),
      [-1, 1].map(s => box(0.12, 0.06, 0.05, acero, 0, 0.31, s * 0.37, 0.01)),
    ),
    salida = new THREE.Object3D(),
    cuerpo = group(
      torno(
        [
          [0, 0],
          [0.37, 0],
          [0.385, 0.03],
          [0.385, 0.13],
          [0.36, 0.17],
          [0.36, 0.23],
          [0.3, 0.32],
          [0.16, 0.36],
          [0, 0.365],
        ],
        goma,
      ),
      torus(0.372, 0.018, goma2, 0, 0.15, 0),
      // refuerzo del cable, en anillos cada vez más finos
      [0, 1, 2, 3].map(i =>
        cyl(0.125 - i * 0.012, 0.13 - i * 0.012, 0.075, i % 2 ? goma2 : goma, -0.38 - i * 0.075, 0.16, 0, 18, 'x'),
      ),
      [-1, 1].map(s => cyl(0.048, 0.048, 0.34, acero, s * 0.15, -0.34, 0, 14)),
      [-1, 1].map(s => sphere(0.048, acero, s * 0.15, -0.34, 0, 12)),
    ),
    cl = group(cuerpo);
  salida.position.set(-0.68, 0.16, 0);
  cuerpo.add(salida);
  cl.cuerpo = cuerpo;
  cl.salida = salida;
  return { base, cl };
}
export function boton() {
  const luz = glow('#6fdcff', 0),
    g = group(cyl(0.42, 0.46, 0.16, mat('#39414d', 0.5, 0.4), 0, 0, 0, 30), torus(0.3, 0.035, luz, 0, 0.17, 0)),
    b = vivo(cyl(0.25, 0.25, 0.14, acero, 0, 0.1, 0, 26));
  g.add(b);
  g.luz = luz;
  g.boton = b;
  return g;
}
/** Mazo de cables de un punto a otro, con clavija en la punta. */
export function mazo(pts, n = 5, r = 0.035, colores = ['#1b1f27', '#e0a52c', '#c7362c', '#1b1f27', '#e2712a']) {
  const g = group();
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * r * 2.1;
    g.add(
      tube(
        pts.map(([x, y, z], j) => {
          const a = pts[Math.max(0, j - 1)],
            b = pts[Math.min(pts.length - 1, j + 1)],
            dx = b[0] - a[0],
            dz = b[2] - a[2],
            l = Math.hypot(dx, dz) || 1;
          return [x + (-dz / l) * d, y, z + (dx / l) * d];
        }),
        r,
        mat(colores[i % colores.length], 0.6),
        40,
      ),
    );
  }
  return g;
}
export { oro, acero, acero2, negro, negro2, blanco, cobre, chip };
