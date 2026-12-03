// MOVES1 (Arjun 3 Dec): the words on each champion's Moves tab. Per champion, six rows: basic, ride (his ride-by),
// sp1, sp2, ult, armyUlt. `what` one plain line; `ride` the mounted version where it differs; `aim` tap / drag /
// lock / circle / hold; `hit` his blow's multiple (a [lo, hi] range), the damage shown at level 1, else `tag` (plain
// words). Recharge and reach come from his page, so they never drift. Every new champion needs an entry (r_MOVES1).
export const MOVETEXT = {
  titus: {
    basic: { what: 'Slash, slash, shield bash. The bash hits 1.5× and staggers.', note: 'Hold Attack: a heavy blow that knocks men flat.', hit: 1, third: 1.5 },
    ride: { what: 'Tap: a quick swipe. Hold Attack riding at a target, let go when the ring turns gold: cut down in passing.', aim: 'hold', hit: 1 },
    sp1: { what: 'Charge behind your shield, through soldiers, slamming the first champion you meet. Into a wall, he goes down.', ride: 'From the saddle the horse charges further.', aim: 'drag', hit: 2 },
    sp2: { what: 'Raise the scutum: blocks everything from the front, for you and your men behind it. Attack stabs over it.', ride: 'Works on horseback, with a smaller cover.', note: 'Drop it to slam back what it blocked (Riposte).', aim: 'tap', tag: 'Up to 4 s' },
    ult: { what: 'Leap and crash down, locking on a champion near the mark. Knocks everyone near down; your side takes less damage for 4 s.', aim: 'lock', hit: 5 },
    armyUlt: { what: 'Your men lock shields into a testudo and march: shove, stab, then a heavy shove that knocks them down. Heals your men 25%.', aim: 'drag', tag: 'Your army' },
  },
  devi: {
    basic: { what: 'Arrows that follow the target. Every third shot is two arrows. Hold Attack: she keeps shooting at the one she started on (gold ring).', hit: 1 },
    ride: { what: 'Tap: a quick shot. Hold to draw, let go when it turns gold: a perfect shot, harder, further, and it slows him.', aim: 'hold', hit: 1 },
    sp1: { what: 'Hold to draw, let go: one arrow through everything in a line. The longer the draw, the harder it hits.', note: 'A raised shield still lets 30% through.', aim: 'hold', hit: [1.5, 2.5] },
    sp2: { what: 'Leap away from danger. Your next arrow is boosted.', ride: 'On horseback: a dash nobody can hit.', aim: 'drag', tag: 'Escape' },
    ult: { what: 'A 4-second storm of 32 arrows down a line; turn to follow your target.', note: '1 arrow in 4 slips past a raised shield.', aim: 'drag', hit: 5 },
    armyUlt: { what: 'After a 2-second warning, your archers rain arrows on a circle for 4 s. Everyone inside is hit.', aim: 'circle', tag: 'Your army' },
  },
  sigrun: {
    basic: { what: 'Slash, slash, then a two-handed chop that hits everyone in front (1.5×).', note: 'Hold Attack: a heavy blow that knocks men flat.', hit: 1, third: 1.5 },
    ride: { what: 'On the wolf, tap: claw, claw, bite. Hold Attack toward an enemy, let go when the ring turns gold (about 4.5 m off): the wolf lunges, bites in passing and runs on.', note: 'A perfect lunge slows him.', aim: 'hold', hit: 1 },
    sp1: { what: 'Leap onto a target. A champion is Hunted: you run faster at him, your hits slow him and deal 20% more.', ride: 'The wolf pounces and bites, from further away.', aim: 'lock', hit: 2 },
    sp2: { what: 'Berserkergang for 5 s: +15% damage, +20% speed, +25% attack speed, and your hits slow.', aim: 'tap', tag: '5 s rage' },
    ult: { what: 'A finisher: only on a champion under 20% health. It kills him.', ride: 'The wolf reaches twice as far.', aim: 'lock', tag: 'Kills' },
    armyUlt: { what: 'Your riders form the boar\'s snout and charge; anyone they hit is thrown out of formation. Your swordsmen sprint in behind.', aim: 'drag', tag: 'Your army' },
  },
  hrolf: {
    basic: { what: 'Sweep, sweep, belly shove. The sweeps hit everyone in front; the shove hits 1.5× and staggers.', note: 'Hold Attack: a heavy blow that knocks men flat.', hit: 1, third: 1.5 },
    ride: { what: 'Tap: an axe swing from the saddle. Hold Attack riding at a target, let go when the ring turns gold: Gristle rams him in passing.', aim: 'hold', hit: 1 },
    sp1: { what: 'Jump to a spot and land with a huge thud, hurting everyone around.', aim: 'lock', hit: 2 },
    sp2: { what: 'A round for the table: everyone of your side nearby heals 25%.', aim: 'tap', tag: 'Heals 25%' },
    ult: { what: 'Drunken rage for 8 s: +20% health, damage, attack speed and speed.', aim: 'tap', tag: '8 s rage' },
    armyUlt: { what: 'Your men lock round shields in a wall: arrows and enemies stop on it. Then it breaks forward with a shove and a blow.', aim: 'drag', tag: 'Your army' },
  },
};
