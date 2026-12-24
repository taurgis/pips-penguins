# Build plan

Each package below is one thread and can be built from this repository alone. While the game was made, nobody opened a pull request: every thread pushed to `develop`. Since the game is finished, changes go to `main` by pull request, as [`CLAUDE.md`](../CLAUDE.md) says; this plan is the record of the build.

**The aim.** Levels 1 to 10 come online early, so that an owner can try them with a child while everybody builds on. All 200 levels follow without waiting for that test. What the test shows is worked in afterwards.

**What is different from Pip's Starfish.** The rules of all ten ideas are there from the first version, so an idea package only makes what you see, hear and read. Swimming is a package of its own, because nobody may pass through anybody. Pip moves well from the start: he comes with the copy.

The release check (Z1) removed the first sketch (`reference/prototype/`) and the copy of the tunes in `reference/music/`, which the packages below name. Both are in the git history.

## 1. Order

```mermaid
flowchart LR
  A0[A0 Foundation] --> G1[G1 Floe, sea] & F1[F1 Penguins] & SW[SW Swimming] & U1[U1 Play screen] & H1[H1 Start, map] & S1[S1 Save, settings]
  C1[C1 Rules] --> T1[T1 Level tools]
  A0 --> T1
  C1 & G1 & F1 & SW --> B1[B1 Board]
  T1 & U1 & B1 --> ON[ON First levels, coach]
  A2[A2 Sound] --> D1
  H1 & S1 & ON --> D1[D1 Playable 1-10]
  D1 --> Test{{Child test}}
  B1 & ON --> I1[I1 Pip helps]
  I1 --> I[I2-I5 Ideas]
  G1 --> G[G2-G4 Places]
  F1 --> K[K1-K3 Guests]
  I & T1 --> L[L1-L7 Levels 11-200]
  D1 & K --> R1[R1 Colony]
  D1 & L & G --> V[V1-V3 Go live]
  V & R1 --> TR[TR Languages] --> Z1[Z1 Release check]
```

A package can start when what it needs is done. "Done" means that `docs/progress/XX.md` on `develop` says `Status: done` and the checks on `develop` are green. The waves are only a way to read it; nobody waits for a whole wave.

| Wave | Packages that can run at the same time | Need |
| --- | --- | --- |
| **1** | **A0, C1, A2** | Nothing. C1 and A2 push after A0's first push (see A0) |
| 2 | G1, F1, U1, H1, S1 | A0 |
| | SW | A0 and C1's first push |
| | T1 | A0, C1 |
| 3 | B1 | C1, G1, F1, SW |
| | ON | C1, T1, U1, and B1's first push |
| | G2, G3, G4 | G1 |
| | K1, K2, K3 | F1 |
| 4 | D1 | A2, B1, H1, ON, S1 |
| | I1 | B1, ON, T1 |
| 5 | Child test (people) | D1 |
| | I2, I3, I4, I5 | I1 |
| | L1 | I1 |
| | BR | D1 |
| | R1 | D1, K1 |
| 6 | L2 to L7 | T1, ON and the ideas of their parts (section 5). L7 last |
| 7 | V1, then V2, then V3 | V1: D1, G2, L1, L2. V2: V1, G2, G3, L3, L4. V3: V2, G3, G4, L5, L6, L7 |
| 8 | TR | R1, K2, K3, V3 |
| 9 | Z1, then X1 and the move to `main` | Everything. X1 needs the owner |

**The shortest way to a playable game:** A0 and C1, then G1, F1, SW, T1 and U1, then B1, then ON and D1. When threads are scarce, these go first, with A2, H1 and S1 beside them.

### Shared files
Most files have one owner for good: the package that lists them. These few change hands, one owner at a time and in this order. Anyone else writes the wish in the report, and the next owner reads all reports first.

