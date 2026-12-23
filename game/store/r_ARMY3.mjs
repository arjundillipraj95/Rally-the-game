// ARMY3 (Arjun 23 Dec): Titus's volley drill, his archers' first upgrade (they hold, loose as one, and soldiers under it stop 1 s; champions don't;
// no more arrows than before) and Otho's Oak Frame (an Autootho gets back up once, with a quarter of its health; safe while
// down; nobody is paid for the first fall). Run from game/ with the dev server freshly started.
import { chromium } from 'playwright';
import { open } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
async function field(champ, bot) {
  const p = await open(b, 851, 393, { q: `?crown2=1&roles=1&champ=${champ}&botchamp=${bot}`, quality: 'low' }); p.on('pageerror', e => errs.push(e.message));
  await p.evaluate(() => { window.__noRender = true; document.querySelector('#segMode button[data-v="crown"]').click(); document.getElementById('goBtn').click(); });
  for (let k = 0; k < 200 && (await p.evaluate(() => window.__fb.G.state)) !== 'play'; k++) await p.evaluate(() => window.__frame(8));
  await p.evaluate(async () => {
    const G = window.__fb.G, P = G.player, M = window.M = { S: await import('/src/core/state.js'), sim: await import('/src/core/sim.js'), army: await import('/src/core/sim/army.js'), melee: await import('/src/core/sim/melee.js'), mis: await import('/src/core/sim/missiles.js'), drill: await import('/src/core/sim/drill.js'), up: await import('/src/core/sim/getup.js'), fx: await import('/src/render/army3fx.js'), mega: await import('/src/core/sim/mega.js') };
    const f = G.layout.fields[0]; G.T = Math.max(G.T, 200); for (const s of G.teams) if (s) { s.thinkT = 1e9; s.recruitT = 1e9; s.upT = 1e9; } P.marchT = 0; P.x = f.x; P.z = f.z - 30; P.max = P.hp = 5e4; P.face = 0;
    M.e = G.teams.findIndex((t, i) => t.active && i !== G.myTi && M.S.isEnemyTi(i, G.myTi)); M.u = G.teams[M.e].leader; M.f = f; M.msgs = []; M.S.bus.on('fxmsg', d => M.msgs.push([+G.T.toFixed(2), d.k, d.u && d.u.id, d.q]));
    M.clear = () => { for (const o of G.units) if (!o.leader) { o.dead = true; o.deadT = 99; } for (const o of G.units) if (o.leader && o !== P) { o.x += 0; o.z = 9e3; o.x = 9e3; o.hidden = true; o.max = o.hp = 5e4; o.stun = 0; } G.units = G.units.filter(o => o.leader); G.arrows = []; };
    M.man = (ti, x, z, kind) => { const u = M.sim.mkUnit(ti, x, z, kind); u.marchT = 0; u.iframeT = 0; u.face = 0; return u; };
    M.run = (sec, fn) => { for (let i = 0, n = Math.round(sec * 60); i < n; i++) { if (fn) fn(i); window.__frame(1, 1000 / 60); } };
  });
  return p;
}
{ const p = await field('titus', 'titus');
  const r = await p.evaluate(() => { const G = window.__fb.G, M = window.M, P = G.player, ti = G.myTi, s = G.teams[ti], f = M.f, o = {};
    const stage = (up, sec) => { M.clear(); s.up.arch1 = up; s.up.arch2 = 0; s.drill = null; s.order = 'hold'; s.holdPt = { x: f.x, z: f.z - 7, face: 0 }; P.x = f.x; P.z = f.z - 14; P.vx = P.vz = 0; M.msgs.length = 0;
      const A = [0, 1, 2, 3, 4, 5].map(k => M.man(ti, f.x - 3.5 + k * 1.4, f.z - 7, 'arch')), E = [0, 1, 2, 3, 4].map(k => { const u = M.man(M.e, f.x - 2 + k, f.z + 8, 'foot'); u.max = u.hp = 1e5; u.spd = 0; return u; });
      M.u.x = f.x + .5; M.u.z = f.z + 9.2; M.u.hidden = false; M.u.mounted = false; M.u.iframeT = M.u.shieldT = 0; const seen = new Set(), at = [], pins = []; let hold = 0, champ = 0;
      M.run(sec, () => { E.forEach((e, k) => { if (!(e.pinT > G.T)) { e.x = f.x - 2 + k; e.z = f.z + 8; } e.stun = 0; }); Object.assign(M.u, { x: f.x + .5, z: f.z + 9.2, vx: 0, vz: 0, stun: 0, pending: null, cd: 9 }); M.u.duelId = 0; G.duels = [];
        for (const a of G.arrows) if (a.ti === ti && !seen.has(a.id)) { seen.add(a.id); at.push([+G.T.toFixed(2), !!a.drill]); } for (const e of E) if (e.pinT > G.T && !e._p) { e._p = true; pins.push([+G.T.toFixed(2), +(e.pinT - G.T).toFixed(2), e.blockT > 0]); } else if (!(e.pinT > G.T)) e._p = false;
        if (A.some(a => a.drillT > G.T && !(a.swing > 0))) hold++; if (M.u.pinT > G.T) champ++; });
      return { n: at.length, drill: at.filter(x => x[1]).length, at, pins, hold, champ, msgs: M.msgs.filter(m => /drill|duck/.test(m[1])), dmg: Math.round(E.reduce((n, e) => n + 1e5 - e.hp, 0) + 5e4 - M.u.hp), low: A.map(a => a.dead).filter(Boolean).length }; };
    o.name = M.drill.drillOf(ti); o.off = stage(0, 40); o.on = stage(1, 40); o.v = M.drill.drillOf(ti);
    // a man moving under it stops; behind a raised Shield he doesn't; two archers don't drill
    M.clear(); s.up.arch1 = 1; const e = M.man(M.e, f.x, f.z, 'foot'), e2 = M.man(M.e, f.x + 1, f.z, 'sword'), rider = M.man(M.e, f.x - 1, f.z, 'foot'); rider.mounted = true; o.can = [M.drill.canPin(e, f.x, f.z - 20), M.drill.canPin(e2, f.x, f.z - 20), M.drill.canPin(rider, f.x, f.z - 20), M.drill.canPin(M.u, f.x, f.z - 20)]; rider.mounted = false;
    P.x = f.x; P.z = f.z - 40; s.order = 'hold'; e.pinT = G.T + 1; const x0 = e.x, z0 = e.z; M.run(.9); o.still = +Math.hypot(e.x - x0, e.z - z0).toFixed(2); o.block = e.blockT > 0; M.run(1.5); o.after = +Math.hypot(e.x - x0, e.z - z0).toFixed(2); return o; });
  ok(r.name === null && r.v && r.v.every === 6, 'without the upgrade there is no drill; with it, every 6 s');
  const ts = [...new Set(r.on.at.filter(x => x[1]).map(x => x[0]))]; ok(r.off.drill === 0 && ts.length >= 5 && r.on.drill >= ts.length * 5, `40 s: ${ts.length} volleys of ${(r.on.drill / ts.length).toFixed(1)} arrows, each in one step`);
  const gaps = ts.slice(1).map((t, i) => t - ts[i]); ok(gaps.every(g => g > 5.8 && g < 7.5), `every ${gaps.map(g => g.toFixed(1)).join(', ')} s`);
  ok(ts.every(t => !r.on.at.some(x => !x[1] && x[0] > t - .85 && x[0] < t)) && r.on.hold > 100, 'they hold their arrows for the .9 s before it');
  const per = r.on.n / r.off.n; ok(per > .95 && per < 1.32, `arrows in 40 s: ${r.off.n} before, ${r.on.n} with the upgrade (its faster draw is x1.1), damage ${r.off.dmg} -> ${r.on.dmg}`);
  ok(r.on.pins.length >= 10 && r.on.pins.every(x => Math.abs(x[1] - 1) < .03) && r.off.pins.length === 0, `${r.on.pins.length} soldiers stopped for 1 s, shields up`);
  ok(r.on.champ === 0 && r.can[0] && r.can[1] && !r.can[2] && !r.can[3], 'the champion among them is never stopped, nor a rider');
  ok(r.still < .15 && r.block && r.after > 1, `a stopped man stands (${r.still} m), then goes on (${r.after} m)`);
  ok(r.on.msgs.filter(m => m[1] === 'fxdrill').length === ts.length && r.on.msgs.filter(m => m[1] === 'fxduck').length >= ts.length - 1, 'every phone is told: the draw, the flight, who ducks');
  await p.evaluate(() => { const G = window.__fb.G; G.teams[G.myTi].gold = 600; G.teams[G.myTi].up.arch1 = 0; }); await p.evaluate(() => { window.__noRender = false; document.getElementById('upBtn').click(); window.__frame(6); });
  const t = await p.evaluate(() => { const b = document.querySelector('#upTray button[data-up="arch1"]'), a = b.innerText.replace(/\s+/g, ' '); b.querySelector('.uinfo').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return [a, document.getElementById('upInfo').innerText.replace(/\s+/g, ' ')]; }); ok(/Sagittarius/.test(t[0]) && /every 6 s/.test(t[1]), `button: ${t[0]} | card: ${t[1]}`);
  await p.close(); }
{ const p = await field('otho', 'titus');
  const r = await p.evaluate(() => { const G = window.__fb.G, M = window.M, P = G.player, ti = G.myTi, s = G.teams[ti], f = M.f, o = {}; M.clear(); P.x = f.x; P.z = f.z - 30; s.order = 'hold'; s.holdPt = { x: f.x, z: f.z, face: 0 };
    const plain = M.man(ti, f.x, f.z, 'foot'); o.auto = plain.auto; o.hp0 = Math.round(plain.max); M.sim.die(plain, null, 0); o.plainDies = plain.dead;
    s.up.foot1 = 1; const a = M.man(ti, f.x, f.z, 'foot'), foe = M.man(M.e, f.x, f.z + 1.6, 'foot'); o.hp1 = Math.round(a.max); s.lost = 0; const gold = G.teams[M.e].gold, menK = G.teams[M.e].menK | 0; foe.dmg = 1e4; foe.cd = 9; foe.x = f.x; foe.z = f.z + 1.4;
    M.melee.hit(foe, a, 1); if (a.hp > 0 && !a.rose) M.melee.hit(foe, a, 9); o.down = [a.dead, !!a.rose, +(a.downT - G.T).toFixed(2), Math.round(a.hp)]; o.paid = [G.teams[M.e].gold - gold, (G.teams[M.e].menK | 0) - menK, s.lost | 0];
    M.melee.hit(foe, a, 9); a.hp -= 500; M.sim.die(a, foe, 0); o.safe = [a.dead, Math.round(a.hp)]; o.target = M.melee.nearestFoe(foe, 20)[0] === a; o.near = M.mega.autosNear(P, 99).includes(a);
    const tr = []; M.run(2.3, () => { foe.stun = 1; foe.x = f.x + 6; foe.z = f.z + 6; tr.push([+(a.downT - G.T).toFixed(2), +Math.hypot(a.vx, a.vz).toFixed(2), a.stun > 0]); }); o.up = [a.dead, a.stun > 0, Math.round(a.hp), M.up.isDown(a)]; foe.stun = 0; foe.x = a.x; foe.z = a.z + 1.4; a.iframeT = 0; o.again = M.melee.nearestFoe(foe, 20)[0] === a;
    M.melee.hit(foe, a, 9); if (!a.dead) M.melee.hit(foe, a, 9); o.second = a.dead; o.paid2 = [G.teams[M.e].gold - gold > 0, (G.teams[M.e].menK | 0) - menK, s.lost | 0];
    s.up.foot2 = 1; const c = M.man(ti, f.x, f.z, 'foot'); o.hp2 = Math.round(c.max); M.sim.die(c, null, 0); o.t2 = !!c.rose && !c.dead; const g = M.man(ti, f.x, f.z, 'foot'); g.mega = 4; g.hp = 0; M.sim.die(g, null, 0); o.mega = g.dead; const q = M.man(ti, f.x, f.z, 'foot'); q.cause = 'chasm'; M.sim.die(q, null, 0); o.chasm = q.dead;
    o.msg = M.msgs.filter(m => m[1] === 'fxautofall').length; o.fx = M.fx.army3Stats.falls; return o; });
  ok(r.auto && r.plainDies, 'a plain Autootho falls for good');
  ok(r.hp1 === r.hp0 && Math.abs(r.hp2 / r.hp0 - 1.3) < .02, `health: ${r.hp0} plain, ${r.hp1} Oak Frame, ${r.hp2} Bronze Plating (was ${Math.round(r.hp0 * 1.25)}, ${Math.round(r.hp0 * 1.625)})`);
  ok(!r.down[0] && r.down[1] && Math.abs(r.down[2] - 2) < .02 && r.down[3] === Math.round(r.hp1 * .25), `Oak Frame: down ${r.down[2]} s, to rise with ${r.down[3]}`);
  ok(r.paid[0] === 0 && r.paid[1] === 0 && r.paid[2] === 0, 'the first fall pays nobody and counts for nobody');
  ok(!r.safe[0] && r.safe[1] === r.down[3] && !r.target && !r.near, 'while down: not hurt, not a target, not called into the Mega');
  ok(!r.up[0] && !r.up[1] && !r.up[3] && r.again, `on its feet with ${r.up[2]}, and a target again`);
  ok(r.second && r.paid2[0] && r.paid2[1] === 1 && r.paid2[2] === 1, 'the second fall is the last, and it pays');
  ok(r.t2 && r.mega && r.chasm, 'Bronze Plating keeps it; the Mega and a man over the chasm don\'t get it'); ok(r.msg >= 2 && r.fx === r.msg, 'every phone is told'); await p.close(); }
ok(!errs.length, 'no errors ' + errs.slice(0, 2)); await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
