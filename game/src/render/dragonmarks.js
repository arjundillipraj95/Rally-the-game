// (DRAGON1) the dragon's warnings on the arena's floor: one flat disc whose shader draws whichever shape the rules are about
// to use (core/sim/dragon.js, the same numbers): a wedge (breath, tail), circles, everywhere but the gaps, lines, a disc. It
// fills as the time runs out. Its own side sees the same marks, faint: they can't be hurt by them.
import * as THREE from 'three';
import { groundY } from '../core/world.js';
import { scene } from './scene.js';

let m = null, U = null;
function build() {
  U = { uMode: { value: 0 }, uA: { value: 0 }, uHalf: { value: 0 }, uR0: { value: 0 }, uR1: { value: 1 }, uFill: { value: 0 }, uAr: { value: 30 }, uN: { value: 0 }, uK: { value: 1 }, uC: { value: new THREE.Color(0xff4a22) }, uP: { value: Array.from({ length: 12 }, () => new THREE.Vector2()) } };
  m = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, uniforms: U,
    vertexShader: 'varying vec2 vP; uniform float uAr; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vP; uniform int uMode, uN; uniform float uA, uHalf, uR0, uR1, uFill, uK; uniform vec3 uC; uniform vec2 uP[12];
      float ad(float a, float b){ float d = b - a; return abs(mod(d + 3.14159265, 6.2831853) - 3.14159265); }
      void main(){ float r = length(vP), a = atan(vP.x, vP.y), d = 99., q = 0.; float ring = max(uR0 - r, r - uR1);
        if (uMode == 0) { d = max(ring, (ad(uA, a) - uHalf) * r); q = (r - uR0) / (uR1 - uR0); }
        else if (uMode == 1) { for (int i = 0; i < 12; i++) { if (i >= uN) break; float e = length(vP - uP[i]); if (e - uR1 < d) { d = e - uR1; q = e / uR1; } } }
        else if (uMode == 2) { float g = 9.; for (int i = 0; i < 6; i++) { if (i >= uN) break; g = min(g, ad(uA + float(i) * 6.2831853 / float(uN), a)); } d = max(ring, (uHalf - g) * r); q = (r - uR0) / (uR1 - uR0); }
        else if (uMode == 3) { for (int i = 0; i < 8; i++) { if (i >= uN) break; float t = uA + float(i) * 6.2831853 / float(uN); vec2 f = vec2(sin(t), cos(t)); float al = dot(vP, f), sd = abs(vP.x * f.y - vP.y * f.x); float e = max(max(sd - uHalf, uR0 - al), al - uR1); if (e < d) { d = e; q = (al - uR0) / (uR1 - uR0); } } }
        else { d = ring; q = r / uR1; }
        if (d > .02) discard; float edge = smoothstep(-.3, -.12, d), al = max(edge * .95, .17 + (q < uFill ? .2 : 0.)); gl_FragColor = vec4(uC, al * uK);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.frustumCulled = false; m.visible = false; scene.add(m);
}
// mode: 'wedge' {a, half, r0, r1}, 'circles' {pts, r1}, 'gaps' {a, n, half, r0, r1}, 'lines' {a, n, half, r0, r1}, 'disc' {r0, r1}; fill 0..1; k how strong
const MODES = { wedge: 0, circles: 1, gaps: 2, lines: 3, disc: 4 };
export function mark(mode, o, ar, fill, k, color = 0xff4a22) {
  if (!m) build(); m.visible = true; m.scale.set(ar - .4, ar - .4, 1); m.position.set(0, groundY(0, 0) + .3, 0); U.uMode.value = MODES[mode]; U.uA.value = o.a || 0; U.uHalf.value = o.half || 0; U.uR0.value = o.r0 || 0; U.uR1.value = o.r1; U.uFill.value = fill; U.uK.value = k; U.uN.value = o.n || (o.pts ? o.pts.length : 0); U.uC.value.set(color); if (o.pts) o.pts.forEach((p, i) => i < 12 && U.uP.value[i].set(p[0], p[1]));
}
export const noMark = () => { if (m) m.visible = false; };
export const markOn = () => !!m && m.visible;
