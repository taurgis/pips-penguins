# SW Swimming and sliding without touching

Status: done. The gap test is not yet part of the checks on GitHub: the workflow file belongs to another package (below).

`src/shared/{floe,lane}.js`, `src/render/swim/`, `tools/clip.mjs`, `tools/clip/`, `tests/render/swim/`, and the script `npm run clip`.

## What the board calls

`src/render/swim/index.js`. One clock in seconds, the caller's.

- `stageOf(level)` and `createSwim(stage.lane, { calm })`, one of each per level. At rest: `stage.standing(spot)`, and `swim.pose(id, t)` for who is in the sea.
- `planTurn(stage, turn, { swim, t0, calm, picked, held })` and `planGlide(stage, from, to, { swim, t0, calm })` give `{ end, cues, sample(t) }`. `sample(t)` is every pose in the world, the lean of each floe and who is still in a cube.
- `turnSteps` and `glideSteps` are the same in small steps: call `next()` while there is time, until `done`; the value is the plan.
- A finger ends everything: `swim.settle(whoever is on no spot, now)`, drop the plan, show the state.
- A held pair: `planSwap(stage, state, a, b, picked).at(id, k)`, laid on the leaning floe with `onFloe`, except when `across` (two floes).

## Done when

- **Everything stays above 0:** `npm run clip`, 709 boards and 1.96 million moments: the levels and the reference (also calm), fifty boards of each of the 13 sizes (the drafts of the level research first, boards drawn by chance for the rest), and for each size six minutes of only swimming and one of leaping. Ways: the plan, random ways, a finger that does not wait, a step back in the middle of a turn and Again, a swap held halfway and refused. The closest, in world units:

| | gap |
| --- | --- |
| Two that stand side by side | 0.009 |
| Somebody and the ice | 0.010 |
| Somebody and Pip's floe | 0.012 |
| Divers, leapers, blocks, Pip | 0.041 or more |
| Two who are swapped and everybody | 0.058 or more |
| Sliders and everybody | 0.064 or more |
| Swimmers and the ice | 0.14 |
| Swimmers among each other | 0.37 |

"The ice" counts from 0.13 deep for who is not in the water: that much of a belly and of feet is in the snow.
- **Two spare places in every lane:** `tests/render/swim/clip.test.js`, every size.
- **A mistake put in on purpose is found:** a swimmer 0.3 to the side, a diver for whom nobody ducks, a slider that sets off early. All three in the tests.
- **One level under two seconds:** each of the twenty of the reference takes 1.2 s at most. A few full boards of the drawn ones take up to 2.6 s.
- **In seconds** (median, the longest in brackets): from the edge to the splash 0.50 (0.75); a slide 0.58 (0.9); a swap with one row 1.5 until everything rests, with two 2.9, a chain of three 4.3 (5.0); Again 2.0 (4.2).

## Lessons

- *Over soon, and a tap ends them:* the times above; `settle` ends everything in one call.
- *Never through each other:* one lane, a place for each, under water on the way there, and the test above. The level packages run it for their levels.
- *On the ice they still touched in the sketch:* gone. Who follows lies only as flat as there is room for, a floe leans only when the divers stay clear of it, and whoever was in a cube slides when it has melted.

## Not checked

- On a screen. The motion is judged by numbers only; nobody has watched the drawn penguins do it. B1 puts it on the board.
- A real phone or tablet. Planning one turn takes 25 ms at most on the build machine and Again 44 ms; in steps, 99 of 100 take 7 ms or less and the longest 16 ms.
- The drawn shapes may stick out 0.03 beyond the balls (F1's test). Where the balls are closer than 0.06, a tip could still touch by a few hundredths, mostly between two who stand side by side.
- Pip on the way: he is measured where he stands, not while he walks or hops to his other floe.
- The frozen penguin, the sea elephant and the basket are measured as balls; their real figures do not exist yet.
- What a child thinks of the speed.

## Changes needed in files of others

- **D1:** a job in `.github/workflows/` that runs `npm run clip` (about two minutes on four processors). [architecture.md](../architecture.md) section 2 asks for it.
- **B1:** pass `stage.plan.floes[floe].half` to `leanOf`, so that a wide floe leans less (G1). Show the cubes that `sample(t).ice` says. Call `stageOf` and `createSwim` once a level.
- **I1:** Pip's floes are in front (`planOf(level).seats`), and his balls are `PIP` in `body.js`. A new way for him to move is measured only after it is added to `tools/clip/`.
- **I2 to I5:** a drawn figure stays inside its balls in `body.js`; a change there is followed by `npm run clip`.

## For the other Pip games

Plan every movement as numbers that a screen only draws, and measure them in Node: the same test then runs over every level, and finds what no screenshot shows.
