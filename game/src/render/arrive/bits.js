// (DRAGON1) the pieces the arrivals are made of: soft puffs that always face you (one draw for the glowing ones, one for
// smoke, dust and spray), and solid chunks that fly, bounce and lie. Moved on the phone's own time; drawing only.
import * as THREE from 'three';
import { groundY } from '../../core/world.js';
import { quality } from '../quality.js';
import { scene } from '../scene.js';

const VS = `attribute vec4 aP; attribute vec4 aC; attribute vec3 aS; varying vec4 vC; varying vec2 vU; varying float vF; 
  void main(){ vec4 mv = viewMatrix * vec4(aP.xyz, 1.); float c = cos(aS.y), s = sin(aS.y); vec2 q = position.xy * vec2(aP.w, aP.w * aS.x); q = mat2(c, s, -s, c) * q;
    mv.xy += q; vC = aC; vU = uv; vF = aS.z; gl_Position = projectionMatrix * mv; }`;
const FS = `varying vec4 vC; varying vec2 vU; varying float vF;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  void main(){ float d = length(vU - .5) * 2.; float a = (1. - smoothstep(.1, 1., d)); if (vF > 0.) a *= smoothstep(.15, .75, n(vU * 3.5 + vF) + .55 * (1. - d)); if (a * vC.a < .004) discard;
    gl_FragColor = vec4(vC.rgb, a * vC.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
export class Puffs {
  constructor(max, add) {
    this.max = max; this.p = []; const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    for (const [n, s] of [['aP', 4], ['aC', 4], ['aS', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); }
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); this.mesh.frustumCulled = false; this.mesh.renderOrder = add ? 7 : 6; scene.add(this.mesh);
  }
  // o: x y z, vx vy vz, life, s0 s1 (size at birth and death), c (0xrrggbb), a (alpha), g (falls), drag, long (stretch), rot, spin, rough (0 soft, 1 torn), swirl: [speed, inward] about the middle
  add(o) { if (this.p.length >= this.max * (quality.level === 'low' ? .5 : 1)) return; const c = new THREE.Color(o.c ?? 0xffffff); this.p.push({ vx: 0, vy: 0, vz: 0, life: 1, s0: 1, s1: 1, a: 1, g: 0, drag: 0, long: 1, rot: Math.random() * 6.28, spin: 0, rough: 0, ...o, t: 0, r: c.r, gr: c.g, b: c.b, seed: Math.random() * 50 + 1 }); }
  tick(dt) {
    const A = this.mesh.geometry.attributes, P = A.aP.array, C = A.aC.array, S = A.aS.array; let n = 0;
    for (let i = this.p.length - 1; i >= 0; i--) { const p = this.p[i]; p.t += dt; if (p.t >= p.life) { this.p[i] = this.p[this.p.length - 1]; this.p.pop(); } }
    for (const p of this.p) { const k = p.t / p.life, d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt;
      if (p.swirl) { const r = Math.hypot(p.x, p.z) || .01, w = p.swirl[0] / Math.max(1.5, r) * dt, cs = Math.cos(w), sn = Math.sin(w), q = Math.max(.6, r - p.swirl[1] * dt) / r, x = p.x; p.x = (x * cs - p.z * sn) * q; p.z = (x * sn + p.z * cs) * q; }
      const a = p.a * Math.min(1, p.t / (p.in ?? .06)) * (1 - k * k); P.set([p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * Math.sqrt(k)], n * 4); C.set([p.r, p.gr, p.b, a], n * 4); S.set([p.long, p.rot, p.rough ? p.seed : 0], n * 3); n++; }
    this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; for (const k in { aP: 1, aC: 1, aS: 1 }) A[k].needsUpdate = true;
  }
  clear() { this.p.length = 0; this.mesh.visible = false; }
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), e3 = new THREE.Euler();
// solid pieces: each { x y z, vx vy vz, s: [sx, sy, sz], rx ry rz, wx wy wz, g, life, free: false = moved by whoever made it }
export class Chunks {
  constructor(max, geo, mat) { this.max = max; this.p = []; this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.visible = false; for (let i = 0; i < max; i++) this.mesh.setColorAt(i, new THREE.Color(1, 1, 1)); this.tint = false; scene.add(this.mesh); }
  add(o) { if (this.p.length >= this.max) return null; const p = { vx: 0, vy: 0, vz: 0, s: [1, 1, 1], rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: 0, wy: 0, wz: 0, g: 22, life: 4, free: true, k: 1, ...o, t: 0 }; this.p.push(p); return p; }
  tick(dt) {
    this.p = this.p.filter(p => !p.free || p.t < p.life); let n = 0;
    for (const p of this.p) { if (p.free) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const r = p.s[1] * .42, gy = groundY(p.x, p.z) + r; p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt;
        if (p.y < gy) { p.y = gy; if (p.vy < -3) { p.vy *= -.28; p.vx *= .55; p.vz *= .55; p.wx *= .5; p.wy *= .5; p.wz *= .5; } else { p.vy = 0; p.vx *= .85; p.vz *= .85; p.wx = p.wy = p.wz = 0; } } p.k = Math.min(1, (p.life - p.t) / .6); }
      m4.compose(v3.set(p.x, p.y, p.z), q4.setFromEuler(e3.set(p.rx, p.ry, p.rz)), s3.set(p.s[0] * p.k, p.s[1] * p.k, p.s[2] * p.k)); if (p.c) { this.mesh.setColorAt(n, p.c); this.tint = true; } this.mesh.setMatrixAt(n++, m4); }
    if (this.tint && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.count = n; this.mesh.visible = n > 0; this.mesh.instanceMatrix.needsUpdate = true;
  }
  clear() { this.p.length = 0; this.mesh.visible = false; }
}
export const rnd = (a, b) => a + Math.random() * (b - a);
const SHADES = [0x7d776a, 0x6b665c, 0x8c8472, 0x5f5a50, 0x77705c].map(c => new THREE.Color(c)); export const shade = () => SHADES[(Math.random() * SHADES.length) | 0];
// a rock: a rough ball, its corners pushed in and out
export function rockGeo(detail, rough, seed = 1) { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const h = Math.sin(v.x * 5.1 + seed) * Math.cos(v.y * 4.3 + seed * 2) * Math.sin(v.z * 4.7 - seed) + .5 * Math.sin(v.x * 11 + v.y * 9 + seed); v.multiplyScalar(1 + h * rough); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
