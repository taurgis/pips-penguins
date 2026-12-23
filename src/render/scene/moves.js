/**
 * @file What moves: a turn, or the way back to an older position. The plan comes from `render/swim/`
 * and is played by `turning.js`. The rules are ahead of the picture, so ending a movement early is
 * only dropping what lies over it and putting the swimmers where the state says.
 */

import { planGlide, planTurn } from '../swim/index.js';
import { createTurning } from './turning.js';

/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {(cue: import('../../contracts.js').Cue, detail?: import('../../contracts.js').CueDetail) => void} OnCue */

/** @param {import('./frame.js').Now} now @param {any} parts */
export function createMoves(now, { hold, fingers, help, teach, targets, host, water, effects, glide, arrived, turned, guard, compose, stir }) {
  const { safely } = guard;
  const seat = () => targets.spot({ pip: now.state?.pip ?? null });
  /** The penguins that are not on the ice any more. */
  const swimmers = () => now.stage.crew.map((_, id) => id).filter((id) => !now.state.spots.includes(id));

  /** What moves is over. `early`: a finger did not wait, so everybody is put where the state says. */
  function endTurn(early = true) {
    const ended = now.turning;
    if (ended) {
      now.turning = null;
      now.carry = null;
      ended.finish();
      if (early) now.swim.settle(swimmers(), now.clock);
    }
    turned.done();
  }

  /**
   * Plan a movement and start to play it. A part that throws leaves the picture where the state says.
   * @param {() => ReturnType<typeof planTurn>} make @param {OnCue} heard
   */
  function start(make, heard) {
    const known = new Set(now.swim.landings);
    safely('turning', () => {
      const plan = make();
      const { water: sea } = now.stage.plan;
      now.turning = createTurning({
        plan,
        t0: now.clock,
        cue: (name, detail) => safely('sound', () => heard(name, detail)),
        landings: now.swim.landings.filter((land) => !known.has(land)),
        splash(x, z) {
          water.ring(x, z, 1);
          safely('effects', () => effects.splash(x, sea, z));
        },
      });
    });
  }

  /** Another position, without a story: a step back, or again. @param {State} state */
  function show(state) {
    if (!now.level) return;
    endTurn();
    arrived.done();
    glide.stop();
    hold.drop();
    fingers.clear();
    help.show(null);
    teach.hand(null);
    now.gaze = 0;
    const from = now.state;
    start(() => planGlide(now.stage, from, state, { swim: now.swim, t0: now.clock, calm: now.calm }), () => {});
    now.state = state;
    if (!now.turning) now.swim.settle(swimmers(), now.clock);
    if (from.pip !== state.pip) host.walk(seat());
    safely('turning', () => now.turning?.update(0, now.clock));
    compose();
    stir(0.3);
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
    fingers.clear();
    const leans = hold.leans.map((lean) => ({ x: lean.x, z: lean.z }));
    for (const lean of hold.leans) Object.assign(lean, { x: 0, z: 0 });
    start(() => planTurn(now.stage, turn, { swim: now.swim, t0: now.clock, calm, picked, held: taken?.k ?? 0 }), onCue);
    now.state = turn.state;
    if (turn.before.pip !== turn.state.pip) host.walk(seat());
    safely('teach', () => teach.turn(turn));
    const { turning } = now;
    if (!turning) {
      now.swim.settle(swimmers(), now.clock);
      compose();
      return Promise.resolve();
    }
    now.carry = { t: now.clock, leans };
    safely('ideas', () => turning.ideas(level, turn, calm));
    const ended = turned.wait();
    // What is due at once happens now, and the first picture is the one before the move.
    safely('turning', () => turning.update(0, now.clock));
    compose();
    return ended;
  }

  return { seat, swimmers, endTurn, show, play };
}
