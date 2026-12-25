/** One finger and the keyboard, on a canvas and a page that are stood in for. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSwipeInput, nextStop } from '../../src/input/SwipeInput.js';

/** Spots in two rows. */
const STOPS = [{ x: 100, y: 100 }, { x: 200, y: 100 }, { x: 300, y: 100 }, { x: 100, y: 200 }, { x: 200, y: 200 }];

function setUp() {
  const waiting = [];
  globalThis.window = /** @type {any} */ ({
    requestAnimationFrame: (run) => waiting.push(run),
    cancelAnimationFrame: () => { waiting.length = 0; },
  });
  const listeners = {};
  const passive = {};
  const keys = {};
  const mark = { hidden: true, style: {}, setAttribute() {}, remove() {} };
  const body = { appendChild() {} };
  const root = { zoomed: false, hasAttribute: (name) => name === 'data-zoomed' && root.zoomed };
  const canvas = {
    ownerDocument: {
      body,
      documentElement: root,
      createElement: () => mark,
      addEventListener: (type, run) => { keys[type] = run; },
      removeEventListener() {},
    },
    addEventListener: (type, run, options) => {
      listeners[type] = run;
      passive[type] = options?.passive;
    },
    removeEventListener: (type, run) => {
      if (listeners[type] === run) delete listeners[type];
    },
    setPointerCapture() {},
    releasePointerCapture() {},
  };
  const heard = [];
  /** Nothing lies below this: the sea. */
  const SEA = 400;
  const input = createSwipeInput(/** @type {any} */ (canvas), {
    onDown: (x, y) => {
      heard.push(['down', x, y]);
      return y < SEA;
    },
    onMove: (x, y) => heard.push(['move', x, y]),
    onUp: (x, y, moved) => heard.push(['up', x, y, moved]),
    onCancel: () => heard.push(['cancel']),
    stops: () => STOPS,
    onWalk: () => heard.push(['walk']),
    onBack: () => heard.push(['back']),
  });
  const finger = (type, pointerId, x = 0, y = 0, button = 0) => listeners[type]({ pointerId, clientX: x, clientY: y, button, preventDefault() {} });
  const key = (name, target = body) => keys.keydown({ key: name, target, preventDefault() {} });
  const frame = () => waiting.splice(0).forEach((run) => run(0));
  return { heard, input, mark, finger, key, frame, listeners, passive, root };
}

test('a tap, a drag that starts after 14 pixels, at once and then once a frame', () => {
  const { heard, finger, frame } = setUp();
  finger('pointerdown', 1, 50, 60);
  finger('pointermove', 1, 55, 60);
  finger('pointerup', 1, 55, 60);
  assert.deepEqual(heard.splice(0), [['down', 50, 60], ['up', 55, 60, false]]);
  finger('pointerdown', 2, 50, 60);
  finger('pointermove', 2, 80, 60);
  finger('pointermove', 2, 85, 60);
  finger('pointermove', 2, 90, 60);
  assert.deepEqual(heard, [['down', 50, 60], ['move', 80, 60]], 'the next picture has the first one');
  frame();
  frame();
  finger('pointerup', 2, 90, 60);
  assert.deepEqual(heard, [['down', 50, 60], ['move', 80, 60], ['move', 90, 60], ['up', 90, 60, true]]);
});

test('a second finger and a second button change nothing, and a lost finger is said', () => {
  const { heard, finger } = setUp();
  finger('pointerdown', 1, 50, 60, 2);
  finger('pointerdown', 2, 50, 60);
  finger('pointerdown', 3, 10, 10);
  finger('pointermove', 3, 200, 10);
  finger('pointerup', 3, 200, 10);
  finger('pointercancel', 2);
  finger('lostpointercapture', 2);
  assert.deepEqual(heard, [['down', 50, 60], ['cancel']]);
});

