// GATES2: every castle has four gates, all as wide as the lane gate (a rider fits); the pathfinder knows which gates are
// shut for which side, so soldiers and computers walk in through a broken gate instead of hitting a standing one;
// when every gate is shut they still go to the nearest gate (the old way) to break it.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 844, 390, { q: '?crown2=1' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
const r = await page.evaluate(async () => {
  const { G } = window.__fb, f = await import('/src/core/sim/forts.js'), st8 = await import('/src/core/state.js');
  const nav = await import('/src/core/nav.js'), mv = await import('/src/core/sim/move.js');
  const out = {};
  // 1. four gates on every castle; the clear gap between the wall posts either side of each gate
  out.counts = G.layout.cwalls.map(cw => cw.gates.length);
  out.gaps = [];
  for (const cw of G.layout.cwalls) for (let gi = 0; gi < cw.gates.length; gi++) {
    const ga = cw.gates[gi]; let lo = 9, hi = 9;
    for (const o of cw.obs) { if (o.cgate != null) continue; const a = Math.atan2(o.z - cw.z, o.x - cw.x); let d = a - ga; d = Math.atan2(Math.sin(d), Math.cos(d)); if (d > 0) hi = Math.min(hi, d); else lo = Math.min(lo, -d); }
    out.gaps.push((lo + hi) * cw.r - 2 * .9);
  }
  // 2. an enemy-held middle castle, level 1 (every gate shut); a foe outside its lane gate wants its yard
  const me = G.player, myA = G.ALLY[st8.colorOf(me.ti)], foeA = [0, 1, 2, 3].map(c => G.ALLY[c]).find(a => a !== myA);
  const mid = G.holds.findIndex(h => h.mid && h.side !== st8.colorOf(me.ti)), cw = G.layout.cwalls.find(c => c.hid === mid), h = G.holds[mid];
  h.owner = foeA; G.cgates[mid] = f.freshGates(1); f.applyCastleGates();
  const at = (gi, k) => [cw.x + Math.cos(cw.gates[gi]) * (cw.r + k), cw.z + Math.sin(cw.gates[gi]) * (cw.r + k)];
  const nearGate = p => { let b = -1, bd = 1e9; for (let gi = 0; gi < 4; gi++) { const [x, z] = at(gi, 0), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = gi; } } return [b, bd]; };
  const entry = path => { if (!path) return null; for (let i = 1; i < path.length; i++) { const p = path[i], q = path[i - 1]; for (let s = 0; s <= 10; s++) { const x = q[0] + (p[0] - q[0]) * s / 10, z = q[1] + (p[1] - q[1]) * s / 10; if (Math.hypot(x - cw.x, z - cw.z) < cw.r) return nearGate([x, z])[0]; } } return null; };
  const [sx, sz] = at(0, 7), gx = cw.x + Math.cos(cw.gates[0]) * (cw.r - 2.6), gz = cw.z + Math.sin(cw.gates[0]) * (cw.r - 2.6); // (just inside the lane gate, off the keep)
  out.allShutFoe = entry(nav.findPath(sx, sz, gx, gz, 6000, myA)); // (no way round: the old path, to the nearest gate)
  out.ownerPath = entry(nav.findPath(sx, sz, gx, gz, 6000, foeA));
  G.cgates[mid].broken |= 1 << 2; G.cgates[mid].hp[2] = 0; f.applyCastleGates();
  out.brokenFoe = entry(nav.findPath(sx, sz, gx, gz, 6000, myA));
  out.losShut = nav.los(sx, sz, gx, gz, myA); out.losOwner = nav.los(sx, sz, gx, gz, foeA);
  // 3. a soldier of my side walks there for 25 s: does he come in through the broken gate, never touching gate 0?
  const u = { x: sx, z: sz, vx: 0, vz: 0, ti: me.ti, r: .5, spd: 4.2, face: 0 }; let inside = false, minG0 = 99, entered = null;
  for (let k = 0; k < 750 && !inside; k++) { mv.setPathBudget(4); G.T += 1 / 30; mv.go(u, gx, gz, u.spd, 1 / 30); mv.integrate(u, 1 / 30);
    const [g0x, g0z] = at(0, 0); minG0 = Math.min(minG0, Math.hypot(u.x - g0x, u.z - g0z));
    if (Math.hypot(u.x - cw.x, u.z - cw.z) < cw.r - 1.2) { inside = true; entered = nearGate([u.x, u.z])[0]; } }
  out.walk = { inside, minG0, entered };
  // 4. the castle's own side: its gates open for them
  return out; });
ok(r.counts.every(n => n === 4), `every castle has 4 gates (${r.counts.join(' ')})`);
ok(r.gaps.every(g => g > 4.5), `every gateway is wide: clear ${Math.min(...r.gaps).toFixed(1)}–${Math.max(...r.gaps).toFixed(1)} m`);
ok(r.allShutFoe != null, `every gate shut: the foe's path still goes to a gate to break it (gate ${r.allShutFoe})`);
ok(r.ownerPath === 0, `the holders walk straight in through their own lane gate (gate ${r.ownerPath})`);
ok(r.brokenFoe === 2, `with gate 2 broken the foe's path goes in through it (gate ${r.brokenFoe})`);
ok(!r.losShut && r.losOwner, `a straight line through the shut lane gate: blocked for the foe, open for the holders`);
ok(r.walk.inside && r.walk.entered === 2, `a soldier walks in through the broken gate (got in: ${r.walk.inside}, by gate ${r.walk.entered})`);
ok(r.walk.minG0 > 2.5, `and never stands at the shut lane gate (closest ${r.walk.minG0.toFixed(1)} m)`);
ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs[0] : ''));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await browser.close(); process.exit(fails ? 1 : 0);
