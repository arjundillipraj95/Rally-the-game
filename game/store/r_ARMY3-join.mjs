// ARMY3 and JOIN1 on a joined phone: an Autootho that falls lies there and gets up on his phone too, never shown as dead; Titus's
// archers bend their bows and the men under the flight duck; his own men join him when he hits a champion. Needs the servers
// (bash store/servers.sh).
import { chromium } from 'playwright';
const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] };
const b1 = await chromium.launch(opts), b2 = await chromium.launch(opts);
const pages = [];
for (const [b, nick, q] of [[b1, 'Arjun', '&champ=titus&botchamp=otho'], [b2, 'Ravi', '']]) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  await ctx.addInitScript(nick => { window.__testSheet = null; window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('rally-quality', 'low'); localStorage.setItem('fb-nick', nick); }, nick);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(nick, 'ERR', e.message)); p.on('console', m => { if (m.text().includes('EAGLE')) console.log(nick, m.text().slice(0, 600)); }); pages.push(p);
  await p.goto('http://127.0.0.1:8766/?online=http://127.0.0.1:8787&crown2=1' + q);
}
const [A, B] = pages, sleep = ms => new Promise(r => setTimeout(r, ms));
await A.waitForFunction(() => document.getElementById('friendsSub').textContent !== 'Connecting…', null, { timeout: 20000 }); await sleep(1500);
const codeB = await B.evaluate(async () => { const ON = window.__on.ON; for (let k = 0; k < 60 && !(ON.me && ON.me.id); k++) await new Promise(r => setTimeout(r, 500)); return ON.me && ON.me.id; });
await A.click('#friendsBtn'); await A.fill('#fAddCode', codeB); await A.click('#fAddBtn'); await sleep(800);
await B.click('#friendsBtn'); await B.waitForSelector('[data-acc]'); await B.click('[data-acc]'); await sleep(800);
await A.click('#friendsDone'); await B.click('#friendsDone'); await sleep(500);
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
await A.click('#segFmt button[data-v="0"]'); await A.click('#playBtn');
await A.waitForFunction(() => window.__fb && window.__fb.G.state === 'play' && window.__fb.G.role === 'host', null, { timeout: 120000 });
await sleep(3000);
await B.click('#friendsBtn'); await sleep(800); await B.waitForSelector('[data-join]'); await B.click('[data-join]');
await B.waitForFunction(() => window.__fb && window.__fb.G.state === 'play' && window.__fb.G.player, null, { timeout: 60000 }); await sleep(3000);
const ti = await B.evaluate(() => window.__fb.G.myTi);
const brk = await A.evaluate(async () => (await import('/src/config.js')).CROWN.breakout); await A.waitForFunction(b => window.__fb.G.T > b + 1, brk, { timeout: 180000 }); // (nobody is hurt before the trumpet)
await B.evaluate(async () => { const S = await import('/src/core/state.js'), X = await import('/src/render/army3fx.js'), G = window.__fb.G; const o = window.__o = { k: {}, deadA: 0, lay: 0, act: '', up: null, drill: 0, duck: 0, pose: {} };
  S.bus.on('fxmsg', m => { if (m.fromNet !== false) o.k[m.k] = (o.k[m.k] || 0) + 1; if (m.k === 'fxjoin' && m.a) o.join = [m.u.id, m.a.id, String(m.q).split('.').length]; });
  setInterval(() => { o.st = { ...X.army3Stats }; const a = G.units.find(u => u.id === window.__aid); if (a) { if (a.dead) o.deadA++; if (a.act && a.act.name === 'knockdown') o.act = a.act.name; o.lay = Math.max(o.lay, X.farTilt(a)); o.hp = +(a.hp / a.max).toFixed(2); o.auto = a.auto; }
    for (const u of G.units) { if (u.drillT > G.T) o.drill = Math.max(o.drill, G.units.filter(x => x.drillT > G.T).length); if (u.duckT > G.T) { o.duck = Math.max(o.duck, G.units.filter(x => x.duckT > G.T).length); if (u.posefx) o.pose[u.posefx.name] = 1; } } }, 15); });
// the host: Otho's army gets its first upgrade; one of its men is set by the joined player and cut down
const h = await A.evaluate(async ti => { const G = window.__fb.G, sim = await import('/src/core/sim.js'), S = await import('/src/core/state.js'), p = G.teams[ti].leader, host = G.myTi; window.__sim = sim; G.T = Math.max(G.T, 60);
  const e = G.teams.findIndex((t, i) => t.active && !t.human && S.isEnemyTi(i, ti) && G.units.some(u => !u.dead && u.auto && u.ti === i)); if (e < 0) return { e }; G.teams[e].up.foot1 = 1; const a = sim.mkUnit(e, p.x + 3, p.z + 3, 'foot'); a.marchT = 0; a.iframeT = 0; window.__a = a; window.__e = e;
  return { e, id: a.id, tier: a.tier, host }; }, ti);
