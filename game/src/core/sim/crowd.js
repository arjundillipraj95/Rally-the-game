// CROWD1 (Arjun 12 Dec): a champion in a crowd. Soldiers hurt him half as much (crowdX) and at most CROWD.swing of
// them strike him at once, the nearest, those already in keeping their place (crowdWaits). Everything else is unchanged.
import { G } from '../state.js';
import { UNITS, CROWD } from '../../config.js';

const ring = new Map(); // champion -> the soldiers with a place at him (rebuilt every tick, not part of G)
const melee = u => !u.dead && !u.leader && u.kind !== 'arch' && u.kind !== 'thrower';

export function crowdTick() {
  ring.clear();
  const by = new Map();
  for (const u of G.units) {
    const f = u.foe;
    if (!melee(u) || !f || !f.leader || f.dead) continue;
    (by.get(f) || by.set(f, []).get(f)).push(u);
  }
  for (const [c, l] of by) {
    const key = u => u.fd - (u.crowdAt === c ? CROWD.keep : 0);
    l.sort((a, b) => key(a) - key(b));
    const set = new Set(l.slice(0, CROWD.swing));
    for (const u of l) u.crowdAt = set.has(u) ? c : null;
    ring.set(c, set);
  }
}
// true: this soldier has no place at that champion this tick (he waits)
export function crowdWaits(u, foe) {
  if (!foe || !foe.leader || !melee(u)) return false;
  const set = ring.get(foe);
  return !!set && !set.has(u);
}
// the damage factor between two units for what is not a special (extra.fixed, ult): champion on soldier, soldier on champion
export function crowdX(a, b, extra) {
  if (b.kind === 'hound') return 1; // (HOUND1: its own rule, hound.js houndX)
  if (extra && (extra.fixed != null || extra.ult)) return 1;
  if (a.leader && !b.leader) return UNITS.vsMen;
  if (!a.leader && b.leader && !a.mega) return UNITS.menOnChamp;
  return 1;
}
