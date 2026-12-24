"""Lo que se gana con la historia: sin caña no se pesca, sin ruedas no se corre y el bazar no vende lo que no sirve.
Además pesca, compra y sale por las bravas en cada momento.
Uso: python3 test/ganado.py"""
import asyncio, sys
from nav import *

TIENDA = "() => { __cdw.fun.shop(); const t = [...document.querySelectorAll('.baz [data-c]')].map(b => b.textContent); document.querySelector('.baz .x').click(); return t; }"
CARRERA = "k => { __cdw.fun.race(k); const v = [...document.querySelectorAll('.modal [data-v]')].map(b => b.dataset.v); document.querySelector('.modal .x').click(); return v; }"


async def main():
    async with async_playwright() as p:
        err = []
        b, pg = await abre(p, errores=err)
        E = pg.evaluate

        def mira(ok, t):
            if not ok:
                err.append(t)

        libre = "() => [document.body.className, __cdw.world.frozen, !!__cdw.world.cine, document.querySelectorAll('.pes, .baz').length]"
        await E("() => { const G = __cdw; G.fast(true); G.save.done['1.1'] = 3; G.save.seals['1.1'] = 1; G.save.sp = 9000; G.hub('amparo'); H.T(1); }")
        # con las manos vacías
        r = await E(TIENDA); mira(r == ['Abrigos', 'Bufandas', 'Mochilas', 'Gorros'], f'el bazar vende de más: {r}')
        for k in ['barro', 'bajada', 'vuelta']:
            r = await E(CARRERA, k); mira(r == [], f'{k}: se corre sin ruedas: {r}')
        await E("() => { __cdw.fun.fish(); }"); await asyncio.sleep(0.4)
        mira(await E("() => !document.querySelector('.pes') && !__cdw.fun.cana()"), 'se pesca sin caña')
        await E("() => { __cdw.clearUi(); document.body.classList.remove('talking'); __cdw.world.frozen = false; }")
        # con monopatín
        await E("() => { __cdw.save.mono = 1; }")
        r = await E(TIENDA); mira('Monopatín' in r and 'Cascos' in r and 'Bici' not in r and 'Timbres' not in r, f'con monopatín: {r}')
        r = [await E(CARRERA, k) for k in ['barro', 'bajada', 'vuelta']]; mira(r == [[], ['mono'], ['mono']], f'con monopatín se corre: {r}')
        # con bici y con minimoto
        await E("() => { __cdw.save.bici = 1; }"); r = await E(CARRERA, 'barro'); mira(r == ['bici'], f'con bici: {r}')
        await E("() => { __cdw.save.rides = 2; }"); r = await E(CARRERA, 'barro'); mira(r == ['bici', 'moto'], f'con minimoto: {r}')
        # la caña llega con 2.3
        await E("() => { __cdw.save.done['2.3'] = 3; }"); mira(await E("() => __cdw.fun.cana()"), 'sin caña después de 2.3')
        r = await E(TIENDA); mira(r[-1] == 'Pesca' and len(r) == 10, f'con todo: {r}')
        # probarse algo sin pagar no lo deja puesto; pagándolo, sí, y solo una vez
        r = await E("""() => { const G = __cdw, s = G.save, q = x => document.querySelector('.baz ' + x), a = s.sp;
          G.fun.shop(3); document.querySelectorAll('.baz [data-i]')[4].click(); H.T(.3); const puesto = !!G.world.hero.parts.xhat; q('.x').click(); H.T(.3);
          const sin = !G.world.hero.parts.xhat && s.sp === a && !s.wear.hat;
          G.fun.shop(3); document.querySelectorAll('.baz [data-i]')[4].click(); q('footer .btn').click(); q('footer .btn').click(); q('.x').click(); H.T(.3);
          const c = a - s.sp; return [puesto, sin, c, s.wear.hat, !!G.world.hero.parts.xhat]; }""")
        mira(r[0] and r[1] and r[3] == 'gorra' and r[4] and r[2] in (768, 512), f'comprar: {r}')
        # pescar una de cada: con cabeza salen todas; a lo bruto, las grandes parten el hilo
        r = await E("""() => { const G = __cdw, W = G.world, o = {}; H.lleva(4.1, 85.5, 0);
          for (const id of ['trucha', 'carpa', 'perca', 'lucio', 'cangrejo', 'bota', 'bombilla', 'llave', 'anguila']) {
            G.fun.fish(); const P = G.fun._fish; P.pon(id); let k = 0;
            while (P.e.fase === 'pelea' && k++ < 2400) { const e = P.e; P.rumbo(e.tira ? e.lado * .85 : 0); if (e.tension > .7) P.arriba(); else if (!e.tira || e.tension < .45) P.abajo(); W.pasoExtra(1 / 30); }
            H.T(.1); o[id] = P.e.fase; P.arriba(); P.quit(); }
          G.fun.fish(); const P = G.fun._fish; P.pon('lucio'); P.abajo(); for (let k = 0; k < 300 && P.e.fase === 'pelea'; k++) W.pasoExtra(1 / 30); o.bruto = P.e.fase; P.quit(); return o; }""")
        mira(r.pop('bruto') == 'apunta', 'tirando a lo bruto se saca un lucio')
        mira(all(v == 'premio' for v in r.values()), f'no salen: {r}')
        mira(await E("() => !!(__cdw.save.ach.pez && __cdw.save.ach.anguila && __cdw.save.ach.peces)"), 'faltan logros de pesca')
        # salir con Escape en cualquier momento deja todo como estaba
        for paso in ["1", "__cdw.fun._fish.abajo()", "__cdw.fun._fish.abajo(), H.T(.3), __cdw.fun._fish.arriba()", "__cdw.fun._fish.pon('carpa')"]:
            await E("() => { __cdw.fun.fish(); H.T(.5); }"); await E(paso); await E("() => H.T(.2)")
            await pg.keyboard.press('Escape'); await E("() => H.T(.2)")
            r = await E(libre); mira(r == ['', False, False, 0], f'Escape pescando ({paso}): {r}')
        await E("() => { __cdw.fun.shop(); H.T(.2); }"); await pg.keyboard.press('Escape'); await E("() => H.T(.2)")
        r = await E(libre); mira(r == ['', False, False, 0], f'Escape en el bazar: {r}')
        await b.close()
        print('\n'.join('✗ ' + e for e in err) if err else 'Cada cosa, cuando te la has ganado')
        sys.exit(bool(err))


asyncio.run(main())
