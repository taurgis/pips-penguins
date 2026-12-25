# Level plan

200 levels: twenty parts of ten, in seven places. The owner approved the ideas and their order on 2026-12-23. What returns where and the numbers for difficulty are ours, measured with a simulated player, and may still move. Why it is like this: [research/best-practices.md](research/best-practices.md) and [research/level-variety.md](research/level-variety.md).

## 1. What makes 200 levels different

- **One new idea at a time,** first alone and easy, in the first level of a part. Then combined with what was there.
- **Half of all levels stay easy, to the end.** Peaks have at most six swaps.
- **Change what you see, not only the solution:** the shape of the floe, how full it is, two to four hats, the goal, the place.
- **How full the floe is, decides most.** Under half full is easy, three quarters full is for peaks and feasts.
- **"Do not take that row yet" is the real difficulty,** not a long solution. A level that is only long is out.

## 2. Parts

A part is one file: `src/levels/part-01.js` to `part-20.js`.

| Part | Levels | Place | New | Returns |
| --- | --- | --- | --- | --- |
| 1 | 1-10 | `floe` | The game itself | |
| 2 | 11-20 | `floe` | Pip helps (11) | |
| 3 | 21-30 | `slide` | Fresh snow (21) | Pip |
| 4 | 31-40 | `slide` | Ice block (31) | Snow, Pip |
| 5 | 41-50 | `slide` | | Pip with snow, block with snow, Pip with block |
| 6 | 51-60 | `crystal` | Frozen (51) | Pip, snow |
| 7 | 61-70 | `crystal` | Front and back (61) | Frozen, snow, Pip once |
| 8 | 71-80 | `crystal` | | Front and back with Pip, frozen, snow or a block |
| 9 | 81-90 | `bay` | Sea elephant (81) | Pip, snow, frozen, front and back |
| 10 | 91-100 | `bay` | Hole (91) | Snow, frozen, block, front and back |
| 11 | 101-110 | `bay` | | Sea elephant with Pip, hole with the ideas before it |
| 12 | 111-120 | `aurora` | Rainbow hat (111) | Snow, frozen, Pip, sea elephant, hole |
| 13 | 121-130 | `aurora` | | Rainbow hat with front and back, sea elephant, hole, snow, block, frozen, Pip |
| 14 | 131-140 | `aurora` | Fish basket (131) | Snow, frozen, Pip, rainbow hat |
| 15 | 141-150 | `aurora` | | Fish basket with a block, snow, the hole, rainbow hat, front and back, Pip with the sea elephant, frozen |
| 16 | 151-160 | `storm` | Two floes (151) | Snow, frozen, Pip, rainbow hat |
| 17 | 161-170 | `storm` | | Two floes with a block or snow; the others in between |
| 18 | 171-180 | `party` | | All of them, two at a time |
| 19 | 181-190 | `party` | | The same; three in the feast |
| 20 | 191-200 | `party` | | Everything, and the big feast at 200 |

A part with a new idea holds nothing else that is new. The table says what returns; which level does what is up to the level package. A possible answer for every level is in [`reference/level-variety/tools/places.mjs`](reference/level-variety/tools/places.mjs).

**Which ideas go together** (measured, [research/best-practices.md](research/best-practices.md) section 6): Pip goes with nearly everything. Frozen makes anything lighter: use it for rest. The hole with Pip leaves three quarters of the positions dead: only in parts 18 to 20. Front and back add little to a block or the basket. Two floes with a second idea are rare: let the program change a near miss.

**Ten ideas may be too many for a child of 7.** If the child test says so, drop frozen first. Its levels become levels with the other ideas of that part.

## 3. The ten levels of a part

Part 1 has its own order ([onboarding.md](onboarding.md) section 2).

**Wins** is the share of tries that a simulated player wins who looks one move ahead and never steps back. **Full** is penguins and other things on the spots where one can stand.

| | Role | What it is for | Swaps | Wins | Full | Dead at most | Dots |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Show | The new or returning idea, small and alone. No first swap is wrong | 2-3 | 100% | 40-50% | 20% | 1 |
| 2 | Use | The same idea, the other way round | 2-4 | 75% or more | 45-60% | 45% | 1 |
| 3 | Twist | The idea with something from before | 2-4 | 75% or more | 45-62% | 45% | 2 |
| 4 | Choice | One clear wrong first swap | 3-5 | 50-75% | 45-62% | 60% | 2 |
| 5 | Breather | Rest, with a chain of two or more | 1-3 | 80% or more | 45-75% | 35% | 1 |
| 6, 7, 8 | Think | Three kinds of moments: "not that row yet", walk Pip over, one through the hole, the last three far apart | 3-5 | 40-67%, later 33-55% | 55-72% | 60% | 2 |
| 9 | Peak | The hardest of the ten | 3-6 | 22-45%, later 12-35%; two moves ahead at least 50% | 55-77% | 60% | 3 |
| 10 | Feast | Many penguins, a chain, everybody can do it | 2-5 | 60% or more | 65-77% | 45% | 1 |

