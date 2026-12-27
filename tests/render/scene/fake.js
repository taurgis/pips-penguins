/** A board without a screen: an engine stood in for, and ways to run the board's clock. */
import { Group, PerspectiveCamera } from 'three';
import { createBoard } from '../../../src/render/scene/BoardScene.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createSession } from '../../../src/core/session.js';

/** The four screens of docs/architecture.md section 5. */
export const SCREENS = [[375, 667], [320, 568], [667, 375], [1024, 768]];

/** @param {{ width?: number, height?: number, preset?: 'high'|'balanced'|'saver' }} [how] */
export function fakeEngine({ width = 375, height = 667, preset = 'balanced' } = {}) {
  const engine = {
    scene: new Group(),
    camera: new PerspectiveCamera(22, width / height, 1, 200),
    renderer: null,
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: engine.width, height: engine.height }) },
    width,
    height,
    preset,
    setQuality(next) { engine.preset = next; },
    nextLevel() {},
    setBackground() {},
    warm() {},
    compile: () => Promise.resolve(),
    resize() {},
    render() {},
    dispose() {},
  };
  return engine;
}

/**
 * A board with a level on it, and the session that goes with it. Without `random` nobody falls.
 * @param {Parameters<typeof fakeEngine>[0] & { random?: () => number }} [how]
 */
export function onBoard(level, how) {
  const engine = fakeEngine(how);
  const board = createBoard(/** @type {any} */ (engine), { random: how?.random ?? (() => 0.99) });
  const session = createSession(level);
  board.load(level, session.state, placeFor(level.place));
  return { engine, board, session };
}

/** A finger has the penguin of `a` at `k` on the way to `b`. */
export function drag(board, session, a, b, k) {
  const peek = session.peek(a, b);
  /** @type {[number, number]} */
  const way = Math.abs(a - b) === 1 ? [(b - a) * k, 0] : [0, Math.sign(b - a) * k];
  board.hold(a, { b, k: Math.min(1, k), way, ok: peek.ok, go: k >= 0.45 }, peek);
}

/** Frames until the board rests or `seconds` are over. */
export function run(board, seconds, dt = 1 / 60, each = () => {}) {
  for (let t = 0; t < seconds; t += dt) {
    board.update(dt);
    each(t);
  }
}

/**
 * Play a turn to its end, a frame at a time.
 * @param {(cue: string) => void} [heard] @param {() => void} [each] after every frame
 */
export async function playOut(board, turn, heard = () => {}, each = () => {}, dt = 1 / 60) {
  let done = false;
  const ended = board.play(turn, heard).then(() => { done = true; });
  // oxlint-disable-next-line no-unmodified-loop-condition -- the promise sets it
  for (let i = 0; i < 30 / dt && !done; i += 1) {
    board.update(dt);
    each();
    // the promise of a turn is kept between two frames
    await null;
  }
  if (!done) throw new Error('The turn did not end');
  await ended;
}
