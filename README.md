# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tacty/twin-lanterns-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tacty/twin-lanterns-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game for make.fun's
"Make the best spot the difference game" bounty ($100 shared by the
top 50). Two harbour pictures hang side by side under strings of paper
lanterns — a lighthouse, fishing boats, a tea stall, a harbour cat —
but the right-hand picture is not quite a twin. Sixteen named
mutations (a teal lighthouse stripe, a sign that reads SEA instead of
TEA, a missing cat, a gable clock telling another time…) are dealt
across three levels: Harbour Morning, Lantern Night and Snowy Quay.

Referral code: `kwg9khhh`

## How to play

Open `game/index.html` in a desktop browser (or serve `game/`
statically). No network, no build step, no library — plain ES modules
and canvas, every pixel drawn with vectors.

- The two near-identical pictures sit **side by side**; click a
  difference in **either** picture and a red marker rings it in both.
- The big counter up top always shows **how many remain**, with pips
  for the ones already found and a found-list naming each catch.
- A **timer bar** counts down; wrong clicks cost 5 seconds and break
  your streak. Streaks raise the points per find.
- **Hints** (button or `H`) pulse a golden ring around one hidden
  difference for 50 points. `R` restarts the level, `M` mutes the
  WebAudio synth chimes.
- Clear all three levels — 8, then 10, then 12 differences — for the
  Master of Twins trophy, with a time bonus banked each level.

## Layout

- `game/index.html` — page shell and canvas.
- `game/src/config.js` — palettes, the sixteen-difference pool with
  click targets, and the three level definitions.
- `game/src/scene.js` — the harbour itself: sky, lighthouse, boats,
  quay houses, tea stall, lantern strings, cat — painted once and
  mutated per difference, so both panels share every star and plank.
- `game/src/audio.js` — oscillator sound effects, no audio files.
- `game/src/main.js` — state, timer, scoring, markers, HUD, overlays,
  and the staged `?shot=` scenes.
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders (mid-game cover, lantern night,
  title, victory), staged with `?shot=play|night|title|win`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
