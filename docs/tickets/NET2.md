# NET2 The new bodies on joined phones

Model: S · Written by the owner 2026-12-04 (follow-up to POSE1)
Status: shipped 2026-12-04 (no code change needed)

## Finding
On a joined phone the ult wind-up bodies, poses and horn come from the same networked fx moments as on the host
(fxult, fxrage, fxround, fxtestudo, ...), and a man's walking speed comes from how far he moves between snapshots
(net/netgame.js), so Testudo's men already walk there. `game/store/r_NET2.mjs` (two phones, crown2online's setup)
proves the host's ult body shows on the joined phone and a Testudo's men walk there.
