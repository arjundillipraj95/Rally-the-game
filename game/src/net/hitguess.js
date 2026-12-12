// HIT3 (Arjun 12 Dec: every phone sees the same hits): a joined phone learns of a blow only as a drop in health in
// the host's snapshot, without who struck it. This finds the enemy champion who most likely did, so the hit can
// land with his look (render/hitfx.js) instead of the old dots: a melee champion mid-swing within his reach, or a
// ranged one facing the man within his range. Null when no champion fits (a soldier's blow: the plain hit).
import { G, isEnemyTi } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { champReach } from '../champions/stats.js';
import { angDiff } from '../core/world.js';

const RANGED = { devi: 'arrow', otho: 'bolt' };
export function guessHit(u, blocked) {
  let best = null, bd = 1e9;
  for (const c of G.units) {
    if (c.dead || !c.leader || !isEnemyTi(c.ti, u.ti)) continue;
    const P = champOf(c.ti); if (!P) continue;
    const d = Math.hypot(c.x - u.x, c.z - u.z), ang = Math.atan2(u.x - c.x, u.z - c.z), ranged = RANGED[P.id];
    const ok = ranged && !c.mounted ? d <= Math.max(champReach(c.ti) || 0, 12) + 2 && Math.abs(angDiff(c.face, ang)) < .35
      : c.swing > 0 && d <= (u.r || .5) + (c.r || .6) + (champReach(c.ti) || 1.5) + 1.2;
    if (ok && d < bd) { bd = d; best = { c, ang, kind: blocked ? 'clang' : ranged && !c.mounted ? ranged : c.swingKind === 6 ? 'bash' : 'slash' }; }
  }
  return best && { hit: best.kind, by: best.c.ti, ang: best.ang };
}
