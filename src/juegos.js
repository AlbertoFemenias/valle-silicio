// Los juegos de la historia. Se juegan dentro del pueblo, una vez es obligatorio y la marca da igual. Cada uno devuelve su marca, o null si se deja a medias antes de empezar.
import * as THREE from 'three';
import * as MD from './models.js';
import { ground } from './terrain.js';
import { clamp } from './util.js';
import { box, rbox, sphere } from './build3d.js';
import { mat } from './kit3d.js';

export function makeJuegos(X) {
  const { $, el, on, snd, world: W, toast } = X;
  let tick = null;
  /** Prepara la pantalla de un juego y devuelve el final. */
  const abre = (html, d) => {
    X.busy('juego');
    document.body.classList.add('play');
    $('#toast')?.remove();
    const h = el(html);
    return {
      h,
      fin(v, listo) {
        tick = null;
        d?.();
        h.remove();
        document.body.classList.remove('play');
        X.busy(null);
        listo(v);
      },
    };
  };
  const J = {};
  // ───── fuga de gallinas ─────
  /** Ocho gallinas, un gallinero y prisa ninguna. Se arrean: huyen de ti, así que hay que ponerse detrás. O cogerlas, si eres rápido. */
  J.gallinas = () =>
    new Promise(listo => {
      const { G, H, puerta, dentro } = W.gallinero,
        A = abre(
          '<div class="race"><b class="tm">0</b><span class="ck">0/8 dentro</span><button class="btn sec q">Dejarlo</button></div>',
          () => {
            W.pastor = null;
            H.forEach(g => {
              g.libre = false;
              g.salto = 0;
              if (Math.hypot(g.x - G.x, g.z - G.z) > G.r - 0.5) {
                g.x = G.x;
                g.z = G.z + 0.3;
              }
            });
          },
        ),
        base = puerta.rotation.y;
      W.pastor = true;
      W.frozen = false;
      W.put2(G.x + 2.5, G.z + 5.6, Math.PI * 1.1);
      W.cy = Math.PI * 1.1;
      let t = 0,
        n = 0;
      H.forEach((g, i) => {
        const a = (i / 8) * 6.283,
          r = 6 + (i % 3) * 2;
        g.libre = true;
        for (let k = 0; k < 12; k++) {
          g.x = G.x + Math.cos(a + k * 0.5) * r;
          g.z = G.z + Math.sin(a + k * 0.5) * r;
          if (libre(g.x, g.z)) break;
        }
        g.v = 1;
        g.a = a;
      });
      toast('Tócalas y Tino las mete. Huyen de ti: rodéalas y corre con Mayús.', 'walter', false, 6000);
      on(A.h, '.q', () => A.fin(Math.max(1, Math.round(t)), listo));
      tick = dt => {
        t += dt;
        const m = W.me;
        for (const g of H) {
          if (!g.libre) {
            if (g.vuelo > 0) {
              g.vuelo -= dt * 1.2;
              const k = 1 - Math.max(0, g.vuelo);
              g.x = g.x0 + (G.x - g.x0) * k;
              g.z = g.z0 + (G.z - g.z0) * k;
              g.salto = Math.sin(k * Math.PI) * 2.6;
              g.v = 3;
              if (g.vuelo <= 0) g.salto = 0;
            } else dentro(g, dt);
            continue;
          }
          const dx = g.x - m.x,
            dz = g.z - m.z,
            d = Math.hypot(dx, dz);
          if (d < 1.15) {
            g.libre = false;
            g.vuelo = 1;
            g.x0 = g.x;
            g.z0 = g.z;
            n++;
            snd.play.gallina();
            A.h.querySelector('.ck').textContent = `${n}/8 dentro`;
            if (n === 8) {
              snd.play.win();
              setTimeout(() => A.fin(Math.max(1, Math.round(t)), listo), X.fast() ? 0 : 1300);
            }
            continue;
          }
          g.t -= dt;
          if (d < 4.2) {
            if (g.v < 2) snd.play.gallina();
            g.v = 4.4;
            g.a += wrap(Math.atan2(dx, dz) + Math.sin(t * 3 + g.x) * 0.7 - g.a) * Math.min(1, dt * 7);
          } else if (g.t < 0) {
            g.t = 0.8 + Math.random() * 2;
            g.v = Math.random() < 0.4 ? 0 : 0.9;
            g.a += (Math.random() - 0.5) * 2;
          }
          // no se van lejos: a la vuelta de la esquina
          if (Math.hypot(g.x - G.x, g.z - G.z) > 13) g.a += wrap(Math.atan2(G.x - g.x, G.z - g.z) - g.a) * Math.min(1, dt * 6);
          const nx = g.x + Math.sin(g.a) * g.v * dt,
            nz = g.z + Math.cos(g.a) * g.v * dt;
          if (libre(nx, nz)) {
            g.x = nx;
            g.z = nz;
          } else g.a += 1.8 * dt * 8;
        }
        puerta.rotation.y = base;
        A.h.querySelector('.tm').textContent = Math.floor(t);
      };
    });
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
    libre = (x, z) => {
      const { G } = W.gallinero;
      if (Math.hypot(x - G.x, z - G.z) < G.r + 0.35) return false;
      const y = ground(x, z);
      if (Math.abs(y - ground(G.x, G.z)) > 2.2) return false;
      for (const b of W.BOX) {
        const dx = x - b.x,
          dz = z - b.z;
        if (y < b.top && Math.abs(dx * b.c - dz * b.s) < b.hw + 0.3 && Math.abs(dx * b.s + dz * b.c) < b.hd + 0.3) return false;
      }
      return !W.CIR.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + 0.2);
    };
  // ───── bolas de nieve ─────
  /** Cuarenta segundos. Asoman detrás de los parapetos: se apunta con el ratón y se lanza con un clic. Cuando te tiran, te apartas con A y D. */
  J.nieve = () =>
    new Promise(listo => {
      const O = { x: -24, z: 67.8 }, // el campo de fútbol: llano y sin nada en medio
        y0 = ground(O.x, O.z),
        gr = new THREE.Group(),
        nv = mat('#eef3f8', 0.95),
        ids = ['v2', 'v5', 'v6', 'w3', 'v7', 'v3'],
        K = [],
        bolas = [],
        noche = W.nightT;
      for (let i = 0; i < 6; i++) {
        const fila = i % 2,
          px = -6.2 + i * 2.5,
          pz = -4.4 - fila * 2.3,
          p = rbox(1.7, 0.95, 0.6, nv, px, 0, pz, 0.14),
          n = MD.person(ids[i]);
        n.scale.setScalar(0.92);
        n.position.set(px, -1.4, pz - 0.55);
        gr.add(p, rbox(1.2, 0.3, 0.5, nv, px + 0.1, 0.92, pz, 0.12), n);
        K.push({ n, x: px, z: pz - 0.55, y: -1.4, arriba: 0, t: 0.6 + i * 0.5, tira: 0, ko: 0 });
      }
      gr.add(box(17, 0.04, 14, nv, 0.05, 0.005, -2));
      gr.position.set(O.x, y0, O.z);
      gr.traverse(o => {
        o.castShadow = o.receiveShadow = o.isMesh;
      });
      W.scene.add(gr);
      const bola = () => {
          const b = sphere(0.13, nv, 0, 0, 0, 10);
          b.castShadow = true;
          gr.add(b);
          return b;
        },
        A = abre(
          '<div class="nieve"><div class="race"><b class="tm">40</b><span class="ck">0 aciertos</span><button class="btn sec q">Dejarlo</button></div><div class="cruz"></div><div class="copo"></div></div>',
          () => {
            W.scene.remove(gr);
            gr.traverse(o => o.isMesh && !o.material.userData.own && o.geometry.dispose());
            Object.assign(W.bp, bal);
            W.life.si.visible = true;
            W.cine = null;
            W.walk = true;
            W.hero.visible = true;
            W.time(noche);
            removeEventListener('pointermove', mv);
            gl.removeEventListener('pointerdown', dn);
          },
        ),
        gl = $('#gl'),
        cz = A.h.querySelector('.cruz'),
        rc = new THREE.Raycaster(),
        v = new THREE.Vector3();
      let t = 40,
        n = 0,
        yo = 0,
        mx = innerWidth / 2,
        my = innerHeight / 2,
        cad = 0,
        acabado = false;
      const mv = e => {
          mx = e.clientX;
          my = e.clientY;
          cz.style.left = mx + 'px';
          cz.style.top = my + 'px';
        },
        dn = () => {
          if (cad > 0 || acabado) return;
          cad = 0.28;
          rc.setFromCamera({ x: (mx / innerWidth) * 2 - 1, y: 1 - (my / innerHeight) * 2 }, W.camera);
          // cae donde apuntas: en el plano de los parapetos
          const o = rc.ray.origin,
            d = rc.ray.direction,
            k = (O.z - 5.6 - o.z) / d.z,
            p = o.clone().addScaledVector(d, k).sub(gr.position),
            b = bola();
          b.a = new THREE.Vector3(yo + 0.4, 1.35, 4.6);
          b.b = p;
          b.k = 0;
          b.mia = true;
          bolas.push(b);
          snd.play.jump();
        };
      toast('Apunta con el ratón y lanza con un clic. Con A y D te apartas.', 'pascual', false, 6000);
      mv({ clientX: mx, clientY: my });
      addEventListener('pointermove', mv);
      gl.addEventListener('pointerdown', dn);
      const bal = { x: W.bp.x, z: W.bp.z };
      W.bp.z = O.z + 12; // el balón y los bytes sueltos, fuera de la vista
      W.life.si.visible = false;
      W.walk = false;
      W.look(null);
      W.side = 0;
      W.time(0.12);
      W.hero.visible = false;
      W.cine = (c, tg) => {
        c.set(O.x + yo, y0 + 1.75, O.z + 5.4);
        tg.set(O.x + yo * 0.6, y0 + 1.05, O.z - 5);
      };
      const plof = (p, g) => {
        for (let i = 0; i < 5; i++) {
          const b = bola();
          b.scale.setScalar(0.4);
          b.position.copy(p);
          b.vel = v.set((Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3).clone();
          b.vida = 0.5;
          bolas.push(b);
        }
        snd.play[g ? 'bonk' : 'step']();
      };
      on(A.h, '.q', () => A.fin(n, listo));
      tick = dt => {
        if (acabado) return;
        t -= dt;
        cad -= dt;
        const T = W.keys;
        yo = clamp(
          yo + ((T.has('d') || T.has('arrowright') ? 1 : 0) - (T.has('a') || T.has('arrowleft') ? 1 : 0)) * dt * 5.2,
          -5,
          5,
        );
        for (const k of K) {
          k.t -= dt;
          k.ko -= dt;
          if (k.arriba && (k.t < 0 || k.ko > 0)) {
            k.arriba = 0;
            k.t = 0.8 + Math.random() * 1.8;
          } else if (!k.arriba && k.t < 0) {
            k.arriba = 1;
            k.t = 1.1 + Math.random() * 0.9;
            k.tira = Math.random() < 0.45 ? 0.55 : 0;
          }
          if (k.arriba && k.tira > 0 && (k.tira -= dt) <= 0) {
            const b = bola();
            b.a = new THREE.Vector3(k.x, 1.3, k.z + 0.4);
            b.b = new THREE.Vector3(yo, 1.55, 5.2);
            b.k = 0;
            bolas.push(b);
          }
          k.y += ((k.arriba ? 0 : -1.5) - k.y) * Math.min(1, dt * 11);
          k.n.position.y = k.y;
          k.n.limbs.B.rotation.x = k.arriba && k.tira > 0 ? -2.7 : -0.3;
          k.n.limbs.A.rotation.x = k.ko > -0.5 && k.ko < 0.6 ? -2.6 : -0.4;
        }
        for (let i = bolas.length - 1; i >= 0; i--) {
          const b = bolas[i];
          let fuera = false;
          if (b.vel) {
            b.vel.y -= 9 * dt;
            b.position.addScaledVector(b.vel, dt);
            fuera = (b.vida -= dt) < 0;
          } else {
            b.k += dt / (b.mia ? 0.42 : 1.05);
            b.position.lerpVectors(b.a, b.b, b.k);
            b.position.y += Math.sin(Math.min(1, b.k) * Math.PI) * (b.mia ? 0.35 : 1);
            if (b.mia && b.k > 0.86) {
              const h = K.find(
                q => q.y > -0.7 && q.ko < 0 && Math.abs(q.x - b.position.x) < 0.48 && b.position.y > 0.7 && b.position.y < 2.1,
              );
              if (h || b.k >= 1) {
                fuera = true;
                if (h) {
                  h.ko = 0.6;
                  n++;
                  A.h.querySelector('.ck').textContent = n === 1 ? '1 acierto' : n + ' aciertos';
                }
                plof(b.position, h);
              }
            } else if (!b.mia && b.k >= 1) {
              fuera = true;
              if (Math.abs(b.b.x - yo) < 0.8) {
                const c = A.h.querySelector('.copo');
                c.classList.remove('go');
                void c.offsetWidth;
                c.classList.add('go');
                snd.play.splash(0.6);
              }
            }
          }
          if (fuera) {
            gr.remove(b);
            b.geometry.dispose();
            bolas.splice(i, 1);
          }
        }
        A.h.querySelector('.tm').textContent = Math.max(0, Math.ceil(t));
        if (t <= 0) {
          acabado = true;
          snd.play.crowd();
          setTimeout(() => A.fin(n, listo), X.fast() ? 0 : 1200);
        }
      };
      J._nieve = {
        K,
        dispara: dn,
        mv,
        gr,
        get n() {
          return n;
        },
      };
    });
  // ───── la recreativa de Lino ─────
  J.arcade = () => new Promise(listo => X.arcade(listo));
  J.tick = dt => tick?.(dt);
  J.despues = {
    gallinas: s => [
      ['walter', `${s} segundos. Yo tardé tres minutos y una siesta.`],
      ['walter', 'El robot pide perdón. Bueno, pita. Yo creo que es perdón.'],
      ['walter', 'Toma, el monopatín de cuando yo era joven. Las ruedas son nuevas. El resto, no.'],
      ['narr', 'Tienes un monopatín. Se saca y se guarda con la tecla B.'],
    ],
    nieve: n => [
      [
        'pascual',
        n >= 20
          ? `${n} aciertos. Y ellos entrenan. Enhorabuena, supongo.`
          : `${n} ${n === 1 ? 'acierto' : 'aciertos'}. Mi clase dice que vuelvas. Con más ropa.`,
      ],
      ['pascual', 'Dentro no hay ni un ordenador. Quince años pidiéndolos. Por eso salimos tanto al patio.'],
    ],
    arcade: n => [
      [
        'omar',
        n > 400
          ? '¡¿QUÉ?! ¡Me has ganado en directo! ¡Delante de los 23!'
          : `${Math.floor(n)}. Mi marca es 400. No te rías, que me la sé de memoria.`,
      ],
      ['omar', 'Oye, si algún día monto un ordenador para emitir, te llamo. Bueno, cuando ahorre.'],
    ],
  };
  return J;
}
