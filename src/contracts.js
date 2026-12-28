/**
 * @file Shared types and conventions (docs/architecture.md section 2).
 * One package at a time owns this file (docs/plan.md, "Shared files"). A change is a small
 * commit of its own, pushed before any code depends on it.
 *
 * The types are JSDoc only. Use them in a comment:
 * `@param {import("./contracts.js").Level} level`
 */

/* ---------------------------------------------------------------- level data */

/**
 * A spot is one place on the floe, numbered row by row from the back left: `row * width + column`.
 * World units, shared by the places, the board and the lane: the floe lies flat with its middle at
 * [0, 0, 0]. x runs to the right, y up, z towards the viewer. Columns are 1 apart, rows 1.2.
 */
/** @typedef {number} Spot */
/** @typedef {'left'|'right'} Side */
/** Which way a floe leans. `null`: it stays level. */
/** @typedef {Side|'front'|'back'|null} Tip */
/** How a floe lies on the water: turned about x and z, and `y` above where it floats with everybody on it
 *  (left out: there). @typedef {{ x: number, z: number, y?: number }} Lean */

/** The seven places, in the order of the journey. Also the names of their tunes. */
/** @typedef {'floe'|'slide'|'crystal'|'bay'|'aurora'|'storm'|'party'} PlaceName */
/** Names from shared/guests.js, which says which part brings each of them to the colony. */
/** @typedef {string} GuestName */
/** The hats, each with a colour and a shape of its own. `rainbow` fits in every row. */
/** @typedef {'bobble'|'party'|'muffs'|'top'|'rainbow'} Hat */

/** The child swaps two neighbours; `a` is always the lower number. `pip`: the side where Pip has to
 *  stand for it, only in levels where he can walk. Walking itself is free and is never a move. */
/** @typedef {{ a: Spot, b: Spot, pip?: Side }} Move */

/** One thing that was done on the floe and can be taken back: a swap, or everything put back to the
 *  start. `pip`: where he stood then, only in levels where he can walk. */
/** @typedef {Move | { again: true, pip?: Side }} Made */

/**
 * The level that was left half played, as the save keeps it (`app/kept-level.js`). `of` marks the board
 * and `to` the position, so that a level which changed since then starts fresh. `made`: what led there,
 * `pip`: where he stands now, `stuck` and `seen`: what the visit counted for Pip and the treasures.
 */
/** @typedef {{ level: number, of: string, to: string, made: Made[], pip: Side|null, stuck: boolean,
 *              seen: { turns: number, walked: boolean, returned: boolean, step: number, stuck: number } }} Halfway */

/** @typedef {'show'|'use'|'twist'|'choice'|'breather'|'think'|'peak'|'feast'} Role */

/**
 * What a level teaches (docs/onboarding.md). `idea`: what the save keeps the help for ('row', 'tip',
 * 'order', 'middle', 'party', then one for each later idea). `say` and `win`: message keys of Pip's
 * line at the start and when it is solved; without them the words of the idea count. `hand`: a hand
 * shows the first swipe at once, and the child makes it.
 */
/** @typedef {{ idea: string, say?: string, win?: string, hand?: true }} Lesson */

/**
 * `rows`: who stands where, one text for each row, the back row first, one letter for each spot.
 *   `.` nobody · `r` red bobble hat · `y` yellow party hat · `b` blue earmuffs · `g` green top hat ·
 *   `*` rainbow hat · a capital `R Y B G` the same penguin, frozen · `E` sea elephant · `F` fish basket
 * `floor`: what lies there, in the same form; left out when all of it is plain.
 *   `.` plain · `x` no floe here, only at a corner; its edge stops everybody · `#` ice block ·
 *   `o` hole · `~` fresh snow
 * `four`: the floe also leans to the front and the back. `floes`: two floes of the same width, each
 * leans by itself. `pip`: Pip can walk, and this is where he stands at the start. `goal`: the side
 * where the basket has to end. `plan`: a shortest way; the checker proves it. `role` is the place in
 * the rhythm of ten, `dots` how much thinking it asks (docs/level-plan.md). `outside`: why the level may
 * fall just outside the range of its role; the level check reads it and the game does not.
 */
