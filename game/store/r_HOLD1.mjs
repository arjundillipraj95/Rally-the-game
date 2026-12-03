// LUNGE1 + LOCK1 (Arjun 3 Dec): Sigrun on the wolf: a tap claws; held, she locks on whoever is ahead and the ring is gold
// about 4.5 m off; let go there: the wolf lunges onto him, bites (a perfect one slows him) and runs on. Devi on foot
// with Attack held stays on the one she started on, even when another comes closer. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FAIL ') + m); if (!v) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
async function battle(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}` });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
  return page;
}
// ---- Sigrun on the wolf ----
let page = await battle('sigrun');
const s = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), Wd = await import('/src/core/world.js'), army = await import('/src/core/sim/army.js'), st = await import('/src/core/state.js');
  G.T = 30; F.step(30); const CR = (await import('/src/config.js')).CROWN; G.T = Math.max(G.T, CR.breakout + 1);
  const me = G.myTi, p = G.teams[me].leader, r = {}, foeTi = [1, 2, 3].map(k => (me + k) % 4).find(t => st.isEnemyTi(me, t)), foe = G.teams[foeTi].leader;
  const keep = G.units, flat = () => { p.dead = foe.dead = false; p.stun = foe.stun = 0; p.cd = 0; foe.hp = foe.max; foe.slowUntil = 0; for (const s of G.teams) if (s) s.thinkT = 1e9; foe.thinkT = 1e9; };
  const X = p.x, Z = p.z; const place = d => { G.units = [p, foe]; flat(); p.x = X; p.z = Z; p.face = 0; p.flood = null; p.y = Wd.groundY(X, Z); foe.x = X; foe.z = Z + d; foe.y = Wd.groundY(X, Z + d); foe.face = Math.PI; foe.vx = foe.vz = 0; p.vx = p.vz = 0; p.gallop = 0; p.ahT = 0; p.lunge = null; };
  place(10);
  if (!p.mounted) { const h = { id: ++G.horseN, x: p.x, z: p.z, face: 0, state: 'coming', rider: p, t: 0, spd: 0, ti: me, fall: 1 }; G.horses.push(h); army.mountUp(p, h); }
  r.wolf = p.mounted && sim.rideLock ? true : false;
  // a tap: claw
  place(2.2); const s0 = p.lastSwingT; F.step(2, 1 / 30, { attackHeld: true }); F.step(6, 1 / 30, { attackHeld: false }); r.tapSwung = p.lastSwingT > s0 && !p.lunge;
  // held from 9 m off: lock on, ring gold by ~4.5 m: let go
  place(9); p.cd = 0; F.step(7, 1 / 30, { attackHeld: true }); // (held from 9 m: let go the moment the ring turns gold, as a player does)
  for (let k = 0; k < 60 && sim.rideQuality(p, foe) !== 'perfect'; k++) { foe.x = p.x; foe.z = p.z + Math.max(3, Math.hypot(foe.x - p.x, foe.z - p.z) - .25); F.step(1, 1 / 30, { attackHeld: true }); }
  r.locked = p.rideTg === foe; r.q = sim.rideQuality(p, foe);
  const hp0 = foe.hp; F.step(1, 1 / 30, { attackHeld: false }); r.lunging = !!p.lunge;
  F.step(15, 1 / 30, { attackHeld: false });
  r.lg = window.__lg || {}; r.dmg = Math.round(r.lg.hp0 - r.lg.hp1); r.slowed = !!r.lg.slowed; r.q = r.lg.q; r.runOn = Math.hypot(p.vx, p.vz) > 3; r.state = G.state; r.pos = [Math.round(p.x), Math.round(p.z)]; r.closed = Math.round(Math.hypot(foe.x - p.x, foe.z - p.z) * 10) / 10;
  // further: 6.4 m is still white or gold (near and toward is enough)
  place(6.4); p.cd = 0; F.step(10, 1 / 30, { attackHeld: true }); r.q64 = sim.rideQuality(p, foe); F.step(20, 1 / 30, { attackHeld: false });
  // too far: 14 m, a miss: she snaps at the air, no leap
  place(14); p.cd = 0; F.step(10, 1 / 30, { attackHeld: true }); r.q14 = sim.rideQuality(p, foe); F.step(1, 1 / 30, { attackHeld: false }); r.leapFar = !!p.lunge;
  G.units = keep; return r;
});
console.log(JSON.stringify(s));
ok(s.tapSwung, 'Sigrun on the wolf: a tap claws (no lunge)');
ok(s.locked && s.q === 'perfect', `held from 9 m off: locked on him, let go on ${s.q}`);
ok(s.lunging && s.dmg > 0, `let go: the wolf lunges and bites (${s.dmg} damage)`);
ok(s.slowed, 'a perfect lunge slows him');
ok(s.runOn, 'she runs on after the bite');
ok(s.q64 === 'perfect' || s.q64 === 'good', `6.4 m off still counts (${s.q64})`);
ok(s.q14 === 'miss' && !s.leapFar, '14 m off: a miss, no leap');
await page.screenshot({ path: '/tmp/menu/r_HOLD1_sigrun.png' }); await page.close();
// ---- Devi on foot ----
page = await battle('devi');
const d = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, Wd = await import('/src/core/world.js'), st = await import('/src/core/state.js'), army = await import('/src/core/sim/army.js');
  G.T = 30; F.step(30); const CR = (await import('/src/config.js')).CROWN; G.T = Math.max(G.T, CR.breakout + 1);
  const me = G.myTi, p = G.teams[me].leader, r = {}, foeTi = [1, 2, 3].map(k => (me + k) % 4).find(t => st.isEnemyTi(me, t)), foe = G.teams[foeTi].leader;
  if (p.mounted) army.dismount(p, false);
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  const sim = await import('/src/core/sim.js'); const sold = sim.mkUnit(foeTi, 0, 0, 'foot'); sold.thinkT = 1e9;
  const keep = G.units; G.units = [p, foe, sold]; p.dead = foe.dead = false; p.stun = 0; p.cd = 0; foe.hp = foe.max * 50; foe.max *= 50; sold.hp = sold.max = 1e5;
  const X = p.x, Z = p.z; p.face = 0; p.flood = null; foe.x = X; foe.z = Z + 9; sold.x = X + 3; sold.z = Z + 13; for (const u of G.units) { u.y = Wd.groundY(u.x, u.z); u.vx = u.vz = 0; }
  F.step(4, 1 / 30, { attackHeld: true }); r.first = p.holdTg === foe;
  sold.x = X + 3; sold.z = Z + 3; sold.vx = sold.vz = 0; // (a soldier steps in closer, off her line to him)
  const seen = new Set(), at = { foe: 0, other: 0 }; const fz = [foe.x, foe.z]; for (let k = 0; k < 45; k++) { foe.x = fz[0]; foe.z = fz[1]; foe.vx = foe.vz = 0; F.step(1, 1 / 30, { attackHeld: true }); for (const a of G.arrows) if (a.shooter === p && !seen.has(a)) { seen.add(a); at[a.tg === foe ? 'foe' : 'other']++; } }
  // out of her range he's let go for now (she shoots what she can) and taken back when he returns, while still held
  foe.z += 20; F.step(20, 1 / 30, { attackHeld: true }); r.keptOut = p.holdTg === foe; foe.x = fz[0]; foe.z = fz[1];
  r.still = p.holdTg === foe; r.foeHit = at.foe >= 2 && at.other === 0; r.at = at;
  F.step(1, 1 / 30, { attackHeld: false }); r.freed = !p.holdTg;
  G.units = keep; return r;
});
console.log(JSON.stringify(d));
ok(d.first, 'Devi held: locked on her first mark');
ok(d.still && d.foeHit, `a soldier steps closer: every arrow still goes to him (${d.at.foe} to him, ${d.at.other} elsewhere)`);
ok(d.keptOut, 'he steps out of range and back: still her mark');
ok(d.freed, 'let go: the lock is gone');
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
