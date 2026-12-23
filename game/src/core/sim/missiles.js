// Battle rules: arrows, javelins and volleys.
import { champOf } from '../../champions/index.js'; const rangedOf = u => (u && u.leader ? champOf(u.ti).ranged || null : null); // (Otho's heavy bolt's slow)
import { coverX } from './testudo.js'; // (SKJ2)
import { takenX } from './eagle.js';
import { shields, coverOf, blockedBy } from './scutum.js';
import { FEEL, NEUTRAL, TEAMS, STATS, JAVELIN, VOLLEY, RALLY, VCHARGE } from '../../config.js';
import { COUNTER, UNITS } from '../../config.js';
import { G, isEnemyTi, colorOf } from '../state.js';
import { groundY, inFord, rnd, angDiff } from '../world.js';
import { nearBlockers, gateShut } from '../nav.js';
import { fx, say, sound, spark } from './util.js';
import { hl } from './match.js';
import { bowRange, dismount, gainRally, horseDamage, loseHeart, push } from './army.js';
import { aiDmg, nearestFoe } from './melee.js';
import { houndX } from './hound.js'; // (HOUND1)
import { rockStops } from './dragon.js'; // (DRAGON1)
import { soak } from './duel.js';
import { die } from './step.js'; // (later files: through the entry, so files still load in the old order)
import { drumDmg } from './buffs.js';
import { champHit } from './turret.js'; // (CASTLE3)
import { joinHurt } from './join.js'; // (JOIN1)
import { inflDmg, inflTaken } from '../../champions/influence.js';
import { hitWall, hitTower } from './step.js'; // (RANGE1: a champion's arrow at a gate or a structure; later files: through the entry)

