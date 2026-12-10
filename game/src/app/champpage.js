// MENU2/MENU5 the Champions screen (replaces LORE1's cards; design doc "Lobby pick" layout and "Where players see it",
// mockups 18 Nov). Left: class tabs. Then the launch roster as a picture grid (owned in colour, not owned greyed with
// lock and price, free this week, Coming soon until a champion's page exists, ★ main, B backup). Centre (MENU5): the
// selected champion's 2D story art (splash; his portrait, else a silhouette, while he has none). Right: Stats (bars
// from the real numbers, skins) / Army (what he recruits and its tiers, his soldiers' shares, the army ult) / Lore
// (his story, one of his lines); Set as main / Set as backup. Opened from the home's Champions button or a tap on
// your champion.
import { CHAMPS, rosterOf, playable, owned, freeWeek, myChamp, myBackup, setMain, setBackup, onMainChange, fromAccount } from '../champions/index.js';
import { bus } from '../core/state.js';
import { online } from '../net/online.js';
import { ROSTER, CHAMP_LIMITS as LIM, CHAMP_BASE as B, ARMY } from '../config.js';
import { portraitImg, splashSrc, portraitSrc, artPos } from '../ui/portraits.js';
import { UPGRADES } from '../config.js';
import { setHomeView, previewChamp, homeInfo } from './home.js';
import { movesTab, movesOpen } from './champmoves.js'; // (MOVES1)
import { statRows, armyTab, loreTab, skinsRow } from './champinfo.js'; // (LOBBY3: shared with the lobby)

const TABS = [['all', 'All'], ['vanguard', 'Vanguard'], ['striker', 'Striker'], ['raider', 'Raider']];
const CLS = { vanguard: 'Vanguard', striker: 'Striker', raider: 'Raider' };
const ICON = { // (class icons: inline stroke SVG)
  vanguard: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>', striker: '<path d="M5 19L19 5M14 5h5v5M5 14l5 5"/>', raider: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
};
const icon = c => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[c] || ''}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const silver = n => n.toLocaleString('en-US');
const CS = { tab: 'all', sel: null, info: 'stats' };
const $ = id => document.getElementById(id);
const nameOf = r => r.name || `${r.culture} ${CLS[r.cls]}`;
// a bar's fill from the real number, between the guardrails' floor and ceiling (10%..100%)

function tile(r) {
  const id = r.id, play = playable(id), own = owned(id), main = myChamp() === id, back = myBackup() === id;
  const state = !play ? 'soon' : own ? 'owned' : 'locked';
  const badge = main ? '<i class="pmain" aria-hidden="true">★</i>' : back ? '<i class="pback" aria-hidden="true">B</i>' : '';
  const corner = !play ? '<span class="psoon">Coming soon</span>' : !own ? `<span class="plock">${lockSvg}${silver(r.price || 0)}</span>` : freeWeek(id) ? '<span class="pfree">Free this week</span>' : '';
  const lbl = `${nameOf(r)}, ${r.culture} ${CLS[r.cls]}${!play ? ', coming soon' : !own ? `, not owned, ${silver(r.price || 0)} Silver` : ''}${main ? ', your main' : back ? ', your backup' : ''}`;
  return `<button type="button" class="ptile ${state}${CS.sel === id ? ' sel' : ''}" data-id="${id}" aria-pressed="${CS.sel === id}" aria-label="${esc(lbl)}">
    <span class="pic">${portraitImg(id)}</span><span class="pcult">${esc(r.culture)}</span>${badge}${corner}<b class="pname">${esc(r.name || '?')}</b></button>`;
}
const lockSvg = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

