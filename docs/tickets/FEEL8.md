# FEEL8: soldiers' fight feel, every army (Arjun 8 Dec: agreed list, "lets build this")

Status: built on launch26, waiting for "ship".
- FEEL8a: a man hit by an arrow reels away from where it came from (was: from the nearest enemy).
- Archers draw before they loose: SOLDFX.draw s plus up to .ripple s by the man, so a line looses as a ripple; the
  draw comes out of the wait, so the rate of fire is unchanged (`core/sim/soldier.js`).
- Arrows stay where they struck (`render/arrowfx.js`): in a man (riding with him) stuckS, in a wall or the ground
  groundS; a fire arrow in the ground burns a patch fireS (drawing only, no damage).
- `render/soldierfx.js`: a spearman planting to brace stamps dust; swordsmen and riders bursting from a standstill into
  a charge kick dust; Hrolf's axemen (tier 2 Shield-bash) shove dust in front with each blow; a rammer's blow throws
  splinters and a heavy cloud. Riders and swordsmen lean into a charge (`render/heroes.js`).
- Numbers: `config/soldfx.js` SOLDFX.
Done when: r_FEEL8. Screen: shot_FEEL8.
