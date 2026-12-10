// OTHO1 (Arjun 9 Dec) Otho core: his page's stats (340, 20 at 1.7/s, 12 m, 5.8, cart 11.2), bolt-bolt-heavy bolt
// (20/20/30), the Wind-up Cart (called, ridden, a ride-by shot; it doesn't heal on its own, he repairs it standing
// still), Focused mode in a duel (40 at 1.2/s, 1.3 m, 7.2) and back after. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js');
  const C = await import('/src/champions/index.js'), st = await import('/src/core/state.js'), RG = await import('/src/core/sim/ranged.js'), lim = await import('/src/champions/limits.js');
  const D = await import('/src/core/sim/duel.js'), MD = await import('/src/core/sim/mountdraw.js');
  const me = G.player, P = C.champOf(me.ti), o = { id: P.id, hp: me.max, dmg: me.dmg, spd: me.spd, reach: me.reach, rate: stats.champRate(me.ti), horse: P.mount.spd, bad: lim.checkChamp(P) };
  const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  const run = s => { for (let k = 0; k < s * 30; k++) F.step(1); };
  const man = (ti, dx, dz, kind = 'foot') => { const m = sim.mkUnit(ti, me.x + dx, me.z + dz, kind); m.max = m.hp = 5000; m.thinkT = 1e9; return m; };
  // three shots: 20, 20, 30 (one heavy bolt, no second arrow)
  const t = man(e, 0, 8); me.face = 0; me.rN = 0; const hits = []; let h0 = t.hp, n0 = G.arrows.length, shots = 0;
  for (let k = 0; k < 3; k++) { me.cd = 0; me.stun = 0; t.x = me.x; t.z = me.z + 8; t.vx = t.vz = 0; const a0 = G.arrowN; RG.rangedShot(me); shots += G.arrowN - a0 + (me.rSecond ? 1 : 0); run(.5); hits.push(Math.round(h0 - t.hp)); h0 = t.hp; } o.slowed = t.slowUntil > G.T && Math.abs(t.slowK - .7) < .01; o.cost = army.costOf(me.ti, 'foot');
  o.hits = hits; o.arrows = shots; o.gap = +stats.blowGap(me.ti).toFixed(3); t.dead = true; t.x += 900;
  // the cart: no healing on its own off the seat; standing still out of a fight he repairs it
  me.horseHp = 50; me.lastHit = -99; me.atkT = -99; me.vx = me.vz = 0; run(1);
  o.cartFix = Math.round(me.horseHp - 50);
  me.lastHit = G.T; me.horseHp = 50; run(1); o.cartHot = Math.round(me.horseHp - 50);
  // called and ridden; a ride-by shot never loses aim (no 'tired')
  me.horseCd = 0; me.lastHit = -99; o.called = army.summonHorse(me); run(4); o.mounted = !!me.mounted;
  o.tired = MD.drawQuality(me, 5);
  // Focused mode: a duel with the enemy champion
  if (me.mounted) army.dismount(me, false); run(.2);
  const foe = G.teams[e].leader; foe.x = me.x; foe.z = me.z + 3; foe.dead = false; foe.hp = foe.max; foe.mounted = false; me.hp = me.max;
  const d = { id: 77, a: me, b: foe, state: 'off', t: 9 }; (G.duels || (G.duels = [])).push(d);
  const sd = D.challenge ? null : null; me.duelId = foe.duelId = 77; d.state = 'on'; d.x = me.x; d.z = me.z + 1.5; d.t = 30; run(.2);
  o.focus = { on: !!me.focused, dmg: Math.round(me.dmg), reach: me.reach, rate: stats.champRate(me.ti), spd: stats.champSpd(me.ti) };
  D.endDuel(d, 'off'); run(.2);
  o.after = { on: !!me.focused, dmg: Math.round(me.dmg), reach: me.reach, rate: stats.champRate(me.ti) };
  o.grid = C.playable('otho') && C.owned('otho');
  return o;
});
console.log(JSON.stringify(r));
ok(r.id === 'otho' && r.hp === 360 && Math.round(r.dmg) === 24 && r.reach === 12 && Math.abs(r.spd - 5.8) < .01 && r.horse === 11.2, `stats ${r.hp}/${r.dmg}/${r.reach}/${r.spd}/${r.horse}`);
ok(Math.abs(r.rate - 1.7) < .01 && Math.abs(r.gap - 1 / 1.7) < .01, `1.7 a second (gap ${r.gap})`);
ok(!r.bad.length, `page inside the limits (agreed exception): ${r.bad}`);
ok(r.hits[0] >= 19 && r.hits[0] <= 29 && r.hits[1] >= 19 && r.hits[1] <= 29 && r.hits[2] >= 31 && r.hits[2] <= 41 && r.slowed && r.arrows === 3, `bolt, bolt, heavy bolt ${r.hits} (${r.arrows} bolts), the heavy one slows`);
ok(r.cartFix >= 15 && r.cartFix <= 25 && r.cartHot === 0, `cart: repaired standing still (+${r.cartFix}/s), not in a fight (+${r.cartHot})`);
ok(r.called && r.mounted, 'cart called and ridden');
ok(r.tired !== 'tired', `mounted shots never lose aim (${r.tired})`);
ok(r.focus.on && r.focus.dmg === 40 && r.focus.reach === 1.3 && r.focus.rate === 1.2 && r.focus.spd === 7.2, `Focused: ${JSON.stringify(r.focus)}`);
ok(!r.after.on && r.after.dmg === 24 && r.after.reach === 12 && Math.abs(r.after.rate - 1.7) < .01, `back to the ballista: ${JSON.stringify(r.after)}`);
ok(r.grid, 'in the grid, free');
ok(r.cost === 25, `an Autootho costs 25 gold (${r.cost})`);
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
