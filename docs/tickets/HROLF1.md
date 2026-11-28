# HROLF1 Hrolf, Viking Vanguard (the fourth champion)

Model: O · Written and built by the owner 28 Nov from the design doc's Hrolf tab (all of it agreed with Arjun 28 Nov)
Status: shipped 28 Nov (Arjun: "complete everything and keep Hrolf ready to play in main")

## What to build
- **Page** `champions/hrolf.js`: The Bottomless, Birka lore, 500 health, 40 a hit at 1.0/s, reach 1.7, 5.3 m/s on foot
  (CHAMP_LIMITS foot floor 5.6 -> 5.3), Gristle 10.0 m/s with 250 health; trait damage (+8% damage, +4% health a level).
- **Basic**: sweep, sweep (everyone in a 120 deg arc at full, `combo.sweep`), belly shove (the bash's boosted third,
  0.3 s stagger). Mounted: axe from the saddle; the ride-by is Gristle's ram (horse rules).
- **Thunder Drop** (sp1): Eagle's fall's leap as a special (`slot: 'special'`, 2x his blow, 3 m circle, 0.4 s stagger,
  no heal/guard); from the saddle Gristle bounds and he stays mounted (`ride`). THUD!, no eagle shadow.
- **A Round for the Table** (sp2): his side within 6 m heals 25% over 3 s; he can't be slowed meanwhile. 14 s.
- **Last Round** (ult): Berserkergang's rage at +20% (damage, attack speed, speed) plus +20% health (most and now) for
  8 s; amber, not red. 40 s.
- **Skjaldborg** (army ult): Testudo's block standing still (dist 0) for 4 s, then the shove and one strike.
- **Army**: axemen (the Viking swordsman with Hirðmaðr's Shield-bash: every third blow staggers a man 0.4 s, no
  Pursuit) and **rammers** (new kind `ram`: two men and a ram, 2 places, 200 base health, a blow every 2.5 s, 3x on
  gates, walls, nexus, towers and stone throwers). His men lose at most 5% pace (`armySpdMin`).
- **Art**: hrolf_anim/lod, boar_hrolf (horse rig plus a team saddle cloth), rammer_anim/lod, axe/horn/ram props
  (tools/models/hrolf/), splash and portraits from Arjun's Nano Banana image. Icons Drop, Round, Last, Skjald. Lines.

## Done when
`game/store/r_HROLF1.mjs` (14 checks), `store/shot_HROLF1.mjs` (look), r_ICONS, crown2sim/online roles off and on.

## Not yet (polish)
- His own two-handed clips (the great-sword pack's slashes and jump attack were picked; he plays the captain's
  slashWide / slashBack / shieldBash / leapSmash for now).
- A drinking clip for the Round (he roars instead), the horn in his hand.
- The rammers' carry pose (arms on the ram), their far figure (the old soldier at distance), upgrades.
- Mounted Thunder Drop's own boar bound animation (the rider arcs with the boar).