/** @typedef {{ id: number, place: PlaceName, rows: string[], floor?: string[],
 *              four?: true, floes?: 2, pip?: Side, goal?: Side,
 *              plan: Move[], role: Role, dots: 1|2|3, lesson?: Lesson, outside?: string }} Level */

/* ---------------------------------------------------------------- the rules */

/** Everybody who is on the floe when the level opens, in the order of the spots (`crewOf(level)`).
 *  Their number is their name for the whole level, so that the picture knows who is who. */
/** @typedef {{ kind: 'penguin'|'elephant'|'basket', hat?: Hat, at: Spot }} Figure */

/** One position. Never changed in place. `spots[i]`: the number of the figure there, or null. A
 *  penguin that stands nowhere swims. `ice`: the figures that are still frozen. `pip`: where he
 *  stands, or null in a level where he cannot walk. Two penguins with the same hat are the same to
 *  the rules: `keyOf` looks at hats and not at numbers, and leaves Pip out, because walking is free. */
/** @typedef {{ spots: (number|null)[], ice: number[], pip: Side|null }} State */

/**
 * One step of a chain. `rows`: the rows of three or more, `out`: everybody in them, once each, in the
 * order in which they dive. `thaw`: the figures that melt free beside them. For each floe: `tips`, the
 * way it leans (to its heavier side, `core/tip.js`), and `held`, why it stays level ('even': both
 * sides as heavy and the jump gives no side; 'pip': he holds his side down), and `pulled`, whether it
 * is the sea elephant that takes it down. `slides`: who slides from where to where, the first one in the way of the slide first.
 * `gone`: into the sea through a hole. `state`: afterwards..
 */
/** @typedef {{ rows: Spot[][], out: { id: number, spot: Spot, floe: number }[], thaw: number[],
 *              tips: Tip[], held: ('even'|'pip'|null)[], pulled: boolean[],
 *              slides: { id: number, from: Spot, to: Spot, gone: boolean, floe: number }[],
 *              state: State }} Link */

/** Everything one swap does (`core/rules.js`). The board plays it, the help, the coach, the clever
 *  moments and the level tools read it, so they can never disagree. */
/** @typedef {{ move: Move, before: State, state: State, links: Link[], won: boolean }} Turn */

/** Why a swap is not possible. 'same': two equal hats. 'row': it makes no row of three. The others:
 *  one of the two cannot be moved by hand. */
/** @typedef {'same'|'row'|'frozen'|'elephant'|'basket'|'block'|'hole'|'edge'} Why */

/** What a swap would do, for the finger that holds a penguin halfway: who would jump, and which way
 *  each floe would lean. Only the first step of a chain: the rest is for the child to find. */
/** @typedef {{ ok: true, out: Spot[], tips: Tip[], held: Link['held'] } | { ok: false, why: Why }} Peek */

/**
 * Pip's help, one step further each time. 1: these can jump together. 2: this penguin has to move.
 * 3: the swap itself, which the board then plays. `walk`: Pip has to stand on the other side first; at
 * the next step he goes there. `back`: it cannot be won from here, so the help is a step back.
 */
/** @typedef {{ step: 1, spots: Spot[], hat: Hat } | { step: 2, spot: Spot } | { step: 3, move: Move }
 *            | { walk: Side, step: 1|2 } | { back: true }} Help */

/**
 * One level being played (`core/session.js`). `peek` and `why` ask and change nothing. `play` answers
 * null when the swap is not allowed. `walk`: Pip goes to that side, false when he cannot. `undo` takes
 * back one swap, without limit, with Pip where he stood; walking alone is no step. `again` puts
 * everything back to the start and can itself be undone. `hopeless`: it cannot be won from here,
 * wherever Pip stands. `because`: the idea that needs its own words for that ('hole', 'basket'), else
 * null. `look(ms)` works on the answer for at most that long and says whether it is there; `hopeless`
 * is null until then. `best`: the first move of a shortest way. `made`: what `undo` can take back, the
 * oldest first.
 */
