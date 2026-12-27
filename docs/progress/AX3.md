# AX3 The board as buttons

## Status
Done, but not tried on a device with Switch Control or VoiceOver.

A switch, a screen reader and the Tab key can play: a real, named button lies over every spot of the floe, and over Pip where he can walk. The buttons come from `ui/board-buttons` of pips-engine (design.md section 5, architecture.md). A press is a tap there, through the handlers that a finger uses. A child who plays with a finger sees and feels nothing of it.

## "Done when"

| Line | How it was checked |
| --- | --- |
| The first level of every idea is solved with Tab and Enter | `tests/e2e/buttons.e2e.mjs`, on the built game in Chromium |
| Names in 16 languages, no two alike | `tests/ui/play/board-names.test.js` builds the names of every level in every language. No native speaker has read them |
| axe is clean | No WCAG or best-practice finding on a play screen at 375 × 667, 1024 × 768 and 667 × 375, with a penguin picked. Run by hand; it is not a lasting test |
| Focus says only the name | Read out by hand on the same screens: nothing else is announced when the focus moves |
| A finger plays as before | The browser test checks that what lies under a finger on a button is the canvas, and the other browser tests play by finger as before |

## Lessons
The browser tests find buttons on the screen by `data-key`, and the floe's buttons by where their spot is, not by their order.

## Not checked
A real iPad or iPhone, Switch Control, VoiceOver, Voice Control, Safari. A child. A swap cannot be previewed with a button as a finger does by holding halfway. On a phone on its side the buttons are 39 to 47 px, not 48, so that none lies over another.

## For the other games
Nothing new.
