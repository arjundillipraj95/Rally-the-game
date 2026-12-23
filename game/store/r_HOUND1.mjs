// HOUND1: the Gatehound in the summit's arena (rules: core/sim/hound.js, numbers: config/hound.js). One battle, one
// champion with it, everyone else kept far away; each check stages one thing. (node store/r_HOUND1.mjs)
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
async function battle() {
  const p = await open(br, 640, 360, { q: (process.env.Q ?? '?crown2=1') + '&champ=titus' });
  await p.evaluate(() => { window.__noRender = true; });
  await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 2);
  await p.evaluate(async () => {
    const S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/hound.js'), ...await import('/src/core/sim/melee.js'), ...await import('/src/core/sim/army.js'), ...await import('/src/core/sim/match.js') }, C = await import('/src/config.js'), st8 = await import('/src/core/state.js'), W = await import('/src/core/world.js'); const { G } = window.__fb, me = G.player;
    window.__msgs = []; st8.bus.on('msg', m => window.__msgs.push([m.k, ...(m.a || [])]));
    const T = window.T = { S, C, G, me, st8, H: C.HOUND, W, near: new Set([me]), at: null, b: () => S.houndOf(),
      // n steps; everybody but those in `near` is kept out of the way; me stands at T.at ([x, z] or f(b))
      step(n = 1, each) { for (let i = 0; i < n; i++) { for (const u of G.units) if (!u.neutral && !T.near.has(u)) { u.x = 70; u.z = 70; } const b = T.b(); if (T.at) { const q = typeof T.at === 'function' ? T.at(b) : T.at; me.x = q[0]; me.z = q[1]; } me.hp = me.max; window.__fb.step(1); if (each && each(T.b()) === false) return i; } return n; },
      till(st, max = 900) { let ok = false; T.step(max, b => b && b.st === st ? (ok = true, false) : undefined); return ok; },
      idle(b) { b.st = 'idle'; b.t0 = G.T; b.biteT = b.pounceT = b.chargeT = G.T + 999; } };
  });
  return p;
}
let p = await battle();
// it lands after the lake has run off
const land = await p.evaluate(() => { const { G } = T; G.T = 299.5; let first = null; T.step(260, b => { if (b && first == null) { first = G.T; return false; } }); const b = T.b(); const from = [b.x, b.z];
  T.till('idle', 200); return { first, from, at: [b.x, b.z], ar: G.layout.arena.r, hp: b.hp, chest: G.c2.chest, msgs: window.__msgs.map(m => m[0]), kinds: G.units.filter(u => u.kind === 'hound').length }; });
ok(land.first > 304 && land.first < 305.5, `it lands at ${land.first && land.first.toFixed(1)} s, once the lake has drained`);
ok(land.kinds === 1 && land.chest === 1 && land.hp === 10000, `one hound, ${land.hp} health`);
ok(Math.hypot(...land.from) < 8 && Math.hypot(...land.at) > land.ar * .4, `out of the gate in the middle to its spot (${Math.hypot(...land.at).toFixed(1)} m out)`);
ok(land.msgs.includes('c2chestUp'), 'its arrival is called');
// how much of a blow it takes
const dmg = await p.evaluate(() => { const { S, me, G } = T, b = T.b(), u = b.units[0]; T.idle(b); const man = G.units.find(o => o.ti === me.ti && !o.leader && !o.dead), one = (a, st) => { b.st = st; return S.houndX(a, u); };
  const r = { cap: one(me, 'idle'), man: one(man, 'idle'), capD: one(me, 'dazed'), manD: one(man, 'dazed') };
  T.idle(b); T.at = b => [b.x + 6, b.z]; T.step(2); const x0 = b.x, z0 = b.z; u.stun = 3; u.slowUntil = G.T + 9; u.netUntil = G.T + 9; S.push && S.push(u, 30, 0, 0); T.step(1); r.free = !u.stun && !(u.slowUntil > G.T) && !(u.netUntil > G.T); T.step(10); r.moved = b.z - z0; const h0 = u.hp; S.hit(me, u, 1, { fixed: 100, kb: 3 }); r.took = h0 - u.hp; r.stag = u.stun || 0; return r; });