| File | Owners, in order |
| --- | --- |
| `package.json`, lock file, `vite.config.js`, workflow, lint settings | A0, D1, BR, TR, Z1. SW may add the script `clip` |
| `src/main.js`, `index.html` | A0, D1, R1, BR, Z1 |
| `src/contracts.js`, `src/contracts/` | A0, D1, R1, Z1. Everybody may add an **optional** field or fill in the type of their own module, in a small commit of its own that names the packages it affects |
| `src/app/` | A0, D1, R1, V1, V2, V3, Z1. `state.js`, `merge-saves.js`, `preferences.js`, `play-time.js`: S1 first, then D1 and R1 |
| `src/levels/index.js`, `tests/e2e/` | A0, D1, V1, V2, V3, Z1 |
| `src/shared/floe.js`, `src/shared/lane.js` | SW. A0 makes a first version of `floe.js` |
| `src/shared/guests.js` | A0 with all names; K1 to K3 correct their own |
| Every `index.js` in a folder `ideas/`, and those of `render/places/` and `render/guests/` | Everybody adds only their own lines. After a rebase, keep all lines |
| `docs/` except `progress/` | Everybody corrects the lines that their change makes untrue |

**Text to start a package with:**

> Build package **XX** of Pip's Penguins in the repository `taurgis/pips-penguins`. Check out the branch `develop`; `main` does not hold the plan. Read `CLAUDE.md` first, then package XX in `docs/plan.md`, the sections it names, the lines for XX in `docs/lessons.md`, and the reports in `docs/progress/` of the packages it needs. Work only in the files that package owns. Do not open a pull request: push to `develop` with the steps in `CLAUDE.md`. End your commit messages with the `Co-Authored-By:` line and nothing after it: no `Claude-Session:` line. When your change makes a line in `docs/` untrue, correct it in the same push. Finish with your report in `docs/progress/XX.md`, which goes through the "Done when" list.

## 2. Foundation (wave 1)

Every package also owns the tests of its files, in `tests/<same folder>/`, and the messages and CSS of its screens. New texts are written in Dutch and English; TR adds the other fourteen languages. Copied texts keep the languages they have.

### A0 Foundation
**Goal.** Starfish' app without Starfish in it: it builds, tests, deploys and starts, two levels can be played, and every module exists, real or as a stub.
**Files.** Everything at the top of the repository, `.github/`, `.githooks/`, `tools/` (first version), `public/`, `src/main.js`, `src/contracts.js`, `src/contracts/`, `src/app/`, `src/i18n/`, `src/shared/`, `src/ui/base/`, `src/render/engine/`, `src/render/pip/`, `tests/{tooling,helpers}/`, and a stub in every other folder.
**Read.** [architecture.md](architecture.md), all of it.
**Build.**
1. **First push, as soon as possible:** the settings, scripts, lint, hook, workflow and tests from Starfish, with the names changed and `src/` nearly empty, so that C1 and A2 can push. Say in the commit message `A0: first push, C1 and A2 can push`.
2. The copies of architecture.md section 6, then take out what belongs to Starfish: its core, levels, pieces, animals, sea, pool, coach texts, icons and colours. Save key, manifest, page title, base path, colours of the loading screen.
3. **The three repairs from Fireflies and Wind-Ups** of architecture.md section 6, with their tests, before anything is built on them.
4. `app/game.js` and `ui/play/coach.js` are at the limit of 400 lines: split them while copying.
5. `src/shared/campaign.js`: the parts and places of [level-plan.md](level-plan.md) section 2, and the rule for open levels of design.md section 9 (eight of ten; levels 1 to 4 one at a time). `src/shared/guests.js`: every name and its part.
6. A stub for every module in the table of architecture.md section 2 that meets its interface. The stub board draws boxes with letters. **Levels 1 and 3 can be played through it,** by swiping and by two taps, and an idea has a plain stand-in.
7. **`src/app/game.js` wired for real:** pick, hold, peek, let go, play, finish on a new tap, hopeless, help, walk, step back, again, solved, next, another level, Home and back. With unit tests on stubs. What comes later only takes the place of a stub.
8. The tests for the import rules, the 400-line limit, buttons under 44 px, "only the store touches `localStorage`", and that no name of Starfish is left in `src/`, `public/` or `index.html`. Do not forbid words that this game uses itself.
9. README, licence and `THIRD_PARTY_NOTICES.txt` true at the first deploy.

**Done when.** `npm run verify` passes on a clean clone and on GitHub, also while Pages is not switched on. The two stub levels can be won in a browser at 375x667, with a browser test. The app starts without errors with the network off after one visit. `npm run deadcode` finds nothing of the old game. The report names the commits that were copied, and lists what in them was still open.

