// HIT4 (Arjun 23 Dec: "I'm more worried about special abilities") a special landing on a champion, on his body: Ram folds
// him over the shield and drives him back on his heels, Eagle's fall puts him on one knee, Thunder Drop bounces him and he
// lands wobbling. Around it, for the two in it: everything else hushes for a split second, the world holds, the screen clears,
// the caster's camera is already round to the side, and the ground keeps a mark. Numbers: config/bodyhit.js; sheets:
// docs/tickets/HIT4.md. Called by the moves' own effects (ramfx.js, eaglefx.js) on every phone; looks only.
import * as THREE from 'three';
import { bus, G, isEnemy } from '../core/state.js';
import { BODYHIT as K } from '../config/bodyhit.js';
import { scene } from './scene.js';
import { terrainMeshY } from '../core/world.js';
import { cam, camKick, sideView, clearSide } from './camera.js';
import { hurtEdge } from './feel.js';
import { hushBanter } from './banter.js';
import { hushPows, dust } from './effects.js';
import { horseHit } from './heroes.js';
import { reel } from './soldiers.js';
import { sfx, buzz, hush } from '../ui/audio.js';
import '../ui/bodysfx.js';

export const bodyHitStats = { hits: 0, freezes: 0, clears: 0, marks: 0, views: 0, last: null }; // (tests)
const SFX = { ram: 'hitRam', eagle: 'hitEagle', thud: 'hitThud' };
export const hitOn = u => { const B = u && u.hitBody; return B && G.T - B.t0 < B.K.dur && G.T >= B.t0 - .01 ? B : null; };

// the hit on one champion's body: u hit by a, ang the way the blow drives him (world)
export function bodyHit(u, a, kind, ang) {
  const S = K[kind]; if (!u || u.dead || !S) return;
  bodyHitStats.hits++; bodyHitStats.last = kind; const me = G.player, from = ang + Math.PI;
  if (u.mounted) { const hs = horseHit(u, from, 1.4); if (hs) bus.emit('sfx', { name: hs, x: u.x, z: u.z }); reel(u, from, 7); }
  else {
    const d = Math.atan2(Math.sin(from - u.face), Math.cos(from - u.face)), back = Math.abs(d) > 1.9; // (turned to what hit him; from behind he is thrown forward instead)
    u.hitBody = { kind, K: S, t0: G.T, yaw: S.turn ? (back ? Math.atan2(Math.sin(d - Math.PI), Math.cos(d - Math.PI)) : d) : 0, back };
    u.posefx = { name: S.pose, t: G.T - S.lead, hit: true }; u.act = u.act && u.act.name === 'knockdown' ? u.act : null;
  }
  if (u === me) { hurtEdge(S.turn ? from : null, S.edge); cam.shake = Math.max(cam.shake, S.shake); buzz(S.buzz); if (S.kick) camKick(Math.sin(ang) * S.kick, Math.cos(ang) * S.kick); if (S.drop) cam.ky = -S.drop; }
}
// the moment itself, once a move: a cast it, hit: the champions it landed on; ult: the longer freeze
export function strikeMoment(a, hit, kind, x, z, { ult = false, near = 0 } = {}) {
  const S = K[kind], me = G.player, mine = a === me, inIt = !!me && (mine || hit.includes(me) || (near && !me.dead && Math.hypot(me.x - x, me.z - z) < near));
  if (hit.length || mine || inIt) hush(K.hush.pre, K.hush.to, K.hush.back);
  sfx[SFX[kind]](x, z);
  if (!inIt) return false;
  if (hit.length) { bus.emit('hitstop', ult ? K.freeze.ult : K.freeze.special); bodyHitStats.freezes++; clearScreen(); }
  if (mine) { cam.shake = Math.max(cam.shake, S.mine.shake); buzz(S.mine.buzz); if (S.kick && hit.length) { const h = hit[0], l = Math.hypot(h.x - a.x, h.z - a.z) || 1; camKick((h.x - a.x) / l * S.kick * .6, (h.z - a.z) / l * S.kick * .6); } if (S.drop) cam.ky = -S.drop; }
  return true;
}
let clearUntil = 0;
function clearScreen() { // the Challenge button, speech bubbles and comic words away for a moment
  bodyHitStats.clears++; hushBanter(K.clear); hushPows(K.clear);
  if (typeof document === 'undefined') return; document.body.classList.add('hitClear'); clearUntil = G.T + K.clear;
}
// the caster's camera swings to the side as the move begins (sec: until it lands), when there's a champion where it is going
export function sideFor(u, x, z, r, sec, rad = K.view.rush) {
  if (u !== G.player) return; let t = null, bd = r;
  for (const o of G.units) { if (o.dead || !o.leader || !isEnemy(o, u)) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; t = o; } }
  if (!t) return; const b = Math.atan2(t.x - u.x, t.z - u.z), rel = Math.atan2(Math.sin(b - cam.yaw), Math.cos(b - cam.yaw));
  bodyHitStats.views++; sideView(rel > .05 ? -rad : rad, sec + K.view.after); // (to the side that opens the gap between them)
}
export const sideOff = () => clearSide();

