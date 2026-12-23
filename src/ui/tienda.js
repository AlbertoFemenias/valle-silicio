// La web de PcCumpunentes, dentro de un panel de la mesa. Se usa como una tienda de verdad: buscar, abrir la ficha, comparar referencias y repasar la cesta.
import { ART, CLASES, SEGURO, busca, codigo, datos } from '../tienda.js';

const DIB = {
  placa:
    '<rect x="14" y="8" width="52" height="64" rx="4" fill="#2c3a52"/><rect x="22" y="16" width="19" height="19" fill="#c9d3dd"/><path d="M48 15v26M54 15v26M60 15v26" stroke="#8fe0c0" stroke-width="3"/><path d="M21 49h34M21 58h22" stroke="#aab7c6" stroke-width="4"/>',
  cpu: '<rect x="16" y="16" width="48" height="48" rx="3" fill="#2f6b4f"/><rect x="23" y="23" width="34" height="34" rx="4" fill="#cfd6dd"/><path d="M17 63l8-8v8z" fill="#f0b93a"/>',
  memoria:
    '<rect x="6" y="26" width="68" height="28" rx="3" fill="#24303f"/><path d="M12 33h12v13H12zM28 33h12v13H28zM44 33h12v13H44zM60 33h9v13h-9z" fill="#5c6f86"/><path d="M8 57h30M43 57h29" stroke="#f0b93a" stroke-width="4"/>',
  corta:
    '<rect x="18" y="26" width="44" height="28" rx="3" fill="#24303f"/><path d="M23 33h9v13h-9zM36 33h9v13h-9zM49 33h9v13h-9z" fill="#5c6f86"/><path d="M20 57h13M37 57h23" stroke="#f0b93a" stroke-width="4"/>',
  chasis:
    '<rect x="20" y="6" width="42" height="68" rx="4" fill="#39434f"/><rect x="26" y="13" width="30" height="47" rx="2" fill="#7f8c9b"/><circle cx="41" cy="67" r="3" fill="#8fe0c0"/>',
  disipador:
    '<path d="M18 14h44v7H18zM18 25h44v7H18zM18 36h44v7H18zM18 47h44v7H18z" fill="#9aa7b4"/><path d="M28 10v52M52 10v52" stroke="#c07a45" stroke-width="4"/><rect x="26" y="61" width="28" height="9" fill="#6b7785"/>',
};
const color = a =>
  /negro/i.test((a.mas || []).flat().join()) ? 'negro' : /blanco/i.test((a.mas || []).flat().join()) ? 'blanco' : '';