### C1 Rules, thinking and help
**Goal.** The complete game without a picture, with all ten ideas.
**Files.** `src/core/`.
**Read.** design.md sections 3 to 5 and 8, architecture.md section 2, [`reference/rules/`](reference/rules/README.md).
**Build.**
1. `board.js`, `rows.js`, `tip.js`, `slide.js` and `rules.js` from the reference, split so that it can be read. The answer to a swap is the `Turn` of the contract, with who is who. **First push: this,** so that SW and T1 can start. Say so in the commit message.
2. `peek` and `why`, for the finger that holds. `held`: why a floe stays level.
3. `solver.js`, which works in small pieces of time and goes on where it stopped, with what the level tools ask of it (`wins`, `dead`).
4. `session.js`: play, refuse, walk, undo without limit, again that can be undone, `look`, `hopeless`, `because`.
5. `help.js`: three steps, always from a shortest way. Pip walks for it only when it cannot be done from where he stands. Is it hopeless, then `back`.
6. `feats.js`: the eight clever moments of design.md section 8.

**Done when.** For 5,000 random boards, with every idea and every pair of ideas, every position gives the same answer as `reference/rules/rules.mjs`: which swaps count, who dives, how each floe leans, who slides where, and whether it can still be won. All plans in `levels.mjs` and in both files of drafts win and are shortest. Nobody is ever on two spots, and nobody is lost: on the floe or in the sea, after every link. Undo returns to the exact earlier state in 1,000 random games, Pip's side included. `look(4)` never takes more than 8 ms on the build machine. Following help from any position that is not hopeless wins.

### A2 Sound
**Goal.** Everything you hear.
**Files.** `src/audio/`, `tools/sound-levels.mjs`, `tools/sounds.html`.
**Read.** design.md section 10, [`reference/music/`](reference/music/README.md), the lines on sound in lessons.md, and those of Starfish and Fireflies.
**Build.** The engine, Pip's voice, the reader and the watch over the context from Starfish, with the reverb of Fireflies that is made in small steps. The eight approved tunes as they are, with a real `themeForScene`. An effect for every `SoundName` except those of ideas: a row in a chain sounds one step of the scale higher each time, a splash grows with the size of the group, a slide hisses along the ice and ends in a soft bump, a level floe hums. `stuck` never sounds like a punishment. Seam `src/audio/ideas/`.
**Done when.** Every sound has a test for length and peak. `sound-levels.mjs` puts music between -21 and -25 LUFS (`bay` may be 0.1 above it: the tunes stay as approved) and every effect within its target. The song test passes for eight themes, and notes stay under 6 MB per theme. Five rows in a chain in every theme never clash with the tune. No audio exists before the first tap, and none while muted. `tools/sounds.html` plays everything, so that **the owner can judge the effects by ear**.

## 3. Parts (wave 2)

### T1 Level tools
**Needs.** A0, C1. **Files.** `tools/levels.mjs`, `tools/levels/`, `tests/tools/`, `tests/levels/`.
**Read.** level-plan.md, [research/level-variety.md](research/level-variety.md), [`reference/level-variety/`](reference/level-variety/README.md).
**Build.** From the level tools of Starfish, over the rules of `src/core/`, with all ten ideas from the start. `npm run levels check` with the rules of level-plan.md section 4 and the exceptions for part 1, for every `part-NN.js` in the folder, also when it is not live yet. `show 37` writes a picture (SVG, outside the repository) with each step of the plan. `show 31-40` puts a part on one sheet, `--draft` shows the drafts, `--bare` hides numbers and plan. `draft 37` prints a draft in the form of the contract. **`around <file>`**: takes a floe drawn by hand, with letters where a hat is decided and `?` where any may come, and deals out the hats; it exchanges two of them at a time and keeps a change when the check has less to complain about. It says after a minute what it could not meet. `find 37 --count 20` searches from nothing in the same way. What belongs to one idea in `tools/levels/ideas/<idea>.js`. Same seed, same answer.
**Done when.** `check` accepts levels 1 to 10 of the reference and refuses one made-up bad level for each rule. The simulated player gets the numbers of [`reference/rules/check.mjs`](reference/rules/check.mjs) exactly. A check of 200 levels takes under a minute without the gap test. `around` and `find` fill a *show*, a *think* and a *peak* place for each idea within a minute each, two floes and the rainbow hat with a second idea included.

