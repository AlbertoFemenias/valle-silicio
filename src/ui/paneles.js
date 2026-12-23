// Paneles de la mesa: lo que no se toca en 3D. Cada uno lee de lab y actúa con lab.act.
import { CATALOGO, FORMATOS } from '../catalogo.js';
import { choques, coste } from '../equipo.js';
import { calidad, lineaMemoria } from '../informe.js';
import { PEDIDO, TOPE } from '../capitulos/c1.js';
import { PREGUNTAS, ARREGLOS } from '../capitulos/c2.js';

const CLASE = { placa: 'Placa base', cpu: 'Procesador', memoria: 'Memoria', chasis: 'Caja', disipador: 'Disipador' };
/** Los datos de una ficha, tal y como vendrían en su caja. */
export function ficha(m, falta) {
  const d = CATALOGO[m];
  return {
    placa: () => [
      ['Zócalo', d.zocalo],
      ['Memoria', d.ofrece.A1.replace('DIMM-', '') + ' (DIMM)'],
      ['Formato', `${d.formato} · ${FORMATOS[d.formato].alto} × ${FORMATOS[d.formato].ancho} mm`],
    ],
    cpu: () => [
      ['Zócalo', d.encaja],
      ['TDP', d.tdp + ' W'],
    ],
    memoria: () => [
      ['Tipo', d.gen + (d.encaja.startsWith('SO') ? ' (SO-DIMM)' : ' (DIMM)')],
      ['Capacidad', d.gb + ' GB'],
      ['Velocidad', d.mts.toLocaleString('es-ES') + ' MT/s'],
    ],
    chasis: () => [
      ['Admite', d.formatos.join(', ')],
      ['Disipador hasta', d.maxDisipador + ' mm'],
    ],
    disipador: () => [
      ['Zócalos', d.zocalos.join(', ')],
      ['Altura', falta === m ? 'altura: no lo pone' : d.alto + ' mm'],
    ],
  }[d.clase]();
}
const QUE = {
  memoria: c => `La memoria es ${c.pide.split('-').at(-1)} y la placa pide ${c.hay.split('-').at(-1)}.`,
  formato: c => `La placa es ${c.pide} y la caja solo admite ${c.hay.join(', ')}.`,
  alto: c => `El disipador mide ${c.pide} mm y en la caja caben ${c.hay}.`,
  zocalo: c => `El procesador es ${c.pide} y la placa, ${c.hay}.`,
  anclaje: () => 'El disipador no se engancha a ese zócalo.',
};

