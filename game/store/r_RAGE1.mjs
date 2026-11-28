// RAGE1 (Arjun 28 Nov) Sigrun's Berserkergang replaces Spin: 5 s of +15% damage, +20% speed (on foot and on the wolf),
// +25% attack speed, basic hits slow 15% for 1 s (a stronger slow stays), her slows gone at the start, recharge 12 s;
// her screen's edges go red. Look: store/shot_RAGE1.mjs. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=sigrun', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js'), R = await import('/src/core/sim/rage.js'), H = await import('/src/core/sim/hunted.js');
  const C = await import('/src/champions/index.js'), st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js'), X = await import('/src/render/ragefx.js');
  const me = G.player, d = C.champOf(me.ti).sp2, o = { name: d.name }, e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t));
  me.mounted = false; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max = 1e5; for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  const s0 = army.speedOf(me), p0 = stats.paceOf(me.ti); me.slowUntil = G.T + 5; me.slowK = .6;
  G.teams[me.ti].cds = {}; o.fired = A.useAbility(G.myTi, 'sp2');
  o.on = R.raging(me); o.slowGone = !(me.slowUntil > G.T); o.cd = G.teams[me.ti].cds.sp2;
  o.spd = +(army.speedOf(me) / s0).toFixed(2); o.pace = +(p0 / stats.paceOf(me.ti)).toFixed(2); o.dmg = R.rageDmg(me);
  const man = sim.mkUnit(e, 0, 0, 'foot'); man.x = me.x + 1; man.z = me.z; man.max = man.hp = 5000; man.slowUntil = 0;
  R.rageBlow(me, man); o.slow = +(1 - man.slowK).toFixed(2);
  man.slowUntil = G.T + 1; man.slowK = .7; R.rageBlow(me, man); o.keep = +(1 - man.slowK).toFixed(2);
  for (let k = 0; k < 6; k++) { await new Promise(r => setTimeout(r, 0)); window.__frame(1); }
  o.screen = X.rageScreen();
  for (let k = 0; k < 5.2 * 30; k++) F.step(1); o.ends = !R.raging(me);
  return o;
});
console.log(JSON.stringify(r));
ok(r.name === 'Berserkergang' && r.fired && r.on && r.cd === 12, `Berserkergang fires (recharge ${r.cd})`);
ok(r.slowGone, 'her slows gone when it starts');
ok(r.spd === 1.2 && r.pace === 1.25 && r.dmg === 1.15, `speed x${r.spd}, attack speed x${r.pace}, damage x${r.dmg}`);
ok(r.slow === .15 && r.keep === .3, `a basic hit slows 15% (${r.slow}); a stronger slow stays (${r.keep})`);
ok(r.screen > .2, `her screen's edges go red (${r.screen})`);
ok(r.ends, 'it ends after 5 s');
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
