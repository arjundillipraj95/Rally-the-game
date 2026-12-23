// Battle rules: ARMY3 Titus's Volley Drill (card ARMY3; numbers on his page, tiers.arch `volley`). Every `every` s, when `min`
// or more of his archers have men in range and `foes` or more enemy soldiers stand together, they hold their next arrow
// `hold` s, bows to the sky, and loose together at that spot. Enemy soldiers within `r` m of where it comes down stop `pin` s
// behind their shields (u.pinT; step.js), the same man not again for `free` s. Host and solo; looks: render/army3fx.js.
import { G, isEnemyTi } from '../state.js';
import { champOf } from '../../champions/index.js';
import { archTier, bowRange, orderOf } from './army.js';
import { eachNear, gridOk } from './melee.js';
import { makeArrow } from './missiles.js';
import { shields, coverOf } from './scutum.js';
import { coverX } from './testudo.js';
import { groundY, rnd } from '../world.js';
import { fx } from './util.js';

export const drillOf = ti => { const T = champOf(ti).tiers, r = T && T.arch && T.arch[archTier(ti)]; return (r && r.volley) || null; };
const FOOT = new Set(['foot', 'sword', 'arch', 'thrower', 'ram']);
// a man who can be stopped at all (x, z: where the arrows come from)
export const canPin = (o, x, z) => !o.dead && !o.leader && !o.rest && FOOT.has(o.kind) && !o.mounted && !o.mega && !o.merging && !o.testudo && !o.svin && !o.svinRun && !(o.marchT > 0) && !(o.downT > G.T) && !o.duelId
  && !(shields.length && x != null && coverOf(o, x, z)) && !(x != null && coverX(o, x, z) < 1);
const archers = (ti, V) => G.units.filter(u => u.ti === ti && !u.dead && !u.neutral && u.kind === 'arch' && !(u.stun > 0) && !(u.pinT > G.T) && !u.testudo && !u.routing && !(u.marchT > 0) && u.foe && !u.foe.dead && u.fd > 5.5 && u.fd <= bowRange(u, u.foe));
const together = (ti, x, z, r) => { let n = 0; eachNear(x, z, r, o => { if (isEnemyTi(o.ti, ti) && canPin(o) && Math.hypot(o.x - x, o.z - z) < r) n++; }); return n; };

export function drillTick() {
  if (G.role === 'client' || !gridOk()) return;
  G.teams.forEach((s, ti) => {
    if (!s || !s.active) return; const D = s.drill;
    if (D && D.land && G.T >= D.land.T) { comeDown(ti, D); D.land = null; }
    const V = drillOf(ti); if (!V) return;
    if (!D) { s.drill = { next: G.T + 2, at: 0, land: null }; return; }
    if (D.at) { if (G.T < D.at) hold(D); else loose(ti, D, V); return; }
    if (G.T >= D.next && !ready(ti, D, V)) D.next = G.T + .5;
  });
}
function ready(ti, D, V) {
  const ord = orderOf(ti); if (ord === 'shieldwall' || ord === 'focus') return false;
  const men = archers(ti, V); if (men.length < V.min) return false;
  let best = null, bn = V.foes - 1;
  for (const f of new Set(men.map(u => u.foe))) { if (!canPin(f)) continue; const n = together(ti, f.x, f.z, V.r); if (n > bn) { bn = n; best = f; } }
  if (!best) return false;
  const go = men.filter(u => Math.hypot(u.x - best.x, u.z - best.z) <= bowRange(u, best) * 1.05); if (go.length < V.min) return false;
  let mx = 0, mz = 0, k = 0; eachNear(best.x, best.z, V.r, o => { if (isEnemyTi(o.ti, ti) && canPin(o) && Math.hypot(o.x - best.x, o.z - best.z) < V.r) { mx += o.x - best.x; mz += o.z - best.z; k++; } }); // (the middle of them, not the man himself)
  D.at = G.T + V.hold; D.tg = best; D.ox = mx / k; D.oz = mz / k; D.x = best.x + D.ox; D.z = best.z + D.oz; D.men = go;
  fx('fxmsg', { k: 'fxdrill', u: go[0], q: Math.round(V.hold * 100) + '.' + go.map(u => u.id).join('.') }); return true;
}
function hold(D) { if (!D.tg.dead) { D.x = D.tg.x + D.ox; D.z = D.tg.z + D.oz; } for (const u of D.men) { u.shootCd = Math.max(u.shootCd, D.at - G.T + .05); u.drawAt = 0; } }
function loose(ti, D, V) {
  const t = D.tg, men = D.men.filter(u => !u.dead && !(u.stun > 0) && !(u.pinT > G.T) && !u.testudo && Math.hypot(u.x - D.x, u.z - D.z) <= bowRange(u, { x: D.x, z: D.z }) * 1.15);
  D.at = 0; D.men = null; D.tg = null; D.next = G.T + V.every - V.hold; if (men.length < 2) return;
  const x = D.x + (t.dead ? 0 : t.vx * V.fly * .6), z = D.z + (t.dead ? 0 : t.vz * V.fly * .6);
  for (const u of men) {
    const a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * V.spread, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r;
    u.face = Math.atan2(x - u.x, z - u.z); u.atkT = G.T; u.swing = .38; u.shootCd = u.shootBase * rnd(.85, 1.2);
    G.arrows.push(makeArrow({ id: ++G.arrowN, x0: u.x, y0: (u.y || 0) + 1.8, z0: u.z, x1: X, z1: Z, y1: groundY(X, Z) + 1.1, dur: V.fly + rnd(-.04, .06), peak: V.peak, ti, t: 0, shooter: u, drill: true }));
  }
  D.land = { x, z, T: G.T + V.fly, from: { x: men.reduce((s, u) => s + u.x, 0) / men.length, z: men.reduce((s, u) => s + u.z, 0) / men.length }, by: men[0], V };
  fx('fxmsg', { k: 'fxdrillgo', u: men[0], q: `${x.toFixed(1)},${z.toFixed(1)},${V.fly},${V.r}` }); fx('netFlush');
}
function comeDown(ti, D) {
  const { x, z, from, by, V } = D.land, hit = [];
  eachNear(x, z, V.r, o => { if (isEnemyTi(o.ti, ti) && !(o.pinFree > G.T) && Math.hypot(o.x - x, o.z - z) < V.r && canPin(o, from.x, from.z)) hit.push(o); });
  for (const o of hit) { o.pinT = G.T + V.pin; o.pinFree = o.pinT + V.free; o.windup = 0; o.glint = false; }
  if (hit.length) fx('fxmsg', { k: 'fxduck', u: by, q: Math.round(V.pin * 100) + '.' + hit.map(o => o.id).join('.') });
}
