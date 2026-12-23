"""Juega de principio a fin las misiones de ejemplo con ratón y teclado, como lo haría una persona."""
import asyncio
from nav import abre, async_playwright, fin

errores = []

async def main():
    async with async_playwright() as p:
        b, pg = await abre(p, errores=errores)
        T = lambda s=0.3: pg.evaluate('s => H.T(s)', s)
        hay = lambda sel: pg.evaluate('s => !!document.querySelector(s)', sel)

        async def espera(sel, seg=20):
            for _ in range(int(seg * 10)):
                if await hay(sel): return True
                await pg.wait_for_timeout(100); await T(0.1)
            errores.append(f'no aparece {sel}'); await pg.evaluate('__cdw.draw()'); await pg.screenshot(path='/tmp/fallo.png'); raise RuntimeError(sel)

        def di(t): print(' ', t, flush=True)

        async def hasta(sel, seg=40):
            """Pasa los diálogos que vayan saliendo hasta que aparece algo."""
            for _ in range(int(seg * 8)):
                if await hay(sel): return
                if await hay('#dlg'): await pg.keyboard.press('Enter')
                await pg.wait_for_timeout(100); await T(0.1)
            errores.append(f'no aparece {sel}'); await pg.evaluate('__cdw.draw()'); await pg.screenshot(path='/tmp/fallo.png'); raise RuntimeError(sel)

        async def lee():
            """Pasa los diálogos con Intro hasta que no queda ninguno."""
            quieto = 0
            while quieto < 12:
                if await hay('#dlg'): await pg.keyboard.press('Enter'); quieto = 0
                else: quieto += 1
                await pg.wait_for_timeout(90); await T(0.1)

        async def arrastra(pieza, hueco):
            await pg.evaluate("document.querySelector('#toast')?.remove()"); await T(1)
            a, z = await pg.evaluate("([q, h]) => { const V = __cdw.view, v = V.pv.get(q), k = __cdw.B.hueco(h), f = s => [s.x, s.y], P = v.g.position.clone(); return [f(V.screen(P)), f(V.screen(P.set(k.x, .3, k.z)))]; }", [pieza, hueco])
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, steps=4); await pg.mouse.move(*z, steps=4); await pg.mouse.up(); await T(0.4)
            return await pg.evaluate('q => __cdw.B.part(q).en', pieza)

        async def libreta():
            """Resuelve el ejercicio probando opciones o copiando la solución que enseña tras fallar."""
            for _ in range(12):
                if await hay('.ex .fb.ok'): return
                if await hay('.ex .opt:not([disabled])'): await pg.click('.ex .opt:not([disabled])')
                elif await hay('.ex .fb button'): await pg.click('.ex .fb button')
                await pg.wait_for_timeout(80)
            errores.append('la libreta no se sella')

        # portada y llegada
        await pg.fill('#name', 'Ana'); await pg.click('#title .go'); await espera('.cinema .sk'); await pg.click('.cinema .sk'); await hasta('#pred')
        di('misión 1'); await pg.click('#pred .opt[data-i="0"]')
        for q, h in (('r1', 'placa.A1'), ('r2', 'placa.A2')):
            en = await arrastra(q, h)
            if en != h: errores.append(f'arrastrar {q} a {h} la deja en {en}')
        await pg.click('#tools .on1'); await T(1.5); await lee()
        if await arrastra('r1', 'placa.B1') != 'placa.A1': errores.append('encendido deja sacar una pieza')
        await pg.click('#tools .ma'); await espera('.modal .sheet'); await pg.keyboard.press('Escape'); await pg.click('#tools .on1')
        await arrastra('r1', 'placa.B2'); await pg.click('#tools .on1'); await hasta('#res'); await libreta(); await pg.click('#res .go'); await espera('#hub')
        di('móvil')
        await pg.wait_for_timeout(600); await pg.keyboard.press('t'); await espera('.phone'); 
        if await hay('.phone [data-w]'): await pg.click('.phone [data-w]')
        await pg.fill('.phone input', '16'); await pg.keyboard.press('Enter'); await espera('.phone .ok2'); await pg.click('.phone .ok2')
        di('camino de la segunda')
        await espera('#hub'); await pg.evaluate("__cdw.irA('cafeteria')")
        for _ in range(400):
            await T(0.5)
            if await hay('#dlg') or await pg.evaluate("__cdw.world.near === 'cafeteria'"): break
        if not await hay('#dlg'): await pg.keyboard.press('e')
        await espera('#dlg'); await lee()
        if await arrastra('r1', 'placa.A2'): errores.append('la DDR4 entra en una ranura DDR5')
        await arrastra('r2', 'placa.A2'); await arrastra('r3', 'placa.B2'); await pg.click('#tools .on1'); await hasta('.askbox .opt'); await pg.click('.askbox .opt[data-i="1"]'); await hasta('#res'); await libreta(); await pg.click('#res .go')
        di('final')
        await espera('.cinema .sk', 30); await pg.click('.cinema .sk'); await espera('#dip', 30)
        r = await pg.evaluate("({ done: __cdw.save.done, seals: __cdw.save.seals, chats: __cdw.save.chats })"); print(r)
        if len(r['done']) != 2 or len(r['seals']) != 2: errores.append('no queda todo hecho')
        await b.close()

try: asyncio.run(main())
except RuntimeError: pass
fin(errores, 'La partida de ejemplo se juega entera con ratón y teclado')
