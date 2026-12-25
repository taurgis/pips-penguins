/** Pip who helps, on the board: how he holds, shoves and leaps, without going through anybody. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { act, moves, start } from '../../../../src/core/rules.js';
import { PIP } from '../../../../src/render/swim/body.js';
import { between, bodyOf } from '../../../../src/render/swim/gap.js';
import { stageOf } from '../../../../src/render/swim/index.js';
import { stand } from '../../../../src/render/swim/pose.js';
import { holdingSpot, HOLD_TURN } from '../../../../src/render/swim/stage.js';
import { crowd } from '../../../../tools/clip/boards.mjs';
import { loadDrafts } from '../../../../tools/levels/load.js';
import { playableDrafts } from '../../../drafts.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';

const LEVEL = EXAMPLES.find((level) => level.id === 11);

/** The group that the board places and turns: it holds the fox, which holds the mesh. */
const pipOf = (engine) => engine.scene.getObjectByName('pip').parent.parent;
const printsOf = (engine) => engine.scene.getObjectByName('pip prints');
const facing = (engine, way) => Math.cos(pipOf(engine).rotation.y - way) > 0.9999;

/** The smallest gap between Pip, wherever he is just now, and everybody who can be seen. */
function gapToPip(engine, board, stage) {
  const { x, y, z } = pipOf(engine).position;
  const pip = bodyOf(PIP, stand({ x, y, z }), -1);
  let least = Infinity;
  for (const [id, pose] of board.picture.poses) {
    const body = pose && bodyOf(stage.balls(id), pose);
    if (body) least = Math.min(least, between(body, pip, 1));
  }
  return least;
}

test('he leans on the corner of the floe on his side, and turned to it', () => {
  const { engine, board } = onBoard(LEVEL);
  run(board, 2);
  const [x, z] = holdingSpot(stageOf(LEVEL).plan, 'right');
  const pip = pipOf(engine);
  assert.ok(Math.hypot(pip.position.x - x, pip.position.z - z) < 1e-6, `at ${pip.position.x}, ${pip.position.z}`);
  assert.ok(facing(engine, -HOLD_TURN), `turned ${pip.rotation.y}`);
  board.dispose();
});

test('once he leans, nothing of his asks for more pictures', () => {
  // (the prints of his first level swell, which does)
  const { board } = onBoard({ ...LEVEL, lesson: undefined });
  run(board, 3);
  assert.equal(board.lively, false);
  board.dispose();
});

test('a tap finds him where he leans, and on his empty floe', () => {
  const { board } = onBoard(LEVEL);
  run(board, 1);
  const him = board.screenOf({ pip: null });
  assert.deepEqual(board.at(him.x, him.y), { pip: 'right' });
  const empty = board.screenOf({ pip: 'left' });
  assert.deepEqual(board.at(empty.x, empty.y), { pip: 'left' });
  board.dispose();
});

test('he leaps to the other floe, turned to the floe he lands at, past everybody', async () => {
  const { engine, board, session } = onBoard(LEVEL);
  const stage = stageOf(LEVEL);
  run(board, 1);
  let high = 0;
  let least = Infinity;
  session.walk('left');
  let done = false;
  board.walk('left').then(() => { done = true; });
  run(board, 1.5, 1 / 60, () => {
    high = Math.max(high, pipOf(engine).position.y);
    least = Math.min(least, gapToPip(engine, board, stage));
  });
  await null;
  assert.ok(done);
  assert.ok(high > 0.5, `no higher than ${high}`);
  assert.ok(least > 0, `gap ${least}`);
  assert.ok(pipOf(engine).position.x < 0);
  assert.ok(facing(engine, HOLD_TURN), `turned ${pipOf(engine).rotation.y}`);
  board.dispose();
});

test('with a full sea round the floe he still leaps past everybody', () => {
  for (const size of [[4, 3], [6, 5], [6, 4, true]]) {
    const level = { ...crowd(size, 7), pip: 'right' };
    const { engine, board } = onBoard(level);
    const stage = stageOf(level);
    board.show({ ...start(level), spots: start(level).spots.map(() => null) });
    run(board, 1);
    let least = Infinity;
    for (let i = 0; i < 8; i += 1) {
      board.walk(i % 2 ? 'right' : 'left');
      run(board, 1.1 + i * 0.13, 1 / 30, () => { least = Math.min(least, gapToPip(engine, board, stage)); });
    }
    assert.ok(least > 0, `${size}: gap ${least}`);
    board.dispose();
  }
});

/** A first swap that he holds, with the side that he has to stand on for it. */
function heldSwap() {
  const found = moves(LEVEL, start(LEVEL)).find((move) => {
    const { session, board } = onBoard(LEVEL);
    if (move.pip !== session.state.pip) session.walk(move.pip);
    const turn = session.play({ a: move.a, b: move.b });
    board.dispose();
    return turn.links[0].held.includes('pip');
  });
  assert.ok(found, 'the example level has a swap that he holds');
  return found;
}

test('when the floe wants to come up on his side it rises a little, and he has it down again', async () => {
  const move = heldSwap();
  const { board, session } = onBoard(LEVEL);
  if (move.pip !== session.state.pip) {
    session.walk(move.pip);
    board.walk(move.pip);
  }
  run(board, 1.5);
  const up = move.pip === 'right' ? 1 : -1;
  let most = 0;
  await playOut(board, session.play({ a: move.a, b: move.b }), () => {}, () => {
    most = Math.max(most, up * board.picture.leans[0].z);
  });
  assert.ok(most > 0.05 && most < 0.1, `up by ${most}`);
  assert.equal(board.picture.leans[0].z, 0);
  board.dispose();
});

