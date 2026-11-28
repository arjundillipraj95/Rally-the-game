// P0.7b: phones on different builds never play together; a stale phone is offered the update; finer positions.
// Pages pretend a build with ?bv=… (dev only). Needs the servers (restart the online service after editing it).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 1. positions: 2 cm steps, never more than 3 characters (the same line as netgame.js)
{
  const line = readFileSync(new URL('../src/net/netgame.js', import.meta.url), 'utf8').split('\n').find(l => l.startsWith('const encX'));
  const b36 = n => Math.max(0, Math.round(n)).toString(36), p36 = s => parseInt(s, 36);
  const { encX, decX } = new Function('b36', 'p36', line.replace(/^const /, 'var ').split('//')[0] + '; return { encX, decX };')(b36, p36);
  let worst = 0, longest = 0; for (let x = -300; x <= 300; x += 0.37) { const e = encX(x); longest = Math.max(longest, e.length); worst = Math.max(worst, Math.abs(decX(e) - x)); }
  ok(worst <= 0.0101 && longest <= 3, `positions: worst error ${(worst * 100).toFixed(2)} cm, longest ${longest} characters`);
}

const opts = { executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] };
const brs = [];
async function phone(q, nick) {
  const b = await chromium.launch(opts); brs.push(b);
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  await ctx.addInitScript(nick => { window.__testSheet = null; window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('fb-nick', nick); }, nick);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(nick, 'ERR', e.message));
  await p.goto('http://127.0.0.1:8766/?' + q); return p;
}

// 2. private code: a joiner on another build is never seated and is told why; one on the host's build is seated
{
  const H = await phone('bv=aaa', 'Host'), X = await phone('bv=bbb', 'Old'), Y = await phone('bv=aaa', 'Same');
  await sleep(800);
  await H.evaluate(() => document.getElementById('mpBtn').click()); await H.fill('#nick', 'Host'); await H.click('#hostBtn'); await sleep(2500);
  const code = await H.evaluate(() => document.getElementById('codeTxt').textContent);
  for (const P of [X, Y]) { await P.evaluate(() => document.getElementById('mpBtn').click()); await P.fill('#codeIn', code); await P.click('#joinBtn'); }
  await sleep(9000);
  const note = await X.evaluate(() => !document.getElementById('ovBrowse').hidden && document.getElementById('netNote').textContent);
  ok(/different version/.test(note || ''), `other build: left the lobby, told "${note}"`);
  const seats = await H.evaluate(async () => { const S = await import('/src/net/session.js'); return Object.keys(S.session.NET.seats).length; });
  ok(seats === 2, `host seated ${seats} (himself and the same-build phone)`);
  const yIn = await Y.evaluate(() => !document.getElementById('ovLobby').hidden);
  ok(yIn, 'same build: in the lobby');
}

// 3. matchmaking: different builds get different lobbies, the same build shares one
{
  const q = 'online=http://127.0.0.1:8787&crown2=1&bv=';
  const A = await phone(q + 'm1', 'Demi'), B = await phone(q + 'm2', 'Ana'), C = await phone(q + 'm1', 'Kai');
  for (const p of [A, B, C]) await p.waitForFunction(() => window.__on && window.__on.ON.up && window.__on.ON.me, null, { timeout: 30000 });
  for (const p of [A, B, C]) { await p.evaluate(() => window.__on.online.queue(0)); await sleep(1500); }
  const room = p => p.evaluate(() => window.__on.ON.lobby && window.__on.ON.lobby.room);
  const [ra, rb, rc] = [await room(A), await room(B), await room(C)];
  ok(ra && rb && ra !== rb, `other builds, other lobbies (${ra} / ${rb})`);
  ok(ra && ra === rc, `same build, same lobby (${ra} / ${rc})`);
  for (const p of [A, B, C]) await p.evaluate(() => window.__on.online.cancel());
}

// 4. a newer build is out: the Update bar shows on the menus
{
  const P = await phone('bv=old1', 'Me'); await sleep(800);
  await P.evaluate(async () => { window.__testNewer = 'new2'; const V = await import('/src/net/version.js'); await V.checkUpdate(); });
  const bar = await P.evaluate(() => { const b = document.getElementById('updBar'); return b && !b.hidden && b.textContent; });
  ok(/Update/.test(bar || ''), `update bar: "${bar}"`);
}

for (const b of brs) await b.close();
console.log(fails ? `${fails} FAILED` : 'r_P07b: all pass'); process.exit(fails ? 1 : 0);
