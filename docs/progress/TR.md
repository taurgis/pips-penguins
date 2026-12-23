# TR: Sixteen languages

**Status: done.** Every text of the game is there in nl, fr, de, en, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja and ko: the start screen and map, the play screen and its cards, Pip's lines, the ten ideas, and the island with its guests and treasures. The settings, the questions over the start screen, the shared texts and the loading error already had all sixteen.

## Done when

| Line | How it was checked |
| --- | --- |
| From now on a test refuses a missing or extra key in any language | `tests/i18n/i18n.test.js` covers every `messages.js` under `src/ui/` and the words of every idea. It also refuses other `{names}` than the English text fills in |
| Screenshots of play, solved and settings in German, Arabic, Hindi, Korean and Japanese at 320x568 and 375x667 without cut-off text or broken words | Looked at, not in the repository |

Beyond that, a script opened the built game in Chromium in all sixteen languages at 320x568, 375x667, 667x375 and 1024x768 and looked for text that is off the screen, outside its button, cut, or broken inside a word (Chinese and Japanese break anywhere and were not checked for that). It opened the start screen, map, island, settings, the question for grown-ups, the five parts of their corner, the first level of each idea, the cards after a level, a part, the last level and a treasure, and the three rest cards. A second script put every line of Pip into his bubble and onto a card at 320, 375 and 667 px wide.

## Changed beside new texts

| What | Why |
| --- | --- |
| "More is coming" is gone, with `more` in what the play screen is told about a solved level (`contracts/screens.js`, `app/ending.js`, `ui/play/`) | All 200 levels are live, so it could not show any more |
| The Again button under the board is as wide as its word (`ui/play/play.css`) | "Recommencer" stuck out of it at 320 and 375 px |
| German "no row" line reworded, a space added in the Japanese line for Pip walking over | Too wide for Pip's bubble on a phone on its side |
| Russian calls the gentoo "Папуанский пингвин" | The longer name was cut in two on the narrow card of a phone on its side |
| The test of the lines' length counts every language | It only counted Dutch and English |

The wishes of A0 for a Japanese card title and a wider Russian button had been met by U1; both were seen again with the new texts.

## Words

The word list, the guests' names per language and where each was not found are in [research/translations.md](../research/translations.md).

## The lessons

- **Korean words were cut in half:** the `!important` rule came with the copy; no Korean word broke on any screen.
- **Words cut off at 320 px and on a phone on its side:** every card was looked at in all languages at both; what was found is in the table above.

## What was not checked

- **No native speaker has read any of the fourteen new languages** (de, fr, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko).
- No real phone, tablet or Safari. The fonts for Cyrillic, Arabic, Hindi and East Asian text differ by device, so lines may wrap elsewhere than here. Headless Chromium does not hyphenate.
- Read-aloud was not listened to in any language.
- The question after a crash, the card after a grown-up added time, the install and update screens and the pages for backup of a full save were held by the tests of their keys, or looked at empty.

## For the files of others

- **Z1:** the page's description, the manifest and the "needs JavaScript" line are in English only, as in the other games.
- **Z1:** on a phone on its side Pip's bubble is about 108 px wide. A new line with a long word has to be looked at there.
- **Z1:** the list in [V3.md](V3.md) still stands, except "More is coming", which is done.

## For the other Pip games

Putting every line of Pip into the bubble and the card by script finds what playing a few levels does not.
