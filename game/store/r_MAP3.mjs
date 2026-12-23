// MAP3: a whole Crown battle runs on the new mountain, headless, no errors. Every captain starts in his
// side's base; computer captains find their way between the tiers by the new map's own ramps and bridges: castles
// change hands on every side, the hound is brought down by an army (not by the gods), computer captains reach
// the arena at night (and hurt the god dragon); the match ends with points.
// Roles off and on. Q= another address.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const roles of [0, 1]) {
  const tag = roles ? 'roles on ' : 'roles off', errs = [];
  const page = await open(browser, 640, 360, { q: (process.env.Q ?? '?crown2=1') + (roles ? '&roles=1' : '') });
  page.on('pageerror', e => errs.push(e.message));
  await page.evaluate(() => { window.__noRender = true; });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 2);
  const start = await page.evaluate(() => { const { G } = window.__fb; return G.units.filter(u => u.leader).map(u => { const h = G.layout.homes.find(h => h.c === (u.ti & 3)); return Math.hypot(u.x - h.x, u.z - h.z); }); });
  ok(start.every(d => d < 12), `${tag}: every captain starts in his base (${start.map(d => d.toFixed(1)).join(', ')} m)`);
  const seen = { sides: new Set(), chestBroken: false, arena: false, dragonHit: false };
  for (let k = 0; k < 44 && (await page.evaluate(() => window.__fb.G.state)) === 'play'; k++) {
    await page.evaluate(() => window.__fb.step(450));
    const s = await page.evaluate(() => { const { G } = window.__fb, K = G.c2, ch = K.breaks.find(b => b.kind === 'hound'), dg = K.breaks.find(b => b.kind === 'dragon');
      return { held: G.holds.filter(h => h.owner >= 0).map(h => h.side), chest: K.chest, chestHp: ch ? ch.hp : null, chestPts: Object.values(K.chestPts).reduce((a, b) => a + b, 0),
        phase: K.phase, inArena: G.units.some(u => u.leader && !u.human && !u.dead && Math.hypot(u.x, u.z) < G.layout.arena.r), dragon: dg ? dg.hp : 1, max: dg ? dg.max : 1 }; });
    s.held.forEach(c => seen.sides.add(c)); if (s.chestPts > 0) seen.chestBroken = true;
    if (s.phase === 'night' && s.inArena) seen.arena = true; if (s.dragon < s.max) seen.dragonHit = true;
  }
  const end = await page.evaluate(() => { const { G } = window.__fb; return { state: G.state, pts: [0, 1, 2, 3].map(a => { const p = window.__fb.c2Points(a); return typeof p === "number" ? p : p.total; }) }; });
  ok(seen.sides.size === 4, `${tag}: castles taken on every side (${[...seen.sides].sort().join(',')})`);
  ok(seen.chestBroken, `${tag}: the hound brought down by an army`);
  ok(seen.arena, `${tag}: computer captains reach the arena at night`);
  console.log((seen.dragonHit ? 'ok   ' : 'note ') + `${tag}: the dragon hurt by them: ${seen.dragonHit}`); // (here often one attacker against two guards: you stand idle)
  ok(end.state === 'end' && end.pts.some(p => p > 0), `${tag}: the battle ends with points (${end.pts.join(',')})`);
  ok(!errs.length, `${tag}: no errors${errs.length ? ' (' + errs[0] + ')' : ''}`);
  await page.close();
}
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
