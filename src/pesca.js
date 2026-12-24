// La pesca: apuntar y lanzar cerca de una sombra, esperar a que pique de verdad y cansar al pez sin partir el hilo.
import * as THREE from 'three';
import { water, ground } from './terrain.js';
import { captura } from './peces.js';
import { alcanza } from './gente.js';
import { cyl, torus, group, mat, M } from './kit3d.js';
import { clamp, lerp, bytes } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z),
  PX = 4.1,
  PZ = 87.35, // borde del embarcadero
  LEJOS = 21;
/** Cómo pelea cada cual. f: fuerza · t: cuánto tarda en cambiar · a: aguante · toques: amagos antes de picar */
const PELEA = {
  trucha: { f: 0.72, t: 0.9, a: 0.8, toques: [0, 1], v: 1.1 },
  carpa: { f: 0.86, t: 2.1, a: 1.25, toques: [1, 3], v: 0.5 },
  perca: { f: 0.55, t: 1.3, a: 0.6, toques: [0, 2], v: 0.8 },
  lucio: { f: 1.05, t: 1.1, a: 1.15, toques: [0, 0], v: 0.35 },
  cangrejo: { f: 0.25, t: 1.5, a: 0.3, toques: [2, 3], v: 0.25 },
  anguila: { f: 1.15, t: 0.7, a: 1.3, toques: [1, 2], v: 0.9 },
  bota: { f: 0, t: 9, a: 0.1, toques: [0, 0], v: 0, trasto: 1 },
  bombilla: { f: 0, t: 9, a: 0.1, toques: [0, 0], v: 0, trasto: 1 },
  llave: { f: 0, t: 9, a: 0.1, toques: [0, 0], v: 0, trasto: 1 },
};
/** Tubo que se redibuja en cada fotograma: la caña que cimbrea y el hilo. */
class Tubo {
  constructor(n, r, m, lados = 7) {
    this.n = n;
    this.r = r;
    this.l = lados;
    const g = (this.g = new THREE.BufferGeometry()),
      I = [];
    this.P = new Float32Array((n + 1) * lados * 3);
    this.N = new Float32Array((n + 1) * lados * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3));
    for (let i = 0; i < n; i++)
      for (let k = 0; k < lados; k++) {
        const a = i * lados + k,
          b = i * lados + ((k + 1) % lados);
        I.push(a, b, a + lados, b, b + lados, a + lados);
      }
    g.setIndex(I);
    this.o = new THREE.Mesh(g, m);
    this.o.frustumCulled = false;
  }
  pon(f) {
    const a = V(),
      b = V(),
      t = V(),
      u = V(),
      w = V();
    for (let i = 0; i <= this.n; i++) {
      f(i / this.n, a);
      f(Math.min(1, i / this.n + 0.01), b);
      f(Math.max(0, i / this.n - 0.01), t);
      t.subVectors(b, t).normalize();
      u.set(1, 0, 0).cross(t).normalize();
      w.crossVectors(t, u);
      const r = this.r(i / this.n);
      for (let k = 0; k < this.l; k++) {
        const c = Math.cos((k / this.l) * 6.2832),
          s = Math.sin((k / this.l) * 6.2832),
          q = (i * this.l + k) * 3;
        for (let e = 0; e < 3; e++) {
          const n = u.getComponent(e) * c + w.getComponent(e) * s;
          this.N[q + e] = n;
          this.P[q + e] = a.getComponent(e) + n * r;
        }
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
const sombraGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5);
  s.bezierCurveTo(0.17, 0.4, 0.17, 0, 0.045, -0.3);
  s.lineTo(0.14, -0.5);
  s.lineTo(0, -0.42);
  s.lineTo(-0.14, -0.5);
  s.lineTo(-0.045, -0.3);
  s.bezierCurveTo(-0.17, 0, -0.17, 0.4, 0, 0.5);
  return new THREE.ShapeGeometry(s, 8).rotateX(Math.PI / 2);
})();

