// Battle rules: DRAGON1 the god dragon (numbers: config/dragon.js). At 8:00 the side leading on points (tied: more castles)
// gets its god's dragon in the summit's arena: it guards the middle, fights the other three sides and can't be hurt by its
// own. The last hit takes the 8 points; alive at 10:00, nobody does. Its record is a `breaks` entry (kind 'dragon'), what it
// does is `b.st` since `b.t0`; its body is a neutral unit whose ti (16 + its god's colour) puts it on that side (state.js
// isEnemyTi). Joined phones are told the record (net/dragonnet.js) and draw everything from it.
import { CROWN2, DRAGON } from '../../config.js';
import { G, activeArmies, colorOf, isEnemy } from '../state.js';
import { angDiff, clamp, groundY, rnd, turn } from '../world.js';
import { champOf } from '../../champions/index.js';
import { c2Points } from './crown2.js';
import { creditObjective } from './credit.js';
import { fx, say } from './util.js';
import { hl, mkUnit } from './match.js';
import { hit } from './melee.js';
import { push } from './army.js';

export const DRAGON_ID = 995000, dragonTi = c => 16 + c;
export const DRAGON_ST = ['arrive', 'idle', 'bite', 'tail', 'breath', 'sign', 'sig', 'dead'], CLS = ['striker', 'vanguard', 'raider'];
export const dragonOf = () => (G.c2 && G.c2.breaks.find(b => b.kind === 'dragon')) || null;
const arenaR = () => G.layout.arena.r, D = DRAGON;
const reach = u => Math.hypot(u.x, u.z);

// ---------- whose dragon ----------
// the colour whose god comes: of the side ahead on points; tied, the one with more castles, then more points from kills, then by the battle's seed
export function leadColour() {
  const cs = [...new Set(activeArmies().map(colorOf))], cas = a => (G.holds || []).filter(h => h.kind === 'castle' && h.owner === a).length, kills = a => Object.values((G.c2.kills || {})[a] || {}).reduce((n, v) => n + v, 0);
  const by = c => (G.holds || []).filter(h => h.owner === G.ALLY[c] && h.by != null && colorOf(h.by) === c).length; // (two colours on one side: the one that took more)
  const key = c => { const a = G.ALLY[c]; return [c2Points(a), cas(a), kills(a), by(c), ((c + (G.seed | 0)) % 4 + 4) % 4]; };
  return cs.sort((p, q) => { const x = key(p), y = key(q); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; })[0] ?? 0;
}
export function dragonBreak(c) {
  const max = D.hp + D.hpEach * activeArmies().filter(i => G.ALLY[colorOf(i)] !== G.ALLY[c]).length;
  const b = { brk: true, beast: true, kind: 'dragon', awake: true, c, a: G.ALLY[c], x: 0, z: 0, r: D.r, hp: max, max, units: [], st: 'arrive', t0: G.T, face: 0, ax: 0, az: 0, aa: 0, on: 0, seen: {}, sigN: 0, sigT: -99, sa: 0, marks: [], notYet: true };
  G.c2.breaks.push(b); return b;
}
export function dragonBody(b, mk = null) { const ti = dragonTi(b.c), u = mk ? mk(DRAGON_ID, 'dragon', ti, 0, 0) : mkUnit(ti, 0, 0, 'dragon'); return adoptDragon(u, b); }
export function adoptDragon(u, b) { Object.assign(u, { id: DRAGON_ID, ti: dragonTi(b.c), neutral: true, huge: true, post: b, pk: 0, rest: false, x: 0, z: 0, y: groundY(0, 0), face: b.face, hp: b.hp, max: b.max, r: D.r }); b.units[0] = u; return u; }
export function dragonComes() {
  const c = leadColour(), b = dragonBreak(c), h = (G.layout.homes || []).find(o => o.c === c), T = G.T; b.face = h ? Math.atan2(-h.x, -h.z) : 0; // (its back to its own side's home)
  dragonBody(b); Object.assign(b, { biteT: T + D.arrive.end + 1, tailT: T + D.arrive.end + 3, breathT: T + D.arrive.end + D.breath.first });
  say('dragonComes', c); fx('netFlush'); return b;
}
// (this phone has just become the host: match.js adoptBattle)
export function dragonResume() { const b = dragonOf(); if (!b || b.st === 'dead') return; const T = G.T; if (b.st !== 'arrive') { if (b.st === 'sign' || b.st === 'sig') b.sigT = Math.min(b.sigT, T); b.st = 'idle'; b.t0 = T; } Object.assign(b, { biteT: T + 1.5, tailT: T + 3, breathT: T + 5, foe: null }); }
const enter = (b, st, more) => { b.st = st; b.t0 = G.T; if (more) Object.assign(b, more); fx('netFlush'); };

