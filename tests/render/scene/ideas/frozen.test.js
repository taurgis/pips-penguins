/**
 * Frozen penguins on the board: the cube stands until somebody dives beside it, is gone before its
 * penguin moves, comes back with a step back, and nobody goes through anybody.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { loadDrafts } from '../../../../tools/levels/load.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { stageOf } from '../../../../src/render/swim/index.js';
import { onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';

/** Upright and on its side. */
const SIZES = [[375, 667], [667, 375]];
const EXAMPLE = EXAMPLES.find((level) => level.id === 51);
/** Ten drafts with a cube: with Pip, front and back, two floes, a block and a hole among them. */
const DRAFTS = [53, 54, 56, 57, 64, 72, 80, 95, 124, 190].map((id) => loadDrafts().find((level) => level.id === id));

/** How big the ice of each cube is in the picture on the screen; 0 is gone. */
function cubes(engine) {
  const mesh = engine.scene.getObjectByName('cube ice');
  // the second number of the second column is how high it is, while the floe lies flat
  return Array.from({ length: mesh.count }, (_, i) => Math.hypot(...mesh.instanceMatrix.array.slice(i * 16 + 4, i * 16 + 7)));
}

test('the cube stands at the start, melts before its penguin moves, and freezes again with a step back', async () => {
  const { engine, board, session } = onBoard(EXAMPLE);
  const stage = stageOf(EXAMPLE);
  run(board, 0.5);
  assert.deepEqual(cubes(engine).map((size) => size > 0.9), [true, true]);

  const turn = session.play(EXAMPLE.plan[0]);
  const thawed = turn.links.flatMap((link) => link.thaw);
  assert.ok(thawed.length, 'the first swap of the first level with this idea melts a cube');
  const spotOf = new Map(turn.before.spots.map((id, spot) => [id, spot]));
  const heard = [];
  let melting = 0;
  await playOut(board, turn, (cue) => heard.push(cue), () => {
    const sizes = cubes(engine);
    if (sizes.some((size) => size > 0.05 && size < 0.8)) melting += 1;
    for (const [i, id] of turn.before.ice.entries()) {
      const pose = board.picture.poses.get(id);
      const home = stage.standing(spotOf.get(id));
      const gone = !pose || Math.hypot(pose.x - home.x, pose.z - home.z) > 0.05;
      if (gone) assert.ok(sizes[i] < 0.01, `penguin ${id} moves inside its cube`);
    }
  }, 1 / 60);
  assert.ok(heard.includes('thaw'), 'it is heard');
  assert.ok(melting > 5, `the cube is seen to melt, ${melting} pictures`);
  turn.before.ice.forEach((id, i) => {
    assert.equal(cubes(engine)[i] > 0.9, !thawed.includes(id), `cube ${i} after the turn`);
  });

  session.undo();
  board.show(session.state);
  run(board, 6);
  assert.deepEqual(cubes(engine).map((size) => size > 0.9), [true, true], 'frozen again');
  board.dispose();
});

test('a finger that does not wait leaves no cube half melted, and a tap shakes only the penguin', async () => {
  const { engine, board, session } = onBoard(EXAMPLE);
  const turn = session.play(EXAMPLE.plan[0]);
  board.play(turn);
  run(board, 0.6);
  board.finish();
  turn.before.ice.forEach((id, i) => {
    const size = cubes(engine)[i];
    assert.ok(turn.state.ice.includes(id) ? size > 0.9 : size < 0.01, `cube ${i}: ${size}`);
  });
  session.undo();
  board.show(session.state);
  run(board, 6);
  const id = session.state.ice[0];
  const spot = session.state.spots.indexOf(id);
  const before = cubes(engine);
  const home = board.picture.poses.get(id).x;
  board.refuse({ a: spot, why: 'frozen' });
  let shook = 0;
  run(board, 0.5, 1 / 60, () => { shook = Math.max(shook, Math.abs(board.picture.poses.get(id).x - home)); });
  assert.ok(shook > 0.005, 'the penguin shivers');
  assert.deepEqual(cubes(engine), before);
  board.dispose();
});

test('the example and ten drafts with a cube end where the rules say, and nobody goes through anybody', async () => {
  const report = createReport();
  for (const [width, height] of SIZES) {
    for (const level of [EXAMPLE, ...DRAFTS]) {
      const { board, session } = onBoard(level, { width, height });
      const stage = stageOf(level);
      const look = () => {
        const { poses, leans, ice } = board.picture;
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id } });
      };
      for (const move of level.plan) {
        if (move.pip && session.state.pip !== move.pip) {
          session.walk(move.pip);
          board.walk(move.pip);
          run(board, 1, 1 / 30);
        }
        const turn = session.play(move);
        await playOut(board, turn, () => {}, look, 1 / 30);
        standsAs(stage, board.picture, turn.state.spots, `level ${level.id}`);
      }
      board.dispose();
    }
  }
  assert.ok(report.smallest > 0, JSON.stringify(report.closest, null, 1));
});
