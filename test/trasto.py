"""Un trasto con ratón: pulsa cualquier cosa en cualquier momento, desde partidas en puntos distintos. Busca errores, pantallas sin salida y botones que no caben.
   python3 test/trasto.py [semillas] [pasos] [semilla inicial] [doble]   (doble: hace doble clic en todo)"""
import asyncio, random, sys
from nav import abre, async_playwright, fin
errores = []
DOBLE = 'doble' in sys.argv
N, PASOS = int((sys.argv + ['6'])[1]), int((sys.argv + ['6', '220'])[2] if len(sys.argv) > 2 else 220)
MIRA = r'''() => { const v = [...document.querySelectorAll('#ui button, #ui a.btn, #ui input')].filter(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return r.width && s.visibility !== 'hidden' && !b.disabled && b.closest('#ui'); });
  const M = [...document.querySelectorAll('.modal')].at(-1), L = v.filter(b => !M || M.contains(b));
  const fuera = L.filter(b => { const r = b.getBoundingClientRect(); return !b.closest('.sheet,.phone,#panel,#work,.fichas') && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1); }).map(b => b.textContent.trim().slice(0, 30));
  const corta = L.filter(b => b.tagName !== 'INPUT' && b.scrollWidth > b.clientWidth + 3 && b.clientWidth > 20).map(b => b.className + ':' + b.textContent.trim().slice(0, 30));
  return { n: L.length, dlg: !!document.querySelector('#dlg'), algo: !!document.querySelector('#title,#hub,#work,.modal,#dlg,.cinema,.race,.pho,.mg,#skip,#perd'), fuera, corta }; }'''
async def uno(p, sem):
    r = random.Random(sem); ancho = r.choice([(1280, 720), (1366, 768), (1024, 600), (1920, 1080)]); mios = []
    b, pg = await abre(p, *ancho, errores=mios); E = pg.evaluate; traza = []
    pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
    await pg.context.route('**/*', lambda x: x.abort() if x.request.url.startswith('http') else x.continue_())
    await E("([k, all]) => { const G = __cdw, L = G.LEVELS; for (const l of L.slice(0, k)) { G.save.done[l.id] = 2; if (Math.random() < .8) G.save.seals[l.id] = 1; } G.save.all = all; if (k > 5) G.save.exa[1] = 8; G.save.name = 'María-José Fernández'; G.save.sp = 5000; G.save.mono = k > 4 ? 1 : 0; G.title(); }", [r.randrange(0, 10), r.random() < .2])
    nada = 0
    for i in range(PASOS):
        try: s = await E(MIRA)
        except Exception as e: mios.append('caída: ' + str(e)[:200]); break
        for f in s['fuera']: mios.append(f'{ancho} botón fuera de la pantalla: «{f}» tras {traza[-1:]}')
        for f in s['corta']: mios.append(f'{ancho} texto cortado: «{f}»')
        nada = 0 if s['algo'] else nada + 1
        if nada > 25: await E('__cdw.draw()'); await pg.screenshot(path=f'/tmp/trasto{sem}.png'); mios.append(f'pantalla sin nada que hacer tras {traza[-6:]}'); break
        d = r.random()
        if d < .55 and s['n']:
            t = await E(r'''([k, doble]) => { const M = [...document.querySelectorAll('.modal')].at(-1), L = [...document.querySelectorAll('#ui button, #ui a.btn')].filter(b => b.getBoundingClientRect().width && !b.disabled && (!M || M.contains(b)) && b.tagName !== 'A' && !/ju2|abre|\bab\b/.test(b.className)); const b = L[Math.floor(k * L.length)]; if (!b) return ''; const t = b.className + '|' + b.textContent.trim().slice(0, 40); b.click(); if (doble === 1) b.click(); if (doble === 2) setTimeout(() => b.click(), 60); return t; }''', [r.random(), r.randrange(3) if DOBLE else 0])
            traza.append(t)
        elif d < .68: k = r.choice(['Escape', 'Enter', 'e', 'm', 't', 'n', 'q', 'c', 'b', 'p', 'r', ' ', 'h', 'x']); traza.append('tecla ' + k); await pg.keyboard.press(k)
        elif d < .84: x, y = r.randrange(ancho[0]), r.randrange(ancho[1]); traza.append(f'clic {x},{y}'); await pg.mouse.click(x, y)
        elif d < .9: await pg.mouse.move(r.randrange(ancho[0]), r.randrange(ancho[1])); await pg.mouse.down(); await pg.mouse.move(r.randrange(ancho[0]), r.randrange(ancho[1]), steps=4); await pg.mouse.up(); traza.append('arrastre')
        elif d < .95: await E("() => { const i = document.querySelector('#ui form input'); if (i) { i.value = ['12', '51,2', 'hola', '', '-3', '1e99', '<b>x</b>'][Math.floor(Math.random() * 7)]; i.form.requestSubmit(); } }"); traza.append('formulario')
        else: await pg.keyboard.down('w'); await E('s => H.T(s)', r.random() * 2); await pg.keyboard.up('w')
        await E('s => H.T(s)', r.random() * .4); await pg.wait_for_timeout(r.randrange(0, 90))
        m = await E("() => { const s = __cdw.save, o = []; if (!(s.sp >= 0) || !Number.isInteger(s.sp)) o.push('dinero raro: ' + s.sp); for (const k of ['cards', 'own', 'spk']) if (new Set(s[k]).size !== s[k].length) o.push(k + ' repetido: ' + s[k]); if (document.querySelectorAll('.modal').length > 1) o.push('dos ventanas a la vez: ' + [...document.querySelectorAll('.modal')].map(m => m.innerText.slice(0, 40)).join(' / ')); if (document.querySelectorAll('#work').length > 1 || document.querySelectorAll('#hub').length > 1 || document.querySelectorAll('#dlg').length > 1) o.push('interfaz repetida'); return o; }")
        for x in m: mios.append(f'{x} tras {traza[-2:]}')
        if any('ERR' in m or 'annot' in m or 'undefined' in m or 'not a' in m for m in mios): mios.append(f'  semilla {sem}, paso {i}, venía de {traza[-8:]}'); break
    try: mios += [f'{ancho} {k} ({v})' for k, v in (await E('window.__mal || {}')).items() if v > 3]
    except Exception: pass
    u = [*dict.fromkeys(mios)]; print(f'  semilla {sem} {ancho}: {i + 1} pasos, {len(u)} cosas', flush=True); errores.extend(u[:8]); await b.close()
async def main():
    async with async_playwright() as p:
        for s in range(N): await uno(p, int(sys.argv[3]) + s if len(sys.argv) > 3 else s)
asyncio.run(main()); fin([*dict.fromkeys(errores)], 'Aguanta los porrazos')