export function paneles(U) {
  const { el, on, esc, snd } = U;
  let P = null;
  const quita = () => {
      P?.remove();
      P = null;
    },
    nuevo = (html, cls = '') => {
      quita();
      P = el(`<div id="panel" class="paper ${cls}">${html}</div>`);
      return P;
    };

  const F = {
    // ───── el pedido ─────
    albaran(B) {
      const linea = m =>
          `<b>${CATALOGO[m].nombre}</b><small>${ficha(m, 'disi-darkrock')
            .map(f => f[1])
            .join(' · ')}</small>`,
        pedido = PEDIDO.map(m => (m === 'ddr4-16' ? 'ddr5-16' : m));
      nuevo(
        `<span class="dymo k">Albarán n.º 1977</span><table class="alb0"><tr><th></th><th>Pedido</th><th>Recibido</th></tr>${PEDIDO.map((m, i) => `<tr><td>${CLASE[CATALOGO[m].clase]}</td><td>${linea(pedido[i])}</td><td>${linea(m)}</td></tr>`).join('')}</table>`,
        'ancho',
      );
    },
    choques(B) {
      let sel = null;
      const dib = () => {
        nuevo(
          `<span class="dymo k">Las cinco piezas</span><p class="nota">Pulsa dos fichas para compararlas. Choques encontrados: <b>${B.d.vistos.length} de 3</b></p><div class="fichas">${B.d.lista
            .map(
              m =>
                `<button data-m="${m}" class="${sel === m ? 'on' : ''}"><small>${CLASE[CATALOGO[m].clase]}</small><b>${CATALOGO[m].nombre}</b>${ficha(
                  m,
                )
                  .map(([a, b]) => `<span><i>${a}</i>${b}</span>`)
                  .join('')}</button>`,
            )
            .join('')}</div><div class="hall">${choques(B.d.lista)
            .filter(c => B.d.vistos.includes(c.que))
            .map(c => `<p>${esc(QUE[c.que](c))}</p>`)
            .join('')}</div>`,
          'ancho',
        );
        P.querySelectorAll('[data-m]').forEach(b =>
          on(b, null, () => {
            const m = b.dataset.m;
            if (!sel) sel = m;
            else if (sel === m) sel = null;
            else {
              if (B.ready) B.act(['choca', sel, m]);
              sel = null;
            }
            dib();
          }),
        );
      };
      dib();
    },
    cambios(B) {
      const dib = () => {
        // los choques no se chivan mientras se elige: solo después de presentar y fallar
        const C = B.d.revisado ? choques(B.d.lista) : [],
          malo = m => C.some(c => c.a === m || c.b === m);
        nuevo(
          `<span class="dymo k">Cambiar piezas</span><p class="nota">Lo que se devuelve no cuesta nada: está sin abrir. Comprueba tú si encaja antes de presentarlo: aquí no te avisa nadie.</p><div class="cambia">${B.d.lista
            .map(m => {
              const k = CATALOGO[m].clase,
                L = Object.keys(CATALOGO).filter(x => CATALOGO[x].clase === k && !x.startsWith('so'));
              return `<div class="${malo(m) ? 'mal' : B.d.revisado ? 'bien' : ''}"><h4>${CLASE[k]}</h4>${L.map(
                x =>
                  `<button data-m="${x}" class="${x === m ? 'on' : ''}"><b>${CATALOGO[x].nombre}</b><em>${CATALOGO[x].precio} €</em><span>${ficha(
                    x,
                  )
                    .map(f => f[1])
                    .join(' · ')}</span></button>`,
              ).join('')}</div>`;
            })
            .join(
              '',
            )}</div><div class="hall">${C.map(c => `<p>${esc(QUE[c.que](c))}</p>`).join('')}<p class="tot">Total <b>${coste(B.d.lista)} €</b> de ${TOPE}<button class="btn pre">Presentar el pedido</button></p></div>`,
          'ancho',
        );
        on(P, '.pre', () => {
          if (!B.ready) return;
          B.act(['presenta']);
          if (B.ready) dib();
        });
        P.querySelectorAll('[data-m]').forEach(b =>
          on(b, null, () => {
            if (!B.ready) return;
            const x = b.dataset.m,
              de = B.d.lista.find(m => CATALOGO[m].clase === CATALOGO[x].clase);
            if (de !== x) B.act(['cambia', de, x]);
            const y = P.scrollTop;
            dib();
            P.scrollTop = y;
          }),
        );
      };
      dib();
    },
    // ───── radio: señalar lo que describe ─────
    radio(B) {
      const s = B.cur,
        n = B.d.marcadas.length,
        b = s.busca[n];
      nuevo(
        `<span class="dymo" style="background:#2f6fbf">Nerea, por radio</span><div class="onda"><i></i><i></i><i></i><i></i><i></i></div><div class="hilo">${n ? `<p class="yo">Es ${esc(nombre(s.busca[n - 1].k))}.</p><p>${esc(s.busca[n - 1].si)}</p>` : ''}${b ? `<p class="n">${esc(b.q)}</p>` : ''}</div><div class="puntos">${s.busca.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`,
        'radio',
      );
    },
    // ───── informe ─────
    informe(B) {
      const mem = B.level.informe === 'm15',
        A = mem
          ? [
              [
                'ranuras',
                '¿Dónde van?',
                [
                  ['En la placa', null],
                  ['En dos ranuras que estén juntas', null, 1],
                  ['En A2 y B2', ['A2', 'B2']],
                  ['En A1 y A2', ['A1', 'A2']],
                ],
              ],
              [
                'fondo',
                '¿Hasta dónde?',
                [
                  ['Con cuidado', false],
                  ['Hasta oír los dos clics', true],
                ],
              ],
              [
                'por',
                '¿Por qué ahí?',
                [
                  ['Porque sí', null],
                  ['Para doble canal. Manual, apartado de memoria', 'Manual, apartado de memoria'],
                ],
              ],
            ]
          : [
              [
                'plastico',
                'La base',
                [
                  ['Limpia', false],
                  ['Quitar antes la lámina de plástico', true],
                ],
              ],
              [
                'cantidad',
                'La pasta',
                [
                  ['Un poco', false],
                  ['Una gota como un guisante, en el centro', true],
                ],
              ],
              [
                'cruz',
                'Los tornillos',
                [
                  ['Apretar los cuatro', false],
                  ['Apretar en cruz: uno y el de la esquina contraria', true],
                ],
              ],
              [
                'conector',
                'El ventilador',
                [
                  ['Enchufarlo a la placa', false],
                  ['Enchufarlo en CPU_FAN', true],
                ],
              ],
            ];
      B.d.sel ||= {};
      const dib = () => {
        const todo = A.every(([k]) => k in B.d.sel),
          q = mem && todo ? calidad(lineaMemoria(B.linea)) : null;
        nuevo(
          `<span class="dymo k">Informe para Nerea</span><p class="nota">Hará exactamente lo que ponga. No puede preguntarte mientras monta.</p>${A.map(
            ([k, t, L]) =>
              `<div class="lin"><h4>${t}</h4>${L.map(([tx], i) => `<button data-k="${k}" data-i="${i}" class="${B.d.sel[k] === i ? 'on' : ''}">${esc(tx)}</button>`).join('')}</div>`,
          ).join(
            '',
          )}<div class="escrito">${A.map(([k, , L]) => (k in B.d.sel ? esc(L[B.d.sel[k]][0]) : '…')).join('. ')}.${q?.justificada ? '' : ''}</div>${(B.d.dicho || []).length ? `<div class="hilo">${B.d.dicho.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}<button class="btn tx" ${todo ? '' : 'disabled'}>${B.d.veces ? 'Transmitir la corrección' : 'Transmitir'}</button>`,
          'inf',
        );
        P.querySelectorAll('[data-k]').forEach(b =>
          on(b, null, () => {
            if (!B.ready) return;
            const k = b.dataset.k,
              i = +b.dataset.i,
              L = A.find(x => x[0] === k)[2];
            B.d.sel[k] = i;
            B.act(['linea', k, L[i][1]]);
            dib();
          }),
        );
        on(P, '.tx', () => {
          if (!B.ready) return;
          snd.play.beep();
          B.act(['transmite']);
          dib();
        });
      };
      dib();
    },
    // ───── probar cantidades de pasta ─────
    pasta(B) {
      const M = B.d.medidas,
        N = ['poca', 'justa', 'mucha'],
        y = t => 100 - ((t - 50) / 25) * 100;
      nuevo(
        `<span class="dymo k">Tres montajes, tres medidas</span><div class="gra"><span class="eje">75 °C</span><span class="eje b">50 °C</span>${N.map(c => `<div class="col"><i style="height:${c in M ? Math.max(4, 100 - y(M[c])) : 0}%"><b>${c in M ? M[c] + '°' : ''}</b></i><button data-c="${c}" class="${c in M ? 'on' : ''}">${{ poca: 'Poca', justa: 'Como un guisante', mucha: 'De más' }[c]}</button></div>`).join('')}</div><p class="nota">Cada prueba: apagar, quitar, limpiar con alcohol, pasta nueva y volver a apretar en cruz. Te ayuda Reme.</p>`,
        'inf',
      );
      P.querySelectorAll('[data-c]').forEach(b =>
        on(b, null, () => {
          if (B.ready) B.act(['prueba', b.dataset.c]);
          F.pasta(B);
        }),
      );
    },
    // ───── averiguar sin ver ─────
    radio95(B) {
      B.d.log ||= [...B.d.dicho.map(t => ['n', t])];
      const dib = () => {
        nuevo(
          `<span class="dymo" style="background:#2f6fbf">Nerea, por radio</span><div class="bat" title="Batería de la radio">${Array.from({ length: 7 }, (_, i) => `<i class="${i < B.d.bateria ? 'on' : ''}"></i>`).join('')}</div><div class="hilo alto">${B.d.log.map(([q, t]) => `<p class="${q === 'yo' ? 'yo' : ''}">${esc(t)}</p>`).join('')}</div><h4>Pregúntale</h4><div class="bts">${Object.entries(
            PREGUNTAS,
          )
            .map(([k, p]) => `<button data-p="${k}">${esc(p.q)}</button>`)
            .join(
              '',
            )}</div>${B.d.bateria < 1 ? '<button class="btn man">Que Hedy le dé a la manivela</button>' : ''}<h4>Pídele que cambie algo</h4><div class="bts pide">${Object.entries(
            ARREGLOS,
          )
            .map(([k, p]) => `<button data-a="${k}">${esc(p.q)}</button>`)
            .join('')}</div>`,
          'inf r95',
        );
        const h = P.querySelector('.hilo');
        h.scrollTop = 1e5;
        const di = (a, q) => {
          if (!B.ready) return;
          let r;
          const f = (t, d) => t === 'hecho' && (r = d.r);
          B.listeners.push(f);
          B.act(a);
          B.listeners.splice(B.listeners.indexOf(f), 1);
          if (r) {
            if (q) B.d.log.push(['yo', q]);
            for (const t of r.D) B.d.log.push(['n', t]);
            snd.play.beep();
          }
          dib();
        };
        P.querySelectorAll('[data-p]').forEach(b => on(b, null, () => di(['pregunta', b.dataset.p], PREGUNTAS[b.dataset.p].q)));
        P.querySelectorAll('[data-a]').forEach(b => on(b, null, () => di(['pide', b.dataset.a], ARREGLOS[b.dataset.a].q + '.')));
        on(P, '.man', () => di(['manivela']));
      };
      dib();
    },
  };
  const nombre = k =>
    ({
      ATX24: 'ATX_PWR, la corriente de la placa',
      CPU: 'el zócalo del procesador',
      A2: 'una ranura de memoria',
      CPU_FAN: 'CPU_FAN',
      M2: 'M.2_1, la ranura del disco',
      PCIE: 'PCIEX16_1',
      EPS: 'ATX_12V',
      PANEL: 'PANEL',
    })[k];
  return {
    /** Enseña el panel que pide la etapa, si pide alguno. Devuelve lo que ocupa a la derecha. */
    abre(B) {
      const s = B?.cur,
        k = s?.panel || (s?.radio && 'radio');
      if (!k) return quita();
      F[k](B);
    },
    quita,
    /** Un panel ancho tapa por arriba: hasta dónde. */
    get alto() {
      const b = P?.isConnected && P.classList.contains('ancho') ? P.offsetTop + P.offsetHeight + 12 : 0;
      return b && b < innerHeight - 220 ? b : 62;
    },
    get ancho() {
      return P?.isConnected && !P.classList.contains('ancho') ? P.offsetWidth + 24 : 0;
    },
  };
}
