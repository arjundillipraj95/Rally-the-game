// OTHO2 (Arjun 9 Dec) Otho's Net: 2 charges (10 s each), a third replaces the oldest; it arms 0.5 s after landing,
// snaps on up to 5 places (40 damage, a 1.5 s hold: no moving or attacking, x2 damage taken, then 30% slow for 1.5 s); re-catch allowed; a
// mounted champion is held with his mount; Titus's Ram stops in it; computers walk round one they see. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho&botchamp=titus', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js'), army = await import('/src/core/sim/army.js');
  const st = await import('/src/core/state.js'), M = await import('/src/core/sim/melee.js'), mv = await import('/src/core/sim/move.js'), stats = await import('/src/champions/stats.js');
  const me = G.player, o = {};
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 60) { u.x += 400; u.z += 400; } });
  G.teams[me.ti].lvl = 7; stats.applyChamp(me);
  const run = s => { for (let k = 0; k < s * 30; k++) F.step(1); };
  const man = (ti, dx, dz, kind = 'foot') => { const m = sim.mkUnit(ti, me.x + dx, me.z + dz, kind); m.max = m.hp = 5000; m.thinkT = 1e9; return m; };
  const at = (dx, dz) => ({ x: me.x + dx, z: me.z + dz });
  // charges: two, the third waits; the button's count
  o.c0 = A.chargesOf(me.ti, 'sp1').n;
  o.t1 = A.useAbility(me.ti, 'sp1', at(-5, 4)); run(.4); o.t2 = A.useAbility(me.ti, 'sp1', at(5, 4)); o.t3 = A.useAbility(me.ti, 'sp1', at(0, 6));
  o.nets = G.nets.length; o.cLeft = A.chargesOf(me.ti, 'sp1').n; o.cd = Math.round(A.cdLeft(me.ti, 'sp1'));
  run(10.2); o.c1 = A.chargesOf(me.ti, 'sp1').n; o.t3b = A.useAbility(me.ti, 'sp1', at(0, 6)); o.replaced = G.nets.length === 2 && !G.nets.some(n => n.x < me.x - 3);
  // a snap: 7 footmen in the third net (at 0,6): only 5 places caught, 40 each, held 1.5 s
  run(1); const N = G.nets.find(n => Math.abs(n.x - me.x) < .5);
  const men = [0, 1, 2, 3, 4, 5, 6].map(k => man(e, (k % 3 - 1) * .7, 6 + (Math.floor(k / 3) - 1) * .7));
  run(.2); const caught = men.filter(m => m.netUntil > G.T);
  o.caught = caught.length; o.netDmg = caught.map(m => Math.round(5000 - m.hp)); o.snapped = N && N.state;
  // held: can't move; takes x2
  const c0 = caught[0], x0 = c0.x, z0 = c0.z; c0.thinkT = 0; c0.vx = 3; run(.5); o.moved = +Math.hypot(c0.x - x0, c0.z - z0).toFixed(2); o.stunned = c0.stun > 0;
  const h0 = c0.hp; me.dmg = 20; M.hit(me, c0, 1, { fixed: 20 }); o.takenX = +((h0 - c0.hp) / 20).toFixed(2);
  run(1.2); o.free = !(c0.netUntil > G.T); o.slowAfter = c0.slowUntil > G.T && Math.abs(c0.slowK - .7) < .01; run(1.6); o.slowEnds = !(c0.slowUntil > G.T);
  for (const m of men) { m.dead = true; m.x += 900; }
  // a mounted champion held with his mount; re-caught straight away
  const foe = G.teams[e].leader; foe.dead = false; foe.hp = foe.max = 5000; foe.thinkT = 1e9;
  { const h = { id: ++G.horseN, x: me.x - 5, z: me.z + 4, face: 0, state: 'coming', rider: foe, t: 0, spd: 0, ti: foe.ti, fall: 1 }; G.horses.push(h); army.mountUp(foe, h); }
  G.teams[me.ti].chg.sp1 = { n: 2, t: 0 }; G.teams[me.ti].cds.sp1 = 0; G.nets = [];
  A.useAbility(me.ti, 'sp1', at(-5, 4)); foe.x = me.x - 5; foe.z = me.z + 4; run(1.2);
  o.mountHeld = foe.mounted && foe.netUntil > G.T && army.speedOf(foe) === 0;
  A.useAbility(me.ti, 'sp1', at(-5, 4)); run(.9); o.recatch = foe.netUntil > G.T + .8;
  // computers walk round a net they can see
  G.nets = []; G.teams[me.ti].chg.sp1 = { n: 2, t: 0 }; G.teams[me.ti].cds.sp1 = 0; A.useAbility(me.ti, 'sp1', at(0, 8)); run(1);
  const w = man(e, 0, 2); w.hp = w.max = 100; w.vx = w.vz = 0; mv.go(w, me.x, me.z + 14, 5, 1 / 30);
  o.walkRound = +(Math.abs(Math.atan2(w.vx, w.vz)) * 180 / Math.PI).toFixed(0); // (straight would be 0 degrees)
  w.vx = w.vz = 0; G.nets[0].state = 'snap'; mv.go(w, me.x, me.z + 14, 5, 1 / 30); o.straight = +(Math.abs(Math.atan2(w.vx, w.vz)) * 180 / Math.PI).toFixed(0);
  return o;
});
console.log(JSON.stringify(r));
ok(r.c0 === 2 && r.t1 && r.t2 && !r.t3 && r.nets === 2 && r.cLeft === 0 && r.cd >= 9, `two charges; the third waits (${r.cd} s)`);
ok(r.c1 >= 1 && r.t3b && r.replaced, 'a charge back after 10 s; a third net replaces the oldest');
ok(r.caught === 5 && r.netDmg.every(d => d >= 39 && d <= 41) && r.snapped === 'snap', `snaps on 5 places, 40 each (${r.caught}: ${r.netDmg})`);
ok(r.moved < .1 && r.stunned, `held: no moving, no attacking (moved ${r.moved})`);
ok(Math.abs(r.takenX - 2) < .05, `double damage taken (${r.takenX}x)`);
ok(r.free, 'free after 1.5 s');
ok(r.slowAfter && r.slowEnds, '30% slow for 1.5 s after the hold');
ok(r.mountHeld, 'a mounted champion held with his mount');
ok(r.recatch, 're-caught straight away');
ok(r.walkRound > 15 && r.straight < 5, `a computer steps round it (${r.walkRound} deg off; ${r.straight} without it)`);
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
