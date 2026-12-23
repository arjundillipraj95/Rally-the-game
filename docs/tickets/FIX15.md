# FIX15 Joined phones missed every hit, special and call late in a match

Model: O · Found 23 Dec 2026 while testing ARMY3 on a joined phone
Status: built on launch26 23 Dec (test site only; the bug is live)

## The bug
The host's update is kept under 3,900 characters: arrows were cut first, then the moments (hits, specials, announcements),
oldest first. From about 7:30 the men, castles and duels alone fill it, so every moment was cut: in a counted offline match
106 of 913 were lost, all of those after 8:00. A joined phone saw the men move but no hit effects, no specials' effects and no calls.

## The fix (`net/netgame.js` trimSnap)
- A moment is never cut in its first .6 s, an arrow in its first .25 s unless the update passes 6,000 characters. A phone
  reads only the newest update, so a moment goes out in several.
- Old arrows are cut first, then old moments, then new arrows. The usual update is no bigger than before; a full battle's goes from
  3,900 to about 4,500-5,100 characters, 12 times a second.

## Done when
`store/r_FIX15.mjs`: a battle of 260 men, 40 of 40 moments arrive on the joined phone, each once.