/** @typedef {{ level: Level, crew: readonly Figure[], readonly state: State, readonly solved: boolean,
 *              peek(a: Spot, b: Spot): Peek, why(spot: Spot): Why|null,
 *              play(move: Move): Turn | null, walk(side: Side): boolean, undo(): boolean, again(): boolean,
 *              look(ms: number): boolean, readonly hopeless: boolean|null, readonly because: string|null,
 *              best(): Move|null, help(): Help, readonly helped: number, readonly turns: number,
 *              readonly backs: number, readonly canUndo: boolean, readonly made: readonly Made[] }} Session */

/* ---------------------------------------------------------------- the picture */

/** @typedef {'high'|'balanced'|'saver'} QualityPreset */

/** Made by `render/engine/Engine.js`: `createEngine(canvas, { quality })`. `beat` is the ms between
 *  two moving pictures (0: every frame), which the loop holds to. `nextLevel` is the one
 *  moment at which automatic quality may go up. `render(false)` is a picture at the resting rate.
 *  `warm(part)` draws one mesh into a single pixel, so that the first real picture finds it ready.
 *  `compile()` makes the programs of all that hangs in the scene, also what is hidden. */
/** @typedef {{ canvas: HTMLCanvasElement, renderer: any, scene: any, camera: any,
 *   readonly preset: QualityPreset, readonly width: number, readonly height: number,
 *   readonly beat: number, resize(): void, setQuality(preset: QualityPreset): void, nextLevel(): void,
 *   setBackground(color: number): void, setPlace?(place: any): void, setExtraClear?(on: boolean): void, warm(part: any): void, compile(): Promise<unknown>,
 *   render(lively?: boolean): void, dispose(): void }} Engine */

/** How big the floe of a level is, in world units, and what lies around it. `half`: half of the
 *  whole ice, width and depth. `seats`: where Pip can stand, by side, or `middle`. `water`: how high the
 *  sea stands, under 0. `seat`: half the width and depth of each of Pip's small floes. `swimmers`: how many
 *  penguins the level has, for the lane. `aside`: from the side of the ice to the lane, where that is
 *  not the usual: on a phone the swimmers keep closer, so that a diver is seen to come down. All of it
 *  from `shared/floe.js`, so that rules, lane, place and board agree. */
/** @typedef {{ half: [number, number], seats: { left?: [number, number], right?: [number, number], middle?: [number, number] },
 *              floes: { middle: number, half: number }[], water: number, seat?: [number, number], swimmers?: number,
 *              aside?: number }} FloePlan */

/**
 * One place of the journey (`render/places/<name>.js`). `build` gives everything that stays from
 * level to level. `front` gives what belongs to one level: the ice floes, one object each so that it
 * can lean, and the small floes for Pip. `sea`: the colours of its water. `ice`: of its ice. `steps`: `build`, in pieces.
 * Nothing of a place ever stands in the lane of the swimmers or in front of a hat.
 */
/** @typedef {{ name: PlaceName, build(preset: QualityPreset): any,
 *              front(level: Level, plan: FloePlan, preset: QualityPreset): { object: any, floes: any[] },
 *              sea: { deep: number, shallow: number, light: number, wave?: number },
 *              ice: { glow: number, top: string, rim: string, wall: string, foot: string },
 *              steps?(preset: QualityPreset): Iterable<() => unknown>,
 *              mist?: { lift: number, strength: number, grey: number } }} Place */