/** Prepara el juego. X trae lo que pone fun.js: { W, S, snd, el, on, FISH, svg, bolt, gana, logro, guarda, ocupa, libre, rapido } */
export function pesca(X) {
  const { W, S, snd, el, on, FISH, svg, bolt } = X;
  let mundo = null;
  const monta = () => {
    const g = new THREE.Group(),
      corcho = mat('#b98a5a', 0.9),
      mango = group(
        cyl(0.017, 0.019, 0.3, corcho, 0, -0.17, 0, 12),
        cyl(0.02, 0.02, 0.02, M.dark, 0, -0.19, 0, 12),
        cyl(0.0125, 0.0135, 0.16, M.dark, 0, 0.13, 0, 10),
        // carrete
        cyl(0.009, 0.009, 0.06, M.dark, 0, 0.09, 0.035, 8, 'z'),
        cyl(0.036, 0.036, 0.034, M.steel, 0, 0.09, 0.075, 18, 'x'),
        cyl(0.043, 0.043, 0.006, M.dark, 0.018, 0.09, 0.075, 18, 'x'),
        cyl(0.043, 0.043, 0.006, M.dark, -0.018, 0.09, 0.075, 18, 'x'),
      ),
      mani = group(cyl(0.005, 0.005, 0.05, M.steel, 0, 0, 0, 6), cyl(0.01, 0.01, 0.026, corcho, 0.012, 0.05, 0, 8, 'x'));
    mani.position.set(0.028, 0.09, 0.075);
    mango.add(mani);
    const vara = new Tubo(20, t => 0.0125 * (1 - t) + 0.0032, mat('#33588f', 0.35)),
      hilo = new Tubo(26, () => 0.0042, new THREE.MeshBasicMaterial({ color: '#f4f6f8' }), 3),
      boya = group(
        cyl(0.0, 0.075, 0.07, mat('#c7362c', 0.35), 0, 0.0, 0, 16),
        cyl(0.075, 0.0, 0.09, mat('#f6f3ea', 0.35), 0, -0.09, 0, 16),
        cyl(0.007, 0.007, 0.13, mat('#c7362c', 0.35), 0, 0.05, 0, 6),
      ),
      diana = torus(
        0.42,
        0.02,
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false }),
      ),
      ondas = Array.from({ length: 10 }, () => {
        const o = new THREE.Mesh(
          new THREE.RingGeometry(0.86, 1, 36).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({
            color: '#ffffff',
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        o.visible = false;
        o.e = 9;
        g.add(o);
        return o;
      });
    boya.scale.setScalar(1.35);
    g.add(mango, vara.o, hilo.o, boya, diana);
    return { g, mango, mani, vara, hilo, boya, diana, ondas };
  };

  return () => {
    if (!X.ocupa()) return;
    mundo ||= monta();
    // lo que se compra en el bazar
    const tiene = q => S().own.includes('pesca' + q),
      ALC = tiene('cebo') ? 8.5 : 5.2,
      AGU = tiene('hilo') ? 1.16 : 1,
      VEL = tiene('carrete') ? 1.35 : 1;
    const { g, mango, mani, vara, hilo, boya, diana, ondas } = mundo,
      me = W.me,
      H = W.hero,
      P = H.parts,
      cineAntes = W.cine;
    W.frozen = true;
    W.ride(null);
    document.body.classList.add('play', 'pescando');
    W.put2(PX, PZ - 0.75, 0);
    W.scene.add(g);
    const vistos = (W.life.sueltos?.() || []).filter(o => o.visible);
    vistos.forEach(o => (o.visible = false)); // cromos y monedas, fuera de la vista mientras se pesca
    const suelo = me.y,
      A = suelo + 1.02; // altura de las manos
    let vivo = true,
      fase = 'apunta',
      t = 0,
      rumbo = 0, // hacia dónde apunta la caña
      quiero = 0,
      fuerza = 0,
      sube = 1,
      pulsa = false,
      raton = null,
      pez = null,
      f = null,
      toques = 0,
      prox = 0,
      tension = 0.2,
      dist = 0,
      aguante = 1,
      tira = false,
      lado = 0,
      cambio = 0,
      flojo = 0,
      cimbreo = 0,
      vuelo = 0,
      temblor = 0,
      premio = null,
      reel = 0,
      last = performance.now();
    const b = V(PX, 0.03, PZ + 5),
      b0 = V(),
      punta = V(),
      mano = V(),
      cam = V(PX - 1.2, A + 1.6, PZ - 4),
      mira = V(PX, 0.4, PZ + 6),
      c1 = V(),
      c2 = V(),
      hondo = (x, z) => water(x, z) === 0 && ground(x, z) < -0.25;

    // ── sombras bajo el agua: el tamaño dice si es grande; las que no se mueven… a saber
    const faltan = FISH.filter(q => !S().fish[q.id]),
      elige = () => {
        const L =
            faltan.length && Math.random() < Math.min(0.7, 0.15 + (S().rep || 0) * 0.12)
              ? FISH.filter(q => !S().fish[q.id])
              : FISH,
          M = L.length ? L : FISH;
        let r = Math.random() * M.reduce((a, q) => a + q.w, 0);
        return M.find(q => (r -= q.w) < 0) || M[0];
      },
      sitio = () => {
        for (let k = 0; k < 60; k++) {
          const a = (Math.random() - 0.5) * 1.7,
            d = 5 + Math.random() * 10,
            x = PX + Math.sin(a) * d,
            z = PZ + Math.cos(a) * d;
          if (hondo(x, z)) return [x, z];
        }
        return [PX, PZ + 8];
      },
      sombras = Array.from({ length: 6 }, () => {
        const o = new THREE.Mesh(
          sombraGeo,
          new THREE.MeshBasicMaterial({
            color: '#0c2a36',
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        o.renderOrder = 2;
        g.add(o);
        return o;
      }),
      nace = o => {
        o.q = elige();
        const q = o.q;
        o.cm = Math.round(q.a + Math.pow(Math.random(), 1.3) * (q.b - q.a));
        o.p = PELEA[q.id];
        const [x, z] = sitio();
        o.position.set(x, 0.1, z);
        o.rotation.y = Math.random() * 6;
        o.scale.setScalar(clamp(0.45 + o.cm / 85, 0.45, 2.2));
        if (o.p.trasto) o.scale.set(0.8, 1, 0.55);
        o.meta = [x, z];
        o.susto = 0;
        o.va = 0;
        o.a = 0;
      };
    sombras.forEach(nace);
    if (!S().viajes?.pesco) {
      // la primera vez, una perca fácil y a tiro
      const o = sombras[0];
      o.q = FISH.find(q => q.id === 'perca');
      o.p = PELEA.perca;
      o.cm = 21;
      o.position.set(PX + 0.6, 0.1, PZ + 7);
      o.meta = [PX + 0.6, PZ + 7];
      o.scale.setScalar(0.7);
    }

    const h = el(
      `<div class="pes"><button class="x" aria-label="Dejar de pescar">×</button><div class="pd"><p class="st"></p><div class="lz"><i></i></div><div class="tn"><b class="lo">Flojo</b><b class="hi">Se parte</b><span class="ok"></span><i></i></div><div class="tx"><span class="ds"></span><span class="fl"></span><span class="ag"><em></em></span></div></div></div>`,
    );
    (document.querySelector('#ui') || document.body).append(h);
    const q$ = s => h.querySelector(s),
      st = q$('.st'),
      say = x => {
        if (st._x !== x) st.innerHTML = st._x = x;
      },
      modo = m => (h.dataset.m = m),
      tactil = matchMedia('(pointer:coarse)').matches,
      onda = (x, z, r = 1, y = 0.05) => {
        const o = ondas.find(q => q.e > 1) || ondas[0];
        o.e = 0;
        o.R = r;
        o.position.set(x, y, z);
        o.visible = true;
      },
      salpica = (n = 6) => W.life.burst?.(b.x, 0.1, b.z, '#dff3ff', n);
    const apunta = txt => {
      fase = 'apunta';
      t = fuerza = 0;
      pez = null;
      modo('apunta');
      say(
        txt ||
          (tactil
            ? 'Desliza para apuntar. <b>Mantén el dedo</b> y suelta para lanzar <b>cerca de una sombra</b>, pero no encima.'
            : 'Apunta con el ratón o con A y D. <b>Mantén pulsado</b> y suelta para lanzar <b>cerca de una sombra</b>, pero no encima.'),
      );
    };
    const pierde = txt => {
      snd.play.splash(0.6);
      onda(b.x, b.z, 1.4);
      if (pez) {
        pez.susto = 5;
        pez.va = 0;
        const o = pez;
        setTimeout(() => vivo && nace(o), 2600);
      }
      apunta(txt + ' Lanza otra vez.');
    };
    const abajo = () => {
      if (!vivo || pulsa) return;
      pulsa = true;
      if (fase === 'apunta' && t > 0.25) {
        fase = 'carga';
        fuerza = 0;
        sube = 1;
        modo('carga');
      } else if (fase === 'espera' && t > 0.4) {
        if (pez?.pica > 0) {
          clava();
        } else if (pez?.va === 2) {
          pierde('Era solo un toque: hay que esperar a que la boya <b>se hunda</b>.');
        } else apunta('Has recogido.');
      } else if (fase === 'premio' && t > 0.9) otra();
    };
    const arriba = () => {
      if (!pulsa) return;
      pulsa = false;
      if (fase === 'carga') lanza();
    };
    const lanza = () => {
      const d = 4.2 + fuerza * 11.5;
      fase = 'vuelo';
      modo('nada');
      vuelo = 0;
      b0.copy(punta);
      b.set(PX + Math.sin(rumbo) * d, 0.03, PZ + Math.cos(rumbo) * d);
      cimbreo = -0.8;
      snd.play.jump?.();
      say('');
    };
    const clava = () => {
      f = pez.q;
      fase = 'pelea';
      modo('pelea');
      // al notar el anzuelo, sale disparado
      dist = Math.hypot(b.x - PX, b.z - PZ) + pez.p.f * 1.6;
      tension = 0.35;
      aguante = 1;
      tira = !pez.p.trasto;
      cambio = 1.2;
      lado = Math.random() < 0.5 ? -1 : 1;
      flojo = t = 0;
      cimbreo = 0.8;
      temblor = 0.25;
      snd.play.splash(1);
      snd.play.reel();
      salpica(12);
      onda(b.x, b.z, 2);
    };
    const saca = () => {
      const s = S(),
        cm = pez.cm,
        nueva = !s.fish[f.id],
        rec = cm > (s.fish[f.id] || 0);
      if (rec) s.fish[f.id] = cm;
      s.rep = nueva ? 0 : (s.rep || 0) + 1;
      (s.viajes ||= {}).pesco = 1;
      const g1 = nueva ? 512 : 64 + (rec ? 64 : 0);
      X.gana(g1);
      snd.play.ok();
      fase = 'premio';
      modo('premio');
      t = 0;
      premio = captura(f.id, cm);
      premio.traverse(o => (o.castShadow = true));
      W.scene.add(premio);
      say(
        `<span class="ct">${nueva ? '<em>¡Nueva en tu lista!</em>' : rec ? '<em>¡Es tu récord!</em>' : ''}<b class="nm">${f.n}</b><span class="cm">${cm} cm</span></span><span>${f.t}</span><span class="pr">+${bytes(g1)} ${bolt} · ${Object.keys(s.fish).length} de ${FISH.length}</span><small>${tactil ? 'Toca' : 'Pulsa'} para seguir pescando</small>`,
      );
      X.logro('pez');
      if (f.id === 'anguila') X.logro('anguila');
      if (Object.keys(s.fish).length >= FISH.length) X.logro('peces');
      X.guarda();
    };
    const otra = () => {
      if (premio) W.scene.remove(premio);
      premio = null;
      nace(pez);
      onda(PX + 0.8, PZ + 1.2, 1.2);
      snd.play.splash(0.6);
      apunta(f && PELEA[f.id].trasto ? 'Eso no vuelve al agua. A por otra.' : 'De vuelta al agua. A por otra.');
    };

    // ── mandos: ratón, dedo o teclado
    const lienzo = document.querySelector('#gl'),
      mv = e => (raton = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1)),
      pd = e => {
        if (e.target.closest?.('.x')) return;
        e.preventDefault();
        mv(e);
        abajo();
      },
      K = new Set(),
      kd = e => {
        const k = e.key.toLowerCase();
        if (k === 'escape') return quit();
        if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) {
          K.add(k);
          raton = null;
        }
        if ((k === ' ' || k === 'e') && !e.repeat) abajo();
        if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
      },
      ku = e => {
        const k = e.key.toLowerCase();
        K.delete(k);
        if (k === ' ' || k === 'e') arriba();
      };
    lienzo.addEventListener('pointerdown', pd);
    h.addEventListener('pointerdown', pd);
    addEventListener('pointermove', mv);
    addEventListener('pointerup', arriba);
    addEventListener('pointercancel', arriba);
    addEventListener('keydown', kd);
    addEventListener('keyup', ku);
    const quit = () => {
      if (!vivo) return;
      vivo = false;
      W.cine = cineAntes || null;
      if (premio) W.scene.remove(premio);
      for (const o of sombras) {
        g.remove(o);
        o.material.dispose();
      }
      W.scene.remove(g);
      vistos.forEach(o => (o.visible = true));
      h.remove();
      W.frozen = false;
      W.put2(PX, PZ - 0.75, 0);
      for (const k of ['A', 'B']) P[k].dobla = null;
      document.body.classList.remove('play', 'pescando');
      lienzo.removeEventListener('pointerdown', pd);
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', arriba);
      removeEventListener('pointercancel', arriba);
      removeEventListener('keydown', kd);
      removeEventListener('keyup', ku);
      X.libre();
    };
    on(h, '.x', quit);

    // ── lo que pasa en cada momento
    const nada = dt => {
      for (const o of sombras) {
        const m = o.material;
        o.susto = Math.max(0, o.susto - dt);
        const visto = o === pez && (fase === 'pelea' || fase === 'premio') ? 0 : o.susto > 3 ? 0 : 0.5;
        m.opacity = lerp(m.opacity, visto, 1 - Math.exp(-dt * 2.5));
        if (o.p.trasto || (o === pez && fase !== 'espera')) continue;
        let [tx, tz] = o.meta,
          v = 0.35 * (0.6 + o.p.v);
        if (o.va) {
          tx = b.x;
          tz = b.z;
          v = o.va === 2 ? 0 : 0.8 + o.p.v * 0.8;
        }
        if (o.susto > 0) v = 3.2;
        const dx = tx - o.position.x,
          dz = tz - o.position.z,
          d = Math.hypot(dx, dz);
        if (!o.va && d < 0.4) o.meta = sitio();
        const ya = Math.atan2(dx, dz) + (o.susto > 0 && !o.va ? 0 : 0),
          e = Math.atan2(Math.sin(ya - o.rotation.y), Math.cos(ya - o.rotation.y));
        o.rotation.y += clamp(e, -1, 1) * dt * (o.va || o.susto ? 4 : 1.4);
        const L = o.scale.x * 0.55;
        if (o.va === 1 && d < L + 0.12) {
          o.va = 2;
          pez = o;
          toques = o.p.toques[0] + Math.floor(Math.random() * (o.p.toques[1] - o.p.toques[0] + 1));
          prox = 0.5 + Math.random() * 0.8;
          o.pica = 0;
        }
        const nx = o.position.x + Math.sin(o.rotation.y) * v * dt,
          nz = o.position.z + Math.cos(o.rotation.y) * v * dt;
        if (hondo(nx, nz)) {
          o.position.x = nx;
          o.position.z = nz;
        } else o.meta = sitio();
        o.rotation.z = 0;
        o.a += dt * (3 + v * 6);
        o.scale.x = o.scale.y * (1 + Math.sin(o.a) * 0.07);
      }
    };
    const step = dt => {
      t += dt;
      nada(dt);
      const kx = (K.has('d') || K.has('arrowright') ? 1 : 0) - (K.has('a') || K.has('arrowleft') ? 1 : 0);
      // la cámara mira a +z, así que la derecha de la pantalla es −x
      if (raton !== null) quiero = -raton;
      else if (fase === 'pelea') quiero = lerp(quiero, -kx, 1 - Math.exp(-dt * 9));
      else quiero = clamp(quiero - kx * dt * 0.9, -1, 1);
      if (fase === 'apunta' || fase === 'carga') rumbo = lerp(rumbo, quiero * 0.86, 1 - Math.exp(-dt * 9));
      if (fase === 'carga') {
        fuerza += sube * dt * 0.75;
        if (fuerza >= 1) sube = -1;
        if (fuerza <= 0 && sube < 0) sube = 1;
        fuerza = clamp(fuerza);
        cimbreo = lerp(cimbreo, -0.25 - fuerza * 0.3, 1 - Math.exp(-dt * 8));
        q$('.lz i').style.width = fuerza * 100 + '%';
      }
      if (fase === 'vuelo') {
        vuelo += dt / 0.75;
        if (vuelo >= 1) {
          if (!hondo(b.x, b.z)) return apunta('Ahí no cubre. Prueba hacia el centro del lago.');
          fase = 'espera';
          t = 0;
          modo('espera');
          snd.play.splash(0.45);
          onda(b.x, b.z, 1);
          salpica(5);
          // quien esté cerca se acerca; a quien le cae encima, se asusta
          let mejor = null,
            md = ALC;
          for (const o of sombras) {
            const d = Math.hypot(o.position.x - b.x, o.position.z - b.z);
            if (o.p.trasto) {
              if (d < 0.95) mejor = ((md = 0), o);
              continue;
            }
            if (d < 0.55) {
              o.susto = 4;
              o.meta = sitio();
            } else if (d < md && o.susto <= 0) {
              md = d;
              mejor = o;
            }
          }
          if (mejor?.p.trasto) {
            pez = mejor;
            pez.va = 2;
            toques = 0;
            prox = 1.4;
            pez.pica = 0;
          } else if (mejor) {
            mejor.va = 1;
          }
          say(
            mejor ? 'Silencio… Se acerca algo.' : 'Aquí no hay nadie. Pulsa para recoger y lanza <b>más cerca de una sombra</b>.',
          );
          fase = 'espera';
        }
      }
      if (fase === 'espera' && pez?.va === 2) {
        prox -= dt;
        if (pez.pica > 0) {
          pez.pica -= dt;
          if (pez.pica <= 0) {
            pez.pica = 0;
            pierde('Se ha llevado el cebo.');
          }
        } else if (prox <= 0) {
          if (toques-- > 0) {
            prox = 0.7 + Math.random() * 1.1;
            pez.toque = 0.28;
            snd.play.splash(0.15);
            onda(b.x, b.z, 0.45);
            say('Un toque… <b>Todavía no.</b>');
          } else {
            pez.pica = 1.05;
            snd.play.splash(0.9);
            onda(b.x, b.z, 1.5);
            salpica(8);
            say(`<b class="big">¡AHORA!</b>${tactil ? 'Toca' : 'Pulsa'} para clavar el anzuelo`);
          }
        }
        if (pez) pez.toque = Math.max(0, (pez.toque || 0) - dt);
      }
      if (fase === 'pelea') {
        const p = pez.p;
        cambio -= dt;
        if (cambio <= 0 && !p.trasto) {
          tira = !tira || (aguante > 0.6 && Math.random() < 0.3);
          if (tira) {
            lado = Math.random() < 0.5 ? -1 : 1;
            snd.play.splash(0.5);
            onda(b.x, b.z, 1.2);
            salpica(5);
          }
          cambio = (tira ? p.t * (0.5 + aguante * 0.7) : 1.1 + (1 - aguante) * 1.6) * (0.75 + Math.random() * 0.5);
        }
        // contra = 1 si la caña va al lado contrario del pez
        const F = p.f * (0.45 + 0.55 * aguante),
          contra = tira ? clamp(-lado * quiero * 1.4, -1, 1) : 0,
          meta = clamp(
            0.2 +
              (tira ? F * (0.34 - 0.2 * contra) : 0) +
              (pulsa ? 0.2 + (tira ? F * (0.42 - 0.2 * contra) : 0) : p.trasto ? -0.02 : -0.13) +
              (p.trasto && pulsa ? 0.12 : 0),
            0,
            1.25,
          );
        tension = lerp(tension, meta / AGU, 1 - Math.exp(-dt * 2.3));
        dist +=
          (pulsa
            ? -(p.trasto ? 1.5 : 1.05 * VEL - (tira ? F * (1.5 - contra * 0.55) : 0))
            : tira
              ? F * (1.7 - contra * 0.8)
              : 0) * dt;
        aguante = clamp(aguante - (dt * (0.012 + tension * 0.05 + Math.max(0, contra) * 0.05)) / p.a);
        // el pez arrastra la boya hacia su lado
        const an = Math.atan2(b.x - PX, b.z - PZ),
          na = clamp(an + (tira ? lado * F * 0.3 * dt : 0) - an * dt * 0.12, -0.95, 0.95),
          r = Math.max(0.8, dist);
        b.set(PX + Math.sin(na) * r, 0.0, PZ + Math.cos(na) * r);
        if (tira && Math.random() < dt * 5) onda(b.x, b.z, 0.7);
        if (tira && Math.random() < dt * 3) salpica(2);
        if (pulsa && Math.random() < dt * 11) snd.play.reel();
        if (pulsa) reel += dt * 13;
        flojo = tension < 0.075 ? flojo + dt : Math.max(0, flojo - dt * 2);
        temblor = tension > 0.8 ? (tension - 0.8) * 0.5 : temblor * 0.9;
        q$('.tn i').style.left = clamp(tension) * 100 + '%';
        h.classList.toggle('rojo', tension > 0.82);
        h.classList.toggle('azul', tension < 0.12);
        q$('.ds').textContent = `A ${Math.max(1, Math.round(dist))} m`;
        q$('.ag em').style.width = aguante * 100 + '%';
        q$('.fl').textContent = !tira ? '' : lado > 0 ? 'Tira a la izquierda ◀' : '▶ Tira a la derecha';
        say(
          p.trasto
            ? 'Pesa, pero no se mueve. <b>Mantén pulsado</b> para recoger.'
            : tension > 0.82
              ? '<b class="mal">¡Suelta, que se parte!</b>'
              : tira
                ? `Tira hacia la ${lado > 0 ? 'izquierda' : 'derecha'}: <b>lleva la caña a la ${lado > 0 ? 'derecha' : 'izquierda'}</b> y recoge con tiento.`
                : 'Descansa. <b>¡Recoge ahora!</b>',
        );
        if (tension >= 0.995) {
          snd.play.no?.();
          return pierde('¡Chas! Se ha partido el hilo. Cuando el pez tira, <b>afloja</b>.');
        }
        if (flojo > 1.6) return pierde('El hilo iba flojo y se ha soltado.');
        if (dist > LEJOS) return pierde('Se ha llevado todo el hilo. Lleva la caña <b>al lado contrario</b> para frenarlo.');
        if (dist < 1.15) return saca();
      }
    };
    // ── dibujar: brazos, caña, hilo, boya y cámara
    const dibuja = dt => {
      const T = W.t,
        pel = fase === 'pelea',
        giro = pel ? quiero * 0.75 : rumbo;
      cimbreo = lerp(
        cimbreo,
        pel ? 0.25 + tension * 1.05 : fase === 'espera' && pez?.pica > 0 ? 0.35 : fase === 'carga' ? cimbreo : 0.06,
        1 - Math.exp(-dt * 7),
      );
      me.yaw = fase === 'premio' ? Math.PI : rumbo * 0.55 + (pel ? giro * 0.35 : 0);
      H.rotation.set(0, me.yaw, 0);
      H.position.set(PX, suelo, PZ - 0.75);
      P.tronco.rotation.set(pel ? -0.1 - tension * 0.12 : 0, 0, 0);
      mango.visible = vara.o.visible = hilo.o.visible = boya.visible = fase !== 'premio';
      if (fase === 'premio') {
        // enseña la captura
        const k = clamp(t * 2.2),
          e = 1 - Math.pow(1 - k, 3),
          an = clamp(premio.scale.x * 0.3, 0.07, 0.21), // las manos, a la medida de lo que sale
          yy = lerp(0.5, 0.79, e);
        for (const [u, s] of [
          [P.A, -1],
          [P.B, 1],
        ])
          alcanza(u, [s * an, yy, 0.25], true);
        premio.position.set(PX, suelo + (yy + 0.055) * 1.3 + Math.sin(T * 2) * 0.008, PZ - 0.75 - 0.36);
        premio.rotation.set(0, Math.PI / 2, 0);
        const movil = !PELEA[f.id].trasto;
        if (movil) premio.rotation.y += Math.sin(T * 9) * 0.05 * Math.max(0, 1 - t * 0.25);
        if (premio.cola) premio.cola.rotation.y = Math.sin(T * 13) * 0.35 * Math.max(0.15, 1 - t * 0.3);
        c1.set(PX - 0.55, suelo + 1.32, PZ - 3.35);
        c2.set(PX + (innerWidth > innerHeight ? -0.28 : 0), suelo + 1.02, PZ - 0.9);
      } else {
        // manos en el mango y caña que sale hacia arriba y adelante
        const s = Math.sin(giro),
          c = Math.cos(giro),
          alza =
            fase === 'vuelo'
              ? lerp(1.9, 0.75, clamp(vuelo * 3))
              : fase === 'carga'
                ? 1.15 + fuerza * 0.95
                : pel
                  ? 1.05 + tension * 0.12
                  : 0.72,
          ca = Math.cos(alza),
          sa = Math.sin(alza),
          D = V(s * ca, sa, c * ca);
        mano.set(PX + 0.02, suelo + 0.86 + (pel ? 0.06 : 0), PZ - 0.75 + 0.33);
        mango.position.copy(mano);
        mango.quaternion.setFromUnitVectors(V(0, 1, 0), D);
        mani.rotation.x = reel;
        const LV = 1.75,
          cae = V(b.x, b.y + 0.05, b.z)
            .sub(mano)
            .normalize()
            .sub(D)
            .multiplyScalar(0.5),
          Vt = (k, o) =>
            o
              .copy(mano)
              .addScaledVector(D, 0.2 + k * LV)
              .addScaledVector(cae, cimbreo * 0.95 * k * k * LV);
        vara.pon(Vt);
        Vt(1, punta);
        // boya
        if (fase === 'apunta' || fase === 'carga') {
          boya.position.copy(punta).add(V(Math.sin(T * 2.1) * 0.03, -0.55, Math.cos(T * 1.7) * 0.03));
        } else if (fase === 'vuelo') {
          const k = clamp(vuelo);
          boya.position.lerpVectors(b0, b, k);
          boya.position.y += Math.sin(k * Math.PI) * 2.3;
        } else {
          const hun = pel
            ? -0.16
            : pez?.pica > 0
              ? -0.2 + Math.sin(T * 26) * 0.04
              : pez?.toque > 0
                ? -0.07
                : 0.02 + Math.sin(T * 2) * 0.018;
          boya.position.set(b.x, lerp(boya.position.y, hun, 1 - Math.exp(-dt * 16)), b.z);
          boya.rotation.set(Math.sin(T * 1.6) * 0.1, 0, pel ? 0.5 * lado : Math.sin(T * 1.3) * 0.1);
        }
        const fin = boya.position,
          comba = pel ? (1 - clamp(tension * 1.6)) * 0.5 : fase === 'espera' ? 0.75 : fase === 'vuelo' ? 0.3 : 0;
        hilo.pon((k, o) => {
          o.lerpVectors(punta, fin, k);
          o.y -= Math.sin(k * Math.PI) * comba * Math.min(1, punta.distanceTo(fin) / 6);
          if (o.y < 0.03 && k < 0.97) o.y = 0.03;
          if (pel && tension > 0.55) o.x += Math.sin(T * 90 + k * 30) * 0.006;
        });
        // las dos manos, una en el mango y otra en el carrete
        const loc = (x, y, z) => {
          const v = V(x, y, z)
            .sub(H.position)
            .applyAxisAngle(V(0, 1, 0), -me.yaw)
            .multiplyScalar(1 / 1.3);
          return [v.x, v.y, v.z];
        };
        const m1 = mano.clone().addScaledVector(D, -0.05),
          m2 = mano.clone().addScaledVector(D, 0.1);
        alcanza(P.B, loc(m1.x + 0.02, m1.y - 0.03, m1.z - 0.02), true);
        const gira = pulsa && pel ? reel : 0;
        alcanza(P.A, loc(m2.x - 0.05, m2.y - 0.03 + Math.sin(gira) * 0.025, m2.z + 0.01 + Math.cos(gira) * 0.02), true);
        // cámara por detrás del hombro, siguiendo la boya
        const lejos = fase === 'apunta' || fase === 'carga' ? 7.5 : Math.hypot(b.x - PX, b.z - PZ),
          gx = fase === 'apunta' || fase === 'carga' ? Math.sin(rumbo) * 6 : b.x - PX,
          cerca = pel ? 0.45 : fase === 'espera' ? 0.3 : 0;
        c1.set(PX + 1.5 - gx * 0.1, suelo + 3.35 - cerca * 1.1, PZ - 3.6 + cerca * 1.5);
        c2.set(PX + 0.35 + gx * 0.5, 0.2, PZ + clamp(lejos * 0.5, 2.2, 4.6));
        if (innerWidth < innerHeight) c1.z -= 1.4;
      }
      const k = 1 - Math.exp(-dt * (fase === 'premio' ? 4.5 : 2.6));
      cam.lerp(c1, k);
      mira.lerp(c2, k);
      diana.visible = fase === 'apunta' || fase === 'carga';
      if (diana.visible) {
        const d = 4.2 + (fase === 'carga' ? fuerza : 0.0) * 11.5;
        diana.position.set(PX + Math.sin(rumbo) * d, 0.06, PZ + Math.cos(rumbo) * d);
        diana.material.opacity = fase === 'carga' ? 0.95 : 0.35;
      }
      for (const o of ondas) {
        if (o.e > 1) {
          o.visible = false;
          continue;
        }
        o.e += dt * 0.9;
        o.scale.setScalar(0.15 + o.e * o.R);
        o.material.opacity = 0.5 * Math.max(0, 1 - o.e);
      }
    };
    W.cine = (cc, tg, dt = 0.016) => {
      if (!vivo) return;
      const d = Math.min(0.05, dt || 0.016);
      dibuja(d);
      cc.copy(cam);
      if (temblor > 0.01) {
        cc.x += (Math.random() - 0.5) * temblor * 0.08;
        cc.y += (Math.random() - 0.5) * temblor * 0.08;
      }
      temblor *= 0.94;
      tg.copy(mira);
    };
    W.pasoExtra = dt => vivo && step(Math.min(0.05, dt));
    void last;
    apunta();
    X.prueba?.({
      get e() {
        return { fase, dist, tension, aguante, tira, lado, quiero, pica: pez?.pica || 0, q: pez?.q?.id, sombras, b, vivo };
      },
      abajo,
      arriba,
      quit,
      // para las pruebas: pelear directamente con alguien
      pon: id => {
        pez = sombras[0];
        pez.q = FISH.find(q => q.id === id);
        pez.p = PELEA[id];
        pez.cm = pez.q.a;
        b.set(PX, 0, PZ + 8);
        clava();
      },
      rumbo: v => {
        raton = v;
      },
    });
  };
}
