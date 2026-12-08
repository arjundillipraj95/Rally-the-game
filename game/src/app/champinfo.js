// MENU5/LOBBY3 a champion's info tabs, shared by the Champions screen (app/champpage.js) and the lobby's champion step
// (ui/champselect.js): Stats (bars from the real numbers), Army (what he recruits, its tiers, his soldiers' shares),
// Lore (his story and one of his lines), Skins (the ones you own; more with the shop). Moves: app/champmoves.js.
import { CHAMP_LIMITS as LIM, CHAMP_BASE as B, ARMY, UPGRADES } from '../config.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a bar's fill from the real number, between the guardrails' floor and ceiling (10%..100%)
const bar = (v, [lo, hi]) => Math.round(100 * Math.max(.1, Math.min(1, .1 + .9 * (v - lo) / (hi - lo))));

export function statRows(d) {
  const s = d.stats, dps = s.dmg * s.rate, rg = !!d.ranged, horse = (d.mount && d.mount.spd) || B.horse, army = (ARMY[d.cls] || ARMY.vanguard).start;
  const row = (name, shown, pct, kind) => `<div class="csrow"><span>${name}</span><b>${shown}</b><u class="${kind}"><i style="width:${pct}%"></i></u></div>`;
  return row('Health', s.hp, bar(s.hp, LIM.hp), 'tough')
    + row('Attack', `${s.dmg} × ${d.levels && d.levels.rate ? d.levels.rate.join('→') : s.rate}/s`, bar(dps, LIM.dps), 'hit')
    + row('Reach', `${s.reach} m`, rg ? bar(s.reach, LIM.rangedReach) : bar(s.reach, LIM.reach), 'move')
    + row('Speed', `${s.spd} · ${horse} m/s`, bar(s.spd, LIM.spd), 'move')
    + row('Army', `${army} to start`, bar(army, [2, 6]), 'move');
}
// his soldiers take his shares off the base champion (champions/army.js): shown as ▲ / ▼
function soldiers(d) {
  const s = d.stats, pc = v => Math.round((v - 1) * 100), parts = [['health', pc(s.hp / B.hp)], ['damage', pc(s.dmg / B.dmg)], ['rate', pc(s.rate / B.rate)], ['speed', pc(s.spd / B.spd)], [d.ranged ? 'range' : 'reach', pc(d.ranged ? s.reach / B.rangedReach : s.reach / B.reach)]].filter(([, v]) => v);
  return parts.length ? `<p class="cssold">His soldiers against neutral ones: ${parts.map(([k, v]) => `<b class="${v > 0 ? 'up' : 'down'}">${v > 0 ? '▲' : '▼'}${Math.abs(v)}% ${k}</b>`).join(' ')}</p>` : '<p class="cssold">His soldiers: as the base</p>';
}
const UNIT = { foot: { name: 'Footmen', up: ['foot1', 'foot2'] }, arch: { name: 'Archers', up: ['arch1', 'arch2'] }, thr: { name: 'Stone throwers', up: ['thr1', 'thr2'] } };
export function armyTab(d) { // (MENU5: what he recruits, each type's tiers by name, how his men differ, his army ult)
  const rows = (d.recruits || []).map(k => { const a = (d.army || {})[k], base = UNIT[k] || { name: k, up: [] };
    const tiers = a ? a.tiers.join(' → ') : ['Base', ...base.up.map(id => (UPGRADES.find(x => x.id === id) || {}).name)].join(' → ');
    const role = a ? a.role : base.up.map(id => (UPGRADES.find(x => x.id === id) || {}).desc).filter(Boolean).join('; ');
    return `<div class="csunit"><b>${esc(a ? a.name : base.name)}</b><small>${esc(role)}</small><span>${esc(tiers)}</span></div>`; }).join('');
  return `<div class="csarmy">${rows}${soldiers(d)}</div>`; // (MOVES1: his army ult moved to Moves)
}
export function loreTab(d) { const S = d.lines && d.lines.self, line = !S ? '' : Array.isArray(S) ? S[S.length - 1] : (S.crown || S.kill || [''])[0]; return `<div class="cslorebox"><p>${esc(d.lore || '')}</p>${line ? `<p class="csline">“${esc(line)}”</p>` : ''}</div>`; }
// the skins you can wear (only the default until the shop); `on`: the one worn
export function skinsRow(on = 'default') {
  return `<div class="csskins" role="group" aria-label="Skins"><button type="button" class="skin${on === 'default' ? ' on' : ''}" data-skin="default" aria-pressed="${on === 'default'}" aria-label="Default skin${on === 'default' ? ', worn' : ''}"><span>Default</span></button><span class="skin soon" aria-label="More skins coming with the shop">Soon</span><span class="skin soon" aria-hidden="true">Soon</span></div>`;
}
