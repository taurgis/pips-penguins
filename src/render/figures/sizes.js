/**
 * @file Where the parts of a penguin sit, standing on its feet at [0, 0, 0] and
 * facing +z. How big it may be is in `render/swim/body.js`, which the gap test
 * measures: a test holds the drawing inside those balls.
 */

/** The middle of the head: the face turns about it. */
export const HEAD = 0.68;
/** Where the head turns about the upright, and the body rocks. */
export const NECK = 0.56;
export const ROCK = 0.45;
export const EYE = 0.7;
export const BEAK = Object.freeze({ y: 0.635, z: 0.17 });
/** Where the flippers hang, at -x and +x. */
export const SHOULDER = Object.freeze({ x: 0.232, y: 0.5, z: 0 });
export const ANKLE = Object.freeze({ x: 0.115, y: 0.065, z: 0.04 });
export const TAIL = Object.freeze({ y: 0.14, z: -0.22 });
