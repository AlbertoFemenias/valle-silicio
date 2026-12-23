// Hueco de visión: lo que se pone entre la cámara y quien juega (una furgoneta, una farola, un árbol) se abre en un círculo de bordes suaves.
import { Vector3 } from 'three';
const U = { huP: { value: new Vector3() }, huK: { value: 0 } },
  v = new Vector3();
function inject(s) {
  s.uniforms.huP = U.huP;
  s.uniforms.huK = U.huK;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vHu;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvHu = mvPosition.xyz;');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vHu;\nuniform vec3 huP;\nuniform float huK;')
    .replace(
      'void main() {',
      `void main() {
    if (huK > 0.5) { float L = length(huP), t = dot(vHu, huP) / (L * L), r = 1.25 * t + 0.12; if (t < 1.0 - 1.35 / L) { float d = length(vHu - huP * t), n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (smoothstep(r * 0.72, r, d) <= n * 0.98 + 0.01) discard; } }`,
    );
}
/** Prepara los materiales de lo que puede tapar: ni el suelo ni las fachadas, que la cámara ya esquiva. */
export function preparar(root, todo) {
  root.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat())
      if (!m.userData.hueco && (m.isMeshStandardMaterial || m.isMeshBasicMaterial) && (todo || !m.map) && !m.userData.suelo) {
        m.userData.hueco = 1;
        m.onBeforeCompile = inject;
        m.needsUpdate = true;
      }
  });
}
/** Apunta el hueco a un sitio del mundo, o lo cierra. */
export function apuntar(cam, x, y, z) {
  if (!cam) {
    U.huK.value = 0;
    return;
  }
  cam.updateMatrixWorld();
  U.huP.value.copy(v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse));
  U.huK.value = U.huP.value.length() > 2 ? 1 : 0;
}
/** Ejecuta algo (el reflejo del lago) sin hueco. */
export function cerrado(f) {
  const k = U.huK.value;
  U.huK.value = 0;
  f();
  U.huK.value = k;
}
