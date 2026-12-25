// Última pasada al relieve: quita baches, escalones y surcos que dejan las explanadas y los caminos al ir uno encima de otro.
// La tierra «se asienta»: cada punto libre se acerca a la media de sus vecinos. Lo que tiene que estar a su altura no se toca.
import { X0, X1, Z0, Z1, NX, NZ, RIVER, DAM, BOCAS, ARROYO, CIMA, land, kindAt, water, resD, piso } from './terrain.js';
import { calle, cerca } from './red.js';
import { clamp } from './util.js';

export function alisa(casas) {
  const n = NX * NZ,
    A = new Float32Array(n),
    B = new Float32Array(n),
    M = new Float32Array(n),
    k = (x, z) => (z - Z0) * NX + x - X0;
  // bajo una casa (y un metro alrededor) no se mueve nada
  const solar = (x, z) =>
    casas.some(b => {
      const s = Math.sin(b.yaw),
        c = Math.cos(b.yaw),
        u = (x - b.x) * c - (z - b.z) * s,
        v = (x - b.x) * s + (z - b.z) * c;
      return Math.abs(u) < b.w / 2 + 1 && Math.abs(v + b.d / 2) < b.d / 2 + 1.5;
    });
  // delante de una boca de túnel, y encima de ella, la tierra está puesta a medida de la piedra
  const boca = (b, x, z) => {
    const d = Math.hypot(b.x - x, b.z - z);
    if (d > 21) return false;
    const s = Math.sin(b.yaw),
      c = Math.cos(b.yaw),
      v = -((x - b.x) * s + (z - b.z) * c),
      u = Math.abs((x - b.x) * c - (z - b.z) * s);
    return v < 3 ? d < 19 : u < b.r + 7 && v < 12;
  };
  const rio = (x, z) => {
    for (const p of RIVER.S)
      if (Math.abs(p.x - x) < 5.2 && Math.abs(p.z - z) < 5.2 && Math.hypot(p.x - x, p.z - z) < 5.2) return true;
    return false;
  };
  for (let z = Z0; z <= Z1; z++)
    for (let x = X0; x <= X1; x++) {
      const q = k(x, z),
        h = (A[q] = land(x, z)),
        t = kindAt(x, z);
      if (x === X0 || x === X1 || z === Z0 || z === Z1) continue;
      // el arcén de las calles se asienta; la calzada, la acera y su borde, no
      const L = cerca(x, z),
        cc = calle(x, z, L);
      if (cc.hay && Math.min(cc.a, cc.e) < 1.2) continue;
      let m = 0.8 - 0.5 * clamp((h - 16) / 10);
      if (t === 3) {
        // de los caminos de tierra, solo el borde, y sin mover el circuito
        const c = L.filter(q => q.r.kind === 'dirt').sort((a, b) => a.d - b.d)[0];
        if (!c || c.r.id === 'barrizal' || c.d < c.r.w + 0.4) continue;
        m = 0.4;
      } else if (t === 5) {
        // de los solares, el reborde: lo justo para que no quede un canto
        let borde = false;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) borde ||= kindAt(x + i, z + j) === 0;
        if (!borde || solar(x, z)) continue;
        m = 0.25;
      } else if (t === 2 || t === 4) continue;
      if (L.length) {
        const c = calle(x, z, L);
        if (c.hay && Math.min(c.a, c.e) < 1.5) continue;
      }
      if (h < 0.45 || water(x, z) !== null || rio(x, z)) continue;
      if (resD(x, z) < 1.32) continue; // la orilla del embalse
      if (Math.abs(x - DAM.x) < 16 && z > -78 && z < -50 && Math.abs(z - DAM.z) < 18) continue;
      if (z < -95 && ARROYO.S.some(p => Math.abs(p.x - x) < 16 && Math.abs(p.z - z) < 16)) continue;
      if (Math.hypot(x - CIMA.x, z - CIMA.z) < 13) continue;
      if (BOCAS.some(b => boca(b, x, z))) continue;
      // el monte alto conserva algo de su aspereza
      M[q] = m;
    }
  // cerca de lo que no se mueve, el alisado entra poco a poco: ni un corte ni un escalón
  for (let i = 0; i < 34; i++) {
    for (let j = 1; j < NZ - 1; j++)
      for (let a = 1; a < NX - 1; a++) {
        const q = j * NX + a,
          m = M[q];
        B[q] = m
          ? A[q] +
            m *
              ((A[q - 1] + A[q + 1] + A[q - NX] + A[q + NX]) * 0.2 +
                (A[q - NX - 1] + A[q - NX + 1] + A[q + NX - 1] + A[q + NX + 1]) * 0.05 -
                A[q])
          : A[q];
      }
    for (let q = 0; q < n; q++) if (M[q]) A[q] = B[q];
  }
  for (let z = Z0; z <= Z1; z++)
    for (let x = X0; x <= X1; x++) {
      const q = k(x, z);
      if (M[q]) piso(x, z, A[q], A[q]);
    }
}
