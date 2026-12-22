// SMOOTH1: when a soldier next decides. Returns the time since he last did (his step), or 0 for "not yet": his
// velocity carries him on meanwhile. Near a fight 30 times a second, idle and far from every player 12.
import { G } from '../state.js';
import { PACE } from '../../config/smooth.js';

let men = [];
export function cadenceTick() { men.length = 0; for (const s of G.teams) { const L = s.leader; if (L && L.human && !L.dead) men.push(L); } }
function far(u) {
  if (u.fd < PACE.foe) return false;
  for (const L of men) if (Math.abs(L.x - u.x) < PACE.man && Math.abs(L.z - u.z) < PACE.man) return false;
  return true;
}
export function thinkStep(u, dt) {
  const t = u._tk = (u._tk ?? (u.id % 4) * .008) + dt;
  if (t < (far(u) ? PACE.thinkFar : PACE.think) - .002) return 0;
  u._tk = 0; return Math.min(t, .12);
}
