/**
 * @file The bookkeeping of a plan: for every figure what it does from which moment on, for every floe
 * how it leans, and the moments for the sounds. `sample(t)` is the whole picture of one moment.
 */

import { AIR, AIRBORNE, SKIM } from './dive.js';
import { between, bodyOf, toBox, unlean } from './gap.js';
import { ease, mixLean, onFloe } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Cue} Cue */
/** @typedef {import('../../contracts.js').CueDetail} CueDetail */
/** @typedef {ReturnType<typeof import('./pool.js').createSwim>} Swim */
/** @typedef {{ from: number, floe: number|null, pose: ((t: number) => Pose) | null }} Segment `pose` null: in the sea */

/** Two whose feet are further apart than this, in any direction, cannot touch. */
const APART = 4.5;

/** @param {Stage} stage @param {import('../../contracts.js').State} state @param {Swim} swim */
export function timeline(stage, state, swim) {
  /** @type {Map<number, Segment[]>} */
  const moves = new Map();
  const spots = stage.spotsOf(state);
  stage.crew.forEach((_, id) => {
    const spot = spots.get(id);
    const standing = spot === undefined ? null : stage.standing(spot);
    moves.set(id, [{ from: -Infinity, floe: spot === undefined ? null : stage.floeOf(spot), pose: standing && (() => standing) }]);
  });
  /** @type {{ floe: number, from: number, to: number, at: (t: number) => import('../../contracts.js').Lean }[]} */
  const leans = [];
  /** How each floe lies when nothing moves it, from which moment, and how long it takes to get there. */
  const rests = stage.rests(state).map((lean) => [{ from: -Infinity, lean, long: 0 }]);
  /** `known`: only those that were booked first. */
  const restAt = (/** @type {number} */ floe, /** @type {number} */ t, known = rests[floe].length) => {
    const list = rests[floe];
    let i = known - 1;
    while (i > 0 && list[i].from > t) i -= 1;
    const { from, lean, long } = list[i];
    return !i || t >= from + long ? lean : mixLean(list[i - 1].lean, lean, ease((t - from) / long));
  };
  /** @type {{ t: number, cue: Cue, detail?: CueDetail }[]} */
  const cues = [];
  let tight = 0;
  /** When each who was frozen is out of the ice, and when a step back freezes one again. */
  const thaws = /** @type {Map<number, number>} */ (new Map());
  const freezes = /** @type {Map<number, number>} */ (new Map());
  const frozenAt = (/** @type {number} */ t) => [
    ...state.ice.filter((id) => !((thaws.get(id) ?? Infinity) <= t)),
    ...[...freezes].filter(([, from]) => from <= t).map(([id]) => id),
  ];

  const segment = (/** @type {number} */ id, /** @type {number} */ t) => {
    const list = /** @type {Segment[]} */ (moves.get(id));
    for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].from <= t) return list[i];
    return list[0];
  };
  /** The newest that moves it now. `known`: only those that were booked first, for how it would go on. */
  const leanAt = (/** @type {number} */ floe, /** @type {number} */ t, known = leans.length,
    /** @type {number|undefined} */ rested = undefined) => {
    for (let i = known - 1; i >= 0; i -= 1) {
      const lean = leans[i];
      if (lean.floe === floe && t >= lean.from && t <= lean.to) return lean.at(t);
    }
    return restAt(floe, t, rested);
  };

  /** @returns {Pose|null} where a figure is at `t`, or null when it is nowhere to be seen */
  function pose(id, t, landing) {
    const seg = segment(id, t);
    if (!seg.pose) return swim.pose(id, t, landing ? [landing] : undefined);
    const local = seg.pose(t);
    if (seg.floe === null) return local;
    return onFloe(local, leanAt(seg.floe, t), stage.plan.floes[seg.floe].middle);
  }

  /** Those who stand still keep the same pose, so their balls are made once. */
  const built = [new WeakMap(), new WeakMap()];
  function bodyAt(/** @type {number} */ id, /** @type {Pose} */ at, /** @type {boolean} */ frozen) {
    const cache = built[frozen ? 1 : 0];
    if (!cache.has(at)) cache.set(at, bodyOf(stage.balls(id, frozen), at));
    return cache.get(at);
  }

  /**
   * Everybody who can be seen at `t`, as balls, with the blocks on the ice. `near`: only those who
   * could touch somebody there.
   * @param {number} t @param {{ skip?: number, landing?: any, standing?: number[], near?: Pose }} [options]
   */
  function bodies(t, { skip = -1, landing = undefined, standing = [], near = undefined } = {}) {
    const ice = frozenAt(t);
    const found = stage.blocks.map((block) => block.body);
    for (const id of moves.keys()) {
      if (id === skip) continue;
      const at = standing.includes(id) ? segment(id, -Infinity).pose && pose(id, t, landing) : pose(id, t, landing);
      if (!at || (near && (Math.abs(at.x - near.x) > APART || Math.abs(at.z - near.z) > APART || Math.abs(at.y - near.y) > APART))) continue;
      const body = bodyAt(id, at, ice.includes(id));
      if (body) found.push(body);
    }
    return found;
  }

  return {
    /** A figure does this from `from` on. `floe`: in the coordinates of that floe, which may lean. */
    move(id, /** @type {number} */ from, /** @type {(t: number) => Pose} */ to, floe = null) {
      moves.get(id)?.push({ from, floe, pose: to });
    },
    /** It stands still from `from` on. */
    rest(id, /** @type {number} */ from, /** @type {Pose} */ standing, /** @type {number} */ floe) {
      moves.get(id)?.push({ from, floe, pose: () => standing });
    },
    /** It is in the sea from `from` on; the swimmers know where. */
    gone(id, /** @type {number} */ from) {
      moves.get(id)?.push({ from, floe: null, pose: null });
    },
    lean(floe, from, to, at) {
      leans.push({ floe, from, to, at });
    },
    /** A floe lies like this from `from` on, and takes `long` seconds to get there. */
    rested(floe, /** @type {number} */ from, /** @type {import('../../contracts.js').Lean} */ lean, long = 0) {
      rests[floe].push({ from, lean, long });
    },
    restAt,
    /** How the floes would go on if nothing more were booked. */
    going() {
      const known = leans.length;
      const rested = rests.map((list) => list.length);
      return (/** @type {number} */ floe, /** @type {number} */ t) => leanAt(floe, t, known, rested[floe]);
    },
    leanAt,
    cue(t, cue, detail) {
      cues.push({ t, cue, detail });
    },
    thaw(/** @type {number} */ id, /** @type {number} */ t) {
      thaws.set(id, t);
    },
    freeze(/** @type {number} */ id, /** @type {number} */ t) {
      freezes.set(id, t);
    },
    tight(/** @type {boolean} */ is) {
      if (is) tight += 1;
    },
    bodies,
    /**
     * Whether a slide that starts at `go` keeps clear of those who are still in the air: of those who
     * slide, of those who stand and rise with the floe, and of the ice itself as it leans.
     * @param {Pick<ReturnType<typeof import('./slide.js').planSlide>, 'tracks'|'end'>} slide
     * @param {(floe: number, t: number) => { x: number, z: number }} leaning how the floes will lean, from `go`
     */
    *fits(slide, /** @type {number} */ go, /** @type {Set<number>} */ flying, leaning, until = slide.end) {
      for (let t = 0, n = 0; t <= until; t += AIRBORNE, n += 1) {
        if (n % 12 === 11) yield;
        const riding = [...moves.keys()].flatMap((id) => {
          const track = slide.tracks.get(id);
          const seg = segment(id, go);
          if (!track && (flying.has(id) || seg.floe === null || !seg.pose)) return [];
          const floe = track ? track.floe : /** @type {number} */ (seg.floe);
          const local = track ? track.pose(t) : /** @type {(t: number) => Pose} */ (seg.pose)(go + t);
          const body = bodyOf(stage.balls(id, !track && frozenAt(go + t).includes(id)), onFloe(local, leaning(floe, t), stage.plan.floes[floe].middle));
          return body ? [body] : [];
        });
        for (const id of flying) {
          const at = segment(id, go + t).pose?.(go + t);
          const body = at && bodyOf(stage.balls(id), at);
          if (!body) continue;
          if (riding.some((other) => between(body, other) < AIR)) return false;
          const sunk = stage.ice.some((box, floe) =>
            toBox(unlean(body, leaning(floe, t), stage.plan.floes[floe].middle), box) < -SKIM);
          if (sunk) return false;
        }
      }
      return true;
    },
    /** @param {number} end */
    finish(end) {
      cues.sort((a, b) => a.t - b.t);
      return {
        end,
        cues,
        /** How many divers found no clear way. The gap test says whether it matters. */
        tight,
        pose,
        leanAt,
        bodies,
        /** Who is still in a cube of ice at `t`. */
        frozenAt,
        /** The whole picture of one moment. */
        sample(/** @type {number} */ t) {
          /** @type {Map<number, Pose|null>} */
          const poses = new Map();
          for (const id of moves.keys()) poses.set(id, pose(id, t));
          return { poses, leans: stage.plan.floes.map((_, floe) => leanAt(floe, t)), ice: frozenAt(t) };
        },
      };
    },
  };
}
