// (HOUND1) the Gatehound and its ghosts, drawn on every phone from its record (core/sim/hound.js `b.st` since `b.t0`): its body
// (render/houndmotion.js, BOSSART), the warnings on the ground, the marks it leaves, dust, and sounds on each move's beats. It never draws a warning the rules don't use: the circle and the line are HOUND's.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skinClone } from 'three/addons/utils/SkeletonUtils.js';
import { HOUND } from '../config.js';
import { G } from '../core/state.js';
import { groundY } from '../core/world.js';
import { houndOf } from '../core/sim.js';
import { sfx } from '../ui/audio.js';
import '../ui/houndsfx.js';
import { scene } from './scene.js';
import { dust } from './effects.js';
import { gait, houndRig, poseHound, rest } from './rig/houndrig.js';
import { FURROWS, LAG } from '../config/houndmoves.js'; // (BOSSART)
import { feelBlow, houndBody, newBody } from './houndmotion.js';
import { crackMark, dragMark, stoneFall, stoneRing } from './bodyhit.js';
import { lastBlow, nearBeast, thump } from './beasthit.js';
import { cam } from './camera.js';

const SRC = {}, RAGE = new THREE.Color(0xff5a1c), PALE = new THREE.Color(0x8fd0ff); let loading = false, H = null, ghosts = [], seen = { b: null, st: '', t0: 0 }, warn = null;
export function loadHound() { if (loading) return; loading = true; const L = new GLTFLoader(); for (const k of ['hound', 'hound_ghost']) L.loadAsync(`models/${k}.glb`).then(g => { SRC[k] = g.scene; }).catch(() => { loading = false; }); }
const mats = (o, f) => o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); f(m.material, m); } });
function make(k, ghost) {
  if (!SRC[k]) return null; const s = skinClone(SRC[k]), R = houndRig(s); R.root.scale.setScalar(ghost ? HOUND.ghostScale : HOUND.scale); R.ph = 0; R.glow = 0;
  mats(s, (m, o) => { R.mat = m; if (ghost) { m.transparent = true; m.opacity = 0; m.color.copy(PALE); m.map = null; m.emissive.copy(PALE); m.emissiveMap = null; m.emissiveIntensity = .45; m.depthWrite = true; o.castShadow = false; } else { m.emissive.copy(RAGE); m.emissiveIntensity = 0; m.normalScale && m.normalScale.set(.9, .9); } });
  scene.add(R.root); return R;
}
// the marks on the ground: a ring that fills as the time runs out, and the charge's line
function marks() {
  const mk = (geo, o) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff4a22, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.visible = false; scene.add(m); return m; };
  const plane = new THREE.PlaneGeometry(1, 1); plane.translate(0, -.5, 0); // (from its near edge, away)
  return { ring: mk(new THREE.RingGeometry(.94, 1, 56), .9), disc: mk(new THREE.CircleGeometry(1, 48), .16), fill: mk(new THREE.CircleGeometry(1, 48), .3), line: mk(plane, .2), run: mk(plane, .32), eL: mk(plane, .9), eR: mk(plane, .9) };
}
function drawMarks(b, t) {
  if (!warn) warn = marks(); for (const k in warn) warn[k].visible = false; const W = warn, y = groundY(b.x, b.z) + .07;
  if (b.st === 'crouch' || b.st === 'leap') { const k = b.st === 'leap' ? 1 : Math.min(1, t / HOUND.pounce.warn), r = HOUND.pounce.r; for (const [n, s] of [['ring', r], ['disc', r], ['fill', r * k]]) { const m = W[n]; m.visible = true; m.position.set(b.ax, y + (n === 'ring' ? .02 : 0), b.az); m.scale.set(s, s, 1); } }
  if (b.st === 'scrape' || b.st === 'charge') { const k = b.st === 'charge' ? 1 : Math.min(1, t / HOUND.charge.warn), w = HOUND.charge.half * 2, len = Math.hypot(b.ax - (b.st === 'charge' ? seen.x : b.x), b.az - (b.st === 'charge' ? seen.z : b.z)) + HOUND.r;
    const x = b.st === 'charge' ? seen.x : b.x, z = b.st === 'charge' ? seen.z : b.z, put = (n, off, sx, sy) => { const m = W[n]; m.visible = true; m.position.set(x + Math.cos(b.aa) * off, y, z - Math.sin(b.aa) * off); m.rotation.set(-Math.PI / 2, 0, b.aa + Math.PI, 'YXZ'); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, b.aa + Math.PI, 0); m.scale.set(sx, sy, 1); };
    put('line', 0, w, len); put('run', 0, w, len * k); put('eL', w / 2, .14, len); put('eR', -w / 2, .14, len); for (const n of ['line', 'run', 'eL', 'eR']) W[n].scale.y *= -1; }
}
// what starts with each move, and on its beats: sound, dust, marks, what those near it feel
const puff = (b, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; dust(b.x + Math.cos(a) * r, b.z + Math.sin(a) * r); } };
function began(b) {
  const was = seen.st, s = (n, ...a) => sfx[n] && sfx[n](b.x, b.z, ...a), st = b.st; seen.beat = 0;
  if (st === 'enter') s('houndLoose'); if (st === 'idle' && was === 'enter') { V.landT = G.T; thump(b, .5, .3); s('houndLand', true); puff(b, 16, 2.6); crackMark(b.x, b.z, 2.2); setTimeout(() => s('houndGrowl'), 700); }
  if (st === 'bite') { V.side = -V.side; s('houndBite'); }
  if (st === 'crouch') s('houndStalk'); if (st === 'leap') { s('houndSpring'); puff(b, 6, 1.6); }
  if (st === 'land') { thump(b, .5, .25); s('houndLand', true); puff(b, 14, 2.4); crackMark(b.ax, b.az, HOUND.pounce.r * .75); stoneRing(b.ax, b.az, HOUND.pounce.r * .85); }
  if (st === 'howl') { s('houndHowl'); for (let k = 0; k < 4; k++) setTimeout(() => s('houndAnswer', k), 1150 + k * 260); }
  if (st === 'scrape') { s('houndGrowl'); seen.x = b.x; seen.z = b.z; } if (st === 'charge') { s('houndRun', (b.len || 14) / HOUND.charge.spd); puff(b, 8, 1.8); }
  if (st === 'dazed') { thump(b, .65, .15); s('houndCrash'); puff(b, 16, 2.2); const d = HOUND.r + .4, x = b.x + Math.sin(b.aa) * d, z = b.z + Math.cos(b.aa) * d; stoneFall(x, z, b.aa + Math.PI, 3.6, 20); crackMark(x, z, 1.8); }
  if (st === 'dead') { s('houndDie'); if (was) lastBlow(); }
}
function beats(b, t) {
  if (b.st === 'scrape') for (let k = seen.beat; k < FURROWS.length; k++) if (t >= FURROWS[k] - .12) { seen.beat = k + 1; const s = Math.sin(b.aa), c = Math.cos(b.aa), sd = -.95; dragMark(b.x + c * sd - s * .6, b.z - s * sd - c * .6, b.aa, 2.3 + k * .6); sfx.houndClaw && sfx.houndClaw(b.x, b.z, k); for (let i = 0; i < 4; i++) dust(b.x + c * sd - s * (.8 + i * .4), b.z - s * sd - c * (.8 + i * .4)); }
  if (b.st === 'howl' && t > .56 && t < 1.3 && nearBeast(b, 30)) cam.shake = Math.max(cam.shake, .16 * (1.3 - t) / .74);
  if (b.st === 'dead' && !seen.beat && t > 1.32) { seen.beat = 1; thump(b, .45, .2); puff(b, 18, 2.6); }
}
let last = { x: 0, z: 0, v: 0 }, V = newBody();
export function drawHound(dt) {
  const b = houndOf(); if (G.c2 && G.T > 200) loadHound();
  if (!b) { if (H) H.root.visible = false; for (const g of ghosts) g.root.visible = false; if (warn) for (const k in warn) warn[k].visible = false; seen.b = null; return; }
  if (b !== seen.b) { seen = { b, st: '', t0: -1, x: b.x, z: b.z, beat: 0 }; V = newBody(); } if (!H) { H = make('hound', false); if (H) { H.lag = LAG; far(H.mat); } }
  const t = Math.max(0, G.T - b.t0); if (b.st !== seen.st || Math.abs(b.t0 - seen.t0) > .3) { began(b); seen.st = b.st; seen.t0 = b.t0; } beats(b, t);
  drawMarks(b, t); const u = b.units[0]; if (!H) return;
  const x = u ? u.x : b.x, z = u ? u.z : b.z, v = dt > 0 ? Math.hypot(x - last.x, z - last.z) / dt : 0; last.v += (Math.min(v, 30) - last.v) * Math.min(1, dt * 10); last.x = x; last.z = z;
  H.ph += dt * (b.st === 'charge' ? 2.3 : last.v / HOUND.scale / (.11 * 2 / .6)); const gone = b.st === 'dead' ? t : 0; H.root.visible = gone < 5; if (!H.root.visible) return drawGhosts(b, dt);
  const face = u ? u.face : b.face || 0; feelBlow(b, u, V, face); const { P, rate, up, glow } = houndBody(b, H, V, t, dt, face, last.v), sink = Math.max(0, gone - 3.2) * 1.2, yaw = P.yaw || 0; V.yaw = (V.yaw || 0) + (yaw - (V.yaw || 0)) * Math.min(1, dt * 18);
  H.root.position.set(x, groundY(x, z) + up - sink, z); H.root.rotation.y = face + V.yaw; poseHound(H, P, rate, dt);
  H.glow += (glow[0] - H.glow) * Math.min(1, dt * 14); if (H.mat) { H.mat.emissiveIntensity = H.glow + (G.T - (b.hitT ?? -9) < .07 ? .14 : 0); H.mat.userData.far.value += (glow[1] - H.mat.userData.far.value) * Math.min(1, dt * 12); }
  if (b.st === 'charge' && Math.random() < dt * 40) dust(x - Math.sin(b.aa) * 2, z - Math.cos(b.aa) * 2);
  drawGhosts(b, dt);
}
// its glow reaches only so far back from its eyes (0) to its tail (1): the shader hides the rest of the scars
function far(m) {
  if (!m) return; const U = m.userData.far = { value: .1 }; m.onBeforeCompile = s => { s.uniforms.uFar = U; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vBz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBz = position.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBz; uniform float uFar;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= smoothstep(-.09, .05, vBz - (.36 - uFar * 1.15));'); }; m.customProgramCacheKey = () => 'houndFar'; m.needsUpdate = true;
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function drawGhosts(b, dt) {
  for (let k = 0; k < 4; k++) { const u = b.units[k + 1]; let g = ghosts[k]; if (!u) { if (g) g.root.visible = false; continue; } if (!g) { g = make('hound_ghost', true); if (!g) return; ghosts[k] = g; }
    const o = u.dead ? Math.max(0, .72 - (u.deadT || 0) * (b.st === 'dead' ? .55 : 1.8)) : .72; /* (BOSSART: they go with it, in one breath) */ if (g.of !== u) { g.of = u; g.born = G.T; g.x = u.x; g.z = u.z; g.v = 0; g.mat.opacity = 0; } g.mat.opacity += (o - g.mat.opacity) * Math.min(1, dt * 6); g.root.visible = g.mat.opacity > .02; if (!g.root.visible) continue;
    const v = dt > 0 ? Math.hypot(u.x - g.x, u.z - g.z) / dt : 0; g.v += (Math.min(v, 12) - g.v) * Math.min(1, dt * 10); g.x = u.x; g.z = u.z; g.ph += dt * g.v / HOUND.ghostScale / .75;
    const P = rest(), s = u.swing > 0 ? Math.sin(Math.PI * Math.min(1, u.swing / .38)) : 0; if (g.v > .3) gait(P, g.ph, .17 * Math.min(1, g.v / 3), .06, true); P.neck[0] = .15 + .35 * s; P.jaw[0] = -.38 + .4 * s; P.z = .08 * s; P.tail1[0] = -.2;
    const out = b.st === 'howl' ? ss(0, .55, G.T - (g.born ?? -9)) : 1, gx = b.x + (u.x - b.x) * (.35 + .65 * out), gz = b.z + (u.z - b.z) * (.35 + .65 * out); g.root.position.set(gx, groundY(gx, gz) + .02, gz); // (they step out of its light)
    g.root.rotation.y = u.face; poseHound(g, P, 18, dt); }
}
if (import.meta.env.DEV) window.__hound = { rig: () => H, ghosts: () => ghosts, warn: () => warn };
