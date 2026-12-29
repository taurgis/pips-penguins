/**
 * @file One finger on the board, and the keyboard through the same calls (contracts.js,
 * `SwipeHandlers`). A second finger changes nothing, unless the first came down on nothing, as a hand
 * that rests on the sea does: then the second one plays. The arrows move a ring to the next spot that
 * way. Enter picks there, and then an arrow swaps with the neighbour it points at; Enter once more,
 * or Escape, puts down what was picked. The buttons over the board (app/board-stops.js) tap through
 * the same calls, and the arrows go on from the one that has the focus.
 */

import 'pips-engine/input/ring.css';
import { ARROWS, beside, createMark, nearest, nextStop, playButton, putMark } from 'pips-engine/input/ring.js';
import { keepStill } from 'pips-engine/input/still.js';

export { nextStop };

/** A finger that moved less than this is a tap, in CSS pixels. */
const MOVED = 14;
/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/**
 * @param {HTMLCanvasElement} canvas
 * @param {import('../contracts.js').SwipeHandlers} handlers
 * @returns {import('../contracts.js').SwipeInput}
 */
export function createSwipeInput(canvas, handlers) {
  let enabled = true;
  /** `idle`: it came down on nothing.
   *  @type {{ id: number, x: number, y: number, at: PointerEvent, moved: boolean, idle: boolean }|null} */
  let finger = null;
  let frame = 0;
  /** The finger moved since it was told. */
  let late = false;
  /** Where the keyboard's ring stands. @type {ScreenPoint|null} */
  let ring = null;
  /** Enter was pressed there: the next arrow swaps. */
  let armed = false;
  const mark = createMark(canvas.ownerDocument);

  function forget() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    late = false;
    finger = null;
  }

  /** Where the finger is, if that was not told yet. */
  function tell() {
    if (finger && late) handlers.onMove(finger.at.clientX, finger.at.clientY);
    late = false;
  }

  canvas.addEventListener('pointerdown', (event) => {
    // Only one finger, and of a mouse only the first button.
    if (!enabled || (finger && !finger.idle) || event.button > 0) return;
    if (finger) {
      release();
      handlers.onCancel();
    }
    mark.hidden = true;
    armed = false;
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event, moved: false, idle: false };
    canvas.setPointerCapture?.(event.pointerId);
    const mine = finger;
    mine.idle = handlers.onDown(event.clientX, event.clientY) === false;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (finger?.id !== event.pointerId) return;
    finger.at = event;
    finger.moved ||= Math.hypot(event.clientX - finger.x, event.clientY - finger.y) >= MOVED;
    if (!finger.moved) return;
    late = true;
    if (frame) return;
    // The first one of a frame is told at once, so that the very next picture has it.
    tell();
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      tell();
    });
  });
  canvas.addEventListener('pointerup', (event) => {
    if (finger?.id !== event.pointerId) return;
    const { moved } = finger;
    forget();
    handlers.onUp(event.clientX, event.clientY, moved);
  });
  const lost = (event) => {
    if (finger?.id !== event.pointerId) return;
    forget();
    handlers.onCancel();
  };
  canvas.addEventListener('pointercancel', lost);
  canvas.addEventListener('lostpointercapture', lost);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  // On a zoomed page two fingers are left to the style sheet: they may pinch it back.
  const loosen = keepStill(canvas, {
    letThrough: (event) => canvas.ownerDocument.documentElement?.hasAttribute('data-zoomed') && event.touches?.length > 1,
  });

  /** @param {ScreenPoint} stop */
  function place(stop) {
    ring = stop;
    putMark(mark, stop);
  }

  /** A tap by the keyboard. @param {ScreenPoint} stop */
  function tap({ x, y }) {
    place({ x, y });
    handlers.onDown(x, y);
    handlers.onUp(x, y, false);
  }

  /** An arrow: the ring goes that way, or what was picked swaps with the neighbour there.
   *  @param {ScreenPoint[]} stops @param {number[]} way */
  function arrow(stops, way) {
    if (mark.hidden || !ring) {
      place(nearest(stops, ring ?? stops[0]));
      return;
    }
    const at = nearest(stops, ring);
    const next = armed ? beside(stops, at, way) : null;
    armed = false;
    if (next) tap(next);
    else place(nextStop(stops, at, way));
  }

  function onKey(event) {
    // Buttons and fields keep their own keys. Only an arrow also counts on a button of the play
    // screen or over the board, where Tab leaves the focus: it takes the focus back to the board.
    // Over the board Escape counts too.
    const free = event.target === canvas.ownerDocument.body || event.target === canvas;
    const over = event.target?.matches?.('.board-button') ? event.target : null;
    const left = event.key in ARROWS && !(event.altKey || event.ctrlKey || event.metaKey) ? over ?? playButton(event.target) : null;
    if (!enabled || event.defaultPrevented || !(free || left || (over && event.key === 'Escape'))) return;
    const stops = handlers.stops();
    const marked = !mark.hidden && ring && stops.length ? nearest(stops, ring) : null;
    if (event.key in ARROWS && stops.length) {
      // Leaving a button over the board takes its ring away; the arrow goes on from there.
      const shown = !mark.hidden;
      // So that Enter goes to the ring and not to the button.
      left?.blur();
      if (over && shown) mark.hidden = false;
      arrow(stops, ARROWS[event.key]);
    } else if ((event.key === 'Enter' || event.key === ' ') && marked) {
      armed = !armed;
      tap(marked);
    } else if (event.key === 'w' || event.key === 'W') {
      armed = false;
      handlers.onWalk();
    } else if (event.key === 'Escape') {
      // What was picked is put down first; the next press is a step back.
      if (armed && marked) tap(marked);
      else handlers.onBack();
      armed = false;
    } else return;
    event.preventDefault();
  }
  canvas.ownerDocument.addEventListener('keydown', onKey);

  function release() {
    if (!finger) return;
    canvas.releasePointerCapture?.(finger.id);
    forget();
  }

  return {
    /** @param {ScreenPoint} stop */
    tap(stop) {
      if (!enabled || (finger && !finger.idle)) return;
      armed = false;
      ring = { x: stop.x, y: stop.y };
      mark.hidden = true;
      handlers.onDown(stop.x, stop.y);
      handlers.onUp(stop.x, stop.y, false);
    },
    /** @param {ScreenPoint|null} stop */
    look(stop) {
      if (!stop) mark.hidden = true;
      else if (enabled && (!finger || finger.idle)) place({ x: stop.x, y: stop.y });
    },
    setEnabled(next) {
      enabled = next;
      if (next) return;
      release();
      mark.hidden = true;
      armed = false;
    },
    release,
    dispose() {
      release();
      mark.remove();
      loosen();
      canvas.ownerDocument.removeEventListener('keydown', onKey);
    },
  };
}
