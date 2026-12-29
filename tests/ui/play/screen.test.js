/** The buttons, the bubble and the states of the play screen (docs/plan.md, U1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../../src/i18n/index.js';
import { buttonsFor } from '../../../src/ui/play/index.js';
import { level, open, state } from './harness.js';

const glows = (node) => node.classList.contains('is-glowing');

test('a button appears when it is first of use; a solved level shows them all', () => {
  const none = { undo: false, help: false, restart: false };
  assert.deepEqual(buttonsFor(level(1), true), none);
  assert.deepEqual(buttonsFor(level(2), true), none);
  assert.deepEqual(buttonsFor(level(3), true), { undo: true, help: false, restart: false });
  assert.deepEqual(buttonsFor(level(4), true), { undo: true, help: true, restart: false });
  assert.deepEqual(buttonsFor(level(5), true), { undo: true, help: true, restart: true });
  assert.deepEqual(buttonsFor(level(1), false), { undo: true, help: true, restart: true });
});

test('level 1 has Home and nothing else, also after a swap', () => {
  const at = open();
  at.ui.start(level(1), false, true);
  at.ui.sync(state());
  assert.ok(at.find('home'));
  for (const key of ['undo', 'restart', 'help']) assert.equal(at.away(key), true, key);
  assert.equal(at.words(at.byClass('play-label')), 'Level 1');
});

test('the order is Again, Step back and Help, and a button that is away keeps its place', () => {
  const at = open();
  at.ui.start(level(3), false, true);
  const keys = at.byClass('play-bar').children.map((node) => node.getAttribute('data-key'));
  assert.deepEqual(keys, ['restart', 'undo', 'help']);
  assert.equal(at.away('help'), true);
});

test('Step back and Again wait for something to take back', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.find('undo').disabled, true);
  assert.equal(at.find('restart').disabled, true);
  at.ui.sync(state());
  at.find('undo').click();
  at.find('restart').click();
  assert.equal(at.called('undo').length, 1);
  assert.equal(at.called('restart').length, 1);
});

test('Home, and Help by the button and by Pip', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.find('home').click();
  assert.equal(at.called('home').length, 1);
  at.find('help').click();
  at.ui.askPip();
  assert.equal(at.called('help').length, 2);
});

test('a tap that ends the party does nothing else', () => {
  const at = open({ skip: () => true });
  at.ui.start(level(), false, false);
  at.find('help').click();
  assert.equal(at.called('help').length, 0);
});

test('left-handed turns the buttons round', () => {
  const at = open({ leftHanded: true });
  at.ui.start(level(), false, false);
  assert.ok(at.byClass('play').classList.contains('play--left'));
});

test('when it cannot be won, Pip says so and Step back lights up until it can again', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.hopeless(true, null);
  assert.equal(glows(at.find('undo')), true);
  assert.match(at.words(at.byClass('play-bubble')), /One step back/);
  assert.equal(at.find('home').disabled, false, 'nothing is blocked');
  at.ui.hopeless(false);
  assert.equal(glows(at.find('undo')), false);
  assert.equal(at.byClass('play-bubble').hidden, true);
});

test('a level that cannot be won always shows the way back', () => {
  const at = open();
  at.ui.start(level(1), false, true);
  at.ui.sync(state());
  at.ui.hopeless(true);
  assert.equal(at.away('undo'), false);
});

test('after three times stuck in one level another level is offered', () => {
  const at = open();
  at.ui.start(level(7), false, true);
  at.ui.sync(state());
  for (let time = 1; time <= 2; time += 1) {
    at.ui.hopeless(true);
    assert.equal(at.find('offer').hidden, true, `time ${time}`);
    at.ui.hopeless(false);
  }
  at.ui.hopeless(true);
  assert.equal(at.find('offer').hidden, false);
  // The same dead end told twice is one time.
  at.ui.hopeless(true);
  at.ui.hopeless(false);
  assert.equal(at.find('offer').hidden, false, 'it stays after the step back');
  at.find('offer').click();
  assert.equal(at.called('other').length, 1);
});

test('the count goes on in a level that is taken up again, and starts over in a new visit', () => {
  const at = open();
  at.ui.start(level(7), false, true);
  for (let time = 0; time < 2; time += 1) {
    at.ui.hopeless(true);
    at.ui.hopeless(false);
  }
  at.ui.hopeless(true);
  at.ui.close();
  at.ui.start(level(7), true, true);
  at.ui.hopeless(true);
  assert.equal(at.find('offer').hidden, false);
  at.ui.close();
  at.ui.start(level(7), false, true);
  at.ui.hopeless(true);
  assert.equal(at.find('offer').hidden, true);
});

test('there is no offer where no other level is open', () => {
  for (const [options, id] of [[{}, 4], [{ canOther: () => false }, 9]]) {
    const at = open(options);
    at.ui.start(level(id), false, true);
    for (let time = 0; time < 3; time += 1) {
      at.ui.hopeless(true);
      at.ui.hopeless(false);
    }
    assert.equal(at.find('offer').hidden, true, String(id));
  }
});

test('the bubble: Pip says a new line once, and a tap chirps it again', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.byClass('play-bubble').hidden, true);
  at.ui.pipSays('play.lastOne', 'tired');
  at.ui.sync(state());
  assert.deepEqual(at.called('say'), [['This one, then we rest.', 'tired']]);
  at.byClass('play-bubble').click();
  assert.deepEqual(at.called('say').at(-1), ['This one, then we rest.', 'tired']);
  assert.equal(at.byClass('play-bubble').children[0].style.display, 'none', 'no voice, no speaker');
});

test('with a voice a tap on the bubble reads it aloud, in the language of the game', () => {
  const at = open({ read: true });
  setLocale('nl');
  at.ui.start(level(), false, false);
  at.ui.pipSays('play.lastOne');
  assert.equal(at.byClass('play-bubble').getAttribute('title'), 'Lees voor');
  at.byClass('play-bubble').click();
  assert.deepEqual(at.called('read'), [['Nog deze, dan rusten we.']]);
  setLocale('en');
});

test('a level that comes in makes Pip wait', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.hold(true);
  at.ui.pipSays('play.lastOne');
  assert.equal(at.byClass('play-bubble').hidden, true);
  assert.equal(at.called('say').length, 0);
  at.ui.hold(false);
  assert.equal(at.byClass('play-bubble').hidden, false);
});

test('while everybody swims the buttons make room', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.partying(true);
  assert.equal(at.byClass('play-bar').hidden, true);
  at.ui.partying(false);
  assert.equal(at.byClass('play-bar').hidden, false);
});

test('close takes the screen away, and a second level starts clean', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.close();
  assert.equal(at.byClass('play'), null);
  at.ui.start(level(8), false, false);
  assert.equal(at.byClass('play-bar').hidden, false);
  assert.equal(at.words(at.byClass('play-label')), 'Level 8');
});

/** A coach that keeps what it is told. */
function fakeCoach(extra = {}) {
  const heard = [];
  const note = (name) => (...args) => heard.push([name, ...args]);
  const coach = {
    line: null, pulse: null, point: null,
    say: note('say'), sayAfter: note('sayAfter'), start: note('start'), sync: note('sync'), held: note('held'),
    turned: note('turned'), walked: note('walked'), refused: note('refused'), hopeless: note('hopeless'),
    partying: note('partying'), hold: note('hold'), stop: note('stop'), askPip: note('askPip'),
    update: () => false, ...extra,
  };
  return { coach, heard };
}