### G1 Place kit, sea and sunny floe
**Needs.** A0. **Files.** `src/render/places/{kit,shapes,anchors,index,floe}.js`, `src/render/water/`, `tools/places.html`.
**Read.** design.md sections 6 and 10, architecture.md section 5, `reference/prototype/scenes.js`, [the picture of the first sketch](pictures/hold.jpg).
**Build.** The kit: the ice of one level in every size and shape (bites, two floes, a darker middle column, or both middles) with an edge of its own for each place, one object for each floe so that it can lean, light round marks on the spots; the small floes for Pip; scenery that keeps out of the lane; the sky and its light. The sunny floe, with other floes that drift by. The sea: one sheet that hides what is below, a surface that moves a little, foam along the ice, rings where somebody comes down, shadows of who is under.
**Done when.** Place and sea stay within their calls and triangles in all three qualities, with a test, and never more than the see-through sheets of architecture.md section 5. A test for the place finds nothing in the lane. A floe leans without a hole between ice and water. In grey the middle column, a spot, snow, a block and a hole can be told apart (stand-ins for the last three). Everything is freed after ten changes of place, with a test. No step of `steps` over 50 ms at six times slower. Screenshots at both sizes.

### F1 Penguins and signs
**Needs.** A0. **Files.** `src/render/figures/` except files of ideas, `tools/gallery.html`.
**Read.** design.md sections 7 and 10, architecture.md section 5, `Penguins` and `Pose` in the contract, `reference/prototype/models.js`.
**Build.** One drawing for all penguins, or one for each hat, with a few numbers for each: standing and looking about, lifted, lying on the belly head first, diving, swimming, leaping, getting up. Flippers and feet move as they do on a real penguin: look it up first, and write it in the report with a source. Hats and scarves in four kinds and the rainbow hat as one more, with three levels of detail. The rings, the hand that swipes, the signs of help.
**Done when.** A test counts calls and triangles for 19 penguins and stays in budget in all three qualities. Placing all of them takes under 1 ms on the build machine, with no new geometry. In the gallery at the size of a 320 px wide phone the four hats can be told apart in grey, standing, lying and swimming. A pose goes into any other without a jump. In calm motion only a breath is left. Screenshots.

### SW Swimming and sliding without touching
**Goal.** Nobody ever passes through anybody. The owner asked for it, and it is measured.
**Needs.** A0, C1's first push. **Files.** `src/shared/{floe,lane}.js`, `src/render/swim/`, `tools/clip.mjs`, `tools/clip/`, `tests/render/swim/`.
**Read.** design.md section 7, architecture.md section 2 ("Nobody passes through anybody"), `reference/prototype/`: the numbers in its README, `clip.mjs`, and `swim`, `dive` and `slide` in `game.js`.
**Build.** All of it numbers, without Three.js, so that it runs without a screen.
1. `floe.js` and `lane.js` for every size of floe, one or two, with Pip in front or on both sides.
2. Who dives when and lands where, who ducks, which place they take, and how they climb back at a step back. A finger may end everything at any moment.
3. The slides of one link: who starts when, how fast, and when a hat is tucked in, so that nobody touches. A swap over an empty spot and over somebody else.
4. **The gap test** as in architecture.md. The balls of a figure come from the shapes of F1 when those are there, and until then from the sketch. Give it a list of what was closest, with the level, the moment and a picture of numbers, because others will have to use it.

**Done when.** Everything of the list in architecture.md stays above 0 for the twenty levels of the reference and for fifty drafts of every size, in all the ways it names. Two spare places in every lane. The test finds a mistake that was put in on purpose: a swimmer 0.3 to the side, a diver without a duck, a slider that starts too early. The run for one level takes under two seconds. How a dive, a slide and a chain feel is written in seconds in the report: a chain of three is over in about four seconds.

