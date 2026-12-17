// HOME3 look: each champion on the home at phone size (851x393), Trio picked so both "+" places show, in his hold and
// at his flourish's peak. node store/shot_HOME3.mjs [outdir]
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
const dir = process.argv[2] || '/tmp/home3'; mkdirSync(dir, { recursive: true });
const PEAK = { titus: ['crossNod', .5], hrolf: ['hornSwig', 1.2], devi: ['arrowSight', 1.1], sigrun: ['axeTurn', .75], otho: ['tinkerWind', 1.7] };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [c, [fl, at]] of Object.entries(PEAK)) {
  const p = await b.newPage({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 2 });
  await p.goto(`http://127.0.0.1:8766/?fresh=1&champ=${c}`); await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#segFmt button[data-v="2"]')?.click());
  await p.evaluate(() => { const G = window.__fb.G, me = G.units.find(u => u.demo && u.kind === 'captain'); window.__homePose = { name: me.posefx.name, at: 0 }; });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${dir}/${c}.png` });
  await p.evaluate(([fl, at]) => { window.__homePose = { name: fl, at }; }, [fl, at]); await p.waitForTimeout(800);
  await p.screenshot({ path: `${dir}/${c}_flourish.png` });
  await p.close();
}
await b.close();
