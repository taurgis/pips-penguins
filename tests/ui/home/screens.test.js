/** The start screen and the map (docs/plan.md, H1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../../src/i18n/index.js';
import messages from '../../../src/ui/home/messages.js';
import { levels, open, upTo } from './harness.js';

setLocale('nl');

const starts = (at, prefix) => at.keys().filter((key) => key.startsWith(prefix));
/** A colony screen as package R1 will make one. */
const colony = ({ back }) => {
  const node = document.createElement('main');
  node.append(back);
  return { node, draw: () => back };
};

const STATES = [
  { name: 'nothing solved', solved: [], next: 1, place: 'floe', beside: [], signs: 1, done: 0 },
  { name: 'half solved', solved: upTo(100), next: 101, place: 'bay', beside: ['humboldt', 'seaElephant', 'african'], signs: 11, done: 10 },
  { name: 'everything solved', solved: upTo(200), next: 1, place: 'floe', beside: ['emperor', 'chicks', 'northernRockhopper'], signs: 20, done: 20 },
];

for (const { name, solved, next, place, beside, signs, done } of STATES) {
  test(`${name}: one tap from the start to the next level`, () => {
    const at = open({ solved });
    at.home.open('start');
    assert.equal(document.activeElement, at.find('play'));
    assert.deepEqual(at.drawn.at(-1), ['showPip', place, beside]);
    assert.deepEqual(at.drawn.at(-2), ['setQuality', 'auto']);
    at.tap('play');
    assert.deepEqual(at.called('play'), [['play', next]]);
  });

  test(`${name}: the map shows a flag for every part that can be played, flying when finished`, () => {
    const at = open({ solved });
    at.home.open('start');
    at.tap('map');
    assert.equal(starts(at, 'part-').length, signs);
    assert.equal(at.byClass('is-done').filter((node) => node.classList.contains('home-stop')).length, done);
    // Nothing tells what is missing: no lock, no empty sign, no count.
    assert.equal(at.words().some((word) => /\b(of|van)\b|\/|%/.test(word)), false);
  });
}

test('the guest that came last sits first beside Pip', () => {
  const at = open({ solved: upTo(40), newest: { part: 2 } });
  at.home.open('start');
  assert.deepEqual(at.drawn.at(-1)[2], ['rockhopper', 'king', 'adelie']);
});

test('a flag shows the levels of its part, and only those that can be played', () => {
  const at = open({ solved: upTo(12) });
  at.home.open('start');
  at.tap('map');
  at.tap('part-2');
  assert.deepEqual(starts(at, 'level-'), ['level-11', 'level-12', 'level-13', 'level-14', 'level-15']);
  assert.equal(at.find('level-11').classList.contains('is-done'), true);
  assert.equal(at.find('level-13').classList.contains('is-open'), true);
  at.tap('level-13');
  assert.deepEqual(at.called('play'), [['play', 13]]);
});

test('a level that was skipped is found again on the map', () => {
  const at = open({ solved: upTo(16).filter((id) => id !== 13) });
  at.home.open('start');
  at.tap('map');
  at.tap('part-2');
  at.tap('level-13');
  assert.deepEqual(at.called('play'), [['play', 13]]);
});

test("the device's back button leads from a part to the map, and from the map to the start", () => {
  const at = open({ solved: upTo(3) });
  at.home.open('start');
  assert.equal(at.layers.length, 0, 'on the start screen back leaves the app');
  at.tap('map');
  at.tap('part-1');
  assert.deepEqual(at.layers.map((layer) => layer.kind), ['map', 'part']);
  at.deviceBack();
  assert.ok(at.find('part-1'));
  at.deviceBack();
  assert.ok(at.find('play'));
  assert.equal(at.layers.length, 0);
});

test('the back button on the screen does the same, and takes its layer away', () => {
  const at = open({ solved: upTo(3) });
  at.home.open('start');
  at.tap('map');
  at.tap('part-1');
  at.tap('back');
  assert.deepEqual(at.layers.map((layer) => layer.kind), ['map']);
  at.tap('back');
  assert.equal(at.layers.length, 0);
  assert.equal(document.activeElement, at.find('map'), 'the focus returns to the button that was used');
});

test('leaving for a level takes every layer off', () => {
  const at = open();
  at.home.open('start');
  at.home.open('map');
  at.home.close();
  assert.equal(at.layers.length, 0);
  assert.equal(at.all().length, 1);
});

