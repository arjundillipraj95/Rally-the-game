// (BOSSART) a boss's blow on a champion's own body, on every phone (the rules say who and by what: 'fxbeast'), and what those
// near it feel: the rest of the sound dips before a heavy one, the world holds a beat for the one hit, the ground keeps a
// mark. Numbers: config/bodyhit.js `beast`, `floored`, `bowled`. Looks only.
import { BODYHIT as K } from '../config/bodyhit.js';
import { bus, G } from '../core/state.js';
import { buzz, hush } from '../ui/audio.js';
import { bodyHit, bodyHitStats } from './bodyhit.js';
import { cam } from './camera.js';
import { hurtEdge } from './feel.js';
import { reel } from './soldiers.js';

const B = K.beast, HOW = { pounce: 'floored', charge: 'bowled' }; let froze = -9;
export const beastStats = { bite: 0, pounce: 0, charge: 0 }; // (tests)
const hold = s => { if (G.T - froze < B.again && G.T >= froze) return; froze = G.T; bus.emit('hitstop', s); bodyHitStats.freezes++; };
bus.on('fxmsg', e => {
  if (e.k !== 'fxbeast' || !e.u || e.u.dead) return; const u = e.u, a = e.a, from = a ? Math.atan2(a.x - u.x, a.z - u.z) : u.face; if (e.q in beastStats) beastStats[e.q]++;
  if (HOW[e.q]) { bodyHit(u, a, HOW[e.q], from + Math.PI); if (u === G.player) hold(B.freeze); return; }
  reel(u, from, B.rock); if (u === G.player) { hurtEdge(from, B.edge); buzz(B.buzz); }
});
export const nearBeast = (b, d = B.near) => { const p = G.player; return !!p && Math.hypot(p.x - b.x, p.z - b.z) < d; };
// something heavy lands at b, for those near: how: shake, drop (m: the camera falls with it)
export function thump(b, shake, drop = 0) { if (!nearBeast(b)) return; hush(K.hush.pre, K.hush.to, K.hush.back); cam.shake = Math.max(cam.shake, shake); if (drop) cam.ky = -drop; }
// the last blow of all: the world holds for everyone in the arena
export function lastBlow() { const p = G.player, ar = G.layout.arena; if (p && ar && Math.hypot(p.x, p.z) < ar.r + 2) bus.emit('hitstop', B.last); }
