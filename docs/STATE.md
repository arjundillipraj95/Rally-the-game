# Rally: project state

Work on `launch26` (test site https://rally-preview.arjun-rally.workers.dev deploys on every push; `main` = live).
Every builder updates this file as the last step of its ticket. Keep it under ~120 lines; finished detail goes to
`docs/history/2026-11-log.md` (the full board as of 26 Nov is at its end).
Last updated: 2026-12-03 (ULTFX1 built on launch26, waiting for ship; HOLD1 too).

## Live on main (26 Nov)
- The relaunch: new mountain (MAP), castles (CASTLE1-10, ORD1), champions Titus (C3), Devi (C4), Sigrun (C5), Stage 1
  finish (GOLD1-3, SCEP1, RATE1, MATCH1, HEAL1, BAR1), bots pick champions (BOT1), factions (FAC1), menus (MENU1-5).
- 26 Nov: FEEL1 Titus's sword, sword, bash; the champion hit feels it; hit flash toned down. FEEL2 Titus's specials and
  every mount (Ram .3 s warning, through soldiers; Shield stab, blows bounce; Eagle locks on, springs off the horse;
  Testudo shove, stab, heavy shove; mount pushes capped; ride-by ring at waist; Devi draws on horseback). CAM2 turning
  camera back as default (Settings > Camera). FIX13 picture after rotate, Fortify tappable. AUD1 sound bars.
- Arjun hasn't played the FEEL build on his Android yet.

## Shipped 26 Nov evening (main = launch26)
- FEEL3 (card): block, parry, clash, computers' guard, champions turning arrows and the finisher only in a duel.
  AI1's hunt had left a computer's guard up for minutes (now `huntT`). r_FEEL3 11/11.
- FEEL4 (card): a joined phone shows its own blow's hit on the target at once (~130 ms after the press at 250 ms
  lag), the host's word not played twice. r_FEEL4. Both: crown2sim/online roles off+on, r_FEEL1/2, r_DUEL4 pass.

- AI3 (card): computers take a lane (left / right / jungle, by what players left, then class) and its job; at the
  Sceptre and the Crown each side picks All in / Split / Hold / Third party and calls it to its players. `core/sim/lanes.js`.
  r_AI3, crown2sim/online roles off+on, r_CASTLE9, r_AI1, r_AI2, r_BOT1 pass.

- CASTLE11 (card): a broken gate silences its ballista and the archers beside it; Repair at level III (120 gold, one
  bar). r_CASTLE11, shot_CASTLE11, crown2sim/online off+on, r_CASTLE2/3/9/10 pass.

- BAL1 (card): champions grow in their trait (Titus health, Devi attack speed, Sigrun run speed), specials 2x his
  blow and ults 5x, armies grow with him, moves in the faction colour, Upgrade names his tiers. r_BAL1.
- FEEL5 (card): Devi's own arrows at once on a joined phone, boosted arrow after Evade, thwack, SA1 black tail, 4 s
  Volley, Arrow storm hits everyone inside. r_FEEL5, r_FEEL5-join. Regression: crown2sim/online off+on, lagtest,
  r_FEEL1/2/4, r_DUEL4, r_C1g pass (r_FEEL2 runs out of browser memory in one go: run PART=b,c,d / e / f / g).

- FEEL7 (card, 27 Nov): Sigrun's Pounce marks a champion Hunted (faster at him, her hits slow him, +20%, lock on, Hunt
  at 30%); aim marks for Pounce, the Hunt and Eagle's fall; Titus's Shield stores what it blocks and slams it back
  (Riposte). A host's slow now reaches a joined phone's own champion. r_HUNT1.

- RAGE1 (card, shipped 28 Nov): Sigrun's Berserkergang replaces Spin (5 s +15% dmg, +20% speed, +25% attack
  speed, hits slow 15%; her screen's edges red). r_RAGE1.

- HIST1 shipped 28 Nov: History on the main menu (battles from Play, phone + account, last 100; tap for the summary);
  the Rage icon; r_ICONS checks every move has one. r_HIST1.
- STAM1 shipped 28 Nov: stamina only in a duel (bar only there); computers dodge only in a duel; a champion's mount
  heals in his home (+18/s) or a held castle (+20/s) and +6/s off the horse. r_STAM1. Known: r_C3k, r_C3b, r_C5d,
  r_F9 fail before this too (charge/wolf tests: need a look).

- P0.7b shipped 28 Nov (card): phones only play with the same build (service matchmaking, lobby, late
  join, hand-over; `net/version.js`, `version.json` in every build); a newer build shows "New version ready · Update" on
  the menus and Play updates first; positions in 2 cm steps. r_P07b, crown2sim/online off+on, lagtest pass.
  Service part live (online deploy 28 Nov).

- READ1 shipped 28 Nov (card): soldiers 1.25; no dust near you; 🌀/🐌/🎯/🔥 on health bars instead of stars; comic
  words kept above your head; fight tips at the top; light shafts kept far (they were the big blue shape); your
  ring with a facing arrow, seen through the crowd.

