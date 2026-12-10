// Battle rules: OTHO3 Otho's owned machines (design doc, Otho tab, section 3; agreed 9 Dec): the Scorpion (special 2)
// and the Giant Ballista (ult). Each is a placed structure in G.wtowers (the watchtowers' list: so everyone can hit it,
// soldiers and champions target it, it is sent to every phone and drawn there) with `mk` 'sc' or 'gb', its team, its
// owner (`ti`, Otho's army), health, a range and a shooter. Targets the closest enemy first, switching to an enemy
// champion who has just hit a champion of the owner's side (castles keep their own rule). Its blows are the owner's:
// kill gold, XP, score and kill lines go to Otho (the bolt's shooter is his champion). Can't stand on walls or water.
// Numbers on his page (sp2 the scorpion, ult the ballista).
import { G, colorOf, isEnemyTi } from '../state.js';
import { groundY, inRiver } from '../world.js';
import { walkable } from '../nav.js';
import { makeArrow } from './missiles.js';
import { allianceOf } from './holds.js';
import { bushHid } from './bush.js';
import { fx, sound } from './util.js';
import { structureInRange } from './ranged.js';
import { tally } from './othoNet.js';
import { bus } from '../state.js';

const SPEED = 45, AGGRO = 3; // (a bolt's m/s; s a champion's blow on one of the owner's side keeps him the mark)
export const machinesOf = (ti, mk) => (G.wtowers || []).filter(w => w.mk && w.ti === ti && w.hp > 0 && (!mk || w.mk === mk));
// a legal spot for a machine near `at`: on walkable ground, not in water; else stepped back toward him
function spotFor(u, at, range) {
  let dx = at.x - u.x, dz = at.z - u.z; const L = Math.hypot(dx, dz);
  if (L > range) { dx *= range / L; dz *= range / L; }
  for (let k = 1; k >= 0; k -= .125) { const x = u.x + dx * k, z = u.z + dz * k; if (walkable(x, z) && !inRiver(x, z)) return { x, z }; }
  return null;
}
// placed by Otho: `mk` 'sc' (a third replaces the oldest) or 'gb' (one, for `life` s)
export function placeMachine(u, at, d, mk) {
  const p = spotFor(u, at, d.range); if (!p) return false;
  G.wtowers = G.wtowers || []; G.wtN = G.wtN || 0;
  const mine = machinesOf(u.ti, mk); while (mine.length >= (d.max || 1)) { const old = mine.shift(); old.hp = 0; old.gone = true; }
  const w = { id: ++G.wtN, x: p.x, z: p.z, a: G.ALLY[colorOf(u.ti)], ti: u.ti, hp: d.hp, max: d.hp, build: 1, mk, face: u.face, d, until: d.life ? G.T + d.life : 0, shootCd: mk === 'gb' ? .6 : .4, tg: null };
  G.wtowers.push(w); u.atkT = G.T; tally(mk);
  sound('wall', w.x, w.z); fx('fxmsg', { k: mk === 'gb' ? 'fxgb' : 'fxscorp', u, q: `${w.x.toFixed(1)},${w.z.toFixed(1)}` }); fx('netFlush');
  return true;
}
const reachOf = w => w.d.reachM;
// closest enemy first; an enemy champion who just hit a champion of its side takes it over. The ballista: any enemy
// champion in its reach first (the closest), soldiers only when there is none (OTHO9, Arjun 11 Dec)
export function machineTarget(w) {
  let near = null, nd = 1e9, ag = null, ad = 1e9, ch = null, cd = 1e9;
  for (const o of G.units) {
    if (o.dead || o.rest || o.inSafe || !isEnemyTi(o.ti, w.ti) || bushHid(o, w.a)) continue;
    const d = Math.hypot(o.x - w.x, o.z - w.z); if (d > reachOf(w) + (o.r || 0)) continue;
    if (o.leader && G.T - (o.champHitT ?? -99) < AGGRO && o.champHitA === w.a && d < ad) { ad = d; ag = o; }
    if (o.leader && d < cd) { cd = d; ch = o; }
    if (d < nd) { nd = d; near = o; }
  }
  return w.mk === 'gb' ? (ch || near) : (ag || near);
}
// one bolt from the machine at man e: the owner's blow (kill credit), `dmg` flat; the ballista's goes through shields
function bolt(w, e, dmg) {
  if (w.mk === 'gb') return pierceBolt(w, e);
  const owner = G.teams[w.ti] && G.teams[w.ti].leader, y = groundY(w.x, w.z) + (w.mk === 'gb' ? 2.2 : 1.3), d = Math.hypot(e.x - w.x, e.z - w.z);
  const a = makeArrow({ id: ++G.arrowN, x0: w.x, y0: y, z0: w.z, x1: e.x, z1: e.z, y1: groundY(e.x, e.z) + 1.1, dur: .08 + d / SPEED, peak: Math.min(1, d * .03), ti: w.ti, t: 0,
    shooter: owner && !owner.dead ? owner : { x: w.x, z: w.z, ti: w.ti, tower: true, dmg }, champ: true, jd: dmg, tg: e, obolt: true, mach: w.mk, bolt: w.mk === 'gb' });
  G.arrows.push(a); w.face = Math.atan2(e.x - w.x, e.z - w.z);
  if (w.mk === 'gb') { bus.emit('boltShot', a); fx('fxmsg', { k: 'fxgbshot', u: owner || e, q: `${w.x.toFixed(1)},${w.z.toFixed(1)}` }); } else sound('bow', w.x, w.z);
}
// the ballista's bolt (OTHO9): shot at where the mark stands now (no homing: a champion who keeps moving can make
// it miss), on through the line to its full reach; everyone on its path takes it once: `champ` or `soldier`
function pierceBolt(w, e) {
  const owner = G.teams[w.ti] && G.teams[w.ti].leader, y = groundY(w.x, w.z) + 2.2, D = w.d;
  const dx = e.x - w.x, dz = e.z - w.z, L = Math.hypot(dx, dz) || 1, far = reachOf(w) + 2, x1 = w.x + dx / L * far, z1 = w.z + dz / L * far;
  const a = makeArrow({ id: ++G.arrowN, x0: w.x, y0: y, z0: w.z, x1, z1, y1: groundY(x1, z1) + 1.1, dur: far / SPEED, peak: 0, ti: w.ti, t: 0,
    shooter: owner && !owner.dead ? owner : { x: w.x, z: w.z, ti: w.ti, tower: true, dmg: D.champ }, champ: true, jd: D.champ, obolt: true, mach: 'gb', bolt: true,
    pierce: { champ: D.champ, soldier: D.soldier, hit: new Set() } });
  G.arrows.push(a); w.face = Math.atan2(dx, dz);
  bus.emit('boltShot', a); fx('fxmsg', { k: 'fxgbshot', u: owner || e, q: `${w.x.toFixed(1)},${w.z.toFixed(1)}` });
}
// a building in its reach (no man): a gate, a palisade, a watchtower or machine, the chest, a nexus: its structure blow
function bldShot(w) {
  const me = { x: w.x, z: w.z, ti: w.ti, r: .8, reach: 1, dmg: w.mk === 'gb' ? w.d.bld : w.d.dmg, leader: false, tower: true, mach: true };
  const t = structureInRange(me, reachOf(w)); if (!t) return false;
  const y = groundY(w.x, w.z) + 1.5, d = Math.hypot(t.x - w.x, t.z - w.z);
  G.arrows.push(makeArrow({ id: ++G.arrowN, x0: w.x, y0: y, z0: w.z, x1: t.x, z1: t.z, y1: groundY(t.x, t.z) + 1.4, dur: .08 + d / SPEED, peak: Math.min(1, d * .03), ti: w.ti, t: 0,
    shooter: me, champ: true, bld: t.bld, obolt: true, mach: w.mk, bolt: w.mk === 'gb' }));
  w.face = Math.atan2(t.x - w.x, t.z - w.z); sound('bow', w.x, w.z); return true;
}
// each step (host and solo), from otho.js: aim, shoot, run out of time
export function machineStep(w, dt) {
  if (w.until && G.T >= w.until) { w.hp = 0; w.gone = true; return; }
  if (G.role === 'client' || w.hp <= 0) return;
  w.shootCd -= dt; if (w.shootCd > 0) return;
  const e = machineTarget(w);
  if (e) { const D = w.d, dmg = w.mk === 'gb' ? (e.leader ? D.champ : D.soldier) : D.dmg; bolt(w, e, dmg); w.shootCd = D.every; w.tg = e.id; return; }
  if (bldShot(w)) { w.shootCd = w.d.every; return; }
  w.shootCd = .25;
}
// (for the AI and tests) the machines of Otho's army that are hurt
export const hurtMachines = ti => machinesOf(ti).filter(w => w.hp > 0 && w.hp < w.max);
