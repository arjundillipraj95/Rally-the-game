// V1e: a live voice call is watched for as long as it lives: a link lost for VKEEP.dropS, a failed link, or a call
// that stops carrying sound counts as dropped once (and is then redialled); a healthy call is left alone.
import { chromium } from 'playwright';
import { open } from './stage.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await open(browser, 851, 393, { q: '' });
const errs = []; page.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const o = await page.evaluate(async () => {
  const K = await import('/src/net/voicekeep.js'), S = await import('/src/config/sound.js');
  Object.assign(S.VKEEP, { dropS: .6, silentS: 1, checkS: .1 });
  const fake = () => { const f = { st: 'connected', pk: 0, grow: true };
    f.call = { peerConnection: { get iceConnectionState() { return f.st; }, getStats: async () => { if (f.grow) f.pk += 5; return new Map([['a', { type: 'inbound-rtp', kind: 'audio', packetsReceived: f.pk }]]); } } }; return f; };
  const run = async (setup, ms) => { const f = fake(); const got = []; K.keepCall(f.call, () => true, w => got.push(w)); await setup(f); await new Promise(z => setTimeout(z, ms)); return got; };
  const r = {};
  r.healthy = await run(async () => {}, 2000);
  r.blip = await run(async f => { await new Promise(z => setTimeout(z, 300)); f.st = 'disconnected'; await new Promise(z => setTimeout(z, 300)); f.st = 'connected'; }, 1500);
  r.lost = await run(async f => { await new Promise(z => setTimeout(z, 300)); f.st = 'disconnected'; }, 1500);
  r.failed = await run(async f => { await new Promise(z => setTimeout(z, 300)); f.st = 'failed'; }, 600);
  r.silent = await run(async f => { await new Promise(z => setTimeout(z, 400)); f.grow = false; }, 2200);
  r.dots = !!document.getElementById('vDots');
  return r; });
ok(o.healthy.length === 0, `a healthy call is left alone (${o.healthy})`);
ok(o.blip.length === 0, `a short blip under ${'dropS'} doesn't drop it (${o.blip})`);
ok(o.lost.join() === 'lost', `a link lost too long drops once (${o.lost})`);
ok(o.failed.join() === 'failed', `a failed link drops at once (${o.failed})`);
ok(o.silent.join() === 'silent', `a call that stops carrying sound drops once (${o.silent})`);
ok(o.dots, 'the battle has the friend dots');
ok(!errs.length, `no page errors ${errs.slice(0, 2)}`);
await browser.close(); console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
