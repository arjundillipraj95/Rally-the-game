// LOBBY2: the matchmade lobby picks your champion for this battle: a class filter and a picture grid of the champions
// you own, your main picked to start; a pick reaches the service (your seat shows it) without changing your main; a
// champion a teammate holds is taken; Done needs a lane and a champion nobody on your side has; home again, your main.
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const ctx = await b.newContext({ viewport: { width: 851, height: 393 } });
await ctx.addInitScript(() => { window.__testSheet = null; window.__PEER_OPTS = { host: '127.0.0.1', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; localStorage.setItem('rally-tutorial-done', '1'); localStorage.setItem('rally-quality', 'low'); localStorage.setItem('fb-nick', 'Demi'); localStorage.setItem('rally-champ', 'titus'); });
const A = await ctx.newPage(); const errs = []; A.on('pageerror', e => errs.push(e.message));
await A.goto('http://127.0.0.1:8766/?online=http://127.0.0.1:8787&crown2=1');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await A.waitForFunction(() => window.__on && window.__on.ON.up && window.__on.ON.me, null, { timeout: 30000 });
await A.click('#segFmt button[data-v="2"]'); await A.click('#playBtn');
await A.waitForFunction(() => document.querySelector('#mlPop:not([hidden]) .mlch'), null, { timeout: 30000 }); await sleep(800);
const g0 = await A.evaluate(() => ({ ids: [...document.querySelectorAll('#mlPop .mlch')].map(b => b.dataset.ch), on: (document.querySelector('#mlPop .mlch.on') || {}).dataset?.ch, done: document.querySelector('#mlPop [data-done]').disabled }));
ok(g0.ids.length >= 4 && g0.on === 'titus', `the grid shows your champions with your main picked (${g0.ids}, ${g0.on})`);
ok(g0.done, 'Done waits for a lane');
await A.evaluate(() => document.querySelector('#mlPop [data-cls="striker"]').click()); await sleep(300);
const f = await A.evaluate(() => [...document.querySelectorAll('#mlPop .mlch')].map(b => b.dataset.ch));
ok(f.length >= 1 && f.every(id => ['devi'].includes(id)), `the Striker filter shows only strikers (${f})`);
await A.evaluate(() => document.querySelector('#mlPop .mlch[data-ch="devi"]').click()); await sleep(1500);
const p = await A.evaluate(() => { const me = window.__on.ON.me.id; return { pick: document.querySelector('#mlPop .mlch.on').dataset.ch, seat: [...document.querySelectorAll('#mlPop .mlseat.me img')].map(i => i.src.split('/').pop())[0], main: localStorage.getItem('rally-champ') }; });
ok(p.pick === 'devi' && /devi/.test(p.seat || ''), `picking Devi shows on your seat (${p.seat})`);
ok(p.main === 'titus', `your main stays Titus (${p.main})`);
await A.evaluate(() => document.querySelector('#mlPop [data-cls=""]').click());
await A.evaluate(() => document.querySelector('#mlPop [data-lane="L"]').click()); await sleep(600);
ok(!(await A.evaluate(() => document.querySelector('#mlPop [data-done]').disabled)), 'with a lane, Done is ready');
await A.screenshot({ path: 'store/shot_LOBBY2.png' });
// a teammate holds Devi: she's taken, your pick clashes, Done waits
const t = await A.evaluate(async () => {
  const M = await import('/src/ui/matchlobby.js'), L = JSON.parse(JSON.stringify(M.mlState().L)), me = window.__on.ON.me.id;
  const side = L.sides.find(sd => sd.some(x => x && x.id === me)); const k = side.findIndex(x => !x || x.id !== me);
  side[k] = { id: 'mate1', nick: 'Ana', ch: 'devi', ready: false, lane: null }; M.mlRender(L);
  const d = document.querySelector('#mlPop .mlch[data-ch="devi"]');
  return { dis: d.disabled, tag: d.querySelector('small').textContent, done: document.querySelector('#mlPop [data-done]').disabled, note: document.querySelector('#mlPop .mlnote').textContent };
});
ok(t.dis && t.tag === 'Taken' && t.done && /teammate/.test(t.note), `a teammate's champion is taken and Done waits (${t.tag}; ${t.note})`);
await A.screenshot({ path: 'store/shot_LOBBY2_taken.png' });
const svc = await A.evaluate(async () => { const r = await new Promise(z => { const off = window.__on.bus.on ? null : null; z(true); }); return r; });
await A.evaluate(async () => { const H = await import('/src/app/home.js'); H.seedDemo(); }); await sleep(300);
ok(await A.evaluate(async () => (await import('/src/champions/index.js')).myChamp()) === 'titus', 'home again: your main shows');
ok(!errs.length, `no page errors ${errs.slice(0, 2)}`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