### U1 Play screen
**Needs.** A0. Uses the stub board. **Files.** `src/ui/play/` except `coach*.js` and `ideas/`.
**Read.** design.md sections 5, 8 and 9, architecture.md section 5 ("Fingers", "Board on the screen"), [onboarding.md](onboarding.md) sections 2 and 3.
**Build.** From the play screen of Starfish. A small Again, Step back and the help button with Pip's face in the bottom row, always at the same place. Home, the level, the bubble with read-aloud, the solved card with one large Next and a small second level, the tired card. What the screen does when it is hopeless, and the offer of another level after three times. A button appears when it is first of use; a level that was solved before shows them all.
**Done when.** Tests for every state and button. Screenshots at 375x667, 320x568, 667x375 and 1024x768 in Dutch, with German-length text and in Arabic direction, without cut-off text or words broken in the middle, and with the board at least at the size of architecture.md section 5. In WebKit too when it is there. Left-handed too.

### H1 Start screen, map and stage
**Needs.** A0. **Files.** `src/ui/home/` and `src/render/stage/`, except the colony.
**Read.** design.md sections 8 and 9, the lines on start screen and stage in the lessons of Starfish and Fireflies.
**Build.** From Starfish: start, and the map as one winding way over the ice that shows only parts that are live. One canvas for Pip and up to three guests, with a penguin that swims past now and then, one at a time. The name as text until BR draws it. The button for the colony appears with the first guest or treasure; until R1 it is not there.
**Done when.** A child who cannot read gets from the start to the next level with one tap. A skipped level can be found again on the map. The device's back button works. Nothing, half and everything solved each have a test. Nothing on the map shows what is missing. Pip is there first, then the others, one mesh a frame, and `onSettled` fires. Screenshots at four sizes.

### S1 Save, settings and grown-ups corner
**Needs.** A0. A small one: nearly all of it comes with the copy. **Files.** `src/platform/`, `src/app/{state,merge-saves,preferences,play-time}.js`, `src/ui/settings/`, `src/ui/prompts/`, `tests/e2e/update.e2e.mjs`.
**Read.** architecture.md section 2 ("The save") and section 7.
**Build.** From Starfish, texts included, with the fields of this save. Texts that speak of starfish, the sea map or the pool become texts of this game, in all languages they have.
**Done when.** Damaged, half-written and missing saves load without losing the backup. `storageWorks()` tells the truth with and without a save. Two tabs keep both their progress. A save of the four other Pip games is never read, changed or removed, with a test. No request leaves the app before consent, and without an address the switch for crash reports is hidden. A browser test plays through a real update. Every setting works at once and survives a reload.

## 4. The first ten levels (waves 3 and 4)

### B1 Board and fingers
**Needs.** C1, G1, F1, SW. **Files.** `src/render/scene/` except `teach.js` and `ideas/` (B1 makes both as empty seams), `src/input/`.
**Read.** design.md sections 2, 3, 5, 7 and 10, architecture.md sections 2, 3 and 5, `reference/prototype/game.js` for the feel and the numbers.
**Build.**
1. **First push: a board that loads, holds a penguin and plays a Turn,** with the seams `teach.js` and `ideas/`, so that ON can start. Say so in the commit message.
2. The parts of the table in architecture.md. Every place and time of a dive, a slide and a swimmer comes from `render/swim/`: the board only draws it.
3. **Holding:** a finger lifts, a third of the way shows rings and a floe that leans a little, letting go beyond half plays, going back puts it down. Two taps do the same.
4. **A finger is answered in the same frame,** also while something moves: `finish`, then the tap. The nearest spot within reach, a second finger ignored, a cancelled touch. The keyboard: arrows walk, Enter picks and then an arrow swaps, W lets Pip walk, Escape a step back, with a visible marker.
5. Pip in front of the floe, through `PipFigure` only. He looks at who is picked, at who dives and at the chain.
6. Help in three steps, the shake of what cannot be done, arriving, a step back in which swimmers climb out, the party of swimmers.
7. `prepare`, `ahead` and `rehearse` in steps of at most 50 ms, with `Engine.warm`. `lively` and `stir`.
8. Write the form of an idea on the board (`BoardIdea`) in architecture.md section 3.

**Done when.** A test plays the plans of all reference levels through the board without a screen and compares where everybody is with the state after every link. The same with a finger that lands at a random moment, and with ten random ways. The gap test runs through this board and stays above 0. A broken animation still ends in the right state. In calm motion nothing sways. At six times slower, no step over 50 ms in a tap, a dive, a slide or `ahead`. Within budget in all three qualities with 19 penguins of which 12 swim, measured and written in the report. The size of a step on the four screens of architecture.md section 5. Screenshots of a hold, a dive, a slide and full water.

