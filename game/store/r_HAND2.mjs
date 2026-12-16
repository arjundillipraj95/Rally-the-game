// HAND2: every champion's body has the hand bones (30 bones); in battle each champion's hands take his battle shapes
// (config/hands.js BATTLE_HANDS) and in a duel Devi's and Otho's switch to theirs; what each holds sits in his closed
// hand (its grip within 3 cm of where the fingers close); Hrolf's horn poses wrap his hand round the horn; no errors.
// Needs the dev server. node store/r_HAND2.mjs
import { chromium } from 'playwright';
import { NodeIO } from '@gltf-transform/core';
import { open, frames } from './stage.mjs';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const CHAMPS = ['titus', 'hrolf', 'devi', 'sigrun', 'otho'];
for (const c of CHAMPS) { const d = await new NodeIO().read(`public/models/${c}_anim.glb`), J = d.getRoot().listSkins()[0].listJoints().map(j => j.getName());
  ok(J.length === 30 && ['Right', 'Left'].every(s => ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'].every(p => J.includes(s + p))), `${c}: body has the 8 hand bones (${J.length} bones)`); }
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
for (const c of CHAMPS) {
  const p = await open(b, 851, 393, { q: `?crown2=1&champ=${c}` }); p.on('pageerror', e => errs.push(c + ': ' + e.message));
  await p.click('#segMode button[data-v="crown"]'); await p.click('#goBtn'); await frames(p, 40);
  const r = await p.evaluate(async () => {
    const { HAND_SHAPES, BATTLE_HANDS } = await import('/src/config/hands.js'), H = await import('/src/render/rig/hands.js');
    const G = window.__fb.G, me = G.player, R = window.__live.get(me).R, B = BATTLE_HANDS[me.look ? me.look.model : ''] || R.battleHands;
    const PARTS = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'], S = { R: 'Right', L: 'Left' };
    // how far each hand is from a shape: each bone's turn from the model's own hand about its x, less (shape - what the model had)
    const off = shapes => Math.max(...['R', 'L'].flatMap(s => PARTS.map((n, i) => { const bn = R.mx[S[s] + n]; if (!bn || !bn.userData.q0) return 9;
      const d = bn.userData.q0.clone().invert().multiply(bn.quaternion); return Math.abs(2 * Math.atan2(d.x, d.w) - (HAND_SHAPES[shapes[s]][i] - bn.userData.curl)); })));
    const { POSES } = await import('/src/config/poses.js'), shapes = R.battleHands, posed = !!me.posefx, now = H.handsNow(R, me, posed && POSES[me.posefx.name] ? POSES[me.posefx.name].hands : null);
    // what he holds (seated by gripHands), from where the hand closes round it, across a sword's handle only
    const gap = h => { const C = H.gripCentre(R, h.side, h.shape); if (!C) return 9; const sock = h.piece.parent; sock.updateMatrix(); const d = C.sub(h.piece.position.clone().applyMatrix4(sock.matrix)).applyQuaternion(sock.quaternion.clone().invert()); if (!h.slide) d.z = 0; return d.length(); };
    const held = (R.held || []).filter(h => h.piece.visible || h.piece === R.horn).map(h => [h.piece === R.horn ? 'horn' : h.side === 'L' ? 'left-hand piece' : 'weapon', gap(h)]);
    const duel = H.handsNow(R, { duelId: 1 }, null);
    return { model: me.look && me.look.model, bones: R.list.length, shapes, posed, off: off(now), now, held, duel, duelWant: shapes.duel || null };
  });
  ok(r.bones === 30, `${c}: in battle his rig has 30 bones`);
  ok(r.now && r.off < .01, `${c}: hands at his battle shapes R '${r.now.R}' L '${r.now.L}' (worst ${r.off.toFixed(4)} rad off${r.posed ? ', in a pose' : ''})`);
  for (const [n, d] of r.held) ok(d < .03, `${c}: his ${n} sits in his closed hand (${(d * 100).toFixed(1)} cm from where it closes)`);
  if (r.duelWant) ok(r.duel.R === r.duelWant.R && r.duel.L === r.duelWant.L, `${c}: in a duel his hands go to R '${r.duel.R}' L '${r.duel.L}'`);
  if (c === 'hrolf') { // his horn: the chug's pose wraps his right hand round it, his left stays his own
    const h = await p.evaluate(async () => { const G = window.__fb.G, me = G.player; me.posefx = { name: 'hornHold', t: G.T, until: G.T + 30 }; return true; });
    await frames(p, 6);
    const w = await p.evaluate(async () => { const { HAND_SHAPES } = await import('/src/config/hands.js'), G = window.__fb.G, me = G.player, R = window.__live.get(me).R;
      const err = ['Fingers1', 'Fingers2', 'Thumb1', 'Thumb2'].map((n, i) => { const bn = R.mx['Right' + n], d = bn.userData.q0.clone().invert().multiply(bn.quaternion); return Math.abs(2 * Math.atan2(d.x, d.w) - (HAND_SHAPES.wrap[i] - bn.userData.curl)); });
      const out = { err: Math.max(...err), horn: !!(R.horn && R.horn.visible) }; me.posefx = null; return out; });
    ok(h && w.horn && w.err < .01, `hrolf: his horn in hand and his hand wrapped round it (worst ${w.err.toFixed(4)} rad off)`);
  }
  await p.close();
}
ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs[0] : ''));
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
