"""Fotos para mirar el resultado: python3 test/foto.py 0.1 0.2 amparo cafeteria → fotos/. Acepta misiones (al empezar y resueltas) y sitios del pueblo."""
import asyncio, sys
from nav import RAIZ, abre, async_playwright

async def main():
    d = RAIZ / 'fotos'; d.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b, pg = await abre(p, 1366, 768)
        await pg.evaluate("() => __cdw.fast(true)")
        for q in sys.argv[1:] or ['0.1', 'amparo']:
            if await pg.evaluate("q => !!__cdw.level(q)", q):
                await pg.evaluate("q => { const G = __cdw; G.clearUi(); G.startBench(G.level(q)); H.T(1); __cdw.draw(); }", q); await pg.screenshot(path=str(d / f'{q}_inicio.png'))
                await pg.evaluate("q => { const G = __cdw, B = G.B; for (const s of G.level(q).stages) for (const a of s.sol) B.act(a); H.T(1.5); __cdw.draw(); }", q); await pg.screenshot(path=str(d / f'{q}_resuelta.png'))
            else:
                await pg.evaluate("q => { const G = __cdw; G.hub(q); H.T(1); __cdw.draw(); }", q); await pg.screenshot(path=str(d / f'{q}.png'))
            print('fotos/', q, sep='')
        await b.close()

asyncio.run(main())
