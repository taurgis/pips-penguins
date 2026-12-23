/**
 * @file Where everything stands on the start screen, as plain numbers. No
 * Three.js, so that they can be checked by themselves. The unit is Pip's: x to
 * the right, y up, z towards the child, his feet at [0, 0, 0].
 */

/** How far the camera looks down, in radians. */
export const TILT = 0.3;
/** Room around Pip, and how much of it lies under his feet. */
export const SCENE = Object.freeze({ width: 3.95, height: 2.95, under: 0.8 });
/** His small floe: half its width and depth, where its middle lies, and how thick it is. */
export const FLOE = Object.freeze({ x: 1.85, z: 1.1, middle: 0.3, thick: 0.52 });
/** How high the sea stands, and how far back it reaches: there the sky begins. */
export const WATER = -0.22;
export const HORIZON = -4.6;

/**
 * Where up to three guests stand, in the order they are given: the middle of
 * their feet, and the box each one is made to fit in.
 */
export const SLOTS = Object.freeze([
  Object.freeze({ x: -1.3, y: 0, z: 0.3, wide: 0.9, tall: 0.95 }),
  Object.freeze({ x: 1.3, y: 0, z: 0.35, wide: 0.9, tall: 0.95 }),
  Object.freeze({ x: 0.72, y: 0, z: 1.05, wide: 0.62, tall: 0.6 }),
]);

/**
 * @param {number} width @param {number} height of the canvas, in CSS pixels
 * @returns {{ width: number, height: number, unit: number, look: number }} pixels to
 *   one of Pip's units, and the height that lies in the middle of the canvas
 */
export function framing(width, height) {
  const unit = Math.min(width / SCENE.width, height / SCENE.height);
  const feet = (height + unit * SCENE.height) / 2 - unit * SCENE.under;
  return { width, height, unit, look: (feet - height / 2) / (unit * Math.cos(TILT)) };
}

/** Where a point of the world shows in the canvas. @param {ReturnType<typeof framing>} frame */
export function onCanvas(frame, x, y, z) {
  return {
    x: frame.width / 2 + x * frame.unit,
    y: frame.height / 2 - ((y - frame.look) * Math.cos(TILT) - z * Math.sin(TILT)) * frame.unit,
  };
}

/**
 * The guest under a finger, the one in front first, or -1.
 * @param {ReturnType<typeof framing>} frame @param {number} count how many stand there
 * @param {number} x @param {number} y in the canvas
 * @param {readonly { x: number, y: number, z: number, wide: number, tall: number }[]} [places] where
 *   they stand, when that is not the slots themselves (colony-beside.js)
 */
export function slotAt(frame, count, x, y, places = SLOTS) {
  for (let i = Math.min(count, places.length) - 1; i >= 0; i--) {
    const slot = places[i];
    const middle = onCanvas(frame, slot.x, slot.y + slot.tall / 2, slot.z);
    // Never a smaller target than a finger needs.
    const half = { x: Math.max(30, (slot.wide * frame.unit) / 2), y: Math.max(30, (slot.tall * frame.unit) / 2) };
    if (Math.abs(x - middle.x) <= half.x && Math.abs(y - middle.y) <= half.y) return i;
  }
  return -1;
}
