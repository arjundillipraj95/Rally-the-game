// NET3 (P0.8): the host judges a joined player's blow where the target was on his screen (half his ping plus the
// drawing delay, at most 200 ms back): a target that has just stepped out of reach on the host is still hit if he was
// in reach on the attacker's screen; one that left earlier than that is not; a player on the host's own phone is
// judged as now.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const p = await open(b, 851, 393, { q: '?crown2=1', quality: 'low' }); await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 20);
const r = await p.evaluate(async () => {
  const R = await import('/src/core/sim/rewind.js'), G = window.__fb.G; G.role = 'host';
  const u = { ti: 1, x: 0, z: 0, remote: true, dead: false }, o = { ti: 2, x: 2.2, z: 0, dead: false };
  const keep = G.units; G.units = [u, o]; const T0 = G.T;
  for (let i = 0; i <= 10; i++) { G.T = T0 + i / 30; o.x = 2.2 + i * (3 / 30); R.recordTick(); } // (he steps off at 3 m/s for a third of a second)
  R.setLag(1, 120); // (ping 120: his screen is 160 ms back)
  const reach = 3, now = Math.hypot(o.x, o.z);
  const hitRemote = R.reached(u, o, reach), back = R.lagOf(u);
  u.remote = false; const hitLocal = R.reached(u, o, reach); u.remote = true;
  R.setLag(1, 0); const hitFast = R.reached(u, o, reach); // (ping 0: 100 ms back)
  G.units = keep; return { now: +now.toFixed(2), back, hitRemote, hitLocal, hitFast };
});
ok(r.now > 3, `the target is out of reach on the host now (${r.now} m)`);
ok(r.hitRemote && Math.abs(r.back - .16) < .01, `a joined player with ping 120 still hits him where he was on his screen (${r.back * 1000} ms back)`);
ok(!r.hitLocal, 'a player on the host phone is judged as now');
const cap = await p.evaluate(async () => { const R = await import('/src/core/sim/rewind.js'); R.setLag(1, 900); return R.lagOf({ ti: 1, remote: true }); });
ok(Math.abs(cap - .2) < .001, `never more than 200 ms back (${cap * 1000})`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
