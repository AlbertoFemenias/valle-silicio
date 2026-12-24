"""Ayudas para las pruebas de navegador. El juego se congela (window.__hold) y avanza a mano, para que no dependa de lo rápido que vaya la máquina."""
import os, pathlib, sys
from playwright.async_api import async_playwright

RAIZ = pathlib.Path(__file__).parent.parent
AYUDA = r'''() => { const G = __cdw, W = G.world, m = W.me; window.H = {
  T(s) { for (let i = 0; i < s * 30; i++) G.tick(1 / 30); G.view.scene.updateMatrixWorld(); },
  lleva(x, z, yaw) { W.mode = null; Object.assign(m, { x, z, y: G.TR.ground(x, z), to: null, v: 0, vy: 0, air: false }); if (yaw !== undefined) { m.yaw = yaw; W.cy = yaw; } },
}; }'''

# Vigila cada botón mientras se juega: que ninguno se quede tapado ni fuera de la pantalla. Se activa con VIGILA=1; PANTALLA=1000x500 cambia el tamaño.
VIGILA = r'''window.__mal = {}; setInterval(() => {
  if (!document.body?.dataset.ready || !document.querySelector('#fade.o') || document.querySelector('.cinema')) return;
  const M = [...document.querySelectorAll('.modal')].at(-1), ahora = new Set();
  for (const b of document.querySelectorAll('#ui button, #ui input')) {
    const r = b.getBoundingClientRect(), s = getComputedStyle(b);
    if (r.width < 3 || s.visibility === 'hidden' || +s.opacity < .05 || b.disabled || (M && !M.contains(b)) || b.closest('.mp')) continue;
    let p = b.parentElement, rueda = false; while (p && p.id !== 'ui') { if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 2) rueda = true; p = p.parentElement; }
    if (rueda) continue;
    const n = (b.getAttribute('aria-label') || b.textContent || b.placeholder || '').trim().slice(0, 30) + ' .' + b.className, h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) ahora.add('fuera: ' + n);
    else if (h && !b.contains(h) && !h.closest('#toast,.ach,#dlg')) ahora.add('tapado: ' + n + ' por ' + (h.closest('[id]:not(#ui)')?.id || h.className || h.tagName));
  }
  for (const k in __mal) if (!ahora.has(k) && __mal[k] < 3) delete __mal[k];
  for (const k of ahora) __mal[k] = (__mal[k] || 0) + 1;
}, 250);'''

async def abre(p, ancho=1280, alto=720, errores=None):
    if 'PANTALLA' in os.environ: ancho, alto = map(int, os.environ['PANTALLA'].split('x'))
    b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width': ancho, 'height': alto})
    pg.on('pageerror', lambda e: print(getattr(e,'stack','')[:700]) or (errores if errores is not None else []).append(str(e)) or print('ERROR', e))
    await pg.add_init_script('window.__hold=true;window.__cdwtest=true')
    if 'VIGILA' in os.environ: await pg.add_init_script(VIGILA)
    await pg.goto('file://' + str(RAIZ / 'dist/index.html'))
    await pg.wait_for_selector('body[data-ready]', timeout=90000)
    await pg.evaluate(AYUDA)
    return b, pg

def fin(errores, bien):
    print('\n'.join('MAL ' + e for e in errores) or bien)
    sys.exit(1 if errores else 0)