### ON First levels and the coach
**Goal.** A child understands without reading that three equal hats jump, and that the others slide away from there.
**Needs.** C1, T1, U1, and B1's first push. One package, never split over two threads at the same time.
**Files.** `src/levels/part-01.js`, `src/ui/play/coach*.js`, `src/ui/play/ideas/index.js`, `src/render/scene/teach.js`.
**Read.** [onboarding.md](onboarding.md), all of it. It leads where it differs from design.md or level-plan.md.
**Build.** Levels 1 to 10 from `reference/rules/levels.mjs`. The hand of level 1. The coach of section 4, starting from that of Starfish. Pip's lines of section 2. What he does when it is hopeless. The form in which a later idea adds its words.
**Done when.** `npm run levels check` passes for part 1. Every line of onboarding.md section 6 has a test, and every row of section 4. A child that succeeds hears less, a child that wanders gets the next step, and step 3 never comes unasked. With sound off and nothing read, levels 1 to 4 can still be understood from the picture; the report shows the pictures and says why.

### D1 First playable version
**Goal.** Levels 1 to 10 from start to finish, online, on a real device.
**Needs.** A2, B1, H1, ON, S1. **Files.** `src/main.js`, `src/app/`, `src/levels/index.js`, `index.html`, `package.json`, `tests/e2e/`, `docs/playtest.md`.
**Build.** Take out the last stubs. Read all reports in `docs/progress/` and handle the wishes in them. Prepare and rehearse the first level behind the start screen after `onSettled`, and the one next level while the card is up. A browser test that solves all ten levels by swiping and one by two taps, gets stuck and steps back, holds and lets go, starts again, leaves through Home, reloads and goes on. The same ten with the keyboard. `docs/playtest.md`: one page for an adult in Dutch and English, from section 7 of [onboarding.md](onboarding.md).
**Done when.** The browser test passes upright and on its side. The page is live, and works in flight mode after one visit. Swiping as fast as a program can never gives a wrong picture or a lost swipe. **The first level that is opened takes no longer than the second,** measured with sound on. A step that throws in the board or the sound never ends a level. Calls and triangles are measured for level 10. **The report says in its first line that the child test can start.**

### Child test (people, not a thread)
An adult plays on a real phone or tablet and then lets a child play, following `docs/playtest.md`. Building goes on meanwhile. What it shows becomes a package of its own, **CT**, which may touch `part-01.js`, the coach and `teach.js` once ON is done.

## 5. The rest of the journey

### I1 to I5 The ideas
**Need.** I1: B1, ON, T1. The others: I1, for the form. They may run side by side.

| Package | Ideas | First level |
| --- | --- | --- |
| I1 | `pip` | 11 |
| I2 | `snow`, `block` | 21, 31 |
| I3 | `frozen`, `four` | 51, 61 |
| I4 | `elephant`, `hole` | 81, 91 |
| I5 | `rainbow`, `basket`, `floes` | 111, 131, 151 |

**Files.** The files with the idea's name in the folders of architecture.md section 3, and one line in each `index.js`. For I1 also `src/render/scene/host.js`.
**Read.** design.md sections 4 and 7, architecture.md section 3, [onboarding.md](onboarding.md) section 5, [the picture of the ten ideas](pictures/ideas.jpg), the idea's lines in `reference/prototype/`.
**Build.** The look, the sound, Pip's words and help, for one idea after the other. The rule is in `core/` already: if it is wrong, say so to the owner of `src/core/` through your report, and correct it only with a test beside the reference.
- `pip`: he leans on the edge and is pushed up and down again when a floe wants to come up; he hops to the other small floe over the water, not through the lane.
- `elephant`: slides and wobbles like the real one. Look it up first. It yawns when somebody dives beside it.
- `hole`: who slides into it comes up in the lane, without touching anybody. The hole glows when one will be left behind.
- `basket`: the fish sign and arrows at the edge where it has to go; they glow when it ends up wrong.
- `floes`: SW's numbers already know the gap; the two lean one after the other when both do.

