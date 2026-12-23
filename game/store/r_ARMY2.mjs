// ARMY2 (Arjun 23 Dec): no watchtower, no hidden Horse upgrade; the rammers' two upgrades: Iron Head (the first blow on a
// gate after a run-up does double) and Roofed Ram (+50% health, half damage from arrows), in the field at once, bought in
// order, in Hrolf's menu only, seen on the model, bought by computers. Run from game/ with the dev server up.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const OUT = process.env.OUT || '/tmp/shots/'; import { mkdirSync } from 'fs'; mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=hrolf', quality: 'high' }), errs = []; page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await page.evaluate(() => { window.__noRender = true; }); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const { G } = window.__fb, sim = await import('/src/core/sim.js'), army = await import('/src/core/sim/army.js'), cfg = await import('/src/config.js'), melee = await import('/src/core/sim/melee.js'), mis = await import('/src/core/sim/missiles.js');
  const fx = await import('/src/render/soldierfx.js'), st = await import('/src/core/state.js');
  const me = G.player, ti = G.myTi, s = G.teams[ti], o = { ids: cfg.UPGRADES.map(u => u.id), up: Object.keys(s.up) };
  for (const t of G.teams) if (t) t.thinkT = 1e9;
  s.gold = 5000; o.tower = army.buyUpgrade(ti, 'tower'); o.horse = army.buyUpgrade(ti, 'horse'); o.paid0 = 5000 - s.gold;
  const cw = G.layout.cwalls.find(c => G.holds[c.hid]), h = G.holds[cw.hid], foe = [0, 1, 2, 3].find(a => a !== G.ALLY[st.colorOf(ti)] && G.teams.some((t, i) => t && t.active && G.ALLY[st.colorOf(i)] === a));
  h.owner = foe; G.cgates[cw.hid] = sim.freshGates ? sim.freshGates(1) : G.cgates[cw.hid]; const F = await import('/src/core/sim/forts.js'); G.cgates[cw.hid] = F.freshGates(1); F.applyCastleGates();
  const g = cw.obs.find(x => x.cgate != null && x.gi === 0), out = Math.atan2(g.x - cw.x, g.z - cw.z);
  const ram = sim.mkUnit(ti, g.x + Math.sin(out) * 12, g.z + Math.cos(out) * 12, 'ram'); ram.thinkT = 1e9; o.base = { hp: Math.round(ram.max), tier: ram.tier };
  const blow = run => { ram.runM = run; const st0 = G.cgates[cw.hid].hp[0]; ram.x = g.x + Math.sin(out) * 1.5; ram.z = g.z + Math.cos(out) * 1.5; ram.pending = { target: { wall: g } }; melee.resolveSwing(ram); return +(st0 - G.cgates[cw.hid].hp[0]).toFixed(1); };
  G.cgates[cw.hid].hp[0] = 1e6; G.cgates[cw.hid].max[0] = 1e6;
  o.b0 = blow(20);
  o.early2 = army.buyUpgrade(ti, 'ram2'); const g0 = s.gold; o.buy1 = army.buyUpgrade(ti, 'ram1'); o.cost1 = g0 - s.gold; o.t1 = { tier: ram.tier, iron: !!ram.iron, hp: Math.round(ram.max) };
  o.b1run = blow(8); o.b1again = blow(ram.runM); o.b1short = blow(3);
  // the run-up itself, walked: 7 m counts, a stop of 2 s wipes it
  ram.runM = 0; ram.swing = 0; ram.vx = 4; ram.vz = 0; const T0 = G.T; for (let k = 0; k < 60; k++) { G.T += .033; melee.ramRun(ram, .033); } o.ran = +ram.runM.toFixed(1); o.up1 = melee.ironUp(ram);
  ram.vx = 0; for (let k = 0; k < 20; k++) { G.T += .033; melee.ramRun(ram, .033); } o.upAfterHalf = melee.ironUp(ram); for (let k = 0; k < 40; k++) { G.T += .033; melee.ramRun(ram, .033); } o.upAfter2 = melee.ironUp(ram); G.T = T0;
  // arrows: before and after the roof
  const e = G.units.find(u => !u.dead && u.kind === 'arch' && st.isEnemyTi(u.ti, ti)) || sim.mkUnit([0, 1, 2, 3].find(t => st.isEnemyTi(t, ti)), 0, 0, 'arch');
  const arrow = () => { ram.hp = ram.max; ram.shieldT = 0; ram.iframeT = 0; ram.marchT = 0; const a = { ti: e.ti, shooter: e, dmg: 20, x0: ram.x + 20, z0: ram.z, vx: -20, vz: 0 }; const R0 = Math.random; Math.random = () => .5; let n; try { n = mis.arrowHit ? mis.arrowHit(a, ram) : null; } finally { Math.random = R0; } return ram.max - ram.hp; };
  o.hasArrow = !!mis.arrowHit; o.a1 = o.hasArrow ? arrow() : null;
  const g1 = s.gold; o.buy2 = army.buyUpgrade(ti, 'ram2'); o.cost2 = g1 - s.gold; o.t2 = { tier: ram.tier, roof: ram.roof, hp: Math.round(ram.max) }; o.a2 = o.hasArrow ? arrow() : null;
  const fresh = sim.mkUnit(ti, me.x + 3, me.z, 'ram'); o.fresh = { tier: fresh.tier, iron: !!fresh.iron, roof: fresh.roof }; fresh.dead = true; fresh.x += 900;
  o.third = army.buyUpgrade(ti, 'ram2'); o.fxiron = fx.soldierFxStats.iron | 0;
  s.up.ram1 = s.up.ram2 = 0; o.reset = true; ram.dead = true; ram.x += 900;
  return o;
});
ok(!r.ids.includes('tower') && !r.ids.includes('horse') && !r.up.includes('horse'), 'no watchtower and no Horse in the upgrades');
ok(r.tower === false && r.horse === false && r.paid0 === 0, 'neither can be bought (computers use the same call)');
ok(r.base.tier === 0 && r.b0 > 0 && r.early2 === false, `a plain ram: ${r.base.hp} health, ${r.b0} a blow on a gate; the roof needs the Iron Head first`);
ok(r.buy1 && r.cost1 === 110 && r.t1.tier === 1 && r.t1.iron && r.t1.hp === r.base.hp, 'Iron Head: 110 gold, on the ram already in the field');
ok(Math.abs(r.b1run / r.b0 - 2) < .02 && Math.abs(r.b1again / r.b0 - 1) < .02 && Math.abs(r.b1short / r.b0 - 1) < .02, `after a run-up ${r.b1run}, the next ${r.b1again}, after 3 m ${r.b1short}`);
ok(r.ran > 6 && r.up1 && r.upAfterHalf && !r.upAfter2, `a walked run-up counts (${r.ran} m), kept through a short stop, gone after 2 s`);
ok(r.fxiron >= 1, 'the big blow is shown');
ok(r.buy2 && r.cost2 === 200 && r.t2.tier === 2 && Math.abs(r.t2.hp / r.base.hp - 1.5) < .01, `Roofed Ram: 200 gold, ${r.base.hp} -> ${r.t2.hp} health`);
ok(r.hasArrow && Math.abs(r.a2 / r.a1 - .5) < .02, `an arrow: ${r.a1} before, ${r.a2} under the roof`);
ok(r.fresh.tier === 2 && r.fresh.iron && r.fresh.roof === .5 && r.third === false, 'a new ram comes with both; nothing more to buy');
// the menu
await page.evaluate(() => { window.__noRender = false; });
const menu = async () => page.evaluate(() => [...document.querySelectorAll('#upTray button')].filter(b => b.offsetParent).map(b => b.dataset.up + ':' + b.querySelector('b').textContent));
await page.evaluate(() => { window.__fb.G.teams[window.__fb.G.myTi].gold = 600; }); await page.click('#upBtn'); await frames(page, 4); const m1 = await menu(); await page.screenshot({ path: OUT + 'ARMY2_menu.png' });
ok(m1.some(x => x.startsWith('ram1:Iron Head')) && !m1.some(x => /tower|horse|ram2/.test(x)), `Hrolf's menu: ${m1.join(', ')}`);
await page.evaluate(() => { document.querySelector('#upTray button[data-up="ram1"] .uinfo').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await frames(page, 2); const card = await page.evaluate(() => document.getElementById('upInfo').innerText); await page.screenshot({ path: OUT + 'ARMY2_info.png' });
ok(/After a run-up/.test(card), 'its "i" card: ' + card.replace(/\s+/g, ' ').slice(0, 160)); await page.evaluate(() => { document.getElementById('upInfo').hidden = true; });
await page.click('#upTray button[data-up="ram1"] b'); await frames(page, 4); const m2 = await menu(); ok(m2.some(x => x.startsWith('ram2:Roofed Ram')), `then: ${m2.join(', ')}`);
await page.click('#upBtn'); await frames(page, 2);
// the three looks side by side, from the play camera and close
await page.evaluate(async () => {
  const { G } = window.__fb, sim = await import('/src/core/sim.js'); const me = G.player, ti = G.myTi, s = G.teams[ti];
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 30) { u.x += 400; u.z += 400; } });
  window.__rams = [0, 1, 2].map(k => { s.up.ram1 = k > 0 ? 1 : 0; s.up.ram2 = k > 1 ? 1 : 0; const u = sim.mkUnit(ti, me.x - 5 + k * 5, me.z + 5, 'ram'); u.thinkT = 1e9; u.face = Math.PI * .8; u.marchT = 0; u.neutral = false; return u; });
});
await frames(page, 6);
for (let k = 0; k < 30; k++) { await page.evaluate(k => { window.__noRender = k < 26; const { G } = window.__fb, me = G.player; me.face = 0; window.__rams.forEach((u, k) => { u.x = me.x - 5 + k * 5; u.z = me.z + 5; u.vx = u.vz = 0; u.face = Math.PI * .8; u.pending = null; u.swing = 0; u.tier = k; }); window.__frame(1); }, k); }
await page.screenshot({ path: OUT + 'ARMY2_looks.png' });
console.log(errs.slice(0, 4)); ok(!errs.length, 'no errors');
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
