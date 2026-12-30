/** Keeping one's balance, and slipping, in a turn (`render/swim/balance.js`, `slip.js`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, start } from '../../../src/core/rules.js';
import { LEVELS } from '../../../src/levels/index.js';
import { createSwim, lay, planTurn, stageOf } from '../../../src/render/swim/index.js';
import { REFERENCE } from '../../../tools/clip/boards.mjs';
import { casesOf, partOnly } from 'pips-engine/testing/part.mjs';

/**
 * Every turn of the plans of these levels, planned with and without somebody who may fall.
 * @yields {any} a turn and its plan
 */
function* turns({ calm = false, tumble = undefined } = {}) {
  for (const level of casesOf(import.meta.url, [...LEVELS, ...REFERENCE])) {
    const stage = stageOf(level);
    let state = start(level);
    for (const [n, move] of level.plan.entries()) {
      if (move.pip) state = { ...state, pip: move.pip };
      const swim = createSwim(stage.lane, { calm });
      swim.settle(stage.crew.map((_, id) => id).filter((id) => !state.spots.includes(id)), 0);
      const turn = act(level, state, move);
      yield { level, stage, turn, n, plan: planTurn(stage, turn, { swim, calm, tumble: tumble === undefined ? undefined : tumble + n }) };
      state = turn.state;
    }
  }
}

const times = (plan) => Array.from({ length: Math.ceil(plan.end * 60) + 1 }, (_, i) => i / 60);

test('while a floe leans, those on it flap and lean into the slope, and are still again at the end', () => {
  let flapped = 0;
  for (const { level, plan } of turns()) {
    const hardest = new Map();
    for (const t of times(plan)) {
      for (const [id, pose] of plan.sample(t).poses) if (pose?.wobble) hardest.set(id, Math.max(pose.wobble, hardest.get(id) ?? 0));
    }
    flapped += hardest.size;
    for (const pose of plan.sample(plan.end).poses.values()) assert.ok(!pose?.wobble, `level ${level.id}`);
  }
  assert.ok(flapped > (partOnly(import.meta.url) ? 3 : 50), `${flapped}`);
});

test('now and then somebody who slides slips onto its back, and stands up where it was going', () => {
  let falls = 0;
  for (const { level, stage, turn, plan } of turns({ tumble: 1 })) {
    if (!plan.fell) continue;
    falls += 1;
    const { id, at, until } = plan.fell;
    assert.ok(turn.links.some((link) => link.slides.some((slide) => slide.id === id)), `level ${level.id}: ${id} slides`);
    const spot = turn.state.spots.indexOf(id);
    assert.ok(spot >= 0 && until <= plan.end + 1e-6 && at < until, `level ${level.id}: ${id}`);
    assert.ok(plan.sample(at).poses.get(id).tilt[0] < -0.8, `level ${level.id}: ${id} is on its back`);
    const there = lay(stage, stage.standing(spot), stage.rests(turn.state));
    const up = plan.sample(plan.end).poses.get(id);
    assert.ok(up.how === 'stand' && Math.hypot(up.x - there.x, up.y - there.y, up.z - there.z) < 0.01, `level ${level.id}: ${id} is up`);
    assert.ok(plan.cues.some((one) => one.cue === 'bump' && Math.abs(one.t - at) < 1e-6), `level ${level.id}: heard`);
  }
  assert.ok(falls > (partOnly(import.meta.url) ? 0 : 8), `${falls} falls`);
});

test('nobody falls unless the turn may, and in calm motion nobody wobbles or falls', () => {
  for (const { plan } of turns()) assert.equal(plan.fell, null);
  for (const { plan } of turns({ calm: true, tumble: 1 })) {
    assert.equal(plan.fell, null);
    for (const t of times(plan)) for (const pose of plan.sample(t).poses.values()) assert.ok(!pose?.wobble);
  }
});

test('a turn takes hardly longer for it', (t) => {
  const plain = [...turns()].map(({ plan }) => plan.end);
  const fallen = [...turns({ tumble: 1 })].map(({ plan }) => plan.end);
  const most = Math.max(...fallen.map((end, i) => end - plain[i]));
  t.diagnostic(`a fall adds ${most.toFixed(2)} s at most`);
  assert.ok(most < 1.2, `${most}`);
});

test('a splash is not forgotten while a long turn is still to be played', () => {
  const stage = stageOf(LEVELS[0]);
  const swim = createSwim(stage.lane);
  swim.settle([0], 0);
  const at = swim.pose(0, 6);
  swim.splash({ x: at.x, z: at.z, t: 6 });
  const ducked = swim.pose(0, 6).under;
  assert.ok(ducked > at.under);
  swim.splash({ x: 100, z: 100, t: 18 });
  assert.equal(swim.pose(0, 6).under, ducked);
});
