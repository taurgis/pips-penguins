/** A turn that somebody waits for, and the stars of a win, on the real board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/index.js';
import { onBoard, playOut, run } from './fake.js';

const level = LEVELS[2];
/** Everybody on the ice. Who swims goes on swimming, so two boards differ there with their clocks. */
const onIce = (board, state) => state.spots.filter((id) => id !== null)
  .map((id) => [id, board.picture.poses.get(id)?.x.toFixed(2), board.picture.poses.get(id)?.z.toFixed(2)]);

/** Seconds until the turn has landed, and whether it was hurried on the way. */
async function time(board, turn, hurried) {
  let seconds = 0;
  let quick = false;
  const step = 1 / 60;
  const ended = playOut(board, turn, () => {}, () => { seconds += step; quick ||= board.hurrying; }, step);
  if (hurried) board.hurry();
  await ended;
  return { seconds, quick };
}

test('a turn that somebody waits for goes by much quicker, and everybody ends in the same place', async () => {
  const slow = onBoard(level);
  const turn = slow.session.play(level.plan[0]);
  const whole = await time(slow.board, turn, false);

  const fast = onBoard(level);
  const hurried = await time(fast.board, fast.session.play(level.plan[0]), true);
  assert.equal(hurried.quick, true);
  assert.ok(hurried.seconds < 0.8 && hurried.seconds < whole.seconds / 2, `${hurried.seconds} of ${whole.seconds}`);
  assert.equal(fast.board.hurrying, false, 'the turn is over, and so is the hurry');

  run(slow.board, 6);
  run(fast.board, 6);
  assert.deepEqual(onIce(fast.board, turn.state), onIce(slow.board, turn.state));
});

test('calm motion is never hurried', async () => {
  const at = onBoard(level);
  at.board.setCalm(true);
  const { quick } = await time(at.board, at.session.play(level.plan[0]), true);
  assert.equal(quick, false);
});

test('a win bursts stars, and calm motion has none', async () => {
  for (const calm of [false, true]) {
    const at = onBoard(LEVELS[0]);
    at.board.setCalm(calm);
    await playOut(at.board, at.session.play(LEVELS[0].plan[0]));
    const burst = at.engine.scene.getObjectByName('burst');
    at.board.party();
    run(at.board, 0.3);
    assert.equal(burst.visible, !calm);
    at.board.dispose();
  }
});
