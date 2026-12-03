// POSE1 + SKJ2 check: the ults' bodies (wind-up acts and poses set on every phone), Testudo's men step (walkV), and
// Skjaldborg's hold (cover behind, the striker staggered) and break (hits in front once, knocks down, his men +20%).
// Run from game/ with vite on 8766: node store/r_POSE1.mjs
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
async function battle(champ) {
  const page = await open(browser, 851, 393, { q: `?crown2=1&champ=${champ}`, quality: 'low' });
  await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
  for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
  await page.evaluate(async () => { const { G } = window.__fb, stats = await import('/src/champions/stats.js'), army = await import('/src/core/sim/army.js'); const p = G.player;
    if (p.mounted) army.dismount(p, false); G.teams[p.ti].lvl = 7; stats.applyChamp(p); p.hp = p.max; G.teams[p.ti].cds = {}; for (const t of G.teams) if (t) t.thinkT = 1e9; });
  return page;
}
// the wind-up's body on each champion
for (const [champ, want] of [['titus', 'act:ultRaise'], ['devi', 'act:volleyDraw'], ['sigrun', 'act:crouch'], ['hrolf', 'pose:chug']]) {
  const page = await battle(champ);
  const r = await page.evaluate(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), st = await import('/src/core/state.js'), p = G.player;
    const foeTi = [1, 2, 3].map(k => (p.ti + k) % 4).find(t => st.isEnemyTi(p.ti, t)), f = G.teams[foeTi].leader; f.dead = false; f.hp = f.max * .15; f.x = p.x + 3; f.z = p.z; f.thinkT = 1e9;
    A.useAbility(p.ti, 'ult', { x: f.x, z: f.z }); window.__frame(3); return { act: p.act && p.act.name, pose: p.posefx && p.posefx.name }; });
  const [k, n] = want.split(':'); ok((k === 'act' ? r.act : r.pose) === n, `${champ}: wind-up body ${want} (${JSON.stringify(r)})`);
  if (champ === 'hrolf') {
    const s = await page.evaluate(async () => {
      const { G } = window.__fb, sim = await import('/src/core/sim.js'), st = await import('/src/core/state.js'), M = await import('/src/core/sim/melee.js'), p = G.player; G.player.uwind = null; window.__fb.step(30, 1 / 30, true);
      const f = p.face, fw = (d, s = 0) => ({ x: p.x + Math.sin(f) * d + Math.cos(f) * s, z: p.z + Math.cos(f) * d - Math.sin(f) * s });
      const foeTi = [1, 2, 3].map(k => (p.ti + k) % 4).find(t => st.isEnemyTi(p.ti, t));
      const men = [0, 1, 2, 3, 4, 5].map(i => { const q = fw(2, (i - 2.5) * 1.2); const u = sim.mkUnit(p.ti, q.x, q.z, 'sword'); u.thinkT = 1e9; return u; });
      const foes = [0, 1, 2].map(i => { const q = fw(4.3, (i - 1) * 1.2); const u = sim.mkUnit(foeTi, q.x, q.z, 'foot'); u.thinkT = 1e9; u.face = f + Math.PI; return u; });
      G.teams[p.ti].rally = 100; window.__fb.rally(fw(8)); window.__fb.step(24, 1 / 30); // (formed, holding)
      const hold = men.some(o => o.testudo);
      const b = sim.mkUnit(p.ti, 0, 0, 'sword'); const B = men[0].testudo; b.x = B.fx - B.dx * 2.5; b.z = B.fz - B.dz * 2.5; b.thinkT = 1e9; // (one of his behind the front)
      const hp0 = b.hp; const atk = foes[0]; atk.x = b.x + B.dx * 6; atk.z = b.z + B.dz * 6; M.hit(atk, b, 1, { fixed: 40, kb: 0 }); const covered = hp0 - b.hp;
      const atk2 = foes[1]; atk2.stun = 0; M.hit(atk2, men[2], 1); const stag = atk2.stun;
      const hp = foes.map(o => o.hp); window.__fb.step(85, 1 / 30); // (the rest of the hold and the break)
      return { hold, covered, stag, hit: foes.filter((o, i) => o.hp < hp[i] || o.dead).length, buff: men.filter(o => o.skjaldT > G.T).length, walk: men.some(o => o.walkV) };
    });
    ok(s.hold, 'Skjaldborg: the wall forms and holds');
    ok(s.covered > 0 && s.covered <= 21, `Skjaldborg: a man behind the front takes half (${s.covered.toFixed(1)} of 40)`);
    ok(s.stag > 0, `Skjaldborg: a blow on the front staggers its striker (${s.stag})`);
    ok(s.hit >= 2, `Skjaldborg: the break hits the men in front (${s.hit} of 3)`);
    ok(s.buff >= 4, `Skjaldborg: his men hit harder after (${s.buff})`);
  }
  await page.close();
}
// Testudo's men step: they carry a walking speed while the block marches
{ const page = await battle('titus');
  const w = await page.evaluate(async () => { const { G } = window.__fb, sim = await import('/src/core/sim.js'), p = G.player;
    const men = [0, 1, 2, 3].map(i => { const u = sim.mkUnit(p.ti, p.x + (i - 1.5) * 1.2, p.z - 2, 'foot'); u.thinkT = 1e9; return u; });
    G.teams[p.ti].rally = 100; window.__fb.rally({ x: p.x + Math.sin(p.face) * 10, z: p.z + Math.cos(p.face) * 10 }); window.__fb.step(40, 1 / 30);
    return Math.max(...men.map(o => (o.walkV && o.walkV.v) || 0)); });
  ok(w > 1, `Testudo: marching men walk (${w.toFixed(2)} m/s)`);
  await page.close(); }
await browser.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
