// STAM1 (Arjun 28 Nov) stamina only in a duel (nothing costs breath outside one, no bar, never winded); computers
// dodge only in a duel; a champion's mount heals: in his home or a castle his side holds at his rate, +6/s off the horse.
// Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, M = await import('/src/core/sim/melee.js'), cfg = await import('/src/config.js'), army = await import('/src/core/sim/army.js');
  const me = G.player, o = {}, S = cfg.STAMINA, step = s => { for (let k = 0; k < s * 30; k++) F.step(1); };
  me.hp = me.max = 1e5; for (const s of G.teams) if (s) s.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 40) { u.x += 400; u.z += 400; } });
  // outside a duel
  me.duelId = 0; me.st = S.max;
  o.free = M.spendSt(me, 50) && M.spendSt(me, 80) && me.st === S.max;
  me.st = 3; step(.1); o.reset = me.st === S.max; o.winded = M.winded(me);
  for (let k = 0; k < 4; k++) { await new Promise(r => setTimeout(r, 0)); window.__frame(1); }
  o.barHid = document.getElementById('stBar').parentNode.hidden;
  // in a duel
  me.duelId = 999; me.st = S.max; o.spent = M.spendSt(me, 30) && me.st === S.max - 30;
  me.st = 5; o.windedDuel = M.winded(me); o.dry = !M.spendSt(me, 20);
  for (let k = 0; k < 4; k++) { await new Promise(r => setTimeout(r, 0)); window.__frame(1); }
  o.barShown = !document.getElementById('stBar').parentNode.hidden;
  me.duelId = 0;
  // the mount: off the horse, anywhere
  const mx = army.horseMax(me.ti); me.mounted = false;
  const far = { x: me.x, z: me.z };
  me.horseHp = 10; step(1); o.offRate = +(me.horseHp - 10).toFixed(1); o.mx = mx;
  me.horseHp = mx - 1; step(1); o.capped = me.horseHp === mx;
  // at home (his yard): his rate (18) plus off-horse 6
  const c = (await import('/src/core/state.js')).colorOf(me.ti), home = G.layout.homes.find(h => h.c === c);
  o.homeOk = !!home;
  if (home) { me.x = home.x; me.z = home.z; me.horseHp = 10; step(1); o.homeRate = +(me.horseHp - 10).toFixed(1); }
  me.x = far.x; me.z = far.z;
  return o;
});
console.log(JSON.stringify(r));
ok(r.free, 'outside a duel nothing costs stamina');
ok(r.reset && !r.winded, 'outside a duel he is never winded (breath sits full)');
ok(r.barHid, 'no stamina bar outside a duel');
ok(r.spent && r.windedDuel && r.dry, 'in a duel stamina works as before');
ok(r.barShown, 'the stamina bar shows in a duel');
ok(Math.abs(r.offRate - 6) < .6, `off the horse the mount heals 6/s (${r.offRate})`);
ok(r.capped, `never past its full health (${r.mx})`);
ok(r.homeOk && Math.abs(r.homeRate - 24) < 1.5, `at home it heals with him: 18 + 6 off the horse (${r.homeRate})`);
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
