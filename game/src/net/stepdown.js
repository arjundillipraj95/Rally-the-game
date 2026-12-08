// (NET2, Arjun 8 Dec) the host steps down when its own link collapses: if the joined phones' pings to it stay over
// STEPDOWN.pingMs for STEPDOWN.holdS, and its own round trip to the Hub is at least STEPDOWN.ratio times the best joined
// phone's (so it really is the host's link, not one slow joiner), it hands the battle to the best-connected phone
// (net/netgame.js handover picks the lowest ping) and comes back in as a player (net/rejoin.js). Never in a battle's
// first STEPDOWN.minT s or last 20 s, and at most once a battle per phone.
import { STEPDOWN } from '../config.js';
import { ON } from './online.js';
import { G } from '../core/state.js';

const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
// every snapshot on the host: true once it should step down now
export function shouldStepDown(NET, now = performance.now()) {
  if (NET.steppedDown || G.T < STEPDOWN.minT || G.T > (G.matchT || 600) - 20) return false;
  const pg = Object.values(NET.pg || {}).filter(v => typeof v === 'number');
  const hr = Object.values(NET.hr || {}).filter(v => typeof v === 'number' && v > 0), mine = ON.rtt;
  const bad = pg.length > 0 && med(pg) > STEPDOWN.pingMs && hr.length > 0 && mine > 0 && mine >= STEPDOWN.ratio * Math.min(...hr);
  if (!bad) { NET.badSince = 0; return false; }
  if (!NET.badSince) NET.badSince = now;
  return now - NET.badSince >= STEPDOWN.holdS * 1000;
}
export const myHubRtt = () => ON.rtt || 0;
