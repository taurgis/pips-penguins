/** The arrows also count while a button of the play screen has the focus (docs/design.md, keyboard). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSwipeInput } from '../../src/input/SwipeInput.js';

/** A button as a key's target: on the play screen, in a dialog, or elsewhere. */
function button({ play = true, dialog = false, role = null } = {}) {
  const node = {
    blurred: 0,
    blur() { node.blurred += 1; },
    getAttribute: () => role,
    closest: (selector) => {
      if (selector === '.play button') return play ? node : null;
      return dialog ? {} : null;
    },
  };
  return node;
}

test('an arrow takes the focus back from a button of the play screen, and nothing else does', (t) => {
  globalThis.window = /** @type {any} */ ({ cancelAnimationFrame() {}, requestAnimationFrame: () => 1 });
  t.after(() => { delete globalThis.window; });
  const mark = { style: {}, hidden: true, setAttribute() {}, remove() {} };
  let listener;
  const canvas = {
    ownerDocument: {
      body: { appendChild() {} }, createElement: () => mark, removeEventListener() {},
      addEventListener: (name, heard) => { if (name === 'keydown') listener = heard; },
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const input = createSwipeInput(/** @type {any} */ (canvas), /** @type {any} */ ({ onDown() {}, onMove() {}, onUp() {}, onCancel() {}, stops: () => [{ x: 10, y: 10 }, { x: 90, y: 10 }], onBack() {}, onWalk() {}, onMoon() {}, grip: () => 0 }));
  /** @returns whether the key was taken */
  const press = (key, target) => {
    let taken = false;
    listener({ key, target, preventDefault: () => { taken = true; } });
    return taken;
  };

  const home = button();
  assert.ok(press('ArrowRight', home), 'the key is taken');
  assert.equal(home.blurred, 1, 'so that Enter plays the board and not this button');
  assert.equal(mark.hidden, false, 'the ring shows');
  for (const other of [button({ dialog: true }), button({ play: false }), button({ role: 'radio' })]) {
    assert.ok(!press('ArrowRight', other), 'a card, a dialog and a setting keep their keys');
    assert.equal(other.blurred, 0);
  }
  const help = button();
  assert.ok(!press('Enter', help), 'Enter and space stay with the button');
  assert.ok(!press(' ', help));
  assert.equal(help.blurred, 0);
  input.dispose();
});

test('from a button over the floe the arrows go on from its place, and Escape steps back', (t) => {
  globalThis.window = /** @type {any} */ ({ cancelAnimationFrame() {}, requestAnimationFrame: () => 1 });
  t.after(() => { delete globalThis.window; });
  const mark = { style: {}, hidden: true, setAttribute() {}, remove() {} };
  let listener;
  const canvas = {
    ownerDocument: {
      body: { appendChild() {} }, createElement: () => mark, removeEventListener() {},
      addEventListener: (name, heard) => { if (name === 'keydown') listener = heard; },
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const calls = [];
  const input = createSwipeInput(/** @type {any} */ (canvas), /** @type {any} */ ({
    onDown: (x, y) => { calls.push([x, y]); }, onMove() {}, onUp() {}, onCancel() {},
    stops: () => [{ x: 10, y: 10 }, { x: 90, y: 10 }, { x: 170, y: 10 }], onBack: () => calls.push('back'), onWalk() {},
  }));
  const over = {
    matches: () => true,
    // Leaving the button takes its ring away, as the engine does on blur.
    blur() { input.look(null); },
  };
  const press = (key, target) => listener({ key, target, preventDefault() {} });

  input.look({ x: 90, y: 10 });
  assert.equal(mark.hidden, false, 'the focused button shows the ring');
  press('ArrowRight', over);
  assert.deepEqual([mark.hidden, mark.style.left], [false, '170px']);
  press('Escape', over);
  assert.equal(calls.at(-1), 'back');

  input.look({ x: 10, y: 10 });
  input.tap({ x: 10, y: 10 });
  assert.deepEqual(calls.at(-1), [10, 10], 'a press is a tap there');
  assert.equal(mark.hidden, true);
  input.setEnabled(false);
  calls.length = 0;
  input.tap({ x: 10, y: 10 });
  input.look({ x: 10, y: 10 });
  assert.deepEqual([calls, mark.hidden], [[], true], 'a floe that is off takes nothing');
});
