# Token Radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/oyenn86/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/oyenn86/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Build the best token launch radar. It reads a sealed snapshot of every protocol DefiLlama tracks, works out which ones still record no token and are not a wrapped or staked product of one that trades, ranks them by what their launch would be worth, and hands in a web dashboard with the board, a detail view for each protocol and the steps to farm it.

> Before submitting, replace `{referral_code}` in this file with the real referral code — the submission checks refuse leftover template placeholders. `screenshots/` holds the three real screenshots (board, protocol detail, filtered view) taken in a browser from the built dashboard; see `analisis.md`.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <path to the sealed snapshot.json>
```

Then check it:

```sh
node tools/check.mjs out --input <path to the sealed snapshot.json>
```

`main.ts` (Node 22, standard library only) writes `out/board.json` (178 rows: the 40-protocol watchlist plus 138 early pre-token protocols below the floor), `out/data.js`, `out/dashboard/` and `out/screenshots/`, then `out/dossier.json` via `vendor/makefun-board.ts`. The dashboard is a static page that renders with no network. The model (radar-2) is stated in full on the page: implied value from TVL, seven-day growth, age with no token, and chain breadth — one function for every row, no name special-cased.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
