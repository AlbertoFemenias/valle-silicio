// La mesa: dibuja el equipo de lab.eq y convierte los gestos en acciones. Aquí no se decide nada: las normas están en equipo.js.
import * as THREE from 'three';
import { M, free, mat, box, cyl, torus, group, label, canvasTex, sphere } from './kit3d.js';
import { AGUJEROS, CATALOGO } from './catalogo.js';
import { AGUJERO, PLANO } from './planos.js';
import { FONDO, MEDIAS } from './equipo.js';
import * as P3 from './piezas3d.js';
import { clamp, lerp } from './util.js';

const V3 = THREE.Vector3,
  { tocable, enPlaca, U } = P3;
/** Cómo se reparte la mesa en cada tipo de misión. placa: dónde va su centro · lim: lo que tiene que verse [x0, x1, z0, z1]. */
const VISTAS = {
  mostrador: {
    placa: [-1.4, 0],
    caja: true,
    banco: [3.7, 2],
    boton: [3.7, -1.7],
    toma: [6.6, 2.2],
    piezas: [-6, 0],
    lim: [-6.4, 7.2, -4, 4],
  },
  placa: { placa: [0, 0], lim: [-4, 4, -3.6, 3.6] },
  pedido: { lim: [-5, 5, -3.6, 3.2] },
  caja: {
    placa: [-1.4, 0],
    caja: true,
    banco: [3.7, 2.5],
    boton: [3.7, -1.7],
    toma: [6.6, 2.7],
    fuera: [-9.2, 0],
    piezas: [-6, 0],
    lim: [-5.2, 7.2, -4.8, 4.8],
  },
  cpu: { placa: [1.6, 0], piezas: [-3.6, 0], lim: [-5.6, 5.2, -3.6, 3.8] },
  disipador: {
    placa: [-0.2, 0],
    banco: [5.4, 2.25],
    boton: [4.75, -1.75],
    toma: [6.25, -2.6],
    piezas: [-5.4, 0],
    lim: [-7, 7, -3.8, 3.8],
  },
  pines: {
    placa: [-0.2, 0],
    banco: [5.4, 2.25],
    boton: [4.75, -1.75],
    toma: [6.25, -2.6],
    piezas: [-5.4, 0],
    lim: [-7, 7, -3.8, 3.8],
  },
  gemelo: {
    placa: [-0.6, 0],
    banco: [5, 2.25],
    boton: [4.35, -1.75],
    toma: [5.85, -2.6],
    piezas: [-5, 0],
    lim: [-4.6, 6.6, -3.8, 3.8],
  },
};
const DIR = [0, 0.9]; // giro e inclinación de partida (radianes)

