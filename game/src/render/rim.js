// LOOK1: a light edge on champions (a warm rim where the body turns away from you), and army cloth that keeps its colour in shade.
import * as THREE from 'three';
import { LOOKFX } from '../config/lookfx.js';

// the cloth of an army (materials named 'team'): lit a little by its own colour
export function teamLit(m, hex) { if (m.emissive && /team/i.test(m.name || '')) { m.emissive.set(hex); m.emissiveMap = m.map; m.emissiveIntensity = LOOKFX.cloth; } return m; }
const R = LOOKFX.rim, col = { value: new THREE.Color(R.col).multiplyScalar(R.k) };
export function rimLit(root) {
  root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) {
    if (!m || !m.isMeshStandardMaterial || m.userData.rim || m.transparent) continue; m.userData.rim = true;
    const was = m.onBeforeCompile, key = m.customProgramCacheKey.call(m);
    m.onBeforeCompile = function (sh, r) { was.call(this, sh, r); sh.uniforms.uRim = col;
      sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ float e = 1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.); outgoingLight += uRim * pow(e, ${R.pow.toFixed(1)}) * (.35 + .65 * clamp(normal.y * .5 + .5, 0., 1.)) * (.4 + diffuseColor.rgb); }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => key + '|rim'; m.needsUpdate = true; } });
}
