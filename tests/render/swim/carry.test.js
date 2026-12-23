/** A penguin under a finger (`render/swim/carry.js`): it keeps up, its neighbour makes room, and it always comes down. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, peek, start } from '../../../src/core/rules.js';
import {
  carried, createGrip, followGoal, landed, landGoal, planBack, planSwap, planTry, stageOf, stepCarry,
} from '../../../src/render/swim/index.js';
import { REFERENCE } from '../../../tools/clip/boards.mjs';

const FRAME = 1 / 60;
/** No sideways step may be taken lower than this: the highest hat, and the feet of who goes over it. */
const HATS = 1.3;

/** The first swap of a level in which two penguins change places, and one that makes no row. */
function pairs() {
  for (const level of REFERENCE) {
    const state = start(level);
    const stage = stageOf(level);
    const both = stage.floe.pairs.filter(([a, b]) => state.spots[a] !== null && state.spots[b] !== null);
    const yes = both.find(([a, b]) => peek(level, state, a, b).ok);
    const no = both.find(([a, b]) => ['row', 'same'].includes(peek(level, state, a, b).why));
    if (yes && no) return { level, state, stage, yes, no };
  }
  throw new Error('no such level');
}
const { level, state, stage, yes, no } = pairs();

const finger = ([a, b], k, ok = true) => ({
  b, k: Math.min(1, k), way: /** @type {[number, number]} */ (b - a === 1 ? [k, 0] : [0, k]), ok, go: k >= 0.45,
});
/** How far it is along the way to `b`, 0 to 1. */
function along(grip, [a, b]) {
  const [ax, az] = stage.ground(a);
  const [bx, bz] = stage.ground(b);
  return (grip.x * (bx - ax) + grip.z * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2);
}
function follow(grip, pair, k, seconds, ok = true) {
  for (let t = 0; t < seconds; t += FRAME) stepCarry(stage, grip, followGoal(stage, state, grip, finger(pair, k, ok)), FRAME);
}

test('once it is up it is exactly where the finger is, in the same picture', () => {
  const grip = createGrip(stage, state, yes[0]);
  follow(grip, yes, 0.2, 0.6);
  for (let k = 0.2; k < 0.75; k += 0.05) {
    follow(grip, yes, k, FRAME / 2);
    assert.ok(Math.abs(along(grip, yes) - k) < 0.01, `finger at ${k.toFixed(2)}, penguin at ${along(grip, yes).toFixed(3)}`);
  }
});

test('the neighbour makes room when letting go would do it, and goes back when it would not', () => {
  const grip = createGrip(stage, state, yes[0]);
  const friend = state.spots[yes[1]];
  const at = () => carried(stage, grip).find(([id]) => id === friend)?.[1];
  follow(grip, yes, 0.4, 1);
  assert.equal(at(), undefined, 'not yet');
  follow(grip, yes, 1, 1);
  const [x, z] = stage.ground(yes[0]);
  assert.ok(Math.hypot(at().x - x, at().z - z) < 0.01, 'on the free spot');
  assert.ok(grip.y < 0.25, 'and the other hangs low over the new spot');
  follow(grip, yes, 0.2, 1);
  assert.equal(at(), undefined, 'back on its own');
});

test('towards what cannot be done it goes along less, and nobody makes room', () => {
  const grip = createGrip(stage, state, no[0]);
  follow(grip, no, 1, 1, false);
  assert.ok(along(grip, no) > 0.3 && along(grip, no) < 0.5, `${along(grip, no)}`);
  assert.equal(carried(stage, grip).length, 1);
});

test('nobody goes sideways below the hats, however the finger jumps', () => {
  const grip = createGrip(stage, state, yes[0]);
  const jumps = [1, 0.1, 0.9, 0.5, 0, 1];
  for (let n = 0; n < 200; n += 1) {
    const { x, y, z } = grip;
    stepCarry(stage, grip, followGoal(stage, state, grip, finger(yes, jumps[Math.floor(n / 9) % jumps.length])), FRAME);
    const aside = Math.hypot(grip.x - x, grip.z - z);
    assert.ok(aside < 0.021 || Math.max(y, grip.y) > HATS, `picture ${n}: ${aside.toFixed(3)} at ${grip.y.toFixed(2)}`);
  }
});

test('from every moment it comes down where it has to, soon', () => {
  for (let seconds = 0; seconds < 1; seconds += 0.07) {
    for (const k of [0.3, 0.6, 1]) {
      const grip = createGrip(stage, state, yes[0]);
      follow(grip, yes, k, seconds);
      const kept = JSON.stringify(grip);
      const ends = [[planSwap(stage, state, yes[0], yes[1], { from: grip }), yes[1], yes[0]], [planBack(stage, state, grip), yes[0], yes[1]]];
      for (const [track, mine, other] of ends) {
        assert.ok(track.long < 1.4, `${track.long.toFixed(2)} s`);
        for (const [id, spot] of [[state.spots[yes[0]], mine], [state.spots[yes[1]], other]]) {
          const pose = track.poses(track.long).get(id) ?? stage.standing(yes[1]);
          const [x, z] = stage.ground(spot);
          assert.ok(Math.hypot(pose.x - x, pose.y, pose.z - z) < 0.01, `${id} on ${spot}`);
          assert.ok(Math.abs(pose.turn) < 0.05, `${id} looks to the front, ${pose.turn}`);
        }
      }
      assert.equal(JSON.stringify(grip), kept, 'the plan leaves the grip as it was');
    }
  }
});

test('two taps take their time, but not too much, also when it cannot be done', () => {
  const swap = planSwap(stage, state, yes[0], yes[1]);
  assert.ok(swap.long > 0.6 && swap.long < 1.2, `${swap.long}`);
  const refused = planTry(stage, state, no[0], no[1]);
  assert.ok(refused.long < 1.3, `${refused.long}`);
  assert.equal(refused.ids.length, 1);
});

test('one that cannot be lifted stays where it is', () => {
  const [a] = yes;
  const id = /** @type {number} */ (state.spots[a]);
  const frozen = { ...state, ice: [id] };
  const grip = createGrip(stage, frozen, a);
  for (let t = 0; t < 1; t += FRAME) {
    stepCarry(stage, grip, followGoal(stage, frozen, grip, finger(yes, 1, false)), FRAME);
    const [[, pose]] = carried(stage, grip);
    assert.ok(pose.y === 0 && Math.abs(pose.x - stage.ground(a)[0]) < 0.02);
  }
  stepCarry(stage, grip, landGoal(stage, frozen, grip, a), FRAME);
  assert.ok(landed(grip));
});

test('in calm motion nothing swings', () => {
  const grip = createGrip(stage, state, yes[0]);
  for (let t = 0; t < 1; t += FRAME) {
    stepCarry(stage, grip, followGoal(stage, state, grip, finger(yes, t)), FRAME, true);
    assert.deepEqual([grip.pitch, grip.roll], [0, 0]);
  }
  assert.ok(act(level, state, { a: yes[0], b: yes[1] }));
});