test('the colony has no button while there is no screen for it', () => {
  const at = open({ solved: upTo(200), feats: ['shortest'] }, { colony: null });
  at.home.open('start');
  assert.equal(at.find('colony'), null);
  at.home.open('colony');
  assert.ok(at.find('play'));
});

test('with a screen for the colony, its button appears with the first guest or treasure', () => {
  const empty = open({ solved: upTo(9) }, { colony });
  empty.home.open('start');
  assert.equal(empty.find('colony'), null);

  const treasure = open({ solved: upTo(9), feats: ['chain'] }, { colony });
  treasure.home.open('start');
  assert.ok(treasure.find('colony'));

  const at = open({ solved: upTo(10) }, { colony });
  at.home.open('start');
  at.tap('colony');
  assert.deepEqual(at.layers.map((layer) => layer.kind), ['colony']);
  at.deviceBack();
  assert.ok(at.find('play'));
});

test('a tap on Pip or a guest is answered with a move and a sound', () => {
  const at = open({ solved: upTo(10) });
  at.home.open('start');
  // The canvas is the whole screen and takes no tap; the room where Pip is does.
  const [room] = at.byClass('home-stage');
  room.click({ clientX: 50, clientY: 50 });
  room.click({ clientX: 200, clientY: 50 });
  assert.equal(at.byClass('home-canvas')[0].parent, at.byClass('home-open')[0]);
  assert.deepEqual(at.drawn.slice(-2), [['act', 'gentoo'], ['act', undefined]]);
  assert.deepEqual(at.called('sfx'), [['sfx', 'guest-call'], ['sfx', 'button']]);
});

test('onSettled fires once: when the figures are in, or at once without pictures', () => {
  const at = open();
  at.home.open('start');
  at.frame();
  assert.equal(at.called('settled').length, 0);
  at.view.settled = true;
  at.frame();
  at.frame();
  assert.equal(at.called('settled').length, 1);

  const bare = open({}, { noStage: true });
  bare.home.open('start');
  assert.equal(bare.called('settled').length, 1);
  assert.ok(bare.find('play'), 'the screen works without pictures');
});

test('the sound button asks until it is answered, and says hello when switched on', () => {
  const at = open({ soundChosen: false, muted: true });
  at.home.open('start');
  assert.ok(at.words(at.find('sound')).includes(messages.nl.askSound));
  at.tap('sound');
  assert.deepEqual(at.called('sound'), [['sound', false]]);
  assert.equal(at.called('sfx').length, 1);
  assert.equal(at.find('sound').getAttribute('aria-pressed'), 'true');
  at.tap('sound');
  assert.deepEqual(at.called('sound').at(-1), ['sound', true]);
  assert.equal(at.called('sfx').length, 1, 'switching it off makes no sound');
});

test('the top row and the update button call the game, and refresh draws the start again', () => {
  const at = open({ updateReady: true });
  at.home.open('start');
  for (const key of ['language', 'settings', 'update']) at.tap(key);
  assert.deepEqual(at.calls.map(([what]) => what), ['language', 'settings', 'update']);
  at.state.solved = upTo(1);
  at.home.refresh();
  at.tap('play');
  assert.deepEqual(at.called('play'), [['play', 2]]);
});

test('with four levels live, the map has one flag and Play goes to the first that waits', () => {
  const at = open({ levels: levels(4), solved: upTo(3) });
  at.home.open('start');
  at.tap('play');
  assert.deepEqual(at.called('play'), [['play', 4]]);
  at.tap('map');
  assert.deepEqual(starts(at, 'part-'), ['part-1']);
});

test('the canvas is told the chosen picture quality', () => {
  const at = open({ quality: 'saver' });
  at.home.open('start');
  assert.deepEqual(at.drawn[0], ['setQuality', 'saver']);
});

test('the picture of the end of a part borrows the one canvas, and gives it back', () => {
  const at = open({ solved: upTo(10) });
  const card = document.createElement('div');
  let shown = null;
  const away = at.home.picture(card, (view) => { shown = view; });
  assert.ok(shown);
  assert.equal(card.children.length, 1);
  away();
  assert.equal(card.children.length, 0);
});

test('a stop on the map is named with the numbers one sees first', () => {
  const at = open({ solved: upTo(12) });
  at.home.open('map');
  for (const stop of at.byClass('home-stop')) {
    const seen = [...stop.walk()].find((node) => node.classList.contains('home-range')).textContent;
    assert.match(seen, /^\d+–\d+$/);
    assert.ok(stop.getAttribute('aria-label').startsWith(`${seen}, `), stop.getAttribute('aria-label'));
  }
  assert.ok(at.byClass('home-stop').length > 0);
});

