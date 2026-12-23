/** The sea elephant on the board: it lies where the state says, yawns when it should, and nobody goes through it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { crewOf } from '../../../../src/core/board.js';
import { createSession } from '../../../../src/core/session.js';
import { whoYawns } from '../../../../src/render/scene/ideas/elephant.js';
import { onBoard, playOut, run } from '../fake.js';
import { playAll, tenWith } from './drafts.js';

const LEVEL = EXAMPLES.find((level) => level.id === 81);
const withElephant = (level) => level.rows.some((row) => row.includes('E'));
const beastsOf = (engine) => engine.scene.getObjectByName('sea elephants').children;
const elephants = (level) => crewOf(level).flatMap((figure, id) => (figure.kind === 'elephant' ? [id] : []));
const jaw = (beast) => beast.getObjectByName('jaw').rotation.x;

/** The turns of the plan of a level. */
function turnsOf(level) {
  const session = createSession(level);
  return level.plan.map((move) => {
    if (move.pip && session.state.pip !== move.pip) session.walk(move.pip);
    return session.play(move);
  });
}

test('it yawns once a turn at most, and in the example at all', () => {
  const found = turnsOf(LEVEL).map((turn) => whoYawns(LEVEL, turn, elephants(LEVEL)));
  assert.ok(found.some((turn) => turn.length === 1), JSON.stringify(found));
  assert.ok(found.every((turn) => turn.length <= 1));
});

test('the yawn is seen and heard in the turn', async () => {
  const { engine, board, session } = onBoard(LEVEL);
  run(board, 0.5);
  const heard = [];
  let widest = 0;
  for (const move of LEVEL.plan) {
    await playOut(board, session.play(move), (cue) => heard.push(cue), () => { widest = Math.max(widest, jaw(beastsOf(engine)[0])); });
    run(board, 2, 1 / 60, () => { widest = Math.max(widest, jaw(beastsOf(engine)[0])); });
  }
  assert.ok(heard.includes('heavy'), `${heard}`);
  assert.ok(widest > 0.6, `jaw ${widest}`);
  board.dispose();
});

test('a tap that cannot move it makes it yawn, and not in calm motion', () => {
  const spot = LEVEL.rows.join('').indexOf('E');
  for (const calm of [false, true]) {
    const { engine, board } = onBoard(LEVEL);
    board.setCalm(calm);
    run(board, 0.3);
    board.refuse({ a: spot, b: spot - 1, why: 'elephant' });
    let widest = 0;
    run(board, 1.5, 1 / 60, () => { widest = Math.max(widest, jaw(beastsOf(engine)[0])); });
    assert.equal(widest > 0.6, !calm, `jaw ${widest}, calm ${calm}`);
    board.dispose();
  }
});

test('a level without one has none', () => {
  const { engine, board } = onBoard(EXAMPLES.find((level) => level.id === 91));
  assert.equal(engine.scene.getObjectByName('sea elephants'), undefined);
  board.dispose();
});

test('the board plays the example and ten drafts with it, upright and on its side, and nobody goes through anybody', async () => {
  const chosen = tenWith(withElephant, [(level) => level.pip, (level) => level.floor?.join('').includes('o')]);
  assert.equal(chosen.length, 10);
  await playAll([LEVEL, ...chosen], ({ engine, board }) => {
    // each is drawn where the picture has it
    for (const beast of beastsOf(engine)) {
      if (!beast.visible) continue;
      assert.ok([...board.picture.poses.values()].some((pose) => pose && Math.hypot(pose.x - beast.position.x, pose.z - beast.position.z) < 1e-6));
    }
  });
});
