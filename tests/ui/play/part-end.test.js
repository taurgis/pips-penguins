/** The two lasting rewards (docs/design.md sections 8 and 9): a finished part of ten, and a treasure. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result, state } from './harness.js';

const tick = () => new Promise((resolve) => queueMicrotask(resolve));

/** A level on the screen, solved with this; `shown` is what the stage was asked to show. */
function solved(extra = {}) {
  const shown = [];
  let stopped = 0;
  const at = open({
    showPart: (parent, part, everyone) => {
      shown.push([part, everyone]);
      return () => { stopped += 1; };
    },
  });
  at.ui.start(level(10), false, false);
  at.ui.sync(state());
  at.ui.solved(result(extra));
  return { ...at, shown, stopped: () => stopped };
}
const card = (at) => at.byClass('play-card');
const keys = (at) => [...card(at).walk()].map((node) => node.getAttribute('data-key')).filter(Boolean);
/** A button of the card; the bar above the level has one for home too. */
const button = (at, key) => [...card(at).walk()].find((node) => node.getAttribute('data-key') === key) ?? null;

test('a finished part shows its guest and two ways on, neither made more of than the other', async () => {
  const at = solved({ earned: { part: 1 } });
  await tick();
  assert.deepEqual(at.shown, [[1, false]]);
  assert.match(at.words(card(at)), /New on Pip’s island!/);
  assert.match(at.words(card(at)), /The gentoo penguin/);
  assert.deepEqual(keys(at), ['home', 'next']);
  assert.equal(button(at, 'home').className, button(at, 'next').className);
  button(at, 'home').click();
  assert.equal(at.called('home').length, 1);
  button(at, 'next').click();
  assert.equal(at.called('next').length, 1);
});

test('after the last part the whole colony is there, with the way home and to the map', async () => {
  const at = solved({ earned: { part: 20 }, last: true });
  await tick();
  assert.deepEqual(at.shown, [[20, true]]);
  assert.match(at.words(card(at)), /Everybody lives with Pip now!/);
  assert.deepEqual(keys(at), ['home', 'map']);
});

test('with the day used up there is the guest and the way home', async () => {
  const at = solved({ earned: { part: 1 }, rest: 'limit' });
  await tick();
  assert.equal(at.shown.length, 1);
  assert.equal(button(at, 'next'), null);
  assert.ok(button(at, 'home'));
});

test('a treasure shows itself with what the child did, on the ordinary card', () => {
  const at = solved({ earned: { feat: 'chain' } });
  assert.match(at.words(card(at)), /A treasure for the island!/);
  assert.match(at.words(card(at)), /One swap, three rows!/);
  assert.ok(card(at).walk && [...card(at).walk()].some((node) => /treasure-art--chain/.test(node.getAttribute('class') ?? '')));
  assert.deepEqual(keys(at), ['again', 'next']);
  assert.deepEqual(at.shown, []);
});

test('an ordinary level gives nothing: no treasure, no guest, no count', () => {
  const at = solved({ earned: null });
  assert.doesNotMatch(at.words(card(at)), /treasure|island|\d+\s*\/\s*\d+/i);
  assert.deepEqual(at.shown, []);
});
