/** Ten drafts of the level research with one idea, and how a board plays them while everybody is watched. */
import assert from 'node:assert/strict';
import { LEVELS } from '../../../../src/levels/index.js';
import { stageOf } from '../../../../src/render/swim/index.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';
import { playableDrafts } from '../../../drafts.js';

// with the levels of the game after them, for an idea of which fewer than ten drafts can still be won
const ALL = [...playableDrafts(), ...LEVELS];

/** Ten that have `has`: first some with each of the earlier ideas, then whoever comes. */
export function tenWith(has, earlier) {
  const all = ALL.filter(has);
  const mixed = earlier.flatMap((other) => all.filter(other).slice(0, 3));
  return [...new Set([...mixed, ...all])].slice(0, 10);
}

/**
 * Play the plan of each level, upright and on its side. `look` sees every frame.
 * @param {any[]} levels @param {(at: any) => void} [look] @param {(cue: string, level: any) => void} [heard]
 */
export async function playAll(levels, look = () => {}, heard = () => {}) {
  for (const [width, height] of [[375, 667], [667, 375]]) {
    for (const level of levels) {
      const report = createReport();
      const { engine, board, session } = onBoard(level, { width, height });
      const stage = stageOf(level);
      const each = () => {
        const { poses, leans, ice } = board.picture;
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id } });
        look({ engine, board, session, stage, level });
      };
      run(board, 0.5, 1 / 30, each);
      for (const move of level.plan) {
        if (move.pip && session.state.pip !== move.pip) {
          session.walk(move.pip);
          board.walk(move.pip);
          run(board, 1.2, 1 / 30, each);
        }
        await playOut(board, session.play(move), (cue) => heard(cue, level), each, 1 / 30);
        standsAs(stage, board.picture, session.state, `level ${level.id} ${width}`);
      }
      assert.ok(report.smallest > 0, `level ${level.id} ${width}: ${JSON.stringify(report.closest[0])}`);
      board.dispose();
    }
  }
}
