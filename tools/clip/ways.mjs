/**
 * The ways of playing that the gap test goes through: the plan of a level, random ways, a finger that
 * does not wait, a step back and Again in the middle of a turn, and a finger that holds. Each way is
 * played through the very plans that the board draws (src/render/swim/) and measured 25 times a second.
 */

import { act, moves, peek, start } from '../../src/core/rules.js';
import { leanOf, LEAN_HELD } from '../../src/shared/floe.js';
import {
  carried, createGrip, createSwim, followGoal, lay, planBack, planGlide, planTry, planTurn, restGoal, stageOf, stepCarry,
} from '../../src/render/swim/index.js';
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

/** The neighbour a finger goes to and whether letting go would do it, as `src/app/touch.js` decides it. */
function nearest(level, stage, state, a, [u, v], over, went) {
  const { width, size } = stage.floe;
  let best = { b: null, k: 0, way: [u, v], ok: false, go: false, tips: [] };
  for (const [b, k] of [[a % width ? a - 1 : -1, -u], [(a + 1) % width ? a + 1 : -1, u], [a - width, -v], [a + width, v]]) {
    if (b < 0 || b >= size || k <= best.k) continue;
    const found = peek(level, state, a, b);
    best = { b, k: Math.min(1, k), way: [u, v], ok: found.ok, go: k >= (went && over === b ? 0.3 : 0.45), tips: found.ok ? found.tips : [] };
  }
  return best;
}

/** A child's finger: from here to there in jerks, resting now and then, and not always straight. */
function wander(rnd, frames) {
  const path = [[0, 0]];
  let to = [0, 0];
  let quick = 1;
  for (let n = 1; n < frames; n += 1) {
    if (rnd() < 0.12) {
      to = [rnd() * 3 - 1.5, rnd() * 3 - 1.5];
      quick = 0.08 + rnd() ** 2 * 0.92;
    }
    const [u, v] = path[n - 1];
    path.push([u + (to[0] - u) * quick, v + (to[1] - v) * quick]);
  }
  return path;
}

/**
 * A game on one level: the clock, the swimmers and the report. `tamper` changes a pose before it is
 * measured (with the plan and the swimmers), to show that the test sees a mistake.
 */
export function game(level, { report = createReport(), tamper = null, calm = false, near: phone = false } = {}) {
  // near: as on a phone, where the lane keeps close to the sides
  const stage = stageOf(level, phone);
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

  /** One moment of a state in which these are somewhere else than on their spots. */
  function look(state, away, leans, when) {
    const poses = new Map();
    const spots = stage.spotsOf(state);
    stage.crew.forEach((_, id) => {
      const spot = spots.get(id);
      poses.set(id, spot === undefined ? swim.pose(id, now) : lay(stage, stage.standing(spot), leans));
    });
    for (const [id, pose] of away) {
      const seen = lay(stage, pose, leans);
      poses.set(id, tamper ? tamper(id, seen, now, null, swim) : seen);
    }
    measure({ stage, poses, leans, ice: state.ice, pip: state.pip, report, when: { level: level.id, ...when } });
    now += FRAME;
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
    /** A turn, or only the first `part` of it. `from`: where a finger let go. */
    turn(turn, way, part = 1, from = null) {
      // somebody may fall in every turn, a different one each time
      const plan = planTurn(stage, turn, { swim, t0: now, calm, from, tumble: calm ? undefined : (turns += 1) });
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
    /**
     * A finger on the penguin of spot `a`, that goes where `path` says: how far to the right and to the
     * front, in spots, a frame at a time. The floes lean at once for what it shows.
     * @returns where it had the penguin at the end
     */
    carry(state, a, path, way) {
      const grip = createGrip(stage, state, a);
      let over = null;
      let go = false;
      path.forEach((at, n) => {
        const near = nearest(level, stage, state, a, at, over, go);
        ({ go } = near);
        over = near.b;
        stepCarry(stage, grip, n ? followGoal(stage, state, grip, near) : restGoal(), FRAME, calm);
        const leans = stage.plan.floes.map(({ half }, floe) => leanOf(go && near.ok ? near.tips[floe] : null, LEAN_HELD, half));
        look(state, carried(stage, grip, calm), leans, { way, n });
      });
      return grip;
    },
    /** It comes back down after that, and the floes are still leaning. */
    back(state, grip, way, leans = stage.plan.floes.map(() => ({ x: 0, z: 0 }))) {
      const track = planBack(stage, state, grip, calm);
      for (let t = 0; t < track.long; t += FRAME) look(state, track.poses(t), leans, { way, t: +t.toFixed(2) });
    },
    /** Two taps for a swap that makes no row. */
    refuse(state, a, b, way) {
      const track = planTry(stage, state, a, b, calm);
      for (let t = 0; t < track.long; t += FRAME) look(state, track.poses(t), stage.plan.floes.map(() => ({ x: 0, z: 0 })), { way, t: +t.toFixed(2) });
    },
    /** Time goes by with everybody in the sea; at the end of a level some leap. */
    party(state, seconds, way, step = FRAME, leaping = true) {
      swim.settle(swimmersOf(stage, state), now);
      swim.party(leaping);
      swim.giveWay(-Infinity);
      for (let t = 0; t < seconds; t += step) {
        const poses = new Map(stage.crew.map((_, id) => [id, state.spots.includes(id) ? stage.standing(state.spots.indexOf(id)) : swim.pose(id, now + t)]));
        measure({ stage, poses, leans: stage.plan.floes.map(() => ({ x: 0, z: 0 })), ice: state.ice, pip: state.pip, report, when: { level: level.id, way, t: +t.toFixed(1) } });
      }
      swim.party(false);
      swim.giveWay(null);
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
export function checkLevel(level, { ways = 10, party = 8, report = createReport(), tamper = null, calm = false, near = false } = {}) {
  const rnd = random(level.id * 7919 + level.rows.join('').length);
  const make = () => game(level, { report, tamper, calm, near });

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

  // a finger that carries: to a swap that counts, slowly or at once, and it is played from there; to one that
  // does not; all round and back; and two taps for what makes no row
  const holder = make();
  for (const [n, turn] of planned(level).entries()) {
    const state = turn.before;
    const { a, b } = turn.move;
    holder.settle(state);
    for (const [from, to] of [[a, b], [b, a]]) {
      if (state.spots[from] === null) continue;
      const way = Math.abs(to - from) === 1 ? [to - from, 0] : [0, Math.sign(to - from)];
      const frames = [1, 3, 6, 14][Math.floor(rnd() * 4)];
      const path = Array.from({ length: frames + Math.floor(rnd() * 12) }, (_, i) => way.map((one) => one * Math.min(1.2, (i / frames) * 1.2)));
      const grip = holder.carry(state, from, path, `carry ${from}-${to}`);
      if (n % 2 && from === a) holder.back(state, grip, `put back ${from}-${to}`);
      else holder.turn(turn, `carried ${from}-${to}`, 1, grip);
      holder.settle(state);
    }
    const standing = state.spots.flatMap((id, spot) => (id === null ? [] : [spot]));
    for (let i = 0; i < 3; i += 1) {
      const from = standing[Math.floor(rnd() * standing.length)];
      const grip = holder.carry(state, from, wander(rnd, 40), `wander ${from}`);
      holder.back(state, grip, `wandered ${from}`);
    }
    const no = holder.stage.floe.pairs.find(([one, two]) => state.spots[one] !== null && ['row', 'same'].includes(peek(level, state, one, two).why));
    if (no) holder.refuse(state, no[0], no[1], `refuse ${no}`);
  }
  return report;
}