The ranges of the thinking places and the peak move evenly from part 2 to part 20. A level that falls just outside may stay when its sentence is good and the report says so, but never outside *dead*. Such a level says why in `outside`, and the check then lets it through. Just outside is one swap, or five points of *wins* or *full*.

## 4. When a level is good enough

`npm run levels check` refuses a level unless it meets rules 1 to 11 below. Rule 12 is measured by `npm run clip`. The check also refuses data that does not fit its place (place, role, dots) and an idea before the part that brings it. A part file exports its ten levels as `LEVELS`.

1. **It stands still at the start:** no row of three.
2. **Its plan wins** and is a shortest way. A plan names Pip's side only when it has to be that side.
3. **Every idea in it counts.** Without it the level cannot be won or goes another way: another number of swaps, other good first swaps, or the floe leans differently. In the easy places it is enough for the rainbow hat that it dives with two equal hats at once.
4. **Pip has to walk** at least once in every *choice*, *think* and *peak* with Pip.
5. **It is in the range of its role** (section 3).
6. **At most 60% of its positions are dead,** and less in the easy places.
7. **The hole has exactly one penguin too many.** In every other level each hat fits in rows of three, with the rainbow hat counted.
8. **It is not too alike.** At most seven of the ten features of [research/level-variety.md](research/level-variety.md) section 3 in common with any other level, and never 80% of the same picture, mirrored and with other hats too.
9. **No two levels in a row** with the same size and the same number of hats.
10. **It fits.** 4 x 3 to 5 x 5 spots, 3 x 5 and 4 x 5 upright, 6 x 3 to 6 x 5 only wide or with two floes. A bite only at a corner. At most 19 penguins, and two spots more in the lane than penguins.
11. **At most two ideas,** three only in the feast of parts 19 and 20.
12. **Nobody passes through anybody:** the gap test of [architecture.md](architecture.md) section 2, along the plan and in random play.

**Part 1** keeps the approved levels as they are: rules 5, 8 and 9 do not count there. Levels 3 and 4 share eight features, and that is known.

**Somebody looks at every level,** in the picture of `npm run levels show 37` and in the game:
- Is there a shape or a joke, or only a heap of hats?
- Can you say in one sentence what is special? That sentence is the comment above the level. If a level nearby has the same one, take another board.
- Lay the start pictures of ten levels side by side. Would a child see ten different ones?

**Draw first, search second.** [`reference/level-variety/`](reference/level-variety/README.md) holds 200 drafts for these places. A program chose them. They meet the ranges of *wins* and swaps, many miss the range of *full* or rule 3 ([research/level-variety.md](research/level-variety.md) section 7), they look like loose heaps, and in the two earlier games nearly every such draft was made again. What works: think of a shape and one sentence, draw the floe and where the penguins stand, then let the program deal out the hats: `npm run levels around drawings.mjs`. It keeps the drawing and changes the hats, two at a time, until the check has nothing to say. The file is kept outside the repository and exports `DRAWINGS`, for example `[{ id: 27, rows: ['.?.??', '??.?.'], floor: ['.....', '..~..'], ideas: ['snow'] }]`: the rows of a level, with `?` for a penguin whose hat may be any. `npm run levels find 27` searches from nothing in the same way. Shapes that read from above: a ring round a hole, a cross, a V of flying geese, a smile, a queue at the block, a waiting couple with an elephant between them, a chessboard, a snow path, a stair, one lonely hat in a corner.

**A level in the sketch and in `EXAMPLES` is not a first level.** The examples of [`reference/rules/levels.mjs`](reference/rules/levels.mjs) show an idea; most have a wrong first swap.

## 5. Going live

- **In order, without a gap.** `src/levels/index.js` holds only parts that are complete and whose ideas are in the game. The map shows only those parts.
- **A level number never changes its level** once it is online. One exception: on 2026-12-25 the rule of the leaning floe changed ([design.md](design.md) section 3), and 157 boards changed with it, because many could not be solved any more. A save keeps only the numbers of the solved levels, so nothing a child has done is lost.
- While parts were still to come, the card after the last live one said that more was coming. All 200 are live now, so that line is gone: the card after level 200 says the journey is done and offers the map.

## 6. Tests that grow with the levels

- **Every level, on every push, without a browser:** section 4, and the plan played through the real board without a screen.
- **In the browser, on every push:** levels 1 to 10, and from every other part *show*, *peak* and *feast*, by swiping the plan with a real pointer. One file per place, shared out over the runners.
- **In the browser, all of them:** by hand, and before a new place goes live.
