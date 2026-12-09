// OTHO5 (Arjun 9 Dec) the Mega Autootho: 3+ Autootho in the band (at most 10 merge; extras stay); hit 40 + 7 each at
// 0.85 a second (3/6/10: 61/82/110), health their summed health x1.5 (383/765/1275 from fresh base Autootho), about
// 3.5 m/s; the places stay locked until it falls; each blow sweeps a 3 m arc, soldiers staggered 0.4 s; can't be
// shoved; one at a time. Run from game/.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=otho&botchamp=titus', quality: 'low' }), errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const F = window.__fb, { G } = F, sim = await import('/src/core/sim.js'), A = await import('/src/core/sim/abilities.js'), army = await import('/src/core/sim/army.js');
  const st = await import('/src/core/state.js'), stats = await import('/src/champions/stats.js'), MG = await import('/src/core/sim/mega.js'), M = await import('/src/core/sim/melee.js'), MT = await import('/src/core/sim/match.js');
  const me = G.player, o = {}, ti = me.ti;
  const e = [1, 2, 3].map(k => (ti + k) % 4).find(t => st.isEnemyTi(ti, t));
  for (const q of G.teams) if (q) q.thinkT = 1e9;
  G.units.forEach(u => { if (u !== me && !u.dead && Math.hypot(u.x - me.x, u.z - me.z) < 60) { u.x += 400; u.z += 400; } });
  G.teams[ti].lvl = 7; stats.applyChamp(me); o.base = Math.round(sim.mkUnit(ti, 0, 0, 'foot').max);
  const run = t => { for (let k = 0; k < t * 30; k++) F.step(1); };
  const clear = () => { for (const u of G.units) if (!u.dead && !u.leader && u.ti === ti) { u.dead = true; } G.units = G.units.filter(u => !(u.dead && u.ti === ti && !u.leader)); };
  const autos = n => { const out = []; for (let k = 0; k < n; k++) { const a = sim.mkUnit(ti, me.x + (k % 4) - 1.5, me.z + 3 + Math.floor(k / 4), 'foot'); a.thinkT = 1e9; out.push(a); } return out; };
  const fire = () => { G.teams[ti].rally = 100; return A.useAbility(ti, 'armyUlt', { x: me.x, z: me.z + 4 }); };
  const one = n => { clear(); const a = autos(n), base = a.reduce((s, u) => s + u.hp, 0); const f = fire(); run(1.2); const m = MG.megaOf(ti); return { f, n: m && m.mega, hit: m && m.dmg, hp: m && Math.round(m.max), base: Math.round(base * 1.5), left: G.units.filter(u => !u.dead && u.auto && !u.mega && u.ti === ti).length, places: MT.armyPlaces(ti), rate: m && +(1 / m.gap).toFixed(2), spd: m && m.spd, m }; };
  clear(); autos(2); o.two = fire();
  const a3 = one(3); o.m3 = { ...a3, m: undefined }; o.oneAtATime = (autos(3), !fire());
  const a6 = one(6); o.m6 = { ...a6, m: undefined };
  const a12 = one(12); o.m12 = { ...a12, m: undefined };
  // its blow sweeps: three enemy footmen in front take it, soldiers staggered; it can't be shoved
  const G1 = a12.m; G1.face = 0; G1.x = me.x; G1.z = me.z; const men = [-1, 0, 1].map(k => { const v = sim.mkUnit(e, G1.x + k * 1.2, G1.z + 2, 'foot'); v.hp = v.max = 1000; v.thinkT = 1e9; v.stun = 0; return v; });
  M.hit(G1, men[1], 1); o.sweep = men.map(v => Math.round(1000 - v.hp)); o.stag = men.map(v => +v.stun.toFixed(2));
  G1.vx = G1.vz = 0; army.push(G1, 30, 0, .5); o.shoved = Math.abs(G1.vx) > 0;
  // destroyed: its places come free
  const p0 = MT.armyPlaces(ti); G1.hp = 0; const { die } = await import('/src/core/sim/score.js'); die(G1, null, 0); run(.2); o.freed = p0 - MT.armyPlaces(ti);
  return o;
});
console.log(JSON.stringify(r));
ok(!r.two, 'needs 3 Autootho');
ok(r.m3.f && r.m3.n === 3 && r.m3.hit === 61 && r.m3.hp === r.m3.base && r.m3.rate === .85 && r.m3.spd === 3.5, `3: ${JSON.stringify(r.m3)}`);
ok(r.m6.hit === 82 && r.m6.hp === r.m6.base, `6: hit ${r.m6.hit}, health ${r.m6.hp}`);
ok(r.m12.n === 10 && r.m12.hit === 110 && Math.abs(r.m12.hp - r.m12.base / 12 * 10) <= 1 && r.m12.left === 2 && r.m12.places === 12, `12 in the band: 10 merge, 2 stay, places ${r.m12.places}`);
ok(r.oneAtATime, 'one at a time');
ok(r.sweep.every(d => d >= 105 && d <= 115) && r.stag.every(s => s >= .39), `the blow sweeps the arc: ${r.sweep}, staggered ${r.stag}`);
ok(!r.shoved, 'can\'t be shoved');
ok(r.freed === 10, `destroyed: its 10 places free (${r.freed})`);
ok(!errs.length, `no page errors ${errs.slice(0, 3)}`);
await browser.close(); process.exit(fails ? 1 : 0);
