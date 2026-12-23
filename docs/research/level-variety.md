# 200 drafts, and how alike they are

Made and measured on 2026-12-23, after the game plan was approved and before any level was chosen. Tools and data: [`../reference/level-variety/`](../reference/level-variety/README.md). A "player" is a simulated one. No child has played any of this.

The question came from [best-practices.md](best-practices.md) section 9: nothing is refilled here, so do 200 levels stay different, or do they become the same puzzle with other hats?

## 1. In short

1. **With the ten ideas 200 levels differ enough on paper. Without them they do not.** The nearest other level shares on average 5.3 of ten features with the ideas and 7.1 without.
2. **Every place could be filled,** also the 190 after the first ten, within the ranges of [level-plan.md](../level-plan.md).
3. **By eye the drafts are heaps.** They meet every rule and show no shape or joke. The three earlier games had the same outcome. So: draw first, search second.
4. **In more than half of the drafts with Pip he never has to walk.** An idea that only stands there is not worth its place. The check now asks for it.
5. **Thinking levels hardly get harder over 200 levels.** That is what the plan wants: ideas bring the change, not length.

## 2. How the drafts were made

For each of the 200 places a recipe: its ideas (one or two, three only in two feasts), its role in the set of ten, and the ranges for that role. A program made random boards for each place and kept those that fit and in which every idea counts. Where chance found too few (two floes, the rainbow hat with a second idea, peaks with Pip), it changed a near miss one step at a time: **exchange two spots, keep the change when the board comes nearer to its range.** That found all of them within seconds, where chance gave one solvable board in 200 or fewer.

From up to 60 candidates for each place it chose the set that is least alike. Levels 1 to 10 are the approved ones.

## 3. How alike they are

Ten features: the ideas, the size, the shape of the floe, the number of hats, the number of penguins, the length of the shortest way, the longest chain, the way the floe leans in the first three steps, how many first swaps are good, and rows across or in depth.

| Shared with the nearest other level | With the ideas | Without any idea |
| --- | --- | --- |
| 4 of 10 | 3 levels | 0 |
| 5 | 132 | 1 |
| 6 | 60 | 8 |
| 7 | 3 | 157 |
| 8 | **2** | **34** |
| Average | 5.3 | 7.1 |

- The two levels that share 8 are **3 and 4 of the approved first ten**. Both are 4 x 4 with eight or nine penguins and three hats. They teach something different (what the floe does, and that the order counts), so they stay. If the child test shows that 4 bores, change 4.
- No two drafts have a picture that is 80% the same, mirrored and with other hats too.
- 50 combinations of ideas, ten sizes.
- **An honest remark.** Two of the ten features are filled by the ideas themselves. Without those two it is 5.2 of 8 with the ideas against 5.9 of 8 without. So the ideas help most by looking different and asking something different, and less by changing length, leaning or chains.

## 4. How hard they are

The simulated player looks one move ahead and never steps back. The share is how often that wins.

| | Easy places | Thinking places | Peaks |
| --- | --- | --- | --- |
| Wins at the first try | 96 to 100% | 49 to 56% | 28 to 35% |
| Positions that are dead | 15 to 19% | 45 to 53% | 50 to 55% |
| Swaps | 2.1 | 3.3 to 3.8 | 3.6 to 4.2 |

These hold for each block of 50 levels, with no clear rise. **A child will feel a rise mainly because ideas are combined.** Whether that is enough has to come from play.

Solving costs nothing: the largest draft has 119 positions, the largest number of penguins is 19 (with one too many for the hole). On this board the program looks at everything in a few milliseconds. The two earlier games needed a tenth of a second and more.

## 5. What follows for the levels

| Finding | Rule |
| --- | --- |
| 30 of the 54 drafts with Pip can be won without him walking | From the first *choice* level with Pip on, he has to walk at least once |
| Easy levels with the rainbow hat have no wrong place for it | In easy places it is enough that the idea is seen to happen |
| With two floes Pip held the same side of both, which no child can see | Pip only holds the outer side of the floe he stands at. Corrected in [`rules.mjs`](../reference/rules/rules.mjs). No level that was played before is affected |
| Neighbours with the same size and number of hats: only 4, 8 and 9 | From part 2 on this is refused |
| Random boards look like heaps | A shape and one sentence first ([level-plan.md](../level-plan.md) section 4) |

## 6. Not proven

- That a child sees these differences. Ten features on paper are not a feeling.
- That finished levels, drawn by hand, stay as different as these. `npm run levels check` compares every pair, but somebody has to look at each sheet too.
- Whether ten ideas are too many.

## 7. What the level check found later

Added when `npm run levels check` was built. The check applies the rules of [level-plan.md](../level-plan.md) as written, which is stricter than the program that chose the drafts. `npm run levels show 31-40 --draft` shows them. It faults 93 of the 200 drafts, some for more than one thing.

| Fault | Drafts of 200 |
| --- | --- |
| Outside the range of *full* (the program rounded the penguins to threes). Every fault of role is this one; 14 of them miss by five points or less | 57 |
| An idea does not count (rule 3): rainbow 20, frozen 9, Pip 7, snow 3, block 2, front and back, elephant and basket 1 each | 41 |
| Pip does not have to walk | 14 |
| Too alike, or a role that does not fit its place | 2 |

The rainbow hat is the hardest idea to make count: in most drafts an ordinary hat in its place gives the same level. A draft stays a starting point for a drawing, never a level.

