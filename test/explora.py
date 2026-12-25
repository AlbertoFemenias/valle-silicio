"""Explorar a lo bruto: usar todos los sitios a pie y montado, y mezclar lo que no se suele mezclar (tren con mapa, isla con misión, carrera a medias, foto en la noria…).
Después de cada cosa, el mundo tiene que quedar sano: nada congelado, nadie invisible, y poder echar a andar. Uso: python3 test/explora.py [sitios|mezclas|ir]   ·   «ir»: «Ir solo» a todos los sitios desde siete puntos del valle, a pie y en moto (3 min)"""
import asyncio, os
from nav import *

SANO = r"""() => { const G = __cdw, W = G.world, m = W.me, o = []; H.T(.1);
  if (document.body.className) o.push('clase ' + document.body.className); if (W.frozen) o.push('congelado'); if (W.mode) o.push('modo ' + W.mode.k); if (W.photo) o.push('foto'); if (!W.walk) o.push('sin andar'); if (W.cine) o.push('cine');
  const n = document.querySelectorAll('.modal,#dlg,.cinema,.race,.pho,.pes,.baz').length; if (n) o.push('ventanas ' + n); if (document.querySelectorAll('#hub').length !== 1) o.push('sin pueblo'); if (document.querySelector('#hub.riding')) o.push('interfaz de montado');
  if (G.fun.busy()) o.push('ocupado ' + G.fun.busy()); if (!W.hero.visible) o.push('invisible'); if (Math.abs(W.camera.fov - F0) > .01) o.push('zoom ' + W.camera.fov);
  const g = G.TR.ground(m.x, m.z, m.y + .7); if (Math.abs(m.y - g) > .6) o.push('altura ' + (m.y - g).toFixed(2));
  if (!o.length) { const X = m.x, Z = m.z, R = m.ride; let b = 0; for (let a = 0; a < 8 && b < 1; a++) { W.cy = m.yaw = a * .785; m.v = 0; m.x = X; m.z = Z; m.to = null; W.keys.clear(); W.keys.add('w'); H.T(1.2); b = Math.max(b, Math.hypot(m.x - X, m.z - Z)); } W.keys.clear(); H.T(.3); if (b < 1) o.push('no puede moverse en ' + X.toFixed(1) + ',' + Z.toFixed(1)); W.put2(X, Z); }
  return o; }"""
CURA = "() => { document.querySelectorAll('.modal,#dlg,.cinema,.race,.pho,.pes,.baz').forEach(x => x.remove()); const W = __cdw.world; W.endMode(); W.frozen = W.photo = false; W.cine = null; document.body.className = ''; __cdw.fun.setBusy(null); W.camera.fov = F0; W.camera.updateProjectionMatrix(); __cdw.hub('amparo'); H.T(.3); }"


