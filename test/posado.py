"""Que nada flote ni estorbe: mide lo que se despega del suelo cada cosa colocada, y busca objetos en la calzada y troncos al aire.
Uso: python3 test/posado.py"""
import asyncio
from nav import *


async def main():
    async with async_playwright() as p:
        b, pg = await abre(p)
        r = await pg.evaluate("""() => {
          const W = __cdw.world, T = __cdw.TR, mal = [];
          // las calles y vías van por tramos largos: su caja no dice nada. Los apoyos de verdad son los de menos de 1,5 m.
          for (const a of W.puestos) {
            const [h, x, z, t] = a.peor;
            if (/strip/.test(a.de) || t > 1.5 || h < 0.35 || h > 1.6) continue;
            if (a.menos > 0.4) mal.push(`flota ${h.toFixed(2)} m en ${x.toFixed(1)}, ${z.toFixed(1)}`);
          }
          const calle = (x, z) => { const n = T.nearestRoad(x, z); return n && n.r.kind !== 'dirt' && n.d < n.r.w - 0.3; };
          for (const c of W.BOX) if (c.hw < 3 && c.hd < 3 && calle(c.x, c.z)) mal.push(`en la calzada, ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`);
          for (const [x, z, s] of W.TREES) {
            if (calle(x, z)) mal.push(`árbol en la calzada, ${x.toFixed(1)}, ${z.toFixed(1)}`);
            // las raíces bajan 0,75 por su tamaño: si la cuesta baja más que eso, asoma el corte
            let m = 0;
            for (let a = 0; a < 6.28; a += 0.5) m = Math.max(m, T.land(x, z) - T.land(x + Math.cos(a) * 0.35 * s, z + Math.sin(a) * 0.35 * s));
            if (m > 0.7 * s) mal.push(`raíz al aire, ${x.toFixed(1)}, ${z.toFixed(1)}`);
          }
          return [W.puestos.length, W.TREES.length, mal];
        }""")
        await b.close()
        n, t, mal = r
        print(f"{n} objetos y {t} árboles revisados")
        for m in mal:
            print("  ✗", m)
        assert not mal, f"{len(mal)} mal puestos"
        print("Todo apoyado")


asyncio.run(main())
