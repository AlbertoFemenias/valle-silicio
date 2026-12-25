// Dibujo de la red de calles (red.js): calzada, bordillo y acera en una sola pieza, sin empalmes.
// Los caminos de tierra no llevan malla: son el propio terreno, pintado en su material (mascara y suelo).
import * as THREE from 'three';
import { C, col } from './build3d.js';
import { clamp, lerp } from './util.js';
import { ROADS, FONDO, X0, X1, Z0, Z1 } from './terrain.js';
import { calle, cerca, sm, smin, PARQUE, PASO, nudo, EXPLANADAS } from './red.js';

// ───── malla de calzada, bordillo y acera ─────
export function mallaCalles(W, strip) {
  const celdas = new Set(),
    marca = (x, z, R) => {
      for (let i = Math.floor((x - R) / PASO); i <= (x + R) / PASO; i++)
        for (let j = Math.floor((z - R) / PASO); j <= (z + R) / PASO; j++) celdas.add((i + 2000) * 10000 + j + 2000);
    };
  for (const r of ROADS)
    if (r.kind !== 'dirt') {
      for (const p of r.S) marca(p.x, p.z, r.id === 'estacion' ? 5.5 : r.w + r.side + 2);
      if (r.id === 'estacion')
        for (let t = 0; t < 7; t++) marca(r.S.at(-1).x + r.S.at(-1).tx * t, r.S.at(-1).z + r.S.at(-1).tz * t, 5.5);
    }
  marca(FONDO.x, FONDO.z, FONDO.r + 3);
  marca(PARQUE.x, PARQUE.z, PARQUE.r + 1.5);
  for (const [a, b, c, d, w] of PARQUE.P) for (let t = 0; t <= 1; t += 0.05) marca(lerp(a, c, t), lerp(b, d, t), w + 2);
  for (const q of EXPLANADAS) marca(q.x, q.z, (q.r || Math.hypot(q.hw, q.hl)) + 2.5);
  // en el Puente Viejo no hay asfalto: se rueda sobre los tablones. PV: extremos del puente
  const PV = W.puente,
    N = new Map(),
    ver = (i, j) => {
      const k = i * 10000 + j;
      let v = N.get(k);
      if (!v) {
        const q = nudo(i, j),
          t = (q[0] - PV.x) * PV.tx + (q[1] - PV.z) * PV.tz,
          lat = Math.abs((q[0] - PV.x) * PV.tz - (q[1] - PV.z) * PV.tx);
        N.set(k, (v = [q[0], q[1], q[2], q[3], q[4], 0, Math.min(Math.max(-t, t - PV.len, lat - 4), 5)]));
      }
      return v;
    },
    // recorta un polígono por donde el campo c cruza iso; s = 1 se queda con lo menor
    corta = (P, c, iso, s) => {
      const o = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          da = (a[c] - iso) * s,
          db = (b[c] - iso) * s;
        if (da <= 0) o.push(a);
        if (da * db < 0) {
          const t = da / (da - db),
            q = a.map((v, k) => v + (b[k] - v) * t);
          q[c] = iso;
          o.push(q);
        }
      }
      return o;
    },
    trozos = new Map(),
    saca = (m, x, z) => {
      const k = m + '|' + Math.floor(x / 40) + '|' + Math.floor(z / 40);
      let t = trozos.get(k);
      if (!t) trozos.set(k, (t = { m, x, z, P: [], U: [] }));
      return t;
    },
    plano = (m, P, dy) => {
      if (P.length < 3) return;
      const t = saca(m, P[0][0], P[0][1]);
      for (let i = 1; i < P.length - 1; i++)
        for (const v of [P[0], P[i + 1], P[i]]) {
          t.P.push(v[0], v[4] + dy, v[1]);
          t.U.push(v[0] / 4, v[1] / 4);
        }
    },
    canto = (m, P, c, iso, alto, bajo, si) => {
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length];
        if (a[c] !== iso || b[c] !== iso || (si && !si((a[3] + b[3]) / 2))) continue;
        const t = saca(m, a[0], a[1]);
        for (const [v, h] of [
          [a, alto],
          [b, alto],
          [b, bajo],
          [a, alto],
          [b, bajo],
          [a, bajo],
        ]) {
          t.P.push(v[0], v[4] + h, v[1]);
          t.U.push(v[0] / 4, h);
        }
      }
    };
  for (const k of celdas) {
    const i = Math.floor(k / 10000),
      j = k % 10000,
      Q = [ver(i, j), ver(i + 1, j), ver(i + 1, j + 1), ver(i, j + 1)];
    const as = corta(corta(Q, 6, 0, -1), 2, 0, 1);
    if (as.length > 2) {
      plano('road', as, 0.05);
      canto('grav', as, 2, 0, 0.05, -1, e => e > 0);
    }
    const ac = corta(corta(Q, 3, 0, 1), 2, 0, -1);
    if (ac.length > 2) {
      const bo = corta(ac, 2, 0.18, 1);
      plano('curb', bo, 0.13);
      canto('curb', bo, 2, 0, 0.13, 0.02);
      canto('side', bo, 3, 0, 0.13, -0.7);
      const li = corta(ac, 2, 0.18, -1);
      plano('side', li, 0.13);
      canto('side', li, 3, 0, 0.13, -0.7);
    }
  }
  const doble = (W.calleM ||= Object.fromEntries(
    ['curb', 'side', 'grav'].map(k => {
      const m = (C[k] || col('#8d857a', 1)).clone();
      m.side = THREE.DoubleSide;
      return [k, m];
    }),
  ));
  for (const t of trozos.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(t.U, 2));
    g.computeVertexNormals();
    // la calzada, sin facetas: casi plana, con la normal hacia arriba
    if (t.m === 'road') {
      const N = g.attributes.normal;
      for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0);
    }
    const o = new THREE.Mesh(g, t.m === 'road' ? C.road : doble[t.m]);
    o.receiveShadow = true;
    o.userData.apoyado = true;
    W.put(o, t.x, t.z);
  }
  // línea del medio, cortada en los cruces
  for (const r of ROADS) {
    if (r.kind === 'dirt' || r.id === 'estacion' || r.w <= 2.4) continue;
    strip(W, r.S, -0.07, 0.07, 0.068, C.line, {
      skip: (i, p) =>
        i % 5 > 1 ||
        (p.br && r.id === 'mayor') ||
        cerca(p.x, p.z).some(h => h.r !== r && h.r.kind !== 'dirt' && Math.max(Math.abs(h.u) - h.r.w, h.fuera) < 1.2) ||
        Math.hypot(p.x - FONDO.x, p.z - FONDO.z) < FONDO.r + 1,
    });
  }
}

