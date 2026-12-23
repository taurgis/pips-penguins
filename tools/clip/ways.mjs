/**
 * The ways of playing that the gap test goes through: the plan of a level, random ways, a finger that
 * does not wait, a step back and Again in the middle of a turn, and a finger that holds. Each way is
 * played through the very plans that the board draws (src/render/swim/) and measured 25 times a second.
 */

import { act, moves, peek, start } from '../../src/core/rules.js';
import { leanOf, LEAN_HELD } from '../../src/shared/floe.js';
import { createSwim, planGlide, planSwap, planTurn, stageOf } from '../../src/render/swim/index.js';
import { onFloe } from '../../src/render/swim/pose.js';
import { createReport, measure } from './measure.mjs';

export const FRAME = 0.04;

/** A small repeatable generator (mulberry32). */
export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Who is in the sea in this state. */
const swimmersOf = (stage, state) => stage.crew.map((_, id) => id).filter((id) => !state.spots.includes(id));

/**
 * A game on one level: the clock, the swimmers and the report. `tamper` changes a pose before it is
 * measured (with the plan and the swimmers), to show that the test sees a mistake.
 */
export function game(level, { report = createReport(), tamper = null, calm = false } = {}) {
  const stage = stageOf(level);
  const swim = createSwim(stage.lane, { calm });
  let now = 0;
  let turns = 0;

  /** Measure a plan from now until `until` seconds after its start. */
  function watch(plan, from, to, pip, way) {
    for (let t = from; t < to; t += FRAME) {
      const { poses, leans, ice } = plan.sample(t);
      if (tamper) for (const [id, pose] of poses) poses.set(id, pose && tamper(id, pose, t, plan, swim));
      measure({ stage, poses, leans, ice, pip, report, when: { level: level.id, way, t: +(t - from).toFixed(2) } });
    }
  }

  return {
    level,
    stage,
    swim,
    report,
    get now() { return now; },
    /** Everybody in the sea as this state says, at once. */
    settle(state) {
      swim.settle(swimmersOf(stage, state), now);
    },
    /** A turn, or only the first `part` of it. */
    turn(turn, way, part = 1) {
      // somebody may fall in every turn, a different one each time
      const plan = planTurn(stage, turn, { swim, t0: now, calm, tumble: calm ? undefined : (turns += 1) });
      if (plan.fell) report.falls += 1;
      const stop = now + (plan.end - now) * part;
      watch(plan, now, stop + (part === 1 ? 0.6 : 0), turn.state.pip, way);
      now = stop + (part === 1 ? 0.6 : 0);
      return plan;
    },
    /** A step back or Again. */
    glide(from, to, way) {
      const plan = planGlide(stage, from, to, { swim, t0: now, calm });
      watch(plan, now, plan.end + 0.6, to.pip, way);
      now = plan.end + 0.6;
      return plan;
    },
    /** A finger takes the swap of `a` and `b` as far as `far`, with the lean that shows. */
    hold(state, a, b, far, way) {
      const found = peek(level, state, a, b);
      const swap = planSwap(stage, state, a, b, a);
      const spots = stage.spotsOf(state);
      for (let k = 0; k <= far; k += 0.04) {
        const amount = found.ok && k >= 0.33 ? LEAN_HELD : 0;
        const leans = stage.plan.floes.map(({ half }, floe) => leanOf(found.ok ? found.tips[floe] : null, amount, half));
        const poses = new Map();
        stage.crew.forEach((_, id) => {
          const spot = spots.get(id);
          if (spot === undefined) {
            poses.set(id, swim.pose(id, now));
            return;
          }
          const floe = stage.floeOf(spot);
          const local = swap.ids.includes(id) ? swap.at(id, k) : stage.standing(spot);
          const inAir = swap.across && swap.ids.includes(id);
          poses.set(id, inAir ? local : onFloe(local, leans[floe], stage.plan.floes[floe].middle));
        });
        measure({ stage, poses, leans, ice: state.ice, pip: state.pip, report, when: { level: level.id, way, k: +k.toFixed(2) } });
        now += FRAME;
      }
    },
    /** Time goes by with everybody in the sea; at the end of a level some leap. */
    party(state, seconds, way, step = FRAME, leaping = true) {
      swim.settle(swimmersOf(stage, state), now);
      swim.party(leaping);
      for (let t = 0; t < seconds; t += step) {
        const poses = new Map(stage.crew.map((_, id) => [id, state.spots.includes(id) ? stage.standing(state.spots.indexOf(id)) : swim.pose(id, now + t)]));
        measure({ stage, poses, leans: stage.plan.floes.map(() => ({ x: 0, z: 0 })), ice: state.ice, pip: state.pip, report, when: { level: level.id, way, t: +t.toFixed(1) } });
      }
      swim.party(false);
      now += seconds;
    },
  };
}

