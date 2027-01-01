# Architecture

A Vite app without a backend: Three.js (WebGL2), plain ES modules, installable and offline through `vite-plugin-pwa`. Hosted on GitHub Pages at `/pips-penguins/`, built from the `main` branch. It starts as a copy of [Pip's Starfish](https://github.com/taurgis/pips-starfish) (section 6).

## 1. How the parts fit

```mermaid
flowchart LR
  Finger["input/"] --> Game["app/game.js"]
  Levels["levels/ (data)"] --> Session["core/session"]
  Game -- Move --> Session
  Session -- Turn --> Game
  Game --> Board["render/scene (plays the Turn)"]
  Game --> Play["ui/play (buttons, coach, card)"]
  Game --> Audio["audio/"]
  Game --> State["app/state (the save)"]
```

A swap goes into `core/`, and out comes a **Turn**: everything that this swap does, as data. Which rows dive, which floe leans and why it stays level, who slides from where to where, what melts, and the next step of the chain. The board plays that Turn, the help, the coach, the clever moments and the level tools read it. The picture never decides a rule, and the rules never wait for an animation.

Because the rules are ahead of the picture, a finger is never lost. While a turn still moves it waits and `board.hurry()` lets the rest go by in under half a second (`app/answer.js`); in calm motion, and before a level changes, `board.finish()` puts everything where the state already says it is.

## 2. Contracts

[`src/contracts.js`](../src/contracts.js) holds the types and what each call means (those of the screens are in [`src/contracts/screens.js`](../src/contracts/screens.js) and named again in `contracts.js`). It was there before any code, and the ten levels in `reference/rules/levels.mjs` already have its form. `npm run typecheck` checks it and every file in `src/` that names it. Changing it is a small commit of its own by the package that owns it at that moment ([plan.md](plan.md), "Shared files"), and the message names the packages it affects.

| Module | Interface |
| --- | --- |
| `core/board.js` | `readLevel(level)` → size, floor, floes; `crewOf(level)`, `neighbours(level, spot)`, `keyOf(level, state)` |
| `core/rows.js` | `rowsOf(level, state)`: every row of three or more |
| `core/tip.js`, `core/slide.js` | `tipOf(level, state, out)` → tips and what holds each floe; `slideAll(level, state, tips)` → the slides |
| `core/rules.js` | `start(level)` → `State`, `peek`, `moves(level, state)`, `act(level, state, move)` → `Turn`, `allowed`, `whyNot`, `isWon` |
| `core/solver.js` | `createStudy(level, { walk })` → `{ run(ms): boolean, plan(state), hopeless(state), wins(state, ahead), fewest(state), size, dead }`. It goes on where it stopped. `walk: false`: Pip stays where the level puts him |
| `core/session.js` | `createSession(level)` → `Session`. `help()` never moves Pip: at `{ walk, step: 2 }` the game calls `walk` |
| `core/help.js` | `nextHelp(level, state, study, step)` → `Help`. Pip walks for it only when it cannot be done from where he stands |
| `core/feats.js` | `FEATS`, `createVisit(level, { replay })`, `earn({ part, moments, feats })` → `Earned \| null` |
| `levels/index.js` | `LEVELS`, in order and without a gap |
| `shared/campaign.js` | `LEVELS_PER_PART` (10), `PARTS` (place of each part), `partOf(id)`, `placeOf(id)`, `levelAt(part, n)`, `isOpen(id, solved)`, `nextLevel(solved, count)`, `otherLevel(solved, count)`, `completedPart(solved, id)`, `finishedParts(solved)`. The rules are pips-engine's (`shared/journey.js`, `partByPart`) |
| `shared/guests.js` | `GUESTS`: name, and the part that brings it to the colony |
| `shared/floe.js` | `planOf(level)` → `FloePlan`, `spotAt(level, spot)` → `[x, z]` |
| `shared/lane.js` | `createLane(plan)` → `Lane` |
| `shared/{play-time,settings}.js` | The files of pips-engine at the paths they had: the sums of the play limits, the choices of the settings |
| `render/engine/Engine.js` | `createEngine(canvas, { quality })` → `Engine`. The engine itself is pips-engine's (`look/Engine.js`); this file gives it the colours, the sun and the ink lines of this game, asks for `fresh` colours and lines, and passes on `describeDevice` and `rest` |
| pips-engine `look/watch-shaders.js` | A chip that refuses a shader: `paintfailed` on the canvas, and `app/recovery.js` (pips-engine's, with Pip above the words) asks for a grown-up (`draw.failed`), with the fault and the chip in small letters. No shader builds an array with a constructor, which Mali chips refuse (`tests/render/shader-rules.test.js`) |
| `render/figures/index.js` | `createPenguins(crew, { preset })` → `Penguins`, `createMarks` (rings, the hand, the signs of help). No board logic |
| `render/figures/jointed.js` | `createJointed(parts, material, name)`: parts that move on their own and cost one drawing (the fish basket and its signs) |
| `render/swim/index.js` | `stageOf(level, near)` → what stands still (`near`: on a phone, where the lane keeps closer to the ice); `createSwim(lane, { calm })` → who swims in which place and who ducks; `planTurn(stage, turn, …)` and `planGlide(stage, from, to, …)` → a plan with `end`, `cues` and `sample(t)` (every pose, the lean of each floe, who is still frozen), and from `planTurn` also `fell`: who fell, when it lands and when it is up; `carry.js`: a penguin under a finger, a small step of time at a time; `planSwap(stage, state, a, b, { picked, from, calm })`, `planBack` and `planTry` run the same steps ahead, from where the finger was. Numbers only, no Three.js |
| `render/water/index.js` | `createWater(preset)` → `Water`: the sea; `look(place, height)`, `ring` where somebody comes down, `under` for the shadows of who is under, `busy`, `update(dt, calm)`. The foam along the ice is part of a place's `front` |
| `render/places/index.js` | `placeFor(name)` → `Place`, `freeScenery(object)`. A place is a recipe for `kit.js` (the steps of making it, giving it back, setting its light and gluing shapes come from pips-engine `world/`), its light included: the floe of a level sets it on the scene that draws it. A recipe's `mist` says what round the floe goes towards so that the floe stands out: `mist.js` mixes it from the colour of the shallow sea, paler or darker, and `scene/BoardScene.js` sets it with the floor and the box to keep clear (`engine.setPlace`). Only the scenery and the sea take it (`sceneryMaterial`, `withMist`), never a figure or a floe. In "Extra clear" (`Board.setExtraClear`) the engine takes the recipe's `extraMist` instead, all of the sea in its deepest colour, `scene/scenery.js` hides what stands beside the floes, and `scene/finale.js` throws no stars. The snowstorm and the party add to the kit with `moving.js`: what floats and moves is one drawing that moves in the shader, and what hangs on the ice is part of its drawing and leans with it. Icebergs and the light water round loose ice are in `icebergs.js`; that light water lies flat on the sea and is one see-through drawing of its own (`glow`), which Battery saver goes without. What a recipe cannot hold, such as the whale or bands of light on the sea, a place adds to what `front` returns (`bay.js`, `aurora.js`). The snow slide and the ice grotto do that with `living.js`: flags or crystals on the back corners of the floes, and close by the hill of the slide, or the rocks, drops and glints of the grotto. What moves there is moved in JavaScript and rests in calm motion |
| `render/guests/index.js` | `createGuest(name, { preset })` → `Guest`, `guestSteps(name, preset)` |
| `render/pip/Pip.js` | `createPip({ preset, chin })` → `PipFigure`, `pipSteps(preset)`, both from [pips-engine](https://github.com/taurgis/pips-engine) (`pips-engine/fox/`): the fox on four legs that all Pip games share, with his poses, moods, steps and skin. A change to him is made there and reaches this game with a newer commit in `package.json`. How a real fox moves: [research/fox-motion.md](research/fox-motion.md) |
| `render/scene/BoardScene.js` | `createBoard(engine)` → `Board` |
| `render/stage/StageView.js` | `createStage(canvas)` → `StageView`. While a level is up its canvas gives the picture buffers back (`rest`). On the start screen its canvas is the whole screen, behind the buttons. `scenery.js` holds Pip's floe and the sea, with foam along the floe's edge (`foam.js`) and a few snowflakes that fall behind Pip as suits the place (`flurry.js`, none at the party); under everybody on the floe lies the engine's contact shade. An old tablet and Battery saver have no foam and no snow, and in calm motion both lie still; `coast.js` paints the land of each place and the ice on the water (`coast-land.js`, `coast-ice.js`, `coast-brush.js`) with the light painted on, once for each place that is seen: one drawing for what is solid and one see-through for clouds, snow veils, the glow of lamps and the light water (`coast-sky.js`). Clouds drift and floes bob in the shader. Battery saver goes without the see-through drawings. What stands still (layer `STILL`: sea, land, far ice and the soft things on them) is drawn once into a texture and laid behind what moves in every frame (`backdrop.js`); it is drawn anew for another place, another size or quality, and after a lost context. The sea therefore hides nothing: ice ends just under the water, and a swimmer takes a patch of unseen sea along (`traffic.js`) |
| `render/stage/colony.js` | `createColonyScene()`: Pip's island, or one guest climbing on to it, shown with `StageView.showColony({ guests, treasures, arriving }, sound)`. `colony-layout.js` places everybody, as plain numbers |
| `ui/home/colony.js`, `ui/play/part-end.js` | The screen of the island; the cards of a finished part and of a treasure |
| `input/SwipeInput.js` | `createSwipeInput(canvas, handlers)` → `SwipeInput` |
| `app/answer.js`, `app/ending.js` | The finger and the buttons that wait while a turn moves, and the ring and tick of a touch; the party and then the card |
| pips-engine `feel/` | Hurry and waiting, the party, the burst, the ring and tick, the passage between levels. Its picture, a flurry of snow (`render/passage.js`), the other colours and the sound of the tick are this game's (`main.js`, `render/scene/finale.js`, `audio/`) |
| `app/board-stops.js` | `createBoardStops(deps)`: the buttons over the floe for switches and screen readers (pips-engine `ui/board-buttons`), their texts in `ui/play/board-names.js`. A press is `SwipeInput.tap` |
| `ui/play/index.js`, `ui/home/index.js`, `ui/settings/index.js` | `createPlayUi`, `createHome`, `createSettings` |
| pips-engine `ui/play/`, `input/` | What the screen of a level and the keys have in all Pip games: the card after a level and the two lasting rewards, what a card says about resting, the offer of sound, the wait before a button answers, the watch for a finger, the words that are the same, and the ring of the keys (`ring.js`, `ring.css`, `still.js`). `ui/play/{card,part-end}.js` hand it this game's pictures, words and classes; `card.css` there keeps what differs |
| `ui/home/start.js` | What is this game's on the start screen. The one canvas, the parts of the screen, the screens and the way back and the words that are the same are pips-engine's (`ui/home/`) |
| `ui/play/coach.js` | `createCoach(callbacks)`: what Pip says and when he points. What the play screen asks of it is `CoachForm` in `ui/play/index.js`; the screen says the line aloud, the coach does not |
| `ui/home/map.js` | `createMap` → the map. The way with its stops, the levels of a part, the way back and what is reached are those of all Pip games, from `pips-engine/ui/walk/` (`map.js`, `map.css`, `progress.js`); this file and `map.css` beside it give them this game's parts, drawings, words and colours |
| `ui/home/places/` | The pictures of the map: each place without its sky, Pip, and `places.css`. Made by `npm run map -- <this checkout>` in pips-engine from `tools/map-scenes.js`; `walk.css` of pips-engine lays them on the walk. Make them again when a place or Pip changes. Loaded with the map, kept offline |
| `audio/index.js`, pips-engine `audio/read-aloud.js` | `createAudio()` (pips-engine's `createSound` with this game's music and effects) → `Audio`, `createReader(...)` → `Reader` |
| pips-engine `platform/`, `app/` | What all Pip games do alike: the loop, the guard against throwing parts, a lost or refused picture, preferences, play time and its limits, the button sounds, installing, updates, the back button, crash reports and the test hook. `pips-engine/platform/shell.js` is the seam: the web's version, or with the export condition `app` the one for an app, which has no installing, no updates and no crash reports |
| `app/state.js`, `merge-saves.js`, `menus.js` | The save as it is now, two tabs, a level solved and the screens around a level are pips-engine's (`app/state.js`, `levels.js`, `merge.js`, `around.js`, `menus.js`). Here: the moments a level brings, the fields two tabs may both add to, and the picture at the end of a part |
| `platform/`, `app/state.js` | `platform/store.js`: what the save holds and its key; the storage, with the backup copy, export and restore, is pips-engine's (`platform/store.js`, `save-fields.js`). `platform/{pwa,crash-reports}.js` and `app/{crash,recovery,startup-error,button-sound}.js` hand the engine what is this game's: the service worker, the DSN and the SDK, the name and the drawing above a notice, its own sounding buttons |
| `i18n/`, `ui/base/`, `ui/prompts/`, `ui/settings/` | Most of it is pips-engine's: the languages, the dialog, the sum, the notice, the turn screen, the guards for taps, the cards, the settings and the grown-ups corner, with their words. A file here passes it on or hands it what is this game's: `own-messages*.js` (what this game says its own way), the emblem of a notice, and the look (`variables.css`, `base.css`, `brand.css`, `settings.css`, `corner.css`, `ui/home/home.css`): what the games share of it is pips-engine's, which these files import, and what differs is here. A change to a shared screen is made there and reaches this game with a newer commit in `package.json` |

### Who is who
To the rules two penguins with the same hat are the same: `keyOf` looks at hats only, so the study stays small. To the picture they are not. `crewOf(level)` numbers everybody at the start, and `State.spots` holds those numbers. **A move names spots, never a penguin.** Who stands nowhere, swims.

### Thinking
A level has at most about 120 positions, and the reference looks at all of them in a few milliseconds. So the answer is there before the first penguin has jumped. `Session.look(ms)` stays anyway, called with 4 ms a frame, so that a larger board can never freeze an old iPad.

**Walking is free, and the study knows it:** a position is the same wherever Pip stands. `moves` gives each swap for both sides.

### The board
`render/scene/BoardScene.js` only connects. Each of these is a part of its own:

| File | |
| --- | --- |
| `picture.js` | One picture of a state: where everybody is. No memory of its own |
| `frame.js` | One frame: the state is painted, or what moves is sampled, then what a finger holds, the eyes of everybody and the signs are laid over it |
| `moves.js` | A turn, a step back, Again. The plan comes from `render/swim/` and is worked out a little each frame; until it is there the swap shows by `planSwap`, and the clock does not run past it |
| `turning.js`, `motion.js`, pips-engine `world/timeline.js` | Plays a plan: its cues, the rings and splashes where somebody comes down, the moments of the ideas; `motion.js` has the two curves of the board's own |
| `hold.js` | The penguin that a finger carries (`swim/carry.js`), and what `peek` says about it |
| `fingers.js`, `targets.js` | Picking, shaking what cannot be done; which spot is nearest to a finger |
| `glide.js` | A new level: the floe rises out of the sea with everybody on it |
| `fit.js` | The camera with the space of the buttons kept free, and finger to board and back. While playing, the floe, Pip and the water where the divers come down set how near the camera is: always on a large screen, and on a phone when the whole lane would make the step smaller than 60 px. For the party it eases out to the whole lane, on a large screen with more sea beside and behind, in calm motion at once |
| `cast.js`, `scenery.js`, `things.js` | What a level is made of on the screen, made again when the quality changes; `things.js` for what the ideas add |
| `life.js` | What lives in the sea round the floes, from pips-engine `world/life/`: fish, a turtle, a jellyfish, and balloons beside the floe of the party. Which place has whom stands in `PLACES` |
| `host.js` | Pip in front of the floe: leaping across, looking, his moods. While the board says that he holds a floe (a thing with `userData.holds`, `ideas/pip.js`) he holds its edge down with his front paws, and turns round to the child to cheer (3.3 s: two pounces with a play bow, turned aside), then takes hold again. A leap across takes 1.1 s: gathered for a third of it, stretched out in the air, down on his front paws |
| `help.js`, `teach.js` | The three steps of help; the hand that shows a swipe |
| `tumbles.js` | How rarely somebody may slip (`planTurn`'s `tumble`), and the stars over the head of who did |
| `finale.js` | The clock of a hurried turn and the stars of a win (pips-engine `feel/`) |
| `effects.js`, `prepare.js`, `rehearse.js` | Splashes and snow; work done ahead, with the first turn worked out once unseen; the first level drawn once behind the start screen |
| `ideas/` | One file for each idea, section 3 |
| pips-engine `world/guard.js`, `world/waiting.js` | A part that throws is left out and reported; who waits for something on the board |

The picture is built once a frame, in `update`, from the state. So ending a movement early is only dropping what lies over it and putting the swimmers where the state says (`swim.settle`). A part that throws is left out and reported, and the turn still ends where the state says. **The party leaps only when everybody has come up:** a leap of somebody who is still on the way under water would go into the others.

**What lives round the floes** (`life.js`) has at most two kinds of animal in a level. What swims is drawn flat just over the sea, so the ice, the penguins in the water and Pip cover it: it reads as swimming below them, and it is not part of the measure below. The balloons stand beside the ice and are never seen over it. All of it rests in calm motion and hides in "Extra clear", costs at most 4 draw calls and 8,000 triangles (a swimmer is made one step less round than the figures), and `tests/render/scene/life.test.js` holds it to this.

### Nobody passes through anybody
The demand of the owner, solved in numbers before it is drawn.

- **The lane** (`shared/lane.js`) is one closed way round the floe and Pip's small floes, with a fixed number of places at least 1.55 apart. For every size of floe there are at least two places more than penguins. All swimmers move at the same speed. On a screen narrower than a tablet it keeps 0.7 from the sides instead of 0.8, further out where Pip's floes stick out, and turns tighter (`planOf(level, near)`). At the party, where Pip's cheer reaches further than the lane leaves free beside him, those who pass him swim up to 0.3 further out; they are out there 0.4 s after the cheer begins (`ride(s, wide)`, `swim.giveWay(t)`).
- **A diver** picks one of the `landings` on the side that comes up, where nobody else comes down within 0.6 s and 0.9 units, takes the nearest free place and goes there under water. Who swims where somebody comes down goes under first. With two floes nobody dives into the gap between them.
- **On the ice** the slides of one link are planned together: the first one starts first, who follows stays behind, and lies only as flat as there is room for in front of its beak and hat. A floe leans while the last divers are still in the air only when they stay clear of it, and who was in a cube of ice slides only when it has melted. When two floes both lean, everything on the right one comes 0.4 s after the left one (`floes.js`).
- **Balance** (`balance.js`, not in calm motion): the floe leans a moment before the first one slides, and everybody on it flaps and leans into the slope (`Pose.wobble`), sideways less, because two side by side have hardly any room.
- **The floe on the water** (`bob.js`): who jumps pushes their side down before take-off and the floe answers 0.1 s later. It goes to its rest like a swing that dies out in 1.5 s, holds 0.88 of its full lean while somebody slides, and never passes full. It floats higher (`y` of a lean) the less is on it. `render/scene/wash.js` draws the water over the low edge. In calm motion nothing is pushed and nothing swings. The gap test measures the floe where it is, height included.
- **Under a finger** (`carry.js`): whoever is carried goes sideways only above the hats, the neighbour walks only when the other is up there, and nobody comes down before the spot is free. These rules hold from any moment to any other, so a finger may do what it likes. The gap test plays drags, jerks and a finger that wanders.
- **A slip** (`slip.js`): with `tumble`, `planTurn` may let one who slides come down on its back and go on like that (`plan.fell`). It keeps the way and the pace of its slide, so nobody behind it changes; its own pose is tried against everybody, sixty times a second, the longest slide first, and left out where there is no room.
- **Where Pip holds a floe** he is not in the middle of his small floe but a little outwards and towards the ice (`holdingSpot` in `swim/stage.js`), leaning to the edge or sitting up. Nearer to the ice than that and he would stand before the penguin in the front corner (`tests/render/scene/pip-clear.test.js`). Divers, swimmers and the test keep clear of both ways he is seen there. His leap across is measured in `tests/render/scene/ideas/pip.test.js`. His shove, which tilts the floe under the others, is part of the plan of a turn (`swim/shove.js`): it waits for whoever is still in the air.
- **The gap test** (`tests/render/swim/`, `tools/clip.mjs`): each figure is a string of balls, taken from the shape itself, and the smallest gap between two that can be seen is measured 25 times a second (for the ice, from 0.13 deep: that much of a belly and of feet is in the snow). It runs without a screen over: every level with both lanes, the wide one and the one of a phone; the plan of every level, somebody falling wherever there is room for it; ten random ways through every level; a finger that lands at a random moment; a step back in the middle of a slide; every size of floe with as many swimmers as it can have; six minutes of only swimming. Pip in his cheer has a test of his own, `tests/render/scene/cheer.test.js`: the skin of Pip as he is posed in every frame of the cheer, against a swimmer of the widest make at every point of the lane that passes him, at every height of a leap, for every shape of lane and of Pip's floes in the 200 levels, on a phone and on a tablet, also in calm motion. It does not depend on where the swimmers happen to be, so run it after anything that changes the lane, the floes, where Pip stands or how he cheers. **Everything stays above 0:** swimmer and swimmer, swimmer and ice, swimmer and Pip's floe, slider and slider, the two that are swapped, diver and everybody.
- `npm test` runs it for part 1 and one level of every other part. `npm run clip` runs all levels, the reference, fifty boards of every size and six minutes of only swimming, in parallel processes. On GitHub it runs in three parts side by side, beside the other checks, and nothing is published without it.
- The first sketch reached 0.10 in the water and -0.12 on the ice (its code is in the git history). The game itself stays above 0 on the ice too ([progress/SW.md](progress/SW.md)).
- Scenery keeps out of the lane, with a test for each place: `lane` and everything `build` makes do not meet above the water.

### The save
Key `pip-penguins.v1`, with `pip-penguins.v1.backup`.

| Field | |
| --- | --- |
| `solved: number[]` | Level numbers. The map, the next level and the guests follow from it and are not stored |
| `feats: string[]` | Clever moments, in the order they were earned |
| `newest: Earned \| null` | What was earned last |
| `help: { [idea]: number }` | How often an idea went well without help, 0 to 9 ([onboarding.md](onboarding.md) section 4) |
| `halfway: Halfway \| null` | The last level that was left half played (`app/kept-level.js`): what was done on the floe, not the floe itself. It is made again when the level is opened. A mark of the board and one of the position have to fit, else the level starts fresh, so a changed level or rule never gets an old floe |
| `playLog: { [day]: [seconds, levels] }` | The days before today, the last 28 with play, for "How it is going" in the grown-ups corner. pips-engine files and merges them (`platform/play-log.js`); `app/progress.js` says what the page shows of this game |
| `muted: true`, `soundChosen`, `mix`, `locale`, `localeChosen`, `quality`, `calm`, `extraClear`, `readAloud`, `leftHanded`, `parental`, `playToday`, `crashReports: false`, `crashPromptDismissed` | As in the other games |

- **Who keeps what.** `platform/store.js` says which fields there are, in which order, and checks the half-played level. pips-engine reads and writes: `createStore` for the key, the backup, export and restore, `createFields` for the fields that every Pip game has. The order of the fields is part of the checksum: never sort them.
- **One writer.** Only `app/state.js` calls `saveStore`; a reset and an import are written by the store itself. Nobody changes the save object in place.
- **Two tabs.** What this tab added is laid on top of what the other tab stored (`app/merge-saves.js`).
- **Only its own copy.** The text that is stored or copied names the game, and the name is part of its checksum.
- **Never raise `VERSION` on its own.** Code that is still open in another tab reads another version as no save, and writes over it. A new field needs no new version.
- A new field gets a line in `sanitize()`, in `merge-saves.js` and in `resetProgress()`, with a test each.

### Only what moves is drawn
While something moves or has just changed, the board is drawn on every frame. Otherwise 30 times a second, because somebody always swims, and in calm motion only when something changed (pips-engine `look/pace.js`). Any movement the board cannot see for itself calls `board.stir(seconds)`. Shadows are redrawn with full-rate pictures and otherwise at most ten times a second.

### A guest

Somebody who lives in the colony is a kind in `render/guests/`: a file of its own and one line in `KINDS` in `index.js`. `rig.js` glues its parts into one skinned mesh and its ink line, so a guest costs two calls (one on Battery saver) and casts no shadow: whoever draws it puts a soft shade under it. That rig and the sums of movement are those of `pips-engine/creatures/`; how a penguin holds itself stays here. With its ink line it is at most 5,600 triangles on High, 3,600 on Balanced and 1,300 on Battery saver. `guestSteps` makes it in small steps. Its pose follows from the time alone.

A penguin is made of a few numbers in its own file (`gentoo.js` shows all of it): `bird.js` builds it from how its species looks, `stance.js` gives it its day and its way out of the sea, and the file adds what only its species does at a tap, and what it has with it. Somebody who is not a penguin gives `rig.js` its own parts and moves (`seaElephant.js` shows one).

`tests/render/guests/` holds every kind in `KINDS` to the same rules: the budget, no jump from one picture to the next, nothing into the ground or into its own body, still in calm motion. Look at it on `tools/guests.html`.

### The island

**Nobody stands in front of anybody.** Each guest has a box in `render/stage/colony-rooms.js`: the most it covers standing, at its own thing and on its way in. On the screen no two boxes overlap. `tests/render/stage/colony-room.test.js` measures the meshes and prints the line to change when a guest reaches further. A new guest needs a line there and a treasure a `foot` in `colony-treasures.js`, both a name in `ui/base/colony-messages.js`. What a guest has with it is set down once it has landed, so that it cannot leap through it.

## 3. An idea

**The rules of all ten ideas are in `core/` from the first version,** because leaning, sliding and rows have to know them, and the reference has them tested. A level without the field behaves as if they were not there.

**Everything else of one idea is in files with its name, and one line in each `index.js`:**

| Folder | What goes there |
| --- | --- |
| `src/render/scene/ideas/<idea>.js` | What the board shows for it: a `BoardIdea` |
| `src/render/figures/<idea>.js` | A new figure or thing on the floe |
| `src/ui/play/ideas/<idea>.js` | Pip's words and help: a `CoachIdea` |
| `src/audio/ideas/<idea>.js` | Its sounds |
| `tools/levels/ideas/<idea>.js` | How the finder puts it on a board, how the check plays without it, how a picture draws it |

The names: `pip`, `snow`, `block`, `frozen`, `four`, `elephant`, `hole`, `rainbow`, `basket`, `floes`.

The forms are those of Starfish, adapted. What stays the same for every idea: `name` and `uses(level)`.

**The idea on the board** (`BoardIdea`, the typedef in `render/scene/ideas/index.js`). Everything but `name` and `uses` may be left out.

| Part | |
| --- | --- |
| `steps(preset, compile)` | What can be made before a level needs it, in small steps: shapes, and `compile(object)` for their shader programs |
| `props(level, preset)` | Things of its own for one level: `{ object, update?(picture, state, dt, calm), refuse?(what), dispose() }`. `update` answers true while it needs every frame |
| `dress(picture, state, level, prop)` | Changes the picture on every frame, after what moves |
| `turn(turn, story, level)` | Its own moments when a turn plays. `story` has `calm`, `end`, `rows` (when each link starts), `at(seconds, run, { keep })`, `span(from, long, run)` and `cue`. With `keep` it runs even when a finger does not wait |

**A movement in `turn` ends when a finger does not wait. What it leaves behind has to come from the state, or be undone with `keep`.** An idea that moves a figure through the water or across the ice has to be measured by the gap test first ([progress/SW.md](progress/SW.md)). The gap test does not run `dress`: what tilts a floe or moves somebody belongs in the plan of `render/swim/`.

**The idea in the level tools** (`ToolIdea`, in `tools/levels/ideas/index.js`). `part` is the part that brings it. `uses(level)`. `without(level)` gives the same level without it, for rule 3; more than one level when there are several ways to take it away, as for the rainbow hat. `seen` says where it is enough that the plan shows it. `put(board, R)` puts it on a board that the finder is making, at its `phase`. `draw(level, geo, state)` gives what a picture shows for it, under and over the penguins.

**Pip's words for an idea** (`CoachIdea`, the typedef in `ui/play/ideas/index.js`). `name` is the idea's name, the same as a level's `lesson.idea`. `uses(level)`. `messages` holds its own texts. `say` and `win` are for the level that brings it, `turned` for after a swap (only while the idea is fresh), `refused` for what cannot be moved, `hopeless` for when the level is lost because of it (`because` is its name), `help` for the words with a step of help or a walk, `waiting` for a child that waits before the first swap of a fresh idea, with a hand if it asks for one. Each gives `{ key }` from its own messages, or null to leave it to the common words.

The coach is in `ui/play/coach*.js`: `coach.js` decides when, `coach-words.js` which words, `coach-visit.js` what is kept of a visit, `coach-hand.js` the hand of level 1, and pips-engine's `ui/play/fingers.js` sees a finger on the glass, because a finger is not silence.

Every idea has its own drawing; no plain stand-in is left. What lies on the floe (snow, the block, the hole) stands on the leaning floe and leans with it.

## 4. Folders and import rules

Which package owns which file is in [plan.md](plan.md). Tests live in `tests/<same folder>/` and belong to the same owner.

```text
src/contracts.js        the types, with contracts/screens.js
src/main.js             under 200 lines: makes the parts and connects them
src/app/                game, touch, level-stage, state, menus, warm-up, and what passes this game's own to pips-engine
src/core/               board, rows, tip, slide, rules, solver, session, help, feats
src/levels/             part-01.js to part-20.js, ten levels each, and index.js
src/shared/             facts that more than one part needs: campaign, guests, floe, lane
src/render/{engine,pip,figures,swim,water,guests,places,scene,stage}/
src/input/  src/audio/  src/platform/  src/i18n/
src/ui/{base,play,home,settings,prompts}/
tools/                  levels, clip, brand, licences, the privacy page, lint rules, meters
docs/reference/         tested rules, the tunes, the first sketch, level drafts
```

Checked by a test from A0:
- `core/`, `levels/`, `shared/` and `i18n/` import only themselves. `core/`, `levels/`, `shared/` and `render/swim/` use no DOM, no Three.js and no `Math.random()`.
- `render/`, `audio/`, `platform/` and `input/` may use those four and `contracts.js`, not each other. `input/` gets the board as an argument. `render/` also uses the shared engine's `feel/`, `audio/` its `audio/`, and `platform/` its `platform/`.
- A folder in `ui/` may use itself, `ui/base/`, `i18n/`, `shared/` and `contracts.js`, and of pips-engine what is in its `ui/`: the shared screens and the walk of the map. Screens do not read each other's classes or texts, and nobody watches the page with a `MutationObserver`.
- Only `main.js` and `app/` import everything.
- Only the save that `platform/store.js` sets up touches `localStorage` (through pips-engine's `platform/store.js`), and nobody clears it.
- No file in `src/` is longer than 400 lines. Two files of Starfish are at the limit already (`app/game.js`, `ui/play/coach.js`): split them while copying.

**Messages.** Each feature has one `messages.js` with one block per language. Where that would pass 400 lines, `messages.js` holds Dutch and English and `messages-{west,middle,asia}.js` the others. In `ui/base/`, `ui/prompts/` and `ui/settings/` the words are pips-engine's: `messages.js` there lays `own-messages.js` over them. The words of the play screen that are the same in all games are pips-engine's too (`ui/play/messages.js`); `ui/play/messages.js` here holds what is this game's and merges the two.

**Styles.** Each feature has its own CSS file. The shared variables are in `ui/base/`; the style sheets of buttons, dialogs, the sum, focus and the turn screen are pips-engine's, imported there.

**Browser tests** find buttons through `data-key`, never through text or class names.

## 5. Budgets

The floor is Safari/iOS 15 on an iPad Air 2.

| Quality | Draw calls | Triangles per frame | Pixel ratio | Shadows, ink lines |
| --- | --- | --- | --- | --- |
| High | 80 | 200,000 | up to 2 | both |
| Balanced | 60 | 100,000 | up to 2 (1.5 on an old device), at most 1.2 million pixels | shadows; ink on figures and Pip only |
| Battery saver | 40 | 40,000 | up to 1, at most 0.8 million pixels | no shadows; ink on penguins and Pip, on a penguin round the body, the scarf and the larger parts of its hat |

The counts include the shadow and ink passes, for the fullest moment: 19 penguins of which half swim, a splash, two ideas, Pip and the place's own scenery. How to share them:

| Part | Calls at most (High) | Triangles at most (High) |
| --- | --- | --- |
| Place with its scenery | 14 | 45,000 |
| Sea: one sheet that hides what is below, foam, rings | 5 | 5,000 |
| The floes | 6 | 8,000 |
| Penguins, all of them | 15 | 70,000 |
| Rings, hand, splashes, bubbles | 8 | 6,000 |
| Ideas, both together | 12 | 15,000 |
| Pip and his small floes | 8 | 50,000 |
| Kept free | 12 | 1,000 |

Half of the triangles on Balanced, a fifth on Battery saver.

The rounder Pip with a painted face takes more than the share he had. The parts above are at most; together the fullest levels draw far less: 103,000 triangles on High, 55,000 on Balanced and 28,000 on Battery saver, with 25, 20 and 17 calls (levels 60, 90 and 140, counted in the browser).

- **Penguins are the dearest thing here,** because there are up to 19, each drawn up to three times. One drawing for each kind of hat, or one for all of them, with a few numbers for each penguin: where, how it lies, flippers, blink. About 1,200 triangles a penguin on High, 700 on Balanced, 400 on Battery saver, hat and face included. No mesh for each penguin, and no new geometry while they move. Rounded boxes with few triangles look like pillows: use other shapes for Battery saver.
- **The sea hides what is under it.** One sheet that you cannot see through. A swimmer below it is only a shadow and bubbles painted on the sheet. At most one see-through sheet as large as the screen on High and Balanced, none on Battery saver.
- **Snow, mist and light bands** are painted on the sea and behind the floe. The camera of the board looks down so steeply that no sky is in view. No layer of flakes over the whole screen.
- **One guest acts at a time** in the colony; the others go about their day, on a full island half of them in each picture.

**Quality "Auto"** starts at Balanced on phones and tablets. A device that cannot keep the pace of its screen first gets 30 even pictures a second at full sharpness, then ×0.89, ×0.79 and ×0.63 of the pixels, and only then Battery saver (pips-engine `look/steady.js`, asked for with `pace: 'auto'`; the loop holds to `engine.beat`). A screen of 120 Hz is drawn at 60. A device that is not old and holds the pace of its screen draws Balanced 1.25 times as sharp before it tries High, where the screen has the pixels, and gives that up first when pictures get slow (pips-engine 0.20.0). It climbs only at a level load.

**No step blocks for more than 50 ms.** The first level is prepared behind the start screen, one small step per frame, and then drawn there once (`Engine.warm`, `Board.rehearse`): the first drawing of each kind of mesh and the shader programs of the shadows are what made the first level of the earlier games stutter. As a level is loaded, the programs of all that hangs on the board are made, also of what shows only later (`Engine.compile`), so that none is made while it is played (`tests/e2e/programs.e2e.mjs`). What Next will open is made ahead while the level before it is played and while its card is up (`Board.ahead`): **that one level only**. The scenery of every place seen is kept.

**First download** at most 1.5 MB compressed, without the crash-report code. **Notes of the music** at most 6 MB of memory per theme, made a note at a time; the reverb in small steps after the first tap. How the notes sound (bodies, three tones for each seat, the playing rules of pips-engine's `audio/music/express.js`, the room and the mix) is in `research/sound.md`.

**Fingers.** The nearest spot within 0.62 of a step counts. Home and the buttons at the bottom are at least 52 px, nothing under 44.

**Board on the screen.** A step is at least 55 px on an ordinary phone (390x844), 45 on 320x568 and 46 on a phone on its side, for 5 columns; on a tablet half of the levels have 80 px or more (`tests/render/scene/camera.test.js` measures both). On its side the buttons are at the sides, so that the board gets the height; on a tablet too. The camera looks down at 56 degrees.

## 6. Where code comes from

**A0 copies Starfish** at the newest commit of its branch `develop`, or of `main` once that game is finished, with everything in it, and then takes out what belongs to that game. The list below was made at `bd51563` (2026-12-23). Starfish may still change: **write the commit in the report.** `npm run deadcode` finds what is left over.

| From Starfish | Use |
| --- | --- |
| `package.json`, lock file, settings of all tools, `.githooks/`, `.github/workflows/`, `tools/{lint-rules,license}/`, `tools/{compat-lint,check-licenses,typecheck}.mjs`, `public/`, `src/polyfills.js`, `tests/{tooling,helpers}/` | As it is, with the names changed. The browser tests are shared out over eight runners. Since 2026-12-28 the jobs of the workflow are pips-engine's (`.github/workflows/game.yml`), and `deploy.yml` calls them. The checks in `tools/` are pips-engine's too (`tools/check/`): what stays here names them and says what is this game's |
| `src/{i18n,platform}/`, `src/ui/{base,settings,prompts}/`, `src/shared/`, `src/render/engine/` | As it is. Names, save key, manifest and colours change |
| `src/app/` | All of it. `game.js` follows this game's rules |
| `src/audio/` | The engine as it is; other tunes, themes and effects. Since 2026-12-27 the engine is pips-engine's (`audio/`), and only the tunes, themes and effects are here |
| `src/render/pip/` | As it is, without the diving helmet: scarf only. Since then replaced by the fox on four legs of Pip's Burrow, and since 2026-12-26 taken from pips-engine, as are `render/engine/geo.js` and `materials.js` |
| `src/ui/play/`, `src/ui/home/`, `src/render/stage/` | The shape: bubble, card, coach, ideas, map, one canvas, passers-by; the tide pool as an example for the colony |
| `src/render/scene/`, `src/render/figures/` (`createParts`, `rig.js`), `src/render/places/{kit,shapes,anchors}.js`, `src/render/animals/` | The method. An animal is one skinned mesh whose pose follows from the time: guests are made the same way. Its `penguin.js` is a good start |
| `tools/levels*`, `tools/{gallery,places,sounds,animals}.html`, `tools/sound-levels.mjs`, `tools/brand/`, `tests/e2e/` | The method |
| `src/core/`, `src/levels/`, `src/render/sea/` | Not. `src/core/feats.js` shows the form of the clever moments |

**Three things are better elsewhere, and A0 takes them from there:**

| What | From |
| --- | --- |
| The first level opens without a hitch: `Engine.warm`, empty pools that draw something, a reverb made in small steps | Fireflies, commit `27faa6f` |
| Korean words stay whole: `word-break: keep-all !important`, because a rule on a part of the page wins otherwise | Fireflies, commit `0bf7954` |
| Buttons in Safari before 26: `button { align-items: stretch; }`, now in pips-engine's `ui/base/buttons.css` | Wind-Ups, `src/ui/base/buttons.css` |

The first sketch of this game's own look was in `reference/prototype/` until the release check; it is in the git history.

## 7. Traps already found

- **Shared origin.** All Pip games run on `taurgis.github.io` and share `localStorage`. Never call `clear()`. Clearing the site's data erases all of them; the privacy text has to say so.
- **Manifest.** `id: '/pips-penguins/'`, `start_url` and `scope` relative. A relative `id` is resolved against the origin, and a browser would take two games for one.
- **`storageWorks()`** has to look at the save that is there, not only at one it just made. Starfish has the correction and a test: keep both.
- **Updates.** Applied only while the app is hidden with no level and no dialog open, or when someone taps Update on the start screen. The message with that button floats at the bottom of the start screen (`pips-engine/ui/update`), so nothing there moves for it.
- **The first visit.** The first worker takes the page that brought it (`clientsClaim`). Without it, what that page had not loaded yet failed without a network until the game was opened again.
- **Safari storage.** A site that is not on the home screen can lose its data after seven days of Safari use without a visit. Keep the backup, and explain installing in the grown-ups corner.
- **Buttons in Safari before 26** do not stretch what is in them, and centred grids inside a button can shrink to nothing. Look at every button with a picture in WebKit.
- **Speech on iOS** must start inside the tap itself. Only voices with `localService` are used. Without a voice the switch says something else.
- **Sound on iOS.** The context can be interrupted or hang. pips-engine's `audio/sound.js` handles both; a fault there is fixed in the engine.
- **Crash reports.** Sentry's own defaults send more than we want. The code stays out of a build without `VITE_SENTRY_DSN`, and that address is not set before the privacy page is there.
- **Ink line.** A shape with an ink line has to come out of `merge()` of pips-engine (`render/engine/geo.js` passes it on), which adds `inkNormal`, and may not be turned afterwards. The ink of figures keeps what starts above 0 from going under it; a penguin on its belly and one in the water have to, so `render/figures/penguins.js` stores its shapes far under and lets the bones put them back.
- **A floe that leans takes everybody on it along.** Positions on the floe are in its own coordinates. Who dives or is lifted by a finger is in those of the world. Change over without a jump.
- **A dropped page.** iOS throws away a page in the background and loads it again. What a child would miss goes into the save at once, not when the page is hidden.
- **A finger on a button.** Safari gives up a tap that slides about 15 px (pips-engine `ui/base/slid-taps.js`), and a tap that follows another one quickly can land on the screen that has just come (pips-engine `ui/base/ghost-taps.js`). A browser test that presses another button on the same spot at once has to wait half a second, as a person would.
- **Touch on iOS.** `touch-action: none` on the canvas, `setPointerCapture`, and no long-press menu: a finger that holds still is part of this game. `touchmove` is prevented as well: after a quick drag Chromium otherwise flings the page and swallows the next tap, on a button too.
- **A swipe from the edge** of an iPhone is the browser's own "back". Keep the floe at least 16 px from the sides.
- **The hook is weaker than the checks.** `npm run verify` has to end with exit code 0 by itself.
- **CI.** Node 22 there and here. Time limits in tests run only on a local machine.
- **The browser test takes long.** The workflow shares its files out over eight runners, one file at a time on each. With files side by side a long run missed its time limit: browsers slow each other. One share of it: `node --import pips-engine/testing/register.mjs --test --test-concurrency=1 --test-shard=1/8 tests/e2e/*.e2e.mjs`, after `npm run build`.
- **Words taken from another game.** A test looks for names of Starfish that were left over. It may not forbid words that this game uses itself: penguin, ice, fish, wave.