// ---------- the pose's own moves over the figure (heroes.js) ----------
// how high the hop has him, m
export function hitHop(u) { const B = hitOn(u); if (!B || !B.K.hop) return 0; const k = (G.T - B.t0 + .02) / B.K.hopT; return k > 0 && k < 1 ? 4 * B.K.hop * k * (1 - k) : 0; }
// his body turned to what hit him, eased back over the last part
export function hitYaw(u) { const B = hitOn(u); if (!B || !B.yaw) return 0; const k = (G.T - B.t0) / B.K.dur; return B.yaw * (k < .5 ? 1 : 1 - Math.pow((k - .5) / .5, 1.5)); }
// once his stun is over and he moves, swings or casts, the pose lets go at once
export function hitLetGo(u, sp) {
  const B = u.hitBody; if (!B) return false; const P = u.posefx;
  if (!hitOn(u) || u.dead || u.mounted) { if (P && P.hit) u.posefx = null; u.hitBody = null; return false; }
  if (!B.off && !(u.stun > 0) && G.T - B.t0 > .2 && !u.drag && (u.swing > 0 || u.eagle || u.ram || u.pounce || (sp > 1.5 && G.T - B.t0 > (B.K.free ?? .45)))) { B.off = G.T; if (P && P.hit) { P.out = G.T; P.outT = K.letGo; } }
  if (B.off && G.T - B.off > K.letGo) { if (P && P.hit) u.posefx = null; u.hitBody = null; return false; }
  return true;
}

// ---------- marks on the ground ----------
function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
let TEX = null;
const texes = () => TEX || (TEX = {
  // two furrows along +y, ragged, deepest at the start, thrown earth at the edges
  drag: tex(128, 256, (g, w, h) => { const r = rng(5); for (const cx of [40, 88]) for (let y = 4; y < h - 4; y += 2) { const k = 1 - y / h, a = .85 * Math.min(1, k * 3) * (.55 + .45 * k), ww = 9 + r() * 4;
    g.fillStyle = `rgba(38,24,14,${a})`; g.fillRect(cx - ww / 2 + (r() - .5) * 3, h - y, ww, 3); g.fillStyle = `rgba(150,112,72,${a * .5})`; g.fillRect(cx - ww / 2 - 5 + (r() - .5) * 3, h - y, 4, 3); g.fillRect(cx + ww / 2 + 1 + (r() - .5) * 3, h - y, 4, 3); } }),
  // a star of cracks round a crushed middle; glow: the same lines, thin and hot
  crack: tex(512, 512, g => crackLines(g, false)), crackGlow: tex(512, 512, g => crackLines(g, true)),
});
function crackLines(g, hot) {
  const r = rng(23), c = 256; g.translate(c, c); g.lineCap = 'round'; g.lineJoin = 'round';
  if (!hot) { const m = g.createRadialGradient(0, 0, 0, 0, 0, 84); m.addColorStop(0, 'rgba(20,13,8,.85)'); m.addColorStop(.6, 'rgba(30,20,12,.5)'); m.addColorStop(1, 'rgba(30,20,12,0)'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.fill(); }
  const line = (x, y, a, L, w) => { const n = Math.max(3, Math.round(L / 26)); for (let i = 0; i < n; i++) { const s = L / n, nx = x + Math.cos(a) * s, ny = y + Math.sin(a) * s, ww = Math.max(.8, w * (1 - i / n));
    if (!hot) { g.strokeStyle = 'rgba(190,160,120,.35)'; g.lineWidth = ww + 5; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(nx + 2, ny + 2); g.stroke(); }
    g.strokeStyle = hot ? 'rgba(255,236,180,1)' : 'rgba(16,10,6,.95)'; g.lineWidth = hot ? ww * .5 : ww; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
    if (r() < .34 && L > 70) line(nx, ny, a + (r() < .5 ? 1 : -1) * (.5 + r() * .5), L * (.25 + r() * .25), ww * .6); x = nx; y = ny; a += (r() - .5) * .75; } };
  for (let i = 0; i < 11; i++) line(0, 0, i / 11 * Math.PI * 2 + (r() - .5) * .3, 150 + r() * 90, 11);
}
const marks = []; // { m, t0, life, glow }
const markMat = (t, add) => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add });
// a picture laid on the ground as it lies: w across, l along `face`, its near edge at (x, z) (from 0) or its middle (.5)
function lay(t, x, z, w, l, face, from, add) {
  const g = new THREE.PlaneGeometry(w, l, 8, 8), p = g.attributes.position, s = Math.sin(face), c = Math.cos(face);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + l * (.5 - from), X = x + u * c + v * s, Z = z - u * s + v * c; p.setXYZ(i, X, terrainMeshY(X, Z) + (add ? .06 : .045), Z); }
  const m = new THREE.Mesh(g, markMat(t, add));
  m.renderOrder = add ? 2 : 1; m.frustumCulled = false; scene.add(m); return m;
}
function keep(M) { marks.push(M); bodyHitStats.marks++; while (marks.length > 14) lose(marks.shift()); }
function lose(M) { scene.remove(M.m); M.m.geometry.dispose(); M.m.material.dispose(); }
export const dragMark = (x, z, face, len) => keep({ m: lay(texes().drag, x, z, 1.15, len, face, 0, false), t0: G.T, life: K.marks.drag, grow: K.slide });
export function crackMark(x, z, r) { const f = Math.random() * 6.28, d = r * K.marks.crackR * 2;
  keep({ m: lay(texes().crack, x, z, d, d, f, .5, false), t0: G.T, life: K.marks.crack }); keep({ m: lay(texes().crackGlow, x, z, d, d, f, .5, true), t0: G.T, life: .8, glow: true }); }
