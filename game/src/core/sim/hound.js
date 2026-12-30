// Battle rules: HOUND1 the Gatehound (numbers: config/hound.js). One big neutral unit (kind 'hound', on nobody's side) in
// the arena from 5:00. It fights in two halves: bites and pounces; at half health it howls, its ghosts come for each side's
// men, and it charges too: into the wall, where it stands dazed and open. The last hit gives its side the reward; at 7:30
// the gods slay it. Its record is a `breaks` entry (kind 'hound': where it is, its health, what it's doing), so the HUD,
// the computers' plans and joined phones (net/houndnet.js) all read one thing. What it does is `b.st` since `b.t0`.
import { CROWN2, HOUND, UNITS } from '../../config.js';
import { G, NEUTRAL_TI, colorOf } from '../state.js';
import { angDiff, clamp, groundY, rnd, turn } from '../world.js';
import { c2Lake, c2GateA, c2PrizeTo } from './crown2.js';
import { fx, say } from './util.js';
import { mkUnit } from './match.js';
import { hit, startSwing } from './melee.js';
import { push, speedOf } from './army.js';
import { dieDragon, dragonX } from './dragon.js'; // (DRAGON1)
import { faceTo, fortifyGates, go, moveToward } from './step.js'; // (later files: through the entry, so files still load in the old order)

export const HOUND_ID = 990000; // (the hound; its ghosts are the next four)
export const HOUND_ST = ['idle', 'enter', 'bite', 'crouch', 'leap', 'land', 'howl', 'scrape', 'charge', 'dazed', 'dead'];
export const houndOf = () => (G.c2 && G.c2.breaks.find(b => b.kind === 'hound')) || null;
export const isBeast = u => u.kind === 'hound' || u.kind === 'ghost' || u.kind === 'dragon';
const ice = () => G.c2.breaks.find(b => b.kind === 'glacier' && b.hp > 0) || null;
const arenaR = () => G.layout.arena.r;

// its record (every phone makes the same one)
export function houndBreak() {
  const x = arenaR() * HOUND.at;
  const b = { brk: true, beast: true, kind: 'hound', awake: true, x, z: 0, face: Math.PI / 2, r: HOUND.r, hp: HOUND.hp, max: HOUND.hp, units: [], st: 'idle', t0: G.T, ax: x, az: 0, aa: 0, rage: false };
  G.c2.breaks.push(b); return b;
}
// one of its bodies: the hound (k 0) or a ghost (1-4), made by the rules or by a joined phone's maker `mk`
export function houndBody(b, k, x, z, mk = null) {
  const kind = k ? 'ghost' : 'hound', u = mk ? mk(HOUND_ID + k, kind, NEUTRAL_TI, x, z) : mkUnit(NEUTRAL_TI, x, z, kind);
  u.id = HOUND_ID + k; b.units[k] = u; return adoptBeast(u, b, k);
}
export function adoptBeast(u, b, k) { u.neutral = true; u.post = b; u.pk = k; u.rest = false; u.huge = !k; b.units[k] = u; return u; }
export function houndLands() {
  const b = houndBreak(), u = houndBody(b, 0, 0, 0), T = G.T;
  Object.assign(b, { biteT: T + 1, pounceT: T + HOUND.enter + 3, chargeT: 0, sx: Math.cos(0) * 3, sz: 0 });
  u.x = b.sx; u.z = b.sz; enter(b, 'enter'); return b;
}
function enter(b, st, more) { b.st = st; b.t0 = G.T; if (more) Object.assign(b, more); fx('netFlush'); }

// this phone has just become the host (match.js adoptBattle): it goes on from what the snapshots said
export function houndResume() {
  const b = houndOf(); if (!b || b.st === 'dead') return; const T = G.T;
  if (b.st !== 'crouch' && b.st !== 'scrape' && b.st !== 'dazed') { b.st = 'idle'; b.t0 = T; }
  Object.assign(b, { sx: b.x, sz: b.z, biteT: T + 1, pounceT: T + 3, chargeT: T + HOUND.charge.first, howled: true, foe: null });
}

