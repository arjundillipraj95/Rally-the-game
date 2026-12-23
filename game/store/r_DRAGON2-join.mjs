// DRAGON1 on a joined phone: the same god's dragon (health, what it does, where it's marked, its defenders' classes), and its
// end (points, titles, calls). Same start as r_CASTLE10-join (needs the servers).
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
await B.evaluate(async () => { const st8 = await import('/src/core/state.js'); window.__ev = []; st8.bus.on('msgIn', m => window.__ev.push(m.k)); });
await A.evaluate(async () => { window.__S = { ...await import('/src/core/sim.js'), ...await import('/src/core/sim/dragon.js') }; const { G } = window.__fb; G.T = 479.5; });
await B.evaluate(async () => { window.__S = await import('/src/core/sim.js'); });
const look = p => p.evaluate(() => { const { G } = window.__fb, b = window.__S.dragonOf(), u = b && b.units[0]; return b && { c: b.c, a: b.a, st: b.st, hp: Math.round(b.hp), max: b.max, aa: b.aa, sa: b.sa, on: b.on, marks: JSON.stringify(b.marks), sig: b.sigT, n: G.units.filter(o => o.kind === 'dragon').length, ti: u && u.ti, face: b.face, dead: u && u.dead, ice: G.c2.breaks.find(x => x.kind === 'glacier').hp, bar: !document.getElementById('glacier').hidden && document.getElementById('glacier').innerText.replace(/\s+/g, ' '), lit: document.querySelectorAll('#bossCls svg.on').length, pts: [0, 1, 2, 3].map(a => window.__fb.c2Points(a)).join('.'), T: G.T, t: G.T - b.t0 }; });
const stage = (st, more = {}) => A.evaluate(([st, more]) => { const { G } = window.__fb, b = window.__S.dragonOf(); clearInterval(window.__iv); b.biteT = b.tailT = b.breathT = 1e9; const f = () => { b.st = st; b.t0 = G.T - .3; b.done = true; b.hitS = b.hitS || new Set(); Object.assign(b, more); }; f(); window.__iv = setInterval(f, 5); }, [st, more]);
await waitT(2.5); let a = await look(A), b = await look(B);
ok(a && b && b.n === 1 && b.c === a.c && b.a === a.a && b.ti === a.ti && b.st === 'arrive' && Math.abs(a.t - b.t) < 2.5, `the same god's dragon arrives on both (${a && a.c} / ${b && b.c}, ${a && a.t.toFixed(1)} / ${b && b.t.toFixed(1)} s in)`);
await waitT(4); await stage('idle', { face: 1.2 }); await waitT(1.5); a = await look(A); b = await look(B);
ok(a.ice === 0 && b.ice === 0, 'the ice is broken on both'); ok(Math.abs(a.face - b.face) < .1 && a.max === b.max && a.bar === b.bar && /\d/.test(b.bar), `its bar and its facing the same (${b.bar})`);
for (const [st, m] of [['tail', { aa: 2 }], ['breath', { aa: -1.4 }], ['sign', { sa: 2.4, marks: [[4.5, 12], [-9, 3.2]] }], ['sig', { sa: 2.4, marks: [[4.5, 12], [-9, 3.2]] }]]) { await stage(st, m); await waitT(1.2); a = await look(A); b = await look(B);
  ok(b.st === st && (m.aa == null || Math.abs(b.aa - m.aa) < .05) && (m.sa == null || (Math.abs(b.sa - m.sa) < .05 && b.marks === JSON.stringify(m.marks))), `${st}: the same on both (${b.st} ${b.aa.toFixed(2)} ${b.sa.toFixed(2)} ${b.marks})`); }
await stage('idle'); const seen = await A.evaluate(async () => { const { G } = window.__fb, b = window.__S.dragonOf(), g = G.teams.map(s => s && s.leader).find(l => l && G.ALLY[l.ti % 4] === b.a); clearInterval(window.__iv2); window.__iv2 = setInterval(() => { g.dead = false; g.hp = g.max; g.x = 9; g.z = 0; }, 5); return g.ti; });
await waitT(2); a = await look(A); b = await look(B); ok(a.on > 0 && a.on === b.on && b.lit === [1, 2, 4].filter(k => b.on & k).length, `its defender's class shows on both (${a.on} / ${b.on}, ${b.lit} lit)`);
await A.evaluate(() => { clearInterval(window.__iv2); const b = window.__S.dragonOf(); b.hp = b.units[0].hp = b.max * .5; }); await waitT(1); a = await look(A); b = await look(B); ok(Math.abs(a.hp - b.hp) < 250 && b.hp < b.max * .7, `health the same (${a.hp} / ${b.hp})`);
await A.evaluate(() => { const { G } = window.__fb, b = window.__S.dragonOf(), k = G.teams.map(s => s && s.leader).find(l => l && G.ALLY[l.ti % 4] !== b.a); clearInterval(window.__iv); window.__S.dieDragon(b.units[0], k); });
await waitT(2); a = await look(A); b = await look(B);
ok(a.dead && b.dead && b.st === 'dead' && b.bar === false, 'it is dead on both, its bar gone'); ok(a.pts === b.pts, `points the same (${a.pts} / ${b.pts})`);
const gl = await B.evaluate(async () => { const M = await import('/src/ui/messages.js'); return M.glory.crown; }); ok(gl && gl.ti >= 0, 'the joined phone knows who slew it');
const calls = await B.evaluate(() => window.__ev); ok(calls.includes('dragonComes') && calls.includes('dragonSlain'), `its calls reached the joined phone (${calls.filter(k => /dragon/i.test(k)).join(', ')})`); void seen;
await b1.close(); await b2.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
