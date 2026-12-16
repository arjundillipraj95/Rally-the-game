// HAND1: Titus has hand bones (four a hand); on the home his crossed arms close his hands to the pose's shape;
// in battle his hands take his battle shapes (HAND2: config/hands.js BATTLE_HANDS); nothing errors.
import { chromium } from 'playwright';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const PARTS = ['RightFingers1', 'RightFingers2', 'RightThumb1', 'RightThumb2', 'LeftFingers1', 'LeftFingers2', 'LeftThumb1', 'LeftThumb2'];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 851, height: 393 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://127.0.0.1:8766/?fresh=1'); await p.waitForTimeout(6000);
const home = await p.evaluate(async parts => {
  const { HAND_SHAPES } = await import('/src/config/hands.js'), { POSES } = await import('/src/config/poses.js');
  const G = window.__fb.G, c = G.units.find(u => u.demo && u.kind === 'captain'), R = window.__live.get(c).R;
  const shape = HAND_SHAPES[POSES[c.posefx.name].hands];
  // each bone's turn from the model's own hand, about its own x: should be the shape less what the model already had
  const err = parts.map((n, i) => { const bn = R.mx[n]; if (!bn || !bn.userData.q0) return 9;
    const d = bn.userData.q0.clone().invert().multiply(bn.quaternion), ang = 2 * Math.atan2(d.x, d.w);
    return Math.abs(ang - (shape[i % 4] - bn.userData.curl)); });
  return { bones: R.list.length, has: parts.every(n => !!R.mx[n]), pose: c.posefx.name, hands: POSES[c.posefx.name].hands, err: Math.max(...err) };
}, PARTS);
ok(home.has && home.bones === 30, `home: Titus has the 8 hand bones (${home.bones} bones)`);
ok(home.hands && home.err < .01, `home: ${home.pose} closes his hands to '${home.hands}' (worst ${home.err.toFixed(4)} rad off)`);
await b.close();
const b2 = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const q = await open(b2, 851, 393, { q: '?crown2=1' }); q.on('pageerror', e => errs.push(e.message));
await q.click('#segMode button[data-v="crown"]'); await q.click('#goBtn'); await frames(q, 30);
const bat = await q.evaluate(async parts => {
  const { HAND_SHAPES } = await import('/src/config/hands.js'), H = await import('/src/render/rig/hands.js'), G = window.__fb.G; let n = 0, worst = 0;
  for (const u of G.units) { const L = window.__live.get(u), R = L && L.R; if (!R || !R.mx || !R.mx.RightFingers1 || u.posefx || !R.battleHands) continue; n++;
    const sh = H.handsNow(R, u, null); // (HAND2: a hold as fitted)
    parts.forEach((nm, i) => { const bn = R.mx[nm], d = bn.userData.q0.clone().invert().multiply(bn.quaternion); worst = Math.max(worst, Math.abs(2 * Math.atan2(d.x, d.w) - ((w => Array.isArray(w) ? w : HAND_SHAPES[w])(sh[i < 4 ? "R" : "L"])[i % 4] - bn.userData.curl))); }); }
  return { n, worst };
}, PARTS);
ok(bat.n >= 1, `battle: champions with hand bones on the field (${bat.n})`);
ok(bat.worst < .01, `battle: their hands at their battle shapes (HAND2; worst ${bat.worst.toFixed(4)} rad off)`);
ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs[0] : ''));
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await b2.close(); process.exit(fails ? 1 : 0);
