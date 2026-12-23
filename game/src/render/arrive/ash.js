// (DRAGON1) Ash, fire: an asteroid comes down burning, breaks the ice, splits, and the dragon unfolds out of it.
import * as THREE from 'three';
import { scene } from '../scene.js';
import { WATER } from '../water.js';
import { rnd, rockGeo, shade } from './bits.js';
import { G0, breakIce, cracks, dustRing, kit, ringOut } from './kit.js';
import { summit } from '../mountain.js';
import { ss } from '../dragon.js';

const FROM = [-86, 88, 6], R = 5.4; let rock = null, U = null;
function build() {
  U = { uT: WATER.time, uHeat: { value: 1 } }; const m = new THREE.MeshStandardMaterial({ color: 0x2c211d, roughness: 1, flatShading: true });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float uT, uHeat; float ah(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
      float an(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <emissivemap_fragment>', `float q = abs(an(vO * 3.2) - .5) + .5 * abs(an(vO * 7.) - .5); float cr = (1. - smoothstep(.015, .09, q)); totalEmissiveRadiance = mix(vec3(1.,.13,.01), vec3(1.,.5,.12), cr) * (cr * 2.6 + .05 + .5 * pow(max(0., -normalize(vO).y), 2.)) * uHeat;`); };
  m.customProgramCacheKey = () => 'asteroid'; rock = new THREE.Mesh(rockGeo(2, .13, 5), m); rock.scale.setScalar(R); rock.castShadow = true; rock.frustumCulled = false; rock.visible = false; scene.add(rock);
}
const at = (t, B) => { const k = Math.pow(ss(0, 1, 0) + Math.min(1, Math.max(0, (t - B.gather * .55) / (B.breaks - B.gather * .55))), 1.35); return [FROM[0] * (1 - k), FROM[1] * (1 - k) + R * .5 * k, FROM[2] * (1 - k), k]; };
export const ash = {
  warm() { if (!rock) build(); return [rock]; },
  begin() { if (!rock) build(); rock.visible = false; },
  tick(A, t, dt) {
    const B = A.B, k = kit(), y0 = G0();
    if (t < B.breaks) { const [x, y, z, q] = at(t, B); rock.visible = q > 0; rock.position.set(x, y0 + y, z); rock.rotation.set(t * 2.1, t * 1.3, .4); U.uHeat.value = 1.1;
      if (q > 0) { const d = [FROM[0], FROM[1], FROM[2]], L = Math.hypot(...d), n = Math.min(12, Math.ceil(dt * 280)); // (fire streams back along the way it came, smoke behind that)
        for (let i = 0; i < n; i++) { const s = rnd(-4.5, 10), j = () => rnd(-1, 1) * (4.4 - s * .25); k.fire.add({ x: x + d[0] / L * s + j(), y: y0 + y + d[1] / L * s + j(), z: z + d[2] / L * s + j(), vx: d[0] / L * 16, vy: d[1] / L * 16, vz: d[2] / L * 16, life: rnd(.35, .8), s0: rnd(6, 10), s1: 1.6, c: Math.random() < .35 ? 0xffc860 : 0xff5a18, a: .55, rough: Math.random() < .6 ? 1 : 0 }); }
        for (let i = 0; i < Math.ceil(n / 3); i++) k.smoke.add({ x: x + d[0] / L * 9 + rnd(-2, 2), y: y0 + y + d[1] / L * 9 + rnd(-2, 2), z: z + d[2] / L * 9 + rnd(-2, 2), vy: 1.5, life: rnd(1.6, 3), s0: 5, s1: 11, c: 0x2a1c18, a: .5, rough: 1, spin: rnd(-.4, .4), in: .25 }); }
      if (q > .55) cracks(0xff6a1c, 14, .25 * ss(.55, 1, q), ss(.6, 1, q) * .6, .6, ss(.55, 1, q)); }
    A.at('hit', B.breaks, () => { breakIce(); summit.level = 0; dustRing(40, 9, 24, 0xe9dcd4, 5, 2.2, 5); // (the last of the lake goes up in steam)
      ringOut(0xffa040, 30, .75, 1.6); dustRing(34, 5, 26, 0x6d5648, 4.4, 1.9, 4);
      for (let i = 0; i < 90; i++) { const a = rnd(0, 6.28), v = rnd(4, 22); k.fire.add({ x: Math.cos(a) * 2, y: y0 + 1, z: Math.sin(a) * 2, vx: Math.cos(a) * v, vy: rnd(8, 30), vz: Math.sin(a) * v, g: 24, life: rnd(.7, 1.7), s0: rnd(.5, 1.3), s1: .2, c: Math.random() < .5 ? 0xffd070 : 0xff6a20, a: 1 }); }
      for (let i = 0; i < 22; i++) { const a = rnd(0, 6.28); k.fire.add({ x: Math.cos(a) * 3, y: y0 + rnd(1, 4), z: Math.sin(a) * 3, vx: Math.cos(a) * 9, vy: rnd(3, 9), vz: Math.sin(a) * 9, drag: 2, life: rnd(.4, .8), s0: 5, s1: 10, c: 0xff6418, a: .6, rough: 1 }); } });
    if (t >= B.breaks) { const w = t - B.breaks; cracks(0xff6a1c, 17, .35 + .65 * ss(0, .25, w), 1.6 * (1 - ss(1.4, 4.5, w)) + .15, .9, 1); }
    if (t >= B.breaks && t < B.reveal) { const w = (t - B.breaks) / (B.reveal - B.breaks); rock.visible = true; rock.position.set(Math.sin(t * 70) * .09 * w, y0 + R * .5, Math.cos(t * 63) * .09 * w); U.uHeat.value = 1 + 2.6 * w; }
    A.at('split', B.reveal, () => { rock.visible = false; for (let i = 0; i < 44; i++) { const a = i / 15 * 6.283 + rnd(-.2, .2), v = rnd(5, 12), s = rnd(.5, 1.5), e = i % 3 * .5; k.rock.add({ x: Math.cos(a) * R * .7, y: y0 + 1 + e * 3.4, z: Math.sin(a) * R * .7, vx: Math.cos(a) * v, vy: rnd(4, 9) + e * 6, vz: Math.sin(a) * v, s: [s, s * .7, s * 1.1], c: shade(), wx: rnd(-6, 6), wy: rnd(-5, 5), wz: rnd(-6, 6), life: rnd(2.6, 4.4) }); }
      for (let i = 0; i < 20; i++) { const a = rnd(0, 6.28), e = rnd(-.2, 1.3); k.fire.add({ x: Math.cos(a) * 3, y: y0 + 3 + e * 2, z: Math.sin(a) * 3, vx: Math.cos(a) * 15, vy: 4 + e * 9, vz: Math.sin(a) * 15, drag: 2.4, life: rnd(.45, .95), s0: 4, s1: 9, c: i % 3 ? 0xff5a14 : 0xffa040, a: .5, rough: 1 }); } });
    // the dragon, white-hot as it unfolds, cooling to its own red; sparks thrown off the wings as they open
    if (t >= B.reveal - .04) { const w = t - B.reveal; A.show = { on: true, hot: 1.5 * (1 - ss(.15, 1.7, w)), glow: 1.8 - 1 * ss(.5, 2, w) };
      if (w > .3 && w < 1.3) for (let i = 0; i < Math.ceil(dt * 150); i++) { const s = Math.random() < .5 ? -1 : 1, d = rnd(2, 10), f = A.face, x = Math.cos(f) * d * s, z = -Math.sin(f) * d * s; k.fire.add({ x: x + rnd(-1, 1), y: y0 + rnd(5, 9), z: z + rnd(-1, 1), vx: x * .5, vy: rnd(-1, 4), vz: z * .5, g: 9, life: rnd(.6, 1.3), s0: rnd(.35, .8), s1: .1, c: 0xffa040, a: 1 }); } }
    if (t > B.breaks && t < 9) for (let i = 0; i < (Math.random() < dt * 14 ? 1 : 0); i++) { const a = rnd(0, 6.28), r = rnd(3, 13); k.fire.add({ x: Math.cos(a) * r, y: y0 + .2, z: Math.sin(a) * r, vx: rnd(-1, 1), vy: rnd(2, 5), vz: rnd(-1, 1), life: rnd(1, 2), s0: .5, s1: .1, c: 0xff8a30, a: .9 }); }
  },
  end() { if (rock) rock.visible = false; },
};