// an arrow on a building: `k` of the shooter's blow (ARCH2: an archer's share)
function bldHit(sh, b, k) {
  const d0 = sh.dmg; sh.dmg = d0 * k;
  try { if (b.pal) hitWall(sh, b); else hitTower(sh, b); } finally { sh.dmg = d0; }
}
export function shoot(u, tg, fromY = 1.6) {
  if (G.c2 && u.kind === 'arch' && inFord(u.x, u.z)) return; // (the mountain's river: no bow work up to your knees in it)
  u.atkT = G.T; // (MAP5: seen once he shoots)
  const j = u.jitter || .8;
  const lead = .35 + Math.hypot(tg.x - u.x, tg.z - u.z) / 30;
  const tx = tg.x + tg.vx * lead + rnd(-j, j), tz = tg.z + tg.vz * lead + rnd(-j, j);
  const d = Math.hypot(tx - u.x, tz - u.z), y0 = (u.y || 0) + fromY;
  G.arrows.push(makeArrow({ id: ++G.arrowN, x0: u.x, y0, z0: u.z, x1: tx, z1: tz, y1: groundY(tx, tz) + 1.1, dur: .25 + d / 28, peak: Math.min(6, d * .16), ti: u.ti, t: 0, shooter: u, volley: volleying >= 0 }));
  if (u.fireArrows) G.arrows[G.arrows.length - 1].fire = true; // (ARCH2: seen burning)
  if (u.neutral) G.arrows[G.arrows.length - 1].neutral = true; // (F4: a garrison's arrow: kills read 'garrison')
  if (!u.tower) u.swing = .38;
  sound('bow', u.x, u.z);
}
// A javelin throw: a foot/captain unit with the javelin ability hurls one at a mid-range foe,
// reusing the arrow flight/hit pipeline (flat damage, no headshot roll) rather than a new system.
export function throwJavelin(u, tg, dmg) {
  u.atkT = G.T; // (MAP5: seen once he throws)
  const d = Math.hypot(tg.x - u.x, tg.z - u.z), y0 = (u.y || 0) + 1.5;
  G.arrows.push(makeArrow({ id: ++G.arrowN, x0: u.x, y0, z0: u.z, x1: tg.x, z1: tg.z, y1: groundY(tg.x, tg.z) + 1.1, dur: .18 + d / 22, peak: Math.min(3.5, d * .09), ti: u.ti, t: 0, shooter: u, javelin: true, jd: dmg, volley: volleying >= 0 }));
  u.javCd = JAVELIN.cd; u.swing = .3;
  sound('bow', u.x, u.z);
}
export function makeArrow(a) { a.x = a.x0; a.y = a.y0; a.z = a.z0; a.px = a.x0; a.py = a.y0; a.pz = a.z0; return a; }
export function arrowHit(a, b) {
  if (a.show || a.local) return; // (FEEL5: an Arrow storm's arrows are for the eye; the storm hits everyone inside itself)
  if (b.execT > 0 || b.iframeT > 0) return;
  if (a.x0 != null) { b.hitAng = Math.atan2(a.x0 - b.x, a.z0 - b.z); b.hitT = G.T; } // (FEEL8a: he reels away from where the arrow came from, not from the nearest enemy)
  const shooter = a.shooter;
  let dmg, loc = 'body';
  if (a.champ) { // (RANGE1: a champion's arrow: her blow, flat, no head roll)
    dmg = a.jd * aiDmg(a.ti) * drumDmg(a.ti);
    if (shooter && b.leader && !shooter.dead) shooter.rTg = b; // (she stays on a champion she has hit)
  } else if (a.javelin || a.turret) { // (CASTLE3: a castle's shot is flat damage, no head roll)
    dmg = (a.jd || JAVELIN.dmg) * rnd(.85, 1.15) * aiDmg(a.ti) * drumDmg(a.ti); // (CAMP1: the war drum)
  } else {
    // shooter is missing .arrow/.jitter for a castle tower's arrows (a bare {x,z,ti,tower}
    // placeholder, not a real archer unit), so fall back to the base archer stats for those.
    dmg = (shooter && shooter.arrow != null ? shooter.arrow : STATS.arch.arrow) * rnd(.8, 1.2) * aiDmg(a.ti) * drumDmg(a.ti);
    // Skill/tier-based headshots: tighter aim (lower jitter, from the Marksman upgrade) means
    // more of them land on the head for extra damage, or the legs for less.
    const j = shooter && shooter.jitter != null ? shooter.jitter : .8, headChance = shooter && shooter.fabri ? 0 : .08 + (1 - j) * .22, roll = shooter && shooter.fabri ? .5 : Math.random(); // (OTHO4: a fabri's bolt is flat)
    if (roll < headChance) { dmg *= 1.8; loc = 'head'; }
    else if (roll > .82) { dmg *= .6; loc = 'legs'; }
  }
  if (G.teams[b.ti]) G.teams[b.ti].arrowHits++;
  if (a.volley) { const s = G.teams[a.ti]; if (s) (s.vHit || (s.vHit = new Set())).add(b.ti); }
  const frontal = Math.abs(angDiff(b.face, Math.atan2(a.x0 - b.x, a.z0 - b.z))) < 1.1;
  dmg *= inflDmg(shooter) * inflTaken(b, frontal); // (C1e: the champions' influence)
  if (a.champ && !a.vis && !a.mach && !b.leader && !b.huge && !a.ult) dmg *= UNITS.vsMen; else if (!a.champ && !a.turret && b.leader) dmg *= UNITS.menOnChamp; // (CROWD1: his basic arrows and bolts x1.4 on a man; a man's arrows and javelins x.5 on a champion, castle shooters and machines as they were)
  // a shieldwall turns arrows from the front only — locked shields don't cover the sides or back
  if (b.shieldwall && frontal && !a.bolt && !a.turret && (b.kind === 'foot' || a.champ || Math.random() < .6)) { spark(b.x, b.y + 2.2, b.z, '#e8d9b0', 4); sound('thud', b.x, b.z); return; }
  b.lastHit = G.T;
  if (a.unhorse && b.mounted) { horseDamage(b, dmg, a.shooter || a); if (b.mounted) dismount(b, true); gainRally(a.shooter, RALLY.unhorse); fx('fxmsg', { k: 'fxunhorse', u: b }); return; } // a full-draw javelin knocks a rider clean off
  if (b.testudo && !a.bolt) { blockedBy(null, b, a.shooter); return; } // (C3e: arrows do nothing on the testudo's roof)
  dmg *= coverX(b, a.x0 ?? b.x - (a.vx || 0), a.z0 ?? b.z - (a.vz || 0)); // (SKJ2: behind a Skjaldborg's front)
  if (shields.length) { const S = coverOf(b, a.x0 ?? b.x - (a.vx || 0), a.z0 ?? b.z - (a.vz || 0)); if (S) { blockedBy(S, b, a.shooter, dmg); return; } } // (C3c: the Shield of Cassius stops it, castle shots too)
  if (shooter && shooter.fireArrows && b.kind === 'thrower') dmg *= 3; // (C4: Agni Villalar's fire arrows on siege engines)
  if (shooter && shooter.fabri && (b.kind === 'thrower' || b.kind === 'ram')) dmg *= shooter.structX; // (OTHO4: fabri bolts on siege engines)
  if (b.roof && !a.bolt && !a.javelin) dmg *= b.roof; // (ARMY2: arrows on the Roofed Ram)
  if (!a.javelin && !a.turret && !a.champ && b.kind === 'foot' && !(shooter && shooter.fabri)) dmg *= COUNTER.mult; // (C1d the counter rule: soldiers' arrows on infantry; RANGE1: not a champion's)
  if (b.mounted) { horseDamage(b, dmg, a.shooter || a); return; } // (C1d: a mounted champion's horse takes every arrow)
  let blocked = false;
  if (frontal && !b.mounted && !b.carrying && loc !== 'head' && !a.bolt && !a.turret && !a.champ) { // (RANGE1: a plain shield doesn't turn a champion's arrow) // (CASTLE2: a ballista bolt goes through a shield)
    if (b.kind === 'foot' && !a.plunge && Math.random() < .7) blocked = true; // (a plain shield; arrows plunging from a tower come in over it)
    if (b.leader && b.duelId && (b.human ? b.blocking : Math.random() < .35)) blocked = true; // (FEEL3: a champion turns arrows only in a duel)
  }
  if (blocked) { spark(b.x, b.y + 1.3, b.z, '#e8d9b0', 4); sound('thud', b.x, b.z); b.blockT = Math.max(b.blockT, .2); return; }
  if (b.leader && b.armour > 0) dmg = soak(b, dmg, false);
  champHit(a.shooter, b); // (CASTLE3: turret aggro)
  dmg *= takenX(b) * houndX({ ti: a.ti, leader: !!a.champ && !a.mach }, b); // (C3d) (HOUND1)
  b.hp -= dmg; joinHurt(shooter, b, dmg); spark(b.x, b.y + 1.3, b.z, b.neutral ? NEUTRAL.css : TEAMS[colorOf(b.ti)].css, 4, a.champ ? { hit: a.obolt ? (a.mach ? 'mbolt' : 'bolt') : 'arrow', by: a.ti, ang: Math.atan2(b.x - (a.x0 ?? b.x), b.z - (a.z0 ?? b.z)) } : null); sound('hit', b.x, b.z); // (HIT3: a champion's arrow or bolt, or his machine's, lands with his look)
  push(b, 0, 0, b.leader ? 0 : .12); // (INPUT1: an arrow no longer locks a champion's moves)
  if (a.champ && a.third && shooter && shooter.leader && !b.dead) { const S = (rangedOf(shooter) || {}).slow; if (S) { b.slowUntil = G.T + S[1]; b.slowK = 1 - S[0]; } } // (Arjun 10 Dec: Otho's heavy bolt slows)
  if (a.champ && (a.third || a.boost) && !b.mounted) { const d = Math.hypot(b.x - a.x0, b.z - a.z0) || 1, k = a.boost ? 3.5 : 2.5; push(b, (b.x - a.x0) / d * k, (b.z - a.z0) / d * k, b.leader ? 0 : .15); sound('thud', b.x, b.z); } // (FEEL5: her double shot and her boosted arrow thwack him back a step)
  if (b.isMe) { fx('shake', FEEL.hurt.arrowShake); fx('buzz', FEEL.hurt.arrowBuzz); }
  if (a.storm && b.leader) fx('fxmsg', { k: 'fxvhit', u: b, a: a.shooter }); // (FX3: a storm arrow on a champion is felt, as a volley's)
  const sh = a.shooter;
  if (b.hp <= 0) b.howBy = a.javelin ? 'jav' : 'arrow';
  if (b.hp <= 0 && (a.neutral || a.turret || a.bolt)) b.cause = a.neutral ? 'garrison' : a.bolt ? 'ballista' : 'tower';
  if (b.hp <= 0) die(b, a.neutral ? null : sh && !sh.dead && !sh.tower ? sh : { ti: a.ti, human: false, leader: false }, Math.atan2(b.x - a.x0, b.z - a.z0));
}
// Missile volley: every archer with a target in range fires immediately, and every javelin-ready
// footman (tier 1+) throws immediately, together, on a shared team cooldown. Aimed (pt = {x, z}):
// everyone who can reach the mark rains it there, scattered a little around it.
let volleying = -1; // (while a volley is loosed: the army whose arrows these are)
export function orderVolley(ti, pt) {
  const s = G.teams[ti];
  if (!s || !s.active || s.volleyCd > 0) return false;
  let fired = false; volleying = ti;
  try { fired = loose(ti, pt); } finally { volleying = -1; }
  if (fired) { s.volleyCd = VOLLEY.cd; s.vHit = new Set(); s.vLandT = -9; }
  return fired;
}
function loose(ti, pt) {
  let fired = false;
  for (const u of G.units) {
    if (u.dead || u.ti !== ti || u.stun > 0) continue;
    if (pt) {
      const d = Math.hypot(pt.x - u.x, pt.z - u.z), a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * VOLLEY.spread;
      const mark = { x: pt.x + Math.sin(a) * r, z: pt.z + Math.cos(a) * r, vx: 0, vz: 0 };
      if (u.kind === 'arch' && d <= bowRange(u, pt) * 1.1) {
        u.face = Math.atan2(pt.x - u.x, pt.z - u.z); const j = u.jitter; u.jitter = .3; shoot(u, mark); u.jitter = j;
        u.shootCd = u.shootBase * rnd(.85, 1.2); fired = true;
      } else if (u.kind === 'foot' && u.javelin && u.javCd <= 0 && d <= JAVELIN.range * 1.2) {
        u.face = Math.atan2(pt.x - u.x, pt.z - u.z); throwJavelin(u, mark); fired = true;
      }
      continue;
    }
    if (u.kind === 'arch') {
      const range = bowRange(u, u.foe);
      const [foe] = nearestFoe(u, range);
      if (foe) { u.face = Math.atan2(foe.x - u.x, foe.z - u.z); shoot(u, foe); u.shootCd = u.shootBase * rnd(.85, 1.2); fired = true; }
    } else if (u.kind === 'foot' && u.javelin && u.javCd <= 0) {
      const [foe] = nearestFoe(u, JAVELIN.range, o => !o.mounted);
      if (foe) { u.face = Math.atan2(foe.x - u.x, foe.z - u.z); throwJavelin(u, foe); fired = true; }
    }
  }
  return fired;
}
// Charge ordered hard on a volley that landed: the charge goes in on shaken men
export function volleyCharge(ti) {
  const s = G.teams[ti]; if (!s || !(G.T - (s.vLandT ?? -9) <= VCHARGE.window)) return false;
  s.vcT = G.T + VCHARGE.dur; s.vLandT = -9;
  for (const t of s.vHit || []) loseHeart(t, VCHARGE.morale);
  s.vHit = new Set(); hl(ti, 'vcharge');
  const L = s.leader; if (L && !L.dead) fx('fxmsg', { k: 'fxvcharge', u: L });
  say('volleyCharge', ti); fx('netFlush');
  return true;
}
// OTHO9: a piercing bolt hits every enemy within a man's width of the stretch it flew this step, each once
function pierceTick(a) {
  const P = a.pierce, sx = a.x - a.px, sz = a.z - a.pz, L2 = sx * sx + sz * sz || 1e-6;
  for (const o of G.units) {
    if (o.dead || P.hit.has(o.id) || !isEnemyTi(o.ti, a.ti) || o.duelId) continue;
    const k = Math.max(0, Math.min(1, ((o.x - a.px) * sx + (o.z - a.pz) * sz) / L2));
    if (Math.hypot(o.x - a.px - sx * k, o.z - a.pz - sz * k) > .7 + (o.r || .4)) continue;
    P.hit.add(o.id); a.jd = o.leader ? P.champ : P.soldier; arrowHit(a, o);
  }
}
export function arrowsTick(dt, authoritative) {
  for (const a of G.arrows) {
    if (a.stuck) { a.life -= dt; continue; }
    a.t += dt / a.dur;
    if (a.tg && !a.tg.dead) { a.x1 = a.tg.x; a.z1 = a.tg.z; a.y1 = groundY(a.tg.x, a.tg.z) + 1.1; } // (RANGE1: a champion's arrow homes in)
    const t = Math.min(1, a.t);
    const x = a.x0 + (a.x1 - a.x0) * t, z = a.z0 + (a.z1 - a.z0) * t, y = a.y0 + (a.y1 - a.y0) * t + a.peak * 4 * t * (1 - t);
    a.px = a.x; a.py = a.y; a.pz = a.z; a.x = x; a.y = y; a.z = z;
    // night on the summit: the arena's walls stop every arrow and javelin, in or out (the Crown is the captains' fight)
    if (G.c2 && G.c2.phase === 'night' && G.layout.arena) { const ar = G.layout.arena.r;
      if ((Math.hypot(a.x0, a.z0) < ar) !== (Math.hypot(x, z) < ar)) { a.stuck = true; a.life = 2; sound('thud', x, z); spark(x, y, z, '#cfc6b2', 4); continue; } }
    if (rockStops(x, y, z)) { a.stuck = true; a.life = 2; sound('thud', x, z); spark(x, y, z, '#8a7a62', 3); continue; } // (DRAGON1: Onyx's rocks)
    if (y < 15 && a.t > .12) { // trees, walls, buildings and ridges stop arrows
      for (const tr of nearBlockers(x, z)) {
        if (tr.off || y > tr.h + groundY(tr.x, tr.z) || (tr.gate && !gateShut(tr))) continue;
        if (a.home && (tr.x - a.home.x) ** 2 + (tr.z - a.home.z) ** 2 < a.home.r2) continue;
        if (a.bld && tr === a.bld) continue; // (RANGE1: the gate it's shot at takes it on landing) // (CASTLE3: a castle's shots fly over its own keep and walls)
        if (Math.abs(tr.x - x) < tr.r && Math.abs(tr.z - z) < tr.r && Math.hypot(tr.x - x, tr.z - z) < tr.r) { a.stuck = true; a.life = 2; sound('thud', x, z); spark(x, y, z, '#8a7a62', 3); break; }
      }
      if (a.stuck) continue;
    }
    if (a.pierce) { if (authoritative) pierceTick(a); if (a.t >= 1) a.done = true; continue; } // (OTHO9: the Giant Ballista's bolt)
    if (a.t >= 1) {
      if (a.vis) { a.done = true; } // (C4: a special's arrow: its harm was dealt on its line)
      else if (authoritative && (a.bld || (a.champ && a.tg))) { // (RANGE1: on its mark, wherever he went)
        if (a.bld) { const sh = a.shooter; if (sh && !sh.dead) bldHit(sh, a.bld, a.bk || 1); a.done = true; }
        else if (!a.tg.dead) { arrowHit(a, a.tg); a.done = true; } else { a.stuck = true; a.life = 3; }
      } else if (authoritative) {
        let best = null, bd = 1.0;
        for (const o of G.units) { if (o.dead || !isEnemyTi(o.ti, a.ti) || (o.duelId && !(a.shooter && a.shooter.duelId === o.duelId))) continue; const d = Math.hypot(o.x - a.x1, o.z - a.z1) - (o.mounted ? .5 : o.huge ? o.r - .3 : 0); if (d < bd) { bd = d; best = o; } }
        if (a.volley) { const s = G.teams[a.ti]; if (s && G.units.some(o => !o.dead && isEnemyTi(o.ti, a.ti) && Math.hypot(o.x - a.x1, o.z - a.z1) < 6)) { if (!(s.vLandT > G.T - .5) && s.human && s.leader && !s.leader.dead) fx('fxmsg', { k: 'fxvland', u: s.leader }); s.vLandT = G.T; } } // (a volley's come down among them)
        if (best) { arrowHit(a, best); a.done = true; } else { a.stuck = true; a.life = 3; }
      } else { a.stuck = true; a.life = 2.5; }
    }
  }
  G.arrows = G.arrows.filter(a => !(a.done || (a.stuck && a.life <= 0)));
}
