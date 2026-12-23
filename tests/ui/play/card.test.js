/** The card after a level (docs/design.md sections 8 and 9). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result, state } from './harness.js';

/** A level on the screen, solved with this. */
function solved(extra = {}, options = {}) {
  const at = open(options);
  at.ui.start(level(7), false, false);
  at.ui.sync(state());
  at.ui.solved(result(extra));
  return at;
}
const card = (at) => at.byClass('play-card');
const keys = (at) => [...card(at).walk()].map((node) => node.getAttribute('data-key')).filter(Boolean);
const tick = () => new Promise((resolve) => queueMicrotask(resolve));

test('one large Next with a small Again, and the buttons of the level make room', () => {
  const at = solved();
  assert.deepEqual(keys(at), ['again', 'next']);
  assert.ok(at.find('next').classList.contains('btn--primary'));
  assert.ok(at.find('again').classList.contains('btn--small'));
  assert.equal(at.byClass('play-bar').hidden, true);
  assert.equal(at.browser.document.activeElement, at.find('next'));
  assert.match(at.words(card(at)), /Everybody swims!/);
  at.find('next').click();
  at.find('again').click();
  assert.equal(at.called('next').length, 1);
  assert.equal(at.called('again').length, 1);
  assert.deepEqual(at.called('say').at(-1), ['Everybody swims!', 'cheer']);
});

test('another open level is offered small', () => {
  const at = solved({ other: 9 });
  assert.deepEqual(keys(at), ['again', 'next', 'other']);
  assert.match(at.words(at.find('other')), /Level 9/);
  at.find('other').click();
  assert.equal(at.called('other').length, 1);
});

test('the card stays away from the party, and the offer of the level goes with it', () => {
  const at = open();
  at.ui.start(level(7), false, true);
  for (let time = 0; time < 3; time += 1) {
    at.ui.hopeless(true);
    at.ui.hopeless(false);
  }
  at.ui.partying(true);
  at.ui.solved(result());
  at.ui.partying(false);
  assert.equal(at.byClass('play-bar').hidden, true, 'a tap that ends the party brings no buttons back');
  assert.equal(at.find('offer').hidden, true);
  assert.equal(at.byClass('play-bubble').hidden, true);
});

test('after the last level the way on is the map, with words of its own', () => {
  const at = solved({ last: true });
  assert.deepEqual(keys(at), ['again', 'map']);
  assert.match(at.words(card(at)), /The whole journey is done!/);
  at.find('map').click();
  assert.equal(at.called('map').length, 1);
  assert.match(at.words(card(solved({ last: true, more: true }))), /More is coming\./);
});

test('a break is a nudge: a stretch, and playing goes on', () => {
  const at = solved({ rest: 'break' });
  assert.match(at.words(card(at)), /Stretch and drink some water!/);
  assert.ok(at.find('next'));
});

test('a used-up day: only home, and a grown-up can add time', () => {
  const at = solved({ rest: 'limit', other: 9 });
  assert.deepEqual(keys(at), ['home', 'more-time']);
  assert.match(at.words(card(at)), /Pip is tired/);
  assert.doesNotMatch(at.words(card(at)), /Everybody swims/);
  assert.deepEqual(at.called('say').at(-1), ['Pip is tired. Rest now.', 'tired']);
  at.find('more-time').click();
  assert.equal(at.called('moreTime').length, 1);
  at.called('moreTime')[0][0]();
  assert.deepEqual(keys(at), ['again', 'next', 'other']);
  assert.match(at.words(card(at)), /Added \d+ minutes/);
  assert.equal(at.browser.document.activeElement, at.find('next'));
});

test('with a voice the lines of the card are read at a tap', () => {
  const at = solved({ rest: 'break' }, { read: true });
  at.find('read-aloud').click();
  assert.deepEqual(at.called('read'), [['Stretch and drink some water!']]);
});

test('the coach may give the card a heading and a line', () => {
  const coach = { line: null, say() {}, solved: () => ({ title: 'play.more', line: { key: 'play.lastOne', mood: 'wave' } }) };
  const at = solved({}, { coach: () => coach });
  assert.match(at.words(card(at)), /More is coming\./);
  assert.match(at.words(card(at)), /This one, then we rest\./);
  assert.deepEqual(at.called('say').at(-1), ['This one, then we rest.', 'wave']);
});

test('at the end of a part its guest is on the card, and leaves with it', async () => {
  const seen = [];
  const at = solved({ earned: { part: 1 } }, {
    showPart: (parent, part) => {
      seen.push([parent.className, part]);
      return () => seen.push('gone');
    },
  });
  await tick();
  assert.deepEqual(seen, [['play-picture', 1]]);
  at.ui.close();
  assert.deepEqual(seen.at(-1), 'gone');
});

test('a card that goes before its picture is there shows none', async () => {
  let shown = 0;
  const at = solved({ earned: { part: 1 } }, { showPart: () => { shown += 1; return () => {}; } });
  at.ui.close();
  await tick();
  assert.equal(shown, 0);
});

test('a treasure gives the ordinary card until its own is there', () => {
  assert.deepEqual(keys(solved({ earned: { feat: 'chain' } })), ['again', 'next']);
});

test('the card asks the board for room below, or beside on a wide screen', () => {
  const at = solved();
  const screen = at.byClass('play');
  Object.assign(screen, { clientWidth: 375, clientHeight: 667 });
  Object.assign(card(at), { offsetTop: 500, offsetLeft: 8, offsetWidth: 359 });
  assert.deepEqual(at.ui.covers(), { bottom: 167 });
  Object.assign(screen, { clientWidth: 1024, clientHeight: 768 });
  Object.assign(card(at), { offsetLeft: 740, offsetWidth: 272 });
  assert.deepEqual(at.ui.covers(), { right: 284 });
  Object.assign(card(at), { offsetLeft: 8 });
  assert.deepEqual(at.ui.covers(), { left: 280 });
});

test('without a card nothing is asked of the board', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.ui.covers(), null);
});
