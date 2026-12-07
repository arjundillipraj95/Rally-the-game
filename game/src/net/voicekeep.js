// (V1e) keeps a live party-voice call alive. Before V1e a call was watched only while it was being set up; once two
// phones were talking nobody looked again, so a signal blip, a Wi-Fi/data switch or a locked screen left the call dead
// for the rest of the session. keepCall watches one call for as long as it lives and calls onDrop once when its link
// has been 'disconnected' for VKEEP.dropS, has 'failed' or 'closed', or carried no sound packets for VKEEP.silentS.
import { VKEEP } from '../config/sound.js';

export function keepCall(call, isLive, onDrop) {
  let badAt = 0, pk = -1, pkAt = performance.now(), done = false;
  const stop = () => { done = true; clearInterval(t); };
  const t = setInterval(async () => {
    if (done) return;
    if (!isLive()) return stop();
    const pc = call.peerConnection, now = performance.now(); if (!pc) return;
    const st = pc.iceConnectionState;
    if (st === 'failed' || st === 'closed') { stop(); return onDrop(st); }
    if (st === 'disconnected') { if (!badAt) badAt = now; else if (now - badAt > VKEEP.dropS * 1000) { stop(); return onDrop('lost'); } }
    else badAt = 0;
    let got = 0;
    try { (await pc.getStats()).forEach(r => { if (r.type === 'inbound-rtp' && r.kind === 'audio') got += r.packetsReceived || 0; }); } catch (e) { return; }
    if (done) return;
    if (got !== pk) { pk = got; pkAt = now; }
    else if (got > 0 && now - pkAt > VKEEP.silentS * 1000) { stop(); onDrop('silent'); }
  }, VKEEP.checkS * 1000);
  return stop;
}

// (V1e) back from the background (app switch, locked screen) or back online: run `wake` so voice picks itself up
export function onWake(wake) {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake('visible'); });
  addEventListener('online', () => wake('online'));
  addEventListener('pageshow', e => { if (e.persisted) wake('pageshow'); });
}
