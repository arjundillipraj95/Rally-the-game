// NET2: a host whose own link collapses steps down: everyone hands over at once to the best-connected phone, and the old
// host comes straight back in as a player in its own army.
import { chromium } from 'playwright';
const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const bs = [], pages = [];
for (let i = 0; i < 3; i++) {
  const b = await chromium.launch(opts); bs.push(b);
  const ctx = await b.newContext({ viewport: { width: 851, height: 393 } });
  await ctx.addInitScript(() => { window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; window.__testSheet = true; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('rally-quality', 'low'); });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(i, 'ERR', e.message)); pages.push(p);
  await p.goto('http://127.0.0.1:8766/');
}
const [A, B, Cp] = pages; await A.waitForTimeout(1500);
await A.click('#mpBtn'); await A.fill('#nick', 'Host'); await A.click('#hostBtn'); await A.waitForTimeout(2500);
const code = await A.evaluate(() => document.getElementById('codeTxt').textContent);
const aTi = await A.evaluate(() => window.__fb.info.myTi);
await B.click('#mpBtn'); await B.fill('#nick', 'Ana'); await B.fill('#codeIn', code); await B.click('#joinBtn');
await B.waitForFunction(() => !document.getElementById('ovLobby').hidden, null, { timeout: 30000 }); await B.waitForTimeout(800);
await B.click('#seats .seatcol:nth-child(' + (((aTi + 1) % 4) + 1) + ') .seat'); await B.waitForTimeout(1200);
await Cp.click('#mpBtn'); await Cp.fill('#nick', 'Cy'); await Cp.fill('#codeIn', code); await Cp.click('#joinBtn');
await Cp.waitForFunction(() => !document.getElementById('ovLobby').hidden, null, { timeout: 30000 }); await Cp.waitForTimeout(800);
await Cp.click('#seats .seatcol:nth-child(' + (((aTi + 2) % 4) + 1) + ') .seat'); await Cp.waitForTimeout(1200);
await A.click('#startBtn'); await Cp.waitForFunction(() => window.__fb.G.state === 'play', null, { timeout: 30000 }); await B.waitForFunction(() => window.__fb.G.state === 'play', null, { timeout: 30000 }); await B.waitForTimeout(4000);
const tis = await Promise.all([A, B, Cp].map(p => p.evaluate(() => window.__fb.G.myTi)));
await A.evaluate(() => window.__fb.G.T = Math.max(window.__fb.G.T, 40)); await B.waitForTimeout(3000);
// A's link collapses: slow to everyone and to the Hub; B is the best phone
for (const [p, r] of [[A, 600], [B, 40], [Cp, 90]]) await p.evaluate(r => { const O = window.__on && window.__on.ON; if (O) O.rtt = r; }, r);
await A.evaluate(async () => { const C = await import('/src/config.js'); Object.assign(C.STEPDOWN, { pingMs: -1, holdS: 1, minT: 0 }); });
await B.waitForFunction(() => window.__fb.info.net && window.__fb.info.net.role === 'host', null, { timeout: 30000 }).catch(() => {});
const roles = await Promise.all([A, B, Cp].map(p => p.evaluate(() => window.__fb.info.net && window.__fb.info.net.role)));
ok(roles[1] === 'host', `the best-connected phone hosts now (${roles})`);
await A.waitForFunction(() => window.__fb.info.net && window.__fb.info.net.role === 'client' && window.__fb.G.state === 'play', null, { timeout: 45000 }).catch(() => {});
const a2 = await A.evaluate(() => ({ role: window.__fb.info.net && window.__fb.info.net.role, ti: window.__fb.G.myTi, state: window.__fb.G.state }));
ok(a2.role === 'client' && a2.ti === tis[0] && a2.state === 'play', `the old host is back in as a player in its own army (${JSON.stringify(a2)})`);
const c2 = await Cp.evaluate(() => ({ role: window.__fb.info.net && window.__fb.info.net.role, state: window.__fb.G.state }));
ok(c2.role === 'client' && c2.state === 'play', `the third phone plays on (${JSON.stringify(c2)})`);
ok(await B.evaluate(ti => window.__fb.G.teams[ti].human, tis[0]), 'the new host gives the old host its army back');
await A.screenshot({ path: 'store/shot_NET2.png' });
for (const b of bs) await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
