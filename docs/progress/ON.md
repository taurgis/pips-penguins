# ON First levels and the coach

Status: done.

## What there is

- `src/levels/part-01.js`: levels 1 to 10, the approved ones of the sketch, unchanged.
- `src/ui/play/coach*.js`: the coach. `coach.js` decides when, `coach-words.js` which words (`coach-messages.js`, Dutch and English), `coach-visit.js` what is kept of a visit, `coach-hand.js` the hand of level 1, `coach-watch.js` sees a finger on the glass.
- `src/ui/play/ideas/index.js`: the form in which a later idea adds its words (`CoachIdea`, also in architecture.md section 3). The list is empty.
- `src/render/scene/teach.js`: the hand. It needed hardly anything.

The game still opens the three stand-in levels: `src/levels/index.js` is D1's.

## Done when

| Line | How it was checked |
| --- | --- |
| `npm run levels check` passes for part 1 | 10 of 10. `npm run clip` passes too |
| Every line of onboarding.md section 6 has a test | `tests/levels/part-01.test.js` (levels 1, 2, 3, 4, 7 and all ten), `tests/ui/play/coach-levels.test.js` (words: at most twelve, no "fout", "wrong", "bijna", "almost") |
| Every row of section 4 has a test | `tests/ui/play/coach.test.js`, in the real game screen and play screen with a stand-in board |
| A child that succeeds hears less, a child that wanders gets the next step | the same file: known ideas are silent; the same position a third time, five walks twice, three swaps without a row |
| Step 3 never comes unasked | the same file, after ten minutes of silence and after going round. **One gap until D1, see below** |
| Levels 1 to 4 can be understood with sound off and nothing read | looked at in Chromium at 375x667 and 1024x768, the ten levels built in for the occasion, sound off. See below |

**Levels 1 to 4 from the picture.** 1: a hand swipes from the penguin down to the empty spot, again and again, and comes back after a tap on nothing. 2: the child knows the swipe; any swap that counts wins, and the chain happens by itself. After three swaps that make no row, or eight seconds after one, green rings show who can jump together. 3: every dive answers with the floe coming up on that side and everybody sliding away; no position is dead. 4: a lost position lights Step back up, with a hand on it the first time, and Pip shakes his head.

One thing the pictures do not solve: a child that reads nothing and never touches level 2 or 3 gets no sign, because before the first swipe Pip only says his line again (onboarding.md section 4).

## Choices where the document left room

- **A swap that makes no row is a swipe too.** After one, silence brings help and not only the line again. Onboarding.md says so now.
- **A level counts for the idea of its own lesson only.** `row`, `middle` and `party` have one level each, so they stay fresh: "that makes no row of three" keeps being said. Onboarding.md says so now.
- **Pip makes one remark for a swap:** about the rows first, else about a floe that stayed level, else about the leaning.
- **Words for the three steps of help** were not written down yet; they are in onboarding.md section 2 now, and so is the line for five rows or more.

## Lessons

- *Show first, then say:* remarks come when the picture of a swap has come to rest, and the hand of level 1 comes without words being needed.
- *Help a step at a time:* each step is one call to the session. Help that comes by itself stops at step 2.
- *The hand and the rings come back after a tap on nothing:* the hand after 1.5 seconds (tested). The rings of help are not taken away by a tap.

## Not checked

- A child, a real phone or tablet, Safari, iOS 15.
- Sound by ear, and reading aloud.
- How eight seconds feels to a child of 7 who is thinking.

## Changes needed in files of others

- **D1, must:** a tap on Pip has to call `ui.askPip()` instead of `help()` (U1 asked this too). As `app/game.js` is now, such a tap moves the help of the session on without the coach knowing: Pip says nothing, and after two taps the next help that comes by itself can play the swap.
- **D1:** `src/levels/index.js` takes `LEVELS` of `part-01.js`, and `stub.js` goes.
- **D1, small:** help that comes by itself runs through `help()`, which puts down a penguin that was picked by a tap. Keeping the pick would be kinder.
- **TR:** `src/ui/play/coach-messages.js` is added to `COME_LATER` in `tests/i18n/i18n.test.js` (ON did that, one line); take it out with the others.
- **I1 to I5:** one file in `ui/play/ideas/` and one line in its `index.js`. The words for what cannot be moved (frozen, sea elephant, basket, block, hole) are each idea's `refused`; until then Pip says nothing then. Dutch lines: onboarding.md section 5.

## For the other Pip games

A finger on the glass is not silence, and the game need not tell the coach: it can listen to the page itself.
