# NET2: the host steps down when its own link collapses (P0.9 rest; Arjun 8 Dec)

Status: built on launch26, waiting for "ship".
- Each joined phone sends its ping to the host (pg, NET1) and its round trip to the Hub (hr). `net/stepdown.js`: when the
  joined phones' median ping stays over STEPDOWN.pingMs (350) for holdS (15 s) and the host's own Hub round trip is at
  least ratio (2) x the best joined phone's, the host steps down (not in the first minT s or last 20 s; once a battle).
- It marks its snapshot `sd`, says "Switching host…", leaves; every phone hands over at once (no silence wait) to the
  lowest-ping phone (NET1 order). The old host goes straight back in as a player under the new code (`net/rejoin.js`
  afterStepDown, REJOIN1's seat-back); if that fails within REJOIN.autoS it lands on the menu with Rejoin battle.
Done when: r_NET2 (3 phones: the host's link collapses, the best phone hosts, the old host plays on in its own army).
r_REJOIN1, handover.mjs still pass.
