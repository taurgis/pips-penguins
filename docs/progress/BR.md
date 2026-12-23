# BR: Name, icon and first picture

**Status: waiting for the owner's choice of icon.** Everything else is done, with the recommended icon in place.

The owner was shown three icons: a penguin standing on Pip's head on yellow (A), Pip cheek to cheek with a penguin on ice blue (B, recommended), and Pip in a penguin's bobble hat on raspberry (C). B is in the game. The same drawing is on the loading screen, the error screens and the map.

The name is "PIP'S PENGUINS" drawn as outlines, with a penguin for the I and the yellow line of the other games under it. The penguin is that of the board in her red bobble hat. Everything is in `tools/brand/` and `npm run images` draws it. The method is that of `tools/brand/` in Pip's Starfish, branch `main`, commit `7e6a4e3`.

## Done when

| Line | How it was checked |
| --- | --- |
| The icon is clear at 48 px and in a round cut | All three looked at, at 48 px and as the maskable icon cut to a circle. In B both faces and the red hat still read |
| It cannot be mistaken for that of another Pip game | Beside the icons of the four other games: no other has ice blue or two faces side by side |
| Launch pictures for iOS | 48 pictures of the loading screen, for 24 screen sizes upright and on their side, linked in `index.html`. They are not stored for offline play |
| All pictures come out of one command | `npm run images`: five icons, `favicon.svg`, the launch pictures and the drawings and links in `index.html`. `tests/brand/art.test.js` fails when `index.html` no longer matches |

Screenshots of the start screen at 375x667, 320x568, 667x375, 768x1024 and 1024x768 (Dutch), of the map at 375x667 and of the loading screen at 375x667 and 667x375 were looked at, and the name on the skies of the other places on a page of its own. `npm run e2e` is green. `npm run verify` is green; in one run "a look of 4 ms takes under 8 ms" (C1) measured 8.2 ms on a busy machine and passed twice on its own.

## Lessons

No line in `docs/lessons.md` names BR. Of the general ones: the drawings are kept in one place with a test, nothing measured or photographed is in the repository, and what was not checked is said below.

## Not checked

- No real iPhone, iPad or Safari: installing, the icon on a home screen and the launch pictures.
- Android: the maskable icon on a real launcher.
- Whether a child reads the penguin as an I.
- A copy that is already installed may keep the old icon; on iOS probably until the game is added again.

## Changes in files of other packages

The name on the screens needed `src/ui/base/brand.{js,css}` and `src/ui/home/{start.js,home.css}`. `tests/brand/` is new, and the README names `npm run images`.

## For the other Pip games

Nothing new: they have this already.