/** The turns of the plan of a level. */
function planned(level) {
  const turns = [];
  let state = start(level);
  for (const move of level.plan ?? []) {
    const turn = act(level, state, move);
    turns.push(turn);
    state = turn.state;
  }
  return turns;
}

/** Turns picked by chance until nothing more can be swapped. */
function chance(level, rnd) {
  const turns = [];
  let state = start(level);
  for (let n = 0; n < 40; n += 1) {
    const open = moves(level, state);
    if (!open.length) break;
    const turn = act(level, state, open[Math.floor(rnd() * open.length)]);
    turns.push(turn);
    state = turn.state;
  }
  return turns;
}

/**
 * Every way of playing one level.
 * @param {import('../../src/contracts.js').Level} level
 * @param {{ ways?: number, party?: number, report?: ReturnType<typeof createReport>, tamper?: any, calm?: boolean }} [options]
 */
export function checkLevel(level, { ways = 10, party = 8, report = createReport(), tamper = null, calm = false } = {}) {
  const rnd = random(level.id * 7919 + level.rows.join('').length);
  const make = () => game(level, { report, tamper, calm });

  const plan = make();
  for (const turn of planned(level)) plan.turn(turn, 'plan');
  const last = planned(level).at(-1);
  if (last) plan.party(last.state, party, 'party');

  for (let n = 0; n < ways; n += 1) {
    const one = make();
    for (const turn of chance(level, rnd)) one.turn(turn, `way ${n + 1}`);
  }

  // a finger that does not wait: the next swap lands while this turn is still moving
  for (let n = 0; n < Math.min(3, ways); n += 1) {
    const one = make();
    for (const turn of chance(level, rnd)) {
      one.turn(turn, `quick ${n + 1}`, 0.15 + rnd() * 0.8);
      one.settle(turn.state);
    }
  }

  // a step back in the middle of a turn, the swap again, then Again and a step back from that
  for (let n = 0; n < Math.min(3, ways); n += 1) {
    const one = make();
    const turns = chance(level, rnd);
    for (const turn of turns) {
      one.turn(turn, `back ${n + 1}`, 0.2 + rnd() * 0.75);
      one.settle(turn.state);
      one.glide(turn.state, turn.before, `back ${n + 1}: undo`);
      one.turn(turn, `back ${n + 1}`);
    }
    const end = turns.at(-1)?.state;
    if (end) {
      one.glide(end, start(level), `back ${n + 1}: again`);
      one.glide(start(level), end, `back ${n + 1}: undo again`);
    }
  }

  // a finger that holds: every swap that counts from the start and along the plan, and one that does not
  const holder = make();
  for (const state of [start(level), ...planned(level).map((turn) => turn.state)]) {
    holder.settle(state);
    const open = moves(level, state).slice(0, 8);
    for (const { a, b } of open) holder.hold(state, a, b, 0.62, 'hold');
    const no = holder.stage.floe.pairs.find(([a, b]) => state.spots[a] !== null && state.spots[b] !== null
      && !open.some((move) => move.a === a && move.b === b));
    if (no) holder.hold(state, no[0], no[1], 0.45, 'refuse');
  }
  return report;
}
