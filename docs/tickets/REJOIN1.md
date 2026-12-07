# REJOIN1: rejoin a battle your phone dropped out of (Arjun 8 Dec)

Status: built on launch26 (8 Dec), waiting for a phone test and "ship".

Design (agreed 15 Nov): rejoin any time while the battle runs. Leaver marks and queue locks come with ranked, not here.

Built:
- `net/rejoin.js`: while you play online, the battle's room code (and hand-over generation), seed, your army and the
  time left are kept on the phone (`rally-rejoin`); cleared when the battle ends or the host ends it.
- Menu: a red "Rejoin battle · <champion> · m:ss left" above Play while that battle runs. Tapping it tries the last
  code, then the next REJOIN.ahead hand-over codes, waiting REJOIN.waitS for a host that gives the seat back. A battle
  that ended meanwhile opens on its results.
- A drop on the same page (the host lost from our side): back to the menu, which keeps trying by itself for
  REJOIN.autoS (the button shows "Finding your battle…").
- Host (`netgame.js`): a seat whose player left goes into NET.gone; a phone asking for that army with `rj` and the
  battle's seed gets it back from the computer ("Welcome back"), any time while the battle runs. The list rides in the
  snapshot (`gn`), so a phone that takes over hosting keeps it.
- Numbers: `config.js` REJOIN.

Done when: r_REJOIN1 (the joined phone reloads mid-battle; the host plays on with the computer; the menu offers
Rejoin; tapping it puts the same army back under the player's control). Screens: shot_REJOIN1_home/back.
Known: rejoining within ~6 s of a drop can miss once (the host hasn't noticed yet); the automatic retries cover it.
Same-page drops where this phone wrongly takes over hosting (F24 hand-over on our own lost signal) are not changed here.
