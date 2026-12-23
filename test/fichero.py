"""Guarda la partida en un fichero, la abre en un navegador limpio (como si fuera otro ordenador) y comprueba que sigue igual."""
import asyncio, json, pathlib, tempfile
from nav import RAIZ, abre, async_playwright, fin

errores = []

async def main():
    fotos = RAIZ / 'fotos'; fotos.mkdir(exist_ok=True)
    async with async_playwright() as p, asyncio.timeout(240):
        tmp = pathlib.Path(tempfile.mkdtemp())
        b, pg = await abre(p, errores=errores)
        await pg.evaluate("() => { const G = __cdw; G.setSave({ name: 'Ana', done: { 0.1: 2 }, seals: { 0.1: 1 }, sp: 5000, ach: { luz: 1, estreno: 1 }, own: ['hatgorra'], wear: { hat: 'gorra' } }); G.clearUi(); G.hub('fuente'); H.T(1); G.draw(); }")
        if await pg.inner_text('#coins b') != '4,88 KB': errores.append('el monedero no pone 4,88 KB: ' + await pg.inner_text('#coins b'))
        await pg.screenshot(path=str(fotos / 'monedero.png'))
        await pg.evaluate("() => { __cdw.clearUi(); __cdw.fun.shop(1); __cdw.draw(); }"); await pg.screenshot(path=str(fotos / 'bazar.png'))
        await pg.evaluate("() => { __cdw.title(); __cdw.draw(); }"); await pg.click('#title .set'); await pg.wait_for_selector('.fich'); await pg.screenshot(path=str(fotos / 'ajustes.png'))
        async with pg.expect_download() as d: await pg.click('.gu')
        f = tmp / (await d.value).suggested_filename; await (await d.value).save_as(f); print(' ', f.name, f.stat().st_size, 'bytes')
        await b.close()
        b, pg = await abre(p, errores=errores)
        async def elige(ruta):
            await pg.wait_for_timeout(400)  # dos clics seguidos en el mismo botón cuentan como uno
            async with pg.expect_file_chooser() as c: await pg.click('#title .abre')
            await (await c.value).set_files(str(ruta))
        malo = tmp / 'malo.json'; malo.write_text(f.read_text()[:150])
        await elige(malo); await pg.wait_for_selector('#toast')
        if await pg.evaluate("Object.keys(__cdw.save.done).length"): errores.append('un fichero roto cambia la partida')
        await elige(f); await pg.wait_for_function("__cdw.save.name === 'Ana'", timeout=8000)
        s = await pg.evaluate('__cdw.save')
        if (s['sp'], s['done'], s['wear']) != (5000, {'0.1': 2}, {'hat': 'gorra'}): errores.append(f'no llega igual: {s}')
        if 'Ana' not in await pg.inner_text('#title .go'): errores.append('la portada no ofrece seguir')
        if json.loads(await pg.evaluate("localStorage.getItem('valle-silicio-1')"))['name'] != 'Ana': errores.append('no queda guardada en el navegador')
        await pg.evaluate('__cdw.draw()'); await pg.screenshot(path=str(fotos / 'portada2.png'))
        # con una partida empezada, pregunta antes de sustituirla
        await elige(f); await pg.wait_for_selector('.modal'); print(' ', (await pg.inner_text('.modal')).replace('\n', ' ')[:140])
        await b.close()

asyncio.run(main())
fin(errores, 'La partida viaja en un fichero y llega igual')
