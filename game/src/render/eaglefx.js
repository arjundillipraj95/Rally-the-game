// C3d/C3g what Eagle's fall shows, on every phone, from the fxeagle and fxeagleland moments: a glowing gold circle
// where he will land (from the crouch; an inner ring closes in as the landing nears), the eagle's shadow on the
// ground under him and ahead, and the slam: two shockwaves, a burst of sparks and dust, a shake nearby and a beat's
// hold for whoever it hits or made it. Joined phones also play his clip (unit.act).
import { bus, G, isEnemy } from '../core/state.js';
import { champOf } from '../champions/index.js';
import { body } from '../core/body.js';
import { spark, dust, shockwave } from './effects.js';
import { ringTex, eagleTex, decal, place, drop, starburst, FC, setFc } from './fxkit.js';
import { impact } from './feel.js';
import { bodyHit, strikeMoment, crackMark, stoneRing, sideFor } from './bodyhit.js'; // (HIT4)
import { BODYHIT } from '../config/bodyhit.js';
import { sfx, hush } from '../ui/audio.js';
import { leapOf } from '../core/sim/eagle.js'; // (HROLF1: Thunder Drop too)

const live = new Map(); // unit id -> { u, x, z, t0, d, ring, inner, bird }
const flash = []; // (FX1) the slam's ring, blown out and fading
const at = q => String(q || '').split(',').map(Number);
function clear(id) { const L = live.get(id); if (!L) return; drop(L.ring); drop(L.inner); drop(L.bird); live.delete(id); }
const standUp = u => { if (u.act && u.act.name === 'eagle' && !u.eagle) u.act = null; };
bus.on('fxmsg', e => { if (e && e.u) setFc(e.u); // (BAL1)
  if (!e.u) return;
  if (e.k === 'fxeagle') {
    const [x, z, late] = at(e.q), d = leapOf(e.u.ti); if (!d || !Number.isFinite(x)) return; const t0 = G.T - (late ? d.crouch : 0); // (FEEL2c: a lock-on's circle comes as he leaves the ground)
    clear(e.u.id);
    const rc = d.slot !== 'special' && G.player && isEnemy(e.u, G.player) ? 0xff3a2a : FC; // (ULTFX1: Eagle's fall's circle red for his enemies)
    const ring = decal(ringTex, d.r * 2, d.r * 2, { color: rc }), inner = decal(ringTex, d.r * 2, d.r * 2, { opacity: .8, color: rc }), bird = decal(eagleTex, 4.4, 2.75, { add: false, opacity: 0, color: 0x000000 });
    place(ring, x, z); place(inner, x, z, 0, .14); bird.visible = false;
    live.set(e.u.id, { u: e.u, x, z, t0, d, ring, inner, bird });
    { const wait = Math.max(0, d.crouch - (G.T - t0)), fall = d.air - BODYHIT.hush.pre, tg = e.u === G.player; // (HIT4: a rising sound through the leap, then a split second of quiet; your camera to the side)
      sfx.fallRise(x, z, wait + fall, d.slot === 'special'); if (G.player && Math.hypot(G.player.x - x, G.player.z - z) < 14) hush(BODYHIT.hush.pre, BODYHIT.hush.to, BODYHIT.hush.back, wait + fall);
      if (tg) sideFor(e.u, x, z, d.r + 2.5, wait + d.air, BODYHIT.view.leap); }
    if (e.fromNet && !late) e.u.act = { name: 'eagle', t: G.T }; // (the host's rules set it there; a lock-on's leap began a crouch ago, its act already sent)
  } else if (e.k === 'fxeagleland') {
    const [x, z] = at(e.q); clear(e.u.id);
    // (HIT4) two different landings: Eagle's fall breaks the ground under a white flash and puts them on a knee; Thunder
    // Drop is all earth: stones jump round the circle and they bounce
    const d = leapOf(e.u.ti), r = (d && d.r) || 4, gy = (e.u.y || 0) + .8, drop1 = !!(d && d.slot === 'special'), kind = drop1 ? 'thud' : 'eagle', hit = [];
    if (drop1) { stoneRing(x, z, r); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; dust(x + Math.sin(a) * r * .55, z + Math.cos(a) * r * .55); dust(x + Math.sin(a) * r, z + Math.cos(a) * r); } shockwave(x, z, r * 1.3, 0xd9c3a0); }
    else { shockwave(x, z, r * 1.6, 0xfff1c2); shockwave(x, z, 3, FC); spark(x, (e.u.y || 0) + .6, z, FC, 24); starburst(x, gy + .6, z, 6); crackMark(x, z, r); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; dust(x + Math.sin(a) * 2.2, z + Math.cos(a) * 2.2); }
      const blast = decal(ringTex, r * 2.4, r * 2.4, { opacity: 1, color: FC }); place(blast, x, z, 0, .15); flash.push({ m: blast, t0: G.T }); }
    for (const o of G.units) if (!o.dead && o !== e.u && isEnemy(o, e.u) && Math.hypot(o.x - x, o.z - z) < r + .6) { if (o.leader) { hit.push(o); bodyHit(o, e.u, kind, Math.atan2(o.x - x, o.z - z)); } else impact(o, e.u, .6); }
    strikeMoment(e.u, hit, kind, x, z, { ult: !drop1, near: 4.5 });
    const me = G.player, dd = me && !me.dead ? Math.hypot(me.x - x, me.z - z) : 99; if (dd < 12) bus.emit('shake', Math.max(.3, .6 - dd * .03));
    if (e.fromNet) { setTimeout(() => standUp(e.u), 250); }
  }
});
// every frame (render/overlay.js): the circle pulses and its inner ring closes in; the shadow runs ahead of him
export function drawEagle() {
  for (let i = flash.length - 1; i >= 0; i--) { const F = flash[i], k = (G.T - F.t0) / .5; if (k >= 1 || k < 0) { drop(F.m); flash.splice(i, 1); continue; } F.m.scale.setScalar(1 + k * .6); F.m.material.opacity = 1 - k; }
  if (!live.size) return;
  for (const [id, L] of live) {
    const d = L.d, u = L.u, t = G.T - L.t0, fly = d.crouch + d.air;
    if (t > fly + .6 || u.dead) { clear(id); standUp(u); continue; }
    const k = Math.min(1, Math.max(0, t / fly));
    L.ring.material.opacity = .75 + .25 * Math.sin(G.T * 14);
    L.inner.scale.setScalar(Math.max(.05, 1 - k)); L.inner.material.opacity = .5 + .5 * k;
    if (t > d.crouch) {
      const jy = Math.max(0, u.jy || 0), s = (.9 + .4 * Math.min(1, jy / d.h)) * body.champ, f = u.face || 0;
      L.bird.visible = d.slot !== 'special'; place(L.bird, u.x + Math.sin(f) * 1.2, u.z + Math.cos(f) * 1.2, f, .16); L.bird.scale.set(s, 1, s);
      L.bird.material.opacity = .35 + .3 * Math.min(1, jy / d.h);
    }
  }
}
