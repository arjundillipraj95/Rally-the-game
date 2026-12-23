// BS1-BS4 the battle screen's live parts (layout and look in battle.css): it is on (body.bs) for a champion with
// specials. Each frame: in a duel Special 1 reads Block and Special 2 Evade; the ult's charge ring; the army ult's horn
// bar; Fortify while you stand in a castle you hold; the Upgrade popup cut to one button per soldier type (its next
// tier) and Armour; the weapon button only for a champion with more than one weapon. Tapping the clock shows the points.
import './battle.css';
import { G } from '../core/state.js';
import { castleHere, upgradeCost } from '../core/sim.js';
import { cdLeft, slotDef, unlocked } from '../core/sim/abilities.js';
import { champOf } from '../champions/index.js';
import * as BL from '../champions/blocks.js'; // (C5e)

const $ = id => document.getElementById(id);
let wasDuel = null, clockBound = false, iconFor = '';
// each button's small picture of what it does (by the move's short name; a duel swaps in Block and Evade)
const svg = d => `<svg class="abI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = { Ram: '<rect x="3" y="6" width="7" height="12" rx="2"/><path d="M12 12h9M17 8l4 4-4 4"/>', Shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  Eagle: '<path d="M2 9l6 2 4-5 4 5 6-2-5 7H7z"/><path d="M12 16v5"/>', Block: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M8 12h8"/>', Evade: '<path d="M4 16c3-8 9-10 16-8"/><path d="M16 4l4 4-4 4"/>',
  Pierce: '<path d="M3 21L21 3"/><path d="M14 3h7v7"/><path d="M3 21l2-5M3 21l5-2"/><circle cx="10" cy="14" r="2.6"/>', // (FIX8: an arrow through a mark)
  Volley: '<path d="M4 20L16 8M8 20L20 8M12 20L22 10"/><path d="M12 8h4v4M16 8h4v4"/>', // (FIX8: arrows in a stream)
  Pounce: '<path d="M3 19c4-9 9-12 15-11"/><path d="M15 5l4 3-4 3"/><path d="M14 15l2 5M17 14l3 4M11 16l1 5"/>', // (C5: a leap and three claws)
  Spin: '<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M17 2v4h4"/><path d="M12 8v8M9 9l6 6"/>', // (an axe spinning)
  Rage: '<path d="M6 21 16 7"/><path d="M13 4c3-1 6 1 7 4-2 0-3 1-4 3-1-3-2-5-3-7z" fill="#fff"/><path d="M8 9c-1-2 0-4 1-5 0 2 1 2 2 3-1 1-2 1-3 2zM18 15c2 0 3 2 2 4-1-1-2-1-3-1 1-1 1-2 1-3zM4 13c0-2 1-3 2-3 0 1 1 2 1 3H4z"/>', // (RAGE1: an axe wrapped in flame)
  Testudo: '<rect x="3" y="4" width="8" height="7" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="3" y="13" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/><path d="M7 7.5h0M17 7.5h0M7 16.5h0M17 16.5h0"/>', // (AIM2: locked shields)
  Snout: '<path d="M12 3 3 20h18z"/><path d="M12 9v7M9 14l3 3 3-3"/>', // (AIM2: the wedge, charging)
  Drop: '<path d="M12 2v9"/><path d="M8 7l4 4 4-4"/><path d="M3 20h18"/><path d="M6 20l2-3.5M18 20l-2-3.5M12 20v-4"/>', // (HROLF1: a leap down, the ground cracking)
  Round: '<path d="M4 6c0 7 5 12 15 13l1-3C12 15 8 11 8 6z"/><path d="M4 6h4"/><path d="M12 3c1-1 3-1 4 0M16 3c1-1 3-1 4 1"/>', // (HROLF1: the horn, foaming)
  Last: '<path d="M5 8c0 6 4 10 12 11l1-3c-6-1-9-4-9-8z"/><path d="M5 8h4"/><path d="M15 2c1 2 3 3 3 5-1-1-2-1-3 0 0-2-1-3 0-5z" fill="#fff"/>', // (HROLF1: the horn, burning)
  Skjald: '<circle cx="5" cy="12" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="19" cy="12" r="3.6"/><path d="M5 12h.01M12 12h.01M19 12h.01"/>', // (HROLF1: round shields locked in a line)
  Storm: '<path d="M5 3l3 8M11 2l2 8M17 3l-2 8"/><ellipse cx="12" cy="18" rx="8" ry="3"/>', // (AIM2: arrows falling on a circle)
  Hunt: '<path d="M4 4l4 5h8l4-5-1 9-3 4-4 3-4-3-3-4z"/><circle cx="9.5" cy="12" r="1"/><circle cx="14.5" cy="12" r="1"/>', // (a wolf's head)
  Net: '<circle cx="12" cy="13" r="8"/><path d="M6 8l12 10M4 13l10 8M9 5l11 9M18 8L6 18M20 13l-10 8M15 5L4 14"/><path d="M12 5V2"/>', // (OTHO2: a rope net, thrown)
  Scorp: '<path d="M4 14h16"/><path d="M5 9c3 3 11 3 14 0"/><path d="M12 14v6M8 21l4-1 4 1"/><path d="M18 14l3 0M20 12l2 2-2 2"/>', // (OTHO3: a scorpion on its stand)
  Ballista: '<path d="M2 13h17"/><path d="M3 6c5 5 11 5 16 0"/><path d="M11 13v7M6 21l5-1 5 1"/><path d="M19 13h3M20 10.5l2.5 2.5-2.5 2.5"/><path d="M5 9l-2-2M17 9l2-2"/>', // (OTHO3: the giant ballista)
  Mega: '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="6" y="9" width="12" height="7" rx="1"/><path d="M8 16v6M16 16v6M6 11H3v5M18 11h3v5"/><circle cx="12" cy="12.5" r="1.4" fill="#fff"/>' }; // (OTHO5: the oak giant, its shard glowing)
function icons(duel) {
  const key = G.myTi + ':' + duel; if (iconFor === key) return; iconFor = key;
  for (let k = 1; k <= 3; k++) { const b = $('ab' + k), d = slotDef(G.myTi, ['sp1', 'sp2', 'ult'][k - 1]); if (!b || !d) continue;
    const name = duel && k < 3 ? (k === 1 ? 'Block' : 'Evade') : d.short; b.querySelectorAll('.abI').forEach(n => n.remove());
    if (ICON[name]) b.insertAdjacentHTML('afterbegin', svg(ICON[name])); }
  { const b = $('armyBtn'), d = slotDef(G.myTi, 'armyUlt'), s = b && b.querySelector('svg'); // (AIM2: the army ult's own picture)
    if (s && d && ICON[d.short]) s.outerHTML = svg(ICON[d.short]).replace('class="abI"', 'class="abI" style="color:#ffe7a3"'); }
}
const set = (el, k, v) => { if (el && el[k] !== v) el[k] = v; };

export function battleHud() {
  const p = G.player, me = G.teams[G.myTi], on = !!slotDef(G.myTi, 'sp1');
  document.body.classList.toggle('bs', on);
  if (!clockBound && $('clock')) { clockBound = true; $('clock').addEventListener('pointerdown', () => $('points').classList.toggle('open')); }
  if (!on || !me) return;
  // a duel: Ram is Block, Shield is Evade
  const duel = !!(p && p.duelId && !p.dead);
  for (const [k, w] of [[1, 'Block'], [2, 'Evade']]) {
    const b = $('ab' + k); if (!b) continue;
    if (duel !== wasDuel) b.dataset.sig = ''; // (the slot's own label comes back after)
    b.classList.toggle('duelSw', duel);
    if (duel) { set(b.querySelector('.abL'), 'textContent', w); set(b.querySelector('.abC'), 'textContent', ''); b.classList.remove('wait', 'locked'); }
  }
  wasDuel = duel; icons(duel);
  // the ult's ring fills as it recharges
  { const b = $('ab3'), d = slotDef(G.myTi, 'ult'); if (b && d) { const lock = !unlocked(G.myTi, 'ult'), cd = cdLeft(G.myTi, 'ult'), f = lock ? 0 : d.cd ? 1 - cd / d.cd : 1;
    b.style.setProperty('--chg', Math.max(0, Math.min(1, f)).toFixed(3)); const can = !d.need || (p && !p.dead && d.need(p, BL)); b.classList.toggle('ready', !lock && cd <= 0 && can); b.classList.toggle('noTarget', !lock && cd <= 0 && !can); } } // (C5e: the Hunt glows only with someone to hunt, dark otherwise)
  { const w = $('wpn'); if (w) w.classList.toggle('onew', (champOf(G.myTi).weapons || []).length <= 1); }
  // the army ult: the horn's bar; lit when full
  { const b = $('armyBtn'), d = slotDef(G.myTi, 'armyUlt'); set(b, 'hidden', !d);
    if (d) { const r = Math.min(100, me.rally || 0), lock = !unlocked(G.myTi, 'armyUlt');
      b.querySelector('#armyBar b').style.width = r + '%'; b.style.setProperty('--chg', (lock ? 0 : r / 100).toFixed(3)); set($('armyT'), 'textContent', lock ? 'Locked' : d.short || d.name);
      b.classList.toggle('ready', r >= 100 && !lock); b.setAttribute('aria-label', `Army ult: ${d.name}${r >= 100 ? ', ready' : ''}`); } }
  // Fortify: only in a castle you hold
  { const b = $('fortBtn'), cw = G.mode === 'crown' && p && !p.dead ? castleHere(G.myTi) : null; set(b, 'hidden', !cw);
    if (cw) { const st = G.cgates && G.cgates[cw.hid], lv = (st && st.lv) | 0, cost = upgradeCost(G.myTi, 'fort');
      set($('fortT'), 'textContent', cost == null ? `Castle Lv ${lv} · Maxed` : lv >= 3 ? `Repair gate · ${cost}` : `Fortify · Lv ${lv + 1} · ${cost}`); // (CASTLE11)
      b.setAttribute('aria-disabled', cost == null || (me.gold || 0) < cost ? 'true' : 'false'); } }
  // the Upgrade popup: each soldier type's next tier, Armour; the rest are bought elsewhere
  const up = me.up || {};
  tierNames(champOf(G.myTi)); // (BAL1: his army's own names, Princeps and Triarius, not "Arms" and "Armor")
  document.querySelectorAll('#upTray button').forEach(b => {
    const id = b.dataset.up, pre = id.replace(/\d$/, ''), unit = { foot: 'foot', arch: 'arch', thr: 'thrower', sw: 'sword', cav: 'cav', ram: 'ram' }[pre]; // (C2b) (ARMY2)
    const hide = id === 'aura' || id === 'fort' || (unit && !champOf(G.myTi).recruits.includes(unit)) // (ARCH2: his own soldiers' columns only)
      || ((pre === 'foot' || pre === 'arch' || pre === 'thr' || pre === 'sw' || pre === 'cav' || pre === 'ram') && (id.endsWith('2') ? !up[pre + '1'] : !!up[pre + '1'])); // (each column: its next tier)
    b.classList.toggle('bsHide', !!hide);
  });
  document.querySelectorAll('#upTray .ucol').forEach(c => c.classList.toggle('bsHide', ![...c.querySelectorAll('button')].some(b => !b.hidden && !b.classList.contains('bsHide'))));
}

// (BAL1, Arjun 26 Nov) the Upgrade popup names each column's tiers by his champion's line (his card's army names)
let namedFor = null;
function tierNames(c) {
  if (!c || namedFor === c.id) return; namedFor = c.id;
  const KIND = { foot: 'foot', arch: 'arch', thr: 'thrower', sw: 'sword', cav: 'cav', ram: 'ram' };
  for (const [pre, kind] of Object.entries(KIND)) {
    const a = c.army && c.army[kind], t = (a && a.tiers) || (c.tiers && c.tiers[kind] && c.tiers[kind].map(x => x.name)); if (!t || t.length < 3) continue;
    for (const k of [1, 2]) { const b = document.querySelector(`#upTray button[data-up="${pre}${k}"] b`); if (b) b.textContent = t[k]; }
    const h = document.querySelector(`#upTray button[data-up="${pre}1"]`); const h4 = h && h.parentElement.querySelector('h4'); if (h4 && a && a.name) h4.textContent = a.name;
  }
}
