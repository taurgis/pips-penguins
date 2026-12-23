/**
 * Does anybody go through anybody? One moment at a time: every figure as its balls, the smallest gap
 * between every two that can be seen, and between everybody and the ice, the blocks and Pip. Gaps are
 * in world units; a gap of 0 or less means that two touch.
 */

import { between, bodyOf, toBox, unlean } from '../../src/render/swim/gap.js';

/** The round of a belly or a foot sits this deep in the snow; further into the ice is a mistake. */
export const IN_THE_SNOW = 0.13;

/** Only the swimmers of the pool say how deep they are. */
const inWater = (pose) => pose.under !== undefined;

export function createReport() {
  /** @type {Record<string, number>} the smallest gap of each kind */
  const least = {};
  /** @type {any[]} the closest moments of all, the closest first */
  const closest = [];
  let frames = 0;
  return {
    least,
    closest,
    /** How many turns somebody fell in. */
    falls: 0,
    get frames() { return frames; },
    frame() { frames += 1; },
    /** @param {string} kind @param {number} gap @param {() => object} say */
    note(kind, gap, say) {
      if (!(kind in least) || gap < least[kind]) least[kind] = gap;
      if (closest.length < 5 || gap < closest[closest.length - 1].gap) {
        closest.push({ gap: +gap.toFixed(3), kind, ...say() });
        closest.sort((a, b) => a.gap - b.gap);
        closest.length = Math.min(closest.length, 5);
      }
    },
    /** The smallest gap of anything, the ice apart. */
    get smallest() { return Math.min(Infinity, ...Object.values(least)); },
  };
}

const numbers = (pose) => ({
  at: [pose.x, pose.y, pose.z].map((v) => +v.toFixed(2)), turn: +pose.turn.toFixed(2),
  pitch: +(pose.tilt?.[0] ?? 0).toFixed(2), how: pose.how,
});

/**
 * One moment. `poses`: where everybody who can be seen is, in the world.
 * @param {object} what
 * @param {ReturnType<typeof import('../../src/render/swim/stage.js').stageOf>} what.stage
 * @param {Map<number, any>} what.poses @param {{ x: number, z: number }[]} what.leans
 * @param {number[]} what.ice who is frozen @param {string|null|undefined} what.pip
 * @param {ReturnType<typeof createReport>} what.report
 * @param {object} what.when what to say about this moment
 */
export function measure({ stage, poses, leans, ice, pip, report, when }) {
  report.frame();
  const seen = [];
  for (const [id, pose] of poses) {
    if (!pose) continue;
    const body = bodyOf(stage.balls(id, ice.includes(id)), pose);
    if (body) seen.push({ id, pose, body });
  }
  const say = (a, b) => () => ({ ...when, a: { id: a.id, ...numbers(a.pose) }, ...(b ? { b: b.id === undefined ? b : { id: b.id, ...numbers(b.pose) } } : {}) });
  const kind = (a, b) => [a.pose.how, b.pose.how].sort().join('-');
  for (let i = 0; i < seen.length; i += 1) {
    for (let j = i + 1; j < seen.length; j += 1) {
      const gap = between(seen[i].body, seen[j].body, 0.5);
      if (gap < 0.5) report.note(kind(seen[i], seen[j]), gap, say(seen[i], seen[j]));
    }
  }
  const pipBody = stage.pipAt(pip);
  for (const one of seen) {
    const swimming = inWater(one.pose);
    const room = swimming ? 0 : IN_THE_SNOW;
    stage.ice.forEach((box, floe) => {
      const middle = stage.plan.floes[floe].middle;
      // somebody who drops into a hole is not in the ice
      const solid = (ball) => swimming || !stage.holes.some(([x, z]) => Math.hypot(ball[0] - x, ball[2] - z) < 0.55);
      const flat = unlean(one.body, leans[floe], middle);
      const local = { ...flat, balls: flat.balls.filter(solid) };
      const gap = toBox(local, box, 0.5) + room;
      if (gap < 0.5) report.note(swimming ? 'swim-ice' : 'ice', gap, say(one, { what: box.name }));
    });
    for (const box of stage.seats) {
      const gap = toBox(one.body, box, 0.5) + room;
      if (gap < 0.5) report.note('pip-floe', gap, say(one, { what: 'Pip’s floe' }));
    }
    const beside = between(one.body, pipBody, 0.5);
    if (beside < 0.5) report.note('pip', beside, say(one, { what: 'Pip' }));
    for (const block of stage.blocks) {
      const gap = between(one.body, block.body, 0.5);
      if (gap < 0.5) report.note('block', gap, say(one, { what: 'block', spot: block.spot }));
    }
  }
}
