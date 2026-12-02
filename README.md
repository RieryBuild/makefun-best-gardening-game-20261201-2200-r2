# HONEYBLOOM — a garden of bees and blossoms

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/RieryBuild/makefun-best-gardening-game-20261201-2200-r2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/RieryBuild/makefun-best-gardening-game-20261201-2200-r2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A gardening game where flowers are the engine. Plant vegetables for coins
and flowers to feed bees; bees pollinate nearby crops (faster growth, +1
yield) and fill the hive with honey — a second income stream. Aphids land
on crops and stall them; marigolds attract ladybugs that eat the aphids.
Each day brings weather (sun, rain, frost, heatwave) that changes the
rules, and the market board reprices every crop daily with a standing
order to fill. Four seasons, 28 days, one year goal: 800c.

## Play

- **WASD / arrows** — move the gardener (she always carries her watering can)
- **Click a bed** — plant the selected seed, water a thirsty bed, harvest a
  ready crop, squash an aphid (free)
- **1–8** — select a seed; click a seed row to select, its **+** button to buy
- **Click a market row** — sell 1 of that harvest at today's price
- **Click the hive** (or **H**) — collect its honey
- **N** — sleep: the night grows crops, moves bees, settles pests and weather
- **P** — pause · **Space** — start / new year

## Systems

- **8 crops on different schedules** (1–4 days): radish, lettuce, carrot,
  pumpkin, daisy, marigold, lavender, sunflower. In-season crops yield ×2.
- **Bees & pollination**: blooming flowers support bees (1–4 each, cap 12);
  each bee pollinates one crop a night (+50% growth, +1 yield) and makes
  honey (1 per 3 bees/day, hive cap 20).
- **Pests**: aphids (8%/crop/night) stall growth; blooming marigolds attract
  ladybugs, one aphid eaten per ladybug per night; click to squash free.
- **Weather**: rain waters every bed free; frost stalls tender crops
  (radish + marigold are hardy); heatwave dries beds out.
- **Market**: prices wander daily by a few coins (bounded random walk, floor
  4c, ceiling 2x base); a daily order pays +15c bonus.
- **Soil that carries**: moisture and fertility persist between days —
  harvest drains 20 fertility, a watered bed recovers 12 overnight, a
  fallow bed 20; below 40 fertility crops grow at half speed.
- **Seasons & goals**: 4 seasons × 7 days, each with a cumulative
  gross-earnings goal (150/350/550/800c — the last one is the year goal);
  year goal 800c, graded S–E.

## Build

- `game/` — plain static files, no build step, no network. `node serve.ts`
  then open http://127.0.0.1:8901.
- `main.ts` (Node 22 stdlib only) copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- Screenshots are deterministic `?shot=` scenes (`shot.cjs`), re-renders
  byte-identical from the fixed seed.

Referral: [wa8s3t3t](https://make.fun/?ref=wa8s3t3t)
