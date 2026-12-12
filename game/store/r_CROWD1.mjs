// CROWD1 (Arjun 12 Dec: "a crowd kills me quickly, also the time it takes for me to kill them"): a champion's basic hits
// x1.4 on soldiers, a soldier's x.5 on a champion (and his mount), at most 3 melee soldiers strike one champion at once.
// Specials/machines/castle shots unchanged. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus&botchamp=devi' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 4);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), M = await import('/src/core/sim/melee.js'), MI = await import('/src/core/sim/missiles.js'), ST = await import('/src/core/state.js');
  G.T = 200; F.step(1); const me = G.myTi, p = G.teams[me].leader, out = {};
  const e = G.teams.findIndex((t, i) => t.active && i !== me && G.ALLY[i % 4] !== G.ALLY[me % 4]), E = G.teams[e].leader;
  if (p.mounted) sim.dismount(p, false); if (E.mounted) sim.dismount(E, false);
  p.armour = 0; E.armour = 0; p.vx = p.vz = 0; E.vx = E.vz = 0; p.stun = 0; E.stun = 0;
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  // the attacker stands 1.2 m in front of the victim, who faces him (no flank, no back)
  const face = (a, b) => { b.x = a.x + 1.2; b.z = a.z; b.face = Math.atan2(a.x - b.x, a.z - b.z); a.face = Math.atan2(b.x - a.x, b.z - a.z); };
  const heal = u => { u.hp = u.max || 1e5; u.dead = false; u.iframeT = 0; u.stun = 0; u.guardUp = false; u.blocking = false; u.shieldwall = false; u.testudo = false; u.execT = 0; u.lastHit = -9; };
  const foot = (ti, x, z) => { const f = sim.mkUnit(ti, x, z, 'foot'); f.max = f.hp = 1e5; return f; };
  const blows = (a, mk, extra, n = 240) => { const d = []; for (let i = 0; i < n; i++) { const b = mk(); face(a, b); a.cd = 0; b.hurt = null; M.hit(a, b, 1, extra); d.push(b.hurt ? b.hurt.dmg : 0); heal(b); } return mean(d); };
  const eF = foot(e, 0, 0), mF = foot(me, 0, 0); G.units.push?.call;
  p.x = p.z = 0; E.x = 30; E.z = 30; E.hp = E.max;
  // 1. basic blows (extra null)
  const f2c = blows(eF, () => { p.max = p.hp = 1e5; return p; }, null), f2f = blows(eF, () => foot(me, 0, 0), null);
  const c2f = blows(p, () => foot(e, 0, 0), null), c2c = blows(p, () => { E.max = E.hp = 1e5; return E; }, null);
  out.footOnChamp = f2c; out.footOnFoot = f2f; out.champOnFoot = c2f; out.champOnChamp = c2c;
  out.ratioMen = f2c / f2f; out.ratioChamp = c2f / c2c;
  // 2. a special (fixed damage) keeps its number on a soldier and on a champion
  out.spOnFoot = blows(p, () => foot(e, 0, 0), { fixed: 50 }); out.spOnChamp = blows(p, () => { E.max = E.hp = 1e5; return E; }, { fixed: 50 });
  // 3. arrows: a soldier's on a champion ~half, a champion's basic on a man x1.4, a machine bolt as it was
  const shoot = (shooter, tg, flags, jd) => { const d = []; for (let i = 0; i < 120; i++) { const hp0 = tg.hp; tg.x = 6; tg.z = 0; tg.face = Math.PI / 2; heal(tg); tg.hp = 1e5; const a = MI.makeArrow(Object.assign({ x0: 0, y0: 1.6, z0: 0, x1: 6, z1: 0, y1: 1.1, ti: shooter.ti, shooter, t: 0, jd }, flags)); MI.arrowHit(a, tg); d.push(1e5 - tg.hp); } return mean(d); };
  const arch = sim.mkUnit(e, 0, 0, 'arch');
  p.max = p.hp = 1e5; out.arrowOnChamp = shoot(arch, p, {});
  out.champArrowOnFoot = shoot(E, foot(me, 6, 0), { champ: true }, 30); out.champArrowOnChamp = shoot(E, p, { champ: true }, 30);
  out.machOnFoot = shoot(E, foot(me, 6, 0), { champ: true, mach: 'sc', obolt: true }, 24);
  out.turretOnChamp = shoot({ x: 0, z: 0, ti: e, tower: true }, p, { turret: true, javelin: false }, 32);
  // 4. the cap, on the rules themselves: ten footmen close round a champion, each asks to swing (the AI's walking is not under test)
  const C = await import('/src/core/sim/crowd.js');
  G.units.filter(u => !u.leader && !u.dead).forEach(u => { u.dead = true; });
  p.x = 0; p.z = 0; p.hp = p.max = 1e5; p.stun = 0; E.dead = true;
  const mob = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, f = sim.mkUnit(e, Math.sin(a) * (1.1 + i * .05), Math.cos(a) * (1.1 + i * .05), 'foot'); f.hp = f.max = 1e5; f.foe = p; f.fd = Math.hypot(f.x - p.x, f.z - p.z); f.cd = 0; f.stun = 0; mob.push(f); }
  C.crowdTick(); out.waiting = mob.filter(f => C.crowdWaits(f, p)).length;
  out.swingsAllowed = mob.filter(f => M.startSwing(f, p)).length;
  // a man with a place dies: the next nearest takes it, still three
  const holder = mob.find(f => !C.crowdWaits(f, p)); holder.dead = true; mob.forEach(f => { f.cd = 0; f.pending = null; }); C.crowdTick();
  out.waitingAfter = mob.filter(f => !f.dead && C.crowdWaits(f, p)).length; out.swingsAfter = mob.filter(f => !f.dead && M.startSwing(f, p)).length;
  // archers are not capped, and a soldier's blow on another soldier is not either
  const ar = sim.mkUnit(e, 1, 1, 'arch'); ar.foe = p; ar.fd = 1.4; C.crowdTick(); out.archWaits = C.crowdWaits(ar, p);
  const other = foot(me, 3, 3); out.softWaits = C.crowdWaits(mob[0], other);
  return out;
});
console.log(JSON.stringify(r, (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const near = (v, t, tol) => Math.abs(v - t) <= tol;
const ok = [['a footman hits a champion for about 10 (was 20)', near(r.footOnChamp, 10, 1.6)],
  ['champion basic on footman about 1.4 of champion on champion', near(r.ratioChamp, 1.4, .15)],
  ['a special keeps its 50 on a soldier and on a champion', near(r.spOnFoot, 50, 2) && near(r.spOnChamp, 50, 2)],
  ['soldier arrow on a champion about 5', r.arrowOnChamp > 3.5 && r.arrowOnChamp < 6.8],
  ['champion arrow on a man x1.4 of on a champion', near(r.champArrowOnFoot / r.champArrowOnChamp, 1.4, .08)],
  ['a machine bolt keeps its 24 on a man', near(r.machOnFoot, 24, 1.5)],
  ['castle turret shot not halved on a champion', r.turretOnChamp > 28],
  ['ten footmen round a champion: three swing, seven wait', r.swingsAllowed === 3 && r.waiting === 7],
  ['a place that frees is taken: still three swinging', r.swingsAfter === 3 && r.waitingAfter === 6],
  ['archers and blows on soldiers are not capped', !r.archWaits && !r.softWaits]];
for (const [n, v] of ok) console.log((v ? 'PASS ' : 'FAIL ') + n);
await browser.close(); process.exit(ok.every(o => o[1]) ? 0 : 1);
