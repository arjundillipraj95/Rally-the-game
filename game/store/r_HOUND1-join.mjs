// HOUND1 on a joined phone: the same hound (place, health, what it does and where it aims), its howl and ghosts, and its
// end (points, castles). Same start as r_CASTLE10-join (needs the servers).
import { chromium } from 'playwright';
const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] };
const b1 = await chromium.launch(opts), b2 = await chromium.launch(opts);
const pages = [];
for (const [b, nick] of [[b1, 'Arjun'], [b2, 'Ravi']]) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  await ctx.addInitScript(nick => { window.__testSheet = null; window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('rally-quality', 'low'); localStorage.setItem('fb-nick', nick); }, nick);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(nick, 'ERR', e.message)); pages.push(p);
  await p.goto('http://127.0.0.1:8766/?online=http://127.0.0.1:8787&' + (process.env.Q ?? '?crown2=1').replace(/^\?/, '')); // (Q='?crown2=1&roles=1' for roles on, as crown2sim)
}
const [A, B] = pages, sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = (p, f) => p.evaluate(f);
await A.waitForFunction(() => document.getElementById('friendsSub').textContent !== 'Connecting…', null, { timeout: 20000 }); await sleep(1500);
const codeB = await B.evaluate(async () => { const ON = window.__on.ON; for (let k = 0; k < 60 && !(ON.me && ON.me.id); k++) await new Promise(r => setTimeout(r, 500)); return ON.me && ON.me.id; });
console.log('B code', codeB);
await A.click('#friendsBtn'); await A.fill('#fAddCode', codeB); await A.click('#fAddBtn'); await sleep(800);
await B.click('#friendsBtn'); await B.waitForSelector('[data-acc]'); await B.click('[data-acc]'); await sleep(800);
await A.click('#friendsDone'); await B.click('#friendsDone'); await sleep(500);
// Arjun starts a Solo battle alone; once it's running, Ravi joins it from his friends list
await A.click('#segFmt button[data-v="0"]'); await A.click('#playBtn');
console.log('waiting for Arjun\'s battle to start (60 s)...');
await A.waitForFunction(() => window.__fb && window.__fb.G.state === 'play' && window.__fb.G.role === 'host', null, { timeout: 120000 });
await sleep(3000);
await B.click('#friendsBtn'); await sleep(800); await B.waitForSelector('[data-join]'); await B.click('[data-join]');
await B.waitForFunction(() => window.__fb && window.__fb.G.state === 'play', null, { timeout: 60000 }); await sleep(3000);
// (the headless phones run the battle slowly: waits are in battle seconds on the host)
const waitT = async dt => { const t0 = await A.evaluate(() => window.__fb.G.T); await A.waitForFunction(t => window.__fb.G.T > t, t0 + dt, { timeout: 180000 }); await sleep(1500); };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
await A.evaluate(async () => { window.__bus = (await import('/src/core/state.js')).bus; });
await B.evaluate(async () => { const st8 = await import('/src/core/state.js'); window.__ev = []; st8.bus.on('msgIn', m => window.__ev.push(m.k)); });
await A.evaluate(async () => { window.__S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/hound.js') }; const { G } = window.__fb; G.T = 299.6; });
await B.evaluate(async () => { window.__S = await import('/src/core/sim.js'); });
const look = p => p.evaluate(() => { const { G } = window.__fb, b = window.__S.houndOf(), u = b && b.units[0]; return b && { st: b.st, x: u && u.x, z: u && u.z, hp: Math.round(b.hp), ax: b.ax, az: b.az, rage: !!b.rage, n: G.units.filter(o => o.kind === 'hound').length, ghosts: G.units.filter(o => o.kind === 'ghost' && !o.dead).length, dead: u && u.dead, chest: G.c2.chest,
  pts: [0, 1, 2, 3].map(a => window.__fb.c2Points(a)).join('.'), lv: G.holds.filter(h => h.kind === 'castle').map(h => (G.cgates[h.id] || {}).lv | 0).join(''), t: G.T - b.t0 }; });
// hold a state on the host long enough for both phones to be read
const stage = (st, more = {}) => A.evaluate(([st, more]) => { const { G } = window.__fb, b = window.__S.houndOf(); clearInterval(window.__iv); Object.assign(b, { st, t0: G.T }, more); b.biteT = b.pounceT = b.chargeT = G.T + 999; window.__iv = setInterval(() => { b.st = st; b.t0 = G.T - .3; Object.assign(b, more); }, 5); }, [st, more]);
await waitT(8); await stage('idle', { x: 10, z: 4 }); await waitT(2);
let a = await look(A), b = await look(B);
ok(b && b.n === 1 && a.n === 1, `one hound on each phone (${a && a.n} / ${b && b.n})`);
ok(b && Math.hypot(a.x - b.x, a.z - b.z) < .6, `in the same place (${a.x.toFixed(1)}, ${a.z.toFixed(1)} / ${b.x.toFixed(1)}, ${b.z.toFixed(1)})`);
for (const [st, m] of [['crouch', { ax: 4, az: 12, aa: -.6, x: 10, z: 4 }], ['scrape', { ax: -12, az: -14, aa: -2.27, len: 28, x: 10, z: 4 }], ['dazed', { x: 10, z: 4 }]]) { await stage(st, m); await waitT(1.5); a = await look(A); b = await look(B);
  ok(b.st === st && (m.ax == null || Math.abs(b.ax - m.ax) + Math.abs(b.az - m.az) < .1), `${st}: the same on both, aimed at the same spot (${b.st} ${b.ax}, ${b.az})`); }
// (BOSSART) what it does to a champion's body reaches the joined phone
await B.evaluate(async () => { window.__bs = (await import('/src/render/beasthit.js')).beastStats; });
await A.evaluate(() => { const { G } = window.__fb; clearInterval(window.__iv); const S = window.__S, b = S.houndOf(), l = G.teams.map(s => s && s.leader).find(l => l && !l.dead); window.__bus.emit('fxmsg', { k: 'fxbeast', u: l, a: b.units[0], q: 'pounce' }); });
await waitT(1.5); const bs = await B.evaluate(() => ({ ...window.__bs })); ok(bs.pounce >= 1, `a pounce on a champion shows on the joined phone (${bs.pounce})`);
await A.evaluate(() => { const b = window.__S.houndOf(); clearInterval(window.__iv); b.st = 'idle'; b.units[0].hp = b.max * .45; }); await waitT(4); a = await look(A); b = await look(B);
ok(a.rage && b.rage, 'its rage reached the joined phone'); ok(a.ghosts === b.ghosts, `the ghosts the same (${a.ghosts} / ${b.ghosts})`); ok(Math.abs(a.hp - b.hp) < 600 && b.hp < 5000, `health the same (${a.hp} / ${b.hp})`);
await A.evaluate(() => { const { G } = window.__fb, b = window.__S.houndOf(), me = G.player, side = G.ALLY[me.ti % 4]; G.holds.filter(h => h.kind === 'castle').slice(0, 2).forEach(h => { h.owner = side; }); window.__S.dieBeast(b.units[0], me, 0); });
await waitT(3); a = await look(A); b = await look(B);
ok(a.dead && b.dead && b.st === 'dead' && b.chest === 2, 'it is dead on both'); ok(a.pts === b.pts, `points the same (${a.pts} / ${b.pts})`); ok(a.lv === b.lv && /[1-9]/.test(a.lv), `castle levels the same (${a.lv} / ${b.lv})`);
const calls = await B.evaluate(() => window.__ev); ok(calls.includes('c2chestUp') && calls.includes("chestTaken") && calls.includes('houndHowl'), `its calls reached the joined phone (${calls.filter(k => /hound|chest/i.test(k)).join(', ')})`);
await b1.close(); await b2.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
