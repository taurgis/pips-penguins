# SG: a clearer and nicer swap

Status: done. The owner approved the look on 2026-12-23.

Asked for after the game was playable: a better and clearer swap, that already answers while the finger swipes, with penguins that stick to it. What was wrong, what was looked up and what it does now: [research/swapping.md](../research/swapping.md). No rule and no level changed.

## What was made
- `render/swim/carry.js`: a penguin under a finger as pure numbers, frame by frame. `render/swim/swap.js` runs the same ahead for a whole swap, a swap that is refused and one that is put back, so what is seen and what the gap test measures are one thing.
- `render/scene/hold.js` and `fingers.js`: the drag, two taps, refusal, and one that stands ready.
- `app/touch.js`: one moment for everything. What is shown is what letting go does (from 0.45 of the way, until 0.3).
- `input/SwipeInput.js`: the first movement in a frame is told at once.
- A white ring where it lands, a puff of snow when it does, and rings that lie on the leaning ice. Before, half of a ring sank into it.

## How it was checked
- **Nobody passes through anybody:** `npm run clip` stays above 0 over all 200 levels, the reference, the boards of every size and calm motion. It found one thing that no level shows: pulled off the front of a small floe, a penguin touched Pip's ears. Now it comes along less that way. New ways in `tools/clip/ways.mjs`: carried and let go, taken back, refused, and a finger that wanders over the floe from spot to spot. Also through the board, `tests/render/scene/gap.test.js`.
- **The numbers of the carrying:** `tests/render/swim/carry.test.js`. The finger: `tests/input/swipe.test.js` and `tests/app/game.test.js`. The ring: `tests/render/figures/marks.test.js`.
- **By eye:** the built game at 375x667 and 1024x768, picture by picture beside the version before: a drag, a stop halfway, going back, a swap that makes no row, two taps.
- `npm run verify` and `npm run e2e`.

## Lessons met
- *A finger that lands while a level loads:* `grab` goes past the same guard as `hold`.
- *Over soon, and a tap ends them:* a tap still ends a turn at once.
- *Sounds stay as approved:* the same ones at the same moments: the swap when it is played, the refusal when it is refused.

## Not checked
- A real phone or tablet, and how close to the finger it stays there.
- A child. Look whether it sees that it can go back before letting go, and whether two taps are not too slow now (0.9 s, it was 0.36).
- Calm motion by eye; it is tested in numbers.

## Files of others, changed for this
`src/contracts.js` (`Finger`, `grab`, `hold`), `render/swim/{swap,turn,index}.js` and `tools/clip/ways.mjs` (SW), `render/scene/` (B1, and `ideas/snow.js` of I2), `render/figures/marks.js` (F1), `app/touch.js` and `input/SwipeInput.js` (A0, D1).

## For the other Pip games
Where a finger drags something: let it stick to the finger from the first pixel, let what is shown be what letting go does, with a lower limit for going back than for going, and tell the first movement of a frame at once.