ok(dmg.cap === 1 && dmg.man === .5, `a champion's blow counts whole, a soldier's half (${dmg.cap}, ${dmg.man})`);
ok(dmg.capD === 1.5 && dmg.manD === .75, `dazed, it takes half as much again (${dmg.capD}, ${dmg.manD})`);
ok(dmg.free, 'nothing stuns, slows or nets it');
ok(Math.abs(dmg.moved) < .6 && !dmg.stag, `nothing pushes it (${dmg.moved.toFixed(2)} m)`);
ok(dmg.took > 80 && dmg.took < 130, `a 100 blow from a champion: ${Math.round(dmg.took)}`);
// bite and pounce
const hurt = await p.evaluate(() => { const { S, me, G, H } = T, b = T.b(), r = {}; const run = (st, at, n) => { let low = me.max; const max = me.max; for (let i = 0; i < n; i++) { T.step(1, () => { low = Math.min(low, me.hp); }); } return max - low; };
  T.idle(b); b.biteT = 0; T.at = b => [b.x + Math.sin(b.face) * 3.5, b.z + Math.cos(b.face) * 3.5]; r.bite = run('bite', 0, 30); b.biteT = G.T + 999;
  T.till('idle'); T.idle(b); const spot = [b.x, b.z + 9]; T.at = spot; b.pounceT = 0; r.crouch = T.till('crouch', 40); const t0 = G.T; r.aim = Math.hypot(b.ax - spot[0], b.az - spot[1]); T.till('leap', 60); r.warn = G.T - t0; T.at = null; r.pounce = run('', 0, 25); 
  T.till('idle'); T.idle(b); b.x = 8; b.z = 0; T.at = [8, 9]; b.pounceT = 0; T.till('crouch', 40); T.at = [15, 4]; r.dodged = run('', 0, 60); return r; });
ok(hurt.bite > 15 && hurt.bite < 60, `the bite takes ${Math.round(hurt.bite)}`);
ok(hurt.crouch && hurt.aim < .5 && Math.abs(hurt.warn - 1) < .1, `the pounce is marked on him ${hurt.warn.toFixed(2)} s ahead`);
ok(hurt.pounce > 20 && hurt.pounce < 75, `standing in the circle costs ${Math.round(hurt.pounce)}`);
ok(hurt.dodged === 0, `out of the circle in time: ${hurt.dodged}`);
// half health: the howl, one ghost for each side, and then it charges
const rage = await p.evaluate(() => { const { me, G, H } = T, b = T.b(), u = b.units[0], r = {}; T.till('idle'); T.idle(b); T.at = b => [b.x + 7, b.z]; u.hp = u.max * .5; r.howl = T.till('howl', 30); T.till('idle', 120);
  r.ghosts = b.units.slice(1).filter(g => g && !g.dead).length; r.prey = b.units.slice(1).map(g => g && g.prey).join(); r.rage = b.rage; r.said = window.__msgs.some(m => m[0] === 'houndHowl');
  u.hp = u.max * .4; T.step(5); r.once = b.st !== 'howl';
  T.idle(b); b.chargeT = 0; b.x = -8; b.z = 0; T.at = [3, 6]; r.scrape = T.till('scrape', 60); T.at = b => [b.x + Math.sin(b.aa) * 8, b.z + Math.cos(b.aa) * 8]; const t0 = G.T, end = [b.ax, b.az]; T.till('charge', 60); r.warn = G.T - t0; let low = me.max; T.at = [b.x + Math.sin(b.aa) * 8, b.z + Math.cos(b.aa) * 8]; T.step(90, b => { low = Math.min(low, me.hp); if (b.st === 'dazed') return false; });
  r.dmg = me.max - low; r.st = b.st; r.off = Math.hypot(b.x - end[0], b.z - end[1]); r.wall = Math.hypot(b.x, b.z) / G.layout.arena.r; r.in = Math.hypot(b.x, b.z) < G.layout.arena.r; const t1 = G.T; T.at = b => [b.x * .7, b.z * .7 + 1]; T.till('idle', 200); r.daze = G.T - t1;
  T.step(30 * 17); r.gone = b.units.slice(1).filter(g => g && !g.dead).length; return r; });
