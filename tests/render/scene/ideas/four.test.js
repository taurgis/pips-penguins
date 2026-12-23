/**
 * Front and back on the board: the floe tips to the front and the back, everybody slides that way,
 * and nobody goes through anybody. The lines across the floe are the place kit's (`places/kit.js`).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { loadDrafts } from '../../../../tools/levels/load.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { stageOf } from '../../../../src/render/swim/index.js';
import { drag, onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';

/** Upright and on its side. */
const SIZES = [[375, 667], [667, 375]];
const EXAMPLE = EXAMPLES.find((level) => level.id === 61);
/** Ten drafts that tip four ways: with Pip, two floes, a block, a cube and a hole among them. */
const DRAFTS = [64, 67, 68, 71, 73, 80, 98, 127, 180, 185].map((id) => loadDrafts().find((level) => level.id === id));

test('the example and ten drafts tip to the front and the back without anybody touching', async () => {
  const report = createReport();
  const seen = new Set();
  for (const [width, height] of SIZES) {
    for (const level of [EXAMPLE, ...DRAFTS]) {
      const { board, session } = onBoard(level, { width, height });
      const stage = stageOf(level);
      const look = () => {
        const { poses, leans, ice } = board.picture;
        for (const lean of leans) {
          if (lean.x > 0.05) seen.add('front');
          if (lean.x < -0.05) seen.add('back');
        }
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id } });
      };
      for (const move of level.plan) {
        if (move.pip && session.state.pip !== move.pip) {
          session.walk(move.pip);
          board.walk(move.pip);
          run(board, 1, 1 / 30);
        }
        // the finger shows the way first
        const [from, to] = session.state.spots[move.a] === null ? [move.b, move.a] : [move.a, move.b];
        for (let k = 0.1; k < 0.95; k += 0.1) {
          drag(board, session, from, to, k);
          run(board, 1 / 30, 1 / 30, look);
        }
        const turn = session.play(move);
        await playOut(board, turn, () => {}, look, 1 / 30);
        standsAs(stage, board.picture, turn.state.spots, `level ${level.id}`);
      }
      board.dispose();
    }
  }
  assert.deepEqual([...seen].sort(), ['back', 'front']);
  assert.ok(report.smallest > 0, JSON.stringify(report.closest, null, 1));
});
