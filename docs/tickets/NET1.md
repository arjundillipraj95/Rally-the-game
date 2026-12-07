# NET1: region-first matchmaking (P0.11), best host (P0.4), hand-over to the best phone (P0.9 part)

Status: built on launch26 (8 Dec), waiting for "ship". The service part deploys with the ship to main (online.yml).

Built:
- P0.11 (`online/src/index.js`): the worker passes the connection's Cloudflare continent to the Hub (x-rally-region);
  a searcher joins an open lobby of his region, a lobby from another region only once it has waited REGION_WAIT
  (15 s) with nobody local; a battle in its first minutes takes late searchers of its region only. Unknown region
  matches anyone. A local service takes ?region= (tests).
- P0.4: every phone pings the Hub every 4 s and sends the median of five (`net/online.js`, `t:'rtt'`); the battle's
  host is the player with the lowest (`bestHost`), and so is the service's hand-over pick. Proxy for "ping to each
  other": the phone with the worst link never hosts.
- P0.9 (part): in a battle each joined phone sends its ping to the host (`pg`); the host shares them in the snapshot;
  when the host drops, the phone with the lowest ping takes over (then the lowest seat), the same order on every phone.

Done when: r_NET1 (EU+EU share, AS apart, the 40 ms phone hosts over the 180 ms one, a 15 s-old lobby takes another
region). handover.mjs, r_FIX1, crown2online still pass.
Not done: P0.8 fair timing; the host stepping down by itself when its own link collapses (ping over twice the
others' for 15 s). Both need a lag test on real phones first.
