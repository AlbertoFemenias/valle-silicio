// Enseña una pregunta de cualquier tipo y avisa cuando se contesta. No sabe para qué se usa: libreta, móvil, examen o estudio.
import { corrige, buena } from '../estudio/motor.js';
import { dibujo, PLANO } from '../planos.js';
import { readNum } from '../util.js';

/** opc.callada: no dice si está bien (examen). opc.otra: al fallar, permite volver a probar una vez. fin({ ok, casi, x }) */
export function pinta(U, box, q, fin, opc = {}) {
  if (window.__cdwtest) window.__q = q; // para el jugador automático
  const { esc, on, snd } = U,
    pedir =
      { V: 'Marca todas las que valgan.', S: 'Pulsa en orden, de la primera a la última.', P: 'Pulsa en el plano.' }[q.tipo] ||
      '';
  let hecho = false,
    fallos = 0;
  box.innerHTML = `<div class="pq"><p class="q">${esc(q.q)}</p>${pedir ? `<small>${pedir}</small>` : ''}<div class="cu"></div><div class="fb" aria-live="polite"></div></div>`;
  const cu = box.querySelector('.cu'),
    fb = box.querySelector('.fb');
  const cierra = x => {
    const r = corrige(q, x);
    if (opc.callada) {
      hecho = true;
      cu.querySelectorAll('button,input').forEach(b => (b.disabled = true));
      return fin({ ...r, x });
    }
    snd.play[r.ok ? 'ok' : 'no']();
    if (!r.ok && opc.otra && !fallos++ && ['N', 'W', 'S', 'V'].includes(q.tipo)) {
      fb.className = 'fb';
      fb.textContent =
        q.tipo === 'N' && q.unit && [1000, 0.001].some(k => Math.abs(readNum(x) * k - q.value) < Math.abs(q.value) * 0.05)
          ? 'Las cifras están bien. Revisa la unidad.'
          : 'No es eso. Prueba otra vez.';
      return 'otra';
    }
    hecho = true;
    cu.querySelectorAll('button,input').forEach(b => (b.disabled = true));
    fb.className = 'fb' + (r.ok ? ' ok' : '');
    fb.innerHTML = r.ok
      ? `${r.casi ? `Se escribe «${esc(q.acepta[0])}», pero vale. ` : 'Bien. '}${esc(q.how)}`
      : `${q.tipo === 'P' ? '' : `Era: <b>${esc(buena(q))}</b>. `}${esc(q.how)}`;
    fin({ ...r, x });
  };
  if (q.tipo === 'O') {
    cu.innerHTML = `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    cu.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
        if (hecho) return;
        const i = +b.dataset.i;
        if (opc.callada) b.classList.add('on');
        else {
          b.classList.add(i === q.good ? 'ok' : 'ko');
          cu.querySelector(`[data-i="${q.good}"]`).classList.add('ok');
        }
        cierra(i);
      }),
    );
  } else if (q.tipo === 'V') {
    const s = new Set();
    cu.innerHTML = `<div class="opts">${q.options.map((o, i) => `<button class="opt ch" data-i="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><button class="btn va" disabled>Comprobar</button>`;
    cu.querySelectorAll('.opt').forEach(b =>
      on(b, null, () => {
        if (hecho) return;
        const i = +b.dataset.i;
        s.has(i) ? s.delete(i) : s.add(i);
        b.classList.toggle('on', s.has(i));
        b.setAttribute('aria-pressed', s.has(i));
        cu.querySelector('.va').disabled = !s.size;
      }),
    );
    on(cu, '.va', () => {
      if (cierra([...s]) === 'otra' || opc.callada) return;
      cu.querySelectorAll('.opt').forEach(b => {
        const i = +b.dataset.i;
        if (q.goods.includes(i)) b.classList.add('ok');
        else if (s.has(i)) b.classList.add('ko');
      });
    });
  } else if (q.tipo === 'N' || q.tipo === 'W') {
    cu.innerHTML = `<form class="in"><input ${q.tipo === 'N' ? 'inputmode="decimal"' : ''} autocomplete="off" spellcheck="false" aria-label="Respuesta">${q.tipo === 'N' ? `<b>${esc(q.unit)}</b>` : ''}<button class="btn">OK</button></form>`;
    cu.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const i = cu.querySelector('input'),
        v = i.value.trim();
      if (hecho || !v || (q.tipo === 'N' && isNaN(readNum(v)))) return;
      if (cierra(v) === 'otra') i.select();
      else i.blur();
    };
    if (opc.foco !== false) setTimeout(() => cu.querySelector('input')?.focus(), 60);
  } else if (q.tipo === 'S') {
    let L = [];
    const dib = () => {
      cu.innerHTML = `<div class="ord">${q.options
        .map((o, i) => {
          const n = L.indexOf(i);
          return `<button class="opt ${n >= 0 ? 'on' : ''}" data-i="${i}"><i>${n >= 0 ? n + 1 : ''}</i>${esc(o)}</button>`;
        })
        .join('')}</div>`;
      cu.querySelectorAll('.opt').forEach(b =>
        on(b, null, () => {
          if (hecho) return;
          const i = +b.dataset.i;
          if (L.includes(i)) L = L.slice(0, L.indexOf(i));
          else L.push(i);
          dib();
          if (L.length === q.options.length && cierra(L.map(k => q.options[k])) === 'otra') {
            L = [];
            dib();
          }
        }),
      );
      if (hecho) cu.querySelectorAll('button').forEach(b => (b.disabled = true));
    };
    dib();
  } else if (q.tipo === 'P') {
    cu.innerHTML = `<div class="pla">${dibujo()}</div>`;
    const s = cu.querySelector('svg'),
      caja = k => {
        const o = PLANO[k],
          r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        for (const [a, v] of Object.entries({
          x: o.x - o.w / 2 - 3,
          y: o.y - o.h / 2 - 3,
          width: o.w + 6,
          height: o.h + 6,
          rx: 2,
        }))
          r.setAttribute(a, v);
        r.dataset.k = k;
        r.setAttribute('class', 'zz');
        s.append(r);
        return r;
      };
    for (const k of Object.keys(PLANO)) {
      const r = caja(k);
      r.addEventListener('click', () => {
        if (hecho) return;
        r.classList.add(opc.callada ? 'on' : q.vale.includes(k) ? 'ok' : 'ko');
        if (!opc.callada) s.querySelector(`[data-k="${q.clave}"]`).classList.add('ok');
        cierra(k);
      });
    }
  }
}
