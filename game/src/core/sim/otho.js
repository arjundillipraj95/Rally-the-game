// Battle rules: Otho's every-step jobs (OTHO1-5; design doc, Otho tab). Focused mode in a duel (hammer and pry-bar, his
// page's `focused` numbers, back to his ballista after); the Wind-up Cart's repair (it never heals on its own off the
// seat: standing still and out of a fight he repairs it, `mount.repair` a second); and the ticks of his nets
// (othoNet.js), machines (machines.js), fabri (fabri.js) and the Mega (mega.js). Host and solo.
import { G } from '../state.js';
import { champOf } from '../../champions/index.js';
import { applyChamp } from '../../champions/stats.js';
import { horseMax } from './army.js';
import { fx } from './util.js';
import { netsTick } from './othoNet.js';
import { machineStep } from './machines.js';
import { fabriTick } from './fabri.js';
import { megaTick } from './mega.js';

export const isOtho = u => !!u && u.leader && !!champOf(u.ti).focused;
export const cartOf = u => !!u && u.leader && !!(champOf(u.ti).mount || {}).cart;
export function othoTick(dt) {
  if (G.role === 'client') return;
  for (const s of G.teams) {
    const u = s && s.leader; if (!u || !isOtho(u)) continue;
    const want = !!u.duelId && !u.dead;
    if (want !== !!u.focused) { u.focused = want; applyChamp(u); fx('fxmsg', { k: 'fxfocus', u, q: want ? '1' : '0' }); }
    if (cartOf(u) && !u.dead && !u.mounted && !u.summon) { // the cart: he tinkers with it standing still, out of a fight
      const M = champOf(u.ti).mount, still = Math.hypot(u.vx || 0, u.vz || 0) < .3 && G.T - (u.lastHit ?? -9) > M.calm && G.T - (u.atkT ?? -9) > M.calm;
      if (still && u.horseHp < horseMax(u.ti)) { u.horseHp = Math.min(horseMax(u.ti), u.horseHp + M.repair * dt); u.cartFixT = G.T; }
    }
  }
  netsTick();
  for (const w of G.wtowers || []) if (w.mk) machineStep(w, dt);
  fabriTick();
  megaTick(dt);
}
