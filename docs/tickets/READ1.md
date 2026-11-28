# READ1 Readability: your champion in a crowd

Model: O (owner, in chat) · Written by the owner 28 Nov 2026
Status: shipped 28 Nov 2026

## What was built (Arjun 28 Nov, after the crowd shots in store/shot_READ1.mjs)
- Soldiers drawn at 1.25 (BODY_SIZE.soldier, was 1.45).
- No dust within 4 m of your own champion (READ.dustClear); dust everywhere else stays (shows where fights are).
- Stun: a 🌀 at the end of the man's health bar instead of three circling stars; one small 🌀 over the head only if
  he has no bar. Same row on the bar: 🐌 slowed, 🎯 hunted, 🔥 raging (render/overlay.js statusIcons).
- Comic words (PULLED DOWN!, I CHALLENGE YOU!) within 5 m of you sit at least 46 px above your head.
- Fight tips at the top of the screen (ui/fighttips.js), not over your champion; in a big fight (25+ men within
  12 m) only the urgent ones.
- The big see-through "blue shape": a sunlight shaft placed 8 m ahead of the camera. Shafts now 26–42 m ahead.
- Your ring: the old size, seen through the crowd, with an arrowhead the way you face (soldiers.js ringMe).
- Kept as they were (Arjun): health bars, SWIFT / WAR DRUM tags, dust away from you, move aiming highlights.

## Not done (Arjun said no)
Outline through bodies, fading your own soldiers.

## Checks
crown2sim / crown2online roles off and on pass; looks checked in shot_READ1 (/tmp/read).
