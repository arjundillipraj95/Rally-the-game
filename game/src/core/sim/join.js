// Battle rules: JOIN1 your soldiers join your fight (card JOIN1; config/join.js). A champion's hit on an enemy champion
// (turret.js champHit, which every one of them passes through) marks him for that champion's army for JOIN.sec; joinTick
// picks the nearest JOIN.max men who may go and sets u.join; soldier.js has them go for him. Host and solo.
import { G } from '../state.js';
import { JOIN } from '../../config/join.js';
import { orderOf, bowRange } from './army.js';
import { hiddenFrom } from './bush.js';
import { fx } from './util.js';

export function joinHit(a, b) {
  if (G.role === 'client' || a.duelId || b.duelId) return;
  const s = G.teams[a.ti]; if (!s) return; const J = s.join;
  if (J && J.u === b) { J.until = G.T + JOIN.sec; J.hitT = G.T; return; }
  if (J && G.T < J.until && !J.u.dead && G.T - J.hitT < JOIN.hold) return;
  s.join = { u: b, until: G.T + JOIN.sec, hitT: G.T };
}
// the damage champions take, by who dealt it (the matches' balance check reads it; admin numbers like G.deaths)
export function joinHurt(a, b, dmg) {
  if (!b.leader || !a || !(dmg > 0)) return; const H = G.hurtBy || (G.hurtBy = { champ: 0, men: 0, join: 0, other: 0 });
  H[a.leader ? 'champ' : a.neutral || a.tower || !a.kind ? 'other' : a.join === b ? 'join' : 'men'] += dmg;
}
const may = u => !u.dead && !u.leader && !u.neutral && (u.kind === 'foot' || u.kind === 'sword' || u.kind === 'arch') && !u.mounted && !u.mega && !u.merging && !u.testudo && !u.svin && !u.svinRun && !u.guardOf && !u.repTg && !(u.marchT > 0);
let had = false; const was = new Set(), n = new Map();
export function joinTick() {
  if (G.role === 'client' || (!had && !G.teams.some(s => s && s.join))) return;
  was.clear(); n.clear(); had = false;
  for (const u of G.units) if (u.join) { was.add(u); u.join = null; }
  G.teams.forEach((s, ti) => {
    const J = s && s.join; if (!J) return;
    const L = s.leader, t = J.u, ord = L && !L.dead ? orderOf(ti) : '';
    if (G.T >= J.until || t.dead || t.duelId || t.inSafe || !L || L.dead || L.duelId || L.scutum || s.routT > 0 || (ord !== 'follow' && ord !== 'charge') || (s.mine && s.mine.id === t.id && G.T < s.mine.until)) { s.join = null; return; }
    had = true; const free = JOIN.max - (n.get(t) || 0); if (free <= 0) return;
    const C = [];
    for (const u of G.units) {
      if (u.ti !== ti || !may(u)) continue; const k = was.has(u) ? JOIN.keep : 0; if (!k && (u.stun > 0 || u.pinT > G.T)) continue; // (one already at it who takes a knock is still in)
      if (Math.hypot(u.x - L.x, u.z - L.z) > JOIN.r + k) continue;
      const d = Math.hypot(u.x - t.x, u.z - t.z); if (d > (u.kind === 'arch' ? bowRange(u, t) : JOIN.reach + k)) continue;
      if (G.bushOcc && hiddenFrom(t, u)) continue;
      C.push([d - (k ? 4 : 0), u]);
    }
    if (!C.length) return;
    C.sort((a, b) => a[0] - b[0]); C.length = Math.min(C.length, free); n.set(t, (n.get(t) || 0) + C.length);
    for (const [, u] of C) { u.join = t; u.foe = t; u.fd = Math.hypot(u.x - t.x, u.z - t.z); if (!was.has(u)) u.joinRun = G.T + JOIN.run[1]; }
    if (!J.cued && !(G.T - (s.joinCueT ?? -99) < JOIN.cue)) { J.cued = true; s.joinCueT = G.T; fx('fxmsg', { k: 'fxjoin', u: L, a: t, q: C.map(c => c[1].id).join('.') }); }
  });
}
