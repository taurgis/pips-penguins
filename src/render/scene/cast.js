/**
 * @file What a level is made of on the screen besides its place: the penguins of its crew and the
 * signs round them. The penguins of the next level can be made ahead.
 */

import { createMarks, createPenguins, penguinSteps } from '../figures/index.js';
import { crewOf } from '../../core/board.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** Out of sight under the sea, for who is nowhere to be seen. */
const GONE = Object.freeze({ x: 0, y: -30, z: 0, turn: 0, how: /** @type {const} */ ('stand'), k: 0 });

/** @param {any} root */
export function createCast(root) {
  /** @type {ReturnType<typeof createPenguins>|null} */
  let penguins = null;
  /** @type {ReturnType<typeof createMarks>|null} */
  let marks = null;
  /** Those of the level to come. @type {{ level: Level, preset: QualityPreset, made: ReturnType<typeof createPenguins> }|null} */
  let next = null;
  /** @type {QualityPreset} */
  let quality = 'balanced';

  const make = (/** @type {Level} */ level, /** @type {QualityPreset} */ preset) => createPenguins(crewOf(level), { preset });

  function dropPenguins() {
    penguins?.object.removeFromParent();
    penguins?.dispose();
    penguins = null;
  }

  function dropNext() {
    next?.made.dispose();
    next = null;
  }

  function signs(/** @type {QualityPreset} */ preset) {
    if (marks && quality === preset) return marks;
    marks?.object.removeFromParent();
    marks?.dispose();
    quality = preset;
    marks = createMarks({ preset });
    root.add(marks.object);
    return marks;
  }

  return {
    get penguins() { return penguins; },
    get marks() { return marks; },
    /** @param {Level} level @param {QualityPreset} preset @param {any} into what the penguins hang in */
    load(level, preset, into) {
      dropPenguins();
      signs(preset);
      penguins = next?.level === level && next.preset === preset ? next.made : make(level, preset);
      if (next?.made === penguins) next = null;
      else dropNext();
      into.add(penguins.object);
    },
    /**
     * Place everybody for this picture.
     * @param {import('./picture.js').Picture} picture
     */
    write(picture) {
      if (!penguins) return;
      for (const [id, pose] of picture.poses) {
        penguins.freeze(id, picture.ice.includes(id));
        penguins.set(id, pose ?? GONE);
      }
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      penguins?.update(dt, calm);
      marks?.update(dt, calm);
    },
    /**
     * What a level needs, in small steps.
     * @param {Level|undefined} level @param {QualityPreset} preset @param {boolean} ahead keep them for later
     * @yields {() => unknown}
     */
    *steps(level, preset, ahead) {
      yield* penguinSteps(preset);
      yield () => { signs(preset).prepare(); };
      if (!level || !ahead) return;
      yield () => {
        if (next?.level === level && next.preset === preset) return;
        dropNext();
        next = { level, preset, made: make(level, preset) };
      };
    },
    dispose() {
      dropPenguins();
      dropNext();
      marks?.object.removeFromParent();
      marks?.dispose();
      marks = null;
    },
  };
}
