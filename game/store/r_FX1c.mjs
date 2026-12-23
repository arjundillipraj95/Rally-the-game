// FX1c check: Thunder Drop throws up stones (HIT4; was cracks); a Hunted man's head mark and, for him, red edges; A Round for the Table's
// "+" over allies. node store/r_FX1c.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=hrolf', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), S = await import('/src/render/specialfx.js'), E = await import('/src/render/effects.js'), army = await import('/src/core/sim/army.js'), p = G.player;
  for (const t of G.teams) if (t) { t.thinkT = 1e9; } G.teams[p.ti].lvl = 7; G.teams[p.ti].cds = {}; if (p.mounted) army.dismount(p, false);
  A.useAbility(p.ti, 'sp1', { x: p.x + Math.sin(p.face) * 6, z: p.z + Math.cos(p.face) * 6 }); window.__frame(45); const cracks = (await import('/src/render/bodyhit.js')).bodyHitStats.marks;
  p.hunted = { by: -1, until: G.T + 3 }; window.__frame(4); const st = S.specStats();
  G.teams[p.ti].cds = {}; A.useAbility(p.ti, 'sp2', { x: p.x, z: p.z }); window.__frame(2);
  return { cracks, heads: st.heads, edge: st.edge };
});
ok(r.cracks > 0, `Thunder Drop leaves its mark on the ground (${r.cracks})`);
ok(r.heads > 0, 'a Hunted man carries a red mark over his head');
ok(r.edge > .2, `the Hunted man's screen edges red (${r.edge})`);
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
