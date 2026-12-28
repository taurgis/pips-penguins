# AN5: friendly penguins from above

Status: built; the owner looks at before and after before it goes live. From the engine's `docs/animals.md`.

The white round each eye no longer makes a V: it is round and drops towards the outside. The eyes are about a quarter larger, with a light spot, on Battery saver too. The macaroni, the king and the gentoo have a thin, darker ring round a larger pupil. Where Pip holds a floe he stands a third of a unit further from the ice.

## How it was checked
| What | How |
| --- | --- |
| No frown, hats as before | pictures of full boards old beside new at 375x667 and 1024x768, in colour and grey, and the gallery at Balanced and Battery saver |
| Pip covers no penguin | `tests/render/scene/pip-clear.test.js`: his drawing and the penguins' laid on the screen pixel by pixel, every floe of every level, 1024x768, 768x1024 and 375x667. It fails with the old place |
| Nothing sticks out of its balls | `tests/render/figures/size.test.js`, unchanged |
| Within the budget | the penguins' test, unchanged: on Battery saver the light spot is a flat one of four triangles |
| Nobody passes through anybody | `npm run clip`: every level and board, green |
| The game still plays | `npm run e2e`, green |

## How it meets its lines in `docs/lessons.md`
Colour is still never the only signal: hats and scarves are not touched.

## What was not checked
- No real iPad or phone, and no child.
- The leaning Pip's paws end at the edge of the ice; before, they reached over it. Seen only in still pictures.
- The rockhoppers keep their bright red eyes.

## What would also suit the other games
Lay the drawings on the screen to test that one figure covers no other: a sum on balls is too coarse for it.