// ───── tierra pintada en el terreno ─────
const PX = 4; // puntos por metro
/** r: tierra (0,5 en el borde; 4 m de lado a lado) · g: rodadas · b: grava del arcén · a: qué camino es (1, sendero; 0,5, circuito). */
export function mascara() {
  const w = (X1 - X0) * PX,
    h = (Z1 - Z0) * PX,
    D = new Uint8Array(w * h * 4),
    ya = new Set(),
    toca = (x, z, R) => {
      for (let i = Math.max(0, Math.floor((x - R - X0) * PX)); i <= Math.min(w - 1, (x + R - X0) * PX); i++)
        for (let j = Math.max(0, Math.floor((z - R - Z0) * PX)); j <= Math.min(h - 1, (z + R - Z0) * PX); j++) ya.add(j * w + i);
    };
  for (const r of ROADS)
    r.S.forEach((p, i) => i % 2 || toca(p.x, p.z, r.kind === 'dirt' ? r.w + (r.id === 'barrizal' ? 5 : 2.6) : r.w + 2.6));
  for (const k of ya) {
    const x = X0 + ((k % w) + 0.5) / PX,
      z = Z0 + (Math.floor(k / w) + 0.5) / PX,
      cer = cerca(x, z),
      H = cer.filter(q => q.r.kind === 'dirt');
    let t = 9,
      g = 0,
      cual = 0,
      b = 9;
    for (const q of H) {
      const { r, u, p, fuera, d } = q;
      let an = r.w,
        U = fuera > 0 ? d : Math.abs(u);
      if (r.id === 'refugio') an = 0.72 + 0.22 * Math.sin(q.i * 0.33) * Math.sin(q.i * 0.13 + 1);
      if (r.id === 'barrizal' && p.cu && u * p.cu < 0) an += 2.3 * Math.abs(p.cu);
      q.v = U - an;
      if (q.v < b) {
        b = q.v;
        cual = r.id === 'refugio' ? 255 : r.id === 'barrizal' ? 128 : 0;
      }
      t = smin(t, q.v, r.id === 'refugio' ? 0.8 : 2.2);
    }
    for (const q of H) {
      if (q.r.id === 'refugio') continue;
      const otro = Math.min(9, ...H.filter(o => o !== q).map(o => o.v)),
        a = q.r.w * 0.46,
        ro = Math.exp(-(((Math.abs(q.u) - a) / 0.24) ** 2)),
        fin = q.r.closed ? 1 : sm(0, 5, Math.min(q.i, q.r.S.length - 1 - q.i));
      g = Math.max(g, ro * sm(0, 1.4, otro) * (otro < 8 ? 1 : fin));
    }
    const c = calle(x, z, cer);
    D[k * 4] = clamp(0.5 - t / 4) * 255;
    D[k * 4 + 1] = g * 255;
    D[k * 4 + 2] = c.hay && c.e > 0.15 ? clamp(0.5 + (0.7 - c.a) / 4) * 255 : 0;
    D[k * 4 + 3] = cual;
  }
  const tx = new THREE.DataTexture(D, w, h, THREE.RGBAFormat);
  tx.magFilter = THREE.LinearFilter;
  tx.minFilter = THREE.LinearMipmapLinearFilter;
  tx.generateMipmaps = true;
  tx.anisotropy = 4;
  tx.needsUpdate = true;
  return tx;
}
/** Ruido que casa por los cuatro lados. */
function grano() {
  const n = 256,
    D = new Uint8Array(n * n * 4),
    az = (i, j, q, s) => {
      const v = Math.sin(((i + q) % q) * 127.1 + ((j + q) % q) * 311.7 + s * 74.7) * 43758.5453;
      return v - Math.floor(v);
    };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let v = 0,
        a = 0.5;
      for (const q of [8, 16, 32, 64]) {
        const x = (i / n) * q,
          y = (j / n) * q,
          I = Math.floor(x),
          J = Math.floor(y),
          f = sm(0, 1, x - I),
          e = sm(0, 1, y - J);
        v += a * lerp(lerp(az(I, J, q, q), az(I + 1, J, q, q), f), lerp(az(I, J + 1, q, q), az(I + 1, J + 1, q, q), f), e);
        a /= 2;
      }
      D.fill(clamp((v / 0.9375 - 0.5) * 1.5 + 0.5) * 255, (j * n + i) * 4, (j * n + i) * 4 + 4);
    }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
