"""Juega mal a propósito: se pierde la misión probando al tuntún o tocando con corriente, no se vuelve sin contestar bien, y al volver se sigue en el mismo paso."""
import asyncio, sys
from nav import abre, async_playwright, fin, RAIZ
errores = []
FOTOS = '--fotos' in sys.argv

async def main():
    async with async_playwright() as p:
        b, pg = await abre(p, errores=errores); E = pg.evaluate; T = lambda s: E('s => H.T(s)', s)
        hay = lambda s: E('s => !!document.querySelector(s)', s)
        async def foto(n):
            if FOTOS: await E('__cdw.draw()'); await pg.screenshot(path=str(RAIZ / f'fotos/{n}.png'))
        def mira(c, t):
            if not c: errores.append(t)
        async def abre_mision(i): await E("id => { const G = __cdw; G.clearUi(); G.startBench(G.level(id)); G.stage(0); H.T(1); }", i); await pg.wait_for_timeout(100)
        async def espera(s):
            for _ in range(80):
                if await hay(s) and not await hay('#dlg'): return True
                if await hay('#dlg'): await pg.keyboard.press('Enter')
                await pg.wait_for_timeout(100); await T(0.05)
            errores.append('no aparece ' + s); return False
        async def contesta(bien):
            await E("""bien => { const q = window.__q, c = document.querySelector('.perd .hueco'), o = i => c.querySelector(`.opt[data-i="${i}"]`).click();
              if (q.tipo === 'O') o(bien ? q.good : (q.good + 1) % q.options.length); else if (q.tipo === 'V') { (bien ? q.goods : q.goods.slice(1)).forEach(o); if (!bien && q.goods.length < 2) o(q.options.findIndex((_, i) => !q.goods.includes(i))); c.querySelector('.va').click(); }
              else if (q.tipo === 'S') (bien ? q.pasos : [...q.pasos].reverse()).forEach(p => o(q.options.indexOf(p))); else if (q.tipo === 'P') c.querySelector(`[data-k="${bien ? q.clave : 'M2'}"].zz`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
              else for (let i = 0; i < (bien ? 1 : 2); i++) { c.querySelector('input').value = bien ? (q.tipo === 'W' ? q.acepta[0] : String(q.value).replace('.', ',')) : '7777'; c.querySelector('form').requestSubmit(); } }""", bien)
            await pg.wait_for_timeout(60)
        # 1 · contestar por descarte: con cuatro opciones no se llega a la buena
        await E('__cdw.setSave({ sp: 1000 })'); await abre_mision('1.3')
        await pg.locator('#work .opt[data-i="1"]').click(); await espera('#work input')
        for i in (150, 160, 170): await pg.fill('#work input', str(i)); await pg.keyboard.press('Enter'); await foto(f'fallo-{i}')
        mira(await E('!!__cdw.B.perdida'), 'por descarte no se pierde'); await pg.wait_for_timeout(500); await foto('perdida')
        await espera('.perd .sinm'); await foto('perdida-repaso'); await pg.click('.perd .sinm')
        mira(await E('__cdw.save.sp') == 936, 'no se descuenta')
        mira(not await hay('.perd .rein'), 'se puede volver sin contestar')
        await contesta(False); mira(not await hay('.perd .rein'), 'se vuelve con una respuesta mala'); await pg.click('.perd .otra')
        await contesta(True); await pg.click('.perd .rein'); await pg.wait_for_timeout(700)
        mira(await E('!!document.querySelector("#work") && __cdw.B.fails === 1 && __cdw.B.stage === 1 && !document.body.classList.contains("perdida")'), 'no se vuelve al mismo paso')
        # 2 · tocar con corriente
        await abre_mision('1.5'); mira(await E("() => { const B = __cdw.B; B.act(['enchufa', true]); B.act(['on']); B.act(['quita', 'r1']); return !!B.perdida && B.perdida.titulo === 'CHISPAZO'; }"), 'tocar con corriente no hace perder')
        await pg.wait_for_timeout(500); await foto('chispazo'); await espera('.perd .sal'); await pg.click('.perd .sal'); await pg.wait_for_timeout(800); mira(await hay('#hub'), 'no se puede dejar')
        # 3 · en la primera misión, el primer despiste solo avisa
        await abre_mision('1.1'); mira(await E("() => { const B = __cdw.B; B.act(['quita', 'r1']); return !B.perdida && B.fails === 1; }"), 'la 1.1 tiene que avisar antes')
        await b.close()
asyncio.run(main()); fin(errores, 'Se pierde cuando toca, y se vuelve sabiendo más')
