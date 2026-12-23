/**
 * @file Work done ahead, one small step at a time: Pip, the figures and the place of a level, and the
 * shader programs that draw them, so that no tap has to wait for them.
 */

import { act, allowed, start } from '../../core/rules.js';
import { createSwim, stageOf, turnSteps } from '../swim/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** Room for the programs of all materials: one a step. */
const PROGRAMS = 12;

/**
 * Make the shader programs of everything under `object`, one material a step.
 * @param {import('../../contracts.js').Engine} engine
 * @param {ReturnType<typeof import('./guard.js').createGuard>} guard
 */
function compiler(engine, { safely }) {
  return (/** @type {any} */ object) => {
    const renderer = engine.renderer;
    if (!renderer?.compile) return [];
    const meshes = new Map();
    object.traverse((node) => {
      if (node.material && !meshes.has(node.material)) meshes.set(node.material, node);
    });
    return [...meshes.values()].map((mesh) => () => safely('compile', () => {
      // Ask for its uniforms too: that waits for the program to be linked, here and not in a frame.
      for (const material of renderer.compile(mesh, engine.camera, engine.scene)) {
        /** @type {any} */ (renderer.properties.get(material)).currentProgram?.getUniforms();
      }
    }));
  };
}

/**
 * Work out the first turn of the plan once, unseen: the very first planning of a visit would
 * otherwise be far slower than every later one.
 * @param {Level} level @param {ReturnType<typeof import('./guard.js').createGuard>} guard
 * @yields {() => unknown}
 */
function* rehearsePlanning(level, { safely }) {
  const move = level.plan?.[0];
  /** What the steps share. @type {{ work: Generator<void, unknown, void>|null, done: boolean }} */
  const job = { work: null, done: false };
  yield () => safely('rehearsal', () => {
    const first = start(level);
    if (!move || !allowed(level, first, move)) return;
    const stage = stageOf(level);
    job.work = turnSteps(stage, act(level, first, move), { swim: createSwim(stage.lane, {}) });
  });
  // a step that throws ends the rehearsal and nothing else
  while (job.work && !job.done) {
    yield () => { job.done = safely('rehearsal', () => job.work.next().done) ?? true; };
  }
}

/**
 * The first level: everything it needs and nothing shown (contracts.js, `Board.prepare`).
 * @param {Object} parts
 * @param {Level} level @param {Place} place @param {QualityPreset} preset
 * @yields {() => unknown}
 */
export function* prepareSteps({ engine, guard, host, scenery, cast, ideas, root }, level, place, preset) {
  yield* host.steps(preset);
  yield* scenery.steps(place, level, preset);
  yield* cast.steps(level, preset, true);
  yield* ideas.steps(level, preset, compiler(engine, guard));
  yield* rehearsePlanning(level, guard);
  /** @type {(() => void)[]|null} */
  let programs = null;
  const compile = compiler(engine, guard);
  for (let i = 0; i < PROGRAMS; i += 1) {
    yield () => {
      programs ??= [root, ...scenery.objects(place, preset)].flatMap(compile);
      programs.shift()?.();
    };
  }
}

/**
 * A place or a level that is to come (contracts.js, `Board.ahead`).
 * @param {Object} parts
 * @param {Place} place @param {Level|undefined} level @param {QualityPreset} preset
 * @yields {() => unknown}
 */
export function* aheadSteps({ engine, guard, scenery, cast, ideas }, place, level, preset) {
  yield* scenery.steps(place, level, preset);
  if (!level) return;
  yield* cast.steps(level, preset, true);
  yield* ideas.steps(level, preset, compiler(engine, guard));
}
