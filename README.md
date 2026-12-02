# TIMBANG KATA — Letter Balance

A small, complete, original word game for make.fun's "Build a Word Game People
Want to Play" bounty (slug `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

**The twist:** every letter has a weight — common letters are light (A = 1),
rare letters are heavy (Q = 10, Z = 10). Build TWO real English words from one
shared rack, one on each pan of a balance scale. You only score when the pans
balance: weight difference ≤ 2. Five rounds; longer words + perfect balance =
more points.

**Play:** serve `game/` with any static server (`python3 -m http.server` inside
`game/`, or `node serve.ts` if present) and open `index.html` in desktop Chrome.
No network, no install. Mouse + keyboard (type letters, Tab switches pan,
Backspace undoes, Enter weighs, H = hint).

**Files:** see `GDD.md` for the design doc. Game code lives in `game/src/`
(one job per file); `main.ts` hands the entry in via the vendored
`vendor/makefun-game.ts` dossier library. Screenshots in `screenshots/` are
real renders of the app (`?shot=start|play|end` states, see `shots.json`).