// stones round the circle: up with the blow, down again, left lying
const N = 72, stones = []; let mesh = null; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function stoneMesh() {
  if (!mesh) { mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.5, 0), new THREE.MeshLambertMaterial({ color: 0x8a7a66 }), N); mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh); }
  return mesh;
}
// (SMOOTH1) one of each kind of mark, for their programs and pictures to be ready before the first hit (warm.js); not drawn
export function hitPieces() {
  const g = new THREE.Group(), T = texes(), geo = new THREE.PlaneGeometry(1, 1); for (const [t, add] of [[T.drag, false], [T.crack, false], [T.crackGlow, true]]) g.add(new THREE.Mesh(geo, markMat(t, add)));
  const s = stoneMesh(), c = new THREE.InstancedMesh(s.geometry, s.material, 1); g.add(c); return g;
}
export function stoneRing(x, z, r) {
  stoneMesh(); const n = K.marks.stoneN; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .25, d = r * (.72 + Math.random() * .38), up = K.marks.stoneUp * (.6 + Math.random() * .6);
    stones.push({ x: x + Math.sin(a) * d, z: z + Math.cos(a) * d, a, up, out: .3 + Math.random() * .5, s: .12 + Math.random() * .17, t0: G.T, rot: Math.random() * 6, vr: 6 + Math.random() * 8 }); if (i % 2) dust(x + Math.sin(a) * d, z + Math.cos(a) * d); }
  while (stones.length > N) stones.shift(); bodyHitStats.marks++;
}
// (BOSSART) stones broken off something h m high at (x, z), falling out along angle a
export function stoneFall(x, z, a, h, n) {
  stoneMesh(); for (let i = 0; i < n; i++) { const q = a + (Math.random() - .5) * 1.5, s = (Math.random() - .5) * 4.5;
    stones.push({ x: x + Math.cos(a) * s, z: z - Math.sin(a) * s, a: q, up: 1 + Math.random() * 2.5, y0: h * (.35 + Math.random() * .65), out: .8 + Math.random() * 3, s: .16 + Math.random() * .34, t0: G.T, rot: Math.random() * 6, vr: 5 + Math.random() * 9 }); }
  while (stones.length > N) stones.shift(); bodyHitStats.marks++;
}
// every frame (overlay.js)
export function drawBodyHits() {
  if (clearUntil && (G.T > clearUntil || G.T < clearUntil - 2)) { clearUntil = 0; document.body.classList.remove('hitClear'); }
  for (let i = marks.length - 1; i >= 0; i--) { const M = marks[i], t = G.T - M.t0; if (t > M.life || t < -1) { lose(M); marks.splice(i, 1); continue; }
    M.m.material.opacity = M.glow ? Math.pow(1 - t / M.life, 2) : Math.min(1, (M.life - t) / .8) * (M.grow ? Math.min(1, .2 + t / M.grow) : 1); }
  if (!stones.length) { if (mesh) mesh.count = 0; return; }
  let n = 0; for (let i = stones.length - 1; i >= 0; i--) { const S = stones[i], t = G.T - S.t0; if (t > K.marks.stones || t < -1) { stones.splice(i, 1); continue; }
    const y0 = S.y0 || 0, fly = (S.up + Math.sqrt(S.up * S.up + 18 * y0)) / 9, k = Math.min(t, fly), y = Math.max(0, y0 + S.up * k - 4.5 * k * k), o = S.out * Math.min(1, k / fly), X = S.x + Math.sin(S.a) * o, Z = S.z + Math.cos(S.a) * o, f = Math.min(1, (K.marks.stones - t) / .5);
    _e.set(S.rot + S.vr * k, S.rot, S.vr * .5 * k); mesh.setMatrixAt(n++, _m.compose(_v.set(X, terrainMeshY(X, Z) + S.s * .25 + y, Z), _q.setFromEuler(_e), _s.set(S.s * 1.2 * f, S.s * .8 * f, S.s * f))); }
  mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
}