// ---------- its defenders' classes ----------
export const has = (b, k) => !!(b.on & (1 << CLS.indexOf(k)));
function guards(b) {
  const ar = arenaR(), T = G.T; for (const s of G.teams) { const L = s && s.leader; if (!L || L.dead || G.ALLY[colorOf(L.ti)] !== b.a || reach(L) > ar) continue; b.seen[champOf(L.ti).cls] = T; }
  b.on = CLS.reduce((m, k, i) => m | (T - (b.seen[k] ?? -99) < D.cls.linger ? 1 << i : 0), 0);
}
// how much of a blow it takes (hound.js houndX): none while it arrives, less with a Vanguard of its side by it
export function dragonX(a, u) { const b = u.post; if (a && a.ti != null) b.by = a.ti; return b.st === 'arrive' || b.st === 'dead' ? 0 : has(b, 'vanguard') ? D.cls.vanguard : 1; }

// ---------- what it does ----------
const foes = u => { const ar = arenaR(); return G.units.filter(o => !o.dead && !o.neutral && isEnemy(o, u) && !o.flood && !(o.chasmT > 0) && reach(o) < ar + .5); };
const strike = (b, u, o, dmg, more) => hit(u, o, 1, Object.assign({ fixed: dmg * (has(b, 'striker') ? D.cls.striker : 1), beast: true }, more));
const toss = (o, p) => { if (!o.dead && !(o.iframeT > 0)) { const d = reach(o) || .01; push(o, o.x / d * p, o.z / d * p, 0); } };
const wait = (b, s) => s / (has(b, 'raider') ? D.cls.raider : 1);
const bear = o => Math.atan2(o.x, o.z);
// whom it's after: the one who last hit a defender in here, else the nearest
function target(F, b) {
  const T = G.T, angry = F.filter(o => o.leader && T - (o.champHitT ?? -99) < D.anger && o.champHitA === b.a).sort((p, q) => q.champHitT - p.champHitT)[0];
  return angry || F.slice().sort((p, q) => reach(p) - reach(q))[0] || null;
}
function think(b, u, dt) {
  const T = G.T, F = foes(u), S = D.sign; if (b.sigN < S.at.length && b.hp <= b.max * S.at[b.sigN]) { b.sigN++; enter(b, 'sign', marks(b, F)); return; }
  const foe = target(F, b); if (!foe) return; b.foe = foe; const want = bear(foe), off = o => Math.abs(angDiff(b.face, bear(o)));
  if (T >= b.tailT && F.some(o => off(o) > Math.PI - D.tail.arc && reach(o) < D.tail.r)) { b.tailT = T + wait(b, D.tail.every); enter(b, 'tail', { aa: b.face, done: false }); return; }
  if (T >= b.breathT) { const l = F.filter(o => off(o) < 1.7 && reach(o) < D.r + D.breath.len), o = l.length ? l[(Math.random() * l.length) | 0] : null; if (o) { b.breathT = T + wait(b, D.breath.every); enter(b, 'breath', { aa: bear(o), hitS: new Set() }); return; } }
  b.face = turn(b.face, want, dt * D.turn);
  if (T >= b.biteT && reach(foe) - D.r - foe.r < D.bite.reach && off(foe) < D.bite.arc) { b.biteT = T + wait(b, D.bite.every); enter(b, 'bite', { ax: foe.x, az: foe.z, done: false }); }
}
// where its god's own attack will fall, worked out as its wings open so everyone sees it 1.5 s ahead
function marks(b, F) {
  const ar = arenaR(), m = [], E = D.ember, sa = rnd(0, Math.PI * 2); if (b.c !== 1) return { sa, marks: m };
  const far = (x, z, d) => m.every(q => Math.hypot(q[0] - x, q[1] - z) > d), put = (x, z, d) => { const r = Math.hypot(x, z), k = clamp(r, D.r + E.r - .5, ar - E.r) / (r || 1); if (far(x * k, z * k, d)) m.push([Math.round(x * k * 10) / 10, Math.round(z * k * 10) / 10]); };
  for (const o of F.filter(o => o.leader).sort(() => Math.random() - .5).slice(0, 5)) put(o.x, o.z, E.apart * .8);
  for (let i = 0; i < 90 && m.length < E.n; i++) { const a = rnd(0, Math.PI * 2), r = rnd(D.r + E.r, ar - E.r); put(Math.cos(a) * r, Math.sin(a) * r, E.apart); }
  return { sa, marks: m };
}
// is a point inside...
export const inCone = (b, x, z, pad = 0) => { const B = D.breath, r = Math.hypot(x, z); return r < D.r + B.len + pad && Math.abs(angDiff(b.aa, Math.atan2(x, z))) < B.half + pad / Math.max(2, r); };
export const inTail = (b, x, z, pad = 0) => { const B = D.tail, r = Math.hypot(x, z); return r < B.r + pad && Math.abs(angDiff(b.aa + Math.PI, Math.atan2(x, z))) < B.arc + pad / Math.max(2, r); };
export const inGap = (b, x, z, pad = 0) => { const B = D.tide, a = Math.atan2(x, z), r = Math.hypot(x, z); for (let k = 0; k < B.gaps; k++) if (Math.abs(angDiff(b.sa + k * Math.PI * 2 / B.gaps, a)) < B.half - pad / Math.max(2, r)) return true; return false; };
export const onFault = (b, x, z, pad = 0) => { const B = D.fault; if (Math.hypot(x, z) < D.r - .5) return -1; for (let k = 0; k < B.n; k++) { const a = b.sa + k * Math.PI * 2 / B.n, along = x * Math.sin(a) + z * Math.cos(a), side = Math.abs(x * Math.cos(a) - z * Math.sin(a)); if (along > 0 && side < B.half + pad) return k; } return -1; };
export const tideR = (b, t = G.T - b.t0) => D.tide.from + D.tide.spd * t; // (the ring's front, t s into 'sig')
const SIG = [
  (b, u, t) => { const F = foes(u), rr = tideR(b, t), W = D.tide.wide; for (const o of F) { if (b.hitS.has(o) || Math.abs(reach(o) - rr) > W || inGap(b, o.x, o.z)) continue; b.hitS.add(o); strike(b, u, o, D.sign.dmg, { kb: .01 }); } return rr > arenaR(); },
  (b, u) => { if (!b.done) { b.done = true; b.sigT = G.T; b.burnT = G.T + D.ember.tick; for (const o of foes(u)) if (b.marks.some(m => Math.hypot(o.x - m[0], o.z - m[1]) < D.ember.r + o.r * .5)) strike(b, u, o, D.sign.dmg, { kb: .5 }); } return G.T - b.t0 > .5; },
  (b, u, t) => { if (!b.done) { b.done = true; b.sigT = G.T; for (const o of foes(u)) if (onFault(b, o.x, o.z, o.r * .5) >= 0) strike(b, u, o, D.sign.dmg, { kb: .5 }); } return t > D.fault.hold; },
  (b, u, t) => { if (t < D.storm.t) return false; if (!b.done) { b.done = true; b.sigT = G.T; for (const o of foes(u)) if (reach(o) < D.storm.r + o.r * .5) { strike(b, u, o, D.sign.dmg, { kb: .01 }); toss(o, D.storm.push); } } return t > D.storm.t + .5; },
];
const DO = {
  arrive(b, u, t) { if (t >= D.arrive.end) { b.notYet = false; enter(b, 'idle'); } },
  bite(b, u, t, dt) { const B = D.bite, f = b.foe; if (t < B.wind * .6 && f && !f.dead) b.face = turn(b.face, bear(f), dt * D.turn);
    if (t >= B.wind && !b.done) { b.done = true; const inB = o => o && !o.dead && reach(o) - D.r - o.r < B.reach + .4 && Math.abs(angDiff(b.face, bear(o))) < B.arc, o = inB(f) ? f : foes(u).filter(inB).sort((p, q) => reach(p) - reach(q))[0]; if (o) strike(b, u, o, B.dmg, { kb: .5 }); }
    if (t >= B.wind + B.hold) enter(b, 'idle'); },
  tail(b, u, t) { const B = D.tail; if (t >= B.warn && !b.done) { b.done = true; for (const o of foes(u)) if (inTail(b, o.x, o.z, o.r * .5)) { strike(b, u, o, B.dmg, { kb: .01 }); toss(o, B.push); } } if (t >= B.warn + B.hold) enter(b, 'idle'); },
  breath(b, u, t, dt) { const B = D.breath; b.face = turn(b.face, b.aa, dt * 3.2); if (t >= B.warn) for (const o of foes(u)) if (!b.hitS.has(o) && inCone(b, o.x, o.z, o.r * .5)) { b.hitS.add(o); strike(b, u, o, B.dmg, { kb: .5 }); } if (t >= B.warn + B.t) enter(b, 'idle'); },
  sign(b, u, t) { if (t >= D.sign.warn) enter(b, 'sig', { hitS: new Set(), done: false }); },
  sig(b, u, t) { if (SIG[b.c](b, u, t)) { b.biteT = Math.max(b.biteT, G.T + .8); enter(b, 'idle'); } },
};
export function dragonTick(dt) {
  const T = G.T; let b = dragonOf(); if (!b) { if (T >= CROWN2.night) dragonComes(); return; } const u = b.units[0]; if (!u || b.st === 'dead') return;
  const gl = G.c2.breaks.find(x => x.kind === 'glacier'); if (gl && gl.hp > 0 && T - b.born >= D.arrive.breaks) gl.hp = 0; // (the ice, and the Crown in it, broken as it comes)
  b.born = b.born ?? b.t0; b.hp = u.hp = Math.min(b.hp, u.hp); guards(b); // (nothing heals it: Hrolf's round would, it's on his side)
   if (DO[b.st]) DO[b.st](b, u, T - b.t0, dt); else think(b, u, dt);
  if (b.c === 1 && b.sigT > 0 && T - b.sigT < D.ember.burn && T >= b.burnT) { b.burnT += D.ember.tick; for (const o of foes(u)) if (b.marks.some(m => Math.hypot(o.x - m[0], o.z - m[1]) < D.ember.r)) strike(b, u, o, D.ember.burnDmg, { kb: .01 }); } // (Ash: the ground burns)
  Object.assign(u, { x: 0, z: 0, y: groundY(0, 0), face: b.face, vx: 0, vz: 0, stun: 0, slowUntil: 0, netUntil: 0, swing: 0 }); // (nothing holds or moves it)
}
// the water that carries and the wind that pulls: every phone moves its own (crown2.js c2Water's callers): u, if it's this phone's to move
export function dragonForce(u, dt) {
  const b = dragonOf(); if (!b || b.st !== 'sig' || u.dead || u.neutral || !u.leader || !isEnemy(u, { ti: dragonTi(b.c) })) return; const r = reach(u) || .01, ar = arenaR(), t = G.T - b.t0; if (r > ar + .3) return;
  let v = 0; if (b.c === 0) { const rr = tideR(b, t); if (u.tideK !== b.t0 && !(u.iframeT > 0) && Math.abs(r - rr) < D.tide.wide && !inGap(b, u.x, u.z)) u.tideK = b.t0; if (u.tideK === b.t0) v = Math.max(0, Math.min(rr, ar - 1.6) - r) / dt; } // (caught, he goes with it to the wall)
  else if (b.c === 3 && t < D.storm.t && r > D.r + 1.4 && !(u.iframeT > 0)) v = -D.storm.pull;
  if (v) { u.x += u.x / r * v * dt; u.z += u.z / r * v * dt; }
}
// Onyx's rocks stop arrows while they stand
export const rockStops = (x, y, z) => { const b = dragonOf(); return !!b && b.c === 2 && b.sigT > 0 && G.T - b.sigT < D.fault.stand && y < groundY(x, z) + 2.4 && Math.hypot(x, z) < arenaR() && onFault(b, x, z, -.4) >= 0; };

