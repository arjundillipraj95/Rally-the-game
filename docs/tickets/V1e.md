# V1e: keep party voice alive (Arjun 8 Dec)

Status: built on launch26 (8 Dec), waiting for a two-phone test and "ship".

Why: a party of 2 heard each other, then it stopped and stayed broken. A call was only watched while it was set up;
once linked nobody looked again, so a signal blip, a Wi-Fi/data switch or a locked screen killed it for good.

Built:
- `net/voicekeep.js` keepCall: watches every live call; a link 'disconnected' for VKEEP.dropS (3 s), 'failed'/'closed',
  or no sound packets for VKEEP.silentS (8 s) counts as dropped. voice.js `dropped()` hangs up and redials at once
  (state 'redial'; the lower id calls, the other after its 8 s; after 20 s still down it counts as a failed try).
- onWake: back from an app switch, a locked screen, bfcache or back online: a mic the system ended restarts by
  itself, the voice link reconnects, friends' audio and the meter resume.
- Friend health: battle dots under the mic (#vDots: green linked, amber blinking reconnecting, red cut off);
  main-screen chips get amber/red borders.
- Numbers: `config/sound.js` VKEEP.

Done when: r_V1e (drop rules, healthy and blip left alone, dots present). Real proof: two phones, one switches
Wi-Fi to data and back, and locks/unlocks: voice comes back by itself within ~10 s.
Not done: a real relay (Metered TURN) needs Arjun's sign-up and 2 secrets (V1b).
