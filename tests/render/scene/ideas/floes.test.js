/** Two floes: they lean one after the other, and nobody goes through anybody. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { act, moves, start } from '../../../../src/core/rules.js';
import { AFTER_S, lagsOf } from '../../../../src/render/swim/floes.js';
import { createSwim, planTurn, stageOf } from '../../../../src/render/swim/index.js';
import { onBoard, run } from '../fake.js';
import { boardsFor, playThrough } from './i5-boards.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const BEFORE = ['pip', 'snow', 'block', 'frozen', 'four', 'elephant', 'hole', 'rainbow', 'basket'];
const LEVEL = EXAMPLES.find((level) => level.id === 151);

test('only when both lean does the second one wait', () => {
  assert.deepEqual(lagsOf(['left', 'right']), [0, AFTER_S]);
  assert.deepEqual(lagsOf(['left', null]), [0, 0]);
  assert.deepEqual(lagsOf([null, 'right']), [0, 0]);
  assert.deepEqual(lagsOf(['left']), [0]);
});

/** A turn on one of the boards in which both floes lean at once. */
function bothLean() {
  for (const level of boardsFor('floes', BEFORE).all) {
    let states = [start(level)];
    for (let deep = 0; deep < 3; deep += 1) {
      const next = [];
      for (const state of states) {
        for (const move of moves(level, state)) {
          const turn = act(level, state, move);
          if (turn.links[0]?.tips.filter(Boolean).length === 2) return { level, turn };
          next.push(turn.state);
        }
      }
      states = next;
    }
  }
  throw new Error('no board where both floes lean');
}

test('the left floe leans first, the right one a moment later, and both are heard', () => {
  const { level, turn } = bothLean();
  const stage = stageOf(level);
  const swim = createSwim(stage.lane, {});
  const plan = planTurn(stage, turn, { swim });
  const tips = plan.cues.filter((one) => one.cue === 'tip');
  assert.ok(tips.length >= 2);
  assert.ok(Math.abs(tips[1].t - tips[0].t - AFTER_S) < 1e-9);
  // how far a floe has moved from how it lay before the swap
  const rests = stage.rests(turn.before);
  const lean = (floe, t) => Math.abs(plan.leanAt(floe, t).z - rests[floe].z) + Math.abs(plan.leanAt(floe, t).x - rests[floe].x);
  const at = tips[0].t + AFTER_S * 0.9;
  assert.ok(lean(0, at) > 0.02 && lean(1, at) === 0, `${lean(0, at)} and ${lean(1, at)}`);
  assert.ok(lean(1, tips[1].t + 0.15) > 0.02);
});

test('the example, ten drafts and every earlier idea: upright and on its side', async () => {
  const { all, drafts } = boardsFor('floes', BEFORE);
  assert.equal(drafts.length, 10);
  const played = casesOf(import.meta.url, all, 6);
  await playThrough(played);
  await playThrough(played, { width: 667, height: 375 });
});

test('with Pip he stands at the outer side of the floe that he holds, on either side', () => {
  const level = { ...LEVEL, pip: /** @type {const} */ ('right') };
  const { plan } = stageOf(level);
  const { board, engine, session } = onBoard(level);
  const pip = () => engine.scene.getObjectByName('pip').parent.parent.position.x;
  run(board, 3);
  // beyond the middle of the right floe: a child sees him at that one, not between the two
  assert.ok(pip() > plan.floes[1].middle, `at ${pip()}`);
  session.walk('left');
  board.walk('left');
  run(board, 3);
  assert.ok(pip() < plan.floes[0].middle, `at ${pip()}`);
  board.dispose();
});
