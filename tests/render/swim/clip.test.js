/**
 * Nobody goes through anybody, on the reference levels and on part 1 with one level of every other
 * part. `npm run clip` does the same for every level and for fifty boards of every size. The second
 * half puts mistakes in on purpose: the measurement has to see each of them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, start } from '../../../src/core/rules.js';
import { LEVELS } from '../../../src/levels/index.js';
import { planOf } from '../../../src/shared/floe.js';
import { createLane } from '../../../src/shared/lane.js';
import { createSwim, lay, planGlide, planTurn, stageOf } from '../../../src/render/swim/index.js';
import { REFERENCE, SIZES, crowd, sizeName } from '../../../tools/clip/boards.mjs';
import { createReport } from '../../../tools/clip/measure.mjs';
import { checkLevel, game } from '../../../tools/clip/ways.mjs';
import { casesOf } from 'pips-engine/testing/part.mjs';

const chosen = [...REFERENCE, ...LEVELS.filter((level) => level.id <= 10 || level.id % 10 === 1)];
const levels = casesOf(import.meta.url, chosen);
const clean = (report, name) => assert.ok(report.smallest > 0, `${name}: ${JSON.stringify(report.closest[0])}`);

test('every way of playing these levels leaves air between everybody, also when somebody falls', () => {
  let falls = 0;
  for (const level of levels) {
    const report = checkLevel(level, { ways: 2, party: 4 });
    clean(report, `level ${level.id}`);
    falls += report.falls;
  }
  assert.ok(falls > levels.length, `${falls} falls measured`);
});

test('also with the near lane of a phone, where the swimmers keep close to the floe', () => {
  for (const level of levels) clean(checkLevel(level, { ways: 1, party: 4, near: true }), `level ${level.id}`);
  for (const level of levels.slice(0, 10)) {
    clean(checkLevel(level, { ways: 1, party: 2, near: true, calm: true }), `level ${level.id}, calm`);
  }
});

test('the calm version too, and nobody falls there', () => {
  for (const level of levels.slice(0, 10)) {
    const report = checkLevel(level, { ways: 1, party: 2, calm: true });
    clean(report, `level ${level.id}`);
    assert.equal(report.falls, 0, `level ${level.id}`);
  }
});

test('every size of floe, with as many swimmers as it can hold, only swimming and leaping', () => {
  SIZES.forEach((size, index) => {
    const level = crowd(size, 900 + index);
    const one = game(level);
    const empty = { ...start(level), spots: start(level).spots.map(() => null) };
    one.party(empty, 30, 'swimming', 0.2, false);
    one.party(empty, 10, 'leaping', 0.1);
    clean(one.report, sizeName(size));
  });
});

test('every lane has two places more than there can be swimmers', () => {
  for (const level of [...levels, ...SIZES.map(crowd)]) {
    for (const near of [false, true]) {
      const plan = planOf(level, near);
      assert.ok(createLane(plan).places >= plan.swimmers + 2, `level ${level.id}`);
    }
  }
});

test('a turn ends where the rules say, and a step back leads back', () => {
  for (const level of REFERENCE) {
    const stage = stageOf(level);
    const swim = createSwim(stage.lane);
    const before = start(level);
    const turn = act(level, before, level.plan[0]);
    const there = planTurn(stage, turn, { swim });
    const ends = (plan, state) => {
      const { poses } = plan.sample(plan.end);
      state.spots.forEach((id, spot) => {
        if (id === null) return;
        const lies = lay(stage, stage.standing(spot), stage.rests(state));
        const pose = poses.get(id);
        assert.ok(Math.hypot(pose.x - lies.x, pose.y - lies.y, pose.z - lies.z) < 0.01, `level ${level.id}: ${id} on ${spot}`);
      });
    };
    ends(there, turn.state);
    ends(planGlide(stage, turn.state, before, { swim, t0: there.end + 1 }), before);
  }
});

/** Levels until one shows the mistake. */
const seen = (tamper) => chosen.some((level) => {
  const report = checkLevel(level, { ways: 1, party: 4, report: createReport(), tamper });
  return report.smallest <= 0;
});

test('the measurement sees a swimmer 0.3 too far to the side', () => {
  assert.ok(seen((id, pose) => (pose.under !== undefined && id % 3 === 0 ? { ...pose, x: pose.x - 0.3 * Math.sign(pose.x) } : pose)));
});

test('the measurement sees a diver for whom nobody ducks', () => {
  assert.ok(seen((id, pose, t, plan, swim) => {
    swim.landings.length = 0;
    return pose;
  }));
});

test('the measurement sees a slider that sets off too early', () => {
  assert.ok(seen((id, pose, t, plan) => (pose.how === 'belly' && id % 2 ? plan.pose(id, t + 0.3) ?? pose : pose)));
});
