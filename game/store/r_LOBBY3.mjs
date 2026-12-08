// LOBBY3: the matchmade lobby in two steps. Step 1, your champion: filters, Owned, search, a picture grid, the one you're
// on with Lock in (your main to start; a teammate's champion Taken). Step 2, your lane, with a Change champion card.
// Not locked with 20 s left: locked for you. Your main stays your main.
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
await A.waitForFunction(() => document.querySelector('#mlPop:not([hidden]) .lsch'), null, { timeout: 30000 }); await sleep(800);
const g0 = await A.evaluate(() => ({ ids: [...document.querySelectorAll('#mlPop .lsch')].map(b => b.dataset.ch), on: (document.querySelector('#mlPop .lsch.on') || {}).dataset?.ch, lock: !!document.querySelector('#mlPop [data-lockin]'), lane: !!document.querySelector('#mlPop [data-lane]') }));
ok(g0.ids.length >= 4 && g0.on === 'titus' && g0.lock && !g0.lane, `step 1: the grid, your main picked, Lock in, no lanes yet (${g0.ids})`);
await A.screenshot({ path: 'store/shot_LOBBY3_champ.png' });
for (const [k, want] of [['moves', '.mvrow'], ['army', '.csunit'], ['lore', '.cslorebox'], ['skins', '.csskins'], ['stats', '.csrow']]) {
  await A.evaluate(k => document.querySelector(`#mlPop [data-info="${k}"]`).click(), k); await sleep(200);
  const n = await A.evaluate(w => document.querySelectorAll('#mlPop .lsinfo ' + w).length, want);
  ok(n > 0, `his ${k} tab shows (${n} ${want})`);
  if (k === 'moves') await A.screenshot({ path: 'store/shot_LOBBY3_moves.png' });
}
await A.evaluate(() => document.querySelector('#mlPop [data-cls="striker"]').click()); await sleep(300);
const f = await A.evaluate(() => [...document.querySelectorAll('#mlPop .lsch')].map(b => b.dataset.ch));
ok(f.length && f.every(id => id === 'devi'), `Striker shows strikers only (${f})`);
await A.evaluate(() => document.querySelector('#mlPop [data-cls=""]').click()); await sleep(300);
await A.fill('#mlPop .lssearch', 'sig'); await sleep(200);
const sr = await A.evaluate(() => [...document.querySelectorAll('#mlPop .lsch')].filter(b => !b.hidden).map(b => b.dataset.ch));
ok(sr.join() === 'sigrun', `search "sig" finds Sigrun (${sr})`);
await A.fill('#mlPop .lssearch', ''); await sleep(200);
await A.evaluate(() => document.querySelector('#mlPop .lsch[data-ch="devi"]').click()); await sleep(1200);
const p = await A.evaluate(() => ({ on: document.querySelector('#mlPop .lsch.on').dataset.ch, name: document.querySelector('#mlPop .lsname b').textContent, main: localStorage.getItem('rally-champ') }));
ok(p.on === 'devi' && /Devi/.test(p.name) && p.main === 'titus', `picking Devi shows her on the right; main stays Titus (${p.name}, ${p.main})`);
await A.evaluate(() => document.querySelector('#mlPop [data-lockin]').click()); await sleep(500);
const l = await A.evaluate(() => ({ lane: !!document.querySelector('#mlPop [data-lane]'), card: (document.querySelector('#mlPop .mlmine b') || {}).textContent, done: document.querySelector('#mlPop [data-done]').disabled }));
ok(l.lane && /Devi/.test(l.card || '') && l.done, `Lock in: step 2, lanes, your champion card (${l.card}); Done waits for a lane`);
await A.evaluate(() => document.querySelector('#mlPop [data-lane="L"]').click()); await sleep(600);
ok(!(await A.evaluate(() => document.querySelector('#mlPop [data-done]').disabled)), 'with a lane, Done is ready');
await A.screenshot({ path: 'store/shot_LOBBY3_lane.png' });
await A.evaluate(() => document.querySelector('#mlPop [data-change]').click()); await sleep(300);
ok(await A.evaluate(() => !!document.querySelector('#mlPop .lsch')), 'Change champion goes back to step 1');
// a teammate holds Devi: she's Taken and Lock in says so
const t = await A.evaluate(async () => {
  const M = await import('/src/ui/matchlobby.js'), L = JSON.parse(JSON.stringify(M.mlState().L)), me = window.__on.ON.me.id;
  const side = L.sides.find(sd => sd.some(x => x && x.id === me)); const k = side.findIndex(x => !x || x.id !== me);
  side[k] = { id: 'mate1', nick: 'Ana', ch: 'devi', ready: false, lane: null }; M.mlRender(L);
  const d = document.querySelector('#mlPop .lsch[data-ch="devi"]'), b = document.querySelector('#mlPop [data-lockin]');
  return { dis: d.disabled, tag: (d.querySelector('small') || {}).textContent, lock: b.textContent, mate: [...document.querySelectorAll('#mlPop .lsmate small')].map(x => x.textContent).join('|') };
});
ok(t.dis && t.tag === 'Taken' && t.lock === 'Taken' && /Devi/.test(t.mate), `a teammate's champion is Taken and his pick shows on the left (${t.mate})`);
await A.screenshot({ path: 'store/shot_LOBBY3_taken.png' });
// 15 s left and not locked: locked for you on a free champion
const a = await A.evaluate(async () => { const M = await import('/src/ui/matchlobby.js'), L = JSON.parse(JSON.stringify(M.mlState().L)); L.endsIn = 15000; M.mlRender(L); M.mlAutos(); return { step: M.mlState().step, locked: M.mlState().locked, ch: (await import('/src/champions/index.js')).myChamp() }; });
ok(a.step === 'lane' && a.locked, `with 15 s left you're locked in (${a.ch})`);
const fc = await A.evaluate(async () => { const C = await import('/src/ui/champselect.js'); return [C.freeChamp('devi', new Set(['devi'])), C.freeChamp('titus', new Set(['devi']))]; });
ok(fc[0] !== 'devi' && fc[1] === 'titus', `a locked pick a teammate holds moves to a free champion; a free main stays (${fc})`);
await A.evaluate(async () => { const H = await import('/src/app/home.js'); H.seedDemo(); }); await sleep(300);
ok(await A.evaluate(async () => (await import('/src/champions/index.js')).myChamp()) === 'titus', 'home again: your main shows');
ok(!errs.length, `no page errors ${errs.slice(0, 2)}`);
await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
