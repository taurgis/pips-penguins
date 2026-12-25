/** Ice blocks on the board: a knock when somebody stops against one, a sparkle when tried. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { spotAt } from '../../../../src/shared/floe.js';
import { onBoard, playOut, run } from '../fake.js';

const LEVEL = EXAMPLES.find((level) => level.id === 31);
const BLOCKS = [...LEVEL.floor.join('')].flatMap((ground, spot) => (ground === '#' ? [spot] : []));
const WAYS = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };

const meshOf = (engine, name) => engine.scene.getObjectByName(name);

/** How many penguins stop against a block in a turn. */
function knocks(turn) {
  const width = LEVEL.rows[0].length;
  return turn.links.flatMap((link) => link.slides.filter((slide) => {
    const [dx, dz] = WAYS[link.tips[slide.floe]];
    const next = slide.to + dx + dz * width;
    return !slide.gone && (!dx || Math.floor(next / width) === Math.floor(slide.to / width)) && BLOCKS.includes(next);
  })).length;
}

test('a block stands on each of its spots', () => {
  const { engine, board } = onBoard(LEVEL);
  run(board, 1);
  const mesh = meshOf(engine, 'ice blocks');
  assert.equal(mesh.count, BLOCKS.length);
  BLOCKS.forEach((spot, i) => {
    const matrix = new Matrix4();
    mesh.getMatrixAt(i, matrix);
    const [x, z] = spotAt(LEVEL, spot);
    // the floe already lies a little down where it is heavy, and the block with it
    assert.ok(Math.hypot(matrix.elements[12] - x, matrix.elements[14] - z) < 0.15, `block ${spot}`);
  });
  board.dispose();
});

test('each penguin that stops against a block knocks once, and it sparkles', async () => {
  const { engine, board, session } = onBoard(LEVEL);
  run(board, 1);
  let heard = 0;
  let expected = 0;
  let sparkled = false;
  for (const move of LEVEL.plan) {
    const turn = session.play(move);
    expected += knocks(turn);
    await playOut(board, turn, (cue) => { if (cue === 'block') heard += 1; }, () => {
      sparkled ||= meshOf(engine, 'ice sparkle').visible;
    });
  }
  assert.ok(expected > 0, 'the example slides somebody against a block');
  assert.equal(heard, expected);
  assert.ok(sparkled);
  run(board, 2);
  assert.equal(meshOf(engine, 'ice sparkle').visible, false);
  assert.equal(board.lively, false);
  board.dispose();
});

test('a finger that tries a block sees it sparkle and a bubble rise, and in calm motion only the sparkle', () => {
  const { engine, board } = onBoard(LEVEL);
  run(board, 1);
  const spot = BLOCKS[0];
  board.refuse({ a: spot - 1 >= 0 ? spot - 1 : spot + 1, b: spot, why: 'block' });
  run(board, 0.2);
  assert.ok(meshOf(engine, 'ice sparkle').visible);
  assert.ok(meshOf(engine, 'ice bubble').visible);
  run(board, 2);
  assert.ok(!meshOf(engine, 'ice bubble').visible);
  board.setCalm(true);
  board.refuse({ a: spot, why: 'block' });
  run(board, 0.1);
  assert.ok(meshOf(engine, 'ice sparkle').visible);
  assert.ok(!meshOf(engine, 'ice bubble').visible);
  board.dispose();
});

test('a finger that does not wait hears no knock', () => {
  const { board, session } = onBoard(LEVEL);
  run(board, 1);
  const heard = [];
  for (const move of LEVEL.plan) {
    board.play(session.play(move), (cue) => heard.push(cue));
    board.finish();
    run(board, 0.3);
  }
  assert.ok(!heard.includes('block'), heard.join(' '));
  board.dispose();
});