ok(h.e >= 0 && h.tier === 1, `an Autootho with Oak Frame (${JSON.stringify(h)})`); await B.evaluate(id => { window.__aid = id; }, h.id); await sleep(1200);
await A.evaluate(() => { const a = window.__a; window.__hold = setInterval(() => { a.cd = 9; }, 20); window.__sim.die(a, null, .4); }); const till = (p, f, t = 40000) => p.waitForFunction(f, null, { timeout: t }).catch(() => {}); await till(B, () => window.__o.lay > .95); const mid = await B.evaluate(() => ({ ...window.__o })); await till(A, () => window.__a.downT < window.__fb.G.T); await sleep(1500); const end = await B.evaluate(() => ({ ...window.__o }));
ok(mid.st.falls === 1 && mid.act === 'knockdown' && mid.lay > .9, `it goes down on the joined phone (${mid.act}, ${mid.lay})`); ok(end.deadA === 0 && end.hp > .05 && end.hp <= .3 && end.auto, `never dead there, back on its feet at ${Math.round(end.hp * 100)}%`);
// Titus's archers (the host's army) over men of that army, all near the joined player
const d = await A.evaluate(async ti => { const G = window.__fb.G, sim = window.__sim, S = await import('/src/core/state.js'), p = G.teams[ti].leader, t = G.myTi, s = G.teams[t], foe = G.teams.findIndex((x, i) => x.active && S.isEnemyTi(i, t) && i !== ti); if (!S.isEnemyTi(foe, t)) return null; s.up.arch1 = 1; s.drill = null; clearInterval(window.__hold); window.__a.dead = true;
  const at = [p.x + 4, p.z + 4], M = [0, 1, 2, 3, 4].map(k => { const u = sim.mkUnit(t, at[0] - 3 + k * 1.4, at[1] + 9, 'arch'); u.marchT = 0; return u; }), E = [0, 1, 2, 3].map(k => { const u = sim.mkUnit(foe, at[0] - 2 + k, at[1] - 4, 'foot'); u.marchT = 0; u.max = u.hp = 5e4; return u; }); s.order = 'hold'; s.holdPt = { x: at[0], z: at[1] + 9, face: Math.PI };
  window.__h2 = setInterval(() => { M.forEach((u, k) => { u.x = at[0] - 3 + k * 1.4; u.z = at[1] + 9; u.hp = u.max; }); E.forEach((u, k) => { if (!(u.pinT > G.T)) { u.x = at[0] - 2 + k; u.z = at[1] - 4; } u.cd = 9; }); }, 15); return { foe, n: M.length }; }, ti);
await till(B, () => window.__o.duck >= 2); await sleep(600); const v = await B.evaluate(() => ({ ...window.__o })); ok(d && v.st.drill >= 1 && v.st.loose >= 1 && v.drill >= 3, `the draw and the flight on the joined phone: ${v.st.drill} and ${v.st.loose}, ${v.drill} archers`); ok(v.st.duck >= 2 && v.duck >= 2 && v.pose.duck, `the men under it duck there (${v.duck} at once)`);
// the joined player's champion hits an enemy champion: his men go for him, and his phone shows it
const j = await A.evaluate(async ti => { clearInterval(window.__h2); const G = window.__fb.G, sim = window.__sim, S = await import('/src/core/state.js'), melee = await import('/src/core/sim/melee.js'), p = G.teams[ti].leader, s = G.teams[ti], e = G.teams.findIndex((x, i) => x.active && !x.human && S.isEnemyTi(i, ti)), E = G.teams[e].leader; G.duels = [];
  const M = [0, 1, 2, 3, 4].map(k => { const u = sim.mkUnit(ti, p.x - 3 + k, p.z - 3, s.leader && 'foot'); u.marchT = 0; return u; }); s.order = 'follow'; s.join = null; s.joinCueT = -99; if (E.mounted) sim.dismount(E, false);
  const iv = setInterval(() => { G.duels = []; p.duelId = E.duelId = 0; Object.assign(E, { x: p.x + 1.8, z: p.z + .5, vx: 0, vz: 0, dead: false, max: 5e4, hp: 5e4, iframeT: 0, shieldT: 0, inSafe: false, marchT: 0, stun: 1, horseCd: 99 }); }, 10); await new Promise(r => setTimeout(r, 300));
  p.iframeT = 0; melee.hit(p, E, 1, { swing: true }); await new Promise(r => setTimeout(r, 500)); const n = G.units.filter(u => u.join === E).length; await new Promise(r => setTimeout(r, 700)); clearInterval(iv); return { n, id: E.id, me: p.id }; }, ti);
await till(B, () => window.__o.join, 15000); const q = await B.evaluate(() => window.__o); ok(j.n === 3, `the joined player's men: ${j.n} go for the champion he hit`); ok(q.join && q.join[0] === j.me && q.join[1] === j.id && q.join[2] >= 1, `and his phone shows it (${JSON.stringify(q.join)})`);
await b1.close(); await b2.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
