/**
 * @file The things of the ideas of the level on the board (`ideas/index.js`): made with the level,
 * updated each frame, freed with it.
 */

import { BOARD_IDEAS } from './ideas/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** @param {any} root @param {ReturnType<typeof import('pips-engine/world/guard.js').createGuard>} guard */
export function createThings(root, { safely }) {
  /** @type {{ idea: import('./ideas/index.js').BoardIdea, prop: import('./ideas/index.js').Prop|null }[]} */
  let here = [];

  function clear() {
    for (const { idea, prop } of here) {
      safely(idea.name, () => {
        prop?.object.removeFromParent();
        prop?.dispose();
      });
    }
    here = [];
  }

  return {
    clear,
    /** @param {Level} level @param {QualityPreset} preset */
    load(level, preset) {
      clear();
      for (const idea of BOARD_IDEAS) {
        if (!safely(idea.name, () => idea.uses(level))) continue;
        const prop = safely(idea.name, () => idea.props?.(level, preset)) ?? null;
        if (prop) root.add(prop.object);
        here.push({ idea, prop });
      }
    },
    /** @param {import('./picture.js').Picture} picture @param {import('../../contracts.js').State} state @param {Level} level */
    dress(picture, state, level) {
      for (const { idea, prop } of here) safely(idea.name, () => idea.dress?.(picture, state, level, prop));
    },
    /** True while one of them needs every frame. */
    update(picture, state, dt, calm) {
      let busy = false;
      for (const { idea, prop } of here) busy = safely(idea.name, () => prop?.update?.(picture, state, dt, calm)) === true || busy;
      return busy;
    },
    /** @param {{ a: number, b?: number, why: import('../../contracts.js').Why }} what */
    refuse(what) {
      for (const { idea, prop } of here) safely(idea.name, () => prop?.refuse?.(what));
    },
    /**
     * @param {Level} level @param {QualityPreset} preset @param {(object: any) => (() => void)[]} compile
     * @yields {() => unknown}
     */
    *steps(level, preset, compile) {
      for (const idea of BOARD_IDEAS) if (idea.uses(level)) yield* idea.steps?.(preset, compile) ?? [];
    },
  };
}
