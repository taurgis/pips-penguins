/** The coach of docs/onboarding.md sections 3 and 4: one test for each row of the table. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/part-01.js';
import { openDialog } from '../../../src/ui/base/dialog.js';
import { swipeOf } from '../../../src/ui/play/coach-hand.js';
import { EXAMPLES } from '../../../docs/reference/rules/levels.mjs';
import { arrived, firstSwaps, noRow } from './coach-harness.js';

const level = (id) => LEVELS[id - 1];
const STEPS = (at) => at.helps().map((help) => help.step);

/* ---------------------------------------------------------------- how often it went well */

test('a level solved without help counts for its idea, and a helped one does not', async () => {
  const at = await arrived(1);
  await at.swap(1, 5);
  assert.equal(at.save.row, 1);

  const helped = await arrived(5);
  helped.press('help');
  for (const move of level(5).plan) await helped.swap(move.a, move.b);
  assert.equal(helped.game.running, false);
  assert.equal(helped.save.order, undefined);
});

test('stuck once still counts, stuck twice does not', async () => {
  const [dead] = firstSwaps(level(4)).dead;
  for (const [times, counted] of [[1, 1], [2, undefined]]) {
    const at = await arrived(4);
    for (let i = 0; i < times; i += 1) {
      await at.swap(dead.a, dead.b);
      at.press('undo');
      at.wait(0.5);
    }
    for (const move of level(4).plan) await at.swap(move.a, move.b);
    assert.equal(at.save.order, counted);
  }
});

/* ---------------------------------------------------------------- missing */

test('three swaps in a row that make no row bring step 1, once, while `row` is fresh', async () => {
  const at = await arrived(4);
  const miss = noRow(level(4));
  await at.swap(miss.a, miss.b);
  assert.equal(at.said(), 'That makes no row of three.');
  await at.swap(miss.a, miss.b);
  at.wait(3);
  assert.deepEqual(STEPS(at), []);
  await at.swap(miss.a, miss.b);
  at.wait(2);
  assert.deepEqual(STEPS(at), [], 'his words are heard first');
  at.wait(1);
  assert.deepEqual(STEPS(at), [1]);
  assert.equal(at.said(), 'These can jump together.');
  for (let i = 0; i < 4; i += 1) await at.swap(miss.a, miss.b);
  at.wait(4);
  assert.deepEqual(STEPS(at), [1]);
});

test('a known `row` says nothing about a swap that makes no row', async () => {
  const at = await arrived(4, { known: { row: 2 } });
  const miss = noRow(level(4));
  at.wait(8);
  for (let i = 0; i < 3; i += 1) await at.swap(miss.a, miss.b);
  at.wait(4);
  assert.notEqual(at.said(), 'That makes no row of three.');
  assert.deepEqual(STEPS(at), []);
});

/* ---------------------------------------------------------------- wandering */

test('the same position a third time brings step 1, then step 2, then the button pulses', async () => {
  const at = await arrived(6, { known: { order: 2 } });
  const [first] = level(6).plan;
  const again = async () => {
    await at.swap(first.a, first.b);
    at.wait(3);
    at.press('undo');
  };
  await again();
  await again();
  assert.deepEqual(STEPS(at), []);
  await again();
  assert.deepEqual(STEPS(at), [1]);
  assert.equal(at.save.order, 1, 'one down');
  for (let i = 0; i < 3; i += 1) await again();
  assert.deepEqual(STEPS(at), [1, 1, 2], 'step 2, by way of step 1 in the new position');
  assert.equal(at.save.order, 1, 'once in a level');
  assert.equal(at.glowing('help'), false);
  for (let i = 0; i < 2; i += 1) await again();
  await at.swap(first.a, first.b);
  at.wait(3);
  assert.equal(at.glowing('help'), true);
  assert.ok(!STEPS(at).includes(3));
});

test('five walks without a swap, twice in one level, are wandering', async () => {
  const withPip = { ...EXAMPLES.find((one) => one.pip), id: 11 };
  const at = await arrived(11, { levels: [...LEVELS, withPip] });
  const walk = (times) => {
    for (let i = 0; i < times; i += 1) {
      at.game.walkOver();
      at.wait(0.2);
    }
  };
  walk(9);
  at.wait(3);
  assert.deepEqual(at.helps(), []);
  walk(1);
  at.wait(3);
  assert.equal(at.helps().length, 1);
});

/* ---------------------------------------------------------------- silence */

test('a fresh idea: step 1 after 8 seconds, step 2 after 16 more, and never step 3', async () => {
  const at = await arrived(5);
  await at.swap(level(5).plan[0].a, level(5).plan[0].b);
  at.wait(7.5);
  assert.deepEqual(STEPS(at), []);
  at.wait(1);
  assert.deepEqual(STEPS(at), [1]);
  at.wait(15);
  assert.deepEqual(STEPS(at), [1]);
  at.wait(2);
  assert.deepEqual(STEPS(at), [1, 2]);
  at.wait(600);
  assert.deepEqual(STEPS(at), [1, 2]);
  assert.equal(at.game.running, true);
});

test('a known idea: only step 1, after 30 seconds', async () => {
  const at = await arrived(5, { known: { order: 2 } });
  await at.swap(level(5).plan[0].a, level(5).plan[0].b);
  at.wait(29);
  assert.deepEqual(STEPS(at), []);
  at.wait(2);
  assert.deepEqual(STEPS(at), [1]);
  at.wait(600);
  assert.deepEqual(STEPS(at), [1]);
});

test('before the first swipe of level 1 the hand is there at once', async () => {
  const at = await arrived(1);
  assert.deepEqual(at.hand(), { a: 1, b: 5 });
  assert.equal(at.said(), 'Swipe the penguin down!');
  at.wait(60);
  assert.deepEqual(at.helps(), []);
  assert.deepEqual(at.hand(), { a: 1, b: 5 });
});

