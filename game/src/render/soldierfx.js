// (FEEL8, Arjun 8 Dec) soldiers' moments you can read from the camera, drawn from what they're doing (every phone):
// a spearman planting his spear to brace stamps dust at his feet; a swordsman or rider bursting into a charge kicks
// dust behind; Hrolf's axemen's blow lands with a shield shove of dust in front; a rammer's blow on a gate, wall,
// tower or nexus throws splinters and a heavy cloud. (Riders and swordsmen leaning into a charge: render/heroes.js.)
import { G } from '../core/state.js';
import { SOLDFX } from '../config/soldfx.js';
import { champOf } from '../champions/index.js';
import { spark } from './effects.js';
import { groundY } from '../core/world.js';

const seen = new WeakMap();
const fast = u => Math.hypot(u.vx || 0, u.vz || 0);
const front = (u, d) => [u.x + Math.sin(u.face) * d, u.z + Math.cos(u.face) * d];
const axeman = u => { try { return u.kind === 'sword' && champOf(u.ti).id === 'hrolf'; } catch (e) { return false; } };
export const soldierFxStats = { brace: 0, burst: 0, shove: 0, ram: 0 }; // (tests)

export function soldierFx() {
  for (const u of G.units) {
    if (u.dead || u.leader || u.kind === 'captain') continue;
    let s = seen.get(u); if (!s) { s = { br: !!u.bracing, ch: false, sw: u.swing || 0 }; seen.set(u, s); continue; }
    const gy = groundY(u.x, u.z);
    if (u.bracing && !s.br) { spark(u.x, gy + .2, u.z, '#cdbb9a', SOLDFX.braceN); soldierFxStats.brace++; } // (he plants his spear)
    s.br = !!u.bracing;
    if (u.kind === 'sword' || u.kind === 'cav') {
      const v = fast(u), ch = u.charge > 0 || v > (u.kind === 'cav' ? 9 : 6.5); if (v < 2.5) s.slowT = G.T;
      if (ch && !s.ch && (u.charge > 0 || G.T - (s.slowT ?? -9) < .8)) { const [bx, bz] = front(u, -1); spark(bx, gy + .25, bz, '#cdbb9a', u.kind === 'cav' ? 9 : 5); soldierFxStats.burst++; } // (the burst into a charge: from a standstill, not every jog)
      s.ch = ch;
    }
    const sw = u.swing || 0;
    if (sw > s.sw + .05) { // a blow begun
      if (u.kind === 'ram') { const [x, z] = front(u, 1.8); spark(x, gy + 1, z, '#b08a5a', SOLDFX.ramN); spark(x, gy + .4, z, '#cdbb9a', SOLDFX.ramN); soldierFxStats.ram++; }
      else if (axeman(u) && (u.tier | 0) >= 2) { const [x, z] = front(u, 1.1); spark(x, gy + .5, z, '#cdbb9a', SOLDFX.shoveN); soldierFxStats.shove++; }
    }
    s.sw = sw;
  }
}