/** Le da al material del suelo su textura: matas y vetas de roca, y la tierra de los caminos. */
export function suelo(mt) {
  const c = h => ({ value: new THREE.Color(h) }),
    U = {
      ms: { value: mascara() },
      ru: { value: grano() },
      t1: c('#a68a66'),
      t2: c('#8a6c49'),
      t3: c('#664d35'),
      gv: c('#a0968a'),
    };
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSu;varying float vNu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSu=position;vNu=normal.y;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vSu;varying float vNu;uniform sampler2D ms,ru;uniform vec3 t1,t2,t3,gv;',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `{
          vec2 w=vSu.xz;
          float n1=texture2D(ru,w/31.).r,n2=texture2D(ru,w/9.+.37).r,n3=texture2D(ru,w/2.6).r;
          float em=1.-smoothstep(.6,.86,vNu);
          float ve=texture2D(ru,vec2((w.x+w.y)/70.,vSu.y/13.+n1*.25)).r;
          vec3 base=diffuseColor.rgb;
          float nieve=smoothstep(.55,.75,min(base.r,min(base.g,base.b)));
          base*=mix(.84+.2*n2+.12*n3,.74+.36*ve+.16*n3,em)*(1.-nieve)+nieve*(.95+.06*n2);
          vec4 k=texture2D(ms,(w-vec2(${X0}.,${Z0}.))/vec2(${X1 - X0}.,${Z1 - Z0}.));
          float sen=step(.75,k.a),cir=step(.3,k.a)*(1.-sen);
          float b=((n2-.5)*.16+(n3-.5)*.12)*(1.+sen*.35);
          float gr=smoothstep(.46,.54,k.b+b*.7);
          base=mix(base,gv*(.7+.5*n3),gr*.85);
          float d=smoothstep(.45,.55,k.r+b);
          vec3 ti=mix(t1,t2,clamp(n1*.5+n3*.7-.1,0.,1.));
          ti*=.86+.28*n3;
          ti=mix(ti,t3,clamp(k.g*(.45+.5*n2),0.,1.)*.75);
          ti=mix(ti,ti*1.28,smoothstep(.7,.8,n3)*.6);
          // el lomo del medio, con algo de hierba
          float lomo=smoothstep(.84,.95,k.r)*(1.-k.g)*(1.-sen)*(1.-cir)*smoothstep(.42,.62,n2*.6+n3*.4);
          ti=mix(ti,base,lomo*.7);
          ti=mix(ti,mix(base,ti,.35)*.86,nieve);
          // el canto, un poco más oscuro: tierra pisada, no pintada
          ti*=.82+.18*smoothstep(.5,.66,k.r+b);
          diffuseColor.rgb=mix(base,ti,d*(1.-sen*.12));
        }
        #include <roughnessmap_fragment>`,
      );
  };
}