## Shipped 28 Nov afternoon (main = launch26)
- AIM2 (card): Aiming specials: ✕ above the buttons cancels; camera still while aiming; Ram tap goes at an enemy
  champion in reach; army band for Testudo/Svinfylking, reach ring for circle moves (Arrow storm); army ult is a round
  button above the ult (its own icon; no longer Order's hold). r_AIM2. Waiting on Arjun: Tiger's volley circle or
  line; mounted hold-for-power numbers.
- LINES2 (card): Titus's and Devi's lines rewritten (3 per champion moment, own army lines for orders, hits, contact,
  taunts); attack uses the charge lines; no line repeats before its list is used up. r_LINES2.

- HROLF1 shipped 28 Nov (card): Hrolf, Viking Vanguard, the fourth champion: sweep-sweep-shove, Thunder Drop (2x, stays on
  Gristle the boar), A Round for the Table (25% team heal), Last Round (+20% all, amber), Skjaldborg; axemen with Shield-bash
  and the new rammers (kind `ram`, 2 places, 3x on structures). Foot floor 5.3. Art via tools/models/hrolf/. r_HROLF1,
  shot_HROLF1, r_ICONS, crown2sim/online off+on, crown2sim all-Hrolf. Polish left on the card ("Not yet").

## On launch26, not shipped
- HOLD1 (card, 3 Dec): Devi's hold-lock (gold ring), Sigrun's wolf lunge (hold, gold ~4.5 m, bites in passing, runs
  on), axes edge out (Sigrun, Hrolf, their men), Moves rows say what Hold does. `core/sim/wolflunge.js`. r_HOLD1,
  r_MOVES1, r_ICONS, r_FEEL5, r_STRUCT, crown2sim/online off+on pass (r_HUNT1 3 / r_RAGE1 1 fail as before).

- ULTFX1 (card, 3 Dec, FX1a): every champion ult winds up 0.5 s first (planted, no stun or shove, the recharge from
  the press, given back on a death or a lost target), a banner with the champion's art (small for enemies who see
  him), the caster's camera in then wide; Eagle's circle red for enemies, Tiger's volley roar / red line / thicker
  arrows / over-the-shoulder, the Hunt's red line and kill freeze, Last Round gulp and belch, no screen tint.
  `render/ultfx.js`, `config/ultfx.js`, `ui/ultsfx.js`. r_ULTFX1 pass.

## Next (Arjun, 3 Dec): the effects pass and riders, one at a time, each waits for his go
FX1b army ults (S) · RIDER1 riders and the pull-down (O) · FX1c specials (S) · FX1d skill and big moments (S) ·
HROLF2 his own clips (O). CAM3 (nexus fade) parked until it's an issue.

## Shipped 3 Dec
- MOVES1 (card, 3 Dec): a Moves tab on the champion card (Stats · Moves · Army · Lore): six rows per champion with the
  button icon, level, one line, level-1 damage / recharge / reach, aim; tap opens the mounted version and a note. Words
  in `champions/movetext.js` (every new champion needs an entry). Army ult moved off the Army tab. r_MOVES1, r_MENU5,
  r_ICONS, crown2sim/online off+on pass. The lobby pick (not built) reuses it later.

## Agreed, not built (fight feel)
- FEEL6 Sigrun shipped (card). Next fight-feel step: each champion's soldiers (Devi's archers first).

## Open decisions
- Eagle's fall: knock champions down? (today a .22 s stun)
- Does the bash break a block inside duels?
- Hold-to-aim for mounted specials (discussed, not built).
- Battles on servers (P0.10 report first; Durable Objects free tier, paid $5/month).
- Numbers pass (HP, damage, gold): designer. Skins and shop: after the game. Budget $50, nothing spent.

## Build queue (open)
| Ticket | What | Model |
|---|---|---|
| P0.11 | Matchmake by region first | S |
| P0.4 | Best host | S |
| P0.10 | Server-hosting test; report, Arjun decides | O |
| P0.8 / P0.9 | Fair timing / host hand-over (cut P0.9 if servers) | O |
| Ads | Ad while the match is set up (CrazyGames SDK), never delays the start | S |
| V1b / V3 | Voice on relayed phones (Metered TURN, Arjun's sign-up); non-party teammates | S |
| P0.5 | Cloudflare TURN relay: parked | S |

## Before CrazyGames (must, Arjun 15 Nov)
- Cheat-proof results before any ranks/rewards (every phone reports and the server compares, or server battles).
- Online service: origin allowlist instead of CORS `*`; per-connection message rate and size caps.
- Admin page behind Cloudflare Access. Profanity filter; mute and report for voice.
- GitHub secret scanning, Dependabot, branch protection on `main`.

## Open leftovers (small)
- Devi's army stone-thrower crews wear the Roman spearman (no Chola crew figure).
- Light far soldier figure still the old look (own ticket). r_SIZE1's drawn sizes read 0 (stale check).
- Lobby: 60 s with a class filter and picture grid (Arjun 17 Nov), design doc still says 25 s.
- Branches never shipped and likely stale: t/CL2 (only the Crown in menus), t/F25, t/F26 (spear reach/facing).

## Known test issues
- Flaky before FEEL: r_C3k, r_C4. Out of date: r_F17, r_F26, r_F7 (b-d, f fail before FEEL3). Also flaky: r_CASTLE2 (needs an enemy army with spearmen; random champions), r_C5-join, r_F8 (e), r_F22, r_F24.
- After editing src, restart vite (`pkill -f "vite --port 8766"`; `store/t.sh` does it) or tests import a second copy
  of modules and read empty. servers.sh can hang: start vite directly.
- Headless renders can't judge feel; Arjun checks on his phone (851x393 landscape touch for screenshots).

## Arjun's to-dos
- Play the FEEL build on Android and report.
- A full friends match (Gate 1).
- Voice: party of 2 test, Metered sign-up and 2 secrets.
