// REJOIN1: a player whose page reloads mid-battle sees "Rejoin battle" on the menu, taps it, and gets his own army
// back from the computer, with the battle still running on the host.
import { chromium } from 'playwright';
const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const bs = [], pages = [];
for (let i = 0; i < 2; i++) {
  const b = await chromium.launch(opts); bs.push(b);
  const ctx = await b.newContext({ viewport: { width: 851, height: 393 } });
  await ctx.addInitScript(() => { window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; window.__testSheet = true; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('rally-quality', 'low'); });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(i, 'ERR', e.message)); pages.push(p);
  await p.goto('http://127.0.0.1:8766/');
}
const [A, B] = pages; await A.waitForTimeout(1500);
await A.click('#mpBtn'); await A.fill('#nick', 'Host'); await A.click('#hostBtn'); await A.waitForTimeout(2500);
const code = await A.evaluate(() => document.getElementById('codeTxt').textContent);
const aTi = await A.evaluate(() => window.__fb.info.myTi);
await B.click('#mpBtn'); await B.fill('#nick', 'Ana'); await B.fill('#codeIn', code); await B.click('#joinBtn');
await B.waitForFunction(() => !document.getElementById('ovLobby').hidden, null, { timeout: 30000 }); await B.waitForTimeout(800);
await B.click('#seats .seatcol:nth-child(' + (((aTi + 1) % 4) + 1) + ') .seat'); await B.waitForTimeout(1200);
await A.click('#startBtn'); await B.waitForFunction(() => window.__fb.G.state === 'play', null, { timeout: 30000 }); await B.waitForTimeout(4000);
const bTi = await B.evaluate(() => window.__fb.G.myTi);
const rec = await B.evaluate(() => JSON.parse(localStorage.getItem('rally-rejoin') || 'null'));
ok(rec && rec.ti === bTi && rec.code === code, `the battle is remembered on the joined phone (${rec && rec.code}, army ${rec && rec.ti})`);
await B.reload(); await B.waitForTimeout(12000); // (the host notices the phone has gone)
const hostSaw = await A.evaluate(ti => ({ human: window.__fb.G.teams[ti].human, state: window.__fb.G.state }), bTi);
ok(!hostSaw.human && hostSaw.state === 'play', `the host plays on with the computer holding that army (${JSON.stringify(hostSaw)})`);
const btn = await B.evaluate(() => { const b = document.getElementById('rejoinBtn'); return { shown: !!b && !b.hidden, txt: b && b.innerText.replace(/\s+/g, ' ') }; });
ok(btn.shown, `the menu offers Rejoin battle (${btn.txt})`);
await B.getByText('Back', { exact: false }).first().click().catch(() => {}); await B.waitForTimeout(1500);
await B.screenshot({ path: 'store/shot_REJOIN1_menu.png' });
await B.evaluate(() => document.getElementById('rejoinBtn').click());
await B.waitForFunction(() => window.__fb.G.state === 'play', null, { timeout: 45000 }).catch(() => {});
await B.waitForTimeout(3000);
const after = await B.evaluate(() => ({ state: window.__fb.G.state, ti: window.__fb.G.myTi, role: window.__fb.info.net && window.__fb.info.net.role, T: Math.round(window.__fb.G.T) }));
const host2 = await A.evaluate(ti => window.__fb.G.teams[ti].human, bTi);
ok(after.state === 'play' && after.ti === bTi && after.role === 'client', `back in the battle as the same army (${JSON.stringify(after)})`);
ok(host2, 'the host gives the army back to the player');
await B.evaluate(() => { window.__moveOverride = () => ({ wx: 1, wz: 0, mag: 1 }); });
const p0 = await A.evaluate(ti => { const L = window.__fb.G.teams[ti].leader; return [L.x, L.z]; }, bTi);
await B.waitForTimeout(2000); await B.evaluate(() => { window.__moveOverride = null; });
const p1 = await A.evaluate(ti => { const L = window.__fb.G.teams[ti].leader; return [L.x, L.z]; }, bTi);
ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 2, `and controls it again (moved ${Math.hypot(p1[0] - p0[0], p1[1] - p0[1]).toFixed(1)} m on the host)`);
await B.screenshot({ path: 'store/shot_REJOIN1_back.png' });
for (const b of bs) await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