const foto = a => {
  const k = a.m?.startsWith('so') ? 'corta' : a.clase;
  return `<svg class="ft ${color(a)}" viewBox="0 0 80 80" aria-hidden="true">${a.m ? DIB[k] : '<text x="40" y="54" text-anchor="middle" font-size="44" font-weight="700" fill="#8a94a0">?</text>'}</svg>`;
};
const estrellas = n => `<span class="es" aria-label="${n} de 5">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const LOGO =
  '<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="7" y="7" width="20" height="17" rx="4" fill="#c8f25a"/><path d="M11 24v5M17 24v5M23 24v5M7 12H2M7 19H2M27 12h5M27 19h5" stroke="#c8f25a" stroke-width="2.600" stroke-linecap="round"/><circle cx="13" cy="14" r="1.900"/><circle cx="21" cy="14" r="1.900"/><path d="M12 20c3-3 7-3 10 0" fill="none" stroke="#111" stroke-width="1.800"/></svg>'.replace(
    /(\.\d)00/g,
    '$1',
  );

/**
 * U: { esc, on, toast } · B: la misión · P(): el panel ya creado.
 * Dos maneras de comprar: una pieza suelta (B.cur.pide) o un equipo entero (B.d.cesta, con lo que ya hay en cada hueco).
 */
export function tienda(U, B, nuevo) {
  const { esc, on, snd } = U,
    W = (B.d.web ||= { q: '', clase: '', art: null, ver: 'lista', cookies: true, seguro: true }),
    equipo = !!B.d.cesta,
    eur = n => `${n} €`;
  let P;
  const sel = () => (equipo ? null : W.uno && ART[W.uno]),
    total = () =>
      (equipo ? Object.values(B.d.cesta).reduce((s, id) => s + (ART[id]?.precio || 0), 0) : sel()?.precio || 0) +
      ((equipo ? B.d.seguro : W.seguro) ? SEGURO.precio : 0),
    n = () => (equipo ? Object.keys(B.d.cesta).length : sel() ? 1 : 0);

  const lista = () => {
    const L = busca(W.q, W.clase);
    return L.length
      ? `<p class="nr">${L.length} ${L.length === 1 ? 'resultado' : 'resultados'}. Ordenados por lo que más nos conviene.</p><div class="ar">${L.map(
          a =>
            `<button data-art="${a.id}">${foto(a)}<b>${esc(a.t)}</b><small>${datos(a)
              .filter(d => a.clase !== 'memoria' || d[0] !== 'Formato') // hay que entrar a mirarlo
              .slice(0, 3)
              .map(d => esc(d[1]))
              .join(
                ' · ',
              )}</small><span class="rf">Ref. ${a.ref ? esc(a.ref) : 'no indicada'}</span><em>${eur(a.precio)}</em></button>`,
        ).join('')}</div>`
      : `<div class="vac"><b>Nada con «${esc(W.q)}»</b><p>¿Has escrito bien la referencia? Prueba con menos letras. Mientras, le hemos vendido tu búsqueda a un señor.</p></div>`;
  };
  const ficha = a =>
    `<button class="lk vol">‹ Volver a los resultados</button><div class="fi">${foto(a)}<div><h3>${esc(a.t)}</h3><p>${estrellas(a.op[0])} <small>${esc(a.op[1])}</small></p><table><tr class="ref"><th>Ref. de fabricante</th><td>${
      a.ref ? `<code>${esc(a.ref)}</code> <button class="lk cop">Copiar</button>` : 'no indicada'
    }</td></tr><tr><th>Código de la tienda</th><td>${codigo(a)}</td></tr><tr><th>Marca</th><td>${esc(a.marca)}</td></tr>${datos(a)
      .map(d => `<tr><th>${esc(d[0])}</th><td>${esc(d[1])}</td></tr>`)
      .join(
        '',
      )}</table></div><aside><em>${eur(a.precio)}</em><s>${eur(Math.round(a.precio * 3.4))}</s><p class="pr">¡Quedan 2! (Desde 2019.)</p><button class="btn add">${
      equipo ? 'Cambiar por esta' : 'Añadir a la cesta'
    }</button>${
      a.ref
        ? `<a class="lk" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(a.marca + ' ' + a.ref)}">Buscar esta referencia en internet</a>`
        : ''
    }</aside></div>`;
  const cesta = () => {
    const S = equipo ? B.d.seguro : W.seguro,
      f = (id, k) => {
        const a = ART[id];
        if (id === 'trae') return `<li>${CLASES[k]}: <b>el que viene con el procesador</b><em>0 €</em></li>`;
        return `<li>${foto(a)}<div><b>${esc(a.t)}</b><small>Ref. ${esc(a.ref || 'no indicada')}</small></div>${
          equipo
            ? `<button class="lk otra" data-cl="${k}">Buscar otra</button>${k === 'disipador' ? '<button class="lk trae">Usar el del procesador</button>' : ''}`
            : '<button class="lk quita">Quitar</button>'
        }<em>${eur(a.precio)}</em></li>`;
      };
    const F = equipo ? Object.entries(B.d.cesta).map(([k, id]) => f(id, k)) : sel() ? [f(W.uno)] : [];
    return `<button class="lk vol">‹ Seguir mirando</button><h3>${equipo ? 'El equipo de Margarita' : 'Tu cesta'}</h3>${
      F.length
        ? `<ul class="ce">${F.join('')}</ul><label class="seg"><input type="checkbox" ${S ? 'checked' : ''}><span><b>${SEGURO.t}</b><small>Recomendado por nosotros, que lo vendemos.</small></span><em>${eur(SEGURO.precio)}</em></label><p class="tt"><span>Total${equipo ? ` (la hucha llega a ${B.d.tope} €)` : ''}</span><b>${eur(total())}</b><button class="btn pagar">${equipo ? 'Presentar el pedido' : 'Comprar'}</button></p>`
        : '<div class="vac"><b>Está vacía</b><p>Y nosotros, un poco también.</p></div>'
    }`;
  };
  const cuerpo = () => {
    const c = P.querySelector('.cu');
    c.innerHTML = W.ver === 'cesta' ? cesta() : W.ver === 'art' && ART[W.art] ? ficha(ART[W.art]) : lista();
    c.scrollTop = 0;
    P.querySelector('.cta b').textContent = n();
    P.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', W.ver === 'lista' && b.dataset.k === W.clase));
    const ve = v => {
      W.ver = v;
      cuerpo();
    };
    c.querySelectorAll('[data-art]').forEach(b =>
      on(b, null, () => {
        W.art = b.dataset.art;
        ve('art');
      }),
    );
    const si = (s, f) => c.querySelector(s) && on(c, s, f);
    si('.vol', () => ve('lista'));
    si('.quita', () => {
      W.uno = null;
      cuerpo();
    });
    si('.cop', () => {
      navigator.clipboard?.writeText(ART[W.art].ref).catch(() => {});
      c.querySelector('.cop').textContent = 'Copiada';
    });
    si('.add', () => {
      if (!B.ready) return;
      const a = ART[W.art];
      if (equipo) {
        B.act(['compra', a.id]);
        if (!B.ready || !P.isConnected) return;
        if (B.d.cesta[a.clase] === a.id) ve('cesta');
      } else {
        W.uno = a.id;
        snd.play.plug();
        ve('cesta');
      }
    });
    si('.trae', () => {
      if (B.ready) B.act(['compra', 'trae']);
      if (B.ready && P.isConnected) cuerpo();
    });
    c.querySelectorAll('.otra').forEach(b =>
      on(b, null, () => {
        W.clase = b.dataset.cl;
        W.q = P.querySelector('.bq').value = '';
        ve('lista');
      }),
    );
    c.querySelector('.seg input')?.addEventListener('change', e => {
      if (equipo) B.act(['seguro', e.target.checked]);
      else W.seguro = e.target.checked;
      cuerpo();
    });
    si('.pagar', () => {
      if (!B.ready) return;
      document.querySelector('#toast')?.remove();
      B.act(equipo ? ['presenta'] : ['encarga', W.uno, W.seguro]);
    });
  };
  P = nuevo(
    `<div class="barra"><i></i><i></i><i></i><span>https://www.pccumpunentes.valle</span></div><header><span class="lg">${LOGO}<b>PcCumpunentes</b><small>Tu pedido llega. El cuándo, ya tal.</small></span><input class="bq" type="search" placeholder="Busca por nombre o, mejor, por referencia" aria-label="Buscar en la tienda" value="${esc(W.q)}"><button class="cta">Cesta <b>0</b></button></header><nav><button data-k="">Todo</button>${Object.entries(
      CLASES,
    )
      .map(([k, t]) => `<button data-k="${k}">${t}</button>`)
      .join(
        '',
      )}</nav><div class="cu"></div><footer>Tienda inventada, con precios de ejemplo. Las piezas y sus referencias existen: cópialas y búscalas.</footer>${
      W.cookies
        ? '<div class="ck"><p><b>Nos importa tu privacidad.</b> Nos importa muchísimo. ¿Nos la das?</p><button class="btn si">¡Sí, toda!</button><button class="lk no">rechazar (letra pequeña, por si no la veías)</button></div>'
        : ''
    }`,
    'ancho tienda',
  );
  on(P, '.cta', () => {
    W.ver = 'cesta';
    cuerpo();
  });
  P.querySelectorAll('[data-k]').forEach(b =>
    on(b, null, () => {
      W.clase = b.dataset.k;
      W.ver = 'lista';
      cuerpo();
    }),
  );
  const q = P.querySelector('.bq');
  q.addEventListener('input', () => {
    W.q = q.value;
    W.ver = 'lista';
    // quien busca una referencia la quiere encontrar esté donde esté
    if (W.q && !busca(W.q, W.clase).length) W.clase = '';
    cuerpo();
  });
  q.addEventListener('keydown', e => e.stopPropagation());
  if (W.cookies)
    for (const k of ['.si', '.no'])
      on(P, k, () => {
        W.cookies = false;
        P.querySelector('.ck').remove();
        U.dice?.(
          k === '.si'
            ? 'Has aceptado 1.204 cookies. Una es de avena. En una web de verdad, busca siempre el «rechazar».'
            : 'Rechazadas. Casi siempre se puede, aunque lo escondan.',
        );
      });
  cuerpo();
}
