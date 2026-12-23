// (DRAGON1) what the dragon breathes, and each god's own attack, as seen: Ash's burning rocks, Marina's wave with its three
// gaps, Onyx's rocks bursting up along five lines, Skye's wind. All from the record (core/sim/dragon.js), drawing only.
import * as THREE from 'three';
import { DRAGON } from '../config/dragon.js';
import { G, bus } from '../core/state.js';
import { tideR } from '../core/sim.js';
import { scene } from './scene.js';
import { WATER } from './water.js';
import { rnd, shade } from './arrive/bits.js';
import { G0, dustRing, kit, ringOut, tube } from './arrive/kit.js';

const D = DRAGON, many = (dt, n, f) => { let k = dt * n; while (k > 0) { if (k >= 1 || Math.random() < k) f(); k--; } };
// ---------- the breath: from its open mouth down the cone ----------
export function breathe(b, dt, mouth) {
  const k = kit(), B = D.breath, y0 = G0(); many(dt, 170, () => { const a = b.aa + rnd(-1, 1) * B.half * .9, v = rnd(15, 22), t = (D.r + B.len) / v, o = { x: mouth.x, y: mouth.y, z: mouth.z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: -(mouth.y - y0 - .8) / t, life: t * .82, in: .03 };
    if (b.c === 1) k.fire.add({ ...o, s0: .8, s1: rnd(2.8, 4.2), c: Math.random() < .3 ? 0xffb040 : 0xff4a10, a: .34, rough: Math.random() < .5 ? 1 : 0 });
    else if (b.c === 0) k.smoke.add({ ...o, s0: .8, s1: rnd(2.2, 3.4), c: Math.random() < .5 ? 0xe2f8ff : 0x58b8ea, a: .7, rough: 1 });
    else if (b.c === 2) { k.smoke.add({ ...o, s0: .7, s1: rnd(2.6, 4), c: Math.random() < .5 ? 0xb8a878 : 0x86a05c, a: .6, rough: 1 }); if (Math.random() < .25) { const s = rnd(.15, .4); k.rock.add({ ...o, g: 4, s: [s, s, s], c: shade(), wx: 7, wz: 5, life: t + .6 }); } }
    else k.smoke.add({ ...o, vx: o.vx * 1.3, vz: o.vz * 1.3, vy: o.vy * 1.3, s0: .7, s1: rnd(2.6, 4), c: 0xfff4d0, a: .45, rough: 1, long: 1.8 }); });
}
// ---------- Ash: rocks come down on the marks, the ground burns ----------
let stones = [];
function ember(b, t, dt, st) {
  const k = kit(), y0 = G0(), FALL = .95, land = D.sign.warn;
  const tt = st === 'sign' ? t : land + t; // (one clock from the warning to the landing)
  if (st === 'sign' && tt > land - FALL && !stones.length) stones = b.marks.map(m => { const s = rnd(1, 1.5); return { m, c: k.rock.add({ x: m[0], y: y0 + 60, z: m[1], s: [s, s, s], c: shade(), free: false }) }; });
  for (const s of stones) { const q = Math.min(1, Math.max(0, (tt - (land - FALL)) / FALL)), h = 46 * (1 - q); if (!s.c) continue; s.c.x = s.m[0] - h * .5; s.c.y = y0 + h; s.c.z = s.m[1] - h * .2; s.c.rx += dt * 9; many(dt, 26, () => k.fire.add({ x: s.c.x + rnd(-.8, .8), y: s.c.y + rnd(0, 1.6), z: s.c.z + rnd(-.8, .8), vx: -3, vy: 6, life: rnd(.25, .5), s0: rnd(1.4, 2.4), s1: .4, c: Math.random() < .3 ? 0xffb850 : 0xff5a18, a: .42, rough: 1 })); }
  if (tt >= land && stones.length) { for (const s of stones) { const c = s.c; if (c) Object.assign(c, { free: true, t: 0, life: .9, y: y0 + .6, vx: rnd(-2, 2), vy: rnd(2, 5), vz: rnd(-2, 2) }); for (let i = 0; i < 7; i++) { const a = rnd(0, 6.283); k.fire.add({ x: s.m[0], y: y0 + .8, z: s.m[1], vx: Math.cos(a) * 7, vy: rnd(2, 8), vz: Math.sin(a) * 7, drag: 2, life: rnd(.35, .7), s0: 1.8, s1: 3.6, c: 0xff5a18, a: .42, rough: 1 }); } } stones = []; }
}
export function burning(b, dt) { const k = kit(), y0 = G0(), left = D.ember.burn - (G.T - b.sigT); if (left < 0) return; many(dt, 110 * Math.min(1, left), () => { const m = b.marks[(Math.random() * b.marks.length) | 0]; if (!m) return; const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * D.ember.r * .9; k.fire.add({ x: m[0] + Math.cos(a) * r, y: y0 + .4, z: m[1] + Math.sin(a) * r, vy: rnd(1.5, 4), life: rnd(.5, .9), s0: rnd(1.2, 2.2), s1: .3, c: Math.random() < .35 ? 0xffb840 : 0xff5a14, a: .65, rough: 1 }); }); }
// ---------- Marina: the wave ----------
let wave = null;
function buildWave() {
  const U = { uT: WATER.time, uA: { value: 0 }, uR: { value: 5 }, uH: { value: 3 }, uK: { value: 1 }, uHalf: { value: D.tide.half }, uN: { value: D.tide.gaps } }, g = new THREE.CylinderGeometry(1, 1, 1, 120, 8, true); g.translate(0, .5, 0);
  wave = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U,
    vertexShader: `uniform float uT, uR, uH; varying float vH, vA; void main(){ vH = position.y; vA = atan(position.x, position.z); float r = uR + .9 * sin(vH * 2.6) - vH * .4 + .12 * sin(vA * 40. + uT * 9.); float h = vH * uH * (1. + .14 * sin(vA * 23. - uT * 5.) + .08 * sin(vA * 57. + uT * 8.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * r, h, position.z * r, 1.); }`,
    fragmentShader: `uniform float uT, uA, uK, uHalf; uniform int uN; varying float vH, vA; float ad(float a, float b){ return abs(mod(b - a + 3.14159265, 6.2831853) - 3.14159265); }
      void main(){ float g = 9.; for (int i = 0; i < 6; i++) { if (i >= uN) break; g = min(g, ad(uA + float(i) * 6.2831853 / float(uN), vA)); } if (g < uHalf) discard; float foam = smoothstep(.8, 1.02, vH + .1 * sin(vA * 61. + uT * 11.)) + (1. - smoothstep(uHalf, uHalf + .03, g)) * .5;
        float st = .5 + .5 * sin(vA * 90. + vH * 9. - uT * 12.); vec3 c = mix(mix(vec3(.01,.09,.25), vec3(.05,.3,.58), vH), vec3(.7,.86,.95), clamp(foam + st * .08, 0., 1.)); gl_FragColor = vec4(c, (.72 + foam * .28) * uK);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); wave.frustumCulled = false; wave.visible = false; wave.renderOrder = 4; scene.add(wave);
}
function tide(b, t, dt) {
  if (!wave) buildWave(); const r = tideR(b, t), ar = G.layout.arena.r, U = wave.material.uniforms, end = Math.max(0, Math.min(1, (ar + 1 - r) / 2.5)); wave.visible = end > 0; wave.position.y = G0(); U.uR.value = r; U.uA.value = b.sa; U.uK.value = end; U.uH.value = 3.4 * Math.min(1, t * 5) * (.4 + .6 * end);
  many(dt, 90, () => { const a = rnd(0, 6.283); for (let k = 0; k < D.tide.gaps; k++) { const g = b.sa + k * 6.2832 / D.tide.gaps, d = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))); if (d < D.tide.half) return; } kit().smoke.add({ x: Math.sin(a) * r, y: G0() + rnd(.3, 3), z: Math.cos(a) * r, vx: Math.sin(a) * 7, vz: Math.cos(a) * 7, vy: rnd(1, 4), g: 9, life: rnd(.4, .8), s0: 1, s1: 2.6, c: 0xe8faff, a: .6, rough: 1 }); });
}
// ---------- Onyx: rocks burst up along the lines, stand, and sink ----------
let spikes = null;
function fault(b) {
  if (spikes && spikes.T !== b.sigT) { for (const s of spikes) if (s.c) s.c.free = true, s.c.life = 0, s.c.t = 1; spikes = null; }
  if (!spikes) { const k = kit(), ar = G.layout.arena.r, y0 = G0(); spikes = []; spikes.T = b.sigT; for (let i = 0; i < D.fault.n; i++) { const a = b.sa + i * 6.2832 / D.fault.n; for (let r = D.r + 1; r < ar - 1; r += 2.3) { const s = rnd(.8, 1.35), sd = rnd(-.5, .5), x = Math.sin(a) * r + Math.cos(a) * sd, z = Math.cos(a) * r - Math.sin(a) * sd; spikes.push({ h: s * rnd(.5, .8), d: r * .008, c: k.rock.add({ x, y: y0 - 2, z, s: [s * .8, s * 1.5, s * .8], c: shade(), rx: rnd(-.25, .25), rz: rnd(-.25, .25), free: false }) }); k.smoke.add({ x, y: y0 + .5, z, vy: rnd(1, 3), life: rnd(.6, 1.1), s0: 1.4, s1: 4, c: 0x9a8e72, a: .55, rough: 1 }); } } }
  const t = G.T - b.sigT, S = D.fault.stand; for (const s of spikes) if (s.c) { const up = Math.min(1, Math.max(0, (t - s.d) / .14)), down = Math.min(1, Math.max(0, (t - S) / .5)); s.c.y = G0() - 2 + (2 + s.h) * (up * (1.15 - .15 * Math.min(1, t * 3))) * (1 - down) - down; }
  if (t > S + .6) { for (const s of spikes) if (s.c) { s.c.free = true; s.c.life = 0; s.c.t = 1; } spikes = null; return false; } return true;
}
// ---------- Skye: the wind ----------
let w1 = null, w2 = null;
function storm(b, t, dt) {
  if (!w1) { w1 = tube({ c1: 0xd8c48c, c2: 0xfff8e2, spin: 13, rise: 3, thin: .5, order: 6 }); w2 = tube({ c1: 0xb8a678, c2: 0xfff2cc, spin: 19, rise: 4, thin: .46, order: 5 }); }
  const T = D.storm.t, burst = Math.max(0, t - T) / .45, a = Math.min(1, t * 2) * (1 - Math.min(1, burst)), w = 1 + burst * 1.4; w1.set(D.storm.r * .92 * w, D.storm.r * 1.15 * w, 13, a * .55, .4); w2.set(D.storm.r * .55 * w, D.storm.r * .8 * w, 15, a * .5, .5);
  if (t < T) many(dt, 120, () => { const q = rnd(0, 6.283), r = rnd(12, G.layout.arena.r - 1); kit().smoke.add({ x: Math.cos(q) * r, y: G0() + rnd(.3, 2.4), z: Math.sin(q) * r, vy: .5, swirl: [70, 13], life: rnd(.7, 1.2), s0: 1, s1: 3, c: 0xeadfb8, a: .35, rough: 1, spin: 3 }); });
}
export function drawSig(b, t, dt, began) {
  const k = kit(), y0 = G0(), ar = G.layout.arena.r, st = b.st;
  if (b.c === 1) { if (st === 'sign' || (st === 'sig' && t < .4)) ember(b, t, dt, st); else if (stones.length) { for (const s of stones) if (s.c) { s.c.free = true; s.c.life = 0; s.c.t = 1; } stones = []; } if (b.sigT > 0) burning(b, dt); }
  if (b.c === 0) { if (st === 'sig') tide(b, t, dt); else if (wave) wave.visible = false; }
  if (b.c === 2 && b.sigT > 0 && G.T - b.sigT < D.fault.stand + .7) fault(b);
  if (b.c === 3) { if (st === 'sig') { storm(b, t, dt); if (t >= D.storm.t && !b.burstSeen) { b.burstSeen = true; ringOut(0xfff2c0, ar, .55, 1.3); dustRing(30, 4, 30, 0xeadfb8, 3.6, 1.1, 3); bus.emit('shake', .5); } } else { b.burstSeen = false; if (w1) w1.visible = w2.visible = false; } }
  if (began && st === 'sig') { if (b.c === 1 || b.c === 2) bus.emit('shake', .6); if (b.c === 0) { ringOut(0x9fe8ff, 12, .5, 1); bus.emit('shake', .45); } }
}
export function clearSig() { stones = []; spikes = null; if (wave) wave.visible = false; if (w1) w1.visible = w2.visible = false; }
