/**
 * @file One finger on the board, and the keyboard through the same calls (contracts.js,
 * `SwipeHandlers`). A second finger changes nothing. The arrows move a ring to the next spot that
 * way. A first version from package A0: B1 makes the arrows swap after a pick (docs/plan.md).
 */

import './input.css';

/** A finger that moved less than this is a tap, in CSS pixels. */
const MOVED = 14;
const ARROWS = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] };
/** How much a step sideways of the arrow counts against one along it. */
const ASIDE = 2;

/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/**
 * The stop the ring goes to: the nearest one the arrow points at, else the one farthest back, so
 * that pressing on goes round.
 * @param {ScreenPoint[]} stops @param {ScreenPoint} at @param {number[]} way
 */
export function nextStop(stops, at, [dx, dy]) {
  let best = null;
  let cost = Infinity;
  let back = null;
  let far = -0.5;
  for (const stop of stops) {
    const along = (stop.x - at.x) * dx + (stop.y - at.y) * dy;
    const aside = Math.abs((stop.x - at.x) * dy - (stop.y - at.y) * dx);
    if (along > 0.5 && along + aside * ASIDE < cost) {
      best = stop;
      cost = along + aside * ASIDE;
    }
    if (-along - aside / 1000 > far) {
      back = stop;
      far = -along - aside / 1000;
    }
  }
  return best ?? back ?? at;
}

/** The stop the ring stands on, or the nearest: a camera may have moved. @param {ScreenPoint[]} stops @param {ScreenPoint} at */
function nearest(stops, at) {
  const off = (/** @type {ScreenPoint} */ stop) => Math.hypot(stop.x - at.x, stop.y - at.y);
  return stops.reduce((best, stop) => (off(stop) < off(best) ? stop : best));
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {import('../contracts.js').SwipeHandlers} handlers
 * @returns {import('../contracts.js').SwipeInput}
 */
export function createSwipeInput(canvas, handlers) {
  let enabled = true;
  /** @type {{ id: number, x: number, y: number, at: PointerEvent, moved: boolean }|null} */
  let finger = null;
  let frame = 0;
  /** Where the keyboard's ring stands. @type {ScreenPoint|null} */
  let ring = null;
  const mark = canvas.ownerDocument.createElement('div');
  mark.className = 'tap-mark';
  mark.hidden = true;
  mark.setAttribute('aria-hidden', 'true');
  canvas.ownerDocument.body.appendChild(mark);

  function forget() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    finger = null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    // Only the first finger, and of a mouse only the first button.
    if (!enabled || finger || event.button > 0) return;
    mark.hidden = true;
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event, moved: false };
    canvas.setPointerCapture?.(event.pointerId);
    handlers.onDown(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (finger?.id !== event.pointerId) return;
    finger.at = event;
    finger.moved ||= Math.hypot(event.clientX - finger.x, event.clientY - finger.y) >= MOVED;
    if (!finger.moved || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (finger) handlers.onMove(finger.at.clientX, finger.at.clientY);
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

  /** @param {ScreenPoint} stop */
  function place(stop) {
    ring = stop;
    mark.style.left = `${stop.x}px`;
    mark.style.top = `${stop.y}px`;
    mark.hidden = false;
  }

  function onKey(event) {
    // Buttons and fields keep their own keys.
    const free = event.target === canvas.ownerDocument.body || event.target === canvas;
    if (!enabled || event.defaultPrevented || !free) return;
    const stops = event.key === 'Escape' ? [] : handlers.stops();
    if (event.key in ARROWS && stops.length) {
      place(mark.hidden || !ring ? nearest(stops, ring ?? stops[0]) : nextStop(stops, nearest(stops, ring), ARROWS[event.key]));
    } else if ((event.key === 'Enter' || event.key === ' ') && !mark.hidden && ring && stops.length) {
      const { x, y } = nearest(stops, ring);
      place({ x, y });
      handlers.onDown(x, y);
      handlers.onUp(x, y, false);
    } else if (event.key === 'w' || event.key === 'W') {
      handlers.onWalk();
    } else if (event.key === 'Escape') {
      handlers.onBack();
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
    setEnabled(next) {
      enabled = next;
      if (next) return;
      release();
      mark.hidden = true;
    },
    release,
    dispose() {
      release();
      mark.remove();
      canvas.ownerDocument.removeEventListener('keydown', onKey);
    },
  };
}