export class Mesa {
  constructor(env, dom, cb) {
    this.dom = dom;
    this.cb = cb;
    this.time = 0;
    this.shake = 0;
    this.zoom = 1;
    this.pan = new V3();
    this.giro = DIR[0];
    this.alza = DIR[1];
    this.scene = new THREE.Scene();
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.42;
    this.scene.background = new THREE.Color('#0b0f18');
    this.scene.fog = new THREE.Fog('#0b0f18', 24, 46);
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    const key = new THREE.SpotLight('#ffe9cf', 1050, 60, 0.62, 0.8, 2);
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
    this.scene.add(new THREE.HemisphereLight('#c3d3f5', '#2a1c12', 0.75), key, key.target, rim);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    // aro que señala: siempre por encima de todo
    this.aro = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 10, 40),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(2.4, 1.6, 0.4),
        transparent: true,
        depthTest: false,
        toneMapped: false,
      }),
    );
    this.aro.rotation.x = Math.PI / 2;
    this.aro.renderOrder = 20;
    this.aro.visible = false;
    this.scene.add(this.aro);
    this.madera();
    this.gestos();
  }
  madera() {
    const w = canvasTex(
      1024,
      1024,
      (x, W, H) => {
        let s = 11;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 6; i++) {
          const y = (i * H) / 6;
          x.fillStyle = `hsl(24,${32 + (i % 3) * 4}%,${14 + ((i * 7) % 5)}%)`;
          x.fillRect(0, y, W, H / 6);
          for (let k = 0; k < 70; k++) {
            x.strokeStyle = `rgba(${k % 2 ? '10,5,2' : '150,100,60'},.09)`;
            x.lineWidth = 1 + r() * 2;
            const q = y + (r() * H) / 6;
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
    w.repeat.set(7.5, 7.5);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), new THREE.MeshStandardMaterial({ map: w, roughness: 0.62 }));
    t.rotation.x = -Math.PI / 2;
    t.position.y = -0.26;
    t.receiveShadow = true;
    this.scene.add(t);
  }

  // ───── preparar una misión ─────
  load(lab) {
    this.busca = null;
    free(this.root);
    this.root.clear();
    this.B = lab;
    this.drag = null;
    this.sobre = null;
    this.senal = null;
    this.O = {}; // objetos por nombre
    this.mem = {};
    this.meta = null;
    this.pan.set(0, 0, 0);
    this.zoom = 1;
    this.giro = DIR[0];
    this.alza = DIR[1];
    const V = (this.V = VISTAS[lab.level.vista.tipo]),
      e = lab.eq;
    this.tapete(V);
    this.adorno(lab.level.vista.sitio || lab.level.at, V);
    if (V.placa && e) this.equipo(e, V);
    if (lab.level.vista.tipo === 'pedido') this.pedido(lab);
    this.root.traverse(o => {
      if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true;
    });
    this.ya = true;
    this.lim = [...V.lim];
    this.fit(true);
    this.pinta(1);
  }
  tapete({ lim: [a, b, c, d] }) {
    const W = b - a + 1.2,
      H = d - c + 1.2,
      tex = canvasTex(Math.round(W * 100), Math.round(H * 100), (x, w, h) => {
        x.fillStyle = '#1f3f5c';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i * 25 < Math.max(w, h); i++) {
          x.strokeStyle = i % 5 ? 'rgba(210,225,240,.08)' : 'rgba(210,225,240,.2)';
          x.beginPath();
          x.moveTo(i * 25, 0);
          x.lineTo(i * 25, h);
          x.moveTo(0, i * 25);
          x.lineTo(w, i * 25);
          x.stroke();
        }
        x.strokeStyle = 'rgba(230,240,245,.45)';
        x.lineWidth = 4;
        x.strokeRect(20, 20, w - 40, h - 40);
        x.fillStyle = 'rgba(230,240,245,.45)';
        x.font = '600 26px "Barlow Condensed"';
        x.fillText('ALFOMBRILLA ANTIESTÁTICA', 40, h - 36);
      }),
      top = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    top.rotation.x = -Math.PI / 2;
    top.position.set((a + b) / 2, -0.09, (c + d) / 2);
    this.root.add(box(W + 0.12, 0.14, H + 0.12, M.dark, (a + b) / 2, -0.24, (c + d) / 2, 0.06), top);
  }
  /** Un par de cosas del sitio donde está el equipo, fuera de la zona de juego. */
  adorno(sitio, { lim: [a, b, c] }) {
    const y = -0.25,
      g = group(),
      taza = (col, x, z) => {
        const t = group(
          cyl(0.5, 0.42, 0.95, col),
          cyl(0.43, 0.43, 0.02, mat('#2a1509', 0.2), 0, 0.88),
          torus(0.27, 0.07, col, 0.54, 0.48, 0, false),
        );
        t.position.set(x, y, z);
        return t;
      },
      iz = a - 1.7,
      de = b + 1.6;
    if (sitio === 'taller') {
      // una gallina que se asoma
      const p = mat('#e9e2d2', 0.8),
        q = group(
          sphere(0.75, p, 0, 0.62, 0),
          sphere(0.42, p, 0.62, 1.42, 0),
          cyl(0, 0.12, 0.3, M.yellow, 1.1, 1.38, 0, 8, 'x'),
          sphere(0.05, M.black, 0.92, 1.52, 0.22),
          sphere(0.05, M.black, 0.92, 1.52, -0.22),
        );
      for (const i of [0, 1, 2]) q.add(sphere(0.13, M.red, 0.5 + i * 0.14, 1.86 - i * 0.06, 0));
      q.position.set(de + 0.6, y, c + 0.8);
      q.rotation.y = Math.PI + 0.5;
      this.gallina = q;
      g.add(q);
    } else if (sitio === 'hertha') {
      const mic = group(
        cyl(0.7, 0.8, 0.14, M.dark),
        cyl(0.05, 0.05, 1.6, M.steel, 0, 0.1),
        sphere(0.42, mat('#3b3f47', 0.9), 0, 1.95, 0),
        torus(0.43, 0.04, M.brass, 0, 1.95, 0),
      );
      mic.position.set(iz, y, c + 1);
      g.add(mic, taza(M.purple, de, c + 1.2));
    } else if (sitio === 'omar') {
      // el mando de Lino y la cámara que no graba nada
      const ng = mat('#2a2f3a', 0.6),
        m = group(
          box(1.5, 0.3, 0.8, ng, 0, 0.12, 0, 0.14),
          [-1, 1].map(k => {
            const o = cyl(0.3, 0.2, 0.9, ng, 0, 0, 0, 16);
            o.rotation.x = Math.PI / 2;
            o.position.set(k * 0.62, 0.24, 0.12);
            return group(o);
          }),
          [
            [-0.3, 0.22],
            [0.3, 0.22],
          ].map(([x, z]) => [cyl(0.09, 0.11, 0.12, M.dark, x, 0.42, z), cyl(0.15, 0.15, 0.05, M.black, x, 0.53, z)]),
          box(0.32, 0.05, 0.1, M.steel, -0.55, 0.41, -0.12, 0.02),
          box(0.1, 0.05, 0.32, M.steel, -0.55, 0.41, -0.12, 0.02),
          [
            [0.55, -0.27, M.yellow],
            [0.55, 0.03, M.green],
            [0.4, -0.12, M.purple],
            [0.7, -0.12, M.red],
          ].map(([x, z, c]) => cyl(0.065, 0.065, 0.06, c, x, 0.41, z)),
        );
      m.position.set(iz + 0.1, y, c + 1.9);
      m.rotation.y = 0.35;
      const w = group(
        cyl(0.42, 0.5, 0.1, ng),
        cyl(0.05, 0.05, 0.6, M.steel, 0, 0.1),
        sphere(0.42, ng, 0, 1.0, 0),
        cyl(0.22, 0.22, 0.12, M.black, 0, 1.0, 0.4, 20, 'z'),
        cyl(0.13, 0.13, 0.14, mat('#31465a', 0.1), 0, 1.0, 0.41, 20, 'z'),
        sphere(0.04, M.red, 0.2, 1.28, 0.27),
      );
      w.position.set(de, y, c + 1.2);
      w.rotation.y = -0.5;
      g.add(m, w);
    } else if (sitio === 'cafeteria') {
      g.add(taza(M.white, iz, c + 1), taza(M.white, iz + 0.6, c + 2.4), taza(M.red, de, c + 1.4));
    } else if (sitio === 'tren' || sitio === 'julia') {
      const caja = group(box(2.2, 1.2, 1.7, mat('#a97c4c', 0.9)), box(0.3, 1.22, 1.72, mat('#c9a06a', 0.8)));
      caja.position.set(iz + 0.2, y, c + 0.8);
      caja.rotation.y = 0.2;
      const mag = group(cyl(0.38, 0.28, 0.36, mat('#c9833f', 0.8)), sphere(0.4, mat('#7a4a22', 0.85), 0, 0.42, 0));
      mag.position.set(de, y, c + 1.4);
      g.add(caja, mag);
    } else g.add(taza(M.red, iz, c + 1.2));
    this.gallina = sitio === 'taller' ? this.gallina : null;
    this.root.add(g);
  }

  equipo(e, V) {
    const O = this.O,
      L = this.B,
      [px, pz] = V.placa,
      base = V.caja ? 0.3 : 0,
      modelo = e.placa.modelo;
    if (V.caja) {
      const formato = CATALOGO[modelo].formato,
        b = P3.bandeja(formato, e.chasis?.modelo || (formato === 'ATX' ? 'caja-4000d' : 'caja-q300l'));
      b.position.set(px, 0, pz);
      this.root.add(b);
      O.bandeja = b;
      // agujeros de la bandeja: todos los de la norma que caben en ella
      O.sep = {};
      if (e.chasis) {
        for (const [k, [x, y]] of Object.entries(AGUJERO)) {
          const [ax, az] = enPlaca(modelo, x, y),
            ag = tocable(
              cyl(0.1, 0.1, 0.02, P3.negro, px + ax, 0, pz + az, 16),
              () => ['separador', k, true],
              () => 'Hueco para separador',
            ),
            s = tocable(
              P3.separador(),
              () => ['separador', k, false],
              () => 'Separador',
            ),
            z = box(0.6, 0.5, 0.6, new THREE.MeshBasicMaterial({ visible: false }), 0, 0, 0, 0);
          s.position.set(px + ax, 0, pz + az);
          s.add(z);
          this.root.add(ag, s);
          O.sep[k] = { s, ag, y: 0 };
        }
      }
    }
    const pl = P3.placa(modelo);
    pl.position.set(px, base, pz);
    this.root.add(pl);
    O.placa = pl;
    const PT = pl.partes;
    // en los equipos ya montados, la placa va atornillada: un 6-32 en cada agujero
    if (V.caja && !e.chasis)
      for (const k of AGUJEROS[CATALOGO[modelo].formato]) {
        const t = P3.tornillo('6-32'),
          [x, z] = enPlaca(modelo, ...AGUJERO[k]);
        t.position.set(x, 0.06, z);
        t.rotation.y = x * 7 + z; // cada uno acabó girado a su manera
        pl.add(t);
      }
    // la placa se saca y se mete entera
    if (e.chasis) {
      tocable(
        PT.lamina,
        () => (e.placa.en ? ['sacaplaca'] : ['meteplaca']),
        () => (e.placa.en ? 'Placa. Pulsa para sacarla' : 'Placa. Pulsa para meterla'),
      );
      O.torn = {};
      for (const k of AGUJEROS[CATALOGO[modelo].formato]) {
        const [x, z] = enPlaca(modelo, ...AGUJERO[k]),
          h = tocable(
            box(
              0.55,
              0.3,
              0.55,
              new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
              x,
              0.06,
              z,
              0,
            ),
            // con la placa en la mesa, un agujero es placa como todo lo demás
            () => (!e.placa.en ? ['meteplaca'] : e.tornillos.has(k) ? ['destornilla', k] : ['atornilla', k, L.rosca || '6-32']),
            () =>
              !e.placa.en
                ? 'Placa. Pulsa para meterla'
                : e.tornillos.has(k)
                  ? 'Tornillo' + (e.tornillos.get(k).firme ? '' : ' · baila')
                  : 'Agujero de la placa',
          ),
          // uno de cada rosca: se enseña el que se haya cogido
          tipos = { '6-32': P3.tornillo('6-32'), M3: P3.tornillo('M3') },
          t = new THREE.Group().add(...Object.values(tipos));
        tipos.M3.visible = false;
        t.position.set(x, 0.06, z);
        pl.add(h, t);
        const m = new THREE.Mesh(
          (this.gAro ||= new THREE.RingGeometry(0.16, 0.22, 24)),
          new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.95, depthTest: false }),
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, 0.08, z);
        m.renderOrder = 9;
        m.visible = false;
        m.raycast = () => {};
        pl.add(m);
        O.torn[k] = { t, tipos, y: 1.4, r: 0, p: new V3(x, 0.08, z), m };
      }
    }
    // palanca y tapa
    if (e.detalle) {
      tocable(
        PT.palanca,
        () => ['palanca', !e.palanca],
        () => 'Palanca del zócalo',
      );
      PT.tapa.userData.toca = { hace: () => ['tapa'], dice: () => 'Tapa protectora' };
      if (CATALOGO[modelo].zocalo !== 'AM5') PT.tapa.visible = false;
    } else PT.tapa.visible = false;
    if (!e.tapa || !['cpu', 'placa'].includes(L.level.vista.tipo)) PT.tapa.visible = false;
    // memorias
    e.clase('memoria').forEach((p, i, A) => {
      const g = tocable(
        P3.memoria(p.modelo),
        () => (p.en && p.asiento < FONDO ? ['asienta', p.id] : null),
        () => `${CATALOGO[p.modelo].gen} de ${p.gb} GB` + (p.en ? (p.asiento < FONDO ? ' · no ha cerrado' : '') : ''),
      );
      g.userData.coge = p.id;
      this.root.add(g);
      const n = A.length,
        s = [V.piezas[0] + (i - (n - 1) / 2) * 1.35 * (V.caja ? 0 : 1), V.piezas[1] + (V.caja ? 0 : 1.4)];
      if (V.caja) s[0] = V.piezas[0] + i * 1.2;
      this.mem[p.id] = { g, casa: s, i };
      g.position.set(s[0], 0, s[1]);
    });
    // procesador
    const c = e.cpu;
    if (c) {
      const g = P3.procesador(c.modelo, e.doblados);
      this.root.add(g);
      O.cpu = g;
      if (e.detalle) {
        tocable(
          g,
          () => (c.en ? null : e.doblados.size ? null : ['gira']),
          () =>
            c.en
              ? CATALOGO[c.modelo].nombre
              : e.doblados.size
                ? 'Procesador, boca abajo'
                : `${CATALOGO[c.modelo].nombre}. Pulsa para girar, arrastra para poner`,
        );
        g.userData.coge = c.id;
      }
      O.casaCpu = L.level.vista.tipo === 'pines' ? [V.piezas[0], -0.4] : [V.piezas[0], -1.3];
    }
    if (!e.detalle && c) {
      const d = P3.disipador('disi-stealth');
      d.lamina.visible = false;
      this.root.add(d);
      O.fijo = d;
      for (const t of d.tornillos) {
        t.zona.visible = false;
        t.traverse(o => delete o.userData.toca); // en estas misiones el disipador no se toca
      }
    }
    // disipador, pasta y cable de su ventilador
    const D = e.disipador;
    if (D && e.detalle) {
      const g = P3.disipador(D.modelo);
      this.root.add(g);
      O.disi = g;
      g.cuerpo.userData.toca = {
        hace: () => ['disipador', !D.en],
        dice: () => (D.en ? 'Disipador. Pulsa para quitarlo' : `${D.nombre}. Pulsa para montarlo`),
      };
      g.cuerpo.userData.live = true;
      O.pasta = new THREE.Mesh(
        new THREE.SphereGeometry(1, 28, 14),
        new THREE.MeshStandardMaterial({ color: '#a7adb5', roughness: 0.35, metalness: 0.2 }),
      );
      this.root.add(O.pasta);
      for (const k of ['CPU_FAN', 'CHA_FAN']) {
        const z = PT.zonas[k];
        z.visible = true;
        z.userData.toca = {
          hace: () => ['ventilador', e.ventilador === k ? null : k],
          dice: () => k + (e.ventilador === k ? ' · conectado' : ''),
        };
      }
      O.cable = {};
      for (const k of ['CPU_FAN', 'CHA_FAN']) {
        const [x, z] = enPlaca(modelo, PLANO[k].x, PLANO[k].y),
          zc = PT.zocalo,
          alto = CATALOGO[D.modelo].alto > 80,
          de = alto
            ? [zc.x + 1.1, 1.2, zc.z + (k === 'CPU_FAN' ? -1.5 : 1.5)]
            : [zc.x + 0.72, 1.2, zc.z + (k === 'CPU_FAN' ? -0.92 : 0.92)],
          m = P3.mazo([de, [(de[0] + x) / 2 + 0.15, 0.95, (de[2] + z) / 2], [x, 0.7, z], [x, 0.26, z]], 4, 0.022, [
            '#1b1f27',
            '#e0a52c',
            '#2f6fbf',
            '#2e8a57',
          ]),
          cj = box(PLANO[k].w * U, 0.18, PLANO[k].h * U + 0.03, P3.negro, x, 0.2, z, 0.02);
        const q = group(m, cj);
        q.visible = false;
        pl.add(q);
        O.cable[k] = q;
      }
    }
    // corriente
    if (V.banco) {
      const [fx, fz] = V.banco,
        zc = V.toma[1] > fz ? 0.3 : -0.9,
        f = P3.fuente(zc),
        y = 0;
      f.position.set(fx, y, fz);
      this.root.add(f);
      O.fuente = f;
      const [bx, bz] = V.boton,
        b = P3.boton();
      b.position.set(bx, y, bz);
      tocable(
        b,
        () => [e.encendido ? 'off' : 'on'],
        () => (e.encendido ? 'Apagar' : 'Encender'),
      );
      this.root.add(b);
      O.boton = b;
      const tb = label('ENCENDIDO', { size: 0.2, w: 1.3 });
      tb.position.set(bx, 0.02, bz + 0.68);
      this.root.add(tb);
      const T = P3.toma(),
        [tx, tz] = V.toma;
      T.base.position.set(tx, -0.24, tz);
      T.cl.position.set(tx, 0.08, tz);
      tocable(
        T.cl,
        () => ['enchufa', !e.enchufado],
        () => (e.enchufado ? 'Cable de la corriente. Pulsa para desenchufar' : 'Cable de la corriente. Pulsa para enchufar'),
      );
      T.cl.add(box(0.9, 1, 0.9, new THREE.MeshBasicMaterial({ visible: false }), 0, -0.2, 0, 0));
      this.root.add(T.base, T.cl);
      O.clavija = T.cl;
      O.toma = [tx, tz];
      // cable de la clavija: se rehace al moverse
      O.cordon = new THREE.Mesh(new THREE.BufferGeometry(), P3.negro);
      O.cordonA = [fx + 1.55, 1.03, fz + zc];
      this.root.add(box(0.42, 0.34, 0.5, P3.negro, fx + 1.76, 0.86, fz + zc, 0.05));
      // el cable sale mirando hacia la fuente
      T.cl.rotation.y = Math.atan2(O.cordonA[2] - tz, tx - O.cordonA[0]);
      this.root.add(O.cordon);
      // mazos de la fuente a la placa
      const [ax, az] = enPlaca(modelo, PLANO.ATX24.x, PLANO.ATX24.y),
        [ex, ez] = enPlaca(modelo, PLANO.EPS.x, PLANO.EPS.y),
        Y = base + 0.42,
        borde = pz + enPlaca(modelo, 0, 0)[1] - (V.caja ? 0.2 : 0.35);
      O.mazos = group(
        P3.mazo(
          [
            [fx - 1.55, 0.87, fz - 0.6],
            [fx - 1.8, 0.88, fz - 0.62],
            [px + ax + 0.95, 1.2, fz - 1.5],
            [px + ax + 0.75, 1.05, pz + az + 0.2],
            [px + ax, Y + 0.25, pz + az],
            [px + ax, Y - 0.1, pz + az],
          ],
          7,
          0.045,
        ),
        box(PLANO.ATX24.w * U + 0.03, 0.26, PLANO.ATX24.h * U + 0.03, P3.negro2, px + ax, Y - 0.02, pz + az, 0.03),
        P3.mazo(
          [
            [fx - 1.55, 0.57, fz - 1.12],
            [fx - 1.8, 0.56, fz - 1.14],
            [Math.min(px + 3.75, fx - 1.95), 0.5, pz - 1.2],
            [px + 3.6, 0.5, borde + 0.25],
            [px + 2.4, 0.45, borde],
            [px + ex + 1, 0.45, borde],
            [px + ex, Y + 0.3, borde + 0.05],
            [px + ex, Y, pz + ez],
          ],
          4,
          0.04,
          ['#1b1f27', '#efb62c'],
        ),
        box(PLANO.EPS.w * U + 0.03, 0.26, PLANO.EPS.h * U + 0.03, P3.negro2, px + ex, Y - 0.02, pz + ez, 0.03),
      );
      this.root.add(O.mazos);
    }
  }
  /** Las cinco piezas de Margarita, expuestas. */
  pedido(L) {
    const g = group();
    // todo a la misma escala: la memoria no puede salir más larga que la placa
    const E = 0.56,
      pon = (o, x, y, z) => {
        o.scale.setScalar(E);
        o.position.set(x, y, z);
        g.add(o);
        return o;
      };
    pon(P3.placa('placa-b650m'), -3, 0, 0.9).partes.palanca.visible = true;
    pon(P3.memoria('ddr4-16'), 0.2, 0.04, 1.6).rotation.z = Math.PI / 2;
    pon(P3.procesador('cpu-7600'), 1.75, 0, 2.2);
    pon(P3.disipador('disi-darkrock'), 3.7, 0, 1.5);
    pon(P3.torreNR200(), 1.1, 0, -2.2);
    this.root.add(g);
  }

  // ───── cámara ─────
  /** Huecos posibles entre los paneles: se queda con aquel en el que la mesa se ve más grande. */
  setSafe(...huecos) {
    let mejor;
    if (huecos.length > 1)
      for (const s of huecos) {
        this.safe = s;
        this.fit();
        if (!mejor || this.distN < mejor[0] - 0.5) mejor = [this.distN, s];
      }
    this.safe = mejor ? mejor[1] : huecos[0];
    this.fit();
  }
  /** Encuadra los límites en la parte de pantalla que dejan libre los paneles. */
  fit(ya) {
    const w = this.dom.clientWidth,
      h = this.dom.clientHeight;
    if (!w || !this.B) return;
    const c = this.camera,
      s = this.safe || { l: 0, r: 0, t: 0, b: 0 },
      [x0, x1, z0, z1] = this.lim,
      dir = this.dir(DIR[0], DIR[1]),
      sw = (w - s.l - s.r) / w,
      sh = (h - s.t - s.b) / h,
      q = new V3(),
      cx = (x0 + x1) / 2,
      alto = this.O.disi || this.O.fijo ? 1.6 : 0.5;
    let cz = (z0 + z1) / 2;
    c.aspect = w / h;
    c.clearViewOffset();
    c.updateProjectionMatrix();
    let D = 5;
    for (; D < 80; D += 0.25) {
      // la perspectiva agranda lo de delante: se corrige el centro hasta que lo visible queda centrado
      let a, b;
      for (let i = 0; i < 4; i++) {
        c.position.set(cx, 0, cz).addScaledVector(dir, D);
        c.lookAt(cx, 0, cz);
        c.updateMatrixWorld();
        const Q = [
          [x0, z0, alto],
          [x1, z0, alto],
          [x0, z1, 0],
          [x1, z1, 0],
        ].map(([x, z, y]) => q.set(x, y, z).project(c).clone());
        a = Math.max(...Q.map(v => Math.abs(v.x)));
        const y0 = Math.min(...Q.map(v => v.y)),
          y1 = Math.max(...Q.map(v => v.y));
        b = (y1 - y0) / 2;
        cz -= ((y0 + y1) / 2) * D * 0.3;
      }
      if (a < sw * 0.98 && b < sh * 0.97) break;
    }
    this.casa = new V3(cx, 0, cz);
    this.distN = D;
    if (ya || !this.home) {
      this.home = this.casa.clone();
      this.dist = D;
    }
    c.setViewOffset(w, h, (s.r - s.l) / 2, (s.b - s.t) / 2, w, h);
    this.place();
  }
  dir(g, a) {
    return new V3(Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a));
  }
  place() {
    const c = this.camera,
      t = this.home.clone().add(this.pan),
      D = this.dist / this.zoom;
    c.position.copy(t).addScaledVector(this.dir(this.giro, this.alza), D);
    if (this.shake > 0.002) c.position.add(new V3(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(this.shake));
    c.lookAt(t);
    c.updateMatrixWorld();
    this.scene.fog.near = this.dist + 8;
    this.scene.fog.far = this.dist + 40;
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
  /** Lo que hay bajo el ratón: { o, toca, coge, pin }. */
  pick(x, y) {
    if (!this.B) return null;
    this.root.updateMatrixWorld();
    const b = this.B.cur?.busca,
      e = this.B.eq,
      H = this.ray(x, y).intersectObject(this.root, true),
      // con la lupa: vale con pulsar cerca del pin torcido
      cpu = this.O.cpu;
    if (cpu?.pines && e.doblados.size) {
      let m = null,
        d = 17;
      for (const i of e.doblados) {
        const q = this.screen(cpu.localToWorld(cpu.pin(i))),
          k = Math.hypot(q.x - x, q.y - y);
        if (k < d) {
          d = k;
          m = i;
        }
      }
      if (m !== null) return { o: cpu.pines, pin: m };
    }
    // con una herramienta en la mano, manda lo que esa herramienta toca, aunque algo lo tape un poco
    const ya = !e
      ? null
      : e.mano === 'PH2' && e.placa?.en === 'chasis'
        ? /tornilla/
        : e.mano === 'llave'
          ? /separador/
          : e.disipador?.en && e.apretados.length < 4
            ? /aprieta/
            : e.disipador?.en
              ? /ventilador/
              : null;
    if (ya)
      for (const h of H)
        for (let o = h.object; o && o !== this.root; o = o.parent) {
          if (!o.visible) break;
          const k = o.userData.toca?.hace?.()?.[0];
          if (k && ya.test(k)) return { o, toca: o.userData.toca };
        }
    for (const h of H) {
      let o = h.object;
      if (this.O.cpu?.pines === o && this.B.eq.doblados.size) return { o, pin: h.instanceId };
      if (this.O.cpu?.pines === o) continue;
      for (; o && o !== this.root; o = o.parent) {
        if (!o.visible) break;
        const t = o.userData;
        if (t.zona && b) return { o, zona: t.zona };
        if (t.toca || t.coge) return { o, toca: t.toca, coge: t.coge };
      }
      // lo que no se toca no estorba, salvo el cuerpo opaco de la fuente
    }
    return null;
  }
  /** Hueco libre más cercano en pantalla para lo que se lleva en la mano. */
  cerca(id, x, y, max = 70) {
    const e = this.B.eq,
      p = e.pieza(id),
      PT = this.O.placa?.partes;
    if (!PT) return null;
    const L = p.clase === 'cpu' ? [['CPU', PT.zocalo, 0]] : Object.entries(PT.ranuras).map(([k, r]) => [k, r.pos, r.L / 2]);
    let b = null,
      bd = max;
    for (const [k, pos, l] of L) {
      const h = e.placa.id + '.' + k;
      if (e.ocupa(h)) continue;
      for (const s of [-0.8, 0, 0.8]) {
        const q = this.screen(this.O.placa.localToWorld(pos.clone().add(new V3(0, 0.2, s * l)))),
          d = Math.hypot(q.x - x, q.y - y);
        if (d < bd) {
          bd = d;
          b = { k, h, pos };
        }
      }
    }
    return b;
  }
  gestos() {
    const el = this.dom,
      xy = e => {
        const r = el.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
    el.addEventListener('pointerdown', e => {
      if (!this.active || !this.B) return;
      const [x, y] = xy(e);
      // un segundo dedo no agarra otra cosa: con dos se acerca y se aleja
      if (this.drag && this.drag.id !== e.pointerId) {
        const d = this.drag;
        if (!d.pieza && !d.pinza) d.pinza = { id: e.pointerId, x, y, l: Math.hypot(x - d.x, y - d.y) || 1, z: this.zoom };
        return;
      }
      const v = e.button ? null : this.pick(x, y);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      this.cb.down?.();
      this.drag = {
        id: e.pointerId,
        v,
        x0: x,
        y0: y,
        x,
        y,
        b: e.button,
        pan: this.pan.clone(),
        giro: this.giro,
        alza: this.alza,
        moved: false,
      };
    });
    el.addEventListener('pointermove', e => {
      if (!this.active || !this.B) return;
      const [x, y] = xy(e),
        d = this.drag;
      if (!d) {
        const v = this.pick(x, y);
        el.style.cursor = v ? (v.coge && !v.toca?.hace() ? 'grab' : 'pointer') : 'default';
        this.resalta(v && !v.pin && !v.zona ? v.o : null);
        if (v?.zona) this.zona(v.zona);
        else this.zona(null);
        this.cb.hover?.(
          v
            ? v.zona
              ? ''
              : v.pin !== undefined
                ? this.B.eq.doblados.has(v.pin)
                  ? 'Pin torcido'
                  : 'Pin'
                : v.toca?.dice()
            : null,
          x,
          y,
        );
        return;
      }
      if (d.pinza) {
        const o = d.id === e.pointerId ? d : d.pinza.id === e.pointerId ? d.pinza : null;
        if (!o) return;
        o.x = x;
        o.y = y;
        d.moved = true;
        this.meta = null;
        this.zoom = clamp((d.pinza.z * Math.hypot(d.x - d.pinza.x, d.y - d.pinza.y)) / d.pinza.l, 0.8, 5);
        return;
      }
      if (d.id !== e.pointerId) return;
      d.x = x;
      d.y = y;
      if (!d.moved && Math.hypot(x - d.x0, y - d.y0) > 6) {
        d.moved = true;
        this.cb.hover?.(null);
        this.resalta(null);
        if (d.v?.coge && !d.b) {
          const p = this.B.eq.pieza(d.v.coge);
          if (this.O.cpu && p.clase === 'cpu' && this.B.eq.doblados.size) d.v = null;
          else if (p.en && !this.cb.act(['quita', p.id])) {
            this.drag = null;
            return;
          } else d.pieza = p.id;
        }
      }
      if (!d.moved) return;
      if (d.pieza) {
        el.style.cursor = 'grabbing';
        d.h = this.cerca(d.pieza, x, y);
        d.en = this.suelo(x, y, 1.2);
      } else if (d.b === 2 || d.b === 1 || e.shiftKey || this.modo === 'mover') {
        const k = (this.dist / this.zoom / this.dom.clientHeight) * 0.6;
        this.meta = null;
        this.corre(d.pan, -(x - d.x0) * k, (y - d.y0) * k, this.pan);
      } else {
        this.meta = null;
        this.giro = clamp(d.giro - (x - d.x0) * 0.005, -1.25, 1.25);
        this.alza = clamp(d.alza + (y - d.y0) * 0.004, 0.42, 1.5);
      }
    });
    // al salir de la mesa hacia un panel, el cartelito no se queda colgado
    el.addEventListener('pointerleave', () => {
      if (this.drag || !this.B) return;
      this.cb.hover?.(null);
      this.resalta(null);
      this.zona(null);
    });
    const up = e => {
      const d = this.drag;
      if (d && d.id !== e.pointerId && d.pinza?.id !== e.pointerId) return;
      this.drag = null;
      if (!d || !this.active || !this.B) return;
      el.style.cursor = 'default';
      if (d.pieza) {
        if (d.h && e.type !== 'pointercancel') this.cb.act(['pon', d.pieza, d.h.h]);
      } else if (!d.moved && !d.b && d.v && e.type !== 'pointercancel') {
        const v = d.v;
        if (v.zona) this.cb.act(['marca', v.zona]);
        else if (v.pin !== undefined) this.cb.act(['endereza', v.pin]);
        else {
          const a = v.toca?.hace();
          if (a) this.cb.act(a);
          else this.cb.nada?.(v.coge);
        }
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener(
      'wheel',
      e => {
        if (!this.active || !this.B) return;
        e.preventDefault();
        this.meta = null;
        const z = clamp(this.zoom * Math.exp(-e.deltaY * 0.001), 0.8, 5);
        // acercarse hacia el puntero
        if (z > this.zoom) {
          const [x, y] = xy(e),
            g = this.suelo(x, y),
            k = (1 - this.zoom / z) * 0.9;
          this.pan.x = clamp(this.pan.x + (g.x - this.home.x - this.pan.x) * k, -6.5, 6.5);
          this.pan.z = clamp(this.pan.z + (g.z - this.home.z - this.pan.z) * k, -5, 5);
        } else if (z < 1.15) this.pan.multiplyScalar(0.8);
        this.zoom = z;
      },
      { passive: false },
    );
    el.addEventListener('dblclick', () => {
      if (this.active) this.mueve('centro');
    });
  }
  /** Desplaza el punto de mira hacia la derecha (d) y hacia el fondo (f), según se esté mirando. */
  corre(de, d, f, a) {
    const s = Math.sin(this.giro),
      c = Math.cos(this.giro);
    a.set(clamp(de.x + d * c - f * s, -6.5, 6.5), 0, clamp(de.z - d * s - f * c, -5, 5));
  }
  /** Los controles de la vista: cada toque da un paso, y la cámara llega con suavidad. */
  mueve(k) {
    const m = (this.meta ||= { zoom: this.zoom, giro: this.giro, alza: this.alza, pan: this.pan.clone() }),
      p = 1.5 / Math.max(1, m.zoom);
    if (k === 'cerca') m.zoom = Math.min(5, m.zoom * 1.3);
    else if (k === 'lejos') {
      m.zoom = Math.max(0.8, m.zoom / 1.3);
      if (m.zoom < 1.15) m.pan.multiplyScalar(0.5);
    } else if (k === 'izq' || k === 'der') this.corre(m.pan, k === 'der' ? p : -p, 0, m.pan);
    else if (k === 'arr' || k === 'aba') this.corre(m.pan, 0, k === 'arr' ? p : -p, m.pan);
    else if (k === 'giro+' || k === 'giro-') m.giro = clamp(m.giro + (k === 'giro+' ? 0.28 : -0.28), -1.25, 1.25);
    else if (k === 'planta') {
      const ya = m.alza > 1.4;
      m.alza = ya ? DIR[1] : 1.5;
      m.giro = ya ? DIR[0] : 0;
    } else if (k === 'centro') Object.assign(m, { zoom: 1, giro: DIR[0], alza: DIR[1], pan: new V3() });
  }
  /** Ilumina lo que hay bajo el ratón. */
  resalta(o) {
    if (this.sobre === o) return;
    const cada = (q, f) =>
      q?.traverse(m => {
        if (m.isMesh && m.material.emissive && !m.material.map && m.material.visible !== false && !m.isInstancedMesh) f(m);
      });
    cada(this.sobre, m => {
      // si entre tanto ha cambiado de material (los rayos X del disipador), manda el nuevo
      if (m.userData.m0 && m.material === m.userData.m1) m.material = m.userData.m0;
      delete m.userData.m0;
      delete m.userData.m1;
    });
    this.sobre = o;
    cada(o, m => {
      m.userData.m0 = m.material;
      m.material = m.userData.m1 = m.material.clone();
      m.material.emissive.set('#ffb040');
      m.material.emissiveIntensity = Math.max(0.22, m.userData.m0.emissiveIntensity * (m.userData.m0.emissive.getHex() ? 1 : 0));
    });
  }
  zona(k) {
    if (this.zk === k) return;
    const Z = this.O.placa?.partes.zonas || {};
    if (Z[this.zk]) Z[this.zk].material.opacity = 0;
    this.zk = k;
    if (Z[k]) Z[k].material.opacity = 0.45;
  }
  /** Señala el siguiente paso con un aro. */
  ghost(a) {
    this.senal = a || null;
  }
  /** Dónde está lo que pide una acción. */
  donde([k, x, y] = []) {
    const O = this.O,
      e = this.B.eq,
      w = o => o && o.getWorldPosition(new V3()),
      cen = o => o && new THREE.Box3().setFromObject(o).getCenter(new V3()),
      PT = O.placa?.partes;
    return {
      pon: () =>
        (this.B.d.asomo = Math.sin(this.time * 2) > 0) && y
          ? O.placa.localToWorld((y.endsWith('CPU') ? PT.zocalo : PT.ranuras[y.split('.')[1]].pos).clone())
          : cen(this.mem[x]?.g || O.cpu),
      quita: () => cen(this.mem[x]?.g || O.cpu),
      asienta: () => cen(this.mem[x]?.g),
      enchufa: () => w(O.clavija),
      on: () => w(O.boton),
      off: () => w(O.boton),
      separador: () => w(O.sep?.[x]?.ag), // el agujero: el separador que falta está en el aire, por encima
      atornilla: () => O.torn?.[x] && O.placa.localToWorld(O.torn[x].p.clone()),
      destornilla: () => O.torn?.[x] && O.placa.localToWorld(O.torn[x].p.clone()),
      sacaplaca: () => w(O.placa),
      meteplaca: () => w(O.placa),
      palanca: () => w(PT.palanca),
      gira: () => cen(O.cpu),
      endereza: () => O.cpu && O.cpu.localToWorld(O.cpu.pin(x)),
      plastico: () => w(O.disi?.lamina),
      disipador: () => w(O.disi),
      aprieta: () => w(O.disi?.tornillos[x]),
      ventilador: () => w(PT.zonas[x]),
      pasta: () => w(O.cpu),
      marca: () => w(PT.zonas[x]),
    }[k]?.();
  }

  // ───── cada imagen ─────
  update(dt) {
    if (!this.B || !this.O) return;
    this.time += dt;
    // al señalar conectores, las zonas se pueden pulsar
    const Z = this.O.placa?.partes.zonas;
    if (Z && this.busca !== !!this.B.cur?.busca) {
      this.busca = !!this.B.cur?.busca;
      if (this.V.placa && !this.O.disi) for (const k in Z) Z[k].visible = this.busca;
    }
    if (this.meta) {
      const m = this.meta,
        k = 1 - Math.exp(-dt * 9);
      for (const q of ['zoom', 'giro', 'alza']) this[q] = lerp(this[q], m[q], k);
      this.pan.lerp(m.pan, k);
      if (
        Math.abs(this.zoom - m.zoom) + Math.abs(this.giro - m.giro) + Math.abs(this.alza - m.alza) + this.pan.distanceTo(m.pan) <
        0.004
      ) {
        Object.assign(this, { zoom: m.zoom, giro: m.giro, alza: m.alza });
        this.pan.copy(m.pan);
        this.meta = null;
      }
    }
    this.shake = lerp(this.shake, 0, 1 - Math.exp(-dt * 6));
    this.pinta(1 - Math.exp(-dt * 11), dt);
    if (this.casa) {
      const k = 1 - Math.exp(-dt * 4);
      this.home.lerp(this.casa, k);
      this.dist = lerp(this.dist, this.distN, k);
    }
    const p = this.senal && this.donde(this.senal);
    this.aro.visible = !!p;
    if (p) {
      this.aro.position.copy(p).y += 0.25;
      const s = 1 + Math.sin(this.time * 5) * 0.16;
      this.aro.scale.setScalar(s * (this.senal[0] === 'endereza' ? 0.5 : 1));
      this.aro.material.opacity = 0.75 + Math.sin(this.time * 5) * 0.25;
    }
    this.place();
  }
  /** Lleva cada objeto hacia donde dice el modelo. k: cuánto se acerca en este paso (1 = de golpe). */
  pinta(k, dt = 0) {
    const e = this.B.eq,
      O = this.O,
      d = this.drag;
    if (this.gallina) this.gallina.rotation.z = Math.sin(this.time * 3) > 0.6 ? 0.12 : 0;
    if (!e || !O.placa) return;
    const pl = O.placa,
      PT = pl.partes,
      V = this.V,
      va = (o, x, y, z, q = k) => {
        o.position.x = lerp(o.position.x, x, q);
        o.position.y = lerp(o.position.y, y, q);
        o.position.z = lerp(o.position.z, z, q);
      };
    // placa dentro o fuera
    if (e.chasis) {
      const f = e.placa.en !== 'chasis',
        [x, z] = f ? V.fuera : V.placa;
      va(pl, x, f ? 0 : 0.3 + (Math.abs(pl.position.x - x) > 0.4 ? 1.8 : 0), z, k * 0.7);
      const l0 = f ? V.fuera[0] - 3.8 : V.lim[0];
      if (this.lim[0] !== l0) {
        this.lim[0] = l0;
        this.fit();
      }
      if (O.mazos) O.mazos.visible = !f;
      for (const [a, s] of Object.entries(O.sep)) {
        const hay = e.separadores.has(a);
        s.y = lerp(s.y, hay ? 0 : 1, k);
        s.s.position.y = s.y * 1.2;
        s.s.scale.setScalar(Math.max(0.001, 1 - s.y));
        s.s.visible = s.y < 0.97;
        s.ag.visible = !hay && f;
      }
      for (const [a, t] of Object.entries(O.torn)) {
        t.m.visible = e.mano === 'PH2' && e.placa.en === 'chasis' && !e.tornillos.has(a) && e.separadores.has(a);
        const T = e.tornillos.get(a);
        if (T) for (const [r, o] of Object.entries(t.tipos)) o.visible = r === T.rosca;
        t.y = lerp(t.y, T ? (T.firme ? 0 : 0.07) : 1.4, k * 0.8);
        t.t.position.y = 0.06 + t.y;
        t.t.visible = t.y < 1.3;
        t.t.rotation.y = -t.y * 9;
        t.t.rotation.z = T && !T.firme ? Math.sin(this.time * 9) * 0.12 : 0;
      }
    }
    pl.updateMatrixWorld();
    // memorias y pestañas
    for (const [id, m] of Object.entries(this.mem)) {
      const p = e.pieza(id),
        g = m.g;
      if (d?.pieza === id && d.en) {
        const h = d.h && pl.localToWorld(d.h.pos.clone());
        va(g, h ? h.x : d.en.x, h ? 1.1 : 1.2, h ? h.z : d.en.z, Math.min(1, k * 2));
        g.rotation.z = lerp(g.rotation.z, 0, k);
        g.rotation.x = lerp(g.rotation.x, 0, k);
      } else if (p.en) {
        const q = pl.localToWorld(PT.ranuras[p.en.split('.')[1]].pos.clone()),
          med = p.asiento < FONDO;
        va(g, q.x, q.y + (med ? 0.13 : 0), q.z);
        g.rotation.z = lerp(g.rotation.z, 0, k);
        g.rotation.x = lerp(g.rotation.x, med ? 0.045 : 0, k);
      } else {
        const out = e.chasis ? 0 : 0;
        va(g, m.casa[0] + out, 0.07, m.casa[1]);
        g.rotation.z = lerp(g.rotation.z, Math.PI / 2, k);
        g.rotation.x = lerp(g.rotation.x, 0, k);
      }
    }
    for (const [r, R] of Object.entries(PT.ranuras)) {
      const p = e.ocupa(e.placa.id + '.' + r);
      for (const q of R.pest) {
        // a medias, una cierra y la otra no
        const abierta = !p || (p.asiento < FONDO && q.lado > 0);
        q.rotation.x = lerp(q.rotation.x, abierta ? q.lado * 0.55 : 0, k);
      }
    }
    // luces de la placa
    const L = e.lecturas(),
      on = e.encendido;
    if (PT.cifras) {
      // al encender, los códigos pasan volando; el que se queda es el que cuenta
      if (!on) {
        this.codT = null;
        PT.cifras('');
      } else {
        this.codT ??= this.time;
        const d = this.time - this.codT;
        PT.cifras(d < 1.7 ? ['0D', '15', '02', 'B0', '2E', '4F', '90', '97'][Math.floor(d / 0.21) % 8] : L.codigo || '');
      }
    }
    for (const [n, m] of Object.entries(PT.luces))
      m.emissiveIntensity = lerp(m.emissiveIntensity, on && L.luz === n ? 5 + Math.sin(this.time * 4) : 0, k);
    // procesador, palanca y tapa
    const c = e.cpu;
    if (O.cpu) {
      const g = O.cpu,
        z = pl.localToWorld(PT.zocalo.clone());
      if (d?.pieza === c.id && d.en) {
        const h = d.h && z;
        va(g, h ? h.x : d.en.x, 0.9, h ? h.z : d.en.z, Math.min(1, k * 2));
      } else if (c.en) va(g, z.x, z.y + (c.asiento < FONDO ? 0.03 : 0), z.z);
      else {
        const lupa = e.doblados.size > 0;
        va(g, O.casaCpu[0], lupa ? 0.5 : 0, lupa ? O.casaCpu[1] : Math.min(O.casaCpu[1], -1.3));
        g.scale.setScalar(lerp(g.scale.x, lupa ? 2.9 : 1.35, k * 0.6));
        g.rotation.x = lerp(g.rotation.x, lupa ? Math.PI : 0, k * 0.5);
      }
      if (c.en || d?.pieza === c.id) {
        g.scale.setScalar(lerp(g.scale.x, 1, k));
        g.rotation.x = lerp(g.rotation.x, 0, k);
      }
      O.giro = lerp(O.giro ?? c.giro, O.gv ?? c.giro, k);
      if ((O.g0 ??= c.giro) !== c.giro) {
        O.gv = (O.gv ?? O.g0) + ((c.giro - O.g0 + 4) % 4);
        O.g0 = c.giro;
      }
      g.rotation.y = (-O.giro * Math.PI) / 2;
      if (g.pines && (O.nd ?? -1) !== e.doblados.size) {
        O.nd = e.doblados.size;
        g.pinta(e.doblados);
      }
    }
    PT.palanca.rotation.y = 0;
    PT.palanca.rotation.z = lerp(PT.palanca.rotation.z, e.detalle && e.palanca ? 1.75 : 0, k);
    if (PT.tapa.visible) {
      // la tapa va sobre el marco: se levanta con él y salta al cerrar
      const f = !e.tapa;
      O.salto = lerp(O.salto ?? (f ? 1 : 0), f ? 1 : 0, k * 0.35);
      const s = O.salto,
        zc = PT.zocalo;
      PT.tapa.position.set(
        zc.x - s * 4.6,
        0.17 + (e.palanca ? 0.0 : 0) + Math.sin(s * Math.PI) * 2.2 - s * 0.17,
        zc.z - s * 0.15,
      );
      PT.tapa.rotation.x = s * Math.PI * 2;
      const abre = e.palanca && e.tapa ? 1 : 0;
      O.abre = lerp(O.abre || 0, abre, k);
      if (!f) {
        PT.tapa.position.x -= O.abre * 1.45;
        PT.tapa.position.y += O.abre * 0.75;
        PT.tapa.rotation.z = O.abre * 1.25;
      } else PT.tapa.rotation.z = 0;
    }
    // disipador
    const D = e.disipador;
    if (O.disi) {
      const g = O.disi,
        z = pl.localToWorld(PT.zocalo.clone()),
        alto = g.ejeX;
      if (D.en) {
        const n = e.apretados.length;
        va(g, z.x, z.y + 0.16 + (4 - n) * 0.02, z.z);
        g.rotation.x = lerp(g.rotation.x, 0, k);
        g.rotation.z = lerp(g.rotation.z, n === 4 && !e.encruz ? 0.03 : 0, k);
      } else {
        // tumbado, con la base mirando a quien juega
        va(g, V.piezas[0], alto ? 1.65 : 1.15, alto ? 1.9 : e.doblados.size ? 3 : e.cpu.en ? 0.9 : 2.1);
        g.rotation.x = lerp(g.rotation.x, -Math.PI / 2 + 0.25, k);
        g.rotation.z = lerp(g.rotation.z, 0, k);
      }
      g.lamina.visible = e.plastico;
      const xr = D.en && e.apretados.length < 4 ? 0.16 : 1;
      O.xr = lerp(O.xr ?? 1, xr, k);
      if (Math.abs(O.xr - (O.xr0 ?? 2)) > 0.01) {
        P3.rayosX(g, O.xr > 0.97 ? 1 : O.xr);
        O.xr0 = O.xr;
      }
      g.tornillos.forEach((t, i) => {
        const ap = e.apretados.includes(i);
        t.visible = !!D.en;
        t.position.y = lerp(t.position.y, ap ? 0.32 : 0.62, k);
        t.rotation.y = lerp(t.rotation.y, ap ? -7 : 0, k);
      });
      if (on && e.ventilador && !e.rozado) O.w = lerp(O.w || 0, 16, k * 0.2);
      else O.w = lerp(O.w || 0, on && e.rozado ? 0 : 0, k * 0.2);
      if (alto) g.aspas.rotation.x += O.w * dt + (on && e.rozado ? Math.sin(this.time * 40) * 0.02 : 0);
      else g.aspas.rotation.y += O.w * dt;
      for (const [n, q] of Object.entries(O.cable)) q.visible = !!D.en && e.ventilador === n;
      for (const n of ['CPU_FAN', 'CHA_FAN']) {
        const Z = PT.zonas[n];
        Z.material.depthTest = false;
        Z.renderOrder = 8;
        Z.material.opacity =
          D.en && e.apretados.length === 4 && !e.ventilador ? 0.3 + Math.sin(this.time * 4) * 0.15 : this.sobre === Z ? 0.4 : 0;
      }
      // pasta: una gota que se extiende cuando el disipador aprieta
      const T = { nada: 0, poca: 0.1, justa: 0.2, mucha: 0.36 }[e.pasta],
        ap = D.en ? e.apretados.length / 4 : 0,
        ext = (O.ext = D.en ? Math.max(O.ext || 0, ap) : e.pasta === 'nada' ? 0 : O.ext || 0),
        r = T * (1 + ext * (e.pasta === 'poca' ? 1.6 : 2.2));
      O.pasta.visible = T > 0;
      if (D.en || e.cpu.en) O.pasta.position.set(z.x, z.y + 0.155, z.z);
      // si se saca el procesador, la pasta se va con él
      else O.pasta.position.copy(O.cpu.position).y += 0.155 * O.cpu.scale.y;
      O.pasta.scale.set(r, Math.max(0.012, T * 0.5 * (1 - ext * 0.92)), r);
    }
    if (O.fijo) {
      const z = pl.localToWorld(PT.zocalo.clone());
      O.fijo.position.set(z.x, z.y + 0.16, z.z);
      O.fw = lerp(O.fw || 0, on ? 16 : 0, k * 0.15);
      O.fijo.aspas.rotation.y += O.fw * dt;
    }
    // corriente
    if (O.boton) {
      O.vf = lerp(O.vf || 0, on ? 9 : 0, k * 0.12);
      O.fuente.aspas.rotation.y += O.vf * dt;
      O.boton.luz.emissiveIntensity = lerp(O.boton.luz.emissiveIntensity, on ? 3 : e.enchufado ? 0.35 : 0, k);
      const [tx, tz] = O.toma,
        f = e.enchufado ? 0 : 1;
      // desenchufada queda tumbada en la mesa, con las patillas a la vista
      va(O.clavija, tx + f * 0.12, 0.08 + f * 0.1, tz + f * 1.25);
      O.clavija.cuerpo.rotation.x = lerp(O.clavija.cuerpo.rotation.x, f * -1.32, k);
      const p = O.clavija.position;
      if (!O.cp || O.cp.distanceTo(p) > 0.01) {
        O.cp = p.clone();
        O.cordon.geometry.dispose();
        const [ax, ay, az] = O.cordonA,
          s = O.clavija.salida;
        this.root.updateWorldMatrix(true, true);
        const E = this.root.worldToLocal(s.getWorldPosition(new V3())),
          u = new V3(-1, 0, 0).applyAxisAngle(new V3(0, 1, 0), O.clavija.rotation.y),
          L = Math.hypot(E.x - ax, E.z - az);
        O.cordon.geometry = new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new V3(ax, ay, az),
            new V3(ax + 0.42, ay, az),
            new V3(ax + 0.72, ay - 0.45, lerp(az, E.z, 0.08)),
            new V3(ax + 0.62, 0.02, lerp(az, E.z, 0.3) + 0.12),
            new V3(lerp(ax, E.x, 0.6) + u.z * 0.16, -0.12, lerp(az, E.z, 0.6) - u.x * 0.16),
            E.clone()
              .addScaledVector(u, Math.min(0.4, L * 0.25))
              .add(new V3(0, -0.05, 0)),
            E,
          ]),
          30,
          0.07,
          8,
        );
      }
    }
  }
}
