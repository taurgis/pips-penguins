# CL1: Nearer, with larger hats

**Status: done.** What could not be checked (a real device, Safari, a child) is listed below. The package comes from the clarity audit in [pips-engine](https://github.com/taurgis/pips-engine) (`docs/research/clarity.md`, CL1).

## What changed

| What | How |
| --- | --- |
| On a tablet the camera comes near while playing, as it already did on a phone | `render/scene/fit.js`. It still eases out to the whole lane for the party |
| Hats 1.35 times as large, earmuffs less to the sides | `render/figures/hats.js` |
| Four steps of lightness: party hat, earmuffs, bobble hat, top hat | `#ffd84a`, `#6fcbff`, `#f0364d`, `#17703f` |
| Bobble, top and rainbow hat a little high and pushed back | At the new size their brims covered the eyes |
| A double ring, white in a dark one, under who is picked up | `render/figures/marks.js`. No extra draw call |
| The sizes that the gap test measures grew with the hats, and so did the heights at which one goes over another | `render/swim/{body,carry,glide}.js`. No limit of a test was changed |
| Pip stands a little further from a floe that he holds (0.68 instead of 0.6) | `shared/floe.js`: a larger hat on a floe that leans to the front brushed his head |
| Somebody who drops into a hole tips forward a little less | `render/swim/slide.js`: the wider hat would have brushed a neighbour (level 91) |

## Done when

| Line | How it was checked |
| --- | --- |
| Penguins fill far more of a tablet | From one penguin to the next, middle level of 200: 65 to 91 CSS px at 1024x768, 77 to 108 at 768x1024. On phones the same as before (57 at 390x844, 46 at 320x568) |
| Every level stays fully visible and playable, 320 px to tablets, both ways up | `tests/render/scene/camera.test.js`: every splash of every level on eight screens, two of them tablets. Pictures at 320x568, 375x667, 667x375, 768x1024 and 1024x768 were looked at |
| Touch targets do not shrink | The step on a phone is unchanged (at most 2 px less on a phone on its side), and larger on a tablet. Buttons are untouched |
| Hats told apart without colour | A picture of level 180 turned grey, grey and blurred, and as seen with red-green and blue-yellow colour blindness (simulated) |
| Nobody passes through anybody | `npm run clip`, all boards |
| Calm motion | The camera is at the party at once, as before (`camera.test.js`) |
| The cost | A frame at 1024x768, Balanced, drawn by the processor, before and after: level 1 56 and 65 ms, level 90 81 and 93 ms, level 180 79 and 93 ms, so 15 to 18% more. The same draw calls and about the same triangles: the penguins cover more pixels. On a phone nothing changes in size |

## Not checked

- A real device, Safari and iOS 15. What the higher cost means on an old tablet is not known; the numbers above give the ratio, not milliseconds there.
- A child, and real colour blindness.
- Frames per second on a device.

## For the other Pip games

A camera that comes near while playing and eases out for the party works on a tablet as well as on a phone.
