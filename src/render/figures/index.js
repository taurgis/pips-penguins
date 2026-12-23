/**
 * @file Everybody on a floe, and the signs that lie round them (docs/architecture.md
 * section 2). No rules here: the board says who is where, in world units.
 *
 * ```
 * const penguins = createPenguins(crew, { preset });  // penguinSteps(preset) makes ahead
 *   // set(id, pose)  update(dt, calm)  dispose()      (contracts.js, `Penguins` and `Pose`)
 * const marks = createMarks({ preset });              // set({ rings, arrow, hand })  show(points)
 *   // update(dt, calm)  moving  prepare()  dispose()  (contracts.js, `Marks`)
 * ```
 */

import { Group } from 'three';
import { createDrawing } from './penguins.js';
import { createStandIns } from './stand-ins.js';

export { createMarks } from './marks.js';
export { penguinSteps } from './penguins.js';

/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Pose} Pose */

/**
 * @param {readonly Figure[]} crew
 * @param {{ preset?: import('../../contracts.js').QualityPreset }} [options]
 */
export function createPenguins(crew, options) {
  const object = new Group();
  const drawing = createDrawing(crew, options);
  const standIns = createStandIns(crew);
  object.add(drawing.object, standIns.object);
  return {
    object,
    /** @param {number} id @param {Pose} pose */
    set(id, pose) {
      drawing.set(id, pose);
      standIns.set(id, pose);
    },
    /** A penguin in a cube of ice holds still; the cube is the frozen idea's on the board.
     *  @param {number} id @param {boolean} frozen */
    freeze: drawing.freeze,
    /** @param {number} dt seconds @param {boolean} calm */
    update(dt, calm) {
      drawing.update(dt, calm);
    },
    dispose() {
      drawing.dispose();
      standIns.dispose();
    },
  };
}
