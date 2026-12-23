/** Fresh snow on the board: it is pressed by who comes into it, puffs and thuds once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Matrix4, Vector3 } from 'three';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { moves, start } from '../../../../src/core/rules.js';
import { createSession } from '../../../../src/core/session.js';
import { spotAt } from '../../../../src/shared/floe.js';
import { stageOf } from '../../../../src/render/swim/index.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';

const LEVEL = EXAMPLES.find((level) => level.id === 21);
const SNOW = [...LEVEL.floor.join('')].flatMap((ground, spot) => (ground === '~' ? [spot] : []));

/** The yellow one at the back slides into the snow when the three red ones in front have jumped. */
const SLIDE = { id: 21, place: 'slide', rows: ['...y', '...r', '.rr.'], floor: ['.~..', '....', '....'], plan: [{ a: 7, b: 11 }], role: 'show', dots: 1 };

const meshOf = (engine, name) => engine.scene.getObjectByName(name);
/** How flat each heap is: 1 is untouched. */
function heights(engine) {
  const mesh = meshOf(engine, 'snow heaps');
  return Array.from({ length: mesh.count }, (_, i) => {
    const matrix = new Matrix4();
    mesh.getMatrixAt(i, matrix);
    return new Vector3().setFromMatrixColumn(matrix, 1).length();
  });
}

/** How many penguins slide or swap into a heap in a turn. */
function arrivals(turn, level) {
  const snow = new Set([...level.floor.join('')].flatMap((ground, spot) => (ground === '~' ? [spot] : [])));
  const { a, b } = turn.move;
  const swapped = [[a, b], [b, a]].filter(([to, from]) => snow.has(to) && turn.before.spots[from] !== null).length;
  return swapped + turn.links.flatMap((link) => link.slides).filter((slide) => !slide.gone && snow.has(slide.to)).length;
}

test('a heap lies on every snow spot, pressed down under whoever stands there', () => {
  const { engine, board } = onBoard(LEVEL);
  run(board, 1);
  const { spots } = start(LEVEL);
  const high = heights(engine);
  assert.equal(high.length, SNOW.length);
  SNOW.forEach((spot, i) => {
    if (spots[spot] === null) assert.ok(high[i] > 0.99, `spot ${spot}: ${high[i]}`);
    else assert.ok(high[i] < 0.75, `spot ${spot}: ${high[i]}`);
  });
  // a heap is where its spot is
  const matrix = new Matrix4();
  meshOf(engine, 'snow heaps').getMatrixAt(0, matrix);
  const [x, z] = spotAt(LEVEL, SNOW[0]);
  assert.ok(Math.hypot(matrix.elements[12] - x, matrix.elements[14] - z) < 1e-6);
  board.dispose();
});

test('each penguin that comes into snow thuds once, and throws up flakes', async () => {
  for (const level of [SLIDE, LEVEL]) {
    const { engine, board, session } = onBoard(level);
    run(board, 1);
    let thuds = 0;
    let expected = 0;
    let flakes = 0;
    for (const move of level.plan) {
      const turn = session.play(move);
      expected += arrivals(turn, level);
      await playOut(board, turn, (cue) => { if (cue === 'snow') thuds += 1; }, () => {
        flakes = Math.max(flakes, meshOf(engine, 'snow flakes').count);
      });
    }
    assert.equal(thuds, expected, `level ${level.id}`);
    if (level === SLIDE) {
      assert.equal(expected, 1, 'somebody slides into the snow');
      assert.ok(flakes > 0);
    }
    run(board, 1);
    assert.equal(meshOf(engine, 'snow flakes').count, 0);
    assert.equal(board.lively, false);
    board.dispose();
  }
});

test('a finger that does not wait and a step back are silent, and the heaps follow the state', () => {
  const { engine, board, session } = onBoard(LEVEL);
  run(board, 1);
  const before = heights(engine);
  const heard = [];
  board.play(session.play(LEVEL.plan[0]), (cue) => heard.push(cue));
  board.finish();
  run(board, 1);
  assert.ok(!heard.includes('snow'), heard.join(' '));
  session.undo();
  board.show(session.state);
  run(board, 3);
  assert.ok(!heard.includes('snow'));
  heights(engine).forEach((high, i) => assert.ok(Math.abs(high - before[i]) < 0.01, `heap ${i}`));
  board.dispose();
});

test('in calm motion it still thuds, but nothing flies', async () => {
  const { engine, board, session } = onBoard(SLIDE);
  board.setCalm(true);
  run(board, 1);
  let thuds = 0;
  for (const move of SLIDE.plan) {
    await playOut(board, session.play(move), (cue) => { if (cue === 'snow') thuds += 1; }, () => {
      assert.equal(meshOf(engine, 'snow flakes').count, 0);
    });
  }
  assert.ok(thuds > 0);
  board.dispose();
});

test('a level without snow has no heap', () => {
  const { engine, board } = onBoard(EXAMPLES.find((level) => level.id === 11));
  assert.equal(meshOf(engine, 'snow heaps'), undefined);
  board.dispose();
});

/** Ten of the drafts of the level research with snow or a block, some with Pip or two floes. */
function drafts() {
  const all = Object.values(JSON.parse(readFileSync(new URL('../../../../docs/reference/level-variety/data/levels200.json', import.meta.url), 'utf8')))
    .filter((level) => level.floor?.join('').match(/[~#]/));
  const some = [...all.filter((level) => level.pip).slice(0, 4), ...all.filter((level) => level.floes).slice(0, 3), ...all];
  return [...new Set(some)].slice(0, 10);
}

test('the board plays both examples and ten drafts, upright and on its side, and nobody goes through anybody', async () => {
  const chosen = drafts();
  assert.equal(chosen.length, 10);
  assert.ok(chosen.some((level) => level.pip) && chosen.some((level) => level.floes));
  assert.ok(chosen.some((level) => level.floor.join('').includes('~')) && chosen.some((level) => level.floor.join('').includes('#')));
  for (const [width, height] of [[375, 667], [667, 375]]) {
    for (const [i, level] of [LEVEL, EXAMPLES.find((one) => one.id === 31), ...chosen].entries()) {
      const report = createReport();
      const { board, session } = onBoard(level, { width, height });
      const stage = stageOf(level);
      const look = () => {
        const { poses, leans, ice } = board.picture;
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id ?? i } });
      };
      run(board, 0.5, 1 / 30, look);
      // the plan of a draft, and where it has none, the first swaps that count
      const plan = level.plan?.length ? level.plan : moves(level, createSession(level).state).slice(0, 1);
      for (const move of plan) {
        if (move.pip && session.state.pip !== move.pip) {
          session.walk(move.pip);
          board.walk(move.pip);
          run(board, 1.2, 1 / 30);
        }
        await playOut(board, session.play(move), () => {}, look, 1 / 30);
        standsAs(stage, board.picture, session.state.spots, `draft ${level.id ?? i} ${width}`);
      }
      assert.ok(report.smallest > 0, `draft ${level.id ?? i}: ${JSON.stringify(report.closest[0])}`);
      board.dispose();
    }
  }
});
