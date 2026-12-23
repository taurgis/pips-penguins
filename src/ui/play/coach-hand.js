/**
 * @file The hand of level 1: it shows the first swipe at once, and the child makes it. The game takes
 * it off the floe under every finger, so it comes back a moment after a tap that did nothing.
 * The coach says when there is something to show; the board draws it (`render/scene/teach.js`).
 */

/** Seconds after a finger before the hand is back. */
const AGAIN = 1.5;

/** @typedef {import('../../contracts.js').Level} Level */

/** The swipe of a level's first swap, from the penguin to where it goes. @param {Level} level */
export function swipeOf(level) {
  const { a, b } = level.plan[0];
  return level.rows.join('')[a] === '.' ? { a: b, b: a } : { a, b };
}

/**
 * @param {Pick<import('../../contracts.js').PlayCallbacks, 'onHand'>} callbacks
 * @param {() => Level|null} teaching the level whose first swipe is to be shown now, or null
 */
export function createHand(callbacks, teaching) {
  let up = false;
  let waited = 0;
  /** The level that had the hand, so that it can be taken away again. */
  let had = false;

  function show() {
    const level = teaching();
    waited = 0;
    up = level !== null;
    if (!level && !had) return;
    had = up;
    callbacks.onHand(level && swipeOf(level));
  }

  return {
    show,
    /** A finger or a key: the game has taken the hand away. */
    taken() {
      up = false;
      waited = 0;
    },
    /** @param {number} dt seconds of silence */
    update(dt) {
      if (up || !teaching()) return;
      waited += dt;
      if (waited >= AGAIN) show();
    },
  };
}
