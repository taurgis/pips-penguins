/**
 * @file Measures of the ice and of the room that scenery keeps out of. World
 * units of contracts.js: the sea lies flat, x to the right, z towards the child,
 * and the top of the ice is at y = 0.
 */

/** How much the edge of a floe waves in and out. The ice reaches no further than
 *  `plan.half` (shared/floe.js) but for this: the swimmers count on it. */
export const WOBBLE = 0.02;
/** How far the ice goes down: below the sea also on the high side of a floe that leans. */
export const KEEL = 1.3;
/** A spot's square, from the middle. */
export const SQUARE = Object.freeze({ x: 0.5, z: 0.6 });
/** What stays with a place from level to level lies outside this, whatever the size of the floe. */
export const FAR = Object.freeze({ x: 7, back: -6.8, front: 8 });
/** How far outside the ice scenery of a level starts: the room of the swimmers. */
export const ROOM = Object.freeze({ side: 1.5, back: 2.5, front: 3 });
/** Scenery of a level keeps this far from the middle of the lane of its swimmers. */
export const CLEAR = 0.6;
