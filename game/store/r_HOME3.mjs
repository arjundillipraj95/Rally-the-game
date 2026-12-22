// HOME3: the home stances of Devi, Sigrun and Otho, Hrolf's swig re-made, and the home's fixes. For each: he takes his
// hold on the home, plays the flourish and comes back to the hold; his hands at the pose's shapes; his lowest toe on the
// ledge; what he holds in his closed hand; Devi's bow tip on the stone, Hrolf's horn mouth up in the hold and at his lips
// in the swig. The men behind him are his own (Otho's Autootho), none out wide; the home draws at the phone's own
// sharpness (up to 2x) and a battle goes back to its rung; no errors. Needs the dev server. node store/r_HOME3.mjs
import { chromium } from 'playwright';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
const WANT = { devi: ['bowRest', 'arrowSight', 'arch'], sigrun: ['axeShoulder', 'axeTurn', 'sword'], otho: ['tinker', 'tinkerWind', 'foot'], hrolf: ['hornHold', 'hornSwig', 'sword'] };
// the measures, in the page: hands against the pose's shapes, the lowest toe against the ledge's top, the held pieces
const MEASURE = async () => {
  const { HAND_SHAPES } = await import('/src/config/hands.js'), H = await import('/src/render/rig/hands.js'), { POSES } = await import('/src/config/poses.js');
  const G = window.__fb.G, me = G.units.find(u => u.demo && u.kind === 'captain'), R = window.__live.get(me).R, V = R.mx.Hips.position.constructor;
  const PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], S = { R: 'Right', L: 'Left' }, name = me.posefx && me.posefx.name, now = H.handsNow(R, me, POSES[name] && POSES[name].hands);
  const hands = Math.max(...['R', 'L'].flatMap(s => PARTS.map((n, i) => { const bn = R.mx[S[s] + n]; if (!bn || !bn.userData.q0) return 9;
    const d = bn.userData.q0.clone().invert().multiply(bn.quaternion), w = Array.isArray(now[s]) ? now[s] : HAND_SHAPES[now[s]]; return Math.abs(2 * Math.atan2(d.x, d.w) - (w[i] - bn.userData.curl)); })));
  R.root.updateMatrixWorld(true);
  const w = o => o.getWorldPosition(new V()), toe = Math.min(w(R.mx.LeftToeBase).y, w(R.mx.RightToeBase).y), top = me.baseY + .26;
  // each fitted handle: how far its line passes from where his hand closes (cm)
  const held = (R.held || []).filter(h => h.fit && h.piece.visible).map(h => { const M = h.piece.matrixWorld, o = new V().setFromMatrixPosition(M), a = new V(0, 0, 1).transformDirection(M).normalize(), at = R.mx[S[h.side] + 'Hand'].localToWorld(h.fit.at.clone()).sub(o); return +(at.addScaledVector(a, -at.dot(a)).length() * 100).toFixed(1); });
  const low = o => { let y = 1e9; const v = new V(); o.traverse(m => { if (!m.isMesh || !m.visible) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) y = Math.min(y, v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).y); }); return y; };
  const bow = R.bones.hand_L.children.find(c => !c.isBone && c.visible && /bow/i.test(JSON.stringify(c.userData) + c.name) ) || R.bones.hand_L.children.filter(c => !c.isBone && c.visible).pop();
  const ctr = o => { const v = new V(); o.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(v); v.applyMatrix4(m.matrixWorld); } }); return v; };
  const horn = R.horn && R.horn.visible ? { rim: ctr(R.horn.getObjectByName('rim')), tip: ctr(R.horn.getObjectByName('tip')) } : null, head = w(R.mx.Head), f = new V(Math.sin(me.face), 0, Math.cos(me.face));
  // each hand against what it holds: from the middle of his closed fist (its shape now) to the piece's surface (cm)
  const surf = (o, g) => { let best = 1e9; const A = new V(), B = new V(), q = new V(); o.traverse(m => { if (!m.isMesh || !m.visible) return; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count, at = k => I ? I.getX(k) : k;
    for (let t = 0; t < n; t += 3) for (let e = 0; e < 3; e++) { A.fromBufferAttribute(P, at(t + e)).applyMatrix4(m.matrixWorld); B.fromBufferAttribute(P, at(t + (e + 1) % 3)).applyMatrix4(m.matrixWorld); for (let k = 0; k <= 8; k++) best = Math.min(best, q.lerpVectors(A, B, k / 8).distanceTo(g)); } }); return +(best * 100).toFixed(1); };
  const fist = {}; for (const s of ['R', 'L']) { const sh = now[s]; if (typeof sh !== 'string' || sh === 'relaxed' || sh === 'open') continue; const gc = H.gripCentre(R, s, sh); if (!gc) continue; const g = R.mx[S[s] + 'Hand'].localToWorld(gc.clone());
    const what = s === 'L' && R.xbow && R.xbow.visible ? [R.xbow] : s === 'R' && R.horn && R.horn.visible ? [R.horn] : [...R.bones['hand_' + s].children.filter(c => !c.isBone && c.visible && !/^blade/.test(c.name) && c !== R.horn), ...(s === 'R' && R.xbow ? [R.xbow] : [])];
    if (what.length) fist[s] = Math.min(...what.map(o => surf(o, g))); }
  return { name, hands, fist, toe: +((toe - top) * 100).toFixed(1), held, bowLow: bow ? +((low(bow) - top) * 100).toFixed(1) : null,
    hornUp: horn ? +((horn.rim.y - horn.tip.y) * 100).toFixed(1) : null, lips: horn ? +(horn.rim.distanceTo(R.mx.Head.getWorldPosition(new V()).add(new V(0, .05, .27).applyQuaternion(R.mx.Head.getWorldQuaternion(R.root.quaternion.clone())))) * 100).toFixed(1) : null };
};
for (const [c, [hold, fl, kind]] of Object.entries(WANT)) {
  const p = await b.newPage({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 3 }); p.on('pageerror', e => errs.push(c + ': ' + e.message));
  await p.goto(`http://127.0.0.1:8766/?fresh=1&champ=${c}`); await p.waitForTimeout(6000);
  // the stance and the flourish, as the home plays them on its own (a flourish every 6-9 s)
  const seen = []; for (let k = 0; k < 60 && !(seen.includes(fl) && seen[seen.length - 1] === hold && seen.lastIndexOf(fl) < seen.length - 1); k++) { seen.push(await p.evaluate(() => { const me = window.__fb.G.units.find(u => u.demo && u.kind === 'captain'); return me && me.posefx && me.posefx.name; })); await p.waitForTimeout(400); }
  ok(seen[0] === hold || seen.includes(hold), `${c}: takes the hold '${hold}' on the home`);
  ok(seen.includes(fl) && seen[seen.length - 1] === hold, `${c}: plays the flourish '${fl}' and comes back to the hold`);
  // held still at the hold and at the flourish's peak (dev knob)
  for (const [nm, at] of [[hold, 0], [fl, { devi: 1.1, sigrun: .1, otho: .8, hrolf: 1.2 }[c]]]) {
    await p.evaluate(([nm, at]) => { window.__homePose = { name: nm, at }; }, [nm, at]); await p.waitForTimeout(700);
    const m = await p.evaluate(MEASURE);
    ok(m.name === nm && m.hands < .01, `${c} ${nm}@${at}: hands at the pose's shapes (worst ${m.hands.toFixed(4)} rad off)`);
    ok(Math.abs(m.toe) <= 3, `${c} ${nm}@${at}: lowest toe on the ledge (${m.toe} cm from its top)`);
    const lim = c === 'hrolf' ? 9 : c === 'sigrun' ? 32 : 4; // (Hrolf's horn is thick; Sigrun's left fist is behind her shield's boss, as in battle)
    ok(Object.values(m.fist).every(d => d <= lim) && Object.keys(m.fist).length, `${c} ${nm}@${at}: each closed hand on what it holds (${JSON.stringify(m.fist)} cm)`);
    ok(m.held.every(d => d <= 3), `${c} ${nm}@${at}: what is held sits in the closed hand (${m.held.join(', ') || 'no fitted handle'} cm from the fit)`);
    if (c === 'devi' && nm === hold) ok(m.bowLow != null && m.bowLow > -4 && m.bowLow < 8, `devi: her bow's lower tip on the stone (${m.bowLow} cm from its top)`);
    if (c === 'hrolf' && nm === hold) ok(m.hornUp > 30, `hrolf: the horn's mouth up, over its tip (${m.hornUp} cm)`);
    if (c === 'hrolf' && nm === fl) ok(m.lips < 18 && m.hornUp < -20, `hrolf: in the swig the horn's mouth at his lips (${m.lips} cm), its tip up (${-m.hornUp} cm over the mouth)`);
  }
  if (c === 'otho' || c === 'devi') { // his own men behind him, none out wide; the home sharp
    const r = await p.evaluate(() => { const G = window.__fb.G, me = G.units.find(u => u.demo && u.kind === 'captain'), men = G.units.filter(u => u.demo && u.kind !== 'captain');
      const cv = document.querySelector('canvas'); return { kinds: [...new Set(men.map(u => u.kind))], n: men.length, auto: men.every(u => !!u.auto), wide: Math.max(...men.map(u => Math.hypot(u.x - me.x, u.z - me.z))), pr: +(cv.width / innerWidth).toFixed(2) }; });
    ok(r.n === 3 && r.kinds.length === 1 && r.kinds[0] === kind && (c !== 'otho' || r.auto), `${c}: own men behind (${r.n} ${r.kinds.join('/')}${c === 'otho' ? r.auto ? ', Autootho' : ', NOT Autootho' : ''})`);
    ok(r.wide < 6.5, `${c}: none out wide behind the menu panels (furthest ${r.wide.toFixed(1)} m)`);
    ok(r.pr === 2, `${c}: the home draws sharp on a 3x phone (${r.pr}x)`);
  }
  await p.close();
}
{ // a battle goes back to its own resolution (Medium: 1.35x on a 3x phone)
  const q = await b.newPage({ viewport: { width: 851, height: 393 }, deviceScaleFactor: 3 }); q.on('pageerror', e => errs.push('battle: ' + e.message));
  await q.addInitScript(() => { window.__testSheet = true; localStorage.setItem('rally-quality', 'medium'); localStorage.setItem('rally-tutorial-done', '1'); });
  await q.goto('http://127.0.0.1:8766/?crown2=1'); await q.waitForTimeout(5000);
  const home = await q.evaluate(() => +(document.querySelector('canvas').width / innerWidth).toFixed(2));
  await q.click('#segMode button[data-v="crown"]'); await q.click('#goBtn'); await q.waitForTimeout(5000);
  const bat = await q.evaluate(() => +(document.querySelector('canvas').width / innerWidth).toFixed(2));
  ok(home === 2 && bat === 1.35, `the home at 2x, a battle back at its Medium 1.35x (${home}x, ${bat}x)`); await q.close();
}
ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs[0] : ''));
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
