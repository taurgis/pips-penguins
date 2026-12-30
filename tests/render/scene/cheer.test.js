/**
 * @file The party: no swimmer comes through Pip while he cheers. Measured on the skin of Pip as he is
 * posed, in every frame of the cheer, against a swimmer at every point of the lane that passes him and
 * at every height of a leap. Every shape of floe, on a phone and on a tablet. (`npm run clip` measures
 * the swimmers against each other and the ice, and knows Pip only as he sits.)
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { start } from '../../../src/core/rules.js';
import { LEVELS } from '../../../src/levels/index.js';
import { ballsOf } from '../../../src/render/swim/body.js';
import { bodyOf } from '../../../src/render/swim/gap.js';
import { createSwim, stageOf } from '../../../src/render/swim/index.js';
import { HOLD_FRONT } from '../../../src/shared/floe.js';
import { onBoard, run } from './fake.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const FRAME = 1 / 30;
/** Seconds of the cheer, and a little of the rest after it. */
const CHEER = 4;
/** The frames of the first moments, while the swimmers still move out, are each measured against how
 *  far out they are by then, at the least. */
const STAGES = Array.from({ length: 13 }, (_, i) => i * FRAME);
/** Room that stays between his skin and a swimmer, in world units. */
const ROOM = 0.02;
const CELL = 0.2;
/** A swimmer of any of the five hats. */
const SWIMMER = [...new Set(['bobble', 'party', 'muffs', 'top', 'rainbow'].flatMap((hat) => ballsOf({ kind: 'penguin', hat, at: 0 })))];

