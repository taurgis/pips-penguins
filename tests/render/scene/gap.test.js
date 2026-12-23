/**
 * The gap test (docs/architecture.md section 2) on what the board draws: every frame of every turn of
 * the reference levels, with a finger that holds first, and the party of swimmers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../src/core/session.js';
import { placeFor } from '../../../src/render/places/index.js';
import { stageOf } from '../../../src/render/swim/index.js';
import { createReport, measure } from '../../../tools/clip/measure.mjs';
import { drag, onBoard, playOut, run } from './fake.js';

test('through the board nobody goes through anybody, also when somebody falls', async () => {
  const report = createReport();
  let dazed = 0;
  // one board for all of them, and somebody may fall as often as the board ever lets that be
  const { board } = onBoard(LEVELS[0], { random: () => 0 });
  for (const level of [...LEVELS, ...EXAMPLES]) {
    const session = createSession(level);
    board.load(level, session.state, placeFor(level.place));
    const stage = stageOf(level);
    let what = '';
    const look = () => {
      const { poses, leans, ice } = board.picture;
      for (const pose of poses.values()) if (pose?.dizzy) dazed += 1;
      measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id, what } });
    };
    for (const move of level.plan) {
      if (move.pip && session.state.pip !== move.pip) {
        session.walk(move.pip);
        board.walk(move.pip);
        what = "walking";
        run(board, 1, 1 / 30);
      }
      what = `holding ${move.a}-${move.b}`;
      // the finger rests, goes to the next spot and lets the board show what would happen
      const [from, to] = session.state.spots[move.a] === null ? [move.b, move.a] : [move.a, move.b];
      board.grab(from);
      run(board, 0.1, 1 / 30, look);
      for (let k = 0.05; k < 0.95; k += 0.05) {
        drag(board, session, from, to, k);
        run(board, 1 / 30, 1 / 30, look);
      }
      what = `playing ${move.a}-${move.b}`;
      await playOut(board, session.play(move), () => {}, look, 1 / 30);
    }
    what = 'party';
    board.party();
    run(board, 4, 1 / 30, look);
  }
  board.dispose();
  assert.ok(dazed > 30, `frames with somebody who fell: ${dazed}`);
  const bad = report.closest.filter((one) => !(one.gap > 0));
  assert.deepEqual(bad, [], JSON.stringify(report.closest, null, 1));
  assert.ok(report.smallest > 0, `smallest gap ${report.smallest}`);
  console.log(`# ${report.frames} frames, smallest gap ${report.smallest.toFixed(3)}`, JSON.stringify(report.least));
});
