/** The fish basket on the board: it slides and rattles, the arrows glow when it ends up wrong. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { moves } from '../../../../src/core/rules.js';
import { createBasket } from '../../../../src/render/figures/basket.js';
import { createGoal, goalPlaces, REACH } from '../../../../src/render/figures/basket-goal.js';
import { ballsOf } from '../../../../src/render/swim/body.js';
import { SKIM } from '../../../../src/render/swim/dive.js';
import { placed } from '../../../../src/render/swim/pose.js';
import { random } from '../../../../tools/clip/ways.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { boardsFor, playThrough } from './i5-boards.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const BEFORE = ['pip', 'snow', 'block', 'frozen', 'four', 'elephant', 'hole', 'rainbow'];
const LEVEL = EXAMPLES.find((level) => level.id === 131);
/** The same floe with the arrows on the other side: here it can end up wrong. */
const WRONG = { ...LEVEL, id: 931, goal: /** @type {const} */ ('left'), plan: [] };
const basketOf = (engine) => engine.scene.getObjectByName('basket');

test('the drawing stays inside the balls that the gap test measures', () => {
  const balls = ballsOf({ kind: 'basket', at: 0 });
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const made = createBasket(preset);
    let most = 0;
    let triangles = 0;
    made.object.traverse((mesh) => {
      if (!mesh.geometry || mesh.userData.ink) return;
      const at = mesh.geometry.attributes.position;
      triangles += mesh.geometry.index.count / 3;
      for (let i = 0; i < at.count; i += 1) {
        const out = Math.min(...balls.map(([x, y, z, r]) => Math.hypot(at.getX(i) - x, at.getY(i) - y, at.getZ(i) - z) - r));
        most = Math.max(most, out);
      }
    });
    assert.ok(most <= 0.03, `${preset}: ${most.toFixed(3)} outside`);
    assert.ok(triangles <= { high: 3000, balanced: 1800, saver: 900 }[preset], `${preset}: ${triangles} triangles`);
    made.dispose();
  }
});

test('at rest it costs no more than another idea: tub and fish are one drawing, so are the signs', () => {
  const drawings = (object) => {
    const found = [];
    object.traverse((mesh) => { if (mesh.geometry) found.push(mesh); });
    return found;
  };
  const tub = createBasket('high');
  const goal = createGoal(1.8);
  assert.equal(drawings(tub.object).filter((mesh) => !mesh.userData.ink).length, 1);
  assert.equal(drawings(tub.object).length, 2, 'and its ink line');
  assert.equal(drawings(goal.object).length, 1);
  tub.dispose();
  goal.dispose();
});

test('arrows and plank lie along the whole edge, between the rows, however deep the floe', () => {
  for (const rows of [2, 3, 4, 5]) {
    const deep = (rows * 1.2) / 2;
    const { plank, arrows } = goalPlaces(deep);
    assert.equal(arrows.length, rows, `${rows} rows`);
    assert.ok(Math.abs(plank) <= 0.61 && [...arrows, plank].every((z) => Math.abs(z) <= deep - 0.15), `${plank} ${arrows}`);
    createGoal(deep).dispose();
  }
});

test('it is drawn where it stands, rattles at a tap and is heard when it slides', async () => {
  const { board, engine, session } = onBoard(LEVEL);
  run(board, 1);
  const tub = basketOf(engine).children.find((child) => child.name === 'fish basket');
  assert.ok(tub.visible);
  assert.equal(board.lively, false, 'at rest nothing asks for pictures');
  const spot = [...LEVEL.rows.join('')].indexOf('F');
  board.refuse({ a: spot, why: 'basket' });
  board.update(1 / 30);
  assert.equal(basketOf(engine).userData.basket.rattles, 1);
  assert.ok(Math.abs(tub.rotation.z) > 0.005 || tub.children[1].position.y > 0.001, 'it rattles');
  run(board, 2);
  const heard = [];
  for (const move of LEVEL.plan) await playOut(board, session.play(move), (cue) => heard.push(cue));
  assert.equal(heard.filter((cue) => cue === 'basket').length, 2, 'once for each slide');
  assert.equal(basketOf(engine).userData.basket.glows, false, 'it is where it has to be');
  board.dispose();
});

test('the arrows glow exactly when Pip says the basket ends up wrong', async () => {
  const rnd = random(3);
  const { board, engine, session } = onBoard(WRONG);
  let glowed = 0;
  for (let way = 0; way < 40; way += 1) {
    session.again();
    board.show(session.state);
    board.finish();
    for (let step = 0; step < 4 && !session.solved; step += 1) {
      const open = moves(WRONG, session.state);
      if (!open.length) break;
      const turn = session.play(open[Math.floor(rnd() * open.length)]);
      board.play(turn);
      board.finish();
      session.look(1000);
      run(board, 0.3);
      const wrong = session.because === 'basket';
      assert.equal(basketOf(engine).userData.basket.glows, wrong, `way ${way}`);
      glowed += wrong ? 1 : 0;
    }
  }
  assert.ok(glowed > 0, 'some way ends wrong');
  board.dispose();
});

test('the arrows lean with their floe, and nobody who dives or swims runs into them', async () => {
  const { all, drafts } = boardsFor('basket', BEFORE);
  assert.equal(drafts.length, 10);
  const played = casesOf(import.meta.url, all, 6);
  let nearest = Infinity;
  await playThrough(played, undefined, ({ level, board, engine, stage }) => {
    const goal = engine.scene.getObjectByName('basket goal');
    if (!goal) return;
    const sign = level.goal === 'left' ? -1 : 1;
    const floe = level.floes && sign > 0 ? 1 : 0;
    assert.equal(goal.parent.rotation.z, board.picture.leans[floe].z);
    const edge = stage.plan.half[0];
    for (const [id, pose] of board.picture.poses) {
      if (!pose) continue;
      for (const [x, y, z, r] of placed(ballsOf(stage.crew[id]), pose)) {
        const out = Math.max(edge - x * sign, 0, x * sign - edge - REACH);
        const deep = Math.max(0, Math.abs(z) - stage.plan.half[1]);
        // only what reaches out over the edge: on the ice they are paint under the feet
        if (x * sign > edge) nearest = Math.min(nearest, Math.hypot(out, deep, pose.under > 0.4 ? 1 : y - 0.014) - r);
      }
    }
  });
  await playThrough(played, { width: 667, height: 375 });
  // as deep as a diver may skim the ice itself, and no more
  assert.ok(nearest > -SKIM, `nearest ${nearest.toFixed(3)}`);
});
