// HOME2: the home shows the eclipse, the moonlight and the spotlight with the smug pose; a battle has none of them.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 851, height: 393 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://127.0.0.1:8766/?fresh=1'); await p.waitForTimeout(6000);
const home = await p.evaluate(async () => { const S = await import('/src/render/scene.js'), G = window.__fb.G; let spot = 0; S.scene.traverse(o => { if (o.isSpotLight) spot++; });
  const cap = G.units.find(u => u.demo && u.kind === 'captain'); return { spot, pose: cap && cap.posefx && cap.posefx.name, tag: (document.querySelector('.htag') || {}).textContent, sub: document.getElementById('playSub').textContent }; });
ok(home.spot === 1, `home: one spotlight (${home.spot})`); ok(home.pose === 'crossArms', `home: Titus stands arms crossed (${home.pose})`);
ok(/gods are bored/.test(home.tag || ''), 'home: the tagline'); ok(/0 mercy/.test(home.sub), `home: Play's line (${home.sub})`);
await b.close();
const b2 = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const q = await open(b2, 851, 393, { q: '?crown2=1' }); await q.click('#segMode button[data-v="crown"]'); await q.click('#goBtn'); await frames(q, 20);
const bat = await q.evaluate(async () => { const S = await import('/src/render/scene.js'); let spot = 0; S.scene.traverse(o => { if (o.isSpotLight) spot++; }); return spot; });
ok(bat === 0, `battle: no home spotlight or eclipse (${bat})`);
ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs[0] : ''));
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await b2.close(); process.exit(fails ? 1 : 0);
