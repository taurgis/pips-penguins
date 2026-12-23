/**
 * @file Frozen penguins on the board. A penguin in a cube of ice stands still and blinks
 * (`figures/penguins.js`). When somebody dives from a spot right beside it, the cube cracks, drops
 * its pieces and melts into a puddle, before the penguin moves. A step back freezes it again.
 *
 * A frozen penguin never slides, so its cube stays on the spot where it started, on a floe that
 * may lean. A tap on it shakes the penguin inside (`fingers.js`); the ice stands still.
 */

import { crewOf, readLevel } from '../../../core/board.js';
import { start } from '../../../core/rules.js';
import { planOf, spotAt } from '../../../shared/floe.js';
import { createCubes, cubeSteps } from '../../figures/frozen.js';
import { onFloe, stand } from '../../swim/pose.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** From the row that dives beside it until the cube starts to go, and how long that takes. Together
 *  0.4 s: then the gap test counts it as gone (`render/swim/turn.js`, `THAW_S`). */
const CRACK_S = 0.1;
const MELT_S = 0.3;
/** Seconds the puddle stays after its cube, and a cube takes to freeze round its penguin again. */
const PUDDLE_S = 1.4;
const FREEZE_S = 0.22;

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** Those who are frozen at the start of the level. */
const frozenOf = (/** @type {Level} */ level) => start(level).ice;

/** @type {import('./index.js').BoardIdea} */
export const frozen = {
  name: 'frozen',
  uses: (level) => frozenOf(level).length > 0,

  steps: (preset, compile) => cubeSteps(preset, compile),

  props(level, preset) {
    const plan = planOf(level);
    const { width } = readLevel(level);
    const crew = crewOf(level);
    const cubes = createCubes(frozenOf(level).length, preset);
    const each = frozenOf(level).map((id) => {
      const spot = crew[id].at;
      const [x, z] = spotAt(level, spot);
      return {
        id,
        floe: level.floes && spot % width >= width / 2 ? 1 : 0,
        foot: stand({ x, y: 0, z }),
        /** 0 whole to 1 melted, while a turn plays. */
        melt: 0,
        /** Seconds since its puddle was left, or null. */
        puddle: /** @type {number|null} */ (null),
        /** 0 to 1 as it freezes round its penguin again; null before the first picture. */
        grown: /** @type {number|null} */ (null),
        shown: false,
      };
    });
    const of = (/** @type {number} */ id) => each.find((one) => one.id === id);
    let calm = false;

    const prop = {
      object: cubes.object,
      plan,
      each,
      cubes,
      of,
      /** The turn is over, or a finger did not wait for it: nothing is half melted. */
      settle() {
        for (const one of each) one.melt = 0;
      },
      update(_picture, _state, dt, still) {
        calm = still;
        let busy = false;
        for (const one of each) {
          if (one.puddle !== null) {
            one.puddle += dt;
            if (one.puddle >= PUDDLE_S) one.puddle = null;
            busy = true;
          }
          if (one.shown && one.grown !== null && one.grown < 1) {
            one.grown = Math.min(1, one.grown + dt / FREEZE_S);
            busy = true;
          }
        }
        return busy;
      },
      /** Draw every cube for this picture. @param {import('../picture.js').Picture} picture */
      draw(picture) {
        each.forEach((one, i) => {
          const inIce = picture.ice.includes(one.id);
          const shown = inIce && one.melt < 1;
          // back again after a step back: it freezes round the penguin; at the start it just is there
          if (shown && !one.shown) {
            one.grown = one.grown === null || calm ? 1 : 0;
            one.puddle = null;
          }
          one.shown = shown;
          if (one.grown === null) one.grown = 1;
          const lean = picture.leans[one.floe] ?? { x: 0, z: 0 };
          const since = one.puddle;
          const water = one.melt > 0 ? one.melt : since === null ? 0 : 1 - (since / PUDDLE_S) ** 3;
          cubes.set(i, onFloe(one.foot, lean, plan.floes[one.floe].middle), {
            block: shown ? 0.82 + 0.18 * one.grown : 0,
            melt: one.melt < 1 ? one.melt : 0,
            puddle: shown && !one.melt ? 0 : water,
            still: calm,
          });
        });
        cubes.done();
      },
      dispose() {
        cubes.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  dress(picture, _state, _level, prop) {
    prop?.draw(picture);
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    turn.links.forEach((link, i) => {
      for (const id of link.thaw) {
        const one = prop.of(id);
        if (!one) continue;
        const from = (story.rows[i] ?? 0) + CRACK_S;
        // in calm motion it only gets smaller, without cracks that fly about
        story.span(from, MELT_S, (k) => {
          one.melt = Math.max(k, 0.001);
          if (k >= 1) one.puddle = 0;
        });
      }
    });
    story.at(story.end, () => prop.settle(), { keep: true });
  },
};
