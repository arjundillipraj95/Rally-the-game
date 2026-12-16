// HAND2: every champion's body has the hand bones (30 bones); in battle each champion's hands take his battle shapes
// (config/hands.js BATTLE_HANDS; a 'hold' fitted to what he holds) and in a duel Devi's and Otho's switch to theirs; what each holds sits in his closed
// hand (render/rig/gripfit.js: the handle in the hole his hand leaves, pressed in a little at most, no gap) and Otho's
// crossbow hangs from his right fist; Hrolf's horn poses wrap his hand round the horn; no errors.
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
      const d = bn.userData.q0.clone().invert().multiply(bn.quaternion); const w = Array.isArray(shapes[s]) ? shapes[s] : HAND_SHAPES[shapes[s]]; return Math.abs(2 * Math.atan2(d.x, d.w) - (w[i] - bn.userData.curl)); })));
    const { POSES } = await import('/src/config/poses.js'), shapes = R.battleHands, posed = !!me.posefx, now = H.handsNow(R, me, posed && POSES[me.posefx.name] ? POSES[me.posefx.name].hands : null);
    // what he holds (seated by gripHands): a weapon fitted to his skin: the hole his hand leaves round its handle no smaller
    // than 65% of the handle (pressed in a little at most: Sigrun's small hand on her thick haft) and a thinner handle pressed to the side of the hole (no gap)
    R.root.updateMatrixWorld(true); const V = R.mx.Hips.position.constructor, sc = R.mx.RightHand.getWorldScale(new V()).x; // (the hand bone's units)
    const gapOf = h => { if (!h.piece.visible) return [0, 0]; const M = h.piece.matrixWorld, o = new V().setFromMatrixPosition(M), a = new V(0, 0, 1).transformDirection(M).normalize(), S = h.side === "R" ? "Right" : "Left", tH = R.mx[S + "Hand"].localToWorld(h.fit.at.clone()).sub(o).dot(a), off = R.mx[S + "Hand"].localToWorld(h.fit.at.clone()).sub(o).addScaledVector(a, -tH).length() / sc; let d = 1e9; // (round the line where it passes his hand)
      R.root.traverse(m => { if (!m.isSkinnedMesh) return; const sk = m.skeleton, J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight, v = new V();
        for (let i = 0; i < J.count; i++) { let w = 0; [[J.getX(i), W.getX(i)], [J.getY(i), W.getY(i)], [J.getZ(i), W.getZ(i)], [J.getW(i), W.getW(i)]].forEach(([j, ww]) => { const n = sk.bones[j].name; if (n.startsWith(S + 'Fingers') || n.startsWith(S + 'Thumb') || n === S + 'Hand') w += ww; }); if (w < .5) continue; // (all the hand's skin as it is now: no finger nor palm in the handle)
          m.getVertexPosition(i, v); m.localToWorld(v); const q = v.sub(o), t = q.dot(a); if (Math.abs(t - tH) > .05 * sc) continue; d = Math.min(d, q.addScaledVector(a, -t).length()); } });
      return [d / sc - h.fit.r, off]; }; // (the handle's surface to the nearest skin of the hand round it, in the body's own units)
    const held = (R.held || []).filter(h => h.fit && h.turn).map(h => [h.side === 'L' ? 'left-hand piece' : 'weapon', h.fit.hole, h.fit.r, ...gapOf(h), h.piece.visible]);
    const duel = H.handsNow(R, { duelId: 1 }, null);
    return { model: me.look && me.look.model, bones: R.list.length, shapes, posed, off: off(now), now, held, duel, duelWant: shapes.duel || null };
  });
  ok(r.bones === 30, `${c}: in battle his rig has 30 bones`);
  ok(r.now && r.off < .01, `${c}: hands at his battle shapes R '${Array.isArray(r.now.R) ? 'fitted hold' : r.now.R}' L '${Array.isArray(r.now.L) ? 'fitted hold' : r.now.L}' (worst ${r.off.toFixed(4)} rad off${r.posed ? ', in a pose' : ''})`);
  for (const [n, d, rr, gap, line, vis] of r.held) ok(d >= rr * .65 && (!vis || (gap < .004 && line < .003)), `${c}: his ${n} sits in his closed hand (handle ${(rr * 200).toFixed(1)} cm thick, his hand's hole ${(d * 200).toFixed(1)} cm, ${vis ? `nearest skin ${(gap * 100).toFixed(1)} cm off its surface, its line ${(line * 100).toFixed(1)} cm from the fit` : 'put away now'})`);
  if (c === 'otho') { const g = await p.evaluate(async () => { const H = await import('/src/render/rig/hands.js'), R = window.__live.get(window.__fb.G.player).R; return !!(R.xbow && R.xbow.visible && H.gripWorld(R, 'R')); }); ok(g, 'otho: his crossbow hangs from his right fist'); }
  if (r.duelWant) ok(['R', 'L'].every(k => r.duel[k] === r.duelWant[k] || (r.duelWant[k] === 'hold' && Array.isArray(r.duel[k]))), `${c}: in a duel his hands go to his duel shapes`);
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
