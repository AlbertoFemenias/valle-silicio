"""Lo que le pasa a un navegador de aula: dos pestañas con la misma partida, disco sin permiso para guardar, gráfica que se reinicia al suspender, pantalla táctil y empezar de cero.
Uso: python3 test/pestanas.py"""
import asyncio
from nav import *

CLAVE = "() => JSON.parse(localStorage['valle-silicio-1'] || '{}').name"
JUEGA = "n => { const G = __cdw; G.fast(true); G.save.name = n; G.save.done['1.1'] = 1; G.hub('amparo'); G.fun.ach('gol'); }"


async def main():
    async with async_playwright() as p:
        err = []
        b, pg = await abre(p, 1000, 600, err)
        E = pg.evaluate

        def mira(ok, t):
            if not ok:
                err.append(t)

        async def otra(c, extra=''):
            a = await c.new_page()
            a.on('pageerror', lambda e: err.append(str(e)))
            await a.add_init_script('window.__hold=true;window.__cdwtest=true;' + extra)
            await a.goto('file://' + str(RAIZ / 'dist/index.html')); await a.wait_for_selector('body[data-ready]', timeout=90000)
            return a

        # la gráfica se reinicia: la luz de ambiente vuelve
        LUZ = "() => { H.T(.1); __cdw.draw(); const g = document.querySelector('#gl'), c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(g, 0, 0, 16, 16); return x.getImageData(0, 0, 16, 16).data.reduce((a, v) => a + v, 0) / 1024; }"
        await E("() => { __cdw.fast(true); __cdw.save.name = 'Ana'; __cdw.hub('amparo'); H.T(1); }")
        antes = await E(LUZ)
        await E("async () => { const x = document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise(r => setTimeout(r, 400)); x.restoreContext(); await new Promise(r => setTimeout(r, 600)); }")
        luego = await E(LUZ)
        mira(abs(antes - luego) < 4, f'tras reiniciarse la gráfica cambia la luz: {antes:.1f} → {luego:.1f}')
        # empezar de cero montado en la moto
        await E("() => { const G = __cdw; G.save.done['1.1'] = 1; G.hub('amparo'); G.world.ride('moto'); G.title(); }")
        await pg.wait_for_timeout(400); await pg.click('.new'); await pg.wait_for_timeout(400); await pg.click('.modal .y')
        mira(not await E('() => __cdw.world.me.ride'), 'la partida nueva empieza montada en la moto')
        # dos dedos acercan la mesa, y al levantar uno no se queda nada agarrado
        r = await E("""async () => { const G = __cdw; G.clearUi(); G.startBench(G.LEVELS[0]); G.B.ready = true; await new Promise(r => setTimeout(r, 300)); H.T(1);
          const V = G.view, g = document.querySelector('#gl'), f = (t, id, x) => g.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: 300, bubbles: true, pointerType: 'touch' }));
          f('pointerdown', 5, 400); f('pointerdown', 6, 500); f('pointermove', 6, 600); const z = V.zoom; f('pointerup', 6, 600); f('pointerup', 5, 400); return [z, V.drag]; }""")
        mira(abs(r[0] - 2) < 0.01 and r[1] is None, f'pellizco: {r}')
        # dos pestañas: la que se queda atrás avisa y no pisa a la otra
        c = await b.new_context(viewport={'width': 1000, 'height': 600})
        a1, a2 = await otra(c), await otra(c)
        await a1.evaluate(JUEGA, 'Uno'); await a1.wait_for_timeout(400)
        mira(await a2.locator('#pc').count() == 1 and await a1.locator('#pc').count() == 0, 'la segunda pestaña no avisa')
        await a2.evaluate(JUEGA, 'Dos')
        mira(await a1.evaluate(CLAVE) == 'Uno', 'la pestaña vieja pisa la partida')
        await c.close()
        # sin permiso para guardar: se dice
        c = await b.new_context()
        a = await otra(c, "Storage.prototype.setItem = () => { throw new Error('lleno'); };")
        await a.evaluate(JUEGA, 'Ana')
        mira('no deja guardar' in (await a.evaluate("() => document.querySelector('#toast')?.textContent") or ''), 'no avisa de que no se guarda')
        await b.close()
        fin(err, 'Aguanta un navegador de aula')


asyncio.run(main())
