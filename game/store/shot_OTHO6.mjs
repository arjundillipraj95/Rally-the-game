// OTHO6 look, phone 851x393, to /tmp/o6/: 1 Otho on foot with Autootho and fabri; 2 in the Wind-up Cart; 3 a net
// thrown and one sprung (men tied); 4 two scorpions; 5 the Giant Ballista; 6 the Mega Autootho. Run from game/.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { open, frames } from './stage.mjs';
mkdirSync('/tmp/o6', { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho', quality: 'low' });
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const ev = (f, a) => page.evaluate(f, a);
const shot = async (n, f) => { await frames(page, f); await page.screenshot({ path: `/tmp/o6/${n}.png` }); };
await ev(async () => {
  const { G } = window.__fb, stats = await import('/src/champions/stats.js'), sim = await import('/src/core/sim.js');
  const me = G.player; G.teams[me.ti].lvl = 7; stats.applyChamp(me); me.hp = me.max; for (const s of G.teams) if (s) s.thinkT = 1e9;
  for (const u of G.units) if (!u.leader && u.ti === me.ti) u.dead = true;
  { const nav = await import('/src/core/nav.js'), h = G.holds.filter(q => q.kind === 'castle').sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
    const a = Math.atan2(me.z - h.z, me.x - h.x); for (let d = 16; d < 40; d += 2) { const x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; if (nav.walkable(x, z)) { me.x = x; me.z = z; me.face = Math.atan2(h.x - x, h.z - z); break; } }
    for (const u of G.units) if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 30) { u.x += 300; u.z += 300; } }
  window.__mine = [];
  for (let k = 0; k < 6; k++) { const u = sim.mkUnit(me.ti, me.x + (k % 3 - 1) * 1.5, me.z - 3 - Math.floor(k / 3) * 1.5, 'foot'); u.thinkT = 1e9; window.__mine.push(u); }
  const h = G.holds.find(q => q.kind === 'castle'); window.__h0 = h.owner; h.owner = G.ALLY[(await import('/src/core/state.js')).colorOf(me.ti)];
  for (let k = 0; k < 2; k++) { const u = sim.mkUnit(me.ti, me.x + (k ? 3 : -3), me.z - 1, 'arch'); u.thinkT = 1e9; }
});
await shot('1-otho-army', 30);
await ev(async () => { const { G } = window.__fb, army = await import('/src/core/sim/army.js'), me = G.player; const hh = { id: ++G.horseN, x: me.x, z: me.z, face: 0, state: 'coming', rider: me, t: 0, spd: 0, ti: me.ti, fall: 1 }; G.horses.push(hh); army.mountUp(me, hh); });
await shot('2-cart', 20);
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), army = await import('/src/core/sim/army.js'), sim = await import('/src/core/sim.js'), st = await import('/src/core/state.js'), me = G.player;
  army.dismount(me, false); const e = [1, 2, 3].map(k => (me.ti + k) % 4).find(t => st.isEnemyTi(me.ti, t)), f = me.face;
  A.useAbility(me.ti, 'sp1', { x: me.x + Math.sin(f) * 6 - Math.cos(f) * 3, z: me.z + Math.cos(f) * 6 + Math.sin(f) * 3 });
  for (let k = 0; k < 20; k++) window.__fb.step(1);
  A.useAbility(me.ti, 'sp1', { x: me.x + Math.sin(f) * 6 + Math.cos(f) * 3, z: me.z + Math.cos(f) * 6 - Math.sin(f) * 3 });
  for (let k = 0; k < 30; k++) window.__fb.step(1);
  const n = G.nets[1]; for (let k = 0; k < 3; k++) { const u = sim.mkUnit(e, n.x + (k - 1) * .8, n.z, 'foot'); u.thinkT = 1e9; u.hp = u.max = 500; } });
await shot('3-nets', 12);
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player, f = me.face;
  A.useAbility(me.ti, 'sp2', { x: me.x + Math.sin(f) * 4 - Math.cos(f) * 3, z: me.z + Math.cos(f) * 4 + Math.sin(f) * 3 }); G.teams[me.ti].cds.sp2 = 0;
  A.useAbility(me.ti, 'sp2', { x: me.x + Math.sin(f) * 4 + Math.cos(f) * 3, z: me.z + Math.cos(f) * 4 - Math.sin(f) * 3 }); });
await shot('4-scorpions', 20);
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player, f = me.face; G.teams[me.ti].cds.ult = 0; A.useAbility(me.ti, 'ult', { x: me.x + Math.sin(f) * 5, z: me.z + Math.cos(f) * 5 }); });
await shot('5-ballista', 40);
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player; G.teams[me.ti].rally = 100; const MG = await import('/src/core/sim/mega.js'); window.__mg = [A.blocked(me.ti, 'armyUlt'), MG.autosNear(me, 15).length, G.units.filter(u => u.auto && !u.dead).length, A.useAbility(me.ti, 'armyUlt', { x: me.x, z: me.z - 3 })]; });
console.log(await ev(() => window.__mg));
await frames(page, 45); await ev(() => { const { G } = window.__fb, me = G.player, m = G.units.find(u => u.mega && !u.dead); if (m) { m.x = me.x + Math.sin(me.face) * 6; m.z = me.z + Math.cos(me.face) * 6; m.face = me.face + Math.PI; m.thinkT = 1e9; } });
await shot('6-mega', 6);
console.log(await ev(() => { const { G } = window.__fb; return G.units.filter(u => (u.auto || u.mega) && !u.dead).map(u => [u.id, u.mega | 0, !!u.merging, !!u.megaPlan, +(Math.hypot(u.x - G.player.x, u.z - G.player.z)).toFixed(1)]); }));
// 7: the machines and a net up close, nobody in the way
await ev(async () => { const { G } = window.__fb, A = await import('/src/core/sim/abilities.js'), me = G.player, C3 = (await import('/src/render/scene.js')).camera, f = Math.atan2(me.x - C3.position.x, me.z - C3.position.z) + Math.PI; /* (the world as drawn: mirrored to the camera's frame) */ for (const u of G.units) if (!u.leader && u.ti === me.ti) { u.x += 200; }
  document.querySelectorAll('.ftip,#fightTip,#tipLine,.tip').forEach(e => { e.style.display = 'none'; });
  G.nets = []; G.teams[me.ti].chg = { sp1: { n: 2, t: 0 }, sp2: { n: 2, t: 0 } }; G.teams[me.ti].cds = { sp1: 0, sp2: 0, ult: 0 };
  for (const w of G.wtowers) if (w.mk) w.hp = 0; for (let k = 0; k < 5; k++) window.__fb.step(1);
  A.useAbility(me.ti, 'sp1', { x: me.x + Math.sin(f) * 4, z: me.z + Math.cos(f) * 4 }); G.teams[me.ti].cds.sp2 = 0;
  A.useAbility(me.ti, 'sp2', { x: me.x + Math.sin(f) * 5 - Math.cos(f) * 3.5, z: me.z + Math.cos(f) * 5 + Math.sin(f) * 3.5 });
  me.uwind = null; A.useAbility(me.ti, 'ult', { x: me.x + Math.sin(f) * 6 + Math.cos(f) * 4, z: me.z + Math.cos(f) * 6 - Math.sin(f) * 4 }); });
await shot('7-machines-close', 50);
await ev(() => { const { G } = window.__fb, h = G.holds.find(q => q.kind === 'castle'); h.owner = window.__h0; });
await browser.close(); console.log('shots done');
