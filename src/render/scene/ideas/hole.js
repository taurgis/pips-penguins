/**
 * @file The holes on the board: they lean with their floe, splash when a penguin
 * that slid in goes under, twinkle at a tap, and glow while the level is lost
 * because somebody will be left behind.
 */

import { keyOf, readLevel } from '../../../core/board.js';
import { createStudy } from '../../../core/solver.js';
import { planOf, spotAt } from '../../../shared/floe.js';
import { createHoles } from '../../figures/hole.js';
import { placeFor } from '../../places/index.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** Milliseconds of a frame for working out whether it can still be won. */
const THINK_MS = 1.5;
/** A penguin this far under the ice over a hole has gone in. */
const IN = -0.15;
const NEAR = 0.35;

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** The spots with a hole. @param {Level} level */
export const holesOf = (level) => [...readLevel(level).floor].flatMap((ground, spot) => (ground === 'o' ? [spot] : []));

/** @type {import('./index.js').BoardIdea} */
export const hole = {
  name: 'hole',
  uses: (level) => Boolean(level.floor?.join('').includes('o')),

  props(level, preset) {
    const plan = planOf(level);
    const floe = readLevel(level);
    const { ice, sea } = placeFor(level.place);
    const spots = holesOf(level);
    const holes = createHoles(spots.map((spot) => {
      const [x, z] = spotAt(level, spot);
      const n = floe.floes.findIndex(({ from, to }) => spot % floe.width >= from && spot % floe.width < to);
      return { x, z, middle: plan.floes[n].middle, floe: n };
    }), { preset, ice, sea });
    const { object } = holes;

    const study = createStudy(level);
    /** The position that was asked about last, and what came out. */
    let asked = '';
    let lost = false;
    /** Seconds that a turn still moves: the glow waits for it. */
    let quiet = 0;
    let shown = null;
    /** Who is under a hole now, so that each plunge splashes once. */
    const under = new Set();

    /** Whether somebody will be left behind from here. */
    function leftBehind(state) {
      if (!study.run(THINK_MS)) return false;
      const key = keyOf(level, state);
      if (key !== asked) {
        asked = key;
        lost = study.hopeless(state) === true && study.fewest(state) === 1;
      }
      return lost;
    }

    function watch(picture) {
      for (const [id, pose] of picture.poses) {
        if (!pose || pose.how !== 'dive' || pose.y > IN) {
          under.delete(id);
          continue;
        }
        if (under.has(id)) continue;
        const found = spots.findIndex((spot) => {
          const [x, z] = spotAt(level, spot);
          return Math.hypot(pose.x - x, pose.z - z) < NEAR;
        });
        if (found < 0) continue;
        under.add(id);
        holes.splash(found);
      }
    }

    const prop = {
      object,
      holes,
      /** @param {number} seconds */
      wait(seconds) {
        quiet = seconds;
      },
      update(picture, state, dt, calm) {
        shown = state;
        quiet = Math.max(0, quiet - dt);
        if (!calm) watch(picture);
        holes.glow(quiet === 0 && leftBehind(state));
        return holes.update(dt, calm, picture.leans);
      },
      refuse(what) {
        if (what.why !== 'hole' || !shown) return;
        for (const spot of [what.a, what.b]) {
          const found = spot === undefined ? -1 : spots.indexOf(spot);
          if (found >= 0) holes.sparkle(found);
        }
      },
      dispose() {
        holes.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(_turn, story, level) {
    held.get(level)?.wait(story.end);
  },
};
