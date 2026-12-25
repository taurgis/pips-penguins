/**
 * @file The penguin that a finger carries, and what `peek` says about it: it goes along with the finger
 * and its neighbour makes room (`render/swim/carry.js`), a ring lies where it would come down, rings show
 * who would jump and the floe already leans that way. Letting go puts it back, and a swap or a refusal
 * that follows at once goes on from where it was.
 */

import { carried, createGrip, followGoal, landed, landGoal, lay, restGoal, stepCarry } from '../swim/index.js';
import { toward } from './motion.js';

/** @typedef {import('../../contracts.js').Finger} Finger */
/** @typedef {import('../../contracts.js').Peek} Peek */
/** @typedef {import('../../contracts.js').Spot} Spot */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */
/** @typedef {import('../swim/carry.js').Grip} Grip */

/** How fast a floe follows what the finger shows. */
const LEAN_RATE = 9;

export function createHold() {
  /** @type {{ grip: Grip, state: State, finger: Finger|null, peek: Peek|null, up: boolean }|null} */
  let held = null;
  /** The floes as they lean for the finger, and coming back. @type {import('../../contracts.js').Lean[]} */
  let leans = [];
  let still = false;
  let moving = false;
  /** How the floes lie for the state that was seen last. */
  let lain = { state: /** @type {State|null} */ (null), leans: /** @type {import('../../contracts.js').Lean[]} */ ([]) };
  const rest = (/** @type {Stage} */ stage, /** @type {State} */ state) => {
    if (lain.state !== state) lain = { state, leans: stage.rests(state) };
    return lain.leans;
  };

  /** Who would jump, while letting go would do it. @returns {Extract<Peek, { ok: true }>|null} */
  const shows = () => (held?.up && held.finger?.go && held.peek?.ok ? held.peek : null);

  /** The one that stands on `spot`, also when it was still on its way back. @param {Stage} stage @param {State} state @param {Spot} spot */
  function lift(stage, state, spot) {
    if (held?.grip.a !== spot || held.state !== state) held = { grip: createGrip(stage, state, spot), state, finger: null, peek: null, up: true };
    held.up = true;
    return held;
  }

  return {
    /** A new level. @param {number} floes */
    clear(floes = leans.length) {
      held = null;
      moving = false;
      lain = { state: null, leans: [] };
      leans = Array.from({ length: floes }, () => ({ x: 0, z: 0, y: 0 }));
    },
    /** The floes lie at once as they do in `state`. @param {Stage} stage @param {State} state */
    settle(stage, state) {
      rest(stage, state).forEach((lean, floe) => Object.assign(leans[floe], lean));
    },
    get leans() { return leans; },
    get busy() { return held !== null || moving; },
    /** A finger rests on the penguin there. @param {Stage} stage @param {State} state @param {Spot} spot */
    grab(stage, state, spot) {
      Object.assign(lift(stage, state, spot), { finger: null, peek: null });
    },
    /** The finger carries it. @param {Stage} stage @param {State} state @param {Spot} spot @param {Finger} finger @param {Peek|null} peek */
    hold(stage, state, spot, finger, peek) {
      Object.assign(lift(stage, state, spot), { finger, peek });
    },
    /** Let go: they go back. */
    let() {
      if (held) held.up = false;
    },
    /** A swap or a refusal takes over: where a finger had the one on `a` or `b`, or null when it had neither.
     *  @returns {Grip|null} */
    take(/** @type {Spot} */ a, /** @type {Spot} */ b) {
      const grip = held && (held.grip.a === a || held.grip.a === b) ? held.grip : null;
      held = null;
      return grip;
    },
    drop() {
      held = null;
    },
    /** @param {Stage} stage @param {State} state @param {number} dt @param {boolean} calm */
    update(stage, state, dt, calm) {
      still = calm;
      if (held) {
        const { grip, state: seen, finger, up } = held;
        const goal = !up ? landGoal(stage, seen, grip, grip.a) : finger ? followGoal(stage, seen, grip, finger) : restGoal();
        stepCarry(stage, grip, goal, dt, calm);
        if (!up && landed(grip)) held = null;
      }
      const goals = stage.shown(rest(stage, state), shows());
      moving = false;
      leans.forEach((lean, floe) => {
        const goal = goals[floe];
        const height = goal.y ?? 0;
        lean.x = calm ? goal.x : toward(lean.x, goal.x, LEAN_RATE, dt);
        lean.y = calm ? height : toward(lean.y ?? 0, height, LEAN_RATE, dt);
        lean.z = calm ? goal.z : toward(lean.z, goal.z, LEAN_RATE, dt);
        // as good as there is there: it may not stop a hair short
        if (Math.abs(lean.x - goal.x) + Math.abs(lean.z - goal.z) + Math.abs((lean.y ?? 0) - height) > 0.002) moving = true;
        else Object.assign(lean, { x: goal.x, y: height, z: goal.z });
      });
    },
    /** Who is carried and who makes room, laid over the picture. @param {Stage} stage @param {import('./picture.js').Picture} out */
    apply(stage, out) {
      if (!held) return;
      for (const [id, pose] of carried(stage, held.grip, still)) out.poses.set(id, lay(stage, pose, out.leans));
      // The neighbour that cannot make room flaps under the one that hangs over it.
      const { grip, state, finger, up } = held;
      const full = up && !still && !grip.stuck && finger && !finger.ok && finger.b !== null && finger.go ? state.spots[finger.b] : null;
      const pose = full === null ? null : out.poses.get(full);
      if (full !== null && pose && stage.crew[full].kind === 'penguin' && !state.ice.includes(full)) out.poses.set(full, { ...pose, wobble: 0.7 });
    },
    /** @returns {Spot[]} the spots whose penguins would jump */
    get out() { return shows()?.out ?? []; },
    /** The spot where the one that is carried would come down, or null. @returns {Spot|null} */
    get lands() {
      if (!held?.up || !held.finger || held.grip.stuck) return null;
      return held.finger.go && held.finger.ok ? held.finger.b : held.grip.a;
    },
    /** Where the one that is carried is, or null. @param {Stage} stage @returns {[number, number]|null} */
    at(stage) {
      if (!held?.up) return null;
      const [x, z] = stage.ground(held.grip.a);
      return [x + held.grip.x, z + held.grip.z];
    },
  };
}
