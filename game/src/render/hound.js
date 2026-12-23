// (HOUND1) the Gatehound and its ghosts, drawn on every phone from its record (core/sim/hound.js `b.st` since `b.t0`): simple
// movements for now (its motion sheets come next, BOSSART), the warnings on the ground, the glow of its rage, dust, shakes
// and sounds as each move starts. It never draws a warning the rules don't use: the circle and the line are HOUND's.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skinClone } from 'three/addons/utils/SkeletonUtils.js';
import { HOUND } from '../config.js';
import { G, bus } from '../core/state.js';
import { groundY } from '../core/world.js';
import { houndOf } from '../core/sim.js';
import { sfx } from '../ui/audio.js';
import '../ui/houndsfx.js';
import { scene } from './scene.js';
import { dust } from './effects.js';
import { gait, houndRig, poseHound, rest } from './rig/houndrig.js';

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
// what starts with each move: sound, dust, a shake near it
function began(b) {
  const near = d => { const p = G.player; return p && Math.hypot(p.x - b.x, p.z - b.z) < d; }, puff = (n, r) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; dust(b.x + Math.cos(a) * r, b.z + Math.sin(a) * r); } }, was = seen.st, s = n => sfx[n] && sfx[n](b.x, b.z);
  if (b.st === 'enter') s('houndGrowl'); if (b.st === 'idle' && was === 'enter' || b.st === 'land') { s('houndLand'); puff(14, 2.4); if (near(22)) bus.emit('shake', .45); }
  if (b.st === 'crouch' || b.st === 'scrape') { s('houndGrowl'); seen.x = b.x; seen.z = b.z; } if (b.st === 'charge') s('houndRun'); if (b.st === 'howl') { setTimeout(() => s('houndHowl'), 350); if (near(30)) bus.emit('shake', .25); }
  if (b.st === 'dazed') { s('houndCrash'); puff(18, 2.2); if (near(28)) bus.emit('shake', .6); } if (b.st === 'dead') { s('houndDie'); }
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the pose for this moment: [pose, how fast to reach it, height off the ground in m]
function poseOf(b, R, t, spd) {
  const P = rest(), T = G.T, br = Math.sin(T * 2.2); let rate = 12, up = 0; P.y = br * .004; P.neck[0] = br * .03; P.jaw[0] += .05 + br * .05; P.tail1[1] = Math.sin(T * 1.7) * .22; P.tail2[1] = Math.sin(T * 1.7 - .8) * .3;
  const walk = Math.min(1, spd / 1.5);
  if (b.st === 'idle' && spd > .3) { gait(P, R.ph, .11 * walk, .05 * walk, false); P.y += Math.sin(R.ph * Math.PI * 4) * .008 * walk; P.head[0] += .1; P.neck[0] += .12 * walk; P.chest[1] = Math.sin(R.ph * Math.PI * 2) * .05 * walk; }
  if (b.st === 'bite') { const w = HOUND.bite.wind, k = ss(0, w * .8, t), s = ss(w * .82, w, t); P.neck[0] = -.4 * k * (1 - s) + .5 * s; P.head[0] = -.15 * k * (1 - s) + .1 * s; P.jaw[0] = -.38 + .55 * k * (1 - s) - .2 * s; P.z = -.05 * k * (1 - s) + .1 * s; P.pitch = .07 * s - .03 * k * (1 - s); rate = s > 0 ? 34 : 14; }
  if (b.st === 'crouch') { const k = ss(0, .35, t); P.y = -.09 * k; P.z = -.05 * k; P.pitch = .1 * k; P.neck[0] = .25 * k; P.head[0] = -.3 * k; P.jaw[0] = -.1; P.tail1[0] = -.35 * k; P.y += Math.sin(t * 46) * .0025 * k; rate = 14; }
  if (b.st === 'leap' || b.st === 'enter') { const D = b.st === 'leap' ? HOUND.pounce.fly : HOUND.enter, k = Math.min(1, t / D); up = 4 * k * (1 - k) * HOUND.pounce.h; const o = Math.sin(Math.PI * k); P.pitch = -.35 * (1 - k) * o + .3 * k; P.neck[0] = -.2 * o; P.jaw[0] = .1; for (const g of ['frontL', 'frontR']) { P[g][2] = .16 * o; P[g][1] = .07 * o; } for (const g of ['backL', 'backR']) { P[g][2] = -.18 * o; P[g][1] = .06 * o; } P.tail1[0] = -.2; rate = 26; }
  if (b.st === 'land') { const k = 1 - ss(0, HOUND.pounce.hold, t); P.y = -.1 * k; P.pitch = .12 * k; P.neck[0] = .3 * k; P.frontL[0] = P.frontR[0] = .03 * k; P.jaw[0] = 0; rate = 30; }
  if (b.st === 'howl') { const k = ss(0, .35, t) * (1 - ss(HOUND.howl.t - .3, HOUND.howl.t, t)), d = ss(.1, .3, t) * (1 - ss(.3, .5, t)); P.pitch = -.16 * k + .05 * d; P.y = -.02 * k; P.neck[0] = -.75 * k + .2 * d; P.head[0] = -.45 * k; P.jaw[0] = -.38 + .55 * k; P.neck[2] = Math.sin(t * 9) * .03 * k; P.tail1[0] = .35 * k; rate = 12; }
  if (b.st === 'scrape') { const k = ss(0, .25, t), s = (t * 2.6) % 1, f = s < .45 ? s / .45 : 1 - (s - .45) / .55; P.y = -.05 * k; P.pitch = .1 * k; P.neck[0] = .5 * k; P.head[0] = -.2 * k; P.jaw[0] = -.15; P.frontR[2] = (.1 - .17 * f) * k; P.frontR[1] = s < .45 ? 0 : .06 * k; P.tail1[0] = -.4 * k; rate = 20; }
  if (b.st === 'charge') { gait(P, R.ph, .2, .08, true); P.y = Math.sin(R.ph * Math.PI * 2) * .035; P.pitch = Math.sin(R.ph * Math.PI * 2 + 1.2) * .11; P.neck[0] = .35; P.head[0] = -.15; P.jaw[0] = 0; P.tail1[0] = -.3; rate = 30; }
  if (b.st === 'dazed') { const h = ss(0, .18, t), e = ss(HOUND.daze.t - .5, HOUND.daze.t, t), k = h * (1 - e); P.y = -.13 * k; P.z = -.05 * k; P.roll = Math.sin(t * 2.6) * .05 * k; P.neck[0] = .55 * k; P.neck[1] = Math.sin(t * 3.1) * .35 * k; P.head[0] = .15 * k; P.head[2] = Math.sin(t * 3.1 + .6) * .25 * k; P.jaw[0] = -.05; for (const g of ['frontL', 'frontR', 'backL', 'backR']) P[g][0] = .05 * k; P.tail1[0] = .45 * k; rate = 12; }
  if (b.st === 'dead') { const k = ss(0, .9, t); P.roll = 1.35 * k; P.y = -.2 * k; P.neck[0] = .3 * k - .3 * ss(0, .25, t) * (1 - k); P.head[0] = .2 * k; P.jaw[0] = -.1; P.tail1[0] = .3 * k; for (const g of ['frontL', 'frontR', 'backL', 'backR']) { P[g][0] = (g.endsWith('L') ? .2 : -.12) * k; P[g][1] = (g.endsWith('L') ? .1 : .02) * k; } rate = 9; }
  return [P, rate, up];
}
let last = { x: 0, z: 0, v: 0 };
export function drawHound(dt) {
  const b = houndOf(); if (G.c2 && G.T > 200) loadHound();
  if (!b) { if (H) H.root.visible = false; for (const g of ghosts) g.root.visible = false; if (warn) for (const k in warn) warn[k].visible = false; seen.b = null; return; }
  if (b !== seen.b) seen = { b, st: '', t0: -1, x: b.x, z: b.z }; if (!H) H = make('hound', false);
  const t = Math.max(0, G.T - b.t0); if (b.st !== seen.st || Math.abs(b.t0 - seen.t0) > .3) { began(b); seen.st = b.st; seen.t0 = b.t0; }
  drawMarks(b, t); const u = b.units[0]; if (!H) return;
  const x = u ? u.x : b.x, z = u ? u.z : b.z, v = dt > 0 ? Math.hypot(x - last.x, z - last.z) / dt : 0; last.v += (Math.min(v, 30) - last.v) * Math.min(1, dt * 10); last.x = x; last.z = z;
  H.ph += dt * (b.st === 'charge' ? 2.3 : last.v / HOUND.scale / (.11 * 2 / .6)); const gone = b.st === 'dead' ? t : 0; H.root.visible = gone < 5; if (!H.root.visible) return drawGhosts(b, dt);
  const [P, rate, up] = poseOf(b, H, t, last.v), sink = Math.max(0, gone - 3) * 1.1; H.root.position.set(x, groundY(x, z) + up - sink, z); H.root.rotation.y = u ? u.face : b.face || 0; poseHound(H, P, rate, dt);
  const hot = b.st === 'dead' ? 0 : b.st === 'howl' ? ss(.2, .9, t) * 2.6 : b.rage ? (b.st === 'dazed' ? .35 : 1.5 + Math.sin(G.T * 5) * .35) : b.st === 'crouch' ? .5 : .12; H.glow += (hot - H.glow) * Math.min(1, dt * 6); if (H.mat) H.mat.emissiveIntensity = H.glow + (G.T - (b.hitT ?? -9) < .07 ? .12 : 0);
  if (b.st === 'charge' && Math.random() < dt * 40) dust(x - Math.sin(b.aa) * 2, z - Math.cos(b.aa) * 2);
  drawGhosts(b, dt);
}
function drawGhosts(b, dt) {
  for (let k = 0; k < 4; k++) { const u = b.units[k + 1]; let g = ghosts[k]; if (!u) { if (g) g.root.visible = false; continue; } if (!g) { g = make('hound_ghost', true); if (!g) return; ghosts[k] = g; }
    const o = u.dead ? Math.max(0, .72 - (u.deadT || 0) * 1.8) : .72; if (g.of !== u) { g.of = u; g.x = u.x; g.z = u.z; g.v = 0; g.mat.opacity = 0; } g.mat.opacity += (o - g.mat.opacity) * Math.min(1, dt * 6); g.root.visible = g.mat.opacity > .02; if (!g.root.visible) continue;
    const v = dt > 0 ? Math.hypot(u.x - g.x, u.z - g.z) / dt : 0; g.v += (Math.min(v, 12) - g.v) * Math.min(1, dt * 10); g.x = u.x; g.z = u.z; g.ph += dt * g.v / HOUND.ghostScale / .75;
    const P = rest(), s = u.swing > 0 ? Math.sin(Math.PI * Math.min(1, u.swing / .38)) : 0; if (g.v > .3) gait(P, g.ph, .17 * Math.min(1, g.v / 3), .06, true); P.neck[0] = .15 + .35 * s; P.jaw[0] = -.38 + .4 * s; P.z = .08 * s; P.tail1[0] = -.2;
    g.root.position.set(u.x, groundY(u.x, u.z) + .02, u.z); g.root.rotation.y = u.face; poseHound(g, P, 18, dt); }
}
if (import.meta.env.DEV) window.__hound = { rig: () => H, ghosts: () => ghosts, warn: () => warn };
