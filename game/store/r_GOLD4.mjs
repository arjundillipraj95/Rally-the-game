// GOLD4 (Arjun 23 Dec): 3 gold a second and 1.5 a castle; the bounty on a side 5+ points ahead from 2:00 to 8:00 (150 for
// a champion, 100 to every army of the side that takes a castle of theirs, soldiers no more than before), with its call,
// its WANTED tag and its gold ring; and a beaten-off attack pays once, not every tick. Run from game/, dev server up.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const OUT = process.env.OUT || '/tmp/shots/'; import { mkdirSync } from 'fs'; mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await open(browser, 851, 393, { q: '?crown2=1&champ=titus', quality: 'high' }), errs = []; page.on('pageerror', e => errs.push(e.message));
await page.click('#segMode button[data-v="crown"]'); await page.click('#goBtn'); await page.evaluate(() => { window.__noRender = true; }); await frames(page, 20);
for (let k = 0; k < 40 && (await page.evaluate(() => window.__fb.G.T)) < 16; k++) await frames(page, 30);
const r = await page.evaluate(async () => {
  const { G } = window.__fb, st = await import('/src/core/state.js'), cfg = await import('/src/config.js'), B = await import('/src/core/sim/bounty.js'), sc = await import('/src/core/sim/score.js'), c2 = await import('/src/core/sim/crown2.js'), H = await import('/src/core/sim/holds.js'), siege = await import('/src/core/sim/siege.js');
  const o = {}, me = G.player, my = G.ALLY[st.colorOf(me.ti)], foes = G.teams.map((t, i) => i).filter(i => G.teams[i] && G.teams[i].active && G.ALLY[st.colorOf(i)] !== my), f = foes[0], fa = G.ALLY[st.colorOf(f)]; window.__f = f;
  for (const t of G.teams) if (t) t.thinkT = 1e9; const msgs = window.__msgs = []; st.bus.on('msg', m => msgs.push([m.k, ...m.a]));
  o.inc = [cfg.CROWN2.income, cfg.CROWN2.gold.castle, cfg.CROWN2.gold.village];
  const castles = G.holds.filter(h => h.kind === 'castle'); for (const h of G.holds) { h.owner = -1; h.prog = 0; h.cap = -1; }
  const at = t => { G.T = t; return B.wantedSide(); }, K = G.c2; K.kills = {}; K.chestPts = {}; K.chestPts[fa] = 4;
  o.lead4 = at(200); K.chestPts[fa] = 5; o.lead5 = at(201) === fa; o.early = at(119); o.on = at(121) === fa; o.last = at(479.5) === fa; o.night = at(480.2);
  // the kill: his killer's army is paid 150; a soldier of theirs 20 to a champion, 8 to a man; nobody of the others pays more
  const s = G.teams[me.ti], L = G.teams[f].leader; G.T = 200; const pay = v => { const g = s.gold; v.shieldT = 0; v.iframeT = 0; v.marchT = 0; sc.die(v, me, 0); return Math.round(s.gold - g); };
  const sol = G.units.find(u => !u.dead && u.ti === f && !u.leader); o.man = sol ? pay(sol) : null; msgs.length = 0; o.champ = pay(L); o.goldMsg = msgs.find(m => m[0] === 'gold'); o.capDown = msgs.find(m => m[0] === 'capDown');
  const other = foes.find(i => G.ALLY[st.colorOf(i)] !== fa && G.teams[i].leader && !G.teams[i].leader.dead); G.T = 202; K.chestPts[fa] = 12; o.plain = other != null ? pay(G.teams[other].leader) : 'two sides only';
  // a castle of the leaders taken
  const h = castles[0]; h.owner = fa; h.by = f; G.teams[f].gold = 0; G.T = 210; const g = H.sideArmies(my).map(i => G.teams[i].gold); msgs.length = 0; const per = new Map([[me.ti, 3]]); c2.c2Take(h, my, per); o.took = H.sideArmies(my).map((i, k) => Math.round(G.teams[i].gold - g[k])); o.castleMsg = msgs.find(m => m[0] === 'bountyCastle');
  const h2 = castles[1]; h2.owner = -1; const g2 = H.sideArmies(my).map(i => G.teams[i].gold); c2.c2Take(h2, my, per); o.neutral = H.sideArmies(my).map((i, k) => Math.round(G.teams[i].gold - g2[k]));
  // the held castle: an attack beaten off, the circle still emptying for 10 s
  G.units.forEach(u => { if (!u.dead && Math.hypot(u.x - h.x, u.z - h.z) < 40) { u.x += 300; } });
  h.owner = my; h.cap = fa; h.prog = .5; h.siege = 300; h.calmT = 300; h.heldT = -99; let T = 300; const g3 = s.gold; msgs.length = 0;
  for (let k = 0; k < 600; k++) { T += 1 / 30; G.T = T; h.prog = Math.max(.01, h.prog - .0005); siege.siegeTick(); } o.held = Math.round(s.gold - g3); o.heldN = msgs.filter(m => m[0] === 'castleHeld').length;
  h.prog = 0; h.cap = -1; for (const x of G.holds) x.owner = -1; K.chestPts = {}; K.kills = {}; K.wantedNow = -1; K.wantedSaid = {}; return o;
});
ok(r.inc[0] === 3 && r.inc[1] === 1.5 && r.inc[2] === 1, `income ${r.inc.join(' / ')} (base, castle, village)`);
ok(r.lead4 === -1 && r.lead5, 'a side 4 points ahead is not wanted, 5 ahead is');
ok(r.early === -1 && r.on && r.last && r.night === -1, 'from 2:00 until 8:00');
ok(r.champ === 150 && r.man === 20, `a champion of theirs pays ${r.champ}, a man ${r.man}`);
ok(r.goldMsg && r.goldMsg[4] === 150 && r.goldMsg[5] === 1 && r.capDown[3] === 150, 'the killer and the feed are told');
ok(r.plain === 50 || typeof r.plain === 'string', `another side's champion: ${r.plain}`);
ok(r.took.every((v, i) => v >= 100) && r.castleMsg && r.took.reduce((a, b) => a + b, 0) - r.neutral.reduce((a, b) => a + b, 0) === 100 * r.took.length, `a castle of theirs: ${r.took} against ${r.neutral} for a neutral one`);
ok(r.held === 60 && r.heldN === 1, `an attack beaten off pays ${r.held} once in 20 s (was every tick)`);
// what the players see: the enemy side wanted, then your own
const shot = async (mine, name) => {
  await page.evaluate(async mine => {
    const { G } = window.__fb, st = await import('/src/core/state.js'), P = G.player, my = G.ALLY[st.colorOf(P.ti)], fa = G.ALLY[st.colorOf(window.__f)], u = G.teams[window.__f].leader;
    for (const t of G.teams) if (t) t.leaderDeadT = 99; P.dead = false; P.hp = P.max; const f = G.layout.fields[0]; P.marchT = 0; P.x = f.x; P.z = f.z; P.face = (await import('/src/render/camera.js')).cam.yaw; G.T = Math.max(G.T, 200); u.dead = false; u.deadT = 0; u.hp = u.max * .7; u.hidden = false; u.fog = false; u.mounted = false; u.y = P.y; u.vy = 0;
    G.units.forEach(o => { if (o !== P && o !== u && !o.dead && Math.hypot(o.x - f.x, o.z - f.z) < 30) o.x += 200; });
    G.c2.chestPts = { [mine ? my : fa]: 7 }; G.c2.wantedNow = -1; G.c2.wantedSaid = {}; window.__u = u; window.__noRender = false;
  }, mine);
  for (let k = 0; k < 50; k++) await page.evaluate(() => { const { G } = window.__fb, P = G.player, u = window.__u; u.x = P.x + Math.sin(P.face) * 7 - Math.cos(P.face) * 4; u.z = P.z + Math.cos(P.face) * 7 + Math.sin(P.face) * 4; u.vx = u.vz = 0; u.face = P.face + Math.PI; u.pending = null; u.stun = .2; P.vx = P.vz = 0; window.__frame(1); });
  await page.screenshot({ path: OUT + name });
};
await shot(false, 'GOLD4_enemy.png'); const said = await page.evaluate(() => window.__msgs.filter(m => m[0] === 'wantedOn').length); ok(said >= 1, 'the call is made');
await shot(true, 'GOLD4_own.png');
ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | ')); await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
