/** The rainbow hat on the board: a band under the rows it helps, and nobody goes through anybody. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { boardsFor, playThrough } from './i5-boards.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const BEFORE = ['pip', 'snow', 'block', 'frozen', 'four', 'elephant', 'hole'];
const LEVEL = EXAMPLES.find((level) => level.id === 111);

const groupOf = (engine) => engine.scene.getObjectByName('rainbow');
const shown = (engine) => groupOf(engine).children.filter((band) => band.visible);

test('a band runs under a row with the rainbow hat in it, and it is heard', async () => {
  const { board, engine, session } = onBoard(LEVEL);
  const heard = [];
  let most = 0;
  for (const move of LEVEL.plan) {
    await playOut(board, session.play(move), (cue) => heard.push(cue), () => { most = Math.max(most, shown(engine).length); });
  }
  assert.ok(heard.includes('rainbow'), heard.join(' '));
  assert.ok(most >= 1 && groupOf(engine).userData.rainbow.bands >= 1);
  run(board, 3);
  assert.equal(shown(engine).length, 0, 'it fades away');
  board.dispose();
});

test('a finger that does not wait leaves no band lying', async () => {
  const { board, engine, session } = onBoard(LEVEL);
  for (const move of LEVEL.plan) {
    const ended = board.play(session.play(move));
    run(board, 0.8);
    board.finish();
    await ended;
    run(board, 0.1);
    assert.equal(shown(engine).length, 0);
  }
  board.dispose();
});

test('the example, ten drafts and every earlier idea: upright and on its side', async () => {
  const { all, drafts } = boardsFor('rainbow', BEFORE);
  assert.equal(drafts.length, 10);
  const played = casesOf(import.meta.url, all, 6);
  await playThrough(played);
  await playThrough(played, { width: 667, height: 375 });
});
