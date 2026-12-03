// FX1b check: each champion's army ult: the caster's camera pulled wide, the bubbles cleared, its men marked; Arrow
// storm's sky darkens. node store/r_FX1b.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const champ of (process.env.CH || 'titus,devi,sigrun,hrolf').split(',')) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  const r = await page.evaluate(async champ => {
    window.addEventListener('error', e => { window.__err = String(e.message); }); const { G } = window.__fb, sim = await import('/src/core/sim.js'), C = await import('/src/render/camera.js'), AF = await import('/src/render/armyfx.js'), BT = await import('/src/render/banter.js'), p = G.player;
    G.teams[p.ti].lvl = 7; G.teams[p.ti].cds = {}; for (const t of G.teams) if (t) t.thinkT = 1e9; if (p.mounted) (await import('/src/core/sim/army.js')).dismount(p, false);
    const kind = champ === 'devi' ? 'arch' : champ === 'sigrun' ? 'cav' : champ === 'hrolf' ? 'sword' : 'foot';
    for (let i = 0; i < 6; i++) { const u = sim.mkUnit(p.ti, p.x + (i - 2.5) * 1.3, p.z - 2, kind); u.thinkT = 1e9; }
    BT.bubbles.push({ u: p, text: 'x', t: 0, dur: 9 });
    G.teams[p.ti].rally = 100; const AB = await import('/src/core/sim/abilities.js'); window.__why = AB.blocked(p.ti, 'armyUlt'); window.__fb.rally({ x: p.x + Math.sin(p.face) * 8, z: p.z + Math.cos(p.face) * 8 }); const tst0 = G.units.filter(o => o.testudo).length, r0 = G.teams[p.ti].rally;
    window.__frame(3); const wide = C.ultCam.want ? C.ultCam.want[0] : 0, rum0 = AF.armyStats().rumbles; window.__frame(30);
    return { wide, ...AF.armyStats(), rumbles: rum0, bubbles: BT.bubbles.length, rally: G.teams[p.ti].rally, tst: G.units.filter(o => o.testudo).length, err: window.__err, tst0, r0, why: window.__why, men: G.units.filter(o => o.ti === p.ti && !o.leader && !o.dead && Math.hypot(o.x - p.x, o.z - p.z) < 6).length };
  }, champ);
  ok(r.wide > 1.1, `${champ}: your camera pulled wide (${r.wide})`);
  ok(r.marks > 0, `${champ}: its men marked (${r.marks})`);
  ok(r.bubbles === 0, `${champ}: the bubbles cleared`);
  if (champ === 'devi') ok(r.skies > 0, 'devi: the sky darkens over the storm');
  if (champ === 'sigrun') ok(r.rumbles > 0, 'sigrun: the form-up rumbles');
  await page.close();
}
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
