// One-line tips that teach the captain's fighting moves the first couple of times they matter:
// a heavy blow coming at you, your guard broken, a new weapon in hand. Shown at the top of the screen (READ1: never
// over your captain), and in a big fight only the urgent ones.
import { wolfRider } from '../core/sim/sigrun.js';
import { rangedOf } from '../core/sim/ranged.js'; // (FEEL2g)
import { G, bus, isEnemyTi } from '../core/state.js';
import { READ } from '../config.js';

const TIPS = {
  parry: 'Tap Block as his blade glints!',
  break: "Holding Block won't stop a heavy blow. Tap it as the blade glints!",
  sword: 'Press as the ring closes on you: three on the beat is a rhythm finisher',
  spear: 'Three thrusts in a row: the third lunges through the whole line',
  shield: 'Shield knocked aside: strike now! (Block then Attack bashes it open too)',
  evade: 'Jump + stick to evade: at him, to the side, or back',
  counter: 'Attack right after an evade to strike back',
  jav: 'Hold Attack to draw back: a full draw knocks riders off their horses',
  guard: "He's on guard: tap Block then Attack to bash it aside",
  ride: 'Hold Attack as you ride at someone. Let go when the ring turns gold',
  draw: 'Tap Attack for a quick shot, or hold to draw. Let go when the aim turns gold', // (FEEL2g)
  rider: 'A rider is coming! Tap Block as his weapon glints, or plant a spear',
  horn: 'Your army ult is ready! Tap its gold button, or drag it to aim', // (AIM2: its own button above the ult)
  attack: 'Drag the Order button onto enemies to send your men at them',
  vcharge: 'Volley landed! Order Charge now: they hit harder',
  push: 'Shieldwall: press Attack to heave the whole wall forward',
  armour: 'Your armour is gone. Buy it again from Upgrades',
  duelDir: 'Duel: the red arrow shows where his blow comes from. Hold Block and push the stick toward it',
  tired: 'Winded! Ease off a moment and your stamina comes back',
};
let lastAt = 0; const shown = new Set(); // (each tip at most once a match; the parry ones jump the queue)
const URGENT = new Set(['parry', 'break', 'guard', 'rider', 'horn', 'vcharge', 'duelDir', 'tired']);
bus.on('msg', m => { if (m && m.k === 'start') shown.clear(); });
export function fightTip(k) {
  const p = G.player, text = TIPS[k]; if (!p || p.dead || !text || G.state !== 'play' || shown.has(k)) return;
  if (!URGENT.has(k) && (performance.now() - lastAt < 5000 || bigFight(p))) return;
  shown.add(k);
  let n = 0; try { n = +localStorage.getItem('rally-tip-' + k) || 0; } catch (_) { n = 9; }
  if (n >= 2) return;
  try { localStorage.setItem('rally-tip-' + k, n + 1); } catch (_) {}
  lastAt = performance.now();
  showTip(text);
}
const bigFight = p => G.units.reduce((n, o) => n + (!o.dead && Math.abs(o.x - p.x) < READ.crowdR && Math.abs(o.z - p.z) < READ.crowdR && Math.hypot(o.x - p.x, o.z - p.z) < READ.crowdR ? 1 : 0), 0) >= READ.crowdN;
let tipEl = null, tipTO = 0;
function showTip(text) {
  if (!tipEl) {
    tipEl = document.createElement('div'); tipEl.id = 'fightTip';
    tipEl.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 142px);transform:translateX(-50%);z-index:30;max-width:70vw;padding:5px 12px;border-radius:14px;background:rgba(18,14,10,.78);color:#ffcf3a;font:600 13px system-ui,sans-serif;text-align:center;pointer-events:none;transition:opacity .25s;opacity:0';
    document.body.appendChild(tipEl);
  }
  tipEl.textContent = text; tipEl.style.opacity = '1';
  clearTimeout(tipTO); tipTO = setTimeout(() => { tipEl.style.opacity = '0'; }, 3800);
}
bus.on('msg', m => { if (m && m.k === 'start' && tipEl) tipEl.style.opacity = '0'; });
bus.on('fighttip', fightTip);

// the sword's held blow: mentioned the first couple of times you're in a fight with a sword in hand
setInterval(() => {
  const p = G.player; if (!p || p.dead || G.state !== 'play') return;
  const T = G.teams[G.myTi]; if (T && T.rally >= 100) fightTip('horn');
  if (T && T.order === 'hold') fightTip('attack');
  if (p.mounted) { if (rangedOf(p)) fightTip('draw'); else if ((p.weapon || 'sword') !== 'jav' && !wolfRider(p)) fightTip('ride'); return; } // (C5b: not on her wolf; FEEL2g: a bow on horseback draws)
  if (G.units.some(o => !o.dead && o.leader && o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 6 && isEnemyTi(o.ti, p.ti))) fightTip('evade');
  if ((p.weapon || 'sword') !== 'sword') return;
  if (G.units.some(o => !o.dead && o.ti !== p.ti && Math.hypot(o.x - p.x, o.z - p.z) < 5 && isEnemyTi(o.ti, p.ti))) fightTip('sword');
}, 1500);
