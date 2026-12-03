// HROLF2 check: his rammers grip their beam (pose 'carry'); his sweeps go two-handed and the third is the belly shove;
// a mounted Thunder Drop runs (Gristle bounds). node store/r_HROLF2.mjs (vite on 8766)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=hrolf', quality: 'low' });
let errs = 0; page.on('pageerror', () => errs++);
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const { G } = window.__fb, sim = await import('/src/core/sim.js'), army = await import('/src/core/sim/army.js'), A = await import('/src/core/sim/abilities.js'), p = G.player;
  for (const t of G.teams) if (t) t.thinkT = 1e9; G.teams[p.ti].lvl = 7; G.teams[p.ti].cds = {}; if (p.mounted) army.dismount(p, false);
  const rams = [0, 1].map(i => { const u = sim.mkUnit(p.ti, p.x + 2 + i, p.z + 1.5, 'ram'); u.thinkT = 1e9; return u; }); window.__frame(4);
  const carry = rams.filter(o => o.posefx && o.posefx.name === 'carry').length;
  const seen = []; for (let i = 0; i < 3; i++) { window.__fb.attack(); for (let k = 0; k < 8; k++) { window.__frame(1); if (p.posefx) { seen.push(p.posefx.name); break; } } for (let k = 0; k < 40 && p.cd > 0; k++) window.__frame(1); }
  const h = { id: ++G.horseN, x: p.x, z: p.z, face: p.face, state: 'coming', rider: p, t: 0, spd: 0, ti: p.ti, fall: 1 }; G.horses.push(h); army.mountUp(p, h);
  G.teams[p.ti].cds = {}; const td = A.useAbility(p.ti, 'sp1', { x: p.x + Math.sin(p.face) * 6, z: p.z + Math.cos(p.face) * 6 }); window.__frame(40);
  return { carry, seen, td, mounted: p.mounted };
});
ok(r.carry === 2, `his rammers grip their beam (${r.carry} of 2)`);
ok(r.seen.includes('twoHand'), `his sweeps go two-handed (${r.seen})`);
ok(r.seen.includes('bellyShove'), `the third blow is the belly shove (${r.seen})`);
ok(r.td && errs === 0, `a mounted Thunder Drop runs clean (fired ${r.td}, mounted ${r.mounted}, errors ${errs})`);
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
