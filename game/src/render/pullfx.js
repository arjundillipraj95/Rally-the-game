// PULL1 what the pull down shows: a ring closing on an enemy rider coming past your side (on foot, alive), white as it
// closes, gold in the window where letting Attack go pulls him off; RIDER1: the same ring closes round your Attack
// button, and the moments themselves feel it: the grab (a gold flash, a held beat and a close camera for the grabber;
// the rider's screen tips as he's dragged down; a hard landing; the mount rears and bolts; cheers and groans) and the
// tackle (both held a beat, a tumble in the dust, a double thud).
import { bus, G } from '../core/state.js';
import { PULL } from '../config.js';
import { champOf } from '../champions/index.js';
import { pullTiming, fairGrab, tackleTarget } from '../core/sim/pulldown.js';
import { sfx } from '../ui/audio.js';
import { closeUp } from './ultfx.js';
import { hurtEdge } from './feel.js';
import { body } from '../core/body.js';
import { spark, shockwave, pow, dust } from './effects.js';
import { ringTex, decal, place, drop } from './fxkit.js';

let ring = null;
export function drawPull() {
  const p = G.player, T = p && !p.dead && !p.mounted && G.state === 'play' ? pullTiming(p, PULL.good) : null;
  btnTick(T);
  if (!T || T.t < -PULL.good) { if (ring) { drop(ring); ring = null; } return; }
  const o = T.o, win = Math.abs(T.t) <= (fairGrab(o) ? PULL.good : PULL.perfect);
  const r = (o.r || .9) + .4 + Math.max(0, T.t) / PULL.show * 3.2;
  if (!ring) ring = decal(ringTex, 2, 2, { add: true, from: .5, color: 0xffd36e }); // (a cue, not a move: stays gold)
  ring.scale.set(r, 1, r); ring.material.color.setHex(win ? 0xffc53a : 0xffffff); ring.material.opacity = win ? 1 : .7;
  place(ring, o.x, o.z, 0, .16);
}
bus.on('fxmsg', e => {
  if (e.k !== 'fxpull' || !e.u) return;
  const u = e.u, y = (u.y || 0) + 1.4 * body.champ;
  spark(u.x, y, u.z, '#ffc53a', e.q === 'perfect' ? 28 : 18); shockwave(u.x, u.z, 3.5, 0xffc53a);
  for (let i = 0; i < 6; i++) dust(u.x + (Math.random() - .5) * 1.5, u.z + (Math.random() - .5) * 1.5);
  pow(u.x, y + 1.3, u.z, 'PULLED DOWN!', '#ffc53a', 3);
  const me = G.player; if (me && Math.hypot(me.x - u.x, me.z - u.z) < 14) bus.emit('shake', .4);
  if (e.a === G.player || u === G.player) bus.emit('hitstop', .1);
  if (!u.mounted) u.act = { name: 'knockdown', t: G.T, down: PULL.stun }; // (FALL1: down as long as the rules keep him down)
});

// (RIDER1) the cue on your Attack button: a ring closing round it as a rider comes by your side, gold in the window;
// mounted, a gold edge when an enemy rider runs alongside (let a held Attack go: the tackle)
let bRing = null;
function btnTick(T) {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('atk'); if (!btn) return;
  if (!bRing) { bRing = document.createElement('div'); bRing.style.cssText = 'position:absolute;left:50%;top:50%;border-radius:50%;pointer-events:none;border:3px solid #fff;transform:translate(-50%,-50%);transition:border-color .08s'; btn.style.position = btn.style.position || 'relative'; btn.appendChild(bRing); }
  const p = G.player, tk = p && p.mounted && !p.dead && G.state === 'play' ? tackleTarget(p) : null;
  if (tk) { bRing.style.display = 'block'; bRing.style.width = bRing.style.height = '118%'; bRing.style.borderColor = '#ffc53a'; bRing.style.boxShadow = '0 0 12px #ffc53a'; return; }
  if (!T || T.t < -PULL.good) { bRing.style.display = 'none'; return; }
  const win = Math.abs(T.t) <= (fairGrab(T.o) ? PULL.good : PULL.perfect), k = Math.max(0, Math.min(1, T.t / PULL.show));
  bRing.style.display = 'block'; bRing.style.width = bRing.style.height = `${110 + 90 * k}%`;
  bRing.style.borderColor = win ? '#ffc53a' : '#ffffff'; bRing.style.boxShadow = win ? '0 0 14px #ffc53a' : 'none';
}
const mountCry = u => { const id = champOf(u.ti).id; return id === 'sigrun' ? 'wolfYelp' : 'neigh'; };
bus.on('fxmsg', e => {
  if (!e.u || (e.k !== 'fxpull' && e.k !== 'fxtackle')) return;
  const u = e.u, a = e.a, me = G.player;
  if (e.k === 'fxpull') {
    if (a === me) closeUp(.5); // (the grabber: in close for the yank)
    if (u === me) hurtEdge(a ? Math.atan2(a.x - u.x, a.z - u.z) : null, 1.2); // (the rider: dragged off sideways)
    bus.emit('sfx', { name: mountCry(u), x: u.x, z: u.z }); bus.emit('sfx', { name: 'cheer', x: a ? a.x : u.x, z: a ? a.z : u.z });
  } else {
    const y = (u.y || 0) + 1.2; spark(u.x, y, u.z, '#ffc53a', 22); shockwave(u.x, u.z, 4, 0xffc53a);
    for (let i = 0; i < 10; i++) dust(u.x + (Math.random() - .5) * 2.4, u.z + (Math.random() - .5) * 2.4);
    pow(u.x, y + 1.6, u.z, 'TACKLED!', '#ffc53a', 3);
    bus.emit('sfx', { name: 'heavy', x: u.x, z: u.z }); setTimeout(() => bus.emit('sfx', { name: 'thud', x: u.x, z: u.z }), 140);
    if (me && (u === me || a === me)) { bus.emit('hitstop', .12); bus.emit('shake', .6); }
    for (const o of [u, a]) if (o && !o.mounted) o.act = { name: 'knockdown', t: G.T, down: o === a ? PULL.tStun - PULL.tFirst : PULL.tStun };
  }
});
