// (DRAGON1) what the four arrivals share: the puffs and chunks, the ring that runs out along the ground, the cracked ground,
// the turning tube (Marina's column, Skye's whirlwind). Built once, the first time a dragon arrives.
import * as THREE from 'three';
import { groundY } from '../../core/world.js';
import { scene } from '../scene.js';
import { WATER } from '../water.js';
import { Chunks, Puffs, rnd, rockGeo } from './bits.js';

let K = null;
export function kit() {
  if (K) return K;
  const ringM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color() }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vU; uniform vec3 uC; uniform float uA; void main(){ float d = length(vU); float a = smoothstep(.8, .96, d) * (1. - smoothstep(.96, 1., d)); gl_FragColor = vec4(uC, a * uA * .7); }' });
  const crackM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uC: { value: new THREE.Color() }, uBurn: { value: 1 }, uGrow: { value: 0 }, uHeat: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform vec3 uC; uniform float uBurn, uGrow, uHeat, uA;
      vec2 h(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)))) * 43758.5453); }
      float edge(vec2 p){ vec2 n = floor(p), f = fract(p), mr; float md = 8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j), r = g + h(n+g) - f; float d = dot(r,r); if(d < md){ md = d; mr = r; } }
        md = 8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j), r = g + h(n+g) - f; if(dot(mr-r, mr-r) > .00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); } return md; }
      void main(){ float d = length(vU), a = atan(vU.y, vU.x); if (d > 1.) discard; float reach = uGrow * (.72 + .28 * sin(a * 5. + 1.) * sin(a * 3.));
        float e = min(edge(vec2(a * 2.2, d * 2.4)), edge(vU * 4.5)); float w = (.075 * (1. - d) + .012) * (.45 + 1.1 * h(floor(vU * 5.) + 3.).x); float c = (1. - smoothstep(w * .3, w, e)) * (1. - smoothstep(reach * .75, reach + .001, d));
        float soot = uBurn * (1. - smoothstep(0., reach + .001, d)) * .75; vec3 col = mix(vec3(.05,.04,.035), uC * (.8 + uHeat * .9), clamp(c * uHeat, 0., 1.)); gl_FragColor = vec4(col, max(soot, c * .95) * uA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const flat = (geo, m, order) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.renderOrder = order; o.visible = false; o.frustumCulled = false; scene.add(o); return o; };
  K = { fire: new Puffs(420, true), smoke: new Puffs(300, false),
    ring: flat(new THREE.CircleGeometry(1, 64), ringM, 5), crack: flat(new THREE.CircleGeometry(1, 48), crackM, 3),
    ice: new Chunks(46, new THREE.TetrahedronGeometry(1), new THREE.MeshPhongMaterial({ color: 0xbfe6f5, specular: 0xffffff, shininess: 120, transparent: true, opacity: .8, flatShading: true })),
    rock: new Chunks(210, rockGeo(1, .16, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95, flatShading: true })) };
  return K;
}
export const G0 = () => groundY(0, 0);
// a ring that runs out: started once, drawn by tickKit
let ringT = null;
export function ringOut(c, to, sec, a = 1) { ringT = { t: 0, to, sec, a }; kit().ring.material.uniforms.uC.value.set(c); }
export function tickKit(dt) {
  const k = kit(); k.fire.tick(dt); k.smoke.tick(dt); k.ice.tick(dt); k.rock.tick(dt);
  if (ringT) { ringT.t += dt; const q = ringT.t / ringT.sec, o = k.ring; o.visible = q < 1; if (q >= 1) ringT = null; else { const r = 2 + (ringT.to - 2) * (1 - Math.pow(1 - q, 2.2)); o.scale.set(r, r, 1); o.position.set(0, G0() + .14, 0); o.material.uniforms.uA.value = ringT.a * (1 - q); } }
}
export function clearKit() { if (!K) return; for (const n of ['fire', 'smoke', 'ice', 'rock']) K[n].clear(); K.ring.visible = K.crack.visible = false; ringT = null; }
export function cracks(c, r, grow, heat, burn, a = 1) { const o = kit().crack, U = o.material.uniforms; o.visible = a > 0 && grow > 0; o.scale.set(r, r, 1); o.position.set(0, G0() + .1, 0); U.uC.value.set(c); U.uGrow.value = grow; U.uHeat.value = heat; U.uBurn.value = burn; U.uA.value = a; }
// the ice in the middle flies apart
export function breakIce() { const k = kit(), y = G0(); for (let i = 0; i < 46; i++) { const a = rnd(0, 6.28), v = rnd(5, 17), s = rnd(.14, .58); k.ice.add({ x: Math.cos(a) * 1.4, y: y + rnd(.6, 5), z: Math.sin(a) * 1.4, vx: Math.cos(a) * v, vy: rnd(4, 15), vz: Math.sin(a) * v, s: [s, s * rnd(1, 2), s], wx: rnd(-9, 9), wy: rnd(-9, 9), wz: rnd(-9, 9), life: rnd(1.1, 2) }); } }
export function dustRing(n, r, v, c, size = 3.4, life = 1.6, up = 2.2) { const k = kit(), y = G0(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.1, .1), q = v * rnd(.75, 1.2); k.smoke.add({ x: Math.cos(a) * r, y: y + rnd(.4, 1.6), z: Math.sin(a) * r, vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: rnd(.4, up), drag: 1.7, life: life * rnd(.8, 1.3), s0: size * .5, s1: size * rnd(1.4, 2.2), c, a: .5, spin: rnd(-.6, .6), rough: 1 }); } }
// ---------- the turning tube: r0, r1 the radius at the foot and the top, h its height, a how solid ----------
export function tube(o) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 48, 30, true); g.translate(0, .5, 0);
  const U = { uT: WATER.time, uR0: { value: 1 }, uR1: { value: 1 }, uH: { value: 1 }, uA: { value: 0 }, uC1: { value: new THREE.Color(o.c1) }, uC2: { value: new THREE.Color(o.c2) }, uSpin: { value: o.spin }, uRise: { value: o.rise }, uThin: { value: o.thin }, uSway: { value: o.sway || 0 }, uSolid: { value: o.solid || 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: U,
    vertexShader: `uniform float uT, uR0, uR1, uH, uSway; varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; float h = position.y, r = mix(uR0, uR1, pow(h, 1.35)) * (1. + .07 * sin(h * 11. - uT * 6. + atan(position.z, position.x) * 2.));
      vec3 p = vec3(position.x * r + sin(h * 3.4 + uT * 1.9) * uSway * h, h * uH, position.z * r + cos(h * 2.9 + uT * 1.6) * uSway * h); vec4 mv = modelViewMatrix * vec4(p, 1.); vV = -mv.xyz; vN = normalMatrix * vec3(position.x, 0., position.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uT, uA, uSpin, uRise, uThin, uSolid; uniform vec3 uC1, uC2; varying vec2 vU; varying vec3 vN, vV;
      float h(vec2 p){ p.x = mod(p.x, 24.); return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 q = vec2(vU.x * 24. + vU.y * 7. - uT * uSpin, vU.y * 9. - uT * uRise); float w = n(vec2(q.x * .5 , q.y)) * .6 + n(vec2(q.x, q.y * 2.3 + 9.)) * .4; float s = smoothstep(uThin, uThin + .22, w);
        float fr = 1. - abs(dot(normalize(vN), normalize(vV))); float ends = smoothstep(0., .05, vU.y) * (1. - smoothstep(.72, 1., vU.y)); vec3 c = mix(uC1, uC2, smoothstep(.45, .8, w) * .8 + fr * .35);
        gl_FragColor = vec4(c, clamp(max(s, uSolid * (.55 + fr * .45)), 0., 1.) * ends * uA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.visible = false; m.renderOrder = o.order || 4; scene.add(m);
  m.set = (r0, r1, hh, a, sway) => { U.uR0.value = r0; U.uR1.value = r1; U.uH.value = hh; U.uA.value = a; if (sway != null) U.uSway.value = sway; m.visible = a > .01; m.position.set(0, G0(), 0); }; return m;
}
