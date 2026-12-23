// HIT4 (Arjun 23 Dec) a champion knocked back slides there over BODYHIT.slide s instead of being put there in one frame:
// the same place, reached fast first and slower at the end. The path was walked by the rules already (ram.js), so nothing
// is in the way. Only the host moves him; every phone sees him travel. He is stunned for longer than it takes.
import { BODYHIT } from '../../config/bodyhit.js';
import { groundY } from '../world.js';

export function drag(o, x, z) { o.drag = { x0: o.x, z0: o.z, x, z, t: 0 }; o.vx = o.vz = 0; }
const ease = k => 1 - Math.pow(1 - k, 2.4);
export function dragStep(u, dt) {
  const D = u.drag; if (!D) return;
  if (u.dead || u.mounted || u.eagle || u.ram || u.pounce || u.execT > 0) { u.drag = null; return; }
  const k0 = ease(Math.min(1, D.t / BODYHIT.slide)), k1 = ease(Math.min(1, (D.t += dt) / BODYHIT.slide)), px = D.x0 + (D.x - D.x0) * k0, pz = D.z0 + (D.z - D.z0) * k0;
  if (Math.hypot(u.x - px, u.z - pz) > 1.5) { u.drag = null; return; } // (something else has moved him: a fall, a rescue)
  u.x += (D.x - D.x0) * (k1 - k0); u.z += (D.z - D.z0) * (k1 - k0); u.y = groundY(u.x, u.z); u.vx = u.vz = 0;
  if (D.t >= BODYHIT.slide) u.drag = null;
}
