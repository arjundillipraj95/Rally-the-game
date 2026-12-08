// (NET3, P0.8 fair timing, Arjun 8 Dec) a joined player sees everyone a moment in the past (his ping on the way to the
// host, plus the drawing delay). So the host keeps every unit's last FAIR.keepS s of positions, and judges that
// player's blow at a target where it was on his screen: up to FAIR.maxMs back. A blow that reaches the target now
// still lands as before; one that reached it on his screen lands too. The host only.
import { G } from '../state.js';
import { FAIR } from '../../config.js';

const hist = new WeakMap(), lag = {};
let lastT = -1;
// the host, each joined phone's measured ping (ms): how far back its player's screen is
export function setLag(ti, pingMs) { lag[ti] = Math.min(FAIR.maxMs, Math.max(0, (pingMs || 0) / 2 + FAIR.drawMs)); }
export const lagOf = u => (u && u.remote && G.role === 'host' ? (lag[u.ti] || 0) / 1000 : 0);
// every step on the host: where everyone is now
export function recordTick() {
  if (G.role !== 'host' || G.T === lastT) return; lastT = G.T;
  for (const o of G.units) {
    if (o.dead) continue; let a = hist.get(o); if (!a) { a = []; hist.set(o, a); }
    a.push(G.T, o.x, o.z); while (a.length > 6 && G.T - a[0] > FAIR.keepS) a.splice(0, 3);
  }
}
// where o was at time T (between the two records round it), else where it is
export function posAt(o, T) {
  const a = hist.get(o); if (!a || a.length < 3) return o;
  for (let i = a.length - 3; i >= 0; i -= 3) if (a[i] <= T) {
    if (i + 3 >= a.length) return { x: a[i + 1], z: a[i + 2] };
    const k = (T - a[i]) / Math.max(1e-6, a[i + 3] - a[i]); return { x: a[i + 1] + (a[i + 4] - a[i + 1]) * k, z: a[i + 2] + (a[i + 5] - a[i + 2]) * k };
  }
  return { x: a[1], z: a[2] };
}
// did u's blow reach o within R, now or where o was on u's screen?
export function reached(u, o, R) {
  if (Math.hypot(o.x - u.x, o.z - u.z) <= R) return true;
  const b = lagOf(u); if (!b) return false;
  const p = posAt(o, G.T - b); return Math.hypot(p.x - u.x, p.z - u.z) <= R;
}
