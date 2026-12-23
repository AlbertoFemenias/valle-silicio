// Modo estudio y examen. Se abre desde la portada, desde el menú y en el archivo de Reme. Las preguntas las fabrica estudio/motor.js.
import { IDEAS, PLANTILLAS, ideasDe, elige, examen, apunta, nivel, rng, buena, DOMINA } from '../estudio/motor.js';
import { BUSCA, enlace } from '../estudio/busca.js';
import { pinta } from './preguntas.js';
import { readNum } from '../util.js';

const NV = { nueva: 'Sin tocar', usada: 'En marcha', floja: 'Repasar', dominada: 'Dominada' };
export const APROBADO = 7;

/** U: ayudas de la interfaz. U.caps(): capítulos abiertos · U.taller(caps): abre una avería · U.save(), U.store(). */
export function estudio(U) {
  const { $, el, on, esc, close } = U;
  let N = 0;
  const S = () => U.save(),
    azar = () => rng(S().seed + ++N * 7919 + Object.keys(S().sabe).length * 131 + Math.floor(performance.now())),
    abiertas = () => ideasDe(U.caps()),
    anota = (q, ok) => {
      apunta(S().sabe, q, ok);
      U.store();
    },
    hoja = (tit, cls = '') => {
      $('.modal')?.remove();
      const m = el(
        `<div class="modal"><div class="sheet paper est ${cls}"><button class="x" aria-label="Cerrar">×</button><span class="dymo k">${tit}</span><div class="bd"></div></div></div>`,
      );
      close(m, U.vuelve);
      return m;
    },
    MODOS = [
      ['teoria', 'Teoría', 'Una ficha por idea, con su ojo y su inglés.'],
      ['practica', 'Practicar', 'Preguntas nuevas cada vez. Salen más las que fallas.'],
      ['tarjetas', 'Tarjetas', 'Inglés de manual. Piensa, dale la vuelta y di si lo sabías.'],
      ['test', 'Simulacro', 'Diez preguntas, como el examen. No cuenta para nada.'],
      ['taller', 'Taller libre', 'Un equipo averiado al azar. Encuéntralo y arréglalo.'],
      ['busca', 'Buscar en internet', 'Piezas de verdad. Localiza el dato en la web del fabricante.'],
      ['voy', 'Cómo voy', 'Lo que dominas y lo que toca repasar.'],
    ];
  const E = {};
  E.abre = () => {
    const m = hoja('Modo estudio'),
      I = abiertas(),
      dom = I.filter(i => nivel(S().sabe, i) === 'dominada').length,
      flo = I.filter(i => nivel(S().sabe, i) === 'floja').length;
    m.querySelector('.bd').innerHTML =
      `<h2>¿Qué te apetece?</h2><p class="nota">${dom} de ${I.length} ideas dominadas${flo ? ` · ${flo} por repasar` : ''}. Entran los capítulos que tienes abiertos.</p><div class="modos">${MODOS.map(([k, t, p]) => `<button data-k="${k}"><b>${t}</b><span>${p}</span></button>`).join('')}</div>`;
    m.querySelectorAll('[data-k]').forEach(b => on(b, null, () => E[b.dataset.k]()));
  };
  const pie = (m, h = '') => {
    m.querySelector('.bd').insertAdjacentHTML(
      'beforeend',
      `<div class="pie">${h}<button class="btn pap vo">Volver</button></div>`,
    );
    on(m, '.vo', E.abre);
  };
  // ───── lo que ya sé: solo lo que ha salido en misiones hechas ─────
  E.chuleta = (parte = 'fichas', busca = '') => {
    const m = hoja('Lo que ya sé', 'anc chu'),
      H = U.sabidas(),
      ideas = [...new Set(H.flatMap(l => l.ideas))].filter(i => IDEAS[i]),
      quedan = Object.keys(IDEAS).length - ideas.length,
      forma = H.map(l => ({ f: l.f?.f, t: l.f?.t, l: l.t })).concat(
        ideas.filter(i => IDEAS[i].f).map(i => ({ f: IDEAS[i].f, t: IDEAS[i].t })),
      ),
      formulas = forma.filter((x, k) => x.f && forma.findIndex(y => y.f === x.f) === k),
      voc = [...new Map(ideas.flatMap(i => IDEAS[i].en || []).map(p => [p[0], p])).values()].sort((a, b) =>
        a[0].localeCompare(b[0]),
      ),
      bd = m.querySelector('.bd'),
      sin = t =>
        t
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, ''),
      limpio = h => h.replace(/<[^>]+>/g, ' ');
    if (!H.length) {
      bd.innerHTML =
        '<h2>Todavía nada</h2><p>Aquí se irá guardando lo que aprendas: una ficha por idea, las fórmulas y las palabras en inglés. Con la primera misión ya sale algo.</p>';
      return;
    }
    bd.innerHTML = `<div class="ch0"><div class="tabs">${[
      ['fichas', `Fichas · ${ideas.length}`],
      ['formulas', `Fórmulas y reglas · ${formulas.length}`],
      ['ingles', `Inglés · ${voc.length}`],
    ]
      .map(([k, t]) => `<button data-p="${k}">${t}</button>`)
      .join(
        '',
      )}</div><input class="bus" type="search" placeholder="Buscar: canal, pasta, EPS…" aria-label="Buscar en lo que ya sé" value="${esc(busca)}"></div><div class="res"></div><p class="nota">${quedan ? `Te quedan ${quedan} ideas por descubrir. Salen aquí al terminar las misiones.` : 'Lo has visto todo. De momento.'}</p>`;
    const res = bd.querySelector('.res'),
      inp = bd.querySelector('.bus'),
      pinta2 = () => {
        const q = sin(inp.value.trim()),
          va = t => !q || sin(t).includes(q);
        bd.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === parte));
        let h = '';
        if (parte === 'fichas')
          h = ideas
            .filter(i => va(IDEAS[i].t + limpio(IDEAS[i].html) + IDEAS[i].ojo + IDEAS[i].real + (IDEAS[i].f || '')))
            .map(i => {
              const d = IDEAS[i],
                n = nivel(S().sabe, i),
                de = H.find(l => l.ideas.includes(i));
              return `<details${q ? ' open' : ''}><summary><b>${esc(d.t)}</b><small>${esc(de.t)}</small><i class="nv ${n}" title="${NV[n]}"></i></summary><div class="cu">${d.f ? `<span class="formula">${esc(d.f)}</span>` : ''}${d.html}<div class="ojo"><b>OJO</b> ${d.ojo}</div><div class="real"><b>EN LA VIDA REAL</b> ${d.real}</div><button class="btn pap" data-pr="${i}">Practicar esta idea</button></div></details>`;
            })
            .join('');
        else if (parte === 'formulas')
          h = `<div class="fos">${formulas
            .filter(x => va(x.f + x.t))
            .map(x => `<div><small>${esc(x.t)}</small><b>${esc(x.f)}</b></div>`)
            .join('')}</div>`;
        else
          h = `<table class="ing">${voc
            .filter(p => va(p[0] + p[1]))
            .map(([a, b]) => `<tr><td lang="en">${esc(a)}</td><td>${esc(b)}</td></tr>`)
            .join('')}</table>`;
        res.innerHTML = /<(details|div><small|tr)/.test(h) ? h : '<p>Nada con esa palabra. Puede que aún no haya salido.</p>';
        res.querySelectorAll('[data-pr]').forEach(b => on(b, null, () => E.practica([b.dataset.pr])));
      };
    bd.querySelectorAll('[data-p]').forEach(b =>
      on(b, null, () => {
        parte = b.dataset.p;
        res.scrollTop = 0;
        pinta2();
      }),
    );
    inp.addEventListener('input', pinta2);
    pinta2();
  };
  // ───── teoría ─────
  E.teoria = id => {
    const m = hoja('Teoría', 'anc'),
      I = abiertas();
    id ||= I[0];
    m.querySelector('.bd').innerHTML = `<div class="nb"><ol>${U.caps()
      .map(
        c =>
          `<li class="h">Capítulo ${c}</li>${ideasDe(c)
            .map(
              i =>
                `<li><button data-i="${i}" class="${i === id ? 'on' : ''}"><span>${esc(IDEAS[i].t)}</span><i class="nv ${nivel(S().sabe, i)}"></i></button></li>`,
            )
            .join('')}`,
      )
      .join('')}</ol><div class="pg"></div></div>`;
    const pg = m.querySelector('.pg'),
      ver = i => {
        const d = IDEAS[i];
        pg.scrollTop = 0;
        pg.innerHTML = `<h2 style="margin-top:0">${esc(d.t)}</h2>${d.f ? `<span class="formula">${esc(d.f)}</span>` : ''}<div>${d.html}</div><div class="ojo"><b>OJO</b> ${esc(d.ojo)}</div><div class="real"><b>EN LA VIDA REAL</b> ${esc(d.real)}</div>${d.en ? `<table class="ing">${d.en.map(([a, b]) => `<tr><td lang="en">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}<button class="btn pr" style="margin-top:14px">Practicar esta idea</button>`;
        on(pg, '.pr', () => E.practica([i]));
      };
    m.querySelectorAll('[data-i]').forEach(b =>
      on(b, null, () => {
        m.querySelector('.nb .on')?.classList.remove('on');
        b.classList.add('on');
        ver(b.dataset.i);
      }),
    );
    ver(id);
    pie(m);
  };
  // ───── practicar ─────
  E.practica = (solo = null) => {
    const m = hoja(solo?.length === 1 ? IDEAS[solo[0]].t : 'Practicar'),
      bd = m.querySelector('.bd'),
      antes = [];
    let bien = 0,
      n = 0,
      tipo = '';
    const otra = () => {
      const q = elige(azar(), solo || abiertas(), S().sabe, { antes: antes.slice(-5), tipoAntes: tipo });
      antes.push(q.id);
      tipo = q.tipo;
      bd.innerHTML = `<div class="cab"><small>${esc(IDEAS[q.idea].t)}</small><small>${n ? `${bien} de ${n}` : ''}</small></div><div class="hueco"></div><div class="pie"><button class="btn sg" disabled>Siguiente</button><button class="btn pap vo">Volver</button></div>`;
      pinta(U, bd.querySelector('.hueco'), q, r => {
        n++;
        if (r.ok) bien++;
        anota(q, r.ok);
        bd.querySelector('.cab small+small').textContent = `${bien} de ${n}`;
        const b = bd.querySelector('.sg');
        b.disabled = false;
        b.focus();
      });
      on(bd, '.sg', otra);
      on(bd, '.vo', E.abre);
    };
    otra();
  };
  // ───── tarjetas ─────
  E.tarjetas = () => {
    const m = hoja('Tarjetas'),
      r = azar(),
      L = abiertas()
        .flatMap(i => (IDEAS[i].en || []).map(([a, b]) => [a, b, i]))
        .map(x => [r(), x])
        .sort((a, b) => a[0] - b[0])
        .map(x => x[1]);
    let mal = [];
    const bd = m.querySelector('.bd'),
      paso = k => {
        if (k >= L.length) {
          bd.innerHTML = `<h2>Hecho</h2><p>${mal.length ? 'Para repasar:' : 'Todas. No queda ninguna.'}</p><table class="ing">${mal.map(([a, b]) => `<tr><td lang="en">${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
          return pie(m, '<button class="btn ot">Otra vuelta</button>') || on(m, '.ot', E.tarjetas);
        }
        const [a, b, i] = L[k];
        bd.innerHTML = `<div class="cab"><small>${esc(IDEAS[i].t)}</small><small>${k + 1} de ${L.length}</small></div><button class="tarj"><b lang="en">${esc(a)}</b><span>Pulsa para darle la vuelta</span></button><div class="pie"><button class="btn si" disabled>Lo sabía</button><button class="btn pap no" disabled>No lo sabía</button><button class="btn pap vo">Volver</button></div>`;
        on(bd, '.tarj', () => {
          bd.querySelector('.tarj').innerHTML = `<b>${esc(b)}</b><span lang="en">${esc(a)}</span>`;
          bd.querySelector('.tarj').classList.add('v');
          bd.querySelector('.si').disabled = bd.querySelector('.no').disabled = false;
        });
        on(bd, '.si', () => paso(k + 1));
        on(bd, '.no', () => {
          mal.push([a, b]);
          paso(k + 1);
        });
        on(bd, '.vo', E.abre);
      };
    paso(0);
  };
  // ───── diez preguntas: simulacro y examen ─────
  const serie = (m, Q, fin) => {
    const bd = m.querySelector('.bd'),
      R = [];
    const paso = k => {
      if (k >= Q.length) return fin(R);
      const q = Q[k];
      let ya = null;
      bd.innerHTML = `<div class="cab"><div class="puntos">${Q.map((_, i) => `<i class="${i < k ? 'on' : i === k ? 'ah' : ''}"></i>`).join('')}</div><small>${k + 1} de ${Q.length}</small></div><div class="hueco"></div><div class="pie"><button class="btn sg" disabled>${k === Q.length - 1 ? 'Terminar' : 'Siguiente'}</button></div>`;
      pinta(
        U,
        bd.querySelector('.hueco'),
        q,
        r => {
          ya = r;
          const b = bd.querySelector('.sg');
          b.disabled = false;
          b.focus();
        },
        { callada: true },
      );
      on(bd, '.sg', () => {
        if (!ya) return;
        R.push({ q, ...ya });
        anota(q, ya.ok);
        paso(k + 1);
      });
    };
    paso(0);
  };
  const dicho = ({ q, x }) =>
      q.tipo === 'O'
        ? q.options[x]
        : q.tipo === 'V'
          ? x.map(i => q.options[i]).join(' · ')
          : q.tipo === 'S'
            ? x.join(' → ')
            : q.tipo === 'N'
              ? `${x} ${q.unit}`
              : q.tipo === 'P'
                ? x
                : x,
    repaso = R =>
      `<div class="rep10">${R.map((r, i) => `<div class="${r.ok ? 'ok' : 'ko'}"><b>${i + 1}. ${esc(r.q.q)}</b>${r.ok ? '' : `<span>Pusiste: ${esc(dicho(r))}</span><span>Era: <b>${esc(buena(r.q))}</b></span>`}<small>${esc(r.q.how)}</small></div>`).join('')}</div>`;
  E.test = () => {
    const m = hoja('Simulacro'),
      c = Math.max(...U.caps());
    serie(m, examen(azar(), c, S().sabe), R => {
      const n = R.filter(r => r.ok).length;
      m.querySelector('.bd').innerHTML =
        `<h2>${n} de 10</h2><p>${n >= APROBADO ? 'Con esto apruebas.' : `Se aprueba con ${APROBADO}. Mira las que han fallado: salen más en «Practicar».`}</p>${repaso(R)}`;
      pie(m, '<button class="btn ot">Otro</button>');
      on(m, '.ot', E.test);
    });
  };
  E.taller = () => {
    $('.modal')?.remove();
    U.taller(U.caps());
  };
  // ───── buscar en internet ─────
  E.busca = () => {
    const m = hoja('Buscar en internet'),
      bd = m.querySelector('.bd'),
      b = BUSCA[Math.floor(azar()() * BUSCA.length)];
    bd.innerHTML = `<h2>${esc(b.q)}</h2><div class="hueco"></div><div class="fb"></div>`;
    buscador(U, bd.querySelector('.hueco'), b, v => {
      const ok = v === b.value,
        fb = bd.querySelector('.fb');
      fb.className = 'fb' + (ok ? ' ok' : '');
      U.snd.play[ok ? 'ok' : 'no']();
      fb.textContent = ok
        ? `Eso es. En la ficha: «${b.clave}».`
        : 'No es lo que pone el fabricante. Comprueba que es el modelo exacto y la línea exacta.';
      return ok;
    });
    pie(m, '<button class="btn ot">Otra</button>');
    on(m, '.ot', E.busca);
  };
  // ───── cómo voy ─────
  E.voy = () => {
    const m = hoja('Cómo voy');
    m.querySelector('.bd').innerHTML = U.caps()
      .map(
        c =>
          `<h3 class="h3">Capítulo ${c}${S().exa[c] ? ` · examen ${S().exa[c]} de 10` : ''}</h3><div class="ids">${ideasDe(c)
            .map(i => {
              const v = nivel(S().sabe, i);
              return `<button data-i="${i}" class="${v}"><b>${esc(IDEAS[i].t)}</b><span>${NV[v]}</span><i>${Array.from({ length: DOMINA }, (_, k) => `<u class="${k < (S().sabe[i]?.ok || 0) ? 'on' : ''}"></u>`).join('')}</i></button>`;
            })
            .join('')}</div>`,
      )
      .join('');
    m.querySelectorAll('[data-i]').forEach(b => on(b, null, () => E.practica([b.dataset.i])));
    const F = abiertas().filter(i => nivel(S().sabe, i) === 'floja');
    pie(m, F.length ? '<button class="btn mf">Practicar mis fallos</button>' : '');
    on(m, '.mf', () => E.practica(F));
  };
  // ───── examen de Reme ─────
  /** fin(aprobado). Al aprobar las preguntas, viene la práctica: la abre quien llama. */
  E.examen = (c, fin) => {
    const m = hoja(`Examen · capítulo ${c}`),
      bd = m.querySelector('.bd');
    bd.innerHTML = `<h2>Diez preguntas y un equipo averiado</h2><p>Se aprueba con ${APROBADO}. No hay reloj. Mientras respondes no te digo si está bien; al final lo vemos juntos.</p><p>Si no sale, se repite cuando quieras. Las preguntas cambian.</p><div class="pie"><button class="btn go">Empezar</button><button class="btn pap rp">Repasar antes</button></div>`;
    on(m, '.rp', () => E.practica(ideasDe(c)));
    on(m, '.go', () =>
      serie(m, examen(azar(), c, S().sabe), R => {
        const n = R.filter(r => r.ok).length,
          ok = n >= APROBADO,
          flojas = [...new Set(R.filter(r => !r.ok).map(r => r.q.idea))];
        if (n > (S().nota?.[c] || 0)) (S().nota ||= {})[c] = n;
        U.store();
        U.snd.play[ok ? 'win' : 'no']();
        bd.innerHTML = `<h2>${n} de 10</h2><p>${ok ? 'Aprobado. Falta la práctica: un equipo averiado, sin pistas y sin prisa.' : `Hacían falta ${APROBADO}. No pasa nada: repasa lo que ha fallado y vuelve.`}</p><div class="pie">${ok ? '<button class="btn pr">A la práctica</button>' : '<button class="btn rp">Repasar lo que ha fallado</button><button class="btn pap ot">Repetir el examen</button>'}</div>${repaso(R)}`;
        on(m, '.pr', () => {
          m.remove();
          fin(n);
        });
        on(m, '.rp', () => E.practica(flojas));
        on(m, '.ot', () => E.examen(c, fin));
      }),
    );
  };
  return E;
}

/** Caja para buscar un dato fuera del juego. mira(número) devuelve si está bien. ficha(): se ha pedido el cartón de Reme. */
export function buscador(U, box, b, mira, ficha) {
  const { esc, on } = U;
  box.innerHTML = `<div class="bus"><small>Escribe esto en un buscador</small><div class="qu"><code>${esc(b.busca)}</code></div><div class="bo"><a class="btn pap" href="${enlace(b)}" target="_blank" rel="noopener noreferrer">Abrir el buscador</a><button class="btn pap co">Copiar</button></div><p><b>Fíate de:</b> ${esc(b.web)}<br><b>Busca la línea:</b> ${esc(b.clave)}</p></div><form class="in"><input inputmode="decimal" autocomplete="off" aria-label="Respuesta en ${esc(b.unit)}"><b>${esc(b.unit)}</b><button class="btn">OK</button></form><button class="lk sin">No tengo internet: pedir la ficha a Reme</button>`;
  on(box, '.co', () => {
    const t = box.querySelector('code'),
      s = getSelection();
    s.selectAllChildren(t);
    (navigator.clipboard?.writeText(b.busca) || Promise.reject()).catch(() => document.execCommand('copy'));
    box.querySelector('.co').textContent = 'Copiado';
  });
  on(box, '.sin', () => {
    box.querySelector('.sin').outerHTML =
      `<div class="cart"><small>Ficha de cartón, con la letra de Reme</small>${esc(b.ficha)}</div>`;
    ficha?.();
  });
  box.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const i = box.querySelector('input'),
      v = readNum(i.value);
    if (isNaN(v)) return;
    if (mira(v)) {
      box.querySelectorAll('input,form button').forEach(x => (x.disabled = true));
      i.blur();
    } else i.select();
  };
}
