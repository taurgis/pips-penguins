/**
 * @file A step back and Again: from one position to another without a story. First whoever has to go
 * into the sea dives, then whoever changes spots rises, goes across and comes down, then the swimmers
 * climb back on to the ice. Movers that would cross go at different heights.
 */

import { WATER } from '../../shared/floe.js';
import { clear, planDive, sideFor } from './dive.js';
import { between, bodyOf } from './gap.js';
import { clamp, drain, ease, mix, stand, turnTo } from './pose.js';
import { SWIM_PITCH } from './pool.js';
import { timeline } from './timeline.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {ReturnType<typeof import('./pool.js').createSwim>} Swim */

/** Seconds in which a floe comes level before anybody moves, and settles again afterwards. */
const SETTLE_S = 0.4;
const FLAT = { x: 0, z: 0 };
/** Seconds for the move across, and in calm motion. */
const ACROSS = 0.55;
const ACROSS_CALM = 0.4;
/** Heights to go across at: high enough apart for a penguin with a party hat. */
const LEVELS = [0, 1.62, 3.24, 4.86, 6.48, 8.1];
const WAIST = 0.55;
const CLIMB_HIGH = [1.3, 1.9, 2.6, 3.4, 4.2];
/** How much of a climb goes straight up before it goes over the edge; less when that is in the way. */
const CLIMB_LEAD = [0.12, 0];

/**
 * @param {Stage} stage
 * @param {State} from where everybody is now; the swimmers are those of the pool
 * @param {State} to
 * @param {{ swim: Swim, t0?: number, calm?: boolean }} options
 */
export function planGlide(stage, from, to, options) {
  return drain(glideSteps(stage, from, to, options));
}

/** The same in small steps, as `turnSteps` of turn.js. @param {Stage} stage @param {State} from
 * @param {State} to @param {Parameters<typeof planGlide>[3]} options
 * @yields {void} between two pieces of work */
