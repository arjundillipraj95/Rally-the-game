// RIDER1 check: a mount run into a champion doesn't shove him; steady after a ride-by; the side grab (side only, the
// gallop needs the beat, a Raider needs the beat) on letting Attack go; the tackle. node store/r_RIDER1.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const out = {}, out0 = out; const { G } = window.__fb, st = await import('/src/core/state.js'), army = await import('/src/core/sim/army.js'), PD = await import('/src/core/sim/pulldown.js'), GD = await import('/src/core/sim/guard.js'), { PULL } = await import('/src/config.js');
  const p = G.player; for (const t of G.teams) if (t) t.thinkT = 1e9;
  const C = await import('/src/champions/index.js'); const foes = [1, 2, 3].map(k => (p.ti + k) % 4).filter(t => st.isEnemyTi(p.ti, t)).sort((a, b) => (C.champOf(a).cls === 'raider') - (C.champOf(b).cls === 'raider')), A = G.teams[foes[0]].leader, B = G.teams[foes[1]].leader; out0.cls = C.champOf(foes[0]).cls;
  const ride = (o, x, z, vx, vz) => { if (!o.mounted) { const h = { id: ++G.horseN, x, z, face: 0, state: 'coming', rider: o, t: 0, spd: 0, ti: o.ti, fall: 1 }; G.horses.push(h); army.mountUp(o, h); } o.dead = false; o.hp = o.max; o.stun = 0; o.x = x; o.z = z; o.vx = vx; o.vz = vz; o.face = Math.atan2(vx, vz); o.thinkT = 1e9; };
  // 1 the bump: a rider at a gallop straight into him
  if (p.mounted) army.dismount(p, false); p.hp = p.max; const x0 = p.x, z0 = p.z, hp0 = p.hp;
  ride(A, p.x - 3, p.z, 11, 0); for (let i = 0; i < 12; i++) { A.vx = 11; A.vz = 0; window.__fb.step(1, 1 / 30); }
  out.bump = { moved: Math.hypot(p.x - x0, p.z - z0), lost: hp0 - p.hp };
  // 2 steady: two ride-by blows in a row
  p.x = x0; p.z = z0; p.hp = p.max; p.steadyT = 0; p.stun = 0; ride(A, p.x - 1.2, p.z + .8, 9, 0);
  GD.rideStrike(A, p, 'good'); const st1 = p.stun; p.stun = 0; GD.rideStrike(A, p, 'good'); out.steady = { first: st1, second: p.stun, steadyT: p.steadyT - G.T };
  // 3 the side grab: a slow rider by your side, let go on the beat
  const grab = (o, side, v, off) => { p.x = x0; p.z = z0; p.stun = 0; p.cd = 0; p.mounted = false; ride(o, p.x - v * (PULL.lead + off), p.z + side, v, 0); return PD.tryPull(p) && !o.mounted; };
  out.sideSlow = grab(A, 1.4, 5, 0);
  out.sideSlowGood = grab(A, 1.4, 5, .25);
  out.front = grab(A, .1, 5, 0);
  out.gallopGood = grab(A, 1.4, 10, .25);
  out.gallopPerfect = grab(A, 1.4, 10, .02);
  // 4 the tackle: ride alongside an enemy rider and let go
  ride(p, x0, z0, 8, 0); ride(B, x0, z0 + 2, 8.5, 0); p.cd = 0; p.stun = 0;
  out.tackle = PD.tryTackle(p) && !p.mounted && !B.mounted; out.tStun = [p.stun, B.stun];
  return out;
});
ok(r.bump.moved < .5 && r.bump.lost === 0, `a mount run into him doesn't shove or trample him (moved ${r.bump.moved.toFixed(2)} m, lost ${r.bump.lost})`);
ok(r.steady.first > 0 && r.steady.second < .01 && r.steady.steadyT > 1, `steady after a ride-by: the second blow doesn't stagger (${JSON.stringify(r.steady)})`);
ok(r.sideSlow, 'grab: a slow rider at your side, let go on the beat: pulled down');
ok(r.sideSlowGood, 'grab: a slow rider, near the beat: pulled down (a fair window)');
ok(!r.front, 'grab: from in front: no grab');
ok(!r.gallopGood, 'grab: at a gallop, near the beat: no grab');
ok(r.gallopPerfect, 'grab: at a gallop, on the beat: pulled down');
ok(r.tackle && r.tStun[0] < r.tStun[1], `tackle: both down, the tackler up first (${r.tStun.map(v => v.toFixed(2))})`);
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
