// Battle rules: ARMY3 Otho's Oak Frame (card ARMY3; numbers on his page, tiers.foot `rise`): the first time an Autootho falls it
// lies `lie` s, then gets to its feet in `up` s with `hp` of its health. Until it stands nobody can hit it, pick it or finish
// it, and the fall counts for nobody. score.js die asks first. Host and solo; looks: render/army3fx.js.
import { G } from '../state.js';
import { champOf } from '../../champions/index.js';
import { fx, sound } from './util.js';

export function riseOf(u) { if (!u.auto || u.neutral) return null; const T = champOf(u.ti).tiers, r = T && T.foot && T.foot[u.tier | 0]; return (r && r.rise) || null; }
export const isDown = u => u.downT > G.T;
// true: he doesn't die now (he goes down to get up again, or he is down already)
export function staysDown(u, ang) {
  if (u.dead || !u.auto) return false;
  const R = riseOf(u); if (!R || u.mega || u.megaPlan || u.merging || u.flood || u.cause === 'chasm') return false;
  if (isDown(u)) { u.hp = u.max * R.hp; return true; }
  if (u.rose) return false;
  u.rose = true; u.cause = null; u.howBy = null; u.hp = u.max * R.hp; const t = R.lie + R.up; u.downT = G.T + t; u.stun = t; u.iframeT = Math.max(u.iframeT || 0, t);
  u.swing = 0; u.pending = null; u.windup = 0; u.aim = false; u.guardUp = false; u.blockT = 0; u.vx = Math.sin(ang) * 1.4; u.vz = Math.cos(ang) * 1.4;
  sound('thud', u.x, u.z); fx('fxmsg', { k: 'fxautofall', u, q: `${R.lie},${R.up}` }); fx('netFlush');
  return true;
}
