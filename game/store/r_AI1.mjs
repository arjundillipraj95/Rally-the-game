// AI1: at night a computer captain at the god dragon hurts it, even if he was carrying javelins with none left (before,
// a javelin captain stood at the glacier throwing for ever). Every other captain
// is kept away so the blows are his. At a nexus, if his blows do nothing for 6 s, he turns guard (hunts the nearest enemy captain).
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 640, 360, { q: '?crown2=1' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.evaluate(() => { window.__noRender = true; });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 2);
const r = await page.evaluate(() => { const { G } = window.__fb;
  while (G.T < 487 && G.state === 'play') window.__fb.step(30);
  const D = G.c2.breaks.find(b => b.kind === 'dragon'), cap = G.units.find(u => u.leader && !u.human && !u.dead && G.ALLY[u.ti % 4] !== D.a), hp0 = D.hp, away = at => { for (const u of G.units) if (u !== cap && !u.dead && !u.neutral && Math.hypot(u.x - at.x, u.z - at.z) < 24) { u.x = at.x + 60; u.z = at.z + 60; } };
  cap.weapon = 'jav'; if (G.teams[cap.ti]) G.teams[cap.ti].weapon = 'jav'; cap.javAmmo = null; // (as seen stuck: javelin count null, he throws for ever)
  for (let k = 0; k < 300; k++) { cap.hp = cap.max; cap.dead = false; if (Math.hypot(cap.x, cap.z) > 14) { cap.x = 7; cap.z = 0; } away(D); window.__fb.step(1); }
  const hp1 = D.hp, phase = G.c2.phase, wpn = cap.weapon, gl = G.c2.breaks.find(b => b.kind === 'nexus' && b.hp > 0 && G.ALLY[b.c] !== G.ALLY[cap.ti % 4]); G.holds.find(h => h.kind === 'castle' && h.mid && h.side === gl.c).owner = G.ALLY[cap.ti % 4];
  // if his blows do nothing (his swing held back here, as when stuck), after 6 s he turns guard and hunts an enemy captain
  for (let k = 0; k < 240; k++) { if (!(cap.huntT > G.T)) { cap.hp = cap.max; cap.x = gl.x + gl.r + 1; cap.z = gl.z; cap.vx = cap.vz = 0; cap.cd = 9; cap.pending = null; away(gl); } window.__fb.step(1); }
  const plan = G.teams[cap.ti].plan;
  return { phase, hp0, hp1, wpn, guard: cap.huntT > G.T, plan: plan && plan.kind, tgt: plan && plan.target && plan.target.leader }; });
ok(r.phase === 'night', `it's night (${r.phase})`);
ok(r.hp1 < r.hp0, `a javelin captain at the dragon hurts it: ${Math.round(r.hp0)} -> ${Math.round(r.hp1)} in 10 s, now with his ${r.wpn}`);
ok(r.guard && r.plan === 'hunt' && r.tgt, `blows doing nothing for 6 s: he turns guard and hunts an enemy captain (${r.plan})`);
ok(!errs.length, `no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