// how much of a blow the hound takes: a soldier's half, and half as much again while it's dazed
export function houndX(a, b) {
  if (b.kind === 'dragon') return dragonX(a, b); if (b.kind !== 'hound') return 1; const p = b.post; if (a && a.ti != null) p.by = a.ti;
  return (a && a.leader ? 1 : HOUND.menX) * (p.st === 'dazed' ? HOUND.daze.x : 1);
}
const open = (o, ar) => !o.dead && !o.neutral && !o.inSafe && !o.flood && !(o.chasmT > 0) && Math.hypot(o.x, o.z) < ar + 1;
const foes = () => { const ar = arenaR(); return G.units.filter(o => open(o, ar)); };
const near = (b, o) => Math.hypot(o.x - b.x, o.z - b.z);
// how: 'bite', 'pounce' or 'charge': a champion it landed on shows it on every phone (BOSSART, render/beasthit.js)
const strike = (u, o, dmg, how, more) => { const h0 = o.hp, r0 = o.mounted ? o.horseHp : 0; hit(u, o, 1, Object.assign({ fixed: dmg, beast: true, felt: o.leader && how !== 'bite' ? 2 : 0 }, more)); if (o.leader && !o.dead && (o.hp < h0 || o.horseHp < r0)) fx('fxmsg', { k: 'fxbeast', u: o, a: u, q: how }); };
// inside the wall and out of the ice in the middle
function keepIn(b) {
  const ar = arenaR() - HOUND.r - .5, g = ice(), d = Math.hypot(b.x, b.z);
  if (d > ar) { b.x *= ar / d; b.z *= ar / d; }
  if (g) { const dx = b.x - g.x, dz = b.z - g.z, q = Math.hypot(dx, dz) || .01, m = g.r + HOUND.r; if (q < m) { b.x = g.x + dx / q * m; b.z = g.z + dz / q * m; } }
}
// how far it runs from (x, z) along angle a before the wall, or the ice, stops it; and where that is
export function chargeRun(b, a) {
  const dx = Math.sin(a), dz = Math.cos(a), ar = arenaR() - HOUND.r - .3, p = b.x * dx + b.z * dz, c = b.x * b.x + b.z * b.z - ar * ar;
  let s = -p + Math.sqrt(Math.max(0, p * p - c)); const g = ice();
  if (g) { const ox = b.x - g.x, oz = b.z - g.z, q = ox * dx + oz * dz, m = g.r + HOUND.r, h = q * q - (ox * ox + oz * oz - m * m); if (h > 0 && q < 0) s = Math.min(s, Math.max(0, -q - Math.sqrt(h))); }
  return { s, x: b.x + dx * s, z: b.z + dz * s };
}
// never out through a gate: the line is turned until it ends on stone
function chargeLine(b, o) {
  const a0 = Math.atan2(o.x - b.x, o.z - b.z), half = (CROWN2.arenaGateW / 2 + 1.6) / arenaR();
  for (const k of [0, .06, -.06, .12, -.12, .2, -.2, .3, -.3]) { const e = chargeRun(b, a0 + k), end = Math.atan2(e.z, e.x), wall = Math.hypot(e.x, e.z) > arenaR() * .6;
    if (e.s >= HOUND.charge.run && !(wall && Math.abs(angDiff(end, c2GateA(e.x, e.z))) < half)) return { aa: a0 + k, ax: e.x, az: e.z, len: e.s }; }
  return null;
}
function think(b, u, dt) {
  const T = G.T, H = HOUND, F = foes();
  if (!b.rage && b.hp <= b.max * H.howl.at) { enter(b, 'howl', { rage: true, howled: false }); return; }
  const at = F.filter(o => near(b, o) < H.sees).sort((p, q) => near(b, p) - near(b, q)), foe = at[0]; if (!foe) return;
  const caps = at.filter(o => o.leader);
  if (b.rage && T >= b.chargeT) { const far = caps.filter(o => near(b, o) >= H.charge.min).pop(), line = far && chargeLine(b, far); if (line) { enter(b, 'scrape', line); b.chargeT = T + H.charge.every; return; } }
  if (T >= b.pounceT) { const P = H.pounce, inR = l => l.filter(o => near(b, o) > P.min && near(b, o) < P.range + P.r), l = inR(at), t = l[(Math.random() * l.length) | 0]; // (HOUND2: a champion or a man, whoever)
   
    if (t) { b.pounceT = T + P.every; aimPounce(b, t); return; } }
  const d = near(b, foe) - HOUND.r - foe.r, want = Math.atan2(foe.x - b.x, foe.z - b.z);
  b.face = turn(b.face, want, dt * H.turn);
  if (d < H.bite.reach && Math.abs(angDiff(b.face, want)) < H.bite.arc) { if (T >= b.biteT) { b.biteT = T + (b.rage ? H.bite.rage : H.bite.every); b.bit = false; b.foe = foe; enter(b, 'bite', { ax: foe.x, az: foe.z }); } return; }
  if (d > H.bite.reach * .6) { const s = H.spd * dt * Math.max(.2, Math.cos(angDiff(b.face, want))); b.x += Math.sin(b.face) * s; b.z += Math.cos(b.face) * s; }
}
function aimPounce(b, t) {
  const P = HOUND.pounce, d = near(b, t) || 1, k = Math.min(1, P.range / d), q = { x: b.x + (t.x - b.x) * k, z: b.z + (t.z - b.z) * k }; keepIn(q);
  enter(b, 'crouch', { ax: q.x, az: q.z, aa: Math.atan2(q.x - b.x, q.z - b.z) });
}
const DO = {
  enter(b, u, t) { const k = Math.min(1, t / HOUND.enter), x1 = arenaR() * HOUND.at; b.x = b.sx + (x1 - b.sx) * k; b.z = 0; if (k >= 1) { enter(b, 'idle'); } },
  bite(b, u, t, dt) {
    const B = HOUND.bite, f = b.foe; if (t < B.wind && f && !f.dead) b.face = turn(b.face, Math.atan2(f.x - b.x, f.z - b.z), dt * HOUND.turn * .6);
    if (t >= B.wind && !b.bit) { b.bit = true;
      const inB = o => o && !o.dead && near(b, o) - HOUND.r - o.r < B.reach + .4 && Math.abs(angDiff(b.face, Math.atan2(o.x - b.x, o.z - b.z))) < B.arc;
      const o = inB(f) ? f : foes().filter(inB).sort((p, q) => near(b, p) - near(b, q))[0]; if (o) strike(u, o, B.dmg, 'bite', { kb: .5 }); }
    if (t >= B.wind + B.hold) enter(b, 'idle');
  },
  crouch(b, u, t, dt) { b.face = turn(b.face, b.aa, dt * 8); if (t >= HOUND.pounce.warn) enter(b, 'leap', { sx: b.x, sz: b.z }); },
  leap(b, u, t) {
    const P = HOUND.pounce, k = Math.min(1, t / P.fly); b.face = b.aa; b.x = b.sx + (b.ax - b.sx) * k; b.z = b.sz + (b.az - b.sz) * k; if (k < 1) return;
    keepIn(b);
    for (const o of foes()) if (Math.hypot(o.x - b.ax, o.z - b.az) < P.r + o.r * .5) { const a = Math.atan2(o.x - b.ax, o.z - b.az); strike(u, o, P.dmg, 'pounce', { kb: .01, stun: o.leader ? 0 : P.stun }); if (!o.dead && !(o.iframeT > 0)) push(o, Math.sin(a) * P.push, Math.cos(a) * P.push, 0); }
    enter(b, 'land');
  },
  land(b, u, t) { if (t >= HOUND.pounce.hold) enter(b, 'idle'); },
  howl(b, u, t) {
    const H = HOUND.howl; if (!b.howled && t >= H.t * .35) { b.howled = true; say('houndHowl');
      for (const o of foes()) if (!o.leader && near(b, o) < H.r) { o.slowUntil = G.T + H.slowT; o.slowK = H.slow; }
      for (let c = 0; c < 4; c++) { const a = Math.PI / 4 + c * Math.PI / 2, q = { x: b.x + Math.cos(a) * HOUND.ghosts.out, z: b.z + Math.sin(a) * HOUND.ghosts.out }; keepIn(q); const g = houndBody(b, c + 1, q.x, q.z); g.prey = G.ALLY[c]; g.bornT = G.T; g.face = Math.atan2(q.x - b.x, q.z - b.z); } }
    if (t >= H.t) { b.chargeT = G.T + HOUND.charge.first; enter(b, 'idle'); }
  },
  scrape(b, u, t, dt) { b.face = turn(b.face, b.aa, dt * 6); if (t >= HOUND.charge.warn) { b.face = b.aa; enter(b, 'charge', { sx: b.x, sz: b.z, hitS: new Set() }); } },
  charge(b, u, t) {
    const C = HOUND.charge, s = Math.min(b.len, t * C.spd), px = b.x, pz = b.z; b.x = b.sx + Math.sin(b.aa) * s; b.z = b.sz + Math.cos(b.aa) * s;
    for (const o of foes()) { if (b.hitS.has(o)) continue; const dx = o.x - px, dz = o.z - pz, along = dx * Math.sin(b.aa) + dz * Math.cos(b.aa), side = dx * Math.cos(b.aa) - dz * Math.sin(b.aa);
      if (along < -HOUND.r || along > HOUND.r + Math.hypot(b.x - px, b.z - pz) + o.r || Math.abs(side) > C.half + o.r) continue;
      b.hitS.add(o); const a = b.aa + (side > 0 ? .8 : -.8); strike(u, o, C.dmg, 'charge', { kb: .01, stun: o.leader ? 0 : C.stun }); if (!o.dead && !(o.iframeT > 0)) push(o, Math.sin(a) * C.push, Math.cos(a) * C.push, 0); }
    if (s >= b.len) { enter(b, 'dazed'); }
  },
  dazed(b, u, t) { if (t >= HOUND.daze.t) { b.biteT = G.T + .5; b.pounceT = Math.max(b.pounceT, G.T + 2); enter(b, 'idle'); } },
};
// each step, on the host (crown2.js c2Tick)
export function houndTick(dt) {
  const b = houndOf(); if (!b || b.st === 'dead') return; const u = b.units[0]; if (!u) return;
  if (G.T >= HOUND.slain) { houndGone(b); say('houndGods'); c2PrizeTo(null); return; }
  b.hp = u.hp;
  if (DO[b.st]) DO[b.st](b, u, G.T - b.t0, dt); else think(b, u, dt);
  if (b.st !== 'charge' && b.st !== 'leap') keepIn(b);
  Object.assign(u, { x: b.x, z: b.z, y: groundY(b.x, b.z), face: b.face, vx: 0, vz: 0, stun: 0, slowUntil: 0, netUntil: 0, swing: b.st === 'bite' ? .2 : 0 }); // (nothing holds or moves it)
  for (let k = 1; k < 5; k++) { const g = b.units[k]; if (g && !g.dead && G.T - g.bornT > HOUND.ghosts.life) beastDown(g, 0); }
}
// a ghost's mind (step.js, neutral.js): the nearest man of the side it was sent at, its soldiers first
export function thinkGhost(u, dt) {
  if (!(u.rg > G.T) || !u.prey0 || u.prey0.dead) { u.rg = G.T + rnd(.4, .7); const F = foes(), mine = F.filter(o => G.ALLY[colorOf(o.ti)] === u.prey), men = mine.filter(o => !o.leader), l = men.length ? men : mine.length ? mine : F; u.prey0 = l.sort((p, q) => near(u, p) - near(u, q))[0] || null; }
  const o = u.prey0; if (!o) { moveToward(u, u.x, u.z, 0, dt); return; }
  go(u, o.x, o.z, speedOf(u), dt, u.r + o.r + u.reach * .7); faceTo(u, o.x, o.z, dt);
  if (near(u, o) < u.r + o.r + u.reach) startSwing(u, o);
}
function beastDown(u, ang) { if (u.dead) return; u.dead = true; u.deadT = 0; u.foe = null; u.vx = u.vz = 0; u.vy = 0; u.fallDir = 1; u.dieA = ang; fx('netFlush'); }
function houndGone(b) { enter(b, 'dead'); b.hp = 0; for (const u of b.units) if (u) beastDown(u, 0); }
// one of them cut down (neutral.js dieNeutral): a ghost pays nothing; the hound pays the side of whoever struck last
export function dieBeast(u, killer, ang) {
  if (u.kind === 'dragon') { dieDragon(u, killer); return; } // (DRAGON1)
  if (u.kind === 'ghost') { beastDown(u, ang); return; }
  const b = u.post; if (b.st === 'dead') return; const ti = killer && G.teams[killer.ti] ? killer.ti : b.by ?? -1; houndGone(b);
  const a = ti >= 0 ? G.ALLY[colorOf(ti)] : null; c2PrizeTo(a, ti);
  if (a == null) return; let n = 0; // every castle his side holds goes up a level (WARD1: the fourth, the Hound's Ward)
  for (const h of G.holds || []) if (h.kind === 'castle' && h.owner === a && G.cgates[h.id] && (G.cgates[h.id].lv | 0) < 3) { fortifyGates(G.cgates[h.id]); n++; }
  if (n) say('houndCastles', a, n); fx('netFlush');
}
// for computer champions: where to step to get out of a marked attack, or null
export function houndDodge(u) {
  const b = houndOf(); const air = b && (b.st === 'crouch' || b.st === 'leap'); if (!air && !(b && (b.st === 'scrape' || b.st === 'charge'))) return null;
  const key = b.st === 'leap' || b.st === 'charge' ? u.hdT : b.t0; if (u.hdT !== key || u.hdT == null) { u.hdT = b.t0; u.hdGo = Math.random() < HOUND.dodge[clamp(G.diff | 0, 0, 2)]; u.hdAt = G.T + rnd(.15, .4); } // (he sees it or he doesn't, and not at once)
  if (!u.hdGo || G.T < u.hdAt) return null;
  if (air) { const R = HOUND.pounce.r + u.r + .6, dx = u.x - b.ax, dz = u.z - b.az, d = Math.hypot(dx, dz); if (d > R) return d < R + 1.5 ? { x: u.x, z: u.z } : null; const k = (R + .5) / (d || 1); return d > .05 ? { x: b.ax + dx * k, z: b.az + dz * k } : { x: b.ax + R, z: b.az }; }
  const dx = u.x - b.x, dz = u.z - b.z, sn = Math.sin(b.aa), cs = Math.cos(b.aa), along = dx * sn + dz * cs, side = dx * cs - dz * sn, W = HOUND.charge.half + u.r + .7;
  if (along < -1 || Math.abs(side) > W + 1.5) return null; if (Math.abs(side) > W) return { x: u.x, z: u.z }; // (out of it: he waits there, not back in)
  const s = side >= 0 ? 1 : -1; return { x: u.x + cs * s * (W + .6 - Math.abs(side)), z: u.z - sn * s * (W + .6 - Math.abs(side)) };
}