/**
 * The sea (`render/water/index.js`): `createWater(preset)`. `object` stands at the height of the sea, and
 * `look(place, height)` gives it that height and the colours of a place. `ring(x, z, size)` spreads rings
 * where somebody comes down (1: one penguin). `under(list, count)` paints the shadow and bubbles of
 * everybody who is under water, anew for each picture, `k` from 0 to 1. `busy` while rings spread: draw at
 * the full rate. `update(dt, calm)`: in calm motion nothing on the sea sways.
 */
/** @typedef {{ object: any, look(place: Place, height: number): void, ring(x: number, z: number, size?: number): void,
 *              under(list: readonly { x: number, z: number, turn: number, k: number }[], count?: number): void,
 *              readonly busy: boolean, update(dt: number, calm?: boolean): void, dispose(): void }} Water */

/**
 * The lane of the swimmers (`shared/lane.js`), pure numbers: `createLane(plan)`. One closed way round
 * the floe and Pip with `places` fixed places in it, always more than there are penguins. `at(place, t)`
 * is where that place is at time `t`; `ahead` gives the direction. `free(taken, from, t)`: the free
 * place nearest to a point. `landings(tip)`: points where a diver may come down on that side, all of
 * them inside the lane.
 */
/** @typedef {{ length: number, places: number, at(place: number, t: number): { x: number, z: number, ahead: number },
 *              free(taken: number[], from: [number, number], t: number): number,
 *              landings(side: Tip): [number, number][] }} Lane */

/**
 * All penguins of a level in one drawing (`render/figures/penguins.js`): `createPenguins(crew, { preset })`.
 * `set` places one of them for this picture, by the number of the figure.
 *
 * A pose is in world units and places the whole figure as one stiff thing: the point between its feet at
 * `x, y, z`, then turned about the upright by `turn` (0 looks at the viewer, `atan2(dx, dz)` looks along a
 * way), then `tilt` = [pitch, roll] in its own axes, as Three does it with `rotation.order = 'YXZ'`; a
 * positive pitch brings the head forward. **All leaning of the body is in the pose:** `how` and `k` (0 to 1
 * within it) only move flippers, feet, head and eyes: 'stand', 'held' (lifted by a finger), 'belly', 'dive',
 * 'swim' or 'leap'. Nothing sticks out of the balls of `render/swim/body.js` (give or take 0.03), because
 * the gap test measures those. `under`: how deep it is under water, already part of `y`.
 * `wobble` (0 to 1): how hard it fights to keep its balance, flippers flapping and feet stepping.
 * `dizzy` (0 to 1): it has just fallen; its head swims, and the board draws stars over it.
 *
 * `k`: 'held' how far it is lifted; 'belly' 0 flops down, pushes with its feet, 1 is up again; 'dive'
 * 0 peers over the edge, 1 is streamlined; 'leap' the bow; not used by 'stand' and 'swim'. `look`: the
 * point [x, z] it turns its head to. Call `update` once a frame: a standing penguin does small things by
 * itself, waddles when its place moves, and a change of `how` is blended over a moment.
 */
/** A figure as a string of balls `[x, y, z, radius]`, the feet at 0, looking along +z. */
/** @typedef {[number, number, number, number][]} Balls */
/** @typedef {{ x: number, y: number, z: number, turn: number, how: 'stand'|'held'|'belly'|'dive'|'swim'|'leap',
 *              k: number, tilt?: [number, number], under?: number, look?: [number, number], wobble?: number, dizzy?: number }} Pose */
/** @typedef {{ object: any, set(id: number, pose: Pose): void, update(dt: number, calm: boolean): void,
 *              dispose(): void }} Penguins */

/**
 * The signs on a floe (`render/figures/marks.js`), in world units: `createMarks({ preset })`. `set` shows
 * exactly what it is given. `rings` lie on the ice at `y` (0), which leans by `lean`: who would jump, who is picked ('pick'),
 * what help points at ('help'). `arrow` hangs above a head. `hand` shows a swipe from `from` to `to`,
 * or a tap without `to`; each is [x, z]. `show` sets only the rings. Call `update` once a frame.
 */