test('elsewhere, before the first swipe, Pip only says his line again', async () => {
  const at = await arrived(2);
  assert.equal(at.hand(), null);
  at.wait(7.5);
  assert.equal(at.said(), null);
  at.wait(1);
  assert.equal(at.said(), 'Watch what the ice does.');
  at.wait(60);
  assert.deepEqual(at.helps(), []);
});

test('a finger on the glass and an open menu are not silence', async () => {
  const at = await arrived(5);
  await at.swap(level(5).plan[0].a, level(5).plan[0].b);
  at.finger(true);
  at.wait(20);
  assert.deepEqual(STEPS(at), []);
  at.finger(false);
  at.wait(7);
  const menu = openDialog(at.browser.document.body, { label: 'x', content: [], onClose() {} });
  at.wait(20);
  assert.deepEqual(STEPS(at), []);
  menu.close();
});

/* ---------------------------------------------------------------- the help button */

test('a tap on the help button is the next step, always, and the third one swaps', async () => {
  const at = await arrived(5);
  at.press('help');
  assert.equal(at.said(), 'These can jump together.');
  at.press('help');
  assert.equal(at.said(), 'This penguin has to move.');
  assert.equal(at.of('board.play').length, 0);
  at.press('help');
  assert.equal(at.of('board.play').length, 1);
  assert.equal(at.said(), 'Look, this is how.');
  assert.deepEqual(STEPS(at), [1, 2]);
});

/* ---------------------------------------------------------------- the hand */

test('the hand comes back after a tap on nothing, and is gone after the swipe', async () => {
  const at = await arrived(1);
  at.tap(null);
  assert.equal(at.hand(), null);
  at.wait(2);
  assert.deepEqual(at.hand(), { a: 1, b: 5 });
  await at.swap(1, 5);
  at.wait(5);
  assert.equal(at.hand(), null);
});

test('the hand starts at the penguin, whichever way round the plan writes the swap', () => {
  assert.deepEqual(swipeOf(level(1)), { a: 1, b: 5 });
  assert.deepEqual(swipeOf({ ...level(1), rows: ['....', 'r.r.', '.r..'], plan: [{ a: 1, b: 5 }] }), { a: 5, b: 1 });
});

test('a level that was solved before shows no hand and says nothing', async () => {
  const at = await arrived(1, { solved: [1] });
  assert.equal(at.hand(), null);
  assert.equal(at.said(), null);
});

/* ---------------------------------------------------------------- what Pip says of a swap */

test('he says that the floe tips while that is fresh, and no more once it is known', async () => {
  const at = await arrived(3);
  await at.swap(level(3).plan[0].a, level(3).plan[0].b);
  assert.equal(at.said(), 'That side is heavier. Off they slide!');
  const later = await arrived(3, { known: { tip: 2 } });
  await later.swap(level(3).plan[0].a, level(3).plan[0].b);
  assert.equal(later.said(), null);
});

test('he says that a floe with both sides as heavy stays level', async () => {
  // three jump from the middle, and one hat is left on either side
  const balanced = { ...level(7), rows: ['..y..', '.y.y.', '.rr..', '...r.'], plan: [{ a: 13, b: 18 }, { a: 2, b: 7 }] };
  const at = await arrived(7, { levels: LEVELS.map((one) => (one.id === 7 ? balanced : one)), known: { tip: 2, party: 2 } });
  await at.swap(13, 18);
  assert.equal(at.said(), 'Both the same. Nobody slides.');
});

test('the swap that wins gets no remark: the card speaks', async () => {
  const at = await arrived(2);
  await at.swap(1, 2);
  assert.equal(at.said(), null);
  assert.equal(at.game.running, false);
});

/* ---------------------------------------------------------------- stuck */

test('stuck: he says it, Step back glows, and the first time ever a hand points at it', async () => {
  const at = await arrived(4);
  const [dead] = firstSwaps(level(4)).dead;
  await at.swap(dead.a, dead.b);
  assert.equal(at.said(), 'This won’t work any more. One step back!');
  assert.equal(at.glowing('undo'), true);
  assert.equal(at.pointing(), true);
  assert.equal(at.save.stepback, 1);
  assert.deepEqual(at.of('board.pipMood').at(-1), ['shake']);
  at.wait(9);
  assert.equal(at.glowing('undo'), true);
  assert.deepEqual(at.helps(), []);
  at.press('undo');
  assert.equal(at.glowing('undo'), false);
  assert.equal(at.pointing(), false);

  const later = await arrived(4, { known: { stepback: 1 } });
  await later.swap(dead.a, dead.b);
  assert.equal(later.glowing('undo'), true);
  assert.equal(later.pointing(), false);
});

test('when it is stuck, a tap on the help button says to step back', async () => {
  const at = await arrived(4);
  const [dead] = firstSwaps(level(4)).dead;
  await at.swap(dead.a, dead.b);
  at.press('help');
  assert.equal(at.said(), 'This won’t work any more. One step back!');
  assert.deepEqual(at.helps().filter((help) => !help.back), []);
});

test('leaving a level and coming back keeps what Pip knows of the visit', async () => {
  const at = await arrived(4);
  const [dead] = firstSwaps(level(4)).dead;
  await at.swap(dead.a, dead.b);
  at.game.close();
  at.game.start(4);
  await new Promise((resolve) => { setImmediate(resolve); });
  at.wait(0.5);
  assert.equal(at.said(), 'This won’t work any more. One step back!');
  at.press('undo');
  for (const move of level(4).plan) await at.swap(move.a, move.b);
  assert.equal(at.save.order, 1, 'stuck once in the visit, not twice');
});
