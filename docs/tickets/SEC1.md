# SEC1 Dependency vulnerabilities cleared

Model: S · Approved by the owner 2026-12-04
Status: shipped 2026-12-04

## Finding
GitHub's Dependabot showed 40 alerts. `npm audit` on the three package folders showed 17 packages (13 high, 4 moderate,
0 critical): `game/` 8, `online/` 8, `game/store/peersrv` 1. All are build, test or deploy tools; the live game is plain
built files on GitHub Pages, so players were not exposed.

## Change
- `game/`: removed `aedes` and `websocket-stream` (devDependencies nothing in the repo imports); `vite` 5.4.10 -> 6.4.6
  (also moves esbuild); `npm audit fix` for the rest (ws, uuid, hyperid, source-map-js).
- `online/`: `wrangler` 3 -> 4 (brings fixed miniflare, undici, zod, sharp, busboy, esbuild); `ws` latest.
- `game/store/peersrv/`: `npm audit fix` (ws).
- No game code changed.

## Result
`npm audit` reports 0 vulnerabilities in all three folders. Game build passes, the dev servers (vite 6, wrangler 4 local)
start, and the store tests pass (see STATE.md).

## Notes
- Playwright for the tests is not in any package.json; it lives in `/opt/npm-tools`. `npm install` prunes a link to it
  from `game/node_modules`, so after any install run `ln -s /opt/npm-tools/node_modules/playwright game/node_modules/playwright`
  (and `playwright-core`).
- Run store tests one at a time; two at once slow each other enough to cause timing flakes (r_ULTFX1 devi).
- Dependabot alerts close by themselves once the lockfiles are on main.
