/**
 * @file What moves: a turn, or the way back to an older position. The plan comes from `render/swim/`,
 * worked out a little each frame, and is played by `turning.js`. The rules are ahead of the picture,
 * so ending a movement early is only dropping what lies over it and putting the swimmers where the
 * state says.
 */

import { glideSteps, planSwap, turnSteps } from '../swim/index.js';
import { SWAP_CALM_S, SWAP_S } from '../swim/swap.js';
import { clamp01 } from './motion.js';
import { FLAT, paint } from './picture.js';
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
    compose();
    const from = now.state;
    const t0 = now.clock;
    // While the way back is worked out, everybody stays as they were.
    const still = now.picture;
    start(() => glideSteps(now.stage, from, state, { swim: now.swim, t0, calm: now.calm }), () => still, t0, () => {});
    now.state = state;
    if (!now.turning) now.swim.settle(swimmers(), now.clock);
    if (from.pip !== state.pip) host.walk(seat());
    compose();
    stir(0.3);
  }

  /**
   * The first moments of a turn, which need no plan: the two change places.
   * @param {Turn} turn @param {number} picked @param {number} held
   */
  function swapping({ before, move }, picked, held) {
    const { stage, swim, calm, clock: t0 } = now;
    const swap = planSwap(stage, before, move.a, move.b, picked);
    const long = (calm ? SWAP_CALM_S : SWAP_S) * (1 - held);
    const level = stage.plan.floes.map(() => FLAT);
    return {
      until: t0 + long,
      sample(/** @type {number} */ clock) {
        const picture = paint(stage, before, swim, clock, level);
        const k = long > 0 ? clamp01(held + ((clock - t0) / long) * (1 - held)) : 1;
        for (const id of swap.ids) picture.poses.set(id, swap.at(id, k));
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
    const taken = hold.take(a, b);
    const picked = taken?.picked ?? (fingers.last === b ? b : a);
    const held = taken?.k ?? 0;
    fingers.clear();
    const leans = hold.leans.map((lean) => ({ x: lean.x, z: lean.z }));
    for (const lean of hold.leans) Object.assign(lean, { x: 0, z: 0 });
    const heard = (name, detail) => safely('sound', () => onCue(name, detail));
    const first = safely('turning', () => swapping(turn, picked, held));
    if (first) {
      const tumble = tumbles.next(calm);
      start(
        () => turnSteps(now.stage, turn, { swim: now.swim, t0: now.clock, calm, picked, held, tumble }),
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
