# The rules, tested

| File | |
| --- | --- |
| `rules.mjs` | The exact rules, as they were played in the sketch, with all ten ideas: rows, leaning, sliding, chains, which swaps count, and `study`, which looks at every way to play on |
| `levels.mjs` | Levels 1 to 10, and one small example of each later idea, in the form of `src/contracts.js` |
| `form.mjs` | Translates that form into the numbers of `rules.mjs` |
| `check.mjs` | `node docs/reference/rules/check.mjs` plays all of it and tries the rules one by one. Run it after a change to a level |

The ten examples show an idea at work and some have a wrong first swap. **They are not the first level of their idea:** that one may not go wrong ([level-plan.md](../../level-plan.md) section 3).

`rules.mjs` uses numbers where the contract has names: `1` to `4` are the hats, `11` to `14` the same penguins frozen, `9` the rainbow hat. It does not know who is who: two penguins with the same hat are the same. `src/core/` gives each of them a number, so that the picture can follow them, and otherwise gives the same answers. That is a test of package C1.

Two things differ from the playable sketch. The floe tips to its heavier side since 2026-12-25 (`tipOf`); in the sketch the side they jumped from came up, and the 400 drafts in `../level-variety/data/` were planned with that rule, so their plans are not played any more (their positions are still compared with `src/core/`). And with two floes, Pip only holds the outer side of the floe he stands at. In the sketch he held that side of both. No example has both ideas.