/** @typedef {{ rings?: { x: number, z: number, y?: number, lean?: { x: number, z: number }, kind?: 'jump'|'pick'|'help' }[],
 *              arrow?: { x: number, z: number, y?: number } | null,
 *              hand?: { from: [number, number], to?: [number, number] } | null }} Marks */

/** @typedef {'step'|'hop'|'call'|'splash'|'grunt'|'chick'} GuestSound */
/**
 * Somebody who lives in the colony (`render/guests/<name>.js`): `createGuest(name, { preset })`. `pose`
 * sets everything from the time alone, so it can be stopped, skipped and replayed; only when it begins
 * something else does it go over from how it stood, in a fraction of a second. 'live': about its day.
 * 'act': what it does at a tap, ready at `long`, with its clock at 0 at the tap. 'arrive': out of the
 * sea on to the island, ready at `arrive.long`. It begins at `arrive.from`, beside its place: under
 * the ground, where whoever draws the island puts water that hides it, or for some (the chicks) on the
 * ice behind their place. 'pass': by the start screen;
 * not every kind has it. With `calm` it does not travel: it is simply there.
 */
/** @typedef {{ object: any, long: number, sounds: [number, GuestSound][],
 *              arrive?: { long: number, from: number[], sounds: [number, GuestSound][] },
 *              pose(what: 'live'|'act'|'arrive'|'pass', t: number, calm?: boolean, dir?: number): void,
 *              dispose(): void }} Guest */

/** Space in CSS pixels that the buttons take, which the camera keeps free. */
/** @typedef {{ top: number, right: number, bottom: number, left: number }} Insets */
/** A point in viewport CSS pixels, like `event.clientX` and `clientY`. */
/** @typedef {{ x: number, y: number }} ScreenPoint */

/** What a finger can land on: a spot, or Pip. `side`: his empty small floe, or the one he is on. */
/** @typedef {{ spot: Spot } | { pip: Side|null }} Target */

/** Where a finger has the penguin that it carries, in shares of the way to the next spot. `b`: the
 *  neighbour it goes to, or null when there is no spot that way; `k`: how far, 0 to 1. `way`: how far to
 *  the right and to the front, without a limit. `ok`: that swap can be done. `go`: letting go does it. */
/** @typedef {{ b: Spot|null, k: number, way: [number, number], ok: boolean, go: boolean }} Finger */

/** Moments the board reports while a turn plays, so that sound stays in step with the picture. `row`
 *  counts the rows of this chain from 1: each one sounds a step higher. 'dive' is one penguin that
 *  jumps, 'splash' one that comes down, 'slide' the start of a slide, 'bump' somebody that comes to rest. */
/** @typedef {'pick'|'swap'|'row'|'dive'|'splash'|'tip'|'slide'|'bump'|'level'|'thaw'|'hole'|'snow'|'block'|'heavy'|'basket'|'rainbow'|'walk'|'leap'} Cue */
/** @typedef {{ row?: number, spot?: Spot, hat?: Hat, floe?: number, tip?: Tip, count?: number }} CueDetail */

/** @typedef {'talk'|'cheer'|'point'|'oops'|'tired'|'wave'|'shake'|'heave'} PipMood */

/** Pip as a figure (`render/pip/Pip.js`): `createPip({ preset })`, the same in every Pip game.
 *  `look`: he turns his head to this point of the world, and `point` points there; null lets him look
 *  round by himself. `hop`: one hop on top of any mood. `say`: his mouth moves for so many seconds.
 *  `heave`: he holds the floe down. `act`: the body of a leap that the caller carries him through,
 *  and null to sit again. `busy`: he needs every frame now; waiting does not. */
/** @typedef {{ group: any, setPose(mood: PipMood|null): void, perk(): void, setCalm(calm: boolean): void,
 *              look?(at: [number, number, number]|null): void, hop?(height: number): void,
 *              say?(seconds: number): void, act?(how: 'gather'|'leap'|'stand'|null, k?: number): void,
 *              readonly busy?: boolean, update(dt: number): void, dispose(): void }} PipFigure */

