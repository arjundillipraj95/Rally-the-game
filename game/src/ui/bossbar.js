// The boss's health, big and in the middle for everyone: the hound while it's in the arena (HOUND1), then the god dragon
// (DRAGON1), in its god's colour, with an icon for each class: lit while a living defender of that class stands by it.
import { TEAMS } from '../config.js';
import { G } from '../core/state.js';
import { CLS, dragonOf } from '../core/sim/dragon.js';
import { clsIcon } from './clsicon.js';

const $ = id => document.getElementById(id); let on = -1, was = null;
export function bossBar() {
  const box = $('glacier'); if (!box) return; const K = G.c2, d = K && dragonOf(), b = d && d.hp > 0 && d.st !== 'arrive' ? d : K && K.chest === 1 ? K.breaks.find(x => x.kind === 'hound' && x.hp > 0) : null;
  if (box.hidden === !!b) box.hidden = !b; if (!b) { was = null; return; } const D = b.kind === 'dragon', cls = $('bossCls');
  if (b !== was) { was = b; on = -1; box.classList.toggle('chest', !D); box.classList.toggle('dragon', D); box.style.setProperty('--god', D ? TEAMS[b.c].css : ''); box.firstElementChild.textContent = D ? TEAMS[b.c].name : 'The Gatehound'; cls.hidden = !D; if (D) cls.innerHTML = CLS.map(clsIcon).join(''); }
  box.classList.toggle('rage', !D && !!b.rage); if (D && b.on !== on) { on = b.on; [...cls.children].forEach((e, i) => e.classList.toggle('on', !!(on & (1 << i)))); }
  const n = `${Math.ceil(b.hp)} / ${b.max}`, N = $('glacierN'); $('glacierBar').style.transform = `scaleX(${b.hp / b.max})`; if (N.textContent !== n) { N.textContent = n; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); }
}