**Done when.** The board plays the example of the idea and ten drafts with it, upright and on its side, and with every idea that came before it. The gap test stays above 0 with it, also for what is large, such as the sea elephant. The idea reads in grey and without words, shown in a picture. `check` and `around` know it. The fullest draft with it is within budget. A search for the idea's name finds it only in its own files, the lists, the contract, `core/`, `campaign.js` and levels. For I1: a child that has never seen Pip walk finds it in level 11, because Pip says it and the empty small floe asks for it.

### L1 to L7 The levels, one place each
**Need.** T1, ON, and their ideas.

| Package | Place | Parts | Levels | Needs |
| --- | --- | --- | --- | --- |
| L1 | Sunny floe | 2 | 11-20 | I1 |
| L2 | Snow slide | 3-5 | 21-50 | I1, I2 |
| L3 | Ice grotto | 6-8 | 51-80 | I2, I3 |
| L4 | Whale bay | 9-11 | 81-110 | I2, I3, I4 |
| L5 | Northern lights | 12-15 | 111-150 | I2 to I5 |
| L6 | Snowstorm | 16-17 | 151-170 | I2 to I5 |
| L7 | Penguin party | 18-20 | 171-200 | I2 to I5, L6 |

**Files.** `src/levels/part-NN.js` of its parts. Not `index.js`.
**Read.** [level-plan.md](level-plan.md), all of it, [onboarding.md](onboarding.md) section 5 for the first level of a part with something new, [research/best-practices.md](research/best-practices.md) sections 6 and 7, [research/level-variety.md](research/level-variety.md).
**Build.** **Draw first, search second.** For each level: a shape or a joke that fits the place, and one sentence that says what is special. Then `levels around` for the hats. The drafts show what the place can ask. Compare with the levels that other packages have pushed, before and after.
**Done when.** `npm run levels check` passes for all parts together, after a rebase, and `npm run clip` for its own. Every board has been looked at, on the sheet and played once in the game. The ten start pictures of a part lie side by side in the report's conversation, and nobody would call two of them the same. The report has a table with number, sentence, ideas, swaps, simulated player and dots.

### G2, G3, G4 The other six places
**Need.** G1. **Files.** G2: `slide.js`, `crystal.js`. G3: `bay.js`, `aurora.js`. G4: `storm.js`, `party.js`, all in `src/render/places/`. May run side by side.
**Build.** As in design.md section 6, with the kit. Each place must feel different at first sight, by its light and the edge of its ice. The penguins on the hill, the whale and the friends that look on move like the real ones, one at a time. The whale: look up first how it comes up, blows and dives.
**Done when.** As for G1, per place, plus one picture of all places side by side, in colour and in grey. The four hats, snow, a block and a hole read in each of them in grey, also in the dark ones. No flake, mist or light in front of a hat.

### K1, K2, K3 Guests of the colony
**Need.** F1. **Files.** `src/render/guests/<name>.js`; K1 also `index.js`, `rig` and `tools/guests.html`. K1: the guests of parts 1 to 6. K2: 7 to 13. K3: 14 to 20. May run side by side once K1 has pushed the form and its first guest.
**Read.** design.md section 8, `Guest` in the contract, `src/render/animals/` in Starfish with its architecture.md section 2 ("An animal").
**Build.** **First look up, with a source, how the real one looks, stands and walks, and one thing that this species does,** and write that in the report in two or three sentences. Is the list in design.md wrong, then correct it there. Then make it: living its day, what it does at a tap, arriving out of the sea. Markings alone are not enough: size, posture and gait differ too. The chicks huddle and change places, the emperor carries its chick on its feet.
**Done when.** Nothing jumps between two pictures, with a test over the whole time, and nothing goes through itself or the ground. Within budget in all three qualities, and for the whole island together. In calm motion it is simply there and breathes. Side by side in grey a child could tell them apart. The report shows four moments of each.

### R1 Colony and treasures
**Needs.** D1, K1. **Files.** `src/app/` for this part, `src/ui/home/colony*.js`, `src/ui/play/part-end.js`, `src/render/stage/colony*.js`.
**Read.** design.md section 8, `core/feats.js`.
**Build.** The island with a beach, stones and snow, and a place for each of twenty guests and eight treasures, where nobody stands in front of anybody. The end of a part, in which its guest climbs out of the sea. The treasures, on the card and on the island. At most one after a level.
**Done when.** An ordinary level gives nothing, with a test. Each clever moment can be earned in a test and is given once, never on a level that was solved before. No count, outline or empty place anywhere: an island with three guests looks finished. The full island is within budget. Two tabs keep both their treasures. A guest whose package is not done yet does not hold anything up.

