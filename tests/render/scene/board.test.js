/** What the board does beside playing a plan: a part that breaks, calm motion, holding, the end. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../docs/reference/rules/levels.mjs';
import { placeFor } from '../../../src/render/places/index.js';
import { BOARD_IDEAS } from '../../../src/render/scene/ideas/index.js';
import { lay, stageOf } from '../../../src/render/swim/index.js';
import { drag, onBoard, playOut, run } from './fake.js';
import { standsAs } from './wrong.js';
import { RISE } from '../../../src/shared/floe.js';

const [FIRST, , THIRD] = LEVELS;
const spotsOf = (picture) => JSON.stringify([...picture.poses], (_, value) => (typeof value === 'number' ? Math.round(value * 1e4) / 1e4 + 0 : value));

/** What is said on the console while `work` runs. */
async function said(work) {
  const old = console.error;
  const lines = [];
  console.error = (line) => lines.push(line);
  try {
    await work();
  } finally {
    console.error = old;
  }
  return lines;
}

test('a sound and an idea that throw leave the turn as it was', async () => {
  const boom = () => { throw new Error('broken on purpose'); };
  BOARD_IDEAS.push({ name: 'broken', uses: () => true, turn: boom, dress: boom });
  const lines = await said(async () => {
    const { board, session } = onBoard(THIRD);
    for (const move of THIRD.plan) {
      const turn = session.play(move);
      await playOut(board, turn, boom);
      standsAs(stageOf(THIRD), board.picture, turn.state, 'with broken parts');
    }
    board.dispose();
  });
  BOARD_IDEAS.pop();
  assert.ok(lines.length >= 2, 'what broke is reported');
});

test('a turn that cannot be planned still ends where the state says', async () => {
  await said(async () => {
    const { board, session } = onBoard(THIRD);
    const turn = session.play(THIRD.plan[0]);
    const wrong = { ...turn, links: [{ ...turn.links[0], out: [{ id: 99, spot: 99, floe: 7 }] }] };
    await playOut(board, wrong);
    standsAs(stageOf(THIRD), board.picture, turn.state, 'after a turn that cannot be planned');
    // and the next one is played again
    board.load(THIRD, session.state, placeFor(THIRD.place));
    const next = session.play(THIRD.plan[1]);
    await playOut(board, next);
    standsAs(stageOf(THIRD), board.picture, next.state, 'after that');
    board.dispose();
  });
});

test('in calm motion nothing sways, and a turn still ends right', async () => {
  const { board, session } = onBoard(THIRD);
  board.setCalm(true);
  for (const move of THIRD.plan) await playOut(board, session.play(move));
  standsAs(stageOf(THIRD), board.picture, session.state, 'calm');
  board.party();
  run(board, 2);
  const still = spotsOf(board.picture);
  for (let i = 0; i < 20; i += 1) {
    board.update(0.13);
    assert.equal(spotsOf(board.picture), still);
    // level, and as high out of the water as an empty floe floats
    assert.deepEqual(board.picture.leans, [{ x: 0, y: RISE, z: 0 }]);
  }
  await board.arrive();
  board.dispose();
});

test('a finger lifts, far enough shows the lean, and going back puts it down', () => {
  const { board, session } = onBoard(FIRST);
  const [{ a, b }] = FIRST.plan;
  const id = session.state.spots[a];
  board.update(1 / 60);
  const down = spotsOf(board.picture);
  board.grab(a);
  run(board, 0.2);
  assert.ok(board.picture.poses.get(id).y > 0.05, 'off the ice before the finger moves');
  drag(board, session, a, b, 0.4);
  run(board, 0.5);
  const rests = stageOf(FIRST).rests(session.state);
  assert.deepEqual(board.picture.leans, rests);
  drag(board, session, a, b, 0.6);
  run(board, 0.5);
  const [lean] = board.picture.leans;
  assert.ok(Math.hypot(lean.x - rests[0].x, lean.z - rests[0].z) > 0.01, 'the floe leans further');
  board.let();
  run(board, 1.2);
  assert.equal(spotsOf(board.picture), down);
  assert.ok(Math.abs(board.picture.leans[0].x - rests[0].x) + Math.abs(board.picture.leans[0].z - rests[0].z) < 1e-4, 'as it lay');
  board.dispose();
});

test('one that is picked by a tap stands ready on its spot', () => {
  const { board, session } = onBoard(FIRST);
  const [{ a }] = FIRST.plan;
  const id = session.state.spots[a];
  board.pick(a);
  board.update(1 / 60);
  assert.equal(board.picture.poses.get(id).how, 'held');
  const stage = stageOf(FIRST);
  assert.equal(board.picture.poses.get(id).y, lay(stage, stage.standing(a), stage.rests(session.state)).y);
  board.pick(null);
  board.update(1 / 60);
  assert.equal(board.picture.poses.get(id).how, 'stand');
  board.dispose();
});

test('a finger finds the spot under it, on every screen', async () => {
  const { SCREENS } = await import('./fake.js');
  for (const [width, height] of SCREENS) {
    for (const level of LEVELS) {
      const { board, session } = onBoard(level, { width, height });
      board.setInsets({ top: 64, right: 0, bottom: 90, left: 0 });
      run(board, 2);
      session.state.spots.forEach((_, spot) => {
        const point = board.screenOf({ spot });
        assert.ok(point.x > 0 && point.x < width && point.y > 0 && point.y < height, `${width}x${height}, level ${level.id}, spot ${spot}`);
        assert.deepEqual(board.at(point.x, point.y), { spot });
      });
      board.dispose();
    }
  }
});

test('the end of a level, resting and arriving keep their promises', async () => {
  const { board, session } = onBoard(FIRST);
  await playOut(board, session.play(FIRST.plan[0]));
  board.party();
  run(board, 3);
  assert.ok(board.lively);
  let rested = false;
  board.rest().then(() => { rested = true; });
  run(board, 2);
  await null;
  assert.ok(rested);
  let came = false;
  board.arrive().then(() => { came = true; });
  run(board, 0.45);
  await null;
  assert.ok(came, 'within 0.45 s');
  board.dispose();
});