/**
 * Made by `render/scene/BoardScene.js`: `createBoard(engine)`.
 * `load` shows a level in a state. `show` goes to another state without a story, for a step back.
 * `play` plays a turn and resolves when everything stands still. `finish` puts everything where the
 * state says, at once, and the promise of `play` resolves: a finger that lands while something still
 * moves is answered straight away.
 * `pick` rings a spot, null none. `grab`: a finger rests on the penguin there, which comes up a little.
 * `hold`: a finger carries it, and with `go` the board shows what letting go would do: the neighbour makes
 * room, rings where they would jump, and the floe that already leans a little; `let` puts it back.
 * `refuse`: a small shake of what cannot be done. `walk`: Pip hops to his other floe.
 * `at`: what is under the finger, the nearest one within reach. `help` points until null. `hand`
 * shows a finger that swipes from `a` to `b` until null.
 * `party`: everybody swims and leaps. `arrive` brings a new level in, within 0.45 s. `rest` ends a part.
 * `prepare` does ahead what the first level needs, in steps of at most 50 ms; `ahead` the same for a
 * place or a level that is to come, without showing it. `rehearse`, only under a cover: draw it once.
 * `lively`: something moves, every frame is drawn. Otherwise 30 pictures a second, none when `calm`.
 * Any movement the board cannot see for itself asks for frames with `stir`. `hurry`: somebody waits,
 * so the rest of what moves goes by in under half a second (not in calm motion).
 */
/** @typedef {{
 *   load(level: Level, state: State, place: Place): void, show(state: State): void,
 *   play(turn: Turn, onCue?: (cue: Cue, detail?: CueDetail) => void): Promise<void>, finish(): void, hurry(): void, readonly hurrying: boolean,
 *   pick(spot: Spot|null): void, grab(spot: Spot): void, hold(spot: Spot, finger: Finger, peek: Peek|null): void, let(): void,
 *   refuse(what: { a: Spot, b?: Spot, why: Why }): void, walk(side: Side): Promise<void>,
 *   at(x: number, y: number): Target | null, help(help: Help | null): void,
 *   hand(at: { a: Spot, b: Spot } | Target | null): void, party(): void,
 *   arrive(newPlace?: boolean): Promise<void>, rest(): Promise<void>,
 *   screenOf(what: Target): ScreenPoint, readonly step: number,
 *   prepare(level: Level, place: Place): Iterable<() => unknown>,
 *   ahead(place: Place, level?: Level): Iterable<() => unknown>,
 *   rehearse(level: Level, state: State, place: Place): Iterable<() => unknown>,
 *   setCalm(calm: boolean): void, setExtraClear(on: boolean): void, setQuality(preset: QualityPreset): void,
 *   setInsets(insets: Insets): void,
 *   pipMood(mood: PipMood): void, update(dt: number): void,
 *   readonly lively: boolean, readonly calm: boolean, stir(seconds?: number): void, dispose(): void
 * }} Board */

/** Made by `input/SwipeInput.js`: `createSwipeInput(canvas, handlers)`. One finger, others are ignored.
 *  `onMove` only after it moved 14 CSS pixels: at once, and then once a frame. `onCancel`: the system took the finger.
 *  The keyboard uses the same calls: arrows walk along `stops`, Enter or space picks, then an arrow
 *  swaps. `onWalk`: the key W. `onDown` answers whether the finger landed on something: one that did not,
 *  such as a resting hand, gives way to the next finger. */
/** @typedef {{ onDown(x: number, y: number): boolean | void, onMove(x: number, y: number): void,
 *              onUp(x: number, y: number, moved: boolean): void, onCancel(): void,
 *              stops(): ScreenPoint[], onWalk(): void, onBack(): void }} SwipeHandlers */
/** `tap`: a press on a button over the floe (`app/board-stops.js`), as a tap of a finger there.
 *  `look`: the ring on the place of the button that has the focus, null to take it away. */