### V1, V2, V3 Going live
**Needs.** See the table in section 1. V1: parts 2 to 5 (floe, slide). V2: 6 to 11 (grotto, bay). V3: 12 to 20. One after the other. **Files.** `src/levels/index.js`, `src/app/`, `tests/e2e/`.
**Build.** Put the parts in `index.js`, load places, ideas and guests when they are needed, and keep the first download small. Look at every *show* level in the game.
**Done when.** All levels of these parts are solved in a browser by swiping, by a run started by hand, and `npm run clip` is above 0 for all of them. A save from the version before goes on at the right level. The first download stays under 1.5 MB. No step longer than 50 ms at a change of level or place, at four times slower. Screenshots of one level per part at both sizes.

### BR Name, icon and first picture
**Needs.** D1. **Files.** `tools/brand/`, `public/icons/`, `public/splash/`, the name on the start screen and the loading screen.
**Build.** The name as a drawing with a penguin in it, in the style of the other games. Icon: Pip's face from the front with one penguin or its hat, on one flat colour that no other Pip game uses. **Show the owner two or three icons and wait for the choice.**
**Done when.** The icon is clear at 48 px and in a round cut, and cannot be mistaken for that of another Pip game. Launch pictures for iOS. All pictures come out of one command.

### TR Sixteen languages
**Needs.** R1, K2, K3, V3, so that texts no longer move. **Files.** All `messages*.js` and the texts in `ui/play/ideas/`.
**Read.** `docs/research/languages.md` in Pip's Pocket Forts, sections 5 to 7, and the report TR of Starfish.
**Build.** The languages that are missing for every text, from the situation and not word for word, with a short word list (penguin, floe, hat, row, slide, tip, Pip, and the names of the guests, which have an official name in most languages: look those up). French and German keep a child's tone.
**Done when.** From now on a test refuses a missing or extra key in any language. Screenshots of play, solved and settings in German, Arabic, Hindi, Korean and Japanese at 320x568 and 375x667 without cut-off text or broken words. The report says which languages no native speaker has read.

### Z1 Release check
**Needs.** Everything above, and CT if the child test has been done.
**Build.** Read all reports and handle what is open. All 200 levels in a browser, offline, keyboard only, calm motion, 16 languages, colour-blind view, save and restore, an update over an open level, the gap test for everything. Play the first two parts as a child would and take out what jars. Remove leftover stubs, and from `docs/reference/` what nothing needs any more. README with pictures.
**Done when.** The report lists what was checked, on what, and what is still unproven.

### X1 Privacy page and `main` (later, with the owner)
The page is built like that of Wind-Ups, from what the build really does. It needs to say who is responsible for the site, and only the owner can give and approve that. Nothing about it is written anywhere before then. After that, and when the owner says that the game is finished, everything goes to `main`. In the same step the workflow and `CLAUDE.md` change to `main` and pull requests, and the `github-pages` environment must allow `main`.

## 6. What only the owner can do

| When | What |
| --- | --- |
| Done on 2026-12-23 | GitHub Pages is on and `develop` may publish to it. The game plan, the ten ideas, the music and the sound effects have been approved |
| After D1 | Play levels 1 to 10 on a real phone or tablet, then the child test |
| During BR | Choose the icon |
| After Z1 | X1: the privacy page, and only then, if wanted, an address for crash reports as repository variable `VITE_SENTRY_DSN`. Then when `main` takes over |

## 7. If something slips

- The child test needs only A0, C1, A2, G1, F1, SW, T1, U1, H1, S1, B1, ON and D1.
- BR, R1, the guests and the languages can come later without holding up a level.
- If the ice does not get above 0 in SW: the water has to be clean before D1, and what is left on the ice goes into B1's report as open, not into a weaker test.
- If a guest is late, the end of its part is shown with Pip alone, and the guest is there at the next visit.
- If an idea is late, the parts before it still go live. If it fails with children: level-plan.md section 2.
- If the child test changes how leaning is taught, only CT follows. If it changes a rule, C1's files, T1's check and all levels are affected, so say so at once in this file.
