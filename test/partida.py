"""Juega de principio a fin los capítulos que hay, con ratón y teclado, como lo haría una persona: portada, tren, diálogos, mesa, libreta, móvil, juegos, exámenes y prácticas.
Cada gesto se hace de verdad (clic, arrastre, tecla) y se comprueba que ha tenido efecto. --fotos guarda cada misión al empezar y al acabar en fotos/."""
import asyncio, sys
from nav import abre, async_playwright, fin, RAIZ

errores = []
FOTOS = '--fotos' in sys.argv
SOLO = next((a for a in sys.argv[1:] if a[0] != '-'), None)

async def main():
    async with async_playwright() as p:
        b, pg = await abre(p, errores=errores)
        E = pg.evaluate
        T = lambda s=0.3: E('s => H.T(s)', s)
        hay = lambda sel: E('s => !!document.querySelector(s)', sel)
        async def foto(n):
            if FOTOS:
                (RAIZ / 'fotos').mkdir(exist_ok=True); await E('__cdw.draw()'); await pg.screenshot(path=str(RAIZ / f'fotos/{n}.png'))
        async def mal(t):
            errores.append(t); await E('__cdw.draw()'); await pg.screenshot(path='/tmp/fallo.png'); raise RuntimeError(t)
        async def hasta(sel, seg=30):
            """Pasa los diálogos que vayan saliendo hasta que aparece algo."""
            for _ in range(int(seg * 10)):
                if await hay(sel): return
                if await hay('#dlg'): await pg.keyboard.press('Enter')
                if await hay('.cinema .sk'): await E("document.querySelector('.cinema .sk')?.click()")
                await pg.wait_for_timeout(60); await T(0.1)
            await mal(f'no aparece {sel}')
        async def click(sel):
            await pg.locator(sel).first.click(timeout=6000)
        async def punto(a):
            """Dónde está en pantalla lo que pide una acción."""
            r = await E("a => { const V = __cdw.view; V.scene.updateMatrixWorld(true); const p = V.donde(a); if (!p) return null; const s = V.screen(p); return [s.x, s.y]; }", a)
            if not r: await mal(f'no se sabe dónde está {a}')
            return r
        async def arrastra(a, z):
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(a[0] + 9, a[1] + 9); await T(0.1)
            for i in range(1, 9): await pg.mouse.move(a[0] + (z[0] - a[0]) * i / 8, a[1] + (z[1] - a[1]) * i / 8); await T(0.05)
            await pg.mouse.up(); await T(0.2)

        async def hecho(a): return await E("([a, s]) => { const B = __cdw.B; return !B || B.stage !== s || (a[0] === 'marca' ? B.d.marcadas.includes(a[1]) : B.hecha(a)); }", [a, etapa])
        async def gesto(a):
            k, x = a[0], a[1:]
            if k in ('pulsera', 'mano', 'rosca'): await click(f'#herr [data-h="{"pulsera" if k == "pulsera" else x[0]}"]')
            elif k == 'pasta': await click('#herr [data-h="pasta"]'); await click(f'#pop [data-c="{x[0]}"]')
            elif k == 'limpia': await click('#herr [data-h="alcohol"]')
            elif k == 'choca': await click(f'#panel [data-m="{x[0]}"]'); await click(f'#panel [data-m="{x[1]}"]')
            elif k == 'presenta': await click('#panel .pagar')
            elif k in ('compra', 'encarga'):
                if await hay('.tienda .no'): await click('.tienda .no')
                await pg.locator('.tienda .bq').fill(await E("id => __cdw.ART[id].ref", x[0])); await click(f'.tienda [data-art="{x[0]}"]'); await click('.tienda .add')
                if k == 'encarga': await click('.tienda .seg input'); await click('.tienda .pagar')
            elif k == 'seguro': await click('.tienda .cta'); await click('.tienda .seg input')
            elif k == 'prueba': await click(f'#panel [data-c="{x[0]}"]')
            elif k == 'linea':
                n = pg.locator(f'#panel [data-k="{x[0]}"]')
                for i in range(await n.count()):
                    await n.nth(i).click()
                    if await hecho(a): break
            elif k == 'transmite': await click('#panel .tx')
            elif k == 'pide': await click(f'#panel [data-a="{x[0]}"]')
            elif k == 'a':
                v = await E("() => { const B = __cdw.B, q = B.cur.ask; return q.options ? { i: q.good } : { v: typeof q.value === 'function' ? q.value(B) : q.value }; }")
                if 'i' in v: await click(f'#work .opt[data-i="{v["i"]}"]')
                else: await pg.locator('#work input').fill(f"{v['v']:.4g}".replace('.', ',')); await pg.keyboard.press('Enter')
            else:
                await E("document.querySelector('#toast')?.remove()"); await T(0.9)
                p0 = await punto(a if k != 'pon' else ['gira'] if x[0] == 'cpu' else ['asienta', x[0]])
                if k == 'pon':
                    await arrastra(p0, await E("([k, id, h]) => { const V = __cdw.view, O = V.O, PT = O.placa.partes, v = O.placa.localToWorld((h.endsWith('CPU') ? PT.zocalo : PT.ranuras[h.split('.')[1]].pos).clone()), s = V.screen(v); return [s.x, s.y]; }", a))
                elif k == 'quita': await arrastra(p0, [p0[0] - 60, 640])
                else: await pg.mouse.move(*p0); await pg.mouse.down(); await pg.mouse.up()
            await T(0.15)

        async def mesa(nombre):
            """Resuelve lo que haya en la mesa con gestos."""
            nonlocal etapa
            await hasta('#work .g'); await foto(f'{nombre}-antes')
            while True:
                for _ in range(400):
                    s = await E("() => { const B = __cdw.B; return !B || document.querySelector('#work') === null ? { fin: 1 } : { i: B.stage, listo: B.ready, pred: !!document.querySelector('#pred'), n: B.level.stages.length, sol: B.cur && B.cur.sol.map(a => a.map(x => typeof x === 'function' ? 0 : x)) }; }")
                    if s.get('fin') or s.get('listo') or s.get('pred'): break
                    if await hay('#dlg'): await pg.keyboard.press('Enter')
                    await pg.wait_for_timeout(40); await T(0.05)
                if s.get('fin') or not s.get('sol'): return
                etapa = s['i']
                if s['pred']: await click('#pred .opt'); await T(0.1); continue
                for a in s['sol']:
                    if await hecho(a): continue
                    await gesto(a)
                    if a[0] == 'gira': await T(0.6); continue
                    if not await hecho(a):
                        await T(1.2); await gesto(a)
                        if not await hecho(a): await mal(f'{nombre}, etapa {etapa}: el gesto {a} no hace nada')
                for _ in range(60):
                    if await E("s => !__cdw.B || __cdw.B.stage !== s", etapa): break
                    await T(0.2)
                else: await mal(f'{nombre}: no se supera la etapa {etapa}')
                if s['i'] == s['n'] - 1: await foto(f'{nombre}-despues')

        async def responde(caja, sigue):
            """Contesta la pregunta de la libreta, el móvil o el examen. La respuesta buena la da el motor."""
            await pg.wait_for_timeout(30)
            await E("""([caja, sigue]) => { const c = document.querySelector(caja), q = window.__q; if (!q) throw Error('sin pregunta'); const o = i => c.querySelector(`.opt[data-i="${i}"]`).click();
              if (q.tipo === 'O') o(q.good); else if (q.tipo === 'V') { q.goods.forEach(o); c.querySelector('.va').click(); } else if (q.tipo === 'S') q.pasos.forEach(p => o(q.options.indexOf(p)));
              else if (q.tipo === 'P') c.querySelector(`[data-k="${q.clave}"].zz`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
              else { c.querySelector('input').value = q.tipo === 'W' ? q.acepta[0] : String(q.value).replace('.', ','); c.querySelector('form').requestSubmit(); } }""", [caja, sigue])

        etapa = 0
        if SOLO:
            await E("async id => { const G = __cdw, L = G.LEVELS, i = L.findIndex(l => l.id === id); for (const l of L.slice(0, i)) { G.save.done[l.id] = G.save.seals[l.id] = 1; } for (const c of G.CHATS) if (c.before <= id) G.save.chats[c.id] = 'ok'; Object.assign(G.save.jg, { gallinas: 1, nieve: 1 }); G.save.exa[1] = 9; G.play(id); }", SOLO)
            await mesa(SOLO); await b.close(); return
        await foto('portada')
        await pg.fill('#name', 'Alba'); await click('.btn.go'); await hasta('#work .g')
        N = await E('__cdw.LEVELS.length'); ex = 0
        for _ in range(60):
            if await hay('#work'):
                n = await E('__cdw.B.level.id'); await mesa(n if n != 'taller' else f'practica{ex}')
                if n == 'taller':
                    await hasta('.modal .go'); await foto(f'aprobado{ex}'); await click('.modal .go')
                    for _ in range(300):
                        if await hay('.cinema .sk') and not await hay('#hub'): await foto('final'); await E("document.querySelector('.cinema .sk')?.click()")
                        if await hay('#hub'): break
                        await pg.wait_for_timeout(50); await T(0.2)
                    print('  examen', ex, 'aprobado'); continue
                await hasta('#res .sinm'); await foto(f'{n}-libreta'); await click('#res .sinm'); await responde('#res .ex', '')
                if await E("!document.querySelector('#res .btn.go').disabled"): await mal('la página se sella con una sola respuesta')
                await pg.wait_for_timeout(50); await click('#res .otra'); await responde('#res .ex', '')
                await pg.wait_for_timeout(50); await click('#res .btn.go'); print('  ', n, 'hecha', flush=True)
                await hasta('#hub')
                continue
            await hasta('#hub'); await pg.wait_for_timeout(550); await T(0.5)
            g = await E("() => { const g = __cdw.goalNow(); return [g.k, g.j?.id, g.l?.at, g.c?.id]; }")
            if g[0] == 'end': break
            if g[0] == 'chat':
                await click('#hub .btn.go'); await hasta('.phone .rep .hueco'); await foto(f'movil-{g[3]}'); await responde('.rep', '')
                await hasta('.ok2'); await click('.ok2'); await T(0.3); continue
            if g[0] == 'juego':
                await foto(f'pueblo-{g[1]}')
                j = asyncio.ensure_future(E("id => { window.__fin = __cdw.juega({ id, at: __cdw.world.target }); }", g[1])); await j; await T(1.5)
                if g[1] == 'gallinas':
                    await foto('juego-gallinas')
                    for i in range(8):
                        await E("() => { const W = __cdw.world, g = W.gallinero.H.find(g => g.libre); if (g) H.lleva(g.x, g.z); }"); await T(1.2)
                elif g[1] == 'nieve':
                    await pg.wait_for_timeout(50); await foto('juego-nieve')
                    for i in range(60):
                        q = await E("() => { const J = __cdw.juegos._nieve, W = __cdw.world, k = J.K.find(k => k.y > -.3 && k.ko < 0); if (!k) return null; const v = J.gr.localToWorld(k.n.position.clone().setY(1.3)).project(W.camera); return [(v.x + 1) * innerWidth / 2, (1 - v.y) * innerHeight / 2]; }")
                        if q: await pg.mouse.move(*q); await pg.mouse.down(); await pg.mouse.up()
                        await T(0.75)
                    print('    aciertos:', await E('__cdw.juegos._nieve.n'))
                else:
                    await pg.wait_for_timeout(300); await pg.keyboard.press(' '); await pg.wait_for_timeout(600); await foto('juego-arcade'); await pg.wait_for_timeout(2500); await pg.keyboard.press('Escape')
                await hasta('#hub'); 
                for _ in range(80):
                    if await hay('#dlg'): await pg.keyboard.press('Enter')
                    if await E("() => __cdw.goalNow().k !== 'juego' && !document.querySelector('#dlg') && !!document.querySelector('#hub') && !__cdw.world.frozen"): break
                    await pg.wait_for_timeout(80); await T(0.1)
                print('  juego', g[1], await E('JSON.stringify(__cdw.save.jg)')); continue
            # ir andando solo hasta allí y pulsar E
            await foto(f'pueblo-{g[2] or "examen"}{g[3] or ""}')
            await E("() => { const G = __cdw, W = G.world, t = W.target, p = W.places[t]; const c = W.cb; W.stand(t); }"); await T(0.6)
            if not await hay('#use:not(.hide)'): await mal(f'no se puede usar {g}')
            await pg.keyboard.press('e')
            if g[0] == 'examen':
                ex = g[3]; await hasta('.est .go'); await foto(f'examen{ex}'); await click('.est .go')
                for i in range(10): await responde('.est', ''); await click('.est .sg')
                await hasta('.est .pr'); await foto(f'nota{ex}'); await click('.est .pr'); await hasta('#work .g')
            else: await hasta('#work .g')
        else: errores.append('no se llega al final')
        n = await E('Object.keys(__cdw.save.done).length')
        if n != N: errores.append(f'solo se han hecho {n} misiones de {N}')
        for k, v in (await E('window.__mal || {}')).items():
            if v > 2: errores.append(f'{k} ({v} veces)')
        await foto('continuara'); print('  bytes:', await E('__cdw.save.sp'), '· exámenes:', await E('JSON.stringify(__cdw.save.exa)')); await b.close()

try: asyncio.run(main())
except RuntimeError: pass
fin(errores, 'Partida completa')