/** @typedef {{ setEnabled(enabled: boolean): void, release(): void, dispose(): void,
 *              tap(stop: ScreenPoint): void, look(stop: ScreenPoint|null): void }} SwipeInput */

/** The start screen's Pip and the colony, in one canvas (`render/stage/StageView.js`).
 *  `showPip`: Pip on his floe in the light of `place`, with up to three guests. `showColony`: the
 *  island with all of them and the treasures (names of core/feats.js); `arriving` climbs out of the sea.
 *  `at`: the guest or `treasure:name` under a finger. `act`: that one does something of its own.
 *  `sound` hears what the guests are heard doing, as they do it.
 *  `resize(room)`: with `room`, in CSS pixels of the canvas, the canvas is the whole start screen: Pip
 *  keeps to `room` and penguins swim past in the open water, one at a time. `update` makes what a screen
 *  needs, one small step at a time, before anything moves; `settled`: everything has come in. `rest`: a level
 *  is up and the canvas is off the page; it gives its picture buffers back until the next `resize`. */
/** @typedef {{ showPip(place: PlaceName, guests?: GuestName[]): void,
 *              showColony(colony: { guests: GuestName[], treasures: string[], arriving?: GuestName },
 *                          sound?: (name: GuestSound) => void): void,
 *              at(x: number, y: number): string | null, act(key?: string): void, setQuality?(choice: 'auto'|QualityPreset): void,
 *              setCalm(calm: boolean): void, update(dt: number): void, dispose(): void, rest?(): void,
 *              resize(room?: { x: number, y: number, width: number, height: number } | null): void,
 *              readonly lively: boolean, readonly settled: boolean }} StageView */

/* ---------------------------------------------------------------- the screens */

/* Written in contracts/screens.js. Each name is imported from here. */
/** @typedef {import('./contracts/screens.js').Earned} Earned */
/** @typedef {import('./contracts/screens.js').Rest} Rest */
/** @typedef {import('./contracts/screens.js').PlayCallbacks} PlayCallbacks */
/** @typedef {import('./contracts/screens.js').PlayUi} PlayUi */
/** @typedef {import('./contracts/screens.js').HomeCallbacks} HomeCallbacks */
/** @typedef {import('./contracts/screens.js').SettingsCallbacks} SettingsCallbacks */
/** @typedef {import('./contracts/screens.js').PromptCallbacks} PromptCallbacks */
/** @typedef {import('./contracts/screens.js').Prompts} Prompts */
/** @typedef {import('./contracts/screens.js').Screen} Screen */
/** @typedef {import('./contracts/screens.js').InstallWay} InstallWay */

/* ---------------------------------------------------------------- sound */

/** @typedef {{ canSpeak(): boolean, silenced(): boolean, hasVoice(): boolean, onVoices(listener: () => void): void,
 *              speak(text: string): void, stop(): void }} Reader */

/** @typedef {Cue|'no'|'stuck'|'solved'|'colony'|'treasure'|'undo'|'tick'|'button'|`guest-${GuestSound}`} SoundName */

/**
 * Made by `audio/index.js`: `createAudio()`. `keep`: play it when a sleeping context wakes, within a
 * second. `then`: what Pip says after the effect. Pip never talks over 'row', 'solved', 'colony' and
 * 'treasure'. `row` lifts 'row' and 'splash' a step of the scale of the theme that plays.
 */
/** @typedef {{
 *   unlock(): void, setMuted(muted: boolean): void,
 *   setVolumes(volumes: { master: number, music: number, sfx: number }): void,
 *   scene(name: 'menu'|PlaceName): void,
 *   sfx(name: SoundName, detail?: { row?: number, hat?: Hat, count?: number, keep?: boolean,
 *       then?: { text: string, mood?: PipMood } }): void,
 *   pipSay(text: string, mood?: PipMood): void, suspend(): void, resume(): void
 * }} Audio */

export {};
