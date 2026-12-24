// Que el valle no vuelva a llenarse de baches: mide los cambios bruscos de pendiente en la hierba y al rodar por cada camino.
import assert from 'node:assert';
import { ROADS, X0, X1, Z0, Z1, land, ground, kindAt } from '../src/terrain.js';
import { layout } from '../src/town.js';

layout();
const L = [];
for (let z = Z0 + 1; z < Z1; z++)
  for (let x = X0 + 1; x < X1; x++) {
    const h = land(x, z);
    if (kindAt(x, z) || h < 0.2 || h > 20) continue;
    L.push(Math.abs((land(x - 1, z) + land(x + 1, z) + land(x, z - 1) + land(x, z + 1)) / 4 - h));
  }
L.sort((a, b) => a - b);
const p95 = L[Math.floor(L.length * 0.95)];
assert(p95 < 0.125, `la hierba tiene baches: ${p95.toFixed(3)}`);
for (const r of ROADS) {
  if (r.id === 'barrizal') continue; // aquí los saltos son a propósito
  const S = r.S,
    y = i => ground(S[i].x, S[i].z);
  for (let i = 2; i < S.length - 2; i++) {
    const c = Math.abs(y(i - 1) + y(i + 1) - 2 * y(i));
    assert(c < 0.24, `escalón de ${c.toFixed(2)} m en ${r.name}, ${S[i].x.toFixed(0)}, ${S[i].z.toFixed(0)}`);
  }
}
console.log(`relieve: ${L.length} puntos de hierba y ${ROADS.length} caminos sin baches, bien`);
