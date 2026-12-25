/** A button that has only just appeared waits, and a card waits until the tapping stops. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettle, LATEST_MS, QUIET_MS, SETTLE_MS } from '../../../src/ui/play/settle.js';

/** A button, a finger and a clock. */
function setUp(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let now = 0;
  let down = () => {};
  let click = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  settle.guard(/** @type {any} */ ({ addEventListener: (_, listener) => { click = listener; } }));
  const attributes = new Map([['data-key', 'next']]);
  const button = /** @type {any} */ ({
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
    closest() { return this; },
  });
  /** The clock goes to `at`, a millisecond at a time, so that every timer is on time. */
  const to = (at) => {
    while (now < at) {
      now += 1;
      t.mock.timers.tick(1);
    }
  };
  /** A tap that lands at `at` and says whether it reached the button. */
  const tap = (at, detail = 1, landed = at) => {
    to(at);
    down({ timeStamp: landed });
    let reached = true;
    click({ detail, timeStamp: landed, target: button, preventDefault() { reached = false; }, stopPropagation() {} });
    return reached;
  };
  return { to, tap, come: (options) => settle.wait([button], options) };
}

test('a button of the level waits a moment, a key does not', (t) => {
  const { to, tap, come } = setUp(t);
  to(100);
  come();
  assert.equal(tap(150, 0), true);
  assert.equal(tap(100 + SETTLE_MS - 1), false);
  assert.equal(tap(100 + SETTLE_MS + 1), true);
});

test('a child who keeps on tapping does not press the card away, but is not held up for long', (t) => {
  const { to, tap, come } = setUp(t);
  tap(1);
  to(100);
  come({ card: true });
  for (let at = 300; at < 100 + LATEST_MS; at += 300) assert.equal(tap(at), false, `a tap at ${at} ms`);
  assert.equal(tap(100 + LATEST_MS + 301), true);
});

test('after a pause the card takes a tap', (t) => {
  const { to, tap, come } = setUp(t);
  to(100);
  come({ card: true });
  assert.equal(tap(100 + SETTLE_MS + QUIET_MS), true);
});

test('a tap from before the button, heard late, does not count', (t) => {
  const { to, tap, come } = setUp(t);
  to(5000);
  come();
  to(5000 + SETTLE_MS + 100);
  assert.equal(tap(5000 + SETTLE_MS + 200, 1, 4900), false);
});