export function* glideSteps(stage, from, to, { swim, t0 = 0, calm = false }) {
  const line = timeline(stage, from, swim);
  const before = stage.spotsOf(from);
  const after = stage.spotsOf(to);
  const pip = to.pip;
  // everybody goes their way over level floes
  const level = stage.rests(from).map((lean, floe) => {
    if (!lean.x && !lean.z && !lean.y) return true;
    line.rested(floe, t0, FLAT, SETTLE_S);
    return false;
  }).every(Boolean);
  const begin = level ? t0 : t0 + SETTLE_S;
  let now = begin;
  // whoever was not frozen there is out of the ice at once, so nobody dives with a cube
  for (const id of from.ice) if (!to.ice.includes(id)) line.thaw(id, t0);

  const leaving = [...before.keys()].filter((id) => !after.has(id));
  for (const [order, id] of leaving.entries()) {
    const spot = /** @type {number} */ (before.get(id));
    const dive = yield* planDive({
      stage, spot, side: sideFor(stage, spot, null, order), balls: stage.balls(id), earliest: begin + order * 0.08,
      taken: swim.landings, pip,
      others: (t, landing, near) => line.bodies(t, { skip: id, landing, standing: leaving.slice(order + 1), near }),
    });
    line.move(id, dive.start, dive.pose);
    line.gone(id, dive.end);
    swim.splash(dive.landing);
    swim.join(id, dive.from, dive.end);
    line.cue(dive.start, 'dive', { spot });
    line.cue(dive.landing.t, 'splash');
    now = Math.max(now, dive.end);
  }

  // across the ice
  const movers = [...after.keys()].filter((id) => before.has(id) && before.get(id) !== after.get(id));
  const long = calm ? ACROSS_CALM : ACROSS;
  const start = now;
  const staying = [...after.keys()].filter((id) => before.get(id) === after.get(id))
    .map((id) => bodyOf(stage.balls(id, from.ice.includes(id)), stage.standing(/** @type {number} */ (before.get(id)))));
  /** @type {((t: number) => import('./gap.js').Body|null)[]} */
  const placed = [];
  for (const id of movers) {
    const [x0, z0] = stage.ground(/** @type {number} */ (before.get(id)));
    const [x1, z1] = stage.ground(/** @type {number} */ (after.get(id)));
    const balls = stage.balls(id, from.ice.includes(id));
    const way = (/** @type {number} */ high) => (/** @type {number} */ t) => {
      const k = clamp((t - start) / long);
      // up in the first third, across in the middle, down in the last
      const across = ease((k - 0.3) / 0.4);
      const y = high * Math.min(1, ease(k / 0.3), ease((1 - k) / 0.3));
      return stand({ x: mix(x0, x1, across), y, z: mix(z0, z1, across), how: high && y > 0 ? 'held' : 'stand', k: high ? y / high : 0 });
    };
    const fits = (/** @type {(t: number) => Pose} */ pose) => {
      for (let t = start; t <= start + long; t += 0.02) {
        const body = bodyOf(balls, pose(t));
        if (!body) continue;
        for (const block of stage.blocks) if (between(body, block.body) < 0.03) return false;
        for (const other of staying) if (other && between(body, other) < 0.03) return false;
        for (const mover of placed) {
          const other = mover(t);
          if (other && between(body, other) < 0.03) return false;
        }
      }
      return true;
    };
    let pose = way(LEVELS[LEVELS.length - 1]);
    for (const high of LEVELS) {
      const tried = way(high);
      if (fits(tried)) {
        pose = tried;
        break;
      }
      yield;
    }
    placed.push((t) => bodyOf(balls, pose(t)));
    line.move(id, start, pose);
    line.rest(id, start + long, stage.standing(/** @type {number} */ (after.get(id))), stage.floeOf(/** @type {number} */ (after.get(id))));
  }
  if (movers.length) now += long;

  // out of the water
  const climbing = [...after.keys()].filter((id) => !before.has(id));
  const at = (/** @type {number} */ id, /** @type {number} */ t) => swim.pose(id, t);
  const flights = climbing.map((id) => {
    const spot = /** @type {number} */ (after.get(id));
    const [x, z] = stage.ground(spot);
    const here = at(id, now) ?? stage.standing(spot);
    return { id, spot, x, z, far: Math.hypot(here.x - x, here.z - z) };
  }).sort((a, b) => b.far - a.far);
  let last = now;
  const landed = new Set();
  for (const { id, spot, x, z } of flights) {
    const balls = stage.balls(id);
    let found = null;
    for (let wait = 0; wait < 90 && !found; wait += 1) {
      const t = last + wait * 0.07;
      const swimming = at(id, t) ?? stand({ x, y: WATER, z });
      // nobody climbs out from under the others: they come up in their place first
      if ((swimming.under ?? 0) > 0.3) continue;
      for (const [high, lead] of CLIMB_LEAD.flatMap((l) => CLIMB_HIGH.map((h) => [h, l]))) {
        const path = climb(swimming, x, z, high, lead);
        const took = 0.55 + 0.05 * Math.hypot(swimming.x - x, swimming.z - z) + 0.03 * high;
        const pose = (/** @type {number} */ time) => path(clamp((time - t) / took));
        const others = (/** @type {number} */ time, /** @type {Pose} */ near) => line.bodies(time, { skip: id, near });
        if (clear({ pose, balls, from: t, to: t + took, others, stage, pip })) {
          found = { t, took, pose };
          break;
        }
        yield;
      }
    }
    if (!found) {
      line.tight(true);
      const swimming = at(id, last) ?? stand({ x, y: WATER, z });
      const path = climb(swimming, x, z, CLIMB_HIGH[CLIMB_HIGH.length - 1], CLIMB_LEAD[0]);
      const t = last;
      found = { t, took: 1, pose: (/** @type {number} */ time) => path(clamp(time - t)) };
    }
    const { t, took, pose } = found;
    line.move(id, t, pose);
    swim.leave(id, t);
    line.rest(id, t + took, stage.standing(spot), stage.floeOf(spot));
    line.cue(t, 'leap', { spot });
    landed.add(id);
    now = Math.max(now, t + took);
    last = t + 0.06;
  }
  for (const id of to.ice) if (!from.ice.includes(id)) line.freeze(id, now);
  let end = now;
  stage.rests(to).forEach((lean, floe) => {
    if (!lean.x && !lean.z && !lean.y) return;
    line.rested(floe, now, lean, SETTLE_S);
    end = now + SETTLE_S;
  });
  return line.finish(end);
}

/** Out of the water on to the spot at (x, z), feet first: `k` from 0, still swimming, to 1, standing. */
function climb(/** @type {Pose} */ swimming, x, z, /** @type {number} */ high, /** @type {number} */ lead) {
  const [pitch = SWIM_PITCH] = swimming.tilt ?? [];
  const middle = swimming.y + WAIST * Math.cos(pitch);
  const mx = swimming.x + WAIST * Math.sin(pitch) * Math.sin(swimming.turn);
  const mz = swimming.z + WAIST * Math.sin(pitch) * Math.cos(swimming.turn);
  const way = Math.atan2(x - mx, z - mz);
  return (/** @type {number} */ k) => {
    const up = pitch * (1 - ease(k * 1.4));
    const turn = turnTo(turnTo(swimming.turn, way, ease(k * 4)), 0, ease((k - 0.65) / 0.35));
    const e = clamp((k - lead) / (0.75 - lead));
    const y = mix(middle, WAIST, ease(k)) + high * Math.sin(Math.PI * k ** 0.8);
    return stand({
      x: mix(mx, x, e) - WAIST * Math.sin(up) * Math.sin(turn),
      y: y - WAIST * Math.cos(up),
      z: mix(mz, z, e) - WAIST * Math.sin(up) * Math.cos(turn),
      turn, tilt: [up, 0], how: k >= 1 ? 'stand' : 'leap', k: k >= 1 ? 0 : k,
    });
  };
}