function panel() {
  const id = CS.sel, r = rosterOf(id), d = CHAMPS[id], play = playable(id);
  if (!play) return `<div class="csnote"><b>Coming soon</b><p>${r.launch === 'buy' ? `To earn or buy: ${silver(r.price)} Silver.` : 'Free for everyone at launch.'}</p></div>`;
  const main = myChamp() === id, back = myBackup() === id, own = owned(id);
  const acts = own ? `<button type="button" class="go csmain${main ? ' on' : ''}" data-act="main"${main ? ' aria-pressed="true"' : ''}>${main ? '★ Your main' : '★ Set as main'}</button>
      <button type="button" class="go ghost csback${back ? ' on' : ''}" data-act="backup"${main ? ' disabled' : ''}>${back ? 'Your backup' : 'Set as backup'}</button>`
    : `<button type="button" class="go" disabled>${lockSvg} ${silver(r.price || 0)} Silver · shop soon</button>`;
  const tabs = [['stats', 'Stats'], ['moves', 'Moves'], ['army', 'Army'], ['lore', 'Lore']].map(([k, n]) => `<button type="button" role="tab" data-info="${k}" aria-selected="${CS.info === k}">${n}</button>`).join('');
  const body = CS.info === 'moves' ? movesTab(d) : CS.info === 'army' ? armyTab(d) : CS.info === 'lore' ? loreTab(d)
    : `<div class="csstats">${statRows(d)}</div>${skinsRow()}`;
  return `<div class="csitabs" role="tablist" aria-label="About ${esc(d.name)}">${tabs}</div><div class="csbody">${body}</div><div class="csacts">${acts}</div>`;
}
// the centre: his story art, with his name over it
function art() {
  const id = CS.sel, r = rosterOf(id), d = CHAMPS[id], name = d ? d.name : nameOf(r);
  const stars = d ? `<span class="csstars" aria-label="Difficulty ${d.difficulty || 1} of 3">${'★'.repeat(d.difficulty || 1)}${'☆'.repeat(3 - (d.difficulty || 1))}</span>` : '';
  return `<img class="pimg csimg" src="${splashSrc(id)}" alt="" style="${artPos(CHAMPS[id])}" data-alt="${portraitSrc(id)}" draggable="false">
    <div class="csname"><h3>${esc(name)} ${stars}</h3><div class="cstags"><span>${icon(r.cls)}${CLS[r.cls]}</span><span>${esc(r.culture)}</span>${d ? `<span>${d.ranged ? 'Ranged' : 'Melee'}</span>` : ''}</div></div>`;
}
function render() {
  const el = $('champScreen'); if (!el) return;
  const list = ROSTER.filter(r => CS.tab === 'all' || r.cls === CS.tab);
  el.querySelector('.cstabs').innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${CS.tab === k}">${k === 'all' ? '' : icon(k)}${n}</button>`).join('');
  el.querySelector('.csgrid').innerHTML = list.map(tile).join('');
  el.querySelector('.csinfo').innerHTML = panel();
  const a = el.querySelector('.csart'); a.innerHTML = art(); a.classList.toggle('soon', !playable(CS.sel));
  const img = a.querySelector('.csimg'); img.addEventListener('error', () => { if (img.dataset.alt) { img.hidden = false; img.src = img.dataset.alt; img.dataset.alt = ''; img.classList.add('tile'); } }, { once: false }); // (no splash: his portrait; no portrait either: the silhouette)
}
function build(el) {
  el.innerHTML = `<header class="cshead"><button type="button" class="csx" data-act="close" aria-label="Back to home"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>Champions</h2><span class="silver"><i aria-hidden="true"></i><b id="csSilver">0</b> Silver</span></header>
    <div class="cstabs" role="tablist" aria-label="Class"></div><div class="csgrid"></div>
    <div class="cslegend"><span><b class="pmainc">★</b> Your main</span><span><b class="pbackc">B</b> Backup</span><span>${lockSvg} Not owned</span><span class="pfree">Free this week</span></div>
    <div class="csart" aria-live="polite"></div><section class="csinfo"></section>`;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.tab) { CS.tab = b.dataset.tab; render(); }
    else if (b.dataset.info) { CS.info = b.dataset.info; render(); }
    else if (b.dataset.move) { if (!b.dataset.flat) { movesOpen.has(b.dataset.move) ? movesOpen.delete(b.dataset.move) : movesOpen.add(b.dataset.move); render(); } }
    else if (b.dataset.id) { CS.sel = b.dataset.id; render(); }
    else if (b.dataset.act === 'main') { setMain(CS.sel); render(); }
    else if (b.dataset.act === 'backup') { setBackup(myBackup() === CS.sel ? null : CS.sel); render(); }
    else if (b.dataset.act === 'close') closeChampions();
  });
}
export function showChampions(id) {
  const el = $('champScreen'); if (!el) return;
  if (!el.firstChild) build(el);
  CS.sel = id || CS.sel || myChamp(); if (!rosterOf(CS.sel)) CS.sel = myChamp();
  setHomeView('champs'); render();
}
export function closeChampions() { previewChamp(myChamp()); setHomeView('home'); }
$('champsBtn')?.addEventListener('click', () => showChampions(myChamp()));
$('homeChamp')?.addEventListener('click', () => showChampions(myChamp())); // (MENU3: a tap on your champion)
// (MENU4) your main and backup live on the account: a sign-in brings them, a change goes up and onto the stage
bus.on('online', ({ k, m }) => { if (k === 'me' && m && m.main) { fromAccount(m.main, m.backup); homeInfo(); previewChamp(myChamp()); } });
onMainChange(() => { online.ch(myChamp(), myBackup()); homeInfo(); previewChamp(myChamp()); });
if (import.meta.env.DEV) window.__cs = { CS, show: showChampions, close: closeChampions };
