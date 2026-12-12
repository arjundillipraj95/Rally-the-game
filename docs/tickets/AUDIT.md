# AUDIT: find every abnormality (parked until all 9 champions are done)

Status: parked (Arjun, 12 Dec). Plan it in detail when we get there; nothing built yet.

## Goal
Find any abnormality in Rally before CrazyGames, as one list Arjun prioritises.

## Types of abnormality
Broken · Wrong (differs from design) · Ghost (shouldn't exist) · Stale (old version) · Useless · Inconsistent
(between phones or champions) · Jarring (look/sound/feel) · Slow · Crashes in the wild.

## Arjun's examples (must be caught)
- The shop today is useless.
- First-version leftovers still in, e.g. the old background.
- Joined phones sometimes show several wolves running to or away from someone else's Sigrun.
- Otho calling his Wind-up Cart says "horse is approaching" (check every champion-specific text/sound: mounts, deaths, kill calls).
- Recommend new and better things for looks, sound and experience.

## Tracks
- A Soak (repo): many fast bot matches overnight, all champions/lanes, random inputs; online with 2-3 headless phones,
  lag and loss. Checks rules every tick (stuck/off-map, negative gold/health, 10:00 end, points add up, console errors,
  cooldowns) plus ghost checks (what joined phones draw vs what exists: one mount per champion, no orphan meshes or
  effects). Report lists failures with replay seeds. First fix or delete the flaky/stale tests.
- B Screen audit: script taps every screen and button, screenshots each; judged against the design (Gemini can do the
  outsider judgement from screenshots).
- C Leftover sweep (repo): every asset, sound, screen, setting the relaunch doesn't use or that's old style;
  remove / replace / keep list.
- D Experience review: Gemini on Arjun's phone recordings, as an outsider; ranked recommendations.
- E Error reporting in the live game to the Cloudflare worker (cheap; may be done early to catch playtest bugs).

All findings go into one list: type, severity, how to see it, suggested fix.
