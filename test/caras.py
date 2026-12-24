"""Caras pegadas: busca en todo el mapa superficies que están en el mismo plano, mirando al mismo sitio y con distinto color. Son las que parpadean.
Uso: python3 test/caras.py"""
import asyncio
from nav import *

BUSCA = r"""() => {
  const W = __cdw.world, S = W.scene, REJ = new Map(), T = [], MIN = 0.012, SEP = 0.004;
  S.updateMatrixWorld(true);
  const color = (o, m, g, i) => { const c = g.attributes.color && m.vertexColors ? [g.attributes.color.getX(i), g.attributes.color.getY(i), g.attributes.color.getZ(i)] : [m.color?.r ?? 1, m.color?.g ?? 1, m.color?.b ?? 1]; return c.map(v => Math.round(v * 40)).join() + (m.map ? '#' + m.map.uuid.slice(0, 4) : ''); };
  S.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || Array.isArray(o.material) || o.userData.suelo || o.material.userData.suelo || o.isReflector) return;
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    const m = o.material; if (m.transparent && (m.opacity < 0.99 || !m.depthWrite)) return;
    const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, M = o.matrixWorld.elements;
    const v = i => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; };
    for (let k = 0; k < n; k += 3) {
      const ia = I ? I.getX(k) : k, a = v(ia), b = v(I ? I.getX(k + 1) : k + 1), c = v(I ? I.getX(k + 2) : k + 2);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const L = Math.hypot(...N); if (L / 2 < MIN) continue; N = N.map(q => q / L);
      if (N[1] < -0.6) continue; // lo que mira al suelo no se ve
      if (m.side === 1) N = N.map(q => -q);
      T.push({ a, b, c, N, d: N[0] * a[0] + N[1] * a[1] + N[2] * a[2], q: color(o, m, g, ia), A: L / 2 });
    }
  });
  const eje = N => Math.abs(N[1]) > 0.7 ? [0, 2] : Math.abs(N[0]) > Math.abs(N[2]) ? [1, 2] : [0, 1];
  T.forEach((t, i) => { const [e, f] = eje(t.N); t.p = [t.a, t.b, t.c].map(v => [v[e], v[f]]); t.e = e * 3 + f; t.b0 = [Math.min(...t.p.map(p => p[0])), Math.min(...t.p.map(p => p[1])), Math.max(...t.p.map(p => p[0])), Math.max(...t.p.map(p => p[1]))]; });
  const corta = (A, B) => { // área común de dos triángulos
    const s = (B[1][0] - B[0][0]) * (B[2][1] - B[0][1]) - (B[1][1] - B[0][1]) * (B[2][0] - B[0][0]) > 0 ? 1 : -1; let P = A;
    for (let i = 0; i < 3 && P.length; i++) { const p = B[i], q = B[(i + 1) % 3], f = v => s * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0])), O = [];
      for (let j = 0; j < P.length; j++) { const a = P[j], b = P[(j + 1) % P.length], x = f(a), y = f(b); if (x >= 0) O.push(a); if (x * y < 0) { const t = x / (x - y); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } P = O; }
    let r = 0, cx = 0, cy = 0; for (let j = 0; j < P.length; j++) { const a = P[j], b = P[(j + 1) % P.length]; r += a[0] * b[1] - a[1] * b[0]; cx += a[0] / P.length; cy += a[1] / P.length; } return [Math.abs(r / 2), cx, cy]; };
  const C = 2.5, out = new Map();
  T.forEach((t, i) => { const h = Math.round(t.N[0] * 12) + ',' + Math.round(t.N[1] * 12) + ',' + Math.round(t.N[2] * 12);
    for (let x = Math.floor(t.b0[0] / C); x <= t.b0[2] / C; x++) for (let y = Math.floor(t.b0[1] / C); y <= t.b0[3] / C; y++) { const base = t.e + '|' + h + '|' + x + '|' + y + '|', z = Math.round(t.d / 0.05);
      for (const dz of [z - 1, z, z + 1]) for (const j of REJ.get(base + dz) || []) { const s = T[j]; if (s.q === t.q || t.vis === j) continue;
        if (s.N[0] * t.N[0] + s.N[1] * t.N[1] + s.N[2] * t.N[2] < 0.9995) continue;
        const hx = (Math.max(s.b0[0], t.b0[0]) + Math.min(s.b0[2], t.b0[2])) / 2; if (Math.max(s.b0[0], t.b0[0]) >= Math.min(s.b0[2], t.b0[2]) || Math.max(s.b0[1], t.b0[1]) >= Math.min(s.b0[3], t.b0[3])) continue;
        if (Math.abs(t.N[0] * s.a[0] + t.N[1] * s.a[1] + t.N[2] * s.a[2] - t.d) > SEP) continue;
        const [A, cx, cy] = corta(t.p, s.p); if (!(A > 0.004)) continue;
        const [e, f] = eje(t.N), g = 3 - e - f, m = [0, 0, 0]; m[e] = cx; m[f] = cy; m[g] = (t.d - t.N[e] * cx - t.N[f] * cy) / t.N[g];
        const key = [Math.round(m[0] * 2), Math.round(m[1] * 2), Math.round(m[2] * 2), h, [s.q, t.q].sort().join('/')].join('|');
        const o = out.get(key) || { A: 0, m, N: t.N, n: t.N.map(v => +v.toFixed(2)), q: [s.q, t.q] }; if (o.ult !== i + ':' + j) { o.A += A; o.ult = i + ':' + j; } out.set(key, o); }
      const kk = base + z; REJ.has(kk) ? REJ.get(kk).push(i) : REJ.set(kk, [i]); } });
  // dentro de un sólido no se ve: hacia fuera, lo primero que se cruza es una cara por detrás
  const tapado = o => { let best = 60, atras = false; const O = o.m.map((v, k) => v + o.N[k] * 0.006), D = o.N;
    for (const t of T) { const de = t.N[0] * D[0] + t.N[1] * D[1] + t.N[2] * D[2]; if (Math.abs(de) < 1e-3) continue; const r = (t.d - t.N[0] * O[0] - t.N[1] * O[1] - t.N[2] * O[2]) / de; if (r < 0 || r > best) continue;
      const [e, f] = eje(t.N), x = O[e] + D[e] * r, y = O[f] + D[f] * r; if (x < t.b0[0] || x > t.b0[2] || y < t.b0[1] || y > t.b0[3]) continue; const [a, b, c] = t.p, k = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), s1 = k(a, b), s2 = k(b, c), s3 = k(c, a);
      if ((s1 < 0 || s2 < 0 || s3 < 0) && (s1 > 0 || s2 > 0 || s3 > 0)) continue; best = r; atras = de > 0; }
    return atras || best < 0.02; };
  return [T.length, [...out.values()].filter(o => !tapado(o)).sort((a, b) => b.A - a.A).map(o => [o.A.toFixed(3), o.m.map(v => v.toFixed(2)).join(','), o.n.join(','), o.q.join('  /  ')])];
}"""


async def main():
    async with async_playwright() as p:
        b, pg = await abre(p)
        await pg.evaluate("() => { const G = __cdw; G.fast(true); G.hub('amparo'); H.T(1); G.world.escena({ todolisto: true, nieve: 0 }); }")
        n, mal = await pg.evaluate(BUSCA)
        await b.close()
        print(f"{n} triángulos revisados")
        for m in mal:
            print("  ✗", *m, sep="  ")
        # por debajo de un palmo cuadrado no se aprecia
        mal = [m for m in mal if float(m[0]) > 0.045]
        assert not mal, f"{len(mal)} parejas de caras pegadas"
        print("Nada parpadea")


if __name__ == "__main__":
    asyncio.run(main())
