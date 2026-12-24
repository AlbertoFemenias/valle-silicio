"""Comprueba que se llega andando a todos los sitios, chispas y cromos. Pásala siempre que cambies terreno, calles o edificios."""
import asyncio
from nav import abre, async_playwright, fin

errores = []
# Solo en barca o saltando con la bici: es a propósito.
APARTE = {f'chispa {i}' for i in range(76, 84)} | {'chispa 46', 'chispa 47', 'cromo 14', 'sitio barca', 'sitio faro'}
INUNDA = r'''async () => { const G = __cdw, W = G.world, m = W.me, L = W.life, S = 0.5, key = (i, j) => (i + 1000) * 4000 + j + 1000, Y = new Map(), q = [[0, 56]], suelo = G.TR.ground;
  L.C.forEach(c => { c.x = c.z = 999; });
  const libre = (x, z, y) => { Object.assign(m, { x, z, y, to: null }); W.push(); return Math.hypot(m.x - x, m.z - z) < 0.12; };
  Y.set(key(0, 56), suelo(0, 28));
  for (let h = 0; h < q.length; h++) { const [i, j] = q[h], y = Y.get(key(i, j)); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, k = key(I, J), x = I * S, z = J * S; if (Y.has(k) || Math.abs(x) > 140 || z < -110 || z > 165 || !W.can(x, z, y) || !libre(x, z, y)) continue; Y.set(k, suelo(x, z, y + 0.7)); q.push([I, J]); } }
  const llega = (x, z, r, y) => { for (let i = Math.floor((x - r) / S); i <= Math.ceil((x + r) / S); i++) for (let j = Math.floor((z - r) / S); j <= Math.ceil((z + r) / S); j++) { const v = Y.get(key(i, j)); if (v !== undefined && Math.hypot(i * S - x, j * S - z) <= r && (y === undefined || Math.abs(v + 1 - y) < 1.7)) return true; } return false; };
  const mal = []; for (const s of L.sp) if (!llega(s.x, s.z, 1.1, s.y)) mal.push('chispa ' + s.i); for (const c of L.cd) if (!llega(c.x, c.z, 1.25, c.y)) mal.push('cromo ' + c.i);
  for (const k in W.places) if (k !== 'gnomo' && !llega(W.places[k].pos.x, W.places[k].pos.z, W.places[k].r || 2)) mal.push('sitio ' + k);
  // los caminos de tierra son terreno: que ninguna explanada los corte
  for (const r of G.TR.ROADS) if (r.kind === 'dirt') r.S.forEach((p, i) => { const a = r.S[i - 1]; if (a && !p.br && !a.br && r.id !== 'barrizal' && Math.abs(suelo(p.x, p.z) - suelo(a.x, a.z)) > 0.75) mal.push('escalón en ' + r.id + ' ' + p.x.toFixed(0) + ',' + p.z.toFixed(0)); });
  return { mal, casillas: Y.size }; }'''

async def main():
    async with async_playwright() as p:
        b, pg = await abre(p, 640, 360, errores)
        await pg.evaluate("() => { const G = __cdw; G.fast(true); G.hub('amparo'); H.T(1); }")
        r = await pg.evaluate(INUNDA); await b.close()
        print(r['casillas'], 'casillas pisables'); errores.extend('no se llega andando: ' + x for x in r['mal'] if x not in APARTE)

asyncio.run(main())
fin(errores, 'Se llega a todo')
