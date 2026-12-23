/**
 * @file The sea elephant on the board: it is drawn where the picture says it is
 * (`render/swim/` slides it), and it yawns when somebody dives right beside it,
 * when it holds its side down, and when a child tries to move it.
 */

import { Group } from 'three';
import { crewOf, neighbours, readLevel } from '../../../core/board.js';
import { createElephant } from '../../figures/elephant.js';
import { elephantShape } from '../../figures/elephant-shape.js';

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').Turn} Turn */

/** Seconds after a row starts that it yawns: the divers are off by then. */
const AFTER_S = 0.18;

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/**
 * Who yawns at each link of a turn: an elephant with a diver right beside it,
 * and one that keeps its floe level. Each yawns once.
 * @param {Level} level @param {Turn} turn @param {number[]} ids the elephants
 * @returns {{ link: number, id: number }[]}
 */
export function whoYawns(level, turn, ids) {
  const { width, floes } = readLevel(level);
  const floeOf = (spot) => floes.findIndex(({ from, to }) => spot % width >= from && spot % width < to);
  const done = new Set();
  const found = [];
  turn.links.forEach((link, i) => {
    const spots = i ? turn.links[i - 1].state.spots : turn.before.spots;
    for (const id of ids) {
      const spot = spots.indexOf(id);
      if (done.has(id) || spot < 0) continue;
      const beside = neighbours(level, spot).some((near) => link.out.some((diver) => diver.spot === near));
      if (!beside && link.held[floeOf(spot)] !== 'elephant') continue;
      done.add(id);
      found.push({ link: i, id });
    }
  });
  return found;
}

/** @type {import('./index.js').BoardIdea} */
export const elephant = {
  name: 'elephant',
  uses: (level) => level.rows.some((row) => row.includes('E')),

  *steps(preset, compile) {
    yield () => { elephantShape(preset); };
    const one = createElephant({ preset });
    one.set({ x: 0, y: 0, z: 0, turn: 0, how: 'stand', k: 0 });
    yield* compile(one.object);
    yield () => { one.dispose(); };
  },

  props(level, preset) {
    const object = new Group();
    object.name = 'sea elephants';
    const beasts = new Map(crewOf(level).flatMap((figure, id) => {
      if (figure.kind !== 'elephant') return [];
      const beast = createElephant({ preset, seed: id });
      object.add(beast.object);
      return [[id, beast]];
    }));
    /** The state that was painted last, so that a refusal finds who is meant. */
    let shown = null;
    let still = false;
    const prop = {
      object,
      beasts,
      update(picture, state, dt, calm) {
        shown = state;
        still = calm;
        let busy = false;
        for (const [id, beast] of beasts) {
          beast.set(picture.poses.get(id) ?? null);
          beast.update(dt, calm);
          busy ||= beast.busy;
        }
        return busy;
      },
      /** @param {number} id */
      yawn(id) {
        // In calm motion it keeps lying still; the sound still tells.
        if (!still) beasts.get(id)?.yawn();
      },
      refuse(what) {
        if (what.why !== 'elephant' || !shown) return;
        for (const spot of [what.a, what.b]) {
          const id = spot === undefined ? null : shown.spots[spot];
          if (id !== null) prop.yawn(id);
        }
      },
      dispose() {
        for (const beast of beasts.values()) beast.dispose();
        object.clear();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    for (const { link, id } of whoYawns(level, turn, [...prop.beasts.keys()])) {
      story.at((story.rows[link] ?? 0) + AFTER_S, () => {
        prop.yawn(id);
        story.cue('heavy');
      });
    }
  },
};
