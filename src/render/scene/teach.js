/**
 * @file What teaches on the floe itself: the hand that shows a swipe or a tap. Nothing else is
 * needed: the floe shows the leaning by itself, and help has its own signs (`help.js`). The board
 * calls:
 *
 * - `load(level)` at every new level.
 * - `hand(what)`: the game's `Board.hand`; null takes it away.
 * - `turn(turn)` when a turn starts to play.
 * - `update(dt, calm)` once a frame; true while it needs every frame.
 * - `signs(spot)` once a frame: what to add to the signs of this picture. `spot(target)` gives the
 *   place [x, z] of a spot or of Pip.
 */

/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {{ a: number, b: number } | Target} Shown */

export function createTeach() {
  /** @type {Shown|null} */
  let at = null;

  return {
    /** @param {Level} _level */
    load(_level) {
      at = null;
    },
    /** @param {Shown|null} what */
    hand(what) {
      at = what;
    },
    /** A swap plays: there is nothing left to show. @param {Turn} _turn */
    turn(_turn) {
      at = null;
    },
    /** @param {number} _dt @param {boolean} _calm */
    update(_dt, _calm) {
      return false;
    },
    /** @param {(what: Target) => [number, number]} spot
     *  @returns {Pick<import('../../contracts.js').Marks, 'hand'>} */
    signs(spot) {
      if (!at) return { hand: null };
      if ('a' in at) return { hand: { from: spot({ spot: at.a }), to: spot({ spot: at.b }) } };
      return { hand: { from: spot(at) } };
    },
  };
}