test('the coach hears everything that happens, and leads the screen', () => {
  const { coach, heard } = fakeCoach();
  const at = open({ coach: () => coach });
  at.ui.start(level(3), false, true);
  assert.deepEqual(heard.find(([name]) => name === 'start')[2], { resumed: false, isNew: true, canHelp: false });
  at.ui.sync(state());
  at.ui.held(null);
  at.ui.turned(/** @type {any} */ ({}), false);
  at.ui.walked('left');
  at.ui.refused('row');
  at.ui.hopeless(true, 'hole');
  at.ui.partying(true);
  at.ui.hold(true);
  at.ui.pipSays('play.lastOne', 'tired');
  at.ui.pipSaysAfter('play.lastOne', 'tired');
  at.ui.partying(false);
  at.ui.hold(false);
  at.ui.askPip();
  for (const name of ['sync', 'held', 'turned', 'walked', 'refused', 'hopeless', 'partying', 'hold', 'sayAfter', 'askPip']) {
    assert.ok(heard.some(([told]) => told === name), name);
  }
  assert.deepEqual(heard.find(([name]) => name === 'hopeless'), ['hopeless', true, 'hole']);
});

test('a line of the coach with values is shown, and help shows where it points', () => {
  const { coach } = fakeCoach({ line: { key: 'play.level', vars: { n: 3 }, mood: 'point' }, pulse: 'help', point: 'undo' });
  const at = open({ coach: () => coach });
  at.ui.start(level(1), false, true);
  at.ui.sync(state());
  assert.match(at.words(at.byClass('play-bubble')), /Level 3/);
  assert.equal(at.away('help'), false, 'also before level 4');
  assert.equal(glows(at.find('help')), true);
  assert.equal(at.away('undo'), false);
  assert.equal(at.byClass('play-hand').hidden, false);
  assert.deepEqual(at.called('say'), [['Level 3', 'point']]);
});

test('the screen is what speaks: the coach gets no voice', () => {
  let given;
  const at = open({ coach: (callbacks) => { given = callbacks; return fakeCoach().coach; } });
  given.onPipSay('nothing', 'talk');
  assert.equal(at.called('say').length, 0);
});

test('a line that the coach ends by time goes away', () => {
  const { coach } = fakeCoach({ line: 'play.lastOne' });
  coach.update = () => { coach.line = null; return true; };
  const at = open({ coach: () => coach });
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  assert.equal(at.byClass('play-bubble').hidden, false);
  at.ui.update(1);
  assert.equal(at.byClass('play-bubble').hidden, true);
});

test('a button that has just come waits a moment before a finger counts, Home does not', () => {
  const at = open();
  at.ui.start(level(), false, false);
  const waits = (key) => at.find(key).getAttribute('data-settling') === '';
  assert.equal(waits('home'), false);
  for (const key of ['restart', 'help']) assert.equal(waits(key), true, key);
});
