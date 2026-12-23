"""Ayudas para las pruebas de navegador. El juego se congela (window.__hold) y avanza a mano, para que no dependa de lo rápido que vaya la máquina."""
import pathlib, sys
from playwright.async_api import async_playwright

RAIZ = pathlib.Path(__file__).parent.parent
AYUDA = r'''() => { const G = __cdw, W = G.world, m = W.me; window.H = {
  T(s) { for (let i = 0; i < s * 30; i++) G.tick(1 / 30); G.view.scene.updateMatrixWorld(); },
  lleva(x, z, yaw) { W.mode = null; Object.assign(m, { x, z, y: G.TR.ground(x, z), to: null, v: 0, vy: 0, air: false }); if (yaw !== undefined) { m.yaw = yaw; W.cy = yaw; } },
}; }'''

async def abre(p, ancho=1280, alto=720, errores=None):
    b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width': ancho, 'height': alto})
    pg.on('pageerror', lambda e: print(getattr(e,'stack','')[:700]) or (errores if errores is not None else []).append(str(e)) or print('ERROR', e))
    await pg.add_init_script('window.__hold=true;window.__cdwtest=true')
    await pg.goto('file://' + str(RAIZ / 'dist/index.html'))
    await pg.wait_for_selector('body[data-ready]', timeout=90000)
    await pg.evaluate(AYUDA)
    return b, pg

def fin(errores, bien):
    print('\n'.join('MAL ' + e for e in errores) or bien)
    sys.exit(1 if errores else 0)
