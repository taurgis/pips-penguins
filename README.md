# Pip's Penguins

Three equal hats in a row, and off they jump! But what does the ice do then?

A 3D puzzle game for children of about 7. Penguins with hats stand on an ice floe. Swap two neighbours so that three equal hats stand side by side, and they dive into the sea. Then the heavier side of the floe sinks, as on a seesaw where standing further out weighs more, and everybody slides to it; with both sides as heavy, the side they jumped from comes up. When all of them are swimming, the level is solved. No luck, no refills, no ads, no tracking, no accounts.

![The start screen, level 11 with a penguin held over its next spot, a level being swum out, Pip's island and the map](docs/pictures/screens.jpg)

**Play it:** <https://taurgis.github.io/pips-penguins/>. It works on a phone, a tablet and a computer, in 16 languages, and offline after the first visit. It can be added to the home screen. What it keeps on your device is on the [privacy page](https://taurgis.github.io/pips-penguins/privacy.html).

**Status:** all 200 levels can be played, from the sunny floe to the penguin party. No child has tried them yet: [docs/playtest.md](docs/playtest.md) says how to start, with the first ten. The texts are there in all sixteen languages; no native speaker has read the translations. What the release check tried, and what it could not try, is in [docs/progress/Z1.md](docs/progress/Z1.md).

| Document | What it answers |
| --- | --- |
| [docs/how-to.md](docs/how-to.md) | Where each kind of change lives and what checks it |
| [docs/plan.md](docs/plan.md) | The work packages, their order, who owns which file and what "done" means |
| [docs/design.md](docs/design.md) | What the game is: rules, ideas, places, animals, Pip, screens |
| [docs/onboarding.md](docs/onboarding.md) | How the first levels teach rows, leaning and order, and when Pip helps |
| [docs/playtest.md](docs/playtest.md) | One page for an adult who tests the first ten levels with a child (Dutch and English) |
| [docs/architecture.md](docs/architecture.md) | How the code is split, the budgets, and the contracts between the parts |
| [docs/level-plan.md](docs/level-plan.md) | 200 levels: what each part brings and when a level is good enough |
| [docs/lessons.md](docs/lessons.md) | What the earlier Pip games taught us, as requirements |
| [docs/research/](docs/research/) | Sources, measurements and what is still unproven |
| [docs/reference/](docs/reference/) | Tested rules, level drafts and the notes on the tunes |

```bash
npm ci
npm run dev                             # the game, on this computer and the local network
npm run verify                          # lint, types, dead code, tests, build, licences
npm run e2e                             # the built game in a real browser
node --import pips-engine/testing/register.mjs --test tests/e2e/every-level.hand.mjs   # every live level in a browser, after a build
npm run images                          # icons, launch pictures, the drawn name and the pictures of the game, from tools/brand/
node docs/reference/rules/check.mjs     # the rules, the first ten levels and 400 drafts
```

## Credits

The 3D models, places, icons and sound effects are made by the game's own code and tools. The tunes of the music themes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. Parts of the code come from [Pip's Starfish](https://github.com/taurgis/pips-starfish), [Pip's Fireflies](https://github.com/taurgis/pips-fireflies), [Pip's Wind-Ups](https://github.com/taurgis/pips-wind-ups) and [Pip's Pocket Forts](https://github.com/taurgis/pips-pocket-forts), by the same author.

## Licence

The code is released under the [MIT License](LICENSE). The name "Pip's Penguins" is not covered by that licence; please give a fork its own name.
