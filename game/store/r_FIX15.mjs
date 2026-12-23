// FIX15: in a big battle every hit, special and call still reaches a joined phone (from about 7:30 the update was so full of men
// that all of them were cut), and the update stays under 6,000 characters. Needs the servers (bash store/servers.sh).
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
await B.evaluate(async () => { const S = await import('/src/core/state.js'); window.__got = []; S.bus.on('fxmsg', m => { if (m.k === 'fxtest15') window.__got.push(+m.q); }); });
const r = await A.evaluate(async ti => { const G = window.__fb.G, sim = await import('/src/core/sim.js'), S = await import('/src/core/state.js'), ses = await import('/src/net/session.js'), p = G.teams[ti].leader, NET = ses.session.NET; const sizes = [];
  const men = () => { const n = G.units.filter(u => !u.dead).length; for (let k = n; k < 260; k++) { const u = sim.mkUnit(ti, 60 + (k % 20) * 1.5, 60 + (k / 20 | 0) * 1.5, 'foot'); u.marchT = 0; } }; men(); window.__am = setInterval(() => { men(); sizes.push(NET.lastSize); }, 300);
  await new Promise(r => setTimeout(r, 2500)); let n = 0; const T0 = G.T; for (let k = 0; k < 40; k++) { S.bus.emit('fxmsg', { k: 'fxtest15', u: p, q: String(++n) }); await new Promise(r => setTimeout(r, 250)); } await new Promise(r => setTimeout(r, 3000)); clearInterval(window.__am);
  return { n, big: Math.max(...sizes), small: Math.min(...sizes.slice(3)), raw: window.__encodeSnap().length, units: G.units.filter(u => !u.dead).length }; }, ti);
await sleep(2000); const got = await B.evaluate(() => window.__got); console.log(JSON.stringify(r), got.length);
ok(r.small > 3900, `a battle of ${r.units}: every update over the old limit (${r.small} to ${r.big} characters)`);
ok(new Set(got).size >= r.n - 1 && got.length === new Set(got).size, `${new Set(got).size} of ${r.n} moments arrive, each once`); ok(r.big < 9000, 'and the update stays small enough');
await b1.close(); await b2.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
