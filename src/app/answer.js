/**
 * @file The finger on the floe and what waits for it (docs/game-feel.md of the
 * engine, GF2 and GF3). A finger or a button that comes while a turn still moves
 * waits: the picture is not cut, the rest of it goes by quicker, and then what
 * was asked starts. In calm motion nothing waits, and a finger cuts. Where a
 * touch has no answer of its own a ring shows under it, with a very soft tick.
 */

import { createWaiting } from 'pips-engine/feel/hurry.js';
import { guard } from 'pips-engine/app/guard.js';

/** While the rest of a turn hurries by, only what it brought is heard. */
const BROUGHT = new Set(['row', 'dive', 'splash', 'thaw', 'hole', 'rainbow', 'leap']);

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {ReturnType<typeof import('./touch.js').createTouch>} deps.touch what a finger does once nothing moves
 * @param {() => import('../contracts.js').Session} deps.session of the level on the screen
 * @param {{ ring(x: number, y: number): void, tick(): void }} deps.marks
 * @param {(name: import('../contracts.js').SoundName, detail?: import('../contracts.js').CueDetail) => void} deps.sound
 * @param {() => boolean} deps.shown a level is on the screen
 * @param {() => boolean} deps.open it is not yet solved
 * @param {() => boolean} deps.moving the picture of a turn runs
 * @param {() => boolean} deps.fresh what moves is new: it is shown at its own pace
 * @param {(quiet: () => void) => boolean} deps.skip the tap was for the end of a level; `quiet` is
 *   called when nothing is seen of it
 * @param {() => void} deps.cut brings the picture to rest at once
 */
export function createAnswer({ board, touch, session, marks, sound, shown, open, moving, fresh, skip, cut }) {
  /** A finger that the game takes. @returns {boolean} it took something */
  function take(x, y) {
    guard(() => board.hand(null));
    return touch.down(x, y);
  }
  /** A finger that waited went far enough to drag (`SwipeInput` says so when it lifts). */
  let dragged = false;
  const waiting = createWaiting({
    down: (x, y) => { dragged = false; take(x, y); },
    move: (x, y) => { dragged = true; touch.move(x, y); },
    up: (x, y) => touch.up(x, y, dragged),
  });

  /** A finger or a button that comes now has to wait. */
  const waits = () => moving() && board.calm !== true;

  function hurry() {
    if (waits() && !fresh()) guard(() => board.hurry());
  }

  function mark(x, y) {
    marks.ring(x, y);
    marks.tick();
  }

  /** A finger that is answered at once: what the board does not answer by itself. */
  function felt(x, y) {
    let target = /** @type {import('../contracts.js').Target|null} */ (null);
    guard(() => { target = board.at(x, y); });
    if (!target) return mark(x, y);
    // Pip answers for himself.
    if (!('spot' in target)) return undefined;
    const why = session().why(target.spot);
    // Somebody comes up under the finger: that is seen, and ticked so that it is heard too.
    if (session().state.spots[target.spot] !== null) return why ? undefined : marks.tick();
    // An empty spot speaks when it is refused, or takes the second tap of a swap.
    return (!why || why === 'edge') && touch.picked === null ? mark(x, y) : undefined;
  }

  return {
    waits,
    hurry,
    /** What a turn says while it plays. @param {import('../contracts.js').Cue} name */
    cue(name, detail) {
      if (board.hurrying !== true || BROUGHT.has(name)) sound(name, detail);
    },
    /** Brings the picture to rest and does all that waited: a move that was asked for is never lost. */
    settle() {
      do cut();
      while (open() && waiting.next());
    },
    /** A finger comes down. @returns {boolean} it took something */
    down(x, y) {
      if (skip(() => mark(x, y)) || !shown()) return false;
      if (waits()) {
        waiting.down(x, y);
        mark(x, y);
        hurry();
        return true;
      }
      cut();
      if (!open()) return false;
      felt(x, y);
      return take(x, y);
    },
    move(x, y) {
      if (!waiting.move(x, y) && open()) touch.move(x, y);
    },
    up(x, y, moved) {
      if (!waiting.up(x, y) && open()) touch.up(x, y, moved);
    },
    /** The system took the finger away. */
    cancel() {
      waiting.cancel();
      if (open()) touch.cancel();
    },
    /** A button or a key that has to wait. @param {() => void} act */
    later(act) {
      waiting.later(act);
      hurry();
    },
    /** The picture has come to rest: what waited is done, for as long as nothing moves again. */
    drain() {
      let did = true;
      while (did && open() && !moving()) did = waiting.next();
      if (waiting.size) hurry();
    },
    /** The level is solved or left. */
    clear: () => waiting.clear(),
  };
}
