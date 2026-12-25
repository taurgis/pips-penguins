/**
 * @file A button that has only just appeared waits a moment before a finger counts. A child often
 * taps the same place again: the second tap on Next would land on Help of the next level, where Pip
 * then makes a move of his own. A card comes by itself, after the last swap, and may come right
 * under a finger that is still tapping on the floe. So its buttons also wait until there was no tap
 * for a moment, or else for a while at most. Home answers at once, and so does a key.
 */

/** Long enough for a second and a third tap, short enough not to be felt by somebody who reads. */
export const SETTLE_MS = 600;
/** A card: a pause this long since the last tap, the finger is not hammering. */
export const QUIET_MS = 500;
/** From then on its buttons take a tap, however the taps came. */
export const LATEST_MS = 2000;

/** @param {Pick<Document, 'addEventListener'>|undefined} page @param {() => number} [now] */
export function createSettle(page, now = () => performance.now()) {
  /** When a finger last landed. */
  let tapped = -Infinity;
  /** When each button appeared. @type {WeakMap<Element, number>} */
  const since = new WeakMap();
  // By when it landed: a slow device may hear of it late.
  page?.addEventListener?.('pointerdown', (event) => {
    tapped = Math.min(event.timeStamp || Infinity, now());
  }, true);

  return {
    /**
     * @param {Iterable<Element>} buttons those that have just appeared
     * @param {{ card?: boolean }} [options] `card`: it came by itself, so it also waits for a pause
     */
    wait(buttons, { card = false } = {}) {
      const waiting = [...buttons].filter((button) => button.getAttribute('data-key') !== 'home');
      const shown = now();
      // `aria-disabled` and not `disabled`: the button keeps the focus and its look.
      for (const button of waiting) {
        since.set(button, shown);
        button.setAttribute('aria-disabled', 'true');
      }
      const free = () => {
        const left = card ? Math.min(tapped + QUIET_MS, shown + LATEST_MS) - now() : 0;
        if (left > 0) setTimeout(free, left);
        else for (const button of waiting) button.removeAttribute('aria-disabled');
      };
      setTimeout(free, SETTLE_MS);
    },
    /** A finger on a button that still waits goes no further. @param {HTMLElement} node round the buttons */
    guard(node) {
      node.addEventListener('click', (event) => {
        // A key that presses a button counts no clicks.
        if (!event.detail) return;
        const button = /** @type {Element} */ (event.target).closest?.('button');
        if (!button) return;
        // Also a finger that was there before the button, and is only heard now.
        const early = event.timeStamp > 0 && event.timeStamp < (since.get(button) ?? 0);
        if (!early && button.getAttribute('aria-disabled') !== 'true') return;
        event.stopPropagation();
        event.preventDefault();
      }, true);
    },
  };
}