test('a finger that does not wait finds the floe level at once', () => {
  const move = heldSwap();
  const { board, session } = onBoard(LEVEL);
  if (move.pip !== session.state.pip) {
    session.walk(move.pip);
    board.walk(move.pip);
  }
  run(board, 1.5);
  board.play(session.play({ a: move.a, b: move.b }), () => {});
  let lean = 0;
  for (let i = 0; i < 400 && lean === 0; i += 1) {
    board.update(1 / 60);
    lean = board.picture.leans[0].z;
  }
  assert.ok(lean !== 0, 'the floe came up');
  board.finish();
  run(board, 0.1);
  assert.equal(board.picture.leans[0].z, 0);
  board.dispose();
});

test('paw prints ask him over to the empty floe, and swell until he has been seen to walk', () => {
  const { engine, board, session } = onBoard(LEVEL);
  let most = 1;
  run(board, 1, 1 / 60, () => { most = Math.max(most, printsOf(engine).scale.x); });
  assert.ok(most > 1.1, `swelled to ${most}`);
  assert.ok(printsOf(engine).position.x < 0, 'on the left, as he is on the right');
  session.walk('left');
  board.walk('left');
  run(board, 1);
  assert.ok(printsOf(engine).position.x > 0);
  assert.equal(printsOf(engine).scale.x, 1);
  board.dispose();
});

test('in calm motion he is simply there, and the prints are larger without moving', () => {
  const { engine, board, session } = onBoard(LEVEL);
  board.setCalm(true);
  run(board, 1);
  const size = printsOf(engine).scale.x;
  assert.ok(size > 1.1);
  run(board, 0.3);
  assert.equal(printsOf(engine).scale.x, size);
  session.walk('left');
  board.walk('left');
  board.update(1 / 60);
  assert.equal(pipOf(engine).position.y, 0);
  assert.ok(pipOf(engine).position.x < 0);
  assert.ok(facing(engine, HOLD_TURN), `turned ${pipOf(engine).rotation.y}`);
  board.dispose();
});

test('a level without him has neither prints nor a lean', () => {
  const { engine, board } = onBoard({ ...LEVEL, pip: undefined, lesson: undefined, plan: [] });
  run(board, 1);
  assert.equal(printsOf(engine), undefined);
  assert.equal(pipOf(engine).rotation.y, 0);
  board.dispose();
});

/** The first swap that counts, again and again. */
function firstOnes(level) {
  const plan = [];
  for (let state = start(level); plan.length < 8 && moves(level, state).length;) {
    const [move] = moves(level, state);
    plan.push(move);
    state = act(level, state, move).state;
  }
  return plan;
}

/** Ten of the drafts of the level research with him: with two floes, four ways and alone. */
function drafts() {
  const all = playableDrafts().filter((level) => level.pip);
  const two = all.filter((level) => level.floes).slice(0, 3);
  const four = all.filter((level) => level.four && !level.floes).slice(0, 3);
  return [...two, ...four, ...all.filter((level) => !level.floes && !level.four)].slice(0, 10);
}

test('the board plays ten drafts with him, upright and on its side, and nobody goes through anybody', async () => {
  const chosen = drafts();
  assert.equal(chosen.length, 10);
  for (const [width, height] of [[375, 667], [667, 375]]) {
    for (const level of chosen) {
      const report = createReport();
      const { engine, board, session } = onBoard(level, { width, height });
      const stage = stageOf(level);
      let walking = Infinity;
      const look = () => {
        const { poses, leans, ice } = board.picture;
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id } });
      };
      run(board, 0.5, 1 / 30, look);
      for (const move of level.plan) {
        if (move.pip && session.state.pip !== move.pip) {
          session.walk(move.pip);
          board.walk(move.pip);
          run(board, 1.2, 1 / 30, () => { walking = Math.min(walking, gapToPip(engine, board, stage)); });
        }
        await playOut(board, session.play(move), () => {}, look, 1 / 30);
        standsAs(stage, board.picture, session.state, `draft ${level.id} ${width}`);
      }
      assert.ok(walking > 0, `draft ${level.id}: walking, ${walking}`);
      assert.ok(report.smallest > 0, `draft ${level.id}: ${JSON.stringify(report.closest[0])}`);
      board.dispose();
    }
  }
});

test('his shove waits for whoever is still in the air beside the floe', async () => {
  // drafts in which a diver was inside a penguin that rose with the floe; one that cannot be won under
  // today's rule is played as far as the first swaps go
  const can = playableDrafts();
  const tight = loadDrafts().filter((level) => [19, 47, 164, 184, 190].includes(level.id))
    .map((level) => can.find((one) => one.id === level.id) ?? { ...level, plan: firstOnes(level) });
  assert.equal(tight.length, 5);
  for (const level of tight) {
    const report = createReport();
    const { board, session } = onBoard(level);
    const stage = stageOf(level);
    for (const move of level.plan) {
      if (move.pip && session.state.pip !== move.pip) {
        session.walk(move.pip);
        board.walk(move.pip);
        run(board, 1.2, 1 / 30);
      }
      await playOut(board, session.play(move), () => {}, () => {
        const { poses, leans, ice } = board.picture;
        measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id } });
      });
    }
    assert.ok(report.smallest > 0, `draft ${level.id}: ${JSON.stringify(report.closest[0])}`);
    board.dispose();
  }
});
