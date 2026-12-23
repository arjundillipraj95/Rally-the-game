# FIX16 computer champions stuck on a river bank

Model: O · Found 23 Dec 2026 while measuring DRAGON1's computer matches. Live since the river ring (also on main).
Status: shipped to main 23 Dec ("Ship all").

A path went by the middle of each 1.5 m cell. Where only a cell's corner was water, the path cut across it and the computer walked into the
bank for the rest of the battle (seen for 60 s and more, at the notch above the outer castles' bridges). `core/nav.js`: a cell with water in
any corner is not walked. Players were never affected.

## Done when
store/r_FIX16.mjs: about 100 walks from all round the mountain, all reach the summit's bridge (before: one in a hundred stuck, always there).
