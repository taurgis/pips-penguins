/** The holes on the board: a splash for who goes in, a twinkle for a tap, a glow when somebody will be left. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { onBoard, playOut, run } from '../fake.js';
import { playAll, tenWith } from './drafts.js';

const LEVEL = EXAMPLES.find((level) => level.id === 91);
const withHole = (level) => Boolean(level.floor?.join('').includes('o'));
const withElephant = (level) => level.rows.some((row) => row.includes('E'));
const bitsOf = (engine) => engine.scene.getObjectByName('hole bubbles');
/** How wide the glow ring of the first hole is: 0 when there is none. */
function glowOf(engine) {
  const rings = engine.scene.getObjectByName('hole rings');
  const matrix = new Matrix4();
  rings.getMatrixAt(1, matrix);
  return new Vector3().setFromMatrixScale(matrix).x;
}

test('who slides in splashes, and the level ends without a glow', async () => {
  const { engine, board, session } = onBoard(LEVEL);
  board.setCalm(false);
  run(board, 0.3);
  let drops = 0;
  const heard = [];
  for (const move of LEVEL.plan) {
    await playOut(board, session.play(move), (cue) => heard.push(cue), () => { drops = Math.max(drops, bitsOf(engine).count); });
  }
  assert.ok(heard.includes('hole'), `${heard}`);
  assert.ok(drops >= 12, `drops ${drops}`);
  run(board, 1);
  assert.equal(glowOf(engine), 0);
  board.dispose();
});

/** A small level in which one wrong swap leaves the odd one out on the ice for good. */
const WRONG = {
  id: 2, place: 'bay', rows: ['..yy.', 'r.rry', '.b...'], floor: ['.....', '.....', '..o..'], plan: [], role: 'think', dots: 2,
};
const MISTAKE = { a: 5, b: 6 };

test('when one will be left behind the hole glows, after the turn, until the step back', async () => {
  const { engine, board, session } = onBoard(WRONG);
  run(board, 1);
  assert.equal(glowOf(engine), 0);
  await playOut(board, session.play(MISTAKE), () => {}, () => {}, 1 / 30);
  run(board, 2, 1 / 30);
  while (!session.look(100));
  assert.equal(session.because, 'hole', 'Pip says the same');
  assert.equal(glowOf(engine) > 0.4, true);
  assert.equal(board.lively, true, 'it beats');
  session.undo();
  board.show(session.state);
  run(board, 1, 1 / 30);
  assert.equal(glowOf(engine), 0);
  board.dispose();
});

test('a tap on it twinkles', () => {
  const { engine, board } = onBoard(LEVEL);
  board.setCalm(true);
  run(board, 1);
  assert.equal(bitsOf(engine).count, 0, 'nothing moves by itself in calm motion');
  const spot = LEVEL.floor.join('').indexOf('o');
  board.refuse({ a: spot - 1, b: spot, why: 'hole' });
  run(board, 0.2);
  assert.ok(bitsOf(engine).count > 1);
  board.dispose();
});

test('a level without one has none, and it goes away with its level', () => {
  const { engine, board } = onBoard(LEVEL);
  const other = EXAMPLES.find((level) => level.id === 81);
  board.load(other, createSession(other).state, placeFor(other.place));
  assert.equal(engine.scene.getObjectByName('holes'), undefined);
  board.dispose();
});

test('the board plays the example and ten drafts with it, upright and on its side, and nobody goes through anybody', async () => {
  const chosen = tenWith(withHole, [(level) => level.pip, withElephant]);
  assert.equal(chosen.length, 10);
  await playAll([LEVEL, ...chosen]);
});
