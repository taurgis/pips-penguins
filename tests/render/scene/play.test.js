/** The plans of the reference levels, played through the board: everybody ends where the state says. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import { moves } from '../../../src/core/rules.js';
import { stageOf } from '../../../src/render/swim/index.js';
import { random } from '../../../tools/clip/ways.mjs';
import { onBoard, playOut, run } from './fake.js';
import { standsAs } from './wrong.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const REFERENCE = [...LEVELS, ...EXAMPLES];

/** Pip walks first where the plan says so. */
function walk({ board, session }, move) {
  if (!move.pip || session.state.pip === move.pip) return;
  session.walk(move.pip);
  board.walk(move.pip);
}

/** Who stands where after the swap, and after every link of the chain. */
function positions(turn) {
  const swapped = turn.before.spots.slice();
  const { a, b } = turn.move;
  [swapped[a], swapped[b]] = [swapped[b], swapped[a]];
  return [{ ...turn.before, spots: swapped }, ...turn.links.map((link) => link.state)];
}

test('after every link of every plan everybody is where the state says', async () => {
  for (const level of casesOf(import.meta.url, REFERENCE, 4)) {
    const played = onBoard(level);
    const { board, session } = played;
    const stage = stageOf(level);
    for (const move of level.plan) {
      walk(played, move);
      const turn = session.play(move);
      assert.ok(turn, `level ${level.id}: the plan can be played`);
      const expected = positions(turn);
      let row = 0;
      await playOut(board, turn, (cue) => {
        // A row starts when the floe is level again and everybody has slid.
        if (cue !== 'row') return;
        standsAs(stage, board.picture, expected[row], `level ${level.id}, before row ${row + 1}`, 0.06, row ? expected[row] : turn.before);
        row += 1;
      });
      assert.equal(row, turn.links.length, `level ${level.id}: every row is heard`);
      run(board, 0.1);
      standsAs(stage, board.picture, turn.state, `level ${level.id}, after ${move.a}-${move.b}`);
    }
    board.dispose();
  }
});

test('a finger that lands at any moment finds everybody where the state says', async () => {
  const rnd = random(5);
  for (const level of casesOf(import.meta.url, REFERENCE, 4)) {
    const played = onBoard(level);
    const { board, session } = played;
    const stage = stageOf(level);
    for (const move of level.plan) {
      walk(played, move);
      const turn = session.play(move);
      let done = false;
      const ended = board.play(turn).then(() => { done = true; });
      const when = rnd() < 0.2 ? 0 : rnd() * 3;
      run(board, when);
      board.finish();
      await ended;
      assert.ok(done);
      standsAs(stage, board.picture, turn.state, `level ${level.id}, finger after ${when.toFixed(2)} s`);
      run(board, 0.5);
      standsAs(stage, board.picture, turn.state, `level ${level.id}, a while after that finger`);
    }
    board.dispose();
  }
});

test('ten random ways through every level, with a finger now and then and steps back', async () => {
  const rnd = random(11);
  for (const level of casesOf(import.meta.url, REFERENCE, 4)) {
    const { board, session } = onBoard(level);
    const stage = stageOf(level);
    for (let way = 0; way < 10; way += 1) {
      for (let step = 0; step < 4; step += 1) {
        const open = moves(level, session.state);
        if (!open.length || session.solved) break;
        const move = open[Math.floor(rnd() * open.length)];
        if (move.pip && session.state.pip !== move.pip) session.walk(move.pip);
        const turn = session.play(move);
        board.play(turn);
        // some turns are watched to their end, some are not waited for
        run(board, rnd() < 0.3 ? 6 : rnd() * 1.5, 1 / 20);
      }
      board.finish();
      standsAs(stage, board.picture, session.state, `level ${level.id}, way ${way}`);
      if (rnd() < 0.5) session.undo();
      else session.again();
      board.show(session.state);
      run(board, rnd() < 0.5 ? 0.2 : 4, 1 / 20);
      board.finish();
      standsAs(stage, board.picture, session.state, `level ${level.id}, back after way ${way}`);
    }
    board.dispose();
  }
});
