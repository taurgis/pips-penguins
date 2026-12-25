/**
 * @file What moves: a turn, or the way back to an older position. The plan comes from `render/swim/`,
 * worked out a little each frame, and is played by `turning.js`. The rules are ahead of the picture,
 * so ending a movement early is only dropping what lies over it and putting the swimmers where the
 * state says.
 */

import { glideSteps, lay, planSwap, turnSteps } from '../swim/index.js';
import { paint } from './picture.js';
import { createTurning } from './turning.js';

/** Milliseconds of a frame that go into working out a plan. One piece of work is done in any case. */
const BUDGET_MS = 4;

/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} OnCue */

/** @param {import('./frame.js').Now} now @param {any} parts */
export function createMoves(now, { hold, fingers, help, teach, targets, host, water, effects, tumbles, glide, arrived, turned, guard, compose, stir }) {
  const { safely } = guard;
  const seat = () => targets.spot({ pip: now.state?.pip ?? null });
  /** The penguins that are not on the ice any more. */
  const swimmers = () => now.stage.crew.map((_, id) => id).filter((id) => !now.state.spots.includes(id));

  /**
   * The plan that is being worked out, if any. The clock does not go past `until` before it is there,
   * so nothing of it is skipped on a slow device.
   * @type {{ steps: Generator<void, any, void>, until: number, ready: (plan: any) => void } | null}
   */
  let pending = null;

  /** What moves is over. `early`: a finger did not wait, so everybody is put where the state says. */
  function endTurn(early = true) {
    const ended = now.turning;
    if (ended) {
      pending = null;
      now.turning = null;
      now.carry = null;
      ended.finish();
      if (early) {
        now.swim.settle(swimmers(), now.clock);
        tumbles.clear();
      }
    }
    turned.done();
  }

  /** A part that could not plan: the picture is where the state says. */
  function give() {
    endTurn();
    compose();
  }

  /** Go on with the plan for a little while. */
  function work() {
    if (!pending) return;
    const { steps, ready } = pending;
    const stop = performance.now() + BUDGET_MS;
    const next = safely('turning', () => {
      let step = steps.next();
      while (!step.done && performance.now() < stop) step = steps.next();
      return step;
    });
    if (!next) give();
    else if (next.done) {
      pending = null;
      safely('turning', () => ready(next.value));
      if (guard.broken('turning')) give();
    }
  }

  /**
   * Start to work out a movement. Until it is there, `sample` is what is seen of it.
   * @param {() => Generator<void, any, void>} make @param {(clock: number) => any} sample
   * @param {number} until the moment up to which `sample` is true
   * @param {OnCue} heard @param {(turning: ReturnType<typeof createTurning>, plan: any) => void} [made]
   */
  function start(make, sample, until, heard, made = () => {}) {
    const known = new Set(now.swim.landings);
    const t0 = now.clock;
    const steps = safely('turning', make);
    if (!steps) return;
    now.turning = { done: false, update: (dt, clock) => sample(clock), sample, finish() {} };
    pending = {
      steps,
      until,
      ready(plan) {
        const { water: sea } = now.stage.plan;
        const turning = createTurning({
          plan,
          t0,
          cue: heard,
          landings: now.swim.landings.filter((land) => !known.has(land)),
          splash(x, z) {
            water.ring(x, z, 1);
            safely('effects', () => effects.splash(x, sea, z));
          },
        });
        now.turning = turning;
        made(turning, plan);
        turning.update(now.clock - t0, now.clock);
      },
    };
  }

  /** Another position, without a story: a step back, or again. @param {State} state */
  function show(state) {
    if (!now.level) return;
    endTurn();
    tumbles.clear();
    arrived.done();
    glide.stop();
    hold.drop();
    fingers.clear();
    help.show(null);
    teach.hand(null);
    now.gaze = 0;
    const from = now.state;
    // the way back starts from floes at rest, also where a finger caught them rocking
    hold.settle(now.stage, from);
    compose();
    const t0 = now.clock;
    // While the way back is worked out, everybody stays as they were. The floes too: the lean of the
    // picture is the one that is kept up to date for the finger, so it is copied.
    const still = { ...now.picture, leans: now.picture.leans.map((lean) => ({ ...lean })) };
    start(() => glideSteps(now.stage, from, state, { swim: now.swim, t0, calm: now.calm }), () => still, t0, () => {});
    now.state = state;
    hold.settle(now.stage, state);
    if (!now.turning) now.swim.settle(swimmers(), now.clock);
    if (from.pip !== state.pip) host.walk(seat());
    compose();
    stir(0.3);
  }

  /**
   * The first moments of a turn, which need no plan: the two change places.
   * @param {Turn} turn @param {number} picked @param {import('../swim/carry.js').Grip|null} from
   */
  function swapping({ before, move }, picked, from) {
    const { stage, swim, calm, clock: t0 } = now;
    const swap = planSwap(stage, before, move.a, move.b, { picked, from, calm });
    const rests = stage.rests(before);
    return {
      until: t0 + swap.long,
      sample(/** @type {number} */ clock) {
        const picture = paint(stage, before, swim, clock, rests);
        for (const [id, pose] of swap.poses(clock - t0)) picture.poses.set(id, lay(stage, pose, rests));
        return picture;
      },
    };
  }

  /** @param {Turn} turn @param {OnCue} [onCue] */
  function play(turn, onCue = () => {}) {
    const { level, calm } = now;
    if (!level) return Promise.resolve();
    endTurn();
    arrived.done();
    glide.stop();
    help.show(null);
    now.gaze = 0;
    const { a, b } = turn.move;
    // where the finger had them, and who is lifted over whom
    const from = hold.take(a, b);
    const picked = from?.a ?? (fingers.last === b ? b : a);
    fingers.clear();
    // what the finger showed on top of how the floes lay; afterwards they lie as the state says
    const rests = now.stage.rests(turn.before);
    const leans = hold.leans.map((lean, floe) => ({ x: lean.x - rests[floe].x, z: lean.z - rests[floe].z }));
    hold.settle(now.stage, turn.state);
    const heard = (name, detail) => safely('sound', () => onCue(name, detail));
    const first = safely('turning', () => swapping(turn, picked, from));
    if (first) {
      const tumble = tumbles.next(calm);
      start(
        () => turnSteps(now.stage, turn, { swim: now.swim, t0: now.clock, calm, picked, from, tumble }),
        first.sample,
        first.until,
        // the swap is heard at once, below, and not a second time
        (name, detail) => { if (name !== 'swap') heard(name, detail); },
        (turning, plan) => {
          if (plan.fell) tumbles.fell(plan.fell.id, plan.fell.at);
          safely('ideas', () => turning.ideas(level, turn, calm));
        },
      );
    }
    now.state = turn.state;
    if (turn.before.pip !== turn.state.pip) host.walk(seat());
    safely('teach', () => teach.turn(turn));
    if (!now.turning) {
      now.swim.settle(swimmers(), now.clock);
      compose();
      return Promise.resolve();
    }
    now.carry = { t: now.clock, leans };
    const ended = turned.wait();
    heard('swap');
    // The first picture is the one before the move.
    compose();
    return ended;
  }

  return {
    seat,
    swimmers,
    endTurn,
    show,
    play,
    work,
    /** The clock stops here while a plan is being worked out. */
    get until() { return pending?.until ?? Infinity; },
  };
}
