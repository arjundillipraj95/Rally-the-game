// MOVES1 (Arjun 3 Dec) the Champions screen's Moves tab: one row per move (basic, ride-by, special 1 and 2, ult, army
// ult) with its battle-button icon, the level it opens, one plain line, and plain numbers (damage at level 1 from his
// blow x LEVELS.mult, recharge and reach from his page). A tap opens a row: the mounted version and a note.
import { ICON } from '../ui/battlehud.js';
import { LEVELS } from '../config.js';
import { MOVETEXT } from '../champions/movetext.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svg = p => `<svg class="mvI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p || ''}</svg>`;
const OWN = { // (the two rows with no button of their own: the Attack button's sword, a rider)
  basic: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  ride: '<path d="M4 17l3-6 4-1 3-4h3l-1 4 3 2v5M7 17v3M17 17v3"/><circle cx="12" cy="4" r="1.6"/>',
};
const U = LEVELS.unlock, ROWS = [['basic', 'Combo', 1], ['ride', 'Mounted', 1], ['sp1', 'Special 1', U.sp1], ['sp2', 'Special 2', U.sp2], ['ult', 'Ult', U.ult], ['armyUlt', 'Army ult', U.armyUlt]];
const AIM = { tap: 'Tap', drag: 'Drag to aim', lock: 'Locks on', circle: 'Circle', hold: 'Hold & release' };
const open = new Set(); // (rows opened, by champion.slot)
export const movesOpen = open;

function nums(d, k, t) {
  const blow = d.stats.dmg, slot = k === 'ult' ? 'ult' : 'special', m = LEVELS.mult[slot], out = [];
  if (Array.isArray(t.hit)) out.push(`${Math.round(blow * m * t.hit[0] / 2)}–${Math.round(blow * m * t.hit[1] / 2)} dmg`);
  else if (t.hit) out.push(k === 'basic' || k === 'ride' ? `${blow}${t.third ? ` · ${Math.round(blow * t.third)}` : ''} dmg` : `${Math.round(blow * m)} dmg`);
  if (t.tag) out.push(t.tag);
  const s = d[k];
  if (s && s.cd) out.push(`${s.cd} s`);
  const r = k === 'basic' ? d.stats.reach : s && (s.range || s.dist);
  if (r && t.aim !== 'tap') out.push(`${r} m`);
  return out;
}
export function movesTab(d) {
  const T = MOVETEXT[d.id] || {};
  const rows = ROWS.map(([k, label, lv]) => {
    const s = d[k], t = T[k]; if (k !== 'basic' && k !== 'ride' && !s) return '';
    const name = k === 'basic' ? 'Basic attack' : k === 'ride' ? 'Ride-by' : s.name, id = `${d.id}.${k}`, on = open.has(id), more = t && (t.ride || t.note);
    const icon = OWN[k] || ICON[s && s.short];
    const line = t ? `<p class="mvwhat">${esc(t.what)}</p>` : '';
    const stat = t ? `<p class="mvnum">${nums(d, k, t).map(x => `<b>${esc(x)}</b>`).join('')}${t.aim ? `<i>${AIM[t.aim]}</i>` : ''}</p>` : '';
    const extra = on && more ? `<div class="mvmore">${t.ride ? `<p><b>Mounted</b> ${esc(t.ride)}</p>` : ''}${t.note ? `<p>${esc(t.note)}</p>` : ''}</div>` : '';
    return `<button type="button" class="mvrow${on ? ' on' : ''}" data-move="${id}" aria-expanded="${!!(on && more)}"${more ? '' : ' data-flat="1"'}>
      <span class="mvic">${svg(icon)}</span><span class="mvtx"><span class="mvhead"><b>${esc(name)}</b><small>${label}${lv > 1 ? ` · Lv ${lv}` : ''}</small>${more ? `<em aria-hidden="true">${on ? '−' : '+'}</em>` : ''}</span>${line}${stat}${extra}</span></button>`;
  }).join('');
  return `<div class="csmoves">${rows}<p class="cssold">Damage at level 1; it grows with his level.</p></div>`;
}
