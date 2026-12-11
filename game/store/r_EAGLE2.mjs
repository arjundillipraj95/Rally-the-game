// EAGLE2 (Arjun 11 Dec): an enemy champion caught by Eagle's fall staggers 0.5 s and is shoved about 1.5 m away from the
// landing (was a 0.22 s stun and a long slide). Not a knockdown. Soldiers keep their 1 s down. Thunder Drop unchanged.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 844, 390, { q: '?crown2=1&champ=titus&botchamp=hrolf' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, L = await import('/src/core/sim/levels.js'), sim = await import('/src/core/sim.js'), EG = await import('/src/core/sim/eagle.js');
  G.T = 200; F.step(1); const me = G.myTi, p = G.teams[me].leader, out = {};
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]), E = G.teams[e].leader;
  L.gainXp(me, 2600, 't'); if (p.mounted) sim.dismount(p, false); p.vx = p.vz = 0; p.stun = 0;
  const put = (u, d, s = 0) => { if (u.mounted) sim.dismount(u, false); u.x = p.x + Math.sin(p.face) * d + Math.cos(p.face) * s; u.z = p.z + Math.cos(p.face) * d - Math.sin(p.face) * s; u.vx = u.vz = 0; u.stun = 0; u.hp = u.max; };
  put(E, 8); E.armour = 0; E.iframeT = 0; const ex = E.x, ez = E.z;
  const f = sim.mkUnit(e, 0, 0, 'foot'); put(f, 8, 2); f.hp = f.max = 500;
  // aim 1.5 m short of her so she is inside the circle but off its centre (no lock-on: lockR is 1.8)
  const ax = p.x + Math.sin(p.face) * 6.2, az = p.z + Math.cos(p.face) * 6.2;
  EG.startEagle(p, { x: ax, z: az }, EG.leapOf(me));
  let k0 = -1, stun = 0, d0 = 0, fStun = 0, tr = [];
  for (let k = 0; k < 120; k++) {
    if (k0 < 0) { E.x = ex; E.z = ez; E.vx = E.vz = 0; E.stun = 0; E.iframeT = 0; }
    F.step(1); 
    if (k0 < 0 && p.eagle && p.eagle.landed) { k0 = k; d0 = 1.8; fStun = f.stun; }
    if (k0 >= 0 && k <= k0 + 3) stun = Math.max(stun, E.stun);
    if (k0 >= 0 && k <= k0 + 30) tr.push(+Math.hypot(E.x - ax, E.z - az).toFixed(2));
  }
  out.hit = k0 >= 0 && stun > .3; out.hp = [E.hp, E.max, E.armour]; out.stun = +stun.toFixed(2); out.fStun = +fStun.toFixed(2); out.d0 = +d0.toFixed(2);
  out.shove = tr.length ? +(Math.max(...tr) - d0).toFixed(2) : 0; out.tr = tr.filter((_, i) => i % 5 === 0);
  return out;
});
console.log(JSON.stringify(r));
const ok = [['hit', r.hit], ['stagger 0.5 s', Math.abs(r.stun - .5) < .06], ['shove ~1.5 m', r.shove > 1.1 && r.shove < 1.9], ['soldier down 1 s', r.fStun >= .9]];
for (const [n, v] of ok) console.log((v ? 'PASS ' : 'FAIL ') + n);
await browser.close(); process.exit(ok.every(o => o[1]) ? 0 : 1);
