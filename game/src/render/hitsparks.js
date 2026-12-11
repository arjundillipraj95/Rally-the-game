// HIT1 (Arjun 11 Dec): a champion's blows throw streaks of hot sparks, a little better than plain dots: each is a short
// line along its way (white-hot, gold or orange), with a soft glow at its head, falling with gravity and bouncing once off
// the ground; a tiny bright flash marks the contact. Drawn on the 2D layer (render/overlay.js) like the other particles, additively.
// Whose blows: FEEL.sparks.who (Titus first). Every number is in FEEL.sparks (config.js). One pool, nothing allocated per hit.
import { FEEL } from '../config.js';
import { groundY, rnd } from '../core/world.js';
import { champOf } from '../champions/index.js';
import { quality } from './quality.js';

const pool = [], spare = [], flashes = [];
const COLS = ['#fffaf0', '#fff6dc', '#ffe08a', '#ffbe4a', '#ff9a2a']; // (more white-hot: orange alone is lost on the red road) // white-hot to orange
export const sparkStats = { made: 0, flashes: 0 };
if (import.meta.env.DEV) window.__hitsparks = sparkStats; // (tests)

// d: { x, y, z, hit (a FEEL.sparks kind), by (the striker's team index), ang (the blow's way: atan2(dx, dz)) }
export function hitSparks(d) {
  const P = FEEL.sparks, ch = d.by != null ? champOf(d.by) : null, K = P[d.hit];
  if (!ch || !K || !P.who.includes(ch.id)) return false;
  const room = Math.max(0, quality.cfg.particles - pool.length), n = Math.min(K.n, room);
  for (let i = 0; i < n; i++) {
    const s = spare.pop() || {}, th = d.ang + rnd(-K.fan, K.fan), tracer = i % 5 === 0, sp = rnd(K.speed[0], K.speed[1]) * (tracer ? 1.5 : 1);
    s.x = d.x; s.y = d.y; s.z = d.z; s.vx = Math.sin(th) * sp; s.vz = Math.cos(th) * sp; s.vy = rnd(K.up[0], K.up[1]) * (tracer ? 1.2 : 1);
    s.max = s.life = rnd(K.life[0], K.life[1]) * (tracer ? 1.5 : 1); s.s = rnd(K.size[0], K.size[1]) * (tracer ? .8 : 1);
    s.c = COLS[(Math.random() * COLS.length) | 0]; s.b = false; pool.push(s); sparkStats.made++;
  }
  if (flashes.length < 6) { flashes.push({ x: d.x, y: d.y, z: d.z, t: 0, dur: K.flashT, r: K.flash }); sparkStats.flashes++; }
  return true;
}

export function hitSparksTick(dt) {
  const P = FEEL.sparks; let n = 0;
  for (let i = 0; i < pool.length; i++) {
    const s = pool[i]; s.life -= dt; if (s.life <= 0) { spare.push(s); continue; }
    s.vy -= P.grav * dt; const k = Math.max(0, 1 - P.drag * dt); s.vx *= k; s.vz *= k;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    const gy = groundY(s.x, s.z) + .04;
    if (s.y < gy) { if (!s.b && s.vy < 0) { s.y = gy; s.vy = -s.vy * P.bounce; s.vx *= .6; s.vz *= .6; s.b = true; } else { spare.push(s); continue; } }
    pool[n++] = s;
  }
  pool.length = n;
  for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt; if (flashes[i].t >= flashes[i].dur) flashes.splice(i, 1); }
}

export function clearHitSparks() { while (pool.length) spare.push(pool.pop()); flashes.length = 0; }

// the 2D layer (render/overlay.js): proj(x, y, z) -> [px, py, ok]; cam: the camera, for how far away each one is
export function drawHitSparks(ctx, proj, cam) {
  if (!pool.length && !flashes.length) return;
  const T = FEEL.sparks.tail, cp = cam.position;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const f of flashes) {
    const [sx, sy, ok] = proj(f.x, f.y, f.z); if (!ok) continue;
    const d = Math.hypot(f.x - cp.x, f.y - cp.y, f.z - cp.z), r = f.r * Math.min(2.4, Math.max(.35, 14 / d)) * (.55 + .45 * (1 - f.t / f.dur));
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, 'rgba(255,250,225,.95)'); g.addColorStop(.35, 'rgba(255,205,110,.55)'); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.globalAlpha = 1 - f.t / f.dur * .6; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of pool) {
    const [sx, sy, ok] = proj(s.x, s.y, s.z); if (!ok) continue;
    const [tx, ty] = proj(s.x - s.vx * T, s.y - s.vy * T, s.z - s.vz * T);
    const d = Math.hypot(s.x - cp.x, s.y - cp.y, s.z - cp.z), k = Math.min(2.2, Math.max(.35, 14 / d)), a = Math.min(1, s.life / (s.max * .45));
    ctx.strokeStyle = s.c; ctx.globalAlpha = a; ctx.lineWidth = Math.max(1, s.s * k); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(sx, sy); ctx.stroke();
    ctx.fillStyle = s.c; ctx.globalAlpha = a * .4; ctx.beginPath(); ctx.arc(sx, sy, Math.max(2, s.s * k * 1.7), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