ok(rage.howl && rage.rage && rage.said, 'it howls at half health');
const cnt = Object.values(rage.prey.split(',').reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {}));
ok(rage.ghosts === 4 && cnt.length >= 2 && cnt.every(n => n === cnt[0]), `four ghosts, as many for each side (${rage.prey})`);
ok(rage.once, 'it howls once');
ok(rage.scrape && Math.abs(rage.warn - 1.2) < .1, `the charge's line shows ${rage.warn.toFixed(2)} s ahead`);
ok(rage.dmg > 30, `in its way: ${Math.round(rage.dmg)}`);
ok(rage.st === 'dazed' && rage.off < .6 && rage.in, `it runs to the end of its line, inside the wall (${rage.wall.toFixed(2)} of the way), and is dazed`);
ok(Math.abs(rage.daze - 3) < .15, `dazed ${rage.daze.toFixed(2)} s`);
ok(rage.gone === 0, 'the ghosts are gone after 15 s');
// a soldier's last hit pays his side
const win = await p.evaluate(() => { const { S, me, G } = T, b = T.b(), u = b.units[0], a0 = 0; const st = G.units.find(o => o.ti === me.ti && !o.leader && !o.dead) || S.mkUnit(me.ti, me.x, me.z, 'sword'), side = G.ALLY[T.st8.colorOf(me.ti)];
  const cs = G.holds.filter(h => h.kind === 'castle').slice(0, 3); for (const h of cs) h.owner = side; const lv = cs.map(h => (G.cgates[h.id] || {}).lv | 0), other = G.holds.filter(h => h.kind === 'castle' && h.owner !== side).map(h => [h.id, (G.cgates[h.id] || {}).lv | 0]);
  const g0 = G.teams[me.ti].gold; T.idle(b); u.hp = 1; S.hit(st, u, 1, { fixed: 100 }); const T0 = G.T;
  const r = { st: b.st, chest: G.c2.chest, pts: [0, 1, 2, 3].map(k => G.c2.chestPts[k] || 0), side, gold: G.teams[me.ti].gold - g0, lv, lv2: cs.map(h => (G.cgates[h.id] || {}).lv | 0), other: other.every(([id, l]) => ((G.cgates[id] || {}).lv | 0) === l), flood: G.c2.floodAt, T0, msgs: window.__msgs.map(m => m[0]) };
  T.step(60); r.dead = u.dead; return r; });
ok(win.st === 'dead' && win.dead && win.chest === 2, 'the hound falls to a soldier');
ok(win.pts[win.side] === 5 && win.pts.reduce((x, y) => x + y) === 5, `5 points to his side alone (${win.pts.join(' ')})`);
ok(win.gold > 0, `gold for his side (+${Math.round(win.gold)})`);
ok(win.lv2.every((l, i) => l === Math.min(3, win.lv[i] + 1)) && win.other, `his side's castles go up a level (${win.lv.join(' ')} -> ${win.lv2.join(' ')}), nobody else's`);
ok(win.msgs.includes('chestTaken') && win.msgs.includes('houndCastles') && !win.msgs.includes('houndGods'), 'both are called');
ok(win.flood != null, "the lake's countdown starts");
await p.close();
// nobody kills it: the gods do at 7:30, and nobody is paid
p = await battle();
const gods = await p.evaluate(() => { const { G } = T; G.T = 299.5; T.at = [60, 60]; T.till('idle', 300); G.T = 448; T.step(100); const b = T.b(); return { st: b.st, pts: Object.values(G.c2.chestPts).reduce((x, y) => x + y, 0), said: window.__msgs.some(m => m[0] === 'houndGods'), took: window.__msgs.some(m => m[0] === 'chestTaken') }; });
ok(gods.st === 'dead' && gods.said, 'at 7:30 the gods slay it'); ok(gods.pts === 0 && !gods.took, 'and nobody is paid');
await p.close();
// computer champions step out of its marks (hard: nine in ten)
p = await battle();
const bots = await p.evaluate(() => { const { S, G } = T; G.T = 299.5; T.till('idle', 300); const b = T.b(); let bot; T.at = [60, 60]; G.diff = 2; let out = 0, n = 0;
  for (let k = 0; k < 20; k++) { T.till('idle', 300); T.idle(b); b.x = 9; b.z = 0; bot = G.teams.map(s => s.leader).find(l => l && !l.dead && l !== T.me); if (!bot) { T.step(60); continue; } T.near.clear(); T.near.add(T.me); T.near.add(bot); bot.x = 9; bot.z = 8; bot.hp = bot.max; bot.stun = 0; bot.inSafe = false; b.pounceT = 0; if (!T.till('crouch', 40)) continue; n++; T.till('land', 90); if (Math.hypot(bot.x - b.ax, bot.z - b.az) > T.H.pounce.r) out++; } return { out, n }; });
ok(bots.n >= 15 && bots.out / bots.n >= .6, `a hard computer steps out of ${bots.out} of ${bots.n} pounces`);
await br.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
