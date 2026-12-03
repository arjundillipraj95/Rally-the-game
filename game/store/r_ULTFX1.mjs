// ULTFX1 check (phone 851x393): each champion's ult winds up first (planted, nothing stuns or shoves him), fires
// after it, the recharge runs from the press, a death in the wind-up gives it back, the banner shows, Last Round
// leaves no screen tint. Run from game/ with vite on 8766: node store/r_ULTFX1.mjs
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const busyKey = { titus: 'eagle', devi: 'tvolley', sigrun: 'hunt', hrolf: 'lastRound' };
for (const champ of (process.env.CH || 'titus,devi,sigrun,hrolf').split(',')) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  const setup = () => page.evaluate(async () => {
    const { G } = window.__fb, st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js'), Wd = await import('/src/core/world.js');
    const p = G.player, s = G.teams[p.ti]; if (p.mounted) army.dismount(p, false);
    s.lvl = 7; stats.applyChamp(p); p.hp = p.max; s.cds = {}; p.uwind = null; for (const t of G.teams) if (t) t.thinkT = 1e9;
    const foeTi = [1, 2, 3].map(k => (p.ti + k) % 4).find(t => st.isEnemyTi(p.ti, t)), f = G.teams[foeTi].leader; window.__foe = f;
    if (f.mounted) army.dismount(f, false); f.dead = false; f.hp = f.max * .15; f.x = p.x + Math.sin(p.face) * 4; f.z = p.z + Math.cos(p.face) * 4; f.y = Wd.groundY(f.x, f.z); f.thinkT = 1e9; f.stun = 0;
  });
  await setup();
  const r = await page.evaluate(async key => {
    const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), U = await import('/src/render/ultfx.js'), p = G.player, f = window.__foe;
    window.__fb.G.player.uwind = null; const { bus } = await import('/src/core/state.js'); bus.on('fxmsg', e => { if (e.k === 'fxultoff') window.__lastOff = e.q; }); const b0 = U.ultStats.banners, fired = A.useAbility(p.ti, 'ult', { x: f.x, z: f.z });
    const cd0 = A.cdLeft(p.ti, 'ult'), x0 = p.x, z0 = p.z;
    window.__fb.step(6, 1 / 30, true); p.stun = 1; p.vx = 9; window.__fb.step(3, 1 / 30, true); // (0.3 s in: a stun and a shove try to land)
    const mid = { winding: !!p.uwind, stun: p.stun, moved: Math.hypot(p.x - x0, p.z - z0), early: !!p[key] };
    window.__fb.step(15, 1 / 30, true);
    return { why: window.__lastOff, fired, cd0, mid, after: !!p[key] || !!(p.rage && p.rage.d), winding: !!p.uwind, banner: U.ultStats.banners > b0 };
  }, busyKey[champ]);
  ok(r.fired && r.cd0 > 5, `${champ}: ult pressed, recharge runs from the press (${r.cd0.toFixed(1)} s)`);
  ok(r.mid.winding && !r.mid.early, `${champ}: winding up, the move not run yet at 0.3 s`);
  ok(r.mid.stun <= 0 && r.mid.moved < .05, `${champ}: not stunned or shoved in the wind-up (moved ${r.mid.moved.toFixed(2)} m)`);
  ok(r.after && !r.winding, `${champ}: the move ran after the wind-up ${r.after ? '' : JSON.stringify(r)}`);
  ok(r.banner, `${champ}: the banner showed`);
  if (champ === 'hrolf') { await frames(page, 6); const t = await page.evaluate(async () => (await import('/src/render/ragefx.js')).rageScreen()); ok(t === 0, `hrolf: Last Round tints no screen (${t})`); }
  // a death in the wind-up gives the recharge back
  await setup();
  const d = await page.evaluate(async () => {
    const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), p = G.player, f = window.__foe;
    A.useAbility(p.ti, 'ult', { x: f.x, z: f.z }); window.__fb.step(3, 1 / 30, true); p.hp = 0; p.dead = true; window.__fb.step(2, 1 / 30, true);
    return { cd: A.cdLeft(p.ti, 'ult'), winding: !!p.uwind };
  });
  ok(d.cd === 0 && !d.winding, `${champ}: dying in the wind-up gives the recharge back`);
  await page.close();
}
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
