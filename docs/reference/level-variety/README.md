# Tools and drafts behind the level research

The outcome: [`docs/research/level-variety.md`](../../research/level-variety.md), [`docs/research/best-practices.md`](../../research/best-practices.md) and [`docs/level-plan.md`](../../level-plan.md). Nothing here is part of the game. It is what package T1 (level tools) and the level packages start from.

| File | |
| --- | --- |
| `data/levels200.json` | The 200 drafts in the form of `src/contracts.js`, **chosen by a program and not by eye**. `numbers`: what the simulated player does (`sees1`, `sees2`: share won at the first try, looking one and two moves ahead), share of dead positions, longest chain, extra moves, and how the floe leans |
| `data/plain200.json` | The control: the same places filled without any idea |
| `data/ideas.txt`, `data/pairs.txt` | What one idea, or a pair, does to random boards |
| `tools/places.mjs` | The 200 places: ideas, role and ranges |
| `tools/gen.mjs` | A random board for a place, everything that can be measured about it, whether each idea counts (`counts`), how far it is from its range (`off`) and one small change (`nudge`) |
| `tools/pool.mjs`, `climb.mjs` | Candidates by chance, and by changing a near miss step by step |
| `tools/choose.mjs` | The ten features, how alike two pictures are, and the choice |
| `tools/sheet.mjs`, `pipwalk.mjs` | Drafts on one sheet as SVG; which can be won without Pip walking |
| `tools/{ideas,pairs,thumb,turns}.mjs` | The measurements of best-practices.md sections 5 and 6 |

They write their results into the folder you run them in, so work outside the repository:

```bash
mkdir /tmp/drafts && cd /tmp/drafts; T=<repository>/docs/reference/level-variety/tools
for k in 0 1 2 3; do node $T/pool.mjs $k 4 8 & done; wait     # 190 places, 8 seconds each, four at a time
for k in 0 1 2 3; do node $T/climb.mjs $k 4 40 & done; wait   # the places that stayed empty
node $T/choose.mjs && node $T/sheet.mjs 11 50 sheet.svg
```

They work with the numbers of [`../rules/rules.mjs`](../rules/README.md): `split` is the first column of the second floe, `see[1]` is `sees1`. `../rules/form.mjs` translates a level into them.
