/**
 * @file One movement while it plays: a turn, or the way back of a step back. Everybody's place comes
 * from the plan of `render/swim/`; here its moments are told at the right time: the cues, the rings
 * and splashes where somebody comes down, and what the ideas add.
 */

import { createTimeline } from 'pips-engine/world/timeline.js';
import { BOARD_IDEAS } from './ideas/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Cue} Cue */
/** @typedef {import('../../contracts.js').CueDetail} CueDetail */
/** @typedef {ReturnType<typeof import('../swim/turn.js').planTurn>} Plan */

/**
 * @param {Object} what
 * @param {Plan} what.plan @param {number} what.t0 the clock at its start
 * @param {(cue: Cue, detail?: CueDetail) => void} what.cue
 * @param {{ x: number, z: number, t: number }[]} what.landings where somebody comes down in this plan
 * @param {(x: number, z: number) => void} what.splash
 */
export function createTurning({ plan, t0, cue, landings, splash }) {
  const line = createTimeline();
  for (const one of plan.cues) line.at(one.t - t0, () => cue(one.cue, one.detail));
  for (const land of landings) line.at(land.t - t0, () => splash(land.x, land.z));
  line.until(plan.end - t0);

  return {
    plan,
    get done() { return line.done; },
    /** The moments of the ideas of this level. @param {Level} level @param {import('../../contracts.js').Turn} turn @param {boolean} calm */
    ideas(level, turn, calm) {
      const rows = plan.cues.filter((one) => one.cue === 'row').map((one) => one.t - t0);
      for (const idea of BOARD_IDEAS) {
        if (idea.uses(level)) idea.turn?.(turn, { calm, end: plan.end - t0, rows, at: line.at, span: line.span, cue }, level);
      }
    },
    /** What is due by now, and the picture of the moment. @param {number} dt @param {number} clock */
    update(dt, clock) {
      line.update(dt);
      return plan.sample(Math.min(clock, plan.end));
    },
    /** Picture of the moment, without moving on. @param {number} clock */
    sample: (clock) => plan.sample(Math.min(clock, plan.end)),
    /** Cut short: nothing that was still to be heard is heard. */
    finish() {
      line.finish();
    },
  };
}
