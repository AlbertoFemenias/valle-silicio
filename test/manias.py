"""Manías de quien juega: doble clic en todo, Escape en mal momento y atajos del navegador.
Uso: python3 test/manias.py"""
import asyncio
from nav import *


async def main():
    async with async_playwright() as p:
        err = []
        b, pg = await abre(p, errores=err)
        E = pg.evaluate

        def mira(ok, t):
            if not ok:
                err.append(t)

        ventanas = "() => document.querySelectorAll('.modal').length"
        cierra = "() => document.querySelectorAll('.modal .x, .modal .n').forEach(x => x.click())"
        # doble clic: la ventana se queda abierta, y solo una
        await E("() => { __cdw.fast(true); __cdw.title(); }")
        for s in ['.quees', '.set']:
            await asyncio.sleep(0.6); await pg.dblclick(s); await asyncio.sleep(0.5)
            mira(await E(ventanas) == 1, f'doble clic en {s}: {await E(ventanas)} ventanas'); await E(cierra)
        await E("() => { const G = __cdw; for (const l of G.LEVELS.slice(0, 5)) G.save.done[l.id] = G.save.seals[l.id] = 1; G.save.exa[1] = 8; G.save.mono = 1; G.hub('amparo'); H.T(1); }")
        for s in ['#hub .me', '#hub .ph']:
            await asyncio.sleep(0.6); await pg.dblclick(s); await asyncio.sleep(0.5)
            mira(await E(ventanas) == 1, f'doble clic en {s}: {await E(ventanas)} ventanas'); await pg.keyboard.press('Escape')
        # los atajos del navegador no son del juego
        await asyncio.sleep(0.5)
        r = await E("() => { const e = new KeyboardEvent('keydown', { key: 'r', ctrlKey: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }")
        mira(not r, 'Ctrl+R no recarga')
        # Escape al perder: al pueblo y con sus colores
        await E("async () => { const G = __cdw; G.clearUi(); G.startBench(G.LEVELS[1]); await new Promise(r => setTimeout(r, 400)); G.B.ready = true; for (let i = 0; i < 3; i++) G.B.fallo('tuntun', 'x'); }")
        await asyncio.sleep(1); await pg.keyboard.press('Escape'); await asyncio.sleep(1.5)
        r = await E("() => [document.body.className, !!document.querySelector('#hub'), document.querySelectorAll('.modal').length]")
        mira(r == ['', True, 0], f'Escape al perder: {r}')
        # Escape baja de la noria
        await E("() => { const W = __cdw.world, q = W.places.noria.pos; H.lleva(q.x, q.z); __cdw.use('noria'); }")
        for _ in range(12):
            await asyncio.sleep(0.15); await E("() => H.T(1)"); await pg.keyboard.press('Escape')
        mira(await E("() => !__cdw.world.mode"), 'Escape no baja de la noria')
        # repetir cada misión y salir mientras hablan: se vuelve al pueblo, y las herramientas de la siguiente se ven
        await E("() => { const G = __cdw, s = G.save; for (const l of G.LEVELS) s.done[l.id] = s.seals[l.id] = 1; for (const c of G.CHATS) s.chats[c.id] = 'ok'; Object.assign(s.jg, { gallinas: 9, nieve: 9, arcade: 9 }); s.exa = { 1: 9, 2: 9 }; }")
        for id in await E("() => __cdw.LEVELS.map(l => l.id)"):
            await E("id => { __cdw.fast(true); __cdw.play(id); }", id)
            for _ in range(80):
                if await E("() => !!document.querySelector('#work')"): break
                await pg.keyboard.press('Enter'); await asyncio.sleep(0.05)
            await asyncio.sleep(0.5); await pg.click('#tools .out'); await asyncio.sleep(0.6)
            r = await E("() => [document.body.className, !!document.querySelector('#hub'), !!document.querySelector('#dlg')]")
            mira(r == ['', True, False], f'{id}: al salir a media conversación, {r}')
        await b.close()
        # sin gráficos 3D: se dice, y se dice qué hacer
        b = await p.chromium.launch(args=['--disable-gpu', '--disable-3d-apis'])
        pg = await b.new_page()
        await pg.goto('file://' + str(RAIZ / 'dist/index.html')); await pg.wait_for_timeout(1500)
        mira('aceleración' in await pg.inner_text('body'), 'sin 3D no avisa')
        await b.close()
        fin(err, 'Aguanta las manías')


asyncio.run(main())