// ---------- the end ----------
export function dieDragon(u, killer) {
  const b = u.post; if (b.st === 'dead') return; const ti = killer && G.teams[killer.ti] ? killer.ti : b.by ?? -1; enter(b, 'dead'); b.hp = 0; Object.assign(u, { dead: true, deadT: 0, foe: null, vx: 0, vz: 0, vy: 0, fallDir: 1, dieA: 0 });
  if (!(ti >= 0 && G.teams[ti])) return; const a = G.ALLY[colorOf(ti)]; G.c2.crownPts = { [a]: CROWN2.points.crown }; hl(ti, 'crown'); creditObjective(a, 0, 0, ti); say('dragonSlain', ti, b.c); fx('netFlush');
}
// 10:00 (crown2.js c2End): it still stands: its guards keep the title, nobody the points
export function dragonStands() { const b = dragonOf(); if (!b || b.hp <= 0 || b.st === 'dead') return; for (const i of activeArmies()) if (G.ALLY[colorOf(i)] === b.a) hl(i, 'kept'); say('dragonStands', b.c); }

// a computer champion in the arena with it: mostly the dragon, sometimes the rival beside him; `foe` at `fd` is who's nearest
export function dragonPick(u, foe, fd) {
  const b = dragonOf(), d = b && b.units[0]; if (!d || d.dead || !u.leader || u.human || b.st === 'arrive' || !isEnemy(u, d) || reach(u) > arenaR()) return [foe, fd];
  if (!(u.dpT > G.T)) { u.dpT = G.T + rnd(2, 4); u.dpGo = Math.random() < D.focus; }
  const guard = foe && foe !== d && foe.leader && G.ALLY[colorOf(foe.ti)] === b.a; return u.dpGo && !(guard && fd < 3 && Math.random() < .5) ? [d, reach(u)] : [foe, fd];
}
// on his way to the dragon he doesn't stop for whoever is about, only for one in his way
export const dragonRun = (u, s, foe, fd) => { const b = s.plan && s.plan.kind === 'spot' && Math.hypot(s.plan.x, s.plan.z) < arenaR() && dragonOf(); return !!b && b.hp > 0 && reach(u) > arenaR() && fd > D.run[foe.leader ? 0 : 1]; };
// ---------- computer champions: where to step to get out of what's coming, or null ----------
export function dragonDodge(u) {
  const b = dragonOf(); if (!b || !isEnemy(u, { ti: dragonTi(b.c) })) return null; const st = b.st, t = G.T - b.t0, r = reach(u), ar = arenaR(); if (r > ar) return null;
  const burning = b.c === 1 && b.sigT > 0 && G.T - b.sigT < D.ember.burn, threat = st === 'tail' && t < D.tail.warn + .1 || st === 'breath' || st === 'sign' || st === 'sig'; if (!threat && !burning) return null;
  const key = threat ? (st === 'sig' ? u.drK : b.t0) : u.drK; if (u.drK !== key || u.drK == null) { u.drK = b.t0; u.drGo = Math.random() < D.dodge[clamp(G.diff | 0, 0, 2)]; u.drAt = G.T + rnd(.15, .4); } // (he sees it or he doesn't, and not at once)
  if (!u.drGo || G.T < u.drAt) return null; const at = (a, q) => ({ x: Math.sin(a) * q, z: Math.cos(a) * q }), stay = { x: u.x, z: u.z }, a0 = bear(u), pad = u.r + .6;
  if (st === 'tail') { if (!inTail(b, u.x, u.z, pad)) return inTail(b, u.x, u.z, pad + 1.2) ? stay : null; const s = angDiff(b.aa + Math.PI, a0) >= 0 ? 1 : -1, out = D.tail.r + 1 - r, side = (D.tail.arc - Math.abs(angDiff(b.aa + Math.PI, a0))) * r; return out < side ? at(a0, D.tail.r + 1.4) : at(b.aa + Math.PI + s * (D.tail.arc + .35), r); }
  if (st === 'breath') { if (!inCone(b, u.x, u.z, pad)) return inCone(b, u.x, u.z, pad + 1.2) ? stay : null; const s = angDiff(b.aa, a0) >= 0 ? 1 : -1; return at(b.aa + s * (D.breath.half + (pad + 1.4) / Math.max(3, r)), r); }
  if (b.c === 1 && (threat || burning)) { const m = b.marks.map(q => [Math.hypot(u.x - q[0], u.z - q[1]), q]).sort((p, q) => p[0] - q[0])[0]; if (!m || m[0] > D.ember.r + pad + 1) return null; if (m[0] > D.ember.r + pad) return stay; const k = (D.ember.r + pad + .6) / (m[0] || .01), dx = m[0] > .1 ? u.x - m[1][0] : 1, dz = m[0] > .1 ? u.z - m[1][1] : 0, q = { x: m[1][0] + dx * k, z: m[1][1] + dz * k }, rr = Math.hypot(q.x, q.z); return rr > ar - 1 || rr < D.r + 1 ? { x: m[1][0] - dz * k, z: m[1][1] + dx * k } : q; }
  if (b.c === 0) { if (st === 'sig' && tideR(b, t) > r + 1.5) return null; if (inGap(b, u.x, u.z, pad)) return stay; let best = null, bd = 9; for (let k = 0; k < D.tide.gaps; k++) { const g = b.sa + k * Math.PI * 2 / D.tide.gaps, d = Math.abs(angDiff(g, a0)); if (d < bd) { bd = d; best = g; } } return at(a0 + clamp(angDiff(best, a0) * -1, -.6, .6), Math.max(r, D.r + 2)); }
  if (b.c === 2) { if (st === 'sig') return null; const k = onFault(b, u.x, u.z, pad); if (k < 0) return onFault(b, u.x, u.z, pad + 1) >= 0 ? stay : null; const a = b.sa + k * Math.PI * 2 / D.fault.n, sd = u.x * Math.cos(a) - u.z * Math.sin(a), s = sd >= 0 ? 1 : -1, mv = D.fault.half + pad + .5 - Math.abs(sd); return { x: u.x + Math.cos(a) * s * mv, z: u.z - Math.sin(a) * s * mv }; }
  if (b.c === 3) return r < D.storm.r + pad + .4 ? at(a0, Math.min(ar - 1, r + 4)) : r < D.storm.r + 4 ? stay : null;
  return null;
}
