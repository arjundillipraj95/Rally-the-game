// FIX16: from anywhere on the mountain a computer champion finds his way to the summit's gate and never sticks on a river
// bank. 160 spots over one quarter's river and ring road, walked on foot. (node store/r_FIX16.mjs)
import { chromium } from 'playwright'; import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await open(b, 320, 180, { q: process.env.Q ?? '?crown2=1' }); await p.evaluate(() => { window.__noRender = true; });
await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 2);
const r = await p.evaluate(async () => { const { G } = window.__fb, W = await import('/src/core/world.js'), N = await import('/src/core/nav.js'), M = await import('/src/core/sim/move.js'), A = await import('/src/core/sim/ai.js'), me = G.teams[G.myTi].leader; me.mounted = false; const bad = []; let n = 0, dry = 0;
  for (let k = 0; k < 160; k++) { const a = .11 + (k % 40) / 40 * Math.PI / 2 + k * .003, r = [62, 78, 92, 118][k % 4]; let x = Math.cos(a) * r, z = Math.sin(a) * r; if (!N.walkable(x, z) || W.deepWater(x, z)) continue; n++; me.x = x; me.z = z; me.nav = null; me.vx = me.vz = 0; let still = 0, lx = x, lz = z, ok = false;
    for (let i = 0; i < 30 * 70; i++) { G.T += 1 / 30; M.setPathBudget(4); const g = A.c2Route(me, { x: 0, z: 0, stop: 5 }); M.go(me, g.x, g.z, 7, 1 / 30, g.stop); M.integrate(me, 1 / 30, me.z); if (Math.hypot(me.x, me.z) < 48) { ok = true; break; } if (i % 60 === 59) { if (Math.hypot(me.x - lx, me.z - lz) < 1.5 && ++still > 2) break; lx = me.x; lz = me.z; } }
    if (!ok) bad.push([x.toFixed(0), z.toFixed(0), 'at', me.x.toFixed(1), me.z.toFixed(1)].join(' ')); }
  return { n, bad }; }); await b.close();
console.log(`${r.bad.length ? 'FAIL' : 'ok  '} ${r.n - r.bad.length} of ${r.n} walks reach the summit's bridge`, r.bad.slice(0, 12)); if (r.bad.length) process.exit(1);