async def main():
    async with async_playwright() as p:
        err = []; b, pg = await abre(p, 1000, 600, err); E = pg.evaluate; cual = sys.argv[1] if len(sys.argv) > 1 else ''
        await E("""() => { const G = __cdw, s = G.save; Object.assign(s, { name: 'Ana', mono: 1, bici: 1, rides: 2, sp: 20000 }); for (const l of G.LEVELS) s.done[l.id] = s.seals[l.id] = 1; for (const c of G.CHATS) s.chats[c.id] = 'ok'; for (const j of G.JOBS) s.jobs[j.id] = 3;
          Object.assign(s.jg, { gallinas: 9, nieve: 9, arcade: 9 }); s.exa = { 1: 9, 2: 9 }; G.fast(true); G.hub('amparo'); H.T(1); const L = G.world.life; L.sp.length = 0; L.cd.length = 0; window.F0 = G.world.camera.fov; }""")

        # INICIO=1: partida recién empezada, sin ruedas y con el pueblo a medio despertar
        if 'INICIO' in os.environ: await E("() => { const G = __cdw, s = G.save; Object.assign(s, { mono: 0, bici: 0, rides: 0, sp: 256, done: { 1.1: 3 }, seals: { 1.1: 1 }, chats: {}, jobs: {}, jg: {}, exa: {} }); G.hub('amparo'); H.T(1); }")

        async def pasa(n=40):
            for _ in range(n):
                if not await E("() => !!document.querySelector('#dlg')"): break
                await E("() => { document.querySelector('#dlg')?.click(); H.T(.1); }"); await asyncio.sleep(0.04)

        async def T(s): await E('s => H.T(s)', s)

        async def tecla(k, s=0.15): await pg.keyboard.press(k); await asyncio.sleep(s); await T(0.2)

        async def cierra():
            for _ in range(6):
                await pasa()
                if not await E("() => !!document.querySelector('.modal,.pes,.baz,.pho,.race,#dlg')"): break
                await tecla('Escape')

        async def sano(n):
            r = await E(SANO)
            if r: err.append(f'{n}: ' + ' · '.join(r)); await E(CURA)

        async def va(id, ride=None):
            await E("([id, r]) => { const W = __cdw.world, q = W.places[id], o = q.cam; const d = Math.hypot(o.x - q.pos.x, o.z - q.pos.z) || 1; W.put2(q.pos.x + (o.x - q.pos.x) / d * 1.2, q.pos.z + (o.z - q.pos.z) / d * 1.2); W.ride(r); W.push(); H.T(.4); }", [id, ride])

        if cual == 'ir':
            pg.set_default_timeout(580000)
            n, mal = await E(r'''async () => { const G = __cdw, W = G.world, m = W.me, O = [], P = W.places, q = k => [P[k].pos.x, P[k].pos.z]; let u = null, n = 0; Object.assign(W.cb, { use: id => { u = id; }, near() {}, land() {}, goal() {}, arrive() {} });
              for (const r of [null, 'moto']) for (const d of [[0, 28], [95, -70], q('camping'), q('refugio'), [43, 88], q('barro'), q('granja')]) for (const id in P) {
                if (['faro', 'barca', 'gnomo'].includes(id) || P[id].n?.visible === false) continue;
                W.put2(...d); W.push(); W.ride(r); u = null; const [x, z] = q(id); if (Math.hypot(x - m.x, z - m.z) < 4) continue;
                n++; W.goto(id, G.routeTo(m.x, m.z, x, z).slice(1, -1)); for (let i = 0; i < 2400 && !u && (m.to || m.use); i++) H.T(.05);
                if (u !== id) O.push(`${id}, ${r || 'a pie'} desde ${d.map(Math.round)}: se queda a ${Math.hypot(x - m.x, z - m.z).toFixed(1)} m`); } return [n, O]; }''')
            print(n, 'trayectos'); err += mal; await b.close(); return fin(err, 'Ir solo llega siempre')

        if cual != 'mezclas':
            for id in await E("() => Object.keys(__cdw.world.places).filter(k => k !== 'gnomo' && __cdw.world.places[k].n?.visible !== false)"):
                for r in (None,) if 'INICIO' in os.environ else (None, 'moto'):
                    if id in ('faro', 'barca') and r: continue
                    await va(id, r)
                    c = await E("() => [__cdw.world.near, document.querySelector('#use')?.className.includes('hide')]")
                    if (c[0] != id and c[0] is None) or c[1]: err.append(f'{id} {r or "a pie"}: no sale el botón ({c})')
                    await E('id => { __cdw.use(id); }', id); await asyncio.sleep(0.25); await T(1); await asyncio.sleep(0.15)
                    for _ in range(12 if id == 'manzano' else 1): await pasa(); await T(0.8); await asyncio.sleep(0.12)
                    await cierra()
                    if await E('() => !!__cdw.world.mode'):
                        for _ in range(200):
                            await T(1)
                            if await E("() => { const M = __cdw.world.mode; if (M?.can()) M.exit(); return !__cdw.world.mode; }"): break
                    await asyncio.sleep(0.1); await cierra(); await sano(f'{id} {r or "a pie"}')

        if cual != 'sitios':
            M = []
            mezcla = lambda f: M.append(f)

            async def al_tren(k=0):
                await va(['tren', 'tren1', 'tren2'][k])
                for _ in range(1500):
                    if await E("k => { H.T(.1); return __cdw.world.life.stop === k; }", k): break
                await pg.keyboard.press('e'); await asyncio.sleep(0.15)
                assert await E("() => __cdw.world.mode?.k") == 'tren', 'no se sube al tren'

            async def baja(n=1500):
                for _ in range(n):
                    if await E("() => { H.T(.1); return !!__cdw.world.mode?.can(); }"): break
                await tecla('e')

            @mezcla
            async def tren_en_cada_parada():
                for k in range(3):
                    await al_tren(k); await T(8); await baja(); await sano(f'bajar tras subir en {k}')

            @mezcla
            async def tren_con_ventanas():
                await al_tren()
                await T(4); await E("() => __cdw.irA('cine')")
                if 'bajarte' not in (await E("() => document.querySelector('#toast')?.textContent") or ''): err.append('en el tren, «Llévame allí» no dice nada')
                for k in 'mntqcr':
                    await tecla(k, .3); await cierra()
                    r = await E("() => [__cdw.world.mode?.k, document.querySelector('#hub')?.className]")
                    if r != ['tren', 'riding']: err.append(f'tren y tecla {k}: {r}')
                await tecla('b'); await tecla('p', .3); await tecla('Escape', .3)
                await baja()

            @mezcla
            async def tren_y_mision():
                await al_tren(); await T(5); await E("() => { __cdw.play('1.1'); }"); await asyncio.sleep(.6)
                for _ in range(60):
                    if await E("() => !!document.querySelector('#work')"): break
                    await pasa(3); await asyncio.sleep(.1)
                await asyncio.sleep(.5); await pg.click('#tools .out'); await asyncio.sleep(.7)

            @mezcla
            async def noria_a_medias():
                await E("() => { const W = __cdw.world; W.put2(34, 86.5); W.life.board('noria'); H.T(12); }"); await tecla('p', .3); await tecla('Escape', .3); await tecla('m', .3); await tecla('Escape', .3)
                if await E("() => __cdw.world.mode?.k") == 'noria': await tecla('Escape', .3)

            @mezcla
            async def noria_entera(): await E("() => { __cdw.world.life.board('noria'); for (let i = 0; i < 90 && __cdw.world.mode; i++) H.T(1); }")

            async def isla():
                await va('cisne'); await tecla('e', .3)
                assert await E("() => __cdw.world.mode?.k") == 'cisne', 'no se sube al cisne'
                await E("() => { const g = __cdw.world.swans[0]; g.position.x = 68; g.position.z = 101; H.T(.3); }"); await tecla('e', .3)
                assert await E("() => Math.hypot(__cdw.world.me.x - 74, __cdw.world.me.z - 104) < 12"), 'no se desembarca en la isla'

            @mezcla
            async def isla_y_barca(): await isla(); await sano('en la isla'); await va('barca'); await tecla('e'); await T(25)

            @mezcla
            async def isla_ir_solo(): await isla(); await E("() => { __cdw.irA('cine'); }"); await T(25); await asyncio.sleep(.8); await T(60); await cierra()

            @mezcla
            async def isla_mision_y_otra_vez_cisne():
                await isla(); await E("() => __cdw.hub('amparo')"); await va('cisne'); await tecla('e', .3)
                d = await E("() => { const W = __cdw.world, g = W.swans[0]; H.T(.2); return Math.hypot(g.position.x - g.home[0], g.position.z - g.home[1]); }")
                if d > 3: err.append(f'el cisne aparece a {d:.0f} m del muelle')
                await tecla('e')

            @mezcla
            async def cisne_por_todo_el_lago():
                await va('cisne'); await tecla('e', .3)
                r = await E("""() => { const W = __cdw.world, K = W.keys, T = __cdw.TR, o = []; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { K.clear(); K.add(r() < .85 ? 'w' : 's'); const q = r(); if (q < .3) K.add('a'); else if (q < .6) K.add('d'); H.T(1); const g = W.swans[0].position; if (T.land(g.x, g.z) > -.2 && !o.length) o.push([g.x, g.z]); }
                  K.clear(); const g = W.swans[0]; const X = g.position.clone(); let b = 0; for (const k of ['w', 's']) for (const t of ['a', 'd', '']) { K.clear(); K.add(k); if (t) K.add(t); H.T(6); b = Math.max(b, X.distanceTo(g.position)); } K.clear(); if (b < 2) o.push('encallado'); return o; }""")
                if r: err.append(f'cisne en tierra o encallado: {r}')
                await E("() => __cdw.hub('amparo')")

            @mezcla
            async def carrera_cancelada():
                for k in ('vuelta', 'barro', 'bajada'):
                    await va(k); await tecla('e', .3); await pg.click('.modal [data-v="moto"]'); await tecla('Escape', .2); await sano(f'{k}: Escape en la cuenta atrás')
                    await va(k); await tecla('e', .3); await pg.click('.modal [data-v="bici"]'); await asyncio.sleep(.2); await T(1)
                    await E("() => { __cdw.world.keys.add('w'); H.T(3); __cdw.world.keys.clear(); }")
                    for q in 'bmtnqcpre': await tecla(q, .05)
                    if await E("() => __cdw.fun.busy()") != 'carrera': err.append(f'{k}: una tecla corta la carrera')
                    await pg.click('.race .q'); await sano(f'{k}: dejarla a medias')

            @mezcla
            async def carrera_entera():
                for k in ('vuelta', 'barro', 'bajada'):
                    await va(k); await tecla('e', .3); await pg.click('.modal [data-v="moto"]'); await asyncio.sleep(.2)
                    await E("k => { const G = __cdw, W = G.world, r = G.RACES[k], P = r.pts(); for (let v = 0; v < r.laps; v++) for (const q of P) { W.put2(q[0], q[1]); H.T(.1); } }", k); await asyncio.sleep(.2)
                    if '+' not in (await E("() => document.querySelector('.modal')?.textContent") or ''): err.append(f'{k}: no termina')
                    await pg.click('.modal .a'); await asyncio.sleep(.1); await tecla('Escape', .2); await cierra()

            @mezcla
            async def foto_con_zoom():
                await tecla('p', .3); [await pg.click('.pho .z2') for _ in range(4)]; await pg.click('.pho .sh'); await asyncio.sleep(.4); await cierra(); await sano('foto con zoom')
                await tecla('p', .3); await pg.click('.pho .sh'); await asyncio.sleep(.3); await pg.click('.modal .x'); await pg.click('.pho .q')

            @mezcla
            async def charla_y_a_correr():
                for r in (None, 'moto'):
                    n = await E("() => __cdw.world.gente().length")
                    for i in range(n):
                        await E("([i, r]) => { const W = __cdw.world, p = W.gente()[i][1].position; W.put2(p.x + 1.2, p.z + 1.2); W.ride(null); H.T(.1); __cdw.use('@' + W.gente()[i][0]); W.ride(r); H.T(.3); }", [i, r])
                    await sano(f'charlar con todos, {r or "a pie"}')

            @mezcla
            async def helado_y_bici():
                await va('helados'); await tecla('e', .3); await pasa()
                await E("() => document.querySelector('.modal .opt, .modal .btn:not(.x)')?.click()"); await asyncio.sleep(.2); await cierra(); await tecla('b'); await tecla('b'); await tecla(' '); await T(1); await tecla('p', .2); await tecla('Escape')

            @mezcla
            async def tunel_en_marcha():
                for s in (1, -1):
                    for r in ('moto', None):
                        await E("([s, r]) => { const G = __cdw, W = G.world, S = G.TR.ROADS.filter(q => q.kind !== 'dirt').flatMap(q => q.S).filter(p => p.x * s > 118 && p.x * s < 126), a = S[0]; W.put2(a.x, a.z, s * Math.PI / 2); W.ride(r); W.keys.add('w'); }", [s, r])
                        for _ in range(80): await T(.1); await asyncio.sleep(.01)
                        await E('() => __cdw.world.keys.clear()'); await asyncio.sleep(.6); await T(.5)
                        if await E('() => __cdw.world.tunel'): err.append('el túnel se queda a medias')
                        await sano(f'túnel {s} {r}')

            @mezcla
            async def salir_a_la_portada():
                for k in ('tren', 'noria', 'cisne'):
                    await E("k => { __cdw.world.life.board(k); H.T(1); __cdw.title(); H.T(1); }", k); await asyncio.sleep(.2)
                    await pg.click('#title .go'); await asyncio.sleep(1); await pasa(); await sano(f'portada desde {k}')

            for f in M:
                try: await f()
                except Exception as e: err.append(f'{f.__name__}: {str(e)[:200]}')
                await cierra(); await sano(f.__name__); await E("() => __cdw.hub('amparo')")
        await b.close()
        fin(err, 'Se puede explorar sin romper nada')


asyncio.run(main())