const cellOf = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`;

/**
 * Where Pip's skin is during his cheer, seen from where he stands: one cloud of points for each of the
 * `STAGES`, the last one for the rest of the cheer.
 */
function cheerOf(level, side, calm) {
  const { engine, board } = onBoard(level);
  if (calm) board.setCalm(true);
  const state = start(level);
  const empty = { ...state, pip: side, spots: state.spots.map(() => null) };
  board.show(empty);
  run(board, 2);
  const mesh = /** @type {any} */ (engine.scene.getObjectByName('pip'));
  const at = mesh.parent.parent.position;
  const stand = [at.x, at.z];
  const clouds = STAGES.map(() => new Map());
  const point = new Vector3();
  board.party();
  run(board, CHEER, FRAME, (t) => {
    engine.scene.updateMatrixWorld(true);
    const cloud = clouds[STAGES.findLastIndex((from) => t + 1e-6 >= from)];
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += 1) {
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
      const [x, y, z] = [point.x - stand[0], point.y, point.z - stand[1]];
      // one point for every speck of 0.015 is enough
      const speck = `${Math.round(x / 0.015)},${Math.round(y / 0.015)},${Math.round(z / 0.015)}`;
      const cell = cellOf(x, y, z);
      if (!cloud.has(cell)) cloud.set(cell, new Map());
      cloud.get(cell).set(speck, [x, y, z]);
    }
  });
  board.dispose();
  // as flat lists, which are quick to walk through
  return { stand, clouds: clouds.map((cloud) => new Map([...cloud].map(([cell, points]) => [cell, Float64Array.from([...points.values()].flat())]))) };
}

/** The smallest gap from a swimmer at (x, y, z) from Pip to his skin, or `ROOM` when there is more. */
function gapTo(cloud, balls) {
  let least = ROOM;
  for (const [x, y, z, r] of balls) {
    const far = r + ROOM;
    for (let i = Math.floor((x - far) / CELL); i <= Math.floor((x + far) / CELL); i += 1) {
      for (let j = Math.floor((y - far) / CELL); j <= Math.floor((y + far) / CELL); j += 1) {
        for (let k = Math.floor((z - far) / CELL); k <= Math.floor((z + far) / CELL); k += 1) {
          const points = cloud.get(`${i},${j},${k}`);
          for (let p = 0; p < (points?.length ?? 0); p += 3) {
            const [dx, dy, dz] = [points[p] - x, points[p + 1] - y, points[p + 2] - z];
            if (dx * dx + dy * dy + dz * dz < (r + least) ** 2) least = Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
          }
        }
      }
    }
  }
  return least;
}

/** The worst of each moment, for a message that can be read. */
const worst = (/** @type {string[]} */ found) => {
  const by = new Map();
  for (const line of found) {
    const [key, gap] = [line.replace(/^level \d+, |:[^:]*$/g, ''), Number(line.split(': ').at(-1))];
    if (!by.has(key) || gap < by.get(key)) by.set(key, gap);
  }
  return [...by].map(([key, gap]) => `${key}: ${gap}`);
};

/** One level for every shape of lane and of Pip's floes, as a phone or a tablet has it. */
function shapes() {
  const found = new Map();
  for (const near of [true, false]) {
    for (const level of LEVELS) {
      const { plan, lane } = stageOf(level, near);
      const key = `${lane.along(0)}|${lane.along(lane.length / 4)}|${lane.places}|${Object.values(plan.seats)}`;
      if (!found.has(key)) found.set(key, { level, near });
    }
  }
  return [...found.values()];
}

/** Where Pip stands at the party: the sides he can be on. */
const sidesOf = (level) => (level.pip ? ['left', 'right'] : [level.goal ?? null]);

test('no swimmer comes through Pip while he cheers, on any floe', () => {
  const two = LEVELS.find((level) => level.pip);
  const one = LEVELS.find((level) => !level.pip);
  const cheers = new Map([['left', cheerOf(two, 'left')], ['right', cheerOf(two, 'right')], ['one', cheerOf(one, null)]]);
  const touched = [];
  for (const { level, near } of casesOf(import.meta.url, shapes())) {
    for (const side of sidesOf(level)) {
      const { stand, clouds } = cheers.get(level.pip ? side : 'one');
      const stage = stageOf(level, near);
      // where he stands on this floe
      const [sx, sz] = level.pip ? [stage.plan.seats[side][0] + (side === 'left' ? -0.3 : 0.3), stage.plan.half[1] + HOLD_FRONT] : Object.values(stage.plan.seats)[0];
      if (level.pip) assert.ok(Math.abs(Math.abs(stand[0]) - Math.abs(stageOf(two).plan.seats[side][0]) - 0.3) < 1e-6, 'he stands where he holds');
      const swim = createSwim(stage.lane);
      swim.settle([0], 0);
      swim.party(true);
      // every point of the lane that passes him, lap after lap, so that a leap is met at every height
      const lap = stage.lane.length / 0.7;
      for (let t = 0; t < 16 * lap; t += 0.07) {
        const spot = stage.lane.at(0, t, 1);
        if (Math.hypot(spot.x - sx, spot.z - sz) > 2.2) continue;
        for (const [n, from] of STAGES.entries()) {
          // the first stages on fewer laps: there is little time in them
          if (n < STAGES.length - 1 && t > 4 * lap) continue;
          swim.giveWay(t - from);
          const body = bodyOf(SWIMMER, swim.pose(0, t));
          const gap = gapTo(clouds[n], body.balls.map(([x, y, z, r]) => [x - sx, y, z - sz, r]));
          if (gap < 0) touched.push(`level ${level.id}, ${near ? 'phone' : 'tablet'}, Pip ${side ?? 'middle'}, ${from.toFixed(2)} s in: ${gap.toFixed(3)}`);
        }
      }
    }
  }
  assert.deepEqual(worst(touched), []);
});

test('nor in calm motion, where everybody lies still in a place of the lane', () => {
  const two = LEVELS.find((level) => level.pip);
  const one = LEVELS.find((level) => !level.pip);
  const cheers = new Map([['left', cheerOf(two, 'left', true)], ['right', cheerOf(two, 'right', true)], ['one', cheerOf(one, null, true)]]);
  const touched = [];
  for (const { level, near } of casesOf(import.meta.url, shapes())) {
    for (const side of sidesOf(level)) {
      const { clouds } = cheers.get(level.pip ? side : 'one');
      const stage = stageOf(level, near);
      const [sx, sz] = level.pip ? [stage.plan.seats[side][0] + (side === 'left' ? -0.3 : 0.3), stage.plan.half[1] + HOLD_FRONT] : Object.values(stage.plan.seats)[0];
      const swim = createSwim(stage.lane, { calm: true });
      const all = Array.from({ length: stage.lane.places }, (_, i) => i);
      swim.settle(all, 0);
      swim.giveWay(0);
      for (const id of all) {
        const body = bodyOf(SWIMMER, swim.pose(id, 0));
        const balls = body.balls.map(([x, y, z, r]) => [x - sx, y, z - sz, r]);
        for (const cloud of clouds) {
          const gap = gapTo(cloud, balls);
          if (gap < 0) touched.push(`level ${level.id}, ${near ? 'phone' : 'tablet'}, Pip ${side ?? 'middle'}, place ${id}: ${gap.toFixed(3)}`);
        }
      }
    }
  }
  assert.deepEqual(worst(touched), []);
});