// After a quick drag Chromium flings the page and keeps the next tap, on a button too, to stop it.
test('a moving finger does not fling the page, so the next tap is not lost', () => {
  const { input, listeners, passive } = setUp();
  let prevented = false;
  listeners.touchmove?.({ preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(passive.touchmove, false, 'a passive listener cannot prevent it');
  input.dispose();
  assert.equal(listeners.touchmove, undefined);
});

test('the arrows go the way they point, and round', () => {
  const [a, b, c, d, e] = STOPS;
  assert.equal(nextStop(STOPS, a, [1, 0]), b);
  assert.equal(nextStop(STOPS, c, [1, 0]), a);
  assert.equal(nextStop(STOPS, b, [0, 1]), e);
  assert.equal(nextStop(STOPS, c, [0, 1]), e);
  assert.equal(nextStop(STOPS, d, [0, -1]), a);
  assert.equal(nextStop([a], a, [1, 0]), a);
});

test('the keyboard shows where it is, taps there, and has Pip walk and a step back', () => {
  const { heard, mark, key } = setUp();
  key('Enter');
  assert.deepEqual(heard, [], 'no ring, no tap');
  key('ArrowRight');
  assert.equal(mark.hidden, false);
  assert.equal(mark.style.left, '100px');
  key('ArrowRight');
  key('ArrowDown');
  key('Enter');
  key('w');
  key('Escape');
  key('Escape', /** @type {any} */ ({ tagName: 'BUTTON' }));
  assert.deepEqual(heard, [['down', 200, 200], ['up', 200, 200, false], ['walk'], ['back']]);
});

test('Enter picks and then an arrow swaps with the neighbour there', () => {
  const { heard, key } = setUp();
  key('ArrowRight');
  key('Enter');
  key('ArrowRight');
  assert.deepEqual(heard.splice(0), [['down', 100, 100], ['up', 100, 100, false], ['down', 200, 100], ['up', 200, 100, false]]);
  key('ArrowRight');
  assert.deepEqual(heard, [], 'after the swap the arrows walk again');
});

test('Enter once more or Escape puts down, and at the edge the arrows walk on', () => {
  const { heard, mark, key } = setUp();
  key('ArrowRight');
  key('Enter');
  key('Enter');
  key('ArrowRight');
  assert.equal(heard.splice(0).length, 4, 'two taps on the same spot');
  assert.equal(mark.style.left, '200px');
  key('Enter');
  key('Escape');
  assert.deepEqual(heard.splice(0).filter((one) => one[0] === 'back'), []);
  key('Escape');
  assert.deepEqual(heard.splice(0), [['back']]);
  key('Enter');
  heard.length = 0;
  key('ArrowUp');
  assert.deepEqual(heard, [], 'no neighbour above the first row');
});

test('a finger or a level that leaves forgets what the keyboard picked', () => {
  const { heard, input, finger, key } = setUp();
  key('ArrowRight');
  key('Enter');
  finger('pointerdown', 1, 10, 10);
  finger('pointerup', 1, 10, 10);
  heard.length = 0;
  key('ArrowRight');
  key('ArrowRight');
  assert.deepEqual(heard, []);
  key('Enter');
  input.setEnabled(false);
  input.setEnabled(true);
  heard.length = 0;
  key('ArrowRight');
  assert.deepEqual(heard, []);
});

test('a finger on the board keeps the page still, two on a zoomed page are left to the style sheet', () => {
  const { listeners, passive, root } = setUp();
  let stopped = 0;
  const move = (count) => listeners.touchmove({ touches: { length: count }, preventDefault: () => { stopped += 1; } });
  move(1);
  move(2);
  assert.equal(stopped, 2);
  root.zoomed = true;
  move(1);
  move(2);
  assert.equal(stopped, 3);
  assert.equal(passive.touchmove, false);
});

test('a hand that rests on the sea gives way to the next finger, and a finger on a penguin does not', () => {
  const { heard, finger } = setUp();
  finger('pointerdown', 1, 30, 600);
  finger('pointerdown', 2, 100, 100);
  finger('pointermove', 1, 90, 600);
  finger('pointerup', 1, 90, 600);
  finger('pointermove', 2, 180, 100);
  finger('pointerdown', 3, 40, 600);
  finger('pointerup', 2, 180, 100);
  assert.deepEqual(heard, [['down', 30, 600], ['cancel'], ['down', 100, 100], ['move', 180, 100], ['up', 180, 100, true]]);
});
