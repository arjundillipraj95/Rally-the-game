// (LOBBY3, Arjun 8 Dec) step 1 of the matchmade lobby: pick your champion, built for 50+ champions like Unite or
// League. Top: the clock, class filters, Owned, and a search box. Left: your side's players and what they've picked.
// Middle: every built champion as a square picture (yours first; ones you don't own locked; a teammate's Taken).
// Right: the one you're on: his splash and name, then Stats / Moves / Army / Lore / Skins (the Champions screen's own
// tabs, app/champinfo.js), Lock in always at the bottom. Step 2 (your lane) is matchlobby.js.
import { ROSTER, LOBBY3 } from '../config.js';
import { portraitImg, splashSrc, artPos } from './portraits.js';
import { owned, playable, champDef } from '../champions/index.js';
import { statRows, armyTab, loreTab, skinsRow } from '../app/champinfo.js';
import { movesTab, movesOpen } from '../app/champmoves.js';
export { movesOpen };
const INFO = [['stats', 'Stats'], ['moves', 'Moves'], ['army', 'Army'], ['lore', 'Lore'], ['skins', 'Skins']];

export const CLS_NAME = { vanguard: 'Vanguard', striker: 'Striker', raider: 'Raider' };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOCK = '<svg class="lslock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

// every built champion, yours first, then by name
export function roster() {
  return ROSTER.filter(r => playable(r.id)).map(r => ({ ...r, own: owned(r.id), nm: champDef(r.id).name }))
    .sort((a, b) => (b.own - a.own) || a.nm.localeCompare(b.nm));
}
// the first champion you own that nobody on your side holds (your main if free)
export function freeChamp(main, taken) {
  if (main && owned(main) && !taken.has(main)) return main;
  const r = roster().find(x => x.own && !taken.has(x.id)); return r ? r.id : main;
}

// S: { cls, own, pick, taken: Set, team: [{ nick, ch, you, locked }] }
export function champStepHtml(S) {
  const list = roster().filter(r => (!S.cls || r.cls === S.cls) && (!S.own || r.own));
  const d = champDef(S.pick), clash = S.taken.has(S.pick);
  const filt = [['', 'All'], ...Object.entries(CLS_NAME)].map(([k, n]) => `<button type="button" data-cls="${k}" class="${S.cls === k ? 'on' : ''}" aria-pressed="${S.cls === k}">${n}</button>`).join('')
    + `<button type="button" data-own class="${S.own ? 'on' : ''}" aria-pressed="${!!S.own}">Owned</button>`;
  const team = S.team.map(t => `<div class="lsmate${t.you ? ' me' : ''}"><span class="chface">${t.ch ? portraitImg(t.ch) : '<i class="cpuq">?</i>'}</span><b>${esc(t.nick)}${t.you ? ' <em>you</em>' : ''}</b><small>${t.ch ? esc(champDef(t.ch).name.split(' ')[0]) + (t.locked ? ' ✓' : '') : t.cpu ? 'Picks at the start' : 'Picking…'}</small></div>`).join('');
  const grid = list.map(r => { const t = S.taken.has(r.id), on = r.id === S.pick, off = t || !r.own;
    return `<button type="button" class="lsch${on ? ' on' : ''}${t ? ' taken' : ''}${r.own ? '' : ' locked'}" data-ch="${r.id}" data-nm="${esc(r.nm.toLowerCase())}" ${off ? 'disabled' : ''} aria-pressed="${on}" aria-label="${esc(r.nm)}${t ? ', taken' : r.own ? '' : ', locked'}">${portraitImg(r.id)}<b>${esc(r.nm.split(' ')[0])}</b>${t ? '<small>Taken</small>' : r.own ? '' : LOCK}</button>`; }).join('');
  return `<div class="lsel">
    <div class="lshead"><b>Pick your champion</b><span id="mlClock">${S.clock || ''}</span><div class="lsfilt">${filt}</div>
      <input class="lssearch" type="search" placeholder="Search" aria-label="Search champions" autocomplete="off"></div>
    <div class="lsbody">
      <div class="lsteam"><h4>Your side</h4>${team}</div>
      <div class="lsgrid">${grid || '<p class="lsnone">No champion fits these filters.</p>'}</div>
      <div class="lspick"><div class="lstop"><img class="lssplash" src="${splashSrc(S.pick)}" alt="" style="${artPos(champDef(S.pick))}" draggable="false"><div class="lsname"><b>${esc(d.name)}</b><small>${CLS_NAME[(ROSTER.find(r => r.id === S.pick) || {}).cls] || ''}</small></div></div>
        <div class="csitabs lsitabs" role="tablist" aria-label="About ${esc(d.name)}">${INFO.map(([k, n]) => `<button type="button" role="tab" data-info="${k}" aria-selected="${S.info === k}">${n}</button>`).join('')}</div>
        <div class="lsinfo">${S.info === 'moves' ? movesTab(d) : S.info === 'army' ? armyTab(d) : S.info === 'lore' ? loreTab(d) : S.info === 'skins' ? skinsRow(S.skin || 'default') + '<p class="lssoon">More skins come with the shop.</p>' : `<div class="csstats">${statRows(d)}</div>`}</div>
        <button type="button" class="go lslockin" data-lockin ${clash ? 'disabled' : ''}>${clash ? 'Taken' : 'Lock in'}</button>
        <small class="lsauto">Not locked by ${LOBBY3.autoLockS} s left: we lock this one.</small></div>
    </div></div>`;
}
// the search box filters the grid in place (a rebuild would close the phone's keyboard)
export function applySearch(root, q) {
  q = String(q || '').trim().toLowerCase();
  for (const b of root.querySelectorAll('.lsch')) b.hidden = !!q && !b.dataset.nm.includes(q);
}
