# LOBBY2: pick your champion in the lobby (Arjun 17 Nov, built 8 Dec)

Status: built on launch26, waiting for "ship". The service part (`online/`) deploys with the ship to main
(online.yml), so on the test site teammates may not see each other's picks until then.

Design (17 Nov): the lobby picks the champion along with the lane: filter by class, then a picture grid like League or
Unite; a default champion setting (your main, ★ on the Champions screen, Titus first); 60 s lobby, cut to 10 s once
everyone is Done (already in the service). One champion per army (21 Nov).

Built:
- Lobby pop-up row "Your champion": All / Vanguard / Striker / Raider, then the champions you own as pictures. Your
  main is picked when a new lobby opens. A champion a teammate on your side holds is greyed "Taken"; if yours clashes
  the note says so and Done waits. Done needs a lane and a champion.
- `champions/index.js` setPick/thePick: the pick is for this battle only; myChamp() returns it while set, so the
  lobby presence, versus screen and battle use it; back home (seedDemo) your main shows again. Your main is unchanged.
- Service `m_pick` (online/src/index.js): sets this session's champion (not the account's main) and refuses one a
  sidemate already holds; `online.pick(id)`.

Done when: r_LOBBY2 (grid, filter, pick shows on your seat, main kept, Done rules, taken, home again). Screens:
shot_LOBBY2, shot_LOBBY2_taken.
