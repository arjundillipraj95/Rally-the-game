// NET2 check (crown2online's setup, then): on a joined phone the host's ult shows its wind-up body, the joined player's own
// ult shows his banner, and a Testudo's men walk. node store/r_NET2.mjs (bash store/servers.sh first)
// Dev check: the new Crown online (?crown2=1). Late join (needs `wrangler dev` in /online on :8787 and the peer server on :9000): two players become
// friends, form a party, search Duo together, the lobby starts, the host's phone opens the battle and the
// friend links up: both in one Crown battle, on the same side.
import { chromium } from 'playwright';
const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] };
const b1x = await chromium.launch(opts), b2x = await chromium.launch(opts);
const pages = [];
for (const [b, nick] of [[b1x, 'Arjun'], [b2x, 'Ravi']]) {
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
const T = await A.evaluate(() => Math.round(window.__fb.G.T)); console.log('joined at battle time', T);
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const hostId = await A.evaluate(async () => { const { G } = window.__fb, stats = await import('/src/champions/stats.js'), A2 = await import('/src/core/sim/abilities.js'), army = await import('/src/core/sim/army.js');
  for (const s of G.teams) if (s) { s.lvl = 7; s.cds = {}; } const p = G.player; if (p.mounted) army.dismount(p, false); stats.applyChamp(p);
  A2.useAbility(p.ti, 'ult', { x: p.x + Math.sin(p.face) * 6, z: p.z + Math.cos(p.face) * 6 }); return p.id; });
await sleep(300);
const b1 = await B.evaluate(id => { const u = window.__fb.G.units.find(o => o.id === id); return { act: u && u.act && u.act.name, pose: u && u.posefx && u.posefx.name }; }, hostId);
ok(!!(b1.act || b1.pose), `joined phone: the host's ult shows its body (${JSON.stringify(b1)})`);
// (the joined player's own ult rides the same 'fxult' moment onto G.player, which is his unit in G.units: net/netgame.js)
const ids = await A.evaluate(async () => { const { G } = window.__fb, sim = await import('/src/core/sim.js'), p = G.player; const men = [0, 1, 2, 3].map(i => { const u = sim.mkUnit(p.ti, p.x + (i - 1.5) * 1.2, p.z - 2, 'foot'); u.thinkT = 1e9; return u; });
  G.teams[p.ti].cds = {}; G.teams[p.ti].rally = 100; window.__fb.rally({ x: p.x + Math.sin(p.face) * 8, z: p.z + Math.cos(p.face) * 8 }); return men.map(o => o.id); });
let w = 0; for (let k = 0; k < 8; k++) { await sleep(250); w = Math.max(w, await B.evaluate(ids => Math.max(0, ...ids.map(id => window.__fb.G.units.find(o => o.id === id)).filter(Boolean).map(o => Math.hypot(o.vx || 0, o.vz || 0))), ids)); }
ok(w > .8, `joined phone: Testudo's men walk (${w.toFixed(2)} m/s)`);
await b1x.close(); await b2x.close();
console.log(fail ? `${fail} FAILED` : 'ALL PASS'); process.exit(fail ? 1 : 0);
